import { useEffect, useRef } from "react";

/** Block the device/browser back button while `active` is true. Pressing back
 *  calls the latest `onBack` instead of navigating away. On unmount (closed
 *  via X), it pops its own history entry so no phantom back-press is left. */
export function useBackGuard(active, onBack) {
  const ref = useRef(onBack);
  useEffect(() => { ref.current = onBack; }, [onBack]);

  useEffect(() => {
    if (!active) return;
    let consumed = false;
    try { window.history.pushState({ backGuard: 1 }, ""); } catch {}
    function onPop() {
      if (consumed) return;
      consumed = true;
      ref.current();
    }
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      if (!consumed) { try { window.history.back(); } catch {} }
    };
  }, [active]);
}