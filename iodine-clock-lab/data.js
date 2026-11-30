(function () {
  "use strict";
  // Iodine Clock Lab: every English string with its Mexican Spanish translation. English is the default and the
  // fallback. Formulas, numbers, units and decimal points stay exactly as written. Each sentence is one full template.
  var copy = {title:"Iodine Clock Lab", es:{
  // Header, share panel and share text
  "Iodine Clock Lab": "Laboratorio del reloj de yodo",
  "ZornScience home": "Inicio de ZornScience",
  "Instructions and sharing": "Instrucciones y opciones para compartir",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Share a fresh lab. Your experiment settings and data are not included.": "Comparte el laboratorio desde cero. No se incluyen los ajustes ni los datos de tu experimento.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "More share options": "Más opciones para compartir",
  "Prepare an iodine clock reaction, explore concentration and temperature, and try the 20-second challenge.": "Prepara una reacción de reloj de yodo, explora la concentración y la temperatura, y prueba el reto de 20 segundos.",
  "Link copied.": "Enlace copiado.",
  "Link selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Enlace seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo.",
  "Share options opened.": "Se abrieron las opciones para compartir.",
  "Use Copy link or email instead.": "Usa Copiar enlace o el correo electrónico.",
  // Investigations and setup
  "Investigation": "Investigación",
  "Concentration": "Concentración",
  "Temperature": "Temperatura",
  "20-second challenge": "Reto de 20 segundos",
  "PREPARE YOUR EXPERIMENT": "PREPARA TU EXPERIMENTO",
  "Change the concentration": "Cambia la concentración",
  "Change the temperature": "Cambia la temperatura",
  "Beat the 20-second clock": "Vence al reloj de 20 segundos",
  "Keep the volume constant. How does more potassium iodate change the wait?": "Mantén el volumen constante. ¿Cómo cambia la espera con más yodato de potasio?",
  "Keep the recipe constant. Compare chilled, room-temperature, and warmed Solution A.": "Mantén la receta constante. Compara la solución A fría, a temperatura ambiente y tibia.",
  "Use what you observed to choose a recipe. Can you time the sudden change?": "Usa lo que observaste para elegir una receta. ¿Puedes lograr que el cambio repentino llegue justo a tiempo?",
  "0.10 M KIO₃ stock solution": "Solución concentrada de KIO₃ 0.10 M",
  "Volume of potassium iodate stock in milliliters": "Volumen de la solución concentrada de yodato de potasio en mililitros",
  "Handout concentration trials": "Ensayos de concentración de la hoja de trabajo del laboratorio",
  "DI water": "Agua desionizada",
  "Solution A total": "Total de la solución A",
  "[KIO₃] in Solution A": "[KIO₃] en la solución A",
  "Solution A": "Solución A",
  "Solution B": "Solución B",
  "Condition Solution A": "Acondicionar la solución A",
  "Ice bath": "Baño de hielo",
  "Room": "Ambiente",
  "Warm bath": "Baño tibio",
  "Each run uses 4.0 mL KIO₃ + 12.0 mL water. Solution B starts at 22 °C.": "Cada ensayo usa 4.0 mL de KIO₃ + 12.0 mL de agua. La solución B empieza a 22 °C.",
  "Find a mixture that turns blue at {target} (within ±1.0 s). Try a recipe, observe, and adjust.": "Encuentra una mezcla que se ponga azul a los {target} (con un margen de ±1.0 s). Prueba una receta, observa y ajusta.",
  "20.0 seconds": "20.0 segundos",
  "Measure KIO₃": "Medir KIO₃",
  "↺ New trial": "↺ Nuevo ensayo",
  "Solution B is a prepared mixture of starch, sodium metabisulfite, and water.": "La solución B es una mezcla preparada de almidón, metabisulfito de sodio y agua.",
  // Bench, scene labels and metrics
  "Virtual lab bench": "Mesa de laboratorio virtual",
  "OBSERVE THE REACTION": "OBSERVA LA REACCIÓN",
  "Two clear solutions. One sudden change.": "Dos soluciones transparentes. Un cambio repentino.",
  "Ready to prepare": "Listo para preparar",
  "Iodine clock laboratory equipment": "Equipo de laboratorio del reloj de yodo",
  "Labeled reagent bottles, a graduated measuring cylinder, a beaker of Solution A, Solution B, a thermometer, and a digital stopwatch on a laboratory bench.": "Frascos de reactivos con etiqueta, una probeta graduada, un vaso de precipitados con la solución A, la solución B, un termómetro y un cronómetro digital sobre una mesa de laboratorio.",
  "IODINE CLOCK / BENCH 01": "RELOJ DE YODO / MESA 01",
  "STOCK SOLUTION": "CONCENTRADA",
  "DI H₂O": "H₂O DI",
  "DEIONIZED": "DESIONIZADA",
  "ICE BATH": "BAÑO DE HIELO",
  "ICE WATER BATH": "BAÑO DE AGUA CON HIELO",
  "WARM WATER BATH": "BAÑO DE AGUA TIBIA",
  "SOLUTION A · empty": "SOLUCIÓN A · vacía",
  "SOLUTION A · 16.0 mL": "SOLUCIÓN A · 16.0 mL",
  "KIO₃ STOCK · {volume} mL": "KIO₃ CONCENTRADO · {volume} mL",
  "REACTION MIXTURE · 22.4 mL": "MEZCLA DE REACCIÓN · 22.4 mL",
  "IODINE-STARCH COMPLEX": "COMPLEJO YODO-ALMIDÓN",
  "SOLUTION B": "SOLUCIÓN B",
  "Starch +": "Almidón +",
  "SECONDS": "SEG",
  "Playback": "Reproducción",
  "1× real time": "1× tiempo real",
  "4× speed": "4× más rápido",
  "Pause": "Pausar",
  "Resume": "Reanudar",
  "Solution A temperature": "Temperatura de la solución A",
  "Mixture volume": "Volumen de la mezcla",
  "Clock": "Reloj",
  "Not started": "Sin iniciar",
  "Running": "En marcha",
  "Paused": "En pausa",
  "Stopped": "Detenido",
  // Steps and status messages
  "Measuring KIO₃": "Midiendo KIO₃",
  "Adding DI water": "Agregando agua desionizada",
  "Add DI water": "Agregar agua desionizada",
  "Add B & start clock": "Agregar B e iniciar el reloj",
  "Solution A prepared": "Solución A preparada",
  "Conditioning Solution A": "Acondicionando la solución A",
  "Temperature reached": "Temperatura alcanzada",
  "Adding Solution B": "Agregando la solución B",
  "Reaction in progress": "Reacción en curso",
  "Reaction running": "Reacción en marcha",
  "Prepare another trial": "Preparar otro ensayo",
  "Blue endpoint": "Punto final azul",
  "Measure the potassium iodate to begin.": "Mide el yodato de potasio para empezar.",
  "Choose your recipe. Aim for a blue endpoint at 20.0 s.": "Elige tu receta. Busca un punto final azul a los 20.0 s.",
  "The beaker is empty. Both reagents are colorless.": "El vaso de precipitados está vacío. Ambos reactivos son incoloros.",
  "Diluting Solution A to 16.0 mL.": "Diluyendo la solución A hasta 16.0 mL.",
  "Measuring the KIO₃ stock.": "Midiendo la solución concentrada de KIO₃.",
  "Read the graduated cylinder at the meniscus.": "Lee la probeta graduada en el menisco.",
  "Solution A is ready.": "La solución A está lista.",
  "Condition the beaker before adding Solution B.": "Acondiciona el vaso de precipitados antes de agregar la solución B.",
  "Add 6.4 mL of Solution B to start the reaction.": "Agrega 6.4 mL de solución B para iniciar la reacción.",
  "Potassium iodate measured.": "Yodato de potasio medido.",
  "Add {water} mL DI water to make 16.0 mL of Solution A.": "Agrega {water} mL de agua desionizada para obtener 16.0 mL de solución A.",
  "Waiting for Solution A to reach temperature.": "Esperando a que la solución A alcance la temperatura.",
  "Bath conditioning is accelerated; the thermometer measures Solution A.": "El acondicionamiento en el baño está acelerado; el termómetro mide la solución A.",
  "Solution A is at {temp} °C.": "La solución A está a {temp} °C.",
  "The bath is removed for mixing. Solution B starts at 22 °C.": "Se retira el baño para mezclar. La solución B empieza a 22 °C.",
  "Pouring in Solution B.": "Vertiendo la solución B.",
  "The clock starts at first contact.": "El reloj empieza con el primer contacto.",
  "Watch closely for the blue endpoint.": "Observa con atención para ver el punto final azul.",
  "The mixture is clear. Initial mixed temperature: {temp} °C.": "La mezcla es transparente. Temperatura inicial de la mezcla: {temp} °C.",
  "Challenge met! The clock turned blue near 20 s.": "¡Reto cumplido! El reloj se puso azul cerca de los 20 s.",
  "{delta} s early - adjust your next mixture.": "Llegó {delta} s antes. Ajusta tu siguiente mezcla.",
  "{delta} s late - adjust your next mixture.": "Llegó {delta} s tarde. Ajusta tu siguiente mezcla.",
  "The blue endpoint has appeared.": "Apareció el punto final azul.",
  "Clock stopped at {time} s. Try more potassium iodate.": "El reloj se detuvo a los {time} s. Prueba con más yodato de potasio.",
  "Clock stopped at {time} s. Try less potassium iodate.": "El reloj se detuvo a los {time} s. Prueba con menos yodato de potasio.",
  "Clock stopped at {time} s. Iodine now persists and forms a dark blue complex with starch.": "El reloj se detuvo a los {time} s. Ahora el yodo persiste y forma un complejo azul oscuro con el almidón.",
  // Model details
  "What makes the clock change color?": "¿Qué hace que el reloj cambie de color?",
  "Iodate reacts in the bisulfite-containing mixture. While bisulfite remains, iodine is consumed and the solution stays clear. Once that iodine-consuming reagent runs out, iodine accumulates and forms a dark blue complex with starch. The blue color is an indicator of that endpoint.": "El yodato reacciona en la mezcla que contiene bisulfito. Mientras queda bisulfito, el yodo se consume y la solución sigue transparente. Cuando se acaba ese reactivo que consume yodo, el yodo se acumula y forma un complejo azul oscuro con el almidón. El color azul es un indicador de ese punto final.",
  "Increasing iodate concentration speeds up this model; increasing temperature makes a greater fraction of collisions energetic enough to react. With the same endpoint threshold, use 1/t (s⁻¹) as the relative clock rate. A faster clock gives a larger 1/t. A concentration-based reaction rate has units of concentration per time, such as mol/(L·s).": "En este modelo, aumentar la concentración de yodato acelera la reacción; aumentar la temperatura hace que una mayor fracción de las colisiones tenga suficiente energía para reaccionar. Con el mismo umbral del punto final, usa 1/t (s⁻¹) como velocidad relativa del reloj. Un reloj más rápido da un valor mayor de 1/t. Una velocidad de reacción basada en la concentración tiene unidades de concentración por tiempo, como mol/(L·s).",
  "Model limits:": "Límites del modelo:",
  "This is an illustrative kinetics model, not a prediction of measured lab times. At 22 °C, 4.0 mL stock gives a 32 s clock. Time varies inversely with iodate concentration and follows an Arrhenius temperature factor (activation energy 45 kJ/mol). Solution B begins at 22 °C; mixing uses a volume-weighted temperature and assumes no subsequent heat loss. Bath conditioning is accelerated. No empirical calibration is supplied in the handout.": "Este es un modelo ilustrativo de cinética, no una predicción de tiempos medidos en el laboratorio. A 22 °C, 4.0 mL de solución concentrada dan un reloj de 32 s. El tiempo varía de forma inversa con la concentración de yodato y sigue un factor de temperatura de Arrhenius (energía de activación de 45 kJ/mol). La solución B empieza a 22 °C; la mezcla usa una temperatura ponderada por volumen y supone que después no hay pérdida de calor. El acondicionamiento en el baño está acelerado. La hoja de trabajo del laboratorio no incluye una calibración empírica.",
  "Solution B is the handout’s premix using 2% starch, 0.20 M sodium metabisulfite, and water; its internal proportions are not specified. The displayed concentrations are nominal model values for Solution A before adding B. Extra digits are useful for calculations and do not represent measurement precision. Mixing dilutes it further by 16.0/22.4.": "La solución B es la mezcla preparada de la hoja de trabajo del laboratorio, con almidón al 2%, metabisulfito de sodio 0.20 M y agua; sus proporciones internas no se especifican. Las concentraciones que se muestran son valores nominales del modelo para la solución A antes de agregar B. Los dígitos adicionales son útiles para los cálculos y no representan precisión de medición. Al mezclar, se diluye aún más por un factor de 16.0/22.4.",
  // Footer and noscript
  "ZornScience · Iodine clock · Idealized model for learning": "ZornScience · Reloj de yodo · Modelo idealizado para aprender",
  "All activities": "Todas las actividades",
  "This simulation requires JavaScript.": "Esta simulación requiere JavaScript.",
  // Instructions
  "How to use the iodine clock lab": "Uso del laboratorio del reloj de yodo",
  "Close instructions": "Cerrar instrucciones",
  "Prepare Solution A, mix in Solution B, and watch for the sudden dark blue endpoint.": "Prepara la solución A, agrega la solución B y observa el repentino punto final azul oscuro.",
  "Concentration:": "Concentración:",
  "choose 2.0, 4.0, or 8.0 mL of 0.10 M KIO₃, or set another volume. DI water makes Solution A up to 16.0 mL.": "elige 2.0, 4.0 u 8.0 mL de KIO₃ 0.10 M, o ajusta otro volumen. El agua desionizada completa la solución A hasta 16.0 mL.",
  "Prepare:": "Prepara:",
  "measure KIO₃, then add the measured DI water. In Temperature mode, condition Solution A in an ice or warm water bath, or leave it at room temperature.": "mide el KIO₃ y luego agrega el agua desionizada medida. En el modo Temperatura, acondiciona la solución A en un baño de hielo o de agua tibia, o déjala a temperatura ambiente.",
  "Mix & time:": "Mezcla y mide el tiempo:",
  "add 6.4 mL of prepared Solution B. The stopwatch starts when the solutions first meet and stops at the blue endpoint. Playback speed changes the waiting time, not simulated seconds.": "agrega 6.4 mL de la solución B preparada. El cronómetro empieza cuando las soluciones se tocan por primera vez y se detiene en el punto final azul. El ritmo de reproducción cambia el tiempo de espera, no los segundos simulados.",
  "Investigate:": "Investiga:",
  "start a new trial and change one condition. The temperature investigation fixes Solution A at 0.025 M. In the challenge, aim for a 20.0 s endpoint within ±1.0 s.": "inicia un nuevo ensayo y cambia una sola condición. La investigación de temperatura fija la solución A en 0.025 M. En el reto, busca un punto final a los 20.0 s con un margen de ±1.0 s.",
  "This simulation has no data-entry areas. Use your class handout separately if assigned.": "Esta simulación no tiene espacios para registrar datos. Si te la asignaron, usa aparte la hoja de trabajo del laboratorio de tu clase.",
  "Real-lab safety: potassium iodate is harmful if swallowed and irritating to body tissues; sodium metabisulfite is an irritant. Avoid skin and eye contact. Follow your teacher’s handling and disposal directions. Simulated timing is illustrative.": "Seguridad en el laboratorio real: el yodato de potasio es dañino si se ingiere e irrita los tejidos del cuerpo; el metabisulfito de sodio es irritante. Evita el contacto con la piel y los ojos. Sigue las indicaciones de tu docente para manejar y desechar los reactivos. Los tiempos simulados son ilustrativos.",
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
  // Lab check, the questions asked in questions 2 to 5 (the lab's own button names)
  "Press Measure KIO₃, Add DI water, then Add B & start clock. What does the stopwatch show at the blue endpoint?":
    "Presiona Medir KIO₃, Agregar agua desionizada y luego Agregar B e iniciar el reloj. ¿Qué marca el cronómetro en el punto final azul?",
  "Press Measure KIO₃, Add DI water, Condition Solution A, then Add B & start clock. What does the stopwatch show at the blue endpoint?":
    "Presiona Medir KIO₃, Agregar agua desionizada, Acondicionar la solución A y luego Agregar B e iniciar el reloj. ¿Qué marca el cronómetro en el punto final azul?",
  "Press Measure KIO₃, Add DI water, Condition Solution A, then Add B & start clock. When Solution B has been added, what does the thermometer show?":
    "Presiona Medir KIO₃, Agregar agua desionizada, Acondicionar la solución A y luego Agregar B e iniciar el reloj. Cuando ya se agregó la solución B, ¿qué marca el termómetro?",
  "Press Measure KIO₃, Add DI water, then Add B & start clock. How far from the {target} s target does the status line say the clock stopped?":
    "Presiona Medir KIO₃, Agregar agua desionizada y luego Agregar B e iniciar el reloj. Según el mensaje de estado, ¿qué tan lejos de la meta de {target} s se detuvo el reloj?",
  // Lab check, question 1
  "Diluting the stock": "Diluir la solución concentrada",
  "Look at [KIO₃] in Solution A. What does the lab show?": "Mira [KIO₃] en la solución A. ¿Qué muestra el laboratorio?",
  "That is the stock, before any DI water. Solution A is made up to 16.0 mL, so the concentration is lower.":
    "Esa es la solución concentrada, antes de agregar agua desionizada. La solución A se completa hasta 16.0 mL, así que la concentración es menor.",
  "That is the concentration after Solution B is added, but the readout is for Solution A before B. Read [KIO₃] in Solution A.":
    "Esa es la concentración después de agregar la solución B, pero la lectura es de la solución A antes de B. Lee [KIO₃] en la solución A.",
  "That divides by the volume of water, {water} mL, instead of the total volume of Solution A, 16.0 mL. Use M₁V₁ = M₂V₂ with the final volume.":
    "Eso divide entre el volumen de agua, {water} mL, en lugar del volumen total de la solución A, 16.0 mL. Usa M₁V₁ = M₂V₂ con el volumen final.",
  "M₁V₁ = M₂V₂ gives ({stock} M)({v1} mL) / (16.0 mL) = {right} M. The same moles of KIO₃ are spread over 16.0 mL.":
    "M₁V₁ = M₂V₂ da ({stock} M)({v1} mL) / (16.0 mL) = {right} M. Los mismos moles de KIO₃ se reparten en 16.0 mL.",
  // Lab check, question 2
  "Less iodate, longer wait": "Menos yodato, más espera",
  "That is the time with {v0} mL of stock. Check the volume you set. Less KIO₃ changes the time.":
    "Ese es el tiempo con {v0} mL de solución concentrada. Revisa el volumen que pusiste. Menos KIO₃ cambia el tiempo.",
  "Less KIO₃ means a slower clock, not a faster one. Run the trial and read the stopwatch.":
    "Menos KIO₃ hace que el reloj sea más lento, no más rápido. Haz el ensayo y lee el cronómetro.",
  "The time is inversely proportional to the concentration, not to its square. Half the KIO₃ doubles the time, it does not quadruple it.":
    "El tiempo es inversamente proporcional a la concentración, no a su cuadrado. La mitad de KIO₃ duplica el tiempo, no lo cuadruplica.",
  "The time is inversely proportional to the KIO₃ concentration. {v1} mL is half of {v0} mL, so the time is twice {same} s, which is {right} s.":
    "El tiempo es inversamente proporcional a la concentración de KIO₃. {v1} mL es la mitad de {v0} mL, así que el tiempo es el doble de {same} s, es decir, {right} s.",
  // Lab check, question 3
  "A warm bath": "Un baño tibio",
  "That is the room-temperature time. Check that you pressed Warm bath and conditioned Solution A before mixing.":
    "Ese es el tiempo a temperatura ambiente. Revisa que hayas presionado Baño tibio y acondicionado la solución A antes de mezclar.",
  "Solution B is added at 22 °C, so the mixture is much cooler than the {hot} °C bath. A simple doubling rule for the whole {rise} °C overestimates the speed. Read the stopwatch.":
    "La solución B se agrega a 22 °C, así que la mezcla queda mucho más fría que el baño de {hot} °C. Una regla simple de duplicación aplicada a los {rise} °C completos sobrestima la rapidez. Lee el cronómetro.",
  "A warmer solution reacts faster, so the time gets shorter, not longer.":
    "Una solución más caliente reacciona más rápido, así que el tiempo se acorta, no se alarga.",
  "Solution A is conditioned at {hot} °C, but Solution B starts at 22 °C, so the mixture starts at {mix} °C. That is still warmer than room temperature, so the clock is faster: {right} s instead of {same} s.":
    "La solución A se acondiciona a {hot} °C, pero la solución B empieza a 22 °C, así que la mezcla empieza a {mix} °C. Eso sigue siendo más caliente que la temperatura ambiente, así que el reloj es más rápido: {right} s en lugar de {same} s.",
  // Lab check, question 4
  "An ice bath and mixing": "Un baño de hielo y la mezcla",
  "That is Solution A before mixing. Solution B is at 22 °C and warms the mixture. Read the thermometer after Add B.":
    "Esa es la solución A antes de mezclar. La solución B está a 22 °C y calienta la mezcla. Lee el termómetro después de agregar B.",
  "That is the simple average of {cold} and 22 °C. Solution A is 16.0 mL and Solution B is only 6.4 mL, so weight by volume.":
    "Ese es el promedio simple de {cold} y 22 °C. La solución A tiene 16.0 mL y la solución B solo 6.4 mL, así que haz un promedio ponderado por volumen.",
  "That weights the volumes the wrong way. The larger volume is the cold Solution A, so the mixture is closer to {cold} °C.":
    "Eso pondera los volúmenes al revés. El volumen mayor es el de la solución A fría, así que la mezcla queda más cerca de {cold} °C.",
  "T = [(16.0 mL)({cold} °C) + (6.4 mL)(22 °C)] / (22.4 mL) = {right} °C. Most of the mixture is cold Solution A.":
    "T = [(16.0 mL)({cold} °C) + (6.4 mL)(22 °C)] / (22.4 mL) = {right} °C. La mayor parte de la mezcla es la solución A fría.",
  // Lab check, question 5 (each choice starts the way the lab's status line does)
  "{right} s early": "Llegó {right} s antes",
  "{late} s late": "Llegó {late} s tarde",
  "{stopwatch} s early": "Llegó {stopwatch} s antes",
  "{baseline} s early": "Llegó {baseline} s antes",
  "Check the stopwatch. If it stopped below {target} s, the clock was early, not late. More KIO₃ makes the clock faster.":
    "Revisa el cronómetro. Si se detuvo antes de los {target} s, el reloj llegó antes, no tarde. Más KIO₃ hace que el reloj sea más rápido.",
  "That is the stopwatch time. The status line gives the miss, which is the target minus the stopwatch.":
    "Ese es el tiempo del cronómetro. El mensaje de estado da la diferencia, que es la meta menos el tiempo del cronómetro.",
  "That compares with the {base} s time for {v0} mL. Compare with the {target} s target.":
    "Eso compara con el tiempo de {base} s para {v0} mL. Compara con la meta de {target} s.",
  "More KIO₃ shortens the time. {vol} mL stops the clock at {stopwatch} s, which is {right} s early. Time × volume is constant ({base} s × {v0} mL), so for {target} s try {v} mL.":
    "Más KIO₃ acorta el tiempo. Con {vol} mL el reloj se detiene a los {stopwatch} s, es decir, {right} s antes. El tiempo × volumen es constante ({base} s × {v0} mL), así que para {target} s prueba con {v} mL."
}};

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (model.js) and its number
  // formats ([KIO₃] in Solution A to four decimals, the thermometer to one, the stopwatch and status line to two), so no
  // answer is written here. setup is what Set up the lab puts in the controls (the zsa-ic:request-lab event in lab.js):
  // the investigation tab, the stock volume (concentration and challenge) or the bath (temperature, where the lab fixes
  // 4.0 mL of stock). base is the lab's reference trial, 4.0 mL of stock at room temperature, and target is the
  // challenge's 20.0 s. The question ids and titles are also the completion code's stat keys and labels
  // (shared/zsa-codes.js, IOLC).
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
    base: {volume: 4, temp: 22},
    target: 20,
    questions: [
      {id: "dilution", title: "Diluting the stock", setup: {mode: "concentration", volume: 2},
        question: "Look at [KIO₃] in Solution A. What does the lab show?",
        choices: [["right", "{right} M", null], ["stock", "{stock} M", "stock"], ["mixed", "{mixed} M", "mixed"], ["ratio", "{ratio} M", "ratio"]],
        feedback: {
          stock: "That is the stock, before any DI water. Solution A is made up to 16.0 mL, so the concentration is lower.",
          mixed: "That is the concentration after Solution B is added, but the readout is for Solution A before B. Read [KIO₃] in Solution A.",
          ratio: "That divides by the volume of water, {water} mL, instead of the total volume of Solution A, 16.0 mL. Use M₁V₁ = M₂V₂ with the final volume."
        },
        explanation: "M₁V₁ = M₂V₂ gives ({stock} M)({v1} mL) / (16.0 mL) = {right} M. The same moles of KIO₃ are spread over 16.0 mL."},
      {id: "half", title: "Less iodate, longer wait", setup: {mode: "concentration", volume: 2},
        question: "Press Measure KIO₃, Add DI water, then Add B & start clock. What does the stopwatch show at the blue endpoint?",
        choices: [["right", "{right} s", null], ["same", "{same} s", "same"], ["faster", "{faster} s", "faster"], ["square", "{square} s", "square"]],
        feedback: {
          same: "That is the time with {v0} mL of stock. Check the volume you set. Less KIO₃ changes the time.",
          faster: "Less KIO₃ means a slower clock, not a faster one. Run the trial and read the stopwatch.",
          square: "The time is inversely proportional to the concentration, not to its square. Half the KIO₃ doubles the time, it does not quadruple it."
        },
        explanation: "The time is inversely proportional to the KIO₃ concentration. {v1} mL is half of {v0} mL, so the time is twice {same} s, which is {right} s."},
      {id: "warm", title: "A warm bath", setup: {mode: "temperature", temp: 45},
        question: "Press Measure KIO₃, Add DI water, Condition Solution A, then Add B & start clock. What does the stopwatch show at the blue endpoint?",
        choices: [["right", "{right} s", null], ["same", "{same} s", "same"], ["rule", "{rule} s", "rule"], ["slower", "{slower} s", "slower"]],
        feedback: {
          same: "That is the room-temperature time. Check that you pressed Warm bath and conditioned Solution A before mixing.",
          rule: "Solution B is added at 22 °C, so the mixture is much cooler than the {hot} °C bath. A simple doubling rule for the whole {rise} °C overestimates the speed. Read the stopwatch.",
          slower: "A warmer solution reacts faster, so the time gets shorter, not longer."
        },
        explanation: "Solution A is conditioned at {hot} °C, but Solution B starts at 22 °C, so the mixture starts at {mix} °C. That is still warmer than room temperature, so the clock is faster: {right} s instead of {same} s."},
      {id: "ice", title: "An ice bath and mixing", setup: {mode: "temperature", temp: 5},
        question: "Press Measure KIO₃, Add DI water, Condition Solution A, then Add B & start clock. When Solution B has been added, what does the thermometer show?",
        choices: [["right", "{right} °C", null], ["cold", "{cold} °C", "cold"], ["avg", "{avg} °C", "avg"], ["swapped", "{swapped} °C", "swapped"]],
        feedback: {
          cold: "That is Solution A before mixing. Solution B is at 22 °C and warms the mixture. Read the thermometer after Add B.",
          avg: "That is the simple average of {cold} and 22 °C. Solution A is 16.0 mL and Solution B is only 6.4 mL, so weight by volume.",
          swapped: "That weights the volumes the wrong way. The larger volume is the cold Solution A, so the mixture is closer to {cold} °C."
        },
        explanation: "T = [(16.0 mL)({cold} °C) + (6.4 mL)(22 °C)] / (22.4 mL) = {right} °C. Most of the mixture is cold Solution A."},
      {id: "challenge", title: "Beat the 20-second clock", setup: {mode: "challenge", volume: 8},
        question: "Press Measure KIO₃, Add DI water, then Add B & start clock. How far from the {target} s target does the status line say the clock stopped?",
        choices: [["right", "{right} s early", null], ["late", "{late} s late", "late"], ["stopwatch", "{stopwatch} s early", "stopwatch"], ["baseline", "{baseline} s early", "baseline"]],
        feedback: {
          late: "Check the stopwatch. If it stopped below {target} s, the clock was early, not late. More KIO₃ makes the clock faster.",
          stopwatch: "That is the stopwatch time. The status line gives the miss, which is the target minus the stopwatch.",
          baseline: "That compares with the {base} s time for {v0} mL. Compare with the {target} s target."
        },
        explanation: "More KIO₃ shortens the time. {vol} mL stops the clock at {stopwatch} s, which is {right} s early. Time × volume is constant ({base} s × {v0} mL), so for {target} s try {v} mL."}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="iodine-clock-lab"]');
  if (!root) return;
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  i18n.configure(copy);
}());
