# Reaction Energy Lab

Version: 1.3.5

Version 1.3.5: typed answers can be written the usual ways. 3.60 x 10^-3, 3.60*10^-3 and 3.60 × 10⁻³ are read like 3.60e-3, and −1,420 (with a typeset minus and a comma for thousands) like -1420. Before, they were marked wrong. A decimal comma (−890,3) is still not accepted, and the feedback now says to use a decimal point. The reader is one shared file, `shared/zsa-number.js`. The questions, answers and tolerances did not change.

The energy axis, grid, arrows and pathway labels use system colors. The catalyst path stays dashed and the reaction stage is still described in words.

Version 1.3.3 drag the ball along the energy curve to set the reaction progress (the slider and Run reaction still work, and a finger on the ball does not scroll the page).

Version 1.3.2: Copied and downloaded numbers have 6 significant digits, where they had up to 17.

Version 1.3.1 labels the energy diagram's x axis "Camino de reacción" in Spanish, the Style Kit glossary term, instead of "Trayectoria de la reacción". Nothing else changed.

Version 1.3.0 adds a Cooling curve mode, next to Heating curve (`?mode=cooling`). A pure liquid, water or lauric acid, cools in a bath: temperature against time, a reading every 20 s, a flat freezing segment, then the solid cooling. The curve code comes from the Freezing Point Depression Lab (`freezing-point-lab/model.js`, `curve()`): Newton's law of cooling toward the bath, and an optional supercooling dip that is held at one reading before the curve jumps back up to the freezing point. Two changes for a pure substance: the flat segment does not drift, and it lasts as long as the bath takes to carry away the heat of fusion at a steady rate, 60 s per gram (5 g, 10 g or 20 g give 300 s, 600 s or 1200 s; with supercooling a little less, because the jump back up uses some heat of fusion). Water starts at 20.0 °C in an ice and salt bath at −10.0 °C and freezes at 0.0 °C; lauric acid starts at 70.0 °C in water at 20.0 °C and freezes at 43.8 °C. The student plays the run (Play, Reset, Skip to the end and a time slider; with reduced motion Play shows the whole run), then labels segments A, B and C by tapping them on the graph or with the three segment buttons: each tap gives the next label, kinetic energy changing, potential energy changing, no label. Check marks each segment right or not yet. The supercooling dip is marked but not labeled, because the jump back up is both at once (crystals form, so PE drops, while the temperature rises). Nothing is typed. The Data table (Copy data, Download CSV) holds the readings shown so far with each reading's segment and the student's label. The mode has its own Lab check, the Cooling curve Lab check (prefix `CCLC`, registry id 46 in `shared/zsa-codes.js`; `?mode=cooling&check=1` opens it): five questions (lauric acid's freezing point, the segment labels, energy on the flat segment, reading the freezing point past a supercooling dip, twice the mass), filled from `chem.js` (`M.cooling`) by `labcheck.js`. The RLC Lab check, its five questions and the codes already earned are unchanged; the page shows only the check for the mode it is in. New Spanish terms are in `../SPANISH_TERMS.md`. The rest of the lab is unchanged.

Version 1.2.1 works in older school browsers that lack Object.hasOwn (Safari before 15.4, Chrome before 93): its own-key lookups use Object.prototype.hasOwnProperty.call instead. Nothing else changes.

Version 1.2.0 adds a Lab check: five multiple-choice questions answered while using the lab (ice warmed through melting, steam condensing, Hess's law with reverse and multiply, bond enthalpies for methane, and dissolving KOH), with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `RLC`, registry id 28 in `shared/zsa-codes.js`). `?check=1` opens it; without it the Lab check is a closed section below the Data table and the lab works as before. Set up the lab switches to the question's mode and settings through the `zsa-re:request-lab` event in `lab.js`, which also hands over the lab's number formats; it always sets the Chemistry course (per-gram constants and kJ), because the lesson links open the lab in the AP course. For that, the course in `lab.js` is now a `let` instead of a `const`; a page loaded with or without `?course=chem` behaves as before until Set up the lab is pressed. The setup never presses Check, Start process or a Hess control, leaves the bond tallies, the prediction and the Hess multipliers and reversals at their fresh values, and never uses the Energy diagram or Stoichiometry modes, so the answers that wait for Check stay hidden. `labcheck.js` fills every number in the questions from `chem.js` (through `zsa-re:request-model`) for each setup, so no answer is written in the code. The questions are in `data.js` (`check`), in English and Mexican Spanish. The printed Lab check sheet and key are `claude/chem-reaction-energy-lab-check.pdf` and `claude/chem-reaction-energy-lab-check-key.pdf`. The rest of the lab, its science and its own Check buttons are unchanged.

Version 1.1.1 stops the lab from showing answers before the student presses Check. In Stoichiometry, the Calculation steps (with the final q) now appear only after Check, and in Energy diagram the ΔH, Ea and exothermic or endothermic readout appears only after the Check in Read and sketch. Until then those areas are hidden, with no empty box left behind. Changing an input, a reaction, the substance, the catalyst or the mode clears them again, and switching language reloads the page, which also starts before Check. The Data table, Copy data and Download CSV, the science and all Spanish wording are unchanged.

Version 1.1.0 adds lab bench drawings in the dark bench look of the other virtual labs. The energy diagram sits on a reaction pathway bench: a ball rides the curve (the catalyst curve when Catalyst is checked), moved by a Reaction progress slider or played by Run reaction, and a status line names each stage (reactants, climbing the barrier, activated complex, downhill, products). Bond Enthalpies has a bond model: Break bonds pulls the reactant atoms apart (bonds fade) and Form bonds builds the product molecules (new bonds appear), while two bars compare the energy absorbed breaking bonds with the energy released forming them. The bars show no numbers, so the bond tallies stay the student's work, and the Data table, Check and Show answer are unchanged. On a narrow card the model runs top to bottom so the atoms keep a readable size. Heating curve has a flask with a thermometer on a hot plate (a cold plate when cooling): it shows ice, melting ice, liquid water, boiling water or steam, and the thermometer reads the temperature of the particle view, following Play, Reset and the time slider. Every drawing has a text alternative, and the stages are announced. With reduced motion, Run reaction and the bond buttons jump to their end and nothing moves. The chemistry, calculations, data tables, Copy data and Download CSV, tabs and the other modes are unchanged.

Version 1.0.4 improves keyboard and screen reader access. The data table was inside two nested scroll regions, which made two Tab stops with the inner focus ring clipped; it is now one labelled, focusable region. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.0.3 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.0.2 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

ZornScience, CC BY-NC-SA 4.0. Open `index.html` through a static server. No build step or runtime dependencies. All assets, including Inter, are local. The activity makes no API or tracking requests and uses no accounts, cookies, or browser storage. CSV and clipboard actions run only when requested.

AP Chemistry 6.1, 6.2, 6.5, 6.6, 6.7, 6.8 and 6.9. Chemistry: PE Diagrams, Heating & Cooling Curves, Heat of Formation Calculations, Hess's Law. Calorimetry, entropy and Gibbs energy remain outside this activity.

## Files

| File | Purpose |
| --- | --- |
| index.html | CSP, version, shared header, dialogs, eight tab panels, exports, the two Lab check mounts and footer |
| chem.js | DOM-independent lesson constants, calculations, misconception checks, formatting and safe lesson URLs |
| data.js | Complete Mexican Spanish dictionary configured through shared zsa-i18n, and the Lab check questions (`check` and the Cooling curve `coolCheck`, `zsa:request-data` event) |
| labcheck.js | Lab check: fills the questions from `chem.js` and the lab's number formats, then runs them with `../shared/zsa-labcheck.js` |
| lab.js | Controls, SVG diagrams, particles, challenges, tables, keyboard navigation, local exports and the Lab check setup (`zsa-re:request-lab` event) |
| bench.js | The reaction pathway ball, the bond model and the flask (`zsa-re:request-bench` event) |
| lab.css | Activity layout, responsive controls, focus and reduced motion |
| README.md | Parameters, lesson presets and model notes |
| TESTING.md | Automated checks and manual verification |
| ../tests/unit/reaction-energy-lab.test.js | Numeric lesson examples and model invariants |
| ../tests/e2e/reaction-energy-lab.spec.js | Workflows, misconceptions, accessibility, export, settings and screenshots |
| ../tests/unit/reaction-energy-labcheck.test.js | Lab check numbers from the model, Spanish, the RLC registry entry and the setup hook |
| ../tests/e2e/reaction-energy-labcheck.spec.js | The whole Lab check answered in the browser in English and Spanish, layout and axe |
| ../tests/unit/reaction-energy-cooling.test.js | Cooling curve model, segment labels, the CCLC questions, Spanish and registry entry |
| ../tests/e2e/reaction-energy-cooling.spec.js | Cooling curve mode and its Lab check in the browser in English and Spanish, tapping, export, phone layout and axe |
| ../SPANISH_TERMS.md | Activity vocabulary additions |

The shared files are reused without changes; the Lab check also loads `../shared/zsa-codes.js`, `../shared/zsa-labcheck.js` and `../shared/zsa-labcheck.css`. `chem.js` exports CommonJS for tests. In the browser, dispatch `zsa-re:request-model` on the activity root with `detail.receive(api)` to receive the same API. No global model is created.

## Parameters

All parameters combine. Unknown modes and identifiers, nonfinite numbers, and values outside the listed ranges fall back to defaults. `from` is accepted only for HTTPS on exactly `zornscience.org`, without credentials or a nondefault port. Invalid lesson sources are removed from the current URL.

| Parameter | Values and default |
| --- | --- |
| mode | diagram (default), process, heating, cooling, stoich, bonds, formation, hess |
| rxn, process | koh (default), coldpack, condensation, frost, ch4 |
| rxn, stoich | ch4 (default), h2, nh3 |
| rxn, bonds | hcl (default), ch4, nh3 |
| rxn, formation | caco3 (default), ch4, c3h8, ethanol (unknown formation enthalpy) |
| set, hess | co (default), so3, c2h2, h2o, diamond, 2co |
| r, p, peak | 0 to 300; defaults 120, 180, 250. The peak is raised if needed to reach both endpoints. |
| catalyst | 1 adds the lower dashed curve; default off |
| mass | Heating sample, 1.0 to 100.0 g; default 15.0 |
| start, end | Heating temperatures, −20 to 120 °C; defaults −20 and 120 |
| startPhase, endPhase | auto (default), ice, liquid, steam. Incompatible phases reset to auto. |
| course | chem uses kJ, PE diagram, J/g phase heats and Chemistry formation wording. Default AP uses kJ/mol<sub>rxn</sub> and molar phase heats. |
| substance | Cooling curve: water (default) or lauric |
| coolMass | Cooling curve sample: 5, 10 (default) or 20 g |
| supercool | 1 adds the supercooling dip to the cooling curve; default off |
| lang | es selects Mexican Spanish; default English |
| from | Safe lesson URL. The back link follows the selected language, preserving query and fragment. |
| embed | 1 uses the shared embedded layout and hides site chrome |

Changing modes or controls updates the URL. Language links keep these settings and load a fresh activity, clearing answers, bond tallies, Hess transformations and playback. The standard Share dialog shares the fresh activity address and language only, matching the other labs.

At 0 °C, use ice → liquid for melting and liquid → ice for freezing. At 100 °C, use liquid → steam for boiling and steam → liquid for condensation. The automatic endpoint is liquid at both 0 °C and 100 °C. This avoids including an unrequested plateau. Playback adds or removes heat at 500 J/s; the time slider can jump ahead.

## Lesson presets

Prefix every query with `/reaction-energy-lab/?`.

| Lesson | Query |
| --- | --- |
| AP 6.1 | mode=process&rxn=koh |
| AP 6.2 | mode=diagram&r=120&p=180&peak=250 |
| AP 6.5 | mode=heating |
| AP 6.6 | mode=stoich&rxn=ch4 |
| AP 6.7 | mode=bonds&rxn=hcl |
| AP 6.8 | mode=formation&rxn=caco3 |
| AP 6.9 | mode=hess&set=co |
| Chemistry PE Diagrams | mode=diagram&r=50&p=20&peak=110&course=chem |
| Chemistry Heating & Cooling Curves | mode=heating&mass=15.0&course=chem |
| Chemistry Heat of Formation Calculations | mode=formation&rxn=ch4&course=chem |
| Chemistry Hess's Law | mode=hess&set=h2o&course=chem |
| Molar melting example | mode=heating&mass=36&start=0&end=0&startPhase=ice&endPhase=liquid |
| Condensing example | mode=heating&mass=25&start=100&end=100&startPhase=steam&endPhase=liquid&course=chem |
| Ice warming example | mode=heating&mass=15&start=-10&end=40&course=chem |
| Spanish catalyst example | mode=diagram&r=50&p=20&peak=110&catalyst=1&course=chem&lang=es |

## Student answers

Bond and formation Data tables mirror student entries and clear when the reaction changes. Bond Check gives row feedback; Show answer becomes available after an incorrect Check. Process results, energy direction and thermometer changes appear only after a prediction and the process has finished. Switching reactions or modes clears the prediction.

Only the Lab check issues a completion code. The lab's own Check buttons, Show answer and the exports do not.

The complete 1.00 g water curve is a graph-only reading challenge. Phase names and endpoint temperatures in the sample Data table appear after Check. Segment calculator results all use J, with the Data table also showing kJ. Numerical constants and course conventions are unchanged.

## Model and rounding notes

Calculations retain unrounded values. Most readouts use 3 significant figures. Ammonia stoichiometry uses 2 significant figures because its supplied ΔH is −92 kJ/mol<sub>rxn</sub>. Formation constants and Hess step energies preserve their supplied decimal places. Tables exported as CSV retain unrounded numeric results where a calculated result is present. Scientific notation uses multiplication and superscripts in the interface. ASCII signs and notation remain accepted in answer fields, alongside real minus signs and superscript exponents.

The supplied water equivalences are rounded independently: 6.01 kJ/mol / 18.02 g/mol is 333.5183 J/g, rather than 334 J/g; 40.7 kJ/mol / 18.02 g/mol is 2258.6016 J/g, rather than 2260 J/g. AP uses the supplied molar values; Chemistry uses the supplied per-gram values. The steam heat capacity, 2.01 J/(g·°C), is identified as absent from the lessons.

| Example | AP result before display rounding | Chemistry result before display rounding |
| --- | --- | --- |
| Melt 36.0 g at 0 °C | 12.0066592675 kJ → 12.0 kJ | 12.024 kJ → 12.0 kJ |
| Condense 25.0 g at 100 °C | −56.4650388457 kJ → −56.5 kJ | −56.5 kJ |
| Freeze 40.0 g at 0 °C | −13340.7325194 J → −1.33 × 10⁴ J | −13360 J → −1.34 × 10⁴ J |
| 15.0 g ice, −10.0 to 40.0 °C | 7819.77469478 J → 7.82 × 10³ J | 309 + 5010 + 2508 = 7827 J → 7.83 × 10³ J |
| 50.0 g water, 80.0 °C to steam at 100 °C | 117110.077691 J → 1.17 × 10⁵ J | 4180 + 113000 = 117180 J → 1.17 × 10⁵ J |

These are the only course-dependent departures from the requested examples. Tests explicitly check both conventions. All other requested diagram, stoichiometry, bond, formation and Hess values agree. CH₄ uses the lesson's molar mass 16.04 g/mol, rounding 12.01 + 4(1.008) = 16.042. Other stoichiometry masses are calculated directly from H 1.008, C 12.01, N 14.01 and O 16.00. Water's 18.02 g/mol is used only for the molar heating-curve calculation.

The catalyst peak is an illustrative lower barrier, 45% of the excess above the higher endpoint. It never changes the endpoint energies. Process thermometers are qualitative except KOH's supplied 21.0 to 34.5 °C. Particle counts and motion are illustrative, not a molecular simulation. Plateaus change particle spacing at fixed temperature; slopes change motion speed with temperature. A to E keep their letter assignments on cooling, traversed in reverse order.

## Vocabulary

All activity vocabulary additions are listed in the Reaction Energy Lab sections of `../SPANISH_TERMS.md`. Required lesson terms follow Style Kit 1.6, sections 1, 4, 5, 6 and 7. No shared or WordPress files are changed.
