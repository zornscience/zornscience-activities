(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lessons 3.1 to 3.5: energía cinética,
  // energía potencial gravitacional, energía potencial elástica, constante del resorte, ley de Hooke, trabajo, trabajo
  // externo, energía térmica, energía mecánica, fricción cinética, coeficiente de fricción cinética, potencia, sistema,
  // gráfica de barras de energía, carrito, fotocompuerta, sensor de rapidez, cronómetro, carga, cámara lenta, pendiente,
  // línea de mejor ajuste, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. New terms
  // (lanzador de resorte, tira de lija, bloque, marcador, altura de salida, fin de carrera (short for interruptor de fin de carrera), torre, cuadro as the
  // bar chart unit, Motor X) are in SPANISH_TERMS.md with their sources. Symbols stay as written (K, U_g, U_s, W_ext),
  // except ΔE_th, which is ΔE_tér, as on the Spanish lesson 3.4. Numbers keep the decimal point; units stay as written.
  const es = {
    // Page, header and dialogs
    "Work and Energy Lab": "Laboratorio de trabajo y energía",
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
    "Launch a cart with a spring, slide a block over sandpaper between two ramps and time a motor lifting loads.":
      "Lanza un carrito con un resorte, desliza un bloque sobre una lija entre dos rampas y mide el tiempo de un motor que levanta cargas.",
    "Part 1: Launch a cart with a spring, find its kinetic energy and the spring constant, and graph v² against x².":
      "Parte 1: Lanza un carrito con un resorte, encuentra su energía cinética y la constante del resorte, y grafica v² contra x².",
    "Part 2: Let a block slide over sandpaper, find the thermal energy and the friction force, and find μ from a graph of h against d.":
      "Parte 2: Deja que un bloque se deslice sobre una lija, encuentra la energía térmica y la fuerza de fricción, y encuentra μ con una gráfica de h contra d.",
    "Part 3: Time Motor X lifting loads, find its power, and graph v against 1/m.":
      "Parte 3: Mide el tiempo que tarda el Motor X en levantar cargas, encuentra su potencia y grafica v contra 1/m.",
    "Part 4: Draw energy bar charts for the launch, the hill run and the lift, and choose the system each time.":
      "Parte 4: Dibuja gráficas de barras de energía del lanzamiento, de la bajada por la rampa y de la elevación, y elige el sistema cada vez.",
    "Part 5: Build a claim, evidence and reasoning for why the block does not climb back to its starting height.":
      "Parte 5: Arma una afirmación, evidencia y razonamiento sobre por qué el bloque no vuelve a subir hasta su altura de salida.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same spring, sandpaper and Motor X.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir el mismo resorte, la misma lija y el mismo Motor X.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "All activities": "Todas las actividades",
    "The launcher's spring obeys Hooke's law, and the track has no friction, so all of the spring's energy becomes the cart's kinetic energy. The speed gate reads with a small error, at most 1%.":
      "El resorte del lanzador cumple la ley de Hooke y la pista no tiene fricción, así que toda la energía del resorte se vuelve energía cinética del carrito. El sensor de rapidez lee con un error pequeño, de 1% como máximo.",
    "The ramps and the level track are smooth. Only the sandpaper rubs, with a constant kinetic friction force, μmg. The marker shows the block's first highest point to 0.1 cm, with a reading error of at most 0.2 cm.":
      "Las rampas y la pista horizontal son lisas. Solo la lija roza, con una fuerza de fricción cinética constante, μmg. El marcador muestra el primer punto más alto del bloque con 0.1 cm de precisión y un error de lectura de 0.2 cm como máximo.",
    "Motor X delivers a constant power. The load reaches its steady speed before gate 1, and the timer reads with a small error, at most 0.5%.":
      "El Motor X entrega una potencia constante. La carga alcanza su rapidez constante antes de la fotocompuerta 1, y el cronómetro lee con un error pequeño, de 0.5% como máximo.",
    "g = 9.8 m/s², as on the lesson's equation sheet. Slow motion plays a launch, a slide or a lift at one fifth of real speed. After the block's first highest point, its slide plays at 3 times speed.":
      "g = 9.8 m/s², como en la hoja de ecuaciones de la lección. La cámara lenta reproduce un lanzamiento, un deslizamiento o una elevación a la quinta parte de la velocidad real. Después del primer punto más alto del bloque, su deslizamiento se reproduce a 3 veces la velocidad.",
    "Each run comes from a run number (a seed), so the same run number always gives the same spring, sandpaper and Motor X.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da el mismo resorte, la misma lija y el mismo Motor X.",

    // Run bar
    "Run number {n}": "Número de ensayo {n}",
    "Every run has its own launcher spring, sandpaper strip and Motor X.": "Cada ensayo tiene su propio resorte del lanzador, su propia tira de lija y su propio Motor X.",
    "A new run gives a new spring, sandpaper strip and Motor X, and clears your trials and answers. Start a new run?":
      "Un ensayo nuevo trae un resorte, una tira de lija y un Motor X nuevos, y borra tus pruebas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "Slow motion": "Cámara lenta",
    "Slow motion is on: launches, slides and lifts play at one fifth of real speed.": "La cámara lenta está activada: los lanzamientos, deslizamientos y elevaciones se reproducen a la quinta parte de la velocidad real.",
    "Slow motion is off.": "La cámara lenta está desactivada.",
    "New run. The spring, the sandpaper and Motor X are new, and your trials and answers are cleared.":
      "Ensayo nuevo. El resorte, la lija y el Motor X son nuevos, y se borraron tus pruebas y respuestas.",

    // Parts
    "Launch": "Lanzamiento",
    "Hills": "Rampas",
    "Lift": "Elevación",
    "Bar charts": "Gráficas de barras",
    "Explain it": "Explícalo",
    "Part {n} of 5": "Parte {n} de 5",
    "(done)": "(terminada)",

    // Launch bench
    "A {m} g cart rests against a spring launcher on a level track. The spring is pushed in {x} cm. A speed gate is past the launcher.":
      "Un carrito de {m} g está apoyado en un lanzador de resorte sobre una pista horizontal. El resorte está comprimido {x} cm. Hay un sensor de rapidez después del lanzador.",
    "The speed gate read {v} m/s.": "El sensor de rapidez leyó {v} m/s.",
    "Launcher": "Lanzador",
    "push, x (cm)": "compresión, x (cm)",
    "Speed gate": "Sensor de rapidez",
    "Energy": "Energía",
    "Launched. Watch the energy bars as the spring pushes.": "Lanzado. Observa las barras de energía mientras el resorte empuja.",
    "The speed gate read v = {v} m/s.": "El sensor de rapidez leyó v = {v} m/s.",
    "Cart: m = {m} g. Spring pushed in x = {x} cm.": "Carrito: m = {m} g. Resorte comprimido x = {x} cm.",
    "Speed gate: v = {v} m/s.": "Sensor de rapidez: v = {v} m/s.",
    "Speed gate: launch the cart to read its speed.": "Sensor de rapidez: lanza el carrito para leer su rapidez.",
    "Cart mass, m (g)": "Masa del carrito, m (g)",
    "Cart mass {m} g": "Masa del carrito {m} g",
    "Spring pushed in, x (cm)": "Compresión del resorte, x (cm)",
    "Spring pushed in {x} cm": "Resorte comprimido {x} cm",
    "Moving": "En movimiento",
    "Launch the cart": "Lanzar el carrito",
    "Launch trials": "Pruebas de lanzamiento",
    "Launch the cart first, so the speed gate can read it.": "Primero lanza el carrito para que el sensor de rapidez pueda leerlo.",

    // Hill bench
    "A 0.500 kg block is let go from rest {H} cm up a smooth ramp. It slides across a level track with a strip of sandpaper {d} cm long and up a second smooth ramp.":
      "Un bloque de 0.500 kg se suelta desde el reposo a {H} cm de altura en una rampa lisa. Se desliza por una pista horizontal con una tira de lija de {d} cm de largo y sube por una segunda rampa lisa.",
    "The marker shows its highest point on the second ramp: h = {h}.": "El marcador muestra su punto más alto en la segunda rampa: h = {h}.",
    "Sandpaper, d = {d} cm": "Lija, d = {d} cm",
    "No sandpaper": "Sin lija",
    "Playback: 3× speed": "Reproducción: velocidad 3×",
    "Let go. Watch U_g turn into K, and the sandpaper turn K into thermal energy.": "Soltado. Observa cómo U_g se vuelve K, y cómo la lija vuelve K energía térmica.",
    "The marker shows the highest point on the second ramp: h = {h}.": "El marcador muestra el punto más alto en la segunda rampa: h = {h}.",
    "Release height: H = {H} cm. Sandpaper: d = {d} cm.": "Altura de salida: H = {H} cm. Lija: d = {d} cm.",
    "Highest point on the second ramp: h = {h}.": "Punto más alto en la segunda rampa: h = {h}.",
    "Highest point: let the block go to mark it.": "Punto más alto: suelta el bloque para marcarlo.",
    "Release height, H (cm)": "Altura de salida, H (cm)",
    "Release height {H} cm": "Altura de salida {H} cm",
    "Sandpaper strip, d (cm)": "Tira de lija, d (cm)",
    "Sandpaper strip {d} cm": "Tira de lija {d} cm",
    "Sliding": "Deslizándose",
    "Let the block go": "Soltar el bloque",
    "Hill trials": "Pruebas en las rampas",
    "Let the block go first, so the marker can show its highest point.": "Primero suelta el bloque para que el marcador pueda mostrar su punto más alto.",

    // Lift bench
    "Motor X sits on top of a tower and lifts a {m} kg load on a string. Two light gates on the tower are 0.800 m apart.":
      "El Motor X está en lo alto de una torre y levanta una carga de {m} kg con una cuerda. Dos fotocompuertas de la torre están separadas 0.800 m.",
    "The timer read {t} s between the gates.": "El cronómetro leyó {t} s entre las fotocompuertas.",
    "Motor X": "Motor X",
    "Gate {n}": "Fotocompuerta {n}",
    "Stop switch": "Fin de carrera",
    "Timer": "Cronómetro",
    "U_g against time": "U_g contra el tiempo",
    "time (s)": "tiempo (s)",
    "Motor X is on. Watch the graph of U_g against time.": "El Motor X está encendido. Observa la gráfica de U_g contra el tiempo.",
    "The timer read t = {t} s between the gates.": "El cronómetro leyó t = {t} s entre las fotocompuertas.",
    "Load: m = {m} kg. The gates are 0.800 m apart.": "Carga: m = {m} kg. Las fotocompuertas están separadas 0.800 m.",
    "Timer: t = {t} s from gate 1 to gate 2.": "Cronómetro: t = {t} s de la fotocompuerta 1 a la 2.",
    "Timer: turn on Motor X to time the lift.": "Cronómetro: enciende el Motor X para medir el tiempo de la elevación.",
    "Load, m (kg)": "Carga, m (kg)",
    "Load {m} kg": "Carga {m} kg",
    "Lifting": "Elevando",
    "Turn on Motor X": "Encender el Motor X",
    "Lift trials": "Pruebas de elevación",
    "The v column fills in when step 1 of part 3 is right.": "La columna de v se llena cuando el paso 1 de la parte 3 esté correcto.",
    "Turn on Motor X first, so the timer can time the lift.": "Primero enciende el Motor X para que el cronómetro pueda medir el tiempo de la elevación.",

    // Trials and graphs
    "Trial": "Prueba",
    "No trials yet.": "Todavía no hay pruebas.",
    "That trial is already in the table (trial {n}).": "Esa prueba ya está en la tabla (prueba {n}).",
    "The table is full. Start a new run to clear it.": "La tabla está llena. Empieza un ensayo nuevo para borrarla.",
    "Trial {n} recorded.": "Prueba {n} registrada.",
    "Record this trial": "Registrar esta prueba",
    "Trials recorded: {n}.": "Pruebas registradas: {n}.",
    "slope {s}": "pendiente {s}",
    "Cart {m} g": "Carrito de {m} g",
    "No points yet. Record launches to plot them.": "Todavía no hay puntos. Registra lanzamientos para graficarlos.",
    "{n} points of v² against x². For each cart the points lie on a straight line through the origin; the lightest cart's line is steepest.":
      "{n} puntos de v² contra x². Para cada carrito, los puntos quedan sobre una línea recta que pasa por el origen; la línea del carrito más ligero es la más inclinada.",
    "For the 500 g cart the best-fit line has slope {s}.": "Para el carrito de 500 g, la línea de mejor ajuste tiene pendiente {s}.",
    "Graph: v² against x²": "Gráfica: v² contra x²",
    "Push squared, x² (m²)": "Compresión al cuadrado, x² (m²)",
    "No points yet. Record slides to plot them.": "Todavía no hay puntos. Registra deslizamientos para graficarlos.",
    "{n} points of h against d. For each release height the points fall on a straight line: every 10 cm of sandpaper takes away the same height.":
      "{n} puntos de h contra d. Para cada altura de salida, los puntos quedan sobre una línea recta: cada 10 cm de lija quitan la misma altura.",
    "At H = 40 cm the best-fit line has slope {s}.": "Con H = 40 cm, la línea de mejor ajuste tiene pendiente {s}.",
    "Graph: h against d": "Gráfica: h contra d",
    "Highest point, h (cm)": "Punto más alto, h (cm)",
    "No points yet. Record lifts to plot them.": "Todavía no hay puntos. Registra elevaciones para graficarlas.",
    "The points appear when step 1 of part 3 is right.": "Los puntos aparecen cuando el paso 1 de la parte 3 esté correcto.",
    "{n} points of v against 1/m. They lie on a straight line through the origin: v = P ÷ mg.": "{n} puntos de v contra 1/m. Quedan sobre una línea recta que pasa por el origen: v = P ÷ mg.",
    "The best-fit line has slope {s}.": "La línea de mejor ajuste tiene pendiente {s}.",
    "Graph: v against 1/m": "Gráfica: v contra 1/m",
    "1 ÷ load mass, 1/m (1/kg)": "1 ÷ masa de la carga, 1/m (1/kg)",
    "Speed, v (m/s)": "Rapidez, v (m/s)",

    // Energy bar charts (part 4)
    "Kinetic energy at the start": "Energía cinética al inicio",
    "Gravitational potential energy at the start": "Energía potencial gravitacional al inicio",
    "Spring potential energy at the start": "Energía potencial elástica al inicio",
    "External work": "Trabajo externo",
    "Kinetic energy at the end": "Energía cinética al final",
    "Gravitational potential energy at the end": "Energía potencial gravitacional al final",
    "Spring potential energy at the end": "Energía potencial elástica al final",
    "Change in thermal energy": "Cambio en la energía térmica",
    "Chart A: the launch, system = cart and spring": "Gráfica A: el lanzamiento, sistema = carrito y resorte",
    "The spring is pushed in and the cart is at rest (start). Then the cart passes the speed gate on the level track (end). The system is the cart and the spring. The spring starts with 4 squares of energy.":
      "El resorte está comprimido y el carrito está en reposo (inicio). Luego el carrito pasa por el sensor de rapidez en la pista horizontal (final). El sistema es el carrito y el resorte. El resorte empieza con 4 cuadros de energía.",
    "The cart starts at rest, so K_i = 0.": "El carrito empieza en reposo, así que K_i = 0.",
    "The track is level, so U_g does not change. Leave U_g at 0.": "La pista es horizontal, así que U_g no cambia. Deja U_g en 0.",
    "The spring is inside the system, so its push is not external work: W_ext = 0.": "El resorte está dentro del sistema, así que su empuje no es trabajo externo: W_ext = 0.",
    "All 4 squares of spring energy become the cart's kinetic energy: K_f = 4.": "Los 4 cuadros de energía del resorte se vuelven energía cinética del carrito: K_f = 4.",
    "At the speed gate the spring is back to its natural length, so U_s,f = 0.": "En el sensor de rapidez el resorte ya volvió a su longitud natural, así que U_s,f = 0.",
    "The track has almost no friction, so ΔE_th = 0.": "La pista casi no tiene fricción, así que ΔE_tér = 0.",
    "Chart B: the same launch, system = cart only": "Gráfica B: el mismo lanzamiento, sistema = solo el carrito",
    "The same launch, but now the system is the cart alone. The spring is outside the system. At the speed gate the cart has 4 squares of kinetic energy.":
      "El mismo lanzamiento, pero ahora el sistema es solo el carrito. El resorte está fuera del sistema. En el sensor de rapidez el carrito tiene 4 cuadros de energía cinética.",
    "The spring is outside this system, so the system has no spring energy. The spring's push is external work instead.":
      "El resorte está fuera de este sistema, así que el sistema no tiene energía del resorte. En cambio, el empuje del resorte es trabajo externo.",
    "The spring pushes the cart forward as it moves, so it does positive work on the system: W_ext = +4 squares, the cart's K_f.":
      "El resorte empuja el carrito hacia adelante mientras se mueve, así que hace trabajo positivo sobre el sistema: W_ext = +4 cuadros, la K_f del carrito.",
    "Chart C: the hill run, system = block, Earth and track": "Gráfica C: la bajada por la rampa, sistema = bloque, Tierra y pista",
    "The block is let go from H = 40 cm (start) and slides over 30 cm of sandpaper to its highest point on the second ramp (end). The system is the block, Earth and the track with its sandpaper. Put y = 0 at the level track; the start is 8 squares of U_g, one square for each 5 cm.":
      "El bloque se suelta desde H = 40 cm (inicio) y se desliza sobre 30 cm de lija hasta su punto más alto en la segunda rampa (final). El sistema es el bloque, la Tierra y la pista con su lija. Pon y = 0 en la pista horizontal; el inicio son 8 cuadros de U_g, un cuadro por cada 5 cm.",
    "The block starts at rest, so K_i = 0.": "El bloque empieza en reposo, así que K_i = 0.",
    "At its highest point the block stops for an instant, so K_f = 0.": "En su punto más alto el bloque se detiene un instante, así que K_f = 0.",
    "Use your run: h = {h} at H = 40 cm, d = 30 cm. U_g,f = 8 × h ÷ 40 cm, about {exact} squares.":
      "Usa tu ensayo: h = {h} con H = 40 cm, d = 30 cm. U_g,f = 8 × h ÷ 40 cm, unos {exact} cuadros.",
    "The sandpaper turned the rest into thermal energy: ΔE_th = 8 − U_g,f.": "La lija convirtió el resto en energía térmica: ΔE_tér = 8 − U_g,f.",
    "Earth, the track and the sandpaper are all inside the system, so no outside force does work: W_ext = 0.":
      "La Tierra, la pista y la lija están todas dentro del sistema, así que ninguna fuerza externa hace trabajo: W_ext = 0.",
    "There is no spring here, so U_s = 0.": "Aquí no hay resorte, así que U_s = 0.",
    "Chart D: the lift, system = load and Earth": "Gráfica D: la elevación, sistema = carga y Tierra",
    "Motor X lifts the load from gate 1 (start) to gate 2 (end) at constant speed. The system is the load and Earth; Motor X is outside. Put y = 0 at gate 1. The load's kinetic energy is 1 square, and Motor X does 4 squares of work.":
      "El Motor X levanta la carga de la fotocompuerta 1 (inicio) a la fotocompuerta 2 (final) con rapidez constante. El sistema es la carga y la Tierra; el Motor X está fuera. Pon y = 0 en la fotocompuerta 1. La energía cinética de la carga es 1 cuadro, y el Motor X hace 4 cuadros de trabajo.",
    "Gate 1 is y = 0, so U_g,i = 0.": "La fotocompuerta 1 está en y = 0, así que U_g,i = 0.",
    "The load rises at constant speed, so K_f = K_i = 1 square.": "La carga sube con rapidez constante, así que K_f = K_i = 1 cuadro.",
    "Motor X's 4 squares of work all go into U_g, because K does not change: U_g,f = 4.": "Los 4 cuadros de trabajo del Motor X se van todos a U_g, porque K no cambia: U_g,f = 4.",
    "Nothing rubs or slides here, so ΔE_th = 0.": "Aquí nada roza ni se desliza, así que ΔE_tér = 0.",
    "Check this bar again.": "Revisa otra vez esta barra.",
    "Right. The bars balance: K_i + U_g,i + U_s,i + W_ext = K_f + U_g,f + U_s,f + ΔE_th.": "Correcto. Las barras se equilibran: K_i + U_g,i + U_s,i + W_ext = K_f + U_g,f + U_s,f + ΔE_tér.",
    "Start (i)": "Inicio (i)",
    "Work": "Trabajo",
    "End (f)": "Final (f)",
    "Start + work = {a}, end = {b}": "Inicio + trabajo = {a}, final = {b}",
    "{n} squares": "{n} cuadros",
    "Set each bar in squares. Bars marked ★ are given.": "Ajusta cada barra en cuadros. Las barras marcadas con ★ ya están dadas.",
    "Lower {bar}": "Bajar {bar}",
    "Raise {bar}": "Subir {bar}",
    "(given)": "(dada)",
    "Energy bar charts": "Gráficas de barras de energía",
    "Lift bench": "Mesa de elevación",
    "Hill bench": "Mesa de rampas",
    "Launch bench": "Mesa de lanzamiento",

    // Part 1 steps and feedback
    "Right. K = ½mv² = ½(0.500 kg)({v} m/s)² = {value}.": "Correcto. K = ½mv² = ½(0.500 kg)({v} m/s)² = {value}.",
    "Kinetic energy has a ½ in it: K = ½mv².": "La energía cinética lleva un ½: K = ½mv².",
    "Square the speed: K = ½mv².": "Eleva la rapidez al cuadrado: K = ½mv².",
    "Change the mass to kilograms first: 500 g = 0.500 kg.": "Primero pasa la masa a kilogramos: 500 g = 0.500 kg.",
    "Right. No friction, so all the spring's energy became K: ½kx² = {K}, and k = 2K ÷ x² = 2({K}) ÷ (0.080 m)² = {value}.":
      "Correcto. No hay fricción, así que toda la energía del resorte se volvió K: ½kx² = {K}, y k = 2K ÷ x² = 2({K}) ÷ (0.080 m)² = {value}.",
    "The spring's energy is ½kx², so k = 2K ÷ x². Do not drop the 2.": "La energía del resorte es ½kx², así que k = 2K ÷ x². No quites el 2.",
    "The spring's energy grows with x², not x: k = 2K ÷ x².": "La energía del resorte crece con x², no con x: k = 2K ÷ x².",
    "Change x to meters first: 8 cm = 0.080 m.": "Primero pasa x a metros: 8 cm = 0.080 m.",
    "Right. ½kx² = ½mv² gives v = x√(k ÷ m): the speed grows in step with x. Twice the push, twice the speed (and four times the energy).":
      "Correcto. ½kx² = ½mv² da v = x√(k ÷ m): la rapidez crece en proporción a x. El doble de compresión da el doble de rapidez (y cuatro veces la energía).",
    "The energy is four times as big, but K grows with v², so the speed only doubles.": "La energía es cuatro veces mayor, pero K crece con v², así que la rapidez solo se duplica.",
    "v = x√(k ÷ m): v is proportional to x itself, not to √x.": "v = x√(k ÷ m): v es proporcional a x misma, no a √x.",
    "A bigger push stores more energy in the spring, and the cart gets all of it.": "Una compresión mayor guarda más energía en el resorte, y el carrito la recibe toda.",
    "Right. The same push stores the same energy, ½kx², whatever the cart. The heavier cart gets the same K, so it moves more slowly.":
      "Correcto. La misma compresión guarda la misma energía, ½kx², sea cual sea el carrito. El carrito más pesado recibe la misma K, así que se mueve más despacio.",
    "Each cart gets all of the spring's energy, ½kx². The push is the same, so the energy is the same.": "Cada carrito recibe toda la energía del resorte, ½kx². La compresión es la misma, así que la energía es la misma.",
    "The speeds differ, but K = ½mv² is the same: the heavier cart is slower.": "Las rapideces son distintas, pero K = ½mv² es la misma: el carrito más pesado es más lento.",
    "Right. v² = (k ÷ m)x², so the slope is k ÷ m and k = m × slope = (0.500 kg)({slope}) = {value}.": "Correcto. v² = (k ÷ m)x², así que la pendiente es k ÷ m y k = m × pendiente = (0.500 kg)({slope}) = {value}.",
    "The slope is k ÷ m, not k. Multiply it by the cart's mass.": "La pendiente es k ÷ m, no k. Multiplícala por la masa del carrito.",
    "The slope is k ÷ m, so k = m × slope. Multiply, do not divide.": "La pendiente es k ÷ m, así que k = m × pendiente. Multiplica, no dividas.",
    "The ½s cancel: ½kx² = ½mv² gives v² = (k ÷ m)x². So k = m × slope, with no ½.": "Los ½ se cancelan: ½kx² = ½mv² da v² = (k ÷ m)x². Así que k = m × pendiente, sin ½.",
    "Push the spring in, let it go and read the cart's speed at the speed gate. The track is level and has almost no friction, so the spring's energy, ½kx², becomes the cart's kinetic energy, ½mv².":
      "Comprime el resorte, suéltalo y lee la rapidez del carrito en el sensor de rapidez. La pista es horizontal y casi no tiene fricción, así que la energía del resorte, ½kx², se vuelve energía cinética del carrito, ½mv².",
    "Record the 500 g, 8 cm launch for steps 1 and 2. Then record at least three pushes with the 500 g cart for the graph.":
      "Registra el lanzamiento con 500 g y 8 cm para los pasos 1 y 2. Luego registra al menos tres compresiones con el carrito de 500 g para la gráfica.",
    "Set 500 g and 8 cm": "Poner 500 g y 8 cm",
    "Record the 500 g, 8 cm launch to open steps 1 and 2.": "Registra el lanzamiento con 500 g y 8 cm para abrir los pasos 1 y 2.",
    "Step 1. The speed gate read {v} m/s. What is the cart's kinetic energy?": "Paso 1. El sensor de rapidez leyó {v} m/s. ¿Cuál es la energía cinética del carrito?",
    "Step 2. All of the spring's energy became the cart's kinetic energy. What is the spring constant, k?": "Paso 2. Toda la energía del resorte se volvió energía cinética del carrito. ¿Cuál es la constante del resorte, k?",
    "Step 2 opens when step 1 is right.": "El paso 2 se abre cuando el paso 1 esté correcto.",
    "Step 3 opens when step 2 is right.": "El paso 3 se abre cuando el paso 2 esté correcto.",
    "Predict: push the spring in twice as far with the same cart. The speed at the gate is:": "Predice: comprime el resorte el doble con el mismo carrito. La rapidez en el sensor es:",
    "twice as big": "el doble",
    "four times as big": "cuatro veces mayor",
    "√2 times as big": "√2 veces mayor",
    "the same": "la misma",
    "The 250 g and 750 g carts are launched with the same 6 cm push. At the speed gate, their kinetic energies are:":
      "Los carritos de 250 g y de 750 g se lanzan con la misma compresión de 6 cm. En el sensor de rapidez, sus energías cinéticas son:",
    "equal": "iguales",
    "bigger for the 750 g cart": "mayor para el carrito de 750 g",
    "bigger for the 250 g cart": "mayor para el carrito de 250 g",
    "different, because their speeds are different": "distintas, porque sus rapideces son distintas",
    "Find k from a graph": "Encuentra k con una gráfica",
    "½kx² = ½mv² gives v² = (k ÷ m)x². A graph of v² against x² is a straight line with slope k ÷ m. Record at least three pushes with the 500 g cart.":
      "½kx² = ½mv² da v² = (k ÷ m)x². Una gráfica de v² contra x² es una línea recta con pendiente k ÷ m. Registra al menos tres compresiones con el carrito de 500 g.",
    "Pushes recorded with the 500 g cart: {n}.": "Compresiones registradas con el carrito de 500 g: {n}.",
    "Your best-fit line of v² against x² for the 500 g cart has slope {s}. What is the spring constant?": "Tu línea de mejor ajuste de v² contra x² para el carrito de 500 g tiene pendiente {s}. ¿Cuál es la constante del resorte?",
    "A compressed spring stores energy, ½kx², and the cart gets all of it. Next, see what friction does to energy.":
      "Un resorte comprimido guarda energía, ½kx², y el carrito la recibe toda. Ahora mira lo que la fricción le hace a la energía.",

    // Part 2 steps and feedback
    "Right. The block started with U_g = mgH and stopped at height h. The missing energy is thermal: ΔE_th = mg(H − h) = (0.500)(9.8)({drop} m) = {value}.":
      "Correcto. El bloque empezó con U_g = mgH y se detuvo a la altura h. La energía que falta es térmica: ΔE_tér = mg(H − h) = (0.500)(9.8)({drop} m) = {value}.",
    "That is all of the starting energy, mgH. The block still had mgh at its highest point; only the difference became thermal energy.":
      "Esa es toda la energía inicial, mgH. El bloque todavía tenía mgh en su punto más alto; solo la diferencia se volvió energía térmica.",
    "That is the energy the block still had at its highest point, mgh. The thermal energy is what went missing: mg(H − h).":
      "Esa es la energía que el bloque todavía tenía en su punto más alto, mgh. La energía térmica es la que faltó: mg(H − h).",
    "Change the heights to meters first: H − h is in centimeters.": "Primero pasa las alturas a metros: H − h está en centímetros.",
    "Right. ΔE_th = f·d, so f = ΔE_th ÷ d = {Eth} ÷ 0.300 m = {value}.": "Correcto. ΔE_tér = f·d, así que f = ΔE_tér ÷ d = {Eth} ÷ 0.300 m = {value}.",
    "ΔE_th = f·d, so divide by d: f = ΔE_th ÷ d.": "ΔE_tér = f·d, así que divide entre d: f = ΔE_tér ÷ d.",
    "Change d to meters first: 30 cm = 0.300 m.": "Primero pasa d a metros: 30 cm = 0.300 m.",
    "That is the block's weight, mg. Friction is the force that turned {Eth} into thermal energy over 0.300 m.":
      "Ese es el peso del bloque, mg. La fricción es la fuerza que convirtió {Eth} en energía térmica a lo largo de 0.300 m.",
    "Right. Friction points against the motion, so it does negative work on the block, W = −f·d = {value}. That is the energy the block lost to thermal energy.":
      "Correcto. La fricción apunta en contra del movimiento, así que hace trabajo negativo sobre el bloque, W = −f·d = {value}. Esa es la energía que el bloque perdió como energía térmica.",
    "Friction points against the motion, so its work on the block is negative.": "La fricción apunta en contra del movimiento, así que su trabajo sobre el bloque es negativo.",
    "Friction is along the track, against the motion, so it does work. (The normal force is the one that does no work.)":
      "La fricción va a lo largo de la pista, en contra del movimiento, así que sí hace trabajo. (La fuerza normal es la que no hace trabajo.)",
    "Friction only acts on the sandpaper. It took away mg(H − h), not all of mgH.": "La fricción solo actúa en la lija. Quitó mg(H − h), no toda mgH.",
    "Right. h = H − μd: the mass cancels. Twice the mass has twice the U_g, but friction, μmg, is twice as big too.":
      "Correcto. h = H − μd: la masa se cancela. El doble de masa tiene el doble de U_g, pero la fricción, μmg, también es el doble.",
    "A heavier block has more friction, μmg, but also more energy, mgH. They grow together, so h stays the same.":
      "Un bloque más pesado tiene más fricción, μmg, pero también más energía, mgH. Crecen juntas, así que h no cambia.",
    "A heavier block has more energy, mgH, but friction, μmg, grows with the mass too, so h stays the same.":
      "Un bloque más pesado tiene más energía, mgH, pero la fricción, μmg, también crece con la masa, así que h no cambia.",
    "The mass cancels: mgH − μmgd = mgh gives h = H − μd.": "La masa se cancela: mgH − μmgd = mgh da h = H − μd.",
    "Right. mgH − μmgd = mgh gives h = H − μd. The slope of h against d is −μ, so μ = {value}.": "Correcto. mgH − μmgd = mgh da h = H − μd. La pendiente de h contra d es −μ, así que μ = {value}.",
    "The mass and g cancel: h = H − μd. The slope is −μ itself.": "La masa y g se cancelan: h = H − μd. La pendiente es −μ misma.",
    "The slope is −μ, not −1 ÷ μ. Every centimeter of sandpaper takes μ centimeters off the height.": "La pendiente es −μ, no −1 ÷ μ. Cada centímetro de lija le quita μ centímetros a la altura.",
    "The mass cancels: h = H − μd. The slope is −μ itself.": "La masa se cancela: h = H − μd. La pendiente es −μ misma.",
    "Let the block go from rest. The ramps are smooth; only the sandpaper rubs. Kinetic friction on the sandpaper turns some of the block's energy into thermal energy, so it does not climb back to H.":
      "Suelta el bloque desde el reposo. Las rampas son lisas; solo la lija roza. La fricción cinética en la lija convierte parte de la energía del bloque en energía térmica, así que no vuelve a subir hasta H.",
    "Record the 40 cm, 30 cm slide for steps 1 to 3. Then record at least three strips from H = 40 cm for the graph.":
      "Registra el deslizamiento con 40 cm y 30 cm para los pasos 1 a 3. Luego registra al menos tres tiras desde H = 40 cm para la gráfica.",
    "Set H = 40 cm and d = 30 cm": "Poner H = 40 cm y d = 30 cm",
    "Record the 40 cm, 30 cm slide to open steps 1 to 3.": "Registra el deslizamiento con 40 cm y 30 cm para abrir los pasos 1 a 3.",
    "Step 1. The block went from H = 40 cm to h = {h}. How much thermal energy did the sandpaper make?": "Paso 1. El bloque pasó de H = 40 cm a h = {h}. ¿Cuánta energía térmica produjo la lija?",
    "Step 2. The block slid 0.300 m on the sandpaper. What is the kinetic friction force on it?": "Paso 2. El bloque se deslizó 0.300 m sobre la lija. ¿Cuál es la fuerza de fricción cinética sobre él?",
    "Step 3. How much work did kinetic friction do on the block as it crossed the sandpaper?": "Paso 3. ¿Cuánto trabajo hizo la fricción cinética sobre el bloque mientras cruzaba la lija?",
    "A 1.00 kg block of the same wood is let go from the same H over the same sandpaper. Its highest point is:":
      "Un bloque de 1.00 kg de la misma madera se suelta desde la misma H sobre la misma lija. Su punto más alto queda:",
    "the same height": "a la misma altura",
    "lower, because friction on it is bigger": "más abajo, porque la fricción sobre él es mayor",
    "higher, because it has more energy": "más arriba, porque tiene más energía",
    "half as high": "a la mitad de la altura",
    "Find μ for the sandpaper": "Encuentra μ para la lija",
    "Energy gives mgH − μmgd = mgh, so h = H − μd. A graph of h against d at one H is a straight line with slope −μ. Keep H = 40 cm and record at least three strips.":
      "La energía da mgH − μmgd = mgh, así que h = H − μd. Una gráfica de h contra d con una sola H es una línea recta con pendiente −μ. Deja H = 40 cm y registra al menos tres tiras.",
    "Strips recorded at H = 40 cm: {n}.": "Tiras registradas con H = 40 cm: {n}.",
    "Your best-fit line of h against d at H = 40 cm has slope {s}. What is the coefficient of kinetic friction, μ?":
      "Tu línea de mejor ajuste de h contra d con H = 40 cm tiene pendiente {s}. ¿Cuál es el coeficiente de fricción cinética, μ?",
    "Friction does negative work and turns mechanical energy into thermal energy, but the total is still conserved. Next, see how fast a motor can transfer energy.":
      "La fricción hace trabajo negativo y convierte energía mecánica en energía térmica, pero el total se sigue conservando. Ahora mira qué tan rápido puede transferir energía un motor.",

    // Part 3 steps and feedback
    "Right. Between the gates the load moves at constant speed: v = d ÷ t = 0.800 m ÷ {t} s = {value}.": "Correcto. Entre las fotocompuertas la carga se mueve con rapidez constante: v = d ÷ t = 0.800 m ÷ {t} s = {value}.",
    "That is t ÷ d, upside down. Speed is distance ÷ time.": "Eso es t ÷ d, al revés. La rapidez es distancia ÷ tiempo.",
    "The load is already moving at constant speed at gate 1, so v = d ÷ t, with no 2. (2d ÷ t is for speeding up from rest.)":
      "La carga ya se mueve con rapidez constante en la fotocompuerta 1, así que v = d ÷ t, sin el 2. (2d ÷ t es para cuando acelera desde el reposo.)",
    "Use the distance between the gates, 0.800 m, not the height of gate 2.": "Usa la distancia entre las fotocompuertas, 0.800 m, no la altura de la fotocompuerta 2.",
    "Right. At constant speed the string pulls with F = mg, so P = Fv = mgv = (0.400 kg)(9.8 m/s²)({v} m/s) = {value}.":
      "Correcto. Con rapidez constante la cuerda jala con F = mg, así que P = Fv = mgv = (0.400 kg)(9.8 m/s²)({v} m/s) = {value}.",
    "The force is the load's weight, mg. Multiply by g = 9.8 m/s² too.": "La fuerza es el peso de la carga, mg. Multiplica también por g = 9.8 m/s².",
    "That is the work between the gates, mgd. Power is work per second: divide by t, or use P = mgv.": "Ese es el trabajo entre las fotocompuertas, mgd. La potencia es trabajo por segundo: divide entre t, o usa P = mgv.",
    "Power is force times speed, P = Fv = mgv, not mg ÷ v.": "La potencia es fuerza por rapidez, P = Fv = mgv, no mg ÷ v.",
    "Right. Motor X's power is the same, P = mgv, so twice the weight means half the speed.": "Correcto. La potencia del Motor X es la misma, P = mgv, así que el doble de peso significa la mitad de rapidez.",
    "Motor X has a fixed power, P = mgv. A heavier load must rise more slowly.": "El Motor X tiene una potencia fija, P = mgv. Una carga más pesada tiene que subir más despacio.",
    "A heavier load needs more force, so with the same power it rises more slowly: v = P ÷ mg.": "Una carga más pesada necesita más fuerza, así que con la misma potencia sube más despacio: v = P ÷ mg.",
    "v = P ÷ mg: the speed goes with 1 ÷ m, not 1 ÷ m². Twice the load, half the speed.": "v = P ÷ mg: la rapidez va con 1 ÷ m, no con 1 ÷ m². El doble de carga, la mitad de rapidez.",
    "Right. The slope of an energy-time graph is energy per second, ΔE ÷ Δt: the power. While the speed is constant the line is straight, so the power is constant.":
      "Correcto. La pendiente de una gráfica de energía contra tiempo es energía por segundo, ΔE ÷ Δt: la potencia. Mientras la rapidez es constante la línea es recta, así que la potencia es constante.",
    "The graph is energy against time, not height against time. Its slope is joules per second.": "La gráfica es de energía contra tiempo, no de altura contra tiempo. Su pendiente es joules por segundo.",
    "Work is the change in energy, read off the graph's height. The slope is how fast the energy changes.": "El trabajo es el cambio de energía, que se lee en la altura de la gráfica. La pendiente es qué tan rápido cambia la energía.",
    "Force times distance is work. The slope of energy against time is joules per second, the power.": "Fuerza por distancia es trabajo. La pendiente de energía contra tiempo es joules por segundo, la potencia.",
    "Right. v = P ÷ mg = (P ÷ g)(1 ÷ m). The slope of v against 1/m is P ÷ g, so P = g × slope = (9.8)({slope}) = {value}.":
      "Correcto. v = P ÷ mg = (P ÷ g)(1 ÷ m). La pendiente de v contra 1/m es P ÷ g, así que P = g × pendiente = (9.8)({slope}) = {value}.",
    "The slope is P ÷ g, not P. Multiply it by g.": "La pendiente es P ÷ g, no P. Multiplícala por g.",
    "The slope is P ÷ g, so P = g × slope. Multiply, do not divide.": "La pendiente es P ÷ g, así que P = g × pendiente. Multiplica, no dividas.",
    "The gates' distance does not appear: v = P ÷ mg, so P = g × slope.": "La distancia entre las fotocompuertas no aparece: v = P ÷ mg, así que P = g × pendiente.",
    "Turn on Motor X and time the load between the two light gates. Between the gates the load rises at constant speed, so the string pulls with a force equal to its weight, mg.":
      "Enciende el Motor X y mide el tiempo de la carga entre las dos fotocompuertas. Entre las fotocompuertas la carga sube con rapidez constante, así que la cuerda jala con una fuerza igual a su peso, mg.",
    "Record the 0.400 kg lift for steps 1 and 2. Then record at least three loads for the graph.": "Registra la elevación de 0.400 kg para los pasos 1 y 2. Luego registra al menos tres cargas para la gráfica.",
    "Set 0.400 kg": "Poner 0.400 kg",
    "Record the 0.400 kg lift to open steps 1 and 2.": "Registra la elevación de 0.400 kg para abrir los pasos 1 y 2.",
    "Step 1. The load took {t} s to rise from gate 1 to gate 2. What is its speed?": "Paso 1. La carga tardó {t} s en subir de la fotocompuerta 1 a la 2. ¿Cuál es su rapidez?",
    "Step 2. What power does Motor X deliver to the load?": "Paso 2. ¿Qué potencia le entrega el Motor X a la carga?",
    "Predict: Motor X lifts a 0.800 kg load, twice as heavy. Its speed between the gates is:": "Predice: el Motor X levanta una carga de 0.800 kg, el doble de pesada. Su rapidez entre las fotocompuertas es:",
    "half as big": "la mitad",
    "a quarter as big": "la cuarta parte",
    "On the bench's graph of U_g against time, what does the slope of the straight part show?": "En la gráfica de U_g contra el tiempo de la mesa, ¿qué muestra la pendiente de la parte recta?",
    "The power Motor X delivers": "La potencia que entrega el Motor X",
    "The load's speed": "La rapidez de la carga",
    "The work Motor X does": "El trabajo que hace el Motor X",
    "The string's force": "La fuerza de la cuerda",
    "Find Motor X's power from a graph": "Encuentra la potencia del Motor X con una gráfica",
    "P = mgv, so v = (P ÷ g)(1 ÷ m). A graph of v against 1/m is a straight line with slope P ÷ g. Record at least three loads.":
      "P = mgv, así que v = (P ÷ g)(1 ÷ m). Una gráfica de v contra 1/m es una línea recta con pendiente P ÷ g. Registra al menos tres cargas.",
    "Loads recorded: {n}.": "Cargas registradas: {n}.",
    "Your best-fit line of v against 1/m has slope {s}. What is Motor X's power?": "Tu línea de mejor ajuste de v contra 1/m tiene pendiente {s}. ¿Cuál es la potencia del Motor X?",
    "Power is how fast energy is transferred: P = mgv for a steady lift. Next, draw energy bar charts for what you saw.":
      "La potencia es qué tan rápido se transfiere la energía: P = mgv en una elevación constante. Ahora dibuja gráficas de barras de energía de lo que viste.",

    // Part 4 page text
    "An energy bar chart shows each kind of energy at the start and at the end, with external work in the middle. The bars must balance: start + W_ext = end. What counts as external work depends on the system you choose.":
      "Una gráfica de barras de energía muestra cada tipo de energía al inicio y al final, con el trabajo externo en medio. Las barras deben equilibrarse: inicio + W_ext = final. Lo que cuenta como trabajo externo depende del sistema que elijas.",
    "Choose a chart": "Elige una gráfica",
    "Chart {id}": "Gráfica {id}",
    "Your run: from H = 40 cm over d = 30 cm, the block reached h = {h}.": "Tu ensayo: desde H = 40 cm sobre d = 30 cm, el bloque llegó a h = {h}.",
    "Set the bars on the bench with − and +, then check.": "Ajusta las barras de la mesa con − y +, y luego comprueba.",
    "Check chart {id}": "Comprobar la gráfica {id}",
    "Go on to chart {id}": "Sigue con la gráfica {id}",
    "Charts A and B show the same launch two ways: the spring's energy inside the system, or the spring's work from outside. Now explain the hill run.":
      "Las gráficas A y B muestran el mismo lanzamiento de dos maneras: la energía del resorte dentro del sistema, o el trabajo del resorte desde fuera. Ahora explica la bajada por la rampa.",

    // Shared step and results text
    "Your results": "Tus resultados",
    "Go on to {part}": "Sigue con {part}",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",

    // Part 5, claim, evidence and reasoning
    "The longer the sandpaper strip, the {result} the block climbs on the second ramp.": "Entre más larga es la tira de lija, {result} sube el bloque en la segunda rampa.",
    "lower": "menos alto",
    "higher": "más alto",
    "same height": "igual de alto",
    "From H = 40 cm the marker read {h0} with no sandpaper but {h30} over 30 cm of sandpaper, and on the graph of h against d, h {slope} as d grows.":
      "Desde H = 40 cm, el marcador leyó {h0} sin lija, pero {h30} con 30 cm de lija, y en la gráfica de h contra d, h {slope} al aumentar d.",
    "goes down": "disminuye",
    "goes up": "aumenta",
    "stays the same": "no cambia",
    "Kinetic friction on the sandpaper does {work} work on the block. It turns {what} into thermal energy, ΔE_th = f·d, so a longer strip leaves {left} for U_g at the top. The total energy is still conserved.":
      "La fricción cinética en la lija hace un trabajo {work} sobre el bloque. Convierte {what} en energía térmica, ΔE_tér = f·d, así que una tira más larga deja {left} para U_g en lo más alto. La energía total se sigue conservando.",
    "negative": "negativo",
    "positive": "positivo",
    "no": "nulo",
    "mechanical energy": "energía mecánica",
    "mass": "masa",
    "thermal energy back": "energía térmica de regreso",
    "less energy": "menos energía",
    "more energy": "más energía",
    "the same energy": "la misma energía",
    "Word bank: how high it climbs": "Banco de palabras: qué tan alto sube",
    "Word bank: the height over 30 cm": "Banco de palabras: la altura con 30 cm",
    "Word bank: how h changes on the graph": "Banco de palabras: cómo cambia h en la gráfica",
    "Word bank: the sign of friction's work": "Banco de palabras: el signo del trabajo de la fricción",
    "Word bank: what friction turns into thermal energy": "Banco de palabras: lo que la fricción convierte en energía térmica",
    "Word bank: what is left for U_g": "Banco de palabras: lo que queda para U_g",
    "Friction takes kinetic energy, part of the mechanical energy, and turns it into thermal energy.": "La fricción toma energía cinética, que es parte de la energía mecánica, y la convierte en energía térmica.",
    "ΔE_th = f·d grows with d, so the longer the strip, the less energy is left to climb.": "ΔE_tér = f·d crece con d, así que entre más larga es la tira, menos energía queda para subir.",
    "Choose how high the block climbs.": "Elige qué tan alto sube el bloque.",
    "Look at your hill trials: what happens to h as d grows?": "Mira tus pruebas en las rampas: ¿qué le pasa a h al aumentar d?",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Use the marker's reading from H = 40 cm over 30 cm of sandpaper.": "Usa la lectura del marcador desde H = 40 cm con 30 cm de lija.",
    "Look at the graph of h against d in part 2: does h go up or down as d grows?": "Mira la gráfica de h contra d de la parte 2: ¿h aumenta o disminuye al aumentar d?",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está respaldada.",
    "Some sentences need work. Read the notes, change a word and check again.": "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Why doesn't the block climb back to its starting height?": "¿Por qué el bloque no vuelve a subir hasta su altura de salida?",
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench.":
      "Arma una explicación. Toca una palabra en cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados de la mesa.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.": "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos abajo.",
    "Energy is never lost, only moved around. A spring's energy becomes kinetic energy, friction turns mechanical energy into thermal energy, and a motor's power is how fast it adds energy.":
      "La energía nunca se pierde, solo se mueve de un lugar a otro. La energía de un resorte se vuelve energía cinética, la fricción convierte energía mecánica en energía térmica, y la potencia de un motor es qué tan rápido agrega energía.",

    // Data panel
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Open this run": "Abrir este ensayo",
    "Launch {n}": "Lanzamiento {n}",
    "Spring constant from the slope (500 g cart)": "Constante del resorte con la pendiente (carrito de 500 g)",
    "Slide {n}": "Deslizamiento {n}",
    "Coefficient of kinetic friction from the slope": "Coeficiente de fricción cinética con la pendiente",
    "Lift {n}": "Elevación {n}",
    "Motor X's power from the slope": "Potencia del Motor X con la pendiente",
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",

    // Lab check labels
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
    "Spring constant": "Constante del resorte",
    "Set the cart to {cm} g and push the spring in {cx} cm, and launch the cart. What is the spring constant, k?":
      "Pon el carrito en {cm} g y comprime el resorte {cx} cm, y lanza el carrito. ¿Cuál es la constante del resorte, k?",
    "½kx² = ½mv², so the ½s cancel: k = mv² ÷ x². Do not keep a ½ on one side only.": "½kx² = ½mv², así que los ½ se cancelan: k = mv² ÷ x². No dejes un ½ de un solo lado.",
    "The spring's energy grows with x², not x: k = mv² ÷ x².": "La energía del resorte crece con x², no con x: k = mv² ÷ x².",
    "Change x to meters first: {cx} cm = {xm} m.": "Primero pasa x a metros: {cx} cm = {xm} m.",
    "The speed gate reads v = {v} m/s. ½kx² = ½mv², so k = mv² ÷ x² = ({mkg} kg)({v} m/s)² ÷ ({xm} m)² = {kRight}.":
      "El sensor de rapidez lee v = {v} m/s. ½kx² = ½mv², así que k = mv² ÷ x² = ({mkg} kg)({v} m/s)² ÷ ({xm} m)² = {kRight}.",
    // Lab check, question 2
    "Thermal energy": "Energía térmica",
    "Set the release height to {cH} cm and the sandpaper strip to {cd} cm, and let the 0.500 kg block go. How much thermal energy does the sandpaper make?":
      "Pon la altura de salida en {cH} cm y la tira de lija en {cd} cm, y suelta el bloque de 0.500 kg. ¿Cuánta energía térmica produce la lija?",
    "The marker reads h = {h} cm. The thermal energy is mg(H − h) = (0.500 kg)(9.8 m/s²)({drop} m) = {eRight}.": "El marcador lee h = {h} cm. La energía térmica es mg(H − h) = (0.500 kg)(9.8 m/s²)({drop} m) = {eRight}.",
    // Lab check, question 3
    "Coefficient of kinetic friction": "Coeficiente de fricción cinética",
    "Use the same slide. The friction force is μmg, so mgH − μmgd = mgh. What is the coefficient of kinetic friction, μ, of the sandpaper?":
      "Usa el mismo deslizamiento. La fuerza de fricción es μmg, así que mgH − μmgd = mgh. ¿Cuál es el coeficiente de fricción cinética, μ, de la lija?",
    "That is h ÷ d. Friction took the height the block lost, H − h: μ = (H − h) ÷ d.": "Eso es h ÷ d. La fricción quitó la altura que perdió el bloque, H − h: μ = (H − h) ÷ d.",
    "Divide the height lost by the length of the sandpaper, d, not by H: μ = (H − h) ÷ d.": "Divide la altura perdida entre el largo de la lija, d, no entre H: μ = (H − h) ÷ d.",
    "The mass cancels: μ = (H − h) ÷ d. Do not multiply by m.": "La masa se cancela: μ = (H − h) ÷ d. No multipliques por m.",
    "mgH − μmgd = mgh gives μ = (H − h) ÷ d = ({cH} cm − {h} cm) ÷ {cd} cm = {muRight}.": "mgH − μmgd = mgh da μ = (H − h) ÷ d = ({cH} cm − {h} cm) ÷ {cd} cm = {muRight}.",
    // Lab check, question 4
    "Motor X's power": "Potencia del Motor X",
    "Set the load to {cl} kg and turn on Motor X. What power does Motor X deliver to the load?": "Pon la carga en {cl} kg y enciende el Motor X. ¿Qué potencia le entrega el Motor X a la carga?",
    "Power is work ÷ time, not work × time: P = mgd ÷ t.": "La potencia es trabajo ÷ tiempo, no trabajo × tiempo: P = mgd ÷ t.",
    "The timer reads t = {t} s, so v = 0.800 m ÷ {t} s = {vl} m/s, and P = mgv = ({mlkg} kg)(9.8 m/s²)({vl} m/s) = {pRight}.":
      "El cronómetro lee t = {t} s, así que v = 0.800 m ÷ {t} s = {vl} m/s, y P = mgv = ({mlkg} kg)(9.8 m/s²)({vl} m/s) = {pRight}.",
    // Lab check, question 5
    "Work done by the spring": "Trabajo del resorte",
    "Use the same launch as question 1, and take the cart alone as the system. How much work does the spring do on the cart?":
      "Usa el mismo lanzamiento de la pregunta 1 y toma solo el carrito como sistema. ¿Cuánto trabajo hace el resorte sobre el carrito?",
    "With the cart alone as the system, the spring is outside it, so its push is external work. It is not zero.":
      "Con solo el carrito como sistema, el resorte está fuera, así que su empuje es trabajo externo. No es cero.",
    "The spring pushes the cart forward, the way it moves, so its work on the cart is positive.": "El resorte empuja el carrito hacia adelante, en el sentido en que se mueve, así que su trabajo sobre el carrito es positivo.",
    "The work equals the cart's change in kinetic energy, ½mv², not mv².": "El trabajo es igual al cambio en la energía cinética del carrito, ½mv², no mv².",
    "The cart starts at rest, so the spring's work is the cart's kinetic energy at the gate: W = ½mv² = ½({mkg} kg)({v} m/s)² = {wRight}.":
      "El carrito empieza en reposo, así que el trabajo del resorte es la energía cinética del carrito en el sensor: W = ½mv² = ½({mkg} kg)({v} m/s)² = {wRight}."
  };
  const copy = Object.freeze({title: "Work and Energy Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no speed, height or time is written here. Each wrong choice is a common mistake. setup is the part and
  // settings the question needs. The question ids and titles are also the completion code's stat keys and labels (WELC).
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
      {id: "spring", title: "Spring constant", setup: {part: 1, m: "cm", x: "cx"},
        question: "Set the cart to {cm} g and push the spring in {cx} cm, and launch the cart. What is the spring constant, k?",
        choices: [["right", "{kRight}", null], ["half", "{kHalf}", "half"], ["nosq", "{kNosq}", "nosq"], ["cm", "{kCm}", "cm"]],
        feedback: {
          half: "½kx² = ½mv², so the ½s cancel: k = mv² ÷ x². Do not keep a ½ on one side only.",
          nosq: "The spring's energy grows with x², not x: k = mv² ÷ x².",
          cm: "Change x to meters first: {cx} cm = {xm} m."
        },
        explanation: "The speed gate reads v = {v} m/s. ½kx² = ½mv², so k = mv² ÷ x² = ({mkg} kg)({v} m/s)² ÷ ({xm} m)² = {kRight}."},
      {id: "thermal", title: "Thermal energy", setup: {part: 2, H: "cH", d: "cd"},
        question: "Set the release height to {cH} cm and the sandpaper strip to {cd} cm, and let the 0.500 kg block go. How much thermal energy does the sandpaper make?",
        choices: [["right", "{eRight}", null], ["all", "{eAll}", "all"], ["final", "{eFinal}", "final"], ["cm", "{eCm}", "cm"]],
        feedback: {
          all: "That is all of the starting energy, mgH. The block still had mgh at its highest point; only the difference became thermal energy.",
          final: "That is the energy the block still had at its highest point, mgh. The thermal energy is what went missing: mg(H − h).",
          cm: "Change the heights to meters first: H − h is in centimeters."
        },
        explanation: "The marker reads h = {h} cm. The thermal energy is mg(H − h) = (0.500 kg)(9.8 m/s²)({drop} m) = {eRight}."},
      {id: "friction", title: "Coefficient of kinetic friction", setup: {part: 2, H: "cH", d: "cd"},
        question: "Use the same slide. The friction force is μmg, so mgH − μmgd = mgh. What is the coefficient of kinetic friction, μ, of the sandpaper?",
        choices: [["right", "{muRight}", null], ["h", "{muH}", "h"], ["height", "{muHeight}", "height"], ["m", "{muM}", "m"]],
        feedback: {
          h: "That is h ÷ d. Friction took the height the block lost, H − h: μ = (H − h) ÷ d.",
          height: "Divide the height lost by the length of the sandpaper, d, not by H: μ = (H − h) ÷ d.",
          m: "The mass cancels: μ = (H − h) ÷ d. Do not multiply by m."
        },
        explanation: "mgH − μmgd = mgh gives μ = (H − h) ÷ d = ({cH} cm − {h} cm) ÷ {cd} cm = {muRight}."},
      {id: "power", title: "Motor X's power", setup: {part: 3, load: "cl"},
        question: "Set the load to {cl} kg and turn on Motor X. What power does Motor X deliver to the load?",
        choices: [["right", "{pRight}", null], ["work", "{pWork}", "work"], ["nog", "{pNog}", "nog"], ["times", "{pTimes}", "times"]],
        feedback: {
          work: "That is the work between the gates, mgd. Power is work per second: divide by t, or use P = mgv.",
          nog: "The force is the load's weight, mg. Multiply by g = 9.8 m/s² too.",
          times: "Power is work ÷ time, not work × time: P = mgd ÷ t."
        },
        explanation: "The timer reads t = {t} s, so v = 0.800 m ÷ {t} s = {vl} m/s, and P = mgv = ({mlkg} kg)(9.8 m/s²)({vl} m/s) = {pRight}."},
      {id: "work", title: "Work done by the spring", setup: {part: 1, m: "cm", x: "cx"},
        question: "Use the same launch as question 1, and take the cart alone as the system. How much work does the spring do on the cart?",
        choices: [["right", "{wRight}", null], ["zero", "{wZero}", "zero"], ["neg", "{wNeg}", "neg"], ["twice", "{wTwice}", "twice"]],
        feedback: {
          zero: "With the cart alone as the system, the spring is outside it, so its push is external work. It is not zero.",
          neg: "The spring pushes the cart forward, the way it moves, so its work on the cart is positive.",
          twice: "The work equals the cart's change in kinetic energy, ½mv², not mv²."
        },
        explanation: "The cart starts at rest, so the spring's work is the cart's kinetic energy at the gate: W = ½mv² = ½({mkg} kg)({v} m/s)² = {wRight}."}
    ]
  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="work-energy-lab"]');
  if (root) root.addEventListener("zsa-we:request-data", event => event.detail.receive(api));
}());
