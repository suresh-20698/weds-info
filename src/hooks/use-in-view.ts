import { useEffect, useRef, useState } from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: IntersectionObserverInit = { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
) {
  const ref = useRef<T | null>(null);
  const [isInView, setIsInView] = useState(
    () => prefersReducedMotion() || typeof IntersectionObserver === "undefined",
  );
  const { root = null, rootMargin = "0px 0px -4% 0px", threshold = 0.08 } = options;

  useEffect(() => {
    if (isInView) {
      return;
    }

    const node = ref.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { root, rootMargin, threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isInView, root, rootMargin, threshold]);

  return { ref, isInView };
}
