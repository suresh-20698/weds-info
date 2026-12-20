import { useEffect, useState } from "react";

function shouldRevealImmediately(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return (
    window.matchMedia("(min-width: 1024px)").matches ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function useMobileReveal(delayMs = 3_200): boolean {
  const [revealed, setRevealed] = useState(shouldRevealImmediately);

  useEffect(() => {
    if (revealed) {
      return;
    }

    const timer = window.setTimeout(() => {
      setRevealed(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [delayMs, revealed]);

  return revealed;
}
