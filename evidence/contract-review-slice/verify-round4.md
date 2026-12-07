# Round 4 — mechanical verification of the four blockers and six notes

Reviewer: evaluator (fireworks/nexus), 2026-12-07. Scope, as instructed: the ten edits below and any
direct contradiction they create. The other 29 assertions were audited in round 3 and are not reopened.

Digest from my own run (`digest-round4.txt`):
`6c5afd3d8085f1bf50c7e5e67aa333d6fc257c5e8cd4d1b81ef552c11b218cdf`.
Input hashes: `input-hashes-round4.txt` — `project/brief.md` unchanged since round 3; the other four changed.

| item | claimed change | what is in the file now | verdict |
|---|---|---|---|
| **K1** | the preview cue is white; C28's exclusivity now agrees | `design/ux-contract.md` 13: "…in the same layout, on the card's white surface…"; 24: "…on the card's normal white surface — the sand surface is reserved for the fired cue, so its arrival is the transition — with 'Standup is in 10 minutes.', … the line 'This is a preview.' and one filled button, 'Back to the runway'."; 55: "…exactly one filled button, 'Back to the runway', all on the card's white surface". `contracts/slice.md` 28 (C10) adds "on the card's white surface". C28 (line 46) unchanged: "no other screen's card uses `#FBF1DE` as its background". `design/direction.md` 21 unchanged: "Amber never appears before the cue, so its arrival is the transition." The only remaining "sand-coloured" in the spec (22, 29) describes the fired cue ("At the lead time the card becomes the sand-coloured get-ready card"; "At 14:20 the card is sand-coloured") — correct sense. No stale preview-sand text anywhere. | **APPLIED, consistent** |
| **K2** | the band boundary has a colour and C27 names the element | `design/direction.md` 22: "Rule: `#DDDACE` 1px hairlines for minute ticks, input borders and dividers. Never as text. Band boundary: a `#5B6662` 1px outline on the runway band (5.96:1 on white); the accent-soft tint never carries an edge or a boundary." `contracts/slice.md` 45 (C27): "…the band's filled portion ([data-band-fill]) against the card is at least 3:1, and the band's extent is perceivable: the outermost edge of [data-band] (a 1px border or outline) is at least 3:1 against the card." Both hooks are declared in the preamble (line 9). The stated ratio is right: #5B6662 on white is 5.96:1, and on the cue's sand it is 5.32:1. | **APPLIED, gradeable** |
| **K3** | E3 is defined by a computed rule | `contracts/slice.md` 59: "…the card contains \"<name> is in N minutes.\" where N equals the ceiling of the minutes remaining to the event instant at the moment the cue appeared (N is 3 when the remaining was between 2:00 and 3:00, and 2 when it was between 1:00 and 2:00)…". Matches the ceiling rule in `project/spec.md` 54. | **APPLIED, deterministic** |
| **K4** | the preamble points at the clean-profile check | `contracts/slice.md` 11: "Any other key present fails the clean-profile check's \"only persisted key\" assertion." No "C27" reference remains anywhere in the contract. | **APPLIED** |
| **N1** | the Example's band window restarts at each regeneration | `project/spec.md` 53: "…the lead flag at `1 - lead/interval`; the Example's window restarts at each regeneration; the figure is the truth…". `contracts/slice.md` 13: "The band's window starts when the page is opened (or the event is started) and restarts at each Example regeneration…". C5 measures at load +60 s, before the first regeneration at +120 s, so its formula is unaffected. | **APPLIED, no conflict with C5** |
| **N2** | the weekend rule is ordered against the 12-hour rule | `project/spec.md` 56 ends: "The weekend rule applies when resolving the next occurrence; a resolved instant that has passed is explained by Now or Passed on its own day first." The earlier 12-hour sentence is retained, so the ordering is now explicit. No check covers a weekend load, so nothing else moves. | **APPLIED** |
| **N3** | "offered and used with one action" | `project/spec.md` 23: "With weekday repeat on, the next weekday occurrence is offered and used with one action." Consistent with C15 and `ux-contract.md` 16. No "automatically" remains. | **APPLIED** |
| **N4** | the preview's lead value is authorised in the spec | `project/spec.md` 22: "The sentence is \"<event name> is in <minutes remaining, rounded up> minutes\", refreshed at most once a minute; a preview of the cue shows the lead's value, because it depicts the lead instant." Consistent with C2 (10 for the sample), C10 (15 for a 15-minute lead) and `ux-contract.md` 55. | **APPLIED** |
| **N5** | C3 covers the round trip over two minutes | `contracts/slice.md` 21: "…a figure equal to the ceiling of the minutes remaining to that same event instant at the moment of return (12 min if the round trip took under 60 s), provided the round trip takes under 2 minutes (after that the event line and figure are those of the regenerated Example); `document.activeElement` is the 'Preview the 10-minute cue' button." Unambiguous despite the trailing proviso. | **APPLIED, gradeable** |
| **N6** | the three missing pins | C10 (28): "…the line \"Saved in this browser only\"… on the card's white surface"; C33 (51): "…exactly three lead chips reading \"5 min\", \"10 min\" and \"15 min\" with 10 selected by default…"; C29 (47): "…zero `start()` calls occur while the preview is shown…". Checked against `ux-contract.md` 31/54 (lead defaults to 10; the flag reads "10 min") and 55 (no chime implied for the preview). | **APPLIED, gradeable** |

## Direct contradictions created by these ten edits

None found. The four checks touched (C3, C10, C27, C29, C33, plus E3) were re-read against the ux-contract and the direction:

- C27's new element names (`[data-band]`, `[data-band-fill]`) are both in the declared instrumentation list; the boundary colour exists in the palette and passes on both the white card and the cue's sand card (5.96:1 and 5.32:1).
- C28's exclusivity and the now-white preview agree with `direction.md` 21 and with `ux-contract.md` 13/24/55; no document still calls the preview sand-coloured.
- C10's "white surface" and "Saved in this browser only" match `ux-contract.md` 35/55.
- C33's chip strings sit beside `ux-contract.md` 31's group phrasing ("Get ready 5 / 10 / 15 minutes before") without collision: the group label and the chips' text can both hold, and the contract preamble establishes that pinned strings come from the contract.
- E3's N is now derived, so no rounding or click-timing choice by the evaluator can fail a correct build.
- No other assertion references the old preview colour, the old cross-reference, the old label rounding, or a static band window.

## Totals

Ten of ten edits applied. 39 assertions, all gradeable as written. No reopened findings.
