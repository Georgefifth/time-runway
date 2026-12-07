# Brief

- Selected idea ID: D
- One-sentence pitch: Time Runway helps time-blind desk workers see the gap to their next event and get a calm transition cue without installing an app.
- Primary user: An autistic or ADHD adult working or studying at a desk (including on a locked-down school or work laptop) who loses track of time and struggles to switch between activities.
- Problem: People who experience time blindness miss transitions not for lack of a clock, but because raw clock times feel abstract and estimating task duration for countdowns fails right when they are already absorbed.
- Core flow: 1. Open the page to a labelled Example runway ("Example — Standup · 14:19") showing the live spatial interval and the lead flag. 2. Click "Preview the 10-minute cue" to experience the calm get-ready transition card immediately, or enter your own next event name, time (e.g., "Project Sync 14:30"), and 5/10/15-minute lead time (with optional weekday repeat and optional chime, saved in localStorage). 3. Watch the live interval move based on real `Date.now()` clock math (with discrete steps in reduced-motion mode and milestone-only `aria-live` updates). 4. At the lead time, the screen becomes the calm get-ready card with "I've switched" as its one filled button; at event time it becomes "Standup started just now." with "Set the next event" as its one primary action.
- Instant demo path: Open the live URL (no login, no account, no calendar permission) and click "Preview the 10-minute cue" above the fold to see the full get-ready transition state immediately in under 5 seconds, then enter a custom event time to see the runway and lead marker recompute live.
- Track: No separate tracks (General / Design & Education & Health tags; judged on Impact & Relevance, Creativity & Originality, Execution & Functionality, Accessibility & Inclusive Design).

## Out of scope
- Calendar OAuth, Google/Outlook sync, or external calendar API integrations (breaks the zero-account, zero-permission privacy model).
- User accounts, cloud database storage, or cross-device sync (all state stays private in browser `localStorage`).
- Multi-event full-day timeline planners or AI task-duration estimation (explicitly excluded; prior art such as Tiimo and Structured already cover full-day planning).
- Background OS push notifications or persistent service-worker alarms when the browser is closed (beyond a single open tab's visual/optional-chime experience).
- Diagnostic or medical framing ("for autism/ADHD diagnosis") — framed strictly around user autonomy and self-chosen transition cues.

## What a judge should remember
Time Runway turns one known clock time on any browser tab into a spatial interval and a calm get-ready transition card—free, zero-install, no account, no duration guessing—while honestly crediting visual timers and planners (TimeSense, Time Timer, Tiimo, Structured, Day Progress Bar, 5 More Minutes) and building accessibility into every control.
