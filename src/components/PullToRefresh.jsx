import { useState, useRef, useEffect } from "react";
import { RefreshCw } from "lucide-react";

/** Native-feeling pull-to-refresh for touch devices. Wraps page content;
 *  when the user pulls down at the top of the page, a spinner appears and
 *  onRefresh is called. Uses non-passive listeners so preventDefault works.
 *  Skips activation when touch starts inside a fixed overlay (modal/quiz). */
export function PullToRefresh({ onRefresh, children }) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const active = useRef(false);
  const pullRef = useRef(0);
  const refreshingRef = useRef(false);
  const onRefreshRef = useRef(onRefresh);
  const containerRef = useRef(null);

  useEffect(() => { onRefreshRef.current = onRefresh; }, [onRefresh]);
  useEffect(() => { refreshingRef.current = refreshing; }, [refreshing]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function onStart(e) {
      if (window.scrollY > 0 || refreshingRef.current) return;
      const target = e.target;
      if (target && target.closest) {
        // Never activate inside inputs, textareas, editable elements, or modals/overlays
        if (
          target.closest(
            'input, textarea, select, [contenteditable="true"], [data-no-ptr], [class*="fixed"][class*="inset-0"]'
          )
        ) {
          active.current = false;
          return;
        }
      }
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.isContentEditable)
      ) {
        active.current = false;
        return;
      }
      startY.current = e.touches[0].clientY;
      active.current = true;
    }

    function onMove(e) {
      if (!active.current || refreshingRef.current) return;
      if (window.scrollY > 0) {
        active.current = false;
        if (pullRef.current > 0) {
          pullRef.current = 0;
          setPull(0);
        }
        return;
      }
      const d = e.touches[0].clientY - startY.current;
      if (d > 14) {
        if (e.cancelable) e.preventDefault();
        const newPull = Math.min((d - 14) * 0.4, 70);
        pullRef.current = newPull;
        setPull(newPull);
      } else if (pullRef.current > 0) {
        pullRef.current = 0;
        setPull(0);
      }
    }

    function onEnd() {
      if (!active.current) return;
      active.current = false;
      if (pullRef.current >= 50) {
        setRefreshing(true);
        setPull(40);
        Promise.resolve(onRefreshRef.current?.())
          .catch(() => {})
          .finally(() => {
            setRefreshing(false);
            setPull(0);
          });
      } else {
        setPull(0);
      }
    }

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
    };
  }, []);

  return (
    <div ref={containerRef}>
      <div
        className="flex items-center justify-center overflow-hidden"
        style={{ height: pull, transition: active.current ? "none" : "height 0.3s ease" }}
      >
        {(pull > 0 || refreshing) && (
          <RefreshCw
            className={`w-5 h-5 text-primary ${refreshing ? "animate-spin" : ""}`}
            style={{ opacity: Math.min(pull / 50, 1) }}
          />
        )}
      </div>
      {children}
    </div>
  );
}