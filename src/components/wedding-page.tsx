import type { WeddingData } from "../data/weddings";
import { useDocumentTheme } from "../hooks/use-document-theme";
import { useMobileReveal } from "../hooks/use-mobile-reveal";
import { AddToCalendar } from "./add-to-calendar";
import { Backdrop } from "./backdrop";
import { Countdown } from "./countdown";
import { ArrowUpRightIcon, CalendarIcon, HeartIcon, MapPinIcon } from "./icons";
import { SquaredgeBadge } from "./squaredge-badge";

interface WeddingPageProps {
  wedding: WeddingData;
}

export function WeddingPage({ wedding }: WeddingPageProps) {
  useDocumentTheme(wedding.theme);
  const revealed = useMobileReveal();

  const primaryEvent = wedding.events.at(-1);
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

  const mobileRevealClass = revealed
    ? "max-lg:grid-rows-[1fr] max-lg:opacity-100 max-lg:translate-y-0"
    : "max-lg:grid-rows-[0fr] max-lg:opacity-0 max-lg:translate-y-12 max-lg:pointer-events-none";

  const mobileFadeClass = revealed
    ? "max-lg:opacity-100 max-lg:translate-y-0"
    : "max-lg:opacity-0 max-lg:translate-y-6";

  return (
    <>
      <title>{wedding.title}</title>
      <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-theme-bg text-theme-fg">
        <Backdrop theme={wedding.theme} />

        <main className="relative z-10 mx-auto flex w-full max-w-[min(94vw,72rem)] flex-1 flex-col justify-between gap-7 px-4 py-7 sm:gap-9 sm:px-6 sm:py-9 lg:gap-12 lg:px-10 lg:py-12">
          {/* Top Hero: Couple Names + Live Countdown */}
          <header className="my-auto flex flex-col items-center pt-2 text-center">
            <div className="mb-4 inline-flex items-center gap-3 text-xs font-semibold tracking-[0.18em] text-theme-secondary uppercase motion-safe:animate-[stagger-fade-up_1.4s_cubic-bezier(0.22,1,0.36,1)_0.2s_both]">
              <span className="h-px w-6 bg-theme-secondary/50" aria-hidden="true" />
              <span>{wedding.occasion}</span>
              <span className="h-px w-6 bg-theme-secondary/50" aria-hidden="true" />
            </div>

            <h1 className="font-display text-5xl leading-[1.02] font-bold tracking-normal text-theme-primary sm:text-6xl lg:text-[5.25rem]">
              <span className="block motion-safe:animate-[name-reveal-left_1.8s_cubic-bezier(0.22,1,0.36,1)_0.4s_both]">
                {wedding.groom}
              </span>
              <span className="my-1 flex items-center justify-center gap-3 text-3xl font-semibold text-theme-secondary motion-safe:animate-[stagger-fade-up_1.4s_cubic-bezier(0.22,1,0.36,1)_0.9s_both] sm:text-4xl lg:text-[2.6rem]">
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

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-theme-muted motion-safe:animate-[stagger-fade-up_1.4s_cubic-bezier(0.22,1,0.36,1)_1.5s_both] sm:text-base">
              “{wedding.blessing}”
            </p>

            {/* Countdown: reveals from bottom after 3.2s on mobile/tablet */}
            <div
              className={`grid w-full justify-items-center motion-safe:transition-[grid-template-rows,opacity,translate] motion-safe:duration-[1800ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:grid-rows-[1fr] motion-reduce:opacity-100 motion-reduce:translate-y-0 lg:grid-rows-[1fr] lg:opacity-100 lg:translate-y-0 ${mobileRevealClass}`}
            >
              <div className="flex w-full flex-col items-center overflow-hidden">
                {primaryEvent && <Countdown event={primaryEvent} />}
              </div>
            </div>
          </header>

          {/* Bottom Panel: reveals from bottom after 3.2s on mobile/tablet */}
          <div
            className={`grid motion-safe:transition-[grid-template-rows,opacity,translate] motion-safe:duration-[1800ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:grid-rows-[1fr] motion-reduce:opacity-100 motion-reduce:translate-y-0 lg:grid-rows-[1fr] lg:opacity-100 lg:translate-y-0 ${mobileRevealClass}`}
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
                          <p className="text-lg font-semibold text-theme-primary lg:text-xl">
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
                  className={`flex flex-col items-center gap-1.5 px-6 pt-5 pb-3 text-center motion-safe:transition-[opacity,translate] motion-safe:duration-[1400ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:delay-200 motion-reduce:opacity-100 motion-reduce:translate-y-0 sm:px-8 lg:opacity-100 lg:translate-y-0 ${mobileFadeClass}`}
                >
                  <span className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-theme-secondary uppercase">
                    <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
                    Where
                  </span>
                  <p className="text-base font-semibold text-theme-primary sm:text-lg lg:text-xl">
                    {wedding.venue.name}
                  </p>
                </div>

                {/* ACTIONS: Save the Date + Navigate to Venue */}
                <div
                  className={`flex flex-wrap items-center justify-center gap-3 px-6 pt-2 pb-6 motion-safe:transition-[opacity,translate] motion-safe:duration-[1400ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:delay-300 motion-reduce:opacity-100 motion-reduce:translate-y-0 sm:px-8 lg:opacity-100 lg:translate-y-0 ${mobileFadeClass}`}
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
