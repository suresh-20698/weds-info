import type { WeddingData } from "../data/weddings";
import { useDocumentTheme } from "../hooks/use-document-theme";
import { useMobileReveal } from "../hooks/use-mobile-reveal";
import { AddToCalendar } from "./add-to-calendar";
import { Backdrop } from "./backdrop";
import { Countdown } from "./countdown";
import { ArrowUpRightIcon, CalendarIcon, HeartIcon, HourglassIcon, MapPinIcon } from "./icons";
import { SquaredgeBadge } from "./squaredge-badge";

interface WeddingPageProps {
  wedding: WeddingData;
}

export function WeddingPage({ wedding }: WeddingPageProps) {
  useDocumentTheme(wedding.theme);
  const revealed = useMobileReveal();

  const firstEvent = wedding.events[0];
  const primaryEvent = wedding.events.at(-1);
  const fullLocation = `${wedding.venue.name} (${wedding.venue.mapUrl})`;

  const calendarEvents = wedding.events.map((ceremony) => ({
    title: `${wedding.title} — ${ceremony.label}`,
    description: `${wedding.occasion} at ${wedding.venue.name}`,
    location: fullLocation,
    startIso: ceremony.startIso,
    endIso: ceremony.endIso,
  }));

  const summaryCalendarEvent = {
    title: `${wedding.title} — ${wedding.occasion}`,
    description: wedding.events
      .map((ceremony) => `${ceremony.label}: ${ceremony.dateLabel} · ${ceremony.timeLabel}`)
      .join("\n"),
    location: fullLocation,
    startIso: firstEvent?.startIso ?? "",
    endIso: primaryEvent?.endIso ?? "",
  };

  const mobileRevealClass = revealed
    ? "max-lg:opacity-100 max-lg:translate-y-0"
    : "max-lg:opacity-0 max-lg:translate-y-6 max-lg:pointer-events-none";

  return (
    <>
      <title>{wedding.title}</title>
      <div
        data-theme={wedding.theme}
        className="relative flex w-full flex-1 flex-col overflow-x-hidden bg-theme-bg text-theme-fg"
      >
        <Backdrop theme={wedding.theme} />

        <main className="relative z-10 mx-auto flex w-full max-w-[min(94vw,72rem)] flex-1 flex-col justify-between gap-7 px-4 pt-16 pb-7 sm:gap-9 sm:px-6 sm:pt-20 sm:pb-9 lg:gap-12 lg:px-10 lg:pt-24 lg:pb-12">
          {/* Top Hero: Warm Welcome -> Invitation to Occasion -> of Couple Names */}
          <header className="my-auto flex flex-col items-center pt-2 text-center">
            <p className="max-w-lg text-sm leading-relaxed text-theme-muted motion-safe:animate-[stagger-fade-up_1.2s_cubic-bezier(0.22,1,0.36,1)_0.15s_both] sm:text-base">
              {wedding.blessing}
            </p>

            <div
              className="my-4 flex items-center gap-3 text-theme-secondary/60 motion-safe:animate-[stagger-fade-up_1.2s_cubic-bezier(0.22,1,0.36,1)_0.35s_both]"
              aria-hidden="true"
            >
              <span className="h-px w-10 bg-current" />
              <HeartIcon outline className="h-3.5 w-3.5" />
              <span className="h-px w-10 bg-current" />
            </div>

            <p className="text-xs font-medium tracking-[0.18em] text-theme-muted uppercase motion-safe:animate-[stagger-fade-up_1.2s_cubic-bezier(0.22,1,0.36,1)_0.5s_both]">
              You are cordially invited to the
            </p>

            <div className="mt-2 inline-flex items-center gap-3 text-xs font-semibold tracking-[0.18em] text-theme-secondary uppercase motion-safe:animate-[stagger-fade-up_1.2s_cubic-bezier(0.22,1,0.36,1)_0.65s_both] sm:text-sm">
              <span className="h-px w-6 bg-theme-secondary/50" aria-hidden="true" />
              <span>{wedding.occasion}</span>
              <span className="h-px w-6 bg-theme-secondary/50" aria-hidden="true" />
            </div>

            <p className="mt-2.5 text-xs font-medium tracking-[0.22em] text-theme-muted lowercase italic motion-safe:animate-[stagger-fade-up_1.2s_cubic-bezier(0.22,1,0.36,1)_0.8s_both]">
              of
            </p>

            <h1 className="mt-2 font-display text-5xl leading-[1.02] font-bold tracking-normal text-theme-primary sm:text-6xl lg:text-[5.25rem]">
              <span className="block motion-safe:animate-[name-reveal-left_1.5s_cubic-bezier(0.22,1,0.36,1)_0.9s_both]">
                {wedding.groom}
              </span>
              <span className="my-1 flex items-center justify-center gap-3 text-3xl font-semibold text-theme-secondary motion-safe:animate-[stagger-fade-up_1.2s_cubic-bezier(0.22,1,0.36,1)_1.1s_both] sm:text-4xl lg:text-[2.6rem]">
                <span className="h-px w-8 bg-theme-secondary/40" aria-hidden="true" />
                <span>&amp;</span>
                <span className="h-px w-8 bg-theme-secondary/40" aria-hidden="true" />
              </span>
              <span className="block motion-safe:animate-[name-reveal-right_1.5s_cubic-bezier(0.22,1,0.36,1)_1.2s_both]">
                {wedding.bride}
              </span>
            </h1>
          </header>

          {/* Bottom Panel: When -> Where -> How Much Time Left -> Save the Date */}
          <div
            className={`space-y-4 motion-safe:transition-[opacity,translate] motion-safe:duration-[1200ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:opacity-100 motion-reduce:translate-y-0 lg:opacity-100 lg:translate-y-0 ${mobileRevealClass}`}
          >
            <section
              aria-label="Ceremony timeline, venue, countdown, and actions"
              className="mx-auto w-full max-w-3xl space-y-9 sm:space-y-10"
            >
              {/* WHEN + Save the Date */}
              <div className="flex flex-col items-center gap-6">
                <div className="w-full space-y-5">
                  <p className="text-center text-[11px] font-semibold tracking-[0.22em] text-theme-secondary uppercase">
                    When
                  </p>
                  <div className="relative grid gap-6 md:grid-cols-2 md:gap-8 md:before:absolute md:before:top-[6px] md:before:right-1/4 md:before:left-1/4 md:before:h-0.5 md:before:bg-gradient-to-r md:before:from-theme-secondary/20 md:before:via-theme-secondary/65 md:before:to-theme-secondary/20">
                    {wedding.events.map((ceremony) => (
                      <div key={ceremony.id} className="relative pt-7">
                        <span
                          aria-hidden="true"
                          className="absolute top-0 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-theme-secondary bg-theme-surface shadow-xs"
                        />
                        <div className="flex flex-col items-center gap-1 text-center">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-theme-secondary uppercase">
                            <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                            {ceremony.label}
                          </span>
                          <p className="text-lg font-medium text-theme-primary lg:text-xl">
                            {ceremony.dateLabel}
                          </p>
                          <p className="text-sm font-normal text-theme-muted">
                            {ceremony.timeLabel}
                          </p>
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
              </div>

              {/* WHERE + Navigate to Venue */}
              <div className="flex flex-col items-center gap-3.5 text-center">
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
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-theme-primary/25 bg-theme-surface/55 px-4 py-2 text-xs font-medium tracking-wide text-theme-primary shadow-xs transition-colors hover:border-theme-primary/45 hover:bg-theme-surface/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg"
                >
                  <MapPinIcon className="h-3.5 w-3.5 text-theme-secondary" />
                  Navigate to Venue
                  <ArrowUpRightIcon className="h-3 w-3 opacity-70" />
                </a>
              </div>

              {/* COUNTDOWN: Time Until We Celebrate */}
              {primaryEvent && (
                <div className="space-y-3 text-center">
                  <span className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-theme-secondary uppercase">
                    <HourglassIcon className="h-3.5 w-3.5 shrink-0 motion-safe:animate-[hourglass-flip_6s_cubic-bezier(0.22,1,0.36,1)_infinite]" />
                    Time Until We Celebrate
                  </span>
                  <Countdown event={primaryEvent} />
                </div>
              )}
            </section>

            {/* Closing Quote & Squaredge Watermark */}
            <footer className="flex flex-col items-center gap-6 pt-3 text-center text-sm leading-relaxed text-theme-muted">
              <p>{wedding.quote}</p>
              <SquaredgeBadge />
            </footer>
          </div>
        </main>
      </div>
    </>
  );
}
