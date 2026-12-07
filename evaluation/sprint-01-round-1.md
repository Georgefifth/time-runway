# Evaluation: sprint-01 round 1

- contract: sprint-01
- round: 1
- verdict: PASS
- scores: function=4 clarity=4 design=3 originality=3 craft=4 truth=4
- p0: 0
- p1: 0
- stranger_test: PASS
- product use: PASS
- builder_model: not recorded in the repo (commits authored `builder <builder@local>`; HEAD `9730604`)
- evaluator_model: fireworks/nexus

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

This round ran against `https://hack4service-neurohack.vercel.app` (HTTP 200). The deployed page names
`/assets/index-BpTg-YnR.js` and `/assets/index-DgTfm_Lj.css`; I built `git archive HEAD` (`9730604`) with
`npm ci && npm run build` and both filenames and both sha256 values match the fetched live files
(`evidence/eval/sprint-01-r1/deploy-identity.json`), so every observation below is an observation of the code in
this repository. All measurements are my own Playwright scripts in `evaluation/scripts/s1-*.mjs`; the builder's
`scripts/browser/slice-check.mjs` and its 99/99 were not used as evidence.

**Result in one line: every line of `contracts/sprint-01.md`, every named regression and all three edge cases pass
in a real browser at 1366x625 and 390x760, including the snooze/reload pair, the forget confirmation, the 60 s of
live-region silence after the acknowledgement, the form fold with the new hint, the 14:20 cue and the two error
states; I accept the headed background-tab evidence for check 19 and record PASS for it. Two nested-state defects
outside the contract lines are filed as P2: toggling a switch while a past-time error is on screen leaves
`aria-invalid`/`aria-describedby` pointing at a removed message and the primary's label stale, and "Choose another
time" keeps its pinned day after the time is changed.**

## Defects first

1. **P2 — In the past-time error state, toggling "Repeat on weekdays" strips the visible error but leaves the field
   marked invalid and described by a node that no longer exists, and the primary keeps the label from the old
   repeat setting.** Friday `?at=2026-12-11T09:00:00`, "Use my own event", name "Project Sync", time `08:55`,
   "Start the runway": the card shows "08:55 has already passed today." and the primary reads "Use tomorrow".
   Tick "Repeat on weekdays". The message is removed (`#time-error` no longer in the DOM) yet
   `#event-time-input` still has `aria-invalid="true"` and `aria-describedby="time-error time-hint"`, and the
   primary still reads "Use tomorrow". Pressing it saves Monday 08:55 and the runway shows "Monday · 08:55" — the
   repeat rule skips the weekend, so "tomorrow" was not what happened. The reverse direction (repeat on → off)
   leaves "Use the next weekday" on a button that saves tomorrow. Cause: the `input` listener in `src/main.ts` 492
   clears any error for any field change, and the label is only computed at render time. Evidence:
   `evidence/eval/sprint-01-r1/l26e3-friday.json`, `evidence/eval/sprint-01-r1/shots/l26e3-friday-repeat-on.png`,
   `evidence/eval/sprint-01-r1/l26e2-on->off-1366x625.json`. Not covered by a sprint-01 or slice line — the normal
   path (set the switch first, then submit) is correct.
2. **P2 — "Choose another time" from a passed screen keeps the pinned day after the visitor changes the time.**
   Friday `?at=2026-12-11T19:10:00`, saved 18:00: the Passed card offers "Use tomorrow" / "Choose another time".
   Press "Choose another time", change the time to `20:00` (still ahead today, 50 minutes away) and press "Start
   the runway": the event is saved for Saturday (`date: 2026-12-12`) and the runway reads
   "Project sync · Tomorrow · 20:00" / "1 day 0 h 50 min". The day is disclosed on the runway, so nothing is
   hidden, but the form offered a repair of today's event and silently moved it to the next day. Evidence:
   `evidence/eval/sprint-01-r1/edges.json`, `evidence/eval/sprint-01-r1/shots/x-choose-another.png`.
3. **P2 (builder action, not a product defect) — `contracts/sprint-01.md` and `contracts/slice.md` line 36 are
   still unticked at HEAD.** Gate 4 fails on any open `- [ ]` in `contracts/`. Every sprint-01 line passed in this
   report and check 19 is accepted here, so the builder should tick the sprint-01 boxes and slice C18 (with the
   one-line pointer to `evidence/slice/c18-headed.json`) in the same change, as the contract itself requires.

Nothing else failed. No console error, no failed request and no horizontal scroll appeared in any run. I re-tested
keyboard operability only where sprint-01 changed it — the two switches toggle with Space and paint a
`:focus-visible` ring on the drawn box — and did not re-run the full Tab-order sweep of slice C22.

## Contract checks

All values below are from `evidence/eval/sprint-01-r1/*.json` and `.../shots/*.png`.

- **PASS — line 25, one clock on the Switched card.** `?at=2026-12-07T14:20:05`, saved "Project Sync" 14:30 lead
  10, "I've switched": `innerText` = "Nice. You can close this tab. | Project Sync | Set the next event | 14:30 |
  was scheduled" at both viewports, exactly one `HH:MM` (14:30), one `[data-role="moment-clock"]`, label "was
  scheduled", no clock in the name line, one primary "Set the next event".
  `l25-switched-1366x625.json`, `l25-switched-390x760.json`.
- **PASS — line 26, Now / Passed clock counts.** Now (`14:40:00`) = 1 occurrence ("Project Sync started 10 minutes
  ago.", clock 14:30 "was scheduled"); Passed repeat off (`15:45:00`) = 1 ("14:30 has already passed today.", no
  clock block); Passed repeat on (18:00, Friday `2026-12-11T19:10:00`) = 2 ("18:00 has already passed today." plus
  clock 18:00 "next Monday"). At most one moment-clock in each. `l26-now.json`, `l26-passed-off.json`,
  `l26-passed-on.json`, `shots/l26-passed-on.png`.
- **PASS — line 27, the drawn switch.** Both viewports, both switches: input 44x44 CSS px, no overlap with the
  label text; `::before` is the drawn box at 20x20 px, centred exactly (delta 0.0, 0.0) in the unchecked and the
  checked state; `::after` (the tick) fully inside the box; borders 5.96:1 unchecked (`#5B6662` on white) and
  6.36:1 checked, tick 5.17:1 against its own fill; clicking the label text toggles; Space toggles when the input
  has focus; the focused switch paints a 3 px teal ring on `::before` that is absent when unfocused. Crops:
  `shots/switch-row-unchecked-1366x625.png`, `shots/switch-row-checked-1366x625.png`,
  `shots/switch-row-focused-1366x625.png`, `l27-switch-390x760.json`.
- **PASS — line 28, the time hint.** Exactly one `#time-hint`, verbatim "Your browser may show this field as
  AM/PM; the runway prints 24-hour time.", 14 px, `aria-describedby="time-hint"` when plain and
  `"time-error time-hint"` when errored, 5.96:1 against the card, at both viewports.
  `l28-30-form-1366x625.json`, `l28-30-form-390x760.json`.
- **PASS — line 29, the form fold.** Plain state: primary "Start the runway" 523-571 and "Cancel" 523-571 at
  1366x625; 665-713 at 390x760. Empty-name error: same rows inside both viewports. Past-time error (`08:55` at
  `?at=2026-12-07T09:00:00`): primary "Use tomorrow" 551-599 and Cancel inside both. The hint is visible in the
  plain state at 390x760 (410-448). `shots/l29-empty-name-390x760.png`, `shots/l30-past-error-1366x625.png`.
- **PASS — line 30, the time field still validates natively.** `INPUT[type=time]`, the message reads exactly
  "08:55 has already passed today.", focus stays in `#event-time-input`, `aria-describedby` names both
  `time-error` and `time-hint`, `aria-invalid="true"`, nothing saved, and the hint (410-448) and error (454-475)
  do not overlap at 390x760. `l28-30-form-390x760.json`.
- **PASS — line 31, README.** States what it is and who it is for, the instant demo path with the exact
  `live_url` and both button names, the three commands and port 5188 with `strictPort`, the technology list,
  what is real and what is example, prior-art credit to all six products with no first claim, the locale/AM-PM
  sentence, the background-tab paragraph matching `evidence/slice/c18-headed.json` (present, two-tab run,
  95 s, hidden true, cue correct on return), and the MIT line pointing at `LICENSE`.
- **PASS — line 32, claims audit.** `python3 scripts/audit_claims.py` prints `CLAIMS AUDIT OK` and exits 0 with
  `project/claims.md` populated; all 10 rows resolve (`cmd` rows exit 0, `file` rows exist, the one `url` row is
  the live site).
- **PASS — line 33, every technology in README is evidenced.** Vite → `vite.config.ts` + devDependency;
  TypeScript → `tsconfig.json` + `tsc --noEmit`; no UI framework → `package.json` has no framework dependency;
  Vitest → `vitest` + `src/time.test.ts`; `@fontsource` faces → both packages in `dependencies`; `localStorage`,
  Web Audio (`new AudioContext`), `Date.now()`/`Intl` → `src/main.ts`/`src/time.ts`; Vercel static hosting →
  `vercel.json`; Node/npm and port 5188 → `package.json` scripts. Clock times, the port and version numbers are
  not number claims.
- **PASS — line 34, probe on the live URL.** `PROBE OK (0 warnings)`: desktop / laptop / mobile all
  `consoleErrors: []`, `badRequests: []`, `overflowX: false`, `small14Share: 0` (`small12Share: 0`,
  `lowContrastShare: 0`, `smallTargets: 0`, `unnamedInteractive: 0`; load 2.15-2.18 s).
  `evidence/eval/sprint-01-r1/latest.json`.
- **PASS — line 35, six states at 390x760.** Runway, form, cue, now, passed, switched: `scrollWidth ==
  clientWidth` on document and card, primary bottom 549 / 713 / 538 / 501 / 425 / 501 (all < 760), no control
  under 44x44, no text under 4.5:1, no font under 14 px. `l35-390-*.json`, `shots/l35-390-cue.png`.
- **PASS — line 36, the preview round trip.** Two clicks: "Preview the 10-minute cue" → "Standup is in 10
  minutes.", "This is a preview.", one instruction, one primary "Back to the runway"; "Back to the runway" →
  badge "Example", figure "12 min", focus back on the preview button. Measured 604 ms end to end.
  `l36-preview.json`.
- **PASS — line 37, the cue at 14:20.** Saved event seeded before load, `?at=2026-12-07T14:19:58`, sampled every
  250 ms: state becomes `cue` at test-clock 14:20:00.03 (= +250 ms sample, inside ±2 s), sentence "Project Sync
  is in 10 minutes.", the polite region records exactly one mutation (at 14:20:00.04) and none before, one
  navigation only (no reload), no negative figure. `l37-timed.json`, `shots/l37-cue-at-1420.png`.
- **PASS — line 38, the two errors.** Empty name: "Give your event a name.", focus in `#event-name-input`,
  `aria-invalid="true"`, nothing stored. `08:55` at `?at=2026-12-07T09:00:00`: "08:55 has already passed today.",
  focus in `#event-time-input`, `aria-describedby="time-error time-hint"`, `aria-invalid="true"`, nothing stored,
  primary "Use tomorrow". `l38-errors.json`.
- **PASS — line 39, network, storage key and chime.** The whole flow logged 12 requests across its two loads
  (page, one JS, one CSS, three woff2 fonts, twice), all on `https://hack4service-neurohack.vercel.app`
  (0 third-party). One persisted key, `time-runway/event-v1`. Chime
  off: 0 AudioContexts and 0 `start()` calls through landing, preview, form, runway and the fired cue. Chime on:
  exactly 1 AudioContext, exactly 2 `start()` calls spanning 0.5 s (< 1.5 s), `#app[data-chime-count]` = "1", 0
  starts while the preview was shown, and the switch plus the stored `chime: true` survive a reload.
  `l39a-network.json`, `l39b-chime.json`.
- **PASS — line 40, snooze → reload → second cue.** Cue at 14:20:05, "5 more minutes": runway returns with flag
  "5 min", stored `leadMinutes: 5`, figure still 10 min. Reload at `?at=2026-12-07T14:24:50`: the cue appears at
  test-clock 14:25:00.03 (+250 ms) reading "Project Sync is in 5 minutes.", zero live-region mutations in the 10 s
  before it and one at it. `l40-snooze.json`, `shots/l40-second-cue.png`.
- **PASS — line 41, forget and the silence after the acknowledgement.** "Forget this event" → "Yes, forget"
  (with "Keep" beside it) → runway with badge "Example", "12 min", `localStorage[time-runway/event-v1]` null, no
  key left at all, focus on "Use my own event". After "I've switched": `data-state` "switched", exactly one
  `[data-variant="primary"]` reading "Set the next event", 0 live-region mutations over the next 60 s, state
  unchanged. `l41-forget.json`, `l41b-switched-quiet.json`, `shots/l41b-switched-60s.png`.
- **PASS — line 42, deploy identity.** Deploy commit `973060414b8ee54f8ef72a5e9d09d3d55d539ff8`. Live
  `index-BpTg-YnR.js` sha256 `c496fb95…c265`, `index-DgTfm_Lj.css` sha256 `891d4f20…de36`; clean
  `git archive HEAD` build produces the same two names with the same two hashes. `deploy-identity.json`.
- **PASS — line 43 (C18, background tab). Accepted from `evidence/slice/c18-headed.json` + `.png`, not re-run by
  me.** What the file shows, checked entry by entry (`c18-verification.json`): a `hidden: true` entry at
  `11:54:45.042Z`; the tab returned at `11:56:20.094Z`, i.e. `hidden_seconds: 95.1` ≥ 90 s; the 14:20:00 lead
  instant falls inside that interval and the only `data-state` change in the whole run is to `cue` at
  `11:55:02.592Z`, i.e. the cue was produced **while hidden**, so no reload happened (the page's `window.__c18`
  arrays were still there after reattaching); both `visibilitychange-raf` entries read `state: "cue"` with
  sentence "C18 Check is in 9 minutes." against `expectedMinutes: 9`, so the first frame after the return agrees
  with `Math.ceil((event - now)/60000)` exactly; 23 samples at 50 ms from `11:56:20.147Z` to `11:56:21.247Z` all
  have `cueMinutes === expectedMinutes`; screenshot shows the sand cue with "C18 Check is in 9 minutes.". Two
  caveats I checked rather than assumed: (a) the two `visibilitychange-raf` entries carry `t` = the time the frame
  was *requested*, not the time it ran (`/tmp/opencode/c18-headed.mjs` line 63), so the entry labelled
  `11:54:45.042Z` was filled in on the return — both entries agree, so the graded claim is untouched; (b) no
  sample exists exactly at the lead instant, because a hidden tab is throttled — the cue's arrival while hidden is
  evidenced by the state change at `11:55:02.592Z`. I did not attach a DevTools session to a hidden tab and did
  not re-run the two-tab switch myself; the acceptance rests on the JSON, the producing script and the
  screenshot.
- **PASS — edge case 1, hostile names at 390x760.** 120 "W" and `<script>alert(1)</script>`: saved, rendered as
  literal text, no injected script node, no dialog, one line, `title` carries the full string,
  `scrollWidth == clientWidth` on document and card. `e1-120-w.json`, `e1-script.json`, `shots/e1-script.png`.
- **PASS — edge case 2, reduced motion.** `prefers-reduced-motion: reduce`: transition-duration 0 s on the band
  fill, the lead flag and the card, and the cue still fires 251 ms after 14:20:00. `e2-reduced.json`.
- **PASS — edge case 3, hint and errors at 390x760.** Name error and past-time error in turn: hint never overlaps
  the message (hint 410-448, error 454-475), both 4.5:1 or better (error 6.53:1), primary/Cancel row at 693-741,
  inside 760. `l28-30-form-390x760.json`, `l38-errors.json`.

## Stranger test

I am not a clean stranger — I had read the code before opening the page — so this is a strict reading of the
rendered screen plus a logged walk, and I have not claimed clarity 5 on it. First screen at 1366x625
(`shots/stranger-1366x625-01-landing.png`), read as it renders: *"A page that tells you how long until your next
event, with a sample meeting on a timeline and a button that shows you the warning you'd get ten minutes before."*
That matches the pitch. Notes on the screen that did the work: the heading "See how long until your next event.", the
event line "Standup · 14:02" with the "Example" badge, the big "12 min" with "left until Standup", the band with
"Now" and the sand "10 min" flag, one filled button "Preview the 10-minute cue", one quiet link "Use my own
event", and the sentence "This is a sample. Your own event stays in this browser."

Task from `design/ux-contract.md` 68 ("a project sync at 14:30 today and a warning ten minutes before it"),
run with `?at=2026-12-07T13:50:00` so 14:30 is ahead of the clock:

- 1366x625, mouse: 0.3 s load → 5 s look → 5.7 s clicked the primary (preview) and read "Standup is in 10
  minutes." / "This is a preview." → 5.9 s back on the runway → 6.1 s "Use my own event" opened the form with
  the name field focused → 6.2 s read the form (all fields, chips and both switches between 236 and 571 px) →
  typed "Project sync", 14:30 (10 min is already selected) → 6.7 s runway "Your event", 40 min → 7.2 s cue
  "Project sync is in 10 minutes." with "I've switched". **0 wrong clicks, 0 pauses over 5 s, no word I could not
  read.**
- 390x760, keyboard only: Tab → "Preview the 10-minute cue", Tab → "Use my own event", Enter → form focused on the
  name field, type the name, Tab (lands on the time field), type 14:30, Tab to "Start the runway", Enter → runway
  at 5.9 s, cue at 6.5 s. **0 wrong clicks, 0 hesitations.** `stranger.json`, `shots/stranger-390x760-05-runway.png`.

Honest limit: the "warning arrives" moment was reached by reloading the same saved event with the documented
`?at=14:20:05` rather than by waiting twelve minutes; the arrival timing itself is measured independently in line 37
(+250 ms, one announcement), and the setup half of the task (2 clicks + typing to a running runway) took 7 s. The
`?at=` parameter leaves no trace in the
page (`stranger.json` → `clockLeak: {body: false, html: false}`).

## Design review

Read against `design/direction.md` and compared side by side with `taste/mine/kiro-site.png`,
`taste/mine/chatgpt-web.png` and `taste/mine/kiro-docs.png` at the same viewports.

What is distinctive and right: the runway band is a real signature element — a full-width strip with faint minute
ticks, a "Now" pill, a dashed lead line and a sand flag that only appears before the cue; the sand get-ready card
with `#8A5510` ink and the scheduled time as a 52 px mono figure is the one warm surface in the product and reads
instantly as a different state; the moment cards (Now, Passed, Switched) pair the sentence with the clock as a
large figure and a small "was scheduled" / "next Monday" label, which is exactly the "one interval, one sentence,
one button" idea in the direction. Tokens are followed: stone ground, white card, one teal accent, amber reserved
for the cue, Atkinson Hyperlegible Next + Mono, nothing in uppercase, nothing below 14 px.

Where it looks less finished than the references, in one paragraph: the display heading is 34 px where kiro.dev
runs a ~72 px headline over a tinted panel, so at 1366x625 the page reads as a well-made utility card rather than
a product statement, and the whole composition leaves a large dead right margin because the 816 px card sits in a
1366 px viewport with nothing to its right. Inside the card, the runway is a long, flat, pale strip with dashed
vertical ticks that look like a ruler; kiro and ChatGPT solve the same "one object" problem with a single
high-contrast element and much softer depth, whereas here the band plus the floating flag plus the "Now" pill
read as a diagram. The form is the weakest screen: two plain outlined fields, three generic pill chips and two
bare 20 px squares make it look like a settings panel rather than the crafted control set the rest of the page
implies, and the empty right half under the hint on desktop is unresolved.

Three most generic / hand-made things I see: (1) the three lead chips are default pill buttons with no visual link
to the lead flag they set; (2) the two switches are bare outline squares (the tick is only visible when on), the
most "unstyled control" moment on the page; (3) the block of quiet grey text under the card — the prior-art
paragraph followed by a separate footer line that repeats "no account, nothing leaves this browser" — reads as
filler rather than a designed closing element.

Design 3, not 4: coherent and faithful to the direction, visibly less finished than the human's references.
Nothing is model-drawn illustration, and the primary action is well above the fold at 1366x625 (button 466-514 of
625; 501-549 of 760 at 390x760).

## Truth review

- Everything on screen is computed from the device clock (offset only when `?at=` is present, which leaves no
  trace in the DOM or text). The bundled Example is labelled "Example" with "This is a sample. Your own event
  stays in this browser." and never becomes a meeting.
- No fake telemetry, no status line, no score, no AI claim. No third-party request in the whole flow (12 requests
  over two loads, one origin). One localStorage key.
- `README.md` and `project/claims.md` are honest: the background-tab paragraph matches the accepted C18 evidence,
  including the headless limitation; prior art is credited by name with no first claim; the native-time-field
  locale sentence matches the field's actual behaviour (the field is native and follows en-US here, while every
  figure the page draws is 24-hour).
- One small over-generosity, not enough to move the score: the README's "the card was already the cue with the
  correct sentence" on the first frame is true of the first animation frame (9 minutes); the synchronous
  `visibilitychange` snapshot still carried the previous minute's "10 minutes" for one frame. Within the
  contract's ±1 minute tolerance and refreshed on the next frame.
- The locale sentence in the README and the on-field hint is accurate for this browser (`navigator.language`
  en-US, the field is a native `input[type=time]` and Chromium draws its own 12-hour placeholder); nothing on the
  page prints AM/PM itself.
- Truth 4, not 5: some public statements have no ledger row of their own (the "50 ms" sampling figure, "works
  without a network after load"), even though `audit_claims.py` passes.

## Measurements

Probe (`evidence/eval/sprint-01-r1/latest.json`): desktop 1440x900, laptop 1366x625, mobile 390x844 —
`consoleErrors: []`, `badRequests: []`, `overflowX: false`, `small12Share: 0`, `small14Share: 0`,
`lowContrastShare: 0`, `smallTargets: 0`, `unnamedInteractive: 0`, 2 controls, both inside the fold, 0 probe
findings. Load 2.15-2.18 s from Vercel.

State geometry at 390x760 (primary top/bottom): runway 501-549, form 665-713, cue 490-538, now 453-501, passed
377-425, switched 453-501; document and card `scrollWidth == clientWidth` in all six. Contrast: hint 5.96:1,
error 6.53:1, switch border 5.96:1 unchecked / 6.36:1 checked, tick 5.17:1; zero text elements below 4.5:1 in
any audited state. 200% zoom emulation at 1366x625: no horizontal overflow (`edges.json` → `zoom200`).
Double-click on "Start the runway": one save, one key, no error. Browser Back leaves the single-page app entirely
(no history entries); nothing is lost because the event is in `localStorage` — a note, not a defect.

Not tested: the native time picker's visual opening (browser chrome, outside the page); a slow-network run
(the page is four static files and made no third-party request, but I did not throttle); a fresh human stranger
(see above); the headed two-tab background case in my own session (accepted from the builder's file); the full
slice-C22 Tab sweep and 60-press reachability (not re-run — sprint-01 changed no focus order except the switches,
which I tested).

## What to fix first

1. **Re-render the form when a switch changes** (or recompute the primary label and clear `aria-invalid` /
   `aria-describedby` together with the message) so a past-time form never says "Use tomorrow" while it will save
   the next weekday or stay marked invalid with no message. One `render()` on the switch `input` event covers both
   directions and is the only real product fix in this round.
2. **Drop the pinned `date` when the visitor edits the time** on the "Choose another time" / "Set the next event"
   path, so 20:00 entered on Friday night means today 20:00 rather than tomorrow.
3. **Tick the boxes**: `contracts/sprint-01.md` (all lines, this report is the evidence) and
   `contracts/slice.md` line 36 (C18) with the pointer to `evidence/slice/c18-headed.json`, then run gate 4.

## Evidence

- `evidence/eval/sprint-01-r1/latest.json` (probe, three viewports)
- `evidence/eval/sprint-01-r1/deploy-identity.json` (commit, live and clean-build asset names + sha256)
- `evidence/eval/sprint-01-r1/c18-verification.json` (entry-by-entry reading of the C18 file)
- `evidence/slice/c18-headed.json`, `evidence/slice/c18-headed.png` (builder's headed two-tab run)
- `evidence/eval/sprint-01-r1/dom-results.json`, `switch-results.json`, `timed-results.json`, `edges.json`,
  `stranger.json`
- `evidence/eval/sprint-01-r1/l25-switched-1366x625.json`, `l25-switched-390x760.json`, `l26-now.json`,
  `l26-passed-off.json`, `l26-passed-on.json`, `l27-switch-1366x625.json`, `l27-switch-390x760.json`,
  `l28-30-form-1366x625.json`, `l28-30-form-390x760.json`, `l35-390-*.json`, `l36-preview.json`,
  `l37-timed.json`, `l38-errors.json`, `l39a-network.json`, `l39b-chime.json`, `l40-snooze.json`,
  `l41-forget.json`, `l41b-switched-quiet.json`, `e2-reduced.json`, `e1-120-w.json`, `e1-script.json`,
  `l26e3-friday.json`, `l26e2-off->on-1366x625.json`, `l26e2-on->off-1366x625.json`
- Screenshots: `evidence/eval/sprint-01-r1/shots/` (landing and states at 1366x625 and 390x760, the switch crops,
  `stranger-*`, `l37-cue-at-1420.png`, `l40-second-cue.png`, `l41b-switched-60s.png`, `e1-script.png`,
  `x-choose-another.png`, `x-double-click.png`, `x-zoom200.png`)
- Scripts: `evaluation/scripts/s1-dom.mjs`, `s1-switch.mjs`, `s1-switch-shots.mjs`, `s1-timed.mjs`,
  `s1-stranger.mjs`, `s1-friday.mjs`, `s1-edges.mjs`
