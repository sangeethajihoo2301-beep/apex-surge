import { lazy } from "react";

/**
 * Wraps React.lazy dynamic imports with automatic retry logic so transient
 * Vite dev-server dep re-optimizations or brief mobile network blips never
 * crash lazy-loaded pages or overlays.
 */
export function lazyWithRetry(importer, { retries = 3, delayMs = 250, optionalFallback = null } = {}) {
  return lazy(async () => {
    let lastErr;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await importer();
      } catch (err) {
        lastErr = err;
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
        }
      }
    }
    if (optionalFallback) {
      return { default: optionalFallback };
    }
    throw lastErr;
  });
}
