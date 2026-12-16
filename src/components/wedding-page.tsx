import type { WeddingData } from "../data/weddings";
import { AddToCalendar } from "./add-to-calendar";
import { Backdrop } from "./backdrop";
import { CalendarIcon, HeartIcon, MapPinIcon } from "./icons";

interface WeddingPageProps {
  wedding: WeddingData;
}

export function WeddingPage({ wedding }: WeddingPageProps) {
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

  return (
    <>
      <title>{wedding.title}</title>
      <div
        data-theme={wedding.theme}
        className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-theme-bg text-theme-fg"
      >
        <Backdrop theme={wedding.theme} />

        <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-6 px-5 py-8 sm:gap-8 sm:px-8 lg:px-6">
          {/* Hero / Couple Header */}
          <header className="flex flex-col items-center gap-3.5 text-center sm:gap-4">
            <p className="mb-2 max-w-xl text-sm leading-relaxed font-medium text-balance text-theme-muted italic sm:mb-3 sm:text-base">
              “{wedding.blessing}”
            </p>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-theme-primary/25 bg-theme-bg/45 px-3.5 py-1 text-xs font-semibold tracking-widest text-theme-secondary uppercase backdrop-blur-[2px] sm:gap-2 sm:px-4 sm:py-1.5">
              <HeartIcon className="h-3 w-3 motion-safe:animate-[heart-beat_3.2s_ease-in-out_infinite]" />
              {wedding.occasion}
              <HeartIcon className="h-3 w-3 motion-safe:animate-[heart-beat_3.2s_ease-in-out_infinite]" />
            </span>

            <h1 className="font-display flex flex-col items-center justify-center leading-none font-normal tracking-normal text-theme-primary text-[3rem] sm:text-6xl md:text-7xl">
              <span className="inline-block motion-safe:animate-[name-reveal-left_1.2s_cubic-bezier(0.22,1,0.36,1)_both]">
                {wedding.groom}
              </span>
              <span className="my-1 inline-flex items-center gap-2 text-2xl text-theme-secondary sm:text-3xl">
                <HeartIcon
                  outline
                  className="h-5 w-5 motion-safe:animate-[heart-beat_3.2s_ease-in-out_infinite] sm:h-6 sm:w-6"
                />
                <span>weds</span>
              </span>
              <span className="inline-block motion-safe:animate-[name-reveal-right_1.2s_cubic-bezier(0.22,1,0.36,1)_both]">
                {wedding.bride}
              </span>
            </h1>
          </header>

          {/* Ceremony Highlights (no cards — clean event name, date & time) */}
          <section
            aria-label="Ceremony schedule"
            className="grid w-full max-w-lg gap-5 text-center sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-theme-primary/15"
          >
            {wedding.events.map((ceremony, index) => (
              <div
                key={ceremony.id}
                style={{ animationDelay: `${index * 140}ms` }}
                className="flex flex-col items-center gap-1 px-4 motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_both]"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-theme-secondary uppercase sm:text-sm lg:text-xs">
                  <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                  {ceremony.label}
                </span>
                <p className="text-xl font-semibold text-theme-primary sm:text-2xl lg:text-xl">
                  {ceremony.dateLabel}
                </p>
                <p className="text-[15px] font-medium text-theme-fg sm:text-base lg:text-sm">
                  {ceremony.timeLabel}
                </p>
              </div>
            ))}
          </section>

          {/* Venue */}
          <section
            aria-label="Venue"
            className="flex flex-col items-center gap-1 text-center motion-safe:animate-[stagger-fade-up_0.8s_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-theme-secondary uppercase sm:text-sm lg:text-xs">
              <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
              Venue
            </span>
            <p className="text-base font-semibold tracking-wide text-theme-primary uppercase sm:text-lg">
              {wedding.venue.name}
            </p>
          </section>

          {/* Primary Actions: Only 2 Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <AddToCalendar options={calendarOptions} />

            <a
              href={wedding.venue.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-theme-btn px-5 py-3 text-sm font-semibold text-theme-surface shadow-sm transition-colors hover:bg-theme-btn-hover lg:py-2.5"
            >
              <MapPinIcon className="h-4 w-4" />
              Navigate to Venue
            </a>
          </div>

          {/* Blessing Footer */}
          <footer className="max-w-lg text-center text-sm leading-relaxed font-medium text-theme-muted sm:text-base">
            {wedding.quote}
          </footer>
        </main>
      </div>
    </>
  );
}
