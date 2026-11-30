(function () {
  "use strict";
  // Limiting Reactant Visualizer: every English string with its Mexican Spanish translation. English is the
  // default and the fallback. Formulas, numbers, units and decimal points stay exactly as written.
  // The Lab check questions (check, below) are here too, and in Node (the unit tests) this file exports both.
  var copy = {title:"Limiting Reactant Visualizer", es:{
  // Header, instructions and share
  "Limiting Reactant Visualizer": "Visualizador del reactivo limitante",
  "ZornScience home": "Inicio de ZornScience",
  "Activity tools": "Herramientas de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Close": "Cerrar",
  "Close instructions": "Cerrar instrucciones",
  "Close share options": "Cerrar opciones para compartir",
  "Choose how many moles of each reactant to start with, predict which one runs out, then watch the molecules pair up into products. Whatever is left over has nothing to react with.": "Elige con cuántos moles de cada reactivo empiezas, predice cuál se acaba y luego observa cómo las moléculas se juntan para formar productos. Lo que sobra no tiene con qué reaccionar.",
  "Choose the reaction and starting amounts, then predict the limiting reactant.": "Elige la reacción y las cantidades iniciales y luego predice el reactivo limitante.",
  "Run the reaction and compare the particles with the before, change, and after table.": "Realiza la reacción y compara las partículas con la tabla de antes, cambio y después.",
  "Identify the excess reactant and explain what limits the amount of product.": "Identifica el reactivo en exceso y explica qué limita la cantidad de producto.",
  "Share this activity": "Compartir esta actividad",
  "Share a fresh activity. Your answers and experiment data are not included.": "Comparte la actividad desde cero. No se incluyen tus respuestas ni los datos de tu experimento.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "Link copied.": "Enlace copiado.",
  "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Command+C.",
  "This visualizer needs JavaScript. Enable it to see the molecules react.": "Este visualizador necesita JavaScript. Actívalo para ver cómo reaccionan las moléculas.",
  "Print": "Imprimir",
  // Set up
  "Set up and predict": "Preparación y predicción",
  "1. Set up": "1. Preparación",
  "Starting amounts": "Cantidades iniciales",
  "Reaction": "Reacción",
  "Whole numbers from 0 to 10 mol. A change starts over.": "Números enteros de 0 a 10 mol. Un cambio empieza de nuevo.",
  "Water from hydrogen and oxygen": "Agua a partir de hidrógeno y oxígeno",
  "Ammonia from nitrogen and hydrogen": "Amoniaco a partir de nitrógeno e hidrógeno",
  "Hydrogen chloride from hydrogen and chlorine": "Cloruro de hidrógeno a partir de hidrógeno y cloro",
  "Carbon dioxide from carbon monoxide and oxygen": "Dióxido de carbono a partir de monóxido de carbono y oxígeno",
  "hydrogen": "hidrógeno",
  "oxygen": "oxígeno",
  "nitrogen": "nitrógeno",
  "carbon": "carbono",
  "chlorine": "cloro",
  "Starting moles of {f}": "Moles iniciales de {f}",
  "1 mol less {f}": "1 mol menos de {f}",
  "1 mol more {f}": "1 mol más de {f}",
  "Each molecule in the box stands for 1 mol.": "Cada molécula en la caja representa 1 mol.",
  "Each molecule in the box stands for 1/{k} mol.": "Cada molécula en la caja representa 1/{k} mol.",
  "Molecules are drawn flat, not to scale.": "Las moléculas se dibujan planas, no a escala.",
  // Predict
  "2. Predict": "2. Predicción",
  "Before you react": "Antes de reaccionar",
  "Which reactant will run out first?": "¿Qué reactivo se acabará primero?",
  "Both at the same time": "Ambos al mismo tiempo",
  "How many mol of {f} will form?": "¿Cuántos moles de {f} se formarán?",
  "Both are optional. They lock when the reaction starts; Start over to change them.": "Ambas son opcionales. Se bloquean cuando empieza la reacción; usa Empezar de nuevo para cambiarlas.",
  // The box
  "3. Watch the molecules": "3. Observa las moléculas",
  "The reaction box": "La caja de reacción",
  "Reaction box": "Caja de reacción",
  "React all": "Reaccionar todo",
  "React once": "Reaccionar una vez",
  "Start over": "Empezar de nuevo",
  "Pause": "Pausar",
  "Reactants": "Reactivos",
  "Products": "Productos",
  "Left over: {n} {f}": "Sobrante: {n} {f}",
  "Left over: {n} {f}, nothing to react with": "Sobrante: {n} {f}, sin nada con qué reaccionar",
  "Left over (excess)": "Sobrante (exceso)",
  "{n} {f} molecule": "{n} molécula de {f}",
  "{n} {f} molecules": "{n} moléculas de {f}",
  "Reaction box for {equation}. Reactant side: {first} and {second}. Product side: {product}.": "Caja de reacción de {equation}. Lado de los reactivos: {first} y {second}. Lado de los productos: {product}.",
  "The reaction has stopped with nothing left over.": "La reacción se detuvo y no sobró nada.",
  "The reaction has stopped: no {L} left. {n} {E} molecule is stranded with nothing to react with.": "La reacción se detuvo: ya no queda {L}. Queda {n} molécula de {E} sin nada con qué reaccionar.",
  "The reaction has stopped: no {L} left. {n} {E} molecules are stranded with nothing to react with.": "La reacción se detuvo: ya no queda {L}. Quedan {n} moléculas de {E} sin nada con qué reaccionar.",
  // Status and announcements
  "Stopped.": "Reacción detenida.",
  "The reaction stopped.": "La reacción se detuvo.",
  "Reacting.": "Reaccionando.",
  "Started over.": "Se empezó de nuevo.",
  "Reacting: {done} of {sets} reactions.": "Reaccionando. Reacciones: {done} de {sets}.",
  "Ready: {na} {A} and {nb} {B} molecules. Predict, then press React all or React once.": "Listo. Moléculas: {na} de {A} y {nb} de {B}. Predice y luego presiona Reaccionar todo o Reaccionar una vez.",
  "{done} of {sets} reactions done. Keep reacting to see where it stops.": "Reacciones completadas: {done} de {sets}. Sigue reaccionando para ver dónde se detiene.",
  "Paused after {started} of {sets} reactions.": "En pausa. Reacciones iniciadas: {started} de {sets}.",
  "Reaction {n} of {sets}: {ca} {A} and {cb} {B} make {cp} {P}.": "Reacción {n} de {sets}: {ca} {A} y {cb} {B} forman {cp} {P}.",
  "{a} {A} and {b} {B}: {na} {A} and {nb} {B} molecules in the box.": "{a} de {A} y {b} de {B}. Moléculas en la caja: {na} de {A} y {nb} de {B}.",
  // Table
  "4. Track the moles": "4. Sigue los moles",
  "Before, change, after": "Antes, cambio, después",
  "Amounts in mol. After and the molecule counts update as each reaction happens.": "Cantidades en mol. Después y el número de moléculas se actualizan con cada reacción.",
  "Before": "Antes",
  "Change": "Cambio",
  "After": "Después",
  "Molecules in the box": "Moléculas en la caja",
  "limiting": "limitante",
  "excess": "en exceso",
  "product": "producto",
  // Explain
  "5. Explain": "5. Explicación",
  "Why did it stop?": "¿Por qué se detuvo?",
  "React to find out. When the reaction stops, look at which molecules are left and what they would need to react.": "Haz que reaccionen para averiguarlo. Cuando la reacción se detenga, observa qué moléculas sobran y qué necesitarían para reaccionar.",
  "{done} of {sets} reactions so far. The explanation appears when the reaction stops.": "Reacciones hasta ahora: {done} de {sets}. La explicación aparece cuando la reacción se detiene.",
  "You did not make a prediction this time. Change the amounts and predict before you react.": "Esta vez no hiciste una predicción. Cambia las cantidades y predice antes de reaccionar.",
  "Nothing in the box, so nothing made.": "No hay nada en la caja, así que no se formó nada.",
  "No {P} made: {L} is missing.": "No se formó {P}: falta {L}.",
  "{made} {P} made. Neither reactant is in excess.": "La reacción formó {made} de {P}. Ningún reactivo está en exceso.",
  "{made} {P} made. {L} is the limiting reactant; {end} {E} is in excess.": "La reacción formó {made} de {P}. {L} es el reactivo limitante y hay {end} de {E} en exceso.",
  "There is nothing in the box. Add some of each reactant.": "No hay nada en la caja. Agrega un poco de cada reactivo.",
  "The reaction stopped when every {A} and every {B} molecule had reacted, at the same moment. Nothing is left over: these amounts are in the exact ratio of the equation.": "La reacción se detuvo cuando todas las moléculas de {A} y de {B} reaccionaron, en el mismo momento. No sobra nada: estas cantidades están en la relación exacta de la ecuación.",
  "The reaction could not start: there is no {L}.": "La reacción no pudo empezar: no hay {L}.",
  "The reaction stopped because every {L} molecule has reacted.": "La reacción se detuvo porque todas las moléculas de {L} reaccionaron.",
  "The {n} {E} molecule left ({mol}) has no {L} to react with, so it is stranded.": "La única molécula de {E} que sobra ({mol}) no tiene {L} con qué reaccionar, así que se queda sin reaccionar.",
  "The {n} {E} molecules left ({mol}) have no {L} to react with, so they are stranded.": "Las {n} moléculas de {E} que sobran ({mol}) no tienen {L} con qué reaccionar, así que se quedan sin reaccionar.",
  "Adding more {E} would not make any more {P}.": "Agregar más {E} no formaría más {P}.",
  "The equation needs {ca} {A} for every {cb} {B}.": "La ecuación necesita {ca} {A} por cada {cb} {B}.",
  "The box is empty, so nothing can react.": "La caja está vacía, así que nada puede reaccionar.",
  "There is no {X}, so nothing can react. {X} is the limiting reactant.": "No hay {X}, así que nada puede reaccionar. {X} es el reactivo limitante.",
  "To use all {a} {A} you need {need} {B}.": "Para usar por completo {a} de {A}, necesitas {need} de {B}.",
  "You have exactly {b}, so both run out at the same time and nothing is left over.": "Tienes exactamente {b}, así que ambos se acaban al mismo tiempo y no sobra nada.",
  "To use all {a} {A} you would need {need} {B}, but you have only {b}. So {B} runs out first: it is the limiting reactant.": "Para usar por completo {a} de {A}, necesitarías {need} de {B}, pero solo tienes {b}. Así que {B} se acaba primero: es el reactivo limitante.",
  "You have {b}, more than enough, so {A} runs out first: it is the limiting reactant, and {left} {B} is left over.": "Tienes {b}, más que suficiente, así que {A} se acaba primero: es el reactivo limitante, y el sobrante de {B} es {left}.",
  // Predictions
  "✓ You predicted that both would run out together. Right.": "✓ Predijiste que ambos se acabarían al mismo tiempo. Correcto.",
  "You predicted that both would run out together. In fact {L} ran out first.": "Predijiste que ambos se acabarían al mismo tiempo. En realidad, {L} se acabó primero.",
  "✓ You predicted that {X} would run out first. Right.": "✓ Predijiste que {X} se acabaría primero. Correcto.",
  "You predicted that {X} would run out first. In fact both ran out together.": "Predijiste que {X} se acabaría primero. En realidad, ambos se acabaron al mismo tiempo.",
  "You predicted that {X} would run out first. In fact {L} ran out first.": "Predijiste que {X} se acabaría primero. En realidad, {L} se acabó primero.",
  "Your amount, \"{raw}\", is not a number. The reaction made {made} {P}.": "Tu cantidad, \"{raw}\", no es un número. La reacción formó {made} de {P}.",
  "✓ You predicted {v} {P}. The reaction made {made}.": "✓ Predijiste {v} de {P}. La reacción formó {made}.",
  "You predicted {v} {P}. The reaction made {made}. The amount of product is set by the limiting reactant, not by the reactant you have more of.": "Predijiste {v} de {P}. La reacción formó {made}. La cantidad de producto la determina el reactivo limitante, no el reactivo del que tienes más.",
  // Check your thinking
  "6. Check your thinking": "6. Revisa tu razonamiento",
  "Test each idea in the box": "Pon a prueba cada idea en la caja",
  "Check my answers": "Revisar mis respuestas",
  "Your answers": "Tus respuestas",
  "{n}. {question}...": "{n}. {question}...",
  "{right} of {total} correct.": "Correctas: {right} de {total}.",
  "No answer yet.": "Todavía no hay respuesta.",
  "In the box, the reaction stops when": "En la caja, la reacción se detiene cuando",
  "the limiting reactant is used up.": "se acaba el reactivo limitante.",
  "Yes. Once one reactant is gone, the molecules of the other have nothing to react with.": "Sí. Cuando un reactivo se acaba, las moléculas del otro ya no tienen con qué reaccionar.",
  "both reactants are used up.": "se acaban ambos reactivos.",
  "Not quite. Run the default box (6 mol H₂ and 5 mol O₂): O₂ molecules are still there when it stops.": "Todavía no. Usa la caja predeterminada (6 mol de H₂ y 5 mol de O₂): todavía hay moléculas de O₂ cuando se detiene.",
  "the product side is full.": "se llena el lado de los productos.",
  "Not quite. Try 10 mol H₂ and 10 mol O₂: the box makes more water than the default, so space is not what stops it.": "Todavía no. Prueba 10 mol de H₂ y 10 mol de O₂: la caja forma más agua que con las cantidades predeterminadas, así que el espacio no es lo que la detiene.",
  "the excess reactant is used up.": "se acaba el reactivo en exceso.",
  "Not quite. The excess reactant is the one left over. Look at which molecules are stranded at the end.": "Todavía no. El reactivo en exceso es el que sobra. Observa qué moléculas se quedan sin reaccionar al final.",
  "For 2 H₂ + O₂ → 2 H₂O, you start with 4 mol H₂ and 4 mol O₂. The limiting reactant is": "Para 2 H₂ + O₂ → 2 H₂O, empiezas con 4 mol de H₂ y 4 mol de O₂. El reactivo limitante es",
  "H₂.": "H₂.",
  "Yes. 4 mol O₂ would need 8 mol H₂, and there are only 4 mol, so H₂ runs out first and 2 mol O₂ is left.": "Sí. 4 mol de O₂ necesitarían 8 mol de H₂, y solo hay 4 mol, así que el H₂ se acaba primero y sobran 2 mol de O₂.",
  "O₂.": "O₂.",
  "Not quite. Each O₂ needs 2 H₂. Set 4 mol of each in the box and see which molecules are left.": "Todavía no. Cada O₂ necesita 2 H₂. Pon 4 mol de cada uno en la caja y observa qué moléculas sobran.",
  "neither, because the amounts are equal.": "ninguno, porque las cantidades son iguales.",
  "Not quite. Equal moles are not the equation's 2 to 1 ratio. Set 4 mol of each in the box and watch.": "Todavía no. Moles iguales no son la relación 2 a 1 de la ecuación. Pon 4 mol de cada uno en la caja y observa.",
  "impossible to tell without the masses.": "imposible de saber sin las masas.",
  "Not quite. Moles are enough: compare them with the coefficients. Try 4 mol of each in the box.": "Todavía no. Los moles son suficientes: compáralos con los coeficientes. Prueba 4 mol de cada uno en la caja.",
  "For N₂ + 3 H₂ → 2 NH₃, with 2 mol N₂ and 5 mol H₂, the limiting reactant is": "Para N₂ + 3 H₂ → 2 NH₃, con 2 mol de N₂ y 5 mol de H₂, el reactivo limitante es",
  "N₂, because there is less of it.": "N₂, porque hay menos.",
  "Not quite. Having less is not the test. 2 mol N₂ needs 6 mol H₂. Pick the ammonia reaction with 2 and 5 and watch.": "Todavía no. Tener menos no es la prueba. 2 mol de N₂ necesitan 6 mol de H₂. Elige la reacción del amoniaco con 2 y 5 y observa.",
  "H₂, even though there is more of it.": "H₂, aunque hay más.",
  "Yes. 2 mol N₂ would need 6 mol H₂, and there are only 5 mol, so H₂ runs out first.": "Sí. 2 mol de N₂ necesitarían 6 mol de H₂, y solo hay 5 mol, así que el H₂ se acaba primero.",
  "neither: both are used up.": "ninguno: ambos se acaban.",
  "Not quite. Pick the ammonia reaction with 2 mol N₂ and 5 mol H₂ and look for stranded molecules.": "Todavía no. Elige la reacción del amoniaco con 2 mol de N₂ y 5 mol de H₂ y busca moléculas que se quedan sin reaccionar.",
  "NH₃.": "NH₃.",
  "Not quite. NH₃ is the product. The limiting reactant is one of the starting substances.": "Todavía no. El NH₃ es el producto. El reactivo limitante es una de las sustancias iniciales.",
  "Start from 6 mol H₂ and 5 mol O₂. Adding 3 more mol of O₂ would make": "Empieza con 6 mol de H₂ y 5 mol de O₂. Agregar 3 mol más de O₂ formaría",
  "more H₂O.": "más H₂O.",
  "Not quite. H₂ already runs out first. Raise O₂ to 8 mol and compare the H₂O made.": "Todavía no. El H₂ ya se acaba primero. Sube el O₂ a 8 mol y compara el H₂O que se forma.",
  "the same amount of H₂O, with more O₂ left over.": "la misma cantidad de H₂O, con más O₂ sobrante.",
  "Yes. H₂ is still limiting, so the same 6 mol H₂O forms and the extra O₂ is stranded too.": "Sí. El H₂ sigue siendo el reactivo limitante, así que se forman los mismos 6 mol de H₂O y el O₂ adicional también se queda sin reaccionar.",
  "less H₂O.": "menos H₂O.",
  "Not quite. Adding a reactant never makes less product. Raise O₂ to 8 mol and compare.": "Todavía no. Agregar un reactivo nunca forma menos producto. Sube el O₂ a 8 mol y compara.",
  "more H₂ left over.": "más H₂ sobrante.",
  "Not quite. All the H₂ still reacts. Raise O₂ to 8 mol and see which molecules are left.": "Todavía no. Todo el H₂ sigue reaccionando. Sube el O₂ a 8 mol y observa qué moléculas sobran.",
  // Reflection, printing and footer
  "7. Make sense of it": "7. Dale sentido",
  "What decides how much product forms?": "¿Qué decide cuánto producto se forma?",
  "Try a box where you have more of the reactant that runs out first, and one with the exact ratio of the equation.": "Prueba una caja en la que tengas más del reactivo que se acaba primero y otra con la relación exacta de la ecuación.",
  "Explain using what you saw in the box.": "Explica usando lo que viste en la caja.",
  "Why did the reaction stop while some molecules were still there? Is the limiting reactant always the one you have less of? What would adding more of the excess reactant do?": "¿Por qué se detuvo la reacción si todavía había algunas moléculas? ¿El reactivo limitante siempre es del que tienes menos? ¿Qué pasaría si agregaras más del reactivo en exceso?",
  "I noticed... The leftover molecules... This means...": "Noté que... Las moléculas que sobran... Esto significa que...",
  "Your response stays in this tab. Print to keep a copy.": "Tu respuesta se queda en esta pestaña. Imprímela para guardar una copia.",
  "{equation}, starting with {a} {A} and {b} {B}.": "{equation}, empezando con {a} de {A} y {b} de {B}.",
  "{done} of {sets} reactions done.": "Reacciones completadas: {done} de {sets}.",
  "Predict. React. Explain. Nothing you enter leaves this tab.": "Predice. Reacciona. Explica. Nada de lo que escribes sale de esta pestaña.",
  "← Back to the lesson": "← Volver a la lección",
  // Lab check: the shared labels, word for word as in the other lab checks ("Start over" is above, with the same words)
  "Lab check": "Comprobación del laboratorio",
  "Question {current} of {total}": "Pregunta {current} de {total}",
  "Set up the lab": "Preparar el laboratorio",
  "The lab is set up. Follow the question and use the lab controls.": "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.",
  "Check": "Comprobar",
  "Show me": "Muéstrame",
  "Previous": "Anterior",
  "Next": "Siguiente",
  "Lab check started over. All answers are cleared.": "La comprobación del laboratorio empezó de nuevo. Se borraron todas las respuestas.",
  "Correct answer": "Respuesta correcta",
  "Correct. {explanation}": "Correcto. {explanation}",
  "{feedback} Try again.": "{feedback} Inténtalo de nuevo.",
  "Answer shown. {explanation}": "Respuesta mostrada. {explanation}",
  "{score} of {total} right on the first try.": "{score} de {total} correctas al primer intento.",
  "Completion code": "Código de finalización",
  "Paste this code into your Google Classroom assignment.": "Pega este código en tu tarea de Google Classroom.",
  // Lab check, question 1
  "The limiting reactant": "El reactivo limitante",
  "Predict in Before you react which reactant runs out first, then press React all. Which reactant gets the limiting tag in the table?":
    "En Antes de reaccionar, predice qué reactivo se acaba primero y luego presiona Reaccionar todo. ¿Qué reactivo tiene la etiqueta limitante en la tabla?",
  "Both {A} and {B}": "Ambos, {A} y {B}",
  "O₂ has fewer moles, but that is not the test. The equation uses 2 CO for each O₂. Compare moles with the coefficients, then read the limiting tag in the table.":
    "El O₂ tiene menos moles, pero esa no es la prueba. La ecuación usa 2 CO por cada O₂. Compara los moles con los coeficientes y luego lee la etiqueta limitante en la tabla.",
  "CO₂ is the product. The limiting reactant is one of the starting substances. Read which heading has the limiting tag.":
    "El CO₂ es el producto. El reactivo limitante es una de las sustancias iniciales. Lee qué encabezado tiene la etiqueta limitante.",
  "Both run out together only when the moles match the equation's ratio. Check which reactant has moles left over in the After row.":
    "Ambos se acaban al mismo tiempo solo cuando los moles coinciden con la relación de la ecuación. Revisa qué reactivo tiene moles sobrantes en la fila Después.",
  "To use all {a} {L} you need {need} {E}, and there are {have}. {L} runs out first, so {L} is the limiting reactant and {left} {E} is left over. Having fewer moles is not the test; the coefficients are.":
    "Para usar por completo {a} de {L}, necesitas {need} de {E}, y hay {have}. {L} se acaba primero, así que {L} es el reactivo limitante y el sobrante de {E} es {left}. Tener menos moles no es la prueba; lo que cuenta son los coeficientes.",
  // Lab check, question 2
  "Adding more of the excess reactant": "Agregar más del reactivo en exceso",
  "You raise O₂ from 5 mol to 8 mol with 6 mol H₂. Predict in Before you react, then press React all. How many mol of H₂O are made?":
    "Subes el O₂ de 5 mol a 8 mol con 6 mol de H₂. Predice en Antes de reaccionar y luego presiona Reaccionar todo. ¿Cuántos moles de H₂O se forman?",
  "That uses all the O₂. O₂ is in excess, so it does not set the product. Find the reactant that runs out first and use its moles.":
    "Eso usa todo el O₂. El O₂ está en exceso, así que no determina el producto. Busca el reactivo que se acaba primero y usa sus moles.",
  "The product is not equal to the moles of one reactant. Use the mole ratio from the equation, 2 H₂O for every 2 H₂, and the limiting reactant.":
    "El producto no es igual a los moles de un reactivo. Usa la relación molar de la ecuación, 2 H₂O por cada 2 H₂, y el reactivo limitante.",
  "Products are not made by adding reactant moles. Read the moles of H₂O made in the status line after the reaction stops.":
    "Los productos no se obtienen sumando los moles de los reactivos. Lee los moles de H₂O que se forman en la línea de estado cuando la reacción se detenga.",
  "H₂ is the limiting reactant: 6 mol H₂ makes {right} H₂O and uses only {used} O₂. The extra O₂ is stranded ({left} left over), so adding more of the excess reactant does not make more product.":
    "El H₂ es el reactivo limitante: 6 mol de H₂ forman {right} de H₂O y usan solo {used} de O₂. El O₂ adicional se queda sin reaccionar (sobrante: {left}), así que agregar más del reactivo en exceso no forma más producto.",
  // Lab check, question 3
  "Excess left over": "Exceso sobrante",
  "Predict in Before you react, then press React all. In the After row, how much N₂ is left over?":
    "Predice en Antes de reaccionar y luego presiona Reaccionar todo. En la fila Después, ¿cuánto N₂ sobra?",
  "Left over: {right} N₂": "Sobrante: {right} de N₂",
  "Left over: {none} N₂": "Sobrante: {none} de N₂",
  "Left over: {used} N₂": "Sobrante: {used} de N₂",
  "Left over: {subtract} N₂": "Sobrante: {subtract} de N₂",
  "Zero is the After amount of the limiting reactant. Look at the N₂ column in the After row.":
    "Cero es la cantidad en Después del reactivo limitante. Observa la columna de N₂ en la fila Después.",
  "That is how much N₂ reacted (the Change row). Leftover is start minus used. Read the After row.":
    "Esa es la cantidad de N₂ que reaccionó (la fila Cambio). Lo sobrante es lo inicial menos lo que se usó. Lee la fila Después.",
  "The reactants are not used 1 to 1, so you cannot subtract the starting amounts. The equation uses 3 H₂ for each N₂. Find how much N₂ the 9 mol H₂ uses first.":
    "Los reactivos no se usan 1 a 1, así que no puedes restar las cantidades iniciales. La ecuación usa 3 H₂ por cada N₂. Primero averigua cuánto N₂ usan los 9 mol de H₂.",
  "H₂ is the limiting reactant. 9 mol H₂ uses {used} N₂ (3 mol H₂ for each N₂), so 4 mol - {used} = {right} N₂ is left over. {made} NH₃ is made.":
    "El H₂ es el reactivo limitante. 9 mol de H₂ usan {used} de N₂ (3 mol de H₂ por cada N₂), así que sobran 4 mol - {used} = {right} de N₂. Se forman {made} de NH₃.",
  // Lab check, question 4
  "Exactly the right ratio": "La relación exacta",
  "Predict in Before you react whether one reactant runs out first, then press React all. What does the lab show is left over?":
    "En Antes de reaccionar, predice si un reactivo se acaba primero y luego presiona Reaccionar todo. ¿Qué sobra según el laboratorio?",
  "No reactant is left over": "No sobra ningún reactivo",
  "Left over: {h2} H₂": "Sobrante: {h2} de H₂",
  "Left over: {n2} N₂": "Sobrante: {n2} de N₂",
  "Left over: {product} NH₃": "Sobrante: {product} de NH₃",
  "That treats the reaction as 1 to 1. The equation uses 3 H₂ for each N₂, so 2 mol N₂ uses 6 mol H₂. Read the After row.":
    "Eso trata la reacción como 1 a 1. La ecuación usa 3 H₂ por cada N₂, así que 2 mol de N₂ usan 6 mol de H₂. Lee la fila Después.",
  "N₂ has fewer moles, but 2 mol N₂ needs 6 mol H₂ and there are 6 mol. Compare the moles with the coefficients, then read the After row.":
    "El N₂ tiene menos moles, pero 2 mol de N₂ necesitan 6 mol de H₂ y hay 6 mol. Compara los moles con los coeficientes y luego lee la fila Después.",
  "NH₃ is the product, not a leftover. Leftover means unreacted starting substance. Read the Stopped line.":
    "El NH₃ es el producto, no un sobrante. Sobrante significa sustancia inicial que no reaccionó. Lee la línea Reacción detenida.",
  "2 mol N₂ needs 3 × 2 = 6 mol H₂, exactly what is there. Both run out together, both get the limiting tag, and the After row shows 0 and 0. The only thing left in the box is the product, {made} NH₃.":
    "2 mol de N₂ necesitan 3 × 2 = 6 mol de H₂, exactamente lo que hay. Ambos se acaban al mismo tiempo, los dos tienen la etiqueta limitante y la fila Después muestra 0 y 0. Lo único que queda en la caja es el producto, {made} de NH₃.",
  // Lab check, question 5
  "The mole ratio in the equation": "La relación molar en la ecuación",
  "Predict in Before you react how much HCl forms, then press React all. How many mol of HCl are made?":
    "En Antes de reaccionar, predice cuánto HCl se forma y luego presiona Reaccionar todo. ¿Cuántos moles de HCl se forman?",
  "That treats the reaction as 1 mol of product for 1 mol of reactant. The equation makes 2 HCl for each H₂. Check the coefficient on HCl.":
    "Eso trata la reacción como 1 mol de producto por 1 mol de reactivo. La ecuación forma 2 HCl por cada H₂. Revisa el coeficiente del HCl.",
  "That uses the excess reactant, Cl₂. The limiting reactant sets the product. Find which reactant runs out first.":
    "Eso usa el reactivo en exceso, el Cl₂. El reactivo limitante determina el producto. Averigua qué reactivo se acaba primero.",
  "Products are not found by adding reactant moles. Use the limiting reactant and the mole ratio, then read the status line.":
    "Los productos no se calculan sumando los moles de los reactivos. Usa el reactivo limitante y la relación molar y luego lee la línea de estado.",
  "H₂ is the limiting reactant, 3 mol. The equation makes 2 mol HCl for each 1 mol H₂, so 3 × 2 = {right} HCl. The {left} Cl₂ left over does not make more.":
    "El H₂ es el reactivo limitante, con 3 mol. La ecuación forma 2 mol de HCl por cada 1 mol de H₂, así que 3 × 2 = {right} de HCl. Los {left} de Cl₂ sobrantes no forman más."
}};
  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (model.js plan() and
  // after()) in the page's own text (M.mol, M.name), so no answer is written here. setup is what Set up the lab puts
  // in the lab (the zsa-lrc:request-lab event in lab.js): the reaction and the starting moles of its two reactants.
  // The question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, LLC).
  var check = {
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
      {id: "limiting", title: "The limiting reactant", setup: {rxn: "co2", a: 5, b: 3},
        question: "Predict in Before you react which reactant runs out first, then press React all. Which reactant gets the limiting tag in the table?",
        choices: [["right", "{right}", null], ["fewer", "{fewer}", "fewer"], ["product", "{product}", "product"], ["both", "Both {A} and {B}", "both"]],
        feedback: {
          fewer: "O₂ has fewer moles, but that is not the test. The equation uses 2 CO for each O₂. Compare moles with the coefficients, then read the limiting tag in the table.",
          product: "CO₂ is the product. The limiting reactant is one of the starting substances. Read which heading has the limiting tag.",
          both: "Both run out together only when the moles match the equation's ratio. Check which reactant has moles left over in the After row."
        },
        explanation: "To use all {a} {L} you need {need} {E}, and there are {have}. {L} runs out first, so {L} is the limiting reactant and {left} {E} is left over. Having fewer moles is not the test; the coefficients are."},
      {id: "excess", title: "Adding more of the excess reactant", setup: {rxn: "water", a: 6, b: 8},
        question: "You raise O₂ from 5 mol to 8 mol with 6 mol H₂. Predict in Before you react, then press React all. How many mol of H₂O are made?",
        choices: [["right", "{right}", null], ["excess", "{excess}", "excess"], ["o2", "{o2}", "o2"], ["sum", "{sum}", "sum"]],
        feedback: {
          excess: "That uses all the O₂. O₂ is in excess, so it does not set the product. Find the reactant that runs out first and use its moles.",
          o2: "The product is not equal to the moles of one reactant. Use the mole ratio from the equation, 2 H₂O for every 2 H₂, and the limiting reactant.",
          sum: "Products are not made by adding reactant moles. Read the moles of H₂O made in the status line after the reaction stops."
        },
        explanation: "H₂ is the limiting reactant: 6 mol H₂ makes {right} H₂O and uses only {used} O₂. The extra O₂ is stranded ({left} left over), so adding more of the excess reactant does not make more product."},
      {id: "left", title: "Excess left over", setup: {rxn: "ammonia", a: 4, b: 9},
        question: "Predict in Before you react, then press React all. In the After row, how much N₂ is left over?",
        choices: [["right", "Left over: {right} N₂", null], ["none", "Left over: {none} N₂", "none"], ["used", "Left over: {used} N₂", "used"], ["subtract", "Left over: {subtract} N₂", "subtract"]],
        feedback: {
          none: "Zero is the After amount of the limiting reactant. Look at the N₂ column in the After row.",
          used: "That is how much N₂ reacted (the Change row). Leftover is start minus used. Read the After row.",
          subtract: "The reactants are not used 1 to 1, so you cannot subtract the starting amounts. The equation uses 3 H₂ for each N₂. Find how much N₂ the 9 mol H₂ uses first."
        },
        explanation: "H₂ is the limiting reactant. 9 mol H₂ uses {used} N₂ (3 mol H₂ for each N₂), so 4 mol - {used} = {right} N₂ is left over. {made} NH₃ is made."},
      {id: "exact", title: "Exactly the right ratio", setup: {rxn: "ammonia", a: 2, b: 6},
        question: "Predict in Before you react whether one reactant runs out first, then press React all. What does the lab show is left over?",
        choices: [["right", "No reactant is left over", null], ["h2", "Left over: {h2} H₂", "h2"], ["n2", "Left over: {n2} N₂", "n2"], ["product", "Left over: {product} NH₃", "product"]],
        feedback: {
          h2: "That treats the reaction as 1 to 1. The equation uses 3 H₂ for each N₂, so 2 mol N₂ uses 6 mol H₂. Read the After row.",
          n2: "N₂ has fewer moles, but 2 mol N₂ needs 6 mol H₂ and there are 6 mol. Compare the moles with the coefficients, then read the After row.",
          product: "NH₃ is the product, not a leftover. Leftover means unreacted starting substance. Read the Stopped line."
        },
        explanation: "2 mol N₂ needs 3 × 2 = 6 mol H₂, exactly what is there. Both run out together, both get the limiting tag, and the After row shows 0 and 0. The only thing left in the box is the product, {made} NH₃."},
      {id: "ratio", title: "The mole ratio in the equation", setup: {rxn: "hcl", a: 3, b: 5},
        question: "Predict in Before you react how much HCl forms, then press React all. How many mol of HCl are made?",
        choices: [["right", "{right}", null], ["ratio", "{ratio}", "ratio"], ["excess", "{excess}", "excess"], ["sum", "{sum}", "sum"]],
        feedback: {
          ratio: "That treats the reaction as 1 mol of product for 1 mol of reactant. The equation makes 2 HCl for each H₂. Check the coefficient on HCl.",
          excess: "That uses the excess reactant, Cl₂. The limiting reactant sets the product. Find which reactant runs out first.",
          sum: "Products are not found by adding reactant moles. Use the limiting reactant and the mole ratio, then read the status line."
        },
        explanation: "H₂ is the limiting reactant, 3 mol. The equation makes 2 mol HCl for each 1 mol H₂, so 3 × 2 = {right} HCl. The {left} Cl₂ left over does not make more."}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="limiting-reactant"]');
  if (!root) return;
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  i18n.configure(copy);
}());
