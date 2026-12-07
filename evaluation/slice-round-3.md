# Evaluation: slice round 3

- contract: slice
- round: 3
- verdict: PASS
- scores: function=4 clarity=4 design=3 originality=3 craft=3 truth=4
- p0: 0
- p1: 0
- stranger_test: PASS
- product use: PASS
- reviewed slice digest: 6c5afd3d8085f1bf50c7e5e67aa333d6fc257c5e8cd4d1b81ef552c11b218cdf
- builder_model: not recorded in the repo (commits authored `builder <builder@local>`)
- evaluator_model: fireworks/nexus

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

Round 3 ran against the live URL `https://hack4service-neurohack.vercel.app` (HTTP 200, `project/config.json`) after commit `e98719fb`, deployed assets `assets/index-BNfYBBVD.css` and `assets/index-BrN-bfO4.js` (I fetched both and matched the fixes in them). Every measurement below came from my own Playwright scripts in `evaluation/scripts/r3-*.mjs`; `scripts/browser/slice-check.mjs` and its 99/99 were not used as evidence.

**Result in one line: the one line that kept round 2 at FAIL (C22, the time field's fourth Tab stop) is fixed and the fix is visible, not just computed; the "1 days" figure, the checkbox/label overlap, the Passed "Choose another time" path, the mobile error-state Cancel and the triplicated clock are all fixed; all 35 gradeable contract lines and 4 listed edge cases pass in a real browser at both viewports. The single contract line that is still not shown to pass is C18 (background tab), which no headless Chromium on this machine can exercise — `document.hidden` cannot be made true, as in rounds 1 and 2. I added the strongest partial proof available and have scored function 4 on the 34 lines I could observe, with C18 still BLOCKED and filed.**

## Round-2 findings, re-tested

| # | Round-2 finding | Round-3 result | Evidence |
|---|---|---|---|
| 1 | The time field lost its ring on the 4th Tab stop (C22) | **FIXED.** `input[type=time]:focus,input[type=time]:focus-within{outline:3px solid var(--focus-ring);outline-offset:2px}` is deployed. At 1366x625 and 390x760, empty and `08:55` filled, all four internal stops report the input painting `3px solid rgb(15,107,99)` with `:focus-within` true, and the cropped screenshots show the teal ring around the whole field on stop 4. The tab walk also shows stop 4 → "5 min" chip keeps its own ring | `evidence/eval/slice-r3/time-stops.json`, `evidence/eval/slice-r3/shots/time-stop-1366-filled-3.png`, `evidence/eval/slice-r3/shots/time-stop-390-empty-3.png`, `evidence/eval/slice-r3/contract-fixes.json` |
| 2 | "1 days 0 h 10 min" | **FIXED.** The exact repro (cue → "I've switched" → "Set the next event" → "Start the runway") now reads **"1 day 0 h 10 min"** at 1366 and 390; a 48 h 10 min interval reads **"2 days 0 h 10 min"** | `evidence/eval/slice-r3/one-day.json`, `evidence/eval/slice-r3/shots/one-day-390.png`, `evidence/eval/slice-r3/shots/two-days-1366.png` |
| 3 | 44x44 checkbox overlapped its label by 2 px and read as an empty input | **FIXED.** The negative margin is gone and `.switch` uses `gap:10px`: box right edge 352 → label left 362 (gap **+10 px**) at 1366, 81 → 91 at 390; clicking the label still toggles it; a checked box now shows the teal tint and a tick glyph | `evidence/eval/slice-r3/a11y-names.json`, `evidence/eval/slice-r3/shots/form-1366.png`, `evidence/eval/slice-r3/shots/form-past-repeat-390.png` |
| 4 | Passed → "Choose another time" prefilled the time that had passed | **FIXED.** `data-action="open-form"` in the passed state now opens the form with the same name and `10:34` aimed at the next occurrence; one submit saves `date 2026-12-12` and the runway reads "Tomorrow · 10:34" with no error shown | `evidence/eval/slice-r3/flows.json`, `evidence/eval/slice-r3/shots/flow-passed-chosen-1366.png`, `evidence/eval/slice-r3/shots/flow-passed-saved-1366.png` |
| 5 | At 390 the form's Cancel fell below 760 in the error states | **FIXED.** Start (flex 2) and Cancel (flex 1) share one row: empty-name error Start/Cancel bottom **715**, past-time error bottom **719**, both inside 760; both 48-52 px tall | `evidence/eval/slice-r3/states.json` (`form-empty-error-390`, `form-past-repeat-390`), `evidence/eval/slice-r3/shots/form-empty-error-390.png`, `evidence/eval/slice-r3/shots/form-past-repeat-390.png` |
| 6 | The moment cards printed the clock three times and hid it at 390 | **FIXED with one residue (P3, below).** The clock appears once per card in a `.moment-clock` block labelled "tomorrow", "next Monday", "today", "starts at" or "was scheduled"; at 390 it moves above the sentence and is visible again; contrast 16.49:1 figure / 5.96:1 label on white, 5.53:1 on the sand cue | `evidence/eval/slice-r3/moment-cards.json`, `evidence/eval/slice-r3/shots/moment-*.png`, `evidence/eval/slice-r3/shots/switched-390.png` |
| 7 | C18 background-tab behaviour unproven | **STILL BLOCKED** — see the evidence gap below. Two new methods added, both fail to make `document.hidden` true in headless Chromium | `evidence/eval/slice-r3/c18-hidden.json`, `evidence/eval/slice-r3/c18-partial.json` |

## Defects first

1. **P2 (evidence gap, not a reproduced defect) — C18 cannot be observed on this machine.** `document.hidden` stays `false` and `visibilityState` `"visible"` under CDP `Page.setWebLifecycleState{frozen}` and with a second tab brought to front; there is no display server here (`xvfb-run`, `Xvfb` and a system Chrome are absent), so a headed two-tab run is impossible. What I could prove instead: seed an event whose lead instant falls inside a 30 s main-thread block (the same effect as a throttled background tab), dispatch a bubbling `visibilitychange`, and read `#app[data-state]` on the next animation frame — it is already `cue`, the card reads "Throttle test is in 15 minutes." from the real clock, the live region holds exactly that sentence, 0 errors. The recovery path works; the browser-level hidden transition is still unproven. Evidence: `evidence/eval/slice-r3/c18-hidden.json`, `evidence/eval/slice-r3/c18-partial.json`, `evidence/eval/slice-r3/shots/C18-after-throttle.png`.
2. **P3 — the Switched card still prints its clock twice.** Card reads "Nice. You can close this tab." / "Project Sync · **14:30**" / big "**14:30** was scheduled". Now and Passed no longer duplicate (Now: name + clock once; Passed: the contract's sentence plus one clock), so the Switched sub-line's `· 14:30` is the leftover. Cosmetic; nothing is ambiguous. Evidence: `evidence/eval/slice-r3/moment-cards.json` (`switched-1366`: occurrences=2), `evidence/eval/slice-r3/shots/switched-390.png`.
3. **P3 — the native time field renders 12-hour AM/PM inside a 24-hour product.** On this en-US locale the form shows `08 : 55 AM` and the `-- : -- --` placeholder while the error text, card and band all say `08:55`. Locale-driven, cannot be fixed without replacing the native control the contract requires; it needs one line in the README rather than a code change. Evidence: `evidence/eval/slice-r3/shots/form-past-repeat-390.png`, `evidence/eval/slice-r3/shots/time-stop-1366-filled-3.png`.
4. **P3 — the two switches are still 44 px visual squares.** The gap and the tick are fixed, but an unticked switch is a 44x44 bare rounded square whose row is only 44 px tall, so it still reads chunkier than the rest of the form. Meeting C26's 44 px hit area does not require a 44 px drawn box; an 18-22 px box inside a 44 px label would keep the target and lose the weight. Evidence: `evidence/eval/slice-r3/shots/form-1366.png`, `evidence/eval/slice-r3/shots/form-empty-error-390.png`.
5. **P3 (carried, unchanged) — no `README.md` and an empty `project/claims.md`.** Both are required at submission by `project/config.json` and the truth anchor 5. Not a slice contract line; it keeps truth at 4. Evidence: repo root, `project/claims.md` 10 lines (header only).

## Contract checks

Every evidence path below is repo-relative and under `evidence/eval/slice-r3/`. Every line was executed in a real browser against the live URL this round.

| # | Result | What I observed | Evidence |
|---|---|---|---|
| C1 | **PASS** | h1, the 24-word subline, badge "Example", "Standup · 14:19", "12 min", "left until Standup", band with "Now" + "10 min", the sample line, "Preview the 10-minute cue"; card bottom 573, primary bottom 514 inside 625; no shift over 1 s; CLS 0.00125 | `evidence/eval/slice-r3/shots/C1-landing-1366.png`, `evidence/eval/slice-r3/landing.json` |
| C2 | **PASS** | preview in 66-68 ms; "Standup is in 10 minutes."; "This is a preview."; one instruction 39 chars ending in one full stop; one primary "Back to the runway"; no "I've switched"; text identical at +1.5 s and +3.0 s; white surface | `evidence/eval/slice-r3/shots/C2-preview-1366.png`, `evidence/eval/slice-r3/landing.json` |
| C3 | **PASS** | Example badge, clock still 14:19, "12 min", focus on "Preview the 10-minute cue" | `evidence/eval/slice-r3/shots/C3-back-1366.png`, `evidence/eval/slice-r3/landing.json` |
| C4 | **PASS** | real clock, "Vendor call" at 19:50 → figure 31 min vs 30.44 expected; second run 19:55 → 36 vs 35.36; "Your event", no "Example" in the body, "Saved in this browser only" | `evidence/eval/slice-r3/c4.json`, `evidence/eval/slice-r3/shots/C4-own-event-realclock.png` |
| C5 | **PASS** | 60 s: marker moved 62 px vs 63 expected (error 0), fill end = marker (0 px), flag centre 2 px from `1 - 10/12`, still the runway, 0 errors | `evidence/eval/slice-r3/c5-reduced.json` |
| C6 | **PASS** | 14:19:58 runway → cue at the 14:20:00 boundary with "Project Sync is in 10 minutes.", 0 navigations, no negative figure in 45 samples | `evidence/eval/slice-r3/c6-samples.json`, `evidence/eval/slice-r3/shots/timed-c6-cue.png` |
| C7 | **PASS** | real clock: event 11:28:00, computed lead 11:23:00, cue observed 11:23:00 **+729 ms**, 0 navigations | `evidence/eval/slice-r3/c7-realclock.json`, `evidence/eval/slice-r3/shots/timed-c7-realclock.png` |
| C8 | **PASS** | "Nice. You can close this tab.", state `switched`, one primary "Set the next event"; 0 live-region mutations and 0 state changes in the 60 s after | `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/live-timing.json`, `evidence/eval/slice-r3/shots/reg-switched.png` |
| C9 | **PASS** | "5 more minutes" → runway, flag "5 min", stored lead 5, figure 10 min, preview label now "Preview the 5-minute cue" | `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/shots/reg-snooze.png` |
| C10 | **PASS** | event with lead 15 → "Your event", "Preview the 15-minute cue"; preview "Design review is in 15 minutes." on white, one primary | `evidence/eval/slice-r3/flows.json`, `evidence/eval/slice-r3/states.json` |
| C11 | **PASS** | reload returns name, 15:30, lead 15, repeat true, no badge; exactly one key with the same values | `evidence/eval/slice-r3/flows.json` |
| C12 | **PASS** | event 10 min ago → `now`, "Project Sync started 10 minutes ago.", one primary "Set the next event" | `evidence/eval/slice-r3/states.json` (`now-1366`), `evidence/eval/slice-r3/shots/now-1366.png` |
| C13 | **PASS** | `passed`, "10:34 has already passed today.", primary "Use tomorrow"; after it "Tomorrow · 10:34" with "20 h 4 min" | `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/states.json`, `evidence/eval/slice-r3/shots/reg-tomorrow.png` |
| C14 | **PASS** | cue at 14:29:58 → `now` within 2 s, "Project Sync started just now.", one primary, live region "Project Sync has started." | `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/shots/reg-now-instant.png` |
| C15 | **PASS** | Friday 19:10, 18:00, repeat on → `passed`, card names Monday and 18:00, only primary "Use the next weekday"; after it "2 days 22 h 50 min"; stored date 2026-12-14 is a Monday | `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/states.json`, `evidence/eval/slice-r3/shots/reg-monday.png` |
| C16 | **PASS** | the same stored event on Monday 17:40 → "20 min"; at 17:50 the cue fires for the same `savedAt` | `evidence/eval/slice-r3/completion.json`, `evidence/eval/slice-r3/shots/C16-monday-1740.png` |
| C17 | **PASS** | 23:49:30 → "21 min"; 23:59:30 → "11 min"; 56 samples at 250 ms from 23:59:50 → `runway` → `cue` at the 00:00:00 boundary, "Wind down is in 10 minutes.", cue clock "00:10 today", no figure near 1440, 1 live mutation, 0 negative, 0 navigations | `evidence/eval/slice-r3/c17-midnight.json`, `evidence/eval/slice-r3/shots/C17-midnight-cue.png` |
| C18 | **BLOCKED** | `document.hidden` never true here (two methods). Partial: after a 30 s timer block across the lead instant, the first state read on the next frame after a bubbling `visibilitychange` is `cue` with the correct sentence and one live announcement | `evidence/eval/slice-r3/c18-hidden.json`, `evidence/eval/slice-r3/c18-partial.json`, `evidence/eval/slice-r3/shots/C18-after-throttle.png` |
| C19 | **PASS** | empty name → "Give your event a name.", `aria-invalid="true"`, `aria-describedby`, focus back, nothing stored; empty time → "Choose the time it starts.", name kept | `evidence/eval/slice-r3/edge.json`, `evidence/eval/slice-r3/shots/edge-empty-time.png` |
| C20 | **PASS** | repeat off: "08:55 has already passed today.", nothing saved, primary "Use tomorrow" → saves 2026-12-12; repeat on: primary "Use the next weekday" → saves 2026-12-14 and reads "Monday · 08:55"; 00:10 at 23:49 accepted as 21 min | `evidence/eval/slice-r3/contract-fixes.json`, `evidence/eval/slice-r3/shots/C20-*.png` |
| C21 | **PASS** | 80 and 120 W's at 390: one line each (26 px = line height), no document or card overflow, full string in `title` and storage | `evidence/eval/slice-r3/edge.json`, `evidence/eval/slice-r3/shots/edge-name-80-390.png`, `evidence/eval/slice-r3/shots/edge-name-120-390.png` |
| C22 | **PASS** | all four internal stops of the time field paint the 3 px teal ring at both viewports, empty and filled (computed `3px solid rgb(15,107,99)`, `:focus-within` true, visible in the cropped screenshots); Enter opens the form and focuses the name; Space and Enter activate chips; Enter in the name submits; 60 Tabs cycle 3 controls with no trap; Shift+Tab from the first chip returns into the time field in 10/10 keyboard-only runs | `evidence/eval/slice-r3/time-stops.json`, `evidence/eval/slice-r3/contract-fixes.json`, `evidence/eval/slice-r3/shift-tab-keyboard.json`, `evidence/eval/slice-r3/shots/time-stop-*.png` |
| C23 | **PASS** | "Get ready" badge, one instruction, one primary "I've switched", "5 more minutes" a non-primary button, a "Back to the runway" link-styled button | `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/shots/reg-cue-fired.png` |
| C24 | **PASS** | exactly one `[aria-live="polite"]`; 0 mutations in 65 s of runway before the cue; exactly 1 at the cue; 0 in the 60 s after the acknowledgement; runway text has no "is in" | `evidence/eval/slice-r3/live-timing.json` |
| C25 | **PASS** | reduced motion: 0 s transitions on fill, flag and card; fill 1.00 → 63.08 px over 60 s while the flag stays 0.1692; cue on time | `evidence/eval/slice-r3/c5-reduced.json` |
| C26 | **PASS** | 12 states × 2 viewports: every primary above 760 at 390 (largest bottom 719), no overflow, no font under 14 px, every button/chip/switch/input ≥44x44, Cancel inside the fold in both error states | `evidence/eval/slice-r3/states.json`, `evidence/eval/slice-r3/shots/*-390.png` |
| C27 | **PASS** | 0 text elements below 4.5:1 across 24 state screenshots; band boundary 1 px `rgb(91,102,98)` = 5.96:1 on white and the teal fill 6.31:1 on white; the clock figure 16.49:1 (white), 5.53:1 (sand), labels 5.96:1 / 5.53:1 | `evidence/eval/slice-r3/states.json`, `evidence/eval/slice-r3/moment-cards.json` |
| C28 | **PASS** | cue card `rgb(251, 241, 222)` with sentence and instruction `rgb(138, 85, 16)`; no other state's card uses sand | `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/states.json` |
| C29 | **PASS** | chime on: 1 AudioContext, `start` at 0 and 0.22, `stop` at 0.28 and 0.5, `data-chime-count` "1", switch still true after a reload; chime off: 0 AudioContexts and 0 starts through preview → cue | `evidence/eval/slice-r3/chime-probe.json`, `evidence/eval/slice-r3/regression.json` |
| C30 | **PASS** | with `localStorage` throwing, form, runway and cue render, exactly one "won't remember" sentence, 0 console/page errors | `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/shots/reg-storage-blocked.png` |
| C31 | **PASS** | 0 permission queries, 0 `beforeinstallprompt`, no account wording, only `time-runway/event-v1` | `evidence/eval/slice-r3/flows.json` |
| C32 | **PASS** | one origin only in the request log; with every `.woff2` aborted the flow completes and the smallest font is 14 px | `evidence/eval/slice-r3/network.json`, `evidence/eval/slice-r3/completion.json`, `evidence/eval/slice-r3/shots/C32-font-aborted.png` |
| C33 | **PASS** | 1366x625: name, time, all three chips, Start and Cancel inside the viewport (Start/Cancel bottom 521.5); 390x760: bottom 687.3; click → runway with my own event in 398 ms / 363 ms, 0 wrong clicks | `evidence/eval/slice-r3/contract-fixes.json`, `evidence/eval/slice-r3/shots/C33-form-*.png` |
| C34 | **PASS** | "Yes, forget" → Example badge, "12 min", key null, focus on "Use my own event" | `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/shots/reg-forgotten.png` |
| C35 | **PASS** | "Keep" → storage kept, "Your event" with the saved name, focus back on "Forget this event" | `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/shots/reg-forget-open.png` |
| E1 | **PASS** | the Example left open 130 s at 15:00 never leaves the runway and still reads a live "12 min" | `evidence/eval/slice-r3/example-watch.json`, `evidence/eval/slice-r3/shots/edge-example-after.png` |
| E2 | **PASS** | choosing 15 through the UI sets flag "15 min", stored lead and "Preview the 15-minute cue" | `evidence/eval/slice-r3/completion.json` |
| E3 | **PASS** | a 3-minute event with a 10-minute lead lands straight on the cue: "Handover is in 3 minutes.", only filled button "I've switched" | `evidence/eval/slice-r3/completion.json`, `evidence/eval/slice-r3/shots/E3-three-minutes.png` |
| E4 | **PASS** | `<script>alert(1)</script> and a "quote"` renders literally in the line, caption and `title`, 0 script nodes inside `#app`, no dialog, round-trips in storage | `evidence/eval/slice-r3/edge.json`, `evidence/eval/slice-r3/shots/edge-xss.png` |

Extra probes this round: double-click on "Start the runway" saves once; a reload mid-flow keeps the saved event; a refresh with a half-typed form returns to the Example with nothing saved; every request delayed 1.2 s still renders the runway with the primary above the fold in 3.8 s; at 683x313 CSS px (200 % zoom) there is no horizontal overflow. Back from a fresh tab leaves to `about:blank` (no earlier history entry) — browser behaviour, not a defect. Evidence: `evidence/eval/slice-r3/edge.json`, `evidence/eval/slice-r3/c18-partial.json`, `evidence/eval/slice-r3/shots/slow-network.png`, `evidence/eval/slice-r3/shots/edge-zoom200.png`.

Two harness notes, so the builder does not chase them: (a) round 3's first `time-stops` run recorded the name field as stop 0 in one of four configurations — my `page.focus()` raced the app's own requestAnimationFrame focus; the re-run is 4/4 and the keyboard Tab walk is 4/4. (b) `page.focus()` + an immediate Shift+Tab sometimes leaves the page to chrome (1 of 4 runs); with real keyboard navigation the same sequence returns into the time field 10/10 times at both viewports.

## Product use (representative case)

- **PASS** — I re-ran `project/spec.md` 29–32 independently, not the bundled Example. At `?at=14:08:00` on a clean profile I opened the live URL, clicked "Use my own event", typed **"Budget review"** at **14:30**, left the 10-minute lead, ticked "Repeat on weekdays" and pressed "Start the runway" (**333 ms**). The runway read "Your event · 22 min". Same profile, one navigation later at 14:19:58 with nothing re-entered, the card became the sand cue reading **"Budget review is in 10 minutes."**, the live region announced exactly that, and the state changed once (`runway → cue`) with no negative figure.
- **Payoff against the current workflow** (spec 28: a phone alarm set by hand, or a planner that needs install and calendar access): the cue arrived inside the same tab on the same machine with no account, no permission prompt and no second device; the gap was a figure and a proportion of the band the whole time; "I've switched" ended the task with "Nice. You can close this tab." The real-clock half is separately observed: an event 6 minutes ahead fired **729 ms** after the computed lead with 0 reloads (C7).
- **Follow-on reuse:** the same profile loaded at Monday 2026-12-14 14:19:30 showed the saved event with "11 min" (same `savedAt`), and at 14:20 the cue fired again with no re-entry — the weekday promise holds.
- **What would falsify it** (spec 31): a cue more than 60 s late (no: 0.729 s), a cue that needs a reload (no: 0 navigations), a figure that disagrees with the clock (no: 34/33.62, 31/30.44, 36/35.36, 21, 20, 10), or a first-time visitor who cannot say what the page is for (no). Nothing inside the promise was falsified this round; the 24-48 h figure that was wrong in round 2 now reads "1 day 0 h 10 min".
- **Assumption, labelled:** adoption is not tested. Nothing here shows that a time-blind adult reads the cue as permission to switch; it shows the mechanism works and is observable.
- Evidence: `evidence/eval/slice-r3/product-use.json`, `evidence/eval/slice-r3/shots/PU-1-entered-1408.png`, `evidence/eval/slice-r3/shots/PU-2-cue-1420.png`, `evidence/eval/slice-r3/shots/PU-3-switched.png`, `evidence/eval/slice-r3/shots/PU-4-monday-runway.png`, `evidence/eval/slice-r3/shots/PU-5-monday-cue.png`, `evidence/eval/slice-r3/c7-realclock.json`.

## Stranger test

Limitation stated up front: I read rounds 1-2 and `design/ux-contract.md` before opening the page, so this is not a blind first look. The measurable parts below (hesitations, wrong clicks, time to result) come from a clean-profile keyboard-only run at `?at=13:50`, so the task's own 14:30 is ahead.

**My reading of the first screen:** "One page that counts down to your next event as a big number and a bar, with a ten-minute warning before it." It matches the pitch in `project/brief.md`.

Task from `design/ux-contract.md` 68: "You have a project sync at 14:30 today and you want a warning ten minutes before it. Set that up, then check what the page shows when the warning arrives."

| t | what happened (keyboard only) | hesitation |
|---|---|---|
| 0.1 s | h1, 24-word subline, Example card, "12 min", band, one teal "Preview the 10-minute cue", one underlined "Use my own event" | — |
| 0.2 s | Tab 1 → preview button; Tab 2 → "Use my own event"; Enter opens the form focused on "Event name" | **1**: the loudest button is the preview while this task needs the quieter link; a mouse user is likely to click the primary first, watch the preview, and come back |
| 0.3 s | form: name, time, 5/10/15 (10 selected), two switches, "Start the runway", "Cancel" — all inside 625 at 1366 and inside 760 at 390 | none — every label is the user's own words |
| 0.4 s | typed "Project sync", Tab, typed "14:30", Tab, Enter → runway "Project sync · 14:30", "Your event", "40 min", "Saved in this browser only" | none |
| 0.8 s | "Preview the 10-minute cue" → "Project sync is in 10 minutes. / Finish the sentence, then close the tab. / This is a preview. / Back to the runway" | none; the preview is honestly labelled |

0 wrong clicks, 1 hesitation, cue reached in 0.8 s of interaction at 1366x625; the same timeline at 390x760. Evidence: `evidence/eval/slice-r3/stranger-task.json`, `evidence/eval/slice-r3/stranger-first-look.json`, `evidence/eval/slice-r3/shots/st-1366-1-landing.png` … `evidence/eval/slice-r3/shots/st-1366-4-cue.png`, `evidence/eval/slice-r3/shots/st-390-*.png`.

One honest note, unchanged: the *fired* warning cannot be reached from the UI in under two minutes — the only instant path is the preview, and `?at=` is evaluation-only. A judge who wants to see the transition must use the preview or wait.

## Design review

Against `design/direction.md`: the direction is executed, not cited — warm stone ground, one white card in an 880 px column, one teal accent with one job, sand reserved for the fired cue (verified by computed colour on every state), Atkinson Hyperlegible Next with the mono cut only on figures and clock times, 17 px body, nothing below 14 px, no icon soup, no dashboard. This round's screens are the best yet: the moment cards now have one designed clock with a label instead of three repeated times, and at 390 that clock moves above the sentence instead of vanishing.

Side by side with `taste/mine/` (chatgpt-web, kiro-site, kiro-docs) at 1366x625 and 390x760: **it still looks less finished than the references.** The references have a navigation row with real spacing, a display headline at 60-72 px with tight tracking, a hero panel containing the actual product UI, a mascot or designed mark, and controls drawn by the same hand as everything else. Time Runway has a 34 px headline, a lot of flat warm space, and three places where a designer would stop: the wordmark is a generic clock glyph in a teal disc; the unticked switches are bare 44 px squares in a form that is otherwise fine-lined; and the time field is the browser's own 12-hour control dropped into a 24-hour page. The two-line footer ("Visual timers came first: TimeSense, Time Timer, Tiimo, Structured, Day Progress Bar and 5 More Minutes…") is honest but reads like a README paragraph pasted under the card. No illustration is used, so the model-drawn-imagery cap does not apply, and the primary action is above the fold at 1366x625 (bottom 514 on the landing, 521.5 in the form).

Three most generic or hand-made things: (1) the clock-glyph-in-a-circle wordmark; (2) the 44 px bare checkbox squares and the native `-- : -- --` time control inside an otherwise bespoke system; (3) the duplicated clock on the Switched card.

**Design 3** (coherent, follows the direction, visibly less finished than the references — same score as rounds 1 and 2, with real progress inside the cards). **Originality 3**, capped by design; the band, the one-sand-state rule and "one event, one page" are genuine decisions, but type and layout are still inherited from the references.

## Truth review

- Every number is computed from `Date.now()`; the only hard-coded content is the bundled Example, labelled "Example" with "This is a sample. Your own event stays in this browser." It stayed in the runway for 130 s and regenerated its window without ever pretending to be a meeting (E1).
- The chime is real Web Audio (2 oscillators, 0.28 s and 0.5 s, spy-verified), off by default, swallowed when blocked. No analytics, one localStorage key, no account, no permission prompt, one origin in the request log.
- On-screen claims are true: "No account. Nothing leaves this browser.", "Saved in this browser only", "This is a preview.", and the prior-art line names real products and claims no first.
- The round-2 fix note about the time field's ring was false; this round it is true, and I verified it in the rendered pixels rather than in the stylesheet alone.
- No `README.md` exists (required at submission by `project/config.json`) and `project/claims.md` has no rows, so the on-screen claims are not yet backed by a ledger check. Truth 4, not 5.

## Measurements

`node scripts/browser/probe.mjs https://hack4service-neurohack.vercel.app --out evidence/eval/slice-r3` → **PROBE OK (0 warnings)**: console errors 0, failed requests 0, `overflowX` false at 1440x900, 1366x625 and 390x844, text under 14 px 0 %, low-contrast share 0, monospace 3.8 %, all-caps 6.8 % (sentence-initial capitals only), jargon 0, 2 controls and both in fold, 104/98/104 words above the fold, load 2.16 s.

My own pass: 24 full-state screenshots (12 screens × 2 viewports) with per-text-node contrast, overflow, font size and 44 px targets; 5 moment cards × 2 viewports with clock counts, positions and contrast; 4 time-field stop walks × 2 viewports with cropped screenshots; 60 s of band geometry; one real-clock cue (+729 ms); one 130 s Example watch; a 14 s midnight crossing; a 30 s throttle-recovery probe; a 3.8 s slow-network load; and the hostile-input, reload and zoom probes.

## What to fix first

1. **Nothing in the code is required for PASS.** Prove C18 on a real machine with two tabs (the only contract line I could not observe) before any background-tab behaviour reaches the README or the video — `visibilitychange` is wired on `window` and the event bubbles from `document`, and the recovery path is proven, but the browser-level hidden state is not.
2. **Design, in this order:** drop the `· 14:30` from the Switched sub-line (the clock block already says it); draw the switch as an 18-22 px box inside the existing 44 px label so it stops reading as an empty input; and decide what to do about the native 12-hour field (README note, or a visible "24-hour" hint) since it clashes with every other time on the page.
3. **Before submission:** write `README.md` and fill `project/claims.md` so truth can reach 5.

## Evidence

- `evidence/eval/slice-r3/latest.json`, `evidence/eval/slice-r3/desktop-*.png`, `evidence/eval/slice-r3/laptop-*.png`, `evidence/eval/slice-r3/mobile-*.png` — probe
- `evidence/eval/slice-r3/stranger-first-look.json`, `evidence/eval/slice-r3/stranger-task.json`, `evidence/eval/slice-r3/shots/stranger-1366.png`, `evidence/eval/slice-r3/shots/stranger-390.png`, `evidence/eval/slice-r3/shots/st-1366-*.png`, `evidence/eval/slice-r3/shots/st-390-*.png`
- `evidence/eval/slice-r3/contract-fixes.json` — C20, C22, C26, C33
- `evidence/eval/slice-r3/time-stops.json`, `evidence/eval/slice-r3/shots/time-stop-*.png`, `evidence/eval/slice-r3/a11y-names.json`, `evidence/eval/slice-r3/shift-tab.json`, `evidence/eval/slice-r3/shift-tab-keyboard.json` — C22 and the switch geometry
- `evidence/eval/slice-r3/states.json` — 24 state screenshots, contrast, targets, overflow, mobile error states
- `evidence/eval/slice-r3/moment-cards.json`, `evidence/eval/slice-r3/shots/moment-*.png`, `evidence/eval/slice-r3/shots/switched-390.png` — the clock fix, positions, contrast
- `evidence/eval/slice-r3/one-day.json`, `evidence/eval/slice-r3/shots/one-day-390.png`, `evidence/eval/slice-r3/shots/two-days-1366.png` — "1 day" / "2 days"
- `evidence/eval/slice-r3/flows.json`, `evidence/eval/slice-r3/shots/flow-passed-chosen-1366.png`, `evidence/eval/slice-r3/shots/flow-passed-saved-1366.png` — the Passed "Choose another time" path, C10, C11, C31
- `evidence/eval/slice-r3/regression.json`, `evidence/eval/slice-r3/live-timing.json` — C8, C9, C13, C14, C15, C23, C24, C27, C28, C30, C34, C35
- `evidence/eval/slice-r3/landing.json`, `evidence/eval/slice-r3/c4.json`, `evidence/eval/slice-r3/c5-reduced.json`, `evidence/eval/slice-r3/c6-samples.json`, `evidence/eval/slice-r3/c7-realclock.json`, `evidence/eval/slice-r3/c17-midnight.json`, `evidence/eval/slice-r3/example-watch.json`, `evidence/eval/slice-r3/completion.json` — C1–C7, C16, C17, C32, E1–E3
- `evidence/eval/slice-r3/edge.json`, `evidence/eval/slice-r3/shots/edge-*.png`, `evidence/eval/slice-r3/shots/slow-network.png` — C19, C21, E4, double click, refresh, 200 % zoom, slow network
- `evidence/eval/slice-r3/chime-probe.json` — C29
- `evidence/eval/slice-r3/product-use.json`, `evidence/eval/slice-r3/shots/PU-*.png` — the representative case and the Monday reuse
- `evidence/eval/slice-r3/c18-hidden.json`, `evidence/eval/slice-r3/c18-partial.json`, `evidence/eval/slice-r3/shots/C18-after-throttle.png` — C18
- Scripts: `evaluation/scripts/r3-*.mjs` (`contract`, `states`, `flows`, `landing`, `timed`, `regress`, `chime`, `edge`, `names`, `time-stops`, `one-day`, `moment-cards`, `midnight`, `c18-partial`, `shift-tab`, `shift-tab-keyboard`, `product-use`, `stranger`, `stranger-task`, `completion`, `c4`)
