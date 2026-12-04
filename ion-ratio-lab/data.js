(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). The words follow the live Spanish lesson Estructuras de Lewis (Química, unidad 3): diagramas de
  // puntos de Lewis, lugares abiertos, ceder and pasar electrones, transferencia de electrones, corchetes, electrones
  // perdidos / ganados, octeto, configuración de gas noble, subíndice, red cristalina, ion de sodio, ion cloruro. For
  // ratio the lesson says proporción, but the Style Kit glossary's relación wins, as in the Ionic Reaction Builder (la
  // relación más pequeña de números enteros). Style Kit terms: estructura de Lewis, electrones de valencia, catión,
  // anión, ion (no accent), enlace iónico, unidad fórmula, subíndice, banco de palabras, afirmación, evidencia y
  // razonamiento, número de ensayo. New terms (the title Laboratorio de la relación de iones, recorte, pestaña, muesca,
  // los bordes encajan) are in SPANISH_TERMS.md with their sources. Numbers keep the decimal point; formulas and
  // charges stay as written.
  const es = {
    // Page, header and dialogs
    "Ion Ratio Lab": "Laboratorio de la relación de iones",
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
    "Build neutral ionic compounds from ions in the right ratio. Use Lewis dot diagrams first, then paper cutouts, then predict formulas on your own.":
      "Arma compuestos iónicos neutros con iones en la relación correcta. Primero usa diagramas de puntos de Lewis, luego recortes de papel y después predice fórmulas por tu cuenta.",
    "Part 1: Move electrons from metal atoms to nonmetal atoms until electrons lost = electrons gained. Then choose the formula.":
      "Parte 1: Pasa electrones de los átomos del metal a los átomos del no metal hasta que electrones perdidos = electrones ganados. Luego elige la fórmula.",
    "Part 2: Fit cation and anion cutouts together until every tab sits in a notch, with as few pieces as you can.":
      "Parte 2: Junta recortes de cationes y de aniones hasta que cada pestaña quede en una muesca, con la menor cantidad de piezas que puedas.",
    "Part 3: Predict the formulas of six compounds from the groups of their elements.":
      "Parte 3: Predice las fórmulas de seis compuestos a partir de los grupos de sus elementos.",
    "Part 4: Build a claim, evidence and reasoning for the formula of aluminum oxide.":
      "Parte 4: Arma una afirmación, evidencia y razonamiento para la fórmula del óxido de aluminio.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same six compounds.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos seis compuestos.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "Lewis dot diagrams show only valence electrons. The symbol stands for the nucleus and the inner electrons.":
      "Los diagramas de puntos de Lewis muestran solo los electrones de valencia. El símbolo representa el núcleo y los electrones internos.",
    "Each metal here forms one common ion: group 1 forms 1+, group 2 forms 2+ and aluminum forms 3+. Each nonmetal gains electrons until it has 8 valence electrons: group 15 forms 3−, group 16 forms 2− and group 17 forms 1−.":
      "Cada metal de aquí forma un ion común: el grupo 1 forma 1+, el grupo 2 forma 2+ y el aluminio forma 3+. Cada no metal gana electrones hasta tener 8 electrones de valencia: el grupo 15 forma 3−, el grupo 16 forma 2− y el grupo 17 forma 1−.",
    "The paper cutouts model charge only. Real ions are not shaped like puzzle pieces, and the size of a cutout does not show the size of the ion.":
      "Los recortes de papel solo representan la carga. Los iones reales no tienen forma de piezas de rompecabezas, y el tamaño de un recorte no muestra el tamaño del ion.",
    "A real crystal holds a huge number of ions in a repeating pattern called a crystal lattice. The formula gives the smallest whole-number ratio of its ions, one formula unit.":
      "Un cristal real tiene una enorme cantidad de iones en un patrón que se repite llamado red cristalina. La fórmula da la relación más pequeña de números enteros de sus iones, una unidad fórmula.",
    "Part 3 comes from a run number (a seed), so the same run number always gives the same six compounds.":
      "La parte 3 sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da los mismos seis compuestos.",
    "All activities": "Todas las actividades",

    // Elements and ions
    "lithium": "litio",
    "sodium": "sodio",
    "potassium": "potasio",
    "magnesium": "magnesio",
    "calcium": "calcio",
    "aluminum": "aluminio",
    "nitrogen": "nitrógeno",
    "phosphorus": "fósforo",
    "oxygen": "oxígeno",
    "sulfur": "azufre",
    "fluorine": "flúor",
    "chlorine": "cloro",
    "bromine": "bromo",
    "iodine": "yodo",
    "lithium ion": "ion de litio",
    "sodium ion": "ion de sodio",
    "potassium ion": "ion de potasio",
    "magnesium ion": "ion de magnesio",
    "calcium ion": "ion de calcio",
    "aluminum ion": "ion de aluminio",
    "nitride ion": "ion nitruro",
    "phosphide ion": "ion fosfuro",
    "oxide ion": "ion óxido",
    "sulfide ion": "ion sulfuro",
    "fluoride ion": "ion fluoruro",
    "chloride ion": "ion cloruro",
    "bromide ion": "ion bromuro",
    "iodide ion": "ion yoduro",
    "{metal} and {nonmetal}": "{metal} y {nonmetal}",
    "metal": "metal",
    "nonmetal": "no metal",
    "Group {g}": "Grupo {g}",
    "Elements": "Elementos",

    // Run bar and parts
    "Run number {n}": "Número de ensayo {n}",
    "The run number picks the six compounds in part 3. Parts 1, 2 and 4 are the same in every run.":
      "El número de ensayo elige los seis compuestos de la parte 3. Las partes 1, 2 y 4 son iguales en todos los ensayos.",
    "A new run gives six new compounds in part 3 and clears your part 3 answers. Start a new run?":
      "Un ensayo nuevo da seis compuestos nuevos en la parte 3 y borra tus respuestas de la parte 3. ¿Empiezas un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. Part 3 has six new compounds.": "Ensayo nuevo. La parte 3 tiene seis compuestos nuevos.",
    "Move the electrons": "Pasa los electrones",
    "Fit the cutouts": "Junta los recortes",
    "Predict the formula": "Predice la fórmula",
    "Explain it": "Explícalo",
    "(done)": "(terminada)",
    "Part {n} of 4": "Parte {n} de 4",
    "Done.": "Terminado.",
    "Not done yet.": "Todavía no está terminado.",
    "Next: {pair}": "Siguiente: {pair}",
    "Go on to {part}": "Continuar con {part}",
    "Remove one": "Quitar uno",
    "Add one": "Agregar uno",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",

    // Part 1: Lewis dot diagrams
    "Lewis dot diagrams": "Diagramas de puntos de Lewis",
    "Metal atoms: {metal}": "Átomos del metal: {metal}",
    "Nonmetal atoms: {nonmetal}": "Átomos del no metal: {nonmetal}",
    "{symbol}: {n} to give": "{symbol}: cede {n}",
    "{symbol}: needs {n}": "{symbol}: necesita {n}",
    "Gave {n}": "Cedió {n}",
    "Gained {n}": "Ganó {n}",
    "{ion} {i}: it gave all its valence electrons.": "{ion} {i}: cedió todos sus electrones de valencia.",
    "{metal} atom {i}. Valence electrons left to give: {n}.": "{metal}, átomo {i}. Electrones de valencia que le quedan por ceder: {n}.",
    "Giving electrons now.": "Ahora está cediendo electrones.",
    "{ion} {i}: 8 valence electrons, an octet.": "{ion} {i}: 8 electrones de valencia, un octeto.",
    "{nonmetal} atom {i}. Valence electrons: {v}. Still needs: {n}.": "{nonmetal}, átomo {i}. Electrones de valencia: {v}. Todavía necesita: {n}.",
    "Solid dots are the atom's own valence electrons. Red rings are electrons it gained.":
      "Los puntos sólidos son los electrones de valencia propios del átomo. Los anillos rojos son electrones que ganó.",
    "Electron count": "Conteo de electrones",
    "Electrons lost": "Electrones perdidos",
    "Electrons gained": "Electrones ganados",
    "That {ion} has no valence electrons left. Pick a {metal} atom that still has dots.":
      "A ese {ion} ya no le quedan electrones de valencia. Elige un átomo de {metal} que todavía tenga puntos.",
    "{metal} atom {i} is giving electrons. Now tap a {nonmetal} atom.": "{metal}, átomo {i}, está cediendo electrones. Ahora toca un átomo de {nonmetal}.",
    "Every {metal} atom has given all its electrons. Add a {metal} atom.": "Cada átomo de {metal} ya cedió todos sus electrones. Agrega un átomo de {metal}.",
    "That {ion} already has 8 valence electrons. Pick a {nonmetal} atom with an open spot.":
      "Ese {ion} ya tiene 8 electrones de valencia. Elige un átomo de {nonmetal} con un lugar abierto.",
    "One electron moved from {metal} atom {i} to {nonmetal} atom {j}.": "Un electrón pasó del átomo {i} de {metal} al átomo {j} de {nonmetal}.",
    "Balanced: electrons lost = electrons gained = {n}.": "Balanceado: electrones perdidos = electrones ganados = {n}.",
    "Too many {metal} atoms. Remove one.": "Hay demasiados átomos de {metal}. Quita uno.",
    "Too many {nonmetal} atoms. Remove one.": "Hay demasiados átomos de {nonmetal}. Quita uno.",
    "Electrons still to give: {n}. Every {nonmetal} atom is full. Add a {nonmetal} atom.":
      "Electrones que faltan por ceder: {n}. Todos los átomos de {nonmetal} están llenos. Agrega un átomo de {nonmetal}.",
    "Open spots still to fill: {n}. Every {metal} atom has given all its electrons. Add a {metal} atom.":
      "Lugares abiertos que faltan por llenar: {n}. Cada átomo de {metal} ya cedió todos sus electrones. Agrega un átomo de {metal}.",
    "Atoms: {m} of {metal} and {x} of {nonmetal}. Every electron is back on its own atom.":
      "Átomos: {m} de {metal} y {x} de {nonmetal}. Cada electrón regresó a su propio átomo.",
    "Every electron is back on its own atom.": "Cada electrón regresó a su propio átomo.",
    "Metals give their valence electrons to nonmetals. Tap a nonmetal atom to move one electron to it from the metal atom that is giving. Keep going until every metal atom is an ion and every nonmetal atom has 8 valence electrons.":
      "Los metales ceden sus electrones de valencia a los no metales. Toca un átomo del no metal para pasarle un electrón desde el átomo del metal que está cediendo. Sigue hasta que cada átomo del metal sea un ion y cada átomo del no metal tenga 8 electrones de valencia.",
    "{metal} atoms": "Átomos de {metal}",
    "{nonmetal} atoms": "Átomos de {nonmetal}",
    "Put the electrons back": "Regresar los electrones",
    "Balanced. Electrons lost: {n}. Electrons gained: {n}. Every nonmetal ion has an octet, and every metal ion has lost its valence electrons.":
      "Balanceado. Electrones perdidos: {n}. Electrones ganados: {n}. Cada ion del no metal tiene un octeto y cada ion del metal perdió sus electrones de valencia.",
    "Balanced, with more atoms than you need: {m} to {x} is the same ratio as {rm} to {rx}. A formula uses the smallest whole-number ratio.":
      "Balanceado, pero con más átomos de los que necesitas: {m} a {x} es la misma relación que {rm} a {rx}. Una fórmula usa la relación más pequeña de números enteros.",
    "What is the formula of the compound of {metal} and {nonmetal}?": "¿Cuál es la fórmula del compuesto de {metal} y {nonmetal}?",
    "Done. Electrons lost = electrons gained, so the charges add to zero.": "Terminado. Electrones perdidos = electrones ganados, así que las cargas suman cero.",
    "All four compounds are built. Now try the same idea with cutouts.": "Ya armaste los cuatro compuestos. Ahora prueba la misma idea con recortes.",

    // Formula feedback
    "{metal} forms {cation} and {nonmetal} forms {anion}.": "El {metal} forma {cation} y el {nonmetal} forma {anion}.",
    "The charges add to zero: {check}.": "Las cargas suman cero: {check}.",
    "The subscripts are the wrong way around. Check the charges: {check}.": "Los subíndices están al revés. Revisa las cargas: {check}.",
    "One of each leaves the charges unbalanced: {check}.": "Uno de cada uno deja las cargas sin balancear: {check}.",
    "The charges add to zero, but a formula uses the smallest whole-number ratio. Divide both subscripts by {g}.":
      "Las cargas suman cero, pero una fórmula usa la relación más pequeña de números enteros. Divide los dos subíndices entre {g}.",
    "Check the charges: {check}. They must add to zero.": "Revisa las cargas: {check}. Deben sumar cero.",

    // Part 2: cutouts
    "Ion cutouts": "Recortes de iones",
    "{cation} cutouts: {m}, each with tabs: {a}.": "Recortes de {cation}: {m}, cada uno con pestañas: {a}.",
    "{anion} cutouts: {x}, each with notches: {b}.": "Recortes de {anion}: {x}, cada uno con muescas: {b}.",
    "Tabs: {n}. Notches: {n}. The edges fit.": "Pestañas: {n}. Muescas: {n}. Los bordes encajan.",
    "Tabs: {tabs}. Notches: {notches}. Tabs sticking out: {left}.": "Pestañas: {tabs}. Muescas: {notches}. Pestañas que sobresalen: {left}.",
    "Tabs: {tabs}. Notches: {notches}. Empty notches: {left}.": "Pestañas: {tabs}. Muescas: {notches}. Muescas vacías: {left}.",
    "Each tab is one positive charge and each notch is one negative charge. The edges fit when every tab sits in a notch.":
      "Cada pestaña es una carga positiva y cada muesca es una carga negativa. Los bordes encajan cuando cada pestaña queda en una muesca.",
    "Total charge": "Carga total",
    "Paper cutouts model the ions. Add cutouts until every tab sits in a notch, using as few pieces as you can. Then check the fit.":
      "Los recortes de papel representan los iones. Agrega recortes hasta que cada pestaña quede en una muesca, con la menor cantidad de piezas que puedas. Luego comprueba si encajan.",
    "{cation} cutouts": "Recortes de {cation}",
    "{anion} cutouts": "Recortes de {anion}",
    "Check the fit": "Comprobar si encajan",
    "Tabs stick out, so the total charge is positive: {check}. Add an anion cutout or remove a cation cutout.":
      "Sobresalen pestañas, así que la carga total es positiva: {check}. Agrega un recorte de anión o quita un recorte de catión.",
    "Notches are empty, so the total charge is negative: {check}. Add a cation cutout or remove an anion cutout.":
      "Hay muescas vacías, así que la carga total es negativa: {check}. Agrega un recorte de catión o quita un recorte de anión.",
    "The edges fit, but you can use fewer pieces. Divide both numbers by {g}: a formula uses the smallest whole-number ratio.":
      "Los bordes encajan, pero puedes usar menos piezas. Divide los dos números entre {g}: una fórmula usa la relación más pequeña de números enteros.",
    "The edges fit with the fewest pieces: {check}. The formula is {formula}.": "Los bordes encajan con la menor cantidad de piezas: {check}. La fórmula es {formula}.",
    "Each cutout's charge is its number of tabs or notches. The subscripts count the pieces.":
      "La carga de cada recorte es su número de pestañas o de muescas. Los subíndices cuentan las piezas.",
    "All four fit. Now predict formulas without building them first.": "Los cuatro encajan. Ahora predice fórmulas sin armarlas primero.",

    // Part 3: predict
    "Compound {i} of {n}": "Compuesto {i} de {n}",
    "The cutouts for {formula}: {check}.": "Los recortes de {formula}: {check}.",
    "Use the group number to predict each ion's charge. The cutouts appear when your formula is right.":
      "Usa el número de grupo para predecir la carga de cada ion. Los recortes aparecen cuando tu fórmula es correcta.",
    "Your round": "Tu ronda",
    "Formula": "Fórmula",
    "First try": "Primer intento",
    "Not done yet": "Todavía no",
    "Right": "Correcta",
    "Not yet": "Todavía no",
    "Predict each formula from the groups. Every right answer shows its cutouts.":
      "Predice cada fórmula a partir de los grupos. Cada respuesta correcta muestra sus recortes.",
    "Which formula do {metal} and {nonmetal} form?": "¿Qué fórmula forman el {metal} y el {nonmetal}?",
    "{formula}: {check}.": "{formula}: {check}.",
    "Next compound": "Siguiente compuesto",
    "Round done: {score} of {n} right on the first try.": "Ronda terminada: {score} de {n} correctas al primer intento.",

    // Part 4: claim, evidence and reasoning
    "Why is aluminum oxide Al₂O₃?": "¿Por qué el óxido de aluminio es Al₂O₃?",
    "Aluminum and oxygen form {formula}.": "El aluminio y el oxígeno forman {formula}.",
    "Each aluminum atom loses {lose} electrons and each oxygen atom gains {gain}. Two aluminum atoms lose {lost} electrons, and three oxygen atoms gain {gained}.":
      "Cada átomo de aluminio pierde {lose} electrones y cada átomo de oxígeno gana {gain}. Dos átomos de aluminio pierden {lost} electrones y tres átomos de oxígeno ganan {gained}.",
    "Electrons are {moved} from the metal to the nonmetal, so electrons lost must {match} electrons gained. That makes the total charge {sum}: 2(+3) + 3(−2) = 0. The ions stay together because {why}.":
      "Los electrones se {moved} del metal al no metal, así que los electrones perdidos deben {match} los electrones ganados. Eso hace que la carga total sea {sum}: 2(+3) + 3(−2) = 0. Los iones se mantienen unidos porque {why}.",
    "transferred": "transfieren",
    "shared": "comparten",
    "equal": "ser iguales a",
    "be more than": "ser más que",
    "zero": "cero",
    "positive": "positiva",
    "negative": "negativa",
    "opposite charges attract": "las cargas opuestas se atraen",
    "the atoms share electrons": "los átomos comparten electrones",
    "like charges attract": "las cargas iguales se atraen",
    "Word bank: formula": "Banco de palabras: fórmula",
    "Word bank: electrons each aluminum atom loses": "Banco de palabras: electrones que pierde cada átomo de aluminio",
    "Word bank: electrons each oxygen atom gains": "Banco de palabras: electrones que gana cada átomo de oxígeno",
    "Word bank: electrons lost in all": "Banco de palabras: electrones perdidos en total",
    "Word bank: electrons gained in all": "Banco de palabras: electrones ganados en total",
    "Word bank: how electrons move": "Banco de palabras: cómo se mueven los electrones",
    "Word bank: lost and gained": "Banco de palabras: perdidos y ganados",
    "Word bank: total charge": "Banco de palabras: carga total",
    "Word bank: what holds the ions together": "Banco de palabras: qué mantiene unidos a los iones",
    "Two Al³⁺ and three O²⁻ give 2(+3) + 3(−2) = 0. Write the metal first and use the smallest ratio.":
      "Dos Al³⁺ y tres O²⁻ dan 2(+3) + 3(−2) = 0. Escribe primero el metal y usa la relación más pequeña.",
    "Aluminum is in group 13, so each atom gives 3 electrons.": "El aluminio está en el grupo 13, así que cada átomo cede 3 electrones.",
    "Oxygen has 6 valence electrons, so each atom needs 2 more.": "El oxígeno tiene 6 electrones de valencia, así que cada átomo necesita 2 más.",
    "Two atoms that each lose 3 electrons lose 2 × 3 electrons.": "Dos átomos que pierden 3 electrones cada uno pierden 2 × 3 electrones.",
    "Three atoms that each gain 2 electrons gain 3 × 2 electrons.": "Tres átomos que ganan 2 electrones cada uno ganan 3 × 2 electrones.",
    "In an ionic bond, electrons move from the metal to the nonmetal. They are not shared.":
      "En un enlace iónico, los electrones pasan del metal al no metal. No se comparten.",
    "Every electron a metal atom loses is gained by a nonmetal atom.": "Cada electrón que pierde un átomo del metal lo gana un átomo del no metal.",
    "Electrons lost = electrons gained, so the charges cancel.": "Electrones perdidos = electrones ganados, así que las cargas se cancelan.",
    "The ionic bond is the attraction between positive and negative ions.": "El enlace iónico es la atracción entre iones positivos y negativos.",
    "Fill every blank.": "Llena todos los espacios.",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración tiene respaldo.",
    "Some sentences need work. Read the notes, change a word and check again.": "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Build an explanation for aluminum oxide. Tap a word in each word bank to fill the blanks, then check.":
      "Arma una explicación para el óxido de aluminio. Toca una palabra en cada banco de palabras para llenar los espacios y luego comprueba.",
    "Lewis structures and cutouts show the same rule: electrons lost = electrons gained, so the charges add to zero, and the formula is the smallest whole-number ratio of the ions.":
      "Las estructuras de Lewis y los recortes muestran la misma regla: electrones perdidos = electrones ganados, así que las cargas suman cero, y la fórmula es la relación más pequeña de números enteros de los iones.",
    "Write your own explanation on your worksheet. You can paste your data below.": "Escribe tu propia explicación en tu hoja de trabajo. Puedes pegar tus datos de abajo.",
    "Your results": "Tus resultados",
    "Your formulas": "Tus fórmulas",
    "Part": "Parte",
    "Charge check": "Revisión de cargas",
    "Aluminum (group 13) forms Al³⁺. Oxygen (group 16) forms O²⁻.": "El aluminio (grupo 13) forma Al³⁺. El oxígeno (grupo 16) forma O²⁻.",

    // Copy my data
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Part 1": "Parte 1",
    "Part 2": "Parte 2",
    "Part 3": "Parte 3",
    "Part 4": "Parte 4",
    "{formula}; electrons moved: {n}": "{formula}; electrones que pasaron: {n}",
    "right on the first try": "correcta al primer intento",
    "not right on the first try": "no fue correcta al primer intento",
    "Part 3 first-try score": "Parte 3, correctas al primer intento",
    "{score} of {n}": "{score} de {n}",
    "Open this run": "Abrir este ensayo",

    // Shared Copy my data panel and builder marks (shared/zsa-labkit.js), word for word as in the other labs
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",

    // Lab check: the shared labels, word for word as in the other lab checks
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
    "Magnesium and chlorine": "Magnesio y cloro",
    "Move the electrons from magnesium to chlorine. How many chlorine atoms does one magnesium atom need?":
      "Pasa los electrones del magnesio al cloro. ¿Cuántos átomos de cloro necesita un átomo de magnesio?",
    "2, because magnesium gives 2 electrons and each chlorine atom takes 1": "2, porque el magnesio cede 2 electrones y cada átomo de cloro toma 1",
    "1, because one atom of each element always bonds": "1, porque siempre se une un átomo de cada elemento",
    "7, because chlorine has 7 valence electrons": "7, porque el cloro tiene 7 electrones de valencia",
    "2, because chlorine is always diatomic, Cl₂": "2, porque el cloro siempre es diatómico, Cl₂",
    "Then magnesium would still have 1 electron to give. Electrons lost must equal electrons gained.":
      "Así al magnesio todavía le quedaría 1 electrón por ceder. Los electrones perdidos deben ser iguales a los electrones ganados.",
    "Chlorine has 7 valence electrons, so each chlorine atom needs only 1 more.": "El cloro tiene 7 electrones de valencia, así que cada átomo de cloro necesita solo 1 más.",
    "Chlorine gas is Cl₂, but in the compound each chloride ion is separate. Count the electrons: magnesium gives 2 and each chlorine atom takes 1.":
      "El cloro gaseoso es Cl₂, pero en el compuesto cada ion cloruro está separado. Cuenta los electrones: el magnesio cede 2 y cada átomo de cloro toma 1.",
    "Magnesium loses 2 electrons and each chlorine atom gains 1, so 2 chlorine atoms balance it: {mgcl}.":
      "El magnesio pierde 2 electrones y cada átomo de cloro gana 1, así que 2 átomos de cloro lo balancean: {mgcl}.",
    // Lab check, question 2
    "Magnesium and nitrogen": "Magnesio y nitrógeno",
    "Balance the electrons for magnesium and nitrogen. How many electrons move in all?":
      "Balancea los electrones del magnesio y el nitrógeno. ¿Cuántos electrones pasan en total?",
    "6: three magnesium atoms lose 6 and two nitrogen atoms gain 6": "6: tres átomos de magnesio pierden 6 y dos átomos de nitrógeno ganan 6",
    "5: magnesium has 2 to give and nitrogen needs 3": "5: el magnesio tiene 2 por ceder y el nitrógeno necesita 3",
    "3: one nitrogen atom gains 3": "3: un átomo de nitrógeno gana 3",
    "2: one magnesium atom loses 2": "2: un átomo de magnesio pierde 2",
    "Adding 2 and 3 does not balance anything. Find the smallest number that both 2 and 3 go into.":
      "Sumar 2 y 3 no balancea nada. Encuentra el número más pequeño que se pueda dividir entre 2 y entre 3.",
    "One nitrogen atom takes 3, but magnesium gives electrons 2 at a time. Find a number both reach.":
      "Un átomo de nitrógeno toma 3, pero el magnesio cede electrones de 2 en 2. Encuentra un número al que lleguen los dos.",
    "One magnesium atom gives 2, but nitrogen takes electrons 3 at a time. Find a number both reach.":
      "Un átomo de magnesio cede 2, pero el nitrógeno toma electrones de 3 en 3. Encuentra un número al que lleguen los dos.",
    "Magnesium gives electrons 2 at a time and nitrogen takes them 3 at a time. The smallest number both reach is 6, so 3 magnesium atoms and 2 nitrogen atoms: {mgn}.":
      "El magnesio cede electrones de 2 en 2 y el nitrógeno los toma de 3 en 3. El número más pequeño al que llegan los dos es 6, así que 3 átomos de magnesio y 2 átomos de nitrógeno: {mgn}.",
    // Lab check, question 3
    "Calcium oxide cutouts": "Recortes del óxido de calcio",
    "Fit the calcium ion and oxide ion cutouts. Two of each fit too. What is the formula?":
      "Junta los recortes del ion de calcio y del ion óxido. Dos de cada uno también encajan. ¿Cuál es la fórmula?",
    "Two of each fit, but a formula uses the smallest whole-number ratio. One of each fits too.":
      "Dos de cada uno encajan, pero una fórmula usa la relación más pequeña de números enteros. Uno de cada uno también encaja.",
    "Two oxide ions would have 4 notches for 2 tabs: (+2) + 2(−2) = −2.": "Dos iones óxido tendrían 4 muescas para 2 pestañas: (+2) + 2(−2) = −2.",
    "Two calcium ions would have 4 tabs for 2 notches: 2(+2) + (−2) = +2.": "Dos iones de calcio tendrían 4 pestañas para 2 muescas: 2(+2) + (−2) = +2.",
    "One Ca²⁺ has 2 tabs and one O²⁻ has 2 notches, so one of each fits: (+2) + (−2) = 0. The formula is {cao}.":
      "Un Ca²⁺ tiene 2 pestañas y un O²⁻ tiene 2 muescas, así que uno de cada uno encaja: (+2) + (−2) = 0. La fórmula es {cao}.",
    // Formulas used as Lab check choices stay as written.
    "Ca₂O₂": "Ca₂O₂",
    "CaO₂": "CaO₂",
    "Ca₂O": "Ca₂O",
    // Lab check, question 4
    "Aluminum oxide cutouts": "Recortes del óxido de aluminio",
    "Fit the aluminum ion and oxide ion cutouts. How many of each do you need?":
      "Junta los recortes del ion de aluminio y del ion óxido. ¿Cuántos necesitas de cada uno?",
    "2 aluminum ions and 3 oxide ions": "2 iones de aluminio y 3 iones óxido",
    "3 aluminum ions and 2 oxide ions": "3 iones de aluminio y 2 iones óxido",
    "1 aluminum ion and 1 oxide ion": "1 ion de aluminio y 1 ion óxido",
    "6 aluminum ions and 6 oxide ions": "6 iones de aluminio y 6 iones óxido",
    "Three Al³⁺ have 9 tabs and two O²⁻ have 4 notches: 3(+3) + 2(−2) = +5.": "Tres Al³⁺ tienen 9 pestañas y dos O²⁻ tienen 4 muescas: 3(+3) + 2(−2) = +5.",
    "One Al³⁺ has 3 tabs and one O²⁻ has 2 notches: (+3) + (−2) = +1.": "Un Al³⁺ tiene 3 pestañas y un O²⁻ tiene 2 muescas: (+3) + (−2) = +1.",
    "Six of each give 18 tabs and 12 notches: 6(+3) + 6(−2) = +6.": "Seis de cada uno dan 18 pestañas y 12 muescas: 6(+3) + 6(−2) = +6.",
    "Two Al³⁺ have 6 tabs and three O²⁻ have 6 notches: 2(+3) + 3(−2) = 0. The formula is {alo}.":
      "Dos Al³⁺ tienen 6 pestañas y tres O²⁻ tienen 6 muescas: 2(+3) + 3(−2) = 0. La fórmula es {alo}.",
    // Lab check, question 5
    "Why the charges add to zero": "Por qué las cargas suman cero",
    "Why is the total charge of an ionic compound zero?": "¿Por qué la carga total de un compuesto iónico es cero?",
    "Every electron a metal atom loses is gained by a nonmetal atom, so the positive and negative charges cancel.":
      "Cada electrón que pierde un átomo del metal lo gana un átomo del no metal, así que las cargas positivas y negativas se cancelan.",
    "The metal and the nonmetal share their electrons equally.": "El metal y el no metal comparten sus electrones por igual.",
    "The ions in it have no charge.": "Los iones que tiene no tienen carga.",
    "The nonmetal gives electrons to the metal until both are neutral.": "El no metal le cede electrones al metal hasta que los dos son neutros.",
    "Sharing electrons is covalent bonding. In an ionic compound, electrons are transferred.":
      "Compartir electrones es un enlace covalente. En un compuesto iónico, los electrones se transfieren.",
    "Each ion has a charge, like Na⁺ or Cl⁻. The charges cancel only when they are added up.":
      "Cada ion tiene carga, como Na⁺ o Cl⁻. Las cargas se cancelan solo cuando se suman.",
    "Metals give electrons and nonmetals gain them. The ions keep their charges.": "Los metales ceden electrones y los no metales los ganan. Los iones conservan sus cargas.",
    "Electrons lost = electrons gained. The positive charges of the cations cancel the negative charges of the anions, so the total is zero.":
      "Electrones perdidos = electrones ganados. Las cargas positivas de los cationes cancelan las cargas negativas de los aniones, así que el total es cero."
  };
  const copy = Object.freeze({title: "Ion Ratio Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is a formula that labcheck.js fills in from the model (model.js), so no
  // formula answer is written twice. Each wrong choice is a common mistake. setup is the part and the pair the
  // question needs. The question ids and titles are also the completion code's stat keys and labels (IRLC).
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
      {id: "mgcl", title: "Magnesium and chlorine", setup: {part: 1, pair: "mg-cl"},
        question: "Move the electrons from magnesium to chlorine. How many chlorine atoms does one magnesium atom need?",
        choices: [["right", "2, because magnesium gives 2 electrons and each chlorine atom takes 1", null],
          ["one", "1, because one atom of each element always bonds", "one"],
          ["seven", "7, because chlorine has 7 valence electrons", "seven"],
          ["diatomic", "2, because chlorine is always diatomic, Cl₂", "diatomic"]],
        feedback: {
          one: "Then magnesium would still have 1 electron to give. Electrons lost must equal electrons gained.",
          seven: "Chlorine has 7 valence electrons, so each chlorine atom needs only 1 more.",
          diatomic: "Chlorine gas is Cl₂, but in the compound each chloride ion is separate. Count the electrons: magnesium gives 2 and each chlorine atom takes 1."
        },
        explanation: "Magnesium loses 2 electrons and each chlorine atom gains 1, so 2 chlorine atoms balance it: {mgcl}."},
      {id: "mgn", title: "Magnesium and nitrogen", setup: {part: 1, pair: "mg-n"},
        question: "Balance the electrons for magnesium and nitrogen. How many electrons move in all?",
        choices: [["right", "6: three magnesium atoms lose 6 and two nitrogen atoms gain 6", null],
          ["add", "5: magnesium has 2 to give and nitrogen needs 3", "add"],
          ["one", "3: one nitrogen atom gains 3", "one"],
          ["two", "2: one magnesium atom loses 2", "two"]],
        feedback: {
          add: "Adding 2 and 3 does not balance anything. Find the smallest number that both 2 and 3 go into.",
          one: "One nitrogen atom takes 3, but magnesium gives electrons 2 at a time. Find a number both reach.",
          two: "One magnesium atom gives 2, but nitrogen takes electrons 3 at a time. Find a number both reach."
        },
        explanation: "Magnesium gives electrons 2 at a time and nitrogen takes them 3 at a time. The smallest number both reach is 6, so 3 magnesium atoms and 2 nitrogen atoms: {mgn}."},
      {id: "cao", title: "Calcium oxide cutouts", setup: {part: 2, pair: "ca-o"},
        question: "Fit the calcium ion and oxide ion cutouts. Two of each fit too. What is the formula?",
        choices: [["right", "{cao}", null], ["unreduced", "Ca₂O₂", "unreduced"], ["copy", "CaO₂", "copy"], ["swap", "Ca₂O", "swap"]],
        feedback: {
          unreduced: "Two of each fit, but a formula uses the smallest whole-number ratio. One of each fits too.",
          copy: "Two oxide ions would have 4 notches for 2 tabs: (+2) + 2(−2) = −2.",
          swap: "Two calcium ions would have 4 tabs for 2 notches: 2(+2) + (−2) = +2."
        },
        explanation: "One Ca²⁺ has 2 tabs and one O²⁻ has 2 notches, so one of each fits: (+2) + (−2) = 0. The formula is {cao}."},
      {id: "alo", title: "Aluminum oxide cutouts", setup: {part: 2, pair: "al-o"},
        question: "Fit the aluminum ion and oxide ion cutouts. How many of each do you need?",
        choices: [["right", "2 aluminum ions and 3 oxide ions", null], ["swap", "3 aluminum ions and 2 oxide ions", "swap"],
          ["one", "1 aluminum ion and 1 oxide ion", "one"], ["six", "6 aluminum ions and 6 oxide ions", "six"]],
        feedback: {
          swap: "Three Al³⁺ have 9 tabs and two O²⁻ have 4 notches: 3(+3) + 2(−2) = +5.",
          one: "One Al³⁺ has 3 tabs and one O²⁻ has 2 notches: (+3) + (−2) = +1.",
          six: "Six of each give 18 tabs and 12 notches: 6(+3) + 6(−2) = +6."
        },
        explanation: "Two Al³⁺ have 6 tabs and three O²⁻ have 6 notches: 2(+3) + 3(−2) = 0. The formula is {alo}."},
      {id: "zero", title: "Why the charges add to zero", setup: {part: 4},
        question: "Why is the total charge of an ionic compound zero?",
        choices: [["right", "Every electron a metal atom loses is gained by a nonmetal atom, so the positive and negative charges cancel.", null],
          ["share", "The metal and the nonmetal share their electrons equally.", "share"],
          ["neutral", "The ions in it have no charge.", "neutral"],
          ["reverse", "The nonmetal gives electrons to the metal until both are neutral.", "reverse"]],
        feedback: {
          share: "Sharing electrons is covalent bonding. In an ionic compound, electrons are transferred.",
          neutral: "Each ion has a charge, like Na⁺ or Cl⁻. The charges cancel only when they are added up.",
          reverse: "Metals give electrons and nonmetals gain them. The ions keep their charges."
        },
        explanation: "Electrons lost = electrons gained. The positive charges of the cations cancel the negative charges of the anions, so the total is zero."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="ion-ratio-lab"]');
  if (root) root.addEventListener("zsa-ir:request-data", event => event.detail.receive(api));
}());
