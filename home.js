(function () {
  "use strict";
  // Landing page: every English string with its Mexican Spanish translation, for shared/zsa-i18n.js. English is the
  // default and the fallback. Activity names match each activity's own Spanish title, and topic names follow the
  // Style Kit's official lesson titles where one exists. An activity that opens in English (see shared/zsa-locales.js)
  // has " (en inglés)" inside its link in Spanish, as does the teacher-only code checker.
  var root = document.querySelector('[data-zsa-activity="home"]');
  if (!root) return;
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  var copy = {title:"Practice Activities", es:{
  "Natural Selection": "Selección natural",
  "Natural Selection Lab": "Laboratorio de selección natural",
  "Watch beetle populations change across generations. Compare camouflage, a changing environment, variation and population size.": "Observa cómo cambian las poblaciones de escarabajos entre generaciones. Compara el camuflaje, un ambiente cambiante, la variación y el tamaño de la población.",
  "Biology labs": "Laboratorios de biología",
  "Photosynthesis": "Fotosíntesis",
  "Enzymes": "Enzimas",
  "Enzyme Activity Lab": "Laboratorio de actividad enzimática",
  "Set up a fair test of how temperature or pH affects catalase. Measure the foam, graph the optimum and watch the active site lose its shape.": "Prepara una prueba justa de cómo la temperatura o el pH afectan a la catalasa. Mide la espuma, grafica el óptimo y observa cómo el sitio activo pierde su forma.",
  "BTB Carbon Cycle Lab": "Laboratorio del ciclo del carbono con azul de bromotimol",
  "Predict how spinach changes carbon dioxide. Set up light, dark and control tubes with bromothymol blue and watch 24 hours of color change.": "Predice cómo la espinaca cambia el dióxido de carbono. Prepara tubos con luz, oscuridad y control con azul de bromotimol y observa 24 horas de cambio de color.",
  "Surface area": "Área superficial",
  "The Alka-Seltzer Reaction": "La reacción del Alka-Seltzer",
  "Compare how long a whole tablet, four pieces and crushed powder take to disappear. Record your observations on your worksheet.": "Compara cuánto tardan en desaparecer una tableta entera, 4 trozos y una tableta triturada en polvo. Anota lo que observas en tu hoja de trabajo.",
  "Photosynthesis and respiration": "Fotosíntesis y respiración celular",
  "Leaf Disk Lab": "Laboratorio de discos de hoja",
  "Explore photosynthesis, cell transport, cell division, populations and genetics with evidence from virtual experiments.": "Explora la fotosíntesis, el transporte celular, la división celular, las poblaciones y la genética con evidencia de experimentos virtuales.",
  "Genetics": "Genética",
  // The genetics lab's Spanish is written but not yet proofread, so its card opens the English page (shared/zsa-locales.js).
  "Genetics Lab: Crossing Fruit Flies": "Laboratorio de genética: cruzas de moscas de la fruta",
  "DNA and Gene Expression": "ADN y expresión génica",
  "Codon Translator and Mutation Lab": "Laboratorio de traducción de codones y mutaciones",
  "Transcribe a gene into mRNA and translate it with the codon chart. Then change the DNA, predict the mutation and see how the protein and a glowing critter change.": "Transcribe un gen a ARNm y tradúcelo con la tabla del código genético. Luego cambia el ADN, predice la mutación y mira cómo cambian la proteína y una criatura luminosa.",
  "Heredity": "Herencia",
  "Pedigree Detective": "Detective de árboles genealógicos",
  "Find the clues in a family tree. Decide if a trait is dominant, recessive or X-linked, work out genotypes and predict the next child.": "Encuentra las pistas en un árbol genealógico. Decide si un rasgo es dominante, recesivo o ligado al X, deduce genotipos y predice el próximo hijo.",
  "Breed virtual fruit flies, build Punnett squares and compare predicted ratios with simulated offspring proportions. Then use a test cross to identify a mystery parent.": "Cruza moscas de la fruta virtuales, construye cuadros de Punnett y compara las proporciones que predices con las de los descendientes simulados. Luego usa una cruza de prueba para identificar a un progenitor misterioso.",
  // Mitosis Detective's Spanish is written but not yet proofread, so its card opens the English page (shared/zsa-locales.js).
  "Cell Division": "División celular",
  "Mitosis Detective: Inside an Onion Root Tip": "Detective de la mitosis: dentro de la punta de una raíz de cebolla",
  "Cut a sample from an onion root, focus a microscope and find cells in every phase of mitosis. Tally three fields and turn your counts into time.": "Corta una muestra de una raíz de cebolla, enfoca un microscopio y encuentra células en cada fase de la mitosis. Cuenta tres campos y convierte tus conteos en tiempo.",
  "Float spinach leaf disks to compare light color, brightness, temperature and bicarbonate. Use your data to explain the rate of photosynthesis.": "Haz flotar discos de hoja de espinaca para comparar el color y la intensidad de la luz, la temperatura y el bicarbonato. Usa tus datos para explicar la tasa de fotosíntesis.",
  "Population Sampling Lab": "Laboratorio de muestreo de poblaciones",
  "Osmosis: Potato Cores in Sucrose Solutions": "Ósmosis: cilindros de papa en soluciones de sacarosa",
  "Cell transport": "Transporte celular",
  "Weigh potato cores before and after a day in six sugar solutions. Graph the percent change in mass to estimate the concentration where there is no net movement of water.": "Pesa cilindros de papa antes y después de un día en seis soluciones de azúcar. Grafica el cambio porcentual de masa para estimar la concentración en la que no hay movimiento neto de agua.",
  // Feed the Yeast's Spanish is written but not yet proofread, so its card opens the English page (shared/zsa-locales.js).
  "Fermentation": "Fermentación",
  "Feed the Yeast: Fermentation and Energy": "Alimenta a la levadura: fermentación y energía",
  "Feed yeast four foods and measure the gas in balloons. Fix an unfair setup, graph where more sugar stops helping, and zoom inside a yeast cell.": "Alimenta a la levadura con cuatro alimentos y mide el gas en globos. Corrige un montaje injusto, grafica dónde más azúcar deja de ayudar y observa el interior de una célula de levadura.",
  "Populations": "Poblaciones",
  "Open the Ladybug Quadrat Lab": "Abrir el laboratorio de muestreo de catarinas con cuadrantes",
  "Estimate hidden plant and fish populations with quadrats and mark and recapture. Compare sample sizes, random placement and sampling bias. A second tab uses ladybug quadrats to estimate a whole container.": "Estima poblaciones ocultas de plantas y peces con cuadrantes y captura y recaptura. Compara tamaños de muestra, colocación al azar y sesgo de muestreo. Una segunda pestaña usa cuadrantes con catarinas para estimar la población de un recipiente.",
  // Header and navigation
  "ZornScience home": "Inicio de ZornScience",
  "Practice Activities": "Actividades de práctica",
  "Each activity goes with a lesson on zornscience.org. No login needed, and nothing you enter leaves your device.": "Cada actividad acompaña una lección de zornscience.org. No necesitas iniciar sesión, y nada de lo que escribes sale de tu dispositivo.",
  "Jump to a subject": "Ir a un tema",
  "Atoms and bonding": "Átomos y enlaces",
  "Reactions": "Reacciones",
  "Chemistry labs": "Laboratorios de química",
  "Physics": "Física",
  "AP Chemistry · Unit 5": "Química AP · Unidad 5",
  "AP Chemistry · Unit 6": "Química AP · Unidad 6",
  "AP Chemistry Unit 7 Practice": "Práctica de la unidad 7 de Química AP",
  "AP Chemistry · Unit 7": "Química AP · Unidad 7",
  "AP Chemistry Unit 8 Practice": "Práctica de la unidad 8 de Química AP",
  "AP Chemistry · Unit 8": "Química AP · Unidad 8",
  "AP Chemistry Unit 9 Practice": "Práctica de la unidad 9 de Química AP",
  "AP Chemistry · Unit 9": "Química AP · Unidad 9",
  "Catch up on topics 9.1 to 9.11 with 66 original questions, instant explanations, and a mixed review.": "Ponte al corriente con los temas 9.1 a 9.11 con 66 preguntas originales, explicaciones inmediatas y un repaso mixto.",
  "Catch up on topics 8.1 to 8.11 with 66 original questions, instant explanations, and a mixed review.": "Ponte al corriente con los temas 8.1 a 8.11 con 66 preguntas originales, explicaciones inmediatas y un repaso mixto.",
  "Catch up on topics 7.1 to 7.12 with 72 original questions, instant explanations, and a mixed review.": "Ponte al corriente en los temas 7.1 a 7.12 con 72 preguntas originales, explicaciones al instante y un repaso mixto.",
  "AP Chemistry Unit 6 Practice": "Práctica de la unidad 6 de Química AP",
  "Catch up on topics 6.1 to 6.9 with 54 original questions, instant explanations, and a mixed review.": "Ponte al corriente con los temas 6.1 a 6.9 mediante 54 preguntas originales, explicaciones inmediatas y un repaso mixto.",
  "AP Chemistry Unit 5 Practice": "Práctica de la unidad 5 de Química AP",
  "Catch up on topics 5.1 to 5.11 with 66 original questions, instant explanations, and a mixed review.": "Ponte al corriente con los temas 5.1 a 5.11 mediante 66 preguntas originales, explicaciones inmediatas y un repaso mixto.",
  "AP Chemistry · Unit 4": "Química AP · Unidad 4",
  "AP Chemistry Unit 4 Practice": "Práctica de la unidad 4 de Química AP",
  "Catch up on topics 4.1 to 4.9 with 54 original questions, instant explanations, and a mixed review.": "Ponte al corriente con los temas 4.1 a 4.9 mediante 54 preguntas originales, explicaciones inmediatas y un repaso mixto.",
  "Test prep": "Preparación para exámenes",
  "AP Chemistry · Unit 1": "Química AP · Unidad 1",
  "AP Chemistry Unit 1 Practice": "Práctica de la unidad 1 de Química AP",
  "Catch up on topics 1.1 to 1.8 with 48 original questions, instant explanations, and a mixed review.": "Ponte al corriente con los temas 1.1 a 1.8 mediante 48 preguntas originales, explicaciones inmediatas y un repaso mixto.",
  "AP Chemistry · Unit 2": "Química AP · Unidad 2",
  "AP Chemistry · Unit 3": "Química AP · Unidad 3",
  "AP Chemistry Unit 2 Practice": "Práctica de la unidad 2 de Química AP",
  "AP Chemistry Unit 3 Practice": "Práctica de la unidad 3 de Química AP",
  "Catch up on topics 2.1 to 2.7 with 42 original questions, instant explanations, and a mixed review.": "Ponte al corriente con los temas 2.1 a 2.7 mediante 42 preguntas originales, explicaciones inmediatas y un repaso mixto.",
  "Catch up on topics 3.1 to 3.13 with 78 original questions, instant explanations, and a mixed review.": "Ponte al corriente con los temas 3.1 a 3.13 mediante 78 preguntas originales, explicaciones inmediatas y un repaso mixto.",
  "Review AP Chemistry, build ACT skills, practice with a scientific calculator, and check college test policies.": "Repasa Química AP, desarrolla tus habilidades para el ACT, practica con una calculadora científica y consulta las políticas de exámenes de las universidades.",
  "Lab tools": "Herramientas de laboratorio",
  "Thermochemistry": "Termoquímica",
  "Reaction Energy Lab": "Laboratorio virtual de energía de reacción",
  "Free Energy Lab": "Laboratorio virtual de entropía y energía libre",
  "Predict entropy changes, explore Gibbs free energy and temperature, link ΔG° with K, and compare kinetic control, dissolving and coupled reactions.": "Predice cambios de entropía, explora la energía libre de Gibbs y la temperatura, relaciona ΔG° con K y compara el control cinético, la disolución y las reacciones acopladas.",
  "Build energy diagrams, explore heating and cooling curves, and calculate reaction enthalpy with stoichiometry, bonds, formation data and Hess's law.": "Construye diagramas de energía, explora curvas de calentamiento y enfriamiento y calcula la entalpía de reacción con estequiometría, enlaces, datos de formación y la ley de Hess.",
  // Tags
  "Reference": "Consulta",
  "Practice": "Práctica",
  "Completion code": "Código de finalización",
  "Optional timer": "Cronómetro opcional",
  "English only": "Solo en inglés",
  "Available in English and Spanish": "Disponible en inglés y español",
  "Simulation": "Simulación",
  "Virtual lab": "Laboratorio virtual",
  "Untimed": "Sin límite de tiempo",
  "1,200 questions": "1,200 preguntas",
  "Lab tool": "Herramienta de laboratorio",
  "Your own data": "Tus propios datos",
  // Atoms, ions and bonding
  "Atoms, ions and bonding": "Átomos, iones y enlaces",
  "Start with the periodic table, then predict ion charges and build Lewis structures.": "Empieza con la tabla periódica y luego predice las cargas de los iones y construye estructuras de Lewis.",
  "Periodic Table": "Tabla periódica",
  "Look up any element, and color the table by atomic radius, electronegativity or ionization energy to see the trends.": "Busca cualquier elemento y colorea la tabla por radio atómico, electronegatividad o energía de ionización para ver las tendencias.",
  "Periodic Trends": "Tendencias periódicas",
  "Periodic Trends Practice": "Práctica de tendencias periódicas",
  "Compare two elements and use the trend to decide which has the larger radius or the higher electronegativity or ionization energy.": "Compara dos elementos y usa la tendencia para decidir cuál tiene el mayor radio o la mayor electronegatividad o energía de ionización.",
  "Ionic Bonding": "Enlace iónico",
  "Predicting Ion Charge Trainer": "Práctica de predicción de la carga de iones",
  "Find valence electrons, decide what changes, and check your reasoning with hints and feedback.": "Encuentra los electrones de valencia, decide qué cambia y revisa tu razonamiento con pistas y retroalimentación.",
  "Polyatomic Ion Trainer": "Práctica de iones poliatómicos",
  "Practice polyatomic ion names, formulas and charges at your own pace, or turn on the optional 20-second-per-question challenge. Revisit missed questions and review your results.": "Practica los nombres, las fórmulas y las cargas de los iones poliatómicos a tu propio ritmo, o activa el reto opcional de 20 segundos por pregunta. Vuelve a las preguntas que fallaste y revisa tus resultados.",
  "Covalent Bonding": "Enlace covalente",
  "Lewis Structure and VSEPR Builder": "Constructor de estructuras de Lewis y VSEPR",
  "Count valence electrons, build each Lewis structure, then predict its shape, bond angle and polarity.": "Cuenta los electrones de valencia, construye cada estructura de Lewis y luego predice su forma, su ángulo de enlace y su polaridad.",
  // Reactions and stoichiometry
  "Reactions and stoichiometry": "Reacciones y estequiometría",
  "Write and balance reactions, including redox, then follow the moles from reactants to products.": "Escribe y balancea reacciones, incluidas las redox, y luego sigue los moles de los reactivos a los productos.",
  "Chemical Reactions": "Reacciones químicas",
  "Ionic Reaction Builder": "Constructor de reacciones iónicas",
  "Choose synthesis, decomposition, single replacement, or double replacement, then build products, balance equations, and review your practice.": "Elige síntesis, descomposición, sustitución simple o sustitución doble, y luego construye los productos, balancea las ecuaciones y revisa tu práctica.",
  "Oxidation and Reduction": "Oxidación y reducción",
  "Redox Half-Reaction Balancer Coach": "Práctica de balanceo de semirreacciones redox",
  "Split a redox reaction, balance atoms and charge, equalize electrons, and cancel species one step at a time. Practice in acidic or basic media with feedback before each step unlocks.": "Separa una reacción redox, balancea los átomos y la carga, iguala los electrones y cancela especies paso a paso. Practica en medio ácido o básico con retroalimentación antes de que se desbloquee cada paso.",
  "Stoichiometry": "Estequiometría",
  "Stoichiometry Coach": "Práctica de estequiometría",
  "Build conversion factors, watch the units cancel, and solve grams and moles problems with hints and feedback.": "Arma factores de conversión, observa cómo se cancelan las unidades y resuelve problemas de gramos y moles con pistas y retroalimentación.",
  "Limiting Reactant Visualizer": "Visualizador del reactivo limitante",
  "Pick starting moles of two reactants, predict which runs out, and watch the molecules pair up into products. The excess is left stranded with nothing to react with.": "Elige los moles iniciales de dos reactivos, predice cuál se acaba primero y observa cómo las moléculas se unen para formar productos. El reactivo en exceso se queda sin nada con qué reaccionar.",
  // Chemistry labs
  "Virtual lab benches for gases, solutions, acids and bases, and reaction rates.": "Mesas de laboratorio virtuales para gases, soluciones, ácidos y bases, y velocidades de reacción.",
  "Chemical bonding": "Enlace químico",
  "Chemical Bonding Lab": "Laboratorio de enlace químico",
  "Investigate four unknown solids with realistic lab equipment. Compare appearance, conductivity, melting, solubility in water and cyclohexane, and malleability to infer bonding types.": "Investiga cuatro sólidos desconocidos con equipo de laboratorio realista. Compara su apariencia, conductividad, fusión, solubilidad en agua y en ciclohexano, y maleabilidad para deducir los tipos de enlace.",
  "Intermolecular forces": "Fuerzas intermoleculares",
  "The Molar Mass Trap Lab": "Laboratorio virtual de la trampa de la masa molar",
  "Compare how four liquids spread on wax paper, time a falling steel shot, and see which pairs form layers. Use the evidence to explain the results.": "Compara cómo se extienden cuatro líquidos sobre papel encerado, mide la caída de un perdigón de acero y observa qué pares forman capas. Usa la evidencia para explicar los resultados.",
  "Isotopes and atomic mass": "Isótopos y masa atómica",
  "Isotope Sorting Lab": "Laboratorio de clasificación de isótopos",
  "Solutions and freezing point": "Soluciones y punto de congelación",
  "Solutions, colloids and suspensions": "Soluciones, coloides y suspensiones",
  "Mixture Sorting Lab": "Laboratorio de clasificación de mezclas",
  "Let six unknown mixtures stand, pour them through a filter and shine a light through them. Sort each one into a solution, a colloid or a suspension, then make milk coagulate.": "Deja reposar seis mezclas desconocidas, pásalas por un filtro y haz pasar un haz de luz a través de ellas. Clasifica cada una como solución, coloide o suspensión, y luego haz que la leche se coagule.",
  "Freezing Point Depression Lab": "Laboratorio de descenso del punto de congelación",
  "Cool pure water and sugar, salt and calcium chloride solutions in an ice and salt bath. Read each freezing point from a cooling curve and connect the drop to the number of dissolved particles.": "Enfría agua pura y soluciones de azúcar, sal y cloruro de calcio en un baño de hielo y sal. Lee cada punto de congelación en una curva de enfriamiento y relaciona el descenso con el número de partículas disueltas.",
  "Weigh about 100 atoms of a made-up element on a balance and sort them by isotope. Count each isotope, find percent abundance and calculate the average atomic mass.": "Pesa en una balanza unos 100 átomos de un elemento ficticio y clasifícalos por isótopo. Cuenta cada isótopo, halla la abundancia porcentual y calcula la masa atómica promedio.",
  "Nuclear stability": "Estabilidad nuclear",
  "Nuclear Stability Model": "Modelo de estabilidad nuclear",
  "Add and remove protons and neutrons to build a nucleus. See when it is stable, when it is radioactive, and when it becomes a new element, and compare it with the band of stability.": "Agrega y quita protones y neutrones para construir un núcleo. Observa cuándo es estable, cuándo es radiactivo y cuándo se convierte en otro elemento, y compáralo con la banda de estabilidad.",
  "Properties of elements": "Propiedades de los elementos",
  "Metals, Nonmetals & Metalloids Lab": "Metales, no metales y metaloides",
  "Investigate three unknown solids with a watch glass, mortar and pestle, conductivity tester, and dilute hydrochloric acid. Use physical and chemical evidence to classify each sample.": "Investiga tres sólidos desconocidos con un vidrio de reloj, un mortero con pistilo, un probador de conductividad y ácido clorhídrico diluido. Usa evidencia física y química para clasificar cada muestra.",
  "Reaction kinetics": "Cinética de reacción",
  "Iodine Clock Lab": "Laboratorio del reloj de yodo",
  "Measure and mix two clear solutions on a realistic lab bench. Explore concentration and temperature, watch the sudden blue endpoint, and try a 20-second challenge.": "Mide y mezcla dos soluciones incoloras en una mesa de laboratorio realista. Explora la concentración y la temperatura, observa el repentino punto final azul e intenta un reto de 20 segundos.",
  "Net ionic equations": "Ecuaciones iónicas netas",
  "Net Ionic Reactions Lab": "Laboratorio de reacciones iónicas netas",
  "Mix ten pairs of reagents in realistic glassware. Observe precipitates, a metal displacement reaction, and mixtures with no visible reaction.": "Mezcla diez pares de reactivos en material de vidrio realista. Observa precipitados, una reacción de desplazamiento de metales y mezclas sin reacción visible.",
  "Atomic emission": "Emisión atómica",
  "Virtual Flame Test Lab": "Laboratorio virtual de prueba de llama",
  "Click eight known metal salt samples and an unknown to compare their characteristic flame colors in a Bunsen burner.": "Haz clic en ocho muestras conocidas de sales metálicas y en una desconocida para comparar los colores característicos de su llama en un mechero Bunsen.",
  "Analytical chemistry": "Química analítica",
  "Gravimetric Analysis": "Análisis gravimétrico",
  "Identify an unknown carbonate with a realistic lab bench. Precipitate, filter, wash, and dry calcium carbonate to constant mass.": "Identifica un carbonato desconocido en una mesa de laboratorio realista. Precipita, filtra, lava y seca el carbonato de calcio hasta masa constante.",
  "Equilibrium": "Equilibrio",
  "Equilibrium Sandbox": "Explorador del equilibrio",
  "Stress a reversible reaction with concentration, volume and temperature changes. Compare Kc and Qc on a live concentration graph.": "Perturba una reacción reversible con cambios de concentración, volumen y temperatura. Compara Kc y Qc en una gráfica de concentración en vivo.",
  "AP Chemistry · Equilibrium": "Química AP · Equilibrio",
  "Equilibrium Constant Lab": "Laboratorio virtual de la constante de equilibrio",
  "Write K expressions, compare Q with K to predict the shift, solve ICE tables, and explore molar solubility and the common-ion effect with Ksp.": "Escribe expresiones de K, compara Q con K para predecir el desplazamiento, resuelve tablas ICE y explora la solubilidad molar y el efecto del ion común con Ksp.",
  "Thermodynamics": "Termodinámica",
  "Calorimetry & Enthalpy Lab": "Laboratorio de calorimetría y entalpía",
  "Drop a heated metal into water or mix acid and base. Follow temperature changes and calculate specific heat or reaction enthalpy.": "Deja caer un metal caliente en agua o mezcla un ácido y una base. Sigue los cambios de temperatura y calcula el calor específico o la entalpía de reacción.",
  "AP Chemistry · Electrochemistry": "Química AP · Electroquímica",
  "Galvanic & Electrolytic Cell Builder": "Constructor de celdas electroquímicas",
  "Build metal half-cells, connect a salt bridge and voltmeter, follow electron flow, and calculate standard cell potentials. Apply power to drive the reverse reaction.": "Construye semiceldas metálicas, conecta un puente salino y un voltímetro, sigue el flujo de electrones y calcula potenciales estándar de celda. Aplica energía eléctrica para impulsar la reacción inversa.",
  "Beer's Law": "Ley de Beer",
  "Beer's Law Spectrophotometer Lab": "Laboratorio de la ley de Beer con espectrofotómetro",
  "Zero a spectrophotometer, measure standards to build a calibration curve, then measure a random unknown and calculate its concentration from your line.": "Calibra a cero un espectrofotómetro, mide estándares para construir una curva de calibración y luego mide una muestra desconocida al azar y calcula su concentración con tu línea.",
  "Solutions": "Soluciones",
  "Solutions Lab": "Laboratorio virtual de soluciones",
  "Weigh a solute and fill a volumetric flask to the line, dilute a stock solution with a pipet, and read solubility curves to tell unsaturated, saturated and supersaturated solutions apart.": "Pesa un soluto y llena un matraz aforado hasta la línea de aforo, diluye una solución concentrada con una pipeta y lee curvas de solubilidad para distinguir soluciones insaturadas, saturadas y sobresaturadas.",
  "Gases": "Gases",
  "Gas Laws Sandbox": "Explorador de las leyes de los gases",
  "Explore Boyle’s, Charles’s, Gay-Lussac’s and Avogadro’s laws with locked variables, moving particles and a live graph. Switch between English and Spanish.": "Explora las leyes de Boyle, Charles, Gay-Lussac y Avogadro con variables fijas, partículas en movimiento y una gráfica en vivo. Cambia entre inglés y español.",
  "AP Chemistry · Gases": "Química AP · Gases",
  "Gas Laws and KMT Lab": "Laboratorio de leyes de los gases y TCM",
  "Move a piston, heat and add gas, and watch particles hit the walls. Graph the gas laws, compare speed distributions, mix gases and see when real gases stop acting ideal.": "Mueve un pistón, calienta y agrega gas, y observa cómo las partículas chocan con las paredes. Grafica las leyes de los gases, compara distribuciones de rapidez, mezcla gases y ve cuándo los gases reales dejan de comportarse como ideales.",
  "AP Chemistry · Acids and Bases": "Química AP · Ácidos y bases",
  "pH & Buffer Lab": "Laboratorio de pH y soluciones amortiguadoras",
  "Explore pH, build conjugate pairs, and add acid or base to water and a buffer. Compare buffer capacity with a live graph and downloadable data.": "Explora el pH, prepara pares conjugados y agrega ácido o base al agua y a una solución amortiguadora. Compara la capacidad amortiguadora con una gráfica en vivo y datos descargables.",
  "Virtual Titration Simulator": "Simulador virtual de titulación",
  "Pick an analyte, a titrant and an indicator, then add titrant drop by drop and watch the pH curve grow. Find the equivalence point, and read the pKa at the half-equivalence point.": "Elige un analito, un titulante y un indicador, y luego agrega el titulante gota a gota y observa cómo crece la curva de pH. Encuentra el punto de equivalencia y lee el pKa en el punto de semiequivalencia.",
  "AP Chemistry · Kinetics": "Química AP · Cinética",
  "Kinetics and Collision Theory Sandbox": "Simulador de cinética y teoría de colisiones",
  "Watch A and B bounce around a box and react only when they hit hard enough. Change the temperature, the concentration and the activation energy, add a catalyst, and see the concentration graph respond.": "Observa cómo A y B rebotan en una caja y reaccionan solo cuando chocan con suficiente fuerza. Cambia la temperatura, la concentración y la energía de activación, agrega un catalizador y ve cómo responde la gráfica de concentración.",
  // Physics
  "Motion, forces, circuits and optics you can explore with virtual lab equipment.": "Movimiento, fuerzas, circuitos y óptica que puedes explorar con equipo de laboratorio virtual.",
  "Electromagnetic Induction": "Inducción electromagnética",
  "Faraday’s Law · Magnet Drop": "Ley de Faraday · Caída del imán",
  "Drop a neodymium magnet through copper, reveal eddy currents and induced magnetic fields, and compare intact copper, slotted copper and plastic.": "Deja caer un imán de neodimio a través de cobre, muestra las corrientes de Foucault y los campos magnéticos inducidos, y compara cobre entero, cobre ranurado y plástico.",
  "Electric Fields": "Campos eléctricos",
  "Equipotential & Electric Field Mapping": "Líneas equipotenciales y mapeo de campos eléctricos",
  "Arrange point charges and explore their voltage with a virtual probe, smooth equipotential lines and electric field vectors.": "Acomoda cargas puntuales y explora su voltaje con una punta virtual, líneas equipotenciales suaves y vectores de campo eléctrico.",
  "Waves and Resonance": "Ondas y resonancia",
  "Standing Waves on a String": "Ondas estacionarias en una cuerda",
  "Tune a mechanical oscillator to create harmonics, change string tension, and use a synchronized strobe and ruler to measure node spacing.": "Ajusta un oscilador mecánico para crear armónicos, cambia la tensión de la cuerda y usa una luz estroboscópica sincronizada y una regla para medir la separación entre nodos.",
  "Optics": "Óptica",
  "Snell’s Law & Refraction": "Ley de Snell y refracción",
  "Aim a laser through optical blocks, measure angles with a snapping protractor, and explore water, diamond and total internal reflection.": "Apunta un láser a través de bloques ópticos, mide ángulos con un transportador que se ajusta solo, y explora el agua, el diamante y la reflexión interna total.",
  "Forces and oscillations": "Fuerzas y oscilaciones",
  "Hooke’s Law & Harmonic Motion": "Ley de Hooke y movimiento armónico",
  "Load a realistic spring with slotted masses, measure extension with a ruler, and explore oscillations with pause, slow motion, and a live position graph.": "Carga un resorte realista con masas ranuradas, mide el alargamiento con una regla y explora las oscilaciones con pausa, cámara lenta y una gráfica de posición en vivo.",
  "Oscillations and Energy": "Oscilaciones y energía",
  "The Simple Pendulum": "El péndulo simple",
  "Release a brass pendulum bob, explore mass, length and gravity, and watch kinetic and potential energy exchange on Earth, the Moon and Jupiter.": "Suelta la masa de latón de un péndulo, explora la masa, la longitud y la gravedad, y observa el intercambio de energía cinética y potencial en la Tierra, la Luna y Júpiter.",
  "Forces and Friction": "Fuerzas y fricción",
  "Inclined Plane & Friction": "Plano inclinado y fricción",
  "Raise a wooden ramp until the block slips. Explore static and kinetic friction with realistic apparatus and a live free body diagram.": "Levanta una rampa de madera hasta que el bloque se deslice. Explora la fricción estática y la cinética con aparatos realistas y un diagrama de cuerpo libre en vivo.",
  "Conservation of Momentum": "Conservación de la cantidad de movimiento",
  "Collision Carts": "Carritos de colisión",
  "Collide realistic dynamics carts on a low-friction track. Switch between elastic and inelastic collisions, adjust masses and velocities, and reveal live velocity and momentum vectors.": "Haz chocar carritos dinámicos realistas en un riel de baja fricción. Cambia entre choques elásticos e inelásticos, ajusta las masas y las velocidades, y muestra los vectores de velocidad y cantidad de movimiento en vivo.",
  "Newton’s Second Law": "Segunda ley de Newton",
  "The Atwood Machine": "La máquina de Atwood",
  "Release two brass masses over an ideal pulley. Explore Newton’s second law with adjustable masses and live force and acceleration vectors.": "Suelta dos masas de latón sobre una polea ideal. Explora la segunda ley de Newton con masas ajustables y vectores de fuerza y aceleración en vivo.",
  "Linear Motion": "Movimiento lineal",
  "Physics Graphing Lab": "Laboratorio de gráficas de física",
  "Run a cart along a track and watch its position, velocity and acceleration graphs grow together. Sketch your prediction first, then compare it with the model.": "Mueve un carrito por un riel y observa cómo crecen juntas sus gráficas de posición, velocidad y aceleración. Primero dibuja tu predicción y luego compárala con el modelo.",
  "2D Dynamics": "Dinámica en 2D",
  "Projectile Motion Vector Lab": "Laboratorio de vectores del movimiento de proyectiles",
  "Fire a cannon from any height, angle and speed, and turn on live velocity and acceleration vectors. Watch the horizontal velocity stay the same while the vertical velocity shrinks, flips and grows.": "Dispara un cañón desde cualquier altura, ángulo y rapidez, y activa los vectores de velocidad y aceleración en vivo. Observa cómo la velocidad horizontal no cambia mientras la velocidad vertical disminuye, cambia de sentido y crece.",
  "Electric Circuits": "Circuitos eléctricos",
  "Circuit Builder": "Constructor de circuitos",
  "Drag batteries, wires, resistors, switches and bulbs onto a board and probe the circuit with a multimeter. Switch between series and parallel and see why the bulbs glow so differently.": "Arrastra pilas, cables, resistencias, interruptores y focos a un tablero y mide el circuito con un multímetro. Cambia entre serie y paralelo y descubre por qué los focos brillan tan distinto.",
  // Test prep
  "Build test-day skills with quick ACT questions, full ACT practice, and a scientific calculator.": "Desarrolla habilidades para el día del examen con preguntas rápidas del ACT, práctica completa del ACT y una calculadora científica.",
  "Practice questions, one section, or the full ACT with original English, Math, Reading and Science questions, then get estimated scores and tips for the skills you missed.": "Practica preguntas sueltas, una sección o el ACT completo con preguntas originales de inglés, matemáticas, lectura y ciencias, y luego recibe puntajes estimados y consejos para las habilidades que fallaste.",
  "Quick ACT practice": "Práctica rápida del ACT",
  "Choose English, Math, or Science for a random question from a separate bank of 1,200 original ACT-style questions. Reveal the answer and explanation whenever you need help.": "Elige inglés, matemáticas o ciencias para recibir una pregunta al azar de un banco aparte de 1,200 preguntas originales al estilo del ACT. Muestra la respuesta y la explicación cuando necesites ayuda.",
  "Calculator skills": "Habilidades con la calculadora",
  "Scientific Calculator Practice": "Práctica con la calculadora científica",
  "Learn a familiar scientific calculator keypad with fractions, powers, roots, trigonometry and six guided exercises. Build calculator confidence before test day.": "Aprende las teclas de una calculadora científica conocida con fracciones, potencias, raíces, trigonometría y seis ejercicios guiados. Gana confianza con la calculadora antes del día del examen.",
  "College planning": "Planeación universitaria",
  "Test Policy Checker": "Verificador de políticas de exámenes",
  "Sticker Price vs Your Price": "Precio de lista frente a tu precio",
  "Compare up to four colleges side by side. See how grants and scholarships turn each sticker price into the price you would really pay, with a four-year estimate.": "Compara hasta cuatro universidades lado a lado. Mira cómo las becas convierten cada precio de lista en el precio que de verdad pagarías, con una estimación de cuatro años.",
  "Choose a state on the map to see whether each public four-year university wants an ACT or SAT score for fall 2027, with a link to its admissions page.": "Elige un estado en el mapa para ver si cada universidad pública de cuatro años pide un resultado del ACT o el SAT para el otoño de 2027, con un enlace a su página de admisiones.",
  // Quantitative skills (lesson section names follow the Spanish course page)
  "Quantitative skills": "Habilidades cuantitativas",
  "Practice the math skills every science class uses, with new numbers in every set.": "Practica las habilidades matemáticas que se usan en todas las clases de ciencias, con números nuevos en cada serie.",
  "Numbers": "Números",
  "Scientific Notation Practice": "Práctica de notación científica",
  "Write big and small numbers in scientific notation and back in standard notation, and read what the exponent says.": "Escribe números grandes y pequeños en notación científica y de vuelta en notación estándar, e interpreta lo que dice el exponente.",
  "Significant Figures Practice": "Práctica de cifras significativas",
  "Count significant figures, round, and use the rules for multiplying, dividing, adding and subtracting.": "Cuenta cifras significativas, redondea y usa las reglas para multiplicar, dividir, sumar y restar.",
  "Ratios and Percents": "Razones y porcentajes",
  "Ratios and Proportions Practice": "Práctica de razones y proporciones",
  "Write and simplify ratios, solve proportions, and use mole ratios from balanced equations.": "Escribe y simplifica relaciones, resuelve proporciones y usa relaciones molares de ecuaciones balanceadas.",
  "Percents Practice": "Práctica de porcentajes",
  "Change percents to decimals, find parts and percents of a whole, and work out percent composition and percent yield.": "Cambia porcentajes a decimales, encuentra partes y porcentajes de un total, y calcula la composición porcentual y el rendimiento porcentual.",
  "Percent Error and Percent Change Practice": "Práctica de error porcentual y cambio porcentual",
  "Find percent error and percent change, keep the right sign, and put the right value on the bottom.": "Encuentra el porcentaje de error y el cambio porcentual, conserva el signo correcto y pon abajo el valor correcto.",
  "Advanced Tools": "Herramientas avanzadas",
  "Trigonometry Basics Practice": "Práctica de conceptos básicos de trigonometría",
  "Name the sides of a right triangle, use SOH CAH TOA, and find missing sides and angles.": "Identifica los lados de un triángulo rectángulo, usa SOH CAH TOA y calcula lados y ángulos faltantes.",
  "Vectors Practice": "Práctica de vectores",
  "Tell scalars from vectors, add vectors tip to tail, and find components.": "Distingue escalares de vectores, suma vectores de punta a cola y calcula componentes.",
  "Units": "Unidades",
  "Metric Prefixes Practice": "Práctica de prefijos métricos",
  "Learn what each prefix means, from mega to nano, and use the prefix ladder to convert between units.": "Aprende qué significa cada prefijo, de mega a nano, y usa la escalera de prefijos para convertir entre unidades.",
  "Unit Conversions Practice": "Práctica de conversiones de unidades",
  "Choose and set up one conversion factor so the units cancel, and keep the measurement's significant figures.": "Elige y plantea un factor de conversión para que las unidades se cancelen, y conserva las cifras significativas de la medición.",
  "Dimensional Analysis Practice": "Práctica de análisis dimensional",
  "Chain conversion factors, convert rates and densities, and square or cube factors for area and volume.": "Encadena factores de conversión, convierte razones de cambio y densidades, y eleva factores al cuadrado o al cubo para área y volumen.",
  "Equations": "Ecuaciones",
  "Reading Formulas Practice": "Práctica de lectura de fórmulas",
  "Read formulas as sentences, tell variables from constants, and find changes with Δ as final minus initial.": "Lee fórmulas como oraciones, distingue variables de constantes y calcula cambios con Δ como final menos inicial.",
  "Rearranging Equations Practice": "Práctica de despeje de ecuaciones",
  "Solve formulas for one variable, undo steps in reverse order, and calculate with the rearranged formula.": "Despeja una variable, deshaz los pasos en orden inverso y calcula con la fórmula despejada.",
  "Substituting with Units Practice": "Práctica de sustitución con unidades",
  "Substitute values with their units, convert to kg, m and s first, and check the unit of every answer.": "Sustituye valores con sus unidades, convierte primero a kg, m y s y comprueba la unidad de cada respuesta.",
  "Graphs and Change": "Gráficas y cambio",
  "Direct and Inverse Relationships Practice": "Práctica de relaciones directas e inversas",
  "Classify data tables and graph shapes, use the ratio and product tests, and predict new values.": "Clasifica tablas de datos y formas de gráficas, encuentra la constante con y ÷ x o x × y, y predice valores nuevos.",
  "Exponents and Logarithms Practice": "Práctica de exponentes y logaritmos",
  "Use the exponent rules, work in scientific notation, find logs of powers of ten, and go between pH and hydrogen ion concentration.": "Usa las reglas de los exponentes, trabaja con notación científica, encuentra logaritmos de potencias de diez y pasa del pH a la concentración de iones de hidrógeno y de regreso.",
  // Lab tools
  "Work with your own measurements and make clear graphs for your lab write-ups.": "Trabaja con tus propias mediciones y haz gráficas claras para tus reportes de laboratorio.",
  "Reading Graphs": "Lectura de gráficas",
  "Virtual Lab Graphing Tool": "Herramienta de gráficas para el laboratorio virtual",
  "Enter or import your data, make a scatter plot with a linear best-fit line, and download your graph for a lab report. Explore slope, units and R².": "Escribe o importa tus datos, haz una gráfica de dispersión con una línea de mejor ajuste y descarga tu gráfica para un reporte de laboratorio. Explora la pendiente, las unidades y R².",
  // Teachers
  "For teachers": "Para docentes",
  "Activities marked with a completion code end a full round with a code that students can paste into Google Classroom.": "Las actividades marcadas con código de finalización terminan una ronda completa con un código que los estudiantes pueden pegar en Google Classroom.",
  "Check completion codes": "Revisar códigos de finalización (en inglés)"
}};
  // configure() rewrites every link as an absolute URL. The landing page keeps its links exactly as written, adding
  // only lang=es in Spanish, so English links are unchanged.
  var links = Array.from(root.querySelectorAll("a[href]")).map(function (a) { return [a, a.getAttribute("href")]; });
  var titles = new Map();
  root.querySelectorAll(".zsa-home-card h3 a").forEach(function (a) { titles.set(a, a.textContent); });
  // Which activities open in Spanish, which wait for review and which are English only is decided in one place,
  // shared/zsa-locales.js. The card links, the EN / ES badges and the "(en inglés)" notices all come from it.
  var locales;
  root.dispatchEvent(new CustomEvent("zsa:request-locales", {detail:{receive:function (api) { locales = api; }}}));
  if (!locales) return;
  i18n.configure(copy);
  links.forEach(function (pair) {
    var a = pair[0], href = pair[1], local = !/^(?:[a-z]+:|\/\/|#)/i.test(href);
    if (!local) return;
    if (a.closest(".zsa-home-card")) {
      // Add lang=es before any #fragment so a card can link straight to a tab inside an activity.
      var cut = href.indexOf("#"), path = cut < 0 ? href : href.slice(0, cut);
      a.setAttribute("href", locales.link(path, i18n.lang) + (cut < 0 ? "" : href.slice(cut)));
    }
    else a.setAttribute("href", i18n.lang === "es" ? href + (href.indexOf("?") >= 0 ? "&" : "?") + "lang=es" : href);
  });
  root.querySelectorAll(".zsa-home-card").forEach(function (card) {
    var a = card.querySelector("h3 a"), href = a.getAttribute("href"), status = locales.status(href), tags = card.querySelector(".zsa-home-tags");
    if (tags) {
      Array.from(tags.querySelectorAll(".zsa-home-tag")).forEach(function (tag) {
        if (/^(?:EN \/ ES|English only|Solo en inglés)$/.test(tag.textContent.trim())) tag.remove();
      });
      // The visible badge is short; the words after it say the same thing in full for a screen reader.
      var badge = locales.badge(href, i18n.lang), tag = document.createElement("span");
      tag.className = "zsa-home-tag";
      tag.setAttribute("data-zsa-locale", status);
      var shown = document.createElement("span"), words = document.createElement("span");
      shown.setAttribute("aria-hidden", "true"); shown.textContent = badge.text;
      words.className = "zsa-sr-only"; words.textContent = badge.words;
      tag.appendChild(shown); tag.appendChild(words);
      tags.appendChild(tag);
    }
    if (i18n.lang !== "es" || status === "es") return;
    // This activity opens in English. The words " (en inglés)" are inside the link, so they are read before the
    // link is followed, and a title that has no Spanish version is marked as English.
    if (a.textContent === titles.get(a)) a.setAttribute("lang", "en");
    var note = document.createElement("span");
    note.setAttribute("lang", "es-MX");
    note.textContent = locales.EN_NOTE;
    a.appendChild(note);
  });
}());
