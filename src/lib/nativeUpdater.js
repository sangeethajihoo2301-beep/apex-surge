import { isNativeCapacitorRuntime } from "./nativePlatform.js";
import { fetchWithTimeout } from "../utils/fetchWithTimeout.js";

const OTA_INSTALLED_VERSION_KEY = "apex_ota_installed_version_v1";
const OTA_LAST_CHECK_AT_KEY = "apex_ota_last_check_at_v1";
const OTA_PENDING_BUNDLE_KEY = "apex_ota_pending_bundle_v1";

let _initialized = false;
let _appReadyNotified = false;
let _appStateListenerHandle = null;
let _pendingBundle = null;
let _checkInFlight = null;
let _isAppActive = true;
let _updaterModPromise = null;
let _capAppModPromise = null;

async function getCapacitorUpdaterPlugin() {
  if (!_updaterModPromise) {
    _updaterModPromise = import("@capgo/capacitor-updater")
      .then((mod) => mod?.CapacitorUpdater || null)
      .catch(() => null);
  }
  return _updaterModPromise;
}

async function getCapacitorAppPlugin() {
  if (!_capAppModPromise) {
    _capAppModPromise = import("@capacitor/app")
      .then((mod) => mod?.App || null)
      .catch(() => null);
  }
  return _capAppModPromise;
}

/**
 * Returns true strictly when running inside a native Capacitor Android/iOS shell.
 * Guarantees web browsers & AI Studio preview never invoke native plugins.
 */
export function isNativeRuntime() {
  return isNativeCapacitorRuntime();
}

/**
 * Safely confirm app readiness with @capgo/capacitor-updater on native startup.
 * Loads the plugin lazily via dynamic import and wraps in try/catch so it can never throw or block rendering.
 */
export async function notifyNativeAppReady() {
  if (!isNativeRuntime() || _appReadyNotified) {
    return;
  }
  _appReadyNotified = true;
  try {
    const CapacitorUpdater = await getCapacitorUpdaterPlugin();
    if (!CapacitorUpdater || typeof CapacitorUpdater.notifyAppReady !== "function") {
      return;
    }
    await CapacitorUpdater.notifyAppReady();
  } catch (err) {
    console.warn("[NativeUpdater] notifyAppReady notice:", err);
  }
}

export function getUpdateManifestUrl() {
  try {
    const url = (import.meta.env?.VITE_UPDATE_MANIFEST_URL || "").trim();
    return url;
  } catch {
    return "";
  }
}

/**
 * Compare remote version against local version.
 * Supports integer build numbers (e.g. GitHub Actions run_number "42" > "41")
 * as well as dotted semver strings (e.g. "9.4.0" > "9.3.0").
 */
export function isVersionNewer(remoteVersion, currentVersion) {
  const remote = String(remoteVersion || "").trim().replace(/^v/i, "");
  const current = String(currentVersion || "").trim().replace(/^v/i, "");
  if (!remote) return false;
  if (!current || current === "builtin" || current === "0") return true;
  if (remote === current) return false;

  const rParts = remote.split(".").map((p) => Number.parseInt(p, 10));
  const cParts = current.split(".").map((p) => Number.parseInt(p, 10));
  const allNumeric = rParts.every((n) => !Number.isNaN(n)) && cParts.every((n) => !Number.isNaN(n));

  if (allNumeric) {
    const maxLen = Math.max(rParts.length, cParts.length);
    for (let i = 0; i < maxLen; i++) {
      const rVal = rParts[i] ?? 0;
      const cVal = cParts[i] ?? 0;
      if (rVal > cVal) return true;
      if (rVal < cVal) return false;
    }
    return false;
  }

  return remote !== current;
}

function readStoredPendingBundle() {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(OTA_PENDING_BUNDLE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.id ? parsed : null;
  } catch {
    return null;
  }
}

function savePendingBundle(bundle) {
  _pendingBundle = bundle;
  try {
    if (typeof localStorage === "undefined") return;
    if (bundle && bundle.id) {
      localStorage.setItem(OTA_PENDING_BUNDLE_KEY, JSON.stringify(bundle));
    } else {
      localStorage.removeItem(OTA_PENDING_BUNDLE_KEY);
    }
  } catch {}
}

export function getPendingUpdateInfo() {
  return _pendingBundle || readStoredPendingBundle();
}

export async function getInstalledAppVersion() {
  let stored = "";
  try {
    if (typeof localStorage !== "undefined") {
      stored = localStorage.getItem(OTA_INSTALLED_VERSION_KEY) || "";
    }
  } catch {}

  if (!isNativeRuntime()) {
    return {
      isNative: false,
      version: stored || "web",
      bundleId: "web",
      manifestConfigured: Boolean(getUpdateManifestUrl()),
    };
  }

  try {
    const CapacitorUpdater = await getCapacitorUpdaterPlugin();
    if (!CapacitorUpdater || typeof CapacitorUpdater.current !== "function") {
      throw new Error("CapacitorUpdater unavailable");
    }
    const current = await CapacitorUpdater.current();
    const bundleVersion = current?.bundle?.version;
    const nativeVersion = current?.native;
    const effectiveVersion =
      bundleVersion && bundleVersion !== "builtin"
        ? String(bundleVersion)
        : stored || (nativeVersion ? String(nativeVersion) : "0");

    return {
      isNative: true,
      version: effectiveVersion,
      bundleId: current?.bundle?.id || "builtin",
      nativeVersion: nativeVersion || "1.0.0",
      manifestConfigured: Boolean(getUpdateManifestUrl()),
    };
  } catch {
    return {
      isNative: true,
      version: stored || "0",
      bundleId: "builtin",
      manifestConfigured: Boolean(getUpdateManifestUrl()),
    };
  }
}

/**
 * Apply a previously downloaded OTA bundle via CapacitorUpdater.set({ id }).
 */
export async function applyPendingAppUpdate(bundleOverride = null, { allowForeground = false } = {}) {
  if (!isNativeRuntime()) {
    return { applied: false, reason: "web" };
  }

  // Never swap WebView bundles mid-render while the app is active unless explicitly triggered by user
  if (_isAppActive && !allowForeground) {
    return { applied: false, reason: "deferred_until_background" };
  }

  const target = bundleOverride || _pendingBundle || readStoredPendingBundle();
  if (!target || !target.id) {
    return { applied: false, reason: "no_pending_bundle" };
  }

  try {
    const CapacitorUpdater = await getCapacitorUpdaterPlugin();
    if (!CapacitorUpdater || typeof CapacitorUpdater.set !== "function") {
      return { applied: false, reason: "plugin_unavailable" };
    }
    await CapacitorUpdater.set({ id: target.id });
    try {
      if (typeof localStorage !== "undefined" && target.version) {
        localStorage.setItem(OTA_INSTALLED_VERSION_KEY, String(target.version));
      }
    } catch {}
    savePendingBundle(null);
    return { applied: true, version: target.version, id: target.id };
  } catch (err) {
    console.warn("[NativeUpdater] Failed to apply downloaded bundle:", err);
    return { applied: false, reason: err?.message || "apply_failed" };
  }
}

/**
 * Fetch GitHub Releases latest.json ({ version, url }) and silently download if newer.
 * The downloaded bundle is applied on next app pause/restart (or on demand via applyPendingAppUpdate).
 */
export async function checkForAppUpdate({ silent = true } = {}) {
  if (!isNativeRuntime()) {
    return {
      status: "web",
      message: "OTA updates run on the native Android app (APK). Web preview always serves the latest build.",
    };
  }

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return {
      status: "offline",
      message: "You are offline. Connect to the internet to check for updates.",
    };
  }

  const manifestUrl = getUpdateManifestUrl();
  if (!manifestUrl) {
    return {
      status: "unconfigured",
      message: "VITE_UPDATE_MANIFEST_URL is not configured in this build.",
    };
  }

  if (_checkInFlight) {
    return _checkInFlight;
  }

  _checkInFlight = (async () => {
    try {
      const separator = manifestUrl.includes("?") ? "&" : "?";
      const fetchUrl = `${manifestUrl}${separator}t=${Date.now()}`;
      const response = await fetchWithTimeout(
        fetchUrl,
        {
          cache: "no-store",
          headers: { Accept: "application/json" },
        },
        4000
      );

      if (!response.ok) {
        return {
          status: "error",
          message: `Update manifest check failed (HTTP ${response.status}).`,
        };
      }

      const manifest = await response.json();
      const remoteVersion = String(manifest?.version ?? "").trim();
      const downloadUrl = String(manifest?.url ?? "").trim();

      if (!remoteVersion || !downloadUrl || !/^https:\/\//i.test(downloadUrl)) {
        return {
          status: "error",
          message: "Invalid update manifest format (requires version and https url).",
        };
      }

      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(OTA_LAST_CHECK_AT_KEY, String(Date.now()));
        }
      } catch {}

      const installed = await getInstalledAppVersion();
      if (!isVersionNewer(remoteVersion, installed.version)) {
        return {
          status: "up-to-date",
          currentVersion: installed.version,
          remoteVersion,
          message: `You're on the latest version (v${installed.version}).`,
        };
      }

      // Already downloaded and waiting to apply on pause/restart
      const existingPending = getPendingUpdateInfo();
      if (existingPending && String(existingPending.version) === remoteVersion && existingPending.id) {
        return {
          status: "ready",
          bundle: existingPending,
          currentVersion: installed.version,
          remoteVersion,
          message: `Update v${remoteVersion} is already downloaded and will apply on next pause/restart.`,
        };
      }

      const CapacitorUpdater = await getCapacitorUpdaterPlugin();
      if (!CapacitorUpdater || typeof CapacitorUpdater.download !== "function") {
        return {
          status: "error",
          message: "Native updater plugin is unavailable.",
        };
      }

      const bundle = await CapacitorUpdater.download({
        version: remoteVersion,
        url: downloadUrl,
      });

      if (!bundle || !bundle.id) {
        return {
          status: "error",
          message: "Update download did not return a valid bundle ID.",
        };
      }

      const pendingMeta = {
        id: bundle.id,
        version: remoteVersion,
        downloadedAt: Date.now(),
      };
      savePendingBundle(pendingMeta);

      // Also mark as next bundle for cold restarts when supported by plugin version
      if (typeof CapacitorUpdater.next === "function") {
        await CapacitorUpdater.next({ id: bundle.id }).catch(() => {});
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("apex-ota-update-ready", {
            detail: pendingMeta,
          })
        );
      }

      return {
        status: "downloaded",
        bundle: pendingMeta,
        currentVersion: installed.version,
        remoteVersion,
        message: `Update v${remoteVersion} downloaded! It will apply automatically when you pause or restart the app.`,
      };
    } catch (err) {
      const isTimeout = err?.name === "AbortError";
      if (!silent) {
        console.warn("[NativeUpdater] Update check error:", err);
      }
      return {
        status: "error",
        message: isTimeout
          ? "Update check timed out on slow connection. Try again later."
          : err?.message || "Could not check for updates right now.",
      };
    } finally {
      _checkInFlight = null;
    }
  })();

  return _checkInFlight;
}

/**
 * Initialize self-hosted OTA auto-updater on native startup.
 * 1. ALWAYS calls CapacitorUpdater.notifyAppReady() inside try/catch so working builds never roll back.
 * 2. Registers an appStateChange listener lazily to apply downloaded bundles via CapacitorUpdater.set({ id }) on pause.
 * 3. Runs a non-blocking silent update check when online.
 */
export function initNativeAutoUpdater() {
  if (!isNativeRuntime()) {
    return () => {};
  }

  // CRITICAL: Always confirm app boot inside try/catch so CapacitorUpdater never triggers rollback
  notifyNativeAppReady().catch(() => {});

  if (_initialized) {
    return () => {};
  }
  _initialized = true;
  let disposed = false;

  // Hydrate any pending bundle saved before reload
  _pendingBundle = readStoredPendingBundle();

  // Apply downloaded bundle strictly when the app goes to background (isActive: false) — never mid-render
  getCapacitorAppPlugin()
    .then((CapacitorApp) => {
      if (disposed || !CapacitorApp || typeof CapacitorApp.addListener !== "function") return;
      return CapacitorApp.addListener("appStateChange", async ({ isActive }) => {
        _isAppActive = Boolean(isActive);
        if (!isActive) {
          const pending = getPendingUpdateInfo();
          if (pending && pending.id) {
            await applyPendingAppUpdate(pending, { allowForeground: false });
          }
        } else if (typeof navigator !== "undefined" && navigator.onLine !== false) {
          // Silently check when returning to foreground
          checkForAppUpdate({ silent: true }).catch(() => {});
        }
      });
    })
    .then((handle) => {
      if (disposed && handle && typeof handle.remove === "function") {
        handle.remove().catch(() => {});
        return;
      }
      if (handle) {
        _appStateListenerHandle = handle;
      }
    })
    .catch(() => {});

  // Kick off silent background check asynchronously (App.jsx already defers init by 1500ms)
  const startupCheckTimer = setTimeout(() => {
    if (!disposed && typeof navigator !== "undefined" && navigator.onLine !== false) {
      checkForAppUpdate({ silent: true }).catch(() => {});
    }
  }, 0);

  return () => {
    disposed = true;
    clearTimeout(startupCheckTimer);
    if (_appStateListenerHandle && typeof _appStateListenerHandle.remove === "function") {
      _appStateListenerHandle.remove().catch(() => {});
      _appStateListenerHandle = null;
    }
    _initialized = false;
  };
}
