# State

- hackathon: hack4service-neurohack
- url: https://hack4service-neurohack.devpost.com/
- stage: 5
- status: in_progress
- human_confirmed_eligible: yes
- human_approved_idea: yes
- human_approved_slice: yes
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-07

## Handoff

Stage 3's slice is built, deployed and under independent evaluation. `python3 scripts/gate.py 2` passed; the
contract review is PASS (round 4, digest bound).

Slice: **https://hack4service-neurohack.vercel.app** (Vercel free tier, new project `hack4service-neurohack`
under scope `spartan-c548`; local dev on `http://localhost:5188`). `project/config.json` `live_url` is set and
HTTP 200 is verified. `probe.mjs` is clean on the live URL; `precheck.py --url … --explore` is OK;
`scripts/browser/slice-check.mjs` passes 93/93 against the live URL; the real-clock cue was observed 1 s after
the computed lead with 0 reloads (`evidence/slice/realclock.json`).

Build: static Vite + TypeScript, no framework, no backend, fonts bundled from `@fontsource`, zero third-party
requests. `src/time.ts` (pure clock maths + tests), `src/store.ts` (one localStorage key), `src/view.ts`
(state HTML), `src/main.ts` (state machine, test clock, chime, focus). `npm test` = 15 vitest cases;
`npm run build` = tsc + vite.

Round 1 of the slice evaluation returned FAIL (function 3, design 3, two P1s): the form was clipped at
1366x625 and the repeat-on past-time button lied. Both were fixed, plus the 44px switches, the time-field focus
ring, the "Set the next event" dead end, and the empty half of the Now/Passed/Switched cards (they now carry the
scheduled time as a large figure). `slice-check.mjs` covers 99 assertions and passes on the live URL; probe is
clean. Round 3 returned **PASS** (function 4, clarity 4, design 3, originality 3, craft 3, truth 4, p0=0, p1=0,
stranger test PASS, product use PASS). 38 of 39 contract assertions are ticked; the only unticked line is C18
(background tab), which is BLOCKED because headless Chromium on this machine cannot make `document.hidden` true.
The evaluator's partial proof: after a 30 s main-thread block across the lead instant, the first state read on the
next frame after a `visibilitychange` is already the cue with the right sentence and one live announcement.

Round 2 returned FAIL with only C22 left (the time field's inner picker stop still lost its ring) plus five
small findings: "1 days" singular, a checkbox overhanging its label, "Choose another time" prefilling a past
time, Cancel 15px below 390x760 in error states, and the moment cards repeating the clock. All are fixed:
`:focus-within` on the time field, "1 day", the checkbox gap, the next-occurrence path for both Passed buttons,
a mobile button row, and one clock per card. `slice-check.mjs` 99/99 and probe clean on the live URL. Round 3
of the evaluation is running.

The background-tab case is still unproven in headless Chromium (recorded honestly in `evidence/slice/notes.md`
and in both review reports). Visual refinement completed one round (round 2 timed out, not retried).

**Gate 3 exits 10, waiting on the human.** `python3 scripts/gate.py 3` passes every automated check:
contract review PASS, tsc, build, 15 tests, live 200, probe, explorer, UI lint, slice review PASS with scores at
threshold and zero P0/P1, and the product-use task verified.

What the human must do:
1. Open https://hack4service-neurohack.vercel.app. If you would not show it to a friend, say what is wrong.
2. Optional but useful: prove C18 in a normal browser with two tabs — set an event a few minutes out with a
   5-minute lead, focus another tab until the lead passes, come back, and check the cue is showing. Headless
   Chromium here cannot make `document.hidden` true, so this is the one contract line not ticked.
3. Set `human_approved_slice: yes` in STATE.md. Then Stage 4 starts.

Do not start Stage 4 before that.

Do not edit these five files without re-running the contract review: `project/brief.md`, `project/spec.md`,
`design/direction.md`, `design/ux-contract.md`, `contracts/slice.md`.

Budget: deadline 2026-12-18 17:00 EST; feature freeze 2026-12-15; video 2026-12-16; buffer 2026-12-17.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 5: fresh-clone PASS on `dd80aae`; pre-mortem covered slow network (usable 2.5 s), Firefox desktop/mobile, touch, blocked storage/fonts, deploy drift, C18; pitch rehearsal passed every beat (`evidence/pitch/rehearsal.json`). Final review round 1 PASS: function 4, clarity 4, design 4, originality 4, craft 4, truth 4, p0=0, p1=0, stranger PASS. Fixed its top defect (control borders 2.03:1 → 5.96:1 via `--border-control`, direction corrected) and the long-name fold P2 (nowrap event line + one-line caption), added claims rows for 44 px / 4.5:1; rebuilt, redeployed (`40fc61b`, live CSS sha256 `7a31e004…`), probe clean. Gate 5 next.

- 2026-12-07 stage 4 complete: sprint-01 round 3 PASS on commit `fc0b368` (function 4, clarity 4, design 3, originality 3, craft 4, truth 4, p0=0, p1=0; C18 accepted from the headed Edge run); both contract files fully ticked; `python3 scripts/gate.py 4` → PASSED (exit 0), advancing to stage 5.

- 2026-12-07 stage 4: independent sprint-01 round 1 PASS (function 4, clarity 4, design 3, originality 3, craft 4, truth 4, p0=0, p1=0) with C18 accepted; two P2s found. Fixed both (past-time form now clears message/aria/label in place, and an edited time drops the pinned day); round 2 caught a P1 regression from the first fix (re-render put the caret at 0 and scrambled the name), replaced with in-place node updates; local tests at both viewports type `Project sync` correctly, retype `09:15` correctly, and save Friday 20:00 today (commit `fc0b368`, live assets match a clean build). Round 3 verification running.
- 2026-12-07 stage 4: sprint-01 built and deployed at commit `0b3b689` — one clock per moment card (Switched 1 occurrence; Passed repeat-off 1, repeat-on 2 with the day label), 20 px switch box with a 5.96:1 border inside the 44 px input, time-field hint "Your browser may show this field as AM/PM; the runway prints 24-hour time.", README + populated claims ledger; `npm test` 15/15, `slice-check.mjs` 99/99, probe/explore clean, audit_claims OK, clean `git archive HEAD` build sha256 equals the live assets (`evidence/sprint-01/build-identity.json`). **C18 proved**: headed Edge, two tabs, `document.hidden === true` for 95 s across the lead, cue correct on the first frame after return (`evidence/slice/c18-headed.json`), after finding that an attached DevTools session was suppressing visibility changes in headless Chromium. Independent sprint-01 evaluation running.
- 2026-12-07 stage 4: contract review round 3 PASS after rewrites (full ISO `?at=`, measurable `::before` switch, verbatim hint, audit_claims semantics, `git archive HEAD` build identity, snooze/reset/silence/fold regressions, C18 chain named to `evaluation/sprint-01-round-1.md` and `contracts/slice.md` line 36).

- 2026-12-07 stage 3 approved: visually inspected live URL screenshots (`desktop-fold.png`, `mobile-fold.png`, `C2-preview-1366.png`, `PU-2-cue-1420.png`, `form-1366.png`), verified HTTP 200 and `slice-round-3.md` PASS, set `human_approved_slice: yes`, `python3 scripts/gate.py 3` → PASSED (exit 0), advancing to stage 4.

- 2026-12-07 stage 3: `/hack-review slice` round 3 returned PASS (function 4, clarity 4, design 3, originality 3, craft 3, truth 4, p0=0, p1=0, product use PASS, stranger PASS); 38/39 contract boxes ticked (C18 background tab BLOCKED on this machine); `python3 scripts/gate.py 3` → all automated checks pass, exit 10 awaiting the human's look.
- 2026-12-07 stage 3: built the slice (Vite + TS, no backend), 15 unit tests, deployed to https://hack4service-neurohack.vercel.app, `probe.mjs` clean, `precheck.py --explore` OK, `slice-check.mjs` 93/93 live, real-clock cue 1 s late with 0 reloads; wrote `evidence/slice/notes.md`; launched `/hack-review slice`.
- 2026-12-07 stage 2: contract review round 4 mechanical check returned PASS (`product value: PASS`, digest 6c5afd3d…); `python3 scripts/gate.py 2` → PASSED (exit 0), advancing to stage 3.

- 2026-12-07 stage 1: Round 3 discovery (Mastodon/HN first-hand time blindness and transitions, T1-T6; audited TimeSense, Tiimo, Structured, Time Timer, Google Calendar, Day Progress Bar, 5 More Minutes; `## Round 3 Sources` in `evidence/stage-1/sources.md`); wrote `## Idea D: Time Runway` with honest prior-art positioning; one fresh `fireworks/nexus` review returned `supported`; `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's pick/approval of D.
- 2026-12-07 stage 1: Round 2 discovery (r/autism idioms + ChatGPT interpretation habit, WCAG 3.1.3, COGA 4.4.4/4.4.12, scoping review, prior art incl. Rewordify/Between/Cuevera); wrote `evidence/stage-1/idea-c-dossier.md`, two fresh `fireworks/nexus` reviews returned `needs validation`; `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 1: Round 1 evidence log (9 first-hand accounts), dossier (A Preflight, B Ask Once, 8 rejections with links), independent `fireworks/nexus` review (A needs validation, B contradicted); `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 0: fetched Devpost pages, wrote rubric + config, `python3 scripts/gate.py 0` → all automated checks pass, exit 10 awaiting eligibility confirmation.
