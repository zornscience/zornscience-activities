(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html and lab.js exactly (a unit test checks both ways).
  // Terms follow Style Kit section 6 and the live Spanish lesson Transporte pasivo: ósmosis, movimiento neto de agua,
  // equilibrio dinámico, membrana celular, solución hipotónica, isotónica e hipertónica, soluto, se hincha, se encoge.
  // New terms (intervalo de tiempo, conteo, cruces de agua, volumen de la célula, célula modelo) are in
  // SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units stay as written (M).
  // Feedback, by the key the checks in model.js return. Each is English text that t() translates; {placeholders} are
  // filled from the run.
  const messages = Object.freeze({
    "predict-pick": "Make your prediction first.",
    "match-lower": "Your prediction matched. Water crossed both ways in every window, but more crossed in ({in}) than out ({out}), because there is less sugar outside. The net movement of water was into the cell, so it swelled to {volume} units.",
    "miss-lower": "You predicted the cell would {pred}. Water crossed both ways in every window, but more crossed in ({in}) than out ({out}), because there is less sugar outside. The net movement of water was into the cell, so it swelled to {volume} units.",
    "match-equal": "Your prediction matched. Water kept crossing both ways in every window: {in} in and {out} out in all. The concentrations are equal, so the crossings balanced. The volume went up or down a little in some windows, but it ended at {volume} units, the starting size. There was no net movement of water.",
    "miss-equal": "You predicted the cell would {pred}. Water kept crossing both ways in every window: {in} in and {out} out in all. The concentrations are equal, so the crossings balanced. The volume went up or down a little in some windows, but it ended at {volume} units, the starting size. There was no net movement of water.",
    "match-higher": "Your prediction matched. Water crossed both ways in every window, but more crossed out ({out}) than in ({in}), because there is more sugar outside. The net movement of water was out of the cell, so it shrank to {volume} units.",
    "miss-higher": "You predicted the cell would {pred}. Water crossed both ways in every window, but more crossed out ({out}) than in ({in}), because there is more sugar outside. The net movement of water was out of the cell, so it shrank to {volume} units.",
    "explain-pick": "Choose an explanation first.",
    "explain-both": "Yes. In window {a}, {ina} water molecules went in and {outa} came out. In window {b}, {inb} went in and {outb} came out. Water never stopped crossing, but the crossings balanced, so the net movement of water was 0. That is dynamic equilibrium.",
    "explain-stopped": "Look at the counts: in window {a}, {ina} water molecules went in and {outa} came out. Water never stopped crossing. The cell stayed the same size because the same number crossed each way.",
    "explain-sugar": "The membrane does not let sugar through, so no sugar crossed. Only water crossed, {ina} in and {outa} out in window {a}. The same number crossed each way, so the cell stayed the same size.",
    "explain-slowing": "The number of crossings goes up and down by chance from window to window. Osmosis did not slow down or stop: in both windows water kept crossing both ways, and the net movement of water was 0 in each.",
    "cer-blank-claim": "Fill both blanks in the claim.",
    "cer-blank-evidence": "Fill both blanks in the evidence.",
    "cer-blank-reasoning": "Fill both blanks in the reasoning.",
    "cer-crossing-stops": "Check your counts with the same sugar outside: water crossed the membrane in every window.",
    "cer-crossing-in": "With the same sugar outside, water also crossed out of the cell. Look at the Out column.",
    "cer-net-in": "A net movement into the cell would make it swell. With the same sugar outside, the cell ended at its starting size.",
    "cer-net-out": "A net movement out of the cell would make it shrink. With the same sugar outside, the cell ended at its starting size.",
    "cer-totals-zero": "Your table shows water crossing in every window. Use the totals: {tin} in and {tout} out.",
    "cer-totals-lower": "Those are the totals for less sugar outside. Use the totals for the same sugar outside: {tin} in and {tout} out.",
    "cer-volume-lower": "{vl} units is where the cell ended in less sugar outside. With the same sugar outside, it ended at {v0} units.",
    "cer-volume-higher": "{vh} units is where the cell ended in more sugar outside. With the same sugar outside, it ended at {v0} units.",
    "cer-rate-faster-in": "If water crossed in faster than out, the cell would swell. With equal concentrations, it crosses both ways at the same rate.",
    "cer-rate-one": "Your counts show water crossing both in and out in every window, not in only one direction.",
    "cer-cancel-stop": "The crossings do not stop. They balance: as many go in as come out.",
    "cer-cancel-add": "Water that comes in is matched by water that goes out, so nothing builds up inside the cell."
  });

  const es = {
    // Page, header and dialogs
    "Osmosis at Equilibrium Lab": "Laboratorio de ósmosis en equilibrio",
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
    "A model cell has 0.3 M sugar inside. Its membrane lets water through but not sugar. Put the cell in three outside solutions, count the water molecules that cross in and out, and find out what is happening when the cell stays the same size.":
      "Una célula modelo tiene 0.3 M de azúcar adentro. Su membrana deja pasar el agua, pero no el azúcar. Pon la célula en tres soluciones de afuera, cuenta las moléculas de agua que entran y salen, y descubre qué pasa cuando la célula se queda del mismo tamaño.",
    "Choose an outside solution: less sugar, the same sugar or more sugar than inside the cell.": "Elige una solución de afuera: con menos azúcar, la misma cantidad de azúcar o más azúcar que adentro de la célula.",
    "Predict whether the cell will swell, shrink or stay the same size.": "Predice si la célula se va a hinchar, a encoger o a quedar del mismo tamaño.",
    "Step through six equal time windows. Watch the counts in and out, the net movement of water and the cell volume.": "Avanza por seis intervalos de tiempo iguales. Observa los conteos de entrada y salida, el movimiento neto de agua y el volumen de la célula.",
    "Compare two windows at equal concentrations and choose the explanation that fits the counts.": "Compara dos intervalos con concentraciones iguales y elige la explicación que concuerda con los conteos.",
    "Build a claim, evidence and reasoning. Then copy your data into your worksheet.": "Arma una afirmación, evidencia y razonamiento. Luego copia tus datos en tu hoja de trabajo.",
    "Nothing is graded, saved or sent. The run number lets your teacher open the same numbers.": "Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos números.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "Real cells hold far more water molecules than this lab counts, and they cross the membrane millions of times a second. The lab counts a small sample of crossings in each time window so the numbers are easy to compare. Each run comes from a run number (a seed), so the same run number always gives the same counts.":
      "Las células reales tienen muchísimas más moléculas de agua de las que cuenta este laboratorio, y cruzan la membrana millones de veces por segundo. El laboratorio cuenta una muestra pequeña de cruces en cada intervalo de tiempo para que los números sean fáciles de comparar. Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da los mismos conteos.",
    "In each window, a random 17 to 23 water molecules cross each way. When there is less sugar outside, 2 to 4 extra molecules cross in. When there is more sugar outside, 2 to 4 extra molecules cross out. When the concentrations are equal, a window can have 1 or 2 extra molecules in one direction by chance, but over the six windows exactly as many go in as come out.":
      "En cada intervalo, entre 17 y 23 moléculas de agua, al azar, cruzan en cada sentido. Cuando hay menos azúcar afuera, entran de 2 a 4 moléculas de más. Cuando hay más azúcar afuera, salen de 2 a 4 moléculas de más. Cuando las concentraciones son iguales, un intervalo puede tener 1 o 2 moléculas de más en un sentido por azar, pero en los seis intervalos entran exactamente tantas como salen.",
    "The cell volume starts at 100 units. It goes up 1 unit for each extra molecule that comes in and down 1 unit for each extra molecule that goes out. The drawing of the whole cell is not to scale. A real animal cell can burst if it swells too much, and a plant cell wall keeps a plant cell from swelling far. This model leaves both out.":
      "El volumen de la célula empieza en 100 unidades. Sube 1 unidad por cada molécula de más que entra y baja 1 unidad por cada molécula de más que sale. El dibujo de la célula completa no está a escala. Una célula animal real puede reventar si se hincha demasiado, y la pared celular de una célula vegetal no la deja hincharse mucho. Este modelo deja fuera las dos cosas.",
    "All activities": "Todas las actividades",
    // Run bar and progress
    "Run number {n}": "Número de ensayo {n}",
    "Inside the cell: {c} M sugar. Six equal time windows for each outside solution.": "Adentro de la célula: {c} M de azúcar. Seis intervalos de tiempo iguales para cada solución de afuera.",
    "A new run clears your predictions, counts and answers. Start a new run?": "Un ensayo nuevo borra tus predicciones, conteos y respuestas. ¿Empiezas un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "New run": "Ensayo nuevo",
    "New run. The cell and the rules are the same, and the counts are new.": "Ensayo nuevo. La célula y las reglas son las mismas, y los conteos son nuevos.",
    "Predict and observe": "Predice y observa",
    "Compare two windows": "Compara dos intervalos",
    "Explain": "Explica",
    "(locked)": "(bloqueado)",
    "(done)": "(hecho)",
    "Finish step {n} first.": "Primero termina el paso {n}.",
    "Step {n} of 3": "Paso {n} de 3",
    // Solutions and predictions
    "Less sugar outside": "Menos azúcar afuera",
    "Same sugar outside": "Misma cantidad de azúcar afuera",
    "More sugar outside": "Más azúcar afuera",
    "hypotonic": "hipotónica",
    "isotonic": "isotónica",
    "hypertonic": "hipertónica",
    "Swell (get bigger)": "Hincharse (hacerse más grande)",
    "Shrink (get smaller)": "Encogerse (hacerse más pequeña)",
    "Stay the same size": "Quedarse del mismo tamaño",
    "swell": "hincharse",
    "shrink": "encogerse",
    "stay the same size": "quedarse del mismo tamaño",
    "swelled": "se hinchó",
    "shrank": "se encogió",
    "stayed the same size": "se quedó del mismo tamaño",
    // The bench
    "Model cell": "Célula modelo",
    "Choose an outside solution": "Elige una solución de afuera",
    "{c} M sugar": "{c} M de azúcar",
    "{c} M sugar, {tone}": "{c} M de azúcar, solución {tone}",
    "observed": "observada",
    "{solution} ({c} M sugar). The cell has {inside} M sugar inside.": "{solution} ({c} M de azúcar). La célula tiene {inside} M de azúcar adentro.",
    "Predict: in this solution, the cell will...": "Predice: en esta solución, la célula va a...",
    "Prediction saved. Press Next window to start counting.": "Predicción guardada. Presiona Siguiente intervalo para empezar a contar.",
    "Your prediction is locked in. Compare it with the result after window 6.": "Tu predicción ya quedó fija. Compárala con el resultado después del intervalo 6.",
    "There is no wrong prediction. You will compare it with the result after window 6.": "No hay predicciones incorrectas. Vas a compararla con el resultado después del intervalo 6.",
    "Next window": "Siguiente intervalo",
    "Show all windows": "Mostrar todos los intervalos",
    "Make your prediction first.": "Primero haz tu predicción.",
    "Window 0 of 6. Press Next window to count the water molecules that cross the membrane.": "Intervalo 0 de 6. Presiona Siguiente intervalo para contar las moléculas de agua que cruzan la membrana.",
    "Window 0 of 6. Make your prediction, then press Next window.": "Intervalo 0 de 6. Haz tu predicción y luego presiona Siguiente intervalo.",
    "Window {n} of 6: {in} water molecules crossed into the cell and {out} crossed out. Net: {net}. Cell volume: {volume} units.":
      "Intervalo {n} de 6: {in} moléculas de agua entraron a la célula y {out} salieron. Neto: {net}. Volumen de la célula: {volume} unidades.",
    "Model cell, {solution}. Window {n} of 6: {in} water molecules crossed into the cell and {out} crossed out. Net: {net}. Cell volume: {volume} units, starting size 100 units.":
      "Célula modelo, {solution}. Intervalo {n} de 6: {in} moléculas de agua entraron a la célula y {out} salieron. Neto: {net}. Volumen de la célula: {volume} unidades; tamaño inicial: 100 unidades.",
    "Model cell, {solution}, before the first window. Cell volume: 100 units.": "Célula modelo, {solution}, antes del primer intervalo. Volumen de la célula: 100 unidades.",
    "Inside the cell": "Adentro de la célula",
    "Outside": "Afuera",
    "In: {n}": "Entran: {n}",
    "Out: {n}": "Salen: {n}",
    "Whole cell": "Célula completa",
    "{v} units": "{v} unidades",
    "Net: {net}": "Neto: {net}",
    "Key": "Simbología",
    "Small blue circle: water molecule": "Círculo azul pequeño: molécula de agua",
    "Orange hexagon: dissolved sugar (cannot cross)": "Hexágono naranja: azúcar disuelta (no puede cruzar)",
    "Pink beads with channels: cell membrane": "Cuentas rosas con canales: membrana celular",
    "Solid arrow: water moving into the cell": "Flecha continua: agua que entra a la célula",
    "Dashed arrow: water moving out of the cell": "Flecha discontinua: agua que sale de la célula",
    "Dashed circle: starting size of the cell": "Círculo discontinuo: tamaño inicial de la célula",
    "Water crossings: {solution}": "Cruces de agua: {solution}",
    "Time window": "Intervalo de tiempo",
    "In (into the cell)": "Entran (a la célula)",
    "Out (of the cell)": "Salen (de la célula)",
    "Net (in − out)": "Neto (entran − salen)",
    "Cell volume (units)": "Volumen de la célula (unidades)",
    "Start": "Inicio",
    "not yet": "todavía no",
    "Total": "Total",
    "Compare with your prediction": "Compara con tu predicción",
    "Result: the cell {result}. Volume: 100 units at the start, {volume} units at the end.": "Resultado: la célula {result}. Volumen: 100 unidades al inicio, {volume} unidades al final.",
    "You have observed all three solutions.": "Ya observaste las tres soluciones.",
    "Go to step 2: Compare two windows": "Ir al paso 2: Compara dos intervalos",
    "Go to step 3: Explain": "Ir al paso 3: Explica",
    "Try the next solution: {solution}": "Prueba la siguiente solución: {solution}",
    // Step 1
    "Your results": "Tus resultados",
    "Outside solution": "Solución de afuera",
    "Your prediction": "Tu predicción",
    "Total in": "Total que entró",
    "Total out": "Total que salió",
    "Net": "Neto",
    "Final volume (units)": "Volumen final (unidades)",
    "{solution} ({c} M)": "{solution} ({c} M)",
    "This model cell has {c} M sugar inside. Its membrane lets water molecules through, but sugar is too big to cross. You will put the cell in three outside solutions and count the water molecules that cross the membrane in six equal time windows.":
      "Esta célula modelo tiene {c} M de azúcar adentro. Su membrana deja pasar las moléculas de agua, pero el azúcar es demasiado grande para cruzar. Vas a poner la célula en tres soluciones de afuera y a contar las moléculas de agua que cruzan la membrana en seis intervalos de tiempo iguales.",
    "Choose an outside solution on the bench.": "Elige una solución de afuera en la mesa de laboratorio.",
    "Predict what the cell will do.": "Predice qué va a hacer la célula.",
    "Step through the six windows and watch the counts and the cell volume.": "Avanza por los seis intervalos y observa los conteos y el volumen de la célula.",
    "Compare the result with your prediction, then try the next solution.": "Compara el resultado con tu predicción y luego prueba la siguiente solución.",
    "Solutions observed: {n} of 3": "Soluciones observadas: {n} de 3",
    "Water crossed the membrane in both directions in every window of every solution. What changed from one solution to the next was the net movement of water.":
      "El agua cruzó la membrana en los dos sentidos en cada intervalo de cada solución. Lo que cambió de una solución a otra fue el movimiento neto de agua.",
    // Step 2
    "Window {n}": "Intervalo {n}",
    "Into the cell: {n}": "Entran a la célula: {n}",
    "Out of the cell: {n}": "Salen de la célula: {n}",
    "Net (in − out): {n}": "Neto (entran − salen): {n}",
    "Cell volume: {a} units at the start, {b} units at the end": "Volumen de la célula: {a} unidades al inicio, {b} unidades al final",
    "Your prediction for the same sugar outside: the cell would {pred}. Here are two of its windows, side by side.":
      "Tu predicción con la misma cantidad de azúcar afuera: la célula iba a {pred}. Aquí tienes dos de sus intervalos, lado a lado.",
    "Dynamic equilibrium": "Equilibrio dinámico",
    "Dynamic means moving. Equilibrium means balanced. Water molecules keep crossing the membrane in both directions, but just as many go in as come out. The net movement of water is 0, so the cell stays the same size.":
      "Dinámico quiere decir que hay movimiento. Equilibrio quiere decir que está balanceado. Las moléculas de agua siguen cruzando la membrana en los dos sentidos, pero entran tantas como salen. El movimiento neto de agua es 0, así que la célula se queda del mismo tamaño.",
    "The cell did not change size in window {a} or window {b}. Which explanation fits the counts?": "La célula no cambió de tamaño en el intervalo {a} ni en el intervalo {b}. ¿Qué explicación concuerda con los conteos?",
    "Water stopped crossing the membrane, so the cell stayed the same size.": "El agua dejó de cruzar la membrana, así que la célula se quedó del mismo tamaño.",
    "Water kept crossing both ways. The same number went in as came out, so there was no net movement of water.": "El agua siguió cruzando en los dos sentidos. Entró el mismo número que salió, así que no hubo movimiento neto de agua.",
    "Fewer molecules crossed in window {b} than in window {a}, so osmosis was slowing down and about to stop.": "Cruzaron menos moléculas en el intervalo {b} que en el intervalo {a}, así que la ósmosis se estaba haciendo más lenta y estaba a punto de detenerse.",
    "Sugar crossed the membrane and balanced the water.": "El azúcar cruzó la membrana y balanceó el agua.",
    "Check my explanation": "Comprobar mi explicación",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    // Step 3
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your counts from the bench.":
      "Arma una explicación. Toca una palabra en cada banco de palabras para llenar los espacios y luego comprueba. Usa tus conteos de la mesa de laboratorio.",
    "Why does the cell stay the same size when water keeps crossing?": "¿Por qué la célula se queda del mismo tamaño si el agua sigue cruzando?",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "When the sugar concentration is the same inside and outside the cell, water {crossing}, and there is {net}.":
      "Cuando la concentración de azúcar es la misma adentro y afuera de la célula, el agua {crossing} y {net}.",
    "With the same sugar outside, {totals} over the six windows, and the cell volume ended at {volume} units.":
      "Con la misma cantidad de azúcar afuera, en los seis intervalos {totals}, y el volumen de la célula terminó en {volume} unidades.",
    "The membrane lets water through but not sugar. With the same concentration on both sides, water crosses {rate}, so the crossings {cancel}.":
      "La membrana deja pasar el agua, pero no el azúcar. Con la misma concentración en los dos lados, el agua cruza {rate}, así que los cruces {cancel}.",
    "keeps crossing the membrane both ways": "sigue cruzando la membrana en los dos sentidos",
    "stops crossing the membrane": "deja de cruzar la membrana",
    "only moves into the cell": "solo entra a la célula",
    "no net movement of water": "no hay movimiento neto de agua",
    "a net movement of water into the cell": "hay un movimiento neto de agua hacia adentro de la célula",
    "a net movement of water out of the cell": "hay un movimiento neto de agua hacia afuera de la célula",
    "{tin} water molecules crossed in and {tout} crossed out": "entraron {tin} moléculas de agua y salieron {tout}",
    "no water molecules crossed": "no cruzó ninguna molécula de agua",
    "{lin} water molecules crossed in and {lout} crossed out": "entraron {lin} moléculas de agua y salieron {lout}",
    "in and out at the same rate": "hacia adentro y hacia afuera al mismo ritmo",
    "in faster than out": "más rápido hacia adentro que hacia afuera",
    "in only one direction": "en un solo sentido",
    "cancel out": "se cancelan",
    "stop": "se detienen",
    "add up inside the cell": "se acumulan adentro de la célula",
    "Word bank: what the water does": "Banco de palabras: qué hace el agua",
    "Word bank: the net movement": "Banco de palabras: el movimiento neto",
    "Word bank: your counts": "Banco de palabras: tus conteos",
    "Word bank: the final volume": "Banco de palabras: el volumen final",
    "Word bank: how water crosses": "Banco de palabras: cómo cruza el agua",
    "Word bank: what the crossings do": "Banco de palabras: qué hacen los cruces",
    "Check": "Comprobar",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está bien fundamentada.",
    "Some sentences need work. Read the notes, change a word and check again.": "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",
    "Osmosis is the net movement of water across a membrane. Water molecules never stop crossing. When the concentrations are equal, the crossings balance, so there is no net movement of water.":
      "La ósmosis es el movimiento neto de agua a través de una membrana. Las moléculas de agua nunca dejan de cruzar. Cuando las concentraciones son iguales, los cruces se balancean, así que no hay movimiento neto de agua.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.": "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos de abajo.",
    "Next: try it with potato cores": "Después: pruébalo con cilindros de papa",
    "In the potato osmosis lab, you soak potato cores in sucrose solutions and find the concentration where there is no net movement of water.":
      "En el laboratorio de ósmosis con papa, remojas cilindros de papa en soluciones de sacarosa y encuentras la concentración en la que no hay movimiento neto de agua.",
    "Open Osmosis: Potato Cores in Sucrose Solutions": "Abrir Ósmosis: cilindros de papa en soluciones de sacarosa",
    "Try a new run": "Probar un ensayo nuevo",
    // Copy my data
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "{solution} ({c} M): my prediction": "{solution} ({c} M): mi predicción",
    "{solution} ({c} M): in, out, net, final volume": "{solution} ({c} M): entraron, salieron, neto, volumen final",
    "{in} in, {out} out, net {net}, {volume} units": "{in} entraron, {out} salieron, neto {net}, {volume} unidades",
    "Same sugar outside, window {n}": "Misma cantidad de azúcar afuera, intervalo {n}",
    "{in} in, {out} out, net {net}": "{in} entraron, {out} salieron, neto {net}",
    "Open this run": "Abrir este ensayo",
    // Feedback (data.messages)
    "Your prediction matched. Water crossed both ways in every window, but more crossed in ({in}) than out ({out}), because there is less sugar outside. The net movement of water was into the cell, so it swelled to {volume} units.":
      "Tu predicción acertó. El agua cruzó en los dos sentidos en cada intervalo, pero entraron más moléculas ({in}) de las que salieron ({out}), porque hay menos azúcar afuera. El movimiento neto de agua fue hacia adentro de la célula, así que se hinchó hasta {volume} unidades.",
    "You predicted the cell would {pred}. Water crossed both ways in every window, but more crossed in ({in}) than out ({out}), because there is less sugar outside. The net movement of water was into the cell, so it swelled to {volume} units.":
      "Predijiste que la célula iba a {pred}. El agua cruzó en los dos sentidos en cada intervalo, pero entraron más moléculas ({in}) de las que salieron ({out}), porque hay menos azúcar afuera. El movimiento neto de agua fue hacia adentro de la célula, así que se hinchó hasta {volume} unidades.",
    "Your prediction matched. Water kept crossing both ways in every window: {in} in and {out} out in all. The concentrations are equal, so the crossings balanced. The volume went up or down a little in some windows, but it ended at {volume} units, the starting size. There was no net movement of water.":
      "Tu predicción acertó. El agua siguió cruzando en los dos sentidos en cada intervalo: en total entraron {in} y salieron {out}. Las concentraciones son iguales, así que los cruces se balancearon. El volumen subió o bajó un poco en algunos intervalos, pero terminó en {volume} unidades, el tamaño inicial. No hubo movimiento neto de agua.",
    "You predicted the cell would {pred}. Water kept crossing both ways in every window: {in} in and {out} out in all. The concentrations are equal, so the crossings balanced. The volume went up or down a little in some windows, but it ended at {volume} units, the starting size. There was no net movement of water.":
      "Predijiste que la célula iba a {pred}. El agua siguió cruzando en los dos sentidos en cada intervalo: en total entraron {in} y salieron {out}. Las concentraciones son iguales, así que los cruces se balancearon. El volumen subió o bajó un poco en algunos intervalos, pero terminó en {volume} unidades, el tamaño inicial. No hubo movimiento neto de agua.",
    "Your prediction matched. Water crossed both ways in every window, but more crossed out ({out}) than in ({in}), because there is more sugar outside. The net movement of water was out of the cell, so it shrank to {volume} units.":
      "Tu predicción acertó. El agua cruzó en los dos sentidos en cada intervalo, pero salieron más moléculas ({out}) de las que entraron ({in}), porque hay más azúcar afuera. El movimiento neto de agua fue hacia afuera de la célula, así que se encogió hasta {volume} unidades.",
    "You predicted the cell would {pred}. Water crossed both ways in every window, but more crossed out ({out}) than in ({in}), because there is more sugar outside. The net movement of water was out of the cell, so it shrank to {volume} units.":
      "Predijiste que la célula iba a {pred}. El agua cruzó en los dos sentidos en cada intervalo, pero salieron más moléculas ({out}) de las que entraron ({in}), porque hay más azúcar afuera. El movimiento neto de agua fue hacia afuera de la célula, así que se encogió hasta {volume} unidades.",
    "Choose an explanation first.": "Primero elige una explicación.",
    "Yes. In window {a}, {ina} water molecules went in and {outa} came out. In window {b}, {inb} went in and {outb} came out. Water never stopped crossing, but the crossings balanced, so the net movement of water was 0. That is dynamic equilibrium.":
      "Sí. En el intervalo {a} entraron {ina} moléculas de agua y salieron {outa}. En el intervalo {b} entraron {inb} y salieron {outb}. El agua nunca dejó de cruzar, pero los cruces se balancearon, así que el movimiento neto de agua fue 0. Eso es el equilibrio dinámico.",
    "Look at the counts: in window {a}, {ina} water molecules went in and {outa} came out. Water never stopped crossing. The cell stayed the same size because the same number crossed each way.":
      "Fíjate en los conteos: en el intervalo {a} entraron {ina} moléculas de agua y salieron {outa}. El agua nunca dejó de cruzar. La célula se quedó del mismo tamaño porque cruzó el mismo número en cada sentido.",
    "The membrane does not let sugar through, so no sugar crossed. Only water crossed, {ina} in and {outa} out in window {a}. The same number crossed each way, so the cell stayed the same size.":
      "La membrana no deja pasar el azúcar, así que no cruzó nada de azúcar. Solo cruzó agua: en el intervalo {a} entraron {ina} y salieron {outa}. Cruzó el mismo número en cada sentido, así que la célula se quedó del mismo tamaño.",
    "The number of crossings goes up and down by chance from window to window. Osmosis did not slow down or stop: in both windows water kept crossing both ways, and the net movement of water was 0 in each.":
      "El número de cruces sube y baja por azar de un intervalo a otro. La ósmosis no se hizo más lenta ni se detuvo: en los dos intervalos el agua siguió cruzando en los dos sentidos, y el movimiento neto de agua fue 0 en cada uno.",
    "Fill both blanks in the claim.": "Llena los dos espacios de la afirmación.",
    "Fill both blanks in the evidence.": "Llena los dos espacios de la evidencia.",
    "Fill both blanks in the reasoning.": "Llena los dos espacios del razonamiento.",
    "Check your counts with the same sugar outside: water crossed the membrane in every window.": "Revisa tus conteos con la misma cantidad de azúcar afuera: el agua cruzó la membrana en cada intervalo.",
    "With the same sugar outside, water also crossed out of the cell. Look at the Out column.": "Con la misma cantidad de azúcar afuera, el agua también salió de la célula. Fíjate en la columna Salen.",
    "A net movement into the cell would make it swell. With the same sugar outside, the cell ended at its starting size.": "Un movimiento neto hacia adentro haría que la célula se hinchara. Con la misma cantidad de azúcar afuera, la célula terminó en su tamaño inicial.",
    "A net movement out of the cell would make it shrink. With the same sugar outside, the cell ended at its starting size.": "Un movimiento neto hacia afuera haría que la célula se encogiera. Con la misma cantidad de azúcar afuera, la célula terminó en su tamaño inicial.",
    "Your table shows water crossing in every window. Use the totals: {tin} in and {tout} out.": "Tu tabla muestra agua cruzando en cada intervalo. Usa los totales: {tin} entraron y {tout} salieron.",
    "Those are the totals for less sugar outside. Use the totals for the same sugar outside: {tin} in and {tout} out.": "Esos son los totales con menos azúcar afuera. Usa los totales con la misma cantidad de azúcar afuera: {tin} entraron y {tout} salieron.",
    "{vl} units is where the cell ended in less sugar outside. With the same sugar outside, it ended at {v0} units.": "La célula terminó en {vl} unidades con menos azúcar afuera. Con la misma cantidad de azúcar afuera, terminó en {v0} unidades.",
    "{vh} units is where the cell ended in more sugar outside. With the same sugar outside, it ended at {v0} units.": "La célula terminó en {vh} unidades con más azúcar afuera. Con la misma cantidad de azúcar afuera, terminó en {v0} unidades.",
    "If water crossed in faster than out, the cell would swell. With equal concentrations, it crosses both ways at the same rate.": "Si el agua entrara más rápido de lo que sale, la célula se hincharía. Con concentraciones iguales, cruza en los dos sentidos al mismo ritmo.",
    "Your counts show water crossing both in and out in every window, not in only one direction.": "Tus conteos muestran agua que entra y sale en cada intervalo, no en un solo sentido.",
    "The crossings do not stop. They balance: as many go in as come out.": "Los cruces no se detienen. Se balancean: entran tantas moléculas como salen.",
    "Water that comes in is matched by water that goes out, so nothing builds up inside the cell.": "El agua que entra se compensa con el agua que sale, así que no se acumula nada adentro de la célula."

  };

  const copy = Object.freeze({title: "Osmosis at Equilibrium Lab", es: Object.freeze(es)});
  const api = Object.freeze({copy, messages});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="osmosis-equilibrium-lab"]');
  if (root) root.addEventListener("oe-data", event => event.detail.receive(api));
}());
