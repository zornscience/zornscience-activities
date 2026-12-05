(function () {
  "use strict";
  // Gravimetric Analysis: every English string with its Mexican Spanish translation, for ../shared/zsa-i18n.js.
  // English is the default and the fallback. Formulas, numbers, units and decimal points stay exactly as written.
  var root = document.querySelector('[data-zsa-activity="gravimetric-lab"]');
  if (!root) return;
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  var copy = {title:"Gravimetric Analysis", es:{
  // Header, instructions and share
  "Gravimetric Analysis": "Análisis gravimétrico",
  "ZornScience home": "Inicio de ZornScience",
  "Activity links": "Enlaces de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Close instructions": "Cerrar instrucciones",
  "Share a fresh lab. Each visitor starts with a new unknown sample.": "Comparte el laboratorio desde cero. Cada visitante empieza con una muestra desconocida nueva.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "More share options": "Más opciones para compartir",
  "Link copied.": "Enlace copiado.",
  "Link selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Enlace seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo.",
  "Share options opened.": "Se abrieron las opciones para compartir.",
  "Use Copy link or email instead.": "Usa Copiar enlace o el correo electrónico.",
  "Identify an unknown carbonate using precipitation, vacuum filtration, and constant-mass drying.": "Identifica un carbonato desconocido mediante precipitación, filtración al vacío y secado a masa constante.",
  "How to use this lab": "Guía para usar este laboratorio",
  "Follow the action button to work through the original lab procedure. Observe equipment and balance readings as you go. Use your own lab handout if you need to record measurements.": "Sigue el botón de acción para avanzar por el procedimiento original del laboratorio. Observa el equipo y las lecturas de la balanza conforme avanzas. Usa tu propia hoja de trabajo del laboratorio si necesitas registrar mediciones.",
  "Dry and cool a clean crucible. Weigh it, add about 2 g of unknown, then heat, cool, and weigh again.": "Seca y enfría un crisol limpio. Pésalo, agrega unos 2 g de la muestra desconocida y luego calienta, enfría y vuelve a pesar.",
  "Dissolve the sample in 200 mL deionized water. Add 125 mL of 0.200 M CaCl₂ and allow the precipitate to settle overnight.": "Disuelve la muestra en 200 mL de agua desionizada. Agrega 125 mL de CaCl₂ 0.200 M y deja que el precipitado se asiente toda la noche.",
  "Weigh dry filter paper, assemble and wet the Büchner funnel, then decant, transfer, rinse the beaker, and wash the solid three times.": "Pesa el papel filtro seco, arma y moja el embudo Büchner, y luego decanta, transfiere, enjuaga el vaso de precipitados y lava el sólido tres veces.",
  "Dry on a watch glass for 15 minutes, break up the solid, and dry for 5 more minutes. Cool before weighing. Repeat the drying and weighing until two readings agree.": "Seca en un vidrio de reloj durante 15 minutos, rompe el sólido y seca 5 minutos más. Enfría antes de pesar. Repite el secado y la pesada hasta que dos lecturas coincidan.",
  "Wear goggles in a real lab. Calcium chloride can irritate eyes; avoid dust and contact. Use tongs or a hot-vessel gripper and let hot objects cool in a desiccator before weighing. Heating and cooling here take only a few seconds.": "Usa lentes de seguridad en un laboratorio real. El cloruro de calcio puede irritar los ojos; evita el polvo y el contacto. Usa pinzas o un sujetador para recipientes calientes y deja que los objetos calientes se enfríen en un desecador antes de pesarlos. Aquí el calentamiento y el enfriamiento tardan solo unos segundos.",
  "Identify the unknown:": "Identifica la muestra desconocida:",
  "one mole of M₂CO₃ forms one mole of CaCO₃. Use 100.09 g/mol for calcium carbonate. Compare the experimental carbonate molar mass with Li₂CO₃ (73.89), Na₂CO₃ (105.99), and K₂CO₃ (138.21 g/mol).": "un mol de M₂CO₃ forma un mol de CaCO₃. Usa 100.09 g/mol para el carbonato de calcio. Compara la masa molar experimental del carbonato con la de Li₂CO₃ (73.89), Na₂CO₃ (105.99) y K₂CO₃ (138.21 g/mol).",
  // Progress and bench
  "Experiment progress": "Progreso del experimento",
  "Prepare": "Preparación",
  "Precipitate": "Precipitación",
  "Separate": "Separación",
  "Dry & weigh": "Secado y pesada",
  "Interactive laboratory bench": "Mesa de laboratorio interactiva",
  "GRAVIMETRY BENCH": "MESA DE GRAVIMETRÍA",
  "Unknown sample": "Muestra desconocida",
  "Unknown {letter}": "Muestra desconocida {letter}",
  "READY TO PREPARE": "LISTO PARA PREPARAR",
  "PREPARE THE SAMPLE": "PREPARACIÓN DE LA MUESTRA",
  "PRECIPITATE CaCO₃": "PRECIPITACIÓN DE CaCO₃",
  "VACUUM FILTRATION": "FILTRACIÓN AL VACÍO",
  "DRY TO CONSTANT MASS": "SECADO A MASA CONSTANTE",
  "Laboratory equipment": "Equipo de laboratorio",
  "A balance, crucible on a clay triangle above a Bunsen burner, desiccator, reaction beaker, vacuum filtration flask and drying oven.": "Una balanza, un crisol sobre un triángulo de porcelana encima de un mechero Bunsen, un desecador, un vaso de precipitados para la reacción, un matraz de filtración al vacío y un horno de secado.",
  "DRYING OVEN": "HORNO DE SECADO",
  "ANALYTICAL BALANCE": "BALANZA ANALÍTICA",
  "400 mL BEAKER": "VASO DE 400 mL",
  "BÜCHNER VACUUM FILTRATION": "FILTRACIÓN BÜCHNER AL VACÍO",
  "WATCH GLASS": "VIDRIO DE RELOJ",
  "CRUCIBLE TONGS": "PINZAS PARA CRISOL",
  "Clean equipment is ready. Begin by drying the empty crucible.": "El equipo limpio está listo. Empieza por secar el crisol vacío.",
  "LIVE READING · ±0.001 g": "LECTURA EN VIVO · ±0.001 g",
  "Current balance reading": "Lectura actual de la balanza",
  "● Goggles on · Handle hot glassware with tongs": "● Lentes de seguridad puestos · Toma el vidrio caliente con pinzas",
  "Accelerated lab time": "Tiempo de laboratorio acelerado",
  // Control card
  "STEP {n} / {total}": "PASO {n} / {total}",
  "AT THE BENCH": "EN LA MESA",
  "THE SEPARATION": "LA SEPARACIÓN",
  "The carbonate becomes a white solid. The Group 1 ions stay in solution.": "El carbonato se convierte en un sólido blanco. Los iones del grupo 1 se quedan en solución.",
  "In progress…": "En proceso…",
  // Steps: title, detail, action button, time note, observation
  "Prepare the crucible": "Preparación del crisol",
  "A clean crucible can still carry water. Dry it before measuring its empty mass.": "Un crisol limpio todavía puede tener agua. Sécalo antes de medir la masa del crisol vacío.",
  "Dry crucible in oven": "Seca el crisol en el horno",
  "3 minutes in the oven": "3 minutos en el horno",
  "The empty crucible is clean but not yet dry.": "El crisol vacío está limpio, pero todavía no está seco.",
  "Cool in the desiccator": "Enfriamiento en el desecador",
  "Use crucible tongs to move the hot crucible into a dry, enclosed atmosphere.": "Usa las pinzas para crisol para pasar el crisol caliente a un ambiente seco y cerrado.",
  "Cool the crucible": "Enfría el crisol",
  "Cooling is accelerated": "El enfriamiento está acelerado",
  "The crucible is dry and hot. Never weigh a hot vessel.": "El crisol está seco y caliente. Nunca peses un recipiente caliente.",
  "Weigh the empty crucible": "Pesada del crisol vacío",
  "Place the cooled, dry crucible on the analytical balance.": "Coloca el crisol frío y seco en la balanza analítica.",
  "Weigh empty crucible": "Pesa el crisol vacío",
  "Read the balance to 0.001 g": "Lee la balanza hasta 0.001 g",
  "The crucible has cooled to room temperature.": "El crisol ya se enfrió a temperatura ambiente.",
  "Add the unknown": "Adición de la muestra desconocida",
  "Use a dry scoopula to transfer about 2 g of the unknown Group 1 carbonate into the crucible.": "Usa una espátula seca para pasar unos 2 g del carbonato desconocido del grupo 1 al crisol.",
  "Add unknown carbonate": "Agrega el carbonato desconocido",
  "Sample mass is established after drying": "La masa de la muestra se determina después de secarla",
  "The balance shows the mass of the empty crucible.": "La balanza muestra la masa del crisol vacío.",
  "Drive off moisture": "Eliminación de la humedad",
  "Gently heat the crucible on a clay triangle over the Bunsen burner. Hygroscopic samples can absorb water from air.": "Calienta suavemente el crisol sobre un triángulo de porcelana encima del mechero Bunsen. Las muestras higroscópicas pueden absorber agua del aire.",
  "Heat over the burner": "Calienta sobre el mechero",
  "5 minutes of gentle heating": "5 minutos de calentamiento suave",
  "A white carbonate sample sits in the crucible.": "Hay una muestra de carbonato blanco en el crisol.",
  "Cool the dry sample": "Enfriamiento de la muestra seca",
  "Move the crucible with tongs into the desiccator before weighing.": "Pasa el crisol con las pinzas al desecador antes de pesarlo.",
  "Cool in desiccator": "Enfría en el desecador",
  "The burner is off. The crucible and sample are still hot.": "El mechero está apagado. El crisol y la muestra siguen calientes.",
  "Weigh crucible + sample": "Pesada del crisol + muestra",
  "The difference between this reading and the empty crucible mass gives the dry carbonate mass.": "La diferencia entre esta lectura y la masa del crisol vacío da la masa del carbonato seco.",
  "Weigh crucible + carbonate": "Pesa el crisol + carbonato",
  "The sample is now dry and cool": "La muestra ya está seca y fría",
  "The sample is ready for an accurate mass measurement.": "La muestra está lista para una medición exacta de masa.",
  "Make the carbonate solution": "Preparación de la solución de carbonato",
  "Transfer the sample into the 400 mL beaker. Use two 100 mL portions of deionized water, then stir to dissolve.": "Pasa la muestra al vaso de precipitados de 400 mL. Usa dos porciones de 100 mL de agua desionizada y luego agita para disolverla.",
  "Transfer, add water & stir": "Transfiere, agrega agua y agita",
  "200 mL deionized water": "200 mL de agua desionizada",
  "The dry sample can now be transferred quantitatively.": "Ahora la muestra seca se puede transferir de forma cuantitativa.",
  "Form a precipitate": "Formación de un precipitado",
  "Add 125 mL of 0.200 M calcium chloride. Calcium ions bind carbonate ions into insoluble calcium carbonate.": "Agrega 125 mL de cloruro de calcio 0.200 M. Los iones de calcio se unen a los iones carbonato y forman carbonato de calcio insoluble.",
  "Add calcium chloride": "Agrega cloruro de calcio",
  "0.0250 mol CaCl₂, in excess": "0.0250 mol de CaCl₂, en exceso",
  "The carbonate solution is clear and colorless.": "La solución de carbonato es transparente e incolora.",
  "Let the solid settle": "Sedimentación del sólido",
  "Leave the mixture undisturbed overnight so the white precipitate settles to the bottom.": "Deja la mezcla en reposo toda la noche para que el precipitado blanco se asiente en el fondo.",
  "Allow overnight settling": "Deja reposar toda la noche",
  "One night passes in a few seconds": "Una noche pasa en unos segundos",
  "The mixture has turned cloudy with suspended CaCO₃.": "La mezcla se volvió turbia por el CaCO₃ suspendido.",
  "Weigh dry filter paper": "Pesada del papel filtro seco",
  "Measure the dry filter paper by itself before wetting it or collecting any precipitate.": "Mide la masa del papel filtro seco solo, antes de mojarlo o de recoger precipitado.",
  "Weigh filter paper": "Pesa el papel filtro",
  "Dry filter paper only": "Solo el papel filtro seco",
  "A white sediment sits beneath the clear supernatant.": "Hay un sedimento blanco debajo del sobrenadante transparente.",
  "Prepare vacuum filtration": "Preparación de la filtración al vacío",
  "Clamp the side-arm flask, connect the vacuum, fit the Büchner funnel, and seat the paper with a little deionized water.": "Sujeta el matraz Kitasato con una pinza, conecta el vacío, coloca el embudo Büchner y asienta el papel con un poco de agua desionizada.",
  "Assemble & wet the paper": "Arma el equipo y moja el papel",
  "Vacuum on; paper sealed against funnel": "Vacío encendido; papel sellado contra el embudo",
  "The balance shows the mass of dry filter paper.": "La balanza muestra la masa del papel filtro seco.",
  "Decant the clear liquid": "Decantación del líquido transparente",
  "Guide the liquid down a stirring rod into the funnel. Keep the liquid below the funnel rim and leave about 10 mL in the beaker.": "Vierte el líquido en el embudo guiándolo por una varilla de agitación. Mantén el líquido por debajo del borde del embudo y deja unos 10 mL en el vaso de precipitados.",
  "Decant the supernatant": "Decanta el sobrenadante",
  "Pour slowly to avoid splashing": "Vierte despacio para no salpicar",
  "The filter paper is seated in the Büchner funnel.": "El papel filtro está asentado en el embudo Büchner.",
  "Transfer the precipitate": "Transferencia del precipitado",
  "Swirl the remaining liquid to suspend the solid. Transfer it, then rinse the beaker with deionized water into the funnel.": "Agita en círculos el líquido que queda para suspender el sólido. Transfiérelo y luego enjuaga el vaso de precipitados con agua desionizada hacia el embudo.",
  "Swirl, transfer & rinse": "Agita, transfiere y enjuaga",
  "Recover the solid left on the glass": "Recupera el sólido que quedó en el vidrio",
  "Most liquid has passed through; the solid remains in the beaker.": "Casi todo el líquido ya pasó; el sólido sigue en el vaso de precipitados.",
  "Wash the solid: 1 of 3": "Lavado del sólido: 1 de 3",
  "Rinse the collected solid with deionized water to remove soluble salts. Allow the wash to drain.": "Enjuaga el sólido recogido con agua desionizada para eliminar las sales solubles. Deja que el agua de lavado escurra.",
  "First wash": "Primer lavado",
  "Deionized water; vacuum on": "Agua desionizada; vacío encendido",
  "The white CaCO₃ is collected on the filter paper.": "El CaCO₃ blanco quedó recogido en el papel filtro.",
  "Wash the solid: 2 of 3": "Lavado del sólido: 2 de 3",
  "Repeat with fresh deionized water. Dissolved calcium chloride and metal chloride pass into the filtrate.": "Repite con agua desionizada limpia. El cloruro de calcio y el cloruro metálico disueltos pasan al filtrado.",
  "Second wash": "Segundo lavado",
  "The first wash has drained through the solid.": "El primer lavado ya escurrió a través del sólido.",
  "Wash the solid: 3 of 3": "Lavado del sólido: 3 de 3",
  "Give the precipitate a final wash and let the remaining liquid drain.": "Haz un último lavado del precipitado y deja escurrir el líquido restante.",
  "Third wash": "Tercer lavado",
  "The second wash has drained. One rinse remains.": "El segundo lavado ya escurrió. Falta un enjuague.",
  "Begin drying": "Inicio del secado",
  "Switch off the vacuum. Carefully move the filter paper and solid onto a watch glass and place it in the drying oven.": "Apaga el vacío. Pasa con cuidado el papel filtro y el sólido a un vidrio de reloj y colócalo en el horno de secado.",
  "Transfer to oven & dry": "Pasa al horno y seca",
  "15 minutes of drying": "15 minutos de secado",
  "The washed precipitate is wet and would give a high mass.": "El precipitado lavado está húmedo y daría una masa alta.",
  "Break up the solid": "Fragmentación del sólido",
  "Remove the watch glass safely. Use a scoopula to break the CaCO₃ into smaller particles, then return it to the oven.": "Saca el vidrio de reloj con cuidado. Usa una espátula para romper el CaCO₃ en partículas más pequeñas y luego regrésalo al horno.",
  "Break up & dry again": "Rompe y vuelve a secar",
  "5 additional minutes": "5 minutos más",
  "Smaller pieces allow trapped water to escape more easily.": "En pedazos más pequeños, el agua atrapada sale con más facilidad.",
  "Cool and weigh": "Enfriamiento y pesada",
  "Cool before weighing. Transfer only the filter paper and solid to the balance; the watch glass is excluded.": "Enfría antes de pesar. Pasa solo el papel filtro y el sólido a la balanza; el vidrio de reloj no se incluye.",
  "Cool & weigh paper + solid": "Enfría y pesa papel + sólido",
  "First precipitate weighing": "Primera pesada del precipitado",
  "The solid looks dry, but appearance alone cannot confirm it.": "El sólido se ve seco, pero su apariencia por sí sola no lo confirma.",
  "Check for constant mass": "Comprobación de masa constante",
  "Dry for another 5 minutes, cool, and weigh again. A lower reading means water was still present.": "Seca 5 minutos más, enfría y vuelve a pesar. Una lectura menor significa que todavía había agua.",
  "Dry, cool & reweigh": "Seca, enfría y vuelve a pesar",
  "5 minutes in the oven, then cooling": "5 minutos en el horno y luego enfriamiento",
  "The first weighing may still include residual water.": "La primera pesada todavía puede incluir agua residual.",
  "Confirm constant mass": "Confirmación de masa constante",
  "Repeat one more drying, cooling, and weighing cycle. Two consecutive matching readings establish constant mass at this balance resolution.": "Repite un ciclo más de secado, enfriamiento y pesada. Dos lecturas consecutivas iguales establecen la masa constante con la resolución de esta balanza.",
  "Repeat the drying cycle": "Repite el ciclo de secado",
  "The mass decreased as the remaining moisture evaporated.": "La masa disminuyó al evaporarse la humedad restante.",
  "The evidence is ready": "Evidencia lista",
  "The final reading matches the previous reading. The precipitate is dry to constant mass.": "La lectura final coincide con la anterior. El precipitado está seco a masa constante.",
  "Inspect the result": "Revisa el resultado",
  "No measurements are stored": "No se guarda ninguna medición",
  "Two consecutive balance readings agree to 0.001 g.": "Dos lecturas consecutivas de la balanza coinciden hasta 0.001 g.",
  "Constant mass confirmed. Use the balance evidence to identify the unknown.": "Masa constante confirmada. Usa la evidencia de la balanza para identificar la muestra desconocida.",
  "Analysis complete. A dry precipitate, a constant mass, and evidence for your unknown.": "Análisis terminado. Un precipitado seco, una masa constante y evidencia sobre tu muestra desconocida.",
  // Result
  "A mass with a meaning": "Una masa con significado",
  "Dry carbonate: 2.000 g. Subtract the filter paper mass (0.598 g) from the final balance reading to find the CaCO₃ mass. Each mole of CaCO₃ represents one mole of the original carbonate.": "Carbonato seco: 2.000 g. Resta la masa del papel filtro (0.598 g) a la lectura final de la balanza para encontrar la masa de CaCO₃. Cada mol de CaCO₃ representa un mol del carbonato original.",
  "Reveal the unknown": "Revela la muestra desconocida",
  "Sodium carbonate": "Carbonato de sodio",
  "Potassium carbonate": "Carbonato de potasio",
  "{name} ({formula}). The model yields {mass} g CaCO₃; the inferred molar mass is approximately {molar} g/mol.": "{name} ({formula}). El modelo produce {mass} g de CaCO₃; la masa molar deducida es aproximadamente {molar} g/mol.",
  // Model note and footer
  "About this simulation": "Acerca de esta simulación",
  "Based on U6.A2: Gravimetric Analysis of a Metal Carbonate. Equipment is illustrated to resemble real laboratory apparatus. Heating, cooling, filtration, and overnight settling are accelerated; temperatures and timings are procedural targets, not a heat-transfer model. The model assumes quantitative reaction and recovery after three washes. A 2.000 g sodium or potassium carbonate sample reacts with 125 mL of 0.200 M calcium chloride (excess). Lithium carbonate is excluded because its limited solubility makes complete dissolution in 200 mL water unreliable under these conditions. Residual moisture makes the first precipitate weighing too high; repeat drying until the mass is constant. The watch glass is excluded from the filter-paper-plus-solid balance measurement. No student data is recorded or stored.": "Basado en U6.A2: Análisis gravimétrico de un carbonato metálico. El equipo está ilustrado para parecerse a los aparatos reales de laboratorio. El calentamiento, el enfriamiento, la filtración y la sedimentación durante la noche están acelerados; las temperaturas y los tiempos son metas del procedimiento, no un modelo de transferencia de calor. El modelo supone una reacción y una recuperación cuantitativas después de tres lavados. Una muestra de 2.000 g de carbonato de sodio o de potasio reacciona con 125 mL de cloruro de calcio 0.200 M (en exceso). Se excluye el carbonato de litio porque su solubilidad limitada hace que no sea confiable disolverlo por completo en 200 mL de agua en estas condiciones. La humedad residual hace que la primera pesada del precipitado salga demasiado alta; repite el secado hasta que la masa sea constante. El vidrio de reloj no se incluye en la medición del papel filtro más el sólido en la balanza. No se registra ni se guarda ningún dato de los estudiantes.",
  "ZornScience · Gravimetric Analysis · Idealized model for learning ·": "ZornScience · Análisis gravimétrico · Modelo idealizado para aprender ·",
  "Enable JavaScript to use this simulation.": "Activa JavaScript para usar esta simulación.",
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
  "Mass by difference": "Masa por diferencia",
  "Press the action button 3 times and write down the balance reading for the empty crucible. Press it 4 more times (7 in all) and read the balance for crucible + carbonate. What is the mass of the dry carbonate?":
    "Presiona el botón de acción 3 veces y anota la lectura de la balanza del crisol vacío. Presiónalo 4 veces más (7 en total) y lee la balanza con el crisol + carbonato. ¿Cuál es la masa del carbonato seco?",
  "That is the reading for the crucible and the carbonate together. The balance also weighs the crucible, so subtract the empty crucible reading.":
    "Esa es la lectura del crisol y el carbonato juntos. La balanza también pesa el crisol, así que resta la lectura del crisol vacío.",
  "That is the empty crucible from Weigh empty crucible. Subtract it from the crucible + carbonate reading to get the carbonate alone.":
    "Esa es la masa del crisol vacío de Pesa el crisol vacío. Réstala a la lectura del crisol + carbonato para obtener solo el carbonato.",
  "Do not add the two readings. The carbonate is the extra mass, so subtract the empty crucible.":
    "No sumes las dos lecturas. El carbonato es la masa que se agregó, así que resta el crisol vacío.",
  "The balance reads {withSample} g with the carbonate and {empty} g without it. The carbonate is the difference: {withSample} - {empty} = {mass} g.":
    "La balanza marca {withSample} g con el carbonato y {empty} g sin él. El carbonato es la diferencia: {withSample} - {empty} = {mass} g.",
  // Lab check, question 2
  "Constant mass": "Masa constante",
  "Press Cool & weigh paper + solid, then Dry, cool & reweigh. How much mass did the paper and solid lose between the first and second readings?":
    "Presiona Enfría y pesa papel + sólido y luego Seca, enfría y vuelve a pesar. ¿Cuánta masa perdieron el papel y el sólido entre la primera y la segunda lectura?",
  "The two readings are not the same yet. A lower second reading means water was still in the solid. Subtract the second reading from the first.":
    "Las dos lecturas todavía no son iguales. Una segunda lectura menor significa que todavía había agua en el sólido. Resta la segunda lectura a la primera.",
  "That is the second balance reading, not the change. Subtract it from the first reading.":
    "Esa es la segunda lectura de la balanza, no el cambio. Réstala a la primera lectura.",
  "That is the mass of the filter paper. The change is the first reading minus the second reading.":
    "Esa es la masa del papel filtro. El cambio es la primera lectura menos la segunda.",
  "The first weighing was {first} g and the second was {constant} g. The solid lost {water} g of water. A lower reading means water was still present, so you dry and weigh again until two readings in a row agree.":
    "La primera pesada fue de {first} g y la segunda de {constant} g. El sólido perdió {water} g de agua. Una lectura menor significa que todavía había agua, así que secas y vuelves a pesar hasta que dos lecturas seguidas coincidan.",
  // Lab check, question 3
  "Mass of the precipitate": "Masa del precipitado",
  "The dry filter paper has a mass of {paper} g. Press the action button 3 times, until two readings in a row match. What is the mass of CaCO₃?":
    "El papel filtro seco tiene una masa de {paper} g. Presiona el botón de acción 3 veces, hasta que dos lecturas seguidas coincidan. ¿Cuál es la masa de CaCO₃?",
  "That is the paper and solid together. Subtract the mass of the filter paper.":
    "Esa es la masa del papel y el sólido juntos. Resta la masa del papel filtro.",
  "That uses the first weighing, which still had water in it. Use the constant mass, where two readings in a row match.":
    "Eso usa la primera pesada, que todavía tenía agua. Usa la masa constante, cuando dos lecturas seguidas coinciden.",
  "That is the mass of the carbonate you started with. The question asks for the mass of CaCO₃ that formed, so use the final balance reading.":
    "Esa es la masa del carbonato con el que empezaste. La pregunta pide la masa de CaCO₃ que se formó, así que usa la lectura final de la balanza.",
  "Constant mass is reached when two readings in a row match: {constant} g. Take away the filter paper: {constant} - {paper} = {precip} g of CaCO₃.":
    "Se llega a masa constante cuando dos lecturas seguidas coinciden: {constant} g. Quita el papel filtro: {constant} - {paper} = {precip} g de CaCO₃.",
  // Lab check, question 4
  "Moles from the mole ratio": "Moles a partir de la relación molar",
  "The dry filter paper is {paper} g and CaCO₃ is {caco3} g/mol. Press the action button 3 times to reach constant mass. How many moles of carbonate were in the sample? One mole of M₂CO₃ makes one mole of CaCO₃.":
    "El papel filtro seco tiene una masa de {paper} g y la masa molar del CaCO₃ es {caco3} g/mol. Presiona el botón de acción 3 veces para llegar a masa constante. ¿Cuántos moles de carbonato había en la muestra? Un mol de M₂CO₃ forma un mol de CaCO₃.",
  "That uses the paper and solid together. Subtract the filter paper first, then divide by the molar mass.":
    "Eso usa el papel y el sólido juntos. Primero resta el papel filtro y luego divide entre la masa molar.",
  "That divides the carbonate sample mass by the molar mass of CaCO₃. Use the mass of CaCO₃ that formed.":
    "Eso divide la masa de la muestra de carbonato entre la masa molar del CaCO₃. Usa la masa de CaCO₃ que se formó.",
  "The mole ratio is 1 to 1, not 2 to 1. One mole of M₂CO₃ makes one mole of CaCO₃.":
    "La relación molar es 1 a 1, no 2 a 1. Un mol de M₂CO₃ forma un mol de CaCO₃.",
  "CaCO₃ = {constant} - {paper} = {precip} g. Moles of CaCO₃ = {precip} g / {caco3} g/mol = {nCaCO3} mol. The ratio is 1 to 1, so the sample held {nCaCO3} mol of carbonate.":
    "CaCO₃ = {constant} - {paper} = {precip} g. Moles de CaCO₃ = {precip} g / {caco3} g/mol = {nCaCO3} mol. La relación es 1 a 1, así que la muestra tenía {nCaCO3} mol de carbonato.",
  // Lab check, question 5
  "Identify the unknown": "Identifica la muestra desconocida",
  "The dry filter paper is {paper} g, the sample was {sampleMass} g and CaCO₃ is {caco3} g/mol. Press the action button 3 times to reach constant mass. What is the molar mass of the carbonate? Compare it with Li₂CO₃ ({li}), Na₂CO₃ ({na}) and K₂CO₃ ({k} g/mol).":
    "El papel filtro seco tiene una masa de {paper} g, la muestra era de {sampleMass} g y la masa molar del CaCO₃ es {caco3} g/mol. Presiona el botón de acción 3 veces para llegar a masa constante. ¿Cuál es la masa molar del carbonato? Compárala con la de Li₂CO₃ ({li}), Na₂CO₃ ({na}) y K₂CO₃ ({k} g/mol).",
  "That leaves the filter paper in the precipitate mass, so the moles come out too high and the molar mass too low. Subtract the paper.":
    "Eso deja el papel filtro en la masa del precipitado, así que los moles salen demasiado altos y la masa molar demasiado baja. Resta el papel.",
  "That uses the first weighing, which still had {water} g of water. Use the constant mass, where two readings in a row match.":
    "Eso usa la primera pesada, que todavía tenía {water} g de agua. Usa la masa constante, cuando dos lecturas seguidas coinciden.",
  "The mole ratio is 1 to 1. Do not double the moles of CaCO₃.":
    "La relación molar es 1 a 1. No dupliques los moles de CaCO₃.",
  "CaCO₃ = {constant} - {paper} = {precip} g, which is {nCaCO3} mol. Molar mass = {sampleMass} g / {nCaCO3} mol = {mm} g/mol. That matches K₂CO₃ ({k} g/mol), so Unknown B is potassium carbonate.":
    "CaCO₃ = {constant} - {paper} = {precip} g, que son {nCaCO3} mol. Masa molar = {sampleMass} g / {nCaCO3} mol = {mm} g/mol. Coincide con el K₂CO₃ ({k} g/mol), así que la muestra desconocida B es carbonato de potasio."
}};
  if (i18n) i18n.configure(copy);

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (model.js, through the
  // zsa-gv:request-lab event in lab.js) and its balance format, so no answer is written here. Each wrong choice is a
  // common mistake. setup is {unknown: "Na" or "K", step: how many of the 23 steps are already done}. The question ids
  // and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, GRLC).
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
    questions: [
      {id: "mass", title: "Mass by difference", setup: {unknown: "Na", step: 0},
        question: "Press the action button 3 times and write down the balance reading for the empty crucible. Press it 4 more times (7 in all) and read the balance for crucible + carbonate. What is the mass of the dry carbonate?",
        choices: [["right", "{mass} g", null], ["total", "{withSample} g", "total"], ["empty", "{empty} g", "empty"], ["sum", "{sum} g", "sum"]],
        feedback: {
          total: "That is the reading for the crucible and the carbonate together. The balance also weighs the crucible, so subtract the empty crucible reading.",
          empty: "That is the empty crucible from Weigh empty crucible. Subtract it from the crucible + carbonate reading to get the carbonate alone.",
          sum: "Do not add the two readings. The carbonate is the extra mass, so subtract the empty crucible."
        },
        explanation: "The balance reads {withSample} g with the carbonate and {empty} g without it. The carbonate is the difference: {withSample} - {empty} = {mass} g."},
      {id: "constant", title: "Constant mass", setup: {unknown: "Na", step: 19},
        question: "Press Cool & weigh paper + solid, then Dry, cool & reweigh. How much mass did the paper and solid lose between the first and second readings?",
        choices: [["right", "{water} g", null], ["zero", "{zero} g", "zero"], ["second", "{constant} g", "second"], ["paper", "{paper} g", "paper"]],
        feedback: {
          zero: "The two readings are not the same yet. A lower second reading means water was still in the solid. Subtract the second reading from the first.",
          second: "That is the second balance reading, not the change. Subtract it from the first reading.",
          paper: "That is the mass of the filter paper. The change is the first reading minus the second reading."
        },
        explanation: "The first weighing was {first} g and the second was {constant} g. The solid lost {water} g of water. A lower reading means water was still present, so you dry and weigh again until two readings in a row agree."},
      {id: "precip", title: "Mass of the precipitate", setup: {unknown: "Na", step: 19},
        question: "The dry filter paper has a mass of {paper} g. Press the action button 3 times, until two readings in a row match. What is the mass of CaCO₃?",
        choices: [["right", "{precip} g", null], ["withPaper", "{constant} g", "withPaper"], ["first", "{precipFirst} g", "first"], ["sample", "{sampleMass} g", "sample"]],
        feedback: {
          withPaper: "That is the paper and solid together. Subtract the mass of the filter paper.",
          first: "That uses the first weighing, which still had water in it. Use the constant mass, where two readings in a row match.",
          sample: "That is the mass of the carbonate you started with. The question asks for the mass of CaCO₃ that formed, so use the final balance reading."
        },
        explanation: "Constant mass is reached when two readings in a row match: {constant} g. Take away the filter paper: {constant} - {paper} = {precip} g of CaCO₃."},
      {id: "moles", title: "Moles from the mole ratio", setup: {unknown: "Na", step: 19},
        question: "The dry filter paper is {paper} g and CaCO₃ is {caco3} g/mol. Press the action button 3 times to reach constant mass. How many moles of carbonate were in the sample? One mole of M₂CO₃ makes one mole of CaCO₃.",
        choices: [["right", "{nCaCO3} mol", null], ["noPaper", "{nNoPaper} mol", "noPaper"], ["sample", "{nSample} mol", "sample"], ["double", "{nDouble} mol", "double"]],
        feedback: {
          noPaper: "That uses the paper and solid together. Subtract the filter paper first, then divide by the molar mass.",
          sample: "That divides the carbonate sample mass by the molar mass of CaCO₃. Use the mass of CaCO₃ that formed.",
          double: "The mole ratio is 1 to 1, not 2 to 1. One mole of M₂CO₃ makes one mole of CaCO₃."
        },
        explanation: "CaCO₃ = {constant} - {paper} = {precip} g. Moles of CaCO₃ = {precip} g / {caco3} g/mol = {nCaCO3} mol. The ratio is 1 to 1, so the sample held {nCaCO3} mol of carbonate."},
      {id: "identify", title: "Identify the unknown", setup: {unknown: "K", step: 19},
        question: "The dry filter paper is {paper} g, the sample was {sampleMass} g and CaCO₃ is {caco3} g/mol. Press the action button 3 times to reach constant mass. What is the molar mass of the carbonate? Compare it with Li₂CO₃ ({li}), Na₂CO₃ ({na}) and K₂CO₃ ({k} g/mol).",
        choices: [["right", "{mm} g/mol", null], ["noPaper", "{mmNoPaper} g/mol", "noPaper"], ["first", "{mmFirst} g/mol", "first"], ["half", "{mmHalf} g/mol", "half"]],
        feedback: {
          noPaper: "That leaves the filter paper in the precipitate mass, so the moles come out too high and the molar mass too low. Subtract the paper.",
          first: "That uses the first weighing, which still had {water} g of water. Use the constant mass, where two readings in a row match.",
          half: "The mole ratio is 1 to 1. Do not double the moles of CaCO₃."
        },
        explanation: "CaCO₃ = {constant} - {paper} = {precip} g, which is {nCaCO3} mol. Molar mass = {sampleMass} g / {nCaCO3} mol = {mm} g/mol. That matches K₂CO₃ ({k} g/mol), so Unknown B is potassium carbonate."}
    ]
  };
  // The runner gets the check in the page language. Only text with words in it is looked up: a choice such as
  // "{mass} g" or "{mm} g/mol" is a number and a unit, the same in both languages.
  function words(value) { return /[A-Za-z]{2,}/.test(value.replace(/\{\w+\}/g, "").replace(/\b(g\/mol|mol|g)\b/g, "")); }
  function text(value) { return i18n && words(value) ? i18n.text(value) : value; }
  var labels = {};
  Object.keys(check.labels).forEach(function (k) { labels[k] = text(check.labels[k]); });
  var localized = {labels: labels, questions: check.questions.map(function (q) {
    var feedback = {};
    Object.keys(q.feedback).forEach(function (k) { feedback[k] = text(q.feedback[k]); });
    return {id: q.id, title: text(q.title), setup: q.setup, question: text(q.question),
      choices: q.choices.map(function (c) { return [c[0], text(c[1]), c[2]]; }), feedback: feedback, explanation: text(q.explanation)};
  })};
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: localized}); });
}());
