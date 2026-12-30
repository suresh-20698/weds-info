import type { CeremonyEvent } from "../data/weddings";
import { useCountdown } from "../hooks/use-countdown";

interface CountdownProps {
  event: CeremonyEvent;
}

export function Countdown({ event }: CountdownProps) {
  const countdown = useCountdown(event.startIso, event.endIso);

  if (countdown.status !== "upcoming") {
    return (
      <div className="mx-auto w-full max-w-md text-center">
        <p className="font-display text-3xl font-bold text-theme-primary">
          {countdown.status === "live" ? "Celebrating Today" : "Happily Ever After"}
        </p>
        <p className="mt-1 text-xs font-medium tracking-wide text-theme-muted">{event.dateLabel}</p>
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
    <div className="mx-auto w-full max-w-md text-center">
      <p className="mb-3 text-sm font-medium tracking-wide text-theme-muted sm:text-base">
        Counting down to <span className="font-semibold text-theme-primary">{event.dateLabel}</span>
      </p>
      <div className="grid grid-cols-4 divide-x divide-theme-primary/20 rounded-2xl border border-theme-primary/25 bg-theme-surface/80 py-3.5 shadow-xs backdrop-blur-[4px] sm:py-4">
        {units.map((item) => {
          const padded = String(item.value).padStart(2, "0");
          return (
            <div
              key={item.unit}
              aria-label={`${padded} ${item.unit}`}
              className="flex flex-col items-center justify-center gap-1 px-1"
            >
              <p
                key={padded}
                className={`font-num text-3xl leading-none font-semibold tabular-nums lining-nums motion-safe:animate-[calendar-flip_0.35s_cubic-bezier(0.22,1,0.36,1)_both] sm:text-4xl ${
                  item.accent ? "text-theme-secondary" : "text-theme-primary"
                }`}
              >
                {padded}
              </p>
              <span className="text-[10px] font-semibold tracking-[0.16em] text-theme-muted uppercase">
                {item.unit}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
