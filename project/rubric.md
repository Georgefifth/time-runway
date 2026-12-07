# Rubric: Hack4Service: AcessHack

Source pages in `project/devpost/`. Wording in quotes is copied from the rules.

## Hackathon

Hack4Service: AcessHack — https://hack4service-neurohack.devpost.com/ — host/organiser: Hack4Service (individual organiser "Peter" is listed as judge). Theme in one sentence: build an original digital product that removes a specific accessibility or inclusion barrier, with real social impact (UN SDGs 3, 4, 10, 11 named). Total prize pool is $35 (1st $20, 2nd $10, 3rd $5). Event window: 2026-12-07 to 2026-12-18 17:00 EST (from the page's schema.org `startDate`/`endDate`).

## Deadline and time budget

- Deadline: **December 18, 2026 at 5:00pm EST** = `2026-12-18T17:00:00-05:00` (22:00 UTC).
- Days left today (2026-12-07): **11 days**.
- Feature-freeze date: **2026-12-15** (deadline minus 3 days).
- Video-recording date: **2026-12-16** (deadline minus 2 days).
- Buffer: 2026-12-17 reserved for submission text, screenshots and the human's submit step.
- Budget is tight but sufficient: scope one vertical slice, one public deployment, three screenshots, a 2–3 minute video.

## Eligibility

- "Ages 13+ only".
- **"Students only"** — the page's participant block states students only, and "Companies/professional organizations excluded from participation". The human must confirm current student status; this is the one hard eligibility risk.
- "All countries/territories, excluding standard exceptions" (Devpost standard exceptions: see the rules link; the human confirms their country is not on that list). No exclusion list is printed on the page itself.
- Both individuals and teams eligible; no team size limit stated.
- "All submissions must be original projects developed or meaningfully adapted by the participants. Existing projects submitted without meaningful development or modification will not qualify as original entries." → the project must be started inside the event window (2026-12-07 onward) or be a meaningfully new build.
- Every project "must demonstrate a clear connection to accessibility, inclusion, or reducing barriers experienced by underserved communities."
- Nothing to confirm for prize eligibility beyond student status: no student-only sub-prize, no geographic sub-prize.

## Tracks / categories

No separate tracks with separate prizes — one pool of three cash places judged across all entries. The page tags the hackathon with three themes: **Design, Education, Health**. Positioning should pick one theme's problem, not all three.

- 1st Place — $20 cash, 1 winner.
- 2nd Place — $10 cash, 1 winner.
- 3rd Place — $5 cash, 1 winner.

## Judging criteria

No weights are published. Four criteria, quoted:

- **Impact & Relevance** — "How clearly does the project address a real-world accessibility or inclusion challenge? Consider the significance of the issue, the thoughtfulness of the approach, and the potential for meaningful impact."
- **Creativity & Originality** — "How unique is the concept? Does the project address its chosen challenge in a way that feels fresh, thoughtful, and different from existing solutions?"
- **Execution & Functionality** — "How well does the project work? Consider how complete and functional the build is, the quality of the user experience, and how effectively the idea was brought to life."
- **Accessibility & Inclusive Design** — "How effectively does the project consider the diverse needs of its intended users? Consider accessibility, usability, adaptability, user autonomy, and how thoughtfully the solution reduces barriers."

Because "Accessibility & Inclusive Design" is 25% of the unofficial weight and is also a stated rule ("We encourage participants to incorporate accessible and inclusive design principles"), the product itself must be an accessibility exemplar: WCAG AA, keyboard-only, screen-reader labels, reduced motion, 390px layout. Judges will test the thing they are grading.

## Required artifacts

"To be eligible for judging, each submission must include the following":

- **Project Link**: "A publicly accessible link to the completed project, such as a live website, deployed application, or accessible prototype." → a public HTTPS URL, HTTP 200, no login required.
- **Project Description**: "An explanation of the project's purpose, the problem it addresses, its intended audience, and how it promotes accessibility or inclusion." → four explicit sub-parts.
- **Project Screenshots**: "At least three screenshots demonstrating the project's interface, features, or functionality." → 3+ real screenshots of the deployed app.
- **Technology Stack**: "A list of the programming languages, frameworks, platforms, APIs, and other tools used."
- **Source Code**: "A link to the project's source code repository or an accessible copy of the code, where applicable." → public repo URL. No licence, folder or `.kiro/` requirement is stated.
- **Optional**: a demonstration video, 1–5 minutes.

Devpost form fields also normally ask for a built-with list and a thumbnail; prepare those from the same facts.

## Sponsor requirements

None. The rules say explicitly: "Participants are free to use the technologies and resources that best support their ideas. There are no restrictions on programming languages, frameworks, or development platforms." No sponsor tool, no required write-up, no attribution clause. Choice of stack is free; no bonus for a logo wall.

## Video requirements

- Optional, but recorded: "A demonstration video (1–5 minutes) showcasing the project, its main features, and how it works." → minimum 60s, maximum 300s; target ~150s.
- Hosting is not specified (Devpost accepts YouTube/Vimeo links). Upload as unlisted YouTube if the human prefers; otherwise a public MP4 link hosted with the submission.
- Must show the real deployed product working, its main features and how it works — not slides.
- No music or trademark rules are stated, but use only licensed audio and no third-party logos.
- `config.json` `video_max_seconds` = 300 (the stated ceiling).

## Disqualifiers

- "Existing projects submitted without meaningful development or modification will not qualify as original entries."
- "Projects must be appropriate for a general audience and must not promote discrimination, harmful stereotypes, or stigma."
- Not judged without the required artifacts: project link, description, at least three screenshots, technology stack, source code link ("To be eligible for judging, each submission must include the following").
- Eligibility failures: under 13, non-student, or a company/professional organisation entering; excluded country/territory.
- A project with no clear accessibility/inclusion connection fails the stated rule even if it builds.
- Pitching a diagnosis or cure, or speaking for neurodivergent users instead of with them, risks the "harmful stereotypes or stigma" clause — frame around user autonomy and user-chosen settings.

## Bonus / side prizes

None. No bonus prizes, no social-post hashtag, no blog-post prize, no sponsor prize track. Nothing cheap to earn beyond the three places; effort goes entirely into the one judged build.

## Chosen track

No tracks; the win condition is one clear accessibility problem, solved concretely, in a product a stranger can use in ten seconds. Because there are no published weights and only three cash places among ~15 participants, the differentiators are (a) a specific, verifiable user problem rather than a general "accessibility" theme, (b) a working deployed product the judge can operate, and (c) the product itself passing the accessibility criteria it claims to serve.

Evidence about past winners: this is the first edition of the event — the Devpost gallery returns "The hackathon managers haven't published this gallery yet", the event window opens 2026-12-07 (today), and no prior Hack4Service AccessHack editions or winners are listed. So no winner pattern can be copied; instead the four published criteria are the only signal. The single listed judge ("Peter", organiser) has no published bio, so no judge-personality signal exists either — the strategy is to satisfy the written criteria literally and visibly: impact stated in one line, originality in the interaction, execution shown live, accessibility proven by the build.

Common pattern for accessibility-hackathon winners in general (clear user, real data, a working demo, accessible design) is inferred from the criteria text, not from this event's results.
