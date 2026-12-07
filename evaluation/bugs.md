# Bugs

Filed by the evaluator. The builder fixes them and ticks the box only after the evaluator re-tests.
P0 = core flow broken or data lost. P1 = a first-time user gets stuck or misled. P2 = rough edge. P3 = polish.
Format: `- [ ] P1 short title | how to reproduce | evidence file`

## Slice contract review, round 1 (digest 1b03eda3) — all resolved, re-checked in round 2

- [x] P1 C7 wrongly asserted the remaining time increases by 5 after "5 more minutes" | now C9: lead 10 -> 5, remaining unchanged, re-fires at 14:25 and survives a reload | evidence/contract-review-slice/check-audit-round2.md
- [x] P1 test clock contradicted itself (freeze vs advance) | `project/spec.md` 48 + contract preamble 11 now both define a starting instant that advances | evidence/contract-review-slice/check-audit-round2.md
- [x] P1 C9 vs the ux-contract on a passed saved event | 60-minute boundary in `spec.md` 58 and `ux-contract.md` 15/16/58, graded by C12 and C13 | evidence/contract-review-slice/check-audit-round2.md
- [x] P1 nothing compared the displayed figure with `Date.now()` | C4 (1-minute tolerance) and C5 (band geometry) | evidence/contract-review-slice/check-audit-round2.md
- [x] P1 no real-clock cue latency check | C7: event 6 minutes ahead, lead 5, cue within 61 s, timestamps recorded | evidence/contract-review-slice/check-audit-round2.md
- [x] P1 the Now screen while the tab is open had no check | C14 | evidence/contract-review-slice/check-audit-round2.md
- [x] P1 no remaining-interval format for 60+ minutes | `spec.md` 55 and the ux glossary (24 h+ case still wrong: see B5 below) | evidence/contract-review-slice/check-audit-round2.md
- [x] P1 C22 contradicted itself on third-party requests | fonts are self-hosted from @fontsource; C28 asserts same-origin only | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 chime had no observable | C25 with AudioContext/OscillatorNode spies and `data-chime-count` | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 native time picker could not be observed | C21 now asserts `input[type=time]` + typed `HH:MM`, picker is a manual note | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 C13's "test clock advanced" had no mechanism | preamble 11: a different clock means a reload; the hidden-tab case uses a second tab (C18) | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 C21 named a condition private windows do not have | C26 redefines the localStorage getter to throw `SecurityError` | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 C12 had no rounding rule and asserted a runway state at 00:00 that the cue forbids | ceiling rounding in `spec.md` 54, C17 samples 23:49:30 and 23:59:30 then asserts the cue at 00:00 | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 C3 could not be satisfied for a real cue | C3 now covers the preview only | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 C2 named no single primary action and "no numeric countdown" was unmeasurable | preview and fired cue are separate states, innerText compared at +1.5 s and +3.0 s | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 E1 left the Example's regenerated time undefined and contradicted the hard-coded "14:30" | Example is always 12 minutes after now; the life-cycle consequence is B7 below | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 vague wording in the past-time check, the "Monday" state, tap targets, the live-region window, "state transition" | all five now have exact rules and counts (C15, C24, C22, C18) | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 "Forget this event" and the saved-event primary action had no check | C30 and C10 (both need the fixes in B12 and B6) | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 setup time, the next weekday run and the clean-profile premise had no check | C29, C16, C27 | evidence/contract-review-slice/check-audit-round2.md
- [x] P2 the ux-contract omitted "5 more minutes" | listed as a secondary action in `ux-contract.md` 19/38/56 | evidence/contract-review-slice/check-audit-round2.md

## Slice contract review, round 2 (digest 3b95b866) — new findings, all open

- [ ] P1 E3 makes the cue lie: an event 3 minutes ahead with a 10-minute lead must show "is in 3 minutes", not "10 minutes" | read `contracts/slice.md` line 50 against `design/ux-contract.md` 37; rewrite both plus the cue-number rule (B1) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P1 C23 requires the lead flag to move, but the one-model band fixes it at 1 - lead/interval | `contracts/slice.md` line 37 vs `project/spec.md` 53 and `design/direction.md` 40; delete "and flag position" (B2) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P1 C21's "Shift+Tab never leaves the page" would force a keyboard trap | `contracts/slice.md` line 35; from the first control Shift+Tab legitimately moves to browser chrome (B3) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P1 repeat-plus-passed still contradicts: spec 56 "a passed weekday result moves to the next weekday" and story 13 vs C15 and `ux-contract.md` 16/58 | a spec-following build shows a Monday runway at Friday 19:10 instead of the Passed screen (B4) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P1 C15 is unsatisfiable: the 24 h+ format drops the minutes, so 2 d 22 h 50 min reads "2 days 22 h", 50 minutes off the "within 2 minutes" the check demands | `project/spec.md` 55 vs `contracts/slice.md` line 29 (B5) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P1 C10's button says "Preview the 10-minute cue" while previewing a saved 5- or 15-minute lead, and a correct dynamic label fails the literal string | `contracts/slice.md` line 24 and `design/ux-contract.md` 11/13 (B6) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P1 the Example's life cycle is undefined: its lead falls 2 minutes after load, so the sample becomes the fired cue, then Now, then "has already passed today" for a meeting that does not exist | `project/spec.md` 57 vs `design/ux-contract.md` 56 and `contracts/slice.md` line 48; add the regeneration rule and a check (B7) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P1 C5's 6 px band geometry has no declared hook (the preamble says "nothing more") | `contracts/slice.md` line 9 vs lines 19 and 37; declare `data-band`, `data-now-marker`, `data-band-fill`, `data-lead-flag` (B8) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 C3's literal "12 min" fails if the preview round trip exceeds 60 s | `contracts/slice.md` line 17; assert the computed figure (B9) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 the Example's clock label is rounded up while the figure counts to the instant, so a screenshot can show "Standup · 14:20" with "12 min" when the clock says 13 | `project/spec.md` 57, C1, E1, `design/direction.md` 36; truncate the label (B10) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 the form's past-time error path has no check, and the form-vs-occurrence-rule interaction is undefined (00:10 entered at 23:49 must be accepted as tomorrow) | `design/ux-contract.md` 54 vs no contract check; add the check and the Data sentence (B11) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 the "Keep" branch of the forget confirmation is untested (a broken Keep destroys the saved event) | `contracts/slice.md` line 44; add the Keep path (B12) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 the fired cue's structure (one instruction, one primary "I've switched", secondary "5 more minutes", text link, "Get ready" badge) is never asserted | `design/ux-contract.md` 56 vs `contracts/slice.md`; add the structural check (B13) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 the preview's "This is a preview." line is not asserted | `design/ux-contract.md` 24/36/55 vs C2; add it (B14) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 contrast has no assertion although the scope claims the accessibility floor | `project/spec.md` story 14; add the computed-contrast check (B15) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 the one warm state is not graded although the direction makes colour carry the transition | `design/direction.md` 21; assert the cue surface and that no other state uses it (B16) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 `direction.md` 36 says "Next: Standup · 14:42" while C1 and `ux-contract.md` 23 pin "Standup · HH:MM" | a direction-following build fails C1's exact string; delete "Next: " (B17) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 `project/brief.md` 6 still puts the acknowledgement at the event time ("I'm switching") where the spec and ux-contract put "Set the next event" | the brief is a reviewed input; rewrite its step 4 (B18) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 the contract does not say how a "saved event" state is set up, and the form cannot reach it | preamble 11; seed localStorage directly and say so (B19) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P2 the snooze silently rewrites the stored lead to 5 for repeat events and the Data section does not say so | C9 vs `project/spec.md` 52; state it and note the repeat consequence (B20) | evidence/contract-review-slice/check-audit-round2.md
- [ ] P3 copy is unpinned (the 24-word sentence, the sample sentence, "Nice. You can close this tab.", the "Get ready" badge, the "left until" caption) and C22's "differs by 20 characters" is imprecise; the 390 px check omits the now and switched states | `design/ux-contract.md` 23/34/37/59 and C22/C24 (B21) | evidence/contract-review-slice/check-audit-round2.md
