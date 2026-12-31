(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary: solución concentrada (stock solution), matraz aforado,
  // línea de aforo, pipeta volumétrica, solución estándar and estándares, colorímetro, absorbancia, curva de
  // calibración, alícuota, sulfato de cobre(II), agua destilada, menisco, número de ensayo. New terms (nivel de acción,
  // llave for a tap, factor de dilución, fuera de rango, reactivo de color, técnico de calidad del agua) are in
  // SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units stay as written (M, mol/L, mg/L, mL, g).
  const es = {
    // Page, header and dialogs
    "Is This Water Safe? Copper Dilution Lab": "¿Es segura esta agua? Laboratorio de dilución de cobre",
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
    "You are a water quality technician. Find out which of four taps in a town have too much copper in their water.":
      "Eres técnico de calidad del agua. Averigua cuáles de las cuatro llaves de un pueblo tienen demasiado cobre en el agua.",
    "Part 1: Change the action level for copper, 1.3 mg/L, to mol/L.": "Parte 1: Convierte a mol/L el nivel de acción del cobre, 1.3 mg/L.",
    "Part 2: Dilute a stock solution in two steps to make four standards, and calibrate the colorimeter with them.":
      "Parte 2: Diluye una solución concentrada en dos pasos para preparar cuatro estándares, y calibra el colorímetro con ellos.",
    "Part 3: Test each tap. Dilute any sample that reads Over range, and test it again.":
      "Parte 3: Analiza cada llave. Diluye cualquier muestra que marque Fuera de rango y analízala otra vez.",
    "Part 4: Use the dilution factor to find the copper in the tap water, then decide which taps are safe.":
      "Parte 4: Usa el factor de dilución para encontrar el cobre del agua de cada llave y luego decide cuáles son seguras.",
    "Copy your data into your worksheet and write your claim, evidence and reasoning.":
      "Copia tus datos en tu hoja de trabajo y escribe tu afirmación, tu evidencia y tu razonamiento.",
    "Nothing is graded, saved or sent. The run number lets your teacher open the same numbers.":
      "Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos números.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    "Lab progress": "Progreso del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "About this model": "Acerca de este modelo",
    "The limit is the action level for copper in drinking water set by the US Environmental Protection Agency: 1.3 mg/L. If more than a few homes in a town are above it, the water system has to act, for example by making the water less corrosive to copper pipes.":
      "El límite es el nivel de acción del cobre en el agua potable que fija la Agencia de Protección Ambiental de Estados Unidos: 1.3 mg/L. Si más de unas cuantas casas de un pueblo lo rebasan, el sistema de agua tiene que actuar, por ejemplo, haciendo que el agua corroa menos las tuberías de cobre.",
    "Copper ions are almost colorless at these concentrations, so water test kits add a color reagent (bicinchoninate) that turns copper purple. The absorbance of the purple color is proportional to the concentration (Beer's law), so the colorimeter is calibrated with standards and reads only up to the top standard.":
      "Los iones de cobre casi no tienen color a estas concentraciones, así que los kits para analizar agua agregan un reactivo de color (bicinconinato) que vuelve morado el cobre. La absorbancia del color morado es proporcional a la concentración (ley de Beer), así que el colorímetro se calibra con estándares y solo lee hasta el estándar más alto.",
    "The four taps get four different results in every run: one is safe, one is above the limit, one is far above it, and one is above it but looks safe if you forget the dilution factor. Which tap is which changes with the run number (a seed), so the same run number always gives the same taps.":
      "Las cuatro llaves dan cuatro resultados distintos en cada ensayo: una es segura, una está por encima del límite, una está muy por encima y una está por encima pero parece segura si olvidas el factor de dilución. Cuál llave es cuál cambia con el número de ensayo (una semilla), así que el mismo número de ensayo siempre da las mismas llaves.",
    "For dilute water, 1 mg/L is the same as 1 ppm (part per million), because 1 L of water has a mass of about 1 kg. That shortcut works only for water.":
      "En agua diluida, 1 mg/L es lo mismo que 1 ppm (parte por millón), porque 1 L de agua tiene una masa de más o menos 1 kg. Ese atajo solo funciona con agua.",

    // Parts, list words and readings
    "{a} and {b}": "{a} y {b}",
    "{a}, {b} and {c}": "{a}, {b} y {c}",
    "Set the limit": "Fijar el límite",
    "Make the standards": "Preparar los estándares",
    "Test the taps": "Analizar las llaves",
    "Decide which taps are safe": "Decidir qué llaves son seguras",
    "Part {n} of 4": "Parte {n} de 4",
    "Go on to {part}.": "Sigue con {part}.",
    "Tap {tap}": "Llave {tap}",
    "Over range": "Fuera de rango",
    "Tap {tap}, diluted (5.00 mL to 25.00 mL)": "Llave {tap}, diluida (5.00 mL a 25.00 mL)",
    "Next: {action}": "Siguiente: {action}",
    "Working. Please wait.": "Trabajando. Espera, por favor.",

    // Actions
    "Pipetting 10.00 mL of the stock solution into the flask.": "Midiendo con la pipeta 10.00 mL de la solución concentrada en el matraz.",
    "Filling the flask to the line with distilled water.": "Llenando el matraz con agua destilada hasta la línea de aforo.",
    "Making the four standards.": "Preparando los cuatro estándares.",
    "Adding the color reagent and measuring the standards.": "Agregando el reactivo de color y midiendo los estándares.",
    "Diluting the sample from tap {tap}.": "Diluyendo la muestra de la llave {tap}.",
    "Testing the sample.": "Analizando la muestra.",
    "10.00 mL of 0.0100 M copper(II) sulfate is in the 100.0 mL volumetric flask.": "Hay 10.00 mL de sulfato de cobre(II) 0.0100 M en el matraz aforado de 100.0 mL.",
    "The flask is filled to the line and mixed. It holds 100.0 mL of solution.": "El matraz está lleno hasta la línea de aforo y mezclado. Contiene 100.0 mL de solución.",
    "The four standards are made: 1.00, 2.00, 3.00 and 4.00 × 10⁻⁵ M.": "Los cuatro estándares están listos: 1.00, 2.00, 3.00 y 4.00 × 10⁻⁵ M.",
    "The colorimeter is calibrated from 0 to 4.00 × 10⁻⁵ M. The absorbances are in the Calibration table.":
      "El colorímetro está calibrado de 0 a 4.00 × 10⁻⁵ M. Las absorbancias están en la tabla Calibración.",
    "The sample from tap {tap} is diluted: 5.00 mL in a 25.00 mL flask, filled to the line.": "La muestra de la llave {tap} está diluida: 5.00 mL en un matraz de 25.00 mL, lleno hasta la línea de aforo.",
    "Tap {tap}: Over range. The sample is darker than the top standard, so the colorimeter cannot read it.":
      "Llave {tap}: Fuera de rango. La muestra es más oscura que el estándar más alto, así que el colorímetro no puede leerla.",
    "Tap {tap}: {value}. The reading is in the Data table.": "Llave {tap}: {value}. La lectura está en la tabla Datos.",
    "Tap {tap}, diluted: {value}. The reading is in the Data table.": "Llave {tap}, diluida: {value}. La lectura está en la tabla Datos.",
    "Pipet 10.00 mL of the 0.0100 M stock solution into a 100.0 mL volumetric flask": "Mide con la pipeta 10.00 mL de la solución concentrada 0.0100 M en un matraz aforado de 100.0 mL",
    "Fill the flask to the line with distilled water and mix": "Llena el matraz con agua destilada hasta la línea de aforo y mezcla",
    "Make the four standards": "Prepara los cuatro estándares",
    "Add the color reagent to each standard and calibrate the colorimeter": "Agrega el reactivo de color a cada estándar y calibra el colorímetro",
    "Test tap {tap}": "Analiza la llave {tap}",
    "Dilute tap {tap}: 5.00 mL into a 25.00 mL volumetric flask": "Diluye la llave {tap}: 5.00 mL en un matraz aforado de 25.00 mL",
    "Test the diluted sample from tap {tap}": "Analiza la muestra diluida de la llave {tap}",
    "The stock solution is 0.0100 M copper(II) sulfate. A volumetric pipet delivers exactly 10.00 mL. Wear goggles: copper(II) sulfate is harmful if swallowed.":
      "La solución concentrada es sulfato de cobre(II) 0.0100 M. Una pipeta volumétrica entrega exactamente 10.00 mL. Usa lentes de seguridad: el sulfato de cobre(II) es dañino si se traga.",
    "Add distilled water until the bottom of the meniscus sits on the line, then stopper the flask and turn it over several times. The final volume is 100.0 mL.":
      "Agrega agua destilada hasta que la parte inferior del menisco quede en la línea de aforo; luego tapa el matraz e inviértelo varias veces. El volumen final es 100.0 mL.",
    "Pipet 1.00, 2.00, 3.00 and 4.00 mL of the 1.00 × 10⁻³ M solution into four 100.0 mL volumetric flasks, and fill each to the line. They are 1.00, 2.00, 3.00 and 4.00 × 10⁻⁵ M.":
      "Mide con la pipeta 1.00, 2.00, 3.00 y 4.00 mL de la solución 1.00 × 10⁻³ M en cuatro matraces aforados de 100.0 mL y llena cada uno hasta la línea de aforo. Quedan de 1.00, 2.00, 3.00 y 4.00 × 10⁻⁵ M.",
    "Copper ions are almost colorless this dilute. The color reagent turns them purple: the more copper, the darker the purple. The reagent is a powder, so the volume does not change.":
      "Así de diluidos, los iones de cobre casi no tienen color. El reactivo de color los vuelve morados: entre más cobre, más oscuro el morado. El reactivo es un polvo, así que el volumen no cambia.",
    "Each sample gets the same color reagent as the standards.": "Cada muestra recibe el mismo reactivo de color que los estándares.",
    "Each sample gets the same color reagent as the standards. The colorimeter can only read up to the top standard, 4.00 × 10⁻⁵ M.":
      "Cada muestra recibe el mismo reactivo de color que los estándares. El colorímetro solo puede leer hasta el estándar más alto, 4.00 × 10⁻⁵ M.",
    "The sample is too concentrated to read. Diluting it makes the copper 5 times less concentrated. Write down both volumes: you need them for the dilution factor.":
      "La muestra está demasiado concentrada para leerla. Al diluirla, el cobre queda 5 veces menos concentrado. Anota los dos volúmenes: los necesitas para el factor de dilución.",
    "The diluted sample has less copper in each liter than the tap water. Keep that in mind when you compare it with the limit.":
      "La muestra diluida tiene menos cobre en cada litro que el agua de la llave. Tenlo en cuenta cuando la compares con el límite.",

    // Run bar and track
    "Run number {n}": "Ensayo número {n}",
    "Four taps and one copper limit. You are the water quality technician.": "Cuatro llaves y un límite de cobre. Tú eres el técnico de calidad del agua.",
    "A new run gives new taps and clears your readings and answers. Start a new run?":
      "Un ensayo nuevo da llaves nuevas y borra tus lecturas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. The taps are new, and the lab starts over.": "Ensayo nuevo. Las llaves son nuevas y el laboratorio empieza de nuevo.",
    "(done)": "(completado)",

    // Bench
    "Calibrated": "Calibrado",
    "A bottle of 0.0100 M copper(II) sulfate stock solution and an empty 100.0 mL volumetric flask are on the bench.":
      "En la mesa hay un frasco de solución concentrada de sulfato de cobre(II) 0.0100 M y un matraz aforado de 100.0 mL vacío.",
    "The 100.0 mL volumetric flask holds 10.00 mL of the stock solution.": "El matraz aforado de 100.0 mL contiene 10.00 mL de la solución concentrada.",
    "The 100.0 mL volumetric flask is full to the line with copper(II) sulfate solution.":
      "El matraz aforado de 100.0 mL está lleno hasta la línea de aforo con solución de sulfato de cobre(II).",
    "The 100.0 mL volumetric flask is full to the line with 1.00 × 10⁻³ M copper(II) sulfate.":
      "El matraz aforado de 100.0 mL está lleno hasta la línea de aforo con sulfato de cobre(II) 1.00 × 10⁻³ M.",
    "Four standards from 1.00 to 4.00 × 10⁻⁵ M are purple, darker with more copper.": "Cuatro estándares de 1.00 a 4.00 × 10⁻⁵ M están morados, más oscuros entre más cobre tienen.",
    "Four standards from 1.00 to 4.00 × 10⁻⁵ M are almost colorless.": "Cuatro estándares de 1.00 a 4.00 × 10⁻⁵ M casi no tienen color.",
    "Tap water samples tested: {taps}.": "Muestras de agua de la llave analizadas: {taps}.",
    "Four tap water samples, A to D, wait to be tested.": "Cuatro muestras de agua de la llave, de la A a la D, esperan su análisis.",
    "A 25.00 mL volumetric flask holds the diluted sample from tap {tap}.": "Un matraz aforado de 25.00 mL contiene la muestra diluida de la llave {tap}.",
    "The colorimeter shows: {display}.": "El colorímetro marca: {display}.",
    "Colorimeter": "Colorímetro",
    "Stock": "Solución concentrada",
    "Standards": "Estándares",
    "Tap water": "Agua de la llave",
    "Last reading: {what}": "Última lectura: {what}",
    "Last reading": "Última lectura",
    "Every reading goes into the Data table.": "Cada lectura se anota en la tabla Datos.",
    "No readings yet.": "Todavía no hay lecturas.",
    "Calibration": "Calibración",
    "Standard": "Estándar",
    "Absorbance": "Absorbancia",
    "Data": "Datos",
    "Sample": "Muestra",
    "Copper reading": "Lectura de cobre",

    // Checks
    "The action level for copper is 1.3 mg/L. What is it in mol/L?": "El nivel de acción del cobre es 1.3 mg/L. ¿Cuánto es en mol/L?",
    "You pipetted 10.00 mL of 0.0100 M copper(II) sulfate into a 100.0 mL volumetric flask and filled it to the line. What is the new concentration?":
      "Mediste con la pipeta 10.00 mL de sulfato de cobre(II) 0.0100 M en un matraz aforado de 100.0 mL y lo llenaste hasta la línea de aforo. ¿Cuál es la concentración nueva?",
    "How many mL of the 1.00 × 10⁻³ M solution do you need to make 100.0 mL of the 2.00 × 10⁻⁵ M standard?":
      "¿Cuántos mL de la solución 1.00 × 10⁻³ M necesitas para preparar 100.0 mL del estándar de 2.00 × 10⁻⁵ M?",
    "You diluted 5.00 mL of tap water to 25.00 mL. What is the dilution factor?": "Diluiste 5.00 mL de agua de la llave a 25.00 mL. ¿Cuál es el factor de dilución?",
    "The diluted sample from tap {tap} read {r}. What is the copper concentration in the water from tap {tap}?":
      "La muestra diluida de la llave {tap} marcó {r}. ¿Cuál es la concentración de cobre en el agua de la llave {tap}?",
    "Pick one answer.": "Elige una respuesta.",
    "Check": "Comprobar",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Right. 1.3 mg/L ÷ 1000 mg/g ÷ 63.55 g/mol = 2.0 × 10⁻⁵ mol/L. A tap above 2.0 × 10⁻⁵ M is not safe to drink.":
      "Bien. 1.3 mg/L ÷ 1000 mg/g ÷ 63.55 g/mol = 2.0 × 10⁻⁵ mol/L. El agua de una llave por encima de 2.0 × 10⁻⁵ M no es segura para beber.",
    "That treats the milligrams as grams. Change 1.3 mg to 0.0013 g first, then divide by 63.55 g/mol.":
      "Eso toma los miligramos como gramos. Primero convierte 1.3 mg a 0.0013 g y luego divide entre 63.55 g/mol.",
    "That multiplies by the molar mass. To go from grams to moles, divide by 63.55 g/mol.":
      "Eso multiplica por la masa molar. Para pasar de gramos a moles, divide entre 63.55 g/mol.",
    "That is grams per liter, not moles per liter. Divide 0.0013 g/L by the molar mass of copper, 63.55 g/mol.":
      "Eso son gramos por litro, no moles por litro. Divide 0.0013 g/L entre la masa molar del cobre, 63.55 g/mol.",
    "Right. M₂ = M₁V₁ ÷ V₂ = 0.0100 M × 10.00 mL ÷ 100.0 mL = 1.00 × 10⁻³ M.": "Bien. M₂ = M₁V₁ ÷ V₂ = 0.0100 M × 10.00 mL ÷ 100.0 mL = 1.00 × 10⁻³ M.",
    "That makes the solution more concentrated. Adding water dilutes it, so multiply by 10.00 mL ÷ 100.0 mL, which is less than 1.":
      "Eso hace la solución más concentrada. Agregar agua la diluye, así que multiplica por 10.00 mL ÷ 100.0 mL, que es menor que 1.",
    "That adds 100.0 mL of water to the 10.00 mL. The flask is filled to its 100.0 mL line, so the final volume V₂ is 100.0 mL.":
      "Eso le suma 100.0 mL de agua a los 10.00 mL. El matraz se llena hasta su línea de aforo de 100.0 mL, así que el volumen final V₂ es 100.0 mL.",
    "That uses 90.0 mL, the water you added. In M₁V₁ = M₂V₂, V₂ is the final volume of the solution, 100.0 mL.":
      "Eso usa 90.0 mL, el agua que agregaste. En M₁V₁ = M₂V₂, V₂ es el volumen final de la solución, 100.0 mL.",
    "Right. V₁ = M₂V₂ ÷ M₁ = (2.00 × 10⁻⁵ M × 100.0 mL) ÷ 1.00 × 10⁻³ M = 2.00 mL. A volumetric pipet measures it to about 0.01 mL.":
      "Bien. V₁ = M₂V₂ ÷ M₁ = (2.00 × 10⁻⁵ M × 100.0 mL) ÷ 1.00 × 10⁻³ M = 2.00 mL. Una pipeta volumétrica lo mide con una precisión de unos 0.01 mL.",
    "That starts from the 0.0100 M stock. 0.200 mL is too little to measure well, which is why you made the 1.00 × 10⁻³ M solution first. Use it as M₁.":
      "Eso parte de la solución concentrada 0.0100 M. 0.200 mL es muy poco para medirlo bien, y por eso primero preparaste la solución 1.00 × 10⁻³ M. Úsala como M₁.",
    "That puts the concentrations upside down. V₁ = M₂V₂ ÷ M₁. The solution you pipet is stronger than the standard, so you need less than 100.0 mL of it.":
      "Eso invierte las concentraciones. V₁ = M₂V₂ ÷ M₁. La solución que mides con la pipeta es más concentrada que el estándar, así que necesitas menos de 100.0 mL de ella.",
    "That is the water you add, 100.0 mL − 2.00 mL. The question asks for the solution you pipet into the flask.":
      "Eso es el agua que agregas, 100.0 mL − 2.00 mL. La pregunta pide la solución que mides con la pipeta y pones en el matraz.",
    "Right. Dilution factor = final volume ÷ sample volume = 25.00 mL ÷ 5.00 mL = 5.00. The tap water is 5.00 times as concentrated as the diluted sample.":
      "Bien. Factor de dilución = volumen final ÷ volumen de la muestra = 25.00 mL ÷ 5.00 mL = 5.00. El agua de la llave está 5.00 veces más concentrada que la muestra diluida.",
    "That divides the 20.00 mL of water you added. Use the final volume: 25.00 mL ÷ 5.00 mL.":
      "Eso divide los 20.00 mL de agua que agregaste. Usa el volumen final: 25.00 mL ÷ 5.00 mL.",
    "That adds 25.00 mL of water to the 5.00 mL. The flask was filled to its 25.00 mL line, so the final volume is 25.00 mL.":
      "Eso le suma 25.00 mL de agua a los 5.00 mL. El matraz se llenó hasta su línea de aforo de 25.00 mL, así que el volumen final es 25.00 mL.",
    "That is the ratio upside down. The tap water is more concentrated than the diluted sample, so the factor is more than 1.":
      "Esa es la razón invertida. El agua de la llave está más concentrada que la muestra diluida, así que el factor es mayor que 1.",
    "Right. {r} × 5.00 = {c}. The diluted sample was below the limit, but the tap water is above it.":
      "Bien. {r} × 5.00 = {c}. La muestra diluida estaba por debajo del límite, pero el agua de la llave está por encima.",
    "Right. {r} × 5.00 = {c}.": "Bien. {r} × 5.00 = {c}.",
    "That is the diluted sample. The tap water is 5.00 times as concentrated, so multiply by the dilution factor.":
      "Esa es la muestra diluida. El agua de la llave está 5.00 veces más concentrada, así que multiplica por el factor de dilución.",
    "That divides by the dilution factor. The tap water is more concentrated than the diluted sample, so multiply by 5.00.":
      "Eso divide entre el factor de dilución. El agua de la llave está más concentrada que la muestra diluida, así que multiplica por 5.00.",
    "That multiplies by 4.00. The dilution factor is 25.00 mL ÷ 5.00 mL = 5.00.": "Eso multiplica por 4.00. El factor de dilución es 25.00 mL ÷ 5.00 mL = 5.00.",
    "Work it through: 1.3 mg/L ÷ 1000 mg/g = 0.0013 g/L. Then 0.0013 g/L ÷ 63.55 g/mol = 2.0 × 10⁻⁵ mol/L.":
      "Paso a paso: 1.3 mg/L ÷ 1000 mg/g = 0.0013 g/L. Luego 0.0013 g/L ÷ 63.55 g/mol = 2.0 × 10⁻⁵ mol/L.",
    "Work it through: M₁V₁ = M₂V₂, so M₂ = (0.0100 M × 10.00 mL) ÷ 100.0 mL = 1.00 × 10⁻³ M.":
      "Paso a paso: M₁V₁ = M₂V₂, así que M₂ = (0.0100 M × 10.00 mL) ÷ 100.0 mL = 1.00 × 10⁻³ M.",
    "Work it through: M₁V₁ = M₂V₂, so V₁ = (2.00 × 10⁻⁵ M × 100.0 mL) ÷ 1.00 × 10⁻³ M = 2.00 mL.":
      "Paso a paso: M₁V₁ = M₂V₂, así que V₁ = (2.00 × 10⁻⁵ M × 100.0 mL) ÷ 1.00 × 10⁻³ M = 2.00 mL.",
    "Work it through: dilution factor = final volume ÷ sample volume = 25.00 mL ÷ 5.00 mL = 5.00.":
      "Paso a paso: factor de dilución = volumen final ÷ volumen de la muestra = 25.00 mL ÷ 5.00 mL = 5.00.",
    "Work it through: tap water = diluted reading × dilution factor = {r} × 5.00 = {c}.":
      "Paso a paso: agua de la llave = lectura diluida × factor de dilución = {r} × 5.00 = {c}.",

    // The verdict
    "Choose Safe or Above the limit for every tap.": "Elige Segura o Por encima del límite para cada llave.",
    "Right. Taps {above} are above the limit, and tap {safe} is safe to drink.":
      "Bien. Las llaves {above} están por encima del límite, y el agua de la llave {safe} es segura para beber.",
    "Tap {tap} has {c} of copper, less than 2.0 × 10⁻⁵ M, so it is safe to drink.":
      "La llave {tap} tiene {c} de cobre, menos de 2.0 × 10⁻⁵ M, así que su agua es segura para beber.",
    "Tap {tap} has {c} of copper, more than 2.0 × 10⁻⁵ M. Compare the powers of 10 first, then the numbers in front.":
      "La llave {tap} tiene {c} de cobre, más de 2.0 × 10⁻⁵ M. Compara primero las potencias de 10 y luego los números de adelante.",
    "Tap {tap} has {c} of copper, several times the limit.": "La llave {tap} tiene {c} de cobre, varias veces el límite.",
    "The diluted sample from tap {tap} read {r}, below the limit. But the tap water is 5.00 times as concentrated, {c}, which is above 2.0 × 10⁻⁵ M.":
      "La muestra diluida de la llave {tap} marcó {r}, por debajo del límite. Pero el agua de la llave está 5.00 veces más concentrada, {c}, que está por encima de 2.0 × 10⁻⁵ M.",
    "Compare each tap with the limit, 2.0 × 10⁻⁵ M. Is its water safe to drink?": "Compara cada llave con el límite, 2.0 × 10⁻⁵ M. ¿Su agua es segura para beber?",
    "Tap {tap}: {c}": "Llave {tap}: {c}",
    "Safe": "Segura",
    "Above the limit": "Por encima del límite",

    // Part introductions
    "You are a water quality technician. A town has four taps, and the water may have too much copper in it. Copper can come from old copper pipes.":
      "Eres técnico de calidad del agua. Un pueblo tiene cuatro llaves, y el agua puede tener demasiado cobre. El cobre puede venir de tuberías de cobre viejas.",
    "The federal action level for copper in drinking water is 1.3 mg/L. Your colorimeter reads in mol/L, so change the limit to mol/L first. The molar mass of copper is 63.55 g/mol.":
      "El nivel de acción federal del cobre en el agua potable es 1.3 mg/L. Tu colorímetro lee en mol/L, así que primero convierte el límite a mol/L. La masa molar del cobre es 63.55 g/mol.",
    "Change milligrams to grams: divide by 1000.": "Convierte miligramos a gramos: divide entre 1000.",
    "Change grams to moles: divide by the molar mass.": "Convierte gramos a moles: divide entre la masa molar.",
    "A colorimeter has to be calibrated with standards: solutions whose concentrations you know. You make them from a 0.0100 M stock solution in two dilution steps.":
      "Un colorímetro se tiene que calibrar con estándares: soluciones cuya concentración conoces. Los preparas a partir de una solución concentrada 0.0100 M en dos pasos de dilución.",
    "M₁V₁ = M₂V₂, where V₂ is the final volume of the new solution.": "M₁V₁ = M₂V₂, donde V₂ es el volumen final de la solución nueva.",
    "Test each tap. A sample that reads Over range is more concentrated than the top standard. Dilute it, then test it again.":
      "Analiza cada llave. Una muestra que marca Fuera de rango está más concentrada que el estándar más alto. Dilúyela y luego analízala otra vez.",
    "A diluted sample has less copper in each liter than the tap water. Work back to the tap water, then compare every tap with the limit.":
      "Una muestra diluida tiene menos cobre en cada litro que el agua de la llave. Calcula de regreso el agua de la llave y luego compara cada llave con el límite.",

    // Results and report
    "Your results": "Tus resultados",
    "Tap": "Llave",
    "Copper (M)": "Cobre (M)",
    "Copper (mg/L)": "Cobre (mg/L)",
    "Safe to drink?": "¿Segura para beber?",
    "Yes": "Sí",
    "No, above the limit": "No, por encima del límite",
    "The limit is 2.0 × 10⁻⁵ M, which is 1.3 mg/L. mg/L = M × 63.55 g/mol × 1000 mg/g.":
      "El límite es 2.0 × 10⁻⁵ M, que es 1.3 mg/L. mg/L = M × 63.55 g/mol × 1000 mg/g.",
    "Write your report": "Escribe tu informe",
    "Write a claim, evidence and reasoning on your worksheet. Use these sentence frames.":
      "Escribe una afirmación, evidencia y razonamiento en tu hoja de trabajo. Usa estos inicios de oración.",
    "Claim: The water from taps ____ is not safe to drink, and the water from tap ____ is safe.":
      "Afirmación: El agua de las llaves ____ no es segura para beber, y el agua de la llave ____ es segura.",
    "Evidence: Tap ____ has ____ M of copper (____ mg/L), which is above / below the limit of 2.0 × 10⁻⁵ M.":
      "Evidencia: La llave ____ tiene ____ M de cobre (____ mg/L), que está por encima / por debajo del límite de 2.0 × 10⁻⁵ M.",
    "Reasoning: A diluted sample has less copper in each liter than the tap water, so a diluted reading must be multiplied by the dilution factor before it is compared with the limit.":
      "Razonamiento: Una muestra diluida tiene menos cobre en cada litro que el agua de la llave, así que una lectura diluida se tiene que multiplicar por el factor de dilución antes de compararla con el límite.",

    // Copy my data (the first six are the shared labkit strings)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(intenta de nuevo)",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "My limit in mol/L": "Mi límite en mol/L",
    "Calibration absorbances (1.00 to 4.00 × 10⁻⁵ M)": "Absorbancias de calibración (1.00 a 4.00 × 10⁻⁵ M)",
    "My dilution factor": "Mi factor de dilución",
    "My copper in tap {tap}": "Mi cobre en la llave {tap}",
    "My verdict for tap {tap}": "Mi decisión para la llave {tap}",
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
    "The limit in mol/L": "El límite en mol/L",
    "Start the lab. The action level for copper is 1.3 mg/L, and copper's molar mass is 63.55 g/mol. What is the limit in mol/L?":
      "Empieza el laboratorio. El nivel de acción del cobre es 1.3 mg/L, y la masa molar del cobre es 63.55 g/mol. ¿Cuál es el límite en mol/L?",
    "1.3 mg/L ÷ 1000 mg/g = 0.0013 g/L, and 0.0013 g/L ÷ 63.55 g/mol = {limit}.":
      "1.3 mg/L ÷ 1000 mg/g = 0.0013 g/L, y 0.0013 g/L ÷ 63.55 g/mol = {limit}.",
    // Lab check, question 2
    "The first dilution": "La primera dilución",
    "Make the first dilution: 10.00 mL of 0.0100 M copper(II) sulfate in a 100.0 mL volumetric flask, filled to the line. What is the new concentration?":
      "Haz la primera dilución: 10.00 mL de sulfato de cobre(II) 0.0100 M en un matraz aforado de 100.0 mL, lleno hasta la línea de aforo. ¿Cuál es la concentración nueva?",
    "M₂ = M₁V₁ ÷ V₂ = 0.0100 M × 10.00 mL ÷ 100.0 mL = {step1}. V₂ is the final volume, 100.0 mL.":
      "M₂ = M₁V₁ ÷ V₂ = 0.0100 M × 10.00 mL ÷ 100.0 mL = {step1}. V₂ es el volumen final, 100.0 mL.",
    // Lab check, question 3
    "Why a volumetric pipet": "Por qué una pipeta volumétrica",
    "For the 2.00 × 10⁻⁵ M standard you need 2.00 mL of the 1.00 × 10⁻³ M solution. Why do you measure it with a volumetric pipet and not a beaker?":
      "Para el estándar de 2.00 × 10⁻⁵ M necesitas 2.00 mL de la solución 1.00 × 10⁻³ M. ¿Por qué lo mides con una pipeta volumétrica y no con un vaso de precipitados?",
    "A pipet delivers 2.00 mL to about 0.01 mL. A beaker's marks are rough, so the standard, and every reading made with it, would be off.":
      "Una pipeta entrega 2.00 mL con una precisión de unos 0.01 mL. Las marcas de un vaso de precipitados son aproximadas, así que el estándar, y cada lectura hecha con él, saldrían mal.",
    "Copper solutions react with the glass of a beaker.": "Las soluciones de cobre reaccionan con el vidrio de un vaso de precipitados.",
    "The pipet makes the solution more concentrated.": "La pipeta hace la solución más concentrada.",
    "A beaker cannot hold such a small volume.": "Un vaso de precipitados no puede contener un volumen tan pequeño.",
    "Beakers and pipets are both glass, and copper(II) sulfate does not react with glass. The difference is how exactly each one measures.":
      "Los vasos de precipitados y las pipetas son de vidrio, y el sulfato de cobre(II) no reacciona con el vidrio. La diferencia es qué tan exacto mide cada uno.",
    "A pipet only measures a volume. It does not change the concentration of the solution inside it.":
      "Una pipeta solo mide un volumen. No cambia la concentración de la solución que tiene dentro.",
    "A beaker can hold 2 mL, but its marks are only rough guides, often off by 5% or more. A volumetric pipet is made to deliver one exact volume.":
      "Un vaso de precipitados puede contener 2 mL, pero sus marcas son solo guías aproximadas, que a menudo fallan por 5% o más. Una pipeta volumétrica está hecha para entregar un volumen exacto.",
    "The standards set the scale for every reading. A volumetric pipet delivers its volume to about 0.01 mL, while beaker marks are only rough. An error in the 2.00 mL would make the standard, and every tap reading, wrong.":
      "Los estándares fijan la escala de cada lectura. Una pipeta volumétrica entrega su volumen con una precisión de unos 0.01 mL, mientras que las marcas de un vaso de precipitados son aproximadas. Un error en los 2.00 mL haría que el estándar, y cada lectura de las llaves, salieran mal.",
    // Lab check, question 4
    "The tap that looks safe": "La llave que parece segura",
    "Test tap {tap}. It reads Over range, so dilute 5.00 mL to 25.00 mL and test it again. It reads {r}. What is the copper concentration in the water from tap {tap}?":
      "Analiza la llave {tap}. Marca Fuera de rango, así que diluye 5.00 mL a 25.00 mL y analízala otra vez. Marca {r}. ¿Cuál es la concentración de cobre en el agua de la llave {tap}?",
    "Dilution factor = 25.00 mL ÷ 5.00 mL = 5.00, so the tap water is {r} × 5.00 = {c}. Without the factor, tap {tap} would look safe, but it is above 2.0 × 10⁻⁵ M.":
      "Factor de dilución = 25.00 mL ÷ 5.00 mL = 5.00, así que el agua de la llave es {r} × 5.00 = {c}. Sin el factor, la llave {tap} parecería segura, pero está por encima de 2.0 × 10⁻⁵ M.",
    // Lab check, question 5
    "Taps above the limit": "Llaves por encima del límite",
    "Finish the lab. Which taps have water above the limit, 2.0 × 10⁻⁵ M?": "Termina el laboratorio. ¿Qué llaves tienen agua por encima del límite, 2.0 × 10⁻⁵ M?",
    "Taps {f1}, {f2} and {f3}": "Las llaves {f1}, {f2} y {f3}",
    "Only taps {o1} and {o2}": "Solo las llaves {o1} y {o2}",
    "Only taps {r1} and {r2}, the ones that read Over range": "Solo las llaves {r1} y {r2}, las que marcaron Fuera de rango",
    "All four taps": "Las cuatro llaves",
    "Tap {tap} looks safe only if you forget the dilution factor. Its diluted sample read {r}, but the tap water is {c}.":
      "La llave {tap} parece segura solo si olvidas el factor de dilución. Su muestra diluida marcó {r}, pero el agua de la llave tiene {c}.",
    "Tap {over} read {overC} with no dilution, which is already above 2.0 × 10⁻⁵ M.":
      "La llave {over} marcó {overC} sin diluir, que ya está por encima de 2.0 × 10⁻⁵ M.",
    "Tap {safe} has {safeC} of copper, below 2.0 × 10⁻⁵ M, so its water is safe.":
      "La llave {safe} tiene {safeC} de cobre, por debajo de 2.0 × 10⁻⁵ M, así que su agua es segura.",
    "Taps {f1}, {f2} and {f3} are above 2.0 × 10⁻⁵ M once each diluted reading is multiplied by 5.00. Tap {safe}, at {safeC}, is safe.":
      "Las llaves {f1}, {f2} y {f3} están por encima de 2.0 × 10⁻⁵ M cuando cada lectura diluida se multiplica por 5.00. La llave {safe}, con {safeC}, es segura."
  };
  const copy = Object.freeze({title: "Is This Water Safe? Copper Dilution Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no answer or tap letter is written here. Each wrong choice is a common mistake, and its feedback is the
  // lab's own sentence for it where the lab has one. setup names the part of the lab the question needs; Set up the lab
  // brings back the Lab check run. The question ids and titles are also the completion code's stat keys and labels (WSLC).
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
      {id: "limit", title: "The limit in mol/L", setup: {part: 1},
        question: "Start the lab. The action level for copper is 1.3 mg/L, and copper's molar mass is 63.55 g/mol. What is the limit in mol/L?",
        choices: [["right", "{limit}", null], ["mg", "{mg}", "mg"], ["times", "{times}", "times"], ["grams", "{grams}", "grams"]],
        feedback: {
          mg: "That treats the milligrams as grams. Change 1.3 mg to 0.0013 g first, then divide by 63.55 g/mol.",
          times: "That multiplies by the molar mass. To go from grams to moles, divide by 63.55 g/mol.",
          grams: "That is grams per liter, not moles per liter. Divide 0.0013 g/L by the molar mass of copper, 63.55 g/mol."
        },
        explanation: "1.3 mg/L ÷ 1000 mg/g = 0.0013 g/L, and 0.0013 g/L ÷ 63.55 g/mol = {limit}."},
      {id: "step1", title: "The first dilution", setup: {part: 2},
        question: "Make the first dilution: 10.00 mL of 0.0100 M copper(II) sulfate in a 100.0 mL volumetric flask, filled to the line. What is the new concentration?",
        choices: [["right", "{step1}", null], ["flipped", "{flipped}", "flipped"], ["added", "{added}", "added"], ["water", "{water}", "water"]],
        feedback: {
          flipped: "That makes the solution more concentrated. Adding water dilutes it, so multiply by 10.00 mL ÷ 100.0 mL, which is less than 1.",
          added: "That adds 100.0 mL of water to the 10.00 mL. The flask is filled to its 100.0 mL line, so the final volume V₂ is 100.0 mL.",
          water: "That uses 90.0 mL, the water you added. In M₁V₁ = M₂V₂, V₂ is the final volume of the solution, 100.0 mL."
        },
        explanation: "M₂ = M₁V₁ ÷ V₂ = 0.0100 M × 10.00 mL ÷ 100.0 mL = {step1}. V₂ is the final volume, 100.0 mL."},
      {id: "pipet", title: "Why a volumetric pipet", setup: {part: 2},
        question: "For the 2.00 × 10⁻⁵ M standard you need 2.00 mL of the 1.00 × 10⁻³ M solution. Why do you measure it with a volumetric pipet and not a beaker?",
        choices: [["right", "A pipet delivers 2.00 mL to about 0.01 mL. A beaker's marks are rough, so the standard, and every reading made with it, would be off.", null],
          ["react", "Copper solutions react with the glass of a beaker.", "react"],
          ["stronger", "The pipet makes the solution more concentrated.", "stronger"],
          ["small", "A beaker cannot hold such a small volume.", "small"]],
        feedback: {
          react: "Beakers and pipets are both glass, and copper(II) sulfate does not react with glass. The difference is how exactly each one measures.",
          stronger: "A pipet only measures a volume. It does not change the concentration of the solution inside it.",
          small: "A beaker can hold 2 mL, but its marks are only rough guides, often off by 5% or more. A volumetric pipet is made to deliver one exact volume."
        },
        explanation: "The standards set the scale for every reading. A volumetric pipet delivers its volume to about 0.01 mL, while beaker marks are only rough. An error in the 2.00 mL would make the standard, and every tap reading, wrong."},
      {id: "trap", title: "The tap that looks safe", setup: {part: 3},
        question: "Test tap {tap}. It reads Over range, so dilute 5.00 mL to 25.00 mL and test it again. It reads {r}. What is the copper concentration in the water from tap {tap}?",
        choices: [["right", "{c}", null], ["forgot", "{forgot}", "forgot"], ["divided", "{divided}", "divided"], ["four", "{four}", "four"]],
        feedback: {
          forgot: "That is the diluted sample. The tap water is 5.00 times as concentrated, so multiply by the dilution factor.",
          divided: "That divides by the dilution factor. The tap water is more concentrated than the diluted sample, so multiply by 5.00.",
          four: "That multiplies by 4.00. The dilution factor is 25.00 mL ÷ 5.00 mL = 5.00."
        },
        explanation: "Dilution factor = 25.00 mL ÷ 5.00 mL = 5.00, so the tap water is {r} × 5.00 = {c}. Without the factor, tap {tap} would look safe, but it is above 2.0 × 10⁻⁵ M."},
      {id: "verdict", title: "Taps above the limit", setup: {part: 4},
        question: "Finish the lab. Which taps have water above the limit, 2.0 × 10⁻⁵ M?",
        choices: [["right", "Taps {f1}, {f2} and {f3}", null],
          ["forgot", "Only taps {o1} and {o2}", "forgot"],
          ["overrange", "Only taps {r1} and {r2}, the ones that read Over range", "overrange"],
          ["all", "All four taps", "all"]],
        feedback: {
          forgot: "Tap {tap} looks safe only if you forget the dilution factor. Its diluted sample read {r}, but the tap water is {c}.",
          overrange: "Tap {over} read {overC} with no dilution, which is already above 2.0 × 10⁻⁵ M.",
          all: "Tap {safe} has {safeC} of copper, below 2.0 × 10⁻⁵ M, so its water is safe."
        },
        explanation: "Taps {f1}, {f2} and {f3} are above 2.0 × 10⁻⁵ M once each diluted reading is multiplied by 5.00. Tap {safe}, at {safeC}, is safe."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="water-safe-lab"]');
  if (root) root.addEventListener("zsa-ws:request-data", event => event.detail.receive(api));
}());
