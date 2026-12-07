# Demo Verification Notes (attempt 1/2)

L1 passed with warnings to review during L2 contact-24 inspection.

## Checks
- [PASS] `streams_and_resolution`: observed="1920x1080, dur=83.7s" (expected: video+audio, width>=1280, dur>1s)
- [PASS] `decode_clean`: observed="clean" (expected: 0 decode errors)
- [WARN] `voice_silence_gap`: observed="2.692s (20 gaps)" (expected: PASS<=1.5s, hard FAIL>3.0s)
- [PASS] `loudness_lufs`: observed="-16.21 LUFS, peak -1.51 dBTP" (expected: target -16 +-2.5 LUFS, peak <=0 dBTP)
- [PASS] `product_first_entry`: observed="9s" (expected: <= 45.0s before live UI)
- [PASS] `live_product_ratio`: observed="54.0%" (expected: >= 50% target (FAIL < 42%))
- [PASS] `narration_wpm`: observed="167.2 WPM" (expected: target 135-175 WPM (FAIL <115 or >195))
- [PASS] `spotlight_bounds`: observed="all in bounds" (expected: all rects within [0..100]%)
- [PASS] `srt_sidecar`: observed="26 cues" (expected: >= 1 subtitle cue)

Inspect 24-frame contact sheet: `/home/yap/Hack/hack4service-neurohack/evidence/demo-verify/contact-24.jpg`
