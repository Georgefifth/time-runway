# Design direction: Time Runway

Chosen with `python3 scripts/pick_direction.py --domain "time blindness transition timer accessibility productivity" --seed time-runway`, then adapted. Base id: **clinical-calm**, warmed into "Quiet timetable".

## Direction

Quiet timetable: calm, legible, grown-up. A first-time user should feel they have opened a well-printed timetable card, not a productivity dashboard — the whole product is one interval, one plain sentence and one button, on warm paper with a single teal accent and one amber "get ready" state.

Adapted from clinical-calm (cold #F7FAFA paper, bright #0E7C86 teal): the ground is warmed to stone paper so it reads as a printed card rather than a hospital form, the accent is darkened to pass 4.5:1 as body text, and the secondary amber is reserved for exactly one state — the lead cue — so colour carries real meaning instead of decoration.

## Palette

Every colour has one job. The running/appointment states are teal-neutral; the get-ready state is the only warm surface in the product.

- Surface (page ground): `#F2F1EB` warm stone paper. Used for the page only, never inside the card.
- Surface (card): `#FFFFFF`. The runway card, the form card and the get-ready card all sit on it.
- Text (primary): `#17211F` near-ink green-black. All headings, values and body.
- Text (muted): `#5B6662` for labels, the event clock and secondary explanations. Passes 4.5:1 on white; never used below 14px.
- Accent (primary action only): `#0F6B63` deep teal. Filled primary buttons, the now marker, the remaining-time fill. One accent, one job; never as a status colour.
- Accent soft: `#DCEBE6` tint for the remaining interval inside the runway band and for the selected lead-time chip.
- Cue surface: `#FBF1DE` warm sand, with `#8A5510` cue ink. Used for the get-ready card and the lead flag only. Amber never appears before the cue, so its arrival is the transition.
- Rule: `#5B6662` 1px boundaries on controls (inputs, lead chips, outline buttons, switches) — 5.96:1 on white, above the 3:1 WCAG 1.4.11 floor; `#DDDACE` 1px hairlines only for minute ticks and decorative dividers, never as text and never as a control boundary. Band boundary: the same `#5B6662` outline (5.96:1 on white); the accent-soft tint never carries an edge or a boundary.
- Error: `#A33B2B` for bad input and the "time already passed" note, always paired with words, never colour alone.

## Fonts

Both typefaces are from the Braille Institute's Atkinson Hyperlegible family: chosen because the product's subject is legibility for a user who is already overloaded, and because the squared-off letterforms give the page a character that Inter and Roboto do not.

- Display: `Atkinson Hyperlegible Next` at 700 for the page heading and the event name, 400 for body copy.
- Text: `Atkinson Hyperlegible Next` at 400/700, 17px, line height 1.55.
- Data (figures and clock times only): `Atkinson Hyperlegible Mono` at 500 with tabular figures — the big remaining interval ("12 min"), the start/end clock labels and the minute ticks.
- Size scale: 17px body, 14px labels, 64px remaining interval, 34px get-ready sentence, 28px event name, 22px section heading. Nothing below 14px, nothing in uppercase.

## Layout archetype

One centred column, 880px wide, on the stone ground, with the product card as the only object: a 24px-radius white card that holds a single "Standup · 14:19" line (the bundled Example is always 12 minutes ahead of the visitor's clock, its label truncated to that instant's minute), one very large remaining figure, the full-width runway band, and one teal primary button. The heading and one-sentence explanation sit above the card, left-aligned to the same column. Settings (name, time, lead chips, weekday repeat, chime) take the card's place only after "Use my own event", so the first screen never shows a form and a result at once. Nothing is below the fold on the first screen at 1366x625; the explainer, the honest prior-art note and the reset link sit under the card as quiet text. This is a timetable card, not a dashboard: no navigation, no sidebar, no KPI tiles.

## Signature element

The runway band: a full-width 56px interval bar whose window runs from the moment the page was opened (or the runway was started) to the event time, marked with faint minute ticks, filled teal up to a round now-marker that carries the "Now" label, with a dashed lead line and a small sand flag reading "10 min" standing at the lead-time position. When the now-marker reaches the flag the band turns sand, the flag fills and the card becomes the get-ready card. A screenshot of that band with "12 min" above it is recognisably Time Runway.

## Why this fits the user

The user is an autistic or ADHD adult at a desk on a work or school laptop, mid-task, mildly anxious about a meeting they cannot feel coming. They do not need another busy app; they need one number, one spatial picture and one sentence telling them what to do next. Warm paper and a single accent keep the page quiet enough to leave open in a tab all afternoon, the oversized remaining figure answers "how long?" from across a desk, and the one warm state is unmistakably different from the rest of the page so the cue is felt rather than read.

## What this is not

- Not a dark "focus app": near-black with a cyan ring and monospace everywhere is the default AI look and would make an already-anxious page feel like a terminal.
- Not a pastel wellness app: rounded blobs, gradients and soft illustrations would read as a children's app and undercut the claim that this is a real tool for adults at work.
- Not a calendar or planner interface: no week grid, no event list, no sidebar of days. Prior art (Tiimo, Structured, Google Calendar) already owns that surface.
- Not a dashboard: no KPI tiles, no progress ring, no stat row. One interval only.

## References

Real products studied (captures in `design/references/`):

- `chatgpt.png` (chatgpt.com, the human's stated bar): one centred object is the whole product, huge calm whitespace, one plain heading, a single soft shadow. Borrowed: the card-as-product composition and restrained chrome. Not borrowed: its grey-on-white neutrality, which would make the cue invisible.
- `kiro.png` (kiro.dev, the human's stated bar): a tinted page ground with a large rounded white content panel, a strong display/body size contrast, one accent used only on primary buttons, and real UI shown at full fidelity. Borrowed: the tinted-ground/white-card layering, the accent discipline, and the 24px container radius.
- `timetimer.png` (timetimer.com, the conceptual ancestor of visual time): a physical timer whose whole meaning is a shrinking coloured disc, legible from across a room. Borrowed: the idea of one large non-numeric time object; rejected: the branded hardware nostalgia and the red sale banner density.
