import { Capacitor, registerPlugin } from "@capacitor/core";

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

/**
 * Native Capacitor 8 plugin proxy for StrictStudyPlugin.kt (com.saju.apexsurge).
 * Only invoked when Capacitor.isNativePlatform() is true.
 */
const NativeStrictStudyPlugin = registerPlugin("StrictStudyBlocker");

export function isNativeStrictBlockerSupported() {
  try {
    return (
      typeof Capacitor !== "undefined" &&
      Capacitor.isNativePlatform() &&
      Capacitor.getPlatform() === "android"
    );
  } catch {
    return false;
  }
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

/**
 * Clean JS bridge wired to Settings -> Strict Study Mode toggle and TimerContext.
 * Safe no-op on web/AI Studio preview; delegates to StrictStudyPlugin.kt on Android APK.
 */
export const StrictStudyBlocker = {
  isNative() {
    return isNativeStrictBlockerSupported();
  },

  async enableBlocker(config = {}) {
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
      const res = await NativeStrictStudyPlugin.enableBlocker(mergedConfig);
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
  },

  async disableBlocker() {
    if (!isNativeStrictBlockerSupported()) {
      return {
        enabled: false,
        native: false,
        accessibilityGranted: false,
      };
    }

    try {
      const res = await NativeStrictStudyPlugin.disableBlocker();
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
  },

  async openAccessibilitySettings() {
    if (!isNativeStrictBlockerSupported()) {
      return { opened: false, native: false };
    }

    try {
      const res = await NativeStrictStudyPlugin.openAccessibilitySettings();
      return { opened: Boolean(res?.opened ?? true), native: true };
    } catch (err) {
      console.warn("[StrictStudyBlocker] openAccessibilitySettings error:", err);
      return { opened: false, native: true, error: err?.message || "open_failed" };
    }
  },

  async getStatus() {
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
      const res = await NativeStrictStudyPlugin.getStatus();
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
  },

  async addDistractionListener(callback) {
    if (!isNativeStrictBlockerSupported() || typeof callback !== "function") {
      return { remove: async () => {} };
    }
    try {
      return await NativeStrictStudyPlugin.addListener("distractionBlocked", callback);
    } catch {
      return { remove: async () => {} };
    }
  },
};

export default StrictStudyBlocker;
