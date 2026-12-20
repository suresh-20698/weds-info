import { useLayoutEffect } from "react";
import type { WeddingTheme } from "../data/weddings";

export function useDocumentTheme(theme: WeddingTheme): void {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);
}
