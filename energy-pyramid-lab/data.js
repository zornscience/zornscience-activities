(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lessons of Biology Unit 1 (Materia y
  // energía en los ecosistemas: Pirámides de energía; Productores, consumidores y redes alimenticias) and Unit 3
  // (Depredadores, presas y especies clave): nivel trófico, productor, consumidor primario, secundario y terciario,
  // pirámide de energía, regla del 10 por ciento, cadena alimenticia, respiración celular, cascada trófica, especie
  // clave, nutrias marinas, erizos de mar, kelp, estrellas de mar, mejillones, costa rocosa. New terms (año de sequía,
  // año lluvioso, área de estudio, caracoles, algas marinas, bosque de kelp) are in SPANISH_TERMS.md with their
  // sources. Numbers keep the decimal point and have no thousands comma.
  const es = {
    // Page, header and dialogs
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
    "Use the Key terms bar for any word you do not know.": "Usa la barra de términos clave para cualquier palabra que no conozcas.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    "Lab progress": "Progreso del laboratorio",
    "Run the worked example in Row 1. Then, for each row, tap a prediction and run the trial.":
      "Haz el ejemplo resuelto de la fila 1. Luego, en cada fila, toca una predicción y haz el ensayo.",
    "About this model": "Acerca de este modelo",
    // Run bar
    "Run number {n}": "Número de ensayo {n}",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    // Key terms
    "Key terms": "Términos clave",
    "Tap a word to see what it means.": "Toca una palabra para ver qué significa.",
    "in English: {word}": "en inglés: {word}",
    "in Spanish: {word}": "en español: {word}",
    // Track
    "(done)": "(completada)",
    "(now)": "(ahora)",
    "(next)": "(después)",
    "Part {n} of 4": "Parte {n} de 4",
    // Microscope view and focus knob
    "Run Row 1 to start.": "Haz la fila 1 para empezar.",
    // Cell model
    "Not run yet": "Todavía sin hacer",
    // Results table
    "{part}: results": "{part}: resultados",
    "Row": "Fila",
    "Prediction": "Predicción",
    "Worked example": "Ejemplo resuelto",
    // Task card
    "Rows": "Filas",
    "Row {n}": "Fila {n}",
    "Start with the worked example in Row 1.": "Empieza con el ejemplo resuelto de la fila 1.",
    "Run the example trial (Row 1)": "Hacer el ensayo de ejemplo (fila 1)",
    "Row 1: worked example": "Fila 1: ejemplo resuelto",
    "Row {n}: {trial}": "Fila {n}: {trial}",
    "Run the trial": "Hacer el ensayo",
    "Tap a prediction first. Then Run unlocks.": "Primero toca una predicción. Así se desbloquea el botón para hacer el ensayo.",
    "Prediction: {word}. Run is unlocked.": "Predicción: {word}. Ya puedes hacer el ensayo.",
    "Last result": "Último resultado",
    "Row {n}, {trial}: {result}.": "Fila {n}, {trial}: {result}.",
    "Compared with Row {prev}, {change}.": "Comparado con la fila {prev}, {change}.",
    "Your prediction matched.": "Tu predicción coincidió.",
    "Your prediction did not match. A surprise is a chance to learn: look closely at the picture and the table.":
      "Tu predicción no coincidió. Una sorpresa es una oportunidad para aprender: observa con cuidado la imagen y la tabla.",
    "Go on to {part}": "Seguir con {part}",
    // Copy my data (shared/zsa-labkit.js)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.":
      "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "{part}, Row {n}: {trial}": "{part}, fila {n}: {trial}",
    "Worked example. Result: {result}": "Ejemplo resuelto. Resultado: {result}",
    "Prediction: {arrow} {word}. Result: {result}": "Predicción: {arrow} {word}. Resultado: {result}",
    "Open this run": "Abrir este ensayo",
    // Lab check (shared runner labels)
    "Lab check": "Comprobación del laboratorio",
    "Question {current} of {total}": "Pregunta {current} de {total}",
    "Set up the lab": "Preparar el laboratorio",
    "The lab is set up. Follow the question and use the lab controls.":
      "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.",
    "Check": "Comprobar",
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
    // Page and About this model (this lab)
    "Energy Pyramid and Trophic Cascade Lab": "Laboratorio de pirámide de energía y cascada trófica",
    "Follow energy up a food chain, then change the producers and the predators in three ecosystems and see what happens.":
      "Sigue la energía hacia arriba en una cadena alimenticia y luego cambia los productores y los depredadores en tres ecosistemas para ver qué pasa.",
    "Read the picture and the table after each run. Each later row changes only one thing.":
      "Lee la imagen y la tabla después de cada ensayo. Cada fila siguiente cambia solo una cosa.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same ecosystems.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos ecosistemas.",
    "Ecosystem": "Ecosistema",
    "Real ecosystems are messier than this model. The numbers here are simple and steady so the patterns are easy to see.":
      "Los ecosistemas reales son más complicados que este modelo. Aquí los números son sencillos y estables para que los patrones se vean fácilmente.",
    "In this lab, exactly 10% of the energy at one level is stored in the next level. In real food chains it is about 10% on average, and it can be anywhere from about 5% to 20%.":
      "En este laboratorio, exactamente el 10% de la energía de un nivel se almacena en el siguiente nivel. En las cadenas alimenticias reales es cerca del 10% en promedio, y puede ir de cerca del 5% al 20%.",
    "Parts 3 and 4 are based on real studies of sea otters on the Pacific coast and of sea stars on a rocky shore in Washington State. The size of these effects varies from place to place.":
      "Las partes 3 y 4 se basan en estudios reales de nutrias marinas en la costa del Pacífico y de estrellas de mar en una costa rocosa del estado de Washington. El tamaño de estos efectos varía de un lugar a otro.",
    "Each run comes from a run number (a seed), so the same run number always gives the same ecosystems.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da los mismos ecosistemas.",
    // Parts and names
    "Energy pyramid": "Pirámide de energía",
    "Dry and wet years": "Años secos y lluviosos",
    "Trophic cascade": "Cascada trófica",
    "Keystone species": "Especie clave",
    // Organisms, levels, years and removals
    "Grass": "Pasto",
    "Grasshoppers": "Saltamontes",
    "Mice": "Ratones",
    "Snakes": "Serpientes",
    "Producers": "Productores",
    "Primary consumers": "Consumidores primarios",
    "Secondary consumers": "Consumidores secundarios",
    "Tertiary consumers": "Consumidores terciarios",
    "Normal year": "Año normal",
    "Drought year": "Año de sequía",
    "Wet year": "Año lluvioso",
    "Very dry year": "Año muy seco",
    "Nothing removed": "Sin quitar nada",
    "Snails removed": "Sin caracoles",
    "Sea stars removed": "Sin estrellas de mar",
    "Seaweed removed": "Sin algas marinas",
    "None": "Ninguna",
    "Snails": "Caracoles",
    "Sea stars": "Estrellas de mar",
    "Seaweed": "Algas marinas",
    "Nothing": "Nada",
    "Mussels covered the rocks": "Los mejillones cubrieron las rocas",
    "{organism} ({level})": "{organism} ({level})",
    "1 sea otter": "1 nutria marina",
    "{n} sea otters": "{n} nutrias marinas",
    // Predictions
    "energy stored": "la energía almacenada",
    "energy reaching the mice": "la energía que llega a los ratones",
    "number of kelp plants": "el número de plantas de kelp",
    "number of species": "el número de especies",
    "Predict: compared with Row {prev} ({before}), what will the {measure} be in Row {n}?":
      "Predice: comparado con la fila {prev} ({before}), ¿cómo será {measure} en la fila {n}?",
    "More": "Más",
    "Same": "Igual",
    "Less": "Menos",
    "Fewer": "Menos",
    "more energy is stored at this level": "se almacena más energía en este nivel",
    "the same energy is stored at this level": "se almacena la misma energía en este nivel",
    "less energy is stored at this level": "se almacena menos energía en este nivel",
    "more energy reaches the mice": "llega más energía a los ratones",
    "the same energy reaches the mice": "llega la misma energía a los ratones",
    "less energy reaches the mice": "llega menos energía a los ratones",
    "there are more kelp plants": "hay más plantas de kelp",
    "there are the same number of kelp plants": "hay el mismo número de plantas de kelp",
    "there are fewer kelp plants": "hay menos plantas de kelp",
    "more species are left": "quedan más especies",
    "the same number of species are left": "queda el mismo número de especies",
    "fewer species are left": "quedan menos especies",
    // Results
    "{organism}: {energy} kcal stored, {share} of the grass energy": "{organism}: {energy} kcal almacenadas, {share} de la energía del pasto",
    "{lost} kcal do not reach the next level": "{lost} kcal no llegan al siguiente nivel",
    "The grass stores {grass} kcal, and {mice} kcal reach the mice": "El pasto almacena {grass} kcal, y llegan {mice} kcal a los ratones",
    "{urchins} sea urchins and {kelp} kelp plants in the study area": "{urchins} erizos de mar y {kelp} plantas de kelp en el área de estudio",
    "{species} species on the shore": "{species} especies en la costa",
    "{count} removed, {species} species left after 3 years": "se quitaron {count}, quedan {species} especies después de 3 años",
    "mussels covered the rocks": "los mejillones cubrieron las rocas",
    // Run bar (this lab)
    "Ecosystems ready: a field, a kelp forest and a rocky shore.": "Ecosistemas listos: un campo, un bosque de kelp y una costa rocosa.",
    "A new run gives new ecosystems and clears your results. Start a new run?":
      "Un ensayo nuevo da ecosistemas nuevos y borra tus resultados. ¿Empezar un ensayo nuevo?",
    "New run. The ecosystems are new, and your results are cleared.": "Ensayo nuevo. Los ecosistemas son nuevos y se borraron tus resultados.",
    // Key terms (this lab)
    "trophic level": "nivel trófico",
    "A step in a food chain, such as the producers or the primary consumers.":
      "Un paso en una cadena alimenticia, como los productores o los consumidores primarios.",
    "producer": "productor",
    "A living thing that makes its own food, usually from sunlight, like grass or kelp.":
      "Un ser vivo que produce su propio alimento, casi siempre con la luz del sol, como el pasto o el kelp.",
    "consumer": "consumidor",
    "A living thing that gets energy by eating other living things.": "Un ser vivo que obtiene energía al comer otros seres vivos.",
    "energy pyramid": "pirámide de energía",
    "A drawing that shows how much energy each trophic level has. It is widest at the bottom.":
      "Un dibujo que muestra cuánta energía tiene cada nivel trófico. La pirámide es más ancha en la base.",
    "trophic cascade": "cascada trófica",
    "A change at one level of a food chain that spreads to other levels.":
      "Un cambio en un nivel de una cadena alimenticia que se extiende a otros niveles.",
    "keystone species": "especie clave",
    "A species with a much bigger effect on its community than its numbers suggest.":
      "Una especie que tiene en su comunidad un efecto mucho mayor de lo que haría suponer su número.",
    // The bench
    "Kelp forest": "Bosque de kelp",
    "Rocky shore": "Costa rocosa",
    "Energy pyramid: not run yet.": "Pirámide de energía: todavía sin hacer.",
    "{level}, {organism}: {energy} kcal": "{level}, {organism}: {energy} kcal",
    "Energy pyramid, {year}.": "Pirámide de energía, {year}.",
    "Energy pyramid.": "Pirámide de energía.",
    "A field food chain": "Una cadena alimenticia de un campo",
    "{energy} kcal": "{energy} kcal",
    "About 10% passes up each step. About 90% is lost as heat.": "Cerca del 10% sube en cada paso. Cerca del 90% se pierde como calor.",
    "Kelp forest: not run yet.": "Bosque de kelp: todavía sin hacer.",
    "Kelp forest with {trial}.": "Bosque de kelp con {trial}.",
    "No sea otters": "Sin nutrias marinas",
    "Sea otters": "Nutrias marinas",
    "Sea urchins": "Erizos de mar",
    "Kelp plants": "Plantas de kelp",
    "Otters eat urchins.": "Las nutrias comen erizos.",
    "Urchins eat kelp.": "Los erizos comen kelp.",
    "Rocky shore: not run yet.": "Costa rocosa: todavía sin hacer.",
    "Rocky shore, {trial}.": "Costa rocosa, {trial}.",
    "Each square is one species.": "Cada cuadro es una especie.",
    "Mussels covered the rocks.": "Los mejillones cubrieron las rocas.",
    "Removed": "Lo que se quitó",
    "How many": "Cantidad",
    "Species left": "Especies que quedan",
    // Tables
    "Organism": "Organismo",
    "Year": "Año",
    "Species removed": "Especie que se quitó",
    "Trophic level": "Nivel trófico",
    "Energy stored (kcal)": "Energía almacenada (kcal)",
    "Share of the grass energy": "Parte de la energía del pasto",
    "Not passed on (kcal)": "No se transfiere (kcal)",
    "Top level": "Nivel más alto",
    "Grass energy (kcal)": "Energía del pasto (kcal)",
    "Energy reaching the mice (kcal)": "Energía que llega a los ratones (kcal)",
    "How many were removed": "Cantidad que se quitó",
    "Species left after 3 years": "Especies que quedan después de 3 años",
    "What took over": "Qué cubrió las rocas",
    // Task card
    "This field food chain is grass, then grasshoppers, then mice, then snakes. Move up one trophic level at a time and read how much energy is stored there. Energy is measured in kilocalories (kcal).":
      "Esta cadena alimenticia de un campo va del pasto a los saltamontes, luego a los ratones y luego a las serpientes. Sube un nivel trófico a la vez y lee cuánta energía se almacena ahí. La energía se mide en kilocalorías (kcal).",
    "The weather changes how much energy the grass captures from sunlight. Run the same food chain in different years and read how much energy reaches the mice.":
      "El clima cambia cuánta energía capta el pasto de la luz del sol. Haz la misma cadena alimenticia en distintos años y lee cuánta energía llega a los ratones.",
    "In a kelp forest, sea otters eat sea urchins, and sea urchins eat kelp. Change the number of sea otters and count the kelp plants in the study area.":
      "En un bosque de kelp, las nutrias marinas comen erizos de mar, y los erizos de mar comen kelp. Cambia el número de nutrias marinas y cuenta las plantas de kelp en el área de estudio.",
    "On a rocky shore, remove one kind of living thing from the study area. Wait three years, then count how many species are left.":
      "En una costa rocosa, quita un tipo de ser vivo del área de estudio. Espera tres años y luego cuenta cuántas especies quedan.",
    "Only the trophic level changes. The grass stays the same.": "Solo cambia el nivel trófico. El pasto sigue igual.",
    "Only the weather changes. The food chain stays the same.": "Solo cambia el clima. La cadena alimenticia sigue igual.",
    "Only the number of sea otters changes.": "Solo cambia el número de nutrias marinas.",
    "Each row starts from the whole shore and removes one kind of living thing.": "Cada fila empieza con toda la costa y quita un tipo de ser vivo.",
    "Worked example. Row 1 is the grass, the producers. The grass stores {energy} kcal of energy from sunlight. That is 100% of the energy in this food chain.":
      "Ejemplo resuelto. La fila 1 es el pasto, los productores. El pasto almacena {energy} kcal de energía de la luz del sol. Eso es el 100% de la energía de esta cadena alimenticia.",
    "Worked example. Row 1 is a normal year. The grass stores {grass} kcal. About 10% reaches the grasshoppers, and about 10% of that reaches the mice: {mice} kcal.":
      "Ejemplo resuelto. La fila 1 es un año normal. El pasto almacena {grass} kcal. Cerca del 10% llega a los saltamontes, y cerca del 10% de eso llega a los ratones: {mice} kcal.",
    "Worked example. Row 1 has 20 sea otters. They keep the sea urchins down to {urchins}, so {kelp} kelp plants grow in the study area.":
      "Ejemplo resuelto. La fila 1 tiene 20 nutrias marinas. Mantienen los erizos de mar en solo {urchins}, así que crecen {kelp} plantas de kelp en el área de estudio.",
    "Worked example. Row 1 is the whole shore with nothing removed. It has {species} species, including {stars} sea stars, {snails} snails, {seaweed} clumps of seaweed and many mussels.":
      "Ejemplo resuelto. La fila 1 es toda la costa sin quitar nada. Tiene {species} especies, entre ellas {stars} estrellas de mar, {snails} caracoles, {seaweed} matas de algas marinas y muchos mejillones.",
    "All four levels are done. Each level stores only about 10% of the energy of the level below. The rest is lost as heat from cellular respiration or left in wastes. That is why the pyramid gets narrower at the top and why there are few top predators.":
      "Ya hiciste los cuatro niveles. Cada nivel almacena solo cerca del 10% de la energía del nivel de abajo. El resto se pierde como calor de la respiración celular o se queda en los desechos. Por eso la pirámide se hace más angosta arriba y por eso hay pocos depredadores del tope.",
    "All four years are done. When the grass captures less energy, every level above it gets less. When the grass captures more, every level gets more. The producers set the energy budget for the whole food chain.":
      "Ya hiciste los cuatro años. Cuando el pasto capta menos energía, todos los niveles de arriba reciben menos. Cuando el pasto capta más, todos los niveles reciben más. Los productores fijan cuánta energía hay para toda la cadena alimenticia.",
    "All four rows are done. With no sea otters, the sea urchins grew in number and ate the kelp. When the otters came back, the urchins dropped and the kelp grew back. A change at the top passed down two levels. This is a trophic cascade.":
      "Ya hiciste las cuatro filas. Sin nutrias marinas, los erizos de mar aumentaron y se comieron el kelp. Cuando las nutrias regresaron, los erizos disminuyeron y el kelp volvió a crecer. Un cambio arriba bajó dos niveles. Esto es una cascada trófica.",
    "All four rows are done. Removing the many snails or the seaweed took away only that one species. Removing the few sea stars let mussels cover the rocks, and about half of the species were lost. The sea star is a keystone species: its effect is much bigger than its numbers.":
      "Ya hiciste las cuatro filas. Quitar los muchos caracoles o las algas marinas solo eliminó esa especie. Quitar las pocas estrellas de mar dejó que los mejillones cubrieran las rocas, y se perdió cerca de la mitad de las especies. La estrella de mar es una especie clave: su efecto es mucho mayor que su número.",
    // Lab check questions
    "The 10 percent rule": "La regla del 10 por ciento",
    "Run Part 1. The grass stores {grass} kcal. About how much energy is stored in the mice?":
      "Haz la parte 1. El pasto almacena {grass} kcal. ¿Cerca de cuánta energía se almacena en los ratones?",
    "{mice} kcal": "{mice} kcal",
    "{hop} kcal": "{hop} kcal",
    "{snake} kcal": "{snake} kcal",
    "{ninety} kcal": "{ninety} kcal",
    "That is the energy in the grasshoppers, one level up. The mice are two levels above the grass.":
      "Esa es la energía de los saltamontes, un nivel arriba. Los ratones están dos niveles arriba del pasto.",
    "That is the energy in the snakes, three levels up. The mice are two levels above the grass.":
      "Esa es la energía de las serpientes, tres niveles arriba. Los ratones están dos niveles arriba del pasto.",
    "That is the energy that does not reach the grasshoppers. Only about 10% passes up each step.":
      "Esa es la energía que no llega a los saltamontes. Solo cerca del 10% sube en cada paso.",
    "Each step up keeps about 10%. {grass} kcal × 0.10 = {hop} kcal for the grasshoppers, and {hop} kcal × 0.10 = {mice} kcal for the mice.":
      "En cada paso hacia arriba queda cerca del 10%. {grass} kcal × 0.10 = {hop} kcal para los saltamontes, y {hop} kcal × 0.10 = {mice} kcal para los ratones.",
    "Where the energy goes": "A dónde va la energía",
    "Run Part 1. About 90% of the energy at each level does not reach the next level. What happens to most of it?":
      "Haz la parte 1. Cerca del 90% de la energía de cada nivel no llega al siguiente nivel. ¿Qué le pasa a la mayor parte?",
    "It leaves as heat from cellular respiration, or stays in wastes.": "Sale como calor de la respiración celular o se queda en los desechos.",
    "It goes back to the grass to be used again.": "Regresa al pasto para usarse otra vez.",
    "It is saved up in the snakes at the top.": "Se guarda en las serpientes, arriba de todo.",
    "It is destroyed and is gone.": "Se destruye y desaparece.",
    "Matter cycles in an ecosystem, but energy does not. Energy flows one way, up the food chain, and leaves as heat.":
      "La materia hace ciclos en un ecosistema, pero la energía no. La energía fluye en un solo sentido, hacia arriba en la cadena alimenticia, y sale como calor.",
    "The snakes get the least energy of all. Look at the Energy stored column.":
      "Las serpientes reciben la menor energía de todas. Observa la columna Energía almacenada.",
    "Energy is never destroyed. It changes form. Most of it becomes heat.":
      "La energía nunca se destruye. Cambia de forma. La mayor parte se convierte en calor.",
    "Living things use most of the energy they take in for cellular respiration, which gives off heat, and some energy is left in wastes. Only about 10% is stored in their bodies for the next level.":
      "Los seres vivos usan la mayor parte de la energía que reciben en la respiración celular, que libera calor, y parte de la energía se queda en los desechos. Solo cerca del 10% se almacena en su cuerpo para el siguiente nivel.",
    "A drought year": "Un año de sequía",
    "Run Part 2. In the drought year, the grass captures half as much energy. How much energy reaches the mice?":
      "Haz la parte 2. En el año de sequía, el pasto capta la mitad de la energía. ¿Cuánta energía llega a los ratones?",
    "{droughtMice} kcal": "{droughtMice} kcal",
    "{normalMice} kcal": "{normalMice} kcal",
    "{doubleMice} kcal": "{doubleMice} kcal",
    "{droughtHop} kcal": "{droughtHop} kcal",
    "That is the normal year. Less energy at the bottom means less for every level above it.":
      "Ese es el año normal. Menos energía en la base significa menos para todos los niveles de arriba.",
    "That is double the normal year. The grass captured less energy, not more.":
      "Eso es el doble del año normal. El pasto captó menos energía, no más.",
    "That is the energy for the grasshoppers in the drought year. The mice are one level higher.":
      "Esa es la energía de los saltamontes en el año de sequía. Los ratones están un nivel más arriba.",
    "Half as much energy at the bottom means half as much at every level. In a normal year the mice get {normalMice} kcal, so in the drought year they get {droughtMice} kcal.":
      "La mitad de la energía en la base significa la mitad en cada nivel. En un año normal los ratones reciben {normalMice} kcal, así que en el año de sequía reciben {droughtMice} kcal.",
    "Run Part 3. Sea otters do not eat kelp. Why did the kelp drop when the sea otters were gone?":
      "Haz la parte 3. Las nutrias marinas no comen kelp. ¿Por qué disminuyó el kelp cuando no había nutrias marinas?",
    "More sea urchins survived, and they ate the kelp.": "Sobrevivieron más erizos de mar, y se comieron el kelp.",
    "The sea urchins died off, so the kelp died too.": "Los erizos de mar murieron, así que el kelp también murió.",
    "The otters were not passing energy down to the kelp.": "Las nutrias ya no le pasaban energía al kelp.",
    "The kelp did not change.": "El kelp no cambió.",
    "Look at the Sea urchins column. With no otters, there were more urchins, not fewer.":
      "Observa la columna Erizos de mar. Sin nutrias hubo más erizos, no menos.",
    "Energy moves up a food chain, from the kelp to the urchins to the otters. It does not move down.":
      "La energía sube por una cadena alimenticia, del kelp a los erizos y de los erizos a las nutrias. No baja.",
    "Look at the Kelp plants column for Rows 1 and 2.": "Observa la columna Plantas de kelp en las filas 1 y 2.",
    "With 20 otters there were {u1} sea urchins and {k1} kelp plants. With no otters, the urchins rose to {u2} and the kelp fell to {k2}. A change at the top passed down two levels: a trophic cascade.":
      "Con 20 nutrias había {u1} erizos de mar y {k1} plantas de kelp. Sin nutrias, los erizos subieron a {u2} y el kelp bajó a {k2}. Un cambio arriba bajó dos niveles: una cascada trófica.",
    "Run Part 4. Which living thing is a keystone species on this rocky shore?":
      "Haz la parte 4. ¿Qué ser vivo es una especie clave en esta costa rocosa?",
    "Mussels": "Mejillones",
    "There were {snails} snails, but removing them took away only one species.": "Había {snails} caracoles, pero quitarlos solo eliminó una especie.",
    "Removing the seaweed took away only one species.": "Quitar las algas marinas solo eliminó una especie.",
    "The mussels are what took over. Which removal let them take over?":
      "Los mejillones son los que cubrieron las rocas. ¿Qué cosa, al quitarla, les dejó cubrirlas?",
    "There were only {stars} sea stars, but without them, mussels covered the rocks and the shore dropped from {all} to {left} species. A keystone species has a much bigger effect than its numbers suggest.":
      "Había solo {stars} estrellas de mar, pero sin ellas los mejillones cubrieron las rocas y la costa bajó de {all} a {left} especies. Una especie clave tiene un efecto mucho mayor de lo que haría suponer su número."
  };
  const copy = Object.freeze({title: "Energy Pyramid and Trophic Cascade Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no energy or count is written here. Each wrong choice is a common mistake. setup is the part the
  // question needs. The question ids and titles are also the completion code's stat keys and labels (EPLC).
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
      {id: "tenpct", title: "The 10 percent rule", setup: {part: 1},
        question: "Run Part 1. The grass stores {grass} kcal. About how much energy is stored in the mice?",
        choices: [["right", "{mice} kcal", null], ["onestep", "{hop} kcal", "onestep"], ["toofar", "{snake} kcal", "toofar"], ["lost", "{ninety} kcal", "lost"]],
        feedback: {
          onestep: "That is the energy in the grasshoppers, one level up. The mice are two levels above the grass.",
          toofar: "That is the energy in the snakes, three levels up. The mice are two levels above the grass.",
          lost: "That is the energy that does not reach the grasshoppers. Only about 10% passes up each step."
        },
        explanation: "Each step up keeps about 10%. {grass} kcal × 0.10 = {hop} kcal for the grasshoppers, and {hop} kcal × 0.10 = {mice} kcal for the mice."},
      {id: "heat", title: "Where the energy goes", setup: {part: 1},
        question: "Run Part 1. About 90% of the energy at each level does not reach the next level. What happens to most of it?",
        choices: [["right", "It leaves as heat from cellular respiration, or stays in wastes.", null], ["recycle", "It goes back to the grass to be used again.", "recycle"],
          ["top", "It is saved up in the snakes at the top.", "top"], ["destroyed", "It is destroyed and is gone.", "destroyed"]],
        feedback: {
          recycle: "Matter cycles in an ecosystem, but energy does not. Energy flows one way, up the food chain, and leaves as heat.",
          top: "The snakes get the least energy of all. Look at the Energy stored column.",
          destroyed: "Energy is never destroyed. It changes form. Most of it becomes heat."
        },
        explanation: "Living things use most of the energy they take in for cellular respiration, which gives off heat, and some energy is left in wastes. Only about 10% is stored in their bodies for the next level."},
      {id: "drought", title: "A drought year", setup: {part: 2},
        question: "Run Part 2. In the drought year, the grass captures half as much energy. How much energy reaches the mice?",
        choices: [["right", "{droughtMice} kcal", null], ["same", "{normalMice} kcal", "same"], ["double", "{doubleMice} kcal", "double"], ["level", "{droughtHop} kcal", "level"]],
        feedback: {
          same: "That is the normal year. Less energy at the bottom means less for every level above it.",
          double: "That is double the normal year. The grass captured less energy, not more.",
          level: "That is the energy for the grasshoppers in the drought year. The mice are one level higher."
        },
        explanation: "Half as much energy at the bottom means half as much at every level. In a normal year the mice get {normalMice} kcal, so in the drought year they get {droughtMice} kcal."},
      {id: "cascade", title: "Trophic cascade", setup: {part: 3},
        question: "Run Part 3. Sea otters do not eat kelp. Why did the kelp drop when the sea otters were gone?",
        choices: [["right", "More sea urchins survived, and they ate the kelp.", null], ["fewer", "The sea urchins died off, so the kelp died too.", "fewer"],
          ["energy", "The otters were not passing energy down to the kelp.", "energy"], ["same", "The kelp did not change.", "same"]],
        feedback: {
          fewer: "Look at the Sea urchins column. With no otters, there were more urchins, not fewer.",
          energy: "Energy moves up a food chain, from the kelp to the urchins to the otters. It does not move down.",
          same: "Look at the Kelp plants column for Rows 1 and 2."
        },
        explanation: "With 20 otters there were {u1} sea urchins and {k1} kelp plants. With no otters, the urchins rose to {u2} and the kelp fell to {k2}. A change at the top passed down two levels: a trophic cascade."},
      {id: "keystone", title: "Keystone species", setup: {part: 4},
        question: "Run Part 4. Which living thing is a keystone species on this rocky shore?",
        choices: [["right", "Sea stars", null], ["snails", "Snails", "snails"], ["seaweed", "Seaweed", "seaweed"], ["mussels", "Mussels", "mussels"]],
        feedback: {
          snails: "There were {snails} snails, but removing them took away only one species.",
          seaweed: "Removing the seaweed took away only one species.",
          mussels: "The mussels are what took over. Which removal let them take over?"
        },
        explanation: "There were only {stars} sea stars, but without them, mussels covered the rocks and the shore dropped from {all} to {left} species. A keystone species has a much bigger effect than its numbers suggest."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="energy-pyramid-lab"]');
  if (root) root.addEventListener("zsa-ep:request-data", event => event.detail.receive(api));
}());
