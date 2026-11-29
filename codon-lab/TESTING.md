# Validation

Version: 1.0.0

Run `npm ci`, `npm run test:unit` and the browser specs below. There is no build step. After any change to the About or SEO registration, run `node tools/build-about.js` and `node tools/build-seo.js`; both `--check` modes must pass.

## Unit: tests/unit/codon-lab.test.js

The model is loaded directly in Node. The test file has its own reference: the standard genetic code written as the NCBI one-letter table (not the model's boxes), the mRNA made by swapping T for U on the coding strand (not through the template), an edit distance of its own, and a classifier that tracks where each base came from to find a new stop codon. It builds 360 genes (150 seeds at levels 1 and 2, 60 at level 3).

- All 64 codons match the standard code; UAA, UAG and UGA are the only stops; 20 amino acids; Met and Trp have one codon, Leu, Ser and Arg six.
- Every codon translates after AUG; stops end the chain; no AUG at the start means no protein; leftover bases after the last codon are kept.
- Base pairing, transcription and anticodons for every base and codon, and the 9.5 and 9.6 lessons' worked examples.
- Every gene is 18 bases, starts with ATG, has no stop codon in frame before the last codon, ends in TAA, TAG or TGA, and has five different amino acids. Seeds repeat exactly, negative and string seeds normalize, bad seeds throw, and the model has no `Math.random`, clock or `crypto`.
- Each translation question offers the right amino acid and three others, all different.
- Every gene allows silent, missense and nonsense substitutions; at levels 2 and 3 a 1-base frameshift can make an early stop, and every 1-base insertion or deletion changes the chain or loses the stop codon.
- Which mutations each level allows (level 1 substitutions only, insertions from after base 1 to after base 15, sizes 1 or 3, DNA letters only).
- 18 named cases: silent, missense, nonsense (two places), start codon lost, stop codon lost, stop to stop, frameshift with an early stop, frameshift that removes the stop codon, frameshift in the start codon, deleting the last base, in-frame insertion and deletions of 3 bases (between codons and inside a codon), an in-frame stop codon (nonsense), deleting the whole stop codon, and a stop codon inserted just before the stop.
- For every mutation of 50 genes (over 50,000 mutations), the type, the count of changed amino acids, the glow, the new chain and the start lost, stop lost and early stop notes all equal the reference, and every type and edge case appears.
- 3-base insertions and deletions are never frameshifts; 1-base ones always are.
- A frameshift marks every codon (and leftover piece) that changed, from the change to the end; a substitution marks one codon.
- The side-by-side slots (same, changed, added, missing) line up the chains, and their count is the number students predict.
- Level 3 genes have three different challenge cards, each with at least one mutation that meets it, and all nine cards appear; each card is judged by what it says.
- Text: every English string that `lab.js`, `index.html` and `shared/zsa-labkit.js` use has Mexican Spanish with the same placeholders; no dashes, usted, vosotros, decimal commas, or DNA or RNA in the Spanish; the Style Kit glossary terms appear; no real genetic conditions; no dashes in any file of the lab. The page loads the shared files, has version 1.0.0 everywhere, publishes Spanish (locales, SEO), links the Mutations lesson, has its landing page card, has no completion code or lab check, and stays under 2 MB.

`tests/unit/labkit.test.js` checks the shared kit: which labs load it, that each has Spanish for its strings, the copied text, blanks, and the back link (the lesson, its `/es/` twin, or a safe `from=`, never another host, http, a port, credentials or `javascript:`).

### The tests fail without the logic

Each change below was made to `model.js` on its own, the unit file was run, and the file was restored.

| Change | Result |
| --- | --- |
| M1. Every insertion or deletion is a frameshift | 7 fail: named cases, reference for every mutation, in-frame never frameshift, frameshift highlights, side-by-side slots, challenge cards solvable, card judging |
| M2. No early stop is ever found (nonsense never detected) | The file fails to start: "No valid gene for seed 1 level 1" (the generator's own check finds no nonsense substitution) |
| M3. Translation reads through stop codons | The file fails to start: "No valid gene for seed 1 level 1" |
| M4. In-frame changes compared bead by bead | 3 fail: named cases, reference for every mutation, side-by-side slots |
| M5. Transcription writes T instead of U | The file fails to start: "No valid gene for seed 1 level 1" |
| M6. Silent means the same codon, not the same amino acid | The file fails to start: "No valid gene for seed 1 level 1" (no silent substitution ever exists) |
| M7. The trait ignores an early stop | 2 fail: named cases, reference for every mutation |
| M8. The generator skips its checks | 2 fail: every gene is 18 bases with ATG and a stop; every gene allows silent, missense and nonsense |
| M9. Leftover bases after a frameshift are dropped from the frame | 1 fails: frameshift highlights |
| M10. An in-frame deletion counts as an early stop | 2 fail: named cases, reference for every mutation |

M2, M3, M5 and M6 stop the file before any test runs: the generator's own check (a silent, a missense and a nonsense substitution must exist, with no early stop) then finds no valid gene. Those checks are also tested directly (M8). The changes were rerun on the final model, with the same results.

## Browser: tests/e2e/codon-lab.spec.js

Every test fails on console errors or warnings, page errors, CSP violations, and any text the page asks `zsa-i18n.js` to translate that has no Spanish. Genes come from the model, so each test knows the answers.

1. The whole flow at level 1, in English and in Spanish (2 tests): two wrong bases (the general hint, then the named pair), all 18 bases, the mRNA; two wrong amino acids (the finder fills in and the chart highlights the codon), all six codons and the finished chain; a nonsense change predicted as missense (graded, explained, no glow), then a silent change predicted right (bright); the history; a wrong claim, then a CER with four ✓; Copy my data equals the table and holds the seed, the DNA, the mRNA, both chains, the type, the claim and the gene link, with no dashes.
2. Level 2 in English and in Spanish (2 tests): the folded chart, insertion positions stop before the stop codon, a frameshift that marks every changed codon, an in-frame insertion of 3 bases (one added amino acid) and an in-frame deletion of 3 bases (one missing amino acid, the cut marked).
3. Level 3 challenge cards: three changes that miss (the hint after two, Skip after three), then each card met in turn, then the CER step.
4. The language switches in place: the gene, the station and the chain stay; the title, the back link, About this model, About this activity, `lang` and the address follow.
5. Keyboard only: Tab into the strands, arrow keys between bases and strands, typed letters for transcription, Enter on amino acids, radio groups with arrows, Enter on a base to choose it, Space on a key, the reveal, the CER with Space, results, Change level and a new level 3 gene.
6. Copy fallback without the Clipboard API (the table is selected), a stop lost change, and Try another gene starts a new seed.
7. A start codon change makes no protein (five missing amino acids); locked steps; going back keeps the work.
8. At 360x640, 390x844 and 1366x768 in English and Spanish on every step (station 1, station 2 with the chart open, station 3, a reveal, the CER and the results): no sideways scrolling, every base at least 48 px wide and every control at least 48 px tall (the shared header's 44 px buttons are covered by the header tests), and axe-core (WCAG 2.0, 2.1, 2.2 A and AA, best practices) with no violations.
9. Reduced motion stops the polymerase slide; normal motion runs it.
10. Back link, `?from=` accepted only for zornscience.org, the clean share link in both languages, only local requests, and `?embed=1`.

## Shared specs that cover this lab

`labs-a11y.spec.js` finds it through `lab.js` (axe at two sizes, Tab walk with visible focus on every stop, custom controls, drawings, live region, Instructions dialog; English and Spanish). `i18n.spec.js` (landing page card in Spanish, 83 cards, 80 with Spanish), `about.spec.js`, `seo.spec.js`, `activity-headers.spec.js`, `static.test.js`, `locales.test.js`, `focus-css.test.js` and `biology-back-links.test.js` also run on it. Pedigree Detective's own specs cover the shared kit's word banks and data panel in that lab.

## Results for 1.0.0 (November 29, 2026)

```
npm run test:unit                                   853 passed, 0 failed (20 in codon-lab.test.js, 5 in labkit.test.js)
codon-lab.spec.js                                    12 passed, 0 failed
pedigree-lab.spec.js (on the shared kit)             14 passed, 0 failed
labs-a11y, i18n landing, about, seo and
  activity-headers specs (filtered)                 227 passed, 0 failed
whole browser suite, 8 workers                    1,686 passed, 5 failed
  the 5 (Lewis builder layout, Molar Mass Trap puddles, Periodic Trends feedback routing x3)
  are timing tests in other activities; run again with 2 workers   5 passed, 0 failed
node tools/build-about.js --check                   up to date
node tools/build-seo.js --check                     up to date
```

After the full run, one fix was made (during a level 3 reveal the card box now shows the card that was just tried, not the next one). The challenge card test gained two assertions for it, which fail without the fix; the codon-lab spec (12), its labs-a11y tests (6) and the unit suite (853) were run again and pass.

The browser runs used the session's preinstalled Chromium through `ZSA_CHROMIUM_PATH`. The committed configuration is unchanged. CI runs the same specs with its own Chromium. Setting `ZSA_SHOTS` to a folder makes the codon-lab spec save the screenshots used in the pull request.

## Not automated

Real screen readers (ChromeVox, NVDA, VoiceOver), Chromebook touchpads and touch screens, Firefox and Safari, and the live site. A bilingual educator has not reviewed the Spanish; several new terms were checked only through search results (see SPANISH_TERMS.md).
