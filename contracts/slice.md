# Contract: slice

Written by the builder, reviewed by the evaluator BEFORE any code is written. Agree on what "done" means.
Each line is a behaviour the evaluator can check in a real browser or with a command. Use Given / When / Then.
Tick a box only when the evaluator's report says the behaviour passed.

Slice scope: the single-page Time Runway at `live_url` (local `http://localhost:5188`), covering the labelled Example and its 5-second cue preview, entering a real event with lead time, persistence, the lead-time cue, the start/acknowledgement states, after-midnight and past-time handling, weekday repeat, and the accessibility floor. No calendar, no account, no backend.

The test clock `?at=<ISO>` documented in `project/spec.md` may be used to place "now" before or after the lead moment; every check that uses it must also be repeated once against the real clock wherever the outcome allows.

## Checks

- [ ] Given a first-time visitor at 1366x625 with no saved event, when the page loads, then within 3 seconds the first viewport contains the heading, one sentence saying what the page does, an "Example" badge, "Standup", the clock time, a remaining-minutes figure, the runway band, and the primary button "Preview the 10-minute cue" fully visible without scrolling.
- [ ] Given the same first-time visitor, when they click "Preview the 10-minute cue", then within 2 seconds the card shows a get-ready sentence naming Standup and 10 minutes, exactly one instruction sentence, and one primary action, and no numeric countdown continues to tick.
- [ ] Given the preview (or a real cue), when the visitor activates "Back to the runway", then the Example runway returns with the "Example" badge and focus lands on the control that opened the cue.
- [ ] Given the representative case from `project/spec.md` (Ravi, 14:08, "Project Sync" at 14:30, lead 10), when the evaluator enters that name and time with the 10-minute lead and starts the runway, then the card shows "Project Sync", 14:30, the remaining minutes for the current real clock, no "Example" badge, and the sentence "Saved in this browser only".
- [ ] Given Ravi's event saved and the test clock at 14:19:58, when three seconds pass, then at 14:20:00 the card becomes the sand get-ready card saying "Project Sync is in 10 minutes" with one instruction, without a reload, and the page does not show a negative or stale figure.
- [ ] Given the get-ready card, when the evaluator activates "I've switched", then the card confirms the switch in one sentence, stops the cue, offers "Set the next event" as its only primary action, and does not re-fire the cue or the `aria-live` message again.
- [ ] Given the get-ready card, when the evaluator activates "5 more minutes", then the cue is dismissed, the runway returns with the remaining minutes increased by 5, and the next cue is 5 minutes later than before.
- [ ] Given a saved event and a full page reload, when the page loads, then the same name, time, lead and repeat setting return from `localStorage`, the "Example" badge is absent, and no re-entry is needed.
- [ ] Given a saved event whose time passed while the tab was closed, when the page is reopened, then it shows "Project Sync started N minutes ago" (or the saved name) and offers "Set the next event", and never a stuck countdown or a negative number.
- [ ] Given the form, when the visitor enters a time earlier than the current clock time with today as the only option, then the page says "HH:MM has already passed today", keeps the typed name and time, and offers "Use tomorrow" as the primary action; activating it shows the same event labelled Tomorrow (or the next weekday, if repeat is on).
- [ ] Given "Repeat on weekdays" is on and the event time has passed on a Friday, when the page recomputes (test clock Friday 18:05 for a 18:00 event), then the next occurrence is Monday at the same time and the page says "Monday".
- [ ] Given the test clock at 23:50 and an event at 00:10 with a 10-minute lead, when the clock passes midnight, then the runway counts down across midnight (20 minutes at 23:50, 10 at 00:00) without a reload or a jump to tomorrow.
- [ ] Given the page is open with a running event, when the tab is hidden for longer than the lead time and then shown again (or the test clock is advanced), then the card is correct for the new time on the first frame after it becomes visible, computed from the clock rather than from an accumulated countdown.
- [ ] Given the form, when the visitor submits with the name field empty, then a message "Give your event a name." appears next to the field, the field keeps focus, and nothing is saved; the same applies to an empty time with "Choose the time it starts."
- [ ] Given the form, when the visitor types an 80-character event name, then the runway shows it on one line without horizontal overflow at 390px, and the full name is available via the element's `title` or an accessible description.
- [ ] Given a keyboard-only visitor, when they press Tab from the top of the page, then focus moves in visual order with a visible focus ring on every control, Space/Enter activates every button and chip, Enter in the form starts the runway, the time field opens the native picker by keyboard, and no keyboard trap exists in any state.
- [ ] Given the page in the get-ready state, when the screen reader observes the page, then exactly one polite live region announces the milestone once (event name and lead time), no per-second announcements occur, and the state change is not conveyed by colour alone.
- [ ] Given `prefers-reduced-motion: reduce`, when the page renders the runway and the cue, then transitions are absent (0 ms, verified in computed style), the remaining figure updates in whole-minute steps, and no essential information depends on motion.
- [ ] Given a 390x760 viewport, when the page loads and when the form, cue and passed states are shown, then the primary action of each state is fully visible without scrolling, nothing scrolls horizontally (`scrollWidth <= clientWidth`), every tap target is at least 44x44px, and every text style is at least 14px.
- [ ] Given the "Gentle chime when it's time" switch, when the page first loads for a new visitor, then the switch is off and no audio is requested; when the visitor turns it on and the cue fires, then exactly one short two-tone chime plays, and the setting persists across a reload.
- [ ] Given any state, when the page is opened in a private window where `localStorage` throws, then the page still runs, the event works in memory, and one quiet sentence says the browser will not remember the event; no error dialog or blank page appears.
- [ ] Given the cue state, when the visitor has no event saved (bundled Example only), then no request is made to any third party and the network panel shows only the page's own assets and the font request.

## Edge cases

- [ ] Given the Example only, when the visitor waits past 14:30 local time or the test clock is set after it, then the Example is regenerated as a live interval ahead of the clock (it never shows a passed Example as the landing state).
- [ ] Given the visitor changes the lead-time chip after typing a name and time, when they start the runway, then the chosen lead is the one shown on the flag and used for the cue.
- [ ] Given the compute runs while the document is hidden, when it becomes visible, then at most one state transition occurs (no flash of an old state).
- [ ] Given a saved event with a name containing `<script>` or quotes, when it renders, then it appears as literal text (no execution, no layout break).

## Not in this contract

- Calendar import, accounts, cloud sync, multi-event planning, push notifications, AI duration estimates (all out of scope in `project/brief.md`).
- Browser-specific install (PWA), offline service worker, or notifications when the tab is closed.
- Chime volume control, custom sounds or vibration.
