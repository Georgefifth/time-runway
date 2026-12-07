import { describe, expect, it } from "vitest";
import {
  DAY,
  HOUR,
  MINUTE,
  dateKey,
  formatRemaining,
  nextOccurrence,
  phaseFor,
  resolveEvent,
  startedAgo,
} from "./time";

const local = (iso: string) => new Date(iso).getTime();

describe("formatRemaining", () => {
  it("rounds minutes up", () => {
    expect(formatRemaining(9.5 * MINUTE)).toBe("10 min");
    expect(formatRemaining(12 * MINUTE)).toBe("12 min");
    expect(formatRemaining(30_000)).toBe("1 min");
  });
  it("uses hours from 60 minutes", () => {
    expect(formatRemaining(HOUR)).toBe("1 h");
    expect(formatRemaining(11 * HOUR + 5 * MINUTE)).toBe("11 h 5 min");
    expect(formatRemaining(59.5 * MINUTE)).toBe("1 h");
  });
  it("uses days from 24 hours, keeping non-zero minutes", () => {
    expect(formatRemaining(2 * DAY + 23 * HOUR)).toBe("2 days 23 h");
    expect(formatRemaining(2 * DAY + 22 * HOUR + 50 * MINUTE)).toBe("2 days 22 h 50 min");
    expect(formatRemaining(DAY + 10 * MINUTE)).toBe("1 day 0 h 10 min");
    expect(formatRemaining(2 * DAY)).toBe("2 days 0 h");
  });
});

describe("resolveEvent", () => {
  const now = local("2026-12-07T14:08:00");

  it("uses today for a later clock time", () => {
    expect(resolveEvent("14:30", now, false)).toBe(local("2026-12-07T14:30:00"));
  });

  it("keeps a recently passed time on its own day", () => {
    expect(resolveEvent("14:00", now, false)).toBe(local("2026-12-07T14:00:00"));
  });

  it("rolls a time more than 12 hours past to the next day", () => {
    const lateNight = local("2026-12-07T23:49:30");
    expect(resolveEvent("00:10", lateNight, false)).toBe(local("2026-12-08T00:10:00"));
  });

  it("skips the weekend for a future weekday-repeat event", () => {
    const saturday = local("2026-12-12T09:00:00");
    expect(resolveEvent("10:00", saturday, true)).toBe(local("2026-12-14T10:00:00"));
  });

  it("still explains a passed Friday event on Friday", () => {
    const friday = local("2026-12-11T19:10:00");
    expect(resolveEvent("18:00", friday, true)).toBe(local("2026-12-11T18:00:00"));
  });

  it("honours an explicit day from Use tomorrow", () => {
    const now2 = local("2026-12-07T18:05:00");
    expect(resolveEvent("14:00", now2, false, "2026-12-08")).toBe(local("2026-12-08T14:00:00"));
  });
});

describe("nextOccurrence", () => {
  const friday = local("2026-12-11T19:10:00");
  it("offers Monday after a Friday event with weekday repeat", () => {
    expect(nextOccurrence("18:00", friday, true)).toBe(local("2026-12-14T18:00:00"));
  });
  it("offers tomorrow without repeat", () => {
    expect(nextOccurrence("18:00", friday, false)).toBe(local("2026-12-12T18:00:00"));
  });
});

describe("phaseFor", () => {
  it("is runway before the lead, cue at the lead, now after the start", () => {
    const target = local("2026-12-07T14:30:00");
    expect(phaseFor(target, local("2026-12-07T14:08:00"), 10, 0).kind).toBe("runway");
    expect(phaseFor(target, local("2026-12-07T14:20:00"), 10, 0).kind).toBe("cue");
    expect(phaseFor(target, local("2026-12-07T14:30:00"), 10, 0).kind).toBe("now");
    expect(phaseFor(target, local("2026-12-07T15:31:00"), 10, 0).kind).toBe("passed");
  });

  it("respects a snooze", () => {
    const target = local("2026-12-07T14:30:00");
    const now = local("2026-12-07T14:20:00");
    expect(phaseFor(target, now, 5, now + 5 * MINUTE).kind).toBe("runway");
    expect(phaseFor(target, now + 5 * MINUTE, 5, now + 5 * MINUTE).kind).toBe("cue");
  });
});

describe("copy helpers", () => {
  it("says just now for the first minute", () => {
    expect(startedAgo(0)).toBe("started just now");
    expect(startedAgo(10 * MINUTE)).toBe("started 10 minutes ago");
    expect(startedAgo(1 * MINUTE)).toBe("started 1 minute ago");
  });
  it("makes a date key", () => {
    expect(dateKey(local("2026-12-07T14:08:00"))).toBe("2026-12-07");
  });
});
