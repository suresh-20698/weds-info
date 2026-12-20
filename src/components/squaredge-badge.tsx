import { ArrowUpRightIcon, HeartIcon } from "./icons";

export function SquaredgeBadge() {
  return (
    <a
      href="https://squaredge.in"
      target="_blank"
      rel="noopener noreferrer"
      title="Visit Squaredge - Digital Product Studio"
      className="group inline-flex items-center gap-1.5 rounded-full border border-theme-primary/15 bg-theme-surface/55 px-3 py-1 text-[11px] text-theme-muted shadow-xs transition-all duration-300 hover:border-theme-primary/45 hover:bg-theme-surface/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg"
    >
      <span>Crafted with</span>
      <HeartIcon className="h-3 w-3 text-rose-500/90 transition-transform duration-300 group-hover:scale-110" />
      <span>by</span>
      <span className="flex items-center gap-1 pl-0.5">
        <svg
          className="h-3.5 w-3.5 text-theme-primary transition-colors duration-300"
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
        <span className="text-[11px] font-bold tracking-wide text-theme-primary transition-colors">
          Squaredge
        </span>
      </span>
      <ArrowUpRightIcon className="h-3 w-3 text-theme-muted/70 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-theme-primary" />
    </a>
  );
}
