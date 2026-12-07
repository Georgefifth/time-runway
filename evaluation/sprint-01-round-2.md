# Evaluation: sprint-01 round 2

- contract: sprint-01
- round: 2
- verdict: FAIL
- scores: function=3 clarity=4 design=3 originality=3 craft=4 truth=4
- p0: 0
- p1: 1
- stranger_test: not re-run this round (round 1 PASS on the previous build, evaluation/sprint-01-round-1.md)
- product use: not re-run this round (round 1 PASS; the deploy diff touches only the form input handler)
- builder_model: not recorded in the repo (commits authored `builder <builder@local>`; HEAD `f8ddf78`)
- evaluator_model: fireworks/nexus

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.
This round is a targeted re-test of the two P2 findings from round 1, not a full re-evaluation; the scores for
clarity, design, originality, craft and truth are carried over unchanged and no new evidence bears on them.

This round ran against `https://hack4service-neurohack.vercel.app` at commit `f8ddf78b0a49f0214e4306cfc3da217021b7dd01`
(live `index-BTPFcES0.js` sha256 `125c501d…c202`, `index-DgTfm_Lj.css` sha256 `891d4f20…de36`; a clean
`git archive HEAD` + `npm ci` + `npm run build` produces the same two names and hashes —
`evidence/eval/sprint-01-r2/deploy-identity.json`). Every result below is from my own Playwright scripts
(`evaluation/scripts/s1-r2-fixes.mjs`, `s1-r2-typing.mjs`), and where a defect is called a regression I ran the
same steps against the round-1 build (`9730604`, `index-BpTg-YnR.js`) served locally as a control.

**Result in one line: both P2 fixes behave as promised — the past-time form now drops the message, `aria-invalid`,
`aria-describedby` and the stale label together, and an edited time now resolves from now instead of the pinned
day — but the fix to #1 re-renders the form on the first keystroke after any error, which resets the caret in the
name field: a visitor who presses "Start the runway" with no name, sees "Give your event a name.", and then types
their event name gets a scrambled name saved ("Project sync" → "roject syncP", at both viewports, while the round-1
build types it correctly). That is a first-time-user trap in the exact path the fix was meant to repair, so the
verdict is FAIL with p1=1.**

## Defects first

1. **P1 — typing a name after any form error scrambles the name, and the scrambled name is saved.** Steps
   (`?at=2026-12-07T09:00:00`, 1366x625 and 390x760): "Use my own event" → press "Start the runway" with the name
   empty → "Give your event a name." appears with focus in the name field → click the field and type
   `Project sync` one character at a time. Observed value after each keystroke: `P`, `rP`, `roP`, `rojP`, `rojeP`,
   `rojecP`, `rojectP`, `roject P`, … `roject syncP`; selection caret after the first keystroke is 0, so the
   remaining characters are inserted in front of the first one. Filling the time and pressing "Start the runway"
   saves the name "roject syncP" (`localStorage["time-runway/event-v1"].name`, runway event line
   "roject syncP · 09:15"). The same happens with the name field when the *past-time* error is showing
   (`Standup room 4` → `tandup room 4S`). Control: the round-1 build (`index-BpTg-YnR.js`, served locally) types
   both cases correctly (`Project sync`, `Standup room 4`, caret at the end). Cause: the new `input` handler calls
   `render(...)`, which replaces the focused `input` in the DOM and then calls `focus()`; in Chromium a text input
   populated from the `value` attribute and focused that way has its caret at position 0. Evidence:
   `evidence/eval/sprint-01-r2/probe-name-typing.json`,
   `evidence/eval/sprint-01-r2/probe-cross-error-typing.json`,
   `evidence/eval/sprint-01-r2/name-typing-after-time-error-before-after.json`,
   `evidence/eval/sprint-01-r2/shots/typing-name-after-error.png`, `evidence/eval/sprint-01-r2/r3-390x760.json`.
2. **P2 — keyboard entry of a new time after the past-time error is mangled, and the visible field can disagree
   with the app.** `?at=2026-12-07T09:00:00`, name "Project Sync", time `08:55`, submit → past-time error, then
   click the time field, `Ctrl+A`, type `0915`: after typing, the field is **empty** and the error is gone; pressing
   "Start the runway" reports "00:55 has already passed today." and the field then shows `00:55`. Typing `1015`
   without `Ctrl+A` leaves `01:55` (wanted `10:15`). Same cause: the first `input` event re-renders the control in
   the middle of a segmented edit. Control: the round-1 build typed `09:15` correctly (it had the stale
   "Use tomorrow" action instead — the round-1 P2). The arrow-key path is unaffected (`ArrowUp` gives `09:55` and
   saves "09:55"). Evidence: `evidence/eval/sprint-01-r2/probe-time-click-selectall-type.json`,
   `probe-time-click-type.json`, `probe-time-arrow-up.json`, `typing-before-after.json`. Not a P1 because the
   mangled time is visible in the field and the error names it, but a keyboard-only visitor on this page will meet
   it.
3. **No other defect.** No console error, no failed request, no dialog and no horizontal scroll in any run; the
   fresh form, the chips, the fold and the two fixed behaviours are unchanged.

The two P2s from round 1 are closed by this round's evidence (see "What held" below); falsified candidate: I first
suspected that typing into an *empty* time field after the name error was also broken (`1130` left the field
empty). It behaves identically on the round-1 build, so it is not a regression of this fix and I am not filing it.

## What held (the two P2 fixes)

Both viewports, `results.json` → 18 of 20 checks passed; the 2 failures are the P1 above.

- **Fix 1 holds.** Past-time state: message "08:55 has already passed today.", primary "Use tomorrow"
  (`data-action="use-tomorrow"`), `aria-describedby="time-error time-hint"`, `aria-invalid="true"`. Toggle
  "Repeat on weekdays": message gone, `aria-describedby` back to `time-hint`, `aria-invalid` removed, one hint
  present, primary "Start the runway" (`data-action="submit"`), switch checked, name and time preserved, focus on
  the switch. Re-submitting the still-past time: "08:55 has already passed today." with primary
  **"Use the next weekday"**. Pressing it saves `time: 08:55, repeatWeekdays: true, date: 2026-12-08` and the
  runway reads "Project Sync · Tomorrow · 08:55" / "23 h 55 min". Reverse direction (repeat on first → error →
  uncheck) behaves symmetrically: error gone, primary "Start the runway", re-submit → "Use tomorrow". Rows stay in
  the fold (523-571 and 551-599 at 1366x625; 665-713 and 693-744 at 390x760).
  `s1-1366x625.json`, `s1-390x760.json`, `s1r-1366x625.json`, `s1r-390x760.json`.
- **Fix 2 holds.** Friday `?at=2026-12-11T19:10:00`, saved 18:00 → Passed card. "Choose another time" pre-fills
  18:00; changing it to `20:00` and pressing "Start the runway" saves `time: 20:00` with **no `date` field** and
  the runway reads "Project Sync · 20:00" / "50 min" (today, not Saturday) at both viewports. The pinned day is
  still honoured when the time is *not* edited (submit straight from the pre-filled form → "Tomorrow · 18:00",
  `date: 2026-12-12`), and the same holds for "Set the next event" from the Now screen (edit 14:30 → 16:00 saves
  today 16:00 / "1 h 20 min").
  `s2-1366x625.json`, `s2-390x760.json`, `s2b-*.json`, `s2c-*.json`.

## Regression checks requested

- **FAIL — normal empty-name error, then continue typing.** The message, `aria-invalid`, `aria-describedby` and
  focus are all correct at the moment the error appears, and the field clears its error on the first keystroke,
  but the typed name is scrambled and saved (P1 above). Same at 390x760.
  `r3-1366x625.json`, `r3-390x760.json`.
- **PASS — normal past-time error.** Message, focus, both described-by ids, `aria-invalid`, nothing saved, and
  "Use tomorrow" / "Use the next weekday" by repeat state; the hint and the message do not overlap.
- **PASS — the error-clear itself.** After the toggle the form is back to a clean "Start the runway" with the
  values preserved (`name: "Project Sync"`, `time: "08:55"`), and no key is written until a save happens.

## Stranger test

Not re-run this round: the rounds are held to one verification per fix and the stranger walk was recorded in round
1 (`evaluation/sprint-01-round-1.md`, PASS, 0 hesitations at 1366x625 and 390x760). It should be re-run on the fixed
build, because the P1 above is inside the form path a stranger visits — the round-1 walk typed the name before any
error and therefore never met it.

## What to fix first

1. **Keep the caret and the segmented edit when the error leaves.** Do not replace the focused control. The smallest
   correct change is to update the existing nodes in place: remove `#time-error` / `#name-error`, remove
   `aria-invalid`, set `aria-describedby` to `time-hint` (time field) or remove it (name field), and swap the
   primary's label and `data-action` — without re-rendering the form. If a re-render is kept, restore the caret with
   `setSelectionRange(len, len)` on the name field and re-focus the same segment on the time field after
   `render()`, and test the typing path at both viewports.
2. **Re-check the same path for the time field** (defect 2) with the same rule; `09:15` typed after the past-time
   error must stay `09:15`.
3. **Then tick the boxes**: `contracts/sprint-01.md` and `contracts/slice.md` line 36 (C18) with the pointer to
   `evidence/slice/c18-headed.json`, and request a round-3 re-test of the two typing paths plus the two fixes.

## Evidence

- `evidence/eval/sprint-01-r2/results.json` (20 checks, 18 passed, both viewports)
- `evidence/eval/sprint-01-r2/deploy-identity.json` (commit, live and clean-build hashes, control build)
- `evidence/eval/sprint-01-r2/s1-1366x625.json`, `s1-390x760.json`, `s1r-1366x625.json`, `s1r-390x760.json`
- `evidence/eval/sprint-01-r2/s2-1366x625.json`, `s2-390x760.json`, `s2b-1366x625.json`, `s2c-1366x625.json`
- `evidence/eval/sprint-01-r2/r3-1366x625.json`, `r3-390x760.json` (empty-name regression, both fail)
- `evidence/eval/sprint-01-r2/probe-name-typing.json`, `probe-cross-error-typing.json`,
  `name-typing-after-time-error-before-after.json`, `typing-before-after.json`, `probe-time-click-selectall-type.json`,
  `probe-time-click-type.json`, `probe-time-arrow-up.json`, `probe-typing.json`
- Screenshots: `evidence/eval/sprint-01-r2/shots/` (`s1-*-a-past-error.png`, `s1-*-b-after-toggle.png`,
  `s1-*-c-resubmit.png`, `s1r-*-after-uncheck.png`, `s2-*-today-2000.png`, `r3-*-after-empty-name.png`,
  `typing-name-after-error.png`, `typing-time-after-name-error.png`)
- Scripts: `evaluation/scripts/s1-r2-fixes.mjs`, `evaluation/scripts/s1-r2-typing.mjs`
