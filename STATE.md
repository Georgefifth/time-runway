# State

- hackathon: hack4service-neurohack
- url: https://hack4service-neurohack.devpost.com/
- stage: 3
- status: in_progress
- human_confirmed_eligible: yes
- human_approved_idea: yes
- human_approved_slice: no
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
clean. Round 2 returned FAIL with only C22 left (the time field's inner picker stop still lost its ring) plus five
small findings: "1 days" singular, a checkbox overhanging its label, "Choose another time" prefilling a past
time, Cancel 15px below 390x760 in error states, and the moment cards repeating the clock. All are fixed:
`:focus-within` on the time field, "1 day", the checkbox gap, the next-occurrence path for both Passed buttons,
a mobile button row, and one clock per card. `slice-check.mjs` 99/99 and probe clean on the live URL. Round 3
of the evaluation is running.

The background-tab case is still unproven in headless Chromium (recorded honestly in `evidence/slice/notes.md`
and in both review reports). Visual refinement completed one round (round 2 timed out, not retried).

Next: read the round-2 report, fix any remaining P0/P1 or sub-threshold score, re-review if needed (max 3
rounds), tick the contract boxes the report passes, run `python3 scripts/gate.py 3`, then stop and ask the human
to open the URL and set `human_approved_slice: yes`.

Do not edit these five files without re-running the contract review: `project/brief.md`, `project/spec.md`,
`design/direction.md`, `design/ux-contract.md`, `contracts/slice.md`.

Budget: deadline 2026-12-18 17:00 EST; feature freeze 2026-12-15; video 2026-12-16; buffer 2026-12-17.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 3: built the slice (Vite + TS, no backend), 15 unit tests, deployed to https://hack4service-neurohack.vercel.app, `probe.mjs` clean, `precheck.py --explore` OK, `slice-check.mjs` 93/93 live, real-clock cue 1 s late with 0 reloads; wrote `evidence/slice/notes.md`; launched `/hack-review slice`.
- 2026-12-07 stage 2: contract review round 4 mechanical check returned PASS (`product value: PASS`, digest 6c5afd3d…); `python3 scripts/gate.py 2` → PASSED (exit 0), advancing to stage 3.

- 2026-12-07 stage 1: Round 3 discovery (Mastodon/HN first-hand time blindness and transitions, T1-T6; audited TimeSense, Tiimo, Structured, Time Timer, Google Calendar, Day Progress Bar, 5 More Minutes; `## Round 3 Sources` in `evidence/stage-1/sources.md`); wrote `## Idea D: Time Runway` with honest prior-art positioning; one fresh `fireworks/nexus` review returned `supported`; `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's pick/approval of D.
- 2026-12-07 stage 1: Round 2 discovery (r/autism idioms + ChatGPT interpretation habit, WCAG 3.1.3, COGA 4.4.4/4.4.12, scoping review, prior art incl. Rewordify/Between/Cuevera); wrote `evidence/stage-1/idea-c-dossier.md`, two fresh `fireworks/nexus` reviews returned `needs validation`; `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 1: Round 1 evidence log (9 first-hand accounts), dossier (A Preflight, B Ask Once, 8 rejections with links), independent `fireworks/nexus` review (A needs validation, B contradicted); `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 0: fetched Devpost pages, wrote rubric + config, `python3 scripts/gate.py 0` → all automated checks pass, exit 10 awaiting eligibility confirmation.
