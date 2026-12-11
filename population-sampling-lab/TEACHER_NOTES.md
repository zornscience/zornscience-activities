# Population Sampling Lab teacher notes

Version: 1.0.0

This is an illustrative teaching model, not real data. The model is deterministic, stateless, and available through module.exports in Node and an event handshake in the browser.

## Answer keys

The answer keys for this lab (worked worksheet runs, Lab check answers and other runs to try) are kept out of this public repository so students cannot look them up. Teachers can request them through https://zornscience.org/contact/.

## Default guided choices

The interface begins with I choose. For reproducible keys, choose A1 through A10, then B1 through B10 in order. This is a documented teacher path, not an automatic student selection. For Random, call randomQuadrat with all previously used cells and index equal to their count. Both paths reveal at 3, 10 and 20 samples. Enter the rounded model estimate at each reveal. Students may enter a different estimate, so compute its error with percentError.

Run five trials (indices 0 to 4) with 20/20 and five with 40/40 in their separate series. Problems use 30/30, five trials each. Each series allows eight trials; reveals lock that series. The two off problem series have identical keys, since both use the same unbiased pond model and stream. A best estimate is a student choice, so it has no single answer key.

## Lab check (`?check=1`)

Assign `https://activities.zornscience.org/population-sampling-lab/?check=1` (add `&lang=es` for Spanish). It always opens run
2026 (it overrides `?seed=`), so every student gets the same meadow and pond. The score counts first tries; Show me appears after two wrong tries and counts as not first-try correct. The
completion code starts with PSLC.

## Interpretation

Random placement removes deliberate preference for dense habitat. A single random estimate can still miss a clump. More quadrats reduce typical sampling error across many samples, but the 20-quadrat estimate need not be closer in every visit. Let students use their actual percent errors.

The simple mark and recapture estimator is nonlinear and can have large outliers or be undefined. Even with random catches its finite estimates can be biased. For a closed pond of 300 fish with 20 marked and 20 recaught, the hypergeometric probability of zero recaptures is about 24%. The mean unrounded estimate among catches with at least one recapture is about 283 fish. Do not substitute zero when R is zero. Larger catches usually reduce central spread and make zero recaptures less common. A raw finite-estimate range is a poor aggregate comparison: the largest possible finite 20/20 estimate is 400, while 40/40 can reach 1600. The statistical test uses the interquartile range of finite estimates relative to each pond and separately counts undefined trials. Five classroom dots may show a different ordering. Do not promise improvement for every seed or series.

Lost marks and avoidance lower typical R and raise estimates across many fixed seeds. Individual pairs can tie or reverse because samples vary. Baseline trials can already overestimate due to the simple reciprocal estimator. Discuss closed population, lasting marks, mixing and equal catch probability. The pond intentionally holds population size fixed to isolate sampling effects.

## Worksheet prompts

1A. Compare your 3-quadrat estimate to your 20-quadrat estimate. Which was closer to the true total? Use your percent errors as evidence.

1B. Compare your "I choose" estimate to your Random estimate. Explain why choosing the quadrats yourself can give a biased estimate.

1C. Why do scientists sample instead of counting every organism?

2A. Describe how your five estimates with M = 20, C = 20 compare to your five with M = 40, C = 40. Use the spread of the dots as evidence.

2B. Explain, in your own words, why the number of marked fish in the second catch (R) tells you about the whole pond.

2C. What would you change to get a more reliable estimate?

3A. How did your estimates change when marks wore off? Explain why.

3B. How did your estimates change when marked fish avoided the net? Explain why.

3C. Name one assumption of mark and recapture and explain what happens if it is false.
