(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary: crisol, balanza, mechero Bunsen, desecador, masa constante,
  // relación molar, fórmula empírica, compuesto binario, subíndice. New terms (tapa del crisol, triángulo de porcelana,
  // pinzas para crisol, cinta de magnesio, granalla de estaño, lijar, humo blanco, oxígeno por diferencia, calentar
  // hasta masa constante) are in SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units stay as
  // written (g, g/mol, mol). "ion" has no accent.
  const es = {
    // Page, header and dialogs
    "Crucible Oxide Lab": "Laboratorio de óxidos en el crisol",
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
    "Heat a weighed piece of metal in a crucible until it has combined with oxygen from the air. The oxygen is the mass the metal gains. Use the masses to find the formula of the oxide.":
      "Calienta un trozo de metal pesado en un crisol hasta que se combine con el oxígeno del aire. El oxígeno es la masa que gana el metal. Usa las masas para encontrar la fórmula del óxido.",
    "Choose a mode. Mode 1 burns magnesium ribbon once to find the formula of an ionic compound. Mode 2 heats magnesium or tin to constant mass to find an empirical formula.":
      "Elige un modo. El modo 1 quema cinta de magnesio una vez para encontrar la fórmula de un compuesto iónico. El modo 2 calienta magnesio o estaño hasta masa constante para encontrar una fórmula empírica.",
    "Press the action button to work through the procedure. The balance reads to 0.001 g, and each reading goes into the Balance readings table.":
      "Presiona el botón de acción para avanzar en el procedimiento. La balanza mide hasta 0.001 g, y cada lectura se anota en la tabla Lecturas de la balanza.",
    "In Mode 2, heat, cool and weigh again until two readings in a row agree within 0.002 g. That is constant mass.":
      "En el modo 2, calienta, enfría y pesa otra vez hasta que dos lecturas seguidas coincidan dentro de 0.002 g. Eso es masa constante.",
    "Find the mass of the metal and the mass of oxygen by difference, change each to moles, and divide by the smaller. Then check your mole ratio and formula.":
      "Encuentra la masa del metal y la masa de oxígeno por diferencia, convierte cada una a moles y divide entre el menor. Luego comprueba tu relación molar y tu fórmula.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "Optional in Mode 2 with magnesium: Lift the lid too long. White smoke escapes, and you explain what it does to your results.":
      "Opcional en el modo 2 con magnesio: Levantar la tapa demasiado tiempo. Se escapa humo blanco, y tú explicas qué le hace a tus resultados.",
    "Nothing is graded, saved or sent. The run number lets your teacher open the same masses.":
      "Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir las mismas masas.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    "Lab progress": "Progreso del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "The model assumes the metal combines only with oxygen. In a real crucible, some magnesium also reacts with nitrogen in the air to make magnesium nitride. Many lab procedures add a few drops of water and heat again to turn it into magnesium oxide. Here, all of the metal ends up as the oxide.":
      "El modelo supone que el metal solo se combina con oxígeno. En un crisol real, algo de magnesio también reacciona con el nitrógeno del aire y forma nitruro de magnesio. Muchos procedimientos de laboratorio agregan unas gotas de agua y vuelven a calentar para convertirlo en óxido de magnesio. Aquí, todo el metal termina como óxido.",
    "In Mode 2, each heating turns more of the metal into oxide, so the mass rises until the reaction is complete. After that, a reading may still differ by 0.001 g, like a real balance. Two readings in a row that agree within 0.002 g mean constant mass.":
      "En el modo 2, cada calentamiento convierte más metal en óxido, así que la masa sube hasta que la reacción termina. Después de eso, una lectura todavía puede variar 0.001 g, como en una balanza real. Dos lecturas seguidas que coinciden dentro de 0.002 g significan masa constante.",
    "Tin melts in the crucible and turns slowly into white tin(IV) oxide, SnO₂. It does not burn with a flame, so it makes no smoke. Lifting the lid too long only changes magnesium runs: white smoke of magnesium oxide escapes and carries product away.":
      "El estaño se funde en el crisol y se convierte poco a poco en óxido de estaño(IV) blanco, SnO₂. No arde con llama, así que no hace humo. Levantar la tapa demasiado tiempo solo cambia los ensayos con magnesio: se escapa humo blanco de óxido de magnesio que se lleva parte del producto.",
    "Heating and cooling take a few seconds here instead of many minutes. Each run comes from a run number (a seed), so the same run number always gives the same masses.":
      "Aquí calentar y enfriar toma unos segundos en lugar de muchos minutos. Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da las mismas masas.",

    // Metals, modes and readings
    "tin": "estaño",
    "magnesium": "magnesio",
    "Tin": "Estaño",
    "Magnesium": "Magnesio",
    "Tin granules": "Granalla de estaño",
    "Magnesium ribbon": "Cinta de magnesio",
    "Mode 1: Formula of an ionic compound": "Modo 1: Fórmula de un compuesto iónico",
    "Mode 2: Empirical formula and constant mass": "Modo 2: Fórmula empírica y masa constante",
    "Crucible and lid": "Crisol y tapa",
    "Crucible, lid and tin": "Crisol, tapa y estaño",
    "Crucible, lid and magnesium": "Crisol, tapa y magnesio",
    "Crucible, lid and product": "Crisol, tapa y producto",
    "After heating {n}": "Después del calentamiento {n}",

    // The procedure
    "Go on to Find the formula.": "Sigue con Encontrar la fórmula.",
    "Cooling in the desiccator.": "Enfriando en el desecador.",
    "Adding the tin granules.": "Agregando la granalla de estaño.",
    "Sanding and coiling the magnesium ribbon.": "Lijando y enrollando la cinta de magnesio.",
    "The lid is off. The magnesium burns with a bright white light, and white smoke rises out of the crucible. Never look straight at burning magnesium.":
      "La tapa está quitada. El magnesio arde con una luz blanca muy brillante, y sale humo blanco del crisol. Nunca mires directamente el magnesio cuando arde.",
    "The magnesium burns with a bright white light. Never look straight at burning magnesium.":
      "El magnesio arde con una luz blanca muy brillante. Nunca mires directamente el magnesio cuando arde.",
    "Heating.": "Calentando.",
    "The balance reads {mass} g. The reading is in the Balance readings table.": "La balanza marca {mass} g. La lectura está en la tabla Lecturas de la balanza.",
    "The empty crucible and lid are hot and dry. Cool them before you weigh them.": "El crisol vacío y su tapa están calientes y secos. Enfríalos antes de pesarlos.",
    "The crucible is cool. It is ready to weigh.": "El crisol ya está frío. Está listo para pesarse.",
    "The tin granules are in the crucible.": "La granalla de estaño está en el crisol.",
    "The coiled magnesium ribbon is in the crucible.": "La cinta de magnesio enrollada está en el crisol.",
    "The magnesium is hot. Now heat it strongly.": "El magnesio está caliente. Ahora caliéntalo fuerte.",
    "The glowing has stopped. The magnesium has turned into white magnesium oxide.": "Ya no brilla. El magnesio se convirtió en óxido de magnesio blanco.",
    "Heating 1 is done. White smoke escaped while the lid was off. Cool the crucible, then weigh it.":
      "Terminó el calentamiento 1. Se escapó humo blanco mientras la tapa estaba quitada. Enfría el crisol y luego pésalo.",
    "Heating {n} is done. Cool the crucible, then weigh it.": "Terminó el calentamiento {n}. Enfría el crisol y luego pésalo.",
    "Heat the empty crucible and lid": "Calienta el crisol vacío y su tapa",
    "Cool it in the desiccator": "Enfríalo en el desecador",
    "Put the tin granules in the crucible": "Pon la granalla de estaño en el crisol",
    "Sand the magnesium ribbon, coil it and put it in the crucible": "Lija la cinta de magnesio, enróllala y ponla en el crisol",
    "Heat gently with the lid on": "Calienta suavemente con la tapa puesta",
    "Heat strongly until the glowing stops": "Calienta fuerte hasta que deje de brillar",
    "Weigh the crucible and lid": "Pesa el crisol y su tapa",
    "Weigh the crucible, lid and tin": "Pesa el crisol, la tapa y el estaño",
    "Weigh the crucible, lid and magnesium": "Pesa el crisol, la tapa y el magnesio",
    "Weigh the crucible, lid and product": "Pesa el crisol, la tapa y el producto",
    "Weigh it after heating {n}": "Pésalo después del calentamiento {n}",
    "Heat strongly with the lid off for a long time": "Calienta fuerte con la tapa quitada mucho tiempo",
    "Heat strongly, lifting the lid a little now and then": "Calienta fuerte y levanta un poco la tapa de vez en cuando",
    "Heat strongly again for 5 minutes": "Calienta fuerte otra vez durante 5 minutos",
    "Heating first drives off moisture and anything that would burn, so the mass of the empty crucible is right.":
      "Calentar primero elimina la humedad y todo lo que pudiera quemarse, así que la masa del crisol vacío es correcta.",
    "Weigh the crucible only when it is cool. In the desiccator, it cools without picking up water from the air.":
      "Pesa el crisol solo cuando esté frío. En el desecador se enfría sin absorber agua del aire.",
    "Small granules have a lot of surface, so the tin reacts faster.": "Los granos pequeños tienen mucha superficie, así que el estaño reacciona más rápido.",
    "Sanding removes the dull coating of oxide, so you start with clean magnesium.": "Lijar quita la capa opaca de óxido, así que empiezas con magnesio limpio.",
    "Gentle heat first keeps the ribbon from flaring up all at once.": "Calentar suavemente primero evita que la cinta se encienda de golpe.",
    "Use the same crucible and lid for the whole lab, and move them with crucible tongs.": "Usa el mismo crisol y la misma tapa en todo el laboratorio, y muévelos con las pinzas para crisol.",
    "Error run: you leave the lid off for a long time. Watch what rises out of the crucible.":
      "Ensayo con error: dejas la tapa quitada mucho tiempo. Observa qué sale del crisol.",
    "The oxygen comes from the air. Lifting the lid a little lets air in, and keeping it mostly on keeps the white smoke of magnesium oxide in the crucible.":
      "El oxígeno viene del aire. Levantar un poco la tapa deja entrar aire, y dejarla puesta casi todo el tiempo mantiene el humo blanco de óxido de magnesio dentro del crisol.",
    "Tin melts and slowly turns into white tin(IV) oxide. It does not burn with a flame, so it takes several heatings.":
      "El estaño se funde y poco a poco se convierte en óxido de estaño(IV) blanco. No arde con llama, así que necesita varios calentamientos.",
    "Each heating lets more of the metal react, until all of it has turned into oxide.":
      "Cada calentamiento deja que reaccione más metal, hasta que todo se convierte en óxido.",
    "You have only one reading after heating. Heat, cool and weigh again, then compare two readings in a row.":
      "Solo tienes una lectura después de calentar. Calienta, enfría y pesa otra vez, y luego compara dos lecturas seguidas.",
    "Constant mass. The readings after heating {a} and {b} differ by only {diff} g, so all the {metal} has reacted. Use the last reading, {mass} g.":
      "Masa constante. Las lecturas después de los calentamientos {a} y {b} difieren solo {diff} g, así que todo el {metal} reaccionó. Usa la última lectura, {mass} g.",
    "The readings after heating {a} and {b} differ by {diff} g. Two readings in a row must agree within 0.002 g. Heat, cool and weigh again.":
      "Las lecturas después de los calentamientos {a} y {b} difieren {diff} g. Dos lecturas seguidas deben coincidir dentro de 0.002 g. Calienta, enfría y pesa otra vez.",

    // Run bar
    "Run number {n}": "Número de ensayo {n}",
    "Magnesium ribbon, burned once.": "Cinta de magnesio, quemada una vez.",
    "Tin granules, heated to constant mass.": "Granalla de estaño, calentada hasta masa constante.",
    "Magnesium ribbon, heated to constant mass.": "Cinta de magnesio, calentada hasta masa constante.",
    "Mode": "Modo",
    "Metal": "Metal",
    "Lift the lid too long (error to explain)": "Levantar la tapa demasiado tiempo (error para explicar)",
    "Tin makes no white smoke, so the lid error is for magnesium only.": "El estaño no hace humo blanco, así que el error de la tapa es solo para el magnesio.",
    "A new run gives new masses and clears your readings and answers in every mode. Start a new run?":
      "Un ensayo nuevo da masas nuevas y borra tus lecturas y respuestas en todos los modos. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "Error run: the lid will be left off too long.": "Ensayo con error: la tapa se dejará quitada demasiado tiempo.",
    "New run. The masses are new, and every mode starts over.": "Ensayo nuevo. Las masas son nuevas, y todos los modos empiezan de nuevo.",

    // Progress track
    "Prepare": "Preparar",
    "Add the metal": "Agregar el metal",
    "Burn and weigh": "Quemar y pesar",
    "Heat to constant mass": "Calentar hasta masa constante",
    "Find the formula": "Encontrar la fórmula",
    "(done)": "(completado)",

    // The bench
    "The crucible is on the clay triangle over the Bunsen burner.": "El crisol está en el triángulo de porcelana sobre el mechero Bunsen.",
    "The crucible is cooling in the desiccator.": "El crisol se está enfriando en el desecador.",
    "The crucible is on the balance.": "El crisol está en la balanza.",
    "The crucible is on the bench next to the sample.": "El crisol está en la mesa junto a la muestra.",
    "It is empty.": "Está vacío.",
    "It holds gray tin granules.": "Tiene granalla de estaño gris.",
    "It holds a coil of shiny magnesium ribbon.": "Tiene un rollo de cinta de magnesio brillante.",
    "Part of the metal has turned into white oxide.": "Parte del metal se convirtió en óxido blanco.",
    "The metal has turned into a white oxide.": "El metal se convirtió en un óxido blanco.",
    "The lid is off.": "La tapa está quitada.",
    "The lid is lifted a little.": "La tapa está un poco levantada.",
    "The lid is on.": "La tapa está puesta.",
    "The burner is lit.": "El mechero está encendido.",
    "The magnesium is burning with a bright white light.": "El magnesio arde con una luz blanca muy brillante.",
    "White smoke is rising out of the crucible.": "Sale humo blanco del crisol.",
    "Balance": "Balanza",
    "Bunsen burner": "Mechero Bunsen",
    "Desiccator": "Desecador",
    "Balance display": "Pantalla de la balanza",
    "The balance is empty.": "La balanza está vacía.",
    "Balance readings": "Lecturas de la balanza",
    "What is on the balance": "Qué hay en la balanza",
    "Mass (g)": "Masa (g)",
    "No readings yet.": "Todavía no hay lecturas.",

    // The task card
    "Part {n} of 4": "Parte {n} de 4",
    "Burn a weighed piece of magnesium ribbon in a crucible. The magnesium combines with oxygen from the air, so the crucible gets heavier. The gain is the oxygen.":
      "Quema un trozo pesado de cinta de magnesio en un crisol. El magnesio se combina con el oxígeno del aire, así que el crisol se vuelve más pesado. Lo que gana es el oxígeno.",
    "Heat a weighed metal in a crucible until it stops gaining mass. Each heating lets more metal combine with oxygen from the air. When two readings in a row agree, the reaction is complete.":
      "Calienta un metal pesado en un crisol hasta que deje de ganar masa. Cada calentamiento deja que más metal se combine con el oxígeno del aire. Cuando dos lecturas seguidas coinciden, la reacción terminó.",
    "Next: {action}": "Siguiente: {action}",
    "Working. Please wait.": "Trabajando. Espera, por favor.",
    "You have one reading after heating. Constant mass needs two readings in a row that agree within 0.002 g.":
      "Tienes una lectura después de calentar. La masa constante necesita dos lecturas seguidas que coincidan dentro de 0.002 g.",
    "Compare your last two readings, after heating {a} and {b}. If they agree within 0.002 g, the mass is constant.":
      "Compara tus dos últimas lecturas, después de los calentamientos {a} y {b}. Si coinciden dentro de 0.002 g, la masa es constante.",
    "Heat, cool and weigh again": "Calentar, enfriar y pesar otra vez",
    "Stop: the mass is constant": "Detenerse: la masa es constante",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",

    // Find the formula
    "Use your balance readings to find the formula of the oxide. Work on your worksheet, then check your answers here.":
      "Usa tus lecturas de la balanza para encontrar la fórmula del óxido. Trabaja en tu hoja de trabajo y luego comprueba tus respuestas aquí.",
    "Mass of {metal} = (crucible, lid and {metal}) − (crucible and lid)": "Masa de {metal} = (crisol, tapa y {metal}) − (crisol y tapa)",
    "Mass of oxygen = (crucible, lid and product) − (crucible, lid and {metal})": "Masa de oxígeno = (crisol, tapa y producto) − (crisol, tapa y {metal})",
    "Mass of oxygen = (your last reading) − (crucible, lid and {metal})": "Masa de oxígeno = (tu última lectura) − (crisol, tapa y {metal})",
    "Moles = mass ÷ molar mass. Molar masses: {symbol} {molar} g/mol, O 16.00 g/mol.": "Moles = masa ÷ masa molar. Masas molares: {symbol} {molar} g/mol, O 16.00 g/mol.",
    "Divide both numbers of moles by the smaller one. That gives the ratio of oxygen to {metal}.":
      "Divide los dos números de moles entre el menor. Eso da la relación de oxígeno a {metal}.",
    "What is the mole ratio of oxygen to {metal} in your data (moles of O ÷ moles of {symbol})?":
      "¿Cuál es la relación molar de oxígeno a {metal} en tus datos (moles de O ÷ moles de {symbol})?",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Right. Oxygen ÷ {metal} in moles is {ratio}.": "Correcto. Oxígeno ÷ {metal} en moles da {ratio}.",
    "That divides the masses in grams. Change each mass to moles first: mass ÷ molar mass.":
      "Eso divide las masas en gramos. Primero convierte cada masa a moles: masa ÷ masa molar.",
    "That uses 32.00 g/mol for oxygen. In the oxide, oxygen is single O atoms, so use 16.00 g/mol.":
      "Eso usa 32.00 g/mol para el oxígeno. En el óxido, el oxígeno está como átomos de O sueltos, así que usa 16.00 g/mol.",
    "That uses the whole product as the oxygen. The oxygen is only the mass gained: the product minus the metal.":
      "Eso toma todo el producto como oxígeno. El oxígeno es solo la masa que se ganó: el producto menos el metal.",
    "Work it through: oxygen {o} g ÷ 16.00 g/mol = {molO} mol. {metal} {m} g ÷ {molar} g/mol = {molM} mol. {molO} ÷ {molM} = {ratio}.":
      "Hazlo paso a paso: oxígeno {o} g ÷ 16.00 g/mol = {molO} mol. {metal} {m} g ÷ {molar} g/mol = {molM} mol. {molO} ÷ {molM} = {ratio}.",
    "What is the formula of magnesium oxide?": "¿Cuál es la fórmula del óxido de magnesio?",
    "What is the empirical formula of the tin oxide?": "¿Cuál es la fórmula empírica del óxido de estaño?",
    "What is the empirical formula of the magnesium oxide?": "¿Cuál es la fórmula empírica del óxido de magnesio?",
    "Right. About 2 oxygen atoms for each tin atom gives {formula}, tin(IV) oxide.": "Correcto. Unos 2 átomos de oxígeno por cada átomo de estaño dan {formula}, óxido de estaño(IV).",
    "Right. About 1 oxygen atom for each magnesium atom gives {formula}: one Mg²⁺ ion for each O²⁻ ion.":
      "Correcto. Más o menos 1 átomo de oxígeno por cada átomo de magnesio da {formula}: un ion Mg²⁺ por cada ion O²⁻.",
    "That formula comes from using 32.00 g/mol for oxygen. Your mole ratio is {ratio}.": "Esa fórmula sale de usar 32.00 g/mol para el oxígeno. Tu relación molar es {ratio}.",
    "That formula comes from the ratio of the masses in grams. Your mole ratio is {ratio}.": "Esa fórmula sale de la relación de las masas en gramos. Tu relación molar es {ratio}.",
    "That is the ratio turned upside down. Your ratio is {ratio} oxygen atoms for each tin atom.": "Esa es la relación al revés. Tu relación es {ratio} átomos de oxígeno por cada átomo de estaño.",
    "Magnesium forms Mg²⁺ ions and oxide ions are O²⁻, so the charges balance one to one. Your mole ratio is {ratio}.":
      "El magnesio forma iones Mg²⁺ y los iones óxido son O²⁻, así que las cargas se equilibran uno a uno. Tu relación molar es {ratio}.",
    "Your ratio came out {ratio}, but magnesium oxide is MgO, a ratio of 1. What made your ratio low?":
      "Tu relación salió {ratio}, pero el óxido de magnesio es MgO, una relación de 1. ¿Qué hizo que tu relación saliera baja?",
    "White smoke of magnesium oxide escaped while the lid was off, so the product weighed too little.":
      "Se escapó humo blanco de óxido de magnesio mientras la tapa estaba quitada, así que el producto pesó de menos.",
    "Some of the magnesium did not react.": "Parte del magnesio no reaccionó.",
    "The product picked up water from the air.": "El producto absorbió agua del aire.",
    "Magnesium oxide has a different formula, so a low ratio is correct.": "El óxido de magnesio tiene otra fórmula, así que una relación baja es correcta.",
    "Right. Smoke carried some magnesium oxide away, so the oxygen by difference came out too small and so did the ratio.":
      "Correcto. El humo se llevó algo de óxido de magnesio, así que el oxígeno por diferencia salió demasiado pequeño y la relación también.",
    "Your last two readings agree, so the reaction was complete. Heating more would not add any mass.":
      "Tus dos últimas lecturas coinciden, así que la reacción terminó. Calentar más no agregaría masa.",
    "Extra water would make the product heavier, so the ratio would come out high, not low.":
      "El agua de más haría el producto más pesado, así que la relación saldría alta, no baja.",
    "Magnesium oxide is MgO: Mg²⁺ and O²⁻. The method lost product; the formula did not change.":
      "El óxido de magnesio es MgO: Mg²⁺ y O²⁻. El método perdió producto; la fórmula no cambió.",
    "Explain it in your own words on your worksheet: what the smoke was, and why losing it made the ratio low.":
      "Explícalo con tus propias palabras en tu hoja de trabajo: qué era el humo y por qué perderlo hizo que la relación saliera baja.",
    "Then run Mode 2 with magnesium again without the error, and compare the two ratios.":
      "Luego haz otra vez el modo 2 con magnesio sin el error y compara las dos relaciones.",
    "Magnesium is a metal in group 2 and forms Mg²⁺ ions. Oxygen forms O²⁻ ions. Your data shows them combining one to one, as the charges predict.":
      "El magnesio es un metal del grupo 2 y forma iones Mg²⁺. El oxígeno forma iones O²⁻. Tus datos muestran que se combinan uno a uno, como predicen las cargas.",
    "An empirical formula is the simplest whole number ratio of atoms. Constant mass told you the reaction was complete, so the ratio is trustworthy.":
      "Una fórmula empírica es la relación más simple en números enteros de los átomos. La masa constante te dijo que la reacción terminó, así que la relación es confiable.",

    // Copy my data (the first six are the shared labkit strings)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)",
    "Activity": "Actividad",
    "Lid": "Tapa",
    "Left off too long (error run)": "Quitada demasiado tiempo (ensayo con error)",
    "Lifted a little now and then": "Levantada un poco de vez en cuando",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Constant mass": "Masa constante",
    "After heating {a} and {b}": "Después de los calentamientos {a} y {b}",
    "Molar masses": "Masas molares",
    "My mole ratio of oxygen to {metal}": "Mi relación molar de oxígeno a {metal}",
    "Why my ratio is low": "Por qué mi relación salió baja",
    "My formula": "Mi fórmula",
    "Open this run": "Abrir este ensayo",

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
    "Oxygen by difference": "Oxígeno por diferencia",
    "Run Mode 1 to the end and weigh the product. How many grams of oxygen combined with the magnesium?":
      "Haz el modo 1 hasta el final y pesa el producto. ¿Cuántos gramos de oxígeno se combinaron con el magnesio?",
    "That is all of the magnesium oxide: the product minus the empty crucible and lid. The oxygen is only what the magnesium gained.":
      "Eso es todo el óxido de magnesio: el producto menos el crisol vacío y su tapa. El oxígeno es solo lo que ganó el magnesio.",
    "That is the magnesium: {withMg} − {empty}. The oxygen is what it gained when it burned.":
      "Eso es el magnesio: {withMg} − {empty}. El oxígeno es lo que ganó al quemarse.",
    "That is the balance reading, with the crucible and lid still in it. Subtract the crucible, lid and magnesium, {withMg}.":
      "Esa es la lectura de la balanza, con el crisol y la tapa incluidos. Réstale el crisol, la tapa y el magnesio, {withMg}.",
    "The oxygen is the mass the magnesium gained: {product} − {withMg} = {oxygen}.": "El oxígeno es la masa que ganó el magnesio: {product} − {withMg} = {oxygen}.",
    // Lab check, question 2
    "The formula of magnesium oxide": "La fórmula del óxido de magnesio",
    "Change the masses of magnesium and oxygen to moles. What is the formula of magnesium oxide?":
      "Convierte las masas de magnesio y de oxígeno a moles. ¿Cuál es la fórmula del óxido de magnesio?",
    "That formula comes from using 32.00 g/mol for oxygen. In the oxide, oxygen is single O atoms: use 16.00 g/mol.":
      "Esa fórmula sale de usar 32.00 g/mol para el oxígeno. En el óxido, el oxígeno está como átomos de O sueltos: usa 16.00 g/mol.",
    "That formula comes from dividing the masses in grams. Change each mass to moles first.":
      "Esa fórmula sale de dividir las masas en gramos. Primero convierte cada masa a moles.",
    "Magnesium forms Mg²⁺ ions and oxide ions are O²⁻, so the charges balance one to one. Check your mole ratio.":
      "El magnesio forma iones Mg²⁺ y los iones óxido son O²⁻, así que las cargas se equilibran uno a uno. Revisa tu relación molar.",
    "{oxygen} ÷ 16.00 g/mol = {molO} mol of O, and {mgMass} ÷ 24.31 g/mol = {molMg} mol of Mg. The ratio is {ratio} to 1, so the formula is {mgo}.":
      "{oxygen} ÷ 16.00 g/mol = {molO} mol de O, y {mgMass} ÷ 24.31 g/mol = {molMg} mol de Mg. La relación es {ratio} a 1, así que la fórmula es {mgo}.",
    // Lab check, question 3
    "Switch to Mode 2 with tin. Heat, cool and weigh until two readings in a row agree within 0.002 g. Which mass do you use for the crucible, lid and tin oxide?":
      "Cambia al modo 2 con estaño. Calienta, enfría y pesa hasta que dos lecturas seguidas coincidan dentro de 0.002 g. ¿Qué masa usas para el crisol, la tapa y el óxido de estaño?",
    "That is after heating 1. The next reading, {second}, was higher, so the tin was still gaining oxygen.":
      "Esa es después del calentamiento 1. La siguiente lectura, {second}, fue mayor, así que el estaño todavía estaba ganando oxígeno.",
    "That is after heating 2. The next reading, {third}, was higher, so the tin was still gaining oxygen.":
      "Esa es después del calentamiento 2. La siguiente lectura, {third}, fue mayor, así que el estaño todavía estaba ganando oxígeno.",
    "That is the crucible, lid and tin before heating. The oxide is what you have after heating.":
      "Eso es el crisol, la tapa y el estaño antes de calentar. El óxido es lo que tienes después de calentar.",
    "The readings after heating {a} and {b}, {before} and {last}, agree within 0.002 g. The mass is constant, so all the tin has reacted. Use the last reading, {last}.":
      "Las lecturas después de los calentamientos {a} y {b}, {before} y {last}, coinciden dentro de 0.002 g. La masa es constante, así que todo el estaño reaccionó. Usa la última lectura, {last}.",
    // Lab check, question 4
    "The empirical formula of tin oxide": "La fórmula empírica del óxido de estaño",
    "Use your constant mass. What is the empirical formula of the tin oxide?": "Usa tu masa constante. ¿Cuál es la fórmula empírica del óxido de estaño?",
    "That is the ratio turned upside down. Divide the moles of oxygen by the moles of tin.": "Esa es la relación al revés. Divide los moles de oxígeno entre los moles de estaño.",
    "{tinO} of oxygen ÷ 16.00 g/mol = {molOSn} mol, and {tinMass} of tin ÷ 118.71 g/mol = {molSn} mol. That is {tinRatio} O for each Sn, so the empirical formula is {sno2}.":
      "{tinO} de oxígeno ÷ 16.00 g/mol = {molOSn} mol, y {tinMass} de estaño ÷ 118.71 g/mol = {molSn} mol. Eso es {tinRatio} O por cada Sn, así que la fórmula empírica es {sno2}.",
    // Lab check, question 5
    "White smoke": "Humo blanco",
    "Switch to magnesium and check Lift the lid too long. Heat it to constant mass. Your ratio of oxygen to magnesium comes out about {smokeRatio} instead of 1. Why is it low?":
      "Cambia a magnesio y marca Levantar la tapa demasiado tiempo. Caliéntalo hasta masa constante. Tu relación de oxígeno a magnesio sale más o menos {smokeRatio} en lugar de 1. ¿Por qué sale baja?",
    "While the lid was off, white smoke of magnesium oxide escaped. The product weighed too little, so the oxygen found by difference was too small and the ratio came out low.":
      "Mientras la tapa estaba quitada, se escapó humo blanco de óxido de magnesio. El producto pesó de menos, así que el oxígeno encontrado por diferencia fue demasiado pequeño y la relación salió baja."
  };
  const copy = Object.freeze({title: "Crucible Oxide Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no answer is written here. Each wrong choice is a common mistake. setup is the mode, metal and error the
  // question needs. The question ids and titles are also the completion code's stat keys and labels (COLC).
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
      {id: "oxygen", title: "Oxygen by difference", setup: {mode: 1},
        question: "Run Mode 1 to the end and weigh the product. How many grams of oxygen combined with the magnesium?",
        choices: [["right", "{oxygen}", null], ["oxide", "{oxide}", "oxide"], ["metal", "{mgMass}", "metal"], ["reading", "{product}", "reading"]],
        feedback: {
          oxide: "That is all of the magnesium oxide: the product minus the empty crucible and lid. The oxygen is only what the magnesium gained.",
          metal: "That is the magnesium: {withMg} − {empty}. The oxygen is what it gained when it burned.",
          reading: "That is the balance reading, with the crucible and lid still in it. Subtract the crucible, lid and magnesium, {withMg}."
        },
        explanation: "The oxygen is the mass the magnesium gained: {product} − {withMg} = {oxygen}."},
      {id: "formula", title: "The formula of magnesium oxide", setup: {mode: 1},
        question: "Change the masses of magnesium and oxygen to moles. What is the formula of magnesium oxide?",
        choices: [["right", "{mgo}", null], ["o2", "{mg2o}", "o2"], ["grams", "{mg3o2}", "grams"], ["charge", "{mgo2}", "charge"]],
        feedback: {
          o2: "That formula comes from using 32.00 g/mol for oxygen. In the oxide, oxygen is single O atoms: use 16.00 g/mol.",
          grams: "That formula comes from dividing the masses in grams. Change each mass to moles first.",
          charge: "Magnesium forms Mg²⁺ ions and oxide ions are O²⁻, so the charges balance one to one. Check your mole ratio."
        },
        explanation: "{oxygen} ÷ 16.00 g/mol = {molO} mol of O, and {mgMass} ÷ 24.31 g/mol = {molMg} mol of Mg. The ratio is {ratio} to 1, so the formula is {mgo}."},
      {id: "constant", title: "Constant mass", setup: {mode: 2, metal: "sn"},
        question: "Switch to Mode 2 with tin. Heat, cool and weigh until two readings in a row agree within 0.002 g. Which mass do you use for the crucible, lid and tin oxide?",
        choices: [["right", "{last}", null], ["first", "{first}", "first"], ["second", "{second}", "second"], ["start", "{tinWith}", "start"]],
        feedback: {
          first: "That is after heating 1. The next reading, {second}, was higher, so the tin was still gaining oxygen.",
          second: "That is after heating 2. The next reading, {third}, was higher, so the tin was still gaining oxygen.",
          start: "That is the crucible, lid and tin before heating. The oxide is what you have after heating."
        },
        explanation: "The readings after heating {a} and {b}, {before} and {last}, agree within 0.002 g. The mass is constant, so all the tin has reacted. Use the last reading, {last}."},
      {id: "empirical", title: "The empirical formula of tin oxide", setup: {mode: 2, metal: "sn"},
        question: "Use your constant mass. What is the empirical formula of the tin oxide?",
        choices: [["right", "{sno2}", null], ["o2", "{sno}", "o2"], ["grams", "{sn4o}", "grams"], ["flipped", "{sn2o}", "flipped"]],
        feedback: {
          o2: "That formula comes from using 32.00 g/mol for oxygen. In the oxide, oxygen is single O atoms: use 16.00 g/mol.",
          grams: "That formula comes from dividing the masses in grams. Change each mass to moles first.",
          flipped: "That is the ratio turned upside down. Divide the moles of oxygen by the moles of tin."
        },
        explanation: "{tinO} of oxygen ÷ 16.00 g/mol = {molOSn} mol, and {tinMass} of tin ÷ 118.71 g/mol = {molSn} mol. That is {tinRatio} O for each Sn, so the empirical formula is {sno2}."},
      {id: "smoke", title: "White smoke", setup: {mode: 2, metal: "mg", smoke: true},
        question: "Switch to magnesium and check Lift the lid too long. Heat it to constant mass. Your ratio of oxygen to magnesium comes out about {smokeRatio} instead of 1. Why is it low?",
        choices: [["right", "White smoke of magnesium oxide escaped while the lid was off, so the product weighed too little.", null],
          ["unreacted", "Some of the magnesium did not react.", "unreacted"],
          ["water", "The product picked up water from the air.", "water"],
          ["formula", "Magnesium oxide has a different formula, so a low ratio is correct.", "formula"]],
        feedback: {
          unreacted: "Your last two readings agree, so the reaction was complete. Heating more would not add any mass.",
          water: "Extra water would make the product heavier, so the ratio would come out high, not low.",
          formula: "Magnesium oxide is MgO: Mg²⁺ and O²⁻. The method lost product; the formula did not change."
        },
        explanation: "While the lid was off, white smoke of magnesium oxide escaped. The product weighed too little, so the oxygen found by difference was too small and the ratio came out low."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="crucible-oxide-lab"]');
  if (root) root.addEventListener("zsa-cox:request-data", event => event.detail.receive(api));
}());
