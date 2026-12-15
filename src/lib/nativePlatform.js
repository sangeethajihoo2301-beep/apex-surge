/**
 * Zero-dependency, 100% side-effect-free native Capacitor runtime detector.
 * Reads the window.Capacitor bridge injected by Capacitor's native Android/iOS WebView
 * before any script runs, avoiding top-level `@capacitor/core` evaluation during module init.
 */

export function isNativeCapacitorRuntime() {
  try {
    if (typeof window === "undefined") return false;
    const cap = window.Capacitor;
    if (!cap) return false;
    if (typeof cap.isNativePlatform === "function") {
      return Boolean(cap.isNativePlatform());
    }
    if (typeof cap.getPlatform === "function") {
      const p = cap.getPlatform();
      return p === "android" || p === "ios";
    }
    return false;
  } catch {
    return false;
  }
}

export function getNativePlatform() {
  try {
    if (typeof window === "undefined") return "web";
    const cap = window.Capacitor;
    if (cap && typeof cap.getPlatform === "function") {
      return cap.getPlatform() || "web";
    }
    return "web";
  } catch {
    return "web";
  }
}

export function isNativeAndroidRuntime() {
  return isNativeCapacitorRuntime() && getNativePlatform() === "android";
}
