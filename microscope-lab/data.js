(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lessons of Biology Unit 6 (Células y
  // homeostasis): célula, núcleo, organelo, pared celular, cloroplasto, mitocondria, aparato de Golgi, lisosoma,
  // retículo endoplasmático rugoso, vesícula, procariota, eucariota, aumento, micrómetro (µm). New terms (campo visual,
  // tornillo de enfoque, muestra for slide, epidermis de cebolla, células de la mejilla, hoja de elodea, bacterias del
  // yogur, barra de escala, enfocado and desenfocado) are in SPANISH_TERMS.md with their sources. Numbers keep the
  // decimal point and have no thousands comma.
  const es = {
    // Page, header and dialogs
    "Virtual Microscope and Cell Structure Lab": "Laboratorio de microscopio virtual y estructura celular",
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
    "Look at real kinds of cells with a virtual light microscope. Then stop one organelle in a cell model and see what happens.":
      "Observa distintos tipos de células con un microscopio óptico virtual. Luego detén un organelo en un modelo de célula y mira qué pasa.",
    "Run the worked example in Row 1. Then, for each row, tap a prediction and run the trial.":
      "Haz el ejemplo resuelto de la fila 1. Luego, en cada fila, toca una predicción y haz el ensayo.",
    "Parts 1 to 3: Place the slide, then turn the focus knob until the cells are sharp. The row is recorded when they are.":
      "Partes 1 a 3: Coloca la muestra y luego gira el tornillo de enfoque hasta que las células se vean nítidas. La fila se registra cuando lo estén.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same slides.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir las mismas muestras.",
    "Microscope": "Microscopio",
    "Cell model": "Modelo de célula",
    "About this model": "Acerca de este modelo",
    "Real cells come in many sizes, and real microscopes differ. This lab uses simple, steady numbers.":
      "Las células reales tienen muchos tamaños, y los microscopios reales son distintos. Este laboratorio usa números sencillos y estables.",
    "In this lab, the field of view is 4,500 µm wide at 40x, 1,800 µm at 100x and 450 µm at 400x, like a common school microscope.":
      "En este laboratorio, el campo visual mide 4500 µm de ancho a 40x, 1800 µm a 100x y 450 µm a 400x, como en un microscopio escolar común.",
    "A light microscope cannot show ribosomes, the ER or the Golgi apparatus clearly. Part 4 is a model drawn from what scientists see with electron microscopes.":
      "Un microscopio óptico no puede mostrar con claridad los ribosomas, el retículo endoplasmático ni el aparato de Golgi. La parte 4 es un modelo dibujado a partir de lo que los científicos ven con microscopios electrónicos.",
    "Each run comes from a run number (a seed), so the same run number always gives the same slides.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da las mismas muestras.",
    // Parts
    "Magnification": "Aumento",
    "Cell size": "Tamaño de la célula",
    "Cell parts": "Partes de la célula",
    "Broken organelle": "Organelo descompuesto",
    // Slides and trials
    "Onion skin": "Epidermis de cebolla",
    "Cheek cells": "Células de la mejilla",
    "Elodea leaf": "Hoja de elodea",
    "Yogurt bacteria": "Bacterias del yogur",
    "{slide} at {mag}x": "{slide} a {mag}x",
    "Nothing stopped": "Nada detenido",
    "Lysosomes stopped": "Lisosomas detenidos",
    "Mitochondria stopped": "Mitocondrias detenidas",
    "Golgi apparatus stopped": "Aparato de Golgi detenido",
    "None": "Ninguno",
    "Lysosomes": "Lisosomas",
    "Mitochondria": "Mitocondrias",
    "Golgi apparatus": "Aparato de Golgi",
    "Nucleus": "Núcleo",
    "Rough ER": "RE rugoso",
    "High": "Alta",
    "Low": "Baja",
    "Nothing": "Nada",
    "Wastes and old parts": "Desechos y partes viejas",
    "Protein stuck in the ER": "Proteína atorada en el RE",
    // What each part measures
    "number of onion cells across the field": "número de células de cebolla a lo ancho del campo",
    "length of one cell": "largo de una célula",
    "number of parts found": "número de partes encontradas",
    "protein sent out per hour": "envío de proteína por hora",
    // Predictions and changes
    "More": "Más",
    "Same": "Igual",
    "Fewer": "Menos",
    "Bigger": "Más grande",
    "Smaller": "Más pequeña",
    "Less": "Menos",
    "more onion cells fit across the field": "caben más células de cebolla a lo ancho del campo",
    "the same number of onion cells fit across the field": "cabe el mismo número de células de cebolla a lo ancho del campo",
    "fewer onion cells fit across the field": "caben menos células de cebolla a lo ancho del campo",
    "this cell is bigger": "esta célula es más grande",
    "this cell is the same size": "esta célula es del mismo tamaño",
    "this cell is smaller": "esta célula es más pequeña",
    "more parts were found": "se encontraron más partes",
    "the same number of parts were found": "se encontró el mismo número de partes",
    "fewer parts were found": "se encontraron menos partes",
    "more protein went out": "salió más proteína",
    "the same amount of protein went out": "salió la misma cantidad de proteína",
    "less protein went out": "salió menos proteína",
    "Yes": "Sí",
    "No": "No",
    "Field width {field} µm, about {across} onion cells across": "Ancho del campo {field} µm, unas {across} células de cebolla a lo ancho",
    "One cell is {size} µm long, about {across} fit across the field": "Una célula mide {size} µm de largo, caben unas {across} a lo ancho del campo",
    "Nucleus: {nucleus}, cell wall: {wall}, chloroplasts: {chloroplasts}; {parts} of 3 parts found":
      "Núcleo: {nucleus}, pared celular: {wall}, cloroplastos: {chloroplasts}; {parts} de 3 partes encontradas",
    "Protein sent out: {out} packages per hour, energy (ATP): {atp}, builds up: {buildup}":
      "Proteína enviada: {out} paquetes por hora, energía (ATP): {atp}, se acumula: {buildup}",
    // Run bar
    "Run number {n}": "Número de ensayo {n}",
    "Slides ready: onion skin, cheek cells, Elodea leaf and yogurt bacteria.": "Muestras listas: epidermis de cebolla, células de la mejilla, hoja de elodea y bacterias del yogur.",
    "A new run gives new slides and clears your results. Start a new run?": "Un ensayo nuevo da muestras nuevas y borra tus resultados. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. The slides are new, and your results are cleared.": "Ensayo nuevo. Las muestras son nuevas y se borraron tus resultados.",
    // Key terms
    "Key terms": "Términos clave",
    "Tap a word to see what it means.": "Toca una palabra para ver qué significa.",
    "magnification": "aumento",
    "How many times bigger the microscope makes things look, like 400x.": "Cuántas veces más grande hace ver las cosas el microscopio, como 400x.",
    "field of view": "campo visual",
    "The bright circle you see through the microscope.": "El círculo iluminado que ves por el microscopio.",
    "nucleus": "núcleo",
    "The part of a cell that holds its DNA.": "La parte de la célula que guarda su ADN.",
    "cell wall": "pared celular",
    "A stiff layer outside the cell membrane. Plants and bacteria have one.": "Una capa rígida por fuera de la membrana celular. Las plantas y las bacterias la tienen.",
    "chloroplast": "cloroplasto",
    "A green organelle in plant cells that uses light to make food.": "Un organelo verde de las células vegetales que usa la luz para producir alimento.",
    "prokaryotic": "procariota",
    "A cell with no nucleus, like a bacterium.": "Una célula sin núcleo, como una bacteria.",
    "in English: {word}": "en inglés: {word}",
    "in Spanish: {word}": "en español: {word}",
    // Track
    "(done)": "(completada)",
    "(now)": "(ahora)",
    "(next)": "(después)",
    "Part {n} of 4": "Parte {n} de 4",
    // Microscope view and focus knob
    "Microscope view: no slide yet.": "Vista del microscopio: todavía no hay muestra.",
    "Microscope view: {slide} at {mag}x.": "Vista del microscopio: {slide} a {mag}x.",
    "In focus.": "Enfocado.",
    "Out of focus. Turn the focus knob until the cells are sharp.": "Desenfocado. Gira el tornillo de enfoque hasta que las células se vean nítidas.",
    "No slide yet": "Todavía no hay muestra",
    "Run Row 1 to start.": "Haz la fila 1 para empezar.",
    "Slide: {slide}": "Muestra: {slide}",
    "Magnification: {mag}x": "Aumento: {mag}x",
    "Field width: {field} µm": "Ancho del campo: {field} µm",
    "Scale bar: {n} µm": "Barra de escala: {n} µm",
    "In focus": "Enfocado",
    "Out of focus": "Desenfocado",
    "About {across} cells across": "Unas {across} células a lo ancho",
    "One cell: {size} µm": "Una célula: {size} µm",
    "{parts} of 3 parts found": "{parts} de 3 partes encontradas",
    "Focus knob": "Tornillo de enfoque",
    "Place a slide first.": "Primero coloca una muestra.",
    // Cell model
    "Cell model: not run yet.": "Modelo de célula: todavía sin hacer.",
    "Cell model: {trial}.": "Modelo de célula: {trial}.",
    "Cell model (too small to see with a light microscope)": "Modelo de célula (demasiado pequeño para verse con un microscopio óptico)",
    "(stopped)": "(detenido)",
    "Protein out": "Proteína que sale",
    "{out} per hour": "{out} por hora",
    "Energy (ATP)": "Energía (ATP)",
    "Not run yet": "Todavía sin hacer",
    // Results table
    "{part}: results": "{part}: resultados",
    "Row": "Fila",
    "Slide": "Muestra",
    "Organelle stopped": "Organelo detenido",
    "Prediction": "Predicción",
    "Worked example": "Ejemplo resuelto",
    "Field width (µm)": "Ancho del campo (µm)",
    "Onion cells across (about)": "Células de cebolla a lo ancho (aprox.)",
    "Length of one cell (µm)": "Largo de una célula (µm)",
    "Cells across the field (about)": "Células a lo ancho del campo (aprox.)",
    "Cell wall": "Pared celular",
    "Chloroplasts": "Cloroplastos",
    "Parts found": "Partes encontradas",
    "Protein sent out (per hour)": "Proteína enviada (por hora)",
    "What builds up": "Qué se acumula",
    // Task card
    "Put the onion skin slide under the microscope. Look at it at 40x, 100x and 400x. Count about how many onion cells fit across the bright circle, the field of view.":
      "Pon la muestra de epidermis de cebolla en el microscopio. Obsérvala a 40x, 100x y 400x. Cuenta más o menos cuántas células de cebolla caben a lo ancho del círculo iluminado, el campo visual.",
    "Look at four slides at 400x. The field of view is 450 µm wide. Use the scale bar to measure the length of one cell. 1 mm = 1,000 µm.":
      "Observa cuatro muestras a 400x. El campo visual mide 450 µm de ancho. Usa la barra de escala para medir el largo de una célula. 1 mm = 1000 µm.",
    "Look at four slides at 400x. Check each cell for three parts: a nucleus, a cell wall and chloroplasts. Bacteria are too small to see inside at 400x, so their slide label lists what scientists found with stronger microscopes.":
      "Observa cuatro muestras a 400x. Revisa si cada célula tiene tres partes: núcleo, pared celular y cloroplastos. Las bacterias son demasiado pequeñas para ver su interior a 400x, así que la etiqueta de su muestra dice lo que los científicos encontraron con microscopios más potentes.",
    "This is a model of a pancreas cell. It makes a digestive enzyme, a protein, and sends it out of the cell. The nucleus, ER, Golgi apparatus, vesicles and mitochondria all work together. Stop one organelle and count the protein the cell sends out.":
      "Este es un modelo de una célula del páncreas. Fabrica una enzima digestiva, que es una proteína, y la envía fuera de la célula. El núcleo, el retículo endoplasmático, el aparato de Golgi, las vesículas y las mitocondrias trabajan juntos. Detén un organelo y cuenta la proteína que la célula envía fuera.",
    "Only the magnification changes. The slide stays the same.": "Solo cambia el aumento. La muestra se mantiene igual.",
    "Only the slide changes. The magnification stays at 400x.": "Solo cambia la muestra. El aumento se mantiene en 400x.",
    "Each row stops one organelle. Everything else keeps working.": "Cada fila detiene un organelo. Todo lo demás sigue funcionando.",
    "Rows": "Filas",
    "Row {n}": "Fila {n}",
    "Start with the worked example in Row 1.": "Empieza con el ejemplo resuelto de la fila 1.",
    "Run the example trial (Row 1)": "Hacer el ensayo de ejemplo (fila 1)",
    "Row 1: worked example": "Fila 1: ejemplo resuelto",
    "Worked example. Row 1 is the onion skin at 40x. The focus knob was turned until the cells were sharp. The field is {field} µm wide, and about {across} onion cells fit across it.":
      "Ejemplo resuelto. La fila 1 es la epidermis de cebolla a 40x. Se giró el tornillo de enfoque hasta que las células se vieron nítidas. El campo mide {field} µm de ancho y caben unas {across} células de cebolla a lo ancho.",
    "Worked example. Row 1 is the onion skin at 400x, in focus. One onion cell is {size} µm long, so about {across} fit across the 450 µm field.":
      "Ejemplo resuelto. La fila 1 es la epidermis de cebolla a 400x, enfocada. Una célula de cebolla mide {size} µm de largo, así que caben unas {across} a lo ancho del campo de 450 µm.",
    "Worked example. Row 1 is cheek cells at 400x, in focus. Each cell has a nucleus but no cell wall and no chloroplasts: 1 of 3 parts found. Cheek cells are animal cells.":
      "Ejemplo resuelto. La fila 1 son células de la mejilla a 400x, enfocadas. Cada célula tiene núcleo, pero no tiene pared celular ni cloroplastos: 1 de 3 partes encontradas. Las células de la mejilla son células animales.",
    "Worked example. Row 1 is a healthy cell with nothing stopped. The mitochondria make plenty of ATP, and the cell sends out {out} packages of protein per hour.":
      "Ejemplo resuelto. La fila 1 es una célula sana sin nada detenido. Las mitocondrias producen mucho ATP, y la célula envía {out} paquetes de proteína por hora.",
    "Row {n}: {trial}": "Fila {n}: {trial}",
    "Now focus": "Ahora enfoca",
    "The slide is on the stage. Turn the focus knob under the microscope view until the cells are sharp. The row is recorded when they are.":
      "La muestra está en la platina. Gira el tornillo de enfoque, debajo de la vista del microscopio, hasta que las células se vean nítidas. La fila se registra cuando lo estén.",
    "Go to the focus knob": "Ir al tornillo de enfoque",
    "Predict: compared with Row {prev} ({before}), what will the {measure} be in Row {n}?":
      "Predice: comparado con la fila {prev} ({before}), ¿cómo será el {measure} en la fila {n}?",
    "Place the slide": "Colocar la muestra",
    "Run the trial": "Hacer el ensayo",
    "Tap a prediction first. Then Run unlocks.": "Primero toca una predicción. Así se desbloquea el botón para hacer el ensayo.",
    "Prediction: {word}. Run is unlocked.": "Predicción: {word}. Ya puedes hacer el ensayo.",
    "The slide is on the stage and out of focus. Turn the focus knob until the cells are sharp.":
      "La muestra está en la platina y desenfocada. Gira el tornillo de enfoque hasta que las células se vean nítidas.",
    "Last result": "Último resultado",
    "Row {n}, {trial}: {result}.": "Fila {n}, {trial}: {result}.",
    "Compared with Row {prev}, {change}.": "Comparado con la fila {prev}, {change}.",
    "Your prediction matched.": "Tu predicción coincidió.",
    "Your prediction did not match. A surprise is a chance to learn: look closely at the picture and the table.":
      "Tu predicción no coincidió. Una sorpresa es una oportunidad para aprender: observa con cuidado la imagen y la tabla.",
    "All three magnifications are tested. Higher magnification makes each cell look bigger, so fewer cells fit across the field. The field of view gets smaller as the magnification goes up.":
      "Ya probaste los tres aumentos. Un aumento mayor hace que cada célula se vea más grande, así que caben menos células a lo ancho del campo. El campo visual se hace más pequeño cuando el aumento sube.",
    "All four slides are measured. The plant and animal cells are 50 to 250 µm long, but a bacterium is only a few µm long. Eukaryotic cells are usually much bigger than prokaryotic cells.":
      "Ya mediste las cuatro muestras. Las células vegetales y animales miden de 50 a 250 µm de largo, pero una bacteria mide solo unos cuantos µm. Las células eucariotas por lo general son mucho más grandes que las procariotas.",
    "All four slides are checked. The cheek cell has a nucleus but no cell wall, so it is an animal cell. Onion and Elodea cells have a nucleus and a cell wall, so they are plant cells, and only the green Elodea leaf has chloroplasts. The bacterium has no nucleus, so it is prokaryotic.":
      "Ya revisaste las cuatro muestras. La célula de la mejilla tiene núcleo pero no tiene pared celular, así que es una célula animal. Las células de cebolla y de elodea tienen núcleo y pared celular, así que son células vegetales, y solo la hoja verde de elodea tiene cloroplastos. La bacteria no tiene núcleo, así que es procariota.",
    "All four rows are tested. With the lysosomes stopped, the same protein went out, but wastes built up. With the mitochondria stopped, ATP ran low, so very little protein went out. With the Golgi apparatus stopped, no protein went out. Organelles depend on one another.":
      "Ya probaste las cuatro filas. Con los lisosomas detenidos, salió la misma proteína, pero se acumularon desechos. Con las mitocondrias detenidas, bajó el ATP, así que salió muy poca proteína. Con el aparato de Golgi detenido, no salió nada de proteína. Los organelos dependen unos de otros.",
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
    "Fewer cells at higher power": "Menos células con más aumento",
    "Run Part 1. At 100x, about how many onion cells fit across the field of view?":
      "Haz la parte 1. A 100x, ¿más o menos cuántas células de cebolla caben a lo ancho del campo visual?",
    "That is the number at 40x. At 100x, each cell looks bigger, so fewer fit across.": "Ese es el número a 40x. A 100x cada célula se ve más grande, así que caben menos a lo ancho.",
    "That is the number at 400x. Look at Row 2 of Part 1.": "Ese es el número a 400x. Observa la fila 2 de la parte 1.",
    "That is the field width in µm, not the number of cells.": "Ese es el ancho del campo en µm, no el número de células.",
    "At 100x the field is {field100} µm wide and one onion cell is {onion} µm long, so about {a100} fit across. Higher magnification shows a smaller field, so fewer cells fit.":
      "A 100x el campo mide {field100} µm de ancho y una célula de cebolla mide {onion} µm de largo, así que caben unas {a100} a lo ancho. Un aumento mayor muestra un campo más pequeño, así que caben menos células.",
    // Lab check, question 2
    "Bacteria across a cheek cell": "Bacterias a lo ancho de una célula de la mejilla",
    "Run Part 2. About how many yogurt bacteria, placed end to end, would fit across one cheek cell?":
      "Haz la parte 2. ¿Más o menos cuántas bacterias del yogur, puestas una tras otra, cabrían a lo ancho de una célula de la mejilla?",
    "That multiplies the two lengths. Divide the cheek cell's length by the bacterium's length.": "Eso multiplica los dos largos. Divide el largo de la célula de la mejilla entre el largo de la bacteria.",
    "That subtracts the two lengths. Divide the cheek cell's length by the bacterium's length.": "Eso resta los dos largos. Divide el largo de la célula de la mejilla entre el largo de la bacteria.",
    "That is the cheek cell's length in µm. Divide it by the bacterium's length.": "Ese es el largo de la célula de la mejilla en µm. Divídelo entre el largo de la bacteria.",
    "A cheek cell is {cheek} µm across and a bacterium is {bact} µm long. {cheek} ÷ {bact} is about {fit}, so about {fit} bacteria fit across one cheek cell.":
      "Una célula de la mejilla mide {cheek} µm de ancho y una bacteria mide {bact} µm de largo. {cheek} ÷ {bact} es más o menos {fit}, así que caben unas {fit} bacterias a lo ancho de una célula de la mejilla.",
    // Lab check, question 3
    "Find the prokaryote": "Encuentra la procariota",
    "Run Part 3. Which slide shows prokaryotic cells?": "Haz la parte 3. ¿Qué muestra tiene células procariotas?",
    "Cheek cells have a nucleus, so they are eukaryotic.": "Las células de la mejilla tienen núcleo, así que son eucariotas.",
    "Onion cells have a nucleus, so they are eukaryotic.": "Las células de cebolla tienen núcleo, así que son eucariotas.",
    "Elodea cells have a nucleus, so they are eukaryotic.": "Las células de elodea tienen núcleo, así que son eucariotas.",
    "Prokaryotic cells have no nucleus. In Part 3, only the yogurt bacteria have no nucleus. Cheek, onion and Elodea cells all have a nucleus, so they are eukaryotic.":
      "Las células procariotas no tienen núcleo. En la parte 3, solo las bacterias del yogur no tienen núcleo. Las células de la mejilla, de cebolla y de elodea tienen núcleo, así que son eucariotas.",
    // Lab check, question 4
    "Plant or animal": "¿Vegetal o animal?",
    "Run Part 3. What evidence shows that the Elodea cell is a plant cell, not an animal cell?":
      "Haz la parte 3. ¿Qué evidencia muestra que la célula de elodea es una célula vegetal y no animal?",
    "It has a cell wall and chloroplasts.": "Tiene pared celular y cloroplastos.",
    "It has a nucleus.": "Tiene núcleo.",
    "It is bigger than a cheek cell.": "Es más grande que una célula de la mejilla.",
    "It has no nucleus.": "No tiene núcleo.",
    "The cheek cell, an animal cell, has a nucleus too. Look for parts that animal cells do not have.": "La célula de la mejilla, que es animal, también tiene núcleo. Busca partes que las células animales no tienen.",
    "Size does not tell plant cells from animal cells. Look at the parts.": "El tamaño no distingue las células vegetales de las animales. Observa las partes.",
    "Look at the Nucleus column: the Elodea cell has one. A cell with no nucleus is prokaryotic.": "Observa la columna Núcleo: la célula de elodea sí tiene. Una célula sin núcleo es procariota.",
    "Animal cells have no cell wall and no chloroplasts. The Elodea cell has both, so it is a plant cell. Its chloroplasts use light to make food.":
      "Las células animales no tienen pared celular ni cloroplastos. La célula de elodea tiene las dos cosas, así que es una célula vegetal. Sus cloroplastos usan la luz para producir alimento.",
    // Lab check, question 5
    "Run Part 4. With the mitochondria stopped, how many packages of protein does the cell send out per hour?":
      "Haz la parte 4. Con las mitocondrias detenidas, ¿cuántos paquetes de proteína envía la célula por hora?",
    "That is the healthy cell. Look at the Mitochondria stopped row.": "Esa es la célula sana. Observa la fila Mitocondrias detenidas.",
    "That is the row with the Golgi apparatus stopped.": "Esa es la fila con el aparato de Golgi detenido.",
    "Look at the Protein sent out column for the Mitochondria stopped row.": "Observa la columna Proteína enviada en la fila Mitocondrias detenidas.",
    "Mitochondria make ATP. With them stopped, ATP runs low, so building and moving protein slow down: only {mito} packages per hour go out, down from {healthy}.":
      "Las mitocondrias producen ATP. Si se detienen, el ATP baja, así que fabricar y mover proteína se hace más lento: solo salen {mito} paquetes por hora, en vez de {healthy}."

  };
  const copy = Object.freeze({title: "Virtual Microscope and Cell Structure Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no cell size or protein count is written here. Each wrong choice is a common mistake. setup is the part
  // the question needs. The question ids and titles are also the completion code's stat keys and labels (VMLC).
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
      {id: "power", title: "Fewer cells at higher power", setup: {part: 1},
        question: "Run Part 1. At 100x, about how many onion cells fit across the field of view?",
        choices: [["right", "{a100}", null], ["low", "{a40}", "low"], ["high", "{a400}", "high"], ["field", "{field100}", "field"]],
        feedback: {
          low: "That is the number at 40x. At 100x, each cell looks bigger, so fewer fit across.",
          high: "That is the number at 400x. Look at Row 2 of Part 1.",
          field: "That is the field width in µm, not the number of cells."
        },
        explanation: "At 100x the field is {field100} µm wide and one onion cell is {onion} µm long, so about {a100} fit across. Higher magnification shows a smaller field, so fewer cells fit."},
      {id: "fit", title: "Bacteria across a cheek cell", setup: {part: 2},
        question: "Run Part 2. About how many yogurt bacteria, placed end to end, would fit across one cheek cell?",
        choices: [["right", "{fit}", null], ["times", "{mult}", "times"], ["minus", "{minus}", "minus"], ["length", "{cheek}", "length"]],
        feedback: {
          times: "That multiplies the two lengths. Divide the cheek cell's length by the bacterium's length.",
          minus: "That subtracts the two lengths. Divide the cheek cell's length by the bacterium's length.",
          length: "That is the cheek cell's length in µm. Divide it by the bacterium's length."
        },
        explanation: "A cheek cell is {cheek} µm across and a bacterium is {bact} µm long. {cheek} ÷ {bact} is about {fit}, so about {fit} bacteria fit across one cheek cell."},
      {id: "prokaryote", title: "Find the prokaryote", setup: {part: 3},
        question: "Run Part 3. Which slide shows prokaryotic cells?",
        choices: [["right", "Yogurt bacteria", null], ["cheek", "Cheek cells", "cheek"], ["onion", "Onion skin", "onion"], ["elodea", "Elodea leaf", "elodea"]],
        feedback: {
          cheek: "Cheek cells have a nucleus, so they are eukaryotic.",
          onion: "Onion cells have a nucleus, so they are eukaryotic.",
          elodea: "Elodea cells have a nucleus, so they are eukaryotic."
        },
        explanation: "Prokaryotic cells have no nucleus. In Part 3, only the yogurt bacteria have no nucleus. Cheek, onion and Elodea cells all have a nucleus, so they are eukaryotic."},
      {id: "plant", title: "Plant or animal", setup: {part: 3},
        question: "Run Part 3. What evidence shows that the Elodea cell is a plant cell, not an animal cell?",
        choices: [["right", "It has a cell wall and chloroplasts.", null], ["nucleus", "It has a nucleus.", "nucleus"],
          ["size", "It is bigger than a cheek cell.", "size"], ["none", "It has no nucleus.", "none"]],
        feedback: {
          nucleus: "The cheek cell, an animal cell, has a nucleus too. Look for parts that animal cells do not have.",
          size: "Size does not tell plant cells from animal cells. Look at the parts.",
          none: "Look at the Nucleus column: the Elodea cell has one. A cell with no nucleus is prokaryotic."
        },
        explanation: "Animal cells have no cell wall and no chloroplasts. The Elodea cell has both, so it is a plant cell. Its chloroplasts use light to make food."},
      {id: "mito", title: "Mitochondria stopped", setup: {part: 4},
        question: "Run Part 4. With the mitochondria stopped, how many packages of protein does the cell send out per hour?",
        choices: [["right", "{mito}", null], ["healthy", "{healthy}", "healthy"], ["zero", "0", "zero"], ["half", "{half}", "half"]],
        feedback: {
          healthy: "That is the healthy cell. Look at the Mitochondria stopped row.",
          zero: "That is the row with the Golgi apparatus stopped.",
          half: "Look at the Protein sent out column for the Mitochondria stopped row."
        },
        explanation: "Mitochondria make ATP. With them stopped, ATP runs low, so building and moving protein slow down: only {mito} packages per hour go out, down from {healthy}."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="microscope-lab"]');
  if (root) root.addEventListener("zsa-vm:request-data", event => event.detail.receive(api));
}());
