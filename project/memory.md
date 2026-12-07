# Project memory

Durable facts a fresh session needs. Read at session start. Keep it short and current.

## Decisions
- 2026-12-07 Rubric treats "Accessibility & Inclusive Design" as a first-class build requirement, not a checkbox: the product must itself pass WCAG AA, keyboard-only use, 390px layout, reduced motion. Reason: judges grade the property the entry claims to have.
- 2026-12-07 No sponsor tech required by the rules, so stack choice is free; no bonus prizes exist, so all effort goes into the one judged build.
- 2026-12-07 Deadline 2026-12-18T17:00:00-05:00 (11 days from 2026-12-07). Feature freeze 2026-12-15, video 2026-12-16, submit buffer 2026-12-17.

## Gotchas
- Web search returns HTTP 402 on this machine. Use `webfetch` or `curl` instead; do not retry websearch.
- `scripts/devpost_intake.py` works via curl on this Devpost subdomain (Cloudflare blocks plain Python TLS).
- The hackathon's project gallery is unpublished ("managers haven't published this gallery yet"), so there are no past winners for this event — it starts 2026-12-07.

## Commands that work
- `python3 scripts/devpost_intake.py https://hack4service-neurohack.devpost.com/`
- `python3 scripts/gate.py 0`
