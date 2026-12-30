import { useEffect, useRef, useState, type ReactNode } from "react";
import type { WeddingData } from "../data/weddings";
import { useDocumentTheme } from "../hooks/use-document-theme";
import { useDocumentTitle } from "../hooks/use-document-title";
import { useInView } from "../hooks/use-in-view";
import { useScrollProgressVar } from "../hooks/use-scroll-progress";
import { AddToCalendar } from "./add-to-calendar";
import { Backdrop } from "./backdrop";
import { Countdown } from "./countdown";
import { ArrowUpRightIcon, CalendarIcon, HourglassIcon, MapPinIcon } from "./icons";
import { OrnamentalDivider } from "./ornaments";
import { SquaredgeBadge } from "./squaredge-badge";

interface WeddingPageProps {
  wedding: WeddingData;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
  ready = true,
  observerOptions,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  ready?: boolean;
  observerOptions?: IntersectionObserverInit;
}) {
  const { ref, isInView } = useInView<HTMLDivElement>(observerOptions);
  const visible = ready && isInView;

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`motion-safe:transition-[opacity,translate] motion-safe:duration-[1300ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function WeddingPage({ wedding }: WeddingPageProps) {
  useDocumentTheme(wedding.theme);
  useDocumentTitle(wedding.title);
  const pageRef = useRef<HTMLDivElement | null>(null);
  useScrollProgressVar(pageRef);
  const { ref: timelineRef, isInView: timelineInView } = useInView<HTMLDivElement>();
  const [heroReady, setHeroReady] = useState(prefersReducedMotion);

  useEffect(() => {
    if (heroReady) {
      return;
    }

    const timer = window.setTimeout(() => {
      setHeroReady(true);
    }, 1_650);

    return () => window.clearTimeout(timer);
  }, [heroReady]);

  const firstEvent = wedding.events[0];
  const primaryEvent = wedding.events.at(-1);
  const fullLocation = `${wedding.venue.name} (${wedding.venue.mapUrl})`;

  const coupleName = `${wedding.bride} & ${wedding.groom}`;

  const calendarEvents = wedding.events.map((ceremony) => ({
    title: `${coupleName} — ${ceremony.label}`,
    description: `${wedding.occasion} at ${wedding.venue.name}`,
    location: fullLocation,
    startIso: ceremony.startIso,
    endIso: ceremony.endIso,
  }));

  const summaryCalendarEvent = {
    title: `${coupleName} — ${wedding.occasion}`,
    description: wedding.events
      .map((ceremony) => `${ceremony.label}: ${ceremony.dateLabel} · ${ceremony.timeLabel}`)
      .join("\n"),
    location: fullLocation,
    startIso: firstEvent?.startIso ?? "",
    endIso: primaryEvent?.endIso ?? "",
  };

  return (
    <div
      ref={pageRef}
      data-theme={wedding.theme}
      className="relative flex w-full flex-1 flex-col overflow-x-hidden bg-theme-bg text-theme-fg"
    >
      {/* Story progress thread */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-[2px] bg-theme-primary/10"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-theme-primary via-theme-secondary to-theme-primary will-change-transform"
          style={{ transform: "scaleX(var(--scroll-progress, 0))" }}
        />
      </div>

      <Backdrop theme={wedding.theme} />

      <main className="relative z-10 mx-auto flex w-full max-w-[min(94vw,72rem)] flex-1 flex-col justify-between gap-8 px-4 pt-14 pb-7 sm:gap-10 sm:px-6 sm:pt-14 sm:pb-9 lg:gap-12 lg:px-10 lg:py-12">
        {/* Top Hero: Warm Welcome -> Invitation to Occasion -> Couple Names */}
        <header className="my-auto flex flex-col items-center text-center">
          <p className="max-w-lg text-sm leading-relaxed text-theme-muted motion-safe:animate-[stagger-fade-up_1.3s_cubic-bezier(0.22,1,0.36,1)_0.15s_both] sm:text-base">
            {wedding.blessing}
          </p>

          <OrnamentalDivider
            theme={wedding.theme}
            variant="heart"
            className="my-6 motion-safe:animate-[stagger-fade-up_1.2s_cubic-bezier(0.22,1,0.36,1)_0.4s_both] sm:my-7"
          />

          <p className="text-xs font-medium tracking-[0.18em] text-theme-muted uppercase motion-safe:animate-[stagger-fade-up_1.2s_cubic-bezier(0.22,1,0.36,1)_0.6s_both]">
            You are cordially invited to the
          </p>

          <p className="mt-3.5 text-xs font-semibold tracking-[0.18em] text-theme-secondary uppercase motion-safe:animate-[stagger-fade-up_1.2s_cubic-bezier(0.22,1,0.36,1)_0.8s_both] sm:mt-4 sm:text-sm">
            {wedding.occasion}
          </p>

          <p className="font-display mt-3.5 text-xl font-semibold text-theme-muted motion-safe:animate-[stagger-fade-up_1.2s_cubic-bezier(0.22,1,0.36,1)_1s_both] sm:mt-4 sm:text-2xl">
            of
          </p>

          <h1 className="mt-3.5 font-display text-5xl leading-[1.18] font-bold tracking-normal text-theme-primary sm:mt-4 sm:text-6xl lg:text-[5.25rem]">
            <span className="block motion-safe:animate-[stagger-fade-up_1.4s_cubic-bezier(0.22,1,0.36,1)_1.08s_both]">
              <span className="foil-ink inline-block px-4 py-2">{wedding.bride}</span>
            </span>
            <span className="my-1 flex items-center justify-center gap-3 text-3xl font-semibold text-theme-secondary motion-safe:animate-[stagger-fade-up_1.1s_cubic-bezier(0.22,1,0.36,1)_1.28s_both] sm:my-1.5 sm:text-4xl lg:text-[2.6rem]">
              <span className="h-px w-8 bg-theme-secondary/40" aria-hidden="true" />
              <span>&amp;</span>
              <span className="h-px w-8 bg-theme-secondary/40" aria-hidden="true" />
            </span>
            <span className="block motion-safe:animate-[stagger-fade-up_1.4s_cubic-bezier(0.22,1,0.36,1)_1.44s_both]">
              <span className="foil-ink inline-block px-4 py-2">{wedding.groom}</span>
            </span>
          </h1>
        </header>

        {/* Bottom Panel: When -> Where -> How Much Time Left -> Save the Date */}
        <div className="space-y-4">
          <section
            aria-label="Ceremony timeline, venue, countdown, and actions"
            className="mx-auto w-full max-w-3xl space-y-9 sm:space-y-10"
          >
            {/* WHEN + Save the Date */}
            <RevealOnScroll ready={heroReady} className="flex flex-col items-center gap-6">
              <div ref={timelineRef} className="w-full space-y-5">
                <p className="text-center text-[11px] font-semibold tracking-[0.22em] text-theme-secondary uppercase">
                  When
                </p>
                <div className="relative grid gap-6 md:grid-cols-2 md:gap-8">
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-[6px] right-1/4 left-1/4 hidden h-0.5 origin-center bg-gradient-to-r from-theme-secondary/20 via-theme-secondary/65 to-theme-secondary/20 motion-safe:transition-transform motion-safe:duration-[1400ms] motion-safe:delay-300 md:block ${
                      heroReady && timelineInView ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                  {wedding.events.map((ceremony) => (
                    <div key={ceremony.id} className="relative pt-7">
                      <span
                        aria-hidden="true"
                        className="absolute top-0 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-theme-secondary bg-theme-surface shadow-xs ring-4 ring-theme-secondary/15"
                      />
                      <div className="flex flex-col items-center gap-1 text-center">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-theme-secondary uppercase">
                          <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                          {ceremony.label}
                        </span>
                        <p className="text-lg font-medium text-theme-primary lg:text-xl">
                          {ceremony.dateLabel}
                        </p>
                        <p className="text-sm font-normal text-theme-muted">{ceremony.timeLabel}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <AddToCalendar
                summaryEvent={summaryCalendarEvent}
                events={calendarEvents}
                filename={wedding.slug}
              />
            </RevealOnScroll>

            <RevealOnScroll ready={heroReady} delayMs={150}>
              <OrnamentalDivider theme={wedding.theme} />
            </RevealOnScroll>

            {/* WHERE + Navigate to Venue */}
            <RevealOnScroll
              ready={heroReady}
              delayMs={220}
              className="flex flex-col items-center gap-3.5 text-center"
            >
              <div className="space-y-1.5">
                <span className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-theme-secondary uppercase">
                  <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
                  Where
                </span>
                <p className="text-lg font-medium text-theme-primary sm:text-xl">
                  {wedding.venue.name}
                </p>
              </div>

              <a
                href={wedding.venue.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-theme-primary/25 bg-theme-surface/80 px-4 py-2 text-xs font-medium tracking-wide text-theme-primary shadow-xs backdrop-blur-[4px] transition-all duration-200 hover:-translate-y-0.5 hover:border-theme-primary/45 hover:bg-theme-surface active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg"
              >
                <MapPinIcon className="h-3.5 w-3.5 text-theme-secondary" />
                Navigate to Venue
                <ArrowUpRightIcon className="h-3 w-3 opacity-70" />
              </a>
            </RevealOnScroll>

            {/* COUNTDOWN: Time Until We Celebrate */}
            {primaryEvent && (
              <>
                <RevealOnScroll ready={heroReady} delayMs={320}>
                  <OrnamentalDivider theme={wedding.theme} />
                </RevealOnScroll>
                <RevealOnScroll ready={heroReady} delayMs={380} className="space-y-3 text-center">
                  <span className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-theme-secondary uppercase">
                    <HourglassIcon className="h-3.5 w-3.5 shrink-0 motion-safe:animate-[hourglass-flip_6s_cubic-bezier(0.22,1,0.36,1)_infinite]" />
                    Time Until We Celebrate
                  </span>
                  <Countdown event={primaryEvent} />
                </RevealOnScroll>
              </>
            )}
          </section>

          <RevealOnScroll ready={heroReady} delayMs={460}>
            <OrnamentalDivider theme={wedding.theme} className="pt-2" />
          </RevealOnScroll>

          {/* Closing Quote & Squaredge Watermark */}
          <RevealOnScroll
            ready={heroReady}
            delayMs={520}
            observerOptions={{ threshold: 0.01, rootMargin: "0px" }}
          >
            <footer className="flex flex-col items-center gap-6 pt-3 text-center text-sm leading-relaxed text-theme-muted">
              <p>{wedding.quote}</p>
              <SquaredgeBadge />
            </footer>
          </RevealOnScroll>
        </div>
      </main>
    </div>
  );
}
