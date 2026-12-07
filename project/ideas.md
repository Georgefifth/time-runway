# Candidate ideas

Stage 1 dossier for Hack4Service: AcessHack. Evidence logs with quotes and limits:
`evidence/stage-1/sources.md` (Round 1: S1-S9; Round 2: R1-R14). The independent review is in
`evaluation/idea-cross-check.md` (two fresh `fireworks/nexus` sessions, 2026-12-07).

Round 1 ended with no recommendation: Preflight needed live validation and Ask Once was
contradicted. Round 2 searched neurodiversity and cognitive-accessibility communities for a direction
with a single-user payoff and a deterministic mechanism. It found one strong candidate, **C - a
reader-side literal/figurative lens for idioms**, but both independent reviews returned `needs
validation`, so nothing is shortlisted. The full C dossier is in `evidence/stage-1/idea-c-dossier.md`;
its summary, the review's findings and the cheapest test are in "Search and rejections" and
"Recommendation" below.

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

- Decision: no recommendation

No candidate has a `supported` verdict from the independent review, so nothing is shortlisted. **C -
Literal Lens** is the strongest Round 2 candidate and the only one worth a test, but two fresh
`fireworks/nexus` reviews returned **needs validation**: the pain is verified and the ten-second payoff
is mechanically demonstrable, yet no source shows a reader choosing this over ChatGPT, a person or
their own note, and prior art is more occupied than the first dossier said (Between, Cuevera, CogniRead,
QuickDef, Word Discoverer, ClariWord AI, Rewordify). The gate therefore cannot offer it for approval.

**Why the other options lost.** Preflight (A, Round 1) also needs validation, and its payoff depends on
a teacher acting; the read-along direction is already shipped by Speechify's free tier, FreeReader and
Edge; the reading-session, stepper, table, reflow, calm-page, recipe and low-vision directions are
crowded, Round 1 territory, or not buildable as a clean slice. Full rejections with links are above.

**The cheapest test that would change the verdict.** Put a working demo of the lens in front of three
literal-minded readers, each with a message of their own, and record two things: (a) are the highlights
right and not noisy on their text; (b) does at least one say they would paste a real message here before
replying instead of ChatGPT or their note. (a) failing on their own messages moves it to `contradicted`;
one "I would use this before replying" moves it to `supported`. A cheaper mechanical pre-test is 20 real
messages through the matcher, measuring hit rate and false positives; it tests the payoff, not the
preference.

The full Idea C dossier and both reviews' findings are in `evidence/stage-1/idea-c-dossier.md` and
`evaluation/idea-cross-check.md`. The human decides: run that validation round (the builder can prepare
a clickable demo and the test script in `evidence/stage-1/validation/`, not the product), start a new
discovery round for a different direction, or stop. No build starts before the verdict is `supported`.
