# Stage 1 evidence log

Research question: where does a blind or low-vision student in a mainstream classroom actually lose
time and access, and what do they and their teachers do about it today?

Method: public first-hand accounts only. Reddit's JSON API is blocked on this machine, so threads were
read through the PullPush archive API (`api.pullpush.io`, same public comments and permalinks) and
through direct permalinks. GitHub and Devpost searches were used for prior art, not for user evidence.
Quotes below are verbatim (spelling kept) and each row states only what the source can carry.

## User scene

A secondary or college student who is blind or has low vision, uses a screen reader (NVDA, JAWS or
VoiceOver), attends a mainstream class, and receives handouts, worksheets and readings as PDFs or Word
files. The classroom teacher is not a vision specialist and often has no special-education support in
the room. The student's environment is ordinary: a laptop or a shared family phone, a school email
account, and homework that has to be done before the next lesson.

## First-hand sources

### S1. ESL teacher converting a Cambridge exam worksheet for a blind teenager
- URL: https://reddit.com/r/Blind/comments/1mpyu30/formatting_multiplechoice_gapfill_in_word_for_a/
- Date: 2025-08-14 (replies 2025-08-14/15). r/Blind, 14 comments.
- Who: a sighted ESL teacher working one-to-one with a blind teenager who uses a screen reader and
  intends to sit a Cambridge exam; the teacher is converting the textbook from PDF to Word.
- Verbatim: "I tried putting them in comments so she could toggle between showing the options and not,
  but her screen reader didn't pick them up."
- Verbatim: "With a screen-reader, however, scrolling up and down on every question is very
  impractical."
- Verbatim: "I'm also on Word 2010 haha ... probably going to have to hand off to a colleague who
  lacks time / technical adeptness, so... plaintext it must be."
- Blind reply (1makbay1): "I wouldn't use multiple underscores. Just one is fine. It is very
  distracting to hear 'underscore, underscore, underscore' right in the middle of a sentence."
- Blind reply (Molitvan): reads the text in one window and keeps the answer choices in a second
  Word/Notepad window, ALT+TAB between them.
- Blind reply (DeltaAchiever): "Scrolling between the text and the answer choices isn't distracting
  for me at all - I can do it quickly and easily."
- What it establishes: a real teacher and a real blind student hit a formatting problem that the
  teacher could not test for; the workaround is manual conversion, and even a technically able teacher
  hit the wall of what the screen reader reads (Word comments are ignored). Blind readers disagree on
  the fix, so the tool must let the reader choose.
- Limit: one student/teacher pair, not prevalence. The replies are opinions about preference, not
  measured outcomes.

### S2. "Better large print for school?"
- URL: https://reddit.com/r/Blind/comments/1lrc46i/better_large_print_for_school/
- Date: 2025-07-04. r/Blind.
- Who: a junior-year high-school student with optic nerve hypoplasia.
- Verbatim: "I've had enlarged papers since kindergarten and find them very annoying and tedious to
  work with. They're like papers that are twice the size and it makes organizing them in binders very
  difficult, I have to fold them because they never fit on a desk/in folders or binders ... The text
  isn't even increased that much and I often would just prefer regular sized papers but I'm never
  really listened to."
- Reply (tymme): "99% of stuff is digital nowadays; your teacher can easily email a copy of stuff
  when printing off 25 copies for the rest of class."
- Reply (redvines60432): "It sounds like people are being lazy and simply photocopying the handouts
  everyone else gets on a larger sized paper. The better option would be to simply print out the text
  in whatever font you prefer on regular sized paper."
- Reply (Devilonmytongue): "I always preferred A4 paper with the text written in my preferred size and
  font. This was usually 36 Bold."
- Reply (Expensive_Horse5509): "I just stopped asking and started telling people what to do -
  eventually settled on electronic resources."
- What it establishes: the standard "enlarge the page" workaround produces a worse object (unwieldy
  pages, barely bigger text) and the student is not consulted; digital + chosen size is the preferred
  outcome.
- Limit: one student's experience plus peer advice; not a measured comparison.

### S3. A sighted teacher explains why they enlarge instead of reformat
- URL: https://reddit.com/r/Blind/comments/14erj3j/rambles_about_being_a_partial_cane_user_that_no/jp2s7da/
- Date: comment on a 2023-06-20 r/Blind post.
- Verbatim: "It is actually surprisingly hard to change the font on a lot of our worksheets, they're
  often pdfs and the like and the font won't be accessible to us. However, just expanding it all on A3
  paper seems like the quick fix to me, which is what I tend to use as a solution. Now if only they
  made the bloody desks bigger..."
- What it establishes: the teacher knows A3 is a compromise; the blocker is the source format and the
  time to rebuild it, not indifference.
- Limit: self-report from one teacher.

### S4. Accommodation requests called unfair
- URL: https://reddit.com/r/Blind/comments/1rulieo/my_accomodation_request_was_called_unfair_to/
- Date: 2026-03-15. r/Blind, 51 comments.
- Who: a blind high-school senior applying to colleges.
- Verbatim (requests): "large and bolded text for physical prints, digital copies of class material
  like presentations, readings, and exams, and extra time on tests."
- Verbatim (the admissions officer's answer): "they can't promise I'll be accomodated ... My request
  for digital copies of materials before class might also be difficult for them ... they also said
  it'd be unfair that I would get access to them earlier than my classmates."
- Verbatim: "I've experienced these kinds of mix-ups before but I used to be able to power through it
  since my old teachers gave me extra time and I had my friends to read the test aloud for me."
- What it establishes: the same three format requests recur; the student currently depends on friends
  reading aloud; the consequence of a format failure is being told the request itself is unfair.
- Limit: one admissions interview, not a classroom; it is evidence of stakes and of the wording of
  requests, not of how often teachers refuse.

### S5. How blind readers convert inaccessible documents today
- URL: https://reddit.com/r/Blind/comments/1wml1ns/converting_inaccessible_documents_to_readable/
- Date: 2026-09-21/22. r/Blind.
- Verbatim (Leading_One_2639): "I use Chat GPT for this, it does a fantastic job. My command line is
  usually 'Extract all of the text from this document so my screen reader can read it. Do not
  summarize'."
- Verbatim (Agreeable-Tax2013): "for regular school reading, i'd keep the original scan and make a
  separate text layer or html copy. ai/ocr can scramble columns, headings, tables, and footnotes, so
  spot-check several pages with your screen reader against the image."
- Verbatim (BlindBard21): "Hi, I would highly recommend roboBraille.org. You can convert inaccessible
  files into accessible reading formats. It's especially helpful for PDF's."
- What it establishes: conversion is already solved in several ad-hoc ways; the unsolved step is
  knowing whether the converted copy reads correctly. Readers already spot-check by opening the result
  in their screen reader and comparing with the image.
- Limit: a self-selected thread of technically confident users; the ChatGPT users may be over-trusting
  the output.

### S6. A teacher with a low-vision student, no devices and no support
- URL: https://reddit.com/r/Blind/comments/1w59015/teaching_a_visually_impaired_student/
- Date: 2026-09-03. r/Blind, 26 comments.
- Who: a Spanish teacher whose new student has low vision, no braille yet, one shared family phone and
  no computer; accommodations paperwork takes months.
- Verbatim (teacher): "I'll print everything in large handouts ... unfortunately we have 0 devices at
  our school, so everything I put in place will be out of my pocket."
- Verbatim (blind reply, retrolental_morose): "In the UK at least, the only adaptation I wanted my
  Spanish teacher to make was not printing out my worksheets but emailing them to me instead."
- What it establishes: the teacher improvises alone and pays for it; a blind adult says the single
  useful change was digital delivery. A tool that needs a laptop cannot serve every student, so a
  phone-sized, printable path matters.
- Limit: one classroom; the student's exact vision and devices are described by the teacher, not the
  student.

### S7. No workbook: a teacher's aide hand-scribes worksheets in braille
- URL: https://reddit.com/r/Blind/comments/1i7jy07/algebra_1_workbook_in_braille_and_regular_text/
- Date: 2025-01-22. r/Blind.
- Verbatim: "I need resources to teach a student with complete vision loss. We have a calculator but
  other than that his one to one is going to hand scribe my worksheets in braille. This seems silly,
  there has to be a workbook available that I can use for the entire classroom."
- What it establishes: when the format conversion is not available, a human re-types every worksheet;
  that is the cost of the status quo.
- Limit: one teacher, one subject; this is the high-cost end of the range.

### S8. The design question: how should a blank be announced?
- URL: https://reddit.com/r/Blind/comments/18ld88v/voiceover_users_how_do_you_like_to_hear_blanks_in/
- Date: 2023-12-18. r/Blind.
- The post body was removed by moderators; only the title survives: "VoiceOver users, how do you like
  to hear blanks in text, like a quiz app?"
- What it establishes: the announcement of a blank is a real design question that blind readers have
  opinions about. It does not establish an answer; S1 gives the practical answer (one marker, not a
  run of underscores).
- Limit: title only, no body or replies.

### S9. A higher-education staff member asks what material creators miss
- URL: https://reddit.com/r/Blind/comments/1q4sn6e/screen_readers_and_higher_ed_learning/
- Date: 2026-01-05. r/Blind.
- Verbatim: "Any insight you can provide regarding using screenreaders within courseware, to follow a
  slide deck, or complete a worksheet would be so helpful ... What are those who create school
  materials totally missing when they think they are making something accessible for the visually
  impaired?"
- What it establishes: the people who produce course materials know they are missing something and
  have no cheap way to find out what. Confirms the audience beyond one teacher.
- Limit: one question, one reply; it is a request for information, not a described incident.

## What people do today (observed workarounds)

| Workaround | Where it appears | What it costs |
| --- | --- | --- |
| Photocopy the handout onto A3 paper | S2, S3 | pages do not fit binders/desks; text is often only slightly larger; student not consulted |
| Rebuild the worksheet by hand in Word or plain text | S1, S7 | hours per handout; comments and tables are lost; a non-technical colleague cannot keep it up |
| Keep the text in one window and the choices in another, ALT+TAB | S1 | workable for an expert, impractical for a beginner; extra time on every question |
| Email the file instead of printing it | S6, S2 | only works if the file itself is readable; a PDF with columns still fails |
| Paste into ChatGPT/Gemini and ask for "all the text, do not summarize" | S5 | columns, headings, tables and footnotes can be scrambled; needs a page-by-page spot check |
| RoboBraille or a similar conversion service | S5 | another copy to verify; not tied to the student's own handout |
| Friend or parent reads it aloud | S4, S1 | dependence, not available in college or exams |
| Ask the teacher again | S4, S6 | requests are experienced as unfair or forgotten; the student has to keep asking |

## Alternatives inspected (for the prior-art comparison)

| Alternative | What it does | What it does not do |
| --- | --- | --- |
| NVDA Speech Viewer (https://www.nvaccess.org/) | shows the speech NVDA is producing while it reads a document | Windows + NVDA install, aimed at screen-reader users/testers, no diagnosis of the document, no fix, no shareable result |
| VoiceOver caption panel (Apple) | shows what VoiceOver speaks | Apple devices only, must enable VoiceOver, no plain-language issues, no export |
| Fangs (https://github.com/peterk/fangs) | renders a text version of a web page similar to a screen reader | Firefox extension, developer-oriented, web pages only, no fixes |
| Auralize (https://github.com/julsandstrom/auralize) | screen-reader preview for HTML/JSX with roles, names, focus order | developer tool, HTML/JSX only, no plain-language teacher/student workflow, no document import |
| Screen Reader Preview (https://github.com/the-andruid/screen-reader-preview) | paste text, hear it, flags ASCII tables/maps/borders | text games/MUDs, no structure model, no fix, no export |
| WAVE (https://wave.webaim.org/) | visual overlay of web accessibility errors | web pages/URLs, technical WCAG language, no speech, no document import |
| axe DevTools (https://www.deque.com/axe/devtools/) | automated WCAG checks in the browser | developer extension, no speech preview, no fix for documents |
| Google Docs / Word accessibility checker | flags missing alt text, headings, tables | native documents only, no reading-order speech, no handout import |
| RoboBraille (https://robobraille.org/) | converts documents to braille/audio/e-text | conversion only; the student still has to check the result |
| ChatGPT / Gemini extraction | pulls text out of a PDF on request | unverified; can scramble columns/tables (S5); no structure preview |
| "unscanned" (https://github.com/Bowen1314/unscanned) | turns a typed worksheet into an offline practice file | answerable practice file, not a preview of the student's own handout; no teacher note |
| "answerable" (https://github.com/antonmareo10/answerable) | scanned worksheet -> screen-reader form | OCR/form conversion; different job from checking a received handout |
| "large-print-converter" (https://github.com/andrew-myers-collab/large-print-converter) | Markdown/text -> large-print HTML with contrast checks | type size only; does not model reading order, choices, blanks or the teacher request |

## What this changes

1. The problem is not "there is no accessible copy". Several converters exist, and teachers already
   email files. The gap is that nobody can tell, before class, whether the copy the student received
   will read correctly, and the student is the one who finds out too late.
2. A useful tool has to work from the file the student actually has (PDF, Word, pasted text), not
   from a form the teacher would have to author.
3. The output has to be two things: something the student can use tonight, and a specific, low-cost
   request the teacher can act on for the next handout.
4. Large print alone is not the answer (S2); the student wants the text in a format they can control.
   A print stylesheet can be one output, but it is not the product.

## Searches run

- PullPush/Reddit: r/Blind queries for large print, worksheet, textbook, handout, quiz, exam, Google
  Forms, formatting, teacher handout, screen reader comments, accessible worksheet; r/Teachers for
  blind student, visually impaired, screen reader; r/specialed for large print, screen reader.
- GitHub (via `gh search repos`): large print converter, accessible worksheet, worksheet screen
  reader, large print worksheet, screen reader preview, screen reader simulator, hear your document,
  accessible document preview, screen reader emulator, accessibility education, screen reader
  students, low vision students, blind students.
- Devpost (`scripts/devpost_search.py`): accessible worksheet, large print converter, screen reader
  document, screen reader, hear document, accessibility checker.
- Direct pages: GOV.UK accessible documents guidance; W3C WCAG 2.2 Understanding 1.3.1; APH large
  print page (not usable, JS-only); NVDA documentation (fetch failed; not cited).

## Unresolved / next evidence to collect

- Whether students would trust a preview over their own screen reader. S5 says readers already
  spot-check manually, which is a hypothesis in favour, not proof.
- How often handouts arrive as image-only PDFs. Not measured; the product should say what it supports.
- Whether the teacher note changes teacher behaviour. Not measured; the slice can test whether
  teachers understand and act on one note.

## Round 2 Sources

Round 2 question: where does a neurodivergent or disabled reader lose *understanding* in ordinary
digital text, and which of those barriers has a deterministic fix that existing free tools verifiably
lack? The Round 1 log above is kept unchanged.

Method: public first-hand accounts from neurodiversity and accessibility communities, plus the W3C
guidance that defines the need, plus inspection of the actual free tools. Reddit's own JSON endpoints
return 403 on this machine and PullPush now answers "This website does not provide free scraping
resources for agents", so Round 2 used the Arctic Shift archive API (`arctic-shift.photon-reddit.com`,
public posts and comments, same permalinks). GitHub, Hacker News (Algolia), Devpost and the vendors'
own pages were used for prior art. Quotes are verbatim (spelling kept). Each entry states only what
the source can carry. Arctic Shift began returning HTTP 422 rate-limit errors on repeated queries;
r/deaf and r/neurodiversity idiom queries were attempted and are not cited because no result came
back, so this round does not claim deaf evidence.

### R1. "I'm autistic, I take idioms literally sometimes." (core source)
- URL: https://reddit.com/r/autism/comments/1o07f4z/im_autistic_i_take_idioms_literally_sometimes/
- Date: 2025-10-07. r/autism, 13 points, 32 comments at read time.
- Who: an autistic adult reading everyday English (film dialogue, sayings, work/social phrases).
- Verbatim (post): "I just realized that in movies when people say a product 'fell off the truck in XYZ
  place' they didn't mean that they conveniently were able to loot spare items that weren't properly
  secured! No... They mean they intentionally stole it! There might not even be a truck involved at
  all!"
- Verbatim (post): "I realize the point of these sayings is to apply additional implied meanings beyond
  the words, but that's exactly what I struggle with."
- Verbatim (reply, JelloJelloFrincadell): "English hides whole stories inside short phrases and it can
  feel like a trap. What helps me is a quick check question like 'literal or figurative?' or 'can you
  say that in plain words?' and most people explain without fuss. I also keep a small note of idioms
  with a simple example so the meaning sticks."
- Verbatim (reply, SubstantialSyrup5552): "I struggle with 'wears their heart on their sleeve.' I know
  it means to be open emotionally, but I'll be damned if I don't look to see if they have their heart
  pinned to their sleeve every time."
- Verbatim (reply, Crackleclang): "I used to get so confused when people would comment on my clumsiness
  and lack of coordination by saying I was 'all thumbs' or 'had two left feet'. Um. No? I have the
  normal amount of thumbs, and I definitely have only one left and one right foot!"
- Verbatim (reply, BirdSimilar10): "I understand that 'kill two birds with one stone' is an idiom. But I
  can't help but think of all the practical implications of this barbaric act."
- Verbatim (reply, OrchidFlame36): "At first I thought it was literal. But then, after time my parents
  explained it to me when I said 'why don't we just go get the items that fall off the trucks
  ourselves?'"
- What it establishes: the same user hits multiple figures of speech in ordinary text; the failure is
  *not noticing* that a phrase is figurative, not a missing dictionary; the manual workaround is a
  human explanation ("most people explain without fuss") plus a handwritten note; the literal image
  can persist even after the meaning is known, so the tool must show both readings rather than scold.
- Limit: one subreddit thread; self-selected and often humorous, so the emotional cost may be
  understated; no prevalence measure; several replies are jokes, not incidents.

### R2. "Never-ending idioms from neurotypicals"
- URL: https://reddit.com/r/autism/comments/1nsmdir/neverending_idioms_from_neurotypicals/
- Date: 2025-09-28. r/autism, 4 points, 6 comments.
- Verbatim (post): "I keep getting flabbergasted at how neurotypical people seem to know an endless
  list of idioms in addition to an intuitive understanding of each. I've tried gathering a somewhat
  comprehensive list and actively learning them, but I constantly hear a new one (whether on TV or in
  person) and I don't understand how people just know so many idioms."
- Verbatim (reply, Temporary-Life9986): "I've learned to avoid the use of idioms, especially in a
  professional context. The tend to be cultural, regional, or generational, and they just make it more
  difficult for anyone to understand if they aren't familiar with the idiom, autistic or not."
- Verbatim (reply, Overall_Future1087): "So...This is a human thing, not a neurotypical thing."
- What it establishes: the workaround is a self-made list; idioms arrive unannounced, so a fixed list
  the reader studies in advance does not cover the next message.
- Limit: the thread itself disputes that this is autism-specific. Treat the pain as real for the
  people describing it, not as a universal autistic trait, and do not promise that a tool removes the
  literal image.

### R3. WCAG 2.2 success criterion 3.1.3 Unusual Words (the standard that names the need)
- URL: https://www.w3.org/WAI/WCAG22/Understanding/unusual-words.html
- Date: WCAG 2.2 Understanding document, read 2026-12-07.
- Verbatim: "A mechanism is available for identifying specific definitions of words or phrases used in
  an unusual or restricted way, including idioms and jargon."
- Verbatim (Intent): "Certain disabilities make it difficult to understand non-literal word usage and
  specialized words or usage. Certain disabilities make it difficult to understand figurative language
  or specialized usage. Providing mechanisms that help clarify these situations is vital for these
  audiences."
- What it establishes: idioms are explicitly inside a published accessibility success criterion. The
  criterion is Level AAA and its examples and techniques are author-side (glossary, `dfn`, description
  lists), so it names the mechanism most messages never provide; it does not by itself endorse a
  reader-side tool. This is a standard, not a user report; it supports the framing, not the demand.

### R4. W3C COGA "Making Content Usable", 4.4.4 Use Literal Language
- URL: https://www.w3.org/TR/coga-usable/
- Date: W3C Working Group Note, read 2026-12-07.
- Verbatim (user need): "I need to understand the meaning of the text. I do not want unexplained,
  implied or ambiguous information because I may misunderstand jokes and metaphors."
- Verbatim (how it helps): "Many people do not understand non-literal content. For example, an autistic
  person may not understand jokes and similes... However, this confuses the user who now cannot do her
  job as needed. You can explain any non-literal language by: adding a simple language term in brackets
  next to any non-literal text such as metaphors and similes, providing a pop up definition, or using
  supported markup."
- Verbatim (persona scenario): "Figures of speech where someone has written something that is not
  literal make her wish that the writer would use easy to understand language as it is hard to
  understand concepts such as, 'the wheels of justice turn slowly'."
- Verbatim (4.4.12 Explain Implied Content): "Provide definitions or explanations for implied or
  ambiguous information such: body gestures, emotions, jokes, sarcasm, metaphors and simile, and facial
  expressions. These definitions and explanations should be provided in text close to the implied
  content or in the markup."
- What it establishes: a pop-up definition beside the non-literal text is an endorsed remediation, and
  the consequence named is being unable to do the task, not mere confusion. 4.4.12 is the closer hook
  for a reader-side pop-up because it asks for the explanation *close to the implied content*. It also
  confirms the fix is normally the *author's* job, which is why a reader-side mechanism complements it.

### R5. Read-along TTS: "not lose me halfway down the page" (direction checked, not advanced)
- URL: https://reddit.com/r/Dyslexia/comments/1xv4kqn/free_tts_for_dyslexia_i_mostly_just_need_it_to/
- Date: 2026-11-13. r/Dyslexia, 14 points, 8 comments.
- Verbatim (post): "my actual issue is ill listen for a minute, my eyes wander off, i look back at the
  screen and suddenly i have zero clue where on the page the voice is... thats why the read-along
  highlighting in speechify ended up mattering way more to me than all the fancy voice options."
- Verbatim (reply, saltyribs81): "1. Word-level highlight that follows the audio. Line-level isn't
  enough - that's what loses you. 2. It remembers where you stopped... 3. Speed up to at least 1.5x...
  4. Keyboard control: space to pause, arrow back a sentence. 5. No login, and no file limit on the
  basics. Voice quality is the distraction... The highlight is what keeps you in the page."
- Why it did not advance: the user has already found the feature in Speechify's free tier (the post
  lists its limits), FreeReader sells exactly this (free tier, one hour a day, Google sign-in for new
  audio) and Microsoft Edge Read Aloud is free and built in. A new build would compete head-on with
  installed, funded tools on the same occasion. Kept as evidence, not as a candidate.

### R6. ADHD: "Guys reading is so hard" (direction checked, not advanced)
- URL: https://reddit.com/r/ADHD/comments/1y60kph/guys_reading_is_so_hard/
- Date: 2026-11-26. r/ADHD, 58 points, 43 comments.
- Verbatim (post): "I can read a full page, look up from the book, and genuinely not remember anything
  I just read... My eyes also have a hard time not wondering off too."
- Verbatim (reply, BobcatMore8676): "a full page is a lot to hold before checking in, what about
  stopping at the end of every paragraph and writing like 3 words in the margin about it, if you can't
  find the 3 words you know right there to go back instead of a page later".
- Verbatim (reply, Fong-Car): "finger or pen under the line you're reading... one paragraph at a time,
  then say the point out loud in your own words. if you can't say it, you didn't read it".
- Why it did not advance: the observed workarounds are physical and already effective (card, finger,
  paragraph pause); a browser version overlaps free reader modes and read-aloud, and Devpost already
  has entries doing chunked focus reading with AI checkpoints (BridgeLearn,
  https://devpost.com/software/bridgelearn-t2sxd3; SavePoint,
  https://devpost.com/software/savepoint-5fxwyo). Kept as a rejected direction with evidence.

### R7. A blind student's exam table broke their screen reader (direction checked, not advanced)
- URL: https://reddit.com/r/Blind/comments/1pjpkfr/incorrectly_formatted_table_on_word_made_me_mess/
- Date: 2025-12-11. r/Blind, 13 points, 7 comments.
- Verbatim (post): "part of the final exam had a table where column one was where you input the correct
  answer, column two contained descriptions of events, and the third column was a list of countries to
  match... I did not get that memo and did not even imagine that would happen."
- Why it did not advance: this is the same document-structure job as Round 1's Preflight (repair the
  structure of a received file), and the durable fix is the exam author's, not the student's. It
  overlaps the strongest Round 1 lead instead of opening a new direction.

### R8. Autism and vague cooking instructions (direction checked, not advanced)
- URL: https://reddit.com/r/autism/comments/1q6e5i2/looking_to_see_if_there_is_demand_for_a_cooking/
- Date: 2026-01-07. r/autism, 12 points, 37 comments.
- Verbatim (post): "my brother and sister both have autism and struggle with cooking, partly because
  they have to interpret vauge and/or subjective instructions such as: dice onions. cook them on medium
  heat until translucent."
- Why it did not advance: the thread's strongest replies say the useful product is technique teaching
  and recipe literacy, not a rewrite; the existing answer is content (Accessible Chef,
  https://accessiblechef.com/) and an AI chat already rewrites a recipe on request. A build would be a
  content project or an AI wrapper, and the demand was mixed.

### R9. Dyslexia: two-column pages (direction checked, not advanced)
- URL: https://reddit.com/r/Dyslexia/comments/1w1ktsp/any_suggestions_on_an_app_that_help_turn_2/
- Date: 2026-08-29. r/Dyslexia, 3 points, 8 comments.
- Verbatim (post): "most of them are 2 columns on one page. I have a hard time focusing on one column
  and not wondering over to the other. I looked online for applications that would help me... to no
  avail."
- Why it did not advance: the honest build is a PDF layout converter (geometry, images, scans), which
  is the crowded document-conversion category Round 1 already rejected (Unflatten, K2pdfopt, reader
  modes), and the source file is a copyrighted textbook. High build risk, low originality.

### R10. "Your website gave me a cognitive tax bill" (direction checked, not advanced)
- URL: https://reddit.com/r/accessibility/comments/1unhido/your_website_gave_me_a_cognitive_tax_bill_and_i/
- Date: 2026-07-04. r/accessibility, 2 points, 2 comments.
- Verbatim (post): "I had to fight a cookie banner, a newsletter popup, an autoplaying video, a chat
  bubble waving at me, and a menu that reorganizes itself on every page. By the time I found the actual
  button, I forgot why I came."
- Why it did not advance: removing overlays from arbitrary live sites needs the user to install an
  extension (cross-origin limits), and free reader modes and content blockers already do most of it.
  A pasted-text version loses the page, which is where the problem is.

### R11. Recipe "lanes": already built by the person who needed it (demand signal, not a candidate)
- URL: https://reddit.com/r/neurodiversity/comments/1rud5ue/i_struggled_to_read_recipes_so_i_made_a_tool/
- Date: 2026-03-15. r/neurodiversity, 1,145 points, 108 comments.
- Verbatim (post): "It takes a recipe (or recipe request and an AI will do it's best) and turns it into
  an editable infographic graph thing, I call them recipe lanes."
- Verbatim (reply, lunakiss_): "Waittt this is so good and its understood immediately".
- Why it did not advance: the exact product already exists and is public, and its own author says it
  depends on an LLM to structure the text. It is good evidence that a deterministic, immediately
  legible restructure of everyday text has an audience; it is not an opening.

### R12. Low vision "Slow reading" (searched, no new mechanism)
- URL: https://reddit.com/r/LowVision/comments/1c7868n/slow_reading/
- Date: 2024-04-18. r/LowVision, 3 points, 3 comments.
- Verbatim (post): "Even with magnification, I have always been a very slow reader due to my low
  vision. It generally takes me around 7 minutes to read a standard print page."
- Why it did not advance: the thread is about reading speed under magnification; the fixes are
  magnification and text-to-speech, both built in. It adds no mechanism that R5 does not already cover.

### R13. Autistic adults already hand messages to a text-in tool to read meaning
- URL: https://reddit.com/r/autism/comments/1vn1jvf/does_anyone_here_use_chatgpt_to_help_understand/
- Date: 2026-08-13. r/autism, score 0; the post was filtered by AutoModerator ("Research - Need
  Participants") and its three comments are the bot, the author answering their own post, and one
  "are you fr". Treat this as one person's report, not a population habit.
- Verbatim (post): "ive found myself using chatgpt quite a lot to prepare for conversations, interpret what
  someone might mean, figure out what i might be missing and sometimes debrief afterwards."
- Verbatim (post): "one of the obvious problems is that chatgpt already does a lot of it. it can also be
  way too agreeable and sometimes reinforce your interpretation rather than actually challenge it."
- Better-shaped self-reports found in the independent review:
  https://reddit.com/r/autism/comments/1x29y1c/ (2026-10-10, "KI to handle implicit meanings at
  workspace": "i started to discripe situations with relevant informations and the vibe of their voice to
  KI like google bot or chatgpt to check these Situations and and get clues about what they actually
  wanted to comunicate") and https://reddit.com/r/autism/comments/1xpc1pb/ (2026-11-06, "chatgpt is
  telling me that she wants me to stop messaging her", where the reply thread treats the AI reading as
  confidently wrong). Adjacent: https://reddit.com/r/autism/comments/1y93a6w/ (2026-11-30) on using it to
  rewrite your own emails "in a way that is not open to misinterpretation".
- What it establishes: at least three autistic adults describe handing messages or situations to a
  text-in tool to interpret implied meaning, and one names the incumbent's weakness (too agreeable,
  reinforces the first reading). It shows the behavior and the gap; it does not show a preference for
  this tool, and it is not prevalence.
- Limit: three self-selected posts, no tool use observed, no idiom-specific case in these three; R1 and
  R2 carry the idiom-specific evidence.

### R14. Peer-reviewed review: a studied idiom list does not transfer
- URL: https://doi.org/10.3390/bs15111556 (Behav Sci 2025, 15(11), 1556; PMID 41301358; PMCID
  PMC12649625)
- Date: 2025. Scoping review of seven intervention studies of figurative language in autism (five
  metaphor, one idiom, one sarcasm), participants aged 5-18.
- Verbatim (abstract, verified on the publisher page and the Europe PMC record): "by contrast, the idiom
  program yielded item-specific learning with minimal near-term transfer"; "Reported variability across
  individuals was substantial".
- What it establishes: learning a fixed list of idioms does not carry to the next idiom, which is the
  rationale for help in the text where the phrase appears. It also forbids a universal claim: the
  variability is substantial, so the product must never say "autistic people cannot understand idioms".
  It cuts against a learning claim for a phrase book: a kept list is a memory/export aid, not proof of
  transfer.
- Limit: small intervention studies in children/adolescents, not a tool evaluation; it supports the
  rationale, not the demand or the willingness to use a browser tool.

## Round 2 alternatives inspected (idiom and non-literal text)

| Alternative | What it does | What it does not do |
| --- | --- | --- |
| Cambridge Dictionary (https://dictionary.cambridge.org/dictionary/english/idiom) | defines idioms on request, in a dictionary page | you must already suspect the phrase and leave the text to look it up; no detection in the message |
| Wiktionary Category:English idioms (https://en.wiktionary.org/wiki/Category:English_idioms) | a large, freely licensed list with definitions | browse/search only; no in-text mechanism, no personal list |
| EnglishCue idioms dataset (https://www.englishcue.app/idioms, JSON in https://github.com/agnremote-code/english-teaching-datasets, CC BY 4.0) | 255 idioms with plain meaning, example, register, topic, similar phrases | a dataset, not a reader; no detection, no literal/figurative comparison |
| fraze finder (https://github.com/monolithpl/fraze-finder, live at https://monolithpl.github.io/fraze-finder/, MIT, last push 2017) | client-side, offline highlighting and listing of collocations, chunks, idioms and phrasal verbs, built for ESL lexical awareness | no meanings, no literal reading, no personal phrase book, no accessibility framing, no inflected-form help for the reader |
| idioms-highlighter (https://github.com/usbcisthebest/idioms-highlighter) | toy page that highlights idioms from a 224-item list while you type | no meanings, no examples, no reading view, no list management |
| Constella (https://devpost.com/software/constella-oim89h) | pastes a message, highlights phrases "people often read differently" ("soon", "make it better"), suggests a friendly question; employee and manager compare understandings | never gives the meaning ("it never guesses anyone's feelings"), needs the other person to answer, targets vague deadlines not figures of speech |
| Microsoft Immersive Reader (https://learn.microsoft.com/en-us/azure/ai-services/immersive-reader/overview) | isolate content, read aloud, syllables, parts of speech, picture dictionary, translate | no idiom or non-literal detection; feature list reviewed, nothing flags figurative phrases |
| Rewordify (https://rewordify.com/, limits at https://rewordify.com/helpwhatcannotdo.php) | zero-install, no-account page that pastes text or a URL and glosses difficult words, with display modes and a saved learning list | tested live on a paragraph with four idioms: all four untouched, and "stolen goods" mis-glossed; its own page says it "cannot ... Understand literary devices like metaphor, irony, and symbolism" and cannot help when every word is simple and high-frequency |
| Word Discoverer (https://chromewebstore.google.com/detail/word-discoverer-maintaine/kkeljpjfnngnjmjmdkjojndelnhlnkmo, source https://github.com/GOODBOY008/word-discoverer) | Chrome extension that highlights rare English dictionary words and idioms on web pages, with a saved word list | installed ESL extension; highlights idioms but pairs them with a dictionary entry for the phrase, not a literal/intended comparison; no autism/accessibility framing |
| ClariWord AI (https://chromewebstore.google.com/detail/clariword-ai/pmdgjllfflbjigjidjphniedgephfjei) | Chrome extension that highlights idioms on web pages and PDFs, gives AI explanations, and exports to Anki/Notion | installed ESL extension; sends the selected text to an AI service; no literal reading beside the intended one; no zero-install path |
| Between (https://github.com/wuisabel-gif/between, live https://wuisabel-gif.github.io/between/, MIT, 2026) | zero-install local-heuristic page for autistic users: "WHAT THE WORDS SAY — Literal meaning" beside "BEYOND THE WORDS — Possible implied meanings" for one selected message, with confidence and a "possibilities, not verdicts" label | one selected message at a time, no idiom detection in running text, no phrase book, no dictionary meanings; a demo heuristic, not a language model |
| Cuevera (https://chromewebstore.google.com/detail/cuevera-adhd-autism-neuro/pphpjnbekpkpfhbnhofpjkldoganikhn) | installed Chrome extension for neurodivergent adults: "understand subtext", including idioms and sarcasm, for pasted text | installed, AI-based, 10 checks a day free, no literal/intended pair, no offline path |
| CogniRead (https://chromewebstore.google.com/detail/cogniread-adaptive-readin/jkjnhegpdklbecnnmnihpaicohmbmnkh) | installed Chrome extension that adapts web content for ADHD/dyslexia/autism, with a "Literal Language Mode" | installed, AI, broad page adaptation; no zero-install detection-and-definition pair |
| QuickDef (https://chromewebstore.google.com/detail/quickdef-%E2%80%93-ai-dictionary/ioepkncpchchdiookgpkckafhfjcehke) | installed Chrome extension that defines a selected word or phrase with AI, including in PDFs | selection-based, so the reader must already suspect the phrase; AI; installed |
| "Literally: The Daily Idiom Game" (https://devpost.com/software/literally-the-daily-idiom-game) | a daily game built on word-for-word idiom translation versus the real meaning | a game, not a reading occasion; shows the literal/intended pair is legible at a glance |
| ChatGPT / Gemini | can explain a phrase you paste | no detection (you must know what to ask), the text leaves the device, the answer is unverifiable and not kept as a reading list; R13 shows the population already uses it and finds it "way too agreeable" |
| WCAG 3.1.3 and COGA 4.4.4 (standards) | require/endorse a definition mechanism beside unusual phrases | most real messages ship without one; the standards do not provide the reader-side tool |

## What this changes for round 2

1. The barrier is not "the definition is missing"; dictionaries are free and complete. The barrier is
   that a figure of speech is invisible until it misleads, so the reader does not know what to look up.
   The workarounds that actually work today are asking a person (R1) and handing the message to a
   general AI to interpret what was meant (R13, three self-reports); the AI can be too agreeable to be a
   check, and the person has to be present.
2. A reader-side mechanism that *detects* the phrase in the text, shows the intended meaning next to a
   literal reading, and keeps the phrase is the missing piece; WCAG 3.1.3 and COGA 4.4.4/4.4.12 name
   exactly this mechanism (R3, R4), and none of the free tools inspected in this round ships it in a
   zero-install, no-account, no-AI form (table above).
3. Prior art exists for the *highlighting* half (fraze finder, idioms-highlighter, Word Discoverer,
   ClariWord AI, CogniRead, Constella) and for the *definition* half (Cambridge, Wiktionary, Immersive
   Reader, Rewordify, QuickDef, Cuevera), and Between already shows a literal/implied pair zero-install
   for one message. The honest opening is narrower than the first dossier said: automatic idiom
   detection in running text plus both readings plus a private phrase book in a zero-install,
   no-account, no-AI page. Rewordify is the closest zero-install competitor and it states its own limit
   on metaphor; Between is the closest zero-install prior art and it does not detect.
4. The reading-speed, focus, document-structure, cooking and page-clutter directions all lead back to
   crowded or Round 1 territory (R5-R12); the idiom lens is the direction this round can defend.

## Round 2 searches run

- Arctic Shift / Reddit: r/autism (idioms, literal, metaphor, chatgpt), r/Dyslexia (lose, font, app,
  columns), r/ADHD (reading, instructions, time, extension), r/autism (sensory, website, instructions),
  r/accessibility (ADHD, cognitive), r/neurodiversity (tool, idiom), r/Blind (table), r/LowVision
  (reading). r/deaf and r/hardofhearing caption queries returned 422 rate-limit errors and are not
  cited.
- Hacker News (Algolia): dyslexia, ADHD tool, reduced motion, screen reader document, idioms,
  figurative language; no first-hand incident that beats R1.
- GitHub API: idiom highlighter, figurative language browser extension, idiom detection, literal
  language autism, idioms dataset json, english idioms json meaning, idiom dictionary json, reading
  focus ADHD, chunked reading app, math to speech accessibility; repositories inspected in the table
  above.
- Chrome Web Store (search page and detail pages, via curl and a real browser): "idiom highlighter"
  surfaced Word Discoverer and ClariWord AI; further queries surfaced Cuevera, CogniRead and QuickDef.
  The store's search page is JavaScript-rendered, so "no extension does this" cannot be claimed, only
  that the ones opened do not.
- Devpost (`scripts/devpost_search.py`): "reading focus paragraph ADHD", "ADHD reading focus",
  "dyslexia reading", "reading companion ADHD", "study reading focus", "idiom figurative language",
  "literal meaning phrases", "autism communication language", "neurodivergent communication"; the
  closest entries are BridgeLearn, SavePoint, Constella, Pudding, BacaJelas, EMpath, NeuroProxy,
  Jargonaut and "Literally: The Daily Idiom Game".
- Literature: Europe PMC/PubMed lookup for the 2025 scoping review (DOI 10.3390/bs15111556); the
  abstract was read on the MDPI page and the Europe PMC core record (PMC12649625).
- Direct pages: WCAG 2.2 Understanding 3.1.3; W3C COGA 4.4.4 and 4.4.12; Microsoft Immersive Reader
  overview; Microsoft Edge Read Aloud; FreeReader pricing; Speechify pricing; Goblin Tools; Cambridge
  Dictionary; Wiktionary idioms category; EnglishCue datasets; Rewordify and its "cannot do" page;
  Between's repository and live demo.

## Round 2 unresolved

- Whether literal-minded readers would choose this over the general AI chat they already paste into
  (R13). Three self-reports show the behavior and the incumbent's weakness (too agreeable, reinforces
  the first interpretation), but none shows a preference for this tool. The real fix is a browser
  extension that reads the page; a paste box still requires the reader to suspect something is off.
- How noisy the detection is on ordinary text. A phrase list produces false positives ("break the ice"
  in a hockey report). The slice must show the literal reading and let the user dismiss a phrase, and
  must not pretend to know whether a given use was literal.
- The size and quality of the bundled list: 255 idioms plus 327 phrasal verbs plus a curated set is a
  starting point, not coverage. Four of the phrases named in the demo ("drop the ball", "fell off the
  truck", "wear your heart on your sleeve", "all thumbs") are not in the CC BY 4.0 dataset and have to
  be written by hand, with attribution for the rest. The dataset has no literal-reading field, so the
  "what the words say" half is authoring work, not data.
- Whether the literal/figurative pair is more useful to an autistic reader than a plain definition
  alone. R1 says the literal image persists, and R14 says a studied list does not transfer, which
  suggests the pair; that is a hypothesis to test. The preference over ChatGPT, a person or the reader's
  own note is the specific unobserved thing.

## Round 3 Sources

Round 3 asked one narrower question: is there a first-hand neurodivergent experience whose core value is a **live, interactive, browser-native mechanism** that a text chatbot cannot perform on that occasion, with a ten-second try-it moment and no paid runtime API? Reddit's archive APIs were unavailable this round (Arctic Shift returned `Timeout. Maybe slow down a bit` on every query; PullPush returned `Rate limit exceeded`; `www.reddit.com`, `old.reddit.com`, `api.reddit.com` and the RSS search returned a network-policy block; Redlib mirrors returned Cloudflare/502). The round therefore used public Mastodon statuses (API `api/v1/statuses` and federated tag timelines), Hacker News Algolia, GitHub's API through the authenticated `gh` CLI, the public Wrong Planet Discourse search, the iTunes Search API, and the W3C WAI/COGA pages. No Reddit claim is made in Round 3.

### T1. Autistic adult: lunch time and losing two hours
- URL: https://autistics.life/@eazy/117627969525674467
- Date: 2026-11-16. Mastodon, autistics.life.
- Who: a self-identified autistic adult describing their own lunch routine.
- Verbatim: "#timeblindness : I typically go to lunch between 11am and noon and if forced not to go until after then, get very dysregulated. Exceptionally rare that I can get into the kind of flow where I'd not notice before 1pm. Too many interruptions on my time. Anyway, my wife sent a text at 1:17pm asking if I could do an errand for her on my lunch break. I didn't even see it until almost 2 hours later. I'd gone to lunch at 11:33am."
- What it establishes: a first-hand account of losing track of a transition (lunch) and of time passing, with a real consequence (missing a message for almost two hours). The person names both the routine boundary and the dysregulation when the boundary moves.
- Limit: one person, one day; not prevalence. It does not show that a visual tool would help.

### T2. AuDHD adult: 100 minutes disappear in small tasks (illustrative, not load-bearing)
- URL: https://beige.party/@Soldusty/117582556743856127
- Date: 2026-11-08. Mastodon, beige.party.
- Who: a self-identified AuDHD adult posting a short account tagged #MicroFiction.
- Verbatim: "How has it taken an hour & 40 minutes to get some nibbles, make a pot of tea, go to the WC & bring down an extra blanket? ... another two & a half hours passed before a suitable film was settled on. But upon realising the time, the thought of watching it was abandoned in favour of preparing supper..."
- What it establishes: an illustrative account of time disappearing across small transitions and of the plan being abandoned once the person notices the clock. It is not counted as first-hand evidence because of the #MicroFiction tag; the independent review downgraded it and the claim survives on T1, T3, T4 and T5.
- Limit: one person; explicitly micro-fiction.

### T3. Autistic adult: transitions and decisions eat the day
- URL: https://lgbtqia.space/@diametrijenesis/115260984398187597
- Date: 2025-09-24. Mastodon, lgbtqia.space.
- Who: a self-identified autistic adult describing their own time-management difficulty.
- Verbatim: "My day can really get eaten up by time spent transitioning from one thing to another or trying to make decisions. It leaves me with a constant sense of being rushed and pressed for time. Trying to take note about where time goes exactly. Certain things eat up a lot more time than I realize and then, alternately, I will put off doing some very quick thing because I think it will take a much longer time."
- What it establishes: the specific job is the **transition** and the **estimate**, not a lack of a clock. The person already keeps notes; they still lose the boundary. This is the closest first-hand statement of the transition-runway problem.
- Limit: one person; no tool tested.

### T4. ADHD adult who built multi-offset countdown announcements
- URL: https://mastodon.social/@adhdhomelab/116173721069838521
- Date: 2026-03-05. Mastodon, mastodon.social.
- Who: a self-identified ADHD adult who built a Home Assistant automation for their own time blindness.
- Verbatim: "The problem wasn't planning. It was feeling time pass. 2:30 PM means nothing to my brain. '15 minutes until Project Sync' = actionable. So I built countdown announcements at: 1 hour, 30 minutes, 15 minutes, 5 minutes."
- What it establishes: (a) the person already uses a multi-offset countdown, so the **pattern** is proven useful to at least one time-blind adult; (b) the existing workaround needs Home Assistant, a hub and configuration, which is real friction; (c) the value is the sentence "15 minutes until X", not a number on a clock.
- Limit: one builder; the automation is installed/self-hosted and not a product. Use as prior art and as evidence of the offset pattern, not as proof of demand for this build.

### T5. ADHD adult: three or four hours vanish
- URL: https://news.ycombinator.com/item?id=49612866
- Date: 2026-09-08. Hacker News comment.
- Who: a self-identified person with ADHD describing their own experience.
- Verbatim: "People with ADHD have 'time blindness'; we don't process time the same way most people do. We often don't realize 3 or 4 hours have passed and there were other things we were supposed to do."
- What it establishes: a second independent first-hand account of lost hours and missed obligations.
- Limit: a short comment; no workaround described.

### T6. ADHD adult: the time-blindness struggle is real
- URL: https://news.ycombinator.com/item?id=49522545
- Date: 2026-09-01. Hacker News comment.
- Who: a self-identified person with ADHD.
- Verbatim: "the time blindness struggle is real. I still t[ake]..."
- What it establishes: corroboration only; the comment is truncated by the API preview and is not load-bearing.
- Limit: weak, one line.

### Prior art audited in Round 3 (what to absorb and what friction remains)

- **TimeSense Timer** — free, zero-install web timer explicitly built for time blindness. Repository: https://github.com/ThinkerDreamer/TimeSense-Timer (4 stars, updated 2026-10-08); live: https://thinkerdreamer.github.io/TimeSense-Timer/. The README says the author "struggle[s] with time blindness" and "looked for Android and web apps for visual timers and couldn't find any that were attractive and exactly what I was looking for". The live page is a countdown with Hours/Minutes/Seconds, Start/Pause/Resume/Reset. Absorb: zero-install, responsive, the explicit time-blindness framing. Remaining friction: it is a **countdown the user must set**; it does not know the next event, does not show a now/next transition, and does not warn before a switch unless the user has already estimated the duration. This is the exact gap the candidate targets; the candidate must not claim to be the first visual timer.
- **Tiimo** — free mobile app, paid web app. App Store: https://apps.apple.com/us/app/tiimo-to-do-list-planner/id1480220328; pricing/FAQ: https://www.tiimoapp.com/pricing. Tiimo's own FAQ says the free version is "on iOS and Android apps only - web app not included" and "The web app is one of the premium features". The app is a visual daily planner for neurodivergent users (Apple Design Award finalist, 4M+ downloads). Absorb: now/next visual timeline, calm neurodivergent-first language, "time agnosia" framing. Remaining friction: install and account; the web app is behind a trial/subscription; it is a full planner that asks the user to build a day, not a one-event transition watchdog.
- **Structured** — free mobile app with a visual timeline. App Store: https://apps.apple.com/us/app/structured-daily-planner-todo/id1499198946. Its description: "Map your tasks and calendar onto a visual timeline, block your time with intention" and "whether you have ADHD or just have a lot on your plate"; 1.5M active users. Absorb: a moving now-line and a visual day. Remaining friction: installed app; time-blocking requires estimating task durations, which is the part the T3 account says is unreliable; no zero-install web page.
- **Time Timer** — free app from the makers of the physical red disk; App Store: https://apps.apple.com/us/app/time-timer/id332520417. Its description: "Watch time disappear as the disk gets smaller". Absorb: the shrinking-disk metaphor, proven for decades. Remaining friction: one duration at a time; no next event; the user must set the timer.
- **ADHD Home Lab's Home Assistant automation** — the multi-offset countdown pattern in T4 (1h/30m/15m/5m). Absorb: the four offsets and the plain sentence ("15 minutes until Project Sync"). Remaining friction: requires Home Assistant, a hub and YAML/automation setup; not a zero-install page and not shareable with a judge in ten seconds.
- **Google Calendar** — free, zero-install, already on most phones. It shows events and sends notifications, but the default view is a list/grid of times, not a live spatial runway; it does not tell the user "the switch is now" as a single calm state. Use as the incumbent to beat on the *visual transition* mechanism, not on calendar storage.
- **Ahloom** — open-source iOS visual scheduling and AI support for autism caregivers. Repository: https://github.com/Jeetkarsh/Ahloom (7 stars, updated 2026-06-03). Caregiver-facing, iOS, AI ("Noor"), sensory-budget tracking. Not the same user (the autistic adult themself) and not zero-install web; useful as evidence that calm visual scheduling is a real need, not as a direct competitor.
- **Visual Schedule Builder Export** — a Chrome extension that exports a schedule to Google Calendar. Repository: https://github.com/Tsounguinzo/visual-schedule-builder-export (5 stars, updated 2025-08-02). Installed extension, requires a Google API key/client ID and a signed-in Chrome profile; class-schedule use, not a real-time transition runway.

### Standards framing (not a demand)

- W3C WCAG 2.2 SC 2.2.1 Timing Adjustable (Level A): https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html — "Users have adequate time to complete tasks"; the Understanding page is about giving users control over time limits. This is author-side framing for the product's own controls, not evidence that a transition tool is required.
- W3C COGA "Making Content Usable": https://www.w3.org/TR/coga-usable/ — the user needs include "a time estimate for completing the task and any time limits" and help organising time and steps. This supports the *language* of the candidate (plain time estimates, no surprise limits), not a claim that the standard mandates the build.

### Round 3 searches run

- Arctic Shift Reddit API: `posts/search?subreddit=ADHD&query=time blindness`, `...&query=time blindness timer`, `subreddit=ADHD&limit=1`, and `comments/search?subreddit=ADHD&limit=1` — all returned `Timeout. Maybe slow down a bit`. PullPush `reddit/search/submission/?subreddit=ADHD&q=time blindness` returned `Rate limit exceeded`. Reddit JSON/RSS/old/api endpoints returned a network-policy block; Redlib instances returned Cloudflare or 502. No Round 3 Reddit quote is used.
- Mastodon: federated tag timelines `#timeblindness`, `#actuallyautistic`, `#audhd`, `#autism`, `#adhd`, `#neurodivergent` (40 posts each, multiple pages) and direct status API reads for T1-T4. The tag timeline is a public sample, not a prevalence measure.
- Hacker News Algolia: stories `time blindness`, `voice volume autism`, `sound sensitivity autism`, `AAC app`, `switch access`; comments `time blindness`, `I am autistic loud`, `autistic noise sensitivity`, `AAC device`, `dyscalculia`, `autistic too loud`, `autistic voice volume`, `speak too loud`, `loud voice autism`. Only the two time-blindness comments (T5, T6) were usable; the voice/volume/AAC queries returned no first-hand account specific enough to carry a candidate.
- GitHub API (authenticated `gh`): repository searches `visual timer`, `time blindness`, `voice meter`, `sound level meter`, `visual schedule`, `AAC board`; issue searches `"time blindness"`, `"speak too loud"`, `"talk too loud" autistic`, `"voice volume" autistic`, `"volume control" autism`, `"too loud" autism`, `"sound sensitivity" autism`. The useful finds are TimeSense, Tiimo/Structured/Time Timer via the iTunes API, Ahloom, Visual Schedule Builder Export, `icsaba/voice-meter` (macOS voice meter; see below), `microsoft/PowerToys#24850` ("Feedback when speaking too loudly", 2023-03-16, first-hand open-office account), and `qiubaiying/Noise-meter-Demo` (iOS noise meter demo).
- Wrong Planet Discourse public search (`https://discourse.wrongplanet.net/search.json`): `too loud`, `speak too loud`, `talk too loud`, `volume of voice`, `loud voice`, `time blindness`, `transition`. The results were mostly passing mentions; the strongest sensory quote was https://discourse.wrongplanet.net/t/131/11 ("I can still climb a wall from loud music, tags in shirts, and so on. So I'm never without ear plugs"). Kept as corroboration for a possible sound-awareness direction, not used as the load-bearing source for D.
- iTunes Search API: `time timer`, `tiimo`, `voice meter`; used to verify price/description for Time Timer, Tiimo, Structured, Voice Meter Pro and Too Noisy. These are store listings, not independent reviews.
- Direct pages: TimeSense repository and live page; Tiimo pricing/FAQ and App Store listing; Structured App Store listing; Time Timer App Store listing; Ahloom and Visual Schedule Builder Export repositories; WCAG 2.2.1 Understanding and COGA.

### Round 3 unresolved

- Whether a time-blind adult would open a one-event page before a switch instead of relying on their phone alarm, Tiimo/Structured, or a Home Assistant automation. T4 shows one adult built multi-offset announcements and uses them; it does not show that a browser page would be chosen. This is the honest post-build adoption question.
- Whether the transition runway is visibly different from a countdown in ten seconds. The demo must show the next event and the "get ready" state, not just a shrinking bar.
- Whether the page should ask for an event time (known) or a task duration (unknown). The candidate deliberately asks only for the event time; that is the design bet, and it is the part a test should challenge.
- Sound-awareness / voice-volume directions were not advanced this round. `icsaba/voice-meter` (https://github.com/icsaba/voice-meter) is a free macOS-only native app with a live meter, a 5-second personal calibration, a "TOO LOUD" state and a "nothing is recorded" claim; `microsoft/PowerToys#24850` is a first-hand request for the same feedback in open offices. A browser version would compete on platform and accessibility, but the exact live-meter mechanism is already shipped for free on one platform, and the autism-specific first-hand evidence for voice volume was not found in the public sources reachable this round. It is recorded as a rejected direction, not shortlisted.
