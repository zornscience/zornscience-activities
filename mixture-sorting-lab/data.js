(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html and lab.js exactly (a unit test checks both ways).
  // Terms follow Style Kit section 6 and the live Spanish lesson Características de las soluciones: solución, coloide,
  // suspensión, mezcla homogénea / heterogénea, efecto Tyndall, haz de luz, dispersar la luz, se sedimenta, transparente,
  // turbio, filtración, desconocido (Desconocido A), ensayo. New terms (papel filtro, dejar reposar, coagulación,
  // grenetina, gis, alumbre, planta potabilizadora) are in SPANISH_TERMS.md with their sources.
  const es = {
    // Page, header and dialogs
    "Mixture Sorting Lab": "Laboratorio de clasificación de mezclas",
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
    "Six beakers hold unknown liquid mixtures, A to F. Some are solutions, some are colloids and some are suspensions. Test each one and sort it.":
      "Seis vasos de precipitados tienen mezclas líquidas desconocidas, de la A a la F. Algunas son soluciones, otras son coloides y otras son suspensiones. Pon a prueba cada una y clasifícala.",
    "Look at the six unknowns and guess what each one is from looks alone.": "Observa los seis desconocidos y adivina qué es cada uno solo por cómo se ve.",
    "Run three tests on each unknown: let it stand, pour it through a filter and shine a light through it. Record what you see.":
      "Haz tres pruebas a cada desconocido: déjalo reposar, pásalo por un filtro y haz pasar un haz de luz a través de él. Anota lo que observas.",
    "Use your results to sort each unknown as a solution, a colloid or a suspension.": "Usa tus resultados para clasificar cada desconocido como solución, coloide o suspensión.",
    "Add vinegar to the milk and test it again to see coagulation.": "Agrega vinagre a la leche y vuelve a probarla para ver la coagulación.",
    "Answer the reflection questions. Then copy your data into your worksheet.": "Responde las preguntas de reflexión. Luego copia tus datos en tu hoja de trabajo.",
    "Nothing is graded, saved or sent. The run number lets your teacher open the same unknowns.":
      "Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos desconocidos.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Progreso del laboratorio",
    "All activities": "Todas las actividades",
    "About this model": "Acerca de este modelo",
    "What each test shows comes from particle size. Solution particles are single ions or molecules, under 1 nm. Colloid particles are 1 to 1000 nm. Suspension particles are over 1000 nm, big enough to settle and to be caught by filter paper.":
      "Lo que muestra cada prueba depende del tamaño de las partículas. Las partículas de una solución son iones o moléculas sueltas, de menos de 1 nm. Las partículas de un coloide miden de 1 a 1000 nm. Las partículas de una suspensión miden más de 1000 nm, lo bastante grandes para sedimentarse y quedar atrapadas en el papel filtro.",
    "The light test is the Tyndall effect: colloid particles are big enough to scatter light, so the beam is visible, but solution particles are too small. A stirred suspension scatters light too, so the light test alone cannot tell a colloid from a suspension. That is why you also let each mixture stand and filter it.":
      "La prueba de la luz es el efecto Tyndall: las partículas de un coloide son lo bastante grandes para dispersar la luz, así que el haz se ve, pero las partículas de una solución son demasiado pequeñas. Una suspensión recién revuelta también dispersa la luz, así que la prueba de la luz sola no distingue un coloide de una suspensión. Por eso también dejas reposar y filtras cada mezcla.",
    "The starch is boiled first: unboiled cornstarch grains are big and settle like a suspension. Vinegar makes the protein particles in milk stick together into curds, which is coagulation. Real mixtures can be messier than this model. Muddy water, for example, has sand that settles and tiny clay particles that stay as a colloid.":
      "El almidón se hierve primero: los granos de fécula de maíz sin hervir son grandes y se sedimentan como una suspensión. El vinagre hace que las partículas de proteína de la leche se peguen y formen grumos, y eso es la coagulación. Las mezclas reales pueden ser más complicadas que este modelo. El agua lodosa, por ejemplo, tiene arena que se sedimenta y partículas diminutas de arcilla que se quedan como coloide.",
    // Run bar and track
    "Run number {n}": "Ensayo número {n}",
    "Six unknown mixtures, A to F. Each run mixes the unknowns up.": "Seis mezclas desconocidas, de la A a la F. Cada ensayo revuelve los desconocidos.",
    "New run": "Nuevo ensayo",
    "A new run clears your tests and answers. Start a new run?": "Un nuevo ensayo borra tus pruebas y respuestas. ¿Empezar un nuevo ensayo?",
    "Yes, new run": "Sí, nuevo ensayo",
    "Keep this run": "Seguir con este ensayo",
    "New run: six new unknowns, A to F.": "Nuevo ensayo: seis desconocidos nuevos, de la A a la F.",
    "Look and predict": "Observa y predice",
    "Test the unknowns": "Prueba los desconocidos",
    "Sort them": "Clasifícalos",
    "Coagulation": "Coagulación",
    "Reflect": "Reflexiona",
    "(locked)": "(bloqueado)",
    "(done)": "(hecho)",
    "Finish step {n} first.": "Primero termina el paso {n}.",
    "Step {n} of 5": "Paso {n} de 5",
    // The bench
    "Lab bench": "Mesa de laboratorio",
    "Choose an unknown": "Elige un desconocido",
    "Unknown {letter}": "Desconocido {letter}",
    "Milk with vinegar": "Leche con vinagre",
    "the milk with vinegar": "la leche con vinagre",
    "{n} of 3 tests": "{n} de 3 pruebas",
    "{clarity}, {color}": "{clarity}, {color}",
    "clear": "transparente",
    "cloudy": "turbia",
    "colorless": "incolora",
    "blue": "azul",
    "white": "blanca",
    "pale yellow": "amarillo pálido",
    "tan": "café claro",
    "Let it stand": "Dejar reposar",
    "Stir and let it stand again": "Revolver y dejar reposar otra vez",
    "Skip to 10 minutes": "Saltar a los 10 minutos",
    "Pour through a filter": "Pasar por un filtro",
    "Shine a light": "Hacer pasar un haz de luz",
    "Add a few drops of vinegar": "Agregar unas gotas de vinagre",
    "Time standing: {min} min": "Tiempo en reposo: {min} min",
    "{name} is standing. Watch the bottom of the beaker.": "{name} está en reposo. Observa el fondo del vaso.",
    "{name} is on the bench.": "{name} está en la mesa.",
    "{name} has just been stirred. Press Let it stand to watch it for 10 minutes.": "{name} se acaba de revolver. Presiona Dejar reposar para observarlo durante 10 minutos.",
    "After {min} minutes, a layer of solid has collected on the bottom of {name}, and the liquid above it is clear.":
      "Después de {min} minutos, se juntó una capa de sólido en el fondo de {name}, y el líquido de arriba está transparente.",
    "After {min} minutes, solid is collecting on the bottom of {name}.": "Después de {min} minutos, se está juntando sólido en el fondo de {name}.",
    "After {min} minutes, nothing has collected on the bottom of {name}. It looks the same as when it was stirred: {look}.":
      "Después de {min} minutos, no se ha juntado nada en el fondo de {name}. Se ve igual que cuando se revolvió: {look}.",
    "Press Pour through a filter to pour {name} through filter paper.": "Presiona Pasar por un filtro para pasar {name} por papel filtro.",
    "Solid stays on the filter paper, and the liquid that drips through from {name} is clear.": "Queda sólido en el papel filtro, y el líquido que gotea de {name} sale transparente.",
    "The filter paper is clean. The liquid that drips through from {name} looks the same as before: {look}.": "El papel filtro queda limpio. El líquido que gotea de {name} se ve igual que antes: {look}.",
    "Press Shine a light to shine a light beam through {name}.": "Presiona Hacer pasar un haz de luz para hacer pasar un haz de luz a través de {name}.",
    "The beam is visible as a bright path through the liquid in {name}.": "El haz se ve como un camino brillante a través del líquido de {name}.",
    "The beam lights a spot on the card behind {name}, but it cannot be seen inside the liquid.": "El haz ilumina un punto en la tarjeta detrás de {name}, pero no se ve dentro del líquido.",
    "You added a few drops of vinegar to the milk. White clumps form. Milk with vinegar is on the bench. Test it.":
      "Agregaste unas gotas de vinagre a la leche. Se forman grumos blancos. La leche con vinagre está en la mesa. Ponla a prueba.",
    // Mixtures, kinds and sizes
    "Salt water": "Agua con sal",
    "Sugar water": "Agua con azúcar",
    "Copper(II) sulfate solution": "Solución de sulfato de cobre(II)",
    "Milk and water": "Leche y agua",
    "Boiled starch and water": "Almidón hervido y agua",
    "Gelatin and water": "Grenetina y agua",
    "Sand and water": "Arena y agua",
    "Chalk powder and water": "Gis en polvo y agua",
    "Milk and water with vinegar": "Leche y agua con vinagre",
    "solution": "solución",
    "colloid": "coloide",
    "suspension": "suspensión",
    "under 1 nm": "menos de 1 nm",
    "1 to 1000 nm": "de 1 a 1000 nm",
    "over 1000 nm": "más de 1000 nm",
    "yes": "sí",
    "no": "no",
    // Task card: shared
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)",
    "(right)": "(acertada)",
    "(not right)": "(no acertada)",
    "Why each kind behaves this way": "Por qué cada tipo se comporta así",
    "particles under 1 nm (single ions or molecules). They never settle, pass through the filter and are too small to scatter light.":
      "partículas de menos de 1 nm (iones o moléculas sueltas). Nunca se sedimentan, pasan por el filtro y son demasiado pequeñas para dispersar la luz.",
    "particles 1 to 1000 nm. They never settle and pass through the filter, but they are big enough to scatter light (the Tyndall effect).":
      "partículas de 1 a 1000 nm. Nunca se sedimentan y pasan por el filtro, pero son lo bastante grandes para dispersar la luz (el efecto Tyndall).",
    "particles over 1000 nm. They settle, the filter catches them, and they scatter light while the mixture is stirred.":
      "partículas de más de 1000 nm. Se sedimentan, el filtro las atrapa y dispersan la luz mientras la mezcla está revuelta.",
    "Choose": "Elige",
    // Step 1
    "Six beakers hold unknown liquid mixtures. Each one has just been stirred. Some are solutions, some are colloids and some are suspensions. A striped card behind each beaker shows whether you can see through it.":
      "Seis vasos de precipitados tienen mezclas líquidas desconocidas. Cada una se acaba de revolver. Algunas son soluciones, otras son coloides y otras son suspensiones. Una tarjeta con rayas detrás de cada vaso muestra si se puede ver a través de la mezcla.",
    "From looks alone, guess what each one is. Your guess is not graded. You will test them next.":
      "Solo por cómo se ve, adivina qué es cada una. Tu respuesta no se califica. Después las vas a poner a prueba.",
    "My guess": "Mi predicción",
    "Go to step 2: Test the unknowns": "Ir al paso 2: Prueba los desconocidos",
    // Step 2
    "On the bench, choose an unknown and run all three tests. Then record what you saw.": "En la mesa, elige un desconocido y haz las tres pruebas. Luego anota lo que observaste.",
    "Let it stand: does solid settle to the bottom within 10 minutes?": "Dejar reposar: ¿se sedimenta sólido en el fondo en menos de 10 minutos?",
    "Pour through a filter: does the filter paper catch any solid?": "Pasar por un filtro: ¿el papel filtro atrapa algo de sólido?",
    "Shine a light: can you see the beam inside the liquid?": "Haz de luz: ¿puedes ver el haz dentro del líquido?",
    "Settles?": "¿Se sedimenta?",
    "Filter catches solid?": "¿El filtro atrapa sólido?",
    "Beam visible?": "¿Se ve el haz?",
    "Run this test first.": "Primero haz esta prueba.",
    "Check my observations": "Revisar mis observaciones",
    "All your observations match. Go on to step 3: Sort them.": "Todas tus observaciones coinciden. Sigue al paso 3: Clasifícalos.",
    "1 observation needs another look. Read the note under it, or run the missing test.": "1 observación necesita otra revisión. Lee la nota debajo de ella o haz la prueba que falta.",
    "{n} observations need another look. Read the notes, or run the missing tests.": "{n} observaciones necesitan otra revisión. Lee las notas o haz las pruebas que faltan.",
    "Go to step 3: Sort them": "Ir al paso 3: Clasifícalos",
    // Step 3
    "Use your three results to sort each unknown. Start with the test that rules out the most.": "Usa tus tres resultados para clasificar cada desconocido. Empieza con la prueba que descarta más.",
    "Did it settle, or did the filter catch solid? Then it is a suspension.": "¿Se sedimentó o el filtro atrapó sólido? Entonces es una suspensión.",
    "If not, was the beam visible? Then it is a colloid.": "Si no, ¿se vio el haz? Entonces es un coloide.",
    "If neither, it is a solution.": "Si no pasó ninguna de las dos cosas, es una solución.",
    "My results": "Mis resultados",
    "Unknown": "Desconocido",
    "Kind of mixture": "Tipo de mezcla",
    "Kind of mixture for {name}": "Tipo de mezcla de {name}",
    "Check my sorting": "Revisar mi clasificación",
    "All six are sorted. See what they were, then go on to step 4: Coagulation.": "Los seis están clasificados. Mira qué eran y luego sigue al paso 4: Coagulación.",
    "1 unknown needs another look. Read the note under the table.": "1 desconocido necesita otra revisión. Lee la nota debajo de la tabla.",
    "{n} unknowns need another look. Read the notes under the table.": "{n} desconocidos necesitan otra revisión. Lee las notas debajo de la tabla.",
    "What the unknowns were": "Qué eran los desconocidos",
    "Mixture": "Mezcla",
    "Kind": "Tipo",
    "Particle size": "Tamaño de partícula",
    "My guess from looks": "Mi predicción por cómo se veía",
    "From looks alone, you sorted {n} of 6 correctly. Looks can fool you: a colloid can look clear, a colored liquid can be a solution, and a suspension can look just like a colloid until it settles.":
      "Solo por cómo se veían, clasificaste bien {n} de 6. Las apariencias engañan: un coloide puede verse transparente, un líquido de color puede ser una solución y una suspensión puede verse igual que un coloide hasta que se sedimenta.",
    "Go to step 4: Coagulation": "Ir al paso 4: Coagulación",
    // Step 4
    "Unknown {letter} was milk and water, a colloid. Milk particles are proteins and fat, too small to settle. Put Unknown {letter} on the bench and add a few drops of vinegar. Then run all three tests on the milk with vinegar.":
      "Desconocido {letter} era leche y agua, un coloide. Las partículas de la leche son proteínas y grasa, demasiado pequeñas para sedimentarse. Pon Desconocido {letter} en la mesa y agrégale unas gotas de vinagre. Luego haz las tres pruebas a la leche con vinagre.",
    "Put Unknown {letter} on the bench": "Poner Desconocido {letter} en la mesa",
    "Sort it and explain": "Clasifícala y explica",
    "The milk with vinegar is now a": "Ahora la leche con vinagre es",
    "Why does the milk settle and get caught by the filter now?": "¿Por qué ahora la leche se sedimenta y el filtro la atrapa?",
    "The vinegar made the tiny milk particles stick together into clumps big enough to settle and be filtered.":
      "El vinagre hizo que las partículas diminutas de la leche se pegaran y formaran grumos lo bastante grandes para sedimentarse y quedar en el filtro.",
    "The vinegar dissolved the milk particles.": "El vinagre disolvió las partículas de la leche.",
    "The vinegar is heavier than water, so it sank and pulled the milk down.": "El vinagre pesa más que el agua, así que se hundió y jaló la leche hacia abajo.",
    "The vinegar broke the milk particles into smaller pieces.": "El vinagre rompió las partículas de la leche en pedazos más pequeños.",
    "Check my work": "Revisar mi trabajo",
    "Right. The milk with vinegar is now a suspension. Go on to step 5: Reflect.": "Correcto. Ahora la leche con vinagre es una suspensión. Sigue al paso 5: Reflexiona.",
    "1 answer needs another look. Read the note under it, or run the missing test.": "1 respuesta necesita otra revisión. Lee la nota debajo de ella o haz la prueba que falta.",
    "{n} answers need another look. Read the notes, or run the missing tests.": "{n} respuestas necesitan otra revisión. Lee las notas o haz las pruebas que faltan.",
    "Water treatment plants use the same idea. They add alum to muddy water so the tiny clay particles clump together, settle and can be filtered out.":
      "Las plantas potabilizadoras usan la misma idea. Le agregan alumbre al agua lodosa para que las partículas diminutas de arcilla se junten en grumos, se sedimenten y se puedan filtrar.",
    "Go to step 5: Reflect": "Ir al paso 5: Reflexiona",
    // Step 5 and Copy my data
    "Answer in full sentences. Write your own answer first, then compare it with a sample answer.": "Responde con oraciones completas. Primero escribe tu propia respuesta y luego compárala con una respuesta de ejemplo.",
    "Sentence starter: {starter}": "Para empezar: {starter}",
    "Compare with a sample answer": "Comparar con una respuesta de ejemplo",
    "Hide the sample answer": "Ocultar la respuesta de ejemplo",
    "Write your own answer first. Then compare.": "Primero escribe tu propia respuesta. Luego compara.",
    "Sample answer": "Respuesta de ejemplo",
    "Try a new run": "Probar un nuevo ensayo",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "looks {look}; guess {guess}; settles {settles}; filter catches solid {filter}; beam visible {beam}; {kind}":
      "se ve {look}; predicción {guess}; se sedimenta {settles}; el filtro atrapa sólido {filter}; se ve el haz {beam}; {kind}",
    "settles {settles}; filter catches solid {filter}; beam visible {beam}; {kind}": "se sedimenta {settles}; el filtro atrapa sólido {filter}; se ve el haz {beam}; {kind}",
    "Why the milk settled": "Por qué se sedimentó la leche",
    "Open this run": "Abrir este ensayo",
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos."
  };

  // Feedback for every check, by the key model.js returns. {name} is "Unknown A" or "the milk with vinegar".
  const messages = Object.freeze({
    "obs-ok": "Right.",
    "obs-pick": "Choose yes or no.",
    "obs-settles-yes": "Look again: let {name} stand and watch the bottom of the beaker. Solid collects there.",
    "obs-settles-no": "Look again: after 10 minutes, nothing has collected on the bottom of {name}.",
    "obs-filter-yes": "Look again: pour {name} through the filter. Solid stays on the filter paper.",
    "obs-filter-no": "Look again: the filter paper stays clean. Everything in {name} passes through.",
    "obs-beam-yes": "Look again: shine the light through {name}. You can see the beam as a bright path through the liquid.",
    "obs-beam-no": "Look again: the beam lights a spot on the card, but you cannot see it inside {name}.",
    "kind-ok-solution": "Right. Nothing settled, the filter caught nothing and the beam could not be seen. Solution particles are single ions or molecules, under 1 nm, too small to scatter light.",
    "kind-ok-colloid": "Right. It never settled and passed through the filter, but the beam was visible. Colloid particles are 1 to 1000 nm: big enough to scatter light (the Tyndall effect) but too small to settle.",
    "kind-ok-suspension": "Right. It settled and the filter caught its particles. Suspension particles are over 1000 nm, big enough to settle and to be filtered.",
    "kind-solution-as-colloid": "Not a colloid: the beam could not be seen inside {name}. Colloid particles scatter light, so a beam through a colloid is visible.",
    "kind-solution-as-suspension": "Not a suspension: nothing settled out of {name}, and the filter caught nothing.",
    "kind-colloid-as-solution": "{name} may look like a solution, but the beam was visible inside it. Solution particles are too small to scatter light, so its particles must be bigger.",
    "kind-colloid-as-suspension": "Not a suspension: {name} never settled, and everything passed through the filter. Suspension particles are big enough to settle and to be caught.",
    "kind-suspension-as-colloid": "Not a colloid: solid settled out of {name}, and the filter caught it. Colloid particles never settle. (A stirred suspension scatters light too, so the beam alone cannot tell these apart.)",
    "kind-suspension-as-solution": "Not a solution: solid settled out of {name}, and the filter caught it.",
    "kind-pick": "Choose solution, colloid or suspension.",
    "coag-ok": "Right. The vinegar made the tiny milk protein particles stick together into clumps (curds) over 1000 nm across, big enough to settle and to be caught by the filter. This is coagulation.",
    "coag-dissolve": "If the vinegar dissolved the particles, they would be smaller and would pass through the filter. But the filter caught white clumps.",
    "coag-heavy": "It was only a few drops of vinegar, and vinegar mixes into water. What settled was white clumps of milk solids, not vinegar.",
    "coag-smaller": "Smaller particles would pass through the filter even more easily. Look at what the filter caught: clumps.",
    "coag-pick": "Choose an explanation."
  });
  Object.assign(es, {
    "Right.": "Correcto.",
    "Choose yes or no.": "Elige sí o no.",
    "Look again: let {name} stand and watch the bottom of the beaker. Solid collects there.": "Vuelve a observar: deja reposar {name} y mira el fondo del vaso. Ahí se junta sólido.",
    "Look again: after 10 minutes, nothing has collected on the bottom of {name}.": "Vuelve a observar: después de 10 minutos, no se ha juntado nada en el fondo de {name}.",
    "Look again: pour {name} through the filter. Solid stays on the filter paper.": "Vuelve a observar: pasa {name} por el filtro. Queda sólido en el papel filtro.",
    "Look again: the filter paper stays clean. Everything in {name} passes through.": "Vuelve a observar: el papel filtro queda limpio. Todo lo que hay en {name} pasa por el filtro.",
    "Look again: shine the light through {name}. You can see the beam as a bright path through the liquid.": "Vuelve a observar: haz pasar la luz a través de {name}. El haz se ve como un camino brillante a través del líquido.",
    "Look again: the beam lights a spot on the card, but you cannot see it inside {name}.": "Vuelve a observar: el haz ilumina un punto en la tarjeta, pero no se ve dentro de {name}.",
    "Right. Nothing settled, the filter caught nothing and the beam could not be seen. Solution particles are single ions or molecules, under 1 nm, too small to scatter light.":
      "Correcto. Nada se sedimentó, el filtro no atrapó nada y el haz no se vio. Las partículas de una solución son iones o moléculas sueltas, de menos de 1 nm, demasiado pequeñas para dispersar la luz.",
    "Right. It never settled and passed through the filter, but the beam was visible. Colloid particles are 1 to 1000 nm: big enough to scatter light (the Tyndall effect) but too small to settle.":
      "Correcto. Nunca se sedimentó y pasó por el filtro, pero el haz se vio. Las partículas de un coloide miden de 1 a 1000 nm: lo bastante grandes para dispersar la luz (el efecto Tyndall), pero demasiado pequeñas para sedimentarse.",
    "Right. It settled and the filter caught its particles. Suspension particles are over 1000 nm, big enough to settle and to be filtered.":
      "Correcto. Se sedimentó y el filtro atrapó sus partículas. Las partículas de una suspensión miden más de 1000 nm, lo bastante grandes para sedimentarse y quedar en el filtro.",
    "Not a colloid: the beam could not be seen inside {name}. Colloid particles scatter light, so a beam through a colloid is visible.":
      "No es un coloide: el haz no se vio dentro de {name}. Las partículas de un coloide dispersan la luz, así que un haz a través de un coloide sí se ve.",
    "Not a suspension: nothing settled out of {name}, and the filter caught nothing.": "No es una suspensión: nada se sedimentó en {name} y el filtro no atrapó nada.",
    "{name} may look like a solution, but the beam was visible inside it. Solution particles are too small to scatter light, so its particles must be bigger.":
      "{name} puede verse como una solución, pero el haz se vio dentro de la mezcla. Las partículas de una solución son demasiado pequeñas para dispersar la luz, así que sus partículas deben ser más grandes.",
    "Not a suspension: {name} never settled, and everything passed through the filter. Suspension particles are big enough to settle and to be caught.":
      "No es una suspensión: {name} nunca se sedimentó y todo pasó por el filtro. Las partículas de una suspensión son lo bastante grandes para sedimentarse y quedar atrapadas.",
    "Not a colloid: solid settled out of {name}, and the filter caught it. Colloid particles never settle. (A stirred suspension scatters light too, so the beam alone cannot tell these apart.)":
      "No es un coloide: se sedimentó sólido en {name} y el filtro lo atrapó. Las partículas de un coloide nunca se sedimentan. (Una suspensión recién revuelta también dispersa la luz, así que el haz solo no distingue estas dos.)",
    "Not a solution: solid settled out of {name}, and the filter caught it.": "No es una solución: se sedimentó sólido en {name} y el filtro lo atrapó.",
    "Choose solution, colloid or suspension.": "Elige solución, coloide o suspensión.",
    "Right. The vinegar made the tiny milk protein particles stick together into clumps (curds) over 1000 nm across, big enough to settle and to be caught by the filter. This is coagulation.":
      "Correcto. El vinagre hizo que las partículas diminutas de proteína de la leche se pegaran en grumos (cuajada) de más de 1000 nm, lo bastante grandes para sedimentarse y quedar atrapados en el filtro. Esto es la coagulación.",
    "If the vinegar dissolved the particles, they would be smaller and would pass through the filter. But the filter caught white clumps.":
      "Si el vinagre disolviera las partículas, serían más pequeñas y pasarían por el filtro. Pero el filtro atrapó grumos blancos.",
    "It was only a few drops of vinegar, and vinegar mixes into water. What settled was white clumps of milk solids, not vinegar.":
      "Fueron solo unas gotas de vinagre, y el vinagre se mezcla con el agua. Lo que se sedimentó fueron grumos blancos de sólidos de la leche, no vinagre.",
    "Smaller particles would pass through the filter even more easily. Look at what the filter caught: clumps.":
      "Las partículas más pequeñas pasarían por el filtro con más facilidad todavía. Mira lo que atrapó el filtro: grumos.",
    "Choose an explanation.": "Elige una explicación."
  });

  // Reflection questions. {c1} {c2}: the colloid letters; {s1} {s2}: the solution letters; {milk}, {chalk}: those
  // letters; {other}: the colloid that is not milk and {otherName} its mixture. modelStarch replaces model when the
  // run's second colloid is boiled starch instead of gelatin.
  const questions = Object.freeze([
    Object.freeze({
      q: "Which test told the colloids (Unknowns {c1} and {c2}) apart from the solutions (Unknowns {s1} and {s2})? Explain why it works, using particle size.",
      starter: "The light beam test, because...",
      model: "The light beam test. Colloid particles are 1 to 1000 nm, big enough to scatter light, so the beam was visible in Unknowns {c1} and {c2} (the Tyndall effect). Solution particles are single ions or molecules under 1 nm, too small to scatter light, so the beam could not be seen in Unknowns {s1} and {s2}."
    }),
    Object.freeze({
      q: "Unknown {chalk} and Unknown {milk} both looked cloudy and white. Which tests told them apart, and why?",
      starter: "Letting them stand and filtering showed...",
      model: "Letting them stand and filtering. Unknown {chalk}, the chalk, settled and the filter caught it, because its particles are over 1000 nm. Unknown {milk}, the milk, never settled and passed through the filter, because its particles are only 1 to 1000 nm. The beam was visible in both, so the light test could not tell them apart."
    }),
    Object.freeze({
      q: "A classmate says, \"If you can see through it, it is a solution.\" Use Unknown {other} ({otherName}) to explain why looks are not enough.",
      starter: "Unknown {other} looked...",
      model: "Unknown {other}, gelatin and water, was clear like the solutions, but the beam was visible inside it. Its particles are big enough to scatter light, so it is a colloid, not a solution. You need the light test, not just looks.",
      modelStarch: "Unknown {other}, boiled starch and water, looked only a little cloudy, but the beam was clearly visible inside it and it never settled. Its particles are 1 to 1000 nm, so it is a colloid. A liquid can be easy to see through and still not be a solution, so you need the light test, not just looks."
    }),
    Object.freeze({
      q: "Water treatment plants add alum to muddy river water. The tiny clay particles clump together and settle, and then the water is filtered. Use what you saw with the milk and vinegar to explain why this works.",
      starter: "The tiny clay particles are like the milk particles because...",
      model: "The tiny clay particles are a colloid, like the milk: they are too small to settle and they pass through a filter. Alum makes them stick together into clumps, the same way the vinegar made the milk curdle. This is coagulation. The clumps are over 1000 nm, big enough to settle and to be caught by a filter, so the water comes out clear."
    })
  ]);
  Object.assign(es, {
    "Which test told the colloids (Unknowns {c1} and {c2}) apart from the solutions (Unknowns {s1} and {s2})? Explain why it works, using particle size.":
      "¿Qué prueba distinguió los coloides (Desconocidos {c1} y {c2}) de las soluciones (Desconocidos {s1} y {s2})? Explica por qué funciona usando el tamaño de las partículas.",
    "The light beam test, because...": "La prueba del haz de luz, porque...",
    "The light beam test. Colloid particles are 1 to 1000 nm, big enough to scatter light, so the beam was visible in Unknowns {c1} and {c2} (the Tyndall effect). Solution particles are single ions or molecules under 1 nm, too small to scatter light, so the beam could not be seen in Unknowns {s1} and {s2}.":
      "La prueba del haz de luz. Las partículas de un coloide miden de 1 a 1000 nm, lo bastante grandes para dispersar la luz, así que el haz se vio en los Desconocidos {c1} y {c2} (el efecto Tyndall). Las partículas de una solución son iones o moléculas sueltas de menos de 1 nm, demasiado pequeñas para dispersar la luz, así que el haz no se vio en los Desconocidos {s1} y {s2}.",
    "Unknown {chalk} and Unknown {milk} both looked cloudy and white. Which tests told them apart, and why?":
      "Desconocido {chalk} y Desconocido {milk} se veían turbios y blancos. ¿Qué pruebas los distinguieron y por qué?",
    "Letting them stand and filtering showed...": "Dejarlos reposar y filtrarlos mostró...",
    "Letting them stand and filtering. Unknown {chalk}, the chalk, settled and the filter caught it, because its particles are over 1000 nm. Unknown {milk}, the milk, never settled and passed through the filter, because its particles are only 1 to 1000 nm. The beam was visible in both, so the light test could not tell them apart.":
      "Dejarlos reposar y filtrarlos. Desconocido {chalk}, el gis, se sedimentó y el filtro lo atrapó, porque sus partículas miden más de 1000 nm. Desconocido {milk}, la leche, nunca se sedimentó y pasó por el filtro, porque sus partículas miden solo de 1 a 1000 nm. El haz se vio en los dos, así que la prueba de la luz no los distinguió.",
    "A classmate says, \"If you can see through it, it is a solution.\" Use Unknown {other} ({otherName}) to explain why looks are not enough.":
      "Un compañero dice: \"Si se puede ver a través de la mezcla, es una solución\". Usa Desconocido {other} ({otherName}) para explicar por qué la apariencia no basta.",
    "Unknown {other} looked...": "Desconocido {other} se veía...",
    "Unknown {other}, gelatin and water, was clear like the solutions, but the beam was visible inside it. Its particles are big enough to scatter light, so it is a colloid, not a solution. You need the light test, not just looks.":
      "Desconocido {other}, grenetina y agua, era transparente como las soluciones, pero el haz se vio dentro de la mezcla. Sus partículas son lo bastante grandes para dispersar la luz, así que es un coloide, no una solución. Necesitas la prueba de la luz, no solo la apariencia.",
    "Unknown {other}, boiled starch and water, looked only a little cloudy, but the beam was clearly visible inside it and it never settled. Its particles are 1 to 1000 nm, so it is a colloid. A liquid can be easy to see through and still not be a solution, so you need the light test, not just looks.":
      "Desconocido {other}, almidón hervido y agua, se veía solo un poco turbio, pero el haz se vio claramente dentro de la mezcla y nunca se sedimentó. Sus partículas miden de 1 a 1000 nm, así que es un coloide. Un líquido puede dejar ver a través y aun así no ser una solución, así que necesitas la prueba de la luz, no solo la apariencia.",
    "Water treatment plants add alum to muddy river water. The tiny clay particles clump together and settle, and then the water is filtered. Use what you saw with the milk and vinegar to explain why this works.":
      "Las plantas potabilizadoras le agregan alumbre al agua lodosa de los ríos. Las partículas diminutas de arcilla se juntan en grumos y se sedimentan, y luego el agua se filtra. Usa lo que observaste con la leche y el vinagre para explicar por qué funciona.",
    "The tiny clay particles are like the milk particles because...": "Las partículas diminutas de arcilla son como las partículas de la leche porque...",
    "The tiny clay particles are a colloid, like the milk: they are too small to settle and they pass through a filter. Alum makes them stick together into clumps, the same way the vinegar made the milk curdle. This is coagulation. The clumps are over 1000 nm, big enough to settle and to be caught by a filter, so the water comes out clear.":
      "Las partículas diminutas de arcilla son un coloide, como la leche: son demasiado pequeñas para sedimentarse y pasan por un filtro. El alumbre hace que se peguen en grumos, igual que el vinagre hizo que la leche se cortara. Esto es la coagulación. Los grumos miden más de 1000 nm, lo bastante grandes para sedimentarse y quedar atrapados en un filtro, así que el agua sale transparente."
  });

  const copy = Object.freeze({title: "Mixture Sorting Lab", es: Object.freeze(es)});
  const api = Object.freeze({copy, messages, questions});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="mixture-sorting-lab"]');
  if (root) root.addEventListener("msl-data", event => event.detail.receive(api));
}());
