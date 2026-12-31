// Test Study Planner: every course, unit and lesson it can link to. Written by tools/build-data.js from zornscience.org.
// Do not edit by hand: run  node test-study-planner/tools/build-data.js  after lessons are added, renamed or moved.
// A lesson is [page id, path, English title, Spanish title, what is missing: "v" no video yet, "c" no quick check].
// A unit is marked guide (study guide), frq (free-response practice), review (review video) or practice (its activity
// folder here) only when both languages have it. Page ids are what a saved plan stores, so a renamed lesson still works.
(function () {
  "use strict";
  var data = {read: "2026-12-31", courses: [
    {"id":"chem","path":"/science/chemistry/","en":"Chemistry","es":"Química","units":[
      {"id":32,"n":1,"path":"unit-1-atomic-structure","en":"Atomic Structure","es":"Estructura atómica","guide":1,"lessons":[
        [500,"atomic-structure","Atomic Structure","Estructura atómica"],
        [501,"ions","Ions","Iones"],
        [502,"average-atomic-mass","Average Atomic Mass","Masa atómica promedio"],
        [503,"mass-spectroscopy","Mass Spectroscopy","Espectrometría de masas"],
        [13730,"nuclear-stability-and-nuclear-energy","Nuclear Stability and Nuclear Energy","Estabilidad nuclear y energía nuclear"],
        [504,"metals-nonmetals-and-metalloids","Metals, Nonmetals & Metalloids","Metales, no metales y metaloides"]
      ]},
      {"id":33,"n":2,"path":"unit-2-quantum","en":"Quantum","es":"Cuántica","guide":1,"lessons":[
        [505,"models-of-the-atom","Models of the Atom","Modelos del átomo"],
        [506,"orbital-filling-diagrams","Orbital Filling Diagrams","Diagramas de llenado de orbitales"],
        [507,"shorthand-notation","Shorthand Notation","Notación abreviada"],
        [508,"noble-gas-notation","Noble Gas Notation","Notación de gas noble"],
        [509,"ions-and-exceptions","Ions and Exceptions","Iones y excepciones"],
        [510,"lewis-structures","Lewis Structures","Estructuras de Lewis"],
        [511,"periodic-trends-periods","Periodic Trends (Periods)","Tendencias periódicas (periodos)"],
        [512,"periodic-trends-groups","Periodic Trends (Groups)","Tendencias periódicas (grupos)"],
        [513,"emissions-spectra","Emission Spectra","Espectros de emisión"],
        [514,"photoelectric-effect","Photoelectric Effect","Efecto fotoeléctrico"]
      ]},
      {"id":34,"n":3,"path":"unit-3-ionic-bonding","en":"Ionic Bonding","es":"Enlace iónico","guide":1,"lessons":[
        [515,"valence-electrons-and-predicting-charge","Predicting Charge","Predicción de la carga"],
        [516,"lewis-structures","Lewis Structures","Estructuras de Lewis"],
        [517,"properties-of-ionic-compounds","Properties of Ionic Compounds","Propiedades de los compuestos iónicos"],
        [518,"binary-compounds","Binary Compounds","Compuestos binarios"],
        [519,"ternary-compounds","Ternary Compounds","Compuestos ternarios"],
        [520,"transition-metals","Transition Metals","Metales de transición"],
        [521,"acids","Acids","Ácidos"],
        [522,"balancing-and-classifying","Balancing and Classifying","Balanceo y clasificación"],
        [523,"single-replacement-reactions","Single-Replacement Reactions","Reacciones de sustitución simple"],
        [524,"double-replacement-reactions","Double-Replacement Reactions","Reacciones de sustitución doble"],
        [525,"acid-base-reactions","Acid-Base Reactions","Reacciones ácido-base"],
        [526,"word-equations","Word Equations","Ecuaciones en palabras"],
        [527,"net-ionic-equations-double","Net Ionic Equations (Double)","Ecuaciones iónicas netas (doble)"],
        [528,"net-ionic-equations-single","Net Ionic Equations (Single)","Ecuaciones iónicas netas (simple)"]
      ]},
      {"id":35,"n":4,"path":"unit-4-covalent-bonding","en":"Covalent Bonding","es":"Enlace covalente","guide":1,"review":1,"lessons":[
        [529,"lewis-structures","Lewis Structures","Estructuras de Lewis"],
        [530,"vsepr","VSEPR","VSEPR"],
        [531,"bond-polarity","Bond Polarity","Polaridad de enlace"],
        [532,"overall-polarity","Overall Polarity","Polaridad molecular"],
        [533,"naming-formulas","Naming/Formulas","Nomenclatura y fórmulas"],
        [534,"types-of-imf","Types of IMF","Tipos de fuerzas intermoleculares"],
        [535,"properties-due-to-imf","Properties Due to IMF","Propiedades debidas a las fuerzas intermoleculares"],
        [536,"bond-properties","Bond Properties","Propiedades de los enlaces"]
      ]},
      {"id":36,"n":5,"path":"unit-5-reactions","en":"Reactions","es":"Reacciones","guide":1,"review":1,"lessons":[
        [537,"intro-to-redox-reactions","Intro to Redox Reactions","Introducción a las reacciones redox"],
        [538,"identifying-redox-reactions","Identifying Redox Reactions","Identificación de reacciones redox"],
        [539,"balancing-redox-reactions","Balancing Redox Reactions","Balanceo de reacciones redox"],
        [540,"application","Application","Aplicaciones"]
      ]},
      {"id":37,"n":6,"path":"unit-6-stoichiometry","en":"Stoichiometry","es":"Estequiometría","guide":1,"review":1,"lessons":[
        [541,"sig-figs-and-molar-mass","Sig-Figs & Molar Mass","Cifras significativas y masa molar"],
        [542,"1-step-conversions","1-Step Conversions","Conversiones de 1 paso"],
        [543,"2-step-conversions","2-Step Conversions","Conversiones de 2 pasos"],
        [544,"percent-composition","Percent Composition","Composición porcentual"],
        [545,"empirical-formulas","Empirical Formulas","Fórmulas empíricas"],
        [546,"gravimetric-analysis","Gravimetric Analysis","Análisis gravimétrico"],
        [547,"mole-ratios","Mole Ratios","Relaciones molares"],
        [548,"3-step-conversions","3-Step Conversions","Conversiones de 3 pasos"],
        [549,"limiting-and-excess-reactants","Limiting & Excess Reactants","Reactivo limitante y en exceso"]
      ]},
      {"id":38,"n":7,"path":"unit-7-solutions","en":"Solutions","es":"Soluciones","guide":1,"lessons":[
        [550,"characteristics-of-solutions","Characteristics of Solutions","Características de las soluciones"],
        [551,"solubility-curves","Solubility Curves","Curvas de solubilidad"],
        [552,"molarity-calculations","Molarity Calculations","Cálculos de molaridad"],
        [553,"dilutions","Dilutions","Diluciones"],
        [554,"beers-law","Beer’s Law","Ley de Beer"],
        [555,"solution-stoichiometry","Solution Stoichiometry","Estequiometría de soluciones"],
        [556,"titrations","Titrations","Titulaciones"]
      ]},
      {"id":39,"n":8,"path":"unit-8-kinetics","en":"Kinetics","es":"Cinética","guide":1,"lessons":[
        [558,"factors-affecting-reaction-rate","Factors Affecting Reaction Rate","Factores que afectan la velocidad de reacción"],
        [559,"calculating-reaction-rate","Calculating Reaction Rate","Cálculo de la velocidad de reacción"],
        [560,"equilibrium","Equilibrium","Equilibrio"],
        [561,"rice-tables","RICE Tables","Tablas RICE"],
        [562,"le-chateliers-principle","Le Châtelier’s Principle","Principio de Le Châtelier"],
        [563,"classifying-acids-and-bases","Classifying Acids & Bases","Clasificación de ácidos y bases"],
        [564,"ph-calculations","pH Calculations","Cálculos de pH"],
        [565,"buffers","Buffers","Soluciones amortiguadoras"]
      ]},
      {"id":40,"n":9,"path":"unit-9-thermochemistry","en":"Thermochemistry","es":"Termoquímica","guide":1,"lessons":[
        [566,"pe-diagrams","PE Diagrams","Diagramas de energía potencial"],
        [567,"heat-calculations","Heat Calculations","Cálculos de calor"],
        [568,"calorimetry","Calorimetry","Calorimetría"],
        [569,"entropy-enthalpy-and-gibbs-energy","Entropy, Enthalpy & Gibbs Energy","Entropía, entalpía y energía de Gibbs"],
        [570,"heat-of-formation-calculations","Heat of Formation Calculations","Cálculos con calores de formación"],
        [571,"hesss-law","Hess’s Law","Ley de Hess"],
        [572,"heating-and-cooling-curves","Heating & Cooling Curves","Curvas de calentamiento y enfriamiento"]
      ]}
    ]},
    {"id":"apchem","path":"/science/ap-chemistry/","en":"AP® Chemistry","es":"Química AP®","ap":1,"units":[
      {"id":48,"n":1,"path":"unit-1-atomic-structure-and-properties","en":"Atomic Structure and Properties","es":"Estructura atómica y propiedades","guide":1,"practice":"apchem-unit1-practice","lessons":[
        [57,"1-1-moles-and-molar-mass","1.1 Moles and Molar Mass","1.1 Moles y masa molar"],
        [58,"1-2-mass-spectra-of-elements","1.2 Mass Spectra of Elements","1.2 Espectros de masas de los elementos"],
        [59,"1-3-elemental-composition-of-pure-substances","1.3 Elemental Composition of Pure Substances","1.3 Composición elemental de las sustancias puras"],
        [60,"1-4-composition-of-mixtures","1.4 Composition of Mixtures","1.4 Composición de las mezclas"],
        [61,"1-5-atomic-structure-and-electron-configuration","1.5 Atomic Structure and Electron Configuration","1.5 Estructura atómica y configuración electrónica"],
        [62,"1-6-photoelectron-spectroscopy","1.6 Photoelectron Spectroscopy","1.6 Espectroscopía de fotoelectrones"],
        [63,"1-7-periodic-trends","1.7 Periodic Trends","1.7 Tendencias periódicas"],
        [64,"1-8-valence-electrons-and-ionic-compounds","1.8 Valence Electrons and Ionic Compounds","1.8 Electrones de valencia y compuestos iónicos"]
      ]},
      {"id":49,"n":2,"path":"unit-2-compound-structure-and-properties","en":"Compound Structure and Properties","es":"Estructura y propiedades de los compuestos","guide":1,"practice":"apchem-unit2-practice","lessons":[
        [65,"2-1-types-of-chemical-bonds","2.1 Types of Chemical Bonds","2.1 Tipos de enlaces químicos"],
        [66,"2-2-intramolecular-force-and-potential-energy","2.2 Intramolecular Force and Potential Energy","2.2 Fuerza intramolecular y energía potencial"],
        [67,"2-3-structure-of-ionic-solids","2.3 Structure of Ionic Solids","2.3 Estructura de los sólidos iónicos"],
        [68,"2-4-structure-of-metals-and-alloys","2.4 Structure of Metals and Alloys","2.4 Estructura de los metales y las aleaciones"],
        [69,"2-5-lewis-diagrams","2.5 Lewis Diagrams","2.5 Diagramas de Lewis"],
        [70,"2-6-resonance-and-formal-charge","2.6 Resonance and Formal Charge","2.6 Resonancia y carga formal"],
        [71,"2-7-vsepr-and-hybridization","2.7 VSEPR and Hybridization","2.7 VSEPR e hibridación"]
      ]},
      {"id":50,"n":3,"path":"unit-3-properties-of-substances-and-mixtures","en":"Properties of Substances and Mixtures","es":"Propiedades de sustancias y mezclas","guide":1,"practice":"apchem-unit3-practice","lessons":[
        [72,"3-1-intermolecular-and-interparticle-forces","3.1 Intermolecular and Interparticle Forces","3.1 Fuerzas intermoleculares e interpartículas"],
        [73,"3-2-properties-of-solids","3.2 Properties of Solids","3.2 Propiedades de los sólidos"],
        [74,"3-3-solids-liquids-and-gases","3.3 Solids, Liquids, and Gases","3.3 Sólidos, líquidos y gases"],
        [75,"3-4-ideal-gas-law","3.4 Ideal Gas Law","3.4 Ley de los gases ideales"],
        [76,"3-5-kinetic-molecular-theory","3.5 Kinetic Molecular Theory","3.5 Teoría cinético-molecular"],
        [77,"3-6-deviation-from-ideal-gas-law","3.6 Deviation from Ideal Gas Law","3.6 Desviación de la ley de los gases ideales"],
        [78,"3-7-solutions-and-mixtures","3.7 Solutions and Mixtures","3.7 Soluciones y mezclas"],
        [79,"3-8-representations-of-solutions","3.8 Representations of Solutions","3.8 Representaciones de soluciones"],
        [80,"3-9-separation-of-solutions-and-mixtures","3.9 Separation of Solutions and Mixtures","3.9 Separación de soluciones y mezclas"],
        [81,"3-10-solubility","3.10 Solubility","3.10 Solubilidad"],
        [82,"3-11-spectroscopy-and-the-electromagnetic-spectrum","3.11 Spectroscopy and the Electromagnetic Spectrum","3.11 Espectroscopía y el espectro electromagnético"],
        [83,"3-12-properties-of-photons","3.12 Properties of Photons","3.12 Propiedades de los fotones"],
        [84,"3-13-beer-lambert-law","3.13 Beer-Lambert Law","3.13 Ley de Beer-Lambert"]
      ]},
      {"id":51,"n":4,"path":"unit-4-chemical-reactions","en":"Chemical Reactions","es":"Reacciones químicas","guide":1,"practice":"apchem-unit4-practice","lessons":[
        [85,"4-1-introduction-for-reactions","4.1 Introduction for Reactions","4.1 Introducción a las reacciones"],
        [86,"4-2-net-ionic-equations","4.2 Net Ionic Equations","4.2 Ecuaciones iónicas netas"],
        [87,"4-3-representations-of-reactions","4.3 Representations of Reactions","4.3 Representaciones de las reacciones"],
        [88,"4-4-physical-and-chemical-changes","4.4 Physical and Chemical Changes","4.4 Cambios físicos y químicos"],
        [89,"4-5-stoichiometry","4.5 Stoichiometry","4.5 Estequiometría"],
        [90,"4-6-introduction-to-titration","4.6 Introduction to Titration","4.6 Introducción a la titulación"],
        [91,"4-7-types-of-chemical-reactions","4.7 Types of Chemical Reactions","4.7 Tipos de reacciones químicas"],
        [92,"4-8-introduction-to-acid-base-reactions","4.8 Introduction to Acid-Base Reactions","4.8 Introducción a las reacciones ácido-base"],
        [93,"4-9-oxidation-reduction-redox-reactions","4.9 Oxidation-Reduction (Redox) Reactions","4.9 Reacciones de oxidación-reducción (redox)"]
      ]},
      {"id":52,"n":5,"path":"unit-5-kinetics","en":"Kinetics","es":"Cinética","guide":1,"review":1,"practice":"apchem-unit5-practice","lessons":[
        [94,"5-1-reaction-rates","5.1 Reaction Rates","5.1 Velocidades de reacción"],
        [95,"5-2-introduction-to-rate-law","5.2 Introduction to Rate Law","5.2 Introducción a la ley de velocidad"],
        [96,"5-3-concentration-changes-over-time","5.3 Concentration Changes Over Time","5.3 Cambios de concentración con el tiempo"],
        [97,"5-4-elementary-reactions","5.4 Elementary Reactions","5.4 Reacciones elementales"],
        [98,"5-5-collision-model","5.5 Collision Model","5.5 Modelo de colisiones"],
        [99,"5-6-reaction-energy-profile","5.6 Reaction Energy Profile","5.6 Perfil de energía de una reacción"],
        [100,"5-7-introduction-to-reaction-mechanisms","5.7 Introduction to Reaction Mechanisms","5.7 Introducción a los mecanismos de reacción"],
        [101,"5-8-reaction-mechanism-and-rate-law","5.8 Reaction Mechanism and Rate Law","5.8 Mecanismo de reacción y ley de velocidad"],
        [102,"5-9-pre-equilibrium-approximation","5.9 Pre-Equilibrium Approximation","5.9 Aproximación de preequilibrio"],
        [103,"5-10-multistep-reaction-energy-profile","5.10 Multistep Reaction Energy Profile","5.10 Perfil de energía de una reacción de varios pasos"],
        [104,"5-11-catalysis","5.11 Catalysis","5.11 Catálisis"]
      ]},
      {"id":53,"n":6,"path":"unit-6-thermochemistry","en":"Thermochemistry","es":"Termoquímica","guide":1,"practice":"apchem-unit6-practice","lessons":[
        [105,"6-1-endothermic-and-exothermic-processes","6.1 Endothermic and Exothermic Processes","6.1 Procesos endotérmicos y exotérmicos"],
        [106,"6-2-energy-diagrams","6.2 Energy Diagrams","6.2 Diagramas de energía"],
        [107,"6-3-heat-transfer-and-thermal-equilibrium","6.3 Heat Transfer and Thermal Equilibrium","6.3 Transferencia de calor y equilibrio térmico"],
        [108,"6-4-heat-capacity-and-calorimetry","6.4 Heat Capacity and Calorimetry","6.4 Capacidad calorífica y calorimetría"],
        [109,"6-5-energy-of-phase-changes","6.5 Energy of Phase Changes","6.5 Energía de los cambios de fase"],
        [110,"6-6-introduction-to-enthalpy-of-reaction","6.6 Introduction to Enthalpy of Reaction","6.6 Introducción a la entalpía de reacción"],
        [111,"6-7-bond-enthalpies","6.7 Bond Enthalpies","6.7 Entalpías de enlace"],
        [112,"6-8-enthalpy-of-formation","6.8 Enthalpy of Formation","6.8 Entalpía de formación"],
        [113,"6-9-hesss-law","6.9 Hess’s Law","6.9 Ley de Hess"]
      ]},
      {"id":54,"n":7,"path":"unit-7-equilibrium","en":"Equilibrium","es":"Equilibrio","guide":1,"practice":"apchem-unit7-practice","lessons":[
        [114,"7-1-introduction-to-equilibrium","7.1 Introduction to Equilibrium","7.1 Introducción al equilibrio"],
        [115,"7-2-direction-of-reversible-reactions","7.2 Direction of Reversible Reactions","7.2 Dirección de las reacciones reversibles"],
        [116,"7-3-reaction-quotient-and-equilibrium-constant","7.3 Reaction Quotient and Equilibrium Constant","7.3 Cociente de reacción y constante de equilibrio"],
        [117,"7-4-calculating-the-equilibrium-constant","7.4 Calculating the Equilibrium Constant","7.4 Cálculo de la constante de equilibrio"],
        [118,"7-5-magnitude-of-the-equilibrium-constant","7.5 Magnitude of the Equilibrium Constant","7.5 Magnitud de la constante de equilibrio"],
        [119,"7-6-properties-of-the-equilibrium-constant","7.6 Properties of the Equilibrium Constant","7.6 Propiedades de la constante de equilibrio"],
        [120,"7-7-calculating-equilibrium-concentrations","7.7 Calculating Equilibrium Concentrations","7.7 Cálculo de concentraciones en el equilibrio"],
        [121,"7-8-representations-of-equilibrium","7.8 Representations of Equilibrium","7.8 Representaciones del equilibrio"],
        [122,"7-9-introduction-to-le-chateliers-principle","7.9 Introduction to Le Châtelier’s Principle","7.9 Introducción al principio de Le Châtelier"],
        [123,"7-10-reaction-quotient-and-le-chateliers-principle","7.10 Reaction Quotient and Le Châtelier’s Principle","7.10 Cociente de reacción y principio de Le Châtelier"],
        [124,"7-11-introduction-to-solubility-equilibria","7.11 Introduction to Solubility Equilibria","7.11 Introducción a los equilibrios de solubilidad"],
        [125,"7-12-common-ion-effect","7.12 Common-Ion Effect","7.12 Efecto del ion común"]
      ]},
      {"id":55,"n":8,"path":"unit-8-acids-and-bases","en":"Acids and Bases","es":"Ácidos y bases","guide":1,"practice":"apchem-unit8-practice","lessons":[
        [126,"8-1-introduction-to-acids-and-bases","8.1 Introduction to Acids and Bases","8.1 Introducción a los ácidos y las bases"],
        [127,"8-2-ph-and-poh-of-strong-acids-and-bases","8.2 pH and pOH of Strong Acids and Bases","8.2 pH y pOH de ácidos y bases fuertes"],
        [128,"8-3-weak-acid-and-base-equilibria","8.3 Weak Acid and Base Equilibria","8.3 Equilibrios de ácidos y bases débiles"],
        [129,"8-4-acid-base-reactions-and-buffers","8.4 Acid-Base Reactions and Buffers","8.4 Reacciones ácido-base y amortiguadores"],
        [130,"8-5-acid-base-titrations","8.5 Acid-Base Titrations","8.5 Titulaciones ácido-base"],
        [131,"8-6-molecular-structure-of-acids-and-bases","8.6 Molecular Structure of Acids and Bases","8.6 Estructura molecular de ácidos y bases"],
        [132,"8-7-ph-and-pka","8.7 pH and pKa","8.7 pH y pKa"],
        [133,"8-8-properties-of-buffers","8.8 Properties of Buffers","8.8 Propiedades de los amortiguadores"],
        [134,"8-9-henderson-hasselbalch-equation","8.9 Henderson-Hasselbalch Equation","8.9 Ecuación de Henderson-Hasselbalch"],
        [135,"8-10-buffer-capacity","8.10 Buffer Capacity","8.10 Capacidad amortiguadora"],
        [136,"8-11-ph-and-solubility","8.11 pH and Solubility","8.11 pH y solubilidad"]
      ]},
      {"id":56,"n":9,"path":"unit-9-thermodynamics-and-electrochemistry","en":"Thermodynamics and Electrochemistry","es":"Termodinámica y electroquímica","guide":1,"practice":"apchem-unit9-practice","lessons":[
        [137,"9-1-introduction-to-entropy","9.1 Introduction to Entropy","9.1 Introducción a la entropía"],
        [138,"9-2-absolute-entropy-and-entropy-change","9.2 Absolute Entropy and Entropy Change","9.2 Entropía absoluta y cambio de entropía"],
        [139,"9-3-gibbs-free-energy-and-thermodynamic-favorability","9.3 Gibbs Free Energy and Thermodynamic Favorability","9.3 Energía libre de Gibbs y favorabilidad termodinámica"],
        [140,"9-4-thermodynamic-and-kinetic-control","9.4 Thermodynamic and Kinetic Control","9.4 Control termodinámico y control cinético"],
        [141,"9-5-free-energy-and-equilibrium","9.5 Free Energy and Equilibrium","9.5 Energía libre y equilibrio"],
        [142,"9-6-free-energy-of-dissolution","9.6 Free Energy of Dissolution","9.6 Energía libre de disolución"],
        [143,"9-7-coupled-reactions","9.7 Coupled Reactions","9.7 Reacciones acopladas"],
        [144,"9-8-galvanic-voltaic-and-electrolytic-cells","9.8 Galvanic (Voltaic) and Electrolytic Cells","9.8 Celdas galvánicas (voltaicas) y electrolíticas"],
        [145,"9-9-cell-potential-and-free-energy","9.9 Cell Potential and Free Energy","9.9 Potencial de celda y energía libre"],
        [146,"9-10-cell-potential-under-nonstandard-conditions","9.10 Cell Potential Under Nonstandard Conditions","9.10 Potencial de celda en condiciones no estándar"],
        [147,"9-11-electrolysis-and-faradays-law","9.11 Electrolysis and Faraday’s Law","9.11 Electrólisis y ley de Faraday"]
      ]}
    ]},
    {"id":"phys","path":"/science/physics/","en":"Physics","es":"Física","units":[
      {"id":41,"n":1,"path":"unit-1-linear-motion","en":"Linear Motion","es":"Movimiento lineal","guide":1,"lessons":[
        [2349,"graphing-relationships","Graphing Relationships","Gráficas y relaciones"],
        [2350,"distance-and-displacement","Distance and Displacement","Distancia y desplazamiento"],
        [2345,"speed-and-velocity","Speed and Velocity","Rapidez y velocidad"],
        [2351,"position-time-graphs","Position-Time Graphs","Gráficas de posición contra tiempo"],
        [2352,"acceleration","Acceleration","Aceleración"],
        [2353,"velocity-time-graphs","Velocity-Time Graphs","Gráficas de velocidad contra tiempo"],
        [2354,"kinematic-equations","Kinematic Equations","Ecuaciones cinemáticas"]
      ]},
      {"id":42,"n":2,"path":"unit-2-forces-and-newtons-laws","en":"Forces and Newton’s Laws","es":"Fuerzas y leyes de Newton","guide":1,"review":1,"lessons":[
        [2355,"newtons-first-law","Newton’s First Law","Primera ley de Newton"],
        [2357,"types-of-forces","Types of Forces","Tipos de fuerzas"],
        [2611,"free-body-diagrams","Free-Body Diagrams","Diagramas de cuerpo libre"],
        [2617,"net-force","Net Force","Fuerza neta"],
        [2619,"newtons-second-law","Newton’s Second Law","Segunda ley de Newton"],
        [2622,"mass-and-weight","Mass and Weight","Masa y peso"],
        [2624,"newtons-third-law","Newton’s Third Law","Tercera ley de Newton"]
      ]},
      {"id":2237,"n":3,"path":"unit-3-2d-dynamics","en":"2D Dynamics","es":"Dinámica en 2D","guide":1,"lessons":[
        [2627,"free-fall","Free Fall","Caída libre"],
        [2629,"vector-components","Vector Components","Componentes de vectores"],
        [2632,"horizontal-projectiles","Horizontal Projectiles","Proyectiles horizontales"],
        [2635,"angled-projectiles","Angled Projectiles","Proyectiles con ángulo"],
        [2638,"uniform-circular-motion","Uniform Circular Motion","Movimiento circular uniforme"],
        [2640,"centripetal-force","Centripetal Force","Fuerza centrípeta"]
      ]},
      {"id":43,"n":4,"path":"unit-4-impulse-and-momentum","en":"Impulse and Momentum","es":"Impulso y cantidad de movimiento","guide":1,"lessons":[
        [2643,"momentum","Momentum","Cantidad de movimiento"],
        [2646,"impulse","Impulse","Impulso"],
        [2648,"conservation-of-momentum","Conservation of Momentum","Conservación de la cantidad de movimiento"],
        [2651,"collisions","Collisions","Colisiones"],
        [2654,"explosions-and-recoil","Explosions and Recoil","Explosiones y retroceso"]
      ]},
      {"id":46,"n":5,"path":"unit-5-energy","en":"Energy","es":"Energía","guide":1,"lessons":[
        [2656,"work","Work","Trabajo"],
        [2659,"kinetic-energy","Kinetic Energy","Energía cinética"],
        [2661,"gravitational-potential-energy","Gravitational Potential Energy","Energía potencial gravitacional"],
        [2664,"elastic-potential-energy","Elastic Potential Energy","Energía potencial elástica"],
        [2666,"conservation-of-energy","Conservation of Energy","Conservación de la energía"],
        [2669,"friction-and-thermal-energy","Friction and Thermal Energy","Fricción y energía térmica"],
        [2671,"power","Power","Potencia"]
      ]},
      {"id":44,"n":6,"path":"unit-6-fields","en":"Fields","es":"Campos","guide":1,"lessons":[
        [2675,"electric-charge","Electric Charge","Carga eléctrica"],
        [2679,"coulombs-law","Coulomb’s Law","Ley de Coulomb"],
        [2681,"electric-fields","Electric Fields","Campos eléctricos"],
        [2840,"universal-gravitation","Universal Gravitation","Gravitación universal"],
        [2841,"gravitational-fields-and-orbits","Gravitational Fields and Orbits","Campos gravitacionales y órbitas"],
        [2843,"comparing-gravity-and-electric-forces","Comparing Gravity and Electric Forces","Comparación de las fuerzas gravitacional y eléctrica"]
      ]},
      {"id":2238,"n":7,"path":"unit-7-electric-circuits","en":"Electric Circuits","es":"Circuitos eléctricos","guide":1,"lessons":[
        [2845,"circuit-basics","Circuit Basics","Conceptos básicos de circuitos"],
        [2847,"current-voltage-and-resistance","Current, Voltage, and Resistance","Corriente, voltaje y resistencia"],
        [2849,"ohms-law","Ohm’s Law","Ley de Ohm"],
        [2851,"electric-power","Electric Power","Potencia eléctrica"],
        [2859,"series-circuits","Series Circuits","Circuitos en serie"],
        [2865,"parallel-circuits","Parallel Circuits","Circuitos en paralelo"],
        [2872,"combination-circuits","Combination Circuits","Circuitos combinados"]
      ]},
      {"id":45,"n":8,"path":"unit-8-electromagnetism","en":"Electromagnetism","es":"Electromagnetismo","guide":1,"lessons":[
        [2837,"magnetic-fields","Magnetic Fields","Campos magnéticos"],
        [2839,"magnetic-fields-from-currents","Magnetic Fields from Currents","Campos magnéticos producidos por corrientes"],
        [2842,"magnetic-force-on-moving-charges","Magnetic Force on Moving Charges","Fuerza magnética sobre cargas en movimiento"],
        [2844,"electromagnetic-induction","Electromagnetic Induction","Inducción electromagnética"],
        [2846,"motors-and-generators","Motors and Generators","Motores y generadores"]
      ]},
      {"id":47,"n":9,"path":"unit-9-waves","en":"Waves","es":"Ondas","guide":1,"lessons":[
        [2848,"wave-basics","Wave Basics","Conceptos básicos de las ondas"],
        [2850,"frequency-period-and-wave-speed","Frequency, Period, and Wave Speed","Frecuencia, periodo y rapidez de onda"],
        [2852,"interference","Interference","Interferencia"],
        [2858,"standing-waves","Standing Waves","Ondas estacionarias"],
        [2864,"the-electromagnetic-spectrum","The Electromagnetic Spectrum","El espectro electromagnético"],
        [2871,"reflection-and-mirrors","Reflection and Mirrors","Reflexión y espejos"],
        [2889,"refraction","Refraction","Refracción"],
        [2898,"the-photoelectric-effect","The Photoelectric Effect","El efecto fotoeléctrico"]
      ]}
    ]},
    {"id":"phys1","path":"/science/physics-1/","en":"AP® Physics 1","es":"Física 1 AP®","ap":1,"units":[
      {"id":21254,"n":1,"path":"unit-1-kinematics","en":"Kinematics","es":"Cinemática","guide":1,"frq":1,"lessons":[
        [21258,"1-1-scalars-and-vectors-in-one-dimension","1.1 Scalars and Vectors in One Dimension","1.1 Escalares y vectores en una dimensión"],
        [21259,"1-2-displacement-velocity-and-acceleration","1.2 Displacement, Velocity, and Acceleration","1.2 Desplazamiento, velocidad y aceleración"],
        [21260,"1-3-representing-motion","1.3 Representing Motion","1.3 Representación del movimiento"],
        [21261,"1-4-reference-frames-and-relative-motion","1.4 Reference Frames and Relative Motion","1.4 Marcos de referencia y movimiento relativo"],
        [21262,"1-5-vectors-and-motion-in-two-dimensions","1.5 Vectors and Motion in Two Dimensions","1.5 Vectores y movimiento en dos dimensiones"]
      ]},
      {"id":21266,"n":2,"path":"unit-2-force-and-translational-dynamics","en":"Force and Translational Dynamics","es":"Fuerza y dinámica traslacional","guide":1,"frq":1,"lessons":[
        [21332,"2-1-systems-and-center-of-mass","2.1 Systems and Center of Mass","2.1 Sistemas y centro de masa"],
        [21333,"2-2-forces-and-free-body-diagrams","2.2 Forces and Free-Body Diagrams","2.2 Fuerzas y diagramas de cuerpo libre"],
        [21334,"2-3-newtons-third-law","2.3 Newton’s Third Law","2.3 Tercera ley de Newton"],
        [21335,"2-4-newtons-first-law","2.4 Newton’s First Law","2.4 Primera ley de Newton"],
        [21336,"2-5-newtons-second-law","2.5 Newton’s Second Law","2.5 Segunda ley de Newton"],
        [21337,"2-6-gravitational-force","2.6 Gravitational Force","2.6 Fuerza gravitacional"],
        [21338,"2-7-kinetic-and-static-friction","2.7 Kinetic and Static Friction","2.7 Fricción cinética y estática"],
        [21339,"2-8-spring-forces","2.8 Spring Forces","2.8 Fuerzas de resortes"],
        [21340,"2-9-circular-motion","2.9 Circular Motion","2.9 Movimiento circular"]
      ]},
      {"id":21343,"n":3,"path":"unit-3-work-energy-and-power","en":"Work, Energy, and Power","es":"Trabajo, energía y potencia","guide":1,"frq":1,"lessons":[
        [21381,"3-1-translational-kinetic-energy","3.1 Translational Kinetic Energy","3.1 Energía cinética traslacional"],
        [21382,"3-2-work","3.2 Work","3.2 Trabajo"],
        [21383,"3-3-potential-energy","3.3 Potential Energy","3.3 Energía potencial"],
        [21384,"3-4-conservation-of-energy","3.4 Conservation of Energy","3.4 Conservación de la energía"],
        [21385,"3-5-power","3.5 Power","3.5 Potencia"]
      ]},
      {"id":21386,"n":4,"path":"unit-4-linear-momentum","en":"Linear Momentum","es":"Cantidad de movimiento lineal","guide":1,"frq":1,"lessons":[
        [21415,"4-1-linear-momentum","4.1 Linear Momentum","4.1 Cantidad de movimiento lineal"],
        [21416,"4-2-change-in-momentum-and-impulse","4.2 Change in Momentum and Impulse","4.2 Cambio de cantidad de movimiento e impulso"],
        [21417,"4-3-conservation-of-linear-momentum","4.3 Conservation of Linear Momentum","4.3 Conservación de la cantidad de movimiento lineal"],
        [21418,"4-4-elastic-and-inelastic-collisions","4.4 Elastic and Inelastic Collisions","4.4 Colisiones elásticas e inelásticas"]
      ]},
      {"id":21420,"n":5,"path":"unit-5-torque-and-rotational-dynamics","en":"Torque and Rotational Dynamics","es":"Torca y dinámica rotacional","guide":1,"frq":1,"lessons":[
        [21459,"5-1-rotational-kinematics","5.1 Rotational Kinematics","5.1 Cinemática rotacional"],
        [21460,"5-2-connecting-linear-and-rotational-motion","5.2 Connecting Linear and Rotational Motion","5.2 Relación entre el movimiento lineal y el rotacional"],
        [21461,"5-3-torque","5.3 Torque","5.3 Torca"],
        [21462,"5-4-rotational-inertia","5.4 Rotational Inertia","5.4 Inercia rotacional"],
        [21463,"5-5-rotational-equilibrium-and-newtons-first-law-in-rotational-form","5.5 Rotational Equilibrium and Newton’s First Law in Rotational Form","5.5 Equilibrio rotacional y la primera ley de Newton en forma rotacional"],
        [21464,"5-6-newtons-second-law-in-rotational-form","5.6 Newton’s Second Law in Rotational Form","5.6 La segunda ley de Newton en forma rotacional"]
      ]},
      {"id":21466,"n":6,"path":"unit-6-energy-and-momentum-of-rotating-systems","en":"Energy and Momentum of Rotating Systems","es":"Energía y cantidad de movimiento de sistemas que giran","guide":1,"frq":1,"lessons":[
        [21505,"6-1-rotational-kinetic-energy","6.1 Rotational Kinetic Energy","6.1 Energía cinética rotacional"],
        [21506,"6-2-torque-and-work","6.2 Torque and Work","6.2 Torca y trabajo"],
        [21507,"6-3-angular-momentum-and-angular-impulse","6.3 Angular Momentum and Angular Impulse","6.3 Momento angular e impulso angular"],
        [21508,"6-4-conservation-of-angular-momentum","6.4 Conservation of Angular Momentum","6.4 Conservación del momento angular"],
        [21509,"6-5-rolling","6.5 Rolling","6.5 Rodamiento"],
        [21510,"6-6-motion-of-orbiting-satellites","6.6 Motion of Orbiting Satellites","6.6 Movimiento de satélites en órbita"]
      ]},
      {"id":21512,"n":7,"path":"unit-7-oscillations","en":"Oscillations","es":"Oscilaciones","guide":1,"frq":1,"lessons":[
        [21539,"7-1-defining-simple-harmonic-motion","7.1 Defining Simple Harmonic Motion","7.1 Definición del movimiento armónico simple"],
        [21540,"7-2-frequency-and-period-of-shm","7.2 Frequency and Period of SHM","7.2 Frecuencia y periodo del MAS"],
        [21541,"7-3-representing-and-analyzing-shm","7.3 Representing and Analyzing SHM","7.3 Representación y análisis del MAS"],
        [21542,"7-4-energy-of-simple-harmonic-oscillators","7.4 Energy of Simple Harmonic Oscillators","7.4 Energía de los osciladores armónicos simples"]
      ]},
      {"id":21544,"n":8,"path":"unit-8-fluids","en":"Fluids","es":"Fluidos","guide":1,"frq":1,"lessons":[
        [21571,"8-1-internal-structure-and-density","8.1 Internal Structure and Density","8.1 Estructura interna y densidad"],
        [21572,"8-2-pressure","8.2 Pressure","8.2 Presión"],
        [21573,"8-3-fluids-and-newtons-laws","8.3 Fluids and Newton’s Laws","8.3 Los fluidos y las leyes de Newton"],
        [21574,"8-4-fluids-and-conservation-laws","8.4 Fluids and Conservation Laws","8.4 Los fluidos y las leyes de conservación"]
      ]}
    ]},
    {"id":"bio","path":"/science/biology/","en":"Biology","es":"Biología","units":[
      {"id":10511,"n":1,"path":"unit-1-matter-and-energy-in-ecosystems","en":"Matter and Energy in Ecosystems","es":"Materia y energía en los ecosistemas","guide":1,"lessons":[
        [10514,"properties-of-water","Properties of Water","Propiedades del agua"],
        [10515,"the-water-cycle","The Water Cycle","El ciclo del agua"],
        [10516,"the-carbon-cycle","The Carbon Cycle","El ciclo del carbono"],
        [10517,"the-nitrogen-cycle","The Nitrogen Cycle","El ciclo del nitrógeno"],
        [10518,"producers-consumers-and-food-webs","Producers, Consumers, and Food Webs","Productores, consumidores y redes tróficas"],
        [10519,"energy-pyramids","Energy Pyramids","Pirámides de energía"]
      ]},
      {"id":10554,"n":2,"path":"unit-2-populations","en":"Populations","es":"Poblaciones","guide":1,"lessons":[
        [10561,"niches-and-tolerance-ranges","Niches and Tolerance Ranges","Nichos y rangos de tolerancia"],
        [10596,"population-sampling","Population Sampling","Muestreo de poblaciones"],
        [10632,"exponential-and-logistic-growth","Exponential and Logistic Growth","Crecimiento exponencial y logístico"],
        [10642,"limiting-factors","Limiting Factors","Factores limitantes"],
        [10651,"reproductive-strategies","Reproductive Strategies","Estrategias reproductivas"],
        [10661,"group-behavior","Group Behavior","Comportamiento de grupo"]
      ]},
      {"id":10702,"n":3,"path":"unit-3-communities-and-biodiversity","en":"Communities and Biodiversity","es":"Comunidades y biodiversidad","guide":1,"lessons":[
        [10703,"biodiversity-and-ecosystem-services","Biodiversity and Ecosystem Services","Biodiversidad y servicios ecosistémicos"],
        [10774,"terrestrial-biomes","Terrestrial Biomes","Biomas terrestres"],
        [10782,"aquatic-ecosystems","Aquatic Ecosystems","Ecosistemas acuáticos"],
        [10790,"competition-and-niche-partitioning","Competition and Niche Partitioning","Competencia y división de nichos"],
        [10798,"predators-prey-and-keystone-species","Predators, Prey, and Keystone Species","Depredadores, presas y especies clave"],
        [10807,"symbiosis","Symbiosis","Simbiosis"],
        [10833,"ecological-succession","Ecological Succession","Sucesión ecológica"],
        [10848,"human-impacts-on-biodiversity","Human Impacts on Biodiversity","Impactos humanos en la biodiversidad"],
        [10871,"conservation-and-restoration","Conservation and Restoration","Conservación y restauración"]
      ]},
      {"id":10753,"n":4,"path":"unit-4-evolution-and-natural-selection","en":"Evolution and Natural Selection","es":"Evolución y selección natural","guide":1,"lessons":[
        [10754,"development-of-evolutionary-theory","Development of Evolutionary Theory","Desarrollo de la teoría de la evolución"],
        [10756,"fossil-evidence","Fossil Evidence","Evidencia fósil"],
        [10757,"anatomical-and-molecular-evidence","Anatomical and Molecular Evidence","Evidencia anatómica y molecular"],
        [10758,"cladograms-and-phylogenetic-trees","Cladograms and Phylogenetic Trees","Cladogramas y árboles filogenéticos"],
        [10759,"natural-selection","Natural Selection","Selección natural"],
        [10760,"selective-pressures-and-allele-frequencies","Selective Pressures and Allele Frequencies","Presiones selectivas y frecuencias alélicas"],
        [10761,"artificial-and-sexual-selection","Artificial and Sexual Selection","Selección artificial y sexual"],
        [10762,"speciation","Speciation","Especiación"],
        [10763,"extinction-and-the-pace-of-evolution","Extinction and the Pace of Evolution","Extinción y ritmo de la evolución"]
      ]},
      {"id":10890,"n":5,"path":"unit-5-molecules-of-life","en":"Molecules of Life","es":"Moléculas de la vida","guide":1,"lessons":[
        [10891,"monomers-and-polymers","Monomers and Polymers","Monómeros y polímeros"],
        [10893,"carbohydrates","Carbohydrates","Carbohidratos"],
        [10894,"lipids","Lipids","Lípidos"],
        [10895,"proteins","Proteins","Proteínas"],
        [10896,"nucleic-acids","Nucleic Acids","Ácidos nucleicos"],
        [10897,"enzymes","Enzymes","Enzimas"],
        [10898,"atp-and-energy-needs","ATP and Energy Needs","ATP y necesidades de energía"]
      ]},
      {"id":11016,"n":6,"path":"unit-6-cells-and-homeostasis","en":"Cells and Homeostasis","es":"Células y homeostasis","guide":1,"lessons":[
        [11020,"cell-theory","Cell Theory","Teoría celular"],
        [11021,"prokaryotic-and-eukaryotic-cells","Prokaryotic and Eukaryotic Cells","Células procariotas y eucariotas"],
        [11022,"organelles","Organelles","Organelos"],
        [11023,"cell-specialization","Cell Specialization","Especialización celular"],
        [11024,"the-cell-membrane","The Cell Membrane","La membrana celular"],
        [11025,"passive-transport","Passive Transport","Transporte pasivo"],
        [11026,"active-transport","Active Transport","Transporte activo"],
        [11027,"surface-area-to-volume-ratio","Surface Area to Volume Ratio","Relación entre área superficial y volumen"],
        [11028,"organ-systems","Organ Systems","Sistemas de órganos"],
        [11029,"stimulus-and-response","Stimulus and Response","Estímulo y respuesta"]
      ]},
      {"id":11072,"n":7,"path":"unit-7-cell-division","en":"Cell Division","es":"División celular","guide":1,"lessons":[
        [11076,"the-cell-cycle","The Cell Cycle","El ciclo celular"],
        [11078,"mitosis","Mitosis","Mitosis"],
        [11079,"cell-cycle-regulation-and-cancer","Cell Cycle Regulation and Cancer","Regulación del ciclo celular y cáncer"],
        [11080,"viruses","Viruses","Virus"]
      ]},
      {"id":11146,"n":8,"path":"unit-8-photosynthesis-and-respiration","en":"Photosynthesis and Respiration","es":"Fotosíntesis y respiración","guide":1,"lessons":[
        [11150,"photosynthesis","Photosynthesis","Fotosíntesis"],
        [11151,"stages-of-photosynthesis","Stages of Photosynthesis","Etapas de la fotosíntesis"],
        [11152,"rates-of-photosynthesis","Rates of Photosynthesis","Velocidad de la fotosíntesis"],
        [11153,"cellular-respiration","Cellular Respiration","Respiración celular"],
        [11154,"stages-of-cellular-respiration","Stages of Cellular Respiration","Etapas de la respiración celular"],
        [11155,"fermentation","Fermentation","Fermentación"],
        [11156,"linking-photosynthesis-and-respiration","Linking Photosynthesis and Respiration","Conexión entre la fotosíntesis y la respiración"]
      ]},
      {"id":11177,"n":9,"path":"unit-9-dna-and-gene-expression","en":"DNA and Gene Expression","es":"ADN y expresión génica","guide":1,"lessons":[
        [11181,"discovery-of-dna-structure","Discovery of DNA’s Structure","Descubrimiento de la estructura del ADN"],
        [11191,"nucleotides-and-base-pairing","Nucleotides and Base Pairing","Nucleótidos y apareamiento de bases"],
        [11200,"dna-replication","DNA Replication","Replicación del ADN"],
        [11208,"types-of-rna","Types of RNA","Tipos de ARN"],
        [11217,"transcription","Transcription","Transcripción"],
        [11227,"translation","Translation","Traducción"],
        [11236,"mutations","Mutations","Mutaciones"]
      ]},
      {"id":11301,"n":10,"path":"unit-10-heredity","en":"Heredity","es":"Herencia","guide":1,"lessons":[
        [11305,"asexual-reproduction","Asexual Reproduction","Reproducción asexual"],
        [11306,"meiosis","Meiosis","Meiosis"],
        [11307,"chromosomal-disorders-and-karyotypes","Chromosomal Disorders and Karyotypes","Trastornos cromosómicos y cariotipos"],
        [11308,"mendelian-inheritance","Mendelian Inheritance","Herencia mendeliana"],
        [11309,"punnett-squares","Punnett Squares","Cuadros de Punnett"],
        [11310,"non-mendelian-inheritance","Non-Mendelian Inheritance","Herencia no mendeliana"],
        [11311,"pedigrees","Pedigrees","Árboles genealógicos"],
        [11312,"dna-technology","DNA Technology","Tecnología del ADN"],
        [11313,"genetic-engineering","Genetic Engineering","Ingeniería genética"]
      ]}
    ]},
    {"id":"cbio","path":"/science/college-biology/","en":"AP® Biology","es":"Biología AP®","ap":1,"units":[
      {"id":25640,"n":1,"path":"unit-1-chemistry-of-life","en":"Chemistry of Life","es":"Química de la vida","guide":1,"frq":1,"review":1,"lessons":[
        [25641,"1-1-structure-of-water-and-hydrogen-bonding","1.1 Structure of Water and Hydrogen Bonding","1.1 Estructura del agua y puentes de hidrógeno"],
        [25642,"1-2-elements-of-life","1.2 Elements of Life","1.2 Elementos de la vida"],
        [25643,"1-3-introduction-to-macromolecules","1.3 Introduction to Macromolecules","1.3 Introducción a las macromoléculas"],
        [25644,"1-4-carbohydrates","1.4 Carbohydrates","1.4 Carbohidratos"],
        [25645,"1-5-lipids","1.5 Lipids","1.5 Lípidos"],
        [25646,"1-6-nucleic-acids","1.6 Nucleic Acids","1.6 Ácidos nucleicos"],
        [25647,"1-7-proteins","1.7 Proteins","1.7 Proteínas"]
      ]},
      {"id":25709,"n":2,"path":"unit-2-cells","en":"Cells","es":"Células","guide":1,"frq":1,"review":1,"lessons":[
        [25710,"2-1-cell-structure-and-function","2.1 Cell Structure and Function","2.1 Estructura y función celular"],
        [25711,"2-2-cell-size","2.2 Cell Size","2.2 Tamaño celular"],
        [25712,"2-3-plasma-membrane","2.3 Plasma Membrane","2.3 Membrana plasmática"],
        [25713,"2-4-membrane-permeability","2.4 Membrane Permeability","2.4 Permeabilidad de la membrana"],
        [25714,"2-5-membrane-transport","2.5 Membrane Transport","2.5 Transporte a través de la membrana"],
        [25715,"2-6-facilitated-diffusion","2.6 Facilitated Diffusion","2.6 Difusión facilitada"],
        [25716,"2-7-tonicity-and-osmoregulation","2.7 Tonicity and Osmoregulation","2.7 Tonicidad y osmorregulación"],
        [25717,"2-8-mechanisms-of-transport","2.8 Mechanisms of Transport","2.8 Mecanismos de transporte"],
        [25718,"2-9-cell-compartmentalization","2.9 Cell Compartmentalization","2.9 Compartimentalización celular"],
        [25719,"2-10-origins-of-cell-compartmentalization","2.10 Origins of Cell Compartmentalization","2.10 Orígenes de la compartimentalización celular"]
      ]},
      {"id":25810,"n":3,"path":"unit-3-cellular-energetics","en":"Cellular Energetics","es":"Energética celular","guide":1,"frq":1,"review":1,"lessons":[
        [25811,"3-1-enzymes","3.1 Enzymes","3.1 Enzimas"],
        [25812,"3-2-environmental-impacts-on-enzyme-function","3.2 Environmental Impacts on Enzyme Function","3.2 Efectos del ambiente en la función de las enzimas"],
        [25813,"3-3-cellular-energy","3.3 Cellular Energy","3.3 Energía celular"],
        [25814,"3-4-photosynthesis","3.4 Photosynthesis","3.4 Fotosíntesis"],
        [25815,"3-5-cellular-respiration","3.5 Cellular Respiration","3.5 Respiración celular"]
      ]},
      {"id":25863,"n":4,"path":"unit-4-cell-communication-and-cell-cycle","en":"Cell Communication and Cell Cycle","es":"Comunicación celular y ciclo celular","guide":1,"frq":1,"review":1,"lessons":[
        [25864,"4-1-cell-communication","4.1 Cell Communication","4.1 Comunicación celular"],
        [25865,"4-2-introduction-to-signal-transduction","4.2 Introduction to Signal Transduction","4.2 Introducción a la transducción de señales"],
        [25866,"4-3-signal-transduction-pathways","4.3 Signal Transduction Pathways","4.3 Rutas de transducción de señales"],
        [25867,"4-4-feedback","4.4 Feedback","4.4 Retroalimentación"],
        [25868,"4-5-cell-cycle","4.5 Cell Cycle","4.5 Ciclo celular"],
        [25869,"4-6-regulation-of-cell-cycle","4.6 Regulation of Cell Cycle","4.6 Regulación del ciclo celular"]
      ]},
      {"id":25910,"n":5,"path":"unit-5-heredity","en":"Heredity","es":"Herencia","guide":1,"frq":1,"review":1,"lessons":[
        [25911,"5-1-meiosis","5.1 Meiosis","5.1 Meiosis"],
        [25912,"5-2-meiosis-and-genetic-diversity","5.2 Meiosis and Genetic Diversity","5.2 Meiosis y diversidad genética"],
        [25913,"5-3-mendelian-genetics","5.3 Mendelian Genetics","5.3 Genética mendeliana"],
        [25914,"5-4-non-mendelian-genetics","5.4 Non-Mendelian Genetics","5.4 Genética no mendeliana"],
        [25915,"5-5-environmental-effects-on-phenotype","5.5 Environmental Effects on Phenotype","5.5 Efectos del ambiente en el fenotipo"]
      ]},
      {"id":25965,"n":6,"path":"unit-6-gene-expression-and-regulation","en":"Gene Expression and Regulation","es":"Expresión y regulación génica","guide":1,"frq":1,"review":1,"lessons":[
        [25966,"6-1-dna-and-rna-structure","6.1 DNA and RNA Structure","6.1 Estructura del ADN y del ARN"],
        [25967,"6-2-dna-replication","6.2 DNA Replication","6.2 Replicación del ADN"],
        [25968,"6-3-transcription-and-rna-processing","6.3 Transcription and RNA Processing","6.3 Transcripción y procesamiento del ARN"],
        [25969,"6-4-translation","6.4 Translation","6.4 Traducción"],
        [25970,"6-5-regulation-of-gene-expression","6.5 Regulation of Gene Expression","6.5 Regulación de la expresión génica"],
        [25971,"6-6-gene-expression-and-cell-specialization","6.6 Gene Expression and Cell Specialization","6.6 Expresión génica y especialización celular"],
        [25972,"6-7-mutations","6.7 Mutations","6.7 Mutaciones"],
        [25973,"6-8-biotechnology","6.8 Biotechnology","6.8 Biotecnología"]
      ]},
      {"id":26040,"n":7,"path":"unit-7-natural-selection","en":"Natural Selection","es":"Selección natural","guide":1,"frq":1,"lessons":[
        [26041,"7-1-introduction-to-natural-selection","7.1 Introduction to Natural Selection","7.1 Introducción a la selección natural"],
        [26042,"7-2-natural-selection","7.2 Natural Selection","7.2 Selección natural"],
        [26043,"7-3-artificial-selection","7.3 Artificial Selection","7.3 Selección artificial"],
        [26044,"7-4-population-genetics","7.4 Population Genetics","7.4 Genética de poblaciones"],
        [26045,"7-5-hardy-weinberg-equilibrium","7.5 Hardy-Weinberg Equilibrium","7.5 Equilibrio de Hardy-Weinberg"],
        [26046,"7-6-evidence-of-evolution","7.6 Evidence of Evolution","7.6 Evidencia de la evolución"],
        [26047,"7-7-common-ancestry","7.7 Common Ancestry","7.7 Ancestro común"],
        [26048,"7-8-continuing-evolution","7.8 Continuing Evolution","7.8 La evolución continúa"],
        [26049,"7-9-phylogeny","7.9 Phylogeny","7.9 Filogenia"],
        [26050,"7-10-speciation","7.10 Speciation","7.10 Especiación"],
        [26051,"7-11-variations-in-populations","7.11 Variations in Populations","7.11 Variación en las poblaciones"],
        [26052,"7-12-origins-of-life-on-earth","7.12 Origins of Life on Earth","7.12 Orígenes de la vida en la Tierra","v"]
      ]},
      {"id":26102,"n":8,"path":"unit-8-ecology","en":"Ecology","es":"Ecología","guide":1,"frq":1,"lessons":[
        [26103,"8-1-responses-to-the-environment","8.1 Responses to the Environment","8.1 Respuestas al ambiente","v"],
        [26104,"8-2-energy-flow-through-ecosystems","8.2 Energy Flow Through Ecosystems","8.2 Flujo de energía en los ecosistemas","v"],
        [26105,"8-3-population-ecology","8.3 Population Ecology","8.3 Ecología de poblaciones","v"],
        [26106,"8-4-effect-of-density-on-populations","8.4 Effect of Density on Populations","8.4 Efecto de la densidad en las poblaciones","v"],
        [26107,"8-5-community-ecology","8.5 Community Ecology","8.5 Ecología de comunidades","v"],
        [26108,"8-6-biodiversity","8.6 Biodiversity","8.6 Biodiversidad","v"],
        [26109,"8-7-disruptions-in-ecosystems","8.7 Disruptions in Ecosystems","8.7 Alteraciones en los ecosistemas","v"]
      ]}
    ]},
    {"id":"qs","path":"/science/quantitative-skills/","en":"Quantitative Skills","es":"Habilidades cuantitativas","units":[
      {"id":2855,"n":1,"path":"numbers","en":"Numbers","es":"Números","lessons":[
        [2873,"scientific-notation","Scientific Notation","Notación científica","c"],
        [2874,"significant-figures","Significant Figures","Cifras significativas","c"],
        [2875,"calculator-skills","Calculator Skills","Habilidades con la calculadora","c"]
      ]},
      {"id":2856,"n":2,"path":"units","en":"Units","es":"Unidades","lessons":[
        [2876,"metric-prefixes","Metric Prefixes","Prefijos métricos","c"],
        [2877,"unit-conversions","Unit Conversions","Conversiones de unidades","c"],
        [2878,"dimensional-analysis","Dimensional Analysis","Análisis dimensional","c"]
      ]},
      {"id":2857,"n":3,"path":"ratios-and-percents","en":"Ratios and Percents","es":"Razones y porcentajes","lessons":[
        [2879,"ratios-and-proportions","Ratios and Proportions","Razones y proporciones","c"],
        [2880,"percents","Percents","Porcentajes","c"],
        [2881,"percent-error-and-percent-change","Percent Error and Percent Change","Error porcentual y cambio porcentual","c"]
      ]},
      {"id":2860,"n":4,"path":"equations","en":"Equations","es":"Ecuaciones","lessons":[
        [2882,"reading-formulas","Reading Formulas","Lectura de fórmulas","c"],
        [2883,"rearranging-equations","Rearranging Equations","Despeje de ecuaciones","c"],
        [2884,"substituting-with-units","Substituting with Units","Sustitución con unidades","c"]
      ]},
      {"id":2861,"n":5,"path":"graphs-and-change","en":"Graphs and Change","es":"Gráficas y cambio","lessons":[
        [2885,"reading-graphs","Reading Graphs","Lectura de gráficas","c"],
        [2886,"slope-and-rate-of-change","Slope and Rate of Change","Pendiente y razón de cambio","c"],
        [2887,"direct-and-inverse-relationships","Direct and Inverse Relationships","Relaciones directas e inversas","c"]
      ]},
      {"id":2862,"n":6,"path":"advanced-tools","en":"Advanced Tools","es":"Herramientas avanzadas","lessons":[
        [2888,"exponents-and-logarithms","Exponents and Logarithms","Exponentes y logaritmos","c"],
        [2890,"trigonometry-basics","Trigonometry Basics","Conceptos básicos de trigonometría","c"],
        [2891,"vectors","Vectors","Vectores","c"]
      ]},
      {"id":25770,"n":7,"path":"statistics","en":"Statistics","es":"Estadística","lessons":[
        [25771,"mean-range-and-standard-deviation","Mean, Range, and Standard Deviation","Media, rango y desviación estándar"],
        [25772,"standard-error-and-error-bars","Standard Error and Error Bars","Error estándar y barras de error"],
        [25773,"probability-rules","Probability Rules","Reglas de probabilidad"],
        [25774,"null-hypothesis-and-chi-square","Null Hypothesis and Chi-Square","Hipótesis nula y chi cuadrada"]
      ]}
    ]}
  ]};
  if (typeof module === "object" && module.exports) module.exports = data;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="test-study-planner"]');
  if (root) root.addEventListener("zsa:request-data", function (event) { event.detail.receive(data); });
}());
