(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html and lab.js exactly (a unit test checks both ways).
  // Terms follow Style Kit section 6: punto de congelación, curva de enfriamiento, soluto, disolvente, solución,
  // compuesto iónico, ion de sodio, ion cloruro, unidad fórmula, propiedades coligativas, tubo de ensayo, ensayo.
  // New terms (descenso del punto de congelación, sobreenfriamiento, baño de hielo y sal, termómetro digital,
  // partículas disueltas) are in SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units stay as
  // written (°C, g, mol, s).
  const es = {
    // Page, header and dialogs
    "Freezing Point Depression Lab": "Laboratorio de descenso del punto de congelación",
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
    "Four test tubes each hold 20.0 g of water. One is pure water. The other three also hold the same number of moles of sugar, table salt or calcium chloride. Find out which solute lowers the freezing point the most, and why.":
      "Cada uno de cuatro tubos de ensayo tiene 20.0 g de agua. Uno es agua pura. Los otros tres también tienen el mismo número de moles de azúcar, sal de mesa o cloruro de calcio. Descubre qué soluto baja más el punto de congelación y por qué.",
    "Predict which tube will freeze at the lowest temperature.": "Predice qué tubo se congelará a la temperatura más baja.",
    "Cool each tube in the ice and salt bath. Read its freezing point where the cooling curve levels off after the dip.":
      "Enfría cada tubo en el baño de hielo y sal. Lee su punto de congelación donde la curva de enfriamiento se nivela después de la bajada.",
    "Find how far each solute lowered the freezing point. Count the dissolved particles each formula unit makes.":
      "Calcula cuánto bajó cada soluto el punto de congelación. Cuenta las partículas disueltas que forma cada unidad fórmula.",
    "Compare the drops and choose a conclusion.": "Compara los descensos y elige una conclusión.",
    "Answer the reflection questions. Then copy your data into your worksheet.": "Responde las preguntas de reflexión. Luego copia tus datos en tu hoja de trabajo.",
    "Nothing is graded, saved or sent. The run number lets your teacher open the same numbers.":
      "Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos números.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    "Lab progress": "Progreso del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "The freezing point drop in this lab is the number of dissolved particles per formula unit × 1.86 °C·kg/mol × the moles of solute per kilogram of water. The model counts every ion as a separate particle. In real salt solutions a few ions stay paired, so salt and calcium chloride lower the freezing point a little less than the model shows.":
      "En este laboratorio, el descenso del punto de congelación es el número de partículas disueltas por unidad fórmula × 1.86 °C·kg/mol × los moles de soluto por kilogramo de agua. El modelo cuenta cada ion como una partícula separada. En las soluciones reales de sales, algunos iones se quedan en pares, así que la sal y el cloruro de calcio bajan el punto de congelación un poco menos de lo que muestra el modelo.",
    "The digital thermometer reads to 0.1 °C and, like many real thermometers, can read a few tenths of a degree off. Pure water may read 0.2 °C or −0.1 °C instead of 0.0 °C. That is why you measure pure water too and find each drop from your own water reading.":
      "El termómetro digital mide hasta 0.1 °C y, como muchos termómetros reales, puede marcar unas décimas de grado de más o de menos. El agua pura puede marcar 0.2 °C o −0.1 °C en lugar de 0.0 °C. Por eso también mides el agua pura y calculas cada descenso a partir de tu propia lectura del agua.",
    "Real liquids often cool a little below their freezing point before the first ice crystals form (supercooling). Then the temperature jumps back up to the freezing point. A solution's curve keeps sloping down slowly while it freezes, because the water left behind gets more concentrated. Each run comes from a run number (a seed), so time is sped up and the curves repeat for the same run number.":
      "Los líquidos reales a menudo se enfrían un poco por debajo de su punto de congelación antes de que se formen los primeros cristales de hielo (sobreenfriamiento). Luego la temperatura vuelve a subir hasta el punto de congelación. La curva de una solución sigue bajando poco a poco mientras se congela, porque el agua que queda se vuelve más concentrada. Cada ensayo sale de un número de ensayo (una semilla), así que el tiempo va más rápido y las curvas se repiten con el mismo número de ensayo.",

    // Run bar and progress track
    "Run number {n}": "Número de ensayo {n}",
    "Each tube: {water} g of water. Each solution: {mol} mol of solute.": "Cada tubo: {water} g de agua. Cada solución: {mol} mol de soluto.",
    "A new run clears your readings and answers. Start a new run?": "Un ensayo nuevo borra tus lecturas y respuestas. ¿Empiezas un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "New run": "Ensayo nuevo",
    "New run: {mol} mol of each solute in {water} g of water.": "Ensayo nuevo: {mol} mol de cada soluto en {water} g de agua.",
    "Predict": "Predice",
    "Cool the tubes": "Enfría los tubos",
    "Find the drop": "Calcula el descenso",
    "Conclude": "Concluye",
    "Reflect": "Reflexiona",
    "(locked)": "(bloqueado)",
    "(done)": "(completado)",
    "Finish step {n} first.": "Primero termina el paso {n}.",
    "Step {n} of 5": "Paso {n} de 5",

    // Samples
    "Pure water": "Agua pura",
    "Sugar (sucrose)": "Azúcar (sacarosa)",
    "Table salt (sodium chloride)": "Sal de mesa (cloruro de sodio)",
    "Calcium chloride": "Cloruro de calcio",
    "Water": "Agua",
    "Sugar": "Azúcar",
    "Salt": "Sal",
    "CaCl2": "CaCl2",

    // Bench
    "Choose a tube": "Elige un tubo",
    "no solute": "sin soluto",
    "{formula}, {grams} g": "{formula}, {grams} g",
    "cooled": "enfriado",
    "Digital thermometer": "Termómetro digital",
    "Time: {s} s": "Tiempo: {s} s",
    "Skip to the end": "Saltar al final",
    "Start cooling": "Empezar a enfriar",
    "Cool it again": "Enfriarlo otra vez",
    "The bath is ice, water and salt at {bath} °C. One second on the page is about 110 seconds in the lab.":
      "El baño es hielo, agua y sal a {bath} °C. Un segundo en la página son unos 110 segundos en el laboratorio.",
    "Cooling curves": "Curvas de enfriamiento",
    "Zoom in near freezing": "Acercar cerca de la congelación",
    "Show the whole run": "Mostrar todo el ensayo",
    "Readings for {sample} (every 10 s)": "Lecturas de {sample} (cada 10 s)",
    "Cool this tube to see its readings.": "Enfría este tubo para ver sus lecturas.",
    "Time (s)": "Tiempo (s)",
    "Temperature (°C)": "Temperatura (°C)",
    "Cooling the {sample} tube. The graph and the thermometer update every 10 seconds of lab time.":
      "Enfriando el tubo de {sample}. La gráfica y el termómetro se actualizan cada 10 segundos del tiempo del laboratorio.",
    "The {sample} tube cooled for 600 seconds. Look for the dip, then the place where the curve levels off. That reading is the freezing point.":
      "El tubo de {sample} se enfrió durante 600 segundos. Busca la bajada y luego el lugar donde la curva se nivela. Esa lectura es el punto de congelación.",
    "{sample} is in the bath.": "{sample} está en el baño.",
    "The {sample} tube in the ice and salt bath. Ice crystals are forming in the tube.": "El tubo de {sample} en el baño de hielo y sal. Se están formando cristales de hielo en el tubo.",
    "The {sample} tube in the ice and salt bath. The liquid in the tube has not frozen yet.": "El tubo de {sample} en el baño de hielo y sal. El líquido del tubo todavía no se congela.",
    "Temperature from {y0} to {y1} °C against time from {x0} to {x1} s. Tubes on the graph: {list}. The readings are in the table below the graph.":
      "Temperatura de {y0} a {y1} °C contra el tiempo de {x0} a {x1} s. Tubos en la gráfica: {list}. Las lecturas están en la tabla debajo de la gráfica.",
    "Empty graph. Cool a tube to draw its cooling curve.": "Gráfica vacía. Enfría un tubo para trazar su curva de enfriamiento.",

    // Step 1
    "You will cool four test tubes in an ice and salt bath and record each one's temperature. Each tube holds {water} g of water. Three of them also hold the same number of moles of a solute: {mol} mol.":
      "Vas a enfriar cuatro tubos de ensayo en un baño de hielo y sal y a registrar la temperatura de cada uno. Cada tubo tiene {water} g de agua. Tres de ellos también tienen el mismo número de moles de un soluto: {mol} mol.",
    "What is in each tube": "Qué hay en cada tubo",
    "Tube": "Tubo",
    "Solute": "Soluto",
    "Moles of solute": "Moles de soluto",
    "Mass of solute": "Masa de soluto",
    "none": "ninguno",
    "Background": "Antecedentes",
    "Water freezes when its molecules slow down and lock into the ordered pattern of ice. Dissolved particles get in the way, so the water has to get colder before it can freeze. This is called freezing point depression: a solution freezes at a lower temperature than the pure solvent.":
      "El agua se congela cuando sus moléculas se mueven más despacio y se acomodan en el patrón ordenado del hielo. Las partículas disueltas estorban, así que el agua tiene que enfriarse más antes de poder congelarse. Esto se llama descenso del punto de congelación: una solución se congela a una temperatura más baja que el disolvente puro.",
    "Some solutes stay as whole molecules when they dissolve. Ionic compounds break apart into ions. In this lab you will find out what decides how far the freezing point drops.":
      "Algunos solutos se quedan como moléculas completas cuando se disuelven. Los compuestos iónicos se separan en iones. En este laboratorio vas a descubrir qué determina cuánto baja el punto de congelación.",
    "Predict: which tube will freeze at the lowest temperature?": "Predice: ¿qué tubo se congelará a la temperatura más baja?",
    "They will all freeze at the same temperature": "Todos se congelarán a la misma temperatura",
    "Prediction saved. Go on to step 2: Cool the tubes.": "Predicción guardada. Sigue con el paso 2: Enfría los tubos.",
    "There is no wrong prediction. You will compare it with your results in step 4.": "No hay predicciones incorrectas. La vas a comparar con tus resultados en el paso 4.",
    "Go to step 2: Cool the tubes": "Ir al paso 2: Enfría los tubos",

    // Step 2
    "Choose a tube on the bench and press Start cooling. Cool all four tubes.": "Elige un tubo en la mesa y presiona Empezar a enfriar. Enfría los cuatro tubos.",
    "At first the temperature falls quickly.": "Al principio la temperatura baja rápido.",
    "The liquid cools a little below its freezing point before the first ice crystals form. This dip is called supercooling.":
      "El líquido se enfría un poco por debajo de su punto de congelación antes de que se formen los primeros cristales de hielo. Esta bajada se llama sobreenfriamiento.",
    "When ice starts to form, the temperature jumps back up and levels off. The freezing point is the reading where the curve levels off, right after the dip.":
      "Cuando el hielo empieza a formarse, la temperatura vuelve a subir y se nivela. El punto de congelación es la lectura donde la curva se nivela, justo después de la bajada.",
    "Read the freezing point from the readings table to 0.1 °C. Remember the minus sign for temperatures below zero.":
      "Lee el punto de congelación en la tabla de lecturas hasta 0.1 °C. No olvides el signo menos para las temperaturas bajo cero.",
    "Freezing points": "Puntos de congelación",
    "Tip: press Zoom in near freezing to see the dip and the level part of each curve.": "Consejo: presiona Acercar cerca de la congelación para ver la bajada y la parte nivelada de cada curva.",
    "Freezing point (°C)": "Punto de congelación (°C)",
    "Cool this tube first.": "Primero enfría este tubo.",
    "Freezing point of {sample} in °C": "Punto de congelación de {sample} en °C",
    "Check": "Comprobar",
    "Check the freezing point of {sample}": "Comprobar el punto de congelación de {sample}",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "All four freezing points are in. Go on to step 3: Find the drop.": "Ya tienes los cuatro puntos de congelación. Sigue con el paso 3: Calcula el descenso.",
    "Go to step 3: Find the drop": "Ir al paso 3: Calcula el descenso",

    // Step 3
    "The drop is how far the freezing point fell below pure water's. Use your own water reading, {w} °C.":
      "El descenso es cuánto bajó el punto de congelación por debajo del del agua pura. Usa tu propia lectura del agua, {w} °C.",
    "drop = freezing point of water − freezing point of the solution": "descenso = punto de congelación del agua − punto de congelación de la solución",
    "Freezing point: {fp} °C": "Punto de congelación: {fp} °C",
    "Drop (°C)": "Descenso (°C)",
    "How many dissolved particles does one formula unit of {formula} make?": "¿Cuántas partículas disueltas forma una unidad fórmula de {formula}?",
    "Sugar is the comparison: its drop ÷ its own drop = 1.0.": "El azúcar es la referencia: su descenso ÷ su propio descenso = 1.0.",
    "Drop ÷ sugar's drop (to 1 decimal place)": "Descenso ÷ descenso del azúcar (a 1 decimal)",
    "Check my work": "Comprobar mi trabajo",
    "All correct. Go on to step 4: Conclude.": "Todo correcto. Sigue con el paso 4: Concluye.",
    "1 answer needs another look. Read the note under it.": "Revisa 1 respuesta otra vez. Lee la nota debajo de ella.",
    "{n} answers need another look. Read the note under each one.": "Revisa {n} respuestas otra vez. Lee la nota debajo de cada una.",
    "Go to step 4: Conclude": "Ir al paso 4: Concluye",
    "Four sugar molecules dissolved: 4 particles.": "Cuatro moléculas de azúcar disueltas: 4 partículas.",
    "Four NaCl formula units dissolved: 4 sodium ions and 4 chloride ions, 8 particles.": "Cuatro unidades fórmula de NaCl disueltas: 4 iones de sodio y 4 iones cloruro, 8 partículas.",
    "Four CaCl2 formula units dissolved: 4 calcium ions and 8 chloride ions, 12 particles.": "Cuatro unidades fórmula de CaCl2 disueltas: 4 iones de calcio y 8 iones cloruro, 12 partículas.",

    // Step 4
    "Every solution had the same number of moles of solute in the same mass of water. Compare the drops.":
      "Todas las soluciones tenían el mismo número de moles de soluto en la misma masa de agua. Compara los descensos.",
    "Bar graph of the freezing point drop: sugar {a} °C (1 particle), salt {b} °C (2 particles), calcium chloride {c} °C (3 particles).":
      "Gráfica de barras del descenso del punto de congelación: azúcar {a} °C (1 partícula), sal {b} °C (2 partículas), cloruro de calcio {c} °C (3 partículas).",
    "1 particle": "1 partícula",
    "{n} particles": "{n} partículas",
    "Your results": "Tus resultados",
    "Particles per formula unit": "Partículas por unidad fórmula",
    "Drop ÷ sugar's drop": "Descenso ÷ descenso del azúcar",
    "Conclusion: what decides how far the freezing point drops?": "Conclusión: ¿qué determina cuánto baja el punto de congelación?",
    "The number of dissolved particles. More particles in the water means a bigger drop.": "El número de partículas disueltas. Más partículas en el agua significa un descenso mayor.",
    "The mass of solute. More grams of solute means a bigger drop.": "La masa de soluto. Más gramos de soluto significa un descenso mayor.",
    "Only ions lower the freezing point. Sugar does not change it.": "Solo los iones bajan el punto de congelación. El azúcar no lo cambia.",
    "The kind of element in the solute. Chlorine lowers the freezing point the most.": "El tipo de elemento del soluto. El cloro es el que más baja el punto de congelación.",
    "Check my conclusion": "Comprobar mi conclusión",
    "Your prediction: calcium chloride. You were right. It makes the most particles, 3 per formula unit.":
      "Tu predicción: cloruro de calcio. Acertaste. Es el que forma más partículas, 3 por unidad fórmula.",
    "Your prediction: {pred}. The lowest freezing point was calcium chloride, because it makes the most particles, 3 per formula unit.":
      "Tu predicción: {pred}. El punto de congelación más bajo fue el del cloruro de calcio, porque forma más partículas, 3 por unidad fórmula.",
    "they would all freeze at the same temperature": "todos se congelarían a la misma temperatura",
    "Go to step 5: Reflect": "Ir al paso 5: Reflexiona",

    // Step 5 and Copy my data
    "Answer in full sentences. Write your own answer first, then compare it with a sample answer.":
      "Responde con oraciones completas. Primero escribe tu propia respuesta y luego compárala con una respuesta de ejemplo.",
    "Sentence starter: {starter}": "Inicio de oración: {starter}",
    "Compare with a sample answer": "Comparar con una respuesta de ejemplo",
    "Hide the sample answer": "Ocultar la respuesta de ejemplo",
    "Write your own answer first. Then compare.": "Primero escribe tu propia respuesta. Luego compara.",
    "Sample answer": "Respuesta de ejemplo",
    "Try a new run": "Probar un ensayo nuevo",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Each tube": "Cada tubo",
    "{water} g of water": "{water} g de agua",
    "Each solution": "Cada solución",
    "{mol} mol of solute": "{mol} mol de soluto",
    "My prediction": "Mi predicción",
    "{sample}: freezing point": "{sample}: punto de congelación",
    "{sample}, {grams} g: freezing point": "{sample}, {grams} g: punto de congelación",
    "{sample}: drop, particles, drop ÷ sugar's drop": "{sample}: descenso, partículas, descenso ÷ descenso del azúcar",
    "{drop} °C, {parts}, {ratio}": "{drop} °C, {parts}, {ratio}",
    "Open this run": "Abrir este ensayo",
    // Shared lab kit strings (zsa-labkit.js)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)"
  };

  // Feedback, keyed by the names model.js returns. English is the key into es (above or below).
  const messages = Object.freeze({
    "number": "Type a number. Use a decimal point, like 1.4.",
    "freeze-ok": "Right.",
    "freeze-dip": "That is the bottom of the dip, before any ice formed. The freezing point is where the curve jumps back up and levels off.",
    "freeze-start": "That is the starting temperature. Cool the tube and look for where the curve levels off after the dip.",
    "freeze-sign": "This freezing point is below 0 °C. Put a minus sign in front.",
    "freeze-zero": "Pure water freezes at 0 °C, but this thermometer reads a little off, like many real thermometers. Type the reading where the water's curve levels off.",
    "freeze-end": "That is the last reading. As more ice forms, a solution's curve keeps sloping down. Read where it first levels off, right after the dip.",
    "freeze-read": "Look in the readings table for the dip. The freezing point is the reading right after it, where the curve levels off.",
    "freeze-show": "Look at {time} s: right after the dip, the curve levels off at {fp} °C.",
    "drop-ok": "Right.",
    "drop-sign": "The drop is a positive number: water's freezing point minus the solution's. A lower freezing point means a bigger drop.",
    "drop-zero": "Subtract from your own water reading, {w} °C, not from 0 °C. This thermometer reads a little off, and using your water reading cancels that out.",
    "drop-subtract": "Subtract: {w} − ({fp}). Subtracting a negative number is the same as adding its size.",
    "drop-check": "Use drop = water's freezing point − the solution's freezing point: {w} − ({fp}).",
    "particles-pick": "Pick a number of particles.",
    "particles-ok-sucrose": "Right. Sugar is a molecular compound, so it dissolves as whole molecules: 1 particle per formula unit.",
    "particles-ok-nacl": "Right. Sodium chloride splits into one sodium ion and one chloride ion: 2 particles.",
    "particles-ok-cacl2": "Right. Calcium chloride splits into one calcium ion and two chloride ions: 3 particles.",
    "particles-sugar": "Sugar is a molecular compound (only nonmetals). Its molecules do not split into ions when they dissolve.",
    "particles-nacl-whole": "Sodium chloride is ionic, so it splits into ions in water. Count the ions in one formula unit.",
    "particles-nacl-many": "One formula unit of sodium chloride has one sodium ion and one chloride ion. Count them.",
    "particles-cacl2-two": "The subscript 2 means two chloride ions. Count the calcium ion and both chloride ions.",
    "particles-cacl2-whole": "Calcium chloride is ionic, so it splits into ions in water. Count the ions in one formula unit.",
    "particles-cacl2-four": "Count again: one calcium ion and two chloride ions. The two chloride ions do not pair up in water.",
    "ratio-ok": "Right.",
    "ratio-flip": "Divide the other way: this solution's drop ÷ sugar's drop.",
    "ratio-subtract": "Divide, don't subtract: {drop} ÷ {sugar}.",
    "ratio-round": "Round to 1 decimal place.",
    "ratio-check": "Divide this solution's drop by sugar's drop: {drop} ÷ {sugar}.",
    "conclude-ok": "Right. Sugar makes 1 particle per formula unit, salt makes 2 and calcium chloride makes 3, and the drops came out about 1 : 2 : 3. The number of dissolved particles decides the drop, not what the particles are. A property like this is called a colligative property.",
    "conclude-mass": "Look at the mass column. The sugar tube had the most solute, {grams} g, but the smallest drop.",
    "conclude-ions-only": "Sugar makes no ions, but it still lowered the freezing point by {sugar} °C.",
    "conclude-kind": "Salt and calcium chloride both contain chlorine, but their drops were different, {salt} °C and {cacl2} °C. Count the particles each one makes.",
    "conclude-pick": "Pick one answer."
  });
  Object.assign(es, {
    "Type a number. Use a decimal point, like 1.4.": "Escribe un número. Usa punto decimal, como 1.4.",
    "Right.": "Correcto.",
    "That is the bottom of the dip, before any ice formed. The freezing point is where the curve jumps back up and levels off.":
      "Esa es la parte más baja de la bajada, antes de que se formara hielo. El punto de congelación es donde la curva vuelve a subir y se nivela.",
    "That is the starting temperature. Cool the tube and look for where the curve levels off after the dip.":
      "Esa es la temperatura inicial. Enfría el tubo y busca dónde se nivela la curva después de la bajada.",
    "This freezing point is below 0 °C. Put a minus sign in front.": "Este punto de congelación está por debajo de 0 °C. Ponle un signo menos al principio.",
    "Pure water freezes at 0 °C, but this thermometer reads a little off, like many real thermometers. Type the reading where the water's curve levels off.":
      "El agua pura se congela a 0 °C, pero este termómetro marca un poco de más o de menos, como muchos termómetros reales. Escribe la lectura donde se nivela la curva del agua.",
    "That is the last reading. As more ice forms, a solution's curve keeps sloping down. Read where it first levels off, right after the dip.":
      "Esa es la última lectura. Mientras se forma más hielo, la curva de una solución sigue bajando. Lee donde se nivela por primera vez, justo después de la bajada.",
    "Look in the readings table for the dip. The freezing point is the reading right after it, where the curve levels off.":
      "Busca la bajada en la tabla de lecturas. El punto de congelación es la lectura justo después, donde la curva se nivela.",
    "Look at {time} s: right after the dip, the curve levels off at {fp} °C.": "Mira los {time} s: justo después de la bajada, la curva se nivela en {fp} °C.",
    "The drop is a positive number: water's freezing point minus the solution's. A lower freezing point means a bigger drop.":
      "El descenso es un número positivo: el punto de congelación del agua menos el de la solución. Un punto de congelación más bajo significa un descenso mayor.",
    "Subtract from your own water reading, {w} °C, not from 0 °C. This thermometer reads a little off, and using your water reading cancels that out.":
      "Resta a partir de tu propia lectura del agua, {w} °C, no de 0 °C. Este termómetro marca un poco de más o de menos, y al usar tu lectura del agua se cancela ese error.",
    "Subtract: {w} − ({fp}). Subtracting a negative number is the same as adding its size.": "Resta: {w} − ({fp}). Restar un número negativo es lo mismo que sumar su valor sin el signo.",
    "Use drop = water's freezing point − the solution's freezing point: {w} − ({fp}).": "Usa descenso = punto de congelación del agua − punto de congelación de la solución: {w} − ({fp}).",
    "Pick a number of particles.": "Elige un número de partículas.",
    "Right. Sugar is a molecular compound, so it dissolves as whole molecules: 1 particle per formula unit.": "Correcto. El azúcar es un compuesto molecular, así que se disuelve como moléculas completas: 1 partícula por unidad fórmula.",
    "Right. Sodium chloride splits into one sodium ion and one chloride ion: 2 particles.": "Correcto. El cloruro de sodio se separa en un ion de sodio y un ion cloruro: 2 partículas.",
    "Right. Calcium chloride splits into one calcium ion and two chloride ions: 3 particles.": "Correcto. El cloruro de calcio se separa en un ion de calcio y dos iones cloruro: 3 partículas.",
    "Sugar is a molecular compound (only nonmetals). Its molecules do not split into ions when they dissolve.": "El azúcar es un compuesto molecular (solo no metales). Sus moléculas no se separan en iones cuando se disuelven.",
    "Sodium chloride is ionic, so it splits into ions in water. Count the ions in one formula unit.": "El cloruro de sodio es iónico, así que se separa en iones en el agua. Cuenta los iones de una unidad fórmula.",
    "One formula unit of sodium chloride has one sodium ion and one chloride ion. Count them.": "Una unidad fórmula de cloruro de sodio tiene un ion de sodio y un ion cloruro. Cuéntalos.",
    "The subscript 2 means two chloride ions. Count the calcium ion and both chloride ions.": "El subíndice 2 significa dos iones cloruro. Cuenta el ion de calcio y los dos iones cloruro.",
    "Calcium chloride is ionic, so it splits into ions in water. Count the ions in one formula unit.": "El cloruro de calcio es iónico, así que se separa en iones en el agua. Cuenta los iones de una unidad fórmula.",
    "Count again: one calcium ion and two chloride ions. The two chloride ions do not pair up in water.": "Cuenta otra vez: un ion de calcio y dos iones cloruro. Los dos iones cloruro no se juntan en el agua.",
    "Divide the other way: this solution's drop ÷ sugar's drop.": "Divide al revés: el descenso de esta solución ÷ el descenso del azúcar.",
    "Divide, don't subtract: {drop} ÷ {sugar}.": "Divide, no restes: {drop} ÷ {sugar}.",
    "Round to 1 decimal place.": "Redondea a 1 decimal.",
    "Divide this solution's drop by sugar's drop: {drop} ÷ {sugar}.": "Divide el descenso de esta solución entre el descenso del azúcar: {drop} ÷ {sugar}.",
    "Right. Sugar makes 1 particle per formula unit, salt makes 2 and calcium chloride makes 3, and the drops came out about 1 : 2 : 3. The number of dissolved particles decides the drop, not what the particles are. A property like this is called a colligative property.":
      "Correcto. El azúcar forma 1 partícula por unidad fórmula, la sal forma 2 y el cloruro de calcio forma 3, y los descensos salieron más o menos 1 : 2 : 3. El número de partículas disueltas determina el descenso, no qué partículas son. Una propiedad así se llama propiedad coligativa.",
    "Look at the mass column. The sugar tube had the most solute, {grams} g, but the smallest drop.": "Mira la columna de masa. El tubo de azúcar tenía más soluto, {grams} g, pero el descenso más pequeño.",
    "Sugar makes no ions, but it still lowered the freezing point by {sugar} °C.": "El azúcar no forma iones, pero aun así bajó el punto de congelación {sugar} °C.",
    "Salt and calcium chloride both contain chlorine, but their drops were different, {salt} °C and {cacl2} °C. Count the particles each one makes.":
      "La sal y el cloruro de calcio tienen cloro los dos, pero sus descensos fueron distintos, {salt} °C y {cacl2} °C. Cuenta las partículas que forma cada uno.",
    "Pick one answer.": "Elige una respuesta."
  });

  // Reflection questions. Values: {mol} {water} {sugar} {salt} {cacl2} {grams} {saltGrams} {al} {alModel}.
  const questions = Object.freeze([
    {q: "You added the same number of moles of sugar and table salt. Why did salt lower the freezing point about twice as much?",
      starter: "Each formula unit of sodium chloride...",
      model: "Each formula unit of sodium chloride splits into two ions, a sodium ion and a chloride ion, but each sugar molecule stays whole. The same number of moles of salt puts twice as many particles in the water, so its drop ({salt} °C) was about twice sugar's ({sugar} °C)."},
    {q: "The sugar tube had the most solute by mass ({grams} g) but the smallest drop. What does that tell you?",
      starter: "The drop depends on...",
      model: "The drop depends on the number of dissolved particles, not on their mass. Sugar molecules are heavy, so {grams} g of sugar is only {mol} mol of particles. Only {saltGrams} g of salt makes twice as many particles, so it lowers the freezing point more."},
    {q: "Road crews spread salt or calcium chloride on icy roads. Use your data to explain why. Which one works better, mole for mole?",
      starter: "The salt dissolves in the thin layer of water on the ice...",
      model: "The salt dissolves in the thin layer of water on the ice and lowers its freezing point, so that water cannot freeze again and more ice melts, as long as it is not too cold. Mole for mole, calcium chloride works better because each formula unit makes 3 particles instead of 2. In my data it lowered the freezing point by {cacl2} °C, compared with {salt} °C for table salt."},
    {q: "Predict: aluminum chloride splits into one aluminum ion and three chloride ions. If you dissolved {mol} mol of it in {water} g of water, about how far would the freezing point drop?",
      starter: "Aluminum chloride makes ... particles per formula unit, so...",
      model: "Aluminum chloride makes 4 particles per formula unit, 4 times as many as sugar. So the drop should be about 4 × {sugar} = {al} °C. (The model predicts {alModel} °C. Real salt solutions drop a little less, because some ions stay paired.)"}
  ]);
  Object.assign(es, {
    "You added the same number of moles of sugar and table salt. Why did salt lower the freezing point about twice as much?":
      "Agregaste el mismo número de moles de azúcar y de sal de mesa. ¿Por qué la sal bajó el punto de congelación más o menos el doble?",
    "Each formula unit of sodium chloride...": "Cada unidad fórmula de cloruro de sodio...",
    "Each formula unit of sodium chloride splits into two ions, a sodium ion and a chloride ion, but each sugar molecule stays whole. The same number of moles of salt puts twice as many particles in the water, so its drop ({salt} °C) was about twice sugar's ({sugar} °C).":
      "Cada unidad fórmula de cloruro de sodio se separa en dos iones, un ion de sodio y un ion cloruro, pero cada molécula de azúcar se queda completa. El mismo número de moles de sal pone el doble de partículas en el agua, así que su descenso ({salt} °C) fue más o menos el doble del del azúcar ({sugar} °C).",
    "The sugar tube had the most solute by mass ({grams} g) but the smallest drop. What does that tell you?":
      "El tubo de azúcar tenía más soluto en masa ({grams} g), pero el descenso más pequeño. ¿Qué te dice eso?",
    "The drop depends on...": "El descenso depende de...",
    "The drop depends on the number of dissolved particles, not on their mass. Sugar molecules are heavy, so {grams} g of sugar is only {mol} mol of particles. Only {saltGrams} g of salt makes twice as many particles, so it lowers the freezing point more.":
      "El descenso depende del número de partículas disueltas, no de su masa. Las moléculas de azúcar son pesadas, así que {grams} g de azúcar son solo {mol} mol de partículas. Solo {saltGrams} g de sal forman el doble de partículas, así que bajan más el punto de congelación.",
    "Road crews spread salt or calcium chloride on icy roads. Use your data to explain why. Which one works better, mole for mole?":
      "Los equipos de carreteras echan sal o cloruro de calcio en los caminos con hielo. Usa tus datos para explicar por qué. ¿Cuál funciona mejor, mol por mol?",
    "The salt dissolves in the thin layer of water on the ice...": "La sal se disuelve en la capa delgada de agua sobre el hielo...",
    "The salt dissolves in the thin layer of water on the ice and lowers its freezing point, so that water cannot freeze again and more ice melts, as long as it is not too cold. Mole for mole, calcium chloride works better because each formula unit makes 3 particles instead of 2. In my data it lowered the freezing point by {cacl2} °C, compared with {salt} °C for table salt.":
      "La sal se disuelve en la capa delgada de agua sobre el hielo y baja su punto de congelación, así que esa agua no puede volver a congelarse y se derrite más hielo, siempre que no haga demasiado frío. Mol por mol, el cloruro de calcio funciona mejor porque cada unidad fórmula forma 3 partículas en lugar de 2. En mis datos bajó el punto de congelación {cacl2} °C, comparado con {salt} °C de la sal de mesa.",
    "Predict: aluminum chloride splits into one aluminum ion and three chloride ions. If you dissolved {mol} mol of it in {water} g of water, about how far would the freezing point drop?":
      "Predice: el cloruro de aluminio se separa en un ion de aluminio y tres iones cloruro. Si disolvieras {mol} mol de él en {water} g de agua, ¿más o menos cuánto bajaría el punto de congelación?",
    "Aluminum chloride makes ... particles per formula unit, so...": "El cloruro de aluminio forma ... partículas por unidad fórmula, así que...",
    "Aluminum chloride makes 4 particles per formula unit, 4 times as many as sugar. So the drop should be about 4 × {sugar} = {al} °C. (The model predicts {alModel} °C. Real salt solutions drop a little less, because some ions stay paired.)":
      "El cloruro de aluminio forma 4 partículas por unidad fórmula, 4 veces más que el azúcar. Así que el descenso debería ser de unos 4 × {sugar} = {al} °C. (El modelo predice {alModel} °C. Las soluciones reales de sales bajan un poco menos, porque algunos iones se quedan en pares.)"
  });

  const copy = Object.freeze({title: "Freezing Point Depression Lab", es: Object.freeze(es)});
  const api = Object.freeze({copy, messages, questions});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="freezing-point-lab"]');
  if (root) root.addEventListener("fpd-data", event => event.detail.receive(api));
}());
