(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish AP® Biology lesson 2.7: potencial
  // hídrico, potencial osmótico (ΨS), potencial de presión (ΨP), bares, constante de ionización, turgente, plasmólisis,
  // transpiración, estomas, xilema, vaso de precipitados, portaobjetos, campo visual (as in the microscope lab), células guardianas (as on lesson 6.10), banco de palabras, afirmación, evidencia y
  // razonamiento. New terms (tubo de diálisis, potómetro, vaselina, esmalte de uñas transparente, impresión, densidad
  // estomática, cebolla morada, envés, haz, área foliar, savia celular) are in
  // SPANISH_TERMS.md with their sources. Symbols stay as written (Ψ, ΨP, ΨS, i, C, R, T, NaCl, CO₂). Numbers keep the
  // decimal point and have no thousands comma.
  const es = {
    // Page, header, dialogs and the run bar (as in the other labs)
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Close": "Cerrar",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your run and answers are not included.": "Comparte la actividad desde cero. No se incluyen tu ensayo ni tus respuestas.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Back to the lesson": "Volver a la lección",
    "About this model": "Acerca de este modelo",
    "All activities": "Todas las actividades",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Share activity": "Compartir actividad",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "Run number {n}": "Número de ensayo {n}",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Slow motion": "Cámara lenta",
    "Slow motion is off.": "La cámara lenta está desactivada.",
    "Try a new run": "Probar un ensayo nuevo",
    "Explain it": "Explícalo",
    "(done)": "(terminada)",
    "Part {n} of 5": "Parte {n} de 5",
    "Your results": "Tus resultados",
    "Go on to {part}": "Sigue con {part}",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Step 2 opens when step 1 is right.": "El paso 2 se abre cuando el paso 1 esté correcto.",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está respaldada.",
    "Some sentences need work. Read the notes, change a word and check again.":
      "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.":
      "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos abajo.",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Open this run": "Abrir este ensayo",
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",

    // Page, header and dialogs
    "Water Potential and Transpiration Lab": "Laboratorio de potencial hídrico y transpiración",
    "Weigh dialysis bags, count plasmolyzed onion cells, time a transpiring shoot in a potometer and count stomata on both sides of a leaf.":
      "Pesa bolsas de tubo de diálisis, cuenta células de cebolla plasmolizadas, mide el tiempo de una rama que transpira en un potómetro y cuenta los estomas de las dos caras de una hoja.",
    "Part 1: Soak four dialysis bags of sucrose and salt solutions, weigh them, and use ΨS = −iCRT to explain which way water moved.":
      "Parte 1: Remoja cuatro bolsas de tubo de diálisis con soluciones de sacarosa y de sal, pésalas y usa ΨS = −iCRT para explicar hacia dónde se movió el agua.",
    "Part 2: Count plasmolyzed red onion cells on seven salt slides and find the water potential of the cells.":
      "Parte 2: Cuenta las células de cebolla morada plasmolizadas en siete portaobjetos con sal y encuentra el potencial hídrico de las células.",
    "Part 3: Measure the rate of transpiration of a leafy shoot, then add a fan, a lamp, a plastic bag or petroleum jelly.":
      "Parte 3: Mide la tasa de transpiración de una rama con hojas y luego agrega un ventilador, una lámpara, una bolsa de plástico o vaselina.",
    "Part 4: Count the stomata in nail polish peels of the lower and upper surfaces and find the stomatal density.":
      "Parte 4: Cuenta los estomas en impresiones de esmalte de uñas del envés y del haz, y encuentra la densidad estomática.",
    "Part 5: Build a claim, evidence and reasoning about how a fan changes the rate of transpiration.":
      "Parte 5: Arma una afirmación, evidencia y razonamiento sobre cómo cambia un ventilador la tasa de transpiración.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same bags, cells, shoot and leaf.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir las mismas bolsas, células, rama y hoja.",
    "Water potential is Ψ = ΨP + ΨS, in bars. Solute potential is ΨS = −iCRT, with i = 1 for sucrose and 2 for NaCl, C in mol/L, R = 0.0831 L·bar/(mol·K) and T in kelvin (°C + 273). Pure water in an open beaker has Ψ = 0. Water moves from higher Ψ to lower Ψ.":
      "El potencial hídrico es Ψ = ΨP + ΨS, en bares. El potencial osmótico es ΨS = −iCRT, con i = 1 para la sacarosa y 2 para el NaCl, C en mol/L, R = 0.0831 L·bar/(mol·K) y T en kelvin (°C + 273). El agua pura en un vaso abierto tiene Ψ = 0. El agua se mueve de mayor Ψ a menor Ψ.",
    "The dialysis tubing lets water through but not sucrose or salt. A bag's mass changes in proportion to the difference in Ψ across the tubing (0.12 g for each bar over 30 minutes), with a little scatter from blotting and weighing.":
      "El tubo de diálisis deja pasar el agua, pero no la sacarosa ni la sal. La masa de una bolsa cambia en proporción a la diferencia de Ψ a través del tubo (0.12 g por cada bar en 30 minutos), con una pequeña variación al secarla con papel y pesarla.",
    "Each onion cell's sap has its own solute concentration, scattered around the onion's average. A cell plasmolyzes when the slide's salt has a lower Ψ than its sap. The concentration at which half of the cells have plasmolyzed is taken as the cells' own ΨS, where ΨP = 0.":
      "La savia celular de cada célula de cebolla tiene su propia concentración de soluto, repartida alrededor del promedio de la cebolla. Una célula se plasmoliza cuando la sal del portaobjetos tiene un Ψ menor que su savia. La concentración a la que la mitad de las células se ha plasmolizado se toma como el ΨS de las células, donde ΨP = 0.",
    "The shoot's water uptake is taken as its transpiration. Each condition multiplies the room air rate by a fixed factor: a fan and a lamp raise it, a clear plastic bag lowers it, and petroleum jelly seals the stomata of the surface it covers. Readings have a small reading error.":
      "El agua que absorbe la rama se toma como su transpiración. Cada condición multiplica la tasa con el aire del salón por un factor fijo: un ventilador y una lámpara la aumentan, una bolsa de plástico transparente la disminuye y la vaselina sella los estomas de la cara que cubre. Las lecturas tienen un pequeño error de lectura.",
    "Each peel has stomata spread at random over the field of view at the leaf's density, which is higher on the lower surface.":
      "Cada impresión tiene estomas repartidos al azar en el campo visual según la densidad de la hoja, que es mayor en el envés.",
    "Each run comes from a run number (a seed), so the same run number always gives the same bags, cells, shoot and leaf.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da las mismas bolsas, células, rama y hoja.",

    // Names used on every bench
    "distilled water": "agua destilada",
    "{c} M NaCl": "NaCl {c} M",
    "{c} M sucrose": "sacarosa {c} M",
    "Room air": "Aire del salón",
    "Fan": "Ventilador",
    "Lamp": "Lámpara",
    "Plastic bag": "Bolsa de plástico",
    "Jelly on lower surfaces": "Vaselina en el envés",
    "Jelly on upper surfaces": "Vaselina en el haz",
    "Lower surface": "Envés (cara inferior)",
    "Upper surface": "Haz (cara superior)",
    "Bag A": "Bolsa A",
    "Bag B": "Bolsa B",
    "Bag C": "Bolsa C",
    "Bag D": "Bolsa D",

    // Run bar and parts
    "Every run has its own bags, onion, shoot and leaf. Room temperature: {T} °C.":
      "Cada ensayo tiene sus propias bolsas, cebolla, rama y hoja. Temperatura del salón: {T} °C.",
    "A new run gives new bags, cells, shoot and leaf, and clears your results and answers. Start a new run?":
      "Un ensayo nuevo trae bolsas, células, rama y hoja nuevas, y borra tus resultados y respuestas. ¿Empezar un ensayo nuevo?",
    "Slow motion is on: soaks, counts and runs play at one fifth of their speed.":
      "La cámara lenta está activada: los remojos, los conteos y las corridas se reproducen a la quinta parte de su velocidad.",
    "New run. The bags, cells, shoot and leaf are new, and your results and answers are cleared.":
      "Ensayo nuevo. Las bolsas, las células, la rama y la hoja son nuevas, y se borraron tus resultados y respuestas.",
    "Bags": "Bolsas",
    "Cells": "Células",
    "Transpiration": "Transpiración",
    "Stomata": "Estomas",
    "Counting": "Contando",
    "Counted": "Ya se contó",
    "Condition": "Condición",
    "Running": "En marcha",
    "Run again": "Correr otra vez",
    "No runs yet.": "Todavía no hay corridas.",

    // Bench 1: dialysis bags
    "Dialysis bags": "Bolsas de diálisis",
    "Four bags of dialysis tubing in four beakers, each on a balance.": "Cuatro bolsas de tubo de diálisis en cuatro vasos de precipitados, cada uno sobre una balanza.",
    "{bag}: {inside} inside, {outside} in the beaker, {mass} g.": "{bag}: {inside} adentro, {outside} en el vaso, {mass} g.",
    "After 30 minutes.": "Después de 30 minutos.",
    "Before soaking.": "Antes del remojo.",
    "Water": "Agua",
    "Sucrose": "Sacarosa",
    "In: {s}": "Adentro: {s}",
    "Out: {s}": "Afuera: {s}",
    "Close-up: {bag}": "Acercamiento: {bag}",
    "Close-up": "Acercamiento",
    "Inside": "Adentro",
    "Outside": "Afuera",
    "No net movement": "Sin movimiento neto",
    "Water moves in": "El agua entra",
    "Water moves out": "El agua sale",
    "Soak the bags to see where the water goes.": "Remoja las bolsas para ver hacia dónde va el agua.",
    "Soaking. Water crosses the tubing for 30 minutes.": "Remojando. El agua atraviesa el tubo durante 30 minutos.",
    "After 30 minutes the bags were blotted and weighed again. The table shows each change in mass.":
      "Después de 30 minutos, las bolsas se secaron con papel y se pesaron otra vez. La tabla muestra cada cambio de masa.",
    "Soaking": "Remojando",
    "Soaked": "Ya se remojaron",
    "Soak the bags for 30 minutes": "Remojar las bolsas 30 minutos",
    "{bag}: {m0} g before, {m1} g after 30 minutes ({pct}%).": "{bag}: {m0} g antes, {m1} g después de 30 minutos ({pct}%).",
    "{bag}: {m0} g before soaking.": "{bag}: {m0} g antes del remojo.",
    "Dialysis bags, 30 minutes at {T} °C": "Bolsas de diálisis, 30 minutos a {T} °C",
    "Bag": "Bolsa",
    "Inside the bag": "Dentro de la bolsa",
    "In the beaker": "En el vaso",
    "Start mass (g)": "Masa inicial (g)",
    "End mass (g)": "Masa final (g)",
    "Change (%)": "Cambio (%)",
    "Graph: change in mass of each bag": "Gráfica: cambio de masa de cada bolsa",
    "No bars yet. Soak the bags to draw them.": "Todavía no hay barras. Remoja las bolsas para dibujarlas.",
    "Change in mass after 30 minutes: {list}.": "Cambio de masa después de 30 minutos: {list}.",
    "Change in mass (%)": "Cambio de masa (%)",

    // Bench 2: onion cells
    "Microscope: onion cells": "Microscopio: células de cebolla",
    "Red onion cells on a slide of {c} M NaCl, seen through the microscope: 50 cells in 10 columns of 5.":
      "Células de cebolla morada en un portaobjetos con NaCl {c} M, vistas al microscopio: 50 células en 10 columnas de 5.",
    "Counted: {n} of 50 cells plasmolyzed ({pct}%).": "Conteo: {n} de 50 células plasmolizadas ({pct}%).",
    "Slide: {s}": "Portaobjetos: {s}",
    "Plasmolyzed": "Plasmolizadas",
    "Not plasmolyzed": "No plasmolizadas",
    "Firm: the cell fills its wall": "Turgente: la célula llena su pared",
    "Plasmolyzed: the membrane has pulled away from the wall": "Plasmolizada: la membrana se separó de la pared",
    "Counting. Each plasmolyzed cell gets a yellow ring.": "Contando. Cada célula plasmolizada recibe un anillo amarillo.",
    "Counted the {c} M slide: {n} of 50 cells plasmolyzed ({pct}%).": "Se contó el portaobjetos de {c} M: {n} de 50 células plasmolizadas ({pct}%).",
    "Slide (M NaCl)": "Portaobjetos (M de NaCl)",
    "Count plasmolyzed cells": "Contar células plasmolizadas",
    "Not counted yet. Count this slide to fill the tallies.": "Todavía no se cuenta. Cuenta este portaobjetos para llenar los contadores.",
    "Plasmolyzed cells on each slide (50 cells each)": "Células plasmolizadas en cada portaobjetos (50 células en cada uno)",
    "NaCl (M)": "NaCl (M)",
    "Plasmolyzed (%)": "Plasmolizadas (%)",
    "Graph: plasmolyzed cells against NaCl concentration": "Gráfica: células plasmolizadas contra concentración de NaCl",
    "No points yet. Count slides to plot them.": "Todavía no hay puntos. Cuenta portaobjetos para graficarlos.",
    "Points for {n} of 7 slides. The share of plasmolyzed cells rises with the salt.":
      "Puntos de {n} de 7 portaobjetos. La fracción de células plasmolizadas sube con la sal.",
    "It passes 50% at about {c} M NaCl.": "Pasa del 50% en NaCl {c} M, aproximadamente.",

    // Bench 3: the potometer
    "Potometer": "Potómetro",
    "A leafy shoot in a potometer, joined to a 1.0 mL pipette. Condition: {condition}. Leaf area {n} cm².":
      "Una rama con hojas en un potómetro, unida a una pipeta de 1.0 mL. Condición: {condition}. Área foliar {n} cm².",
    "In 30 minutes the shoot took up {v} mL of water.": "En 30 minutos la rama absorbió {v} mL de agua.",
    "Petroleum jelly on the lower surfaces": "Vaselina en el envés de las hojas",
    "Petroleum jelly on the upper surfaces": "Vaselina en el haz de las hojas",
    "Water flow": "Flujo de agua",
    "Leaf area: {n} cm²": "Área foliar: {n} cm²",
    "Condition: {c}": "Condición: {c}",
    "Time": "Tiempo",
    "Pipette reading": "Lectura de la pipeta",
    "Leaf tracing": "Contorno de la hoja",
    "Running 30 minutes. Watch the bubble move toward the shoot.": "Corriendo 30 minutos. Observa cómo la burbuja avanza hacia la rama.",
    "{condition}: the shoot took up {v} mL of water in 30 minutes.": "{condition}: la rama absorbió {v} mL de agua en 30 minutos.",
    "Run 30 minutes": "Correr 30 minutos",
    "{condition}: {v} mL taken up in 30 minutes. Readings every 3 minutes: {list} mL.":
      "{condition}: {v} mL absorbidos en 30 minutos. Lecturas cada 3 minutos: {list} mL.",
    "{condition}: not run yet. Run 30 minutes to read the pipette.": "{condition}: todavía no se corre. Corre 30 minutos para leer la pipeta.",
    "Transpiration in 30 minutes (leaf area {n} cm² = {a} m²)": "Transpiración en 30 minutos (área foliar {n} cm² = {a} m²)",
    "Water taken up (mL)": "Agua absorbida (mL)",
    "Rate (mL/(min·m²))": "Tasa (mL/(min·m²))",
    "The rate column fills in when step 1 of part 3 is right.": "La columna de la tasa se llena cuando el paso 1 de la parte 3 esté correcto.",
    "Graph: water taken up against time": "Gráfica: agua absorbida contra tiempo",
    "No lines yet. Run a condition to draw it.": "Todavía no hay líneas. Corre una condición para dibujarla.",
    "Water taken up over 30 minutes: {list}.": "Agua absorbida en 30 minutos: {list}.",
    "Time (min)": "Tiempo (min)",

    // Bench 4: the leaf peel
    "Microscope: leaf peel": "Microscopio: impresión de la hoja",
    "A nail polish peel of the {surface}, seen through the microscope at 40×: a round field of view of 0.16 mm².":
      "Una impresión de esmalte de uñas del {surface}, vista al microscopio a 40×: un campo visual redondo de 0.16 mm².",
    "Counted: {n} stomata.": "Conteo: {n} estomas.",
    "Stomata counted": "Estomas contados",
    "Field of view at 40×": "Campo visual a 40×",
    "A stoma: a pore between two guard cells": "Un estoma: un poro entre dos células guardianas",
    "Counting. Each stoma gets a ring as the line passes it.": "Contando. Cada estoma recibe un anillo cuando la línea pasa por él.",
    "Counted the {surface}: {n} stomata in the field of view.": "Se contó el {surface}: {n} estomas en el campo visual.",
    "{surface} on the stage.": "{surface} en la platina.",
    "Leaf surface": "Cara de la hoja",
    "Count stomata": "Contar estomas",
    "{surface}: {n} stomata in a field of view of 0.16 mm².": "{surface}: {n} estomas en un campo visual de 0.16 mm².",
    "{surface}: not counted yet.": "{surface}: todavía no se cuenta.",
    "Stomata in one field of view (0.16 mm²)": "Estomas en un campo visual (0.16 mm²)",
    "Surface": "Cara",
    "Density (per mm²)": "Densidad (por mm²)",
    "Each density fills in when its step is right.": "Cada densidad se llena cuando su paso esté correcto.",

    // Part 5's bench: the path of water
    "The path of water through a plant": "El camino del agua a través de una planta",
    "Soil": "Suelo",
    "Root": "Raíz",
    "Stem (xylem)": "Tallo (xilema)",
    "Leaf": "Hoja",
    "Air (50% humidity)": "Aire (50% de humedad)",
    "Typical water potentials: soil {a}, root {b}, stem {c}, leaf {d} and air at 50% humidity about {e} bars. Water moves from higher Ψ to lower Ψ, from the soil to the air.":
      "Potenciales hídricos típicos: suelo {a}, raíz {b}, tallo {c}, hoja {d} y aire con 50% de humedad, unos {e} bares. El agua se mueve de mayor Ψ a menor Ψ, del suelo al aire.",

    // Choice units
    "{v} bars": "{v} bares",
    "{v} M": "{v} M",
    "{v} mL/(min·m²)": "{v} mL/(min·m²)",
    "{v} stomata per mm²": "{v} estomas por mm²",

    // Part 1: dialysis bags
    "Each bag is a tube of dialysis tubing, tied at both ends. Water crosses the tubing, but sucrose and salt do not. Each bag was weighed, then put in a beaker for 30 minutes.":
      "Cada bolsa es un tramo de tubo de diálisis amarrado de los dos extremos. El agua atraviesa el tubo, pero la sacarosa y la sal no. Cada bolsa se pesó y luego se puso en un vaso de precipitados durante 30 minutos.",
    "Ψ = ΨP + ΨS and ΨS = −iCRT, with R = 0.0831 L·bar/(mol·K) and T in kelvin. The bags are loose and the beakers are open, so ΨP = 0 and Ψ = ΨS. Room temperature: {T} °C.":
      "Ψ = ΨP + ΨS y ΨS = −iCRT, con R = 0.0831 L·bar/(mol·K) y T en kelvin. Las bolsas están flojas y los vasos están abiertos, así que ΨP = 0 y Ψ = ΨS. Temperatura del salón: {T} °C.",
    "Step 1. Bag A's beaker holds {c} M sucrose. What is its solute potential at {T} °C?":
      "Paso 1. El vaso de la Bolsa A tiene sacarosa {c} M. ¿Cuál es su potencial osmótico a {T} °C?",
    "Right. ΨS = −iCRT = −(1)({c})(0.0831)({K}) = {value} bars. Sucrose does not ionize, so i = 1.":
      "Correcto. ΨS = −iCRT = −(1)({c})(0.0831)({K}) = {value} bares. La sacarosa no se ioniza, así que i = 1.",
    "Use the temperature in kelvin: {T} + 273 = {K} K.": "Usa la temperatura en kelvin: {T} + 273 = {K} K.",
    "Keep the minus sign: dissolved solute lowers the water potential below that of pure water (0).":
      "Conserva el signo menos: el soluto disuelto baja el potencial hídrico por debajo del del agua pura (0).",
    "Sucrose does not split apart in water, so i = 1.": "La sacarosa no se separa en el agua, así que i = 1.",
    "NaCl splits into two ions, Na⁺ and Cl⁻, so i = 2.": "El NaCl se separa en dos iones, Na⁺ y Cl⁻, así que i = 2.",
    "Step 2. Bag D holds {c} M NaCl. What is the solute potential inside it?":
      "Paso 2. La Bolsa D tiene NaCl {c} M. ¿Cuál es el potencial osmótico dentro de ella?",
    "Right. NaCl splits into Na⁺ and Cl⁻, so i = 2: ΨS = −(2)({c})(0.0831)({K}) = {value} bars.":
      "Correcto. El NaCl se separa en Na⁺ y Cl⁻, así que i = 2: ΨS = −(2)({c})(0.0831)({K}) = {value} bares.",
    "Soak the bags to open steps 3 and 4.": "Remoja las bolsas para abrir los pasos 3 y 4.",
    "Step 3. Bag D's beaker has {co} M sucrose, a higher molarity than the bag's {ci} M NaCl. Which way did water move, and why?":
      "Paso 3. El vaso de la Bolsa D tiene sacarosa {co} M, una molaridad mayor que la del NaCl {ci} M de la bolsa. ¿Hacia dónde se movió el agua, y por qué?",
    "Into the bag: NaCl makes two particles, so the bag has the lower water potential":
      "Hacia adentro de la bolsa: el NaCl forma dos partículas, así que la bolsa tiene el menor potencial hídrico",
    "Out of the bag: the beaker has the higher molarity": "Hacia afuera de la bolsa: el vaso tiene la mayor molaridad",
    "Neither way: the tubing keeps the salt in": "Hacia ningún lado: el tubo no deja salir la sal",
    "Out of the bag: water moves from lower Ψ to higher Ψ": "Hacia afuera de la bolsa: el agua se mueve de menor Ψ a mayor Ψ",
    "Right. Bag D gained {dm} g. Its {ci} M NaCl makes {cp} M of particles, more than the beaker's {co} M sucrose, so the bag has the lower Ψ and water moved in.":
      "Correcto. La Bolsa D ganó {dm} g. Su NaCl {ci} M forma {cp} M de partículas, más que la sacarosa {co} M del vaso, así que la bolsa tiene el menor Ψ y el agua entró.",
    "Look at the mass: Bag D gained {dm} g. Compare water potential, not molarity: NaCl makes two particles for each formula unit.":
      "Mira la masa: la Bolsa D ganó {dm} g. Compara el potencial hídrico, no la molaridad: el NaCl forma dos partículas por cada unidad fórmula.",
    "The tubing keeps the salt in, but water still crosses. Bag D's mass changed by {dm} g.":
      "El tubo no deja salir la sal, pero el agua sí lo atraviesa. La masa de la Bolsa D cambió {dm} g.",
    "Water moves from higher Ψ to lower Ψ, not the other way. And Bag D gained mass, so water moved in.":
      "El agua se mueve de mayor Ψ a menor Ψ, no al revés. Además, la Bolsa D ganó masa, así que el agua entró.",
    "Step 4. Bag C's mass hardly changed ({dm} g). Why?": "Paso 4. La masa de la Bolsa C casi no cambió ({dm} g). ¿Por qué?",
    "Both sides have the same water potential: the NaCl makes as many particles as the sucrose":
      "Los dos lados tienen el mismo potencial hídrico: el NaCl forma tantas partículas como la sacarosa",
    "Water cannot cross the tubing when salt is inside": "El agua no puede atravesar el tubo cuando hay sal adentro",
    "The salt and the sugar react and cancel out": "La sal y el azúcar reaccionan y se anulan",
    "30 minutes is too short for water to move": "30 minutos son muy poco tiempo para que el agua se mueva",
    "Right. {ci} M NaCl makes {cp} M of particles, the same as the {co} M sucrose outside. The two sides have the same Ψ, so water crosses both ways equally: no net movement.":
      "Correcto. El NaCl {ci} M forma {cp} M de partículas, lo mismo que la sacarosa {co} M de afuera. Los dos lados tienen el mismo Ψ, así que el agua cruza igual en los dos sentidos: no hay movimiento neto.",
    "Water crosses the tubing in every bag. In Bag C it crosses both ways at the same rate.":
      "El agua atraviesa el tubo en todas las bolsas. En la Bolsa C cruza en los dos sentidos con la misma rapidez.",
    "Salt and sugar do not react. Compare the particles on each side: {cp} M inside and {co} M outside.":
      "La sal y el azúcar no reaccionan. Compara las partículas de cada lado: {cp} M adentro y {co} M afuera.",
    "Bags A, B and D changed in the same 30 minutes. Bag C did not, because both sides have the same Ψ.":
      "Las Bolsas A, B y D cambiaron en los mismos 30 minutos. La Bolsa C no, porque los dos lados tienen el mismo Ψ.",
    "Water moves toward the lower water potential, and Ψ depends on the number of dissolved particles, not only on molarity. Next, find the water potential of real cells.":
      "El agua se mueve hacia el menor potencial hídrico, y Ψ depende del número de partículas disueltas, no solo de la molaridad. Ahora encuentra el potencial hídrico de células reales.",

    // Part 2: onion cells
    "Red onion epidermis, one cell thick, sits on seven slides of NaCl solution. The red pigment is in each cell's vacuole, so you can see the cell shrink. A cell has plasmolyzed when it has lost so much water that its membrane pulls away from the cell wall.":
      "Epidermis de cebolla morada, de una sola célula de grosor, está en siete portaobjetos con solución de NaCl. El pigmento morado está en la vacuola de cada célula, así que puedes ver cómo se encoge la célula. Una célula está plasmolizada cuando perdió tanta agua que su membrana se separa de la pared celular.",
    "Count the plasmolyzed cells on every slide. When half of the cells have plasmolyzed, the solution's Ψ equals the cells' ΨS, with ΨP = 0.":
      "Cuenta las células plasmolizadas en cada portaobjetos. Cuando la mitad de las células está plasmolizada, el Ψ de la solución es igual al ΨS de las células, con ΨP = 0.",
    "Show the 0 M slide": "Mostrar el portaobjetos de 0 M",
    "Slides counted: {n} of 7.": "Portaobjetos contados: {n} de 7.",
    "Count all seven slides to open steps 1 to 3.": "Cuenta los siete portaobjetos para abrir los pasos 1 a 3.",
    "Step 1. At about what NaCl concentration have half of the cells plasmolyzed?":
      "Paso 1. ¿Aproximadamente a qué concentración de NaCl se ha plasmolizado la mitad de las células?",
    "Right. 50% falls between {lo} M ({plo}%) and {hi} M ({phi}%), so the 50% point is about {value} M NaCl.":
      "Correcto. El 50% queda entre {lo} M ({plo}%) y {hi} M ({phi}%), así que el punto de 50% es aproximadamente NaCl {value} M.",
    "At {lo} M only {plo}% of the cells had plasmolyzed. Estimate between the two slides where the share passes 50%.":
      "Con {lo} M solo el {plo}% de las células se había plasmolizado. Estima entre los dos portaobjetos dónde la fracción pasa del 50%.",
    "At {hi} M already {phi}% had plasmolyzed, more than half. The 50% point is between {lo} M and {hi} M.":
      "Con {hi} M ya el {phi}% se había plasmolizado, más de la mitad. El punto de 50% está entre {lo} M y {hi} M.",
    "Do not halve the concentration here. Read the NaCl concentration at 50%; i = 2 goes in the next step.":
      "Aquí no dividas la concentración entre dos. Lee la concentración de NaCl en el 50%; i = 2 va en el siguiente paso.",
    "Step 2. At that concentration, the cells' Ψ equals the solution's Ψ and ΨP = 0. What is the cells' solute potential, ΨS, at {T} °C?":
      "Paso 2. A esa concentración, el Ψ de las células es igual al Ψ de la solución y ΨP = 0. ¿Cuál es el potencial osmótico de las células, ΨS, a {T} °C?",
    "Right. ΨS = −iCRT = −(2)({c})(0.0831)({K}) = {value} bars, so the cells' sap has about the same solute potential as {c} M NaCl.":
      "Correcto. ΨS = −iCRT = −(2)({c})(0.0831)({K}) = {value} bares, así que la savia de las células tiene más o menos el mismo potencial osmótico que el NaCl {c} M.",
    "Step 3. On the 0 M slide (distilled water) the cells take up water until their Ψ = 0. What is their pressure potential, ΨP?":
      "Paso 3. En el portaobjetos de 0 M (agua destilada), las células absorben agua hasta que su Ψ = 0. ¿Cuál es su potencial de presión, ΨP?",
    "Right. Ψ = ΨP + ΨS = 0, so ΨP = −ΨS = {value} bars. This pressure keeps the cells firm, and the wall keeps them from bursting.":
      "Correcto. Ψ = ΨP + ΨS = 0, así que ΨP = −ΨS = {value} bares. Esta presión mantiene turgentes a las células, y la pared evita que revienten.",
    "ΨP is 0 only in a limp cell. In distilled water the cells are firm: Ψ = ΨP + ΨS = 0, so ΨP = −ΨS.":
      "ΨP es 0 solo en una célula flácida. En agua destilada las células están turgentes: Ψ = ΨP + ΨS = 0, así que ΨP = −ΨS.",
    "Pressure potential in a firm plant cell is positive: the wall pushes back on the cell.":
      "El potencial de presión en una célula vegetal turgente es positivo: la pared empuja de regreso a la célula.",
    "Ψ = ΨP + ΨS = 0, so ΨP is the same size as ΨS, not twice it.": "Ψ = ΨP + ΨS = 0, así que ΨP tiene el mismo tamaño que ΨS, no el doble.",
    "Plant cells pull in water by their solute potential and are kept firm by their pressure potential. Next, follow water out through the leaves of a whole plant.":
      "Las células vegetales jalan agua por su potencial osmótico y se mantienen turgentes por su potencial de presión. Ahora sigue el agua hacia afuera por las hojas de una planta completa.",

    // Part 3: transpiration
    "A leafy shoot is sealed into a potometer: a tube of water joined to a 1.0 mL pipette. As the leaves lose water vapor through their stomata (transpiration), the shoot pulls up water and the bubble in the pipette moves. The pipette is read every 3 minutes for 30 minutes.":
      "Una rama con hojas está sellada en un potómetro: un tubo con agua unido a una pipeta de 1.0 mL. Cuando las hojas pierden vapor de agua por sus estomas (transpiración), la rama jala agua hacia arriba y la burbuja de la pipeta se mueve. La pipeta se lee cada 3 minutos durante 30 minutos.",
    "Leaf area: {n} squares of 1 cm² = {a} m². Room air is the control.": "Área foliar: {n} cuadros de 1 cm² = {a} m². El aire del salón es el control.",
    "Show room air": "Mostrar aire del salón",
    "Run room air to open step 1.": "Corre el aire del salón para abrir el paso 1.",
    "Water taken up: {v} mL": "Agua absorbida: {v} mL",
    "Time: 30 min": "Tiempo: 30 min",
    "Leaf area: {a} m²": "Área foliar: {a} m²",
    "Step 1. What is the rate of transpiration in room air, in mL/(min·m²)?": "Paso 1. ¿Cuál es la tasa de transpiración con el aire del salón, en mL/(min·m²)?",
    "Right. Rate = {v} mL ÷ 30 min ÷ {a} m² = {value} mL/(min·m²). Dividing by leaf area lets you compare plants of different sizes.":
      "Correcto. Tasa = {v} mL ÷ 30 min ÷ {a} m² = {value} mL/(min·m²). Dividir entre el área foliar te permite comparar plantas de distintos tamaños.",
    "Divide by the time too: the rate is per minute.": "Divide también entre el tiempo: la tasa es por minuto.",
    "That is mL per minute for the whole shoot. Divide by the leaf area, {a} m², too.": "Eso son mL por minuto de toda la rama. Divide también entre el área foliar, {a} m².",
    "Use the time in minutes, 30 min, not hours.": "Usa el tiempo en minutos, 30 min, no en horas.",
    "Change one condition at a time": "Cambia una condición a la vez",
    "Run the fan, the lamp and the plastic bag. Then run petroleum jelly on the lower surfaces and on the upper surfaces.":
      "Corre el ventilador, la lámpara y la bolsa de plástico. Luego corre la vaselina en el envés y en el haz.",
    "Conditions run: {n} of 6.": "Condiciones corridas: {n} de 6.",
    "Run the fan, the lamp and the plastic bag to open steps 2 and 3.": "Corre el ventilador, la lámpara y la bolsa de plástico para abrir los pasos 2 y 3.",
    "Step 2. Which condition raised the rate the most, and why?": "Paso 2. ¿Qué condición aumentó más la tasa, y por qué?",
    "The fan: moving air carries away the humid air next to the leaves": "El ventilador: el aire en movimiento se lleva el aire húmedo junto a las hojas",
    "The lamp: light always speeds up transpiration the most": "La lámpara: la luz siempre es lo que más acelera la transpiración",
    "The plastic bag: it keeps the leaves warm": "La bolsa de plástico: mantiene calientes las hojas",
    "The fan: the wind pushes water into the stem": "El ventilador: el viento empuja el agua hacia el tallo",
    "Right. The fan raised the rate from {room} to {fan} mL/(min·m²). Moving air carries away the humid air next to the leaves, so the air at the leaf surface stays dry and its Ψ stays very low.":
      "Correcto. El ventilador aumentó la tasa de {room} a {fan} mL/(min·m²). El aire en movimiento se lleva el aire húmedo junto a las hojas, así que el aire en la superficie de la hoja sigue seco y su Ψ sigue muy bajo.",
    "The lamp raised the rate to {lamp} mL/(min·m²), but the fan raised it more, to {fan}.": "La lámpara aumentó la tasa a {lamp} mL/(min·m²), pero el ventilador la aumentó más, a {fan}.",
    "The plastic bag lowered the rate, to {humid} mL/(min·m²).": "La bolsa de plástico disminuyó la tasa, a {humid} mL/(min·m²).",
    "The fan did raise the rate the most, to {fan} mL/(min·m²), but not by pushing water into the stem. It dries the air at the leaf surface.":
      "El ventilador sí aumentó más la tasa, a {fan} mL/(min·m²), pero no porque empuje el agua hacia el tallo. Seca el aire en la superficie de la hoja.",
    "Step 3. In the plastic bag the rate fell to {humid} mL/(min·m²). Why?": "Paso 3. Dentro de la bolsa de plástico la tasa bajó a {humid} mL/(min·m²). ¿Por qué?",
    "The air in the bag is humid, so the gradient in Ψ from leaf to air is smaller": "El aire dentro de la bolsa está húmedo, así que el gradiente de Ψ de la hoja al aire es menor",
    "The bag blocks the light": "La bolsa tapa la luz",
    "All of the stomata close, so no water leaves": "Todos los estomas se cierran, así que no sale agua",
    "The bag cools the leaves": "La bolsa enfría las hojas",
    "Right. Water vapor builds up in the bag, so the air around the leaves has a higher (less negative) Ψ. The gradient from leaf to air is smaller, so less water leaves.":
      "Correcto. El vapor de agua se acumula en la bolsa, así que el aire alrededor de las hojas tiene un Ψ mayor (menos negativo). El gradiente de la hoja al aire es menor, así que sale menos agua.",
    "The bag is clear, so light still reaches the leaves. Look at the air inside the bag: it is humid.":
      "La bolsa es transparente, así que la luz sí llega a las hojas. Fíjate en el aire dentro de la bolsa: está húmedo.",
    "The rate did not fall to 0, so water still left the leaves. The air in the bag is humid.":
      "La tasa no bajó a 0, así que el agua sí siguió saliendo de las hojas. El aire dentro de la bolsa está húmedo.",
    "The bag does not cool the leaves. It traps water vapor, so the air around the leaves is humid.":
      "La bolsa no enfría las hojas. Atrapa el vapor de agua, así que el aire alrededor de las hojas está húmedo.",
    "Run both petroleum jelly conditions to open step 4.": "Corre las dos condiciones con vaselina para abrir el paso 4.",
    "Step 4. Jelly on the lower surfaces cut the rate to {low} mL/(min·m²); jelly on the upper surfaces, to {up}. What does that tell you?":
      "Paso 4. La vaselina en el envés bajó la tasa a {low} mL/(min·m²); la vaselina en el haz, a {up}. ¿Qué te dice eso?",
    "Most of the water leaves through the lower surface, where most stomata are": "La mayor parte del agua sale por el envés, donde está la mayoría de los estomas",
    "Most stomata are on the upper surface": "La mayoría de los estomas está en el haz",
    "The jelly soaks up water from the leaves": "La vaselina absorbe agua de las hojas",
    "Both surfaces lose about the same amount of water": "Las dos caras pierden más o menos la misma cantidad de agua",
    "Right. Jelly on the lower surfaces cut the rate to {low}, but jelly on the upper surfaces only to {up} mL/(min·m²). Most of the water leaves through the lower surface, so most stomata must be there.":
      "Correcto. La vaselina en el envés bajó la tasa a {low}, pero la vaselina en el haz solo a {up} mL/(min·m²). La mayor parte del agua sale por el envés, así que ahí debe estar la mayoría de los estomas.",
    "Jelly on the upper surfaces hardly changed the rate. Blocking the lower surfaces cut it much more.":
      "La vaselina en el haz casi no cambió la tasa. Tapar el envés la bajó mucho más.",
    "Petroleum jelly does not soak up water. It seals the surface it covers, so water vapor cannot leave through those stomata.":
      "La vaselina no absorbe agua. Sella la cara que cubre, así que el vapor de agua no puede salir por esos estomas.",
    "Compare the two rates: {low} and {up} mL/(min·m²). Blocking the lower surfaces cut the rate much more.":
      "Compara las dos tasas: {low} y {up} mL/(min·m²). Tapar el envés bajó la tasa mucho más.",
    "Transpiration pulls water up from the roots. Moving air and light speed it up, humid air slows it, and sealing the stomata stops most of it. Next, count the stomata on each surface.":
      "La transpiración jala el agua desde las raíces. El aire en movimiento y la luz la aceleran, el aire húmedo la frena y sellar los estomas detiene la mayor parte. Ahora cuenta los estomas de cada cara.",

    // Part 4: stomata
    "Clear nail polish painted on a leaf dries into a peel that keeps the shape of the leaf's surface. Under the microscope each stoma is a pore between two guard cells.":
      "El esmalte de uñas transparente que se pinta sobre una hoja se seca y forma una impresión que conserva la forma de la superficie de la hoja. Al microscopio, cada estoma es un poro entre dos células guardianas.",
    "The field of view at 40× is a circle 0.45 mm across, with an area of 0.16 mm². Count both surfaces.":
      "El campo visual a 40× es un círculo de 0.45 mm de diámetro, con un área de 0.16 mm². Cuenta las dos caras.",
    "Show the lower surface": "Mostrar el envés",
    "Count the lower surface to open step 1.": "Cuenta el envés para abrir el paso 1.",
    "Step 1. You counted {n} stomata on the lower surface. What is the stomatal density, in stomata per mm²?":
      "Paso 1. Contaste {n} estomas en el envés. ¿Cuál es la densidad estomática, en estomas por mm²?",
    "Right. Density = {n} ÷ 0.16 mm² = {value} stomata per mm².": "Correcto. Densidad = {n} ÷ 0.16 mm² = {value} estomas por mm².",
    "Divide by the area of the field, do not multiply: density is stomata per mm².": "Divide entre el área del campo, no multipliques: la densidad es estomas por mm².",
    "Use the field's area, 0.16 mm², not its diameter.": "Usa el área del campo, 0.16 mm², no su diámetro.",
    "That is the count in one field. Divide by the field's area, 0.16 mm², to get stomata per mm².":
      "Ese es el conteo en un campo. Divide entre el área del campo, 0.16 mm², para obtener estomas por mm².",
    "Count the upper surface to open step 2.": "Cuenta el haz para abrir el paso 2.",
    "Step 2. You counted {n} stomata on the upper surface. What is its stomatal density, in stomata per mm²?":
      "Paso 2. Contaste {n} estomas en el haz. ¿Cuál es su densidad estomática, en estomas por mm²?",
    "Step 3. This leaf, like most leaves, has far more stomata on its lower surface. Why is that a good place for them?":
      "Paso 3. Esta hoja, como la mayoría de las hojas, tiene muchos más estomas en el envés. ¿Por qué es un buen lugar para ellos?",
    "The lower surface is shaded and cooler, so less water is lost": "El envés está a la sombra y más fresco, así que se pierde menos agua",
    "Gravity pulls water vapor down and out of the leaf": "La gravedad jala el vapor de agua hacia abajo y fuera de la hoja",
    "CO₂ can only enter from below": "El CO₂ solo puede entrar por abajo",
    "Stomata on top would block the light": "Los estomas arriba taparían la luz",
    "Right. The lower surface is shaded and cooler, so open stomata there lose less water while still letting in CO₂.":
      "Correcto. El envés está a la sombra y más fresco, así que ahí los estomas abiertos pierden menos agua y aun así dejan entrar CO₂.",
    "Water vapor leaves by diffusion, not by gravity.": "El vapor de agua sale por difusión, no por gravedad.",
    "CO₂ can enter through stomata on either surface. The lower surface is shaded and cooler, so it loses less water.":
      "El CO₂ puede entrar por los estomas de cualquiera de las dos caras. El envés está a la sombra y más fresco, así que pierde menos agua.",
    "Stomata do not block light from the cells below. The lower surface is shaded and cooler, so it loses less water.":
      "Los estomas no les tapan la luz a las células de abajo. El envés está a la sombra y más fresco, así que pierde menos agua.",
    "Stomata let CO₂ in and water vapor out. Most are on the shaded lower surface, where less water is lost. Next, explain what the fan did.":
      "Los estomas dejan entrar el CO₂ y salir el vapor de agua. La mayoría está en el envés, a la sombra, donde se pierde menos agua. Ahora explica lo que hizo el ventilador.",

    // Part 5: claim, evidence and reasoning
    "How does a fan change the rate of transpiration, and why?": "¿Cómo cambia un ventilador la tasa de transpiración, y por qué?",
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your part 3 results and the path of water on the bench.":
      "Arma una explicación. Toca una palabra de cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados de la parte 3 y el camino del agua en la mesa.",
    "Run room air and the fan in part 3 first, so the bench shows their results.":
      "Primero corre el aire del salón y el ventilador en la parte 3, para que la mesa muestre sus resultados.",
    "The fan {effect} the rate of transpiration.": "El ventilador {effect} la tasa de transpiración.",
    "raised": "aumentó",
    "lowered": "disminuyó",
    "did not change": "no cambió",
    "With the fan the shoot took up water at {fan} mL/(min·m²), compared with {room} mL/(min·m²) in room air.":
      "Con el ventilador la rama absorbió agua a {fan} mL/(min·m²), comparado con {room} mL/(min·m²) con el aire del salón.",
    "Water moves from {dir}. Moving air carries away the {what} next to the leaf, so the air at the leaf surface keeps a {air} water potential. The gradient from leaf to air stays {grad}, so water vapor diffuses out through the {exit} faster.":
      "El agua se mueve de {dir}. El aire en movimiento se lleva {what} junto a la hoja, así que el aire en la superficie de la hoja mantiene un potencial hídrico {air}. El gradiente de la hoja al aire sigue siendo {grad}, así que el vapor de agua se difunde más rápido hacia afuera a través de {exit}.",
    "higher to lower water potential": "mayor a menor potencial hídrico",
    "lower to higher water potential": "menor a mayor potencial hídrico",
    "lower to higher pressure": "menor a mayor presión",
    "humid air": "el aire húmedo",
    "cold air": "el aire frío",
    "carbon dioxide": "el dióxido de carbono",
    "very low (very negative)": "muy bajo (muy negativo)",
    "high (close to 0)": "alto (cercano a 0)",
    "zero": "igual a cero",
    "steep": "pronunciado",
    "small": "pequeño",
    "flat": "plano",
    "stomata": "los estomas",
    "roots": "las raíces",
    "cuticle": "la cutícula",
    "Word bank: what the fan did": "Banco de palabras: lo que hizo el ventilador",
    "Word bank: the fan's rate": "Banco de palabras: la tasa con el ventilador",
    "Word bank: which way water moves": "Banco de palabras: hacia dónde se mueve el agua",
    "Word bank: what the moving air carries away": "Banco de palabras: lo que se lleva el aire en movimiento",
    "Word bank: the air's water potential": "Banco de palabras: el potencial hídrico del aire",
    "Word bank: the gradient": "Banco de palabras: el gradiente",
    "Word bank: where water vapor leaves": "Banco de palabras: por dónde sale el vapor de agua",
    "Choose what the fan did.": "Elige lo que hizo el ventilador.",
    "Compare the fan's rate with room air's in part 3.": "Compara la tasa con el ventilador con la del aire del salón en la parte 3.",
    "Use the fan's rate from your part 3 table.": "Usa la tasa con el ventilador de tu tabla de la parte 3.",
    "Water always moves from higher Ψ to lower Ψ: from the soil, up through the plant, to the air.":
      "El agua siempre se mueve de mayor Ψ a menor Ψ: del suelo, hacia arriba por la planta, al aire.",
    "Water vapor builds up in still air next to the leaf. Moving air carries that humid air away.":
      "El vapor de agua se acumula en el aire quieto junto a la hoja. El aire en movimiento se lleva ese aire húmedo.",
    "Dry air has a very negative water potential, far below the leaf's.": "El aire seco tiene un potencial hídrico muy negativo, muy por debajo del de la hoja.",
    "A big difference in Ψ between leaf and air is a steep gradient, and a steep gradient moves water faster.":
      "Una gran diferencia de Ψ entre la hoja y el aire es un gradiente pronunciado, y un gradiente pronunciado mueve el agua más rápido.",
    "Water vapor leaves the leaf through its stomata; the cuticle is waxy and holds water in.":
      "El vapor de agua sale de la hoja por sus estomas; la cutícula es cerosa y retiene el agua.",
    "Water moves from higher to lower water potential: from a solution into a cell, from the soil into a root, and from a leaf into the air. Anything that changes Ψ on one side changes how fast water moves.":
      "El agua se mueve de mayor a menor potencial hídrico: de una solución a una célula, del suelo a una raíz y de una hoja al aire. Cualquier cosa que cambie Ψ de un lado cambia qué tan rápido se mueve el agua.",
    "Room temperature": "Temperatura del salón",
    "{n} of 50 plasmolyzed": "{n} de 50 plasmolizadas",
    "50% plasmolysis": "50% de plasmólisis",
    "Cells' ΨS": "ΨS de las células",
    "{n} stomata": "{n} estomas",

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
    // Lab check questions
    "Bag D's beaker": "El vaso de la Bolsa D",
    "Bag D's beaker holds {co} M sucrose. What is its solute potential at {T} °C, in bars?":
      "El vaso de la Bolsa D tiene sacarosa {co} M. ¿Cuál es su potencial osmótico a {T} °C, en bares?",
    "ΨS = −iCRT = −(1)({co})(0.0831)({K}) = {dRight} bars.": "ΨS = −iCRT = −(1)({co})(0.0831)({K}) = {dRight} bares.",
    "The 0.25 M slide": "El portaobjetos de 0.25 M",
    "The cells on the 0.25 M NaCl slide sit in an open drop of solution, so its ΨP = 0. What is the water potential of the 0.25 M NaCl at {T} °C, in bars?":
      "Las células del portaobjetos de NaCl 0.25 M están en una gota abierta de solución, así que su ΨP = 0. ¿Cuál es el potencial hídrico del NaCl 0.25 M a {T} °C, en bares?",
    "Ψ = ΨS = −iCRT = −(2)(0.25)(0.0831)({K}) = {sRight} bars. That is lower than the cells' ΨS of about {cells} bars, so most cells on this slide have lost water and plasmolyzed.":
      "Ψ = ΨS = −iCRT = −(2)(0.25)(0.0831)({K}) = {sRight} bares. Es menor que el ΨS de las células, de unos {cells} bares, así que la mayoría de las células de este portaobjetos perdió agua y se plasmolizó.",
    "Rate with the fan": "La tasa con el ventilador",
    "Run the fan for 30 minutes. The leaf area is {a} m². What is the rate of transpiration with the fan, in mL/(min·m²)?":
      "Corre el ventilador 30 minutos. El área foliar es {a} m². ¿Cuál es la tasa de transpiración con el ventilador, en mL/(min·m²)?",
    "With the fan the shoot took up {fv} mL in 30 minutes. Rate = {fv} mL ÷ 30 min ÷ {a} m² = {fRight} mL/(min·m²).":
      "Con el ventilador la rama absorbió {fv} mL en 30 minutos. Tasa = {fv} mL ÷ 30 min ÷ {a} m² = {fRight} mL/(min·m²).",
    "Lower and upper surfaces": "El envés y el haz",
    "Count both surfaces. How many times as many stomata per mm² does the lower surface have as the upper surface?":
      "Cuenta las dos caras. ¿Cuántas veces más estomas por mm² tiene el envés que el haz?",
    "That is the difference in density. Divide the lower density by the upper density to find how many times as many.":
      "Esa es la diferencia de densidad. Divide la densidad del envés entre la del haz para saber cuántas veces más.",
    "That is upper ÷ lower. Divide the lower density by the upper density.": "Eso es haz ÷ envés. Divide la densidad del envés entre la del haz.",
    "That is the total of the two densities. Divide the lower density by the upper density.": "Esa es la suma de las dos densidades. Divide la densidad del envés entre la del haz.",
    "Lower: {nl} ÷ 0.16 mm² = {dl} per mm². Upper: {nu} ÷ 0.16 mm² = {du} per mm². {dl} ÷ {du} = {rRight}, so the lower surface has {rRight} times as many stomata.":
      "Envés: {nl} ÷ 0.16 mm² = {dl} por mm². Haz: {nu} ÷ 0.16 mm² = {du} por mm². {dl} ÷ {du} = {rRight}, así que el envés tiene {rRight} veces más estomas.",
    "Why the lamp raised the rate": "Por qué la lámpara aumentó la tasa",
    "Run the lamp. The rate rose from {room} mL/(min·m²) in room air to {lampRate} mL/(min·m²). Why?":
      "Corre la lámpara. La tasa subió de {room} mL/(min·m²) con el aire del salón a {lampRate} mL/(min·m²). ¿Por qué?",
    "Light opens the stomata and warms the leaf, so more water vapor leaves": "La luz abre los estomas y calienta la hoja, así que sale más vapor de agua",
    "Light pushes water up the stem": "La luz empuja el agua hacia arriba por el tallo",
    "The lamp makes the air around the leaves more humid": "La lámpara hace más húmedo el aire alrededor de las hojas",
    "Light closes the stomata, so water builds up and is forced out": "La luz cierra los estomas, así que el agua se acumula y sale a la fuerza",
    "Light does not push water. Water is pulled up as water vapor leaves the leaves through their stomata.":
      "La luz no empuja el agua. El agua se jala hacia arriba conforme el vapor de agua sale de las hojas por sus estomas.",
    "Humid air would lower the rate, as the plastic bag did. The lamp warms the leaf and opens the stomata.":
      "El aire húmedo bajaría la tasa, como lo hizo la bolsa de plástico. La lámpara calienta la hoja y abre los estomas.",
    "Closed stomata would lower the rate. Light opens the stomata for photosynthesis.": "Los estomas cerrados bajarían la tasa. La luz abre los estomas para la fotosíntesis.",
    "Guard cells open the stomata in light, so CO₂ can get in for photosynthesis, and the lamp warms the leaf, so more water evaporates inside it. More water vapor leaves, and the rate rose to {lampRate} mL/(min·m²).":
      "Las células guardianas abren los estomas con la luz, para que entre el CO₂ para la fotosíntesis, y la lámpara calienta la hoja, así que se evapora más agua dentro de ella. Sale más vapor de agua, y la tasa subió a {lampRate} mL/(min·m²)."
  };
  const copy = Object.freeze({title: "Water Potential and Transpiration Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no potential, rate or density is written here. Each wrong choice is a common mistake. setup is the part
  // and settings the question needs. The question ids and titles are also the completion code's stat keys and labels
  // (WPLC).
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
      {id: "beaker", title: "Bag D's beaker", setup: {part: 1, bag: "D"},
        question: "Bag D's beaker holds {co} M sucrose. What is its solute potential at {T} °C, in bars?",
        choices: [["right", "{dRight}", null], ["celsius", "{dCelsius}", "celsius"], ["positive", "{dPositive}", "positive"], ["ion", "{dIon}", "ion"]],
        feedback: {
          celsius: "Use the temperature in kelvin: {T} + 273 = {K} K.",
          positive: "Keep the minus sign: dissolved solute lowers the water potential below that of pure water (0).",
          ion: "Sucrose does not split apart in water, so i = 1."
        },
        explanation: "ΨS = −iCRT = −(1)({co})(0.0831)({K}) = {dRight} bars."},
      {id: "slide", title: "The 0.25 M slide", setup: {part: 2, slide: 5},
        question: "The cells on the 0.25 M NaCl slide sit in an open drop of solution, so its ΨP = 0. What is the water potential of the 0.25 M NaCl at {T} °C, in bars?",
        choices: [["right", "{sRight}", null], ["celsius", "{sCelsius}", "celsius"], ["positive", "{sPositive}", "positive"], ["ion", "{sIon}", "ion"]],
        feedback: {
          celsius: "Use the temperature in kelvin: {T} + 273 = {K} K.",
          positive: "Keep the minus sign: dissolved solute lowers the water potential below that of pure water (0).",
          ion: "NaCl splits into two ions, Na⁺ and Cl⁻, so i = 2."
        },
        explanation: "Ψ = ΨS = −iCRT = −(2)(0.25)(0.0831)({K}) = {sRight} bars. That is lower than the cells' ΨS of about {cells} bars, so most cells on this slide have lost water and plasmolyzed."},
      {id: "fan", title: "Rate with the fan", setup: {part: 3, condition: "fan"},
        question: "Run the fan for 30 minutes. The leaf area is {a} m². What is the rate of transpiration with the fan, in mL/(min·m²)?",
        choices: [["right", "{fRight}", null], ["notime", "{fNotime}", "notime"], ["noarea", "{fNoarea}", "noarea"], ["hours", "{fHours}", "hours"]],
        feedback: {
          notime: "Divide by the time too: the rate is per minute.",
          noarea: "That is mL per minute for the whole shoot. Divide by the leaf area, {a} m², too.",
          hours: "Use the time in minutes, 30 min, not hours."
        },
        explanation: "With the fan the shoot took up {fv} mL in 30 minutes. Rate = {fv} mL ÷ 30 min ÷ {a} m² = {fRight} mL/(min·m²)."},
      {id: "ratio", title: "Lower and upper surfaces", setup: {part: 4, surface: "upper"},
        question: "Count both surfaces. How many times as many stomata per mm² does the lower surface have as the upper surface?",
        choices: [["right", "{rRight}", null], ["diff", "{rDiff}", "diff"], ["inverse", "{rInverse}", "inverse"], ["sum", "{rSum}", "sum"]],
        feedback: {
          diff: "That is the difference in density. Divide the lower density by the upper density to find how many times as many.",
          inverse: "That is upper ÷ lower. Divide the lower density by the upper density.",
          sum: "That is the total of the two densities. Divide the lower density by the upper density."
        },
        explanation: "Lower: {nl} ÷ 0.16 mm² = {dl} per mm². Upper: {nu} ÷ 0.16 mm² = {du} per mm². {dl} ÷ {du} = {rRight}, so the lower surface has {rRight} times as many stomata."},
      {id: "lamp", title: "Why the lamp raised the rate", setup: {part: 3, condition: "lamp"},
        question: "Run the lamp. The rate rose from {room} mL/(min·m²) in room air to {lampRate} mL/(min·m²). Why?",
        choices: [["right", "Light opens the stomata and warms the leaf, so more water vapor leaves", null],
          ["push", "Light pushes water up the stem", "push"],
          ["humid", "The lamp makes the air around the leaves more humid", "humid"],
          ["close", "Light closes the stomata, so water builds up and is forced out", "close"]],
        feedback: {
          push: "Light does not push water. Water is pulled up as water vapor leaves the leaves through their stomata.",
          humid: "Humid air would lower the rate, as the plastic bag did. The lamp warms the leaf and opens the stomata.",
          close: "Closed stomata would lower the rate. Light opens the stomata for photosynthesis."
        },
        explanation: "Guard cells open the stomata in light, so CO₂ can get in for photosynthesis, and the lamp warms the leaf, so more water evaporates inside it. More water vapor leaves, and the rate rose to {lampRate} mL/(min·m²)."}
    ]

  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="water-potential-lab"]');
  if (root) root.addEventListener("zsa-wp:request-data", event => event.detail.receive(api));
}());
