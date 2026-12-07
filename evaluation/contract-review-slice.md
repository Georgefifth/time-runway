# Evaluation: contract slice review, round 3 (final round)

- contract: contract-review-slice
- verdict: FAIL
- product value: PASS
- reviewed slice digest: fccb2a017f476b9d1ccb1280ac82ab7fcc0092e3c6a639f865972bdb04b8ebc6
- round: 3
- builder_model: not recorded in STATE.md or project/config.json
- evaluator_model: fireworks/nexus
- reviewed inputs: project/brief.md, project/spec.md, design/direction.md, design/ux-contract.md, contracts/slice.md (sha256 in evidence/contract-review-slice/input-hashes-round3.txt; digest produced by my own `python3 scripts/gate.py slice-review-digest`, output in digest-round3.txt)
- assertions audited: 39 (35 checks + 4 edge cases): 36 gradeable as written, 3 blockers, plus 1 mis-numbered cross-reference and 6 non-blocking notes
- product opened: no (stage 2, no app, no src/, no index.html; desk review by design)

All 21 items from round 2 are applied and verified against the current files. The slice tests the promise end to end, so `product value: PASS`. The verdict is still `FAIL` for three assertions that can fail a correct implementation, and I am not certifying a document that would mark the build wrong on its own signature state. Each is a one-clause edit; the full per-assertion table is `evidence/contract-review-slice/check-audit-round3.md`.

## Defects first

### Blockers

**K1. C28 forbids the sand preview that the ux-contract describes as the product's money moment.** `design/ux-contract.md` 24 says "The card becomes the sand-coloured cue: 'Standup is in 10 minutes.'…". C28 says "no other screen's card uses `#FBF1DE` as its background", and the preview is a separate screen (ux-contract 13, "Cue, preview"). `direction.md` 21 backs C28 ("Amber never appears before the cue, so its arrival is the transition"), so the ux-contract is the outlier — but it is the document that narrates the first 15 seconds, and a builder following it produces a sand preview that fails C28. Right now the two graded documents disagree about the one colour that carries the product's state change.

Rewrite `ux-contract.md` 24: `The card shows the cue's layout, sentence and one instruction on the card's normal white surface — the sand surface is reserved for the fired cue, so its arrival is the transition — with the line "This is a preview." and one filled button, "Back to the runway".`
Rewrite `ux-contract.md` 13's purpose: `Show exactly what the warning will say and do, in the same layout, on the card's white surface, without pretending the moment has arrived.`
If you would rather keep the sand preview, then delete "and no other screen's card uses `#FBF1DE` as its background" from C28 and change `direction.md` 21 to "Amber appears only in the cue card and the lead flag" — but then colour stops marking the real cue, which is the direction's signature element. Pick one; do not leave both.

**K2. C27's band boundary cannot be met with the documented palette.** C27 requires "the band's fill and its boundary against the card are at least 3:1". The band's unfilled remainder is accent-soft `#DCEBE6` — 1.23:1 on white — and `direction.md` 22 assigns no colour to the band's edge (`#DDDACE` is 1.25:1 and reserved for ticks, input borders and dividers). So "boundary" names no element, and a palette-compliant band cannot reach 3:1 on its extent. The text half of C27 is fine and the palette supports it (teal 6.4:1, cue ink on sand 5.5:1, muted 6:1, error 6.5:1).

Rewrite C27's second clause: `and the band's filled portion ([data-band-fill]) against the card is at least 3:1, and the band's extent is perceivable: the outermost edge of [data-band] (a 1px border or outline) is at least 3:1 against the card`.
Add to `direction.md` 22: `Band boundary: #5B6662 1px outline on the runway band (5.96:1 on white). The accent-soft tint never carries an edge or a boundary.`
This is not a formality: for the low-vision user this product claims to serve, the band's extent is the thing that has to be visible.

**K3. E3's literal "3 minutes" can fail a correct build.** The behaviour is right and the round-2 misstatement is gone, but the input is minute-granular and the number is the remaining minutes: enter 10:10 at 10:07:00 and click 20 s later and a correct build says "3 minutes"; click 70 s later, or enter 10:11, and it correctly says "2 minutes" or "4 minutes" and the check fails it. C4 already shows the fix — define the input by a computed rule so the expected value cannot drift.
Replace `the card contains "<name> is in 3 minutes."` with `the card contains "<name> is in N minutes." where N equals the ceiling of the minutes remaining to the event instant at the moment the cue appeared (N is 3 when the remaining was between 2:00 and 3:00, and 2 when it was between 1:00 and 2:00)`.

**K4. The preamble points at the wrong check.** Line 11 says "Any other key present fails C27"; C27 is the contrast check, and the "only persisted key" assertion is the clean-profile check on line 49. Replace with `Any other key present fails the clean-profile check (the "only persisted key" assertion)`.

### Not blocking, but fix them in the same pass

- **N1. The Example's regeneration does not restart the band window.** `spec.md` 53 and preamble 13 start the window at page open or event start; `spec.md` 58 regenerates the Example every 2 minutes. Without a reset the marker lands exactly on the flag (2/12 = 1 − 10/12) while the card is still the runway — which `direction.md` 40 says cannot happen. Add to `spec.md` 53 and preamble 13: `the Example's window restarts at each regeneration`.
- **N2. The weekend rule and the 12-hour rule are unordered.** On a Saturday 19:00 load with an 18:00 repeat event, `spec.md` 56's "a resolved date that is a Saturday or Sunday moves to Monday" and its "a passed instant stays on its own day for the first 12 hours" give different screens. Append: `The weekend rule applies when resolving the next occurrence; a resolved instant that has passed is explained by Now or Passed on its own day first.` No check covers a weekend load, so nothing fails today, but the builder must choose.
- **N3. `spec.md` 23 says the next weekday occurrence is "offered and used automatically"**, while C15 and `ux-contract.md` 16 make it one action. Change to `offered and used with one action`.
- **N4. The preview's number is authorised only by the ux-contract.** `spec.md` 22 states the sentence as the remaining minutes; the preview shows the lead (10 while the event is 12 minutes away) because `ux-contract.md` 55 says "the lead in words". Add to `spec.md` 22: `A preview of the cue shows the lead's value, because it depicts the lead instant.`
- **N5. C3's "event-line clock unchanged from load"** holds only while the round trip is under 2 minutes. Append: `provided the round trip takes under 2 minutes; after that the event line and figure are those of the regenerated Example`.
- **N6. Three small pins left out.** C10 should also require "Saved in this browser only" for a returning saved event (`ux-contract.md` 35); C33 should assert the three chip values 5/10/15 and that 10 is selected by default (`ux-contract.md` 54); C29 could assert 0 chime starts while the preview is shown with the sound on.

## Contract checks

Per-assertion verdicts and reasons: `evidence/contract-review-slice/check-audit-round3.md`.

- Gradeable as written (36): C1–C26, C29–C35, E1, E2, E4 — with N1–N6 as small notes.
- Blockers (3): C27 (band boundary), C28 (sand preview), E3 (literal "3 minutes"), plus the preamble's mis-numbered cross-reference (K4).
- Round 2's 21 items: all applied. The cue-number rule, the flag's static position, the Shift+Tab trap, the repeat-plus-passed ordering, the 24-hour format, the dynamic preview label, the Example's life cycle, the declared hooks, the form's past-time path, the Keep branch, the fired cue's structure, "This is a preview.", contrast, the cue surface, the truncated label, the seeding rule, the snooze's persistence and the pinned copy are all present and consistent — except where K1 and K2 touch them.

## Product value findings

- Current workflow: T4's own account (`evidence/stage-1/sources.md` lines 573-579) is the researched baseline — "2:30 PM means nothing to my brain. '15 minutes until Project Sync' = actionable. So I built countdown announcements at: 1 hour, 30 minutes, 15 minutes, 5 minutes", an installed Home Assistant chain needing a hub and YAML; the alternatives are a phone alarm set by hand for 14:20 on a second device, Tiimo (its FAQ: the web app is premium, free is iOS/Android only), Structured (installed), TimeSense (a zero-install countdown the user must set, which still needs the duration estimate T3 says is unreliable) and Google Calendar (shows the time, not a cue); to repeat any of them the user re-sets the alarm or rebuilds the block before getting absorbed.
- Representative case: a constructed persona built on T4 (the real person's event name "Project Sync" is kept verbatim; the name Ravi and the 14:08/14:30 times are constructed) — mid-task at 14:08 on a managed laptop where installs and calendar access are blocked, Project Sync at 14:30, lead 10, cue at 14:20 acknowledged at 14:20:40, joined on time; the contract reproduces it five ways: the evaluator's own event name at the real clock (C4), the cue at 14:19:58 under the offset clock (C6), the cue on the real clock within 61 s of the computed lead (C7), the acknowledgement (C8), and the same person's next day on the stored event (C16).
- Required capabilities: all seven are exercised — name plus time plus lead in ≤30 s with every control in the first viewport (C33), persistence across reload with a non-default lead and repeat (C11), the figure within 1 minute of the real clock and the same value as a proportion of the band (C4, C5), the state change at the lead without a reload under the offset clock, the real clock and after a 90 s hidden tab (C6, C7, C18), the event name and minutes in words at the cue (C6, C23), the weekday roll and the next occurrence on the following day without re-entry (C15, C16), and the keyboard, focus, size and contrast floor (C22, C26, C27) — with C27's band clause and C28's preview colour being the two items that must be settled before the build (K1, K2).
- Observable payoff: each falsifier in `spec.md` 31 now has a measurement — the cue within 61 s of the computed lead with no reload (C7), the figure within 1 minute of `Date.now()` and mirrored by the band geometry (C4, C5), no re-entry the next day (C11, C16), no permission prompt and zero third-party requests (C31, C32), the label and the figure agreeing because the label is now the instant's truncated minute (C1), and the first-ten-seconds comprehension left to the final review as designed.
- Next use or one-off payoff: with "Repeat on weekdays" the stored event returns each weekday, the next occurrence is one action away (C15) and it runs the following day without re-entry (C16); the one-off session ends in the acknowledgement state, which stops the cue and asks for nothing further (C8); the snooze persists as a 5-minute lead so a deferred cue re-fires after a reload (C9, `spec.md` 52); and the event is removed only through a confirmed action, with both branches graded (C34, C35).
- Contract coverage: the real workflow is exercised by C4 (own event, no badge, saved in this browser), C5 (the figure as a proportion of the band), C6 and C7 (the cue at the computed lead on both clocks), C8 (acknowledgement stops the cue), C9 (deferred cue), C11 (reload keeps the event), C12, C13 and C14 (Now and Passed, and the Now transition while the tab is open), C15 and C16 (weekday roll and the following day's run), C17 (midnight), C18 (hidden tab), C20 (the form's past-time path), C21 (the 80/120-character name), C22 and C26 (keyboard and 390 px), C23 and C24 (the fired cue's structure and the live region), C27 and C28 (contrast and the one warm state), C29 and C30 (chime and storage fallback), C31 and C32 (clean profile, zero third-party requests), C33 (setup time) and C34 and C35 (the reset's two branches), with C1, C2, C3 and E1 covering the labelled Example and its preview.

## What would invalidate the proposed advantage

- A cue later than 61 s after the computed lead, or one that only appears after a reload (C7 measures it; a throttled background tab is the residual risk `spec.md` 68 already concedes).
- A figure that disagrees with the clock — the label is now the instant's truncated minute, so the last place this could appear is the 24-hour format, which C15 now pins to "2 days 22 h 50 min".
- Setup that costs as much as the phone alarm it replaces: C33 bounds it at 30 s and one wrong click, but the real comparison is a 20-second alarm, and only the three-person test can settle it.
- Re-entry each day, or a repeat event that never reaches its next occurrence (C15 and C16 now exercise it).
- A sample that behaves like a real event: `spec.md` 58 and E1 now keep the Example in the runway state, which removes the round-2 risk that a judge would meet "I've switched" on a meeting that does not exist.
- Being read as "just another timer": the kill criterion in `project/ideas.md` 29 (three time-blind adults) is still unrun and no contract check substitutes for it.

## Assumptions (labelled, not evidence)

- That a time-blind adult would open a one-event web page before a switch rather than their phone alarm, Tiimo/Structured or a Home Assistant automation is unproven; `evidence/stage-1/sources.md` line 625 states this as the honest post-build adoption question.
- T4 is one builder describing their own automation: it establishes that the four-offset pattern is useful to one person and that the installed workaround carries real friction, not that demand exists for this build.
- The persona (Ravi, 14:08, 14:30, managed laptop) is constructed from T4; only the event name and the sentence pattern are verbatim from the source.

## Process note

This is the third and last review round. Round 3's three blockers are new and each is a one-clause edit; none of them touches the value path, which is why `product value` is `PASS`. The gate's single check (`independent slice contract review approves product value`) needs both keys at `PASS`, so stage 2 stays shut until K1–K4 are applied. Because any edit changes the digest, the options are: authorise a short mechanical re-check of the four edits, or accept the risk knowingly. K1 and K2 are the two that matter — one decides the colour of the product's signature state, the other decides whether a low-vision user can see the band at all.

## Evidence

- `evidence/contract-review-slice/digest-round3.txt` — my own `python3 scripts/gate.py slice-review-digest` run and its timestamp (`fccb2a017f476b9d1ccb1280ac82ab7fcc0092e3c6a639f865972bdb04b8ebc6`).
- `evidence/contract-review-slice/input-hashes-round3.txt` — sha256 and line counts of the five files this round is bound to; all five changed since round 2.
- `evidence/contract-review-slice/check-audit-round3.md` — all 39 assertions with verdict and reason, the four blocker rewrites (K1–K4), the six notes (N1–N6) and the round-2 verification line.
- `evidence/contract-review-slice/check-audit-round2.md`, `report-round-1.md`, `digest-round2.txt`, `digest.txt`, `input-hashes.txt`, `input-hashes-round2.txt` — the earlier rounds kept for the record.
- Read but not republished: `project/brief.md`, `project/spec.md`, `design/direction.md`, `design/ux-contract.md`, `contracts/slice.md`, `project/rubric.md`, `project/ideas.md` (Idea D), `evidence/stage-1/sources.md` (T1–T6, prior art, line 625), `pipeline/templates/contract.md`, `scripts/gate.py` (`slice_review_digest`, `check_slice_contract_review`).
