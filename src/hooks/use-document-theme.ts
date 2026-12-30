import { useLayoutEffect } from "react";
import type { WeddingTheme } from "../data/weddings";

const THEME_COLORS: Record<WeddingTheme, string> = {
  starlit: "#101215",
  lagoon: "#081c2b",
};

const DEFAULT_THEME_COLOR = "#faf6ee";

export function useDocumentTheme(theme: WeddingTheme): void {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", THEME_COLORS[theme]);
    }

    return () => {
      delete document.documentElement.dataset.theme;
      if (meta) {
        meta.setAttribute("content", DEFAULT_THEME_COLOR);
      }
    };
  }, [theme]);
}
