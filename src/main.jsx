import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import App from '@/App.jsx';
import { ErrorBoundary, clearAppCacheAndReload } from '@/components/ErrorBoundary';
import { notifyNativeAppReady } from '@/lib/nativeUpdater';
import '@/index.css';

const IS_NATIVE_CAPACITOR = (() => {
  try {
    return typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
})();

// CRITICAL: Immediately notify @capgo/capacitor-updater on native startup inside try/catch
// so healthy builds never roll back. Never calls CapacitorUpdater.set() during render.
if (IS_NATIVE_CAPACITOR) {
  notifyNativeAppReady();
}

function isBenignRuntimeMessage(msg) {
  const s = String(msg || '');
  return (
    !s ||
    s.includes('WebSocket') ||
    s.includes('closed without opened') ||
    s.includes('resource-exhausted') ||
    s.includes('Quota limit exceeded') ||
    s.includes('ResizeObserver loop') ||
    s.includes('AbortError') ||
    s.includes('signal is aborted') ||
    s.includes('The operation was aborted') ||
    s.includes('Non-Error promise rejection')
  );
}

function renderGlobalCrashRecoveryCard(errorLike) {
  if (typeof document === 'undefined') return;
  try {
    if (typeof window !== 'undefined' && typeof window.__APEX_HIDE_INITIAL_LOADER__ === 'function') {
      window.__APEX_HIDE_INITIAL_LOADER__();
    }
    const existing = document.getElementById('apex-crash-recovery-overlay');
    if (existing) return;

    const message =
      (errorLike && typeof errorLike === 'object' && errorLike.message) ||
      (typeof errorLike === 'string' ? errorLike : String(errorLike || 'Unexpected runtime error'));

    const overlay = document.createElement('div');
    overlay.id = 'apex-crash-recovery-overlay';
    overlay.setAttribute(
      'style',
      'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;background:#ffffff;color:#0f172a;font-family:system-ui,-apple-system,sans-serif'
    );

    const card = document.createElement('div');
    card.setAttribute(
      'style',
      'width:100%;max-width:420px;border:1px solid #e2e8f0;border-radius:16px;padding:24px;background:#f8fafc;box-shadow:0 10px 30px rgba(15,23,42,0.08);text-align:center'
    );

    const title = document.createElement('h2');
    title.textContent = 'Apex Surge Recovery';
    title.setAttribute('style', 'margin:0 0 8px 0;font-size:18px;font-weight:700;color:#0f172a');

    const desc = document.createElement('p');
    desc.textContent = 'An unexpected error prevented the screen from rendering. Your study data is preserved locally.';
    desc.setAttribute('style', 'margin:0 0 14px 0;font-size:13px;line-height:1.5;color:#475569');

    const errBox = document.createElement('div');
    errBox.setAttribute(
      'style',
      'text-align:left;background:#ffffff;border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;margin-bottom:16px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#b91c1c;word-break:break-word;max-height:140px;overflow:auto'
    );
    errBox.textContent = message;

    const btnRow = document.createElement('div');
    btnRow.setAttribute('style', 'display:flex;gap:8px;justify-content:center;flex-wrap:wrap');

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.textContent = 'Clear Cache & Reload';
    clearBtn.setAttribute(
      'style',
      'padding:10px 16px;border-radius:10px;border:none;background:#7c3aed;color:#ffffff;font-weight:600;font-size:13px;cursor:pointer'
    );
    clearBtn.onclick = () => {
      clearBtn.textContent = 'Clearing...';
      clearBtn.disabled = true;
      clearAppCacheAndReload();
    };

    const dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.textContent = 'Reload';
    dismissBtn.setAttribute(
      'style',
      'padding:10px 16px;border-radius:10px;border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;font-weight:600;font-size:13px;cursor:pointer'
    );
    dismissBtn.onclick = () => {
      window.location.reload();
    };

    btnRow.appendChild(clearBtn);
    btnRow.appendChild(dismissBtn);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(errBox);
    card.appendChild(btnRow);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
  } catch {}
}

// Global crash recovery for uncaught runtime errors and unhandled promise rejections
if (typeof window !== 'undefined') {
  window.__APEX_RENDER_CRASH_CARD__ = renderGlobalCrashRecoveryCard;

  const prevOnError = window.onerror;
  window.onerror = function (message, source, lineno, colno, error) {
    const text = error?.message || String(message || '');
    if (!isBenignRuntimeMessage(text)) {
      const rootEl = document.getElementById('root');
      const rootIsBlank = !rootEl || !rootEl.firstElementChild;
      if (rootIsBlank || !window.__APEX_APP_MOUNTED__) {
        renderGlobalCrashRecoveryCard(error || text);
      }
    }
    if (typeof prevOnError === 'function') {
      return prevOnError.call(this, message, source, lineno, colno, error);
    }
    return false;
  };

  const prevOnRejection = window.onunhandledrejection;
  window.onunhandledrejection = function (event) {
    const reason = event?.reason;
    const text = reason?.message || String(reason || '');
    if (!isBenignRuntimeMessage(text)) {
      const rootEl = document.getElementById('root');
      const rootIsBlank = !rootEl || !rootEl.firstElementChild;
      if (rootIsBlank || !window.__APEX_APP_MOUNTED__) {
        renderGlobalCrashRecoveryCard(reason || text);
      }
    }
    if (typeof prevOnRejection === 'function') {
      return prevOnRejection.call(this, event);
    }
    return undefined;
  };

  // Prevent Vite dynamic chunk preload errors from crashing the app when offline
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

  window.addEventListener('online', () => {
    navigator.serviceWorker.ready.then(triggerSwWarmup).catch(() => {});
  });

  if (document.readyState !== 'loading') {
    setTimeout(registerSW, 20);
  } else {
    document.addEventListener('DOMContentLoaded', () => setTimeout(registerSW, 20), { once: true });
  }
} else if (typeof window !== 'undefined' && 'serviceWorker' in navigator && IS_NATIVE_CAPACITOR) {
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

try {
  const rootEl = document.getElementById('root');
  if (!rootEl) {
    throw new Error('Root element #root not found in document.');
  }
  createRoot(rootEl).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
  if (typeof window !== 'undefined') {
    window.__APEX_APP_MOUNTED__ = true;
    if (typeof window.__APEX_HIDE_INITIAL_LOADER__ === 'function') {
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => window.__APEX_HIDE_INITIAL_LOADER__?.());
      } else {
        setTimeout(() => window.__APEX_HIDE_INITIAL_LOADER__?.(), 0);
      }
    }
  }
} catch (mountErr) {
  console.error('[Apex Surge] Fatal mount error:', mountErr);
  renderGlobalCrashRecoveryCard(mountErr);
}
