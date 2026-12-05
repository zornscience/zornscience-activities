(function () {
  "use strict";
  // Electrochemistry Cell Builder: every English string with its Mexican Spanish translation, for ../shared/zsa-i18n.js.
  // English is the default and the fallback. Formulas, symbols, charges, numbers, units and decimal points stay exactly as written.
  var copy = {title:"Electrochemistry Cell Builder", es:{
  // Header, instructions and share
  "Electrochemistry Cell Builder": "Constructor de celdas electroquímicas",
  "ZornScience home": "Inicio de ZornScience",
  "Activity links": "Enlaces de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Close instructions": "Cerrar instrucciones",
  "Share a fresh lab. Your cell setup and answers are not included.": "Comparte el laboratorio desde cero. No se incluyen el montaje de tu celda ni tus respuestas.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "More share options": "Más opciones para compartir",
  "Link copied.": "Enlace copiado.",
  "Link selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Enlace seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo.",
  "Share options opened.": "Se abrieron las opciones para compartir.",
  "Use Copy link, email, or one of the social links instead.": "Usa Copiar enlace, el correo electrónico o una de las redes sociales.",
  "Build galvanic and electrolytic cells and explore electron flow with ZornScience.": "Arma celdas galvánicas y electrolíticas y explora el flujo de electrones con ZornScience.",
  "How to build your cell": "Guía para armar tu celda",
  "Explore how electrode choice controls energy and electron transfer. A zinc/copper cell is ready to run when you open the lab.": "Explora cómo la elección de los electrodos controla la energía y la transferencia de electrones. Al abrir el laboratorio, una celda de zinc/cobre ya está lista para funcionar.",
  "Observe one event.": "Observa un evento.",
  "Press Step once. Notice which electrode loses atoms and which gains them. Oxidation is always at the anode; reduction is always at the cathode.": "Presiona Avanzar un paso. Fíjate qué electrodo pierde átomos y cuál los gana. La oxidación siempre ocurre en el ánodo; la reducción siempre ocurre en el cátodo.",
  "Compare one change at a time.": "Compara un cambio a la vez.",
  "Choose zinc/silver, or swap left and right. Does moving a metal change its role or E°? Use the calculation drawer to connect the voltage to standard reduction potentials.": "Elige zinc/plata, o intercambia izquierda y derecha. ¿Mover un metal cambia su papel o su E°? Usa la sección del cálculo para relacionar el voltaje con los potenciales estándar de reducción.",
  "Reverse the reaction.": "Invierte la reacción.",
  "Choose electrolytic mode. The cell potential becomes negative, and the applied supply must exceed its magnitude. Anode and cathode signs reverse; their oxidation/reduction definitions do not.": "Elige el modo electrolítico. El potencial de celda se vuelve negativo, y el voltaje aplicado por la fuente debe superar su magnitud. Los signos del ánodo y del cátodo se invierten; sus definiciones de oxidación/reducción no cambian.",
  "Test the circuit.": "Pon a prueba el circuito.",
  "Disconnect the salt bridge. Why does sustained electron flow stop? Reconnect it and follow K⁺ toward the cathode and NO₃⁻ toward the anode.": "Desconecta el puente salino. ¿Por qué se detiene el flujo continuo de electrones? Vuelve a conectarlo y sigue al K⁺ hacia el cátodo y al NO₃⁻ hacia el ánodo.",
  "Build your own.": "Arma tu propia celda.",
  "Select a metal and tap its Place button, or drag it to a beaker. Match each electrode to its ionic solution. Clear bench removes the setup; Restart particles keeps it.": "Selecciona un metal y toca su botón Colocar, o arrástralo a un vaso de precipitados. Combina cada electrodo con su solución iónica. Despejar la mesa quita el montaje; Reiniciar partículas lo conserva.",
  "Run plays a short 12-event sample. Pause freezes it; Step once works without motion. Slow speed and the ion/explanation switches help you focus. Your device’s reduced-motion setting stops traveling markers; the event counts and particle changes remain available.": "Iniciar la celda reproduce una muestra corta de 12 eventos. Pausar la congela; Avanzar un paso funciona sin movimiento. La velocidad lenta y los interruptores de iones y explicaciones te ayudan a concentrarte. Si tu dispositivo pide menos movimiento, los marcadores dejan de desplazarse; los conteos de eventos y los cambios de las partículas siguen disponibles.",
  "Particle key": "Simbología de las partículas",
  "Small green circles marked e⁻ are electrons. Charged circles in solution are ions; unlabeled solid beads on the electrode are neutral metal atoms. Yellow circles labeled NO₃⁻ are nitrate ions; green K⁺ circles are potassium ions.": "Los círculos verdes pequeños marcados con e⁻ son electrones. Los círculos con carga en la solución son iones; las esferas sólidas sin etiqueta sobre el electrodo son átomos metálicos neutros. Los círculos amarillos con la etiqueta NO₃⁻ son iones nitrato; los círculos verdes con K⁺ son iones de potasio.",
  "Scope: selected metal/ion couples at 25 °C and unit ion activity (approximately 1 M). The powered mode excludes competing water reactions, resistance and overpotential. The voltmeter reports calculated E° for the selected reaction, not terminal voltage under load. The load and meter branch are schematic.": "Alcance: pares metal/ion seleccionados a 25 °C y actividad iónica unitaria (aproximadamente 1 M). El modo con fuente de poder excluye las reacciones competidoras del agua, la resistencia y el sobrepotencial. El voltímetro muestra el E° calculado para la reacción seleccionada, no el voltaje en las terminales bajo carga. La carga y la rama del medidor son esquemáticas.",
  // Controls
  "01 / Explore": "01 / Explora",
  "Start with an example": "Empieza con un ejemplo",
  "Zinc / copper · 1.10 V": "Zinc / cobre · 1.10 V",
  "Zinc / silver · 1.56 V": "Zinc / plata · 1.56 V",
  "Copper / silver · 0.46 V": "Cobre / plata · 0.46 V",
  "Build your own": "Arma tu propia celda",
  "Swap left and right": "Intercambiar izquierda y derecha",
  "Cell type": "Tipo de celda",
  "Galvanic · spontaneous": "Galvánica · espontánea",
  "Electrolytic · driven by power": "Electrolítica · con fuente",
  "Chemical energy becomes electrical energy.": "La energía química se convierte en energía eléctrica.",
  "Spontaneous: chemical → electrical energy.": "Espontánea: energía química → eléctrica.",
  "Driven in reverse: electrical → chemical energy.": "Impulsada en sentido inverso: energía eléctrica → química.",
  "Build your own cell": "Arma tu propia celda",
  "Drag a metal to a beaker, or select a metal and press a beaker’s “Place” button.": "Arrastra un metal a un vaso de precipitados, o selecciona un metal y presiona el botón “Colocar” de un vaso.",
  "Zinc": "Zinc",
  "Copper": "Cobre",
  "Silver": "Plata",
  "{metal} selected. Use a Place button or drag to a beaker.": "Metal seleccionado: {metalLower}. Usa un botón Colocar o arrástralo a un vaso de precipitados.",
  "Place {metal} left": "Colocar {metal} a la izquierda",
  "Place {metal} right": "Colocar {metal} a la derecha",
  "Add KNO₃ salt bridge": "Agregar puente salino de KNO₃",
  "Connect circuit + voltmeter": "Conectar circuito + voltímetro",
  "Power supply / V": "Fuente de poder / V",
  "Clear bench": "Despejar la mesa",
  // Cell and playback
  "02 / Observe": "02 / Observa",
  "Your electrochemical cell": "Tu celda electroquímica",
  "Animation controls": "Controles de la animación",
  "Run cell": "Iniciar la celda",
  "Pause": "Pausar",
  "Resume": "Reanudar",
  "Sample complete": "Muestra completa",
  "Step once": "Avanzar un paso",
  "Restart particles": "Reiniciar partículas",
  "Show ions": "Mostrar iones",
  "Show explanations": "Mostrar explicaciones",
  "Animation speed": "Velocidad de la animación",
  "Slow": "Lenta",
  "Normal": "Normal",
  "Fast": "Rápida",
  "e⁻ = electron": "e⁻ = electrón",
  "Charged circle = ion": "Círculo con carga = ion",
  "Solid bead = neutral atom": "Esfera sólida = átomo neutro",
  "Use standard *reduction* potentials for both electrodes. Do not multiply potentials when balancing electrons.": "Usa los potenciales estándar de *reducción* de ambos electrodos. No multipliques los potenciales al balancear los electrones.",
  "How is E° calculated?": "Cálculo de E°",
  "Particle sample counts": "Conteos de la muestra de partículas",
  "Each step is one balanced reaction event. These enlarged particles illustrate ratios, not moles, elapsed time, or reaction rate. Only the tracked ions are drawn; the surrounding solution is not shown. The 12-step sample holds the voltage at standard conditions.": "Cada paso es un evento de reacción balanceado. Estas partículas ampliadas ilustran proporciones, no moles, tiempo transcurrido ni velocidad de reacción. Solo se dibujan los iones que se siguen; no se muestra el resto de la solución. La muestra de 12 pasos mantiene el voltaje en condiciones estándar.",
  "Electrons travel through wires; ions move through the salt bridge.": "Los electrones viajan por los cables; los iones se mueven por el puente salino.",
  "Idealized standard-state model. Animation shows direction, not reaction rate.": "Modelo idealizado en estado estándar. La animación muestra la dirección, no la velocidad de reacción.",
  "Electrolytic mode models only the selected metal/ion couples; competing water reactions, resistance and overpotential are excluded.": "El modo electrolítico modela solo los pares metal/ion seleccionados; se excluyen las reacciones competidoras del agua, la resistencia y el sobrepotencial.",
  // Status messages
  "Place two different metals, then choose their matching ionic solutions.": "Coloca dos metales diferentes y luego elige la solución iónica de cada uno.",
  "Identical standard half-cells have E° = 0.00 V. Choose different metals to drive a reaction.": "Dos semiceldas estándar idénticas tienen E° = 0.00 V. Elige metales diferentes para que ocurra una reacción.",
  "Match each electrode with its own metal-ion solution. This model does not simulate mismatched half-cells.": "Combina cada electrodo con la solución de su propio ion metálico. Este modelo no simula semiceldas que no coinciden.",
  "Salt bridge disconnected: charge would build up, stopping sustained electron flow. Add the bridge to continue.": "Puente salino desconectado: se acumularía carga y se detendría el flujo continuo de electrones. Agrega el puente para continuar.",
  "Complete the external circuit to allow electron flow. The voltmeter measures across the two electrodes.": "Completa el circuito externo para permitir el flujo de electrones. El voltímetro mide entre los dos electrodos.",
  "Set the applied voltage above {v} V (up to 10 V) to drive the reverse reaction.": "Ajusta el voltaje aplicado por encima de {v} V (hasta 10 V) para impulsar la reacción inversa.",
  "Sample complete: 12 balanced events. Restart particles to repeat or change the setup.": "Muestra completa: 12 eventos balanceados. Usa Reiniciar partículas para repetirla o cambia el montaje.",
  "Running a short particle sample. Pause to inspect, or use Step once.": "Se está reproduciendo una muestra corta de partículas. Pausa para observarla, o usa Avanzar un paso.",
  "Ready. Step once to observe a balanced reaction event, or run the sample.": "Lista. Avanza un paso para observar un evento de reacción balanceado, o inicia la muestra.",
  "Event {events} of 12: {a} {anode} atom lost, {c} {cathode} atom deposited, {n} electrons transferred. K⁺ and NO₃⁻ maintain charge balance.": "Evento {events} de 12: se perdió {a} átomo de {anode}, se depositó {c} átomo de {cathode} y se transfirieron {n} electrones. K⁺ y NO₃⁻ mantienen el balance de carga.",
  "Event {events} of 12: {a} {anode} atom lost, {c} {cathode} atoms deposited, {n} electrons transferred. K⁺ and NO₃⁻ maintain charge balance.": "Evento {events} de 12: se perdió {a} átomo de {anode}, se depositaron {c} átomos de {cathode} y se transfirieron {n} electrones. K⁺ y NO₃⁻ mantienen el balance de carga.",
  "Event {events} of 12: {a} {anode} atoms lost, {c} {cathode} atom deposited, {n} electrons transferred. K⁺ and NO₃⁻ maintain charge balance.": "Evento {events} de 12: se perdieron {a} átomos de {anode}, se depositó {c} átomo de {cathode} y se transfirieron {n} electrones. K⁺ y NO₃⁻ mantienen el balance de carga.",
  "Event {events} of 12: {a} {anode} atoms lost, {c} {cathode} atoms deposited, {n} electrons transferred. K⁺ and NO₃⁻ maintain charge balance.": "Evento {events} de 12: se perdieron {a} átomos de {anode}, se depositaron {c} átomos de {cathode} y se transfirieron {n} electrones. K⁺ y NO₃⁻ mantienen el balance de carga.",
  // Meter, flow and calculation
  "Calculated E° for this reaction: {e} V. The meter branch carries negligible current; electrons follow the load or power-supply circuit.": "E° calculado para esta reacción: {e} V. Por la rama del medidor pasa una corriente despreciable; los electrones siguen el circuito de la carga o de la fuente de poder.",
  "Calculated E° for this reaction: {e} V. Applied supply: {p} V. The meter branch carries negligible current; electrons follow the load or power-supply circuit.": "E° calculado para esta reacción: {e} V. Voltaje aplicado por la fuente: {p} V. Por la rama del medidor pasa una corriente despreciable; los electrones siguen el circuito de la carga o de la fuente de poder.",
  "Choose matching standard half-cells to calculate E°.": "Elige semiceldas estándar que coincidan para calcular E°.",
  "Electrons: {anode} → load → {cathode}. K⁺ moves toward the cathode; NO₃⁻ toward the anode. Electrons never cross the salt bridge.": "Electrones: {anode} → carga → {cathode}. El K⁺ se mueve hacia el cátodo y el NO₃⁻ hacia el ánodo. Los electrones nunca cruzan el puente salino.",
  "Electrons: {anode} → power supply → {cathode}. K⁺ moves toward the cathode; NO₃⁻ toward the anode. Electrons never cross the salt bridge.": "Electrones: {anode} → fuente de poder → {cathode}. El K⁺ se mueve hacia el cátodo y el NO₃⁻ hacia el ánodo. Los electrones nunca cruzan el puente salino.",
  "Electron flow requires a complete circuit and a salt bridge for charge balance.": "El flujo de electrones requiere un circuito completo y un puente salino para el balance de carga.",
  "E°cell = E°cathode − E°anode": "E°celda = E°cátodo − E°ánodo",
  "Choose two different metals and match their solutions.": "Elige dos metales diferentes y combina cada uno con su solución.",
  // Half-cells
  "Anode · oxidation · {sign}": "Ánodo · oxidación · {sign}",
  "Cathode · reduction · {sign}": "Cátodo · reducción · {sign}",
  "Left half-cell": "Semicelda izquierda",
  "Right half-cell": "Semicelda derecha",
  // A no-break space keeps "(1 M)" together on narrow screens.
  "Left solution (1 M)": "Solución izquierda (1\u00a0M)",
  "Right solution (1 M)": "Solución derecha (1\u00a0M)",
  "Choose ionic solution": "Elige la solución",
  "{metal} loses neutral atoms; ions enter solution.": "El electrodo de {metalLower} pierde átomos neutros; los iones pasan a la solución.",
  "{metal} gains neutral atoms; ions leave solution.": "El electrodo de {metalLower} gana átomos neutros; los iones salen de la solución.",
  "{metal} electrode.": "Electrodo de {metalLower}.",
  "Choose or drop an electrode.": "Elige o suelta un electrodo.",
  // Drawing
  "Electrochemical cell apparatus": "Montaje de la celda electroquímica",
  "Electrons travel from {anode} to {cathode}. Metal ions gain electrons at the cathode and deposit as neutral atoms. Anode metal dissolves into ions.": "Los electrones viajan de {anode} a {cathode}. Los iones metálicos ganan electrones en el cátodo y se depositan como átomos neutros. El metal del ánodo se disuelve en forma de iones.",
  "Two beakers with electrodes connected by a salt bridge and insulated meter leads.": "Dos vasos de precipitados con electrodos, conectados por un puente salino y por los cables aislados del medidor.",
  "LOAD": "CARGA",
  "DC SUPPLY": "FUENTE CD",
  "Choose a solution below": "Elige una solución abajo",
  "KNO₃ · agar gel": "KNO₃ · gel de agar",
  "STANDARD E° / V": "E° ESTÁNDAR / V",
  "OFF": "APAGADO",
  // Sample counts
  "Choose matching half-cells to follow a particle sample.": "Elige semiceldas que coincidan para seguir una muestra de partículas.",
  "<strong>{events} / 12</strong> events": "<strong>{events} / 12</strong> eventos",
  "<strong>{n}</strong> e⁻ transferred": "<strong>{n}</strong> e⁻ transferidos",
  "<strong>{n}</strong> {metal} atoms lost": "<strong>{n}</strong> átomos de {metal} perdidos",
  "<strong>{n}</strong> {metal} atoms deposited": "<strong>{n}</strong> átomos de {metal} depositados",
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
  "Cell voltage": "Voltaje de la celda",
  "What does the voltmeter read for the zinc / silver cell? ({anode}: {eAnode} V, {cathode}: {eCathode} V)":
    "¿Qué marca el voltímetro en la celda de zinc / plata? ({anode}: {eAnode} V, {cathode}: {eCathode} V)",
  "E° is cathode minus anode. In a galvanic cell the result is positive. Check which metal has the higher reduction potential.":
    "E° es el potencial del cátodo menos el del ánodo. En una celda galvánica el resultado es positivo. Revisa qué metal tiene el mayor potencial de reducción.",
  "You added the two potentials. Subtract: E°cell = E°cathode − E°anode.":
    "Sumaste los dos potenciales. Réstalos: E°celda = E°cátodo − E°ánodo.",
  "Potentials are not multiplied by the number of electrons or by coefficients. Use the table values once.":
    "Los potenciales no se multiplican por el número de electrones ni por los coeficientes. Usa una sola vez los valores de la tabla.",
  "E°cell = E°cathode − E°anode = ({eCathode}) − ({eAnode}) = {right} V. {cathode} is the cathode and {anode} is the anode.":
    "E°celda = E°cátodo − E°ánodo = ({eCathode}) − ({eAnode}) = {right} V. {cathode} es el cátodo y {anode} es el ánodo.",
  // Lab check, question 2
  "Anode and cathode": "Ánodo y cátodo",
  "Read the labels on the two beakers. Which metal is the anode, and what sign does the lab show for it?":
    "Lee las etiquetas de los dos vasos de precipitados. ¿Qué metal es el ánodo y qué signo le muestra el laboratorio?",
  "The metal with the lower reduction potential is oxidized, and oxidation happens at the anode. Compare {eAnode} V and {eCathode} V.":
    "El metal con el menor potencial de reducción se oxida, y la oxidación ocurre en el ánodo. Compara {eAnode} V y {eCathode} V.",
  "In a galvanic cell the anode is negative. Read the sign in the beaker label.":
    "En una celda galvánica el ánodo es negativo. Lee el signo en la etiqueta del vaso de precipitados.",
  "Both the metal and the sign are reversed. Read the labels on the two beakers.":
    "Tanto el metal como el signo están invertidos. Lee las etiquetas de los dos vasos de precipitados.",
  "{anode} ({eAnode} V) has a lower reduction potential than {cathode} ({eCathode} V), so {anode} is oxidized: {half}. It is the anode, and in a galvanic cell the anode is negative.":
    "{anode} ({eAnode} V) tiene un potencial de reducción menor que {cathode} ({eCathode} V), así que {anode} se oxida: {half}. Es el ánodo, y en una celda galvánica el ánodo es negativo.",
  // Lab check, question 3
  "Atoms lost and gained": "Átomos perdidos y ganados",
  "Press Step once {steps} times. How many Zn atoms are lost, and how many Ag atoms are deposited?":
    "Presiona Avanzar un paso {steps} veces. ¿Cuántos átomos de Zn se pierden y cuántos átomos de Ag se depositan?",
  "{lost} {anode} lost, {deposited} {cathode} deposited": "{lost} átomos de {anode} perdidos, {deposited} átomos de {cathode} depositados",
  "Each {anode} gives {nAnode} electrons, but each {cathodeIon} takes only {nCathode}. Silver atoms form twice as fast as zinc atoms are lost.":
    "Cada {anode} cede {nAnode} electrones, pero cada {cathodeIon} toma solo {nCathode}. Se depositan el doble de átomos de plata que los átomos de zinc que se pierden.",
  "It is the other way round. {anode} gives up {nAnode} e⁻ per atom, so fewer {anode} atoms are lost than {cathode} atoms deposited.":
    "Es al revés. Cada átomo de {anode} cede {nAnode} e⁻, así que se pierden menos átomos de {anode} que los átomos de {cathode} que se depositan.",
  "That is the number of electrons transferred. Count atoms, not electrons: {a} {anode} atom lost per step.":
    "Ese es el número de electrones transferidos. Cuenta átomos, no electrones: se pierde {a} átomo de {anode} por paso.",
  "Each step is {reaction}: {a} {anode} atom is lost and {c} {cathode} atoms are deposited. So {steps} steps give {lost} {anode} lost, {deposited} {cathode} deposited and {electrons} e⁻ transferred.":
    "Cada paso es {reaction}: se pierde {a} átomo de {anode} y se depositan {c} átomos de {cathode}. Así, {steps} pasos dan {lost} átomos de {anode} perdidos, {deposited} átomos de {cathode} depositados y {electrons} e⁻ transferidos.",
  // Lab check, question 4
  "Running a cell in reverse": "Una celda en sentido inverso",
  "The lab will not run at {power} V. Read the message under the Run cell button. What is the smallest supply voltage it will accept, as a value to go above?":
    "El laboratorio no funciona con {power} V. Lee el mensaje debajo del botón Iniciar la celda. ¿Cuál es el voltaje mínimo de la fuente que acepta, como un valor que hay que superar?",
  "More than {v} V": "Más de {v} V",
  "That is the reduction potential of silver alone. The needed voltage comes from the difference of both metals.":
    "Ese es solo el potencial de reducción de la plata. El voltaje necesario sale de la diferencia entre los dos metales.",
  "You added the potentials. Subtract them and read the size of E° for this cell.":
    "Sumaste los potenciales. Réstalos y lee la magnitud de E° de esta celda.",
  "That is the reduction potential of copper alone. Use the difference between both metals.":
    "Ese es solo el potencial de reducción del cobre. Usa la diferencia entre los dos metales.",
  "E° for {low} and {high} is ({eHigh}) − ({eLow}) = {right} V. Running it in reverse needs a supply above {right} V. The voltmeter shows {meter} V in electrolytic mode.":
    "El E° para {low} y {high} es ({eHigh}) − ({eLow}) = {right} V. Para que funcione en sentido inverso se necesita una fuente de más de {right} V. En el modo electrolítico, el voltímetro marca {meter} V.",
  // Lab check, question 5
  "The salt bridge": "El puente salino",
  "Read the line that starts with Electrons, below the particle counts. Which particle moves through the salt bridge toward the cathode?":
    "Lee la línea que empieza con Electrones, debajo de los conteos de partículas. ¿Qué partícula se mueve por el puente salino hacia el cátodo?",
  "Negative ions move toward the anode. The cathode is where positive charge in the solution is used up.":
    "Los iones negativos se mueven hacia el ánodo. En el cátodo se consume la carga positiva de la solución.",
  "{anodeIon} ions stay in their own beaker. Only the ions of the salt in the bridge move through it.":
    "Los iones {anodeIon} se quedan en su propio vaso de precipitados. Solo los iones de la sal del puente se mueven por él.",
  "Electrons travel through the wire. They never cross the salt bridge.":
    "Los electrones viajan por el cable. Nunca cruzan el puente salino.",
  "{anode} is the anode and {cathode} is the cathode. {cation} moves toward the cathode and {anion} toward the anode, which keeps each beaker neutral. Electrons stay in the wire.":
    "{anode} es el ánodo y {cathode} es el cátodo. El {cation} se mueve hacia el cátodo y el {anion} hacia el ánodo, lo que mantiene neutro cada vaso de precipitados. Los electrones se quedan en el cable."
}};

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (model.js) and its formats
  // (the voltmeter's signed volts, the status line's plain volts, the beaker labels' signs), so no answer is written
  // here. In questions 3 and 4 the four choices share one label, filled with each choice's own numbers.
  // setup is what Set up the lab puts in the controls (the zsa-ec:request-lab event in lab.js): an Example option
  // value, the Cell type and the Power supply. steps is how many times question 3 asks for Step once.
  // The question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, ELLC).
  var count = "{lost} {anode} lost, {deposited} {cathode} deposited", above = "More than {v} V";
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
      {id: "voltage", title: "Cell voltage", setup: {example: "Zn,Ag"},
        question: "What does the voltmeter read for the zinc / silver cell? ({anode}: {eAnode} V, {cathode}: {eCathode} V)",
        choices: [["right", "{right} V", null], ["flip", "{flip} V", "flip"], ["sum", "{sum} V", "sum"], ["double", "{double} V", "double"]],
        feedback: {
          flip: "E° is cathode minus anode. In a galvanic cell the result is positive. Check which metal has the higher reduction potential.",
          sum: "You added the two potentials. Subtract: E°cell = E°cathode − E°anode.",
          double: "Potentials are not multiplied by the number of electrons or by coefficients. Use the table values once."
        },
        explanation: "E°cell = E°cathode − E°anode = ({eCathode}) − ({eAnode}) = {right} V. {cathode} is the cathode and {anode} is the anode."},
      {id: "anode", title: "Anode and cathode", setup: {example: "Cu,Ag"},
        question: "Read the labels on the two beakers. Which metal is the anode, and what sign does the lab show for it?",
        choices: [["right", "{right}", null], ["swap", "{swap}", "swap"], ["sign", "{sign}", "sign"], ["both", "{both}", "both"]],
        feedback: {
          swap: "The metal with the lower reduction potential is oxidized, and oxidation happens at the anode. Compare {eAnode} V and {eCathode} V.",
          sign: "In a galvanic cell the anode is negative. Read the sign in the beaker label.",
          both: "Both the metal and the sign are reversed. Read the labels on the two beakers."
        },
        explanation: "{anode} ({eAnode} V) has a lower reduction potential than {cathode} ({eCathode} V), so {anode} is oxidized: {half}. It is the anode, and in a galvanic cell the anode is negative."},
      {id: "atoms", title: "Atoms lost and gained", setup: {example: "Zn,Ag"}, steps: 3,
        question: "Press Step once {steps} times. How many Zn atoms are lost, and how many Ag atoms are deposited?",
        choices: [["right", count, null], ["equal", count, "equal"], ["swap", count, "swap"], ["electrons", count, "electrons"]],
        feedback: {
          equal: "Each {anode} gives {nAnode} electrons, but each {cathodeIon} takes only {nCathode}. Silver atoms form twice as fast as zinc atoms are lost.",
          swap: "It is the other way round. {anode} gives up {nAnode} e⁻ per atom, so fewer {anode} atoms are lost than {cathode} atoms deposited.",
          electrons: "That is the number of electrons transferred. Count atoms, not electrons: {a} {anode} atom lost per step."
        },
        explanation: "Each step is {reaction}: {a} {anode} atom is lost and {c} {cathode} atoms are deposited. So {steps} steps give {lost} {anode} lost, {deposited} {cathode} deposited and {electrons} e⁻ transferred."},
      {id: "reverse", title: "Running a cell in reverse", setup: {example: "Cu,Ag", mode: "electrolytic", power: "0.3"},
        question: "The lab will not run at {power} V. Read the message under the Run cell button. What is the smallest supply voltage it will accept, as a value to go above?",
        choices: [["right", above, null], ["ag", above, "ag"], ["sum", above, "sum"], ["cu", above, "cu"]],
        feedback: {
          ag: "That is the reduction potential of silver alone. The needed voltage comes from the difference of both metals.",
          sum: "You added the potentials. Subtract them and read the size of E° for this cell.",
          cu: "That is the reduction potential of copper alone. Use the difference between both metals."
        },
        explanation: "E° for {low} and {high} is ({eHigh}) − ({eLow}) = {right} V. Running it in reverse needs a supply above {right} V. The voltmeter shows {meter} V in electrolytic mode."},
      {id: "bridge", title: "The salt bridge", setup: {example: "Zn,Cu"},
        question: "Read the line that starts with Electrons, below the particle counts. Which particle moves through the salt bridge toward the cathode?",
        choices: [["right", "{right}", null], ["anion", "{anion}", "anion"], ["zn", "{zn}", "zn"], ["e", "{e}", "e"]],
        feedback: {
          anion: "Negative ions move toward the anode. The cathode is where positive charge in the solution is used up.",
          zn: "{anodeIon} ions stay in their own beaker. Only the ions of the salt in the bridge move through it.",
          e: "Electrons travel through the wire. They never cross the salt bridge."
        },
        explanation: "{anode} is the anode and {cathode} is the cathode. {cation} moves toward the cathode and {anion} toward the anode, which keeps each beaker neutral. Electrons stay in the wire."}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="electrochemistry-lab"]');
  if (!root) return;
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  i18n.configure(copy);
  // One sentence with emphasis inside: after configure, Spanish replaces it whole, with *marks* around the emphasized word.
  var note = root.querySelector(".zsa-ec-potential p.small");
  if (note && i18n.lang === "es") {
    var parts = i18n.text("Use standard *reduction* potentials for both electrodes. Do not multiply potentials when balancing electrons.").split("*");
    note.replaceChildren.apply(note, parts.map(function (part, index) {
      if (index % 2 === 0) return document.createTextNode(part);
      var em = document.createElement("em"); em.textContent = part; return em;
    }));
  }
}());
