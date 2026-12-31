// ZornScience completion codes. A full mixed round ends with a short code such as ICT-1A2B-3C4D-5E6F-7G that holds
// the result: the activity and its version, the day, the first-try counts per step, and how many times Show me and
// Hint were used. The teacher code checker (check/) reads it back. Nothing is stored or sent: the code is the record.
//
// The check characters depend on a key written in this file. They catch typos and casual editing. They do not stop
// someone who reads this source, so a code is not secure proof of anything. See shared/README.md.
//
// No globals: the engine and the checker ask for this module with a "zsa:request-codes" event on their root.
// (In Node, for the unit tests, it is module.exports.)
(function () {
  "use strict";

  // Crockford base 32: digits and capital letters without I, L, O and U.
  var ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  var ALIASES = {I:"1", L:"1", O:"0"};
  var EPOCH = Date.UTC(2026, 0, 1), DAY = 86400000, ZONE = "America/Chicago";
  var KEY = "zornscience-completion-code-1";
  var GROUP = 4;

  // Every activity that gives codes. An entry never changes once its codes are in use: the id, prefix, stat keys,
  // totals and maxItems decide how a code is read. To change any of them, register a new id.
  //   id        1 to 1055, unique, never reused. Ids 1 to 31 fit the one-character activity field. Ids 32 to 1055
  //             write 0 there (no activity has id 0) and add a two-character extended id field (EXTENDED below), so
  //             their codes are two characters longer and every code for ids 1 to 31 reads exactly as before.
  //             See claude/lab-check-code-format-brief.md.
  //   prefix    2 to 4 capital letters, unique; the start of every code
  //   slug      the activity folder and data-zsa-activity value (two entries can share one: see setting)
  //   setting   optional: the activity's setting, for an activity that writes its codes under one entry per setting
  //   maxItems  the most original items a mixed round can have
  //   stats     [key, label] for each first-try count, in the order of the round summary (labels as in data.js)
  //   totals    groups of stat keys that always have the same total; one total is stored per group
  //   items     the groups whose totals add up to the number of original items
  var LEWIS_STATS = [["total", "Total valence electrons"], ["center", "Central atom"], ["build", "Lewis structure"],
    ["fc", "Formal charge"], ["domains", "Domains and electron geometry"], ["shape", "Shape and bond angle"], ["polarity", "Polar or nonpolar"]];
  // Every structure has the total and build steps; the others depend on the structure (and fc on the AP setting).
  var LEWIS_TOTALS = [["total", "build"], ["center"], ["fc"], ["domains"], ["shape"], ["polarity"]];
  var ACTIVITIES = [
    {id:1, prefix:"ICT", slug:"ion-charge-trainer", name:"Predicting Ion Charge Trainer", maxItems:10,
      stats:[["0", "Valence electrons"], ["1", "Gain or lose"], ["2", "Ion charge"], ["3", "Name the ion"]],
      totals:[["0", "1", "2"], ["3"]], items:[0]},
    {id:2, prefix:"IFB", slug:"ionic-formula-builder", name:"Ionic Formula Builder", maxItems:10,
      stats:[["n2f0", "Name to formula: ion charges"], ["n2f1", "Name to formula: subscripts"],
        ["f2n0", "Formula to name: which ions"], ["f2n1", "Formula to name: name it"]],
      totals:[["n2f0", "n2f1"], ["f2n0", "f2n1"]], items:[0, 1]},
    {id:3, prefix:"GAS", slug:"gas-lab", name:"Gas Laws and KMT Lab", maxItems:6,
      stats:[["predict", "Predict"], ["test", "Test in the lab"], ["explain", "Explain with particles"]],
      totals:[["predict", "test", "explain"]], items:[0]},
    {id:4, prefix:"PTR", slug:"periodic-trends", name:"Periodic Trends Practice", maxItems:9,
      stats:[["0", "Same group or period"], ["1", "Trend direction"], ["2", "Which element"]],
      totals:[["0", "1", "2"]], items:[0]},
    // The Lewis and VSEPR Builder writes octet-rule rounds as LVB and AP rounds as LVA, so the code records the
    // setting. Found by slug, "lewis-vsepr" is the octet-rule entry; the AP copy of the activity asks for "LVA".
    {id:5, prefix:"LVB", slug:"lewis-vsepr", setting:"Octet rule", name:"Lewis Structure and VSEPR Builder", maxItems:6,
      stats:LEWIS_STATS, totals:LEWIS_TOTALS, items:[0]},
    {id:6, prefix:"LVA", slug:"lewis-vsepr", setting:"AP setting", name:"Lewis Structure and VSEPR Builder", maxItems:6,
      stats:LEWIS_STATS, totals:LEWIS_TOTALS, items:[0]},
    {id:7, prefix:"GLC", slug:"gas-lab", setting:"Lab check", name:"Gas Laws and KMT Lab", maxItems:5,
      stats:[["boyle", "Squeeze the gas"], ["zero", "Find absolute zero"], ["speeds", "Light and heavy particles"],
        ["mix", "Share the pressure"], ["real", "When helium is not ideal"]],
      totals:[["boyle"], ["zero"], ["speeds"], ["mix"], ["real"]], items:[0, 1, 2, 3, 4]},
    {id:8, prefix:"ALC", slug:"atwood-machine", setting:"Lab check", name:"The Atwood Machine", maxItems:5,
      stats:[["force", "Double the difference"], ["mass", "Add mass to both sides"], ["tension", "Tension in the string"],
        ["balanced", "Equal masses"], ["time", "Time the fall"]],
      totals:[["force"], ["mass"], ["tension"], ["balanced"], ["time"]], items:[0, 1, 2, 3, 4]},
    {id:9, prefix:"PLC", slug:"pendulum-lab", setting:"Lab check", name:"The Simple Pendulum", maxItems:5,
      stats:[["length", "Four times the length"], ["mass", "A heavier bob"], ["moon", "Take it to the Moon"],
        ["angle", "A big release angle"], ["speed", "Speed at the bottom"]],
      totals:[["length"], ["mass"], ["moon"], ["angle"], ["speed"]], items:[0, 1, 2, 3, 4]},
    {id:10, prefix:"HLC", slug:"hookes-law-lab", setting:"Lab check", name:"Hooke’s Law & Harmonic Motion", maxItems:5,
      stats:[["stiff", "A stiffer spring"], ["double", "Double the weight"], ["mass", "Mass and period"],
        ["amplitude", "A bigger pull"], ["net", "Net force on the mass"]],
      totals:[["stiff"], ["double"], ["mass"], ["amplitude"], ["net"]], items:[0, 1, 2, 3, 4]},
    {id:11, prefix:"ILC", slug:"inclined-plane", setting:"Lab check", name:"Inclined Plane & Friction", maxItems:5,
      stats:[["normal", "Tilt the ramp"], ["static", "Friction at rest"], ["surface", "Change the surface"],
        ["slide", "Add mass to a sliding block"], ["mu", "Find the friction coefficient"]],
      totals:[["normal"], ["static"], ["surface"], ["slide"], ["mu"]], items:[0, 1, 2, 3, 4]},
    {id:12, prefix:"CLC", slug:"collision-carts", setting:"Lab check", name:"Collision Carts", maxItems:5,
      stats:[["transfer", "Equal masses, one at rest"], ["stick", "Carts that stick"], ["heavy", "Heavy cart meets light cart"],
        ["headon", "Head-on, equal and opposite"], ["predict", "Predict, then launch"]],
      totals:[["transfer"], ["stick"], ["heavy"], ["headon"], ["predict"]], items:[0, 1, 2, 3, 4]},
    {id:13, prefix:"PRLC", slug:"projectile-lab", setting:"Lab check", name:"Projectile Motion Vector Lab", maxItems:5,
      stats:[["vx", "Sideways velocity"], ["top", "Height at the top"], ["angles", "Two angles, one range"],
        ["fall", "Faster launch, same fall"], ["predict", "Predict, then launch"]],
      totals:[["vx"], ["top"], ["angles"], ["fall"], ["predict"]], items:[0, 1, 2, 3, 4]},
    {id:14, prefix:"SLC", slug:"snells-law-lab", setting:"Lab check", name:"Snell’s Law & Refraction", maxItems:5,
      stats:[["bend", "Air into glass"], ["diamond", "Diamond bends the most"], ["match", "Matching indices"],
        ["critical", "Critical angle, glass to air"], ["water", "Glass in water"]],
      totals:[["bend"], ["diamond"], ["match"], ["critical"], ["water"]], items:[0, 1, 2, 3, 4]},
    // The Standing Waves prefix is STLC because SLC is the Snell's Law lab check.
    {id:15, prefix:"STLC", slug:"standing-waves-lab", setting:"Lab check", name:"Standing Waves on a String", maxItems:5,
      stats:[["harmonic3", "Three loops"], ["wavelength", "Wavelength from the nodes"], ["speed", "The same speed"],
        ["tension", "More tension"], ["density", "A heavier cord"]],
      totals:[["harmonic3"], ["wavelength"], ["speed"], ["tension"], ["density"]], items:[0, 1, 2, 3, 4]},
    // Ids 16 to 19 were named by the first-group briefs (claude/*-check-questions-brief.md) and built later.
    // The Physics Graphing prefix is PHLC because PLC is the Simple Pendulum lab check.
    {id:16, prefix:"PHLC", slug:"physics-graphing-lab", setting:"Lab check", name:"Physics Graphing Lab", maxItems:5,
      stats:[["steady", "Steady velocity"], ["speedup", "Speeding up from rest"], ["turn", "Where the cart turns around"],
        ["stop", "Slowing to a stop"], ["left", "Speeding up to the left"]],
      totals:[["steady"], ["speedup"], ["turn"], ["stop"], ["left"]], items:[0, 1, 2, 3, 4]},
    // The Circuit Builder prefix is CILC because CLC is the Collision Carts lab check.
    {id:17, prefix:"CILC", slug:"circuit-builder", setting:"Lab check", name:"Circuit Builder", maxItems:5,
      stats:[["onebulb", "One bulb"], ["series", "Two bulbs in series"], ["share", "Resistors share the voltage"],
        ["parallel", "Two bulbs in parallel"], ["mixed", "One bulb, then two in parallel"]],
      totals:[["onebulb"], ["series"], ["share"], ["parallel"], ["mixed"]], items:[0, 1, 2, 3, 4]},
    {id:18, prefix:"ELC", slug:"equipotential-lab", setting:"Lab check", name:"Equipotential & Electric Field Mapping", maxItems:5,
      stats:[["closer", "Closer to a charge"], ["field", "The field weakens faster"], ["dipole", "Zero voltage, but not zero field"],
        ["like", "Zero field, but not zero voltage"], ["around", "Around a charge"]],
      totals:[["closer"], ["field"], ["dipole"], ["like"], ["around"]], items:[0, 1, 2, 3, 4]},
    {id:19, prefix:"FLC", slug:"faraday-lab", setting:"Lab check", name:"Faraday’s Law: Magnet Drop", maxItems:5,
      stats:[["plastic", "Plastic tube"], ["copper", "Copper tube"], ["slot", "Slotted copper tube"],
        ["strong", "A stronger magnet"], ["poles", "Reverse the poles"]],
      totals:[["plastic"], ["copper"], ["slot"], ["strong"], ["poles"]], items:[0, 1, 2, 3, 4]},
    // The Calorimetry prefix is CALC because CLC is the Collision Carts lab check.
    {id:20, prefix:"CALC", slug:"calorimetry-lab", setting:"Lab check", name:"Calorimetry & Enthalpy", maxItems:5,
      stats:[["balance", "Heated copper in water"], ["sign", "The sign of the temperature change"], ["mass", "Double the metal mass"],
        ["acid", "Acid and base"], ["cold", "A metal colder than the water"]],
      totals:[["balance"], ["sign"], ["mass"], ["acid"], ["cold"]], items:[0, 1, 2, 3, 4]},
    // The Gravimetric Analysis prefix is GRLC because GLC is the Gas Laws and KMT Lab check.
    {id:21, prefix:"GRLC", slug:"gravimetric-lab", setting:"Lab check", name:"Gravimetric Analysis", maxItems:5,
      stats:[["mass", "Mass by difference"], ["constant", "Constant mass"], ["precip", "Mass of the precipitate"],
        ["moles", "Moles from the mole ratio"], ["identify", "Identify the unknown"]],
      totals:[["mass"], ["constant"], ["precip"], ["moles"], ["identify"]], items:[0, 1, 2, 3, 4]},
    {id:22, prefix:"MLC", slug:"metals-lab", setting:"Lab check", name:"Metals, Nonmetals & Metalloids", maxItems:5,
      stats:[["luster", "Color and luster of Unknown C"], ["conduct", "Conductivity of Unknown C"], ["press", "Pressing Unknown C"],
        ["acid", "Unknown A in hydrochloric acid"], ["open", "Open circuit or no current"]],
      totals:[["luster"], ["conduct"], ["press"], ["acid"], ["open"]], items:[0, 1, 2, 3, 4]},
    // The Chemical Bonding prefix is CHLC because CLC is the Collision Carts lab check.
    {id:23, prefix:"CHLC", slug:"chemical-bonding-lab", setting:"Lab check", name:"Chemical Bonding Lab", maxItems:5,
      stats:[["solid", "Solid conductivity"], ["water", "Dissolving and conducting"], ["melt", "Melting at 300 °C"],
        ["solvent", "Like dissolves like"], ["press", "Malleable or brittle"]],
      totals:[["solid"], ["water"], ["melt"], ["solvent"], ["press"]], items:[0, 1, 2, 3, 4]},
    {id:24, prefix:"NLC", slug:"net-ionic-lab", setting:"Lab check", name:"Net Ionic Reactions", maxItems:5,
      stats:[["silver", "A precipitate forms"], ["none", "A color change, no reaction"], ["single", "A metal displaces a metal ion"],
        ["balance", "Balance and states"], ["spectator", "Spectator ions"]],
      totals:[["silver"], ["none"], ["single"], ["balance"], ["spectator"]], items:[0, 1, 2, 3, 4]},
    // The Electrochemistry prefix is ELLC because ELC is the Equipotential lab check.
    {id:25, prefix:"ELLC", slug:"electrochemistry-lab", setting:"Lab check", name:"Electrochemistry Cell Builder", maxItems:5,
      stats:[["voltage", "Cell voltage"], ["anode", "Anode and cathode"], ["atoms", "Atoms lost and gained"],
        ["reverse", "Running a cell in reverse"], ["bridge", "The salt bridge"]],
      totals:[["voltage"], ["anode"], ["atoms"], ["reverse"], ["bridge"]], items:[0, 1, 2, 3, 4]},
    // The Equilibrium Sandbox prefix is EQLC because ELC is kept for the Equipotential lab.
    {id:26, prefix:"EQLC", slug:"equilibrium-lab", setting:"Lab check", name:"Equilibrium Sandbox", maxItems:5,
      stats:[["reactant", "Add reactant"], ["squeeze", "Squeeze the vessel"], ["heat", "Heat the reaction"],
        ["rates", "Dynamic equilibrium"], ["kcvol", "Constant or quotient"]],
      totals:[["reactant"], ["squeeze"], ["heat"], ["rates"], ["kcvol"]], items:[0, 1, 2, 3, 4]},
    // The Iodine Clock prefix is IOLC because ILC is the Inclined Plane lab check.
    {id:27, prefix:"IOLC", slug:"iodine-clock-lab", setting:"Lab check", name:"Iodine Clock", maxItems:5,
      stats:[["dilution", "Diluting the stock"], ["half", "Less iodate, longer wait"], ["warm", "A warm bath"],
        ["ice", "An ice bath and mixing"], ["challenge", "Beat the 20-second clock"]],
      totals:[["dilution"], ["half"], ["warm"], ["ice"], ["challenge"]], items:[0, 1, 2, 3, 4]},
    {id:28, prefix:"RLC", slug:"reaction-energy-lab", setting:"Lab check", name:"Reaction Energy", maxItems:5,
      stats:[["warm", "Ice warmed through melting"], ["steam", "Steam condensing"], ["hess", "Hess's law, reverse and multiply"],
        ["bonds", "Bond enthalpies"], ["koh", "Dissolving KOH"]],
      totals:[["warm"], ["steam"], ["hess"], ["bonds"], ["koh"]], items:[0, 1, 2, 3, 4]},
    // The pH & Buffer prefix is PBLC (pH + Buffer) because PLC is the Pendulum and PHLC (id 16) is the Physics Graphing Lab.
    {id:29, prefix:"PBLC", slug:"ph-buffer-lab", setting:"Lab check", name:"pH & Buffer Lab", maxItems:5,
      stats:[["weak", "A weak acid"], ["base", "A strong base"], ["hh", "Build a buffer"],
        ["stress", "Buffer versus acid"], ["indicator", "Pick the indicator"]],
      totals:[["weak"], ["base"], ["hh"], ["stress"], ["indicator"]], items:[0, 1, 2, 3, 4]},
    // The Equilibrium Constant prefix is EKLC because ELC is the Equipotential lab and EQLC the Equilibrium Sandbox.
    {id:30, prefix:"EKLC", slug:"equilibrium-k-lab", setting:"Lab check", name:"Equilibrium Constant", maxItems:5,
      stats:[["quotient", "The reaction quotient Q"], ["stress", "Adding a product"], ["equilibrium", "Equilibrium concentrations"],
        ["heat", "Temperature changes K"], ["small", "A very small K"]],
      totals:[["quotient"], ["stress"], ["equilibrium"], ["heat"], ["small"]], items:[0, 1, 2, 3, 4]},
    // The Free Energy prefix is FRLC because FLC is kept for the Faraday lab check.
    {id:31, prefix:"FRLC", slug:"free-energy-lab", setting:"Lab check", name:"Free Energy Lab", maxItems:5,
      stats:[["entropy", "Entropy change from tables"], ["gibbs", "Gibbs energy at 298 K"], ["cross", "The crossover temperature"],
        ["catalyst", "A catalyst and the barrier"], ["k", "From Gibbs energy to K"]],
      totals:[["entropy"], ["gibbs"], ["cross"], ["catalyst"], ["k"]], items:[0, 1, 2, 3, 4]},
    // Ids 16 to 31 are reserved by the first-group lab check briefs, and 32 to 40 by the second group (see
    // claude/lab-check-code-format-brief.md). Ids from 32 up use the extended field.
    {id:32, prefix:"BLC", slug:"beers-law-lab", setting:"Lab check", name:"Beer's Law Spectrophotometer", maxItems:5,
      stats:[["blank", "Zero with the blank"], ["standard", "Absorbance of a standard"], ["offpeak", "Away from the peak"],
        ["slope", "The slope of the calibration line"], ["unknown", "Find the unknown"]],
      totals:[["blank"], ["standard"], ["offpeak"], ["slope"], ["unknown"]], items:[0, 1, 2, 3, 4]},
    // The Flame Test prefix is FLLC because FLC is reserved for the Faraday lab check.
    {id:33, prefix:"FLLC", slug:"flame-test-lab", setting:"Lab check", name:"Virtual Flame Test Lab", maxItems:5,
      stats:[["lithium", "Lithium's flame"], ["green", "Green flames"], ["group1", "Group 1 chlorides"],
        ["tray", "The tray counter"], ["unknown", "Identify the unknown"]],
      totals:[["lithium"], ["green"], ["group1"], ["tray"], ["unknown"]], items:[0, 1, 2, 3, 4]},
    // The Gas Laws Sandbox prefix is GALC because GLC is the Gas Laws and KMT Lab check and GAS its investigations.
    {id:34, prefix:"GALC", slug:"gas-laws", setting:"Lab check", name:"Gas Laws Sandbox", maxItems:5,
      stats:[["boyle", "Boyle's law"], ["kelvin", "Charles's law and kelvin"], ["gaylussac", "Gay-Lussac's law"],
        ["avogadro", "Avogadro's law"], ["combined", "Two changes in a row"]],
      totals:[["boyle"], ["kelvin"], ["gaylussac"], ["avogadro"], ["combined"]], items:[0, 1, 2, 3, 4]},
    // The Kinetics prefix is KLC, the lab's initial plus LC; the lab's own ids use zsa-kn-, so its Lab check uses zsa-kt-.
    {id:35, prefix:"KLC", slug:"kinetics-lab", setting:"Lab check", name:"Kinetics and Collision Theory Sandbox", maxItems:5,
      stats:[["temp", "Temperature and the share that react"], ["ea", "Lowering the activation energy"], ["catalyst", "Adding a catalyst"],
        ["rt", "Average collision energy"], ["both", "A catalyst and a higher temperature"]],
      totals:[["temp"], ["ea"], ["catalyst"], ["rt"], ["both"]], items:[0, 1, 2, 3, 4]},
    {id:36, prefix:"LLC", slug:"limiting-reactant", setting:"Lab check", name:"Limiting Reactant Visualizer", maxItems:5,
      stats:[["limiting", "The limiting reactant"], ["excess", "Adding more of the excess reactant"], ["left", "Excess left over"],
        ["exact", "Exactly the right ratio"], ["ratio", "The mole ratio in the equation"]],
      totals:[["limiting"], ["excess"], ["left"], ["exact"], ["ratio"]], items:[0, 1, 2, 3, 4]},
    // The Solutions Lab prefix is SOLC because SLC is the Snell's Law lab check. 37 is an extended id.
    {id:37, prefix:"SOLC", slug:"solutions-lab", setting:"Lab check", name:"Solutions Lab", maxItems:5,
      stats:[["molarity", "Molarity of a solution"], ["water", "Liters of solution, not water"], ["dilute", "Diluting a stock solution"],
        ["cooling", "Crystals on cooling"], ["gas", "Gas solubility and temperature"]],
      totals:[["molarity"], ["water"], ["dilute"], ["cooling"], ["gas"]], items:[0, 1, 2, 3, 4]},
    // The Virtual Titration Simulator prefix is TLC (Titration plus LC); see claude/titration-check-questions-brief.md.
    {id:38, prefix:"TLC", slug:"titration-lab", setting:"Lab check", name:"Virtual Titration Simulator", maxItems:5,
      stats:[["volume", "Volume at the endpoint"], ["weak", "A weak acid's starting pH"], ["eqph", "pH at the equivalence point"],
        ["indicator", "Choosing an indicator"], ["unknown", "Finding an unknown concentration"]],
      totals:[["volume"], ["weak"], ["eqph"], ["indicator"], ["unknown"]], items:[0, 1, 2, 3, 4]},
    // The Leaf Disk Lab prefix is LDLC (leaf disk plus LC).
    {id:39, prefix:"LDLC", slug:"leaf-disk-lab", setting:"Lab check", name:"Leaf Disk Lab", maxItems:5,
      stats:[["bicarb", "Water or bicarbonate"], ["green", "Green light"], ["distance", "Lamp distance"],
        ["temp", "The best temperature"], ["fair", "A fair test"]],
      totals:[["bicarb"], ["green"], ["distance"], ["temp"], ["fair"]], items:[0, 1, 2, 3, 4]},
    // The Population Sampling Lab prefix is PSLC (population sampling plus LC; PLC is the Simple Pendulum and PTR Periodic Trends).
    {id:40, prefix:"PSLC", slug:"population-sampling-lab", setting:"Lab check", name:"Population Sampling Lab", maxItems:5,
      stats:[["meadow", "Estimate the meadow"], ["error", "Off by"], ["recap", "Estimate the pond"],
        ["spread", "Small or large catches"], ["wear", "Tags fall off"]],
      totals:[["meadow"], ["error"], ["recap"], ["spread"], ["wear"]], items:[0, 1, 2, 3, 4]},
    {id:41, prefix:"ISLC", slug:"isotope-lab", setting:"Lab check", name:"Isotope Sorting Lab", maxItems:5,
      stats:[["isotope", "Which isotope is it?"], ["count", "Count one bin"], ["percent", "The rarest isotope"],
        ["average", "Average atomic mass"], ["sample", "Why bigger samples land closer"]],
      totals:[["isotope"], ["count"], ["percent"], ["average"], ["sample"]], items:[0, 1, 2, 3, 4]},
    // The Molar Mass Trap prefix is MMLC because MLC is the Metals lab check.
    {id:42, prefix:"MMLC", slug:"molar-mass-trap-lab", setting:"Lab check", name:"Molar Mass Trap Lab", maxItems:5,
      stats:[["diameter", "Water on wax paper"], ["spread", "Mineral oil on wax paper"], ["race", "The steel shot race"],
        ["mix", "Water and glycerin"], ["layers", "Water and 1-octanol"]],
      totals:[["diameter"], ["spread"], ["race"], ["mix"], ["layers"]], items:[0, 1, 2, 3, 4]},
    // The Nuclear Stability Model prefix is NSLC because NLC is the Net Ionic Reactions Lab check.
    {id:43, prefix:"NSLC", slug:"nuclear-stability", setting:"Lab check", name:"Nuclear Stability Model", maxItems:5,
      stats:[["ratio", "Neutrons per proton"], ["band", "The band of stability"], ["beta", "Beta decay makes a new element"],
        ["positron", "Too few neutrons"], ["chain", "Decay until stable"]],
      totals:[["ratio"], ["band"], ["beta"], ["positron"], ["chain"]], items:[0, 1, 2, 3, 4]},
    // The Crucible Oxide Lab prefix is COLC (crucible oxide plus LC); CLC is Collision Carts.
    {id:44, prefix:"COLC", slug:"crucible-oxide-lab", setting:"Lab check", name:"Crucible Oxide Lab", maxItems:5,
      stats:[["oxygen", "Oxygen by difference"], ["formula", "The formula of magnesium oxide"], ["constant", "Constant mass"],
        ["empirical", "The empirical formula of tin oxide"], ["smoke", "White smoke"]],
      totals:[["oxygen"], ["formula"], ["constant"], ["empirical"], ["smoke"]], items:[0, 1, 2, 3, 4]},
    // The Redox mode of the Virtual Titration Simulator has its own Lab check, so the five TLC questions and the codes
    // already earned are unchanged. TRLC is titration redox plus LC. Same slug as TLC, like the two Lewis builder entries.
    {id:45, prefix:"TRLC", slug:"titration-lab", setting:"Redox Lab check", name:"Virtual Titration Simulator", maxItems:5,
      stats:[["volume", "Volume at the redox endpoint"], ["fade", "Why the purple fades"], ["endpoint", "The first lasting pale pink"],
        ["moles", "Moles of iron(II) from the 5 to 1 ratio"], ["unknown", "Finding an unknown iron(II) concentration"]],
      totals:[["volume"], ["fade"], ["endpoint"], ["moles"], ["unknown"]], items:[0, 1, 2, 3, 4]},
    // The Cooling curve mode of the Reaction Energy Lab has its own Lab check, so the five RLC questions and the codes
    // already earned are unchanged. CCLC is cooling curve plus LC. Same slug as RLC, like TLC and TRLC.
    {id:46, prefix:"CCLC", slug:"reaction-energy-lab", setting:"Cooling curve Lab check", name:"Reaction Energy", maxItems:5,
      stats:[["lauric", "Lauric acid freezing point"], ["labels", "Label the segments"], ["plateau", "Energy on the flat segment"],
        ["dip", "Supercooling"], ["mass", "Twice the mass"]],
      totals:[["lauric"], ["labels"], ["plateau"], ["dip"], ["mass"]], items:[0, 1, 2, 3, 4]},
    // The Metals Reactivity Lab prefix is MRLC (metals reactivity plus LC); MLC is the Metals lab check.
    {id:47, prefix:"MRLC", slug:"metals-reactivity-lab", setting:"Lab check", name:"Metals Reactivity Lab", maxItems:5,
      stats:[["group", "Down group 1"], ["pink", "Why the water turns pink"], ["acid", "Magnesium and aluminum in acid"],
        ["distance", "Why potassium reacts fastest"], ["charge", "Why aluminum reacts slowest"]],
      totals:[["group"], ["pink"], ["acid"], ["distance"], ["charge"]], items:[0, 1, 2, 3, 4]},
    // The Ion Ratio Lab prefix is IRLC (ion ratio plus LC); ICT is the Ion Charge Trainer.
    {id:48, prefix:"IRLC", slug:"ion-ratio-lab", setting:"Lab check", name:"Ion Ratio Lab", maxItems:5,
      stats:[["mgcl", "Magnesium and chlorine"], ["mgn", "Magnesium and nitrogen"], ["cao", "Calcium oxide cutouts"],
        ["alo", "Aluminum oxide cutouts"], ["zero", "Why the charges add to zero"]],
      totals:[["mgcl"], ["mgn"], ["cao"], ["alo"], ["zero"]], items:[0, 1, 2, 3, 4]},
    // The Properties of Liquids Lab prefix is LPLC (liquid properties plus LC); LLC is the Limiting Reactant Visualizer.
    {id:49, prefix:"LPLC", slug:"liquid-properties-lab", setting:"Lab check", name:"Properties of Liquids Lab", maxItems:5,
      stats:[["penny", "Water and acetone on the penny"], ["evap", "Evaporation of water and acetone"], ["mix", "Like dissolves like"],
        ["series", "Order of the alcohols"], ["size", "Why 1-butanol is slowest"]],
      totals:[["penny"], ["evap"], ["mix"], ["series"], ["size"]], items:[0, 1, 2, 3, 4]},
    // The Stoichiometry Yield Lab prefix is SYLC (stoichiometry yield plus LC); SLC is the Snell's Law lab check.
    {id:50, prefix:"SYLC", slug:"stoichiometry-yield-lab", setting:"Lab check", name:"Stoichiometry Yield Lab", maxItems:5,
      stats:[["limiting", "Find the limiting reactant"], ["theoretical", "Theoretical yield"], ["evidence", "Evidence in the beaker"],
        ["percent", "Percent yield at constant mass"], ["wet", "Over 100%"]],
      totals:[["limiting"], ["theoretical"], ["evidence"], ["percent"], ["wet"]], items:[0, 1, 2, 3, 4]},
    // The Molar Volume of Hydrogen Lab prefix is MVLC (molar volume plus LC).
    {id:51, prefix:"MVLC", slug:"molar-volume-lab", setting:"Lab check", name:"Molar Volume of Hydrogen Lab", maxItems:5,
      stats:[["moles", "Moles of hydrogen"], ["pressure", "Pressure of the dry hydrogen"], ["stp", "Volume at STP"],
        ["molar", "Molar volume"], ["bubble", "An air bubble"]],
      totals:[["moles"], ["pressure"], ["stp"], ["molar"], ["bubble"]], items:[0, 1, 2, 3, 4]},
    // The Gas Discharge Tube Lab prefix is GDLC (gas discharge plus LC); GLC is the Gas Laws and KMT Lab check.
    {id:52, prefix:"GDLC", slug:"gas-discharge-lab", setting:"Lab check", name:"Gas Discharge Tube Lab", maxItems:5,
      stats:[["neon", "Why neon glows red-orange"], ["unknownA", "Identify Unknown A"], ["unknownB", "Identify Unknown B"],
        ["energy", "Energy of a photon"], ["drop", "The biggest drop"]],
      totals:[["neon"], ["unknownA"], ["unknownB"], ["energy"], ["drop"]], items:[0, 1, 2, 3, 4]},
    // The Biomolecules Food Testing Lab prefix is BMLC (biomolecules plus LC); BLC is the Beer's Law Lab check.
    {id:53, prefix:"BMLC", slug:"biomolecules-lab", setting:"Lab check", name:"Biomolecules Food Testing Lab", maxItems:5,
      stats:[["control", "The water control"], ["sugar", "The most sugar"], ["starch", "Starch in the sugar test"],
        ["foodA", "Nutrients in Mystery food A"], ["foodB", "Name Mystery food B"]],
      totals:[["control"], ["sugar"], ["starch"], ["foodA"], ["foodB"]], items:[0, 1, 2, 3, 4]},
    // The Homeostasis Feedback Loop Lab prefix is HFLC (homeostasis feedback plus LC); HLC is the Hooke's Law Lab check.
    {id:54, prefix:"HFLC", slug:"homeostasis-lab", setting:"Lab check", name:"Homeostasis Feedback Loop Lab", maxItems:5,
      stats:[["insulin", "Insulin after a meal"], ["glucagon", "Glucagon during exercise"], ["cold", "Staying warm in the cold"],
        ["sugarOff", "Blood sugar sensor off"], ["tempOff", "Temperature sensor off"]],
      totals:[["insulin"], ["glucagon"], ["cold"], ["sugarOff"], ["tempOff"]], items:[0, 1, 2, 3, 4]},
    // The Virtual Microscope and Cell Structure Lab prefix is VMLC (virtual microscope plus LC).
    {id:55, prefix:"VMLC", slug:"microscope-lab", setting:"Lab check", name:"Virtual Microscope and Cell Structure Lab", maxItems:5,
      stats:[["power", "Fewer cells at higher power"], ["fit", "Bacteria across a cheek cell"], ["prokaryote", "Find the prokaryote"],
        ["plant", "Plant or animal"], ["mito", "Mitochondria stopped"]],
      totals:[["power"], ["fit"], ["prokaryote"], ["plant"], ["mito"]], items:[0, 1, 2, 3, 4]},
    // The Energy Pyramid and Trophic Cascade Lab prefix is EPLC (energy pyramid plus LC).
    {id:56, prefix:"EPLC", slug:"energy-pyramid-lab", setting:"Lab check", name:"Energy Pyramid and Trophic Cascade Lab", maxItems:5,
      stats:[["tenpct", "The 10 percent rule"], ["heat", "Where the energy goes"], ["drought", "A drought year"],
        ["cascade", "Trophic cascade"], ["keystone", "Keystone species"]],
      totals:[["tenpct"], ["heat"], ["drought"], ["cascade"], ["keystone"]], items:[0, 1, 2, 3, 4]},
    // The Meiosis and Crossing Over Lab prefix is MELC (meiosis plus LC; MLC is the Metals lab check).
    {id:57, prefix:"MELC", slug:"meiosis-lab", setting:"Lab check", name:"Meiosis and Crossing Over Lab", maxItems:5,
      stats:[["halve", "Chromosomes after meiosis"], ["when", "When the number is halved"], ["assort", "Kinds of gametes"],
        ["crossing", "Crossing over"], ["nondis", "Nondisjunction"]],
      totals:[["halve"], ["when"], ["assort"], ["crossing"], ["nondis"]], items:[0, 1, 2, 3, 4]},
    // The Is This Water Safe? Copper Dilution Lab prefix is WSLC (water safe plus LC).
    {id:58, prefix:"WSLC", slug:"water-safe-lab", setting:"Lab check", name:"Is This Water Safe? Copper Dilution Lab", maxItems:5,
      stats:[["limit", "The limit in mol/L"], ["step1", "The first dilution"], ["pipet", "Why a volumetric pipet"],
        ["trap", "The tap that looks safe"], ["verdict", "Taps above the limit"]],
      totals:[["limit"], ["step1"], ["pipet"], ["trap"], ["verdict"]], items:[0, 1, 2, 3, 4]},
    // The Photoelectric Effect Lab prefix is PELC (photoelectric plus LC; PLC is the Simple Pendulum).
    {id:59, prefix:"PELC", slug:"photoelectric-lab", setting:"Lab check", name:"Photoelectric Effect Lab", maxItems:5,
      stats:[["bright", "A brighter lamp"], ["threshold", "Threshold frequency of Metal X"], ["metal", "Identify Metal X"],
        ["kinetic", "Kinetic energy of an electron"], ["below", "Bright light past the threshold"]],
      totals:[["bright"], ["threshold"], ["metal"], ["kinetic"], ["below"]], items:[0, 1, 2, 3, 4]},
    // The Building Elements Lab prefix is BELC (building elements plus LC).
    {id:60, prefix:"BELC", slug:"building-elements-lab", setting:"Lab check", name:"Building Elements Lab", maxItems:5,
      stats:[["isotope", "One more neutron"], ["hund", "Which rule is broken"], ["config", "The full configuration"],
        ["noble", "Noble gas notation"], ["exception", "Chromium's exception"]],
      totals:[["isotope"], ["hund"], ["config"], ["noble"], ["exception"]], items:[0, 1, 2, 3, 4]},
    // The Fluid Flow Lab prefix is FFLC (fluid flow plus LC; FLC is the Faraday lab check, FLLC the Flame Test Lab).
    {id:61, prefix:"FFLC", slug:"fluid-flow-lab", setting:"Lab check", name:"Fluid Flow Lab", maxItems:5,
      stats:[["throat", "Speed in the narrow section"], ["pipex", "Size of Pipe X"], ["pressure", "Pressure difference"],
        ["exit", "Exit speed from the tank"], ["slope", "Slope of the graph"]],
      totals:[["throat"], ["pipex"], ["pressure"], ["exit"], ["slope"]], items:[0, 1, 2, 3, 4]},
    // The Torque and Rotation Lab prefix is TQLC (torque plus LC; TLC is the titration lab check, TRLC its Redox mode).
    {id:62, prefix:"TQLC", slug:"torque-rotation-lab", setting:"Lab check", name:"Torque and Rotation Lab", maxItems:5,
      stats:[["massx", "Mass X"], ["stick", "Mass of the meter stick"], ["alpha", "Angular acceleration"],
        ["inertia", "Rotational inertia"], ["objectx", "Identify Object X"]],
      totals:[["massx"], ["stick"], ["alpha"], ["inertia"], ["objectx"]], items:[0, 1, 2, 3, 4]},
    // The Work and Energy Lab prefix is WELC (work and energy plus LC; no other prefix starts with WE).
    {id:63, prefix:"WELC", slug:"work-energy-lab", setting:"Lab check", name:"Work and Energy Lab", maxItems:5,
      stats:[["spring", "Spring constant"], ["thermal", "Thermal energy"], ["friction", "Coefficient of kinetic friction"],
        ["power", "Motor X's power"], ["work", "Work done by the spring"]],
      totals:[["spring"], ["thermal"], ["friction"], ["power"], ["work"]], items:[0, 1, 2, 3, 4]},
    // The Circular Motion and Gravity Lab prefix is CGLC (circular motion and gravity plus LC; CLC is Collision Carts, and no other prefix starts with CG).
    {id:64, prefix:"CGLC", slug:"circular-gravity-lab", setting:"Lab check", name:"Circular Motion and Gravity Lab", maxItems:5,
      stats:[["puck", "Puck X's mass"], ["speed", "Speed at the top"], ["cart", "Cart X's mass"],
        ["planet", "Planet X's mass"], ["kepler", "Period at twice the radius"]],
      totals:[["puck"], ["speed"], ["cart"], ["planet"], ["kepler"]], items:[0, 1, 2, 3, 4]},
    // The Hardy-Weinberg Lab prefix is HWLC (Hardy-Weinberg plus LC; HLC and HFLC do not start it, and no other prefix starts with HW).
    {id:65, prefix:"HWLC", slug:"hardy-weinberg-lab", setting:"Lab check", name:"Hardy-Weinberg Lab", maxItems:5,
      stats:[["patchp", "Allele frequency in a new patch"], ["patchpink", "Expected pink plants"], ["garden", "Pink seedlings"],
        ["chi", "Chi-square for Field C"], ["conclude", "Field C's conclusion"]],
      totals:[["patchp"], ["patchpink"], ["garden"], ["chi"], ["conclude"]], items:[0, 1, 2, 3, 4]},
    // The Water Potential and Transpiration Lab prefix is WPLC (water potential plus LC; WLC is unused, and no other
    // prefix starts with WP or is started by it).
    {id:66, prefix:"WPLC", slug:"water-potential-lab", setting:"Lab check", name:"Water Potential and Transpiration Lab", maxItems:5,
      stats:[["beaker", "Bag D's beaker"], ["slide", "The 0.25 M slide"], ["fan", "Rate with the fan"],
        ["ratio", "Lower and upper surfaces"], ["lamp", "Why the lamp raised the rate"]],
      totals:[["beaker"], ["slide"], ["fan"], ["ratio"], ["lamp"]], items:[0, 1, 2, 3, 4]},
    // The Gel Electrophoresis and Restriction Mapping Lab prefix is GELC (gel electrophoresis plus LC; GLC is the Gas
    // Laws and KMT Lab check, but GELC neither starts it nor is started by it, nor by GALC, GDLC or GRLC).
    {id:67, prefix:"GELC", slug:"gel-electrophoresis-lab", setting:"Lab check", name:"Gel Electrophoresis and Restriction Mapping Lab", maxItems:5,
      stats:[["time", "A 15-minute run"], ["sizeA", "Sample A's size"], ["holds", "The piece with the EcoRI site"],
        ["match", "Whose DNA matches"], ["bright", "The bright band"]],
      totals:[["time"], ["sizeA"], ["holds"], ["match"], ["bright"]], items:[0, 1, 2, 3, 4]},
    // The Population Growth Lab prefix is PGLC (population growth plus LC; PLC is the Simple Pendulum, but PGLC neither
    // starts it nor is started by it, nor by PBLC, PELC, PHLC, PRLC, PSLC or PTR).
    {id:68, prefix:"PGLC", slug:"population-growth-lab", setting:"Lab check", name:"Population Growth Lab", maxItems:5,
      stats:[["double", "Doubling time"], ["perday", "New fronds per day"], ["hemo", "Hemocytometer count"],
        ["over", "Above carrying capacity"], ["wolves", "Wolves"]],
      totals:[["double"], ["perday"], ["hemo"], ["over"], ["wolves"]], items:[0, 1, 2, 3, 4]},
    // The Chi-Square Genetics Lab prefix is CSLC (chi-square plus LC; CLC is the Circuit Builder, but CSLC neither
    // starts it nor is started by it, nor by CALC, CCLC, CGLC, CHLC, CILC or COLC).
    {id:69, prefix:"CSLC", slug:"chi-square-genetics-lab", setting:"Lab check", name:"Chi-Square Genetics Lab", maxItems:5,
      stats:[["testear", "Test cross ear"], ["chi", "χ² for the test cross"], ["conclude", "Conclusion"],
        ["rf", "Purple eyes"], ["order", "Where is pr?"]],
      totals:[["testear"], ["chi"], ["conclude"], ["rf"], ["order"]], items:[0, 1, 2, 3, 4]},
    // The Angular Momentum Lab prefix is AMLC (angular momentum plus LC; ALC is the Atwood Machine Lab check, but AMLC
    // neither starts it nor is started by it).
    {id:70, prefix:"AMLC", slug:"angular-momentum-lab", setting:"Lab check", name:"Angular Momentum Lab", maxItems:5,
      stats:[["impulse", "Angular impulse"], ["wheel", "Wheel X's rotational inertia"], ["pullin", "Pulling the masses in"],
        ["energy", "Kinetic energy change"], ["ringx", "Ring X's rotational inertia"]],
      totals:[["impulse"], ["wheel"], ["pullin"], ["energy"], ["ringx"]], items:[0, 1, 2, 3, 4]}
  ];
  // The fixed fields, least significant first: [name, how many values]. Then one total per totals group (0 to
  // maxItems) and one first-try count per stat (0 to its total). Show me and Hint counts stop at their top value.
  var FIELDS = [["activity", 32], ["major", 8], ["minor", 32], ["day", 8192], ["show", 64], ["hints", 128]];
  var LIMIT = {show:63, hints:127};
  // An id of 32 or more writes 0 in the activity field, then id - 32 in a field of 1024 values right after it. Both
  // radixes are powers of 32, so the activity is still exactly the last payload character and the extended id
  // exactly the two before it.
  var EXTENDED = {first:32, size:1024};
  function extended(spec) {return spec.id >= EXTENDED.first;}
  function idFields(id) {return id >= EXTENDED.first ? [[0, 32], [id - EXTENDED.first, EXTENDED.size]] : [[id, 32]];}

  function find(list, test) {for (var i = 0; i < list.length; i++) if (test(list[i])) return list[i]; return null;}
  function activity(ref) {return find(ACTIVITIES, function (a) {return a.id === ref || a.slug === ref || a.prefix === ref;});}

  // ---------- Dates ----------
  // The completion day is the calendar day in America/Chicago, counted from 2026-01-01 (day 0).
  function dayNumber(date) {
    var y, m, d;
    try {
      var parts = new Intl.DateTimeFormat("en-US", {timeZone:ZONE, year:"numeric", month:"numeric", day:"numeric"}).formatToParts(date);
      var get = function (type) {return Number(find(parts, function (p) {return p.type === type;}).value);};
      y = get("year"); m = get("month"); d = get("day");
    } catch (e) {
      y = date.getFullYear(); m = date.getMonth() + 1; d = date.getDate(); // no time zone data: the device's own day
    }
    return Math.round((Date.UTC(y, m - 1, d) - EPOCH) / DAY);
  }
  function isoDate(day) {return new Date(EPOCH + day * DAY).toISOString().slice(0, 10);}

  // ---------- Numbers in base 32 ----------
  // The payload is one whole number built from the fields in mixed radix, written in base 32. Numbers are lists of
  // base 32 digits, least significant first, so no field size is limited by JavaScript's number precision.
  function mulAdd(digits, m, a) {
    var carry = a;
    for (var i = 0; i < digits.length; i++) {var v = digits[i] * m + carry; digits[i] = v % 32; carry = Math.floor(v / 32);}
    while (carry) {digits.push(carry % 32); carry = Math.floor(carry / 32);}
    return digits;
  }
  function divMod(digits, m) {
    var rem = 0;
    for (var i = digits.length - 1; i >= 0; i--) {var v = rem * 32 + digits[i]; digits[i] = Math.floor(v / m); rem = v % m;}
    return rem;
  }
  // How many base 32 digits the largest payload of an activity needs.
  function payloadLength(spec) {
    var digits = [1];
    FIELDS.forEach(function (f) {mulAdd(digits, f[1], 0);});
    if (extended(spec)) mulAdd(digits, EXTENDED.size, 0);
    for (var i = 0; i < spec.totals.length + spec.stats.length; i++) mulAdd(digits, spec.maxItems + 1, 0);
    while (digits.length > 1 && digits[digits.length - 1] === 0) digits.pop();
    // The largest payload is one less than the product: one digit fewer when the product is a power of 32.
    var power = digits[digits.length - 1] === 1 && digits.slice(0, -1).every(function (d) {return d === 0;});
    return power ? digits.length - 1 : digits.length;
  }

  // ---------- Check characters ----------
  // Two characters over the prefix and payload. The first is a weighted sum in GF(32) with weights from the key:
  // every weight is 2 or more and differs from its neighbor, so any one changed character and any swap of two
  // neighbors changes it. The second is a hash of the key and the characters, which catches most other edits.
  function gmul(a, b) {
    var out = 0;
    for (var i = 0; i < 5; i++) {
      if (b & 1) out ^= a;
      b >>= 1; a <<= 1;
      if (a & 32) a ^= 37; // x^5 + x^2 + 1
    }
    return out;
  }
  function fnv(h, value) {return Math.imul(h ^ value, 16777619);}
  var keyHash = 2166136261;
  for (var k = 0; k < KEY.length; k++) keyHash = fnv(keyHash, KEY.charCodeAt(k));
  var WEIGHTS = [], START = keyHash >>> 27;
  (function () {
    var h = keyHash;
    for (var i = 0; i < 64; i++) {
      h = fnv(h, i + 1);
      var w = 2 + ((h >>> 8) % 30);
      if (i && w === WEIGHTS[i - 1]) w = w === 31 ? 2 : w + 1;
      WEIGHTS.push(w);
    }
  }());
  function checks(values) {
    var c1 = START, h = keyHash;
    values.forEach(function (v, i) {c1 ^= gmul(WEIGHTS[i], v); h = fnv(h, v + 1);});
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12;
    return [c1, (h >>> 7) & 31];
  }
  // Prefix letters count as A = 0 to Z = 25 in the check.
  function prefixValues(prefix) {return prefix.split("").map(function (c) {return c.charCodeAt(0) - 65;});}

  // ---------- Writing and reading codes ----------
  function format(prefix, symbols) {
    var groups = [];
    for (var i = 0; i < symbols.length; i += GROUP) groups.push(symbols.slice(i, i + GROUP));
    return prefix + "-" + groups.join("-");
  }
  // The code read one character at a time, a pause between groups: "I C T, 1 A 2 B, ..."
  function spoken(code) {return code.split("-").map(function (g) {return g.split("").join(" ");}).join(", ");}

  // r: {activity (slug or id), version ("1.4.0"), day, items, totals {statKey: n}, results {statKey: n}, show, hints}.
  // `spec` replaces the registered entry (the tests use it to make codes for an unknown activity). Returns the code,
  // or null when the result does not fit the activity's layout (then no code is shown).
  function encode(r, spec) {
    spec = spec || activity(r.activity);
    if (!spec) return null;
    var v = /^(\d+)\.(\d+)/.exec(String(r.version || ""));
    if (!v) return null;
    if (!(Number.isInteger(spec.id) && spec.id >= 1 && spec.id < EXTENDED.first + EXTENDED.size)) return null;
    var fields = idFields(spec.id).concat([[Number(v[1]), 8], [Number(v[2]), 32], [r.day, 8192],
      [Math.min(r.show || 0, LIMIT.show), 64], [Math.min(r.hints || 0, LIMIT.hints), 128]]);
    var totals = r.totals || {}, results = r.results || {}, items = 0, ok = true;
    spec.totals.forEach(function (group, g) {
      var t = totals[group[0]] || 0;
      group.forEach(function (key) {if ((totals[key] || 0) !== t) ok = false;});
      if (spec.items.indexOf(g) >= 0) items += t;
      fields.push([t, spec.maxItems + 1]);
    });
    if (items !== r.items) ok = false;
    spec.stats.forEach(function (stat) {
      var t = totals[stat[0]] || 0;
      fields.push([results[stat[0]] || 0, t + 1]);
    });
    if (!ok || !fields.every(function (f) {return Number.isInteger(f[0]) && f[0] >= 0 && f[0] < f[1];})) return null;
    var digits = [0];
    for (var i = fields.length - 1; i >= 0; i--) mulAdd(digits, fields[i][1], fields[i][0]);
    var length = payloadLength(spec);
    while (digits.length < length) digits.push(0);
    var payload = digits.reverse();
    var all = prefixValues(spec.prefix).concat(payload);
    if (all.length > WEIGHTS.length) return null;
    return format(spec.prefix, payload.concat(checks(all)).map(function (d) {return ALPHABET.charAt(d);}).join(""));
  }

  // Reads one code (as found by `find`). today: the checker's day number. Returns {status, code, ...}:
  //   "valid"    the check characters match and every field is in range
  //   "typo"     a character is wrong, missing or swapped, or the code was edited
  //   "unknown"  a well-formed code from an activity this checker does not know
  //   "future"   a valid code dated after today
  function decode(text, today) {
    var out = {status:"typo", code:String(text).trim().toUpperCase()};
    // With hyphens the prefix is everything before the first one; without, it must be a registered prefix.
    var m = /^([A-Z]{2,4})-([0-9A-Z-]+)$/.exec(out.code);
    if (!m) {
      var spec0 = find(ACTIVITIES, function (a) {return out.code.indexOf(a.prefix) === 0;});
      m = spec0 && /^[0-9A-Z]+$/.test(out.code) ? [null, spec0.prefix, out.code.slice(spec0.prefix.length)] : null;
    }
    if (!m) return out;
    var prefix = m[1], chars = m[2].replace(/-/g, "").split(""), values = [];
    for (var i = 0; i < chars.length; i++) {
      var d = ALPHABET.indexOf(ALIASES[chars[i]] || chars[i]);
      if (d < 0) return out;
      values.push(d);
    }
    if (values.length < 3) return out;
    var payload = values.slice(0, -2), all = prefixValues(prefix).concat(payload);
    if (all.length > WEIGHTS.length) return out;
    var c = checks(all);
    if (c[0] !== values[values.length - 2] || c[1] !== values[values.length - 1]) return out;
    out.code = format(prefix, values.map(function (x) {return ALPHABET.charAt(x);}).join(""));
    out.prefix = prefix;
    // The activity id is the least significant field, which is exactly the last payload character. A 0 there means an
    // extended id, held in the two characters before it.
    var n = payload.length, id = payload[n - 1];
    if (id === 0) id = n >= 3 ? EXTENDED.first + payload[n - 2] + 32 * payload[n - 3] : -1;
    var spec = activity(id);
    if (!spec) {out.status = "unknown"; return out;}
    if (spec.prefix !== prefix || payload.length !== payloadLength(spec)) return out;
    var digits = payload.slice().reverse();
    function take(radix) {return divMod(digits, radix);}
    var f = {};
    FIELDS.forEach(function (field) {
      f[field[0]] = take(field[1]);
      if (field[0] === "activity" && extended(spec)) take(EXTENDED.size);
    });
    var totals = spec.totals.map(function () {return take(spec.maxItems + 1);});
    var items = 0;
    spec.items.forEach(function (g) {items += totals[g];});
    var stats = spec.stats.map(function (stat) {
      var g = spec.totals.findIndex(function (group) {return group.indexOf(stat[0]) >= 0;});
      return {key:stat[0], label:stat[1], total:totals[g], correct:take(totals[g] + 1)};
    });
    if (digits.some(function (x) {return x !== 0;}) || items > spec.maxItems) return out;
    if (totals.some(function (t) {return t > items;})) return out;
    out.activity = spec; out.version = f.major + "." + f.minor; out.day = f.day; out.date = isoDate(f.day);
    out.items = items; out.stats = stats;
    out.show = f.show; out.hints = f.hints; out.showMax = f.show === LIMIT.show; out.hintsMax = f.hints === LIMIT.hints;
    out.status = today !== undefined && f.day > today ? "future" : "valid";
    return out;
  }

  // Everything on a line that looks like a code, in order. A code has 2 to 4 letters, a hyphen and at least 8 more
  // characters in hyphen-separated groups. Without hyphens it must start with a registered prefix. Anything else on
  // the line (a date, a score) is ignored, but a hyphenated name such as Anne-Marie-Smith looks like a code too.
  // Both kinds of candidate are kept in the order they appear on the line, so a code without hyphens before a
  // hyphenated one comes first.
  function findCodes(line) {
    var re = /(^|[^A-Za-z0-9])([A-Za-z]{2,4}(?:-[0-9A-Za-z]{1,8}){2,})(?![A-Za-z0-9])/g, m, found = [];
    while ((m = re.exec(line))) {
      if (m[2].replace(/^[A-Za-z]+-/, "").replace(/-/g, "").length >= 8) found.push({at:m.index + m[1].length, text:m[2]});
    }
    var words = /[A-Za-z0-9]+/g;
    while ((m = words.exec(line))) {
      var w = m[0].toUpperCase();
      if (find(ACTIVITIES, function (a) {return w.indexOf(a.prefix) === 0 && w.length === a.prefix.length + payloadLength(a) + 2;})) found.push({at:m.index, text:m[0]});
    }
    return found.sort(function (a, b) {return a.at - b.at;}).map(function (c) {return c.text;});
  }
  // The first thing on a line that looks like a code, or null.
  function findCode(line) { return findCodes(line)[0] || null; }
  // Could this text be a completion code with a typo, or a code from an activity this checker does not know? Every
  // code has digits after its prefix (all-letter codes are rare: fewer than 1 in 100), and a name never does. So a
  // candidate counts when a digit was typed after its prefix, or, without digits, when it has exactly the shape of a
  // code: groups of 4 code characters (the last can be shorter) and as many characters as some activity's codes have.
  // A hyphenated name such as Ann-Marie-Smith is neither, so it is never shown or copied as a code.
  function codeLike(text) {
    var parts = String(text).toUpperCase().split("-"), body = parts.slice(1).join("");
    if (/[0-9]/.test(body)) return true;
    if (parts.length < 2 || !/^[A-Z]{2,4}$/.test(parts[0])) return false;
    for (var i = 1; i < parts.length; i++) {
      if (!parts[i] || parts[i].length > GROUP || (i < parts.length - 1 && parts[i].length !== GROUP)) return false;
    }
    if (body.split("").some(function (ch) {return ALPHABET.indexOf(ALIASES[ch] || ch) < 0;})) return false;
    return ACTIVITIES.some(function (a) {return body.length === payloadLength(a) + 2;});
  }
  // A line's result: the first candidate that is a working code (valid, or dated in the future); otherwise the first
  // whose prefix belongs to an activity (a code with a typo), so a name before it is not what gets reported; otherwise
  // the first candidate that is code-like (see codeLike): a code from an unknown activity, or a code with a typo in its
  // prefix. Anything else, such as a hyphenated name, counts as no code, so the teacher's results never repeat it. With two working codes on one line, the first is checked.
  function checkLine(line, today) {
    var found = findCodes(line);
    if (!found.length) return {status:"none", code:""};
    var results = found.map(function (c) { return decode(c, today); });
    for (var i = 0; i < results.length; i++) if (results[i].status === "valid" || results[i].status === "future") return results[i];
    for (i = 0; i < found.length; i++) {
      var c = found[i].toUpperCase();
      if (find(ACTIVITIES, function (a) {return c.split("-")[0] === a.prefix || (c.indexOf("-") < 0 && c.indexOf(a.prefix) === 0);})) return results[i];
    }
    for (i = 0; i < found.length; i++) if (codeLike(found[i])) return results[i];
    return {status:"none", code:""};
  }
  // Every line of pasted text, in order, without the blank lines at the start and end: {line, text, result}.
  // A line without a code has the status "none", so the results keep one row for each pasted row.
  function checkText(text, today) {
    var lines = String(text).split(/\r\n|\r|\n/);
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    var first = 0;
    while (first < lines.length && !lines[first].trim()) first++;
    return lines.slice(first).map(function (line, i) {
      return {line:first + i + 1, text:line, result:checkLine(line, today)};
    });
  }

  var api = {
    ALPHABET:ALPHABET, ACTIVITIES:ACTIVITIES, LIMIT:LIMIT, activity:activity, dayNumber:dayNumber, isoDate:isoDate,
    payloadLength:payloadLength, encode:encode, decode:decode, findCode:findCode, findCodes:findCodes, checkText:checkText, spoken:spoken
  };
  if (typeof document !== "undefined") {
    document.querySelectorAll("[data-zsa-activity], [data-zsa-checker]").forEach(function (root) {
      root.addEventListener("zsa:request-codes", function (event) {event.detail.receive(api);});
    });
  }
  if (typeof module === "object" && module.exports) module.exports = api;
}());
