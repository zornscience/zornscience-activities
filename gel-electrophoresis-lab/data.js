(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish AP® Biology lesson 6.8: electroforesis
  // en gel, escalera de ADN (marcador de peso molecular, M on the gel), enzima de restricción, sitio de restricción,
  // pares de bases, plásmido, PCR, repeticiones cortas en tándem, solución amortiguadora, banco de palabras, afirmación,
  // evidencia y razonamiento. New terms (pozo, colorante de carga, fuente de poder, cámara de electroforesis, curva
  // estándar, mapa de restricción, digestión doble, perfil de ADN, sospechoso, pb, tiñe el gel) are in
  // SPANISH_TERMS.md with their sources. Enzyme names (EcoRI, BamHI) and symbols stay as written. Numbers keep the
  // decimal point and have no thousands comma.
  const es = {
    // Page, header, dialogs and the run bar (as in the other labs)
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Close": "Cerrar",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your run and answers are not included.": "Comparte la actividad desde cero. No se incluyen tu ensayo ni tus respuestas.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Back to the lesson": "Volver a la lección",
    "About this model": "Acerca de este modelo",
    "All activities": "Todas las actividades",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Share activity": "Compartir actividad",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está respaldada.",
    "Some sentences need work. Read the notes, change a word and check again.":
      "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.":
      "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos abajo.",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Open this run": "Abrir este ensayo",
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",

    "Run number {n}": "Número de ensayo {n}",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Slow motion": "Cámara lenta",
    "Slow motion is off.": "La cámara lenta está desactivada.",
    "Try a new run": "Probar un ensayo nuevo",
    "Explain it": "Explícalo",
    "(done)": "(terminada)",
    "Part {n} of 5": "Parte {n} de 5",
    "Your results": "Tus resultados",
    "Go on to {part}": "Sigue con {part}",
    "Every run has its own samples, Plasmid X and suspects. 1% agarose gel at 100 V.": "Cada ensayo tiene sus propias muestras, su Plásmido X y sus sospechosos. Gel de agarosa al 1% a 100 V.",
    "A new run gives new samples, a new plasmid and new suspects, and clears your results and answers. Start a new run?":
      "Un ensayo nuevo trae muestras, un plásmido y sospechosos nuevos, y borra tus resultados y respuestas. ¿Empezar un ensayo nuevo?",
    "Slow motion is on: runs, stains and measurements play at one fifth of their speed.": "La cámara lenta está activada: las corridas, las tinciones y las mediciones van a una quinta parte de su velocidad.",
    "New run. The samples, Plasmid X and the suspects are new, and your results and answers are cleared.": "Ensayo nuevo. Las muestras, el Plásmido X y los sospechosos son nuevos, y se borraron tus resultados y respuestas.",

    // The five parts
    "Run a gel": "Corre un gel",
    "Standard curve": "Curva estándar",
    "Restriction map": "Mapa de restricción",
    "Fingerprint": "Perfil de ADN",

    // Names, units and lanes
    "Sample A": "Muestra A",
    "Sample B": "Muestra B",
    "Sample C": "Muestra C",
    "Suspect {n}": "Sospechoso {n}",
    "{n} bp": "{n} pb",
    "{v} bp": "{v} pb",
    "? bp": "? pb",
    "{d} mm": "{d} mm",
    "{n} min": "{n} min",
    "1 in {v}": "1 de cada {v}",
    "about {n}": "unos {n}",
    "{d} (about {n} bp)": "{d} (unos {n} pb)",
    "{n} (bright)": "{n} (brillante)",
    "Ladder": "Escalera",
    "L": "M",
    "E": "E",

    // Bench 1: the gel box
    "Gel box": "Cámara de electroforesis",
    "A gel box with four lanes: the DNA ladder (L) and Samples A, B and C.": "Una cámara de electroforesis con cuatro carriles: la escalera de ADN (M) y las Muestras A, B y C.",
    "The wells are at the black (−) electrode.": "Los pozos están en el electrodo negro (−).",
    "The wells are at the red (+) electrode.": "Los pozos están en el electrodo rojo (+).",
    "Run time: {n} minutes. Not run yet.": "Tiempo de corrida: {n} minutos. Todavía no se corre.",
    "Run time: {n} minutes.": "Tiempo de corrida: {n} minutos.",
    "The DNA ran out of the wells toward the red (+) electrode and into the buffer.": "El ADN salió de los pozos hacia el electrodo rojo (+) y se fue a la solución amortiguadora.",
    "Ran {n} minutes. The DNA cannot be seen until the gel is stained.": "Se corrió {n} minutos. El ADN no se ve hasta que se tiñe el gel.",
    "Stained after {n} minutes: Sample A moved {a}, Sample B {b} and Sample C {c}.": "Teñido después de {n} minutos: la Muestra A avanzó {a}, la Muestra B {b} y la Muestra C {c}.",
    "Power supply": "Fuente de poder",
    "Voltage": "Voltaje",
    "Timer": "Cronómetro",
    "Stained gel on a blue light": "Gel teñido sobre una luz azul",
    "Black lead (−)": "Cable negro (−)",
    "Red lead (+)": "Cable rojo (+)",
    "Purple and teal: loading dyes": "Morado y verde azulado: colorantes de carga",
    "Running at 100 V. The DNA cannot be seen yet; the loading dyes show how far the run has got.":
      "Corriendo a 100 V. El ADN todavía no se ve; los colorantes de carga muestran cuánto ha avanzado la corrida.",
    "The dyes left the wells toward the red (+) electrode and ran into the buffer. The DNA went the same way. Pour a new gel with the wells at the black (−) electrode.":
      "Los colorantes salieron de los pozos hacia el electrodo rojo (+) y se fueron a la solución amortiguadora. El ADN se fue por el mismo lado. Prepara un gel nuevo con los pozos en el electrodo negro (−).",
    "The run is over. Stain the gel to see the DNA.": "La corrida terminó. Tiñe el gel para ver el ADN.",
    "No bands: the DNA left the gel. Pour a new gel with the wells at the black (−) electrode.": "No hay bandas: el ADN salió del gel. Prepara un gel nuevo con los pozos en el electrodo negro (−).",
    "Stained. The bands glow on the blue light. Each band is DNA of one size.": "Teñido. Las bandas brillan sobre la luz azul. Cada banda es ADN de un solo tamaño.",
    "A new gel is poured and loaded.": "Se preparó y se cargó un gel nuevo.",
    "Wells at the": "Pozos en el",
    "Black (−) electrode": "Electrodo negro (−)",
    "Red (+) electrode": "Electrodo rojo (+)",
    "Run time": "Tiempo de corrida",
    "Running": "Corriendo",
    "Run the gel": "Corre el gel",
    "Stain the gel": "Tiñe el gel",
    "Pour a new gel": "Prepara un gel nuevo",
    "Distance from the well after {n} minutes: Sample A {a}, Sample B {b}, Sample C {c}.": "Distancia desde el pozo después de {n} minutos: Muestra A {a}, Muestra B {b}, Muestra C {c}.",
    "Your gel: distance each sample moved from its well": "Tu gel: distancia que avanzó cada muestra desde su pozo",
    "Lane": "Carril",
    "DNA": "ADN",
    "Run time (min)": "Tiempo de corrida (min)",
    "Distance (mm)": "Distancia (mm)",
    "DNA ladder (10 sizes from 10000 bp to 250 bp)": "Escalera de ADN (10 tamaños de 10000 pb a 250 pb)",
    "See part 2": "Ve la parte 2",
    "Lost": "Perdido",

    // Bench 2: the ruler and the standard curve
    "Ruler and standard curve": "Regla y curva estándar",
    "The stained gel after 45 minutes, beside a millimeter ruler that starts at the wells.": "El gel teñido después de 45 minutos, junto a una regla en milímetros que empieza en los pozos.",
    "Every band is measured: the ladder bands and Samples A, B and C are in the table.": "Todas las bandas están medidas: las bandas de la escalera y las Muestras A, B y C están en la tabla.",
    "Reading": "Lectura",
    "Lane 1: ladder. Lanes 2 to 4: Samples A, B and C.": "Carril 1: escalera. Carriles 2 a 4: Muestras A, B y C.",
    "Measuring each band from the bottom of its well.": "Midiendo cada banda desde el fondo de su pozo.",
    "Every band is measured. The table and the graph show the distances.": "Todas las bandas están medidas. La tabla y la gráfica muestran las distancias.",
    "Measuring": "Midiendo",
    "Measured": "Medidas",
    "Measure the bands": "Mide las bandas",
    "Standard curve data: 45 minutes at 100 V": "Datos de la curva estándar: 45 minutos a 100 V",
    "Band": "Banda",
    "Size (bp)": "Tamaño (pb)",
    "log₁₀ of size": "log₁₀ del tamaño",
    "Graph: size of each ladder band against distance": "Gráfica: tamaño de cada banda de la escalera contra la distancia",
    "Size axis": "Eje del tamaño",
    "Log scale": "Escala logarítmica",
    "Base pairs": "Pares de bases",
    "Size on a log scale.": "Tamaño en escala logarítmica.",
    "Size in base pairs.": "Tamaño en pares de bases.",
    "No points yet. Measure the bands to plot them.": "Todavía no hay puntos. Mide las bandas para graficarlas.",
    "With size on a log scale, the ladder's points fall on a straight line.": "Con el tamaño en escala logarítmica, los puntos de la escalera quedan sobre una línea recta.",
    "With size in base pairs, the ladder's points fall on a curve that bends sharply.": "Con el tamaño en pares de bases, los puntos de la escalera quedan sobre una curva muy doblada.",
    "Sample B moved {d} and is about {n} bp.": "La Muestra B avanzó {d} y mide unos {n} pb.",
    "Distance from the well (mm)": "Distancia desde el pozo (mm)",
    "Size (bp, log scale)": "Tamaño (pb, escala logarítmica)",

    // Bench 3: Plasmid X
    "Gel: Plasmid X": "Gel: Plásmido X",
    "Plasmid X": "Plásmido X",
    "Plasmid X, a circle of DNA with one EcoRI site at 0 bp, beside a gel of the ladder and three digests: EcoRI (E), BamHI (B) and both (E+B).":
      "El Plásmido X, un círculo de ADN con un sitio de EcoRI en 0 pb, junto a un gel con la escalera y tres digestiones: EcoRI (E), BamHI (B) y las dos (E+B).",
    "{digest}: {bands}.": "{digest}: {bands}.",
    "Not run yet.": "Todavía no se corre.",
    "Map: BamHI at {a} bp and {b} bp.": "Mapa: BamHI en {a} pb y {b} pb.",
    "BamHI: blue": "BamHI: azul",
    "BamHI sites: ?": "Sitios de BamHI: ?",
    "Clockwise from EcoRI at 0": "En el sentido de las manecillas del reloj desde EcoRI en 0",
    "Three tubes of Plasmid X, each cut with its enzymes for 1 hour at 37 °C.": "Tres tubos del Plásmido X, cada uno cortado con sus enzimas durante 1 hora a 37 °C.",
    "Running the digests at 100 V for 45 minutes.": "Corriendo las digestiones a 100 V durante 45 minutos.",
    "Running the evidence and the suspects at 100 V for 45 minutes.": "Corriendo la evidencia y a los sospechosos a 100 V durante 45 minutos.",
    "The gel is stained. The table gives each band's distance and its size from the standard curve.": "El gel está teñido. La tabla da la distancia de cada banda y su tamaño según la curva estándar.",
    "The gel is stained. Compare each suspect's bands with the evidence's bands.": "El gel está teñido. Compara las bandas de cada sospechoso con las bandas de la evidencia.",
    "Ran": "Corrido",
    "Digest and run the gel": "Digiere y corre el gel",
    "Plasmid X digests: bands and sizes from the standard curve": "Digestiones del Plásmido X: bandas y tamaños según la curva estándar",
    "Enzymes": "Enzimas",
    "Bands": "Bandas",
    "Size from the curve (bp)": "Tamaño según la curva (pb)",

    // Bench 4: the DNA fingerprint
    "Gel: DNA fingerprint": "Gel: perfil de ADN",
    "A gel of the ladder (L), the crime scene evidence (E) and Suspects 1 to 4. Each lane holds PCR copies of three tandem repeat regions.":
      "Un gel con la escalera (M), la evidencia de la escena del crimen (E) y los Sospechosos 1 a 4. Cada carril tiene copias por PCR de tres regiones de repeticiones cortas en tándem.",
    "Evidence: {bands} bp.": "Evidencia: {bands} pb.",
    "{who}: {bands} bp.": "{who}: {bands} pb.",
    "Guide lines run across the gel from the evidence's bands.": "Las líneas guía cruzan el gel desde las bandas de la evidencia.",
    "Evidence and suspects' DNA, copied by PCR": "ADN de la evidencia y de los sospechosos, copiado por PCR",
    "Guide lines from the evidence": "Líneas guía desde la evidencia",
    "Off": "Apagadas",
    "On": "Encendidas",
    "Guide lines are off.": "Las líneas guía están apagadas.",
    "DNA fingerprint: band sizes from the standard curve (bp)": "Perfil de ADN: tamaños de las bandas según la curva estándar (pb)",
    "DNA from": "ADN de",
    "Bands (bp)": "Bandas (pb)",
    "Crime scene evidence": "Evidencia de la escena del crimen",
    "A bright band is two copies of the same length, one from each parent.": "Una banda brillante son dos copias de la misma longitud, una de cada progenitor.",

    // Part 1
    "Right. Each nucleotide has a phosphate group with a negative charge, so DNA is pulled toward the positive (red) electrode.":
      "Correcto. Cada nucleótido tiene un grupo fosfato con carga negativa, así que el ADN es atraído hacia el electrodo positivo (rojo).",
    "The bases are not what carries the charge. The phosphate groups in DNA's backbone are negative.": "Las bases no son las que llevan la carga. Los grupos fosfato del esqueleto del ADN son negativos.",
    "The buffer does not flow along the gel. The electric field pulls the negatively charged DNA toward the positive electrode.":
      "La solución amortiguadora no fluye a lo largo del gel. El campo eléctrico jala al ADN, que tiene carga negativa, hacia el electrodo positivo.",
    "The dye only shows how far the run has got. The DNA moves on its own because it is negatively charged.": "El colorante solo muestra cuánto ha avanzado la corrida. El ADN se mueve por sí mismo porque tiene carga negativa.",
    "Right. {name} moved farthest from its well, so its fragment is the shortest.": "Correcto. La {name} avanzó más lejos de su pozo, así que su fragmento es el más corto.",
    "Find the band that moved farthest from the wells. Shorter DNA moves farther.": "Busca la banda que avanzó más lejos de los pozos. El ADN más corto avanza más.",
    "That sample moved the least, so it holds the longest DNA. Shorter DNA moves farther.": "Esa muestra avanzó menos, así que tiene el ADN más largo. El ADN más corto avanza más.",
    "Right. The agarose is a mesh of tiny pores. Short fragments slip through it easily, and long ones get held back.":
      "Correcto. La agarosa es una red de poros diminutos. Los fragmentos cortos pasan por ella con facilidad y los largos se quedan atrás.",
    "Every base pair adds the same negative charge, so the charge per length is about the same for short and long DNA. The gel's pores sort them.":
      "Cada par de bases agrega la misma carga negativa, así que la carga por longitud es casi igual en el ADN corto y en el largo. Los poros del gel los separan.",
    "The gel lies flat, so gravity does not pull the DNA along it. The gel's pores hold back long fragments.": "El gel está acostado, así que la gravedad no jala al ADN a lo largo de él. Los poros del gel frenan a los fragmentos largos.",
    "The DNA is not heated apart. Short fragments slip through the gel's pores more easily than long ones.": "El ADN no se separa por calor. Los fragmentos cortos pasan por los poros del gel con más facilidad que los largos.",
    "Load a DNA ladder and three PCR samples into the wells, connect the power supply and run the gel. Then stain it to see the DNA.":
      "Carga una escalera de ADN y tres muestras de PCR en los pozos, conecta la fuente de poder y corre el gel. Luego tíñelo para ver el ADN.",
    "Pour a new gel, put the wells at the black (−) electrode and run it again.": "Prepara un gel nuevo, pon los pozos en el electrodo negro (−) y córrelo otra vez.",
    "Run and stain the gel with the wells at the black (−) electrode to open step 1.": "Corre y tiñe el gel con los pozos en el electrodo negro (−) para abrir el paso 1.",
    "Step 1. The DNA moved away from the black (−) electrode toward the red (+) electrode. Why?": "Paso 1. El ADN se alejó del electrodo negro (−) hacia el electrodo rojo (+). ¿Por qué?",
    "DNA's phosphate groups are negatively charged": "Los grupos fosfato del ADN tienen carga negativa",
    "DNA's bases are positively charged": "Las bases del ADN tienen carga positiva",
    "The buffer flows toward the red electrode": "La solución amortiguadora fluye hacia el electrodo rojo",
    "The loading dye pulls the DNA along": "El colorante de carga jala al ADN",
    "Step 2. Which sample holds the shortest DNA?": "Paso 2. ¿Qué muestra tiene el ADN más corto?",
    "Step 3. Why do short fragments move farther than long ones in the same time?": "Paso 3. ¿Por qué los fragmentos cortos avanzan más que los largos en el mismo tiempo?",
    "They slip through the pores of the agarose more easily": "Pasan por los poros de la agarosa con más facilidad",
    "They have more negative charge": "Tienen más carga negativa",
    "They are lighter, so gravity pulls them less": "Son más ligeros, así que la gravedad los jala menos",
    "The current heats them apart": "La corriente los separa con calor",
    "DNA is negatively charged, so it moves toward the positive electrode, and the gel's pores let short fragments move farther. Next, use the ladder to find a sample's size.":
      "El ADN tiene carga negativa, así que se mueve hacia el electrodo positivo, y los poros del gel dejan que los fragmentos cortos avancen más. Ahora usa la escalera para encontrar el tamaño de una muestra.",

    // Part 2
    "Right. Each time the size is multiplied by the same amount, the band moves about the same distance less, so size on a log scale against distance is a straight line.":
      "Correcto. Cada vez que el tamaño se multiplica por la misma cantidad, la banda avanza casi la misma distancia menos, así que el tamaño en escala logarítmica contra la distancia es una línea recta.",
    "Switch the graph to base pairs: the points bend into a curve. Switch to the log scale: they line up.": "Cambia la gráfica a pares de bases: los puntos se doblan en una curva. Cambia a escala logarítmica: se alinean.",
    "Only one of the graphs is straight. Switch between the two and compare.": "Solo una de las gráficas es recta. Cambia entre las dos y compáralas.",
    "Look at the log scale graph: the points fall close to the dashed straight line.": "Mira la gráfica en escala logarítmica: los puntos quedan cerca de la línea recta discontinua.",
    "Right. Sample B moved {d}. Read across from the line at that distance: about {n} bp.": "Correcto. La Muestra B avanzó {d}. Lee el valor de la línea en esa distancia: unos {n} pb.",
    "That is the nearest ladder band. Read the size from the line at {d}, between the bands.": "Esa es la banda de la escalera más cercana. Lee el tamaño en la línea a {d}, entre las bandas.",
    "Measure from the well, not from the far end of the gel. Sample B is {d} from its well.": "Mide desde el pozo, no desde el otro extremo del gel. La Muestra B está a {d} de su pozo.",
    "Check the log scale: each gridline is a size, not a power. The line at {d} reads about {n} bp.": "Revisa la escala logarítmica: cada línea de la cuadrícula es un tamaño, no una potencia. La línea a {d} marca unos {n} pb.",
    "The same ladder and samples ran for 45 minutes. Measure how far each band moved, then make a standard curve from the ladder's known sizes.":
      "La misma escalera y las mismas muestras corrieron 45 minutos. Mide cuánto avanzó cada banda y luego haz una curva estándar con los tamaños conocidos de la escalera.",
    "Measure the bands to open step 1.": "Mide las bandas para abrir el paso 1.",
    "Step 1. Switch the size axis between the log scale and base pairs. On which graph do the ladder's points fall on a straight line?":
      "Paso 1. Cambia el eje del tamaño entre la escala logarítmica y los pares de bases. ¿En qué gráfica quedan los puntos de la escalera sobre una línea recta?",
    "Size on a log scale against distance": "Tamaño en escala logarítmica contra la distancia",
    "Size in base pairs against distance": "Tamaño en pares de bases contra la distancia",
    "Both graphs": "En las dos gráficas",
    "Neither graph": "En ninguna de las dos",
    "Step 2. Sample B moved {d}. Use the standard curve. About how long is Sample B's DNA?": "Paso 2. La Muestra B avanzó {d}. Usa la curva estándar. ¿Más o menos qué tan largo es el ADN de la Muestra B?",
    "A standard curve turns a distance into a size. Next, use sizes to map the cut sites of a plasmid.": "Una curva estándar convierte una distancia en un tamaño. Ahora usa tamaños para hacer el mapa de los sitios de corte de un plásmido.",

    // Part 3
    "Right. Plasmid X is a circle. One cut opens it into one straight piece, so one band means one EcoRI site.":
      "Correcto. El Plásmido X es un círculo. Un corte lo abre en una sola pieza lineal, así que una banda significa un sitio de EcoRI.",
    "If EcoRI did not cut, the plasmid would stay a circle. The EcoRI lane shows one straight piece of about {n} bp.": "Si EcoRI no cortara, el plásmido seguiría siendo un círculo. El carril de EcoRI muestra una pieza lineal de unos {n} pb.",
    "Two cuts in a circle make two pieces, so two bands. The EcoRI lane has only one band.": "Dos cortes en un círculo dan dos piezas, es decir, dos bandas. El carril de EcoRI tiene una sola banda.",
    "A circle cut at 4 sites makes 4 pieces. Count the EcoRI lane's bands.": "Un círculo cortado en 4 sitios da 4 piezas. Cuenta las bandas del carril de EcoRI.",
    "Right. The single EcoRI piece is the whole plasmid, and the BamHI pieces add up to it too: about {n} bp.": "Correcto. La única pieza de EcoRI es el plásmido completo, y las piezas de BamHI también suman eso: unos {n} pb.",
    "Each lane holds a whole plasmid cut a different way. Add the bands of one lane only.": "Cada carril tiene un plásmido completo cortado de otra manera. Suma las bandas de un solo carril.",
    "That is only the larger BamHI piece. Add both BamHI pieces, or use the single EcoRI band.": "Esa es solo la pieza más grande de BamHI. Suma las dos piezas de BamHI o usa la única banda de EcoRI.",
    "The EcoRI lane's one band is the whole circle opened out, not half of it.": "La única banda del carril de EcoRI es el círculo completo abierto, no la mitad.",
    "Right. This map gives every band in all three lanes.": "Correcto. Este mapa da todas las bandas de los tres carriles.",
    "This map gives the right BamHI lane, but the double digest would show {list} bp. Compare with lane 4.": "Este mapa da bien el carril de BamHI, pero la digestión doble mostraría {list} pb. Compáralo con el carril 4.",
    "One BamHI site would leave one band in the BamHI lane. That lane has two bands, so there are two BamHI sites.": "Un solo sitio de BamHI dejaría una banda en el carril de BamHI. Ese carril tiene dos bandas, así que hay dos sitios de BamHI.",
    "Band sizes are lengths between cuts, not positions. This map's double digest would show {list} bp. Compare with lane 4.": "Los tamaños de las bandas son longitudes entre cortes, no posiciones. La digestión doble de este mapa mostraría {list} pb. Compáralo con el carril 4.",
    "One BamHI site, at {a} bp": "Un solo sitio de BamHI, en {a} pb",
    "BamHI at {a} bp and {b} bp": "BamHI en {a} pb y {b} pb",
    "Plasmid X was cut with EcoRI, with BamHI, and with both. Use the bands' sizes to find where the enzymes cut.": "El Plásmido X se cortó con EcoRI, con BamHI y con las dos. Usa los tamaños de las bandas para encontrar dónde cortan las enzimas.",
    "Digest and run the gel to open step 1.": "Digiere y corre el gel para abrir el paso 1.",
    "Step 1. The EcoRI lane has one band. How many times does EcoRI cut Plasmid X?": "Paso 1. El carril de EcoRI tiene una banda. ¿Cuántas veces corta EcoRI al Plásmido X?",
    "Once": "Una vez",
    "It does not cut it": "No lo corta",
    "Twice": "Dos veces",
    "4 times": "4 veces",
    "Step 2. How long is Plasmid X?": "Paso 2. ¿Qué tan largo es el Plásmido X?",
    "Step 3. EcoRI cuts at 0 bp. Which map of the BamHI sites fits all three lanes? (Read clockwise from EcoRI.)": "Paso 3. EcoRI corta en 0 pb. ¿Qué mapa de los sitios de BamHI concuerda con los tres carriles? (Lee en el sentido de las manecillas del reloj desde EcoRI.)",
    "Pieces of a circle add up to the whole, and a double digest places one enzyme's sites against another's. Next, compare DNA fingerprints.":
      "Las piezas de un círculo suman el total, y una digestión doble ubica los sitios de una enzima respecto a los de otra. Ahora compara perfiles de ADN.",

    // Part 4
    "Right. Every band of {who} lines up with a band of the evidence, and the evidence has no band that {who} lacks.": "Correcto. Cada banda del {who} se alinea con una banda de la evidencia, y la evidencia no tiene ninguna banda que le falte al {who}.",
    "Close, but {who} has a band where the evidence has none (or lacks one the evidence has). Turn on the guide lines and check every band.":
      "Casi, pero el {who} tiene una banda donde la evidencia no tiene (o le falta una que la evidencia sí tiene). Enciende las líneas guía y revisa cada banda.",
    "Turn on the guide lines. Several of {who}'s bands do not line up with the evidence's bands.": "Enciende las líneas guía. Varias bandas del {who} no se alinean con las bandas de la evidencia.",
    "Right. The DNA at the scene has the same lengths at every region. One region that does not match rules a person out.": "Correcto. El ADN de la escena tiene las mismas longitudes en cada región. Una sola región que no coincide descarta a una persona.",
    "Matching two regions is not enough: the evidence would match at all three if it came from {who}.": "Coincidir en dos regiones no basta: la evidencia coincidiría en las tres si viniera del {who}.",
    "A mismatch is not a probability. DNA does not change from region to region, so one mismatch rules {who} out.": "Una diferencia no es una probabilidad. El ADN de una persona no cambia de una región a otra, así que una sola diferencia descarta al {who}.",
    "No more regions are needed to rule {who} out: one region that does not match already does.": "No hacen falta más regiones para descartar al {who}: una región que no coincide ya lo descarta.",
    "Right. The three regions are inherited separately, so multiply: {a} × {b} × {c} = {v}. A match by chance is about 1 in {v}.": "Correcto. Las tres regiones se heredan por separado, así que se multiplica: {a} × {b} × {c} = {v}. Una coincidencia por azar es de 1 de cada {v}.",
    "Chances that must all happen are multiplied, not added: {a} × {b} × {c}.": "Las probabilidades que deben cumplirse todas juntas se multiplican, no se suman: {a} × {b} × {c}.",
    "Matching all three regions is rarer than matching any one of them. Multiply: {a} × {b} × {c}.": "Coincidir en las tres regiones es más raro que coincidir en una sola. Multiplica: {a} × {b} × {c}.",
    "Use all three regions: {a} × {b} × {c}.": "Usa las tres regiones: {a} × {b} × {c}.",
    "DNA from a crime scene and from four suspects was copied by PCR at three regions where a short sequence repeats. Run the gel and compare the bands.":
      "Se copió por PCR el ADN de una escena del crimen y de cuatro sospechosos en tres regiones donde se repite una secuencia corta. Corre el gel y compara las bandas.",
    "Run the gel to open step 1.": "Corre el gel para abrir el paso 1.",
    "Step 1. Whose DNA matches the evidence?": "Paso 1. ¿De quién es el ADN que coincide con la evidencia?",
    "Step 2. {who} matches the evidence at two of the three regions. What can you conclude about {who}?": "Paso 2. El {who} coincide con la evidencia en dos de las tres regiones. ¿Qué puedes concluir sobre el {who}?",
    "{who} is ruled out: the third region does not match": "El {who} queda descartado: la tercera región no coincide",
    "{who} is probably the source of the evidence": "El {who} probablemente es el origen de la evidencia",
    "There is a two in three chance that the evidence is from {who}": "Hay una probabilidad de dos en tres de que la evidencia sea del {who}",
    "Nothing, until more regions are tested": "Nada, hasta que se analicen más regiones",
    "Step 3. The evidence's pattern at region 1 is found in 1 in {a} people, at region 2 in 1 in {b}, and at region 3 in 1 in {c}. What is the chance that an unrelated person matches at all three regions?":
      "Paso 3. El patrón de la evidencia en la región 1 se encuentra en 1 de cada {a} personas, en la región 2 en 1 de cada {b} y en la región 3 en 1 de cada {c}. ¿Cuál es la probabilidad de que una persona sin parentesco coincida en las tres regiones?",
    "Bands that line up at every region make a match, one mismatch rules a person out, and the chances of a match by chance multiply. Next, explain whose DNA was at the scene.":
      "Las bandas que se alinean en todas las regiones son una coincidencia, una sola diferencia descarta a una persona y las probabilidades de coincidir por azar se multiplican. Ahora explica de quién era el ADN de la escena.",

    // Part 5
    "The DNA at the crime scene came from {who}.": "El ADN de la escena del crimen era del {who}.",
    "All {n} of the evidence's bands line up with that suspect's bands, and a match at all three regions by chance happens about 1 in {odds} times.":
      "Las {n} bandas de la evidencia se alinean con las bandas de ese sospechoso, y una coincidencia por azar en las tres regiones ocurre más o menos 1 de cada {odds} veces.",
    "DNA is {charge} because of its phosphate groups, so it moves toward the {pole} electrode. The gel's pores let {short} fragments move farther, so bands at the same distance are fragments of the same {what}. People differ in how many times each region repeats, so one region that does not match {rule} a suspect.":
      "El ADN tiene {charge} por sus grupos fosfato, así que se mueve hacia el electrodo {pole}. Los poros del gel dejan que los fragmentos {short} avancen más, así que las bandas a la misma distancia son fragmentos de la misma {what}. Las personas difieren en cuántas veces se repite cada región, así que una región que no coincide {rule} a un sospechoso.",
    "negatively charged": "carga negativa",
    "positively charged": "carga positiva",
    "not charged": "carga cero",
    "positive (red)": "positivo (rojo)",
    "negative (black)": "negativo (negro)",
    "nearest": "más cercano",
    "shorter": "más cortos",
    "longer": "más largos",
    "heavier": "más pesados",
    "length": "longitud",
    "charge": "carga",
    "brightness": "intensidad",
    "rules out": "descarta",
    "proves it was": "comprueba que fue",
    "says nothing about": "no dice nada de",
    "Word bank: whose DNA": "Banco de palabras: de quién es el ADN",
    "Word bank: how many bands": "Banco de palabras: cuántas bandas",
    "Word bank: how rare a match is": "Banco de palabras: qué tan rara es una coincidencia",
    "Word bank: DNA's charge": "Banco de palabras: la carga del ADN",
    "Word bank: which electrode": "Banco de palabras: qué electrodo",
    "Word bank: which fragments move farther": "Banco de palabras: qué fragmentos avanzan más",
    "Word bank: what the gel sorts by": "Banco de palabras: con qué separa el gel",
    "Word bank: what one mismatch does": "Banco de palabras: qué hace una sola diferencia",
    "Each phosphate group in DNA's backbone carries a negative charge.": "Cada grupo fosfato del esqueleto del ADN tiene una carga negativa.",
    "Opposite charges attract: negative DNA moves toward the positive electrode.": "Las cargas opuestas se atraen: el ADN negativo se mueve hacia el electrodo positivo.",
    "Short fragments slip through the gel's pores more easily, so they move farther in the same time.": "Los fragmentos cortos pasan por los poros del gel con más facilidad, así que avanzan más en el mismo tiempo.",
    "The gel sorts DNA by length: fragments of the same length move the same distance.": "El gel separa el ADN por longitud: los fragmentos de la misma longitud avanzan la misma distancia.",
    "DNA from one person has the same lengths at every region, so one region that does not match rules a suspect out.": "El ADN de una persona tiene las mismas longitudes en cada región, así que una región que no coincide descarta a un sospechoso.",
    "Choose whose DNA it was.": "Elige de quién era el ADN.",
    "Use your part 4 gel: whose bands line up with every band of the evidence?": "Usa tu gel de la parte 4: ¿de quién son las bandas que se alinean con todas las bandas de la evidencia?",
    "Count the evidence's bands on your part 4 gel. A bright band counts once.": "Cuenta las bandas de la evidencia en tu gel de la parte 4. Una banda brillante cuenta una vez.",
    "Use your answer to part 4, step 3: multiply the three regions' chances.": "Usa tu respuesta de la parte 4, paso 3: multiplica las probabilidades de las tres regiones.",
    "Whose DNA was at the crime scene, and how do you know?": "¿De quién era el ADN de la escena del crimen y cómo lo sabes?",
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your part 4 gel and your answers.":
      "Arma una explicación. Toca una palabra de cada banco de palabras para llenar los espacios y luego comprueba. Usa tu gel de la parte 4 y tus respuestas.",
    "Run the gel in part 4 first, so the bench shows the fingerprints.": "Primero corre el gel de la parte 4, para que la mesa muestre los perfiles de ADN.",
    "Gel electrophoresis sorts DNA by length. With a ladder it measures sizes, with restriction enzymes it maps a plasmid, and with tandem repeat regions it tells one person's DNA from another's.":
      "La electroforesis en gel separa el ADN por longitud. Con una escalera mide tamaños, con enzimas de restricción hace el mapa de un plásmido y con regiones de repeticiones cortas en tándem distingue el ADN de una persona del de otra.",
    "Gel Electrophoresis and Restriction Mapping Lab": "Laboratorio de electroforesis en gel y mapas de restricción",
    "{name}, {n} min": "{name}, {n} min",
    "Ladder distances (mm)": "Distancias de la escalera (mm)",
    "{name}, 45 min": "{name}, 45 min",
    "Size of Sample B": "Tamaño de la Muestra B",
    "Plasmid X map": "Mapa del Plásmido X",
    "Chance of a match by chance": "Probabilidad de una coincidencia por azar",

    // Page, header and dialogs
    "Run DNA through an agarose gel, size fragments with a DNA ladder, map the cut sites of a plasmid and compare DNA fingerprints.":
      "Corre ADN en un gel de agarosa, mide el tamaño de fragmentos con una escalera de ADN, haz el mapa de los sitios de corte de un plásmido y compara perfiles de ADN.",
    "Part 1: Load a DNA ladder and three PCR samples, connect the power supply, run the gel and stain it to see which way DNA moves and why short fragments move farther.":
      "Parte 1: Carga una escalera de ADN y tres muestras de PCR, conecta la fuente de poder, corre el gel y tíñelo para ver hacia dónde se mueve el ADN y por qué los fragmentos cortos avanzan más.",
    "Part 2: Measure the bands, graph a standard curve from the ladder and find a sample's size.": "Parte 2: Mide las bandas, grafica una curva estándar con la escalera y encuentra el tamaño de una muestra.",
    "Part 3: Cut Plasmid X with EcoRI, with BamHI and with both, and use the bands to map the cut sites.": "Parte 3: Corta el Plásmido X con EcoRI, con BamHI y con las dos, y usa las bandas para hacer el mapa de los sitios de corte.",
    "Part 4: Compare the DNA fingerprints of crime scene evidence and four suspects.": "Parte 4: Compara los perfiles de ADN de la evidencia de una escena del crimen y de cuatro sospechosos.",
    "Part 5: Build a claim, evidence and reasoning about whose DNA was at the crime scene.": "Parte 5: Arma una afirmación, evidencia y razonamiento sobre de quién era el ADN de la escena del crimen.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same samples, plasmid and suspects.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro o maestra abrir las mismas muestras, el mismo plásmido y los mismos sospechosos.",
    "DNA's phosphate groups give it a negative charge, so in the electric field it moves from the wells toward the positive (red) electrode. The 1% agarose gel is a mesh of pores, so short fragments move farther than long ones in the same time.":
      "Los grupos fosfato del ADN le dan carga negativa, así que en el campo eléctrico se mueve desde los pozos hacia el electrodo positivo (rojo). El gel de agarosa al 1% es una red de poros, así que los fragmentos cortos avanzan más que los largos en el mismo tiempo.",
    "At 100 V a fragment moves at a steady speed, so its distance grows in step with the run time. Over the ladder's range, 250 bp to 10000 bp, the distance falls by the same amount each time the size is multiplied by 10, so size on a log scale against distance is a straight line. Each run has its own gel, so the line's slope changes a little from run to run. Real gels bend away from a straight line for the largest and smallest fragments.":
      "A 100 V un fragmento avanza con rapidez constante, así que su distancia crece al mismo ritmo que el tiempo de corrida. En el intervalo de la escalera, de 250 pb a 10000 pb, la distancia baja la misma cantidad cada vez que el tamaño se multiplica por 10, así que el tamaño en escala logarítmica contra la distancia es una línea recta. Cada ensayo tiene su propio gel, así que la pendiente de la línea cambia un poco de un ensayo a otro. En los geles reales la línea se curva para los fragmentos más grandes y más pequeños.",
    "Distances are read off the ruler to the nearest 0.5 mm, with a little scatter from where the middle of a band seems to be. The DNA cannot be seen until the gel is stained; the loading dyes only show how far the run has got.":
      "Las distancias se leen en la regla al 0.5 mm más cercano, con un poco de variación según dónde parece estar el centro de una banda. El ADN no se ve hasta que se tiñe el gel; los colorantes de carga solo muestran cuánto ha avanzado la corrida.",
    "Plasmid X is a circle. A circle cut at one site gives one piece, and cut at k sites gives k pieces, which add up to the plasmid's length. A map and its mirror image give the same gel, so maps are read clockwise from the EcoRI site at 0.":
      "El Plásmido X es un círculo. Un círculo cortado en un sitio da una pieza, y cortado en k sitios da k piezas, que suman la longitud del plásmido. Un mapa y su imagen en espejo dan el mismo gel, así que los mapas se leen en el sentido de las manecillas del reloj desde el sitio de EcoRI en 0.",
    "The fingerprint uses PCR copies of three regions where a short sequence repeats a different number of times in different people. Each person has two copies of each region, one from each parent, so one band (when both copies are the same length) or two. Real forensic labs test about 20 regions and read their lengths with capillary electrophoresis.":
      "El perfil de ADN usa copias por PCR de tres regiones donde una secuencia corta se repite un número distinto de veces en distintas personas. Cada persona tiene dos copias de cada región, una de cada progenitor, así que hay una banda (cuando las dos copias tienen la misma longitud) o dos. Los laboratorios forenses reales analizan unas 20 regiones y leen sus longitudes con electroforesis capilar.",
    "Each run comes from a run number (a seed), so the same run number always gives the same samples, plasmid and suspects.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da las mismas muestras, el mismo plásmido y los mismos sospechosos.",

    // Lab check
    "Lab check": "Comprobación del laboratorio",
    "Question {current} of {total}": "Pregunta {current} de {total}",
    "Set up the lab": "Preparar el laboratorio",
    "The lab is set up. Follow the question and use the lab controls.": "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.",
    "Show me": "Muéstrame",
    "Previous": "Anterior",
    "Next": "Siguiente",
    "Start over": "Empezar de nuevo",
    "Lab check started over. All answers are cleared.": "La comprobación del laboratorio empezó de nuevo. Se borraron todas las respuestas.",
    "Correct answer": "Respuesta correcta",
    "Correct. {explanation}": "Correcto. {explanation}",
    "{feedback} Try again.": "{feedback} Inténtalo de nuevo.",
    "Answer shown. {explanation}": "Respuesta mostrada. {explanation}",
    "{score} of {total} right on the first try.": "{score} de {total} correctas al primer intento.",
    "Completion code": "Código de finalización",
    "Paste this code into your Google Classroom assignment.": "Pega este código en tu tarea de Google Classroom.",
    // Lab check questions
    "A 15-minute run": "Una corrida de 15 minutos",
    "After 45 minutes, Sample {name} had moved {d45} mm from its well. Run a new gel for 15 minutes with the wells at the black (−) electrode and stain it. How far did Sample {name} move?":
      "Después de 45 minutos, la Muestra {name} había avanzado {d45} mm desde su pozo. Corre un gel nuevo durante 15 minutos con los pozos en el electrodo negro (−) y tíñelo. ¿Cuánto avanzó la Muestra {name}?",
    "{tRight} mm": "{tRight} mm",
    "{tSame} mm": "{tSame} mm",
    "{tTwo} mm": "{tTwo} mm",
    "{tHalf} mm": "{tHalf} mm",
    "{aRight} bp": "{aRight} pb",
    "{aNear} bp": "{aNear} pb",
    "{aFlip} bp": "{aFlip} pb",
    "{aTen} bp": "{aTen} pb",
    "{hRight} bp": "{hRight} pb",
    "{hOther} bp": "{hOther} pb",
    "{hSum} bp": "{hSum} pb",
    "{hSplit} bp": "{hSplit} pb",
    "The DNA moves at a steady speed, so a shorter run moves it less. Run and stain the 15-minute gel and read the table.":
      "El ADN avanza con rapidez constante, así que en una corrida más corta avanza menos. Corre y tiñe el gel de 15 minutos y lee la tabla.",
    "15 minutes is one third of 45 minutes, not two thirds.": "15 minutos son un tercio de 45 minutos, no dos tercios.",
    "15 minutes is one third of 45 minutes, not half.": "15 minutos son un tercio de 45 minutos, no la mitad.",
    "At a steady voltage the DNA moves at a steady speed, so in one third of the time it moves about one third as far: {d45} ÷ 3 ≈ {third} mm, and the ruler reads {tRight} mm.":
      "Con un voltaje constante el ADN avanza con rapidez constante, así que en un tercio del tiempo avanza más o menos un tercio de la distancia: {d45} ÷ 3 ≈ {third} mm, y la regla marca {tRight} mm.",
    "Sample A's size": "El tamaño de la Muestra A",
    "Measure the bands. Sample A moved {dA} mm. Use the standard curve. About how long is Sample A's DNA?":
      "Mide las bandas. La Muestra A avanzó {dA} mm. Usa la curva estándar. ¿Más o menos qué tan largo es el ADN de la Muestra A?",
    "That is the nearest ladder band. Read the size from the line at {dA} mm, between the bands.": "Esa es la banda de la escalera más cercana. Lee el tamaño en la línea a {dA} mm, entre las bandas.",
    "Measure from the well, not from the far end of the gel.": "Mide desde el pozo, no desde el otro extremo del gel.",
    "Check the log scale: the line at {dA} mm reads about {aRight} bp, not ten times as much.": "Revisa la escala logarítmica: la línea a {dA} mm marca unos {aRight} pb, no diez veces más.",
    "On the standard curve, {dA} mm reads about {aRight} bp.": "En la curva estándar, {dA} mm corresponden a unos {aRight} pb.",
    "The piece with the EcoRI site": "La pieza con el sitio de EcoRI",
    "Digest and run the gel. One of the two BamHI pieces holds the EcoRI site. How long is that piece?":
      "Digiere y corre el gel. Una de las dos piezas de BamHI tiene el sitio de EcoRI. ¿Qué tan larga es esa pieza?",
    "That piece is still in the double digest lane, so EcoRI did not cut it.": "Esa pieza sigue en el carril de la digestión doble, así que EcoRI no la cortó.",
    "That is the whole plasmid. Pick one of the two BamHI pieces.": "Ese es el plásmido completo. Elige una de las dos piezas de BamHI.",
    "That piece comes from the double digest. Which BamHI piece is missing from the double digest lane?": "Esa pieza viene de la digestión doble. ¿Qué pieza de BamHI falta en el carril de la digestión doble?",
    "The BamHI piece of {hRight} bp is missing from the double digest: EcoRI cut it into {hA} bp and {hB} bp, which add up to {hRight} bp. So it holds the EcoRI site.":
      "La pieza de BamHI de {hRight} pb falta en la digestión doble: EcoRI la cortó en {hA} pb y {hB} pb, que suman {hRight} pb. Así que tiene el sitio de EcoRI.",
    "Whose DNA matches": "De quién es el ADN que coincide",
    "Run the gel. Whose DNA matches the evidence?": "Corre el gel. ¿De quién es el ADN que coincide con la evidencia?",
    "Suspect {mRight}": "Sospechoso {mRight}",
    "Suspect {mRel}": "Sospechoso {mRel}",
    "Suspect {mO1}": "Sospechoso {mO1}",
    "Suspect {mO2}": "Sospechoso {mO2}",
    "That suspect matches at two of the three regions only. Check every band against the evidence.": "Ese sospechoso coincide solo en dos de las tres regiones. Revisa cada banda contra la evidencia.",
    "Several of that suspect's bands do not line up with the evidence's bands. Turn on the guide lines.": "Varias bandas de ese sospechoso no se alinean con las bandas de la evidencia. Enciende las líneas guía.",
    "Every band of Suspect {mRight} lines up with a band of the evidence, and the evidence has no band that Suspect {mRight} lacks. Suspect {mRel} matches at only two of the three regions.":
      "Cada banda del Sospechoso {mRight} se alinea con una banda de la evidencia, y la evidencia no tiene ninguna banda que le falte al Sospechoso {mRight}. El Sospechoso {mRel} coincide solo en dos de las tres regiones.",
    "The bright band": "La banda brillante",
    "The evidence has one bright band at region {r}, where most people have two bands. What does the bright band show?":
      "La evidencia tiene una banda brillante en la región {r}, donde la mayoría de las personas tiene dos bandas. ¿Qué muestra la banda brillante?",
    "Both copies of that region have the same length, so they run together": "Las dos copias de esa región tienen la misma longitud, así que avanzan juntas",
    "The person has twice as much DNA in every cell": "La persona tiene el doble de ADN en cada célula",
    "One copy of that region was lost": "Se perdió una copia de esa región",
    "That fragment is twice as long as the others": "Ese fragmento es el doble de largo que los demás",
    "Every cell has two copies of each region. A double amount at one region shows that both copies are there and have the same length.":
      "Cada célula tiene dos copias de cada región. Una cantidad doble en una región muestra que las dos copias están ahí y tienen la misma longitud.",
    "A lost copy would leave a fainter band, not a brighter one.": "Una copia perdida dejaría una banda más tenue, no más brillante.",
    "A longer fragment would move a shorter distance, not glow brighter. Brightness shows how much DNA is in the band.":
      "Un fragmento más largo avanzaría menos, no brillaría más. El brillo muestra cuánto ADN hay en la banda.",
    "A person has two copies of each region, one from each parent. At region {r} both of the evidence's copies are about {n} bp long, so they run to the same place and make one band with twice the DNA.":
      "Una persona tiene dos copias de cada región, una de cada progenitor. En la región {r} las dos copias de la evidencia miden unos {n} pb, así que avanzan al mismo lugar y forman una sola banda con el doble de ADN."

  };
  const copy = Object.freeze({title: "Gel Electrophoresis and Restriction Mapping Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no distance or size is written here. Each wrong choice is a common mistake. setup is the part and
  // settings the question needs. The question ids and titles are also the completion code's stat keys and labels
  // (GELC).
  const check = Object.freeze({
    seed: 2026,
    labels: {
      title: "Lab check",
      progress: "Question {current} of {total}",
      setupButton: "Set up the lab",
      setupDone: "The lab is set up. Follow the question and use the lab controls.",
      check: "Check",
      show: "Show me",
      previous: "Previous",
      next: "Next",
      restart: "Start over",
      restarted: "Lab check started over. All answers are cleared.",
      correctChoice: "Correct answer",
      correct: "Correct. {explanation}",
      retry: "{feedback} Try again.",
      shown: "Answer shown. {explanation}",
      score: "{score} of {total} right on the first try.",
      completion: "Completion code",
      codeNote: "Paste this code into your Google Classroom assignment."
    },
    questions: [
      {id: "time", title: "A 15-minute run", setup: {part: 1, time: 15},
        question: "After 45 minutes, Sample {name} had moved {d45} mm from its well. Run a new gel for 15 minutes with the wells at the black (−) electrode and stain it. How far did Sample {name} move?",
        choices: [["right", "{tRight} mm", null], ["same", "{tSame} mm", "same"], ["twothirds", "{tTwo} mm", "twothirds"], ["half", "{tHalf} mm", "half"]],
        feedback: {
          same: "The DNA moves at a steady speed, so a shorter run moves it less. Run and stain the 15-minute gel and read the table.",
          twothirds: "15 minutes is one third of 45 minutes, not two thirds.",
          half: "15 minutes is one third of 45 minutes, not half."
        },
        explanation: "At a steady voltage the DNA moves at a steady speed, so in one third of the time it moves about one third as far: {d45} ÷ 3 ≈ {third} mm, and the ruler reads {tRight} mm."},
      {id: "sizeA", title: "Sample A's size", setup: {part: 2},
        question: "Measure the bands. Sample A moved {dA} mm. Use the standard curve. About how long is Sample A's DNA?",
        choices: [["right", "{aRight} bp", null], ["near", "{aNear} bp", "near"], ["flip", "{aFlip} bp", "flip"], ["tenfold", "{aTen} bp", "tenfold"]],
        feedback: {
          near: "That is the nearest ladder band. Read the size from the line at {dA} mm, between the bands.",
          flip: "Measure from the well, not from the far end of the gel.",
          tenfold: "Check the log scale: the line at {dA} mm reads about {aRight} bp, not ten times as much."
        },
        explanation: "On the standard curve, {dA} mm reads about {aRight} bp."},
      {id: "holds", title: "The piece with the EcoRI site", setup: {part: 3},
        question: "Digest and run the gel. One of the two BamHI pieces holds the EcoRI site. How long is that piece?",
        choices: [["right", "{hRight} bp", null], ["other", "{hOther} bp", "other"], ["sum", "{hSum} bp", "sum"], ["split", "{hSplit} bp", "split"]],
        feedback: {
          other: "That piece is still in the double digest lane, so EcoRI did not cut it.",
          sum: "That is the whole plasmid. Pick one of the two BamHI pieces.",
          split: "That piece comes from the double digest. Which BamHI piece is missing from the double digest lane?"
        },
        explanation: "The BamHI piece of {hRight} bp is missing from the double digest: EcoRI cut it into {hA} bp and {hB} bp, which add up to {hRight} bp. So it holds the EcoRI site."},
      {id: "match", title: "Whose DNA matches", setup: {part: 4},
        question: "Run the gel. Whose DNA matches the evidence?",
        choices: [["right", "Suspect {mRight}", null], ["relative", "Suspect {mRel}", "relative"], ["other1", "Suspect {mO1}", "other"], ["other2", "Suspect {mO2}", "other"]],
        feedback: {
          relative: "That suspect matches at two of the three regions only. Check every band against the evidence.",
          other: "Several of that suspect's bands do not line up with the evidence's bands. Turn on the guide lines."
        },
        explanation: "Every band of Suspect {mRight} lines up with a band of the evidence, and the evidence has no band that Suspect {mRight} lacks. Suspect {mRel} matches at only two of the three regions."},
      {id: "bright", title: "The bright band", setup: {part: 4},
        question: "The evidence has one bright band at region {r}, where most people have two bands. What does the bright band show?",
        choices: [["right", "Both copies of that region have the same length, so they run together", null],
          ["twice", "The person has twice as much DNA in every cell", "twice"],
          ["lost", "One copy of that region was lost", "lost"],
          ["long", "That fragment is twice as long as the others", "long"]],
        feedback: {
          twice: "Every cell has two copies of each region. A double amount at one region shows that both copies are there and have the same length.",
          lost: "A lost copy would leave a fainter band, not a brighter one.",
          long: "A longer fragment would move a shorter distance, not glow brighter. Brightness shows how much DNA is in the band."
        },
        explanation: "A person has two copies of each region, one from each parent. At region {r} both of the evidence's copies are about {n} bp long, so they run to the same place and make one band with twice the DNA."}
    ]
  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="gel-electrophoresis-lab"]');
  if (root) root.addEventListener("zsa-ge:request-data", event => event.detail.receive(api));
}());
