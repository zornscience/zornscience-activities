(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary: carga nuclear efectiva (Zeff, with eff as a subscript),
  // electrones internos, electrones de valencia, nivel de energía, radio atómico, primera energía de ionización, ley de
  // Coulomb, modelo de Bohr, fenolftaleína, ácido clorhídrico, cronómetro, banco de palabras, afirmación, evidencia y
  // razonamiento, número de ensayo, lentes de seguridad, charola. The trial words follow the live Spanish lesson
  // Tendencias periódicas (grupos): se derrite en una bolita, corre por la superficie, gas hidrógeno, llama lila and
  // jalón for the pull of the nucleus. New terms (reactividad, pantalla de seguridad, prueba for one metal in one
  // liquid, sisea, chisporrotea, truena, capa de óxido, reaccionar por completo) are in SPANISH_TERMS.md with their
  // sources. Numbers keep the decimal point; units stay as written (s, pm, kJ/mol, M).
  const es = {
    // Page, header and dialogs
    "Metals Reactivity Lab": "Laboratorio de reactividad de los metales",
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
    "Drop the same size piece of each metal into water with phenolphthalein, or into hydrochloric acid, and time how long it takes to react completely. Then use the atoms to explain the trends.":
      "Echa un trozo del mismo tamaño de cada metal en agua con fenolftaleína, o en ácido clorhídrico, y mide cuánto tarda en reaccionar por completo. Luego usa los átomos para explicar las tendencias.",
    "Part 1: Test lithium, sodium and potassium in water. These metals are in group 1.":
      "Parte 1: Prueba el litio, el sodio y el potasio en agua. Estos metales están en el grupo 1.",
    "Part 2: Test sodium, magnesium and aluminum in water, then magnesium and aluminum in acid. These metals are in period 3.":
      "Parte 2: Prueba el sodio, el magnesio y el aluminio en agua, y luego el magnesio y el aluminio en ácido. Estos metales están en el periodo 3.",
    "Part 3: Compare the atoms. Find the effective nuclear charge and the size of each atom.":
      "Parte 3: Compara los átomos. Encuentra la carga nuclear efectiva y el tamaño de cada átomo.",
    "Part 4: Build a claim, evidence and reasoning for each trend, using Coulomb's law.":
      "Parte 4: Arma una afirmación, evidencia y razonamiento para cada tendencia con la ley de Coulomb.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same times.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos tiempos.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "The times are made up to show the real order of reactivity. The size of a real piece, its surface and the temperature of the water all change how long it takes.":
      "Los tiempos son inventados para mostrar el orden real de reactividad. El tamaño de un trozo real, su superficie y la temperatura del agua cambian cuánto tarda.",
    "Each group 1 metal reacts with water to make a metal hydroxide and hydrogen gas. The hydroxide is a base, so the phenolphthalein turns pink.":
      "Cada metal del grupo 1 reacciona con el agua y forma un hidróxido metálico y gas hidrógeno. El hidróxido es una base, así que la fenolftaleína se pone rosa.",
    "Magnesium reacts very slowly with cold water, and aluminum is protected by a thin layer of aluminum oxide, so both are compared in hydrochloric acid. Aluminum starts slowly in acid because the acid has to remove the oxide layer first. Group 1 metals are never put in acid, because the reaction is too violent.":
      "El magnesio reacciona muy lento con el agua fría, y al aluminio lo protege una capa delgada de óxido de aluminio, así que los dos se comparan en ácido clorhídrico. El aluminio empieza lento en el ácido porque el ácido primero tiene que quitar la capa de óxido. Los metales del grupo 1 nunca se ponen en ácido, porque la reacción es demasiado violenta.",
    "The effective nuclear charge is found with the simple model from the lessons: protons minus core electrons. The first ionization energy of aluminum is lower than that of magnesium, but aluminum has to lose three electrons held by a larger charge, so it takes far more energy in all. That is why it reacts more slowly.":
      "La carga nuclear efectiva se calcula con el modelo sencillo de las lecciones: protones menos electrones internos. La primera energía de ionización del aluminio es menor que la del magnesio, pero el aluminio tiene que perder tres electrones atraídos por una carga mayor, así que en total necesita mucha más energía. Por eso reacciona más lento.",
    "The animation is sped up. Each run comes from a run number (a seed), so the same run number always gives the same times.":
      "La animación va acelerada. Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da los mismos tiempos.",
    "All activities": "Todas las actividades",

    // Metals and liquids
    "lithium": "litio",
    "sodium": "sodio",
    "potassium": "potasio",
    "magnesium": "magnesio",
    "aluminum": "aluminio",
    "Lithium": "Litio",
    "Sodium": "Sodio",
    "Potassium": "Potasio",
    "Magnesium": "Magnesio",
    "Aluminum": "Aluminio",
    "1.0 M hydrochloric acid": "ácido clorhídrico 1.0 M",
    "water with phenolphthalein": "agua con fenolftaleína",
    "Not finished after 5 minutes": "Sin terminar después de 5 minutos",

    // Trials
    "Timing starts now: {metal} into {liquid}.": "El cronómetro empieza ahora: {metal} en {liquid}.",
    "{Metal} in {liquid}: still there after 5 minutes. The stopwatch stopped at 300.0 s.":
      "{Metal} en {liquid}: sigue ahí después de 5 minutos. El cronómetro se detuvo en 300.0 s.",
    "{Metal} in {liquid}: reacted completely in {time}.": "{Metal} en {liquid}: reaccionó por completo en {time}.",
    "All the trials in this part are done.": "Ya hiciste todas las pruebas de esta parte.",
    "Floats on the water.": "Flota en el agua.",
    "Fizzes steadily: the bubbles are hydrogen gas.": "Burbujea de forma constante: las burbujas son gas hidrógeno.",
    "Slowly gets smaller until it is gone.": "Se hace más pequeño poco a poco hasta desaparecer.",
    "The water around it turns pink.": "El agua a su alrededor se pone rosa.",
    "Melts into a shiny ball.": "Se derrite en una bolita brillante.",
    "Zips around on the surface.": "Corre por la superficie.",
    "Fizzes fast and hisses.": "Burbujea rápido y sisea.",
    "The water turns pink.": "El agua se pone rosa.",
    "Bursts into a lilac flame right away.": "Se enciende de inmediato con una llama lila.",
    "Zips around and crackles.": "Corre por la superficie y chisporrotea.",
    "Pops at the end.": "Truena al final.",
    "Sinks to the bottom.": "Se hunde hasta el fondo.",
    "A few tiny bubbles cling to the metal.": "Unas cuantas burbujas diminutas se pegan al metal.",
    "A faint pink tint forms right around the metal.": "Se forma un tono rosa tenue justo alrededor del metal.",
    "Still there after 5 minutes.": "Sigue ahí después de 5 minutos.",
    "No bubbles and no color change.": "No hay burbujas ni cambio de color.",
    "Fizzes fast right away.": "Burbujea rápido desde el principio.",
    "Rides up on its bubbles.": "Sus burbujas lo hacen subir.",
    "The beaker gets warm.": "El vaso de precipitados se calienta.",
    "Gets smaller until it is gone.": "Se hace más pequeño hasta desaparecer.",
    "Almost nothing happens at first.": "Al principio casi no pasa nada.",
    "Then bubbles start and slowly speed up.": "Luego empiezan las burbujas y se aceleran poco a poco.",
    "Floats, fizzes steadily, water turns pink": "Flota, burbujea de forma constante, el agua se pone rosa",
    "Melts into a ball, zips around, fizzes fast, water turns pink": "Se derrite en una bolita, corre por la superficie, burbujea rápido, el agua se pone rosa",
    "Lilac flame, zips around, pops, water turns pink": "Llama lila, corre por la superficie, truena, el agua se pone rosa",
    "A few tiny bubbles, faint pink around the metal": "Unas cuantas burbujas diminutas, rosa tenue alrededor del metal",
    "No visible change": "Ningún cambio visible",
    "Fizzes fast right away, gets warm": "Burbujea rápido desde el principio, se calienta",
    "Slow start, then steady bubbles": "Empieza lento, luego burbujea de forma constante",

    // Run bar and progress
    "Run number {n}": "Número de ensayo {n}",
    "Every trial uses a piece of metal the same size. The stopwatch runs until the metal is gone, for up to 5 minutes.":
      "Cada prueba usa un trozo de metal del mismo tamaño. El cronómetro corre hasta que el metal desaparece, por un máximo de 5 minutos.",
    "A new run gives new times and clears your trials and answers. Start a new run?":
      "Un ensayo nuevo da tiempos nuevos y borra tus pruebas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. The times are new, and your trials and answers are cleared.": "Ensayo nuevo. Los tiempos son nuevos y se borraron tus pruebas y respuestas.",
    "Down a group": "Hacia abajo en un grupo",
    "Across a period": "A lo largo de un periodo",
    "Inside the atoms": "Dentro de los átomos",
    "Explain it": "Explícalo",
    "(done)": "(hecho)",
    "Part {n} of 4": "Parte {n} de 4",

    // The bench
    "A beaker of {liquid}.": "Un vaso de precipitados con {liquid}.",
    "A clear safety screen stands in front of it.": "Delante hay una pantalla de seguridad transparente.",
    "A small piece of {metal} is ready on the tray.": "Un trozo pequeño de {metal} está listo en la charola.",
    "The {metal} is gone.": "El {metal} desapareció.",
    "The {metal} is floating on the surface.": "El {metal} flota en la superficie.",
    "The {metal} is at the bottom.": "El {metal} está en el fondo.",
    "It is burning with a lilac flame.": "Arde con una llama lila.",
    "It is fizzing fast.": "Burbujea rápido.",
    "It is fizzing steadily.": "Burbujea de forma constante.",
    "A few tiny bubbles cling to it.": "Unas cuantas burbujas diminutas se le pegan.",
    "The water is pink.": "El agua está rosa.",
    "The water near the metal is faintly pink.": "El agua cerca del metal está un poco rosa.",
    "Water with phenolphthalein": "Agua con fenolftaleína",
    "1.0 M HCl": "HCl 1.0 M",
    "Safety screen": "Pantalla de seguridad",
    "Your results": "Tus resultados",
    "Stopwatch": "Cronómetro",
    "The animation is sped up. The stopwatch shows the real lab time.": "La animación va acelerada. El cronómetro muestra el tiempo real del laboratorio.",
    "Reaction results": "Resultados de las reacciones",
    "Metal": "Metal",
    "Liquid": "Líquido",
    "Time to react completely": "Tiempo para reaccionar por completo",
    "What you saw": "Lo que observaste",
    "Acid": "Ácido",
    "Water": "Agua",
    "Not done yet": "Sin hacer todavía",
    "Atom facts": "Datos de los átomos",
    "Atom": "Átomo",
    "Outer energy level": "Nivel de energía externo",
    "Atomic radius": "Radio atómico",

    // Part 3: the atoms
    "Compare": "Comparar",
    "Down group 1: Li, Na, K": "Hacia abajo en el grupo 1: Li, Na, K",
    "Across period 3: Na, Mg, Al": "A lo largo del periodo 3: Na, Mg, Al",
    "Each drawing is to scale with the real atomic radius. Core electrons are small dark dots; valence electrons are larger ringed dots on the outer ring.":
      "Cada dibujo está a escala con el radio atómico real. Los electrones internos son puntos oscuros pequeños; los electrones de valencia son puntos más grandes con borde en el anillo externo.",
    "Bohr model of {metal}: {z} protons, electrons {shells}.": "Modelo de Bohr del {metal}: {z} protones, electrones {shells}.",
    "Protons": "Protones",
    "Core electrons": "Electrones internos",
    "protons − core electrons": "protones − electrones internos",
    "First ionization energy": "Primera energía de ionización",
    "Energy to remove all the valence electrons": "Energía para quitar todos los electrones de valencia",

    // The task card
    "Done. The result is in the table.": "Hecho. El resultado está en la tabla.",
    "Not done yet.": "Sin hacer todavía.",
    "Timing. Please wait.": "Midiendo el tiempo. Espera, por favor.",
    "Watch the {metal} again": "Ver otra vez el {metal}",
    "Drop the {metal} into the water": "Echar el {metal} al agua",
    "Drop the {metal} into the acid": "Echar el {metal} al ácido",
    "{Metal}: not finished after 5 minutes": "{Metal}: sin terminar después de 5 minutos",
    "{Metal}: reacted completely in {time}": "{Metal}: reaccionó por completo en {time}",
    "Go on to {part}": "Seguir con {part}",
    "Lithium, sodium and potassium are in group 1. Drop each one into water with a few drops of phenolphthalein and time how long it takes to react completely. A shorter time means a more reactive metal.":
      "El litio, el sodio y el potasio están en el grupo 1. Echa cada uno en agua con unas gotas de fenolftaleína y mide cuánto tarda en reaccionar por completo. Un tiempo más corto significa un metal más reactivo.",
    "Safety: group 1 metals are stored under oil and only your teacher handles them, behind a safety screen, with goggles on.":
      "Seguridad: los metales del grupo 1 se guardan en aceite y solo tu maestro los maneja, detrás de una pantalla de seguridad y con lentes de seguridad.",
    "All three group 1 trials are done. Compare the times in the table.": "Ya hiciste las tres pruebas del grupo 1. Compara los tiempos en la tabla.",
    "Sodium, magnesium and aluminum are in period 3. Test each one in water first. Magnesium and aluminum barely react with cold water, so test them in 1.0 M hydrochloric acid too.":
      "El sodio, el magnesio y el aluminio están en el periodo 3. Primero prueba cada uno en agua. El magnesio y el aluminio casi no reaccionan con el agua fría, así que pruébalos también en ácido clorhídrico 1.0 M.",
    "Hydrochloric acid": "Ácido clorhídrico",
    "Not done: sodium reacts violently with acid. Its water trial already shows how reactive it is.":
      "No se hace: el sodio reacciona violentamente con el ácido. Su prueba en agua ya muestra qué tan reactivo es.",
    "All the period 3 trials are done. Compare sodium in water with magnesium and aluminum, then magnesium with aluminum in acid.":
      "Ya hiciste todas las pruebas del periodo 3. Compara el sodio en agua con el magnesio y el aluminio, y luego el magnesio con el aluminio en ácido.",
    "Check": "Comprobar",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Right. Li: 3 − 2, Na: 11 − 10 and K: 19 − 18 all give Zeff ≈ +1. The extra protons are canceled by the extra core electrons.":
      "Correcto. Li: 3 − 2, Na: 11 − 10 y K: 19 − 18 dan Zeff ≈ +1. Los protones de más se cancelan con los electrones internos de más.",
    "That is the number of protons. Subtract the core electrons: Zeff ≈ protons − core electrons.":
      "Ese es el número de protones. Resta los electrones internos: Zeff ≈ protones − electrones internos.",
    "That is the number of core electrons. Zeff ≈ protons − core electrons.":
      "Ese es el número de electrones internos. Zeff ≈ protones − electrones internos.",
    "That is the number of energy levels. Zeff ≈ protons − core electrons.":
      "Ese es el número de niveles de energía. Zeff ≈ protones − electrones internos.",
    "Right. All three have 10 core electrons, so Zeff goes +1, +2, +3 as the protons go 11, 12, 13.":
      "Correcto. Los tres tienen 10 electrones internos, así que Zeff va +1, +2, +3 mientras los protones van 11, 12, 13.",
    "That is the number of protons. Subtract the 10 core electrons.": "Ese es el número de protones. Resta los 10 electrones internos.",
    "That is true down a group, not across a period. Here the protons go up but the core electrons stay at 10.":
      "Eso pasa hacia abajo en un grupo, no a lo largo de un periodo. Aquí los protones aumentan, pero los electrones internos se quedan en 10.",
    "Count again: aluminum has 13 protons and 10 core electrons.": "Cuenta otra vez: el aluminio tiene 13 protones y 10 electrones internos.",
    "Compare the atoms on the left. Coulomb's law: more charge means a stronger pull, and more distance means a weaker pull. The charge an outer electron feels is the effective nuclear charge, Zeff ≈ protons − core electrons.":
      "Compara los átomos de la izquierda. Ley de Coulomb: más carga significa un jalón más fuerte, y más distancia significa un jalón más débil. La carga que siente un electrón externo es la carga nuclear efectiva, Zeff ≈ protones − electrones internos.",
    "Down group 1, what is Zeff for Li, Na and K?": "Hacia abajo en el grupo 1, ¿cuánto vale Zeff para Li, Na y K?",
    "+1 for all three": "+1 para los tres",
    "Pick one answer.": "Elige una respuesta.",
    "Across period 3, what is Zeff for Na, Mg and Al?": "A lo largo del periodo 3, ¿cuánto vale Zeff para Na, Mg y Al?",
    "+1, +2, +3: it goes up": "+1, +2, +3: aumenta",
    "+3, +2, +1: it goes down": "+3, +2, +1: disminuye",
    "Down a group, Zeff stays the same and the distance grows. Across a period, the distance stays about the same and Zeff grows. Now use this to explain your results.":
      "Hacia abajo en un grupo, Zeff se mantiene igual y la distancia crece. A lo largo de un periodo, la distancia casi no cambia y Zeff crece. Ahora usa esto para explicar tus resultados.",

    // Part 4: claim, evidence and reasoning
    "increases": "aumenta",
    "decreases": "disminuye",
    "stays the same": "se mantiene igual",
    "Down group 1 (Li, Na, K)": "Hacia abajo en el grupo 1 (Li, Na, K)",
    "Going down group 1 from lithium to potassium, reactivity {dir}.": "Al bajar por el grupo 1, del litio al potasio, la reactividad {dir}.",
    "In water, {fast} reacted fastest ({fastTime}) and {slow} reacted slowest ({slowTime}).":
      "En agua, el {fast} reaccionó más rápido ({fastTime}) y el {slow} reaccionó más lento ({slowTime}).",
    "All three have Zeff ≈ {zeff}, but each step down adds an energy level, so the outer electron is {dist} the nucleus. By Coulomb's law, the pull on it is {pull}, so it is lost {ease}.":
      "Los tres tienen Zeff ≈ {zeff}, pero cada paso hacia abajo agrega un nivel de energía, así que el electrón externo está {dist} núcleo. Por la ley de Coulomb, el jalón sobre él es {pull}, así que se pierde {ease}.",
    "farther from": "más lejos del",
    "closer to": "más cerca del",
    "weaker": "más débil",
    "stronger": "más fuerte",
    "more easily": "con más facilidad",
    "less easily": "con menos facilidad",
    "Across period 3 (Na, Mg, Al)": "A lo largo del periodo 3 (Na, Mg, Al)",
    "Going across period 3 from sodium to aluminum, reactivity {dir}.": "A lo largo del periodo 3, del sodio al aluminio, la reactividad {dir}.",
    "Only {water} reacted quickly with water. In acid, {fast} took {fastTime} and {slow} took {slowTime}.":
      "Solo el {water} reaccionó rápido con el agua. En ácido, el {fast} tardó {fastTime} y el {slow} tardó {slowTime}.",
    "The outer electrons are all in energy level 3, but Zeff goes up from +1 for sodium to {zeff} for aluminum. By Coulomb's law, more charge makes the pull {pull}, so aluminum holds its outer electrons {hold}.":
      "Todos los electrones externos están en el nivel de energía 3, pero Zeff sube de +1 en el sodio a {zeff} en el aluminio. Por la ley de Coulomb, más carga hace el jalón {pull}, así que el aluminio sujeta sus electrones externos {hold}.",
    "more tightly": "con más fuerza",
    "less tightly": "con menos fuerza",
    "Word bank: change": "Banco de palabras: cambio",
    "Word bank: fastest metal": "Banco de palabras: metal más rápido",
    "Word bank: slowest metal": "Banco de palabras: metal más lento",
    "Word bank: metal": "Banco de palabras: metal",
    "Word bank: Zeff": "Banco de palabras: Zeff",
    "Word bank: distance": "Banco de palabras: distancia",
    "Word bank: pull": "Banco de palabras: jalón",
    "Word bank: how easily": "Banco de palabras: qué tan fácil",
    "Word bank: how tightly": "Banco de palabras: con cuánta fuerza",
    "Choose a word for your claim.": "Elige una palabra para tu afirmación.",
    "Look at your times. A shorter time means a faster, more reactive metal.": "Mira tus tiempos. Un tiempo más corto significa un metal más rápido y más reactivo.",
    "Run all three trials in part 1 first, then choose from your results.": "Primero haz las tres pruebas de la parte 1 y luego elige según tus resultados.",
    "Run all five trials in part 2 first, then choose from your results.": "Primero haz las cinco pruebas de la parte 2 y luego elige según tus resultados.",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Check your Reaction results table: which time is the shortest, and which is the longest?":
      "Revisa tu tabla de Resultados de las reacciones: ¿qué tiempo es el más corto y cuál es el más largo?",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "Zeff ≈ protons − core electrons. For potassium: 19 − 18.": "Zeff ≈ protones − electrones internos. Para el potasio: 19 − 18.",
    "Each step down a group adds an energy level, so the outer electron is farther out.":
      "Cada paso hacia abajo en un grupo agrega un nivel de energía, así que el electrón externo queda más lejos.",
    "Coulomb's law: more distance means a weaker pull.": "Ley de Coulomb: más distancia significa un jalón más débil.",
    "A weaker pull means the electron is easier to remove.": "Un jalón más débil significa que el electrón es más fácil de quitar.",
    "Zeff ≈ protons − core electrons. For aluminum: 13 − 10.": "Zeff ≈ protones − electrones internos. Para el aluminio: 13 − 10.",
    "Coulomb's law: more charge means a stronger pull.": "Ley de Coulomb: más carga significa un jalón más fuerte.",
    "A stronger pull holds the electrons more tightly.": "Un jalón más fuerte sujeta los electrones con más fuerza.",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está bien fundamentada.",
    "Some sentences need work. Read the notes, change a word and check again.": "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Build two explanations. Tap a word in each word bank to fill the blanks, then check. Use your results and the atom facts.":
      "Arma dos explicaciones. Toca una palabra en cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados y los datos de los átomos.",
    "Both explanations use Coulomb's law. Down a group, the charge stays the same and the distance grows, so metals get more reactive. Across a period, the distance stays about the same and the charge grows, so metals get less reactive.":
      "Las dos explicaciones usan la ley de Coulomb. Hacia abajo en un grupo, la carga se mantiene igual y la distancia crece, así que los metales son más reactivos. A lo largo de un periodo, la distancia casi no cambia y la carga crece, así que los metales son menos reactivos.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.":
      "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos de abajo.",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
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
    "Down group 1": "Hacia abajo en el grupo 1",
    "Run lithium, sodium and potassium in water. Which list goes from the most reactive to the least reactive?":
      "Prueba el litio, el sodio y el potasio en agua. ¿Qué lista va del más reactivo al menos reactivo?",
    "Potassium, sodium, lithium": "Potasio, sodio, litio",
    "Lithium, sodium, potassium": "Litio, sodio, potasio",
    "Sodium, potassium, lithium": "Sodio, potasio, litio",
    "They are all about the same, because all three are in group 1.": "Los tres son casi iguales, porque están en el grupo 1.",
    "That goes from the longest time to the shortest. A shorter time means a more reactive metal.":
      "Esa lista va del tiempo más largo al más corto. Un tiempo más corto significa un metal más reactivo.",
    "Compare your times again: potassium took {k}, sodium {na} and lithium {li}.":
      "Compara otra vez tus tiempos: el potasio tardó {k}, el sodio {na} y el litio {li}.",
    "Metals in the same group react in the same way, but not at the same speed. Compare your times.":
      "Los metales del mismo grupo reaccionan de la misma manera, pero no con la misma rapidez. Compara tus tiempos.",
    "Potassium took {k}, sodium {na} and lithium {li}. The shortest time means the most reactive metal, so reactivity increases down group 1.":
      "El potasio tardó {k}, el sodio {na} y el litio {li}. El tiempo más corto indica el metal más reactivo, así que la reactividad aumenta hacia abajo en el grupo 1.",
    // Lab check, question 2
    "Why the water turns pink": "Por qué el agua se pone rosa",
    "Drop the sodium into the water. Why does the water turn pink?": "Echa el sodio al agua. ¿Por qué el agua se pone rosa?",
    "The reaction makes sodium hydroxide, a base, and phenolphthalein is pink in a base.":
      "La reacción forma hidróxido de sodio, que es una base, y la fenolftaleína es rosa en una base.",
    "The bubbles of hydrogen gas are pink.": "Las burbujas de gas hidrógeno son rosas.",
    "The reaction makes an acid, and phenolphthalein is pink in an acid.": "La reacción forma un ácido, y la fenolftaleína es rosa en un ácido.",
    "The sodium dissolves and its color spreads through the water.": "El sodio se disuelve y su color se esparce por el agua.",
    "Hydrogen gas is colorless. The bubbles show that a gas forms, not where the color comes from.":
      "El gas hidrógeno es incoloro. Las burbujas muestran que se forma un gas, no de dónde viene el color.",
    "Phenolphthalein is colorless in an acid and pink in a base.": "La fenolftaleína es incolora en un ácido y rosa en una base.",
    "Sodium is a shiny gray metal. The pink comes from the indicator, phenolphthalein.": "El sodio es un metal gris brillante. El rosa viene del indicador, la fenolftaleína.",
    "2 Na + 2 H₂O → 2 NaOH + H₂. Sodium hydroxide is a base, and phenolphthalein turns pink in a base.":
      "2 Na + 2 H₂O → 2 NaOH + H₂. El hidróxido de sodio es una base, y la fenolftaleína se pone rosa en una base.",
    // Lab check, question 3
    "Magnesium and aluminum in acid": "Magnesio y aluminio en ácido",
    "Test magnesium and aluminum in 1.0 M hydrochloric acid. Which conclusion do your times support?":
      "Prueba el magnesio y el aluminio en ácido clorhídrico 1.0 M. ¿Qué conclusión apoyan tus tiempos?",
    "Magnesium ({mgAcid}) is more reactive than aluminum ({alAcid}), so reactivity decreases across period 3.":
      "El magnesio ({mgAcid}) es más reactivo que el aluminio ({alAcid}), así que la reactividad disminuye a lo largo del periodo 3.",
    "Aluminum ({alAcid}) is more reactive than magnesium ({mgAcid}), because its time is longer.":
      "El aluminio ({alAcid}) es más reactivo que el magnesio ({mgAcid}), porque su tiempo es más largo.",
    "Aluminum is more reactive, because it has more valence electrons to lose.": "El aluminio es más reactivo, porque tiene más electrones de valencia que perder.",
    "They react the same, because both are in period 3.": "Reaccionan igual, porque los dos están en el periodo 3.",
    "A longer time means a slower, less reactive metal.": "Un tiempo más largo significa un metal más lento y menos reactivo.",
    "Having more electrons to lose makes it harder, not easier: aluminum has to lose three. Compare the times.":
      "Tener más electrones que perder lo hace más difícil, no más fácil: el aluminio tiene que perder tres. Compara los tiempos.",
    "The times are very different: {mgAcid} and {alAcid}. Metals in the same period do not react alike.":
      "Los tiempos son muy distintos: {mgAcid} y {alAcid}. Los metales del mismo periodo no reaccionan igual.",
    "Magnesium reacted completely in {mgAcid} and aluminum in {alAcid}. Sodium was the fastest in water, so reactivity decreases across period 3.":
      "El magnesio reaccionó por completo en {mgAcid} y el aluminio en {alAcid}. El sodio fue el más rápido en agua, así que la reactividad disminuye a lo largo del periodo 3.",
    // Lab check, question 4
    "Why potassium reacts fastest": "Por qué el potasio reacciona más rápido",
    "Lithium, sodium and potassium all have an effective nuclear charge of about +1. Why does potassium react fastest?":
      "El litio, el sodio y el potasio tienen una carga nuclear efectiva de alrededor de +1. ¿Por qué el potasio reacciona más rápido?",
    "Its outer electron is in energy level 4, the farthest from the nucleus, so the pull on it is the weakest.":
      "Su electrón externo está en el nivel de energía 4, el más lejos del núcleo, así que el jalón sobre él es el más débil.",
    "It has the most protons, so its nucleus pulls the hardest.": "Tiene más protones, así que su núcleo jala con más fuerza.",
    "It has the most valence electrons.": "Tiene más electrones de valencia.",
    "Its effective nuclear charge is the largest.": "Su carga nuclear efectiva es la mayor.",
    "A stronger pull would make the electron harder to lose. Its 18 core electrons cancel all but about +1 of its 19 protons.":
      "Un jalón más fuerte haría que el electrón fuera más difícil de perder. Sus 18 electrones internos cancelan todos sus 19 protones menos alrededor de +1.",
    "All three have one valence electron.": "Los tres tienen un electrón de valencia.",
    "Potassium has 19 protons and 18 core electrons, so its effective nuclear charge is about +1, the same as the others.":
      "El potasio tiene 19 protones y 18 electrones internos, así que su carga nuclear efectiva es de alrededor de +1, igual que la de los otros.",
    "The charge is the same, about +1, but the outer electron of potassium is in energy level 4. By Coulomb's law, more distance means a weaker pull, so potassium loses its electron most easily.":
      "La carga es la misma, alrededor de +1, pero el electrón externo del potasio está en el nivel de energía 4. Por la ley de Coulomb, más distancia significa un jalón más débil, así que el potasio pierde su electrón con más facilidad.",
    // Lab check, question 5
    "Why aluminum reacts slowest": "Por qué el aluminio reacciona más lento",
    "Sodium, magnesium and aluminum all have their outer electrons in energy level 3. Why does aluminum react slowest?":
      "El sodio, el magnesio y el aluminio tienen sus electrones externos en el nivel de energía 3. ¿Por qué el aluminio reacciona más lento?",
    "Its effective nuclear charge is about +3, so its nucleus pulls its outer electrons the hardest.":
      "Su carga nuclear efectiva es de alrededor de +3, así que su núcleo jala sus electrones externos con más fuerza.",
    "It is the largest atom, so its electrons are far from the nucleus.": "Es el átomo más grande, así que sus electrones están lejos del núcleo.",
    "It has the fewest core electrons.": "Tiene menos electrones internos.",
    "Its outer electrons are in a higher energy level.": "Sus electrones externos están en un nivel de energía más alto.",
    "Aluminum is the smallest of the three (143 pm). Its larger charge pulls its electrons in closer.":
      "El aluminio es el más pequeño de los tres (143 pm). Su carga mayor acerca más sus electrones.",
    "All three have 10 core electrons. The number of protons is what changes.": "Los tres tienen 10 electrones internos. Lo que cambia es el número de protones.",
    "All three have their outer electrons in energy level 3.": "Los tres tienen sus electrones externos en el nivel de energía 3.",
    "All three have 10 core electrons, so the effective nuclear charge goes +1, +2, +3 from sodium to aluminum. By Coulomb's law, more charge means a stronger pull, so aluminum holds its electrons most tightly and reacts slowest.":
      "Los tres tienen 10 electrones internos, así que la carga nuclear efectiva va +1, +2, +3 del sodio al aluminio. Por la ley de Coulomb, más carga significa un jalón más fuerte, así que el aluminio sujeta sus electrones con más fuerza y reacciona más lento."
  };
  const copy = Object.freeze({title: "Metals Reactivity Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no time is written here. Each wrong choice is a common mistake. setup is the part, metal, liquid or
  // comparison the question needs. The question ids and titles are also the completion code's stat keys and labels
  // (MRLC).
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
      {id: "group", title: "Down group 1", setup: {part: 1, metal: "li"},
        question: "Run lithium, sodium and potassium in water. Which list goes from the most reactive to the least reactive?",
        choices: [["right", "Potassium, sodium, lithium", null], ["flipped", "Lithium, sodium, potassium", "flipped"],
          ["middle", "Sodium, potassium, lithium", "middle"], ["same", "They are all about the same, because all three are in group 1.", "same"]],
        feedback: {
          flipped: "That goes from the longest time to the shortest. A shorter time means a more reactive metal.",
          middle: "Compare your times again: potassium took {k}, sodium {na} and lithium {li}.",
          same: "Metals in the same group react in the same way, but not at the same speed. Compare your times."
        },
        explanation: "Potassium took {k}, sodium {na} and lithium {li}. The shortest time means the most reactive metal, so reactivity increases down group 1."},
      {id: "pink", title: "Why the water turns pink", setup: {part: 1, metal: "na"},
        question: "Drop the sodium into the water. Why does the water turn pink?",
        choices: [["right", "The reaction makes sodium hydroxide, a base, and phenolphthalein is pink in a base.", null],
          ["hydrogen", "The bubbles of hydrogen gas are pink.", "hydrogen"],
          ["acid", "The reaction makes an acid, and phenolphthalein is pink in an acid.", "acid"],
          ["metal", "The sodium dissolves and its color spreads through the water.", "metal"]],
        feedback: {
          hydrogen: "Hydrogen gas is colorless. The bubbles show that a gas forms, not where the color comes from.",
          acid: "Phenolphthalein is colorless in an acid and pink in a base.",
          metal: "Sodium is a shiny gray metal. The pink comes from the indicator, phenolphthalein."
        },
        explanation: "2 Na + 2 H₂O → 2 NaOH + H₂. Sodium hydroxide is a base, and phenolphthalein turns pink in a base."},
      {id: "acid", title: "Magnesium and aluminum in acid", setup: {part: 2, metal: "mg", liquid: "acid"},
        question: "Test magnesium and aluminum in 1.0 M hydrochloric acid. Which conclusion do your times support?",
        choices: [["right", "Magnesium ({mgAcid}) is more reactive than aluminum ({alAcid}), so reactivity decreases across period 3.", null],
          ["longer", "Aluminum ({alAcid}) is more reactive than magnesium ({mgAcid}), because its time is longer.", "longer"],
          ["valence", "Aluminum is more reactive, because it has more valence electrons to lose.", "valence"],
          ["same", "They react the same, because both are in period 3.", "same"]],
        feedback: {
          longer: "A longer time means a slower, less reactive metal.",
          valence: "Having more electrons to lose makes it harder, not easier: aluminum has to lose three. Compare the times.",
          same: "The times are very different: {mgAcid} and {alAcid}. Metals in the same period do not react alike."
        },
        explanation: "Magnesium reacted completely in {mgAcid} and aluminum in {alAcid}. Sodium was the fastest in water, so reactivity decreases across period 3."},
      {id: "distance", title: "Why potassium reacts fastest", setup: {part: 3, set: "group"},
        question: "Lithium, sodium and potassium all have an effective nuclear charge of about +1. Why does potassium react fastest?",
        choices: [["right", "Its outer electron is in energy level 4, the farthest from the nucleus, so the pull on it is the weakest.", null],
          ["protons", "It has the most protons, so its nucleus pulls the hardest.", "protons"],
          ["valence", "It has the most valence electrons.", "valence"],
          ["zeff", "Its effective nuclear charge is the largest.", "zeff"]],
        feedback: {
          protons: "A stronger pull would make the electron harder to lose. Its 18 core electrons cancel all but about +1 of its 19 protons.",
          valence: "All three have one valence electron.",
          zeff: "Potassium has 19 protons and 18 core electrons, so its effective nuclear charge is about +1, the same as the others."
        },
        explanation: "The charge is the same, about +1, but the outer electron of potassium is in energy level 4. By Coulomb's law, more distance means a weaker pull, so potassium loses its electron most easily."},
      {id: "charge", title: "Why aluminum reacts slowest", setup: {part: 3, set: "period"},
        question: "Sodium, magnesium and aluminum all have their outer electrons in energy level 3. Why does aluminum react slowest?",
        choices: [["right", "Its effective nuclear charge is about +3, so its nucleus pulls its outer electrons the hardest.", null],
          ["large", "It is the largest atom, so its electrons are far from the nucleus.", "large"],
          ["core", "It has the fewest core electrons.", "core"],
          ["level", "Its outer electrons are in a higher energy level.", "level"]],
        feedback: {
          large: "Aluminum is the smallest of the three (143 pm). Its larger charge pulls its electrons in closer.",
          core: "All three have 10 core electrons. The number of protons is what changes.",
          level: "All three have their outer electrons in energy level 3."
        },
        explanation: "All three have 10 core electrons, so the effective nuclear charge goes +1, +2, +3 from sodium to aluminum. By Coulomb's law, more charge means a stronger pull, so aluminum holds its electrons most tightly and reacts slowest."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="metals-reactivity-lab"]');
  if (root) root.addEventListener("zsa-mr:request-data", event => event.detail.receive(api));
}());
