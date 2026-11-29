# Codon Translator and Mutation Lab: teacher notes

Open any gene with `https://activities.zornscience.org/codon-lab/?seed=SEED&level=LEVEL` (add `&lang=es` for Spanish). The gene number on the page and in Copy my data is the seed. These genes are fixed by version 1.0.0 of the generator; a later version may give different genes for the same seed.

## Genes to try

Bases are numbered 1 to 18 on the coding strand. "Changed" is the number of amino acids students should predict.

| Level | Seed | Coding strand | Chain | Examples (change: new chain, changed, glow) |
| --- | --- | --- | --- | --- |
| 1 | 21 | ATG GAG ATC GTG CCT TAG | Met-Glu-Ile-Val-Pro | Silent: base 6 G to A (same chain, 0, bright). Missense: base 4 G to A (Met-Lys-Ile-Val-Pro, 1, dim). Nonsense: base 4 G to T (Met, 4, none) |
| 1 | 5 | ATG TAT CGT TTA CCC TGA | Met-Tyr-Arg-Leu-Pro | Silent: base 6 T to C. Missense: base 4 T to A (Asn for Tyr). Nonsense: base 6 T to A (TAT to TAA, Met only). Stop lost: base 16 T to C (one extra amino acid, dim) |
| 2 | 8 | ATG GCG GAT TGG CTA TAG | Met-Ala-Asp-Trp-Leu | Frameshift with an early stop: insert T after base 6 (Met-Ala, 3, none). In-frame: insert AAA after base 3 (Met-Lys-Ala-Asp-Trp-Leu, 1, dim). In-frame deletion: delete bases 4 to 6 (Met-Asp-Trp-Leu, 1, dim) |
| 2 | 44 | ATG AAG ATT ACC GTC TGA | Met-Lys-Ile-Thr-Val | Frameshift: insert T after base 3 (Met, then UAA: 4, none). Deleting base 18 keeps every amino acid but loses the stop codon (frameshift, 0, dim) |
| 3 | 15 | ATG GCG ATT TGT CCT TAA | Met-Ala-Ile-Cys-Pro | Cards: Make the critter glow dimly (base 4 G to A), Shift the reading frame so the chain ends early (insert A after base 10: Met-Ala-Ile), Make a missense mutation (base 4 G to A) |
| 3 | 31 | ATG TGT GCT TGG GTG TGA | Met-Cys-Ala-Trp-Val | Cards: Make the chain longer (base 16 T to A: stop lost), Make a missense mutation (base 4 T to A), Add one amino acid without shifting the reading frame (insert three bases between two codons) |

## Classroom notes

- The template strand is written under the coding strand base by base, as in the 9.5 lesson, so template TAC lines up with mRNA AUG.
- The ribosome starts at the first base of the gene. Changing the start codon means no protein at all (a missense change with "the start codon is gone"). A substitution in the stop codon that makes an amino acid is a missense change that loses the stop codon, so the chain runs to the end of the message.
- Insertions and deletions of 3 bases keep the reading frame. The lab calls these in-frame insertions or deletions, not frameshifts, and offers them as a fifth choice at levels 2 and 3. If the 3 new bases make a stop codon, the result is nonsense.
- "How many amino acids changed?" is counted bead by bead from the start for substitutions and frameshifts. For in-frame changes the chains are lined up, so one added amino acid counts as 1, not as every bead after it.
- The glow critter and its glow protein are made up. The rule (same chain: bright; one change: dim; no protein, an early stop or two or more changes: no glow) follows the 9.7 lesson's enzyme example: silent keeps activity, missense lowers it, nonsense and frameshifts destroy it.
- Level 1 hides the frameshift and in-frame choices and shows the codon chart the whole time. Students who finish early can move to level 2 or 3 with a new gene.
- Copy my data pastes as two columns. Students can paste it into the companion worksheet or a document and then answer your questions there.
- Nothing is graded, saved or sent. Reloading keeps the gene (it is in the address) but clears the student's progress.
