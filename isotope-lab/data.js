(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html and lab.js exactly (a unit test checks both ways).
  // Terms follow Style Kit section 6 and the live Spanish Average Atomic Mass lesson: isótopo, número de masa, masa
  // atómica promedio, abundancia porcentual, promedio ponderado, promedio simple, muestra, balanza, tabla periódica,
  // cifras significativas. New terms (clasificar, recipiente, elemento ficticio, abundancia en forma decimal, lectura de
  // la balanza) are in SPANISH_TERMS.md with their sources. The unit symbol stays amu, as on the live lesson (units are
  // not translated). Numbers keep the decimal point.
  const es = {
    // Page, header and dialogs
    "Isotope Sorting Lab": "Laboratorio de clasificación de isótopos",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Share activity": "Compartir actividad",
    "Close": "Cerrar",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your sample and answers are not included.": "Comparte la actividad desde cero. No se incluyen tu muestra ni tus respuestas.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "You have a sample of about 100 atoms of a made-up element. The atoms look the same, but there are three isotopes with different masses. Find the element's average atomic mass.":
      "Tienes una muestra de unos 100 átomos de un elemento ficticio. Los átomos se ven iguales, pero hay tres isótopos con masas distintas. Encuentra la masa atómica promedio del elemento.",
    "Sort. Put each atom on the balance, read its mass, and put it in the bin with the same mass.":
      "Clasifica. Pon cada átomo en la balanza, lee su masa y ponlo en el recipiente con la misma masa.",
    "Count the atoms in each bin.": "Cuenta los átomos de cada recipiente.",
    "Calculate the percent abundance of each isotope.": "Calcula la abundancia porcentual de cada isótopo.",
    "Calculate the average atomic mass, one step at a time.": "Calcula la masa atómica promedio, paso a paso.",
    "Compare your answer with the true value and with bigger samples.": "Compara tu respuesta con el valor real y con muestras más grandes.",
    "Answer the reflection questions. Then copy your data into your worksheet.": "Responde las preguntas de reflexión. Luego copia tus datos en tu hoja de trabajo.",
    "Keyboard: arrow keys move in the tray, Enter weighs an atom, and 1, 2 or 3 puts it in a bin. Tab moves between the other controls.":
      "Teclado: las flechas te mueven por la charola, Enter pesa un átomo y 1, 2 o 3 lo pone en un recipiente. Tab pasa a los demás controles.",
    "Nothing is graded, saved or sent. The sample number lets your teacher open the same sample.":
      "Nada se califica, se guarda ni se envía. Con el número de muestra, tu maestro puede abrir la misma muestra.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Progreso del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "The element and its isotopes are made up, so you cannot look up the answer. Real isotopes behave the same way: atoms of one isotope all have the same mass, and isotope masses sit a little below their mass numbers.":
      "El elemento y sus isótopos son ficticios, así que no puedes buscar la respuesta. Los isótopos reales se comportan igual: todos los átomos de un isótopo tienen la misma masa, y la masa de cada isótopo queda un poco por debajo de su número de masa.",
    "Each sample comes from a sample number (a seed). The element has natural percent abundances, and your atoms are drawn at random from them. That is why your sample's average is close to the periodic table value but not exactly the same.":
      "Cada muestra sale de un número de muestra (una semilla). El elemento tiene abundancias porcentuales naturales, y tus átomos se eligen al azar a partir de ellas. Por eso el promedio de tu muestra se acerca al valor de la tabla periódica, pero no es exactamente igual.",
    "Real atoms are far too small to weigh one at a time on a balance. Scientists measure isotope masses and abundances with a mass spectrometer.":
      "Los átomos reales son demasiado pequeños para pesarlos uno por uno en una balanza. Los científicos miden las masas y las abundancias de los isótopos con un espectrómetro de masas.",
    "All activities": "Todas las actividades",

    // Elements (made up)
    "zornium": "zornio",
    "quintium": "quintio",
    "vexium": "vexio",
    "lumenium": "lumenio",
    "kalorium": "kalorio",
    "nebulium": "nebulio",

    // Sample bar and track
    "Made-up element": "Elemento ficticio",
    "{name} ({symbol})": "{name} ({symbol})",
    "Sample number {seed} · {n} atoms · 3 isotopes": "Muestra número {seed} · {n} átomos · 3 isótopos",
    "New sample": "Nueva muestra",
    "Start a new sample? Your sorting and answers will be cleared.": "¿Empezar una nueva muestra? Se borrarán tu clasificación y tus respuestas.",
    "Yes, new sample": "Sí, nueva muestra",
    "Keep this sample": "Conservar esta muestra",
    "New sample: {name}, {n} atoms.": "Nueva muestra: {name}, {n} átomos.",
    "Sort": "Clasificar",
    "Count": "Contar",
    "Percent abundance": "Abundancia porcentual",
    "Average atomic mass": "Masa atómica promedio",
    "Compare": "Comparar",
    "Reflect": "Reflexionar",
    "(done)": "(completado)",
    "(locked)": "(bloqueado)",
    "Finish step {n} first.": "Primero termina el paso {n}.",
    "Step {n}: {name}": "Paso {n}: {name}",

    // Bench: tray, balance and bins
    "Sample tray": "Charola de la muestra",
    "{n} atoms left to weigh. Tap one to put it on the balance.": "Faltan {n} átomos por pesar. Toca uno para ponerlo en la balanza.",
    "The tray is empty.": "La charola está vacía.",
    "Atom {n}, not weighed yet": "Átomo {n}, todavía sin pesar",
    "Balance": "Balanza",
    "Atom {n} on the balance": "Átomo {n} en la balanza",
    "Put an atom on the pan.": "Pon un átomo en el platillo.",
    "Atom {n}. Now tap the bin with the same mass.": "Átomo {n}. Ahora toca el recipiente con la misma masa.",
    "Isotope bins": "Recipientes de los isótopos",
    "Each bin holds one isotope. Atoms sit in rows of 10 so they are easy to count.": "Cada recipiente guarda un isótopo. Los átomos se acomodan en filas de 10 para contarlos fácilmente.",
    "Put it in a bin": "Ponlo en un recipiente",
    "key {n}": "tecla {n}",
    "Look inside": "Ver adentro",
    "Close the {iso} bin": "Cerrar el recipiente de {iso}",
    "Look inside the {iso} bin": "Ver adentro del recipiente de {iso}",
    "Inside the {iso} bin": "Adentro del recipiente de {iso}",
    "This bin is empty.": "Este recipiente está vacío.",
    "Each atom shows the mass it had on the balance. Tap an atom to weigh it again and move it.": "Cada átomo muestra la masa que marcó en la balanza. Toca un átomo para volver a pesarlo y moverlo.",
    "Atoms in the {iso} bin": "Átomos en el recipiente de {iso}",
    "Atom {n}": "Átomo {n}",
    "(in the wrong bin)": "(en el recipiente equivocado)",
    "Atom {n} is on the balance: {mass} amu.": "El átomo {n} está en la balanza: {mass} amu.",
    "Atom {old} went back to the tray. Atom {n} is on the balance: {mass} amu.": "El átomo {old} regresó a la charola. El átomo {n} está en la balanza: {mass} amu.",
    "Put an atom on the balance first.": "Primero pon un átomo en la balanza.",
    "Atom {n} ({mass} amu) is in the {iso} bin.": "El átomo {n} ({mass} amu) está en el recipiente de {iso}.",
    "Every atom is sorted. Go on to step 2: Count.": "Todos los átomos están clasificados. Sigue con el paso 2: Contar.",
    "Nothing to undo.": "No hay nada que deshacer.",
    "Undone.": "Se deshizo.",
    "The rest of the atoms are weighed and sorted. Go on to step 2: Count.": "El resto de los átomos ya está pesado y clasificado. Sigue con el paso 2: Contar.",
    "No atoms are in the bins yet.": "Todavía no hay átomos en los recipientes.",
    "All {n} sorted atoms are in the right bin.": "Los {n} átomos clasificados están en el recipiente correcto.",
    "1 atom is in the wrong bin. It is marked with !. Look inside the bins and tap it to weigh it again.":
      "1 átomo está en el recipiente equivocado. Está marcado con !. Mira adentro de los recipientes y tócalo para volver a pesarlo.",
    "{n} atoms are in the wrong bin. They are marked with !. Look inside the bins and tap each one to weigh it again.":
      "{n} átomos están en el recipiente equivocado. Están marcados con !. Mira adentro de los recipientes y toca cada uno para volver a pesarlo.",
    "Weigh each atom first. Atom {n} is on the balance now: {mass} amu.": "Primero pesa cada átomo. El átomo {n} ya está en la balanza: {mass} amu.",

    // Task card
    "Step {n} of 6": "Paso {n} de 6",
    "Step 1. Weigh and sort": "Paso 1. Pesar y clasificar",
    "Step 2. Count each isotope": "Paso 2. Conteo de cada isótopo",
    "Step 3. Percent abundance": "Paso 3. Abundancia porcentual",
    "Step 4. Average atomic mass": "Paso 4. Masa atómica promedio",
    "Step 5. Compare with the true value": "Paso 5. Comparación con el valor real",
    "Step 6. Reflect": "Paso 6. Reflexión",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)",
    "Every atom of {name} looks the same, but the three isotopes have different masses. Find out which isotope each atom is.":
      "Todos los átomos de {name} se ven iguales, pero los tres isótopos tienen masas distintas. Descubre de qué isótopo es cada átomo.",
    "Tap an atom in the tray to put it on the balance.": "Toca un átomo de la charola para ponerlo en la balanza.",
    "Read its mass, then tap the bin with the same mass.": "Lee su masa y luego toca el recipiente con la misma masa.",
    "Repeat until the tray is empty. You can also drag atoms to the balance and the bins.": "Repite hasta que la charola quede vacía. También puedes arrastrar los átomos a la balanza y a los recipientes.",
    "Keyboard: arrow keys move in the tray, Enter weighs an atom, and 1, 2 or 3 puts it in a bin.": "Teclado: las flechas te mueven por la charola, Enter pesa un átomo y 1, 2 o 3 lo pone en un recipiente.",
    "{n} of {total} atoms sorted": "{n} de {total} átomos clasificados",
    "Undo": "Deshacer",
    "Check my sorting": "Revisar mi clasificación",
    "1 atom is in the wrong bin. Open the bins with Look inside: the atom marked ! does not match its bin. Tap it to weigh it again.":
      "1 átomo está en el recipiente equivocado. Abre los recipientes con Ver adentro: el átomo marcado con ! no coincide con su recipiente. Tócalo para volver a pesarlo.",
    "{n} atoms are in the wrong bin. Open the bins with Look inside: atoms marked ! do not match their bin. Tap each one to weigh it again.":
      "{n} átomos están en el recipiente equivocado. Abre los recipientes con Ver adentro: los átomos marcados con ! no coinciden con su recipiente. Toca cada uno para volver a pesarlo.",
    "You have sorted {n} atoms by hand, so you know how it works. You can let the lab finish the rest. It does not fix atoms already in the wrong bin.":
      "Ya clasificaste {n} átomos a mano, así que sabes cómo funciona. Puedes dejar que el laboratorio termine el resto. No corrige los átomos que ya están en el recipiente equivocado.",
    "Sort the rest for me": "Clasificar el resto por mí",
    "After you sort {n} atoms by hand, you can let the lab sort the rest.": "Cuando clasifiques {n} átomos a mano, podrás dejar que el laboratorio clasifique el resto.",
    "Every atom is in a bin.": "Todos los átomos están en un recipiente.",
    "Next: count each isotope": "Siguiente: contar cada isótopo",

    // Step 2
    "Count the atoms in each bin. Then add the counts to get the total.": "Cuenta los átomos de cada recipiente. Luego suma los conteos para obtener el total.",
    "Tip: count the full rows of 10, then the extra atoms.": "Consejo: cuenta las filas completas de 10 y luego los átomos que sobran.",
    "Number of atoms": "Número de átomos",
    "Total atoms in the sample": "Total de átomos en la muestra",
    "Check": "Comprobar",
    "Your counts are right. Every atom is counted once.": "Tus conteos son correctos. Cada átomo se contó una vez.",
    "Next: percent abundance": "Siguiente: abundancia porcentual",
    "All counts are right.": "Todos los conteos son correctos.",
    "{n} of 4 boxes are right. Read the hints under the boxes.": "{n} de 4 casillas son correctas. Lee las pistas debajo de las casillas.",
    "Type a whole number.": "Escribe un número entero.",
    "Right.": "Correcto.",
    "This matches your bin, but some atoms are in the wrong bin. Go back to step 1 and press Check my sorting.":
      "Esto coincide con tu recipiente, pero hay átomos en el recipiente equivocado. Regresa al paso 1 y presiona Revisar mi clasificación.",
    "Close. Recount the {iso} bin: count the full rows of 10, then the extra atoms.": "Casi. Vuelve a contar el recipiente de {iso}: cuenta las filas completas de 10 y luego los átomos que sobran.",
    "Recount the {iso} bin. Each full row has 10 atoms.": "Vuelve a contar el recipiente de {iso}. Cada fila completa tiene 10 átomos.",
    "Type the total number of atoms.": "Escribe el número total de átomos.",
    "Add your three counts to get the total.": "Suma tus tres conteos para obtener el total.",
    "The total is every atom in your sample. Fix your counts, then add them.": "El total son todos los átomos de tu muestra. Corrige tus conteos y luego súmalos.",

    // Step 3
    "Percent abundance = {count} ÷ {total} × 100": "Abundancia porcentual = {count} ÷ {total} × 100",
    "count": "conteo",
    "total": "total",
    "Round each percent to 2 decimal places, like 35.58%.": "Redondea cada porcentaje a 2 decimales, como 35.58%.",
    "{count} of {total} atoms": "{count} de {total} átomos",
    "Your percents add up to {sum}%. Every atom is one isotope or another, so the abundances add up to 100%.":
      "Tus porcentajes suman {sum}%. Cada átomo es de un isótopo o de otro, así que las abundancias suman 100%.",
    "Your percents add up to {sum}%. That is 100% except for rounding: each percent was rounded a little up or down.":
      "Tus porcentajes suman {sum}%. Es 100%, salvo por el redondeo: cada porcentaje se redondeó un poco hacia arriba o hacia abajo.",
    "Next: average atomic mass": "Siguiente: masa atómica promedio",
    "All three percents are right.": "Los tres porcentajes son correctos.",
    "{n} of 3 percents are right. Read the hints under the boxes.": "{n} de 3 porcentajes son correctos. Lee las pistas debajo de las casillas.",
    "Type the percent, like 35.58.": "Escribe el porcentaje, como 35.58.",
    "Round, don't cut off. If the third decimal place is 5 or more, round up.": "Redondea, no cortes. Si el tercer decimal es 5 o más, redondea hacia arriba.",
    "Close. Keep 2 decimal places, like 35.58%.": "Casi. Conserva 2 decimales, como 35.58%.",
    "Close, but not quite. Divide again: {count} ÷ {total} × 100.": "Casi, pero no. Divide otra vez: {count} ÷ {total} × 100.",
    "That is a decimal. Multiply by 100 to make it a percent.": "Eso es un decimal. Multiplica por 100 para convertirlo en porcentaje.",
    "That is the count. Divide by the total number of atoms ({total}), then multiply by 100.": "Ese es el conteo. Divide entre el número total de átomos ({total}) y luego multiplica por 100.",
    "Divide the other way: the count of this isotope ÷ the total.": "Divide al revés: el conteo de este isótopo ÷ el total.",
    "That is the percent for another isotope. Use the count for this isotope.": "Ese es el porcentaje de otro isótopo. Usa el conteo de este isótopo.",
    "Percent abundance = count ÷ total × 100. Try {count} ÷ {total} × 100.": "Abundancia porcentual = conteo ÷ total × 100. Prueba {count} ÷ {total} × 100.",

    // Step 4
    "Average atomic mass = ({m1} × {a1}) + ({m2} × {a2}) + ({m3} × {a3})": "Masa atómica promedio = ({m1} × {a1}) + ({m2} × {a2}) + ({m3} × {a3})",
    "mass": "masa",
    "abundance": "abundancia",
    "Change each percent to a decimal: divide by 100.": "Convierte cada porcentaje a decimal: divide entre 100.",
    "Multiply each isotope's mass by its decimal abundance. Keep at least 4 significant figures.": "Multiplica la masa de cada isótopo por su abundancia en forma decimal. Conserva al menos 4 cifras significativas.",
    "Add the three products. Round the answer to 2 decimal places.": "Suma los tres productos. Redondea la respuesta a 2 decimales.",
    "Percent abundance: {p}%": "Abundancia porcentual: {p}%",
    "Decimal abundance": "Abundancia en forma decimal",
    "Mass × decimal": "Masa × decimal",
    "Your setup: {setup}": "Tu planteamiento: {setup}",
    "Why 2 decimal places?": "¿Por qué 2 decimales?",
    "Each mass has 5 significant figures and each percent has 4 (3 when it is under 10%). A product keeps as many significant figures as the factor with the fewest. Your largest product is over 10, so it keeps 2 decimal places. A sum keeps as many decimal places as the term with the fewest, so the answer has 2 decimal places.":
      "Cada masa tiene 5 cifras significativas y cada porcentaje tiene 4 (3 cuando es menor que 10%). Un producto conserva tantas cifras significativas como el factor que tenga menos. Tu producto más grande es mayor que 10, así que conserva 2 decimales. Una suma conserva tantos decimales como el término que tenga menos, así que la respuesta tiene 2 decimales.",
    "Your average atomic mass is {avg} amu.": "Tu masa atómica promedio es {avg} amu.",
    "Next: compare with the true value": "Siguiente: comparar con el valor real",
    "{n} of 7 boxes are right. Read the hints under the boxes.": "{n} de 7 casillas son correctas. Lee las pistas debajo de las casillas.",
    "Type the decimal, like 0.3558.": "Escribe el decimal, como 0.3558.",
    "That is still a percent. Divide by 100: move the decimal point 2 places to the left.": "Eso sigue siendo un porcentaje. Divide entre 100: recorre el punto decimal 2 lugares a la izquierda.",
    "Move the decimal point exactly 2 places to the left.": "Recorre el punto decimal exactamente 2 lugares a la izquierda.",
    "Keep every digit of your percent. For example, 35.58% becomes 0.3558.": "Conserva todos los dígitos de tu porcentaje. Por ejemplo, 35.58% se vuelve 0.3558.",
    "Divide your percent by 100.": "Divide tu porcentaje entre 100.",
    "Multiply the mass by the decimal abundance.": "Multiplica la masa por la abundancia en forma decimal.",
    "Use the decimal abundance, not the percent. This answer is 100 times too big.": "Usa la abundancia en forma decimal, no el porcentaje. Esta respuesta es 100 veces más grande de lo que debe ser.",
    "Use the isotope's mass ({mass} amu), not its mass number ({massNumber}).": "Usa la masa del isótopo ({mass} amu), no su número de masa ({massNumber}).",
    "Multiply by the decimal abundance, not by the count.": "Multiplica por la abundancia en forma decimal, no por el conteo.",
    "Close. Keep at least 4 significant figures.": "Casi. Conserva al menos 4 cifras significativas.",
    "Multiply {mass} amu × {decimal}.": "Multiplica {mass} amu × {decimal}.",
    "Add your three products.": "Suma tus tres productos.",
    "Right. Now round to 2 decimal places: {rounded} amu.": "Correcto. Ahora redondea a 2 decimales: {rounded} amu.",
    "Right value, but keep 2 decimal places. A sum keeps as many decimal places as the term with the fewest.": "Valor correcto, pero conserva 2 decimales. Una suma conserva tantos decimales como el término que tenga menos.",
    "Close. Add the three products again and round to 2 decimal places.": "Casi. Vuelve a sumar los tres productos y redondea a 2 decimales.",
    "That is a simple average. It treats the three isotopes as if they were equally common. Add the products instead.":
      "Ese es un promedio simple. Trata a los tres isótopos como si fueran igual de comunes. Mejor suma los productos.",
    "That is about 100 times too big. Did you multiply by percents instead of decimals?": "Es unas 100 veces más grande de lo que debe ser. ¿Multiplicaste por porcentajes en vez de decimales?",
    "An average must fall between the lightest and the heaviest isotope masses. Add the three products.": "Un promedio debe quedar entre la masa del isótopo más ligero y la del más pesado. Suma los tres productos.",
    "Add the three numbers in the Mass × decimal boxes.": "Suma los tres números de las casillas Masa × decimal.",

    // Step 5
    "Your answer": "Tu respuesta",
    "True value for your sample": "Valor real de tu muestra",
    "Difference": "Diferencia",
    "Your answer matches the true value. The check allows 0.03 amu for rounding, and you are within it.": "Tu respuesta coincide con el valor real. La revisión permite 0.03 amu por el redondeo, y estás dentro de ese margen.",
    "Your answer is more than 0.03 amu from the true value. Look for a rounding or adding mistake in step 4.": "Tu respuesta está a más de 0.03 amu del valor real. Busca un error de redondeo o de suma en el paso 4.",
    "The true value is the exact average mass of all {n} atoms in your sample: the total mass of the atoms ÷ the number of atoms. Rounding your percents and products makes a tiny difference, so your answer can be off in the last decimal place.":
      "El valor real es la masa promedio exacta de los {n} átomos de tu muestra: la masa total de los átomos ÷ el número de átomos. Redondear tus porcentajes y productos causa una diferencia muy pequeña, así que tu respuesta puede variar en el último decimal.",
    "Your sample and the periodic table": "Tu muestra y la tabla periódica",
    "On a periodic table, {name} would show an atomic mass of {pt} amu. That value comes from a huge number of atoms. Your sample of {n} atoms gave {avg} amu.":
      "En una tabla periódica, el {name} mostraría una masa atómica de {pt} amu. Ese valor viene de una cantidad enorme de átomos. Tu muestra de {n} átomos dio {avg} amu.",
    "What if you sorted more atoms?": "¿Y si clasificaras más átomos?",
    "Let the lab robot weigh and sort bigger samples of {name}. Compare each average with the periodic table value.": "Deja que el robot del laboratorio pese y clasifique muestras más grandes de {name}. Compara cada promedio con el valor de la tabla periódica.",
    "Sort {n} atoms": "Clasificar {n} átomos",
    "The robot sorted {n} atoms. Average atomic mass: {avg} amu.": "El robot clasificó {n} átomos. Masa atómica promedio: {avg} amu.",
    "Next: reflect": "Siguiente: reflexionar",
    "Number line from {lo} to {hi} amu. Isotopes at {list}. Your sample average at {avg} amu (triangle). Periodic table value at {pt} amu (diamond).":
      "Recta numérica de {lo} a {hi} amu. Isótopos en {list}. Promedio de tu muestra en {avg} amu (triángulo). Valor de la tabla periódica en {pt} amu (rombo).",
    "Your sample {avg}": "Tu muestra {avg}",
    "Periodic table {pt}": "Tabla periódica {pt}",
    "▼ your sample  ◆ periodic table value. The average sits closest to {iso}, the most abundant isotope.": "▼ tu muestra  ◆ valor de la tabla periódica. El promedio queda más cerca de {iso}, el isótopo más abundante.",
    "Bigger samples": "Muestras más grandes",
    "Samples of {name}": "Muestras de {name}",
    "Sample": "Muestra",
    "Average (amu)": "Promedio (amu)",
    "Off from the periodic table (amu)": "Diferencia con la tabla periódica (amu)",
    "Your sample ({n} atoms)": "Tu muestra ({n} átomos)",
    "Robot ({n} atoms)": "Robot ({n} átomos)",
    "Periodic table (natural abundance)": "Tabla periódica (abundancia natural)",

    // Step 6
    "Answer in full sentences. Write your own answer first, then compare it with a sample answer.": "Responde con oraciones completas. Primero escribe tu propia respuesta y luego compárala con una respuesta de ejemplo.",
    "Why is the average atomic mass of {name} not a whole number?": "¿Por qué la masa atómica promedio del {name} no es un número entero?",
    "No single atom of {name} has a mass of {avg} amu. The average is not a whole number because...": "Ningún átomo de {name} tiene una masa de {avg} amu. El promedio no es un número entero porque...",
    "The average is a weighted average of three isotopes with different masses ({m1}, {m2} and {m3} amu). Each isotope counts as much as it is common, so the average lands between the masses, at {avg} amu. No single atom has that mass.":
      "Es un promedio ponderado de tres isótopos con masas distintas ({m1}, {m2} y {m3} amu). Cada isótopo cuenta según qué tan común es, así que el promedio queda entre las masas, en {avg} amu. Ningún átomo tiene esa masa.",
    "Your average is closest to the mass of {iso}. Why?": "Tu promedio está más cerca de la masa del {iso}. ¿Por qué?",
    "{iso} is the most ___ isotope, so...": "El {iso} es el isótopo más ___, así que...",
    "{iso} is the most abundant isotope ({pct}% of the sample). In a weighted average, the most common isotope counts the most, so it pulls the average toward its own mass.":
      "El {iso} es el isótopo más abundante ({pct}% de la muestra). En un promedio ponderado, el isótopo más común cuenta más, así que jala el promedio hacia su propia masa.",
    "How does your result connect to the atomic mass of {name} on a periodic table?": "¿Cómo se relaciona tu resultado con la masa atómica del {name} en una tabla periódica?",
    "The atomic mass on the periodic table is ___. It is a weighted average of...": "La masa atómica en la tabla periódica es ___. Es un promedio ponderado de...",
    "The periodic table shows {pt} amu, the weighted average of all of the element's natural isotopes. My sample gave {avg} amu. It is close but not the same, because a sample of {n} atoms does not have exactly the natural percents.":
      "La tabla periódica muestra {pt} amu, el promedio ponderado de todos los isótopos naturales del elemento. Mi muestra dio {avg} amu. Se parece, pero no es igual, porque una muestra de {n} átomos no tiene exactamente los porcentajes naturales.",
    "What would change if you sorted a much larger sample? Use the robot's results.": "¿Qué cambiaría si clasificaras una muestra mucho más grande? Usa los resultados del robot.",
    "With more atoms, the percents ___ and the average...": "Con más átomos, los porcentajes ___ y el promedio...",
    "With more atoms, the percents get closer to the natural abundances, so the average gets closer to the periodic table value ({pt} amu). A small sample can be off by chance. The masses of the isotopes do not change.":
      "Con más átomos, los porcentajes se acercan a las abundancias naturales, así que el promedio se acerca al valor de la tabla periódica ({pt} amu). Una muestra pequeña puede desviarse por azar. Las masas de los isótopos no cambian.",
    "Sentence starter: {starter}": "Inicio de oración: {starter}",
    "Hide the sample answer": "Ocultar la respuesta de ejemplo",
    "Compare with a sample answer": "Comparar con una respuesta de ejemplo",
    "Write your own answer first. Then compare.": "Primero escribe tu propia respuesta. Luego compara.",
    "Sample answer": "Respuesta de ejemplo",
    "Try a new sample": "Probar con una nueva muestra",

    // Copy my data (the first four strings are shared/zsa-labkit.js)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o en tu documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o en tu documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "Activity": "Actividad",
    "Sample number (seed)": "Número de muestra (semilla)",
    "Element": "Elemento",
    "Atoms in the sample": "Átomos en la muestra",
    "count {count}, {pct}%, decimal {dec}, mass × decimal {prod} amu": "conteo {count}, {pct}%, decimal {dec}, masa × decimal {prod} amu",
    "My average atomic mass": "Mi masa atómica promedio",
    "True value for my sample": "Valor real de mi muestra",
    "Periodic table value": "Valor de la tabla periódica",
    "Sorting": "Clasificación",
    "Sorted {n} atoms by hand, then the lab sorted the rest": "Clasifiqué {n} átomos a mano y luego el laboratorio clasificó el resto",
    "Open this sample": "Abrir esta muestra",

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
    // Lab check, question 1
    "Which isotope is it?": "¿Qué isótopo es?",
    "Put atom {n} on the balance. If you already sorted it, open its bin with Look inside. Which isotope is atom {n}?":
      "Pon el átomo {n} en la balanza. Si ya lo clasificaste, abre su recipiente con Ver adentro. ¿Qué isótopo es el átomo {n}?",
    "A different element, not {element}": "Otro elemento, no {element}",
    "{other} atoms read {otherMass} amu. Atom {n} reads {mass} amu. Find the bin that matches all three decimal places.":
      "Los átomos de {other} marcan {otherMass} amu. El átomo {n} marca {mass} amu. Busca el recipiente que coincide en los tres decimales.",
    "Every atom in the tray is {element}: they all have the same number of protons. A different mass means a different number of neutrons, so it is a different isotope of the same element.":
      "Todos los átomos de la charola son de {element}: todos tienen el mismo número de protones. Una masa distinta significa un número distinto de neutrones, así que es otro isótopo del mismo elemento.",
    "Atom {n} reads {mass} amu, the mass of {right}. Atoms of one isotope all have the same mass, and the isotopes of {element} differ only in their number of neutrons.":
      "El átomo {n} marca {mass} amu, la masa del {right}. Todos los átomos de un isótopo tienen la misma masa, y los isótopos del {element} solo se diferencian en su número de neutrones.",
    // Lab check, question 2
    "Count one bin": "Cuenta un recipiente",
    "Sort every atom. After 30 by hand you can let the lab sort the rest. How many {common} atoms are in the sample?":
      "Clasifica todos los átomos. Después de 30 a mano, puedes dejar que el laboratorio clasifique el resto. ¿Cuántos átomos de {common} hay en la muestra?",
    "{size} is every atom in the sample. Count only the atoms in the {common} bin.":
      "{size} son todos los átomos de la muestra. Cuenta solo los átomos del recipiente de {common}.",
    "{secondCount} is the number of {second} atoms. Count the {common} bin: each row holds 10 atoms.":
      "{secondCount} es el número de átomos de {second}. Cuenta el recipiente de {common}: cada fila tiene 10 átomos.",
    "{commonMassNumber} is the mass number in the name {common}, not a count. Count the atoms in its bin.":
      "{commonMassNumber} es el número de masa del nombre {common}, no un conteo. Cuenta los átomos de su recipiente.",
    "The {common} bin holds {commonCount} of the {size} atoms. It is the most common isotope in this sample, so it pulls the average atomic mass toward its own mass.":
      "El recipiente de {common} tiene {commonCount} de los {size} átomos. Es el isótopo más común de esta muestra, así que jala la masa atómica promedio hacia su propia masa.",
    // Lab check, question 3
    "The rarest isotope": "El isótopo menos común",
    "What is the percent abundance of {rare} in this sample, to 2 decimal places?":
      "¿Cuál es la abundancia porcentual del {rare} en esta muestra, con 2 decimales?",
    "{rareCount} is the number of {rare} atoms, not a percent. Divide by the {size} atoms in the sample, then multiply by 100.":
      "{rareCount} es el número de átomos de {rare}, no un porcentaje. Divide entre los {size} átomos de la muestra y luego multiplica por 100.",
    "That divides the wrong way: {size} ÷ {rareCount}. Percent abundance is the isotope's count divided by the total number of atoms, times 100.":
      "Esa división está al revés: {size} ÷ {rareCount}. La abundancia porcentual es el conteo del isótopo entre el número total de átomos, por 100.",
    "{third}% would mean the three isotopes are equally common. Use the counts: {rare} has only {rareCount} of the {size} atoms.":
      "{third}% significaría que los tres isótopos son igual de comunes. Usa los conteos: el {rare} tiene solo {rareCount} de los {size} átomos.",
    "{rareCount} ÷ {size} × 100 = {rarePct}%. {rare} is the least common isotope in this sample.":
      "{rareCount} ÷ {size} × 100 = {rarePct}%. El {rare} es el isótopo menos común de esta muestra.",
    // Lab check, question 4 (the title is the step name, "Average atomic mass")
    "Work through step 4. What is the average atomic mass of this sample, to 2 decimal places?":
      "Resuelve el paso 4. ¿Cuál es la masa atómica promedio de esta muestra, con 2 decimales?",
    "{simple} amu is the simple average of the three masses. It treats the isotopes as if they were equally common. Multiply each mass by its decimal abundance, then add.":
      "{simple} amu es el promedio simple de las tres masas. Trata a los isótopos como si fueran igual de comunes. Multiplica cada masa por su abundancia en forma decimal y luego suma.",
    "{commonMass} amu is the mass of {common} alone. The most common isotope pulls the average toward itself, but the other two isotopes count too.":
      "{commonMass} amu es solo la masa del {common}. El isótopo más común jala el promedio hacia él, pero los otros dos isótopos también cuentan.",
    "{percentSum} amu is 100 times too big: it uses the percents instead of the decimal abundances. Divide each percent by 100 first.":
      "{percentSum} amu es 100 veces más grande: usa los porcentajes en lugar de las abundancias en forma decimal. Primero divide cada porcentaje entre 100.",
    "Multiply each mass by its decimal abundance and add the products: {avg} amu. The answer is between the lightest and the heaviest isotope, and closest to {common}, the most common one.":
      "Multiplica cada masa por su abundancia en forma decimal y suma los productos: {avg} amu. La respuesta está entre el isótopo más ligero y el más pesado, y más cerca del {common}, el más común.",
    // Lab check, question 5
    "Why bigger samples land closer": "Por qué las muestras más grandes se acercan más",
    "In step 5, have the robot sort bigger samples. Its {big} atom average, {robot} amu, is closer to the periodic table value, {periodic} amu, than this sample's {avg} amu. Why?":
      "En el paso 5, deja que el robot clasifique muestras más grandes. Su promedio con {big} átomos, {robot} amu, está más cerca del valor de la tabla periódica, {periodic} amu, que el {avg} amu de esta muestra. ¿Por qué?",
    "In a bigger random sample, the share of each isotope comes closer to its natural abundance.":
      "En una muestra al azar más grande, la proporción de cada isótopo se acerca más a su abundancia natural.",
    "The robot's balance measures each atom more precisely.": "La balanza del robot mide cada átomo con más precisión.",
    "The robot does not put atoms in the wrong bin.": "El robot no pone átomos en el recipiente equivocado.",
    "Bigger samples have more of the heavier isotopes.": "Las muestras más grandes tienen más de los isótopos más pesados.",
    "Every atom of one isotope reads the same mass on the balance. The difference comes from which atoms ended up in the sample.":
      "Todos los átomos de un isótopo marcan la misma masa en la balanza. La diferencia viene de qué átomos quedaron en la muestra.",
    "The true value for this sample uses the real isotope of every atom, so sorting mistakes are not the reason. A small sample can have a few too many or too few atoms of an isotope just by chance.":
      "El valor real de esta muestra usa el isótopo verdadero de cada átomo, así que los errores al clasificar no son la razón. Una muestra pequeña puede tener unos átomos de más o de menos de un isótopo solo por azar.",
    "No isotope is favored in a big sample. Its percents just come closer to the natural abundances, which the periodic table value uses.":
      "Ningún isótopo sale favorecido en una muestra grande. Sus porcentajes solo se acercan más a las abundancias naturales, que son las que usa el valor de la tabla periódica.",
    "Atoms are drawn at random, so a sample of {size} atoms can have a few too many or too few of an isotope. With {big} atoms the percents come very close to the natural abundances, so the average comes very close to the periodic table value.":
      "Los átomos se eligen al azar, así que una muestra de {size} átomos puede tener unos átomos de más o de menos de un isótopo. Con {big} átomos los porcentajes quedan muy cerca de las abundancias naturales, así que el promedio queda muy cerca del valor de la tabla periódica."
  };
  const copy = Object.freeze({title: "Isotope Sorting Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check sample,
  // so no answer is written here. Each wrong choice is a common mistake, and the step names match the lab's track.
  // The question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, ISLC).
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
      {id: "isotope", title: "Which isotope is it?", setup: {step: 1},
        question: "Put atom {n} on the balance. If you already sorted it, open its bin with Look inside. Which isotope is atom {n}?",
        choices: [["right", "{right}", null], ["lighter", "{lighter}", "lighter"], ["heavier", "{heavier}", "heavier"], ["element", "A different element, not {element}", "element"]],
        feedback: {
          // {other} and {otherMass} are the isotope the student picked (labcheck.js fills them for each key).
          lighter: "{other} atoms read {otherMass} amu. Atom {n} reads {mass} amu. Find the bin that matches all three decimal places.",
          heavier: "{other} atoms read {otherMass} amu. Atom {n} reads {mass} amu. Find the bin that matches all three decimal places.",
          element: "Every atom in the tray is {element}: they all have the same number of protons. A different mass means a different number of neutrons, so it is a different isotope of the same element."
        },
        explanation: "Atom {n} reads {mass} amu, the mass of {right}. Atoms of one isotope all have the same mass, and the isotopes of {element} differ only in their number of neutrons."},
      {id: "count", title: "Count one bin", setup: {step: 2},
        question: "Sort every atom. After 30 by hand you can let the lab sort the rest. How many {common} atoms are in the sample?",
        choices: [["right", "{commonCount}", null], ["total", "{size}", "total"], ["second", "{secondCount}", "second"], ["massNumber", "{commonMassNumber}", "massNumber"]],
        feedback: {
          total: "{size} is every atom in the sample. Count only the atoms in the {common} bin.",
          second: "{secondCount} is the number of {second} atoms. Count the {common} bin: each row holds 10 atoms.",
          massNumber: "{commonMassNumber} is the mass number in the name {common}, not a count. Count the atoms in its bin."
        },
        explanation: "The {common} bin holds {commonCount} of the {size} atoms. It is the most common isotope in this sample, so it pulls the average atomic mass toward its own mass."},
      {id: "percent", title: "The rarest isotope", setup: {step: 3},
        question: "What is the percent abundance of {rare} in this sample, to 2 decimal places?",
        choices: [["right", "{rarePct}%", null], ["count", "{countPct}%", "count"], ["flipped", "{flipped}%", "flipped"], ["third", "{third}%", "third"]],
        feedback: {
          count: "{rareCount} is the number of {rare} atoms, not a percent. Divide by the {size} atoms in the sample, then multiply by 100.",
          flipped: "That divides the wrong way: {size} ÷ {rareCount}. Percent abundance is the isotope's count divided by the total number of atoms, times 100.",
          third: "{third}% would mean the three isotopes are equally common. Use the counts: {rare} has only {rareCount} of the {size} atoms."
        },
        explanation: "{rareCount} ÷ {size} × 100 = {rarePct}%. {rare} is the least common isotope in this sample."},
      {id: "average", title: "Average atomic mass", setup: {step: 4},
        question: "Work through step 4. What is the average atomic mass of this sample, to 2 decimal places?",
        choices: [["right", "{avgAmu}", null], ["simple", "{simpleAmu}", "simple"], ["common", "{commonMassAmu}", "common"], ["percent", "{percentSumAmu}", "percent"]],
        feedback: {
          simple: "{simple} amu is the simple average of the three masses. It treats the isotopes as if they were equally common. Multiply each mass by its decimal abundance, then add.",
          common: "{commonMass} amu is the mass of {common} alone. The most common isotope pulls the average toward itself, but the other two isotopes count too.",
          percent: "{percentSum} amu is 100 times too big: it uses the percents instead of the decimal abundances. Divide each percent by 100 first."
        },
        explanation: "Multiply each mass by its decimal abundance and add the products: {avg} amu. The answer is between the lightest and the heaviest isotope, and closest to {common}, the most common one."},
      {id: "sample", title: "Why bigger samples land closer", setup: {step: 5},
        question: "In step 5, have the robot sort bigger samples. Its {big} atom average, {robot} amu, is closer to the periodic table value, {periodic} amu, than this sample's {avg} amu. Why?",
        choices: [["right", "In a bigger random sample, the share of each isotope comes closer to its natural abundance.", null],
          ["balance", "The robot's balance measures each atom more precisely.", "balance"],
          ["sorting", "The robot does not put atoms in the wrong bin.", "sorting"],
          ["heavy", "Bigger samples have more of the heavier isotopes.", "heavy"]],
        feedback: {
          balance: "Every atom of one isotope reads the same mass on the balance. The difference comes from which atoms ended up in the sample.",
          sorting: "The true value for this sample uses the real isotope of every atom, so sorting mistakes are not the reason. A small sample can have a few too many or too few atoms of an isotope just by chance.",
          heavy: "No isotope is favored in a big sample. Its percents just come closer to the natural abundances, which the periodic table value uses."
        },
        explanation: "Atoms are drawn at random, so a sample of {size} atoms can have a few too many or too few of an isotope. With {big} atoms the percents come very close to the natural abundances, so the average comes very close to the periodic table value."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="isotope-lab"]');
  if (root) root.addEventListener("isotope-data", event => event.detail.receive(api));
}());
