# Project memory

Durable facts a fresh session needs. Read at session start. Keep it short and current.

## Decisions
- 2026-12-07 Rubric treats "Accessibility & Inclusive Design" as a first-class build requirement, not a checkbox: the product must itself pass WCAG AA, keyboard-only use, 390px layout, reduced motion. Reason: judges grade the property the entry claims to have.
- 2026-12-07 No sponsor tech required by the rules, so stack choice is free; no bonus prizes exist, so all effort goes into the one judged build.
- 2026-12-07 Deadline 2026-12-18T17:00:00-05:00 (11 days from 2026-12-07). Feature freeze 2026-12-15, video 2026-12-16, submit buffer 2026-12-17.

## Decisions
- 2026-12-07 Stage 1 Round 2 found one strong candidate but no shortlist. **C - Literal Lens** (detect idioms in pasted text, show intended meaning beside the literal reading, keep a private phrase book; deterministic, no AI) is marked `needs validation` by two independent `fireworks/nexus` reviews: the pain and the ten-second payoff are verified, but no source shows a reader choosing it over ChatGPT, a person or their own note. Prior art is occupied (Between, Cuevera, CogniRead, QuickDef, Word Discoverer, ClariWord AI, Rewordify). The cheapest flip test is 3 literal-minded readers with their own message; one "I would use this before replying" makes it supported. Do not build or set `human_approved_idea` until a re-review says supported.
- 2026-12-07 Round 1 lead Preflight (`needs validation`) and Ask Once (`contradicted`) are not shortlisted; Preflight remains the fallback strongest lead. Full dossier: `evidence/stage-1/idea-c-dossier.md`; evidence: `evidence/stage-1/sources.md` R1-R14.

## Gotchas
- Web search returns HTTP 402 on this machine. Use `webfetch` or `curl` instead; do not retry websearch.
- Reddit's own JSON endpoints return 403 and PullPush now refuses free scraping. Use the Arctic Shift archive API: `/api/posts/ids?ids=...`, `/api/posts/search?subreddit=...&title=...`, `/api/comments/search?link_id=t3_...`. It rate-limits with HTTP 422; space requests out.
- Chrome Web Store search pages are JavaScript-rendered; the detail pages expose a `<meta name="description">` that curl can read. You cannot claim "no extension does this", only that the ones opened do not.
- `scripts/devpost_intake.py` works via curl on this Devpost subdomain (Cloudflare blocks plain Python TLS).
- Devpost project pages can return 403 to plain curl; `scripts/devpost_search.py` and `r.jina.ai` proxies can read them.
- The hackathon's project gallery is unpublished ("managers haven't published this gallery yet"), so there are no past winners for this event — it starts 2026-12-07.

## Commands that work
- `python3 scripts/devpost_intake.py https://hack4service-neurohack.devpost.com/`
- `python3 scripts/gate.py 0`
- `python3 scripts/gate.py 1`
- `opencode --standalone run --model fireworks/nexus --auto --archived "<review prompt>"` (independent idea review; it writes `evaluation/idea-cross-check.md`)
