import { useEffect, useState } from "react";

export type CountdownState =
  | { status: "upcoming"; days: number; hours: number; minutes: number; seconds: number }
  | { status: "live" }
  | { status: "past" };

function computeCountdown(startIso: string, endIso: string, nowMs: number): CountdownState {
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

export function useCountdown(startIso: string, endIso: string): CountdownState {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    computeCountdown(startIso, endIso, Date.now()),
  );

  const isPast = countdown.status === "past";

  useEffect(() => {
    if (isPast) {
      return;
    }

    const sync = () => {
      setCountdown(computeCountdown(startIso, endIso, Date.now()));
    };

    const timer = window.setInterval(sync, 1_000);
    return () => window.clearInterval(timer);
  }, [startIso, endIso, isPast]);

  return countdown;
}
