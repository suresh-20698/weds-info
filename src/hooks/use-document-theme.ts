import { useLayoutEffect } from "react";
import type { WeddingTheme } from "../data/weddings";

const THEME_COLORS: Record<WeddingTheme, string> = {
  peacock: "#f3e0b5",
  ocean: "#d8f3f6",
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
