# Nuclear Stability Model

Version: 1.2.2

Version 1.2.2: dragging a proton or neutron ignores a second finger. Nothing else changes.

Chemistry Unit 1. Students add and remove protons and neutrons to build a nucleus and see, at each step, which element it is, its nuclide symbol and hyphen name, and whether it is stable or radioactive. A chart of neutrons against protons marks all 45 stable nuclei of the first 20 elements (the band of stability) and rings the student's nucleus. It fills the guide's lab gap for "use a virtual model to compare nucleus stability as protons and neutrons are added or removed" (the role of the PhET Build an Atom simulation), with English and Mexican Spanish. With `?check=1`, a five-question Lab check gives a completion code (NSLC). Only the Lab check issues a completion code.

## Content

- Range: 0 to 20 protons (hydrogen to calcium) and 0 to 30 neutrons. Buttons and typed numbers, clamped to the range.
- Stable list (`model.js`): the stable nuclides of Z = 1 to 20 from the IUPAC isotopic compositions and NUBASE2020. Calcium-48 is listed as radioactive (it decays very slowly by double beta decay). Every other combination is radioactive.
- Messages: stable; radioactive with too many neutrons (more than any stable isotope of that element); radioactive with too few neutrons; radioactive in a gap between stable isotopes (for example potassium-40); no element (no protons). Changing the proton count announces the new element.
- Six challenges with Check, Hint and Show me (after two wrong checks): carbon-12, the first radioactive carbon (carbon-14), carbon-12 plus a proton (nitrogen-13), a heavier stable oxygen (oxygen-17 or oxygen-18), the only stable fluorine (fluorine-19), the heaviest stable argon (argon-40). A summary lists the big ideas and the first-try count.
- The model does not show decay rates or decay products, and says so in Model details. Decay is taught on the Nuclear Stability and Nuclear Energy lesson.

## Lab check (`?check=1`)

`?check=1` opens the Lab check panel below the lab; without it the panel is a closed Lab check section and the lab works as before. Five multiple-choice questions, each with a Set up the lab button that puts a fixed number of protons and neutrons in the nucleus (it does not touch the challenges, and the student then uses the lab's own buttons). Each wrong choice is what the lab shows after a common wrong move, with its own feedback. Every number and name comes from `model.js` and the lab's own name, label and Neutrons per proton formats through `labcheck.js`, so no answer is written in the page:

| # | Id (code stat) | Setup | Student steps | Right answer | Wrong choices |
| --- | --- | --- | --- | --- | --- |
| 1 | `ratio` Neutrons per proton | lithium-6 (3 p, 3 n) | + one neutron, read Neutrons per proton | 1.33 | 0.75 (protons per neutron), 1.00 (before the neutron), 2.33 (mass number per proton) |
| 2 | `band` The band of stability | potassium-36 (19 p, 17 n) | add neutrons until the label says Stable | 1.05 (potassium-39) | 1.00 (potassium-38, equal numbers, Radioactive), 0.89 (the start), 2.05 (mass number per proton) |
| 3 | `beta` Beta decay makes a new element | magnesium-27 (12 p, 15 n) | remove a neutron, add a proton | Aluminum-27 (Stable) | Magnesium-26 (Stable), Aluminum-28 (Radioactive), Sodium-27 (Radioactive) |
| 4 | `positron` Too few neutrons | oxygen-15 (8 p, 7 n) | try each change | a proton changes into a neutron (positron emission), giving nitrogen-15 | beta decay (fluorine-15), losing a neutron (oxygen-14), alpha decay (carbon-11), all Radioactive |
| 5 | `chain` Decay until stable | silicon-32 (14 p, 18 n) | beta decays until Stable | Sulfur-32 (Stable) | Phosphorus-32 (Radioactive), Silicon-30 (Stable), Sulfur-34 (Stable) |

No question uses a challenge's nucleus, so the Lab check does not give the challenges away. The shared runner gives Check, Show me after two tries, Previous, Next and Start over, and after the last question the first-try score and the completion code, for example `NSLC-03EV-SG02-2K8H-0B0D-J` (4 of 5 right on the first try, Show me once, November 30, 2026). The code is registry id 43, an extended id (`claude/lab-check-code-format-brief.md`). Teachers read it at activities.zornscience.org/check/. The EN / ES links reload the page, so the Lab check is built in the page language. There are no printed Lab check sheets for this lab.

## Misconceptions addressed

- Adding a neutron changes the element (it changes only the isotope; protons decide the element).
- Equal numbers of protons and neutrons are always stable (argon-40 and calcium-44 need extra neutrons; beryllium-8 is radioactive).
- Stability depends only on the neutron to proton ratio (potassium-40 sits between two stable isotopes and is radioactive).

## Keyboard and screen readers

Native buttons and number inputs. Every change is announced in a polite live region. The nucleus drawing and the chart have text alternatives that give the counts and status, and status is never shown by color alone (text badge, symbol, and a dashed ring for radioactive).

## Files

`index.html`, `data.js` (challenges, the Lab check questions and every string with its Mexican Spanish; Node testable), `model.js` (stable nuclides, classification; Node testable), `lab.js` (answers the Lab check's `zsa-ns:request-lab` event), `labcheck.js` (the Lab check: fills the questions from the model and hands them to `../shared/zsa-labcheck.js`), `lab.css`, `share.js`. The Lab check also uses `../shared/zsa-codes.js` and `../shared/zsa-labcheck.css`.

## Mexican Spanish

Terms follow the Style Kit glossary: núcleo, protón, neutrón, número de masa, número atómico, símbolo nuclear, estable, radiactivo (not radioactivo), decaer, banda de estabilidad, isótopo. Element names are the standard Spanish names (flúor, argón, potasio). Sentences that start with an element name put the article first ("El carbono-14 es radiactivo"), so the name stays lowercase.

The Lab check adds: decaimiento beta and decaimiento alfa (Style Kit section 6), emisión de positrones (new, see `SPANISH_TERMS.md`), lectura for readout and etiqueta for the label, as in the lab.

## Changelog

- 1.2.1: The Band of stability chart is on demand in Explore (a Show chart / Hide chart button, `aria-expanded`); it opens by itself in Challenges and with `?check=1`. New strings: Show chart / Mostrar gráfica, Hide chart / Ocultar gráfica.
- 1.2.0: Teen-friendly look, no change to the science, the challenges or the Lab check questions. The nucleus sits on a dark stage and glows green when stable and shakes with an orange glow when radioactive (the Stable / Radioactive label still carries the status, and the shake and glow stop with reduced motion). Particles have shading. Large red and gray + and - buttons. The chart is dark with a soft band through the stable nuclei and a pulsing ring for the student. One line under the title says what the glow means. Challenges stay in view beside the model on a computer, and on a phone the challenge sits right under the + and - buttons. Two modes: Explore (free play, the default) and Challenges (`?mode=challenges` opens it directly). The red and gray balls beside Protons and Neutrons can be dragged into the nucleus (a tap adds one), and a particle dragged out of the nucleus removes one; the + and − buttons and the number boxes stay for keyboard, touch and screen readers. The two numbers (Mass number, Neutrons per proton) are one small line. New strings: Explore / Explorar, Mode / Modo, and a shorter glow tip. A finished challenge flashes green in the list. The chart sits beside the model and the challenge is one compact strip above it, so the nucleus, the buttons, the challenge and the chart are on one screen on a computer (the chart heading is now an h2 in its own card). New string: the glow tip (English and Spanish in `data.js`). Completion codes now carry version 1.2.
- 1.1.0: Lab check (`?check=1`): five questions on the neutron to proton ratio, the band of stability, beta decay, a nucleus with too few neutrons and a chain of beta decays, with an NSLC completion code (registry id 43). The lab is unchanged without `?check=1` apart from the closed Lab check section.
- 1.0.0: First release.
