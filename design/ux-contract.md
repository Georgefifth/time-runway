# UX contract: Time Runway

This is the acceptance contract for the front end. The evaluator grades the product against it. One page, one card, seven states, no navigation.

The page's single `<h1>` is "See how long until your next event." Every screen below replaces the card only; the heading and the one-sentence explainer above it stay put.

## Screens

| Screen | Purpose in a sentence | Primary action (verb phrase) | Reached from |
|---|---|---|---|
| Runway (home) | Show the gap to the next event as one big figure and one spatial band, labelled "Example" on a first visit and "Your event" once saved. | Preview the {lead}-minute cue | Landing page, "Cancel" in the form, "Back to the runway" |
| Your event (form) | Take only the name, the clock time and the lead time the user already knows, then start the runway. | Start the runway | "Use my own event" on the runway |
| Cue, preview | Show exactly what the warning will say and do, in the same layout, on the card's white surface, without pretending the moment has arrived. | Back to the runway | "Preview the {lead}-minute cue" |
| Cue, fired | Replace the runway with one calm sentence, one concrete next step and the minutes left at the cue. | I've switched | The lead time is reached while the page is open |
| Now | Say the event has started and offer the next occurrence, for an event that ended at most 60 minutes ago. | Set the next event | The event time is reached while the page is open, or a saved event loaded within 60 minutes of its start |
| Passed on arrival | Explain that the saved time passed more than 60 minutes ago and offer tomorrow or the next weekday. | Use tomorrow (or Use the next weekday) | Opening a saved event that ended more than 60 minutes ago |
| Switched (acknowledgement) | Confirm the switch happened and stop asking for anything. | Set the next event | "I've switched" |

Secondary actions, always quieter than the primary: "Use my own event" on the runway, "Cancel" in the form, "5 more minutes" and a "Back to the runway" text link on the fired cue, "Forget this event" on a saved-event runway (with an inline "Yes, forget" / "Keep" confirmation).

## First 30 seconds

- 0-5s: the visitor sees the heading "See how long until your next event.", the 24-word sentence "Type the one thing that comes next. Time Runway shows the gap, then gives you a calm cue when it's time to get ready.", and a white card labelled "Example" whose line reads "Standup · HH:MM" (the minute of the instant 12 minutes ahead: 14:19 for a load at 14:07:01), a big "12 min" with the caption "left until Standup", a horizontal runway band with a "Now" label and a "10 min" lead flag, and one teal button, "Preview the 10-minute cue". Nothing else competes with the button, which is inside the first viewport at 1366x625 and at 390x760.
- 5-15s: they click "Preview the 10-minute cue" (no account, no data, no permission). The card shows the cue's layout, sentence and one instruction on the card's normal white surface — the sand surface is reserved for the fired cue, so its arrival is the transition — with "Standup is in 10 minutes.", "Finish the sentence, then close the tab.", the line "This is a preview." and one filled button, "Back to the runway". The payoff is seen in under 5 seconds.
- 15-30s: they understand because the cue names the event, gives the number in words, gives one instruction, and offers one way onward. The line "This is a sample. Your own event stays in this browser." under the card says the sample is a sample; the Example never leaves the runway state on its own.

## Plain-language glossary

| Internal concept | What the UI says | Where |
|---|---|---|
| lead_time_minutes | "Get ready 5 / 10 / 15 minutes before"; flag reads "10 min" | form and runway band |
| interval_remaining | "12 min", "1 h", "11 h 5 min", "2 days 23 h", "2 days 22 h 50 min"; caption "left until Standup" | runway card |
| rounding | minutes round up: 9 min 30 s shows "10 min" | everywhere the figure appears |
| sample_mode | badge "Example" and "This is a sample. Your own event stays in this browser." | runway card |
| saved_mode | "Your event" and "Saved in this browser only" | runway card |
| cue_preview | "This is a preview." with "Back to the runway" | preview cue |
| cue_state | badge "Get ready"; "<event name> is in <minutes remaining, rounded up> minutes", refreshed at most once a minute; "I've switched" | fired cue |
| snooze | "5 more minutes" (stores a 5-minute lead for that event) | fired cue, secondary |
| event_started | "Standup started just now." then "Standup started 10 minutes ago." | Now screen |
| event_passed_today | "14:00 has already passed today." | Passed on arrival |
| weekday_repeat | "Repeat on weekdays" | form |
| chime_enabled | "Gentle chime when it's time" (off by default) | form |
| clear_event | "Forget this event" → "Yes, forget" / "Keep" | saved-event runway |
| storage failure | "This browser won't remember your event. It works until you close the tab." | quiet line under the card |
| now marker | "Now" label on the moving marker, which fills teal from the left as time passes | runway band |

No uppercase labels, no snake_case, no codes. "min" and "h" are the only abbreviations, and the caption above the figure spells out "left until" so their meaning is on screen.

## States

| Screen | Empty | Loading | Success | Error / bad input |
|---|---|---|---|---|
| Runway (home) | First visit shows the labelled Example (never a blank card). A returning visitor with no saved event gets the Example again. The Example never advances past the runway: at its own lead instant (2 minutes after load) it restarts as a fresh 12-minute window. | None: all values are computed synchronously from `Date.now()`; no spinner is ever shown. | The band, the big figure and the event line agree with the clock (figure within 1 minute of the computed interval; the label is the event instant's minute); the "Example" badge is present only for the bundled example. | If `localStorage` throws, the card still runs and one quiet sentence containing "won't remember" says it works until the tab closes. No dialog, no blank page. |
| Your event (form) | Name and time empty; lead defaults to 10 minutes; repeat and chime off. | Button reads "Starting…" only if a save exceeds 300ms; normally instant. | The card returns to the runway with "Your event", no badge, and "Saved in this browser only". | Empty name: "Give your event a name."; empty time: "Choose the time it starts." A resolved time already passed: "HH:MM has already passed today." with name and time kept, nothing saved, and "Use tomorrow" (or "Use the next weekday" with repeat on) as the primary. Message sits under the field, is linked with `aria-describedby`, the field carries `aria-invalid="true"` and keeps focus. Name up to 80 characters displays on one line; 81-120 characters are accepted, truncated with an ellipsis display and the full name in `title`. |
| Cue, preview | Not reachable without an event or the Example. | None. | The event name, the lead in words, one instruction, "This is a preview." and exactly one filled button, "Back to the runway", all on the card's white surface; no "I've switched" and no ticking number. | — |
| Cue, fired | Not reachable without a running event. | None. | The sentence "<event name> is in <minutes remaining, rounded up> minutes" (refreshed at most once a minute), one instruction, the "Get ready" badge, "I've switched" as the only filled button, "5 more minutes" as a secondary button, a "Back to the runway" text link. `aria-live="polite"` announces this milestone once. | If the event instant passes while the cue is open, it moves to Now within 2 seconds; a negative countdown is never shown. |
| Now | Not reachable without an event. | None. | "Standup started just now." (then "started N minutes ago") with exactly one primary action, "Set the next event". | — |
| Passed on arrival | Not reachable without a saved event. | None. | The saved name and "HH:MM has already passed today."; with repeat on, the next weekday is named ("Monday, 18:00"). Primary: "Use tomorrow" (repeat off) or "Use the next weekday" (repeat on); activating shows the runway labelled "Tomorrow · 18:00" or "Monday · 18:00" with the hours/days format. | If the next occurrence lands on a Saturday or Sunday with repeat on, it moves to Monday and says "Monday". |
| Switched (acknowledgement) | — | None. | "Nice. You can close this tab." with "Set the next event" as the only primary action; the live region does not mutate again. | — |
| Any screen | — | — | — | Uncaught runtime errors never leave a white page: a plain sentence says what failed and offers "Reload". |

## Mobile (390px)

The column becomes a single 24px-padded column: heading 28px, card padding 20px, the figure drops from 64px to 48px and keeps its long form on one line, the runway band stays full card width with only the two end clock labels, the lead flag keeps its label ("10 min"), and the primary button becomes full-width at the bottom of the card, still above the fold at 390x760. No horizontal scrolling in any state; buttons, chips, switches, inputs and standalone action links are at least 44x44px; a link inside a sentence may be 24x24px with an underline. The form's time input uses the native picker.

## Stranger test

The evaluator receives only the live URL and the one-sentence pitch. Task: "You have a project sync at 14:30 today and you want a warning ten minutes before it. Set that up, then check what the page shows when the warning arrives."

Pass = the ten-minute warning and the remaining-time figure are both reached in under 2 minutes with no more than one hesitation (a pause over 5 seconds or a wrong click), at 1366x625 and again at 390x760 with keyboard only.
