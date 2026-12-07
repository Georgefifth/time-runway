# Slice contract audit — round 3, all 35 checks and 4 edge cases

Reviewer: evaluator (fireworks/nexus), 2026-12-07. Audited against the current five inputs only:
`project/brief.md`, `project/spec.md`, `design/direction.md`, `design/ux-contract.md`, `contracts/slice.md`
(sha256 in `input-hashes-round3.txt`). Digest from my own run:
`fccb2a017f476b9d1ccb1280ac82ab7fcc0092e3c6a639f865972bdb04b8ebc6` (`digest-round3.txt`).

Numbering is my own, by contract line: C1 = line 19, C2 = line 20 … C35 = line 53; E1 = line 57.
The contract's only internal cross-reference ("Any other key present fails C27") does not use this
numbering — see K4.

Legend: OK = gradeable as written with a clear pass/fail. FAIL = a correct implementation can fail it,
or it contradicts a graded document. NOTE = a real but non-blocking inconsistency.

## The 35 checks

| # | line | assertion (short) | verdict | why |
|---|---|---|---|---|
| C1 | 19 | first viewport at 1366x625: h1, pinned 24-word subline, badge "Example", "Standup · HH:MM" (instant 12 min after now, label truncated: 14:19 for a 14:07:01 load), "12 min" + caption "left until Standup", [data-band] with "Now" and a "10 min" [data-lead-flag], the sample line, button "Preview the 10-minute cue"; 3 s, no shift | OK | Every string is pinned and the label/figure now agree exactly (14:19 to 14:19 is 11 min 59 s, ceiled to "12 min"). The word count of the pinned subline is 24. Feasible in 625 px. |
| C2 | 20 | preview: "Standup is in 10 minutes.", "This is a preview.", one instruction ≤120 chars, one primary "Back to the runway", no "I've switched", innerText stable at +1.5/+3.0 s | OK | Authorised by `ux-contract.md` 55 ("the lead in words") and C10's 15/10 variant. Note: `spec.md` 22 states the sentence rule for the fired cue only; the preview's lead value is stated in the ux-contract, not the spec (N4). |
| C3 | 21 | back from preview: badge, event-line clock unchanged from load, figure = ceiling of the minutes to that instant (12 if under 60 s), focus on the preview button | OK (narrow) | Self-computing, so no false failure at a normal pace. If the round trip passes 2 minutes the Example has regenerated and the event line necessarily changes — see N5. |
| C4 | 22 | evaluator's own event name and "the next whole five minutes at least 30 minutes ahead" → name, HH:MM, no badge, "Saved in this browser only", figure within 1 min | OK | This is the pattern E3 needs: the input is defined by a computed rule, so the expected value cannot drift. |
| C5 | 23 | Example at load +60 s: [data-now-marker] and [data-band-fill] within 6 px of the elapsed fraction, [data-lead-flag] within 6 px of 1 − 10/12 | OK | Hooks are declared (preamble 9) and the model matches `spec.md` 53 and `direction.md` 40. |
| C6 | 24 | ?at= 14:19:58 → state "cue" between 14:20:00.000 and 14:20:02.000, "Project Sync is in 10 minutes", no reload, no negative sample | OK | Fixed clock, fixed instant, stated tolerance. |
| C7 | 25 | real clock, event 6 min ahead, lead 5 → cue ≤61 s after the computed lead, no reload, timestamps recorded | OK | The spec's own falsifier is graded. The minute-quantised input does not matter because the assertion is the latency from the computed instant. |
| C8 | 26 | "I've switched" → "Nice. You can close this tab.", state "switched", one primary "Set the next event", 61 s with zero live-region mutations and no re-fire | OK | Pinned copy, stated window. |
| C9 | 27 | "5 more minutes" → runway, figure still the time to 14:30 (±1 min), flag "5 min", stored lead 5, 60 s with zero mutations; reload at 14:24:50 → cue at 14:25:00 ±2 s "is in 5 minutes" | OK | Matches `spec.md` 22 and 52 (a snooze stores leadMinutes 5) and `ux-contract.md` 38. |
| C10 | 28 | saved event with leadMinutes 15 → "Your event", primary "Preview the 15-minute cue", preview carries the saved name and "15 minutes", "Back to the runway" only primary; lead 10 → "Preview the 10-minute cue" and "10 minutes" | OK | Fixed: the label now follows the lead. Consistent with `ux-contract.md` 11/13/55. |
| C11 | 29 | reload with a non-default lead and repeat on → same four values, no badge, localStorage parses to them | OK | Seeding rule available (preamble 11). |
| C12 | 30 | seeded event 10 min past, repeat off → state "now", "Project Sync started 10 minutes ago.", one primary "Set the next event" | OK | Matches `spec.md` 59 and `ux-contract.md` 15/57. |
| C13 | 31 | seeded event 4 h past, repeat off → state "passed", "HH:MM has already passed today.", one primary "Use tomorrow"; then "Tomorrow · HH:MM", figure within 2 min, N h M min form | OK | ≈20 h interval displays "20 h" or "19 h 5x min"; both inside the tolerance. |
| C14 | 32 | cue open at ?at= 10 s before the instant → within 2 s state "now", "Project Sync started just now.", one primary "Set the next event", no negative sample, live region mutates exactly once | OK | Covers the Now screen while the tab stays open. |
| C15 | 33 | Friday 19:10, 18:00 repeat event → state "passed", literal "Monday" and "18:00", primary "Use the next weekday"; then "Monday · 18:00", figure "2 days 22 h 50 min" (±2 min), target is a Monday | OK | Consistent now with `spec.md` 56 (a passed instant stays on its day for 12 hours) and 55 (24 h+ keeps the minutes). The expected string is right: Friday 19:10:00 → Monday 18:00:00 is 70 h 50 min. |
| C16 | 34 | same saved event, Monday 17:40 → runway, name at 18:00, "20 min", no re-entry; ?at= 17:50 → cue "is in 10 minutes" | OK | The follow-on run on the stored event. |
| C17 | 35 | 00:10 next day, ?at= 23:49:30 → "21 min" at 23:49:30, "11 min" at 23:59:30, cue at 00:00:00 ±2 s, instant stays the next day's 00:10, no reload | OK | Ceiling rounding + the resolved-instant rule make it deterministic. ~11 minutes of real waiting is a cost, not a defect. |
| C18 | 36 | hidden 90 s by a second tab → state on the first frame after visibilitychange matches the clock, ≤1 state change, 50 ms sampling never >1 min off | OK | `bringToFront()` on a second page gives `document.hidden === true` on the first. |
| C19 | 37 | empty name/time → messages, aria-invalid, aria-describedby, focus kept, nothing saved | OK | Matches `ux-contract.md` 54. |
| C20 | 38 | repeat off, "Project Sync" 08:55 at 09:00 → kept, "08:55 has already passed today." linked by aria-describedby, nothing saved, primary "Use tomorrow"; then "Tomorrow · 08:55"; repeat on → "Use the next weekday"; 00:10 at 23:49 accepted as tomorrow with a figure near "21 min" | OK | Matches `spec.md` 57 and `ux-contract.md` 54. Run it with ?at= for the exact strings. |
| C21 | 39 | 80 × "W" one line at 390 px, no overflow, full string in title; 120 accepted and saved | OK | Matches `spec.md` 52 and `ux-contract.md` 54. |
| C22 | 40 | keyboard: order, visible focus, Space/Enter, Enter starts, native input[type=time] typed, Shift+Tab to the previous control (browser chrome from the first is not a failure), Tab 60 times reaches every control both ways and returns, no trap | OK | The round-2 trap instruction is gone; this is now correct browser behaviour. |
| C23 | 41 | fired cue: "Get ready" badge, one instruction, one primary "I've switched", "5 more minutes" not primary, "Back to the runway" text link | OK | Matches `ux-contract.md` 56 and `spec.md` 22. |
| C24 | 42 | one aria-live region, 1 mutation within 10 s of the cue, 0 in the 60 s before and after ack, text has the name and minutes, runway card does not contain "is in" | OK | Counts and windows are gradeable; "is in" is the greyscale test. |
| C25 | 43 | reduced motion: 0 s transitions, [data-band-fill] width changes in 60 s, [data-lead-flag] stays at 1 − lead/interval, cue still on time | OK | The impossible flag motion is gone. |
| C26 | 44 | 390x760 for home, form, cue, now, switched, passed: primary above 760, no overflow, 44x44, inline links 24x24 underlined and listed, ≥14 px | OK | All six card states included now. |
| C27 | 45 | contrast ≥4.5:1 for every visible text element in runway, form, cue, now, passed; **the band's fill and its boundary against the card** ≥3:1 | FAIL | The text half is gradeable and the palette supports it (teal 6.4:1, cue ink on sand 5.5:1, muted 6:1, error 6.5:1). The second half is not: "boundary" names no element, and with the documented palette the band's unfilled remainder is accent-soft `#DCEBE6` at **1.23:1** on white, so a palette-compliant band fails 3:1. A low-vision user also cannot see where the band ends. See K2. |
| C28 | 46 | fired cue's card background `#FBF1DE`, sentence and instruction `#8A5510`, **and no other screen's card uses `#FBF1DE`** | FAIL | `ux-contract.md` 24 says the **preview** "card becomes the sand-coloured cue", and the preview is a separate screen (`ux-contract.md` 13). So a build that follows the ux-contract fails this check, while a build that follows this check contradicts the ux-contract's own account of the first 15 seconds. See K1. |
| C29 | 47 | chime spies: off → 0 AudioContexts; on + cue → 1 context, 2 starts within 2 s, <1.5 s, data-chime-count "1", persists | OK | Declared instrumentation, gradeable. Optional extra: 0 starts while the preview is shown (N6). |
| C30 | 48 | localStorage getter throws → all states render, one "won't remember" sentence, 0 onerror, no dialog | OK | Matches `ux-contract.md` 44/53. |
| C31 | 49 | fresh context: 0 permission prompts, 0 beforeinstallprompt, no account, only `time-runway/event-v1` persisted | OK | The preamble's pointer to this check is mis-numbered (K4). |
| C32 | 50 | every request same-origin; abort the font → renders, flow completes, no text <14 px | OK | Matches `spec.md` 47 (self-hosted @fontsource). |
| C33 | 51 | "Use my own event" → name, time, three chips, "Start the runway", "Cancel" in the first viewport at 1366x625 and 390x760; ≤30 s and ≤1 wrong click | OK | Required capability 1. The chip values and the default 10 are not asserted (N6). |
| C34 | 52 | "Forget this event" → "Yes, forget" → Example badge, figure 12 min, key null, focus on "Use my own event" | OK | The regenerated Example gives exactly 12 min. |
| C35 | 53 | the confirmation open → "Keep" → event still stored, "Your event" with the name, focus back on "Forget this event" | OK | The data-loss branch is now graded. |
| E1 | 57 | ?at= 15:00, 23:55, 00:05 → instant 12 min after now, label truncated, "12 min", "10 min", badge and sample line, no passed Example; left open 4 minutes → still "runway", event line again 12 min ahead, no cue/Now/Passed | OK | Matches `spec.md` 58. The regeneration at +2 and +4 minutes keeps the card in the runway state. |
| E2 | 58 | change the lead chip → flag, cue sentence uses the remaining minutes, stored value | OK | Now consistent with `spec.md` 22. |
| E3 | 59 | event 3 minutes ahead, lead 10 → state "cue" with no runway sample between, card contains "<name> is in 3 minutes.", only filled button "I've switched", no negative sample | FAIL (one clause) | The behaviour is right and the round-2 misstatement is fixed, but the literal "3 minutes" depends on the evaluator's own timing: the input is minute-granular and the number is the *remaining* minutes. Enter 10:10 at 10:07:00 and click 20 s later → remaining 2:40 → "3 minutes" (pass); click 70 s later, or enter 10:11 → "2 minutes" or "4 minutes" (false fail). C4 shows the fix: define the input by a computed rule. See K3. |
| E4 | 60 | name with `<script>alert(1)</script>` and a quote → literal text, no execution, JSON round-trips, string in the line and title | OK | Directly gradeable. |

## Blockers (exact replacement text)

**K1 — C28 forbids the sand preview that the ux-contract requires.** `ux-contract.md` 24: "The card becomes the sand-coloured cue: 'Standup is in 10 minutes.'…" versus C28: "no other screen's card uses `#FBF1DE` as its background" (the preview is a separate screen, `ux-contract.md` 13). `direction.md` 21 backs C28 ("Amber never appears before the cue, so its arrival is the transition"), so the ux-contract is the outlier, but it is the document that describes the money moment.
Rewrite `ux-contract.md` 24: `The card shows the cue's layout, sentence and one instruction on the card's normal white surface — the sand surface is reserved for the fired cue, so its arrival is the transition — with the line "This is a preview." and one filled button, "Back to the runway".`
Rewrite `ux-contract.md` 13's purpose to `Show exactly what the warning will say and do, in the same layout, on the card's white surface, without pretending the moment has arrived.`
(If you would rather keep the preview sand-coloured, then delete "and no other screen's card uses `#FBF1DE` as its background" from C28 and change `direction.md` 21 to "Amber appears only in the cue card and the lead flag" — but then colour stops marking the real cue, which is the direction's signature. Pick one; do not leave both.)

**K2 — C27's band boundary cannot be met with the documented palette.** The band's unfilled remainder is accent-soft `#DCEBE6`: 1.23:1 on white, far under 3:1, and the palette has no colour assigned to the band's edge (`direction.md` 22 gives `#DDDACE` for ticks, input borders and dividers, which is 1.25:1). As written, either the evaluator cannot tell what "boundary" is, or a palette-compliant band fails.
Rewrite C27's second clause: `and the band's filled portion ([data-band-fill]) against the card is at least 3:1, and the band's extent is perceivable: the outermost edge of [data-band] (a 1px border or outline) is at least 3:1 against the card`.
Add to `direction.md` 22: `Band boundary: #5B6662 1px outline on the runway band (5.96:1 on white). The accent-soft tint never carries an edge or a boundary.`
This is not cosmetic: for the low-vision user this product claims to serve, the band's extent is the thing that has to be visible.

**K3 — E3's literal "3 minutes" can fail a correct build.** Replace `the card contains "<name> is in 3 minutes."` with `the card contains "<name> is in N minutes." where N equals the ceiling of the minutes remaining to the event instant at the moment the cue appeared (N is 3 when the remaining was between 2:00 and 3:00, and 2 when it was between 1:00 and 2:00)`.

**K4 — the preamble points at the wrong check.** Line 11: `Any other key present fails C27` — C27 is the contrast check; the "only persisted key" assertion is the clean-profile check on line 49. Replace with `Any other key present fails the clean-profile check (the "only persisted key" assertion)`.

## Notes (real, not verdict-blocking)

- **N1 — the Example's regeneration does not restart the band window.** `spec.md` 53 and the preamble 13 start the window at page open or event start; `spec.md` 58 regenerates the Example "as a fresh 12-minute window" every 2 minutes. If the band window is not reset, the marker lands exactly on the flag (2/12 = 1 − 10/12) while the card is still the runway, which `direction.md` 40 says cannot happen. Add to `spec.md` 53 and the preamble 13: `the Example's window restarts at each regeneration`.
- **N2 — the weekend rule and the 12-hour rule are unordered.** On a Saturday 19:00 load with an 18:00 repeat event, `spec.md` 56 sentence 2 ("a resolved date that is a Saturday or Sunday moves to Monday") and sentence 3 ("a passed instant stays on its own day for the first 12 hours") give different screens. Append: `The weekend rule applies when resolving the next occurrence; a resolved instant that has passed is explained by Now or Passed on its own day first.` No check covers a weekend load, so nothing fails today; a builder must still choose.
- **N3 — `spec.md` 23 says the next weekday occurrence is "offered and used automatically"**, while C15 and `ux-contract.md` 16 make it one action ("Use the next weekday"). Change to `offered and used with one action`.
- **N4 — the preview's number is authorised only by the ux-contract.** `spec.md` 22 states the sentence as the *remaining* minutes; the preview shows the *lead* (10 while the event is 12 minutes away) because `ux-contract.md` 55 says "the lead in words". Add to `spec.md` 22: `A preview of the cue shows the lead's value, because it depicts the lead instant.`
- **N5 — C3's "event-line clock unchanged from load"** holds only while the round trip is under 2 minutes (the Example regenerates at its lead). Append: `provided the round trip takes under 2 minutes; after that the event line and figure are those of the regenerated Example`.
- **N6 — small pins left out.** C10 should also require "Saved in this browser only" for a returning saved event (`ux-contract.md` 35); C33 should assert the three chip values 5/10/15 and that 10 is selected by default (`ux-contract.md` 54); C29 could assert 0 chime starts while the preview is shown with the sound on.

## What round 2 asked for, and whether it landed

- B1 (cue number rule) — yes: `spec.md` 22, `ux-contract.md` 37/56, E3 expects the remaining minutes. Residual: E3's literal (K3) and the preview clause (N4).
- B2 (flag motion) — yes: C25.
- B3 (Shift+Tab trap) — yes: C22.
- B4 (repeat + passed) — yes: `spec.md` 56 rewritten, story 5 rewritten, C15/`ux-contract.md` 16/58 now agree.
- B5 (24 h+ format) — yes: `spec.md` 55 and C15 ("2 days 22 h 50 min").
- B6 (button label) — yes: `ux-contract.md` 11/13, C10 tests 15 and 10, C1 keeps 10 for the sample.
- B7 (Example life cycle) — yes: `spec.md` 58, `ux-contract.md` 53, E1's 4-minute clause. Residual: the band window (N1).
- B8 (hooks) — yes: preamble 9, used by C5 and C25.
- B9–B21 — all present and gradeable: C3's computed figure, the truncated label across spec/direction/ux/C1/E1, the form's past-time path (C20) with `spec.md` 57, the Keep branch (C35), the fired cue's structure (C23), "This is a preview." (C2), contrast (C27 — see K2 for its band clause), the cue surface (C28 — see K1), the direction's event line, the brief's step 4, the seeding rule (preamble 11), the snooze's persistence (`spec.md` 52), the pinned copy and C24's "is in" test, C26's six states.

## Totals

- 39 assertions (35 checks + 4 edge cases).
- Gradeable as written with a clear pass/fail: 36.
- Blockers: C27 (band boundary), C28 (sand preview), E3 (literal "3 minutes"), plus the preamble's mis-numbered cross-reference (K4).
- Non-blocking: N1–N6.
- All 21 round-2 items are resolved; the three round-3 blockers are new, each a one-clause edit, and two of them (C27, C28) are contradictions with a graded document rather than a missing check.
