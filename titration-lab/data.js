(function () {
  "use strict";
  // Virtual Titration Simulator: every English string with its Mexican Spanish translation. English is the default
  // and the fallback. Formulas, numbers, units and decimal points stay exactly as written. Color names are feminine
  // because they always describe the solution (la solución). The Lab check's questions (check, below) are here too.
  var copy ={title:"Virtual Titration Simulator", es:{
  // Header, instructions and share
  "Virtual Titration Simulator": "Simulador virtual de titulación",
  "ZornScience home": "Inicio de ZornScience",
  "Activity tools": "Herramientas de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Close": "Cerrar",
  "Close instructions": "Cerrar instrucciones",
  "Close share options": "Cerrar opciones para compartir",
  "Choose an analyte, a titrant and an indicator. Open the stopcock, watch the pH curve grow, and find the equivalence point and the pKa from your own data.": "Elige un analito, un titulante y un indicador. Abre la llave de paso, observa cómo crece la curva de pH y encuentra el punto de equivalencia y el pKa con tus propios datos.",
  "Choose an analyte, titrant, and indicator.": "Elige un analito, un titulante y un indicador.",
  "Add titrant with the stopcock while watching the solution and pH curve.": "Agrega titulante con la llave de paso mientras observas la solución y la curva de pH.",
  "Find the equivalence point and, for a weak acid or base, use the curve to investigate pKa.": "Encuentra el punto de equivalencia y, si tienes un ácido o una base débil, usa la curva para investigar el pKa.",
  "Share this activity": "Compartir esta actividad",
  "Share a fresh activity. Your answers and experiment data are not included.": "Comparte la actividad desde cero. No se incluyen tus respuestas ni los datos de tu experimento.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "Link copied.": "Enlace copiado.",
  "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Command+C.",
  // Toolbar and setup
  "25 °C, monoprotic acids and bases. One drop is 0.05 mL.": "25 °C, ácidos y bases monopróticos. Una gota es 0.05 mL.",
  "Print lab": "Imprimir laboratorio",
  "Titration setup": "Preparación de la titulación",
  "1. Set up": "1. Preparación",
  "Your titration": "Tu titulación",
  "In the flask (analyte)": "En el matraz (analito)",
  "Analyte": "Analito",
  "Concentration": "Concentración",
  "Volume": "Volumen",
  "In the burette (titrant)": "En la bureta (titulante)",
  "Titrant": "Titulante",
  "Indicator": "Indicador",
  "Download titration data (CSV)": "Descargar datos de la titulación (CSV)",
  "Unknown (find it)": "Desconocida (encuéntrala)",
  "{name}, {formula} (strong acid)": "{name}, {formula} (ácido fuerte)",
  "{name}, {formula} (weak acid)": "{name}, {formula} (ácido débil)",
  "{name}, {formula} (strong base)": "{name}, {formula} (base fuerte)",
  "{name}, {formula} (weak base)": "{name}, {formula} (base débil)",
  "{name} (pH {low} to {high})": "{name} (pH {low} a {high})",
  "Reaction: {equation}": "Reacción: {equation}",
  "{va} mL of {ca} M {analyte} with {ct} M {titrant}, {indicator}": "{va} mL de {analyte} {ca} M con {titrant} {ct} M, {indicator}",
  "{va} mL of an unknown concentration of {analyte} with {ct} M {titrant}, {indicator}": "{va} mL de {analyte} de concentración desconocida con {titrant} {ct} M, {indicator}",
  "New titration: {setup}. The burette is full and nothing has been added.": "Nueva titulación: {setup}. La bureta está llena y no se ha agregado nada.",
  // Species, indicators, colors and stopcock settings
  "Hydrochloric acid": "Ácido clorhídrico",
  "hydrochloric acid": "ácido clorhídrico",
  "Acetic acid": "Ácido acético",
  "acetic acid": "ácido acético",
  "Formic acid": "Ácido fórmico",
  "formic acid": "ácido fórmico",
  "Hypochlorous acid": "Ácido hipocloroso",
  "hypochlorous acid": "ácido hipocloroso",
  "Sodium hydroxide": "Hidróxido de sodio",
  "sodium hydroxide": "hidróxido de sodio",
  "Ammonia": "Amoniaco",
  "ammonia": "amoniaco",
  "Methylamine": "Metilamina",
  "methylamine": "metilamina",
  "Phenolphthalein": "Fenolftaleína",
  "phenolphthalein": "fenolftaleína",
  "Bromothymol blue": "Azul de bromotimol",
  "bromothymol blue": "azul de bromotimol",
  "Methyl red": "Rojo de metilo",
  "methyl red": "rojo de metilo",
  "Methyl orange": "Naranja de metilo",
  "methyl orange": "naranja de metilo",
  "No indicator": "Sin indicador",
  "no indicator": "sin indicador",
  "colorless": "incolora",
  "pale pink": "rosa pálido",
  "pink": "rosa",
  "yellow": "amarilla",
  "green": "verde",
  "blue": "azul",
  "red": "roja",
  "orange": "naranja",
  "Closed": "Cerrada",
  "closed": "cerrada",
  "Drop by drop": "Gota a gota",
  "drop by drop": "gota a gota",
  "Slow stream": "Chorro lento",
  "slow stream": "chorro lento",
  "Fast stream": "Chorro rápido",
  "fast stream": "chorro rápido",
  "No indicator. Watch the pH meter instead.": "Sin indicador. Mejor observa el medidor de pH.",
  "{name} is {acid} below pH {low} and {base} above pH {high}.": "Con {lower}, la solución es {acid} por debajo de pH {low} y {base} por encima de pH {high}.",
  // The bench
  "2. Titrate": "2. Titula",
  "The bench": "La mesa de trabajo",
  "Burette over a flask with a pH probe": "Bureta sobre un matraz con un electrodo de pH",
  "pH meter": "pHmetro",
  "Titrant added": "Titulante agregado",
  "Burette reading": "Lectura de la bureta",
  "Solution color": "Color de la solución",
  "Stopcock": "Llave de paso",
  "Add one drop": "Agregar una gota",
  "Refill burette": "Rellenar la bureta",
  "Start over": "Empezar de nuevo",
  "Burette reading {r} mL, stopcock {flow}. The flask holds {v} mL of {color} solution. The pH meter reads {pH}.": "Lectura de la bureta: {r} mL, llave de paso {flow}. El matraz contiene {v} mL de solución {color}. El medidor de pH marca {pH}.",
  "colorless (no indicator)": "incolora (sin indicador)",
  "The burette is empty. Refill it to keep going.": "La bureta está vacía. Rellénala para continuar.",
  "Stopcock closed.": "Llave de paso cerrada.",
  "Stopcock open: {flow}.": "Llave de paso abierta: {flow}.",
  "The solution turned {color} at {v} mL.": "La solución se volvió {color} a los {v} mL.",
  "The burette is empty at {v} mL added. Refill it to keep going.": "La bureta se vació con {v} mL agregados. Rellénala para continuar.",
  "The burette is empty. Refill it first.": "La bureta está vacía. Rellénala primero.",
  "Stopcock closed at {v} mL added, pH {pH}.": "Llave de paso cerrada con {v} mL agregados, pH {pH}.",
  "Stopcock closed at {v} mL added, pH {pH}, {color}.": "Llave de paso cerrada con {v} mL agregados, pH {pH}, {color}.",
  "One drop. {v} mL added, pH {pH}.": "Una gota. {v} mL agregados, pH {pH}.",
  "One drop. {v} mL added, pH {pH}, {color}.": "Una gota. {v} mL agregados, pH {pH}, {color}.",
  "Burette refilled to 0.00 mL. {v} mL added so far.": "Bureta rellenada a 0.00 mL. Llevas {v} mL agregados.",
  "Started over with the same solutions. The burette is full and nothing has been added.": "Empezaste de nuevo con las mismas soluciones. La bureta está llena y no se ha agregado nada.",
  // The curve
  "3. Watch the curve": "3. Observa la curva",
  "pH curve": "Curva de pH",
  "Your data": "Tus datos",
  "Indicator range": "Intervalo del indicador",
  "Your endpoint": "Tu punto final",
  "Go drop by drop near the steep part to see it clearly. The shaded band is where the indicator changes color.": "Avanza gota a gota cerca de la parte empinada para verla con claridad. La franja sombreada es donde el indicador cambia de color.",
  "Volume of {formula} added (mL)": "Volumen de {formula} agregado (mL)",
  "Equivalence: {v} mL, pH {pH}": "Equivalencia: {v} mL, pH {pH}",
  "Equivalence, pH {pH}": "Equivalencia, pH {pH}",
  "Half-equivalence: pH = pKa = {pH}": "Semiequivalencia: pH = pKa = {pH}",
  "Half-equivalence: pH = pKa of {ion} = {pH}": "Semiequivalencia: pH = pKa de {ion} = {pH}",
  "Endpoint {v} mL": "Punto final {v} mL",
  "Endpoint": "Punto final",
  "pH versus volume of titrant graph, 0 to {max} mL, pH 0 to 14.": "Gráfica de pH contra volumen de titulante, de 0 a {max} mL, pH de 0 a 14.",
  "No data yet. Open the stopcock or add a drop.": "Todavía no hay datos. Abre la llave de paso o agrega una gota.",
  "Your data: {n} points from 0.00 to {v} mL, pH {first} to {last}.": "Tus datos: {n} puntos de 0.00 a {v} mL, pH de {first} a {last}.",
  "Steepest change between {from} and {to} mL, about {rate} pH units per mL.": "El cambio más empinado está entre {from} y {to} mL, unas {rate} unidades de pH por mL.",
  "Equivalence point at {v} mL, pH {pH}.": "Punto de equivalencia a los {v} mL, pH {pH}.",
  "Half-equivalence point at {v} mL, pH {pH}.": "Punto de semiequivalencia a los {v} mL, pH {pH}.",
  // Analysis
  "4. Analyze": "4. Análisis",
  "Find the key points": "Encuentra los puntos clave",
  "The endpoint": "El punto final",
  "When the indicator changes color and the color stays, record the endpoint.": "Cuando el indicador cambie de color y el color se mantenga, registra el punto final.",
  "Record endpoint": "Registrar punto final",
  "No endpoint recorded yet.": "Todavía no registras un punto final.",
  "From your curve": "Con tu curva",
  "Check my answers": "Revisar mis respuestas",
  "Show key points": "Mostrar puntos clave",
  "Hide key points": "Ocultar puntos clave",
  "Add titrant before you record an endpoint.": "Agrega titulante antes de registrar un punto final.",
  "Endpoint recorded at {v} mL (pH {pH}).": "Punto final registrado a los {v} mL (pH {pH}).",
  "Endpoint recorded at {v} mL (pH {pH}, {color}).": "Punto final registrado a los {v} mL (pH {pH}, {color}).",
  "It was recorded with {indicator}, not {current}.": "Se registró con {indicator}, no con {current}.",
  "Equivalence point volume": "Volumen en el punto de equivalencia",
  "pH at the equivalence point": "pH en el punto de equivalencia",
  "pKa of {formula}, from the half-equivalence point": "pKa de {formula}, a partir del punto de semiequivalencia",
  "Concentration of the {name}": "Concentración de {name}",
  "{label}: enter a value.": "{label}: escribe un valor.",
  "Find the middle of the steepest part of the curve, where the pH changes most for each drop.": "Busca la mitad de la parte más empinada de la curva, donde el pH cambia más con cada gota.",
  "Read the pH at the middle of the steep part. Think about what is in the flask at equivalence.": "Lee el pH a la mitad de la parte empinada. Piensa qué hay en el matraz en el punto de equivalencia.",
  "Halve the equivalence volume and read the pH there. At that point [HA] = [A⁻], so pH = pKa.": "Divide entre dos el volumen de equivalencia y lee el pH ahí. En ese punto [HA] = [A⁻], así que pH = pKa.",
  "Halve the equivalence volume and read the pH there. At that point [B] = [BH⁺], so pH = pKa of the conjugate acid, BH⁺.": "Divide entre dos el volumen de equivalencia y lee el pH ahí. En ese punto [B] = [BH⁺], así que pH = pKa del ácido conjugado, BH⁺.",
  "Moles of titrant at equivalence = {ct} M × the equivalence volume in liters. Divide by the analyte volume in liters ({liters} L).": "Moles de titulante en el punto de equivalencia = {ct} M × el volumen de equivalencia en litros. Divide entre el volumen del analito en litros ({liters} L).",
  "{label}: ✓ Correct, within the precision of the curve.": "{label}: ✓ Correcto, dentro de la precisión de la curva.",
  "{label}: Not yet. {hint}": "{label}: Todavía no. {hint}",
  "Your answers": "Tus respuestas",
  "{right} of {total} correct.": "Correctas: {right} de {total}.",
  // Key points
  "Key points": "Puntos clave",
  "Equivalence point": "Punto de equivalencia",
  "Half-equivalence point": "Punto de semiequivalencia",
  "{v} mL, pH {pH} (pKa of {ion} = {pKa})": "{v} mL, pH {pH} (pKa de {ion} = {pKa})",
  "Starting pH": "pH inicial",
  "Analyte concentration": "Concentración del analito",
  "{v} mL, at the equivalence point": "{v} mL, en el punto de equivalencia",
  "{v} mL, {diff} mL before the equivalence point": "{v} mL, {diff} mL antes del punto de equivalencia",
  "{v} mL, {diff} mL after the equivalence point": "{v} mL, {diff} mL después del punto de equivalencia",
  "Key points shown. Equivalence at {v} mL, pH {pH}.": "Se muestran los puntos clave. Equivalencia a los {v} mL, pH {pH}.",
  "Key points shown. Equivalence at {v} mL, pH {pH}. Half-equivalence at {half} mL, pH {halfPH}.": "Se muestran los puntos clave. Equivalencia a los {v} mL, pH {pH}. Semiequivalencia a los {half} mL, pH {halfPH}.",
  "Key points hidden.": "Se ocultaron los puntos clave.",
  "No indicator: the solution stays colorless, so use the pH curve to find the equivalence point.": "Sin indicador: la solución se queda incolora, así que usa la curva de pH para encontrar el punto de equivalencia.",
  "{range} is already past its color change at the start (pH {start}), so it cannot show the equivalence point at pH {eq}.": "{range} ya pasó su cambio de color desde el inicio (pH {start}), así que no puede mostrar el punto de equivalencia a pH {eq}.",
  "{range} never finishes changing color in this titration, so it cannot show the equivalence point at pH {eq}.": "{range} nunca termina de cambiar de color en esta titulación, así que no puede mostrar el punto de equivalencia a pH {eq}.",
  "{range} changes color at about {v} mL, within {diff} mL of the equivalence point, which is inside its range. A good choice.": "{range} cambia de color a unos {v} mL, a no más de {diff} mL del punto de equivalencia, que está dentro de su intervalo. Es una buena elección.",
  "{range} changes color at about {v} mL, within {diff} mL of the equivalence point. A good choice.": "{range} cambia de color a unos {v} mL, a no más de {diff} mL del punto de equivalencia. Es una buena elección.",
  "{range} changes color at about {v} mL, {diff} mL before the equivalence point. Choose an indicator whose range includes the equivalence pH, {eq}.": "{range} cambia de color a unos {v} mL, {diff} mL antes del punto de equivalencia. Elige un indicador cuyo intervalo incluya el pH de equivalencia, {eq}.",
  "{range} changes color at about {v} mL, {diff} mL after the equivalence point. Choose an indicator whose range includes the equivalence pH, {eq}.": "{range} cambia de color a unos {v} mL, {diff} mL después del punto de equivalencia. Elige un indicador cuyo intervalo incluya el pH de equivalencia, {eq}.",
  "At equivalence ({v} mL) the pH is {pH}.": "En el punto de equivalencia ({v} mL), el pH es {pH}.",
  "Both the acid and the base are weak, so the pH changes gradually and the jump at equivalence is small. No indicator gives a sharp endpoint, which is why a weak acid is not titrated with a weak base.": "Tanto el ácido como la base son débiles, así que el pH cambia poco a poco y el salto en el punto de equivalencia es pequeño. Ningún indicador da un punto final claro, por eso un ácido débil no se titula con una base débil.",
  "A strong acid and a strong base react completely to make water and a neutral salt, so the equivalence point is at pH 7. The curve is flat at first, then rises almost vertically near equivalence.": "Un ácido fuerte y una base fuerte reaccionan por completo y forman agua y una sal neutra, así que el punto de equivalencia está a pH 7. Al principio la curva es plana y luego sube casi en vertical cerca del punto de equivalencia.",
  "The titrant is weak, so its conjugate acid is in the flask at equivalence and the pH there is above 7. After equivalence the extra titrant forms a buffer, so the curve levels off sooner.": "El titulante es débil, así que su ácido conjugado está en el matraz en el punto de equivalencia y ahí el pH es mayor que 7. Después del punto de equivalencia, el titulante extra forma una solución amortiguadora, así que la curva se nivela antes.",
  "The titrant is weak, so its conjugate acid is in the flask at equivalence and the pH there is below 7. After equivalence the extra titrant forms a buffer, so the curve levels off sooner.": "El titulante es débil, así que su ácido conjugado está en el matraz en el punto de equivalencia y ahí el pH es menor que 7. Después del punto de equivalencia, el titulante extra forma una solución amortiguadora, así que la curva se nivela antes.",
  "The titrant is weak, so its conjugate base is in the flask at equivalence and the pH there is above 7. After equivalence the extra titrant forms a buffer, so the curve levels off sooner.": "El titulante es débil, así que su base conjugada está en el matraz en el punto de equivalencia y ahí el pH es mayor que 7. Después del punto de equivalencia, el titulante extra forma una solución amortiguadora, así que la curva se nivela antes.",
  "The titrant is weak, so its conjugate base is in the flask at equivalence and the pH there is below 7. After equivalence the extra titrant forms a buffer, so the curve levels off sooner.": "El titulante es débil, así que su base conjugada está en el matraz en el punto de equivalencia y ahí el pH es menor que 7. Después del punto de equivalencia, el titulante extra forma una solución amortiguadora, así que la curva se nivela antes.",
  "At the half-equivalence point ({half} mL), half of the {formula} has reacted, so the weak acid and its conjugate base are equal and pH = pKa = {pKa}.": "En el punto de semiequivalencia ({half} mL), la mitad del {formula} ya reaccionó, así que el ácido débil y su base conjugada están en cantidades iguales y pH = pKa = {pKa}.",
  "At the half-equivalence point ({half} mL), half of the {formula} has reacted, so the weak base and its conjugate acid are equal and pH = pKa of {ion} = {pKa}.": "En el punto de semiequivalencia ({half} mL), la mitad del {formula} ya reaccionó, así que la base débil y su ácido conjugado están en cantidades iguales y pH = pKa de {ion} = {pKa}.",
  "The flat region around it is a buffer.": "La región plana a su alrededor es la región de amortiguador.",
  "Only the conjugate base is left at equivalence, so the pH there is above 7.": "En el punto de equivalencia solo queda la base conjugada, así que ahí el pH es mayor que 7.",
  "Only the conjugate base is left at equivalence, so the pH there is below 7.": "En el punto de equivalencia solo queda la base conjugada, así que ahí el pH es menor que 7.",
  "Only the conjugate acid is left at equivalence, so the pH there is above 7.": "En el punto de equivalencia solo queda el ácido conjugado, así que ahí el pH es mayor que 7.",
  "Only the conjugate acid is left at equivalence, so the pH there is below 7.": "En el punto de equivalencia solo queda el ácido conjugado, así que ahí el pH es menor que 7.",
  // Reflection, printing, data and footer
  "5. Make sense of it": "5. Dale sentido",
  "What does the curve tell you?": "¿Qué te dice la curva?",
  "Try a strong acid, then a weak acid, with the same base. Then switch indicators and record the endpoint again.": "Prueba un ácido fuerte y luego un ácido débil con la misma base. Después cambia de indicador y vuelve a registrar el punto final.",
  "Explain using evidence from your curve.": "Explica usando evidencia de tu curva.",
  "Why is the curve steepest at the equivalence point? Why does the pH at the half-equivalence point equal the pKa? Which indicator worked, and why?": "¿Por qué la curva es más empinada en el punto de equivalencia? ¿Por qué el pH en el punto de semiequivalencia es igual al pKa? ¿Qué indicador funcionó y por qué?",
  "I notice... The curve shows... This means...": "Noto que... La curva muestra... Esto significa que...",
  "Your response stays in this tab. Print to keep a copy.": "Tu respuesta se queda en esta pestaña. Imprímela para guardar una copia.",
  "Titration: {setup}. Titrant added: {v} mL, pH {pH}.": "Titulación: {setup}. Titulante agregado: {v} mL, pH {pH}.",
  "Titration: {setup}. Titrant added: {v} mL, pH {pH}. Endpoint: {end} mL ({color} with {indicator}).": "Titulación: {setup}. Titulante agregado: {v} mL, pH {pH}. Punto final: {end} mL ({color} con {indicator}).",
  "Titration: {setup}. Titrant added: {v} mL, pH {pH}. Endpoint: {end} mL (pH {endPH}, no indicator).": "Titulación: {setup}. Titulante agregado: {v} mL, pH {pH}. Punto final: {end} mL (pH {endPH}, sin indicador).",
  "Titrant added (mL),pH": "Titulante agregado (mL),pH",
  "Titration data downloaded as zornscience-titration-data.csv: {n} readings of volume and pH.": "Datos de la titulación descargados como zornscience-titration-data.csv: {n} lecturas de volumen y pH.",
  "Titration data downloaded as zornscience-titration-data.csv: {one} reading of volume and pH.": "Datos de la titulación descargados como zornscience-titration-data.csv: {one} lectura de volumen y pH.",
  "Titrate. Graph. Explain. Nothing you enter leaves this tab.": "Titula. Grafica. Explica. Nada de lo que escribes sale de esta pestaña.",
  "← Back to the lesson": "← Volver a la lección",
  // Lab check: the shared labels, word for word as in the other lab checks ("Start over" is above, with the lab's own
  // Start over button, and has the same Spanish)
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
  "Volume at the endpoint": "Volumen en el punto final",
  "Open the stopcock to add NaOH, then add one drop at a time near the end. When the solution turns pink, press Record endpoint. About how much NaOH did it take? Choose the closest value.":
    "Abre la llave de paso para agregar NaOH y, cerca del final, agrega una gota a la vez. Cuando la solución se vuelva rosa, presiona Registrar punto final. ¿Aproximadamente cuánto NaOH se necesitó? Elige el valor más cercano.",
  "Equal volumes only work when the two concentrations are equal. The NaOH ({ct} M) is more concentrated than the HCl ({ca} M), so it takes less NaOH. Read Titrant added at the endpoint.":
    "Los volúmenes iguales solo funcionan cuando las dos concentraciones son iguales. El NaOH ({ct} M) está más concentrado que el HCl ({ca} M), así que se necesita menos NaOH. Lee Titulante agregado en el punto final.",
  "That is the ratio upside down. A more concentrated NaOH needs a smaller volume, not a larger one. Read Titrant added at the endpoint.":
    "La relación está invertida. Un NaOH más concentrado necesita un volumen menor, no uno mayor. Lee Titulante agregado en el punto final.",
  "That is {ca} M × {va} mL, the amount of HCl, not a volume of NaOH. Divide that amount by the NaOH concentration.":
    "Eso es {ca} M × {va} mL, la cantidad de HCl, no un volumen de NaOH. Divide esa cantidad entre la concentración del NaOH.",
  "Moles of HCl = {ca} M × {vaL} L = {mol} mol. At the equivalence point the moles of NaOH are the same, so V = {mol} mol ÷ {ct} M = {rightL} L = {right} mL. The pink endpoint comes within a drop or two of it.":
    "Moles de HCl = {ca} M × {vaL} L = {mol} mol. En el punto de equivalencia los moles de NaOH son los mismos, así que V = {mol} mol ÷ {ct} M = {rightL} L = {right} mL. El punto final rosa queda a una o dos gotas de ese volumen.",
  // Lab check, question 2
  "A weak acid's starting pH": "El pH inicial de un ácido débil",
  "The flask holds {ca} M acetic acid and nothing has been added yet. What does the pH readout show?":
    "El matraz tiene ácido acético {ca} M y todavía no se ha agregado nada. ¿Qué valor muestra la lectura de pH?",
  "That is the pH of a strong acid at {ca} M, where every molecule gives up its H⁺. Acetic acid is a weak acid, so only a few molecules do. Read the pH readout.":
    "Ese es el pH de un ácido fuerte {ca} M, en el que todas las moléculas ceden su H⁺. El ácido acético es un ácido débil, así que solo unas pocas moléculas lo hacen. Lee el valor de pH.",
  "That is 14 minus the strong acid pH, a pOH mix-up. A pH above 7 is basic, and the flask holds an acid. Read the pH readout.":
    "Eso es 14 menos el pH del ácido fuerte, una confusión con el pOH. Un pH mayor que 7 es básico, y el matraz tiene un ácido. Lee el valor de pH.",
  "pH 7 is neutral. An acid in water has a pH below 7. Read the pH readout before you add any NaOH.":
    "El pH 7 es neutro. Un ácido en agua tiene un pH menor que 7. Lee el valor de pH antes de agregar NaOH.",
  "Acetic acid is a weak acid: only a small fraction of its molecules give up H⁺, so [H⁺] is far less than {ca} M and the pH is {right}, not {strong}. Choose Hydrochloric acid in the Analyte menu to see a {ca} M strong acid start at pH {strong}.":
    "El ácido acético es un ácido débil: solo una pequeña parte de sus moléculas cede H⁺, así que [H⁺] es mucho menor que {ca} M y el pH es {right}, no {strong}. Elige Ácido clorhídrico en el menú Analito para ver que un ácido fuerte {ca} M empieza en pH {strong}.",
  // Lab check, question 3
  "pH at the equivalence point": "pH en el punto de equivalencia",
  "Ammonia, a weak base, is in the flask and HCl is in the burette. Add HCl with the stopcock until the solution turns red, then press Show key points. What pH does the Equivalence point row show?":
    "El matraz tiene amoniaco, una base débil, y la bureta tiene HCl. Agrega HCl con la llave de paso hasta que la solución se vuelva roja y luego presiona Mostrar puntos clave. ¿Qué pH muestra la fila Punto de equivalencia?",
  "pH 7 at equivalence is true only when both the acid and the base are strong. Ammonia is a weak base. Read the Equivalence point row in Key points.":
    "El pH 7 en el punto de equivalencia solo se cumple cuando el ácido y la base son fuertes. El amoniaco es una base débil. Lee la fila Punto de equivalencia en Puntos clave.",
  "The flask starts basic, but at equivalence all of the NH₃ has reacted. What is left, NH₄⁺, is a weak acid. Read the Equivalence point row in Key points.":
    "El matraz empieza básico, pero en el punto de equivalencia todo el NH₃ ya reaccionó. Lo que queda, NH₄⁺, es un ácido débil. Lee la fila Punto de equivalencia en Puntos clave.",
  "That is the Starting pH, before any HCl was added. Read the Equivalence point row.":
    "Ese es el pH inicial, antes de agregar HCl. Lee la fila Punto de equivalencia.",
  "At equivalence all of the NH₃ has become NH₄⁺, which is a weak acid, so the pH is {right}, below 7. That is why {name} works here: its color change, pH {low} to {high}, includes {right}.":
    "En el punto de equivalencia todo el NH₃ se convirtió en NH₄⁺, que es un ácido débil, así que el pH es {right}, menor que 7. Por eso aquí funciona el {name}: su cambio de color, de pH {low} a {high}, incluye {right}.",
  // Lab check, question 4
  "Choosing an indicator": "Elegir un indicador",
  "Methyl orange is chosen in the Indicator menu. Press Show key points and read the sentence about the indicator. Then choose each of the other indicators and read it again. Which indicator is a good choice for this titration?":
    "En el menú Indicador está elegido el naranja de metilo. Presiona Mostrar puntos clave y lee la oración sobre el indicador. Luego elige cada uno de los otros indicadores y vuelve a leerla. ¿Qué indicador es una buena elección para esta titulación?",
  "Methyl orange changes color at a low pH, so here it changes long before the equivalence point. Read its sentence under Key points.":
    "El naranja de metilo cambia de color a un pH bajo, así que aquí cambia mucho antes del punto de equivalencia. Lee su oración en Puntos clave.",
  "Methyl red also changes color before the equivalence point. This solution is basic at equivalence, so choose an indicator that changes color above pH 7.":
    "El rojo de metilo también cambia de color antes del punto de equivalencia. En el punto de equivalencia esta solución es básica, así que elige un indicador que cambie de color por encima de pH 7.",
  "Close, but bromothymol blue finishes changing just before the equivalence point, because the equivalence pH is above its range. Read its sentence under Key points.":
    "Casi, pero el azul de bromotimol termina de cambiar justo antes del punto de equivalencia, porque el pH de equivalencia está por encima de su intervalo. Lee su oración en Puntos clave.",
  "At equivalence only the conjugate base, C₂H₃O₂⁻, is left, so the pH is {eq}, above 7. {right} changes color across that pH, at about {v} mL, right at the equivalence point ({veq} mL).":
    "En el punto de equivalencia solo queda la base conjugada, C₂H₃O₂⁻, así que el pH es {eq}, mayor que 7. {right} cambia de color en ese pH, a unos {v} mL, justo en el punto de equivalencia ({veq} mL).",
  // Lab check, question 5
  "Finding an unknown concentration": "Encontrar una concentración desconocida",
  "The HCl concentration is unknown. Titrate to the pink endpoint as in question 1 and press Record endpoint. At the endpoint, moles of NaOH = moles of HCl. Use your Titrant added volume to find the HCl concentration. Choose the closest value.":
    "La concentración del HCl es desconocida. Titula hasta el punto final rosa como en la pregunta 1 y presiona Registrar punto final. En el punto final, moles de NaOH = moles de HCl. Usa tu volumen de Titulante agregado para encontrar la concentración del HCl. Elige el valor más cercano.",
  "You divided by the wrong volume. Find the moles of NaOH from your endpoint volume, then divide by the HCl volume, {va} mL ({vaL} L).":
    "Dividiste entre el volumen equivocado. Calcula los moles de NaOH con tu volumen en el punto final y luego divide entre el volumen del HCl, {va} mL ({vaL} L).",
  "That is {ct} M × your endpoint volume in mL, an amount of NaOH, not a concentration. Divide it by the HCl volume, {va} mL.":
    "Eso es {ct} M × tu volumen en el punto final en mL, una cantidad de NaOH, no una concentración. Divídela entre el volumen del HCl, {va} mL.",
  "That is the NaOH concentration. The two volumes at the endpoint are not equal, so the two concentrations are not equal either. Use your endpoint volume.":
    "Esa es la concentración del NaOH. Los dos volúmenes en el punto final no son iguales, así que las dos concentraciones tampoco lo son. Usa tu volumen en el punto final.",
  "At the equivalence point ({veq} mL), moles of NaOH = {ct} M × {veqL} L = {mol} mol, and that equals the moles of HCl. Concentration = {mol} mol ÷ {vaL} L = {right} M. Show key points lists the Analyte concentration to confirm it.":
    "En el punto de equivalencia ({veq} mL), moles de NaOH = {ct} M × {veqL} L = {mol} mol, y eso es igual a los moles de HCl. Concentración = {mol} mol ÷ {vaL} L = {right} M. Mostrar puntos clave muestra la Concentración del analito para confirmarlo."
}};

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (chem.js) and its number
  // format for the question's setup, so no answer is written here. setup is what Set up the lab puts in the lab (the
  // zsa-ti:request-lab event in lab.js): every input, and in question 5 the unknown concentration, fixed so every
  // student titrates the same sample. The question ids and titles are also the completion code's stat keys and labels
  // (shared/zsa-codes.js, TLC).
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
      {id: "volume", title: "Volume at the endpoint",
        setup: {analyte: "hcl", ca: 0.1, va: 20, titrant: "naoh", ct: 0.2, indicator: "phenolphthalein"},
        question: "Open the stopcock to add NaOH, then add one drop at a time near the end. When the solution turns pink, press Record endpoint. About how much NaOH did it take? Choose the closest value.",
        choices: [["right", "{right} mL", null], ["same", "{same} mL", "same"], ["flipped", "{flipped} mL", "flipped"], ["amount", "{amount} mL", "amount"]],
        feedback: {
          same: "Equal volumes only work when the two concentrations are equal. The NaOH ({ct} M) is more concentrated than the HCl ({ca} M), so it takes less NaOH. Read Titrant added at the endpoint.",
          flipped: "That is the ratio upside down. A more concentrated NaOH needs a smaller volume, not a larger one. Read Titrant added at the endpoint.",
          amount: "That is {ca} M × {va} mL, the amount of HCl, not a volume of NaOH. Divide that amount by the NaOH concentration."
        },
        explanation: "Moles of HCl = {ca} M × {vaL} L = {mol} mol. At the equivalence point the moles of NaOH are the same, so V = {mol} mol ÷ {ct} M = {rightL} L = {right} mL. The pink endpoint comes within a drop or two of it."},
      {id: "weak", title: "A weak acid's starting pH",
        setup: {analyte: "acetic", ca: 0.1, va: 25, titrant: "naoh", ct: 0.1, indicator: "phenolphthalein"},
        question: "The flask holds {ca} M acetic acid and nothing has been added yet. What does the pH readout show?",
        choices: [["right", "pH {right}", null], ["strong", "pH {strong}", "strong"], ["basic", "pH {basic}", "basic"], ["neutral", "pH {neutral}", "neutral"]],
        feedback: {
          strong: "That is the pH of a strong acid at {ca} M, where every molecule gives up its H⁺. Acetic acid is a weak acid, so only a few molecules do. Read the pH readout.",
          basic: "That is 14 minus the strong acid pH, a pOH mix-up. A pH above 7 is basic, and the flask holds an acid. Read the pH readout.",
          neutral: "pH 7 is neutral. An acid in water has a pH below 7. Read the pH readout before you add any NaOH."
        },
        explanation: "Acetic acid is a weak acid: only a small fraction of its molecules give up H⁺, so [H⁺] is far less than {ca} M and the pH is {right}, not {strong}. Choose Hydrochloric acid in the Analyte menu to see a {ca} M strong acid start at pH {strong}."},
      {id: "eqph", title: "pH at the equivalence point",
        setup: {analyte: "ammonia", ca: 0.1, va: 25, titrant: "hcl", ct: 0.1, indicator: "methylred"},
        question: "Ammonia, a weak base, is in the flask and HCl is in the burette. Add HCl with the stopcock until the solution turns red, then press Show key points. What pH does the Equivalence point row show?",
        choices: [["right", "pH {right}", null], ["neutral", "pH {neutral}", "neutral"], ["basic", "pH {basic}", "basic"], ["start", "pH {start}", "start"]],
        feedback: {
          neutral: "pH 7 at equivalence is true only when both the acid and the base are strong. Ammonia is a weak base. Read the Equivalence point row in Key points.",
          basic: "The flask starts basic, but at equivalence all of the NH₃ has reacted. What is left, NH₄⁺, is a weak acid. Read the Equivalence point row in Key points.",
          start: "That is the Starting pH, before any HCl was added. Read the Equivalence point row."
        },
        explanation: "At equivalence all of the NH₃ has become NH₄⁺, which is a weak acid, so the pH is {right}, below 7. That is why {name} works here: its color change, pH {low} to {high}, includes {right}."},
      {id: "indicator", title: "Choosing an indicator",
        setup: {analyte: "acetic", ca: 0.1, va: 25, titrant: "naoh", ct: 0.1, indicator: "methylorange"},
        question: "Methyl orange is chosen in the Indicator menu. Press Show key points and read the sentence about the indicator. Then choose each of the other indicators and read it again. Which indicator is a good choice for this titration?",
        choices: [["right", "{right}", null], ["methylorange", "{methylorange}", "methylorange"], ["methylred", "{methylred}", "methylred"], ["bromothymol", "{bromothymol}", "bromothymol"]],
        feedback: {
          methylorange: "Methyl orange changes color at a low pH, so here it changes long before the equivalence point. Read its sentence under Key points.",
          methylred: "Methyl red also changes color before the equivalence point. This solution is basic at equivalence, so choose an indicator that changes color above pH 7.",
          bromothymol: "Close, but bromothymol blue finishes changing just before the equivalence point, because the equivalence pH is above its range. Read its sentence under Key points."
        },
        explanation: "At equivalence only the conjugate base, C₂H₃O₂⁻, is left, so the pH is {eq}, above 7. {right} changes color across that pH, at about {v} mL, right at the equivalence point ({veq} mL)."},
      {id: "unknown", title: "Finding an unknown concentration",
        setup: {analyte: "hcl", ca: 0.136, unknown: true, va: 25, titrant: "naoh", ct: 0.1, indicator: "phenolphthalein"},
        question: "The HCl concentration is unknown. Titrate to the pink endpoint as in question 1 and press Record endpoint. At the endpoint, moles of NaOH = moles of HCl. Use your Titrant added volume to find the HCl concentration. Choose the closest value.",
        choices: [["right", "{right} M", null], ["flipped", "{flipped} M", "flipped"], ["amount", "{amount} M", "amount"], ["titrant", "{titrant} M", "titrant"]],
        feedback: {
          flipped: "You divided by the wrong volume. Find the moles of NaOH from your endpoint volume, then divide by the HCl volume, {va} mL ({vaL} L).",
          amount: "That is {ct} M × your endpoint volume in mL, an amount of NaOH, not a concentration. Divide it by the HCl volume, {va} mL.",
          titrant: "That is the NaOH concentration. The two volumes at the endpoint are not equal, so the two concentrations are not equal either. Use your endpoint volume."
        },
        explanation: "At the equivalence point ({veq} mL), moles of NaOH = {ct} M × {veqL} L = {mol} mol, and that equals the moles of HCl. Concentration = {mol} mol ÷ {vaL} L = {right} M. Show key points lists the Analyte concentration to confirm it."}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="titration-lab"]');
  if (!root) return;
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  i18n.configure(copy);
}());
