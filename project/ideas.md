# Candidate ideas

Stage 1 dossier for Hack4Service: AcessHack. Evidence logs with quotes and limits:
`evidence/stage-1/sources.md` (Round 1: S1-S9; Round 2: R1-R14; Round 3: T1-T6). The independent
review is in `evaluation/idea-cross-check.md` (fresh `fireworks/nexus` sessions, 2026-12-07).

Round 1 ended with no recommendation: Preflight needed live validation and Ask Once was
contradicted. Round 2 found **C - a reader-side literal/figurative lens for idioms**, but both
independent reviews returned `needs validation` because the core action is still text-in/text-out and
overlaps with the general AI chat a reader already uses. Round 3 asked a narrower question: is there a
first-hand neurodivergent experience whose value is a **live, interactive, browser-native mechanism**
that a text chatbot cannot perform on that occasion? It found one candidate worth review, **D - Time
Runway**, a one-event visual transition cue for time blindness and autistic inertia. The full Round 3
evidence and audited prior art are in `evidence/stage-1/sources.md` under "Round 3 Sources"; C and the
earlier candidates are kept under "Search and rejections" below.

## Idea D: Time Runway

- User: an autistic or ADHD adult who loses track of time and finds the **switch** between activities hard (T1-T3), works or studies at a desk or on a phone, and already has alarms, a calendar, a visual timer or a planner.
- Problem: the repeated failure is not "I cannot see a clock"; it is noticing that a transition is coming and starting it. T1 loses almost two hours around lunch and misses a message; T2 loses 100 minutes on small tasks and abandons the plan when they finally see the time; T3 says transitions and decisions "eat" the day and leave a constant sense of being rushed. A countdown timer still asks the user to estimate the duration and remember to set it, which is the part they cannot do reliably.
- First-hand evidence: https://autistics.life/@eazy/117627969525674467 (T1, autistic adult, 2026-11-16), https://lgbtqia.space/@diametrijenesis/115260984398187597 (T3, autistic adult, 2025-09-24), https://mastodon.social/@adhdhomelab/116173721069838521 (T4, ADHD adult who built multi-offset countdown announcements, 2026-03-05), and https://news.ycombinator.com/item?id=49612866 (T5, ADHD adult, 2026-09-08). T4 is also prior art: it proves the 1h/30m/15m/5m offset pattern is useful to one person, and shows the existing workaround needs Home Assistant and configuration. T2 (https://beige.party/@Soldusty/117582556743856127) is tagged #MicroFiction and is an illustrative account, not load-bearing first-hand evidence; the independent review downgraded it and the claim survives on T1, T3, T4 and T5. T6 (https://news.ycombinator.com/item?id=49522545) is corroboration only.
- Today they: set phone alarms; use a visual countdown such as TimeSense Timer (https://thinkerdreamer.github.io/TimeSense-Timer/) or the Time Timer app (https://apps.apple.com/us/app/time-timer/id332520417); build a day in Tiimo (https://apps.apple.com/us/app/tiimo-to-do-list-planner/id1480220328) or Structured (https://apps.apple.com/us/app/id1499198946); check Google Calendar; or, like T4, run a Home Assistant automation that announces 1 hour, 30 minutes, 15 minutes and 5 minutes before an event.
- Best alternative: **Tiimo** and **Structured** are the strongest free installed apps: both show a visual timeline and are built for neurodivergent users, and Tiimo is an Apple Design Award finalist with 4M+ downloads. **TimeSense Timer** is the strongest free zero-install web alternative: a responsive visual countdown explicitly built for time blindness. **Google Calendar** is the free zero-install incumbent that already stores the event. Absorb from them: TimeSense's zero-install responsive countdown and explicit time-blindness framing; Tiimo/Structured's moving now-line and calm neurodivergent-first language; Time Timer's shrinking-disk metaphor; T4's four plain-language offsets. The concrete friction this build beats: Tiimo's web app is a premium feature (its FAQ says the free version is "on iOS and Android apps only - web app not included"), Structured is an installed app, TimeSense is a countdown the user must set and does not know the next event, and Google Calendar shows times rather than a single live transition state. This build is a **one-event transition watchdog**, not a planner and not a countdown: it asks only for the next event's time (which the user already knows), shows the interval as a spatial runway, and changes to a calm "get ready" state at the user's chosen lead time. The independent review found two stronger adjacent products the dossier missed: **Day Progress Bar** (installed Chrome extension; free tier has a browser-wide day bar and pre-event blinking, Pro adds a next-entry countdown and 15/5/0 get-ready alerts, https://chromewebstore.google.com/detail/lpakbgjhkfbbfkedpkihoffbgepapegn) and **5 More Minutes** (free iOS child/caregiver timer with a now→next walking path, https://apps.apple.com/us/app/5-more-minutes-visual-timer/id6820589195), plus free installed iOS tools Ontime, REWIND and TimeTurtle. They narrow the originality claim but do not trigger `contradicted`: they are installed, paid-tier or child-facing, and none is a free zero-install one-event web page. The honest position is **free, zero-install, one event, no account, no duration estimate, no calendar permission, on a laptop where installs are blocked** — not "first" or "unique".
- Reason to switch: the user does not have to estimate how long the current task will take, build a whole day, install an app, create an account, or pay for the web planner. They type one thing ("Standup, 14:30") or use the sample, and the page answers the only question that matters at the boundary: "how long until I need to stop, and what do I do now?" It works on a locked-down school or work laptop where installing an app is not allowed.
- Try-it moment: the page opens with a sample runway already moving ("Now: writing / Next: standup in 12 min"), the band between now and the next event visibly shrinking, and one plain sentence: "In 12 minutes: standup. Finish the sentence, then close the tab." Pressing "Use my next event" asks for a name and a time and replaces the sample; pressing "Preview the 10-minute cue" shows the exact get-ready state. No account, no microphone, no calendar permission.
- Core flow: (1) open the page; (2) the sample runway shows now and the next event; (3) add the user's own next event (name + time) or keep the sample; (4) choose a lead time (5, 10 or 15 minutes); (5) the marker moves in real time and the band shrinks; (6) at the lead time the page changes to a calm get-ready card with the event name and one next action; (7) at the event time it shows "now" and offers a one-tap "I'm switching" acknowledgement. Optional: a gentle chime only if the user turns it on; reduced-motion mode replaces the moving marker with discrete steps.
- Feasibility: one static Vite/TypeScript page, no backend, no AI, no paid API, no account. Time arithmetic and `requestAnimationFrame`/CSS animation are enough; `localStorage` can remember the last event and lead time. A working slice is one screen plus the get-ready state, buildable in one sprint and deployable to a free static host.
- Rubric fit: Impact & Relevance — a specific, first-hand neurodivergent barrier (transitions and time blindness) rather than a general "accessibility" theme. Creativity & Originality — the interaction is the product: a live spatial runway and a single transition state, not a chatbot or a dashboard. Execution & Functionality — the core loop is small enough to finish and test end to end. Accessibility & Inclusive Design — keyboard-only, screen-reader live region for state changes, reduced motion, 16px+ text, 4.5:1 contrast, 44px targets, 390px layout, and no diagnosis or cure claim; the page supports the user's own choice of lead time and sound.
- Kill criterion: if a ten-second test with three time-blind adults shows they read the page as "just another timer", do not understand what is different, or would not open it before a switch, move D to rejected. If the moving runway cannot be made understandable without a paragraph of explanation, the interaction has failed and should be cut rather than explained harder.

## Track comparison

There are no separate tracks or side prizes: one pool of three cash places judged on Impact &
Relevance, Creativity & Originality, Execution & Functionality, and Accessibility & Inclusive Design.
The event tags Design, Education and Health.

| Track or prize | Requirements | Judging criteria | Opportunity and risk | Official source |
| --- | --- | --- | --- | --- |
| Education (theme tag) | A clear connection to accessibility, inclusion or reducing barriers; a working public product; description, 3+ screenshots, stack, source | The four published criteria, no weights | Strongest Round 2 evidence: literal reading of idioms in school and work text, and a standards hook (WCAG 3.1.3, COGA 4.4.4). Risk: judges may read it as an English-learning toy unless the accessibility framing and the autism evidence lead | https://hack4service-neurohack.devpost.com/ |
| Design (theme tag) | Same requirements | Same criteria | The product is a reading surface, so the interface is the demo: the phrase underlines, the literal/intended pair, the phrase book. Risk: a dictionary look can feel plain; the interaction has to carry it | https://hack4service-neurohack.devpost.com/ |
| Health (theme tag) | Same requirements | Same criteria | Cognitive accessibility is health-adjacent but the evidence is social/communication, not clinical; no clinical claim is made | https://hack4service-neurohack.devpost.com/ |
| Overall win condition | One clear barrier, solved concretely, usable in ten seconds, product itself passes the accessibility it claims | Impact + originality + execution + inclusive design | The differentiator is detection plus meaning plus a personal phrase book, client-side and AI-free; a plain dictionary or a generic chat assistant is already common | https://hack4service-neurohack.devpost.com/ |

Time budget: deadline 2026-12-18 17:00 EST (11 days from 2026-12-07). Feature freeze 2026-12-15,
video 2026-12-16, submit buffer 2026-12-17. One vertical slice (`slice_candidates: 1`), one public
deployment, 3+ screenshots, a 2-3 minute video.

## Search and rejections

Searched (Round 1): r/Blind, r/Teachers, r/specialed via PullPush and permalinks, GitHub repository
search, Devpost project search, and the official guidance pages. Searched (Round 2): r/autism,
r/Dyslexia, r/ADHD, r/neurodiversity, r/accessibility, r/LowVision via the Arctic Shift archive API;
Hacker News (Algolia); GitHub API; Devpost; and the vendors' own documentation. Every query is listed
in `evidence/stage-1/sources.md`. r/deaf and r/hardofhearing returned rate-limit errors and no deaf
claim is made.

Rejected directions, with the public observation that rejects them:

- **Interactive sorting visualizer for screen-reader users.** Excluded by the human before Round 1;
  do not build it. No further search spent.
- **A - Preflight (Round 1's strongest lead).** A student pastes a received handout, gets a clean
  semantic copy for their own screen reader plus a short teacher note naming the exact fixes.
  Evidence: https://reddit.com/r/Blind/comments/1mpyu30/formatting_multiplechoice_gapfill_in_word_for_a/
  and https://reddit.com/r/Blind/comments/1wml1ns/converting_inaccessible_documents_to_readable/.
  Why it did not advance: the independent review marked it `needs validation`. The copy is a
  workaround users already hand-build, and the teacher note's effect is not observed in any source. It
  stays the strongest Round 1 lead, and the human can still choose to run the 3-student/2-teacher
  validation round; it is not shortlisted now because no such testers were available in this round.
- **B - Ask Once (a one-page access profile for teachers).** Contradicted by the independent review.
  The cited incident is a pre-enrolment admissions refusal, not a term-start teacher loop; every
  verified remedy is institutional (IEP/504, disability office, advocacy organisation); and a sibling
  entry for this hackathon already ships a no-account request card
  (https://github.com/sharonbasovich/cue-fold-acesshack). Sources:
  https://reddit.com/r/Blind/comments/1rulieo/my_accomodation_request_was_called_unfair_to/.
- **Read-along text-to-speech with word highlighting.** A dyslexia reader's exact complaint is losing
  the place while the voice runs on, and the requested fix is word-level highlighting, position memory,
  1.5x+ speed and keyboard rewind
  (https://reddit.com/r/Dyslexia/comments/1xv4kqn/free_tts_for_dyslexia_i_mostly_just_need_it_to/).
  Rejected: the reader has already found it in Speechify's free tier, FreeReader sells the same
  (https://www.freereader.io/pricing), and Edge Read Aloud is free and built in
  (https://www.microsoft.com/en-us/edge/features/read-aloud). Competing head-on with installed, funded
  tools on the same occasion is a losing position.
- **A paragraph-at-a-time reading session with comprehension checkpoints.** Evidence: an ADHD reader
  who cannot recall a page, and the manual workaround of pausing per paragraph and writing three words
  (https://reddit.com/r/ADHD/comments/1y60kph/guys_reading_is_so_hard/). Rejected as crowded: free
  reader modes and read-aloud already exist, and Devpost has entries doing chunked focus reading with
  AI checkpoints (https://devpost.com/software/bridgelearn-t2sxd3,
  https://devpost.com/software/savepoint-5fxwyo). The remaining differentiator was a behaviour
  hypothesis, not a missing capability.
- **Step-by-step instruction stepper.** Evidence: ADHD readers losing place in multi-step instructions
  (https://reddit.com/r/ADHD/comments/1vd2dcf/is_adhd_the_reason_i_get_instructions_wrong_so/).
  Rejected: a free AI tool already breaks a task into steps and keeps the list
  (https://goblin.tools/), and checklist apps cover storing the result.
- **Table rescue for a blind exam taker.** Evidence: a malformed Word matching table that a screen
  reader could not traverse in an exam
  (https://reddit.com/r/Blind/comments/1pjpkfr/incorrectly_formatted_table_on_word_made_me_mess/).
  Rejected: it is the same document-structure job as Preflight, and the durable fix is the exam author's.
- **Two-column page to one column.** Evidence: a dyslexic graduate student who cannot keep to one
  column of a two-column textbook
  (https://reddit.com/r/Dyslexia/comments/1w1ktsp/any_suggestions_on_an_app_that_help_turn_2/).
  Rejected: the build is a PDF layout converter (geometry, images, scans) in the crowded conversion
  category Round 1 already rejected (Unflatten, K2pdfopt, reader modes), on copyrighted textbooks.
- **A calm page that removes overlays and autoplay.** Evidence:
  https://reddit.com/r/accessibility/comments/1unhido/your_website_gave_me_a_cognitive_tax_bill_and_i/.
  Rejected: it needs an installed extension to touch arbitrary live sites, and reader modes and content
  blockers already cover most of it.
- **Recipe lanes / visual recipe timelines.** Evidence: a dyslexic reader's own tool reached 1,145
  points (https://reddit.com/r/neurodiversity/comments/1rud5ue/i_struggled_to_read_recipes_so_i_made_a_tool/),
  and an autism thread asks for clearer cooking instructions
  (https://reddit.com/r/autism/comments/1q6e5i2/looking_to_see_if_there_is_demand_for_a_cooking/).
  Rejected: the exact product already exists and its author says it depends on an LLM to structure
  the text; the remaining version is a content project or an AI wrapper.
- **"Turn the worksheet into an answerable form" (the crowded converter).** Existing builds:
  https://github.com/Bowen1314/unscanned, https://github.com/antonmareo10/answerable,
  https://github.com/yy5652-hash/unflatten. They solve the blank-worksheet job; the Round 1 evidence is
  about a handout already received, where the failure is reading order. Competing on conversion is a
  worse version of a finished product.
- **Large print as the whole product.** https://github.com/andrew-myers-collab/large-print-converter
  converts Markdown/text into large-print HTML. Round 1's S2 is counterevidence that enlargement is not
  what the student wants (A3 pages that do not fit, text barely larger, "never really listened to").
- **Chart and graph sonification.** Already built: https://devpost.com/software/graph-by-ear and
  https://github.com/DylanRolfe/heargraph. No new evidence collected for it.
- **Tactile diagrams and 3D-printed models.** https://github.com/Enrickq/tacto and
  https://github.com/DresdenGman/Tactile-Math-Atlas. Requires a printer; not tryable in ten seconds.
- **Voice answer writing / exam scribes.** https://github.com/vanshkamra12/bolke-likho,
  https://github.com/NISHKARSH-GUP/swarlekh. Solves output (writing), not understanding the input.
- **Plain-language lesson simplifier.** https://github.com/SIRIBRAHEEM/cleardoor and
  https://github.com/devilking7x/saralpath. LLM-shaped, different barrier, quality unverifiable in a
  slice.
- **Generic "AI document extractor".** Users already do this (Round 1 S5: ChatGPT, Gemini, RoboBraille);
  it can scramble columns and tables, and a wrapper would be neither original nor trustworthy.
- **Low-vision reading speed.** https://reddit.com/r/LowVision/comments/1c7868n/slow_reading/ is about
  magnification and speed; both are built in and add no new mechanism.
- **C - Literal Lens (the Round 2 candidate, not shortlisted).** A reader-side tool that detects idioms
  and figures of speech in pasted text, shows the intended meaning beside the literal reading, and keeps
  a private phrase book; client-side, deterministic, no AI. Evidence:
  https://reddit.com/r/autism/comments/1o07f4z/im_autistic_i_take_idioms_literally_sometimes/,
  https://reddit.com/r/autism/comments/1nsmdir/neverending_idioms_from_neurotypicals/ and the
  paste-into-AI habit at https://reddit.com/r/autism/comments/1x29y1c/. Two independent
  `fireworks/nexus` reviews verified the pain and called the ten-second payoff mechanically sound, but
  both returned **needs validation**: no source shows a reader choosing this over ChatGPT, a person or
  their own note; the Round 2 "population already pastes messages into a tool" claim rested on one
  automod-filtered post (two better self-reports were found later); and prior art is more occupied than
  the first dossier said (Between is zero-install with a literal/implied pair but no detection; Cuevera,
  CogniRead, QuickDef, Word Discoverer and ClariWord AI are installed extensions; Rewordify is
  zero-install but its own page says it cannot handle metaphor and a live test left four idioms
  untouched). Full dossier and the two reviews' findings:
  `evidence/stage-1/idea-c-dossier.md` and `evaluation/idea-cross-check.md`. The test that would move it
  to supported: three literal-minded readers with their own message, and at least one saying they would
  paste a real message here before replying.

- **Voice-volume meter for autistic adults (Round 3, not advanced).** The live-meter mechanism is already
  shipped free: `icsaba/voice-meter` is a macOS-only native app with a 5-second personal calibration, a
  "TOO LOUD" state, and the trust cue "Level only. Nothing is recorded, stored or sent anywhere"
  (https://github.com/icsaba/voice-meter). A first-hand open-office request for the same feedback is
  https://github.com/microsoft/PowerToys/issues/24850 (2023-03-16). A browser version would compete on
  platform and accessibility, but the exact live-meter mechanism is already free on one platform, and
  the Round 3 public sources did not yield a first-hand autistic account of voice-volume modulation
  specific enough to carry the candidate. Rejected to avoid a platform port dressed as a new product;
  the sound-awareness evidence is kept in `evidence/stage-1/sources.md` if a later round needs it.

Prior art inspected for Idea C (absorb and beat, not reject):

- Rewordify: zero-install, no-account page that pastes text or a URL and glosses difficult words, with
  display modes and a saved learning list. Its own page says it "cannot ... Understand literary
  devices like metaphor, irony, and symbolism"; a live test on a paragraph with four idioms left all
  four untouched and mis-glossed "stolen goods". https://rewordify.com/ and
  https://rewordify.com/helpwhatcannotdo.php
- Word Discoverer: a Chrome extension that highlights rare English dictionary words and idioms on web
  pages, with a saved word list. Installed, ESL-framed, no literal/intended comparison.
  https://chromewebstore.google.com/detail/word-discoverer-maintaine/kkeljpjfnngnjmjmdkjojndelnhlnkmo
  (source https://github.com/GOODBOY008/word-discoverer)
- ClariWord AI: a Chrome extension that highlights idioms on web pages and PDFs, gives AI explanations
  and exports to Anki/Notion. Installed, sends the selected text to an AI service, no literal reading.
  https://chromewebstore.google.com/detail/clariword-ai/pmdgjllfflbjigjidjphniedgephfjei
- Between: zero-install, local-heuristic, autism-first page that shows "WHAT THE WORDS SAY — Literal
  meaning" beside "BEYOND THE WORDS — Possible implied meanings" for one selected message, with a
  "possibilities, not verdicts" trust cue. No idiom detection in running text and no phrase book.
  https://github.com/wuisabel-gif/between and https://wuisabel-gif.github.io/between/
- Cuevera: installed Chrome extension for neurodivergent adults that answers "What do they mean?",
  including idioms and subtext; AI-based, 10 checks a day free.
  https://chromewebstore.google.com/detail/cuevera-adhd-autism-neuro/pphpjnbekpkpfhbnhofpjkldoganikhn
- CogniRead: installed Chrome extension that adapts web content for ADHD/dyslexia/autism, with a
  "Literal Language Mode"; AI, installed.
  https://chromewebstore.google.com/detail/cogniread-adaptive-readin/jkjnhegpdklbecnnmnihpaicohmbmnkh
- QuickDef: installed Chrome extension that defines a selected word or phrase with AI, including in
  PDFs; selection-based, so the reader must already suspect the phrase.
  https://chromewebstore.google.com/detail/quickdef-%E2%80%93-ai-dictionary/ioepkncpchchdiookgpkckafhfjcehke
- fraze finder: client-side, offline highlighting and listing of collocations, chunks, idioms and
  phrasal verbs for ESL lexical awareness. MIT, last push 2017.
  https://github.com/monolithpl/fraze-finder (live: https://monolithpl.github.io/fraze-finder/).
- idioms-highlighter: a toy that underlines idioms from a 224-item list while you type; the page never
  displays the definitions. https://github.com/usbcisthebest/idioms-highlighter
- Constella: pastes a message, highlights phrases "people often read differently" such as "soon" and
  "make it better", and suggests a friendly question; the employee and manager then compare what each
  understood. https://devpost.com/software/constella-oim89h
- "Literally: The Daily Idiom Game": a game built on word-for-word idiom translation versus the real
  meaning; shows the pair reads instantly, but it is not a reading occasion.
  https://devpost.com/software/literally-the-daily-idiom-game
- Cambridge Dictionary idioms: https://dictionary.cambridge.org/dictionary/english/idiom
- Wiktionary Category:English idioms: https://en.wiktionary.org/wiki/Category:English_idioms
- EnglishCue idioms dataset (CC BY 4.0, 255 idioms with plain meanings, examples, register, topic):
  https://www.englishcue.app/idioms and https://github.com/agnremote-code/english-teaching-datasets
- Microsoft Immersive Reader: isolate content, read aloud, syllables, parts of speech, picture
  dictionary, translate; no idiom or non-literal detection.
  https://learn.microsoft.com/en-us/azure/ai-services/immersive-reader/overview
- W3C WCAG 2.2 SC 3.1.3 Unusual Words: https://www.w3.org/WAI/WCAG22/Understanding/unusual-words.html
- W3C COGA "Making Content Usable" 4.4.4 Use Literal Language and 4.4.12 Explain Implied Content:
  https://www.w3.org/TR/coga-usable/
- 2025 scoping review of figurative language in autism (Behav Sci 15(11):1556):
  https://doi.org/10.3390/bs15111556

## Recommendation

- Decision: shortlist

**D - Time Runway** is the one shortlisted candidate. The fresh `fireworks/nexus` review returned
`supported`: the transition-and-time-loss pain is verified by first-hand accounts (T1, T3, T4, T5); a
ten-second state change ("Preview the 10-minute cue") is mechanically demonstrable; the slice is one
static page, buildable well before the 2026-12-15 freeze; and no mainstream free zero-install tool
performs the exact next-event transition mechanism. The review's strongest counterevidence is recorded
honestly: **Day Progress Bar** is an installed Chrome extension whose free tier has a browser-wide day
bar and pre-event blinking, and whose paid Pro tier adds the next-entry countdown and 15/5/0 get-ready
alerts; **5 More Minutes** is a free iOS child/caregiver timer with a now→next walking path; Tiimo's
web app is premium and its free tier is mobile-only; Structured, Time Timer, TimeSense and FocusNest are
duration timers or planners. None is a free zero-install one-event web page for a locked-down laptop.
The required positioning rewrite is in the review: credit those tools in the README and never claim
"first" or "unique".

**Why the other options lost.** C - Literal Lens (Round 2) returned `needs validation` twice: its core
action is still text-in/text-out, at least three self-reports already paste the same message into a
general AI chat, and its prior art is more occupied than the dossier first said. A - Preflight (Round 1)
also needs validation and its payoff depends on a teacher acting; the read-along, reading-session,
stepper, table, reflow, calm-page, recipe, low-vision, voice-volume and sound-meter directions are
crowded, already shipped for free, or not buildable as a clean ten-second slice. Full rejections with
links are above.

**The claim that still needs a test.** Preference and adoption are unproven for an unbuilt prototype:
whether a time-blind adult will open a one-event page before a switch instead of a phone alarm,
Tiimo/Structured or a Home Assistant automation. The review's kill criterion is the test: put the
working page in front of three time-blind adults and check whether they can say what is different and
whether at least one would open it before a switch. The build must make the **get-ready state** the
hero, because at a 12-minute horizon the marker moves only about 8 px in ten seconds; real-time motion
alone is not a ten-second proof. The review also flags DST, after-midnight events, passed events,
sleeping tabs and the sample's "Example" label as Stage 2 contract edge cases.

The full review is `evaluation/idea-cross-check.md` (`## Idea D`, verdict `supported`). The human now
chooses: approve D as the build, ask for another direction, or stop. No build starts until
`human_approved_idea: yes` and `project/brief.md` name D.
