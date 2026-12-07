# Pre-mortem — ten ways a judge fails to get value

Live: https://hack4service-neurohack.vercel.app · HEAD `aa4aa8e8` · fresh-clone test PASS on this commit
(`evidence/fresh-clone.json`) · measurements below from `evidence/pre-mortem/results.json` and screenshots in
`evidence/pre-mortem/`.

| # | Failure a judge could hit | Tested | Result |
|---|---|---|---|
| 1 | Slow venue network, cold start | Chromium, every request delayed 1.2 s | Usable first screen in **2.54 s**; preview reached in 2.58 s; primary above the fold (`slow-network.png`) |
| 2 | Expired or broken deploy, 404 assets | `curl`, `probe.mjs`, explorer | HTTP 200, probe 0 warnings, `badRequests: []` at desktop/laptop/mobile; explorer 40 steps clean |
| 3 | Browser difference (not Chromium) | Firefox headless, 1366x625 and 390x760 | Full flow (preview → own event → runway) in **275 / 277 ms**, no console or page errors, no overflow (`firefox_desktop.png`, `firefox_mobile.png`) |
| 4 | Phone / touch, no mouse | Chromium mobile context, `hasTouch`, 390x844, taps only | Preview and save via tap in **190 ms**, runway shows the event, no overflow (`touch.png`) |
| 5 | Login wall or permission prompt | Clean context, request log, slice-check C31 | 0 accounts, 0 permission queries, 0 install prompts; one origin, one storage key |
| 6 | No example to try without data | Clean profile | Labelled **Example** ("Standup · HH:MM", 12 min) with "This is a sample"; preview is one click |
| 7 | `localStorage` blocked (managed laptop) | Slice-check C30 (throwing `localStorage`) | Form, runway and cue render; one "won't remember" sentence; no errors |
| 8 | Bundled font blocked | Slice-check C32 (abort every `.woff2`) | Flow completes; smallest font 14 px |
| 9 | Cue arrives late, only after a reload, or not in a background tab | Real-clock run; headed Edge two-tab run | Cue **+729 ms** after the computed lead, 0 navigations; backgrounded 95.1 s with `document.hidden === true`, cue correct on the first frame back (`evidence/slice/c18-headed.json`) |
| 10 | Form unusable without a picker / on mobile keyboards | Firefox and mobile Chromium, typed `HH:MM` | Field is a native `input[type=time]`; typed value saves in both engines. The native picker UI itself is browser chrome and is not automated (manual note) |

Other checks that could sink a judge and did not: the deploy is not stale (live `index-CXzgXTt2.js` sha256
`0e3c6976…` equals a clean `git archive HEAD` build, `evidence/sprint-01/build-identity.json`); no server, env
var, quota or CORS to expire; 120-character and hostile names render safely at 390 px; reduced motion is 0 s;
keyboard-only completes the flow with visible focus.

False alarm worth recording: a first cross-browser run typed `19:30` when the machine's local clock was already
past it; all three engines showed "19:30 has already passed today." and stayed on the form — correct behaviour,
not a bug. The re-run used `now + 2 h`.

Not simulated, stated honestly: a real DST transition in a specific zone (the app uses the platform `Date` API;
midnight and weekday rollover are tested), and an actual phone hardware keyboard.
