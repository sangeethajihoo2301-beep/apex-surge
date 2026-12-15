import { createRoot } from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import App from '@/App.jsx'
import '@/index.css'

const IS_NATIVE_CAPACITOR = (() => {
  try {
    return typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
})();

// Prevent Vite dynamic chunk preload errors from crashing the app when offline
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    console.debug('[Vite] Suppressed preloadError while offline or switching networks');
  });
}

// Single deduplicated Service Worker registration (shared with notifications.js)
// Uses updateViaCache: 'none' so mobile browsers ALWAYS fetch fresh /sw.js and never stay stuck on stale broken SWs.
// Disabled inside native Capacitor APK where assets load locally from disk & Capgo OTA bundles.
if (typeof window !== 'undefined' && 'serviceWorker' in navigator && !IS_NATIVE_CAPACITOR) {
  window.__APEX_SW_REG_PROMISE__ = null;

  const triggerSwWarmup = (reg) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      const target = navigator.serviceWorker.controller || reg?.active;
      if (target) {
        target.postMessage({ type: 'WARMUP_APP_SHELL' });
      }
    } catch {}
  };

  const registerSW = () => {
    if (window.__APEX_SW_REG_PROMISE__) return window.__APEX_SW_REG_PROMISE__;
    window.__APEX_SW_REG_PROMISE__ = (async () => {
      try {
        const swUrl = import.meta.env.DEV ? '/dev-sw.js?dev-sw' : '/sw.js';

        // Eliminate any competing Service Workers (such as a standalone /firebase-messaging-sw.js
        // registered on /firebase-cloud-messaging-push-scope) so ONLY ONE unified SW handles push & clicks.
        try {
          const existingRegs = await navigator.serviceWorker.getRegistrations();
          const rootScope = new URL('/', window.location.origin).href;
          for (const existing of existingRegs) {
            const scriptUrl =
              existing.active?.scriptURL ||
              existing.waiting?.scriptURL ||
              existing.installing?.scriptURL ||
              '';
            const isUnifiedRootSw =
              existing.scope === rootScope &&
              (scriptUrl.endsWith('/sw.js') || scriptUrl.includes('/dev-sw.js'));
            if (!isUnifiedRootSw) {
              await existing.unregister().catch(() => {});
            }
          }
        } catch {}

        const reg = await navigator.serviceWorker.register(swUrl, {
          scope: '/',
          type: 'classic',
          updateViaCache: 'none',
        });

        // Immediately promote any waiting worker so updated offline shell activates fast
        if (reg.waiting) {
          try {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          } catch {}
        }

        reg.addEventListener('updatefound', () => {
          const installingWorker = reg.installing;
          if (installingWorker) {
            installingWorker.addEventListener('statechange', () => {
              if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                installingWorker.postMessage({ type: 'SKIP_WAITING' });
              } else if (installingWorker.state === 'activated') {
                triggerSwWarmup(reg);
              }
            });
          }
        });

        // Gently check for SW updates & register Periodic/One-Shot Background Sync after initial paint
        setTimeout(async () => {
          try {
            if (navigator.onLine !== false) {
              reg.update().catch(() => {});
            }
          } catch {}
          try {
            if (reg && 'periodicSync' in reg) {
              const status = await navigator.permissions.query({ name: 'periodic-background-sync' });
              if (status.state === 'granted') {
                await reg.periodicSync.register('apex-reminder-check', { minInterval: 5 * 60 * 1000 });
                await reg.periodicSync.register('check-reminders', { minInterval: 5 * 60 * 1000 });
              }
            }
          } catch {}
          try {
            if (reg && 'sync' in reg) {
              await reg.sync.register('apex-reminder-check');
              await reg.sync.register('check-reminders');
            }
          } catch {}
          triggerSwWarmup(reg);
        }, 800);

        return reg;
      } catch (err) {
        console.debug('[SW] Registration note:', err);
        return null;
      }
    })();
    return window.__APEX_SW_REG_PROMISE__;
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    window.dispatchEvent(new CustomEvent('apex-sw-activated'));
    navigator.serviceWorker.ready.then(triggerSwWarmup).catch(() => {});
  });

  // Also re-warm offline banks when coming back online after an offline session
  window.addEventListener('online', () => {
    navigator.serviceWorker.ready.then(triggerSwWarmup).catch(() => {});
  });

  // Register immediately after first frame so cold boot isn't blocked but SW installs right away
  if (document.readyState !== 'loading') {
    setTimeout(registerSW, 20);
  } else {
    document.addEventListener('DOMContentLoaded', () => setTimeout(registerSW, 20), { once: true });
  }
} else if (typeof window !== 'undefined' && 'serviceWorker' in navigator && IS_NATIVE_CAPACITOR) {
  // Native Capacitor serves assets directly from local storage — never register a SW,
  // and silently unregister any stale SW left over from an earlier build after first paint.
  setTimeout(() => {
    try {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const reg of regs) {
          reg.unregister().catch(() => {});
        }
      }).catch(() => {});
    } catch {}
  }, 1500);
}

// Global deferred prompt capture for in-app PWA install trigger
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__pwaDeferredPrompt = e;
    window.dispatchEvent(new CustomEvent('pwa-installable', { detail: e }));
  });
  window.addEventListener('appinstalled', () => {
    window.__pwaDeferredPrompt = null;
    window.dispatchEvent(new CustomEvent('pwa-installed'));
  });
}

createRoot(document.getElementById('root')).render(
  <App />
);

// Immediately dismiss the static startup loader as soon as React commits the first frame
if (typeof window !== 'undefined' && typeof window.__APEX_HIDE_INITIAL_LOADER__ === 'function') {
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => window.__APEX_HIDE_INITIAL_LOADER__?.());
  } else {
    setTimeout(() => window.__APEX_HIDE_INITIAL_LOADER__?.(), 0);
  }
}
