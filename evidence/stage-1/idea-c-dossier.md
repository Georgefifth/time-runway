# Idea C dossier: Literal Lens (not shortlisted)

Status: **not shortlisted**. The independent `fireworks/nexus` reviews (two fresh sessions,
2026-12-07) returned `needs validation` for this candidate. It is kept here, with the full dossier and
the reviewers' findings, so a later round can pick it up without redoing the work. The short summary
and the exact test that would change the verdict are in `project/ideas.md` under "Search and
rejections".

## The candidate as written

- User: an autistic adult or other literal-minded reader (the same mechanism also helps ESL readers;
  no deaf evidence was collected, so no deaf claim is made) who reads English messages, instructions
  and articles and takes figures of speech literally; no diagnosis is required and the product never
  asks for one. The concrete cases are the r/autism reader who read "fell off the truck" as a real
  truck, the reader who keeps "a small note of idioms", and autistic adults who already hand messages
  to ChatGPT "to interpret what someone might mean".
- Problem: a figure of speech is invisible until it misleads. The reader does not know which phrases to
  look up, so they take the words literally, ask a person, keep a note, or paste the message into a
  general AI that "can also be way too agreeable and sometimes reinforce your interpretation". The cost
  is misunderstanding at work or school, interrupting the reading to find another person, and a lookup
  that leaves the text and the phrase behind. Knowing the idiom does not remove the literal image, so
  the tool must show both readings rather than scold.
- First-hand evidence: https://reddit.com/r/autism/comments/1o07f4z/im_autistic_i_take_idioms_literally_sometimes/
  and https://reddit.com/r/autism/comments/1nsmdir/neverending_idioms_from_neurotypicals/, plus the
  paste-into-AI habit at https://reddit.com/r/autism/comments/1x29y1c/ and
  https://reddit.com/r/autism/comments/1xpc1pb/. The 2025 scoping review
  (https://doi.org/10.3390/bs15111556) finds an idiom programme gave "item-specific learning with
  minimal near-term transfer", so the product helps in context and makes no universal claim. Standards:
  WCAG 2.2 SC 3.1.3 (Level AAA, author-side), COGA 4.4.4 and 4.4.12 (a definition "close to the implied
  content").
- Today they: ask a colleague, friend or parent ("most people explain without fuss"), keep a paper or
  phone note of idioms, paste the message into ChatGPT or Gemini to interpret what was meant, or answer
  the literal reading and find out later.
- Best alternative: general AI chat (free, already used, agrees with the first interpretation, takes the
  text off the device); Rewordify (zero-install, glosses hard words, but tested live on four idioms it
  left all four untouched and its own page says it cannot handle metaphor); Between (zero-install,
  literal vs implied, but one selected message and no idiom detection in running text); Cuevera,
  CogniRead, QuickDef, Word Discoverer and ClariWord AI (installed extensions, mostly AI); Immersive
  Reader (no idiom detection); fraze finder (highlight only); Constella (needs the other person).
- Reason to switch: the same one-paste action the reader already performs with a general AI, but the
  answer is a fixed, checkable dictionary meaning rather than an agreeable guess, the literal reading
  sits beside the intended one, the phrase stays in a private list, nothing leaves the device, and there
  is no account.
- Try-it moment: open the sample message; four phrases are marked (wavy underline plus a "phrase" tag,
  not colour alone); press one and see "dropped the ball — what people usually mean: failed to do
  something you were responsible for" beside "what the words say: a ball fell"; press Keep and it is in
  My phrases. Two presses, about four seconds.
- Core flow: (1) open the sample or paste a message/article; (2) the text renders verbatim with possible
  figures of speech marked and a count announced; (3) press a phrase to open a disclosure with the usual
  meaning, an example and the literal reading; (4) Keep or Dismiss in one keystroke (dismissals are
  remembered); (5) review, copy or export My phrases as .md/.txt; (6) add a missed phrase to a personal
  list stored locally.
- Feasibility: one static React/Vite/TypeScript app, no backend, no account, no runtime API, no upload;
  about 700 bundled phrases (255 idioms from the CC BY 4.0 EnglishCue dataset with visible attribution,
  327 phrasal verbs from the same source, about 120 curated entries). The four demo phrases are not in
  the dataset and are written by hand. The "what the words say" half has no field in the dataset, so
  literal readings must be curated, not generated; that authoring scope is the main build cost.
- Rubric fit: Impact, originality (the join of automatic detection, both readings and a private phrase
  book in a zero-install, no-AI page), execution (static, instant, keyboard-first), accessibility (real
  keyboard disclosure, live-region counts, underlines plus a text tag, 16px+, AA, readings stacked at
  390px, reduced motion, no diagnosis, "you decide what to keep" copy).
- Kill criterion: three literal-minded readers try their own messages, say the highlights are wrong or
  too noisy, and at least two prefer asking a person, their note or ChatGPT. If the highlights are right
  but the phrase book goes unused, keep the lens and drop the phrase-book claim.

## What the two independent reviews found

First review (`fireworks/nexus`, 2026-12-07):
- Every R1/R2 quote verified verbatim; the pain is real (one reader missing several figures of speech,
  a hand note as the workaround, the literal image persisting after the meaning is known).
- One dossier claim was contradicted by its own source: "asking can feel like exposure" — R1 says "most
  people explain without fuss". Removed.
- The originality claim was overstated: Word Discoverer and ClariWord AI already pair idiom highlighting
  with explanations (installed extensions; ClariWord uses AI). The honest claim is narrower: zero
  install, no account, no AI, literal beside intended, private list.
- Rewordify was tested live: it left four idioms untouched and mis-glossed "stolen goods"; its own page
  says it cannot handle metaphor. The closest zero-install competitor documents the gap itself.
- The "was it literal here?" panel must not pretend to certainty; make it the reader's question.
- Verdict: `needs validation`, because no source shows anyone choosing this over ChatGPT or a person.

Second review (`fireworks/nexus`, 2026-12-07):
- R13 is weaker than the dossier claimed: one automod-filtered market-research post (score 0, one
  substantive comment which is the author's own "yes"), not a population habit. Two better-shaped
  self-reports were found: https://reddit.com/r/autism/comments/1x29y1c/ ("describe situations ... to KI
  like google bot or chatgpt ... to get clues about what they actually wanted to communicate") and
  https://reddit.com/r/autism/comments/1xpc1pb/ ("chatgpt is telling me that she wants me to stop
  messaging her"). n≈3 for the paste-into-AI habit, still not prevalence.
- Four more prior-art tools: Between (zero-install, literal vs implied, one message, no detection, no
  phrase book), Cuevera (installed, AI, 10 checks/day), CogniRead (installed, "Literal Language Mode"),
  QuickDef (installed, AI, selection only). None is zero-install + no-AI + detection + both readings +
  phrase book, so not an automatic contradiction, but the space is more occupied than the dossier said.
- R14 cuts both ways: "minimal near-term transfer" justifies help in context and undercuts any learning
  claim for the phrase book. The phrase book must be a memory/export aid, never "learn idioms".
- Verdict: `needs validation`. The payoff is mechanically demonstrable, but the preference for it over
  ChatGPT, a person or the user's own note is entirely unobserved.

## The test that would change the verdict

Put the working demo in front of three literal-minded readers with a message of their own and record:
(a) whether the highlights are right and not noisy on their text; (b) whether at least one says they
would paste a real message here before replying instead of ChatGPT or their note. (a) failing on their
own messages moves it to `contradicted`; one "I would use this before replying" moves it to `supported`.
A cheaper mechanical pre-test is 20 real messages through the matcher, measuring hit rate and false
positives; it tests the payoff, not the preference.
