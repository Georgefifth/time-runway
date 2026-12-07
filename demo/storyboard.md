# Demo storyboard — Time Runway

Limit: 180 s (`project/config.json` `video_max_seconds`). Rendered: 83.7 s, 52.8% live.
Open on the problem, then the working page. No logo card.

Rows must start with start and end seconds, then the type, so the gate can read them.

| start | end | type | on screen | narration (one idea per line, spoken plainly) |
|---|---|---|---|---|
| 0.00 | 9.27 | slide | Real CC0 photo of a laptop mid-task; headline "2:30 PM is a fact. The feeling of 20 minutes is not."; credit bottom-right | You look up, and the meeting started four minutes ago. The clock was there; the feeling of twenty minutes was not. |
| 9.00 | 19.07 | live | The live page: labelled Example ("Standup · 22:34"), "12 min", the runway band with the 10-minute flag; zoom to the figure | One page: the next thing, how long is left, and a runway that shows the gap. No sign-in, no calendar permission, nothing sent anywhere. |
| 18.80 | 29.23 | live | "Preview the 10-minute cue" click; the white get-ready card ("Standup is in 10 minutes.", one instruction, "This is a preview."); back to the runway | Press preview and the card becomes the get-ready screen: what is coming, and one thing to do. It is labelled a preview, so the sand colour is saved for the real cue. |
| 28.97 | 40.23 | live | The form: name "Budget review", time, 5/10/15 chips, two switches; Start the runway; the saved runway "44 min"; a reload brings it back | Set your own event: a name, a time, and five, ten or fifteen minutes of warning. It saves in this browser and survives a reload. |
| 39.97 | 53.43 | live | The runway at "6 min" with the 5-minute flag, the "16x wait · six minutes to the lead" badge, then the card turns sand: "Budget review is in 5 minutes." | Six minutes out with a five-minute lead, the page switches on its own: no reload, no alarm app. The sand card is the cue to get ready. That is the whole product: a clock time becomes a cue. |
| 53.17 | 65.43 | slide | How it works: `src/time.ts` `phaseFor()` with the real source lines and four steps (one saved event · device clock · recompute on wake · cue at the lead) | No backend. The clock maths are one TypeScript file; the page recomputes on visibility change, focus and page show. One key in local storage. |
| 65.17 | 78.00 | slide | Measured proof: cue 0.3 s after the computed lead (60 s is the late threshold), zero third-party requests, 15 unit tests; honest limitations beside | Measured on the live build: the cue lands three tenths of a second after the lead it promises. Fifteen unit tests. Zero third-party requests. One browser key. |
| 77.73 | 83.73 | slide | Closing: "One page for the transition between two tasks." with the live URL hack4service-neurohack.vercel.app | One page for the transition between two tasks. Try it with your next meeting. |

Notes
- All live footage is the deployed build at https://hack4service-neurohack.vercel.app recorded with `record-demo.js`
  (one shared browser session; localStorage persists across the beats). The cue beat's wait is speed-ramped 16x and
  labelled on screen; the card turns sand on its own during that wait — nothing is cut or staged.
- Narration is edge-tts (en-US-ChristopherNeural), mixed with the kit's editorial BGM at -16 LUFS; captions are
  burned as a slim bottom bar and shipped as `demo/captions.en.srt`.
- Every spoken number (0.3 s, 15 tests, zero third-party requests, one key) has a row in `project/claims.md`.
- The public source link is a Stage 7 artifact; the closing card says the source is linked in the submission.
