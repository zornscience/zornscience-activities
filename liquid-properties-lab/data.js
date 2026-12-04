(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lesson Propiedades debidas a las fuerzas
  // intermoleculares: FIM, puente de hidrógeno, fuerzas de dispersión de London, dipolo-dipolo, cohesión, tensión
  // superficial, evaporación, rapidez de evaporación, volátil, "lo semejante disuelve a lo semejante", no polar,
  // acetona, alcohol isopropílico, aceite mineral, moneda, punto de ebullición, capa (una capa / dos capas), papel
  // filtro, sensor de temperatura, gotero, tubo de ensayo, inflamable, lentes de seguridad, banco de palabras,
  // afirmación, evidencia y razonamiento, número de ensayo. New terms (cúpula, se derrama, colorante vegetal, tapón,
  // agitar, descenso de temperatura, temperatura más baja, la serie de los alcoholes) are in SPANISH_TERMS.md with
  // their sources. Numbers keep the decimal point; units stay as written (°C, s, mL).
  const es = {
    // Page, header and dialogs
    "Properties of Liquids Lab": "Laboratorio de propiedades de los líquidos",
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
    "Compare water, acetone, isopropyl alcohol and mineral oil, then a series of alcohols. Use intermolecular forces (IMFs) to explain what you see.":
      "Compara el agua, la acetona, el alcohol isopropílico y el aceite mineral, y luego una serie de alcoholes. Usa las fuerzas intermoleculares (FIM) para explicar lo que observas.",
    "Part 1: Count how many drops of each liquid fit on a penny.": "Parte 1: Cuenta cuántas gotas de cada líquido caben sobre una moneda.",
    "Part 2: Measure how much each liquid cools a temperature probe as it evaporates.": "Parte 2: Mide cuánto enfría cada líquido un sensor de temperatura al evaporarse.",
    "Part 3: Mix acetone, isopropyl alcohol and mineral oil with water.": "Parte 3: Mezcla la acetona, el alcohol isopropílico y el aceite mineral con agua.",
    "Part 4: Run the evaporation test on methanol, ethanol, 1-propanol and 1-butanol.": "Parte 4: Haz la prueba de evaporación con el metanol, el etanol, el 1-propanol y el 1-butanol.",
    "Part 5: Build a claim, evidence and reasoning for each comparison, using IMFs.": "Parte 5: Arma una afirmación, evidencia y razonamiento para cada comparación con las FIM.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same results.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos resultados.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "The numbers are made up to show the real order. Real drop counts depend on the dropper, the penny and how gently the drops are added. Real temperature drops depend on the air in the room and how wet the paper is.":
      "Los números son inventados para mostrar el orden real. El número real de gotas depende del gotero, de la moneda y de qué tan suave se agregan las gotas. El descenso real de temperatura depende del aire del salón y de qué tan mojado está el papel.",
    "Evaporation takes energy. Molecules that escape from the wet filter paper carry energy away, so the probe cools. A liquid that evaporates faster cools the probe more. When the paper dries, the probe warms back up.":
      "La evaporación necesita energía. Las moléculas que escapan del papel filtro mojado se llevan energía, así que el sensor se enfría. Un líquido que se evapora más rápido enfría más el sensor. Cuando el papel se seca, el sensor se vuelve a calentar.",
    "Mineral oil is a mixture of very long molecules with only carbon and hydrogen, about 15 to 40 carbon atoms each. It is nonpolar, with only London dispersion forces, but its molecules are so big that those forces add up. It boils above 300 °C and barely evaporates. On the penny it spreads out flat over the copper, so it runs off after only a few drops.":
      "El aceite mineral es una mezcla de moléculas muy largas que solo tienen carbono e hidrógeno, con unos 15 a 40 átomos de carbono cada una. Es no polar y solo tiene fuerzas de dispersión de London, pero sus moléculas son tan grandes que esas fuerzas se suman. Hierve arriba de 300 °C y casi no se evapora. Sobre la moneda se extiende y queda plano sobre el cobre, así que se derrama después de solo unas cuantas gotas.",
    "Water is dyed with blue food coloring in the mixing test so the layers are easy to see. The dye stays with the water.":
      "En la prueba de mezcla, el agua se tiñe con colorante vegetal azul para que las capas se vean fácilmente. El colorante se queda con el agua.",
    "The animation is sped up. Each run comes from a run number (a seed), so the same run number always gives the same results.":
      "La animación va acelerada. Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da los mismos resultados.",
    "All activities": "Todas las actividades",

    // Liquids. Lowercase names are used inside sentences, so the Spanish carries the article.
    "water": "el agua",
    "acetone": "la acetona",
    "isopropyl alcohol": "el alcohol isopropílico",
    "mineral oil": "el aceite mineral",
    "methanol": "el metanol",
    "ethanol": "el etanol",
    "1-propanol": "el 1-propanol",
    "1-butanol": "el 1-butanol",
    "Water": "Agua",
    "Acetone": "Acetona",
    "Isopropyl alcohol": "Alcohol isopropílico",
    "Mineral oil": "Aceite mineral",
    "Methanol": "Metanol",
    "Ethanol": "Etanol",
    "1-Propanol": "1-Propanol",
    "1-Butanol": "1-Butanol",
    "hydrogen bonding": "puentes de hidrógeno",
    "dipole-dipole": "dipolo-dipolo",
    "London dispersion only": "solo dispersión de London",

    // What students see
    "Builds a tall, rounded dome above the penny.": "Forma una cúpula alta y redondeada sobre la moneda.",
    "The dome bulges past the edge before it spills.": "La cúpula sobresale del borde antes de que se derrame.",
    "Spreads out across the penny right away.": "Se extiende sobre la moneda de inmediato.",
    "Makes a low, flat dome, then spills.": "Forma una cúpula baja y plana, y luego se derrama.",
    "Some of it evaporates while you add drops.": "Una parte se evapora mientras agregas gotas.",
    "Spreads out across the penny.": "Se extiende sobre la moneda.",
    "Makes a low dome, then spills.": "Forma una cúpula baja y luego se derrama.",
    "Spreads out flat over the whole penny.": "Se extiende y queda plano sobre toda la moneda.",
    "Runs off the edge after only a few drops.": "Se derrama por el borde después de solo unas cuantas gotas.",
    "One clear blue layer.": "Una sola capa azul transparente.",
    "The acetone and the water mix completely.": "La acetona y el agua se mezclan por completo.",
    "The isopropyl alcohol and the water mix completely.": "El alcohol isopropílico y el agua se mezclan por completo.",
    "Two layers: clear mineral oil on top of the blue water.": "Dos capas: aceite mineral transparente arriba del agua azul.",
    "Shaking breaks the oil into droplets, but they rise and join again.": "Al agitar, el aceite se rompe en gotitas, pero suben y se vuelven a juntar.",
    "Tall, rounded dome": "Cúpula alta y redondeada",
    "Low, flat dome; some evaporates": "Cúpula baja y plana; una parte se evapora",
    "Low dome": "Cúpula baja",
    "Spreads out flat": "Se extiende y queda plano",
    "Mixes: one layer": "Se mezcla: una capa",
    "Does not mix: two layers, oil on top": "No se mezcla: dos capas, el aceite arriba",
    "The temperature barely changes.": "La temperatura casi no cambia.",
    "Mineral oil hardly evaporates at all.": "El aceite mineral casi no se evapora.",
    "The temperature drops fast, then rises again.": "La temperatura baja rápido y luego vuelve a subir.",
    "The filter paper dries before the 4 minutes are up.": "El papel filtro se seca antes de que pasen los 4 minutos.",
    "The temperature drops slowly for all 4 minutes.": "La temperatura baja despacio durante los 4 minutos.",
    "The filter paper is still damp at the end.": "Al final, el papel filtro sigue húmedo.",

    // Trials and results
    "Adding drops of {liquid} to the penny, one at a time.": "Agregando gotas de {liquid} a la moneda, una por una.",
    "Adding {liquid} to the blue water, then shaking.": "Agregando {liquid} al agua azul y agitando.",
    "The probe is out of the {liquid}. Recording the temperature for 4 minutes.": "El sensor ya salió de {liquid}. Registrando la temperatura durante 4 minutos.",
    "{Liquid}: {n} drops on the penny before it spilled.": "{Liquid}: {n} gotas sobre la moneda antes de que se derramara.",
    "{Liquid} and water. {result}.": "{Liquid} y agua. {result}.",
    "{Liquid}: the temperature fell from {start} to {low}, a drop of {drop}.": "{Liquid}: la temperatura bajó de {start} a {low}, un descenso de {drop}.",
    "All the trials in this part are done.": "Ya terminaste todas las pruebas de esta parte.",

    // Run bar and track
    "Run number {n}": "Número de ensayo {n}",
    "Room temperature: {temp}. Every liquid starts at room temperature.": "Temperatura ambiente: {temp}. Todos los líquidos empiezan a temperatura ambiente.",
    "A new run gives new results and clears your trials and answers. Start a new run?": "Un ensayo nuevo da resultados nuevos y borra tus pruebas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. The results are new, and your trials and answers are cleared.": "Ensayo nuevo. Los resultados son nuevos y se borraron tus pruebas y respuestas.",
    "Drops on a penny": "Gotas sobre una moneda",
    "Evaporation": "Evaporación",
    "Mixing with water": "Mezcla con agua",
    "The alcohol series": "La serie de los alcoholes",
    "Explain it": "Explícalo",
    "(done)": "(completada)",
    "Part {n} of 5": "Parte {n} de 5",

    // Drawings
    "A penny on the bench with a dropper of {liquid} above it.": "Una moneda sobre la mesa con un gotero de {liquid} encima.",
    "No drops yet.": "Todavía no hay gotas.",
    "The penny held {n} drops. The next drop spilled over the edge.": "La moneda sostuvo {n} gotas. La siguiente gota se derramó por el borde.",
    "{n} drops so far.": "{n} gotas hasta ahora.",
    "Probe": "Sensor",
    "Filter paper": "Papel filtro",
    "Time (s)": "Tiempo (s)",
    "Temperature (°C)": "Temperatura (°C)",
    "A temperature probe wrapped in filter paper hangs over the edge of the bench. Next to it is a graph of temperature against time.":
      "Un sensor de temperatura envuelto en papel filtro sobresale del borde de la mesa. Junto a él hay una gráfica de la temperatura contra el tiempo.",
    "The paper is soaked in {liquid}. The probe reads {temp}.": "El papel está empapado de {liquid}. El sensor marca {temp}.",
    "{Liquid}: after {time} s the probe reads {temp}. The lowest so far is {low}.": "{Liquid}: después de {time} s, el sensor marca {temp}. La más baja hasta ahora es {low}.",
    "Water + {liquid}": "Agua + {liquid}",
    "A test tube with 5 mL of water dyed with blue food coloring.": "Un tubo de ensayo con 5 mL de agua teñida con colorante vegetal azul.",
    "5 mL of {liquid} is ready to add.": "Hay 5 mL de {liquid} listos para agregar.",
    "The stoppered tube is being shaken.": "El tubo tapado se está agitando.",
    "There are two layers: clear mineral oil floats on top of the blue water.": "Hay dos capas: el aceite mineral transparente flota arriba del agua azul.",
    "There is one clear blue layer: the {liquid} and the water mixed.": "Hay una sola capa azul transparente: {liquid} y el agua se mezclaron.",

    // Bench and tables
    "Your results": "Tus resultados",
    "Drops on the penny": "Gotas sobre la moneda",
    "Probe temperature": "Temperatura del sensor",
    "The animation is sped up. The clock shows the real lab time.": "La animación va acelerada. El reloj muestra el tiempo real del laboratorio.",
    "Evaporation results": "Resultados de la evaporación",
    "Alcohol series results": "Resultados de la serie de los alcoholes",
    "Penny results": "Resultados de la moneda",
    "Liquid": "Líquido",
    "What you saw": "Lo que observaste",
    "Not done yet": "Todavía no",
    "Start (°C)": "Inicial (°C)",
    "Lowest (°C)": "Más baja (°C)",
    "Temperature drop, ΔT (°C)": "Descenso de temperatura, ΔT (°C)",
    "Mixing results": "Resultados de la mezcla",
    "Mixed with water": "Mezclado con agua",
    "The molecules": "Las moléculas",
    "Formula": "Fórmula",
    "Polar?": "¿Polar?",
    "Strongest IMF": "FIM más fuerte",
    "Electrons": "Electrones",
    "Boiling point (°C)": "Punto de ebullición (°C)",
    "to": "a",
    "Yes": "Sí",
    "No": "No",
    "above 300": "arriba de 300",

    // Task card
    "Done. The result is in the table.": "Lista. El resultado está en la tabla.",
    "Not done yet.": "Todavía no.",
    "Add drops of {liquid} to the penny": "Agrega gotas de {liquid} a la moneda",
    "Soak the probe in {liquid} and start": "Moja el sensor en {liquid} y empieza",
    "Add the {liquid}, stopper and shake": "Agrega {liquid}, tapa el tubo y agita",
    "Running. Please wait.": "En curso. Espera, por favor.",
    "Watch it again": "Verlo otra vez",
    "Go on to {part}": "Seguir con {part}",
    "Cohesion is how strongly the molecules of a liquid attract each other. Add drops of each liquid to a clean, dry penny, one at a time, and count how many it holds before the liquid spills over the edge.":
      "La cohesión es qué tan fuerte se atraen entre sí las moléculas de un líquido. Agrega gotas de cada líquido a una moneda limpia y seca, una por una, y cuenta cuántas sostiene antes de que el líquido se derrame por el borde.",
    "Safety: acetone and isopropyl alcohol are flammable. Keep them away from flames, and wear goggles.":
      "Seguridad: la acetona y el alcohol isopropílico son inflamables. Mantenlos lejos de las flamas y usa lentes de seguridad.",
    "All four liquids are done. Compare the drop counts in the table.": "Ya terminaste los cuatro líquidos. Compara el número de gotas en la tabla.",
    "Evaporation takes energy, so a wet probe cools as the liquid evaporates. The faster a liquid evaporates, the more the temperature drops. Soak the filter paper on the probe in each liquid, take it out and record the temperature for 4 minutes.":
      "La evaporación necesita energía, así que un sensor mojado se enfría mientras el líquido se evapora. Entre más rápido se evapora un líquido, más baja la temperatura. Moja el papel filtro del sensor en cada líquido, sácalo y registra la temperatura durante 4 minutos.",
    "All four alcohols have an O-H group, and each one has one more carbon than the one before it. Run each one in the same evaporation test.":
      "Los cuatro alcoholes tienen un grupo O-H, y cada uno tiene un carbono más que el anterior. Haz la misma prueba de evaporación con cada uno.",
    "Temperature drop, ΔT = start temperature − lowest temperature.": "Descenso de temperatura, ΔT = temperatura inicial − temperatura más baja.",
    "All four liquids are done. A bigger temperature drop means faster evaporation. Which liquid evaporated fastest, and which barely evaporated?":
      "Ya terminaste los cuatro líquidos. Un descenso de temperatura mayor significa una evaporación más rápida. ¿Qué líquido se evaporó más rápido y cuál casi no se evaporó?",
    "All four alcohols can form hydrogen bonds. What changes from methanol to 1-butanol?": "Los cuatro alcoholes pueden formar puentes de hidrógeno. ¿Qué cambia del metanol al 1-butanol?",
    "The molecules get bigger, with more electrons, so their London dispersion forces get stronger.": "Las moléculas se hacen más grandes, con más electrones, así que sus fuerzas de dispersión de London se hacen más fuertes.",
    "The bigger alcohols lose their hydrogen bonding.": "Los alcoholes más grandes pierden sus puentes de hidrógeno.",
    "The molecules get smaller, so they pack closer together.": "Las moléculas se hacen más pequeñas, así que quedan más juntas.",
    "The bigger alcohols become ionic.": "Los alcoholes más grandes se vuelven iónicos.",
    "Pick one answer.": "Elige una respuesta.",
    "The alcohol with the biggest molecules evaporated the slowest. Now explain your results.": "El alcohol con las moléculas más grandes se evaporó más despacio. Ahora explica tus resultados.",
    "Right. Every alcohol has one O-H group, so the hydrogen bonding is about the same. Each CH2 adds 8 electrons, so the London dispersion forces get stronger and the alcohol evaporates more slowly.":
      "Correcto. Cada alcohol tiene un grupo O-H, así que los puentes de hidrógeno son más o menos iguales. Cada CH2 agrega 8 electrones, así que las fuerzas de dispersión de London se hacen más fuertes y el alcohol se evapora más despacio.",
    "Every alcohol in the series has an O-H group, so every one can form hydrogen bonds.": "Cada alcohol de la serie tiene un grupo O-H, así que todos pueden formar puentes de hidrógeno.",
    "Check the table: the formulas get longer and the number of electrons goes up from 18 to 42.": "Revisa la tabla: las fórmulas se hacen más largas y el número de electrones sube de 18 a 42.",
    "Alcohols are molecular compounds. There are no ions in them.": "Los alcoholes son compuestos moleculares. No tienen iones.",
    "Add 5 mL of each liquid to 5 mL of water dyed with blue food coloring. Stopper the tube, shake it and let it stand. Does it make one layer or two?":
      "Agrega 5 mL de cada líquido a 5 mL de agua teñida con colorante vegetal azul. Tapa el tubo, agítalo y déjalo reposar. ¿Se forma una capa o dos?",
    "Why does mineral oil make its own layer instead of mixing with water?": "¿Por qué el aceite mineral forma su propia capa en lugar de mezclarse con el agua?",
    "Mineral oil is nonpolar. Water molecules attract each other much more than they attract the oil, so the oil is pushed out.":
      "El aceite mineral es no polar. Las moléculas de agua se atraen entre sí mucho más de lo que atraen al aceite, así que el aceite es desplazado.",
    "Mineral oil molecules are too heavy to mix.": "Las moléculas del aceite mineral son demasiado pesadas para mezclarse.",
    "Mineral oil is polar, and polar liquids do not mix with water.": "El aceite mineral es polar, y los líquidos polares no se mezclan con el agua.",
    "It needs more shaking. Given time, it would mix.": "Le falta agitarlo más. Con tiempo, se mezclaría.",
    "Like dissolves like: acetone and isopropyl alcohol are polar and mix with water. Mineral oil is nonpolar and does not.":
      "Lo semejante disuelve a lo semejante: la acetona y el alcohol isopropílico son polares y se mezclan con el agua. El aceite mineral es no polar y no se mezcla.",
    "Right. Like dissolves like. Acetone and isopropyl alcohol are polar, so they mix with water. Nonpolar mineral oil is pushed out and floats on top.":
      "Correcto. Lo semejante disuelve a lo semejante. La acetona y el alcohol isopropílico son polares, así que se mezclan con el agua. El aceite mineral, que es no polar, es desplazado y flota arriba.",
    "The oil floats on top, so it is less dense than water. Mixing depends on polarity, not on how heavy the molecules are.":
      "El aceite flota arriba, así que es menos denso que el agua. Que se mezclen depende de la polaridad, no de qué tan pesadas son las moléculas.",
    "Mineral oil has only carbon and hydrogen, so it is nonpolar. Polar liquids such as acetone did mix with water.":
      "El aceite mineral solo tiene carbono e hidrógeno, así que es no polar. Los líquidos polares, como la acetona, sí se mezclaron con el agua.",
    "The droplets join again every time. Mineral oil and water never mix, however long you wait.":
      "Las gotitas se vuelven a juntar cada vez. El aceite mineral y el agua nunca se mezclan, por mucho que esperes.",
    "Check": "Comprobar",

    // Part 5: claim, evidence and reasoning
    "Water and acetone": "El agua y la acetona",
    "Water has {dir} IMFs than acetone.": "El agua tiene FIM {dir} que la acetona.",
    "stronger": "más fuertes",
    "weaker": "más débiles",
    "about the same": "más o menos iguales",
    "On the penny, {more} held more drops ({moreDrops}). In the evaporation test, {cooled} cooled more ({cooledDrop}), so it evaporated faster.":
      "Sobre la moneda, {more} sostuvo más gotas ({moreDrops}). En la prueba de evaporación, {cooled} enfrió más el sensor ({cooledDrop}), así que se evaporó más rápido.",
    "Water molecules attract each other by {water}, but acetone's strongest IMF is {acetone}, because its H atoms are bonded to carbon. Stronger IMFs hold the molecules together, so the liquid has {cohesion} cohesion and evaporates {speed}.":
      "Las moléculas de agua se atraen entre sí por {water}, pero la FIM más fuerte de la acetona es {acetone}, porque sus átomos de H están unidos al carbono. Las FIM más fuertes mantienen unidas las moléculas, así que el líquido tiene {cohesion} cohesión y se evapora {speed}.",
    "more": "más",
    "less": "menos",
    "more slowly": "más despacio",
    "faster": "más rápido",
    "Going from methanol to 1-butanol, the evaporation rate {dir}.": "Del metanol al 1-butanol, la rapidez de evaporación {dir}.",
    "increases": "aumenta",
    "decreases": "disminuye",
    "stays the same": "se queda igual",
    "In the evaporation test, {fast} cooled the probe the most ({fastDrop}) and {slow} cooled it the least ({slowDrop}).":
      "En la prueba de evaporación, {fast} enfrió más el sensor ({fastDrop}) y {slow} lo enfrió menos ({slowDrop}).",
    "All four alcohols have an O-H group, so all four form {imf}. Each one is longer, with more electrons, so its London dispersion forces are {ldf}. Stronger IMFs make the alcohol evaporate {speed}.":
      "Los cuatro alcoholes tienen un grupo O-H, así que los cuatro forman {imf}. Cada uno es más largo, con más electrones, así que sus fuerzas de dispersión de London son {ldf}. Las FIM más fuertes hacen que el alcohol se evapore {speed}.",
    "hydrogen bonds": "puentes de hidrógeno",
    "only dipole-dipole forces": "solo fuerzas dipolo-dipolo",
    "only London dispersion forces": "solo fuerzas de dispersión de London",
    "Word bank: change": "Banco de palabras: cambio",
    "Word bank: more drops": "Banco de palabras: más gotas",
    "Word bank: cooled more": "Banco de palabras: enfrió más",
    "Word bank: cooled the most": "Banco de palabras: el que más enfrió",
    "Word bank: cooled the least": "Banco de palabras: el que menos enfrió",
    "Word bank: IMF in water": "Banco de palabras: FIM en el agua",
    "Word bank: IMF in acetone": "Banco de palabras: FIM en la acetona",
    "Word bank: cohesion": "Banco de palabras: cohesión",
    "Word bank: evaporation": "Banco de palabras: evaporación",
    "Word bank: IMF": "Banco de palabras: FIM",
    "Word bank: London dispersion forces": "Banco de palabras: fuerzas de dispersión de London",
    "{n} drops": "{n} gotas",
    "Water has H bonded to O, so its strongest IMF is hydrogen bonding.": "El agua tiene H unido a O, así que su FIM más fuerte es el puente de hidrógeno.",
    "Acetone is polar, but its H atoms are bonded to C, not to N, O or F. So its strongest IMF is dipole-dipole.":
      "La acetona es polar, pero sus átomos de H están unidos a C, no a N, O ni F. Por eso su FIM más fuerte es dipolo-dipolo.",
    "Stronger IMFs pull the molecules together more, so there is more cohesion.": "Las FIM más fuertes juntan más las moléculas, así que hay más cohesión.",
    "Stronger IMFs make it harder for molecules to escape, so the liquid evaporates more slowly.": "Con FIM más fuertes es más difícil que las moléculas escapen, así que el líquido se evapora más despacio.",
    "Every alcohol has an O-H group, so every one can form hydrogen bonds.": "Cada alcohol tiene un grupo O-H, así que todos pueden formar puentes de hidrógeno.",
    "More electrons means stronger London dispersion forces.": "Más electrones significan fuerzas de dispersión de London más fuertes.",
    "Stronger IMFs make it harder for molecules to escape, so evaporation is slower.": "Con FIM más fuertes es más difícil que las moléculas escapen, así que la evaporación es más lenta.",
    "Choose a word for your claim.": "Elige una palabra para tu afirmación.",
    "Look at your results. More drops on the penny and a slower evaporation both mean stronger IMFs.": "Revisa tus resultados. Más gotas sobre la moneda y una evaporación más lenta significan FIM más fuertes.",
    "Look at your results. A bigger temperature drop means faster evaporation.": "Revisa tus resultados. Un descenso de temperatura mayor significa una evaporación más rápida.",
    "Run water and acetone in parts 1 and 2 first, then choose from your results.": "Primero prueba el agua y la acetona en las partes 1 y 2, y luego elige con tus resultados.",
    "Run all four alcohols in part 4 first, then choose from your results.": "Primero prueba los cuatro alcoholes en la parte 4, y luego elige con tus resultados.",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Check your results tables: which number is bigger?": "Revisa tus tablas de resultados: ¿qué número es mayor?",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está bien fundamentada.",
    "Some sentences need work. Read the notes, change a word and check again.": "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Build two explanations. Tap a word in each word bank to fill the blanks, then check. Use your results and the table of molecules.":
      "Arma dos explicaciones. Toca una palabra de cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados y la tabla de las moléculas.",
    "Stronger IMFs hold molecules together: more drops on a penny, slower evaporation and a higher boiling point. When two liquids have the same strongest IMF, the bigger molecule, with more electrons, has the stronger IMFs.":
      "Las FIM más fuertes mantienen unidas las moléculas: más gotas sobre una moneda, una evaporación más lenta y un punto de ebullición más alto. Cuando dos líquidos tienen la misma FIM más fuerte, la molécula más grande, con más electrones, tiene las FIM más fuertes.",
    "Mineral oil is the surprise: it has only London dispersion forces, yet it barely evaporates. Its molecules are huge, with 15 to 40 carbon atoms, so their London dispersion forces add up.":
      "El aceite mineral es la sorpresa: solo tiene fuerzas de dispersión de London, pero casi no se evapora. Sus moléculas son enormes, con 15 a 40 átomos de carbono, así que sus fuerzas de dispersión de London se suman.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.":
      "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Abajo puedes copiar tus datos.",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Room temperature": "Temperatura ambiente",
    "drops on the penny": "gotas sobre la moneda",
    "temperature drop": "descenso de temperatura",
    "mixed with water": "mezclado con agua",
    "Open this run": "Abrir este ensayo",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",

    // Shared Copy my data panel (shared/zsa-labkit.js)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",

    // Lab check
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
    "Water and acetone on the penny": "El agua y la acetona sobre la moneda",
    "Count the drops of water and of acetone that fit on the penny. Which statement fits your results?":
      "Cuenta las gotas de agua y de acetona que caben sobre la moneda. ¿Qué enunciado concuerda con tus resultados?",
    "Water held more drops ({waterDrops} to {acetoneDrops}), because hydrogen bonds give water more cohesion.":
      "El agua sostuvo más gotas ({waterDrops} contra {acetoneDrops}), porque los puentes de hidrógeno le dan más cohesión.",
    "Acetone held more drops, because its molecules are heavier than water molecules.": "La acetona sostuvo más gotas, porque sus moléculas son más pesadas que las del agua.",
    "Water held more drops ({waterDrops} to {acetoneDrops}), because water molecules are heavier.":
      "El agua sostuvo más gotas ({waterDrops} contra {acetoneDrops}), porque las moléculas de agua son más pesadas.",
    "Both held about the same number of drops, because both liquids are polar.": "Las dos sostuvieron más o menos el mismo número de gotas, porque los dos líquidos son polares.",
    "Check your counts: water held {waterDrops} drops and acetone {acetoneDrops}.": "Revisa tus conteos: el agua sostuvo {waterDrops} gotas y la acetona {acetoneDrops}.",
    "A water molecule (18 g/mol) is lighter than an acetone molecule (58 g/mol). The difference comes from hydrogen bonding.":
      "Una molécula de agua (18 g/mol) es más ligera que una de acetona (58 g/mol). La diferencia viene de los puentes de hidrógeno.",
    "The counts are very different: {waterDrops} and {acetoneDrops}. Both are polar, but only water has hydrogen bonding.":
      "Los conteos son muy diferentes: {waterDrops} y {acetoneDrops}. Los dos son polares, pero solo el agua tiene puentes de hidrógeno.",
    "Water held {waterDrops} drops and acetone {acetoneDrops}. Hydrogen bonds pull water molecules together strongly, so water has more cohesion and builds a taller dome.":
      "El agua sostuvo {waterDrops} gotas y la acetona {acetoneDrops}. Los puentes de hidrógeno juntan con fuerza las moléculas de agua, así que el agua tiene más cohesión y forma una cúpula más alta.",
    "Evaporation of water and acetone": "Evaporación del agua y la acetona",
    "Run water and acetone in the evaporation test. Which liquid evaporated faster, and why?": "Haz la prueba de evaporación con el agua y la acetona. ¿Qué líquido se evaporó más rápido y por qué?",
    "Acetone (a drop of {acetone}), because its strongest IMF is dipole-dipole, weaker than the hydrogen bonding in water.":
      "La acetona (un descenso de {acetone}), porque su FIM más fuerte es dipolo-dipolo, más débil que los puentes de hidrógeno del agua.",
    "Water (a drop of {water}), because it has the strongest IMFs.": "El agua (un descenso de {water}), porque tiene las FIM más fuertes.",
    "Water, because a bigger temperature drop means slower evaporation.": "El agua, porque un descenso de temperatura mayor significa una evaporación más lenta.",
    "Acetone, because its molecules are heavier than water molecules.": "La acetona, porque sus moléculas son más pesadas que las del agua.",
    "Stronger IMFs make evaporation slower, not faster. Water's drop was the smaller one: {water}.": "Las FIM más fuertes hacen la evaporación más lenta, no más rápida. El descenso del agua fue el menor: {water}.",
    "A bigger temperature drop means faster evaporation: the liquid carried more energy away from the probe.": "Un descenso de temperatura mayor significa una evaporación más rápida: el líquido se llevó más energía del sensor.",
    "Heavier molecules usually evaporate more slowly. Acetone evaporates fast because it has no hydrogen bonding.": "Las moléculas más pesadas suelen evaporarse más despacio. La acetona se evapora rápido porque no tiene puentes de hidrógeno.",
    "Acetone cooled the probe by {acetone} and water by {water}. Acetone's H atoms are bonded to carbon, so it has no hydrogen bonding. Weaker IMFs let its molecules escape faster.":
      "La acetona enfrió el sensor {acetone} y el agua {water}. Los átomos de H de la acetona están unidos al carbono, así que no tiene puentes de hidrógeno. Con FIM más débiles, sus moléculas escapan más rápido.",
    "Like dissolves like": "Lo semejante disuelve a lo semejante",
    "Mix acetone, isopropyl alcohol and mineral oil with the blue water. Which statement fits your results?":
      "Mezcla la acetona, el alcohol isopropílico y el aceite mineral con el agua azul. ¿Qué enunciado concuerda con tus resultados?",
    "Acetone and isopropyl alcohol mix with water because they are polar, like water. Nonpolar mineral oil does not mix.":
      "La acetona y el alcohol isopropílico se mezclan con el agua porque son polares, como el agua. El aceite mineral, que es no polar, no se mezcla.",
    "All three mix, because all three are liquids.": "Los tres se mezclan, porque los tres son líquidos.",
    "Only isopropyl alcohol mixes, because only it can form hydrogen bonds.": "Solo el alcohol isopropílico se mezcla, porque solo él puede formar puentes de hidrógeno.",
    "Mineral oil mixes and acetone does not.": "El aceite mineral se mezcla y la acetona no.",
    "Mineral oil made two layers. Look at the tube again.": "El aceite mineral formó dos capas. Vuelve a ver el tubo.",
    "Acetone mixed too. It is polar, like water.": "La acetona también se mezcló. Es polar, como el agua.",
    "Acetone made one layer and mineral oil made two.": "La acetona formó una capa y el aceite mineral formó dos.",
    "Like dissolves like. Water, acetone and isopropyl alcohol are polar, so they mix. Mineral oil is nonpolar, so it floats on top in its own layer.":
      "Lo semejante disuelve a lo semejante. El agua, la acetona y el alcohol isopropílico son polares, así que se mezclan. El aceite mineral es no polar, así que flota arriba en su propia capa.",
    "Order of the alcohols": "Orden de los alcoholes",
    "Run all four alcohols. Which list goes from the fastest to the slowest evaporation?": "Prueba los cuatro alcoholes. ¿Qué lista va de la evaporación más rápida a la más lenta?",
    "Methanol, ethanol, 1-propanol, 1-butanol": "Metanol, etanol, 1-propanol, 1-butanol",
    "1-Butanol, 1-propanol, ethanol, methanol": "1-butanol, 1-propanol, etanol, metanol",
    "Ethanol, methanol, 1-butanol, 1-propanol": "Etanol, metanol, 1-butanol, 1-propanol",
    "They all evaporate at about the same rate, because they are all alcohols.": "Todos se evaporan más o menos con la misma rapidez, porque todos son alcoholes.",
    "That goes from the smallest temperature drop to the biggest. A bigger drop means faster evaporation.": "Esa lista va del descenso de temperatura menor al mayor. Un descenso mayor significa una evaporación más rápida.",
    "Compare your drops again: methanol {methanol}, ethanol {ethanol}, 1-propanol {propanol}, 1-butanol {butanol}.": "Vuelve a comparar tus descensos: metanol {methanol}, etanol {ethanol}, 1-propanol {propanol}, 1-butanol {butanol}.",
    "Their drops are very different. The same kind of IMF does not mean the same strength.": "Sus descensos son muy diferentes. El mismo tipo de FIM no significa la misma fuerza.",
    "Methanol cooled by {methanol}, ethanol by {ethanol}, 1-propanol by {propanol} and 1-butanol by {butanol}. The biggest drop means the fastest evaporation.":
      "El metanol enfrió {methanol}, el etanol {ethanol}, el 1-propanol {propanol} y el 1-butanol {butanol}. El descenso mayor significa la evaporación más rápida.",
    "Why 1-butanol is slowest": "Por qué el 1-butanol es el más lento",
    "All four alcohols can form hydrogen bonds. Why does 1-butanol evaporate the slowest?": "Los cuatro alcoholes pueden formar puentes de hidrógeno. ¿Por qué el 1-butanol se evapora más despacio?",
    "It has the most electrons (42), so its London dispersion forces are the strongest.": "Tiene más electrones (42), así que sus fuerzas de dispersión de London son las más fuertes.",
    "It has the most O-H groups.": "Tiene más grupos O-H.",
    "It has the lightest molecules.": "Tiene las moléculas más ligeras.",
    "It is ionic, so its particles hold on tighter.": "Es iónico, así que sus partículas se sujetan con más fuerza.",
    "Each of the four alcohols has exactly one O-H group.": "Cada uno de los cuatro alcoholes tiene exactamente un grupo O-H.",
    "1-Butanol has the biggest molecules of the four: 42 electrons and 74.1 g/mol.": "El 1-butanol tiene las moléculas más grandes de los cuatro: 42 electrones y 74.1 g/mol.",
    "All four have one O-H group, so all four form hydrogen bonds. 1-Butanol is the longest molecule, with 42 electrons, so its London dispersion forces are the strongest and it evaporates the slowest.":
      "Los cuatro tienen un grupo O-H, así que los cuatro forman puentes de hidrógeno. El 1-butanol es la molécula más larga, con 42 electrones, así que sus fuerzas de dispersión de London son las más fuertes y se evapora más despacio."
  };
  const copy = Object.freeze({title: "Properties of Liquids Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no result is written here. Each wrong choice is a common mistake. setup is the part and liquid the
  // question needs. The question ids and titles are also the completion code's stat keys and labels (LPLC). The
  // runner shows plain text, so formulas are written as names.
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
      {id: "penny", title: "Water and acetone on the penny", setup: {part: 1, liquid: "water"},
        question: "Count the drops of water and of acetone that fit on the penny. Which statement fits your results?",
        choices: [["right", "Water held more drops ({waterDrops} to {acetoneDrops}), because hydrogen bonds give water more cohesion.", null],
          ["fewer", "Acetone held more drops, because its molecules are heavier than water molecules.", "fewer"],
          ["heavy", "Water held more drops ({waterDrops} to {acetoneDrops}), because water molecules are heavier.", "heavy"],
          ["same", "Both held about the same number of drops, because both liquids are polar.", "same"]],
        feedback: {
          fewer: "Check your counts: water held {waterDrops} drops and acetone {acetoneDrops}.",
          heavy: "A water molecule (18 g/mol) is lighter than an acetone molecule (58 g/mol). The difference comes from hydrogen bonding.",
          same: "The counts are very different: {waterDrops} and {acetoneDrops}. Both are polar, but only water has hydrogen bonding."
        },
        explanation: "Water held {waterDrops} drops and acetone {acetoneDrops}. Hydrogen bonds pull water molecules together strongly, so water has more cohesion and builds a taller dome."},
      {id: "evap", title: "Evaporation of water and acetone", setup: {part: 2, liquid: "acetone"},
        question: "Run water and acetone in the evaporation test. Which liquid evaporated faster, and why?",
        choices: [["right", "Acetone (a drop of {acetone}), because its strongest IMF is dipole-dipole, weaker than the hydrogen bonding in water.", null],
          ["water", "Water (a drop of {water}), because it has the strongest IMFs.", "water"],
          ["bigger", "Water, because a bigger temperature drop means slower evaporation.", "bigger"],
          ["heavy", "Acetone, because its molecules are heavier than water molecules.", "heavy"]],
        feedback: {
          water: "Stronger IMFs make evaporation slower, not faster. Water's drop was the smaller one: {water}.",
          bigger: "A bigger temperature drop means faster evaporation: the liquid carried more energy away from the probe.",
          heavy: "Heavier molecules usually evaporate more slowly. Acetone evaporates fast because it has no hydrogen bonding."
        },
        explanation: "Acetone cooled the probe by {acetone} and water by {water}. Acetone's H atoms are bonded to carbon, so it has no hydrogen bonding. Weaker IMFs let its molecules escape faster."},
      {id: "mix", title: "Like dissolves like", setup: {part: 3, liquid: "oil"},
        question: "Mix acetone, isopropyl alcohol and mineral oil with the blue water. Which statement fits your results?",
        choices: [["right", "Acetone and isopropyl alcohol mix with water because they are polar, like water. Nonpolar mineral oil does not mix.", null],
          ["all", "All three mix, because all three are liquids.", "all"],
          ["ipa", "Only isopropyl alcohol mixes, because only it can form hydrogen bonds.", "ipa"],
          ["flip", "Mineral oil mixes and acetone does not.", "flip"]],
        feedback: {
          all: "Mineral oil made two layers. Look at the tube again.",
          ipa: "Acetone mixed too. It is polar, like water.",
          flip: "Acetone made one layer and mineral oil made two."
        },
        explanation: "Like dissolves like. Water, acetone and isopropyl alcohol are polar, so they mix. Mineral oil is nonpolar, so it floats on top in its own layer."},
      {id: "series", title: "Order of the alcohols", setup: {part: 4, liquid: "methanol"},
        question: "Run all four alcohols. Which list goes from the fastest to the slowest evaporation?",
        choices: [["right", "Methanol, ethanol, 1-propanol, 1-butanol", null],
          ["flipped", "1-Butanol, 1-propanol, ethanol, methanol", "flipped"],
          ["mixed", "Ethanol, methanol, 1-butanol, 1-propanol", "mixed"],
          ["same", "They all evaporate at about the same rate, because they are all alcohols.", "same"]],
        feedback: {
          flipped: "That goes from the smallest temperature drop to the biggest. A bigger drop means faster evaporation.",
          mixed: "Compare your drops again: methanol {methanol}, ethanol {ethanol}, 1-propanol {propanol}, 1-butanol {butanol}.",
          same: "Their drops are very different. The same kind of IMF does not mean the same strength."
        },
        explanation: "Methanol cooled by {methanol}, ethanol by {ethanol}, 1-propanol by {propanol} and 1-butanol by {butanol}. The biggest drop means the fastest evaporation."},
      {id: "size", title: "Why 1-butanol is slowest", setup: {part: 4, liquid: "butanol"},
        question: "All four alcohols can form hydrogen bonds. Why does 1-butanol evaporate the slowest?",
        choices: [["right", "It has the most electrons (42), so its London dispersion forces are the strongest.", null],
          ["hbond", "It has the most O-H groups.", "hbond"],
          ["light", "It has the lightest molecules.", "light"],
          ["ionic", "It is ionic, so its particles hold on tighter.", "ionic"]],
        feedback: {
          hbond: "Each of the four alcohols has exactly one O-H group.",
          light: "1-Butanol has the biggest molecules of the four: 42 electrons and 74.1 g/mol.",
          ionic: "Alcohols are molecular compounds. There are no ions in them."
        },
        explanation: "All four have one O-H group, so all four form hydrogen bonds. 1-Butanol is the longest molecule, with 42 electrons, so its London dispersion forces are the strongest and it evaporates the slowest."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="liquid-properties-lab"]');
  if (root) root.addEventListener("zsa-lq:request-data", event => event.detail.receive(api));
}());
