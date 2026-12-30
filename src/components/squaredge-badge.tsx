import { HeartIcon } from "./icons";

export function SquaredgeBadge() {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-theme-primary/20 bg-theme-surface/65 px-3 py-1 text-[11px] text-theme-muted opacity-90 shadow-2xs backdrop-blur-[2px]">
      <span>Crafted with</span>
      <HeartIcon className="h-3 w-3 text-rose-500/90" />
      <span>by</span>
      <span className="flex items-center gap-1 pl-0.5">
        <svg
          className="h-3.5 w-3.5 text-theme-primary"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="3"
            width="11"
            height="11"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="2"
            className="opacity-70"
          />
          <rect
            x="10"
            y="10"
            width="11"
            height="11"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="2"
            fill="currentColor"
            fillOpacity="0.25"
          />
        </svg>
        <span className="text-[11px] font-bold tracking-wide text-theme-primary">Squaredge</span>
      </span>
    </div>
  );
}
