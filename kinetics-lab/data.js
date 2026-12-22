(function () {
  "use strict";
  // Kinetics and Collision Theory Sandbox: every English string with its Mexican Spanish translation. English is the
  // default and the fallback. Formulas, symbols, numbers, units and decimal points stay exactly as written.
  var copy = {title:"Kinetics and Collision Theory Sandbox", es:{
  // Header, instructions and share
  "Kinetics and Collision Theory Sandbox": "Simulador de cinética y teoría de colisiones",
  "ZornScience home": "Inicio de ZornScience",
  "Activity tools": "Herramientas de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Close": "Cerrar",
  "Close instructions": "Cerrar instrucciones",
  "Close share options": "Cerrar opciones para compartir",
  "A and B react only when they collide hard enough. Change the temperature, the concentration and the activation energy, add a catalyst, squeeze the box, or start with A as a solid, and watch the rate of successful collisions and the concentration graph respond.": "A y B reaccionan solo cuando chocan con suficiente fuerza. Cambia la temperatura, la concentración y la energía de activación, agrega un catalizador, comprime la caja o empieza con A como sólido, y observa cómo responden la velocidad de las colisiones exitosas y la gráfica de concentración.",
  "Change one variable at a time: temperature, concentration, activation energy, catalyst, volume, or how A starts.": "Cambia una variable a la vez: temperatura, concentración, energía de activación, catalizador, volumen o cómo empieza A.",
  "Compare successful collisions with the concentration graph.": "Compara las colisiones exitosas con la gráfica de concentración.",
  "Use the controls to pause, reset, and compare runs. Explain which changes affect the reaction rate.": "Usa los controles para pausar, restablecer y comparar corridas. Explica qué cambios afectan la velocidad de reacción.",
  "Share this activity": "Compartir esta actividad",
  "Share a fresh activity. Your answers and experiment data are not included.": "Comparte la actividad desde cero. No se incluyen tus respuestas ni los datos de tu experimento.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "Link copied.": "Enlace copiado.",
  "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Command+C.",
  "This sandbox needs JavaScript. Enable it to run the particles and draw the graph.": "Este simulador necesita JavaScript. Actívalo para mover las partículas y dibujar la gráfica.",
  "A + B → C + D in one step. Each particle of A stands for 0.01 M in the full 1.00 L box. Energies are scaled down so reactions happen in seconds.": "A + B → C + D en un solo paso. Cada partícula de A representa 0.01 M en la caja de 1.00 L. Las energías están reducidas a escala para que las reacciones ocurran en segundos.",
  "Print lab": "Imprimir laboratorio",
  // Conditions
  "Conditions": "Condiciones",
  "1. Set conditions": "1. Ajusta las condiciones",
  "Temperature": "Temperatura",
  "Sets how fast the particles move. Changes apply right away.": "Controla qué tan rápido se mueven las partículas. Los cambios se aplican de inmediato.",
  "Concentration of A and B": "Concentración de A y B",
  "Sets how many particles start in the box. A change starts a new run.": "Controla cuántas partículas hay al inicio en la caja. Un cambio inicia una corrida nueva.",
  "Activation energy, Ea": "Energía de activación, Ea",
  "The smallest collision energy that makes A and B react.": "La energía de colisión mínima que hace reaccionar a A y B.",
  "Add a catalyst": "Agregar un catalizador",
  "Remove the catalyst": "Quitar el catalizador",
  "Download run data (CSV)": "Descargar los datos de la corrida (CSV)",
  "{v} kelvin": "{v} kelvin",
  "{v} molar, {n} particles each of A and B": "{v} molar, {n} partículas de A y {n} de B",
  "{v} kilojoules per mole": "{v} kilojoules por mol",
  "Catalyst in the box: Ea is lowered from {from} to {to} kJ/mol.": "Hay un catalizador en la caja: la Ea baja de {from} a {to} kJ/mol.",
  "A catalyst offers a pathway with half the activation energy.": "Un catalizador ofrece una ruta con la mitad de la energía de activación.",
  "Catalyst added. Ea is now {ea} kJ/mol, so {pct} of collisions have enough energy.": "Se agregó el catalizador. Ahora la Ea es {ea} kJ/mol, así que el {pct} de las colisiones tiene suficiente energía.",
  "Catalyst removed. Ea is back to {ea} kJ/mol, so {pct} of collisions have enough energy.": "Se quitó el catalizador. La Ea regresa a {ea} kJ/mol, así que el {pct} de las colisiones tiene suficiente energía.",
  "Temperature {T} K.": "Temperatura de {T} K.",
  "Activation energy {ea} kJ/mol.": "Energía de activación de {ea} kJ/mol.",
  "Activation energy {ea} kJ/mol, {cat} with the catalyst.": "Energía de activación de {ea} kJ/mol, {cat} con el catalizador.",
  "{pct} of collisions have enough energy to react.": "El {pct} de las colisiones tiene suficiente energía para reaccionar.",
  "How A starts (surface area)": "Cómo empieza A (área superficial)",
  "Mixed with B": "Mezclado con B",
  "Solid, one large piece": "Sólido, un pedazo grande",
  "Solid, medium pieces": "Sólido, pedazos medianos",
  "Solid, small pieces": "Sólido, pedazos pequeños",
  "A and B are both gases, or both dissolved. Choose a solid to test surface area.": "A y B son gases, o los dos están disueltos. Elige un sólido para poner a prueba el área superficial.",
  "All {n} A are held in one piece. B can hit only the ones at the surface.": "Las {n} partículas de A están fijas en un solo pedazo. B solo puede chocar con las que están en la superficie.",
  "The same {n} A, cut into {k} pieces: {ratio} times the exposed surface of one large piece.": "Las mismas {n} partículas de A, cortadas en {k} pedazos: {ratio} veces la superficie expuesta de un solo pedazo grande.",
  "Volume (gas pressure)": "Volumen (presión del gas)",
  "{v} liters, {p} times the pressure of the full box": "{v} litros, {p} veces la presión de la caja completa",
  "For gases. A smaller volume squeezes the same particles together, which raises the pressure. A change starts a new run.": "Para gases. Un volumen menor junta las mismas partículas, lo que sube la presión. Un cambio inicia una corrida nueva.",
  "The same {n} A and {n} B in {volume} L: the pressure is {p} times as high, and [A] = [B] = {c} M.": "Las mismas {n} partículas de A y {n} de B en {volume} L: la presión es {p} veces la inicial, y [A] = [B] = {c} M.",
  "The same {n} B in {volume} L: the pressure is {p} times as high, and [B] = {c} M.": "Las mismas {n} partículas de B en {volume} L: la presión es {p} veces la inicial, y [B] = {c} M.",
  // The box
  "2. Watch the particles": "2. Observa las partículas",
  "The reaction box": "La caja de reacción",
  "Reaction box": "Caja de reacción",
  "Bounce": "Rebote",
  "Reaction": "Reacción",
  "Pause": "Pausar",
  "Play": "Reproducir",
  "New run": "Corrida nueva",
  "Time": "Tiempo",
  "A-B collisions": "Colisiones A-B",
  "Successful": "Exitosas",
  "Success rate": "Porcentaje de éxito",
  "Reaction rate": "Velocidad de reacción",
  "none yet": "ninguna aún",
  "Collisions and rates are per second over the last 5 s.": "Las colisiones y las velocidades son por segundo durante los últimos 5 s.",
  "New run {n}: {settings}, {count} A and {count} B particles.": "Corrida nueva {n}: {settings}, {count} partículas de A y {count} de B.",
  "Run {n} is kept on the graph.": "La corrida {n} se queda en la gráfica.",
  "Press Play to start.": "Presiona Reproducir para empezar.",
  "Running.": "En marcha.",
  "Running. Half of A had reacted at {t} s.": "En marcha. La mitad de A había reaccionado a los {t} s.",
  "Paused.": "En pausa.",
  "Paused at {t} s.": "En pausa a los {t} s.",
  "Paused because your device asks for less motion. Press Play to run.": "En pausa porque tu dispositivo pide menos movimiento. Presiona Reproducir para iniciar.",
  "[A] is {a} M.": "[A] es {a} M.",
  "{wins} of {hits} A-B collisions have been successful.": "Han sido exitosas {wins} de {hits} colisiones A-B.",
  "Recently {hits} collisions and {wins} successful collisions per second.": "Recientemente, {hits} colisiones y {wins} colisiones exitosas por segundo.",
  "Half of A has reacted at {t} s.": "La mitad de A ha reaccionado a los {t} s.",
  "All of A has reacted at {t} s.": "Todo A ha reaccionado a los {t} s.",
  "All of A has reacted at {t} s. Press Play for a new run.": "Todo A ha reaccionado a los {t} s. Presiona Reproducir para una corrida nueva.",
  "The run stopped at 10 minutes.": "La corrida se detuvo a los 10 minutos.",
  "The run stopped at 10 minutes. Press Play for a new run.": "La corrida se detuvo a los 10 minutos. Presiona Reproducir para una corrida nueva.",
  "Box at {T} K after {t} s: {a} A and {a} B particles, {p} C and {p} D particles.": "Caja a {T} K después de {t} s: {a} partículas de A y {a} de B, {p} partículas de C y {p} de D.",
  "In the last few seconds, about {hits} A-B collisions and {wins} successful collisions per second.": "En los últimos segundos, aproximadamente {hits} colisiones A-B y {wins} colisiones exitosas por segundo.",
  "[B] is {a} M.": "[B] es {a} M.",
  "Box at {T} K after {t} s: {a} A particles held in the solid, {a} B, {p} C and {p} D particles moving around it.": "Caja a {T} K después de {t} s: {a} partículas de A fijas en el sólido y, a su alrededor, {a} partículas de B, {p} de C y {p} de D en movimiento.",
  "The piston holds the volume at {volume} L.": "El émbolo mantiene el volumen en {volume} L.",
  // The graph
  "3. Read the graph": "3. Lee la gráfica",
  "Concentration vs. time": "Concentración contra tiempo",
  "A change": "Un cambio",
  "Earlier runs ([A] only)": "Corridas anteriores (solo [A])",
  "Clear earlier runs": "Borrar las corridas anteriores",
  "Start a new run to keep this one on the graph for comparison (up to 3).": "Inicia una corrida nueva para dejar esta en la gráfica y comparar (hasta 3).",
  "Time (s)": "Tiempo (s)",
  "Concentration (M)": "Concentración (M)",
  "Run {n}": "Corrida {n}",
  "Catalyst added": "Catalizador agregado",
  "Catalyst removed": "Catalizador retirado",
  "Run {n}: {run}. Half of A used up at {half} s.": "Corrida {n}: {run}. La mitad de A se consumió a los {half} s.",
  "Run {n}: {run}. Less than half of A used up in {t} s.": "Corrida {n}: {run}. Se consumió menos de la mitad de A en {t} s.",
  "Earlier runs cleared from the graph.": "Se borraron de la gráfica las corridas anteriores.",
  "{conc} M, {T} K, Ea {ea} kJ/mol": "{conc} M, {T} K, Ea {ea} kJ/mol",
  "{conc} M, {T} K, Ea {ea} kJ/mol with a catalyst (Ea {cat})": "{conc} M, {T} K, Ea {ea} kJ/mol con un catalizador (Ea {cat})",
  "{settings}, then changed": "{settings}, con cambios después",
  "Earlier runs ([B] only)": "Corridas anteriores (solo [B])",
  "{settings}, solid A in one large piece": "{settings}, A sólido en un pedazo grande",
  "{settings}, solid A in medium pieces": "{settings}, A sólido en pedazos medianos",
  "{settings}, solid A in small pieces": "{settings}, A sólido en pedazos pequeños",
  "{settings}, squeezed to {volume} L": "{settings}, comprimida a {volume} L",
  "[B] falls from {a0} to {a} M and [C] rises from 0.00 to {c} M over {t} s.": "[B] baja de {a0} a {a} M y [C] sube de 0.00 a {c} M en {t} s.",
  "Earlier run {n} ({run}): [B] {a} M after {t} s.": "Corrida anterior {n} ({run}): [B] {a} M después de {t} s.",
  "Concentration versus time graph, 0 to {x} s, 0 to {y} M.": "Gráfica de concentración contra tiempo, de 0 a {x} s y de 0 a {y} M.",
  "No data yet.": "Todavía no hay datos.",
  "[A] falls from {a0} to {a} M and [C] rises from 0.00 to {c} M over {t} s.": "[A] baja de {a0} a {a} M y [C] sube de 0.00 a {c} M en {t} s.",
  "Half of A was used up at {t} s.": "La mitad de A se consumió a los {t} s.",
  "Changes: {list}.": "Cambios: {list}.",
  "{change} at {t} s": "{change} a los {t} s",
  "Earlier run {n} ({run}): half of A used up at {half} s.": "Corrida anterior {n} ({run}): la mitad de A se consumió a los {half} s.",
  "Earlier run {n} ({run}): [A] {a} M after {t} s.": "Corrida anterior {n} ({run}): [A] {a} M después de {t} s.",
  // Energy
  "4. Look at the energy": "4. Observa la energía",
  "Why most collisions just bounce": "Por qué la mayoría de las colisiones solo rebotan",
  "Energy profile: A and B must climb the barrier to become C and D.": "Perfil de energía: A y B deben subir la barrera para convertirse en C y D.",
  "Collision energies: the curve is collision theory, the bars are this run. Only the shaded part reacts.": "Energías de colisión: la curva es la teoría de colisiones y las barras son esta corrida. Solo la parte sombreada reacciona.",
  "Energy": "Energía",
  "Reaction progress": "Avance de la reacción",
  "Ea = {ea} kJ/mol with the catalyst": "Ea = {ea} kJ/mol con el catalizador",
  "Without it: {ea} kJ/mol": "Sin él: {ea} kJ/mol",
  "Energy profile. The reactants A + B climb a barrier of {ea} kJ/mol and end as C + D, {dh} kJ/mol lower.": "Perfil de energía. Los reactivos A + B suben una barrera de {ea} kJ/mol y terminan como C + D, {dh} kJ/mol más abajo.",
  "Energy profile. The reactants A + B climb a barrier of {ea} kJ/mol, or {cat} kJ/mol by the catalyst's pathway, and end as C + D, {dh} kJ/mol lower.": "Perfil de energía. Los reactivos A + B suben una barrera de {ea} kJ/mol, o de {cat} kJ/mol por la ruta del catalizador, y terminan como C + D, {dh} kJ/mol más abajo.",
  "Share of collisions": "Fracción de colisiones",
  "Collision energy (kJ/mol)": "Energía de colisión (kJ/mol)",
  "Ea: {pct} react": "Ea: reacciona el {pct}",
  "Collision energies at {T} K: most collisions are gentle and few are hard, falling off from 0 with an average of {rt} kJ/mol.": "Energías de colisión a {T} K: la mayoría de las colisiones son suaves y pocas son fuertes, y disminuyen desde 0 con un promedio de {rt} kJ/mol.",
  "The share at or above Ea = {ea} kJ/mol is shaded: {pct}.": "La fracción igual o mayor que Ea = {ea} kJ/mol está sombreada: {pct}.",
  "Bars: {total} A-B collisions measured this run.": "Barras: {total} colisiones A-B medidas en esta corrida.",
  "At {T} K, the average collision energy (RT) is {rt} kJ/mol.": "A {T} K, la energía de colisión promedio (RT) es {rt} kJ/mol.",
  "Collision theory predicts that {pct} of A-B collisions have at least Ea = {ea} kJ/mol.": "La teoría de colisiones predice que el {pct} de las colisiones A-B tiene al menos Ea = {ea} kJ/mol.",
  "So far this run, {wins} of {hits} A-B collisions ({pct}) were successful.": "Hasta ahora, en esta corrida fueron exitosas {wins} de {hits} colisiones A-B ({pct}).",
  // Check your thinking
  "5. Check your thinking": "5. Revisa tu razonamiento",
  "Test each idea in the box": "Pon a prueba cada idea en la caja",
  "Check my answers": "Revisar mis respuestas",
  "Your answers": "Tus respuestas",
  "No answer yet.": "Todavía no hay respuesta.",
  "{n}. {question}...": "{n}. {question}...",
  "{right} of {total} correct.": "Correctas: {right} de {total}.",
  "Raising the temperature speeds up the reaction mainly because": "Subir la temperatura acelera la reacción principalmente porque",
  "the particles collide more often.": "las partículas chocan con más frecuencia.",
  "They do collide a little more often, but that is not the main reason. Compare the collisions per second with the successful ones at 300 K and at 500 K.": "Sí chocan un poco más seguido, pero esa no es la razón principal. Compara las colisiones por segundo con las exitosas a 300 K y a 500 K.",
  "a larger fraction of collisions have at least the activation energy.": "una fracción mayor de las colisiones tiene al menos la energía de activación.",
  "Yes. Faster particles hit harder, so many more collisions get over the barrier. The collision energy graph shows the shaded tail growing.": "Sí. Las partículas más rápidas chocan con más fuerza, así que muchas más colisiones superan la barrera. La gráfica de energías de colisión muestra cómo crece la cola sombreada.",
  "the activation energy gets smaller.": "la energía de activación se hace más pequeña.",
  "Not quite. Temperature does not change Ea; watch the Ea line on the energy graphs stay put while you change the temperature.": "Todavía no. La temperatura no cambia la Ea; observa que la línea de Ea en las gráficas de energía no se mueve cuando cambias la temperatura.",
  "the particles get bigger.": "las partículas se hacen más grandes.",
  "Not quite. The particles stay the same size; only their speeds change.": "Todavía no. Las partículas mantienen su tamaño; solo cambia su rapidez.",
  "If you double the concentration of both A and B, the starting rate of successful collisions becomes about": "Si duplicas la concentración de A y de B, la velocidad inicial de las colisiones exitosas se vuelve aproximadamente",
  "the same.": "igual.",
  "Not quite. Run 0.50 M and then 1.00 M and compare the successful collisions per second at the start.": "Todavía no. Haz una corrida con 0.50 M y luego otra con 1.00 M y compara las colisiones exitosas por segundo al inicio.",
  "twice as fast.": "el doble de rápida.",
  "Close, but each A now has twice as many B to hit, and there are twice as many A. Try 0.50 M and 1.00 M.": "Casi, pero ahora cada A tiene el doble de B con cuáles chocar, y hay el doble de A. Prueba con 0.50 M y 1.00 M.",
  "four times as fast.": "cuatro veces más rápida.",
  "Yes. Twice as many A, each meeting twice as many B, gives about four times as many collisions, so rate = k[A][B].": "Sí. El doble de A, cada una con el doble de B a su alrededor, da aproximadamente cuatro veces más colisiones, así que velocidad = k[A][B].",
  "half as fast.": "la mitad de rápida.",
  "Not quite. More particles in the same box collide more often, not less.": "Todavía no. Más partículas en la misma caja chocan con más frecuencia, no con menos.",
  "A catalyst speeds up the reaction because it": "Un catalizador acelera la reacción porque",
  "gives the particles more energy.": "les da más energía a las partículas.",
  "Not quite. The speeds do not change when you add the catalyst; the temperature stays the same.": "Todavía no. La rapidez de las partículas no cambia cuando agregas el catalizador; la temperatura sigue igual.",
  "offers a pathway with a lower activation energy.": "ofrece una ruta con una energía de activación menor.",
  "Yes. With a lower barrier, a larger fraction of the same collisions are successful. The catalyst is not used up.": "Sí. Con una barrera más baja, una fracción mayor de las mismas colisiones es exitosa. El catalizador no se consume.",
  "is used up as it reacts with A.": "se consume al reaccionar con A.",
  "Not quite. A catalyst is not used up; it takes part and is given back.": "Todavía no. Un catalizador no se consume; participa en la reacción y se recupera al final.",
  "makes the particles collide more often.": "hace que las partículas choquen con más frecuencia.",
  "Not quite. Compare the collisions per second with and without the catalyst: about the same.": "Todavía no. Compara las colisiones por segundo con y sin el catalizador: son aproximadamente las mismas.",
  "As the reaction goes on, the [A] curve gets less steep because": "Conforme avanza la reacción, la curva de [A] se vuelve menos inclinada porque",
  "the particles slow down.": "las partículas se mueven más lento.",
  "Not quite. The box is held at its temperature, so the particles keep their speeds.": "Todavía no. La caja se mantiene a su temperatura, así que las partículas conservan su rapidez.",
  "fewer A and B particles are left to collide.": "quedan menos partículas de A y B para chocar.",
  "Yes. Fewer reactants means fewer A-B collisions each second, so fewer successful ones.": "Sí. Menos reactivos significa menos colisiones A-B cada segundo, así que hay menos colisiones exitosas.",
  "the activation energy rises.": "la energía de activación aumenta.",
  "Not quite. Ea stays the same during the run unless you change it.": "Todavía no. La Ea no cambia durante la corrida a menos que tú la cambies.",
  "the products block A from reaching B.": "los productos impiden que A llegue a B.",
  "Not quite. Products bounce around too, but the main change is that there are fewer A and B to meet.": "Todavía no. Los productos también rebotan por la caja, pero el cambio principal es que hay menos A y B que se encuentren.",
  "Crushing a solid reactant into small pieces speeds up the reaction because": "Triturar un reactivo sólido en pedazos pequeños acelera la reacción porque",
  "there are more particles of the solid.": "hay más partículas del sólido.",
  "Not quite. Cutting the solid up does not add any A. Run one large piece and then small pieces, and compare how many A they start with.": "Todavía no. Cortar el sólido no agrega partículas de A. Haz una corrida con un pedazo grande y otra con pedazos pequeños, y compara con cuántas partículas de A empiezan.",
  "more of its particles are at the surface, where they can be hit.": "más de sus partículas quedan en la superficie, donde pueden recibir choques.",
  "Yes. Only particles at the surface can be hit, so more surface area gives more collisions each second. The success rate stays about the same.": "Sí. Solo las partículas de la superficie pueden recibir choques, así que más área superficial da más colisiones cada segundo. El porcentaje de éxito casi no cambia.",
  "the particles hit the solid harder.": "las partículas chocan con más fuerza contra el sólido.",
  "Not quite. The temperature is the same, so the collisions are no harder. Compare the success rate with one large piece and with small pieces.": "Todavía no. La temperatura es la misma, así que las colisiones no son más fuertes. Compara el porcentaje de éxito con un pedazo grande y con pedazos pequeños.",
  "the solid needs less energy to react.": "el sólido necesita menos energía para reaccionar.",
  "Not quite. Cutting up the solid does not change Ea. Watch the Ea line stay put.": "Todavía no. Cortar el sólido no cambia la Ea. Observa que la línea de Ea no se mueve.",
  "Squeezing two gases into half the volume speeds up the reaction because": "Comprimir dos gases a la mitad del volumen acelera la reacción porque",
  "the box holds more particles.": "la caja tiene más partículas.",
  "Not quite. No particles were added. The same A and B have less space, so their concentrations go up.": "Todavía no. No se agregaron partículas. Las mismas partículas de A y B tienen menos espacio, así que sus concentraciones suben.",
  "the higher pressure makes the particles move faster.": "la mayor presión hace que las partículas se muevan más rápido.",
  "Not quite. Speed depends on the temperature, which has not changed. Compare the success rate at 1.00 L and at 0.50 L.": "Todavía no. La rapidez depende de la temperatura, que no ha cambiado. Compara el porcentaje de éxito con 1.00 L y con 0.50 L.",
  "the same particles are closer together, so they collide more often.": "las mismas partículas están más juntas, así que chocan con más frecuencia.",
  "Yes. Half the volume means twice the pressure and twice the concentration of each gas. Collisions come more often, and the success rate stays about the same.": "Sí. La mitad del volumen significa el doble de presión y el doble de concentración de cada gas. Las colisiones son más frecuentes y el porcentaje de éxito casi no cambia.",
  "a higher pressure lowers the activation energy.": "una presión mayor baja la energía de activación.",
  "Not quite. Ea does not depend on the pressure. Watch the Ea line stay put.": "Todavía no. La Ea no depende de la presión. Observa que la línea de Ea no se mueve.",
  // Reflection, printing, data and footer
  "6. Make sense of it": "6. Dale sentido",
  "What changes the rate?": "¿Qué cambia la velocidad?",
  "Run the default, then change one condition at a time and start a new run, so the earlier runs stay on the graph to compare.": "Haz la corrida predeterminada, luego cambia una condición a la vez e inicia una corrida nueva, para que las corridas anteriores se queden en la gráfica y puedas comparar.",
  "Explain using evidence from your runs.": "Explica con evidencia de tus corridas.",
  "Which change sped up the reaction the most? How did it change the number of collisions, and the fraction that were successful? Why does the graph level off?": "¿Qué cambio aceleró más la reacción? ¿Cómo cambió el número de colisiones y la fracción que fue exitosa? ¿Por qué la gráfica se aplana?",
  "I notice... The graph shows... This means...": "Noto que... La gráfica muestra... Esto significa que...",
  "Your response stays in this tab. Print to keep a copy.": "Tu respuesta se queda en esta pestaña. Imprímela para guardar una copia.",
  "Run {n}: {run}. After {t} s, [A] = {a} M; {wins} of {hits} A-B collisions were successful.": "Corrida {n}: {run}. Después de {t} s, [A] = {a} M; fueron exitosas {wins} de {hits} colisiones A-B.",
  "Half of A had reacted at {t} s.": "La mitad de A había reaccionado a los {t} s.",
  "Time (s),[A] (M),[B] (M),[C] (M),[D] (M),A-B collisions,Successful collisions": "Tiempo (s),[A] (M),[B] (M),[C] (M),[D] (M),Colisiones A-B,Colisiones exitosas",
  "Run {n}: {run}. After {t} s, [B] = {a} M; {wins} of {hits} A-B collisions were successful.": "Corrida {n}: {run}. Después de {t} s, [B] = {a} M; fueron exitosas {wins} de {hits} colisiones A-B.",
  "Time (s),A in the solid (particles),[B] (M),[C] (M),[D] (M),A-B collisions,Successful collisions": "Tiempo (s),A en el sólido (partículas),[B] (M),[C] (M),[D] (M),Colisiones A-B,Colisiones exitosas",
  "Run data downloaded as zornscience-kinetics-data.csv: {rows} rows of time, concentrations and collisions.": "Datos de la corrida descargados como zornscience-kinetics-data.csv: {rows} filas de tiempo, concentraciones y colisiones.",
  "Collide. Graph. Explain. Nothing you enter leaves this tab.": "Choca. Grafica. Explica. Nada de lo que escribes sale de esta pestaña.",
  "← Back to the lesson": "← Volver a la lección",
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
  "Temperature and the share that react": "La temperatura y la fracción que reacciona",
  "Click the Temperature label, then press the End key (600 K). Do not press Play. What share of A-B collisions does the energy text under the charts say have at least Ea?":
    "Haz clic en la etiqueta Temperatura y luego presiona la tecla Fin (End) para llegar a 600 K. No presiones Reproducir. Según el texto de energía bajo las gráficas, ¿qué fracción de las colisiones A-B tiene al menos Ea?",
  "That is the share at 300 K. Click the Temperature label, press End so the slider reads 600 K, then read the energy text again.":
    "Esa es la fracción a 300 K. Haz clic en la etiqueta Temperatura, presiona Fin para que el control deslizante marque 600 K y vuelve a leer el texto de energía.",
  "That only doubles the starting share because 600 K is twice 300 K. The share does not grow in proportion to T. It grows much faster. Read the energy text at 600 K.":
    "Eso solo duplica la fracción inicial porque 600 K es el doble de 300 K. La fracción no crece en proporción a T. Crece mucho más rápido. Lee el texto de energía a 600 K.",
  "That is the share at a lower temperature. Check that the slider reads 600 K, then read the energy text again.":
    "Esa es la fracción a una temperatura más baja. Revisa que el control deslizante marque 600 K y vuelve a leer el texto de energía.",
  "The share is e^(-Ea/RT) with Ea = {ea} kJ/mol. From {t1} K to {t2} K the average collision energy RT rises from {rt1} to {rt2} kJ/mol, so the share goes from {same} to {right}, much more than double.":
    "La fracción es e^(-Ea/RT) con Ea = {ea} kJ/mol. De {t1} K a {t2} K, la energía de colisión promedio RT sube de {rt1} a {rt2} kJ/mol, así que la fracción pasa de {same} a {right}, mucho más del doble.",
  // Lab check, question 2
  "Lowering the activation energy": "Bajar la energía de activación",
  "Click the Activation energy label, then press the Home key (Ea 2.0 kJ/mol). Do not press Play. What share of A-B collisions does the energy text under the charts say have at least Ea?":
    "Haz clic en la etiqueta Energía de activación y luego presiona la tecla Inicio (Home) para llegar a Ea = 2.0 kJ/mol. No presiones Reproducir. Según el texto de energía bajo las gráficas, ¿qué fracción de las colisiones A-B tiene al menos Ea?",
  "That is the share with Ea = 8.0. Click the Activation energy label, press Home so the slider reads 2.0 kJ/mol, then read the energy text.":
    "Esa es la fracción con Ea = 8.0. Haz clic en la etiqueta Energía de activación, presiona Inicio para que el control deslizante marque 2.0 kJ/mol y lee el texto de energía.",
  "That treats the share as proportional to Ea: a quarter of the barrier, four times the share. It is not that simple. The share is e^(-Ea/RT). Read the energy text.":
    "Eso trata la fracción como si fuera proporcional a Ea: una cuarta parte de la barrera, cuatro veces la fracción. No es tan simple. La fracción es e^(-Ea/RT). Lee el texto de energía.",
  "That is the share with a very high barrier. A lower Ea lets more collisions react, not fewer. Check that the slider reads 2.0 kJ/mol.":
    "Esa es la fracción con una barrera muy alta. Una Ea más baja deja que reaccionen más colisiones, no menos. Revisa que el control deslizante marque 2.0 kJ/mol.",
  "The share is e^(-Ea/RT). At {T} K, RT = {rt} kJ/mol, so with Ea = {low} kJ/mol the share is e^(-{low}/{rt}) = {right}, up from {same} with Ea = {ea} kJ/mol.":
    "La fracción es e^(-Ea/RT). A {T} K, RT = {rt} kJ/mol, así que con Ea = {low} kJ/mol la fracción es e^(-{low}/{rt}) = {right}, frente al {same} con Ea = {ea} kJ/mol.",
  // Lab check, question 3
  "Adding a catalyst": "Agregar un catalizador",
  "Press Add a catalyst. Do not press Play. What share of A-B collisions does the energy text under the charts say have at least Ea now?":
    "Presiona Agregar un catalizador. No presiones Reproducir. Según el texto de energía bajo las gráficas, ¿qué fracción de las colisiones A-B tiene ahora al menos Ea?",
  "That is the share before the catalyst. Press Add a catalyst and check that the catalyst text says Ea is lowered. Then read the energy text.":
    "Esa es la fracción antes del catalizador. Presiona Agregar un catalizador y revisa que el texto del catalizador diga que la Ea baja. Luego lee el texto de energía.",
  "That only doubles the old share because Ea is halved. The share is e^(-Ea/RT), so halving Ea does much more than double it. Read the energy text.":
    "Eso solo duplica la fracción anterior porque la Ea se reduce a la mitad. La fracción es e^(-Ea/RT), así que reducir la Ea a la mitad hace mucho más que duplicarla. Lee el texto de energía.",
  "A catalyst lowers the barrier. It does not remove it, so most collisions still bounce. Read the share in the energy text.":
    "Un catalizador baja la barrera. No la elimina, así que la mayoría de las colisiones todavía rebotan. Lee la fracción en el texto de energía.",
  "The catalyst text shows Ea lowered from {ea} to {cat} kJ/mol. At the same {T} K, the share with at least Ea rises from {same} to {right}.":
    "El texto del catalizador muestra que la Ea baja de {ea} a {cat} kJ/mol. A los mismos {T} K, la fracción con al menos Ea sube de {same} a {right}.",
  // Lab check, question 4
  "Average collision energy": "Energía de colisión promedio",
  "Click the Temperature label, then press the Right arrow key 10 times (400 K). Do not press Play. What average collision energy (RT) does the energy text under the charts show, in kJ/mol?":
    "Haz clic en la etiqueta Temperatura y luego presiona 10 veces la tecla de flecha hacia la derecha para llegar a 400 K. No presiones Reproducir. ¿Qué energía de colisión promedio (RT) muestra el texto de energía bajo las gráficas, en kJ/mol?",
  "That is RT at 300 K. Press the Right arrow 10 times so the slider reads 400 K, then read the energy text again.":
    "Ese es el RT a 300 K. Presiona 10 veces la flecha hacia la derecha para que el control deslizante marque 400 K y vuelve a leer el texto de energía.",
  "That is R times T in joules per mole. The lab gives kJ/mol, so divide by 1000. Read the RT value in the energy text.":
    "Ese es R por T en joules por mol. El laboratorio da kJ/mol, así que divide entre 1000. Lee el valor de RT en el texto de energía.",
  "That is the activation energy, not the average collision energy. Read the value given for RT in the energy text.":
    "Esa es la energía de activación, no la energía de colisión promedio. Lee el valor que da el texto de energía para RT.",
  "RT = {R} J/(mol·K) × {T} K = {joules} J/mol = {right} kJ/mol. That is well below Ea = {ea} kJ/mol, so most collisions bounce. Only the {pct} in the high-energy tail react.":
    "RT = {R} J/(mol·K) × {T} K = {joules} J/mol = {right} kJ/mol. Eso está muy por debajo de Ea = {ea} kJ/mol, así que la mayoría de las colisiones rebotan. Solo reacciona el {pct} que está en la cola de alta energía.",
  // Lab check, question 5
  "A catalyst and a higher temperature": "Un catalizador y una temperatura más alta",
  "Press Add a catalyst. Then click the Temperature label and press the Right arrow key 10 times (400 K). Do not press Play. What share of A-B collisions does the energy text under the charts say have at least Ea?":
    "Presiona Agregar un catalizador. Luego haz clic en la etiqueta Temperatura y presiona 10 veces la tecla de flecha hacia la derecha para llegar a 400 K. No presiones Reproducir. Según el texto de energía bajo las gráficas, ¿qué fracción de las colisiones A-B tiene al menos Ea?",
  "That is the share with the higher temperature only. Press Add a catalyst too, so the catalyst text says Ea is lowered to {catEa}, then read the energy text.":
    "Esa es la fracción solo con la temperatura más alta. Presiona también Agregar un catalizador, para que el texto del catalizador diga que la Ea baja a {catEa}, y luego lee el texto de energía.",
  "That is the share with the catalyst only. Raise the temperature to 400 K as well (Right arrow 10 times), then read the energy text.":
    "Esa es la fracción solo con el catalizador. Sube también la temperatura a 400 K (10 veces la flecha hacia la derecha) y luego lee el texto de energía.",
  "That is the starting share. Both changes make more collisions reach Ea. Check that the catalyst is on and the slider reads 400 K.":
    "Esa es la fracción inicial. Los dos cambios hacen que más colisiones alcancen la Ea. Revisa que el catalizador esté en la caja y que el control deslizante marque 400 K.",
  "With the catalyst Ea = {catEa} kJ/mol, and at {T} K RT = {rt} kJ/mol, so the share is e^(-{catEa}/{rt}) = {right}. The catalyst alone gives {cat} and the temperature alone gives {temp}. Together they give far more than either one.":
    "Con el catalizador, Ea = {catEa} kJ/mol, y a {T} K, RT = {rt} kJ/mol, así que la fracción es e^(-{catEa}/{rt}) = {right}. Solo el catalizador da {cat} y solo la temperatura da {temp}. Juntos dan mucho más que cada uno por separado."
}};
  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own collision theory (sim.js
  // fractionAbove, effectiveEa and RT) printed with the lab's own number formats, so no answer is written here. The
  // questions read only those closed-form values, never the random box. setup is what Set up the lab puts in the lab
  // (the zsa-kt:request-lab event in lab.js): T in K, conc in M, ea in kJ/mol and the catalyst, paused at time 0.
  // The question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, KLC).
  var ea8 = {T: 300, conc: 0.5, ea: 8, catalyst: false}, ea12 = {T: 300, conc: 0.5, ea: 12, catalyst: false};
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
      {id: "temp", title: "Temperature and the share that react", setup: ea8,
        question: "Click the Temperature label, then press the End key (600 K). Do not press Play. What share of A-B collisions does the energy text under the charts say have at least Ea?",
        choices: [["right", "{right}", null], ["same", "{same}", "same"], ["double", "{double}", "double"], ["falls", "{falls}", "falls"]],
        feedback: {
          same: "That is the share at 300 K. Click the Temperature label, press End so the slider reads 600 K, then read the energy text again.",
          double: "That only doubles the starting share because 600 K is twice 300 K. The share does not grow in proportion to T. It grows much faster. Read the energy text at 600 K.",
          falls: "That is the share at a lower temperature. Check that the slider reads 600 K, then read the energy text again."
        },
        explanation: "The share is e^(-Ea/RT) with Ea = {ea} kJ/mol. From {t1} K to {t2} K the average collision energy RT rises from {rt1} to {rt2} kJ/mol, so the share goes from {same} to {right}, much more than double."},
      {id: "ea", title: "Lowering the activation energy", setup: ea8,
        question: "Click the Activation energy label, then press the Home key (Ea 2.0 kJ/mol). Do not press Play. What share of A-B collisions does the energy text under the charts say have at least Ea?",
        choices: [["right", "{right}", null], ["same", "{same}", "same"], ["quarter", "{quarter}", "quarter"], ["high", "{high}", "high"]],
        feedback: {
          same: "That is the share with Ea = 8.0. Click the Activation energy label, press Home so the slider reads 2.0 kJ/mol, then read the energy text.",
          quarter: "That treats the share as proportional to Ea: a quarter of the barrier, four times the share. It is not that simple. The share is e^(-Ea/RT). Read the energy text.",
          high: "That is the share with a very high barrier. A lower Ea lets more collisions react, not fewer. Check that the slider reads 2.0 kJ/mol."
        },
        explanation: "The share is e^(-Ea/RT). At {T} K, RT = {rt} kJ/mol, so with Ea = {low} kJ/mol the share is e^(-{low}/{rt}) = {right}, up from {same} with Ea = {ea} kJ/mol."},
      {id: "catalyst", title: "Adding a catalyst", setup: ea12,
        question: "Press Add a catalyst. Do not press Play. What share of A-B collisions does the energy text under the charts say have at least Ea now?",
        choices: [["right", "{right}", null], ["same", "{same}", "same"], ["twice", "{twice}", "twice"], ["all", "{all}", "all"]],
        feedback: {
          same: "That is the share before the catalyst. Press Add a catalyst and check that the catalyst text says Ea is lowered. Then read the energy text.",
          twice: "That only doubles the old share because Ea is halved. The share is e^(-Ea/RT), so halving Ea does much more than double it. Read the energy text.",
          all: "A catalyst lowers the barrier. It does not remove it, so most collisions still bounce. Read the share in the energy text."
        },
        explanation: "The catalyst text shows Ea lowered from {ea} to {cat} kJ/mol. At the same {T} K, the share with at least Ea rises from {same} to {right}."},
      {id: "rt", title: "Average collision energy", setup: ea8,
        question: "Click the Temperature label, then press the Right arrow key 10 times (400 K). Do not press Play. What average collision energy (RT) does the energy text under the charts show, in kJ/mol?",
        choices: [["right", "{right} kJ/mol", null], ["same", "{same} kJ/mol", "same"], ["joules", "{joules} kJ/mol", "joules"], ["ea", "{ea} kJ/mol", "ea"]],
        feedback: {
          same: "That is RT at 300 K. Press the Right arrow 10 times so the slider reads 400 K, then read the energy text again.",
          joules: "That is R times T in joules per mole. The lab gives kJ/mol, so divide by 1000. Read the RT value in the energy text.",
          ea: "That is the activation energy, not the average collision energy. Read the value given for RT in the energy text."
        },
        explanation: "RT = {R} J/(mol·K) × {T} K = {joules} J/mol = {right} kJ/mol. That is well below Ea = {ea} kJ/mol, so most collisions bounce. Only the {pct} in the high-energy tail react."},
      {id: "both", title: "A catalyst and a higher temperature", setup: ea12,
        question: "Press Add a catalyst. Then click the Temperature label and press the Right arrow key 10 times (400 K). Do not press Play. What share of A-B collisions does the energy text under the charts say have at least Ea?",
        choices: [["right", "{right}", null], ["temp", "{temp}", "temp"], ["cat", "{cat}", "cat"], ["start", "{start}", "start"]],
        feedback: {
          temp: "That is the share with the higher temperature only. Press Add a catalyst too, so the catalyst text says Ea is lowered to {catEa}, then read the energy text.",
          cat: "That is the share with the catalyst only. Raise the temperature to 400 K as well (Right arrow 10 times), then read the energy text.",
          start: "That is the starting share. Both changes make more collisions reach Ea. Check that the catalyst is on and the slider reads 400 K."
        },
        explanation: "With the catalyst Ea = {catEa} kJ/mol, and at {T} K RT = {rt} kJ/mol, so the share is e^(-{catEa}/{rt}) = {right}. The catalyst alone gives {cat} and the temperature alone gives {temp}. Together they give far more than either one."}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="kinetics-lab"]');
  if (!root) return;
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  i18n.configure(copy);
}());
