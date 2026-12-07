# Submission checklist (for the human)

**Hackathon:** Hack4Service: AcessHack — https://hack4service-neurohack.devpost.com/
**Deadline:** Friday, December 18, 2026 at 5:00 pm EST (`2026-12-18T17:00:00-05:00`, 22:00 UTC).
**Aim to submit:** Thursday, December 17, 2026 — one day of margin.

Open the Devpost submission form and go top to bottom. Every value is in `submission/fields.md`. This entry is
already prepared; the only things left are the YouTube upload and the form itself.

## Before the form

- [ ] Registered for the hackathon and accepted the rules (student status already confirmed by you).
- [ ] Video uploaded to YouTube: `submission/assets/demo.mp4` (83.7 s, 1920x1080, H.264/AAC, sound). Public or
      unlisted is fine. Then paste the URL into `submission/fields.md` → Video, replacing the single `TODO(human)`
      line, and into the Devpost video field.
- [ ] Have these files ready: `submission/assets/thumbnail.png` (3:2, 1800x1200) and the six
      `submission/assets/gallery-0*.png` images with their captions from `fields.md`.

## In the Devpost form

- [ ] Project name: **Time Runway**
- [ ] Elevator pitch pasted (147 characters, under the 200 limit).
- [ ] About the project pasted and previewed: headings, links and code formatting render; there are no broken
      links. Sections: Inspiration, What it does, How we built it, Challenges, Accomplishments, What we learned,
      What's next, Prior art, Limits.
- [ ] Built-with tags added (TypeScript, Vite, Vitest, Playwright, HTML, CSS, Web Audio API, Node.js, Vercel, …).
      Devpost may auto-suggest; keep only what is listed in `fields.md`.
- [ ] Project link / "Try it out" field: **https://hack4service-neurohack.vercel.app** (checked: HTTP 200, no
      login, example path works).
- [ ] Source code: **https://github.com/Georgefifth/time-runway** (public, MIT licence visible at the top of the
      repo page, README has run instructions).
- [ ] Thumbnail uploaded: `submission/assets/thumbnail.png`.
- [ ] Six gallery images uploaded, each with its caption from `fields.md` (every caption is under 140 characters).
- [ ] Track: **none** — this hackathon has no tracks, one pool of three places.
- [ ] Bonus items: **none exist** for this hackathon; nothing to fill in.
- [ ] Sponsor-tool write-up: **not required** — the rules say there is no sponsor technology requirement, so none is
      claimed anywhere in the entry.
- [ ] Clicked **Submit** before the deadline (aim for December 17, 2026).

## After submitting

- [ ] Opened the public project page in a private window and checked: video plays with sound, all six images load
      with captions, live link and repo link open.
- [ ] Set `human_submitted: yes` in `STATE.md`.

## If something is wrong

Do not edit a submitted entry silently. Note the problem in this file and tell the builder; the fix is a new build,
re-verified, then an edit to the Devpost entry before the deadline.
