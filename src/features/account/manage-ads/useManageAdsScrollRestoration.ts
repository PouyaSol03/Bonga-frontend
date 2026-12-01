import { useEffect, useRef } from "react";

/**
 * Preserves and restores the scroll position of a manage-ads `<main>` container
 * across navigations to ad detail/state pages and back.
 */
export function useManageAdsScrollRestoration(storageKey: string, isReady: boolean) {
  const scrollRef = useRef<HTMLElement | null>(null);
  const restoredKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let frameId = 0;
    const handleScroll = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = 0;
        try {
          sessionStorage.setItem(storageKey, String(el.scrollTop));
        } catch {
          // Ignore storage quota/access errors
        }
      });
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      el.removeEventListener("scroll", handleScroll);
    };
  }, [storageKey]);

  useEffect(() => {
    if (!isReady || restoredKeyRef.current === storageKey) return;
    const el = scrollRef.current;
    if (!el) return;

    restoredKeyRef.current = storageKey;
    try {
      const saved = sessionStorage.getItem(storageKey);
      const parsed = saved ? Number(saved) : 0;
      if (Number.isFinite(parsed) && parsed > 0) {
        window.requestAnimationFrame(() => {
          if (scrollRef.current) {
            scrollRef.current.scrollTop = parsed;
          }
        });
      }
    } catch {
      // Ignore storage access errors
    }
  }, [isReady, storageKey]);

  return scrollRef;
}
