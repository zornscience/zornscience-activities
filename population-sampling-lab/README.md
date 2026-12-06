# Population Sampling Lab

Version: 1.5.0

Standalone Grade 9 Biology activity for the Population Sampling lesson. This is an illustrative teaching model, not real field data. It uses only its own files and the shared site chrome. There are no runtime dependencies on other activity folders, remote resources, accounts, saved answers, or runtime requests. An optional Lab check (`?check=1`) gives a completion code (PSLC); nothing is stored.

## Ladybug Quadrat Lab

Open the second tab directly with `/population-sampling-lab/#ladybug-quadrat` in English or `/population-sampling-lab/?lang=es#ladybug-quadrat` in Mexican Spanish. Share copies a fresh link to the selected tab in its current language.

Use the reef diagram for the pre-lab on pages 1 and 2 of *Quadrat Sampling and Mark/Recapture Lab*. The container and centimeter ruler support both pairs of measurements on page 2. Page 3 uses three unique random samples. Finish the estimate, actual population, percent error and the quadrat questions on page 6. Students keep all measurements, counts and calculations on the paper worksheet.

The covered container is one snapshot. Every center is assigned to one cell, and the outlined close-up shows neighboring specimens at the boundary. Students can toggle center markers or read the individual locations. The ruler close-up exposes its aligned tick in text for assistive technology. After three draws, students can reveal the census. A confirmed fresh run clears the draws and reveal while keeping the same snapshot.

Both tabs retain their work while switching in the same visit. After opening the ladybug tab, language switches also keep the visit in memory. Reloading clears the visit. Use Left and Right or Home and End to move focus between the top-level tabs, then Enter or Space to open the focused tab.

## Population Sampling

Students sample a clumped meadow, compare small and large pond catches, test two failures of mark and recapture. Each investigation has read-only trial tables. Students record results and answer questions on the teacher's own worksheet; the activity has no worksheet, prompts or copy button. The numeric estimate fields are the only writing controls.

The meadow contains 100 quadrats of 4 m² in a 20 m by 20 m field. Six to nine Gaussian clusters distribute 480 to 720 plants. Only sampled cells show plants or counts. Hatched habitat cells suggest possible clumps without displaying outside counts. Both placement methods retain separate cumulative samples and estimates at 3, 10 and 20 quadrats. Repeated placements are rejected. The same meadow is used throughout the visit.

The pond population is 200 to 400 fish, fixed for the visit. Every trial begins with a fresh unmarked pond of that size. First and second catches sample distinct fish without replacement. Marks lost and net avoidance use the literal probabilities in the brief. Undefined estimates remain recorded and appear as Undefined rather than a zero dot. The true-value line and trial percent errors appear after the student's best estimate is locked. Retained series plots share one horizontal scale for visual spread comparisons.

## Guided series and limits

The small-catch and large-catch series each allow up to eight trials and retain their tables for comparison. This reconciles the requested five small plus five large trials with the eight-trial limit per run. Each problem also has separate off and on series, capped at eight. Switching series preserves this visit's work. A reveal closes that pond series to further trials. The best-estimate box (prefilled with the average of the trials) appears after five trials.

Each catch advances by clicks: catch the first batch, tag and release them (fish mix afterward), catch the second batch, then Next trial. There are no timers, animations or sound. Results never depend on the clock or hidden-tab behavior.

## Seeds and teacher keys

`?seed=NUMBER` normalizes finite numeric values to unsigned 32-bit integers, including zero. Missing, blank and nonnumeric seeds use one `crypto.getRandomValues` draw per visit. That visit seed supplies all model operations. No seed or settings appear in Share. English is the default. `?lang=es` selects Mexican Spanish. Before the ladybug tab is opened, the Population Sampling language controls start a fresh visit.

See TEACHER_NOTES.md for pure Node signatures, stream assignments, reproducible keys for seeds 1 to 6, comparison caveats and worksheet numbering. Model functions have no mutable shared random state.

## Links and embedding

The default lesson backlink is `https://zornscience.org/science/biology/unit-2-populations/population-sampling/`. An explicit `?from=` is accepted only for HTTPS on exactly zornscience.org, without credentials or a port. As in Leaf Disk Lab, Spanish defaults point to the `/es/` lesson twin. That page does not exist yet, so the Spanish backlink and generated About lesson link are provisional pending publication. The catalog title is `Muestreo de poblaciones (needs review)`.

`?embed=1` uses shared embed support and resize messages. Instructions remain available. Navigation chrome, language controls, the backlink, About and footer are hidden.

## Accessibility

The meadow is a logical 10 by 10 ARIA grid with one roving Tab stop. Arrow keys move by meadow coordinates, Home and End move within the row, Enter or Space samples. On phones, each logical row wraps into two groups of five cells to keep every target at least 44 px wide without horizontal scrolling. Sampled plants use triangular leaves; fish have bodies and tails; marks are rings; habitat uses hatching; the true line uses dashes and a direct label. Counts and tables provide exact alternatives to drawings.

Native radios and selects work with the keyboard. Instructions uses a native modal dialog with Escape and focus return. Clipboard fallback is focusable and selectable. Reduced motion has immediate state changes, as does the default interface.

## Lab check

`?check=1` (add `&lang=es` for Spanish) opens a Lab check panel with five questions below the Population Sampling tab and
uses run number 2026 for the whole visit (it overrides `?seed=`), so the meadow, the Random squares and every catch are the ones the
questions quote. Each question has Set up the lab, which opens the investigation (and series) it needs without
counting, catching or answering anything. The score counts first tries; Show me appears after two wrong tries. The
completion code (PSLC, registry id 40) is two characters longer than older codes (see shared/README.md). `labcheck.js` fills
each {slot} from `model.meadow()`, `model.randomQuadrat()` and `model.capture()`, `data.js` holds the questions and their
Spanish, and `../shared/zsa-labcheck.js` runs them. A language switch rebuilds the check in place and keeps its answers.
Without `?check=1` the lab looks as it always has. The Ladybug Quadrat Lab has no Lab check.

## Changelog

- 1.5.0: Adds the Lab check (`?check=1`, completion code PSLC, registry id 40) in English and Mexican Spanish. The models and the
  investigations are unchanged; `data.js` now also exports the check for tests.

- 1.4.1: Works in older school browsers that lack Object.hasOwn (Safari before 15.4, Chrome before 93): its own-key lookups use Object.prototype.hasOwnProperty.call instead. Nothing else changes.
- 1.4.0 adds the bilingual Ladybug Quadrat Lab as a worksheet companion.
- 1.3.0: Removed the Quick Check tab; checks belong on the teacher's worksheet.
- 1.2.0: Removed the in-page worksheet card and copy button. Meadow grid now looks like grass, with dark green stripes for habitat squares and tan squares once counted.
- 1.1.0: Plain-language pass for Grade 9: a "big idea" box per part, squares instead of quadrats, tagged instead of marked, "Off by" instead of percent error, prefilled estimates, three-click catch cycle, fixed catch sizes, simpler prompts and checks.
- 1.0.0: Three bilingual investigations, deterministic population models, worksheet exports, seed keys, knowledge checks, and site registrations.
