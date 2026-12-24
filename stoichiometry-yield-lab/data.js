(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lesson Reactivo limitante y en exceso:
  // reactivo limitante, reactivo en exceso, sobrante, rendimiento teórico, rendimiento real, rendimiento porcentual,
  // secado hasta masa constante, balanza, tarar, navecilla de pesaje, piseta, papel filtro, vaso de precipitados,
  // ácido clorhídrico, lentes de seguridad, relación molar, masa molar, verde azulado, café rojizo, incoloro, número de
  // ensayo. New terms (cloruro de cobre(II), limadura de hierro, papel aluminio, embudo, horno de secado as in the
  // Gravimetric Analysis Lab, varilla de agitación, verde pálido, secado 1 for one round of drying) are in
  // SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units stay as written (g, g/mol, mol, mL).
  const es = {
    // Page, header and dialogs
    "Stoichiometry Yield Lab": "Laboratorio de estequiometría y rendimiento",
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
    "React copper(II) chloride with aluminum foil or iron filings. Find the limiting reactant and the theoretical yield of copper, then collect the copper and weigh it to find the actual yield and the percent yield.":
      "Haz reaccionar cloruro de cobre(II) con papel aluminio o con limadura de hierro. Encuentra el reactivo limitante y el rendimiento teórico de cobre, y luego recupera el cobre y pésalo para encontrar el rendimiento real y el rendimiento porcentual.",
    "Choose a metal. In every run, one metal is the limiting reactant and the other is in excess.":
      "Elige un metal. En cada ensayo, un metal es el reactivo limitante y el otro está en exceso.",
    "Press the action button to work through the procedure. The balance reads to 0.001 g, and each reading goes into the Balance readings table.":
      "Presiona el botón de acción para avanzar en el procedimiento. La balanza mide hasta 0.001 g, y cada lectura se anota en la tabla Lecturas de la balanza.",
    "Use the masses and the balanced equation to find the limiting reactant and the theoretical yield, then check them.":
      "Usa las masas y la ecuación balanceada para encontrar el reactivo limitante y el rendimiento teórico, y luego compruébalos.",
    "Filter the copper, then dry and weigh it again until two readings in a row agree within 0.002 g. That is constant mass.":
      "Filtra el cobre y luego sécalo y pésalo otra vez hasta que dos lecturas seguidas coincidan dentro de 0.002 g. Eso es masa constante.",
    "Find the actual yield and the percent yield, and explain why it is not 100%.":
      "Encuentra el rendimiento real y el rendimiento porcentual, y explica por qué no es 100%.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "Optional: Weigh the copper after one short drying. Your percent yield comes out over 100%, and you explain why.":
      "Opcional: Pesar el cobre después de un secado corto. Tu rendimiento porcentual sale mayor que 100%, y tú explicas por qué.",
    "Nothing is graded, saved or sent. The run number lets your teacher open the same masses.":
      "Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir las mismas masas.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    "Lab progress": "Progreso del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "The copper(II) chloride here is the anhydrous solid, CuCl₂ (134.45 g/mol). Many schools use the dihydrate, CuCl₂·2H₂O (170.49 g/mol). In a real lab, use the molar mass of the solid on your label.":
      "Aquí el cloruro de cobre(II) es el sólido anhidro, CuCl₂ (134.45 g/mol). Muchas escuelas usan el dihidrato, CuCl₂·2H₂O (170.49 g/mol). En un laboratorio real, usa la masa molar del sólido que dice tu etiqueta.",
    "In every run one metal is the limiting reactant and the other is in excess. Leftover metal is dissolved with a little hydrochloric acid before filtering, because it would be weighed as copper. Copper does not react with hydrochloric acid.":
      "En cada ensayo un metal es el reactivo limitante y el otro está en exceso. El metal sobrante se disuelve con un poco de ácido clorhídrico antes de filtrar, porque se pesaría como si fuera cobre. El cobre no reacciona con el ácido clorhídrico.",
    "Aluminum also makes a little hydrogen gas in the solution, which is why it fizzes. The model leaves that out, so all of the limiting reactant goes into copper.":
      "El aluminio también produce un poco de gas hidrógeno en la solución, y por eso burbujea. El modelo no toma eso en cuenta, así que todo el reactivo limitante se convierte en cobre.",
    "Some copper is always lost, stuck to the glassware or through the filter paper, so the percent yield at constant mass is between 90% and 97.5%. Each drying removes more water. Once the copper is dry, a reading may still differ by 0.001 g, like a real balance. Two readings in a row that agree within 0.002 g mean constant mass.":
      "Siempre se pierde algo de cobre, pegado al material de vidrio o a través del papel filtro, así que el rendimiento porcentual a masa constante queda entre 90% y 97.5%. Cada secado quita más agua. Cuando el cobre ya está seco, una lectura todavía puede variar 0.001 g, como en una balanza real. Dos lecturas seguidas que coinciden dentro de 0.002 g significan masa constante.",
    "Reacting, filtering and drying take a few seconds here instead of many minutes. Each run comes from a run number (a seed), so the same run number always gives the same masses.":
      "Aquí reaccionar, filtrar y secar toma unos segundos en lugar de muchos minutos. Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da las mismas masas.",

    // Metals, reactants and readings
    "iron": "hierro",
    "aluminum": "aluminio",
    "Iron": "Hierro",
    "Aluminum": "Aluminio",
    "Iron filings": "Limadura de hierro",
    "Aluminum foil": "Papel aluminio",
    "Copper(II) chloride": "Cloruro de cobre(II)",
    "copper(II) chloride": "cloruro de cobre(II)",
    "Dry filter paper": "Papel filtro seco",
    "Paper and copper after drying {n}": "Papel y cobre después del secado {n}",

    // The procedure
    "Go on to {part}.": "Sigue con {part}.",
    "Stirring the copper(II) chloride into 50 mL of water.": "Agitando el cloruro de cobre(II) en 50 mL de agua.",
    "The {metal} is in the beaker. Stir and watch.": "El {metal} está en el vaso de precipitados. Agita y observa.",
    "Adding hydrochloric acid a few drops at a time.": "Agregando ácido clorhídrico unas gotas a la vez.",
    "Pouring the mixture through the filter paper.": "Vertiendo la mezcla a través del papel filtro.",
    "Drying in the drying oven.": "Secando en el horno de secado.",
    "The balance reads {mass} g. The reading is in the Balance readings table.": "La balanza marca {mass} g. La lectura está en la tabla Lecturas de la balanza.",
    "The copper(II) chloride has dissolved. The solution is blue-green.": "El cloruro de cobre(II) se disolvió. La solución es verde azulada.",
    "The reaction has stopped.": "La reacción se detuvo.",
    "The leftover {metal} fizzed and dissolved. The copper did not react with the acid.":
      "El {metal} sobrante burbujeó y se disolvió. El cobre no reaccionó con el ácido.",
    "The copper is on the filter paper, rinsed with water from the wash bottle. The liquid in the flask is clear.":
      "El cobre está en el papel filtro, enjuagado con agua de la piseta. El líquido del matraz es transparente.",
    "Drying 1 is done, after only a short time. Weigh the paper and copper.": "El secado 1 terminó después de poco tiempo. Pesa el papel y el cobre.",
    "Drying {n} is done. Weigh the paper and copper.": "El secado {n} terminó. Pesa el papel y el cobre.",
    "Weigh the copper(II) chloride in a weigh boat": "Pesar el cloruro de cobre(II) en una navecilla de pesaje",
    "Dissolve it in 50 mL of water in a beaker": "Disolverlo en 50 mL de agua en un vaso de precipitados",
    "Weigh the iron filings": "Pesar la limadura de hierro",
    "Weigh the aluminum foil": "Pesar el papel aluminio",
    "Add the iron filings and stir": "Agregar la limadura de hierro y agitar",
    "Add the aluminum foil and stir": "Agregar el papel aluminio y agitar",
    "Dissolve the leftover {metal} with hydrochloric acid": "Disolver el {metal} sobrante con ácido clorhídrico",
    "Weigh a dry filter paper": "Pesar un papel filtro seco",
    "Filter the copper and rinse it": "Filtrar el cobre y enjuagarlo",
    "Weigh the paper and copper after drying {n}": "Pesar el papel y el cobre después del secado {n}",
    "Dry it in the drying oven for a short time": "Secarlo poco tiempo en el horno de secado",
    "Dry it in the drying oven": "Secarlo en el horno de secado",
    "Dry it again": "Secarlo otra vez",
    "Put the empty weigh boat on the balance and tare it, so the reading is the copper(II) chloride alone.":
      "Pon la navecilla de pesaje vacía en la balanza y tárala, para que la lectura sea solo del cloruro de cobre(II).",
    "Copper(II) ions, Cu²⁺, make the solution blue-green.": "Los iones de cobre(II), Cu²⁺, hacen que la solución sea verde azulada.",
    "Tare a clean weigh boat first, as before.": "Primero tara una navecilla de pesaje limpia, como antes.",
    "Watch the color of the solution and what is left in the beaker when the reaction stops. That is your evidence for the limiting reactant.":
      "Observa el color de la solución y lo que queda en el vaso de precipitados cuando la reacción se detiene. Esa es tu evidencia del reactivo limitante.",
    "The leftover {metal} would be weighed as copper. Hydrochloric acid dissolves it, and copper does not react with hydrochloric acid.":
      "El {metal} sobrante se pesaría como si fuera cobre. El ácido clorhídrico lo disuelve, y el cobre no reacciona con el ácido clorhídrico.",
    "Weigh the paper before it gets wet, so you can subtract it later.": "Pesa el papel antes de que se moje, para poder restarlo después.",
    "Rinse the beaker into the funnel too, so no copper is left behind. Rinsing washes the dissolved salts out of the copper.":
      "Enjuaga también el vaso de precipitados hacia el embudo, para que no se quede nada de cobre. Al enjuagar se lavan las sales disueltas del cobre.",
    "Error run: you weigh the copper after one short drying. Think about what is still in it.":
      "Ensayo con error: pesas el cobre después de un secado corto. Piensa en lo que todavía tiene.",
    "Each drying removes more water, until the copper is dry and its mass stops changing.":
      "Cada secado quita más agua, hasta que el cobre está seco y su masa deja de cambiar.",
    "You have only one reading after drying. Dry and weigh again, then compare two readings in a row.":
      "Solo tienes una lectura después de secar. Seca y pesa otra vez, y luego compara dos lecturas seguidas.",
    "Constant mass. The readings after drying {a} and {b} differ by only {diff} g, so the copper is dry. Use the last reading, {mass} g.":
      "Masa constante. Las lecturas después de los secados {a} y {b} difieren solo {diff} g, así que el cobre está seco. Usa la última lectura, {mass} g.",
    "The readings after drying {a} and {b} differ by {diff} g. Two readings in a row must agree within 0.002 g. Dry and weigh again.":
      "Las lecturas después de los secados {a} y {b} difieren {diff} g. Dos lecturas seguidas deben coincidir dentro de 0.002 g. Seca y pesa otra vez.",

    // What students see
    "A red-brown coating of copper forms on the gray iron filings.": "Se forma una capa café rojiza de cobre sobre la limadura de hierro gris.",
    "The beaker gets a little warm.": "El vaso de precipitados se calienta un poco.",
    "The foil fizzes a little and the beaker gets warm.": "El papel aluminio burbujea un poco y el vaso de precipitados se calienta.",
    "A red-brown solid forms on the foil and falls to the bottom.": "Se forma un sólido café rojizo sobre el papel aluminio y cae al fondo.",
    "Some gray iron filings are left.": "Queda algo de limadura de hierro gris.",
    "Some foil is left, coated with red-brown copper.": "Queda algo de papel aluminio, cubierto de cobre café rojizo.",
    "The blue-green color is gone. The solution is pale green.": "El color verde azulado desapareció. La solución es verde pálido.",
    "The blue-green color is gone. The solution is colorless.": "El color verde azulado desapareció. La solución es incolora.",
    "No gray iron is left.": "No queda nada de hierro gris.",
    "All the foil is gone.": "Ya no queda papel aluminio.",
    "The solution is still blue-green, but paler than before.": "La solución sigue verde azulada, pero más pálida que antes.",

    // Run bar
    "Run number {n}": "Número de ensayo {n}",
    "Metal": "Metal",
    "Weigh the copper after one short drying (error to explain)": "Pesar el cobre después de un secado corto (error para explicar)",
    "A new run gives new masses and clears your readings and answers for both metals. Start a new run?":
      "Un ensayo nuevo da masas nuevas y borra tus lecturas y respuestas de los dos metales. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "Change the run": "Cambiar el ensayo",
    "Error run: the copper will be weighed after one short drying.": "Ensayo con error: el cobre se pesará después de un secado corto.",
    "The copper will be dried to constant mass.": "El cobre se secará hasta masa constante.",
    "New run. The masses are new, and both metals start over.": "Ensayo nuevo. Las masas son nuevas y los dos metales empiezan de nuevo.",

    // Progress track
    "Mix": "Mezclar",
    "Limiting reactant": "Reactivo limitante",
    "Recover the copper": "Recuperar el cobre",
    "Percent yield": "Rendimiento porcentual",
    "(done)": "(completado)",

    // The bench
    "On the balance: {what}.": "En la balanza: {what}.",
    "The beaker is empty.": "El vaso de precipitados está vacío.",
    "The beaker holds a blue-green solution of copper(II) chloride.": "El vaso de precipitados tiene una solución verde azulada de cloruro de cobre(II).",
    "The {metal} is reacting in the beaker. Red-brown copper is forming and the blue-green color is fading.":
      "El {metal} está reaccionando en el vaso de precipitados. Se forma cobre café rojizo y el color verde azulado se va aclarando.",
    "Red-brown copper is at the bottom of the beaker.": "Hay cobre café rojizo en el fondo del vaso de precipitados.",
    "Gray iron filings are left over.": "Sobra limadura de hierro gris.",
    "Pieces of foil are left over.": "Sobran trozos de papel aluminio.",
    "The solution is still blue-green.": "La solución sigue verde azulada.",
    "The solution is pale green.": "La solución es verde pálido.",
    "The solution is colorless.": "La solución es incolora.",
    "Hydrochloric acid is fizzing on the leftover metal.": "El ácido clorhídrico burbujea sobre el metal sobrante.",
    "The mixture is being poured through the funnel.": "La mezcla se está vertiendo por el embudo.",
    "The beaker is empty and rinsed.": "El vaso de precipitados está vacío y enjuagado.",
    "The copper is on the filter paper in the funnel.": "El cobre está en el papel filtro, dentro del embudo.",
    "The filter paper with the copper is drying in the drying oven.": "El papel filtro con el cobre se está secando en el horno de secado.",
    "The filter paper with the copper is in the drying oven.": "El papel filtro con el cobre está en el horno de secado.",
    "The filter paper with the copper is on the balance.": "El papel filtro con el cobre está en la balanza.",
    "Balance": "Balanza",
    "Beaker": "Vaso de precipitados",
    "Funnel": "Embudo",
    "Drying oven": "Horno de secado",
    "Balance display": "Pantalla de la balanza",
    "The balance is empty.": "La balanza está vacía.",
    "Balance readings": "Lecturas de la balanza",
    "What is on the balance": "Qué hay en la balanza",
    "Mass (g)": "Masa (g)",
    "No readings yet.": "Todavía no hay lecturas.",

    // The task card
    "Part {n} of 4": "Parte {n} de 4",
    "Iron is more reactive than copper, so it takes the place of copper in copper(II) chloride. Copper metal forms. Weigh both reactants, mix them and find out which one runs out first.":
      "El hierro es más reactivo que el cobre, así que toma el lugar del cobre en el cloruro de cobre(II). Se forma cobre metálico. Pesa los dos reactivos, mézclalos y averigua cuál se acaba primero.",
    "Aluminum is more reactive than copper, so it takes the place of copper in copper(II) chloride. Copper metal forms. Weigh both reactants, mix them and find out which one runs out first.":
      "El aluminio es más reactivo que el cobre, así que toma el lugar del cobre en el cloruro de cobre(II). Se forma cobre metálico. Pesa los dos reactivos, mézclalos y averigua cuál se acaba primero.",
    "Safety: wear goggles. Copper(II) chloride is harmful if swallowed, and hydrochloric acid is corrosive.":
      "Seguridad: usa lentes de seguridad. El cloruro de cobre(II) es nocivo si se ingiere, y el ácido clorhídrico es corrosivo.",
    "Now collect the copper. Some {metal} is left over, so dissolve it first.": "Ahora recupera el cobre. Sobra algo de {metal}, así que primero disuélvelo.",
    "Now collect the copper: filter it, rinse it, and dry it until its mass stops changing.":
      "Ahora recupera el cobre: fíltralo, enjuágalo y sécalo hasta que su masa deje de cambiar.",
    "Next: {action}": "Siguiente: {action}",
    "Working. Please wait.": "Trabajando. Espera, por favor.",
    "You have one reading after drying. Constant mass needs two readings in a row that agree within 0.002 g.":
      "Tienes una lectura después de secar. La masa constante necesita dos lecturas seguidas que coincidan dentro de 0.002 g.",
    "Compare your last two readings, after drying {a} and {b}. If they agree within 0.002 g, the copper is dry.":
      "Compara tus dos últimas lecturas, después de los secados {a} y {b}. Si coinciden dentro de 0.002 g, el cobre está seco.",
    "Dry and weigh again": "Secar y pesar otra vez",
    "Stop: the mass is constant": "Detenerse: la masa es constante",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",

    // Part 2: limiting reactant and theoretical yield
    "The reaction has stopped. Look at the beaker, then use your balance readings to find the limiting reactant.":
      "La reacción se detuvo. Observa el vaso de precipitados y luego usa tus lecturas de la balanza para encontrar el reactivo limitante.",
    "What you saw": "Lo que observaste",
    "Moles of copper(II) chloride = mass ÷ 134.45 g/mol": "Moles de cloruro de cobre(II) = masa ÷ 134.45 g/mol",
    "Moles of {metal} = mass ÷ {molar} g/mol": "Moles de {metal} = masa ÷ {molar} g/mol",
    "Copper each one can make: 1 mol Cu for each 1 mol CuCl₂, and 1 mol Cu for each 1 mol Fe.":
      "Cobre que puede formar cada uno: 1 mol de Cu por cada 1 mol de CuCl₂, y 1 mol de Cu por cada 1 mol de Fe.",
    "Copper each one can make: 3 mol Cu for each 3 mol CuCl₂, and 3 mol Cu for each 2 mol Al.":
      "Cobre que puede formar cada uno: 3 mol de Cu por cada 3 mol de CuCl₂, y 3 mol de Cu por cada 2 mol de Al.",
    "The reactant that makes less copper is the limiting reactant. That amount of copper × 63.55 g/mol is the theoretical yield.":
      "El reactivo que forma menos cobre es el reactivo limitante. Esa cantidad de cobre × 63.55 g/mol es el rendimiento teórico.",
    "Which reactant is the limiting reactant?": "¿Cuál es el reactivo limitante?",
    "{Lim}. It can make only {limCu} of copper, less than the {excCu} the {exc} can make.":
      "{Lim}. Solo puede formar {limCu} de cobre, menos que los {excCu} que puede formar el {exc}.",
    "{Exc}. It can make {excCu} of copper, more than the {lim}.": "{Exc}. Puede formar {excCu} de cobre, más que el {lim}.",
    "{Exc}, because some of it is left over when the reaction stops.": "{Exc}, porque sobra algo cuando la reacción se detiene.",
    "{Metal}, because its mass is smaller than the mass of the copper(II) chloride.": "{Metal}, porque su masa es menor que la masa del cloruro de cobre(II).",
    "Right. The {lim} runs out first, so it decides how much copper forms. The {exc} is in excess.":
      "Correcto. El {lim} se acaba primero, así que decide cuánto cobre se forma. El {exc} está en exceso.",
    "The reactant that can make more product has some left over. The limiting reactant is the one that makes less.":
      "Del reactivo que puede formar más producto sobra algo. El reactivo limitante es el que forma menos.",
    "The reactant with some left over is the excess reactant. The limiting reactant is the one that runs out.":
      "El reactivo del que sobra algo es el reactivo en exceso. El reactivo limitante es el que se acaba.",
    "The {lim} is the limiting reactant, but not because of its mass. Less mass does not mean limiting: change each mass to moles and use the mole ratio to find the copper each reactant can make.":
      "El {lim} es el reactivo limitante, pero no por su masa. Menos masa no significa limitante: convierte cada masa a moles y usa la relación molar para encontrar el cobre que puede formar cada reactivo.",
    "Less mass does not mean limiting. Change each mass to moles and use the mole ratio to find the copper each reactant can make.":
      "Menos masa no significa limitante. Convierte cada masa a moles y usa la relación molar para encontrar el cobre que puede formar cada reactivo.",
    "What is the theoretical yield of copper?": "¿Cuál es el rendimiento teórico de cobre?",
    "Right. {mol} of copper × 63.55 g/mol = {g}.": "Correcto. {mol} de cobre × 63.55 g/mol = {g}.",
    "That is the copper the excess reactant could make. Only the limiting reactant's amount can form.":
      "Ese es el cobre que podría formar el reactivo en exceso. Solo se puede formar la cantidad que permite el reactivo limitante.",
    "That uses 134.45 g/mol, the molar mass of copper(II) chloride. The product is copper: 63.55 g/mol.":
      "Ahí se usa 134.45 g/mol, la masa molar del cloruro de cobre(II). El producto es cobre: 63.55 g/mol.",
    "That uses {molar} g/mol, the molar mass of {metal}. The product is copper: 63.55 g/mol.": "Ahí se usa {molar} g/mol, la masa molar del {metal}. El producto es cobre: 63.55 g/mol.",
    "The copper does not weigh the same as the limiting reactant. Use moles: moles of copper × 63.55 g/mol.":
      "El cobre no pesa lo mismo que el reactivo limitante. Usa moles: moles de cobre × 63.55 g/mol.",
    "Work it through: copper(II) chloride {cucl2} ÷ 134.45 g/mol = {molC}, which can make {cuC} of copper. {metal} {m} ÷ {molar} g/mol = {molM}, which can make {cuM} of copper. The {lim} makes less, so it is limiting.":
      "Resuélvelo paso a paso: cloruro de cobre(II) {cucl2} ÷ 134.45 g/mol = {molC}, que puede formar {cuC} de cobre. {metal} {m} ÷ {molar} g/mol = {molM}, que puede formar {cuM} de cobre. El {lim} forma menos, así que es el limitante.",
    "Theoretical yield: {mol} of copper × 63.55 g/mol = {g}.": "Rendimiento teórico: {mol} de cobre × 63.55 g/mol = {g}.",

    // Part 4: percent yield
    "Use your balance readings to find the actual yield and the percent yield. Work on your worksheet, then check your answer here.":
      "Usa tus lecturas de la balanza para encontrar el rendimiento real y el rendimiento porcentual. Trabaja en tu hoja de trabajo y luego comprueba tu respuesta aquí.",
    "Actual yield = (paper and copper, last reading) − (dry filter paper)": "Rendimiento real = (papel y cobre, última lectura) − (papel filtro seco)",
    "Percent yield = actual yield ÷ theoretical yield × 100%": "Rendimiento porcentual = rendimiento real ÷ rendimiento teórico × 100%",
    "Your theoretical yield: {g}": "Tu rendimiento teórico: {g}",
    "What is your percent yield?": "¿Cuál es tu rendimiento porcentual?",
    "Right. {actual} ÷ {theory} × 100% = {p}.": "Correcto. {actual} ÷ {theory} × 100% = {p}.",
    "That is the theoretical yield divided by the actual yield. Percent yield = actual ÷ theoretical × 100%.":
      "Ese es el rendimiento teórico dividido entre el rendimiento real. Rendimiento porcentual = real ÷ teórico × 100%.",
    "That leaves the filter paper in the actual yield. Subtract the dry filter paper first.":
      "Así el papel filtro queda incluido en el rendimiento real. Primero resta el papel filtro seco.",
    "That divides by the mass of the limiting reactant. Divide by the theoretical yield of copper.":
      "Ahí se divide entre la masa del reactivo limitante. Divide entre el rendimiento teórico de cobre.",
    "That divides by the copper the excess reactant could make. The theoretical yield comes from the limiting reactant.":
      "Ahí se divide entre el cobre que podría formar el reactivo en exceso. El rendimiento teórico sale del reactivo limitante.",
    "Work it through: actual yield = {final} g − {paper} g = {actual}. {actual} ÷ {theory} × 100% = {p}.":
      "Resuélvelo paso a paso: rendimiento real = {final} g − {paper} g = {actual}. {actual} ÷ {theory} × 100% = {p}.",
    "Your percent yield is {p}, over 100%. What went wrong?": "Tu rendimiento porcentual es {p}, mayor que 100%. ¿Qué salió mal?",
    "Your percent yield is {p}, under 100%. What is the most likely reason?": "Tu rendimiento porcentual es {p}, menor que 100%. ¿Cuál es la razón más probable?",
    "The copper was still wet, so the water in it was weighed as copper.": "El cobre todavía estaba mojado, así que el agua que tenía se pesó como si fuera cobre.",
    "The reaction made more copper than the limiting reactant allows.": "La reacción formó más cobre del que permite el reactivo limitante.",
    "Some copper was lost on the glassware and through the filter paper.": "Se perdió algo de cobre en el material de vidrio y a través del papel filtro.",
    "The excess reactant made extra copper.": "El reactivo en exceso formó cobre de más.",
    "Some copper was lost: bits stuck to the beaker and the stirring rod, or passed through the filter paper.":
      "Se perdió algo de cobre: pedacitos se quedaron pegados al vaso de precipitados y a la varilla de agitación, o pasaron a través del papel filtro.",
    "Some of the excess reactant was left over, so less copper formed.": "Sobró algo del reactivo en exceso, así que se formó menos cobre.",
    "The copper was not completely dry.": "El cobre no estaba completamente seco.",
    "The calculation must be wrong, because a correct one always gives 100%.": "El cálculo debe estar mal, porque uno correcto siempre da 100%.",
    "Right. Water still in the copper added to its mass. Drying to constant mass makes sure all the water is gone.":
      "Correcto. El agua que todavía tenía el cobre se sumó a su masa. Secar hasta masa constante asegura que ya no quede agua.",
    "The limiting reactant sets the most copper that can form. A result over 100% means something else was weighed too.":
      "El reactivo limitante fija la mayor cantidad de cobre que se puede formar. Un resultado mayor que 100% significa que también se pesó otra cosa.",
    "Losing copper makes the percent yield lower, not higher.": "Perder cobre hace que el rendimiento porcentual baje, no que suba.",
    "The excess reactant is left over. It cannot make more copper than the limiting reactant allows.":
      "El reactivo en exceso es el que sobra. No puede formar más cobre del que permite el reactivo limitante.",
    "Right. Real yields are almost always under 100%, because some product is lost while it is collected.":
      "Correcto. Los rendimientos reales casi siempre son menores que 100%, porque algo de producto se pierde al recuperarlo.",
    "The theoretical yield already comes from the limiting reactant. Leftover excess reactant does not lower the yield.":
      "El rendimiento teórico ya sale del reactivo limitante. El reactivo en exceso que sobra no baja el rendimiento.",
    "Water left in the copper would make it weigh more, so the percent yield would be too high, not too low.":
      "El agua que quedara en el cobre lo haría pesar más, así que el rendimiento porcentual saldría demasiado alto, no demasiado bajo.",
    "A real lab rarely collects every bit of product. A percent yield a little under 100% is normal.":
      "En un laboratorio real casi nunca se recupera todo el producto. Un rendimiento porcentual un poco menor que 100% es normal.",
    "Explain it in your own words on your worksheet: what was still in the copper, and why it made the percent yield too high.":
      "Explícalo con tus propias palabras en tu hoja de trabajo: qué tenía todavía el cobre y por qué hizo que el rendimiento porcentual saliera demasiado alto.",
    "Then turn off the error and dry the copper to constant mass. Compare the two percent yields.":
      "Luego quita el error y seca el cobre hasta masa constante. Compara los dos rendimientos porcentuales.",
    "The limiting reactant decided how much copper could form. Constant mass told you the copper was dry, so your actual yield is trustworthy.":
      "El reactivo limitante decidió cuánto cobre se podía formar. La masa constante te indicó que el cobre estaba seco, así que tu rendimiento real es confiable.",
    "Try the other metal: in every run, one metal is the limiting reactant and the other is in excess.":
      "Prueba el otro metal: en cada ensayo, un metal es el reactivo limitante y el otro está en exceso.",
    "Try it with iron filings": "Probar con limadura de hierro",
    "Try it with aluminum foil": "Probar con papel aluminio",

    // Copy my data (the first six are the shared labkit strings)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)",
    "Activity": "Actividad",
    "Equation": "Ecuación",
    "Drying": "Secado",
    "One short drying (error run)": "Un secado corto (ensayo con error)",
    "To constant mass": "Hasta masa constante",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Constant mass": "Masa constante",
    "After drying {a} and {b}": "Después de los secados {a} y {b}",
    "Molar masses": "Masas molares",
    "My limiting reactant": "Mi reactivo limitante",
    "My theoretical yield": "Mi rendimiento teórico",
    "My actual yield": "Mi rendimiento real",
    "My percent yield": "Mi rendimiento porcentual",
    "Why my percent yield is over 100%": "Por qué mi rendimiento porcentual es mayor que 100%",
    "Why my percent yield is under 100%": "Por qué mi rendimiento porcentual es menor que 100%",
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
    "Find the limiting reactant": "Encuentra el reactivo limitante",
    "Use aluminum foil. Weigh both reactants and mix them. Which reactant is the limiting reactant, and why?":
      "Usa papel aluminio. Pesa los dos reactivos y mézclalos. ¿Cuál es el reactivo limitante y por qué?",
    "Aluminum. It can make only {alCuM} of copper, less than the {alCuC} the copper(II) chloride can make.":
      "Aluminio. Solo puede formar {alCuM} de cobre, menos que los {alCuC} que puede formar el cloruro de cobre(II).",
    "Copper(II) chloride. It can make {alCuC} of copper, more than the aluminum.": "Cloruro de cobre(II). Puede formar {alCuC} de cobre, más que el aluminio.",
    "Aluminum, because its mass ({alMass}) is smaller than the mass of the copper(II) chloride ({alCucl2}).":
      "Aluminio, porque su masa ({alMass}) es menor que la masa del cloruro de cobre(II) ({alCucl2}).",
    "Copper(II) chloride, because the equation needs 3 mol of it for every 2 mol of aluminum.":
      "Cloruro de cobre(II), porque la ecuación necesita 3 mol de él por cada 2 mol de aluminio.",
    "The limiting reactant is the one that makes less copper, not more.": "El reactivo limitante es el que forma menos cobre, no más.",
    "Right reactant, wrong reason. A smaller mass does not decide it: aluminum has a much smaller molar mass. Compare the copper each one can make.":
      "Reactivo correcto, razón equivocada. Una masa menor no lo decide: el aluminio tiene una masa molar mucho menor. Compara el cobre que puede formar cada uno.",
    "The coefficients alone do not decide. Change both masses to moles and compare the copper each one can make.":
      "Los coeficientes solos no lo deciden. Convierte las dos masas a moles y compara el cobre que puede formar cada uno.",
    "Aluminum: {alMass} ÷ 26.98 g/mol × 3/2 = {alCuM} of copper. Copper(II) chloride: {alCucl2} ÷ 134.45 g/mol = {alCuC} of copper. Aluminum makes less, so it is the limiting reactant.":
      "Aluminio: {alMass} ÷ 26.98 g/mol × 3/2 = {alCuM} de cobre. Cloruro de cobre(II): {alCucl2} ÷ 134.45 g/mol = {alCuC} de cobre. El aluminio forma menos, así que es el reactivo limitante.",
    // Lab check, question 2
    "Theoretical yield": "Rendimiento teórico",
    "In the same aluminum run, what is the theoretical yield of copper?": "En el mismo ensayo con aluminio, ¿cuál es el rendimiento teórico de cobre?",
    "{alCuM} of copper × 63.55 g/mol = {alTheory}. Only the limiting reactant's amount of copper can form.":
      "{alCuM} de cobre × 63.55 g/mol = {alTheory}. Solo se puede formar la cantidad de cobre que permite el reactivo limitante.",
    // Lab check, question 3
    "Evidence in the beaker": "Evidencia en el vaso de precipitados",
    "Switch to iron filings and mix the reactants. When the reaction stops, what do the beaker and your masses tell you?":
      "Cambia a limadura de hierro y mezcla los reactivos. Cuando la reacción se detiene, ¿qué te dicen el vaso de precipitados y tus masas?",
    "Gray iron is left and the solution is pale green, so the copper(II) chloride ran out first. It is the limiting reactant, and the iron is in excess.":
      "Sobra hierro gris y la solución es verde pálido, así que el cloruro de cobre(II) se acabó primero. Es el reactivo limitante, y el hierro está en exceso.",
    "Iron is left over, so the iron is the limiting reactant.": "Sobra hierro, así que el hierro es el reactivo limitante.",
    "The reaction stopped too soon. With more time, all the iron would react.": "La reacción se detuvo demasiado pronto. Con más tiempo, todo el hierro reaccionaría.",
    "Both reactants were used up, because the solution is no longer blue-green.": "Los dos reactivos se acabaron, porque la solución ya no es verde azulada.",
    "The reactant that is left over is the excess reactant. The limiting reactant is the one that runs out.":
      "El reactivo que sobra es el reactivo en exceso. El reactivo limitante es el que se acaba.",
    "The reaction stops when one reactant runs out. The blue-green color is gone, so the copper(II) chloride has run out.":
      "La reacción se detiene cuando un reactivo se acaba. El color verde azulado desapareció, así que el cloruro de cobre(II) se acabó.",
    "Gray iron is still in the beaker, so the iron was not used up.": "Todavía hay hierro gris en el vaso de precipitados, así que el hierro no se acabó.",
    "The blue-green color comes from copper(II) ions. It is gone, so all the copper(II) chloride reacted, and leftover iron means iron is in excess. The masses agree: the copper(II) chloride can make {feCuC} of copper and the iron {feCuM}.":
      "El color verde azulado viene de los iones de cobre(II). Desapareció, así que todo el cloruro de cobre(II) reaccionó, y el hierro sobrante significa que el hierro está en exceso. Las masas coinciden: el cloruro de cobre(II) puede formar {feCuC} de cobre y el hierro {feCuM}.",
    // Lab check, question 4
    "Percent yield at constant mass": "Rendimiento porcentual a masa constante",
    "Finish the iron run: dissolve the leftover iron, filter the copper, and stop at the first constant mass. What is your percent yield?":
      "Termina el ensayo con hierro: disuelve el hierro sobrante, filtra el cobre y detente en la primera masa constante. ¿Cuál es tu rendimiento porcentual?",
    "Actual yield = {feFinal} − {fePaper} = {feActual}. {feActual} ÷ {feTheory} × 100% = {fePercent}.":
      "Rendimiento real = {feFinal} − {fePaper} = {feActual}. {feActual} ÷ {feTheory} × 100% = {fePercent}.",
    // Lab check, question 5
    "Over 100%": "Mayor que 100%",
    "Switch back to aluminum foil and check Weigh the copper after one short drying. Your percent yield comes out {wetPercent}. Why is it over 100%?":
      "Vuelve al papel aluminio y marca Pesar el cobre después de un secado corto. Tu rendimiento porcentual sale {wetPercent}. ¿Por qué es mayor que 100%?",
    "Water was still in the copper. Drying to constant mass makes sure it is gone: dried that way, this run gives {alPercent}.":
      "El cobre todavía tenía agua. Secar hasta masa constante asegura que ya no quede: secado así, este ensayo da {alPercent}."
  };
  const copy = Object.freeze({title: "Stoichiometry Yield Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no mass is written here. Each wrong choice is a common mistake. setup is the metal and error the
  // question needs. The question ids and titles are also the completion code's stat keys and labels (SYLC).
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
      {id: "limiting", title: "Find the limiting reactant", setup: {metal: "al", wet: false},
        question: "Use aluminum foil. Weigh both reactants and mix them. Which reactant is the limiting reactant, and why?",
        choices: [["right", "Aluminum. It can make only {alCuM} of copper, less than the {alCuC} the copper(II) chloride can make.", null],
          ["more", "Copper(II) chloride. It can make {alCuC} of copper, more than the aluminum.", "more"],
          ["mass", "Aluminum, because its mass ({alMass}) is smaller than the mass of the copper(II) chloride ({alCucl2}).", "mass"],
          ["coef", "Copper(II) chloride, because the equation needs 3 mol of it for every 2 mol of aluminum.", "coef"]],
        feedback: {
          more: "The limiting reactant is the one that makes less copper, not more.",
          mass: "Right reactant, wrong reason. A smaller mass does not decide it: aluminum has a much smaller molar mass. Compare the copper each one can make.",
          coef: "The coefficients alone do not decide. Change both masses to moles and compare the copper each one can make."
        },
        explanation: "Aluminum: {alMass} ÷ 26.98 g/mol × 3/2 = {alCuM} of copper. Copper(II) chloride: {alCucl2} ÷ 134.45 g/mol = {alCuC} of copper. Aluminum makes less, so it is the limiting reactant."},
      {id: "theoretical", title: "Theoretical yield", setup: {metal: "al", wet: false},
        question: "In the same aluminum run, what is the theoretical yield of copper?",
        choices: [["right", "{alTheory}", null], ["excess", "{alExcess}", "excess"], ["molar", "{alMolar}", "molar"], ["same", "{alSame}", "same"]],
        feedback: {
          excess: "That is the copper the excess reactant could make. Only the limiting reactant's amount can form.",
          molar: "That uses 134.45 g/mol, the molar mass of copper(II) chloride. The product is copper: 63.55 g/mol.",
          same: "The copper does not weigh the same as the limiting reactant. Use moles: moles of copper × 63.55 g/mol."
        },
        explanation: "{alCuM} of copper × 63.55 g/mol = {alTheory}. Only the limiting reactant's amount of copper can form."},
      {id: "evidence", title: "Evidence in the beaker", setup: {metal: "fe", wet: false},
        question: "Switch to iron filings and mix the reactants. When the reaction stops, what do the beaker and your masses tell you?",
        choices: [["right", "Gray iron is left and the solution is pale green, so the copper(II) chloride ran out first. It is the limiting reactant, and the iron is in excess.", null],
          ["left", "Iron is left over, so the iron is the limiting reactant.", "left"],
          ["time", "The reaction stopped too soon. With more time, all the iron would react.", "time"],
          ["both", "Both reactants were used up, because the solution is no longer blue-green.", "both"]],
        feedback: {
          left: "The reactant that is left over is the excess reactant. The limiting reactant is the one that runs out.",
          time: "The reaction stops when one reactant runs out. The blue-green color is gone, so the copper(II) chloride has run out.",
          both: "Gray iron is still in the beaker, so the iron was not used up."
        },
        explanation: "The blue-green color comes from copper(II) ions. It is gone, so all the copper(II) chloride reacted, and leftover iron means iron is in excess. The masses agree: the copper(II) chloride can make {feCuC} of copper and the iron {feCuM}."},
      {id: "percent", title: "Percent yield at constant mass", setup: {metal: "fe", wet: false},
        question: "Finish the iron run: dissolve the leftover iron, filter the copper, and stop at the first constant mass. What is your percent yield?",
        choices: [["right", "{fePercent}", null], ["flipped", "{feFlipped}", "flipped"], ["paper", "{fePaperIn}", "paper"], ["reactant", "{feReactant}", "reactant"], ["excess", "{feExcess}", "excess"]],
        feedback: {
          flipped: "That is the theoretical yield divided by the actual yield. Percent yield = actual ÷ theoretical × 100%.",
          paper: "That leaves the filter paper in the actual yield. Subtract the dry filter paper first.",
          reactant: "That divides by the mass of the limiting reactant. Divide by the theoretical yield of copper.",
          excess: "That divides by the copper the excess reactant could make. The theoretical yield comes from the limiting reactant."
        },
        explanation: "Actual yield = {feFinal} − {fePaper} = {feActual}. {feActual} ÷ {feTheory} × 100% = {fePercent}."},
      {id: "wet", title: "Over 100%", setup: {metal: "al", wet: true},
        question: "Switch back to aluminum foil and check Weigh the copper after one short drying. Your percent yield comes out {wetPercent}. Why is it over 100%?",
        choices: [["right", "The copper was still wet, so the water in it was weighed as copper.", null],
          ["more", "The reaction made more copper than the limiting reactant allows.", "more"],
          ["lost", "Some copper was lost on the glassware and through the filter paper.", "lost"],
          ["excess", "The excess reactant made extra copper.", "excess"]],
        feedback: {
          more: "The limiting reactant sets the most copper that can form. A result over 100% means something else was weighed too.",
          lost: "Losing copper makes the percent yield lower, not higher.",
          excess: "The excess reactant is left over. It cannot make more copper than the limiting reactant allows."
        },
        explanation: "Water was still in the copper. Drying to constant mass makes sure it is gone: dried that way, this run gives {alPercent}."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="stoichiometry-yield-lab"]');
  if (root) root.addEventListener("zsa-sy:request-data", event => event.detail.receive(api));
}());
