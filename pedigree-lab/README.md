# Pedigree Detective

Version: 1.0.2

Version 1.0.2: In Spanish, dashed lines are "discontinua", the Style Kit word.

Grade 9 Biology and Honors Biology virtual lab for Biology 10.7 Pedigrees: "How can a family tree show how a trait is inherited?" (NGSS HS-LS3-3). Each case is a new family tree of 8 to 14 members in three generations with one made-up trait. Students find the pattern of inheritance from the evidence, work out genotypes, predict the next child and build a claim, evidence and reasoning from word banks. English and Mexican Spanish. No completion code or lab check, no login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

There are no typed answers. Students tap, choose and copy. Written work goes on the teacher's worksheet or document, through the Copy my data panel.

## Files

| File | Contents |
| --- | --- |
| `model.js` | Pure genetics: the three patterns, Punnett crosses, chances, the solver, clues, step feedback, the case generator and the tree layout. No DOM, clock or `Math.random`. Runs in Node (`module.exports`) and in the page through the `pedigree-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, plus the family and trait names. Reaches the page through the `pedigree-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The case bar, progress track, SVG family tree, key, family list, the four steps, the Punnett reveal, the CER builder and the data panel. |
| `lab.css` | Styles, prefixed `zsa-pd-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs, clean share link), `zsa-i18n.js` (language), `zsa-labkit.js` (the word banks and sentence cards of the CER builder, the Copy my data panel and the back link check, shared with the Codon Translator and Mutation Lab), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity). There is no `share.js` copy: the shared header script handles sharing.

## What students do

| Step | What students do |
| --- | --- |
| 1. Find the pattern | Tap (pin) the family members who are the best clues, choose autosomal dominant, autosomal recessive or X-linked recessive, and press Check. A wrong pattern gets a hint tied to the kind of evidence against it (for example "Two parents without the trait had a child with the trait. What does that tell you about the allele?"). A second miss on the same pattern highlights that family. After any miss, a "Rule out patterns" helper lists what each pattern would not allow, with a Cross out button for each. The step is solved when the pattern is right and the pins include a clue against each of the other two patterns. |
| 2. Work out genotypes | 4 to 6 family members are marked ?. Tap one, choose a genotype (AA, Aa, aa, or for X-linked X<sup>A</sup>X<sup>A</sup>, X<sup>A</sup>X<sup>a</sup>, X<sup>a</sup>X<sup>a</sup>, X<sup>A</sup>Y, X<sup>a</sup>Y) or Cannot tell. Feedback is instant and names the mistake (does not match the symbol, a relative settles it, another genotype also fits, the rule about marrying in). Right answers lock into the tree. "Which clue helps here?" highlights the parents or children to look at. |
| 3. Predict the next child | A couple from the tree plans another child, or a family member has a child with a new partner. Students choose 0, 25, 50, 75 or 100% (for X-linked: one answer for a son and one for a daughter). Right, or after two tries, a Punnett square appears as a reveal with each box labeled. It is a reveal, not a task: the Fruit Fly Genetics Lab teaches building squares. |
| 4. Claim, evidence and reasoning | Sentence frames with word banks: "The trait is ___." "___ ___." (family member and what you see) and "This rules out ___ because ___." A second evidence and reasoning pair is optional. Check marks each sentence ✓ or ↻ with a note. |
| Results | A short summary, Copy my data, Try another case (same level, new seed) and Change level. |

The progress track shows the steps; a step opens when the one before it is reached, and students can go back without losing work. After a recessive pattern is found, "Show carriers I solved" half shades the carriers the student has solved.

## Scope

Only autosomal dominant, autosomal recessive and X-linked recessive, one gene with two alleles. No epistasis, polygenic traits, incomplete dominance, codominance, multiple alleles, Hardy-Weinberg, chi-square or gene mapping. Carriers appear only in the recessive patterns. Families are cartoon animals (bunnies, foxes, cats, mice) with made-up traits (blue fur, a curly tail, spotted ears, long whiskers, a star-shaped nose, a white-tipped tail). No real genetic conditions or real people.

## The rare allele rule

Under Mendelian rules alone, any X-linked recessive tree also fits autosomal recessive, because any unaffected person could be a carrier. No tree could then have exactly one pattern. The 10.7 lesson already gives the rule textbooks use: "assume that a person who married into the family is not a carrier unless the pedigree shows they must be." The model uses it in this form:

- People who marry into the family in generation II or III are not carriers unless they have the trait.
- The first couple (generation I) starts the family and may be carriers.

The generator only makes trees where the true pattern needs no carrier to marry in, and every other pattern is either impossible or would need one. The key, the step 2 rule note, the hints and About this model all state the rule. A unit test shows that without it, every X-linked case would also fit autosomal recessive.

## The case engine

`?seed=NUMBER&level=1|2|3` fixes the case (seed normalized to an unsigned 32-bit integer; zero works; level defaults to 1). Without a seed, each visit and each New case draws one from `crypto.getRandomValues`. The page keeps `seed` and `level` in its address, shows "Case number N", and puts the seed and an "Open this case" link in Copy my data, so a teacher can open the same family.

For each attempt the generator draws a tree shape, then genotypes from the true pattern (Mendelian draws from each couple), then the symbols. A case is kept only when all of these hold (`model.check`):

- 8 to 14 members, three generations, and at most 6 symbol slots wide at level 1 or 6.8 slots at levels 2 and 3 (so each member is at least 48 px wide on a 360 px phone).
- The solver finds genotypes that fit the whole tree for the true pattern and none for the other two.
- Each other pattern has at least one clue: a child whose family of three cannot happen under that pattern on its own. There are at least two clue people in all.
- Level rules: level 1 is small (8 to 10), autosomal only, with at least two clues against each wrong pattern. Level 2 is bigger (11 to 14), autosomal only. Level 3 is half X-linked, and in every level 3 case one wrong pattern is ruled out by a single clue (it almost fits).
- Step 2 targets: the answer is the solver's single genotype, or Cannot tell when more than one genotype fits the visible tree. At least two targets are settled by a relative, at most one is Cannot tell.
- Step 3 parents have settled genotypes (a new partner follows the rare allele rule), and the chance comes from the Punnett square.

The solver enumerates every genotype assignment by backtracking from the first couple down and records which genotypes each person can have. Levels pick their pattern once per case, so the mix holds: levels 1 and 2 are about half dominant and half recessive; level 3 is about half X-linked.

## Accessibility

- Every family member is a focusable SVG control (`role="button"`, `aria-pressed`) in steps 1 and 2 with a full name, for example "II-3: generation 2, number 3, female, affected. Parents: I-1 and I-2. Partner: II-4. Children: III-1, III-2." Solved genotypes and hint highlights are added to the name. Tab moves between members, arrow keys move around the tree (left, right, up a generation, down a generation), Enter or Space taps.
- Family list (text) is a table of every member with sex, trait, parents, partner and solved genotype.
- Choices are native radio buttons (patterns, levels, chances, word banks) and native buttons (genotypes, targets), so arrow keys work in each group. Targets are at least 48 px; the tree runs edge to edge on phones so each member stays 48 px wide at 360 px. The shared header buttons are 44 px like every activity.
- One polite live region announces pins, selections and every result. Feedback is also text with ✓, ↻ or i. Focus moves to the step heading only when the step changes.
- Nothing relies on color alone: affected symbols are filled, carriers half filled, pins have a pin, hints a dashed ring, the selected member a square ring, solved members their genotype in text, Punnett boxes with the trait are hatched and labeled in words, chances have pie icons and numbers.
- Every control has an icon and a label. Contrast meets WCAG AA (checked with axe in both languages, at 360, 390 and 1366 px, on every step).
- The tree draws in by generation and feedback pops in; with `prefers-reduced-motion` both are off.

## Copy my data

Copy my data copies tab-separated rows (two columns) that paste into a document, a worksheet or a spreadsheet: activity, case number (seed), level, family, trait, pattern, key evidence (the pins), genotypes, the couple with genotypes, the chance (with the student's choice), the claim, evidence and reasoning sentences, and a link to open the same case. The table on the page shows exactly what is copied. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the case and the student's progress (the address keeps `seed`, `level` and `lang`). `?lang=es` opens in Spanish. Terms follow Style Kit section 6; new terms are in `SPANISH_TERMS.md`. In Spanish, "y" becomes "e" before a generation I label (I-1 e I-2), as in the lesson. Percents are written 25%, as in the other Spanish activities. Allele letters and numbers stay as written.

## Links and embedding

Back to the lesson goes to the Pedigrees lesson (Unit 10), or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the seed or answers. The lab is not linked from lesson pages yet.

## Changelog

- 1.0.1: The word banks, sentence cards, Copy my data panel and back link check moved to `shared/zsa-labkit.js` so the Codon Translator and Mutation Lab uses the same code. Nothing a student sees changed.
- 1.0.0: First version. Three patterns, three levels, seeded cases checked by a solver, four steps with hints, Punnett reveal, CER builder, Copy my data, English and Mexican Spanish.
