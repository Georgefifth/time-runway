/**
 * Time maths for Time Runway.
 *
 * Everything is computed from wall-clock epoch milliseconds. Nothing accumulates
 * deltas, so a sleeping tab wakes up showing the truth.
 */

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** Passed-event boundary: at most this long after the start is the "Now" screen. */
export const NOW_WINDOW = 60 * MINUTE;
/** A time-of-day this far in the past belongs to the next day, not today. */
export const ROLLOVER_WINDOW = 12 * HOUR;

export interface ClockTime {
  hours: number;
  minutes: number;
}

/** Parse "HH:MM" (24h). Returns null for anything else. */
export function parseClock(value: string): ClockTime | null {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  if (!match) return null;
  return { hours: Number(match[1]), minutes: Number(match[2]) };
}

export function formatClock(instant: number): string {
  const d = new Date(instant);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** Whole minutes remaining, rounded up. */
export function minutesLeft(ms: number): number {
  return Math.max(0, Math.ceil(ms / MINUTE));
}

/**
 * The figure shown on the card.
 * < 60 min: "12 min"; >= 60 min: "1 h" / "11 h 5 min";
 * >= 24 h: "2 days 23 h" / "2 days 22 h 50 min".
 */
export function formatRemaining(ms: number): string {
  const total = minutesLeft(ms);
  if (total < 60) return `${total} min`;
  if (total < 24 * 60) {
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
  }
  const days = Math.floor(total / (24 * 60));
  const hours = Math.floor((total % (24 * 60)) / 60);
  const minutes = total % 60;
  const head = `${days} ${days === 1 ? "day" : "days"} ${hours} h`;
  return minutes === 0 ? head : `${head} ${minutes} min`;
}

function atClock(baseMs: number, time: ClockTime): number {
  const d = new Date(baseMs);
  d.setHours(time.hours, time.minutes, 0, 0);
  return d.getTime();
}

export function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function isWeekend(ms: number): boolean {
  const day = new Date(ms).getDay();
  return day === 0 || day === 6;
}

/** Same calendar day in local time. */
export function sameDay(a: number, b: number): boolean {
  return startOfDay(a) === startOfDay(b);
}

/**
 * Resolve the stored clock time to an event instant.
 *
 * - A time later than now is today.
 * - An instant at most 12 hours in the past stays on its own day, so the Now and
 *   Passed screens can explain it; further back it is the next day (00:10 at 23:49).
 * - With weekday repeat on, a resolved date on a Saturday or Sunday moves to Monday,
 *   but only for a future occurrence; a passed instant is explained on its own day.
 * - A stored explicit date (from "Use tomorrow" / "Use the next weekday") wins while
 *   it is still relevant.
 */
export function resolveEvent(
  time: string,
  now: number,
  repeatWeekdays: boolean,
  date?: string | null,
): number {
  const clock = parseClock(time);
  if (!clock) return now;
  if (date) {
    const explicit = parseDateAt(date, clock);
    if (explicit !== null && now - explicit <= ROLLOVER_WINDOW) return explicit;
  }
  let instant = atClock(now, clock);
  if (now - instant > ROLLOVER_WINDOW) {
    instant = atClock(instant + DAY, clock);
  }
  if (repeatWeekdays && instant > now && isWeekend(instant)) {
    instant = nextWeekdayAt(instant, clock);
  }
  return instant;
}

function parseDateAt(date: string, clock: ClockTime): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  d.setHours(clock.hours, clock.minutes, 0, 0);
  return d.getTime();
}

function nextWeekdayAt(fromMs: number, clock: ClockTime): number {
  let d = new Date(fromMs);
  do {
    d = new Date(d.getTime() + DAY);
    d.setHours(clock.hours, clock.minutes, 0, 0);
  } while (isWeekend(d.getTime()));
  return d.getTime();
}

/** The next occurrence after a passed one: tomorrow, or the next weekday with repeat. */
export function nextOccurrence(
  time: string,
  now: number,
  repeatWeekdays: boolean,
): number {
  const clock = parseClock(time);
  if (!clock) return now;
  const tomorrow = atClock(startOfDay(now) + DAY, clock);
  if (!repeatWeekdays) return tomorrow;
  if (!isWeekend(tomorrow)) return tomorrow;
  return nextWeekdayAt(tomorrow, clock);
}

export function dateKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function weekdayShort(ms: number): string {
  return new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(ms));
}

export function weekdayName(ms: number): string {
  return new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(new Date(ms));
}

/** "Today", "Tomorrow" or the weekday name, computed from two instants. */
export function dayLabel(instant: number, now: number): string {
  if (sameDay(instant, now)) return "Today";
  if (sameDay(instant, now + DAY)) return "Tomorrow";
  return weekdayName(instant);
}

export interface Phase {
  kind: "runway" | "cue" | "now" | "passed";
  elapsed: number;
  left: number;
}

export function phaseFor(
  target: number,
  now: number,
  leadMinutes: number,
  snoozeUntil: number,
): Phase {
  const left = target - now;
  if (left > 0) {
    const cueAt = target - leadMinutes * MINUTE;
    const ready = now >= cueAt && now >= snoozeUntil;
    return { kind: ready ? "cue" : "runway", elapsed: 0, left };
  }
  return { kind: -left <= NOW_WINDOW ? "now" : "passed", elapsed: -left, left };
}

/** "started just now" / "started 10 minutes ago". */
export function startedAgo(elapsed: number): string {
  const minutes = Math.floor(elapsed / MINUTE);
  if (minutes < 1) return "started just now";
  return `started ${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
}
