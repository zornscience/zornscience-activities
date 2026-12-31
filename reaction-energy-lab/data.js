(function () {
  "use strict";
  // Reaction Energy Lab: every English string with its Mexican Spanish translation, for ../shared/zsa-i18n.js, and the
  // Lab check questions (check, below).
  const copy={title:'Reaction Energy Lab',es:{
  // What to type when an entry is not a number (shared/zsa-number.js)
  "Type only the number, like 3.2e4 or 3.2 x 10^4.": "Escribe solo el número, como 3.2e4 o 3.2 x 10^4.",
  "Use a decimal point, not a comma, like 3.5.": "Usa punto decimal, no coma, como en 3.5.",
  "Write the power of 10 with ^, like 3.2 x 10^4.": "Escribe la potencia de 10 con ^, como en 3.2 x 10^4.",
  "Your prediction": "Tu predicción",
  "Process running": "Proceso en curso",
  "Your prediction matched.": "Tu predicción coincidió.",
  "Your prediction did not match.": "Tu predicción no coincidió.",
  "not yet": "todavía no",
  "Show answer": "Mostrar respuesta",
  "Answer": "Respuesta",
  "Row correct.": "Fila correcta.",
  "Row incorrect.": "Fila incorrecta.",
  "{bond}: {status}": "{bond}: {status}",
  "Choose endpoint phases to include a phase change. Incompatible phase choices reset to Automatic.": "Elige las fases de los extremos para incluir un cambio de fase. Las opciones incompatibles se restablecen a Automático.",
  "Complete water curve (1.00 g)": "Curva completa del agua (1.00 g)",
  "Lone pairs: Cl has 3 pairs.": "Pares libres: Cl tiene 3 pares.",
  "Lone pairs: O has 2 pairs.": "Pares libres: O tiene 2 pares.",
  "Lone pairs: N in NH₃ has 1 pair.": "Pares libres: N en NH₃ tiene 1 par.",
  "Reaction Energy Lab": "Laboratorio virtual de energía de reacción",
  "Explore how energy moves during reactions and phase changes.": "Explora cómo se transfiere la energía durante las reacciones y los cambios de fase.",
  "Choose a mode and adjust the inputs.": "Elige un modo y ajusta los valores.",
  "Use the diagram and Data table to explain the energy change.": "Usa el diagrama y la tabla de datos para explicar el cambio de energía.",
  "Try a challenge, then press Check.": "Intenta un reto y luego presiona Comprobar.",
  "Copy or download your data. Switching language starts fresh with the same settings.": "Copia o descarga tus datos. Al cambiar de idioma, empiezas de nuevo con los mismos ajustes.",
  "Instructions": "Instrucciones",
  "Activity tools": "Herramientas de la actividad",
  "ZornScience home": "Inicio de ZornScience",
  "Share activity": "Compartir actividad",
  "Share": "Compartir",
  "Close instructions": "Cerrar instrucciones",
  "Close": "Cerrar",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Share a fresh activity. Your answers and experiment data are not included.": "Comparte una actividad nueva. Tus respuestas y datos del experimento no se incluyen.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Command+C.",
  "Link copied.": "Enlace copiado.",
  "Follow the energy. Build a model, make a prediction, then check your reasoning.": "Sigue la energía. Construye un modelo, haz una predicción y comprueba tu razonamiento.",
  "Lab modes": "Modos del laboratorio",
  "Energy diagram": "Diagrama de energía",
  "PE diagram": "Diagrama de energía potencial",
  "System and surroundings": "Sistema y alrededores",
  "Heating curve": "Curva de calentamiento",
  "ΔH and Stoichiometry": "ΔH y estequiometría",
  "Bond Enthalpies": "Entalpías de enlace",
  "Enthalpy of Formation": "Entalpía de formación",
  "Heat of Formation Calculations": "Cálculos con calores de formación",
  "Hess's Law": "Ley de Hess",
  "Data table": "Tabla de datos",
  "Copy data": "Copiar datos",
  "Download CSV": "Descargar CSV",
  "Data to copy": "Datos para copiar",
  "Experiment data": "Datos del experimento",
  "Explore. Compare. Explain. Nothing you enter leaves this tab.": "Explora. Compara. Explica. Nada de lo que ingresas sale de esta pestaña.",
  "← Back to the lesson": "← Volver a la lección",
  "Build": "Construcción",
  "Reactant PE": "Energía potencial de los reactivos",
  "Product PE": "Energía potencial de los productos",
  "Peak": "Pico",
  "Catalyst": "Catalizador",
  "Reactants": "Reactivos",
  "Products": "Productos",
  "Activated complex": "Complejo activado",
  "Activation energy (Ea)": "Energía de activación (Ea)",
  "Potential energy": "Energía potencial",
  "Reaction progress": "Avance de la reacción",
  "Exact values are in the Data table.": "Los valores exactos están en la tabla de datos.",
  "Quantity": "Magnitud",
  "Energy": "Energía",
  "exothermic": "exotérmico",
  "endothermic": "endotérmico",
  "thermoneutral": "termoneutro",
  "The peak must be at least as high as both endpoints. It adjusts upward when needed.": "El pico debe ser al menos tan alto como ambos extremos. Se ajusta hacia arriba cuando es necesario.",
  "Blue solid line: no catalyst. Brown dashed line: catalyst.": "Línea continua azul: sin catalizador. Línea discontinua café: con catalizador.",
  "Both arrows start at the reactant line. A catalyst lowers Ea and leaves ΔH unchanged.": "Ambas flechas parten de la línea de los reactivos. Un catalizador reduce Ea y mantiene ΔH sin cambios.",
  "Read and sketch": "Lectura y construcción del diagrama",
  "Read ΔH and Ea from the diagram above.": "Lee ΔH y Ea en el diagrama anterior.",
  "Your ΔH": "Tu ΔH",
  "Your activation energy (Ea)": "Tu energía de activación (Ea)",
  "Check": "Comprobar",
  "Correct.": "Correcto.",
  "Use products minus reactants for ΔH. The peak gives Ea.": "Para ΔH, resta la energía de los reactivos a la de los productos. El pico sirve para calcular Ea.",
  "Check the two differences from the reactant line.": "Revisa las dos diferencias a partir de la línea de los reactivos.",
  "Sketch challenge: reactants = 25, ΔH = +50, Ea = 100. Place the products and peak (0 to 300).": "Reto de construcción: reactivos = 25, ΔH = +50, Ea = 100. Coloca los productos y el pico (0 a 300).",
  "Products = reactants + ΔH. Peak = reactants + Ea.": "Productos = reactivos + ΔH. Pico = reactivos + Ea.",
  "Reaction": "Reacción",
  "Set": "Conjunto",
  "Energy flow": "Flujo de energía",
  "System": "Sistema",
  "Surroundings": "Alrededores",
  "Surroundings thermometer": "Termómetro de los alrededores",
  "Dissolving KOH": "Disolución de KOH",
  "Instant cold pack: NH₄NO₃ dissolving": "Compresa fría instantánea: disolución de NH₄NO₃",
  "Water vapor condensing on a cold glass": "Vapor de agua que se condensa en un vaso frío",
  "Ba(OH)₂·8H₂O + 2NH₄Cl: frost forms": "Ba(OH)₂·8H₂O + 2NH₄Cl: formación de escarcha",
  "CH₄ combustion": "Combustión de CH₄",
  "The reacting or changing material is the system. The thermometer measures the surroundings.": "El material que reacciona o cambia es el sistema. El termómetro mide la temperatura de los alrededores.",
  "Start process": "Iniciar proceso",
  "Before the process": "Antes del proceso",
  "Energy flows from the system to the surroundings. The surroundings warm.": "La energía fluye del sistema a los alrededores. Los alrededores se calientan.",
  "Energy flows from the surroundings to the system. The surroundings cool.": "La energía fluye de los alrededores al sistema. Los alrededores se enfrían.",
  "Start the process to see the direction of energy flow.": "Inicia el proceso para ver la dirección del flujo de energía.",
  "Water: 21.0 °C → 34.5 °C. A temperature rise in the surroundings means the system releases energy.": "Agua: 21.0 °C → 34.5 °C. El aumento de temperatura en los alrededores indica que el sistema libera energía.",
  "The thermometer shows a qualitative change. No numerical temperature is assigned.": "El termómetro muestra un cambio cualitativo. No se asigna una temperatura numérica.",
  "Process": "Proceso",
  "Classification": "Clasificación",
  "warmer": "más calientes",
  "cooler": "más fríos",
  "Sample": "Muestra",
  "Mass (g)": "Masa (g)",
  "Start temperature (°C)": "Temperatura inicial (°C)",
  "End temperature (°C)": "Temperatura final (°C)",
  "Automatic": "Automático",
  "Ice": "Hielo",
  "Liquid water": "Agua líquida",
  "Steam": "Vapor de agua",
  "Start phase": "Fase inicial",
  "End phase": "Fase final",
  "At 0 °C or 100 °C, choose a phase to include melting, freezing, boiling, or condensing. Incompatible phase choices reset to Automatic.": "A 0 °C o 100 °C, elige una fase para incluir fusión, congelación, ebullición o condensación. Las fases incompatibles se restablecen a Automático.",
  "Constant heating or cooling rate: 500 J/s. The time slider can jump ahead.": "Rapidez constante de calentamiento o enfriamiento: 500 J/s. Puedes avanzar con el control de tiempo.",
  "Play": "Iniciar",
  "Pause": "Pausar",
  "Reset": "Reiniciar",
  "Time progress (%)": "Avance del tiempo (%)",
  "Blue solid line: temperature vs heat added. Cooling gives negative q.": "Línea continua azul: temperatura contra calor agregado. El enfriamiento da q negativo.",
  "Total q = {value} kJ": "q total = {value} kJ",
  "Segment": "Tramo",
  "Two phases. KE stays constant. PE changes as spacing changes.": "Dos fases. La energía cinética se mantiene constante. La energía potencial cambia al cambiar la separación.",
  "One phase. Temperature and particle speed change with KE.": "Una fase. La temperatura y la rapidez de las partículas cambian con la energía cinética.",
  "Elapsed time": "Tiempo transcurrido",
  "The lessons do not list the steam heat capacity.": "Las lecciones no incluyen el calor específico del vapor de agua.",
  "The rounded molar and per-gram constants give slightly different results.": "Las constantes molares y por gramo están redondeadas y dan resultados ligeramente diferentes.",
  "Phase": "Fase",
  "Start (°C)": "Inicio (°C)",
  "End (°C)": "Final (°C)",
  "Calculation": "Cálculo",
  "Total": "Total",
  "ice": "hielo",
  "melting": "fusión",
  "liquid": "líquido",
  "boiling": "ebullición",
  "steam": "vapor de agua",
  "Segment calculator": "Calculadora de tramos",
  "Read the curve": "Lectura de la curva",
  "Use the complete A to E water curve, including segments outside your selected interval.": "Usa la curva completa del agua de A a E, incluidos los tramos fuera del intervalo elegido.",
  "Melting point (°C)": "Punto de fusión (°C)",
  "Boiling point (°C)": "Punto de ebullición (°C)",
  "Two-phase segments": "Tramos con dos fases",
  "KE stays constant": "Energía cinética constante",
  "Choose": "Elige",
  "B and D": "B y D",
  "A, C and E": "A, C y E",
  "Melting is at 0 °C and boiling at 100 °C. B and D have two phases and constant KE.": "La fusión ocurre a 0 °C y la ebullición a 100 °C. B y D tienen dos fases y energía cinética constante.",
  "Temperature (°C)": "Temperatura (°C)",
  "Heat added (kJ)": "Calor agregado (kJ)",
  "Particle view": "Vista de partículas",
  "Spacing changes. Speed stays constant.": "La separación cambia. La rapidez se mantiene constante.",
  "Speed changes with temperature.": "La rapidez cambia con la temperatura.",
  "Calculation steps": "Pasos del cálculo",
  "Substance": "Sustancia",
  "Your q (kJ)": "Tu q (kJ)",
  "Divide the moles of substance by its coefficient to get mol of reaction.": "Divide los moles de sustancia entre su coeficiente para obtener los moles de reacción.",
  "Use mass / molar mass / coefficient × ΔH.": "Usa masa / masa molar / coeficiente × ΔH.",
  "1. Convert mass to moles.": "1. Convierte la masa a moles.",
  "2. Divide by the coefficient.": "2. Divide entre el coeficiente.",
  "3. Multiply by the reaction enthalpy.": "3. Multiplica por la entalpía de reacción.",
  "Atomic masses: H 1.008, C 12.01, N 14.01, O 16.00. CH₄ uses the lesson value 16.04 g/mol.": "Masas atómicas: H 1.008, C 12.01, N 14.01, O 16.00. Para CH₄ se usa el valor de la lección, 16.04 g/mol.",
  "Molar mass (g/mol)": "Masa molar (g/mol)",
  "Bond tallies": "Conteo de enlaces",
  "Lewis-style structures": "Estructuras de Lewis",
  "Lone pairs: Cl has 3 pairs, O has 2 pairs, and N in NH₃ has 1 pair.": "Pares libres: Cl tiene 3 pares, O tiene 2 pares y N en NH₃ tiene 1 par.",
  "Each line is one bond. Coefficients multiply every bond in a molecule.": "Cada línea representa un enlace. Los coeficientes multiplican todos los enlaces de una molécula.",
  "Bond table": "Tabla de enlaces",
  "Bond": "Enlace",
  "Enthalpy (kJ/mol)": "Entalpía (kJ/mol)",
  "Select how many of each bond are broken and formed. You can use the keyboard for every tally.": "Elige cuántos enlaces de cada tipo se rompen y se forman. Puedes usar el teclado para todos los conteos.",
  "Bonds broken": "Enlaces rotos",
  "Bonds formed": "Enlaces formados",
  "Two NH₃ molecules contain 6 N-H bonds. Multiply by the coefficient.": "Dos moléculas de NH₃ contienen 6 enlaces N-H. Multiplica por el coeficiente.",
  "Count every bond in each molecule, then multiply by its coefficient.": "Cuenta todos los enlaces de cada molécula y luego multiplica por su coeficiente.",
  "Measured ΔH = {value} {unit}": "ΔH medido = {value} {unit}",
  "Bond enthalpies are averages. The estimate can differ from the measured value.": "Las entalpías de enlace son promedios. La estimación puede diferir del valor medido.",
  "Products minus reactants": "Productos menos reactivos",
  "ΔH°f table": "Tabla de ΔH°f",
  "Elements in their standard states have ΔH°f = 0. Liquid water and water vapor have different values.": "Los elementos en su estado estándar tienen ΔH°f = 0. El agua líquida y el vapor de agua tienen valores diferentes.",
  "Unknown ΔH°f": "ΔH°f desconocida",
  "Solve for ΔH°f of C₂H₅OH(l). Keep its coefficient and sign.": "Despeja ΔH°f de C₂H₅OH(l). Conserva su coeficiente y signo.",
  "Unknown ΔH°f (kJ/mol)": "ΔH°f desconocida (kJ/mol)",
  "Use −1367 = [2(−393.5) + 3(−285.8)] − ΔH°f(C₂H₅OH).": "Usa −1367 = [2(−393.5) + 3(−285.8)] − ΔH°f(C₂H₅OH).",
  "The missing formation value belongs to a reactant. Subtract the reactant sum.": "El valor de formación desconocido corresponde a un reactivo. Resta la suma de los reactivos.",
  "Coefficient": "Coeficiente",
  "sum": "suma",
  "Multiply each ΔH°f by its coefficient, then add. Watch the state of water.": "Multiplica cada ΔH°f por su coeficiente y luego suma. Revisa el estado del agua.",
  "Your ΔH°rxn": "Tu ΔH°rxn",
  "Subtract the reactant sum from the product sum.": "Resta la suma de los reactivos a la suma de los productos.",
  "Side": "Lado",
  "Running sum": "Suma acumulada",
  "Target reaction": "Reacción objetivo",
  "Reverse a step to flip its sign. Multiply a step to scale every coefficient and ΔH.": "Invierte un paso para cambiar su signo. Multiplica un paso para escalar todos los coeficientes y ΔH.",
  "Step": "Paso",
  "Multiplier": "Multiplicador",
  "Reverse": "Invertir",
  "The net reaction does not match the target. Adjust reversal and multipliers.": "La reacción neta no coincide con el objetivo. Ajusta la inversión y los multiplicadores.",
  "Multiply ΔH by the same factor as the equation.": "Multiplica ΔH por el mismo factor que la ecuación.",
  "Reversing a reaction also reverses the sign of ΔH.": "Al invertir una reacción, también se invierte el signo de ΔH.",
  "Target reaction and ΔH are correct.": "La reacción objetivo y ΔH son correctos.",
  "The net reaction matches. Check the sum of the scaled ΔH values.": "La reacción neta coincide. Revisa la suma de los valores de ΔH escalados.",
  "Step {step}: {scale} × {dh} = {value} {unit}": "Paso {step}: {scale} × {dh} = {value} {unit}",
  "Canceled species": "Especies canceladas",
  "None yet.": "Ninguna todavía.",
  "Net reaction": "Reacción neta",
  "Scale": "Factor",
  "Scaled ΔH": "ΔH escalado",
  "Data selected. Copy with Ctrl+C or Command+C.": "Datos seleccionados. Copia con Ctrl+C o Command+C.",
  "Data copied.": "Datos copiados.",
  "CSV downloaded.": "CSV descargado.",
  "freezing": "congelación",
  "condensing": "condensación",
  "Complete water curve": "Curva completa del agua",
  "Solid": "Sólido",
  "Solid and liquid": "Sólido y líquido",
  "Liquid": "Líquido",
  "Liquid and gas": "Líquido y gas",
  "Gas": "Gas",
  "Heat of fusion at B; heat of vaporization at D. Sloped segments change KE. Flat segments change PE.": "Calor de fusión en B; calor de vaporización en D. Los tramos inclinados cambian la energía cinética. Los tramos planos cambian la energía potencial.",
  "c(ice) = 2.06 J/(g·°C); c(liquid) = 4.18 J/(g·°C); c(steam) = 2.01 J/(g·°C).": "c(hielo) = 2.06 J/(g·°C); c(líquido) = 4.18 J/(g·°C); c(vapor) = 2.01 J/(g·°C).",
  "ΔH = PEproducts − PEreactants; Ea = PEpeak − PEreactants": "ΔH = PEproductos − PEreactivos; Ea = PEpico − PEreactivos",
  "ΔH = Σ(bonds broken) − Σ(bonds formed)": "ΔH = Σ(enlaces rotos) − Σ(enlaces formados)",
  "ΔH°rxn = ΣnΔH°f(products) − ΣnΔH°f(reactants)": "ΔH°rxn = ΣnΔH°f(productos) − ΣnΔH°f(reactivos)",
  "Reaction pathway": "Camino de reacción",
  "Run reaction": "Iniciar reacción",
  "Reaction progress (%)": "Avance de la reacción (%)",
  "Reactants: bonds intact.": "Reactivos: enlaces intactos.",
  "Climbing the barrier: energy goes in as bonds stretch and break.": "Subida de la barrera: entra energía mientras los enlaces se estiran y se rompen.",
  "Activated complex: the highest energy point.": "Complejo activado: el punto de mayor energía.",
  "Downhill: new bonds form.": "Bajada: se forman enlaces nuevos.",
  "Products formed.": "Se formaron los productos.",
  "Bonds breaking and forming": "Enlaces que se rompen y se forman",
  "Break bonds": "Romper enlaces",
  "Form bonds": "Formar enlaces",
  "Separate atoms": "Átomos separados",
  "Energy absorbed breaking bonds": "Energía absorbida al romper enlaces",
  "Energy released forming bonds": "Energía liberada al formar enlaces",
  "Reactant bonds are intact.": "Los enlaces de los reactivos están intactos.",
  "Breaking bonds absorbs energy.": "Romper enlaces absorbe energía.",
  "Forming bonds releases energy.": "Formar enlaces libera energía.",
  "Bond model for {equation}.": "Modelo de enlaces para {equation}.",
  "Flask and thermometer": "Matraz y termómetro",
  "Ice warming": "Hielo que se calienta",
  "Ice melting": "Hielo que se funde",
  "Liquid water warming": "Agua líquida que se calienta",
  "Water boiling": "Agua en ebullición",
  "Steam warming": "Vapor de agua que se calienta",
  "Ice cooling": "Hielo que se enfría",
  "Water freezing": "Agua que se congela",
  "Liquid water cooling": "Agua líquida que se enfría",
  "Steam condensing": "Vapor de agua que se condensa",
  "Steam cooling": "Vapor de agua que se enfría",
  "Hot plate: adding 500 J/s": "Parrilla: agrega 500 J/s",
  "Cold plate: removing 500 J/s": "Placa de enfriamiento: retira 500 J/s",
  "Flask of water at {temp} °C. {phase}.": "Matraz con agua a {temp} °C. {phase}.",
  // Cooling curve mode
  "Cooling curve": "Curva de enfriamiento",
  "Water": "Agua",
  "Lauric acid": "Ácido láurico",
  "Supercooling dip": "Bajada por sobreenfriamiento",
  "The water starts at {start} °C in an ice and salt bath at {bath} °C.": "El agua empieza a {start} °C en un baño de hielo y sal a {bath} °C.",
  "The lauric acid starts as a liquid at {start} °C in a beaker of water at {bath} °C.": "El ácido láurico empieza como líquido a {start} °C en un vaso de precipitados con agua a {bath} °C.",
  "The thermometer takes a reading every {step} s.": "El termómetro toma una lectura cada {step} s.",
  "Skip to the end": "Saltar al final",
  "The dip is supercooling. The liquid cools below its freezing point, then warms back up when the first crystals form. The dip is not one of the labeled segments.": "La bajada es sobreenfriamiento. El líquido se enfría por debajo de su punto de congelación y luego vuelve a calentarse cuando se forman los primeros cristales. La bajada no es uno de los tramos que etiquetas.",
  "Label the segments": "Etiqueta los tramos",
  "Play the run. Then tap each segment, on the graph or with these buttons. Each tap gives the next label: kinetic energy changing, potential energy changing, no label.": "Inicia el ensayo. Luego toca cada tramo, en la gráfica o con estos botones. Cada toque da la siguiente etiqueta: cambia la energía cinética, cambia la energía potencial, sin etiqueta.",
  "Not labeled": "Sin etiqueta",
  "Kinetic energy changing": "Cambia la energía cinética",
  "Potential energy changing": "Cambia la energía potencial",
  "KE": "E. cinética",
  "PE": "E. potencial",
  "Label all three segments first.": "Primero etiqueta los tres tramos.",
  "Segment {segment}: {status}": "Tramo {segment}: {status}",
  "Right.": "Correcto.",
  "Not yet.": "Todavía no.",
  "Correct. The sloped segments show kinetic energy changing. The flat segment shows potential energy changing.": "Correcto. En los tramos inclinados cambia la energía cinética. En el tramo plano cambia la energía potencial.",
  "{correct} of 3 labels are right. Temperature follows average kinetic energy. Where the temperature falls, KE changes. Where it holds flat, PE changes.": "{correct} de 3 etiquetas son correctas. La temperatura sigue a la energía cinética promedio. Donde la temperatura baja, cambia la energía cinética. Donde se mantiene plana, cambia la energía potencial.",
  "Time: {time} s. Temperature: {temp} °C.": "Tiempo: {time} s. Temperatura: {temp} °C.",
  "The temperature held at {fp} °C for about {flat} s.": "La temperatura se mantuvo en {fp} °C durante unos {flat} s.",
  "Time (s)": "Tiempo (s)",
  "Your label": "Tu etiqueta",
  "Supercooling": "Sobreenfriamiento",
  // Cooling curve Lab check (CCLC): titles, questions, choices, feedback and explanations
  "Lauric acid freezing point": "Punto de congelación del ácido láurico",
  "The Cooling curve is set to {mass} g of liquid lauric acid at {start} °C in a beaker of water at {bath} °C. Play the run. At what temperature does the curve stay flat?":
    "La curva de enfriamiento está preparada con {mass} g de ácido láurico líquido a {start} °C en un vaso de precipitados con agua a {bath} °C. Inicia el ensayo. ¿A qué temperatura se mantiene plana la curva?",
  "That is the starting temperature. The liquid cools from there before it starts to freeze.":
    "Esa es la temperatura inicial. El líquido se enfría desde ahí antes de empezar a congelarse.",
  "That is the water in the beaker. The solid cools toward it after freezing is over.":
    "Esa es la temperatura del agua del vaso de precipitados. El sólido se enfría hacia ella cuando termina la congelación.",
  "That is the last reading, after the solid has cooled. Look for the flat segment in the middle of the curve.":
    "Esa es la última lectura, cuando el sólido ya se enfrió. Busca el tramo plano en medio de la curva.",
  "The curve holds flat at {fp} °C while the lauric acid freezes. A pure substance freezes at one temperature, so that reading is its freezing point.":
    "La curva se mantiene plana en {fp} °C mientras el ácido láurico se congela. Una sustancia pura se congela a una sola temperatura, así que esa lectura es su punto de congelación.",
  "Play the run, then tap segments A, B and C to label them and press Check. Which labels does the lab accept?":
    "Inicia el ensayo, luego toca los tramos A, B y C para etiquetarlos y presiona Comprobar. ¿Qué etiquetas acepta el laboratorio?",
  "A and C: kinetic energy changing. B: potential energy changing.": "A y C: cambia la energía cinética. B: cambia la energía potencial.",
  "A and C: potential energy changing. B: kinetic energy changing.": "A y C: cambia la energía potencial. B: cambia la energía cinética.",
  "A, B and C: kinetic energy changing.": "A, B y C: cambia la energía cinética.",
  "A: kinetic energy changing. B and C: potential energy changing.": "A: cambia la energía cinética. B y C: cambia la energía potencial.",
  "Temperature tracks average kinetic energy. On A and C the temperature falls, so KE changes. On B it holds flat, so KE stays the same.":
    "La temperatura sigue a la energía cinética promedio. En A y C la temperatura baja, así que cambia la energía cinética. En B se mantiene plana, así que la energía cinética no cambia.",
  "On B the temperature does not change, so the kinetic energy does not change. Energy still leaves: the potential energy drops as the particles lock into the solid.":
    "En B la temperatura no cambia, así que la energía cinética no cambia. Aun así sale energía: la energía potencial baja cuando las partículas se acomodan en el sólido.",
  "C slopes down. Freezing is over and the solid is cooling, so its kinetic energy changes.":
    "C es un tramo inclinado. La congelación ya terminó y el sólido se está enfriando, así que cambia su energía cinética.",
  "On the sloped segments there is one phase and the temperature falls, so the particles slow down: kinetic energy changes. On the flat segment the water freezes at {fp} °C. The temperature holds, so the potential energy changes.":
    "En los tramos inclinados hay una sola fase y la temperatura baja, así que las partículas se mueven más despacio: cambia la energía cinética. En el tramo plano el agua se congela a {fp} °C. La temperatura se mantiene, así que cambia la energía potencial.",
  "Energy on the flat segment": "La energía en el tramo plano",
  "Look at the flat segment B. Energy keeps leaving the lauric acid, but the temperature holds at {fp} °C. What happens to the particles there?":
    "Observa el tramo plano B. El ácido láurico sigue perdiendo energía, pero la temperatura se mantiene en {fp} °C. ¿Qué les pasa a las partículas ahí?",
  "Their average kinetic energy stays the same. Their potential energy decreases as they lock into the solid.":
    "Su energía cinética promedio se mantiene igual. Su energía potencial disminuye cuando se acomodan en el sólido.",
  "Their kinetic energy decreases, so they move more slowly.": "Su energía cinética disminuye, así que se mueven más despacio.",
  "Their potential energy increases as they move apart.": "Su energía potencial aumenta cuando se separan.",
  "Nothing changes, because no energy leaves while the temperature is constant.": "No cambia nada, porque no sale energía mientras la temperatura es constante.",
  "Temperature measures average kinetic energy. The temperature holds at {fp} °C, so the kinetic energy does not change on B.":
    "La temperatura mide la energía cinética promedio. La temperatura se mantiene en {fp} °C, así que la energía cinética no cambia en B.",
  "That describes melting. Freezing is the reverse: the particles move closer and settle into the solid, so potential energy decreases.":
    "Eso describe la fusión. La congelación es lo contrario: las partículas se acercan y se acomodan en el sólido, así que la energía potencial disminuye.",
  "The bath keeps taking energy away the whole time. On B that energy comes from potential energy as the solid forms.":
    "El baño sigue quitando energía todo el tiempo. En B esa energía sale de la energía potencial mientras se forma el sólido.",
  "On B the liquid and the solid are both there. The bath keeps removing energy, but the temperature holds at {fp} °C, so the kinetic energy stays the same. The energy comes from potential energy as the particles lock into the solid.":
    "En B hay líquido y sólido al mismo tiempo. El baño sigue quitando energía, pero la temperatura se mantiene en {fp} °C, así que la energía cinética no cambia. La energía sale de la energía potencial cuando las partículas se acomodan en el sólido.",
  "Supercooling is on. The water curve dips to {dip} °C, then jumps back up and levels off. What is the freezing point of water from this curve?":
    "La bajada por sobreenfriamiento está activada. La curva del agua baja hasta {dip} °C, luego sube de golpe y se nivela. Según esta curva, ¿cuál es el punto de congelación del agua?",
  "That is the bottom of the dip, before any ice formed. The freezing point is where the curve levels off after the dip.":
    "Ese es el fondo de la bajada, antes de que se formara hielo. El punto de congelación es donde la curva se nivela después de la bajada.",
  "That is the last reading. The ice is still cooling toward the bath there.":
    "Esa es la última lectura. Ahí el hielo todavía se está enfriando hacia la temperatura del baño.",
  "Do not average the dip and the flat segment. Read the flat segment by itself.":
    "No promedies la bajada y el tramo plano. Lee solo el tramo plano.",
  "The liquid cooled below its freezing point to {dip} °C before the first crystals formed. Freezing released energy, so the temperature jumped back up to {fp} °C and held there. That flat reading is the freezing point.":
    "El líquido se enfrió por debajo de su punto de congelación hasta {dip} °C antes de que se formaran los primeros cristales. La congelación liberó energía, así que la temperatura subió de golpe a {fp} °C y se mantuvo ahí. Esa lectura plana es el punto de congelación.",
  "Twice the mass": "El doble de masa",
  "With {mass} g, play the run: the flat segment lasts about {d1} s. Now choose {mass2} g and play it again. How long does the flat segment last, and why?":
    "Con {mass} g, inicia el ensayo: el tramo plano dura unos {d1} s. Ahora elige {mass2} g e inícialo otra vez. ¿Cuánto dura el tramo plano y por qué?",
  "About {d2} s. Twice the mass has to lose twice the energy to freeze.": "Unos {d2} s. El doble de masa tiene que perder el doble de energía para congelarse.",
  "About {d1} s. The freezing point does not depend on the mass.": "Unos {d1} s. El punto de congelación no depende de la masa.",
  "About {d2} s. More mass freezes at a higher temperature.": "Unos {d2} s. Más masa se congela a una temperatura más alta.",
  "About {dh} s. More mass cools faster.": "Unos {dh} s. Más masa se enfría más rápido.",
  "The freezing point stays the same, but the flat segment does not. More mass takes longer to freeze.":
    "El punto de congelación es el mismo, pero el tramo plano no. Más masa tarda más en congelarse.",
  "The time is right, but the reason is not. The flat segment is at {fp} °C for both masses.":
    "El tiempo es correcto, pero la razón no. El tramo plano está en {fp} °C con las dos masas.",
  "More mass holds more energy, so it takes longer, not shorter, to freeze.":
    "Más masa tiene más energía que perder, así que tarda más en congelarse, no menos.",
  "The freezing point stays {fp} °C. The bath removes energy at the same rate, and {mass2} g has twice as many particles to lock into the solid, so the flat segment lasts about {d2} s, twice as long.":
    "El punto de congelación sigue en {fp} °C. El baño quita energía al mismo ritmo, y {mass2} g tiene el doble de partículas que acomodar en el sólido, así que el tramo plano dura unos {d2} s, el doble.",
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
  // Lab check, question 1 (its title, and question 2's, reuse the lab's own: Steam condensing, Dissolving KOH)
  "Ice warmed through melting": "Hielo que se calienta y se funde",
  "The Heating curve is set to {mass} g of water, from ice at {start} °C to liquid at {end} °C. Read Total q. How much energy does the sample take in?":
    "La curva de calentamiento está preparada con {mass} g de agua, de hielo a {start} °C a líquido a {end} °C. Lee la q total. ¿Cuánta energía absorbe la muestra?",
  "That leaves out the melting step. Melting is a phase change with q = mΔH, and it is the largest part. Check segment B in the Segment calculator.":
    "Eso deja fuera la fusión. La fusión es un cambio de fase con q = mΔH, y es la parte más grande. Revisa el tramo B en la Calculadora de tramos.",
  "That is only the melting step. The ice must also warm up before it melts, and the liquid must warm up after. Add every segment.":
    "Eso es solo la fusión. El hielo también tiene que calentarse antes de fundirse, y el líquido tiene que calentarse después. Suma todos los tramos.",
  "That skips segment A, where the ice warms from {start} °C to 0 °C. Add all three segments in the Segment calculator.":
    "Eso omite el tramo A, donde el hielo se calienta de {start} °C a 0 °C. Suma los tres tramos en la Calculadora de tramos.",
  "The path has three parts: warm the ice, melt it, warm the liquid. Segment A is {segA} J, segment B is {segB} J and segment C is {segC} J. They add to {right} kJ.":
    "El recorrido tiene tres partes: calentar el hielo, fundirlo y calentar el líquido. El tramo A es {segA} J, el tramo B es {segB} J y el tramo C es {segC} J. Suman {right} kJ.",
  // Lab check, question 2
  "The Heating curve is set to {mass} g of steam at {start} °C turning into liquid water at {end} °C. Read Total q. What does it show?":
    "La curva de calentamiento está preparada con {mass} g de vapor de agua a {start} °C que se convierte en agua líquida a {end} °C. Lee la q total. ¿Qué muestra?",
  "Condensing releases energy, so q is negative. Cooling and condensing give negative q.":
    "La condensación libera energía, así que q es negativo. El enfriamiento y la condensación dan q negativo.",
  "The temperature does not change, but energy still leaves during a phase change. Use q = mΔH, not q = mcΔT.":
    "La temperatura no cambia, pero durante un cambio de fase sí sale energía. Usa q = mΔH, no q = mcΔT.",
  "That is the value in joules. Total q is in kJ, and the Data table has both columns. Check the unit.":
    "Ese es el valor en joules. La q total está en kJ, y la tabla de datos tiene las dos columnas. Revisa la unidad.",
  "Condensing is a phase change, so q = −mΔH(vap) = −({mass} g)({vap} J/g) = {qJ} J, which is {right} kJ. Using the heat of fusion by mistake would give {fus} kJ.":
    "La condensación es un cambio de fase, así que q = −mΔH(vap) = −({mass} g)({vap} J/g) = {qJ} J, que es {right} kJ. Si usaras por error el calor de fusión, obtendrías {fus} kJ.",
  // Lab check, question 3
  "Hess's law, reverse and multiply": "Ley de Hess: invertir y multiplicar",
  "The target is 2 C(s) + H₂(g) → C₂H₂(g). Use Reverse and Multiplier on the steps until the Net reaction matches the target. What does Σ ΔH show?":
    "La reacción objetivo es 2 C(s) + H₂(g) → C₂H₂(g). Usa Invertir y Multiplicador en los pasos hasta que la reacción neta coincida con la reacción objetivo. ¿Qué muestra Σ ΔH?",
  "Step 1 burns C₂H₂, but the target makes C₂H₂. Reverse step 1, and its ΔH changes sign.":
    "El paso 1 quema C₂H₂, pero la reacción objetivo forma C₂H₂. Invierte el paso 1, y su ΔH cambia de signo.",
  "The net reaction only matches the target when step 2 is multiplied by 2. Multiply the equation and its ΔH.":
    "La reacción neta solo coincide con la reacción objetivo cuando el paso 2 se multiplica por 2. Multiplica la ecuación y su ΔH.",
  "You reversed the wrong steps. Only the step that has C₂H₂ on the wrong side needs reversing. Check that the Net reaction matches the target.":
    "Invertiste los pasos equivocados. Solo hay que invertir el paso que tiene C₂H₂ del lado equivocado. Revisa que la reacción neta coincida con la reacción objetivo.",
  "Step 1 is reversed: +{s1} kJ. Step 2 is multiplied by {m2}: {m2} × ({d2}) = {s2} kJ. Step 3 stays: {s3} kJ. The sum is {right} kJ.":
    "El paso 1 se invierte: +{s1} kJ. El paso 2 se multiplica por {m2}: {m2} × ({d2}) = {s2} kJ. El paso 3 se queda igual: {s3} kJ. La suma es {right} kJ.",
  // Lab check, question 4
  "Bond enthalpies": "Entalpías de enlace",
  "Count the bonds broken and formed for CH₄ + 2O₂ → CO₂ + 2H₂O. Enter your tallies and press Check. What does the ΔH line show?":
    "Cuenta los enlaces rotos y formados en CH₄ + 2O₂ → CO₂ + 2H₂O. Escribe tus conteos y presiona Comprobar. ¿Qué muestra la línea de ΔH?",
  "ΔH is bonds broken minus bonds formed. Check that the broken bonds are in the Bonds broken column.":
    "ΔH es enlaces rotos menos enlaces formados. Revisa que los enlaces rotos estén en la columna Enlaces rotos.",
  "That is the Measured ΔH printed on the page. Read the ΔH line from your own tallies after Check.":
    "Ese es el ΔH medido que aparece en la página. Lee la línea de ΔH que sale de tus propios conteos después de Comprobar.",
  "Each H₂O has 2 O-H bonds, and there are 2 H₂O. Multiply by the coefficient to get 4 O-H bonds formed.":
    "Cada H₂O tiene 2 enlaces O-H, y hay 2 H₂O. Multiplica por el coeficiente para obtener 4 enlaces O-H formados.",
  "Broken: 4 C-H + 2 O=O = {broken} kJ. Formed: 2 C=O + 4 O-H = {formed} kJ. ΔH = {broken} − {formed} = {right} kJ. It differs a little from the Measured {measured} kJ because bond enthalpies are averages.":
    "Rotos: 4 C-H + 2 O=O = {broken} kJ. Formados: 2 C=O + 4 O-H = {formed} kJ. ΔH = {broken} − {formed} = {right} kJ. Difiere un poco del ΔH medido, {measured} kJ, porque las entalpías de enlace son promedios.",
  // Lab check, question 5
  "Choose a prediction and press Start process. The water goes from {start} °C to {end} °C. What is the temperature change, and what does it say about the KOH system?":
    "Elige una predicción y presiona Iniciar proceso. El agua pasa de {start} °C a {end} °C. ¿Cuál es el cambio de temperatura y qué indica sobre el sistema de KOH?",
  "Up {dT} °C. The system released energy.": "Sube {dT} °C. El sistema liberó energía.",
  "Up {dT} °C. The system absorbed energy.": "Sube {dT} °C. El sistema absorbió energía.",
  "Down {dT} °C. The system absorbed energy.": "Baja {dT} °C. El sistema absorbió energía.",
  "Up {end} °C. The system released energy.": "Sube {end} °C. El sistema liberó energía.",
  "The thermometer measures the surroundings, not the system. If the surroundings warm, the system gave energy away.":
    "El termómetro mide los alrededores, no el sistema. Si los alrededores se calientan, el sistema cedió energía.",
  "ΔT is final minus initial, and the water ended warmer, so the change is positive.":
    "ΔT es final menos inicial, y el agua terminó más caliente, así que el cambio es positivo.",
  "{end} °C is the final temperature, not the change. ΔT is final minus initial.":
    "{end} °C es la temperatura final, no el cambio. ΔT es final menos inicial.",
  "ΔT = {end} − {start} = {dT} °C. The water is the surroundings and it warmed, so energy flowed from the KOH system to the water. The process is exothermic.":
    "ΔT = {end} − {start} = {dT} °C. El agua forma parte de los alrededores y se calentó, así que la energía fluyó del sistema de KOH al agua. El proceso es exotérmico."
}};
  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (chem.js) and its number
  // formats (the zsa-re:request-lab event in lab.js), so no answer is written here. setup is what Set up the lab puts in
  // the lab: the course (Chemistry, so the numbers and kJ are the same on every lesson page), the mode, then the heating
  // settings or the reaction or set id. The student still presses Check, Start process and the Hess controls.
  // The question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, RLC).
  const check={
    labels:{
      title:"Lab check",
      progress:"Question {current} of {total}",
      setupButton:"Set up the lab",
      setupDone:"The lab is set up. Follow the question and use the lab controls.",
      check:"Check",
      show:"Show me",
      previous:"Previous",
      next:"Next",
      restart:"Start over",
      restarted:"Lab check started over. All answers are cleared.",
      correctChoice:"Correct answer",
      correct:"Correct. {explanation}",
      retry:"{feedback} Try again.",
      shown:"Answer shown. {explanation}",
      score:"{score} of {total} right on the first try.",
      completion:"Completion code",
      codeNote:"Paste this code into your Google Classroom assignment."
    },
    questions:[
      {id:"warm",title:"Ice warmed through melting",setup:{course:"chem",mode:"heating",mass:15,start:-10,end:40},
        question:"The Heating curve is set to {mass} g of water, from ice at {start} °C to liquid at {end} °C. Read Total q. How much energy does the sample take in?",
        choices:[["right","{right} kJ",null],["noMelt","{noMelt} kJ","noMelt"],["meltOnly","{meltOnly} kJ","meltOnly"],["noIce","{noIce} kJ","noIce"]],
        feedback:{
          noMelt:"That leaves out the melting step. Melting is a phase change with q = mΔH, and it is the largest part. Check segment B in the Segment calculator.",
          meltOnly:"That is only the melting step. The ice must also warm up before it melts, and the liquid must warm up after. Add every segment.",
          noIce:"That skips segment A, where the ice warms from {start} °C to 0 °C. Add all three segments in the Segment calculator."
        },
        explanation:"The path has three parts: warm the ice, melt it, warm the liquid. Segment A is {segA} J, segment B is {segB} J and segment C is {segC} J. They add to {right} kJ."},
      {id:"steam",title:"Steam condensing",setup:{course:"chem",mode:"heating",mass:25,start:100,end:100,startPhase:"steam",endPhase:"liquid"},
        question:"The Heating curve is set to {mass} g of steam at {start} °C turning into liquid water at {end} °C. Read Total q. What does it show?",
        choices:[["right","{right} kJ",null],["plus","{plus} kJ","plus"],["zero","{zero} kJ","zero"],["unit","{unit} kJ","unit"]],
        feedback:{
          plus:"Condensing releases energy, so q is negative. Cooling and condensing give negative q.",
          zero:"The temperature does not change, but energy still leaves during a phase change. Use q = mΔH, not q = mcΔT.",
          unit:"That is the value in joules. Total q is in kJ, and the Data table has both columns. Check the unit."
        },
        explanation:"Condensing is a phase change, so q = −mΔH(vap) = −({mass} g)({vap} J/g) = {qJ} J, which is {right} kJ. Using the heat of fusion by mistake would give {fus} kJ."},
      {id:"hess",title:"Hess's law, reverse and multiply",setup:{course:"chem",mode:"hess",rxn:"c2h2"},
        question:"The target is 2 C(s) + H₂(g) → C₂H₂(g). Use Reverse and Multiplier on the steps until the Net reaction matches the target. What does Σ ΔH show?",
        choices:[["right","{right} kJ",null],["noRev","{noRev} kJ","noRev"],["noMult","{noMult} kJ","noMult"],["wrongRev","{wrongRev} kJ","wrongRev"]],
        feedback:{
          noRev:"Step 1 burns C₂H₂, but the target makes C₂H₂. Reverse step 1, and its ΔH changes sign.",
          noMult:"The net reaction only matches the target when step 2 is multiplied by 2. Multiply the equation and its ΔH.",
          wrongRev:"You reversed the wrong steps. Only the step that has C₂H₂ on the wrong side needs reversing. Check that the Net reaction matches the target."
        },
        explanation:"Step 1 is reversed: +{s1} kJ. Step 2 is multiplied by {m2}: {m2} × ({d2}) = {s2} kJ. Step 3 stays: {s3} kJ. The sum is {right} kJ."},
      {id:"bonds",title:"Bond enthalpies",setup:{course:"chem",mode:"bonds",rxn:"ch4"},
        question:"Count the bonds broken and formed for CH₄ + 2O₂ → CO₂ + 2H₂O. Enter your tallies and press Check. What does the ΔH line show?",
        choices:[["right","{right} kJ",null],["swap","{swap} kJ","swap"],["measured","{measured} kJ","measured"],["noWater","{noWater} kJ","noWater"]],
        feedback:{
          swap:"ΔH is bonds broken minus bonds formed. Check that the broken bonds are in the Bonds broken column.",
          measured:"That is the Measured ΔH printed on the page. Read the ΔH line from your own tallies after Check.",
          noWater:"Each H₂O has 2 O-H bonds, and there are 2 H₂O. Multiply by the coefficient to get 4 O-H bonds formed."
        },
        explanation:"Broken: 4 C-H + 2 O=O = {broken} kJ. Formed: 2 C=O + 4 O-H = {formed} kJ. ΔH = {broken} − {formed} = {right} kJ. It differs a little from the Measured {measured} kJ because bond enthalpies are averages."},
      {id:"koh",title:"Dissolving KOH",setup:{course:"chem",mode:"process",rxn:"koh"},
        question:"Choose a prediction and press Start process. The water goes from {start} °C to {end} °C. What is the temperature change, and what does it say about the KOH system?",
        choices:[["right","Up {dT} °C. The system released energy.",null],["sysSurr","Up {dT} °C. The system absorbed energy.","sysSurr"],
          ["backwards","Down {dT} °C. The system absorbed energy.","backwards"],["final","Up {end} °C. The system released energy.","final"]],
        feedback:{
          sysSurr:"The thermometer measures the surroundings, not the system. If the surroundings warm, the system gave energy away.",
          backwards:"ΔT is final minus initial, and the water ended warmer, so the change is positive.",
          final:"{end} °C is the final temperature, not the change. ΔT is final minus initial."
        },
        explanation:"ΔT = {end} − {start} = {dT} °C. The water is the surroundings and it warmed, so energy flowed from the KOH system to the water. The process is exothermic."}
    ]
  };
  // The Cooling curve Lab check (CCLC, registry id 46): the same labels and runner, its own questions and code. Its setup
  // is mode 'cooling' with the substance, the mass (5, 10 or 20 g) and supercooling on or off; Set up the lab starts the
  // run at 0 s with no labels, so the student plays it and taps the labels. Every {slot} comes from M.cooling.
  const coolCheck={
    questions:[
      {id:"lauric",title:"Lauric acid freezing point",setup:{mode:"cooling",substance:"lauric",mass:10,supercool:false},
        question:"The Cooling curve is set to {mass} g of liquid lauric acid at {start} °C in a beaker of water at {bath} °C. Play the run. At what temperature does the curve stay flat?",
        choices:[["right","{fp} °C",null],["start","{start} °C","start"],["bath","{bath} °C","bath"],["end","{end} °C","end"]],
        feedback:{
          start:"That is the starting temperature. The liquid cools from there before it starts to freeze.",
          bath:"That is the water in the beaker. The solid cools toward it after freezing is over.",
          end:"That is the last reading, after the solid has cooled. Look for the flat segment in the middle of the curve."
        },
        explanation:"The curve holds flat at {fp} °C while the lauric acid freezes. A pure substance freezes at one temperature, so that reading is its freezing point."},
      {id:"labels",title:"Label the segments",setup:{mode:"cooling",substance:"water",mass:10,supercool:false},
        question:"Play the run, then tap segments A, B and C to label them and press Check. Which labels does the lab accept?",
        choices:[["right","A and C: kinetic energy changing. B: potential energy changing.",null],["swap","A and C: potential energy changing. B: kinetic energy changing.","swap"],
          ["allKE","A, B and C: kinetic energy changing.","allKE"],["solidPE","A: kinetic energy changing. B and C: potential energy changing.","solidPE"]],
        feedback:{
          swap:"Temperature tracks average kinetic energy. On A and C the temperature falls, so KE changes. On B it holds flat, so KE stays the same.",
          allKE:"On B the temperature does not change, so the kinetic energy does not change. Energy still leaves: the potential energy drops as the particles lock into the solid.",
          solidPE:"C slopes down. Freezing is over and the solid is cooling, so its kinetic energy changes."
        },
        explanation:"On the sloped segments there is one phase and the temperature falls, so the particles slow down: kinetic energy changes. On the flat segment the water freezes at {fp} °C. The temperature holds, so the potential energy changes."},
      {id:"plateau",title:"Energy on the flat segment",setup:{mode:"cooling",substance:"lauric",mass:10,supercool:false},
        question:"Look at the flat segment B. Energy keeps leaving the lauric acid, but the temperature holds at {fp} °C. What happens to the particles there?",
        choices:[["right","Their average kinetic energy stays the same. Their potential energy decreases as they lock into the solid.",null],["slow","Their kinetic energy decreases, so they move more slowly.","slow"],
          ["apart","Their potential energy increases as they move apart.","apart"],["none","Nothing changes, because no energy leaves while the temperature is constant.","none"]],
        feedback:{
          slow:"Temperature measures average kinetic energy. The temperature holds at {fp} °C, so the kinetic energy does not change on B.",
          apart:"That describes melting. Freezing is the reverse: the particles move closer and settle into the solid, so potential energy decreases.",
          none:"The bath keeps taking energy away the whole time. On B that energy comes from potential energy as the solid forms."
        },
        explanation:"On B the liquid and the solid are both there. The bath keeps removing energy, but the temperature holds at {fp} °C, so the kinetic energy stays the same. The energy comes from potential energy as the particles lock into the solid."},
      {id:"dip",title:"Supercooling",setup:{mode:"cooling",substance:"water",mass:10,supercool:true},
        question:"Supercooling is on. The water curve dips to {dip} °C, then jumps back up and levels off. What is the freezing point of water from this curve?",
        choices:[["right","{fp} °C",null],["dip","{dip} °C","dip"],["end","{end} °C","end"],["avg","{avg} °C","avg"]],
        feedback:{
          dip:"That is the bottom of the dip, before any ice formed. The freezing point is where the curve levels off after the dip.",
          end:"That is the last reading. The ice is still cooling toward the bath there.",
          avg:"Do not average the dip and the flat segment. Read the flat segment by itself."
        },
        explanation:"The liquid cooled below its freezing point to {dip} °C before the first crystals formed. Freezing released energy, so the temperature jumped back up to {fp} °C and held there. That flat reading is the freezing point."},
      {id:"mass",title:"Twice the mass",setup:{mode:"cooling",substance:"lauric",mass:10,supercool:false},
        question:"With {mass} g, play the run: the flat segment lasts about {d1} s. Now choose {mass2} g and play it again. How long does the flat segment last, and why?",
        choices:[["right","About {d2} s. Twice the mass has to lose twice the energy to freeze.",null],["same","About {d1} s. The freezing point does not depend on the mass.","same"],
          ["hotter","About {d2} s. More mass freezes at a higher temperature.","hotter"],["half","About {dh} s. More mass cools faster.","half"]],
        feedback:{
          same:"The freezing point stays the same, but the flat segment does not. More mass takes longer to freeze.",
          hotter:"The time is right, but the reason is not. The flat segment is at {fp} °C for both masses.",
          half:"More mass holds more energy, so it takes longer, not shorter, to freeze."
        },
        explanation:"The freezing point stays {fp} °C. The bath removes energy at the same rate, and {mass2} g has twice as many particles to lock into the solid, so the flat segment lasts about {d2} s, twice as long."}
    ]
  };
  if(typeof module==='object'&&module.exports)module.exports={copy,check,coolCheck};
  if(typeof document==='undefined')return;
  const root=document.querySelector('[data-zsa-activity="reaction-energy-lab"]');
  if(!root)return;
  root.addEventListener('zsa:request-data',e=>e.detail.receive({check,coolCheck}));
  let I;
  root.dispatchEvent(new CustomEvent('zsa:request-i18n',{detail:{receive:api=>{I=api;}}}));
  if(I)I.configure(copy);
}());
