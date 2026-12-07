# contracts/sprint-01.md:29 requires the README to say the background-tab case was NOT observed
- [ ] Given the repository root, when `README.md` is read, then it states in plain words: what the product is and who it is for; the instant demo path that need
s no account, no setup and no data of the visitor (open the exact `live_url` from `project/config.json`, press "Preview the 10-minute cue", press "Back to the r
unway", result in under 10 seconds); the three-command local run (`npm install`, `npm run dev`, open `http://localhost:5188`) with the strict port; the technolo
gy list (Vite, TypeScript, no framework, no backend, browser `localStorage`, Web Audio, Vercel static hosting); what is real (the clock, the cue and the chime a
re computed from the device clock; the sample is labelled Example) and what is simulated (nothing); prior-art credit to TimeSense, Time Timer, Tiimo, Structured
, Day Progress Bar and 5 More Minutes, claiming no first; one sentence that the native time field follows the visitor's locale and may show AM/PM while the rest
 of the page prints 24-hour time; one honest sentence that the background-tab case was not observed in headless Chromium, with the partial check that was done i
nstead; and the MIT license line pointing at `LICENSE`.

# README.md 'Honest limits' background-tab sentence
77:- **Background-tab behaviour was not observed in headless Chromium.** `document.visibilityState` could not be
78-  made `hidden` in the headless browsers available here, so the two-tab case is not claimed as verified. What was
79-  checked instead: after a 30-second main-thread block across the lead instant, the first state read on the next
80-  frame after a `visibilitychange` was already the correct cue with the right sentence and one live announcement.
81-  The page re-computes from the clock on `visibilitychange`, `focus` and `pageshow`, so it never accumulates a

# project/claims.md row that repeats the claim
18:| The background-tab case was not observed in headless Chromium; the throttled-recovery path was checked instead | evidence/slice/notes.md | file |

# contracts/sprint-01.md:41 can establish the opposite
- [ ] Given the live URL in two tabs of a browser with a display (the human's own browser, or a headed Chromium on a machine that has one) and a saved event who
se lead instant falls while the runway tab is not focused, when the second tab is focused across that instant for at least 90 s and the runway tab is focused ag
ain with `document.hidden === true` recorded while it was away, then the cue is already showing with the correct sentence, the `data-state` read on the first an
imation frame after `visibilitychange` matches `Date.now()`, and the observation is recorded with a screenshot, timestamps and the `document.hidden` sample in `
evidence/slice/c18-headed.json`; `contracts/slice.md` C18 is ticked in the sprint-01 evaluation on that evidence.

# audit_claims.py only checks that the ledger's evidence file exists (no semantic check), so a stale row still prints OK
CLAIMS AUDIT OK
exit=0
