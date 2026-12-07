# Idea cross-check — Hack4Service: AcessHack

- **Model:** `fireworks/nexus`
- **Date:** 2026-12-07 (Idea A reassessed the same day against a repositioned version)
- **Time budget:** ~50 minutes first pass, ~25 minutes reassessment, one session
- **Method:** independent re-read of the cited threads (Reddit via the public Arctic Shift archive API, permalinks below), the Devpost page, standards, tool docs and repos. The builder's ranking, brief and idea list were never opened. Prior art is context, not automatic rejection.
- **Event facts re-verified** (https://hack4service-neurohack.devpost.com/): deadline Dec 18 2026 5:00pm EST, ages 13+, students only, $35, one judge, no tracks, no sponsor tech. Required: public link, description, ≥3 screenshots, stack, source; optional 1–5 min video.

## Idea A

- **Verdict: needs validation**
- **Source:** https://reddit.com/r/Blind/comments/1mpyu30/formatting_multiplechoice_gapfill_in_word_for_a/ — the student-side evidence is in the comments (`Molitvan`, `1makbay1`, `DeltaAchiever`), not the teacher's post. Also https://reddit.com/r/Blind/comments/1wml1ns/converting_inaccessible_documents_to_readable/ (S5), https://reddit.com/r/Blind/comments/1rulieo/my_accomodation_request_was_called_unfair_to/ (S4) and https://reddit.com/r/Blind/comments/1w59015/teaching_a_visually_impaired_student/ (S6).

**What is claimed.** A readable copy in a minute plus a four-to-six line note the teacher can act on. "Hear it" is demoted to a check; the copy and the note are the product.

**Is the copy evidenced?** Half of it, yes. `Molitvan` already builds it by hand — a second Word window holding the options — and calls the received file "the bad one". The S5 student converts PDFs to HTML "with specific emphasis on screen reader navigation". So "a semantic copy opened in the student's own screen reader" is what users already make, in a format a user names. Not evidenced: that this build is faster or better. S5's author says ChatGPT does a "fantastic job" with the do-not-summarize prompt; another commenter warns it "can scramble columns, headings, tables, and footnotes". A quality claim, testable in one session.

**Is the note evidenced?** The need is; the effect is not. S4 supplies the content (digital copy, large bold print, extra time) and the advice to "not just present them with the 'problem' … but actually present them with the solution". S1's teacher emails to ask preferences, supporting a format picker; S6's answer is "emailing them to me instead". But no source shows a note changing a decision, and S4's admin rejected the substance. Compliance stays a hypothesis.

**Does the diff close the trust gap?** On the paste-text slice it is the real check: the pasted text *is* the ground truth, so a line-level before/after is not a reconstruction and every heuristic change stays reversible. It stops being ground truth once a PDF is imported (excluded), and a diff says what changed, not whether it was right — keep the plain reason beside each line.

**Crowding.** Closest is Unflatten (https://github.com/yy5652-hash/unflatten): better clean copy, with source-line highlighting and uncertain-line review, but it returns a *completed worksheet*, not a request to change handouts. Answerable and Unscanned share that shape. For the note, the closest is Anthology/Blackboard Ally, which gives instructors per-file feedback with fix options (https://help.blackboard.com/Ally/Ally_for_LMS/Instructor/Feedback) — institution-licensed, teacher-side, invisible to a student holding a handout. I found no free tool that generates a student-to-teacher request from the file. Gap: zero install, no upload, ask derived from the file in front of them.

**Moment of value.** Sample → "Make a readable copy" → three issue cards, original line beside each change, plain reason → confirm → download → note appears with detected fixes and chosen formats. The moment is **the download finishing with the note already as text** — a minute on a real handout, under ten seconds on the sample. Caveat: a file plus a sentence, not a repaired relationship.

**Feasibility.** Sample + paste + four detectors + edit + export + note; no parsing, no backend, no paid API. Eight days is comfortable — a reason to spend day 3 on validation.

**Risks.** (1) The note is emotional labour: S2's "I just stopped asking" and S4's fear of retaliation mean a student may never send it — optional, editable, one line, with the "if this is not possible, email the file and I will adapt it" fallback. (2) The copy must be structurally better, not prettier: one choice per line, one blank marker, real headings, meaningful links. (3) ChatGPT is free and in hand; if the copy is not visibly better on a real handout, the product is a note generator.

**What would change the verdict.** Three screen-reader users each bring one real handout, plus two teachers. Ask students: does the copy work in your screen reader, is it as good or better than what you do now, would you send the note — and time it. Ask teachers: would you act on this, and what is unclear? Flip to **supported** if two of three students say the copy is as good or better within two minutes, and either one student would send the note or one teacher would act on it. If the copy passes and the note does not, keep the copy, drop the note claim — narrower, not failed. Contradicted only if the copy is worse than the student's current method.

**Build before validation?** No, and it should not wait: the prototype *is* the instrument. Days 1–2 build sample + paste + three detectors + copy + note; recruit testers now; day 3 test; day 4 cut or continue.

## Idea B

- **Verdict: contradicted**
- **Source:** https://reddit.com/r/Blind/comments/1rulieo/my_accomodation_request_was_called_unfair_to/ ; https://reddit.com/r/Blind/comments/1lrc46i/better_large_print_for_school/ ; https://reddit.com/r/Blind/comments/1w59015/teaching_a_visually_impaired_student/

**What the sources show.** Self-advocacy pain is real; S4 is vivid (61 points, 51 comments) — accommodations called "unfair to other students". But the occasion is not the dossier's: a pre-enrolment admissions interview, not five teachers at term start, and the failure is institutional. The advice is escalation and authority: the chairman, Resources for the Blind / Philippine Blind Union, and "not just present them with the 'problem' … but actually present them with the solution". S2 behaves the same way — "I just stopped asking and started telling people what to do", update the IEP, involve the vision teacher. S6 shows the binding constraint is material: "we have 0 devices at our school", and formal accommodations "can take up to months"; the repeated advice is "emailing them to me instead".

**Strongest counterevidence.**
1. The proposed occasion is not in the cited threads. None shows a student carrying three requests to five teachers and failing for lack of a card.
2. The mainstream artifact carries authority — the IEP/504 letter or disability office — and every verified incident is resolved through authority, not better wording from the student. A card is weakest where S4 fails: an admin rejecting the substance (inference from the transcript).
3. Originality is thin in this event: a sibling entry ships a no-account request card (https://github.com/sharonbasovich/cue-fold-acesshack). Not the same card, but the mechanism appears twice; access passports exist outside software.
4. The ten-second payoff is a document, not access. The demo can show a card, never a teacher complying.

**Absorb and gap.** Absorb cue-fold's print-first, no-account discipline and the letter's authority framing: the card sits *beside* the letter, quoting the agreed accommodation. The gap it must beat ("the letter doesn't say what accessible means for a particular file") is narrow, and A's step 5 fills it better because the note comes from the actual file.

**Moment of value.** Pick three needs → preview the card as a teacher sees it → download. The only honest moment is "I hold a clear document"; what follows is outside the product. Weak ten seconds.

**What would change the verdict.** Three students saying they would hand such a card to teachers and that the letter does not cover this; or two teachers saying it would change what they hand out. Otherwise fold it into A.

## What changed in this reassessment

- The **verdict line is unchanged** (`needs validation`); the **basis is much narrower**. My first pass tested the preview as the payoff, so my strongest counterevidence — a blind student does not need a simulation of their own screen reader — hit the core value. Repositioned, the preview is a check, and that objection no longer touches the promise.
- The **copy is now evidenced, not predicted**: users already produce it by hand (Molitvan) or via ChatGPT (S5). Unobserved is whether this build is better, not whether it is wanted.
- The **note remains a hypothesis** on effect: its content is evidenced (S4, S1, S6), a teacher acting on it is not.
- The **technical correction no longer applies**: with no PDF/DOCX import, the tool never claims to recover reading order from extracted text.
- **Crowding shifted**: the differentiator is the request, not the conversion, and the closest competitor for that half is institution-licensed (Ally), not free. Risk moved from "the core value may not exist" to "one half may not be sendable, the other may not beat ChatGPT".

## Corrections to the dossier

- **S4 is mischaracterised**: not "five teachers who each need the same three things" but an admissions interview and an institutional refusal.
- **S1's student evidence is in comments**, not the post.
- **S5's frequency is a prediction** ("I predict this will be a fairly common occurrence"). Write "recurring, reported across several students", not "weekly".
- **Fangs is abandoned** (last push 2014-08-02); Screen Reader Preview is a text-game tool; Auralize takes pasted HTML/JSX (https://auralize-one.vercel.app/). The dossier's read of these three is correct.
- **cue-fold is not a duplicate of B**: a pause/instruction card, not a teacher accommodation profile.
- **Do not describe the note as proven.** It is a reasoned bet with evidenced content and unobserved effect.

## Search and rejections

- **Teacher-side handout authoring.** Dropped: the S1 poster's job, but the demo needs a file, the judge cannot feel the student's repeated cost, and the thread's answer (Forms/plaintext, one underscore) is already cheap — see https://reddit.com/r/Blind/comments/1mpyu30/formatting_multiplechoice_gapfill_in_word_for_a/. Would change if students often cannot get a digital original.
- **Generic "AI extract and read" wrapper.** Dropped: thin wrapper, needs a paid API or a cloud upload of a minor's handout, and reproduces the column/table failure S5 warns about — see https://reddit.com/r/Blind/comments/1wml1ns/converting_inaccessible_documents_to_readable/ and https://robobraille.org/.

After the reassessment, A remains `needs validation` and B remains `contradicted`, so no candidate advanced to the shortlist; the exact flip test for A is in the Idea A section above.

## Recommendation

**A is the stronger bet and B does not stand alone.** Repositioned, A has verified pain, a verified deliverable shape, a buildable slice, and one artifact no free tool produces: a request derived from the file in front of the student. B has verified self-advocacy pain but not the proposed occasion.

Build A as **"a readable copy in a minute, and a note your teacher can act on"**. Keep "Hear it" as a check and the demo; put the copy and the note on the first screen; label the note's effect honestly ("we have not measured whether teachers act on it"). Credit Unflatten for the source-line comparison and Ally for the per-issue fix framing. Fold B's format picker into the note; do not ship a separate card. Gate at day 3 with the five-person test; if the copy passes and the note does not, ship the copy and remove the note claim everywhere — code, README, submission.
