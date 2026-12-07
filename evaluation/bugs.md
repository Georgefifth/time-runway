# Bugs

Filed by the evaluator. The builder fixes them and ticks the box only after the evaluator re-tests.
P0 = core flow broken or data lost. P1 = a first-time user gets stuck or misled. P2 = rough edge. P3 = polish.
Format: `- [ ] P1 short title | how to reproduce | evidence file`

## Round 1 (digest 1b03eda3) — all resolved, verified in rounds 2 and 3

- [x] P1 C7 wrongly asserted the remaining time increases by 5 after "5 more minutes" | now C9: lead 10 -> 5, remaining unchanged, re-fires at 14:25 and survives a reload | evidence/contract-review-slice/check-audit-round2.md
- [x] P1 test clock contradicted itself (freeze vs advance) | `project/spec.md` 48 + preamble 13 define a starting instant that advances | evidence/contract-review-slice/check-audit-round2.md
- [x] P1 C9 vs the ux-contract on a passed saved event | 60-minute boundary in `spec.md` 59 and `ux-contract.md` 15/16/58, graded by C12 and C13 | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 nothing compared the displayed figure with `Date.now()` | C4 (1-minute tolerance) and C5 (band geometry) | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 no real-clock cue latency check | C7: event 6 minutes ahead, lead 5, cue within 61 s, timestamps recorded | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 the Now screen while the tab is open had no check | C14 | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 no remaining-interval format for 60+ minutes | `spec.md` 55 and C15, including the 24 h+ form | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 C22 contradicted itself on third-party requests | fonts self-hosted from @fontsource; C32 asserts same-origin only | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 chime had no observable | C29 with AudioContext/OscillatorNode spies and `data-chime-count` | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 native time picker could not be observed | C22 asserts `input[type=time]` + typed HH:MM, picker is a manual note | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 C13's "test clock advanced" had no mechanism | preamble 13: a different clock means a reload; the hidden-tab case uses a second tab (C18) | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 C21 named a condition private windows do not have | C30 redefines the localStorage getter to throw `SecurityError` | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 C12 had no rounding rule and asserted a runway state at 00:00 that the cue forbids | ceiling rounding in `spec.md` 54, C17 samples 23:49:30 and 23:59:30 then asserts the cue at 00:00 | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 C3 could not be satisfied for a real cue | C3 covers the preview only, with a computed figure | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 C2 named no single primary action and "no numeric countdown" was unmeasurable | preview and fired cue are separate states, innerText compared at +1.5 s and +3.0 s | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 E1 left the Example's regenerated time undefined | `spec.md` 58: always 12 minutes after now, label truncated; E1 also leaves the page open 4 minutes | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 vague wording in the past-time check, the "Monday" state, tap targets, the live-region window, "state transition" | all five now have exact rules and counts (C20, C15, C26, C24, C18) | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 "Forget this event" and the saved-event primary action had no check | C34 and C10 | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 setup time, the next weekday run and the clean-profile premise had no check | C33, C16, C31 | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the ux-contract omitted "5 more minutes" | listed as a secondary action in `ux-contract.md` 19/38/56 | evidence/contract-review-slice/check-audit-round3.md

## Round 2 (digest 3b95b866) — all resolved, verified in round 3

- [x] P1 E3 made the cue lie ("10 minutes" for a 3-minute event) | `spec.md` 22 + `ux-contract.md` 37/56 now pin the remaining minutes; E3 expects the remaining (one clause still needs K3) | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 C23 required the lead flag to move | C25: the fill changes, the flag stays at 1 - lead/interval | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 C21's "Shift+Tab never leaves the page" would force a keyboard trap | C22 now states browser chrome is not a failure and adds a 60-press reachability test | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 repeat-plus-passed contradicted C15 in spec 56 and story 5 | `spec.md` 56 rewritten (weekend rule separate, 12-hour window), story 5 matches; C15 and `ux-contract.md` 16/58 agree | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 C15 was unsatisfiable against the 24 h+ format | `spec.md` 55 keeps the minutes; C15 expects "2 days 22 h 50 min" | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 C10's button said "10-minute" while previewing a 15-minute lead | `ux-contract.md` 11/13 use "Preview the {lead}-minute cue"; C10 tests 15 and 10 | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 the Example's life cycle was undefined (it fired a cue 2 minutes after load) | `spec.md` 58 + `ux-contract.md` 53: it regenerates at its lead, never leaves the runway; E1 leaves the page open 4 minutes | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 C5's band geometry had no declared hooks | preamble 9 declares `[data-band]`, `[data-now-marker]`, `[data-band-fill]`, `[data-lead-flag]` | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 C3's literal "12 min" | C3 now requires the ceiling of the minutes remaining at the moment of return | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the Example's label was rounded up, so it could disagree with the figure | label truncated to the instant's minute across spec, direction, ux-contract, C1 and E1 | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the form's past-time path had no check and the occurrence/form interaction was undefined | C20 + `spec.md` 57 | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the "Keep" branch was untested | C35 | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the fired cue's structure was never asserted | C23 | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 "This is a preview." was not asserted | C2 | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 contrast had no assertion | C27 (its band clause still needs K2) | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the one warm state was not graded | C28 (it now contradicts `ux-contract.md` 24: see K1) | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 `direction.md` 36 said "Next: Standup · 14:42" | prefix removed, label truncated | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 `project/brief.md` 6 put the acknowledgement at the event time | step 4 rewritten to "I've switched" on the cue and "Set the next event" on Now | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the seeding rule was unstated | preamble 11 (pointer mis-numbered: K4) | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the snooze rewrote the stored lead silently | `spec.md` 52 states it and names the repeat consequence | evidence/contract-review-slice/check-audit-round3.md
- [x] P3 copy was unpinned and C24 used a character count | preamble 15 pins the copy, C24 tests "the runway card's text does not contain 'is in'", C26 covers six states | evidence/contract-review-slice/check-audit-round3.md

## Round 3 (digest fccb2a01) — all resolved, verified applied in round 4 (digest 6c5afd3d, evidence/contract-review-slice/verify-round4.md)

- [x] P1 C28 forbids the sand preview that `design/ux-contract.md` 24 describes ("The card becomes the sand-coloured cue") although the preview is a separate screen (ux 13) and `design/direction.md` 21 reserves amber for the fired cue | pick one rule and fix the other document; the exact rewrites are K1 in the round-3 audit | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 C27's "the band's ... boundary against the card" is undefined and cannot reach 3:1 with the documented palette (accent-soft `#DCEBE6` is 1.23:1 on white; `#DDDACE` is 1.25:1) | name the element and give the band a ≥3:1 outline (e.g. `#5B6662`, 5.96:1) in `design/direction.md` 22; rewrites are K2 | evidence/contract-review-slice/check-audit-round3.md
- [x] P1 E3's literal "is in 3 minutes" depends on the evaluator's minute rounding and click timing, so a correct build can read "2" or "4" and fail | make the number computed as C4 does; rewrite is K3 | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the preamble's "Any other key present fails C27" points at the contrast check, not the clean-profile check on line 49 | rewrite is K4 | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the Example's regeneration does not restart the band window, so the marker parks exactly on the flag while the card is still the runway (contradicting `design/direction.md` 40) | add one clause to `project/spec.md` 53 and preamble 13 (N1) | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 `project/spec.md` 56's weekend rule and its 12-hour rule are unordered on a weekend load | add the ordering sentence (N2) | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 `project/spec.md` 23 says the next weekday occurrence is "offered and used automatically" while C15 makes it one action | change to "used with one action" (N3) | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 the preview's lead value is authorised only by `design/ux-contract.md` 55, not by `project/spec.md` 22 | add the preview sentence to spec 22 (N4) | evidence/contract-review-slice/check-audit-round3.md
- [x] P2 C3's "event-line clock unchanged from load" fails if the preview round trip passes 2 minutes | bound it (N5) | evidence/contract-review-slice/check-audit-round3.md
- [x] P3 C10 omits "Saved in this browser only" for a returning saved event; C33 omits the chip values and the default 10; C29 omits the no-chime-on-preview case | add the three pins (N6) | evidence/contract-review-slice/check-audit-round3.md

## Slice round 1 (evaluator run 2026-12-07) — live URL, see evaluation/slice-round-1.md

Re-tested in round 2 (`evaluation/slice-round-2.md`); each line below says what round 2 found.

- [x] P1 The form's "Start the runway" is clipped at 1366x625 (contract C33) — **fixed, verified in round 2**: Start bottom 521.5 and Cancel bottom 521.5 inside 625; at 390x760 Start bottom 687.3 / Cancel 747.3; 407 ms from click to runway with 0 wrong clicks | evidence/eval/slice-r2/contract-fixes.json + shots/C33-form-1366.png
- [x] P1 With "Repeat on weekdays" on, the past-time button says "Use tomorrow" but saves the next weekday (contract C20) — **fixed, verified in round 2**: the primary reads "Use the next weekday", saves date 2026-12-14 (a Monday) and the runway reads "Budget review · Monday · 08:55"; the repeat-off branch still reads "Use tomorrow" and saves 2026-12-12 | evidence/eval/slice-r2/contract-fixes.json + shots/C20-repeat-past-1366.png
- [x] P2 The two form checkbox inputs are 22x22 px; contract C26 asks 44x44 from getBoundingClientRect — **fixed, verified in round 2**: both are 44x44 at both viewports and every control at 390 measures ≥44x44 (the new overlap defect is filed under round 2) | evidence/eval/slice-r2/states.json + a11y-names.json
- [x] P2 "Set the next event" (Now), "I've switched" → "Set the next event", and Passed's "Choose another time" prefill the time that already passed — **Now and Switched fixed, verified in round 2** (the form opens aimed at the next occurrence and saves in one submit, no error); the Passed branch is still open and is filed as a round-2 P3 | evidence/eval/slice-r2/flows.json
- [x] P3 The moment sentences wrap with a one-word orphan and leave the card's right half empty — **addressed in round 2**: the clock figure now fills the right half on Now/Passed/Switched; the duplication and the 390 behaviour are filed under round 2 | evidence/eval/slice-r2/shots/now-1366.png
- [ ] P2 (evidence gap, not a defect) C18 hidden-tab behaviour is unproven: `document.hidden` never became true under CDP `Page.setWebLifecycleState frozen`, a headless second tab, or a headed Chromium with a second tab focused; **re-confirmed in round 2** (two more methods) — prove it on a real machine with two tabs before any background-behaviour claim | evidence/eval/slice-r2/c18-hidden.json
- [ ] P2 One of the four Tab stops inside the time field loses the focus ring (contract C22) | **NOT fixed in round 2**: the builder added `input[type="time"]:focus`, but `:focus` does not match when Chromium's picker button holds focus, so stop 4 still reports `outline: 3px none`; use `:focus-within`. This is the only failing contract line and it holds the verdict at FAIL | evidence/eval/slice-r2/time-stops.json + shots/time-stops-empty-3.png
- [ ] P3 The native time field renders 12-hour AM/PM ("04:00 PM") on an en-US locale while the card and band are 24-hour ("16:00"); locale-driven, note it in the README rather than replacing the native control | still true in round 2 | evidence/eval/slice-r2/shots/C22-time-focus-1366-0.png

## Slice round 2 (evaluator run 2026-12-07) — live URL, see evaluation/slice-round-2.md

- [ ] P2 The time field still loses the app focus ring on the 4th Tab stop inside it (contract C22) | form → Tab to "Time it starts" → Tab 4 times: stops 1-3 paint the 3 px teal ring, stop 4 (Chromium's picker button) reports `outline: 3px none`, `:focus` false, `:focus-visible` false, `:focus-within` true; the only indicator left is Chromium's ~1 px box on the 13 px clock glyph. The deployed rule is `input[type=time]:focus{...}`; `:focus` does not match in that state — use `:focus-within`. This alone holds function at 3 and the verdict at FAIL | evidence/eval/slice-r2/shots/time-stops-empty-3.png vs time-stops-empty-0.png + time-stops.json
- [ ] P2 The headline figure reads "1 days 0 h 10 min" for any 24-48 h interval | seed a 14:30 event, cue at 14:20, "I've switched" → "Set the next event" → "Start the runway": the runway reads "1 days 0 h 10 min" at 1366 and 390. Cause: `formatRemaining()` emits `${days} days` unconditionally | evidence/eval/slice-r2/shots/bug-1-days-1366.png + bug-1-days.json
- [ ] P2 The form checkbox overlaps its own label by 2 px and reads as an empty input box | `.switch input[type=checkbox]` is 44x44 with `margin: 0 -10px 0 0`, so the box's right edge is at 352 and the label text starts at 350 at 1366 (same at 390); unticked it is a large bare rounded square | evidence/eval/slice-r2/shots/st-1366-2-form.png + a11y-names.json (`geo.gap: -2`)
- [ ] P3 Passed → "Choose another time" still opens the form filled with the passed time, so the first submit returns "10:34 has already passed today." | seed a 10:34 event, open at 14:30, "Choose another time" → "Start the runway". Unlike Now/Switched, this button is still `data-action="open-form"` | evidence/eval/slice-r2/flows.json (third row)
- [ ] P3 At 390x760 the form's "Cancel" sits 15 px below the fold in both error states | empty-name error or past-time error at 390: primary bottom 715 (inside), Cancel bottom 775 (outside 760) | evidence/eval/slice-r2/states.json (`form-empty-error-390`, `form-past-repeat-390`)
- [ ] P3 The moment cards print the same clock time three times and hide the clock column at 390 | Passed card reads "10:34 has already passed today." / "Project Sync · 10:34 · the next one is Tomorrow at 10:34" / "10:34 was scheduled"; at 390 `.moment-clock{display:none}` restores the empty-right-half card | evidence/eval/slice-r2/shots/passed-1366.png, now-390.png
- [ ] P2 (evidence gap) C18 hidden-tab behaviour is still unproven | re-confirmed this round: CDP `Page.setWebLifecycleState frozen` and a second tab brought to front both leave `document.hidden` false; prove on a real machine with two tabs before any background claim reaches the README or the video | evidence/eval/slice-r2/c18-hidden.json
