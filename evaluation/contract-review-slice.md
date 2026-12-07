# Evaluation: contract slice review, round 4 (mechanical verification)

- contract: contract-review-slice
- verdict: PASS
- product value: PASS
- reviewed slice digest: 6c5afd3d8085f1bf50c7e5e67aa333d6fc257c5e8cd4d1b81ef552c11b218cdf
- round: 4
- builder_model: not recorded in STATE.md or project/config.json
- evaluator_model: fireworks/nexus
- reviewed inputs: project/brief.md, project/spec.md, design/direction.md, design/ux-contract.md, contracts/slice.md (sha256 in evidence/contract-review-slice/input-hashes-round4.txt; digest produced by my own `python3 scripts/gate.py slice-review-digest`, output in digest-round4.txt)
- assertions audited: 39 (35 checks + 4 edge cases); all gradeable as written; four blockers and six notes from round 3 verified applied
- product opened: no (stage 2, no app, no src/, no index.html; desk verification by design)

This round verified the ten edits only, as instructed. Every one is present in the files, the four touched checks are gradeable, and the edits create no new contradiction with the ux-contract, the direction or the spec. The verification table with the quoted evidence for each item is `evidence/contract-review-slice/verify-round4.md`.

## What was verified

| item | result |
|---|---|
| K1 preview surface | Applied. `design/ux-contract.md` 13, 24 and 55 all place the preview on the card's white surface and reserve the sand for the fired cue; C10 adds the white surface; C28's "no other screen's card uses `#FBF1DE`" now agrees with all of them, and `direction.md` 21 ("Amber never appears before the cue") is consistent. The only remaining "sand-coloured" phrases in the spec describe the fired cue, which is the correct sense. |
| K2 band boundary | Applied. `design/direction.md` 22 assigns "a `#5B6662` 1px outline on the runway band (5.96:1 on white)"; C27 now requires the filled portion `[data-band-fill]` at ≥3:1 and the outermost edge of `[data-band]` at ≥3:1. Both hooks are in the declared instrumentation list, and the colour passes on the white card (5.96:1) and on the cue's sand card (5.32:1). |
| K3 E3 | Applied. The cue's number is now defined by the computed rule ("N equals the ceiling of the minutes remaining … N is 3 when the remaining was between 2:00 and 3:00"), so no choice of minute or click timing can fail a correct build. |
| K4 preamble reference | Applied. "Any other key present fails the clean-profile check's 'only persisted key' assertion"; no stale cross-reference remains. |
| N1 band window on regeneration | Applied in `project/spec.md` 53 and the preamble; C5 measures at load +60 s, before the first regeneration, so its formula is unaffected. |
| N2 weekend ordering | Applied in `spec.md` 56; the ordering against the 12-hour rule is now explicit and no check depends on a weekend load. |
| N3 "with one action" | Applied in `spec.md` 23; consistent with C15 and `ux-contract.md` 16. |
| N4 preview lead value | Applied in `spec.md` 22; consistent with C2, C10 and `ux-contract.md` 55. |
| N5 C3 round trip | Applied; the over-two-minutes case is now stated. |
| N6 three pins | Applied: C10 requires "Saved in this browser only"; C33 requires exactly three chips reading "5 min", "10 min", "15 min" with 10 selected; C29 requires zero `start()` calls while the preview is shown. |

No direct contradiction was created by these edits. Nothing else in the five files refers to the old preview colour, the old cross-reference, the rounded-up label or a static band window.

## Contract checks

- Gradeable as written: all 39 assertions (C1–C35 and E1–E4), with the round-3 audit (`evidence/contract-review-slice/check-audit-round3.md`) as the per-assertion record and this round's verification for the ten edited items.
- Open blockers: none.
- What PASS means: the evaluator can walk this document against the build without failing a correct implementation, and the checks cover the value path end to end. It does not mean the product is built; the slice evaluation grades the build against this digest.

## Product value findings

- Current workflow: T4's own account (`evidence/stage-1/sources.md` lines 573-579) is the researched baseline — "2:30 PM means nothing to my brain. '15 minutes until Project Sync' = actionable. So I built countdown announcements at: 1 hour, 30 minutes, 15 minutes, 5 minutes", an installed Home Assistant chain needing a hub and YAML; the alternatives are a phone alarm set by hand for 14:20 on a second device, Tiimo (its FAQ: the web app is premium, free is iOS/Android only), Structured (installed), TimeSense (a zero-install countdown the user must set, which still needs the duration estimate T3 says is unreliable) and Google Calendar (shows the time, not a cue); to repeat any of them the user re-sets the alarm or rebuilds the block before getting absorbed.
- Representative case: a constructed persona built on T4 (the real person's event name "Project Sync" is kept verbatim; the name Ravi and the 14:08/14:30 times are constructed) — mid-task at 14:08 on a managed laptop where installs and calendar access are blocked, Project Sync at 14:30, lead 10, cue at 14:20 acknowledged at 14:20:40, joined on time; the contract reproduces it five ways: the evaluator's own event name at the real clock (C4), the cue at 14:19:58 under the offset clock (C6), the cue on the real clock within 61 s of the computed lead (C7), the acknowledgement (C8), and the same person's next day on the stored event (C16).
- Required capabilities: all seven are exercised — name plus time plus lead in ≤30 s with every form control in the first viewport (C33), persistence across reload with a non-default lead and repeat (C11), the figure within 1 minute of the real clock and mirrored by the band geometry (C4, C5), the state change at the lead without a reload under the offset clock, the real clock and after a 90 s hidden tab (C6, C7, C18), the event name and minutes in words at the cue (C6, C23), the weekday roll and the next occurrence on the following day without re-entry (C15, C16), and the keyboard, focus, target-size and contrast floor including the band's perceivable extent (C22, C26, C27).
- Observable payoff: each falsifier in `spec.md` 31 has a measurement — the cue within 61 s of the computed lead with no reload (C7), the figure within 1 minute of `Date.now()` and the same value as a proportion of the band (C4, C5), no re-entry the next day (C11, C16), no permission prompt and zero third-party requests (C31, C32), the label and the figure agreeing because the label is the instant's truncated minute (C1), and the first-ten-seconds comprehension left to the final review as designed.
- Next use or one-off payoff: with "Repeat on weekdays" the stored event returns each weekday, the next occurrence is one action away (C15) and it runs the following day without re-entry (C16); the one-off session ends in the acknowledgement state, which stops the cue and asks for nothing further (C8); the snooze persists as a 5-minute lead so a deferred cue re-fires after a reload (C9, `spec.md` 52); and the event is removed only through a confirmed action, with both branches graded (C34, C35).
- Contract coverage: the real workflow is exercised by C4 (own event, no badge, saved in this browser), C5 (the figure as a proportion of the band), C6 and C7 (the cue at the computed lead on both clocks), C8 (acknowledgement stops the cue), C9 (deferred cue), C11 (reload keeps the event), C12, C13 and C14 (Now and Passed, and the Now transition while the tab is open), C15 and C16 (weekday roll and the following day's run), C17 (midnight), C18 (hidden tab), C20 (the form's past-time path), C21 (the 80/120-character name), C22 and C26 (keyboard and 390 px), C23 and C24 (the fired cue's structure and the live region), C27 and C28 (contrast, the band's extent and the one warm state), C29 and C30 (the chime, including no chime on the preview, and the storage fallback), C31 and C32 (clean profile, zero third-party requests), C33 (setup time and the lead chips) and C34 and C35 (the reset's two branches), with C1, C2, C3 and E1 covering the labelled Example and its preview.

## What would invalidate the proposed advantage

- A cue later than 61 s after the computed lead, or one that only appears after a reload (C7 measures it; a throttled background tab is the residual risk `spec.md` 68 already concedes in the README cut line).
- A figure that disagrees with the clock: the label is the instant's truncated minute, the 24-hour form keeps its minutes, and C4/C5/C15 pin both.
- Setup that costs as much as the phone alarm it replaces: C33 bounds it at 30 s and one wrong click, but the real comparison is a 20-second alarm, and only the three-person test can settle it.
- Re-entry each day, or a repeat event that never reaches its next occurrence (C15 and C16 exercise it).
- A sample that behaves like a real event: `spec.md` 58 and E1 keep the Example in the runway state at any observation time.
- Being read as "just another timer": the kill criterion in `project/ideas.md` 29 (three time-blind adults) is still unrun and no contract check substitutes for it.

## Assumptions (labelled, not evidence)

- That a time-blind adult would open a one-event web page before a switch rather than their phone alarm, Tiimo/Structured or a Home Assistant automation is unproven; `evidence/stage-1/sources.md` line 625 states this as the honest post-build adoption question.
- T4 is one builder describing their own automation: it establishes that the four-offset pattern is useful to one person and that the installed workaround carries real friction, not that demand exists for this build.
- The persona (Ravi, 14:08, 14:30, managed laptop) is constructed from T4; only the event name and the sentence pattern are verbatim from the source.

## Note for the builder

The digest above is bound to these five files: any edit to `project/brief.md`, `project/spec.md`, `design/direction.md`, `design/ux-contract.md` or `contracts/slice.md` after this point invalidates this review and gate 2's digest check. Write the build against this document, not against an earlier draft. The remaining risk is delivery, not definition: the four states that decide the demo (runway, preview cue, fired cue, Now) and the two clocks (real and `?at=`) are the first things the slice evaluation will drive.

## Evidence

- `evidence/contract-review-slice/digest-round4.txt` — my own `python3 scripts/gate.py slice-review-digest` run and its timestamp (`6c5afd3d8085f1bf50c7e5e67aa333d6fc257c5e8cd4d1b81ef552c11b218cdf`).
- `evidence/contract-review-slice/input-hashes-round4.txt` — sha256 and line counts of the five files this round is bound to.
- `evidence/contract-review-slice/verify-round4.md` — the ten edits with the quoted file:line evidence, the contradiction check and the totals.
- `evidence/contract-review-slice/check-audit-round3.md` — the per-assertion audit of all 39 assertions that this round builds on; `check-audit-round2.md`, `report-round-1.md` and the round 1–3 digests are kept alongside for the record.
- Read but not republished: `project/brief.md`, `project/spec.md`, `design/direction.md`, `design/ux-contract.md`, `contracts/slice.md`, `project/rubric.md`, `project/ideas.md` (Idea D), `evidence/stage-1/sources.md` (T1–T6, prior art, line 625), `pipeline/templates/contract.md`, `scripts/gate.py` (`slice_review_digest`, `check_slice_contract_review`).
