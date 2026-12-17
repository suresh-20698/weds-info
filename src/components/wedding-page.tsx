import { useEffect, useState } from "react";
import type { WeddingData } from "../data/weddings";
import { AddToCalendar } from "./add-to-calendar";
import { Backdrop } from "./backdrop";
import { ArrowUpRightIcon, CalendarIcon, HeartIcon, MapPinIcon } from "./icons";
import { SquaredgeBadge } from "./squaredge-badge";

interface WeddingPageProps {
  wedding: WeddingData;
}

type CountdownState =
  | { status: "upcoming"; days: number; hours: number; minutes: number; seconds: number }
  | { status: "live" }
  | { status: "past" };

function getCountdownState(startIso: string, endIso: string, nowMs: number): CountdownState {
  const startMs = new Date(startIso).getTime();
  const endMs = new Date(endIso).getTime();

  if (nowMs >= endMs) {
    return { status: "past" };
  }
  if (nowMs >= startMs) {
    return { status: "live" };
  }

  const totalSeconds = Math.floor((startMs - nowMs) / 1000);
  return {
    status: "upcoming",
    days: Math.floor(totalSeconds / (60 * 60 * 24)),
    hours: Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60)),
    minutes: Math.floor((totalSeconds % (60 * 60)) / 60),
    seconds: totalSeconds % 60,
  };
}

export function WeddingPage({ wedding }: WeddingPageProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [revealed, setRevealed] = useState(false);

  const primaryEvent = wedding.events[wedding.events.length - 1] ?? wedding.events[0];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const revealTimer = window.setTimeout(() => {
      setRevealed(true);
    }, 3_200);
    return () => window.clearTimeout(revealTimer);
  }, []);

  const fullLocation = `${wedding.venue.name} (${wedding.venue.mapUrl})`;

  const calendarOptions = wedding.events.map((ceremony) => ({
    id: ceremony.id,
    label: ceremony.label,
    dateLabel: `${ceremony.dateLabel} · ${ceremony.timeLabel}`,
    filename: `${wedding.slug}-${ceremony.id}`,
    event: {
      title: `${wedding.title} — ${ceremony.label}`,
      description: `${wedding.occasion} at ${wedding.venue.name}`,
      location: fullLocation,
      startIso: ceremony.startIso,
      endIso: ceremony.endIso,
    },
  }));

  const countdown = primaryEvent
    ? getCountdownState(primaryEvent.startIso, primaryEvent.endIso, nowMs)
    : null;

  const mobileRevealClass = revealed
    ? "max-lg:grid-rows-[1fr] max-lg:opacity-100 max-lg:translate-y-0"
    : "max-lg:grid-rows-[0fr] max-lg:opacity-0 max-lg:translate-y-12 max-lg:pointer-events-none";

  return (
    <>
      <title>{wedding.title}</title>
      <div
        data-theme={wedding.theme}
        className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-theme-bg text-theme-fg"
      >
        <Backdrop theme={wedding.theme} />

        <main className="relative z-10 mx-auto flex w-full max-w-[min(94vw,72rem)] flex-1 flex-col justify-between gap-[clamp(1.75rem,4vh,3rem)] px-[clamp(1rem,3vw,2.5rem)] py-[clamp(1.75rem,4vh,3rem)]">
          {/* Top Hero: Couple Names + Live Countdown */}
          <header className="my-auto flex flex-col items-center pt-2 text-center">
            <div className="mb-4 inline-flex items-center gap-3 text-xs font-semibold tracking-[0.18em] text-theme-secondary uppercase motion-safe:animate-[stagger-fade-up_1.4s_cubic-bezier(0.22,1,0.36,1)_0.2s_both]">
              <span className="h-px w-6 bg-theme-secondary/50" aria-hidden="true" />
              <span>{wedding.occasion}</span>
              <span className="h-px w-6 bg-theme-secondary/50" aria-hidden="true" />
            </div>

            <h1 className="font-display text-[clamp(2.85rem,7.5vw,5.25rem)] leading-[1.02] font-bold tracking-normal text-theme-primary">
              <span className="block motion-safe:animate-[name-reveal-left_1.8s_cubic-bezier(0.22,1,0.36,1)_0.4s_both]">
                {wedding.groom}
              </span>
              <span className="my-1 flex items-center justify-center gap-3 text-[clamp(1.7rem,4vw,2.6rem)] font-semibold text-theme-secondary motion-safe:animate-[stagger-fade-up_1.4s_cubic-bezier(0.22,1,0.36,1)_0.9s_both]">
                <span className="h-px w-8 bg-theme-secondary/40" aria-hidden="true" />
                <span>&amp;</span>
                <span className="h-px w-8 bg-theme-secondary/40" aria-hidden="true" />
              </span>
              <span className="block motion-safe:animate-[name-reveal-right_1.8s_cubic-bezier(0.22,1,0.36,1)_1.1s_both]">
                {wedding.bride}
              </span>
            </h1>

            <div
              className="mt-4 flex items-center gap-3 text-theme-secondary/60 motion-safe:animate-[stagger-fade-up_1.4s_cubic-bezier(0.22,1,0.36,1)_1.3s_both]"
              aria-hidden="true"
            >
              <span className="h-px w-10 bg-current" />
              <HeartIcon outline className="h-3.5 w-3.5" />
              <span className="h-px w-10 bg-current" />
            </div>

            <p className="mt-3 max-w-lg text-[clamp(0.875rem,1.4vw,1rem)] leading-relaxed text-theme-muted motion-safe:animate-[stagger-fade-up_1.4s_cubic-bezier(0.22,1,0.36,1)_1.5s_both]">
              “{wedding.blessing}”
            </p>

            {/* Countdown: reveals from bottom after 3.2s on mobile/tablet */}
            <div
              className={`grid w-full justify-items-center motion-safe:transition-[grid-template-rows,opacity,transform] motion-safe:duration-[1800ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:grid-rows-[1fr] motion-reduce:opacity-100 motion-reduce:translate-y-0 lg:grid-rows-[1fr] lg:opacity-100 lg:translate-y-0 ${mobileRevealClass}`}
            >
              <div className="flex w-full flex-col items-center overflow-hidden">
                {/* Calendar-Style Countdown */}
                {countdown && (
                  <div className="mt-7 w-full max-w-md">
                    {countdown.status === "upcoming" ? (
                      <div className="rounded-3xl border border-theme-primary/15 bg-theme-bg/50 p-3.5 shadow-sm backdrop-blur-md sm:p-4">
                        {primaryEvent && (
                          <p className="mb-3 text-xs font-medium tracking-wide text-theme-muted">
                            Counting down to{" "}
                            <span className="font-semibold text-theme-primary">
                              {primaryEvent.dateLabel}
                            </span>
                          </p>
                        )}
                        <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
                          {[
                            { value: countdown.days, unit: "Days", accent: true },
                            { value: countdown.hours, unit: "Hours", accent: false },
                            { value: countdown.minutes, unit: "Minutes", accent: false },
                            { value: countdown.seconds, unit: "Seconds", accent: false },
                          ].map((item, idx) => {
                            const padded = String(item.value).padStart(2, "0");
                            return (
                              <div
                                key={item.unit}
                                className="flex flex-1 items-center gap-1.5 sm:gap-2.5"
                              >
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
                                    className={`font-num origin-top text-[clamp(1.5rem,3.4vw,2.15rem)] leading-none font-semibold tabular-nums motion-safe:animate-[calendar-flip_0.45s_cubic-bezier(0.22,1,0.36,1)_both] ${
                                      item.accent ? "text-theme-secondary" : "text-theme-primary"
                                    }`}
                                  >
                                    {padded}
                                  </p>
                                </div>
                                {idx < 3 && (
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
                    ) : (
                      <div className="rounded-3xl border border-theme-primary/15 bg-theme-bg/50 px-5 py-4 shadow-sm backdrop-blur-md">
                        <p className="font-display text-3xl font-bold text-theme-primary">
                          {countdown.status === "live" ? "Celebrating Today" : "Happily Ever After"}
                        </p>
                        {primaryEvent && (
                          <p className="mt-1 text-xs font-medium tracking-wide text-theme-muted">
                            {primaryEvent.dateLabel}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Bottom Panel: reveals from bottom after 3.2s on mobile/tablet */}
          <div
            className={`grid motion-safe:transition-[grid-template-rows,opacity,transform] motion-safe:duration-[1800ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:grid-rows-[1fr] motion-reduce:opacity-100 motion-reduce:translate-y-0 lg:grid-rows-[1fr] lg:opacity-100 lg:translate-y-0 ${mobileRevealClass}`}
          >
            <div className="space-y-4 overflow-hidden">
              <section
                aria-label="Ceremony timeline, venue, and actions"
                className="rounded-3xl border border-theme-primary/15 bg-theme-bg/50 shadow-sm backdrop-blur-md"
              >
                {/* WHEN: Responsive Timeline */}
                <div className="space-y-5 border-b border-theme-primary/12 px-5 py-6 sm:px-8 sm:py-7">
                  <p className="text-center text-[11px] font-semibold tracking-[0.22em] text-theme-secondary uppercase">
                    When
                  </p>
                  <div className="relative grid gap-4 pl-7 before:absolute before:top-4 before:bottom-4 before:left-[6px] before:w-0.5 before:bg-gradient-to-b before:from-theme-secondary/20 before:via-theme-secondary/65 before:to-theme-secondary/20 md:grid-cols-2 md:gap-6 md:pl-0 md:before:top-[6px] md:before:right-1/4 md:before:bottom-auto md:before:left-1/4 md:before:h-0.5 md:before:w-auto md:before:bg-gradient-to-r">
                    {wedding.events.map((ceremony) => (
                      <div key={ceremony.id} className="relative md:pt-7">
                        <span
                          aria-hidden="true"
                          className="absolute top-4 -left-7 h-3.5 w-3.5 rounded-full border-2 border-theme-secondary bg-theme-surface shadow-xs md:top-0 md:left-1/2 md:-translate-x-1/2"
                        />
                        <div className="flex flex-col gap-1.5 rounded-2xl border border-theme-primary/12 bg-theme-surface/45 px-5 py-4 text-left backdrop-blur-xs md:items-center md:text-center">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-theme-secondary uppercase">
                            <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                            {ceremony.label}
                          </span>
                          <p className="text-[clamp(1.1rem,1.8vw,1.3rem)] font-semibold text-theme-primary">
                            {ceremony.dateLabel}
                          </p>
                          <p className="text-sm font-medium text-theme-fg">{ceremony.timeLabel}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* WHERE: Venue Context */}
                <div
                  className={`flex flex-col items-center gap-1.5 px-6 pt-5 pb-3 text-center motion-safe:transition-[opacity,transform] motion-safe:duration-[1400ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:delay-200 motion-reduce:opacity-100 motion-reduce:translate-y-0 sm:px-8 lg:opacity-100 lg:translate-y-0 ${
                    revealed
                      ? "max-lg:opacity-100 max-lg:translate-y-0"
                      : "max-lg:opacity-0 max-lg:translate-y-6"
                  }`}
                >
                  <span className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-theme-secondary uppercase">
                    <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
                    Where
                  </span>
                  <p className="text-[clamp(1.05rem,1.7vw,1.25rem)] font-semibold text-theme-primary">
                    {wedding.venue.name}
                  </p>
                </div>

                {/* ACTIONS: Save the Date + Navigate to Venue */}
                <div
                  className={`flex flex-wrap items-center justify-center gap-3 px-6 pt-2 pb-6 motion-safe:transition-[opacity,transform] motion-safe:duration-[1400ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:delay-300 motion-reduce:opacity-100 motion-reduce:translate-y-0 sm:px-8 lg:opacity-100 lg:translate-y-0 ${
                    revealed
                      ? "max-lg:opacity-100 max-lg:translate-y-0"
                      : "max-lg:opacity-0 max-lg:translate-y-6"
                  }`}
                >
                  <AddToCalendar options={calendarOptions} />

                  <a
                    href={wedding.venue.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-theme-primary/25 bg-theme-bg/65 px-5 py-3 text-sm font-semibold text-theme-primary shadow-sm backdrop-blur-xs transition-colors hover:border-theme-primary/45 hover:bg-theme-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg lg:py-2.5"
                  >
                    <MapPinIcon className="h-4 w-4 text-theme-secondary" />
                    Navigate to Venue
                    <ArrowUpRightIcon className="h-3.5 w-3.5 opacity-70" />
                  </a>
                </div>
              </section>

              {/* Closing Quote & Squaredge Watermark */}
              <footer className="flex flex-col items-center gap-4 text-center text-sm leading-relaxed text-theme-muted">
                <p>{wedding.quote}</p>
                <SquaredgeBadge />
              </footer>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
