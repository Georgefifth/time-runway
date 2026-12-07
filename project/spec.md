# Spec: Time Runway

A single static page. You type the name and clock time of the one thing that comes next. The page draws the interval between now and then as a horizontal runway with a lead-time line on it, and when the clock reaches that line the card becomes a calm get-ready screen: what is coming, how many minutes are left, and one thing to do. No account, no install, no calendar permission, no AI, no server. All state stays in the browser.

Source evidence: `evidence/stage-1/sources.md` (T1, T3, T4, T5), `project/ideas.md` (`## Idea D`), `evaluation/idea-cross-check.md` (`## Idea D`), `project/brief.md`.

## Users and stories

- As an autistic adult who loses almost two hours around a lunchtime meeting (T1), I want to see the interval between now and the next event without doing arithmetic, so that I stop early instead of arriving late. Accepted when the page shows the remaining minutes as one figure and the same value as a proportion of the interval on the runway band, and both agree with the system clock.
- As an ADHD adult for whom "2:30 PM means nothing to my brain" (T4), I want a warning a chosen number of minutes before the event, so that the switch is a cue rather than a decision. Accepted when, at the lead time, the card changes to the get-ready state within 2 seconds of the computed lead moment without a reload, and the state names the event and the minutes still remaining.
- As a worker on a locked-down laptop where installs and calendar permissions are blocked, I want a page that works from a URL with no login, so that I can use it at work. Accepted when the whole flow works in a fresh private window with no extension and no account.
- As a person who is absorbed in a task, I want the get-ready state to tell me one thing to do, so that I do not have to decide. Accepted when the get-ready card contains exactly one instruction sentence and exactly one filled action.
- As a user who returns the next morning, I want my event remembered in this browser, and repeated on weekdays if I asked, so that I do not retype it daily. Accepted when the saved event survives a reload with the same name, time, lead time and repeat setting, and — once today's occurrence is more than 12 hours past, or the day has rolled over — names the next weekday occurrence and offers it with one action.
- As a keyboard-only or low-vision user, I want the whole flow operable without a mouse and announced only at meaningful moments. Accepted when the flow completes with Tab/Shift-Tab/Enter/Space alone, focus is always visible, every target is at least 44x44px, text contrast is at least 4.5:1, and `aria-live` fires only at the cue and at the start of the event.

## Core flow

1. Land on `/`. The card shows a bundled, clearly labelled **Example**: "Standup · HH:MM", the live remaining minutes, and the runway band with a 10-minute lead flag.
2. Click **Preview the 10-minute cue** (primary, above the fold) to see the get-ready card immediately; **Back to the runway** returns.
3. Or click **Use my own event**: enter name, time, pick a 5/10/15-minute lead (default 10), optionally "Repeat on weekdays" and "Gentle chime when it's time" (off by default). **Start the runway** saves to `localStorage` and returns to the runway with the user's own event.
4. The page recomputes from `Date.now()` on an interval, on `visibilitychange`, on `focus`, and on `pageshow`, so a sleeping or backgrounded tab shows the truth when it wakes, never a stale accumulated countdown.
5. At the lead time the card becomes the sand-coloured get-ready card, announces once via `aria-live`, and optionally plays one gentle chime. The sentence is "<event name> is in <minutes remaining, rounded up> minutes", refreshed at most once a minute; a preview of the cue shows the lead's value, because it depicts the lead instant. **I've switched** is the only filled button; **5 more minutes** is a quiet secondary button that dismisses the cue, stores a 5-minute lead for that event and brings the cue back five minutes later; a "Back to the runway" text link also returns without acknowledging.
6. At the event time the card becomes "Project Sync started just now." (then "started N minutes ago") with **Set the next event** as the only primary action. With weekday repeat on, the next weekday occurrence is offered and used with one action.
7. A saved event can be removed with **Forget this event**, which shows an inline confirmation ("Yes, forget" / "Keep"), then returns the labelled Example and puts focus on **Use my own event**.

## Product value

- Current workflow: the researched baseline is a phone alarm set by hand a few minutes before the event, or a paid visual planner (Tiimo, Structured, TimeSense) that needs install and setup, or a home-automation announcement chain an ADHD adult built for 1h/30m/15m/5m because clock times alone do not land (T4 in `evidence/stage-1/sources.md`). To repeat it: set a phone alarm for 14:20, or open the planner app and add a 14:30 block. Both require the user to convert a clock time into a cue, on a second device, before they get absorbed.
- Representative case: Ravi, an ADHD adult on a managed work laptop, is mid-task at 14:08 with a Project Sync at 14:30. Installs and calendar access are blocked. He opens Time Runway, types "Project Sync", picks 14:30 and a 10-minute lead, and goes back to work. At 14:20 the card is sand-coloured and says "Project Sync is in 10 minutes. Finish the sentence, then close the tab." He finishes 40 seconds of work, clicks "I've switched", and joins on time. The evaluator reproduces this with its own event name and time (not the bundled Example) using the documented test clock for the 14:20 moment, then with the real clock for the current interval.
- Required capabilities: enter name + time + lead in under 30 seconds without scroll-hunting; persist across reload; compute remaining minutes from the real clock; change state at the lead moment without reload; state the event name and lead in words at the cue; roll a passed time to the next weekday when repeat is on; keep the whole flow keyboard-operable with visible focus and 44px targets.
- Observable payoff: the user stops doing clock arithmetic and gets one unambiguous cue while staying in the same tab, on the same machine, with no permission prompt; the number on screen equals the system clock's interval, not a simulated one. This is falsified if the user still needs a phone alarm or must re-enter the event each day, if the cue arrives late by more than 60 seconds or only after a reload, if the remaining figure disagrees with the clock, or if a first-time user cannot say what the page is for after five seconds.
- Next use or one-off payoff: with "Repeat on weekdays" the same event returns every weekday at the same time with one click to the next occurrence, so the cue is a daily habit inside the same tab; without it, the entire payoff lands in the single session, and the acknowledgement state ends the task without asking for anything else.

## Architecture

- **Static HTML + TypeScript + Vite** (browser): one page, one bundle, no framework. A framework would add hydration and state machinery that a single card does not need; plain DOM keeps the bundle under ~30KB and the behaviour inspectable.
- **CSS with design tokens** (browser): `design/tokens.css` copied to `src/styles/tokens.css`; no CSS framework, no component library.
- **`Date.now()` + `Intl.DateTimeFormat`** (browser): all time maths uses epoch milliseconds and the browser's own time zone and locale rules, so DST and after-midnight rollover are handled by the platform rather than by hand.
- **`localStorage`** (browser): one JSON object `{name, time, leadMinutes, repeatWeekdays, chime, savedAt}`. No account, no network.
- **Web Audio two-tone chime** (browser): generated on the cue, only when the user has switched the sound on; no audio file to download.
- **No server, no database, no third-party API, no analytics.** Nothing leaves the page. A hosted front end (Vercel free tier) serves static files only; the app works equally from `file://`-style static hosting or `npm run preview`.

## Judge-runnability

- Public URL, no login: static deployment on Vercel free tier; `live_url` in `project/config.json`; works in a private window, mobile or desktop, with JavaScript only.
- Local run: `npm install`, `npm run dev` (port 5188, strict), open `http://localhost:5188`; production check `npm run build && npm run preview`.
- External services, their quotas and the fallback if they fail: none at runtime. The two Atkinson Hyperlegible faces are bundled from `@fontsource` (woff2 files in the build), so the page makes zero third-party requests and works offline; a local serif fallback stack covers a failed font file.
- Test clock: `?at=<ISO timestamp>` sets a clock offset for automated checks — "now" starts at that instant and then advances with the real clock. It adds no UI, is never linked from the page, and changes no state a user can reach without it.

## Data

- Stored in `localStorage` under `time-runway/event-v1`: name (80 characters displayed, up to 120 accepted), clock time as `HH:MM`, lead minutes (5/10/15), weekday repeat boolean, chime boolean, saved timestamp. Device-local only; cleared by "Forget this event". No other key is written. A snooze stores `leadMinutes: 5` for that event until the visitor changes it, which also means a repeating event's later cues are 5 minutes early: an intentional consequence of deferring the cue.
- Computed live: the event instant for today/tomorrow/next weekday, remaining milliseconds, remaining minutes, the lead instant, and the band window. The band spans from the moment the page was opened (or the event was started) to the event instant, with the now-marker at the elapsed fraction and the lead flag at `1 - lead/interval`; the Example's window restarts at each regeneration; the figure is the truth and the band is the session's picture of it. Recomputed from `Date.now()`, never accumulated.
- Remaining minutes are rounded **up**: 9 min 30 s reads "10 min", so the figure never says a smaller number than a strict floor would. At the event instant or later the card leaves the runway state (Now or Passed, below).
- Format rules: under 60 minutes reads `N min` ("12 min"); 60 minutes or more reads `N h M min` with the minutes omitted when zero ("1 h", "11 h 5 min"); 24 hours or more reads `N days M h` plus the minutes when they are not zero ("2 days 23 h", "2 days 22 h 50 min"). The value is one text node so the figure can be asserted exactly.
- Occurrence rule: an `HH:MM` later than the current clock time is today. With "Repeat on weekdays" on, a resolved date that is a Saturday or Sunday moves to Monday. A resolved instant that has passed stays on its own day for the first 12 hours so the Now and Passed screens can explain it, and only moves to the next occurrence after that window or at the day rollover; an instant more than 12 hours in the past is treated as the next day (so 00:10 entered at 23:49 is accepted as tomorrow). The weekend rule applies when resolving the next occurrence; a resolved instant that has passed is explained by Now or Passed on its own day first. An event instant already resolved never re-targets while the page stays open, so crossing midnight does not add 24 hours.
- The form validates the resolved occurrence, not the raw `HH:MM`: 00:10 entered at 23:49 is accepted as the next day (21 min), while 08:55 entered at 09:00 is rejected as "already passed today" with "Use tomorrow" / "Use the next weekday".
- Example data: the bundled Example is always "Standup · HH:MM" where the event instant is exactly 12 minutes after the load's now and the clock label is that instant truncated to its minute, with a 10-minute lead, so a first visit at any hour reads "12 min". It carries the badge text "Example" and the sentence "This is a sample. Your own event stays in this browser.". The Example never advances past the runway state: its lead instant falls two minutes after load, and at that moment it is regenerated as a fresh 12-minute window, so the preview is the only way to see the cue for a sample and no sample ever reaches the cue, Now or Passed states. It is replaced the moment the visitor saves their own event.
- Passed boundary: an event that ended at most 60 minutes ago shows the **Now** screen ("started just now" / "started N minutes ago", primary "Set the next event"); an event that ended more than 60 minutes ago shows **Passed on arrival** ("HH:MM has already passed today.", primary "Use tomorrow" or "Use the next weekday" when repeat is on).
- Nothing is sent anywhere. No telemetry, no "live" claims, no scores.

## Risks

| Risk | Likelihood | Mitigation | Cut line |
|---|---|---|---|
| A 12-minute interval moves only ~8px in ten seconds, so real-time motion is invisible in a demo or a first look | High | Make the get-ready state the hero via "Preview the 10-minute cue"; the band's motion is atmosphere, not the promise | Keep the preview hero; no additional animation |
| Time-zone / DST / after-midnight arithmetic goes wrong | Medium | Compute all instants from `Date.now()` with `Date` setters and test with `?at=` across midnight, a DST change and a Friday-to-Monday repeat | If a case cannot be made correct in two rounds, restrict the input to today and tomorrow with an explicit day label |
| A backgrounded tab is throttled, making the cue late | Medium | Recompute on `visibilitychange`, `focus` and `pageshow`, and use a 1s interval only for display; cue correctness depends on the computed instant, not on tick count | If still late by >60s, state the browser requirement honestly in the README |
| `localStorage` blocked (private mode, managed laptop) | Medium | Wrap in try/catch, run from memory, show one quiet sentence | Keep memory mode as the fallback, never an error page |
| Users read it as "just another timer" | Medium | Honest prior-art note; headline names the job; first screen shows the spatial interval and the cue, not a stopwatch | If the review says it reads as a generic timer, narrow the copy before adding features |
| Mobile layout squeezes the band and the figure | Low | 48px figure and full-width button at 390px; band keeps only start/end labels; tested at 390x760 | Drop the minute ticks on mobile, keep the lead flag |
| Accessibility regressions from custom controls | Medium | Native `input[type=time]`, real `button`/`label` elements, one `aria-live="polite"` region with milestone text only | Replace any custom control with a native one |

## Sponsor tool plan

None: `sponsor_tech` is empty and no sponsor credit or hosted service is required by the rules.

## Out of scope

- Calendar OAuth, Google/Outlook sync, or external calendar API integrations (breaks the zero-account, zero-permission privacy model).
- User accounts, cloud database storage, or cross-device sync (all state stays private in browser `localStorage`).
- Multi-event full-day timeline planners or AI task-duration estimation (explicitly excluded; prior art such as Tiimo and Structured already cover full-day planning).
- Background OS push notifications or persistent service-worker alarms when the browser is closed (beyond a single open tab's visual/optional-chime experience).
- Diagnostic or medical framing ("for autism/ADHD diagnosis") — framed strictly around user autonomy and self-chosen transition cues.
