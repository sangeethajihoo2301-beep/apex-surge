import { useEffect, useState, useCallback } from "react";
import { applyVibe, getVibe } from "@/lib/themes";

export const DISPLAY_MODE_KEY = "flowtime_display_mode";
export const BRIGHTNESS_KEY = "flowtime_brightness";
export const DISPLAY_SETTINGS_EVENT = "apex-display-settings-changed";

export const DISPLAY_MODES = ["light", "eye-comfort", "quiet-dark"];
export const MIN_BRIGHTNESS = 50;
export const MAX_BRIGHTNESS = 100;

export function normalizeDisplayMode(raw) {
  if (raw === "eye-comfort" || raw === "quiet-dark" || raw === "light") return raw;
  if (raw === "dark") return "quiet-dark";
  return "light";
}

export function clampBrightness(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return MAX_BRIGHTNESS;
  return Math.max(MIN_BRIGHTNESS, Math.min(MAX_BRIGHTNESS, Math.round(n)));
}

export function getStoredDisplayMode() {
  try {
    const stored = localStorage.getItem(DISPLAY_MODE_KEY);
    if (stored) return normalizeDisplayMode(stored);
    const legacy = localStorage.getItem("flowtime_theme");
    if (legacy === "dark") return "quiet-dark";
  } catch {}
  return "light";
}

export function getStoredBrightness() {
  try {
    const stored = localStorage.getItem(BRIGHTNESS_KEY);
    if (stored !== null && stored !== "") return clampBrightness(stored);
  } catch {}
  return MAX_BRIGHTNESS;
}

export function syncSystemThemeColor(modeOrDark = "light") {
  if (typeof document === "undefined") return;
  const mode =
    typeof modeOrDark === "boolean"
      ? modeOrDark
        ? "quiet-dark"
        : "light"
      : normalizeDisplayMode(modeOrDark);
  const color =
    mode === "quiet-dark"
      ? "#141821"
      : mode === "eye-comfort"
        ? "#f3ead8"
        : "#ffffff";

  const allThemeMetas = document.querySelectorAll('meta[name="theme-color"]');
  if (allThemeMetas.length > 0) {
    allThemeMetas.forEach((m, idx) => {
      if (idx === 0) {
        m.removeAttribute("media");
        m.setAttribute("content", color);
      } else {
        m.parentNode?.removeChild(m);
      }
    });
  } else {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = color;
    document.head.appendChild(meta);
  }
  const tileMeta = document.querySelector('meta[name="msapplication-TileColor"]');
  if (tileMeta) {
    tileMeta.setAttribute("content", color);
  }
}

export function applyDisplayModeToDom(mode) {
  if (typeof document === "undefined") return;
  const normalized = normalizeDisplayMode(mode);
  const root = document.documentElement;
  root.classList.remove("dark", "quiet-dark", "eye-comfort");
  if (normalized === "quiet-dark") {
    root.classList.add("dark", "quiet-dark");
  } else if (normalized === "eye-comfort") {
    root.classList.add("eye-comfort");
  }
  syncSystemThemeColor(normalized);
}

export function saveDisplayMode(mode) {
  const normalized = normalizeDisplayMode(mode);
  applyDisplayModeToDom(normalized);
  try {
    localStorage.setItem(DISPLAY_MODE_KEY, normalized);
    localStorage.setItem("flowtime_theme", normalized === "quiet-dark" ? "dark" : "light");
  } catch {}
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(DISPLAY_SETTINGS_EVENT, {
        detail: { displayMode: normalized, brightness: getStoredBrightness() },
      })
    );
  }
  return normalized;
}

export function saveBrightness(val) {
  const clamped = clampBrightness(val);
  try {
    localStorage.setItem(BRIGHTNESS_KEY, String(clamped));
  } catch {}
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(DISPLAY_SETTINGS_EVENT, {
        detail: { displayMode: getStoredDisplayMode(), brightness: clamped },
      })
    );
  }
  return clamped;
}

export function useTheme() {
  const [displayMode, setDisplayModeState] = useState(() => getStoredDisplayMode());
  const [brightness, setBrightnessState] = useState(() => getStoredBrightness());

  useEffect(() => {
    const currentMode = getStoredDisplayMode();
    const currentBrightness = getStoredBrightness();
    applyVibe(getVibe());
    applyDisplayModeToDom(currentMode);
    setDisplayModeState(currentMode);
    setBrightnessState(currentBrightness);

    // Purge any legacy stale SW runtime cache that may have cached an old index.html or manifest.json
    if (typeof window !== "undefined" && "caches" in window) {
      caches.delete("apex-surge-app-cache").catch(() => {});
    }

    const handleDisplayChange = (e) => {
      const nextMode = e?.detail?.displayMode
        ? normalizeDisplayMode(e.detail.displayMode)
        : getStoredDisplayMode();
      const nextBrightness =
        e?.detail?.brightness !== undefined
          ? clampBrightness(e.detail.brightness)
          : getStoredBrightness();
      applyDisplayModeToDom(nextMode);
      setDisplayModeState(nextMode);
      setBrightnessState(nextBrightness);
    };

    const handleHydrated = () => {
      const nextMode = getStoredDisplayMode();
      const nextBrightness = getStoredBrightness();
      applyDisplayModeToDom(nextMode);
      setDisplayModeState(nextMode);
      setBrightnessState(nextBrightness);
    };

    window.addEventListener(DISPLAY_SETTINGS_EVENT, handleDisplayChange);
    window.addEventListener("apex-storage-hydrated", handleHydrated);
    window.addEventListener("storage", handleHydrated);
    return () => {
      window.removeEventListener(DISPLAY_SETTINGS_EVENT, handleDisplayChange);
      window.removeEventListener("apex-storage-hydrated", handleHydrated);
      window.removeEventListener("storage", handleHydrated);
    };
  }, []);

  const setDisplayMode = useCallback((mode) => {
    const saved = saveDisplayMode(mode);
    setDisplayModeState(saved);
  }, []);

  const setBrightness = useCallback((val) => {
    const saved = saveBrightness(val);
    setBrightnessState(saved);
  }, []);

  const toggle = useCallback(() => {
    const nextMode = displayMode === "quiet-dark" ? "light" : "quiet-dark";
    const saved = saveDisplayMode(nextMode);
    setDisplayModeState(saved);
  }, [displayMode]);

  const theme = displayMode === "quiet-dark" ? "dark" : "light";

  return {
    theme,
    displayMode,
    brightness,
    setDisplayMode,
    setBrightness,
    toggle,
  };
}