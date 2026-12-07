# Evaluation: slice round 1

- contract: slice
- round: 1
- verdict: FAIL
- scores: function=3 clarity=4 design=3 originality=3 craft=3 truth=4
- p0: 0
- p1: 2
- stranger_test: PASS
- product use: PASS
- builder_model: not recorded in the repo (all commits are authored `builder <builder@local>`)
- evaluator_model: fireworks/nexus

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.
Ran against the live URL `https://hack4service-neurohack.vercel.app` (HTTP 200, `project/config.json`) for every contract check, edge probe and timed run; `http://localhost:5188` answered 200 but was not needed and is not cited as evidence.

## Defects first

1. **P1 — The form's primary action is clipped at the reference laptop viewport (contract C33).** At 1366x625, after "Use my own event", "Start the runway" sits at top 596 / bottom 644: 19 px below the fold, 29 of its 48 px visible and the label cut by the window edge. It scrolls, so the flow is completable, but a first-time judge must discover scrolling to submit, and `contracts/slice.md` C33 requires the name field, time field, the three chips, "Start the runway" and "Cancel" *all inside the first viewport at 1366x625*. At 390x760 it passes (bottom 738). Steps: open the live URL at 1366x625 → click "Use my own event" → look at the bottom of the card. Evidence: `evidence/eval/slice-r1/shots/C33-form-fold-1366.png`, `t1-landing.json`, `t1b-retests.json`.
2. **P1 — With "Repeat on weekdays" on, the past-time button says "Use tomorrow" but saves the next weekday (contract C20; also misleading on screen).** The label comes from `state.saved?.repeatWeekdays` while the visitor is still in the form, so it falls back to "Use tomorrow"; the action itself uses the draft's repeat flag. Steps: at 09:00:10 on a Friday, "Use my own event" → name "Budget review", time "08:55" → tick "Repeat on weekdays" → "Start the runway" → the primary reads **"Use tomorrow"** → activating it saves `date: 2026-12-14` (Monday) and the runway reads "Budget review · Monday · 08:55". C20 requires "Use the next weekday" here. Evidence: `evidence/eval/slice-r1/shots/C20-repeat-past.png`, `t1-landing.json`, `t1b-retests.json`.
3. **P2 — The two form switches are 22x22 px inputs (contract C26 literal, 44x44 from `getBoundingClientRect`).** Each checkbox is 22x22 at 390px; its wrapping label is 316x44 and clicking the label toggles the box, so the effective tap target is 44 px high — but the contract names "switch" *and* "input", and the input element itself is 22x22. Everything else at 390 passes. Evidence: `evidence/eval/slice-r1/shots/probe-form-switches-390.png`, `t7-edge.json`.
4. **P2 — One of the four Tab stops inside the time field loses the focus ring (contract C22).** With the form open, Tab into "Time it starts" and keep pressing Tab: stops 1–3 paint the 3 px teal ring, the 4th stop (the AM/PM segment of the native control) has `outline: 3px none` and `matches(":focus-visible") === false`, so the only focus indicator on screen disappears while the field still has focus. `:focus-visible` is the app's only ring rule; a `:focus` rule for the time input would cover it. Evidence: `evidence/eval/slice-r1/shots/time-input-focus-1.png` (ring) vs `time-input-focus-3.png` (no ring), `t12c-time-focus.json`.
5. **P2 — "Set the next event" on the Now screen prefills the time that just passed and submits into an error.** Event started 10 minutes ago → Now → "Set the next event" → the form opens prefilled with 14:24 and "Start the runway"; pressing it returns "14:24 has already passed today." and only then a "Use tomorrow" button. `design/ux-contract.md` 15 says the Now screen's purpose is to "offer the next occurrence"; the same happens after "I've switched" and from "Choose another time" on the Passed screen. Two clicks and an error to reach the next occurrence. Evidence: `evidence/eval/slice-r1/shots/probe-now-next.png`, `t8-next-flow.json`.
6. **P3 — The moment sentences wrap with a one-word orphan and leave half the card empty.** "Budget review started 10 minutes ago." breaks as "…started 10 minutes / ago." inside an 880 px card whose right half is empty; the same void shows on Passed and Switched. Evidence: `evidence/eval/slice-r1/shots/C12-now.png`, `C13-passed.png`, `C8-switched.png`.
7. **P3 — The native time field renders 12-hour AM/PM while the rest of the app is 24-hour.** On this en-US Chromium the input shows "04:00 PM" and the card then reads "16:00"; the contract requires a native `input[type=time]`, so this is locale-driven and would not show on a 24-hour locale. Worth one line in the README rather than a rewrite. Evidence: `evidence/eval/slice-r1/shots/time-input-focus-3.png`.
8. **P2 (evidence gap, not a defect) — The hidden-tab behaviour is unproven.** C18 needs `document.hidden === true` confirmed. I could not force it in this environment from three angles: CDP `Page.setWebLifecycleState({state:"frozen"})` (hidden stayed false), a second tab `bringToFront()` headless (false), and a headed Chromium on `DISPLAY=:0` with a second tab focused (false). The builder's note is correct: this is BLOCKED, not passing. Evidence: `evidence/eval/slice-r1/c18-hidden.json`, `t9-hidden-layout.json`.

## Contract checks

Every evidence file named in the table lives under `evidence/eval/slice-r1/` — `shots/…` for screenshots, the `t*.json` / `c*.json` files for the machine-read results. All were produced by my own scripts in `evaluation/scripts/`, not by `scripts/browser/slice-check.mjs`; that script's 93 assertions were not used as evidence.

| # | Check (contract line) | Result | Evidence |
|---|---|---|---|
| C1 | First viewport contents at 1366x625, within 3 s, no shift | **PASS** — h1, pinned 24-word subline, "Example" badge, "Standup · 14:19" at `?at=14:07:01`, "12 min" + "left until Standup", band with "Now" and a "10 min" flag, sample line, "Preview the 10-minute cue"; every measured element `inFold: true`; rendered 20 ms after goto (182 ms to load warm); tracked rects did not move over 1 s, CLS 0.0018 | `shots/C1-runway-1366.png`, `t1-landing.json` |
| C2 | Preview cue within 2 s, pinned pieces, stable text | **PASS** — 65 ms; "Standup is in 10 minutes."; "This is a preview."; 1 instruction (40 chars, one full stop); 1 primary "Back to the runway"; no "I've switched"; card `innerText` identical at +1.5 s and +3.0 s | `shots/C2-preview-1366.png`, `t1-landing.json` |
| C3 | Back to the runway | **PASS** — "Example" badge, event clock still 14:19, figure "12 min" (round trip <60 s), `document.activeElement` is the preview button (after two frames) | `shots/C3-back-1366.png`, `t1b-retests.json` |
| C4 | Evaluator's own event | **PASS** — "Budget review" at a computed next-5-minute time ≥30 min ahead, 10-min lead: name + HH:MM, "Your event", "Saved in this browser only", figure 33 vs expected 32.86 | `shots/C4-own-event-1366.png`, `t1-landing.json` |
| C5 | 60 s band geometry | **PASS** — marker centre 62.86 px vs expected 62.70 (Δ0.16), fill end 62.86 (Δ0), flag centre 126.91 vs 125.00 (Δ1.91); all within 6 px; still `runway`; no console errors | `shots/C5-band-60s.png`, `t5-timed.json` |
| C6 | Test clock 14:19:58 → cue at 14:20 | **PASS** — runway at 14:19:58, `data-state` "cue" sampled at 14:20:00, "Project Sync is in 10 minutes.", 0 navigations, no negative figure in 9 samples | `shots/C6-testclock-cue.png`, `c6-samples.json` |
| C7 | Real clock, 6 min ahead, 5-min lead | **PASS** — event 18:46:00, lead 18:41:00, cue observed 18:41:00, **+560 ms**, 0 reloads | `shots/C7-realclock-cue.png`, `c7-realclock.json` |
| C8 | Acknowledgement, then silence | **PASS** — "Nice. You can close this tab.", state `switched`, one primary "Set the next event"; 0 live-region mutations in 61 s; no re-fire | `shots/C8-switched.png`, `t5-timed.json` |
| C9 | "5 more minutes" | **PASS** — back to runway, figure "10 min" (within 1 min of 14:30), flag "5 min", stored `leadMinutes: 5`; 0 live-region mutations in 60 s; reload at 14:24:50 → cue at 14:25:00 reading "Project Sync is in 5 minutes.", one announcement at the cue and none before | `shots/C9-snooze-recue.png`, `t5-timed.json` |
| C10 | Saved event, lead 15 and 10 | **PASS** — "Your event", no "Example" anywhere, "Saved in this browser only", "Preview the 15-minute cue"/"…10-minute…"; preview carries the saved name and the lead on white with one primary | `shots/C10-saved-lead-15.png`, `C10-saved-lead-10.png`, `t2-states.json` |
| C11 | Saved lead + repeat survive a reload | **PASS** — name/time/lead 15/repeat true return, no badge, storage parses to the same four values, only `time-runway/event-v1` present | `t2-states.json` |
| C12 | Event 10 minutes ago → Now | **PASS** — `now`, "Budget review started 10 minutes ago.", one primary "Set the next event" | `shots/C12-now.png`, `t2-states.json` |
| C13 | Event 4 hours ago → Passed | **PASS** — `passed`, "10:34 has already passed today.", one primary "Use tomorrow"; after it, "Budget review · Tomorrow · 10:34" with "20 h" | `shots/C13-passed.png`, `C13-tomorrow.png`, `t2-states.json` |
| C14 | Cue → event instant while open | **PASS** — `now` at 14:30:00, "Project Sync started just now.", one primary, no negative figure in 41 samples, exactly one announcement ("Project Sync has started.") | `shots/C14-now.png`, `t5-timed.json` |
| C15 | Friday 19:10 → next weekday | **PASS** — `passed`, card names Monday and 18:00, only primary "Use the next weekday"; after it "Project Sync · Monday · 18:00" with "2 days 22 h 50 min"; date 2026-12-14 is a Monday | `shots/C15-friday-passed.png`, `C15-monday-runway.png`, `t2-states.json` |
| C16 | Following Monday, saved event reused | **PASS** — 17:40 runway "Project Sync · Today · 18:00" "20 min"; at 17:50 the cue fires with the same stored event (`savedAt` unchanged, `date` 2026-12-14) | `t2-states.json` |
| C17 | Across midnight | **PASS** — "21 min" at 23:49:30, "11 min" at 23:59:30, cue at 00:00:00 reading "is in 10 minutes", event line stays "00:10", no sample near 1440 minutes, 0 reloads (178 samples) | `shots/C17-midnight-cue.png`, `c17-samples.json`, `t6-retests.json` |
| C18 | Hidden tab for 90 s | **BLOCKED** — `document.hidden` never became true (3 methods, see defect 8). Behaviour unproven, not passed | `c18-hidden.json`, `t9-hidden-layout.json` |
| C19 | Empty name / empty time | **PASS** — messages, `aria-invalid="true"`, `aria-describedby`, focus back on the field, nothing in localStorage | `shots/C19-form-empty.png`, `t1-landing.json` |
| C20 | Time already passed today | **FAIL** — repeat-off branch passes (message, `aria-describedby`, nothing saved, "Use tomorrow", saves one day later, "Tomorrow · 08:55"; 00:10 at 23:49 accepted as 21 min); **repeat-on branch fails**: primary reads "Use tomorrow" but saves the next weekday (defect 2) | `shots/C20-past-time.png`, `C20-repeat-past.png`, `t1-landing.json`, `t1b-retests.json` |
| C21 | 80- and 120-character names at 390 | **PASS** — one line (26 px = line height), `documentElement` and card have no overflow, full string in `title` | `shots/C21-name-80.png`, `C21-name-120.png`, `t1-landing.json` |
| C22 | Keyboard only | **FAIL** — everything passes except one focus stop: runway, saved runway, form, preview, cue, now, passed and switched all take Tab in visual order at 1366 and 390 with a 3 px ring on every control; Enter opens the form and focuses the name; the native `input[type=time]` reads a typed 16:30; Space and Enter both activate chips and buttons; Shift+Tab goes back; 60 Tabs reach every control with no trap; Enter in the name field submits. **The 4th of the four Tab stops inside the time field paints no ring** (`outline: 3px none`, `:focus-visible` false) — defect 4 | `shots/tab-*-390.png`, `shots/time-input-focus-1.png`, `shots/time-input-focus-3.png`, `t12-taborder.json`, `t12c-time-focus.json`, `t3-a11y.json` |
| C23 | Fired-cue structure | **PASS** — "Get ready" badge, 1 instruction, 1 primary "I've switched", "5 more minutes" a non-primary button (48 px tall), "Back to the runway" link (44 px) | `shots/C23-fired-cue.png`, `t2-states.json` |
| C24 | One live region, milestone only | **PASS** — exactly 1 `[aria-live="polite"]`; 0 mutations in the 70 s of runway before the cue; exactly 1 within 10 s of the cue, text "Project Sync is in 10 minutes."; 0 in the 60 s after the acknowledgement; runway card text has no "is in" | `t6-retests.json`, `t5-timed.json` |
| C25 | Reduced motion | **PASS** — transition-duration 0 s on fill, flag and card; fill 0 → 8.22 px over 60 s while the flag stays at 88.8 % (= 1 − 10/90); cue on time at 14:20:00 | `t5-timed.json` |
| C26 | 390x760, every state | **FAIL** — every primary is above 760, no document or card overflow, every font ≥14 px, all action links 44 px and underlined; **but** the two checkbox inputs are 22x22 (defect 3) | `shots/C26-*.png`, `t3-a11y.json`, `t7-edge.json` |
| C27 | Contrast | **PASS** — 0 text elements below 4.5:1 across runway, form, form error, preview, cue, now, passed (145 text samples); band fill 6.36:1 and the 1 px `#5B6662` band edge 5.96:1 on the card | `t3-a11y.json` |
| C28 | One warm state | **PASS** — cue card `rgb(251,241,222)`, sentence and instruction `rgb(138,85,16)`; no other card (example, saved, form, preview, now, passed) uses sand | `shots/C23-fired-cue.png`, `t2-states.json` |
| C29 | Chime | **PASS** — chime off: 0 AudioContexts, 0 starts; chime on: preview plays nothing, the cue makes 1 AudioContext and 2 starts totalling 0.56 s, `data-chime-count` "1"; after a reload the switch and its stored value are still on | `t4-honesty.json` |
| C30 | `localStorage` throws | **PASS** — form, cue and acknowledgement all render, exactly one "won't remember" sentence, 0 `window.onerror`, no dialog | `shots/C30-storage-blocked.png`, `t5-timed.json` |
| C31 | Clean profile | **PASS** — 0 permission calls, 0 `beforeinstallprompt`, no account wording, only `time-runway/event-v1` | `t5-timed.json` |
| C32 | Network | **PASS** — one origin only (`https://hack4service-neurohack.vercel.app`, 0 third-party); with all 3 woff2 aborted the page renders, the flow completes and the smallest font is 14 px | `network.json`, `shots/C32-font-aborted.png`, `t4-honesty.json` |
| C33 | Form inside the first viewport, ≤30 s, ≤1 wrong click | **FAIL** — 390x760 passes (Start top 630 / bottom 678, Cancel bottom 738); **1366x625 fails**: Start and Cancel at top 596 / bottom 644 (defect 1). Time from the click to a running runway: 284 ms; 0 wrong clicks (my own sequence: open form, name, time, chip 10 already selected, Start) | `shots/C33-form-1366.png`, `C33-form-fold-1366.png`, `C33-form-390.png`, `t1b-retests.json` |
| C34 | Forget → Yes, forget | **PASS** — inline "Yes, forget / Keep", back to "Example" with "12 min", key null, focus on "Use my own event" | `shots/C34-forgotten.png`, `t2-states.json` |
| C35 | Forget → Keep | **PASS** — storage kept, "Your event" with the saved name, focus back on "Forget this event" | `t2-states.json` |
| E1 | Example at 15:00 / 23:55 / 00:05, left open 4 minutes | **PASS** — each loads at 12 minutes ahead with the label truncated to the minute, "12 min", "10 min" flag, badge and sample line; sampled every 500 ms for 242 s, only `runway` was ever seen; at 15:00 after 4 minutes the line is again ~12 min ahead ("11.97") and the figure reads "12 min" | `shots/E1-example-2355-after4min.png`, `t5-timed.json` |
| E2 | Different lead chip | **PASS** — chip 15 → flag "15 min", stored 15, primary "Preview the 15-minute cue"; on a 3-minute event the cue says "is in 3 minutes" (remaining, not the lead) | `t1-landing.json` |
| E3 | 3 minutes ahead with a 10-minute lead | **PASS** — `cue` on every one of 8 samples, no runway sample, "is in 3 minutes", only filled button "I've switched", no negative figure | `t1-landing.json` |
| E4 | Script tag + quote in the name | **PASS** — literal text in the event line, caption and `title`, stored JSON round-trips, 0 script nodes, 0 dialogs, 0 errors | `shots/E4-xss-name.png`, `t1-landing.json` |

Instrumentation (`#app[data-state]`, `data-cue-preview`, `data-chime-count`, `[data-variant="primary"]`, `[data-role="instruction"]`, `[data-band]`, `[data-now-marker]`, `[data-band-fill]`, `[data-lead-flag]`, exactly one `[aria-live="polite"]`) is present and behaves as declared; seeding with `time-runway/event-v1` works and nothing else is written.

## Product use (representative case)

- **PASS** — My own event, not the Example and not "Project Sync": **"Budget review"**, Friday 14:30, 10-minute lead, "Repeat on weekdays" on, entered through the form; reopened with `?at=2026-12-11T14:19:58`; sampled every 250 ms. `data-state` "cue" at **14:20:00**, sand card, "Budget review is in 10 minutes.", no reload. "I've switched" → "Nice. You can close this tab."
- Follow-on reuse: the event saved in that first run (same `savedAt`) reopened at `?at=2026-12-14T14:19:30` (the following Monday) → runway "11 min" at 14:19:30 → cue at 14:20 "Budget review is in 10 minutes." with nothing re-entered. Reuse works for the weekday case. The real-clock half of the promise was also observed end to end (C7: own event via the form, cue 560 ms after the computed lead, no reload).
- Baseline and payoff: the researched baseline is a phone alarm set by hand on a second device or an installed planner (spec line 28). In this run the same cue arrived inside the same tab, on the same machine, with no account, no permission prompt and no second device; the remaining time was visible as a figure and as a proportion of the band, and the ack ended the task. Falsifiers from spec line 31 that would have killed it: cue late by >60 s (no: 0.56 s), disagreeing figure (no: 33 vs 32.86), or re-entry needed (no: Monday reuse).
- **Assumption, labelled:** adoption by a time-blind adult is not tested. Nothing here shows a real user reads the cue as a transition; it shows the mechanism works. The claim "the gap to the next event is easier to see than a clock time" is untested.
- Evidence: `evidence/eval/slice-r1/product-use.json`, `shots/PU-1-my-runway-friday.png`, `shots/PU-2-cue-1420.png`, `shots/PU-3-monday-reuse.png`, `c7-realclock.json`.

## Stranger test

Only the URL and the one-sentence pitch. Task from `design/ux-contract.md` 68: "You have a project sync at 14:30 today and you want a warning ten minutes before it. Set that up, then check what the page shows when the warning arrives."

**5-second reading (my own, before I opened the code):** "A one-event countdown: how long until the next thing, drawn as a bar, with a warning ten minutes before." That matches the pitch. The heading and the 24-word sentence say it without jargon; the card names the event, the big number and its unit, and the caption spells out "left until".

Timeline at 1366x625 (keyboard only, `?at=13:50` so "14:30 today" is still ahead — the real local clock was 18:50, which makes the task's own premise already past; see the note below):

| t | what happened | hesitation |
|---|---|---|
| 0.0 s | page opened; h1, subline, "Example" card, "12 min", band, one teal button "Preview the 10-minute cue", one underlined "Use my own event" | — |
| 1.2 s | 2 Tabs reach "Use my own event"; Enter opens the form | **1**: the biggest button is the *preview*; the action this task needs is the quieter link. A mouse user is likely to click the primary first, see a preview, and come back. |
| 1.3 s | form: "Event name", "Time it starts", "Get ready before" + 5/10/15 (10 selected), "Repeat on weekdays", "Gentle chime when it's time" | none — all labels are the user's words |
| 1.3 s | typed "Project sync" and 14:30, Start → runway "Project sync · 14:30", "Your event", "40 min", "Saved in this browser only" | none |
| 1.3 s | "Preview the 10-minute cue" → "Project sync is in 10 minutes. / Finish the sentence, then close the tab. / This is a preview. / Back to the runway" | none; the preview is honestly labelled |

Warnings: 0 wrong clicks; 1 hesitation (primary/secondary inversion). Same result at 390x760.

**Does "the warning arrives" get satisfied?** Not literally in under two minutes on the real clock: with the event 40 minutes away, the *fired* cue cannot be seen without waiting, and the `?at=` clock is evaluation-only and not reachable from the UI. The preview shows the same sentence, layout and instruction, labelled "This is a preview.", in one click. I score the stranger test PASS on the ux-contract's budget (task set up in 1.3 s, warning layout reached in 1.3 s, one hesitation), and record the limitation: the only instant path to the warning is the preview, so a judge who wants to see the real transition must watch it fire or be told the clock trick.

Note on the clock: run as written, at 18:50 real time, typing 14:30 produces "14:30 has already passed today." and "Use tomorrow" — correct product behaviour (C20 verifies it), but it means the stranger script only works before 14:30 local. I ran the script at 13:50 to test the intended path and separately verified the passed-time path at 09:00.

## Design review

Against `design/direction.md`: the direction is executed, not merely cited. Warm stone ground, one 880 px white card with a 24 px radius and one soft shadow; one teal accent with exactly one job; the sand surface reserved for the cue (verified by computed colour on every state); Atkinson Hyperlegible Next plus the mono cut for figures and clock times, 17 px body, no uppercase labels, nothing under 14 px, no icon soup, no dashboard. The runway band — full-width 56 px bar, minute ticks, a "Now" marker, a dashed lead line and a sand "10 min" flag — is the product's own object and is the one thing a screenshot would be recognised by. That is real direction work.

Side by side with `taste/mine/` at 1366x625 and 390x760: the home screen holds up surprisingly well (it is the same recipe as kiro.dev — tinted ground, one large white panel, one accent on the primary). Where it looks **less finished** than the references: (a) three of the seven states are a short sentence in the top-left of a big white box with a large empty right half, whereas the references keep their one object balanced in the frame — the Now state breaks "…10 minutes / ago." across two lines and leaves roughly half of the card empty; (b) the form is the weakest screen: 340 px inputs pinned left in an 880 px card with ~500 px of dead space, native checkboxes and a native time field, and it is 19 px too tall for the reference viewport; (c) the brand is a stock clock glyph plus bold text — the references both have a designed mark, and kiro's real product UI is shown at full fidelity. The cue card is genuinely good (sand, 34 px sentence, three clear actions) but its "Get ready" badge is plain amber text while every other badge is a pill, so the state badge system is inconsistent.

Three most generic or hand-made things: (1) the clock-icon + "Time Runway" wordmark lockup top-left; (2) the form — native checkbox rows and a native time input inside an otherwise bespoke visual system; (3) the moment cards' left-hugging sentence in an empty wide card. None of these is model-drawn illustration; no illustration is used, so the imagery cap in the anchors does not apply. The primary action on the home screen is above the fold at 1366x625 (bottom 509).

Design 3 (coherent direction, visibly less finished than the references); originality capped at 3 by the anchor rule, which is also where the work sits: a recognisable point of view in type and in the band, layout mostly inherited from the direction's references.

Scores, briefly: **function 3** — four contract lines fail (C20, C22, C26, C33) and C18 is unproven, although the core flow, error handling, reload persistence, hostile input, reduced motion and mobile all hold. **clarity 4** — a stranger reads the page in five seconds and finishes with one hesitation; every label is the user's words and every number has a unit and a caption. **design 3** — direction executed, but the form and three moment states are visibly less finished than the references. **originality 3** — capped by design 3; the band and the one-sand-state rule are real ideas. **craft 3** — consistent tokens, contrast and focus rings, but the form does not fit the reference viewport and the badge system is inconsistent across states. **truth 4** — every value is real and the Example is labelled; the claims ledger is still empty, which is why not 5.

## Truth review

- Every number is computed from `Date.now()`; nothing is hard-coded except the bundled Example, which is labelled "Example" and carries "This is a sample. Your own event stays in this browser." Its event line is always 12 minutes after load and regenerates at its own lead (observed at 3 clocks and over 4 minutes).
- The chime is real Web Audio (spy-verified), off by default, swallowed when blocked. No analytics, no third-party request, one localStorage key, no account, no permission prompt (all verified).
- The page's claims on screen are true: "No account. Nothing leaves this browser.", "Saved in this browser only", "This is a preview.", the prior-art credit line names real products and makes no "first" claim. The band's `aria-label` ("Time from 18:36 to 18:48, with the get-ready line 10 minutes before the end") matches the geometry within 2 px.
- Gaps for later, not overstatements now: there is no `README.md` yet (required at submission by `project/config.json`) and `project/claims.md` has no rows, so the on-screen claims ("no account", "nothing leaves this browser") are not yet backed by a ledger check. When the README is written, those rows must exist and pass. Truth 4, not 5.

## Measurements

`node scripts/browser/probe.mjs … --out evidence/eval/slice-r1` → **PROBE OK (0 warnings)**. Console errors 0, failed requests 0 at 1440x900, 1366x625 and 390x844; `overflowX` false everywhere; text under 14 px 0 %; low-contrast share 0; monospace share 3.8 % (figures and clock times only); all-caps share 6.8 % (sentence-initial capitals); 2 controls, both in fold; 98–104 words above the fold. Load 2.1–2.2 s cold on the live URL, 182–190 ms warm. My own contrast pass: 145 visible text samples across ten screen states, none below 4.5:1; band fill 6.36:1, band edge 5.96:1. 62 s on the live runway: no movement of heading, card, band or primary (total CLS 0.002).

## What to fix first

1. **Make the form fit 1366x625** (defect 1). One row for the two switches, tighten the 16 px gaps to 12, or put Start/Cancel beside the lead chips. Keep 44 px targets and 390x760 as-is (it already passes there) and re-run C33 at both sizes.
2. **Fix the past-time label with repeat on** (defect 2): derive `nextLabel` in the form path from the draft's `repeatWeekdays` (or pass the draft into `model()`), so "Use the next weekday" is what the button says when it saves Monday.
3. **Close the two small accessibility gaps** — give the checkbox a 44x44 box (defect 3) and add a `:focus` ring for the time input so its AM/PM segment keeps an outline (defect 4) — then re-run C26 and C22.

Then, to raise design from 3: give the moment cards (now/passed/switched) a composition that fills the 880 px card — centre the sentence, or use the empty right half for the event time — and give the form the same care (two-column field row at ≥900 px, a designed switch instead of a native checkbox). And prove C18 on a real machine with two tabs before claiming background behaviour anywhere.

## Evidence

- `evidence/eval/slice-r1/latest.json` and `desktop-*.png`, `laptop-*.png`, `mobile-*.png` — probe run
- `evidence/eval/slice-r1/stranger-first-look.json`, `shots/stranger-desktop.png`, `shots/stranger-mobile.png`
- `evidence/eval/slice-r1/t1-landing.json`, `t1b-retests.json` — C1-C4, C19-C21, C33, E2-E4
- `evidence/eval/slice-r1/t2-states.json` — C10-C13, C15, C16, C23, C28, C34, C35
- `evidence/eval/slice-r1/t3-a11y.json` — C22, C26, C27
- `evidence/eval/slice-r1/t4-honesty.json` — C29, C32; `network.json`
- `evidence/eval/slice-r1/t5-timed.json`, `c6-samples.json`, `c7-realclock.json`, `c17-samples.json` — C5-C9, C14, C17, C24, C25, C30, C31, E1
- `evidence/eval/slice-r1/t6-retests.json` — C17 and C24 re-run with the full sampling window
- `evidence/eval/slice-r1/t7-edge.json`, `t7b-stranger.json` — edge probes and the stranger timeline
- `evidence/eval/slice-r1/t8-next-flow.json` — Now/Passed "next" paths
- `evidence/eval/slice-r1/t9-hidden-layout.json`, `c18-hidden.json` — C18 attempts and 62 s layout stability
- `evidence/eval/slice-r1/t10-copy.json` — pinned copy
- `evidence/eval/slice-r1/t12-taborder.json` — Tab order and focus ring in all eight screen states at both viewports
- `evidence/eval/slice-r1/t12c-time-focus.json` — the four Tab stops inside the time field
- `evidence/eval/slice-r1/t11-product-use.json`, `product-use.json` — representative case and reuse
- `evidence/eval/slice-r1/shots/` — 54 screenshots, cited above by name
- Scripts: `evaluation/scripts/lib.mjs`, `t1-landing.mjs`, `t1b-retest.mjs`, `t2-states.mjs`, `t3-a11y.mjs`, `t4-honesty.mjs`, `t5-timed.mjs`, `t6-retest.mjs`, `t7-edge.mjs`, `t7b-stranger.mjs`, `t8-next-flow.mjs`, `t9-hidden.mjs`, `t10-copy.mjs`, `t11-product-use.mjs`, `stranger-first-look.mjs`, `dom-dump.mjs`
