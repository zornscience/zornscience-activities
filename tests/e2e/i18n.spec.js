"use strict";
const fs = require("fs");
const {test, expect} = require("@playwright/test");
const activities = {
  "gas-laws":"Explorador de las leyes de los gases",
  "ion-charge-trainer":"Práctica de predicción de la carga de iones",
  "ionic-reactions":"Constructor de reacciones iónicas",
  "lewis-vsepr":"Constructor de estructuras de Lewis y VSEPR",
  "limiting-reactant":"Visualizador del reactivo limitante",
  "periodic-table":"Tabla periódica",
  "periodic-trends":"Práctica de tendencias periódicas",
  "polyatomic-ion-trainer":"Práctica de iones poliatómicos",
  "stoichiometry-coach":"Práctica de estequiometría"
};
// Virtual labs (Chemistry and Physics): each has its own test below, since the shared walk above clicks hints these labs do not have.
const labs = {
  "population-sampling-lab":"Laboratorio de muestreo de poblaciones",
  "natural-selection-lab":"Laboratorio de selección natural",
  "pedigree-lab":"Detective de árboles genealógicos",
  "isotope-lab":"Laboratorio de clasificación de isótopos",
  "crucible-oxide-lab":"Laboratorio de óxidos en el crisol",
  "metals-reactivity-lab":"Laboratorio de reactividad de los metales",
  "ion-ratio-lab":"Laboratorio de la relación de iones",
  "liquid-properties-lab":"Laboratorio de propiedades de los líquidos",
  "stoichiometry-yield-lab":"Laboratorio de estequiometría y rendimiento",
  "molar-volume-lab":"Laboratorio de volumen molar del hidrógeno",
  "water-safe-lab":"¿Es segura esta agua? Laboratorio de dilución de cobre",
  "video-analysis-lab":"Laboratorio de análisis de video",
  "photo-measurer":"Medidor de fotos",
  "building-elements-lab":"Laboratorio de construcción de elementos",
  "freezing-point-lab":"Laboratorio de descenso del punto de congelación",
  "mixture-sorting-lab":"Laboratorio de clasificación de mezclas",
  "nuclear-stability":"Modelo de estabilidad nuclear",
  "codon-lab":"Laboratorio de traducción de codones y mutaciones",
  "leaf-disk-lab":"Laboratorio de discos de hoja",
  "osmosis-lab":"Ósmosis: cilindros de papa en soluciones de sacarosa",
  "osmosis-equilibrium-lab":"Laboratorio de ósmosis en equilibrio",
  "mitosis-lab":"Detective de la mitosis: dentro de la punta de una raíz de cebolla",
  "enzyme-lab":"Laboratorio de actividad enzimática",
  "biomolecules-lab":"Laboratorio de biomoléculas en los alimentos",
  "homeostasis-lab":"Laboratorio de homeostasis y retroalimentación",
  "microscope-lab":"Laboratorio de microscopio virtual y estructura celular",
  "energy-pyramid-lab":"Laboratorio de pirámide de energía y cascada trófica",
  "meiosis-lab":"Laboratorio de meiosis y entrecruzamiento",
  "fruit-fly-genetics-lab":"Laboratorio de genética: cruzas de moscas de la fruta",
  "yeast-fermentation-lab":"Alimenta a la levadura: fermentación y energía",
  "btb-carbon-cycle-lab":"Laboratorio del ciclo del carbono con azul de bromotimol",
  "atwood-machine":"La máquina de Atwood",
  "beers-law-lab":"Laboratorio de la ley de Beer con espectrofotómetro",
  "calorimetry-lab":"Laboratorio de calorimetría y entalpía",
  "chemical-bonding-lab":"Laboratorio de enlace químico",
  "circuit-builder":"Constructor de circuitos",
  "collision-carts":"Carritos de colisión",
  "electrochemistry-lab":"Constructor de celdas electroquímicas",
  "equilibrium-k-lab":"Laboratorio virtual de la constante de equilibrio",
  "equilibrium-lab":"Explorador del equilibrio",
  "equilibrium-thermo-lab":"Selección de un laboratorio de química",
  "equipotential-lab":"Líneas equipotenciales y mapeo de campos eléctricos",
  "faraday-lab":"Ley de Faraday · Caída del imán",
  "flame-test-lab":"Laboratorio virtual de prueba de la llama",
  "gas-discharge-lab":"Laboratorio de tubos de descarga",
  "photoelectric-lab":"Laboratorio del efecto fotoeléctrico",
  "fluid-flow-lab":"Laboratorio de flujo de fluidos",
  "torque-rotation-lab":"Laboratorio de torca y rotación",
  "angular-momentum-lab":"Laboratorio de momento angular",
  "work-energy-lab":"Laboratorio de trabajo y energía",
  "circular-gravity-lab":"Laboratorio de movimiento circular y gravitación",
  "hardy-weinberg-lab":"Laboratorio de Hardy-Weinberg",
  "water-potential-lab":"Laboratorio de potencial hídrico y transpiración",
  "gel-electrophoresis-lab":"Laboratorio de electroforesis en gel y mapas de restricción",
  "population-growth-lab":"Laboratorio de crecimiento de poblaciones",
  "chi-square-genetics-lab":"Laboratorio de genética y chi cuadrada",
  "cosmology-model":"Modelo cosmológico",
  "elevator-lab":"Laboratorio del elevador y la báscula",
  "initial-rates-lab":"Laboratorio de velocidades iniciales",
  "series-plating-lab":"Laboratorio de galvanoplastia en serie",
  "gas-lab":"Laboratorio de leyes de los gases y TCM",
  "gravimetric-lab":"Análisis gravimétrico",
  "hookes-law-lab":"Ley de Hooke y movimiento armónico",
  "inclined-plane":"Plano inclinado y fricción",
  "iodine-clock-lab":"Laboratorio del reloj de yodo",
  "kinetics-lab":"Simulador de cinética y teoría de colisiones",
  "metals-lab":"Metales, no metales y metaloides",
  "net-ionic-lab":"Laboratorio de reacciones iónicas netas",
  "pendulum-lab":"El péndulo simple",
  "physics-graphing-lab":"Laboratorio de gráficas de física",
  "projectile-lab":"Laboratorio de vectores del movimiento de proyectiles",
  "redox-coach":"Práctica de balanceo de semirreacciones redox",
  "snells-law-lab":"Ley de Snell y refracción",
  "solutions-lab":"Laboratorio virtual de soluciones",
  "standing-waves-lab":"Ondas estacionarias en una cuerda",
  "titration-lab":"Simulador virtual de titulación"
};
// Tools (the calculator and the graphing tool) also have their own tests below and join the narrow-screen header check.
// Quantitative Skills practice (generated question sets); their full Spanish checks are in qs-practice.spec.js.
const skills = Object.fromEntries(require("../support/qs-activities.js").map(a => [a.slug, a.title.es]));
const tools = {
  "scientific-calculator":"Práctica con la calculadora científica",
  "virtual-lab-graphing":"Herramienta de gráficas para el laboratorio virtual",
  "trials-error-bars":"Ensayos y barras de error"
};
const english = /\b(?:ZornScience home|Practice|Reference|Feedback|Results|Start|Finish|Help|Options|Time|Show|Incorrect|Wrong|Recall|Cards|Card|Points|Streak|Selected|Unknown|Period|Group|Symbol|Block|Element|Copied|the|your|Choose|You|Hint|Another hint|Both hints|Correct|Not yet|No data|Across a period|Down a group|Common ion|Next question|End session|Time remaining|points|recalled|Question|Answer|Instructions|Share|Close|Copy link|Practice options|Valence electrons|Next element|Completion code|Ion name|Formula \+ charge|Show answer|Still learning|Start flashcards|Quiz game|Session complete|Element details|Atomic number|Color by|Find an element|Full screen|Gas Laws Sandbox|Particle model|Gas controls|Reset|Pause motion|Live graph|Absorbance|Transmittance|Wavelength|Spectrophotometer|Cuvette|Calibration|Standards|Blank|Measure|Concentration|Best-fit|Remove|Grating|Lamp|distilled|Calorimetry|Calorimeter|Experiment|Copper|Aluminum|Water|Heated|Simulated|Insulation|Probe|Trials|Measured|Specific heat|Neutralization|Prediction|Equilibrium Sandbox|Temperature|Pressure|vessel|Forward|Reverse|Advance|Resume|Download|shifts|Flame|Sample|Samples|Lithium|Sodium|Potassium|Strontium|Barium|Cesium|Chloride|Burner|Tested|Investigation|Tray|Volume|Speeds|Graphs|Investigations|Mixture|Container|piston|dots|Record point|Run sweep|Set up the lab|Make the change for me|Test in the lab|Solution|Playback|Stopped|Iodine|starch|beaker|endpoint|trial|challenge|Clock|Collision|Collisions|Catalyst|Activation|Successful|Running|Paused|Bounce|Earlier|Sandbox|Run|Energy|Titrant|Burette|Stopcock|Endpoint|Analyte|Equivalence|Refill|Indicator|Phenolphthalein|Hydrochloric|flask|drop|Bonding|Unknowns|Appearance|Conductivity|Melting|Malleability|cyclohexane|probes|scoopula|pestle|mortar|tongs|foil|Weigh|Stir|Lift|Immerse|rinse|Dispose|Load|Switch|plate|brittle|malleable|crystals|granules|solid|fresh|Repeat|Bench|Station|stations|watch glass|Copy|Link|simulation|portion|portions|Nonpolar|very high|Equipment|Heating|cooling|boat|Observation|cylinder|Sweep|luster|Flatten|fracture|Electrochemistry|Electrochemical|Cell Builder|cell|cells|Anode|Cathode|oxidation|reduction|electrode|electrodes|electrons|Galvanic|Electrolytic|spontaneous|half-cell|half-cells|Swap|salt bridge|voltmeter|circuit|Power supply|DC SUPPLY|OFF|STANDARD|Step once|Restart particles|Clear bench|Place|Silver|beakers|Run cell|Sample complete|Ready|Event|events|atoms|atom|deposited|transferred|lost|gains|loses|Slow|Fast|Animation|explanations|ions|bead|Observe|Explore|Particle key|Scope|agar gel|wires|meter|Calculated|Applied|Left|Right|Gravimetric|Gravimetry|Crucible|Desiccator|Oven|Weighing|Goggles|Filter paper|Funnel|Vacuum|Filtration|Precipitate|Supernatant|Sediment|Decant|Wash|Deionized|Carbonate|Moisture|Dry|Cool|Heat|Step|Reading|Reveal|Inspect|Evidence|Laboratory|lab|Prepare|Separate|Settle|overnight|Analysis|Analytical|Constant mass|Accelerated|Live|Identify|tester|waste|pipette|inspection|flattens|fractures|bubbles|solids|Nonmetal|Nonmetals|Metalloid|Metalloids|Strong|Weak|Open|Pour|Borosilicate|glass|acid|Reaction|Reagent|Reagents|mixing|Mixed|Settling|Settled|Glassware|Lead|Calcium|Iron|Nitrate|Sulfate|Hydroxide|colorless|Adding|Lowering|strip|Observing|replay|bottle|Reactants|Products|Half-Reaction|half-reactions|Balancer|Undo|Restart|species|multiplier|multiplied|Merge|Total charge|Cancel mode|medium|Acidic|Basic|Unassigned|Permanganate|iodide|yields|Selection|placed|Success|balanced|locked|current|Hanger|hangers|Pulley|Release|masses|Equal|Transfer|Acceleration|Gravity|tension|Slow motion|Real time|apparatus|String|Steel|Travel|accelerates|driving|Speed|weight|weights|Massless|frictionless|Brass|discs|motion|inertia|Carts?|Launch|Bumpers?|Momentum|Velocity|Kinetic energy|Track|Rebound|Joined|In motion|Hook|Pads|End stop|Setup|Hooke’s|Harmonic|Spring|Springs|Damping|damped|Slotted|Mass|Extension|Displacement|Equilibrium|Oscillating|oscillation|oscillate|Pull|Released|Net force|Amplitude|Position|Ruler|Retort|Timer|Pause|Force|Investigate|cycle|cycles|peak|peaks|Unloaded|Held|downward|upward|stand|hanging|pointer|soft|firm|Inclined|Plane|Ramp|Friction|Wood|Felt|Plastic|downhill|slide|sliding|slip|Kinetic|Static|Rest|Resolve|arrows|Critical|Mechanics|protractor|hinge|Surface|angle|Return|DISTANCE|Adjustable|tipping|Pendulum|pendulums|oscillations|bob|swing|Length|Moon|Earth|Jupiter|Potential|Outbound|Returning|Dashed|Moving|turning point|Double|Free exploration|restoring|pivot|Projectile|Cannon|ball|Launched|Snapshots|snapshot|flight|Highest|ledge|cliff|Landed|landing|Rising|Falling|arrow|above|below|straight|seconds|meters|Across|Height|Direction|Range|Custom|Steep|Ground|Components|component|vectors|Circuit Builder|Battery|Batteries|Bulb|Bulbs|Wire|Resistor|Resistors|Switches|Multimeter|Voltage|Brightness|Readings|Short circuit|Lit|Dark|Brightest|Equally bright|Flip|Swap probes|Clear board|Undone|Tap board|Not placed|removed|moved|empty|loop|branch|branches|parallel|Supplies|pushes|Meter reads|Through|flowing|Choose a part|Your own circuit|Empty board|Erase|Where|Setting|Power|closed|opened|Equipotential|Equipotentials|Contour|contours|Charge tray|charge|charges|Quadrupole|Dipole|Like charges|Positive|Negative|Configuration|Grid|Mapping|Electric|field|infinity|Predict|nonzero|point charge|thumbtacks|centimeters|Arrange|Gold|workbench|Drag|None|added|Magnet|magnets|Tube|Eddy|Induced|flux|Slot|braking|Neodymium|Cutaway|Ring|poles|Strength|Explain|Caught|clamps|trays|insulating|insulator|conventional|clockwise|counterclockwise|Approaching|Leaving|Faraday’s|Lenz’s|frozen|wall|loops|graph|Sketch|Predicted|versus|slope|origin|curve|Cruise|steady|scale|edge|keyboard|Three views|Lab mode|Initial|Stay at rest|Turn around|Speed up|Slow to a stop|turns around|crosses zero|whole time|point object|rough guide|grade|Snell’s|Refraction|Laser|Incidence|Acrylic|Diamond|Air|beam|rays|Breadboard|Surrounding|degrees|Snap|Zoom|threshold|Just below|Just above|transmitted|reflected|incident|Optical|Angle guides|Full bench|bends|Matching indices|Standing|Harmonics|Oscillator|Strobe|Generator|Vibrator|Tuned|Detuned|Resonance|Resonances|Antinode|Antinodes|Node|Nodes|Envelope|Drive|Frequency|neighboring|Adjacent|crests|density|cord|Vibrating)\b/i;
async function noEnglish(page) {
  const strings = await page.locator("body").evaluate(body => {
    const result = [];
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (!n.parentElement.closest("script, style, noscript")) result.push(n.textContent);
    }
    body.querySelectorAll("[aria-label], [placeholder], [title], [alt], [aria-valuetext]").forEach(el => {
      for (const attr of ["aria-label", "placeholder", "title", "alt", "aria-valuetext"]) if (el.hasAttribute(attr)) result.push(el.getAttribute(attr));
    });
    return result.join("\n");
  });
  expect(strings).not.toMatch(english);
}
for (const [slug, title] of Object.entries(activities)) {
  test(slug + " opens in Mexican Spanish with translated interface and toggle", async ({page}) => {
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto("/" + slug + "/?lang=es" + (slug === "ion-charge-trainer" ? "&mode=challenges" : ""));
    await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
    await expect(page).toHaveTitle(title + " | ZornScience");
    await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
    await noEnglish(page);
    if (slug === "gas-laws") {
      await page.locator("#law").selectOption("charles");
      await page.getByRole("button", {name:"Pausar movimiento"}).click();
      await noEnglish(page);
      await page.getByRole("link", {name:"EN English", exact:true}).click();
      await expect(page.locator("#law")).toHaveValue("charles");
      await expect(page.getByRole("button", {name:"Resume motion"})).toBeVisible();
      await page.getByRole("button", {name:"Reset", exact:true}).click();
      await page.getByRole("link", {name:"ES Español", exact:true}).click();
      await expect(page.locator("#status")).toHaveText("Se restablecieron las condiciones estándar.");
      await noEnglish(page);
    } else if (slug === "periodic-table") {
      await page.locator("#zsa-pt-query").fill("sodio");
      await page.locator("#zsa-pt-find").click();
      await page.locator("#zsa-pt-el-11").press("Enter");
      await expect(page.locator("#zsa-pt-details-title")).toHaveText("Sodio");
      for (const mode of ["radius", "electronegativity", "ionization", "block"]) {
        await page.locator('input[value="' + mode + '"]').check();
        await noEnglish(page);
      }
      // Spoken headers are one full phrase in Spanish word order.
      await expect(page.getByRole("columnheader", {name:"grupo 18", exact:true})).toHaveCount(1);
      await expect(page.getByRole("rowheader", {name:"periodo 3", exact:true})).toHaveCount(1);
      await page.locator("#zsa-pt-share-toggle").click();
      await expect(page.locator("#zsa-pt-share-url")).toHaveValue(/lang=es/);
    } else if (slug === "polyatomic-ion-trainer") {
      await page.locator("#study-options summary").click();
      await page.locator("#set").selectOption("ends");
      await page.locator("#start").click();
      await expect(page.locator("#number")).toHaveText("2 tarjetas restantes");
      await page.locator("#card").click();
      await noEnglish(page);
      await page.locator("#known").click();
      await expect(page.locator("#number")).toHaveText("1 tarjeta restante");
      await page.locator("#end").click();
      await noEnglish(page);
      await page.locator("#restart").click();
      await page.locator("#quiz-mode").click();
      await page.locator("#start").click();
      // Full templates keep natural Spanish word order.
      await expect(page.locator("#number")).toHaveText(/^Pregunta 1 de \d+$/);
      await page.locator("#choices button").first().click();
      await expect(page.locator("#score")).toHaveText(/^\d+ puntos · racha de [01]$/);
      await expect(page.locator("#feedback")).toHaveText(/^(✓ Correcto|Todavía no)\. .+ = .+\./);
      await noEnglish(page);
      await page.locator("#end").click();
      await expect(page.locator("#result-note")).toHaveText(/^Acertaste [01] de 1 preguntas respondidas\. Las preguntas sin responder no cuentan\./);
      await noEnglish(page);
    } else if (slug === "ionic-reactions") {
      await page.locator("#zsa-ir-start").click();
      // Full templates keep natural Spanish word order.
      await expect(page.locator("#zsa-ir-round")).toHaveText("Problema 1 de 10");
      await expect(page.locator("#zsa-ir-progress")).toHaveText("0 de 10 terminados");
      await page.locator("#zsa-ir-bank button").first().click();
      await expect(page.locator("#zsa-ir-selection")).toHaveText(/^Seleccionaste .+\. Elige un espacio de producto\.$/);
      await page.locator('#zsa-ir-products [data-product="0"][data-part="0"]').click();
      await expect(page.locator("#zsa-ir-live")).toHaveText(/^Colocaste .+ en el producto 1, componente 1\.$/);
      await noEnglish(page);
      await page.getByRole("button", {name:"Pista", exact:true}).first().click();
      await page.getByRole("button", {name:"Pista", exact:true}).first().click();
      await expect(page.locator("#zsa-ir-feedback")).toHaveText(/^Un producto es \S+\. /);
      await page.locator("#zsa-ir-check-products").click();
      await noEnglish(page);
      for (let i = 0; i < 10; i++) await page.locator("#zsa-ir-skip").click();
      await expect(page.locator("#zsa-ir-summary-lede")).toHaveText("Terminaste 10 problemas. Tuviste errores en 10; de esos, omitiste 10.");
      await noEnglish(page);
      await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
      await expect(page.locator("#zsa-ir-instructions li").nth(1)).toContainText("Construye los productos. Para CuSO4 + Na3PO4");
      await noEnglish(page);
      await page.locator("#zsa-ir-instructions-close").click();
      await page.locator("#zsa-ir-share-toggle").click();
      await expect(page.locator("#zsa-ir-share-url")).toHaveValue("https://activities.zornscience.org/ionic-reactions/?lang=es");
      await noEnglish(page);
    } else if (slug === "periodic-trends") {
      // Explore: every trend, both sweeps and each kind of comparison sentence.
      for (const trend of ["Electronegatividad", "Energía de ionización", "Radio atómico"]) {
        await page.getByRole("button", {name:new RegExp("^" + trend)}).click();
        for (const sweep of ["A lo largo de un periodo", "Hacia abajo en un grupo"]) {
          await page.getByRole("button", {name:sweep}).click();
          await noEnglish(page);
        }
      }
      await expect(page.locator("#zsa-ptr-verdict")).toHaveText("El sodio tiene un mayor radio atómico");
      await page.getByRole("button", {name:"Retos Obtén tu código de finalización", exact:true}).click();
      // Full templates keep natural Spanish word order, with articles before element names.
      await expect(page.locator("#zsa-ptr-progress")).toHaveText(/^Pregunta 1 de 9 · Paso 1 de 3$/);
      await page.goto("/periodic-trends/?lang=es&q=radius-Na-Cl");
      await expect(page.locator("#zsa-ptr-heading")).toHaveText("Sodio (Na) y cloro (Cl)");
      const step = page.locator("#zsa-ptr-work > fieldset");
      await expect(step.locator("legend")).toHaveText("1. ¿El sodio y el cloro están en el mismo grupo o en el mismo periodo?");
      await step.getByRole("button", {name:"Pista", exact:true}).click();
      await step.getByRole("button", {name:"Otra pista", exact:true}).click();
      await expect(page.locator("#zsa-ptr-work")).toContainText("Sodio: grupo 1, periodo 3. Cloro: grupo 17, periodo 3.");
      await step.getByRole("button", {name:/^Mismo grupo/}).click();
      await expect(page.locator("#zsa-ptr-work")).toContainText("↻ Todavía no. El sodio está en el grupo 1, periodo 3; el cloro está en el grupo 17, periodo 3.");
      await step.getByRole("button", {name:/^Ninguno/}).click();
      await step.getByRole("button", {name:"Muéstrame", exact:true}).click();
      await expect(page.locator("#zsa-ptr-work")).toContainText("→ Respuesta mostrada. Ambos están en el periodo 3.");
      await noEnglish(page);
      await page.getByRole("button", {name:"Disminuye", exact:true}).click();
      await page.getByRole("button", {name:"Sodio (Na)", exact:true}).click();
      await expect(page.locator("#zsa-ptr-work")).toContainText("El sodio tiene un mayor radio atómico. Na: 155 pm. Cl: 99 pm.");
      await noEnglish(page);
      await page.locator("#zsa-ptr-options summary").click();
      await page.locator("#zsa-ptr-select").selectOption("en");
      await page.getByRole("button", {name:"Practicar esta tendencia", exact:true}).click();
      await expect(page.locator("#zsa-ptr-caption")).toHaveText("Compara: la electronegatividad");
      await noEnglish(page);
      await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
      await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/periodic-trends/?lang=es");
    } else if (slug === "lewis-vsepr") {
      // Full templates keep natural Spanish word order in the progress line and the editor status.
      await expect(page.locator("#zsa-lv-progress")).toHaveText(/^Estructura 1 de 6 · Paso 1 de \d$/);
      await page.getByRole("button", {name:"Pista", exact:true}).click();
      await page.getByRole("button", {name:"Otra pista", exact:true}).click();
      await noEnglish(page);
      await page.locator("#zsa-lv-en").click();
      await expect(page.locator("#zsa-lv-en")).toHaveText("Ocultar electronegatividad");
      await page.locator("#zsa-lv-options summary").click();
      await page.locator("#zsa-lv-select").selectOption("H2O");
      await page.locator("#zsa-lv-pick").click();
      await expect(page.locator("#zsa-lv-strip p").first()).toHaveText("agua");
      await page.locator('[data-zsa-part="total"] button[value="7"]').click();
      await expect(page.locator("#zsa-lv-work [role=alert], #zsa-lv-work p").filter({hasText:"Todavía no"}).first()).toBeVisible();
      await noEnglish(page);
      await page.locator('[data-zsa-part="total"] button[value="8"]').click();
      await page.locator('[data-zsa-part="center"] button[value="O"]').click();
      const status = page.locator('[data-zsa-part="lv-build"] [aria-live]');
      await expect(status).toHaveText("Colocados: 0 de 8. Define todos los enlaces: faltan 2. Faltan 8 electrones por colocar.");
      await page.getByRole("group", {name:/^Átomos de la estructura/}).getByRole("button").first().click();
      await page.getByRole("group", {name:"Enlace entre el H de la izquierda y O"}).getByRole("button", {name:"Simple"}).click();
      await expect(status).toHaveText("Colocados: 2 de 8. Define todos los enlaces: falta 1. Faltan 6 electrones por colocar.");
      await noEnglish(page);
      await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
      await noEnglish(page);
    } else if (slug === "stoichiometry-coach") {
      await page.locator("#zsa-sc-type").selectOption("gg");
      await page.locator("#zsa-sc-reaction").selectOption("1");
      await expect(page.locator("#zsa-sc-question")).toHaveText(/^¿Cuántos gramos de NH₃ se forman a partir de \d+\.?\d* g N₂\?$/);
      await expect(page.locator("#zsa-sc-context")).toHaveText("El nitrógeno reacciona con hidrógeno en exceso.");
      // A wrong factor, then the correct three-step setup, with guided feedback after each step.
      await page.getByRole("button", {name:/^28\.02 g N₂ por 1 mol N₂, Agregar factor$/}).click();
      await expect(page.locator("#zsa-sc-feedback")).toHaveText("Tienes g N₂. Pon g N₂ en el denominador del siguiente factor para que se cancele.");
      await noEnglish(page);
      await page.locator("#zsa-sc-clear").click();
      await page.locator("#zsa-sc-hint").click();
      await expect(page.locator("#zsa-sc-hintbox")).toHaveText("Comienza con los gramos de N₂. Usa su masa molar (28.02 g/mol), con los gramos en el denominador.");
      await page.locator("#zsa-sc-hint").click();
      await expect(page.locator("#zsa-sc-hintbox")).toHaveText(/ El siguiente factor es 1 mol N₂ \/ 28\.02 g N₂\.$/);
      for (const name of [/^1 mol N₂ por 28\.02 g N₂, /, /^2 mol NH₃ por 1 mol N₂, /, /^17\.04 g NH₃ por 1 mol NH₃, /]) await page.getByRole("button", {name}).click();
      await expect(page.locator("#zsa-sc-feedback")).toHaveText("Tus unidades y factores de conversión son correctos.");
      await expect(page.locator("#zsa-sc-chain")).toContainText("Factor 3: 17.04 g NH₃ por 1 mol NH₃. Encaja: mol NH₃ se cancela.");
      await page.locator("#zsa-sc-input").fill("1");
      await page.locator("#zsa-sc-check").click();
      await expect(page.locator("#zsa-sc-result")).toHaveText(/^Vuelve a calcular/);
      const value = Number((await page.locator("#zsa-sc-given").textContent()).split(" ")[0]);
      await page.locator("#zsa-sc-input").fill((value / 28.02 * 2 * 17.04).toPrecision(3));
      await page.locator("#zsa-sc-check").click();
      await expect(page.locator("#zsa-sc-result")).toHaveText(/^✓ ¡Correcto! .+ Problemas resueltos en esta sesión: 1\.$/);
      await expect(page.locator(".zsa-sc-solved")).toHaveText("Resueltos en esta sesión: 1");
      await noEnglish(page);
      await page.locator("#zsa-sc-solution").click();
      await expect(page.locator("#zsa-sc-solutionbox")).toContainText(/Sin redondear: \d+\.\d+ g NH₃\. Respuesta final: \d+\.?\d* g NH₃ \(tres cifras significativas\)\./);
      await noEnglish(page);
      await page.locator("#zsa-sc-independent").click();
      await page.locator("#zsa-sc-type").selectOption("gm");
      await page.locator("#zsa-sc-check").click();
      await expect(page.locator("#zsa-sc-result")).toHaveText(/^Primero arma tu planteamiento\. Elige un factor cuyo denominador sea g N₂\.$/);
      await noEnglish(page);
      await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
      await noEnglish(page);
      await page.getByRole("button", {name:"Cerrar instrucciones", exact:true}).click();
      await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
      await expect(page.locator("#zsa-header-share-url")).toHaveValue(/lang=es/);
      await noEnglish(page);
    } else if (slug === "limiting-reactant") {
      await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
      await noEnglish(page);
      await page.keyboard.press("Escape");
      // Ammonia, 2 mol N₂ and 5 mol H₂: a wrong pick and a wrong amount, then react all.
      await page.locator("#zsa-lr-rxn").selectOption("ammonia");
      await page.locator("#zsa-lr-a").fill("2");
      await page.locator("#zsa-lr-b").fill("5");
      await expect(page.locator("#zsa-lr-status")).toHaveText("Listo. Moléculas: 6 de N₂ y 15 de H₂. Predice y luego presiona Reaccionar todo o Reaccionar una vez.");
      await page.locator('input[name="zsa-lr-pick"][value="0"]').check();
      await page.locator("#zsa-lr-amount").fill("4");
      await page.locator("#zsa-lr-once").click();
      await expect(page.locator("#zsa-lr-status")).toHaveText(/^Reacciones completadas: 1 de 5\. Sigue reaccionando para ver dónde se detiene\.$/);
      await noEnglish(page);
      await page.getByRole("button", {name:"Reaccionar todo", exact:true}).click();
      // Full templates keep natural Spanish word order.
      await expect(page.locator("#zsa-lr-status")).toHaveText(/^Reacción detenida\. La reacción formó 3\.33 mol de NH₃\. H₂ es el reactivo limitante y hay 0\.33 mol de N₂ en exceso\.$/, {timeout:15000});
      await expect(page.locator("#zsa-lr-why-body")).toContainText("Predijiste que N₂ se acabaría primero. En realidad, H₂ se acabó primero.");
      await expect(page.locator("#zsa-lr-why-body")).toContainText("La única molécula de N₂ que sobra (0.33 mol) no tiene H₂ con qué reaccionar, así que se queda sin reaccionar.");
      await expect(page.locator("#zsa-lr-canvas")).toHaveAttribute("aria-label", /La reacción se detuvo: ya no queda H₂\. Queda 1 molécula de N₂ sin nada con qué reaccionar\.$/);
      await expect(page.locator("#zsa-lr-thead")).toContainText("limitante");
      await noEnglish(page);
      await page.locator('input[name="zsa-lr-q-equal"][value="o2"]').check();
      await page.getByRole("button", {name:"Revisar mis respuestas", exact:true}).click();
      await expect(page.locator("#zsa-lr-feedback")).toContainText("2. Todavía no. Cada O₂ necesita 2 H₂.");
      await noEnglish(page);
      await page.getByRole("button", {name:"Empezar de nuevo", exact:true}).click();
      await noEnglish(page);
    } else {
      await page.getByRole("button", {name:"Pista", exact:true}).click();
      await noEnglish(page);
      await page.getByRole("button", {name:"Otra pista", exact:true}).click();
      await noEnglish(page);
      await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
      await noEnglish(page);
    }
    expect(errors).toEqual([]);
  });
}

test("beers-law-lab opens in Mexican Spanish and translates measuring, the curve and the answer", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/beers-law-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Laboratorio de la ley de Beer con espectrofotómetro | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await noEnglish(page);
  await expect(page.locator("#zsa-bl-status")).toHaveText("Empieza por colocar el blanco (agua destilada) y ajustar a cero el espectrofotómetro.");
  await expect(page.locator("#zsa-bl-solution-text")).toHaveText("El cloruro de cobalto(II) (iones [Co(H₂O)₆]²⁺) es rosa porque absorbe con más fuerza la luz verde: λmax = 510 nm. Estándares de 0 a 0.350 M.");
  await page.locator("#zsa-bl-standard").click();
  await expect(page.locator("#zsa-bl-status")).toHaveText("Primero ajusta a cero el espectrofotómetro con el blanco.");
  await page.locator("#zsa-bl-zero").click();
  await expect(page.locator("#zsa-bl-status")).toHaveText("Blanco colocado y ajuste a cero listo: absorbancia 0.000, transmitancia 100.0%. Ahora mide tus estándares.");
  for (const c of ["0.05", "0.1", "0.2", "0.3"]) {
    await page.locator("#zsa-bl-conc").fill(c);
    await page.locator("#zsa-bl-standard").click();
  }
  await expect(page.locator("#zsa-bl-status")).toHaveText(/^Estándar 4: 0\.300 M, absorbancia [\d.]+, transmitancia [\d.]+%\. Se agregó a la curva de calibración\.$/);
  await noEnglish(page);
  await page.locator("#zsa-bl-check").click();
  await expect(page.locator("#zsa-bl-feedback")).toHaveText("Primero mide la muestra desconocida y luego usa su absorbancia.");
  await page.locator("#zsa-bl-unknown").click();
  await expect(page.locator("#zsa-bl-task")).toHaveText(/^La absorbancia de la muestra desconocida es [\d.]+ a 510 nm\. Usa tu curva de calibración para calcular su concentración\.$/);
  await page.locator("#zsa-bl-answer").fill("99");
  await page.locator("#zsa-bl-check").click();
  await expect(page.locator("#zsa-bl-feedback")).toHaveText(/^Todavía no\. /);
  await noEnglish(page);
  await page.locator("#zsa-bl-show").click();
  await expect(page.locator("#zsa-bl-feedback")).toHaveText(/^La concentración de la muestra desconocida es [\d.]+ M\. Tu línea de mejor ajuste da c = \(A − b\) ÷ m = /);
  const c = (await page.locator("#zsa-bl-feedback").textContent()).match(/es ([\d.]+) M/)[1];
  await page.locator("#zsa-bl-new").click();
  await page.locator("#zsa-bl-unknown").click();
  await page.locator("#zsa-bl-show").click();
  const shownText = await page.locator("#zsa-bl-feedback").textContent();
  const c2 = shownText.match(/es ([\d.]+) M/)[1], fromLine = shownText.match(/= ([\d.]+) M, a /)[1];
  // Scoring uses the student's calibration line, so answer with the line's estimate, not the simulated value.
  await page.locator("#zsa-bl-answer").fill(fromLine);
  await page.locator("#zsa-bl-check").click();
  await expect(page.locator("#zsa-bl-feedback")).toHaveText(new RegExp("^✓ Correcto\\. Tu calibración da c = \\(A − b\\) ÷ m = .* = " + fromLine.replace(".", "\\.") + " M\\. La muestra simulada se preparó a " + c2.replace(".", "\\.") + " M \\(diferencia de [\\d.]+%\\)\\.$"));
  expect(c).toMatch(/^\d/);
  await page.locator("#zsa-bl-fit").click();
  await expect(page.locator("#zsa-bl-equation")).toHaveText("Línea de mejor ajuste oculta. Calcula la pendiente con tus datos.");
  await page.locator("#zsa-bl-rows [data-remove]").first().click();
  await page.locator("#zsa-bl-solution").selectOption("cuso4");
  await expect(page.locator("#zsa-bl-rows")).toHaveText("Todavía no hay datos. Mide un estándar para empezar.");
  await noEnglish(page);
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.locator("#zsa-header-instructions li").first()).toHaveText("Ajusta a cero el instrumento con un blanco y luego mide estándares de concentración conocida.");
  await noEnglish(page);
  await page.getByRole("button", {name:"Cerrar instrucciones", exact:true}).click();
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/beers-law-lab/?lang=es");
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("calorimetry-lab opens in Mexican Spanish and translates runs, feedback, solutions and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install();
  await page.goto("/calorimetry-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Laboratorio de calorimetría y entalpía | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator(".zsa-back")).toHaveAttribute("href", "../?lang=es");
  await noEnglish(page);
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Guía para usar este laboratorio");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/calorimetry-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=Laboratorio de calorimetría y entalpía | ZornScience");
  expect(email).toContain("https://activities.zornscience.org/calorimetry-lab/?lang=es");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Copper at 90 °C into 100 g of water at 22 °C, predicting a rise.
  await page.locator("#cal-prediction").selectOption("rise");
  await page.getByRole("button", {name:"Coloca el metal e inicia", exact:true}).click();
  await page.clock.runFor(1000);
  await page.getByRole("button", {name:"Pausar", exact:true}).click();
  await expect(page.locator("#cal-status")).toHaveText("Experimento en pausa. Revisa la temperatura, reanuda o ve a la lectura final.");
  await expect(page.locator("#cal-time")).toHaveText(/^\d+\.\d s simulados$/);
  await noEnglish(page);
  await page.getByRole("button", {name:"Ir a la lectura final", exact:true}).click();
  await expect(page.locator("#cal-status")).toHaveText("Se alcanzó el equilibrio térmico. Usa los valores medidos para calcular y luego compara otro ensayo.");
  await expect(page.locator("#cal-prediction-feedback")).toHaveText("Tu predicción se confirma. El agua / solución se calentó al ganar energía.");
  await expect(page.locator("#comparison-body th")).toHaveText("1. Cobre, 50 g de metal a 90 °C; 100 g de agua");
  await noEnglish(page);
  await page.locator("#cal-answer").fill("-0.385");
  await page.getByRole("button", {name:"Revisar cálculo", exact:true}).click();
  await expect(page.locator("#answer-feedback")).toHaveText("El calor específico es positivo. El agua y el metal tienen cambios de calor opuestos: qagua = −qmetal. Usa la temperatura inicial propia de cada material.");
  await noEnglish(page);
  await page.locator("#cal-answer").fill("0.385");
  await page.getByRole("button", {name:"Revisar cálculo", exact:true}).click();
  await expect(page.locator("#cal-result strong")).toHaveText("Calor específico = 0.385 J/(g·°C)");
  await noEnglish(page);
  // Equal starting temperatures give no information about specific heat.
  await page.locator("#hot").fill("22");
  await page.locator("#start-cal").click();
  await page.locator("#cal-finish").click();
  await expect(page.locator("#cal-result")).toContainText("Con estos datos no se puede determinar el calor específico");
  await noEnglish(page);
  // Neutralization with NaOH in excess, a wrong sign, then the worked solution.
  await page.locator("#experiment").selectOption("acid");
  await page.locator("#bv").fill("100");
  await page.getByRole("button", {name:"Mezcla las soluciones e inicia", exact:true}).click();
  await page.locator("#cal-finish").click();
  await page.locator("#cal-answer").fill("57.3");
  await page.getByRole("button", {name:"Revisar cálculo", exact:true}).click();
  await expect(page.locator("#answer-feedback")).toHaveText("Revisa el signo: la solución gana calor, así que la reacción libera calor. ΔHreacción debe ser negativo.");
  await page.getByRole("button", {name:"Mostrar la solución paso a paso", exact:true}).click();
  await expect(page.locator("#cal-result")).toContainText("H₂O formada = 0.0500 mol (reactivo limitante).");
  await expect(page.locator("#cal-result")).toContainText("ΔH = −2865.0 / 0.0500 = −57.3 kJ/mol");
  await noEnglish(page);
  const download = page.waitForEvent("download");
  await page.getByRole("button", {name:"Descargar datos del laboratorio (CSV)", exact:true}).click();
  const csv = await (await download).createReadStream();
  let text = ""; for await (const chunk of csv) text += chunk;
  expect(text.split("\n")[0]).toBe("tiempo_s,temperatura_C");
  await page.locator("#ac").fill("0");
  await page.locator("#start-cal").click();
  await expect(page.locator("#cal-error")).toHaveText("Ingresa valores válidos dentro de los límites indicados.");
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("equilibrium-lab opens in Mexican Spanish with translated interface and toggle", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install();
  await page.goto("/equilibrium-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Explorador del equilibrio | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#state")).toHaveText("En equilibrio");
  await expect(page.locator("#explanation")).toHaveText("Empieza en equilibrio. Haz un cambio y compara Qc con Kc mientras el sistema responde.");
  await noEnglish(page);
  await page.locator("#add").click();
  await expect(page.locator("#explanation")).toHaveText("Agregaste 0.10 mol de N₂O₄. La reacción se desplaza a la derecha, hacia los productos. Kc se mantiene constante.");
  await expect(page.locator("#state")).toHaveText("Desplazamiento a la derecha →");
  await noEnglish(page);
  await page.locator("#volume").evaluate(el => { el.value = "2"; el.dispatchEvent(new Event("input")); });
  await expect(page.locator("#explanation")).toHaveText("La compresión aumenta al instante ambas concentraciones. Luego la reacción se desplaza a la izquierda, hacia menos moléculas de gas. Kc se mantiene constante.");
  await page.clock.runFor(25000);
  await expect(page.locator("#state")).toHaveText("En equilibrio");
  await expect(page.locator("#rate-note")).toHaveText("Velocidades casi iguales y distintas de cero: ambas reacciones continúan mientras las concentraciones se mantienen estables. Se detecta el equilibrio cuando Qc está a menos de 0.5% de Kc. Los valores son ilustrativos en mol/(L·s simulado), no cinética experimental.");
  await noEnglish(page);
  await page.locator("#temp").evaluate(el => { el.value = "320"; el.dispatchEvent(new Event("input")); });
  await expect(page.locator("#explanation")).toHaveText("Calentar favorece la reacción directa endotérmica. Kc aumenta y el sistema produce más NO₂.");
  await page.locator("#eq-step").click();
  await expect(page.locator("#pause")).toHaveText("Reanudar");
  await noEnglish(page);
  const download = page.waitForEvent("download");
  await page.locator("#csv").click();
  const csv = await require("node:fs/promises").readFile(await (await download).path(), "utf8");
  expect(csv.split("\n")[0]).toBe("tiempo_s,N2O4_M,NO2_M,temperatura_K,volumen_L,Kc,Qc,velocidad_directa_M_por_s_sim,velocidad_inversa_M_por_s_sim");
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Guía para usar este laboratorio");
  await noEnglish(page);
  await page.getByRole("button", {name:"Cerrar instrucciones", exact:true}).click();
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/equilibrium-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("Explorador del equilibrio | ZornScience");
  expect(email).toContain("Explora el principio de Le Châtelier");
  expect(email).toContain("https://activities.zornscience.org/equilibrium-lab/?lang=es");
  await page.getByRole("button", {name:"Copiar enlace", exact:true}).click();
  await expect(page.locator("#zsa-th-share-status")).toHaveText(/^(Enlace copiado\.|Enlace seleccionado\. Presiona Ctrl\+C, o Command\+C en una Mac, para copiarlo\.)$/);
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("flame-test-lab opens in Mexican Spanish and translates every state", async ({page, context}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/flame-test-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Laboratorio virtual de prueba de la llama | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await noEnglish(page);
  await expect(page.locator("#observation")).toHaveText("Una llama azul y limpia. ¿Todo listo para explorar?");
  await expect(page.locator("#progress")).toHaveText("0 / 8 probadas");
  await page.getByRole("button", {name:"Prueba Litio LiCl", exact:true}).click();
  await expect(page.locator("#sample-label")).toHaveText("CLORURO DE LITIO · LiCl");
  await expect(page.locator("#observation")).toHaveText("Llama de color rojo carmesí");
  await page.getByRole("button", {name:"Prueba Calcio CaCl₂", exact:true}).click();
  await expect(page.locator("#sample-label")).toHaveText("CLORURO DE CALCIO · CaCl₂");
  await expect(page.locator("#progress")).toHaveText("2 / 8 probadas");
  await noEnglish(page);
  await page.getByRole("button", {name:"Prueba Muestra desconocida Una de las ocho sales conocidas", exact:true}).click();
  await expect(page.locator("#sample-label")).toHaveText("MUESTRA DESCONOCIDA · EN OBSERVACIÓN");
  await expect(page.locator("#observation")).toHaveText(/^Llama de color /);
  await noEnglish(page);
  await page.getByRole("button", {name:"↺ Limpiar la llama"}).click();
  await expect(page.locator("#sample-label")).toHaveText("MECHERO BUNSEN · LISTO");
  await page.getByRole("button", {name:"↻ Nueva investigación"}).click();
  await expect(page.locator("#progress")).toHaveText("0 / 8 probadas");
  await noEnglish(page);
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.locator("#zsa-th-instructions-title")).toHaveText("Guía para usar este laboratorio");
  await expect(page.locator("#zsa-th-instructions-intro")).toHaveText("Haz clic en una muestra para comparar los colores característicos de la llama de ocho sales metálicas conocidas y una desconocida.");
  await noEnglish(page);
  await page.getByRole("button", {name:"Cerrar instrucciones"}).click();
  await page.getByRole("button", {name:"Compartir actividad"}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/flame-test-lab/?lang=es");
  await expect(page.locator("#zsa-th-share-email")).toHaveAttribute("href", /Laboratorio%20virtual%20de%20prueba%20de%20la%20llama%20%7C%20ZornScience.*lang%3Des/);
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("gas-lab opens in Mexican Spanish and translates the lab, graphs, speeds and investigations", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/gas-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Laboratorio de leyes de los gases y TCM | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#zsa-gl-note")).toHaveText("La temperatura se mantiene constante. Cambia el volumen o los moles y la presión responde.");
  await expect(page.locator("#zsa-gl-fit")).toHaveText("Todavía no hay puntos. Presiona Registrar punto o Hacer barrido.");
  await noEnglish(page);
  // Lab controls: hold pressure, a mixture, then real gas mode with condensation.
  await page.locator('input[name="zsa-gl-hold"][value="P"]').check();
  await page.locator("#zsa-gl-mix").check();
  await noEnglish(page);
  await page.goto("/gas-lab/?lang=es&mode=real&gas=Xe");
  await page.locator('input[name="zsa-gl-hold"][value="V"]').check();
  await page.fill("#zsa-gl-T-num", "200");
  await page.press("#zsa-gl-T-num", "Enter");
  await expect(page.locator("#zsa-gl-real-condensed")).toBeVisible();
  await noEnglish(page);
  // Graphs: a sweep, the data table and Copy data.
  await page.goto("/gas-lab/?lang=es&graph=vt");
  await page.getByRole("button", {name:"Hacer barrido", exact:true}).click();
  await expect(page.locator("#zsa-gl-graph-status")).toHaveText("Barrido terminado: 10 puntos.");
  await page.getByRole("button", {name:"Mostrar tabla de datos", exact:true}).click();
  await noEnglish(page);
  // Speeds: two comparisons.
  await page.getByRole("tab", {name:"Rapideces"}).click();
  await page.getByRole("button", {name:"He contra Ar", exact:true}).click();
  await noEnglish(page);
  await page.getByRole("button", {name:"300 K contra 600 K", exact:true}).click();
  await noEnglish(page);
  // Investigations: set up, a wrong pick, a hint, then the right answers and the summary.
  await page.goto("/gas-lab/?lang=es&task=boyle&tab=investigate");
  await expect(page.locator("#zsa-gl-inv-heading")).toHaveText("Compresión del gas");
  await page.getByRole("button", {name:"Preparar el laboratorio", exact:true}).click();
  await expect(page.locator("#zsa-gl-work .zsa-gl-setup p")).toHaveText("El laboratorio está listo: 0.50 mol de nitrógeno a 300 K en 6.0 L, con la temperatura constante.");
  await page.locator('#zsa-gl-work > fieldset [data-zsa-part] button[value="same"]').click();
  await expect(page.locator("#zsa-gl-work > fieldset > p").first()).toHaveText("↻ Todavía no. La rapidez no cambia, pero las partículas tienen menos espacio y chocan con las paredes más seguido.");
  await page.getByRole("button", {name:"Pista", exact:true}).click();
  await noEnglish(page);
  for (let guard = 0; guard < 20 && !(await page.locator("#zsa-gl-work section h3").count()); guard++) {
    await page.locator("#zsa-gl-work > fieldset [data-zsa-part] button:not([aria-disabled=true])").first().click();
    await noEnglish(page);
  }
  await expect(page.locator("#zsa-gl-work section h3")).toHaveText("Investigación terminada");
  await noEnglish(page);
  // Instructions and share.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await noEnglish(page);
  await page.getByRole("button", {name:"Cerrar instrucciones"}).click();
  await page.getByRole("button", {name:"Compartir actividad"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/gas-lab/?lang=es");
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("iodine-clock-lab opens in Mexican Spanish and runs every investigation in Spanish", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/iodine-clock-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Laboratorio del reloj de yodo | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await noEnglish(page);
  const action = page.locator("#action");
  async function step(name) { await expect(action).toBeEnabled({timeout: 30000}); await expect(action).toHaveText(name); await action.click(); }
  // Concentration: one full trial at 4× playback.
  await page.locator("#speed").selectOption("4");
  await step("Medir KIO₃");
  await expect(page.locator("#observation")).toHaveText("Agrega 12.0 mL de agua desionizada para obtener 16.0 mL de solución A.");
  await noEnglish(page);
  await step("Agregar agua desionizada");
  await step("Agregar B e iniciar el reloj");
  await expect(page.locator("#pause")).toBeVisible({timeout: 30000});
  await page.locator("#pause").click();
  await expect(page.locator("#clock-state")).toHaveText("En pausa");
  await noEnglish(page);
  await page.locator("#pause").click();
  await expect(action).toHaveText("Preparar otro ensayo", {timeout: 30000});
  await expect(page.locator("#observation")).toHaveText("El reloj se detuvo a los 32.00 s. Ahora el yodo persiste y forma un complejo azul oscuro con el almidón.");
  await noEnglish(page);
  // Temperature: condition Solution A in the ice bath.
  await page.locator('[data-mode="temperature"]').click();
  await page.locator('[data-temp="5"]').click();
  await step("Medir KIO₃");
  await step("Agregar agua desionizada");
  await step("Acondicionar la solución A");
  await expect(page.locator("#status")).toHaveText("La solución A está a 5.0 °C.", {timeout: 30000});
  await noEnglish(page);
  // Challenge: a miss (too early), then the 20 s target.
  await page.locator('[data-mode="challenge"]').click();
  for (const [volume, status] of [["12", "Llegó 9.33 s antes. Ajusta tu siguiente mezcla."], ["6.4", "¡Reto cumplido! El reloj se puso azul cerca de los 20 s."]]) {
    await page.locator("#reset").click();
    await page.locator("#stock").fill(volume);
    await step("Medir KIO₃");
    await step("Agregar agua desionizada");
    await step("Agregar B e iniciar el reloj");
    await expect(page.locator("#status")).toHaveText(status, {timeout: 30000});
    await noEnglish(page);
  }
  await expect(page.locator("#observation")).toHaveText("El reloj se detuvo a los 20.00 s. Ahora el yodo persiste y forma un complejo azul oscuro con el almidón.");
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.locator("#instructions")).toBeVisible();
  await noEnglish(page);
  await page.locator("#close-instructions").click();
  await page.locator("#zsa-th-share-toggle").click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/iodine-clock-lab/?lang=es");
  await expect(page.locator("#zsa-th-share-email")).toHaveAttribute("href", /lang%3Des/);
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("kinetics-lab runs, pauses, compares runs and checks answers in Mexican Spanish", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install({time: new Date("2026-10-18T12:00:00")});
  await page.clock.pauseAt(new Date("2026-10-18T12:00:01"));
  await page.goto("/kinetics-lab/?lang=es&ea=2&conc=0.1&temp=600");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Simulador de cinética y teoría de colisiones | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#zsa-kn-status")).toHaveText("En marcha.");
  await noEnglish(page);
  // Instructions and the share panel, whose link keeps Spanish.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/kinetics-lab/?lang=es");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Run to the end: full templates keep Spanish word order.
  for (let i = 0; i < 60 && !(await page.locator("#zsa-kn-status").textContent()).startsWith("Todo A"); i++) await page.clock.runFor(5000);
  await expect(page.locator("#zsa-kn-status")).toHaveText(/^Todo A ha reaccionado a los \d+\.\d s\. Presiona Reproducir para una corrida nueva\.$/);
  await expect(page.getByRole("img", {name:/^Gráfica de concentración contra tiempo, de 0 a \d+ s y de 0 a 0\.2 M\./})).toHaveAccessibleName(/La mitad de A se consumió a los \d+\.\d s\./);
  await noEnglish(page);
  // Play starts a new run and keeps the old one; add the catalyst, then pause.
  await page.getByRole("button", {name:"Reproducir", exact:true}).click();
  await expect(page.locator("#zsa-kn-runs li").first()).toHaveText(/^Corrida 1: 0\.10 M, 600 K, Ea 2\.0 kJ\/mol\. La mitad de A se consumió a los \d+\.\d s\.$/);
  await page.getByRole("button", {name:"Agregar un catalizador", exact:true}).click();
  await expect(page.locator("#zsa-kn-catalyst-text")).toHaveText("Hay un catalizador en la caja: la Ea baja de 2.0 a 1.0 kJ/mol.");
  // Pause early: collisions are random, and once half of A has reacted (0.6 s in a fast run) the line says so as well.
  await page.clock.runFor(200);
  await page.getByRole("button", {name:"Pausar", exact:true}).click();
  await expect(page.locator("#zsa-kn-status")).toHaveText("En pausa.");
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-kn-live")).toHaveText(/^En pausa a los \d+\.\d s\. \[A\] es 0\.\d\d M\. Han sido exitosas \d+ de \d+ colisiones A-B\. Recientemente, \d+ colisiones y \d+\.\d colisiones exitosas por segundo\.$/);
  await noEnglish(page);
  // Check your thinking: blank, wrong and right answers.
  await page.getByRole("button", {name:"Revisar mis respuestas", exact:true}).click();
  const fb = page.locator("#zsa-kn-feedback");
  await expect(fb.locator("p")).toHaveText(["1. Todavía no hay respuesta.", "2. Todavía no hay respuesta.", "3. Todavía no hay respuesta.", "4. Todavía no hay respuesta.", "5. Todavía no hay respuesta.", "6. Todavía no hay respuesta."]);
  await page.getByLabel("la energía de activación se hace más pequeña.").check();
  await page.getByLabel("cuatro veces más rápida.").check();
  await page.getByRole("button", {name:"Revisar mis respuestas", exact:true}).click();
  await expect(fb.locator("p").first()).toHaveText(/^1\. Todavía no\. La temperatura no cambia la Ea/);
  await expect(fb.locator("p").nth(1)).toHaveText(/^2\. ✓ Sí\. El doble de A/);
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-kn-live")).toHaveText(/^Correctas: 1 de 6\./);
  await noEnglish(page);
  // A as a solid in a squeezed box: the menu, the line under it, the volume, the box and the run list.
  await page.getByLabel("Cómo empieza A (área superficial)").selectOption("large");
  await noEnglish(page);
  await page.getByLabel(/^Volumen \(presión del gas\)/).press("Home");
  await page.getByLabel("Cómo empieza A (área superficial)").selectOption("small");
  await page.clock.runFor(500);
  await page.getByRole("button", {name:"Reproducir", exact:true}).click();
  await page.clock.runFor(1500);
  await page.getByRole("button", {name:"Corrida nueva", exact:true}).click();
  await expect(page.locator("#zsa-kn-volume-text")).toHaveText("Las mismas 10 partículas de B en 0.50 L: la presión es 2.00 veces la inicial, y [B] = 0.20 M.");
  await expect(page.locator("#zsa-kn-runs li").last()).toContainText("A sólido en pedazos pequeños, comprimida a 0.50 L");
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("titration-lab opens in Mexican Spanish with translated interface and toggle", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/titration-lab/?lang=es&ca=0.05&va=10&ct=0.2");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Simulador virtual de titulación | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await noEnglish(page);
  await expect(page.locator("#zsa-ti-indicator-text")).toHaveText("Con fenolftaleína, la solución es incolora por debajo de pH 8.2 y rosa por encima de pH 10.0.");
  await page.locator("#zsa-ti-endpoint").click();
  await expect(page.locator("#zsa-ti-endpoint-text")).toHaveText("Agrega titulante antes de registrar un punto final.");
  await page.locator("#zsa-ti-check").click();
  await expect(page.locator("#zsa-ti-feedback p").first()).toHaveText("Volumen en el punto de equivalencia: escribe un valor.");
  await noEnglish(page);
  await page.locator("#zsa-ti-drop").click();
  await expect(page.locator("#zsa-ti-live")).toHaveText("Una gota. 0.05 mL agregados, pH 3.25, incolora.");
  await page.locator("[data-flow=drops]").click();
  await expect(page.locator("#zsa-ti-status")).toHaveText("Llave de paso abierta: gota a gota.");
  await page.locator("[data-flow=closed]").click();
  await noEnglish(page);
  await page.evaluate(() => { const b = document.querySelector("#zsa-ti-drop"); for (let i = 0; i < 70; i++) b.click(); });
  await page.locator("#zsa-ti-endpoint").click();
  await expect(page.locator("#zsa-ti-endpoint-text")).toHaveText(/^Punto final registrado a los \d+\.\d\d mL \(pH \d+\.\d\d, rosa\)\.$/);
  const inputs = page.locator("[data-question]");
  await inputs.nth(0).fill("1");
  await inputs.nth(1).fill("1");
  await page.locator("#zsa-ti-check").click();
  await expect(page.locator("#zsa-ti-feedback p").first()).toHaveText("Volumen en el punto de equivalencia: Todavía no. Busca la mitad de la parte más empinada de la curva, donde el pH cambia más con cada gota.");
  await noEnglish(page);
  await inputs.nth(0).fill("2.5");
  await inputs.nth(1).fill("4.74");
  await page.locator("#zsa-ti-check").click();
  await expect(page.locator("#zsa-ti-feedback p").nth(1)).toHaveText("pKa de HC₂H₃O₂, a partir del punto de semiequivalencia: ✓ Correcto, dentro de la precisión de la curva.");
  await page.locator("#zsa-ti-show").click();
  await expect(page.locator("#zsa-ti-show")).toHaveText("Ocultar puntos clave");
  await expect(page.locator("#zsa-ti-keypoints p").first()).toHaveText("Fenolftaleína (pH 8.2 a 10.0) cambia de color a unos 2.50 mL, a no más de 0.01 mL del punto de equivalencia, que está dentro de su intervalo. Es una buena elección.");
  await noEnglish(page);
  await page.locator("#zsa-ti-analyte").selectOption("ammonia");
  await expect(page.locator("#zsa-ti-live")).toHaveText("Nueva titulación: 10.00 mL de amoniaco 0.050 M con ácido clorhídrico 0.200 M, fenolftaleína. La bureta está llena y no se ha agregado nada.");
  await page.locator("#zsa-ti-ca").selectOption("unknown");
  await page.locator("#zsa-ti-show").click();
  await noEnglish(page);
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.locator("#zsa-header-instructions")).toBeVisible();
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/titration-lab/?lang=es");
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("chemical-bonding-lab opens in Mexican Spanish and translates every station, the instructions and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/chemical-bonding-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Laboratorio de enlace químico | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("link", {name:"Todas las actividades", exact:true})).toHaveAttribute("href", "../?lang=es");
  await expect(page.locator("#station-title")).toHaveText("Apariencia");
  await expect(page.locator("#sample-badge")).toHaveText("MUESTRA DESCONOCIDA 1");
  await expect(page.locator("#observation")).toHaveText("Pasa la luz sobre el sólido. Observa el color, la textura y el brillo.");
  await noEnglish(page);
  await page.locator("#equipment-control").fill("80");
  await expect(page.locator("#observation")).toHaveText("Sólido brillante, gris plateado, con una superficie metálica reflectante.");
  await expect(page.locator("#scene-title")).toHaveText("Apariencia, muestra desconocida 1");

  // Solid conductivity: very high for Unknown 1, none for Unknown 2.
  await page.locator('[data-station="solid"]').click();
  await page.getByRole("button", {name:"Toca el sólido con las puntas", exact:true}).click();
  await expect(page.locator("#observation")).toHaveText("Conductividad del sólido: muy alta. Ambas puntas tocan el sólido.");
  await expect(page.locator("#scene-content text.lcd")).toHaveText("MUY ALTA");
  await noEnglish(page);
  await page.getByRole("button", {name:"Levanta las puntas", exact:true}).click();
  await expect(page.locator("#observation")).toHaveText("Las puntas están levantadas. ABIERTO significa que el circuito de prueba está incompleto.");
  await page.locator('[data-sample="2"]').click();
  await page.getByRole("button", {name:"Toca el sólido con las puntas", exact:true}).click();
  await expect(page.locator("#observation")).toHaveText("Conductividad del sólido: nula. Ambas puntas tocan el sólido.");

  // In water, Unknown 2: high liquid conductivity.
  await page.locator('[data-station="water"]').click();
  for (const name of ["Pesa 0.10 g", "Mide 50.0 mL de agua", "Pasa al vaso de precipitados"]) await page.getByRole("button", {name, exact:true}).click();
  await page.getByRole("button", {name:"Agita con la varilla de vidrio", exact:true}).click();
  await page.getByRole("button", {name:"Sumerge la sonda de conductividad", exact:true}).click();
  await expect(page.locator("#observation")).toHaveText("Los cristales blancos se disuelven por completo y dejan una solución transparente e incolora. Conductividad del líquido: alta. Los electrodos están sumergidos por encima de cualquier sólido sin disolver.");
  await expect(page.locator("#scene-desc")).toHaveText(/^BALANZA \/ PROBETA GRADUADA \/ VASO DE PRECIPITADOS\. Los cristales blancos/);
  await noEnglish(page);
  await page.getByRole("button", {name:"Levanta y enjuaga la sonda", exact:true}).click();
  await expect(page.locator("#observation")).toHaveText("La sonda se levantó y se enjuagó con agua desionizada. El vaso de precipitados todavía contiene la misma mezcla.");

  // In cyclohexane, Unknown 4: violet solution.
  await page.locator('[data-sample="4"]').click();
  await page.locator('[data-station="cyclohexane"]').click();
  await page.getByRole("button", {name:"Mide 5.0 mL de ciclohexano", exact:true}).click();
  await page.getByRole("button", {name:"Agrega el disolvente y una punta de espátula de sólido", exact:true}).click();
  await expect(page.locator("#observation")).toHaveText("El disolvente y una pequeña porción de la muestra desconocida 4, tomada con la punta de la espátula, están en el tubo de ensayo. Agita para mezclarlos.");
  await page.getByRole("button", {name:"Agita e inicia la observación", exact:true}).click();
  await expect(page.locator("#scene-detail")).toHaveText("Tiempo simulado a 30×");
  await noEnglish(page);
  await page.getByRole("button", {name:"Adelanta a 5:00", exact:true}).click();
  await expect(page.locator("#observation")).toHaveText("Los cristales oscuros se disuelven y forman una solución violeta. Observación después de cinco minutos simulados.");
  await noEnglish(page);

  // Malleability: brittle Unknown 4, malleable Unknown 1.
  await page.locator('[data-station="malleability"]').click();
  await page.getByRole("button", {name:"Presiona con la espátula", exact:true}).click();
  await expect(page.locator("#observation")).toHaveText("Los cristales oscuros se rompen en fragmentos pequeños. El sólido es quebradizo.", {timeout:5000});
  await page.locator('[data-sample="1"]').click();
  await page.getByRole("button", {name:"Presiona con el pistilo", exact:true}).click();
  await expect(page.locator("#observation")).toHaveText("El sólido se aplana en una pieza delgada en lugar de desmoronarse. Es maleable.", {timeout:5000});
  await noEnglish(page);

  // Melting: heat to 300 °C, lift, cool and dispose.
  await page.locator('[data-station="melting"]').click();
  await expect(page.locator("#sample-badge")).toHaveText("LAS CUATRO MUESTRAS DESCONOCIDAS");
  await page.getByRole("button", {name:"Coloca las cuatro porciones", exact:true}).click();
  await page.getByRole("button", {name:"Enciende la parrilla", exact:true}).click();
  await expect(page.locator("#scene-detail")).toHaveText("300 °C", {timeout:20000});
  await expect(page.locator("#observation")).toHaveText("La muestra desconocida 1 se funde cerca de 232 °C y forma un líquido brillante. La muestra desconocida 2 sigue sólida hasta 300 °C. La muestra desconocida 3 se puso café y se descompuso; la muestra desconocida 4 se fundió primero y luego se vaporizó. El papel aluminio sigue sólido. La parrilla se apagó; la charola sigue caliente.");
  await noEnglish(page);
  await page.getByRole("button", {name:"Levanta la charola con las pinzas", exact:true}).click();
  await expect(page.locator("#scene-status")).toHaveText("La charola se enfría lejos de la parrilla");
  await expect(page.locator("#observation")).toHaveText("La charola ya se enfrió a temperatura ambiente. Desecha la charola usada para terminar esta prueba.", {timeout:20000});
  await noEnglish(page);
  await page.getByRole("button", {name:"Desecha la charola fría", exact:true}).click();
  await expect(page.locator("#observation")).toHaveText("Se desechó la charola fría. Coloca porciones nuevas para repetir la comparación.");
  await page.getByRole("button", {name:"↺ Reiniciar esta prueba", exact:true}).click();
  await page.locator(".model-note summary").click();
  await noEnglish(page);

  // Instructions and share dialogs.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Investigación de cuatro sólidos desconocidos");
  await noEnglish(page);
  await page.getByRole("button", {name:"Cerrar instrucciones", exact:true}).click();
  await page.getByRole("button", {name:"Compartir", exact:true}).click();
  await expect(page.locator("#share-url")).toHaveValue("https://activities.zornscience.org/chemical-bonding-lab/?lang=es");
  await page.getByRole("button", {name:"Copiar enlace", exact:true}).click();
  await expect(page.locator("#share-status")).toHaveText(/^(Enlace copiado\.|Selecciona el enlace y cópialo con el comando para copiar de tu dispositivo\.)$/);
  await noEnglish(page);
  await page.getByRole("button", {name:"Cerrar opciones para compartir", exact:true}).click();
  expect(errors).toEqual([]);
});

test("electrochemistry-lab opens in Mexican Spanish and translates the cell, playback, feedback and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/electrochemistry-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Constructor de celdas electroquímicas | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#status")).toHaveText("Lista. Avanza un paso para observar un evento de reacción balanceado, o inicia la muestra.");
  await expect(page.locator("#voltage")).toHaveText("+1.10 V");
  await expect(page.locator("#meter-help")).toHaveText("E° calculado para esta reacción: +1.10 V. Por la rama del medidor pasa una corriente despreciable; los electrones siguen el circuito de la carga o de la fuente de poder.");
  await expect(page.locator("#flow-help")).toHaveText("Electrones: Zn → carga → Cu. El K⁺ se mueve hacia el cátodo y el NO₃⁻ hacia el ánodo. Los electrones nunca cruzan el puente salino.");
  await expect(page.locator('[data-side="left"] .zsa-ec-role')).toHaveText("Ánodo · oxidación · −");
  await expect(page.locator(".zsa-ec-potential p.small em")).toHaveText("reducción");
  await noEnglish(page);
  // Instructions and share panel.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Guía para armar tu celda");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-ec-share-url")).toHaveValue("https://activities.zornscience.org/electrochemistry-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-ec-share-email").getAttribute("href"));
  expect(email).toContain("subject=Constructor de celdas electroquímicas | ZornScience");
  expect(email).toContain("Arma celdas galvánicas y electrolíticas y explora el flujo de electrones con ZornScience.");
  expect(email).toContain("https://activities.zornscience.org/electrochemistry-lab/?lang=es");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // One balanced event, then zinc/silver with its 1 : 2 atom ratio.
  await page.getByRole("button", {name:"Avanzar un paso", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Evento 1 de 12: se perdió 1 átomo de Zn, se depositó 1 átomo de Cu y se transfirieron 2 electrones. K⁺ y NO₃⁻ mantienen el balance de carga.");
  await expect(page.locator("#sample-counts")).toContainText("2 e⁻ transferidos");
  await expect(page.getByRole("button", {name:"Reanudar", exact:true})).toBeVisible();
  await noEnglish(page);
  await page.locator("#example").selectOption("Zn,Ag");
  await page.getByRole("button", {name:"Avanzar un paso", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Evento 1 de 12: se perdió 1 átomo de Zn, se depositaron 2 átomos de Ag y se transfirieron 2 electrones. K⁺ y NO₃⁻ mantienen el balance de carga.");
  await expect(page.locator("#sample-counts")).toContainText("2 átomos de Ag depositados");
  await page.getByRole("button", {name:"Reanudar", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Se está reproduciendo una muestra corta de partículas. Pausa para observarla, o usa Avanzar un paso.");
  await expect(page.getByRole("button", {name:"Pausar", exact:true})).toBeVisible();
  await noEnglish(page);
  await page.getByRole("button", {name:"Pausar", exact:true}).click();
  await page.getByRole("button", {name:"Reiniciar partículas", exact:true}).click();
  // Electrolytic mode: the reverse reaction needs enough applied voltage.
  await page.locator("#mode").selectOption("electrolytic");
  await expect(page.locator("#voltage")).toHaveText("−1.56 V");
  await expect(page.locator("#mode-help")).toHaveText("Impulsada en sentido inverso: energía eléctrica → química.");
  await page.locator("#power").fill("1.5"); await page.locator("#power").blur();
  await expect(page.locator("#status")).toHaveText("Ajusta el voltaje aplicado por encima de 1.56 V (hasta 10 V) para impulsar la reacción inversa.");
  await noEnglish(page);
  await page.locator("#power").fill("2"); await page.locator("#power").blur();
  await expect(page.locator("#meter-help")).toHaveText("E° calculado para esta reacción: −1.56 V. Voltaje aplicado por la fuente: 2.00 V. Por la rama del medidor pasa una corriente despreciable; los electrones siguen el circuito de la carga o de la fuente de poder.");
  await page.getByRole("button", {name:"Avanzar un paso", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Evento 1 de 12: se perdieron 2 átomos de Ag, se depositó 1 átomo de Zn y se transfirieron 2 electrones. K⁺ y NO₃⁻ mantienen el balance de carga.");
  await expect(page.locator("#flow-help")).toHaveText("Electrones: Ag → fuente de poder → Zn. El K⁺ se mueve hacia el cátodo y el NO₃⁻ hacia el ánodo. Los electrones nunca cruzan el puente salino.");
  await noEnglish(page);
  // Broken circuit feedback.
  await page.locator("#bridge").uncheck();
  await expect(page.locator("#status")).toHaveText("Puente salino desconectado: se acumularía carga y se detendría el flujo continuo de electrones. Agrega el puente para continuar.");
  await page.locator("#bridge").check();
  await page.locator("#meter").uncheck();
  await expect(page.locator("#status")).toHaveText("Completa el circuito externo para permitir el flujo de electrones. El voltímetro mide entre los dos electrodos.");
  await expect(page.locator("#voltage")).toHaveText("APAGADO");
  await noEnglish(page);
  // Build your own: clear the bench, place copper, mismatch a solution, then identical metals.
  await page.getByRole("button", {name:"Despejar la mesa", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Coloca dos metales diferentes y luego elige la solución iónica de cada uno.");
  await expect(page.locator("#sample-counts")).toHaveText("Elige semiceldas que coincidan para seguir una muestra de partículas.");
  await noEnglish(page);
  await page.locator('[data-metal="Cu"]').click();
  await expect(page.locator("#selected")).toHaveText("Metal seleccionado: cobre. Usa un botón Colocar o arrástralo a un vaso de precipitados.");
  await page.getByRole("button", {name:"Colocar Cu a la izquierda", exact:true}).click();
  await expect(page.locator('[data-side="left"] p.small')).toHaveText("Electrodo de cobre.");
  await page.getByRole("button", {name:"Colocar Cu a la derecha", exact:true}).click();
  await page.locator("#solution-left").selectOption("Cu");
  await page.locator("#solution-right").selectOption("Cu");
  await expect(page.locator("#status")).toHaveText("Dos semiceldas estándar idénticas tienen E° = 0.00 V. Elige metales diferentes para que ocurra una reacción.");
  await noEnglish(page);
  await page.locator('[data-metal="Zn"]').click();
  await page.getByRole("button", {name:"Colocar Zn a la izquierda", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Combina cada electrodo con la solución de su propio ion metálico. Este modelo no simula semiceldas que no coinciden.");
  await page.locator("#solution-left").selectOption("Zn");
  await page.locator("#bridge").check();
  await page.locator("#meter").check();
  await expect(page.locator('[data-side="left"] p.small')).toHaveText("El electrodo de zinc pierde átomos neutros; los iones pasan a la solución.");
  await expect(page.locator('[data-side="right"] p.small')).toHaveText("El electrodo de cobre gana átomos neutros; los iones salen de la solución.");
  for (let i = 0; i < 12; i++) await page.getByRole("button", {name:"Avanzar un paso", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Evento 12 de 12: se perdió 1 átomo de Zn, se depositó 1 átomo de Cu y se transfirieron 2 electrones. K⁺ y NO₃⁻ mantienen el balance de carga.");
  await expect(page.locator("#sample-counts")).toContainText("12 / 12 eventos");
  await expect(page.getByRole("button", {name:"Muestra completa", exact:true})).toBeDisabled();
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("equilibrium-thermo-lab opens in Mexican Spanish and keeps students in Spanish on both labs", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/equilibrium-thermo-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Selección de un laboratorio de química | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Selección de tu laboratorio de química");
  await expect(page.getByRole("link", {name:"Explorador del equilibrio", exact:true})).toHaveAttribute("href", "../equilibrium-lab/?lang=es");
  await expect(page.getByRole("link", {name:"Laboratorio de calorimetría y entalpía", exact:true})).toHaveAttribute("href", "../calorimetry-lab/?lang=es");
  await expect(page.getByRole("link", {name:"← Todas las actividades", exact:true})).toHaveAttribute("href", "../?lang=es");
  await noEnglish(page);
  await page.getByRole("link", {name:"Laboratorio de calorimetría y entalpía", exact:true}).click();
  await expect(page).toHaveTitle("Laboratorio de calorimetría y entalpía | ZornScience");
  await page.goto("/equilibrium-thermo-lab/");
  await expect(page.getByRole("link", {name:"Equilibrium Sandbox", exact:true})).toHaveAttribute("href", "../equilibrium-lab/");
  expect(errors).toEqual([]);
});

test("gravimetric-lab opens in Mexican Spanish and translates every step, the result and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install();
  await page.goto("/gravimetric-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Análisis gravimétrico | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#sample")).toHaveText("Muestra desconocida A");
  await expect(page.locator("#step-counter")).toHaveText("PASO 01 / 23");
  await expect(page.locator("#step-title")).toHaveText("Preparación del crisol");
  await expect(page.locator("#scene-caption")).toHaveText("El crisol vacío está limpio, pero todavía no está seco.");
  await expect(page.locator("#bench-label")).toHaveText("Equipo de laboratorio");
  await noEnglish(page);
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Guía para usar este laboratorio");
  await expect(page.getByRole("dialog")).toContainText("Identifica la muestra desconocida: un mol de M₂CO₃ forma un mol de CaCO₃.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/gravimetric-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=Análisis gravimétrico | ZornScience");
  expect(email).toContain("Identifica un carbonato desconocido mediante precipitación, filtración al vacío y secado a masa constante.");
  expect(email).toContain("https://activities.zornscience.org/gravimetric-lab/?lang=es");
  await expect(page.locator("#zsa-th-share-panel")).toContainText("Comparte el laboratorio desde cero. Cada visitante empieza con una muestra desconocida nueva.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  for (let step = 0; step < 23; step++) {
    await page.locator("#action").click();
    await page.clock.fastForward(50);
    if (step === 0) {
      await expect(page.locator("#action")).toHaveText("En proceso…");
      await expect(page.locator("#observation")).toHaveText("3 minutos en el horno.");
      await expect(page.locator("#scene-caption")).toHaveText("Seca el crisol en el horno…");
    }
    await noEnglish(page);
    await page.clock.fastForward(2000);
    if (step === 7) {
      await expect(page.locator("#step-title")).toHaveText("Formación de un precipitado");
      await expect(page.locator("#bench-state")).toHaveText("PRECIPITACIÓN DE CaCO₃");
      await expect(page.locator("#step-detail")).toHaveText("Agrega 125 mL de cloruro de calcio 0.200 M. Los iones de calcio se unen a los iones carbonato y forman carbonato de calcio insoluble.");
    }
    if (step === 19) await expect(page.locator("#observation")).toHaveText("La primera pesada todavía puede incluir agua residual.");
    await noEnglish(page);
  }
  await expect(page.locator("#observation")).toHaveText("Masa constante confirmada. Usa la evidencia de la balanza para identificar la muestra desconocida.");
  await expect(page.locator("#result-text")).toContainText("Resta la masa del papel filtro (0.598 g) a la lectura final de la balanza");
  await expect(page.locator("#balance-display")).toHaveText("2.487 g");
  await page.getByRole("button", {name:"Revela la muestra desconocida", exact:true}).click();
  await expect(page.locator("#identity")).toHaveText("Carbonato de sodio (Na₂CO₃). El modelo produce 1.889 g de CaCO₃; la masa molar deducida es aproximadamente 105.99 g/mol.");
  await page.locator(".model-note summary").click();
  await expect(page.locator(".model-note")).toContainText("Se excluye el carbonato de litio");
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test.describe("metals-lab with reduced motion", () => {
  test.use({reducedMotion:"reduce"});
  test("metals-lab opens in Mexican Spanish and translates every station, observation and sharing", async ({page}) => {
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.clock.install();
    await page.goto("/metals-lab/?lang=es");
    await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
    await expect(page).toHaveTitle("Metales, no metales y metaloides | ZornScience");
    await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
    await expect(page.locator("#sample-badge")).toHaveText("MUESTRA DESCONOCIDA A");
    await expect(page.locator("#scene-title")).toHaveText("Estación de apariencia, muestra desconocida A");
    await expect(page.locator("#observation")).toHaveText("Gris plateado, con un reflejo metálico brillante cuando la luz se mueve sobre la superficie.");
    await noEnglish(page);
    await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
    await expect(page.getByRole("dialog")).toContainText("Investigación de tres muestras desconocidas");
    await noEnglish(page);
    await page.keyboard.press("Escape");
    await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
    await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/metals-lab/?lang=es");
    const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
    expect(email).toContain("subject=Laboratorio de metales, no metales y metaloides | ZornScience");
    expect(email).toContain("Explora tres sólidos desconocidos con cuatro pruebas de propiedades físicas y químicas.");
    expect(email).toContain("https://activities.zornscience.org/metals-lab/?lang=es");
    await noEnglish(page);
    await page.keyboard.press("Escape");
    // Unknown B: fracture, no current, no reaction.
    await page.locator("[data-sample=B]").click();
    await page.getByRole("button", {name:"Maleabilidad"}).click();
    await expect(page.locator("#observation")).toHaveText("Hay una porción nueva de la muestra desconocida B en el mortero. Presiona con el pistilo y observa si se aplana o se fractura.");
    await page.getByRole("button", {name:"Presiona con el pistilo", exact:true}).click();
    await page.clock.runFor(200);
    await expect(page.locator("#scene-state")).toHaveText("EL SÓLIDO SE FRACTURA");
    await expect(page.getByRole("button", {name:"Presiona otra vez", exact:true})).toBeVisible();
    await noEnglish(page);
    await page.getByRole("button", {name:"Conductividad"}).click();
    await expect(page.locator("#observation")).toHaveText("El circuito está abierto. Pon ambas puntas en contacto directo con la muestra desconocida B para probar el sólido mismo.");
    await expect(page.locator("#meter-value")).toHaveText("ABIERTO");
    await page.getByRole("button", {name:"Toca el sólido con las puntas", exact:true}).click();
    await expect(page.locator("#meter-value")).toHaveText("NULA");
    await expect(page.locator("#scene-state")).toHaveText("AMBAS PUNTAS TOCAN EL SÓLIDO");
    await noEnglish(page);
    await page.getByRole("button", {name:"Levanta las puntas", exact:true}).click();
    await expect(page.locator("#observation")).toHaveText("Las puntas están levantadas. El circuito está abierto y el conductímetro ya no detecta corriente.");
    // Unknown C: weak current.
    await page.locator("[data-sample=C]").click();
    await page.getByRole("button", {name:"Toca el sólido con las puntas", exact:true}).click();
    await expect(page.locator("#meter-value")).toHaveText("DÉBIL");
    await expect(page.locator("#observation")).toContainText("mucho menor que con la muestra desconocida A");
    await noEnglish(page);
    // Unknown A: acid, solid, pause, the full observation and the waste beaker.
    await page.locator("[data-sample=A]").click();
    await page.getByRole("button", {name:"Reacción con HCl"}).click();
    await expect(page.locator("#scene-title")).toHaveText("Estación de reacción con HCl, muestra desconocida A");
    await page.getByRole("button", {name:"1. Pipetea 3 mL de HCl", exact:true}).click();
    await expect(page.locator("#observation")).toHaveText("Pipeteando 3 mL de HCl 0.65 M en el tubo de ensayo.");
    await page.clock.runFor(200);
    await expect(page.locator("#observation")).toHaveText("El tubo de ensayo contiene 3 mL de HCl 0.65 M transparente. Agrega una porción pequeña y nueva de la muestra desconocida A.");
    await expect(page.locator("#scene-state")).toHaveText("3 mL DE HCl / LISTO PARA EL SÓLIDO");
    await page.getByRole("button", {name:"2. Agrega el sólido", exact:true}).click();
    await page.clock.runFor(200);
    await page.getByRole("button", {name:"Pausar observación", exact:true}).click();
    await expect(page.locator("#scene-state")).toHaveText("OBSERVACIÓN EN PAUSA");
    await expect(page.getByRole("button", {name:"Reanudar observación", exact:true})).toBeVisible();
    await noEnglish(page);
    await page.getByRole("button", {name:"Reanudar observación", exact:true}).click();
    await page.clock.runFor(4000);
    await expect(page.locator("#observation")).toHaveText("Se forman burbujas pequeñas en el sólido que suben por el líquido. La formación de gas es evidencia de una reacción química; el tubo empieza a calentarse.");
    await page.clock.runFor(14000);
    await expect(page.locator("#scene-state")).toHaveText("OBSERVACIÓN TERMINADA");
    await expect(page.locator("#temperature")).toHaveText("24.6 °C");
    await expect(page.locator("#observation")).toHaveText("Terminó la observación de cinco minutos. Del sólido, que se hace cada vez más pequeño, siguen subiendo burbujas de gas. La temperatura subió; el líquido sigue transparente, sin un precipitado nuevo. El sólido original no es un precipitado. Desecha la mezcla en Residuos de HCl.");
    await noEnglish(page);
    await page.getByRole("button", {name:"3. Vierte en Residuos de HCl", exact:true}).click();
    await page.clock.runFor(200);
    await expect(page.locator("#scene-state")).toHaveText("RESIDUOS RECOLECTADOS");
    await expect(page.locator("#observation")).toHaveText("El ácido y el sólido restante están en Residuos de HCl. El tubo está vacío. Puedes empezar con un tubo nuevo, elegir otra prueba o investigar otra muestra desconocida.");
    await noEnglish(page);
    await page.getByRole("button", {name:"Tubo nuevo", exact:true}).click();
    await expect(page.locator("#scene-state")).toHaveText("TUBO VACÍO");
    await page.locator(".model-note summary").click();
    await expect(page.locator(".model-note")).toContainText("Un sólido brillante no siempre es un metal");
    await noEnglish(page);
    expect(errors).toEqual([]);
  });
});

test("net-ionic-lab opens in Mexican Spanish and translates mixing, observations, the chemistry and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install();
  await page.goto("/net-ionic-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Laboratorio de reacciones iónicas netas | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#mixture-title")).toHaveText("Cloruro de sodio + Sulfato de cobre(II)");
  await expect(page.locator("#phase")).toHaveText("Listo para mezclar");
  await expect(page.locator("#progress")).toHaveText("El vaso de precipitados está vacío. Todo listo para agregar los reactivos.");
  await expect(page.locator("#observation-text")).toHaveText("Cloruro de sodio: una solución transparente e incolora. Sulfato de cobre(II): una solución azul transparente.");
  await expect(page.locator("#apparatus")).toContainText("VASO DE PRECIPITADOS PARA LA REACCIÓN");
  await noEnglish(page);
  // A mixture with no reaction.
  await page.getByRole("button", {name:"Mezclar reactivos", exact:true}).click();
  await page.clock.runFor(1000);
  await expect(page.locator("#phase")).toHaveText("Agregando cloruro de sodio");
  await expect(page.locator("#progress")).toHaveText("Agregando cloruro de sodio.");
  await noEnglish(page);
  await page.clock.runFor(3500);
  await expect(page.locator("#phase")).toHaveText("Agregando sulfato de cobre(II)");
  await page.clock.runFor(4000);
  await expect(page.locator("#phase")).toHaveText("Mezclado");
  await expect(page.locator("#observation-title")).toHaveText("Después de mezclar");
  await expect(page.locator("#observation-text")).toHaveText("La mezcla se mantiene transparente y azul, más pálida que la solución original de sulfato de cobre(II). No aparece ningún precipitado.");
  await page.locator("#chemistry summary").click();
  await expect(page.locator("#equation")).toHaveText("No hay reacción iónica neta.");
  await noEnglish(page);
  // The zinc trial: metal displacement.
  await page.locator('[data-trial="1"]').click();
  await expect(page.locator("#observation-text")).toHaveText("Zinc: una tira de metal gris plateado. Nitrato de plomo(II): una solución transparente e incolora.");
  await expect(page.locator("#apparatus")).toContainText("Zn · tira de metal");
  await page.getByRole("button", {name:"Mezclar reactivos", exact:true}).click();
  await page.clock.runFor(4000);
  await expect(page.locator("#phase")).toHaveText("Bajando la tira de zinc");
  await noEnglish(page);
  await page.clock.runFor(4000);
  await expect(page.locator("#progress")).toHaveText("Tiempo de reacción acelerado: el plomo se depositó sobre el zinc.");
  await expect(page.locator("#equation")).toHaveText("Zn(s) + Pb²⁺(aq) → Zn²⁺(aq) + Pb(s)");
  await noEnglish(page);
  // A precipitate that settles.
  await page.locator('[data-trial="2"]').click();
  await page.getByRole("button", {name:"Mezclar reactivos", exact:true}).click();
  await page.clock.runFor(8000);
  await expect(page.locator("#progress")).toHaveText("Observa el líquido y busca sólido en suspensión.");
  await page.clock.runFor(6000);
  await expect(page.locator("#phase")).toHaveText("Asentándose…");
  await expect(page.locator("#progress")).toHaveText("El precipitado se hunde y deja arriba un líquido más transparente.");
  await page.clock.runFor(4000);
  await expect(page.locator("#phase")).toHaveText("Asentado");
  await expect(page.locator("#progress")).toHaveText("El sólido se juntó en el fondo del vaso de precipitados. El tiempo de asentamiento está acelerado.");
  await page.locator("#chemistry summary").click();
  await expect(page.locator("#explanation")).toHaveText("El cloruro de plata tiene una solubilidad muy baja. Los iones de sodio y los iones nitrato permanecen en solución.");
  await noEnglish(page);
  await page.getByRole("button", {name:"Reiniciar mezcla", exact:true}).click();
  await expect(page.locator("#phase")).toHaveText("Listo para mezclar");
  // Every mixture name and observation is translated.
  for (let i = 0; i < 10; i++) {
    await page.locator('[data-trial="' + i + '"]').click();
    await page.getByRole("button", {name:"Mezclar reactivos", exact:true}).click();
    await page.clock.runFor(8000);
    await page.locator("#chemistry summary").click();
    await noEnglish(page);
  }
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.locator("#help")).toContainText("Guía para usar este laboratorio");
  await expect(page.locator("#help li").first()).toHaveText("Elige una reacción en Elige una mezcla.");
  await expect(page.locator("#help li strong").nth(1)).toHaveText("Mezclar reactivos");
  await noEnglish(page);
  await page.getByRole("button", {name:"Cerrar instrucciones", exact:true}).click();
  await page.getByRole("button", {name:"Compartir", exact:true}).click();
  await expect(page.locator("#share-url")).toHaveValue("https://activities.zornscience.org/net-ionic-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#email").getAttribute("href"));
  expect(email).toBe("mailto:?subject=Laboratorio de reacciones iónicas netas&body=https://activities.zornscience.org/net-ionic-lab/?lang=es");
  await expect(page.locator("#share-dialog")).toContainText("Comparte el laboratorio desde cero con tu grupo.");
  await page.getByRole("button", {name:"Copiar enlace", exact:true}).click();
  await expect(page.locator("#share-status")).toHaveText(/^(Enlace copiado\.|Selecciona y copia el enlace de la actividad\.)$/);
  await noEnglish(page);
  await page.getByRole("button", {name:"Cerrar opciones para compartir", exact:true}).click();
  expect(errors).toEqual([]);
});

test("redox-coach opens in Mexican Spanish and translates every step, feedback, instructions and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const feedback = page.locator("#zsa-rx-feedback"), heading = page.locator("#zsa-rx-title");
  const check = () => page.getByRole("button", {name:"Revisar respuesta", exact:true}).click();
  const place = async (f, kind, type, where) => {
    await page.getByRole("button", {name:"Seleccionar el " + kind + " " + f, exact:true}).click();
    await page.getByRole("button", {name:"Colocar la especie seleccionada en los " + where + " de la " + type, exact:true}).click();
  };
  const add = async (group, f, n) => {
    for (let i = 0; i < n; i++) await page.getByRole("group", {name:group, exact:true}).getByRole("button", {name:"Agregar " + f, exact:true}).click();
  };
  await page.goto("/redox-coach/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Práctica de balanceo de semirreacciones redox | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("link", {name:"Todas las actividades", exact:true})).toHaveAttribute("href", "../?lang=es");
  await expect(page.locator("#zsa-rx-medium")).toHaveText("Medio ácido");
  await expect(page.locator("#zsa-rx-problem option").first()).toHaveText("Permanganato y hierro (ácido)");
  await expect(heading).toHaveText("Paso 1: Separación en semirreacciones");
  await noEnglish(page);

  // Step 1: wrong, then right.
  await check();
  await expect(feedback).toHaveText("Coloca cada reactivo y cada producto en una semirreacción.");
  await place("MnO4-", "reactivo", "oxidación", "reactivos");
  await expect(feedback).toHaveText("Colocaste la especie en los reactivos de la oxidación.");
  await place("Fe2+", "reactivo", "reducción", "reactivos");
  await place("Mn2+", "producto", "oxidación", "productos");
  await place("Fe3+", "producto", "reducción", "productos");
  await expect(page.locator("#zsa-rx-stage")).toContainText("Ya colocaste todas las especies. Revisa tus semirreacciones.");
  await check();
  await expect(feedback).toHaveText("Junta las especies del mismo elemento que cambia. Si el número de oxidación aumenta, hay oxidación.");
  await noEnglish(page);
  await page.getByRole("button", {name:"Seleccionar el reactivo MnO4-", exact:true}).click();
  await expect(feedback).toHaveText("Seleccionaste MnO₄⁻. Elige un destino.");
  await page.getByRole("button", {name:"Colocar la especie seleccionada en los reactivos de la reducción", exact:true}).click();
  await page.getByRole("button", {name:"Seleccionar el reactivo Fe2+", exact:true}).click();
  await page.getByRole("button", {name:"Colocar la especie seleccionada en los reactivos de la oxidación", exact:true}).click();
  await page.getByRole("button", {name:"Seleccionar el producto Mn2+", exact:true}).click();
  await page.getByRole("button", {name:"Colocar la especie seleccionada en los productos de la reducción", exact:true}).click();
  await page.getByRole("button", {name:"Seleccionar el producto Fe3+", exact:true}).click();
  await page.getByRole("button", {name:"Colocar la especie seleccionada en los productos de la oxidación", exact:true}).click();
  await check();
  await expect(feedback).toHaveText("Verificado. Sigue con el siguiente paso.");

  // Step 2: mass balance.
  await expect(heading).toHaveText("Paso 2: Balance de masa: O y H");
  await expect(page.getByRole("group", {name:"Reactivos de la reducción", exact:true})).toContainText("Átomos: Mn 1, O 4");
  await check();
  await expect(feedback).toHaveText("Revisa tus átomos de oxígeno en la semirreacción de reducción.");
  await noEnglish(page);
  await add("Productos de la reducción", "H2O", 4);
  await add("Productos de la reducción", "H+", 1);
  await check();
  await expect(feedback).toHaveText("Revisa tus átomos de hidrógeno en la semirreacción de reducción.");
  await page.getByRole("button", {name:"Deshacer la última acción", exact:true}).click();
  await expect(feedback).toHaveText("Se deshizo la última acción.");
  await add("Reactivos de la reducción", "H+", 8);
  await check();

  // Step 3: charge balance.
  await expect(heading).toHaveText("Paso 3: Balance de carga: electrones");
  await expect(page.getByRole("group", {name:"Reactivos de la reducción", exact:true})).toContainText("Carga total: +7");
  await check();
  await expect(feedback).toHaveText("La carga no está balanceada en la semirreacción de oxidación. Cada electrón aporta −1.");
  await noEnglish(page);
  await add("Productos de la oxidación", "e-", 1);
  await add("Reactivos de la reducción", "e-", 5);
  await check();

  // Step 4: multipliers.
  await expect(heading).toHaveText("Paso 4: Igualación de electrones");
  await page.getByLabel("Multiplicador de la oxidación", {exact:true}).fill("0");
  await expect(page.locator("#zsa-rx-stage")).toContainText("Escribe un número entero positivo.");
  await check();
  await expect(feedback).toHaveText("Usa multiplicadores enteros positivos del 1 al 10000.");
  await noEnglish(page);
  await page.getByLabel("Multiplicador de la oxidación", {exact:true}).fill("1");
  await check();
  await expect(feedback).toHaveText("El número de electrones debe coincidir. Prueba con su mínimo común múltiplo.");
  await page.getByLabel("Multiplicador de la oxidación", {exact:true}).fill("5");
  await check();

  // Step 5: cancel.
  await expect(heading).toHaveText("Paso 5: Suma y cancelación");
  await check();
  await expect(feedback).toHaveText("Cancela todos los electrones antes de continuar.");
  await page.getByRole("button", {name:"Modo cancelar: ACTIVADO", exact:true}).click();
  await page.getByRole("button", {name:"5 e- a la izquierda", exact:true}).click();
  await expect(feedback).toHaveText("Primero activa el modo cancelar.");
  await page.getByRole("button", {name:"Modo cancelar: DESACTIVADO", exact:true}).click();
  await noEnglish(page);
  await page.getByRole("button", {name:"5 e- a la izquierda", exact:true}).click();
  await expect(feedback).toHaveText("Seleccionaste un término. Elige su pareja.");
  await expect(page.locator("#zsa-rx-stage")).toContainText("Seleccionaste un término. Elige su pareja o selecciónalo otra vez para quitar la selección.");
  await page.getByRole("button", {name:"5 e- a la derecha", exact:true}).click();
  await expect(feedback).toHaveText("Cancelaste 5 e⁻ de cada lado. Lo que sobra se queda en la ecuación.");
  await check();
  await expect(heading).toHaveText("¡Lo lograste! Balanceaste la reacción.");
  await expect(feedback).toHaveText("Todo está correcto. ¡Balanceaste la reacción!");
  await expect(page.locator("#zsa-rx-stage")).toContainText("Relación de números enteros más pequeños. Carga total: 17 en ambos lados. Completaste el método de semirreacciones.");
  await noEnglish(page);

  // Basic medium: step 6.
  await page.locator("#zsa-rx-problem").selectOption("1");
  await expect(page.locator("#zsa-rx-medium")).toHaveText("Medio básico");
  await place("MnO4-", "reactivo", "reducción", "reactivos");
  await place("I-", "reactivo", "oxidación", "reactivos");
  await place("MnO2", "producto", "reducción", "productos");
  await place("I2", "producto", "oxidación", "productos");
  await check();
  await add("Productos de la reducción", "H2O", 2);
  await add("Reactivos de la reducción", "H+", 4);
  await check();
  await add("Productos de la oxidación", "e-", 2);
  await add("Reactivos de la reducción", "e-", 3);
  await check();
  await page.getByLabel("Multiplicador de la oxidación", {exact:true}).fill("3");
  await page.getByLabel("Multiplicador de la reducción", {exact:true}).fill("2");
  await check();
  await page.getByRole("button", {name:"6 e- a la izquierda", exact:true}).click();
  await page.getByRole("button", {name:"6 e- a la derecha", exact:true}).click();
  await check();
  await expect(heading).toHaveText("Paso 6: Ajuste para medio básico");
  await expect(page.locator("#zsa-rx-instruction")).toHaveText("Agrega 8 OH⁻ a CADA lado y luego revisa. Así se conserva la carga.");
  await check();
  await expect(feedback).toHaveText("Agrega exactamente 8 OH⁻ a CADA lado.");
  await expect(page.getByRole("button", {name:"Agregar OH⁻ a la izquierda (0/8)", exact:true})).toBeVisible();
  await noEnglish(page);
  for (let i = 0; i < 8; i++) await page.getByRole("button", {name:/^Agregar OH⁻ a la izquierda/}).click();
  for (let i = 0; i < 8; i++) await page.getByRole("button", {name:/^Agregar OH⁻ a la derecha/}).click();
  await check();
  await expect(page.locator("#zsa-rx-instruction")).toHaveText("Selecciona H⁺ y OH⁻ del MISMO lado para formar H₂O y luego revisa.");
  await expect(page.locator("#zsa-rx-stage")).toContainText("Modo combinar: H⁺ + OH⁻ → H₂O");
  await page.getByRole("button", {name:"8 H+ a la izquierda", exact:true}).click();
  await page.getByRole("button", {name:"8 OH- a la derecha", exact:true}).click();
  await expect(feedback).toHaveText("Junta H⁺ con OH⁻ del MISMO lado.");
  await page.getByRole("button", {name:"8 OH- a la izquierda", exact:true}).click();
  await expect(feedback).toHaveText("Se formaron 8 H₂O a partir de H⁺ y OH⁻ a la izquierda.");
  await noEnglish(page);
  await check();
  await expect(page.locator("#zsa-rx-instruction")).toHaveText("Cancela el exceso de agua a ambos lados de la flecha y luego revisa la ecuación final.");
  await check();
  await expect(feedback).toHaveText("Cancela el agua o cualquier otra especie que esté en ambos lados.");
  await page.getByRole("button", {name:"8 H2O a la izquierda", exact:true}).click();
  await page.getByRole("button", {name:"4 H2O a la derecha", exact:true}).click();
  await check();
  await expect(page.locator("#zsa-rx-stage")).toContainText("Relación de números enteros más pequeños. Carga total: -8 en ambos lados. No queda H⁺ en esta ecuación en medio básico.");
  await noEnglish(page);

  // Instructions and share.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog", {name:"Guía para usar la práctica de balanceo redox"})).toBeVisible();
  await expect(page.locator("#zsa-rx-instructions li").nth(3)).toHaveText("Multiplica semirreacciones completas para igualar los electrones.");
  await noEnglish(page);
  await page.getByRole("button", {name:"Cerrar instrucciones", exact:true}).click();
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-rx-share-url")).toHaveValue("https://activities.zornscience.org/redox-coach/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-rx-share-email").getAttribute("href"));
  expect(email).toContain("subject=Práctica de balanceo de semirreacciones redox | ZornScience");
  expect(email).toContain("Balancea semirreacciones redox paso a paso en medio ácido o básico con ZornScience.");
  expect(email).toContain("https://activities.zornscience.org/redox-coach/?lang=es");
  await expect(page.locator("#zsa-rx-share-facebook")).toHaveAttribute("href", "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent("https://activities.zornscience.org/redox-coach/?lang=es"));
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("atwood-machine opens in Mexican Spanish and translates the apparatus, motion, readouts, instructions and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
  await page.clock.install();
  await page.goto("/atwood-machine/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("La máquina de Atwood | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", {level:1})).toHaveText("La máquina de Atwood");
  await expect(page.locator("#state")).toHaveText("LISTO PARA SOLTAR");
  await expect(page.locator("#direction")).toHaveText("El lado derecho acelera hacia abajo.");
  await expect(page.locator("#a-value")).toHaveText("1.962 m/s²");
  await expect(page.locator("#apparatus")).toHaveAccessibleName("Máquina de Atwood con dos portapesas colgantes Masa izquierda de 200 gramos, masa derecha de 300 gramos. El lado derecho acelera hacia abajo. Aceleración de 1.962 metros por segundo al cuadrado.");
  await expect(page.getByLabel("Portapesas izquierdo · m₁")).toHaveValue("200");
  await noEnglish(page);
  // Instructions: the button name sits inside one full Spanish sentence.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Exploración de la segunda ley de Newton");
  await expect(dialog.locator("li").nth(1)).toHaveText("Predice qué lado va a bajar. Selecciona Soltar las masas y observa las dos flechas de aceleración.");
  await expect(dialog).toContainText("La gravedad es 9.81 m/s².");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Share: the link keeps Spanish.
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/atwood-machine/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=La máquina de Atwood | ZornScience");
  expect(email).toContain("Explora la segunda ley de Newton con dos masas sobre una polea ideal.");
  expect(email).toContain("https://activities.zornscience.org/atwood-machine/?lang=es");
  await expect(page.locator("#zsa-th-share-panel")).toContainText("Comparte esta simulación. Cada enlace abre el aparato desde cero.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Release, pause, resume and run to the travel limit with both kinds of arrows.
  await page.getByLabel("Flechas de gravedad y tensión").check();
  await page.getByRole("button", {name:"▶ Soltar las masas", exact:true}).click();
  await page.clock.runFor(300);
  await expect(page.locator("#state")).toHaveText("EN MOVIMIENTO");
  await expect(page.locator("#release")).toHaveText("Ⅱ Pausar");
  await noEnglish(page);
  await page.locator("#release").click();
  await expect(page.locator("#state")).toHaveText("EN PAUSA");
  await expect(page.locator("#release")).toHaveText("▶ Reanudar");
  await noEnglish(page);
  await page.locator("#release").click();
  await page.clock.runFor(3000);
  await expect(page.locator("#state")).toHaveText("LÍMITE DE RECORRIDO / REINICIA PARA REPETIR");
  await expect(page.locator("#release")).toHaveText("Recorrido completo");
  await expect(page.locator("#direction")).toHaveText("Se alcanzó el límite de recorrido. Reinicia para repetir.");
  await expect(page.locator("#v-value")).toHaveText("n/d");
  await expect(page.locator("#scene-desc")).toHaveText("Masa izquierda de 200 gramos, masa derecha de 300 gramos. Se alcanzó el límite de recorrido. Reinicia para repetir. Terminó el movimiento libre.");
  await noEnglish(page);
  // Reset, equal masses, transfer, swap and slow motion.
  await page.getByRole("button", {name:"↺ Reiniciar posición", exact:true}).click();
  await page.getByRole("button", {name:"Masas iguales", exact:true}).click();
  await expect(page.locator("#direction")).toHaveText("Equilibrado: no hay aceleración.");
  await expect(page.locator("#insight")).toHaveText("Los pesos iguales se equilibran. Si se sueltan desde el reposo, los dos portapesas se quedan quietos.");
  await noEnglish(page);
  await page.getByRole("button", {name:"Pasar 25 g →", exact:true}).click();
  await page.getByRole("button", {name:"⇄ Intercambiar masas", exact:true}).click();
  await expect(page.locator("#direction")).toHaveText("El lado izquierdo acelera hacia abajo.");
  await page.getByLabel("Ritmo de reproducción").selectOption({label:"Cámara lenta · ¼×"});
  await page.locator("#release").click();
  await page.clock.runFor(500);
  await expect(page.locator("#insight")).toHaveText("La diferencia de pesos impulsa el movimiento; las dos masas aportan inercia.");
  await page.locator(".model-note summary").click();
  await expect(page.locator(".model-note")).toContainText("La fuerza neta que se muestra es la fuerza impulsora con signo sobre todo el sistema, (m₂ − m₁)g.");
  await noEnglish(page);
  // Narrow screens: no sideways scrolling.
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test("collision-carts opens in Mexican Spanish and translates the setup, the collisions, the end stop and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install();
  await page.goto("/collision-carts/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Carritos de colisión | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Carritos de colisión");
  const track = page.getByRole("img", {name:"Dos carritos de dinámica sobre una pista de laboratorio de aluminio"});
  await expect(track.locator("#cart0 text").first()).toHaveText("CARRITO A");
  await expect(track.locator("#vectors text")).toHaveText(["vA 0.80", "vB = 0"]);
  await expect(page.locator("#phase")).toHaveText("LISTO PARA LANZAR");
  await expect(page.locator("#badge")).toHaveText("PARACHOQUES MAGNÉTICOS");
  await expect(page.locator("#mode-note")).toHaveText("Los carritos rebotan. Se conservan la cantidad de movimiento y la energía cinética.");
  await expect(page.locator("#observation")).toHaveText("Prepara los carritos y luego lánzalos. La velocidad positiva es hacia la derecha; la velocidad negativa es hacia la izquierda.");
  await expect(page.locator("#momentum")).toHaveText("0.40 kg·m/s");
  await expect(page.locator("#energy")).toHaveText("0.16 J");
  await noEnglish(page);
  // Instructions and the share panel, whose link keeps Spanish.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Exploración de la conservación de la cantidad de movimiento");
  await expect(page.getByRole("dialog")).toContainText("La cantidad de movimiento depende tanto de la masa como de la velocidad.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/collision-carts/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=Carritos de colisión | ZornScience");
  expect(email).toContain("Explora la conservación de la cantidad de movimiento con dos carritos que chocan.");
  expect(email).toContain("https://activities.zornscience.org/collision-carts/?lang=es");
  await expect(page.locator("#zsa-th-share-panel")).toContainText("Comparte el laboratorio desde cero. Cada enlace abre una pista nueva.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Step to the elastic collision: the velocities swap.
  const step = page.getByRole("button", {name:"Avanzar +0.02 s", exact:true});
  await step.click();
  await expect(page.locator("#phase")).toHaveText("EN PAUSA");
  await expect(page.locator("#launch")).toHaveText("▶ Reanudar");
  for (let i = 1; i < 86; i++) await step.click();
  await expect(page.locator("#phase")).toHaveText("DESPUÉS DE LA COLISIÓN / REBOTE");
  await expect(page.locator("#observation")).toHaveText("Los carritos rebotaron. La cantidad de movimiento total y la energía cinética no cambian. Compara las nuevas flechas de velocidad y de cantidad de movimiento de cada carrito.");
  await page.getByLabel("Cantidad de movimiento p").check();
  await expect(track.locator("#vectors text")).toHaveText(["vA = 0", "pA = 0", "vB 0.80", "pB 0.40"]);
  await noEnglish(page);
  // Inelastic heavy-light preset: the carts join.
  await page.getByLabel("Prueba una configuración").selectOption("heavy");
  await page.getByLabel("Tipo de parachoques").selectOption("inelastic");
  await expect(page.locator("#badge")).toHaveText("ALMOHADILLAS DE VELCRO");
  await expect(page.locator("#mode-note")).toHaveText("Los carritos se quedan unidos. Se conserva la cantidad de movimiento; la energía cinética puede disminuir.");
  for (let j = 0; j < 90; j++) await step.click();
  await expect(page.locator("#phase")).toHaveText("DESPUÉS DE LA COLISIÓN / UNIDOS");
  await expect(page.locator("#observation")).toHaveText("Las almohadillas de velcro unieron los carritos. Ahora los dos tienen la misma velocidad. La cantidad de movimiento total no cambia; parte de la energía cinética se convierte en energía interna.");
  await expect(page.locator("#v0")).toHaveText("0.64 m/s");
  await expect(page.locator("#energy")).toHaveText("0.26 J");
  await noEnglish(page);
  // The run pauses before the end stop.
  for (let k = 0; k < 200 && await step.isEnabled(); k++) await step.click();
  await expect(page.locator("#phase")).toHaveText("EN PAUSA ANTES DEL TOPE");
  await expect(page.getByRole("button", {name:"Corrida completa", exact:true})).toBeDisabled();
  await expect(page.locator("#observation")).toHaveText("La corrida se pausó antes de un tope. Un impacto contra el tope ejercería un impulso externo sobre el sistema de dos carritos. Reinicia para probar otra colisión.");
  await noEnglish(page);
  // Reset, launch in real time and pause.
  await page.getByRole("button", {name:"↺ Reiniciar", exact:true}).click();
  await expect(page.locator("#phase")).toHaveText("LISTO PARA LANZAR");
  await page.getByRole("button", {name:"▶ Lanzar", exact:true}).click();
  await page.clock.runFor(500);
  await expect(page.locator("#phase")).toHaveText("CARRITOS EN MOVIMIENTO");
  await noEnglish(page);
  await page.getByRole("button", {name:"Ⅱ Pausar", exact:true}).click();
  await expect(page.locator("#phase")).toHaveText("EN PAUSA");
  await page.locator(".model-note summary").click();
  await expect(page.locator(".model-note")).toContainText("La física detrás de la simulación");
  await expect(page.locator(".model-note")).toContainText("v′A = [(mA − mB)vA + 2mBvB] / (mA + mB)");
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("hookes-law-lab opens in Mexican Spanish and translates the spring, motion, graphs, forces and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
  await page.clock.install();
  await page.goto("/hookes-law-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Ley de Hooke y movimiento armónico | ZornScience");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Ley de Hooke y movimiento armónico");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#total")).toHaveText("200 g de masa suspendida en total");
  await expect(page.locator("#state")).toHaveText("EN EQUILIBRIO");
  await expect(page.locator("#pause")).toHaveText("▶ Reanudar");
  await expect(page.locator("#plot-title")).toHaveText("Fuerza contra elongación");
  await expect(page.locator("#period-read")).toHaveText("Esta carga: 1.962 N con una elongación de 0.0981 m.");
  await expect(page.locator("#prompt")).toHaveText("Usa el mismo resorte. Agrega 50 g a la vez. ¿Qué le pasa a la elongación cuando el peso total se duplica?");
  await expect(page.locator("#status")).toHaveText("En equilibrio. Agrega masa para estirar el resorte, o jala y suelta para que empiece a oscilar.");
  await expect(page.getByRole("img", {name:/^Fuerza en equilibrio contra elongación Una línea recta que pasa por el origen representa la ley de Hooke\./})).toBeVisible();
  await expect(page.locator("#grid text").filter({hasText:"Fuerza (N)"})).toHaveCount(1);
  await expect(page.locator("#grid text").filter({hasText:"Elongación (m)"})).toHaveCount(1);
  await expect(page.locator("#weights text")).toHaveText("200 g en total");
  await expect(page.getByRole("slider", {name:"Desplazamiento de la masa, en centímetros desde el equilibrio"})).toHaveAttribute("aria-valuetext", "0.0 centímetros desde el equilibrio, positivo hacia abajo");
  await noEnglish(page);
  // Instructions: the steps with a bold button name are full Spanish sentences.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Exploración de un resorte en movimiento");
  await expect(dialog.locator("li").nth(1)).toHaveText(/^Usa Llevar al equilibrio para detener el movimiento\. La gráfica de fuerza contra elongación/);
  await expect(dialog.locator("li").nth(1).locator("strong")).toHaveText("Llevar al equilibrio");
  await expect(dialog.locator("li").nth(2)).toHaveText("Elige un desplazamiento y luego presiona Jalar y soltar, o arrastra el portapesas y suéltalo. Las flechas del teclado sobre el portapesas también ajustan su desplazamiento; Enter lo suelta.");
  await expect(dialog.locator("li").nth(2).locator("strong")).toHaveText("Jalar y soltar");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Share: the link keeps Spanish.
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/hookes-law-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=Ley de Hooke y movimiento armónico | ZornScience");
  expect(email).toContain("Explora la elongación de un resorte y el movimiento armónico simple en una mesa de laboratorio virtual.");
  expect(email).toContain("https://activities.zornscience.org/hookes-law-lab/?lang=es");
  await expect(page.locator("#zsa-th-share-panel")).toContainText("Comparte el laboratorio desde cero. Cada enlace abre una mesa nueva.");
  await page.getByRole("button", {name:"Copiar enlace", exact:true}).click();
  await expect(page.locator("#zsa-th-share-status")).toHaveText(/^Enlace (copiado|seleccionado)\./);
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Masses, springs, the spring constant and forces.
  await page.getByRole("button", {name:"+ 50 g", exact:true}).click();
  await page.getByLabel("Resorte de extensión").selectOption("10");
  await expect(page.locator("#status")).toHaveText("Configuración nueva en equilibrio. Jala y suelta para comparar su movimiento.");
  await page.getByLabel("Mostrar la constante del resorte").check();
  await expect(page.locator("#constant")).toHaveText("k = 2.453 N / 0.2453 m = 10 N/m. T ideal = 0.993 s (sin amortiguamiento).");
  await page.getByLabel("Mostrar fuerzas").check();
  await expect(page.locator("#force-description")).toHaveText("Peso: 2.453 N hacia abajo. Fuerza del resorte: 2.453 N hacia arriba. Fuerza neta: 0.000 N (equilibrada).");
  await expect(page.locator("#force-arrows text")).toHaveText(["mg", "Resorte"]);
  await noEnglish(page);
  // Motion: release, measure the period, pause, step, slow motion.
  await page.getByLabel("Resorte de extensión").selectOption("20");
  await page.getByLabel("Pesas ranuradas").fill("150");
  await page.getByRole("button", {name:"Jalar y soltar", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Se soltó la masa. Compara los picos en la gráfica o pausa para observar el resorte.");
  await expect(page.locator("#state")).toHaveText("OSCILANDO");
  await expect(page.locator("#pause")).toHaveText("Ⅱ Pausar");
  await expect(page.locator("#plot-title")).toHaveText("Posición contra tiempo");
  await expect(page.locator("#plot-scale")).toHaveText("Unos cuatro ciclos");
  await expect(page.getByRole("img", {name:"Desplazamiento desde el equilibrio contra tiempo El desplazamiento positivo es hacia abajo. Los corchetes marcan el tiempo entre los picos medidos."})).toBeVisible();
  await expect(page.locator("#grid text").filter({hasText:"Desplazamiento (cm), + hacia abajo"})).toHaveCount(1);
  await expect(page.locator("#grid text").filter({hasText:"Tiempo (s)"})).toHaveCount(1);
  await page.clock.runFor(2500);
  await expect(page.locator("#period-read")).toHaveText("Periodo medido: 0.628 s (picos positivos sucesivos).");
  await expect(page.locator("#force-description")).toHaveText(/^Peso: 1\.962 N hacia abajo\. Fuerza del resorte: \d\.\d{3} N hacia (arriba|abajo)\. Fuerza neta: \d\.\d{3} N hacia (arriba|abajo)\.$/);
  await noEnglish(page);
  await page.getByRole("button", {name:"Ⅱ Pausar", exact:true}).click();
  await expect(page.locator("#state")).toHaveText("EN PAUSA");
  await page.getByRole("button", {name:"Avanzar 0.02 s", exact:true}).click();
  await page.getByLabel("Ritmo de la simulación").selectOption("0.25");
  await expect(page.getByLabel("Ritmo de la simulación").locator("option:checked")).toHaveText("¼× cámara lenta");
  await noEnglish(page);
  await page.getByLabel("Amortiguamiento", {exact:true}).selectOption("0.12");
  await page.getByRole("button", {name:"Jalar y soltar", exact:true}).click();
  await page.clock.runFor(500);
  await expect(page.locator("#force-description")).toHaveText(/\(incluye el amortiguamiento\)\.$/);
  await expect(page.locator("#period-read")).toHaveText("Espera dos picos positivos para medir un ciclo completo.");
  await page.getByRole("button", {name:"Llevar al equilibrio", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("En equilibrio: la fuerza del resorte es igual al peso. Usa k = mg / elongación (en metros).");
  await expect(page.locator("#period-read")).toHaveText("Jala y suelta para ver la onda y medir su periodo.");
  await page.getByRole("button", {name:"▶ Reanudar", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("La masa está en reposo. Usa Jalar y soltar para iniciar una oscilación.");
  await noEnglish(page);
  // A zero pull, then the keyboard on the hanger.
  await page.getByLabel("Desplazamiento al soltar").fill("0");
  await page.getByRole("button", {name:"Jalar y soltar", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Desplazamiento cero: la masa se queda en equilibrio. Elige un jalón distinto de cero para que empiece a oscilar.");
  await page.locator("#hanger").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#hanger")).toHaveAttribute("aria-valuetext", "0.5 centímetros desde el equilibrio, positivo hacia abajo");
  await noEnglish(page);
  // Graph buttons and every investigation.
  await page.getByRole("button", {name:"Fuerza y elongación", exact:true}).click();
  await expect(page.locator("#plot-note")).toHaveText("La línea muestra la relación ideal en equilibrio, F = kΔL. El punto marca esta carga en reposo, aunque la masa esté oscilando. Pendiente = fuerza / elongación en metros.");
  await page.getByRole("button", {name:"Posición y tiempo", exact:true}).click();
  await expect(page.locator("#plot-note")).toHaveText("El cero es la posición de equilibrio. El desplazamiento positivo es hacia abajo en el aparato y arriba del cero en esta gráfica. Pausar congela ambas vistas.");
  for (const [value, label] of [["mass", "Masa y periodo"], ["amplitude", "Amplitud y periodo"], ["damping", "Amortiguamiento y movimiento"]]) {
    await page.getByLabel("Investiga").selectOption(value);
    await expect(page.getByLabel("Investiga").locator("option:checked")).toHaveText(label);
    await page.getByText("Qué observar", {exact:true}).click();
    await noEnglish(page);
  }
  await expect(page.locator("#hint")).toHaveText("El amortiguamiento quita energía mecánica. Los picos se reducen hacia el equilibrio. Usa la opción sin amortiguamiento cuando pruebes la fórmula ideal del periodo.");
  await page.locator(".model-note summary").click();
  await expect(page.locator(".model-note")).toContainText("Los resortes reales tienen masa y un límite elástico");
  await page.getByRole("button", {name:"Reiniciar laboratorio", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Laboratorio desde cero. Agrega masa o jala y suelta para empezar.");
  await noEnglish(page);
  // Narrow screens: no sideways scrolling and a 44 px language toggle.
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const box = await page.getByRole("link", {name:"ES Español", exact:true}).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  expect(errors).toEqual([]);
});

test("inclined-plane opens in Mexican Spanish and translates the ramp, the forces, every state and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install();
  await page.goto("/inclined-plane/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Plano inclinado y fricción | ZornScience");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Plano inclinado y fricción");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await page.clock.runFor(200);
  await expect(page.locator("#state")).toHaveText("ESTÁTICO / EN REPOSO");
  await expect(page.locator("#explanation")).toHaveText("La fricción estática equilibra la gravedad cuesta abajo.");
  await expect(page.getByLabel("Superficie de contacto")).toHaveValue("wood");
  await expect(page.locator("#coefficients")).toHaveText("Madera sobre madera: μₛ = 0.45, μₖ = 0.30. Ángulo crítico: 24.2°. g = 9.81 m/s².");
  await expect(page.locator("#vectors")).toContainText("fₛ 1.68 N");
  await expect(page.locator("#vectors")).toContainText("mg sen θ");
  await expect(page.getByRole("img", {name:"Bloque de madera sobre una rampa de laboratorio ajustable"})).toBeVisible();
  await expect(page.locator(".readings")).toContainText("ACELERACIÓN");
  await expect(page.locator(".legend")).toHaveText(/● Fuerza normal\s*● Peso\s*● Fricción\s*┄ Componentes de la gravedad/);
  await noEnglish(page);
  // Instructions and the share panel, whose link and email keep Spanish.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Búsqueda del punto de deslizamiento");
  await expect(page.getByRole("dialog")).toContainText("Justo cuando empieza el deslizamiento, μₛ = tan θ.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/inclined-plane/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=Plano inclinado y fricción | ZornScience");
  expect(email).toContain("Explora la fricción con una rampa ajustable y flechas de fuerza en tiempo real.");
  expect(email).toContain("https://activities.zornscience.org/inclined-plane/?lang=es");
  await expect(page.locator("#zsa-th-share-panel")).toContainText("Comparte el laboratorio desde cero. Cada enlace abre una rampa nueva.");
  await page.getByRole("button", {name:"Copiar enlace", exact:true}).click();
  await expect(page.locator("#zsa-th-share-status")).toHaveText(/^(Enlace copiado\.|Enlace seleccionado\. Presiona Ctrl\+C, o Command\+C en una Mac, para copiarlo\.)$/);
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Raise the ramp past the critical angle: the block slides and kinetic friction takes over.
  await page.getByLabel("Ángulo de la rampa").fill("30");
  await page.clock.runFor(200);
  await expect(page.locator("#state")).toHaveText("CINÉTICO / EN DESLIZAMIENTO");
  await expect(page.locator("#explanation")).toHaveText("La gravedad supera la fricción cinética. El bloque acelera cuesta abajo.");
  await expect(page.locator("#accel")).toHaveText("2.36 m/s²");
  await expect(page.locator("#vectors")).toContainText("fₖ 1.27 N");
  await noEnglish(page);
  // Pause and resume.
  await page.getByRole("button", {name:"Pausar", exact:true}).click();
  await expect(page.getByRole("button", {name:"Reanudar", exact:true})).toHaveAttribute("aria-pressed", "true");
  await noEnglish(page);
  await page.getByRole("button", {name:"Reanudar", exact:true}).click();
  await expect(page.getByRole("button", {name:"Pausar", exact:true})).toHaveAttribute("aria-pressed", "false");
  // The end stop hides the arrows.
  await page.clock.runFor(5000);
  await expect(page.locator("#state")).toHaveText("TOPE FINAL");
  await expect(page.locator("#explanation")).toHaveText("Regresa el bloque a la parte de arriba para repetir.");
  await expect(page.locator("#distance")).toHaveText("1.20 m");
  await noEnglish(page);
  await page.getByRole("button", {name:"Regresar el bloque arriba", exact:true}).click();
  await page.getByLabel("Superficie de contacto").selectOption("felt");
  await page.clock.runFor(200);
  await expect(page.locator("#state")).toHaveText("ESTÁTICO / EN REPOSO");
  await expect(page.locator("#coefficients")).toHaveText("Fieltro sobre madera: μₛ = 0.65, μₖ = 0.48. Ángulo crítico: 33.0°. g = 9.81 m/s².");
  await page.getByLabel("Superficie de contacto").selectOption("plastic");
  await expect(page.locator("#coefficients")).toHaveText("Plástico liso sobre madera: μₛ = 0.25, μₖ = 0.16. Ángulo crítico: 14.0°. g = 9.81 m/s².");
  await page.getByLabel("Descomponer la gravedad").uncheck();
  await page.getByLabel("Cámara lenta (¼ del tiempo real)").check();
  await page.getByLabel("Mostrar flechas de fuerza").uncheck();
  await page.locator(".model-note summary").click();
  await expect(page.locator(".model-note")).toContainText("El bloque se detiene en un tope final acolchado");
  await expect(page.locator(".zsa-footer")).toContainText("Fricción seca ideal · No se guardan datos");
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("pendulum-lab opens in Mexican Spanish and translates comparisons, the swing, energy, instructions and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install();
  await page.goto("/pendulum-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("El péndulo simple | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#world-badge")).toHaveText("LABORATORIO EN LA TIERRA");
  await expect(page.locator("#state")).toHaveText("LISTO PARA SOLTAR");
  await expect(page.locator("#release")).toHaveText("▶ Soltar la esfera");
  await expect(page.locator("#cycles")).toHaveText("0 oscilaciones completas");
  await expect(page.locator("#total")).toHaveText("Total 0.067 J");
  await expect(page.locator("#status")).toHaveText("Listo para soltar. Al cambiar los ajustes, el movimiento se reinicia.");
  await expect(page.getByRole("img", {name:/^Péndulo de laboratorio/})).toBeVisible();
  await expect(page.getByLabel("Masa de la esfera")).toHaveAttribute("aria-valuetext", "200 g");
  await noEnglish(page);
  // Instructions and the share panel, whose link keeps Spanish.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Selecciona Soltar la esfera. Observa cómo la energía cambia entre energía potencial en los extremos y energía cinética en la parte más baja.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/pendulum-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=El péndulo simple | ZornScience");
  expect(email).toContain("Explora el movimiento y la energía de un péndulo en la Tierra, la Luna y Júpiter.");
  expect(email).toContain("https://activities.zornscience.org/pendulum-lab/?lang=es");
  await noEnglish(page);
  await page.getByRole("button", {name:"Cerrar opciones para compartir", exact:true}).click();
  // A comparison: prediction first, then the result once the bobs move.
  await page.getByRole("button", {name:"Duplicar la masa", exact:true}).click();
  await expect(page.locator("#challenge")).toHaveText("Contorno discontinuo: montaje original en la Tierra (0.60 m, 100 g, 15°). Esfera de latón: tu montaje modificado. Los dos empiezan al mismo tiempo.");
  await expect(page.locator("#comparison-result")).toHaveText("Solo cambia la masa: 100 g → 200 g. La longitud, la gravedad y el ángulo son iguales. Predice: ¿la esfera más pesada oscilará más rápido?");
  await expect(page.locator("#energy-scale")).toHaveText(/^Misma escala para los dos montajes\. Total de la referencia discontinua: 0\.020 J\. Total de la esfera de latón: 0\.040 J\.$/);
  await noEnglish(page);
  await page.getByRole("button", {name:"Avanzar +0.05 s", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Se avanzaron 0.05 segundos de tiempo de simulación.");
  await expect(page.locator("#comparison-result")).toHaveText("Mismo periodo, el doble de energía. La referencia discontinua y la esfera de latón se mueven juntas: la masa adicional aumenta tanto la inercia como la fuerza de gravedad.");
  await expect(page.locator("#state")).toHaveText("EN PAUSA");
  await expect(page.locator("#release")).toHaveText("▶ Reanudar");
  await expect(page.locator("#cycle-phase")).toHaveText("Ida: hacia el lado opuesto");
  await expect(page.locator("#energy-cue")).toHaveText("Bajando: la energía potencial se transfiere a energía cinética. La esfera se acelera.");
  for (let i = 0; i < 31; i++) await page.locator("#step").click();
  await expect(page.locator("#cycles")).toHaveText("1 oscilación completa");
  await noEnglish(page);
  await page.getByRole("button", {name:"Duplicar la longitud", exact:true}).click();
  await expect(page.locator("#comparison-result")).toHaveText("Solo cambia la longitud: 0.60 m → 1.20 m. La masa, la gravedad y el ángulo son iguales. Predice: ¿duplicar la longitud duplicará el periodo?");
  await page.locator("#step").click();
  await expect(page.locator("#comparison-result")).toHaveText("El doble de longitud da √2 ≈ 1.41 veces el periodo. El péndulo de latón más largo tarda más en regresar.");
  await page.getByRole("button", {name:"Ir a la Luna", exact:true}).click();
  await expect(page.locator("#world-badge")).toHaveText("LABORATORIO EN LA LUNA");
  await expect(page.locator("#comparison-result")).toHaveText("Solo cambia la gravedad: Tierra → Luna. La masa, la longitud y el ángulo son iguales. Predice: ¿qué péndulo regresará primero?");
  await page.locator("#step").click();
  await expect(page.locator("#comparison-result")).toHaveText("La esfera de latón en la Luna tiene un periodo de aproximadamente 2.46 veces el de la Tierra. Una gravedad más débil produce un efecto restaurador más débil.");
  await noEnglish(page);
  // Free exploration, release, pause and reset.
  await page.getByRole("button", {name:"Exploración libre", exact:true}).click();
  await expect(page.locator("#challenge")).toHaveText("Exploración libre: cambia una variable a la vez. Predice, suelta y luego compara.");
  await expect(page.locator("#energy-scale")).toHaveText("Las dos barras usan la misma escala en joules. La energía mecánica total se mantiene constante.");
  await page.locator("#release").click();
  await expect(page.locator("#status")).toHaveText("La esfera se soltó. Observa un viaje completo de ida y vuelta.");
  await expect(page.locator("#release")).toHaveText("Ⅱ Pausar");
  await page.clock.runFor(400);
  await expect(page.locator("#state")).toHaveText("OSCILANDO");
  await expect(page.locator("#energy-cue")).toHaveText(/^(Bajando|Subiendo|En la parte más baja|En un punto de retorno):/);
  await noEnglish(page);
  await page.locator("#release").click();
  await expect(page.locator("#status")).toHaveText("Movimiento en pausa. Avanza paso a paso para examinar la oscilación.");
  await page.getByRole("button", {name:"↺ Reiniciar posición", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("La esfera volvió a la posición inicial. Lista para repetir.");
  await expect(page.locator("#cycle-phase")).toHaveText("Suelta la esfera para empezar");
  // Other worlds, zero gravity and a zero release angle.
  await page.locator("#world").selectOption("24.79");
  await expect(page.locator("#world-badge")).toHaveText("LABORATORIO EN JÚPITER");
  await page.locator("#world").selectOption("0");
  await expect(page.locator("#world-badge")).toHaveText("LABORATORIO SIN GRAVEDAD");
  await expect(page.locator("#period")).toHaveText("Sin oscilación");
  await expect(page.locator("#insight")).toHaveText("Sin gravedad no hay fuerza restauradora. Una esfera que se suelta desde el reposo se queda donde está.");
  await expect(page.locator("#energy-cue")).toHaveText("Gravedad cero: no hay energía potencial gravitacional ni movimiento desde el reposo.");
  await page.locator("#release").click();
  await expect(page.locator("#status")).toHaveText("En gravedad cero no hay fuerza restauradora. La esfera se queda en reposo.");
  await noEnglish(page);
  await page.locator("#world").selectOption("9.81");
  await page.locator("#angle").fill("0");
  await expect(page.locator("#insight")).toHaveText("La esfera está en equilibrio. Elige un ángulo de liberación para iniciar una oscilación.");
  await expect(page.locator("#energy-cue")).toHaveText("En reposo en la parte más baja: las dos energías son cero.");
  await page.locator("#release").click();
  await expect(page.locator("#status")).toHaveText("Elige un ángulo mayor que 0° para que la esfera oscile.");
  await noEnglish(page);
  // The phone layout's settings toggle.
  await page.setViewportSize({width:390, height:844});
  await page.getByRole("button", {name:"Ajustar el aparato", exact:true}).click();
  await expect(page.locator("#settings-toggle")).toHaveText("Ocultar los ajustes del aparato");
  await noEnglish(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("projectile-lab opens in Mexican Spanish and translates the flight, vectors, graph, results, questions, CSV and printing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install({time: new Date("2026-10-18T12:00:00")});
  await page.clock.pauseAt(new Date("2026-10-18T12:00:01"));
  await page.goto("/projectile-lab/?lang=es&show=v,c,a,s&pausetop=1");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Laboratorio de vectores del movimiento de proyectiles | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Laboratorio de vectores del movimiento de proyectiles");
  await expect(page.locator("#zsa-pj-launch-parts")).toHaveText("En el lanzamiento: vx = 11.57 m/s, vy = 13.79 m/s.");
  await expect(page.getByRole("slider", {name:"Ángulo de lanzamiento, θ"})).toHaveAttribute("aria-valuetext", "50 grados sobre la horizontal");
  await expect(page.locator("#zsa-pj-vy-value")).toHaveText("13.79 m/s hacia arriba");
  await expect(page.locator("#zsa-pj-insight")).toHaveText(/^En el lanzamiento, vx = 11\.57 m\/s y vy = 13\.79 m\/s\. ¿Qué componente crees/);
  await expect(page.getByRole("checkbox", {name:"Componentes, vx y vy"})).toBeChecked();
  await expect(page.getByRole("img", {name:/^Cañón sobre una cornisa de 15 m, apuntando a 50° sobre la horizontal/})).toBeVisible();
  await expect(page.getByRole("img", {name:"Componentes de la velocidad contra tiempo, de 0 a 3.65 s. vx es una línea horizontal en 11.57 m/s. vy es una línea recta que baja de 13.79 m/s a −22.00 m/s, con pendiente de −9.80 m/s², y cruza el cero a los 1.41 s, en el punto más alto de la trayectoria."})).toBeVisible();
  await expect(page.locator("#zsa-pj-graph text.zsa-pj-gaxis")).toHaveText(["Tiempo (s)", "Velocidad (m/s)"]);
  await expect(page.locator("#zsa-pj-r-time")).toHaveText("?");
  await noEnglish(page);
  // Instructions and the share panel, whose link keeps Spanish.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Usa las instantáneas y la gráfica de componentes para explicar el movimiento.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/projectile-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("[data-zsa-share-email]").getAttribute("href"));
  expect(email).toContain("subject=Laboratorio de vectores del movimiento de proyectiles | ZornScience");
  expect(email).toContain("body=https://activities.zornscience.org/projectile-lab/?lang=es");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Launch, pause at the top, then land.
  await page.getByRole("button", {name:"Lanzar", exact:true}).click();
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-pj-live")).toHaveText("Lanzado a 18.0 m/s, a 50° sobre la horizontal, desde 15 m. vx = 11.57 m/s, vy = 13.79 m/s.");
  await page.clock.runFor(500);
  await expect(page.getByRole("button", {name:"Pausar", exact:true})).toBeVisible();
  await expect(page.locator("#zsa-pj-insight")).toHaveText(/^De subida: vy es positiva \(hacia arriba\) y disminuye 9\.8 m\/s cada segundo/);
  await noEnglish(page);
  await page.clock.runFor(1500);
  await expect(page.locator("#zsa-pj-live")).toHaveText("En pausa en el punto más alto. Punto más alto de la trayectoria a los 1.41 s, a 24.70 m de altura. vy es 0 m/s; vx sigue siendo 11.57 m/s; la aceleración sigue siendo de 9.80 m/s² hacia abajo.");
  await expect(page.getByRole("button", {name:"Reanudar", exact:true})).toBeVisible();
  await expect(page.getByRole("slider", {name:"Tiempo"})).toHaveAttribute("aria-valuetext", "1.41 segundos, punto más alto de la trayectoria");
  await expect(page.locator("#zsa-pj-insight")).toHaveText("En el punto más alto: vy es cero, pero vx sigue siendo 11.57 m/s, así que el proyectil sigue moviéndose de lado. La aceleración sigue siendo de 9.8 m/s² hacia abajo, incluso aquí.");
  await expect(page.locator("#zsa-pj-dir-value")).toHaveText("horizontalmente hacia la derecha");
  await expect(page.locator("#zsa-pj-scene-desc")).toHaveText(/en el punto más alto de su trayectoria, moviéndose a 11\.57 m\/s horizontalmente hacia la derecha\. Flechas: velocidad, vx 11\.57 m\/s y vy 0\.00 m\/s, aceleración de 9\.80 m\/s² hacia abajo\. Instantáneas cada 0\.5 s\.$/);
  await noEnglish(page);
  await page.getByRole("button", {name:"Reanudar", exact:true}).click();
  await page.clock.runFor(1000);
  await expect(page.locator("#zsa-pj-insight")).toHaveText(/^De bajada: vy es negativa \(hacia abajo\)/);
  await page.clock.runFor(3000);
  await expect(page.locator("#zsa-pj-live")).toHaveText("Llegó al suelo a los 3.65 s, a 42.26 m de distancia. vx = 11.57 m/s, igual que en el lanzamiento. vy = −22.00 m/s.");
  await expect(page.getByRole("button", {name:"Lanzar de nuevo", exact:true})).toBeVisible();
  await expect(page.locator("#zsa-pj-r-height")).toHaveText("24.70 m a los 1.41 s");
  await expect(page.locator("#zsa-pj-r-landing")).toHaveText("24.86 m/s, 62° bajo la horizontal");
  await expect(page.locator("#zsa-pj-results-note")).toHaveText("vx al llegar al suelo: 11.57 m/s, igual que en el lanzamiento. vy al llegar al suelo: −22.00 m/s.");
  await expect(page.locator("#zsa-pj-insight")).toHaveText(/^Llegó al suelo después de 3\.65 s\. vx se mantuvo en 11\.57 m\/s todo el tiempo\./);
  await expect(page.locator("#zsa-pj-scale-note")).toHaveText(/^Las flechas de velocidad están a escala entre sí: la más larga es la rapidez al llegar al suelo, 24\.9 m\/s\./);
  await noEnglish(page);
  // Questions: blank, then one right and one wrong answer.
  await page.getByRole("button", {name:"Revisar mis respuestas", exact:true}).click();
  const fb = page.locator("#zsa-pj-feedback");
  await expect(fb.locator("h3")).toHaveText("Tus respuestas");
  await expect(fb.locator("p")).toHaveText(Array.from({length:5}, (_, i) => (i + 1) + ". Todavía no hay respuesta."));
  await expect(page.getByRole("group", {name:"1. En el punto más alto de su trayectoria, la velocidad del proyectil es..."})).toBeVisible();
  await page.getByLabel("horizontal, igual a vx en el lanzamiento.").check();
  await page.getByLabel("cambia en una cantidad que depende del ángulo de lanzamiento.").check();
  await page.getByRole("button", {name:"Revisar mis respuestas", exact:true}).click();
  await expect(fb.locator("p").first()).toHaveText("1. ✓ Sí. En el punto más alto vy es cero, así que solo queda vx, que no ha cambiado desde el lanzamiento.");
  await expect(fb.locator("p").nth(3)).toHaveText(/^4\. Todavía no\. Prueba dos ángulos/);
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-pj-live")).toHaveText(/^Correctas: 1 de 5\. 1\. Sí\./);
  await noEnglish(page);
  // CSV header and its announcement.
  const download = page.waitForEvent("download");
  await page.getByRole("button", {name:"Descargar datos del vuelo (CSV)", exact:true}).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("zornscience-projectile-data.csv");
  expect(fs.readFileSync(await file.path(), "utf8").split("\n")[0]).toBe("Tiempo (s),x (m),y (m),vx (m/s),vy (m/s),Rapidez (m/s),ax (m/s^2),ay (m/s^2)");
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-pj-live")).toHaveText("Datos del vuelo descargados como zornscience-projectile-data.csv: tiempo, posición, componentes de la velocidad, rapidez y aceleración cada 0.05 s.");
  // The print line.
  await page.emulateMedia({media:"print"});
  await expect(page.locator("#zsa-pj-print-summary")).toHaveText("Situación de lanzamiento: Lanzamiento desde una cornisa. h₀ = 15 m, θ = 50°, v₀ = 18.0 m/s (vx = 11.57 m/s, vy = 13.79 m/s). Se muestra en t = 3.65 s. Tiempo en el aire 3.65 s, punto más alto 24.70 m, alcance 42.26 m.");
  await page.emulateMedia({media:"screen"});
  // A scenario, Reset, custom settings and a launch with no flight.
  await page.getByLabel("Empieza con una situación").selectOption("cliff");
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-pj-live")).toHaveText("Lanzamiento horizontal desde un acantilado. Disparado en horizontal desde un acantilado de 40 m. vy empieza en cero y solo crece.");
  await expect(page.locator("#zsa-pj-results-note")).toHaveText("Lanza para averiguarlo. Primero predice: ¿qué tan lejos llegará y con qué rapidez chocará con el suelo?");
  await expect(page.getByRole("img", {name:/con pendiente de −9\.80 m\/s²\.$/})).toBeVisible();
  await page.getByRole("button", {name:"Lanzar", exact:true}).click();
  await page.clock.runFor(1000);
  await page.getByRole("button", {name:"Reiniciar", exact:true}).click();
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-pj-live")).toHaveText("De vuelta al lanzamiento.");
  await noEnglish(page);
  for (const [id, value] of [["h0", "0"], ["angle", "0"]]) {
    await page.locator("#zsa-pj-" + id).evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event("input", {bubbles:true})); }, value);
  }
  await expect(page.getByLabel("Empieza con una situación")).toHaveValue("custom");
  await expect(page.locator("#zsa-pj-scenario option:checked")).toHaveText("Ajustes personalizados");
  await expect(page.locator("#zsa-pj-scenario-text")).toHaveText("Tu propio lanzamiento. Predice qué hará cada flecha antes de disparar.");
  await expect(page.locator("#zsa-pj-insight")).toHaveText("Lanzado a ras del suelo, el proyectil no pasa tiempo en el aire. Aumenta el ángulo o la altura de lanzamiento.");
  await expect(page.locator("#zsa-pj-results-note")).toHaveText("No hay vuelo: aumenta el ángulo o la altura de lanzamiento.");
  await expect(page.getByRole("img", {name:"Componentes de la velocidad contra tiempo: no hay vuelo que graficar."})).toBeAttached();
  await expect(page.locator("#zsa-pj-scene-desc")).toHaveText("Cañón en el suelo, apuntando a 0° sobre la horizontal, con una rapidez de lanzamiento de 12.0 m/s. El proyectil no puede despegar del suelo.");
  await expect(page.locator("#zsa-pj-dir-value")).toHaveText("horizontalmente hacia la derecha");
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("circuit-builder opens in Mexican Spanish and translates circuits, parts, the multimeter, readings, questions, CSV and printing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install({time: new Date("2026-10-18T12:00:00")});
  await page.clock.pauseAt(new Date("2026-10-18T12:00:01"));
  await page.goto("/circuit-builder/?lang=es");
  const live = page.locator("#zsa-cb-live");
  async function heard(text) { await page.clock.runFor(100); await expect(live).toHaveText(text); }
  const spot = (a, b) => page.getByRole("button", {name: new RegExp("^De " + a + " a " + b + ": ")});
  const tool = name => page.getByRole("group", {name: "Piezas"}).getByRole("button", {name: name, exact: true});
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Constructor de circuitos | ZornScience");
  await expect(page.getByRole("link", {name: "ES Español", exact: true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Constructor de circuitos");
  await expect(page.locator("#zsa-cb-preset-text")).toHaveText("Un foco conectado a una pila de 6 V: el brillo con el que se compara cada uno de los demás circuitos.");
  await expect(page.locator("#zsa-cb-insight")).toHaveText(/^Pila 1 empuja 0\.600 A por el circuito, con una resistencia total de 10\.0 Ω\. Los focos y las resistencias usan 3\.60 W, todos los 3\.60 W que entrega la pila\. Con luz: Foco 1, al 100%\.$/);
  await expect(page.locator("#zsa-cb-meter-caption")).toHaveText("Roja en D2, negra en E2: entre los extremos de Foco 1.");
  await expect(spot("D2", "E2")).toHaveAttribute("aria-label", /^De D2 a E2: Foco 1, foco de 10 Ω, 6\.00 V, 0\.600 A, brillo de 100%$/);
  await noEnglish(page);
  // Instructions and the share panel, whose link keeps Spanish.
  await page.getByRole("button", {name: "Instrucciones", exact: true}).click();
  await expect(page.getByRole("dialog")).toContainText("Compara circuitos en serie y en paralelo. Usa Imprimir laboratorio para guardar tus observaciones.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name: "Compartir actividad", exact: true}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/circuit-builder/?lang=es");
  const email = decodeURIComponent(await page.locator("[data-zsa-share-email]").getAttribute("href"));
  expect(email).toContain("subject=Constructor de circuitos | ZornScience");
  expect(email).toContain("https://activities.zornscience.org/circuit-builder/?lang=es");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Every starting circuit, with its description and what the circuit is doing.
  const presets = {one: "Un foco", series2: "Dos focos en serie", parallel2: "Dos focos en paralelo", series3: "Tres focos en serie",
    parallel3: "Tres focos en paralelo", sidebyside: "Serie y paralelo lado a lado", mixed: "Un foco y luego dos en paralelo",
    pswitch: "Paralelo con un interruptor", divider: "Las resistencias se reparten el voltaje", empty: "Tablero vacío"};
  for (const [id, label] of Object.entries(presets)) {
    await page.locator("#zsa-cb-preset").selectOption(id);
    await page.clock.runFor(100);
    await expect(live).toHaveText(new RegExp("^" + label + "\\. "));
    await noEnglish(page);
  }
  await expect(page.locator("#zsa-cb-insight")).toHaveText("El tablero está vacío. Arrastra a él una pila, cables y un foco, o empieza con uno de los circuitos.");
  await expect(page.locator("#zsa-cb-table-body")).toHaveText("Todavía no hay piezas, aparte de los cables.");
  // Building by keyboard: a battery from B2 to B3, then wires that join its ends, a short circuit.
  await tool("Pila").click();
  await heard("Elegiste Pila. Toca un lugar del tablero para colocar la pieza, o presiona Enter en un lugar.");
  await spot("B2", "B3").focus();
  await page.keyboard.press("Enter");
  await heard("Se colocó Pila 1 de B2 a B3. Coloca las dos puntas en el tablero.");
  await expect(page.locator("#zsa-cb-insight")).toHaveText("No hay corriente: no hay un circuito cerrado completo. La carga necesita un camino sin interrupciones desde el extremo + de la pila, a través de las piezas, de regreso a su extremo −.");
  await tool("Cable").click();
  for (const [a, b] of [["B2", "C2"], ["C2", "C3"], ["B3", "C3"]]) { await spot(a, b).focus(); await page.keyboard.press("Enter"); }
  await expect(page.locator("#zsa-cb-insight")).toHaveText(/^¡Cortocircuito! Pila 1 tiene sus extremos \+ y − unidos solo por cables/);
  await heard(/^Se colocó Cable 3 de B3 a C3\. Atención: cortocircuito\. /);
  await expect(page.locator("#zsa-cb-meter-caption")).toHaveText("Coloca las dos puntas en el tablero.");
  await expect(spot("B2", "B3")).toHaveAttribute("aria-label", "De B2 a B3: Pila 1, 6.0 V, extremo + en B3, cortocircuito, pieza seleccionada");
  await noEnglish(page);
  await page.getByRole("button", {name: "Deshacer", exact: true}).click();
  await heard(/^Se deshizo el último cambio\. /);
  await page.getByRole("button", {name: "Vaciar el tablero", exact: true}).click();
  await heard("Se vació el tablero. Deshacer lo recupera.");
  await noEnglish(page);
  // A switch: open by default, so no complete loop; close it from the selected part's settings.
  await page.locator("#zsa-cb-preset").selectOption("pswitch");
  await tool("Seleccionar y mover").click();
  await heard("Seleccionar y mover: toca una pieza para seleccionarla, o arrástrala.");
  await page.getByRole("button", {name: /^De F3 a F4: Interruptor 1/}).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-cb-part-title")).toHaveText("Interruptor 1, de F3 a F4");
  await expect(page.getByRole("button", {name: "Cerrar el interruptor", exact: true})).toBeVisible();
  await noEnglish(page);
  await page.getByRole("button", {name: "Cerrar el interruptor", exact: true}).click();
  await heard(/^Cerraste Interruptor 1\. /);
  await expect(page.getByRole("button", {name: "Abrir el interruptor", exact: true})).toBeVisible();
  await expect(spot("F3", "F4")).toHaveAttribute("aria-label", /^De F3 a F4: Interruptor 1, cerrado, 0\.600 A, pieza seleccionada$/);
  await noEnglish(page);
  // A battery's settings: voltage, flipping, and the current mode of the meter.
  await page.locator("#zsa-cb-preset").selectOption("one");
  await spot("B2", "B3").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-cb-part-reading")).toHaveText("Voltaje entre sus extremos: 6.00 V. Corriente: 0.600 A. Entrega 3.60 W. El extremo + está en B2.");
  await page.getByLabel("Voltaje de la pila", {exact: true}).selectOption("9");
  await heard(/^Ajustaste Pila 1 a 9\.0 V\. /);
  await page.getByRole("button", {name: "Voltear la pila", exact: true}).click();
  await heard(/^Volteaste Pila 1: el extremo \+ ahora está en B3\. /);
  await page.getByRole("button", {name: "Medir la corriente que pasa por la pieza", exact: true}).click();
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-cb-meter-caption")).toHaveText(/^A través de Pila 1, circulando de B\d a B\d\.$/);
  await expect(live).toHaveText(/^El multímetro marca 0\.900 A\. A través de Pila 1/);
  await page.getByLabel("Corriente a través de", {exact: true}).selectOption({label: "Foco 1, de D2 a E2"});
  await noEnglish(page);
  await page.getByLabel("Voltaje (V)", {exact: true}).check();
  await heard(/^Modo de voltaje\. El multímetro marca /);
  await page.getByRole("button", {name: "Intercambiar las puntas", exact: true}).click();
  await heard(/^Se intercambiaron las puntas\. /);
  await page.getByLabel("Punta roja (+)", {exact: true}).selectOption("");
  await heard("Se quitó la punta roja. Coloca las dos puntas en el tablero.");
  await page.getByRole("button", {name: "Tocar el tablero", exact: true}).first().click();
  await heard("Toca un punto del tablero para la punta roja.");
  await noEnglish(page);
  // Moving charge on the fake clock.
  await page.getByLabel("Mostrar el flujo de corriente", {exact: true}).check();
  await page.clock.runFor(500);
  await noEnglish(page);
  // Check your thinking: blank, wrong and right answers.
  await page.getByRole("button", {name: "Revisar mis respuestas", exact: true}).click();
  const fb = page.locator("#zsa-cb-feedback");
  await expect(fb.locator("h3")).toHaveText("Tus respuestas");
  await expect(fb.locator("p").first()).toHaveText("1. Todavía no hay respuesta.");
  await page.getByRole("group", {name: /^1\. Comparado con un foco solo/}).getByLabel("más brillante, porque hay dos focos.").check();
  await page.getByRole("group", {name: /^2\. Comparado con un foco solo/}).getByLabel("igual de brillante, porque cada foco recibe todo el voltaje de la pila.").check();
  await page.getByRole("button", {name: "Revisar mis respuestas", exact: true}).click();
  await expect(fb.locator("p").first()).toHaveText(/^1\. Todavía no\. Carga Un foco/);
  await expect(fb.locator("p").nth(1)).toHaveText(/^2\. ✓ Sí\. Cada rama conecta su foco/);
  await page.clock.runFor(100);
  await expect(live).toHaveText(/^Correctas: 1 de 6\. /);
  await noEnglish(page);
  // CSV header and the print summary.
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", {name: "Descargar lecturas (CSV)", exact: true}).click()]);
  expect(download.suggestedFilename()).toBe("zornscience-lecturas-del-circuito.csv");
  const csv = fs.readFileSync(await download.path(), "utf8").split("\n");
  expect(csv[0]).toBe("Pieza,Desde,Hasta,Ajuste,Voltaje (V),Corriente (A),Potencia (W),Brillo (%)");
  expect(csv[1]).toMatch(/^Pila 1,B2,B3,9\.0 V,/);
  expect(csv.join("\n")).toContain("Foco 1,E2,D2,foco de 10 Ω,9.0000,0.9000,");
  await heard("Lecturas descargadas como zornscience-lecturas-del-circuito.csv: cada pieza con su voltaje, corriente, potencia y brillo.");
  await expect(page.locator("#zsa-cb-print-summary")).toHaveText(/^Circuito: Tu propio circuito\. Pila 1 empuja 0\.900 A por el circuito, .* Multímetro: /);
  await noEnglish(page);
  // Narrow screens: no sideways scrolling and a 44 px language toggle.
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
    const box = await page.getByRole("link", {name: "ES Español", exact: true}).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  expect(errors).toEqual([]);
});

test("equipotential-lab opens in Mexican Spanish and translates the probe, readouts, charges, explorations and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
  await page.goto("/equipotential-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Líneas equipotenciales y mapeo de campos eléctricos | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#field-value")).toHaveText("Campo eléctrico: 179.8 V/m");
  await expect(page.locator("#probe-insight")).toHaveText("Un voltaje casi cero todavía puede tener un campo eléctrico distinto de cero.");
  await expect(page.locator("#probe")).toHaveAttribute("aria-label", "Punta del voltímetro, 0.00 volts. Usa las flechas para moverla.");
  await expect(page.getByRole("button", {name:"Carga positiva de 0.10 nanocoulombs en 20.0, 20.0 centímetros. Usa las flechas para moverla.", exact:true})).toBeVisible();
  await noEnglish(page);
  // Instructions: the opening sentence is one Spanish template around the bold section name.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("> p").first()).toHaveText("Empieza con una exploración opcional en Explora una pregunta o arma tu propio acomodo. Predice qué va a pasar antes de seleccionar Revelar y explicar.");
  await expect(dialog.locator("> p strong")).toHaveText("Explora una pregunta");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Share panel: the link keeps Spanish.
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/equipotential-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=Líneas equipotenciales y mapeo de campos eléctricos | ZornScience");
  expect(email).toContain("Explora el potencial eléctrico y los campos eléctricos con cargas que puedes mover y una punta virtual.");
  expect(email).toContain("https://activities.zornscience.org/equipotential-lab/?lang=es");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("#zsa-th-share-copy").click();
  await expect(page.locator("#zsa-th-share-status")).toHaveText("Enlace copiado.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // The probe by keyboard: next to a charge, then away from it.
  await page.locator("#preset").selectOption("single");
  await expect(page.locator("#status")).toHaveText("Cambió la configuración.");
  await page.locator("#probe").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#field-value")).toHaveText("Demasiado cerca de una carga puntual");
  await expect(page.locator("#probe-insight")).toHaveText("Demasiado cerca: aleja la punta para medir.");
  await expect(page.locator("#probe")).toHaveAttribute("aria-label", "Punta del voltímetro, demasiado cerca de una carga. Usa las flechas para moverla.");
  await noEnglish(page);
  for (let i = 0; i < 5; i++) await page.keyboard.press("Shift+ArrowRight");
  await expect(page.locator("#field-value")).toHaveText(/^Campo eléctrico: \d+\.\d V\/m$/);
  await expect(page.locator("#probe")).toHaveAttribute("aria-label", /^Punta del voltímetro, \d+\.\d\d volts\. Usa las flechas para moverla\.$/);
  // The probe by pointer: drag it and read the announcement.
  const probe = await page.locator("#probe").boundingBox();
  const board = await page.locator("#board").boundingBox();
  await page.mouse.move(probe.x + probe.width / 2, probe.y + probe.height / 2);
  await page.mouse.down();
  await page.mouse.move(board.x + board.width * 0.8, board.y + board.height * 0.3, {steps: 5});
  await page.mouse.up();
  await expect(page.locator("#status")).toHaveText(/^La punta marca -?\d+\.\d\d V\.$/);
  await noEnglish(page);
  // Charges: add, select, remove and the 12-charge limit.
  await page.getByRole("button", {name:"Negativa −0.10 nC, agregar carga", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Se agregó una carga negativa. Arrástrala para acomodar tu campo.");
  await expect(page.locator("#charge-value")).toHaveText("−0.10 nC");
  await page.getByRole("button", {name:"Quitar la seleccionada", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Se quitó la carga.");
  await page.locator("#preset").selectOption("empty");
  await expect(page.locator("#charge-value")).toHaveText("Ninguna");
  for (let i = 0; i < 12; i++) await page.getByRole("button", {name:"Positiva +0.10 nC, agregar carga", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("Se agregó una carga positiva. Arrástrala para acomodar tu campo.");
  await page.getByRole("button", {name:"Positiva +0.10 nC, agregar carga", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("La cuadrícula admite hasta 12 cargas. Quita una para agregar otra.");
  await noEnglish(page);
  for (const name of ["like", "quad", "dipole"]) {
    await page.locator("#preset").selectOption(name);
    await noEnglish(page);
  }
  // Every exploration, before and after Reveal & explain.
  const explorations = {
    distance:["Predice: ¿qué pasa con el voltaje y la intensidad del campo cuando te acercas a una carga positiva?", "Para una carga puntual, V varía como 1/r"],
    along:["Predice: ¿cambia el voltaje cuando te mueves alrededor de una carga a una distancia constante?", "Una línea equipotencial une puntos de igual voltaje."],
    dipole:["Predice: si el voltímetro marca cero entre cargas opuestas, ¿el campo eléctrico también tiene que ser cero?", "V = 0 no implica E = 0."],
    like:["Predice: ¿cuáles son el voltaje y el campo eléctrico a la mitad entre dos cargas positivas iguales?", "E = 0 no implica V = 0."]
  };
  for (const [value, [question, explanation]] of Object.entries(explorations)) {
    await page.locator("#investigation").selectOption(value);
    await expect(page.locator("#question")).toHaveText(question);
    await expect(page.locator("#status")).toHaveText("Primero predice, explora con la punta y luego revela la explicación.");
    await expect(page.locator("#probe-insight")).toHaveText("Compara las dos lecturas y luego revela la explicación.");
    await noEnglish(page);
    await page.getByRole("button", {name:"Revelar y explicar", exact:true}).click();
    await expect(page.locator("#explanation")).toContainText(explanation);
    await expect(page.locator("#status")).toHaveText("Mapa revelado. Sigue moviendo la punta para poner a prueba la explicación.");
    await noEnglish(page);
  }
  await expect(page.locator("#probe-insight")).toHaveText("Aquí el campo es cero, pero el potencial eléctrico no es cero.");
  await page.getByRole("button", {name:"Reiniciar laboratorio", exact:true}).click();
  await expect(page.locator("#status")).toHaveText("El laboratorio se reinició con un dipolo.");
  await page.locator(".model-note summary").click();
  await noEnglish(page);
  // Narrow screens: no sideways scrolling and a 44 px language toggle.
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
    const box = await page.getByRole("link", {name:"ES Español", exact:true}).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  expect(errors).toEqual([]);
});

test("faraday-lab opens in Mexican Spanish and translates the drop, the fixed ring, the canvas labels and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  // Record every word the canvas draws, so the apparatus labels are checked too.
  await page.addInitScript(() => {
    window.__canvasText = [];
    const fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (s, ...rest) { window.__canvasText.push(String(s)); return fill.call(this, s, ...rest); };
  });
  async function noEnglishAnywhere() {
    await noEnglish(page);
    const drawn = await page.evaluate(() => { const list = window.__canvasText; window.__canvasText = []; return list.join("\n"); });
    expect(drawn).not.toMatch(english);
  }
  await page.clock.install();
  await page.goto("/faraday-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Ley de Faraday · Caída del imán | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#state")).toHaveText("LISTO PARA SOLTAR");
  await expect(page.locator("#speed")).toHaveText("TIEMPO REAL");
  await expect(page.locator("#replay-time")).toHaveText("Lista");
  await expect(page.locator("#replay")).toHaveAttribute("aria-valuetext", "Primero suelta los imanes");
  await expect(page.locator("#observation")).toHaveText("Primero predice: ¿qué imán llegará primero? Los dos imanes tienen la misma masa y la misma altura inicial. Solo uno pasa por el tubo.");
  await expect(page.locator("#flip")).toHaveText("Invertir polos · N abajo");
  await noEnglishAnywhere();
  // Instructions: the steps with a bold label or button name are one full template each.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("h2")).toHaveText("Exploración de la caída del imán");
  await expect(dialog.locator("p").first()).toHaveText("Tu objetivo: explicar cómo un flujo magnético que cambia crea una corriente y por qué esa corriente frena a un imán que cae.");
  await expect(dialog.locator("li").nth(1)).toHaveText("Presiona Soltar los imanes. Un imán idéntico cae libremente junto al tubo para comparar.");
  await expect(dialog.locator("li").nth(2)).toHaveText(/^Elige Explicar para mostrar las corrientes parásitas/);
  await expect(dialog.locator("li").nth(3)).toHaveText(/^Arrastra Revisar la caída para pausar en cualquier instante/);
  await expect(dialog.locator("li strong")).toHaveText(["Soltar los imanes", "Explicar", "Revisar la caída"]);
  await noEnglishAnywhere();
  await page.keyboard.press("Escape");
  // Share panel: the link keeps Spanish.
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/faraday-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=Ley de Faraday · Caída del imán | ZornScience");
  expect(email).toContain("Deja caer un imán por un tubo de cobre y descubre la inducción electromagnética.");
  expect(email).toContain("https://activities.zornscience.org/faraday-lab/?lang=es");
  await page.getByRole("button", {name:"Copiar enlace", exact:true}).click();
  await expect(page.locator("#zsa-th-share-status")).toHaveText(/^Enlace (copiado\.|seleccionado\. Presiona Ctrl\+C, o Command\+C en una Mac, para copiarlo\.)$/);
  await noEnglishAnywhere();
  await page.keyboard.press("Escape");
  // Explain view, then a copper drop on the fake clock: falling, paused, resumed and caught.
  await page.getByRole("button", {name:"Explicar", exact:true}).click();
  await expect(page.locator("#flux-title")).toHaveText("En el anillo fijo de cobre");
  await expect(page.locator("#flux-description")).toHaveText("El imán se mantiene quieto. El flujo a través del anillo no cambia, así que no hay corriente inducida.");
  await page.getByRole("button", {name:"Soltar los imanes", exact:true}).click();
  await page.clock.runFor(600);
  await expect(page.locator("#state")).toHaveText("IMANES EN CAÍDA");
  await expect(page.locator("#replay")).toHaveAttribute("aria-valuetext", /^\d+\.\d\d segundos desde el inicio de la caída$/);
  await noEnglishAnywhere();
  await page.getByRole("button", {name:"Pausar", exact:true}).click();
  await expect(page.locator("#state")).toHaveText("EN PAUSA · TIEMPO SIMULADO DETENIDO");
  await expect(page.locator("#observation")).toHaveText(/^El tiempo está detenido para que lo examines\./);
  await expect(page.getByRole("img")).toHaveAttribute("aria-label", /^El tiempo está detenido para que lo examines\./);
  await noEnglishAnywhere();
  await page.getByRole("button", {name:"Reanudar", exact:true}).click();
  await page.locator("#slow").check();
  await expect(page.locator("#speed")).toHaveText("¼ DEL TIEMPO REAL");
  await page.locator("#slow").uncheck();
  for (let i = 0; i < 40 && (await page.locator("#state").textContent()) !== "AMBOS IMANES ATRAPADOS"; i++) await page.clock.runFor(500);
  await expect(page.locator("#state")).toHaveText("AMBOS IMANES ATRAPADOS");
  await expect(page.locator("#release")).toHaveText("Soltar de nuevo");
  await expect(page.locator("#observation")).toHaveText(/^El imán del tubo de cobre llegó después\./);
  await expect(page.locator("#flux-description")).toHaveText("El imán está en la charola. El flujo a través del anillo no cambia, así que no hay corriente inducida.");
  await noEnglishAnywhere();
  // Replay: increasing and decreasing flux with the matching current direction.
  await page.locator("#release").click();
  await page.locator("#replay").fill("450");
  await expect(page.locator("#flux-description")).toHaveText("El imán se acerca al anillo: el flujo aumenta. El campo inducido apunta hacia arriba; la corriente convencional va en sentido contrario al de las manecillas del reloj, vista desde arriba.");
  await expect(page.locator("#replay-time")).toHaveText(/^\d+\.\d\d s \/ \d+\.\d\d s$/);
  await noEnglishAnywhere();
  await page.locator("#replay").fill("750");
  await expect(page.locator("#flux-description")).toHaveText("El imán se aleja del anillo: el flujo disminuye. El campo inducido apunta hacia abajo; la corriente convencional va en el sentido de las manecillas del reloj, vista desde arriba.");
  await noEnglishAnywhere();
  // Reverse the poles, then plastic and the slotted tube.
  await page.getByRole("button", {name:"Invertir los polos", exact:true}).click();
  await expect(page.locator("#flip")).toHaveText("Invertir polos · S abajo");
  await expect(page.locator("#challenge")).toHaveText(/^Predice: ¿invertir los polos invertirá la fuerza de frenado\?/);
  await page.locator("#release").click();
  await page.locator("#replay").fill("450");
  await expect(page.locator("#flux-description")).toContainText("en el sentido de las manecillas del reloj");
  await noEnglishAnywhere();
  await page.locator("#material").selectOption("plastic");
  await expect(page.locator("#material-note")).toHaveText("Un aislante no puede conducir corrientes parásitas.");
  await expect(page.locator("#flux-title")).toHaveText("En el anillo fijo de plástico");
  await page.locator("#release").click();
  await page.locator("#replay").fill("500");
  await expect(page.locator("#flux-description")).toHaveText("El flujo cambia cuando pasa el imán, pero el plástico es aislante: el tubo no tiene corriente parásita ni campo inducido.");
  await expect(page.locator("#observation")).toHaveText("El plástico aislante no conduce corrientes parásitas. Los dos imanes aceleran juntos por la gravedad.");
  await page.getByRole("button", {name:"Reanudar", exact:true}).click();
  for (let i = 0; i < 20 && (await page.locator("#state").textContent()) !== "AMBOS IMANES ATRAPADOS"; i++) await page.clock.runFor(500);
  await expect(page.locator("#observation")).toHaveText(/^El plástico no puede mantener corrientes parásitas\./);
  await noEnglishAnywhere();
  await page.getByRole("button", {name:"Romper la espira de corriente", exact:true}).click();
  await expect(page.locator("#material-note")).toHaveText("Una ranura a lo largo del tubo interrumpe las espiras de corriente grandes.");
  await expect(page.locator("#challenge")).toHaveText(/^Predice: ¿romper la trayectoria circular cambiará la caída\?/);
  await page.locator("#release").click();
  await page.locator("#replay").fill("500");
  await expect(page.locator("#flux-description")).toHaveText(/^El flujo que cambia puede impulsar pequeñas corrientes locales/);
  await expect(page.locator("#observation")).toHaveText(/^La ranura interrumpe las trayectorias circulares grandes/);
  await noEnglishAnywhere();
  await page.getByRole("button", {name:"Observar", exact:true}).click();
  await expect(page.locator("#flux-panel")).toBeHidden();
  await page.locator(".model-note summary").click();
  await expect(page.locator(".model-note")).toContainText("Este modelo cualitativo integra la gravedad");
  await page.getByRole("button", {name:"Reiniciar", exact:true}).click();
  await expect(page.locator("#state")).toHaveText("LISTO PARA SOLTAR");
  await noEnglishAnywhere();
  // Narrow screens: no sideways scrolling.
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

// A stroke across a graph from (t0, fraction of height) to (t1, fraction), with the mouse.
async function sketch(page, el, from, to) {
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox(), sx = box.width / 320, sy = box.height / 236;
  const px = t => box.x + (54 + t / 10 * 254) * sx, py = f => box.y + (192 - f * 178) * sy;
  await page.mouse.move(px(from[0]), py(from[1]));
  await page.mouse.down();
  for (let i = 1; i <= 20; i++) await page.mouse.move(px(from[0] + (to[0] - from[0]) * i / 20), py(from[1] + (to[1] - from[1]) * i / 20));
  await page.mouse.up();
}

test("physics-graphing-lab opens in Mexican Spanish and translates scenarios, playback, graphs, predictions, the CSV and printing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
  await page.clock.install({time: new Date("2026-10-18T12:00:00")});
  await page.clock.pauseAt(new Date("2026-10-18T12:00:01"));
  await page.goto("/physics-graphing-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Laboratorio de gráficas de física | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Laboratorio de gráficas de física");
  await expect(page.locator("#zsa-pg-scenario-text")).toHaveText("El carrito se mueve a la derecha con velocidad constante.");
  await expect(page.getByRole("img", {name:"Carrito en 0.00 m, moviéndose a la derecha a 2.00 m/s, a los 0.00 s."})).toBeVisible();
  await expect(page.getByRole("img", {name:/^Gráfica de posición contra tiempo, de 0 a 10 segundos, en m de /})).toHaveAccessibleName(/Modelo: La posición es 0\.00 m a los 0 s, 10\.00 m a los 5 s y 20\.00 m a los 10 s\. Una línea recta\.$/);
  await expect(page.getByRole("img", {name:/^Gráfica de aceleración contra tiempo/})).toHaveAccessibleName(/Modelo: La aceleración es 0\.00 m\/s² todo el tiempo\.$/);
  await expect(page.locator("#zsa-pg-insight")).toHaveText("La gráfica de posición es una línea recta porque la velocidad es constante. La gráfica de velocidad es horizontal, y la aceleración es cero.");
  await expect(page.getByRole("button", {name:"Iniciar el movimiento", exact:true})).toBeVisible();
  await noEnglish(page);

  // Instructions and the share panel, whose link keeps Spanish.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Ajusta las condiciones del carrito y predice sus gráficas de posición, velocidad y aceleración.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/physics-graphing-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("[data-zsa-share-email]").getAttribute("href"));
  expect(email).toContain("subject=Laboratorio de gráficas de física | ZornScience");
  expect(email).toContain("https://activities.zornscience.org/physics-graphing-lab/?lang=es");
  await noEnglish(page);
  await page.keyboard.press("Escape");

  // Every scenario, with its text, readouts and graph descriptions.
  const scenarios = [
    ["cruise", "Avance constante a la derecha"], ["speed", "Cada vez más rápido a la derecha"], ["stop", "Frenado hasta detenerse"],
    ["turn", "Cambio de sentido"], ["left", "Cada vez más rápido a la izquierda"], ["rest", "En reposo"]
  ];
  const select = page.getByLabel("Empieza con una situación");
  for (const [id, label] of scenarios) {
    await select.selectOption(id);
    await expect(select.locator("option:checked")).toHaveText(label);
    await page.clock.runFor(100);
    await expect(page.locator("#zsa-pg-live")).toHaveText(new RegExp("^" + label + "\\. El carrito "));
    await noEnglish(page);
  }
  await select.selectOption("turn");
  await expect(page.locator("#zsa-pg-insight")).toHaveText("La gráfica de posición es curva porque la velocidad cambia. La gráfica de velocidad tiene una pendiente constante de −0.6 m/s². La rapidez del carrito aumenta cuando la velocidad y la aceleración tienen el mismo signo, y disminuye cuando sus signos son distintos. Cambia de sentido a los 5.00 s, cuando la velocidad es cero.");
  await expect(page.getByRole("img", {name:/^Gráfica de posición contra tiempo/})).toHaveAccessibleName(/La posición es 0\.00 m a los 0 s, 7\.50 m a los 5 s y 0\.00 m a los 10 s\. El carrito cambia de sentido en 7\.50 m, a los 5\.00 s\. Una curva\.$/);
  await expect(page.getByRole("img", {name:/^Gráfica de velocidad contra tiempo/})).toHaveAccessibleName(/La velocidad pasa por cero a los 5\.00 s\. Una línea recta con pendiente de −0\.6 m\/s²\.$/);

  // The time slider, then a run on the fake clock with Pause and Replay.
  const time = page.getByRole("slider", {name:"Tiempo"});
  await time.fill("7");
  await expect(time).toHaveAttribute("aria-valuetext", "7.0 segundos");
  await expect(page.getByRole("img", {name:/^Carrito en 6\.30 m, moviéndose a la izquierda a 1\.20 m\/s, a los 7\.00 s\.$/})).toBeVisible();
  await page.getByRole("button", {name:"Reiniciar", exact:true}).click();
  await page.getByRole("button", {name:"Iniciar el movimiento", exact:true}).click();
  await page.clock.runFor(1000);
  await expect(page.getByRole("button", {name:"Pausar", exact:true})).toBeVisible();
  await noEnglish(page);
  await page.getByRole("button", {name:"Pausar", exact:true}).click();
  await expect(page.getByRole("button", {name:"Iniciar el movimiento", exact:true})).toBeVisible();
  await page.getByRole("button", {name:"Iniciar el movimiento", exact:true}).click();
  await page.clock.runFor(12000);
  await page.clock.runFor(100);
  await expect(page.getByRole("button", {name:"Repetir", exact:true})).toBeVisible();
  await expect(page.locator("#zsa-pg-live")).toHaveText("La corrida terminó a los 10 s. Posición: 0.00 m. Velocidad: −3.00 m/s.");
  await noEnglish(page);

  // Custom settings from a slider.
  await page.getByRole("slider", {name:"Posición inicial, x₀"}).fill("-20");
  await expect(select.locator("option:checked")).toHaveText("Ajustes personalizados");
  await expect(page.locator("#zsa-pg-scenario-text")).toHaveText("Movimiento personalizado: usa tus ajustes para explicar las gráficas.");
  await noEnglish(page);

  // Predict and compare: the model is hidden, a sketch by mouse, values typed off the scale, reveal, clear.
  await select.selectOption("turn");
  await page.getByRole("button", {name:"Predecir y comparar", exact:true}).click();
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-pg-live")).toHaveText("Predecir y comparar. El modelo está oculto. Dibuja en cada gráfica o escribe valores y luego revela y compara.");
  await expect(page.getByRole("img", {name:/^Gráfica de posición contra tiempo/})).toHaveAccessibleName(/El modelo está oculto hasta que lo reveles\.$/);
  await expect(page.locator("#zsa-pg-insight")).toHaveText("Predice la forma y el signo de cada gráfica. Pon en marcha el carrito si quieres observar su movimiento antes de revelar el modelo.");
  await noEnglish(page);
  await sketch(page, page.getByRole("img", {name:/^Gráfica de posición contra tiempo/}), [0, 0.2], [10, 0.8]);
  await expect(page.getByRole("img", {name:/^Gráfica de posición contra tiempo/})).toHaveAccessibleName(/Tu predicción: \d+ puntos de 0\.0 a 10\.0 s\.$/);
  await page.getByText("Escribe valores de predicción con el teclado").click();
  await page.getByLabel("Velocidad predicha a los 0 s, en m/s").fill("3");
  await page.getByLabel("Velocidad predicha a los 10 s, en m/s").fill("500");
  await expect(page.locator(".zsa-pg-graph-v .zsa-pg-scale-note")).toHaveText("Fuera de la escala: 500 m/s a los 10 s. Se muestran en el borde.");
  await page.getByLabel("Aceleración predicha a los 4 s, en m/s²").fill("-0.6");
  await expect(page.getByRole("img", {name:/^Gráfica de aceleración contra tiempo/})).toHaveAccessibleName(/Tu predicción: 1 punto de 4\.0 a 4\.0 s\.$/);
  await noEnglish(page);
  await page.getByRole("button", {name:"Revelar y comparar", exact:true}).click();
  const fb = page.locator("#zsa-pg-feedback");
  await expect(fb.locator("h3")).toHaveText("Compara tu predicción con el modelo");
  await expect(fb.locator("p").nth(1)).toHaveText("Velocidad: Compara el valor inicial, el signo y la curvatura con el modelo.");
  await expect(fb.locator("p").nth(2)).toHaveText("Aceleración: agrega un dibujo en tu próximo intento. Compara el signo, la pendiente y la forma del modelo.");
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-pg-live")).toHaveText(/^Modelo revelado\. Posición: /);
  await noEnglish(page);

  // Printing: the summary and the reflection.
  await page.getByLabel("Explica con evidencia de las gráficas.").fill("Noto que la pendiente cambia de signo.");
  await page.emulateMedia({media:"print"});
  await expect(page.locator("#zsa-pg-print-summary")).toHaveText("Experimento: Cambio de sentido. x₀ = 0.0 m, v₀ = 3.0 m/s, a = −0.6 m/s². Predicción comparada con el modelo.");
  await expect(page.locator("#zsa-pg-print-reflection")).toHaveText("Noto que la pendiente cambia de signo.");
  await page.emulateMedia({media:"screen"});
  await page.getByRole("button", {name:"Borrar predicciones", exact:true}).click();
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-pg-live")).toHaveText("Se borraron las predicciones. El modelo está oculto.");
  await expect(page.locator("#zsa-pg-print-summary")).toHaveText("Experimento: Cambio de sentido. x₀ = 0.0 m, v₀ = 3.0 m/s, a = −0.6 m/s². Predicción (el modelo todavía no se revela).");
  await noEnglish(page);

  // The CSV header and its announcement.
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", {name:"Descargar datos del movimiento (CSV)", exact:true}).click()]);
  expect(download.suggestedFilename()).toBe("zornscience-motion-data.csv");
  const text = require("fs").readFileSync(await download.path(), "utf8");
  expect(text.split("\n")[0]).toBe("Tiempo (s),Posición (m),Velocidad (m/s),Aceleración (m/s^2)");
  expect(text.split("\n")[1]).toBe("0.0,0.0000,3.0000,-0.6000");
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-pg-live")).toHaveText("Datos del movimiento descargados como zornscience-motion-data.csv: tiempo, posición, velocidad y aceleración cada 0.1 s.");

  // Explore again, then narrow screens.
  await page.getByRole("button", {name:"Explorar", exact:true}).click();
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-pg-live")).toHaveText("Explorar. El modelo se muestra en cada gráfica.");
  await expect(page.locator("#zsa-pg-print-summary")).toHaveText(/Modo de exploración\.$/);
  await noEnglish(page);
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    await page.clock.runFor(100);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
    const box = await page.getByRole("link", {name:"ES Español", exact:true}).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  await noEnglish(page);
  expect(errors).toEqual([]);
});

test("snells-law-lab opens in Mexican Spanish and translates both blocks, materials, the critical angle, investigations and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/snells-law-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Ley de Snell y refracción | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#refraction")).toHaveText("28.1°");
  await expect(page.locator("#ray-direction")).toHaveText("Aire → Vidrio");
  await expect(page.locator("#index-key")).toHaveText("Primera superficie plana: n₁ = 1.000 (incidente), n₂ = 1.500 (otro lado)");
  await expect(page.locator("#scene-desc")).toHaveText("Bloque rectangular de vidrio en aire. Incidencia de 45.0 grados. Refracción de 28.1 grados.");
  await expect(page.locator("#laser")).toHaveAttribute("aria-valuetext", "45.0 grados desde la normal");
  await expect(page.locator("#explanation")).toHaveText("La luz se acerca a la normal al entrar al medio de mayor índice. En la cara de salida paralela, el rayo saliente es paralelo al rayo entrante.");
  await expect(page.locator("#laser-power")).toHaveText("Láser encendido");
  await expect(page.locator("#medium-label")).toHaveText("AIRE / n = 1.000");
  await noEnglish(page);
  // Instructions: the paragraph with five bold control names is one Spanish template.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Abre Prueba una investigación para ver indicaciones breves de exploración. Desactiva Mostrar mediciones para usar el transportador");
  await expect(page.getByRole("dialog")).toContainText("Usa Justo por debajo y Justo por encima para comparar el límite del ángulo crítico sin cambiar los materiales.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/snells-law-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=Ley de Snell y refracción | ZornScience");
  expect(email).toContain("Explora la refracción y la reflexión interna total con un láser y bloques ópticos.");
  expect(email).toContain("https://activities.zornscience.org/snells-law-lab/?lang=es");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Semicircular block: total internal reflection, the critical angle and the steps around it.
  await page.locator("#tir-mode").click();
  await expect(page.locator("#refraction")).toHaveText("No hay rayo transmitido");
  await expect(page.locator("#scene-state")).toHaveText("REFLEXIÓN INTERNA TOTAL");
  await expect(page.locator("#bench-title")).toHaveText("El banco de reflexión interna");
  await expect(page.locator("#geometry-label")).toHaveText("BLOQUE SEMICIRCULAR");
  await expect(page.locator("#explanation")).toHaveText("Más allá del ángulo crítico, toda la luz se refleja de vuelta hacia el medio incidente. Ningún haz cruza la superficie plana. La cara curva da una entrada radial sin desviación inicial.");
  await expect(page.locator("#equation-values")).toHaveText(/^La transmisión requeriría sen θ₂ = 1\.061 > 1\. No existe un ángulo refractado real: hay reflexión interna total\.$/);
  await expect(page.locator("#critical-note")).toHaveText("A 41.8°, el rayo transmitido corre a lo largo de la superficie.");
  await noEnglish(page);
  await page.getByRole("button", {name:"Ir al ángulo crítico", exact:true}).click();
  await expect(page.locator("#scene-state")).toHaveText("EN EL ÁNGULO CRÍTICO");
  await expect(page.locator("#explanation")).toContainText("En el ángulo crítico, el rayo transmitido roza la superficie.");
  await page.getByRole("button", {name:"Justo por debajo", exact:true}).click();
  await expect(page.locator("#explanation")).toContainText("Justo por debajo del ángulo crítico, todavía se transmite algo de luz.");
  await expect(page.locator("#equation-values")).toHaveText(/^1\.500 × sen\(41\.3°\) = 1\.000 × sen\(\d+\.\d°\)\. Ambos lados ≈ 0\.\d{4} \(con ángulos sin redondear\)\.$/);
  await page.getByRole("button", {name:"Justo por encima", exact:true}).click();
  await expect(page.locator("#scene-state")).toHaveText("REFLEXIÓN INTERNA TOTAL");
  await noEnglish(page);
  // Matching indices, a custom block, laser off and a direction with no critical angle.
  await page.locator("#surrounding").selectOption("glass");
  await expect(page.locator("#explanation")).toContainText("Índices iguales: la luz cruza la frontera sin desviarse.");
  await expect(page.locator("#critical-reading")).toHaveText("Ninguno");
  await expect(page.locator("#critical-note")).toHaveText("No hay ángulo crítico en esta dirección: n₁ ≤ n₂.");
  await page.locator("#block").selectOption("custom");
  await page.locator("#block-index").fill("2.5"); await page.locator("#block-index").press("Tab");
  await expect(page.locator("#ray-direction")).toHaveText("Material personalizado → Vidrio");
  await noEnglish(page);
  await page.getByRole("button", {name:"Láser encendido", exact:true}).click();
  await expect(page.locator("#refraction")).toHaveText("Láser apagado");
  await expect(page.locator("#scene-state")).toHaveText("LÁSER APAGADO");
  await expect(page.locator("#explanation")).toHaveText("El láser está apagado. Enciéndelo para seguir el rayo a través del aparato.");
  await noEnglish(page);
  // Reset, hidden measurements, zoom and snapping.
  await page.getByRole("button", {name:"Reiniciar banco ↺", exact:true}).click();
  await page.getByLabel("Mostrar mediciones").uncheck();
  await expect(page.locator("#refraction")).toHaveText("Mide θ₂");
  await expect(page.locator("#critical-reading")).toHaveText("Ninguno");
  await expect(page.locator("#scene-desc")).toHaveText("Bloque rectangular de vidrio en aire. Incidencia de 45.0 grados. Usa el transportador para medir la refracción desde la normal.");
  await expect(page.locator("#equation-values")).toHaveText("Muestra las mediciones después de usar el transportador para ver la sustitución numérica.");
  await expect(page.locator("#measurement-note")).toBeVisible();
  await page.getByRole("button", {name:"Acercar a la entrada", exact:true}).click();
  await expect(page.locator("#zoom")).toHaveText("Banco completo");
  await expect(page.locator("#protractor-state")).toHaveText("TRANSPORTADOR ALINEADO · CERO SOBRE LA NORMAL");
  await noEnglish(page);
  await page.getByRole("button", {name:"Banco completo", exact:true}).click();
  // Normal incidence: light changes speed but not direction.
  await page.locator("#laser").focus(); await page.keyboard.press("Home");
  await expect(page.locator("#explanation")).toHaveText("A lo largo de la normal, la luz cambia de rapidez pero no de dirección. En la cara de salida paralela, el rayo saliente es paralelo al rayo entrante.");
  await expect(page.locator("#laser")).toHaveAttribute("aria-valuetext", "0.0 grados desde la normal");
  await noEnglish(page);
  // The three investigations.
  await page.locator(".investigation summary").click();
  await page.getByRole("button", {name:"1. Mide la desviación", exact:true}).click();
  await expect(page.locator("#investigation-prompt")).toHaveText(/^Mide: ¿qué ángulo es menor, θ₁ o θ₂\?/);
  await noEnglish(page);
  await page.getByRole("button", {name:"2. Compara materiales", exact:true}).click();
  await expect(page.locator("#investigation-prompt")).toHaveText(/^Predice: con el mismo ángulo de incidencia/);
  await page.locator("#block").selectOption("diamond");
  await expect(page.locator("#medium-label")).toHaveText("AIRE / n = 1.000");
  await noEnglish(page);
  await page.getByRole("button", {name:"3. Encuentra el umbral", exact:true}).click();
  await expect(page.locator("#ray-direction")).toHaveText("Vidrio → Aire");
  await expect(page.locator("#critical-reading")).toHaveText("Encuentra θc");
  await expect(page.locator("#critical-note")).toHaveText("Aumenta el ángulo poco a poco. ¿Puedes encontrar cuándo deja de transmitirse la luz?");
  await noEnglish(page);
  // The model note.
  await page.locator(".model-note summary").click();
  await expect(page.locator(".model-note")).toContainText("La reflexión interna total ocurre solo cuando n₁ > n₂");
  await noEnglish(page);
  // Narrow screens.
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test("standing-waves-lab opens in Mexican Spanish and translates the apparatus, harmonics, strobe, measurements, investigations and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.install();
  await page.goto("/standing-waves-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Ondas estacionarias en una cuerda | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#badge")).toHaveText("OSCILADOR APAGADO");
  await expect(page.locator("#state")).toHaveText("LISTO PARA HACER VIBRAR LA CUERDA");
  await expect(page.locator("#power")).toHaveText("▶ Encender el oscilador");
  await expect(page.locator("#strobe")).toHaveText("Bloqueo estroboscópico: apagado");
  await expect(page.locator("#tension")).toHaveText("TENSIÓN 1.96 N");
  await expect(page.locator("#view-label")).toHaveText("CÁMARA LENTA · 1/40 DEL TIEMPO REAL");
  await expect(page.locator("#tuning-label")).toHaveText("Oscilador apagado");
  await expect(page.locator("#insight")).toHaveText("Enciende el oscilador y luego sintoniza la frecuencia para que la cuerda entre en resonancia.");
  await expect(page.locator("#scene-desc")).toHaveText("Frecuencia del generador: 26.1 hertz; tensión: 1.96 newtons; longitud de vibración: 1.20 metros. Oscilador apagado.");
  await expect(page.locator("[data-cursor=a]")).toHaveAttribute("aria-label", "Cursor A de la regla");
  await expect(page.locator("[data-cursor=b]")).toHaveAttribute("aria-valuetext", "0.400 metros");
  await noEnglish(page);
  // Instructions: the two steps with bold text are each one full Spanish template.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Búsqueda de los armónicos");
  await expect(dialog.locator("li").nth(3)).toHaveText(/^Activa el Bloqueo estroboscópico para ver la cuerda en el mismo punto de cada ciclo\./);
  await expect(dialog.locator("li").nth(3).locator("strong")).toHaveText("Bloqueo estroboscópico");
  await expect(dialog.locator("li").nth(5)).toHaveText(/Los nodos adyacentes están a media longitud de onda uno del otro: λ = 2Δx\.$/);
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Share panel: the link keeps Spanish.
  await page.getByRole("button", {name:"Compartir actividad", exact:true}).click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/standing-waves-lab/?lang=es");
  const email = decodeURIComponent(await page.locator("#zsa-th-share-email").getAttribute("href"));
  expect(email).toContain("subject=Ondas estacionarias en una cuerda | ZornScience");
  expect(email).toContain("Produce armónicos y mide la separación entre nodos con una luz estroboscópica sincronizada.");
  expect(email).toContain("https://activities.zornscience.org/standing-waves-lab/?lang=es");
  await expect(page.locator("#zsa-th-share-panel")).toContainText("Comparte esta simulación. Cada enlace abre el aparato desde cero.");
  await noEnglish(page);
  await page.keyboard.press("Escape");
  // Start the oscillator: the starting frequency is harmonic 2.
  await page.locator("#power").click();
  await expect(page.locator("#power")).toHaveText("■ Apagar el oscilador");
  await expect(page.locator("#badge")).toHaveText("CÁMARA LENTA");
  await expect(page.locator("#state")).toHaveText("ARMÓNICO 2 · 2 SEGMENTOS");
  await expect(page.locator("#resonance")).toHaveText("Sintonizada");
  await page.clock.runFor(500);
  await noEnglish(page);
  // Harmonic 3 with labeled nodes: counts follow labels, so one template fits every harmonic.
  await page.locator("[data-harmonic='3']").click();
  await page.locator("#nodes").check();
  await expect(page.locator("#state")).toHaveText("ARMÓNICO 3 · 3 SEGMENTOS");
  await expect(page.locator("#resonance")).toHaveText("Sintonizada");
  await expect(page.locator("#tuning-label")).toHaveText("Resonancia · armónico 3");
  await expect(page.locator("#tuning-hint")).toHaveText("Resonancia más cercana: 39.15 Hz · razón de frecuencias f/f₁ ≈ 3");
  await expect(page.locator("#insight")).toHaveText("Armónico 3. Nodos: 4. Antinodos: 3. Los nodos adyacentes están a 0.400 m uno del otro; la longitud de onda es 0.800 m.");
  await expect(page.locator("#scene-desc")).toHaveText("Frecuencia del generador: 39.1 hertz; tensión: 1.96 newtons; longitud de vibración: 1.20 metros. Armónico 3. Nodos inmóviles: 4. Antinodos: 3.");
  await noEnglish(page);
  // Strobe lock with a tracked string point.
  await page.locator("#strobe").click();
  await page.locator("#track").check();
  await expect(page.locator("#strobe")).toHaveText("Bloqueo estroboscópico: encendido");
  await expect(page.locator("#badge")).toHaveText("LUZ ESTROBOSCÓPICA SINCRONIZADA");
  await expect(page.locator("#view-label")).toHaveText("LUZ ESTROBOSCÓPICA · FASE SINCRONIZADA");
  await expect(page.locator("#view-note")).toHaveText("El bloqueo estroboscópico toma la misma fase en cada ciclo; la cuerda real sigue vibrando. Cambia la fase para examinar otra posición. El punto verde es un pedazo de la cuerda: su posición horizontal no cambia.");
  await noEnglish(page);
  // Cursors on adjacent nodes, then off them.
  await page.locator("#snap-nodes").click();
  await expect(page.locator("#measurement-feedback")).toHaveText("Nodos vecinos: Δx = 0.400 m = λ/2. La longitud de onda que mediste es λ = 2Δx = 0.800 m.");
  await noEnglish(page);
  await page.locator("#cursor-b").fill("0.3");
  await expect(page.locator("#measurement-feedback")).toHaveText("Δx es la distancia entre tus cursores. Colócalos en nodos vecinos antes de usar λ = 2Δx.");
  await expect(page.locator("[data-cursor=b]")).toHaveAttribute("aria-valuetext", "0.300 metros");
  // Detune, then zero drive.
  await page.locator("#strobe").click();
  await page.locator("#frequency").fill("40");
  await expect(page.locator("#tuning-hint")).toHaveText("Resonancia más cercana: 39.15 Hz · baja 0.85 Hz");
  await expect(page.locator("#state")).toHaveText("SINTONIZA EL GENERADOR PARA FORMAR UNA ONDA ESTACIONARIA");
  await expect(page.locator("#tuning-label")).toHaveText("Entre resonancias");
  await expect(page.locator("#resonance")).toHaveText("Desintonizada");
  await expect(page.locator("#insight")).toHaveText("Entre resonancias: la respuesta es menor y los puntos interiores no forman nodos inmóviles exactos. Prueba un botón de armónico o ajusta la frecuencia con precisión.");
  await expect(page.locator("#scene-desc")).toHaveText(/La cuerda vibra entre resonancias\.$/);
  await expect(page.locator("#view-note")).toHaveText("El movimiento se muestra a 1/40 del tiempo real. El generador marca la frecuencia física, no la frecuencia más lenta que ves en pantalla. El punto verde es un pedazo de la cuerda: su posición horizontal no cambia. Sintoniza una resonancia para que aparezcan nodos inmóviles.");
  await page.locator("#frequency").fill("38");
  await expect(page.locator("#tuning-hint")).toHaveText("Resonancia más cercana: 39.15 Hz · sube 1.15 Hz");
  await page.locator("#amplitude").fill("0");
  await expect(page.locator("#tuning-label")).toHaveText("Sin excitación · cuerda en reposo");
  await expect(page.locator("#insight")).toHaveText("La amplitud de excitación es cero: la cuerda está en reposo.");
  await expect(page.locator("#measurement-feedback")).toHaveText("Enciende una excitación mayor que cero y sintoniza una resonancia para medir nodos inmóviles.");
  await page.clock.runFor(500);
  await noEnglish(page);
  // The three investigations and their explanations.
  await page.locator("[data-task='measure']").click();
  await expect(page.locator("#task-prompt")).toHaveText(/^Sintoniza el armónico 3 y activa el bloqueo estroboscópico\./);
  await page.locator(".investigation summary").click();
  await expect(page.locator("#task-explain")).toHaveText(/así que la longitud de onda es λ = 2Δx\./);
  await noEnglish(page);
  await page.locator("[data-task='tension']").click();
  await expect(page.locator("#task-prompt")).toHaveText(/^Sintoniza el armónico 2\./);
  await expect(page.locator("#task-explain")).toHaveText(/Duplicar la masa la multiplica por √2, no por 2\./);
  await noEnglish(page);
  // The fundamental is one segment.
  await page.locator("#amplitude").fill("50");
  await page.locator("[data-harmonic='1']").click();
  await expect(page.locator("#state")).toHaveText("ARMÓNICO 1 · 1 SEGMENTO");
  await expect(page.locator("#insight")).toHaveText("Armónico 1. Nodos: 2. Antinodos: 1. Los nodos adyacentes están a 1.200 m uno del otro; la longitud de onda es 2.400 m.");
  await noEnglish(page);
  // Stop, the model note and reset.
  await page.locator("#power").click();
  await expect(page.locator("#tuning-label")).toHaveText("Oscilador apagado");
  await page.locator(".model-note summary").click();
  await expect(page.locator(".model-note")).toContainText("La reproducción normal va a 1/40 del tiempo real");
  await page.locator("#reset").click();
  await expect(page.locator("[data-task='harmonics']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#task-prompt")).toHaveText(/^Enciende el oscilador\. Sintoniza los armónicos 1, 2 y 3/);
  await noEnglish(page);
  // Narrow screens: no sideways scrolling and a 44 px language toggle.
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
    const box = await page.getByRole("link", {name:"ES Español", exact:true}).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  expect(errors).toEqual([]);
});

// The page's text and accessible attributes, leaving out one part (the calculator's keypad, whose labels stay as printed).
async function pageText(page, skip) {
  return page.locator("body").evaluate((body, skip) => {
    const result = [];
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (!n.parentElement.closest("script, style, noscript") && !(skip && n.parentElement.closest(skip))) result.push(n.textContent);
    }
    body.querySelectorAll("[aria-label], [placeholder], [title], [alt], [aria-valuetext]").forEach(el => {
      if (skip && el.closest(skip)) return;
      for (const attr of ["aria-label", "placeholder", "title", "alt", "aria-valuetext"]) if (el.hasAttribute(attr)) result.push(el.getAttribute(attr));
    });
    return result.join("\n");
  }, skip);
}

const calculatorEnglish = /\b(?:Fullscreen|Exit|Guided|History|calculations|calculator|keypad|keyboard|exercise|Nice work|Sequence|Free practice|Start again|Statistics|Coordinate|conversion|Random|Minimum|Maximum|Generate|Save data|Data values|First value|Second value|Calculate|Numbers|Math operations|arrow|arrows|Select|Convert|Attach|settings|memory|habit|Fractions|Powers|roots|trig|Order matters|possibilities|Logs|guesswork|Find|Press|SCIENTIFIC|PRACTICE|Ready when|About this|SKILL|Small exercises|Useful habits|test day|whole numbers|finite|radius|frequency|pair per line|Clear history|entry|All activities)\b/i;
async function noCalculatorEnglish(page) {
  // The display's error words stay in English, as a real calculator shows them.
  const text = (await pageText(page, "#keypad, #indicators")).replace(/DOMAIN \/ OVERFLOW|SYNTAX|DOMAIN|DIVIDE BY 0|INSUFFICIENT DATA|NO DATA|ENTER OP \+ VALUE/g, "");
  expect(text).not.toMatch(english);
  expect(text).not.toMatch(calculatorEnglish);
}
async function calculatorKeys(page) {
  return page.locator("#keypad").evaluate(pad => Array.from(pad.querySelectorAll(".key")).map(cell => [cell.querySelector("span").textContent, cell.querySelector("button").textContent, cell.querySelector("button").title]));
}

test("scientific-calculator opens in Mexican Spanish and translates the exercises, dialogs, display messages and sharing, with key labels unchanged", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
  await page.goto("/scientific-calculator/");
  const englishKeys = await calculatorKeys(page);
  await page.goto("/scientific-calculator/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Práctica con la calculadora científica | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Práctica con la calculadora científica");
  // Key labels stay as printed on the calculator, in both languages.
  expect(await calculatorKeys(page)).toEqual(englishKeys);
  expect(englishKeys.map(k => k[1])).toEqual(expect.arrayContaining(["2nd", "DRG", "LOG", "LN", "SIN", "COS", "TAN", "ENTER", "DATA", "STATVAR", "(−)"]));
  await expect(page.locator('[data-key="up"]')).toHaveAttribute("aria-label", "Flecha arriba");
  await expect(page.locator('[data-key="right"]')).toHaveAttribute("aria-label", "Flecha derecha");
  await expect(page.locator(".calc-bottom")).toHaveText("ZORNSCIENCE · PRÁCTICA DE CALCULADORA");
  await expect(page.locator("#indicators")).toHaveText("DEG");
  await noCalculatorEnglish(page);

  async function key(k) { await page.locator("[data-key]").evaluateAll((elements, k) => elements.find(e => e.dataset.key === k).click(), k); }
  const answer = page.locator("#answer"), detail = page.locator("#lesson-detail");

  // All six guided exercises, with the step prompt and the key sequence.
  const lessons = [
    ["Fracciones sin complicaciones", ["1", "A b/c", "2", "+", "3", "A b/c", "4", "ENTER"], "Deberías ver 1 1/4. Presiona 2nd → PRB (F↔D) para ver 1.25."],
    ["Potencias y raíces", ["2nd", "x²", "1", "4", "4", ")", "ENTER"], "√144 = 12. Prueba 12 → x² → ENTER para regresar a 144."],
    ["Trigonometría desde otro ángulo", ["SIN", "3", "0", ")", "ENTER"], "sin(30°) = 0.5. Prueba 2nd → SIN → 0.5 → ) → ENTER para la función inversa."],
    ["La importancia del orden", ["6", "×", "(", "4", "+", "3", ")", "ENTER"], "El resultado es 42. Sin paréntesis, 6 × 4 + 3 da 27."],
    ["Conteo de posibilidades", ["5", "PRB", "right", "ENTER", "2", "ENTER"], "5 nCr 2 = 10 parejas posibles. Usa nPr cuando importa el orden de la elección."],
    ["Logaritmos sin adivinar", ["LOG", "1", "0", "0", "0", ")", "ENTER"], "log(1000) = 3 porque 10³ = 1000."]
  ];
  for (let i = 0; i < lessons.length; i++) {
    const [title, sequence, after] = lessons[i];
    await page.locator(".lesson").nth(i).click();
    await expect(detail.locator("b")).toHaveText(title);
    await expect(detail.locator(".steps")).toHaveText("Paso 1 / " + sequence.length + " · Presiona " + sequence[0]);
    await noCalculatorEnglish(page);
    for (const [n, k] of sequence.entries()) {
      if (i === 4 && n === 2) {
        await expect(detail.locator(".steps")).toHaveText("Paso 3 / 6 · Presiona derecha");
        await expect(detail.locator(".lesson-sequence")).toHaveText("5 → PRB → derecha → ENTER → 2 → ENTER");
        await expect(answer).toHaveText("Elige con flechas + ENTER");
      }
      await key(k);
    }
    await expect(detail.locator("p").first()).toHaveText("✓ ¡Buen trabajo! " + after);
    await expect(detail.locator(".steps")).toHaveText("Práctica completa");
    await noCalculatorEnglish(page);
  }
  // A completed sequence with a wrong answer.
  await page.locator(".lesson").nth(3).click();
  for (const k of ["6", "×", "(", "4", "+", "3", "+", "1", ")", "ENTER"]) await key(k);
  await expect(answer).toHaveText("48");
  await expect(detail.locator("p").first()).toHaveText("Secuencia completa. Revisa lo que escribiste e inténtalo de nuevo.");
  await page.getByRole("button", {name:"Empezar de nuevo", exact:true}).click();
  await expect(detail.locator("p").first()).toHaveText("Calcula 6 × (4 + 3). Los paréntesis hacen que la suma se haga primero.");
  await page.getByRole("button", {name:"Práctica libre", exact:true}).click();
  await expect(detail).toBeHidden();

  // History.
  await page.getByRole("button", {name:/^Historial/}).click();
  await expect(page.getByRole("heading", {name:"Tus cálculos", exact:true})).toBeVisible();
  await expect(page.locator("#history-list button")).toHaveCount(7);
  await noCalculatorEnglish(page);
  await page.getByRole("button", {name:"Borrar el historial", exact:true}).click();
  await expect(page.locator("#count")).toHaveText("0");

  // Instructions, with the bold key names inside one full sentence.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.locator("#modal-title")).toHaveText("Uso del teclado");
  await expect(page.locator("#zsa-calc-help-intro")).toContainText("Presiona Pantalla completa para ver solo la calculadora en toda tu pantalla; usa Salir de pantalla completa para volver a la práctica.");
  await expect(page.locator("#zsa-calc-help-intro b")).toHaveText(["Pantalla completa", "Salir de pantalla completa"]);
  await expect(page.locator("#zsa-calc-help-second b")).toHaveText("2nd");
  await expect(page.locator("#modal-body")).toContainText("Enter o = Calcular / elegir una opción del menú");
  await noCalculatorEnglish(page);
  await page.getByRole("button", {name:"Cerrar", exact:true}).click();
  await expect(page.locator("#modal")).toBeHidden();

  // Decimal input from the keyboard, and errors on the display.
  await page.locator("#reset").click();
  await page.locator(".calculator").focus();
  await page.keyboard.type("2.5*2"); await page.keyboard.press("Enter");
  await expect(answer).toHaveText("5");
  await page.keyboard.type("2+*3"); await page.keyboard.press("Enter");
  await expect(answer).toHaveText("SYNTAX");
  await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
  await page.keyboard.type("1/0"); await page.keyboard.press("Enter");
  await expect(answer).toHaveText("DIVIDE BY 0");
  await noCalculatorEnglish(page);
  for (const k of ["CLEAR", "CLEAR", "2nd", "÷"]) await key(k);
  await expect(answer).toHaveText("ENTER OP + VALUE");
  await page.locator("#reset").click();

  // Statistics: a mode, the data dialog with an error, then a mean from decimal data.
  for (const k of ["2nd", "DATA"]) await key(k);
  await expect(answer).toHaveText("Elige un modo estadístico");
  await key("ENTER");
  await key("STATVAR");
  await expect(answer).toHaveText("NO DATA");
  await key("DATA");
  await expect(page.locator("#modal-title")).toHaveText("Estadística · 1-VAR");
  await expect(page.locator("#data-instructions")).toHaveText("Escribe un valor por línea. Repite un valor para darle una frecuencia mayor que uno.");
  await expect(page.getByRole("textbox", {name:"Valores de los datos", exact:true})).toBeVisible();
  await page.locator("#dataset").fill("2\n4.5\nx");
  await page.getByRole("button", {name:"Guardar datos", exact:true}).click();
  await expect(page.locator("#data-error")).toHaveText("Revisa los valores. Usa un número o un par x, y por línea.");
  await noCalculatorEnglish(page);
  await page.locator("#dataset").fill("2\n4.5\n6");
  await page.getByRole("button", {name:"Guardar datos", exact:true}).click();
  await key("STATVAR");
  await expect(answer).toHaveText("Elige una estadística para mostrar");
  for (const k of ["right", "ENTER"]) await key(k);
  await expect(answer).toHaveText("4.166666667");
  for (const k of ["2nd", "DATA", "right", "ENTER", "DATA"]) await key(k);
  await expect(page.locator("#data-instructions")).toHaveText("Escribe un par x, y por línea.");
  await page.locator("#dataset").fill("1, 2.5\n2, 4.5");
  await page.getByRole("button", {name:"Guardar datos", exact:true}).click();
  await key("STATVAR");
  for (let i = 0; i < 14; i++) await key("right");
  await key("ENTER");
  await expect(answer).toHaveText("1");

  // Coordinates, with an error and decimal input.
  await page.locator("#reset").click();
  for (const k of ["2nd", "° ′ ″"]) await key(k);
  await expect(answer).toHaveText("Convierte rectangulares ↔ polares");
  await key("ENTER");
  await expect(page.locator("#modal-title")).toHaveText("Conversión de coordenadas");
  await expect(page.locator("#coord-instructions")).toHaveText("Escribe los valores de x y de y.");
  await page.getByRole("button", {name:"Calcular", exact:true}).click();
  await expect(page.locator("#coord-error")).toHaveText("Escribe dos números finitos.");
  await noCalculatorEnglish(page);
  await page.getByLabel("Primer valor").fill("1.5");
  await page.getByLabel("Segundo valor").fill("2");
  await page.getByRole("button", {name:"Calcular", exact:true}).click();
  await expect(answer).toHaveText("2.5");
  for (const k of ["2nd", "° ′ ″", "right", "right", "ENTER"]) await key(k);
  await expect(page.locator("#coord-instructions")).toHaveText("Escribe el radio y el ángulo en DEG.");
  await page.getByRole("button", {name:"Cerrar", exact:true}).click();

  // Probability, a random integer and the angle menu.
  await key("PRB");
  await expect(answer).toHaveText("Elige con flechas + ENTER");
  for (const k of ["right", "right", "right", "right", "ENTER"]) await key(k);
  await expect(page.locator("#modal-title")).toHaveText("Entero aleatorio");
  await page.getByLabel("Mínimo").fill("5");
  await page.getByLabel("Máximo").fill("1");
  await page.getByRole("button", {name:"Generar", exact:true}).click();
  await expect(page.locator("#random-error")).toHaveText("Usa números enteros con máximo ≥ mínimo.");
  await noCalculatorEnglish(page);
  await page.getByLabel("Mínimo").fill("3");
  await page.getByLabel("Máximo").fill("3");
  await page.getByRole("button", {name:"Generar", exact:true}).click();
  await key("ENTER");
  await expect(answer).toHaveText("3");
  await key("° ′ ″");
  await expect(answer).toHaveText("Agrega una unidad o muestra DMS");
  await key("CLEAR");
  for (const k of ["2nd", "0"]) await key(k);
  await expect(answer).toHaveText("¿Restablecer ajustes, memoria y entrada?");
  await noCalculatorEnglish(page);
  await key("CLEAR");

  // Fullscreen and back, then sharing with a Spanish link.
  await page.getByRole("button", {name:"Pantalla completa", exact:true}).click();
  await expect(page.getByRole("button", {name:"Salir de la calculadora en pantalla completa", exact:true})).toHaveText("Salir de pantalla completa");
  await page.getByRole("button", {name:"Salir de la calculadora en pantalla completa", exact:true}).click();
  await page.getByRole("button", {name:"Compartir", exact:true}).click();
  await expect(page.locator("#modal-title")).toHaveText("Compartir esta actividad");
  await expect(page.getByLabel("Enlace de la actividad")).toHaveValue("https://activities.zornscience.org/scientific-calculator/?lang=es");
  await page.getByRole("button", {name:"Copiar enlace", exact:true}).click();
  await expect(page.locator("#share-status")).toHaveText(/^(Enlace copiado\.|Selecciona y copia el enlace de la actividad\.)$/);
  await noCalculatorEnglish(page);
  await page.getByRole("button", {name:"Cerrar", exact:true}).click();

  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
    const box = await page.getByRole("link", {name:"ES Español", exact:true}).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole("link", {name:"EN English", exact:true}).click();
  await expect(page).toHaveTitle("Scientific Calculator Practice | ZornScience");
  await expect(page.locator(".lesson").first()).toContainText("Fractions, made simple");
  expect(errors).toEqual([]);
});

const graphingEnglish = /\b(?:Measurements?|measured|scatter|plot|plotted|best-fit|best fit|fitted|Slope|intercept|Extrapolation|Estimate|Paste|Import|Imported|Lesson example|Add row|Clear data|row|rows|Undefined|squared|Your lab data|Start with|Remember|Numbers only|Unit|Graph title|Heating|candle|Gas production|Choose CSV|Print graph|write-up|lab report|scale|origin|zero|tab|DRY MIX|Hydrogen|over time|units?|pairs?|Enter|valid|range|relationship|trend|summarizes|causation|linear|Least-squares|Before you turn|graphing help|Reading Graphs|data table|axes|axis)\b/i;
async function noGraphingEnglish(page) {
  const text = await pageText(page, null);
  expect(text).not.toMatch(english);
  expect(text).not.toMatch(graphingEnglish);
}

test("virtual-lab-graphing opens in Mexican Spanish and translates the data table, examples, fit results, errors, the graph, downloads and sharing", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
  const id = name => "#zsa-vlg-" + name;
  await page.goto("/virtual-lab-graphing/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Herramienta de gráficas para el laboratorio virtual | ZornScience");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Herramienta de gráficas para el laboratorio virtual");
  await expect(page.locator(id("pointcount"))).toHaveText("0 puntos");
  await expect(page.locator(id("chart"))).toContainText("Empieza con tus mediciones");
  await expect(page.locator(id("chart"))).toContainText("Escribe pares de valores x, y, o carga un ejemplo de la lección.");
  await expect(page.getByLabel("Título de la gráfica")).toHaveAttribute("placeholder", "p. ej., Temperatura del agua a lo largo del tiempo");
  await expect(page.getByRole("textbox", {name:"Valor de x, fila 1", exact:true})).toBeVisible();
  await expect(page.getByRole("button", {name:"Quitar la fila 1", exact:true})).toBeVisible();
  await page.locator(".zsa-vlg-guide summary").click();
  await page.locator(".zsa-vlg-import summary").click();
  await expect(page.locator(id("paste"))).toHaveAttribute("placeholder", "Tiempo (min),Temperatura (°C)\n0,20\n1,35\n2,50");
  await noGraphingEnglish(page);

  // A lesson example: labels, the fit, the trend, readings and the spoken graph.
  await page.getByLabel("Prueba un ejemplo de la lección").selectOption("water");
  await expect(page.locator(id("example") + " option:checked")).toHaveText("Calentamiento de agua");
  await page.getByRole("button", {name:"Cargar", exact:true}).click();
  await expect(page.getByLabel("Título de la gráfica")).toHaveValue("Temperatura del agua a lo largo del tiempo");
  await expect(page.locator(id("xheading"))).toHaveText("Tiempo (min)");
  await expect(page.locator(id("yheading"))).toHaveText("Temperatura (°C)");
  await expect(page.locator(id("pointcount"))).toHaveText("6 puntos");
  await expect(page.locator(id("equation"))).toHaveText("y = 15x + 20");
  await expect(page.locator(id("slope"))).toHaveText("15 °C / min");
  await expect(page.locator(id("intercept"))).toHaveText("20 °C");
  await expect(page.locator(id("fit-message"))).toHaveText("Regresión lineal por mínimos cuadrados, calculada con todos los pares de datos completos.");
  await expect(page.locator(id("trend"))).toHaveText("Cuando Tiempo aumenta, la línea ajustada de Temperatura aumenta. La pendiente te dice el cambio en y por cada unidad de x.");
  await expect(page.locator(id("chartnote"))).toHaveText("6 mediciones graficadas. Línea discontinua: línea de mejor ajuste en tu intervalo medido de x.");
  await expect(page.locator(id("live"))).toHaveText("6 puntos graficados.");
  await expect(page.getByRole("img", {name:/^Temperatura del agua a lo largo del tiempo/})).toHaveAccessibleName("Temperatura del agua a lo largo del tiempo Gráfica de dispersión de Temperatura (°C) contra Tiempo (min). 6 puntos de datos. Línea de mejor ajuste: y = 15x + 20. R al cuadrado: 1. Las mediciones están en la tabla de datos.");
  await expect(page.locator(id("chart") + " svg text").filter({hasText:/^Mediciones$/})).toHaveCount(1);
  await expect(page.locator(id("chart"))).toContainText("ZornScience · 6 puntos");
  await expect(page.locator(id("chart") + " circle title").first()).toHaveText("Fila 1: Tiempo (min) = 0, Temperatura (°C) = 20");
  const reading = page.locator(id("prediction"));
  await page.getByLabel("Lee la línea en x =").fill("2.5");
  await expect(reading).toHaveText("Temperatura (°C) ≈ 57.5 cuando Tiempo (min) = 2.5. Es una estimación a partir de la línea ajustada, no una medición exacta.");
  await page.getByLabel("Lee la línea en x =").fill("1.2e1");
  await expect(reading).toHaveText("Temperatura (°C) ≈ 200 cuando Tiempo (min) = 12. Extrapolación: está fuera de tu intervalo medido; úsala con cuidado.");
  await page.getByLabel("Lee la línea en x =").fill("2,5");
  await expect(reading).toHaveText("Escribe un número válido para x.");
  await noGraphingEnglish(page);
  await page.getByRole("checkbox", {name:"Línea de mejor ajuste"}).uncheck();
  await expect(page.locator(id("fit-message"))).toHaveText("La línea de mejor ajuste está desactivada. La gráfica de dispersión muestra solo tus mediciones.");
  await expect(page.locator(id("chartnote"))).toHaveText("6 mediciones graficadas. Puntos azules: tus mediciones.");
  await expect(page.getByRole("img", {name:/^Temperatura del agua/})).toHaveAccessibleName(/No se muestra una línea ajustada\. Las mediciones están en la tabla de datos\.$/);
  await page.getByRole("checkbox", {name:"Línea de mejor ajuste"}).check();
  await page.getByRole("checkbox", {name:"Incluir el cero en los ejes"}).uncheck();
  await noGraphingEnglish(page);

  // The curved example, behind a Spanish confirmation.
  let confirmText = "";
  page.once("dialog", dialog => { confirmText = dialog.message(); dialog.accept(); });
  await page.getByLabel("Prueba un ejemplo de la lección").selectOption("gas");
  await page.getByRole("button", {name:"Cargar", exact:true}).click();
  expect(confirmText).toBe("¿Reemplazar la tabla de datos actual? Si quieres conservarla, primero descarga el CSV.");
  await expect(page.getByRole("checkbox", {name:"Línea de mejor ajuste"})).not.toBeChecked();
  await expect(page.locator(id("live"))).toHaveText("Ejemplo de la lección cargado. Este patrón se curva y luego se nivela; una línea recta no lo describe bien.");
  await expect(page.getByLabel("Variable del eje y")).toHaveValue("Volumen de gas");
  await noGraphingEnglish(page);
  page.once("dialog", dialog => dialog.accept());
  await page.getByLabel("Prueba un ejemplo de la lección").selectOption("candle");
  await page.getByRole("button", {name:"Cargar", exact:true}).click();
  await expect(page.locator(id("equation"))).toHaveText("y = -2.5x + 20");
  await expect(page.locator(id("trend"))).toHaveText("Cuando Tiempo aumenta, la línea ajustada de Altura de la vela disminuye. La pendiente te dice el cambio en y por cada unidad de x.");

  // Clearing, then typed pairs with an invalid row, one point, identical x and constant y.
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", {name:"Borrar datos", exact:true}).click();
  await expect(page.locator(id("live"))).toHaveText("Datos borrados. Se conservaron los rótulos de los ejes.");
  await page.getByRole("textbox", {name:"Valor de x, fila 1", exact:true}).fill("0");
  await page.getByRole("textbox", {name:"Valor de y, fila 1", exact:true}).fill("0");
  await page.getByRole("textbox", {name:"Valor de x, fila 2", exact:true}).fill("2e-3");
  await expect(page.locator(id("data-error"))).toHaveText("Sin graficar: fila 2, valor de y. Escribe un número, con punto decimal como en 1.5 (no 1,5).");
  await expect(page.locator(id("pointcount"))).toHaveText("1 punto");
  await expect(page.locator(id("chartnote"))).toHaveText("1 medición graficada. Se excluyen las filas incompletas o no válidas. Punto azul: tu medición.");
  await expect(page.locator(id("fit-message"))).toHaveText("Agrega al menos dos puntos completos para obtener una línea de mejor ajuste.");
  await expect(page.locator(id("chart"))).toContainText("ZornScience · 1 punto");
  await expect(page.locator(id("live"))).toHaveText("1 punto graficado. Algunas filas necesitan atención.");
  await page.getByRole("textbox", {name:"Valor de x, fila 3", exact:true}).fill("1,5");
  await expect(page.locator(id("data-error"))).toHaveText("Sin graficar: fila 2, valor de y; fila 3, valor de x; fila 3, valor de y. Escribe un número, con punto decimal como en 1.5 (no 1,5).");
  await page.getByRole("textbox", {name:"Valor de x, fila 3", exact:true}).fill("");
  await page.getByRole("textbox", {name:"Valor de y, fila 2", exact:true}).fill("4e-3");
  await expect(page.locator(id("equation"))).toHaveText("y = 2x + 0");
  await noGraphingEnglish(page);
  await page.getByRole("button", {name:"+ Agregar fila", exact:true}).click();
  await expect(page.getByRole("textbox", {name:"Valor de x, fila 6", exact:true})).toBeFocused();
  await page.getByRole("button", {name:"Quitar la fila 6", exact:true}).click();
  await page.getByRole("textbox", {name:"Valor de x, fila 2", exact:true}).fill("0");
  await expect(page.locator(id("fit-message"))).toHaveText("Todos los valores de x son iguales. Un conjunto vertical de puntos no tiene una única línea de mejor ajuste y = mx + b.");
  await noGraphingEnglish(page);

  // Paste and file import, with errors.
  page.once("dialog", dialog => dialog.accept());
  await page.getByLabel("Datos en dos columnas").fill("Tiempo (s),Masa (g)\n0,4\n2.5,4\n4,4");
  await page.getByRole("button", {name:"Usar los datos pegados", exact:true}).click();
  await expect(page.locator(id("r2"))).toHaveText("Indefinido (y constante)");
  await expect(page.locator(id("live"))).toHaveText("Se importaron 3 puntos.");
  await expect(page.locator("#zsa-vlg-svg-desc")).toContainText("R al cuadrado indefinido porque y es constante.");
  await expect(page.locator(id("chart"))).toContainText("y = 0x + 4; R² = indefinido");
  for (const [text, message] of [["0,1\n2,bad", "Línea 2: el valor de y no es un número. Escribe un número, con punto decimal como en 1.5 (no 1,5)."], ["1,2,3", "Línea 1: se esperaban exactamente dos columnas, separadas por comas o tabulaciones. Escribe los decimales con punto, como en 1.5, porque una coma inicia una columna nueva."], ["1;2", "Línea 1: separa las dos columnas con una coma o una tabulación, no con punto y coma."], ["1,5\t2", "Línea 1: el valor de x no es un número. Escribe un número, con punto decimal como en 1.5 (no 1,5)."], ["1e200,2", "Línea 1: el valor de x está fuera del intervalo. Usa una magnitud entre 1e-100 y 1e100, o cero."],
    ["x,y", "Agrega al menos un par de datos debajo del encabezado."], ['"1,2', "A un valor del CSV entre comillas le falta la comilla de cierre."], ['"1"x,2', "Hay texto inesperado después de un valor del CSV entre comillas."]]) {
    await page.getByLabel("Datos en dos columnas").fill(text);
    await page.getByRole("button", {name:"Usar los datos pegados", exact:true}).click();
    await expect(page.locator(id("import-error"))).toHaveText(message);
  }
  await page.getByLabel("Datos en dos columnas").fill("5,7");
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", {name:"Usar los datos pegados", exact:true}).click();
  await expect(page.locator(id("live"))).toHaveText("Se importó 1 punto.");
  page.once("dialog", dialog => dialog.accept());
  await page.locator(id("file")).setInputFiles({name:"datos.csv", mimeType:"text/csv", buffer:Buffer.from("Longitud (cm),Fuerza (N)\n1,2\n2,4\n3,6")});
  await expect(page.locator(id("equation"))).toHaveText("y = 2x + 0");
  await expect(page.getByLabel("Variable del eje x")).toHaveValue("Longitud");
  await page.locator(id("file")).setInputFiles({name:"grande.csv", mimeType:"text/csv", buffer:Buffer.alloc(1000001, "1")});
  await expect(page.locator(id("import-error"))).toHaveText("Elige un archivo de menos de 1 MB.");
  await noGraphingEnglish(page);

  // Downloads: Spanish CSV header and file names without accent marks.
  page.once("dialog", dialog => dialog.accept());
  await page.getByLabel("Prueba un ejemplo de la lección").selectOption("water");
  await page.getByRole("button", {name:"Cargar", exact:true}).click();
  let downloaded = page.waitForEvent("download");
  await page.getByRole("button", {name:"CSV", exact:true}).click();
  let file = await downloaded;
  expect(file.suggestedFilename()).toBe("Temperatura-del-agua-a-lo-largo-del-tiempo.csv");
  const csv = fs.readFileSync(await file.path(), "utf8");
  expect(csv.split("\r\n")[0]).toBe('"Tiempo (min)","Temperatura (°C)"');
  expect(csv.split("\r\n")[5]).toBe("4,80");
  await expect(page.locator(id("live"))).toHaveText("Tu descarga en CSV está lista.");
  await page.getByLabel("Título de la gráfica").fill("Posición del carrito");
  downloaded = page.waitForEvent("download");
  await page.getByRole("button", {name:"SVG", exact:true}).click();
  file = await downloaded;
  expect(file.suggestedFilename()).toBe("Posicion-del-carrito.svg");
  const svg = fs.readFileSync(await file.path(), "utf8");
  for (const text of ["Posición del carrito", "Mediciones", "y = 15x + 20; R² = 1", "Tiempo (min)", "ZornScience · 6 puntos", "Gráfica de dispersión de Temperatura (°C) contra Tiempo (min)."]) expect(svg).toContain(text);
  await page.getByLabel("Título de la gráfica").fill("");
  await page.getByLabel("Variable del eje x").fill("");
  await expect(page.locator(id("chart") + " svg > text").first()).toHaveText("Tus datos de laboratorio");
  await expect(page.locator(id("chart"))).toContainText("Recuerda nombrar ambos ejes");
  downloaded = page.waitForEvent("download");
  await page.getByRole("button", {name:"Descargar PNG", exact:true}).click();
  file = await downloaded;
  expect(file.suggestedFilename()).toBe("zornscience-grafica.png");
  await expect(page.locator(id("live"))).toHaveText("Tu descarga en PNG está lista.");
  await noGraphingEnglish(page);

  // Instructions and sharing, whose link keeps Spanish.
  await page.getByRole("button", {name:"Instrucciones", exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Activa Línea de mejor ajuste cuando los puntos sigan una tendencia aproximadamente recta.");
  await expect(page.getByRole("button", {name:"Cerrar el cuadro de diálogo", exact:true})).toBeVisible();
  await noGraphingEnglish(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", {name:"Compartir", exact:true}).click();
  await expect(page.locator(id("dialog-title"))).toHaveText("Compartir esta actividad");
  await expect(page.getByLabel("Enlace de la actividad")).toHaveValue("https://activities.zornscience.org/virtual-lab-graphing/?lang=es");
  await page.getByRole("button", {name:"Copiar enlace", exact:true}).click();
  await expect(page.locator(id("share-status"))).toHaveText(/^(Enlace copiado\.|El enlace está seleccionado\. Presiona Ctrl\+C, o Command\+C en una Mac, para copiarlo\.)$/);
  await noGraphingEnglish(page);
  await page.keyboard.press("Escape");

  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
    const box = await page.getByRole("link", {name:"ES Español", exact:true}).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  // The table has data, so the link asks first, in Spanish, and Cambiar reloads in English with an empty table.
  await page.getByRole("link", {name:"EN English", exact:true}).click();
  await expect(page.getByRole("dialog")).toHaveAccessibleDescription("La página se volverá a cargar en inglés y se perderán los datos que ingresaste.");
  await page.getByRole("dialog").getByRole("button", {name:"Cambiar", exact:true}).click();
  await expect(page).toHaveTitle("Virtual Lab Graphing Tool | ZornScience");
  await expect(page.locator(id("pointcount"))).toHaveText("0 points");
  expect(errors).toEqual([]);
});

test("landing page opens in Mexican Spanish with Spanish activity names and links, and keeps the ACT activities in English", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
  await page.goto("/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Actividades de práctica | ZornScience");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Actividades de práctica");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("navigation", {name:"Ir a un tema"})).toBeVisible();
  // Every activity's card uses its own Spanish title and opens it in Spanish.
  for (const [slug, title] of Object.entries({...activities, ...labs, ...tools, ...skills})) {
    if (slug === "equilibrium-thermo-lab") continue; // a chooser page, not listed on the landing page
    const link = page.locator(".zsa-home-card h3 a").filter({hasText:new RegExp("^" + title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")});
    // The Video Analysis Lab has two cards, one under Physics and one under Lab Tools. Every other activity has one.
    const count = slug === "video-analysis-lab" ? 2 : 1;
    await expect(link, slug).toHaveCount(count);
    for (let i = 0; i < count; i++) await expect(link.nth(i), slug).toHaveAttribute("href", slug + "/?lang=es");
  }
  // The ACT activities and the teacher code checker have no Spanish version.
  for (const name of ["ACT Practice", "ACT Question Generator"]) {
    const link = page.getByRole("link", {name:name + " (en inglés)", exact:true});
    await expect(page.locator(".zsa-home-card h3").filter({has:link})).toHaveText(name + " (en inglés)");
    // The English title is marked as English, and the Spanish notice is inside the link, so it is read before the link is used.
    await expect(link).toHaveAttribute("lang", "en");
    await expect(link.locator('span[lang="es-MX"]')).toHaveText("(en inglés)");
  }
  // Mitosis Detective's Spanish was published Dec 5, 2026: Spanish title, opens in Spanish, no "(en inglés)" notice.
  const mitosis = "Detective de la mitosis: dentro de la punta de una raíz de cebolla";
  await expect(page.getByRole("link", {name:mitosis, exact:true})).toHaveAttribute("href", "mitosis-lab/?lang=es");
  await expect(page.getByRole("link", {name:mitosis + " (en inglés)", exact:true})).toHaveCount(0);
  await expect(page.getByRole("link", {name:"Revisar códigos de finalización (en inglés)", exact:true})).toBeVisible();
  const text = (await pageText(page, null)).replace(/ACT Practice|ACT Question Generator/g, "");
  expect(text).not.toMatch(english);
  expect(text).not.toMatch(/\b(?:Atoms|Reactions|Physics|Test prep|Lab tools|Jump|Explore|Build|Choose|Watch|Learn|Simulation|Virtual lab|Optional timer|English only|Untimed|questions|Your own data|teachers|Activities|activity|lesson|login|device)\b/i);
  // The gas laws card goes to the Spanish version.
  await page.getByRole("link", {name:"Explorador de las leyes de los gases", exact:true}).click();
  await expect(page).toHaveTitle("Explorador de las leyes de los gases | ZornScience");
  await page.goBack();
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
    const box = await page.getByRole("link", {name:"ES Español", exact:true}).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole("link", {name:"EN English", exact:true}).click();
  await expect(page).toHaveTitle("Practice Activities | ZornScience");
  await expect(page.getByRole("link", {name:"ACT Practice", exact:true})).toBeVisible();
  await expect(page.locator(".zsa-home-card h3").filter({hasText:/^ACT Practice/})).toHaveText("ACT Practice");
  expect(errors).toEqual([]);
});

test("Spanish ion round translates hints, feedback, review and completion codes", async ({page}) => {
  await page.goto("/ion-charge-trainer/?lang=es&mode=challenges");
  const work = page.locator("#zsa-ict-work");
  await expect(page.locator("#zsa-ict-progress")).toHaveText(/^Elemento 1 de 10 · Paso 1 de [34]$/);
  for (let action = 0; action < 350; action++) {
    if (await work.getByRole("heading", {name:"Ronda terminada", exact:true}).count()) break;
    const step = work.locator(":scope > fieldset");
    if (!await step.count()) {
      await work.getByRole("button", {name:/Siguiente elemento|Ver resumen de la ronda/}).click();
      continue;
    }
    const show = step.getByRole("button", {name:"Muéstrame", exact:true});
    if (await show.isVisible()) { await show.click(); await noEnglish(page); continue; }
    const hint = step.getByRole("button", {name:"Pista", exact:true});
    if (await hint.count()) {
      await hint.click();
      await step.getByRole("button", {name:"Otra pista", exact:true}).click();
      await noEnglish(page);
    }
    const id = await step.getAttribute("id");
    const parts = await step.locator("[data-zsa-part]").count();
    for (let part = 0; part < parts; part++) {
      if (!await step.count() || await step.getAttribute("id") !== id) break;
      const group = step.locator("[data-zsa-part]").nth(part);
      await group.locator('button:not([aria-disabled="true"])').first().click();
    }
    await noEnglish(page);
  }
  await expect(work.getByRole("heading", {name:"Ronda terminada", exact:true})).toBeVisible();
  await expect(work.getByText("Código de finalización", {exact:true})).toBeVisible();
  await expect(work.getByRole("button", {name:"Copiar código", exact:true})).toBeVisible();
  await expect(work.getByText("Pega este código en tu tarea de Google Classroom.", {exact:true})).toBeVisible();
  await noEnglish(page);
});

test("Spanish follows links between activities and English is the fallback", async ({page}) => {
  // The current trainer has no cross-activity link. Add a test-only link to its initial markup.
  await page.route(/\/ion-charge-trainer\/\?lang=es$/, async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace('<div class="zsa-ict-modes"', '<a id="activity-link" href="../periodic-table/?el=Na#details">Na</a><div class="zsa-ict-modes"');
    await route.fulfill({response, body});
  });
  await page.goto("/ion-charge-trainer/?lang=es");
  await expect(page.locator("#activity-link")).toHaveAttribute("href", /el=Na&lang=es#details$/);
  await page.locator("#activity-link").click();
  await expect(page).toHaveTitle("Tabla periódica | ZornScience");
  await expect(page.locator("#zsa-pt-details-title")).toHaveText("Sodio");
  await page.goto("/ion-charge-trainer/?lang=fr");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("Predicting Ion Charge Trainer | ZornScience");
});

test("Spanish activity headers fit narrow screens", async ({page}) => {
  for (const slug of Object.keys(activities).concat(Object.keys(labs), Object.keys(tools), Object.keys(skills))) {
    for (const width of [320, 390]) {
      await page.setViewportSize({width, height:844});
      await page.goto("/" + slug + "/?lang=es");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), slug + " at " + width).toBeLessThanOrEqual(0);
      const toggle = page.getByRole("link", {name:"ES Español", exact:true});
      const box = await toggle.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  }
});

// One list (shared/zsa-locales.js) decides every card's link, badge and notice, in both languages.
for (const lang of ["en", "es"]) {
  test("landing page (" + lang + "): every card says what language it opens in, and English-only links warn before they are used", async ({page}) => {
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
    await page.goto(lang === "es" ? "/?lang=es" : "/");
    const cards = page.locator(".zsa-home-card");
    expect(await cards.count()).toBe(127);
    // Every card has exactly one language badge: 125 with Spanish, 2 without (the 2 ACT tools).
    await expect(page.locator('.zsa-home-card [data-zsa-locale="es"]')).toHaveCount(125);
    await expect(page.locator('.zsa-home-card [data-zsa-locale="review"], .zsa-home-card [data-zsa-locale="en"]')).toHaveCount(2);
    expect(await cards.evaluateAll(list => list.filter(c => c.querySelectorAll("[data-zsa-locale]").length !== 1).length)).toBe(0);
    const full = lang === "es" ? "Disponible en inglés y español" : "Available in English and Spanish";
    const only = lang === "es" ? "Solo en inglés" : "English only";
    await expect(page.locator('.zsa-home-card [data-zsa-locale="es"]').first()).toContainText("EN / ES");
    await expect(page.locator('.zsa-home-card [data-zsa-locale="es"]').first().locator(".zsa-sr-only")).toHaveText(full);
    await expect(page.locator('.zsa-home-card [data-zsa-locale="en"]').first()).toContainText(only);
    // Where each card goes: Spanish ones to ?lang=es in Spanish, and the two without Spanish never do.
    const hrefs = await cards.evaluateAll(list => list.map(c => { const a = c.querySelector("h3 a"); return [a.getAttribute("href"), c.querySelector("[data-zsa-locale]").getAttribute("data-zsa-locale"), a.getAttribute("lang"), a.textContent]; }));
    for (const [href, status, aLang, text] of hrefs) {
      if (status === "es") expect(href, text).toBe(lang === "es" ? href.replace(/\?lang=es$/, "") + "?lang=es" : href.replace(/\?lang=es$/, ""));
      else expect(href, text).not.toContain("lang=es");
      if (lang === "es" && status !== "es") expect(text, href).toMatch(/ \(en inglés\)$/);
      else expect(text, href).not.toMatch(/\(en inglés\)/);
      if (status === "es" || href !== "act/" && href !== "act-question-generator/") expect(aLang, href).toBeNull();
    }
    // The four Biology labs published Nov 28, 2026 and Mitosis Detective (Dec 5, 2026) carry the EN / ES badge.
    for (const slug of ["osmosis-lab/", "enzyme-lab/", "fruit-fly-genetics-lab/", "yeast-fermentation-lab/", "mitosis-lab/"]) {
      const card = cards.filter({has:page.locator('h3 a[href^="' + slug + '"]')});
      await expect(card.locator("[data-zsa-locale]")).toHaveAttribute("data-zsa-locale", "es");
    }
    // The Osmosis card says "estimate", not "find", the concentration with no net movement of water.
    const osmosis = cards.filter({has:page.locator('h3 a[href^="osmosis-lab/"]')});
    await expect(osmosis).toContainText(lang === "es" ? "Grafica el cambio porcentual de masa para estimar la concentración en la que no hay movimiento neto de agua." : "Graph the percent change in mass to estimate the concentration where there is no net movement of water.");
    // The Polyatomic Ion Trainer: untimed practice with an optional 20-second challenge, no five-minute race.
    const poly = cards.filter({has:page.locator('h3 a[href^="polyatomic-ion-trainer/"]')});
    await expect(poly).toContainText(lang === "es" ? "activa el reto opcional de 20 segundos por pregunta" : "turn on the optional 20-second-per-question challenge");
    await expect(poly).not.toContainText(/five-minute|cinco minutos/);
    // axe on the entry screen, and no sideways scrolling at 320 px.
    await page.evaluate(require("node:fs").readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"));
    for (const width of [1280, 320]) {
      await page.setViewportSize({width, height:800});
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "at " + width).toBeLessThanOrEqual(0);
      const found = await page.evaluate(() => window.axe.run(document, {runOnly:{type:"tag", values:["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
      expect(found.violations.map(v => v.id + " " + v.nodes.map(n => n.target.join(" ")).join(", ")), lang + " at " + width).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

// The Population Sampling Lab card links straight to its Ladybug Quadrat tab, keeping the fragment after lang=es.
for (const lang of ["en", "es"]) {
  test("landing page (" + lang + "): the Population Sampling card links directly to the ladybug tab", async ({page}) => {
    await page.goto(lang === "es" ? "/?lang=es" : "/");
    const link = page.locator(".zsa-home-sublink a");
    await expect(link).toHaveCount(1);
    await expect(link).toHaveText(lang === "es" ? "Abrir el laboratorio de muestreo de catarinas con cuadrantes" : "Open the Ladybug Quadrat Lab");
    await expect(link).toHaveAttribute("href", lang === "es" ? "population-sampling-lab/?lang=es#ladybug-quadrat" : "population-sampling-lab/#ladybug-quadrat");
    // The card's stretched title link sits above the page, so the extra link has to be clickable on its own.
    await link.click();
    await expect(page).toHaveURL(lang === "es" ? /population-sampling-lab\/\?lang=es#ladybug-quadrat$/ : /population-sampling-lab\/#ladybug-quadrat$/);
    await expect(page.locator("#zsa-ps-tab-ladybug")).toHaveAttribute("aria-selected", "true");
  });
}

// The landing page's Spanish strings (home-es.js) load only for ?lang=es, and until they are in the page stays hidden,
// so a Spanish visitor never sees English or a layout shift. home-es.js is slowed down here to make the wait visible.
test("landing page: Spanish never shows English while its strings load, and English never fetches them", async ({page}) => {
  const requests = [];
  page.on("request", r => requests.push(new URL(r.url()).pathname));
  await page.addInitScript(() => {
    window.__seen = {english: false, frames: 0, shift: 0};
    new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__seen.shift += e.value; }).observe({type: "layout-shift", buffered: true});
    const tick = () => {
      const main = document.querySelector("main"), h1 = document.querySelector("h1");
      if (main && h1 && getComputedStyle(main).visibility === "visible") {
        window.__seen.frames++;
        if (h1.textContent !== "Actividades de práctica") window.__seen.english = true;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.route(/\/home-es\.js\?v=/, async route => { await new Promise(r => setTimeout(r, 700)); await route.continue(); });
  await page.goto("/?lang=es");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Actividades de práctica");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).toHaveAttribute("aria-current", "true");
  await page.waitForTimeout(300);
  const seen = await page.evaluate(() => window.__seen);
  expect(seen.frames).toBeGreaterThan(0);
  expect(seen.english).toBe(false);
  expect(seen.shift).toBeLessThan(0.05);
  expect(requests.filter(p => p === "/home-es.js")).toHaveLength(1);
  // English: the same page, without the Spanish strings or the locale list, and nothing hidden.
  requests.length = 0;
  await page.goto("/");
  await expect(page.getByRole("heading", {level:1})).toHaveText("Practice Activities");
  await expect(page.getByRole("link", {name:"EN English", exact:true})).toHaveAttribute("aria-current", "true");
  expect(requests.filter(p => /home-es|zsa-locales/.test(p))).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.classList.contains("zsa-home-wait"))).toBe(false);
});

test("landing page: if the Spanish strings cannot load, the page still shows, in English", async ({page}) => {
  await page.route(/\/home-es\.js\?v=/, route => route.abort());
  await page.goto("/?lang=es");
  await expect(page.getByRole("heading", {level:1})).toBeVisible();
  await expect(page.getByRole("heading", {level:1})).toHaveText("Practice Activities");
  await expect(page.getByRole("link", {name:"EN English", exact:true})).toBeVisible();
  // The words are English, so the page says so; a short Spanish notice (in Spanish) says why.
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const notice = page.locator(".zsa-home-notice");
  await expect(notice).toHaveCount(1);
  await expect(notice).toHaveAttribute("lang", "es-MX");
  await expect(notice).toContainText("No se pudo cargar la traducción al español");
  await expect(page.getByRole("link", {name:"EN English", exact:true})).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("link", {name:"ES Español", exact:true})).not.toHaveAttribute("aria-current", "true");
  // Nothing in English is marked as Spanish and no card says "(en inglés)" after an English title.
  await expect(page.locator(".zsa-home [lang=\"es-MX\"]:not(.zsa-home-notice):not(.zsa-languages a)")).toHaveCount(0);
  // Activities that have a Spanish version still open in Spanish.
  const spanishCard = page.locator(".zsa-home-card").filter({has: page.locator("[data-zsa-locale=es]")}).first();
  await expect(spanishCard.locator("h3 a")).toHaveAttribute("href", /[?&]lang=es/);
  const english = page.locator(".zsa-home-card").filter({hasNot: page.locator("[data-zsa-locale=es]")}).first();
  if (await english.count()) await expect(english.locator("h3 a")).not.toHaveAttribute("href", /lang=es/);
});
