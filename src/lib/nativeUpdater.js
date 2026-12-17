import { isNativeCapacitorRuntime } from "./nativePlatform.js";
import { fetchWithTimeout } from "../utils/fetchWithTimeout.js";

const DEFAULT_UPDATE_MANIFEST_URL =
  "https://github.com/sangeethajihoo2301-beep/apex-surge/releases/download/latest/latest.json";

const OTA_INSTALLED_VERSION_KEY = "apex_ota_installed_version_v1";
const OTA_LAST_CHECK_AT_KEY = "apex_ota_last_check_at_v1";
const OTA_PENDING_BUNDLE_KEY = "apex_ota_pending_bundle_v1";
const OTA_LAST_ERROR_KEY = "apex_ota_last_error_v1";

let _initialized = false;
let _appReadyNotified = false;
let _appStateListenerHandle = null;
let _pendingBundle = null;
let _checkInFlight = null;
let _isAppActive = true;
let _updaterModPromise = null;
let _capAppModPromise = null;
let _capHttpModPromise = null;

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

async function getCapacitorHttpPlugin() {
  if (!_capHttpModPromise) {
    _capHttpModPromise = import("@capacitor/core")
      .then((mod) => mod?.CapacitorHttp || null)
      .catch(() => null);
  }
  return _capHttpModPromise;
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
    const envUrl = (import.meta.env?.VITE_UPDATE_MANIFEST_URL || "").trim();
    return envUrl || DEFAULT_UPDATE_MANIFEST_URL;
  } catch {
    return DEFAULT_UPDATE_MANIFEST_URL;
  }
}

export function getBuiltinAppVersion() {
  try {
    return (import.meta.env?.VITE_APP_BUILD_VERSION || "").trim();
  } catch {
    return "";
  }
}

function parseVersionTokens(ver) {
  const cleaned = String(ver || "").trim().replace(/^v/i, "");
  if (!cleaned) return { raw: "", numericHead: [], hasSuffix: false };
  const [headPart, ...restParts] = cleaned.split("-");
  const rawSegments = headPart.split(".");
  const allDigits = rawSegments.length > 0 && rawSegments.every((s) => /^\d+$/.test(s));
  return {
    raw: cleaned,
    numericHead: allDigits ? rawSegments.map((s) => Number.parseInt(s, 10)) : [],
    hasSuffix: restParts.length > 0,
  };
}

/**
 * Compare remote version against local version.
 * Supports:
 * - Unique CI versions like "9.1-ab0acce" vs "8" or "9.1-ff11223"
 * - Integer build numbers ("42" > "41")
 * - Dotted semver strings ("9.4.0" > "9.3.0")
 */
export function isVersionNewer(remoteVersion, currentVersion) {
  const remote = String(remoteVersion || "").trim().replace(/^v/i, "");
  const current = String(currentVersion || "").trim().replace(/^v/i, "");
  if (!remote) return false;
  if (!current || current === "builtin" || current === "0") return true;
  if (remote === current) return false;

  const r = parseVersionTokens(remote);
  const c = parseVersionTokens(current);

  // If both have leading numeric segments (e.g., "9.1-abc" vs "8.1-def" or "1.0.0"), compare build number head
  if (r.numericHead.length > 0 && c.numericHead.length > 0) {
    // Special case: native Android default versionName "1.0.0" should always update to CI build numbers like "8" or "9.1-abc"
    const isCurrentDefaultNative = current === "1.0.0" && r.numericHead[0] >= 1 && (r.hasSuffix || r.numericHead.length <= 2);
    if (isCurrentDefaultNative) {
      return true;
    }

    const maxLen = Math.max(r.numericHead.length, c.numericHead.length);
    for (let i = 0; i < maxLen; i++) {
      const rVal = r.numericHead[i] ?? 0;
      const cVal = c.numericHead[i] ?? 0;
      if (rVal > cVal) return true;
      if (rVal < cVal) return false;
    }
    // Same numeric build/attempt head, e.g. re-run or different commit SHA
    return remote !== current;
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

function recordUpdaterError(msg) {
  try {
    if (typeof localStorage === "undefined") return;
    if (msg) {
      localStorage.setItem(OTA_LAST_ERROR_KEY, JSON.stringify({ message: String(msg), at: Date.now() }));
    } else {
      localStorage.removeItem(OTA_LAST_ERROR_KEY);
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

  const builtinBuildVersion = getBuiltinAppVersion();

  if (!isNativeRuntime()) {
    return {
      isNative: false,
      version: builtinBuildVersion || stored || "web",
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
    const bundleId = current?.bundle?.id || "builtin";
    const bundleVersion = current?.bundle?.version;
    const nativeVersion = current?.native;
    const isBuiltin = bundleId === "builtin" || !bundleVersion || bundleVersion === "builtin";
    const effectiveVersion = !isBuiltin
      ? String(bundleVersion)
      : builtinBuildVersion || (nativeVersion ? String(nativeVersion) : "0");

    return {
      isNative: true,
      version: effectiveVersion,
      bundleId,
      nativeVersion: nativeVersion || "1.0.0",
      manifestConfigured: Boolean(getUpdateManifestUrl()),
    };
  } catch (err) {
    console.warn("[NativeUpdater] Failed to read current bundle version:", err);
    return {
      isNative: true,
      version: builtinBuildVersion || stored || "0",
      bundleId: "builtin",
      manifestConfigured: Boolean(getUpdateManifestUrl()),
    };
  }
}

/**
 * Fetch latest.json using CapacitorHttp natively (bypasses Android WebView CORS on GitHub Releases 302 redirects),
 * with fetchWithTimeout as fallback.
 */
async function fetchUpdateManifest(manifestUrl) {
  const separator = manifestUrl.includes("?") ? "&" : "?";
  const fetchUrl = `${manifestUrl}${separator}t=${Date.now()}`;

  if (isNativeRuntime()) {
    try {
      const CapacitorHttp = await getCapacitorHttpPlugin();
      if (CapacitorHttp && typeof CapacitorHttp.get === "function") {
        const res = await CapacitorHttp.get({
          url: fetchUrl,
          headers: {
            Accept: "application/json",
            "Cache-Control": "no-cache",
          },
          connectTimeout: 8000,
          readTimeout: 8000,
        });
        if (res && res.status >= 200 && res.status < 300) {
          const parsed = typeof res.data === "string" ? JSON.parse(res.data) : res.data;
          if (parsed && typeof parsed === "object") {
            return parsed;
          }
          throw new Error("Empty or invalid JSON in latest.json response.");
        }
        throw new Error(`Update manifest HTTP ${res?.status || "error"} from ${manifestUrl}`);
      }
    } catch (nativeHttpErr) {
      console.warn("[NativeUpdater] CapacitorHttp manifest fetch failed, trying fetch fallback:", nativeHttpErr);
      // Only fall back to WebView fetch if CapacitorHttp itself wasn't usable; otherwise rethrow HTTP errors
      if (String(nativeHttpErr?.message || "").includes("Update manifest HTTP")) {
        throw nativeHttpErr;
      }
    }
  }

  const response = await fetchWithTimeout(
    fetchUrl,
    {
      cache: "no-store",
      headers: { Accept: "application/json" },
    },
    8000
  );

  if (!response.ok) {
    throw new Error(`Update manifest check failed (HTTP ${response.status}).`);
  }

  return await response.json();
}

/**
 * Apply a previously downloaded OTA bundle via CapacitorUpdater.set({ id }).
 * Note: CapacitorUpdater.set() immediately destroys & reloads the WebView JS context,
 * so localStorage state MUST be persisted before invoking set().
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

  const prevPending = target;
  let prevInstalled = "";
  try {
    if (typeof localStorage !== "undefined") {
      prevInstalled = localStorage.getItem(OTA_INSTALLED_VERSION_KEY) || "";
    }
  } catch {}

  try {
    const CapacitorUpdater = await getCapacitorUpdaterPlugin();
    if (!CapacitorUpdater || typeof CapacitorUpdater.set !== "function") {
      throw new Error("CapacitorUpdater.set() plugin method is unavailable.");
    }

    // Persist state BEFORE CapacitorUpdater.set() reloads the WebView context
    try {
      if (typeof localStorage !== "undefined" && target.version) {
        localStorage.setItem(OTA_INSTALLED_VERSION_KEY, String(target.version));
      }
    } catch {}
    savePendingBundle(null);
    recordUpdaterError(null);

    await CapacitorUpdater.set({ id: target.id });
    return { applied: true, version: target.version, id: target.id };
  } catch (err) {
    // Restore pending bundle marker if set() threw instead of reloading
    savePendingBundle(prevPending);
    try {
      if (typeof localStorage !== "undefined") {
        if (prevInstalled) {
          localStorage.setItem(OTA_INSTALLED_VERSION_KEY, prevInstalled);
        } else {
          localStorage.removeItem(OTA_INSTALLED_VERSION_KEY);
        }
      }
    } catch {}
    const errMsg = err?.message || "apply_failed";
    recordUpdaterError(errMsg);
    console.error("[NativeUpdater] Failed to apply downloaded bundle via CapacitorUpdater.set():", err);
    return { applied: false, reason: errMsg };
  }
}

/**
 * Fetch GitHub Releases latest.json ({ version, url }) and silently download if newer.
 * The downloaded bundle is marked with CapacitorUpdater.next() for next reopen and applied on pause or manual tap via CapacitorUpdater.set().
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
    const msg = "OTA update manifest URL is not configured.";
    recordUpdaterError(msg);
    console.warn("[NativeUpdater]", msg);
    return {
      status: "unconfigured",
      message: msg,
    };
  }

  if (_checkInFlight) {
    return _checkInFlight;
  }

  _checkInFlight = (async () => {
    try {
      const manifest = await fetchUpdateManifest(manifestUrl);
      const remoteVersion = String(manifest?.version ?? "").trim();
      const downloadUrl = String(manifest?.url ?? "").trim();

      if (!remoteVersion || !downloadUrl || !/^https:\/\//i.test(downloadUrl)) {
        const msg = "Invalid update manifest format (requires version and https url).";
        recordUpdaterError(msg);
        console.warn("[NativeUpdater]", msg, manifest);
        return {
          status: "error",
          message: msg,
        };
      }

      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(OTA_LAST_CHECK_AT_KEY, String(Date.now()));
        }
      } catch {}

      const installed = await getInstalledAppVersion();
      if (!isVersionNewer(remoteVersion, installed.version)) {
        recordUpdaterError(null);
        return {
          status: "up-to-date",
          currentVersion: installed.version,
          remoteVersion,
          message: `You're on the latest version (v${installed.version}).`,
        };
      }

      // Already downloaded and waiting to apply on pause/restart or manual tap
      const existingPending = getPendingUpdateInfo();
      if (existingPending && String(existingPending.version) === remoteVersion && existingPending.id) {
        return {
          status: "ready",
          bundle: existingPending,
          currentVersion: installed.version,
          remoteVersion,
          message: `Update v${remoteVersion} is already downloaded and ready to apply.`,
        };
      }

      const CapacitorUpdater = await getCapacitorUpdaterPlugin();
      if (!CapacitorUpdater || typeof CapacitorUpdater.download !== "function") {
        const msg = "Native updater plugin (CapacitorUpdater.download) is unavailable.";
        recordUpdaterError(msg);
        console.error("[NativeUpdater]", msg);
        return {
          status: "error",
          message: msg,
        };
      }

      const bundle = await CapacitorUpdater.download({
        version: remoteVersion,
        url: downloadUrl,
      });

      if (!bundle || !bundle.id) {
        const msg = "CapacitorUpdater.download() did not return a valid bundle ID.";
        recordUpdaterError(msg);
        console.error("[NativeUpdater]", msg, bundle);
        return {
          status: "error",
          message: msg,
        };
      }

      const pendingMeta = {
        id: bundle.id,
        version: remoteVersion,
        downloadedAt: Date.now(),
      };
      savePendingBundle(pendingMeta);

      // Mark as next bundle so cold restarts / app reopen automatically activate it
      if (typeof CapacitorUpdater.next === "function") {
        try {
          await CapacitorUpdater.next({ id: bundle.id });
        } catch (nextErr) {
          console.warn("[NativeUpdater] CapacitorUpdater.next() failed:", nextErr);
        }
      }

      recordUpdaterError(null);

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
        message: `Update v${remoteVersion} downloaded! Tap "Apply Update Now" or reopen the app to update.`,
      };
    } catch (err) {
      const isTimeout = err?.name === "AbortError";
      const errMsg = isTimeout
        ? "Update check timed out on slow connection. Try again later."
        : err?.message || "Could not check for updates right now.";
      recordUpdaterError(errMsg);
      console.warn(`[NativeUpdater] Update check error${silent ? " (background)" : ""}:`, err);
      return {
        status: "error",
        message: errMsg,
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
    .catch((err) => {
      console.warn("[NativeUpdater] Failed to attach appStateChange listener:", err);
    });

  // Kick off silent background check asynchronously (App.jsx already defers init by 1500ms)
  const startupCheckTimer = setTimeout(() => {
    if (!disposed && typeof navigator !== "undefined" && navigator.onLine !== false) {
      checkForAppUpdate({ silent: true }).catch((err) => {
        console.warn("[NativeUpdater] Startup check failed:", err);
      });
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
