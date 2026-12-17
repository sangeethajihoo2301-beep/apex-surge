import { useState } from "react";
import { Download, Smartphone, CheckCircle, X, Share2, PlusSquare } from "lucide-react";
import { usePWAInstall } from "@/lib/usePWAInstall";
import { isNativeCapacitorRuntime } from "@/lib/nativePlatform";

export function PWAInstallButton({ variant = "header" }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  const isStandaloneOrNative =
    isInstalled ||
    isNativeCapacitorRuntime() ||
    (typeof window !== "undefined" &&
      (Boolean(window.Capacitor?.isNativePlatform?.()) ||
        Boolean(window.matchMedia?.("(display-mode: standalone)")?.matches) ||
        window.navigator?.standalone === true));

  // If already installed (native Capacitor APK or standalone PWA mode)
  if (isStandaloneOrNative) {
    if (variant === "settings") {
      return (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>App Installed on Device (Standalone Mode)</span>
        </div>
      );
    }
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        setInstallSuccess(true);
      }
    } else if (isIOS) {
      setShowGuide(true);
    } else {
      // Fallback guide for Android / Chrome if event was captured earlier
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === "header" ? (
        <button
          onClick={handleInstallClick}
          title="Install App for Offline Study"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-violet-600 hover:bg-violet-700 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shrink-0 border border-violet-500/30"
        >
          <Download className="w-3.5 h-3.5 animate-bounce" />
          <span className="hidden sm:inline">Install App</span>
          <span className="sm:hidden">Install</span>
        </button>
      ) : variant === "sidebar" ? (
        <button
          onClick={handleInstallClick}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-violet-600/10 hover:bg-violet-600/20 text-violet-600 dark:text-violet-400 text-xs font-bold border border-violet-500/20 transition-all active:scale-98"
        >
          <Download className="w-4 h-4" />
          <span>Install Android App (Offline)</span>
        </button>
      ) : (
        /* Settings modal variant */
        <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-violet-600/15 flex items-center justify-center text-violet-600 dark:text-violet-400">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">Install Mobile App (PWA)</p>
                <p className="text-[11px] text-muted-foreground">Works 100% offline with zero data consumption</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleInstallClick}
              className="h-8 px-3.5 rounded-lg bg-violet-600 hover:bg-violet-700 active:scale-95 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              Install
            </button>
          </div>
        </div>
      )}

      {/* Guide Dialog for iOS / Manual Android installation */}
      {showGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl bg-card border border-border p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-violet-600 flex items-center justify-center text-white font-bold text-sm">
                  ⚡
                </div>
                <h3 className="text-sm font-bold text-foreground">Install Apex Surge</h3>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p className="font-semibold text-foreground">To install on iPhone / iPad (iOS):</p>
                <ol className="list-decimal list-inside space-y-2 text-xs">
                  <li className="flex items-start gap-2">
                    <Share2 className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
                    <span>Tap the <strong>Share</strong> button at the bottom of Safari.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <PlusSquare className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
                    <span>Scroll down and select <strong>Add to Home Screen</strong>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Open from your home screen for full offline mock tests and study timers!</span>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p className="font-semibold text-foreground">To install on Android / Chrome:</p>
                <ol className="list-decimal list-inside space-y-2 text-xs">
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-violet-600 shrink-0">1.</span>
                    <span>Tap the <strong>three dots (⋮)</strong> menu in Chrome.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Download className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
                    <span>Select <strong>"Install app"</strong> or <strong>"Add to Home Screen"</strong>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Launch the app anytime directly from your app drawer, even without internet!</span>
                  </li>
                </ol>
              </div>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="w-full h-9 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-colors"
            >
              Got it!
            </button>
          </div>
        </div>
      )}

      {installSuccess && (
        <div className="fixed bottom-5 right-5 z-[100] flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-xl animate-in slide-in-from-bottom duration-300">
          <CheckCircle className="w-4 h-4" />
          <span>Apex Surge installed successfully!</span>
        </div>
      )}
    </>
  );
}
