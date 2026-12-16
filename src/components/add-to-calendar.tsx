import { useEffect, useRef, useState } from "react";
import {
  buildGoogleCalendarUrl,
  downloadIcsFile,
  isAppleDevice,
  type CalendarEventInput,
} from "../utils/calendar";
import { CalendarIcon } from "./icons";

export interface CalendarMenuOption {
  id: string;
  label: string;
  dateLabel: string;
  event: CalendarEventInput;
  filename: string;
}

interface AddToCalendarProps {
  options: CalendarMenuOption[];
}

export function AddToCalendar({ options }: AddToCalendarProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const apple = isAppleDevice();

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-theme-btn px-5 py-3 text-sm font-semibold text-theme-surface shadow-sm transition-colors hover:bg-theme-btn-hover lg:py-2.5"
      >
        <CalendarIcon className="h-4 w-4" />
        Add to Calendar
      </button>

      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 z-20 mb-2 w-60 max-w-[calc(100vw-2rem)] rounded-2xl border border-theme-primary/20 bg-theme-bg/95 p-1.5 shadow-lg backdrop-blur-md motion-safe:animate-[panel-enter_0.2s_cubic-bezier(0.22,1,0.36,1)_both] sm:left-1/2 sm:-translate-x-1/2"
        >
          {options.map((option) =>
            apple ? (
              <button
                key={option.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  downloadIcsFile(option.event, option.filename);
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer flex-col items-start rounded-xl px-3 py-2 text-left transition-colors hover:bg-theme-primary/10"
              >
                <span className="text-xs font-semibold text-theme-primary">{option.label}</span>
                <span className="text-[11px] text-theme-muted">{option.dateLabel}</span>
              </button>
            ) : (
              <a
                key={option.id}
                role="menuitem"
                href={buildGoogleCalendarUrl(option.event)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex w-full flex-col items-start rounded-xl px-3 py-2 text-left transition-colors hover:bg-theme-primary/10"
              >
                <span className="text-xs font-semibold text-theme-primary">{option.label}</span>
                <span className="text-[11px] text-theme-muted">{option.dateLabel}</span>
              </a>
            ),
          )}
        </div>
      )}
    </div>
  );
}
