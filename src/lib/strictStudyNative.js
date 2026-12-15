import { isNativeAndroidRuntime } from "./nativePlatform.js";

const DEFAULT_STRICT_CONFIG = {
  blockWhatsApp: true,
  blockChromeDistractions: true,
  blockYouTubeShorts: true,
  redirectToApp: true,
  blockedPackages: [],
  blockedKeywords: [],
  whitelistedKeywords: [],
  focusTaskTitle: "",
};

const STRICT_CONFIG_STORAGE_KEY = "apex_strict_blocker_config_v1";

let _strictPluginInstance = null;
let _strictPluginPromise = null;

/**
 * Lazily loads `@capacitor/core` and registers the StrictStudyBlocker native plugin
 * ONLY when actually invoked inside an async function on native Android.
 * Guarantees zero top-level Capacitor evaluation during initial module load.
 */
async function getNativeStrictStudyPlugin() {
  if (_strictPluginInstance) return _strictPluginInstance;
  if (!_strictPluginPromise) {
    _strictPluginPromise = import("@capacitor/core")
      .then((mod) => {
        if (mod && typeof mod.registerPlugin === "function") {
          _strictPluginInstance = mod.registerPlugin("StrictStudyBlocker");
          return _strictPluginInstance;
        }
        return null;
      })
      .catch(() => null);
  }
  return _strictPluginPromise;
}

export function isNativeStrictBlockerSupported() {
  return isNativeAndroidRuntime();
}

export function getSavedStrictBlockerConfig() {
  try {
    if (typeof localStorage === "undefined") return { ...DEFAULT_STRICT_CONFIG };
    const raw = localStorage.getItem(STRICT_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STRICT_CONFIG };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STRICT_CONFIG, ...(parsed && typeof parsed === "object" ? parsed : {}) };
  } catch {
    return { ...DEFAULT_STRICT_CONFIG };
  }
}

export function saveStrictBlockerConfig(partialConfig = {}) {
  const merged = { ...getSavedStrictBlockerConfig(), ...partialConfig };
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STRICT_CONFIG_STORAGE_KEY, JSON.stringify(merged));
    }
  } catch {}
  return merged;
}

export async function enableStrictStudyBlocker(config = {}) {
  const mergedConfig = saveStrictBlockerConfig(config);
  if (!isNativeStrictBlockerSupported()) {
    return {
      enabled: true,
      native: false,
      accessibilityGranted: false,
      serviceRunning: false,
      config: mergedConfig,
    };
  }

  try {
    const plugin = await getNativeStrictStudyPlugin();
    if (!plugin || typeof plugin.enableBlocker !== "function") {
      return {
        native: true,
        enabled: false,
        accessibilityGranted: false,
        serviceRunning: false,
        error: "plugin_unavailable",
      };
    }
    const res = await plugin.enableBlocker(mergedConfig);
    return {
      native: true,
      enabled: Boolean(res?.enabled ?? true),
      accessibilityGranted: Boolean(res?.accessibilityGranted),
      serviceRunning: Boolean(res?.serviceRunning),
      blockedCount: Number(res?.blockedCount || 0),
      config: mergedConfig,
    };
  } catch (err) {
    console.warn("[StrictStudyBlocker] enableBlocker error:", err);
    return {
      native: true,
      enabled: false,
      accessibilityGranted: false,
      serviceRunning: false,
      error: err?.message || "enable_failed",
    };
  }
}

export async function disableStrictStudyBlocker() {
  if (!isNativeStrictBlockerSupported()) {
    return {
      enabled: false,
      native: false,
      accessibilityGranted: false,
    };
  }

  try {
    const plugin = await getNativeStrictStudyPlugin();
    if (!plugin || typeof plugin.disableBlocker !== "function") {
      return { native: true, enabled: false, error: "plugin_unavailable" };
    }
    const res = await plugin.disableBlocker();
    return {
      native: true,
      enabled: Boolean(res?.enabled ?? false),
      accessibilityGranted: Boolean(res?.accessibilityGranted),
      serviceRunning: Boolean(res?.serviceRunning),
    };
  } catch (err) {
    console.warn("[StrictStudyBlocker] disableBlocker error:", err);
    return {
      native: true,
      enabled: false,
      error: err?.message || "disable_failed",
    };
  }
}

export async function openStrictAccessibilitySettings() {
  if (!isNativeStrictBlockerSupported()) {
    return { opened: false, native: false };
  }

  try {
    const plugin = await getNativeStrictStudyPlugin();
    if (!plugin || typeof plugin.openAccessibilitySettings !== "function") {
      return { opened: false, native: true, error: "plugin_unavailable" };
    }
    const res = await plugin.openAccessibilitySettings();
    return { opened: Boolean(res?.opened ?? true), native: true };
  } catch (err) {
    console.warn("[StrictStudyBlocker] openAccessibilitySettings error:", err);
    return { opened: false, native: true, error: err?.message || "open_failed" };
  }
}

export async function getStrictStudyBlockerStatus() {
  const savedConfig = getSavedStrictBlockerConfig();
  if (!isNativeStrictBlockerSupported()) {
    return {
      native: false,
      enabled: false,
      accessibilityGranted: false,
      serviceRunning: false,
      blockedCount: 0,
      config: savedConfig,
    };
  }

  try {
    const plugin = await getNativeStrictStudyPlugin();
    if (!plugin || typeof plugin.getStatus !== "function") {
      return {
        native: true,
        enabled: false,
        accessibilityGranted: false,
        serviceRunning: false,
        blockedCount: 0,
        config: savedConfig,
        error: "plugin_unavailable",
      };
    }
    const res = await plugin.getStatus();
    return {
      native: true,
      enabled: Boolean(res?.enabled),
      accessibilityGranted: Boolean(res?.accessibilityGranted),
      serviceRunning: Boolean(res?.serviceRunning),
      blockedCount: Number(res?.blockedCount || 0),
      config: { ...savedConfig, ...(res?.config || {}) },
    };
  } catch (err) {
    return {
      native: true,
      enabled: false,
      accessibilityGranted: false,
      serviceRunning: false,
      blockedCount: 0,
      config: savedConfig,
      error: err?.message || "status_failed",
    };
  }
}

export async function addStrictDistractionListener(callback) {
  if (!isNativeStrictBlockerSupported() || typeof callback !== "function") {
    return { remove: async () => {} };
  }
  try {
    const plugin = await getNativeStrictStudyPlugin();
    if (!plugin || typeof plugin.addListener !== "function") {
      return { remove: async () => {} };
    }
    return await plugin.addListener("distractionBlocked", callback);
  } catch {
    return { remove: async () => {} };
  }
}

/**
 * Clean JS bridge wired to Settings -> Strict Study Mode toggle and TimerContext.
 * Safe no-op on web/AI Studio preview; delegates lazily to StrictStudyPlugin.kt on Android APK.
 */
export const StrictStudyBlocker = {
  isNative: isNativeStrictBlockerSupported,
  enableBlocker: enableStrictStudyBlocker,
  disableBlocker: disableStrictStudyBlocker,
  openAccessibilitySettings: openStrictAccessibilitySettings,
  getStatus: getStrictStudyBlockerStatus,
  addDistractionListener: addStrictDistractionListener,
};

export default StrictStudyBlocker;
