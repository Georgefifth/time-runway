# Evaluation: sprint-01 round 3

- contract: sprint-01
- round: 3
- verdict: PASS
- scores: function=4 clarity=4 design=3 originality=3 craft=4 truth=4
- p0: 0
- p1: 0
- stranger_test: PASS
- product use: PASS
- builder_model: not recorded in the repo (commits authored `builder <builder@local>`; HEAD `fc0b368`)
- evaluator_model: fireworks/nexus

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

This round is a targeted re-test of the form-handling thread that failed round 2, on
`https://hack4service-neurohack.vercel.app` at commit `fc0b3687c0ea7a95c604a738054e1ac59570f0f9`. The live page names
`/assets/index-CXzgXTt2.js` (sha256 `0e3c6976…7b6f`) and `/assets/index-DgTfm_Lj.css` (sha256 `891d4f20…de36`); I
built `git archive HEAD` with `npm ci && npm run build` in `/tmp/opencode/s1-r3` and both names and both hashes are
identical to the fetched live files (`evidence/eval/sprint-01-r3/deploy-identity.json`), so everything below was
measured on the committed code. All results are from my own Playwright scripts
(`evaluation/scripts/s1-r3-fixes.mjs`, `s1-r3-stranger.mjs`).

Between the round-1 build (`9730604`) and this one, `src/main.ts` is the only source file that changed
(`git diff --stat 9730604 fc0b368 -- src` → `src/main.ts | 24 +++-`), and inside it only the form `input` handler
(22 added lines). Round 1's PASS on the other 17 contract lines therefore stands for unchanged code; this round
re-exercised every form state, both error states, the fold at both viewports and the save path on the new build.

**Result in one line: the round-2 P1 and P2 are both fixed and stay fixed at 1366x625 and 390x760 — typing
`Project sync` after the empty-name error now yields exactly `Project sync` with the caret at 12 and clean aria,
`Ctrl+A` + `0915` after the past-time error leaves `09:15` and saves 09:15, the repeat toggle still resets the
primary to "Start the runway"/`submit` and re-submitting names "Use the next weekday", the Friday "Choose another
time" path still saves today 20:00, and the happy path saves and runs. Sixteen of sixteen targeted checks pass, no
console error or dialog appeared, and the stranger task and the representative product-use case complete on this
build. Verdict PASS.**

## Defects

None found in this round. The two round-2 findings are closed (evidence below), and I re-checked the neighbouring
states the in-place change touches without finding a new one.

## Checks

All at 1366x625 and again at 390x760 unless stated.

1. **PASS — round-2 P1, name typed after the empty-name error.** `?at=2026-12-07T09:00:00` → "Use my own event" →
   "Start the runway" with the name empty ("Give your event a name.", focus in the name field) → click the field and
   type `Project sync` one character at a time. Value after each keystroke:
   `P|Pr|Pro|Proj|Proje|Projec|Project|Project |Project s|Project sy|Project syn|Project sync`, final value
   **`Project sync`**, **caret 12**, `#name-error` gone, `aria-invalid` removed, `aria-describedby` removed from
   the name field, time field back to `time-hint`, primary `submit`. Filling 09:15 and pressing "Start the runway"
   stores and shows `Project sync · 09:15` ("15 min"). `1a-1366x625.json`, `1a-390x760.json`,
   `shots/1a-1366x625-typed-name.png`.
2. **PASS — round-2 P1, name typed after the past-time error.** Name "Project Sync", time `08:55`, submit → past
   error; click the name field, `Ctrl+A`, type `Standup room 4`. Value traces correctly (`S|St|…|Standup room 4`),
   final value `Standup room 4`, caret 14, time error gone, `aria-invalid` removed, `aria-describedby` `time-hint`,
   primary "Start the runway"/`submit`. Pressing it re-shows the past-time error (the time is unchanged and still
   past) with the typed name preserved, and "Use tomorrow" then saves `Standup room 4 · Tomorrow · 08:55` with
   `stored.name === "Standup room 4"`. `1b-1366x625.json`, `1b-390x760.json`, `shots/1b-390x760-typed-name.png`.
3. **PASS — round-2 P2, keyboard edit of the time.** `08:55` → past error → click the time field, `Ctrl+A`, type
   `0915`: the field reads **`09:15`**, the error clears, `aria-invalid` removed, `aria-describedby` `time-hint`,
   primary "Start the runway"/`submit`; submitting saves `time: "09:15"` with no `date` and shows
   `Project Sync · 09:15`. Typing `1015` without select-all leaves `10:15` and saves `10:15` — the field and the
   stored value agree. `2a-*.json`, `2b-*.json`, `shots/2-390x760-time-0915.png`.
4. **PASS — round-1 P2, repeat toggle during the past-time error.** Error with primary "Use tomorrow" → tick
   "Repeat on weekdays": message gone, no `aria-invalid`, `aria-describedby="time-hint"`, primary
   **"Start the runway"** / `data-action="submit"`, switch checked, name and time preserved. Re-submitting shows
   "08:55 has already passed today." with primary **"Use the next weekday"**; pressing it saves
   `time: 08:55, repeatWeekdays: true, date: 2026-12-08` and the runway reads
   `Project Sync · Tomorrow · 08:55` ("23 h 55 min"). Rows stay in the fold (523-571 / 551-599 at 1366x625,
   665-713 / 693-744 at 390x760). `3a-*.json`, `shots/3a-1366x625-after-toggle.png`.
5. **PASS — round-1 P2, pinned day.** Friday `?at=2026-12-11T19:10:00`, saved 18:00 → Passed. "Choose another time"
   pre-fills 18:00; changing it to `20:00` saves `time: 20:00` with **no `date`** and the runway reads
   `Project Sync · 20:00` ("50 min"). Submitting the untouched pre-fill still keeps the pinned day
   (`Project Sync · Tomorrow · 18:00`, `date: 2026-12-12`). `3b-*.json`, `3c-*.json`, `shots/3b-390x760-today-2000.png`.
6. **PASS — happy path.** Clean profile → "Use my own event" → `Project sync` + `09:15` → "Start the runway": runway
   "Your event", `Project sync · 09:15`, "15 min", led flag "10 min", "Saved in this browser only. Forget this
   event", stored `{name, time: "09:15", leadMinutes: 10}`; 360-389 ms from the first click.
   `4-1366x625.json`, `4-390x760.json`.
7. **PASS — the third error variant is unharmed.** Name filled, time empty → "Choose the time it starts." with
   `aria-invalid` on the time field, `aria-describedby="time-error time-hint"`, primary "Start the runway"/`submit`;
   the in-place path leaves the name field's aria untouched and the hint present.
   `probe-empty-time-error.json`.
8. **PASS — stranger task and product use on this build.** Task from `design/ux-contract.md` 68, `?at=13:50` so
   14:30 is ahead. 1366x625 with a mouse: 0.3 s load → 5 s look → preview → back → form → typed `Project sync`
   14:30 → runway "Your event / 40 min" at 6.6 s → warning `Project sync is in 10 minutes.` at 7.0 s → "I've
   switched" → "Nice. You can close this tab." 0 wrong clicks, 0 pauses over 5 s. 390x760 keyboard only: Tab →
   "Preview the 10-minute cue", Tab → "Use my own event", Enter (form, name focused), type the name, Tab → time
   field, type 14:30, six Tabs through the three chips and two switches to "Start the runway", Enter → runway at
   5.9 s, cue at 6.3 s. 0 wrong clicks, 0 hesitations. The `?at=` clock leaves no trace in the page
   (`clockLeak: {body:false, html:false}`). `stranger-product-use.json`, `stranger-390-keyboard.json`,
   `shots/stranger-1366x625-05-cue.png`, `shots/stranger-390x760-keyboard-runway.png`.
9. **Product use (representative case).** The same run is the spec's case: an event named "Project Sync" at 14:30
   with a 10-minute lead, set through the UI, produces the sand cue at the lead instant with "Project Sync is in 10
   minutes." and one filled action, then the acknowledgement — the promised payoff of a cue inside the same tab with
   no second device, no account and no permission prompt. What this does **not** show: adoption by a time-blind
   adult (no such test has been run) and the cue arriving without the documented test-clock reload (the live tick
   timing was measured in round 1: +250 ms, one announcement).

## Stranger test

Recorded above (item 8). The 5-second reading of the first screen is unchanged from round 1: *"A page that tells
you how long until your next event, with a sample meeting on a timeline and a button that shows you the warning
you'd get ten minutes before."* — it matches the pitch, the heading, the "Example" badge, "12 min | left until
Standup", the band with "Now" and the "10 min" flag, one filled button and one quiet link. I am not a clean
stranger (I have read the code), so this is a strict reading of the rendered screen plus a logged walk, not a fresh
human's, and clarity is 4 rather than 5.

## What I did not test this round

- The other sprint-01 lines (one clock per card, the drawn switch geometry, the time hint, the preview round trip,
  the 14:20 cue timing, the snooze/reload pair, the forget confirmation, the 60 s live-region silence, the network /
  storage-key / chime spies, the deploy identity, the reduced-motion and hostile-name edge cases) were verified in
  round 1 on `9730604`. They are unaffected by the two-line-scope change and I did not re-run them; the probe,
  `audit_claims.py` and the build were not re-run either.
- Bare-digit entry into an empty native time field (`0915` with no colon) could not be driven with synthetic key
  events — a blank `input[type=time]` on a page with no app behaves the same — so it is not graded here.
- The native time picker's visual opening (browser chrome).

## What to fix first

1. **Nothing in the app.** The remaining action is bookkeeping: tick `contracts/sprint-01.md` (all lines; rounds 1
   and 3 are the evidence) and `contracts/slice.md` line 36 (C18) with the pointer to
   `evidence/slice/c18-headed.json`, then run `python3 scripts/gate.py 4`.
2. When the README or `project/claims.md` is next touched, keep the background-tab sentence in step with
   `evidence/slice/c18-headed.json`; nothing else in the public copy needs changing.

## Evidence

- `evidence/eval/sprint-01-r3/deploy-identity.json` (commit, live and clean-build asset names and sha256)
- `evidence/eval/sprint-01-r3/results.json` (16/16 targeted checks at both viewports)
- `evidence/eval/sprint-01-r3/1a-1366x625.json`, `1a-390x760.json`, `1b-1366x625.json`, `1b-390x760.json`
- `evidence/eval/sprint-01-r3/2a-1366x625.json`, `2a-390x760.json`, `2b-1366x625.json`, `2b-390x760.json`
- `evidence/eval/sprint-01-r3/3a-*.json`, `3b-*.json`, `3c-*.json`, `4-*.json`, `probe-empty-time-error.json`
- `evidence/eval/sprint-01-r3/stranger-product-use.json`, `stranger-390-keyboard.json`
- Screenshots: `evidence/eval/sprint-01-r3/shots/` (`1a-*`, `1b-*`, `2-*`, `3a-*`, `3b-*`, `4-*`,
  `stranger-1366x625-0{1..6}-*.png`, `stranger-390x760-0{2,5,6}-*.png`, `stranger-390x760-keyboard-runway.png`)
- Scripts: `evaluation/scripts/s1-r3-fixes.mjs`, `evaluation/scripts/s1-r3-stranger.mjs`
