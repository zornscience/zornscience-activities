# Initial Rates Lab: teacher notes

Open any set of reactions with `https://activities.zornscience.org/initial-rates-lab/?seed=SEED` (add `&lang=es` for Spanish). The seed is kept in the address; the page does not show it. These sets are fixed by the generator as it is in version 1.0.0; a later version may give different laws for the same seed.

The reaction is A + B → products at one constant temperature. Concentrations are in M and rates in M/s.

## Case 1: two possible laws

Every set starts with the same two trials:

| Trial | [A] (M) | [B] (M) | Initial rate (M/s) |
| --- | --- | --- | --- |
| 1 | 0.100 | 0.100 | 2.0 × 10⁻³ |
| 2 | 0.200 | 0.200 | 4.0 × 10⁻³ |

Both rate = k[A] and rate = k[B] fit (k = 2.0 × 10⁻² s⁻¹ either way). The hidden law is one of the two, about half the time each. Students pick trial 3 from five plans and predict its rate under each law; they can run it only when the plan tells the laws apart and both predictions are right.

| Plan for trial 3 | [A] (M) | [B] (M) | If rate = k[A] | If rate = k[B] | Tells them apart? |
| --- | --- | --- | --- | --- | --- |
| Double [A] only | 0.200 | 0.100 | 4.0 × 10⁻³ | 2.0 × 10⁻³ | Yes, [B] held constant |
| Double [B] only | 0.100 | 0.200 | 2.0 × 10⁻³ | 4.0 × 10⁻³ | Yes, [A] held constant |
| Triple [A] only | 0.300 | 0.100 | 6.0 × 10⁻³ | 2.0 × 10⁻³ | Yes, [B] held constant |
| Cut [B] in half only | 0.100 | 0.050 | 2.0 × 10⁻³ | 1.0 × 10⁻³ | Yes, [A] held constant |
| Double both | 0.200 | 0.200 | 4.0 × 10⁻³ | 4.0 × 10⁻³ | No, it repeats trial 2 |

Then the claim: rate = k[A], rate = k[B], rate = k[A][B] (trial 2 would be 4 times trial 1) or "Still can't tell".

## Case 2: a new reaction

Trial 1 is the same in every set: [A] = 0.200 M, [B] = 0.100 M, rate 3.0 × 10⁻⁴ M/s. The hidden law is one of six, about a sixth of the time each. Students run trials that change one concentration (a plan that doubles both is refused with feedback), need at least one that changes only [A] and one that changes only [B], pick each order (0, 1 or 2), then pick k with its units from trial 1.

One seed for each case 2 law, with the case 1 law of the same seed:

| Seed | Case 1 law | Case 2 law | Double [A] only | Triple [A] only | Double [B] only | Triple [B] only | k |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | rate = k[A] | rate = k[A]² | 1.2 × 10⁻³ | 2.7 × 10⁻³ | 3.0 × 10⁻⁴ | 3.0 × 10⁻⁴ | 7.5 × 10⁻³ M⁻¹ s⁻¹ |
| 2 | rate = k[B] | rate = k[B]² | 3.0 × 10⁻⁴ | 3.0 × 10⁻⁴ | 1.2 × 10⁻³ | 2.7 × 10⁻³ | 3.0 × 10⁻² M⁻¹ s⁻¹ |
| 14 | rate = k[A] | rate = k[A]²[B] | 1.2 × 10⁻³ | 2.7 × 10⁻³ | 6.0 × 10⁻⁴ | 9.0 × 10⁻⁴ | 7.5 × 10⁻² M⁻² s⁻¹ |
| 11 | rate = k[B] | rate = k[A][B]² | 6.0 × 10⁻⁴ | 9.0 × 10⁻⁴ | 1.2 × 10⁻³ | 2.7 × 10⁻³ | 1.5 × 10⁻¹ M⁻² s⁻¹ |
| 28 | rate = k[A] | rate = k[A] | 6.0 × 10⁻⁴ | 9.0 × 10⁻⁴ | 3.0 × 10⁻⁴ | 3.0 × 10⁻⁴ | 1.5 × 10⁻³ s⁻¹ |
| 10 | rate = k[B] | rate = k[B] | 3.0 × 10⁻⁴ | 3.0 × 10⁻⁴ | 6.0 × 10⁻⁴ | 9.0 × 10⁻⁴ | 3.0 × 10⁻³ s⁻¹ |

Rates are in M/s. The double [A] only trial is [A] = 0.400 M, [B] = 0.100 M; triple [A] only is 0.600 M and 0.100 M; double [B] only is 0.200 M and 0.200 M; triple [B] only is 0.200 M and 0.300 M.

The k choices, each with feedback:

| Case 2 law | Right k | Right number, wrong units | Order slip | Multiplied instead of divided |
| --- | --- | --- | --- | --- |
| rate = k[A]² | 7.5 × 10⁻³ M⁻¹ s⁻¹ | 7.5 × 10⁻³ M⁻² s⁻¹ | 1.5 × 10⁻³ M⁻¹ s⁻¹ (not squared) | 1.2 × 10⁻⁵ M⁻¹ s⁻¹ |
| rate = k[B]² | 3.0 × 10⁻² M⁻¹ s⁻¹ | 3.0 × 10⁻² M⁻² s⁻¹ | 3.0 × 10⁻³ M⁻¹ s⁻¹ (not squared) | 3.0 × 10⁻⁶ M⁻¹ s⁻¹ |
| rate = k[A]²[B] | 7.5 × 10⁻² M⁻² s⁻¹ | 7.5 × 10⁻² M⁻¹ s⁻¹ | 1.5 × 10⁻² M⁻² s⁻¹ (not squared) | 1.2 × 10⁻⁶ M⁻² s⁻¹ |
| rate = k[A][B]² | 1.5 × 10⁻¹ M⁻² s⁻¹ | 1.5 × 10⁻¹ M⁻¹ s⁻¹ | 1.5 × 10⁻² M⁻² s⁻¹ (not squared) | 6.0 × 10⁻⁷ M⁻² s⁻¹ |
| rate = k[A] | 1.5 × 10⁻³ s⁻¹ | 1.5 × 10⁻³ M⁻¹ s⁻¹ | 1.5 × 10⁻² s⁻¹ (divided by [B] too) | 6.0 × 10⁻⁵ s⁻¹ |
| rate = k[B] | 3.0 × 10⁻³ s⁻¹ | 3.0 × 10⁻³ M⁻¹ s⁻¹ | 1.5 × 10⁻² s⁻¹ (divided by [A] too) | 3.0 × 10⁻⁵ s⁻¹ |

k has 2 significant figures because the rates do.

## In class

- Case 1 is the heart of the lab: before running anything, students say which trial would tell two laws apart and what each law predicts. A plan that changes both concentrations is the common mistake, and the lab explains why it fails.
- Students who finish early can press New reactions for a new pair of hidden laws.
- Nothing is graded, saved or sent. A Lab check with a completion code, like the other virtual labs have, can be added later.
