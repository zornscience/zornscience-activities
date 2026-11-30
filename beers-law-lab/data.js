(function () {
  "use strict";
  // Beer's Law Spectrophotometer Lab: every English string with its Mexican Spanish translation. English is the
  // default and the fallback. Formulas, numbers, units and decimal points stay exactly as written.
  var copy = {title:"Beer's Law Spectrophotometer Lab", es:{
  // Header, instructions and share
  "Beer's Law Spectrophotometer Lab": "Laboratorio de la ley de Beer con espectrofotómetro",
  "ZornScience home": "Inicio de ZornScience",
  "Activity tools": "Herramientas de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Close": "Cerrar",
  "Close instructions": "Cerrar instrucciones",
  "Close share options": "Cerrar opciones para compartir",
  "Zero the spectrophotometer, measure standards of known concentration to build a calibration curve, then measure an unknown and calculate its concentration.": "Ajusta a cero el espectrofotómetro, mide estándares de concentración conocida para construir una curva de calibración y luego mide una muestra desconocida y calcula su concentración.",
  "Zero the instrument with a blank, then measure standards with known concentrations.": "Ajusta a cero el instrumento con un blanco y luego mide estándares de concentración conocida.",
  "Use the calibration curve to find the concentration of the unknown sample.": "Usa la curva de calibración para encontrar la concentración de la muestra desconocida.",
  "Record your measurements and explain the relationship between concentration and absorbance.": "Registra tus mediciones y explica la relación entre la concentración y la absorbancia.",
  "Share this activity": "Compartir esta actividad",
  "Share a fresh activity. Your answers and experiment data are not included.": "Comparte la actividad desde cero. No se incluyen tus respuestas ni los datos de tu experimento.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "Link copied.": "Enlace copiado.",
  "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Command+C.",
  "This lab needs JavaScript. Enable it to use the spectrophotometer and draw the calibration curve.": "Este laboratorio necesita JavaScript. Actívalo para usar el espectrofotómetro y dibujar la curva de calibración.",
  "1.00 cm cuvettes. Readings have a little noise, like a real instrument.": "Celdas de 1.00 cm. Las lecturas tienen un poco de ruido, como en un instrumento real.",
  "Print lab": "Imprimir laboratorio",
  "Measure. Graph. Calculate. Nothing you enter leaves this tab.": "Mide. Grafica. Calcula. Nada de lo que escribes sale de esta pestaña.",
  "← Back to the lesson": "← Volver a la lección",
  // Set up
  "Lab setup": "Preparación del laboratorio",
  "1. Set up": "1. Preparación",
  "Your solution": "Tu solución",
  "Solution": "Solución",
  "Wavelength:": "Longitud de onda:",
  "Download data (CSV)": "Descargar datos (CSV)",
  "Cobalt(II) chloride": "Cloruro de cobalto(II)",
  "Nickel(II) chloride": "Cloruro de níquel(II)",
  "Copper(II) sulfate": "Sulfato de cobre(II)",
  "cobalt(ii) chloride": "cloruro de cobalto(II)",
  "nickel(ii) chloride": "cloruro de níquel(II)",
  "copper(ii) sulfate": "sulfato de cobre(II)",
  "{name}, {formula}": "{name}, {formula}",
  "{nm} nm ({light})": "{nm} nm (luz {light})",
  "Use λmax ({peak} nm)": "Usar λmax ({peak} nm)",
  "Clear your standards to change the wavelength. A calibration curve only works at the wavelength it was measured at.": "Borra tus estándares para cambiar la longitud de onda. Una curva de calibración solo sirve a la longitud de onda en la que se midió.",
  "Set the wavelength before you measure standards. This solution absorbs most at {peak} nm.": "Ajusta la longitud de onda antes de medir los estándares. Esta solución absorbe más a {peak} nm.",
  "e.g. {c}": "p. ej. {c}",
  "From 0 to {max} M, to the nearest 0.001 M. Up to {n} standards.": "De 0 a {max} M, redondeado a 0.001 M. Hasta {n} estándares.",
  "New solution: {name}, wavelength set to its λmax, {peak} nm. Your standards were cleared and a new unknown is ready.": "Solución nueva: {name}, con la longitud de onda en su λmax, {peak} nm. Se borraron tus estándares y hay una muestra desconocida nueva lista.",
  "The spectrophotometer is still zeroed.": "El espectrofotómetro sigue ajustado a cero.",
  "Wavelength {nm}.": "Longitud de onda: {nm}.",
  "Absorbance {a}.": "Absorbancia: {a}.",
  "Measure the unknown again at this wavelength.": "Vuelve a medir la muestra desconocida a esta longitud de onda.",
  "Already at λmax, {peak} nm.": "Ya está en λmax, {peak} nm.",
  // Light and solution colors
  "violet": "violeta",
  "blue": "azul",
  "green": "verde",
  "yellow": "amarilla",
  "orange": "naranja",
  "red": "roja",
  "deep red": "roja intensa",
  "infrared, invisible": "infrarroja, invisible",
  "pink": "rosa",
  "colorless": "incoloro",
  "pale pink": "rosa pálido",
  "deep pink": "rosa intenso",
  "pale green": "verde pálido",
  "deep green": "verde intenso",
  "pale blue": "azul pálido",
  "deep blue": "azul intenso",
  "{a} and {b}": "{a} y {b}",
  "{name} ({ion} ions) is {hue} because it absorbs {colors} light, most strongly at λmax = {peak} nm. Standards from 0 to {max} M.": "El {lower} (iones {ion}) es {hue} porque absorbe luz {colors}, con más fuerza en λmax = {peak} nm. Estándares de 0 a {max} M.",
  "{name} ({ion} ions) is {hue} because it absorbs {colors} light most strongly: λmax = {peak} nm. Standards from 0 to {max} M.": "El {lower} (iones {ion}) es {hue} porque absorbe con más fuerza la luz {colors}: λmax = {peak} nm. Estándares de 0 a {max} M.",
  // The spectrophotometer
  "2. Measure": "2. Medición",
  "The spectrophotometer": "El espectrofotómetro",
  "Spectrophotometer": "Espectrofotómetro",
  "Wavelength|knob": "Perilla|de λ",
  "Lamp": "Fuente",
  "Grating": "Rejilla",
  "Cuvette": "Celda",
  "Detector": "Detector",
  "Absorbance": "Absorbancia",
  "Transmittance": "Transmitancia",
  "Wavelength": "Longitud de onda",
  "In the cuvette": "En la celda",
  "Empty": "Vacía",
  "Blank (distilled water)": "Blanco (agua destilada)",
  "Unknown ({color})": "Muestra desconocida ({color})",
  "Standard, {c} M ({color})": "Estándar, {c} M ({color})",
  "Zero first": "Primero ajusta a cero",
  "No sample": "Sin muestra",
  "Blank": "Blanco",
  "Insert blank and zero": "Colocar el blanco y ajustar a cero",
  "Insert blank and zero again": "Colocar el blanco y ajustar a cero otra vez",
  "Standard concentration (M)": "Concentración del estándar (M)",
  "Measure standard": "Medir estándar",
  "Unknown": "Muestra desconocida",
  "Measure the unknown": "Medir la muestra desconocida",
  "Start by inserting the blank (distilled water) and zeroing the spectrophotometer.": "Empieza por colocar el blanco (agua destilada) y ajustar a cero el espectrofotómetro.",
  "Blank inserted and zeroed: absorbance 0.000, transmittance 100.0%. Now measure your standards.": "Blanco colocado y ajuste a cero listo: absorbancia 0.000, transmitancia 100.0%. Ahora mide tus estándares.",
  "Zero the spectrophotometer with the blank first.": "Primero ajusta a cero el espectrofotómetro con el blanco.",
  "Enter a standard concentration from 0 to {max} M.": "Escribe una concentración del estándar de 0 a {max} M.",
  "You have {n} standards, the most this lab keeps. Remove one first.": "Tienes {n} estándares, el máximo que guarda este laboratorio. Primero quita uno.",
  "Standard {n}: {c} M, absorbance {a}, transmittance {t}%. Added to the calibration curve.": "Estándar {n}: {c} M, absorbancia {a}, transmitancia {t}%. Se agregó a la curva de calibración.",
  "Unknown: absorbance {a}, transmittance {t}%. Use your calibration curve to find its concentration.": "Muestra desconocida: absorbancia {a}, transmitancia {t}%. Usa tu curva de calibración para encontrar su concentración.",
  "Spectrophotometer set to {nm} nm ({light} light).": "Espectrofotómetro ajustado a {nm} nm (luz {light}).",
  "Not zeroed yet.": "Todavía no se ajusta a cero.",
  "The sample holder is empty.": "El portamuestras está vacío.",
  "The cuvette holds the blank, distilled water.": "La celda contiene el blanco, agua destilada.",
  "The cuvette holds the unknown {name} sample, {color}.": "La celda contiene la muestra desconocida de {name}, {color}.",
  "The cuvette holds a {c} M standard of {name}, {color}.": "La celda contiene un estándar de {name} de {c} M, {color}.",
  "Absorbance {a}, transmittance {t}%: {t}% of the light reaches the detector.": "Absorbancia {a}, transmitancia {t}%: el {t}% de la luz llega al detector.",
  // The graph
  "3. Graph": "3. Gráfica",
  "Calibration curve": "Curva de calibración",
  "Standards": "Estándares",
  "Best-fit line": "Línea de mejor ajuste",
  "Unknown's absorbance": "Absorbancia de la muestra desconocida",
  "Concentration of {f} (M)": "Concentración de {f} (M)",
  "Absorbance at {nm} nm": "Absorbancia a {nm} nm",
  "Unknown A = {a}": "Desconocida, A = {a}",
  "Unknown's absorbance = {a}": "Absorbancia de la muestra desconocida = {a}",
  "Unknown: {c} M": "Desconocida: {c} M",
  "Measure two or more standards at different concentrations to draw the best-fit line.": "Mide dos o más estándares de concentraciones diferentes para dibujar la línea de mejor ajuste.",
  "{eq}, R² = {r2} (c in M)": "{eq}, R² = {r2} (c en M)",
  "{eq}, R² = {r2}.": "{eq}, R² = {r2}.",
  "Best-fit line hidden. Work out the slope from your data.": "Línea de mejor ajuste oculta. Calcula la pendiente con tus datos.",
  "Best-fit line shown.": "Línea de mejor ajuste visible.",
  "Best-fit line hidden.": "Línea de mejor ajuste oculta.",
  "Calibration curve, absorbance versus concentration, 0 to {x} M, absorbance 0 to {y}.": "Curva de calibración, absorbancia contra concentración, de 0 a {x} M, absorbancia de 0 a {y}.",
  "No standards yet.": "Todavía no hay estándares.",
  "{n} standard from {c0} to {c1} M, absorbance {a0} to {a1}.": "{n} estándar de {c0} a {c1} M, absorbancia de {a0} a {a1}.",
  "{n} standards from {c0} to {c1} M, absorbance {a0} to {a1}.": "{n} estándares de {c0} a {c1} M, absorbancia de {a0} a {a1}.",
  "Best-fit line {eq}, R² = {r2}.": "Línea de mejor ajuste {eq}, R² = {r2}.",
  "The unknown's absorbance, {a}, is drawn as a horizontal line.": "La absorbancia de la muestra desconocida, {a}, se dibuja como una línea horizontal.",
  "The unknown is marked at {c} M.": "La muestra desconocida está marcada en {c} M.",
  // The table and the unknown
  "4. Analyze": "4. Análisis",
  "Find the unknown": "Concentración desconocida",
  "Your data": "Tus datos",
  "Sample": "Muestra",
  "Concentration (M)": "Concentración (M)",
  "Remove": "Quitar",
  "Clear standards": "Borrar estándares",
  "No data yet. Measure a standard to start.": "Todavía no hay datos. Mide un estándar para empezar.",
  "Standard {n}": "Estándar {n}",
  "Remove standard {n}, {c} M": "Quitar el estándar {n}, {c} M",
  "Removed standard {n}, {c} M.": "Quitaste el estándar {n}, {c} M.",
  "{n} standard left.": "Queda {n} estándar.",
  "{n} standards left.": "Quedan {n} estándares.",
  "You can change the wavelength again.": "Ya puedes cambiar la longitud de onda otra vez.",
  "Standards cleared. You can change the wavelength again.": "Se borraron los estándares. Ya puedes cambiar la longitud de onda otra vez.",
  "The unknown": "La muestra desconocida",
  "Concentration of the unknown (M)": "Concentración de la muestra desconocida (M)",
  "Check my answer": "Revisar mi respuesta",
  "Show the answer": "Mostrar la respuesta",
  "New unknown": "Muestra desconocida nueva",
  "A sample of {name} with an unknown concentration is ready. Measure it, then use your calibration curve to calculate its concentration.": "Hay una muestra de {name} de concentración desconocida lista. Mídela y luego usa tu curva de calibración para calcular su concentración.",
  "The unknown's absorbance is {a} at {nm} nm. Use your calibration curve to calculate its concentration.": "La absorbancia de la muestra desconocida es {a} a {nm} nm. Usa tu curva de calibración para calcular su concentración.",
  "Unknowns found: {n}. Each new unknown has a different random concentration.": "Muestras desconocidas resueltas: {n}. Cada muestra desconocida nueva tiene una concentración aleatoria diferente.",
  "Measure it to see what your calibration curve gives.": "Mídela para ver qué resultado da tu curva de calibración.",
  "New unknown {name} sample ready. Measure it, then find its concentration.": "Hay una muestra desconocida nueva de {name} lista. Mídela y luego encuentra su concentración.",
  "Measure the unknown first, then use its absorbance.": "Primero mide la muestra desconocida y luego usa su absorbancia.",
  "Enter the unknown's concentration in M.": "Escribe la concentración de la muestra desconocida en M.",
  "✓ Correct. Your calibration gives c = (A − b) ÷ m = ({a} − {b}) ÷ {m} = {mine} M. The simulated sample was made at {c} M ({err}% difference).": "✓ Correcto. Tu calibración da c = (A − b) ÷ m = ({a} − {b}) ÷ {m} = {mine} M. La muestra simulada se preparó a {c} M (diferencia de {err}%).",
  "Your standards' absorbances differ by less than {span}, too little to calculate a concentration. Measure at a wavelength where the solution absorbs strongly, near λmax ({peak} nm), or spread your standards farther apart.": "Las absorbancias de tus estándares difieren en menos de {span}, muy poco para calcular una concentración. Mide a una longitud de onda donde la solución absorba con fuerza, cerca de λmax ({peak} nm), o separa más las concentraciones de tus estándares.",
  "Not yet. {hint}": "Todavía no. {hint}",
  "Measure at least two standards at different concentrations to make a calibration curve.": "Mide al menos dos estándares de concentraciones diferentes para hacer una curva de calibración.",
  "Remeasure your standards. A useful calibration has a positive slope and gives a nonnegative concentration for the unknown.": "Vuelve a medir tus estándares. Una calibración útil tiene una pendiente positiva y da una concentración no negativa para la muestra desconocida.",
  "That is the unknown's absorbance, not its concentration. Use the calibration line to convert it: {formula}.": "Esa es la absorbancia de la muestra desconocida, no su concentración. Usa la línea de calibración para convertirla: {formula}.",
  "It looks like you multiplied by the slope. Divide by it instead: {formula}.": "Parece que multiplicaste por la pendiente. Mejor divide entre ella: {formula}.",
  "Check the units. Give the concentration in mol/L (M), not mmol/L.": "Revisa las unidades. Da la concentración en mol/L (M), no en mmol/L.",
  "Check the sign of the intercept: subtract b from the absorbance before dividing by the slope.": "Revisa el signo de la ordenada al origen: resta b a la absorbancia antes de dividir entre la pendiente.",
  "Close. Use more digits from your best-fit line and check your rounding.": "Cerca. Usa más dígitos de tu línea de mejor ajuste y revisa tu redondeo.",
  "Find where the unknown's absorbance, {a}, meets your best-fit line, or solve A = mc + b for c: {formula}.": "Encuentra dónde la absorbancia de la muestra desconocida, {a}, cruza tu línea de mejor ajuste, o despeja c de A = mc + b: {formula}.",
  "The unknown is {c} M.": "La concentración de la muestra desconocida es {c} M.",
  "Your best-fit line gives c = (A − b) ÷ m = ({a} − {b}) ÷ {m} = {mine} M, {err}% from the actual value.": "Tu línea de mejor ajuste da c = (A − b) ÷ m = ({a} − {b}) ÷ {m} = {mine} M, a {err}% del valor real.",
  // Insight
  "undefined": "indefinido",
  "Absorbance should increase with concentration. Use a wavelength where the solution absorbs strongly and remeasure your standards.": "La absorbancia debe aumentar con la concentración. Usa una longitud de onda en la que la solución absorba mucho y vuelve a medir tus estándares.",
  "Measure standards of known concentration. Each one adds a point to the calibration curve.": "Mide estándares de concentración conocida. Cada uno agrega un punto a la curva de calibración.",
  "One standard gives one point. Measure at least one more, at a different concentration, so you can draw a line.": "Un estándar da un solo punto. Mide al menos uno más, de otra concentración, para poder dibujar una línea.",
  "Your standards all have the same concentration. Measure standards at different concentrations to draw a line.": "Todos tus estándares tienen la misma concentración. Mide estándares de concentraciones diferentes para dibujar una línea.",
  "Your standards fall on a straight line (R² = {r2}): absorbance changes linearly with concentration over your measured range.": "Tus estándares caen en una línea recta (R² = {r2}): la absorbancia cambia linealmente con la concentración dentro del intervalo que mediste.",
  "Your points scatter around the line (R² = {r2}). Remeasure or remove any standard that is far from it.": "Tus puntos se dispersan alrededor de la línea (R² = {r2}). Vuelve a medir o quita cualquier estándar que esté lejos de ella.",
  "The slope, {m} M⁻¹, equals εb, so ε = {e} L/(mol·cm) at {nm} nm with the {b} cm cuvette.": "La pendiente, {m} M⁻¹, es igual a εb, así que ε = {e} L/(mol·cm) a {nm} nm con la celda de {b} cm.",
  "The intercept is close to 0 because the blank set A = 0 for 0 M.": "La ordenada al origen es cercana a 0 porque el blanco fijó A = 0 para 0 M.",
  "At {nm} nm this solution absorbs less than at its λmax, {peak} nm, so the slope is smaller and small changes in concentration are harder to see.": "A {nm} nm esta solución absorbe menos que en su λmax, {peak} nm, así que la pendiente es menor y es más difícil ver cambios pequeños de concentración.",
  "Readings above about 1.5 let less than 3% of the light through, so stray light makes them read a little low. Standards below that are more reliable.": "Las lecturas mayores que aproximadamente 1.5 dejan pasar menos del 3% de la luz, así que la luz parásita hace que salgan un poco bajas. Los estándares por debajo de ese valor son más confiables.",
  "The unknown's absorbance, {a}, is above your highest standard, so you would be extending the line past your data. Add a standard above it.": "La absorbancia de la muestra desconocida, {a}, está arriba de tu estándar más alto, así que estarías extendiendo la línea más allá de tus datos. Agrega un estándar arriba de ella.",
  "The unknown's absorbance, {a}, is below your lowest standard, so you would be extending the line past your data. Add a standard below it.": "La absorbancia de la muestra desconocida, {a}, está debajo de tu estándar más bajo, así que estarías extendiendo la línea más allá de tus datos. Agrega un estándar debajo de ella.",
  // Reflection, printing and data
  "5. Make sense of it": "5. Dale sentido",
  "What does the curve tell you?": "¿Qué te dice la curva?",
  "Try a wavelength far from λmax and build the curve again. Then try standards above an absorbance of 1.5.": "Prueba una longitud de onda lejos de λmax y vuelve a construir la curva. Después prueba estándares con una absorbancia mayor que 1.5.",
  "Explain using evidence from your data.": "Explica con evidencia de tus datos.",
  "Why is the calibration curve a straight line? What does its slope tell you? Why is it best to measure at λmax, and to keep the unknown between your standards?": "¿Por qué la curva de calibración es una línea recta? ¿Qué te dice su pendiente? ¿Por qué conviene medir en λmax y que la muestra desconocida quede entre tus estándares?",
  "I notice... The curve shows... This means...": "Noto que... La curva muestra... Esto significa que...",
  "Your response stays in this tab. Print to keep a copy.": "Tu respuesta se queda en esta pestaña. Imprímela para guardar una copia.",
  "Beer's law lab: {name} at {nm} nm, {b} cm cuvette.": "Laboratorio de la ley de Beer: {name} a {nm} nm, celda de {b} cm.",
  "{n} standard.": "{n} estándar.",
  "{n} standards.": "{n} estándares.",
  "Best-fit line: {eq} (R² = {r2}).": "Línea de mejor ajuste: {eq} (R² = {r2}).",
  "Unknown's absorbance: {a}.": "Absorbancia de la muestra desconocida: {a}.",
  "My answer: {answer} M.": "Mi respuesta: {answer} M.",
  "Sample,Concentration (M),Absorbance,Wavelength (nm)": "Muestra,Concentración (M),Absorbancia,Longitud de onda (nm)",
  "Data downloaded as {file}: {n} standard.": "Datos descargados como {file}: {n} estándar.",
  "Data downloaded as {file}: {n} standards.": "Datos descargados como {file}: {n} estándares.",
  "Data downloaded as {file}: {n} standard and the unknown.": "Datos descargados como {file}: {n} estándar y la muestra desconocida.",
  "Data downloaded as {file}: {n} standards and the unknown.": "Datos descargados como {file}: {n} estándares y la muestra desconocida.",
  // Lab check: the shared labels, word for word as in the other lab checks
  "Lab check": "Comprobación del laboratorio",
  "Question {current} of {total}": "Pregunta {current} de {total}",
  "Set up the lab": "Preparar el laboratorio",
  "The lab is set up. Follow the question and use the lab controls.": "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.",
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
  // Lab check, question 1 (its four choices are the readouts as the display prints them, "A 0.000, %T 100.0")
  "Zero with the blank": "Ajuste a cero con el blanco",
  "Press Insert blank and zero. What do the Absorbance and Transmittance readouts show for the blank?":
    "Presiona Colocar el blanco y ajustar a cero. ¿Qué marcan las lecturas de Absorbancia y Transmitancia para el blanco?",
  "The blank is the reference, so all of the light gets through. Transmittance is {full}%, not {none}%. Read the Transmittance readout after you zero.":
    "El blanco es la referencia, así que pasa toda la luz. La transmitancia es {full}%, no {none}%. Lee la lectura de Transmitancia después de ajustar a cero.",
  "An absorbance of {one} would mean only {tenth}% of the light gets through. The blank absorbs nothing, so A is {zero}. Press Insert blank and zero and read the lab.":
    "Una absorbancia de {one} significaría que solo pasa el {tenth}% de la luz. El blanco no absorbe nada, así que A es {zero}. Presiona Colocar el blanco y ajustar a cero y lee lo que marca el laboratorio.",
  "The two values are the wrong way round. A blank has no absorbance and full transmittance. Read both readouts after you zero.":
    "Los dos valores están al revés. Un blanco no tiene absorbancia y tiene transmitancia completa. Lee las dos lecturas después de ajustar a cero.",
  "The blank (distilled water) sets the reference. All of the light that reaches the detector counts as {full}% (A = {zero}), and every later reading is compared with it.":
    "El blanco (agua destilada) fija la referencia. Toda la luz que llega al detector cuenta como {full}% (A = {zero}), y cada lectura posterior se compara con ella.",
  // Lab check, question 2
  "Absorbance of a standard": "Absorbancia de un estándar",
  "Zero with the blank. Enter {c} M and press Measure standard. What absorbance does the lab show?":
    "Ajusta a cero con el blanco. Escribe {c} M y presiona Medir estándar. ¿Qué absorbancia marca el laboratorio?",
  "That is the concentration you entered. Absorbance is a different number. Read the Absorbance readout.":
    "Esa es la concentración que escribiste. La absorbancia es otro número. Lee la lectura de Absorbancia.",
  "That is the molar absorptivity, {eps} L/(mol·cm). Absorbance is A = εbc, so multiply by the concentration and the {path} cm path.":
    "Esa es la absortividad molar, {eps} L/(mol·cm). La absorbancia es A = εbc, así que multiplica por la concentración y por la longitud de trayectoria de {path} cm.",
  "That is the transmittance (percent), not the absorbance. Read the Absorbance readout.":
    "Esa es la transmitancia (en porcentaje), no la absorbancia. Lee la lectura de Absorbancia.",
  "A = εbc = ({eps})({path})({c}) = {plain}. The lab shows {right} because a little stray light reaches the detector and makes dark samples read slightly low. The transmittance is {pct}%.":
    "A = εbc = ({eps})({path})({c}) = {plain}. El laboratorio marca {right} porque un poco de luz parásita llega al detector y hace que las muestras oscuras salgan un poco bajas. La transmitancia es {pct}%.",
  // Lab check, question 3
  "Away from the peak": "Lejos del pico",
  "The wavelength is {nm} nm, away from the peak. Zero with the blank, enter {c} M and press Measure standard. What absorbance does the lab show?":
    "La longitud de onda es {nm} nm, lejos del pico. Ajusta a cero con el blanco, escribe {c} M y presiona Medir estándar. ¿Qué absorbancia marca el laboratorio?",
  "That is the reading at the peak, {peakNm} nm. The lab is set to {nm} nm, where the solution absorbs much less. Check the Wavelength readout.":
    "Esa es la lectura en el pico, {peakNm} nm. El laboratorio está a {nm} nm, donde la solución absorbe mucho menos. Revisa la lectura de Longitud de onda.",
  "The solution still absorbs a little at {nm} nm. Read the Absorbance readout after you measure the standard.":
    "La solución todavía absorbe un poco a {nm} nm. Lee la lectura de Absorbancia después de medir el estándar.",
  "That is the transmittance (percent). Read the Absorbance readout.":
    "Esa es la transmitancia (en porcentaje). Lee la lectura de Absorbancia.",
  "At {nm} nm the molar absorptivity is far smaller than at the peak, so the same {c} M standard reads only {right} instead of {peak}. That is why you measure at λmax: the readings, and the slope, are largest there.":
    "A {nm} nm la absortividad molar es mucho menor que en el pico, así que el mismo estándar de {c} M marca solo {right} en lugar de {peak}. Por eso se mide en λmax: ahí las lecturas, y la pendiente, son las más grandes.",
  // Lab check, question 4
  "The slope of the calibration line": "La pendiente de la línea de calibración",
  "Zero with the blank. Measure standards of {c1}, {c2} and {c3} M. What slope does the best-fit equation under the graph show?":
    "Ajusta a cero con el blanco. Mide estándares de {c1}, {c2} y {c3} M. ¿Qué pendiente muestra la ecuación de la línea de mejor ajuste debajo de la gráfica?",
  "That is 1 divided by the slope. The slope is how much A rises for each 1 M, absorbance over concentration. Read the number in front of c in the equation.":
    "Eso es 1 dividido entre la pendiente. La pendiente es cuánto sube A por cada 1 M, absorbancia entre concentración. Lee el número que está antes de c en la ecuación.",
  "That is the intercept b, the number added at the end. The slope is the number multiplied by c.":
    "Esa es la ordenada al origen b, el número que se suma al final. La pendiente es el número que multiplica a c.",
  "That is the highest absorbance, the {c3} M standard. The slope is the change in A for each 1 M of concentration. Read the equation under the graph.":
    "Esa es la absorbancia más alta, la del estándar de {c3} M. La pendiente es el cambio de A por cada 1 M de concentración. Lee la ecuación debajo de la gráfica.",
  "The standards read {a1}, {a2} and {a3}, and the best-fit line is {eq}. The slope is {right} M⁻¹, which is εb for a {path} cm cuvette: A rises by {right} for each 1 M.":
    "Los estándares marcan {a1}, {a2} y {a3}, y la línea de mejor ajuste es {eq}. La pendiente es {right} M⁻¹, que es εb para una celda de {path} cm: A sube {right} por cada 1 M.",
  // Lab check, question 5 (its title, "Find the unknown", is the lab's own heading above)
  "Zero with the blank and measure standards of {c1}, {c2} and {c3} M. Then press Measure the unknown. Use c = (A − b) / m. What is the unknown's concentration?":
    "Ajusta a cero con el blanco y mide estándares de {c1}, {c2} y {c3} M. Luego presiona Medir la muestra desconocida. Usa c = (A − b) / m. ¿Cuál es la concentración de la muestra desconocida?",
  "That is the unknown's absorbance. Convert it with the line: c = (A − b) / m.":
    "Esa es la absorbancia de la muestra desconocida. Conviértela con la línea: c = (A − b) / m.",
  "You multiplied by the slope. Divide by it instead: c = (A − b) / m.":
    "Multiplicaste por la pendiente. Mejor divide entre ella: c = (A − b) / m.",
  "That is the concentration of one of your standards. The unknown's absorbance is lower than that standard's {a2}, so its concentration is lower. Use the equation.":
    "Esa es la concentración de uno de tus estándares. La absorbancia de la muestra desconocida es menor que la de ese estándar, {a2}, así que su concentración es menor. Usa la ecuación.",
  "The unknown's absorbance is {abs}. From the line, c = (A − b) / m = ({abs} − {b}) / {m} = {right} M. It falls between your standards' absorbances, so the answer comes from the data. Press Check my answer in the lab to confirm.":
    "La absorbancia de la muestra desconocida es {abs}. Con la línea, c = (A − b) / m = ({abs} − {b}) / {m} = {right} M. Queda entre las absorbancias de tus estándares, así que la respuesta sale de los datos. Presiona Revisar mi respuesta en el laboratorio para confirmarlo."
  }};

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (model.js) with the page's
  // number formats (absorbance to 3 decimals, %T to 1, the slope to 4 significant figures), so no answer is written
  // here. setup is what Set up the lab does (the zsa-bl:request-lab event in lab.js): the solution, the wavelength
  // (default its λmax), and the unknown, fixed for the Lab check. Set up the lab also turns the reading noise off.
  // standards are the concentrations the question asks the student to measure; labcheck.js works the readings from
  // them. The question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, BLC).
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
      {id: "blank", title: "Zero with the blank", setup: {solution: "cocl2", unknown: 0.15, standards: []},
        question: "Press Insert blank and zero. What do the Absorbance and Transmittance readouts show for the blank?",
        choices: [["right", "A {zero}, %T {full}", null], ["noLight", "A {zero}, %T {none}", "noLight"], ["one", "A {one}, %T {tenth}", "one"], ["swap", "A {swapA}, %T {none}", "swap"]],
        feedback: {
          noLight: "The blank is the reference, so all of the light gets through. Transmittance is {full}%, not {none}%. Read the Transmittance readout after you zero.",
          one: "An absorbance of {one} would mean only {tenth}% of the light gets through. The blank absorbs nothing, so A is {zero}. Press Insert blank and zero and read the lab.",
          swap: "The two values are the wrong way round. A blank has no absorbance and full transmittance. Read both readouts after you zero."
        },
        explanation: "The blank (distilled water) sets the reference. All of the light that reaches the detector counts as {full}% (A = {zero}), and every later reading is compared with it."},
      {id: "standard", title: "Absorbance of a standard", setup: {solution: "cocl2", unknown: 0.15, standards: [0.2]},
        question: "Zero with the blank. Enter {c} M and press Measure standard. What absorbance does the lab show?",
        choices: [["right", "{right}", null], ["conc", "{conc}", "conc"], ["eps", "{eps}", "eps"], ["pct", "{pct}", "pct"]],
        feedback: {
          conc: "That is the concentration you entered. Absorbance is a different number. Read the Absorbance readout.",
          eps: "That is the molar absorptivity, {eps} L/(mol·cm). Absorbance is A = εbc, so multiply by the concentration and the {path} cm path.",
          pct: "That is the transmittance (percent), not the absorbance. Read the Absorbance readout."
        },
        explanation: "A = εbc = ({eps})({path})({c}) = {plain}. The lab shows {right} because a little stray light reaches the detector and makes dark samples read slightly low. The transmittance is {pct}%."},
      {id: "offpeak", title: "Away from the peak", setup: {solution: "cocl2", wavelength: 600, unknown: 0.15, standards: [0.2]},
        question: "The wavelength is {nm} nm, away from the peak. Zero with the blank, enter {c} M and press Measure standard. What absorbance does the lab show?",
        choices: [["right", "{right}", null], ["peak", "{peak}", "peak"], ["zero", "{zero}", "zero"], ["pct", "{pct}", "pct"]],
        feedback: {
          peak: "That is the reading at the peak, {peakNm} nm. The lab is set to {nm} nm, where the solution absorbs much less. Check the Wavelength readout.",
          zero: "The solution still absorbs a little at {nm} nm. Read the Absorbance readout after you measure the standard.",
          pct: "That is the transmittance (percent). Read the Absorbance readout."
        },
        explanation: "At {nm} nm the molar absorptivity is far smaller than at the peak, so the same {c} M standard reads only {right} instead of {peak}. That is why you measure at λmax: the readings, and the slope, are largest there."},
      {id: "slope", title: "The slope of the calibration line", setup: {solution: "cocl2", unknown: 0.15, standards: [0.1, 0.2, 0.3]},
        question: "Zero with the blank. Measure standards of {c1}, {c2} and {c3} M. What slope does the best-fit equation under the graph show?",
        choices: [["right", "{right} M⁻¹", null], ["inverse", "{inverse} M⁻¹", "inverse"], ["intercept", "{intercept} M⁻¹", "intercept"], ["top", "{top} M⁻¹", "top"]],
        feedback: {
          inverse: "That is 1 divided by the slope. The slope is how much A rises for each 1 M, absorbance over concentration. Read the number in front of c in the equation.",
          intercept: "That is the intercept b, the number added at the end. The slope is the number multiplied by c.",
          top: "That is the highest absorbance, the {c3} M standard. The slope is the change in A for each 1 M of concentration. Read the equation under the graph."
        },
        explanation: "The standards read {a1}, {a2} and {a3}, and the best-fit line is {eq}. The slope is {right} M⁻¹, which is εb for a {path} cm cuvette: A rises by {right} for each 1 M."},
      {id: "unknown", title: "Find the unknown", setup: {solution: "cocl2", unknown: 0.15, standards: [0.1, 0.2, 0.3]},
        question: "Zero with the blank and measure standards of {c1}, {c2} and {c3} M. Then press Measure the unknown. Use c = (A − b) / m. What is the unknown's concentration?",
        choices: [["right", "{right} M", null], ["abs", "{abs} M", "abs"], ["times", "{times} M", "times"], ["standard", "{standard} M", "standard"]],
        feedback: {
          abs: "That is the unknown's absorbance. Convert it with the line: c = (A − b) / m.",
          times: "You multiplied by the slope. Divide by it instead: c = (A − b) / m.",
          standard: "That is the concentration of one of your standards. The unknown's absorbance is lower than that standard's {a2}, so its concentration is lower. Use the equation."
        },
        explanation: "The unknown's absorbance is {abs}. From the line, c = (A − b) / m = ({abs} − {b}) / {m} = {right} M. It falls between your standards' absorbances, so the answer comes from the data. Press Check my answer in the lab to confirm."}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="beers-law-lab"]');
  if (!root) return;
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  i18n.configure(copy);
}());
