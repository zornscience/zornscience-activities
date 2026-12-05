(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lessons of Biology Unit 10 (Herencia:
  // Meiosis; Trastornos cromosómicos y cariotipos) and Unit 7 (Mitosis): meiosis, mitosis, cromosoma, cromosomas
  // homólogos, diploide, haploide, gameto, cigoto, óvulo, espermatozoide, alelo, entrecruzamiento, distribución
  // independiente, fecundación, no disyunción, trisomía 21, copiado, unidades de ADN. New terms (célula modelo,
  // combinación nueva and combinaciones originales, cuadros for squares, seguimiento de la meiosis) are in
  // SPANISH_TERMS.md with their sources. Numbers are small whole numbers.
  const es = {
    // Page, header and dialogs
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
    "Use the Key terms bar for any word you do not know.": "Usa la barra de términos clave para cualquier palabra que no conozcas.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    "Lab progress": "Progreso del laboratorio",
    "Run the worked example in Row 1. Then, for each row, tap a prediction and run the trial.":
      "Haz el ejemplo resuelto de la fila 1. Luego, en cada fila, toca una predicción y haz el ensayo.",
    "About this model": "Acerca de este modelo",
    // Run bar
    "Run number {n}": "Número de ensayo {n}",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    // Key terms
    "Key terms": "Términos clave",
    "Tap a word to see what it means.": "Toca una palabra para ver qué significa.",
    "in English: {word}": "en inglés: {word}",
    "in Spanish: {word}": "en español: {word}",
    // Track
    "(done)": "(completada)",
    "(now)": "(ahora)",
    "(next)": "(después)",
    "Part {n} of 4": "Parte {n} de 4",
    // Microscope view and focus knob
    "Run Row 1 to start.": "Haz la fila 1 para empezar.",
    // Cell model
    "Not run yet": "Todavía sin hacer",
    // Results table
    "{part}: results": "{part}: resultados",
    "Row": "Fila",
    "Prediction": "Predicción",
    "Worked example": "Ejemplo resuelto",
    // Task card
    "Rows": "Filas",
    "Row {n}": "Fila {n}",
    "Start with the worked example in Row 1.": "Empieza con el ejemplo resuelto de la fila 1.",
    "Run the example trial (Row 1)": "Hacer el ensayo de ejemplo (fila 1)",
    "Row 1: worked example": "Fila 1: ejemplo resuelto",
    "Row {n}: {trial}": "Fila {n}: {trial}",
    "Run the trial": "Hacer el ensayo",
    "Tap a prediction first. Then Run unlocks.": "Primero toca una predicción. Así se desbloquea el botón para hacer el ensayo.",
    "Prediction: {word}. Run is unlocked.": "Predicción: {word}. Ya puedes hacer el ensayo.",
    "Last result": "Último resultado",
    "Row {n}, {trial}: {result}.": "Fila {n}, {trial}: {result}.",
    "Compared with Row {prev}, {change}.": "Comparado con la fila {prev}, {change}.",
    "Your prediction matched.": "Tu predicción coincidió.",
    "Your prediction did not match. A surprise is a chance to learn: look closely at the picture and the table.":
      "Tu predicción no coincidió. Una sorpresa es una oportunidad para aprender: observa con cuidado la imagen y la tabla.",
    "Go on to {part}": "Seguir con {part}",
    // Copy my data (shared/zsa-labkit.js)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.":
      "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "{part}, Row {n}: {trial}": "{part}, fila {n}: {trial}",
    "Worked example. Result: {result}": "Ejemplo resuelto. Resultado: {result}",
    "Prediction: {arrow} {word}. Result: {result}": "Predicción: {arrow} {word}. Resultado: {result}",
    "Open this run": "Abrir este ensayo",
    // Lab check (shared runner labels)
    "Lab check": "Comprobación del laboratorio",
    "Question {current} of {total}": "Pregunta {current} de {total}",
    "Set up the lab": "Preparar el laboratorio",
    "The lab is set up. Follow the question and use the lab controls.":
      "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.",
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
    // Page and About this model (this lab)
    "Meiosis and Crossing Over Lab": "Laboratorio de meiosis y entrecruzamiento",
    "Follow one cell through meiosis, then change one thing at a time and see how meiosis makes gametes that are all different.":
      "Sigue una célula durante la meiosis y luego cambia una cosa a la vez para ver cómo la meiosis produce gametos que son todos distintos.",
    "Read the picture and the table after each run. Each later row changes only one thing.":
      "Lee la imagen y la tabla después de cada ensayo. Cada fila siguiente cambia solo una cosa.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same model cell.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir la misma célula modelo.",
    "Model cell": "Célula modelo",
    "Real cells have more chromosomes than this model. Human body cells have 23 pairs. The model cell has only 2 to 4 pairs so you can see every chromosome.":
      "Las células reales tienen más cromosomas que este modelo. Las células del cuerpo humano tienen 23 pares. La célula modelo tiene solo de 2 a 4 pares para que puedas ver cada cromosoma.",
    "In Part 3, exactly one crossover happens in each meiosis, and it is equally likely to land on any square. In real cells, a chromosome pair can have one to three crossovers, and some places get more than others.":
      "En la parte 3 ocurre exactamente un entrecruzamiento en cada meiosis, y puede caer en cualquier cuadro con la misma probabilidad. En las células reales, un par de cromosomas puede tener de uno a tres entrecruzamientos, y en algunos lugares ocurren más que en otros.",
    "In Part 4, only one pair fails to separate. Most real gametes with the wrong number of chromosomes never make a baby. Trisomy 21 is one that can.":
      "En la parte 4 solo un par no se separa. La mayoría de los gametos reales con un número incorrecto de cromosomas nunca llegan a formar un bebé. La trisomía 21 es un caso en que sí puede pasar.",
    "Each run comes from a run number (a seed), so the same run number always gives the same model cell.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da la misma célula modelo.",
    // Run bar
    "Model cell ready: {pairs} pairs of chromosomes (2n = {diploid}).": "Célula modelo lista: {pairs} pares de cromosomas (2n = {diploid}).",
    "A new run gives a new model cell and clears your results. Start a new run?": "Un ensayo nuevo da una célula modelo nueva y borra tus resultados. ¿Empezar un ensayo nuevo?",
    "New run. The model cell is new, and your results are cleared.": "Ensayo nuevo. La célula modelo es nueva y se borraron tus resultados.",
    // Parts and names
    "Halving the chromosomes": "Reducción a la mitad de los cromosomas",
    "Independent assortment": "Distribución independiente",
    "Crossing over": "Entrecruzamiento",
    "Nondisjunction": "No disyunción",
    "Before copying": "Antes del copiado",
    "After copying": "Después del copiado",
    "After meiosis I": "Después de la meiosis I",
    "After meiosis II": "Después de la meiosis II",
    "Normal meiosis": "Meiosis normal",
    "Error in meiosis II": "Error en la meiosis II",
    "Error in meiosis I": "Error en la meiosis I",
    "1 pair of chromosomes": "1 par de cromosomas",
    "{n} pairs of chromosomes": "{n} pares de cromosomas",
    "Genes {d} squares apart": "Genes a {d} cuadros de distancia",
    // What each part measures (each Spanish measure brings its own article) and the predictions
    "number of chromosomes in each cell": "el número de cromosomas en cada célula",
    "number of kinds of gametes": "el número de tipos de gametos",
    "number of gametes with a new combination": "el número de gametos con una combinación nueva",
    "number of gametes with the wrong number": "el número de gametos con un número incorrecto de cromosomas",
    "Predict: compared with Row {prev} ({before}), what will the {measure} be in Row {n}?":
      "Predice: comparado con la fila {prev} ({before}), ¿cómo será {measure} en la fila {n}?",
    "More": "Más",
    "Same": "Igual",
    "Fewer": "Menos",
    "each cell has more chromosomes": "cada célula tiene más cromosomas",
    "each cell has the same number of chromosomes": "cada célula tiene el mismo número de cromosomas",
    "each cell has fewer chromosomes": "cada célula tiene menos cromosomas",
    "the cell can make more kinds of gametes": "la célula puede producir más tipos de gametos",
    "the cell can make the same number of kinds of gametes": "la célula puede producir el mismo número de tipos de gametos",
    "the cell can make fewer kinds of gametes": "la célula puede producir menos tipos de gametos",
    "more gametes have a new combination": "más gametos tienen una combinación nueva",
    "the same number of gametes have a new combination": "el mismo número de gametos tiene una combinación nueva",
    "fewer gametes have a new combination": "menos gametos tienen una combinación nueva",
    "more gametes have the wrong number of chromosomes": "más gametos tienen un número incorrecto de cromosomas",
    "the same number of gametes have the wrong number of chromosomes": "el mismo número de gametos tiene un número incorrecto de cromosomas",
    "fewer gametes have the wrong number of chromosomes": "menos gametos tienen un número incorrecto de cromosomas",
    // Results
    "1 cell with {c} chromosomes": "1 célula con {c} cromosomas",
    "{cells} cells, each with {c} chromosomes": "{cells} células, cada una con {c} cromosomas",
    "1 unit of DNA in each cell": "1 unidad de ADN en cada célula",
    "{dna} units of DNA in each cell": "{dna} unidades de ADN en cada célula",
    "{kinds} kinds of gametes ({math})": "{kinds} tipos de gametos ({math})",
    "{recombinant} of 100 gametes have a new combination (Ab or aB)": "{recombinant} de 100 gametos tienen una combinación nueva (Ab o aB)",
    "All 4 gametes have {c} chromosomes": "Los 4 gametos tienen {c} cromosomas",
    "Gametes with {list} chromosomes; {wrong} of 4 have the wrong number": "Gametos con {list} cromosomas; {wrong} de 4 tienen un número incorrecto",
    // Key terms
    "homologous chromosomes": "cromosomas homólogos",
    "A matching pair of chromosomes, one from each parent. They carry the same genes.":
      "Un par de cromosomas que coinciden, uno de cada progenitor. Llevan los mismos genes.",
    "diploid": "diploide",
    "A cell with two sets of chromosomes (2n), one set from each parent, like a body cell.":
      "Una célula con dos juegos de cromosomas (2n), un juego de cada progenitor, como una célula del cuerpo.",
    "haploid": "haploide",
    "A cell with one set of chromosomes (n), like an egg or a sperm cell.": "Una célula con un juego de cromosomas (n), como un óvulo o un espermatozoide.",
    "gamete": "gameto",
    "A sex cell, such as an egg or a sperm cell. Meiosis makes gametes.": "Una célula sexual, como un óvulo o un espermatozoide. La meiosis produce los gametos.",
    "crossing over": "entrecruzamiento",
    "Homologous chromosomes swap matching pieces in meiosis I. This makes new combinations of alleles.":
      "Los cromosomas homólogos intercambian pedazos que coinciden en la meiosis I. Esto produce nuevas combinaciones de alelos.",
    "nondisjunction": "no disyunción",
    "Chromosomes do not separate in meiosis, so a gamete gets one too many or too few.":
      "Los cromosomas no se separan en la meiosis, así que un gameto recibe uno de más o de menos.",
    // The bench
    "Meiosis tracker": "Seguimiento de la meiosis",
    "Kinds of gametes": "Tipos de gametos",
    "A chromosome pair": "Un par de cromosomas",
    "Four gametes": "Cuatro gametos",
    "Meiosis tracker: not run yet.": "Seguimiento de la meiosis: todavía sin hacer.",
    "Meiosis tracker.": "Seguimiento de la meiosis.",
    "1 chromosome": "1 cromosoma",
    "{c} chromosomes": "{c} cromosomas",
    "From the mother": "De la madre",
    "From the father": "Del padre",
    "Kinds of gametes: not run yet.": "Tipos de gametos: todavía sin hacer.",
    "Kinds of gametes, {trial}.": "Tipos de gametos, {trial}.",
    "Each circle is one kind of gamete.": "Cada círculo es un tipo de gameto.",
    "Pairs of chromosomes": "Pares de cromosomas",
    "A chromosome pair: not run yet.": "Un par de cromosomas: todavía sin hacer.",
    "A chromosome pair, {trial}.": "Un par de cromosomas, {trial}.",
    "Before crossing over": "Antes del entrecruzamiento",
    "After one crossover between the genes": "Después de un entrecruzamiento entre los genes",
    "new": "nueva",
    "1 square": "1 cuadro",
    "{d} squares": "{d} cuadros",
    "Distance between genes": "Distancia entre los genes",
    "New combinations": "Combinaciones nuevas",
    "{r} of 100": "{r} de 100",
    "Four gametes: not run yet.": "Cuatro gametos: todavía sin hacer.",
    "Four gametes, {trial}.": "Cuatro gametos, {trial}.",
    "Each gamete should have {c} chromosomes.": "Cada gameto debe tener {c} cromosomas.",
    "Wrong number": "Número incorrecto",
    "Under each gamete: how many chromosomes it has.": "Bajo cada gameto: cuántos cromosomas tiene.",
    "Should have": "Debe tener",
    "{w} of 4": "{w} de 4",
    // Results table
    "Stage": "Etapa",
    "Error": "Error",
    "Distance between genes (squares)": "Distancia entre los genes (cuadros)",
    "Cells": "Células",
    "Chromosomes in each cell": "Cromosomas en cada célula",
    "Copies of each chromosome": "Copias de cada cromosoma",
    "DNA in each cell (units)": "ADN en cada célula (unidades)",
    "How to count": "Cómo contar",
    "Old combinations (AB or ab)": "Combinaciones originales (AB o ab)",
    "New combinations (Ab or aB)": "Combinaciones nuevas (Ab o aB)",
    "Chromosomes in each gamete": "Cromosomas en cada gameto",
    "Gametes with the wrong number": "Gametos con un número incorrecto",
    // Task card
    "Your model cell has {pairs} pairs of chromosomes, {diploid} in all. Blue ones came from the mother and orange ones from the father. Follow the cell through meiosis one stage at a time and count the chromosomes in each cell.":
      "Tu célula modelo tiene {pairs} pares de cromosomas, {diploid} en total. Los azules vienen de la madre y los anaranjados del padre. Sigue la célula durante la meiosis, una etapa a la vez, y cuenta los cromosomas en cada célula.",
    "Each pair of chromosomes sorts into the gametes on its own. Change how many pairs the cell has and count the different kinds of gametes it can make.":
      "Cada par de cromosomas se reparte en los gametos de forma independiente. Cambia cuántos pares tiene la célula y cuenta los tipos distintos de gametos que puede producir.",
    "Gene A and gene B are on the same chromosome. One chromosome of the pair carries A and B, and the other carries a and b. In each meiosis, one crossover lands somewhere along the chromosome. Change how far apart the genes are and count the gametes, out of 100, with a new combination: Ab or aB.":
      "El gen A y el gen B están en el mismo cromosoma. Un cromosoma del par lleva A y B, y el otro lleva a y b. En cada meiosis ocurre un entrecruzamiento en algún lugar del cromosoma. Cambia qué tan separados están los genes y cuenta los gametos, de 100, con una combinación nueva: Ab o aB.",
    "Your model cell has {pairs} pairs of chromosomes, so each gamete should have {pairs}. In some rows, one pair does not separate. Count the gametes with the wrong number of chromosomes.":
      "Tu célula modelo tiene {pairs} pares de cromosomas, así que cada gameto debe tener {pairs}. En algunas filas, un par no se separa. Cuenta los gametos con un número incorrecto de cromosomas.",
    "Only the stage changes. It is the same cell the whole time.": "Solo cambia la etapa. Es la misma célula todo el tiempo.",
    "Only the number of chromosome pairs changes.": "Solo cambia el número de pares de cromosomas.",
    "Only the distance between the two genes changes.": "Solo cambia la distancia entre los dos genes.",
    "Only the step where the error happens changes. Row 4 is normal meiosis again.": "Solo cambia el paso en el que ocurre el error. La fila 4 es otra vez una meiosis normal.",
    "Worked example. Row 1 is the cell before copying. It is diploid (2n): it has {diploid} chromosomes in {pairs} pairs, one of each pair from each parent. The cell has 2 units of DNA.":
      "Ejemplo resuelto. La fila 1 es la célula antes del copiado. Es diploide (2n): tiene {diploid} cromosomas en {pairs} pares, y en cada par uno viene de cada progenitor. La célula tiene 2 unidades de ADN.",
    "Worked example. Row 1 has 1 pair of chromosomes. A gamete gets either the mother's chromosome or the father's, so there are 2 kinds of gametes.":
      "Ejemplo resuelto. La fila 1 tiene 1 par de cromosomas. Un gameto recibe el cromosoma de la madre o el del padre, así que hay 2 tipos de gametos.",
    "Worked example. Row 1 has the genes 10 squares apart. Out of 100 gametes, {recombinant} have a new combination (Ab or aB). The other {parental} have the old combinations, AB or ab.":
      "Ejemplo resuelto. En la fila 1 los genes están a 10 cuadros de distancia. De 100 gametos, {recombinant} tienen una combinación nueva (Ab o aB). Los otros {parental} tienen las combinaciones originales, AB o ab.",
    "Worked example. Row 1 is normal meiosis. Every pair separates, so all 4 gametes have {c} chromosomes, one from each pair. None has the wrong number.":
      "Ejemplo resuelto. La fila 1 es una meiosis normal. Todos los pares se separan, así que los 4 gametos tienen {c} cromosomas, uno de cada par. Ninguno tiene un número incorrecto.",
    "All four stages are done. The DNA was copied once, but the cell divided twice. Meiosis I separated the homologous chromosomes, so the number in each cell was cut in half. Meiosis II separated the copies. One diploid cell made four haploid cells. In mitosis, one division makes two cells with as many chromosomes as the parent cell.":
      "Ya hiciste las cuatro etapas. El ADN se copió una vez, pero la célula se dividió dos veces. La meiosis I separó los cromosomas homólogos, así que el número en cada célula se redujo a la mitad. La meiosis II separó las copias. Una célula diploide produjo cuatro células haploides. En la mitosis, una división produce dos células con tantos cromosomas como la célula original.",
    "All four rows are done. Each new pair of chromosomes doubles the number of kinds of gametes: 2, 4, 8, 16. A human cell has 23 pairs, so it can make more than 8 million kinds of gametes, before crossing over adds even more.":
      "Ya hiciste las cuatro filas. Cada par nuevo de cromosomas duplica el número de tipos de gametos: 2, 4, 8, 16. Una célula humana tiene 23 pares, así que puede producir más de 8 millones de tipos de gametos, antes de que el entrecruzamiento agregue todavía más.",
    "All four rows are done. The farther apart two genes are on a chromosome, the more often a crossover lands between them, so more gametes get a new combination of alleles. Genes very close together are usually passed on together.":
      "Ya hiciste las cuatro filas. Entre más separados estén dos genes en un cromosoma, más seguido cae un entrecruzamiento entre ellos, así que más gametos reciben una combinación nueva de alelos. Los genes muy cercanos casi siempre se heredan juntos.",
    "All four rows are done. When a pair does not separate in meiosis I, all four gametes get the wrong number of chromosomes. When the copies of a chromosome do not separate in meiosis II, two of the four do. This error is nondisjunction. A zygote made from one of these gametes has one chromosome too many or too few, as in trisomy 21.":
      "Ya hiciste las cuatro filas. Cuando un par no se separa en la meiosis I, los cuatro gametos reciben un número incorrecto de cromosomas. Cuando las copias de un cromosoma no se separan en la meiosis II, dos de los cuatro lo reciben. Este error es la no disyunción. Un cigoto formado con uno de estos gametos tiene un cromosoma de más o de menos, como en la trisomía 21.",
    // Lab check questions
    "Chromosomes after meiosis": "Cromosomas después de la meiosis",
    "Run Part 1. Your cell starts with {diploid} chromosomes. How many chromosomes are in each cell after meiosis II?":
      "Haz la parte 1. Tu célula empieza con {diploid} cromosomas. ¿Cuántos cromosomas hay en cada célula después de la meiosis II?",
    "That is the number before meiosis. Meiosis makes cells with half as many chromosomes.":
      "Ese es el número antes de la meiosis. La meiosis produce células con la mitad de los cromosomas.",
    "Copying doubles the DNA, but each copied chromosome still counts as one chromosome.":
      "El copiado duplica el ADN, pero cada cromosoma copiado sigue contando como un cromosoma.",
    "That is the number of cells at the end, not the chromosomes in each one.":
      "Ese es el número de células al final, no los cromosomas en cada una.",
    "The cell copies its DNA once and divides twice. Meiosis I cuts the number from {diploid} to {half}, and meiosis II keeps it at {half}. Each of the four cells is haploid.":
      "La célula copia su ADN una vez y se divide dos veces. La meiosis I reduce el número de {diploid} a {half}, y la meiosis II lo mantiene en {half}. Cada una de las cuatro células es haploide.",
    "When the number is halved": "Cuándo se reduce a la mitad",
    "Run Part 1. In which step is the number of chromosomes in each cell cut in half?":
      "Haz la parte 1. ¿En qué paso se reduce a la mitad el número de cromosomas en cada célula?",
    "Meiosis I, when the homologous chromosomes separate": "En la meiosis I, cuando se separan los cromosomas homólogos",
    "Meiosis II, when the copies of each chromosome separate": "En la meiosis II, cuando se separan las copias de cada cromosoma",
    "Copying, before meiosis starts": "En el copiado, antes de que empiece la meiosis",
    "Fertilization": "En la fecundación",
    "Look at the Chromosomes in each cell column. It is already {half} after meiosis I.":
      "Observa la columna Cromosomas en cada célula. Ya es {half} después de la meiosis I.",
    "Copying doubles the DNA, but the number of chromosomes stays at {diploid}.":
      "El copiado duplica el ADN, pero el número de cromosomas se queda en {diploid}.",
    "Fertilization joins two gametes, so it doubles the number again.":
      "La fecundación une dos gametos, así que vuelve a duplicar el número.",
    "Meiosis I separates the homologous chromosomes, so each new cell gets one chromosome from each pair: {diploid} becomes {half}.":
      "La meiosis I separa los cromosomas homólogos, así que cada célula nueva recibe un cromosoma de cada par: {diploid} se vuelve {half}.",
    "Run Part 2. A cell with {pairs3} pairs of chromosomes makes gametes. How many different kinds of gametes can it make?":
      "Haz la parte 2. Una célula con {pairs3} pares de cromosomas produce gametos. ¿Cuántos tipos distintos de gametos puede producir?",
    "That is 2 × {pairs3}. Each new pair doubles the number of kinds: 2 × 2 × 2.":
      "Eso es 2 × {pairs3}. Cada par nuevo duplica el número de tipos: 2 × 2 × 2.",
    "That is the number of pairs. Each pair can go 2 ways.": "Ese es el número de pares. Cada par se puede repartir de 2 maneras.",
    "That is {pairs3} × {pairs3}. Each pair can go only 2 ways.": "Eso es {pairs3} × {pairs3}. Cada par se puede repartir solo de 2 maneras.",
    "Each pair sorts on its own, 2 ways each: 2 × 2 × 2 = {k3} kinds of gametes.":
      "Cada par se reparte por su cuenta, de 2 maneras cada uno: 2 × 2 × 2 = {k3} tipos de gametos.",
    "Run Part 3. When the genes were 40 squares apart, how many of the 100 gametes had a new combination of alleles?":
      "Haz la parte 3. Cuando los genes estaban a 40 cuadros de distancia, ¿cuántos de los 100 gametos tenían una combinación nueva de alelos?",
    "That is the number with the old combinations, AB or ab.": "Ese es el número con las combinaciones originales, AB o ab.",
    "That is Row 1, with the genes 10 squares apart.": "Esa es la fila 1, con los genes a 10 cuadros de distancia.",
    "That is Row 4, with the genes only 4 squares apart.": "Esa es la fila 4, con los genes a solo 4 cuadros de distancia.",
    "Genes 40 squares apart gave {r3} new combinations out of 100, but genes 10 squares apart gave only {r1}. The farther apart the genes, the more often a crossover lands between them.":
      "Los genes a 40 cuadros de distancia dieron {r3} combinaciones nuevas de 100, pero los genes a 10 cuadros dieron solo {r1}. Entre más separados estén los genes, más seguido cae un entrecruzamiento entre ellos.",
    "Run Part 4. One pair did not separate in meiosis I. How many of the four gametes have the wrong number of chromosomes?":
      "Haz la parte 4. Un par no se separó en la meiosis I. ¿Cuántos de los cuatro gametos tienen un número incorrecto de cromosomas?",
    "That is the error in meiosis II. In meiosis I, the whole pair goes into one cell.":
      "Ese es el error en la meiosis II. En la meiosis I, el par completo se va a una sola célula.",
    "Look at the Gametes with the wrong number column for that row.": "Observa la columna Gametos con un número incorrecto en esa fila.",
    "That is normal meiosis, in the first and last rows.": "Esa es la meiosis normal, en la primera y la última fila.",
    "In meiosis I, both chromosomes of the pair went into the same cell. So two gametes have {more} chromosomes and two have {less}. All 4 have the wrong number; each should have {n}.":
      "En la meiosis I, los dos cromosomas del par se fueron a la misma célula. Así que dos gametos tienen {more} cromosomas y dos tienen {less}. Los 4 tienen un número incorrecto; cada uno debe tener {n}."
  };

  const copy = Object.freeze({title: "Meiosis and Crossing Over Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no count is written here. Each wrong choice is a common mistake. setup is the part the question needs.
  // The question ids and titles are also the completion code's stat keys and labels (MELC).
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
      {id: "halve", title: "Chromosomes after meiosis", setup: {part: 1},
        question: "Run Part 1. Your cell starts with {diploid} chromosomes. How many chromosomes are in each cell after meiosis II?",
        choices: [["right", "{half}", null], ["start", "{diploid}", "start"], ["double", "{double}", "double"], ["cells", "{cells}", "cells"]],
        feedback: {
          start: "That is the number before meiosis. Meiosis makes cells with half as many chromosomes.",
          double: "Copying doubles the DNA, but each copied chromosome still counts as one chromosome.",
          cells: "That is the number of cells at the end, not the chromosomes in each one."
        },
        explanation: "The cell copies its DNA once and divides twice. Meiosis I cuts the number from {diploid} to {half}, and meiosis II keeps it at {half}. Each of the four cells is haploid."},
      {id: "when", title: "When the number is halved", setup: {part: 1},
        question: "Run Part 1. In which step is the number of chromosomes in each cell cut in half?",
        choices: [["right", "Meiosis I, when the homologous chromosomes separate", null], ["mii", "Meiosis II, when the copies of each chromosome separate", "mii"],
          ["copy", "Copying, before meiosis starts", "copy"], ["fert", "Fertilization", "fert"]],
        feedback: {
          mii: "Look at the Chromosomes in each cell column. It is already {half} after meiosis I.",
          copy: "Copying doubles the DNA, but the number of chromosomes stays at {diploid}.",
          fert: "Fertilization joins two gametes, so it doubles the number again."
        },
        explanation: "Meiosis I separates the homologous chromosomes, so each new cell gets one chromosome from each pair: {diploid} becomes {half}."},
      {id: "assort", title: "Kinds of gametes", setup: {part: 2},
        question: "Run Part 2. A cell with {pairs3} pairs of chromosomes makes gametes. How many different kinds of gametes can it make?",
        choices: [["right", "{k3}", null], ["six", "{six}", "six"], ["pairs", "{pairs3}", "pairs"], ["nine", "{nine}", "nine"]],
        feedback: {
          six: "That is 2 × {pairs3}. Each new pair doubles the number of kinds: 2 × 2 × 2.",
          pairs: "That is the number of pairs. Each pair can go 2 ways.",
          nine: "That is {pairs3} × {pairs3}. Each pair can go only 2 ways."
        },
        explanation: "Each pair sorts on its own, 2 ways each: 2 × 2 × 2 = {k3} kinds of gametes."},
      {id: "crossing", title: "Crossing over", setup: {part: 3},
        question: "Run Part 3. When the genes were 40 squares apart, how many of the 100 gametes had a new combination of alleles?",
        choices: [["right", "{r3}", null], ["old", "{old3}", "old"], ["close", "{r1}", "close"], ["near", "{r4}", "near"]],
        feedback: {
          old: "That is the number with the old combinations, AB or ab.",
          close: "That is Row 1, with the genes 10 squares apart.",
          near: "That is Row 4, with the genes only 4 squares apart."
        },
        explanation: "Genes 40 squares apart gave {r3} new combinations out of 100, but genes 10 squares apart gave only {r1}. The farther apart the genes, the more often a crossover lands between them."},
      {id: "nondis", title: "Nondisjunction", setup: {part: 4},
        question: "Run Part 4. One pair did not separate in meiosis I. How many of the four gametes have the wrong number of chromosomes?",
        choices: [["right", "{wrong1}", null], ["two", "{wrong2}", "two"], ["one", "1", "one"], ["zero", "0", "zero"]],
        feedback: {
          two: "That is the error in meiosis II. In meiosis I, the whole pair goes into one cell.",
          one: "Look at the Gametes with the wrong number column for that row.",
          zero: "That is normal meiosis, in the first and last rows."
        },
        explanation: "In meiosis I, both chromosomes of the pair went into the same cell. So two gametes have {more} chromosomes and two have {less}. All 4 have the wrong number; each should have {n}."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="meiosis-lab"]');
  if (root) root.addEventListener("zsa-ms:request-data", event => event.detail.receive(api));
}());
