(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html and lab.js exactly (a unit test checks both ways).
  // Terms follow the Style Kit glossary and the live Spanish lesson 9.11 Electrólisis y ley de Faraday: electrólisis,
  // celda electrolítica, constante de Faraday, corriente, carga eléctrica, masa molar, semirreacción de reducción,
  // cátodo, ánodo, galvanoplastia, fuente de poder, se deposita en el cátodo. New terms (en serie, electrones por ion
  // metálico, moles de electrones, fuente de poder de CD, corrida guardada, eficiencia de corriente) are in
  // SPANISH_TERMS.md with their sources. Numbers keep the decimal point; units, symbols and state symbols stay as
  // written (A, C, s, min, g/mol, mol e⁻, (aq), (s)).
  const es = {
    // Page, header and dialogs
    "Series Plating Lab": "Laboratorio de galvanoplastia en serie",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Share activity": "Compartir actividad",
    "Close": "Cerrar",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your runs and answers are not included.": "Comparte la actividad desde cero. No se incluyen tus corridas ni tus respuestas.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "Two electrolytic cells are joined in series to one power supply. Cell 1 plates copper and cell 2 plates silver. Find out whether the same charge deposits the same mass.":
      "Dos celdas electrolíticas están conectadas en serie a una sola fuente de poder. La celda 1 deposita cobre y la celda 2 deposita plata. Averigua si la misma carga deposita la misma masa.",
    "Part 1: Predict how the charge through the two cells compares, and which cathode gains more mass.":
      "Parte 1: Predice cómo se compara la carga que pasa por las dos celdas y cuál cátodo gana más masa.",
    "Choose a current and a time on the lab bench, then run both cells.": "Elige una corriente y un tiempo en la mesa de laboratorio y luego pon a funcionar las dos celdas.",
    "Part 2: Show the comparison one step at a time and find the first row where the two cells differ. Then check your predictions.":
      "Parte 2: Muestra la comparación paso a paso y encuentra la primera fila en la que las dos celdas son diferentes. Luego revisa tus predicciones.",
    "Part 3: Save the run. Then save a second run with the same charge from a different current and time, and compare the masses.":
      "Parte 3: Guarda la corrida. Luego guarda una segunda corrida con la misma carga, pero con otra corriente y otro tiempo, y compara las masas.",
    "Part 4: Answer three questions, then copy your data into your worksheet.": "Parte 4: Responde tres preguntas y luego copia tus datos en tu hoja de trabajo.",
    "Nothing is graded, saved or sent.": "Nada se califica, se guarda ni se envía.",
    "Back to the lesson": "Volver a la lección",
    "Lab bench": "Mesa de laboratorio",
    "What the model assumes": "Lo que supone el modelo",
    "Each cell has enough metal ions for the whole run.": "Cada celda tiene suficientes iones metálicos para toda la corrida.",
    "The current stays constant for the whole time.": "La corriente se mantiene constante todo el tiempo.",
    "The current efficiency is 100%: every electron that passes reduces a metal ion at a cathode, and nothing else is reduced.":
      "La eficiencia de corriente es del 100%: cada electrón que pasa reduce un ion metálico en un cátodo, y no se reduce nada más.",
    "About this model": "Acerca de este modelo",
    "The lab uses Faraday's law, as in the lesson: q = I × t with t in seconds, mol e⁻ = q ÷ F with F = 96,485 C/mol e⁻, mol metal = mol e⁻ ÷ electrons per ion, and mass = mol metal × molar mass.":
      "El laboratorio usa la ley de Faraday, como en la lección: q = I × t con t en segundos, mol e⁻ = q ÷ F con F = 96,485 C/mol e⁻, mol de metal = mol e⁻ ÷ electrones por ion y masa = mol de metal × masa molar.",
    "The molar masses are from the AP Chemistry periodic table: copper 63.55 g/mol and silver 107.87 g/mol.":
      "Las masas molares son de la tabla periódica de Química AP: cobre 63.55 g/mol y plata 107.87 g/mol.",
    "The current and the time have 3 significant figures, so the charge and the masses are given to 3. The steps in between are shown to 4, and each step uses the unrounded value before it.":
      "La corriente y el tiempo tienen 3 cifras significativas, así que la carga y las masas se dan con 3. Los pasos intermedios se muestran con 4, y cada paso usa el valor sin redondear del paso anterior.",
    "Each anode is a bar of the same metal as the ions in its cell, so it puts back the ions that the cathode uses up. Real cells lose some current to other reactions, so real deposits come out a little lighter.":
      "Cada ánodo es una barra del mismo metal que los iones de su celda, así que repone los iones que usa el cátodo. Las celdas reales pierden algo de corriente en otras reacciones, así que los depósitos reales salen un poco más ligeros.",
    "All activities": "Todas las actividades",
    // The bench
    "One DC power supply drives two electrolytic cells in series. Electrons leave the negative terminal, enter the silver cathode in cell 2, leave cell 2 at its silver anode, enter the copper cathode in cell 1, and return to the positive terminal from the copper anode. Cell 1 holds Cu²⁺(aq) and cell 2 holds Ag⁺(aq).":
      "Una fuente de poder de CD alimenta dos celdas electrolíticas en serie. Los electrones salen de la terminal negativa, entran al cátodo de plata de la celda 2, salen de la celda 2 por su ánodo de plata, entran al cátodo de cobre de la celda 1 y regresan a la terminal positiva desde el ánodo de cobre. La celda 1 contiene Cu²⁺(aq) y la celda 2 contiene Ag⁺(aq).",
    "{current} A for {time} min": "{current} A durante {time} min",
    "Setting: {setting}.": "Ajuste: {setting}.",
    "After the last run ({setting}), the copper cathode gained {cu} and the silver cathode gained {ag}.":
      "Después de la última corrida ({setting}), el cátodo de cobre ganó {cu} y el cátodo de plata ganó {ag}.",
    "The cells have not run yet.": "Las celdas todavía no han funcionado.",
    "DC power supply": "Fuente de poder de CD",
    "Cell 1: copper": "Celda 1: cobre",
    "Cell 2: silver": "Celda 2: plata",
    "anode": "ánodo",
    "cathode": "cátodo",
    "Cathode gained {mass}": "El cátodo ganó {mass}",
    "Not run yet": "Todavía no funciona",
    "Last run, {setting}: {q} through each cell. Copper cathode (cell 1) gained {cu}. Silver cathode (cell 2) gained {ag}.":
      "Última corrida, {setting}: {q} por cada celda. El cátodo de cobre (celda 1) ganó {cu}. El cátodo de plata (celda 2) ganó {ag}.",
    "Current (A)": "Corriente (A)",
    "Time (min)": "Tiempo (min)",
    "Run both cells": "Poner a funcionar las dos celdas",
    "Make both predictions first. They are in part 1.": "Primero haz las dos predicciones. Están en la parte 1.",
    "Run done, {setting}. {q} passed through each cell. The copper cathode gained {cu} and the silver cathode gained {ag}.":
      "Corrida terminada, {setting}. Pasaron {q} por cada celda. El cátodo de cobre ganó {cu} y el cátodo de plata ganó {ag}.",
    // Parts and questions
    "Part {n} of 4": "Parte {n} de 4",
    "Check": "Comprobar",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Pick one answer.": "Elige una respuesta.",
    "Predict": "Predice",
    "The two cells are joined in series to one power supply. Before you run them, make two predictions.":
      "Las dos celdas están conectadas en serie a una sola fuente de poder. Antes de ponerlas a funcionar, haz dos predicciones.",
    "Prediction 1: How does the charge through the copper cell compare with the charge through the silver cell?":
      "Predicción 1: ¿Cómo se compara la carga que pasa por la celda de cobre con la carga que pasa por la celda de plata?",
    "Prediction 2: Which cathode gains more mass?": "Predicción 2: ¿Cuál cátodo gana más masa?",
    "The same charge passes through both cells.": "Pasa la misma carga por las dos celdas.",
    "More charge passes through the copper cell.": "Pasa más carga por la celda de cobre.",
    "More charge passes through the silver cell.": "Pasa más carga por la celda de plata.",
    "The silver cathode gains more mass.": "El cátodo de plata gana más masa.",
    "The copper cathode gains more mass.": "El cátodo de cobre gana más masa.",
    "Both cathodes gain the same mass.": "Los dos cátodos ganan la misma masa.",
    "Your predictions are locked in. You can check them, and revise them, in part 2.": "Tus predicciones quedaron fijas. Puedes revisarlas, y corregirlas, en la parte 2.",
    "Then choose a current and a time on the lab bench and run both cells.": "Luego elige una corriente y un tiempo en la mesa de laboratorio y pon a funcionar las dos celdas.",
    "Compare the cells": "Compara las celdas",
    "Work through the run one step at a time. Each row uses the row above it.": "Recorre la corrida paso a paso. Cada fila usa la fila de arriba.",
    "Step-by-step comparison, {setting}": "Comparación paso a paso, {setting}",
    "Step": "Paso",
    "Same or different?": "¿Igual o diferente?",
    "Same": "Igual",
    "Different": "Diferente",
    "Different: the first row that differs": "Diferente: la primera fila con una diferencia",
    "Current, I": "Corriente, I",
    "Time, t": "Tiempo, t",
    "Charge, q = I × t": "Carga eléctrica, q = I × t",
    "Moles of electrons, q ÷ F": "Moles de electrones, q ÷ F",
    "Electrons per metal ion": "Electrones por ion metálico",
    "Moles of metal deposited": "Moles de metal depositado",
    "Molar mass": "Masa molar",
    "Mass deposited at the cathode": "Masa depositada en el cátodo",
    "Step {n} of {total}:": "Paso {n} de {total}:",
    "The cells are in series, so one current flows through both.": "Las celdas están en serie, así que una sola corriente pasa por las dos.",
    "Both cells run for the same time. Change minutes to seconds: 1 min = 60 s.": "Las dos celdas funcionan el mismo tiempo. Cambia los minutos a segundos: 1 min = 60 s.",
    "q = I × t. The same charge passes through both cells.": "q = I × t. La misma carga pasa por las dos celdas.",
    "mol e⁻ = q ÷ F, with Faraday's constant F = {F} C/mol e⁻. Both cathodes receive the same moles of electrons.":
      "mol e⁻ = q ÷ F, con la constante de Faraday F = {F} C/mol e⁻. Los dos cátodos reciben los mismos moles de electrones.",
    "This is the first row that differs. Each Cu²⁺ ion takes 2 electrons, but each Ag⁺ ion takes only 1. Read the half-reactions above the table.":
      "Esta es la primera fila con una diferencia. Cada ion Cu²⁺ toma 2 electrones, pero cada ion Ag⁺ toma solo 1. Lee las semirreacciones arriba de la tabla.",
    "mol metal = mol e⁻ ÷ electrons per ion. The same electrons deposit twice as many moles of silver as copper.":
      "mol de metal = mol e⁻ ÷ electrones por ion. Los mismos electrones depositan el doble de moles de plata que de cobre.",
    "Silver atoms are also heavier: 107.87 g/mol against 63.55 g/mol.": "Además, los átomos de plata son más pesados: 107.87 g/mol contra 63.55 g/mol.",
    "mass = mol × molar mass. Both differences push the same way, so the silver cathode gains about 3.39 times the mass of the copper cathode.":
      "masa = mol × masa molar. Las dos diferencias van en el mismo sentido, así que el cátodo de plata gana unas 3.39 veces la masa del cátodo de cobre.",
    "Show the next step": "Mostrar el siguiente paso",
    "Show all steps": "Mostrar todos los pasos",
    "Reduction half-reactions at the cathodes": "Semirreacciones de reducción en los cátodos",
    "Cell 1 (copper):": "Celda 1 (cobre):",
    "Cell 2 (silver):": "Celda 2 (plata):",
    "Check your predictions": "Revisa tus predicciones",
    "You predicted the same charge. Right: the charge row shows {q} in both cells, because the cells are in series.":
      "Predijiste la misma carga. Correcto: la fila de la carga muestra {q} en las dos celdas, porque las celdas están en serie.",
    "You predicted more charge through one cell. The charge row shows {q} in both cells. In series there is one path, so every electron passes through both cells.":
      "Predijiste más carga por una de las celdas. La fila de la carga muestra {q} en las dos celdas. En serie hay un solo camino, así que cada electrón pasa por las dos celdas.",
    "You predicted the silver cathode gains more. Right: it gained {ag}, against {cu} of copper.":
      "Predijiste que el cátodo de plata gana más. Correcto: ganó {ag}, contra {cu} de cobre.",
    "You predicted the copper cathode gains more. The silver cathode gained {ag} and the copper cathode gained {cu}.":
      "Predijiste que el cátodo de cobre gana más. El cátodo de plata ganó {ag} y el cátodo de cobre ganó {cu}.",
    "You predicted the same mass. The same charge does not give the same mass: the silver cathode gained {ag} and the copper cathode gained {cu}.":
      "Predijiste la misma masa. La misma carga no da la misma masa: el cátodo de plata ganó {ag} y el cátodo de cobre ganó {cu}.",
    "Revise prediction 1: How does the charge through the two cells compare?": "Corrige la predicción 1: ¿Cómo se compara la carga que pasa por las dos celdas?",
    "Right. The cells are in series, so the same charge, {q}, passes through both.": "Correcto. Las celdas están en serie, así que la misma carga, {q}, pasa por las dos.",
    "Look at the charge row of the table again.": "Vuelve a ver la fila de la carga en la tabla.",
    "Revise prediction 2: Which cathode gains more mass?": "Corrige la predicción 2: ¿Cuál cátodo gana más masa?",
    "Right. The silver cathode gained {ag}, the copper cathode {cu}.": "Correcto. El cátodo de plata ganó {ag} y el cátodo de cobre, {cu}.",
    "Look at the last row of the table again.": "Vuelve a ver la última fila de la tabla.",
    "Same charge, another way": "La misma carga de otra manera",
    "Save this run. Then pick a different current and time that passes the same charge, run the cells, and save that run too.":
      "Guarda esta corrida. Luego elige otra corriente y otro tiempo que hagan pasar la misma carga, pon a funcionar las celdas y guarda también esa corrida.",
    "Save this run": "Guardar esta corrida",
    "Clear saved runs": "Borrar las corridas guardadas",
    "Saved runs cleared.": "Se borraron las corridas guardadas.",
    "This setting is already saved. Pick another current and time, run the cells, then save.":
      "Este ajuste ya está guardado. Elige otra corriente y otro tiempo, pon a funcionar las celdas y luego guarda.",
    "You have 6 saved runs. Clear them to save more.": "Tienes 6 corridas guardadas. Bórralas para guardar más.",
    "Saved run {n}: {setting}, {q}.": "Corrida guardada {n}: {setting}, {q}.",
    "Saved runs": "Corridas guardadas",
    "Run": "Corrida",
    "Charge, q": "Carga eléctrica, q",
    "Copper deposited": "Cobre depositado",
    "Silver deposited": "Plata depositada",
    "No saved runs yet.": "Todavía no hay corridas guardadas.",
    "(same charge)": "(misma carga)",
    "Hint: double the current and halve the time, or halve the current and double the time.":
      "Pista: duplica la corriente y reduce el tiempo a la mitad, o reduce la corriente a la mitad y duplica el tiempo.",
    "No other current and time passes {q}, the charge of {setting}. Clear the saved runs and start again from another setting, such as 1.00 A for 30.0 min.":
      "Ninguna otra combinación de corriente y tiempo pasa {q}, la carga de {setting}. Borra las corridas guardadas y empieza de nuevo con otro ajuste, como 1.00 A durante 30.0 min.",
    "Runs {a} and {b} both passed {q}: {one}, and {two}.": "Por las corridas {a} y {b} pasaron {q}: {one}, y {two}.",
    "How do the masses in runs {a} and {b} compare?": "¿Cómo se comparan las masas de las corridas {a} y {b}?",
    "The run with the larger current deposits more of each metal.": "La corrida con la corriente más grande deposita más de cada metal.",
    "Each metal gains the same mass in both runs.": "Cada metal gana la misma masa en las dos corridas.",
    "The run with the longer time deposits more of each metal.": "La corrida con el tiempo más largo deposita más de cada metal.",
    "Right. The mass depends only on the charge, q = I × t. A larger current for a shorter time can pass the same charge, {q}.":
      "Correcto. La masa depende solo de la carga, q = I × t. Una corriente más grande durante menos tiempo puede hacer pasar la misma carga, {q}.",
    "Look at the saved runs table: the masses match. The larger current ran for a shorter time.":
      "Mira la tabla de corridas guardadas: las masas coinciden. La corriente más grande funcionó menos tiempo.",
    "Look at the saved runs table: the masses match. The longer run had a smaller current.":
      "Mira la tabla de corridas guardadas: las masas coinciden. La corrida más larga tuvo una corriente más pequeña.",
    "Explain": "Explica",
    "Use your table and your saved runs to answer.": "Usa tu tabla y tus corridas guardadas para responder.",
    "Why does the same charge pass through both cells?": "¿Por qué pasa la misma carga por las dos celdas?",
    "Both cells hold the same metal ions.": "Las dos celdas contienen los mismos iones metálicos.",
    "The cells are in series, so the electrons follow one path through both.": "Las celdas están en serie, así que los electrones siguen un solo camino por las dos.",
    "Each cell has its own power supply set to the same current.": "Cada celda tiene su propia fuente de poder ajustada a la misma corriente.",
    "Right. In a series circuit, every electron that leaves the power supply passes through both cells.":
      "Correcto. En un circuito en serie, cada electrón que sale de la fuente de poder pasa por las dos celdas.",
    "The ions are different: Cu²⁺ in cell 1 and Ag⁺ in cell 2. Look at the circuit: the current has only one path.":
      "Los iones son diferentes: Cu²⁺ en la celda 1 y Ag⁺ en la celda 2. Mira el circuito: la corriente tiene un solo camino.",
    "Look at the circuit: one power supply drives both cells, one after the other.": "Mira el circuito: una sola fuente de poder alimenta las dos celdas, una después de la otra.",
    "Both cathodes receive the same moles of electrons. Why are more moles of silver deposited than copper?":
      "Los dos cátodos reciben los mismos moles de electrones. ¿Por qué se depositan más moles de plata que de cobre?",
    "Silver has a larger molar mass.": "La plata tiene una masa molar más grande.",
    "Each Ag⁺ ion takes 1 electron, but each Cu²⁺ ion takes 2.": "Cada ion Ag⁺ toma 1 electrón, pero cada ion Cu²⁺ toma 2.",
    "Right. The same moles of electrons reduce twice as many Ag⁺ ions as Cu²⁺ ions.": "Correcto. Los mismos moles de electrones reducen el doble de iones Ag⁺ que de iones Cu²⁺.",
    "Molar mass turns moles into grams. It does not change the moles. Look at the row Electrons per metal ion.":
      "La masa molar convierte moles en gramos. No cambia los moles. Mira la fila Electrones por ion metálico.",
    "Both cells pass the same charge. Look at the charge row.": "Por las dos celdas pasa la misma carga. Mira la fila de la carga.",
    "The silver cathode gains about 3.39 times the mass of the copper cathode. What explains the whole factor?":
      "El cátodo de plata gana unas 3.39 veces la masa del cátodo de cobre. ¿Qué explica todo el factor?",
    "Only the electrons per ion: Ag⁺ takes 1 electron and Cu²⁺ takes 2.": "Solo los electrones por ion: Ag⁺ toma 1 electrón y Cu²⁺ toma 2.",
    "Both: twice as many moles of silver, and each mole of silver is heavier (2 × 107.87 ÷ 63.55 = 3.39).":
      "Las dos cosas: el doble de moles de plata, y cada mol de plata es más pesado (2 × 107.87 ÷ 63.55 = 3.39).",
    "Only the molar masses: 107.87 g/mol against 63.55 g/mol.": "Solo las masas molares: 107.87 g/mol contra 63.55 g/mol.",
    "Right. Divide each molar mass by the electrons per ion: 107.87 ÷ 1 against 63.55 ÷ 2. That is the mass deposited per mole of electrons.":
      "Correcto. Divide cada masa molar entre los electrones por ion: 107.87 ÷ 1 contra 63.55 ÷ 2. Esa es la masa depositada por mol de electrones.",
    "That gives twice the moles of silver, a factor of 2. The heavier silver atoms add the rest.":
      "Eso da el doble de moles de plata, un factor de 2. Los átomos de plata, más pesados, aportan el resto.",
    "The molar masses give a factor of about 1.70. The electrons per ion double the moles of silver as well.":
      "Las masas molares dan un factor de unos 1.70. Además, los electrones por ion duplican los moles de plata.",
    "Cells in series pass the same charge. The mass each cathode gains depends on the electrons per metal ion and on the metal's molar mass.":
      "Por celdas en serie pasa la misma carga. La masa que gana cada cátodo depende de los electrones por ion metálico y de la masa molar del metal.",
    // Copy my data (shared/zsa-labkit.js)
    "Activity": "Actividad",
    "Prediction 1 (charge)": "Predicción 1 (carga)",
    "Prediction 2 (mass)": "Predicción 2 (masa)",
    "Last run": "Última corrida",
    "Charge through each cell": "Carga por cada celda",
    "Moles of electrons": "Moles de electrones",
    "Saved run {n}": "Corrida guardada {n}",
    "Same charge, different settings": "Misma carga, ajustes diferentes",
    "Runs {a} and {b}: the same masses": "Corridas {a} y {b}: las mismas masas",
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)"
  };
  const copy = Object.freeze({title: "Series Plating Lab", es: Object.freeze(es)});

  const api = Object.freeze({copy});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="series-plating-lab"]');
  if (root) root.addEventListener("zsa-sp:request-data", event => event.detail.receive(api));
}());
