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

Open items: the slice evaluation is running (round 1); the background-tab case is unproven in headless Chromium
(recorded honestly in `evidence/slice/notes.md`); visual refinement completed one round (round 2 timed out, not
retried). Stopped before gate 3's human step on purpose.

Next: read the slice report, fix every P0/P1 and any score below threshold, re-review (max 3 rounds), tick the
contract boxes the report passes, run `python3 scripts/gate.py 3`, then stop and ask the human to open the URL
and set `human_approved_slice: yes`.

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
