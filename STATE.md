# State

- hackathon: hack4service-neurohack
- url: https://hack4service-neurohack.devpost.com/
- stage: 2
- status: in_progress
- human_confirmed_eligible: yes
- human_approved_idea: yes
- human_approved_slice: no
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-07

## Handoff

Stage 1 Round 3 is complete in everything a machine can do. `python3 scripts/gate.py 1` passes every
automated check and exits 10 with: "Pick one idea. Write it to project/brief.md and set
`human_approved_idea: yes` in STATE.md." The shortlist has one candidate, **D - Time Runway**, and the
independent review returned `supported`. No build has started and Stage 2 must not start.

What exists:
- `evidence/stage-1/sources.md`: Round 1 (S1-S9, r/Blind/Teachers) and Round 2 (R1-R14) kept unchanged,
  plus `## Round 3 Sources` (T1-T6 Mastodon/HN first-hand accounts; the audited prior art TimeSense,
  Tiimo, Structured, Time Timer, Google Calendar, Ahloom, Visual Schedule Builder Export; the standards
  framing; every Round 3 query and the archive/API limits). T2 is marked #MicroFiction and is not
  load-bearing.
- `project/ideas.md`: the shortlisted `## Idea D: Time Runway` with all evidence fields, the honest
  prior-art positioning, and `- Decision: shortlist`; A, B, C, the voice-volume direction and all older
  rejections remain under `## Search and rejections` with public links.
- `evaluation/idea-cross-check.md`: the fresh independent review (`fireworks/nexus`, 2026-12-07). Its
  `## Idea D` verdict is `supported`; the earlier `## Idea C` review is preserved. The review found
  stronger adjacent prior art the dossier missed: Day Progress Bar (installed Chrome extension; free
  day bar + pre-event blink, Pro next-entry countdown and 15/5/0 alerts), 5 More Minutes (free iOS
  child/caregiver now→next walking path), Ontime, REWIND and TimeTurtle (free iOS), and FocusNest
  (free browser duration timer). They narrow originality but are installed, paid-tier or child-facing;
  none is a free zero-install one-event transition page.

The candidate: **D - Time Runway**. A single static page where an autistic or ADHD adult types only the
next event's name and time (or uses the labelled sample); a live spatial runway shows the interval, a
lead line marks the chosen 5/10/15-minute cue, and at the cue the page becomes a calm get-ready card
("Standup in 10 minutes. Finish the sentence, then close the tab."). No account, no install, no calendar
permission, no AI, 100% client-side. Pain is verified first-hand by T1 (autistic adult loses almost two
hours around lunch and misses a message), T3 (transitions and decisions eat the day), T4 (ADHD adult
built 1h/30m/15m/5m Home Assistant announcements because "2:30 PM means nothing to my brain") and T5
(lost hours). The required honest position is: **free, zero-install, one event, no account, no duration
estimate, no calendar permission, on a laptop where installs are blocked** — not "first" or "unique";
credit TimeSense, Time Timer, Tiimo, Structured, Day Progress Bar and 5 More Minutes in the README.

The unproven claim that still needs a post-build test: whether a time-blind adult would open this before
a switch instead of a phone alarm, Tiimo/Structured or a Home Assistant automation. The review's kill
criterion: three time-blind adults; if they read it as "just another timer", cannot say what is
different, or would not open it before a switch, cut D. The ten-second execution risk: at a 12-minute
horizon the marker moves only ~8 px in ten seconds, so the demo must make the **get-ready state** (via
"Preview the 10-minute cue") the hero, not rely on real-time motion. Stage 2 should also contract DST,
after-midnight and passed events, a sleeping/suspended tab (compute from `Date.now()`, never accumulate
rAF deltas), localStorage, an "Example" label on the sample, and aria-live milestones rather than every
second.

Human decision required (one of):
1. Approve D. Write `project/brief.md` from the template with the selected idea ID `D`, the <=25-word
   pitch, primary user, problem, core flow, instant demo path, at least three out-of-scope items, and
   set `human_approved_idea: yes` in STATE.md. Then Stage 2 starts.
2. Ask for a different direction; the Round 1-3 evidence is kept.
3. Stop.

Budget: deadline in 11 days (2026-12-18 17:00 EST). Feature freeze 2026-12-15, video 2026-12-16,
submission buffer 2026-12-17. D is a one-screen static page with no backend, so the freeze is
comfortable; the remaining risk is design polish and the ten-second demo, not plumbing.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 1 approved: approved Idea D (Time Runway), wrote `project/brief.md`, set `human_approved_idea: yes`, `python3 scripts/gate.py 1` → PASSED (exit 0), advancing to stage 2.

- 2026-12-07 stage 1: Round 3 discovery (Mastodon/HN first-hand time blindness and transitions, T1-T6; audited TimeSense, Tiimo, Structured, Time Timer, Google Calendar, Day Progress Bar, 5 More Minutes; `## Round 3 Sources` in `evidence/stage-1/sources.md`); wrote `## Idea D: Time Runway` with honest prior-art positioning; one fresh `fireworks/nexus` review returned `supported`; `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's pick/approval of D.
- 2026-12-07 stage 1: Round 2 discovery (r/autism idioms + ChatGPT interpretation habit, WCAG 3.1.3, COGA 4.4.4/4.4.12, scoping review, prior art incl. Rewordify/Between/Cuevera); wrote `evidence/stage-1/idea-c-dossier.md`, two fresh `fireworks/nexus` reviews returned `needs validation`; `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 1: Round 1 evidence log (9 first-hand accounts), dossier (A Preflight, B Ask Once, 8 rejections with links), independent `fireworks/nexus` review (A needs validation, B contradicted); `python3 scripts/gate.py 1` → all automated checks pass, exit 10 awaiting the human's validation/new-direction/stop decision.
- 2026-12-07 stage 0: fetched Devpost pages, wrote rubric + config, `python3 scripts/gate.py 0` → all automated checks pass, exit 10 awaiting eligibility confirmation.
