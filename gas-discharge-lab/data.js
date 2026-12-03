(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lesson Espectros de emisión: tubo de
  // descarga, espectroscopio, espectro de líneas, línea brillante, espectro de emisión, longitud de onda, frecuencia,
  // fotón, constante de Planck, velocidad de la luz, nivel de energía, caída, diferencia de energía, huella digital,
  // vapor de mercurio, desconocido (Desconocido A), escala, banco de palabras, afirmación, evidencia y razonamiento,
  // número de ensayo, charola. New terms (fuente de alimentación, marcador, soporte, registrar una línea) are in
  // SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units stay as written (nm, m, s⁻¹, J, J·s).
  const es = {
    // Page, header and dialogs
    "Gas Discharge Tube Lab": "Laboratorio de tubos de descarga",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Share activity": "Compartir actividad",
    "Close": "Cerrar",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your run and answers are not included.": "Comparte la actividad desde cero. No se incluyen tu ensayo ni tus respuestas.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "Turn on each gas discharge tube and look at its light through a spectroscope. Use the lines to identify two unknown tubes, then find the energy of one line.":
      "Enciende cada tubo de descarga y mira su luz a través de un espectroscopio. Usa las líneas para identificar dos tubos desconocidos y luego calcula la energía de una línea.",
    "Part 1: Turn on the five known gases. Their lines go into the reference table.":
      "Parte 1: Enciende los cinco gases conocidos. Sus líneas se anotan en la tabla de referencia.",
    "Part 2: Turn on Unknown A and Unknown B. Move the marker onto each bright line and record it. Then name the gases.":
      "Parte 2: Enciende el Desconocido A y el Desconocido B. Mueve el marcador sobre cada línea brillante y regístrala. Luego nombra los gases.",
    "Part 3: Find the energy of one photon of the brightest line of Unknown A.":
      "Parte 3: Calcula la energía de un fotón de la línea más brillante del Desconocido A.",
    "Part 4: Build a claim, evidence and reasoning for what is in Unknown B.":
      "Parte 4: Arma una afirmación, evidencia y razonamiento sobre lo que hay en el Desconocido B.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same unknown tubes.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos tubos desconocidos.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "Each tube shows only the brightest lines between 400 and 700 nm, rounded to the nearest nanometer. Neon has many more faint lines than the nine shown here.":
      "Cada tubo muestra solo las líneas más brillantes entre 400 y 700 nm, redondeadas al nanómetro más cercano. El neón tiene muchas más líneas tenues que las nueve que se muestran aquí.",
    "Sodium's yellow light is really two lines very close together, at 589.0 and 589.6 nm. A classroom spectroscope shows them as one line, so the lab reads it as 589 nm.":
      "La luz amarilla del sodio en realidad son dos líneas muy juntas, en 589.0 y 589.6 nm. Un espectroscopio escolar las muestra como una sola línea, así que el laboratorio la lee como 589 nm.",
    "A real spectroscope scale is harder to read than this marker, and its readings can be off by a few nanometers. Real tubes of hydrogen can also show faint lines from other gases.":
      "La escala de un espectroscopio real es más difícil de leer que este marcador, y sus lecturas pueden variar unos cuantos nanómetros. Los tubos reales de hidrógeno también pueden mostrar líneas tenues de otros gases.",
    "Each run comes from a run number (a seed), so the same run number always gives the same unknown tubes.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da los mismos tubos desconocidos.",
    "All activities": "Todas las actividades",

    // Gases, colors and tubes
    "hydrogen": "hidrógeno",
    "helium": "helio",
    "neon": "neón",
    "mercury": "mercurio",
    "sodium": "sodio",
    "Hydrogen": "Hidrógeno",
    "Helium": "Helio",
    "Neon": "Neón",
    "Mercury": "Mercurio",
    "Sodium": "Sodio",
    "pink-purple": "rosa morado",
    "pale pinkish orange": "naranja rosado pálido",
    "bright red-orange": "rojo anaranjado brillante",
    "pale blue-violet": "azul violeta pálido",
    "yellow-orange": "amarillo anaranjado",
    // Line colors (a línea is feminine)
    "violet": "violeta",
    "blue violet": "azul violeta",
    "blue green": "azul verde",
    "red": "roja",
    "blue": "azul",
    "light blue": "azul claro",
    "cyan": "cian",
    "green": "verde",
    "yellow": "amarilla",
    "orange": "naranja",
    "deep red": "roja oscura",
    "Unknown A": "Desconocido A",
    "Unknown B": "Desconocido B",

    // Run bar and track
    "Run number {n}": "Número de ensayo {n}",
    "Every run has the same five known gases and its own two unknown tubes.": "Cada ensayo tiene los mismos cinco gases conocidos y sus propios dos tubos desconocidos.",
    "A new run gives new unknown tubes and clears your lines and answers. Start a new run?":
      "Un ensayo nuevo da tubos desconocidos nuevos y borra tus líneas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. The unknown tubes are new, and your lines and answers are cleared.": "Ensayo nuevo. Los tubos desconocidos son nuevos y se borraron tus líneas y respuestas.",
    "Known gases": "Gases conocidos",
    "Identify the unknowns": "Identifica los desconocidos",
    "Energy of a line": "Energía de una línea",
    "Explain it": "Explícalo",
    "(done)": "(hecho)",
    "Part {n} of 4": "Parte {n} de 4",

    // The bench
    "The {tube} discharge tube stands in the holder of a high-voltage power supply.": "El tubo de descarga {tube} está en el soporte de una fuente de alimentación de alto voltaje.",
    "A {gas} discharge tube stands in the holder of a high-voltage power supply.": "Un tubo de descarga de {gas} está en el soporte de una fuente de alimentación de alto voltaje.",
    "The power supply is off and the tube is dark.": "La fuente de alimentación está apagada y el tubo está oscuro.",
    "The power supply is on. The tube glows with a mix of two colors.": "La fuente de alimentación está encendida. El tubo brilla con una mezcla de dos colores.",
    "The power supply is on. The tube glows {glow}.": "La fuente de alimentación está encendida. El tubo brilla de color {glow}.",
    "Spectroscope": "Espectroscopio",
    "Spectroscope view from 400 to 700 nm: dark. Turn on the power supply to see the lines.":
      "Vista del espectroscopio de 400 a 700 nm: oscura. Enciende la fuente de alimentación para ver las líneas.",
    "Spectroscope view from 400 to 700 nm: {n} bright lines. Use Next line to move the marker from line to line.":
      "Vista del espectroscopio de 400 a 700 nm: {n} líneas brillantes. Usa Línea siguiente para mover el marcador de línea en línea.",
    "Spectroscope view from 400 to 700 nm: {n} bright lines, at {list}.": "Vista del espectroscopio de 400 a 700 nm: {n} líneas brillantes, en {list}.",
    "The marker is at {m} nm.": "El marcador está en {m} nm.",
    "Marker at {m} nm. The tube is off.": "Marcador en {m} nm. El tubo está apagado.",
    "Marker at {m} nm. No bright line here.": "Marcador en {m} nm. Aquí no hay ninguna línea brillante.",
    "Marker at {m} nm. On a {color} line at {nm} nm.": "Marcador en {m} nm. Sobre una línea {color} en {nm} nm.",
    "No more lines to the right.": "No hay más líneas a la derecha.",
    "No more lines to the left.": "No hay más líneas a la izquierda.",
    "Turn on the power supply first.": "Primero enciende la fuente de alimentación.",
    "No bright line under the marker. Move it onto a line, or use Next line.": "No hay ninguna línea brillante bajo el marcador. Muévelo sobre una línea o usa Línea siguiente.",
    "The line at {nm} nm is already recorded.": "La línea de {nm} nm ya está registrada.",
    "Recorded the {color} line at {nm} nm.": "Registraste la línea {color} de {nm} nm.",
    "Through the spectroscope": "A través del espectroscopio",
    "Marker position (nm)": "Posición del marcador (nm)",
    "Previous line": "Línea anterior",
    "Next line": "Línea siguiente",
    "Record this line": "Registrar esta línea",
    "Your results": "Tus resultados",
    "Reference spectra": "Espectros de referencia",
    "Gas": "Gas",
    "Glow": "Color del brillo",
    "Bright lines (nm)": "Líneas brillantes (nm)",
    "Not observed yet": "Sin observar todavía",
    "Your unknown tubes": "Tus tubos desconocidos",
    "Tube": "Tubo",
    "Lines you recorded (nm)": "Líneas que registraste (nm)",
    "Gases": "Gases",
    "None yet": "Ninguna todavía",
    "Not identified yet": "Sin identificar todavía",
    "{first} and {second}": "{first} y {second}",
    "Hydrogen's visible lines": "Líneas visibles del hidrógeno",
    "Energy levels of hydrogen from n = 2 to n = 6. Four arrows drop to n = 2: from n = 3 (656 nm, red, the shortest arrow), n = 4 (486 nm), n = 5 (434 nm) and n = 6 (410 nm, violet, the longest arrow).":
      "Niveles de energía del hidrógeno de n = 2 a n = 6. Cuatro flechas bajan a n = 2: desde n = 3 (656 nm, roja, la flecha más corta), n = 4 (486 nm), n = 5 (434 nm) y n = 6 (410 nm, violeta, la flecha más larga).",
    "Hydrogen's line spectrum from 400 to 700 nm: violet 410 nm, blue violet 434 nm, blue green 486 nm and red 656 nm.":
      "Espectro de líneas del hidrógeno de 400 a 700 nm: violeta 410 nm, azul violeta 434 nm, azul verde 486 nm y roja 656 nm.",
    "Wavelength": "Longitud de onda",
    "Color": "Color",
    "Drop": "Caída",

    // Task card: shared pieces
    "The power supply is off.": "La fuente de alimentación está apagada.",
    "Turn off the power supply": "Apagar la fuente de alimentación",
    "Turn on the power supply": "Encender la fuente de alimentación",
    "{tube} is glowing. Move the marker across the scale and record every bright line.": "El {tube} está brillando. Mueve el marcador a lo largo de la escala y registra cada línea brillante.",
    "The {gas} tube glows {glow}. Its bright lines are at {list}. They are in the reference table.":
      "El tubo de {gas} brilla de color {glow}. Sus líneas brillantes están en {list}. Ya están en la tabla de referencia.",
    "All five known gases are observed.": "Ya observaste los cinco gases conocidos.",
    "Go on to {part}": "Seguir con {part}",
    "Check": "Comprobar",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Pick one answer.": "Elige una respuesta.",

    // Part 1
    "Put each known gas in the holder and turn on the power supply. Look at the glow, then at the lines through the spectroscope. Each gas's lines go into the reference table.":
      "Coloca cada gas conocido en el soporte y enciende la fuente de alimentación. Observa el color del brillo y luego las líneas a través del espectroscopio. Las líneas de cada gas se anotan en la tabla de referencia.",
    "Safety: discharge tubes run on high voltage and get hot. Only your teacher changes the tubes and turns the power supply on, and the tubes are not touched until they cool.":
      "Seguridad: los tubos de descarga funcionan con alto voltaje y se calientan. Solo tu maestro cambia los tubos y enciende la fuente de alimentación, y los tubos no se tocan hasta que se enfríen.",
    "{Gas}: {n} bright lines": "{Gas}: {n} líneas brillantes",
    "The tube glows {glow}.": "El tubo brilla de color {glow}.",
    "Lines at {list}.": "Líneas en {list}.",
    "The yellow line is really a close pair of lines near 589 nm.": "La línea amarilla en realidad es un par de líneas muy juntas cerca de 589 nm.",
    "Observed: {n} of 5 gases.": "Observados: {n} de 5 gases.",
    "Helium has a bright yellow line at 588 nm and sodium has one at 589 nm. How can you tell the two gases apart?":
      "El helio tiene una línea amarilla brillante en 588 nm y el sodio tiene una en 589 nm. ¿Cómo puedes distinguir los dos gases?",
    "Match the whole pattern: helium also has lines at 447, 502 and 668 nm, and sodium does not.":
      "Compara todo el patrón: el helio también tiene líneas en 447, 502 y 668 nm, y el sodio no.",
    "Only by the color of the glow.": "Solo por el color del brillo.",
    "Helium's yellow line is brighter.": "La línea amarilla del helio es más brillante.",
    "You cannot tell them apart with a spectroscope.": "No se pueden distinguir con un espectroscopio.",
    "Right. Helium's other lines (447, 471, 492, 502 and 668 nm) are missing from sodium, so the whole pattern tells them apart.":
      "Correcto. Al sodio le faltan las otras líneas del helio (447, 471, 492, 502 y 668 nm), así que todo el patrón los distingue.",
    "Two gases can glow similar colors. Compare the lines, not just the glow.": "Dos gases pueden brillar de colores parecidos. Compara las líneas, no solo el color del brillo.",
    "How bright a line looks depends on the tube and the power supply. Compare the wavelengths of all the lines.":
      "Qué tan brillante se ve una línea depende del tubo y de la fuente de alimentación. Compara las longitudes de onda de todas las líneas.",
    "You can: compare every line, not just the yellow one.": "Sí se puede: compara todas las líneas, no solo la amarilla.",
    "All five reference spectra are in the table. Now find out what is in the two unknown tubes.":
      "Los cinco espectros de referencia están en la tabla. Ahora averigua qué hay en los dos tubos desconocidos.",

    // Part 2
    "Unknown A holds one of the five gases. Unknown B holds two of the other four. Turn on each tube, move the marker onto every bright line and record it. Then compare with the reference table.":
      "El Desconocido A contiene uno de los cinco gases. El Desconocido B contiene dos de los otros cuatro. Enciende cada tubo, mueve el marcador sobre cada línea brillante y regístrala. Luego compara con la tabla de referencia.",
    "Lines recorded for {tube}: {list}": "Líneas registradas del {tube}: {list}",
    "none yet": "ninguna todavía",
    "Which gas is in Unknown A?": "¿Qué gas hay en el Desconocido A?",
    "Which two gases are in Unknown B? Pick two.": "¿Qué dos gases hay en el Desconocido B? Elige dos.",
    "Record every bright line of {tube} first. Move the marker across the whole scale. Lines recorded so far: {n}.":
      "Primero registra cada línea brillante del {tube}. Mueve el marcador por toda la escala. Líneas registradas hasta ahora: {n}.",
    "Pick exactly two gases.": "Elige exactamente dos gases.",
    "Right. Every line of {tube} matches {gas}, and none of its lines is missing.": "Correcto. Cada línea del {tube} coincide con el {gas}, y no falta ninguna de sus líneas.",
    "Right. Every line of {tube} is a line of {first} or {second}, and none of their lines is missing.":
      "Correcto. Cada línea del {tube} es una línea del {first} o del {second}, y no falta ninguna de sus líneas.",
    "The {gas} tube has a line at {nm} nm that {tube} does not have. One missing line rules a gas out.":
      "El tubo de {gas} tiene una línea en {nm} nm que el {tube} no tiene. Una sola línea que falte descarta un gas.",
    "The line at {nm} nm is not a line of the gases you picked.": "La línea de {nm} nm no es una línea de los gases que elegiste.",
    "Both unknowns are identified. Next, find the energy of one of the lines you measured.":
      "Ya identificaste los dos desconocidos. Ahora calcula la energía de una de las líneas que mediste.",

    // Part 3
    "The brightest line of Unknown A is at {nm} nm. Find the energy of one photon of this light, one step at a time.":
      "La línea más brillante del Desconocido A está en {nm} nm. Calcula la energía de un fotón de esta luz, paso a paso.",
    "Step 1. What is {nm} nm in meters?": "Paso 1. ¿Cuánto es {nm} nm en metros?",
    "Step 2. What is the frequency of this light?": "Paso 2. ¿Cuál es la frecuencia de esta luz?",
    "Step 3. What is the energy of one photon?": "Paso 3. ¿Cuál es la energía de un fotón?",
    "Right. {nm} nm = {nm} × 10⁻⁹ m = {value}.": "Correcto. {nm} nm = {nm} × 10⁻⁹ m = {value}.",
    "Moving the decimal two places left makes the number smaller, so the exponent goes up by two: from −9 to −7.":
      "Al mover el punto decimal dos lugares a la izquierda, el número se hace más pequeño, así que el exponente aumenta en dos: de −9 a −7.",
    "When the decimal moves left, the exponent goes up, from −9 to −7, not down.":
      "Cuando el punto decimal se mueve a la izquierda, el exponente aumenta, de −9 a −7; no disminuye.",
    "A nanometer is much smaller than a meter. Multiply by 10⁻⁹, not by 10⁹.": "Un nanómetro es mucho más pequeño que un metro. Multiplica por 10⁻⁹, no por 10⁹.",
    "Right. ν = c ÷ λ = (2.998 × 10⁸ m/s) ÷ ({m}) = {value}.": "Correcto. ν = c ÷ λ = (2.998 × 10⁸ m/s) ÷ ({m}) = {value}.",
    "That is λ ÷ c. Rearrange c = λν to get ν = c ÷ λ.": "Eso es λ ÷ c. Despeja c = λν para obtener ν = c ÷ λ.",
    "That is c × λ. Rearrange c = λν to get ν = c ÷ λ.": "Eso es c × λ. Despeja c = λν para obtener ν = c ÷ λ.",
    "That used λ in nanometers. Use λ in meters, because c is in meters per second.": "Ahí usaste λ en nanómetros. Usa λ en metros, porque c está en metros por segundo.",
    "Right. E = hν = (6.626 × 10⁻³⁴ J·s)({nu}) = {value}.": "Correcto. E = hν = (6.626 × 10⁻³⁴ J·s)({nu}) = {value}.",
    "That is h ÷ ν. The energy of a photon is E = hν, h times ν.": "Eso es h ÷ ν. La energía de un fotón es E = hν, h por ν.",
    "That is h × λ. Use the frequency: E = hν.": "Eso es h × λ. Usa la frecuencia: E = hν.",
    "That energy came from the frequency worked out in nanometers. Start from λ in meters.": "Esa energía salió de la frecuencia calculada con nanómetros. Empieza con λ en metros.",
    "Look at hydrogen's drops on the bench. Which hydrogen line carries the most energy per photon?":
      "Observa las caídas del hidrógeno en la mesa de laboratorio. ¿Qué línea del hidrógeno lleva más energía por fotón?",
    "410 nm (violet)": "410 nm (violeta)",
    "656 nm (red)": "656 nm (roja)",
    "486 nm (blue green)": "486 nm (azul verde)",
    "All four carry the same energy, because they all come from hydrogen.": "Las cuatro llevan la misma energía, porque todas vienen del hidrógeno.",
    "Right. 410 nm comes from the biggest drop, n = 6 to n = 2. The shortest wavelength carries the most energy.":
      "Correcto. 410 nm viene de la caída más grande, de n = 6 a n = 2. La longitud de onda más corta lleva más energía.",
    "656 nm comes from the smallest drop, n = 3 to n = 2. A longer wavelength means less energy.":
      "656 nm viene de la caída más pequeña, de n = 3 a n = 2. Una longitud de onda más larga significa menos energía.",
    "486 nm comes from the n = 4 to n = 2 drop. A bigger drop gives a shorter wavelength and more energy.":
      "486 nm viene de la caída de n = 4 a n = 2. Una caída más grande da una longitud de onda más corta y más energía.",
    "Each line comes from a different drop, so each photon has a different energy.": "Cada línea viene de una caída distinta, así que cada fotón tiene una energía distinta.",
    "A bigger drop between energy levels gives a photon with more energy, a higher frequency and a shorter wavelength. Now explain how the lines identify a gas.":
      "Una caída más grande entre niveles de energía da un fotón con más energía, una frecuencia más alta y una longitud de onda más corta. Ahora explica cómo las líneas identifican un gas.",

    // Part 4
    "Build an explanation of what is in Unknown B. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench.":
      "Arma una explicación de lo que hay en el Desconocido B. Toca una palabra en cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados de la mesa de laboratorio.",
    "What is in Unknown B?": "¿Qué hay en el Desconocido B?",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Unknown B contains {first}. It also contains {second}.": "El Desconocido B contiene {first}. También contiene {second}.",
    "Unknown B has {count} bright lines. Each one matches a line of these two gases, and {missing}.":
      "El Desconocido B tiene {count} líneas brillantes. Cada una coincide con una línea de estos dos gases, y {missing}.",
    "none of their lines is missing": "no falta ninguna de sus líneas",
    "some of their lines are missing": "faltan algunas de sus líneas",
    "Each element has {levels}. An electron that drops to a lower level gives off a photon whose energy equals {gap}. So each element gives off its own set of {set}.":
      "Cada elemento tiene {levels}. Un electrón que baja a un nivel menor emite un fotón cuya energía es igual a {gap}. Por eso cada elemento emite su propio conjunto de {set}.",
    "its own energy levels": "sus propios niveles de energía",
    "its own color": "su propio color",
    "its own mass": "su propia masa",
    "the energy gap between the two levels": "la diferencia de energía entre los dos niveles",
    "the energy of the higher level": "la energía del nivel más alto",
    "the speed of light": "la velocidad de la luz",
    "wavelengths": "longitudes de onda",
    "temperatures": "temperaturas",
    "masses": "masas",
    "Word bank: first gas": "Banco de palabras: primer gas",
    "Word bank: second gas": "Banco de palabras: segundo gas",
    "Word bank: number of lines": "Banco de palabras: número de líneas",
    "Word bank: missing lines": "Banco de palabras: líneas que faltan",
    "Word bank: what each element has": "Banco de palabras: lo que tiene cada elemento",
    "Word bank: photon energy": "Banco de palabras: energía del fotón",
    "Word bank: what the lines show": "Banco de palabras: lo que muestran las líneas",
    "Choose a gas for each blank in your claim.": "Elige un gas para cada espacio de tu afirmación.",
    "Check each gas against Unknown B: one missing line rules a gas out.": "Compara cada gas con el Desconocido B: una sola línea que falte descarta un gas.",
    "Record every line of Unknown B in part 2 first, then choose from your results.": "Primero registra cada línea del Desconocido B en la parte 2 y luego elige con base en tus resultados.",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Count the lines you recorded for Unknown B, and check that every line of both gases is there.":
      "Cuenta las líneas que registraste del Desconocido B y revisa que estén todas las líneas de los dos gases.",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "The lines come from electrons dropping between energy levels, and every element has its own levels.":
      "Las líneas vienen de electrones que caen entre niveles de energía, y cada elemento tiene sus propios niveles.",
    "Photon energy = the energy gap between the two levels, not a little more and not a little less.":
      "Energía del fotón = la diferencia de energía entre los dos niveles, ni un poco más ni un poco menos.",
    "Each photon energy is one wavelength, so it shows up as one line on the scale.": "Cada energía de fotón es una longitud de onda, así que aparece como una línea en la escala.",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está bien fundamentada.",
    "Some sentences need work. Read the notes, change a word and check again.": "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Each element has its own energy levels, so it gives off its own pattern of lines, like a fingerprint. Matching every line, and finding no missing ones, identifies the gases in a tube.":
      "Cada elemento tiene sus propios niveles de energía, así que emite su propio patrón de líneas, como una huella digital. Si todas las líneas coinciden y no falta ninguna, identificas los gases de un tubo.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.":
      "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos de abajo.",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "{tube}: lines recorded": "{tube}: líneas registradas",
    "{tube}: gases": "{tube}: gases",
    "Energy of the {nm} nm line": "Energía de la línea de {nm} nm",
    "Open this run": "Abrir este ensayo",

    // Shared Copy my data panel and builder marks (shared/zsa-labkit.js), word for word as in the other labs
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",

    // Lab check: the shared labels, word for word as in the other lab checks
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
    // Lab check, question 1
    "Why neon glows red-orange": "Por qué el neón brilla de color rojo anaranjado",
    "Turn on the neon tube and look through the spectroscope. Why does the tube glow red-orange?":
      "Enciende el tubo de neón y mira a través del espectroscopio. ¿Por qué el tubo brilla de color rojo anaranjado?",
    "Most of its bright lines are orange and red, so together they look red-orange.": "La mayoría de sus líneas brillantes son naranjas y rojas, así que juntas se ven de color rojo anaranjado.",
    "It gives off only one line, at 640 nm.": "Emite una sola línea, en 640 nm.",
    "The power supply gives off red light.": "La fuente de alimentación emite luz roja.",
    "The glass glows red because the tube is hot.": "El vidrio brilla de rojo porque el tubo está caliente.",
    "Count the lines: neon has {neCount} bright lines, not one.": "Cuenta las líneas: el neón tiene {neCount} líneas brillantes, no una.",
    "The same power supply makes hydrogen glow pink-purple and mercury glow pale blue-violet. The color comes from the gas.":
      "La misma fuente de alimentación hace que el hidrógeno brille de color rosa morado y el mercurio de color azul violeta pálido. El color viene del gas.",
    "A glowing hot object gives a continuous spectrum. The neon tube gives separate bright lines.":
      "Un objeto caliente que brilla da un espectro continuo. El tubo de neón da líneas brillantes separadas.",
    "Neon's bright lines are at {neLines} nm. Most of them are orange and red, so the glow looks red-orange.":
      "Las líneas brillantes del neón están en {neLines} nm. La mayoría son naranjas y rojas, así que el brillo se ve de color rojo anaranjado.",
    // Lab check, question 2
    "Identify Unknown A": "Identifica el Desconocido A",
    "Turn on Unknown A, record every bright line and compare with the reference table. Which gas is in Unknown A?":
      "Enciende el Desconocido A, registra cada línea brillante y compara con la tabla de referencia. ¿Qué gas hay en el Desconocido A?",
    "The {w1Low} tube has a line at {w1Line} nm that Unknown A does not have.": "El tubo de {w1Low} tiene una línea en {w1Line} nm que el Desconocido A no tiene.",
    "The {w2Low} tube has a line at {w2Line} nm that Unknown A does not have.": "El tubo de {w2Low} tiene una línea en {w2Line} nm que el Desconocido A no tiene.",
    "The {w3Low} tube has a line at {w3Line} nm that Unknown A does not have.": "El tubo de {w3Low} tiene una línea en {w3Line} nm que el Desconocido A no tiene.",
    "Unknown A has lines at {aLines} nm, the same as {aLow}, line for line.": "El Desconocido A tiene líneas en {aLines} nm, las mismas que el {aLow}, línea por línea.",
    // Lab check, question 3
    "Identify Unknown B": "Identifica el Desconocido B",
    "Turn on Unknown B and record every bright line. Which two gases are in Unknown B?":
      "Enciende el Desconocido B y registra cada línea brillante. ¿Qué dos gases hay en el Desconocido B?",
    "{p0a} and {p0b}": "{p0a} y {p0b}",
    "{p1a} and {p1b}": "{p1a} y {p1b}",
    "{p2a} and {p2b}": "{p2a} y {p2b}",
    "{p3a} and {p3b}": "{p3a} y {p3b}",
    "The {x1Low} tube has a line at {x1Line} nm that Unknown B does not have.": "El tubo de {x1Low} tiene una línea en {x1Line} nm que el Desconocido B no tiene.",
    "The {x2Low} tube has a line at {x2Line} nm that Unknown B does not have.": "El tubo de {x2Low} tiene una línea en {x2Line} nm que el Desconocido B no tiene.",
    "The {x3Low} tube has a line at {x3Line} nm that Unknown B does not have.": "El tubo de {x3Low} tiene una línea en {x3Line} nm que el Desconocido B no tiene.",
    "Unknown B has lines at {bLines} nm. Every one is a line of {r1Low} or {r2Low}, and none of their lines is missing.":
      "El Desconocido B tiene líneas en {bLines} nm. Cada una es una línea del {r1Low} o del {r2Low}, y no falta ninguna de sus líneas.",
    // Lab check, question 4
    "Energy of a photon": "Energía de un fotón",
    "Go to part 3. The brightest line of Unknown A is at {line} nm. What is the energy of one photon of this light?":
      "Ve a la parte 3. La línea más brillante del Desconocido A está en {line} nm. ¿Cuál es la energía de un fotón de esta luz?",
    "That is h ÷ ν. Use E = hν, h times the frequency.": "Eso es h ÷ ν. Usa E = hν, h por la frecuencia.",
    "That is h × λ. First find the frequency with ν = c ÷ λ, then use E = hν.": "Eso es h × λ. Primero calcula la frecuencia con ν = c ÷ λ y luego usa E = hν.",
    "That used λ in nanometers. Convert {line} nm to meters first: {meters}.": "Ahí usaste λ en nanómetros. Primero convierte {line} nm a metros: {meters}.",
    "λ = {meters}, ν = c ÷ λ = {nu} and E = hν = {eRight}.": "λ = {meters}, ν = c ÷ λ = {nu} y E = hν = {eRight}.",
    // Lab check, question 5
    "The biggest drop": "La caída más grande",
    "Hydrogen's four visible lines all come from drops to n = 2. Which line comes from the biggest drop?":
      "Las cuatro líneas visibles del hidrógeno vienen de caídas a n = 2. ¿Qué línea viene de la caída más grande?",
    "410 nm, violet, from n = 6": "410 nm, violeta, desde n = 6",
    "656 nm, red, from n = 3": "656 nm, roja, desde n = 3",
    "486 nm, blue green, from n = 4": "486 nm, azul verde, desde n = 4",
    "All four drops are the same size, because they all end on n = 2.": "Las cuatro caídas son del mismo tamaño, porque todas terminan en n = 2.",
    "656 nm comes from the smallest drop, n = 3 to n = 2, so it has the least energy.": "656 nm viene de la caída más pequeña, de n = 3 a n = 2, así que tiene la menor energía.",
    "The n = 4 to n = 2 drop is in the middle. Look for the longest arrow.": "La caída de n = 4 a n = 2 está en medio. Busca la flecha más larga.",
    "They all end on n = 2, but they start on different levels, so the drops are different sizes.": "Todas terminan en n = 2, pero empiezan en niveles distintos, así que las caídas son de tamaños distintos.",
    "The n = 6 to n = 2 drop is the biggest, so its photon has the most energy and the shortest wavelength, 410 nm.":
      "La caída de n = 6 a n = 2 es la más grande, así que su fotón tiene la mayor energía y la longitud de onda más corta, 410 nm."
  };
  const copy = Object.freeze({title: "Gas Discharge Tube Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no unknown gas, line or energy is written here. Each wrong choice is a common mistake. setup is the part,
  // gas or tube the question needs. The question ids and titles are also the completion code's stat keys and labels
  // (GDLC).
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
      {id: "neon", title: "Why neon glows red-orange", setup: {part: 1, gas: "ne"},
        question: "Turn on the neon tube and look through the spectroscope. Why does the tube glow red-orange?",
        choices: [["right", "Most of its bright lines are orange and red, so together they look red-orange.", null],
          ["one", "It gives off only one line, at 640 nm.", "one"],
          ["power", "The power supply gives off red light.", "power"],
          ["hot", "The glass glows red because the tube is hot.", "hot"]],
        feedback: {
          one: "Count the lines: neon has {neCount} bright lines, not one.",
          power: "The same power supply makes hydrogen glow pink-purple and mercury glow pale blue-violet. The color comes from the gas.",
          hot: "A glowing hot object gives a continuous spectrum. The neon tube gives separate bright lines."
        },
        explanation: "Neon's bright lines are at {neLines} nm. Most of them are orange and red, so the glow looks red-orange."},
      {id: "unknownA", title: "Identify Unknown A", setup: {part: 2, tube: "a"},
        question: "Turn on Unknown A, record every bright line and compare with the reference table. Which gas is in Unknown A?",
        choices: [["right", "{aCap}", null], ["w1", "{w1Cap}", "w1"], ["w2", "{w2Cap}", "w2"], ["w3", "{w3Cap}", "w3"]],
        feedback: {
          w1: "The {w1Low} tube has a line at {w1Line} nm that Unknown A does not have.",
          w2: "The {w2Low} tube has a line at {w2Line} nm that Unknown A does not have.",
          w3: "The {w3Low} tube has a line at {w3Line} nm that Unknown A does not have."
        },
        explanation: "Unknown A has lines at {aLines} nm, the same as {aLow}, line for line."},
      {id: "unknownB", title: "Identify Unknown B", setup: {part: 2, tube: "b"},
        question: "Turn on Unknown B and record every bright line. Which two gases are in Unknown B?",
        choices: [["right", "{p0a} and {p0b}", null], ["x1", "{p1a} and {p1b}", "x1"], ["x2", "{p2a} and {p2b}", "x2"], ["x3", "{p3a} and {p3b}", "x3"]],
        feedback: {
          x1: "The {x1Low} tube has a line at {x1Line} nm that Unknown B does not have.",
          x2: "The {x2Low} tube has a line at {x2Line} nm that Unknown B does not have.",
          x3: "The {x3Low} tube has a line at {x3Line} nm that Unknown B does not have."
        },
        explanation: "Unknown B has lines at {bLines} nm. Every one is a line of {r1Low} or {r2Low}, and none of their lines is missing."},
      {id: "energy", title: "Energy of a photon", setup: {part: 3},
        question: "Go to part 3. The brightest line of Unknown A is at {line} nm. What is the energy of one photon of this light?",
        choices: [["right", "{eRight}", null], ["divide", "{eDivide}", "divide"], ["lambda", "{eLambda}", "lambda"], ["nm", "{eNm}", "nm"]],
        feedback: {
          divide: "That is h ÷ ν. Use E = hν, h times the frequency.",
          lambda: "That is h × λ. First find the frequency with ν = c ÷ λ, then use E = hν.",
          nm: "That used λ in nanometers. Convert {line} nm to meters first: {meters}."
        },
        explanation: "λ = {meters}, ν = c ÷ λ = {nu} and E = hν = {eRight}."},
      {id: "drop", title: "The biggest drop", setup: {part: 3},
        question: "Hydrogen's four visible lines all come from drops to n = 2. Which line comes from the biggest drop?",
        choices: [["right", "410 nm, violet, from n = 6", null], ["long", "656 nm, red, from n = 3", "long"],
          ["middle", "486 nm, blue green, from n = 4", "middle"], ["same", "All four drops are the same size, because they all end on n = 2.", "same"]],
        feedback: {
          long: "656 nm comes from the smallest drop, n = 3 to n = 2, so it has the least energy.",
          middle: "The n = 4 to n = 2 drop is in the middle. Look for the longest arrow.",
          same: "They all end on n = 2, but they start on different levels, so the drops are different sizes."
        },
        explanation: "The n = 6 to n = 2 drop is the biggest, so its photon has the most energy and the shortest wavelength, 410 nm."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="gas-discharge-lab"]');
  if (root) root.addEventListener("zsa-gd:request-data", event => event.detail.receive(api));
}());
