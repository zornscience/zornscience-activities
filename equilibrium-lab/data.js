// Equilibrium Sandbox: every English string with its Mexican Spanish translation, for ../shared/zsa-i18n.js.
// English is the default and the fallback. Sentences with numbers, formulas or units are full templates with
// {placeholders}, so each language keeps its own word order. Formulas, units, numbers and decimal points stay unchanged.
(function () {
  "use strict";
  var copy = {title:"Equilibrium Sandbox", es:{
  // Header, share panel and footer
  "Equilibrium Sandbox": "Explorador del equilibrio",
  "ZornScience home": "Inicio de ZornScience",
  "Activity links": "Enlaces de la actividad",
  "Instructions": "Instrucciones",
  "Share activity": "Compartir actividad",
  "Share": "Compartir",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Share a fresh lab. Your experiment settings and data are not included.": "Comparte el laboratorio desde cero. No se incluyen los ajustes ni los datos de tu experimento.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "More share options": "Más opciones para compartir",
  "Link copied.": "Enlace copiado.",
  "Link selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Enlace seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo.",
  "Share options opened.": "Se abrieron las opciones para compartir.",
  "Use Copy link or email instead.": "Usa Copiar enlace o el correo electrónico.",
  "Explore Le Chatelier’s principle with concentration, volume and temperature changes, live concentration graphs, and Kc and Qc.": "Explora el principio de Le Châtelier con cambios de concentración, volumen y temperatura, gráficas de concentración en tiempo real, y Kc y Qc.",
  "← All activities": "← Todas las actividades",
  "This lab requires JavaScript to run the simulation.": "Este laboratorio necesita JavaScript para ejecutar la simulación.",
  "ZornScience · Idealized models for learning": "ZornScience · Modelos idealizados para aprender",
  "Download lab data (CSV)": "Descargar datos del laboratorio (CSV)",
  "Print lab": "Imprimir laboratorio",
  // Instructions dialog
  "How to use this lab": "Guía para usar este laboratorio",
  "Close instructions": "Cerrar instrucciones",
  "Start at equilibrium, predict a shift, then change one condition and watch the system respond.": "Empieza en equilibrio, predice un desplazamiento y luego cambia una condición y observa cómo responde el sistema.",
  "Disturb the equilibrium and use the live concentrations to explain the shift.": "Perturba el equilibrio y usa las concentraciones en tiempo real para explicar el desplazamiento.",
  "Disturb the reaction.": "Perturba la reacción.",
  "Add or remove N₂O₄ or NO₂. Watch the concentrations jump and then settle to a new equilibrium.": "Agrega o quita N₂O₄ o NO₂. Observa cómo las concentraciones cambian de golpe y luego se estabilizan en un nuevo equilibrio.",
  "Change the volume.": "Cambia el volumen.",
  "Compress or expand the vessel. Predict which direction is favored by the number of gas molecules.": "Comprime o expande el recipiente. Predice qué dirección se favorece según el número de moléculas de gas.",
  "Change the temperature.": "Cambia la temperatura.",
  "The forward reaction is endothermic. Compare the new Kc with the value at 298 K.": "La reacción directa es endotérmica. Compara la nueva Kc con el valor a 298 K.",
  "Explain the evidence.": "Explica la evidencia.",
  "Compare Qc with Kc and use the live graph. Pause to inspect a change; Reset experiment starts fresh.": "Compara Qc con Kc y usa la gráfica en tiempo real. Pausa para examinar un cambio. Reiniciar experimento empieza desde cero.",
  "Try a compression": "Prueba una compresión",
  "Reduce the volume from 5 L to 2 L. Both concentrations rise immediately, then the reaction shifts toward N₂O₄, the side with fewer gas molecules.": "Reduce el volumen de 5 L a 2 L. Ambas concentraciones aumentan de inmediato y luego la reacción se desplaza hacia el N₂O₄, el lado con menos moléculas de gas.",
  "Download your data as CSV or print the lab. This idealized model uses accelerated time for learning.": "Descarga tus datos en CSV o imprime el laboratorio. Este modelo idealizado usa tiempo acelerado para aprender.",
  // Controls
  "Reset experiment": "Reiniciar experimento",
  "Change the conditions": "Cambia las condiciones",
  "Temperature": "Temperatura",
  "Volume": "Volumen",
  "Volume changes pressure; temperature changes Kc.": "El volumen cambia la presión. La temperatura cambia Kc.",
  "Add or remove substance": "Agregar o quitar sustancia",
  "N₂O₄ · reactant": "N₂O₄ · reactivo",
  "NO₂ · product": "NO₂ · producto",
  "Closed between disturbances. Substance buttons briefly open the system.": "Cerrado entre perturbaciones. Los botones de sustancia abren el sistema por un momento.",
  "Pause": "Pausar",
  "Resume": "Reanudar",
  "Play": "Reproducir",
  "Paused because your device asks for less motion. Press Play to run, or Advance 1 s to step.": "En pausa porque tu dispositivo pide menos movimiento. Presiona Reproducir para iniciar o Avanzar 1 s para ir paso a paso.",
  "Advance 1 s": "Avanzar 1 s",
  "Time is accelerated. Advance pauses the run for inspection.": "El tiempo está acelerado. Avanzar pausa la simulación para que la examines.",
  // Reaction vessel and rates
  "02 / OBSERVE THE SYSTEM": "02 / OBSERVA EL SISTEMA",
  "The reaction vessel": "El recipiente de reacción",
  "VARIABLE-VOLUME REACTOR": "REACTOR DE VOLUMEN VARIABLE",
  "IDEAL GAS MODEL": "MODELO DE GAS IDEAL",
  "Molecular illustration of reactant and product in a variable-volume vessel": "Ilustración molecular del reactivo y el producto en un recipiente de volumen variable",
  "Blue atoms: N · amber atoms: O   /   Schematic molecule counts": "Átomos azules: N · átomos ámbar: O   /   Número esquemático de moléculas",
  "Empty vessel": "Recipiente vacío",
  "At equilibrium": "En equilibrio",
  "Shifting right →": "Desplazamiento a la derecha →",
  "← Shifting left": "← Desplazamiento a la izquierda",
  "Kc · Qc = {q}": "Kc · Qc = {q}",
  "undefined": "indefinido",
  "Pressure": "Presión",
  "Dynamic equilibrium": "Equilibrio dinámico",
  "Equal rates do not require equal concentrations. Bars compare the two directions at this instant and are scaled to the faster rate. Use the numbers to compare across times.": "Velocidades iguales no requieren concentraciones iguales. Las barras comparan las dos direcciones en este instante y se escalan a la velocidad mayor. Usa los números para comparar entre distintos momentos.",
  "Forward →": "Directa →",
  "← Reverse": "← Inversa",
  "Relative forward reaction rate": "Velocidad relativa de la reacción directa",
  "Relative reverse reaction rate": "Velocidad relativa de la reacción inversa",
  "Both reactions continue at equilibrium. Rate indicators use an illustrative reversible rate law.": "Ambas reacciones continúan en el equilibrio. Los indicadores de velocidad usan una ley de velocidad reversible ilustrativa.",
  "No molecules: neither reaction can occur. Add substance to begin.": "No hay moléculas: ninguna de las dos reacciones puede ocurrir. Agrega sustancia para empezar.",
  "Nearly equal, nonzero rates: both reactions continue while concentrations are stable. Equilibrium is detected when Qc is within 0.5% of Kc. Values are illustrative mol/(L·simulated s), not experimental kinetics.": "Velocidades casi iguales y distintas de cero: ambas reacciones continúan mientras las concentraciones se mantienen estables. Se detecta el equilibrio cuando Qc está a menos de 0.5% de Kc. Los valores son ilustrativos en mol/(L·s simulado), no cinética experimental.",
  "The faster direction changes the composition. Rate indicators are illustrative mol/(L·simulated s); compare their sizes.": "La dirección más rápida cambia la composición. Los indicadores de velocidad son ilustrativos en mol/(L·s simulado). Compara sus tamaños.",
  // Graph
  "03 / FOLLOW THE RESPONSE": "03 / SIGUE LA RESPUESTA",
  "Concentration vs. time": "Concentración en función del tiempo",
  "Live concentrations of N2O4 and NO2 in mol per liter": "Concentraciones en tiempo real de N2O4 y NO2 en mol por litro",
  "· vertical dotted lines mark disturbances. Concentration (mol/L); time in simulated seconds.": "· las líneas verticales punteadas marcan las perturbaciones. Concentración (mol/L). Tiempo en segundos simulados.",
  "Concentration (mol/L) versus time; blue N2O4, dashed brown NO2.": "Concentración (mol/L) en función del tiempo. N2O4 en azul, NO2 en café discontinuo.",
  "Simulated time (s)": "Tiempo simulado (s)",
  // Explanations
  "Start at equilibrium. Make one change and compare Qc with Kc as the system responds.": "Empieza en equilibrio. Haz un cambio y compara Qc con Kc mientras el sistema responde.",
  "Heating favors the endothermic forward reaction. Kc increases; the system produces more NO₂.": "Calentar favorece la reacción directa endotérmica. Kc aumenta y el sistema produce más NO₂.",
  "Cooling favors the exothermic reverse reaction. Kc decreases; the system produces more N₂O₄.": "Enfriar favorece la reacción inversa exotérmica. Kc disminuye y el sistema produce más N₂O₄.",
  "Compression instantly raises both concentrations. The reaction then shifts left toward fewer gas molecules. Kc stays constant.": "La compresión aumenta al instante ambas concentraciones. Luego la reacción se desplaza a la izquierda, hacia menos moléculas de gas. Kc se mantiene constante.",
  "Expansion instantly lowers both concentrations. The reaction then shifts right toward more gas molecules. Kc stays constant.": "La expansión disminuye al instante ambas concentraciones. Luego la reacción se desplaza a la derecha, hacia más moléculas de gas. Kc se mantiene constante.",
  "Added {amount} mol {species}. The reaction shifts right toward products. Kc stays constant.": "Agregaste {amount} mol de {species}. La reacción se desplaza a la derecha, hacia los productos. Kc se mantiene constante.",
  "Added {amount} mol {species}. The reaction shifts left toward reactants. Kc stays constant.": "Agregaste {amount} mol de {species}. La reacción se desplaza a la izquierda, hacia los reactivos. Kc se mantiene constante.",
  "Removed {amount} mol {species}. The reaction shifts right toward products. Kc stays constant.": "Quitaste {amount} mol de {species}. La reacción se desplaza a la derecha, hacia los productos. Kc se mantiene constante.",
  "Removed {amount} mol {species}. The reaction shifts left toward reactants. Kc stays constant.": "Quitaste {amount} mol de {species}. La reacción se desplaza a la izquierda, hacia los reactivos. Kc se mantiene constante.",
  "This run has reached its recording limit. Reset experiment to start a new graph.": "Esta simulación llegó a su límite de registro. Usa Reiniciar experimento para empezar una gráfica nueva.",
  // About the model
  "About the model": "Acerca del modelo",
  "Kc = [NO₂]²/[N₂O₄]. Qc uses the current concentrations. Qc < Kc favors products; Qc > Kc favors reactants. Equilibrium means equal forward and reverse rates, not equal concentrations.": "Kc = [NO₂]²/[N₂O₄]. Qc usa las concentraciones actuales. Si Qc < Kc, se favorecen los productos. Si Qc > Kc, se favorecen los reactivos. Equilibrio significa velocidades directa e inversa iguales, no concentraciones iguales.",
  "Ideal-gas, reversible mass-action teaching model. Kc = 0.150 at 298 K; van ’t Hoff temperature dependence uses constant ΔH°. The illustrative rates are rforward = 0.25 Kc[N₂O₄] and rreverse = 0.25[NO₂]²; they are not measured kinetics. The rate law models one reversible elementary step, not a rule for all reactions. Simulated seconds are accelerated. Pressure uses P = nRT/V.": "Modelo didáctico de gas ideal basado en la ley de acción de masas para una reacción reversible. Kc = 0.150 a 298 K. La dependencia de la temperatura de van ’t Hoff usa un ΔH° constante. Las velocidades ilustrativas son rdirecta = 0.25 Kc[N₂O₄] y rinversa = 0.25[NO₂]². No son cinética medida. La ley de velocidad modela un solo paso elemental reversible, no una regla para todas las reacciones. Los segundos simulados están acelerados. La presión usa P = nRT/V.",
  // CSV header row (column names students download)
  "time_s,N2O4_M,NO2_M,temperature_K,volume_L,Kc,Qc,forward_rate_M_per_sim_s,reverse_rate_M_per_sim_s": "tiempo_s,N2O4_M,NO2_M,temperatura_K,volumen_L,Kc,Qc,velocidad_directa_M_por_s_sim,velocidad_inversa_M_por_s_sim",
  // The ion system (1.5.0)
  "Reaction system": "Sistema de reacción",
  "Gases in a vessel: N₂O₄ ⇌ 2 NO₂": "Gases en un recipiente: N₂O₄ ⇌ 2 NO₂",
  "Ions in water: Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺": "Iones en agua: Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺",
  "Try the ion system.": "Prueba el sistema de iones.",
  "Under Reaction system, choose Ions in water. Add a salt, predict lighter or darker, and compare the two test tubes.": "En Sistema de reacción, elige Iones en agua. Agrega una sal, predice si el color será más claro o más oscuro y compara los dos tubos de ensayo.",
  "Add a salt": "Agrega una sal",
  "Fe(NO₃)₃ · adds Fe³⁺": "Fe(NO₃)₃ · agrega Fe³⁺",
  "KSCN · adds SCN⁻": "KSCN · agrega SCN⁻",
  "AgNO₃ · adds Ag⁺": "AgNO₃ · agrega Ag⁺",
  "KNO₃ · adds K⁺ and NO₃⁻": "KNO₃ · agrega K⁺ y NO₃⁻",
  "The solution stays at 100 mL. The salts dissolve as soon as you add them.": "La solución se mantiene en 100 mL. Las sales se disuelven en cuanto las agregas.",
  "Only temperature changes Kc.": "Solo la temperatura cambia Kc.",
  "The test tubes": "Los tubos de ensayo",
  "Two test tubes, the start and now, and a particle view of the ions in solution": "Dos tubos de ensayo, el del inicio y el de ahora, y una vista de partículas de los iones en solución",
  "Yellow circle: Fe³⁺ · green bar: SCN⁻ · red pair: FeSCN²⁺ · small gray dot: Ag⁺ · white square: solid AgSCN. One particle stands for 0.0001 mol/L. Water, K⁺ and NO₃⁻ are not drawn.": "Círculo amarillo: Fe³⁺ · barra verde: SCN⁻ · par rojo: FeSCN²⁺ · punto gris pequeño: Ag⁺ · cuadro blanco: AgSCN sólido. Una partícula representa 0.0001 mol/L. El agua, el K⁺ y el NO₃⁻ no se dibujan.",
  "START": "INICIO",
  "NOW": "AHORA",
  "PARTICLE VIEW": "VISTA DE PARTÍCULAS",
  "No SCN⁻ left in solution": "Ya no queda SCN⁻ en la solución",
  "Color now: pale yellow. The red FeSCN²⁺ is gone.": "Color ahora: amarillo pálido. Ya no hay FeSCN²⁺ rojo.",
  "Color now: lighter red than the start.": "Color ahora: rojo más claro que al inicio.",
  "Color now: darker red than the start.": "Color ahora: rojo más oscuro que al inicio.",
  "Color now: the same red as the start.": "Color ahora: el mismo rojo que al inicio.",
  "White solid AgSCN formed: {n} mmol.": "Sólido blanco AgSCN formado: {n} mmol.",
  "Bars compare the two directions at this instant and are scaled to the faster rate. Rates are illustrative, in mol/(L·simulated s).": "Las barras comparan las dos direcciones en este instante y su escala es la de la velocidad mayor. Las velocidades son ilustrativas, en mol/(L·s simulado).",
  "Live concentrations of Fe³⁺, SCN⁻ and FeSCN²⁺": "Concentraciones en tiempo real de Fe³⁺, SCN⁻ y FeSCN²⁺",
  "· vertical dotted lines mark disturbances. Concentration (10⁻³ mol/L); time in simulated seconds.": "· las líneas verticales punteadas marcan las perturbaciones. Concentración (10⁻³ mol/L). Tiempo en segundos simulados.",
  "Concentration (10⁻³ mol/L) versus time; solid blue Fe³⁺, dotted green SCN⁻, dashed red FeSCN²⁺.": "Concentración (10⁻³ mol/L) en función del tiempo. Fe³⁺ en azul continuo, SCN⁻ en verde punteado, FeSCN²⁺ en rojo discontinuo.",
  "Start at equilibrium. Add a salt or change the temperature, and watch the color and Qc.": "Empieza en equilibrio. Agrega una sal o cambia la temperatura y observa el color y Qc.",
  "That is as much of this salt as the model covers. Choose another salt, or press Reset experiment.": "Esa es la cantidad máxima de esta sal en el modelo. Elige otra sal o presiona Reiniciar experimento.",
  "Added KNO₃. K⁺ and NO₃⁻ are not in the equation and do not react with these ions. Qc does not change, so there is no shift.": "Agregaste KNO₃. El K⁺ y el NO₃⁻ no están en la ecuación y no reaccionan con estos iones. Qc no cambia, así que no hay desplazamiento.",
  "Added AgNO₃. Ag⁺ joins SCN⁻ in a white solid, AgSCN. With less SCN⁻ in solution, Qc is greater than Kc. The reaction shifts left and the red fades. Kc stays constant.": "Agregaste AgNO₃. El Ag⁺ se une con el SCN⁻ y forma un sólido blanco, el AgSCN. Con menos SCN⁻ en la solución, Qc es mayor que Kc. La reacción se desplaza a la izquierda y el rojo se desvanece. Kc se mantiene constante.",
  "Added AgNO₃. No SCN⁻ is left in solution, so the extra Ag⁺ has nothing to join.": "Agregaste AgNO₃. Ya no queda SCN⁻ en la solución, así que el Ag⁺ extra no tiene con qué unirse.",
  "Added Fe(NO₃)₃. More Fe³⁺ makes Qc less than Kc. The reaction shifts right and the red gets darker. Kc stays constant.": "Agregaste Fe(NO₃)₃. Con más Fe³⁺, Qc es menor que Kc. La reacción se desplaza a la derecha y el rojo se oscurece. Kc se mantiene constante.",
  "Added Fe(NO₃)₃. No SCN⁻ is left in solution, so no red FeSCN²⁺ can form.": "Agregaste Fe(NO₃)₃. Ya no queda SCN⁻ en la solución, así que no se puede formar FeSCN²⁺ rojo.",
  "Added KSCN. It shares the SCN⁻ ion (a common ion), so Qc is less than Kc. The reaction shifts right and the red gets darker. Kc stays constant.": "Agregaste KSCN. Comparte el ion SCN⁻ (un ion común), así que Qc es menor que Kc. La reacción se desplaza a la derecha y el rojo se oscurece. Kc se mantiene constante.",
  "Added KSCN, but leftover Ag⁺ took the new SCN⁻ into solid AgSCN.": "Agregaste KSCN, pero el Ag⁺ que sobraba se unió con el SCN⁻ nuevo y formó AgSCN sólido.",
  "Heating favors the endothermic reverse reaction. Kc decreases, the reaction shifts left and the red fades a little.": "Calentar favorece la reacción inversa endotérmica. Kc disminuye, la reacción se desplaza a la izquierda y el rojo se desvanece un poco.",
  "Cooling favors the exothermic forward reaction. Kc increases, the reaction shifts right and the red gets a little darker.": "Enfriar favorece la reacción directa exotérmica. Kc aumenta, la reacción se desplaza a la derecha y el rojo se oscurece un poco.",
  "About the ion model": "Acerca del modelo de iones",
  "Kc = [FeSCN²⁺]/([Fe³⁺][SCN⁻]). Kc = 140 at 298 K and ΔH° = −6 kJ/mol, rounded from published measurements. The measured value depends on the other ions in the solution. Because ΔH° is small, temperature changes the color only a little.": "Kc = [FeSCN²⁺]/([Fe³⁺][SCN⁻]). Kc = 140 a 298 K y ΔH° = −6 kJ/mol, redondeados de mediciones publicadas. El valor medido depende de los otros iones de la solución. Como ΔH° es pequeño, la temperatura cambia el color solo un poco.",
  "The start is 100 mL of solution made from 0.20 mmol Fe³⁺ and 0.15 mmol SCN⁻. Ag⁺ and SCN⁻ form solid AgSCN completely (Ksp is about 1 × 10⁻¹²). Only one red complex is included, the tube color is an illustration, and the rates are not measured kinetics.": "Al inicio hay 100 mL de solución preparada con 0.20 mmol de Fe³⁺ y 0.15 mmol de SCN⁻. El Ag⁺ y el SCN⁻ forman AgSCN sólido por completo (la Kps es de alrededor de 1 × 10⁻¹²). Solo se incluye un complejo rojo, el color del tubo es una ilustración y las velocidades no son mediciones cinéticas.",
  "In a real lab, silver nitrate stains skin and clothes, and its waste must be collected. Wear goggles and gloves.": "En un laboratorio real, el nitrato de plata mancha la piel y la ropa, y sus residuos se deben recolectar. Usa lentes de seguridad y guantes.",
  "time_s,Fe3+_M,SCN-_M,FeSCN2+_M,AgSCN_solid_mol,temperature_K,Kc,Qc": "tiempo_s,Fe3+_M,SCN-_M,FeSCN2+_M,AgSCN_solido_mol,temperatura_K,Kc,Qc",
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
  "Add reactant": "Agrega reactivo",
  "In the substance menu, N₂O₄ is chosen. Press + 0.10 mol {presses} times. What does Qc show in the Kc tile?":
    "En el menú Agregar o quitar sustancia está elegido N₂O₄. Presiona + 0.10 mol {presses} veces. ¿Qué valor de Qc muestra el recuadro de Kc?",
  "Qc only equals Kc when the system is at equilibrium. Adding a substance changes the concentrations at once, so read the Qc in the Kc tile after the {presses} presses.":
    "Qc solo es igual a Kc cuando el sistema está en equilibrio. Agregar una sustancia cambia las concentraciones de inmediato, así que lee el Qc del recuadro de Kc después de presionar {presses} veces.",
  "That adds the {n} mol to NO₂. Check the substance menu. The extra N₂O₄ goes in the bottom of Qc, so Qc gets smaller.":
    "Eso agrega los {n} mol al NO₂. Revisa el menú Agregar o quitar sustancia. El N₂O₄ extra va en el denominador de Qc, así que Qc se hace más pequeño.",
  "Qc is products over reactants, [NO₂]² / [N₂O₄]. More reactant makes Qc smaller than Kc, not bigger.":
    "Qc es productos entre reactivos, [NO₂]² / [N₂O₄]. Más reactivo hace que Qc sea menor que Kc, no mayor.",
  "Qc = [NO₂]² / [N₂O₄]. After adding {n} mol, [N₂O₄] = {nA2} M and [NO₂] = {nB} M, so Qc = {right}. That is less than Kc = {same}, so the reaction shifts right, toward NO₂.":
    "Qc = [NO₂]² / [N₂O₄]. Después de agregar {n} mol, [N₂O₄] = {nA2} M y [NO₂] = {nB} M, así que Qc = {right}. Eso es menor que Kc = {same}, así que la reacción se desplaza a la derecha, hacia el NO₂.",
  // Lab check, question 2
  "Squeeze the vessel": "Comprime el recipiente",
  "Click the Volume slider and press Home to set {v1} L. What does the pressure tile show?":
    "Haz clic en el control deslizante Volumen y presiona la tecla Inicio (Home) para fijar {v1} L. ¿Qué muestra el recuadro Presión?",
  "That is the reading at {v} L. Press Home on the Volume slider first, then read the pressure tile again.":
    "Esa es la lectura a {v} L. Primero presiona Inicio (Home) en el control deslizante Volumen y luego vuelve a leer el recuadro Presión.",
  "A smaller volume gives a higher pressure, not a lower one. The same gas is crowded into less space.":
    "Un volumen menor da una presión mayor, no menor. El mismo gas queda apretado en menos espacio.",
  "Pressure goes as 1 / V, not 1 / V². Cutting the volume to one fifth makes the pressure {ratio} times larger.":
    "La presión va como 1 / V, no como 1 / V². Reducir el volumen a una quinta parte hace que la presión sea {ratio} veces mayor.",
  "P = nRT / V with n = {nTotal} mol of gas and T = {t} K. The amounts have not changed yet, so only V changed. At {v} L the pressure is {same} atm, and at {v1} L it is {ratio} times larger, {right} atm.":
    "P = nRT / V con n = {nTotal} mol de gas y T = {t} K. Las cantidades todavía no han cambiado, así que solo cambió V. A {v} L la presión es {same} atm, y a {v1} L es {ratio} veces mayor, {right} atm.",
  // Lab check, question 3
  "Heat the reaction": "Calienta la reacción",
  "Click the Temperature slider and press End to set {t1} K. What does the Kc tile show for Kc?":
    "Haz clic en el control deslizante Temperatura y presiona la tecla Fin (End) para fijar {t1} K. ¿Qué valor de Kc muestra el recuadro de Kc?",
  "That is Kc at {t} K, and it is also the Qc in the tile label. Temperature changes Kc. Read the large number in the tile after you press End.":
    "Esa es la Kc a {t} K, y también es el Qc de la etiqueta del recuadro. La temperatura cambia Kc. Lee el número grande del recuadro después de presionar Fin (End).",
  "That is Kc for a cooler system. The forward reaction absorbs heat, so heating makes Kc larger, not smaller.":
    "Esa es la Kc de un sistema más frío. La reacción directa absorbe calor, así que calentar hace que Kc sea mayor, no menor.",
  "That is Kc for the reverse reaction, 1 / Kc. This tile shows Kc for N₂O₄ ⇌ 2 NO₂ as written.":
    "Esa es la Kc de la reacción inversa, 1 / Kc. Este recuadro muestra Kc para N₂O₄ ⇌ 2 NO₂ tal como está escrita.",
  "The forward reaction is endothermic (ΔH° = +57.2 kJ/mol), so heating favors it and Kc rises from {same} to {right}. The Qc in the tile label is still {qc}, because the amounts have not changed yet. Now Qc < Kc, so the reaction shifts right.":
    "La reacción directa es endotérmica (ΔH° = +57.2 kJ/mol), así que calentar la favorece y Kc sube de {same} a {right}. El Qc de la etiqueta del recuadro sigue siendo {qc}, porque las cantidades todavía no han cambiado. Ahora Qc < Kc, así que la reacción se desplaza a la derecha.",
  // Lab check, question 4 (its title is the rate panel's own heading, Dynamic equilibrium, translated above)
  "The system is at equilibrium. What does the Reverse rate number show? (Read it in the rate panel.)":
    "El sistema está en equilibrio. ¿Qué número muestra la velocidad Inversa? (Léelo en el panel de velocidades.)",
  "At equilibrium the reactions do not stop. The forward and reverse reactions both keep running at the same rate. Read the Reverse number.":
    "En el equilibrio las reacciones no se detienen. La reacción directa y la inversa siguen ocurriendo a la misma velocidad. Lee el número de Inversa.",
  "That is not the Reverse rate. Compare it with the Forward number. At equilibrium the two rates are equal.":
    "Esa no es la velocidad Inversa. Compárala con el número de Directa. En el equilibrio las dos velocidades son iguales.",
  "The reverse reaction depends on [NO₂]², not [NO₂]. At equilibrium its rate equals the Forward rate.":
    "La reacción inversa depende de [NO₂]², no de [NO₂]. En el equilibrio su velocidad es igual a la velocidad Directa.",
  "At equilibrium the forward and reverse rates are equal, here {right} mol/(L·s) each. Both reactions keep going, so [N₂O₄] = {a} M and [NO₂] = {b} M stay steady. Equal rates do not mean equal concentrations.":
    "En el equilibrio las velocidades directa e inversa son iguales, aquí {right} mol/(L·s) cada una. Las dos reacciones siguen ocurriendo, así que [N₂O₄] = {a} M y [NO₂] = {b} M se mantienen estables. Velocidades iguales no significan concentraciones iguales.",
  // Lab check, question 5
  "Constant or quotient": "Constante o cociente",
  "Click the Volume slider and press Home to set {v1} L. What does the Kc tile show for Kc, before the label's Qc?":
    "Haz clic en el control deslizante Volumen y presiona la tecla Inicio (Home) para fijar {v1} L. ¿Qué valor de Kc muestra el recuadro de Kc, antes del Qc de la etiqueta?",
  "That is the Qc in the tile label. The big number is Kc. Volume changes Qc, but only temperature changes Kc.":
    "Ese es el Qc de la etiqueta del recuadro. El número grande es Kc. El volumen cambia Qc, pero solo la temperatura cambia Kc.",
  "Kc does not follow the volume. Only temperature changes Kc, so it stays at its {t} K value.":
    "Kc no sigue al volumen. Solo la temperatura cambia Kc, así que se mantiene en su valor a {t} K.",
  "Kc does not change when you squeeze the gas. Only temperature changes Kc.":
    "Kc no cambia cuando comprimes el gas. Solo la temperatura cambia Kc.",
  "Squeezing the gas makes every concentration {ratio} times larger, so Qc rises to {qc}. Kc stays {right} because the temperature is still {t} K. Now Qc > Kc, so the reaction shifts left, toward fewer gas molecules.":
    "Comprimir el gas hace que cada concentración sea {ratio} veces mayor, así que Qc sube a {qc}. Kc se mantiene en {right} porque la temperatura sigue siendo {t} K. Ahora Qc > Kc, así que la reacción se desplaza a la izquierda, hacia menos moléculas de gas."
  }};

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (model.js), its starting
  // state, the step of the substance buttons, the slider limits and the readout formats (the zsa-eq2:request-lab event
  // in lab.js), so no answer is written here. Every question starts from Set up the lab: the default equilibrium (as
  // Reset experiment makes it), N₂O₄ in the substance menu, paused. presses is how many times question 1 presses
  // + 0.10 mol. The question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js,
  // EQLC).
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
      {id: "reactant", title: "Add reactant", presses: 3,
        question: "In the substance menu, N₂O₄ is chosen. Press + 0.10 mol {presses} times. What does Qc show in the Kc tile?",
        choices: [["right", "{right}", null], ["same", "{same}", "same"], ["wrongSide", "{wrongSide}", "wrongSide"], ["flip", "{flip}", "flip"]],
        feedback: {
          same: "Qc only equals Kc when the system is at equilibrium. Adding a substance changes the concentrations at once, so read the Qc in the Kc tile after the {presses} presses.",
          wrongSide: "That adds the {n} mol to NO₂. Check the substance menu. The extra N₂O₄ goes in the bottom of Qc, so Qc gets smaller.",
          flip: "Qc is products over reactants, [NO₂]² / [N₂O₄]. More reactant makes Qc smaller than Kc, not bigger."
        },
        explanation: "Qc = [NO₂]² / [N₂O₄]. After adding {n} mol, [N₂O₄] = {nA2} M and [NO₂] = {nB} M, so Qc = {right}. That is less than Kc = {same}, so the reaction shifts right, toward NO₂."},
      {id: "squeeze", title: "Squeeze the vessel",
        question: "Click the Volume slider and press Home to set {v1} L. What does the pressure tile show?",
        choices: [["right", "{right} atm", null], ["same", "{same} atm", "same"], ["inverse", "{inverse} atm", "inverse"], ["squared", "{squared} atm", "squared"]],
        feedback: {
          same: "That is the reading at {v} L. Press Home on the Volume slider first, then read the pressure tile again.",
          inverse: "A smaller volume gives a higher pressure, not a lower one. The same gas is crowded into less space.",
          squared: "Pressure goes as 1 / V, not 1 / V². Cutting the volume to one fifth makes the pressure {ratio} times larger."
        },
        explanation: "P = nRT / V with n = {nTotal} mol of gas and T = {t} K. The amounts have not changed yet, so only V changed. At {v} L the pressure is {same} atm, and at {v1} L it is {ratio} times larger, {right} atm."},
      {id: "heat", title: "Heat the reaction",
        question: "Click the Temperature slider and press End to set {t1} K. What does the Kc tile show for Kc?",
        choices: [["right", "{right}", null], ["same", "{same}", "same"], ["cooled", "{cooled}", "cooled"], ["inverse", "{inverse}", "inverse"]],
        feedback: {
          same: "That is Kc at {t} K, and it is also the Qc in the tile label. Temperature changes Kc. Read the large number in the tile after you press End.",
          cooled: "That is Kc for a cooler system. The forward reaction absorbs heat, so heating makes Kc larger, not smaller.",
          inverse: "That is Kc for the reverse reaction, 1 / Kc. This tile shows Kc for N₂O₄ ⇌ 2 NO₂ as written."
        },
        explanation: "The forward reaction is endothermic (ΔH° = +57.2 kJ/mol), so heating favors it and Kc rises from {same} to {right}. The Qc in the tile label is still {qc}, because the amounts have not changed yet. Now Qc < Kc, so the reaction shifts right."},
      {id: "rates", title: "Dynamic equilibrium",
        question: "The system is at equilibrium. What does the Reverse rate number show? (Read it in the rate panel.)",
        choices: [["right", "{right}", null], ["zero", "{zero}", "zero"], ["noKc", "{noKc}", "noKc"], ["first", "{first}", "first"]],
        feedback: {
          zero: "At equilibrium the reactions do not stop. The forward and reverse reactions both keep running at the same rate. Read the Reverse number.",
          noKc: "That is not the Reverse rate. Compare it with the Forward number. At equilibrium the two rates are equal.",
          first: "The reverse reaction depends on [NO₂]², not [NO₂]. At equilibrium its rate equals the Forward rate."
        },
        explanation: "At equilibrium the forward and reverse rates are equal, here {right} mol/(L·s) each. Both reactions keep going, so [N₂O₄] = {a} M and [NO₂] = {b} M stay steady. Equal rates do not mean equal concentrations."},
      {id: "kcvol", title: "Constant or quotient",
        question: "Click the Volume slider and press Home to set {v1} L. What does the Kc tile show for Kc, before the label's Qc?",
        choices: [["right", "{right}", null], ["qc", "{qc}", "qc"], ["fifth", "{fifth}", "fifth"], ["squared", "{squared}", "squared"]],
        feedback: {
          qc: "That is the Qc in the tile label. The big number is Kc. Volume changes Qc, but only temperature changes Kc.",
          fifth: "Kc does not follow the volume. Only temperature changes Kc, so it stays at its {t} K value.",
          squared: "Kc does not change when you squeeze the gas. Only temperature changes Kc."
        },
        explanation: "Squeezing the gas makes every concentration {ratio} times larger, so Qc rises to {qc}. Kc stays {right} because the temperature is still {t} K. Now Qc > Kc, so the reaction shifts left, toward fewer gas molecules."}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="equilibrium-lab"]');
  if (!root) return;
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  // configure() rewrites link hrefs as absolute URLs. Keep the relative "All activities" link as it was, with
  // ?lang=es added in Spanish, so the English page markup stays unchanged.
  var back = root.querySelector(".zsa-back"), backHref = back && back.getAttribute("href");
  i18n.configure(copy);
  if (back && backHref === "../") back.setAttribute("href", i18n.lang === "es" ? "../?lang=es" : "../");
}());
