// Search engine data for every page on activities.zornscience.org: the meta description in English and, for pages
// with a Mexican Spanish version (?lang=es), in Spanish. tools/build-seo.js writes these into each page's head with
// the canonical and hreflang links, and builds sitemap.xml and robots.txt. Edit descriptions here, never in the pages.
// Descriptions are 110 to 160 characters, plain and student-facing, and name the topic and what the student does.
// Keys are folder names; "" is the landing page. es: null = English only. sitemap: false = left out of sitemap.xml.
// spanishPending: true = the page has Spanish text that is not yet proofread, so it is listed as English only for now.
"use strict";
module.exports = {
  "osmosis-lab": {
    en: "Soak potato cores in sucrose solutions, weigh them, graph percent change in mass and find the isotonic point in this grade 9 Biology lab.",
    es: "Remoja cilindros de papa en soluciones de sacarosa, pésalos, grafica el cambio porcentual de masa y halla el punto isotónico en este laboratorio de biología."
  },
  "osmosis-equilibrium-lab": {
    en: "Count water molecules crossing a cell membrane in and out, and see why a cell stays the same size at equilibrium in this grade 9 Biology lab.",
    es: "Cuenta las moléculas de agua que entran y salen de una célula y descubre por qué no cambia de tamaño en el equilibrio en este laboratorio de biología."
  },
  "population-sampling-lab": {
    en: "Estimate hidden plant, fish and ladybug populations with quadrats and mark and recapture. Compare samples, sizes and bias in this Biology lab.",
    es: "Estima poblaciones ocultas de plantas, peces y catarinas con cuadrantes y captura y recaptura. Compara muestras, tamaños y sesgo en este laboratorio."
  },
  "mitosis-lab": {
    en: "Find dividing cells in an onion root tip under a virtual microscope. Tally the phases of mitosis and turn your counts into time in this Biology lab.",
    es: "Encuentra células en división en la punta de una raíz de cebolla con un microscopio virtual. Cuenta las fases de la mitosis y conviértelas en tiempo."
  },
  "meiosis-lab": {
    en: "Track chromosomes through meiosis, count the kinds of gametes, see how crossing over makes new allele combinations, and watch nondisjunction.",
    es: "Sigue los cromosomas en la meiosis, cuenta los tipos de gametos, mira cómo el entrecruzamiento crea combinaciones nuevas y observa la no disyunción."
  },
  "energy-pyramid-lab": {
    en: "Follow energy up a food chain with the 10 percent rule, then remove sea otters and sea stars to see a trophic cascade and a keystone species.",
    es: "Sigue la energía en una cadena alimenticia con la regla del 10 por ciento y quita nutrias y estrellas de mar para ver una cascada trófica."
  },
  "microscope-lab": {
    en: "Focus a virtual microscope on onion, cheek, Elodea and bacteria cells, measure them, find their parts, then stop one organelle in a cell model.",
    es: "Enfoca un microscopio virtual en células de cebolla, mejilla, elodea y bacterias, mídelas, halla sus partes y detén un organelo de una célula."
  },
  "homeostasis-lab": {
    en: "Watch insulin, glucagon, shivering and sweating keep blood sugar and body temperature steady, then switch off a sensor and see homeostasis fail.",
    es: "Mira cómo la insulina, el glucagón, los escalofríos y el sudor mantienen estables el azúcar en la sangre y la temperatura, y apaga un receptor."
  },
  "biomolecules-lab": {
    en: "Test known samples with Benedict's solution, iodine, biuret reagent and brown paper, then find the sugar, starch, protein and fat in three mystery foods.",
    es: "Prueba muestras conocidas con reactivo de Benedict, lugol, reactivo de Biuret y papel estraza, y descubre los nutrientes de tres alimentos misteriosos."
  },
  "enzyme-lab": {
    en: "Test what makes the enzyme catalase work best. Run a fair test of temperature or pH, measure foam, graph the optimum and see the active site denature.",
    es: "Prueba qué hace que la catalasa funcione mejor: haz una prueba justa de temperatura o pH, mide la espuma y grafica el óptimo en este laboratorio de biología."
  },
  "fruit-fly-genetics-lab": {
    en: "Breed virtual fruit flies, build Punnett squares and compare predicted ratios with simulated offspring counts in a free Biology genetics lab.",
    es: "Cruza moscas de la fruta virtuales, arma cuadros de Punnett y compara las proporciones predichas con conteos simulados en este laboratorio de genética."
  },
  "codon-lab": {
    en: "Transcribe a gene into mRNA, translate it codon by codon, then mutate the DNA and classify silent, missense, nonsense and frameshift changes.",
    es: "Transcribe un gen a ARNm, tradúcelo codón por codón y luego cambia el ADN para clasificar mutaciones silenciosas, de sentido erróneo y sin sentido."
  },
  "pedigree-lab": {
    en: "Solve family tree cases: find whether a trait is dominant, recessive or X-linked, work out genotypes and predict a child in this Biology lab.",
    es: "Resuelve casos de árboles genealógicos: decide si un rasgo es dominante, recesivo o ligado al X, deduce genotipos y predice un hijo en este laboratorio."
  },
  "natural-selection-lab": {
    en: "Explore natural selection with beetles. Compare camouflage, changing ground, variation and population size in a bilingual ZornScience Biology lab.",
    es: "Explora la selección natural con escarabajos. Compara camuflaje, suelo cambiante, variación y tamaño de población en un laboratorio de ZornScience."
  },
  "leaf-disk-lab": {
    en: "Explore photosynthesis with floating spinach leaf disks. Compare light, temperature and bicarbonate in a bilingual Biology lab from ZornScience.",
    es: "Explora la fotosíntesis con discos de espinaca que flotan. Compara luz, temperatura y bicarbonato en un laboratorio bilingüe de ZornScience."
  },
  "alka-seltzer-reaction-lab": {
    en: "Time the disappearance of the last visible solid in three Alka-Seltzer preparations. Observe bubbles and changes in bromothymol blue.",
    es: "Mide cuándo desaparece el sólido de una tableta entera de Alka-Seltzer, 4 trozos y una tableta en polvo. Observa las burbujas y el color del AZB."
  },
  "btb-carbon-cycle-lab": {
    en: "Does spinach add or remove carbon dioxide? Predict, then watch three BTB tubes change over 24 hours in this free Biology virtual lab.",
    es: "¿La espinaca agrega o quita dióxido de carbono? Predice y observa cómo cambian tres tubos con azul de bromotimol durante 24 horas en este laboratorio virtual."
  },
  "yeast-fermentation-lab": {
    en: "Feed yeast glucose, table sugar, sweetener and starch, measure the balloons, and graph where fermentation levels off in this Biology virtual lab.",
    es: "Alimenta a la levadura con distintos azúcares, mide los globos y grafica dónde se nivela la fermentación en este laboratorio virtual de biología."
  },
  "": {
    en: "Free interactive chemistry and physics activities from ZornScience: virtual labs, simulations, AP Chemistry review and ACT practice, no login needed.",
    es: "Actividades interactivas gratuitas de química y física de ZornScience: laboratorios virtuales, simulaciones, repaso de Química AP y práctica para el ACT."
  },
  "act": {
    en: "Free ACT practice with original English, Math, Reading and Science questions, score estimates and tips for the skills you missed, from ZornScience.",
    es: null
  },
  "act-question-generator": {
    en: "Practice one ACT-style question at a time. Choose English, Math, or Science from 1,200 original questions, with answers and explanations.",
    es: null
  },
  "apchem-unit1-practice": {
    en: "Catch up on AP Chemistry Unit 1 with 48 original questions, instant explanations, and English or Spanish practice from ZornScience.",
    es: "Ponte al corriente con la unidad 1 de Química AP: 48 preguntas originales con explicaciones inmediatas, en español o inglés, de ZornScience."
  },
  "apchem-unit2-practice": {
    en: "Catch up on AP Chemistry Unit 2 with 42 original questions, instant explanations, and English or Spanish practice from ZornScience.",
    es: "Ponte al corriente con la unidad 2 de Química AP: 42 preguntas originales con explicaciones inmediatas, en español o inglés, de ZornScience."
  },
  "apchem-unit3-practice": {
    en: "Catch up on AP Chemistry Unit 3 with 78 original questions, instant explanations, and English or Spanish practice from ZornScience.",
    es: "Ponte al corriente con la unidad 3 de Química AP: 78 preguntas originales con explicaciones inmediatas, en español o inglés, de ZornScience."
  },
  "apchem-unit4-practice": {
    en: "Catch up on AP Chemistry Unit 4 with 54 original questions, instant explanations, and English or Spanish practice from ZornScience.",
    es: "Ponte al corriente con la unidad 4 de Química AP: 54 preguntas originales con explicaciones inmediatas, en español o inglés, de ZornScience."
  },
  "apchem-unit5-practice": {
    en: "Catch up on AP Chemistry Unit 5 with 66 original questions, instant explanations, and English or Spanish practice from ZornScience.",
    es: "Ponte al corriente con la unidad 5 de Química AP: 66 preguntas originales con explicaciones inmediatas, en español o inglés, de ZornScience."
  },
  "apchem-unit6-practice": {
    en: "Catch up on AP Chemistry Unit 6 with 54 original questions, instant explanations, and English or Spanish practice from ZornScience.",
    es: "Ponte al corriente con la unidad 6 de Química AP: 54 preguntas originales con explicaciones inmediatas, en español o inglés, de ZornScience."
  },
  "apchem-unit7-practice": {
    en: "Catch up on AP Chemistry Unit 7 with 72 original questions, instant explanations, and English or Spanish practice from ZornScience.",
    es: "Ponte al corriente con la unidad 7 de Química AP: 72 preguntas originales con explicaciones inmediatas, en español o inglés, de ZornScience."
  },
  "apchem-unit8-practice": {
    en: "Catch up on AP Chemistry Unit 8 with 66 original questions, instant explanations, and English or Spanish practice from ZornScience.",
    es: "Ponte al corriente con la unidad 8 de Química AP: 66 preguntas originales con explicaciones inmediatas, en español o inglés, de ZornScience."
  },
  "apchem-unit9-practice": {
    en: "Catch up on AP Chemistry Unit 9 with 66 original questions, instant explanations, and English or Spanish practice from ZornScience.",
    es: "Ponte al corriente con la unidad 9 de Química AP: 66 preguntas originales con explicaciones inmediatas, en español o inglés, de ZornScience."
  },
  "atwood-machine": {
    en: "Explore Newton’s second law with a realistic ideal Atwood machine, adjustable brass masses and live force and acceleration vectors.",
    es: "Explora la segunda ley de Newton con una máquina de Atwood ideal y realista, masas de latón ajustables y vectores de fuerza y aceleración en vivo."
  },
  "beers-law-lab": {
    en: "Measure standards with a virtual spectrophotometer, build a Beer's law calibration curve, and find the concentration of a random unknown, from ZornScience.",
    es: "Mide estándares con un espectrofotómetro virtual, construye una curva de calibración de la ley de Beer y calcula la concentración de una muestra desconocida."
  },
  "calorimetry-lab": {
    en: "Measure heat transfer with heated metals and acid-base neutralization, live temperature traces, and energy-balance calculations.",
    es: "Mide la transferencia de calor con metales calientes y neutralización ácido-base, curvas de temperatura en vivo y cálculos de balance de energía."
  },
  "check": {
    en: "Check the completion codes students paste into Google Classroom. Runs in your browser; nothing is sent anywhere.",
    es: null
  },
  "chemical-bonding-lab": {
    en: "Investigate four unknown solids with realistic lab equipment. Compare conductivity, melting, solubility and malleability to explore chemical bonding.",
    es: "Investiga cuatro sólidos desconocidos con equipo de laboratorio realista. Compara conductividad, fusión, solubilidad y maleabilidad para inferir el enlace."
  },
  "circuit-builder": {
    en: "Build circuits with batteries, wires, resistors, switches and bulbs, then probe voltage and current with a multimeter, from ZornScience.",
    es: "Construye circuitos con baterías, cables, resistencias, interruptores y focos, y luego mide el voltaje y la corriente con un multímetro."
  },
  "collision-carts": {
    en: "Explore conservation of momentum with realistic dynamics carts, elastic and inelastic collisions, and live velocity and momentum vectors.",
    es: "Explora la conservación del momento con carritos dinámicos realistas, choques elásticos e inelásticos y vectores de velocidad y momento en vivo."
  },
  "electrochemistry-lab": {
    en: "Build galvanic and electrolytic cells from metal half-cells, trace electron flow through the circuit, and calculate standard cell potentials.",
    es: "Construye celdas galvánicas y electrolíticas con semiceldas metálicas, sigue el flujo de electrones y calcula potenciales estándar de celda."
  },
  "series-plating-lab": {
    en: "Run copper and silver plating cells in series, follow the same charge to moles and grams with Faraday's law, and compare the masses deposited.",
    es: "Pon a funcionar celdas de cobre y plata en serie, sigue la misma carga hasta moles y gramos con la ley de Faraday y compara las masas depositadas."
  },
  "equilibrium-k-lab": {
    en: "Write K expressions, compare Q with K to predict the shift, solve ICE tables, and explore molar solubility and the common-ion effect with Ksp.",
    es: "Escribe expresiones de K, compara Q con K para predecir el desplazamiento, resuelve tablas ICE y explora la solubilidad molar y el ion común con Ksp."
  },
  "equilibrium-lab": {
    en: "Explore Le Chatelier’s principle with concentration, volume and temperature changes, live concentration graphs, and Kc and Qc.",
    es: "Explora el principio de Le Châtelier con cambios de concentración, volumen y temperatura, gráficas de concentración en vivo, Kc y Qc."
  },
  "equilibrium-thermo-lab": {
    en: "Choose a ZornScience chemistry lab: the Equilibrium Sandbox for Le Chatelier’s principle, or the Calorimetry and Enthalpy Lab for heat transfer.",
    es: "Elige un laboratorio de química de ZornScience: el Explorador del equilibrio o el Laboratorio de calorimetría y entalpía para la transferencia de calor.",
    sitemap: false
  },
  "elevator-lab": {
    en: "Ride an elevator on a bathroom scale. Predict each reading and find out whether velocity or acceleration sets it in this Physics virtual lab.",
    es: "Viaja en un elevador sobre una báscula de baño. Predice cada lectura y descubre si la velocidad o la aceleración la determina en este laboratorio virtual."
  },
  "equipotential-lab": {
    en: "Explore electric potential with movable point charges, a virtual voltmeter, smooth equipotential lines and electric field vectors.",
    es: "Explora el potencial eléctrico con cargas puntuales móviles, un voltímetro virtual, líneas equipotenciales suaves y vectores de campo eléctrico."
  },
  "faraday-lab": {
    en: "Drop a neodymium magnet through copper and plastic tubes, reveal eddy currents and induced magnetic fields, and see Lenz’s law slow the fall.",
    es: "Deja caer un imán de neodimio por tubos de cobre y de plástico, muestra las corrientes de Foucault y los campos inducidos, y ve cómo Lenz frena la caída."
  },
  "flame-test-lab": {
    en: "Explore the flame colors of eight metal salts and a mystery sample in the ZornScience virtual flame test lab, then identify the unknown metal.",
    es: "Explora los colores de llama de ocho sales metálicas y una muestra desconocida en el laboratorio virtual de prueba de la llama e identifica el metal."
  },
  "free-response-coach": {
    en: "Practice free-response questions in chemistry, biology and physics: write an answer, score it one point at a time with sample answers, then fix it.",
    es: "Practica preguntas de respuesta libre de química, biología y física: escribe una respuesta, califícala punto por punto y corrige lo que le falta."
  },
  "free-energy-lab": {
    en: "Predict entropy changes, explore Gibbs free energy and temperature, link ΔG° with K, and compare kinetic control, dissolving and coupled reactions.",
    es: "Predice cambios de entropía, explora la energía libre de Gibbs y la temperatura, relaciona ΔG° con K y compara el control cinético y las reacciones acopladas."
  },
  "gas-discharge-lab": {
    en: "Turn on hydrogen, helium, neon, mercury and sodium discharge tubes, read their line spectra and identify two unknown gases in this Chemistry virtual lab.",
    es: "Enciende tubos de descarga de hidrógeno, helio, neón, mercurio y sodio, lee sus espectros de líneas e identifica dos gases desconocidos."
  },
  "fluid-flow-lab": {
    en: "Time dye in a narrowing pipe, read standpipes and drain a tank to test continuity, Bernoulli's equation and Torricelli's theorem in this Physics virtual lab.",
    es: "Mide el colorante en una tubería que se angosta, lee los tubos manométricos y vacía un tanque para probar continuidad, Bernoulli y Torricelli."
  },
  "torque-rotation-lab": {
    en: "Balance a meter stick, spin a rotor with a falling mass and race rolling objects to test torque, τ = Iα and rolling energy in this Physics virtual lab.",
    es: "Equilibra una regla de un metro, gira un rotor con una masa que cae y haz rodar objetos para probar torca, τ = Iα y energía al rodar."
  },
  "angular-momentum-lab": {
    en: "Spin a wheel with a measured pull, pull masses in on a turntable and drop rings on it to test angular impulse and momentum in this Physics virtual lab.",
    es: "Haz girar una rueda con un jalón medido, acerca masas al eje de una tornamesa y deja caer anillos sobre ella para probar el impulso y el momento angular."
  },
  "circular-gravity-lab": {
    en: "Whirl a puck on an air table, send a cart around a loop and time a satellite to test centripetal force and gravity in this Physics virtual lab.",
    es: "Haz girar un disco en una mesa de aire, manda un carrito por un rizo y mide la órbita de un satélite para probar la fuerza centrípeta y la gravitación."
  },
  "mission-planner": {
    en: "Plan a space mission: choose when and how hard to burn, launch from Earth orbit, and try to reach the Moon or Mars with real gravity and real dates.",
    es: "Planea una misión espacial: elige cuándo y con qué fuerza encender el motor e intenta llegar a la Luna o a Marte con gravedad y fechas reales."
  },
  "hardy-weinberg-lab": {
    en: "Count flowers to find allele frequencies, watch a garden reach Hardy-Weinberg equilibrium and test fields with chi-square in this Biology virtual lab.",
    es: "Cuenta flores para encontrar frecuencias alélicas, observa un jardín llegar al equilibrio de Hardy-Weinberg y pon a prueba campos con chi cuadrada."
  },
  "water-potential-lab": {
    en: "Soak dialysis bags, count plasmolyzed onion cells, time a transpiring shoot and count stomata to test water potential in this Biology virtual lab.",
    es: "Remoja bolsas de diálisis, cuenta células de cebolla plasmolizadas, mide la transpiración de una rama y cuenta estomas para probar el potencial hídrico."
  },
  "population-growth-lab": {
    en: "Grow duckweed and yeast, follow a deer herd to carrying capacity and sort density-dependent factors in this Biology virtual lab on population growth.",
    es: "Haz crecer lenteja de agua y levadura, sigue una manada de venados hasta la capacidad de carga y clasifica los factores dependientes de la densidad."
  },
  "chi-square-genetics-lab": {
    en: "Count an F2 ear of corn, sort fruit fly test crosses and map three linked genes, testing each cross with chi-square in this Biology virtual lab.",
    es: "Cuenta una mazorca F2, clasifica cruzas de prueba de moscas de la fruta y haz el mapa de tres genes ligados con la prueba de chi cuadrada."
  },
  "gel-electrophoresis-lab": {
    en: "Run a DNA gel, size fragments with a standard curve, map a plasmid's restriction sites and match a DNA fingerprint in this Biology virtual lab.",
    es: "Corre un gel de ADN, mide fragmentos con una curva estándar, haz el mapa de restricción de un plásmido y compara perfiles de ADN."
  },
  "work-energy-lab": {
    en: "Launch a cart with a spring, slide a block over sandpaper and time a motor to test kinetic energy, work, thermal energy and power in this Physics virtual lab.",
    es: "Lanza un carrito con un resorte, desliza un bloque sobre una lija y mide un motor para probar energía cinética, trabajo, energía térmica y potencia."
  },
  "photoelectric-lab": {
    en: "Shine light on metal plates, find the threshold frequency of an unknown metal and the kinetic energy of its electrons in this Chemistry virtual lab.",
    es: "Haz brillar luz sobre placas de metal y encuentra la frecuencia umbral de un metal desconocido y la energía cinética de sus electrones."
  },
  "gas-lab": {
    en: "Move a piston, heat and add gas, and watch particles hit the walls. Graph the gas laws, compare speed distributions, and test real gases.",
    es: "Mueve un pistón, calienta y agrega gas, y observa cómo las partículas chocan con las paredes. Grafica las leyes de los gases y prueba gases reales."
  },
  "gas-laws": {
    en: "Explore Boyle’s, Charles’s, Gay-Lussac’s and Avogadro’s laws with a particle model, locked variables and a live graph, from ZornScience.",
    es: "Explora las leyes de Boyle, Charles, Gay-Lussac y Avogadro con un modelo de partículas, variables fijas y una gráfica en vivo, de ZornScience."
  },
  "gravimetric-lab": {
    en: "Identify an unknown metal carbonate in a virtual gravimetric analysis lab: precipitate, filter, wash and dry calcium carbonate to constant mass.",
    es: "Identifica un carbonato metálico desconocido en un análisis gravimétrico virtual: precipita, filtra, lava y seca el carbonato de calcio a masa constante."
  },
  "hookes-law-lab": {
    en: "Explore spring extension and simple harmonic motion with slotted masses, a virtual ruler, and a live position graph.",
    es: "Explora el estiramiento de un resorte y el movimiento armónico simple con masas ranuradas, una regla virtual y una gráfica de posición en vivo."
  },
  "inclined-plane": {
    en: "Raise a wooden ramp until the block slips. Explore static and kinetic friction with realistic apparatus and a live free body diagram.",
    es: "Levanta una rampa de madera hasta que el bloque se deslice. Explora la fricción estática y cinética con un diagrama de cuerpo libre en vivo."
  },
  "iodine-clock-lab": {
    en: "Prepare and mix an iodine clock reaction. Explore concentration, temperature, and a 20-second challenge on a realistic virtual lab bench.",
    es: "Prepara y mezcla una reacción de reloj de yodo. Explora la concentración, la temperatura y un reto de 20 segundos en una mesa de laboratorio virtual."
  },
  "ion-charge-trainer": {
    en: "Practice predicting the charges of common ions: find valence electrons, decide what changes, and check your reasoning with hints and feedback.",
    es: "Practica cómo predecir la carga de los iones comunes: encuentra los electrones de valencia, decide qué cambia y revisa tu razonamiento con pistas."
  },
  "ionic-reactions": {
    en: "Choose synthesis, decomposition, single replacement or double replacement practice, then predict products and balance equations, from ZornScience.",
    es: "Elige práctica de síntesis, descomposición, sustitución simple o sustitución doble, y luego predice los productos y balancea las ecuaciones."
  },
  "kinetics-lab": {
    en: "Watch particles collide in a box. Change temperature, concentration, surface area, pressure or activation energy, add a catalyst, and see the rate respond.",
    es: "Observa cómo chocan las partículas. Cambia la temperatura, la concentración, el área superficial o la presión, agrega un catalizador y ve la velocidad."
  },
  "initial-rates-lab": {
    en: "Plan initial-rate trials that tell two rate laws apart, then find reaction orders and the rate constant k with units in this Chemistry virtual lab.",
    es: "Planea ensayos de velocidad inicial que distingan dos leyes de velocidad y encuentra los órdenes de reacción y la constante de velocidad k con sus unidades."
  },
  "lewis-vsepr": {
    en: "Build Lewis structures step by step and predict molecular shape, bond angle and polarity with hints and feedback.",
    es: "Construye estructuras de Lewis paso a paso y predice la forma molecular, el ángulo de enlace y la polaridad con pistas y retroalimentación."
  },
  "limiting-reactant": {
    en: "Pick starting moles of two reactants, watch molecules pair up into products, and see the excess reactant left over when the limiting one runs out.",
    es: "Elige los moles iniciales de dos reactivos, observa cómo forman productos y ve qué reactivo sobra cuando se acaba el reactivo limitante."
  },
  "freezing-point-lab": {
    en: "Cool pure water and sugar, salt and calcium chloride solutions, read each freezing point from a cooling curve, and connect the drop to dissolved particles.",
    es: "Enfría agua pura y soluciones de azúcar, sal y cloruro de calcio, lee cada punto de congelación y relaciona el descenso con las partículas disueltas."
  },
  "ion-ratio-lab": {
    en: "Move valence electrons and fit paper-cutout ions together to build neutral ionic compounds, then predict their formulas in this Chemistry virtual lab.",
    es: "Pasa electrones de valencia y junta recortes de iones para armar compuestos iónicos neutros. Luego predice sus fórmulas en este laboratorio virtual de Química."
  },
  "crucible-oxide-lab": {
    en: "Burn magnesium or heat tin in a crucible to constant mass, find the oxygen by difference and work out the formula of the oxide in this Chemistry lab.",
    es: "Quema magnesio o calienta estaño en un crisol hasta masa constante, halla el oxígeno por diferencia y obtén la fórmula del óxido en este laboratorio."
  },
  "metals-reactivity-lab": {
    en: "Time how fast lithium, sodium, potassium, magnesium and aluminum react, then explain the trends with Coulomb's law in this Chemistry virtual lab.",
    es: "Mide cuánto tardan en reaccionar el litio, el sodio, el potasio, el magnesio y el aluminio, y explica las tendencias con la ley de Coulomb."
  },
  "liquid-properties-lab": {
    en: "Count drops on a penny, time evaporation with a temperature probe and mix liquids with water, then explain the results with intermolecular forces.",
    es: "Cuenta gotas sobre una moneda, mide la evaporación con un sensor de temperatura y mezcla líquidos con agua; luego explica los resultados con las FIM."
  },
  "molar-volume-lab": {
    en: "Collect hydrogen from magnesium over water, correct it to STP and compare its molar volume with 22.4 L/mol in this Chemistry virtual lab.",
    es: "Recolecta sobre agua el hidrógeno del magnesio, corrígelo a TPE y compara su volumen molar con 22.4 L/mol en este laboratorio virtual."
  },
  "water-safe-lab": {
    en: "Turn the copper limit into mol/L, make standards by dilution, test four taps and use the dilution factor to decide which water is safe.",
    es: "Convierte a mol/L el límite de cobre, prepara estándares por dilución, analiza cuatro llaves y usa el factor de dilución para decidir qué agua es segura."
  },
  "building-elements-lab": {
    en: "Build atoms from hydrogen to krypton, fill orbital diagrams with the Aufbau principle and Hund's rule, and write electron configurations and noble gas notation.",
    es: "Construye átomos del hidrógeno al kriptón, llena diagramas de orbitales con el principio de Aufbau y la regla de Hund y escribe configuraciones electrónicas."
  },
  "mixture-sorting-lab": {
    en: "Let six unknown mixtures stand, filter them and shine a light through them, then sort them into solutions, colloids and suspensions.",
    es: "Deja reposar seis mezclas desconocidas, fíltralas y haz pasar un haz de luz; luego clasifícalas en soluciones, coloides y suspensiones."
  },
  "isotope-lab": {
    en: "Weigh and sort atoms of a made-up element by isotope, find percent abundance and calculate average atomic mass in this free Chemistry virtual lab.",
    es: "Pesa y clasifica átomos de un elemento ficticio por isótopo, halla la abundancia porcentual y calcula la masa atómica promedio en este laboratorio virtual."
  },
  "metals-lab": {
    en: "Investigate three unknown solids with realistic lab equipment. Explore luster, malleability, conductivity, and reactions with hydrochloric acid.",
    es: "Investiga tres sólidos desconocidos con equipo de laboratorio realista. Explora su brillo, maleabilidad, conductividad y reacción con ácido clorhídrico."
  },
  "molar-mass-trap-lab": {
    en: "Compare how four liquids spread on wax paper, time a falling steel shot, and mix liquid pairs to explain the Molar Mass Trap with evidence.",
    es: "Compara cómo se extienden cuatro líquidos en papel encerado, mide la caída de un perdigón y mezcla pares para explicar la trampa de la masa molar."
  },
  "net-ionic-lab": {
    en: "Mix ten pairs of reagents on a virtual lab bench and observe precipitates, metal displacement and mixtures with no visible reaction.",
    es: "Mezcla diez pares de reactivos en una mesa de laboratorio virtual y observa precipitados, desplazamiento de metales y mezclas sin reacción visible."
  },
  "nuclear-stability": {
    en: "Add protons and neutrons to build a nucleus. See when it is stable, when it is radioactive, and when it becomes a new element on the band of stability.",
    es: "Agrega protones y neutrones para construir un núcleo. Observa cuándo es estable, cuándo es radiactivo y cuándo forma otro elemento en la banda de estabilidad."
  },
  "pendulum-lab": {
    en: "Explore oscillations and energy with a realistic pendulum apparatus on Earth, the Moon, Jupiter and in zero gravity.",
    es: "Explora las oscilaciones y la energía con un péndulo realista en la Tierra, la Luna, Júpiter y en gravedad cero, con energía cinética y potencial."
  },
  "periodic-table": {
    en: "An interactive periodic table of all 118 elements with heatmaps for atomic radius, electronegativity and ionization energy, from ZornScience.",
    es: "Una tabla periódica interactiva de los 118 elementos con mapas de color del radio atómico, la electronegatividad y la energía de ionización."
  },
  "sticker-price-vs-your-price": {
    en: "Compare up to four colleges: sticker price, grants and scholarships, net price and a four-year estimate. Loans shown apart. Nothing is saved.",
    es: "Compara hasta cuatro universidades: precio de lista, becas y subvenciones, precio neto y estimación a cuatro años. Los préstamos van aparte. Nada se guarda."
  },
  "cosmology-model": {
    en: "Model the scale factor of the universe with the Friedmann equation. Change matter, radiation and dark energy to see its age and future. Nothing is saved.",
    es: "Modela el factor de escala del universo con la ecuación de Friedmann. Cambia materia, radiación y energía oscura y mira su edad y su futuro. Nada se guarda."
  },
  "deadline-decoder": {
    en: "Decode Early Action, Early Decision, Regular, rolling and priority deadlines. See which are binding and what to do by when. Nothing is saved.",
    es: "Decodifica las fechas de Acción Temprana, Decisión Temprana, Regular y admisión continua. Mira cuáles son vinculantes y qué hacer y para cuándo. Nada se guarda."
  },
  "test-study-planner": {
    en: "Make a study plan for your science test. Pick units, a date and your free time, and get daily steps with lessons, videos and practice. No account.",
    es: "Haz un plan de estudio para tu examen de ciencias. Elige unidades, fecha y tiempo libre y recibe pasos diarios con lecciones, videos y práctica."
  },
  "lab-report-builder": {
    en: "Write a lab report from your own data, one step at a time: claim, evidence and reasoning, sentence frames, and a copy for Google Docs. No account.",
    es: "Escribe un reporte de laboratorio con tus propios datos, paso a paso: afirmación, evidencia y razonamiento, con marcos de oración. Sin cuenta."
  },
  "recall-check": {
    en: "A two minute Recall Check for the end of a lesson: write what you remember, compare it with the Big Ideas and fix what you missed. Nothing is saved.",
    es: "Un repaso de dos minutos al final de la lección: escribe lo que recuerdas, compáralo con las ideas clave y corrige lo que se te olvidó. Nada se guarda."
  },
  "test-policy-checker": {
    en: "See the ACT and SAT policy of every public four-year university for fall 2027 on a US map, with links to each school's own admissions page.",
    es: "Consulta en un mapa la política del ACT y el SAT de cada universidad pública de cuatro años para el otoño de 2027, con enlaces a cada universidad."
  },
  "periodic-trends": {
    en: "Practice periodic trends: compare atomic radius, electronegativity and first ionization energy for pairs of elements, from ZornScience.",
    es: "Practica las tendencias periódicas: compara el radio atómico, la electronegatividad y la primera energía de ionización de pares de elementos."
  },
  "ph-buffer-lab": {
    en: "Explore pH, design buffers from conjugate pairs, and compare buffer capacity with water using a live graph in the ZornScience pH and Buffer Lab.",
    es: "Explora el pH, prepara soluciones amortiguadoras con pares conjugados y compara su capacidad con la del agua en una gráfica en vivo, de ZornScience."
  },
  "physics-graphing-lab": {
    en: "Predict, observe and explain one-dimensional motion with a moving cart and linked position, velocity and acceleration graphs, from ZornScience.",
    es: "Predice, observa y explica el movimiento en una dimensión con un carrito y gráficas enlazadas de posición, velocidad y aceleración, de ZornScience."
  },
  "polyatomic-ion-trainer": {
    en: "Learn polyatomic ion names, formulas and charges. Flip flashcards or take an untimed quiz with an optional 20-second challenge, then review your misses.",
    es: "Aprende nombres, fórmulas y cargas de iones poliatómicos. Usa tarjetas o un cuestionario sin límite de tiempo, con reto opcional de 20 segundos."
  },
  "projectile-lab": {
    en: "Fire a cannon from any height, angle and speed, and watch live velocity and acceleration vectors on the projectile, from ZornScience.",
    es: "Dispara un cañón desde cualquier altura, ángulo y rapidez, y observa los vectores de velocidad y aceleración del proyectil en vivo, de ZornScience."
  },
  "qs-dimensional-analysis-practice": {
    en: "Practice dimensional analysis with new numbers every set: chain factors, convert rates and densities, and cube units, with feedback in English or Spanish.",
    es: "Practica el análisis dimensional con números nuevos en cada serie: encadena factores, convierte razones de cambio y densidades, y eleva unidades al cubo."
  },
  "qs-direct-and-inverse-relationships-practice": {
    en: "Practice direct and inverse relationships with new data every set: classify tables, use the ratio and product tests, and predict values, in English or Spanish.",
    es: "Practica relaciones directas e inversas con datos nuevos en cada serie: clasifica tablas, encuentra la constante y predice valores, con retroalimentación."
  },
  "qs-exponents-and-logarithms-practice": {
    en: "Practice exponents and logarithms with new numbers every set: exponent rules, scientific notation, logs of powers of ten and pH, with instant feedback.",
    es: "Practica exponentes y logaritmos con números nuevos en cada serie: reglas de exponentes, notación científica, logaritmos y pH, con retroalimentación inmediata."
  },
  "qs-metric-prefixes-practice": {
    en: "Practice metric prefixes from mega to nano with new numbers every set: meanings, the prefix ladder and conversions, with feedback in English or Spanish.",
    es: "Practica los prefijos métricos de mega a nano con números nuevos en cada serie: significados, escalera de prefijos y conversiones, con retroalimentación."
  },
  "qs-percent-error-and-percent-change-practice": {
    en: "Practice percent error and percent change with new numbers every set: accepted value on the bottom, sign kept, instant feedback in English or Spanish.",
    es: "Practica el error porcentual y el cambio porcentual con números nuevos en cada serie: el valor aceptado va abajo y el signo se conserva."
  },
  "qs-percents-practice": {
    en: "Practice percents with new numbers every set: decimals, percent of a whole, percent composition and percent yield, with instant feedback in English or Spanish.",
    es: "Practica porcentajes con números nuevos en cada serie: decimales, porcentaje de un total, composición porcentual y rendimiento porcentual."
  },
  "qs-ratios-and-proportions-practice": {
    en: "Practice ratios and proportions with new numbers every set: write and simplify ratios, solve proportions and use mole ratios, with instant feedback.",
    es: "Practica relaciones y proporciones con números nuevos en cada serie: escribe y simplifica relaciones, resuelve proporciones y usa relaciones molares."
  },
  "qs-reading-formulas-practice": {
    en: "Practice reading science formulas: what each letter means, implied multiplication, constants, subscripts and Δ as final minus initial, with instant feedback.",
    es: "Practica la lectura de fórmulas: qué significa cada letra, la multiplicación implícita, las constantes, los subíndices y Δ como final menos inicial."
  },
  "qs-rearranging-equations-practice": {
    en: "Practice solving formulas for one variable: opposite operations on both sides, steps undone in reverse order, then substitute and calculate.",
    es: "Practica el despeje de fórmulas: operaciones opuestas en ambos lados, pasos deshechos en orden inverso, y luego sustituye y calcula con retroalimentación."
  },
  "qs-scientific-notation-practice": {
    en: "Practice scientific notation with new numbers every set: convert big and small numbers both ways and read the exponent. Instant feedback in English or Spanish.",
    es: "Practica la notación científica con números nuevos en cada serie: convierte números grandes y pequeños en ambos sentidos e interpreta el exponente."
  },
  "qs-significant-figures-practice": {
    en: "Practice significant figures with new numbers every set: count them, round, and use the rules for calculations, with instant feedback in English or Spanish.",
    es: "Practica cifras significativas con números nuevos en cada serie: cuéntalas, redondea y usa las reglas de los cálculos, con retroalimentación inmediata."
  },
  "qs-substituting-with-units-practice": {
    en: "Practice substituting with units: units that cancel, converting to kg, m and s first, named units N and J, and kelvin for gases, with new numbers every set.",
    es: "Practica la sustitución con unidades: unidades que se cancelan, conversión a kg, m y s, las unidades N y J, y kelvin para los gases, con números nuevos."
  },
  "qs-trigonometry-basics-practice": {
    en: "Practice right triangle trigonometry with new numbers every set: name the sides, use SOH CAH TOA, and find sides and angles, with instant feedback.",
    es: "Practica trigonometría del triángulo rectángulo con números nuevos en cada serie: identifica los lados, usa SOH CAH TOA y calcula lados y ángulos."
  },
  "qs-unit-conversions-practice": {
    en: "Practice unit conversions with one exact factor: choose it, set it up so units cancel, and keep significant figures, with feedback in English or Spanish.",
    es: "Practica conversiones de unidades con un factor exacto: elígelo, plantéalo para que las unidades se cancelen y conserva las cifras significativas."
  },
  "qs-vectors-practice": {
    en: "Practice vectors with new numbers every set: scalars and vectors, adding in a line and at right angles, and components, with instant feedback.",
    es: "Practica vectores con números nuevos en cada serie: escalares y vectores, suma en una línea y perpendicular, y componentes, con retroalimentación inmediata."
  },
  "reaction-energy-lab": {
    en: "Build energy diagrams, explore heating and cooling curves, and calculate reaction enthalpy with stoichiometry, bonds, formation data and Hess's law.",
    es: "Construye diagramas de energía, explora curvas de calentamiento y enfriamiento y calcula la entalpía de reacción con enlaces, formación y la ley de Hess."
  },
  "redox-coach": {
    en: "Balance redox half-reactions one step at a time in acidic or basic media with manual atom balancing, electron transfer and cancellation.",
    es: "Balancea semirreacciones redox paso a paso en medio ácido o básico, con balanceo manual de átomos, transferencia de electrones y cancelación."
  },
  "scientific-calculator": {
    en: "Build calculator confidence with a free scientific calculator and six guided exercises on scientific notation, order of operations and more.",
    es: "Gana confianza con una calculadora científica gratuita y seis ejercicios guiados sobre notación científica, orden de las operaciones y más."
  },
  "snells-law-lab": {
    en: "Explore Snell’s law with a realistic laser, optical blocks, a snapping protractor, and total internal reflection.",
    es: "Explora la ley de Snell con un láser realista, bloques ópticos, un transportador con ajuste automático y la reflexión interna total."
  },
  "solutions-lab": {
    en: "Make solutions in a volumetric flask, dilute stock solutions with a pipet, and read solubility curves to compare saturated and unsaturated solutions.",
    es: "Prepara soluciones en un matraz aforado, diluye soluciones concentradas con una pipeta y lee curvas de solubilidad para comparar soluciones."
  },
  "standing-waves-lab": {
    en: "Create harmonics on a vibrating string, change its tension, and use a synchronized strobe and ruler to measure node spacing and wavelength.",
    es: "Crea armónicos en una cuerda que vibra, cambia su tensión y usa una luz estroboscópica y una regla para medir la distancia entre nodos."
  },
  "stoichiometry-coach": {
    en: "Build conversion factors, cancel units and solve stoichiometry problems from grams to moles to grams with guided feedback, from ZornScience.",
    es: "Construye factores de conversión, cancela unidades y resuelve problemas de estequiometría de gramos a moles a gramos con retroalimentación guiada."
  },
  "stoichiometry-yield-lab": {
    en: "React copper(II) chloride with aluminum or iron, find the limiting reactant and theoretical yield, then dry the copper to constant mass for the percent yield.",
    es: "Haz reaccionar cloruro de cobre(II) con aluminio o hierro, encuentra el reactivo limitante y el rendimiento teórico, y seca el cobre hasta masa constante."
  },
  "photo-measurer": {
    en: "Measure a photo of your lab work: tap a chromatography strip for Rf values, or compare colors to estimate a concentration. Photos stay on your device.",
    es: "Mide una foto de tu laboratorio: toca una tira de cromatografía para obtener valores de Rf o compara colores para estimar una concentración."
  },
  "titration-lab": {
    en: "Titrate strong and weak acids and bases with a virtual burette and indicators, then connect the pH curve to the equivalence point and pKa.",
    es: "Titula ácidos y bases fuertes y débiles con una bureta virtual e indicadores, y relaciona la curva de pH con el punto de equivalencia y el pKa."
  },
  "trials-error-bars": {
    en: "Turn repeated trials into a mean, standard deviation, standard error and error bars, then straighten a curve to read its slope with units.",
    es: "Convierte ensayos repetidos en media, desviación estándar, error estándar y barras de error, y endereza una curva para leer su pendiente con unidades."
  },
  "uncertainty-calculator": {
    en: "Find the uncertainty of your lab answer step by step. Enter readings with their ±, see which one matters most, and round it for your lab report.",
    es: "Encuentra la incertidumbre de tu respuesta paso a paso. Escribe tus lecturas con su ±, mira cuál importa más y redondea para tu reporte."
  },
  "video-analysis-lab": {
    en: "Mark a ball frame by frame in a falling-ball or rolling-ball video, set the scale with a ruler, and fit the graphs to measure g and velocity.",
    es: "Marca una pelota cuadro por cuadro en un video de caída libre o de un proyectil, calibra la escala con una regla y ajusta las gráficas para medir g."
  },
  "virtual-lab-graphing": {
    en: "Turn your lab data into a scatter plot with a line of best fit. Label axes, explore slope, and download a graph for your lab write-up.",
    es: "Convierte tus datos de laboratorio en una gráfica de dispersión con línea de mejor ajuste. Rotula los ejes, explora la pendiente y descarga tu gráfica."
  }
};
