(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lessons 6.1, 6.3 and 6.4: momento
  // angular, impulso angular, torca, inercia rotacional, velocidad angular, energía cinética rotacional, brazo de
  // palanca, patinadora artística, recoger los brazos, colisión rotacional, energía térmica, tornamesa, carrete,
  // sensor de fuerza, riel, línea de mejor ajuste, pendiente, banco de palabras, afirmación, evidencia y razonamiento,
  // número de ensayo, jalón. New terms (tacómetro, eje hueco, manija para jalar, anillo, Rueda X, Anillo X, giro
  // inicial) are in SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units stay as written
  // (N, N·s, N·m·s, kg·m², kg·m²/s, rad/s, J, cm, m, s).
  const es = {
    // Page, header and dialogs
    "Angular Momentum Lab": "Laboratorio de momento angular",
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
    "Spin a wheel with a string, pull masses in on a spinning turntable and drop rings onto it.":
      "Haz girar una rueda con una cuerda, acerca masas al eje de una tornamesa que gira y deja caer anillos sobre ella.",
    "Part 1: Pull a string wound on Wheel X's spool, find the angular impulse from the area under the force graph and find the wheel's rotational inertia.":
      "Parte 1: Jala una cuerda enrollada en el carrete de la Rueda X, encuentra el impulso angular con el área bajo la gráfica de fuerza y encuentra la inercia rotacional de la rueda.",
    "Part 2: Pull two masses in toward the axle of a spinning turntable, predict the new ω from Iω and compare the kinetic energy before and after.":
      "Parte 2: Acerca dos masas al eje de una tornamesa que gira, predice la nueva ω con Iω y compara la energía cinética antes y después.",
    "Part 3: Drop a ring onto the spinning turntable, find the shared ω and the kinetic energy lost, then find Ring X's rotational inertia.":
      "Parte 3: Deja caer un anillo sobre la tornamesa que gira, encuentra la ω que comparten y la energía cinética que se pierde, y luego encuentra la inercia rotacional del Anillo X.",
    "Part 4: Build a claim, evidence and reasoning for what stays the same when the masses are pulled in.":
      "Parte 4: Arma una afirmación, evidencia y razonamiento sobre qué se conserva cuando se acercan las masas al eje.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same Wheel X and Ring X.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu docente abrir la misma Rueda X y el mismo Anillo X.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "Wheel X and the turntable turn on axles with no friction, and the strings do not stretch. The string on Wheel X pulls at the edge of the 5.0 cm spool, so its lever arm stays 5.0 cm.":
      "La Rueda X y la tornamesa giran en ejes sin fricción, y las cuerdas no se estiran. La cuerda de la Rueda X jala en el borde del carrete de 5.0 cm, así que su brazo de palanca siempre mide 5.0 cm.",
    "Each pull rises in 0.10 s, holds steady and falls in 0.10 s, so the force graph is a trapezoid. Pulls play 3 times slower than real time, so the graph is easy to watch.":
      "Cada jalón sube en 0.10 s, se mantiene constante y baja en 0.10 s, así que la gráfica de fuerza es un trapecio. Los jalones se muestran 3 veces más lentos que en tiempo real, para que la gráfica se vea bien.",
    "The two masses on the turntable count as points, 0.200 kg each. The strings pull them straight toward the axle, so they make no torque on the turntable.":
      "Las dos masas de la tornamesa cuentan como puntos de 0.200 kg cada una. Las cuerdas las jalan directo hacia el eje, así que no producen torca sobre la tornamesa.",
    "A dropped ring lands centered and not turning. Friction between the ring and the turntable acts until they turn together. It acts inside the system, so it does not change the total angular momentum.":
      "Un anillo que se deja caer llega centrado y sin girar. La fricción entre el anillo y la tornamesa actúa hasta que giran juntos. Actúa dentro del sistema, así que no cambia el momento angular total.",
    "The tachometer reads ω with a small reading error, at most 1% on the wheel and 0.5% on the turntable.":
      "El tacómetro lee ω con un pequeño error de lectura, de 1% como máximo en la rueda y de 0.5% en la tornamesa.",
    "Each run comes from a run number (a seed), so the same run number always gives the same Wheel X and Ring X.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da la misma Rueda X y el mismo Anillo X.",
    "All activities": "Todas las actividades",

    // Bench names, run bar and progress track
    "Gentle pull": "Jalón suave",
    "Medium pull": "Jalón medio",
    "Hard pull": "Jalón fuerte",
    "Long gentle pull": "Jalón suave y largo",
    "{name}: {F} N held for {hold} s": "{name}: {F} N durante {hold} s",
    "Ring A": "Anillo A",
    "Ring B": "Anillo B",
    "Ring X": "Anillo X",
    "Ring X (unknown)": "Anillo X (desconocido)",
    "{name}, I = {I}": "{name}, I = {I}",
    "Run number {n}": "Número de ensayo {n}",
    "Every run has its own Wheel X and Ring X.": "Cada ensayo tiene su propia Rueda X y su propio Anillo X.",
    "A new run gives a new Wheel X and Ring X, and clears your trials and answers. Start a new run?":
      "Un ensayo nuevo da una Rueda X y un Anillo X nuevos, y borra tus pruebas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. Wheel X and Ring X are new, and your trials and answers are cleared.":
      "Ensayo nuevo. La Rueda X y el Anillo X son nuevos, y se borraron tus pruebas y respuestas.",
    "Wheel": "Rueda",
    "Pull in": "Acercar masas",
    "Drop a ring": "Dejar caer un anillo",
    "Explain it": "Explícalo",
    "(done)": "(terminada)",
    "Part {n} of 4": "Parte {n} de 4",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",

    // Part 1: the wheel bench
    "Wheel X turns on an axle with no friction. A string wound on its 5.0 cm spool runs to a force sensor. {pull}.":
      "La Rueda X gira en un eje sin fricción. Una cuerda enrollada en su carrete de 5.0 cm va hasta un sensor de fuerza. {pull}.",
    "After the pull the tachometer reads ω = {w} rad/s.": "Después del jalón, el tacómetro marca ω = {w} rad/s.",
    "Wheel X": "Rueda X",
    "Spool, r = 5.0 cm": "Carrete, r = 5.0 cm",
    "Force sensor": "Sensor de fuerza",
    "Tachometer": "Tacómetro",
    "Tachometer, ω": "Tacómetro, ω",
    "Force sensor, F": "Sensor de fuerza, F",
    "Pulls play 3 times slower than real time.": "Los jalones se muestran 3 veces más lentos que en tiempo real.",
    "Pulling. The force graph is drawn as the string is pulled.": "Jalando. La gráfica de fuerza se dibuja mientras se jala la cuerda.",
    "The pull is over. The tachometer reads ω = {w} rad/s.": "Terminó el jalón. El tacómetro marca ω = {w} rad/s.",
    "The force rises in 0.10 s and falls in 0.10 s.": "La fuerza sube en 0.10 s y baja en 0.10 s.",
    "After the pull: ω = {w} rad/s, from rest.": "Después del jalón: ω = {w} rad/s, desde el reposo.",
    "Tachometer: pull the string to spin the wheel from rest.": "Tacómetro: jala la cuerda para hacer girar la rueda desde el reposo.",
    "Pull": "Jalón",
    "Pulling": "Jalando",
    "Pull the string": "Jalar la cuerda",
    "Pulls on Wheel X": "Jalones en la Rueda X",
    "Held (s)": "Tiempo sostenido (s)",
    "Area (N·s)": "Área (N·s)",
    "Angular impulse (N·m·s)": "Impulso angular (N·m·s)",
    "No pulls yet.": "Todavía no hay jalones.",
    "The area and angular impulse columns fill in when steps 1 and 2 of part 1 are right.":
      "Las columnas de área e impulso angular se llenan cuando los pasos 1 y 2 de la parte 1 estén correctos.",
    "Pull the string first, so the tachometer can read the wheel.": "Primero jala la cuerda, para que el tacómetro pueda leer la rueda.",
    "That pull is already in the table.": "Ese jalón ya está en la tabla.",
    "Pull recorded. Pulls in the table: {n}.": "Jalón registrado. Jalones en la tabla: {n}.",

    // Parts 2 and 3: the turntable bench
    "A turntable with I = 0.0300 kg·m² turns on a hollow axle. Two 0.200 kg masses sit on a rail across it, {R} cm from the axle, with strings that run down the axle.":
      "Una tornamesa con I = 0.0300 kg·m² gira en un eje hueco. Dos masas de 0.200 kg están sobre un riel que la cruza, a {R} cm del eje, con cuerdas que bajan por el eje.",
    "The motor spun it up to {w0} rad/s and let go.": "El motor la hizo girar hasta {w0} rad/s y la soltó.",
    "The strings pulled the masses to {to} cm, and the tachometer reads ω = {w} rad/s.":
      "Las cuerdas jalaron las masas hasta {to} cm, y el tacómetro marca ω = {w} rad/s.",
    "A turntable with I = 0.0300 kg·m² turns on its axle with nothing on it. {ring} hangs above it, not turning.":
      "Una tornamesa con I = 0.0300 kg·m² gira en su eje sin nada encima. {ring} cuelga sobre ella, sin girar.",
    "The ring landed, slid, and now turns with the turntable. The tachometer reads ω = {w} rad/s.":
      "El anillo cayó, se deslizó y ahora gira con la tornamesa. El tacómetro marca ω = {w} rad/s.",
    "Pull handle": "Manija para jalar",
    "Turntable, I = 0.0300 kg·m²": "Tornamesa, I = 0.0300 kg·m²",
    "The turntable turns at real speed.": "La tornamesa gira a velocidad real.",
    "Before and after": "Antes y después",
    "Move the masses to see the bars.": "Mueve las masas para ver las barras.",
    "The motor spun the turntable up to {w0} rad/s and let go.": "El motor hizo girar la tornamesa hasta {w0} rad/s y la soltó.",
    "Choose a different place to move the masses to.": "Elige otro lugar a donde mover las masas.",
    "The strings are moving the masses.": "Las cuerdas están moviendo las masas.",
    "The masses are at {to} cm. The tachometer reads ω = {w} rad/s.": "Las masas están a {to} cm. El tacómetro marca ω = {w} rad/s.",
    "Spin-up {w0} rad/s. Masses start at {from} cm and move to {to} cm.":
      "Giro inicial de {w0} rad/s. Las masas empiezan a {from} cm y se mueven a {to} cm.",
    "After the masses moved: ω = {w} rad/s.": "Después de mover las masas: ω = {w} rad/s.",
    "Tachometer: spin the turntable up, then move the masses.": "Tacómetro: haz girar la tornamesa y luego mueve las masas.",
    "Spin-up {w0} rad/s.": "Giro inicial de {w0} rad/s.",
    "After the ring landed: ω = {w} rad/s for both.": "Después de que cayó el anillo: ω = {w} rad/s para los dos.",
    "Tachometer: spin the turntable up, then drop the ring.": "Tacómetro: haz girar la tornamesa y luego deja caer el anillo.",
    "Spin-up speed, ω₀ (rad/s)": "Giro inicial, ω₀ (rad/s)",
    "Masses start at (cm)": "Las masas empiezan a (cm)",
    "Masses start {R} cm from the axle": "Las masas empiezan a {R} cm del eje",
    "Move the masses to (cm)": "Mover las masas a (cm)",
    "Move the masses to {R} cm from the axle": "Mover las masas a {R} cm del eje",
    "Spin up and let go": "Hacer girar y soltar",
    "Moving": "Moviendo",
    "Pull the strings": "Jalar las cuerdas",
    "Ring": "Anillo",
    "Dropping": "Cayendo",
    "Drop the ring": "Dejar caer el anillo",
    "Pulling the masses in": "Acercar las masas al eje",
    "Trial": "Prueba",
    "R before (cm)": "R antes (cm)",
    "R after (cm)": "R después (cm)",
    "ω after (rad/s)": "ω después (rad/s)",
    "No trials yet.": "Todavía no hay pruebas.",
    "Spin the turntable up and move the masses first.": "Primero haz girar la tornamesa y mueve las masas.",
    "That trial is already in the table (trial {n}).": "Esa prueba ya está en la tabla (prueba {n}).",
    "The table is full. Start a new run to clear it.": "La tabla está llena. Empieza un ensayo nuevo para borrarla.",
    "Trial {n} recorded.": "Prueba {n} registrada.",
    "The ring is falling onto the turntable.": "El anillo está cayendo sobre la tornamesa.",
    "The ring slid, then turned with the turntable. The tachometer reads ω = {w} rad/s.":
      "El anillo se deslizó y luego giró con la tornamesa. El tacómetro marca ω = {w} rad/s.",
    "Ring drops": "Caídas de anillos",
    "No drops yet.": "Todavía no hay caídas.",
    "Spin the turntable up and drop the ring first.": "Primero haz girar la tornamesa y deja caer el anillo.",
    "That drop is already in the table.": "Esa caída ya está en la tabla.",
    "Drop recorded. Drops in the table: {n}.": "Caída registrada. Caídas en la tabla: {n}.",

    // Graphs
    "No pull yet. Pull the string to draw the force against time.": "Todavía no hay jalón. Jala la cuerda para dibujar la fuerza contra el tiempo.",
    "The force rises to {F} N in 0.10 s, holds for {hold} s and falls to zero in 0.10 s. The shaded area under the graph is the impulse of the string's force.":
      "La fuerza sube a {F} N en 0.10 s, se mantiene {hold} s y baja a cero en 0.10 s. El área sombreada bajo la gráfica es el impulso de la fuerza de la cuerda.",
    "Graph: force against time": "Gráfica: fuerza contra tiempo",
    "Time, t (s)": "Tiempo, t (s)",
    "Force, F (N)": "Fuerza, F (N)",
    "No points yet. Record pulls to plot them.": "Todavía no hay puntos. Registra jalones para graficarlos.",
    "The points appear when steps 1 and 2 of part 1 are right.": "Los puntos aparecen cuando los pasos 1 y 2 de la parte 1 estén correctos.",
    "{n} points of ω against angular impulse. They lie on a straight line through the origin.":
      "{n} puntos de ω contra impulso angular. Quedan sobre una línea recta que pasa por el origen.",
    "The best-fit line has slope {s}.": "La línea de mejor ajuste tiene pendiente {s}.",
    "Graph: ω against angular impulse": "Gráfica: ω contra impulso angular",
    "Angular velocity after, ω (rad/s)": "Velocidad angular después, ω (rad/s)",
    "No drop yet. Spin the turntable up and drop the ring to draw ω against time.":
      "Todavía no hay caída. Haz girar la tornamesa y deja caer el anillo para dibujar ω contra el tiempo.",
    "The turntable slowed from {w0} rad/s while the ring sped up from 0, until they turned together at {w} rad/s after {s} s.":
      "La tornamesa se frenó desde {w0} rad/s mientras el anillo aceleraba desde 0, hasta que giraron juntos a {w} rad/s después de {s} s.",
    "Graph: ω against time after the ring lands": "Gráfica: ω contra tiempo después de que cae el anillo",
    "Time after the ring lands, t (s)": "Tiempo después de que cae el anillo, t (s)",
    "Angular velocity, ω (rad/s)": "Velocidad angular, ω (rad/s)",
    "Turntable": "Tornamesa",
    "Your results": "Tus resultados",
    "Wheel bench": "Mesa de la rueda",
    "Turntable bench": "Mesa de la tornamesa",
    "Go on to {part}": "Continuar con {part}",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Step {n} opens when step {m} is right.": "El paso {n} se abre cuando el paso {m} esté correcto.",

    // Part 1 steps
    "Right. The graph is a trapezoid: a 0.10 s rise, {hold} s at {F} N and a 0.10 s fall. Its area is {F} N × ({hold} s + 0.10 s) = {value}.":
      "Correcto. La gráfica es un trapecio: una subida de 0.10 s, {hold} s a {F} N y una bajada de 0.10 s. Su área es {F} N × ({hold} s + 0.10 s) = {value}.",
    "That treats the whole pull as {F} N. The force is smaller while it rises and falls: those two triangles add up to only one 0.10 s strip.":
      "Ahí tomaste todo el jalón como {F} N. La fuerza es menor mientras sube y baja: esos dos triángulos suman solo una franja de 0.10 s.",
    "That leaves out the rise and the fall. Their two triangles add {F} N × 0.10 s.":
      "Ahí dejaste fuera la subida y la bajada. Sus dos triángulos suman {F} N × 0.10 s.",
    "That is ½ × base × height, the area of a triangle. This graph is a trapezoid with a flat top.":
      "Eso es ½ × base × altura, el área de un triángulo. Esta gráfica es un trapecio con la parte de arriba plana.",
    "Right. The string pulls at the edge of the spool, so its torque is rF and the angular impulse is r × area = 0.050 m × {area} = {value}.":
      "Correcto. La cuerda jala en el borde del carrete, así que su torca es rF y el impulso angular es r × área = 0.050 m × {area} = {value}.",
    "Use the spool's radius, 0.050 m, not its diameter.": "Usa el radio del carrete, 0.050 m, no su diámetro.",
    "Torque is r times F, so the angular impulse is r times the area. Multiply by 0.050 m, do not divide.":
      "La torca es r por F, así que el impulso angular es r por el área. Multiplica por 0.050 m, no dividas.",
    "That is the impulse of the force, in N·s. The angular impulse is the torque's impulse: multiply by r = 0.050 m.":
      "Ese es el impulso de la fuerza, en N·s. El impulso angular es el impulso de la torca: multiplica por r = 0.050 m.",
    "Right. The wheel starts from rest, so ΔL = Iω equals the angular impulse: I = {J} ÷ {w} rad/s = {value}.":
      "Correcto. La rueda parte del reposo, así que ΔL = Iω es igual al impulso angular: I = {J} ÷ {w} rad/s = {value}.",
    "That is ω ÷ ΔL, upside down. ΔL = Iω, so I = ΔL ÷ ω.": "Eso es ω ÷ ΔL, al revés. ΔL = Iω, así que I = ΔL ÷ ω.",
    "ΔL = Iω, so divide the angular impulse by ω. Do not multiply.": "ΔL = Iω, así que divide el impulso angular entre ω. No multipliques.",
    "That divides by ω². Angular momentum is Iω, not Iω²: divide by ω once.":
      "Ahí dividiste entre ω². El momento angular es Iω, no Iω²: divide entre ω una sola vez.",
    "Right. Both pulls have the same area under the force graph, 4.00 N·s, so they give the same angular impulse and the same ω. Try both.":
      "Correcto. Los dos jalones tienen la misma área bajo la gráfica de fuerza, 4.00 N·s, así que dan el mismo impulso angular y la misma ω. Prueba los dos.",
    "A bigger force for a shorter time can give the same angular impulse. Compare the areas: 8.0 N × 0.50 s and 4.0 N × 1.00 s.":
      "Una fuerza mayor durante menos tiempo puede dar el mismo impulso angular. Compara las áreas: 8.0 N × 0.50 s y 4.0 N × 1.00 s.",
    "A smaller force for a longer time can give the same angular impulse. Compare the areas: 4.0 N × 1.00 s and 8.0 N × 0.50 s.":
      "Una fuerza menor durante más tiempo puede dar el mismo impulso angular. Compara las áreas: 4.0 N × 1.00 s y 8.0 N × 0.50 s.",
    "The force graphs tell you: the area under each one is the angular impulse ÷ r. Compare 8.0 N × 0.50 s and 4.0 N × 1.00 s.":
      "Las gráficas de fuerza te lo dicen: el área bajo cada una es el impulso angular ÷ r. Compara 8.0 N × 0.50 s y 4.0 N × 1.00 s.",
    "Right. ΔL = Iω, so ω = (1 ÷ I) × angular impulse: the slope is 1 ÷ I, and I = 1 ÷ {slope} = {value}.":
      "Correcto. ΔL = Iω, así que ω = (1 ÷ I) × impulso angular: la pendiente es 1 ÷ I, e I = 1 ÷ {slope} = {value}.",
    "That is the slope itself. The slope of ω against angular impulse is 1 ÷ I, so I = 1 ÷ slope.":
      "Esa es la pendiente misma. La pendiente de ω contra impulso angular es 1 ÷ I, así que I = 1 ÷ pendiente.",
    "The x-axis is already the angular impulse, r × area. Do not use the spool's radius again: I = 1 ÷ slope.":
      "El eje x ya es el impulso angular, r × área. No vuelvas a usar el radio del carrete: I = 1 ÷ pendiente.",
    "The x-axis is already the angular impulse, so r is already in it: I = 1 ÷ slope.":
      "El eje x ya es el impulso angular, así que r ya está incluido: I = 1 ÷ pendiente.",
    "A string wound on Wheel X's spool is pulled through a force sensor. The pull gives the wheel an angular impulse, and the wheel starts turning. Pull the string and watch the force graph.":
      "Se jala una cuerda enrollada en el carrete de la Rueda X a través de un sensor de fuerza. El jalón le da a la rueda un impulso angular, y la rueda empieza a girar. Jala la cuerda y observa la gráfica de fuerza.",
    "Record the medium pull for steps 1 to 3. Then record at least three different pulls for the graph.":
      "Registra el jalón medio para los pasos 1 a 3. Luego registra al menos tres jalones distintos para la gráfica.",
    "Set the medium pull": "Poner el jalón medio",
    "Record this pull": "Registrar este jalón",
    "Pulls recorded: {n}.": "Jalones registrados: {n}.",
    "Record the medium pull to open steps 1 to 3.": "Registra el jalón medio para abrir los pasos 1 a 3.",
    "held for 0.30 s": "durante 0.30 s",
    "rise and fall 0.10 s each": "subida y bajada de 0.10 s cada una",
    "Step 1. What is the area under the force graph for the medium pull?": "Paso 1. ¿Cuál es el área bajo la gráfica de fuerza para el jalón medio?",
    "Step 2. The string pulls at the edge of the 5.0 cm spool. What angular impulse does it give the wheel?":
      "Paso 2. La cuerda jala en el borde del carrete de 5.0 cm. ¿Qué impulso angular le da a la rueda?",
    "Step 3. The wheel started from rest, and the tachometer reads {w} rad/s. What is Wheel X's rotational inertia?":
      "Paso 3. La rueda partió del reposo, y el tacómetro marca {w} rad/s. ¿Cuál es la inercia rotacional de la Rueda X?",
    "Predict: the long gentle pull (4.0 N held for 0.90 s) or the hard pull (8.0 N held for 0.40 s). Which spins Wheel X faster from rest?":
      "Predice: el jalón suave y largo (4.0 N durante 0.90 s) o el jalón fuerte (8.0 N durante 0.40 s). ¿Cuál hace girar más rápido a la Rueda X desde el reposo?",
    "Both give the same ω": "Los dos dan la misma ω",
    "The hard pull, because its force is twice as big": "El jalón fuerte, porque su fuerza es el doble",
    "The long gentle pull, because it lasts more than twice as long": "El jalón suave y largo, porque dura más del doble",
    "You cannot tell without trying": "No se puede saber sin probar",
    "Find Wheel X's rotational inertia from a graph": "Encuentra la inercia rotacional de la Rueda X con una gráfica",
    "ΔL = Iω, so a graph of ω against angular impulse is a straight line through the origin with slope 1 ÷ I. Record at least three different pulls.":
      "ΔL = Iω, así que una gráfica de ω contra impulso angular es una línea recta que pasa por el origen con pendiente 1 ÷ I. Registra al menos tres jalones distintos.",
    "The best-fit line of ω against angular impulse has slope {s}. What is Wheel X's rotational inertia?":
      "La línea de mejor ajuste de ω contra impulso angular tiene pendiente {s}. ¿Cuál es la inercia rotacional de la Rueda X?",
    "An angular impulse, the area under a torque against time graph, changes angular momentum: τΔt = ΔL, and from rest ΔL = Iω. Next, change a turntable's rotational inertia while it spins.":
      "Un impulso angular, el área bajo una gráfica de torca contra tiempo, cambia el momento angular: τΔt = ΔL, y desde el reposo ΔL = Iω. Ahora cambia la inercia rotacional de una tornamesa mientras gira.",

    // Part 2 steps
    "Right. I = 0.0300 kg·m² + 2(0.200 kg)(0.25 m)² = {value}.": "Correcto. I = 0.0300 kg·m² + 2(0.200 kg)(0.25 m)² = {value}.",
    "That is only the two masses, 2mR². Add the turntable's own 0.0300 kg·m².":
      "Eso es solo de las dos masas, 2mR². Suma los 0.0300 kg·m² de la propia tornamesa.",
    "There are two masses: 2mR², not mR².": "Hay dos masas: 2mR², no mR².",
    "Square the distance: each mass adds mR², with R = 0.25 m.": "Eleva la distancia al cuadrado: cada masa suma mR², con R = 0.25 m.",
    "Right. The strings pull toward the axle, so they make no torque about it, and Iω stays the same: ω = ({Ii})(3.00 rad/s) ÷ ({If}) = {value}. The tachometer reads {meas} rad/s.":
      "Correcto. Las cuerdas jalan hacia el eje, así que no producen torca respecto a él, e Iω se conserva: ω = ({Ii})(3.00 rad/s) ÷ ({If}) = {value}. El tacómetro marca {meas} rad/s.",
    "Less rotational inertia means faster, not slower: I before × ω before = I after × ω after.":
      "Menos inercia rotacional significa más rápido, no más lento: I antes × ω antes = I después × ω después.",
    "ω does not follow R. Iω stays the same, and I includes the turntable, which does not change.":
      "ω no sigue a R. Iω se conserva, e I incluye la tornamesa, que no cambia.",
    "The strings make no torque, so angular momentum, Iω, stays the same. I got smaller, so ω must grow.":
      "Las cuerdas no producen torca, así que el momento angular, Iω, se conserva. I se hizo más pequeña, así que ω tiene que crecer.",
    "Right. K = ½({If})({wp} rad/s)² = {value}. Kinetic energy went up, by I before ÷ I after.":
      "Correcto. K = ½({If})({wp} rad/s)² = {value}. La energía cinética aumentó, en el factor I antes ÷ I después.",
    "Angular momentum stays the same, but kinetic energy does not have to. Work it out: K = ½Iω² with the new I and ω.":
      "El momento angular se conserva, pero la energía cinética no tiene por qué conservarse. Calcúlala: K = ½Iω² con la nueva I y la nueva ω.",
    "K = ½Iω² = L² ÷ 2I. With the same L and a smaller I, K goes up, not down.":
      "K = ½Iω² = L² ÷ 2I. Con la misma L y una I más pequeña, K sube, no baja.",
    "K = ½Iω² = L² ÷ 2I goes up by I before ÷ I after, not by its square.":
      "K = ½Iω² = L² ÷ 2I aumenta en el factor I antes ÷ I después, no en su cuadrado.",
    "Right. The masses move inward, the way the strings pull them, so the hand does positive work on them. That work becomes the extra kinetic energy, while Iω stays the same.":
      "Correcto. Las masas se mueven hacia adentro, en la dirección en que las jalan las cuerdas, así que la mano hace trabajo positivo sobre ellas. Ese trabajo se convierte en la energía cinética extra, mientras Iω se conserva.",
    "Angular momentum and energy are different quantities, and Iω did not change. Something did work on the masses.":
      "El momento angular y la energía son cantidades distintas, e Iω no cambió. Algo hizo trabajo sobre las masas.",
    "The motor let go before the masses moved. Look at what pulled the masses in.":
      "El motor soltó la tornamesa antes de que se movieran las masas. Fíjate en qué jaló las masas hacia el eje.",
    "The axle has no friction here, and friction would take energy away. Look at what pulled the masses in.":
      "Aquí el eje no tiene fricción, y la fricción quitaría energía. Fíjate en qué jaló las masas hacia el eje.",
    "A motor spins the turntable up and lets go. Then the strings pull both masses toward the axle while it turns. Watch the tachometer.":
      "Un motor hace girar la tornamesa y la suelta. Luego las cuerdas jalan las dos masas hacia el eje mientras gira. Observa el tacómetro.",
    "Record the trial at 3.00 rad/s with the masses moving from 25 cm to 5 cm for steps 1 to 4. Try other trials too.":
      "Registra la prueba a 3.00 rad/s con las masas moviéndose de 25 cm a 5 cm para los pasos 1 a 4. Prueba otras combinaciones también.",
    "Set 3.00 rad/s, 25 cm to 5 cm": "Poner 3.00 rad/s, de 25 cm a 5 cm",
    "Record this trial": "Registrar esta prueba",
    "Trials recorded: {n}.": "Pruebas registradas: {n}.",
    "Record the 3.00 rad/s, 25 cm to 5 cm trial to open the steps.": "Registra la prueba a 3.00 rad/s, de 25 cm a 5 cm, para abrir los pasos.",
    "turntable: 0.0300 kg·m²": "tornamesa: 0.0300 kg·m²",
    "each mass: m = 0.200 kg": "cada masa: m = 0.200 kg",
    "R = 25 cm before, 5 cm after": "R = 25 cm antes, 5 cm después",
    "Step 1. I = I(turntable) + 2mR². What is the rotational inertia with the masses at 25 cm, before they move?":
      "Paso 1. I = I(tornamesa) + 2mR². ¿Cuál es la inercia rotacional con las masas a 25 cm, antes de que se muevan?",
    "Step 2. With the masses at 5 cm, I = {If}. Nothing outside twists the turntable. What is ω after the masses move?":
      "Paso 2. Con las masas a 5 cm, I = {If}. Nada de afuera tuerce la tornamesa. ¿Cuánto vale ω después de que se mueven las masas?",
    "Step 3. Before the masses moved, K = ½Iω² = {Ki}. Use your ω from step 2. What is the kinetic energy after?":
      "Paso 3. Antes de que se movieran las masas, K = ½Iω² = {Ki}. Usa tu ω del paso 2. ¿Cuál es la energía cinética después?",
    "Step 4. Where did the extra kinetic energy come from?": "Paso 4. ¿De dónde salió la energía cinética extra?",
    "The hand pulling the strings did work on the masses as they moved in":
      "La mano que jaló las cuerdas hizo trabajo sobre las masas mientras se acercaban al eje",
    "Some angular momentum turned into kinetic energy": "Parte del momento angular se convirtió en energía cinética",
    "The motor kept turning the turntable": "El motor siguió haciendo girar la tornamesa",
    "Friction in the axle added energy": "La fricción en el eje agregó energía",
    "With no torque from outside, Iω stays the same: less rotational inertia means faster turning, as when a skater pulls in their arms, and the work of pulling in raises the kinetic energy. Next, drop a ring onto a spinning turntable.":
      "Sin torca externa, Iω se conserva: menos inercia rotacional significa girar más rápido, como cuando una patinadora artística recoge los brazos, y el trabajo de jalar hacia adentro aumenta la energía cinética. Ahora deja caer un anillo sobre una tornamesa que gira.",

    // Part 3 steps
    "Right. L = I(turntable) × ω₀ = (0.0300 kg·m²)(6.00 rad/s) = {value}. The ring is not turning yet, so it adds nothing.":
      "Correcto. L = I(tornamesa) × ω₀ = (0.0300 kg·m²)(6.00 rad/s) = {value}. El anillo todavía no gira, así que no aporta nada.",
    "The ring is not turning before it lands, so it has no angular momentum yet. Use only the turntable's I.":
      "El anillo no gira antes de caer, así que todavía no tiene momento angular. Usa solo la I de la tornamesa.",
    "That is ½Iω², the kinetic energy, in joules. Angular momentum is Iω.": "Eso es ½Iω², la energía cinética, en joules. El momento angular es Iω.",
    "That is the ring's I times ω₀, but the ring is not turning before it lands. Use the turntable's I.":
      "Esa es la I del anillo por ω₀, pero el anillo no gira antes de caer. Usa la I de la tornamesa.",
    "Right. (0.0300 + 0.0150) kg·m² × ω = {L}, so ω = {value}. The tachometer reads {meas} rad/s.":
      "Correcto. (0.0300 + 0.0150) kg·m² × ω = {L}, así que ω = {value}. El tacómetro marca {meas} rad/s.",
    "After the drop both turn together, so divide L by the total I, 0.0300 + 0.0150 kg·m².":
      "Después de la caída los dos giran juntos, así que divide L entre la I total, 0.0300 + 0.0150 kg·m².",
    "ω halves only when the ring's I equals the turntable's. Divide L by the total I.":
      "ω se reduce a la mitad solo cuando la I del anillo es igual a la de la tornamesa. Divide L entre la I total.",
    "The turntable has to speed the ring up, so it slows down. Divide L by the total I.":
      "La tornamesa tiene que hacer girar al anillo, así que se frena. Divide L entre la I total.",
    "Right. K before = ½(0.0300)(6.00)² = {Ki} J and after = ½(0.0450)({wp})² = {Kf} J. Friction while the ring slid turned {lost} J into thermal energy.":
      "Correcto. K antes = ½(0.0300)(6.00)² = {Ki} J y después = ½(0.0450)({wp})² = {Kf} J. La fricción mientras el anillo se deslizaba convirtió {lost} J en energía térmica.",
    "Angular momentum is conserved here, but kinetic energy is not: while the ring slides, friction turns some of it into thermal energy. Work out ½Iω² before and after.":
      "Aquí el momento angular se conserva, pero la energía cinética no: mientras el anillo se desliza, la fricción convierte parte de ella en energía térmica. Calcula ½Iω² antes y después.",
    "The two still turn after the drop, so they still have kinetic energy. Subtract K after from K before.":
      "Los dos siguen girando después de la caída, así que todavía tienen energía cinética. Resta K después a K antes.",
    "That is the kinetic energy after the drop. The loss is K before minus K after.":
      "Esa es la energía cinética después de la caída. La pérdida es K antes menos K después.",
    "Right. (0.0300)(6.00) = (0.0300 + I)({w}), so I = 0.0300 × (6.00 − {w}) ÷ {w} = {value}.":
      "Correcto. (0.0300)(6.00) = (0.0300 + I)({w}), así que I = 0.0300 × (6.00 − {w}) ÷ {w} = {value}.",
    "That is upside down. Solve (0.0300)(6.00) = (0.0300 + I)({w}) for I.": "Eso está al revés. Despeja I de (0.0300)(6.00) = (0.0300 + I)({w}).",
    "Divide by the final ω, {w} rad/s, not by 6.00 rad/s: I = 0.0300 × (6.00 − ω) ÷ ω.":
      "Divide entre la ω final, {w} rad/s, no entre 6.00 rad/s: I = 0.0300 × (6.00 − ω) ÷ ω.",
    "That is the turntable and the ring together. Subtract the turntable's 0.0300 kg·m².":
      "Eso es la tornamesa y el anillo juntos. Resta los 0.0300 kg·m² de la tornamesa.",
    "The rail is off. Spin the turntable up, then drop a ring that is not turning onto it. The ring slides at first, and friction makes the two turn together.":
      "Ya se quitó el riel. Haz girar la tornamesa y luego deja caer sobre ella un anillo que no gira. Al principio el anillo se desliza, y la fricción hace que los dos giren juntos.",
    "Record Ring A at 6.00 rad/s for steps 1 to 3, then Ring X at 6.00 rad/s for step 4.":
      "Registra el Anillo A a 6.00 rad/s para los pasos 1 a 3 y luego el Anillo X a 6.00 rad/s para el paso 4.",
    "Set Ring A at 6.00 rad/s": "Poner el Anillo A a 6.00 rad/s",
    "Set Ring X at 6.00 rad/s": "Poner el Anillo X a 6.00 rad/s",
    "Record this drop": "Registrar esta caída",
    "Drops recorded: {n}.": "Caídas registradas: {n}.",
    "Record Ring A at 6.00 rad/s to open steps 1 to 3.": "Registra el Anillo A a 6.00 rad/s para abrir los pasos 1 a 3.",
    "Ring A: 0.0150 kg·m², not turning": "Anillo A: 0.0150 kg·m², sin girar",
    "Step 1. Before the drop only the turntable turns. What is the angular momentum before the ring lands?":
      "Paso 1. Antes de la caída solo gira la tornamesa. ¿Cuál es el momento angular antes de que caiga el anillo?",
    "Step 2. The friction between the ring and the turntable acts inside the system, so L stays the same. What ω do they share?":
      "Paso 2. La fricción entre el anillo y la tornamesa actúa dentro del sistema, así que L se conserva. ¿Qué ω comparten?",
    "Step 3. How much kinetic energy did the turntable and ring lose when the ring landed?":
      "Paso 3. ¿Cuánta energía cinética perdieron la tornamesa y el anillo cuando cayó el anillo?",
    "{lost} J: from {Ki} J to {Kf} J": "{lost} J: de {Ki} J a {Kf} J",
    "None: kinetic energy is conserved, like angular momentum": "Nada: la energía cinética se conserva, igual que el momento angular",
    "{Ki} J: all of it": "{Ki} J: toda",
    "{Kf} J": "{Kf} J",
    "Find Ring X's rotational inertia": "Encuentra la inercia rotacional del Anillo X",
    "Record Ring X at 6.00 rad/s to open step 4.": "Registra el Anillo X a 6.00 rad/s para abrir el paso 4.",
    "Step 4. Ring X was dropped on the turntable at 6.00 rad/s, and the tachometer reads {w} rad/s. What is Ring X's rotational inertia?":
      "Paso 4. El Anillo X cayó sobre la tornamesa a 6.00 rad/s, y el tacómetro marca {w} rad/s. ¿Cuál es la inercia rotacional del Anillo X?",
    "In a rotational collision the total angular momentum stays the same, but kinetic energy is lost to thermal energy while the objects slide. Next, explain what pulling the masses in conserves.":
      "En una colisión rotacional el momento angular total se conserva, pero se pierde energía cinética como energía térmica mientras los objetos se deslizan. Ahora explica qué se conserva al acercar las masas al eje.",

    // Part 4: claim, evidence and reasoning
    "When the strings pulled the masses in, the turntable's angular momentum {L} and its kinetic energy {K}.":
      "Cuando las cuerdas acercaron las masas al eje, el momento angular de la tornamesa {L} y su energía cinética {K}.",
    "stayed the same": "se mantuvo igual",
    "increased": "aumentó",
    "decreased": "disminuyó",
    "In the trial at 3.00 rad/s, Iω was {Li} before the pull and {Lf} after, and ½Iω² went from {Ki} to {Kf}.":
      "En la prueba a 3.00 rad/s, Iω era {Li} antes del jalón y {Lf} después, y ½Iω² pasó de {Ki} a {Kf}.",
    "The strings pull each mass straight toward the axle, so they make {torque} about it, and Iω cannot change. Moving the masses in makes I {I}, so ω {w}. The hand pulling the strings does {work} on the masses, and that raises the kinetic energy.":
      "Las cuerdas jalan cada masa directo hacia el eje, así que producen {torque} respecto a él, e Iω no puede cambiar. Acercar las masas al eje hace que I sea {I}, así que ω {w}. La mano que jala las cuerdas hace {work} sobre las masas, y eso aumenta la energía cinética.",
    "no torque": "cero torca",
    "a torque that speeds it up": "una torca que la acelera",
    "a torque that slows it down": "una torca que la frena",
    "smaller": "más pequeña",
    "larger": "más grande",
    "no different": "igual que antes",
    "goes up": "aumenta",
    "goes down": "disminuye",
    "stays the same": "se mantiene igual",
    "positive work": "trabajo positivo",
    "no work": "cero trabajo",
    "negative work": "trabajo negativo",
    "Word bank: angular momentum": "Banco de palabras: momento angular",
    "Word bank: kinetic energy": "Banco de palabras: energía cinética",
    "Word bank: Iω after the pull": "Banco de palabras: Iω después del jalón",
    "Word bank: ½Iω² after the pull": "Banco de palabras: ½Iω² después del jalón",
    "Word bank: the strings' torque": "Banco de palabras: la torca de las cuerdas",
    "Word bank: the rotational inertia": "Banco de palabras: la inercia rotacional",
    "Word bank: the angular velocity": "Banco de palabras: la velocidad angular",
    "Word bank: the hand's work": "Banco de palabras: el trabajo de la mano",
    "A force that points straight at the axle has no lever arm, so its torque about the axle is zero.":
      "Una fuerza que apunta directo al eje no tiene brazo de palanca, así que su torca respecto al eje es cero.",
    "I = I(turntable) + 2mR², and R got smaller.": "I = I(tornamesa) + 2mR², y R se hizo más pequeño.",
    "Iω stays the same, so when I gets smaller, ω must get bigger.":
      "Iω se conserva, así que cuando I se hace más pequeña, ω tiene que hacerse más grande.",
    "The masses move the way the strings pull them, so the strings do positive work. That is where the extra kinetic energy comes from.":
      "Las masas se mueven en la dirección en que las jalan las cuerdas, así que las cuerdas hacen trabajo positivo. De ahí sale la energía cinética extra.",
    "Choose a word for both blanks in the claim.": "Elige una palabra para los dos espacios de la afirmación.",
    "Look at Iω before and after in part 2: did it change?": "Fíjate en Iω antes y después en la parte 2: ¿cambió?",
    "Look at ½Iω² before and after in part 2: the turntable spun faster with less rotational inertia.":
      "Fíjate en ½Iω² antes y después en la parte 2: la tornamesa giró más rápido con menos inercia rotacional.",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Iω after = I after × the tachometer reading after the pull, 0.0310 kg·m² × ω.":
      "Iω después = I después × la lectura del tacómetro después del jalón, 0.0310 kg·m² × ω.",
    "Use ½Iω² with I after and the tachometer reading after the pull.": "Usa ½Iω² con I después y la lectura del tacómetro después del jalón.",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "What stays the same when the masses are pulled in?": "¿Qué se conserva cuando se acercan las masas al eje?",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está respaldada.",
    "Some sentences need work. Read the notes, change a word and check again.":
      "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench.":
      "Arma una explicación. Toca una palabra en cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados de la mesa.",
    "An angular impulse changes angular momentum: τΔt = ΔL. With no torque from outside, angular momentum stays the same, so pulling mass in speeds a turntable up and a dropped ring slows it down. Kinetic energy does not have to stay the same.":
      "Un impulso angular cambia el momento angular: τΔt = ΔL. Sin torca externa, el momento angular se conserva, así que acercar masa al eje acelera una tornamesa y un anillo que cae la frena. La energía cinética no tiene por qué conservarse.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.":
      "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos abajo.",

    // Copy my data
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "held for {hold} s": "durante {hold} s",
    "Wheel X's rotational inertia (medium pull)": "Inercia rotacional de la Rueda X (jalón medio)",
    "Wheel X's rotational inertia (from the slope)": "Inercia rotacional de la Rueda X (con la pendiente)",
    "Trial {n}": "Prueba {n}",
    "ω₀ = {w0} rad/s, masses from {from} cm to {to} cm, ω after = {w} rad/s": "ω₀ = {w0} rad/s, masas de {from} cm a {to} cm, ω después = {w} rad/s",
    "ω₀ = {w0} rad/s, ω after = {w} rad/s": "ω₀ = {w0} rad/s, ω después = {w} rad/s",
    "Ring X's rotational inertia": "Inercia rotacional del Anillo X",
    "Open this run": "Abrir este ensayo",
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.":
      "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",

    // Lab check: the shared labels, word for word as in the other lab checks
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
    // Lab check, question 1
    "Angular impulse": "Impulso angular",
    "Choose the pull with {F} N held for {hold} s and pull the string. What angular impulse does the string give Wheel X?":
      "Elige el jalón de {F} N durante {hold} s y jala la cuerda. ¿Qué impulso angular le da la cuerda a la Rueda X?",
    "The force rises for 0.10 s and falls for 0.10 s. Those two triangles add up to one 0.10 s strip, so the area is F × (hold time + 0.10 s).":
      "La fuerza sube durante 0.10 s y baja durante 0.10 s. Esos dos triángulos suman una franja de 0.10 s, así que el área es F × (tiempo sostenido + 0.10 s).",
    "The area under the force graph is {F} N × ({hold} s + 0.10 s) = {area}. The string pulls at r = 0.050 m, so the angular impulse is 0.050 m × {area} = {jRight}.":
      "El área bajo la gráfica de fuerza es {F} N × ({hold} s + 0.10 s) = {area}. La cuerda jala en r = 0.050 m, así que el impulso angular es 0.050 m × {area} = {jRight}.",
    // Lab check, question 2
    "Wheel X's rotational inertia": "Inercia rotacional de la Rueda X",
    "Use the same pull. Wheel X starts from rest, and the tachometer reads ω after the pull. What is Wheel X's rotational inertia?":
      "Usa el mismo jalón. La Rueda X parte del reposo, y el tacómetro marca ω después del jalón. ¿Cuál es la inercia rotacional de la Rueda X?",
    "The tachometer reads {w}. From rest, ΔL = Iω, so I = {jRight} ÷ {w} = {iRight}.":
      "El tacómetro marca {w}. Desde el reposo, ΔL = Iω, así que I = {jRight} ÷ {w} = {iRight}.",
    // Lab check, question 3
    "Set the spin-up speed to {w0} rad/s, start the masses at {from} cm and move them to {to} cm. Using Iω before = Iω after, what ω do you predict after the masses move?":
      "Pon el giro inicial en {w0} rad/s, empieza con las masas a {from} cm y muévelas a {to} cm. Con Iω antes = Iω después, ¿qué ω predices después de que se mueven las masas?",
    "I before = 0.0300 kg·m² + 2(0.200 kg)({fromm} m)² = {ii} and I after = 0.0300 kg·m² + 2(0.200 kg)({tom} m)² = {if}. ω = ({ii})({w0} rad/s) ÷ ({if}) = {pRight}. The tachometer reads {meas}.":
      "I antes = 0.0300 kg·m² + 2(0.200 kg)({fromm} m)² = {ii} e I después = 0.0300 kg·m² + 2(0.200 kg)({tom} m)² = {if}. ω = ({ii})({w0} rad/s) ÷ ({if}) = {pRight}. El tacómetro marca {meas}.",
    // Lab check, question 4
    "Kinetic energy change": "Cambio de energía cinética",
    "Use the same trial. By what factor does the turntable's kinetic energy change, K after ÷ K before?":
      "Usa la misma prueba. ¿En qué factor cambia la energía cinética de la tornamesa, K después ÷ K antes?",
    "Angular momentum stays the same, but kinetic energy does not have to. K = ½Iω² = L² ÷ 2I.":
      "El momento angular se conserva, pero la energía cinética no tiene por qué conservarse. K = ½Iω² = L² ÷ 2I.",
    "K = ½Iω² = L² ÷ 2I, and L stays the same, so K after ÷ K before = I before ÷ I after = {ii} ÷ {if} = {eRight}. The extra energy is the work the hand did pulling the strings.":
      "K = ½Iω² = L² ÷ 2I, y L se conserva, así que K después ÷ K antes = I antes ÷ I después = {ii} ÷ {if} = {eRight}. La energía extra es el trabajo que hizo la mano al jalar las cuerdas.",
    // Lab check, question 5
    "Choose Ring X, spin the turntable up to {drop} rad/s and drop the ring. What is Ring X's rotational inertia?":
      "Elige el Anillo X, haz girar la tornamesa a {drop} rad/s y deja caer el anillo. ¿Cuál es la inercia rotacional del Anillo X?",
    "That is upside down. Solve (0.0300)(ω₀) = (0.0300 + I)(ω) for I.": "Eso está al revés. Despeja I de (0.0300)(ω₀) = (0.0300 + I)(ω).",
    "Divide by the final ω, not by ω₀: I = 0.0300 × (ω₀ − ω) ÷ ω.": "Divide entre la ω final, no entre ω₀: I = 0.0300 × (ω₀ − ω) ÷ ω.",
    "The tachometer reads {xw}. (0.0300)({drop}) = (0.0300 + I)({xwn}), so I = 0.0300 × ({drop} − {xwn}) ÷ {xwn} = {xRight}.":
      "El tacómetro marca {xw}. (0.0300)({drop}) = (0.0300 + I)({xwn}), así que I = 0.0300 × ({drop} − {xwn}) ÷ {xwn} = {xRight}."
  };
  const copy = Object.freeze({title: "Angular Momentum Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no force, speed or rotational inertia is written here. Each wrong choice is a common mistake. setup is
  // the part and settings the question needs ("cp", "cw0", "cfrom", "cto" and "cdrop" are the run's own settings). The
  // question ids and titles are also the completion code's stat keys and labels (AMLC).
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
      {id: "impulse", title: "Angular impulse", setup: {part: 1, pull: "cp"},
        question: "Choose the pull with {F} N held for {hold} s and pull the string. What angular impulse does the string give Wheel X?",
        choices: [["right", "{jRight}", null], ["total", "{jTotal}", "total"], ["diam", "{jDiam}", "diam"], ["nor", "{jNor}", "nor"]],
        feedback: {
          total: "The force rises for 0.10 s and falls for 0.10 s. Those two triangles add up to one 0.10 s strip, so the area is F × (hold time + 0.10 s).",
          diam: "Use the spool's radius, 0.050 m, not its diameter.",
          nor: "That is the impulse of the force, in N·s. The angular impulse is the torque's impulse: multiply by r = 0.050 m."
        },
        explanation: "The area under the force graph is {F} N × ({hold} s + 0.10 s) = {area}. The string pulls at r = 0.050 m, so the angular impulse is 0.050 m × {area} = {jRight}."},
      {id: "wheel", title: "Wheel X's rotational inertia", setup: {part: 1, pull: "cp"},
        question: "Use the same pull. Wheel X starts from rest, and the tachometer reads ω after the pull. What is Wheel X's rotational inertia?",
        choices: [["right", "{iRight}", null], ["flip", "{iFlip}", "flip"], ["times", "{iTimes}", "times"], ["sq", "{iSq}", "sq"]],
        feedback: {
          flip: "That is ω ÷ ΔL, upside down. ΔL = Iω, so I = ΔL ÷ ω.",
          times: "ΔL = Iω, so divide the angular impulse by ω. Do not multiply.",
          sq: "That divides by ω². Angular momentum is Iω, not Iω²: divide by ω once."
        },
        explanation: "The tachometer reads {w}. From rest, ΔL = Iω, so I = {jRight} ÷ {w} = {iRight}."},
      {id: "pullin", title: "Pulling the masses in", setup: {part: 2, w0: "cw0", from: "cfrom", to: "cto"},
        question: "Set the spin-up speed to {w0} rad/s, start the masses at {from} cm and move them to {to} cm. Using Iω before = Iω after, what ω do you predict after the masses move?",
        choices: [["right", "{pRight}", null], ["flip", "{pFlip}", "flip"], ["radius", "{pRadius}", "radius"], ["same", "{pSame}", "same"]],
        feedback: {
          flip: "Less rotational inertia means faster, not slower: I before × ω before = I after × ω after.",
          radius: "ω does not follow R. Iω stays the same, and I includes the turntable, which does not change.",
          same: "The strings make no torque, so angular momentum, Iω, stays the same. I got smaller, so ω must grow."
        },
        explanation: "I before = 0.0300 kg·m² + 2(0.200 kg)({fromm} m)² = {ii} and I after = 0.0300 kg·m² + 2(0.200 kg)({tom} m)² = {if}. ω = ({ii})({w0} rad/s) ÷ ({if}) = {pRight}. The tachometer reads {meas}."},
      {id: "energy", title: "Kinetic energy change", setup: {part: 2, w0: "cw0", from: "cfrom", to: "cto"},
        question: "Use the same trial. By what factor does the turntable's kinetic energy change, K after ÷ K before?",
        choices: [["right", "{eRight}", null], ["one", "{eOne}", "one"], ["flip", "{eFlip}", "flip"], ["sq", "{eSq}", "sq"]],
        feedback: {
          one: "Angular momentum stays the same, but kinetic energy does not have to. K = ½Iω² = L² ÷ 2I.",
          flip: "K = ½Iω² = L² ÷ 2I. With the same L and a smaller I, K goes up, not down.",
          sq: "K = ½Iω² = L² ÷ 2I goes up by I before ÷ I after, not by its square."
        },
        explanation: "K = ½Iω² = L² ÷ 2I, and L stays the same, so K after ÷ K before = I before ÷ I after = {ii} ÷ {if} = {eRight}. The extra energy is the work the hand did pulling the strings."},
      {id: "ringx", title: "Ring X's rotational inertia", setup: {part: 3, ring: "X", drop: "cdrop"},
        question: "Choose Ring X, spin the turntable up to {drop} rad/s and drop the ring. What is Ring X's rotational inertia?",
        choices: [["right", "{xRight}", null], ["flip", "{xFlip}", "flip"], ["over", "{xOver}", "over"], ["total", "{xTotal}", "total"]],
        feedback: {
          flip: "That is upside down. Solve (0.0300)(ω₀) = (0.0300 + I)(ω) for I.",
          over: "Divide by the final ω, not by ω₀: I = 0.0300 × (ω₀ − ω) ÷ ω.",
          total: "That is the turntable and the ring together. Subtract the turntable's 0.0300 kg·m²."
        },
        explanation: "The tachometer reads {xw}. (0.0300)({drop}) = (0.0300 + I)({xwn}), so I = 0.0300 × ({drop} − {xwn}) ÷ {xwn} = {xRight}."}
    ]
  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="angular-momentum-lab"]');
  if (root) root.addEventListener("zsa-am:request-data", event => event.detail.receive(api));
}());
