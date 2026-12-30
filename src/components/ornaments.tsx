import type { WeddingTheme } from "../data/weddings";
import { HeartIcon } from "./icons";

interface ThemeOrnamentProps {
  theme: WeddingTheme;
}

export function OrnamentalDivider({
  theme,
  variant = "crest",
  className = "",
}: ThemeOrnamentProps & { variant?: "heart" | "crest"; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 text-theme-secondary/65 ${className}`}
    >
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-theme-secondary/50 sm:w-16" />
      {variant === "heart" ? (
        <HeartIcon outline className="h-3.5 w-3.5 shrink-0" />
      ) : theme === "starlit" ? (
        <svg viewBox="0 0 24 12" fill="none" className="h-3 w-6 shrink-0">
          <circle cx="4" cy="6" r="1.2" fill="currentColor" fillOpacity="0.55" />
          <path
            d="M12 1.5L16.5 6L12 10.5L7.5 6L12 1.5Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="20" cy="6" r="1.2" fill="currentColor" fillOpacity="0.55" />
        </svg>
      ) : (
        <svg viewBox="0 0 28 12" fill="none" className="h-3 w-7 shrink-0">
          <path d="M2 6C5 3 8 9 11 6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          <circle
            cx="14"
            cy="6"
            r="2.2"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M17 6C20 3 23 9 26 6"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-theme-secondary/50 sm:w-16" />
    </div>
  );
}
