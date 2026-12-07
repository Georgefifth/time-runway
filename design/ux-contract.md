# UX contract: Time Runway

This is the acceptance contract for the front end. The evaluator grades the product against it. One page, five states, no navigation.

## Screens

All screens are states of the same URL (`/`). A screen is what fills the card at that moment; the heading above it stays put.

| Screen | Purpose in a sentence | Primary action (verb phrase) | Reached from |
|---|---|---|---|
| Runway (home) | Show the gap to the next event as one big figure and one spatial band, with a labelled Example on first visit. | Preview the 10-minute cue | Landing page, or "Cancel" in the form |
| Your event (form) | Take only the name, the clock time and the lead time the user already knows, then start the runway. | Start the runway | "Use my own event" on the runway |
| Get-ready cue | Replace the runway with one calm sentence, one concrete next step and the remaining minutes at the cue. | I've switched | Lead time reached, or "Preview the 10-minute cue" |
| Now | Say the event has started and offer the next occurrence. | Set the next event | Event time reached while the page is open |
| Passed on arrival | Explain that the saved time already passed and offer tomorrow or a new time. | Use tomorrow | Opening a saved event whose time has passed |
| Switched (acknowledgement) | Confirm the switch happened and stop asking for anything. | Set the next event | "I've switched" |

## First 30 seconds

- 0-5s: the visitor sees the heading "Know when to stop.", one sentence explaining that this page shows the time left before the next thing and turns into a calm get-ready card, and a white card labelled "Example" with "Standup · 14:30", a big "12 min", a horizontal runway band and one teal button, "Preview the 10-minute cue". Nothing else competes with the button, and it is inside the first viewport at 1366x625 and at 390x760.
- 5-15s: they click "Preview the 10-minute cue" (no account, no data, no permission). The card becomes the sand-coloured get-ready state: "Standup is in 10 minutes." with "Finish the sentence, then close the tab." and a "Back to the runway" link. This is the whole product's payoff, seen in under 5 seconds.
- 15-30s: they understand because the cue names the event, gives the number in words, gives one instruction, and offers a single next action; a quiet line under the card says the example is an example and a real event saves only in this browser.

## Plain-language glossary

| Internal concept | What the UI says | Where |
|---|---|---|
| lead_time_minutes | "Get ready 10 minutes before" with choices 5 / 10 / 15 | form, and the flag on the runway |
| interval_remaining | "12 min" and "left until Standup" | runway card |
| cue_state | "Get ready" badge; "Standup is in 10 minutes." | get-ready card |
| event_started | "Standup started 4 minutes ago." | now screen |
| event_passed_today | "14:00 has already passed today." | passed-on-arrival screen |
| weekday_repeat | "Repeat on weekdays" | form |
| chime_enabled | "Gentle chime when it's time" (off by default) | form |
| localStorage persistence | "Saved in this browser only" | under the card after saving |
| now marker | "Now" label at the left end of the band | runway band |
| stored event | "Your event" (never the word "schedule", "calendar" or "task") | runway card |

No uppercase labels, no snake_case, no codes, no abbreviations except "min" (used everywhere and explained once on the card as "minutes").

## States

| Screen | Empty | Loading | Success | Error / bad input |
|---|---|---|---|---|
| Runway (home) | First visit shows the labelled Example (never a blank card). A returning visitor with no saved event gets the Example again. | None: all values are computed synchronously from `Date.now()`; no spinner is ever shown. | The band, the big figure and the event line agree with the clock; the "Example" badge is present only for the bundled example. | If `localStorage` is blocked, the card still runs and a quiet line says "This browser won't remember your event. It works until you close the tab." |
| Your event (form) | Fields empty except lead time, which defaults to 10 minutes. | Button shows "Starting…" only if a save takes over 300ms; normally instant. | The card returns to the runway with the user's own event, no "Example" badge, and "Saved in this browser only". | Empty name: "Give your event a name." Message sits under the field, the field is focused and kept. Empty time: "Choose the time it starts." Past time: "14:00 has already passed today." with "Use tomorrow" as the primary action. Name over 80 characters is accepted but displayed truncated on one line with the full name in `title`. |
| Get-ready cue | Not reachable without an event. | None. | One sentence with the event name and the remaining minutes, one instruction, one primary action. `aria-live` announces this milestone once. | If the event time passes while the cue is open, it moves to the Now screen instead of showing a negative countdown. |
| Now | Not reachable without an event. | None. | "Standup started 4 minutes ago." plus "Set the next event". | — |
| Passed on arrival | Not reachable without a saved event. | None. | The saved name and time, the sentence "14:00 has already passed today.", and a primary "Use tomorrow" that shows the same event one day later at the same clock time. | "Use tomorrow" recalculates from the real clock; if the resulting day is a weekend and "Repeat on weekdays" is on, it moves to Monday and says "Monday, 14:00". |
| Switched (acknowledgement) | — | None. | "Nice. You can close this tab." with "Set the next event". | — |
| Any screen | — | — | — | Uncaught runtime errors never leave a white page: a plain sentence says what failed and offers "Reload". |

## Mobile (390px)

The column becomes a single 24px-padded column: heading 28px, card padding 20px, the runway band stays full card width with only the two end clock labels (start and end), the big remaining figure drops from 64px to 48px, and the primary button becomes full-width at the bottom of the card, still above the fold at 390x760. The lead flag keeps its label but shortens to "10 min". No horizontal scrolling at any state; tap targets stay at least 44px; the form's time input uses the native picker.

## Stranger test

The evaluator receives only the live URL and the one-sentence pitch. Task: "You have a meeting at 14:30 and you want a warning ten minutes before it. Set that up, then check what the page shows when the warning arrives."

Pass = both the ten-minute warning and the remaining-time figure are reached in under 2 minutes with no more than one hesitation (a pause over 5 seconds or a wrong click), at 1366x625 and again at 390x760 with keyboard only.
