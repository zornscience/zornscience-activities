(function () {
  "use strict";
  // Calorimetry & Enthalpy Lab: every English string with its Mexican Spanish translation, for ../shared/zsa-i18n.js.
  // English is the default and the fallback. Formulas, numbers, units and decimal points stay exactly as written.
  var copy = {title:"Calorimetry & Enthalpy Lab", es:{
  // Header, instructions and share
  "Calorimetry & Enthalpy Lab": "Laboratorio de calorimetría y entalpía",
  "ZornScience home": "Inicio de ZornScience",
  "Activity links": "Enlaces de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Close instructions": "Cerrar instrucciones",
  "Share a fresh lab. Your experiment settings and data are not included.": "Comparte el laboratorio desde cero. No se incluyen los ajustes ni los datos de tu experimento.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "More share options": "Más opciones para compartir",
  "Link copied.": "Enlace copiado.",
  "Link selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Enlace seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo.",
  "Share options opened.": "Se abrieron las opciones para compartir.",
  "Use Copy link or email instead.": "Usa Copiar enlace o el correo electrónico.",
  "Measure heat transfer with heated metals and acid-base neutralization, live temperature traces, and energy-balance calculations.": "Mide la transferencia de calor con metales calientes y una neutralización ácido-base, curvas de temperatura en tiempo real y cálculos de balance de energía.",
  "← All activities": "← Todas las actividades",
  "How to use this lab": "Guía para usar este laboratorio",
  "Choose an experiment, set the initial conditions, and measure how energy moves through an insulated calorimeter.": "Elige un experimento, ajusta las condiciones iniciales y mide cómo se mueve la energía en un calorímetro aislado.",
  "Measure a temperature change and apply q = mcΔT.": "Mide un cambio de temperatura y aplica q = mcΔT.",
  "Choose an experiment.": "Elige un experimento.",
  "Drop a heated metal into water, mix strong HCl and NaOH solutions, or pour hot water into cold water.": "Echa un metal caliente en agua, mezcla soluciones fuertes de HCl y NaOH o vierte agua caliente en agua fría.",
  "Set the conditions.": "Ajusta las condiciones.",
  "For metals, choose the material, mass and temperatures. For neutralization, choose each solution’s volume and concentration. Then pick a calorimeter: perfect insulation, or a real cup with or without a lid.": "Para los metales, elige el material, la masa y las temperaturas. Para la neutralización, elige el volumen y la concentración de cada solución. Luego elige un calorímetro: aislamiento perfecto, o un vaso real con o sin tapa.",
  "Start and observe.": "Inicia y observa.",
  "Follow the thermometer and temperature trace until thermal equilibrium is reached at 40 simulated seconds.": "Sigue el termómetro y la curva de temperatura hasta que se alcance el equilibrio térmico a los 40 segundos simulados.",
  "Calculate and compare.": "Calcula y compara.",
  "Use q = mcΔT and the energy balance to find specific heat or molar enthalpy. Change a setting to reset, then compare a new run. Pause or go directly to the final reading; complete your calculation before revealing the worked solution.": "Usa q = mcΔT y el balance de energía para encontrar el calor específico o la entalpía molar. Cambia una condición para reiniciar y luego compara un nuevo experimento. Pausa o ve directo a la lectura final. Termina tu cálculo antes de mostrar la solución paso a paso.",
  "Try unequal reactant amounts": "Prueba cantidades distintas de reactivos",
  "Mix 50 mL of 1 M HCl with 100 mL of 1 M NaOH. The acid limits water formation to 0.050 mol; compare the temperature rise with equal volumes.": "Mezcla 50 mL de HCl 1 M con 100 mL de NaOH 1 M. El ácido limita la formación de agua a 0.050 mol. Compara el aumento de temperatura con el de volúmenes iguales.",
  "Download your data as CSV or print the lab. This idealized model uses accelerated time for learning.": "Descarga tus datos como CSV o imprime el laboratorio. Este modelo idealizado acelera el tiempo para facilitar el aprendizaje.",
  "This lab requires JavaScript to run the simulation.": "Este laboratorio necesita JavaScript para ejecutar la simulación.",
  // Lab controls
  "Experiment": "Experimento",
  "Heated metal in water": "Metal caliente en agua",
  "Strong acid + strong base": "Ácido fuerte + base fuerte",
  "Metal": "Metal",
  "Copper": "Cobre",
  "Aluminum": "Aluminio",
  "Iron": "Hierro",
  "Metal mass (g)": "Masa del metal (g)",
  "Try a metal colder than the water to reverse heat flow. This liquid-water model is limited to 5 to 95 °C.": "Prueba un metal más frío que el agua para invertir el flujo de calor. Este modelo de agua líquida se limita de 5 a 95 °C.",
  "Initial metal temperature (°C)": "Temperatura inicial del metal (°C)",
  "Water mass (g)": "Masa del agua (g)",
  "HCl volume (mL)": "Volumen de HCl (mL)",
  "HCl concentration (M)": "Concentración de HCl (M)",
  "NaOH volume (mL)": "Volumen de NaOH (mL)",
  "NaOH concentration (M)": "Concentración de NaOH (M)",
  "Initial water / solution temperature (°C)": "Temperatura inicial del agua / solución (°C)",
  "Predict the water / solution temperature": "Predice la temperatura del agua / solución",
  "Optional prediction…": "Predicción opcional…",
  "It will rise": "Va a subir",
  "It will fall": "Va a bajar",
  "It will stay the same": "Va a quedar igual",
  "Place metal & start": "Coloca el metal e inicia",
  "Mix solutions & start": "Mezcla las soluciones e inicia",
  "Reset": "Reiniciar",
  "Pause": "Pausar",
  "Resume": "Reanudar",
  "Go to final reading": "Ir a la lectura final",
  "Enter valid values within the indicated input limits.": "Ingresa valores válidos dentro de los límites indicados.",
  // Calorimeter and graph
  "02 / FOLLOW THE ENERGY": "02 / SIGUE LA ENERGÍA",
  "Your calorimeter": "Tu calorímetro",
  "Enter temperature": "Ingresa la temperatura",
  "INSULATED COFFEE-CUP CALORIMETER": "CALORÍMETRO AISLADO DE VASO DE ESPUMA",
  "Insulated calorimeter with a metal sample and temperature probe": "Calorímetro aislado con una muestra de metal y una sonda de temperatura",
  "METAL SAMPLE": "MUESTRA DE METAL",
  "→ H₂O + heat": "→ H₂O + calor",
  "PROBE": "SONDA",
  "INSULATION": "AISLANTE",
  "WATER": "AGUA",
  "SOLUTION": "SOLUCIÓN",
  "Heated metal and water in an insulated calorimeter with a temperature probe reading {temp} degrees Celsius.": "Metal caliente y agua en un calorímetro aislado con una sonda de temperatura que marca {temp} grados Celsius.",
  "Acid-base solution in an insulated calorimeter with a temperature probe reading {temp} degrees Celsius.": "Solución ácido-base en un calorímetro aislado con una sonda de temperatura que marca {temp} grados Celsius.",
  "Heat flows from the hot metal into the water.": "El calor fluye del metal caliente al agua.",
  "The starting temperatures match: there is no net heat transfer.": "Las temperaturas iniciales son iguales: no hay transferencia neta de calor.",
  "The warmer metal cools as the water warms. Total energy is conserved.": "El metal, más caliente, se enfría mientras el agua se calienta. La energía total se conserva.",
  "The warmer water cools as the metal warms. Total energy is conserved.": "El agua, más caliente, se enfría mientras el metal se calienta. La energía total se conserva.",
  "Start the experiment to place the metal into the water. Heat flows from warmer to cooler.": "Inicia el experimento para colocar el metal en el agua. El calor fluye de lo más caliente a lo más frío.",
  "Neutralization releases heat into the surrounding solution.": "La neutralización libera calor hacia la solución que la rodea.",
  "03 / TEMPERATURE VS. TIME": "03 / TEMPERATURA VS. TIEMPO",
  "Temperature in degrees Celsius versus simulated time": "Temperatura en grados Celsius contra el tiempo simulado",
  "Temperature (°C) versus time.": "Temperatura (°C) contra tiempo.",
  "Simulated time (s)": "Tiempo simulado (s)",
  "{time} simulated s": "{time} s simulados",
  "Set up an experiment, then start the run.": "Prepara un experimento y luego inícialo.",
  "Collecting temperature data. Settings are held constant during this run; Reset stops it.": "Registrando datos de temperatura. Las condiciones se mantienen fijas durante este experimento. Reiniciar lo detiene.",
  "Run started. Watch the temperature change; pause or go directly to the final reading.": "El experimento comenzó. Observa cómo cambia la temperatura. Puedes pausar o ir directo a la lectura final.",
  "Run resumed.": "El experimento continúa.",
  "Run paused. Inspect the temperature, resume, or go to the final reading.": "Experimento en pausa. Revisa la temperatura, reanuda o ve a la lectura final.",
  "Thermal equilibrium reached. Use the measured values to calculate, then compare another trial.": "Se alcanzó el equilibrio térmico. Usa los valores medidos para calcular y luego compara otro ensayo.",
  // Energy balance
  "04 / CONNECT THE EVIDENCE": "04 / CONECTA LA EVIDENCIA",
  "Your energy balance": "Tu balance de energía",
  "Read the temperatures first, then calculate. Use ΔT = final − initial; a decrease gives negative q.": "Primero lee las temperaturas y luego calcula. Usa ΔT = final − inicial. Una disminución da un q negativo.",
  "Your calculated specific heat, J/(g·°C)": "Tu calor específico calculado, J/(g·°C)",
  "Your calculated ΔH of neutralization, kJ/mol H₂O": "Tu ΔH de neutralización calculado, kJ/mol H₂O",
  "Check calculation": "Revisar cálculo",
  "Show worked solution": "Mostrar la solución paso a paso",
  "The measured result and calculation appear when the temperatures stabilize.": "El resultado medido y el cálculo aparecen cuando las temperaturas se estabilizan.",
  "Complete a run, use the measured temperatures, then check your calculation.": "Completa un experimento, usa las temperaturas medidas y luego revisa tu cálculo.",
  "Your prediction is supported. {observation}": "Tu predicción se confirma. {observation}",
  "Revise your prediction using the measurements. {observation}": "Revisa tu predicción con las mediciones. {observation}",
  "Observed: {observation}": "Observación: {observation}",
  "No temperature change: the two materials began at the same temperature.": "No hay cambio de temperatura: los dos materiales empezaron a la misma temperatura.",
  "The water / solution warmed as it gained energy.": "El agua / solución se calentó al ganar energía.",
  "The water cooled as it transferred energy to the cooler metal.": "El agua se enfrió al transferir energía al metal más frío.",
  "Measured temperatures · °C": "Temperaturas medidas · °C",
  "Material": "Material",
  "Initial": "Inicial",
  "Final": "Final",
  "Water": "Agua",
  "Solution": "Solución",
  "The initial temperatures are equal: ΔT = 0 and q = 0 for both materials. These data cannot determine specific heat (the calculation would divide 0 by 0). Choose different starting temperatures and run again.": "Las temperaturas iniciales son iguales: ΔT = 0 y q = 0 para ambos materiales. Con estos datos no se puede determinar el calor específico (el cálculo dividiría 0 entre 0). Elige temperaturas iniciales distintas y repite el experimento.",
  "Use qwater = −qmetal. You can open the worked solution whenever you need it.": "Usa qagua = −qmetal. Puedes abrir la solución paso a paso cuando la necesites.",
  "Use the limiting reactant to find mol H₂O, and convert J to kJ. Include the reaction’s heat sign.": "Usa el reactivo limitante para encontrar los mol de H₂O y convierte J a kJ. Incluye el signo del calor de la reacción.",
  "ΔT = {delta} °C · qwater = {q} J": "ΔT = {delta} °C · qagua = {q} J",
  "ΔT = {delta} °C · qsolution = {q} J": "ΔT = {delta} °C · qsolución = {q} J",
  "Specific heat = {c} J/(g·°C)": "Calor específico = {c} J/(g·°C)",
  "qmetal = {q} J; qmetal + qwater = 0. Specific heat is positive even when the water cools.": "qmetal = {q} J; qmetal + qagua = 0. El calor específico es positivo aunque el agua se enfríe.",
  "H₂O formed = {n} mol (limiting reactant).": "H₂O formada = {n} mol (reactivo limitante).",
  "The solution gains heat; the reaction loses heat. ΔHreaction is negative.": "La solución gana calor y la reacción pierde calor. ΔHreacción es negativo.",
  "Enter a numerical answer first.": "Primero ingresa una respuesta numérica.",
  "Your calculation matches the energy balance (within 2% for rounding). Explain the sign and compare the two materials’ temperature changes.": "Tu cálculo coincide con el balance de energía (dentro de un 2% por redondeo). Explica el signo y compara los cambios de temperatura de los dos materiales.",
  "Specific heat is positive. The water and metal have opposite heat changes: qwater = −qmetal. Use each material’s own initial temperature.": "El calor específico es positivo. El agua y el metal tienen cambios de calor opuestos: qagua = −qmetal. Usa la temperatura inicial propia de cada material.",
  "Check the sign: the solution gains heat, so the reaction releases heat. ΔHreaction must be negative.": "Revisa el signo: la solución gana calor, así que la reacción libera calor. ΔHreacción debe ser negativo.",
  "Check your units: specific heat uses J/(g·°C); molar enthalpy uses kJ/mol. A factor of 1000 may be missing.": "Revisa tus unidades: el calor específico usa J/(g·°C) y la entalpía molar usa kJ/mol. Tal vez falta un factor de 1000.",
  "Use the water mass and 4.184 to find qwater, then divide by mmetal × (Tmetal,initial − Tfinal). Keep extra digits until the last step.": "Usa la masa del agua y 4.184 para encontrar qagua y luego divide entre mmetal × (Tmetal,inicial − Tfinal). Conserva dígitos extra hasta el último paso.",
  "Use qsolution = total solution mass × 4.184 × ΔT. Divide −q by the smaller number of moles of HCl or NaOH, then convert J to kJ.": "Usa qsolución = masa total de la solución × 4.184 × ΔT. Divide −q entre el menor número de moles de HCl o NaOH y luego convierte J a kJ.",
  // Model notes
  "Investigate & understand the model": "Investiga y comprende el modelo",
  "For metals: qwater = −qmetal, so cmetal = mwater × 4.184 × (Tf − Twater) / [mmetal × (Tmetal − Tf)]. Double the metal mass and compare ΔT.": "Para los metales: qagua = −qmetal, así que cmetal = magua × 4.184 × (Tf − Tagua) / [mmetal × (Tmetal − Tf)]. Duplica la masa del metal y compara ΔT.",
  "For neutralization: H⁺ + OH⁻ → H₂O. qsolution = m × 4.184 × ΔT; ΔH = −qsolution / mol H₂O formed. Try unequal reactant amounts to find the limiting reagent.": "Para la neutralización: H⁺ + OH⁻ → H₂O. qsolución = m × 4.184 × ΔT; ΔH = −qsolución / mol de H₂O formada. Prueba cantidades distintas de reactivos para encontrar el reactivo limitante.",
  "Ideal insulated calorimeter with negligible cup heat capacity, no evaporation, perfect mixing, and solution density 1.00 g/mL and specific heat 4.184 J/(g·°C). Neutralization uses −57.3 kJ/mol. Heat transfer is accelerated; the trace is illustrative.": "Calorímetro aislado ideal: la capacidad calorífica del vaso es despreciable, no hay evaporación, la mezcla es perfecta y la solución tiene una densidad de 1.00 g/mL y un calor específico de 4.184 J/(g·°C). La neutralización usa −57.3 kJ/mol. La transferencia de calor está acelerada y la curva es ilustrativa.",
  // Comparison
  "COMPARE YOUR TRIALS": "COMPARA TUS ENSAYOS",
  "Change one variable. Keep the evidence.": "Cambia una variable. Guarda la evidencia.",
  "Up to four completed trials stay here until reload. To compare metal masses, keep the material, initial temperatures and water mass the same. To compare calorimeters, change only the cup or the lid: the best one ends closest to perfect insulation.": "Aquí se guardan hasta cuatro ensayos completos hasta que recargues la página. Para comparar masas de metal, mantén iguales el material, las temperaturas iniciales y la masa del agua. Para comparar calorímetros, cambia solo el vaso o la tapa: el mejor termina más cerca del aislamiento perfecto.",
  "Completed trials · temperatures in °C": "Ensayos completos · temperaturas en °C",
  "Trial / setup": "Ensayo / condiciones",
  "Initial water / solution": "Agua / solución inicial",
  "Complete a trial to collect evidence.": "Completa un ensayo para reunir evidencia.",
  "{material}, {m} g metal at {tm} °C; {w} g water": "{material}, {m} g de metal a {tm} °C; {w} g de agua",
  "Clear comparison": "Borrar comparación",
  "Explain a comparison (optional)": "Explica una comparación (opcional)",
  "What did you change? What did you keep constant? Explain the evidence using energy conservation.": "¿Qué cambiaste? ¿Qué mantuviste constante? Explica la evidencia con la conservación de la energía.",
  // Footer, data and print
  "ZornScience · Idealized models for learning": "ZornScience · Modelos idealizados para aprender",
  "Download lab data (CSV)": "Descargar datos del laboratorio (CSV)",
  "Print lab": "Imprimir laboratorio",
  "Run an experiment before downloading data.": "Realiza un experimento antes de descargar los datos.",
  "time_s,temperature_C": "tiempo_s,temperatura_C",
  // Hot water in cold water, and the calorimeter you build (1.5.0)
  "Hot water in cold water": "Agua caliente en agua fría",
  "Hot water mass (g)": "Masa del agua caliente (g)",
  "Hot water temperature (°C)": "Temperatura del agua caliente (°C)",
  "Cold water mass (g)": "Masa del agua fría (g)",
  "Initial cold water temperature (°C)": "Temperatura inicial del agua fría (°C)",
  "Pour hot water & start": "Vierte el agua caliente e inicia",
  "Calorimeter": "Calorímetro",
  "Perfect insulation (ideal)": "Aislamiento perfecto (ideal)",
  "Two foam cups": "Dos vasos de espuma",
  "One foam cup": "Un vaso de espuma",
  "Paper cup": "Vaso de papel",
  "Glass beaker": "Vaso de precipitados",
  "Put a lid on it": "Ponle una tapa",
  "Real cups trade heat with a 22 °C room. Change only the cup or the lid to compare designs.": "Los vasos reales intercambian calor con un cuarto a 22 °C. Cambia solo el vaso o la tapa para comparar diseños.",
  "Two foam cups with a lid": "Dos vasos de espuma con tapa",
  "Two foam cups, no lid": "Dos vasos de espuma sin tapa",
  "One foam cup with a lid": "Un vaso de espuma con tapa",
  "One foam cup, no lid": "Un vaso de espuma sin tapa",
  "Paper cup with a lid": "Vaso de papel con tapa",
  "Paper cup, no lid": "Vaso de papel sin tapa",
  "Glass beaker with a lid": "Vaso de precipitados con tapa",
  "Glass beaker, no lid": "Vaso de precipitados sin tapa",
  "PAPER": "PAPEL",
  "GLASS": "VIDRIO",
  "HOT WATER": "AGUA CALIENTE",
  "HOT WATER ADDED": "AGUA VERTIDA",
  "Hot and cold water in an insulated calorimeter with a temperature probe reading {temp} degrees Celsius.": "Agua caliente y agua fría en un calorímetro aislado con una sonda de temperatura que marca {temp} grados Celsius.",
  "Heated metal and water in a cup calorimeter with a temperature probe reading {temp} degrees Celsius. Calorimeter: {cup}.": "Metal caliente y agua en un calorímetro de vaso con una sonda de temperatura que marca {temp} grados Celsius. Calorímetro: {cup}.",
  "Acid-base solution in a cup calorimeter with a temperature probe reading {temp} degrees Celsius. Calorimeter: {cup}.": "Solución ácido-base en un calorímetro de vaso con una sonda de temperatura que marca {temp} grados Celsius. Calorímetro: {cup}.",
  "Hot and cold water in a cup calorimeter with a temperature probe reading {temp} degrees Celsius. Calorimeter: {cup}.": "Agua caliente y agua fría en un calorímetro de vaso con una sonda de temperatura que marca {temp} grados Celsius. Calorímetro: {cup}.",
  "The hot water cools as the cold water warms, until both reach one temperature.": "El agua caliente se enfría mientras el agua fría se calienta, hasta que las dos llegan a una misma temperatura.",
  "Start the experiment to pour the hot water into the cold water. Heat flows from warmer to cooler.": "Inicia el experimento para verter el agua caliente en el agua fría. El calor fluye de lo más caliente a lo más frío.",
  "The cup and the room trade heat with it too.": "El vaso y el cuarto también intercambian calor.",
  "Final reading taken after 5 minutes in the cup. Use the measured values to calculate, then change the calorimeter and compare.": "La lectura final se tomó después de 5 minutos en el vaso. Usa los valores medidos para calcular y luego cambia el calorímetro y compara.",
  "The water / solution warmed because the room was warmer than the cup.": "El agua / solución se calentó porque el cuarto estaba más caliente que el vaso.",
  "The water / solution cooled because the cup lost heat to the room.": "El agua / solución se enfrió porque el vaso perdió calor hacia el cuarto.",
  "The cold water warmed as it gained energy from the hot water.": "El agua fría se calentó al ganar energía del agua caliente.",
  "{m} g hot water at {tm} °C; {w} g cold water": "{m} g de agua caliente a {tm} °C; {w} g de agua fría",
  "{setup}. {cup}": "{setup}. {cup}",
  "Cold water": "Agua fría",
  "Hot water": "Agua caliente",
  "The heat that moved between the cup and the room was larger than the heat you wanted to measure, so these data cannot give a good answer. Use a better calorimeter, more material or a larger temperature difference, and run again.": "El calor que pasó entre el vaso y el cuarto fue mayor que el calor que querías medir, así que estos datos no pueden dar una buena respuesta. Usa un mejor calorímetro, más material o una diferencia de temperatura mayor y repite el experimento.",
  "Your calculated heat gained by the cold water, J": "Tu calor ganado por el agua fría, J",
  "Use q = mcΔT with the cold water’s mass and its own temperature change.": "Usa q = mcΔT con la masa del agua fría y su propio cambio de temperatura.",
  "Cold water: {w} × 4.184 × {delta} = {q} J": "Agua fría: {w} × 4.184 × {delta} = {q} J",
  "Hot water: {m} × 4.184 × ({delta}) = {q} J": "Agua caliente: {m} × 4.184 × ({delta}) = {q} J",
  "The cold water gained {pct}% of the heat the hot water lost.": "El agua fría ganó el {pct}% del calor que perdió el agua caliente.",
  "With perfect insulation, heat lost = heat gained.": "Con aislamiento perfecto, calor perdido = calor ganado.",
  "Energy is still conserved: the rest is in the cup and the room.": "La energía sí se conserva: el resto está en el vaso y en el cuarto.",
  "Energy is still conserved: the extra heat came in from the warmer room.": "La energía sí se conserva: el calor adicional entró desde el cuarto, que está más caliente.",
  "Accepted value: {accepted} J/(g·°C). Percent error: {error}%. The calculation left out the cup and the room.": "Valor aceptado: {accepted} J/(g·°C). Error porcentual: {error}%. El cálculo no tomó en cuenta el vaso ni el cuarto.",
  "Accepted value: {accepted} kJ/mol. Percent error in the size of ΔH: {error}%. The calculation left out the cup and the room.": "Valor aceptado: {accepted} kJ/mol. Error porcentual en la magnitud de ΔH: {error}%. El cálculo no tomó en cuenta el vaso ni el cuarto.",
  "Where the heat went · q in J": "A dónde fue el calor · q en J",
  "Part": "Parte",
  "Reaction": "Reacción",
  "Cup": "Vaso",
  "Room": "Cuarto",
  "Total": "Total",
  "Your calculation matches your data (within 2% for rounding). Compare it with the heat the hot water lost.": "Tu cálculo coincide con tus datos (dentro de un 2% por redondeo). Compáralo con el calor que perdió el agua caliente.",
  "Your calculation matches your data (within 2% for rounding). Compare it with the accepted value below.": "Tu cálculo coincide con tus datos (dentro de un 2% por redondeo). Compáralo con el valor aceptado de abajo.",
  "That is the accepted value. Here the cup and the room traded heat too, so your data give a different one. Calculate it from your measurements.": "Ese es el valor aceptado. Aquí el vaso y el cuarto también intercambiaron calor, así que tus datos dan otro valor. Calcúlalo con tus mediciones.",
  "The cold water warmed, so its ΔT and its q are positive.": "El agua fría se calentó, así que su ΔT y su q son positivos.",
  "That is in kilojoules. Give your answer in joules (J).": "Eso está en kilojoules. Da tu respuesta en joules (J).",
  "Use the cold water’s mass, 4.184 and the cold water’s own ΔT (final − initial). Do not add the two masses.": "Usa la masa del agua fría, 4.184 y el ΔT propio del agua fría (final − inicial). No sumes las dos masas.",
  "Real cups: the cup starts at the temperature of the water in it and takes in some heat (foam very little, glass much more). Heat also passes to a 22 °C room through the cup and the top. The 40 simulated seconds stand for 5 minutes in the cup. The rates are round estimates, not measurements of a certain cup, so use them to rank designs.": "Vasos reales: el vaso empieza a la temperatura del agua que contiene y absorbe algo de calor (la espuma muy poco, el vidrio mucho más). El calor también pasa a un cuarto a 22 °C por el vaso y por arriba. Los 40 segundos simulados representan 5 minutos en el vaso. Los valores son estimaciones redondeadas, no mediciones de un vaso en particular, así que úsalos para ordenar los diseños.",
  "Change from perfect insulation": "Diferencia con el aislamiento perfecto",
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
  // Lab check, the question asked in questions 1 and 5
  "Press Place metal & start, then Go to final reading. What does the thermometer show?":
    "Presiona Coloca el metal e inicia y luego Ir a la lectura final. ¿Qué marca el termómetro?",
  // Lab check, question 1
  "Heated copper in water": "Cobre caliente en agua",
  "That is the midpoint of the two starting temperatures. The water has a much larger heat capacity than the copper, so the final temperature is not halfway.":
    "Ese es el punto medio entre las dos temperaturas iniciales. El agua tiene una capacidad calorífica mucho mayor que la del cobre, así que la temperatura final no queda a la mitad.",
  "That weights by mass only. Heat capacity is mass times specific heat, and the specific heat of water is much larger than copper's.":
    "Ese promedio solo toma en cuenta la masa. La capacidad calorífica es la masa por el calor específico, y el calor específico del agua es mucho mayor que el del cobre.",
  "The water cannot reach the metal's starting temperature. Both end at one final temperature that comes from the energy balance. Read the thermometer after the final reading.":
    "El agua no puede llegar a la temperatura inicial del metal. Los dos terminan a una misma temperatura final, que sale del balance de energía. Lee el termómetro después de ir a la lectura final.",
  "The energy balance is q(metal) + q(water) = 0. The copper has a heat capacity of {Cm} J/°C and the water has {Cw} J/°C, so the final temperature is {right} °C, close to the water's starting {tw} °C.":
    "El balance de energía es q(metal) + q(agua) = 0. El cobre tiene una capacidad calorífica de {Cm} J/°C y el agua de {Cw} J/°C, así que la temperatura final es {right} °C, cerca de la temperatura inicial del agua, {tw} °C.",
  // Lab check, question 2
  "The sign of the temperature change": "El signo del cambio de temperatura",
  "After the run, what is ΔT for the metal in the Measured temperatures table?":
    "Después del experimento, ¿cuál es el ΔT del metal en la tabla Temperaturas medidas?",
  "ΔT is final minus initial. The metal cools, so its ΔT is negative.": "ΔT es final menos inicial. El metal se enfría, así que su ΔT es negativo.",
  "That is the water's ΔT. Read the Metal row of the Measured temperatures table.": "Ese es el ΔT del agua. Lee la fila Metal de la tabla Temperaturas medidas.",
  "The two ΔT values are not equal and opposite. The energies are equal and opposite, not the temperature changes.":
    "Los dos valores de ΔT no son iguales y opuestos. Las energías son iguales y opuestas, no los cambios de temperatura.",
  "ΔT is final minus initial, so the cooling copper has ΔT = {final} - {tm} = {right} °C. The water warms by {water} °C. The energies are equal and opposite: q(water) = +{q} J and q(metal) = -{q} J.":
    "ΔT es final menos inicial, así que el cobre, que se enfría, tiene ΔT = {final} - {tm} = {right} °C. El agua se calienta {water} °C. Las energías son iguales y opuestas: q(agua) = +{q} J y q(metal) = -{q} J.",
  // Lab check, question 3
  "Double the metal mass": "Duplica la masa del metal",
  "After the run, what is ΔT for the water in the Measured temperatures table?":
    "Después del experimento, ¿cuál es el ΔT del agua en la tabla Temperaturas medidas?",
  "Close, but not exactly double. The copper ends warmer, so each gram gives up less energy than before. Read the water's ΔT in the table.":
    "Casi, pero no es exactamente el doble. El cobre termina más caliente, así que cada gramo cede menos energía que antes. Lee el ΔT del agua en la tabla.",
  "That is the ΔT with {baseMass} g of copper. Check the metal mass in the setup. More copper gives up more energy.":
    "Ese es el ΔT con {baseMass} g de cobre. Revisa la masa del metal en las condiciones. Más cobre cede más energía.",
  "That is the final temperature, not the change. ΔT is final minus initial.": "Esa es la temperatura final, no el cambio. ΔT es final menos inicial.",
  "With {mass} g of copper the water warms by {right} °C, not twice {same} = {double} °C. The copper ends warmer, at {final} °C, so it changes by less than before. Heat stops flowing when the temperatures match.":
    "Con {mass} g de cobre el agua se calienta {right} °C, no el doble de {same}, que sería {double} °C. El cobre termina más caliente, a {final} °C, así que cambia menos que antes. El calor deja de fluir cuando las temperaturas se igualan.",
  // Lab check, question 4
  "Acid and base": "Ácido y base",
  "Press Mix solutions & start, then Go to final reading. What does the thermometer show?":
    "Presiona Mezcla las soluciones e inicia y luego Ir a la lectura final. ¿Qué marca el termómetro?",
  "That uses the moles of HCl, which is in excess. The limiting reactant sets how much H₂O forms. Compare the moles of HCl and NaOH.":
    "Eso usa los moles de HCl, que está en exceso. El reactivo limitante determina cuánta H₂O se forma. Compara los moles de HCl y de NaOH.",
  "That adds the moles of HCl and NaOH. Each H₂O needs one H⁺ and one OH⁻, so count the limiting reactant only.":
    "Eso suma los moles de HCl y de NaOH. Cada H₂O necesita un H⁺ y un OH⁻, así que cuenta solo el reactivo limitante.",
  "The reaction releases energy into the solution, so the solution warms. It does not cool.":
    "La reacción libera energía hacia la solución, así que la solución se calienta. No se enfría.",
  "HCl is {nA} mol and NaOH is {nB} mol, so NaOH limits. H₂O formed = {n} mol and q = {n} × {dH} kJ = {qkJ} kJ. ΔT = {q} J / ({mass} g × {c} J/g·°C) = {dT} °C, so the solution warms to {right} °C.":
    "Hay {nA} mol de HCl y {nB} mol de NaOH, así que el NaOH es el reactivo limitante. H₂O formada = {n} mol y q = {n} × {dH} kJ = {qkJ} kJ. ΔT = {q} J / ({mass} g × {c} J/g·°C) = {dT} °C, así que la solución se calienta hasta {right} °C.",
  // Lab check, question 5
  "A metal colder than the water": "Un metal más frío que el agua",
  "The metal is colder than the water, so heat flows from the water to the metal. The water cools, not warms.":
    "El metal está más frío que el agua, así que el calor fluye del agua al metal. El agua se enfría, no se calienta.",
  "Heat flows until the metal and water reach the same temperature, so the water does change. Read the thermometer after the final reading.":
    "El calor fluye hasta que el metal y el agua llegan a la misma temperatura, así que el agua sí cambia. Lee el termómetro después de ir a la lectura final.",
  "That is the midpoint of {tm} °C and {tw} °C. The water has a much larger heat capacity, so the final temperature stays near {tw} °C.":
    "Ese es el punto medio entre {tm} °C y {tw} °C. El agua tiene una capacidad calorífica mucho mayor, así que la temperatura final queda cerca de {tw} °C.",
  "Heat flows from the warmer water to the cooler iron. The iron's heat capacity is {Cm} J/°C and the water's is {Cw} J/°C, so the final temperature is {right} °C. The water falls by only {dTw} °C and the iron warms by {dTm} °C.":
    "El calor fluye del agua, más caliente, al hierro, más frío. La capacidad calorífica del hierro es {Cm} J/°C y la del agua es {Cw} J/°C, así que la temperatura final es {right} °C. El agua baja solo {dTw} °C y el hierro se calienta {dTm} °C."
}};

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (model.js) and its number
  // formats (two decimals on the thermometer, three in the Measured temperatures table), so no answer is written here.
  // setup is what Set up the lab puts in the controls (the zsa-cal:request-lab event in lab.js); metal is the Metal
  // option value (0.385 copper, 0.449 iron). base is question 1's setup, the one question 3 doubles the copper of.
  // The question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, CALC).
  var copper = {experiment: "metal", metal: "0.385", mass: 50, hot: 90, water: 100, initial: 22};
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
    base: copper,
    questions: [
      {id: "balance", title: "Heated copper in water", setup: copper,
        question: "Press Place metal & start, then Go to final reading. What does the thermometer show?",
        choices: [["right", "{right} °C", null], ["average", "{average} °C", "average"], ["massOnly", "{massOnly} °C", "massOnly"], ["hot", "{hot} °C", "hot"]],
        feedback: {
          average: "That is the midpoint of the two starting temperatures. The water has a much larger heat capacity than the copper, so the final temperature is not halfway.",
          massOnly: "That weights by mass only. Heat capacity is mass times specific heat, and the specific heat of water is much larger than copper's.",
          hot: "The water cannot reach the metal's starting temperature. Both end at one final temperature that comes from the energy balance. Read the thermometer after the final reading."
        },
        explanation: "The energy balance is q(metal) + q(water) = 0. The copper has a heat capacity of {Cm} J/°C and the water has {Cw} J/°C, so the final temperature is {right} °C, close to the water's starting {tw} °C."},
      {id: "sign", title: "The sign of the temperature change", setup: copper,
        question: "After the run, what is ΔT for the metal in the Measured temperatures table?",
        choices: [["right", "{right} °C", null], ["flip", "{flip} °C", "flip"], ["water", "{water} °C", "water"], ["negWater", "{negWater} °C", "negWater"]],
        feedback: {
          flip: "ΔT is final minus initial. The metal cools, so its ΔT is negative.",
          water: "That is the water's ΔT. Read the Metal row of the Measured temperatures table.",
          negWater: "The two ΔT values are not equal and opposite. The energies are equal and opposite, not the temperature changes."
        },
        explanation: "ΔT is final minus initial, so the cooling copper has ΔT = {final} - {tm} = {right} °C. The water warms by {water} °C. The energies are equal and opposite: q(water) = +{q} J and q(metal) = -{q} J."},
      {id: "mass", title: "Double the metal mass", setup: {experiment: "metal", metal: "0.385", mass: 100, hot: 90, water: 100, initial: 22},
        question: "After the run, what is ΔT for the water in the Measured temperatures table?",
        choices: [["right", "{right} °C", null], ["double", "{double} °C", "double"], ["same", "{same} °C", "same"], ["final", "{final} °C", "final"]],
        feedback: {
          double: "Close, but not exactly double. The copper ends warmer, so each gram gives up less energy than before. Read the water's ΔT in the table.",
          same: "That is the ΔT with {baseMass} g of copper. Check the metal mass in the setup. More copper gives up more energy.",
          final: "That is the final temperature, not the change. ΔT is final minus initial."
        },
        explanation: "With {mass} g of copper the water warms by {right} °C, not twice {same} = {double} °C. The copper ends warmer, at {final} °C, so it changes by less than before. Heat stops flowing when the temperatures match."},
      {id: "acid", title: "Acid and base", setup: {experiment: "acid", av: 60, ac: 1, bv: 40, bc: 0.8, initial: 22},
        question: "Press Mix solutions & start, then Go to final reading. What does the thermometer show?",
        choices: [["right", "{right} °C", null], ["excess", "{excess} °C", "excess"], ["sum", "{sum} °C", "sum"], ["sign", "{sign} °C", "sign"]],
        feedback: {
          excess: "That uses the moles of HCl, which is in excess. The limiting reactant sets how much H₂O forms. Compare the moles of HCl and NaOH.",
          sum: "That adds the moles of HCl and NaOH. Each H₂O needs one H⁺ and one OH⁻, so count the limiting reactant only.",
          sign: "The reaction releases energy into the solution, so the solution warms. It does not cool."
        },
        explanation: "HCl is {nA} mol and NaOH is {nB} mol, so NaOH limits. H₂O formed = {n} mol and q = {n} × {dH} kJ = {qkJ} kJ. ΔT = {q} J / ({mass} g × {c} J/g·°C) = {dT} °C, so the solution warms to {right} °C."},
      {id: "cold", title: "A metal colder than the water", setup: {experiment: "metal", metal: "0.449", mass: 50, hot: 10, water: 100, initial: 22},
        question: "Press Place metal & start, then Go to final reading. What does the thermometer show?",
        choices: [["right", "{right} °C", null], ["mirror", "{mirror} °C", "mirror"], ["same", "{same} °C", "same"], ["avg", "{avg} °C", "avg"]],
        feedback: {
          mirror: "The metal is colder than the water, so heat flows from the water to the metal. The water cools, not warms.",
          same: "Heat flows until the metal and water reach the same temperature, so the water does change. Read the thermometer after the final reading.",
          avg: "That is the midpoint of {tm} °C and {tw} °C. The water has a much larger heat capacity, so the final temperature stays near {tw} °C."
        },
        explanation: "Heat flows from the warmer water to the cooler iron. The iron's heat capacity is {Cm} J/°C and the water's is {Cw} J/°C, so the final temperature is {right} °C. The water falls by only {dTw} °C and the iron warms by {dTm} °C."}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="calorimetry-lab"]');
  if (!root) return;
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  // configure() rewrites links to absolute URLs; the back link keeps its relative form, with ?lang=es in Spanish.
  var back = root.querySelector(".zsa-back"), backHref = back && back.getAttribute("href");
  i18n.configure(copy);
  if (back) back.setAttribute("href", i18n.lang === "es" ? backHref + "?lang=es" : backHref);
}());
