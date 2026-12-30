import {
  buildGoogleCalendarUrl,
  downloadIcsEvents,
  isAppleDevice,
  type CalendarEventInput,
} from "../utils/calendar";
import { CalendarIcon } from "./icons";

interface AddToCalendarProps {
  summaryEvent: CalendarEventInput;
  events: CalendarEventInput[];
  filename: string;
}

const SAVE_DATE_CLASS =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border border-theme-primary/25 bg-theme-surface/80 px-4 py-2 text-xs font-medium tracking-wide text-theme-primary shadow-xs backdrop-blur-[4px] transition-all duration-200 hover:-translate-y-0.5 hover:border-theme-primary/45 hover:bg-theme-surface active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg";

const isApple = isAppleDevice();

export function AddToCalendar({ summaryEvent, events, filename }: AddToCalendarProps) {
  return (
    <div className="flex flex-col items-center gap-2.5 text-center">
      {isApple ? (
        <button
          type="button"
          onClick={() => downloadIcsEvents(events, filename)}
          className={SAVE_DATE_CLASS}
        >
          <CalendarIcon className="h-3.5 w-3.5 text-theme-secondary" />
          Save the Date
        </button>
      ) : (
        <a
          href={buildGoogleCalendarUrl(summaryEvent)}
          target="_blank"
          rel="noopener noreferrer"
          className={SAVE_DATE_CLASS}
        >
          <CalendarIcon className="h-3.5 w-3.5 text-theme-secondary" />
          Save the Date
        </a>
      )}

      <p className="max-w-xs text-xs leading-relaxed text-theme-muted">
        Save the celebration to your calendar and set a reminder so there&apos;s no last-minute
        hustle.
      </p>
    </div>
  );
}
