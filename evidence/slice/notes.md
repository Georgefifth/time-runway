# Slice notes — Time Runway

Live: https://hack4service-neurohack.vercel.app (Vercel free tier, brand-new project `hack4service-neurohack`,
scope `spartan-c548`). Local: `http://localhost:5188` (`npm run dev`, strict port).

## What a judge sees

A single page on warm stone paper. Heading, one sentence, one white card: a labelled Example ("Standup · 18:40"),
"12 min" with the caption "left until Standup", a horizontal runway with a "Now" marker, minute ticks, a dashed
lead line and a sand "10 min" flag, then one filled button ("Preview the 10-minute cue") and one quiet link
("Use my own event"). The preview shows the cue's layout on white with "This is a preview."; the real cue turns
the card sand with "Project Sync is in 10 minutes." and one instruction.

Screenshots (live URL, real browser):

| File | State |
|---|---|
| `desktop-runway.png` | Example runway at 1366×625 |
| `desktop-preview-cue.png` | Cue preview (white, "This is a preview.") |
| `desktop-fired-cue.png` | Fired cue (sand) at 14:20 for a 14:30 event |
| `desktop-own-event.png` | A saved event, "Your event", 40 min left |
| `desktop-passed.png` | Passed on arrival with "Use tomorrow" |
| `desktop-now.png` | Now screen ("started 10 minutes ago") |
| `desktop-weekday.png` | Friday → Monday rollover, "2 days 22 h 50 min" |
| `desktop-form-error.png` | Past-time error with "Use tomorrow" as the primary |
| `desktop-real-cue.png` | Real-clock cue, observed 1 s after the computed lead |
| `mobile-runway.png`, `mobile-form.png`, `mobile-cue.png`, `mobile-passed.png` | 390×760 |
| `mobile-long-format.png`, `mobile-long-name.png` | Long duration and 80-character name at 390 |

## What is real

- Every number is computed from `Date.now()` (offset only when `?at=` is present for tests). No fake values.
- The lead cue, Now, passed, weekday rollover, midnight crossing, snooze, reset and storage fallback all run the
  same code path a visitor uses; `scripts/browser/slice-check.mjs` drives 93 assertions on the live URL.
- The real-clock cue was observed **1 second** after the computed lead instant with **0 navigations** during the
  wait (`realclock.json`), so the cue does not need a reload.
- Fonts are bundled from `@fontsource`; the network log shows zero third-party requests. No account, no
  permission prompt, no server, and the only persisted key is `time-runway/event-v1`.
- The bundled Example is labelled, restarts as a fresh 12-minute window when its own lead arrives, and never
  becomes a fake meeting.

## What is stubbed or limited

- Nothing is mocked. The chime is generated with Web Audio (two tones) and is off by default; a blocked
  AudioContext is swallowed so the cue still works.
- The background-tab case is observed in a headed browser: in Microsoft Edge on the X11 display with two real
  tabs, `document.hidden` was `true` for 95 s across the lead instant, and the cue was already showing with the
  correct sentence on the first frame after the return (`c18-headed.json`, `c18-headed.png`). Headless Chromium
  cannot produce the hidden state because an attached DevTools session keeps tabs visible, so that path remains
  unproven for headless automation; the handler recomputes on `visibilitychange`, `focus` and `pageshow` from the
  clock.
- The native time picker's visual opening is browser chrome and is not automated; the field is a native
  `input[type=time]` that accepts typed `HH:MM`.
- One visual-refinement round ran (`evidence/visual-refine/round-01.md`, `fireworks/firerouter`, grade
  "passable"); its actionable points (mobile figure row, competing secondary button, card padding, badge weight)
  were applied. The second round timed out at 180 s with no output and was not retried, to conserve credits.

## Round-1 review fixes (2026-12-07)

The independent slice review found four contract failures and two design gaps; all were fixed and re-verified:

- **C33** — the form was 19 px too tall at 1366x625. It now uses a two-column name/time row and an inline switch row;
  "Start the runway" and "Cancel" both sit fully inside 1366x625 (bottom 522) and 390x760 (bottom 738).
- **C20** — with "Repeat on weekdays" on, the past-time primary said "Use tomorrow" but saved the next weekday.
  The label now derives from the form's own repeat flag and reads "Use the next weekday".
- **C26** — the two checkbox inputs were 22x22. They are now 44x44 with a custom check mark, still labelled.
- **C22** — the fourth Tab stop inside the native time control lost its focus ring. `:focus` alone did not match
  when Chromium's picker button held focus; the field now also uses `:focus-within`, and all four stops plus every
  chip measure `outline-style: solid` at both viewports.
- **Design** — the Now, Passed and Switched cards were a short sentence in the left half of an 880 px card; they
  now pair the sentence with the scheduled time as a large mono figure on the right (the cue card too). The form
  gained a two-column field row, the switches are designed rather than native, and the wordmark is a teal tile
  mark rather than a bare glyph.
- **"Set the next event"** on Now/Switched used to prefill the time that had just passed and submit into an error;
  it now opens the form already aimed at the next occurrence, so one press saves tomorrow (or Monday). "Choose
  another time" on Passed follows the same next-occurrence path.
- **Round 2 findings** — the 24-48 h figure said "1 days"; it now reads "1 day 0 h 10 min". The 44 px checkbox no
  longer overhangs its label. Cancel stays inside 390x760 in the two error states (the form's buttons sit in one
  row on mobile). The moment cards no longer repeat the clock three times: the left column is the sentence and the
  event name, the right column is the clock (hidden text now carries "tomorrow" / "next Monday").

`scripts/browser/slice-check.mjs` now covers all of the above and passes 99/99 on the live URL.

## Three honest weaknesses

1. **Adoption is unproven.** The idea's kill criterion is three time-blind adults; no test has been run. The page
   can only claim a narrower, verifiable thing: the cue arrives within a second of the computed lead on a real
   clock, with no install and no permission.
2. **The band barely moves during a short look.** At a 12-minute horizon the marker moves ~8 px in ten seconds.
   The get-ready preview is therefore the demo, not the motion; a judge who only stares at the band may read it
   as static.
3. **The long-interval shelf life is thin.** Beyond a day the figure reads "2 days 22 h 50 min" and the band is a
   nearly empty strip; a weekday-repeat user mostly meets the cue, not the band. The page is at its best in the
   last hour before one event.

## Product-use case record

- Input: real clock, 2026-12-07 18:33 local, event "Real clock check" at 18:39, lead 5 (chosen on the chip row).
- Steps: open URL → "Use my own event" → type name and time → choose "5 min" → "Start the runway".
- Observed: at the computed lead instant (18:34:00) the card turned sand, "Real clock check is in 5 minutes.",
  primary "I've switched", secondary "5 more minutes", back link. Cue was observed 1 s late; no reload.
- Comparison with the current workflow (a phone alarm for 18:34 on a second device, or an installed planner):
  the same cue arrived inside the same tab with no second device, no account and no permission prompt, and the
  remaining time was visible as a figure and as a proportion of the band.
- Verdict: the promised benefit for this case is demonstrated; adoption by a time-blind adult is still untested.
