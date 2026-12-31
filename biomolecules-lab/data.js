(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lessons of Biology Unit 5 (Moléculas de
  // la vida): carbohidratos, azúcares simples, glucosa, almidón, lípidos, grasa, proteínas, clara de huevo, ensayo,
  // tubo de ensayo, lentes de seguridad, aceite vegetal. New terms (reactivo de Benedict, lugol, reactivo de Biuret,
  // papel estraza, mancha translúcida, baño María, control negativo, indicador, rojo ladrillo, café amarillento, azul
  // negro, alimento misterioso, grenetina, totopos, cacahuates) are in SPANISH_TERMS.md with their sources. Numbers keep
  // the decimal point.
  const es = {
    // Page, header and dialogs
    "Biomolecules Food Testing Lab": "Laboratorio de biomoléculas en los alimentos",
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
    "Test known samples for sugar, starch, protein and fat. Then use the same four tests to find out what is in three mystery foods.":
      "Haz pruebas de azúcar, almidón, proteína y grasa con muestras conocidas. Luego usa las mismas cuatro pruebas para descubrir qué tienen tres alimentos misteriosos.",
    "Parts 1 to 4: Run the worked example in Row 1. Then, for each row, tap a prediction and run the test.":
      "Partes 1 a 4: Haz el ejemplo resuelto de la fila 1. Luego, en cada fila, toca una predicción y haz la prueba.",
    "Part 5: Run all four tests on milk and on three mystery foods. Then name the nutrients in each mystery food.":
      "Parte 5: Haz las cuatro pruebas con leche y con tres alimentos misteriosos. Luego nombra los nutrientes de cada alimento misterioso.",
    "Use the Key terms bar for any word you do not know.": "Usa la barra de términos clave para cualquier palabra que no conozcas.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same mystery foods.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos alimentos misteriosos.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    "Lab progress": "Progreso del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "Real food tests give a range of shades. This lab shows one clear color for each result.":
      "Las pruebas reales con alimentos dan muchos tonos. Este laboratorio muestra un solo color claro para cada resultado.",
    "Benedict's solution finds simple sugars like glucose, fructose and the lactose in milk. It does not find starch or table sugar (sucrose) unless they are broken down first.":
      "El reactivo de Benedict detecta azúcares simples como la glucosa, la fructosa y la lactosa de la leche. No detecta el almidón ni el azúcar de mesa (sacarosa), a menos que primero se descompongan.",
    "The brown paper test is quick but rough. A wet sample needs longer to dry, and a food with only a little fat may leave a faint spot.":
      "La prueba del papel estraza es rápida pero poco precisa. Una muestra húmeda tarda más en secarse, y un alimento con poca grasa puede dejar una mancha tenue.",
    "Each run comes from a run number (a seed), so the same run number always gives the same mystery foods.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da los mismos alimentos misteriosos.",
    // Samples and foods
    "Water": "Agua",
    "Glucose solution, 0.5%": "Solución de glucosa, 0.5%",
    "Glucose solution, 1%": "Solución de glucosa, 1%",
    "Glucose solution, 2%": "Solución de glucosa, 2%",
    "Starch solution, 0.5%": "Solución de almidón, 0.5%",
    "Starch solution, 1%": "Solución de almidón, 1%",
    "Starch solution, 2%": "Solución de almidón, 2%",
    "Egg white solution, 1%": "Solución de clara de huevo, 1%",
    "Egg white solution, 5%": "Solución de clara de huevo, 5%",
    "Gelatin solution, 1%": "Solución de grenetina, 1%",
    "Vegetable oil": "Aceite vegetal",
    "Melted butter": "Mantequilla derretida",
    "Milk": "Leche",
    "Apple juice": "Jugo de manzana",
    "Potato": "Papa",
    "Nonfat yogurt": "Yogur descremado",
    "Avocado": "Aguacate",
    "Peanuts": "Cacahuates",
    "Cooked beans": "Frijoles cocidos",
    "Tortilla chips": "Totopos",
    "Banana": "Plátano",
    "Mystery food A": "Alimento misterioso A",
    "Mystery food B": "Alimento misterioso B",
    "Mystery food C": "Alimento misterioso C",
    "Mystery food": "Alimento misterioso",
    "Food {x}": "Alimento {x}",
    // Tests, reagents, nutrients
    "Sugar test": "Prueba de azúcares",
    "Starch test": "Prueba de almidón",
    "Protein test": "Prueba de proteínas",
    "Fat test": "Prueba de grasas",
    "sugar test": "prueba de azúcares",
    "starch test": "prueba de almidón",
    "protein test": "prueba de proteínas",
    "fat test": "prueba de grasas",
    "Mystery foods": "Alimentos misteriosos",
    "Sugar": "Azúcar",
    "Starch": "Almidón",
    "Protein": "Proteína",
    "Fat": "Grasa",
    "sugar": "azúcar",
    "starch": "almidón",
    "protein": "proteína",
    "fat": "grasa",
    "Simple sugar": "Azúcar simple",
    "Benedict's solution": "Reactivo de Benedict",
    "Iodine solution": "Lugol (solución de yodo)",
    "Biuret reagent": "Reactivo de Biuret",
    "Brown paper": "Papel estraza",
    "Hot-water bath": "Baño María",
    // Colors and what they mean
    "blue": "azul",
    "green": "verde",
    "yellow": "amarillo",
    "orange": "naranja",
    "brick red": "rojo ladrillo",
    "yellow-brown": "café amarillento",
    "dark blue": "azul oscuro",
    "blue-black": "azul negro",
    "light violet": "violeta claro",
    "purple": "morado",
    "no spot": "sin mancha",
    "see-through spot": "mancha translúcida",
    "no simple sugar": "sin azúcar simple",
    "a little simple sugar": "un poco de azúcar simple",
    "some simple sugar": "algo de azúcar simple",
    "more simple sugar": "más azúcar simple",
    "a lot of simple sugar": "mucho azúcar simple",
    "no starch": "sin almidón",
    "a lot of starch": "mucho almidón",
    "no protein": "sin proteína",
    "a lot of protein": "mucha proteína",
    "no fat": "sin grasa",
    "{color} ({meaning})": "{color} ({meaning})",
    "simple sugar": "azúcar simple",
    // Run bar
    "Run number {n}": "Número de ensayo {n}",
    "Every run has the same known samples and its own three mystery foods.": "Cada ensayo tiene las mismas muestras conocidas y sus propios tres alimentos misteriosos.",
    "A new run gives new mystery foods and clears your results. Start a new run?": "Un ensayo nuevo da alimentos misteriosos nuevos y borra tus resultados. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. The mystery foods are new, and your results are cleared.": "Ensayo nuevo. Los alimentos misteriosos son nuevos y tus resultados se borraron.",
    // Key terms
    "Key terms": "Términos clave",
    "Tap a word to see what it means.": "Toca una palabra para ver qué significa.",
    "indicator": "indicador",
    "A chemical that changes color when a certain kind of molecule is there.": "Una sustancia química que cambia de color cuando hay cierto tipo de molécula.",
    "control": "control",
    "A test with a known answer. You compare the other tests with it.": "Una prueba con una respuesta conocida. Con ella comparas las demás pruebas.",
    "positive result": "resultado positivo",
    "The color changes, so the molecule is there.": "El color cambia, así que la molécula está presente.",
    "A small sugar, like glucose. Benedict's solution finds it.": "Un azúcar pequeño, como la glucosa. El reactivo de Benedict lo detecta.",
    "A long chain of glucose that plants store. Iodine finds it.": "Una cadena larga de glucosa que guardan las plantas. El lugol la detecta.",
    "lipid": "lípido",
    "A fat or an oil. It leaves a see-through spot on paper.": "Una grasa o un aceite. Deja una mancha translúcida en el papel.",
    "in English: {word}": "en inglés: {word}",
    "in Spanish: {word}": "en español: {word}",
    // Track and bench
    "(done)": "(completada)",
    "(now)": "(ahora)",
    "(next)": "(después)",
    "Part {n} of 5": "Parte {n} de 5",
    "A rack of five test tubes stands in a hot-water bath.": "Una gradilla con cinco tubos de ensayo está en un baño María.",
    "A sheet of brown paper with five drops, held up to the light.": "Una hoja de papel estraza con cinco gotas, puesta a contraluz.",
    "A rack of five test tubes.": "Una gradilla con cinco tubos de ensayo.",
    "Row {n}, {sample}: {result}.": "Fila {n}, {sample}: {result}.",
    "Row {n}, {sample}: not tested yet.": "Fila {n}, {sample}: todavía sin probar.",
    "A spot plate with four rows of food samples and four tests.": "Una placa de toque con cuatro filas de muestras de alimentos y cuatro pruebas.",
    "Worked example": "Ejemplo resuelto",
    "{test} results": "Resultados: {test}",
    "Row": "Fila",
    "Sample": "Muestra",
    "Prediction": "Predicción",
    "Color": "Color",
    "What it means": "Qué significa",
    "Not tested yet": "Todavía sin probar",
    "Food test results": "Resultados de las pruebas con alimentos",
    "Food": "Alimento",
    // Task card
    "Go on to {part}": "Seguir con {part}",
    "Rows": "Filas",
    "Row {n}": "Fila {n}",
    "More": "Más",
    "Same": "Igual",
    "Less": "Menos",
    "Fewer": "Menos",
    "Tap a prediction first. Then Run unlocks.": "Primero toca una predicción. Así se desbloquea el botón para hacer la prueba.",
    "Reagent: {reagent}": "Reactivo: {reagent}",
    "Add 10 drops of Benedict's solution to each tube. Heat the tubes in a hot-water bath for 2 minutes. Blue means no simple sugar. Green, yellow, orange and brick red mean more and more sugar.":
      "Agrega 10 gotas de reactivo de Benedict a cada tubo. Calienta los tubos en baño María por 2 minutos. Azul significa que no hay azúcar simple. Verde, amarillo, naranja y rojo ladrillo significan cada vez más azúcar.",
    "Add 3 drops of iodine solution to each tube. Do not heat. Yellow-brown means no starch. Dark blue or blue-black means starch.":
      "Agrega 3 gotas de lugol a cada tubo. No calientes. Café amarillento significa que no hay almidón. Azul oscuro o azul negro significa que hay almidón.",
    "Add 10 drops of biuret reagent to each tube. Do not heat. Blue means no protein. Light violet or purple means protein.":
      "Agrega 10 gotas de reactivo de Biuret a cada tubo. No calientes. Azul significa que no hay proteína. Violeta claro o morado significa que hay proteína.",
    "Put one drop of each sample on brown paper. Let it dry for 10 minutes, then hold the paper up to the light. A see-through spot means fat. Water dries and leaves no spot.":
      "Pon una gota de cada muestra en papel estraza. Deja que se seque 10 minutos y luego pon el papel a contraluz. Una mancha translúcida significa que hay grasa. El agua se seca y no deja mancha.",
    "Safety: wear goggles. Benedict's solution can hurt your eyes, and the hot-water bath can burn. Use a test tube holder.":
      "Seguridad: usa lentes de seguridad. El reactivo de Benedict puede lastimar tus ojos y el baño María puede quemar. Usa unas pinzas para tubo de ensayo.",
    "Safety: wear goggles. Iodine solution stains skin and clothes.": "Seguridad: usa lentes de seguridad. El lugol mancha la piel y la ropa.",
    "Safety: wear goggles. Biuret reagent can burn skin and eyes. Rinse any spill with lots of water.":
      "Seguridad: usa lentes de seguridad. El reactivo de Biuret puede quemar la piel y los ojos. Enjuaga cualquier derrame con mucha agua.",
    "Safety: never taste anything in the lab, even food samples.": "Seguridad: nunca pruebes nada en el laboratorio, ni siquiera las muestras de alimentos.",
    "more": "más",
    "the same amount of": "la misma cantidad de",
    "less": "menos",
    "Only the sample changes. Everything else stays the same.": "Solo cambia la muestra. Todo lo demás se queda igual.",
    "Start with the worked example. Row 1 is water, the negative control.": "Empieza con el ejemplo resuelto. La fila 1 es agua, el control negativo.",
    "Run the example trial (Row 1)": "Hacer el ensayo de ejemplo (fila 1)",
    "Row {n}: {sample}": "Fila {n}: {sample}",
    "Predict: compared with Row {prev} ({before}), will Row {n} show more {nutrient}, the same, or less?":
      "Predice: comparada con la fila {prev} ({before}), ¿la fila {n} mostrará más {nutrient}, lo mismo o menos?",
    "Run the test": "Hacer la prueba",
    "Prediction: {word}. Run is unlocked.": "Predicción: {word}. Ya puedes hacer la prueba.",
    "All five tubes are tested. Benedict's solution finds simple sugar like glucose. The more glucose, the further the color goes from blue toward brick red. Starch did not change it.":
      "Ya probaste los cinco tubos. El reactivo de Benedict detecta azúcares simples como la glucosa. Entre más glucosa, más se aleja el color del azul hacia el rojo ladrillo. El almidón no lo cambió.",
    "All five tubes are tested. Iodine turns blue-black only with starch. Glucose and egg white stayed yellow-brown, like water.":
      "Ya probaste los cinco tubos. El lugol se vuelve azul negro solo con almidón. La glucosa y la clara de huevo se quedaron café amarillento, como el agua.",
    "All five tubes are tested. Biuret reagent turns violet with protein, and darker with more protein. Glucose stayed blue, like water.":
      "Ya probaste los cinco tubos. El reactivo de Biuret se vuelve violeta con proteína, y más oscuro con más proteína. La glucosa se quedó azul, como el agua.",
    "All five drops are tested. Oil and butter left see-through spots that stayed after drying. Water, glucose and egg white dried with no spot.":
      "Ya probaste las cinco gotas. El aceite y la mantequilla dejaron manchas translúcidas que se quedaron después de secarse. El agua, la glucosa y la clara de huevo se secaron sin mancha.",
    "Worked example. Row 1 is water, the negative control. Its result is {result}. Compare every other row with this one.":
      "Ejemplo resuelto. La fila 1 es agua, el control negativo. Su resultado es {result}. Compara cada una de las demás filas con esta.",
    "Row 1: worked example": "Fila 1: ejemplo resuelto",
    "Compared with Row {prev}, it shows {change} {nutrient}.": "Comparada con la fila {prev}, muestra {change} {nutrient}.",
    "Your prediction matched.": "Tu predicción coincidió.",
    "Your prediction did not match. A surprise is a chance to learn: look at what is in the tube.":
      "Tu predicción no coincidió. Una sorpresa es una oportunidad para aprender: fíjate en lo que hay en el tubo.",
    "Last result": "Último resultado",
    // Part 5
    "Worked example. Row 1 is milk.": "Ejemplo resuelto. La fila 1 es leche.",
    "{test}: {result}.": "{test}: {result}.",
    "{test}: {result}": "{test}: {result}",
    "Three tests are positive, so milk has simple sugar, protein and fat. It has no starch.":
      "Tres pruebas son positivas, así que la leche tiene azúcar simple, proteína y grasa. No tiene almidón.",
    "Row {n}, {sample}:": "Fila {n}, {sample}:",
    "{n} positive test. Row {prev} had {m}.": "{n} prueba positiva. La fila {prev} tuvo {m}.",
    "{n} positive tests. Row {prev} had {m}.": "{n} pruebas positivas. La fila {prev} tuvo {m}.",
    "Run all four tests on each food. Row 1 is milk, a worked example. Then test three mystery foods and find out which nutrients each one has.":
      "Haz las cuatro pruebas con cada alimento. La fila 1 es leche, un ejemplo resuelto. Luego prueba tres alimentos misteriosos y descubre qué nutrientes tiene cada uno.",
    "Every food gets the same four tests, done the same way as in parts 1 to 4.": "Cada alimento recibe las mismas cuatro pruebas, hechas igual que en las partes 1 a 4.",
    "Predict: compared with Row {prev} ({before}), will Row {n} have more positive tests, the same number, or fewer?":
      "Predice: comparada con la fila {prev} ({before}), ¿la fila {n} tendrá más pruebas positivas, el mismo número o menos?",
    "Run all four tests": "Hacer las cuatro pruebas",
    "Name the nutrients": "Nombra los nutrientes",
    "Pick a mystery food. Tap every nutrient its tests show, then check. Then choose which food it could be.":
      "Elige un alimento misterioso. Toca cada nutriente que muestran sus pruebas y luego comprueba. Después elige qué alimento podría ser.",
    "Which nutrients does {food} contain? Tap every one.": "¿Qué nutrientes contiene el {food}? Toca cada uno.",
    "Check": "Comprobar",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Right. {food} contains {list}.": "Correcto. El {food} contiene {list}.",
    "Look again at the {test} for {food}: {result}.": "Vuelve a mirar la {test} del {food}: {result}.",
    "All three mystery foods are named. Each test finds one kind of molecule, so the four results together show what a food is made of.":
      "Ya nombraste los tres alimentos misteriosos. Cada prueba detecta un tipo de molécula, así que los cuatro resultados juntos muestran de qué está hecho un alimento.",
    "Which food could {food} be?": "¿Qué alimento podría ser el {food}?",
    "Pick one answer.": "Elige una respuesta.",
    "Right. {name} gives the same four results as {food}.": "Correcto. {name} da los mismos cuatro resultados que el {food}.",
    "{name}: {test}, {result}. {food}: {mine}.": "{name}: {test}, {result}. {food}: {mine}.",
    "none of the four nutrients": "ninguno de los cuatro nutrientes",
    "{a} only": "solo {a}",
    "{a} and {b}": "{a} y {b}",
    "{a}, {b} and {c}": "{a}, {b} y {c}",
    // Copy my data (shared/zsa-labkit.js)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "{test}, Row {n}: {sample}": "{test}, fila {n}: {sample}",
    "Worked example. Result: {result}": "Ejemplo resuelto. Resultado: {result}",
    "Prediction: {arrow} {word}. Result: {result}": "Predicción: {arrow} {word}. Resultado: {result}",
    "{food}: nutrients": "{food}: nutrientes",
    "{food}: could be": "{food}: podría ser",
    "Open this run": "Abrir este ensayo",
    // Lab check (shared runner labels)
    "Lab check": "Comprobación del laboratorio",
    "Question {current} of {total}": "Pregunta {current} de {total}",
    "Set up the lab": "Preparar el laboratorio",
    "The lab is set up. Follow the question and use the lab controls.": "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.",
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
    "The water control": "El control de agua",
    "Row 1 of every test is water. Why is water tested too?": "La fila 1 de cada prueba es agua. ¿Por qué también se prueba el agua?",
    "It shows what a negative result looks like, so you can compare the other rows with it.":
      "Muestra cómo se ve un resultado negativo, para que puedas comparar las demás filas con él.",
    "Water has a little of every nutrient, so it is a positive control.": "El agua tiene un poco de cada nutriente, así que es un control positivo.",
    "Water makes the reagent work faster.": "El agua hace que el reactivo funcione más rápido.",
    "It rinses the test tube before the real tests.": "Enjuaga el tubo de ensayo antes de las pruebas de verdad.",
    "Water has no sugar, starch, protein or fat. Every test stays negative with water.":
      "El agua no tiene azúcar, almidón, proteína ni grasa. Todas las pruebas salen negativas con agua.",
    "Every tube gets the same reagent and the same time. The water tube is there to compare with.":
      "Cada tubo recibe el mismo reactivo y el mismo tiempo. El tubo de agua está ahí para comparar.",
    "The water tube is tested like every other tube, and its color is recorded in Row 1.":
      "El tubo de agua se prueba como cualquier otro tubo, y su color se anota en la fila 1.",
    "Water has none of the four nutrients, so its color is the negative result. A tube that looks different from Row 1 has the nutrient.":
      "El agua no tiene ninguno de los cuatro nutrientes, así que su color es el resultado negativo. Un tubo que se ve distinto a la fila 1 tiene el nutriente.",
    // Lab check, question 2
    "The most sugar": "La mayor cantidad de azúcar",
    "Run the sugar test on all five tubes. Which color shows the most simple sugar?": "Haz la prueba de azúcares con los cinco tubos. ¿Qué color muestra la mayor cantidad de azúcar simple?",
    "Brick red": "Rojo ladrillo",
    "Green": "Verde",
    "Yellow": "Amarillo",
    "Blue": "Azul",
    "Green came from the 0.5% glucose tube, the least glucose that changed the color.": "El verde salió del tubo con glucosa al 0.5%, la menor cantidad de glucosa que cambió el color.",
    "Yellow came from the 1% glucose tube. The 2% tube went further from blue.": "El amarillo salió del tubo con glucosa al 1%. El tubo al 2% se alejó más del azul.",
    "Blue means no simple sugar, like water and the starch solution.": "Azul significa que no hay azúcar simple, como en el agua y la solución de almidón.",
    "The 2% glucose tube turned brick red. The more simple sugar, the further the color goes from blue: green, yellow, orange, then brick red.":
      "El tubo con glucosa al 2% se volvió rojo ladrillo. Entre más azúcar simple, más se aleja el color del azul: verde, amarillo, naranja y luego rojo ladrillo.",
    // Lab check, question 3
    "Starch in the sugar test": "El almidón en la prueba de azúcares",
    "Starch is a chain of glucose. It turns blue-black with iodine, but it stays blue in the sugar test. Why?":
      "El almidón es una cadena de glucosa. Se vuelve azul negro con lugol, pero se queda azul en la prueba de azúcares. ¿Por qué?",
    "Benedict's solution finds simple sugars, not long chains like starch.": "El reactivo de Benedict detecta azúcares simples, no cadenas largas como el almidón.",
    "The starch tube was not heated.": "El tubo de almidón no se calentó.",
    "Starch has no glucose in it.": "El almidón no tiene glucosa.",
    "Iodine turns every sample blue-black.": "El lugol vuelve azul negro cualquier muestra.",
    "Every tube in the sugar test sits in the same hot-water bath for 2 minutes.": "Cada tubo de la prueba de azúcares está en el mismo baño María por 2 minutos.",
    "Starch is made of many glucose units joined in a chain.": "El almidón está hecho de muchas unidades de glucosa unidas en una cadena.",
    "Water, glucose and egg white stayed yellow-brown with iodine. Only starch turned blue-black.":
      "El agua, la glucosa y la clara de huevo se quedaron café amarillento con lugol. Solo el almidón se volvió azul negro.",
    "Benedict's solution reacts with simple sugars like glucose. In starch, the glucose units are joined in a long chain, so the sugar test stays blue until the starch is broken down.":
      "El reactivo de Benedict reacciona con azúcares simples como la glucosa. En el almidón, las unidades de glucosa están unidas en una cadena larga, así que la prueba de azúcares se queda azul hasta que el almidón se descompone.",
    // Lab check, question 4
    "Nutrients in Mystery food A": "Nutrientes del Alimento misterioso A",
    "Run all four tests on Mystery food A. Which nutrients does it contain?": "Haz las cuatro pruebas con el Alimento misterioso A. ¿Qué nutrientes contiene?",
    "Look again at the {w1Test}: {w1Result}.": "Vuelve a mirar la {w1Test}: {w1Result}.",
    "Look again at the {w2Test}: {w2Result}.": "Vuelve a mirar la {w2Test}: {w2Result}.",
    "Look again at the {w3Test}: {w3Result}.": "Vuelve a mirar la {w3Test}: {w3Result}.",
    "Mystery food A results: {aResults}. Its nutrients: {aSet}.": "Resultados del Alimento misterioso A: {aResults}. Sus nutrientes: {aSet}.",
    // Lab check, question 5
    "Name Mystery food B": "Nombra el Alimento misterioso B",
    "Run all four tests on Mystery food B. Which food could it be?": "Haz las cuatro pruebas con el Alimento misterioso B. ¿Qué alimento podría ser?",
    "{f1}: {f1Test}, {f1Result}. Mystery food B: {f1Mine}.": "{f1}: {f1Test}, {f1Result}. Alimento misterioso B: {f1Mine}.",
    "{f2}: {f2Test}, {f2Result}. Mystery food B: {f2Mine}.": "{f2}: {f2Test}, {f2Result}. Alimento misterioso B: {f2Mine}.",
    "{f3}: {f3Test}, {f3Result}. Mystery food B: {f3Mine}.": "{f3}: {f3Test}, {f3Result}. Alimento misterioso B: {f3Mine}.",
    "Mystery food B contains {bSet}. {bFood} gives the same four results.": "El Alimento misterioso B contiene {bSet}. {bFood} da los mismos cuatro resultados."
  };
  const copy = Object.freeze({title: "Biomolecules Food Testing Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no mystery food, color or nutrient is written here. Each wrong choice is a common mistake. setup is the
  // part (and mystery food) the question needs. The question ids and titles are also the completion code's stat keys
  // and labels (BMLC).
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
      {id: "control", title: "The water control", setup: {part: 1},
        question: "Row 1 of every test is water. Why is water tested too?",
        choices: [["right", "It shows what a negative result looks like, so you can compare the other rows with it.", null],
          ["positive", "Water has a little of every nutrient, so it is a positive control.", "positive"],
          ["faster", "Water makes the reagent work faster.", "faster"],
          ["rinse", "It rinses the test tube before the real tests.", "rinse"]],
        feedback: {
          positive: "Water has no sugar, starch, protein or fat. Every test stays negative with water.",
          faster: "Every tube gets the same reagent and the same time. The water tube is there to compare with.",
          rinse: "The water tube is tested like every other tube, and its color is recorded in Row 1."
        },
        explanation: "Water has none of the four nutrients, so its color is the negative result. A tube that looks different from Row 1 has the nutrient."},
      {id: "sugar", title: "The most sugar", setup: {part: 1},
        question: "Run the sugar test on all five tubes. Which color shows the most simple sugar?",
        choices: [["right", "Brick red", null], ["green", "Green", "green"], ["yellow", "Yellow", "yellow"], ["blue", "Blue", "blue"]],
        feedback: {
          green: "Green came from the 0.5% glucose tube, the least glucose that changed the color.",
          yellow: "Yellow came from the 1% glucose tube. The 2% tube went further from blue.",
          blue: "Blue means no simple sugar, like water and the starch solution."
        },
        explanation: "The 2% glucose tube turned brick red. The more simple sugar, the further the color goes from blue: green, yellow, orange, then brick red."},
      {id: "starch", title: "Starch in the sugar test", setup: {part: 2},
        question: "Starch is a chain of glucose. It turns blue-black with iodine, but it stays blue in the sugar test. Why?",
        choices: [["right", "Benedict's solution finds simple sugars, not long chains like starch.", null],
          ["heat", "The starch tube was not heated.", "heat"],
          ["none", "Starch has no glucose in it.", "none"],
          ["iodine", "Iodine turns every sample blue-black.", "iodine"]],
        feedback: {
          heat: "Every tube in the sugar test sits in the same hot-water bath for 2 minutes.",
          none: "Starch is made of many glucose units joined in a chain.",
          iodine: "Water, glucose and egg white stayed yellow-brown with iodine. Only starch turned blue-black."
        },
        explanation: "Benedict's solution reacts with simple sugars like glucose. In starch, the glucose units are joined in a long chain, so the sugar test stays blue until the starch is broken down."},
      {id: "foodA", title: "Nutrients in Mystery food A", setup: {part: 5, food: "a"},
        question: "Run all four tests on Mystery food A. Which nutrients does it contain?",
        choices: [["right", "{aSet}", null], ["w1", "{w1Set}", "w1"], ["w2", "{w2Set}", "w2"], ["w3", "{w3Set}", "w3"]],
        feedback: {
          w1: "Look again at the {w1Test}: {w1Result}.",
          w2: "Look again at the {w2Test}: {w2Result}.",
          w3: "Look again at the {w3Test}: {w3Result}."
        },
        explanation: "Mystery food A results: {aResults}. Its nutrients: {aSet}."},
      {id: "foodB", title: "Name Mystery food B", setup: {part: 5, food: "b"},
        question: "Run all four tests on Mystery food B. Which food could it be?",
        choices: [["right", "{bFood}", null], ["f1", "{f1}", "f1"], ["f2", "{f2}", "f2"], ["f3", "{f3}", "f3"]],
        feedback: {
          f1: "{f1}: {f1Test}, {f1Result}. Mystery food B: {f1Mine}.",
          f2: "{f2}: {f2Test}, {f2Result}. Mystery food B: {f2Mine}.",
          f3: "{f3}: {f3Test}, {f3Result}. Mystery food B: {f3Mine}."
        },
        explanation: "Mystery food B contains {bSet}. {bFood} gives the same four results."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="biomolecules-lab"]');
  if (root) root.addEventListener("zsa-bm:request-data", event => event.detail.receive(api));
}());
