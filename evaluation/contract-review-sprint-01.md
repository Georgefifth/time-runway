# Evaluation: contract review sprint-01 (round 3)

- contract: contract-review-sprint-01
- verdict: PASS
- round: 3
- checks audited: 19 checks + 3 edge cases = 22
- gradeable as written: 22 of 22 (2 carry a loose clause, 2 carry a missing pin, 1 missing regression — all listed as non-blocking P2)
- p0: 0
- p1: 0
- p2: 5
- scores: n/a (contract review; no product opened)
- stranger_test: n/a (contract review; no product opened)
- product opened: no
- reviewed inputs: contracts/sprint-01.md (aafa3bb4…, 55 L), contracts/slice.md, design/ux-contract.md, design/direction.md, project/spec.md, project/brief.md, project/config.json, README.md, project/claims.md, src/main.ts, src/view.ts, src/styles/app.css, scripts/gate.py, scripts/audit_claims.py, scripts/browser/probe.mjs, evidence/probe/latest.json (sha256 + line counts in `evidence/contract-review-sprint-01-r3/inputs.txt`, HEAD 2925534)
- builder_model: not recorded in the repo (HEAD 2925534; the sprint's edits are uncommitted in the working tree)
- evaluator_model: fireworks/nexus

This is a desk review, as the procedure requires: I did not run the build, did not open the live URL and did not score the product. Every claim below is a quoted line of a reviewed file or a command output recorded under `evidence/contract-review-sprint-01-r3/`.

**Result in one line: all four round-2 P1s are fixed and verified, every one of the 22 checks can now be run and decided, and the gate-4 path is honest — it now names the exact observation, the exact evidence file, the exact PASS carrier and the exact box, and it declares the stop instead of leaving an unticked box behind a sentence. Five P2s remain (a loose clause here, a missing pin there); none of them can flip a verdict on a correct build or pass a defective one.**

This PASS is a statement about the contract, not the product: it ticks nothing. The 22 boxes in `contracts/sprint-01.md` are ticked by `evaluation/sprint-01-round-1.md` after the build has been run, and `contracts/slice.md` line 36 is ticked only on the headed observation.

## Round-2 findings: verification

| Round-2 item | Status | Evidence |
|---|---|---|
| P1-C1 five `?at` values are Invalid Date | **Fixed** | All seven instants in the file now parse: `2026-12-07T09:00:00`, `…T14:19:58`, `…T14:20:05`, `…T14:24:50`, `…T14:40:00`, `…T15:45:00`, `2026-12-11T19:10:00`; 2026-12-07 is a Monday, 2026-12-11 a Friday; no time-only value is left (`at-values.txt`). The preamble (L19-21) states the rule and the silent fallback. |
| P1-C2 check 5 grades a button that does not exist in the past-time state | **Fixed** | L29 now splits by state and names "Use tomorrow" / "Use the next weekday", matching `src/view.ts:146` + `src/main.ts:212-214` (`readme-conditional.txt`, `clock-counts.txt`); both viewports are in the Given, so the fold is asserted for all three states at 1366x625 and 390x760. |
| P1-C3 check 7 forces a sentence check 19 can disprove | **Fixed** | L31's "Background tabs" sentence is now conditional on the existence of `evidence/slice/c18-headed.json`, with `project/claims.md` required to carry the same distinction. That file does not exist today and both public artifacts say "not observed", so the check passes as written right now (`readme-conditional.txt`). |
| P1-C4 no honest gate-4 path, ambiguous tick target | **Fixed** | L43 names the observation, the evidence file, the PASS carrier (`evaluation/sprint-01-round-1.md`) and the exact box (`contracts/slice.md` line 36, confirmed to be the unticked C18 line); L43 and L54 both declare the stop when no display is reachable and forbid a quiet tick (`gate4-chain.txt`). |
| P2-C5 check 19's "matches `Date.now()`" | **Open** (wording only) | `residual-p2.txt` |
| P2-C6 check 3(d) does not pin how focus is reached | **Open** (method only) | `residual-p2.txt` |
| P2-C7 check 18 does not require HEAD to be the deploy commit | **Open** (pin only) | `residual-p2.txt` |
| P2-C8 the "Keep" branch (slice C35) is not re-tested | **Open** (coverage) | `grep -c Keep` = 0 |

## What the round-2 P1s now look like, checked line by line

- **Check 2's counts match the shipped view.** `src/view.ts:222` is `const showClock = model.nextLabel === "Use the next weekday"`, so the repeat-off Passed card renders **no** clock block and its innerText holds one `HH:MM` — the sentence "14:30 has already passed today." Repeat-off `nextLabel` is "Use tomorrow" (`src/main.ts:212-214`), so that branch is reachable at `?at=2026-12-07T15:45:00`. Repeat-on at Friday 19:10 gives `clockTarget` = Monday 18:00 and `clockLabel` = "next Monday" (`src/main.ts:186-195`), so that card holds two occurrences (the sentence plus "18:00" under "next Monday") and one `[data-role="moment-clock"]`. Now and Switched each carry one block labelled "was scheduled" (`src/view.ts:216, 254`). The three counts 1 / 1 / 2 are correct against the build this contract grades.
- **Check 5's fold is now decidable.** The Given names both viewports; the Then names the primary per state. No state has to be guessed and no button is asserted where it does not exist.
- **Check 7 and check 19 cannot contradict each other any more.** Check 7 reads the evidence file's existence; check 19 is the only line that can create it; the claims ledger is required to move with it. That is the correct coupling.
- **The gate-4 chain is now closed end to end,** and it is worth stating in full because it decides the sprint: `evidence/slice/c18-headed.json` (human's browser) → `evaluation/sprint-01-round-1.md` records PASS → builder ticks `contracts/slice.md` line 36 → gate 4 sees zero open boxes in `contracts/slice.md` and `contracts/sprint-01.md`. Every link is named. The alternative is the declared stop, with the reason in `STATE.md` and `evaluation/bugs.md`.

## Non-blocking defects (P2) — recommended, not required for the verdict

1. **P2-1 — check 19's "matches `Date.now()`" (L43).** `data-state` is a state string; a string cannot match a timestamp. The clause is inherited from `contracts/slice.md:36` and it is the one part of the check that decides nothing while reading as if it decided everything. Replace with: *"the `data-state` read on the first animation frame after `visibilitychange` is `cue`, and the remaining-minutes figure at that frame equals `Math.ceil((eventInstant - Date.now())/60000)` within 1 minute"*. An evaluator can pass or fail the line without this (the cue, the sentence and the `document.hidden` sample are exact), so it is not blocking — but this is the line that closes gate 4, and it should not contain a clause that cannot be evaluated.
2. **P2-2 — the human's run has no named harness.** L43 names a human with a browser as the primary actor and asks for "the `data-state` read on the first animation frame after `visibilitychange`" plus a `document.hidden` sample. A person with devtools cannot produce a first-animation-frame read by hand. Add: *"the human runs this with the console snippet `addEventListener('visibilitychange',()=>requestAnimationFrame(()=>console.log(Date.now(),document.hidden,document.getElementById('app').dataset.state)))` pasted into the runway tab before focusing the other tab, and saves the console log beside the screenshot in `evidence/slice/c18-headed.json`"*. Without it the only path to gate 4 green on this machine depends on an unstated procedure.
3. **P2-3 — check 3(d) does not pin the focus method (L27).** The ring is `:focus-visible` on the `::before` (`src/styles/app.css:621-628`), so a programmatic `.focus()` after a mouse click paints nothing and an evaluator can fail a correct build. Append: *"with focus reached by pressing Tab (the app styles `:focus-visible`, so a programmatic `element.focus()` after a mouse click is not a valid probe), reading `getComputedStyle(input,'::before').boxShadow` in both states"*.
4. **P2-4 — check 18 does not require HEAD to be the deployed commit (L42).** The tree is dirty today (`M src/view.ts`, `M src/styles/app.css`, `?? README.md`), so `git archive HEAD` can build a pre-sprint commit and still produce matching hashes. Insert after "`git archive HEAD` unpacked into a temporary directory": *"where `git rev-parse HEAD` is the deploy commit sha the evaluator records and `git status --porcelain` lists no change under `src/`, `index.html`, `vite.config.ts`, `tsconfig.json`, `package.json` or `package-lock.json`"*, and fetch with `curl -s` (no compression) so the compared bytes are the file's bytes.
5. **P2-5 — check 17 omits the "Keep" branch (L41).** `Keep` appears nowhere in the contract, and it renders in the same edited `src/view.ts` that no later gate re-tests. Append: *"; and given the same open confirmation, when "Keep" is activated, `localStorage["time-runway/event-v1"]` still holds the saved event, the runway still reads "Your event" with the saved name, and focus returns to "Forget this event" (slice C35 regression)"*.

P3, pin only if the line is touched: the Scope's "(a) one clock per moment card" (L11) reads as "exactly one", while check 2 requires **zero** on Passed with repeat off; say "at most one clock per moment card". The cue card also carries a `[data-role="moment-clock"]` (`src/view.ts:200`) and no check counts it; one clause ("the cue card is not a moment card") removes the argument.

## Check-by-check audit

| # | Line | Assertion (short) | Gradeable | Note |
|---|---|---|---|---|
| 1 | 25 | Switched card: one `HH:MM`, name, "was scheduled" | Yes | `?at=2026-12-07T14:20:05` parses; count matches `src/view.ts:254` |
| 2 | 26 | Now 1 / Passed 1 / Passed-repeat 2, one clock hook | Yes | verified against `showClock` and `clockLabel` |
| 3 | 27 | 44 px target, 20 px `::before`, 3:1 borders, focus, label click, Space | Yes | P2-3 (focus method) |
| 4 | 28 | Verbatim `id="time-hint"` sentence, 14 px, `aria-describedby`, 4.5:1 | Yes | matches `src/view.ts:162` |
| 5 | 29 | Primary + Cancel inside the fold, three states, both viewports | Yes | names "Use tomorrow"/"Use the next weekday" |
| 6 | 30 | Native time field, past error names the time, no hint/error overlap at 390 | Yes | — |
| 7 | 31 | README content, conditional "Background tabs" sentence, ledger parity | Yes | passes today (`c18-headed.json` absent) |
| 8 | 32 | `audit_claims.py` meaning (a)(b)(c) | Yes | prints `CLAIMS AUDIT OK`, exit 0 |
| 9 | 33 | Every README technology has repo evidence | Yes | — |
| 10 | 34 | Probe exit 0 + four fields per viewport | Yes | field names and values verified |
| 11 | 35 | 390x760 states: overflow, fold, 44 px, 4.5:1 | Yes | — |
| 12 | 36 | Example preview round trip, two clicks, under 10 s | Yes | — |
| 13 | 37 | Cue at 14:20:00 ± 2 s, one mutation | Yes | `?at=2026-12-07T14:19:58` parses |
| 14 | 38 | Empty name, past time, focus, `aria-describedby` both ids | Yes | clock now pinned at 09:00 |
| 15 | 39 | Same-origin, one key, chime spies, zero AudioContexts while off | Yes | — |
| 16 | 40 | Snooze survives reload, re-fires 14:25:00 ± 2 s | Yes | both instants parse |
| 17 | 41 | Forget → "Example"/"12 min"/null; post-ack silence | Yes | P2-5 (Keep) |
| 18 | 42 | Deployed assets byte-equal a clean `git archive HEAD` build | Yes | P2-4 (HEAD pin) |
| 19 | 43 | Two-tab headed observation, `document.hidden` sample, C18 ticked | Yes | P2-1 (clause), P2-2 (harness) |
| E1 | 47 | 120-char and `<script>` name at 390 | Yes | — |
| E2 | 48 | Reduced motion, 0 s, cue on time | Yes | — |
| E3 | 49 | Hint never overlaps the error at 390 | Yes | — |

## The gate-4 path, stated plainly

Gate 4 fails on any `- [ ]` line in any file in `contracts/` (`scripts/gate.py:561-563`) and requires an evaluation of contract `sprint-01` with verdict PASS, `p0=p1=0`, and scores ≥ function/clarity/truth 4, design/originality/craft 3. The contract now supplies every link:

1. `evidence/slice/c18-headed.json` — produced by a two-tab run in a browser with a display (the human's, or a headed Chromium), containing the screenshot, the timestamps and the `document.hidden` sample.
2. `evaluation/sprint-01-round-1.md` — the product evaluation that records PASS for L43 from that file.
3. `contracts/slice.md` line 36 — the builder changes `- [ ]` to `- [x]` with a one-line note pointing at the file, in the same change.
4. `contracts/sprint-01.md` — the 21 other boxes are ticked from that same report, so the file ends with no open box.

If no display is reachable the sprint stops, both boxes stay open, and the reason is recorded in `STATE.md` and `evaluation/bugs.md`. That is an honest stop, not a hidden failure: the gate reads boxes, so the contract tells the truth about what the gate will see. What it costs is that the sprint cannot finish unattended on this machine — three rounds have already failed to make `document.hidden` true headlessly — and the human has to be asked for ninety seconds with two tabs before the build work, not after it.

**What would invalidate this PASS:** if the human's run shows the cue stale, or `document.hidden` never true, the line is a real product defect and the sprint stops with an open P1. If `evidence/slice/c18-headed.json` is created without a `document.hidden === true` sample or a timestamped screenshot, L43 is not satisfied and the box stays open.

## What is already right (do not churn these)

- Every check names its setup, its element and its criterion: the four residues are certified by hooks (`[data-role="moment-clock"]`, `[data-clock-label]`, `id="time-hint"`), counts (1 / 1 / 2 occurrences), sizes (44 px, 16-22 px, 20 px box) and ratios (3:1 non-text, 4.5:1 text).
- The 3:1 non-text floor for the switch is in the contract and the shipped build meets it (`#5B6662` = 5.96:1 unchecked, `#0F6B63` = 6.36:1 on white and 5.17:1 on `#DCEBE6` — `evidence/contract-review-sprint-01-r2/contrast.txt`).
- The three regression checks (L29, L40, L41) cover exactly the paths this sprint edits, with slice references the builder can drive from `scripts/browser/slice-check.mjs`.
- The claims-audit and probe lines describe their commands accurately and both already pass on the current repo and the live build.
- The public copy and the ledger are now coupled by the check itself, so a change to one cannot silently leave the other claiming the opposite.

## Evidence

- `evidence/contract-review-sprint-01-r3/inputs.txt` — sha256, line counts, HEAD and `git status` for this snapshot; `contracts/sprint-01.md` is 55 lines, aafa3bb4.
- `evidence/contract-review-sprint-01-r3/at-values.txt` — every `?at=` value in the contract, parsed with `new Date()`, with its weekday; no time-only value remains.
- `evidence/contract-review-sprint-01-r3/clock-counts.txt` — `showClock`, `clockLabel`, and the Now/Switched `moment-clock` markup that make check 2's 1 / 1 / 2 correct.
- `evidence/contract-review-sprint-01-r3/readme-conditional.txt` — the form primary per state, `c18-headed.json` absent, the README/ledger "not observed" wording, and a passing `audit_claims.py`.
- `evidence/contract-review-sprint-01-r3/gate4-chain.txt` — `scripts/gate.py:556-563`, `contracts/slice.md` line 36 as the unticked C18 box, and the open-box counts.
- `evidence/contract-review-sprint-01-r3/residual-p2.txt` — the four round-2 P2 clauses still present, and the `:focus-visible` rule that makes P2-3 matter.
- `evidence/probe/latest.json` — the deployed probe report check 10 must quote (read, not republished).
- `evidence/contract-review-sprint-01-r2/contrast.txt` — the ratios quoted above.
- Read but not republished: `contracts/slice.md`, `design/ux-contract.md`, `design/direction.md`, `project/spec.md`, `project/brief.md`, `project/rubric.md`, `project/config.json`, `README.md`, `project/claims.md`, `STATE.md`, `src/main.ts`, `src/view.ts`, `src/time.ts`, `src/time.test.ts`, `src/styles/app.css`, `src/styles/tokens.css`, `scripts/gate.py`, `scripts/audit_claims.py`, `scripts/browser/probe.mjs`, `scripts/browser/slice-check.mjs`, `evaluation/bugs.md`, `.opencode/skills/browser-verification/references/scoring.md`.

## Note for the builder

The contract is gradeable and the gate-4 chain is honest; start the build. Two things to do before you write code: ask the human for the two-tab run now (P2-2's console snippet, 90 s, one screenshot) so the C18 evidence exists before the review, and apply P2-1 to check 19 while you are in the file, because it is the line that has to close gate 4 and it should not contain a clause no one can evaluate.
