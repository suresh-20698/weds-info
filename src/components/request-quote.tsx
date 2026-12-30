import { useDocumentTitle } from "../hooks/use-document-title";
import { ArrowUpRightIcon, CalendarIcon, HeartIcon, MapPinIcon } from "./icons";

const QUOTE_EMAIL = "imsuresh20698@gmail.com";

const QUOTE_SUBJECT = "Wedding Invitation Quote Request";

const QUOTE_BODY = [
  "Hi Squaredge,",
  "",
  "We would like to request a quote for a custom digital wedding invitation.",
  "",
  "Couple Names:",
  "Event Date(s) & Location:",
  "Concept / Theme You Have in Mind (colors, style, animations, or references):",
  "",
  "Looking forward to hearing from you!",
].join("\n");

const QUOTE_MAILTO = `mailto:${QUOTE_EMAIL}?subject=${encodeURIComponent(QUOTE_SUBJECT)}&body=${encodeURIComponent(QUOTE_BODY)}`;

const HIGHLIGHTS = [
  {
    icon: HeartIcon,
    title: "Tailored Concept & Theme",
    description: "Custom colors, typography, and subtle animations designed around your story.",
  },
  {
    icon: CalendarIcon,
    title: "Live Countdown & Schedule",
    description: "Real-time countdown with a clear ceremony timeline and one-tap calendar save.",
  },
  {
    icon: MapPinIcon,
    title: "Shareable Link & Venue Maps",
    description: "A single mobile-friendly link with direct venue navigation for your guests.",
  },
] as const;

export function RequestQuote() {
  useDocumentTitle("WedCraft by Squaredge — Digital Wedding Invitations");

  return (
    <div
      className="relative flex w-full flex-1 flex-col overflow-x-hidden bg-[#faf6ee] text-[#2c251d]"
      style={{
        backgroundImage: [
          "radial-gradient(circle at 15% 15%, rgba(184, 134, 11, 0.12) 0%, transparent 45%)",
          "radial-gradient(circle at 85% 20%, rgba(11, 57, 84, 0.1) 0%, transparent 45%)",
          "radial-gradient(circle at 50% 90%, rgba(11, 93, 71, 0.08) 0%, transparent 50%)",
        ].join(", "),
      }}
    >
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 px-5 py-12 text-center sm:px-8 sm:py-16">
        <header className="space-y-3">
          <h1 className="font-display text-5xl leading-tight font-normal text-[#1f2a24] sm:text-6xl">
            WedCraft
          </h1>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#8c6608] uppercase">
            Digital Wedding Invitations by Squaredge
          </p>

          <p className="mx-auto max-w-lg pt-1 text-sm leading-relaxed text-[#5c5346] sm:text-base">
            We design and build custom, private web invitations tailored to your celebration —
            complete with live countdowns, ceremony timelines, calendar saves, and venue directions.
          </p>
        </header>

        <section
          aria-label="What we provide"
          className="grid w-full gap-4 text-left sm:grid-cols-3"
        >
          {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="flex flex-col gap-2 rounded-2xl border border-[#b8860b]/20 bg-white/60 p-5 shadow-xs backdrop-blur-[2px]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#1f2a24]/8 text-[#8c6608]">
                <Icon className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-semibold text-[#1f2a24]">{title}</h2>
              <p className="text-xs leading-relaxed text-[#5c5346]">{description}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-col items-center gap-3 pt-1">
          <a
            href={QUOTE_MAILTO}
            className="inline-flex items-center gap-2 rounded-full bg-[#1f2a24] px-6 py-3 text-sm font-semibold text-[#faf6ee] shadow-sm transition-colors hover:bg-[#2f3e35] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1f2a24]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf6ee]"
          >
            Request an Invitation Quote
            <ArrowUpRightIcon className="h-4 w-4" />
          </a>
          <p className="max-w-sm text-xs leading-relaxed text-[#6e6456]">
            Opens your email with a prefilled template so you can describe the concept you want.
            Looking for an existing invite? Open the personal link shared with you.
          </p>
        </div>
      </main>
    </div>
  );
}
