# Codon Translator and Mutation Lab

Version: 1.0.2

Version 1.0.2: In Spanish, dashed lines are "discontinua", the Style Kit word.

Grade 9 Biology and Honors Biology virtual lab for Biology 9.5 Transcription, 9.6 Translation and 9.7 Mutations (NGSS HS-LS1-1, HS-LS3-2). Essential questions: "How is the information in a gene copied into RNA?", "How does a ribosome turn an mRNA message into a protein?" and "How can a change in DNA change a protein and a trait?" Students follow one short gene from DNA to protein to trait in three stations, then build a claim, evidence and reasoning from word banks. English and Mexican Spanish. No completion code or lab check, no login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

There are no typed answers. Students tap, choose and copy. Written work goes on the teacher's worksheet or document, through the Copy my data panel.

## Files

| File | Contents |
| --- | --- |
| `model.js` | Pure science: the standard genetic code (all 64 codons), base pairing, transcription, translation, mutations, the classifier, the glow rule, the challenge cards and the gene generator. No DOM, clock or `Math.random`. Runs in Node (`module.exports`) and in the page through the `codon-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, the amino acid names and the bead colors. Reaches the page through the `codon-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The gene bar, progress track, the stage (strands, codons, RNA polymerase, ribosome, tRNA, beads), the three stations, the side-by-side chains, the glow critter, the codon chart, the history, the CER builder and the results. |
| `lab.css` | Styles, prefixed `zsa-cl-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs, clean share link), `zsa-i18n.js` (language), `zsa-labkit.js` (word banks, sentence cards, Copy my data, the back link check, a fresh seed and the in-place language switch, shared with Pedigree Detective), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## What students do

| Station | What students do |
| --- | --- |
| 1. Transcribe | The 18-base gene shows the DNA coding strand (top), the template strand (middle) and an empty mRNA (bottom). RNA polymerase sits on the template. Students tap A, U, G or C (or type the letter) for each position. A wrong base gets a pairing hint; a second miss names the pair ("Template G pairs with C."); a T gets "RNA does not use T. It uses U instead." The polymerase slides along as the mRNA grows. |
| 2. Translate | The ribosome sits on one codon at a time, with the tRNA anticodon under it. Students look the codon up on the codon chart or in the codon finder (tap the first, second and third base) and choose its amino acid from four. AUG is marked Start and the stop codon Stop; the stop codon's answer is "Stop (no amino acid)". A wrong choice names the bases to find; a second miss fills the codon finder and highlights the codon in the chart. The chain grows as colored beads with three-letter names. |
| 3. Mutate | Choose a substitution, insertion or deletion (levels 2 and 3 also choose 1 or 3 bases), tap a base in the DNA and choose the new base or bases. Make the change: the new DNA and mRNA appear, but not the protein. Students predict the kind of mutation (silent, missense, nonsense, frameshift, or at levels 2 and 3 an in-frame insertion or deletion) and how many amino acids change (0, 1, 2, 3, 4 or more), then press Check and reveal. The reveal grades both predictions, explains the type, shows the original and new chains side by side (same, changed, added, missing), marks every changed codon with a dashed outline (for a frameshift, every codon after the change), and shows the glow critter. Students can try more mutations; each one goes in the history list. |
| Claim, evidence and reasoning | About the last mutation: "The ___ mutation made the glow protein ___." "The number of amino acids that changed is ___, and the critter ___." "This happened because ___." "A protein's amino acids set its shape and its job, so ___." Check marks each sentence ✓ or ↻ with a note. |
| Results | A short summary, Copy my data, Try another gene (same level, new seed) and Change level. |

Levels: Level 1 is guided (substitutions only, the codon chart always shown, three kinds of mutation to choose from). Level 2 adds insertions and deletions of 1 or 3 bases and folds the chart away (one tap opens it). Level 3 adds three challenge cards per gene, such as "Make a silent mutation", "Cause a nonsense mutation", "Make the chain longer" or "Shift the reading frame so the chain ends early". A card must be met to move on; after two misses a hint appears, and after three a Skip button. Every card on every gene has at least one change that meets it (checked by the generator and the unit tests).

## Scope

Standard genetic code only. One gene of 18 bases (a start codon, four codons for amino acids and a stop codon), one mutation at a time. No introns, exons, splicing, promoters, ribosome binding sites, tRNA structure, protein folding, enzyme kinetics, regulation, codon usage bias or reverse transcription. The glow protein and the glow critter are made up; no real genetic conditions or people.

## The model's rules

- The template strand is written under the coding strand base by base, as in the 9.5 lesson (template TAC gives mRNA AUG). The mRNA equals the coding strand with U for T.
- The ribosome starts at the first base. If that codon is not AUG, no protein is made. It reads three bases at a time until a stop codon or the end of the message (no stop codon: the chain is shown with "The new chain has no stop codon").
- Insertions go between two bases, from after base 1 to just before the stop codon (after base 15). An insertion inside the stop codon can rebuild the same stop, which would be a "frameshift" that changes nothing.
- The classifier: an insertion or deletion of a number of bases not divisible by 3 is a frameshift. Otherwise, a new stop codon that ends the chain early is nonsense. Otherwise, an insertion or deletion of 3 bases is in-frame (not a frameshift). A substitution is silent when the codon still codes for the same amino acid (a stop for a stop counts as silent) and missense when it codes for a different one. Notes are added for a lost start codon (no protein; a substitution there is missense), a lost stop codon (stop lost; a substitution there is missense) and an early stop.
- An early stop means the ribosome stops before the place the original stop codon moved to and the chain is shorter. An in-frame deletion makes the chain shorter but still ends at the original stop, so it is not nonsense; inserting a stop codon right before the original stop leaves the chain the same, so it is in-frame.
- Counting changed amino acids: substitutions and frameshifts compare the chains bead by bead from the start (positions past the end of the shorter chain count as added or missing). In-frame insertions and deletions line the chains up with the fewest changes, so the beads after an added or removed amino acid are not counted as changed. The count is what students predict (4 or more is one choice).
- The glow rule (made up): the same chain glows brightly; one changed, added or missing amino acid, or a lost stop codon with the same amino acids, glows dimly; no protein, a chain cut short by a new stop codon, or two or more changes do not glow.

## The gene engine

`?seed=NUMBER&level=1|2|3` fixes the gene (seed normalized to an unsigned 32-bit integer; zero works; level defaults to 1). Without a seed, each visit and each New gene draws one from `crypto.getRandomValues`. The page keeps `seed` and `level` in its address, shows "Gene number N", and puts the seed and an "Open this gene" link in Copy my data, so a teacher can open the same gene.

Each gene is ATG, four codons for four different amino acids (no Met, no stop codon) and one of TAA, TAG or TGA. A gene is kept only when (`model.check`) a silent, a missense and a nonsense substitution all exist; at levels 2 and 3 a 1-base insertion or deletion can make an early stop, and every 1-base insertion or deletion changes the chain or loses the stop codon; at level 3, three different challenge cards each have at least one change that meets them. The four translation choices for each codon are the right amino acid and three others, mostly ones a single misread base would give.

## Accessibility

- Every base on the stage is focusable with a full name, for example "Position 4, base A, template strand" or "Position 4, mRNA, empty (RNA polymerase is here)". The strands are one Tab stop: arrow keys move along a strand and between strands, Home and End jump to the ends. In station 3 the coding and template bases are buttons with `aria-pressed`; Enter or Space picks one. Every codon in station 2 is focusable too ("Codon 2, G C U. Anticodon C G A. Ala (alanine).").
- Choices are native radio buttons (levels, change type, size, predictions, codon finder, word banks) and native buttons (bases, amino acids), so arrow keys work in each group. Every control is at least 48 px tall and every base 48 px wide at 360 px; the shared header buttons are 44 px like every activity.
- One polite live region announces every base, amino acid, change, reveal and check. Feedback is also text with ✓, ↻ or i. Focus moves to the step heading when the step changes, to the prediction after a change and to the result after a reveal.
- Nothing relies on color alone: each base is a letter inside its own shape (A pentagon, T square, U cup with stripes, G hexagon, C circle), beads carry their three-letter name, start and stop codons are labeled, changed codons are dashed and the chain table says same, changed, added or missing, the critter's glow is written in words, and new bases have a star badge.
- Every control has an icon and a label. Contrast meets WCAG AA (checked with axe in both languages, at 360, 390 and 1366 px, on every step).
- The polymerase and ribosome slide, beads drop in, feedback pops in and the bright critter pulses; with `prefers-reduced-motion` all of it is off.

## Copy my data

Copy my data copies tab-separated rows (two columns) that paste into a document, a worksheet or a spreadsheet: activity, gene number (seed), level, original DNA (coding strand), template strand, mRNA, original chain, the mutation made, the new DNA, new mRNA, new chain, the classification (with the student's prediction), the amino acids changed (with the prediction), the critter's glow, the four CER sentences, every mutation tried, the challenge cards at level 3, and a link to open the same gene. The table on the page shows exactly what is copied. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text through `zsa-labkit.js`, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the gene and the student's progress (the address keeps `seed`, `level` and `lang`). `?lang=es` opens in Spanish. Terms follow Style Kit section 6 (ADN, ARN, ARNm, ARNt, cadena molde, cadena codificante, codón de inicio, codón de terminación, mutación de sentido erróneo, mutación de cambio del marco de lectura and the rest); new terms are in `SPANISH_TERMS.md`. Base letters, codons, amino acid abbreviations and numbers stay as written.

## Links and embedding

Back to the lesson goes to the Mutations lesson (Unit 9), or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials, so a Transcription or Translation lesson can link back to itself. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the seed or answers. The lab is not linked from lesson pages yet.

## Changelog

- 1.0.1: When the window is resized, the RNA polymerase and the ribosome are put back in place at most once a frame,
  and every mover is measured before any is moved, so the browser lays the page out once instead of once per mover
  and per resize event (20 resize events in a row: 20 forced layouts before, none now). Their places are the same.
- 1.0.0: First version. Three stations (transcribe, translate, mutate), three levels with challenge cards at level 3, seeded genes checked by the generator, the classifier with start, stop, in-frame and frameshift edge cases, side-by-side chains, the glow critter, CER builder, Copy my data, English and Mexican Spanish.
