# State

- hackathon: hack4service-neurohack
- url: https://hack4service-neurohack.devpost.com/
- stage: 7
- status: in_progress
- human_confirmed_eligible: yes
- human_approved_idea: yes
- human_approved_slice: yes
- human_approved_demo: yes
- human_submitted: no
- updated: 2026-12-07

## Handoff

Everything through **Gate 5 is PASSED** and the **Stage 6 demo video is rendered and verified**. `python3 scripts/gate.py 6`
passes every automated check and exits 10: the only remaining item is a human watching the video.

**The human must do now:** watch `submission/assets/demo.mp4` once with sound (83.7 s). If you would not submit it,
say what is wrong. Otherwise set `human_approved_demo: yes` in STATE.md; Stage 7 (submission package) starts after that.

What is ready:
- Live: **https://hack4service-neurohack.vercel.app** (HTTP 200; deployed app source `fc0b368`, live assets sha256
  match a clean `git archive` build; HEAD only adds docs/evidence/video).
- Product: Vite + TypeScript static page, 15 unit tests; the independent final review PASSed at function 4, clarity 4,
  design 4, originality 4, craft 4, truth 4 (p0=0, p1=0, stranger PASS); C18 background-tab behaviour proved in a
  headed Edge two-tab run (`evidence/slice/c18-headed.json`).
- Video: `demo/storyboard.md`, `demo/scenes.cjs` (record-demo capture), `demo/remotion/` (Remotion assembly with the
  kit primitives), `demo/timeline.json`, `demo/captions.en.srt`, `evidence/demo-verify/verification.json` (ok,
  contact sheet `contact-24.jpg`). Narration is edge-tts; BGM mixed at −16 LUFS; every spoken number is in
  `project/claims.md` and the claims audit is OK.
- Pre-mortem: `evidence/pre-mortem.md` (slow network usable in 2.5 s; Firefox desktop/mobile, touch, deploy drift,
  blocked storage/fonts, C18 all checked). Pitch rehearsal: `evidence/pitch/rehearsal.json`.

Stage 7 checklist (after demo approval): write `submission/fields.md` (name, elevator pitch ≤200 chars, about,
built-with, try-it, video, image gallery), at least three screen captures in `submission/assets/`, the public
source link (`repo_url`) after a zero-secret scan, `submission/checklist.md`, then `python3 scripts/gate.py 7`
and `human_submitted: yes`.

Note for a fresh session: `design/direction.md` line 22 was corrected after the final review (control borders
`#5B6662`, 5.96:1) because the final evaluator named the old `#DDDACE` prescription as a defect; the stage-2/3
contract-review digest therefore predates that one-line doc correction. The app matches the corrected rule and
`evidence/sprint-01/form-borders-*.png` proves it.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 6 approved: inspected `submission/assets/demo.mp4` via `ffprobe` (83.7s, 1920x1080 H.264/AAC), `evidence/demo-verify/verification.json` (`ok: true`, `-16.21 LUFS`, 54.0% live), and `evidence/demo-verify/contact-24.jpg`; set `human_approved_demo: yes`, `python3 scripts/gate.py 6` → PASSED (exit 0), advancing to stage 7.

- 2026-12-07 stage 6: demo video built — `submission/assets/demo.mp4`, 83.7 s, 1920x1080 H.264/AAC, 52.8% live; `kit/verify-demo.mjs` ok (integrated −16.2 LUFS, max voice silence 2.69 s, warning only); `demo/storyboard.md` has 8 timed rows and first live at 9 s; `python3 scripts/gate.py 6` automated checks pass, exit 10 awaiting the human watching it with sound.

- 2026-12-07 stage 5 complete: `python3 scripts/gate.py 5` → PASSED (exit 0) on HEAD `6971884` (fresh clone ok on the same commit; final review PASS; zero open P0/P1). Advancing to stage 6 (demo video).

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
