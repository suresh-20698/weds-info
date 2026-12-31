import { useEffect, useRef, useState, type ReactNode } from "react";
import type { WeddingData } from "../data/weddings";
import { useDocumentTheme } from "../hooks/use-document-theme";
import { useDocumentTitle } from "../hooks/use-document-title";
import { useInView } from "../hooks/use-in-view";
import { AddToCalendar } from "./add-to-calendar";
import { Backdrop } from "./backdrop";
import { Countdown } from "./countdown";
import { ArrowDownIcon, ArrowUpRightIcon, CalendarIcon, HourglassIcon, MapPinIcon } from "./icons";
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

function slowScrollTo(element: HTMLElement | null, durationMs = 950): void {
  if (!element) {
    return;
  }
  if (prefersReducedMotion()) {
    element.scrollIntoView({ behavior: "auto", block: "start" });
    return;
  }

  const startY = window.scrollY;
  const targetY = Math.max(0, startY + element.getBoundingClientRect().top - 24);
  const distance = targetY - startY;
  if (Math.abs(distance) < 2) {
    return;
  }

  const startTime = performance.now();

  function step(now: number) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const eased =
      progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    window.scrollTo({ top: startY + distance * eased, behavior: "instant" });
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  }

  window.requestAnimationFrame(step);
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
      className={`motion-safe:transition-[opacity,translate] motion-safe:duration-[750ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function WeddingPage({ wedding }: WeddingPageProps) {
  useDocumentTheme(wedding.theme);
  useDocumentTitle(wedding.title);
  const detailsRef = useRef<HTMLElement | null>(null);
  const [heroReady, setHeroReady] = useState(prefersReducedMotion);
  const [showScrollHint, setShowScrollHint] = useState(false);

  useEffect(() => {
    function updateScrollHint() {
      const node = detailsRef.current;
      if (!node) {
        return;
      }
      const rect = node.getBoundingClientRect();
      const hasContentBelow = rect.bottom > window.innerHeight + 16;
      const notScrolledIntoDetails = rect.top > window.innerHeight * 0.35;
      setShowScrollHint(hasContentBelow && notScrolledIntoDetails);
    }

    updateScrollHint();
    window.addEventListener("scroll", updateScrollHint, { passive: true });
    window.addEventListener("resize", updateScrollHint, { passive: true });
    window.addEventListener("pageshow", updateScrollHint);

    return () => {
      window.removeEventListener("scroll", updateScrollHint);
      window.removeEventListener("resize", updateScrollHint);
      window.removeEventListener("pageshow", updateScrollHint);
    };
  }, []);

  useEffect(() => {
    if (heroReady) {
      return;
    }

    const timer = window.setTimeout(() => {
      setHeroReady(true);
    }, 1_100);

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        setHeroReady(true);
      }
    }

    window.addEventListener("pageshow", onPageShow);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", onPageShow);
    };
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
      data-theme={wedding.theme}
      className="relative flex w-full flex-1 flex-col overflow-x-clip bg-theme-bg text-theme-fg"
    >
      <Backdrop theme={wedding.theme} />

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 pb-10 sm:gap-8 sm:px-6 sm:pb-12">
        {/* Top Hero: Full-fold on mobile so the card stays below the fold; 72lvh on larger screens */}
        <header className="flex min-h-[94vh] min-h-[94lvh] flex-col items-center justify-start pt-8 pb-6 text-center sm:min-h-[72vh] sm:min-h-[72lvh] sm:justify-center sm:py-8">
          <p className="max-w-md text-[13px] leading-relaxed text-theme-muted motion-safe:animate-[stagger-fade-up_0.8s_cubic-bezier(0.22,1,0.36,1)_0.2s_both] sm:text-sm">
            {wedding.blessing}
          </p>

          <OrnamentalDivider
            theme={wedding.theme}
            variant="heart"
            className="my-4 motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_0.34s_both] sm:my-5"
          />

          <p className="text-[11px] font-medium tracking-[0.18em] text-theme-muted uppercase motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_0.46s_both]">
            You are cordially invited to the
          </p>

          <p className="mt-1.5 text-[11px] font-semibold tracking-[0.18em] text-theme-secondary uppercase motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_0.58s_both] sm:text-xs">
            {wedding.occasion}
          </p>

          <p className="font-display mt-2 text-lg font-semibold text-theme-muted motion-safe:animate-[stagger-fade-up_0.7s_cubic-bezier(0.22,1,0.36,1)_0.68s_both] sm:text-xl">
            of
          </p>

          <h1 className="mt-2 font-display text-[2.75rem] leading-[1.12] font-bold tracking-normal text-theme-primary drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:text-6xl lg:text-[4.25rem]">
            <span className="block motion-safe:animate-[stagger-fade-up_0.9s_cubic-bezier(0.22,1,0.36,1)_0.78s_both]">
              <span className="foil-ink inline-block px-3 py-1">{wedding.bride}</span>
            </span>
            <span className="my-0.5 flex items-center justify-center gap-3 text-2xl font-semibold text-theme-secondary motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_0.9s_both] sm:text-3xl lg:text-4xl">
              <span className="h-px w-7 bg-theme-secondary/40" aria-hidden="true" />
              <span>&amp;</span>
              <span className="h-px w-7 bg-theme-secondary/40" aria-hidden="true" />
            </span>
            <span className="block motion-safe:animate-[stagger-fade-up_0.9s_cubic-bezier(0.22,1,0.36,1)_1.02s_both]">
              <span className="foil-ink inline-block px-3 py-1">{wedding.groom}</span>
            </span>
          </h1>

          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-theme-secondary/30 bg-theme-surface/55 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.16em] text-theme-primary uppercase backdrop-blur-[4px] motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_1.15s_both]">
            <CalendarIcon className="h-3 w-3 text-theme-secondary" />
            <span>{wedding.dateSummary}</span>
          </p>

          <button
            type="button"
            onClick={(event) => {
              event.currentTarget.blur();
              slowScrollTo(detailsRef.current);
            }}
            aria-label="Scroll to ceremony details"
            aria-hidden={!showScrollHint}
            tabIndex={showScrollHint ? 0 : -1}
            className={`mt-5 inline-flex cursor-pointer flex-col items-center gap-1.5 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-theme-secondary uppercase drop-shadow-[0_1px_6px_rgba(9,21,43,0.9)] transition-opacity duration-300 hover:text-theme-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50 motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_1.28s_both] ${
              showScrollHint ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <span>Events &amp; Venue Info</span>
            <ArrowDownIcon className="h-3.5 w-3.5 motion-safe:animate-[scroll-arrow-blink_1.6s_ease-in-out_infinite]" />
          </button>
        </header>

        {/* Bottom Panel: Single cohesive invitation details card + closing footer */}
        <div className="space-y-7">
          <section
            ref={detailsRef}
            id="ceremony-details"
            aria-label="Ceremony timeline, venue, countdown, and actions"
            className="mx-auto w-full max-w-lg"
          >
            <RevealOnScroll
              ready={heroReady}
              className="space-y-6 rounded-3xl border border-theme-secondary/22 bg-theme-surface/22 p-5 shadow-[0_8px_32px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-[2px] sm:space-y-7 sm:p-7"
            >
              {/* Ceremonies + Save the Date */}
              <div className="flex flex-col items-center gap-4">
                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                  {wedding.events.map((ceremony) => (
                    <div
                      key={ceremony.id}
                      className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-theme-secondary/18 bg-theme-surface/15 px-4 py-3.5 text-center"
                    >
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-theme-secondary uppercase">
                        <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                        {ceremony.label}
                      </span>
                      <p className="text-base font-medium text-theme-primary">
                        {ceremony.dateLabel}
                      </p>
                      <p className="text-sm font-normal text-theme-muted">{ceremony.timeLabel}</p>
                    </div>
                  ))}
                </div>

                <AddToCalendar
                  summaryEvent={summaryCalendarEvent}
                  events={calendarEvents}
                  filename={wedding.slug}
                />
              </div>

              <OrnamentalDivider theme={wedding.theme} />

              {/* Venue + Navigate to Venue */}
              <div className="flex flex-col items-center gap-3 text-center">
                <p className="inline-flex items-center justify-center gap-1.5 text-base font-medium text-theme-primary sm:text-lg">
                  <MapPinIcon className="h-4 w-4 shrink-0 text-theme-secondary" />
                  <span>{wedding.venue.name}</span>
                </p>

                <a
                  href={wedding.venue.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-theme-primary/20 bg-theme-surface/50 px-4 py-2 text-xs font-medium tracking-wide text-theme-primary shadow-xs backdrop-blur-[4px] transition-all duration-200 hover:-translate-y-0.5 hover:border-theme-primary/40 hover:bg-theme-surface/75 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg"
                >
                  <MapPinIcon className="h-3.5 w-3.5 text-theme-secondary" />
                  Navigate to Venue
                  <ArrowUpRightIcon className="h-3 w-3 opacity-70" />
                </a>
              </div>

              {/* COUNTDOWN: Time Until We Celebrate */}
              {primaryEvent && (
                <>
                  <OrnamentalDivider theme={wedding.theme} />
                  <div className="space-y-2.5 text-center">
                    <span className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-theme-secondary uppercase">
                      <HourglassIcon className="h-3.5 w-3.5 shrink-0 motion-safe:animate-[hourglass-flip_6s_cubic-bezier(0.22,1,0.36,1)_infinite]" />
                      Time Until We Celebrate
                    </span>
                    <Countdown event={primaryEvent} />
                  </div>
                </>
              )}
            </RevealOnScroll>
          </section>

          {/* Closing Quote & Squaredge Watermark */}
          <RevealOnScroll
            ready={heroReady}
            observerOptions={{ threshold: 0.01, rootMargin: "140px 0px 140px 0px" }}
          >
            <footer className="flex flex-col items-center gap-4 text-center text-sm leading-relaxed text-theme-muted">
              <p className="max-w-md">{wedding.quote}</p>
              <SquaredgeBadge />
            </footer>
          </RevealOnScroll>
        </div>
      </main>
    </div>
  );
}
