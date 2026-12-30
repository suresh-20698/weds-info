import { useEffect, type RefObject } from "react";

export function useScrollProgressVar(targetRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    let rafId = 0;

    function update() {
      rafId = 0;
      const el = targetRef.current;
      if (!el) {
        return;
      }
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const next = scrollable <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / scrollable));
      el.style.setProperty("--scroll-progress", next.toFixed(4));
    }

    function onScroll() {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [targetRef]);
}
