# Magnetic Force Lab: build brief

For whoever builds the page. The science is done: `magnetic-force-lab/model.js` and `tests/unit/magnetic-force-model.test.js`. Do not change a constant, formula, range or sign there. If something in the model looks wrong or awkward, say so instead of changing it. Everything else is yours to design well inside this brief.

- Slug `magnetic-force-lab`, title "Magnetic Force Lab" ("Laboratorio de fuerza magnética"), version 1.0.0, class prefix `zsa-mf-`, root class `zsa-mf`, events `zsa-mf:...`, completion code prefix MFLC, registry id 71, Lab check run 2026.
- For AP Physics 2 and AP Physics C students, ages 15 to 18. Lessons: Physics 2 12.2 Magnetism and Moving Charges (`/science/physics-2/unit-12-magnetism-and-electromagnetism/12-2-magnetism-and-moving-charges/`, the Back link) and 12.3 Magnetism and Current-Carrying Wires (`.../12-3-magnetism-and-current-carrying-wires/`). Physics C 12.2 and 12.3 links will be added by Claude. On the site write "Physics 2" and "Physics C", never "AP" in titles or addresses.
- Build gate (README): PhET has magnet, compass and electromagnet sims, but none found with a charge moving through a uniform field or crossed fields. This lab adds an unknown to find, straight-line graphs, feedback, Spanish and a completion code.

## What makes it good

The owner's words: "High level of effort. High school student friendly. Visually appealing. Friendly UI." and "I want things on my site to look polished and complete, not something AI threw together." Model the look on `crucible-oxide-lab`, `photoelectric-lab` and `mission-planner`: one large dark stage, real objects with depth and soft light, a narrow task card beside it on a laptop and under it on a phone.

1. The stage is the star. A student can do something in the first five seconds without reading instructions.
2. Predict, then run, then compare. Each part opens with one prediction. Picking an answer runs the experiment. Nothing is scored, and a wrong prediction is met with curiosity: what they picked, what happened, and why, in two short sentences.
3. One task on screen at a time, at most about 35 words of text in the task card. Extra help sits behind "Show me how".
4. The control, the moving object and the result are visible together at 1366x768, 390x844, 360x640 and 844x390.
5. Color is tied to meaning everywhere (arrows, sliders, text, graph): velocity, magnetic field, electric field and force each have one color plus a letter or shape, so nothing rests on color alone.
6. Feedback names the mistake and the next move. No points, no timer pressure, no confetti storm. A small, satisfying flash when a beam hits its mark is right.
7. Everything works by touch, mouse and keyboard. Sliders and steppers, not typing. Reduced motion draws the finished path at once.
8. Plain words a 15-year-old uses. Short sentences. No em or en dashes.

## The five parts (a track at the top; any part can be opened at any time)

**1. Steer it.** A vacuum chamber seen from above: entrance in the middle of the left wall, a gun on the left, a detector strip with a centimeter scale along the left wall, the field drawn as × (into the page) or • (out of the page) whose density or brightness grows with B. Start: a proton, 2.0 × 10⁶ m/s, 0.5 T into the page. Prediction: "Which way will the proton bend?" Up / Straight / Down. Then free play: particle (proton, H⁻, alpha, neutron), speed, field strength, a button that flips the field, Fire. The particle glows and leaves a trail. The velocity arrow and the force arrow ride along with it, always at right angles. A readout shows that the speed never changes. The last four trails stay, dimmed, with a Clear button. Challenge: three targets on the detector strip (`TARGETS`, `onTarget`), lit when hit. Two quick questions, each answered by running it: what happens to the radius at twice the speed, and what the neutron does and why.
   The right-hand rule, in exactly the lessons' words: "Point your fingers along v. Turn your hand until you can curl them toward B. Your thumb points along F." For a negative charge, reverse it once at the end. Spanish, as on the live lesson: "Apunta los dedos en la dirección de v. Gira la mano hasta que puedas doblarlos hacia B. El pulgar apunta en la dirección de F." Draw it clearly or leave the drawing out; a confusing hand is worse than none.
**2. Name Ion X.** Same chamber, B locked at 1.00 T into the page, a mystery ion with charge +e, five speeds (`ION_SPEEDS`, `ionShot`). Each shot adds a row: v, landing distance, radius, half-circle time. After three shots a graph of r against v grows point by point with its best-fit line. Checks: the radius from the landing distance, the mass from one shot, the mass from the slope (in kg, then u), then pick the ion from a small table of seven (`IONS`). Surprise question: you doubled the speed, so what happened to the time for the half circle? It stays the same, and the student's own table shows it.
**3. Only one speed gets through.** Two charged plates, E down, B into the page, a slit and a screen that shows the miss in millimeters. Known beam 2.0 × 10⁵ m/s, B = 0.20 T. Prediction: with E at zero, which way does the positive ion go? Then tune E until it passes the slit. Force arrows for qE and qvB grow and shrink with the sliders, drawn to one scale. Then swap in Ar²⁺ and Cl⁻ at the same settings: still straight. Then Beam Y, one unknown speed: find the E that goes through at three or more field strengths, graph E against B, read v from the slope. One question on where a faster ion bends.
**4. Around a wire.** A wire seen from its end with a ring of small compasses that turn to follow the field (`wireDirection`). Practice wire: 10 A out of the page. Prediction: which way does the compass to the right of the wire point? Flip the current and watch all of them turn. Then Wire X: drag the sensor (or step it with buttons and arrow keys) to seven distances (`DISTANCES`, `wire`), record B in μT, and compare the graph of B against r with B against 1 ÷ r. Pick the straight one and find the current from its slope.
**5. Explain it.** The claim, evidence and reasoning builder used by the other labs (`zsa-labkit.js`): "A magnetic force bends the particle all the way around, but its speed never changes. Why?" Evidence comes from the student's own rows. Then a summary, Copy my data and Try a new run.

Mistake choices for every calculation are in the model (`ionSteps`, `selectorSteps`, `slopeSpeed`, `wireSteps`, `slopeCurrent`). Each wrong choice gets its own short feedback.

## Lab check (`?check=1`)

Five questions through `zsa-labcheck.js`, filled from run 2026 like `work-energy-lab/labcheck.js`: (1) the direction of the force on a negative ion moving right with B out of the page, (2) Ion X's mass from one shot at the run's `cv`, (3) the half-circle time at twice that speed, (4) the E that lets the known beam through at the run's `cB`, (5) Wire X's current from one reading at `cr`. Keep the answers out of every public file.

## Done means

- English and Mexican Spanish in `data.js`, complete, using SPANISH_TERMS.md and the live lesson terms: campo magnético, entra a la página, sale de la página, regla de la mano derecha, rapidez, selector de velocidad, radio, cable, corriente, detector, rendija, placas. Decimal points in both languages. "sen θ" in Spanish.
- Registered everywhere a lab is: `shared/zsa-codes.js`, `shared/zsa-locales.js`, TEACHERS.md, README.md, SPANISH_TERMS.md, `tools/about-data.js`, `tools/seo-pages.js`, the landing page card under Physics, `home-es.js`, sitemap, `thumb.webp`, and the counts the tests pin. Use the repository's own tools to write generated parts.
- Tests: `tests/unit/magnetic-force-lab.test.js` (strings, choices always distinct over many runs, wiring), `tests/unit/magnetic-force-labcheck.test.js`, `tests/e2e/magnetic-force-lab.spec.js` and `tests/e2e/magnetic-force-labcheck.spec.js` in both languages: a whole run of each part, wrong answers, keyboard only, touch drag, reduced motion, 320x640, 360x640, 390x844, 844x390 and 1366x768 with no sideways scroll and no clipped or overlapping labels, axe-core on every part. Never loosen or skip an existing test.
- House rules in `shared/README.md` and `tests/unit/static.test.js`.
