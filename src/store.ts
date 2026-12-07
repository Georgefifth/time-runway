/**
 * The one persisted object. Device-local only; never sent anywhere.
 */

export const STORAGE_KEY = "time-runway/event-v1";

export interface SavedEvent {
  name: string;
  /** "HH:MM" in the visitor's own time zone. */
  time: string;
  leadMinutes: 5 | 10 | 15;
  repeatWeekdays: boolean;
  chime: boolean;
  savedAt: number;
  /** Optional explicit day from "Use tomorrow" / "Use the next weekday" (YYYY-MM-DD). */
  date?: string;
}

export interface Storage {
  available: boolean;
  read(): SavedEvent | null;
  write(event: SavedEvent): void;
  clear(): void;
}

function isSavedEvent(value: unknown): value is SavedEvent {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.name === "string" &&
    v.name.length > 0 &&
    typeof v.time === "string" &&
    /^([01]?\d|2[0-3]):[0-5]\d$/.test(v.time) &&
    (v.leadMinutes === 5 || v.leadMinutes === 10 || v.leadMinutes === 15) &&
    typeof v.repeatWeekdays === "boolean" &&
    typeof v.chime === "boolean" &&
    typeof v.savedAt === "number"
  );
}

export function createStorage(): Storage {
  let available = true;
  try {
    const probe = "__time_runway_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
  } catch {
    available = false;
  }

  return {
    available,
    read() {
      if (!available) return null;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed: unknown = JSON.parse(raw);
        return isSavedEvent(parsed) ? parsed : null;
      } catch {
        return null;
      }
    },
    write(event: SavedEvent) {
      if (!available) return;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(event));
      } catch {
        available = false;
      }
    },
    clear() {
      if (!available) return;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        available = false;
      }
    },
  };
}
