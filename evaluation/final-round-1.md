# Evaluation: final round 1

- contract: final
- round: 1
- verdict: PASS
- scores: function=4 clarity=4 design=4 originality=4 craft=4 truth=4
- p0: 0
- p1: 0
- stranger_test: PASS
- product use: PASS
- builder_model: not recorded in the repo (commits authored `builder <builder@local>`; HEAD `dd80aae`)
- evaluator_model: fireworks/nexus

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

Everything below was run by me on `https://hack4service-neurohack.vercel.app` (HTTP 200) between 20:52 and
21:15 local (UTC+8) on 2026-12-07, with Playwright/Chromium at 1366x625 and 390x760. The live page names
`/assets/index-CXzgXTt2.js` (sha256 `0e3c6976…7b6f`) and `/assets/index-DgTfm_Lj.css` (`891d4f20…de36`); the
`dist/` in this tree has the same two names and hashes, `src/` last changed at `fc0b368`, and `HEAD` `dd80aae`
touches only docs and evidence, so the deployed code is the committed code I reviewed.

**Result in one line: the product does what it promises — I watched a real-clock cue fire 0.29 s after the
computed lead with no reload, the save survived a reload, every form error keeps focus and loses nothing, the
keyboard-only flow finishes at 390x760, reduced motion is 0 s, blocked `localStorage` still renders the runway,
and the probe reports zero console errors, zero bad requests, zero overflow, zero text under 14 px and zero
low-contrast text on three viewports. Verdict PASS at 4/4/4/4/4/4, with four P2s. The two that matter most for
this hackathon: the form's inputs, chips and "Cancel" button are delimited by a 1 px `#B9B6A8` border that measures
**2.03:1** on white, below the 3:1 that WCAG 2.1 AA 1.4.11 asks for a component boundary; and a long but
contract-legal event name breaks the event line and can push the primary button under the 1366x625 fold.**

## Defects first

All four are P2. I found no P0 (core flow broken, data lost) and no P1 (a first-time user stuck or misled).

1. **P2 — The form's control boundaries are 2.03:1, below WCAG AA 1.4.11 (the product's own claim).** Every
   white field on the white card — `#event-name-input`, `#event-time-input`, all three lead chips and the ghost
   "Cancel" button — is a 48 px (44 px for the chips) white box with a 1 px `rgb(185,182,168)` border and nothing
   else marking its edge. Measured ratio against the card: **2.03:1**; 1.4.11 asks 3:1 for "visual information
   required to identify user interface components". The cue card is fine (its "5 more minutes" border is cue ink,
   5.53:1 on sand), and the switches were fixed to `#5B6662` in sprint-01 — the same token was left on the form.
   `design/direction.md` line 22 specifies `#DDDACE` (1.25:1) for input borders, so the direction itself
   under-specifies this.
   - Steps: open the live URL → "Use my own event" → read `getComputedStyle('#event-name-input').borderColor`
     (`rgb(185,182,168)`) and its background (`rgb(255,255,255)`).
   - Evidence: `evidence/eval/final-r1/nontext-contrast.json`, `shots/form-field-border.png`,
     `shots/form-full-1366.png`.
   - Why P2 and not P1: the fields keep their labels, text, focus ring and error messages, so nobody is blocked;
     but a low-vision user is the target user here and the boundary is the only thing separating the input from the
     card, so this is the first thing a judge who grades accessibility should find fixed.

2. **P2 — A long event name breaks the event line and can push the primary action below the 1366x625 fold.**
   The name itself truncates correctly (`white-space: nowrap`, `text-overflow: ellipsis`, `title` carries all 120
   characters, one 26 px line at 390), but the clock is inside the same wrapping paragraph, so `· 09:15` is
   orphaned on a second line once the name is long; and the caption `left until <full name>` is not truncated, so
   it grows to 3-4 lines and drags the button down.
   - Measured at 1366x625: 71-char real name → event line 34 → 60 px tall (the `· 09:15` moves to its own line),
     primary bottom 577 px (still inside); 80-char name → caption 3 lines, primary bottom **627 px** (2 px below
     the fold); 120-char name → caption 4 lines, primary bottom **652 px** (27 px below the fold).
   - At 390x760 the primary stays inside (669 px at 80 chars, 719 px at 120) but the caption becomes 5-7 lines of
     grey prose under the figure.
   - Steps: open the live URL, "Use my own event", name `Monthly accessibility design review with the platform and
     content teams`, time `09:15`, "Start the runway"; measure `[data-variant=primary]`.
   - Evidence: `evidence/eval/final-r1/name-length.json`, `evidence/eval/final-r1/shots/longname-1366.png`,
     `shots/name120-1366.png`, `shots/name120-390.png`.
   - Note: `contracts/slice.md` C26 checks only the name span at 390, so this passed the contract while breaking
     at 1366; the "nothing is below the fold at 1366x625" line in `design/direction.md` is only true for the
     bundled Example and short names.

3. **P2 — At rest the runway band reads as an empty progress bar, and the two pills on it look like controls.**
   At load `[data-band-fill]` is 0 px wide (the window starts at page open), so the signature element is a pale
   `#DCEBE6` rectangle with barely visible `rgba(23,33,31,0.22)` ticks; the white "Now" pill is flush against the
   band's 1 px border and, at load, marks exactly the point the start label printed under the band already shows
   ("13:50" in the first-screen screenshot); the
   sand "10 min" pill looks like a selectable filter chip (it is not) and spends the cue colour before the cue,
   which is the one job `design/direction.md` gives that colour. The visual-refine model flagged the same two
   pills in `evidence/visual-refine/round-01.md`; they are still there.
   - Steps: open the live URL at 1366x625 and look at the card for five seconds; `[data-band-fill]` width is 0,
     `getComputedStyle('[data-lead-flag]')` background is `rgb(251,241,222)` before any cue.
   - Evidence: `evidence/eval/final-r1/shots/stranger-1366-01-first-screen.png`, `shots/band-1366.png`,
     `evidence/eval/final-r1/band-style.json`, `evidence/visual-refine/round-01.md` (item 6).

4. **P2 — Two public numbers in the README are not in the claims ledger.** `README.md` line 21 says "visible
   focus, 44 px targets, 4.5:1 text contrast"; `project/claims.md` has no row for either, and
   `scripts/audit_claims.py` passes because its `NUM` pattern only flags `%`, `ms`, `fps`, `MB`, `GB`, `x` and
   count nouns, not `px` or ratios. Both claims are true (I measured 44x44 targets on every control and zero
   low-contrast text), but under the truth anchor a public number without a ledger row keeps truth at 4.
   - Evidence: `README.md` line 21, `project/claims.md`, `python3 scripts/audit_claims.py` → `CLAIMS AUDIT OK`,
     `evidence/eval/final-r1/probe/latest.json` (`smallTargets: 0`, `lowContrastShare: 0`).

Smaller findings, recorded but not filed (P3): the cue's only instruction is the fixed sentence "Finish the
sentence, then close the tab." (`src/main.ts:208`), which fits a writer mid-sentence and reads as a non-sequitur
to anyone else; the native time field renders `02:30 PM` on this en-US browser while the card prints `14:30`
(documented and hinted, still two clock formats in one flow); the Now card repeats the event name in the sentence
and again as a sub-line; on the 390 cue and Now cards the 32 px scheduled clock is drawn above and larger than the
22 px message; a saved event more than 12 h past rolls to the next day but the event line prints only `08:00`
(the day appears only in the band's end label, `Tue 08:00`).

## Contract checks

`final` has no contract file of its own; the acceptance surface is `design/ux-contract.md` (seven screens) plus
the rubric. Every line below was run by me this round on the live URL; where I relied on earlier evidence I say so.

| Screen / requirement (ux-contract) | Result | Evidence |
|---|---|---|
| Runway, first visit: h1, 24-word subline, "Example" badge, "Standup · HH:MM", "12 min" + "left until Standup", band with "Now" and a "10 min" flag, sample line, one primary — all inside 1366x625 | PASS (primary 316x48 at 390, both controls in fold; `controlsInFold: 2/2`) | `shots/stranger-1366-01-first-screen.png`, `shots/stranger-390-01-first-screen.png`, `probe/latest.json` |
| Preview cue: "Standup is in 10 minutes.", one instruction, "This is a preview.", one primary "Back to the runway", white card | PASS (0.35 s round trip, 1366 and 390) | `checks.log` lines 2, `shots/preview-1366.png`, `shots/stranger-1366-02-preview.png` |
| Your event (form): name/time/3 lead chips/2 switches/Start/Cancel all inside the fold at both viewports | PASS (Start/Cancel bottom 571 at 1366, 741 at 390) | `checks.log` 3e, `shots/stranger-1366-03-form.png`, `shots/form-390.png` |
| Form errors: empty name, empty time, past time — message under the field, `aria-invalid`, `aria-describedby`, focus kept, nothing saved, primary becomes "Use tomorrow" | PASS (focus `event-name-input` / `event-time-input`; stored null) | `checks.log` 3a-3d, `shots/error-name-1366.png`, `shots/error-name-390.png`, `shots/error-past-1366.png`, `shots/realclock-01-past-error.png` |
| Saved runway: "Your event", no badge, "Saved in this browser only", figure matches the clock | PASS (`Project Sync · 14:30`, "40 min" at 13:50) | `shots/stranger-1366-05-runway.png` |
| Cue, fired: sand surface `rgb(251,241,222)`, "Get ready" badge, "<name> is in N minutes.", one instruction, one filled "I've switched", "5 more minutes", "Back to the runway" link | PASS | `checks.log` 1b/1c, `stranger.json` cue metrics, `shots/stranger-1366-06-cue.png`, `shots/stranger-390-04-cue.png` |
| The cue arrives at the lead instant while the tab is open, no reload, real clock | **PASS — 0.29 s after the computed lead** (lead `12:54:00.000Z`, cue observed `12:54:00.287Z`; my 1b line prints −45.8 s only because the free-text time field truncated 21:04:46 to 21:04 and I computed the lead from the untruncated value) | `evidence/eval/final-r1/live-use.json`, `shots/live-02-cue.png` |
| Now ("started 10 minutes ago", one primary "Set the next event"), at both viewports | PASS (primary bottom 399 / 501) | `checks2.json`, `shots/state-now-1366.png`, `shots/state-now-390.png` |
| Passed on arrival, repeat off ("Use tomorrow") and repeat on ("Use the next weekday", "next Monday"), both viewports | PASS (primary bottom 358 / 425 / 501) | `checks2.json`, `shots/state-passed-1366.png`, `shots/state-repeat-passed-390.png` |
| Switched ("Nice. You can close this tab.", one primary "Set the next event") | PASS (bottom 358 / 501, one live region) | `shots/state-switched-1366.png`, `shots/state-switched-390.png` |
| One `aria-live="polite"`, silent on the runway, exactly one announcement at the cue | PASS (0 mutations before, 1 at the cue, text "Project Sync is in 10 minutes.") | `checks2.json` (live-region), `checks.log` |
| Reduced motion: 0 s transitions, fill still advances, cue still fires | PASS (`transition-duration: 0s`, fill 0 → 18.7 px in 60 s) | `checks.log` 4/4b, `shots/reduced-motion.png` |
| 390x760: no horizontal scroll, all targets ≥44x44, min font 14 px, primary inside the fold in every state | PASS (`smallTargets: []` in all six states; fonts 14/16/17/22/28/48) | `checks2.json`, `probe/latest.json` (mobile `overflowX:false`, `small14Share:0`) |
| WCAG AA 1.4.11 non-text contrast (rubric: "the product itself must be an accessibility exemplar") | **FAIL for the form** — inputs, chips and Cancel at 2.03:1; switches, band outline and the cue's buttons pass (5.96:1 / 5.53:1) | `nontext-contrast.json`, `shots/form-field-border.png` |
| `localStorage` throws → runway still renders, one "won't remember" sentence, no error, no dialog | PASS | `shots/storage-blocked.png`, `rest2` output ("won't remember" ×1, 0 page errors) |
| Hostile and long names render as text, no script node, no dialog, title carries the full string | PASS for safety (title 120 chars, `scripts: 1`, 0 dialogs) — but see P2 #2 for the layout | `name-length.json`, `shots/edge-hostile.png`, `shots/edge-120 W.png` |
| Keyboard-only, 390x760: Tab reaches the two landing controls, the form, the time field, Start; Enter submits | PASS (2 Tabs to "Use my own event"; 7 more Tabs from the time field to "Start the runway"; 0 wrong keys) | `stranger.json` (390kb) |
| No third-party request, one storage key, no permission prompt, no account | PASS (6 requests, one origin; `localStorage` empty after a preview-only visit) | `evidence/eval/final-r1/network.json` |
| Probe on the live URL | PASS — `consoleErrors: []`, `badRequests: []`, `overflowX: false`, `small14Share: 0`, `lowContrastShare: 0`, `jargonCount: 0`, `unnamedInteractive: 0` on desktop/laptop/mobile | `probe/latest.json`, `probe.log` (exit 0) |
| README claims are true in the repo | PASS — Vite/TS/Vitest/typecheck/strict port `package.json` + `vite.config.ts`, one token file, `@fontsource` fonts, 15 tests pass, `CLAIMS AUDIT OK` | `package.json`, `src/styles/`, `npm test` (15/15), `python3 scripts/audit_claims.py` |
| Deploy identity | PASS — live asset names and sha256 equal this tree's `dist/`; `src/` unchanged since `fc0b368` | `evidence/sprint-01/build-identity.json`, sha256 run this round |

## Rubric scoring (project/rubric.md)

The rubric publishes no weights and states only that Accessibility & Inclusive Design carries 25% of the
"unofficial weight"; I therefore use 25% for each of the four criteria. Reasons are written as the judge who has
20 minutes for 40 projects.

| Criterion | Weight | Score | Reason as the judge |
|---|---|---|---|
| Impact & Relevance — "how clearly does the project address a real-world accessibility or inclusion challenge?" | 25% | 4 | In ten seconds I know the exact barrier (a clock time does not tell a time-blind adult anything about the gap, and switching tasks costs them two hours) and the exact user (autistic/ADHD desk workers on managed laptops). It is a real, narrow, unfaked intervention: zero install, zero permission, nothing leaves the browser, and no diagnosis language anywhere. It is not a 5 because the impact rests on secondary evidence — no time-blind adult has used this build, and the benefit depends on the user remembering to set it and keeping the tab open, which the README concedes. |
| Creativity & Originality — "unique concept... fresh, thoughtful, different from existing solutions?" | 25% | 4 | The one-point inversion of the category is genuinely thoughtful: no planner, no day grid, one event, one interval drawn as a runway with a lead flag, and a calm sand card as the transition itself. The type (Atkinson Hyperlegible, mono tabular figures) is chosen for the user, not for fashion. It stops short of a 5 because underneath it is still a countdown with a progress bar and a dialog-shaped card, and the most striking screen is a preview of a simulation rather than a novel interaction. |
| Execution & Functionality — "how well does the project work? complete and functional, quality of the UX" | 25% | 4 | This is the strongest area: I watched the cue fire on the real clock 0.29 s after the lead with no reload, the save survive a reload, three error paths keep focus and lose nothing, blocked storage still work, and a double-click on "Start the runway" end on a clean runway with one stored event. Zero console errors, zero bad requests. Not 5 because a contract-legal long name breaks the event line and puts the primary action 2-27 px under the 1366x625 fold. |
| Accessibility & Inclusive Design — "accessibility, usability, adaptability, user autonomy, and how thoughtfully the solution reduces barriers" | 25% | 4 | As an accessibility artefact this is above hackathon standard: native `input[type=time]`, keyboard-only completion with visible focus, 44 px targets everywhere, 14 px minimum text, 4.5:1 text everywhere, one polite live region that speaks only at milestones, reduced motion with 0 s transitions, `aria-invalid` + `aria-describedby` + retained focus on errors, long names truncated with the full string in `title`, and no colour-only signal (the cue carries a badge and a sentence as well as sand). User autonomy is designed in: the lead time, the chime off by default, "5 more minutes", "I've switched", "Forget this event". Not 5, for three reasons I can name: the form's inputs, chips and Cancel button are delimited by a 2.03:1 border (WCAG 1.4.11 asks 3:1); the moment cards mark their scheduled clock `aria-hidden="true"`, so a screen-reader user never hears "14:30 was scheduled"; and no assistive technology was used in testing. |

Weighted total: **80%**. All thresholds met, p0 = 0, p1 = 0 → PASS.

### The three weaknesses a judge will notice first

1. **The payoff is a preview, not a live transition.** A judge's first 20 seconds are: a still card, a click that
   shows a preview card that says "This is a preview.", a click back to the still card. The thing that would make
   them say "oh, that's good" — the card turning sand on its own at the lead — is invisible unless they wait
   minutes, and the runway band's fill is 0 px wide for the first minute so nothing on screen is visibly moving.
   The product is honest about it, but the demo under-sells the product a judge is grading.
2. **The form is the least finished screen in a product whose subject is legibility.** Two 48 px fields, three
   chips, two switches and three lines of 14 px grey helper text, all bounded by 2.03:1 borders that make the
   inputs look half-drawn on the white card — and the native time field prints `02:30 PM` while everything else
   prints 24-hour time. In an accessibility hackathon the form is exactly where a judge looks hardest.
3. **The hero copy assumes a writer.** "Finish the sentence, then close the tab." is the single instruction on the
   cue card that all the design work is built around. If the judge was reading email or in a spreadsheet when it
   fires, the one concrete next step in the product does not fit them, and there is no way to change it.

## Stranger test

I had the one-sentence pitch and the URL. Honesty about the setup: before the first look I had read
`project/brief.md`, `project/rubric.md` and `design/ux-contract.md` (the evaluator's required reading, which
describes the intended first screen), and I did **not** open `src/` until after this walk. So this is a strict
reading of the rendered screen plus a timed walk, not a fresh human's first contact; that is one reason clarity is
4 and not 5.

- **+0.0 s** load, **+5 s** written reading: *"A page that tells me how long until my next event — there is a
  sample meeting 12 minutes away on a timeline with a 'Now' marker and a '10 min' marker, and a button that shows
  me the warning I'd get ten minutes before it."* That matches the real pitch: gap to the next event, calm
  transition cue, no install. No wrong click.
- **+5.8 s** "Preview the 10-minute cue" (1366x625, mouse): the sand-free preview card appears with "Standup is in
  10 minutes.", one instruction, "This is a preview." and one filled "Back to the runway". Understood.
- **+6.3 s** "Back to the runway" → "Use my own event" (form, focus already in the name field, every control in
  the fold).
- **+6.8 s** typed `Project Sync`, `14:30`, "Start the runway" → "Your event · 40 min · left until Project Sync".
  This is the ux-contract task ("a project sync at 14:30 with a warning ten minutes before"), set with the
  documented test clock so 14:30 is ahead; 0 wrong clicks, 0 pauses over 5 s.
- **Warning arrives**: I travelled to 14:19:58 with the same test clock and sampled every 250 ms; the card became
  the cue ("Project Sync is in 10 minutes.") with no reload; "I've switched" → "Nice. You can close this tab."
- **390x760, keyboard only**: 2 Tabs to "Use my own event", Enter, type the name, Tab to the native time field,
  type `14:30`, 7 more Tabs to "Start the runway", Enter → runway; reload at 14:20:05 → cue. 0 wrong clicks, 0
  hesitations, no focus trap.
- **Hesitations**: none in the contract run. Two things I did note as a first-timer: the preview says "Finish the
  sentence, then close the tab.", which is only a concrete instruction if I happen to be writing a sentence; and
  the time field rendered `02:30 PM` while the card printed `14:30` (the hint below the field explains it).
- **Real clock, same task, at 20:53 local**: typing `14:30` correctly produced "14:30 has already passed today."
  with the name and time kept, `aria-invalid` on the time field, focus in it, and "Use tomorrow" as the primary.
  One hesitation (I had to re-read that message and decide what to do next), which the contract allows; a judge
  running this task in the evening hits this path by construction. I did not count it as a product failure
  because the message names the time, the field and the way forward in plain words, and the one-click preview
  remains the way a judge sees the warning without waiting.

Recorded as `- stranger_test: PASS` (understood at 5 s, both viewports, 0 wrong clicks, within budget) with the
two copy notes above.

**Product use (representative case, real clock, no test clock):** at 20:53:37 I entered "Project Sync" at 21:04
with the 10-minute lead through the form; the runway read "11 min"; I changed nothing and waited. The cue appeared
at `12:54:00.287Z` against a computed lead of `12:54:00.000Z` (+0.29 s) with no reload, read "Project Sync is in
10 minutes.", and the clock kept running; a reload during the cue kept the saved event; "I've switched" gave the
acknowledgement. That is the spec's payoff — a cue inside the same tab, same machine, no account, no permission
prompt, driven by the device clock rather than a simulation. What this does not show: adoption by a time-blind
adult, and a background-tab arrival of my own (I rely on `evidence/slice/c18-headed.json`, which records
`document.hidden === true` for 95.1 s across the lead in headed Edge with the cue correct on the first frame
back).

## Design review

Against `design/direction.md` ("Quiet timetable"), side by side with `taste/mine/chatgpt-web.png` and
`taste/mine/kiro-site.png` at the same viewports. I can read images, so this is a visual review, not a DOM
inference.

What is distinctive and true to the direction: warm stone ground (`#F2F1EB`) with one white 24 px card; deep teal
used for the primary action, the now marker and the fill only; sand (`#FBF1DE`) reserved for the cue and its flag;
Atkinson Hyperlegible Next for text and Hyperlegible Mono with tabular figures for every number (the 64 px "12
min" is the loudest thing on the page, which is the product's job); no gradients, no glow, no all-caps, no dark
theme, no icon rail. The cue card is the best screen in the product: sand surface, "Get ready" badge, the sentence
in cue ink, one filled button, one quiet button, one link, and the event clock large on the right. It reads like a
printed card, as intended, and the swap test fails in the right way — this composition only makes sense for a
single interval.

Where it looks less finished than the references: the band is the one place where the direction's signature does
not land. ChatGPT's and kiro's screens have no dead visual element; here the hero graphic is, at the moment a
first-timer looks, a pale empty bar with ticks nobody can see, a white pill pinned to its left border and a sand
pill that looks like a filter. The card also ends, on every screen, in two stacked grey 14-16 px paragraphs (the
prior-art note and the footer) that read like a disclaimer and break the "one object" composition. The form is
denser and greyer than the rest of the product (three helper lines at 14 px around five small controls, and
the 2.03:1 field borders make the inputs look half-drawn on the white card). And on
the 390 cue the scheduled clock is drawn above and larger than the message it is supposed to support.

The three most generic or hand-made things I see:

1. **Pills as the answer to every status** — "Example", "Your event", "Get ready", "10 min", "Now" are five
   pills in three colour treatments, the slop-catalog's "pill badges and chips on everything" tell.
2. **A stock progress bar as the signature element** — a rounded track with a fill, hairline ticks and a dashed
   marker; without the copy nothing about it says "the interval you cannot feel", and at rest the fill is 0 px.
3. **Explanatory prose inside the product** — the prior-art paragraph, the locale hint and the footer sentence are
   text the UI should be doing; the README and video are the right home for "visual timers came first".

## Truth review

Simulated or hard-coded on screen: nothing data-bearing. Every number (figure, clock labels, band geometry, cue
minutes, Now/Passed sentences, weekday rollover) is computed from `Date.now()`; I re-derived the figure, the cue
minutes and the 11 h next-day interval myself from the same clock and they agree. The bundled sample is labelled
"Example" with "This is a sample. Your own event stays in this browser." and never reaches the cue, Now or Passed
states. The chime is real Web Audio, off by default. There is no telemetry, score, badge or "live" claim. The
`?at=` test clock leaves no trace in the DOM or the text (checked).

Hard-coded copy that is nonetheless true: the cue instruction "Finish the sentence, then close the tab." is fixed
for every event (copy, not data — noted above).

Public copy vs reality: the README's stack, three-command local run, strict port, 15 tests, typecheck, one token
file, bundled fonts, zero third-party requests, single `localStorage` key, MIT licence and the conditional
background-tab sentence all check out against the repo and the live page; `python3 scripts/audit_claims.py` prints
`CLAIMS AUDIT OK`. The one gap is the two design numbers in README line 21 ("44 px targets, 4.5:1 text contrast")
which have no ledger row even though both are true and measured — that is why truth is 4, not 5. `submission/`
and `demo/` are empty: the three screenshots, the Devpost description, the technology-stack list, the video and
the public source-code link (`project/config.json` `repo_url` is still `""`) do not exist yet. That is scheduled
Stage 7 work, not a defect of the running product, but the rubric says a project is "not judged without" them, so
none of them may be left to the last day.

## Measurements

`evidence/eval/final-r1/probe/latest.json` (live URL, exit 0, 0 warnings):

| Viewport | loadMs | consoleErrors | badRequests | overflowX | small14Share | lowContrastShare | jargon | smallTargets | unnamedInteractive | controls in fold |
|---|---|---|---|---|---|---|---|---|---|---|
| desktop 1440x900 | 2155 | [] | [] | false | 0 | 0 | 0 | 0 | 0 | 2/2 |
| laptop 1366x625 | 2208 | [] | [] | false | 0 | 0 | 0 | 0 | 0 | 2/2 |
| mobile 390x844 | 2124 | [] | [] | false | 0 | 0 | 0 | 0 | 0 | 2/2 |

Own measurements this round: preview round trip 0.35 s (1366) / 0.36 s (390); live cue +0.29 s after the computed
lead; form → runway ≈ 0.4 s; 6 requests, all same-origin, `localStorage` keys `[]` after a preview-only visit;
`[data-band-fill]` 0 px at load and `rgb(15,107,99)` when filled; band background `rgb(220,235,230)` with a
`rgb(91,102,98)` 1 px border (5.96:1 on white); form control borders `rgb(185,182,168)` on white (**2.03:1**);
live region 1 element, 0 mutations on the runway, 1 at the cue;
fonts in use 14/16/17/22/28/48/64 px only; 15/15 vitest; claims audit OK; `git archive`-equivalent build hash match.

## What I did not test

- A real screen reader (NVDA/VoiceOver) and Windows High Contrast / `forced-colors` — so "screen-reader labels"
  is asserted from the DOM (`aria-label`, `aria-describedby`, one live region), not from hearing it.
- The background-tab case myself: headless Chromium still cannot make `document.hidden` true here; I read
  `evidence/slice/c18-headed.json` and did not reproduce it.
- Safari and real iOS/Android hardware; Firefox, touch, slow network and the font-abort case come from
  `evidence/pre-mortem/results.json`, not from me this round.
- DST transitions in a named zone; the native time picker's visual opening (browser chrome); a hardware keyboard
  on a phone.
- Anything in `submission/`, `demo/` or the video (they do not exist yet).

## What to fix first

1. **Raise the form's control boundaries to 3:1 (one token, one line).** Change the border used on
   `input[type="text"]`, `input[type="time"]`, `.chip` and `.btn-ghost` from `#B9B6A8` (2.03:1) to something at or
   above 3:1 on white — `#5B6662` (5.96:1) is already in the palette and already used for the switches and the band
   outline — or give the fields a `--bg-sunken` fill so the boundary is not the only cue. Update
   `design/direction.md` line 22 in the same change, because it currently prescribes `#DDDACE` (1.25:1) for input
   borders. This is the one defect that contradicts the product's central claim on the criterion the hackathon
   grades.
2. **Make the event line and the caption hold any accepted name.** Keep `· HH:MM` on the name's line (a
   non-shrinking time span, or put the badge/clock row outside the truncating element) and truncate the caption to
   one line with the full string in `title` (or drop the name from the caption). Target: with 120 characters at
   1366x625 the primary action stays above 625 px and the card adds no line (currently 652 px, +99 px of caption).
3. **Make the runway band earn its place at rest.** Give it a visible proportion from the first frame, take the
   "Now" label off the border (a tick plus a label below, or a marker that starts inset), and stop the sand
   "10 min" flag from reading as a selectable chip so the cue colour keeps its one job. This is the difference
   between "a progress bar in a nice palette" and the product's own picture of an interval.

Two smaller closes before submission: add ledger rows for "44 px targets" and "4.5:1 text contrast" (or let the
audit's number pattern cover `px` and ratios), and decide the cue instruction — either make it fit any task
("Finish what you're doing, then close the tab.") with the ux-contract line updated in the same change, or keep it
and own the writer framing on purpose.

## Evidence

- `evidence/eval/final-r1/probe/latest.json` + `probe.log` — probe on the live URL, 3 viewports, exit 0.
- `evidence/eval/final-r1/stranger.json` — first look, 5 s reading, both viewports, full task, real-clock variant.
- `evidence/eval/final-r1/live-use.json` — live cue arrival timestamps, reload, switched, errors.
- `evidence/eval/final-r1/checks.log`, `checks2.json` — preview, errors, reduced motion, states, live region,
  double click (the first pass of `final-checks.mjs` stopped at its own double-click probe; the log holds the 16
  checks it completed before that, and `checks2.json` holds the states and the live-region run).
- `evidence/eval/final-r1/name-length.json`, `band-style.json`, `network.json`, `nontext-contrast.json` — the P2
  measurements, the request list and the 2.03:1 border ratio.
- Screenshots in `evidence/eval/final-r1/shots/` (45 PNGs): `stranger-1366-01-first-screen.png`,
  `stranger-1366-02-preview.png`, `stranger-1366-03-form.png`, `stranger-1366-05-runway.png`,
  `stranger-1366-06-cue.png`, `stranger-390-01-first-screen.png`, `stranger-390-04-cue.png`, `form-390.png`,
  `error-name-390.png`, `error-past-1366.png`, `longname-1366.png`, `name120-1366.png`, `band-1366.png`,
  `card-1366.png`, `form-field-border.png`, `reduced-motion.png`, `state-now-390.png`,
  `state-passed-1366.png`, `state-switched-390.png`, `storage-blocked.png`, `zoom-200.png`,
  `doubleclick.png`.
- `evidence/visual-refine/round-01.md` — the earlier visual grade ("passable") and the two band pills.
- `evidence/slice/c18-headed.json` — background-tab observation (`hidden: true`, 95.1 s).
- `evidence/pre-mortem/results.json`, `evidence/pre-mortem.md` — Firefox, touch, slow network, font abort.
- `evidence/sprint-01/build-identity.json` — deploy identity.
- Scripts I wrote this round: `evaluation/scripts/final-stranger.mjs`, `final-checks.mjs`, `final-style.mjs`.
