import { Link } from "react-router";
import { ArrowUpRightIcon, HeartIcon } from "./icons";

export function SquaredgeBadge() {
  return (
    <div className="flex flex-col items-center gap-2.5">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-full border border-theme-secondary/30 bg-theme-surface/45 px-4 py-1.5 text-xs font-medium tracking-wide text-theme-primary shadow-xs backdrop-blur-[2px] transition-all duration-200 hover:-translate-y-0.5 hover:border-theme-secondary/55 hover:bg-theme-surface/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg"
      >
        <span>Want a custom-made invite? Request a quote</span>
        <ArrowUpRightIcon className="h-3.5 w-3.5 text-theme-secondary" />
      </Link>

      <div className="inline-flex items-center gap-1.5 text-[11px] text-theme-muted/85">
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
    </div>
  );
}
