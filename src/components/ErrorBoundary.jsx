import { Component } from "react";
import { Capacitor } from "@capacitor/core";
import { AlertTriangle, RefreshCw, Home, WifiOff, Trash2 } from "lucide-react";

function isNativePlatformSafe() {
  try {
    return typeof Capacitor !== "undefined" && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export async function clearAppCacheAndReload() {
  try {
    if (typeof window !== "undefined" && "caches" in window) {
      const names = await caches.keys();
      await Promise.all(names.map((n) => caches.delete(n).catch(() => {})));
    }
  } catch {}

  try {
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister().catch(() => {})));
    }
  } catch {}

  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("ssc_route");
      sessionStorage.removeItem("ssc_last_route");
    }
  } catch {}

  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("apex_ota_pending_bundle_v1");
      localStorage.removeItem("ssc_route");
      localStorage.removeItem("ssc_last_route");
    }
  } catch {}

  if (typeof window !== "undefined") {
    if (isNativePlatformSafe()) {
      try {
        window.location.hash = "#/";
      } catch {}
      window.location.reload();
    } else {
      window.location.replace("/");
    }
  }
}

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, clearing: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    const isDynamicImportError =
      this.state.error?.message?.includes("dynamically imported module") ||
      this.state.error?.message?.includes("Failed to fetch") ||
      this.state.error?.message?.includes("Loading chunk");

    if (isDynamicImportError && typeof window !== "undefined") {
      if (navigator.onLine) {
        window.location.reload();
        return;
      }
    }
    this.setState({ hasError: false, error: null });
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("ssc_route", "/");
      } catch {}
      if (isNativePlatformSafe()) {
        window.location.hash = "#/";
        window.location.reload();
      } else {
        window.location.assign("/");
      }
    }
  };

  handleClearCacheAndReload = async () => {
    this.setState({ clearing: true });
    await clearAppCacheAndReload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
      const rawMessage =
        this.state.error?.message ||
        (typeof this.state.error === "string" ? this.state.error : "An unexpected runtime error occurred.");
      const isDynamicImportError =
        rawMessage.includes("dynamically imported module") ||
        rawMessage.includes("Failed to fetch") ||
        rawMessage.includes("Loading chunk");

      return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-background text-foreground">
          <div className="w-full max-w-md flex flex-col items-center p-6 bg-card border border-border rounded-2xl text-center space-y-4 shadow-sm">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isOffline ? "bg-amber-500/10 text-amber-500" : "bg-rose-500/10 text-rose-500"}`}>
              {isOffline ? <WifiOff className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold">
                {isOffline && isDynamicImportError ? "Module not yet cached for offline use" : "Apex Surge Recovery"}
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm">
                {isOffline && isDynamicImportError
                  ? "This view hadn't finished caching before going offline. Retry, or return to Home where your local progress is ready."
                  : isDynamicImportError
                  ? "A new update was deployed or your connection was interrupted while loading this module."
                  : "Something interrupted rendering. Your study progress is safe in local storage."}
              </p>
            </div>
            <div className="w-full rounded-xl bg-muted/70 border border-border/70 px-3 py-2.5 text-left">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Error Details
              </p>
              <p className="text-xs font-mono text-foreground break-words max-h-28 overflow-auto">
                {rawMessage}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 w-full">
              <button
                type="button"
                disabled={this.state.clearing}
                onClick={this.handleClearCacheAndReload}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {this.state.clearing ? "Clearing..." : "Clear Cache & Reload"}
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-accent text-foreground text-xs font-medium transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Try Again
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-accent text-foreground text-xs font-medium transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
