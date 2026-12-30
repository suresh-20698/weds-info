import { useLayoutEffect } from "react";

const DEFAULT_TITLE = "WedCraft by Squaredge";

export function useDocumentTitle(title: string): void {
  useLayoutEffect(() => {
    document.title = title;

    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
}
