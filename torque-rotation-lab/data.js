(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lessons 5.3 to 5.6 and 6.5: torca,
  // brazo de palanca, pivote, centro de masa, inercia rotacional, aceleración angular, regla de un metro, polea,
  // tensión, rampa, aro, esfera sólida, rodar sin deslizar, energía cinética rotacional, pendiente, línea de mejor
  // ajuste, fotocompuerta, sensor de rapidez, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo.
  // New terms (carrete, masa colgante, masas móviles, esfera hueca, cilindro sólido, nivel de burbuja, tope, rotor,
  // Masa X, Objeto X) are in SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units stay as
  // written (g, kg, cm, m, s, m/s, m/s², rad/s², N·m, kg·m²).
  const es = {
    // Page, header and dialogs
    "Torque and Rotation Lab": "Laboratorio de torca y rotación",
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
    "Balance a meter stick on a pivot, spin a rotor with a falling mass and race rolling objects down a ramp.":
      "Equilibra una regla de un metro sobre un pivote, haz girar un rotor con una masa que cae y organiza una carrera de objetos que ruedan por una rampa.",
    "Part 1: Balance the meter stick to find Mass X, then move the pivot and find the mass of the stick itself.":
      "Parte 1: Equilibra la regla de un metro para encontrar la Masa X y luego mueve el pivote y encuentra la masa de la propia regla.",
    "Part 2: Time a falling mass that spins a rotor, work out a, α and τ, and find the rotor's rotational inertia from a graph.":
      "Parte 2: Mide el tiempo de caída de una masa que hace girar un rotor, calcula a, α y τ, y encuentra la inercia rotacional del rotor con una gráfica.",
    "Part 3: Race a solid sphere, a solid cylinder, a hoop and Object X, graph v² against h and find what Object X is.":
      "Parte 3: Haz competir una esfera sólida, un cilindro sólido, un aro y el Objeto X, grafica v² contra h y descubre qué es el Objeto X.",
    "Part 4: Build a claim, evidence and reasoning for why the hoop reaches the bottom last.":
      "Parte 4: Arma una afirmación, evidencia y razonamiento sobre por qué el aro llega al final al último.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same Mass X and Object X.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir la misma Masa X y el mismo Objeto X.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "The meter stick is uniform, so its weight acts at its center, the 50 cm mark. The pivot has no friction, and g = 9.8 m/s², as on the lesson's equation sheet.":
      "La regla de un metro es uniforme, así que su peso actúa en su centro, la marca de 50 cm. El pivote no tiene fricción, y g = 9.8 m/s², como en la hoja de ecuaciones de la lección.",
    "Out of balance, the stick tips until it rests on a stop. On the screen it swings a little before it settles, so a change is easy to see.":
      "Si no está en equilibrio, la regla se inclina hasta apoyarse en un tope. En la pantalla oscila un poco antes de quedarse quieta, para que un cambio se vea bien.",
    "The rotor's axle and the pulley have no friction, and the string does not stretch. The timer reads the fall time with a small reading error, at most 0.5%, so the points scatter a little around the line.":
      "El eje del rotor y la polea no tienen fricción, y la cuerda no se estira. El cronómetro lee el tiempo de caída con un pequeño error de lectura, de 0.5% como máximo, así que los puntos se dispersan un poco alrededor de la línea.",
    "The objects roll without slipping and without rolling friction. The speed gate reads with a small error, at most 1%. The race plays at real speed.":
      "Los objetos ruedan sin deslizar y sin fricción de rodadura. El sensor de rapidez lee con un pequeño error, de 1% como máximo. La carrera se muestra a velocidad real.",
    "Each run comes from a run number (a seed), so the same run number always gives the same Mass X, meter stick, rotor and Object X.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da la misma Masa X, la misma regla, el mismo rotor y el mismo Objeto X.",
    "All activities": "Todas las actividades",

    // Run bar and progress track
    "Run number {n}": "Número de ensayo {n}",
    "Every run has its own Mass X, meter stick, rotor and Object X.": "Cada ensayo tiene su propia Masa X, su propia regla de un metro, su propio rotor y su propio Objeto X.",
    "A new run gives a new Mass X, meter stick, rotor and Object X, and clears your trials and answers. Start a new run?":
      "Un ensayo nuevo da una Masa X, una regla, un rotor y un Objeto X nuevos, y borra tus pruebas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. Mass X, the meter stick, the rotor and Object X are new, and your trials and answers are cleared.":
      "Ensayo nuevo. La Masa X, la regla de un metro, el rotor y el Objeto X son nuevos, y se borraron tus pruebas y respuestas.",
    "Balance": "Equilibrio",
    "Spin": "Giro",
    "Roll": "Rodar",
    "Explain it": "Explícalo",
    "(done)": "(terminada)",
    "Part {n} of 4": "Parte {n} de 4",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Go on to {part}": "Sigue con {part}",
    "Your results": "Tus resultados",

    // Names
    "Solid sphere": "Esfera sólida",
    "Solid cylinder": "Cilindro sólido",
    "Hollow sphere": "Esfera hueca",
    "Hoop": "Aro",
    "Object X": "Objeto X",
    "Mass X": "Masa X",
    "A solid sphere (I = 2/5 mR²)": "Una esfera sólida (I = 2/5 mR²)",
    "A solid cylinder (I = 1/2 mR²)": "Un cilindro sólido (I = 1/2 mR²)",
    "A hollow sphere (I = 2/3 mR²)": "Una esfera hueca (I = 2/3 mR²)",
    "A hoop (I = mR²)": "Un aro (I = mR²)",

    // The balance bench
    "Balance bench": "Mesa del equilibrio",
    "The left end is down.": "El extremo izquierdo está abajo.",
    "The stick is level.": "La regla está nivelada.",
    "The right end is down.": "El extremo derecho está abajo.",
    "A meter stick rests on a pivot at the 50 cm mark. Mass X hangs at the 20 cm mark, and a 100 g mass hangs at the {p} cm mark.":
      "Una regla de un metro descansa sobre un pivote en la marca de 50 cm. La Masa X cuelga en la marca de 20 cm, y una masa de 100 g cuelga en la marca de {p} cm.",
    "A meter stick rests on a pivot at the 30 cm mark. Its own weight acts at its center, the 50 cm mark. A 200 g mass hangs at the {p} cm mark.":
      "Una regla de un metro descansa sobre un pivote en la marca de 30 cm. Su propio peso actúa en su centro, la marca de 50 cm. Una masa de 200 g cuelga en la marca de {p} cm.",
    "Setup A: find Mass X": "Montaje A: encuentra la Masa X",
    "Setup B: find the stick's mass": "Montaje B: encuentra la masa de la regla",
    "Pivot": "Pivote",
    "weight of the stick": "peso de la regla",
    "Pivot at the {pivot} cm mark. The {m} g mass hangs at the {p} cm mark.": "Pivote en la marca de {pivot} cm. La masa de {m} g cuelga en la marca de {p} cm.",
    "Setup": "Montaje",
    "A: find Mass X": "A: encuentra la Masa X",
    "B: find the stick's mass": "B: encuentra la masa de la regla",
    "Move the {m} g mass (or drag it)": "Mueve la masa de {m} g (o arrástrala)",
    "5 cm left": "5 cm a la izquierda",
    "1 cm left": "1 cm a la izquierda",
    "1 cm right": "1 cm a la derecha",
    "5 cm right": "5 cm a la derecha",
    "Balance results": "Resultados del equilibrio",
    "Known mass": "Masa conocida",
    "Known mass at": "Masa conocida en",
    "Other side": "Otro lado",
    "No balances yet.": "Todavía no hay equilibrios.",
    "Mass X at 20 cm": "Masa X en 20 cm",
    "The stick's center at 50 cm": "El centro de la regla en 50 cm",
    "The bubble level on top of the stick shows when it is level: the bubble sits in the middle.": "El nivel de burbuja sobre la regla muestra cuándo está nivelada: la burbuja queda en medio.",
    "The stick is not level yet. Move the mass until the bubble sits in the middle.": "La regla todavía no está nivelada. Mueve la masa hasta que la burbuja quede en medio.",
    "That balance is already in the table.": "Ese equilibrio ya está en la tabla.",
    "Balance recorded: the {m} g mass at the {p} cm mark.": "Equilibrio registrado: la masa de {m} g en la marca de {p} cm.",
    "Record balance": "Registrar el equilibrio",

    // The spin bench
    "Spin bench": "Mesa del giro",
    "A rotor turns on a vertical axle. Two 100 g masses slide on its arm, {R} cm from the axle. A string wound on its spool runs over a pulley to a {m} g hanging mass, 0.500 m above a light gate.":
      "Un rotor gira sobre un eje vertical. Dos masas de 100 g se deslizan sobre su brazo, a {R} cm del eje. Una cuerda enrollada en su carrete pasa por una polea hasta una masa colgante de {m} g, 0.500 m arriba de una fotocompuerta.",
    "The mass fell 0.500 m in {t} s.": "La masa cayó 0.500 m en {t} s.",
    "Pulley": "Polea",
    "Light gate": "Fotocompuerta",
    "Spool, r = 3.0 cm": "Carrete, r = 3.0 cm",
    "Timer": "Cronómetro",
    "from rest": "desde el reposo",
    "Released. The timer runs until the mass reaches the light gate.": "Masa soltada. El cronómetro corre hasta que la masa llega a la fotocompuerta.",
    "The mass fell 0.500 m in t = {t} s.": "La masa cayó 0.500 m en t = {t} s.",
    "Hanging mass: m = {m} g. Sliding masses: R = {R} cm from the axle.": "Masa colgante: m = {m} g. Masas móviles: R = {R} cm del eje.",
    "Fall time: t = {t} s over 0.500 m.": "Tiempo de caída: t = {t} s en 0.500 m.",
    "Fall time: release the mass to time it.": "Tiempo de caída: suelta la masa para medirlo.",
    "Hanging mass, m (g)": "Masa colgante, m (g)",
    "Hanging mass {m} g": "Masa colgante de {m} g",
    "Sliding masses from the axle, R (cm)": "Masas móviles desde el eje, R (cm)",
    "Sliding masses {R} cm from the axle": "Masas móviles a {R} cm del eje",
    "Falling": "Cayendo",
    "Release the mass": "Soltar la masa",
    "Spin trials": "Pruebas de giro",
    "Trial": "Prueba",
    "No trials yet.": "Todavía no hay pruebas.",
    "The a, α and τ columns fill in when steps 1 to 3 of part 2 are right.": "Las columnas a, α y τ se llenan cuando los pasos 1 a 3 de la parte 2 estén correctos.",
    "Release the mass first, so the timer can time the fall.": "Primero suelta la masa, para que el cronómetro mida la caída.",
    "That trial is already in the table (trial {n}).": "Esa prueba ya está en la tabla (prueba {n}).",
    "The table is full. Start a new run to clear it.": "La tabla está llena. Empieza un ensayo nuevo para borrarla.",
    "Trial {n} recorded.": "Prueba {n} registrada.",
    "Record this trial": "Registrar esta prueba",

    // The ramp bench
    "Ramp bench": "Mesa de la rampa",
    "{a} and {b} (a tie)": "{a} y {b} (empate)",
    "Speed gate: solid sphere {sphere}, solid cylinder {cylinder}, hoop {hoop}, Object X {x}.":
      "Sensor de rapidez: esfera sólida {sphere}, cilindro sólido {cylinder}, aro {hoop}, Objeto X {x}.",
    "Four objects roll from rest down a ramp 1.50 m long that starts {h} cm above its bottom: a solid sphere, a solid cylinder, a hoop and Object X, a sealed can.":
      "Cuatro objetos ruedan desde el reposo por una rampa de 1.50 m de largo que empieza {h} cm arriba de su base: una esfera sólida, un cilindro sólido, un aro y el Objeto X, una lata sellada.",
    "Order at the bottom: {order}.": "Orden de llegada abajo: {order}.",
    "Speed gate at the bottom of the ramp": "Sensor de rapidez al pie de la rampa",
    "And they're off. Watch which one reaches the bottom first.": "¡Arrancan! Observa cuál llega primero abajo.",
    "Ramp height: h = {h} cm = {m} m. The ramp is 1.50 m long.": "Altura de la rampa: h = {h} cm = {m} m. La rampa mide 1.50 m de largo.",
    "Start the race to read the speeds.": "Empieza la carrera para leer las rapideces.",
    "Ramp height, h (cm)": "Altura de la rampa, h (cm)",
    "Ramp height {h} cm": "Altura de la rampa {h} cm",
    "Racing": "En carrera",
    "Start the race": "Empezar la carrera",
    "Ramp trials": "Pruebas en la rampa",
    "Ramp trials: speed at the bottom (m/s)": "Pruebas en la rampa: rapidez al pie (m/s)",
    "Height (m)": "Altura (m)",
    "Start the race first, so the speed gate can read each object.": "Primero empieza la carrera, para que el sensor de rapidez lea cada objeto.",
    "That height is already in the table.": "Esa altura ya está en la tabla.",
    "Height {h} cm recorded.": "Altura de {h} cm registrada.",
    "Record this height": "Registrar esta altura",

    // Graphs
    "slope {s}": "pendiente {s}",
    "R = {R} cm": "R = {R} cm",
    "No points yet. Record trials on the rotor to plot them.": "Todavía no hay puntos. Registra pruebas en el rotor para graficarlas.",
    "The points appear when steps 1 to 3 of part 2 are right.": "Los puntos aparecen cuando los pasos 1 a 3 de la parte 2 estén correctos.",
    "{n} points of α against τ. At each radius the points lie on a straight line through the origin.":
      "{n} puntos de α contra τ. En cada radio los puntos quedan sobre una recta que pasa por el origen.",
    "At R = 15 cm the best-fit line has slope {s}.": "En R = 15 cm la línea de mejor ajuste tiene pendiente {s}.",
    "Graph: α against τ": "Gráfica: α contra τ",
    "Torque from the string, τ (N·m)": "Torca de la cuerda, τ (N·m)",
    "Angular acceleration, α (rad/s²)": "Aceleración angular, α (rad/s²)",
    "No points yet. Record heights on the ramp to plot them.": "Todavía no hay puntos. Registra alturas en la rampa para graficarlas.",
    "{n} heights. For each object, v² against h is a straight line through the origin. The solid sphere's line is steepest and the hoop's is the least steep.":
      "{n} alturas. Para cada objeto, v² contra h es una recta que pasa por el origen. La recta de la esfera sólida es la más inclinada y la del aro la menos inclinada.",
    "Object X's best-fit line has slope {s}.": "La línea de mejor ajuste del Objeto X tiene pendiente {s}.",
    "Graph: v² against h": "Gráfica: v² contra h",
    "Ramp height, h (m)": "Altura de la rampa, h (m)",
    "v² (m²/s²)": "v² (m²/s²)",

    // Part 1
    "Right. Level means the torques balance: (100 g)({d} cm) = X(30 cm), so X = {value}.":
      "Correcto. Nivelada significa que las torcas se equilibran: (100 g)({d} cm) = X(30 cm), así que X = {value}.",
    "Each mass goes with its own distance from the pivot: (100 g)({d} cm) = X(30 cm). The mass nearer the pivot is the heavier one.":
      "Cada masa va con su propia distancia al pivote: (100 g)({d} cm) = X(30 cm). La masa más cercana al pivote es la más pesada.",
    "Lever arms are measured from the pivot, not from the 0 end of the stick. Mass X is 30 cm from the pivot, and the 100 g mass is {d} cm from it.":
      "Los brazos de palanca se miden desde el pivote, no desde el extremo 0 de la regla. La Masa X está a 30 cm del pivote, y la masa de 100 g está a {d} cm.",
    "A level stick means equal torques, not equal masses. The 100 g mass is not as far from the pivot as Mass X is.":
      "Una regla nivelada significa torcas iguales, no masas iguales. La masa de 100 g no está tan lejos del pivote como la Masa X.",
    "Right. τ = mgd = ({kg})(9.8 m/s²)(0.300 m) = {value}. The 100 g mass makes the same torque the other way.":
      "Correcto. τ = mgd = ({kg})(9.8 m/s²)(0.300 m) = {value}. La masa de 100 g produce la misma torca en sentido contrario.",
    "Change the lever arm to meters first: 30 cm = 0.300 m.": "Primero convierte el brazo de palanca a metros: 30 cm = 0.300 m.",
    "Torque comes from a force. The force is the weight, mg: multiply by g = 9.8 m/s² too.": "La torca viene de una fuerza. La fuerza es el peso, mg: multiplica también por g = 9.8 m/s².",
    "The lever arm is the distance from the pivot, 50 − 20 = 30 cm, not the 20 cm mark.": "El brazo de palanca es la distancia al pivote, 50 − 20 = 30 cm, no la marca de 20 cm.",
    "Right. The stick's weight acts at its center, the 50 cm mark, right over the pivot. Its lever arm is zero, so its torque is zero.":
      "Correcto. El peso de la regla actúa en su centro, la marca de 50 cm, justo sobre el pivote. Su brazo de palanca es cero, así que su torca es cero.",
    "The stick is not light next to these masses. Its torque is zero for another reason: look at where its weight acts.":
      "La regla no es ligera junto a estas masas. Su torca es cero por otra razón: fíjate dónde actúa su peso.",
    "Torque depends on where a force acts. The whole weight of the stick acts at one point, its center of mass.":
      "La torca depende de dónde actúa una fuerza. Todo el peso de la regla actúa en un punto, su centro de masa.",
    "Any force with a lever arm makes a torque, the stick's own weight too. Setup B shows it.":
      "Cualquier fuerza con brazo de palanca produce una torca, también el propio peso de la regla. El montaje B lo muestra.",
    "Right. The stick's weight acts at its center, 20 cm from the pivot: (200 g)({d} cm) = M(20 cm), so M = {value}.":
      "Correcto. El peso de la regla actúa en su centro, a 20 cm del pivote: (200 g)({d} cm) = M(20 cm), así que M = {value}.",
    "The weight acts at the 50 cm mark, and the lever arm is measured from the pivot at 30 cm: 50 − 30 = 20 cm.":
      "El peso actúa en la marca de 50 cm, y el brazo de palanca se mide desde el pivote en 30 cm: 50 − 30 = 20 cm.",
    "The lever arm of the stick's weight is the distance from the pivot to the center, 50 − 30 = 20 cm, not 30 cm.":
      "El brazo de palanca del peso de la regla es la distancia del pivote al centro, 50 − 30 = 20 cm, no 30 cm.",
    "Each force goes with its own distance from the pivot: (200 g)({d} cm) = M(20 cm).": "Cada fuerza va con su propia distancia al pivote: (200 g)({d} cm) = M(20 cm).",
    "A meter stick rests on a pivot. Slide a mass along the stick until the stick is level: then the torques on the two sides balance, m₁d₁ = m₂d₂, with each distance measured from the pivot.":
      "Una regla de un metro descansa sobre un pivote. Desliza una masa por la regla hasta que quede nivelada: entonces las torcas de los dos lados se equilibran, m₁d₁ = m₂d₂, con cada distancia medida desde el pivote.",
    "Setup A: find Mass X. Setup B: move the pivot to the 30 cm mark and find the mass of the stick itself.":
      "Montaje A: encuentra la Masa X. Montaje B: mueve el pivote a la marca de 30 cm y encuentra la masa de la propia regla.",
    "Balance setup A and record it to open the questions.": "Equilibra el montaje A y regístralo para abrir las preguntas.",
    "Pivot at 50 cm": "Pivote en 50 cm",
    "100 g at {p} cm": "100 g en {p} cm",
    "The stick was level with the 100 g mass at the {p} cm mark. What is Mass X?": "La regla quedó nivelada con la masa de 100 g en la marca de {p} cm. ¿Cuánto vale la Masa X?",
    "How big is the torque of Mass X about the pivot? Use g = 9.8 m/s².": "¿Qué tan grande es la torca de la Masa X respecto al pivote? Usa g = 9.8 m/s².",
    "The next question opens when Mass X is right.": "La siguiente pregunta se abre cuando la Masa X esté correcta.",
    "In setup A, why can you leave out the weight of the stick itself?": "En el montaje A, ¿por qué puedes dejar fuera el peso de la propia regla?",
    "It acts at the pivot, so its lever arm is zero.": "Actúa en el pivote, así que su brazo de palanca es cero.",
    "The stick is too light to matter.": "La regla es demasiado ligera para importar.",
    "Its weight pulls down on both sides, so it cancels.": "Su peso jala hacia abajo de los dos lados, así que se cancela.",
    "Only hanging masses make torques.": "Solo las masas que cuelgan producen torcas.",
    "Find the mass of the meter stick": "Encuentra la masa de la regla de un metro",
    "Move the pivot to the 30 cm mark. Now the stick's own weight, at its center, makes a torque. Balance it with the 200 g mass on the short side.":
      "Mueve el pivote a la marca de 30 cm. Ahora el propio peso de la regla, en su centro, produce una torca. Equilíbrala con la masa de 200 g del lado corto.",
    "Choose setup B": "Elegir el montaje B",
    "Balance setup B and record it to open this question.": "Equilibra el montaje B y regístralo para abrir esta pregunta.",
    "Pivot at 30 cm": "Pivote en 30 cm",
    "Center of the stick at 50 cm": "Centro de la regla en 50 cm",
    "200 g at {p} cm": "200 g en {p} cm",
    "The stick was level with the 200 g mass at the {p} cm mark. What is the mass of the meter stick?":
      "La regla quedó nivelada con la masa de 200 g en la marca de {p} cm. ¿Cuál es la masa de la regla de un metro?",
    "Balanced torques keep a stick from turning. Next, find out what an unbalanced torque does: it gives angular acceleration.":
      "Las torcas equilibradas evitan que una regla gire. Ahora descubre qué hace una torca no equilibrada: produce aceleración angular.",

    // Part 2
    "Right. From rest, h = ½at², so a = 2h ÷ t² = 2(0.500 m) ÷ ({t} s)² = {value}.": "Correcto. Desde el reposo, h = ½at², así que a = 2h ÷ t² = 2(0.500 m) ÷ ({t} s)² = {value}.",
    "From rest, h = ½at². Solve for a: a = 2h ÷ t², not h ÷ t².": "Desde el reposo, h = ½at². Despeja a: a = 2h ÷ t², no h ÷ t².",
    "Square the time: a = 2h ÷ t².": "Eleva el tiempo al cuadrado: a = 2h ÷ t².",
    "That is t² ÷ 2h, upside down. Acceleration is 2h ÷ t².": "Eso es t² ÷ 2h, al revés. La aceleración es 2h ÷ t².",
    "Right. The string unwinds from the spool's edge, so a = αr and α = a ÷ r = {a} ÷ 0.030 m = {value}.":
      "Correcto. La cuerda se desenrolla del borde del carrete, así que a = αr y α = a ÷ r = {a} ÷ 0.030 m = {value}.",
    "a = αr, so α = a ÷ r. Divide by the radius, do not multiply.": "a = αr, así que α = a ÷ r. Divide entre el radio, no multipliques.",
    "Use the spool's radius, 0.030 m, not its diameter.": "Usa el radio del carrete, 0.030 m, no su diámetro.",
    "a is in m/s² and α is in rad/s². Divide a by the spool's radius, 0.030 m.": "a está en m/s² y α en rad/s². Divide a entre el radio del carrete, 0.030 m.",
    "Right. The falling mass speeds up, so the string pulls less than its weight: T = m(g − a), and τ = Tr = (0.060 kg)(9.8 − {a})(0.030 m) = {value}.":
      "Correcto. La masa que cae se acelera, así que la cuerda jala menos que su peso: T = m(g − a), y τ = Tr = (0.060 kg)(9.8 − {a})(0.030 m) = {value}.",
    "That is the tension, a force in newtons. Torque is the force times the lever arm: multiply by r = 0.030 m.":
      "Esa es la tensión, una fuerza en newtons. La torca es la fuerza por el brazo de palanca: multiplica por r = 0.030 m.",
    "The string pulls at the edge of the spool, 0.030 m from the axle: use the radius, not the diameter.":
      "La cuerda jala en el borde del carrete, a 0.030 m del eje: usa el radio, no el diámetro.",
    "Change the mass to kilograms first: 60 g = 0.060 kg.": "Primero convierte la masa a kilogramos: 60 g = 0.060 kg.",
    "Right. Newton's second law in rotational form: α = τ ÷ I. The slope of α against τ is 1 ÷ I, so I = 1 ÷ {slope} = {value}.":
      "Correcto. La segunda ley de Newton en forma rotacional: α = τ ÷ I. La pendiente de α contra τ es 1 ÷ I, así que I = 1 ÷ {slope} = {value}.",
    "That is the slope itself. The slope of α against τ is 1 ÷ I, so I is 1 ÷ slope.": "Esa es la pendiente misma. La pendiente de α contra τ es 1 ÷ I, así que I es 1 ÷ pendiente.",
    "That is only the two sliding masses, 2MR². The arm, the axle and the spool add rotational inertia too, and the graph measures all of it.":
      "Eso es solo de las dos masas móviles, 2MR². El brazo, el eje y el carrete también suman inercia rotacional, y la gráfica la mide toda.",
    "That is mr² for the hanging mass. The graph measures the rotor's own rotational inertia.": "Eso es mr² de la masa colgante. La gráfica mide la inercia rotacional del propio rotor.",
    "Right. Mass farther from the axle means more rotational inertia, so the same torque gives less angular acceleration, and the fall takes longer. Try it: 60 g at 20 cm.":
      "Correcto. Masa más lejos del eje significa más inercia rotacional, así que la misma torca da menos aceleración angular, y la caída tarda más. Pruébalo: 60 g en 20 cm.",
    "The same masses farther out are harder to spin, not easier: I goes with R². Try 60 g at 20 cm.":
      "Las mismas masas más lejos son más difíciles de girar, no más fáciles: I va con R². Prueba 60 g en 20 cm.",
    "The sliding masses do not change, but their distance does, and I depends on R². Try 60 g at 20 cm.":
      "Las masas móviles no cambian, pero su distancia sí, e I depende de R². Prueba 60 g en 20 cm.",
    "R grows by 4/3, but I = I₀ + 2MR² does not, and the fall time follows √I, not R. Try 60 g at 20 cm.":
      "R crece 4/3, pero I = I₀ + 2MR² no, y el tiempo de caída sigue a √I, no a R. Prueba 60 g en 20 cm.",
    "A hanging mass falls and pulls a string wound on the rotor's spool. The string's torque gives the rotor an angular acceleration. Release the mass and time its fall of 0.500 m.":
      "Una masa colgante cae y jala una cuerda enrollada en el carrete del rotor. La torca de la cuerda le da al rotor una aceleración angular. Suelta la masa y mide el tiempo de su caída de 0.500 m.",
    "Record the 60 g, 15 cm trial for steps 1 to 3. Then record at least three hanging masses at R = 15 cm for the graph.":
      "Registra la prueba de 60 g y 15 cm para los pasos 1 a 3. Luego registra al menos tres masas colgantes en R = 15 cm para la gráfica.",
    "Set 60 g and 15 cm": "Poner 60 g y 15 cm",
    "Trials recorded: {n}.": "Pruebas registradas: {n}.",
    "Record the 60 g, 15 cm trial to open steps 1 to 3.": "Registra la prueba de 60 g y 15 cm para abrir los pasos 1 a 3.",
    "Step 1. The mass fell 0.500 m from rest in {t} s. What is its acceleration, a?": "Paso 1. La masa cayó 0.500 m desde el reposo en {t} s. ¿Cuál es su aceleración, a?",
    "Step 2 opens when step 1 is right.": "El paso 2 se abre cuando el paso 1 esté correcto.",
    "Step 2. The string unwinds from the spool, r = 0.030 m. What is the rotor's angular acceleration, α?":
      "Paso 2. La cuerda se desenrolla del carrete, r = 0.030 m. ¿Cuál es la aceleración angular del rotor, α?",
    "Step 3 opens when step 2 is right.": "El paso 3 se abre cuando el paso 2 esté correcto.",
    "Step 3. The string's tension is T = m(g − a). What torque does the string put on the spool, τ = Tr?":
      "Paso 3. La tensión de la cuerda es T = m(g − a). ¿Qué torca le aplica la cuerda al carrete, τ = Tr?",
    "Predict: slide both masses out from 15 cm to 20 cm and release the same 60 g. The fall takes:":
      "Predice: desliza las dos masas de 15 cm a 20 cm y suelta los mismos 60 g. La caída tarda:",
    "longer": "más tiempo",
    "less time": "menos tiempo",
    "the same time": "el mismo tiempo",
    "exactly 4/3 as long, because 20 ÷ 15 = 4/3": "exactamente 4/3 del tiempo, porque 20 ÷ 15 = 4/3",
    "Find the rotor's rotational inertia": "Encuentra la inercia rotacional del rotor",
    "τ = Iα, so a graph of α against τ is a straight line with slope 1 ÷ I. Keep R = 15 cm and record at least three different hanging masses.":
      "τ = Iα, así que una gráfica de α contra τ es una recta con pendiente 1 ÷ I. Deja R = 15 cm y registra al menos tres masas colgantes distintas.",
    "Hanging masses recorded at R = 15 cm: {n}.": "Masas colgantes registradas en R = 15 cm: {n}.",
    "Your best-fit line of α against τ at R = 15 cm has slope {s}. What is the rotor's rotational inertia?":
      "Tu línea de mejor ajuste de α contra τ en R = 15 cm tiene pendiente {s}. ¿Cuál es la inercia rotacional del rotor?",
    "A net torque gives angular acceleration, τ = Iα, and mass farther out means more rotational inertia. Next, let rolling objects race.":
      "Una torca neta produce aceleración angular, τ = Iα, y la masa más lejos del eje significa más inercia rotacional. Ahora pon a competir objetos que ruedan.",

    // Part 3
    "Right. Each started with the same energy per kilogram, gh. The sphere puts the smallest share into spinning, so it moves forward fastest. The hoop puts the largest share into spinning.":
      "Correcto. Cada uno empezó con la misma energía por kilogramo, gh. La esfera pone la menor parte en girar, así que avanza más rápido. El aro pone la mayor parte en girar.",
    "Watch the race again: the hoop came last, not first.": "Vuelve a ver la carrera: el aro llegó al último, no primero.",
    "Objects sliding without friction would tie. Rolling objects also spin, and each shape puts a different share of its energy into spinning.":
      "Los objetos que se deslizan sin fricción empatarían. Los objetos que ruedan también giran, y cada forma pone una parte distinta de su energía en girar.",
    "Look at the speed gate: the solid sphere is faster than the solid cylinder.": "Fíjate en el sensor de rapidez: la esfera sólida es más rápida que el cilindro sólido.",
    "Right. v² = 2gh ÷ (1 + β): the mass and the radius cancel out. Only the shape, through β = I ÷ mR², matters.":
      "Correcto. v² = 2gh ÷ (1 + β): la masa y el radio se cancelan. Solo importa la forma, a través de β = I ÷ mR².",
    "More mass means more weight, but also more mass to speed up and to spin. The two cancel.": "Más masa significa más peso, pero también más masa que acelerar y hacer girar. Las dos cosas se cancelan.",
    "A bigger radius means more rotational inertia, but also a slower spin for the same speed, ω = v ÷ R. The two cancel.":
      "Un radio mayor significa más inercia rotacional, pero también un giro más lento para la misma rapidez, ω = v ÷ R. Las dos cosas se cancelan.",
    "The speed does not depend on the mass at all. Check: v² = 2gh ÷ (1 + β).": "La rapidez no depende para nada de la masa. Revisa: v² = 2gh ÷ (1 + β).",
    "Right. For a hoop, I = mR², so ½Iω² = ½mR²(v ÷ R)² = ½mv². Its two kinetic energies are equal: half each.":
      "Correcto. Para un aro, I = mR², así que ½Iω² = ½mR²(v ÷ R)² = ½mv². Sus dos energías cinéticas son iguales: la mitad cada una.",
    "Rolling without slipping means the object spins as it moves. Spinning has kinetic energy too, ½Iω².":
      "Rodar sin deslizar significa que el objeto gira mientras avanza. Girar también tiene energía cinética, ½Iω².",
    "The hoop also moves forward, so part of its energy is ½mv².": "El aro también avanza, así que parte de su energía es ½mv².",
    "That is the solid cylinder's share, β ÷ (1 + β) = 0.5 ÷ 1.5. For a hoop, β = 1.": "Esa es la parte del cilindro sólido, β ÷ (1 + β) = 0.5 ÷ 1.5. Para un aro, β = 1.",
    "Four objects roll without slipping from the same height. A speed gate at the bottom of the ramp reads each one's speed. Object X is a sealed can: you cannot see what is inside.":
      "Cuatro objetos ruedan sin deslizar desde la misma altura. Un sensor de rapidez al pie de la rampa lee la rapidez de cada uno. El Objeto X es una lata sellada: no puedes ver qué tiene dentro.",
    "Race them, then record the speeds at four or more heights and compare the graphs.": "Ponlos a competir y luego registra las rapideces a cuatro alturas o más y compara las gráficas.",
    "Heights recorded: {n}.": "Alturas registradas: {n}.",
    "Start a race to open the questions.": "Empieza una carrera para abrir las preguntas.",
    "In what order did the solid sphere, the solid cylinder and the hoop reach the bottom?": "¿En qué orden llegaron abajo la esfera sólida, el cilindro sólido y el aro?",
    "Solid sphere, then solid cylinder, then hoop": "Esfera sólida, luego cilindro sólido, luego aro",
    "Hoop, then solid cylinder, then solid sphere": "Aro, luego cilindro sólido, luego esfera sólida",
    "All three at the same time": "Los tres al mismo tiempo",
    "Solid cylinder, then solid sphere, then hoop": "Cilindro sólido, luego esfera sólida, luego aro",
    "A solid sphere with twice the mass and twice the radius rolls from the same height. Its speed at the bottom is:":
      "Una esfera sólida con el doble de masa y el doble de radio rueda desde la misma altura. Su rapidez al pie es:",
    "the same": "la misma",
    "greater, because it is heavier": "mayor, porque pesa más",
    "smaller, because it is bigger": "menor, porque es más grande",
    "twice as big": "el doble",
    "At the bottom, what fraction of the hoop's kinetic energy is the energy of its spin?": "Al pie de la rampa, ¿qué fracción de la energía cinética del aro es la energía de su giro?",
    "One half": "La mitad",
    "None: it rolls, so it does not slip": "Nada: rueda, así que no se desliza",
    "All of it": "Toda",
    "One third": "Un tercio",
    "What is inside Object X?": "¿Qué hay dentro del Objeto X?",
    "Energy gives v² = 2gh ÷ (1 + β), where I = βmR². So the slope of v² against h is 2g ÷ (1 + β), and β = 2g ÷ slope − 1.":
      "La energía da v² = 2gh ÷ (1 + β), donde I = βmR². Así que la pendiente de v² contra h es 2g ÷ (1 + β), y β = 2g ÷ pendiente − 1.",
    "Record at least four heights to open this question.": "Registra al menos cuatro alturas para abrir esta pregunta.",
    "Object X's best-fit line of v² against h has slope {s}. What is Object X?": "La línea de mejor ajuste de v² contra h del Objeto X tiene pendiente {s}. ¿Qué es el Objeto X?",
    "Right. β = 2g ÷ slope − 1 = 2(9.8) ÷ {slope} − 1 = {beta}, closest to {frac}: {name}.": "Correcto. β = 2g ÷ pendiente − 1 = 2(9.8) ÷ {slope} − 1 = {beta}, lo más cerca de {frac}: {name}.",
    "{name}: β = {frac}, so the slope would be 2g ÷ (1 + β) = {would}. Object X's slope is {slope}.": "{name}: β = {frac}, así que la pendiente sería 2g ÷ (1 + β) = {would}. La pendiente del Objeto X es {slope}.",
    "Rolling objects share their energy between moving forward and spinning. Now explain why the hoop comes last.":
      "Los objetos que ruedan reparten su energía entre avanzar y girar. Ahora explica por qué el aro llega al último.",

    // Part 4: claim, evidence and reasoning
    "Why does the hoop reach the bottom last?": "¿Por qué el aro llega abajo al último?",
    "From the same height, the hoop reaches the bottom {result}.": "Desde la misma altura, el aro llega abajo {result}.",
    "last, and moving slowest": "al último, y con la menor rapidez",
    "first, and moving fastest": "primero, y con la mayor rapidez",
    "at the same time as the solid sphere": "al mismo tiempo que la esfera sólida",
    "At h = 30 cm the speed gate read {vs} for the solid sphere but {vh} for the hoop, and the hoop's line of v² against h has {slope} slope of the three.":
      "En h = 30 cm el sensor de rapidez leyó {vs} para la esfera sólida pero {vh} para el aro, y la recta de v² contra h del aro tiene {slope} de las tres.",
    "the least steep": "la pendiente menos inclinada",
    "the steepest": "la pendiente más inclinada",
    "Each object starts with energy mgh. As it rolls, that energy becomes {split}. A hoop's mass is all at its rim, so for its mass and radius it has {inertia}. So it puts more of its energy into {spin}, and less is left for moving forward.":
      "Cada objeto empieza con energía mgh. Al rodar, esa energía se vuelve {split}. Toda la masa de un aro está en su borde, así que para su masa y su radio tiene {inertia}. Por eso pone más de su energía en {spin}, y le queda menos para avanzar.",
    "kinetic energy of moving forward and of spinning": "energía cinética de avanzar y de girar",
    "thermal energy from friction": "energía térmica por la fricción",
    "only kinetic energy of moving forward": "solo energía cinética de avanzar",
    "the largest rotational inertia": "la mayor inercia rotacional",
    "the smallest rotational inertia": "la menor inercia rotacional",
    "no rotational inertia": "ninguna inercia rotacional",
    "spinning": "girar",
    "heating the ramp": "calentar la rampa",
    "gravitational potential energy": "energía potencial gravitacional",
    "Word bank: when the hoop arrives": "Banco de palabras: cuándo llega el aro",
    "Word bank: the hoop's speed": "Banco de palabras: la rapidez del aro",
    "Word bank: the hoop's line": "Banco de palabras: la recta del aro",
    "Word bank: what the energy becomes": "Banco de palabras: en qué se vuelve la energía",
    "Word bank: the hoop's rotational inertia": "Banco de palabras: la inercia rotacional del aro",
    "Word bank: where more energy goes": "Banco de palabras: a dónde va más energía",
    "Rolling without slipping, friction does no work, so no energy turns into heat. The energy becomes ½mv² + ½Iω².":
      "Al rodar sin deslizar, la fricción no hace trabajo, así que ninguna energía se vuelve calor. La energía se vuelve ½mv² + ½Iω².",
    "I = βmR², and a hoop's β is 1, the largest: all of its mass is as far from the axis as it can be.":
      "I = βmR², y la β de un aro es 1, la mayor: toda su masa está lo más lejos posible del eje.",
    "½Iω² = ½βmv². The larger β is, the more of the energy goes into spinning.": "½Iω² = ½βmv². Entre mayor es β, más energía se va en girar.",
    "Choose when the hoop arrives.": "Elige cuándo llega el aro.",
    "Look at the race in part 3: which one came last?": "Fíjate en la carrera de la parte 3: ¿cuál llegó al último?",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Use the hoop's speed gate reading at h = 30 cm.": "Usa la lectura del sensor de rapidez para el aro en h = 30 cm.",
    "Look at the graph of v² against h in part 3: which line is least steep?": "Fíjate en la gráfica de v² contra h de la parte 3: ¿qué recta es la menos inclinada?",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está respaldada.",
    "Some sentences need work. Read the notes, change a word and check again.": "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench.":
      "Arma una explicación. Toca una palabra en cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados de la mesa.",
    "Torque is to turning what force is to moving. Balanced torques keep a stick level, a net torque gives angular acceleration, τ = Iα, and a rolling object shares its energy between moving forward and spinning.":
      "La torca es al giro lo que la fuerza es al movimiento. Las torcas equilibradas mantienen nivelada una regla, una torca neta produce aceleración angular, τ = Iα, y un objeto que rueda reparte su energía entre avanzar y girar.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.":
      "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos abajo.",

    // Copy my data
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Setup A: 100 g balances Mass X at": "Montaje A: los 100 g equilibran la Masa X en",
    "Setup B: 200 g balances the stick at": "Montaje B: los 200 g equilibran la regla en",
    "Mass of the meter stick": "Masa de la regla de un metro",
    "Spin trial {n}": "Prueba de giro {n}",
    "Rotational inertia from the slope (R = 15 cm)": "Inercia rotacional con la pendiente (R = 15 cm)",
    "Object X: slope of v² against h": "Objeto X: pendiente de v² contra h",
    "Object X is": "El Objeto X es",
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
    "Choose setup A and slide the 100 g mass until the stick is level. What is Mass X?": "Elige el montaje A y desliza la masa de 100 g hasta que la regla quede nivelada. ¿Cuánto vale la Masa X?",
    "Each mass goes with its own distance from the pivot. The mass nearer the pivot is the heavier one.": "Cada masa va con su propia distancia al pivote. La masa más cercana al pivote es la más pesada.",
    "Measure each lever arm from the pivot at the 50 cm mark, not from the 0 end of the stick.": "Mide cada brazo de palanca desde el pivote en la marca de 50 cm, no desde el extremo 0 de la regla.",
    "Level means equal torques, not equal masses.": "Nivelada significa torcas iguales, no masas iguales.",
    "The stick is level with the 100 g mass at the {aP} cm mark, {aD} cm from the pivot. (100 g)({aD} cm) = X(30 cm), so X = {aRight}.":
      "La regla queda nivelada con la masa de 100 g en la marca de {aP} cm, a {aD} cm del pivote. (100 g)({aD} cm) = X(30 cm), así que X = {aRight}.",
    // Lab check, question 2
    "Choose setup B, with the pivot at the 30 cm mark, and slide the 200 g mass until the stick is level. What is the mass of the meter stick?":
      "Elige el montaje B, con el pivote en la marca de 30 cm, y desliza la masa de 200 g hasta que la regla quede nivelada. ¿Cuál es la masa de la regla de un metro?",
    "The stick's weight acts at the 50 cm mark, 50 − 30 = 20 cm from the pivot, not 50 cm.": "El peso de la regla actúa en la marca de 50 cm, a 50 − 30 = 20 cm del pivote, no a 50 cm.",
    "The lever arm runs from the pivot to the stick's center: 50 − 30 = 20 cm, not 30 cm.": "El brazo de palanca va del pivote al centro de la regla: 50 − 30 = 20 cm, no 30 cm.",
    "Each force goes with its own distance from the pivot: (200 g)(d) = M(20 cm).": "Cada fuerza va con su propia distancia al pivote: (200 g)(d) = M(20 cm).",
    "The stick is level with the 200 g mass at the {bP} cm mark, {bD} cm from the pivot. The stick's weight acts at the 50 cm mark, 20 cm from the pivot: (200 g)({bD} cm) = M(20 cm), so M = {bRight}.":
      "La regla queda nivelada con la masa de 200 g en la marca de {bP} cm, a {bD} cm del pivote. El peso de la regla actúa en la marca de 50 cm, a 20 cm del pivote: (200 g)({bD} cm) = M(20 cm), así que M = {bRight}.",
    // Lab check, question 3
    "Angular acceleration": "Aceleración angular",
    "Set the hanging mass to {cm} g and the sliding masses {cr} cm from the axle, and release the mass. What is the rotor's angular acceleration?":
      "Pon la masa colgante en {cm} g y las masas móviles a {cr} cm del eje, y suelta la masa. ¿Cuál es la aceleración angular del rotor?",
    "a = αr, so divide by the spool's radius: α = a ÷ r.": "a = αr, así que divide entre el radio del carrete: α = a ÷ r.",
    "That is a, the hanging mass's acceleration. Divide it by the spool's radius, 0.030 m.": "Esa es a, la aceleración de la masa colgante. Divídela entre el radio del carrete, 0.030 m.",
    "t = {t} s, so a = 2h ÷ t² = 2(0.500 m) ÷ ({t} s)² = {a}, and α = a ÷ r = {a} ÷ 0.030 m = {alphaRight}.":
      "t = {t} s, así que a = 2h ÷ t² = 2(0.500 m) ÷ ({t} s)² = {a}, y α = a ÷ r = {a} ÷ 0.030 m = {alphaRight}.",
    // Lab check, question 4
    "Rotational inertia": "Inercia rotacional",
    "Use the same release. The string's torque is τ = m(g − a)r. What is the rotor's rotational inertia?": "Usa la misma caída. La torca de la cuerda es τ = m(g − a)r. ¿Cuál es la inercia rotacional del rotor?",
    "That is α ÷ τ. τ = Iα, so I = τ ÷ α.": "Eso es α ÷ τ. τ = Iα, así que I = τ ÷ α.",
    "That divides the tension, m(g − a), by α. Multiply by r = 0.030 m first to get the torque.": "Ahí dividiste la tensión, m(g − a), entre α. Primero multiplica por r = 0.030 m para obtener la torca.",
    "The string pulls at the edge of the spool: use its radius, 0.030 m, not its diameter.": "La cuerda jala en el borde del carrete: usa su radio, 0.030 m, no su diámetro.",
    "τ = m(g − a)r = ({mkg})(9.8 m/s² − {a})(0.030 m) = {tau}, and I = τ ÷ α = {tau} ÷ {alphaRight} = {iRight}.":
      "τ = m(g − a)r = ({mkg})(9.8 m/s² − {a})(0.030 m) = {tau}, e I = τ ÷ α = {tau} ÷ {alphaRight} = {iRight}.",
    // Lab check, question 5
    "Identify Object X": "Identifica el Objeto X",
    "Set the ramp height to {ch} cm and start the race. Use Object X's speed at the bottom. What is Object X?":
      "Pon la altura de la rampa en {ch} cm y empieza la carrera. Usa la rapidez del Objeto X al pie de la rampa. ¿Qué es el Objeto X?",
    "Find β = 2gh ÷ v² − 1 from Object X's speed, then compare it with 2/5, 1/2, 2/3 and 1.": "Encuentra β = 2gh ÷ v² − 1 con la rapidez del Objeto X y luego compárala con 2/5, 1/2, 2/3 y 1.",
    "The speed gate reads v = {v} for Object X. β = 2gh ÷ v² − 1 = 2(9.8 m/s²)({chm} m) ÷ ({vn} m/s)² − 1 = {beta}, closest to {frac}: {oRight}.":
      "El sensor de rapidez lee v = {v} para el Objeto X. β = 2gh ÷ v² − 1 = 2(9.8 m/s²)({chm} m) ÷ ({vn} m/s)² − 1 = {beta}, lo más cerca de {frac}: {oRight}."
  };
  const copy = Object.freeze({title: "Torque and Rotation Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no mass, time or speed is written here. Each wrong choice is a common mistake. setup is the part and
  // settings the question needs. The question ids and titles are also the completion code's stat keys and labels (TQLC).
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
      {id: "massx", title: "Mass X", setup: {part: 1, setup: "A"},
        question: "Choose setup A and slide the 100 g mass until the stick is level. What is Mass X?",
        choices: [["right", "{aRight}", null], ["flip", "{aFlip}", "flip"], ["marks", "{aMarks}", "marks"], ["same", "{aSame}", "same"]],
        feedback: {
          flip: "Each mass goes with its own distance from the pivot. The mass nearer the pivot is the heavier one.",
          marks: "Measure each lever arm from the pivot at the 50 cm mark, not from the 0 end of the stick.",
          same: "Level means equal torques, not equal masses."
        },
        explanation: "The stick is level with the 100 g mass at the {aP} cm mark, {aD} cm from the pivot. (100 g)({aD} cm) = X(30 cm), so X = {aRight}."},
      {id: "stick", title: "Mass of the meter stick", setup: {part: 1, setup: "B"},
        question: "Choose setup B, with the pivot at the 30 cm mark, and slide the 200 g mass until the stick is level. What is the mass of the meter stick?",
        choices: [["right", "{bRight}", null], ["end", "{bEnd}", "end"], ["pivot", "{bPivot}", "pivot"], ["flip", "{bFlip}", "flip"]],
        feedback: {
          end: "The stick's weight acts at the 50 cm mark, 50 − 30 = 20 cm from the pivot, not 50 cm.",
          pivot: "The lever arm runs from the pivot to the stick's center: 50 − 30 = 20 cm, not 30 cm.",
          flip: "Each force goes with its own distance from the pivot: (200 g)(d) = M(20 cm)."
        },
        explanation: "The stick is level with the 200 g mass at the {bP} cm mark, {bD} cm from the pivot. The stick's weight acts at the 50 cm mark, 20 cm from the pivot: (200 g)({bD} cm) = M(20 cm), so M = {bRight}."},
      {id: "alpha", title: "Angular acceleration", setup: {part: 2, m: "cm", R: "cr"},
        question: "Set the hanging mass to {cm} g and the sliding masses {cr} cm from the axle, and release the mass. What is the rotor's angular acceleration?",
        choices: [["right", "{alphaRight}", null], ["times", "{alphaTimes}", "times"], ["diam", "{alphaDiam}", "diam"], ["same", "{alphaSame}", "same"]],
        feedback: {
          times: "a = αr, so divide by the spool's radius: α = a ÷ r.",
          diam: "Use the spool's radius, 0.030 m, not its diameter.",
          same: "That is a, the hanging mass's acceleration. Divide it by the spool's radius, 0.030 m."
        },
        explanation: "t = {t} s, so a = 2h ÷ t² = 2(0.500 m) ÷ ({t} s)² = {a}, and α = a ÷ r = {a} ÷ 0.030 m = {alphaRight}."},
      {id: "inertia", title: "Rotational inertia", setup: {part: 2, m: "cm", R: "cr"},
        question: "Use the same release. The string's torque is τ = m(g − a)r. What is the rotor's rotational inertia?",
        choices: [["right", "{iRight}", null], ["flip", "{iFlip}", "flip"], ["nor", "{iNor}", "nor"], ["diam", "{iDiam}", "diam"]],
        feedback: {
          flip: "That is α ÷ τ. τ = Iα, so I = τ ÷ α.",
          nor: "That divides the tension, m(g − a), by α. Multiply by r = 0.030 m first to get the torque.",
          diam: "The string pulls at the edge of the spool: use its radius, 0.030 m, not its diameter."
        },
        explanation: "τ = m(g − a)r = ({mkg})(9.8 m/s² − {a})(0.030 m) = {tau}, and I = τ ÷ α = {tau} ÷ {alphaRight} = {iRight}."},
      {id: "objectx", title: "Identify Object X", setup: {part: 3, h: "ch"},
        question: "Set the ramp height to {ch} cm and start the race. Use Object X's speed at the bottom. What is Object X?",
        choices: [["right", "{oRight}", null], ["w1", "{oW1}", "w1"], ["w2", "{oW2}", "w2"], ["w3", "{oW3}", "w3"]],
        feedback: {
          w1: "Find β = 2gh ÷ v² − 1 from Object X's speed, then compare it with 2/5, 1/2, 2/3 and 1.",
          w2: "Find β = 2gh ÷ v² − 1 from Object X's speed, then compare it with 2/5, 1/2, 2/3 and 1.",
          w3: "Find β = 2gh ÷ v² − 1 from Object X's speed, then compare it with 2/5, 1/2, 2/3 and 1."
        },
        explanation: "The speed gate reads v = {v} for Object X. β = 2gh ÷ v² − 1 = 2(9.8 m/s²)({chm} m) ÷ ({vn} m/s)² − 1 = {beta}, closest to {frac}: {oRight}."}
    ]
  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="torque-rotation-lab"]');
  if (root) root.addEventListener("zsa-tq:request-data", event => event.detail.receive(api));
}());
