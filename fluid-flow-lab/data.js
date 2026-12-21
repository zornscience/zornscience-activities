(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lesson 8.4 Los fluidos y las leyes de
  // conservación: gasto (Q), ecuación de continuidad, ecuación de Bernoulli, teorema de Torricelli, fluido ideal,
  // tubería, sección angosta, rapidez, orificio, tanque, bomba, pendiente, línea de mejor ajuste, colorante, banco de
  // palabras, afirmación, evidencia y razonamiento, número de ensayo. New terms (tubo manométrico, fotocompuerta,
  // chorro, válvula de flotador, partículas trazadoras, sensor de rapidez, Tubería X) are in SPANISH_TERMS.md with their
  // sources. Numbers keep the decimal point; units stay as written (L/s, m/s, cm, m, Pa, kg/m³, m/s²).
  const es = {
    // Page, header and dialogs
    "Fluid Flow Lab": "Laboratorio de flujo de fluidos",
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
    "Pump water through a clear pipe that narrows in the middle, time a pulse of dye and read the standpipes. Then let water shoot out of a hole in a tank and graph its speed.":
      "Bombea agua por una tubería transparente que se angosta a la mitad, mide el tiempo de un pulso de colorante y lee los tubos manométricos. Luego deja que el agua salga en chorro por un orificio de un tanque y grafica su rapidez.",
    "Part 1: Time the dye through narrow sections of different sizes, then find the size of Pipe X from two gate times.":
      "Parte 1: Mide el tiempo del colorante en secciones angostas de distintos tamaños y luego encuentra el tamaño de la Tubería X con dos tiempos de las fotocompuertas.",
    "Part 2: Read the standpipes, find the pressure difference and compare it with Bernoulli's equation.":
      "Parte 2: Lee los tubos manométricos, encuentra la diferencia de presión y compárala con la ecuación de Bernoulli.",
    "Part 3: Record the exit speed at five or more depths, graph v² against h and find g from the slope.":
      "Parte 3: Registra la rapidez de salida a cinco profundidades o más, grafica v² contra h y encuentra g con la pendiente.",
    "Part 4: Build a claim, evidence and reasoning for why the pressure drops where the pipe narrows.":
      "Parte 4: Arma una afirmación, evidencia y razonamiento sobre por qué baja la presión donde la tubería se angosta.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same Pipe X.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir la misma Tubería X.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "The water is an ideal fluid: it has no friction and no swirls, its density is 1000 kg/m³ and g = 9.8 m/s², as on the lesson's equation sheet.":
      "El agua es un fluido ideal: no tiene fricción ni remolinos, su densidad es 1000 kg/m³ y g = 9.8 m/s², como en la hoja de ecuaciones de la lección.",
    "The pipe is drawn thicker than to scale so the narrow section is easy to see, and the water moves 5 times slower on the screen than in real life. The gate timers show real time.":
      "La tubería está dibujada más gruesa que a escala para que la sección angosta se vea bien, y el agua se mueve 5 veces más lento en la pantalla que en la vida real. Los cronómetros de las fotocompuertas muestran el tiempo real.",
    "The tank at the end of the pipe holds the standpipe over the wide pipe at 40.0 cm. In a real pipe, friction lowers the pressure a little along the pipe, so the water in each standpipe would stand a little lower.":
      "El tanque al final de la tubería mantiene el tubo manométrico de la tubería ancha en 40.0 cm. En una tubería real, la fricción baja un poco la presión a lo largo de la tubería, así que el agua en cada tubo manométrico quedaría un poco más abajo.",
    "The speed gate at the tank has a small reading error, at most 1%, so the points scatter a little around the line. In a real tank, the water leaves a little slower than √(2gh), because of friction at the hole.":
      "El sensor de rapidez del tanque tiene un pequeño error de lectura, de 1% como máximo, así que los puntos se dispersan un poco alrededor de la línea. En un tanque real, el agua sale un poco más lento que √(2gh), por la fricción en el orificio.",
    "Each run comes from a run number (a seed), so the same run number always gives the same Pipe X and the same speed gate readings.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da la misma Tubería X y las mismas lecturas del sensor de rapidez.",
    "All activities": "Todas las actividades",

    // Run bar and progress track
    "Run number {n}": "Número de ensayo {n}",
    "Every run has its own Pipe X and its own speed gate readings.": "Cada ensayo tiene su propia Tubería X y sus propias lecturas del sensor de rapidez.",
    "A new run gives a new Pipe X and clears your trials and answers. Start a new run?":
      "Un ensayo nuevo da una Tubería X nueva y borra tus pruebas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. Pipe X is new, and your trials and answers are cleared.": "Ensayo nuevo. La Tubería X es nueva, y se borraron tus pruebas y respuestas.",
    "Flow and pipe size": "Flujo y tamaño de la tubería",
    "Speed and pressure": "Rapidez y presión",
    "Water leaving a tank": "Agua que sale de un tanque",
    "Explain it": "Explícalo",
    "(done)": "(terminada)",
    "Part {n} of 4": "Parte {n} de 4",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Go on to {part}": "Sigue con {part}",

    // The pipe bench
    "Pipe bench": "Mesa de la tubería",
    "Pipe X": "Tubería X",
    "{d} cm": "{d} cm",
    "A pump pushes water at {q} through a clear pipe 4.0 cm across. Its narrow section is {section}.":
      "Una bomba empuja agua a {q} por una tubería transparente de 4.0 cm de diámetro. Su sección angosta es {section}.",
    "Pipe X, of unknown size": "la Tubería X, de tamaño desconocido",
    "{d} cm across": "de {d} cm de diámetro",
    "Tracer specks move faster in the narrow section.": "Las partículas trazadoras se mueven más rápido en la sección angosta.",
    "The standpipe over the wide pipe holds water {h1} cm high, and the one over the narrow section holds water {h2} cm high.":
      "El tubo manométrico sobre la tubería ancha tiene agua hasta {h1} cm de altura, y el de la sección angosta, hasta {h2} cm.",
    "The dye took {t1} s to pass the wide pipe's gates and {t2} s to pass the narrow section's gates.":
      "El colorante tardó {t1} s en pasar las fotocompuertas de la tubería ancha y {t2} s en pasar las de la sección angosta.",
    "Tank": "Tanque",
    "Pipe X: ? cm": "Tubería X: ? cm",
    "Narrow section: {d} cm": "Sección angosta: {d} cm",
    "Wide pipe: 4.0 cm": "Tubería ancha: 4.0 cm",
    "Pump": "Bomba",
    "Flow rate, Q": "Gasto, Q",
    "Slow motion (5×)": "Cámara lenta (5×)",
    "Dye released. Watch the light gates time it.": "Colorante liberado. Observa cómo las fotocompuertas miden su tiempo.",
    "The dye passed both pairs of gates: t₁ = {t1} s in the wide pipe, t₂ = {t2} s in the narrow section.":
      "El colorante pasó los dos pares de fotocompuertas: t₁ = {t1} s en la tubería ancha, t₂ = {t2} s en la sección angosta.",
    "Flow rate: {q}. Narrow section: {section}.": "Gasto: {q}. Sección angosta: {section}.",
    "Gate times: t₁ = {t1} s (wide pipe), t₂ = {t2} s (narrow section).": "Tiempos de las fotocompuertas: t₁ = {t1} s (tubería ancha), t₂ = {t2} s (sección angosta).",
    "Speeds: work them out from the gate times, v = 0.200 m ÷ t.": "Rapideces: calcúlalas con los tiempos de las fotocompuertas, v = 0.200 m ÷ t.",
    "Speeds, v = 0.200 m ÷ t: v₁ = {v1}, v₂ = {v2}.": "Rapideces, v = 0.200 m ÷ t: v₁ = {v1}, v₂ = {v2}.",
    "Gate times: release the dye to time it.": "Tiempos de las fotocompuertas: libera el colorante para medirlo.",
    "Standpipes: h₁ = {h1} cm over the wide pipe, h₂ = {h2} cm over the narrow section.":
      "Tubos manométricos: h₁ = {h1} cm sobre la tubería ancha, h₂ = {h2} cm sobre la sección angosta.",
    "Flow rate, Q (L/s)": "Gasto, Q (L/s)",
    "Flow rate {q}": "Gasto {q}",
    "Narrow section": "Sección angosta",
    "Narrow section {d} cm across": "Sección angosta de {d} cm de diámetro",
    "Dye on its way": "El colorante va en camino",
    "Release dye": "Liberar colorante",
    "Pipe trials": "Pruebas en la tubería",
    "Trial": "Prueba",
    "Q (L/s)": "Q (L/s)",
    "No trials yet.": "Todavía no hay pruebas.",
    "Release the dye first, so the gates can time it.": "Primero libera el colorante, para que las fotocompuertas midan su tiempo.",
    "That trial is already in the table (trial {n}).": "Esa prueba ya está en la tabla (prueba {n}).",
    "The table is full. Start a new run to clear it.": "La tabla está llena. Empieza un ensayo nuevo para borrarla.",
    "Trial {n} recorded.": "Prueba {n} registrada.",

    // The tank bench
    "Tank bench": "Mesa del tanque",
    "An open tank has a small hole in its side, 0.50 m above the floor. The water is {h} cm deep above the hole.":
      "Un tanque abierto tiene un orificio pequeño en un costado, a 0.50 m del piso. El agua tiene {h} cm de profundidad sobre el orificio.",
    "Water shoots out of the hole at {v} and lands {x} m from the tank.": "El agua sale en chorro por el orificio a {v} y cae a {x} m del tanque.",
    "The hole is closed.": "El orificio está cerrado.",
    "Float valve keeps the depth steady": "La válvula de flotador mantiene la profundidad fija",
    "Speed gate": "Sensor de rapidez",
    "Depth of water above the hole: h = {h} cm = {m} m.": "Profundidad del agua sobre el orificio: h = {h} cm = {m} m.",
    "Speed gate: v = {v}. The jet lands {x} m from the tank.": "Sensor de rapidez: v = {v}. El chorro cae a {x} m del tanque.",
    "Depth above the hole, h (cm)": "Profundidad sobre el orificio, h (cm)",
    "Depth {h} cm": "Profundidad {h} cm",
    "Close the hole": "Cerrar el orificio",
    "Open the hole": "Abrir el orificio",
    "Tank trials": "Pruebas en el tanque",
    "Lands at (m)": "Cae a (m)",
    "Open the hole first, so the speed gate can read the jet.": "Primero abre el orificio, para que el sensor de rapidez lea el chorro.",
    "That depth is already in the table.": "Esa profundidad ya está en la tabla.",
    "Depth {h} cm recorded: v = {v}.": "Profundidad de {h} cm registrada: v = {v}.",
    "Graph: v against h": "Gráfica: v contra h",
    "Graph: v² against h": "Gráfica: v² contra h",
    "Choose the graph": "Elige la gráfica",
    "v against h": "v contra h",
    "v² against h": "v² contra h",
    "No points yet. Record depths on the tank to plot them.": "Todavía no hay puntos. Registra profundidades en el tanque para graficarlas.",
    "{n} points of v against h. They rise steeply at first, then less steeply: a curve.":
      "{n} puntos de v contra h. Suben mucho al principio y luego menos: una curva.",
    "{n} points of v² against h on a straight line through the origin. Best-fit line: {fit}.":
      "{n} puntos de v² contra h sobre una recta que pasa por el origen. Línea de mejor ajuste: {fit}.",
    "{n} points of v² against h.": "{n} puntos de v² contra h.",
    "Depth above the hole, h (m)": "Profundidad sobre el orificio, h (m)",
    "Exit speed, v (m/s)": "Rapidez de salida, v (m/s)",
    "v² (m²/s²)": "v² (m²/s²)",
    "Your results": "Tus resultados",

    // Part 1
    "Right. Halving the diameter cuts the area to one fourth (A = πd² ÷ 4), so the water must move 4 times faster to carry the same flow: A₁v₁ = A₂v₂.":
      "Correcto. Reducir el diámetro a la mitad deja el área en una cuarta parte (A = πd² ÷ 4), así que el agua debe moverse 4 veces más rápido para llevar el mismo flujo: A₁v₁ = A₂v₂.",
    "The area depends on the diameter squared. Half the diameter gives one fourth of the area, not one half.":
      "El área depende del diámetro al cuadrado. La mitad del diámetro da una cuarta parte del área, no la mitad.",
    "Look at the gate times: the dye crossed the narrow section faster, not slower. The same volume squeezes through a smaller area each second.":
      "Mira los tiempos de las fotocompuertas: el colorante cruzó la sección angosta más rápido, no más lento. El mismo volumen pasa cada segundo por un área más pequeña.",
    "Compare t₂ for the two sections at the same flow rate. A smaller time over the same 20.0 cm means a larger speed.":
      "Compara t₂ en las dos secciones con el mismo gasto. Un tiempo menor en los mismos 20.0 cm significa una rapidez mayor.",
    "Right. Q = Av, and the areas do not change, so doubling Q doubles the speed in every part of the pipe.":
      "Correcto. Q = Av, y las áreas no cambian, así que duplicar Q duplica la rapidez en todas las partes de la tubería.",
    "Continuity holds everywhere: A₁v₁ = Q too. With twice the flow, the wide pipe's speed doubles as well.":
      "La continuidad se cumple en todas partes: también A₁v₁ = Q. Con el doble de flujo, la rapidez en la tubería ancha también se duplica.",
    "Q = Av is a direct proportion. Twice the flow through the same area means twice the speed, not 4 times.":
      "Q = Av es una proporción directa. El doble de flujo por la misma área significa el doble de rapidez, no 4 veces.",
    "The pipe is the same, but twice the volume passes each second. Compare two trials with the same section.":
      "La tubería es la misma, pero cada segundo pasa el doble de volumen. Compara dos pruebas con la misma sección.",
    "Right. v = distance ÷ time = 0.200 m ÷ {t} s = {value}.": "Correcto. v = distancia ÷ tiempo = 0.200 m ÷ {t} s = {value}.",
    "That is time ÷ distance. Speed is distance ÷ time: v = 0.200 m ÷ t.": "Eso es tiempo ÷ distancia. La rapidez es distancia ÷ tiempo: v = 0.200 m ÷ t.",
    "That used 20.0 cm, not 0.200 m. Change the gate distance to meters first.":
      "Ahí usaste 20.0 cm, no 0.200 m. Primero convierte la distancia entre las fotocompuertas a metros.",
    "That is 1 ÷ t. Divide the gate distance, 0.200 m, by the time.": "Eso es 1 ÷ t. Divide la distancia entre las fotocompuertas, 0.200 m, entre el tiempo.",
    "Right. A₂ = A₁(v₁ ÷ v₂), and A depends on d², so d₂ = d₁√(v₁ ÷ v₂) = 4.0 cm × √({v1} ÷ {v2}) = {value}.":
      "Correcto. A₂ = A₁(v₁ ÷ v₂), y A depende de d², así que d₂ = d₁√(v₁ ÷ v₂) = 4.0 cm × √({v1} ÷ {v2}) = {value}.",
    "v₁ ÷ v₂ gives the ratio of the areas, A₂ ÷ A₁. The area goes with d², so take the square root to get the diameter.":
      "v₁ ÷ v₂ da la razón de las áreas, A₂ ÷ A₁. El área va con d², así que saca la raíz cuadrada para obtener el diámetro.",
    "The narrow section is narrower, so its diameter must be smaller than 4.0 cm. Use v₁ ÷ v₂, the smaller speed on top.":
      "La sección angosta es más estrecha, así que su diámetro debe ser menor que 4.0 cm. Usa v₁ ÷ v₂, con la rapidez menor arriba.",
    "The area goes with d², so d₂ ÷ d₁ = √(v₁ ÷ v₂). Take the square root, do not square.":
      "El área va con d², así que d₂ ÷ d₁ = √(v₁ ÷ v₂). Saca la raíz cuadrada, no eleves al cuadrado.",
    "Water flows through a clear pipe 4.0 cm across. In the middle, the pipe narrows. Release a pulse of dye: two pairs of light gates, 20.0 cm apart, time it in the wide pipe (t₁) and in the narrow section (t₂).":
      "El agua fluye por una tubería transparente de 4.0 cm de diámetro. A la mitad, la tubería se angosta. Libera un pulso de colorante: dos pares de fotocompuertas, separadas 20.0 cm, miden su tiempo en la tubería ancha (t₁) y en la sección angosta (t₂).",
    "Record at least three trials, with two different narrow sections at the same flow rate, then answer the questions.":
      "Registra al menos tres pruebas, con dos secciones angostas distintas y el mismo gasto, y luego contesta las preguntas.",
    "0.40 L/s, 4.0 cm section": "0.40 L/s, sección de 4.0 cm",
    "0.40 L/s, 2.0 cm section": "0.40 L/s, sección de 2.0 cm",
    "0.20 L/s, 2.0 cm section": "0.20 L/s, sección de 2.0 cm",
    "Record this trial": "Registrar esta prueba",
    "Trials recorded: {n}.": "Pruebas registradas: {n}.",
    "At the same flow rate, the narrow section went from 4.0 cm to 2.0 cm across. How did the water's speed there change?":
      "Con el mismo gasto, la sección angosta pasó de 4.0 cm a 2.0 cm de diámetro. ¿Cómo cambió ahí la rapidez del agua?",
    "It became 4 times faster.": "Se volvió 4 veces más rápida.",
    "It became 2 times faster.": "Se volvió 2 veces más rápida.",
    "It became half as fast.": "Se volvió la mitad de rápida.",
    "It did not change.": "No cambió.",
    "Keep the same pipe and double the flow rate. What happens to the speeds?": "Deja la misma tubería y duplica el gasto. ¿Qué pasa con las rapideces?",
    "Both speeds double.": "Las dos rapideces se duplican.",
    "Only the speed in the narrow section doubles.": "Solo se duplica la rapidez en la sección angosta.",
    "Both speeds become 4 times bigger.": "Las dos rapideces se vuelven 4 veces mayores.",
    "The speeds stay the same, because the pipe is the same.": "Las rapideces se quedan igual, porque la tubería es la misma.",
    "Find the size of Pipe X": "Encuentra el tamaño de la Tubería X",
    "Pipe X has a narrow section of unknown size. Choose Pipe X, release the dye and use the gate times to find how wide its narrow section is.":
      "La Tubería X tiene una sección angosta de tamaño desconocido. Elige la Tubería X, libera el colorante y usa los tiempos de las fotocompuertas para encontrar qué tan ancha es su sección angosta.",
    "Choose Pipe X": "Elegir la Tubería X",
    "Release the dye through Pipe X to get its gate times.": "Libera el colorante por la Tubería X para obtener sus tiempos.",
    "gates 0.200 m apart": "fotocompuertas separadas 0.200 m",
    "Step 1. What is the speed of the water in the wide pipe, v₁?": "Paso 1. ¿Cuál es la rapidez del agua en la tubería ancha, v₁?",
    "Step 2. What is the speed in the narrow section of Pipe X, v₂?": "Paso 2. ¿Cuál es la rapidez en la sección angosta de la Tubería X, v₂?",
    "Step 3. Use A₁v₁ = A₂v₂ with A = πd² ÷ 4. How wide is the narrow section of Pipe X?":
      "Paso 3. Usa A₁v₁ = A₂v₂ con A = πd² ÷ 4. ¿Qué tan ancha es la sección angosta de la Tubería X?",
    "Step 3 opens when steps 1 and 2 are right.": "El paso 3 se abre cuando los pasos 1 y 2 estén bien.",
    "Where the pipe narrows, the water speeds up: A₁v₁ = A₂v₂. Next, find out what happens to the pressure there.":
      "Donde la tubería se angosta, el agua se acelera: A₁v₁ = A₂v₂. Ahora descubre qué pasa ahí con la presión.",

    // Part 2
    "Right. Where the water moves faster, its pressure is lower, so the water in that standpipe stands lower.":
      "Correcto. Donde el agua se mueve más rápido, su presión es menor, así que el agua en ese tubo manométrico queda más abajo.",
    "Look at the standpipes: the one over the narrow section is lower. Squeezing the flow makes the water faster, and faster water has lower pressure.":
      "Mira los tubos manométricos: el de la sección angosta está más bajo. Estrechar el flujo hace que el agua vaya más rápido, y el agua más rápida tiene menor presión.",
    "The two standpipes stand at different heights, so the pressures are different.": "Los dos tubos manométricos tienen el agua a distinta altura, así que las presiones son distintas.",
    "The narrow section is lower, but not because of room. A standpipe's height shows the pressure: the pressure there is lower.":
      "La sección angosta está más baja, pero no por falta de espacio. La altura en un tubo manométrico muestra la presión: ahí la presión es menor.",
    "Right. Δh = {h1} − {h2} = {dh} = {dhm} m, and P₁ − P₂ = ρgΔh = (1000 kg/m³)(9.8 m/s²)({dhm} m) = {value}.":
      "Correcto. Δh = {h1} − {h2} = {dh} = {dhm} m, y P₁ − P₂ = ρgΔh = (1000 kg/m³)(9.8 m/s²)({dhm} m) = {value}.",
    "Δh must be in meters: {dh} = {dhm} m.": "Δh debe estar en metros: {dh} = {dhm} m.",
    "Pressure from a column of fluid is ρgh. Multiply by g = 9.8 m/s² too.": "La presión de una columna de fluido es ρgh. Multiplica también por g = 9.8 m/s².",
    "That is ρgh₂, the pressure in the narrow section above the air's. The difference uses Δh = h₁ − h₂.":
      "Eso es ρgh₂, la presión en la sección angosta por encima de la del aire. La diferencia usa Δh = h₁ − h₂.",
    "Right. ½ρ(v₂² − v₁²) = ½(1000)({m2}² − {m1}²) = {value}. It matches ρgΔh = {dp} within the rounding: the energy per volume is conserved.":
      "Correcto. ½ρ(v₂² − v₁²) = ½(1000)({m2}² − {m1}²) = {value}. Coincide con ρgΔh = {dp} dentro del redondeo: la energía por volumen se conserva.",
    "Square each speed first, then subtract: v₂² − v₁², not (v₂ − v₁)².": "Primero eleva cada rapidez al cuadrado y luego resta: v₂² − v₁², no (v₂ − v₁)².",
    "Kinetic energy per volume is ½ρv². Keep the ½.": "La energía cinética por volumen es ½ρv². No olvides el ½.",
    "The water already had kinetic energy in the wide pipe. Subtract ½ρv₁².": "El agua ya tenía energía cinética en la tubería ancha. Resta ½ρv₁².",
    "Right. Both speeds double, so v₂² − v₁² becomes 4 times bigger, and Δh = (v₂² − v₁²) ÷ 2g does too. Test it: compare 0.30 and 0.60 L/s with the 2.0 cm section.":
      "Correcto. Las dos rapideces se duplican, así que v₂² − v₁² se vuelve 4 veces mayor, y Δh = (v₂² − v₁²) ÷ 2g también. Pruébalo: compara 0.30 y 0.60 L/s con la sección de 2.0 cm.",
    "Δh depends on the speeds squared. Twice the speeds gives 4 times the difference of their squares.":
      "Δh depende de las rapideces al cuadrado. El doble de las rapideces da 4 veces la diferencia de sus cuadrados.",
    "The speeds change with the flow rate, so the pressure difference changes too. Try 0.30 and 0.60 L/s.":
      "Las rapideces cambian con el gasto, así que la diferencia de presión también cambia. Prueba 0.30 y 0.60 L/s.",
    "A faster flow makes a bigger pressure drop, not a smaller one. Try 0.30 and 0.60 L/s.":
      "Un flujo más rápido produce una caída de presión mayor, no menor. Prueba 0.30 y 0.60 L/s.",
    "Each standpipe is open at the top. The water in it rises until its weight balances the pressure in the pipe below, so its height shows the pressure: P = ρgh above the air's pressure.":
      "Cada tubo manométrico está abierto arriba. El agua sube en él hasta que su peso equilibra la presión de la tubería de abajo, así que su altura muestra la presión: P = ρgh por encima de la presión del aire.",
    "Set 0.50 L/s and the 2.0 cm section": "Poner 0.50 L/s y la sección de 2.0 cm",
    "Which standpipe is lower, and what does that tell you?": "¿Qué tubo manométrico está más bajo, y qué te dice eso?",
    "The one over the narrow section: the pressure is lower where the water moves faster.": "El de la sección angosta: la presión es menor donde el agua se mueve más rápido.",
    "The one over the wide pipe: the narrow section squeezes the water to a higher pressure.": "El de la tubería ancha: la sección angosta aprieta el agua a una presión mayor.",
    "Neither: the pressure is the same everywhere in a pipe.": "Ninguno: la presión es la misma en toda la tubería.",
    "The one over the narrow section, because less water fits there.": "El de la sección angosta, porque ahí cabe menos agua.",
    "At 0.50 L/s with the 2.0 cm section, what is P₁ − P₂ = ρgΔh?": "Con 0.50 L/s y la sección de 2.0 cm, ¿cuánto vale P₁ − P₂ = ρgΔh?",
    "The dye gave v₁ = {m1} and v₂ = {m2}. What does Bernoulli's equation give for P₁ − P₂ = ½ρ(v₂² − v₁²)?":
      "El colorante dio v₁ = {m1} y v₂ = {m2}. ¿Qué da la ecuación de Bernoulli para P₁ − P₂ = ½ρ(v₂² − v₁²)?",
    "Predict: with the same pipe, you double the flow rate. The difference in standpipe heights, Δh, becomes:":
      "Predice: con la misma tubería, duplicas el gasto. La diferencia de alturas en los tubos manométricos, Δh, se vuelve:",
    "4 times as big": "4 veces mayor",
    "2 times as big": "2 veces mayor",
    "the same": "igual",
    "half as big": "la mitad",
    "Faster water has lower pressure: P + ½ρv² stays the same along a level pipe. Next, add height: water leaving a tank.":
      "El agua más rápida tiene menor presión: P + ½ρv² se mantiene igual a lo largo de una tubería horizontal. Ahora agrega altura: agua que sale de un tanque.",

    // Part 3
    "Right. Torricelli: v = √(2gh), so v² = 2gh. A graph of v² against h is a straight line through the origin with slope 2g.":
      "Correcto. Torricelli: v = √(2gh), así que v² = 2gh. Una gráfica de v² contra h es una recta que pasa por el origen con pendiente 2g.",
    "Look at the graph of v against h: it bends over. Doubling h does not double v.": "Mira la gráfica de v contra h: se curva. Duplicar h no duplica v.",
    "Switch between the two graphs. Only one of them is straight.": "Cambia entre las dos gráficas. Solo una de ellas es recta.",
    "The points of v² against h lie very close to one line. The small scatter is reading error.":
      "Los puntos de v² contra h quedan muy cerca de una recta. La pequeña dispersión es error de lectura.",
    "Right. v² = 2gh, so the slope is 2g and g = slope ÷ 2 = {slope} ÷ 2 = {value}. That is {err}% from 9.8 m/s².":
      "Correcto. v² = 2gh, así que la pendiente es 2g y g = pendiente ÷ 2 = {slope} ÷ 2 = {value}. Está a {err}% de 9.8 m/s².",
    "The slope of v² against h is 2g, not g. Divide it by 2.": "La pendiente de v² contra h es 2g, no g. Divídela entre 2.",
    "v² = 2gh is already a straight line in h. The slope is 2g: divide by 2, do not take the square root.":
      "v² = 2gh ya es una recta en h. La pendiente es 2g: divide entre 2, no saques la raíz cuadrada.",
    "The slope is 2g, so g is half of the slope, not twice it.": "La pendiente es 2g, así que g es la mitad de la pendiente, no el doble.",
    "Right. v = √(2gh), so 4 times the depth gives √4 = 2 times the speed. Check it: compare 20 cm and 80 cm.":
      "Correcto. v = √(2gh), así que 4 veces la profundidad da √4 = 2 veces la rapidez. Compruébalo: compara 20 cm y 80 cm.",
    "v depends on the square root of h. Compare the speeds at 20 cm and at 80 cm.": "v depende de la raíz cuadrada de h. Compara las rapideces a 20 cm y a 80 cm.",
    "That squares the factor. v = √(2gh), so take the square root of 4.": "Eso eleva el factor al cuadrado. v = √(2gh), así que saca la raíz cuadrada de 4.",
    "A deeper tank pushes the water out faster. Compare 20 cm and 80 cm.": "Un tanque más profundo empuja el agua hacia afuera más rápido. Compara 20 cm y 80 cm.",
    "Right. Pressure ρgh pushes the fluid out, but each kilogram also has less to push: ρ cancels, and v = √(2gh) for any liquid, like a falling object.":
      "Correcto. La presión ρgh empuja el fluido hacia afuera, pero también hay menos masa que empujar: ρ se cancela, y v = √(2gh) para cualquier líquido, como un objeto que cae.",
    "A lighter liquid also has less pressure pushing it out (P = ρgh). The two effects cancel.":
      "Un líquido menos denso también tiene menos presión que lo empuja hacia afuera (P = ρgh). Los dos efectos se cancelan.",
    "Less weight pushes, but there is also less mass to speed up. Density cancels out of v = √(2gh).":
      "Empuja menos peso, pero también hay menos masa que acelerar. La densidad se cancela en v = √(2gh).",
    "For a small hole in a big tank, the speed does not depend on the hole's size: v = √(2gh).":
      "Para un orificio pequeño en un tanque grande, la rapidez no depende del tamaño del orificio: v = √(2gh).",
    "An open tank has a small hole in its side, 0.50 m above the floor. A float valve keeps the water at the depth you choose. A speed gate reads how fast the water leaves the hole.":
      "Un tanque abierto tiene un orificio pequeño en un costado, a 0.50 m del piso. Una válvula de flotador mantiene el agua a la profundidad que elijas. Un sensor de rapidez lee qué tan rápido sale el agua por el orificio.",
    "Record at least five depths, then compare the two graphs.": "Registra al menos cinco profundidades y luego compara las dos gráficas.",
    "Record this depth": "Registrar esta profundidad",
    "Depths recorded: {n}.": "Profundidades registradas: {n}.",
    "Which graph is a straight line through the origin?": "¿Qué gráfica es una recta que pasa por el origen?",
    "Both": "Las dos",
    "Neither": "Ninguna",
    "Your best-fit line of v² against h has slope {slope} m/s². What value of g does it give?":
      "Tu línea de mejor ajuste de v² contra h tiene pendiente {slope} m/s². ¿Qué valor de g da?",
    "Make the water 4 times deeper above the hole. The exit speed becomes:": "Haz que el agua sea 4 veces más profunda sobre el orificio. La rapidez de salida se vuelve:",
    "2 times as fast": "2 veces mayor",
    "4 times as fast": "4 veces mayor",
    "16 times as fast": "16 veces mayor",
    "Fill the tank with vegetable oil, which is less dense than water, to the same depth. How fast does the oil leave the hole?":
      "Llena el tanque con aceite vegetal, que es menos denso que el agua, a la misma profundidad. ¿Qué tan rápido sale el aceite por el orificio?",
    "At the same speed as water.": "Con la misma rapidez que el agua.",
    "Faster, because oil is lighter.": "Más rápido, porque el aceite es más ligero.",
    "Slower, because less weight pushes it out.": "Más lento, porque lo empuja menos peso.",
    "It depends on the size of the hole.": "Depende del tamaño del orificio.",
    "Water falling from the surface to the hole turns ρgh into ½ρv², so v = √(2gh). Now explain the standpipes.":
      "El agua que baja de la superficie al orificio convierte ρgh en ½ρv², así que v = √(2gh). Ahora explica los tubos manométricos.",

    // Part 4: claim, evidence and reasoning
    "The water pressure in the narrow section is {result}.": "La presión del agua en la sección angosta es {result}.",
    "lower than in the wide pipe": "menor que en la tubería ancha",
    "higher than in the wide pipe": "mayor que en la tubería ancha",
    "the same as in the wide pipe": "igual que en la tubería ancha",
    "At 0.50 L/s, the dye moved at {v1} in the wide pipe and {v2} in the 2.0 cm section, and the standpipe over the narrow section stood {dh} lower.":
      "Con 0.50 L/s, el colorante se movió a {v1} en la tubería ancha y a {v2} en la sección de 2.0 cm, y el agua del tubo manométrico de la sección angosta quedó {dh} más abajo.",
    "By continuity, A₁v₁ = A₂v₂, so a smaller area means {speed}. To speed up, the water must be pushed forward by {push}. By Bernoulli's equation, at the same height, more kinetic energy per volume means {less}.":
      "Por continuidad, A₁v₁ = A₂v₂, así que un área menor significa {speed}. Para acelerar, el agua debe ser empujada hacia adelante por {push}. Por la ecuación de Bernoulli, a la misma altura, más energía cinética por volumen significa {less}.",
    "a larger speed": "una rapidez mayor",
    "a smaller speed": "una rapidez menor",
    "the same speed": "la misma rapidez",
    "higher pressure behind it": "una presión mayor detrás de ella",
    "lower pressure behind it": "una presión menor detrás de ella",
    "gravity": "la gravedad",
    "less pressure": "menos presión",
    "more pressure": "más presión",
    "the same pressure": "la misma presión",
    "Word bank: the pressure in the narrow section": "Banco de palabras: la presión en la sección angosta",
    "Word bank: speed in the narrow section": "Banco de palabras: rapidez en la sección angosta",
    "Word bank: how much lower": "Banco de palabras: cuánto más abajo",
    "Word bank: what a smaller area means": "Banco de palabras: qué significa un área menor",
    "Word bank: what pushes the water forward": "Banco de palabras: qué empuja el agua hacia adelante",
    "Word bank: what more kinetic energy means": "Banco de palabras: qué significa más energía cinética",
    "A₁v₁ = A₂v₂: the same volume each second through a smaller area needs a larger speed.":
      "A₁v₁ = A₂v₂: el mismo volumen cada segundo por un área menor necesita una rapidez mayor.",
    "Water speeds up only if the force from behind is bigger than the force in front: the pressure behind it must be higher.":
      "El agua se acelera solo si la fuerza de atrás es mayor que la fuerza de adelante: la presión detrás de ella debe ser mayor.",
    "P + ½ρv² stays the same along a level pipe. If ½ρv² goes up, P goes down.": "P + ½ρv² se mantiene igual a lo largo de una tubería horizontal. Si ½ρv² sube, P baja.",
    "Choose what the pressure does.": "Elige qué hace la presión.",
    "Look at the standpipes in part 2: which one stands lower?": "Mira los tubos manométricos en la parte 2: ¿cuál está más bajo?",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Use the speed in the narrow section from the dye at 0.50 L/s with the 2.0 cm section.":
      "Usa la rapidez en la sección angosta que dio el colorante con 0.50 L/s y la sección de 2.0 cm.",
    "Use Δh = h₁ − h₂ from the standpipes at 0.50 L/s with the 2.0 cm section.":
      "Usa Δh = h₁ − h₂ de los tubos manométricos con 0.50 L/s y la sección de 2.0 cm.",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "Why does the water stand lower in the standpipe over the narrow section?": "¿Por qué el agua queda más abajo en el tubo manométrico de la sección angosta?",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está bien fundamentada.",
    "Some sentences need work. Read the notes, change a word and check again.": "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench.":
      "Arma una explicación. Toca una palabra en cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados de la mesa.",
    "A moving fluid keeps its mass and its energy. Continuity says it speeds up where the pipe narrows, and Bernoulli's equation says its pressure drops there. The same energy idea gives v = √(2gh) for water leaving a tank.":
      "Un fluido en movimiento conserva su masa y su energía. La continuidad dice que se acelera donde la tubería se angosta, y la ecuación de Bernoulli dice que ahí baja su presión. La misma idea de energía da v = √(2gh) para el agua que sale de un tanque.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.":
      "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos abajo.",

    // Copy my data
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Pipe trial {n}": "Prueba en la tubería {n}",
    "{q}, {section}: t₁ = {t1} s, t₂ = {t2} s, h₁ = {h1} cm, h₂ = {h2} cm": "{q}, {section}: t₁ = {t1} s, t₂ = {t2} s, h₁ = {h1} cm, h₂ = {h2} cm",
    "Pipe X: narrow section": "Tubería X: sección angosta",
    "P₁ − P₂ from the standpipes (0.50 L/s, 2.0 cm)": "P₁ − P₂ con los tubos manométricos (0.50 L/s, 2.0 cm)",
    "P₁ − P₂ from Bernoulli's equation": "P₁ − P₂ con la ecuación de Bernoulli",
    "Tank depth {h} cm": "Profundidad en el tanque {h} cm",
    "lands at {x} m": "cae a {x} m",
    "Best-fit line, v² against h": "Línea de mejor ajuste, v² contra h",
    "g from the slope": "g con la pendiente",
    "Open this run": "Abrir este ensayo",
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
    "Speed in the narrow section": "Rapidez en la sección angosta",
    "Set {cq} L/s and the 3.0 cm section. The dye gives v₁ = {nV1} in the wide pipe. Use continuity: what is the speed in the narrow section?":
      "Pon {cq} L/s y la sección de 3.0 cm. El colorante da v₁ = {nV1} en la tubería ancha. Usa la continuidad: ¿cuál es la rapidez en la sección angosta?",
    "The area goes with d², so square the ratio of the diameters: (4.0 ÷ 3.0)².": "El área va con d², así que eleva al cuadrado la razón de los diámetros: (4.0 ÷ 3.0)².",
    "The same flow through a smaller area must move faster.": "El mismo flujo por un área menor debe moverse más rápido.",
    "That is upside down. The narrow section has the smaller area, so its speed is the larger one.":
      "Eso está al revés. La sección angosta tiene el área menor, así que su rapidez es la mayor.",
    "A₁v₁ = A₂v₂ and A goes with d², so v₂ = v₁(d₁ ÷ d₂)² = {nV1} × (4.0 ÷ 3.0)² = {nRight}. The dye in the narrow section gives {nMeasured}.":
      "A₁v₁ = A₂v₂ y A va con d², así que v₂ = v₁(d₁ ÷ d₂)² = {nV1} × (4.0 ÷ 3.0)² = {nRight}. El colorante en la sección angosta da {nMeasured}.",
    // Lab check, question 2
    "Size of Pipe X": "Tamaño de la Tubería X",
    "At {xq} L/s, release the dye through Pipe X. How wide is its narrow section?": "Con {xq} L/s, libera el colorante por la Tubería X. ¿Qué tan ancha es su sección angosta?",
    "v₁ ÷ v₂ is the ratio of the areas. The area goes with d², so take the square root.": "v₁ ÷ v₂ es la razón de las áreas. El área va con d², así que saca la raíz cuadrada.",
    "The narrow section must be narrower than 4.0 cm. Put the smaller speed, v₁, on top.": "La sección angosta debe ser más estrecha que 4.0 cm. Pon la rapidez menor, v₁, arriba.",
    "Take the square root of v₁ ÷ v₂, do not square it.": "Saca la raíz cuadrada de v₁ ÷ v₂, no la eleves al cuadrado.",
    "t₁ = {xT1} s and t₂ = {xT2} s give v₁ = {xV1} m/s and v₂ = {xV2} m/s. So d₂ = d₁√(v₁ ÷ v₂) = 4.0 cm × √({xV1} ÷ {xV2}) = {xRight}.":
      "t₁ = {xT1} s y t₂ = {xT2} s dan v₁ = {xV1} m/s y v₂ = {xV2} m/s. Así que d₂ = d₁√(v₁ ÷ v₂) = 4.0 cm × √({xV1} ÷ {xV2}) = {xRight}.",
    // Lab check, question 3
    "Pressure difference": "Diferencia de presión",
    "Set {pq} L/s and the 2.0 cm section. Use the standpipes: what is P₁ − P₂?": "Pon {pq} L/s y la sección de 2.0 cm. Usa los tubos manométricos: ¿cuánto vale P₁ − P₂?",
    "That used Δh in centimeters. Change {dh} to {dhm} m first.": "Ahí usaste Δh en centímetros. Primero convierte {dh} a {dhm} m.",
    "Pressure from a column of fluid is ρgh: multiply by g = 9.8 m/s² too.": "La presión de una columna de fluido es ρgh: multiplica también por g = 9.8 m/s².",
    "That is ρgh₂, the pressure in the narrow section. The difference uses Δh = h₁ − h₂.": "Eso es ρgh₂, la presión en la sección angosta. La diferencia usa Δh = h₁ − h₂.",
    "Δh = {h1} − {h2} = {dh} = {dhm} m, so P₁ − P₂ = ρgΔh = (1000 kg/m³)(9.8 m/s²)({dhm} m) = {pRight}.":
      "Δh = {h1} − {h2} = {dh} = {dhm} m, así que P₁ − P₂ = ρgΔh = (1000 kg/m³)(9.8 m/s²)({dhm} m) = {pRight}.",
    // Lab check, question 4
    "Exit speed from the tank": "Rapidez de salida del tanque",
    "Set the water {eh} cm deep above the hole. By Torricelli's theorem, how fast should the water leave the hole?":
      "Pon el agua a {eh} cm de profundidad sobre el orificio. Según el teorema de Torricelli, ¿qué tan rápido debe salir el agua por el orificio?",
    "That is √(gh). Water leaving the hole moves like an object that falls h: v = √(2gh).": "Eso es √(gh). El agua que sale del orificio se mueve como un objeto que cae h: v = √(2gh).",
    "That is 2gh, which is v². Take the square root.": "Eso es 2gh, que es v². Saca la raíz cuadrada.",
    "Take the square root of the whole 2gh: v = √(2gh), not h√(2g).": "Saca la raíz cuadrada de todo 2gh: v = √(2gh), no h√(2g).",
    "v = √(2gh) = √(2 × 9.8 m/s² × {ehm} m) = {eRight}. The speed gate reads {eGate}, within its 1% reading error.":
      "v = √(2gh) = √(2 × 9.8 m/s² × {ehm} m) = {eRight}. El sensor de rapidez lee {eGate}, dentro de su error de lectura de 1%.",
    // Lab check, question 5
    "Slope of the graph": "Pendiente de la gráfica",
    "Record the tank's depths and plot v² against h. What slope does Torricelli's theorem predict for the best-fit line?":
      "Registra las profundidades del tanque y grafica v² contra h. ¿Qué pendiente predice el teorema de Torricelli para la línea de mejor ajuste?",
    "That is g. v² = 2gh, so the slope is 2g.": "Eso es g. v² = 2gh, así que la pendiente es 2g.",
    "That is √(2g), the slope of v against √h. For v² against h, the slope is 2g.": "Eso es √(2g), la pendiente de v contra √h. Para v² contra h, la pendiente es 2g.",
    "That is 4g. v² = 2gh, so the slope is 2g.": "Eso es 4g. v² = 2gh, así que la pendiente es 2g.",
    "v² = 2gh is a straight line through the origin with slope 2g = 2 × 9.8 m/s² = {sRight}. Your best-fit slope should be within about 3% of it.":
      "v² = 2gh es una recta que pasa por el origen con pendiente 2g = 2 × 9.8 m/s² = {sRight}. La pendiente de tu línea de mejor ajuste debe quedar a menos de 3% de ese valor."
  };
  const copy = Object.freeze({title: "Fluid Flow Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no speed, size, pressure or depth is written here. Each wrong choice is a common mistake. setup is the
  // part and settings the question needs. The question ids and titles are also the completion code's stat keys and
  // labels (FFLC).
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
      {id: "throat", title: "Speed in the narrow section", setup: {part: 1, q: "cq", d: 3.0},
        question: "Set {cq} L/s and the 3.0 cm section. The dye gives v₁ = {nV1} in the wide pipe. Use continuity: what is the speed in the narrow section?",
        choices: [["right", "{nRight}", null], ["linear", "{nLinear}", "linear"], ["same", "{nSame}", "same"], ["inverse", "{nInverse}", "inverse"]],
        feedback: {
          linear: "The area goes with d², so square the ratio of the diameters: (4.0 ÷ 3.0)².",
          same: "The same flow through a smaller area must move faster.",
          inverse: "That is upside down. The narrow section has the smaller area, so its speed is the larger one."
        },
        explanation: "A₁v₁ = A₂v₂ and A goes with d², so v₂ = v₁(d₁ ÷ d₂)² = {nV1} × (4.0 ÷ 3.0)² = {nRight}. The dye in the narrow section gives {nMeasured}."},
      {id: "pipex", title: "Size of Pipe X", setup: {part: 1, q: 0.40, d: "x"},
        question: "At {xq} L/s, release the dye through Pipe X. How wide is its narrow section?",
        choices: [["right", "{xRight}", null], ["noroot", "{xNoroot}", "noroot"], ["flip", "{xFlip}", "flip"], ["square", "{xSquare}", "square"]],
        feedback: {
          noroot: "v₁ ÷ v₂ is the ratio of the areas. The area goes with d², so take the square root.",
          flip: "The narrow section must be narrower than 4.0 cm. Put the smaller speed, v₁, on top.",
          square: "Take the square root of v₁ ÷ v₂, do not square it."
        },
        explanation: "t₁ = {xT1} s and t₂ = {xT2} s give v₁ = {xV1} m/s and v₂ = {xV2} m/s. So d₂ = d₁√(v₁ ÷ v₂) = 4.0 cm × √({xV1} ÷ {xV2}) = {xRight}."},
      {id: "pressure", title: "Pressure difference", setup: {part: 2, q: "pq", d: 2.0},
        question: "Set {pq} L/s and the 2.0 cm section. Use the standpipes: what is P₁ − P₂?",
        choices: [["right", "{pRight}", null], ["cm", "{pCm}", "cm"], ["nog", "{pNog}", "nog"], ["h2only", "{pH2}", "h2only"]],
        feedback: {
          cm: "That used Δh in centimeters. Change {dh} to {dhm} m first.",
          nog: "Pressure from a column of fluid is ρgh: multiply by g = 9.8 m/s² too.",
          h2only: "That is ρgh₂, the pressure in the narrow section. The difference uses Δh = h₁ − h₂."
        },
        explanation: "Δh = {h1} − {h2} = {dh} = {dhm} m, so P₁ − P₂ = ρgΔh = (1000 kg/m³)(9.8 m/s²)({dhm} m) = {pRight}."},
      {id: "exit", title: "Exit speed from the tank", setup: {part: 3, h: "eh"},
        question: "Set the water {eh} cm deep above the hole. By Torricelli's theorem, how fast should the water leave the hole?",
        choices: [["right", "{eRight}", null], ["half", "{eHalf}", "half"], ["noroot", "{eNoroot}", "noroot"], ["outside", "{eOutside}", "outside"]],
        feedback: {
          half: "That is √(gh). Water leaving the hole moves like an object that falls h: v = √(2gh).",
          noroot: "That is 2gh, which is v². Take the square root.",
          outside: "Take the square root of the whole 2gh: v = √(2gh), not h√(2g)."
        },
        explanation: "v = √(2gh) = √(2 × 9.8 m/s² × {ehm} m) = {eRight}. The speed gate reads {eGate}, within its 1% reading error."},
      {id: "slope", title: "Slope of the graph", setup: {part: 3},
        question: "Record the tank's depths and plot v² against h. What slope does Torricelli's theorem predict for the best-fit line?",
        choices: [["right", "{sRight}", null], ["g", "{sG}", "g"], ["root", "{sRoot}", "root"], ["four", "{sFour}", "four"]],
        feedback: {
          g: "That is g. v² = 2gh, so the slope is 2g.",
          root: "That is √(2g), the slope of v against √h. For v² against h, the slope is 2g.",
          four: "That is 4g. v² = 2gh, so the slope is 2g."
        },
        explanation: "v² = 2gh is a straight line through the origin with slope 2g = 2 × 9.8 m/s² = {sRight}. Your best-fit slope should be within about 3% of it."}
    ]
  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="fluid-flow-lab"]');
  if (root) root.addEventListener("zsa-ff:request-data", event => event.detail.receive(api));
}());
