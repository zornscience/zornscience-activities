# Nuclear Stability Model

Version: 1.0.0

Chemistry Unit 1. Students add and remove protons and neutrons to build a nucleus and see, at each step, which element it is, its nuclide symbol and hyphen name, and whether it is stable or radioactive. A chart of neutrons against protons marks all 45 stable nuclei of the first 20 elements (the band of stability) and rings the student's nucleus. It fills the guide's lab gap for "use a virtual model to compare nucleus stability as protons and neutrons are added or removed" (the role of the PhET Build an Atom simulation), with English and Mexican Spanish.

Version 1.0.0 is the first release.

## Content

- Range: 0 to 20 protons (hydrogen to calcium) and 0 to 30 neutrons. Buttons and typed numbers, clamped to the range.
- Stable list (`model.js`): the stable nuclides of Z = 1 to 20 from the IUPAC isotopic compositions and NUBASE2020. Calcium-48 is listed as radioactive (it decays very slowly by double beta decay). Every other combination is radioactive.
- Messages: stable; radioactive with too many neutrons (more than any stable isotope of that element); radioactive with too few neutrons; radioactive in a gap between stable isotopes (for example potassium-40); no element (no protons). Changing the proton count announces the new element.
- Six challenges with Check, Hint and Show me (after two wrong checks): carbon-12, the first radioactive carbon (carbon-14), carbon-12 plus a proton (nitrogen-13), a heavier stable oxygen (oxygen-17 or oxygen-18), the only stable fluorine (fluorine-19), the heaviest stable argon (argon-40). A summary lists the big ideas and the first-try count.
- The model does not show decay rates or decay products, and says so in Model details. Decay is taught on the Nuclear Stability and Nuclear Energy lesson.

## Misconceptions addressed

- Adding a neutron changes the element (it changes only the isotope; protons decide the element).
- Equal numbers of protons and neutrons are always stable (argon-40 and calcium-44 need extra neutrons; beryllium-8 is radioactive).
- Stability depends only on the neutron to proton ratio (potassium-40 sits between two stable isotopes and is radioactive).

## Keyboard and screen readers

Native buttons and number inputs. Every change is announced in a polite live region. The nucleus drawing and the chart have text alternatives that give the counts and status, and status is never shown by color alone (text badge, symbol, and a dashed ring for radioactive).

## Files

`index.html`, `data.js` (challenges and every string with its Mexican Spanish), `model.js` (stable nuclides, classification; Node testable), `lab.js`, `lab.css`, `share.js`.

## Mexican Spanish

Terms follow the Style Kit glossary: núcleo, protón, neutrón, número de masa, número atómico, símbolo nuclear, estable, radiactivo (not radioactivo), decaer, banda de estabilidad, isótopo. Element names are the standard Spanish names (flúor, argón, potasio). Sentences that start with an element name put the article first ("El carbono-14 es radiactivo"), so the name stays lowercase.
