import { useEffect, useState } from "react";
import { isNativeCapacitorRuntime } from "./nativePlatform.js";

function checkIsInstalledOrNative() {
  if (typeof window === "undefined") return false;
  try {
    if (isNativeCapacitorRuntime() || window.Capacitor?.isNativePlatform?.()) {
      return true;
    }
    return (
      Boolean(window.matchMedia?.("(display-mode: standalone)")?.matches) ||
      window.navigator?.standalone === true
    );
  } catch {
    return false;
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(() => (typeof window !== "undefined" ? window.__pwaDeferredPrompt : null));
  const [isInstalled, setIsInstalled] = useState(() => checkIsInstalledOrNative());
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Detect native Capacitor APK or standalone mode (already installed or running as PWA)
    const updateInstalledState = () => {
      setIsInstalled(checkIsInstalledOrNative());
    };
    updateInstalledState();

    const standaloneMql = window.matchMedia?.("(display-mode: standalone)");
    if (standaloneMql && typeof standaloneMql.addEventListener === "function") {
      standaloneMql.addEventListener("change", updateInstalledState);
    }

    // Detect iOS devices
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      window.__pwaDeferredPrompt = e;
    };

    const handleCustomInstallable = (e) => {
      if (e.detail) {
        setDeferredPrompt(e.detail);
        window.__pwaDeferredPrompt = e.detail;
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      window.__pwaDeferredPrompt = null;
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("pwa-installable", handleCustomInstallable);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("pwa-installed", handleAppInstalled);

    if (window.__pwaDeferredPrompt) {
      setDeferredPrompt(window.__pwaDeferredPrompt);
    }

    return () => {
      if (standaloneMql && typeof standaloneMql.removeEventListener === "function") {
        standaloneMql.removeEventListener("change", updateInstalledState);
      }
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("pwa-installable", handleCustomInstallable);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("pwa-installed", handleAppInstalled);
    };
  }, []);

  const install = async () => {
    const promptEvent = deferredPrompt || window.__pwaDeferredPrompt;
    if (!promptEvent) return false;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice && choice.outcome === "accepted") {
        setIsInstalled(true);
        setDeferredPrompt(null);
        window.__pwaDeferredPrompt = null;
        return true;
      }
    } catch (err) {
      console.warn("PWA installation prompt error:", err);
    }
    return false;
  };

  return {
    isInstallable: !!(deferredPrompt || (typeof window !== "undefined" && window.__pwaDeferredPrompt)),
    isInstalled,
    isIOS,
    install,
  };
}
