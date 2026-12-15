import { Component } from "react";
import { AlertTriangle, RefreshCw, Home, WifiOff } from "lucide-react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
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
      window.location.assign("/");
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
      const isDynamicImportError =
        this.state.error?.message?.includes("dynamically imported module") ||
        this.state.error?.message?.includes("Failed to fetch") ||
        this.state.error?.message?.includes("Loading chunk");

      return (
        <div className="min-h-[250px] w-full flex flex-col items-center justify-center p-6 bg-card/60 backdrop-blur border border-border/50 rounded-2xl text-center space-y-4 my-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isOffline ? "bg-amber-500/10 text-amber-500" : "bg-rose-500/10 text-rose-500"}`}>
            {isOffline ? <WifiOff className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold">
              {isOffline && isDynamicImportError ? "Module not yet cached for offline use" : "Something went wrong"}
            </h3>
            <p className="text-xs text-muted-foreground max-w-sm">
              {isOffline && isDynamicImportError
                ? "This view hadn't finished caching before going offline. Retry, or return to Home where all cached pages and local progress are ready."
                : isDynamicImportError
                ? "A new update was deployed or your connection was interrupted while loading this section. Please reload to load the latest modules."
                : "An error occurred while displaying this section. Please try refreshing or resetting this view."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {isDynamicImportError && !isOffline ? "Reload Page" : "Try Again"}
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-background hover:bg-accent text-foreground text-xs font-medium transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
