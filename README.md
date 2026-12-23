# ZornScience Activities

ZornScience Activities are interactive high school labs and practice for zornscience.org lessons. They run on plain HTML, CSS, and JavaScript, with English and Mexican Spanish where available.

- **Open the activities** at [activities.zornscience.org](https://activities.zornscience.org/).
- **Run the tests** with Node 22 and PHP CLI. Run `npm ci`, `npx playwright install chromium`, and `npm test`. See [TESTING.md](TESTING.md) for PHP extensions and individual test commands.
- **Add an activity** by starting with the closest example or the shared starter. See [Adding an activity](#adding-an-activity).
- **Reuse the materials** under [CC BY-NC-SA 4.0](#license).

Most activities work with no account or tracking. The browser caches the site files for [offline use](#offline-use). ACT Practice has an optional history feature on zornscience.org that stores scores and progress under a practice code and PIN, without asking for a name. See the [ACT Practice History guide](wordpress/zornscience-act-history/README.md).

Some activities give students a completion code to paste into Google Classroom. Teachers check codes at [the code checker](https://activities.zornscience.org/check/). See [TEACHERS.md](TEACHERS.md) and the [completion code format](shared/README.md#completion-codes).

## Layout

```
index.html                 landing page listing the activities, grouped by subject (English and Mexican Spanish), with a search box and a "Pick your class" filter; each card's EN / ES badge and picture are written by tools/build-home.js
home.js                    the landing page's language toggle and links (shared/zsa-i18n.js), its "(en inglés)" notices in Spanish, the card pictures (online only), and the search box and class filter (case and accent blind, nothing saved)
home-lang.js               runs at the end of the landing page's head: with ?lang=es it hides the page until the Spanish is in and starts downloading home-es.js (English does nothing)
home-es.js                 the landing page's Mexican Spanish; only ?lang=es loads it (its address is in index.html inside a <template>, so English visitors never fetch it). If it cannot load, home.js shows the English page with `lang="en"` and a short Spanish notice (`lang="es-MX"`), and the Spanish activity links keep `lang=es`
home.css                   landing page styles (subject sections, the activity card grid and pictures, search and class filter)
favicon.png                ZornScience logo, the landing page icon
.nojekyll                  tells GitHub Pages to serve files as they are (only used when Pages deploys straight from the branch)
sitemap.xml                every listed page in English and Spanish with hreflang alternates (built by tools/build-seo.js)
robots.txt                 points crawlers to sitemap.xml and keeps them out of development folders (built by tools/build-seo.js)
manifest.json, manifest-es.json  install manifests (English and Mexican Spanish); shared/zsa-offline.js points each page at the one for its language
sw.js                      the offline service worker (cache first); its bundle table is written into the published copy by tools/build-site.js
shared/
  README.md                the activity engine and how to make a new activity
  zsa-base.css             design tokens and shared components (scoped to .zsa)
  zsa-activity.css         activity layout and engine components
  zsa-i18n.js              shared English and Mexican Spanish interface and URLs; swaps in the Spanish written into the page (About section)
  zsa-locales.js           which activities open in Spanish (the landing page badges, links and notices; checked by tests/unit/locales.test.js)
  zsa-engine.js            the activity engine
  zsa-track.js, zsa-track.css  the trainers' progress track (the practice engine's pips), drawing stage and animations on right and missed answers
  zsa-embed.js             ?embed=1 mode and zsa:resize messages
  zsa-formula.js           typed equations for practice questions, read as algebra (used by Rearranging Equations Practice)
  zsa-codes.js             completion codes: activity registry, writing and reading codes
  zsa-offline.js           on every page: registers sw.js, asks it to store the page's bundle, and picks the install manifest for the page language
  icons/                   install icons (192 and 512 pixels, and a maskable 512), made from the ZornScience logo
  zsa-about.css            styles for "About this activity" on each activity page (a short intro and related lesson links, written into the page)
  fonts/InterVariable.woff2, Inter-OFL.txt
ion-charge-trainer/        Predicting Ion Charge Trainer, v1.5.5 (element card with a Bohr model that follows each step, and a progress track)
ionic-formula-builder/     Redirect only: the retired Ionic Formula Builder now sends visitors to ionic-reactions/
ionic-reactions/           Ionic Reaction Builder, v3.5.2 (four reaction families, ionic product formulas, automatic balance checks and fullscreen practice)
periodic-table/            Periodic Table reference, v1.3.3 (data built by periodic-table/tools/build-data.js)
periodic-trends/           Periodic Trends Practice, v1.2.4 (questions built from the periodic table's data; comparison cards and the trend drawn on the table)
lewis-vsepr/               Lewis Structure and VSEPR Builder, v1.2.5 (animated building, a 3D shape preview with the bond angle and dipole arrows)
act/                       ACT Practice, v1.12.1 (English, Math, Reading and Science sections and the full ACT; question banks in act/bank-*.js; optional practice codes with PINs, and class sets for teachers)
act-question-generator/    Standalone ACT question generator, v1.2.7 (400 questions each for English, Math, Science; random order, answer reveal, no scores or accounts)
act-science/               Redirect only: ACT Science Practice is now the Science section of act/
wordpress/zornscience-act-history/  WordPress plugin for zornscience.org that stores ACT Practice scores under anonymous practice codes (not part of the static site)
wordpress/zornscience-language/  WordPress plugin for zornscience.org that connects the Spanish pages under /es/ to their English twins: language toggle, Spanish menus and links, hreflang (not part of the static site)
wordpress/zornscience-seo-head/  WordPress plugin for zornscience.org: VideoObject, the home page Organization and WebSite graph, a WebPage node on /es/, and a hreflang fallback (not part of the static site)
wordpress/zornscience-learning-resource/  WordPress plugin for zornscience.org: LearningResource structured data and a By Nick Zorn byline on lessons, units and labs (not part of the static site)
wordpress/zornscience-tutor/  WordPress plugin for zornscience.org: the tutor at /tutor/ (chemistry, physics, and biology; English and Spanish; photos; voice typing). Source imported from the handoff of the version running on the site (not part of the static site)
recall-check/             Recall Check, v1.0.0 (optional 2 minute end-of-lesson card: a timer, a text box for what you remember, a comparison with the lesson's Big Ideas and a box to fix what you missed; the text is never stored, sent or put in the address; English and Mexican Spanish)
cosmology-model/            Cosmology Model, v1.0.0 (set the densities of radiation, matter and dark energy, solve the Friedmann equation with Runge-Kutta, and see the age of the universe and the scale factor into the future; nothing stored; English and Mexican Spanish)
deadline-decoder/           Deadline Decoder, v1.1.0 (pick Early Action, Restrictive Early Action, Early Decision, Early Decision II, Regular Decision, rolling admission or a priority deadline; see if it is binding and a dated plan of what to do by when for up to 6 colleges; nothing stored; English and Mexican Spanish)
test-policy-checker/       Test Policy Checker, v1.0.6 (US map of the ACT and SAT policies of 541 public four-year universities for fall 2027; data from the Google Sheet "ZornScience Test Policies" built by test-policy-checker/tools/build-data.js; English and Mexican Spanish)
sticker-price-vs-your-price/ Sticker Price vs Your Price, v1.1.0 (compare up to 4 colleges: real Illinois colleges' published costs or your own, sticker price, renewable and one-time gift aid, net price, percent covered and a four-year estimate; loans and work-study shown apart; nothing stored; English and Mexican Spanish)
scientific-calculator/     Scientific Calculator Practice, v1.2.11 (independent scientific calculator with six guided exercises; English and Mexican Spanish)
virtual-lab-graphing/      Virtual Lab Graphing Tool, v1.2.9 (student data, scatter plots, linear best fit and graph downloads; English and Mexican Spanish)
gas-laws/                  Gas Laws Sandbox, v1.2.2 (English and Mexican Spanish)
polyatomic-ion-trainer/    Polyatomic Ion Trainer, v2.2.3 (English and Mexican Spanish)
photoelectric-lab/         Photoelectric Effect Lab, v1.0.0 (shine light of any wavelength and brightness on a potassium plate in a phototube and watch the electron counter and speed bar; find the threshold wavelength of a seeded Metal X to 1 nm, change it to the threshold frequency and identify the metal from a table, find the kinetic energy of its electrons with KE = h(ν − ν₀), show that bright light past the threshold frees none, a claim, evidence and reasoning builder, and a Lab check with a completion code (PELC); English and Mexican Spanish)
gas-discharge-lab/         Gas Discharge Tube Lab, v1.0.0 (five known gases in discharge tubes with a spectroscope and a marker; identify two seeded unknown tubes from their lines, find the energy of one photon with c = λν and E = hν, hydrogen's drops to n = 2, a claim, evidence and reasoning builder, and a Lab check with a completion code (GDLC); English and Mexican Spanish)
gas-lab/                   Gas Laws and KMT Lab, v1.2.3 (particle simulation, graphs and investigations)
stoichiometry-coach/       Stoichiometry Coach, v1.1.3 (conversion factor setups with unit cancellation)
apchem-unit1-practice/     AP Chemistry Unit 1 Practice, v1.2.2 (48 original questions across topics 1.1 to 1.8, instant feedback, topic scores; English and Mexican Spanish)
apchem-unit2-practice/     AP Chemistry Unit 2 Practice, v1.2.0 (42 original questions across topics 2.1 to 2.7, instant feedback, topic scores; English and Mexican Spanish)
apchem-unit3-practice/     AP Chemistry Unit 3 Practice, v1.3.1 (78 original questions across topics 3.1 to 3.13, instant feedback, topic scores, a reason step on 12 questions; English and Mexican Spanish)
apchem-unit4-practice/     AP Chemistry Unit 4 Practice, v1.3.1 (54 original questions across topics 4.1 to 4.9, shared practice engine, a reason step on 12 questions; English and Mexican Spanish)
apchem-unit5-practice/     AP Chemistry Unit 5 Practice, v1.2.1 (66 original questions across topics 5.1 to 5.11, shared practice engine; English and Mexican Spanish)
apchem-unit6-practice/     AP Chemistry Unit 6 Practice, v1.2.0 (54 original questions across topics 6.1 to 6.9, shared practice engine; English and Mexican Spanish)
apchem-unit7-practice/     AP Chemistry Unit 7 Practice, v1.2.0 (72 original questions across topics 7.1 to 7.12, shared practice engine; English and Mexican Spanish)
apchem-unit8-practice/     AP Chemistry Unit 8 Practice, v1.2.1 (66 original questions across topics 8.1 to 8.11, shared practice engine; English and Mexican Spanish)
apchem-unit9-practice/     AP Chemistry Unit 9 Practice, v1.2.1 (66 original questions across topics 9.1 to 9.11, shared practice engine; English and Mexican Spanish)
qs-scientific-notation-practice/  Scientific Notation Practice, v1.2.1 (generated sets: to scientific notation, to standard notation, reading the exponent; notation is checked; English and Mexican Spanish)
qs-significant-figures-practice/  Significant Figures Practice, v1.2.0 (generated sets: counting, rounding, multiplying and dividing, adding and subtracting; scored significant figures; English and Mexican Spanish)
qs-metric-prefixes-practice/  Metric Prefixes Practice, v1.2.0 (generated sets: prefix meanings, the prefix ladder, converting from mega to nano; advisory significant figures; English and Mexican Spanish)
qs-unit-conversions-practice/  Unit Conversions Practice, v1.2.0 (generated sets: conversion factors, setting up and converting, exact factors and significant figures; English and Mexican Spanish)
qs-dimensional-analysis-practice/  Dimensional Analysis Practice, v1.2.0 (generated sets: chains of factors, rates and densities, squared and cubed units, units of the result; English and Mexican Spanish)
qs-ratios-and-proportions-practice/  Ratios and Proportions Practice, v1.2.0 (generated sets: writing and simplifying ratios, proportions, mole ratios; advisory significant figures; English and Mexican Spanish)
qs-percents-practice/  Percents Practice, v1.2.0 (generated sets: percents and decimals, percent of a whole, percent composition, percent yield; advisory significant figures; English and Mexican Spanish)
qs-percent-error-and-percent-change-practice/  Percent Error and Percent Change Practice, v1.2.1 (generated sets: percent error, signed percent change, setups and signs; advisory significant figures; English and Mexican Spanish)
qs-reading-formulas-practice/  Reading Formulas Practice, v1.2.0 (generated sets: symbols and subscripts, formulas in words, Δ as final minus initial, one-step substitution; English and Mexican Spanish)
qs-rearranging-equations-practice/  Rearranging Equations Practice, v1.3.2 (generated sets: solving for one variable (multiple choice or a typed equation), the first step, rearranging then calculating; English and Mexican Spanish)
qs-substituting-with-units-practice/  Substituting with Units Practice, v1.2.0 (generated sets: units that cancel, choosing the setup, answers with units, converting before substituting; units required; English and Mexican Spanish)
qs-direct-and-inverse-relationships-practice/  Direct and Inverse Relationships Practice, v1.2.0 (generated sets: identifying relationships from tables and graph shapes, changing x, the constant from the ratio and product tests, predictions; English and Mexican Spanish)
qs-exponents-and-logarithms-practice/  Exponents and Logarithms Practice, v1.2.0 (generated sets: exponent rules, scientific notation, logs of powers of ten, pH and [H+] with scored precision; English and Mexican Spanish)
qs-trigonometry-basics-practice/  Trigonometry Basics Practice, v1.2.0 (generated sets: naming the sides, SOH CAH TOA, finding a side, finding an angle; labeled right triangle; English and Mexican Spanish)
qs-vectors-practice/  Vectors Practice, v1.2.0 (generated sets: scalars and vectors, same and opposite directions, perpendicular vectors, components; English and Mexican Spanish)
atwood-machine/           The Atwood Machine, v1.2.3 (ideal pulley, adjustable masses and live vectors; optional Lab check with an ALC completion code; English and Mexican Spanish)
elevator-lab/             Elevator Scale Lab, v1.0.0 (a rider on a bathroom scale in an elevator: choose the direction and whether it speeds up, keeps a steady speed or slows down, predict the reading, see v, a, the normal force and weight, compare pinned rides to find that the acceleration, not the velocity, sets the reading, then a reversed transfer ride; English and Mexican Spanish)
physics-graphing-lab/      Physics Graphing Lab, v1.2.0 (a cart with linked position, velocity and acceleration graphs; Lab check with completion code (`PHLC`); English and Mexican Spanish)
video-analysis-lab/        Video Analysis Lab, v1.0.0 (trial: mark a ball frame by frame in two practice clips or the student's own video, a draggable ruler sets the scale, straight line and parabola fits give velocity and g; no Lab check yet; English and Mexican Spanish)
collision-carts/           Collision Carts, v1.2.1 (two carts on a track, elastic and inelastic collisions, live velocity and momentum vectors; optional Lab check with a CLC completion code; English and Mexican Spanish)
ph-buffer-lab/             pH & Buffer Lab, v1.2.2 (a universal indicator beaker with ions on a log scale, drop by drop additions to water and a buffer side by side; pH exploration, buffer design, capacity experiments and challenges; English and Mexican Spanish)
titration-lab/             Virtual Titration Simulator, v1.3.3 (burette, indicators and a live pH curve for strong and weak acids and bases, and a Redox mode that titrates iron(II) with permanganate; English and Mexican Spanish)
kinetics-lab/              Kinetics and Collision Theory Sandbox, v1.3.0 (colliding particles, temperature, concentration, surface area, gas pressure, activation energy and a catalyst, with a live concentration graph)
<<<<<<< Updated upstream
initial-rates-lab/         Initial Rates Lab, v1.0.0 (A + B → products at one constant temperature with seeded hidden rate laws; plan a trial 3 that tells rate = k[A] and rate = k[B] apart, predict its rate under each law, run it and compare, then find both orders of reaction and k with its units for a law with a zero or a second order; English and Mexican Spanish)
redox-coach/              Redox Half-Reaction Balancer Coach, v1.2.3 (manual phase-by-phase balancing in acidic and basic media; English and Mexican Spanish)
=======
initial-rates-lab/         Initial Rates Lab, v1.1.0 (A + B → products at one constant temperature with seeded hidden rate laws; plan a trial 3 that tells rate = k[A] and rate = k[B] apart, predict its rate under each law, run it and compare, then find both orders of reaction and k with its units for a law with a zero or a second order; English and Mexican Spanish)
redox-coach/              Redox Half-Reaction Balancer Coach, v1.3.0 (manual phase-by-phase balancing in acidic and basic media; English and Mexican Spanish)
>>>>>>> Stashed changes
limiting-reactant/         Limiting Reactant Visualizer, v1.2.1 (molecules pair up into products and the excess reactant is left stranded, with a before, change and after table)
projectile-lab/             Projectile Motion Vector Lab, v1.2.2 (a cannon with live velocity, component and acceleration vectors, snapshots and a velocity components graph; English and Mexican Spanish)
circuit-builder/           Circuit Builder, v1.2.0 (drag batteries, wires, resistors, switches and bulbs onto a board; a multimeter probes voltage and current, and bulbs glow by their power; Lab check with completion code (`CILC`); English and Mexican Spanish)
beers-law-lab/             Beer's Law Spectrophotometer Lab, v1.2.1 (zero with a blank, measure standards for a calibration curve, then calculate the concentration of a random unknown)
equilibrium-lab/          Equilibrium Sandbox, v1.5.0 (Le Chatelier stresses on a gas system and on the red FeSCN2+ ion system, Kc/Qc and live concentration graphs)
calorimetry-lab/          Calorimetry & Enthalpy Lab, v1.5.0 (heated-metal, neutralization and hot and cold water calorimetry, in an ideal calorimeter or in a foam, paper or glass cup with or without a lid)
reaction-energy-lab/      Reaction Energy Lab, v1.3.1 (a ball that rides the energy diagram, bonds breaking and forming, a flask with a thermometer on the heating curve, a cooling curve for water or lauric acid with tap-to-label segments; energy diagrams, phase changes, reaction enthalpy, bonds, formation and Hess; English and Mexican Spanish)
free-energy-lab/          Free Energy Lab, v1.2.3 (a phase chamber from solid to gas with temperature, a shaded ΔG versus T chart and a ΔG° to K mixture view; entropy, Gibbs free energy, temperature, K, kinetic control, dissolving and coupling; English and Mexican Spanish)
chemical-bonding-lab/      Chemical Bonding Lab, v1.3.1 (four unknown solids tested for appearance, conductivity, melting, solubility and malleability; English and Mexican Spanish)
molar-mass-trap-lab/       The Molar Mass Trap Lab, v1.3.1 (wax paper, steel shot and five mixtures, with data recorded on the lab worksheet; English and Mexican Spanish)
nuclear-stability/         Nuclear Stability Model, v1.2.1 (add and remove protons and neutrons; stable, radioactive or a new element; band of stability chart for Z = 1 to 20; six challenges; English and Mexican Spanish)
freezing-point-lab/        Freezing Point Depression Lab, v1.0.1 (cool pure water and the same moles of sucrose, NaCl and CaCl2 in an ice and salt bath, read each freezing point from a cooling curve with supercooling, find each drop and the particles per formula unit, and conclude that the drop follows the number of dissolved particles; English and Mexican Spanish)
liquid-properties-lab/     Properties of Liquids Lab, v1.0.0 (count drops of water, acetone, isopropyl alcohol and mineral oil on a penny, measure how much each cools a temperature probe as it evaporates, mix each with water, then run methanol to 1-butanol; two claim, evidence and reasoning builders on intermolecular forces; a Lab check with a completion code (LPLC); English and Mexican Spanish)
mixture-sorting-lab/       Mixture Sorting Lab, v1.0.0 (six unknown mixtures, two solutions, two colloids and two suspensions: let each stand, filter it and shine a light through it, sort it by particle size, then coagulate milk with vinegar; English and Mexican Spanish)
isotope-lab/               Isotope Sorting Lab, v1.1.0 (weigh about 100 atoms of a made-up element, sort them into three isotope bins, then percent abundance and the weighted average step by step, bigger samples and reflection; English and Mexican Spanish)
metals-reactivity-lab/     Metals Reactivity Lab, v1.0.1 (time lithium, sodium and potassium in water and sodium, magnesium and aluminum in water and acid; compare Bohr models, effective nuclear charge and atomic radius; two claim, evidence and reasoning builders on Coulomb's law; a Lab check with a completion code (MRLC); English and Mexican Spanish)
crucible-oxide-lab/        Crucible Oxide Lab, v1.0.1 (two modes: burn magnesium ribbon once for the formula of an ionic compound, or heat magnesium or tin to constant mass for an empirical formula; oxygen by difference, mole ratio and formula checks, an optional lid error with white smoke, and a Lab check with a completion code (COLC); English and Mexican Spanish)
ion-ratio-lab/             Ion Ratio Lab, v1.0.0 (move valence electrons between Lewis dot diagrams until electrons lost = electrons gained, fit paper-cutout ions with tabs and notches using the fewest pieces, predict a seeded round of six formulas, and a claim, evidence and reasoning builder for aluminum oxide; a Lab check with a completion code (IRLC); English and Mexican Spanish)
stoichiometry-yield-lab/   Stoichiometry Yield Lab, v1.0.0 (react copper(II) chloride with aluminum foil or iron filings, find the limiting reactant and the theoretical yield, filter and dry the copper to constant mass for the actual yield and the percent yield, an optional drying error that gives over 100%, and a Lab check with a completion code (SYLC); English and Mexican Spanish)
molar-volume-lab/          Molar Volume of Hydrogen Lab, v1.0.2 (react weighed magnesium ribbon with hydrochloric acid in a gas measuring tube over water, read the volume, temperature, barometer and water vapor pressure, correct the hydrogen to STP and compare its molar volume with 22.4 L/mol; choice checks for each step, an optional air bubble error, and a Lab check with a completion code (MVLC); English and Mexican Spanish)
water-safe-lab/            Is This Water Safe? Copper Dilution Lab, v1.0.1 (a water quality technician scenario for Chemistry Unit 7 Dilutions: change the federal copper action level, 1.3 mg/L, to mol/L, make colorimeter standards from a stock solution in two dilution steps, test four taps, dilute the samples that read over range and multiply by the dilution factor, then decide which taps are safe; one tap looks safe if the factor is forgotten; Lab check (WSLC); English and Mexican Spanish)
building-elements-lab/     Building Elements Lab, v1.0.0 (Chemistry Unit 2 Orbital Filling Diagrams: add protons and neutrons to build an isotope, fill orbital filling diagrams for three seeded atoms from boron to bromine with Aufbau and Hund feedback, write the full configuration and the noble gas notation, explain chromium's exception, and free build any atom from hydrogen to krypton; Lab check (BELC); English and Mexican Spanish)
fluid-flow-lab/            Fluid Flow Lab, v1.0.0 (Physics 1 Unit 8, 8.4 Fluids and Conservation Laws: a pump pushes water through a clear pipe with a 4.0, 3.0 or 2.0 cm narrow section or a seeded Pipe X; animated tracer specks, a dye pulse timed by two pairs of light gates and two standpipes show A₁v₁ = A₂v₂ and Bernoulli's equation, and the size of Pipe X comes from two gate times; then an open tank with a hole 0.50 m up shoots a jet onto a floor ruler, a speed gate reads v at 10 to 80 cm, and graphs of v and v² against h give g from the slope (Torricelli); claim, evidence and reasoning on the lower standpipe; Copy my data; seeded runs; English and Mexican Spanish; Lab check ?check=1, prefix FFLC; see fluid-flow-lab/README.md)
torque-rotation-lab/       Torque and Rotation Lab, v1.0.1 (Physics 1 Unit 5, 5.5 Rotational Equilibrium and Newton's First Law in Rotational Form, also 5.4, 5.6 and 6.5: a wooden meter stick on a knife-edge pivot with a bubble level balances a seeded Mass X, then with the pivot at 30 cm its own weight gives the stick's mass; a falling mass spins a rotor with two sliding masses, a timer and light gate give a, α and τ, and the slope of α against τ gives I; a solid sphere, a solid cylinder, a hoop and a seeded Object X race down a ramp, a speed gate reads v at 10 to 60 cm, and the slope of v² against h names Object X's shape; claim, evidence and reasoning on why the hoop comes last; Copy my data; seeded runs; English and Mexican Spanish; Lab check ?check=1, prefix TQLC; see torque-rotation-lab/README.md)
work-energy-lab/           Work and Energy Lab, v1.0.1 (Physics 1 Unit 3, 3.4 Conservation of Energy, also 3.1, 3.2, 3.3 and 3.5: a spring launcher sends a cart past a speed gate, K = ½mv² gives the seeded spring constant and the slope of v² against x² gives k; a block slides from a smooth ramp over a sandpaper strip and up a second ramp, a marker shows its highest point, ΔE_th = mg(H − h) = f·d and the slope of h against d gives μ; Motor X lifts loads between two light gates, P = mgv and the slope of v against 1/m gives its power; energy bar charts with a choice of system; claim, evidence and reasoning on why the block comes up short; Copy my data; seeded runs; English and Mexican Spanish; Lab check ?check=1, prefix WELC; see work-energy-lab/README.md)
circular-gravity-lab/       Circular Motion and Gravity Lab, v1.0.1 (Physics 1 Unit 2, 2.9 Circular Motion, also 2.6 and 6.6: a seeded Puck X whirls on an air table, held by a string through a center hole to a hanging mass; a light gate times the period, v = 2πr/T and a = v²/r, and the slope of the string tension against the acceleration gives the puck's mass; Cart X runs down a ramp and around a 30 cm vertical loop, a speed gate and a force sensor at the top give v and N, too low a start leaves the track, and the slope of N against v² gives the cart's mass; a satellite orbits Planet X at six radii, a timer gives the period, and the slope of T² against r³ gives the planet's mass (Kepler's third law); force arrows for four situations; claim, evidence and reasoning on why the satellite's mass does not matter; Copy my data; seeded runs; English and Mexican Spanish; Lab check ?check=1, prefix CGLC; see circular-gravity-lab/README.md)
hardy-weinberg-lab/        Hardy-Weinberg Lab, v1.0.2 (AP® Biology Unit 7, 7.5 Hardy-Weinberg Equilibrium, also 7.4, 7.2 and the chi-square lesson: count red, pink and white flowers in a seeded meadow and find p from alleles and 2pq, watch a garden of red and white founders reach equilibrium in one generation, break one condition at a time (drift at 10, 50 and 500 plants, selection, gene flow, self-pollination) and test three fields from one seed packet with chi-square; claim, evidence and reasoning; Lab check with completion code HWLC; English and Mexican Spanish)
water-potential-lab/       Water Potential and Transpiration Lab, v1.0.0 (AP® Biology Unit 2, 2.7 Tonicity and Osmoregulation, also 2.4, 2.5 and Passive Transport: four dialysis bags of sucrose and NaCl soak on balances and ΨS = −iCRT explains which way water moved, even against molarity; red onion cells plasmolyze on seven NaCl slides and the 50% point gives the cells' ΨS and turgor pressure; a potometer times a leafy shoot in room air, with a fan, a lamp, a plastic bag and petroleum jelly on either leaf surface; nail polish peels give the stomatal density of each surface; claim, evidence and reasoning on the fan; Copy my data; seeded runs; English and Mexican Spanish; Lab check ?check=1, prefix WPLC; see water-potential-lab/README.md)
population-growth-lab/     Population Growth Lab, v1.0.0 (AP® Biology Unit 8, 8.4 Effect of Density on Populations, also 8.3, Exponential and Logistic Growth and Limiting Factors: grow duckweed on a pond for 12 days and find the per capita growth rate from a J-shaped curve, grow yeast in 1% and 2% sugar and count it on a hemocytometer to find each flask's carrying capacity, follow a deer herd on an island for 40 years through two hard winters and work dN/dt = r_max N(K − N)/K by hand, put three islands with few, more and many deer through the same winter and sort density-dependent and density-independent causes of death; claim, evidence and reasoning; Lab check PGLC; English and Mexican Spanish)
chi-square-genetics-lab/   Chi-Square Genetics Lab, v1.0.0 (AP® Biology Unit 5, 5.4 Non-Mendelian Genetics, also 5.3, Null Hypothesis and Chi-Square and Punnett Squares: count an F2 ear of corn and test 9:3:3:1 with chi-square, sort a fruit fly test cross that rejects 1:1:1:1, find recombination frequencies and map b, cn and vg on chromosome 2 with a crossover viewer, plus a claim, evidence and reasoning builder; a Lab check with a completion code, CSLC)
angular-momentum-lab/      Angular Momentum Lab, v1.0.0 (Physics 1 Unit 6, 6.4 Conservation of Angular Momentum, also 6.3 and 6.1: a string pulled through a force sensor spins a seeded Wheel X while a live force graph shades the impulse, the trapezoid's area times the 5.0 cm spool radius gives the angular impulse, a tachometer reads ω and the slope of ω against angular impulse gives I; strings pull two masses in on a spinning turntable while before and after bars show Iω staying the same and ½Iω² rising; rings dropped on the turntable slide until they turn together, a live graph of ω against time shows the collision, and one drop gives a seeded Ring X's rotational inertia; claim, evidence and reasoning; Lab check with completion code AMLC; English and Mexican Spanish)
gel-electrophoresis-lab/   Gel Electrophoresis and Restriction Mapping Lab, v1.0.1 (AP® Biology Unit 6, 6.8 Biotechnology, also 6.1, 6.7 and DNA Technology: run a DNA ladder and three PCR samples on an agarose gel with the electrodes and run time to choose, stain it, measure the bands and read sizes from a standard curve on a log scale; map Plasmid X's EcoRI and BamHI sites from three digests; compare a crime scene DNA fingerprint of three tandem repeat regions with four suspects and multiply the regions' frequencies; claim, evidence and reasoning; Lab check GELC; English and Mexican Spanish)
metals-lab/                Metals, Nonmetals & Metalloids Lab, v1.2.0 (classify three unknown solids from physical and chemical evidence; English and Mexican Spanish)
iodine-clock-lab/          Iodine Clock Lab, v1.2.1 (concentration and temperature trials with a timed blue endpoint and a 20-second challenge; English and Mexican Spanish)
fruit-fly-genetics-lab/    Genetics Lab: Crossing Fruit Flies, v1.1.1 (grade 9 Biology, Punnett squares by drag, tap or keyboard, seeded offspring at 8, 40 and 200, F1 to F2, test crosses on mystery parents, check questions, optional dihybrid, tab-separated data copy; English and Mexican Spanish)
osmosis-lab/               Osmosis: Potato Cores in Sucrose Solutions, v1.1.2 (grade 9 Biology, seeded masses and noise, blotting, three trials, graphing to the isotonic point, membrane zoom and tab-separated data copy; English and Mexican Spanish)
osmosis-equilibrium-lab/   Osmosis at Equilibrium Lab, v1.0.0 (grade 9 Biology, beside the potato core lab: predict, then count the water molecules crossing a model cell membrane in and out over six seeded time windows in less, the same and more sugar outside; compare two windows at equal concentrations and build a claim, evidence and reasoning about dynamic equilibrium; English and Mexican Spanish)
population-sampling-lab/   Population Sampling Lab, v1.5.1 (grade 9 Biology, seeded quadrats, mark and recapture, sampling bias and worksheet tables; Lab check with completion code (`PSLC`); English and Mexican Spanish)
homeostasis-lab/           Homeostasis Feedback Loop Lab, v1.0.0 (grade 9 Biology, blood sugar with insulin and glucagon after meals and exercise, body temperature with shivering and sweating, then each sensor switched off; 1-tap predictions, worked Row 1 examples, a feedback loop strip and graph, a key terms bar; Lab check with completion code (`HFLC`); English and Mexican Spanish)
microscope-lab/            Virtual Microscope and Cell Structure Lab, v1.0.0 (grade 9 Biology, a virtual light microscope at 40x, 100x and 400x with a focus knob on onion, cheek, Elodea and yogurt bacteria slides, then a cell model with one organelle stopped; 1-tap predictions, worked Row 1 examples, a key terms bar; Lab check with completion code (`VMLC`); English and Mexican Spanish)
energy-pyramid-lab/        Energy Pyramid and Trophic Cascade Lab, v1.0.0 (grade 9 Biology, energy up a grass, grasshopper, mouse and snake food chain with the 10 percent rule, dry and wet years, sea otters, urchins and kelp in a trophic cascade, then removing species from a rocky shore to find the keystone species; 1-tap predictions, worked Row 1 examples, a key terms bar; Lab check with completion code (`EPLC`); English and Mexican Spanish)
meiosis-lab/               Meiosis and Crossing Over Lab, v1.0.0 (grade 9 Biology, beside Mitosis Detective: follow one model cell through meiosis and count its chromosomes, count the kinds of gametes from independent assortment, move two genes apart to see crossing over make new combinations, and watch nondisjunction; 1-tap predictions, worked Row 1 examples, a key terms bar; Lab check with completion code (`MELC`); English and Mexican Spanish)
biomolecules-lab/          Biomolecules Food Testing Lab, v1.0.0 (grade 9 Biology, Benedict's, iodine, biuret and brown paper tests on known controls, then three seeded mystery foods; 1-tap predictions, worked Row 1 examples, a key terms bar; Lab check with completion code (`BMLC`); English and Mexican Spanish)
enzyme-lab/                Enzyme Activity Lab, v1.1.2 (grade 9 Biology, catalase fair tests of temperature or pH, ruler measurement, graphing an optimum, active site zoom; English and Mexican Spanish)
mitosis-lab/               Mitosis Detective: Inside an Onion Root Tip, v1.1.1 (grade 9 Biology, root zones, a focusing microscope, seeded cell tallies, percents to minutes, cycle wheel and copied data; English and Mexican Spanish)
btb-carbon-cycle-lab/      BTB Carbon Cycle Lab, v1.0.2 (grade 9 Biology, spinach and bromothymol blue in light, dark and control tubes over 24 hours; English and Mexican Spanish)
alka-seltzer-reaction-lab/ The Alka-Seltzer Reaction, v1.0.0 (grade 9 Biology, three tablet preparations, manual timing and BTB observations recorded on the lab worksheet; English and Mexican Spanish)
natural-selection-lab/     Natural Selection Lab, v1.1.0 (grade 9 Biology, beetle generations, camouflage, environmental change and variation; English and Mexican Spanish)
leaf-disk-lab/             Leaf Disk Lab, v1.2.0 (grade 9 Biology, floating spinach disks, guided photosynthesis investigations and graphs; Lab check with completion code (`LDLC`); English and Mexican Spanish)
yeast-fermentation-lab/    Feed the Yeast: Fermentation and Energy, v1.1.1 (grade 9 Biology: which foods yeast can use, a fair test checker, a glucose saturation curve, plotted graphs, an animated yeast cell, five checks and tab-separated data to copy; English and Mexican Spanish)
net-ionic-lab/             Net Ionic Reactions Lab, v1.2.1 (ten reagent pairs: precipitates, metal displacement and no visible reaction; English and Mexican Spanish)
flame-test-lab/            Virtual Flame Test Lab, v1.2.2 (eight known metal salts and an unknown in a Bunsen burner; English and Mexican Spanish)
gravimetric-lab/           Gravimetric Analysis, v1.2.1 (precipitate, filter, wash and dry calcium carbonate to constant mass; English and Mexican Spanish)
electrochemistry-lab/      Galvanic & Electrolytic Cell Builder, v1.5.1 (half-cells, salt bridge, voltmeter, electron flow and standard cell potentials; English and Mexican Spanish)
series-plating-lab/        Series Plating Lab, v1.0.1 (copper and silver plating cells in series on one power supply; predict, then follow the same charge to moles and grams step by step with Faraday's law, find the first row where the cells differ, and compare two saved runs with the same charge; English and Mexican Spanish)
equilibrium-k-lab/         Equilibrium Constant Lab, v1.2.2 (a reaction vessel whose particles convert as the run plays, a Q versus K balance, K expressions, Q versus K, ICE and RICE tables, K rules, Ksp and the common-ion effect; English and Mexican Spanish)
solutions-lab/             Solutions Lab, v1.2.1 (make solutions in a volumetric flask, serial dilutions and solubility curves with supersaturation and a seed crystal; English and Mexican Spanish)
faraday-lab/               Faraday’s Law · Magnet Drop, v1.3.0 (realistic tube apparatus, free-fall comparison, eddy currents, induced fields, pause and slow motion; no data recording; Lab check with completion code (`FLC`); English and Mexican Spanish)
equipotential-lab/         Equipotential & Electric Field Mapping, v1.3.0 (point charges, a voltage probe, equipotential lines and field vectors; Lab check with completion code (`ELC`); English and Mexican Spanish)
standing-waves-lab/        Standing Waves on a String, v1.2.1 (oscillator harmonics, string tension, strobe and ruler for node spacing; English and Mexican Spanish)
snells-law-lab/            Snell’s Law & Refraction, v1.2.1 (laser through optical blocks, snapping protractor and total internal reflection; English and Mexican Spanish)
hookes-law-lab/            Hooke’s Law & Harmonic Motion, v1.3.2 (slotted masses on a spring, ruler extension and a live position graph; optional Lab check with an HLC completion code; English and Mexican Spanish)
pendulum-lab/              The Simple Pendulum, v1.3.2 (mass, length and gravity on Earth, the Moon and Jupiter, with energy exchange; optional Lab check with a PLC completion code; English and Mexican Spanish)
inclined-plane/            Inclined Plane & Friction, v1.2.5 (raise a ramp until the block slips, static and kinetic friction, live free body diagram; optional Lab check with an ILC completion code; English and Mexican Spanish)
equilibrium-thermo-lab/   Compatibility chooser with a card for each of the two standalone labs, v1.2.0 (English and Mexican Spanish)
check/                     completion code checker for teachers, v1.2.16 (linked under "For teachers")
TEACHERS.md                assigning activities in Google Classroom and checking completion codes
templates/starter/         starter template for a new activity (not linked from the site)
tools/about-data.js        each activity's "About this activity" intro and related lessons in English and Mexican Spanish (Node only)
tools/build-about.js       writes each page's "About this activity" section, with its Spanish, from tools/about-data.js (Node only)
tools/build-home.js        writes each landing page card's EN / ES badge into index.html from shared/zsa-locales.js, and its picture (<folder>/thumb.webp, versioned by its bytes) (Node only; --check only checks)
tools/build-thumbs.js      takes each activity's picture for the landing page: its first screen at 1280x800 in Chromium, scaled to 480x300 WebP, saved as <folder>/thumb.webp (about 9 KB each); `node tools/build-thumbs.js [folder ...]`, then `node tools/build-home.js`
tools/seo-pages.js         each page's meta description in English and Mexican Spanish, and whether it is in the sitemap
tools/build-seo.js         writes the description, canonical and hreflang tags into each page's head, plus sitemap.xml and robots.txt (Node only)
tools/build-site.js        builds _site, the folder GitHub Pages publishes: only the site, never answer keys, notes, tests or tools; writes the offline bundle table into the published sw.js (Node only)
tools/build-offline.js     writes the manifest link and offline script into every page's head (--check only checks), works out the offline bundles, and reports their sizes (--report) (Node only)
.github/workflows/deploy.yml  publishes _site to GitHub Pages on every push to main, once the tests (test.yml) and a smoke check of the built site (tools/smoke-site.js) pass on that revision
tests/                     automated tests (development only; see TESTING.md)
package.json               test tooling only; the site has no dependencies
```

## Publishing (GitHub Pages)

1. Repository settings, Pages, Build and deployment: Source **GitHub Actions**. `.github/workflows/deploy.yml` then publishes the site on every push to `main` (it can also be run by hand from the Actions tab). It first runs the unit and browser tests on that exact revision (`test.yml`, called as a job) and publishes nothing if they fail. It then runs `node tools/build-site.js`, which copies only the site into `_site`: the landing page, every top-level folder with an `index.html` (except `claude/`, `docs/`, `templates/`, `tests/`, `tools/` and `wordpress/`), `shared/`, and only the file types pages load (HTML, CSS, JavaScript, images, fonts and their licenses, `robots.txt`, `sitemap.xml`, `CNAME`). Folders named `tools/` or `screenshots/`, Markdown notes (README, TESTING, TEACHER_NOTES), PDFs and CSV files are never published. The build fails, and nothing is published, if a page or style sheet refers to a file that would not be published, or a sitemap page is missing. `node tools/smoke-site.js _site` then checks the built folder in Chromium (the catalog and each of its links, an activity inside a lesson frame, and a question bank loaded on demand) before it is published. `node tools/build-site.js --list` shows what would go out. `node tools/build-site.js <folder>` builds into another folder, but only an empty one or one an earlier build made (it leaves a `.zsa-site-build` marker), and never the repository, a folder that contains it, or a folder inside it other than `_site`.
   Do not deploy straight from the branch (`main`, `/ (root)`): that publishes everything in the repository, including tests, tools, teacher notes and the lab check briefs in `claude/`. The lab check answer keys (`*-key*.pdf`) are kept out of the repository altogether (`.gitignore`, and `tests/unit/site-build.test.js` fails if one is tracked).
2. In Pages settings, the custom domain is `activities.zornscience.org` and **Enforce HTTPS** is on. The tracked `CNAME` records the same hostname. With an Actions deployment, GitHub uses the domain configured in Pages settings.
3. The DNS CNAME for host `activities` should point to `zornscience.github.io`.

## Offline use

The site is an installable web app that works offline. Every page loads `shared/zsa-offline.js`, which registers the service worker `sw.js` at the site root. The worker is cache first and works in bundles (`tools/build-offline.js`):

- **shared**: the shared engine, styles, Inter font and favicon (348 KB), stored on any visit.
- **home**: the landing page (105 KB), also stored on any visit, because the installed app opens on it. The card pictures are not in it (they would add about 1 MB to every first visit); each is in its own activity's bundle, and offline the landing page shows its cards without pictures.
- **one per activity folder**: every published file in the folder (so scripts loaded on demand, like the ACT question banks, come too), plus any file it borrows from another folder.

Opening an activity online once stores shared, home and that activity's bundle. From then on it opens from the cache, online or offline, in English and in Spanish (the same files serve both), with any query (`?lang=es`, `?check=1`, `?embed=1`, `from=`). Lab checks and completion codes work offline: the code is made on the page and nothing is sent. An activity never opened online does not work offline; a student who will be offline opens each lab once at school first. Run `node tools/build-offline.js --report` for each bundle's size.

How it stays correct:

- `tools/build-site.js` writes the bundle table (each file's SHA-256 start, and a hash per bundle) into the published `sw.js`, so nothing is kept up to date by hand. In the repository the table is `null` and the worker does nothing.
- A download that does not match its sum is not stored, so a deploy still spreading never leaves a mixed version in the cache.
- A page and the files it loads are of one release. A page's files (its own and the shared ones) come from the cache only when that page's bundle is stored whole for the worker's release; a page that came from the network, perhaps from a deploy newer than the worker, gets its files from the network too (and the stored copy only offline). The worker also sends a `?v=` its release never uses to the network, but that alone misses most deploys: `?v=` is each activity's own version, so a shared file is asked for with many values and an activity's next version is usually one of them.
- A deploy changes `sw.js`, so the browser installs the new worker on the next online visit. It refreshes each bundle the browser had kept (only changed bundles download again, at most four files at a time) and then removes the old caches. Cache first means the page open at that moment came from the old cache, so a change shows from the following visit.
- A bundle whose refresh fails keeps its old copy, so that lab still opens offline. Each bundle's completion marker names the shared bundle of its release, and that old shared bundle is kept while such an old copy needs it, so the old page loads its own scripts and its own shared files, never a mix of two releases. When the lab is next stored, its old copy and the old shared bundle go.
- The worker never touches another origin, so the ACT practice history calls to zornscience.org pass straight through.
- A page shown in a frame (embedded in a zornscience.org lesson, `?embed=1`) does not register the worker: it could only work offline if the host page did, and browsers keep a framed site's storage separate.

To turn offline use off, publish an `sw.js` whose install calls `self.registration.unregister()` and whose activate deletes the `zsa-offline-` caches; removing `sw.js` alone leaves installed workers serving their caches.

## Adding an activity

A new activity is a folder named with the activity slug, with its own README.md and TESTING.md. Activities come in four families, each with its own shared code; start from the one that matches:

| Family | Examples | Shared code | Start from |
| --- | --- | --- | --- |
| Step trainers | `ion-charge-trainer`, `lewis-vsepr`, `periodic-trends` | `shared/zsa-engine.js` (steps, misconception rules, rounds, completion codes), `zsa-track.js` | `templates/starter/` and [shared/README.md](shared/README.md#making-a-new-activity) |
| Question-set practice | `apchem-unit1-practice` to `apchem-unit9-practice`, the `qs-*-practice` sets | `shared/zsa-practice.js` and `zsa-practice-model.js` (a bank in `data.js`, or a `generate` function for generated sets); `node tools/build-practice.js` writes the start cards | [Question-set practice engine](shared/README.md#question-set-practice-engine) |
| Virtual labs | `pendulum-lab`, `titration-lab`, `gas-lab`, the seeded Biology labs | each lab's own `lab.js` and model, with `zsa-lab-a11y.css`, `zsa-labcheck.js` for a Lab check, and `zsa-labkit.js` for the seeded Biology labs' shared pieces | the nearest existing lab, and [Reusable lab checks](shared/README.md#reusable-lab-checks) |
| Tools and references | `periodic-table`, `scientific-calculator`, `check`, `act` | their own scripts, with `zsa-i18n.js`, `zsa-header.js` and `zsa-embed.js` | the nearest existing tool |

### Build gate for a new virtual lab

Before building a new virtual lab (not a change to an existing one), check whether a free [PhET](https://phet.colorado.edu/) simulation or [ChemCollective](https://chemcollective.org/) virtual lab already covers the concept. Build only when the lab adds at least one of these:

1. A completion code plus a pairing with a specific ZornScience lesson and worksheet, which neither PhET nor ChemCollective offers.
2. Tasks aligned to AP Chemistry, AP Physics 1 or Illinois course standards that the free sim does not have.
3. A topic that no free sim covers.

If none applies, do not build. Link the free sim from the lesson with a short guided prompt instead. Link to PhET, do not embed or film it: sims published from March 29, 2026 are CC BY-NC, and older ones need the "PhET Interactive Simulations, University of Colorado Boulder" attribution line with the URL. Write the result of the check (which sims were looked at, which condition passes) in the pull request description or the To Do row before the build starts. The same rule is in Style Kit section 7.

Every family shares the same page rules: [Activity headers](shared/README.md#activity-headers), [Activity languages](shared/README.md#activity-languages) (English and Mexican Spanish, registered in `shared/zsa-locales.js`), the [House rules](shared/README.md#house-rules), the offline script and manifest link (`node tools/build-offline.js`), and `zsa-embed.js` for lesson frames. Classes specific to an activity are prefixed `zsa-<code>-`; shared classes are `zsa-`. Changes to `shared/` affect every activity and need the full test suite and the parity check. Bump the version in the activity's meta tag and asset query strings on every change. Every activity page also needs an entry in `tools/about-data.js` (its intro and related lessons); then run `node tools/build-about.js` (see [shared/README.md](shared/README.md#about-this-activity)). It also needs an entry in `tools/seo-pages.js` (an English description and, if it has Spanish, a Mexican Spanish one, each 110 to 160 characters); then run `node tools/build-seo.js`, which writes its canonical and hreflang links and adds it to `sitemap.xml`.

## Tests

`npm test` runs the unit and browser tests. `npm run parity` compares behavior with `origin/main`. On pull requests, GitHub Actions runs the unit and browser tests and compares behavior with the pull request's base branch, unless the pull request is labeled `behavior-change` when the workflow starts. See [TESTING.md](TESTING.md).

## Embedding in WordPress lessons

Where the WordPress site allows iframes, use `?embed=1` to put an activity inline with a lesson. Add a descriptive frame title and listen for `zsa:resize` to match the frame height to the activity.

```html
<iframe id="zsa-frame-ict" title="Predicting Ion Charge Trainer" src="https://activities.zornscience.org/ion-charge-trainer/?embed=1" style="width:100%;border:0;height:900px" loading="lazy"></iframe>
<script>
window.addEventListener("message", function (e) {
  if (e.origin !== "https://activities.zornscience.org" || !e.data || e.data.type !== "zsa:resize") return;
  var f = document.getElementById("zsa-frame-" + (e.data.activity === "ion-charge-trainer" ? "ict" : e.data.activity));
  if (f) f.style.height = e.data.height + "px";
});
</script>
```

## License

ZornScience's original materials are licensed under [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](LICENSE), except where a file or folder carries a separate license. When sharing or adapting them, credit “ZornScience Activities by Nick Zorn,” link to the original activity and the [license](https://creativecommons.org/licenses/by-nc-sa/4.0/), and say what you changed.

Inter and Atkinson Hyperlegible fonts have their own SIL Open Font License 1.1 notices. See the source license notices for third-party data and the license headers in the WordPress plugins.
