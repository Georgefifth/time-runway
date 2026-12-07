# Candidate ideas

Stage 1 dossier for Hack4Service: AcessHack. Evidence logs with quotes and limits:
`evidence/stage-1/sources.md` (Round 1: S1-S9; Round 2: R1-R12). The independent review is in
`evaluation/idea-cross-check.md` (`fireworks/nexus`, fresh session, 2026-12-07).

Round 1 ended with no recommendation: Preflight needed live validation and Ask Once was
contradicted. Round 2 searched neurodiversity and cognitive-accessibility communities for a direction
with a single-user payoff and a deterministic mechanism. It found one: **Idea C, a reader-side
literal/figurative lens for idioms and figures of speech**.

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

Prior art inspected for Idea C (absorb and beat, not reject):

- fraze finder: client-side, offline highlighting and listing of collocations, chunks, idioms and
  phrasal verbs for ESL lexical awareness. MIT, last push 2017.
  https://github.com/monolithpl/fraze-finder (live: https://monolithpl.github.io/fraze-finder/).
- idioms-highlighter: a toy that underlines idioms from a 224-item list while you type.
  https://github.com/usbcisthebest/idioms-highlighter
- Constella: pastes a message, highlights phrases "people often read differently" such as "soon" and
  "make it better", and suggests a friendly question; the employee and manager then compare what each
  understood. https://devpost.com/software/constella-oim89h
- Cambridge Dictionary idioms: https://dictionary.cambridge.org/dictionary/english/idiom
- Wiktionary Category:English idioms: https://en.wiktionary.org/wiki/Category:English_idioms
- EnglishCue idioms dataset (CC BY 4.0, 255 idioms with plain meanings, examples, register, topic):
  https://www.englishcue.app/idioms and https://github.com/agnremote-code/english-teaching-datasets
- Microsoft Immersive Reader: isolate content, read aloud, syllables, parts of speech, picture
  dictionary, translate; no idiom or non-literal detection.
  https://learn.microsoft.com/en-us/azure/ai-services/immersive-reader/overview
- W3C WCAG 2.2 SC 3.1.3 Unusual Words: https://www.w3.org/WAI/WCAG22/Understanding/unusual-words.html
- W3C COGA "Making Content Usable" 4.4.4 Use Literal Language: https://www.w3.org/TR/coga-usable/

## Idea C: Literal Lens (working name)

- User: an autistic adult or other literal-minded reader (the same mechanism also helps deaf and ESL
  readers) who reads English messages, instructions and articles and takes figures of speech literally;
  no diagnosis is required and the product never asks for one. The concrete case is the r/autism OP
  reading "fell off the truck" as a real truck and the commenter who keeps a handwritten idiom note.
- Problem: a figure of speech is invisible until it misleads. The reader does not know which phrases to
  look up, so they take the words literally, ask a person, or keep a manual list. The cost is
  misunderstanding at work or school, asking (which can feel like exposure), and a lookup that breaks
  the reading. Knowing the idiom does not remove the literal image, so the tool must show both readings
  side by side rather than scold.
- First-hand evidence: https://reddit.com/r/autism/comments/1o07f4z/im_autistic_i_take_idioms_literally_sometimes/
  ("I realize the point of these sayings is to apply additional implied meanings beyond the words, but
  that's exactly what I struggle with"; the reply that keeps "a small note of idioms with a simple
  example"; "wears their heart on their sleeve"; "all thumbs") and
  https://reddit.com/r/autism/comments/1nsmdir/neverending_idioms_from_neurotypicals/ ("I've tried
  gathering a somewhat comprehensive list and actively learning them, but I constantly hear a new
  one"). Standard: WCAG 2.2 SC 3.1.3 requires a mechanism for idioms and COGA 4.4.4 endorses a pop-up
  definition beside non-literal text and names the consequence ("cannot do her job as needed").
- Today they: ask a colleague, friend or parent ("most people explain without fuss"), keep a paper or
  phone note of idioms, google the phrase after they notice it, avoid idioms in their own writing, or
  simply answer the literal reading and find out later. R5 shows the same population already pays for
  reading aids, so a free, private mechanism is not a new habit to learn.
- Best alternative: a dictionary lookup (Cambridge, Wiktionary) is complete but requires the reader to
  suspect the phrase and leave the message; a general AI chat explains a phrase you already doubt and
  takes the text off the device; Microsoft Immersive Reader defines single words and parts of speech
  but does not detect idioms; fraze finder highlights chunks and idioms offline but gives no meaning
  and is an ESL lexical-awareness toy from 2017; Constella, a past hackathon entry, highlights vague
  phrases and suggests a question to a manager but deliberately never gives the meaning and needs the
  other person to answer.
- Reason to switch: it answers the "literal or figurative?" question inside the text, before the reader
  misreads it, privately and instantly, and keeps the phrases they meet. Nothing inspected does the
  join of detection, meaning and a personal phrase book, client-side, with no AI and no second person.
- Try-it moment: open the sample message; four phrases are underlined in the text; press one and see
  "dropped the ball — what people usually mean: failed to do something you were responsible for"
  beside "what the words say: a ball fell"; the phrase is in My phrases; paste your own message and it
  works the same. The judge can do this in under ten seconds and keep the result.
- Core flow: (1) open the sample or paste a message/article; (2) the text renders verbatim with possible
  figures of speech underlined and a count announced; (3) press a phrase (mouse, Tab+Enter) to see the
  usual meaning, an example, and "was it literal here?"; (4) keep it in My phrases with an optional
  note, or dismiss it; (5) reopen My phrases to review, copy or export; (6) add a missed phrase to a
  personal list stored locally.
- Feasibility: one static React/Vite/TypeScript app, no backend, no account, no runtime API, no upload;
  a bundled list of about 700 phrases (255 idioms from the CC BY 4.0 EnglishCue dataset with
  attribution, 327 phrasal verbs from the same source, and about 120 curated entries including "fell
  off the truck", "drop the ball", "wear your heart on your sleeve", "play it by ear"); a longest-match
  phrase matcher with explicit inflected variants; localStorage for the phrase book and dismissals;
  copy and .txt/.md export. The parser only claims the phrases in its list, shows the literal reading
  on ambiguous entries, and lets the reader add what it missed.
- Rubric fit: Impact (a specific, recurring, invisible barrier with an observed workaround and a
  standards hook); Originality (the literal/intended pair plus the phrase book, credited against fraze
  finder, idioms-highlighter, Constella, Immersive Reader and dictionary lookups); Execution (static,
  instant, offline after load, keyboard-first, deployable on a free host); Accessibility (native
  controls, visible focus, live-region counts, 16px+ text, AA contrast, 390px layout, reduced motion,
  no diagnosis, user-controlled settings, and the product is itself an accessible reading surface).
- Kill criterion: if three literal-minded readers try their own messages and say the highlights are
  wrong or too noisy, and at least two prefer asking a person or their current note, kill it. If the
  highlights are right but the phrase book goes unused, keep the lens and drop the phrase-book claim.

## Recommendation

- Decision: shortlist

**Idea C** is the one shortlisted candidate. It is the only direction this round where the first-hand
pain, the standards hook and the missing capability line up for a single user in one session, with a
deterministic mechanism and no paid runtime API. The strongest other option, Preflight (A), lost
because its payoff depends on a teacher acting on a note and its copy is already hand-built; the
read-along direction lost because Speechify, FreeReader and Edge already ship the exact feature; the
reading-session, stepper, table, reflow, calm-page and recipe directions all lead back to crowded or
Round 1 territory. Full rejections with links are above.

The claim that still needs a test: whether a literal-minded reader will paste a message into a tool at
the moment it matters, and whether detection plus meaning plus a phrase book is better than asking a
person. Stage 2's contract must make the try-it moment and the kill criterion measurable.
