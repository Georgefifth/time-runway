# State

- hackathon: hack4service-neurohack
- url: https://hack4service-neurohack.devpost.com/
- stage: 0
- status: waiting_human
- human_confirmed_eligible: no
- human_approved_idea: no
- human_approved_slice: no
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-07

## Handoff

Stage 0 (intake) is done in everything a machine can do: `project/devpost/*` fetched, `project/rubric.md`
written from the rules, `project/config.json` filled (deadline `2026-12-18T17:00:00-05:00`, video 60–300s).
`python3 scripts/gate.py 0` passes every automated check and exits 10 waiting on one human confirmation:
**are you (and any teammate) a current student, 13 or older, in a country not on Devpost's standard
exclusion list?** The hackathon is "Students only" and excludes companies/professional organisations,
which is the single eligibility risk.

Next action for the human: if eligible, set `human_confirmed_eligible: yes` in `STATE.md` and the builder
continues with Stage 1 (evidence-first idea discovery, `pipeline/stages/01-ideation.md`).
Nothing is half-finished. First command after confirmation: `python3 scripts/gate.py 0`, then read the
Stage 1 file.

Budget: deadline in 11 days (2026-12-18 17:00 EST). Feature freeze 2026-12-15, video 2026-12-16.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 0: fetched Devpost pages, wrote rubric + config, `python3 scripts/gate.py 0` → all automated checks pass, exit 10 awaiting eligibility confirmation.
