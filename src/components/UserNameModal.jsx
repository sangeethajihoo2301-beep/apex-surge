import { useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Copy, Check, AlertTriangle, ShieldCheck, ExternalLink, RefreshCw, Globe, UserCheck } from "lucide-react";
import GoogleIcon from "@/components/GoogleIcon";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";

export function UserNameModal() {
  const { loginWithGoogle, loginWithOfflineProfile, authError, clearAuthError } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isOfflineContinuing, setIsOfflineContinuing] = useState(false);

  const currentDomain = typeof window !== "undefined" ? window.location.hostname : "";
  const currentUrl = typeof window !== "undefined" ? window.location.href : "#";
  const isInIframe = typeof window !== "undefined" && window.self !== window.top;

  const handleCopyDomain = () => {
    if (currentDomain) {
      navigator.clipboard.writeText(currentDomain);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    if (clearAuthError) clearAuthError();
    try {
      const res = await loginWithGoogle();
      if (res?.success && res?.user) {
        toast({
          title: "✓ Connected to Google",
          description: `Logged in as ${res.user?.email || "Google Account"}.`,
        });
      } else if (res && !res.success) {
        toast({
          variant: "destructive",
          title: res.errorDetails?.title || "Sign-In Notice",
          description: res.errorDetails?.description || "Could not complete Google sign-in. Open in a new tab or continue as guest.",
        });
      }
    } catch (err) {
      console.error("Google login error in UserNameModal:", err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleContinueOffline = async () => {
    setIsOfflineContinuing(true);
    try {
      await loginWithOfflineProfile("Aspirant");
    } finally {
      setIsOfflineContinuing(false);
    }
  };

  const isUnauthorizedDomain =
    authError?.code === "auth/unauthorized-domain" ||
    authError?.message?.includes("unauthorized-domain") ||
    authError?.description?.includes("not authorized");

  const isNetworkError =
    authError?.code === "auth/network-request-failed" ||
    authError?.message?.toLowerCase()?.includes("network-request-failed") ||
    authError?.title?.toLowerCase()?.includes("network") ||
    authError?.title?.toLowerCase()?.includes("connection");

  return (
    <div className="fixed inset-0 z-[200] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-5 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md rounded-3xl bg-card border border-border p-7 text-center shadow-2xl my-auto"
      >
        <div
          className="w-20 h-20 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-5 shadow-lg"
        >
          <GraduationCap className="w-10 h-10" />
        </div>
        <p className="text-sm font-bold uppercase tracking-wide text-primary mb-1.5">Restricted Access</p>
        <h2 className="text-xl font-bold text-foreground whitespace-nowrap">Welcome to Apex Surge</h2>
        <p className="text-xs text-muted-foreground mt-0.5 mb-1">(by Saju)</p>
        <p className="text-sm text-muted-foreground mb-6">Your SSC Preparation Companion</p>

        {/* Iframe Preview Notice */}
        {isInIframe && !authError && (
          <div className="mb-4 p-3.5 text-left rounded-2xl bg-primary/10 border border-primary/25 text-foreground text-xs leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-foreground text-xs mb-1">
              <Globe className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>Preview Window Detected</span>
            </div>
            <p className="text-muted-foreground text-[11px] mb-2.5">
              For security, browsers block OAuth popup windows inside embedded frames. Open in a new browser tab or continue in local offline mode.
            </p>
            <div className="flex flex-col gap-2">
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-3 rounded-xl text-xs transition-colors shadow-sm no-underline cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in New Tab to Sign In</span>
              </a>
              <button
                type="button"
                onClick={handleContinueOffline}
                disabled={isOfflineContinuing}
                className="w-full flex items-center justify-center gap-1.5 bg-background hover:bg-primary/10 border border-primary/25 text-primary font-medium py-2 px-3 rounded-xl text-xs transition-colors cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{isOfflineContinuing ? "Loading Profile..." : "Continue as Aspirant (Local Mode)"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Auth Error Banner */}
        {authError && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 p-4 text-left rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs leading-relaxed"
          >
            <div className="flex items-start gap-2.5 mb-2 font-semibold text-amber-950 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                {isUnauthorizedDomain
                  ? "Firebase Domain Authorization Required"
                  : isNetworkError
                  ? "Connection Blocked in Iframe / Offline"
                  : authError.title || "Authentication Error"}
              </span>
            </div>

            {isUnauthorizedDomain ? (
              <>
                <p className="mb-2 text-amber-800">
                  Firebase has blocked Google sign-in for this preview domain.
                </p>
                <div className="bg-amber-100/70 p-2 rounded-xl flex items-center justify-between gap-2 border border-amber-200/60 font-mono text-[11px] text-amber-950 mb-2 overflow-x-auto">
                  <span className="truncate">{currentDomain}</span>
                  <button
                    type="button"
                    onClick={handleCopyDomain}
                    className="shrink-0 flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1 rounded-lg text-[10px] font-sans font-semibold transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleContinueOffline}
                  className="w-full mt-2 flex items-center justify-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-3 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Continue in Local Offline Mode</span>
                </button>
              </>
            ) : isNetworkError ? (
              <div className="space-y-2.5 mb-2">
                <p className="text-amber-800 text-[11px]">
                  Browsers enforce third-party cookie isolation inside preview frames, blocking the Google OAuth popup handshake. Open in a new tab or proceed in local mode:
                </p>
                <div className="flex flex-col gap-2">
                  <a
                    href={currentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-medium py-2.5 px-3 rounded-xl text-xs transition-colors shadow-sm no-underline cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open App in New Tab to Sign In</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleContinueOffline}
                    disabled={isOfflineContinuing}
                    className="w-full flex items-center justify-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2.5 px-3 rounded-xl text-xs transition-colors shadow-sm cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>{isOfflineContinuing ? "Loading..." : "Continue in Local Offline Mode"}</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-amber-800 mb-2">{authError.description || authError.message || "Access denied or sign-in failed."}</p>
                <button
                  type="button"
                  onClick={handleContinueOffline}
                  className="w-full mt-2 flex items-center justify-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-3 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Continue in Local Offline Mode</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={clearAuthError}
              className="text-[11px] font-semibold text-amber-700 hover:underline cursor-pointer mt-2 inline-block"
            >
              Dismiss warning
            </button>
          </motion.div>
        )}

        {/* Google Sign-In & Local Guest Buttons */}
        <div className="space-y-2.5 mb-4">
          <button
            onClick={handleGoogleSignIn}
            disabled={isLoggingIn}
            className="w-full h-12 rounded-xl border border-border bg-background hover:bg-accent text-foreground font-semibold transition-colors flex items-center justify-center gap-2.5 shadow-sm disabled:opacity-60 text-sm cursor-pointer"
          >
            {isLoggingIn ? (
              <RefreshCw className="w-4 h-4 text-primary animate-spin" />
            ) : (
              <GoogleIcon className="w-4 h-4 shrink-0" />
            )}
            <span>{isLoggingIn ? "Authenticating..." : "Sign in with Google"}</span>
          </button>

          <button
            onClick={handleContinueOffline}
            disabled={isOfflineContinuing}
            className="w-full h-12 rounded-xl bg-primary/10 hover:bg-primary/15 text-primary border border-primary/25 font-semibold transition-colors flex items-center justify-center gap-2.5 shadow-sm disabled:opacity-60 text-sm cursor-pointer"
          >
            {isOfflineContinuing ? (
              <RefreshCw className="w-4 h-4 text-primary animate-spin" />
            ) : (
              <UserCheck className="w-4 h-4 shrink-0 text-primary" />
            )}
            <span>{isOfflineContinuing ? "Loading Profile..." : "Continue as Local Guest"}</span>
          </button>
        </div>

        <p className="text-[11px] text-muted-foreground flex items-center justify-center gap-1 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
          <span>Secure sign-in with Google or offline guest mode.</span>
        </p>
      </motion.div>
    </div>
  );
}

