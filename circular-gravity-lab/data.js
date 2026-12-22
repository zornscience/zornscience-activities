(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lessons 2.6, 2.9 and 6.6: movimiento
  // circular, aceleración centrípeta, fuerza centrípeta, fuerza neta, tensión, fuerza normal, periodo, vuelta, rapidez,
  // rizo, tangente, satélite, órbita, gravedad, masa colgante, fotocompuerta, sensor de rapidez, cronómetro, carrito,
  // altura de salida, cámara lenta, pendiente, línea de mejor ajuste, banco de palabras, afirmación, evidencia y
  // razonamiento. New terms (mesa de aire, disco and Disco X, sensor de fuerza, salirse de la pista, cámara rápida for
  // time-lapse, Planeta X, Carrito X, fuerza centrífuga, ingrávido) are in SPANISH_TERMS.md with their sources. Symbols
  // stay as written (m_h, a_c, F_net, F_g, N, mg). Numbers keep the decimal point and have no thousands comma (1000 kg).
  const es = {
    // Page, header, dialogs and the run bar (as in the other Physics 1 labs)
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
    "Run number {n}": "Número de ensayo {n}",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Slow motion": "Cámara lenta",
    "Slow motion is off.": "La cámara lenta está desactivada.",
    "Try a new run": "Probar un ensayo nuevo",
    "Explain it": "Explícalo",
    "(done)": "(terminada)",
    "Part {n} of 5": "Parte {n} de 5",
    "Moving": "En movimiento",
    "Trial": "Prueba",
    "No trials yet.": "Todavía no hay pruebas.",
    "That trial is already in the table (trial {n}).": "Esa prueba ya está en la tabla (prueba {n}).",
    "The table is full. Start a new run to clear it.": "La tabla está llena. Empieza un ensayo nuevo para borrarla.",
    "Trial {n} recorded.": "Prueba {n} registrada.",
    "Speed gate": "Sensor de rapidez",
    "Energy": "Energía",
    "Timer": "Cronómetro",
    "slope {s}": "pendiente {s}",
    "The best-fit line has slope {s}.": "La línea de mejor ajuste tiene pendiente {s}.",
    "Your results": "Tus resultados",
    "Go on to {part}": "Sigue con {part}",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Record this trial": "Registrar esta prueba",
    "Trials recorded: {n}.": "Pruebas registradas: {n}.",
    "Step 2 opens when step 1 is right.": "El paso 2 se abre cuando el paso 1 esté correcto.",
    "Step 3 opens when step 2 is right.": "El paso 3 se abre cuando el paso 2 esté correcto.",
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
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    // Page, header and dialogs
    "Circular Motion and Gravity Lab": "Laboratorio de movimiento circular y gravitación",
    "Whirl Puck X on an air table, send Cart X around a vertical loop and time a satellite around Planet X.":
      "Haz girar el Disco X en una mesa de aire, manda el Carrito X por un rizo vertical y mide el tiempo de un satélite alrededor del Planeta X.",
    "Part 1: Time Puck X going around a circle, find its speed and centripetal acceleration, and find its mass from a graph of the tension against the acceleration.":
      "Parte 1: Mide el tiempo que tarda el Disco X en dar una vuelta, encuentra su rapidez y su aceleración centrípeta, y encuentra su masa con una gráfica de la tensión contra la aceleración.",
    "Part 2: Send Cart X around a loop, find its speed at the top from energy and its mass from the normal force, and find the lowest height that works.":
      "Parte 2: Manda el Carrito X por un rizo, encuentra su rapidez en la parte más alta con la energía y su masa con la fuerza normal, y encuentra la altura más baja que funciona.",
    "Part 3: Time a satellite around Planet X, find Planet X's mass, and graph T² against r³.":
      "Parte 3: Mide el tiempo de un satélite alrededor del Planeta X, encuentra la masa del Planeta X y grafica T² contra r³.",
    "Part 4: Choose the forces in four pictures of circular motion.": "Parte 4: Elige las fuerzas en cuatro imágenes de movimiento circular.",
    "Part 5: Build a claim, evidence and reasoning for why a satellite's period does not depend on its mass.":
      "Parte 5: Arma una afirmación, evidencia y razonamiento sobre por qué el periodo de un satélite no depende de su masa.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same Puck X, Cart X and Planet X.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir el mismo Disco X, el mismo Carrito X y el mismo Planeta X.",
    "The air table has no friction, and the hanging mass hangs still, so the string's tension equals the hanging weight and is the only horizontal force on Puck X. The light gate reads the period with a small error, at most 0.5%.":
      "La mesa de aire no tiene fricción y la masa colgante cuelga quieta, así que la tensión del hilo es igual al peso que cuelga y es la única fuerza horizontal sobre el Disco X. La fotocompuerta lee el periodo con un error pequeño, de 0.5% como máximo.",
    "The ramp and the loop are smooth, so Cart X's energy is conserved. Its size is small next to the loop. The speed gate reads with an error of at most 0.5%, and the force sensor with an error of at most 1%.":
      "La rampa y el rizo son lisos, así que la energía del Carrito X se conserva. Su tamaño es pequeño comparado con el rizo. El sensor de rapidez lee con un error de 0.5% como máximo, y el sensor de fuerza con un error de 1% como máximo.",
    "Planet X's gravity is the only force on the satellite, and the orbit is a circle. The timer reads the period in hours with an error of at most 0.5%. G = 6.67 × 10⁻¹¹ N·m²/kg².":
      "La gravedad del Planeta X es la única fuerza sobre el satélite, y la órbita es un círculo. El cronómetro lee el periodo en horas con un error de 0.5% como máximo. G = 6.67 × 10⁻¹¹ N·m²/kg².",
    "g = 9.8 m/s², as on the lesson's equation sheet. Slow motion plays a whirl, a loop run or an orbit at one fifth of its speed. The orbit plays as a time-lapse.":
      "g = 9.8 m/s², como en la hoja de ecuaciones de la lección. La cámara lenta reproduce un giro, una corrida por el rizo o una órbita a la quinta parte de su velocidad. La órbita se reproduce en cámara rápida.",
    "Each run comes from a run number (a seed), so the same run number always gives the same Puck X, Cart X and Planet X.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da el mismo Disco X, el mismo Carrito X y el mismo Planeta X.",

    // Run bar and parts
    "Every run has its own Puck X, Cart X and Planet X.": "Cada ensayo tiene su propio Disco X, su propio Carrito X y su propio Planeta X.",
    "A new run gives a new Puck X, Cart X and Planet X, and clears your trials and answers. Start a new run?":
      "Un ensayo nuevo trae un Disco X, un Carrito X y un Planeta X nuevos, y borra tus pruebas y respuestas. ¿Empezar un ensayo nuevo?",
    "Slow motion is on: whirls, loop runs and orbits play at one fifth of their speed.":
      "La cámara lenta está activada: los giros, las corridas por el rizo y las órbitas se reproducen a la quinta parte de su velocidad.",
    "New run. Puck X, Cart X and Planet X are new, and your trials and answers are cleared.":
      "Ensayo nuevo. El Disco X, el Carrito X y el Planeta X son nuevos, y se borraron tus pruebas y respuestas.",
    "Whirl": "Giro",
    "Loop": "Rizo",
    "Orbit": "Órbita",
    "Forces": "Fuerzas",

    // The whirl bench
    "Puck X glides around a circle of radius {r} cm on an air table. Its string runs through a hole in the middle of the table to a {m} g hanging mass. A light gate at the front of the circle times one revolution.":
      "El Disco X se desliza alrededor de un círculo de {r} cm de radio sobre una mesa de aire. Su hilo pasa por un agujero en el centro de la mesa hasta una masa colgante de {m} g. Una fotocompuerta al frente del círculo mide el tiempo de una vuelta.",
    "The light gate read T = {T} s.": "La fotocompuerta marcó T = {T} s.",
    "Hanging mass": "Masa colgante",
    "Air table": "Mesa de aire",
    "Puck X": "Disco X",
    "Period": "Periodo",
    "Light gate": "Fotocompuerta",
    "Puck X is moving. Watch the arrows: the velocity is along the circle, the net force points to the center.":
      "El Disco X se mueve. Observa las flechas: la velocidad va a lo largo del círculo y la fuerza neta apunta al centro.",
    "The light gate read T = {T} s for one revolution.": "La fotocompuerta marcó T = {T} s en una vuelta.",
    "Hanging mass: m_h = {m} g. Radius: r = {r} cm.": "Masa colgante: m_h = {m} g. Radio: r = {r} cm.",
    "Light gate: T = {T} s for one revolution.": "Fotocompuerta: T = {T} s en una vuelta.",
    "Light gate: start the puck to time one revolution.": "Fotocompuerta: pon a girar el disco para medir el tiempo de una vuelta.",
    "Hanging mass, m_h (g)": "Masa colgante, m_h (g)",
    "Hanging mass {m} g": "Masa colgante de {m} g",
    "Radius, r (cm)": "Radio, r (cm)",
    "Radius {r} cm": "Radio de {r} cm",
    "Start the puck": "Poner a girar el disco",
    "Whirl trials": "Pruebas de giro",
    "The v column fills in when step 1 of part 1 is right, and the a_c column when step 2 is right.":
      "La columna v se llena cuando el paso 1 de la parte 1 esté correcto, y la columna a_c cuando el paso 2 esté correcto.",
    "Start the puck first, so the light gate can time it.": "Primero pon a girar el disco, para que la fotocompuerta mida su tiempo.",

    // The loop bench
    "Cart X is let go from rest {h} cm above the floor on a smooth ramp that leads into a vertical loop of radius 30 cm. A speed gate and a force sensor sit at the top of the loop.":
      "El Carrito X se suelta desde el reposo a {h} cm sobre el piso en una rampa lisa que lleva a un rizo vertical de 30 cm de radio. En la parte más alta del rizo hay un sensor de rapidez y un sensor de fuerza.",
    "At the top the speed gate read {v} m/s and the force sensor read N = {N} N.":
      "En la parte más alta, el sensor de rapidez marcó {v} m/s y el sensor de fuerza marcó N = {N} N.",
    "Cart X left the track {a}° before the top of the loop.": "El Carrito X se salió de la pista {a}° antes de la parte más alta del rizo.",
    "Sensors": "Sensores",
    "Left the track": "Se salió de la pista",
    "Force sensor": "Sensor de fuerza",
    "Cart X is rolling. Watch the normal force, N, change around the loop.": "El Carrito X va rodando. Observa cómo cambia la fuerza normal, N, alrededor del rizo.",
    "Cart X left the track {a}° before the top of the loop. Nothing reached the sensors.":
      "El Carrito X se salió de la pista {a}° antes de la parte más alta del rizo. Nada llegó a los sensores.",
    "Release height: h = {h} cm. Loop radius: R = 30 cm.": "Altura de salida: h = {h} cm. Radio del rizo: R = 30 cm.",
    "Sensors: let Cart X go to read the top of the loop.": "Sensores: suelta el Carrito X para leer la parte más alta del rizo.",
    "Top of the loop: v = {v} m/s, N = {N} N.": "Parte más alta del rizo: v = {v} m/s, N = {N} N.",
    "Release height, h (cm)": "Altura de salida, h (cm)",
    "Release height {h} cm": "Altura de salida de {h} cm",
    "Rolling": "Rodando",
    "Let Cart X go": "Soltar el Carrito X",
    "Loop trials": "Pruebas del rizo",
    "Let Cart X go first, so the sensors can read the top of the loop.": "Primero suelta el Carrito X, para que los sensores lean la parte más alta del rizo.",
    "Cart X never reached the top, so there is no reading to record. Try a greater height.":
      "El Carrito X nunca llegó a la parte más alta, así que no hay lectura que registrar. Prueba una altura mayor.",

    // The orbit bench
    "A {m} kg satellite circles Planet X at an orbit radius of {r}. A time-lapse timer times one orbit.":
      "Un satélite de {m} kg gira alrededor del Planeta X con un radio de órbita de {r}. Un cronómetro en cámara rápida mide el tiempo de una órbita.",
    "The timer read T = {T} h.": "El cronómetro marcó T = {T} h.",
    "Planet X": "Planeta X",
    "Time-lapse: 1 s = 0.8 h": "Cámara rápida: 1 s = 0.8 h",
    "Time-lapse: 1 s = 4 h": "Cámara rápida: 1 s = 4 h",
    "The satellite is orbiting. The gravitational force, F_g, always points to the center of Planet X.":
      "El satélite está en órbita. La fuerza gravitacional, F_g, siempre apunta al centro del Planeta X.",
    "The timer read T = {T} h for one orbit.": "El cronómetro marcó T = {T} h en una órbita.",
    "Satellite: {m} kg. Orbit radius: r = {r}.": "Satélite: {m} kg. Radio de la órbita: r = {r}.",
    "Timer: T = {T} h for one orbit.": "Cronómetro: T = {T} h en una órbita.",
    "Timer: put the satellite in orbit to time it.": "Cronómetro: pon el satélite en órbita para medir su tiempo.",
    "Orbit radius, r (× 10⁷ m)": "Radio de la órbita, r (× 10⁷ m)",
    "Orbit radius {r}": "Radio de la órbita de {r}",
    "Satellite mass, m (kg)": "Masa del satélite, m (kg)",
    "Satellite mass {m} kg": "Masa del satélite de {m} kg",
    "Orbiting": "En órbita",
    "Put it in orbit": "Ponerlo en órbita",
    "Orbit trials": "Pruebas de órbita",
    "Put the satellite in orbit first, so the timer can time it.": "Primero pon el satélite en órbita, para que el cronómetro mida su tiempo.",

    // Graphs
    "No points yet. Record whirls to plot them.": "Todavía no hay puntos. Registra giros para graficarlos.",
    "The points appear when step 2 of part 1 is right.": "Los puntos aparecen cuando el paso 2 de la parte 1 esté correcto.",
    "{n} points of m_h g against a_c. They lie on a straight line through the origin: the net force is Puck X's mass times its acceleration.":
      "{n} puntos de m_h g contra a_c. Quedan sobre una recta que pasa por el origen: la fuerza neta es la masa del Disco X por su aceleración.",
    "Graph: m_h g against a_c": "Gráfica: m_h g contra a_c",
    "Centripetal acceleration, a_c (m/s²)": "Aceleración centrípeta, a_c (m/s²)",
    "Tension, m_h g (N)": "Tensión, m_h g (N)",
    "Cart X": "Carrito X",
    "No points yet. Record loop runs to plot them.": "Todavía no hay puntos. Registra corridas por el rizo para graficarlas.",
    "{n} points of N against v². They lie on a straight line that meets N = 0 at v² = gR, about 2.9 m²/s², the slowest the cart can go at the top.":
      "{n} puntos de N contra v². Quedan sobre una recta que llega a N = 0 en v² = gR, cerca de 2.9 m²/s², lo más lento que puede ir el carrito en la parte más alta.",
    "Graph: N against v²": "Gráfica: N contra v²",
    "Speed at the top squared, v² (m²/s²)": "Rapidez en la parte más alta al cuadrado, v² (m²/s²)",
    "Normal force at the top, N (N)": "Fuerza normal en la parte más alta, N (N)",
    "{m} kg satellite": "Satélite de {m} kg",
    "No points yet. Record orbits to plot them.": "Todavía no hay puntos. Registra órbitas para graficarlas.",
    "{n} points of T² against r³. They lie on one straight line through the origin, whatever the satellite's mass: Kepler's third law.":
      "{n} puntos de T² contra r³. Quedan sobre una misma recta que pasa por el origen, sin importar la masa del satélite: la tercera ley de Kepler.",
    "Graph: T² against r³": "Gráfica: T² contra r³",
    "Orbit radius cubed, r³ (× 10²¹ m³)": "Radio de la órbita al cubo, r³ (× 10²¹ m³)",
    "Period squared, T² (× 10⁹ s²)": "Periodo al cuadrado, T² (× 10⁹ s²)",

    // Part 4: forces
    "Picture A: the string breaks": "Imagen A: el hilo se rompe",
    "Seen from above, Puck X is going counterclockwise around the hole. The string breaks at the instant shown. The table has no friction.":
      "Visto desde arriba, el Disco X gira en sentido contrario a las manecillas del reloj alrededor del agujero. El hilo se rompe en el instante que se muestra. La mesa no tiene fricción.",
    "Picture B: the top of the loop": "Imagen B: la parte más alta del rizo",
    "Cart X is upside down at the top of the loop, moving to the left. It stays on the track.":
      "El Carrito X está de cabeza en la parte más alta del rizo y se mueve hacia la izquierda. Se mantiene en la pista.",
    "Picture C: the bottom of the loop": "Imagen C: la parte más baja del rizo",
    "Cart X is at the bottom of the loop, moving to the right at speed v.": "El Carrito X está en la parte más baja del rizo y se mueve hacia la derecha con rapidez v.",
    "Picture D: the satellite": "Imagen D: el satélite",
    "The satellite is in a circular orbit around Planet X. Its velocity is along the orbit.": "El satélite está en una órbita circular alrededor del Planeta X. Su velocidad va a lo largo de la órbita.",
    "Path 3: the puck goes straight along the tangent, in the direction of its velocity.": "Trayectoria 3: el disco sigue en línea recta por la tangente, en la dirección de su velocidad.",
    "Four paths are drawn from the puck, numbered 1 to 4.": "Desde el disco se dibujan cuatro trayectorias, numeradas del 1 al 4.",
    "center": "centro",
    "Both point toward the center.": "Las dos apuntan hacia el centro.",
    "N > mg: the net force points up, toward the center.": "N > mg: la fuerza neta apunta hacia arriba, hacia el centro.",
    "At the top, the normal force N and the weight mg both point down, toward the center.":
      "En la parte más alta, la fuerza normal N y el peso mg apuntan hacia abajo, hacia el centro.",
    "At the bottom, the normal force N points up and is longer than the weight mg, which points down.":
      "En la parte más baja, la fuerza normal N apunta hacia arriba y es más larga que el peso mg, que apunta hacia abajo.",
    "The forces are drawn when your answer is right.": "Las fuerzas se dibujan cuando tu respuesta esté correcta.",
    "F_g is at right angles to v.": "F_g es perpendicular a v.",
    "Gravity on the satellite points to the center of Planet X, at right angles to its velocity.":
      "La gravedad sobre el satélite apunta al centro del Planeta X, perpendicular a su velocidad.",
    "The velocity arrow is drawn. The force is drawn when your answer is right.": "La flecha de la velocidad está dibujada. La fuerza se dibuja cuando tu respuesta esté correcta.",
    "Right. With no string there is no net force, so the puck keeps its velocity (Newton's first law): it goes straight along the tangent, path 3.":
      "Correcto. Sin el hilo no hay fuerza neta, así que el disco conserva su velocidad (primera ley de Newton): sigue en línea recta por la tangente, la trayectoria 3.",
    "Nothing pushes the puck outward. Once the string breaks there is no force at all, so it keeps the velocity it had, along the tangent.":
      "Nada empuja el disco hacia afuera. Cuando el hilo se rompe ya no hay ninguna fuerza, así que conserva la velocidad que tenía, por la tangente.",
    "Going around a circle needs a net force toward the center. Without the string there is none, so the puck goes straight.":
      "Para dar vueltas en un círculo se necesita una fuerza neta hacia el centro. Sin el hilo no la hay, así que el disco sigue en línea recta.",
    "The string pulled the puck inward, but once it breaks nothing pulls at all. The puck goes straight along the tangent.":
      "El hilo jalaba el disco hacia adentro, pero cuando se rompe ya nada lo jala. El disco sigue en línea recta por la tangente.",
    "Right. At the top the track is above the cart and pushes it down, and gravity pulls it down. Both point toward the center: N + mg = mv² ÷ R.":
      "Correcto. En la parte más alta la pista está arriba del carrito y lo empuja hacia abajo, y la gravedad lo jala hacia abajo. Las dos apuntan hacia el centro: N + mg = mv² ÷ R.",
    "Gravity points down too, and at the top down is toward the center. Both forces point toward the center.":
      "La gravedad también apunta hacia abajo, y en la parte más alta abajo es hacia el centro. Las dos fuerzas apuntan hacia el centro.",
    "The track is above the cart at the top, so it pushes down on it, toward the center. The force sensor reads it.":
      "En la parte más alta la pista está arriba del carrito, así que lo empuja hacia abajo, hacia el centro. El sensor de fuerza la lee.",
    "There is no outward force on the cart. The net force toward the center, mv² ÷ R, comes from N and mg together.":
      "No hay ninguna fuerza hacia afuera sobre el carrito. La fuerza neta hacia el centro, mv² ÷ R, viene de N y mg juntas.",
    "Right. The cart is moving in a circle, so the net force points up, toward the center: N − mg = mv² ÷ R. So N is bigger than mg.":
      "Correcto. El carrito se mueve en un círculo, así que la fuerza neta apunta hacia arriba, hacia el centro: N − mg = mv² ÷ R. Entonces N es mayor que mg.",
    "If N equaled mg, the net force would be zero and the cart would go straight. It curves up, so the net force points up: N > mg.":
      "Si N fuera igual a mg, la fuerza neta sería cero y el carrito seguiría en línea recta. Se curva hacia arriba, así que la fuerza neta apunta hacia arriba: N > mg.",
    "The center is above the cart, so the net force must point up: N − mg = mv² ÷ R. N is bigger than mg.":
      "El centro está arriba del carrito, así que la fuerza neta debe apuntar hacia arriba: N − mg = mv² ÷ R. N es mayor que mg.",
    "The track holds the cart up and also curves it upward: N − mg = mv² ÷ R, so N is bigger than mg.":
      "La pista sostiene el carrito y además lo curva hacia arriba: N − mg = mv² ÷ R, así que N es mayor que mg.",
    "Right. Gravity is at right angles to the velocity, so it does no work and the speed stays the same. It only turns the velocity: it is the centripetal force.":
      "Correcto. La gravedad es perpendicular a la velocidad, así que no hace trabajo y la rapidez no cambia. Solo cambia la dirección de la velocidad: es la fuerza centrípeta.",
    "Gravity is at right angles to the velocity, so it does no work on the satellite. Its speed does not change in a circular orbit.":
      "La gravedad es perpendicular a la velocidad, así que no hace trabajo sobre el satélite. Su rapidez no cambia en una órbita circular.",
    "The satellite is not weightless: Planet X's gravity pulls on it all the time. That pull is what keeps turning it around the planet.":
      "El satélite no es ingrávido: la gravedad del Planeta X lo jala todo el tiempo. Ese jalón es lo que lo sigue haciendo girar alrededor del planeta.",
    "In every kind of circular motion, something must pull or push toward the center. Answer a question for each picture; its arrows appear on the bench when you are right.":
      "En todo movimiento circular algo debe jalar o empujar hacia el centro. Contesta una pregunta para cada imagen; sus flechas aparecen en la mesa cuando aciertes.",
    "Choose a picture": "Elige una imagen",
    "Picture {id}": "Imagen {id}",
    "Which path does the puck take after the string breaks?": "¿Qué trayectoria sigue el disco después de que se rompe el hilo?",
    "Path 3: straight ahead, along the tangent": "Trayectoria 3: en línea recta, por la tangente",
    "Path 1: straight out, away from the hole": "Trayectoria 1: en línea recta hacia afuera, alejándose del agujero",
    "Path 2: on around the circle": "Trayectoria 2: sigue alrededor del círculo",
    "Path 4: a spiral in toward the hole": "Trayectoria 4: una espiral hacia el agujero",
    "Which forces on the cart point toward the center of the loop?": "¿Qué fuerzas sobre el carrito apuntan hacia el centro del rizo?",
    "The normal force and the weight": "La fuerza normal y el peso",
    "Only the normal force": "Solo la fuerza normal",
    "Only the weight": "Solo el peso",
    "Neither: a force pushes it outward": "Ninguna: una fuerza lo empuja hacia afuera",
    "How does the normal force, N, compare with the cart's weight, mg?": "¿Cómo se compara la fuerza normal, N, con el peso del carrito, mg?",
    "N is bigger than mg": "N es mayor que mg",
    "N equals mg": "N es igual a mg",
    "N is smaller than mg": "N es menor que mg",
    "N is zero": "N es cero",
    "What does Planet X's gravity do to the satellite?": "¿Qué le hace la gravedad del Planeta X al satélite?",
    "It changes only the direction of its velocity": "Solo cambia la dirección de su velocidad",
    "It slows the satellite down": "Frena al satélite",
    "It speeds the satellite up": "Acelera al satélite para que vaya más rápido",
    "Nothing: in orbit the satellite is weightless": "Nada: en órbita el satélite es ingrávido",
    "Go on to picture {id}": "Sigue con la imagen {id}",
    "A string, a track or gravity can supply the force toward the center. Now explain why the satellite's mass does not matter.":
      "Un hilo, una pista o la gravedad pueden dar la fuerza hacia el centro. Ahora explica por qué la masa del satélite no importa.",
    "Force pictures": "Imágenes de fuerzas",
    "Orbit bench": "Mesa de la órbita",
    "Loop bench": "Mesa del rizo",
    "Whirl bench": "Mesa del giro",

    // Part 1: whirl
    "Right. In one period the puck goes once around the circle: v = 2πr ÷ T = 2π(0.400 m) ÷ {T} s = {value}.":
      "Correcto. En un periodo el disco da una vuelta al círculo: v = 2πr ÷ T = 2π(0.400 m) ÷ {T} s = {value}.",
    "In one period the puck goes around the whole circle, a distance of 2πr, not r.": "En un periodo el disco da la vuelta completa al círculo, una distancia de 2πr, no r.",
    "The distance around a circle is 2πr, not πr.": "La distancia alrededor de un círculo es 2πr, no πr.",
    "Speed is distance ÷ time: divide 2πr by T.": "La rapidez es distancia ÷ tiempo: divide 2πr entre T.",
    "Right. a_c = v² ÷ r = ({v} m/s)² ÷ 0.400 m = {value}. It points toward the center of the circle.":
      "Correcto. a_c = v² ÷ r = ({v} m/s)² ÷ 0.400 m = {value}. Apunta hacia el centro del círculo.",
    "Square the speed: a_c = v² ÷ r.": "Eleva la rapidez al cuadrado: a_c = v² ÷ r.",
    "Divide by the radius, do not multiply: a_c = v² ÷ r.": "Divide entre el radio, no multipliques: a_c = v² ÷ r.",
    "Divide v² by the radius: a_c = v² ÷ r.": "Divide v² entre el radio: a_c = v² ÷ r.",
    "Right. F_net = Ma_c, so M = m_h g ÷ a_c = (0.100 kg)(9.8 m/s²) ÷ {a} = {value}.":
      "Correcto. F_net = Ma_c, así que M = m_h g ÷ a_c = (0.100 kg)(9.8 m/s²) ÷ {a} = {value}.",
    "The tension is the hanging mass's weight, m_h g. Multiply by g = 9.8 m/s² too.": "La tensión es el peso de la masa colgante, m_h g. Multiplica también por g = 9.8 m/s².",
    "F_net = Ma_c, so M = F_net ÷ a_c. Divide, do not multiply.": "F_net = Ma_c, así que M = F_net ÷ a_c. Divide, no multipliques.",
    "Change the hanging mass to kilograms first: 100 g = 0.100 kg.": "Primero cambia la masa colgante a kilogramos: 100 g = 0.100 kg.",
    "Right. T = 2π√(Mr ÷ m_h g), so the period grows with √r: twice the radius, √2 times the period. Check it on the bench with 20 cm and 40 cm.":
      "Correcto. T = 2π√(Mr ÷ m_h g), así que el periodo crece con √r: el doble del radio da √2 veces el periodo. Compruébalo en la mesa con 20 cm y 40 cm.",
    "The puck goes twice as far around, but it also goes faster, since v² = m_h g r ÷ M. T = 2π√(Mr ÷ m_h g) grows with √r.":
      "El disco recorre el doble de distancia por vuelta, pero también va más rápido, ya que v² = m_h g r ÷ M. T = 2π√(Mr ÷ m_h g) crece con √r.",
    "The same force on a bigger circle gives a different speed and period: T = 2π√(Mr ÷ m_h g) grows with √r.":
      "La misma fuerza en un círculo más grande da otra rapidez y otro periodo: T = 2π√(Mr ÷ m_h g) crece con √r.",
    "A bigger circle takes longer to go around, not less: T = 2π√(Mr ÷ m_h g) grows with √r.":
      "Un círculo más grande tarda más en recorrerse, no menos: T = 2π√(Mr ÷ m_h g) crece con √r.",
    "Right. m_h g = Ma_c, so the slope of m_h g against a_c is Puck X's mass: M = {value}.":
      "Correcto. m_h g = Ma_c, así que la pendiente de m_h g contra a_c es la masa del Disco X: M = {value}.",
    "The tension is on the y-axis: m_h g = Ma_c. The slope is M itself, not 1 ÷ M.": "La tensión está en el eje y: m_h g = Ma_c. La pendiente es M misma, no 1 ÷ M.",
    "The g is already in the tension, m_h g. The slope is M itself; do not multiply by g.": "La g ya está en la tensión, m_h g. La pendiente es M misma; no multipliques por g.",
    "The g is already in the tension, m_h g. The slope is M itself; do not divide by g.": "La g ya está en la tensión, m_h g. La pendiente es M misma; no dividas entre g.",
    "Start Puck X and let the light gate time one revolution. The hanging mass stays still, so the string pulls on the puck with a tension equal to the hanging weight, m_h g. That tension is the net force that keeps the puck on its circle.":
      "Pon a girar el Disco X y deja que la fotocompuerta mida el tiempo de una vuelta. La masa colgante se queda quieta, así que el hilo jala el disco con una tensión igual al peso que cuelga, m_h g. Esa tensión es la fuerza neta que mantiene al disco en su círculo.",
    "Record the 100 g, 40 cm whirl for steps 1 to 3. Then record at least three whirls with other hanging masses or radii for the graph.":
      "Registra el giro con 100 g y 40 cm para los pasos 1 a 3. Luego registra al menos tres giros con otras masas colgantes u otros radios para la gráfica.",
    "Set 100 g and 40 cm": "Poner 100 g y 40 cm",
    "Record the 100 g, 40 cm whirl to open steps 1 to 3.": "Registra el giro con 100 g y 40 cm para abrir los pasos 1 a 3.",
    "Step 1. The light gate read T = {T} s for one revolution. What is Puck X's speed?": "Paso 1. La fotocompuerta marcó T = {T} s en una vuelta. ¿Cuál es la rapidez del Disco X?",
    "Step 2. What is Puck X's centripetal acceleration?": "Paso 2. ¿Cuál es la aceleración centrípeta del Disco X?",
    "Step 3. The string's tension, m_h g, is the net force on the puck. What is Puck X's mass?": "Paso 3. La tensión del hilo, m_h g, es la fuerza neta sobre el disco. ¿Cuál es la masa del Disco X?",
    "Predict: keep the 100 g hanging mass and move the puck out to twice the radius. The period is:": "Predice: deja la masa colgante de 100 g y aleja el disco al doble del radio. El periodo es:",
    "√2 times as long": "√2 veces más largo",
    "twice as long": "el doble de largo",
    "the same": "el mismo",
    "half as long": "la mitad de largo",
    "Find Puck X's mass from a graph": "Encuentra la masa del Disco X con una gráfica",
    "Newton's second law, F_net = Ma_c, says a graph of the tension, m_h g, against a_c is a straight line through the origin with slope M. Record at least three whirls with different settings.":
      "La segunda ley de Newton, F_net = Ma_c, dice que una gráfica de la tensión, m_h g, contra a_c es una recta que pasa por el origen con pendiente M. Registra al menos tres giros con distintos ajustes.",
    "Whirls recorded: {n}.": "Giros registrados: {n}.",
    "Your best-fit line of m_h g against a_c has slope {s}. What is Puck X's mass?": "Tu línea de mejor ajuste de m_h g contra a_c tiene pendiente {s}. ¿Cuál es la masa del Disco X?",
    "A net force toward the center keeps an object on a circle: F_net = mv² ÷ r. Next, see what the track does at the top of a loop.":
      "Una fuerza neta hacia el centro mantiene a un objeto en un círculo: F_net = mv² ÷ r. Ahora observa qué hace la pista en la parte más alta de un rizo.",

    // Part 2: loop
    "Right. mgh = mg(2R) + ½mv², so v = √(2g(h − 2R)) = √(2(9.8 m/s²)(0.400 m)) = {value}. The speed gate read {v} m/s.":
      "Correcto. mgh = mg(2R) + ½mv², así que v = √(2g(h − 2R)) = √(2(9.8 m/s²)(0.400 m)) = {value}. El sensor de rapidez marcó {v} m/s.",
    "That is the speed at the bottom, √(2gh). At the top the cart is 2R = 0.600 m above the floor.": "Esa es la rapidez en la parte más baja, √(2gh). En la parte más alta el carrito está a 2R = 0.600 m sobre el piso.",
    "The top of the loop is 2R above the floor, not R.": "La parte más alta del rizo está a 2R sobre el piso, no a R.",
    "mgΔh = ½mv², so v² = 2gΔh. Keep the 2.": "mgΔh = ½mv², así que v² = 2gΔh. No quites el 2.",
    "Right. At the top N and mg both point down, toward the center: N + mg = mv² ÷ R. So m = N ÷ (v² ÷ R − g) = {N} N ÷ (({v} m/s)² ÷ 0.300 m − 9.8 m/s²) = {value}.":
      "Correcto. En la parte más alta N y mg apuntan hacia abajo, hacia el centro: N + mg = mv² ÷ R. Entonces m = N ÷ (v² ÷ R − g) = {N} N ÷ (({v} m/s)² ÷ 0.300 m − 9.8 m/s²) = {value}.",
    "Both forces point toward the center: N + mg = mv² ÷ R, so m = N ÷ (v² ÷ R − g). Subtract g.": "Las dos fuerzas apuntan hacia el centro: N + mg = mv² ÷ R, así que m = N ÷ (v² ÷ R − g). Resta g.",
    "Gravity also pulls toward the center at the top: N + mg = mv² ÷ R. Do not leave out mg.": "En la parte más alta la gravedad también jala hacia el centro: N + mg = mv² ÷ R. No dejes fuera mg.",
    "N is not the weight. At the top N + mg = mv² ÷ R.": "N no es el peso. En la parte más alta N + mg = mv² ÷ R.",
    "Right. To stay on the track at the top, N ≥ 0, so mv² ÷ R ≥ mg and v² ≥ gR. Energy gives 2g(h − 2R) ≥ gR, so h ≥ 2.5R = 75 cm. Try 70 cm and 80 cm on the bench.":
      "Correcto. Para seguir en la pista en la parte más alta, N ≥ 0, así que mv² ÷ R ≥ mg y v² ≥ gR. La energía da 2g(h − 2R) ≥ gR, así que h ≥ 2.5R = 75 cm. Prueba 70 cm y 80 cm en la mesa.",
    "From 60 cm the cart would reach the top of the loop with no speed at all. It needs v² ≥ gR at the top to stay on the track.":
      "Desde 60 cm el carrito llegaría a la parte más alta del rizo sin nada de rapidez. Necesita v² ≥ gR en la parte más alta para seguir en la pista.",
    "3R is more than it needs. Set N = 0 at the top: mv² ÷ R = mg. Energy then gives h = 2.5R.": "3R es más de lo que necesita. Pon N = 0 en la parte más alta: mv² ÷ R = mg. Luego la energía da h = 2.5R.",
    "From 30 cm the cart only reaches the side of the loop. At the top it needs v² ≥ gR.": "Desde 30 cm el carrito solo llega al costado del rizo. En la parte más alta necesita v² ≥ gR.",
    "Right. The slope is m ÷ R, so m = R × slope = (0.300 m)({slope}) = {value}. Where the line meets N = 0, v² = gR: the slowest speed that stays on the track.":
      "Correcto. La pendiente es m ÷ R, así que m = R × pendiente = (0.300 m)({slope}) = {value}. Donde la recta llega a N = 0, v² = gR: la rapidez más baja que sigue en la pista.",
    "The slope is m ÷ R, not m. Multiply it by R = 0.300 m.": "La pendiente es m ÷ R, no m. Multiplícala por R = 0.300 m.",
    "The slope is m ÷ R, so m = R × slope. Multiply, do not divide.": "La pendiente es m ÷ R, así que m = R × pendiente. Multiplica, no dividas.",
    "g is in the intercept, −mg, not in the slope. m = R × slope.": "g está en la ordenada al origen, −mg, no en la pendiente. m = R × pendiente.",
    "Let Cart X go from rest. The track is smooth, so the cart's U_g turns into K. At the top of the loop a speed gate reads its speed, and a force sensor reads the normal force, N, from the track.":
      "Suelta el Carrito X desde el reposo. La pista es lisa, así que la U_g del carrito se vuelve K. En la parte más alta del rizo un sensor de rapidez lee su rapidez, y un sensor de fuerza lee la fuerza normal, N, de la pista.",
    "Record the 100 cm run for steps 1 and 2. Then record at least three heights that make it over the top for the graph.":
      "Registra la corrida desde 100 cm para los pasos 1 y 2. Luego registra al menos tres alturas que pasen por la parte más alta para la gráfica.",
    "Set h = 100 cm": "Poner h = 100 cm",
    "Record the 100 cm run to open steps 1 and 2.": "Registra la corrida desde 100 cm para abrir los pasos 1 y 2.",
    "Step 1. Use energy: what is Cart X's speed at the top of the loop, 2R = 0.600 m above the floor?": "Paso 1. Usa la energía: ¿cuál es la rapidez del Carrito X en la parte más alta del rizo, a 2R = 0.600 m sobre el piso?",
    "Step 2. At the top the speed gate read {v} m/s and the force sensor read N = {N} N. What is Cart X's mass?":
      "Paso 2. En la parte más alta, el sensor de rapidez marcó {v} m/s y el sensor de fuerza marcó N = {N} N. ¿Cuál es la masa del Carrito X?",
    "Predict: what is the lowest release height that keeps Cart X on the track at the top of the loop? (R = 30 cm)":
      "Predice: ¿cuál es la altura de salida más baja que mantiene al Carrito X en la pista en la parte más alta del rizo? (R = 30 cm)",
    "75 cm (2.5R)": "75 cm (2.5R)",
    "60 cm (2R, the top of the loop)": "60 cm (2R, la parte más alta del rizo)",
    "90 cm (3R)": "90 cm (3R)",
    "30 cm (R)": "30 cm (R)",
    "Find Cart X's mass from a graph": "Encuentra la masa del Carrito X con una gráfica",
    "N + mg = mv² ÷ R gives N = (m ÷ R)v² − mg. A graph of N against v² is a straight line with slope m ÷ R. Record at least three heights that make it over the top.":
      "N + mg = mv² ÷ R da N = (m ÷ R)v² − mg. Una gráfica de N contra v² es una recta con pendiente m ÷ R. Registra al menos tres alturas que pasen por la parte más alta.",
    "Heights recorded: {n}.": "Alturas registradas: {n}.",
    "Your best-fit line of N against v² has slope {s}. What is Cart X's mass?": "Tu línea de mejor ajuste de N contra v² tiene pendiente {s}. ¿Cuál es la masa del Carrito X?",
    "At the top of the loop gravity and the track both push toward the center. Next, let gravity do the job alone: a satellite in orbit.":
      "En la parte más alta del rizo la gravedad y la pista empujan hacia el centro. Ahora deja que la gravedad haga el trabajo sola: un satélite en órbita.",

    // Part 3: orbit
    "Right. Change the period to seconds first: {Th} h × 3600 s/h = {Ts}. Then v = 2πr ÷ T = 2π(2.0 × 10⁷ m) ÷ ({Ts}) = {value}.":
      "Correcto. Primero cambia el periodo a segundos: {Th} h × 3600 s/h = {Ts}. Luego v = 2πr ÷ T = 2π(2.0 × 10⁷ m) ÷ ({Ts}) = {value}.",
    "The period is in hours. Change it to seconds first: 1 h = 3600 s.": "El periodo está en horas. Primero cámbialo a segundos: 1 h = 3600 s.",
    "In one period the satellite goes around the whole circle, a distance of 2πr.": "En un periodo el satélite da la vuelta completa al círculo, una distancia de 2πr.",
    "The distance around a circle is 2πr, not 4πr.": "La distancia alrededor de un círculo es 2πr, no 4πr.",
    "Right. GMm ÷ r² = mv² ÷ r gives M = v²r ÷ G = ({v})²(2.0 × 10⁷ m) ÷ (6.67 × 10⁻¹¹ N·m²/kg²) = {value}.":
      "Correcto. GMm ÷ r² = mv² ÷ r da M = v²r ÷ G = ({v})²(2.0 × 10⁷ m) ÷ (6.67 × 10⁻¹¹ N·m²/kg²) = {value}.",
    "Square the speed: GMm ÷ r² = mv² ÷ r gives M = v²r ÷ G.": "Eleva la rapidez al cuadrado: GMm ÷ r² = mv² ÷ r da M = v²r ÷ G.",
    "One r cancels: GMm ÷ r² = mv² ÷ r gives M = v²r ÷ G.": "Una r se cancela: GMm ÷ r² = mv² ÷ r da M = v²r ÷ G.",
    "Multiply by r, do not divide: M = v²r ÷ G.": "Multiplica por r, no dividas: M = v²r ÷ G.",
    "Right. The satellite's mass cancels: GMm ÷ r² = mv² ÷ r gives v² = GM ÷ r. Every satellite at this radius has the same speed and period. Try it on the bench.":
      "Correcto. La masa del satélite se cancela: GMm ÷ r² = mv² ÷ r da v² = GM ÷ r. Todo satélite a este radio tiene la misma rapidez y el mismo periodo. Pruébalo en la mesa.",
    "A heavier satellite feels more gravity, but it also needs more force to turn. The mass cancels, so the period is the same.":
      "Un satélite más pesado siente más gravedad, pero también necesita más fuerza para dar la vuelta. La masa se cancela, así que el periodo es el mismo.",
    "Gravity pulls harder on the heavier satellite, but it has more inertia too. The mass cancels, so the period is the same.":
      "La gravedad jala con más fuerza al satélite más pesado, pero también tiene más inercia. La masa se cancela, así que el periodo es el mismo.",
    "The satellite's mass cancels: v² = GM ÷ r. The period does not change at all.": "La masa del satélite se cancela: v² = GM ÷ r. El periodo no cambia nada.",
    "Right. T = 2π√(r³ ÷ GM), so T² grows with r³. Four times the radius gives 4³ = 64 times T², so 8 times T. Compare 1.0 and 4.0 × 10⁷ m on the bench.":
      "Correcto. T = 2π√(r³ ÷ GM), así que T² crece con r³. Cuatro veces el radio da 4³ = 64 veces T², así que 8 veces T. Compara 1.0 y 4.0 × 10⁷ m en la mesa.",
    "The satellite goes farther around, and more slowly too: T² grows with r³, so T grows faster than r.":
      "El satélite recorre más distancia por vuelta, y además más despacio: T² crece con r³, así que T crece más rápido que r.",
    "T² grows with r³, not T with r²: 4³ = 64 times T², so 8 times T.": "T² crece con r³, no T con r²: 4³ = 64 veces T², así que 8 veces T.",
    "T grows faster than r, not more slowly: T² grows with r³.": "T crece más rápido que r, no más despacio: T² crece con r³.",
    "Right. The slope is 4π² ÷ GM, so M = 4π² ÷ (G × slope) = 4π² ÷ ((6.67 × 10⁻¹¹)({slope})) = {value}.":
      "Correcto. La pendiente es 4π² ÷ GM, así que M = 4π² ÷ (G × pendiente) = 4π² ÷ ((6.67 × 10⁻¹¹)({slope})) = {value}.",
    "The slope is 4π² ÷ GM. Keep the 4π²: M = 4π² ÷ (G × slope).": "La pendiente es 4π² ÷ GM. No quites el 4π²: M = 4π² ÷ (G × pendiente).",
    "The slope is 4π² ÷ GM. Divide by G too: M = 4π² ÷ (G × slope).": "La pendiente es 4π² ÷ GM. Divide también entre G: M = 4π² ÷ (G × pendiente).",
    "The slope is 4π² ÷ GM, so M = 4π² ÷ (G × slope), not G × slope ÷ 4π².": "La pendiente es 4π² ÷ GM, así que M = 4π² ÷ (G × pendiente), no G × pendiente ÷ 4π².",
    "Put a satellite in a circular orbit around Planet X and time one orbit. Gravity is the only force on the satellite, so gravity is the centripetal force: GMm ÷ r² = mv² ÷ r.":
      "Pon un satélite en una órbita circular alrededor del Planeta X y mide el tiempo de una órbita. La gravedad es la única fuerza sobre el satélite, así que la gravedad es la fuerza centrípeta: GMm ÷ r² = mv² ÷ r.",
    "Record the 100 kg satellite at 2.0 × 10⁷ m for steps 1 and 2. Then record at least three orbit radii for the graph.":
      "Registra el satélite de 100 kg a 2.0 × 10⁷ m para los pasos 1 y 2. Luego registra al menos tres radios de órbita para la gráfica.",
    "Set 100 kg and 2.0 × 10⁷ m": "Poner 100 kg y 2.0 × 10⁷ m",
    "Record the 100 kg satellite at 2.0 × 10⁷ m to open steps 1 and 2.": "Registra el satélite de 100 kg a 2.0 × 10⁷ m para abrir los pasos 1 y 2.",
    "Step 1. The timer read T = {Th} h for one orbit. What is the satellite's speed?": "Paso 1. El cronómetro marcó T = {Th} h en una órbita. ¿Cuál es la rapidez del satélite?",
    "Step 2. Gravity is the centripetal force on the satellite. What is Planet X's mass?": "Paso 2. La gravedad es la fuerza centrípeta sobre el satélite. ¿Cuál es la masa del Planeta X?",
    "The 1000 kg satellite is put in the same 2.0 × 10⁷ m orbit. Its period is:": "El satélite de 1000 kg se pone en la misma órbita de 2.0 × 10⁷ m. Su periodo es:",
    "10 times as long": "10 veces más largo",
    "one tenth as long": "la décima parte de largo",
    "√10 times as long": "√10 veces más largo",
    "Predict: a satellite circles Planet X at 4 times the radius. Its period is:": "Predice: un satélite gira alrededor del Planeta X a 4 veces el radio. Su periodo es:",
    "8 times as long": "8 veces más largo",
    "4 times as long": "4 veces más largo",
    "16 times as long": "16 veces más largo",
    "2 times as long": "2 veces más largo",
    "Find Planet X's mass from a graph": "Encuentra la masa del Planeta X con una gráfica",
    "GMm ÷ r² = mv² ÷ r with v = 2πr ÷ T gives T² = (4π² ÷ GM)r³. A graph of T² against r³ is a straight line through the origin with slope 4π² ÷ GM. Record at least three orbit radii.":
      "GMm ÷ r² = mv² ÷ r con v = 2πr ÷ T da T² = (4π² ÷ GM)r³. Una gráfica de T² contra r³ es una recta que pasa por el origen con pendiente 4π² ÷ GM. Registra al menos tres radios de órbita.",
    "Orbit radii recorded: {n}.": "Radios de órbita registrados: {n}.",
    "Your best-fit line of T² against r³ has slope {s}. What is Planet X's mass?": "Tu línea de mejor ajuste de T² contra r³ tiene pendiente {s}. ¿Cuál es la masa del Planeta X?",
    "Gravity is the centripetal force for an orbit, and the satellite's mass cancels. Next, look at the forces in each kind of circular motion.":
      "La gravedad es la fuerza centrípeta de una órbita, y la masa del satélite se cancela. Ahora observa las fuerzas en cada tipo de movimiento circular.",

    // Part 5: claim, evidence and reasoning
    "A satellite's period {result} its mass.": "El periodo de un satélite {result} su masa.",
    "does not depend on": "no depende de",
    "gets longer with": "se alarga con",
    "gets shorter with": "se acorta con",
    "At r = 2.0 × 10⁷ m the timer read {t100} for the 100 kg satellite and {t1000} for the 1000 kg satellite, and on the graph of T² against r³ both satellites' points fall on {line}.":
      "A r = 2.0 × 10⁷ m el cronómetro marcó {t100} para el satélite de 100 kg y {t1000} para el satélite de 1000 kg, y en la gráfica de T² contra r³ los puntos de los dos satélites quedan sobre {line}.",
    "one line": "una sola recta",
    "two different lines": "dos rectas distintas",
    "no line at all": "ninguna recta",
    "Gravity is the only force on the satellite, so it is the {force}: GMm ÷ r² = mv² ÷ r. The satellite's mass, m, is on {sides} of this equation, so it {cancel}. The speed, from v² = GM ÷ r, and the period depend only on {only}.":
      "La gravedad es la única fuerza sobre el satélite, así que es la {force}: GMm ÷ r² = mv² ÷ r. La masa del satélite, m, está en {sides} de esta ecuación, así que {cancel}. La rapidez, con v² = GM ÷ r, y el periodo dependen solo de {only}.",
    "centripetal force": "fuerza centrípeta",
    "force that pushes it outward": "fuerza que lo empuja hacia afuera",
    "force balanced by a centrifugal force": "fuerza equilibrada por una fuerza centrífuga",
    "both sides": "los dos lados",
    "only the left side": "solo el lado izquierdo",
    "only the right side": "solo el lado derecho",
    "cancels": "se cancela",
    "counts twice": "cuenta dos veces",
    "stays in the answer": "se queda en la respuesta",
    "Planet X's mass and the orbit radius": "la masa del Planeta X y el radio de la órbita",
    "the satellite's mass": "la masa del satélite",
    "how fast the satellite was launched": "qué tan rápido se lanzó el satélite",
    "Word bank: how the period depends on the mass": "Banco de palabras: cómo depende el periodo de la masa",
    "Word bank: the 1000 kg satellite's period": "Banco de palabras: el periodo del satélite de 1000 kg",
    "Word bank: the graph": "Banco de palabras: la gráfica",
    "Word bank: what gravity is here": "Banco de palabras: qué es aquí la gravedad",
    "Word bank: where m appears": "Banco de palabras: dónde aparece m",
    "Word bank: what happens to m": "Banco de palabras: qué le pasa a m",
    "Word bank: what the period depends on": "Banco de palabras: de qué depende el periodo",
    "Gravity is the only force, and it points to the center, so it is the centripetal force. Nothing pushes the satellite outward.":
      "La gravedad es la única fuerza y apunta al centro, así que es la fuerza centrípeta. Nada empuja al satélite hacia afuera.",
    "m is in GMm ÷ r² and in mv² ÷ r: it is on both sides.": "m está en GMm ÷ r² y en mv² ÷ r: está en los dos lados.",
    "A factor on both sides of an equation cancels.": "Un factor que está en los dos lados de una ecuación se cancela.",
    "v² = GM ÷ r has no m in it: only Planet X's mass and the radius are left.": "v² = GM ÷ r no tiene m: solo quedan la masa del Planeta X y el radio.",
    "Choose how the period depends on the satellite's mass.": "Elige cómo depende el periodo de la masa del satélite.",
    "Compare your 100 kg and 1000 kg orbits at the same radius.": "Compara tus órbitas de 100 kg y de 1000 kg con el mismo radio.",
    "Use the timer's reading for the 1000 kg satellite at 2.0 × 10⁷ m.": "Usa la lectura del cronómetro para el satélite de 1000 kg a 2.0 × 10⁷ m.",
    "Look at the graph of T² against r³ in part 3: do the two satellites' points fall on one line?": "Mira la gráfica de T² contra r³ en la parte 3: ¿los puntos de los dos satélites quedan sobre una sola recta?",
    "Why doesn't a satellite's period depend on its mass?": "¿Por qué el periodo de un satélite no depende de su masa?",
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your orbit results on the bench.":
      "Arma una explicación. Toca una palabra en cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados de órbita en la mesa.",
    "Circular motion needs a net force toward the center, F_net = mv² ÷ r. A string, a track or gravity can supply it, and for an orbit the satellite's mass cancels.":
      "El movimiento circular necesita una fuerza neta hacia el centro, F_net = mv² ÷ r. Un hilo, una pista o la gravedad pueden darla, y en una órbita la masa del satélite se cancela.",

    // Copy my data
    "Whirl {n}": "Giro {n}",
    "Puck X's mass from the slope": "Masa del Disco X con la pendiente",
    "Loop run {n}": "Corrida por el rizo {n}",
    "Cart X's mass from the slope": "Masa del Carrito X con la pendiente",
    "Orbit {n}": "Órbita {n}",
    "Planet X's mass from the slope": "Masa del Planeta X con la pendiente",
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",

    // Lab check labels
    "Lab check": "Comprobación del laboratorio",
    "Question {current} of {total}": "Pregunta {current} de {total}",
    "Set up the lab": "Preparar el laboratorio",
    "The lab is set up. Follow the question and use the lab controls.":
      "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.",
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
    "Puck X's mass": "Masa del Disco X",
    "Set the hanging mass to {ch} g and the radius to {cr} cm, and start the puck. What is Puck X's mass?":
      "Pon la masa colgante en {ch} g y el radio en {cr} cm, y pon a girar el disco. ¿Cuál es la masa del Disco X?",
    "The tension is the hanging mass's weight, so multiply its mass by g = 9.8 m/s² too.":
      "La tensión es el peso de la masa colgante, así que multiplica también su masa por g = 9.8 m/s².",
    "The centripetal acceleration is v² ÷ r. Square the speed.": "La aceleración centrípeta es v² ÷ r. Eleva la rapidez al cuadrado.",
    "Change the hanging mass to kilograms first: {ch} g = {chkg} kg.": "Primero cambia la masa colgante a kilogramos: {ch} g = {chkg} kg.",
    "The light gate reads T = {T} s, so v = 2πr ÷ T = {v} m/s and the centripetal acceleration is v² ÷ r = {a} m/s². The tension, ({chkg} kg)(9.8 m/s²) = {Fn} N, is the net force, so the mass is {Fn} N ÷ {a} m/s² = {mRight}.":
      "La fotocompuerta marca T = {T} s, así que v = 2πr ÷ T = {v} m/s y la aceleración centrípeta es v² ÷ r = {a} m/s². La tensión, ({chkg} kg)(9.8 m/s²) = {Fn} N, es la fuerza neta, así que la masa es {Fn} N ÷ {a} m/s² = {mRight}.",
    "Speed at the top": "Rapidez en la parte más alta",
    "Set the release height to {chh} cm. Use energy: how fast is Cart X going at the top of the loop, 0.600 m above the floor?":
      "Pon la altura de salida en {chh} cm. Usa la energía: ¿qué tan rápido va el Carrito X en la parte más alta del rizo, a 0.600 m sobre el piso?",
    "That is the speed at the bottom of the loop. At the top the cart is 2R = 0.600 m above the floor.":
      "Esa es la rapidez en la parte más baja del rizo. En la parte más alta el carrito está a 2R = 0.600 m sobre el piso.",
    "mgh = mg(2R) + ½mv², so v = √(2g(h − 2R)) = √(2(9.8 m/s²)({dh} m)) = {vRight}. Let Cart X go: the speed gate reads {vg} m/s.":
      "mgh = mg(2R) + ½mv², así que v = √(2g(h − 2R)) = √(2(9.8 m/s²)({dh} m)) = {vRight}. Suelta el Carrito X: el sensor de rapidez marca {vg} m/s.",
    "Cart X's mass": "Masa del Carrito X",
    "Let Cart X go from {chh} cm. At the top the speed gate reads its speed and the force sensor reads the normal force. What is Cart X's mass?":
      "Suelta el Carrito X desde {chh} cm. En la parte más alta, el sensor de rapidez lee su rapidez y el sensor de fuerza lee la fuerza normal. ¿Cuál es la masa del Carrito X?",
    "The normal force and the weight both point toward the center: N + mg = mv² ÷ R, so m = N ÷ (v² ÷ R − g). Subtract g.":
      "La fuerza normal y el peso apuntan hacia el centro: N + mg = mv² ÷ R, así que m = N ÷ (v² ÷ R − g). Resta g.",
    "The normal force is not the weight. At the top N + mg = mv² ÷ R.": "La fuerza normal no es el peso. En la parte más alta N + mg = mv² ÷ R.",
    "The speed gate reads {vg} m/s and the force sensor reads N = {N} N. N + mg = mv² ÷ R gives m = N ÷ (v² ÷ R − g) = {N} N ÷ (({vg} m/s)² ÷ 0.300 m − 9.8 m/s²) = {mcRight}.":
      "El sensor de rapidez marca {vg} m/s y el sensor de fuerza marca N = {N} N. N + mg = mv² ÷ R da m = N ÷ (v² ÷ R − g) = {N} N ÷ (({vg} m/s)² ÷ 0.300 m − 9.8 m/s²) = {mcRight}.",
    "Planet X's mass": "Masa del Planeta X",
    "Set the orbit radius to {co} × 10⁷ m and put the 100 kg satellite in orbit. What is Planet X's mass?":
      "Pon el radio de la órbita en {co} × 10⁷ m y pon en órbita el satélite de 100 kg. ¿Cuál es la masa del Planeta X?",
    "The timer reads hours. Change the period to seconds first: 1 h = 3600 s.":
      "El cronómetro marca horas. Primero cambia el periodo a segundos: 1 h = 3600 s.",
    "GMm ÷ r² = mv² ÷ r with v = 2πr ÷ T gives M = 4π²r³ ÷ (GT²). Keep the 4π².":
      "GMm ÷ r² = mv² ÷ r con v = 2πr ÷ T da M = 4π²r³ ÷ (GT²). No quites el 4π².",
    "GMm ÷ r² = mv² ÷ r with v = 2πr ÷ T gives M = 4π²r³ ÷ (GT²). The radius is cubed.":
      "GMm ÷ r² = mv² ÷ r con v = 2πr ÷ T da M = 4π²r³ ÷ (GT²). El radio va al cubo.",
    "The timer reads T = {Th} h = {Ts} s. GMm ÷ r² = mv² ÷ r with v = 2πr ÷ T gives M = 4π²r³ ÷ (GT²) = 4π²({co} × 10⁷ m)³ ÷ ((6.67 × 10⁻¹¹ N·m²/kg²)({Ts} s)²) = {pRight}.":
      "El cronómetro marca T = {Th} h = {Ts} s. GMm ÷ r² = mv² ÷ r con v = 2πr ÷ T da M = 4π²r³ ÷ (GT²) = 4π²({co} × 10⁷ m)³ ÷ ((6.67 × 10⁻¹¹ N·m²/kg²)({Ts} s)²) = {pRight}.",
    "Period at twice the radius": "Periodo al doble del radio",
    "Use the same orbit. Another satellite circles Planet X at twice that radius, {co2} × 10⁷ m. What is its period?":
      "Usa la misma órbita. Otro satélite gira alrededor del Planeta X al doble de ese radio, {co2} × 10⁷ m. ¿Cuál es su periodo?",
    "Twice the radius means a longer path and a slower speed. T² grows with r³, so T grows by 2√2, not 2.":
      "El doble del radio significa un camino más largo y una rapidez menor. T² crece con r³, así que T crece 2√2 veces, no 2.",
    "T² grows with r³, not T with r²: 2³ = 8 times T², so 2√2 times T.": "T² crece con r³, no T con r²: 2³ = 8 veces T², así que 2√2 veces T.",
    "T² grows with r³, so twice the radius gives 2³ = 8 times T², and T is √8 = 2√2, about 2.83 times as long: 2.83 × {Th} h = {kRight}.":
      "T² crece con r³, así que el doble del radio da 2³ = 8 veces T², y T es √8 = 2√2, cerca de 2.83 veces más largo: 2.83 × {Th} h = {kRight}."
  };
  const copy = Object.freeze({title: "Circular Motion and Gravity Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no period, speed or force is written here. Each wrong choice is a common mistake. setup is the part and
  // settings the question needs. The question ids and titles are also the completion code's stat keys and labels (CGLC).
  // The shared runner shows plain text, so the questions write words where the page writes m_h or a_c.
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
      {id: "puck", title: "Puck X's mass", setup: {part: 1, hang: "ch", r: "cr"},
        question: "Set the hanging mass to {ch} g and the radius to {cr} cm, and start the puck. What is Puck X's mass?",
        choices: [["right", "{mRight}", null], ["nog", "{mNog}", "nog"], ["nosq", "{mNosq}", "nosq"], ["grams", "{mGrams}", "grams"]],
        feedback: {
          nog: "The tension is the hanging mass's weight, so multiply its mass by g = 9.8 m/s² too.",
          nosq: "The centripetal acceleration is v² ÷ r. Square the speed.",
          grams: "Change the hanging mass to kilograms first: {ch} g = {chkg} kg."
        },
        explanation: "The light gate reads T = {T} s, so v = 2πr ÷ T = {v} m/s and the centripetal acceleration is v² ÷ r = {a} m/s². The tension, ({chkg} kg)(9.8 m/s²) = {Fn} N, is the net force, so the mass is {Fn} N ÷ {a} m/s² = {mRight}."},
      {id: "speed", title: "Speed at the top", setup: {part: 2, h: "chh"},
        question: "Set the release height to {chh} cm. Use energy: how fast is Cart X going at the top of the loop, 0.600 m above the floor?",
        choices: [["right", "{vRight}", null], ["full", "{vFull}", "full"], ["oneR", "{vOneR}", "oneR"], ["nohalf", "{vNohalf}", "nohalf"]],
        feedback: {
          full: "That is the speed at the bottom of the loop. At the top the cart is 2R = 0.600 m above the floor.",
          oneR: "The top of the loop is 2R above the floor, not R.",
          nohalf: "mgΔh = ½mv², so v² = 2gΔh. Keep the 2."
        },
        explanation: "mgh = mg(2R) + ½mv², so v = √(2g(h − 2R)) = √(2(9.8 m/s²)({dh} m)) = {vRight}. Let Cart X go: the speed gate reads {vg} m/s."},
      {id: "cart", title: "Cart X's mass", setup: {part: 2, h: "chh"},
        question: "Let Cart X go from {chh} cm. At the top the speed gate reads its speed and the force sensor reads the normal force. What is Cart X's mass?",
        choices: [["right", "{mcRight}", null], ["plus", "{mcPlus}", "plus"], ["nog", "{mcNog}", "nog"], ["weight", "{mcWeight}", "weight"]],
        feedback: {
          plus: "The normal force and the weight both point toward the center: N + mg = mv² ÷ R, so m = N ÷ (v² ÷ R − g). Subtract g.",
          nog: "Gravity also pulls toward the center at the top: N + mg = mv² ÷ R. Do not leave out mg.",
          weight: "The normal force is not the weight. At the top N + mg = mv² ÷ R."
        },
        explanation: "The speed gate reads {vg} m/s and the force sensor reads N = {N} N. N + mg = mv² ÷ R gives m = N ÷ (v² ÷ R − g) = {N} N ÷ (({vg} m/s)² ÷ 0.300 m − 9.8 m/s²) = {mcRight}."},
      {id: "planet", title: "Planet X's mass", setup: {part: 3, orbit: "co", sat: 100},
        question: "Set the orbit radius to {co} × 10⁷ m and put the 100 kg satellite in orbit. What is Planet X's mass?",
        choices: [["right", "{pRight}", null], ["hours", "{pHours}", "hours"], ["nopi", "{pNopi}", "nopi"], ["r2", "{pR2}", "r2"]],
        feedback: {
          hours: "The timer reads hours. Change the period to seconds first: 1 h = 3600 s.",
          nopi: "GMm ÷ r² = mv² ÷ r with v = 2πr ÷ T gives M = 4π²r³ ÷ (GT²). Keep the 4π².",
          r2: "GMm ÷ r² = mv² ÷ r with v = 2πr ÷ T gives M = 4π²r³ ÷ (GT²). The radius is cubed."
        },
        explanation: "The timer reads T = {Th} h = {Ts} s. GMm ÷ r² = mv² ÷ r with v = 2πr ÷ T gives M = 4π²r³ ÷ (GT²) = 4π²({co} × 10⁷ m)³ ÷ ((6.67 × 10⁻¹¹ N·m²/kg²)({Ts} s)²) = {pRight}."},
      {id: "kepler", title: "Period at twice the radius", setup: {part: 3, orbit: "co", sat: 100},
        question: "Use the same orbit. Another satellite circles Planet X at twice that radius, {co2} × 10⁷ m. What is its period?",
        choices: [["right", "{kRight}", null], ["double", "{kDouble}", "double"], ["quad", "{kQuad}", "quad"], ["root", "{kRoot}", "root"]],
        feedback: {
          double: "Twice the radius means a longer path and a slower speed. T² grows with r³, so T grows by 2√2, not 2.",
          quad: "T² grows with r³, not T with r²: 2³ = 8 times T², so 2√2 times T.",
          root: "T grows faster than r, not more slowly: T² grows with r³."
        },
        explanation: "T² grows with r³, so twice the radius gives 2³ = 8 times T², and T is √8 = 2√2, about 2.83 times as long: 2.83 × {Th} h = {kRight}."}
    ]
  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="circular-gravity-lab"]');
  if (root) root.addEventListener("zsa-cg:request-data", event => event.detail.receive(api));
}());
