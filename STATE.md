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

Stage 2 (spec, design direction, UX contract, slice contract) is written. Gate 2's only outstanding item is the
independent contract review's `verdict` + digest keys; every other check passes. `product value: PASS` was
returned in review round 2 and held in round 3. Round 4 is a mechanical verification of four one-clause
blockers (K1 sand preview vs C28, K2 band boundary contrast, K3 E3's literal minutes, K4 a cross-reference)
and six notes, applied after round 3.

What exists:
- `project/spec.md` — users/stories, core flow, Product value (current workflow, representative case, required
  capabilities, observable payoff, next use), architecture (static Vite+TS, self-hosted fonts, zero third-party
  requests), judge-runnability, data rules (ceil minutes, formats, occurrence rule, 60-minute Now/Passed
  boundary, Example life cycle), risks, out of scope.
- `design/direction.md` — adapted clinical-calm "Quiet timetable" (passes `ui_lint.py --design-only`), palette
  with a band boundary rule, Atkinson Hyperlegible Next/Mono, one centred card, the runway band signature.
- `design/tokens.css`, `design/ux-contract.md` (screens, first 30 seconds, glossary, states, 390px, stranger test),
  `design/references/` (real captures of ChatGPT, Kiro, Time Timer + notes).
- `contracts/slice.md` — 35 Given/When/Then checks + 4 edge cases with pinned strings, declared test hooks
  (`#app[data-state]` etc.), the `?at=` clock rule and the localStorage seeding rule.

Next: when the review returns PASS, run `python3 scripts/gate.py 2`; on exit 0 set stage 3 and build the slice
on port 5188, deploy to Vercel, probe, visual-refine at most twice, then `/hack-review slice` and stop at gate 3.

Budget: deadline 2026-12-18 17:00 EST; feature freeze 2026-12-15; video 2026-12-16; submission buffer 2026-12-17.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 2: applied contract-review round 3 blockers K1-K4 (white preview cue, band boundary #5B6662, E3 computed minutes, preamble cross-reference) and notes N1-N6; digest 6c5afd3d…; awaiting the mechanical round-4 verification.
- 2026-12-07 stage 2: contract-review round 2 returned `product value: PASS`, verdict FAIL on 8 new one-line items (cue uses remaining minutes, static lead flag, Shift+Tab wording, repeat/passed ordering, 24-hour format, dynamic preview label, Example life cycle, band hooks) plus 13 notes; all 21 applied; digest fccb2a01….
- 2026-12-07 stage 2: contract-review round 1 returned FAIL with 25 findings (test clock semantics, passed boundary, band model, missing checks for clock agreement/latency/Now/reset/repeat). All resolved; `python3 scripts/gate.py 2` then passed every check except the review verdict and digest.
- 2026-12-07 stage 2: wrote spec, design direction + tokens + references, UX contract and slice contract; `python3 scripts/ui_lint.py --design-only` → OK.
- 2026-12-07 stage 1 approved: approved Idea D (Time Runway), wrote `project/brief.md`, set `human_approved_idea: yes`, `python3 scripts/gate.py 1` → PASSED (exit 0), advancing to stage 2.

- 2026-12-07 stage 1: Round 3 discovery (Mastodon/HN first-hand time blindness and transitions, T1-T6; audited TimeSense, Tiimo, Structured, Time Timer, Google Calendar, Day Progress Bar, 5 More Minutes; `## Round 3 Sources` in `evidence/stage-1/sources.md`); wrote `## Idea D: Time Runway` with honest prior-art positioning; one fresh `fireworks/nexus` review returned `supported`; `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's pick/approval of D.
- 2026-12-07 stage 1: Round 2 discovery (r/autism idioms + ChatGPT interpretation habit, WCAG 3.1.3, COGA 4.4.4/4.4.12, scoping review, prior art incl. Rewordify/Between/Cuevera); wrote `evidence/stage-1/idea-c-dossier.md`, two fresh `fireworks/nexus` reviews returned `needs validation`; `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 1: Round 1 evidence log (9 first-hand accounts), dossier (A Preflight, B Ask Once, 8 rejections with links), independent `fireworks/nexus` review (A needs validation, B contradicted); `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 0: fetched Devpost pages, wrote rubric + config, `python3 scripts/gate.py 0` → all automated checks pass, exit 10 awaiting eligibility confirmation.
