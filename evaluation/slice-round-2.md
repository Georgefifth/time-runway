# Evaluation: slice round 2

- contract: slice
- round: 2
- verdict: FAIL
- scores: function=3 clarity=4 design=3 originality=3 craft=3 truth=4
- p0: 0
- p1: 0
- stranger_test: PASS
- product use: PASS
- builder_model: not recorded in the repo (commits are authored `builder <builder@local>`)
- evaluator_model: fireworks/nexus

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

Round 2 was run against the live URL `https://hack4service-neurohack.vercel.app` (HTTP 200, `project/config.json`) after commit `f740e2b`, whose deployed stylesheet `assets/index-YM6IgH1O.css` I fetched and matched against `src/`. Every check below was executed by my own scripts in `evaluation/scripts/r2-*.mjs`; `scripts/browser/slice-check.mjs` was not used as evidence, and its 99/99 claim was not relied on.

**Result in one line: three of the four round-1 contract failures are fixed (C33, C20, C26) and the fourth (C22) is not — the time field still loses the app's focus ring on its last internal Tab stop, the deployed `input[type=time]:focus` rule does not match there, and the builder's note that the ring "stays" is contradicted by `evidence/eval/slice-r2/time-stops.json` and the screenshots. That single unfixed check keeps function at 3 and the verdict at FAIL.** Everything else I re-tested — 35 contract lines, 4 edge cases, the timed cue, the live region, the product-use case and the full 390 pass — is clean.

## Defects first

1. **P2 — The time field still loses its focus ring on the 4th Tab stop inside it (contract C22; this is the only failing contract line).** Form → Tab to "Time it starts" → keep pressing Tab. Stops 1–3 paint the 3 px teal ring (`:focus` and `:focus-visible` both true). Stop 4 (Chromium's picker button inside the control) reports `outline: 3px none`, `:focus` **false**, `:focus-visible` **false**, `:focus-within` **true**; the ring is gone from the field and the only indicator left is Chromium's own ~1 px box around the 13 px clock glyph. Reproduced with an empty value and with `08:55` filled, at 1366x625 and at 390x760. The deployed CSS contains `input[type=time]:focus{outline:3px solid var(--focus-ring);outline-offset:2px}` (`assets/index-YM6IgH1O.css`), so the rule is deployed and simply does not match in that state. One-line fix: `input[type="time"]:focus-within{outline:3px solid var(--focus-ring);outline-offset:2px}` (`:focus-within` is true at the failing stop). Evidence: `evidence/eval/slice-r2/shots/time-stops-empty-3.png` vs `time-stops-empty-0.png`, `shots/C22-time-focus-1366-3.png`, `time-stops.json`, `contract-fixes.json`.
2. **P2 — The headline figure reads "1 days 0 h 10 min" for any interval of 24–48 hours.** The most important number on the page is grammatically wrong. Steps: seed a 14:30 event, open at 14:19:58, let the cue fire, "I've switched" → "Set the next event" → "Start the runway" → the runway reads **"1 days 0 h 10 min"**. Cause: `formatRemaining()` in `src/time.ts` 59 emits `` `${days} days` `` unconditionally. Also reachable from "Use tomorrow" whenever tomorrow is more than 24 h away. Evidence: `evidence/eval/slice-r2/shots/bug-1-days-1366.png`, `bug-1-days-390.png`, `bug-1-days.json`.
3. **P2 — The form's checkboxes overlap their own labels and read as empty input boxes.** `.switch input[type="checkbox"]` is 44x44 (the C26 fix) but carries `margin: 0 -10px 0 0`, so at 1366x625 the box's right edge is at x=352 and the label text starts at x=350 — a measured **-2 px gap**; identical at 390. Unticked, the control is a large bare rounded square with no tick, so it reads as an empty text field next to its caption. The 44x44 requirement is met; this is the visual residue of meeting it. Evidence: `evidence/eval/slice-r2/shots/st-1366-2-form.png`, `st-390-2-form.png`, `a11y-names.json` (`geo.gap = -2`).
4. **P3 — Passed → "Choose another time" still arrives at a form filled with the time that already passed.** The round-1 fix covered `data-action="next"` (Now and Switched now prefill the next occurrence and save in one submit — verified, `flows.json`), but the Passed screen's second button is still `data-action="open-form"` with the saved time, so pressing "Start the runway" returns "10:34 has already passed today." before anything else. "Use tomorrow" is beside it, so nobody is stuck; it is inconsistent with the sibling screens, not blocking. Evidence: `evidence/eval/slice-r2/flows.json` (third row), `shots/passed-1366.png`.
5. **P3 — At 390x760 the form's "Cancel" falls 15 px below the fold in both error states.** With an empty-name error or the past-time error open, the primary sits at bottom 715 (inside) and "Cancel" at bottom **775** (below 760). The contract (C26) only asks for the primary above 760, so this passes; a first-time visitor after an error has to scroll a few pixels for the escape hatch. Evidence: `evidence/eval/slice-r2/states.json` (`form-empty-error-390`, `form-past-repeat-390`), `shots/form-past-repeat-390.png`.
6. **P3 — The moment cards now print the same clock time three times, and on a phone the new clock column disappears entirely.** At 1366 the Passed card reads "10:34 has already passed today." / "Project Sync · 10:34 · the next one is Tomorrow at 10:34" / a 52 px "10:34 was scheduled" — three appearances of 10:34 in one card. At 390 `.moment-clock{display:none}`, so Now/Passed/Switched fall back to round 1's sentence-in-a-box with the right half empty. Evidence: `evidence/eval/slice-r2/shots/passed-1366.png`, `now-390.png`, `passed-390.png`.
7. **P2 (evidence gap, not a defect) — C18 is still BLOCKED.** Two more attempts this round: CDP `Page.setWebLifecycleState({state:"frozen"})` and a second tab brought to front in the same context; `document.hidden` stayed `false` and `visibilityState` `"visible"` in both. The background-tab behaviour remains unproven exactly as `evidence/slice/notes.md` says. Evidence: `evidence/eval/slice-r2/c18-hidden.json`.

## The four round-1 failures, re-tested

| # | Round-1 finding | Round-2 result | Evidence |
|---|---|---|---|
| C33 | "Start the runway" 19 px below 1366x625 | **FIXED** — at 1366x625 the name field, time field, all three chips, Start and Cancel are inside the first viewport (Start bottom 521.5, Cancel bottom 521.5, innerH 625); at 390x760 Start bottom 687.3, Cancel bottom 747.3. From the click to a running runway with my own event: **407 ms** at 1366, **371 ms** at 390, **0 wrong clicks**, no console errors | `shots/C33-form-1366.png`, `C33-form-390.png`, `contract-fixes.json` |
| C20 | "Use tomorrow" label with repeat on | **FIXED** — at Friday 09:00:10 with 08:55 and "Repeat on weekdays" ticked the primary reads **"Use the next weekday"**, nothing is saved until it is pressed, and pressing it stores `date 2026-12-14` (a Monday) with the runway "Budget review · Monday · 08:55 · 2 days 23 h 55 min". Repeat-off branch still reads "Use tomorrow" and saves `2026-12-12`; 00:10 entered at 23:49 is still accepted as "21 min" | `shots/C20-repeat-past-1366.png`, `C20-monday-runway-1366.png`, `C20-midnight-accept-1366.png`, `contract-fixes.json` |
| C26 | 22x22 checkbox inputs | **FIXED** — at 390x760 in every state every button, chip, switch and input measures ≥44x44 from `getBoundingClientRect` (checkboxes 44x44, chips 78x44, buttons 316x48, "Forget this event" 135x44, "Back to the runway" 151x44); no document or card overflow; smallest font 14 px; every primary above 760 | `states.json` (24 screenshots at both viewports), `shots/*-390.png` |
| C22 | 4th Tab stop loses the ring | **NOT FIXED** — see defect 1. Every other stop in every state at both viewports paints the 3 px teal ring; the drag is this one stop only | `shots/C22-time-focus-1366-3.png`, `time-stops.json` |

## Contract checks

All evidence paths are under `evidence/eval/slice-r2/`. Every line was executed in a real browser against the live URL.

| # | Result | What I observed | Evidence |
|---|---|---|---|
| C1 | **PASS** | h1, the 24-word subline (24 words counted), badge "Example", "Standup · 14:19", "12 min", "left until Standup", band with "Now" and "10 min", the sample line, "Preview the 10-minute cue"; every tracked rect inside 625; no shift over the next second; CLS 0.0013; warm load 157 ms | `shots/C1-landing-1366.png`, `landing.json` |
| C2 | **PASS** | preview in 65 ms; "Standup is in 10 minutes."; "This is a preview."; one instruction (40 chars, one full stop); one primary "Back to the runway"; no "I've switched" anywhere; card text identical at +1.5 s and +3.0 s; white surface | `shots/C2-preview-1366.png`, `landing.json` |
| C3 | **PASS** | Example badge, clock still 14:19, "12 min", `document.activeElement` is the preview button | `shots/C3-back-1366.png`, `landing.json` |
| C4 | **PASS** | "Vendor call" at 19:45 on the real clock → "34 min" vs 33.62 expected, badge "Your event", no "Example" in the body, "Saved in this browser only" | `shots/C4-own-event-realclock.png`, `c4.json` |
| C5 | **PASS** | over 60 s: marker moved 62 px vs 63 expected (error 0), fill end = marker (0 px), flag centre error 2 px, still the runway, 0 console errors | `c5-reduced.json`, `shots/timed-band-60s.png` |
| C6 | **PASS** | 14:19:58 runway → cue at page-clock 14:20:00.006, "Project Sync is in 10 minutes.", 0 navigations, no negative figure in 45 samples | `c6-samples.json`, `shots/timed-c6-cue.png` |
| C7 | **PASS** | real clock, event 11:15:00, computed lead 11:10:00, cue observed 11:10:00 **+811 ms**, 0 navigations | `c7-realclock.json`, `shots/timed-c7-realclock.png` |
| C8 | **PASS** | "Nice. You can close this tab.", state `switched`, one primary "Set the next event"; 0 live-region mutations and 0 state changes in the 60 s after | `regression.json`, `live-timing.json`, `shots/reg-switched.png` |
| C9 | **PASS** | "5 more minutes" → runway, flag "5 min", stored lead 5, figure still 10 min | `regression.json`, `shots/reg-snooze.png` |
| C10 | **PASS** | event entered through the UI with lead 15 → "Your event", "Preview the 15-minute cue"; preview reads "Design review is in 15 minutes." on white with one primary | `flows.json`, `states.json` |
| C11 | **PASS** | reload returns name, 15:30, lead 15, repeat true, no badge, exactly one key `time-runway/event-v1` with the same four values | `flows.json` |
| C12 | **PASS** | event 10 min ago → `now`, "Project Sync started 10 minutes ago.", one primary "Set the next event" | `states.json` (`now-1366`), `shots/now-1366.png` |
| C13 | **PASS** | `passed`, "10:34 has already passed today.", one primary "Use tomorrow" (+ a ghost "Choose another time"); after it "Tomorrow · 10:34" with "20 h 4 min" | `regression.json`, `states.json`, `shots/reg-tomorrow.png` |
| C14 | **PASS** | cue at 14:29:58 → `now` within 2 s, "Project Sync started just now.", one primary, live region text "Project Sync has started." | `regression.json`, `shots/reg-now-instant.png` |
| C15 | **PASS** | Friday 19:10, 18:00, repeat on → `passed`, card names Monday and 18:00, only primary "Use the next weekday"; after it "Monday · 18:00 · 2 days 22 h 50 min"; stored date 2026-12-14 is a Monday | `regression.json`, `states.json`, `shots/reg-monday.png` |
| C16 | **PASS** | the same stored event on Monday 17:40 → "Today · 18:00" "20 min"; at 17:50 the cue fires for the same stored `savedAt` | `completion.json`, `shots/C16-monday-1740.png` |
| C17 | **PASS** | 23:49:30 → "21 min"; 23:59:30 → "11 min"; a 21 s sample across midnight from 23:59:50 → `runway` → `cue` at +10 s, "Wind down is in 10 minutes.", event line stayed "00:10" while the runway was up, no figure near 1440, 0 errors | `c17-short.json`, `shots/C17-midnight-cue.png` |
| C18 | **BLOCKED** | `document.hidden` never true under CDP freeze or a second tab (see defect 7) | `c18-hidden.json` |
| C19 | **PASS** | empty name → "Give your event a name.", `aria-invalid="true"`, `aria-describedby="name-error"`, focus back, nothing stored; empty time → "Choose the time it starts.", name kept | `edge.json`, `shots/edge-empty-time.png` |
| C20 | **PASS** | both branches, see the table above | `contract-fixes.json`, `shots/C20-*.png` |
| C21 | **PASS** | 80 W's and 120 W's at 390: one line each (26 px = line height), no document or card overflow, full string in `title` and in storage | `edge.json`, `shots/edge-name-80-390.png`, `edge-name-120-390.png` |
| C22 | **FAIL** | everything passes — order matches visual order in all states at both viewports, Enter opens the form and focuses the name, Space and Enter activate chips, Enter in the name submits, Shift+Tab from "5 min" lands on the time input's last stop, 60 Tabs cycle 3 controls with no trap, the time control is a native `input[type=time]` reading typed "14:30" — **except the 4th stop inside the time field paints no app ring** (defect 1) | `contract-fixes.json`, `shift-tab.json`, `time-stops.json`, `shots/C22-time-focus-1366-3.png` |
| C23 | **PASS** | "Get ready" badge, one instruction, one primary "I've switched", "5 more minutes" a non-primary button, a "Back to the runway" link-styled button | `regression.json`, `shots/reg-cue-fired.png` |
| C24 | **PASS** | exactly one `[aria-live="polite"]`; 0 mutations in the 65 s of runway before the cue; exactly 1 at the cue ("Project Sync is in 10 minutes."); 0 in the 60 s after the acknowledgement; runway text has no "is in" | `live-timing.json` |
| C25 | **PASS** | reduced motion: transition-duration 0 s on fill, flag and card; fill 1.00 → 63.08 px over 60 s while the flag stays at 0.1692; cue on time | `c5-reduced.json` |
| C26 | **PASS** | 12 states × 2 viewports: every primary above 760 at 390, no overflow, no font under 14 px, every control ≥44x44, "Forget this event" 135x44 and "Back to the runway" 151x44 both underlined | `states.json` |
| C27 | **PASS** | 0 text elements below 4.5:1 across 24 state screenshots; the new clock figures are 16.49:1 (ink on white), 5.53:1 (cue ink on sand) and 6.2:1 (cue ink on white), their labels 5.96:1 | `states.json` |
| C28 | **PASS** | cue card `rgb(251, 241, 222)`, sentence and instruction `rgb(138, 85, 16)`; no other screen's card uses sand | `regression.json`, `states.json` |
| C29 | **PASS** | chime on: 1 AudioContext, `start` at 0 and 0.22, `stop` at 0.28 and 0.5, `data-chime-count` "1", switch still true after a reload; chime off: 0 AudioContexts and 0 starts through preview → cue | `chime-probe.json`, `regression.json` |
| C30 | **PASS** | with `localStorage` throwing, the form, runway and cue render, exactly one "won't remember" sentence, 0 console/page errors | `regression.json`, `shots/reg-storage-blocked.png` |
| C31 | **PASS** | 0 permission queries, 0 `beforeinstallprompt`, no account wording, only `time-runway/event-v1` | `flows.json` |
| C32 | **PASS** | one origin only in the request log; with every `.woff2` aborted the flow completes and the smallest font is 14 px | `network.json`, `completion.json`, `shots/C32-font-aborted.png` |
| C33 | **PASS** | see the table above | `contract-fixes.json`, `shots/C33-*.png` |
| C34 | **PASS** | "Yes, forget" → Example badge, "12 min", key null, focus on "Use my own event" | `regression.json`, `shots/reg-forgotten.png` |
| C35 | **PASS** | "Keep" → storage kept, "Your event" with the saved name, focus back on "Forget this event" | `regression.json`, `shots/reg-forget-open.png` |
| E1 | **PASS** | the Example left open 130 s at 15:00 never leaves the runway and still reads a live 12-minute window ("12 min") | `example-watch.json`, `shots/edge-example-after.png` |
| E2 | **PASS** | choosing 15 through the UI sets the flag "15 min", the stored lead and "Preview the 15-minute cue" | `completion.json` |
| E3 | **PASS** | a 3-minute event with a 10-minute lead lands straight on the cue: "Handover is in 3 minutes.", only filled button "I've switched" | `completion.json`, `shots/E3-three-minutes.png` |
| E4 | **PASS** | `<script>alert(1)</script> and a "quote"` renders literally in the line, the caption and `title`, 0 script nodes inside `#app`, no dialog, round-trips in storage | `edge.json`, `shots/edge-xss.png` |

Extra edge probes this round: double-click on "Start the runway" saves once and lands on the runway; a reload mid-flow keeps the saved event; a refresh with a half-typed form returns to the Example with nothing saved; at 683x313 CSS px (200 % zoom of 1366x625) there is no horizontal overflow and the page remains usable by scrolling. A fresh tab has no previous history entry, so Back leaves the app to `about:blank`; that is browser behaviour, not a defect, and the page cannot be broken through it. Evidence: `edge.json`, `shots/edge-zoom200.png`.

## Product use (representative case)

- **PASS** — I re-ran `project/spec.md` 29–32 independently, not the bundled Example. At `?at=14:08:00` I opened the live URL, clicked "Use my own event", typed **"Budget review"** at **14:30**, left the 10-minute lead, ticked "Repeat on weekdays", and pressed "Start the runway" (372 ms). The runway showed "Your event · 22 min" at 14:08. One navigation later, with the clock at 14:19:58 (same profile, same stored event, nothing re-entered), the card turned to the cue with **"Budget review is in 10 minutes."**, the live region announced it once, and the state never sampled a negative figure.
- **Payoff against the current workflow** (spec 28): the researched baseline is a phone alarm set by hand or an installed planner that needs setup and calendar access. In this run the same cue arrived inside the same tab, on the same machine, with no account, no permission prompt and no second device; the remaining time was a figure and a proportion of the band the whole time; "I've switched" ended the task with "Nice. You can close this tab." The real-clock half of the promise is separately observed: an event 6 minutes ahead fired its cue **811 ms** after the computed lead with **0 reloads** (C7).
- **Follow-on reuse:** after the acknowledgement I loaded the same profile at Monday 2026-12-14 14:19:30 — the stored event (same `savedAt`) showed "11 min", and at 14:20 the cue fired again with no re-entry. The weekday promise in spec 32 holds without a person's own input being repeated.
- **What would falsify it** (spec 31): a cue more than 60 s late (no: 0.811 s), a cue that needs a reload (no: 0 navigations), a figure that disagrees with the clock (no: 34 vs 33.62, 20 vs 20, 21 vs 21), or a first-time visitor who cannot say what the page is for (no). The one thing that did get falsified inside the promise is cosmetic: the 24–48 h figure prints "1 days" (defect 2).
- **Assumption, labelled:** adoption is not tested. Nothing here shows that a time-blind adult reads the cue as a permission to switch; it shows the mechanism works and is observable.
- Evidence: `evidence/eval/slice-r2/shots/PU-1-entered-1408.png`, `PU-2-cue-1420.png`, `PU-3-switched.png`, `PU-4-monday-runway.png`, `PU-5-monday-cue.png`, `product-use.json`, `c7-realclock.json`.

## Stranger test

Limitation stated up front: I read round 1's report and `design/ux-contract.md` before opening the page this round, so my "5 second" reading is not a blind read. What follows is a clean-profile first visit (no seed, no source reading during the walk) whose measurable parts — hesitations, wrong clicks, time to result — are independent of what I already knew.

**My reading of the first screen:** "A single page that counts down to your next event as a big number and a bar, with a ten-minute warning before it." That matches the pitch in `project/brief.md`.

Task from `design/ux-contract.md` 68: "You have a project sync at 14:30 today and you want a warning ten minutes before it. Set that up, then check what the page shows when the warning arrives." Run at `?at=13:50` (the real local clock was ~19:00, which makes the task's own 14:30 already past; the app's correct "already passed" answer is covered by C20).

| t | what happened (keyboard only) | hesitation |
|---|---|---|
| 0.0 s | page opened; h1, subline, Example card, "12 min", band, one teal "Preview the 10-minute cue", one underlined "Use my own event" | — |
| 0.2 s | Tab 1 → preview button; Tab 2 → "Use my own event"; Enter opens the form focused on "Event name" | **1**: the loudest button is the preview, while this task needs the quieter link. A mouse user is likely to click the primary first, watch the preview, and come back. |
| 0.3 s | form: "Event name", "Time it starts", "Get ready before" 5/10/15 (10 selected), two switches, "Start the runway", "Cancel" — all inside 625 at 1366 and inside 760 at 390 | none — every label is the user's own words |
| 0.4 s | typed "Project sync", Tab, typed "14:30", Tab, Enter → runway "Project sync · 14:30", "Your event", "40 min", "Saved in this browser only" | none |
| 0.6 s | "Preview the 10-minute cue" → "Project sync is in 10 minutes. / Finish the sentence, then close the tab. / This is a preview. / Back to the runway" | none; the preview is honestly labelled |

0 wrong clicks, 1 hesitation, result in 1.4 s of interaction at 1366x625; identical timeline at 390x760. Evidence: `stranger-task.json`, `shots/st-1366-1-landing.png` … `st-1366-4-cue.png`, `st-390-*.png`, `stranger-first-look.json`.

One honest note, unchanged from round 1: the *fired* warning cannot be reached from the UI in under two minutes — the only instant path is the preview, and the `?at=` clock is evaluation-only. A judge who wants to see the transition must use the preview, or wait.

## Design review

Against `design/direction.md`: the direction is still executed, not just cited — warm stone ground, one 816 px white card inside an 880 px column (32 px padding), one teal accent with one job, sand reserved for the fired cue (verified by computed colour on every state), Atkinson Hyperlegible Next with the mono cut only on figures and clock times, 17 px body, nothing below 14 px, no icon soup, no dashboard. This round added real work: a two-column field row, a designed switch, a teal tile for the wordmark, a paired clock figure on the moment cards, and the "Get ready" badge now matches the other pills instead of being loose amber text. The band remains the product's own object and the thing a screenshot would be recognised by.

Side by side with `taste/mine/` (chatgpt-web, kiro-site, kiro-docs) at 1366x625 and 390x760: **it still looks less finished than the references.** The references have a navigation row with real spacing, a display headline at 60 px with tight tracking, a hero panel containing the actual product UI, a mascot or a designed mark, and controls that look drawn by the same hand as everything else. Time Runway has one 34 px headline, a lot of flat warm space, and three places where a designer would stop: the wordmark is a generic clock glyph in a teal disc; the form's switches are bare 44 px rounded squares that overlap their own labels by 2 px (defect 3); and the moment cards repeat the same clock time three times in one card while the phone hides the clock column altogether (defect 6). The headline figure "1 days 0 h 10 min" (defect 2) is the kind of error that would not survive a design review at a funded company.

Three most generic or hand-made things: (1) the clock-glyph-in-a-circle wordmark; (2) the form's checkbox squares and the native time field with a "--:-- --" placeholder inside an otherwise bespoke system; (3) the duplicated clock facts on Now/Passed/Switched. No illustration is used, so the model-drawn-imagery cap does not apply, and the primary action is above the fold at 1366x625 (bottom 514 on the landing, 521.5 in the form).

**Design 3** (coherent, follows the direction, visibly less finished than the references — the same score as round 1, with real progress inside the band). **Originality 3**, capped by design; the band, the one-sand-state rule and the "one event, one page" framing are genuine decisions, but type and layout are still inherited from the references.

## Truth review

- Every number is computed from `Date.now()`; the only hard-coded content is the bundled Example, which is labelled "Example" and carries "This is a sample. Your own event stays in this browser." I left it open for 130 s and it regenerated its window without ever pretending to be a meeting (E1).
- The chime is real Web Audio (spy-verified, 2 oscillators, 0.5 s), off by default, swallowed when blocked. No analytics, one localStorage key, no account, no permission prompt, one origin in the request log.
- On-screen claims are true: "No account. Nothing leaves this browser.", "Saved in this browser only", "This is a preview.", and the prior-art line names real products and claims no first.
- The one overstatement I found is not on screen: the round-1 fix note says the time field's ring "stays while the native control's internal AM/PM segment has focus". It does not (defect 1). It is in `evidence/slice/notes.md`, not in public copy, so it costs nothing on the truth score — but the note must not be repeated in the README or the video.
- Still open, as in round 1: there is no `README.md` (required at submission by `project/config.json`) and `project/claims.md` has no rows, so the on-screen claims are not yet backed by a ledger check. Truth 4, not 5.

## Measurements

`node scripts/browser/probe.mjs https://hack4service-neurohack.vercel.app --out evidence/eval/slice-r2` → **PROBE OK (0 warnings)**: console errors 0, failed requests 0, `overflowX` false at 1440x900, 1366x625 and 390x844, text under 14 px 0 %, low-contrast share 0, monospace share 3.8 %, all-caps share 6.8 % (sentence-initial capitals only), 2 controls and both in fold, 98–104 words above the fold, cold load 2.17 s and warm 157 ms.

My own pass: 24 full-state screenshots (12 screens × 2 viewports) with per-text-node contrast (0 samples below 4.5:1), the same 24 checked for overflow, font size and 44 px targets, 60 s of band geometry, one real-clock cue run (+811 ms), one 130 s Example watch, one 21 s midnight crossing, and seven hostile/edge probes (empty name, empty time, 80- and 120-character names, script-and-quote name, double submit, refresh mid-form, 200 % zoom).

## What to fix first

1. **One line, and the verdict flips:** add `input[type="time"]:focus-within { outline: 3px solid var(--focus-ring); outline-offset: 2px; }` in `src/styles/app.css` (or change the existing `:focus` rule to `:focus-within`). Then re-run C22 at both viewports on the four internal stops. Do not claim this is fixed until `getComputedStyle(document.activeElement).outlineStyle` reads `solid` on the 4th stop.
2. **"1 days" → "1 day"** in `formatRemaining()` (`src/time.ts` 59) plus a unit test at 24 h 10 min and 47 h 59 min. It is the biggest number on the page.
3. **Give the switch a positive gap and a tick that reads as a tick** — drop `margin: 0 -10px 0 0` in favour of `margin-right: 8px` (or a 8 px flex gap), and make the unticked box visually lighter/smaller than the 44 px hit area so it stops looking like an empty text input.

Then, for design: stop printing the same clock three times on the moment cards (drop the "· 10:34" from the sub-line, or drop the sub-line), and at 390 keep a small clock chip instead of hiding the column; and make "Choose another time" fill the next occurrence like its siblings. And prove C18 on a real machine with two tabs before any background-behaviour claim reaches the README or the video.

## Evidence

- `evidence/eval/slice-r2/latest.json`, `desktop-*.png`, `laptop-*.png`, `mobile-*.png` — probe
- `stranger-first-look.json`, `stranger-task.json`, `shots/stranger-1366.png`, `stranger-390.png`, `shots/st-1366-*.png`, `st-390-*.png`
- `contract-fixes.json` — C20, C22, C26, C33
- `time-stops.json`, `a11y-names.json`, `shift-tab.json` — the focus-ring failure, accessible names, Shift+Tab
- `states.json` — 24 state screenshots, contrast, targets, overflow (`shots/runway-*`, `form-*`, `cue-*`, `now-*`, `passed-*`, `switched-*`, `forget-*`)
- `regression.json`, `live-timing.json` — C8, C9, C13, C14, C15, C23, C24, C27, C28, C30, C34, C35
- `landing.json`, `c4.json`, `c5-reduced.json`, `c6-samples.json`, `c7-realclock.json`, `c17-short.json`, `example-watch.json`, `completion.json` — C1–C7, C16, C17, C32, E1–E3
- `edge.json`, `shots/edge-*.png` — C19, C21, E4, double click, refresh, 200 % zoom
- `chime-probe.json` — C29 (the first spy harness in `regression.json` was faulty; this is the clean, twice-reproduced run)
- `flows.json`, `bug-1-days.json`, `shots/bug-1-days-*.png` — next-occurrence paths, C10, C11, C31, defect 2
- `product-use.json`, `shots/PU-*.png` — the representative case and the Monday reuse
- `c18-hidden.json` — C18 attempts
- Scripts: `evaluation/scripts/r2-stranger.mjs`, `r2-stranger-task.mjs`, `r2-states.mjs`, `r2-contract.mjs`, `r2-time-stops.mjs`, `r2-regress.mjs`, `r2-chime.mjs`, `r2-edge.mjs`, `r2-timed.mjs`, `r2-product-use.mjs`, `r2-names.mjs`, `r2-landing.mjs`, `r2-c4.mjs`, `r2-flows.mjs`, `r2-completion.mjs`, `r2-one-day.mjs`, `r2-shift-tab.mjs`
