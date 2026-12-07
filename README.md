# Time Runway

**One page that shows how long until your next event, then gives you one calm cue to get ready.**

Live: **https://hack4service-neurohack.vercel.app**

## What it is

Time Runway is a single web page for the one thing that comes next. You type a name and a clock time, choose how
many minutes of warning you want, and go back to work. The page draws the gap as a big number and a proportional
runway band. When the clock reaches your lead line, the card turns into a calm get-ready screen that says what is
coming and how many minutes are left, with one thing to do. There is no account, no install, no calendar
permission and no server.

## Who it is for, and why

For adults who lose time around a transition: autistic and ADHD adults who describe "arriving early because I
stopped early" or "2:30 PM means nothing to my brain", and workers on managed laptops where installs and
calendar access are blocked. The accessible design is part of the product, not a retrofit: one thing per screen,
one primary action, plain words, a large remaining figure that does not need arithmetic, a native time field,
visible focus, 44 px targets, 4.5:1 text contrast and a layout that works at 390 px.

## Try it in ten seconds

1. Open **https://hack4service-neurohack.vercel.app**. No account, no setup, no data of your own.
2. Press **Preview the 10-minute cue**. You see exactly what the warning looks like: "Standup is in 10 minutes.",
   one instruction, and a preview label.
3. Press **Back to the runway**. You are back on the labelled sample.

That is the whole product loop. To use your own event, press **Use my own event**, type a name and a time, pick
5, 10 or 15 minutes of warning, and press **Start the runway**. The event is saved in this browser only.

## Run it locally

Requires Node.js and npm. Three commands, from the repository root:

```bash
npm install
npm run dev
# open http://localhost:5188
```

The dev server is pinned to port 5188 with `strictPort`, so it fails loudly instead of drifting to another port.
For a production check: `npm run build && npm run preview` (also port 5188).

Tests: `npm test` (Vitest). Type check: `npm run typecheck`.

## Technology

- **Vite** for the build and dev server, **TypeScript** in strict mode, no UI framework.
- **Plain DOM and CSS** with one token file (`src/styles/tokens.css`): one accent colour, one spacing scale, one
  radius scale. No CSS framework, no component library, no icon pack.
- **Browser APIs only:** `Date.now()` and `Intl.DateTimeFormat` for all time maths, `localStorage` for the one
  saved event, Web Audio for the optional two-tone chime. Fonts (Atkinson Hyperlegible Next and Mono) are bundled
  from `@fontsource`, so the page makes no third-party request and works without a network after load.
- **Vercel** free-tier static hosting. No server code, no database, no analytics, no third-party API.

## What is real, and what is example data

- Every number on the page is computed from your device clock, including after midnight and across weekday
  repeats. Nothing is accelerated or faked.
- The first screen is a **sample**, labelled "Example", whose event is always 12 minutes from the moment the page
  opens. It never pretends to be a meeting, and it is replaced the moment you save your own event. It stays in
  the runway state; the preview button is the only way to see the warning for the sample.
- The chime is real Web Audio, generated on the cue, off by default, and silently skipped if the browser blocks
  audio. No sound file is downloaded.
- There is no simulated telemetry, no fake "live" status, no score and no AI.

## Honest limits

- **Single event.** This is a cue for the next thing, not a day planner. A full-day timeline needs a different
  product (see prior art below).
- **The tab must stay open.** There are no push notifications and no service-worker alarm; when the browser is
  closed, nothing fires.
- **The native time field follows your locale.** On an en-US system it may show AM/PM, while the runway prints
  24-hour time. The form says so next to the field, and the stored value is the same time either way.
- **Background tabs were checked in a real browser.** In a headed Microsoft Edge window with two tabs, the runway
  tab was hidden for 95 seconds across the lead instant: `document.hidden` was `true` while it was away, the cue
  fired during that time, and on the first frame after returning the card was already the cue with the correct
  sentence. A 50 ms sample for one second never disagreed with the clock by more than a minute. Headless Chromium
  could not produce the hidden state (an attached DevTools session keeps tabs visible), so that part is not
  claimed for headless runs; the page re-computes from the clock on `visibilitychange`, `focus` and `pageshow`,
  so it never accumulates a stale countdown.

## Prior art

Visual timers came first, and this page does not claim to invent them. **TimeSense**, **Time Timer**,
**Tiimo**, **Structured**, **Day Progress Bar** and **5 More Minutes** all help people see time or plan a day.
Time Runway is deliberately smaller: one free page, one event, one lead time, no account and nothing sent
anywhere. If you need a full-day plan, use one of those; this is the five-second glance before a transition.

## License

MIT. See `LICENSE`. Bundled typefaces are under the SIL Open Font License; see `THIRD-PARTY-NOTICES.md`.
