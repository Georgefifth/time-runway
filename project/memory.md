# Project memory

Durable facts a fresh session needs. Read at session start. Keep it short and current.

## Decisions
- 2026-12-07 Rubric treats "Accessibility & Inclusive Design" as a first-class build requirement, not a checkbox: the product must itself pass WCAG AA, keyboard-only use, 390px layout, reduced motion. Reason: judges grade the property the entry claims to have.
- 2026-12-07 No sponsor tech required by the rules, so stack choice is free; no bonus prizes exist, so all effort goes into the one judged build.
- 2026-12-07 Deadline 2026-12-18T17:00:00-05:00 (11 days from 2026-12-07). Feature freeze 2026-12-15, video 2026-12-16, submit buffer 2026-12-17.

## Decisions
- 2026-12-07 Stage 1 Round 3 shortlisted **D - Time Runway** (`supported` by one fresh `fireworks/nexus` review). A zero-install, client-side one-event transition page for autistic/ADHD adults: type only the next event's name and time, watch a spatial interval, get a calm get-ready card at a 5/10/15-minute lead time. No account, calendar permission, AI or backend. Evidence T1/T3/T4/T5 in `evidence/stage-1/sources.md`; dossier `## Idea D` in `project/ideas.md`; review `## Idea D` in `evaluation/idea-cross-check.md`. Honest position: free, zero-install, one event, no duration estimate, no calendar permission — not "first/unique"; credit TimeSense, Time Timer, Tiimo, Structured, Day Progress Bar, 5 More Minutes. Adoption is the post-build test; the get-ready state, not the slow bar, must be the ten-second demo hero.
- 2026-12-07 **C - Literal Lens** (Round 2) remains `needs validation` and is not shortlisted: text-in/text-out overlaps with ChatGPT and prior art is occupied. A - Preflight needs validation; B - Ask Once is contradicted. Full C dossier: `evidence/stage-1/idea-c-dossier.md`; evidence: `evidence/stage-1/sources.md` R1-R14. Do not build until the human writes `project/brief.md` for D and sets `human_approved_idea: yes`.

## Gotchas
- C18 / background-tab proof: an attached Playwright/CDP session keeps every tab `visibilityState: "visible"` in this Chromium build (headless or headed, even with real tabs and a real display). Launch headed Edge or Chromium on `DISPLAY=:0` with `--remote-debugging-port`, attach CDP only to seed/inject, then **detach** (`connectOverCDP` + `browser.close()` disconnects) before switching tabs with XTest (`python3 /tmp/opencode/xkey.py key ctrl+Tab`; focus the window with EWMH `activate.py`). Reattach after the return to read the in-page log. This proved `document.hidden === true` for 95 s and the cue on the first frame back (`evidence/slice/c18-headed.json`). Never leave CDP attached during the hidden period.
- Port 5188 can be held by an earlier Vite dev server; kill only the PID listening on 5188 before `scripts/fresh_clone_test.sh` (never touch 5173/4183/4184).
- Web search returns HTTP 402 on this machine. Use `webfetch` or `curl` instead; do not retry websearch.
- Reddit's own JSON endpoints return 403 and PullPush now refuses free scraping. On 2026-12-07 Arctic Shift also returned `Timeout. Maybe slow down a bit` for every query, and Redlib mirrors were Cloudflare/502. Fallbacks that worked: federated Mastodon tag timelines and `api/v1/statuses` (federated, public), Hacker News Algolia, authenticated `gh api`, `https://discourse.wrongplanet.net/search.json`, and the iTunes Search/Lookup API. Do not spend a long time retrying Reddit archives.
- Chrome Web Store search pages are JavaScript-rendered; the detail pages expose a `<meta name="description">` that curl can read. You cannot claim "no extension does this", only that the ones opened do not.
- `scripts/devpost_intake.py` works via curl on this Devpost subdomain (Cloudflare blocks plain Python TLS).
- Devpost project pages can return 403 to plain curl; `scripts/devpost_search.py` and `r.jina.ai` proxies can read them.
- The hackathon's project gallery is unpublished ("managers haven't published this gallery yet"), so there are no past winners for this event — it starts 2026-12-07.

## Commands that work
- `python3 scripts/devpost_intake.py https://hack4service-neurohack.devpost.com/`
- `python3 scripts/gate.py 0`
- `python3 scripts/gate.py 1`
- `opencode --standalone run --model fireworks/nexus --auto --archived "<review prompt>"` (independent idea review; it writes `evaluation/idea-cross-check.md`)
- `node scripts/browser/submission-shots.mjs` (captures the six gallery images from the live app into `submission/assets/`)
- `node /tmp/opencode/render-thumb.mjs`-style render of `submission/assets-src/thumbnail.html` → `submission/assets/thumbnail.png` (1800x1200)

## Stage 7 facts
- Public repo: `https://github.com/Georgefifth/time-runway` (`Georgefifth/time-runway` was free; pushed master, `origin` set). `project/config.json` `repo_url` points at it. `gh repo view` on a missing repo prints a GraphQL error; check before creating.
- Secret scan: zero `.env`/keys/tokens in the working tree and in all 33 commits before the public push (only env-var names and secret-detection regexes matched).
- `scripts/browser/submission-shots.mjs` must `await` every screenshot before closing its context; the first version pushed promises and crashed with "Target page closed".
- Thumbnail is generated HTML→PNG (`submission/assets-src/thumbnail.html`), not a crop; fonts come from `demo/remotion/public/fonts/`.
- `scripts/audit_claims.py` skips `scripts/`, so a technology whose only manifest lives in `scripts/browser/package.json` (Playwright) cannot be named in public copy. Public copy says "automated browser probes in `scripts/browser/`" instead.
- Gate 7 exits 10 while `submission/fields.md` contains exactly one `TODO(human)` (the YouTube URL) and `human_submitted: no`. Both are human-only; never set `human_submitted: yes`.
