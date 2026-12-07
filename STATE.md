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

Stage 0 is complete (eligibility confirmed). Stage 1 is complete in everything a machine can do and is
waiting on one human decision.

What exists:
- `evidence/stage-1/sources.md`: 9 first-hand public accounts (r/Blind, r/Teachers) with verbatim
  quotes, URLs, dates and limits, plus the workaround table and the inspected alternatives.
- `project/ideas.md`: track comparison, the rejected directions with public links, and the strongest
  surviving lead (Preflight) with all evidence fields.
- `evaluation/idea-cross-check.md`: independent fresh-session review on `fireworks/nexus` (2026-12-07).

The gate result: `python3 scripts/gate.py 1` passes every automated check and exits 10 with
"No idea cleared the evidence and product review. Start a new discovery round or stop."

Why no shortlist:
- **Preflight (A)** — a student pastes a received handout, gets a clean semantic copy for their own
  screen reader plus a short teacher note naming the exact fixes. Verdict: **needs validation**. The
  copy is a workaround users already hand-build (S1, S5); the note's effect on a teacher is not
  observed in any source, and the copy's quality against ChatGPT extraction is a measurable claim.
- **Ask Once (B)** — a one-page access profile for teachers. Verdict: **contradicted** (the cited
  incident is an institutional admissions refusal; the verified remedies are IEP/504, a disability
  office or an advocacy organisation; a sibling entry already ships a request card).

The exact test that would flip A to `supported`: 3 screen-reader users each bring one real handout,
plus 2 teachers. Supported if at least 2 of 3 students say the copy is as good as or better than their
current method within 2 minutes, and either at least 1 student would send the note or at least 1
teacher would act on it. If the copy passes but the note does not, keep the copy and drop the note
claim. Contradicted only if the copy is worse than the student's current method on their own file.

Human decision required (one of):
1. Run that validation round. The builder can prepare a small clickable mock of the copy-and-note in
   `evidence/stage-1/validation/` (not the product) and the 15-20 minute test script; the human
   supplies the 3 screen-reader users and 2 teachers, then the independent reviewer updates the
   verdict from the results.
2. Start a new discovery round for a different direction (the evidence log is kept).
3. Stop.

No build starts before this decision. Do not set `human_approved_idea: yes` and do not start Stage 2
while no idea has a `supported` verdict.

Budget: deadline in 11 days (2026-12-18 17:00 EST). Feature freeze 2026-12-15, video 2026-12-16.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 1: wrote evidence log (9 first-hand accounts), dossier (A Preflight, B Ask Once, 8 rejections with links), independent `fireworks/nexus` review (A needs validation, B contradicted); `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 0: fetched Devpost pages, wrote rubric + config, `python3 scripts/gate.py 0` → all automated checks pass, exit 10 awaiting eligibility confirmation.
