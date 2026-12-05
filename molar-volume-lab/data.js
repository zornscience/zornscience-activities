(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary: volumen molar, TPE, presión de vapor, ley de Dalton,
  // cinta de magnesio, lijar, balanza, vaso de precipitados, soporte universal, pinzas para bureta, menisco, termómetro,
  // porcentaje de error, valor aceptado, número de ensayo. New terms (tubo graduado, espiral de alambre de cobre, tapón
  // con un orificio, recolectado sobre agua, presión barométrica, barómetro, hidrógeno seco, igualar los niveles del
  // agua, burbuja de aire) are in SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units stay as
  // written (g, mL, L, mol, mmHg, K, °C).
  const es = {
    // Page, header and dialogs
    "Molar Volume of Hydrogen Lab": "Laboratorio de volumen molar del hidrógeno",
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
    "Make hydrogen gas from a weighed piece of magnesium ribbon and hydrochloric acid, and collect it over water in a gas measuring tube. Then correct the gas to STP and compare its molar volume with 22.4 L/mol.":
      "Produce gas hidrógeno con un trozo pesado de cinta de magnesio y ácido clorhídrico, y recolecta el gas sobre agua en un tubo graduado. Luego corrige el gas a TPE y compara su volumen molar con 22.4 L/mol.",
    "Part 1: Sand and weigh the magnesium, put it in a copper wire cage, and fill the tube with acid and water.":
      "Parte 1: Lija y pesa el magnesio, ponlo en una espiral de alambre de cobre y llena el tubo con ácido y agua.",
    "Part 2: Turn the tube upside down in water, let the magnesium react, line up the water levels and read the volume of gas.":
      "Parte 2: Voltea el tubo boca abajo en agua, deja que el magnesio reaccione, iguala los niveles del agua y lee el volumen de gas.",
    "Part 3: Read the water temperature and the barometer, and look up the water vapor pressure.":
      "Parte 3: Lee la temperatura del agua y el barómetro, y busca la presión de vapor del agua.",
    "Part 4: Find the moles of hydrogen, the pressure of the dry hydrogen, the volume at STP and the molar volume, and check each one.":
      "Parte 4: Encuentra los moles de hidrógeno, la presión del hidrógeno seco, el volumen a TPE y el volumen molar, y comprueba cada uno.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "Optional: Leave an air bubble in the tube. The molar volume comes out high, and you explain why.":
      "Opcional: Dejar una burbuja de aire en el tubo. El volumen molar sale alto, y tú explicas por qué.",
    "Nothing is graded, saved or sent. The run number lets your teacher open the same numbers.":
      "Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos números.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    "Lab progress": "Progreso del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "Magnesium reacts with hydrochloric acid to make magnesium chloride and hydrogen gas: Mg + 2 HCl → MgCl₂ + H₂. The acid is in excess, so all of the magnesium reacts, and each mole of magnesium makes one mole of hydrogen.":
      "El magnesio reacciona con el ácido clorhídrico y forma cloruro de magnesio y gas hidrógeno: Mg + 2 HCl → MgCl₂ + H₂. El ácido está en exceso, así que todo el magnesio reacciona, y cada mol de magnesio produce un mol de hidrógeno.",
    "The gas in the tube is hydrogen mixed with water vapor. Once the water levels inside and outside the tube match, the gas is at the pressure of the room. Subtracting the water vapor pressure gives the pressure of the hydrogen alone (Dalton's law of partial pressures).":
      "El gas del tubo es hidrógeno mezclado con vapor de agua. Cuando los niveles del agua dentro y fuera del tubo coinciden, el gas está a la presión del salón. Al restar la presión de vapor del agua queda la presión del hidrógeno solo (ley de Dalton de las presiones parciales).",
    "The volume is worked out from the ideal gas molar volume, then changed by up to 1.5%, as small errors do in a real lab: the gas not quite at the water temperature, a reading between the marks, a little hydrogen dissolving in the water. Your molar volume comes out within about 2% of 22.4 L/mol.":
      "El volumen se calcula con el volumen molar del gas ideal y luego cambia hasta 1.5%, como lo hacen los pequeños errores en un laboratorio real: el gas que no está del todo a la temperatura del agua, una lectura entre dos marcas, un poco de hidrógeno que se disuelve en el agua. Tu volumen molar sale a menos de 2% de 22.4 L/mol, más o menos.",
    "Waiting and reacting take a few seconds here instead of many minutes. Each run comes from a run number (a seed), so the same run number always gives the same numbers.":
      "Aquí esperar y reaccionar toma unos segundos en lugar de muchos minutos. Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da los mismos números.",

    // Parts and readings
    "Prepare": "Preparar",
    "Collect the hydrogen": "Recolectar el hidrógeno",
    "Read the conditions": "Leer las condiciones",
    "Find the molar volume": "Encontrar el volumen molar",
    "Mass of magnesium": "Masa del magnesio",
    "Volume of gas collected": "Volumen de gas recolectado",
    "Water temperature": "Temperatura del agua",
    "Barometric pressure": "Presión barométrica",
    "Water vapor pressure": "Presión de vapor del agua",
    "Go on to Find the molar volume.": "Sigue con Encontrar el volumen molar.",

    // The procedure
    "Sanding the magnesium ribbon.": "Lijando la cinta de magnesio.",
    "Wrapping the ribbon in the copper wire cage.": "Enrollando la cinta en la espiral de alambre de cobre.",
    "Filling the gas measuring tube.": "Llenando el tubo graduado.",
    "Turning the tube upside down into the water.": "Volteando el tubo boca abajo dentro del agua.",
    "The acid sinks down to the magnesium. The magnesium fizzes, and bubbles of hydrogen rise to the top of the tube.":
      "El ácido baja hasta el magnesio. El magnesio burbujea, y las burbujas de hidrógeno suben hasta la parte de arriba del tubo.",
    "Waiting for the gas to reach the temperature of the water.": "Esperando a que el gas llegue a la temperatura del agua.",
    "Moving the tube.": "Moviendo el tubo.",
    "{what}: {value}. The reading is in the Data table.": "{what}: {value}. La lectura está en la tabla Datos.",
    "The ribbon is clean and shiny.": "La cinta está limpia y brillante.",
    "The ribbon is in the copper wire cage, hooked to the stopper.": "La cinta está dentro de la espiral de alambre de cobre, enganchada al tapón.",
    "The tube holds the acid with water on top. The water stops a little short of the top, so an air bubble is left.":
      "El tubo tiene el ácido con agua encima. El agua no llega del todo hasta arriba, así que queda una burbuja de aire.",
    "The tube holds the acid with water on top, filled to the very top.": "El tubo tiene el ácido con agua encima, lleno hasta el borde.",
    "The tube is upside down in the beaker of water, clamped to the ring stand.":
      "El tubo está boca abajo en el vaso de precipitados con agua, sujeto al soporte universal.",
    "The magnesium is gone. Hydrogen gas fills the top of the tube.": "El magnesio desapareció. El gas hidrógeno llena la parte de arriba del tubo.",
    "The gas is at the temperature of the water, and the bubbles stuck to the glass have risen.":
      "El gas está a la temperatura del agua, y las burbujas pegadas al vidrio ya subieron.",
    "The water inside the tube is at the same level as the water outside. The gas is now at the pressure of the room.":
      "El agua dentro del tubo está al mismo nivel que el agua de afuera. Ahora el gas está a la presión del salón.",
    "Sand a short piece of magnesium ribbon": "Lija un trozo corto de cinta de magnesio",
    "Weigh the magnesium ribbon": "Pesa la cinta de magnesio",
    "Wrap the ribbon in the copper wire cage and hook it to the stopper": "Enrolla la cinta en la espiral de alambre de cobre y engánchala al tapón",
    "Add 10 mL of acid, then fill the tube with water, stopping short of the top": "Agrega 10 mL de ácido y luego llena el tubo con agua, sin llegar hasta arriba",
    "Add 10 mL of acid, then fill the tube to the very top with water": "Agrega 10 mL de ácido y luego llena el tubo con agua hasta el borde",
    "Put in the stopper, turn the tube upside down in the water and clamp it": "Pon el tapón, voltea el tubo boca abajo en el agua y sujétalo con las pinzas",
    "Watch the magnesium react": "Observa cómo reacciona el magnesio",
    "Wait 5 minutes, then tap the tube": "Espera 5 minutos y luego da golpecitos al tubo",
    "Line up the water levels inside and outside the tube": "Iguala los niveles del agua dentro y fuera del tubo",
    "Read the volume of gas": "Lee el volumen de gas",
    "Read the temperature of the water": "Lee la temperatura del agua",
    "Read the barometer": "Lee el barómetro",
    "Look up the water vapor pressure": "Busca la presión de vapor del agua",
    "Sanding removes the dull coating of oxide, so all of the mass you weigh is magnesium.":
      "Lijar quita la capa opaca de óxido, así que toda la masa que pesas es magnesio.",
    "The balance reads to 0.0001 g. A short piece weighs only a few hundredths of a gram, so it makes less than 50 mL of gas.":
      "La balanza mide hasta 0.0001 g. Un trozo corto pesa solo unas centésimas de gramo, así que produce menos de 50 mL de gas.",
    "Copper does not react with the acid. The cage holds the magnesium near the stopper so it cannot float up.":
      "El cobre no reacciona con el ácido. La espiral sostiene el magnesio cerca del tapón para que no pueda subir flotando.",
    "Error run: you stop pouring a little early. Watch what stays at the top of the tube when you turn it over.":
      "Ensayo con error: dejas de verter un poco antes. Observa qué queda en la parte de arriba del tubo cuando lo volteas.",
    "The tube holds 6 M hydrochloric acid, which is corrosive. Wear goggles. Pour the water in slowly so most of the acid stays at the bottom.":
      "El tubo tiene ácido clorhídrico 6 M, que es corrosivo. Usa lentes de seguridad. Vierte el agua despacio para que casi todo el ácido se quede abajo.",
    "The stopper has a hole, so water can flow out as gas collects. The acid is heavier than water, so it sinks toward the magnesium.":
      "El tapón tiene un orificio, así que el agua puede salir mientras se junta el gas. El ácido es más pesado que el agua, así que baja hacia el magnesio.",
    "Mg + 2 HCl → MgCl₂ + H₂. One mole of magnesium makes one mole of hydrogen gas.": "Mg + 2 HCl → MgCl₂ + H₂. Un mol de magnesio produce un mol de gas hidrógeno.",
    "The reaction warms the gas a little. Tapping frees bubbles stuck to the glass.": "La reacción calienta un poco el gas. Los golpecitos sueltan las burbujas pegadas al vidrio.",
    "When the levels match, the gas pushes down exactly as hard as the air pushes on the water outside, so its pressure is the pressure of the room.":
      "Cuando los niveles coinciden, el gas empuja hacia abajo con la misma fuerza con la que el aire empuja el agua de afuera, así que su presión es la presión del salón.",
    "The tube is marked every 0.1 mL, with 0 at the closed end. Read at the bottom of the curved water surface (the meniscus).":
      "El tubo tiene marcas cada 0.1 mL, con el 0 en el extremo cerrado. Lee en la parte de abajo de la superficie curva del agua (el menisco).",
    "The gas has been sitting over the water, so it is at the temperature of the water.": "El gas ha estado sobre el agua, así que está a la temperatura del agua.",
    "The barometer gives the pressure of the air in the room. The gas in the tube is at this pressure.":
      "El barómetro da la presión del aire del salón. El gas del tubo está a esta presión.",
    "The gas in the tube is hydrogen mixed with water vapor. Each gas adds its own pressure, so you need the part that is water vapor.":
      "El gas del tubo es hidrógeno mezclado con vapor de agua. Cada gas suma su propia presión, así que necesitas la parte que es vapor de agua.",

    // Run bar
    "Run number {n}": "Número de ensayo {n}",
    "Magnesium ribbon and hydrochloric acid. Hydrogen collected over water.": "Cinta de magnesio y ácido clorhídrico. Hidrógeno recolectado sobre agua.",
    "Leave an air bubble in the tube (error to explain)": "Dejar una burbuja de aire en el tubo (error para explicar)",
    "A new run gives new numbers and clears your readings and answers. Start a new run?":
      "Un ensayo nuevo da números nuevos y borra tus lecturas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "Error run: an air bubble will be left in the tube.": "Ensayo con error: quedará una burbuja de aire en el tubo.",
    "Normal run: the tube will be filled to the very top.": "Ensayo normal: el tubo se llenará hasta el borde.",
    "New run. The numbers are new, and the lab starts over.": "Ensayo nuevo. Los números son nuevos, y el laboratorio empieza de nuevo.",
    "(done)": "(completado)",

    // The bench
    "The gas measuring tube stands upright, full of acid and water except for a small space at the top.":
      "El tubo graduado está parado, lleno de ácido y agua excepto por un pequeño espacio arriba.",
    "The gas measuring tube stands upright, filled to the top with acid and water.": "El tubo graduado está parado, lleno hasta el borde de ácido y agua.",
    "The empty gas measuring tube stands upright next to the beaker of water.": "El tubo graduado vacío está parado junto al vaso de precipitados con agua.",
    "The gas measuring tube is upside down in a beaker of water, clamped to a ring stand.":
      "El tubo graduado está boca abajo en un vaso de precipitados con agua, sujeto a un soporte universal.",
    "The tube is full of liquid.": "El tubo está lleno de líquido.",
    "About {v} mL of gas is at the top of the tube.": "Hay unos {v} mL de gas en la parte de arriba del tubo.",
    "An air bubble was at the top before the reaction started.": "Había una burbuja de aire arriba antes de que empezara la reacción.",
    "The magnesium in the copper cage is fizzing, and bubbles rise to the top.": "El magnesio en la espiral de cobre burbujea, y las burbujas suben hasta arriba.",
    "The water inside the tube is at the same level as the water outside.": "El agua dentro del tubo está al mismo nivel que el agua de afuera.",
    "The water inside the tube is higher than the water outside.": "El agua dentro del tubo está más alta que el agua de afuera.",
    "A piece of magnesium ribbon is on the tray.": "Hay un trozo de cinta de magnesio en la charola.",
    "The magnesium ribbon is on the balance.": "La cinta de magnesio está en la balanza.",
    "The ribbon is in a copper wire cage hooked to the stopper, on the bench.": "La cinta está en una espiral de alambre de cobre enganchada al tapón, sobre la mesa.",
    "The magnesium in its copper cage is at the bottom of the tube.": "El magnesio en su espiral de cobre está en la parte de abajo del tubo.",
    "A thermometer is in the water. The barometer is on the wall.": "Hay un termómetro en el agua. El barómetro está en la pared.",
    "air": "aire",
    "Close-up of the tube": "Vista de cerca del tubo",
    "Barometer": "Barómetro",
    "Balance": "Balanza",
    "Gas measuring tube": "Tubo graduado",
    "Supplies": "Materiales",
    "Last reading: {what}": "Última lectura: {what}",
    "Last reading": "Última lectura",
    "Every reading goes into the Data table.": "Cada lectura se anota en la tabla Datos.",
    "No readings yet.": "Todavía no hay lecturas.",
    "Data": "Datos",
    "Measurement": "Medición",
    "Reading": "Lectura",

    // The task card
    "Part {n} of 4": "Parte {n} de 4",
    "Make hydrogen gas from a weighed piece of magnesium and collect it over water. Then find how many liters one mole of it takes up at STP.":
      "Produce gas hidrógeno con un trozo pesado de magnesio y recolecta el gas sobre agua. Luego encuentra cuántos litros ocupa un mol de él a TPE.",
    "You have the volume of gas. Now read the conditions it was measured at.": "Ya tienes el volumen de gas. Ahora lee las condiciones en las que lo mediste.",
    "Next: {action}": "Siguiente: {action}",
    "Working. Please wait.": "Trabajando. Espera, por favor.",
    "Water temperature (°C)": "Temperatura del agua (°C)",
    "Vapor pressure (mmHg)": "Presión de vapor (mmHg)",
    "Your water is at {t} °C. Find that row in the table.": "Tu agua está a {t} °C. Busca esa fila en la tabla.",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",

    // Find the molar volume
    "Use your data to find the molar volume of hydrogen. Work on your worksheet, then check each step here.":
      "Usa tus datos para encontrar el volumen molar del hidrógeno. Trabaja en tu hoja de trabajo y luego comprueba cada paso aquí.",
    "Moles of hydrogen = mass of magnesium ÷ 24.31 g/mol. One mole of Mg makes one mole of H₂.":
      "Moles de hidrógeno = masa del magnesio ÷ 24.31 g/mol. Un mol de Mg produce un mol de H₂.",
    "Pressure of the dry hydrogen = barometric pressure − water vapor pressure.": "Presión del hidrógeno seco = presión barométrica − presión de vapor del agua.",
    "Volume at STP = volume collected × (pressure of the hydrogen ÷ 760 mmHg) × (273 K ÷ temperature in K). Temperature in K = °C + 273.":
      "Volumen a TPE = volumen recolectado × (presión del hidrógeno ÷ 760 mmHg) × (273 K ÷ temperatura en K). Temperatura en K = °C + 273.",
    "Molar volume = volume at STP in liters ÷ moles of hydrogen.": "Volumen molar = volumen a TPE en litros ÷ moles de hidrógeno.",
    "This run has an air bubble. The steps still treat all of the dry gas as hydrogen, so the pressure and the molar volume you find are apparent values.":
      "Este ensayo tiene una burbuja de aire. Los pasos siguen tratando todo el gas seco como si fuera hidrógeno, así que la presión y el volumen molar que obtienes son valores aparentes.",
    "My pressure of the dry gas (assumed to be all hydrogen)": "Mi presión del gas seco (se supone que es todo hidrógeno)",
    "How many moles of hydrogen did your magnesium make?": "¿Cuántos moles de hidrógeno produjo tu magnesio?",
    "What is the pressure of the dry hydrogen?": "¿Cuál es la presión del hidrógeno seco?",
    "What volume would your hydrogen take up at STP (0 °C and 760 mmHg)?": "¿Qué volumen ocuparía tu hidrógeno a TPE (0 °C y 760 mmHg)?",
    "What is the molar volume of hydrogen from your data?": "¿Cuál es el volumen molar del hidrógeno según tus datos?",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Right. {grams} g ÷ 24.31 g/mol = {mol} mol of magnesium, and one mole of magnesium makes one mole of hydrogen.":
      "Bien. {grams} g ÷ 24.31 g/mol = {mol} mol de magnesio, y un mol de magnesio produce un mol de hidrógeno.",
    "That divides by 2.02 g/mol, the molar mass of H₂. You weighed magnesium, so divide by the molar mass of magnesium, 24.31 g/mol.":
      "Eso divide entre 2.02 g/mol, la masa molar del H₂. Pesaste magnesio, así que divide entre la masa molar del magnesio, 24.31 g/mol.",
    "That multiplies by the molar mass. To go from grams to moles, put grams on the bottom: divide by 24.31 g/mol.":
      "Eso multiplica por la masa molar. Para pasar de gramos a moles, pon los gramos abajo: divide entre 24.31 g/mol.",
    "That doubles the moles. The 2 in the equation is in front of HCl, not H₂, so 1 Mg makes 1 H₂.":
      "Eso duplica los moles. El 2 de la ecuación está antes del HCl, no del H₂, así que 1 Mg produce 1 H₂.",
    "Right. The gas in the tube is hydrogen plus water vapor, so {bar} mmHg − {vapor} mmHg = {p} mmHg is the hydrogen alone.":
      "Bien. El gas del tubo es hidrógeno más vapor de agua, así que {bar} mmHg − {vapor} mmHg = {p} mmHg es el hidrógeno solo.",
    "That is the barometer, the pressure of all the gas in the tube. Part of it is water vapor, so subtract the water vapor pressure.":
      "Ese es el barómetro, la presión de todo el gas del tubo. Una parte es vapor de agua, así que resta la presión de vapor del agua.",
    "That adds the water vapor pressure. The barometer already includes the water vapor, so subtract it.":
      "Eso suma la presión de vapor del agua. El barómetro ya incluye el vapor de agua, así que réstala.",
    "That starts from 760 mmHg. The gas was at the pressure of the room, so start from the barometer, {bar} mmHg.":
      "Eso empieza con 760 mmHg. El gas estaba a la presión del salón, así que empieza con el barómetro, {bar} mmHg.",
    "Right. {v} mL × ({p} ÷ 760) × (273 ÷ {tk}) = {stp} mL. Colder and squeezed harder, the gas takes up less room.":
      "Bien. {v} mL × ({p} ÷ 760) × (273 ÷ {tk}) = {stp} mL. Más frío y más apretado, el gas ocupa menos espacio.",
    "That uses the barometer, {bar} mmHg. Use the pressure of the dry hydrogen, {p} mmHg.":
      "Eso usa el barómetro, {bar} mmHg. Usa la presión del hidrógeno seco, {p} mmHg.",
    "That uses the temperature in °C. Gas temperatures must be in kelvin: {t} °C + 273 = {tk} K.":
      "Eso usa la temperatura en °C. Las temperaturas de los gases deben estar en kelvin: {t} °C + 273 = {tk} K.",
    "That makes the gas bigger. Cooling a gas to 0 °C makes it smaller, so multiply by 273 K ÷ {tk} K, which is less than 1.":
      "Eso hace el gas más grande. Enfriar un gas a 0 °C lo hace más pequeño, así que multiplica por 273 K ÷ {tk} K, que es menor que 1.",
    "Right. {stpL} L ÷ {mol} mol = {molar} L/mol.": "Bien. {stpL} L ÷ {mol} mol = {molar} L/mol.",
    "That uses the volume you read in the room. 22.4 L/mol is for STP, so use your volume at STP.":
      "Eso usa el volumen que leíste en el salón. 22.4 L/mol es para TPE, así que usa tu volumen a TPE.",
    "That leaves the volume in milliliters. Change it to liters first: {stp} mL = {stpL} L.":
      "Eso deja el volumen en mililitros. Primero conviértelo a litros: {stp} mL = {stpL} L.",
    "That divides moles by liters. Molar volume is liters for each mole: liters ÷ moles.":
      "Eso divide moles entre litros. El volumen molar es litros por cada mol: litros ÷ moles.",
    "Work it through: {grams} g Mg × (1 mol Mg ÷ 24.31 g Mg) = {mol} mol Mg = {mol} mol H₂.":
      "Paso a paso: {grams} g Mg × (1 mol Mg ÷ 24.31 g Mg) = {mol} mol Mg = {mol} mol H₂.",
    "Work it through: barometer − water vapor = {bar} mmHg − {vapor} mmHg = {p} mmHg.":
      "Paso a paso: barómetro − vapor de agua = {bar} mmHg − {vapor} mmHg = {p} mmHg.",
    "Work it through: {t} °C + 273 = {tk} K. {v} mL × ({p} mmHg ÷ 760 mmHg) × (273 K ÷ {tk} K) = {stp} mL.":
      "Paso a paso: {t} °C + 273 = {tk} K. {v} mL × ({p} mmHg ÷ 760 mmHg) × (273 K ÷ {tk} K) = {stp} mL.",
    "Work it through: {stp} mL = {stpL} L. {stpL} L ÷ {mol} mol = {molar} L/mol.":
      "Paso a paso: {stp} mL = {stpL} L. {stpL} L ÷ {mol} mol = {molar} L/mol.",
    "Your molar volume came out {molar} L/mol, higher than 22.4 L/mol. What made it high?":
      "Tu volumen molar salió {molar} L/mol, más alto que 22.4 L/mol. ¿Qué lo hizo salir alto?",
    "An air bubble was left in the tube, so the gas you read was more than just hydrogen.":
      "Quedó una burbuja de aire en el tubo, así que el gas que leíste era más que solo hidrógeno.",
    "Some of the magnesium did not react.": "Una parte del magnesio no reaccionó.",
    "You subtracted the water vapor pressure.": "Restaste la presión de vapor del agua.",
    "Hydrogen has a bigger molar volume than other gases.": "El hidrógeno tiene un volumen molar más grande que otros gases.",
    "Right. The air was in the tube before the reaction, and you read it as hydrogen. The volume was too big, so the molar volume came out high.":
      "Bien. El aire estaba en el tubo antes de la reacción, y lo leíste como hidrógeno. El volumen salió demasiado grande, así que el volumen molar salió alto.",
    "The magnesium was all gone. Magnesium that did not react would make less hydrogen, so the molar volume would come out low, not high.":
      "Todo el magnesio desapareció. El magnesio que no reacciona produciría menos hidrógeno, así que el volumen molar saldría bajo, no alto.",
    "Subtracting the water vapor pressure is a correct step. It leaves only the pressure of the hydrogen.":
      "Restar la presión de vapor del agua es un paso correcto. Deja solo la presión del hidrógeno.",
    "At STP, one mole of any gas takes up about 22.4 L, hydrogen too. Gas particles are so far apart that their size hardly matters.":
      "A TPE, un mol de cualquier gas ocupa unos 22.4 L, también el hidrógeno. Las partículas de un gas están tan separadas que su tamaño casi no importa.",
    "Compare with 22.4 L/mol": "Compara con 22.4 L/mol",
    "Percent error = |{molar} − 22.4| ÷ 22.4 × 100 = {pct}%": "Porcentaje de error = |{molar} − 22.4| ÷ 22.4 × 100 = {pct}%",
    "Explain it in your own words on your worksheet: where the extra gas came from, and why it made the molar volume high.":
      "Explícalo con tus propias palabras en tu hoja de trabajo: de dónde salió el gas de más y por qué hizo que el volumen molar saliera alto.",
    "Then run the lab again without the error and compare the two molar volumes.": "Luego haz el laboratorio otra vez sin el error y compara los dos volúmenes molares.",
    "At STP, one mole of any gas takes up about 22.4 L. Your hydrogen is within {pct}% of that. The volume of a gas is a third way to count moles, along with mass and particles.":
      "A TPE, un mol de cualquier gas ocupa unos 22.4 L. Tu hidrógeno está a {pct}% de ese valor. El volumen de un gas es una tercera forma de contar moles, además de la masa y las partículas.",

    // Copy my data (the first six are the shared labkit strings)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)",
    "Activity": "Actividad",
    "Air bubble": "Burbuja de aire",
    "Left in the tube (error run)": "Quedó en el tubo (ensayo con error)",
    "None, tube filled to the top": "Ninguna, tubo lleno hasta el borde",
    "Run number (seed)": "Número de ensayo (semilla)",
    "My moles of hydrogen": "Mis moles de hidrógeno",
    "My pressure of the dry hydrogen": "Mi presión del hidrógeno seco",
    "My volume at STP": "Mi volumen a TPE",
    "My molar volume": "Mi volumen molar",
    "Percent error": "Porcentaje de error",
    "Why my molar volume is high": "Por qué mi volumen molar salió alto",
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
    "Moles of hydrogen": "Moles de hidrógeno",
    "Weigh the magnesium ribbon. Mg + 2 HCl → MgCl₂ + H₂. How many moles of hydrogen can your magnesium make?":
      "Pesa la cinta de magnesio. Mg + 2 HCl → MgCl₂ + H₂. ¿Cuántos moles de hidrógeno puede producir tu magnesio?",
    "{grams} g ÷ 24.31 g/mol = {mol} mol of magnesium. One mole of Mg makes one mole of H₂, so that is also {mol} mol of hydrogen.":
      "{grams} g ÷ 24.31 g/mol = {mol} mol de magnesio. Un mol de Mg produce un mol de H₂, así que también son {mol} mol de hidrógeno.",
    // Lab check, question 2
    "Pressure of the dry hydrogen": "Presión del hidrógeno seco",
    "Collect the hydrogen and read the conditions. What is the pressure of the dry hydrogen in the tube?":
      "Recolecta el hidrógeno y lee las condiciones. ¿Cuál es la presión del hidrógeno seco del tubo?",
    "The gas is hydrogen plus water vapor. {bar} mmHg − {vapor} mmHg (the water vapor pressure at {t} °C) = {p} mmHg.":
      "El gas es hidrógeno más vapor de agua. {bar} mmHg − {vapor} mmHg (la presión de vapor del agua a {t} °C) = {p} mmHg.",
    // Lab check, question 3
    "Volume at STP": "Volumen a TPE",
    "Correct your volume of gas to STP (0 °C and 760 mmHg). What volume would the hydrogen take up?":
      "Corrige tu volumen de gas a TPE (0 °C y 760 mmHg). ¿Qué volumen ocuparía el hidrógeno?",
    // Lab check, question 4
    "Molar volume": "Volumen molar",
    "Use your volume at STP and your moles of hydrogen. What is the molar volume of hydrogen?":
      "Usa tu volumen a TPE y tus moles de hidrógeno. ¿Cuál es el volumen molar del hidrógeno?",
    "{stp} mL = {stpL} L. {stpL} L ÷ {mol} mol = {molar} L/mol, close to 22.4 L/mol.":
      "{stp} mL = {stpL} L. {stpL} L ÷ {mol} mol = {molar} L/mol, cerca de 22.4 L/mol.",
    // Lab check, question 5
    "An air bubble": "Una burbuja de aire",
    "Check Leave an air bubble in the tube and do the lab again. Your molar volume comes out about {airMolar} L/mol instead of 22.4 L/mol. Why is it high?":
      "Marca Dejar una burbuja de aire en el tubo y haz el laboratorio otra vez. Tu volumen molar sale más o menos {airMolar} L/mol en lugar de 22.4 L/mol. ¿Por qué sale alto?",
    "The air was in the tube before the reaction, and it was read as hydrogen. The volume was too big, so the molar volume came out high.":
      "El aire estaba en el tubo antes de la reacción, y se leyó como hidrógeno. El volumen salió demasiado grande, así que el volumen molar salió alto."
  };
  const copy = Object.freeze({title: "Molar Volume of Hydrogen Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no answer is written here. Each wrong choice is a common mistake, and its feedback is the lab's own
  // sentence for it. setup turns the air bubble error on or off. The question ids and titles are also the completion
  // code's stat keys and labels (MVLC).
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
      {id: "moles", title: "Moles of hydrogen", setup: {bubble: false},
        question: "Weigh the magnesium ribbon. Mg + 2 HCl → MgCl₂ + H₂. How many moles of hydrogen can your magnesium make?",
        choices: [["right", "{mol} mol", null], ["h2", "{h2} mol", "h2"], ["times", "{times} mol", "times"], ["double", "{double} mol", "double"]],
        feedback: {
          h2: "That divides by 2.02 g/mol, the molar mass of H₂. You weighed magnesium, so divide by the molar mass of magnesium, 24.31 g/mol.",
          times: "That multiplies by the molar mass. To go from grams to moles, put grams on the bottom: divide by 24.31 g/mol.",
          double: "That doubles the moles. The 2 in the equation is in front of HCl, not H₂, so 1 Mg makes 1 H₂."
        },
        explanation: "{grams} g ÷ 24.31 g/mol = {mol} mol of magnesium. One mole of Mg makes one mole of H₂, so that is also {mol} mol of hydrogen."},
      {id: "pressure", title: "Pressure of the dry hydrogen", setup: {bubble: false},
        question: "Collect the hydrogen and read the conditions. What is the pressure of the dry hydrogen in the tube?",
        choices: [["right", "{p} mmHg", null], ["barometer", "{barometer} mmHg", "barometer"], ["added", "{added} mmHg", "added"], ["standard", "{standard} mmHg", "standard"]],
        feedback: {
          barometer: "That is the barometer, the pressure of all the gas in the tube. Part of it is water vapor, so subtract the water vapor pressure.",
          added: "That adds the water vapor pressure. The barometer already includes the water vapor, so subtract it.",
          standard: "That starts from 760 mmHg. The gas was at the pressure of the room, so start from the barometer, {bar} mmHg."
        },
        explanation: "The gas is hydrogen plus water vapor. {bar} mmHg − {vapor} mmHg (the water vapor pressure at {t} °C) = {p} mmHg."},
      {id: "stp", title: "Volume at STP", setup: {bubble: false},
        question: "Correct your volume of gas to STP (0 °C and 760 mmHg). What volume would the hydrogen take up?",
        choices: [["right", "{stp} mL", null], ["noVapor", "{noVapor} mL", "noVapor"], ["celsius", "{celsius} mL", "celsius"], ["flipped", "{flipped} mL", "flipped"]],
        feedback: {
          noVapor: "That uses the barometer, {bar} mmHg. Use the pressure of the dry hydrogen, {p} mmHg.",
          celsius: "That uses the temperature in °C. Gas temperatures must be in kelvin: {t} °C + 273 = {tk} K.",
          flipped: "That makes the gas bigger. Cooling a gas to 0 °C makes it smaller, so multiply by 273 K ÷ {tk} K, which is less than 1."
        },
        explanation: "{t} °C + 273 = {tk} K. {v} mL × ({p} mmHg ÷ 760 mmHg) × (273 K ÷ {tk} K) = {stp} mL."},
      {id: "molar", title: "Molar volume", setup: {bubble: false},
        question: "Use your volume at STP and your moles of hydrogen. What is the molar volume of hydrogen?",
        choices: [["right", "{molar} L/mol", null], ["room", "{room} L/mol", "room"], ["milliliters", "{milliliters} L/mol", "milliliters"], ["flipped", "{inverse} L/mol", "flipped"]],
        feedback: {
          room: "That uses the volume you read in the room. 22.4 L/mol is for STP, so use your volume at STP.",
          milliliters: "That leaves the volume in milliliters. Change it to liters first: {stp} mL = {stpL} L.",
          flipped: "That divides moles by liters. Molar volume is liters for each mole: liters ÷ moles."
        },
        explanation: "{stp} mL = {stpL} L. {stpL} L ÷ {mol} mol = {molar} L/mol, close to 22.4 L/mol."},
      {id: "bubble", title: "An air bubble", setup: {bubble: true},
        question: "Check Leave an air bubble in the tube and do the lab again. Your molar volume comes out about {airMolar} L/mol instead of 22.4 L/mol. Why is it high?",
        choices: [["right", "An air bubble was left in the tube, so the gas you read was more than just hydrogen.", null],
          ["unreacted", "Some of the magnesium did not react.", "unreacted"],
          ["vapor", "You subtracted the water vapor pressure.", "vapor"],
          ["gas", "Hydrogen has a bigger molar volume than other gases.", "gas"]],
        feedback: {
          unreacted: "The magnesium was all gone. Magnesium that did not react would make less hydrogen, so the molar volume would come out low, not high.",
          vapor: "Subtracting the water vapor pressure is a correct step. It leaves only the pressure of the hydrogen.",
          gas: "At STP, one mole of any gas takes up about 22.4 L, hydrogen too. Gas particles are so far apart that their size hardly matters."
        },
        explanation: "The air was in the tube before the reaction, and it was read as hydrogen. The volume was too big, so the molar volume came out high."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="molar-volume-lab"]');
  if (root) root.addEventListener("zsa-mv:request-data", event => event.detail.receive(api));
}());
