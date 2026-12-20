import type { CeremonyEvent } from "../data/weddings";
import { useCountdown } from "../hooks/use-countdown";

interface CountdownProps {
  event: CeremonyEvent;
}

export function Countdown({ event }: CountdownProps) {
  const countdown = useCountdown(event.startIso, event.endIso);

  if (countdown.status !== "upcoming") {
    return (
      <div className="mt-7 w-full max-w-md">
        <div className="rounded-3xl border border-theme-primary/15 bg-theme-bg/50 px-5 py-4 shadow-sm backdrop-blur-md">
          <p className="font-display text-3xl font-bold text-theme-primary">
            {countdown.status === "live" ? "Celebrating Today" : "Happily Ever After"}
          </p>
          <p className="mt-1 text-xs font-medium tracking-wide text-theme-muted">
            {event.dateLabel}
          </p>
        </div>
      </div>
    );
  }

  const units = [
    { value: countdown.days, unit: "Days", accent: true },
    { value: countdown.hours, unit: "Hours", accent: false },
    { value: countdown.minutes, unit: "Minutes", accent: false },
    { value: countdown.seconds, unit: "Seconds", accent: false },
  ];

  return (
    <div className="mt-7 w-full max-w-md">
      <div className="rounded-3xl border border-theme-primary/15 bg-theme-bg/50 p-3.5 shadow-sm backdrop-blur-md sm:p-4">
        <p className="mb-3 text-xs font-medium tracking-wide text-theme-muted">
          Counting down to{" "}
          <span className="font-semibold text-theme-primary">{event.dateLabel}</span>
        </p>
        <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
          {units.map((item, idx) => {
            const padded = String(item.value).padStart(2, "0");
            return (
              <div key={item.unit} className="flex flex-1 items-center gap-1.5 sm:gap-2.5">
                <div
                  aria-label={`${padded} ${item.unit}`}
                  className={`relative flex-1 overflow-hidden rounded-2xl border bg-gradient-to-b py-3 ring-1 ring-inset ring-white/50 sm:py-3.5 ${
                    item.accent
                      ? "border-theme-secondary/45 from-theme-surface to-theme-bg shadow-[0_3px_0_0_color-mix(in_srgb,var(--theme-secondary)_25%,transparent)]"
                      : "border-theme-primary/18 from-theme-surface/95 to-theme-bg/85 shadow-[0_3px_0_0_color-mix(in_srgb,var(--theme-primary)_14%,transparent)]"
                  }`}
                >
                  <p
                    key={padded}
                    className={`font-num origin-top text-2xl leading-none font-semibold tabular-nums motion-safe:animate-[calendar-flip_0.45s_cubic-bezier(0.22,1,0.36,1)_both] sm:text-3xl lg:text-4xl ${
                      item.accent ? "text-theme-secondary" : "text-theme-primary"
                    }`}
                  >
                    {padded}
                  </p>
                </div>
                {idx < units.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="font-num text-lg font-semibold text-theme-primary/35 select-none sm:text-xl"
                  >
                    :
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
