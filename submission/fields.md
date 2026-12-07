# Devpost submission fields

One final value per field, ready to paste. Pasted in the form's order.

## Project name
Time Runway

## Elevator pitch
See how long until your next event, then get one calm cue to get ready. One free page: no account, no calendar access, nothing leaves your browser.

## About the project

### Inspiration

Time is the thing that slips around transitions. While preparing this project we read public first-hand accounts
from autistic and ADHD adults describing exactly that: "2:30 PM means nothing to my brain"; arriving early because
they stopped early; losing the thread between one task and the next. Visual timers such as TimeSense, Time Timer,
Tiimo and Structured came first and are good at showing a task already running. The gap between now and the next
fixed event often has nothing: a clock and mental arithmetic. The intended audience is adults who lose time around a
transition, including people on managed laptops where installs, browser extensions and calendar permissions are
blocked. That constraint is why the product is one page that works without an account.

### What it does

You type the name and clock time of the one thing that comes next, choose 5, 10 or 15 minutes of warning, and
press "Start the runway". The page draws the remaining time as a large figure and a proportional band with a "Now"
marker and a get-ready line. When the clock reaches that line, the card turns into a calm get-ready screen: one
sentence ("Standup is in 10 minutes."), one thing to do, and the start time. One press records that you switched.
An optional gentle two-tone chime is generated with Web Audio; it is off by default. A weekday repeat keeps the same
event for Monday to Friday, and the event is saved in this browser only. The first screen is a sample, labelled
"Example", and one press previews the get-ready card without waiting; the sample never pretends to be a real
meeting. The product has one event, not a day planner, and the tab has to stay open: there are no push
notifications.

### How we built it

A static single-page app with Vite and TypeScript in strict mode, no UI framework: plain DOM and CSS with one token
file for colour, spacing and type. All time maths uses `Date.now()` and `Intl.DateTimeFormat`; the saved event lives
in `localStorage`; the chime is Web Audio; fonts (Atkinson Hyperlegible Next and Mono) are bundled, so the page makes
zero third-party requests at runtime. The state is recomputed from the device clock on `visibilitychange`, `focus`
and `pageshow`, so a hidden or throttled tab never shows a stale countdown. 15 unit tests cover the clock maths and
24-hour formatting (Vitest). Automated browser probes in `scripts/browser/` measure tap-target size, text contrast,
console errors and mobile overflow. The built site is hosted as a static deployment on Vercel's free tier; there is
no server code, database or analytics.

### Challenges we ran into

- **Proving a background tab.** A headless Chromium run could not produce `document.hidden = true` because an
  attached DevTools session keeps tabs visible. We proved it instead in a headed Microsoft Edge window with two
  tabs: the runway tab was hidden for 95 seconds across the lead instant, the cue fired while it was away, and the
  first frame after returning already showed the correct get-ready card. That is the only background-tab claim this
  project makes; headless behaviour is not claimed. The page recomputes from the clock on return, so nothing
  accumulates.
- **Locale against the design.** The native time field follows the operating system, so on an en-US machine it can
  show AM/PM while the runway prints 24-hour time. The form says so next to the field, and the stored time is the
  same either way.
- **A review that found a real bug.** An independent evaluation of the form caught a re-render that moved the caret
  to the start and scrambled a typed name after an error message. It was replaced with in-place node updates and
  re-tested by typing at both desktop and phone widths.

### Accomplishments that we're proud of

- 15 unit tests pass on the repository.
- Every tap target is at least 44x44 CSS px and every text element keeps at least 4.5:1 contrast, measured by the
  browser probe rather than asserted.
- On the real clock, the cue fired 0.3 s after the computed lead.
- The page makes zero third-party requests at runtime and still works with storage blocked.
- The background-tab behaviour above was observed end to end, not simulated.

### What we learned

The get-ready card turned out to be the product; the runway is the wait before it. Cutting the scope to one event
made every screen simpler and the accessibility requirements easier to meet honestly: one primary action per state,
one plain sentence, a large remaining figure that needs no arithmetic. Working with an independent evaluator was
worth more than another feature: it found the caret bug and a contrast problem that a solo pass had missed.

### What's next

A day view for several events, optional notifications where a browser allows them without a server, and structured
usability testing with autistic and ADHD adults. Adoption is unproven: this build has not yet been measured with
real users, and no usage numbers are claimed anywhere.

### Prior art, honestly

Visual timers and day planners came first: TimeSense, Time Timer, Tiimo, Structured, Day Progress Bar and 5 More
Minutes all help people see time or plan a day. Time Runway does not claim to be first or unique. It is deliberately
smaller: one free page, one event, one lead time, no account, nothing sent anywhere. If you need a full-day plan,
one of those tools is the better choice.

### Limits

Single event; the tab must stay open (no push notifications, no service worker alarm); the native time field follows
your locale; the sample is example data and is labelled as such.

## Built with

TypeScript, Vite, Vitest, HTML, CSS, Web Audio API, localStorage, Intl.DateTimeFormat, Node.js, Vercel, Atkinson Hyperlegible

## Try it out

- Live: https://hack4service-neurohack.vercel.app
- Code: https://github.com/Georgefifth/time-runway
- Judge instructions: open the live link (no login). The first screen is a labelled sample with two actions:
  "Preview the 10-minute cue" shows the get-ready card instantly, and "Back to the runway" returns. To try your own
  event, press "Use my own event", type a name and a time a few minutes ahead, keep 10 min, and press "Start the
  runway". The event stays in your browser. To run it locally: `npm install`, `npm run dev`, then open
  http://localhost:5188 (the port is pinned).

## Video

TODO(human): upload submission/assets/demo.mp4 (83.7 s, 1920x1080, H.264/AAC, sound) to YouTube as public or unlisted, then paste the video URL here.

## Image gallery

| File | Caption (max 140 chars) |
|---|---|
| submission/assets/gallery-01-runway.png | The runway: a labelled sample event, the remaining minutes, and a proportional band with a Now marker. |
| submission/assets/gallery-02-cue.png | The get-ready card: one sentence, one instruction, and the start time. This is the preview state. |
| submission/assets/gallery-03-form.png | Your event: a name, a native time field, and 5, 10 or 15 minutes of warning. No account. |
| submission/assets/gallery-04-own-event.png | Your own event saved in this browser, 45 minutes out, with the 10-minute get-ready line marked. |
| submission/assets/gallery-05-mobile-runway.png | The same page at 390 px: one column, 44 px targets, and the primary action above the fold. |
| submission/assets/gallery-06-mobile-cue.png | The get-ready card on a phone, with the primary action reachable with one thumb. |

## Notes for judges (private)

- The project runs entirely in the browser; there are no credentials and no test account.
- The first screen is example data (`Standup`, 12 minutes from page open) and is labelled "Example".
- Known limits are listed under About → Limits. The strongest thing to try is the preview: it is the product's hero
  state in one press.
- Repository: `README.md` has the ten-second demo path; `src/time.ts` and `src/time.test.ts` hold the clock logic and
  the 15 tests; `evidence/` holds the probe and background-tab records.
