(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lesson Efecto fotoeléctrico: efecto
  // fotoeléctrico, fotoelectrones, frecuencia umbral (ν₀, nu cero), fotón, constante de Planck, energía cinética (KE),
  // brillo (intensidad), tenue, longitud de onda, frecuencia, luz ultravioleta (UV), liberar y sacar electrones,
  // banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. New terms (tubo fotoeléctrico, tubo al vacío,
  // contador de electrones, longitud de onda umbral, placa de metal, rapidez de los electrones, Metal X) are in
  // SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units stay as written (nm, m, s⁻¹, J, J·s).
  const es = {
    // Page, header and dialogs
    "Photoelectric Effect Lab": "Laboratorio del efecto fotoeléctrico",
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
    "Shine light on a metal plate in a vacuum tube and watch for electrons. Find out what brightness and color each do, find the threshold of an unknown metal, then find the energy of its electrons.":
      "Haz brillar luz sobre una placa de metal dentro de un tubo al vacío y observa si salen electrones. Descubre qué hace el brillo y qué hace el color, encuentra el umbral de un metal desconocido y luego calcula la energía de sus electrones.",
    "Part 1: Shine bright red, dim violet and bright violet light on potassium and record each trial.":
      "Parte 1: Haz brillar luz roja brillante, violeta tenue y violeta brillante sobre el potasio y registra cada prueba.",
    "Part 2: Find the longest wavelength that frees electrons from Metal X. Work out its threshold frequency and name the metal.":
      "Parte 2: Encuentra la longitud de onda más larga que libera electrones del Metal X. Calcula su frecuencia umbral y nombra el metal.",
    "Part 3: Find the kinetic energy of each electron for one wavelength, then try a wavelength past the threshold.":
      "Parte 3: Calcula la energía cinética de cada electrón para una longitud de onda y luego prueba una longitud de onda más allá del umbral.",
    "Part 4: Build a claim, evidence and reasoning for why bright light can fail to free electrons.":
      "Parte 4: Arma una afirmación, evidencia y razonamiento sobre por qué una luz brillante puede no liberar electrones.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same Metal X.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir el mismo Metal X.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "Each metal's threshold wavelength comes from its work function in the CRC Handbook of Chemistry and Physics, rounded to the nearest nanometer. Real surfaces vary, so other tables list slightly different values.":
      "La longitud de onda umbral de cada metal sale de su función de trabajo en el CRC Handbook of Chemistry and Physics, redondeada al nanómetro más cercano. Las superficies reales varían, así que otras tablas dan valores un poco distintos.",
    "The counter is scaled: it shows 200 electrons per second for each brightness level. In a real phototube, the number also depends on the wavelength and the metal.":
      "El contador está a escala: muestra 200 electrones por segundo por cada nivel de brillo. En un tubo fotoeléctrico real, el número también depende de la longitud de onda y del metal.",
    "In this model, every photon above the threshold frees one electron, and every electron leaves with the same kinetic energy. In a real metal, most photons free no electron, and the electrons leave with a spread of energies up to KE = hν − hν₀.":
      "En este modelo, cada fotón por encima del umbral libera un electrón, y todos los electrones salen con la misma energía cinética. En un metal real, la mayoría de los fotones no liberan ningún electrón, y los electrones salen con energías distintas, hasta KE = hν − hν₀.",
    "Each run comes from a run number (a seed), so the same run number always gives the same Metal X.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da el mismo Metal X.",
    "All activities": "Todas las actividades",

    // Metals, colors and speeds
    "cesium": "cesio",
    "potassium": "potasio",
    "sodium": "sodio",
    "barium": "bario",
    "calcium": "calcio",
    "magnesium": "magnesio",
    "zinc": "zinc",
    "Cesium": "Cesio",
    "Potassium": "Potasio",
    "Sodium": "Sodio",
    "Barium": "Bario",
    "Calcium": "Calcio",
    "Magnesium": "Magnesio",
    "Zinc": "Zinc",
    "Metal X": "Metal X",
    "ultraviolet": "ultravioleta",
    "violet": "violeta",
    "blue": "azul",
    "green": "verde",
    "yellow": "amarillo",
    "orange": "naranja",
    "red": "rojo",
    // Speed words (la rapidez is feminine)
    "no electrons": "sin electrones",
    "very low": "muy baja",
    "low": "baja",
    "medium": "media",
    "high": "alta",

    // Run bar and progress
    "Run number {n}": "Número de ensayo {n}",
    "Every run starts with potassium and has its own Metal X.": "Cada ensayo empieza con potasio y tiene su propio Metal X.",
    "A new run gives a new Metal X and clears your trials and answers. Start a new run?":
      "Un ensayo nuevo da un Metal X nuevo y borra tus pruebas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. Metal X is new, and your trials and answers are cleared.": "Ensayo nuevo. El Metal X es nuevo y se borraron tus pruebas y respuestas.",
    "Brightness and color": "Brillo y color",
    "Find the threshold": "Encuentra el umbral",
    "Electron energy": "Energía de los electrones",
    "Explain it": "Explícalo",
    "(done)": "(hecho)",
    "Part {n} of 4": "Parte {n} de 4",

    // The bench
    "Lamp: {nm} nm (ultraviolet, invisible), brightness {level} of 5.": "Lámpara: {nm} nm (ultravioleta, invisible), brillo {level} de 5.",
    "Lamp: {nm} nm ({color}), brightness {level} of 5.": "Lámpara: {nm} nm ({color}), brillo {level} de 5.",
    "Electron counter: the lamp is off.": "Contador de electrones: la lámpara está apagada.",
    "Electron counter: {count} electrons per second.": "Contador de electrones: {count} electrones por segundo.",
    "Electron counter: 0 electrons per second. No electrons come out.": "Contador de electrones: 0 electrones por segundo. No sale ningún electrón.",
    "Electron speed: no electrons.": "Rapidez de los electrones: no hay electrones.",
    "Electron speed: {speed}.": "Rapidez de los electrones: {speed}.",
    "A lamp shines on a potassium plate inside a glass vacuum tube. A wire joins the plate to an electron counter.":
      "Una lámpara ilumina una placa de potasio dentro de un tubo de vidrio al vacío. Un cable une la placa con un contador de electrones.",
    "A lamp shines on the Metal X plate inside a glass vacuum tube. A wire joins the plate to an electron counter.":
      "Una lámpara ilumina la placa del Metal X dentro de un tubo de vidrio al vacío. Un cable une la placa con un contador de electrones.",
    "The lamp is off.": "La lámpara está apagada.",
    "The lamp is on.": "La lámpara está encendida.",
    "Electrons fly off the plate: {count} per second, speed {speed}.": "Los electrones salen volando de la placa: {count} por segundo, rapidez {speed}.",
    "The light reaches the plate, but no electrons come out.": "La luz llega a la placa, pero no sale ningún electrón.",
    "Lamp": "Lámpara",
    "Turn off the lamp": "Apagar la lámpara",
    "Turn on the lamp": "Encender la lámpara",
    "Wavelength (nm)": "Longitud de onda (nm)",
    "Shorter wavelength by {n} nm": "Longitud de onda {n} nm más corta",
    "Longer wavelength by {n} nm": "Longitud de onda {n} nm más larga",
    "Brightness": "Brillo",
    "Brightness (1 = dim, 5 = bright)": "Brillo (1 = tenue, 5 = brillante)",
    "Brightness {n}": "Brillo {n}",
    "Your results": "Tus resultados",
    "Potassium trials": "Pruebas con potasio",
    "Trial": "Prueba",
    "Color": "Color",
    "Electrons per second": "Electrones por segundo",
    "Electron speed": "Rapidez de los electrones",
    "No trials yet.": "Todavía no hay pruebas.",
    "Threshold frequencies": "Frecuencias umbral",
    "Metal": "Metal",
    "Threshold frequency, ν₀": "Frecuencia umbral, ν₀",
    "Threshold wavelength": "Longitud de onda umbral",
    "Not found yet": "Todavía no se encuentra",
    "Not identified yet": "Todavía no se identifica",
    "Kinetic energy at {nm} nm": "Energía cinética a {nm} nm",

    // Task card, shared
    "Go on to {part}": "Seguir con {part}",
    "Check": "Comprobar",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Pick one answer.": "Elige una respuesta.",

    // Part 1
    "A potassium plate sits in the vacuum tube. Shine light of different colors and brightness on it, and record each trial. Start with the three trials below, then try your own.":
      "Hay una placa de potasio dentro del tubo al vacío. Haz brillar sobre ella luz de distintos colores y brillos, y registra cada prueba. Empieza con las tres pruebas de abajo y luego prueba las tuyas.",
    "Safety: a real ultraviolet lamp can burn your eyes and skin. Never look into it, and use the shield your teacher gives you.":
      "Seguridad: una lámpara ultravioleta real puede quemarte los ojos y la piel. Nunca la mires directamente y usa la protección que te dé tu maestro.",
    "Bright red: 650 nm, brightness 5": "Rojo brillante: 650 nm, brillo 5",
    "Dim violet: 400 nm, brightness 1": "Violeta tenue: 400 nm, brillo 1",
    "Bright violet: 400 nm, brightness 5": "Violeta brillante: 400 nm, brillo 5",
    "Record this trial": "Registrar esta prueba",
    "Turn on the lamp first.": "Primero enciende la lámpara.",
    "That trial is already in the table (trial {n}).": "Esa prueba ya está en la tabla (prueba {n}).",
    "The table is full. Start a new run to clear it.": "La tabla está llena. Empieza un ensayo nuevo para borrarla.",
    "Trial {n} recorded.": "Prueba {n} registrada.",
    "Trials recorded: {n}.": "Pruebas registradas: {n}.",
    "Record at least three trials, with at least one that frees electrons and one that does not, to unlock the questions.":
      "Registra al menos tres pruebas, con al menos una que libere electrones y una que no, para desbloquear las preguntas.",
    "Bright red light freed no electrons from potassium, but dim violet light did. Why?":
      "La luz roja brillante no liberó ningún electrón del potasio, pero la luz violeta tenue sí. ¿Por qué?",
    "Each violet photon has more energy than a red photon, and one photon frees one electron.":
      "Cada fotón violeta tiene más energía que un fotón rojo, y un fotón libera un electrón.",
    "The violet light was brighter.": "La luz violeta era más brillante.",
    "Red light needs more time to build up enough energy.": "La luz roja necesita más tiempo para juntar suficiente energía.",
    "Red light has a shorter wavelength than violet light.": "La luz roja tiene una longitud de onda más corta que la luz violeta.",
    "Right. A violet photon has a higher frequency, so it carries more energy (E = hν). One photon frees one electron, so only photons with enough energy work.":
      "Correcto. Un fotón violeta tiene una frecuencia más alta, así que lleva más energía (E = hν). Un fotón libera un electrón, así que solo funcionan los fotones con energía suficiente.",
    "The violet light was dim, brightness 1. Brightness is the number of photons, not the energy of each one.":
      "La luz violeta era tenue, brillo 1. El brillo es el número de fotones, no la energía de cada uno.",
    "Electrons came out of potassium right away or not at all. One electron cannot add up the energy of many red photons.":
      "Los electrones salieron del potasio de inmediato o no salieron. Un electrón no puede sumar la energía de muchos fotones rojos.",
    "Red light has the longest wavelength of the visible colors, so it has the lowest frequency and the least energy per photon.":
      "La luz roja tiene la longitud de onda más larga de los colores visibles, así que tiene la frecuencia más baja y la menor energía por fotón.",
    "Compare dim violet and bright violet light. What does a brighter lamp change?":
      "Compara la luz violeta tenue y la violeta brillante. ¿Qué cambia una lámpara más brillante?",
    "More electrons come out each second, and each one moves at the same speed.":
      "Salen más electrones cada segundo, y cada uno se mueve con la misma rapidez.",
    "Each electron moves faster.": "Cada electrón se mueve más rápido.",
    "More electrons come out, and each one moves faster.": "Salen más electrones, y cada uno se mueve más rápido.",
    "Nothing changes.": "No cambia nada.",
    "Right. Brightness is the number of photons. More photons free more electrons, but each photon has the same energy, so each electron moves at the same speed.":
      "Correcto. El brillo es el número de fotones. Más fotones liberan más electrones, pero cada fotón tiene la misma energía, así que cada electrón se mueve con la misma rapidez.",
    "Look at the speed bar: it stays the same. A brighter lamp gives more photons, not stronger ones.":
      "Mira la barra de rapidez: se queda igual. Una lámpara más brillante da más fotones, no fotones más fuertes.",
    "The counter goes up, but the speed bar stays the same. Only the frequency changes the speed.":
      "El contador sube, pero la barra de rapidez se queda igual. Solo la frecuencia cambia la rapidez.",
    "Look at the electron counter: it goes up with the brightness.": "Mira el contador de electrones: sube con el brillo.",
    "Brightness sets how many electrons come out. Color, the frequency, sets whether they come out and how fast. Now find the threshold of Metal X.":
      "El brillo decide cuántos electrones salen. El color, es decir, la frecuencia, decide si salen y qué tan rápido. Ahora encuentra el umbral del Metal X.",

    // Part 2
    "Metal X is one of the metals in the table. Find the longest wavelength that still frees electrons from it: its threshold wavelength. Change the wavelength and watch the counter. Use the 1 nm buttons near the edge.":
      "El Metal X es uno de los metales de la tabla. Encuentra la longitud de onda más larga que todavía libera electrones de él: su longitud de onda umbral. Cambia la longitud de onda y observa el contador. Usa los botones de 1 nm cerca del límite.",
    "Record the threshold": "Registrar el umbral",
    "Right. Electrons come out at {nm} nm but not at {next} nm, so the threshold wavelength is {nm} nm.":
      "Correcto. Salen electrones a {nm} nm, pero no a {next} nm, así que la longitud de onda umbral es {nm} nm.",
    "No electrons come out at {nm} nm. Try shorter wavelengths, toward the violet and ultraviolet.":
      "No sale ningún electrón a {nm} nm. Prueba longitudes de onda más cortas, hacia el violeta y el ultravioleta.",
    "Electrons still come out at {next} nm. The threshold is the longest wavelength that still frees electrons.":
      "Todavía salen electrones a {next} nm. El umbral es la longitud de onda más larga que todavía libera electrones.",
    "Step 1. What is {nm} nm in meters?": "Paso 1. ¿Cuánto es {nm} nm en metros?",
    "Step 2. What is the threshold frequency of Metal X, ν₀ = c ÷ λ?": "Paso 2. ¿Cuál es la frecuencia umbral del Metal X, ν₀ = c ÷ λ?",
    "Compare with the table. Which metal is Metal X?": "Compara con la tabla. ¿Qué metal es el Metal X?",
    "Find the threshold frequency in step 2 first.": "Primero encuentra la frecuencia umbral en el paso 2.",
    "Right. The threshold frequency of Metal X, {nu0}, matches that of {metal}.": "Correcto. La frecuencia umbral del Metal X, {nu0}, coincide con la del {metal}.",
    "The threshold frequency of {metal} is {other}, not {nu0}.": "La frecuencia umbral del {metal} es {other}, no {nu0}.",
    "You found Metal X from its threshold. Next, find how much energy each electron carries away.":
      "Identificaste el Metal X por su umbral. Ahora calcula cuánta energía se lleva cada electrón.",
    "Right. {nm} nm = {nm} × 10⁻⁹ m = {value}.": "Correcto. {nm} nm = {nm} × 10⁻⁹ m = {value}.",
    "Moving the decimal two places left makes the number smaller, so the exponent goes up by two: from −9 to −7.":
      "Mover el punto decimal dos lugares a la izquierda hace el número más pequeño, así que el exponente sube dos: de −9 a −7.",
    "When the decimal moves left, the exponent goes up, from −9 to −7, not down.":
      "Cuando el punto decimal se mueve a la izquierda, el exponente sube, de −9 a −7, no baja.",
    "A nanometer is much smaller than a meter. Multiply by 10⁻⁹, not by 10⁹.":
      "Un nanómetro es mucho más pequeño que un metro. Multiplica por 10⁻⁹, no por 10⁹.",
    "Right. ν = c ÷ λ = (2.998 × 10⁸ m/s) ÷ ({m}) = {value}.": "Correcto. ν = c ÷ λ = (2.998 × 10⁸ m/s) ÷ ({m}) = {value}.",
    "That is λ ÷ c. Rearrange c = λν to get ν = c ÷ λ.": "Eso es λ ÷ c. Despeja c = λν para obtener ν = c ÷ λ.",
    "That is c × λ. Rearrange c = λν to get ν = c ÷ λ.": "Eso es c × λ. Despeja c = λν para obtener ν = c ÷ λ.",
    "That used λ in nanometers. Use λ in meters, because c is in meters per second.":
      "Ahí usaste λ en nanómetros. Usa λ en metros, porque c está en metros por segundo.",
    "Right. E = hν = (6.626 × 10⁻³⁴ J·s)({nu}) = {value}.": "Correcto. E = hν = (6.626 × 10⁻³⁴ J·s)({nu}) = {value}.",
    "That is h ÷ ν. The energy of a photon is E = hν, h times ν.": "Eso es h ÷ ν. La energía de un fotón es E = hν, h por ν.",
    "That is h × λ. Use the frequency: E = hν.": "Eso es h × λ. Usa la frecuencia: E = hν.",
    "That energy came from the frequency worked out in nanometers. Start from λ in meters.":
      "Esa energía salió de la frecuencia calculada en nanómetros. Empieza con λ en metros.",

    // Part 3
    "Shine {nm} nm light on Metal X. Each electron leaves with some kinetic energy (KE). Find it one step at a time.":
      "Haz brillar luz de {nm} nm sobre el Metal X. Cada electrón sale con cierta energía cinética (KE). Calcúlala paso a paso.",
    "Set the lamp to {nm} nm": "Poner la lámpara en {nm} nm",
    "ν₀ = ? (find it in part 2)": "ν₀ = ? (encuéntrala en la parte 2)",
    "Step 2. What is the frequency of this light?": "Paso 2. ¿Cuál es la frecuencia de esta luz?",
    "Step 3. What is the energy of one photon, hν?": "Paso 3. ¿Cuál es la energía de un fotón, hν?",
    "Step 4. What is the kinetic energy of each electron?": "Paso 4. ¿Cuál es la energía cinética de cada electrón?",
    "Step 4 needs the threshold frequency of Metal X. Find it in part 2 first.":
      "El paso 4 necesita la frecuencia umbral del Metal X. Primero encuéntrala en la parte 2.",
    "Right. ν − ν₀ = {diff}, and KE = h(ν − ν₀) = (6.626 × 10⁻³⁴ J·s)({diff}) = {value}.":
      "Correcto. ν − ν₀ = {diff}, y KE = h(ν − ν₀) = (6.626 × 10⁻³⁴ J·s)({diff}) = {value}.",
    "That is hν, the energy of the whole photon. Subtract hν₀, the energy needed to free the electron.":
      "Eso es hν, la energía de todo el fotón. Resta hν₀, la energía necesaria para liberar al electrón.",
    "Subtract the threshold, do not add it: KE = h(ν − ν₀).": "Resta el umbral, no lo sumes: KE = h(ν − ν₀).",
    "Kinetic energy cannot be negative. Subtract in the other order: ν − ν₀.":
      "La energía cinética no puede ser negativa. Resta en el otro orden: ν − ν₀.",
    "Set the lamp to {nm} nm, brightness 5": "Poner la lámpara en {nm} nm, brillo 5",
    "Now shine bright {nm} nm light on Metal X. What happens?": "Ahora haz brillar luz brillante de {nm} nm sobre el Metal X. ¿Qué pasa?",
    "No electrons come out, because the frequency is below the threshold.": "No sale ningún electrón, porque la frecuencia está por debajo del umbral.",
    "A few electrons come out, because the light is bright.": "Salen unos cuantos electrones, porque la luz es brillante.",
    "Electrons come out after the lamp has been on for a while.": "Salen electrones después de que la lámpara lleva un rato encendida.",
    "Electrons come out with a negative kinetic energy.": "Salen electrones con una energía cinética negativa.",
    "Right. At {long} nm, ν = {nu}, which is below ν₀ = {nu0}. Each photon is too weak, and more photons do not help.":
      "Correcto. A {long} nm, ν = {nu}, que está por debajo de ν₀ = {nu0}. Cada fotón es demasiado débil, y más fotones no ayudan.",
    "Brightness adds photons, not energy per photon. Turn the lamp to brightness 5 at {long} nm and watch the counter.":
      "El brillo agrega fotones, no energía por fotón. Pon la lámpara en brillo 5 a {long} nm y observa el contador.",
    "Electrons come out right away or not at all. One electron cannot save up the energy of many photons.":
      "Los electrones salen de inmediato o no salen. Un electrón no puede juntar la energía de muchos fotones.",
    "A negative kinetic energy is impossible. It means no electron comes out.":
      "Una energía cinética negativa es imposible. Significa que no sale ningún electrón.",
    "The photon's energy pays to free the electron, and the rest becomes kinetic energy. Below the threshold, nothing is left to free it. Now explain it.":
      "La energía del fotón paga la liberación del electrón, y lo que sobra se convierte en energía cinética. Por debajo del umbral, no alcanza para liberarlo. Ahora explícalo.",

    // Part 4: the claim, evidence and reasoning builder
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench.":
      "Arma una explicación. Toca una palabra en cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados de la mesa.",
    "Why doesn't bright {nm} nm light free electrons from Metal X?": "¿Por qué la luz brillante de {nm} nm no libera electrones del Metal X?",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Light at {long} nm, even at full brightness, {result}.": "La luz de {long} nm, aun con el brillo al máximo, {result}.",
    "frees no electrons from Metal X": "no libera ningún electrón del Metal X",
    "frees a few slow electrons from Metal X": "libera unos cuantos electrones lentos del Metal X",
    "frees many electrons from Metal X": "libera muchos electrones del Metal X",
    "At {long} nm, ν = {nu}. That is {compare} the threshold frequency of Metal X, {nu0}. In part 1, a brighter lamp gave {bright}.":
      "A {long} nm, ν = {nu}. Eso está {compare} la frecuencia umbral del Metal X, {nu0}. En la parte 1, una lámpara más brillante dio {bright}.",
    "below": "por debajo de",
    "above": "por encima de",
    "equal to": "igual a",
    "more electrons, each at the same speed": "más electrones, cada uno con la misma rapidez",
    "faster electrons": "electrones más rápidos",
    "the same number of electrons": "el mismo número de electrones",
    "Light comes in {packets}. One photon can free {one}, and its energy depends on its {dep}. So a brighter lamp only adds {adds}.":
      "La luz viene en {packets}. Un fotón puede liberar {one}, y su energía depende de su {dep}. Así que una lámpara más brillante solo agrega {adds}.",
    "photons": "fotones",
    "smooth waves": "ondas continuas",
    "electrons": "electrones",
    "one electron": "un electrón",
    "many electrons": "muchos electrones",
    "frequency": "frecuencia",
    "brightness": "brillo",
    "time on the metal": "tiempo sobre el metal",
    "more photons, each too weak": "más fotones, cada uno demasiado débil",
    "more energy to each photon": "más energía a cada fotón",
    "speed to the electrons": "rapidez a los electrones",
    "Word bank: what the light does": "Banco de palabras: qué hace la luz",
    "Word bank: compare the frequencies": "Banco de palabras: compara las frecuencias",
    "Word bank: threshold frequency": "Banco de palabras: frecuencia umbral",
    "Word bank: what brightness changed": "Banco de palabras: qué cambió el brillo",
    "Word bank: what light comes in": "Banco de palabras: en qué viene la luz",
    "Word bank: what one photon frees": "Banco de palabras: qué libera un fotón",
    "Word bank: what sets a photon's energy": "Banco de palabras: qué decide la energía de un fotón",
    "Word bank: what brightness adds": "Banco de palabras: qué agrega el brillo",
    "Choose what the light does.": "Elige qué hace la luz.",
    "Test it: set the lamp to {long} nm and brightness 5, and watch the counter.":
      "Pruébalo: pon la lámpara en {long} nm y brillo 5, y observa el contador.",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Use the threshold frequency of Metal X that you found in part 2.": "Usa la frecuencia umbral del Metal X que encontraste en la parte 2.",
    "Compare the two frequencies: which one is bigger?": "Compara las dos frecuencias: ¿cuál es mayor?",
    "Look at your potassium trials: what changed when only the brightness changed?":
      "Mira tus pruebas con potasio: ¿qué cambió cuando solo cambió el brillo?",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "The photoelectric effect is the evidence that light comes in packets of energy, photons.":
      "El efecto fotoeléctrico es la evidencia de que la luz viene en paquetes de energía, los fotones.",
    "One photon gives all its energy to one electron.": "Un fotón le da toda su energía a un electrón.",
    "E = hν: a photon's energy depends on its frequency only.": "E = hν: la energía de un fotón depende solo de su frecuencia.",
    "A brighter lamp sends more photons, and each one has the same energy as before.":
      "Una lámpara más brillante manda más fotones, y cada uno tiene la misma energía que antes.",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está bien fundamentada.",
    "Some sentences need work. Read the notes, change a word and check again.": "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Light acts like a stream of particles, photons, when it hits a metal. Whether electrons come out depends on the energy of each photon, set by the frequency, not on how bright the light is.":
      "La luz se comporta como un chorro de partículas, los fotones, cuando choca con un metal. Que salgan electrones depende de la energía de cada fotón, que decide la frecuencia, no de qué tan brillante sea la luz.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.":
      "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos abajo.",

    // Copy my data
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Potassium trial {n}": "Prueba con potasio {n}",
    "{nm} nm ({color}), brightness {level}: {count} electrons per second, speed {speed}": "{nm} nm ({color}), brillo {level}: {count} electrones por segundo, rapidez {speed}",
    "{nm} nm ({color}), brightness {level}: no electrons": "{nm} nm ({color}), brillo {level}: no salen electrones",
    "Metal X: threshold wavelength": "Metal X: longitud de onda umbral",
    "Metal X: threshold frequency": "Metal X: frecuencia umbral",
    "Metal X is": "El Metal X es",
    "Light at {nm} nm": "Luz de {nm} nm",
    "No electrons": "No salen electrones",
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
    "A brighter lamp": "Una lámpara más brillante",
    "Shine violet light (400 nm) on the potassium plate and raise the brightness from 1 to 5. What happens?":
      "Haz brillar luz violeta (400 nm) sobre la placa de potasio y sube el brillo de 1 a 5. ¿Qué pasa?",
    "More electrons come out each second, and each one has the same kinetic energy.":
      "Salen más electrones cada segundo, y cada uno tiene la misma energía cinética.",
    "Each electron comes out with more kinetic energy.": "Cada electrón sale con más energía cinética.",
    "More electrons come out, and each one has more kinetic energy.": "Salen más electrones, y cada uno tiene más energía cinética.",
    "Nothing changes, because the color is the same.": "No cambia nada, porque el color es el mismo.",
    "The speed bar stays the same. A brighter lamp sends more photons, and each one has the same energy.":
      "La barra de rapidez se queda igual. Una lámpara más brillante manda más fotones, y cada uno tiene la misma energía.",
    "The counter goes up, but the speed bar stays the same. Only the frequency changes the kinetic energy.":
      "El contador sube, pero la barra de rapidez se queda igual. Solo la frecuencia cambia la energía cinética.",
    "Watch the electron counter: it goes up with the brightness.": "Observa el contador de electrones: sube con el brillo.",
    "Brightness is the number of photons. More photons free more electrons, but each photon still has E = hν, so each electron has the same kinetic energy.":
      "El brillo es el número de fotones. Más fotones liberan más electrones, pero cada fotón sigue teniendo E = hν, así que cada electrón tiene la misma energía cinética.",
    // Lab check, question 2
    "Threshold frequency of Metal X": "Frecuencia umbral del Metal X",
    "Find the longest wavelength that still frees electrons from Metal X. What is its threshold frequency, ν₀?":
      "Encuentra la longitud de onda más larga que todavía libera electrones del Metal X. ¿Cuál es su frecuencia umbral, ν₀?",
    "That is λ ÷ c. Use ν₀ = c ÷ λ, with the threshold wavelength in meters.": "Eso es λ ÷ c. Usa ν₀ = c ÷ λ, con la longitud de onda umbral en metros.",
    "That is c × λ. Use ν₀ = c ÷ λ.": "Eso es c × λ. Usa ν₀ = c ÷ λ.",
    "That used λ in nanometers. Convert {l0} nm to meters first: {m0}.": "Ahí usaste λ en nanómetros. Primero convierte {l0} nm a metros: {m0}.",
    "Electrons come out at {l0} nm but not at {l1} nm, so λ = {m0} and ν₀ = c ÷ λ = {nu0}.":
      "Salen electrones a {l0} nm, pero no a {l1} nm, así que λ = {m0} y ν₀ = c ÷ λ = {nu0}.",
    // Lab check, question 3
    "Identify Metal X": "Identifica el Metal X",
    "Compare the threshold frequency of Metal X with the table. Which metal is it?": "Compara la frecuencia umbral del Metal X con la tabla. ¿Qué metal es?",
    "The threshold frequency of {w1Low} is {w1Nu}, not {nu0}.": "La frecuencia umbral del {w1Low} es {w1Nu}, no {nu0}.",
    "The threshold frequency of {w2Low} is {w2Nu}, not {nu0}.": "La frecuencia umbral del {w2Low} es {w2Nu}, no {nu0}.",
    "The threshold frequency of {w3Low} is {w3Nu}, not {nu0}.": "La frecuencia umbral del {w3Low} es {w3Nu}, no {nu0}.",
    "The threshold frequency of Metal X, {nu0}, matches that of {aLow} in the table.": "La frecuencia umbral del Metal X, {nu0}, coincide con la del {aLow} en la tabla.",
    // Lab check, question 4
    "Kinetic energy of an electron": "Energía cinética de un electrón",
    "Go to part 3. Light of {test} nm shines on Metal X. What is the kinetic energy of each electron that comes out?":
      "Ve a la parte 3. Luz de {test} nm ilumina el Metal X. ¿Cuál es la energía cinética de cada electrón que sale?",
    "That is hν, the energy of the whole photon. Subtract hν₀, the energy it takes to free the electron.":
      "Eso es hν, la energía de todo el fotón. Resta hν₀, la energía que se necesita para liberar al electrón.",
    "Subtract the threshold, do not add it: KE = h(ν − ν₀).": "Resta el umbral, no lo sumes: KE = h(ν − ν₀).",
    "Kinetic energy cannot be negative. Subtract ν − ν₀, the larger frequency first.":
      "La energía cinética no puede ser negativa. Resta ν − ν₀, primero la frecuencia mayor.",
    "ν = c ÷ λ = {nu}, ν − ν₀ = {diff} and KE = h(ν − ν₀) = {keRight}.": "ν = c ÷ λ = {nu}, ν − ν₀ = {diff} y KE = h(ν − ν₀) = {keRight}.",
    // Lab check, question 5
    "Bright light past the threshold": "Luz brillante más allá del umbral",
    "Shine {long} nm light on Metal X at brightness 5. What happens?": "Haz brillar luz de {long} nm sobre el Metal X con brillo 5. ¿Qué pasa?",
    "A few electrons come out, because the light is bright enough.": "Salen unos cuantos electrones, porque la luz es lo bastante brillante.",
    "Electrons come out, but very slowly.": "Salen electrones, pero muy lentos.",
    "Brightness adds photons, not energy per photon. Watch the counter at brightness 5.":
      "El brillo agrega fotones, no energía por fotón. Observa el contador con brillo 5.",
    "Below the threshold, no electron comes out at all, not even a slow one.": "Por debajo del umbral, no sale ningún electrón, ni siquiera uno lento.",
    "At {long} nm, ν = {nuLong}, which is below ν₀ = {nu0}. Each photon is too weak to free an electron, however many there are.":
      "A {long} nm, ν = {nuLong}, que está por debajo de ν₀ = {nu0}. Cada fotón es demasiado débil para liberar un electrón, sin importar cuántos haya."
  };
  const copy = Object.freeze({title: "Photoelectric Effect Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no metal, wavelength, frequency or energy of Metal X is written here. Each wrong choice is a common
  // mistake. setup is the part the question needs. The question ids and titles are also the completion code's stat
  // keys and labels (PELC).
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
      {id: "bright", title: "A brighter lamp", setup: {part: 1},
        question: "Shine violet light (400 nm) on the potassium plate and raise the brightness from 1 to 5. What happens?",
        choices: [["right", "More electrons come out each second, and each one has the same kinetic energy.", null],
          ["faster", "Each electron comes out with more kinetic energy.", "faster"],
          ["both", "More electrons come out, and each one has more kinetic energy.", "both"],
          ["none", "Nothing changes, because the color is the same.", "none"]],
        feedback: {
          faster: "The speed bar stays the same. A brighter lamp sends more photons, and each one has the same energy.",
          both: "The counter goes up, but the speed bar stays the same. Only the frequency changes the kinetic energy.",
          none: "Watch the electron counter: it goes up with the brightness."
        },
        explanation: "Brightness is the number of photons. More photons free more electrons, but each photon still has E = hν, so each electron has the same kinetic energy."},
      {id: "threshold", title: "Threshold frequency of Metal X", setup: {part: 2},
        question: "Find the longest wavelength that still frees electrons from Metal X. What is its threshold frequency, ν₀?",
        choices: [["right", "{nu0}", null], ["flip", "{nu0Flip}", "flip"], ["times", "{nu0Times}", "times"], ["nm", "{nu0Nm}", "nm"]],
        feedback: {
          flip: "That is λ ÷ c. Use ν₀ = c ÷ λ, with the threshold wavelength in meters.",
          times: "That is c × λ. Use ν₀ = c ÷ λ.",
          nm: "That used λ in nanometers. Convert {l0} nm to meters first: {m0}."
        },
        explanation: "Electrons come out at {l0} nm but not at {l1} nm, so λ = {m0} and ν₀ = c ÷ λ = {nu0}."},
      {id: "metal", title: "Identify Metal X", setup: {part: 2},
        question: "Compare the threshold frequency of Metal X with the table. Which metal is it?",
        choices: [["right", "{aCap}", null], ["w1", "{w1Cap}", "w1"], ["w2", "{w2Cap}", "w2"], ["w3", "{w3Cap}", "w3"]],
        feedback: {
          w1: "The threshold frequency of {w1Low} is {w1Nu}, not {nu0}.",
          w2: "The threshold frequency of {w2Low} is {w2Nu}, not {nu0}.",
          w3: "The threshold frequency of {w3Low} is {w3Nu}, not {nu0}."
        },
        explanation: "The threshold frequency of Metal X, {nu0}, matches that of {aLow} in the table."},
      {id: "kinetic", title: "Kinetic energy of an electron", setup: {part: 3},
        question: "Go to part 3. Light of {test} nm shines on Metal X. What is the kinetic energy of each electron that comes out?",
        choices: [["right", "{keRight}", null], ["forgot", "{keForgot}", "forgot"], ["added", "{keAdded}", "added"], ["swap", "{keSwap}", "swap"]],
        feedback: {
          forgot: "That is hν, the energy of the whole photon. Subtract hν₀, the energy it takes to free the electron.",
          added: "Subtract the threshold, do not add it: KE = h(ν − ν₀).",
          swap: "Kinetic energy cannot be negative. Subtract ν − ν₀, the larger frequency first."
        },
        explanation: "ν = c ÷ λ = {nu}, ν − ν₀ = {diff} and KE = h(ν − ν₀) = {keRight}."},
      {id: "below", title: "Bright light past the threshold", setup: {part: 3},
        question: "Shine {long} nm light on Metal X at brightness 5. What happens?",
        choices: [["right", "No electrons come out, because the frequency is below the threshold.", null],
          ["bright", "A few electrons come out, because the light is bright enough.", "bright"],
          ["wait", "Electrons come out after the lamp has been on for a while.", "wait"],
          ["slow", "Electrons come out, but very slowly.", "slow"]],
        feedback: {
          bright: "Brightness adds photons, not energy per photon. Watch the counter at brightness 5.",
          wait: "Electrons come out right away or not at all. One electron cannot save up the energy of many photons.",
          slow: "Below the threshold, no electron comes out at all, not even a slow one."
        },
        explanation: "At {long} nm, ν = {nuLong}, which is below ν₀ = {nu0}. Each photon is too weak to free an electron, however many there are."}
    ]
  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="photoelectric-lab"]');
  if (root) root.addEventListener("zsa-pe:request-data", event => event.detail.receive(api));
}());
