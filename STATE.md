# State

- hackathon: hack4service-neurohack
- url: https://hack4service-neurohack.devpost.com/
- stage: 1
- status: in_progress
- human_confirmed_eligible: yes
- human_approved_idea: no
- human_approved_slice: no
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-07

## Handoff

Stage 1 Round 2 is complete in everything a machine can do. `python3 scripts/gate.py 1` passes every
automated check and exits 10 with: "No idea cleared the evidence and product review. Start a new
discovery round or stop." No build has started and Stage 2 must not start.

What exists:
- `evidence/stage-1/sources.md`: Round 1 (S1-S9, r/Blind/Teachers) kept unchanged, plus Round 2
  (R1-R14: r/autism, r/Dyslexia, r/ADHD, r/accessibility, r/LowVision, WCAG/COGA, one peer-reviewed
  review) with verbatim quotes, URLs, dates and limits, the alternatives table, and every query.
- `evidence/stage-1/idea-c-dossier.md`: the full Round 2 candidate (Literal Lens) and both independent
  reviews' findings.
- `project/ideas.md`: track comparison, all rejected directions with public links (Preflight, Ask Once,
  read-along TTS, reading session, stepper, table rescue, two-column, calm page, recipe lanes, and the
  Round 2 candidate C), the prior art, and `Decision: no recommendation`.
- `evaluation/idea-cross-check.md`: the second independent review (`fireworks/nexus`, fresh session,
  2026-12-07). The first review is in git history (commit 8894fc7).

The candidate: **C - Literal Lens**. A reader-side page that detects idioms and figures of speech in
pasted text, shows the intended meaning beside the literal reading, and keeps a private phrase book;
deterministic phrase matching, no AI, no account, 100% client-side. The pain and the ten-second payoff
are verified (r/autism readers take "fell off the truck", "wear your heart on your sleeve" and "all
thumbs" literally; WCAG 3.1.3 and COGA 4.4.4/4.4.12 name the mechanism; Rewordify's own page says it
cannot handle metaphor). Both reviews returned **needs validation** for two reasons:
1. No source shows a reader choosing this over the general AI they already paste into, a person, or
   their own note. Three self-reports show the paste-into-AI habit, but not a preference.
2. Prior art is more occupied than the first dossier said: Between (zero-install, literal/implied pair,
   one message, no detection), Cuevera/CogniRead/QuickDef/Word Discoverer/ClariWord AI (installed
   extensions, mostly AI), Rewordify (zero-install, cannot handle metaphor). The defensible claim is
   narrower: automatic detection + both readings + a private phrase book in a zero-install, no-AI page.

The cheapest test that would change the verdict: three literal-minded readers, each with a message of
their own. (a) Are the highlights right and not noisy on their text? (b) Does at least one say they
would paste a real message here before replying instead of ChatGPT or their note? If (a) fails on their
own messages, the idea is contradicted; one "I would use this before replying" moves it to supported. A
cheaper mechanical pre-test is 20 real messages through the matcher, measuring hit rate and false
positives; it tests the payoff, not the preference.

Human decision required (one of):
1. Run that validation round. The builder can prepare a clickable demo of the lens and the 15-20 minute
   test script in `evidence/stage-1/validation/` (evidence, not the product); the human supplies the
   three literal-minded readers, then the independent reviewer re-runs the check and updates the verdict.
2. Start a new discovery round for a different direction (the evidence log is kept).
3. Stop.

The gate cannot offer C for approval while its verdict is `needs validation`, and `human_approved_idea:
yes` fails the gate without a shortlist. Only a re-review with a `supported` verdict (after the test)
unblocks Stage 2. Do not set the approval fields or build before that.

Budget: deadline in 11 days (2026-12-18 17:00 EST). Feature freeze 2026-12-15, video 2026-12-16. If the
human chooses option 1, the validation should finish by 2026-12-11 to leave a build window; if it
cannot, option 2 is safer than slipping the freeze.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 1: Round 2 discovery (r/autism idioms + ChatGPT interpretation habit, WCAG 3.1.3, COGA 4.4.4/4.4.12, scoping review, prior art incl. Rewordify/Between/Cuevera); wrote `evidence/stage-1/idea-c-dossier.md`, two fresh `fireworks/nexus` reviews returned `needs validation`; `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 1: Round 1 evidence log (9 first-hand accounts), dossier (A Preflight, B Ask Once, 8 rejections with links), independent `fireworks/nexus` review (A needs validation, B contradicted); `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 0: fetched Devpost pages, wrote rubric + config, `python3 scripts/gate.py 0` → all automated checks pass, exit 10 awaiting eligibility confirmation.
