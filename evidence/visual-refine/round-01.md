# Visual Refinement Brief

- **Model:** `fireworks/firerouter`
- **Model grade:** `passable` (model pass=`False`, effective pass=`False`)
- **Summary:** Palette, card, and mono runway read true to the Quiet timetable direction, but the split action row, tight card padding, and a cramped one-line remaining figure on mobile keep it short of ship-ready.

## Defects & CSS/Layout Fixes (Top 6)

1. **[HIGH | mobile] Remaining-time row**
   - Observed: At 390px the 64px figure and the caption "left until Standup" are forced onto one line, and the caption runs to within ~4px of the card border, blowing past the card's inner padding and reading as a squeezed fragment instead of a headline value.
   - Fix: @media (max-width: 600px) { .runway__remaining { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-1); } .runway__remaining .figure { font-size: var(--text-display); line-height: 1; } .runway__remaining .figure-caption { font-size: var(--text-sm); color: var(--text-muted); } }
2. **[MEDIUM | both] Card actions**
   - Observed: A filled teal button and an equal-height outlined button sit side by side, giving the card two competing primaries and adding a third heavy box border on an 880px card that the direction specifies as "one button".
   - Fix: .btn--primary { display: block; width: 100%; } .btn--secondary { border: 0; background: transparent; box-shadow: none; color: var(--accent-primary); font-size: var(--text-sm); padding: var(--space-2) 0; min-height: 0; text-decoration: underline; text-underline-offset: 3px; margin-top: var(--space-2); }
3. **[MEDIUM | desktop] Card padding**
   - Observed: Inner content sits about 20px from the card edge, so the runway band's rounded ends and the 24px-radius card corners nearly collide and the card reads tight rather than as a printed card.
   - Fix: .card { padding: var(--space-6) var(--space-6) var(--space-5); } .runway__band { margin-inline: 0; }
4. **[MEDIUM | both] Card header**
   - Observed: The bordered "Example" pill duplicates the "This is a sample" note below, adds another boxed element to a card that should be one line plus one figure, and its label renders visibly below the 14px floor.
   - Fix: .badge--example { border: 0; background: transparent; padding: 0; font-size: var(--text-sm); color: var(--text-muted); }
5. **[MEDIUM | both] Runway band**
   - Observed: The white bordered "Now" chip is set in sub-14px type, overlaps the axis marker's dark vertical line so the band start shows a double edge, and restates the 18:25 start label printed directly beneath it.
   - Fix: .axis__now-chip { display: none; } .axis__start-label { font-family: var(--font-data); font-size: var(--text-xs); font-weight: 500; color: var(--text-muted); } .axis__start-label::before { content: 'Now '; }
6. **[MEDIUM | both] Lead-time marker**
   - Observed: The amber "10 min" chip is drawn at rest, 12 minutes out and before the get-ready state, and its pill styling makes it read as a selectable/active filter; the cue colour therefore fires decoratively and no longer marks the transition.
   - Fix: .lead-flag { background: transparent; border: 0; color: var(--text-muted); font-family: var(--font-data); font-size: var(--text-xs); padding: 0; } .lead-flag__tick { border-left: 1px dashed var(--border-strong); } [data-state='cue'] .lead-flag { background: var(--bg-cue); color: var(--cue-ink); border: 1px solid var(--cue-line); padding: var(--space-1) var(--space-2); border-radius: var(--radius-sm); }
