# Claims ledger

Every number, benchmark, accuracy figure or "works with X" statement in the README, the Devpost text
or the video narration must have a row here. `python3 scripts/audit_claims.py` runs the evidence.
If you cannot write a row, you cannot make the claim.

Kind is one of: `cmd` (command that must exit 0), `file` (path that must exist), `url` (must return 200).

| Claim (exactly as written in public copy) | Evidence | Kind |
|---|---|---|
| Live at https://hack4service-neurohack.vercel.app | https://hack4service-neurohack.vercel.app | url |
| Runs locally on http://localhost:5188 with a strict port | vite.config.ts | file |
| Static single-page app built with Vite and TypeScript, no UI framework | npm run build | cmd |
| Unit tests cover the clock maths and time formatting | npm test | cmd |
| TypeScript strict-mode type check passes | npm run typecheck | cmd |
| The page makes zero third-party requests at runtime and bundles its fonts | evidence/eval/slice-r3/network.json | file |
| The clock, cue and chime are computed from the device clock, and the bundled sample is labelled "Example" | src/main.ts | file |
| Background-tab behaviour was observed in a headed Edge two-tab run (`document.hidden` true for 95 s, cue correct on return); headless Chromium could not produce the hidden state | evidence/slice/c18-headed.json | file |
| The deployed build passes the browser probe with no console errors and no mobile overflow | evidence/probe/latest.json | file |
| Every tap target is at least 44x44 CSS px | evidence/probe/latest.json | file |
| Every text element keeps at least 4.5:1 contrast | evidence/probe/latest.json | file |
| The cue fired 0.3 s after the computed lead on the real clock | evidence/eval/final-r1/live-use.json | file |
| 15 tests pass on the repository (unit tests) | npm test | cmd |
| The demo video is 52.8% live footage | evidence/demo-verify/verification.json | file |
| The cue beat's wait is speed-ramped 16x and labelled on screen | demo/capture/timestamps.json | file |
| MIT license at the repository root | LICENSE | file |
