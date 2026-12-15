import { useState, useEffect } from "react";
import { WifiOff, Check, X } from "lucide-react";

export function OfflineIndicator() {
  const [bannerState, setBannerState] = useState(null); // null | "offline" | "reconnected"

  useEffect(() => {
    let timer = null;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setBannerState("offline");
      timer = setTimeout(() => {
        setBannerState(null);
      }, 2600);
    }

    const handleOnline = () => {
      if (timer) clearTimeout(timer);
      setBannerState("reconnected");
      timer = setTimeout(() => {
        setBannerState(null);
      }, 2200);
    };

    const handleOffline = () => {
      if (timer) clearTimeout(timer);
      setBannerState("offline");
      timer = setTimeout(() => {
        setBannerState(null);
      }, 2500);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!bannerState) return null;

  if (bannerState === "reconnected") {
    return (
      <div
        onClick={() => setBannerState(null)}
        role="status"
        className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-emerald-600/95 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg cursor-pointer animate-in fade-in slide-in-from-top-2 duration-200"
      >
        <Check className="w-3.5 h-3.5 shrink-0" />
        <span>Back Online</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setBannerState(null);
          }}
          className="ml-1 p-0.5 rounded-full hover:bg-white/20 transition-colors"
          aria-label="Dismiss"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={() => setBannerState(null)}
      role="status"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-slate-900/95 backdrop-blur-md border border-amber-500/40 px-3.5 py-1.5 text-xs font-semibold text-amber-400 shadow-lg cursor-pointer animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>Offline Mode Ready</span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setBannerState(null);
        }}
        className="ml-1 p-0.5 rounded-full hover:bg-white/10 transition-colors"
        aria-label="Dismiss"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}
