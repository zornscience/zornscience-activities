(function () {
  "use strict";
  // Every student-facing string in the Enzyme Activity Lab, in English and Mexican Spanish.
  // The Spanish was proofread against the Style Kit on Nov 28, 2026 and is published. If SPANISH_ENABLED is false the
  // page is always in English and shows no language toggle (?lang=es&es-review=1 still shows the Spanish).
  const SPANISH_ENABLED = true;
  const STRINGS = {
    "title": {en: "Enzyme Activity Lab", es: "Laboratorio de actividad enzimática"},
    "subtitle": {en: "What makes catalase work best?", es: "¿Qué hace que la catalasa funcione mejor?"},
    "home": {en: "ZornScience home", es: "Inicio de ZornScience"},
    "header-tools": {en: "Instructions and sharing", es: "Instrucciones y opciones para compartir"},
    "instructions": {en: "Instructions", es: "Instrucciones"},
    "instructions-close": {en: "Close instructions", es: "Cerrar instrucciones"},
    "instructions-1": {en: "Catalase is an enzyme found in liver, potatoes and your own cells. It breaks down hydrogen peroxide into water and oxygen gas. The oxygen makes foam.", es: "La catalasa es una enzima que está en el hígado, en las papas y en tus propias células. Descompone el peróxido de hidrógeno en agua y oxígeno gaseoso. El oxígeno forma espuma."},
    "instructions-2": {en: "Work through the 7 steps in order. You can go back to any step at any time, and nothing counts against you.", es: "Avanza por los 7 pasos en orden. Puedes regresar a cualquier paso en cualquier momento, y nada cuenta en tu contra."},
    "instructions-3": {en: "Choose one variable to test: temperature or pH. Set up 5 test tubes so that only that variable changes. The lab checks that your test is fair before you run it.", es: "Elige una variable para probar: la temperatura o el pH. Prepara 5 tubos de ensayo para que solo cambie esa variable. El laboratorio revisa que tu prueba sea justa antes de hacerla."},
    "instructions-4": {en: "Run 3 trials. After each 60 s timer, measure the foam in every tube with the ruler. Then graph your averages and find the optimum.", es: "Haz 3 ensayos. Después de cada temporizador de 60 s, mide la espuma de cada tubo con la regla. Luego grafica tus promedios y encuentra el óptimo."},
    "instructions-5": {en: "This is an illustrative teaching model. Real enzymes vary. Nothing is saved or sent. Reloading the page clears your work, so use Copy my data before you leave.", es: "Este es un modelo ilustrativo para la enseñanza. Las enzimas reales varían. No se guarda ni se envía nada. Si recargas la página se borra tu trabajo, así que usa Copiar mis datos antes de salir."},
    "share": {en: "Share", es: "Compartir"},
    "share-title": {en: "Share this activity", es: "Compartir esta actividad"},
    "share-note": {en: "Share a fresh lab. Your data is not included.", es: "Comparte el laboratorio desde cero. Tus datos no se incluyen."},
    "share-link": {en: "Activity link", es: "Enlace de la actividad"},
    "share-copy": {en: "Copy link", es: "Copiar enlace"},
    "share-close": {en: "Close share options", es: "Cerrar opciones para compartir"},
    "share-copied": {en: "Link copied.", es: "Enlace copiado."},
    "share-selected": {en: "Link selected. Press Ctrl+C, or Command+C on a Mac, to copy it.", es: "Enlace seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo."},
    "back": {en: "Back to the lesson", es: "Volver a la lección"},
    "steps-label": {en: "Lab steps", es: "Pasos del laboratorio"},
    "noscript": {en: "This lab needs JavaScript.", es: "Este laboratorio necesita JavaScript."},
    "languages": {en: "Language", es: "Idioma"},

    "step-number": {en: "{number}.", es: "{number}."},
    "step-hook": {en: "Hook", es: "Fenómeno"},
    "step-bench": {en: "Bench", es: "Mesa de trabajo"},
    "step-run": {en: "Run and measure", es: "Ensayo y medición"},
    "step-graph": {en: "Graph", es: "Gráfica"},
    "step-zoom": {en: "Zoom in", es: "Acercamiento"},
    "step-check": {en: "Check", es: "Comprueba"},
    "step-copy": {en: "Copy data", es: "Copiar datos"},
    "next-to": {en: "Next: {step}", es: "Siguiente: {step}"},
    "go-to": {en: "Go to {step}", es: "Ir a {step}"},
    "reset": {en: "Start over", es: "Empezar de nuevo"},
    "reset-confirm": {en: "Start over? This clears every step, your predictions and all of your data.", es: "¿Empezar de nuevo? Se borran todos los pasos, tus predicciones y todos tus datos."},
    "reset-yes": {en: "Yes, clear everything", es: "Sí, borrar todo"},
    "reset-no": {en: "Keep my work", es: "Conservar mi trabajo"},
    "reset-done": {en: "Everything is cleared. You are back at step 1.", es: "Se borró todo. Regresaste al paso 1."},

    "level-temperature": {en: "{value} °C", es: "{value} °C"},
    "level-ph": {en: "pH {value}", es: "pH {value}"},
    "variable-temperature": {en: "temperature", es: "temperatura"},
    "variable-ph": {en: "pH", es: "pH"},
    "axis-temperature": {en: "Temperature (°C)", es: "Temperatura (°C)"},
    "axis-ph": {en: "pH", es: "pH"},
    "axis-foam": {en: "Average foam height (mm)", es: "Altura promedio de la espuma (mm)"},
    "source-liver": {en: "liver extract", es: "extracto de hígado"},
    "source-potato": {en: "potato extract", es: "extracto de papa"},
    "ml": {en: "{ml} mL", es: "{ml} mL"},
    "ml-mm": {en: "{mm} mm", es: "{mm} mm"},
    "correct": {en: "Correct.", es: "Correcto."},
    "not-yet": {en: "Not yet. Try another answer.", es: "Todavía no. Prueba otra respuesta."},

    "hook-title": {en: "Why does peroxide fizz on a cut?", es: "¿Por qué el peróxido burbujea en una herida?"},
    "hook-intro": {en: "Hydrogen peroxide is a first aid liquid. In its bottle it sits still. Pour the same peroxide on a scrape and it foams.", es: "El peróxido de hidrógeno es un líquido de primeros auxilios. En su frasco no pasa nada. Si viertes el mismo peróxido en un raspón, hace espuma."},
    "hook-figure": {en: "A bottle of hydrogen peroxide with no bubbles, next to a scraped knee", es: "Un frasco de peróxido de hidrógeno sin burbujas, junto a una rodilla raspada"},
    "hook-bottle": {en: "In the bottle", es: "En el frasco"},
    "hook-scrape": {en: "On a scrape", es: "En un raspón"},
    "hook-no-bubbles": {en: "No bubbles", es: "Sin burbujas"},
    "hook-before": {en: "Tap Pour to test it", es: "Toca Verter para probar"},
    "hook-foam": {en: "Foam!", es: "¡Espuma!"},
    "hook-pour": {en: "Pour peroxide on the scrape", es: "Verter peróxido en el raspón"},
    "hook-pour-again": {en: "Pour again", es: "Verter otra vez"},
    "hook-observed": {en: "Observation: the peroxide foams on the scrape. The same peroxide in the bottle has no bubbles.", es: "Observación: el peróxido hace espuma en el raspón. El mismo peróxido en el frasco no tiene burbujas."},
    "hook-predict": {en: "Predict: why does the peroxide fizz on the scrape but not in the bottle?", es: "Predice: ¿por qué el peróxido burbujea en el raspón pero no en el frasco?"},
    "hook-choice-enzyme": {en: "Something in our cells speeds up the breakdown of peroxide.", es: "Algo en nuestras células acelera la descomposición del peróxido."},
    "hook-choice-air": {en: "Air in the cut reacts with the peroxide.", es: "El aire de la herida reacciona con el peróxido."},
    "hook-choice-heat": {en: "Body heat boils the peroxide.", es: "El calor del cuerpo hace hervir el peróxido."},
    "hook-choice-germs": {en: "Germs in the cut make the gas.", es: "Los microbios de la herida producen el gas."},
    "hook-saved": {en: "Prediction saved. You will test this idea in the lab.", es: "Predicción guardada. Pondrás a prueba esta idea en el laboratorio."},
    "hook-science": {en: "Your cells make an enzyme called catalase. An enzyme is a protein that speeds up a reaction without being used up. Catalase breaks hydrogen peroxide (the substrate) into water and oxygen gas. The oxygen makes the foam.", es: "Tus células producen una enzima llamada catalasa. Una enzima es una proteína que acelera una reacción sin gastarse. La catalasa descompone el peróxido de hidrógeno (el sustrato) en agua y oxígeno gaseoso. El oxígeno forma la espuma."},
    "hook-equation": {en: "2 H₂O₂ → 2 H₂O + O₂", es: "2 H₂O₂ → 2 H₂O + O₂"},
    "hook-question": {en: "Your question for this lab: what conditions make catalase work best?", es: "Tu pregunta para este laboratorio: ¿qué condiciones hacen que la catalasa funcione mejor?"},

    "bench-title": {en: "Set up a fair test", es: "Prepara una prueba justa"},
    "bench-intro": {en: "Choose one variable to change. Every other condition must stay the same in all 5 tubes.", es: "Elige una variable para cambiar. Todas las demás condiciones deben ser iguales en los 5 tubos."},
    "bench-variable": {en: "Which variable will you test?", es: "¿Qué variable vas a probar?"},
    "bench-variable-temperature": {en: "Temperature: 0, 20, 37, 55 and 80 °C", es: "Temperatura: 0, 20, 37, 55 y 80 °C"},
    "bench-variable-ph": {en: "pH: 3, 5, 7, 9 and 11", es: "pH: 3, 5, 7, 9 y 11"},
    "bench-variable-chosen": {en: "You are testing {variable}.", es: "Estás probando la variable {variable}."},
    "bench-choose-first": {en: "Choose a variable to see the test tube rack.", es: "Elige una variable para ver la gradilla de tubos de ensayo."},
    "bench-source": {en: "Catalase source (the same for all 5 tubes)", es: "Fuente de catalasa (la misma para los 5 tubos)"},
    "bench-predict": {en: "Predict: at which {variable} will catalase make the most foam?", es: "Predice: ¿con qué valor de {variable} hará más espuma la catalasa?"},
    "bench-predict-saved": {en: "Prediction saved: {level}.", es: "Predicción guardada: {level}."},
    "bench-tool": {en: "Choose a tool, then tap a tube to use it", es: "Elige una herramienta y luego toca un tubo para usarla"},
    "tool-extract": {en: "Dropper: +1 mL {source}", es: "Gotero: +1 mL de {source}"},
    "tool-peroxide": {en: "Dropper: +1 mL hydrogen peroxide", es: "Gotero: +1 mL de peróxido de hidrógeno"},
    "tool-bath": {en: "Water bath", es: "Baño de agua"},
    "tool-buffer": {en: "pH buffer", es: "Solución amortiguadora de pH"},
    "tool-empty": {en: "Empty the tube", es: "Vaciar el tubo"},
    "tool-bath-level": {en: "Water bath at {level}", es: "Baño de agua a {level}"},
    "tool-buffer-level": {en: "Buffer at {level}", es: "Amortiguador a {level}"},
    "bench-bath-level": {en: "Water bath temperature", es: "Temperatura del baño de agua"},
    "bench-buffer-level": {en: "Buffer pH", es: "pH del amortiguador"},
    "bench-tap-hint": {en: "Tool in your hand: {tool}. Tap a tube.", es: "Herramienta en tu mano: {tool}. Toca un tubo."},
    "rack-label": {en: "Test tube rack", es: "Gradilla de tubos de ensayo"},
    "tube-number": {en: "Tube {number}", es: "Tubo {number}"},
    "tube-extract": {en: "Extract {ml} mL", es: "Extracto {ml} mL"},
    "tube-peroxide": {en: "Peroxide {ml} mL", es: "Peróxido {ml} mL"},
    "tube-full": {en: "Tube {number} already has {max} mL. That is the most a dropper amount can be.", es: "El tubo {number} ya tiene {max} mL. Es la cantidad máxima."},
    "tube-added-extract": {en: "Tube {number} now has {ml} mL {source}.", es: "El tubo {number} ahora tiene {ml} mL de {source}."},
    "tube-added-peroxide": {en: "Tube {number} now has {ml} mL hydrogen peroxide.", es: "El tubo {number} ahora tiene {ml} mL de peróxido de hidrógeno."},
    "tube-bath": {en: "Tube {number} is in the water bath at {level}.", es: "El tubo {number} está en el baño de agua a {level}."},
    "tube-buffer": {en: "Tube {number} has buffer at {level}.", es: "El tubo {number} tiene amortiguador a {level}."},
    "tube-emptied": {en: "Tube {number} is empty.", es: "El tubo {number} está vacío."},
    "tube-value": {en: "tube {number}: {value}", es: "tubo {number}: {value}"},
    "bench-check": {en: "Check my setup", es: "Revisar mi preparación"},
    "bench-need-prediction": {en: "Make your prediction above before you run the test.", es: "Haz tu predicción arriba antes de hacer la prueba."},
    "fair-yes": {en: "Fair test! Only the {variable} changes.", es: "¡Prueba justa! Solo cambia la variable {variable}."},
    "fair-yes-detail": {en: "Every tube has the same {kept}. Now any difference in foam comes from the variable you changed.", es: "Todos los tubos tienen lo mismo: {kept}. Ahora cualquier diferencia en la espuma viene de la variable que cambiaste."},
    "fair-not-yet": {en: "Not a fair test yet. Fix these, then check again:", es: "Todavía no es una prueba justa. Corrige esto y vuelve a revisar:"},
    "fair-not-yet-count": {en: "Not a fair test yet. {count} things to fix.", es: "Todavía no es una prueba justa. Hay {count} cosas por corregir."},
    "issue-no-variable": {en: "Choose a variable to test first.", es: "Primero elige una variable para probar."},
    "issue-missing-extract": {en: "Tubes {tubes} have no {source}.", es: "Los tubos {tubes} no tienen {source}."},
    "issue-missing-peroxide": {en: "Tubes {tubes} have no hydrogen peroxide.", es: "Los tubos {tubes} no tienen peróxido de hidrógeno."},
    "issue-unequal-extract": {en: "The amounts of {source} are different ({values}).", es: "Las cantidades de {source} son diferentes ({values})."},
    "issue-unequal-peroxide": {en: "The amounts of hydrogen peroxide are different ({values}).", es: "Las cantidades de peróxido de hidrógeno son diferentes ({values})."},
    "issue-control-changed": {en: "The {other} is not the same in every tube ({values}).", es: "El valor de {other} no es igual en todos los tubos ({values})."},
    "issue-repeated-level": {en: "Tubes {tubes} have the same {variable}. Still missing: {missing}.", es: "Los tubos {tubes} tienen el mismo valor de {variable}. Todavía falta: {missing}."},
    "why-missing-extract": {en: "Every tube needs the enzyme, or there is nothing to compare.", es: "Cada tubo necesita la enzima; si no, no hay nada que comparar."},
    "why-missing-peroxide": {en: "Every tube needs the substrate for the enzyme to act on.", es: "Cada tubo necesita el sustrato sobre el que actúa la enzima."},
    "why-unequal-extract": {en: "A tube with more enzyme could make more foam for that reason alone. Use the same amount in every tube.", es: "Un tubo con más enzima podría hacer más espuma solo por eso. Usa la misma cantidad en todos los tubos."},
    "why-unequal-peroxide": {en: "A tube with more substrate can make more oxygen. Use the same amount in every tube.", es: "Un tubo con más sustrato puede producir más oxígeno. Usa la misma cantidad en todos los tubos."},
    "why-control-changed": {en: "You are testing {variable}. If two things change, you cannot tell which one caused the difference.", es: "Estás probando la variable {variable}. Si cambian dos cosas, no puedes saber cuál causó la diferencia."},
    "why-repeated-level": {en: "Give each tube a different {variable} so you test all five.", es: "Dale a cada tubo un valor diferente de {variable} para probar los cinco."},
    "kept-list": {en: "{extract} mL {source}, {peroxide} mL hydrogen peroxide, {other}", es: "{extract} mL de {source}, {peroxide} mL de peróxido de hidrógeno, {other}"},
    "bench-locked": {en: "Your setup is locked because you have trial data. Changing it now would mix two different experiments.", es: "Tu preparación está bloqueada porque ya tienes datos de ensayos. Cambiarla ahora mezclaría dos experimentos diferentes."},
    "bench-change": {en: "Change my setup", es: "Cambiar mi preparación"},
    "bench-change-confirm": {en: "Changing the setup clears your {variable} trials. Your other data stays.", es: "Cambiar la preparación borra tus ensayos de {variable}. Tus otros datos se conservan."},
    "bench-change-yes": {en: "Clear these trials and change setup", es: "Borrar estos ensayos y cambiar la preparación"},
    "bench-change-no": {en: "Keep my trials", es: "Conservar mis ensayos"},
    "bench-cleared": {en: "Trials cleared. You can change the setup now.", es: "Ensayos borrados. Ya puedes cambiar la preparación."},

    "run-gate": {en: "First set up a fair test on the bench and make your prediction.", es: "Primero prepara una prueba justa en la mesa de trabajo y haz tu predicción."},
    "run-title": {en: "Run trial {trial} of {total}", es: "Ensayo {trial} de {total}"},
    "run-kept": {en: "Testing {variable}. Kept the same: {kept}.", es: "Se prueba la variable {variable}. Se mantiene igual: {kept}."},
    "run-figure": {en: "Five test tubes in water baths. Foam rises as oxygen forms. Each tube is labeled with its {variable}.", es: "Cinco tubos de ensayo en baños de agua. La espuma sube a medida que se forma oxígeno. Cada tubo indica su valor de {variable}."},
    "run-progress": {en: "Timer progress", es: "Avance del temporizador"},
    "run-clock": {en: "Time: {seconds} s of {total} s (10× speed)", es: "Tiempo: {seconds} s de {total} s (velocidad 10×)"},
    "run-start": {en: "Start trial {trial}: 60 s timer", es: "Iniciar el ensayo {trial}: temporizador de 60 s"},
    "run-skip": {en: "Skip to 60 s", es: "Saltar a 60 s"},
    "run-started": {en: "Trial {trial} started. Oxygen bubbles are forming.", es: "Comenzó el ensayo {trial}. Se están formando burbujas de oxígeno."},
    "run-finished": {en: "Time is up. Measure the foam in each tube.", es: "Se acabó el tiempo. Mide la espuma de cada tubo."},
    "run-trial-done": {en: "Trial {trial} is recorded. Run {left} more for a better average.", es: "El ensayo {trial} quedó registrado. Haz {left} más para obtener un mejor promedio."},
    "run-trial-done-short": {en: "Trial {trial} is complete.", es: "El ensayo {trial} está completo."},
    "run-all-done": {en: "All 3 trials are recorded. Go graph your averages.", es: "Los 3 ensayos quedaron registrados. Ahora grafica tus promedios."},
    "measure-title": {en: "Measure the foam", es: "Mide la espuma"},
    "measure-intro": {en: "Drag the blue marker, or tap the ruler, to line it up with the top of the foam. Zero is at the liquid. Then record your reading.", es: "Arrastra el marcador azul, o toca la regla, para alinearlo con la parte de arriba de la espuma. El cero está en el líquido. Luego registra tu lectura."},
    "measure-pick": {en: "Choose a tube to measure", es: "Elige un tubo para medir"},
    "measure-figure": {en: "Tube {number} up close with a millimeter ruler", es: "Acercamiento del tubo {number} con una regla en milímetros"},
    "marker-label": {en: "Ruler marker for tube {number}", es: "Marcador de la regla del tubo {number}"},
    "measure-reading": {en: "Your reading: {mm} mm", es: "Tu lectura: {mm} mm"},
    "measure-up": {en: "Up 1 mm", es: "Subir 1 mm"},
    "measure-down": {en: "Down 1 mm", es: "Bajar 1 mm"},
    "measure-record": {en: "Record reading", es: "Registrar lectura"},
    "measure-ok": {en: "{mm} mm recorded for {level}.", es: "Se registraron {mm} mm para {level}."},
    "measure-low": {en: "A little low. Move the marker up to the very top of the foam.", es: "Un poco bajo. Sube el marcador hasta la parte más alta de la espuma."},
    "measure-high": {en: "A little high. Move the marker down to the top of the foam.", es: "Un poco alto. Baja el marcador hasta la parte de arriba de la espuma."},
    "measure-hint": {en: "Hint: the top of the foam is between {low} and {high} mm.", es: "Pista: la parte de arriba de la espuma está entre {low} y {high} mm."},
    "table-caption": {en: "Foam height (mm) for each {variable}", es: "Altura de la espuma (mm) para cada valor de {variable}"},
    "table-trial": {en: "Trial {trial}", es: "Ensayo {trial}"},
    "table-average": {en: "Average", es: "Promedio"},
    "copy-trial": {en: "Trial {trial} (mm)", es: "Ensayo {trial} (mm)"},
    "copy-average": {en: "Average (mm)", es: "Promedio (mm)"},
    "table-note": {en: "A dot (·) means not measured yet. The average uses the trials you have finished.", es: "Un punto (·) significa que todavía no se mide. El promedio usa los ensayos que ya terminaste."},

    "graph-title": {en: "Graph your results", es: "Grafica tus resultados"},
    "graph-gate": {en: "Finish at least one full trial first.", es: "Primero termina al menos un ensayo completo."},
    "graph-step-1": {en: "Drag each point up to its average from the table. You can also use the arrow keys.", es: "Arrastra cada punto hasta su promedio de la tabla. También puedes usar las flechas del teclado."},
    "graph-step-2": {en: "Check your points.", es: "Revisa tus puntos."},
    "graph-step-3": {en: "Choose the line that best shows the trend.", es: "Elige la línea que mejor muestra la tendencia."},
    "graph-step-4": {en: "Mark the optimum.", es: "Marca el óptimo."},
    "graph-figure": {en: "Graph of average foam height versus {variable}", es: "Gráfica de la altura promedio de la espuma contra la variable {variable}"},
    "graph-my-prediction": {en: "My prediction", es: "Mi predicción"},
    "graph-optimum-label": {en: "Optimum", es: "Óptimo"},
    "graph-legend": {en: "Key: dashed purple line = your prediction. Star = the optimum you marked. ✓ = point placed correctly.", es: "Simbología: línea morada discontinua = tu predicción. Estrella = el óptimo que marcaste. ✓ = punto bien colocado."},
    "point-label": {en: "Point for {level}", es: "Punto para {level}"},
    "graph-check": {en: "Check my points", es: "Revisar mis puntos"},
    "graph-right": {en: "All points match your averages.", es: "Todos los puntos coinciden con tus promedios."},
    "graph-wrong": {en: "{right} of {total} points match. Move the points marked ✗: {levels}.", es: "Coinciden {right} de {total} puntos. Mueve los puntos marcados con ✗: {levels}."},
    "curve-question": {en: "Which line best shows how catalase activity changes?", es: "¿Qué línea muestra mejor cómo cambia la actividad de la catalasa?"},
    "curve-dots": {en: "Zigzag: connect the dots with straight pieces", es: "Zigzag: unir los puntos con segmentos rectos"},
    "curve-straight": {en: "One straight line of best fit", es: "Una sola línea recta de mejor ajuste"},
    "curve-smooth": {en: "A smooth curve that rises and falls", es: "Una curva suave que sube y baja"},
    "curve-feedback-dots": {en: "Close, but enzyme activity changes smoothly between the values you tested, not in sharp corners.", es: "Casi, pero la actividad de la enzima cambia de forma suave entre los valores que probaste, no con esquinas marcadas."},
    "curve-feedback-straight": {en: "A straight line misses the peak. The data goes up and then down.", es: "Una línea recta no muestra el pico. Los datos suben y luego bajan."},
    "curve-feedback-smooth": {en: "Yes. A smooth curve shows the rise, the peak and the drop.", es: "Sí. Una curva suave muestra la subida, el pico y la caída."},
    "optimum-question": {en: "Mark the optimum: at which {variable} is your curve highest?", es: "Marca el óptimo: ¿con qué valor de {variable} está más alta tu curva?"},
    "optimum-right": {en: "Yes. The optimum in your data is {level}.", es: "Sí. El óptimo en tus datos es {level}."},
    "optimum-wrong": {en: "Look for the highest point on your graph. That {variable} is the optimum.", es: "Busca el punto más alto de tu gráfica. Ese valor de {variable} es el óptimo."},
    "optimum-matched": {en: "It matches your prediction of {prediction}.", es: "Coincide con tu predicción de {prediction}."},
    "optimum-differs": {en: "Your prediction was {prediction}. Scientists change their ideas when the evidence shows something new.", es: "Tu predicción fue {prediction}. Los científicos cambian sus ideas cuando la evidencia muestra algo nuevo."},

    "zoom-title": {en: "Zoom in: the enzyme and its substrate", es: "Acercamiento: la enzima y su sustrato"},
    "zoom-intro": {en: "Catalase is a protein folded into a shape. Its active site is a pocket that fits hydrogen peroxide, its substrate. Choose a condition to see what happens.", es: "La catalasa es una proteína plegada con una forma. Su sitio activo es un hueco donde encaja el peróxido de hidrógeno, su sustrato. Elige una condición para ver qué pasa."},
    "zoom-choose": {en: "Condition", es: "Condición"},
    "zoom-optimum": {en: "37 °C, pH 7 (optimum)", es: "37 °C, pH 7 (óptimo)"},
    "zoom-cold": {en: "0 °C (cold)", es: "0 °C (frío)"},
    "zoom-hot": {en: "80 °C (too hot)", es: "80 °C (demasiado caliente)"},
    "zoom-acid": {en: "pH 3 (too acidic)", es: "pH 3 (demasiado ácido)"},
    "zoom-base": {en: "pH 11 (too basic)", es: "pH 11 (demasiado básico)"},
    "zoom-figure": {en: "A catalase enzyme with an active site. Hydrogen peroxide molecules move around it.", es: "Una enzima catalasa con un sitio activo. Las moléculas de peróxido de hidrógeno se mueven a su alrededor."},
    "zoom-enzyme": {en: "Catalase", es: "Catalasa"},
    "zoom-active-site": {en: "Active site", es: "Sitio activo"},
    "zoom-no-fit": {en: "Does not fit", es: "No encaja"},
    "zoom-pause": {en: "Pause animation", es: "Pausar animación"},
    "zoom-play": {en: "Play animation", es: "Reproducir animación"},
    "zoom-reduced": {en: "Animation starts paused because your device asks for reduced motion. The picture shows the key idea.", es: "La animación empieza en pausa porque tu dispositivo pide reducir el movimiento. La imagen muestra la idea principal."},
    "zoom-count": {en: "Reactions so far: {count}", es: "Reacciones hasta ahora: {count}"},
    "zoom-status-working": {en: "✓ The substrate fits the active site.", es: "✓ El sustrato encaja en el sitio activo."},
    "zoom-status-cold": {en: "✓ It still fits, but molecules move slowly.", es: "✓ Todavía encaja, pero las moléculas se mueven despacio."},
    "zoom-status-changing": {en: "The active site is changing shape.", es: "El sitio activo está cambiando de forma."},
    "zoom-status-denatured": {en: "✗ Denatured: the active site lost its shape.", es: "✗ Desnaturalizada: el sitio activo perdió su forma."},
    "zoom-caption-optimum": {en: "At the optimum, the active site has its exact shape. Molecules move fast enough to meet often, and each hydrogen peroxide fits, so the enzyme makes water and oxygen quickly.", es: "En el óptimo, el sitio activo tiene su forma exacta. Las moléculas se mueven lo bastante rápido para encontrarse seguido, y cada molécula de peróxido de hidrógeno encaja, así que la enzima produce agua y oxígeno rápidamente."},
    "zoom-caption-cold": {en: "When it is cold, molecules move slowly, so the substrate reaches the active site less often. The shape is not damaged. Warm it up and the enzyme works faster again.", es: "Cuando hace frío, las moléculas se mueven despacio, así que el sustrato llega al sitio activo con menos frecuencia. La forma no se daña. Si se calienta, la enzima vuelve a trabajar más rápido."},
    "zoom-caption-hot": {en: "Too much heat shakes the protein so hard that the bonds holding its folded shape break. The active site changes shape (denatures), so the substrate no longer fits. Cooling it down does not fix it.", es: "Demasiado calor sacude tanto la proteína que se rompen los enlaces que mantienen su forma plegada. El sitio activo cambia de forma (se desnaturaliza), así que el sustrato ya no encaja. Enfriarla no la arregla."},
    "zoom-caption-acid": {en: "Strong acid changes the charges on the protein. The folded shape comes apart, the active site loses its shape and the substrate no longer fits.", es: "Un ácido fuerte cambia las cargas de la proteína. La forma plegada se deshace, el sitio activo pierde su forma y el sustrato ya no encaja."},
    "zoom-caption-base": {en: "Strong base also changes the charges on the protein. The active site loses its shape, so the enzyme stops working.", es: "Una base fuerte también cambia las cargas de la proteína. El sitio activo pierde su forma, así que la enzima deja de funcionar."},
    "legend-enzyme": {en: "Enzyme (catalase), a folded protein", es: "Enzima (catalasa), una proteína plegada"},
    "legend-site": {en: "Active site: the pocket where the substrate fits", es: "Sitio activo: el hueco donde encaja el sustrato"},
    "legend-substrate": {en: "Substrate: hydrogen peroxide (H₂O₂)", es: "Sustrato: peróxido de hidrógeno (H₂O₂)"},
    "legend-water": {en: "Product: water (H₂O)", es: "Producto: agua (H₂O)"},
    "legend-oxygen": {en: "Product: oxygen gas (O₂), the bubbles", es: "Producto: oxígeno gaseoso (O₂), las burbujas"},

    "check-title": {en: "Check your understanding", es: "Comprueba lo que aprendiste"},
    "check-intro": {en: "Tap an answer. You get feedback right away, and you can try again.", es: "Toca una respuesta. Recibes retroalimentación de inmediato y puedes volver a intentarlo."},
    "check-score": {en: "Correct so far: {score} of {total}", es: "Correctas hasta ahora: {score} de {total}"},
    "question-number": {en: "Question {number} of {total}", es: "Pregunta {number} de {total}"},
    "q1": {en: "This graph shows a different enzyme. What is its optimum temperature?", es: "Esta gráfica muestra otra enzima. ¿Cuál es su temperatura óptima?"},
    "q1-figure": {en: "Graph of enzyme activity versus temperature. Activity rises from 10 to 40 °C, then falls at 55 and 70 °C.", es: "Gráfica de la actividad de una enzima contra la temperatura. La actividad sube de 10 a 40 °C y luego baja a 55 y 70 °C."},
    "q1-axis": {en: "Activity (bubbles per minute)", es: "Actividad (burbujas por minuto)"},
    "q1-table": {en: "Data for the graph", es: "Datos de la gráfica"},
    "q1-why": {en: "The optimum is where the curve is highest: 40 °C. Activity is lower on both sides.", es: "El óptimo es donde la curva está más alta: 40 °C. La actividad es menor de ambos lados."},
    "q1-hint": {en: "Find the highest point on the curve, then read straight down to the temperature axis.", es: "Busca el punto más alto de la curva y luego baja en línea recta hasta el eje de temperatura."},
    "q2": {en: "Cold slows catalase down but does not destroy it. Why?", es: "El frío hace más lenta a la catalasa pero no la destruye. ¿Por qué?"},
    "q2-a": {en: "Molecules move slowly, so enzyme and substrate meet less often. The active site keeps its shape.", es: "Las moléculas se mueven despacio, así que la enzima y el sustrato se encuentran con menos frecuencia. El sitio activo conserva su forma."},
    "q2-b": {en: "Cold changes the shape of the active site forever.", es: "El frío cambia la forma del sitio activo para siempre."},
    "q2-c": {en: "Cold turns the peroxide into ice, so nothing can happen.", es: "El frío convierte el peróxido en hielo, así que no puede pasar nada."},
    "q2-d": {en: "Enzymes only work above 37 °C.", es: "Las enzimas solo funcionan arriba de 37 °C."},
    "q2-why": {en: "Cold molecules have less energy and collide less often. The enzyme is not damaged, so it speeds up again when it warms.", es: "Las moléculas frías tienen menos energía y chocan con menos frecuencia. La enzima no se daña, así que vuelve a acelerar cuando se calienta."},
    "q2-hint": {en: "Think about how fast molecules move when they are cold. Does cold break the enzyme?", es: "Piensa en qué tan rápido se mueven las moléculas cuando están frías. ¿El frío rompe la enzima?"},
    "q3": {en: "A student drops boiled liver into hydrogen peroxide. There is no fizzing, even after the liver cools. Why?", es: "Un estudiante pone hígado hervido en peróxido de hidrógeno. No burbujea, ni siquiera después de que el hígado se enfría. ¿Por qué?"},
    "q3-a": {en: "Boiling washed the peroxide out of the tube.", es: "Hervir sacó el peróxido del tubo."},
    "q3-b": {en: "Heat denatured the catalase. Its active site lost its shape, so peroxide no longer fits.", es: "El calor desnaturalizó la catalasa. Su sitio activo perdió su forma, así que el peróxido ya no encaja."},
    "q3-c": {en: "Boiled liver has no cells left.", es: "El hígado hervido ya no tiene células."},
    "q3-d": {en: "The liver is still too warm to react.", es: "El hígado todavía está demasiado caliente para reaccionar."},
    "q3-why": {en: "High heat breaks the bonds that hold the enzyme's folded shape. The change is permanent, so cooling does not bring the active site back.", es: "El calor alto rompe los enlaces que mantienen la forma plegada de la enzima. El cambio es permanente, así que enfriarla no recupera el sitio activo."},
    "q3-hint": {en: "Compare this with the cold tube. What did very high heat do to the active site in the zoom view?", es: "Compáralo con el tubo frío. ¿Qué le hizo el calor muy alto al sitio activo en el acercamiento?"},
    "q4": {en: "Three students tested temperature. Which setup is NOT a fair test?", es: "Tres estudiantes probaron la temperatura. ¿Qué preparación NO es una prueba justa?"},
    "q4-setup": {en: "Setup {letter}", es: "Preparación {letter}"},
    "q4-setup-a": {en: "Tubes at 0, 20, 37, 55 and 80 °C | pH 7 in every tube | 2 mL liver extract in every tube | 2 mL peroxide in every tube", es: "Tubos a 0, 20, 37, 55 y 80 °C | pH 7 en todos los tubos | 2 mL de extracto de hígado en todos los tubos | 2 mL de peróxido en todos los tubos"},
    "q4-setup-b": {en: "Tubes at 0, 20, 37, 55 and 80 °C | pH 7 in every tube | 1, 2, 2, 3 and 2 mL liver extract | 2 mL peroxide in every tube", es: "Tubos a 0, 20, 37, 55 y 80 °C | pH 7 en todos los tubos | 1, 2, 2, 3 y 2 mL de extracto de hígado | 2 mL de peróxido en todos los tubos"},
    "q4-setup-c": {en: "Tubes at 0, 20, 37, 55 and 80 °C | pH 9 in every tube | 3 mL liver extract in every tube | 3 mL peroxide in every tube", es: "Tubos a 0, 20, 37, 55 y 80 °C | pH 9 en todos los tubos | 3 mL de extracto de hígado en todos los tubos | 3 mL de peróxido en todos los tubos"},
    "q4-a": {en: "Setup A", es: "Preparación A"},
    "q4-b": {en: "Setup B", es: "Preparación B"},
    "q4-c": {en: "Setup C", es: "Preparación C"},
    "q4-why": {en: "Setup B gives some tubes more enzyme than others, so you cannot tell if temperature or the extract amount caused the difference. Setup C uses different amounts than A, but every tube in C is the same, so C is still fair.", es: "La preparación B les pone más enzima a unos tubos que a otros, así que no puedes saber si la diferencia la causó la temperatura o la cantidad de extracto. La preparación C usa cantidades distintas a las de A, pero todos los tubos de C son iguales, así que C sigue siendo justa."},
    "q4-hint": {en: "Look inside each setup. Is everything except temperature the same in all of its tubes?", es: "Revisa cada preparación por dentro. ¿Todo, excepto la temperatura, es igual en todos sus tubos?"},

    "copy-heading": {en: "Copy my data", es: "Copiar mis datos"},
    "copy-gate": {en: "Run at least one trial to have data to copy.", es: "Haz al menos un ensayo para tener datos que copiar."},
    "copy-intro": {en: "Copy your data table, predictions and optimum, then paste into Google Docs or Sheets. Three sentence starters come with it for your conclusion.", es: "Copia tu tabla de datos, tus predicciones y el óptimo, y luego pégalos en Documentos o Hojas de cálculo de Google. Incluye tres inicios de oración para tu conclusión."},
    "copy-button": {en: "Copy my data", es: "Copiar mis datos"},
    "copy-done": {en: "Copied. Paste it into your document or spreadsheet.", es: "Copiado. Pégalo en tu documento u hoja de cálculo."},
    "copy-fallback": {en: "Your data is selected below. Press Ctrl+C, or Command+C on a Mac, to copy it.", es: "Tus datos están seleccionados abajo. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos."},
    "copy-text-label": {en: "Your data, ready to copy", es: "Tus datos, listos para copiar"},
    "copy-title": {en: "Enzyme Activity Lab: catalase and {variable}", es: "Laboratorio de actividad enzimática: catalasa y {variable}"},
    "copy-variable": {en: "Variable tested", es: "Variable probada"},
    "copy-kept": {en: "Kept the same", es: "Se mantuvo igual"},
    "copy-hook": {en: "My hook prediction", es: "Mi predicción del fenómeno"},
    "copy-predicted": {en: "My predicted optimum", es: "Mi óptimo predicho"},
    "copy-measured": {en: "Optimum from my data", es: "Óptimo según mis datos"},
    "copy-from-data": {en: "{level} (highest average, not yet marked on the graph)", es: "{level} (promedio más alto, todavía sin marcar en la gráfica)"},
    "copy-not-chosen": {en: "not chosen yet", es: "todavía sin elegir"},
    "copy-starters": {en: "Conclusion sentence starters", es: "Inicios de oración para la conclusión"},
    "starter-1": {en: "Catalase worked best at ____, where the average foam height was ____ mm.", es: "La catalasa funcionó mejor con ____, donde la altura promedio de la espuma fue de ____ mm."},
    "starter-2": {en: "When the {variable} was far from the optimum, the foam height ____ because the active site ____.", es: "Cuando el valor de {variable} estuvo lejos del óptimo, la altura de la espuma ____ porque el sitio activo ____."},
    "starter-3": {en: "My test was fair because I changed only the {variable} and kept ____ the same.", es: "Mi prueba fue justa porque solo cambié la variable {variable} y mantuve ____ igual."}
  };
  function fill(text, values) {
    return text.replace(/\{(\w+)\}/g, (match, key) => values && values[key] !== undefined ? values[key] : match);
  }
  function language(search, enabled) {
    const params = new URLSearchParams(search);
    return params.get("lang") === "es" && (enabled || params.get("es-review") === "1") ? "es" : "en";
  }
  const api = {SPANISH_ENABLED, STRINGS, fill, language};
  if (typeof module !== "undefined") module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="enzyme-lab"]');
  if (!root) return;
  const lang = language(location.search, SPANISH_ENABLED);
  api.lang = lang;
  api.t = function (key, values) {
    const entry = STRINGS[key];
    if (!entry) {
      // Never shown to students: a test hook that lists missing keys.
      root.setAttribute("data-zsa-ez-missing", ((root.getAttribute("data-zsa-ez-missing") || "") + " " + key).trim());
      return key;
    }
    return fill(entry[lang] || entry.en, values);
  };
  // Static markup carries data-i18n (text) and data-i18n-label (aria-label) keys.
  document.documentElement.lang = lang === "es" ? "es-MX" : "en";
  document.title = api.t("title") + " | ZornScience";
  // The shared language module swaps the search description and canonical link for a Spanish page.
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: shared => { if (shared.head) shared.head(lang); }}}));
  root.querySelectorAll("[data-i18n]").forEach(node => { node.textContent = api.t(node.getAttribute("data-i18n")); });
  root.querySelectorAll("[data-i18n-label]").forEach(node => { node.setAttribute("aria-label", api.t(node.getAttribute("data-i18n-label"))); });
  // Lesson and share links keep the language once Spanish is enabled.
  if (SPANISH_ENABLED) {
    const host = root.querySelector("[data-zsa-header-tools]");
    const nav = document.createElement("nav");
    nav.className = "zsa-languages"; nav.setAttribute("data-zsa-chrome", ""); nav.setAttribute("aria-label", "Idioma / Language");
    ["en", "es"].forEach(code => {
      const a = document.createElement("a");
      const url = new URL(location.href);
      if (code === "es") url.searchParams.set("lang", "es"); else url.searchParams.delete("lang");
      a.href = url.href; a.className = "zsa-btn"; a.textContent = code.toUpperCase();
      a.lang = code === "es" ? "es-MX" : "en";
      a.setAttribute("aria-label", code === "es" ? "ES Español" : "EN English");
      if (code === lang) a.setAttribute("aria-current", "true");
      nav.append(a);
    });
    nav.hidden = root.classList.contains("zsa--embedded");
    if (host) host.append(nav);
  }
  root.addEventListener("enzyme-i18n", event => event.detail.receive(api));
}());
