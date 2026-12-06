(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lessons of Biology Unit 6 (Células y
  // homeostasis): homeostasis, retroalimentación negativa, estímulo, respuesta, glucosa, termorregulación. New terms
  // (receptor for sensor, azúcar en la sangre, rango normal, insulina, glucagón, páncreas, hígado, escalofríos,
  // sudoración, temperatura corporal, ciclo de retroalimentación) are in SPANISH_TERMS.md with their sources. Numbers
  // keep the decimal point.
  const es = {
    // Page, header and dialogs
    "Homeostasis Feedback Loop Lab": "Laboratorio de homeostasis y retroalimentación",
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
    "Watch two feedback loops keep a volunteer's body steady: blood sugar and body temperature. Then switch off a sensor and see what happens.":
      "Observa cómo dos ciclos de retroalimentación mantienen estable el cuerpo de un voluntario: el azúcar en la sangre y la temperatura corporal. Luego apaga un receptor y mira qué pasa.",
    "Parts 1 to 3: Run the worked example in Row 1. Then, for each row, tap a prediction and run the trial.":
      "Partes 1 a 3: Haz el ejemplo resuelto de la fila 1. Luego, en cada fila, toca una predicción y haz el ensayo.",
    "Parts 4 and 5: A sensor is switched off. Run the same kinds of trials and compare.":
      "Partes 4 y 5: Un receptor está apagado. Haz el mismo tipo de ensayos y compara.",
    "Use the Key terms bar for any word you do not know.": "Usa la barra de términos clave para cualquier palabra que no conozcas.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same volunteer.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir el mismo voluntario.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    "Lab progress": "Progreso del laboratorio",
    "Body dashboard": "Panel del cuerpo",
    "About this model": "Acerca de este modelo",
    "Real bodies change from person to person and from day to day. This lab uses simple, steady numbers.":
      "Los cuerpos reales cambian de una persona a otra y de un día a otro. Este laboratorio usa números sencillos y estables.",
    "In this lab, the normal range is 70 to 140 mg/dL for blood sugar and 36.5 to 37.5 °C for body temperature.":
      "En este laboratorio, el rango normal es de 70 a 140 mg/dL para el azúcar en la sangre y de 36.5 a 37.5 °C para la temperatura corporal.",
    "With a sensor switched off, the control center gets no signal. A broken feedback loop can cause disease. In diabetes, the blood sugar loop does not work well, so blood sugar can stay high after a meal.":
      "Con un receptor apagado, el centro de control no recibe ninguna señal. Un ciclo de retroalimentación que falla puede causar enfermedades. En la diabetes, el ciclo del azúcar en la sangre no funciona bien, así que el azúcar en la sangre puede quedarse alto después de comer.",
    "Each run comes from a run number (a seed), so the same run number always gives the same volunteer.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da el mismo voluntario.",
    // Parts
    "Blood sugar after a meal": "Azúcar en la sangre después de comer",
    "Blood sugar during exercise": "Azúcar en la sangre durante el ejercicio",
    "Body temperature": "Temperatura corporal",
    "Blood sugar sensor off": "Receptor de azúcar apagado",
    "Temperature sensor off": "Receptor de temperatura apagado",
    // Trials
    "No meal": "Sin comida",
    "Small meal": "Comida pequeña",
    "Medium meal": "Comida mediana",
    "Large meal": "Comida grande",
    "No exercise": "Sin ejercicio",
    "{n} minutes of exercise": "{n} minutos de ejercicio",
    "Room at {n} °C": "Cuarto a {n} °C",
    "{trial}, sensor on": "{trial}, receptor encendido",
    "{trial}, sensor off": "{trial}, receptor apagado",
    // Amounts and responses
    "none": "nada",
    "a little": "poca cantidad",
    "some": "cantidad media",
    "a lot": "gran cantidad",
    "no change": "sin cambio",
    "Strong shivering": "Escalofríos fuertes",
    "Light sweating": "Sudoración leve",
    "Heavy sweating": "Sudoración abundante",
    "None": "Ninguna",
    // What each part measures
    "highest blood sugar": "nivel más alto de azúcar en la sangre",
    "lowest blood sugar": "nivel más bajo de azúcar en la sangre",
    "body temperature after 1 hour": "temperatura corporal después de 1 hora",
    "blood sugar after 3 hours": "nivel de azúcar en la sangre después de 3 horas",
    // Predictions and changes
    "Higher": "Más alto",
    "Same": "Igual",
    "Lower": "Más bajo",
    "Warmer": "Más alta",
    "Cooler": "Más baja",
    "higher": "más alto",
    "the same": "igual",
    "lower": "más bajo",
    "warmer": "más alta",
    "cooler": "más baja",
    "{n} mg/dL": "{n} mg/dL",
    "{n} °C": "{n} °C",
    "Highest {peak} mg/dL, after 3 hours {after} mg/dL, insulin: {insulin}":
      "Nivel más alto {peak} mg/dL, después de 3 horas {after} mg/dL, insulina: {insulin}",
    "Lowest {low} mg/dL, glucagon: {glucagon}": "Nivel más bajo {low} mg/dL, glucagón: {glucagon}",
    "Body temperature {temp} °C, response: {response}": "Temperatura corporal {temp} °C, respuesta: {response}",
    "In the normal range.": "Dentro del rango normal.",
    "Out of the normal range.": "Fuera del rango normal.",
    // Run bar
    "Run number {n}": "Número de ensayo {n}",
    "Volunteer at rest: blood sugar {sugar} mg/dL, body temperature {temp} °C.":
      "Voluntario en reposo: azúcar en la sangre {sugar} mg/dL, temperatura corporal {temp} °C.",
    "A new run gives a new volunteer and clears your results. Start a new run?":
      "Un ensayo nuevo trae un voluntario nuevo y borra tus resultados. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. The volunteer is new, and your results are cleared.": "Ensayo nuevo. El voluntario es nuevo y se borraron tus resultados.",
    // Key terms
    "Key terms": "Términos clave",
    "Tap a word to see what it means.": "Toca una palabra para ver qué significa.",
    "homeostasis": "homeostasis",
    "Keeping conditions inside the body steady, like blood sugar and body temperature.":
      "Mantener estables las condiciones dentro del cuerpo, como el azúcar en la sangre y la temperatura corporal.",
    "negative feedback": "retroalimentación negativa",
    "A response that undoes a change and brings a condition back to normal.":
      "Una respuesta que deshace un cambio y regresa una condición a lo normal.",
    "sensor": "receptor",
    "A body part that detects a change, like a rise in blood sugar.":
      "Una parte del cuerpo que detecta un cambio, como una subida del azúcar en la sangre.",
    "insulin": "insulina",
    "A hormone from the pancreas. It lowers blood sugar.": "Una hormona del páncreas. Baja el azúcar en la sangre.",
    "glucagon": "glucagón",
    "A hormone from the pancreas. It raises blood sugar.": "Una hormona del páncreas. Sube el azúcar en la sangre.",
    "normal range": "rango normal",
    "The healthy values, such as 70 to 140 mg/dL for blood sugar.": "Los valores sanos, como de 70 a 140 mg/dL para el azúcar en la sangre.",
    "in English: {word}": "en inglés: {word}",
    "in Spanish: {word}": "en español: {word}",
    // Track
    "(done)": "(completada)",
    "(now)": "(ahora)",
    "(next)": "(después)",
    "Part {n} of 5": "Parte {n} de 5",
    // Feedback loop strip
    "Feedback loop, Row {n}": "Ciclo de retroalimentación, fila {n}",
    "(not run yet)": "(todavía sin hacer)",
    "Change": "Cambio",
    "Sensor": "Receptor",
    "Response": "Respuesta",
    "Pancreas": "Páncreas",
    "Brain": "Cerebro",
    "{where}: on": "{where}: encendido",
    "{where}: off": "{where}: apagado",
    "Not run yet": "Todavía sin hacer",
    "Insulin: {amount}": "Insulina: {amount}",
    "Glucagon: {amount}": "Glucagón: {amount}",
    "The response undoes the change: negative feedback.": "La respuesta deshace el cambio: retroalimentación negativa.",
    "No signal, so nothing undoes the change.": "No hay señal, así que nada deshace el cambio.",
    "Nothing changed, so nothing needed undoing.": "Nada cambió, así que no hubo nada que deshacer.",
    // Graph
    "Graph of blood sugar over 3 hours, with the normal range from 70 to 140 mg/dL shaded.":
      "Gráfica del azúcar en la sangre durante 3 horas, con el rango normal de 70 a 140 mg/dL sombreado.",
    "Graph of body temperature over 1 hour, with the normal range from 36.5 to 37.5 °C shaded.":
      "Gráfica de la temperatura corporal durante 1 hora, con el rango normal de 36.5 a 37.5 °C sombreado.",
    "Row {n}, {trial}: {result}.": "Fila {n}, {trial}: {result}.",
    "Row {n}, {trial}: not run yet.": "Fila {n}, {trial}: todavía sin hacer.",
    "Normal range": "Rango normal",
    "Sensor off": "Receptor apagado",
    "Time (minutes)": "Tiempo (minutos)",
    "Blood sugar (mg/dL)": "Azúcar en la sangre (mg/dL)",
    "Body temperature (°C)": "Temperatura corporal (°C)",
    // Results table
    "{part}: results": "{part}: resultados",
    "Row": "Fila",
    "Meal": "Comida",
    "Exercise": "Ejercicio",
    "Room": "Cuarto",
    "Prediction": "Predicción",
    "Worked example": "Ejemplo resuelto",
    "On": "Encendido",
    "Off": "Apagado",
    "Yes": "Sí",
    "No": "No",
    "Highest blood sugar (mg/dL)": "Nivel más alto de azúcar en la sangre (mg/dL)",
    "After 3 hours (mg/dL)": "Después de 3 horas (mg/dL)",
    "Insulin released": "Insulina liberada",
    "Lowest blood sugar (mg/dL)": "Nivel más bajo de azúcar en la sangre (mg/dL)",
    "Glucagon released": "Glucagón liberado",
    "In the normal range?": "¿Dentro del rango normal?",
    "Body temperature after 1 hour (°C)": "Temperatura corporal después de 1 hora (°C)",
    "Body response": "Respuesta del cuerpo",
    // Task card
    "A volunteer eats a meal. Sensor cells in the pancreas check blood sugar. When it rises, the pancreas releases insulin. Watch blood sugar for 3 hours.":
      "Un voluntario come. Unas células receptoras del páncreas revisan el azúcar en la sangre. Cuando sube, el páncreas libera insulina. Observa el azúcar en la sangre durante 3 horas.",
    "The volunteer exercises. Muscles use glucose from the blood. When blood sugar falls, the pancreas releases glucagon, and the liver releases stored glucose.":
      "El voluntario hace ejercicio. Los músculos usan la glucosa de la sangre. Cuando el azúcar en la sangre baja, el páncreas libera glucagón y el hígado libera glucosa almacenada.",
    "The volunteer sits in a room for 1 hour. Temperature sensors tell the brain when the body cools or warms. The brain turns on shivering or sweating.":
      "El voluntario se sienta en un cuarto durante 1 hora. Los receptores de temperatura le avisan al cerebro cuando el cuerpo se enfría o se calienta. El cerebro activa los escalofríos o la sudoración.",
    "Now the blood sugar sensor in the pancreas is switched off. The pancreas cannot tell when blood sugar changes, so it keeps the same small amount of insulin and glucagon.":
      "Ahora el receptor de azúcar del páncreas está apagado. El páncreas no puede saber cuándo cambia el azúcar en la sangre, así que mantiene la misma cantidad pequeña de insulina y glucagón.",
    "Now the temperature sensor is switched off. The brain cannot tell when the body cools or warms, so it never turns on shivering or sweating.":
      "Ahora el receptor de temperatura está apagado. El cerebro no puede saber cuándo el cuerpo se enfría o se calienta, así que nunca activa los escalofríos ni la sudoración.",
    "Only the meal changes. Everything else stays the same.": "Solo cambia la comida. Todo lo demás se mantiene igual.",
    "Only the exercise time changes. Everything else stays the same.": "Solo cambia el tiempo de ejercicio. Todo lo demás se mantiene igual.",
    "Only the room temperature changes. Everything else stays the same.": "Solo cambia la temperatura del cuarto. Todo lo demás se mantiene igual.",
    "Each row changes one thing from the row above: the sensor or the meal.": "Cada fila cambia una sola cosa respecto a la fila de arriba: el receptor o la comida.",
    "Each row changes one thing from the row above: the sensor or the room.": "Cada fila cambia una sola cosa respecto a la fila de arriba: el receptor o el cuarto.",
    "Rows": "Filas",
    "Row {n}": "Fila {n}",
    "Start with the worked example in Row 1.": "Empieza con el ejemplo resuelto de la fila 1.",
    "Run the example trial (Row 1)": "Hacer el ensayo de ejemplo (fila 1)",
    "Row 1: worked example": "Fila 1: ejemplo resuelto",
    "Worked example. Row 1 is no meal. Blood sugar stays at {b} mg/dL, the volunteer's resting level. The pancreas releases no extra insulin.":
      "Ejemplo resuelto. La fila 1 es sin comida. El azúcar en la sangre se queda en {b} mg/dL, el nivel en reposo del voluntario. El páncreas no libera insulina extra.",
    "Worked example. Row 1 is no exercise. The lowest blood sugar is {b} mg/dL, the resting level. The pancreas releases no extra glucagon.":
      "Ejemplo resuelto. La fila 1 es sin ejercicio. El nivel más bajo de azúcar en la sangre es {b} mg/dL, el nivel en reposo. El páncreas no libera glucagón extra.",
    "Worked example. Row 1 is a room at 22 °C. Body temperature after 1 hour is {temp} °C. The body does not need to shiver or sweat.":
      "Ejemplo resuelto. La fila 1 es un cuarto a 22 °C. La temperatura corporal después de 1 hora es {temp} °C. El cuerpo no necesita temblar ni sudar.",
    "Worked example. Row 1 is the large meal with the sensor on, as in Part 1. Blood sugar rises to {peak} mg/dL, then insulin brings it back to {after} mg/dL after 3 hours.":
      "Ejemplo resuelto. La fila 1 es la comida grande con el receptor encendido, como en la parte 1. El azúcar en la sangre sube a {peak} mg/dL y luego la insulina lo regresa a {after} mg/dL después de 3 horas.",
    "Worked example. Row 1 is the 10 °C room with the sensor on, as in Part 3. Shivering keeps body temperature at {temp} °C.":
      "Ejemplo resuelto. La fila 1 es el cuarto a 10 °C con el receptor encendido, como en la parte 3. Los escalofríos mantienen la temperatura corporal en {temp} °C.",
    "Row {n}: {trial}": "Fila {n}: {trial}",
    "Predict: compared with Row {prev} ({before}), will the {measure} in Row {n} be higher, the same, or lower?":
      "Predice: comparado con la fila {prev} ({before}), ¿el {measure} en la fila {n} será más alto, igual o más bajo?",
    "Predict: compared with Row {prev} ({before}), will body temperature after 1 hour in Row {n} be warmer, the same, or cooler?":
      "Predice: comparada con la fila {prev} ({before}), ¿la temperatura corporal después de 1 hora en la fila {n} será más alta, igual o más baja?",
    "Run the trial": "Hacer el ensayo",
    "Tap a prediction first. Then Run unlocks.": "Primero toca una predicción. Así se desbloquea el botón para hacer el ensayo.",
    "Prediction: {word}. Run is unlocked.": "Predicción: {word}. Ya puedes hacer el ensayo.",
    "Last result": "Último resultado",
    "Compared with Row {prev}, the {measure} is {change}.": "Comparado con la fila {prev}, el {measure} es {change}.",
    "Compared with Row {prev}, body temperature after 1 hour is {change}.":
      "Comparada con la fila {prev}, la temperatura corporal después de 1 hora es {change}.",
    "Your prediction matched.": "Tu predicción coincidió.",
    "Your prediction did not match. A surprise is a chance to learn: look at the sensor and the response.":
      "Tu predicción no coincidió. Una sorpresa es una oportunidad para aprender: observa el receptor y la respuesta.",
    "All four meals are tested. A bigger meal raises blood sugar more, and the pancreas releases more insulin. Insulin brings blood sugar back near resting each time. This is negative feedback.":
      "Ya probaste las cuatro comidas. Una comida más grande sube más el azúcar en la sangre, y el páncreas libera más insulina. La insulina regresa el azúcar en la sangre cerca del nivel en reposo cada vez. Esto es retroalimentación negativa.",
    "All four rows are tested. Longer exercise lowers blood sugar a little more, and the pancreas releases more glucagon. Glucagon makes the liver release glucose, so blood sugar stays in the normal range.":
      "Ya probaste las cuatro filas. Más tiempo de ejercicio baja un poco más el azúcar en la sangre, y el páncreas libera más glucagón. El glucagón hace que el hígado libere glucosa, así que el azúcar en la sangre se queda dentro del rango normal.",
    "All four rooms are tested. Body temperature stayed the same every time. Shivering made heat in the cold, and sweating cooled the body in the heat. This is homeostasis.":
      "Ya probaste los cuatro cuartos. La temperatura corporal se quedó igual cada vez. Los escalofríos produjeron calor en el frío, y la sudoración enfrió el cuerpo en el calor. Esto es homeostasis.",
    "All four rows are tested. With the sensor off, blood sugar stayed high after a meal. With no meal, nothing changed, so nothing went wrong. Feedback works only when the sensor can detect the change.":
      "Ya probaste las cuatro filas. Con el receptor apagado, el azúcar en la sangre se quedó alto después de comer. Sin comida, nada cambió, así que nada salió mal. La retroalimentación solo funciona cuando el receptor puede detectar el cambio.",
    "All four rows are tested. With the sensor off, the body did not shiver or sweat, so body temperature followed the room: it fell in the cold and rose in the heat. Without feedback, homeostasis fails.":
      "Ya probaste las cuatro filas. Con el receptor apagado, el cuerpo no tembló ni sudó, así que la temperatura corporal siguió al cuarto: bajó en el frío y subió en el calor. Sin retroalimentación, la homeostasis falla.",
    "Go on to {part}": "Seguir con {part}",
    // Copy my data (shared/zsa-labkit.js)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Volunteer at rest": "Voluntario en reposo",
    "Blood sugar {sugar} mg/dL, body temperature {temp} °C": "Azúcar en la sangre {sugar} mg/dL, temperatura corporal {temp} °C",
    "{part}, Row {n}: {trial}": "{part}, fila {n}: {trial}",
    "Worked example. Result: {result}": "Ejemplo resuelto. Resultado: {result}",
    "Prediction: {arrow} {word}. Result: {result}": "Predicción: {arrow} {word}. Resultado: {result}",
    "Open this run": "Abrir este ensayo",
    // Lab check (shared runner labels)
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
    // Lab check, question 1
    "Insulin after a meal": "La insulina después de comer",
    "Run Part 1. After each meal, blood sugar went up and then came back down near where it started. What brought it back down?":
      "Haz la parte 1. Después de cada comida, el azúcar en la sangre subió y luego bajó cerca de donde empezó. ¿Qué lo hizo bajar?",
    "The pancreas released insulin, which lowered blood sugar.": "El páncreas liberó insulina, que bajó el azúcar en la sangre.",
    "The pancreas released glucagon, which lowered blood sugar.": "El páncreas liberó glucagón, que bajó el azúcar en la sangre.",
    "The body sweated out the extra sugar.": "El cuerpo sacó el azúcar extra con el sudor.",
    "Nothing. Blood sugar always goes back down on its own.": "Nada. El azúcar en la sangre siempre baja solo.",
    "Glucagon raises blood sugar. Look at the Insulin released column: the bigger the meal, the more insulin.":
      "El glucagón sube el azúcar en la sangre. Observa la columna Insulina liberada: entre más grande la comida, más insulina.",
    "Sweating cools the body. It does not take sugar out of the blood.": "La sudoración enfría el cuerpo. No saca el azúcar de la sangre.",
    "In Part 4, with the sensor off, blood sugar stayed high after a meal. Something has to bring it down.":
      "En la parte 4, con el receptor apagado, el azúcar en la sangre se quedó alto después de comer. Algo tiene que bajarlo.",
    "When blood sugar rises, sensor cells in the pancreas detect it and the pancreas releases insulin. Insulin helps cells take in glucose, so blood sugar falls back toward normal. This is negative feedback.":
      "Cuando el azúcar en la sangre sube, unas células receptoras del páncreas lo detectan y el páncreas libera insulina. La insulina ayuda a las células a tomar glucosa, así que el azúcar en la sangre regresa hacia lo normal. Esto es retroalimentación negativa.",
    // Lab check, question 2
    "Glucagon during exercise": "El glucagón durante el ejercicio",
    "Run Part 2. After 90 minutes of exercise, blood sugar fell only to {low90} mg/dL. What kept it from falling more?":
      "Haz la parte 2. Después de 90 minutos de ejercicio, el azúcar en la sangre solo bajó a {low90} mg/dL. ¿Qué evitó que bajara más?",
    "Glucagon from the pancreas made the liver release stored glucose.": "El glucagón del páncreas hizo que el hígado liberara glucosa almacenada.",
    "Insulin from the pancreas raised blood sugar.": "La insulina del páncreas subió el azúcar en la sangre.",
    "Shivering made new glucose.": "Los escalofríos produjeron glucosa nueva.",
    "The muscles stopped using glucose.": "Los músculos dejaron de usar glucosa.",
    "Insulin lowers blood sugar. Look at the Glucagon released column.": "La insulina baja el azúcar en la sangre. Observa la columna Glucagón liberado.",
    "Shivering makes heat in the cold. It does not make glucose.": "Los escalofríos producen calor en el frío. No producen glucosa.",
    "Working muscles keep using glucose. That is why blood sugar fell at all.": "Los músculos que trabajan siguen usando glucosa. Por eso el azúcar en la sangre sí bajó un poco.",
    "When blood sugar falls, the pancreas releases glucagon. Glucagon makes the liver release stored glucose into the blood, so blood sugar stays in the normal range.":
      "Cuando el azúcar en la sangre baja, el páncreas libera glucagón. El glucagón hace que el hígado libere a la sangre la glucosa almacenada, así que el azúcar en la sangre se queda dentro del rango normal.",
    // Lab check, question 3
    "Staying warm in the cold": "Mantener el calor en el frío",
    "Run Row 2 of Part 3. In the 10 °C room, body temperature after 1 hour was {cold} °C, the same as in Row 1. Which response kept it there?":
      "Haz la fila 2 de la parte 3. En el cuarto a 10 °C, la temperatura corporal después de 1 hora fue {cold} °C, igual que en la fila 1. ¿Qué respuesta la mantuvo así?",
    "Shivering: muscles shake and make heat.": "Los escalofríos: los músculos tiemblan y producen calor.",
    "Sweating: sweat warms the skin.": "La sudoración: el sudor calienta la piel.",
    "Insulin: it raises body temperature.": "La insulina: sube la temperatura corporal.",
    "No response. The room was not cold enough to matter.": "Ninguna respuesta. El cuarto no estaba tan frío como para importar.",
    "Sweat cools the skin as it dries. Look at the Body response column for Row 2.": "El sudor enfría la piel al secarse. Observa la columna Respuesta del cuerpo de la fila 2.",
    "Insulin lowers blood sugar. It is part of the blood sugar loop, not the temperature loop.":
      "La insulina baja el azúcar en la sangre. Es parte del ciclo del azúcar, no del ciclo de la temperatura.",
    "In Part 5, with the sensor off, the 10 °C room made body temperature fall. The body did respond in Part 3.":
      "En la parte 5, con el receptor apagado, el cuarto a 10 °C hizo bajar la temperatura corporal. En la parte 3 el cuerpo sí respondió.",
    "Temperature sensors told the brain the body was cooling, and the brain turned on shivering. Shaking muscles make heat, so body temperature stayed the same.":
      "Los receptores de temperatura le avisaron al cerebro que el cuerpo se enfriaba, y el cerebro activó los escalofríos. Los músculos que tiemblan producen calor, así que la temperatura corporal se quedó igual.",
    // Lab check, question 4
    "Blood sugar sensor off": "Receptor de azúcar apagado",
    "Run Rows 1 and 2 of Part 4. Both rows have the large meal. How much higher is blood sugar after 3 hours with the sensor off than with the sensor on?":
      "Haz las filas 1 y 2 de la parte 4. Las dos filas tienen la comida grande. ¿Cuánto más alto es el azúcar en la sangre después de 3 horas con el receptor apagado que con el receptor encendido?",
    "That compares the highest values. The question asks about blood sugar after 3 hours: {on3} and {off3} mg/dL.":
      "Eso compara los niveles más altos. La pregunta es sobre el azúcar en la sangre después de 3 horas: {on3} y {off3} mg/dL.",
    "{off3} mg/dL is the value with the sensor off. Subtract the value with the sensor on, {on3} mg/dL.":
      "{off3} mg/dL es el valor con el receptor apagado. Réstale el valor con el receptor encendido, {on3} mg/dL.",
    "Look at the After 3 hours column: Row 1 is {on3} mg/dL and Row 2 is {off3} mg/dL.":
      "Observa la columna Después de 3 horas: la fila 1 es {on3} mg/dL y la fila 2 es {off3} mg/dL.",
    "After 3 hours, blood sugar is {on3} mg/dL with the sensor on and {off3} mg/dL with it off, {diff} mg/dL higher. With the sensor off, the pancreas does not release extra insulin, so nothing brings blood sugar back down.":
      "Después de 3 horas, el azúcar en la sangre es {on3} mg/dL con el receptor encendido y {off3} mg/dL con el receptor apagado, {diff} mg/dL más alto. Con el receptor apagado, el páncreas no libera insulina extra, así que nada regresa el azúcar en la sangre a su nivel.",
    // Lab check, question 5
    "Temperature sensor off": "Receptor de temperatura apagado",
    "Run Row 4 of Part 5: the 40 °C room with the sensor off. What happened to body temperature, and why?":
      "Haz la fila 4 de la parte 5: el cuarto a 40 °C con el receptor apagado. ¿Qué le pasó a la temperatura corporal y por qué?",
    "It rose to {hot} °C, because no signal turned on sweating.": "Subió a {hot} °C, porque ninguna señal activó la sudoración.",
    "It stayed at {base} °C, because sweating still turned on.": "Se quedó en {base} °C, porque la sudoración sí se activó.",
    "It fell to {chill} °C, because shivering turned on.": "Bajó a {chill} °C, porque se activaron los escalofríos.",
    "It rose to {hot} °C, because the hot room turned on shivering.": "Subió a {hot} °C, porque el cuarto caliente activó los escalofríos.",
    "Look at the Body response column for Row 4: with the sensor off, there is no sweating.":
      "Observa la columna Respuesta del cuerpo de la fila 4: con el receptor apagado, no hay sudoración.",
    "{chill} °C is Row 2, the 10 °C room. Look at Row 4.": "{chill} °C es la fila 2, el cuarto a 10 °C. Observa la fila 4.",
    "Shivering makes heat, and it turns on only in the cold when the sensor works. With the sensor off, no response turns on.":
      "Los escalofríos producen calor, y solo se activan en el frío cuando el receptor funciona. Con el receptor apagado, no se activa ninguna respuesta.",
    "With the sensor off, the brain cannot tell that the body is warming, so it never turns on sweating. Body temperature rose to {hot} °C, out of the normal range. Without feedback, homeostasis fails.":
      "Con el receptor apagado, el cerebro no puede saber que el cuerpo se calienta, así que nunca activa la sudoración. La temperatura corporal subió a {hot} °C, fuera del rango normal. Sin retroalimentación, la homeostasis falla."
  };
  const copy = Object.freeze({title: "Homeostasis Feedback Loop Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no blood sugar or body temperature is written here. Each wrong choice is a common mistake. setup is the
  // part the question needs. The question ids and titles are also the completion code's stat keys and labels (HFLC).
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
      {id: "insulin", title: "Insulin after a meal", setup: {part: 1},
        question: "Run Part 1. After each meal, blood sugar went up and then came back down near where it started. What brought it back down?",
        choices: [["right", "The pancreas released insulin, which lowered blood sugar.", null],
          ["glucagon", "The pancreas released glucagon, which lowered blood sugar.", "glucagon"],
          ["sweat", "The body sweated out the extra sugar.", "sweat"],
          ["nothing", "Nothing. Blood sugar always goes back down on its own.", "nothing"]],
        feedback: {
          glucagon: "Glucagon raises blood sugar. Look at the Insulin released column: the bigger the meal, the more insulin.",
          sweat: "Sweating cools the body. It does not take sugar out of the blood.",
          nothing: "In Part 4, with the sensor off, blood sugar stayed high after a meal. Something has to bring it down."
        },
        explanation: "When blood sugar rises, sensor cells in the pancreas detect it and the pancreas releases insulin. Insulin helps cells take in glucose, so blood sugar falls back toward normal. This is negative feedback."},
      {id: "glucagon", title: "Glucagon during exercise", setup: {part: 2},
        question: "Run Part 2. After 90 minutes of exercise, blood sugar fell only to {low90} mg/dL. What kept it from falling more?",
        choices: [["right", "Glucagon from the pancreas made the liver release stored glucose.", null],
          ["insulin", "Insulin from the pancreas raised blood sugar.", "insulin"],
          ["shiver", "Shivering made new glucose.", "shiver"],
          ["stop", "The muscles stopped using glucose.", "stop"]],
        feedback: {
          insulin: "Insulin lowers blood sugar. Look at the Glucagon released column.",
          shiver: "Shivering makes heat in the cold. It does not make glucose.",
          stop: "Working muscles keep using glucose. That is why blood sugar fell at all."
        },
        explanation: "When blood sugar falls, the pancreas releases glucagon. Glucagon makes the liver release stored glucose into the blood, so blood sugar stays in the normal range."},
      {id: "cold", title: "Staying warm in the cold", setup: {part: 3},
        question: "Run Row 2 of Part 3. In the 10 °C room, body temperature after 1 hour was {cold} °C, the same as in Row 1. Which response kept it there?",
        choices: [["right", "Shivering: muscles shake and make heat.", null],
          ["sweat", "Sweating: sweat warms the skin.", "sweat"],
          ["insulin", "Insulin: it raises body temperature.", "insulin"],
          ["none", "No response. The room was not cold enough to matter.", "none"]],
        feedback: {
          sweat: "Sweat cools the skin as it dries. Look at the Body response column for Row 2.",
          insulin: "Insulin lowers blood sugar. It is part of the blood sugar loop, not the temperature loop.",
          none: "In Part 5, with the sensor off, the 10 °C room made body temperature fall. The body did respond in Part 3."
        },
        explanation: "Temperature sensors told the brain the body was cooling, and the brain turned on shivering. Shaking muscles make heat, so body temperature stayed the same."},
      {id: "sugarOff", title: "Blood sugar sensor off", setup: {part: 4},
        question: "Run Rows 1 and 2 of Part 4. Both rows have the large meal. How much higher is blood sugar after 3 hours with the sensor off than with the sensor on?",
        choices: [["right", "{diff} mg/dL", null], ["peak", "{peakDiff} mg/dL", "peak"], ["value", "{off3} mg/dL", "value"], ["zero", "0 mg/dL", "zero"]],
        feedback: {
          peak: "That compares the highest values. The question asks about blood sugar after 3 hours: {on3} and {off3} mg/dL.",
          value: "{off3} mg/dL is the value with the sensor off. Subtract the value with the sensor on, {on3} mg/dL.",
          zero: "Look at the After 3 hours column: Row 1 is {on3} mg/dL and Row 2 is {off3} mg/dL."
        },
        explanation: "After 3 hours, blood sugar is {on3} mg/dL with the sensor on and {off3} mg/dL with it off, {diff} mg/dL higher. With the sensor off, the pancreas does not release extra insulin, so nothing brings blood sugar back down."},
      {id: "tempOff", title: "Temperature sensor off", setup: {part: 5},
        question: "Run Row 4 of Part 5: the 40 °C room with the sensor off. What happened to body temperature, and why?",
        choices: [["right", "It rose to {hot} °C, because no signal turned on sweating.", null],
          ["stay", "It stayed at {base} °C, because sweating still turned on.", "stay"],
          ["fell", "It fell to {chill} °C, because shivering turned on.", "fell"],
          ["shiver", "It rose to {hot} °C, because the hot room turned on shivering.", "shiver"]],
        feedback: {
          stay: "Look at the Body response column for Row 4: with the sensor off, there is no sweating.",
          fell: "{chill} °C is Row 2, the 10 °C room. Look at Row 4.",
          shiver: "Shivering makes heat, and it turns on only in the cold when the sensor works. With the sensor off, no response turns on."
        },
        explanation: "With the sensor off, the brain cannot tell that the body is warming, so it never turns on sweating. Body temperature rose to {hot} °C, out of the normal range. Without feedback, homeostasis fails."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="homeostasis-lab"]');
  if (root) root.addEventListener("zsa-hm:request-data", event => event.detail.receive(api));
}());
