(function () {
  "use strict";
  // Metals, Nonmetals & Metalloids Lab: every English string with its Mexican Spanish translation, for ../shared/zsa-i18n.js.
  // English is the default and the fallback. Formulas, numbers, units and decimal points stay exactly as written.
  // Runs in Node too (module.exports), so the unit tests read the same strings and Lab check data.
  var copy = {title:"Metals, Nonmetals & Metalloids", es:{
  // Header, instructions and share
  "Metals, Nonmetals & Metalloids": "Metales, no metales y metaloides",
  "Metals, Nonmetals & Metalloids Lab": "Laboratorio de metales, no metales y metaloides",
  "ZornScience home": "Inicio de ZornScience",
  "Activity links": "Enlaces de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Close instructions": "Cerrar instrucciones",
  "Share a fresh lab. Each link opens a fresh bench.": "Comparte el laboratorio desde cero. Cada enlace abre una mesa de trabajo nueva.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "More share options": "Más opciones para compartir",
  "Link copied.": "Enlace copiado.",
  "Link selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Enlace seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo.",
  "Share options opened.": "Se abrieron las opciones para compartir.",
  "Use Copy link or email instead.": "Usa Copiar enlace o el correo electrónico.",
  "Explore three unknown solids with four physical and chemical property tests.": "Explora tres sólidos desconocidos con cuatro pruebas de propiedades físicas y químicas.",
  "Investigate three unknowns": "Investigación de tres muestras desconocidas",
  "Use physical and chemical evidence to decide which sample is a metal, a nonmetal, and a metalloid.": "Usa evidencias físicas y químicas para decidir qué muestra es un metal, cuál es un no metal y cuál es un metaloide.",
  "Appearance.": "Apariencia.",
  "Select an unknown and move the light across its surface. Look for color and metallic luster.": "Elige una muestra desconocida y mueve la luz sobre su superficie. Observa el color y el brillo metálico.",
  "Malleability.": "Maleabilidad.",
  "Press the sample with the porcelain pestle. Does it flatten or break into fragments?": "Presiona la muestra con el pistilo de porcelana. ¿Se aplana o se rompe en fragmentos?",
  "Conductivity.": "Conductividad.",
  "Touch both probes directly to the solid. Compare the sensitive tester’s response for each unknown.": "Toca el sólido directamente con ambas puntas. Compara la respuesta del conductímetro sensible con cada muestra desconocida.",
  "Reaction with HCl.": "Reacción con HCl.",
  "Pipette 3 mL of 0.65 M HCl into the tube, add a fresh solid, and observe for five simulated minutes. Look for gas, color or temperature changes, and a new precipitate. Pour the mixture into the HCl Waste beaker when finished.": "Pipetea 3 mL de HCl 0.65 M en el tubo, agrega un sólido nuevo y observa durante cinco minutos simulados. Busca gas, cambios de color o de temperatura y un precipitado nuevo. Al terminar, vierte la mezcla en el vaso de Residuos de HCl.",
  "Each station uses a fresh portion. Switching unknowns clears the current test; finish and dispose of acid mixtures before switching. No observations are saved.": "Cada estación usa una porción nueva. Al cambiar de muestra desconocida se borra la prueba actual; termina y desecha las mezclas con ácido antes de cambiar. No se guarda ninguna observación.",
  "The clock runs at 20× speed. These are illustrative material responses, not measured kinetics. In a real lab, wear goggles and follow your teacher’s chemical-handling directions. No single test classifies every element.": "El reloj avanza a velocidad 20×. Estas respuestas de los materiales son ilustrativas, no cinética medida. En un laboratorio real, usa lentes de seguridad y sigue las indicaciones de tu maestro o maestra para manejar sustancias químicas. Ninguna prueba por sí sola clasifica todos los elementos.",
  "This simulation needs JavaScript.": "Esta simulación necesita JavaScript.",
  // Samples and stations
  "The unknowns": "Las muestras desconocidas",
  "Unknown samples": "Muestras desconocidas",
  "Unknown": "Desconocida",
  "Use the same tests to compare all three solids.": "Usa las mismas pruebas para comparar los tres sólidos.",
  "02 / SELECT A TEST": "02 / ELIGE UNA PRUEBA",
  "Lab stations": "Estaciones del laboratorio",
  "Appearance": "Apariencia",
  "Color & luster": "Color y brillo",
  "Malleability": "Maleabilidad",
  "Flatten or fracture?": "¿Se aplana o se fractura?",
  "Conductivity": "Conductividad",
  "Complete the circuit": "Completa el circuito",
  "Reaction with HCl": "Reacción con HCl",
  "Chemical properties": "Propiedades químicas",
  "Fresh sample portions at every station.": "Porciones nuevas de muestra en cada estación.",
  "UNKNOWN {sample}": "MUESTRA DESCONOCIDA {sample}",
  "UNKNOWN A": "MUESTRA DESCONOCIDA A",
  "WATCH GLASS / INSPECTION LIGHT": "VIDRIO DE RELOJ / LÁMPARA DE INSPECCIÓN",
  "PORCELAIN MORTAR / PESTLE": "MORTERO DE PORCELANA / PISTILO",
  "SOLID CONDUCTIVITY TESTER / PROBES": "CONDUCTÍMETRO PARA SÓLIDOS / PUNTAS",
  "TEST TUBE / PIPETTE / HCl WASTE": "TUBO DE ENSAYO / PIPETA / RESIDUOS DE HCl",
  "VIRTUAL LAB BENCH": "MESA DE LABORATORIO VIRTUAL",
  // Bench drawing (SVG title, description and labels)
  "Appearance station, Unknown {sample}": "Estación de apariencia, muestra desconocida {sample}",
  "Malleability station, Unknown {sample}": "Estación de maleabilidad, muestra desconocida {sample}",
  "Conductivity station, Unknown {sample}": "Estación de conductividad, muestra desconocida {sample}",
  "Reaction with HCl station, Unknown {sample}": "Estación de reacción con HCl, muestra desconocida {sample}",
  "Appearance station, Unknown A": "Estación de apariencia, muestra desconocida A",
  "A solid on a glass dish under a moveable inspection light.": "Un sólido sobre un plato de vidrio bajo una lámpara de inspección móvil.",
  "A solid on a glass watch glass under an inspection lamp.": "Un sólido sobre un vidrio de reloj bajo una lámpara de inspección.",
  "A solid inside a porcelain mortar with a pestle above it.": "Un sólido dentro de un mortero de porcelana con el pistilo encima.",
  "Two probes and a sensitive solid conductivity tester next to a solid sample.": "Dos puntas de prueba y un conductímetro sensible para sólidos junto a una muestra sólida.",
  "A test tube in a wooden rack, a pipette, dilute hydrochloric acid, and a waste beaker.": "Un tubo de ensayo en una gradilla de madera, una pipeta, ácido clorhídrico diluido y un vaso de precipitados para residuos.",
  "BOROSILICATE WATCH GLASS": "VIDRIO DE RELOJ DE BOROSILICATO",
  "PORCELAIN MORTAR & PESTLE": "MORTERO Y PISTILO DE PORCELANA",
  "SOLID CONDUCTIVITY TESTER": "CONDUCTÍMETRO PARA SÓLIDOS",
  "CURRENT": "CORRIENTE",
  "DIRECT CONTACT / SENSITIVE CURRENT DETECTION": "CONTACTO DIRECTO / DETECCIÓN SENSIBLE DE CORRIENTE",
  "HCl WASTE": "RESIDUOS DE HCl",
  "ACID + SOLIDS": "ÁCIDO + SÓLIDOS",
  "0.65 M HYDROCHLORIC ACID / FRESH SOLID PORTION": "ÁCIDO CLORHÍDRICO 0.65 M / PORCIÓN NUEVA DE SÓLIDO",
  "OPEN": "ABIERTO",
  "STRONG": "FUERTE",
  "NONE": "NULA",
  "WEAK": "DÉBIL",
  // Bench status line
  "READY TO INSPECT": "LISTO PARA INSPECCIONAR",
  "FRESH SOLID IN MORTAR": "SÓLIDO NUEVO EN EL MORTERO",
  "PROBES DISCONNECTED": "PUNTAS DESCONECTADAS",
  "EMPTY TUBE": "TUBO VACÍO",
  "FRESH PORTION": "PORCIÓN NUEVA",
  "TESTING MALLEABILITY": "PRUEBA DE MALEABILIDAD EN CURSO",
  "SOLID FLATTENS": "EL SÓLIDO SE APLANA",
  "SOLID FRACTURES": "EL SÓLIDO SE FRACTURA",
  "BOTH PROBES TOUCHING SOLID": "AMBAS PUNTAS TOCAN EL SÓLIDO",
  "PIPETTING ACID": "PIPETEANDO ÁCIDO",
  "3 mL HCl / READY FOR SOLID": "3 mL DE HCl / LISTO PARA EL SÓLIDO",
  "ADDING FRESH SOLID": "AGREGANDO SÓLIDO NUEVO",
  "OBSERVATION PAUSED": "OBSERVACIÓN EN PAUSA",
  "OBSERVING / 20× TIME": "EN OBSERVACIÓN / TIEMPO 20×",
  "OBSERVATION COMPLETE": "OBSERVACIÓN TERMINADA",
  "POURING INTO WASTE": "VERTIENDO EN RESIDUOS",
  "WASTE COLLECTED": "RESIDUOS RECOLECTADOS",
  // Controls
  "Move the inspection light": "Mueve la lámpara de inspección",
  "LEFT ↔ RIGHT": "IZQUIERDA ↔ DERECHA",
  "Sweep the light across the surface and look for a reflection.": "Pasa la luz sobre la superficie y busca un reflejo.",
  "Press with pestle": "Presiona con el pistilo",
  "Press again": "Presiona otra vez",
  "Test complete": "Prueba terminada",
  "Fresh portion": "Porción nueva",
  "Apply pressure to the solid. Watch its shape change.": "Aplica presión al sólido. Observa cómo cambia su forma.",
  "Touch probes to solid": "Toca el sólido con las puntas",
  "Lift probes": "Levanta las puntas",
  "A sensitive tester distinguishes strong, weak, and undetectable current. The response depends on the material and contact conditions.": "Un conductímetro sensible distingue entre corriente fuerte, débil e indetectable. La respuesta depende del material y de las condiciones de contacto.",
  "1. Pipette 3 mL HCl": "1. Pipetea 3 mL de HCl",
  "2. Add solid": "2. Agrega el sólido",
  "3. Pour into HCl Waste": "3. Vierte en Residuos de HCl",
  "Fresh tube": "Tubo nuevo",
  "Pause observation": "Pausar observación",
  "Resume observation": "Reanudar observación",
  "Five simulated minutes at 20× speed. Observe first, then dispose of the mixture.": "Cinco minutos simulados a velocidad 20×. Primero observa y luego desecha la mezcla.",
  "Acid observation time": "Tiempo de observación del ácido",
  "AT THE BENCH": "EN LA MESA",
  // Observations
  "Silvery gray with a bright metallic reflection as the light moves across the surface.": "Gris plateado, con un reflejo metálico brillante cuando la luz se mueve sobre la superficie.",
  "The solid spreads into a flatter piece under pressure. It bends and flattens instead of shattering.": "Con la presión, el sólido se extiende en una pieza más plana. Se dobla y se aplana en lugar de hacerse pedazos.",
  "The tester detects strong current through the solid. Both probes are in direct contact with the sample.": "El conductímetro detecta una corriente fuerte a través del sólido. Ambas puntas están en contacto directo con la muestra.",
  "Yellow with a dull surface. Moving the light produces little metallic reflection.": "Amarillo, con una superficie opaca. Al mover la luz se produce poco reflejo metálico.",
  "The solid fractures into smaller yellow pieces. More pressure breaks those pieces further; it does not form a sheet.": "El sólido se fractura en pedazos amarillos más pequeños. Con más presión, esos pedazos se rompen todavía más; no forma una lámina.",
  "No current is detected by this tester. Both probes are touching the solid, but the current indicator stays dark.": "Este conductímetro no detecta corriente. Ambas puntas tocan el sólido, pero el indicador de corriente sigue apagado.",
  "Dark gray with shiny, reflective crystal faces. Look for the flash on individual faces as the light moves.": "Gris oscuro, con caras cristalinas brillantes y reflejantes. Busca el destello en cada cara cuando la luz se mueve.",
  "The shiny solid fractures into sharp, smaller pieces. It is brittle even though its surface has metallic luster.": "El sólido brillante se fractura en pedazos más pequeños y filosos. Es quebradizo aunque su superficie tiene brillo metálico.",
  "The sensitive tester detects weak current, much less than for Unknown A. This sample shows semiconductor behavior; real readings depend strongly on purity, doping, and probe contact.": "El conductímetro sensible detecta una corriente débil, mucho menor que con la muestra desconocida A. Esta muestra se comporta como semiconductor; las lecturas reales dependen mucho de la pureza, el dopaje y el contacto de las puntas.",
  "A fresh portion of Unknown {sample} is in the mortar. Press with the pestle and watch whether it flattens or fractures.": "Hay una porción nueva de la muestra desconocida {sample} en el mortero. Presiona con el pistilo y observa si se aplana o se fractura.",
  "Applying pressure with the porcelain pestle…": "Aplicando presión con el pistilo de porcelana…",
  "The circuit is open. Bring both probes into direct contact with Unknown {sample} to test the solid itself.": "El circuito está abierto. Pon ambas puntas en contacto directo con la muestra desconocida {sample} para probar el sólido mismo.",
  "The probes are lifted. The circuit is open and the tester no longer detects current.": "Las puntas están levantadas. El circuito está abierto y el conductímetro ya no detecta corriente.",
  "Start with a clean test tube. Use the pipette to add 3 mL of 0.65 M hydrochloric acid before adding the solid.": "Empieza con un tubo de ensayo limpio. Usa la pipeta para agregar 3 mL de ácido clorhídrico 0.65 M antes de agregar el sólido.",
  "Pipetting 3 mL of 0.65 M HCl into the test tube.": "Pipeteando 3 mL de HCl 0.65 M en el tubo de ensayo.",
  "The test tube contains 3 mL of clear 0.65 M HCl. Add a small, fresh portion of Unknown {sample}.": "El tubo de ensayo contiene 3 mL de HCl 0.65 M transparente. Agrega una porción pequeña y nueva de la muestra desconocida {sample}.",
  "Adding a small portion of Unknown {sample} to the acid.": "Agregando una porción pequeña de la muestra desconocida {sample} al ácido.",
  "The solid sits in clear acid. There is little visible change at first while the surface oxide layer is attacked.": "El sólido reposa en el ácido transparente. Al principio hay poco cambio visible mientras el ácido ataca la capa de óxido de la superficie.",
  "Small bubbles form on the solid and rise through the liquid. Gas formation is evidence of a chemical reaction; the tube begins to warm.": "Se forman burbujas pequeñas en el sólido que suben por el líquido. La formación de gas es evidencia de una reacción química; el tubo empieza a calentarse.",
  "Persistent gas bubbles rise from the shrinking solid. The temperature has risen; the liquid remains clear, with no new precipitate. The original solid is not a precipitate.": "Del sólido, que se hace cada vez más pequeño, siguen subiendo burbujas de gas. La temperatura subió; el líquido sigue transparente, sin un precipitado nuevo. El sólido original no es un precipitado.",
  "The yellow solid remains in the clear acid. No persistent bubbles, new color, warming, or new precipitate appear during this observation.": "El sólido amarillo permanece en el ácido transparente. Durante esta observación no aparecen burbujas persistentes, color nuevo, calentamiento ni un precipitado nuevo.",
  "The gray solid remains in the clear acid. No persistent bubbles, new color, warming, or new precipitate appear during this observation.": "El sólido gris permanece en el ácido transparente. Durante esta observación no aparecen burbujas persistentes, color nuevo, calentamiento ni un precipitado nuevo.",
  "Five-minute observation complete. {observation} Dispose of the mixture in HCl Waste.": "Terminó la observación de cinco minutos. {observation} Desecha la mezcla en Residuos de HCl.",
  "Pouring the acid and remaining solid into the beaker labeled HCl Waste.": "Vertiendo el ácido y el sólido restante en el vaso de precipitados con la etiqueta Residuos de HCl.",
  "The acid and remaining solid are in HCl Waste. The tube is empty. You can start a fresh tube, choose another test, or investigate another unknown.": "El ácido y el sólido restante están en Residuos de HCl. El tubo está vacío. Puedes empezar con un tubo nuevo, elegir otra prueba o investigar otra muestra desconocida.",
  // Model note and footer
  "About this simulation": "Acerca de esta simulación",
  "Based on the Unit 1 Metals, Nonmetals and Metalloids lab: appearance, a mortar-and-pestle test, direct solid conductivity, and reaction with 0.65 M HCl. Use a pattern of evidence to classify an element. A shiny solid is not always a metal, and not every metal reacts visibly with dilute acid.": "Basado en el laboratorio de metales, no metales y metaloides de la Unidad 1: apariencia, una prueba con mortero y pistilo, conductividad directa del sólido y reacción con HCl 0.65 M. Usa un patrón de evidencias para clasificar un elemento. Un sólido brillante no siempre es un metal, y no todos los metales reaccionan de forma visible con un ácido diluido.",
  "Material responses and the sensitive tester are qualitative models at room temperature. Sample purity, surface oxides, doping, contact geometry, and pressure can change real observations. The five-minute reaction is accelerated; glassware and solid sizes are enlarged for visibility. A simulated temperature indicator helps show warming. Original solids are not new precipitates.": "Las respuestas de los materiales y el conductímetro sensible son modelos cualitativos a temperatura ambiente. La pureza de la muestra, los óxidos de la superficie, el dopaje, la geometría del contacto y la presión pueden cambiar las observaciones reales. La reacción de cinco minutos está acelerada; el material de vidrio y los sólidos se muestran más grandes para que se vean mejor. Un indicador de temperatura simulado ayuda a mostrar el calentamiento. Los sólidos originales no son precipitados nuevos.",
  "ZornScience · Explore. Observe. Explain.": "ZornScience · Explora. Observa. Explica.",
  "Virtual lab · No data entry or saving": "Laboratorio virtual · Sin captura ni guardado de datos",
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
  // Lab check: the color and luster words of model.js, and the description built from them
  "Silvery gray": "Gris plateado",
  "Yellow": "Amarillo",
  "Dark gray": "Gris oscuro",
  "shiny": "brillante",
  "dull": "opaco",
  "{color} and {luster}": "{color} y {luster}",
  // Lab check, question 1
  "Color and luster of Unknown C": "Color y brillo de la muestra desconocida C",
  "Move the inspection light across Unknown C. Which description matches the bench note?":
    "Mueve la lámpara de inspección sobre la muestra desconocida C. ¿Qué descripción coincide con la nota de la mesa?",
  "That describes Unknown A. Check that Unknown C is selected (the badge says {badge}) and read the color word in the bench note.":
    "Eso describe la muestra desconocida A. Revisa que la muestra desconocida C esté seleccionada (la etiqueta dice {badge}) y lee el color en la nota de la mesa.",
  "That describes Unknown B. Check that Unknown C is selected and read the color in the bench note.":
    "Eso describe la muestra desconocida B. Revisa que la muestra desconocida C esté seleccionada y lee el color en la nota de la mesa.",
  "Look at the luster. The bench note says the crystal faces are shiny and reflective as the light moves.":
    "Fíjate en el brillo. La nota de la mesa dice que las caras cristalinas son brillantes y reflejantes cuando la luz se mueve.",
  "Unknown C is {cLower}. Luster alone does not make it a metal. Use malleability, conductivity and the acid test too.":
    "La muestra desconocida C es un sólido {cLower}. El brillo por sí solo no lo convierte en un metal. Usa también la maleabilidad, la conductividad y la prueba con ácido.",
  // Lab check, question 2
  "Conductivity of Unknown C": "Conductividad de la muestra desconocida C",
  "Press {touch}. What does the tester show?": "Presiona el botón “{touch}”. ¿Qué indica el conductímetro?",
  "{curA} is Unknown A, the metal. A shiny solid is not always a strong conductor. Check which unknown is selected and read the tester.":
    "{curA} es la lectura de la muestra desconocida A, el metal. Un sólido brillante no siempre es un buen conductor. Revisa qué muestra desconocida está seleccionada y lee el conductímetro.",
  "{curB} means no current at all, which is Unknown B. Unknown C conducts a little. Read the tester while the probes touch the solid.":
    "{curB} significa que no hay nada de corriente, como con la muestra desconocida B. La muestra desconocida C conduce un poco. Lee el conductímetro mientras las puntas tocan el sólido.",
  "{open} means the probes are not touching the solid. Press {touch} first.":
    "{open} significa que las puntas no tocan el sólido. Primero presiona el botón “{touch}”.",
  "Unknown C reads {curC}. It conducts, but much less than the metal ({curA}) and more than the nonmetal ({curB}). That is semiconductor behavior.":
    "La muestra desconocida C marca {curC}. Conduce, pero mucho menos que el metal ({curA}) y más que el no metal ({curB}). Se comporta como semiconductor.",
  // Lab check, question 3
  "Pressing Unknown C": "Presionar la muestra desconocida C",
  "{pestle} once and wait for the press to finish. What does the status line under the picture show?":
    "Presiona el botón “{pestle}” una vez y espera a que el pistilo termine. ¿Qué indica la línea de estado debajo de la imagen?",
  "{pressA} is what a metal like Unknown A does. Unknown C is shiny but brittle. Read the status after the press.":
    "{pressA} es lo que pasa con un metal como la muestra desconocida A. La muestra desconocida C es brillante pero quebradiza. Lee el estado cuando el pistilo termine.",
  "That shows while the pestle is still pressing. Wait about two seconds until the press finishes, then read it again.":
    "Eso aparece mientras el pistilo todavía presiona. Espera unos dos segundos a que termine y vuelve a leer la línea de estado.",
  "That is the starting status. {pestle}, then read the status line again.":
    "Ese es el estado inicial. Presiona el botón “{pestle}” y vuelve a leer la línea de estado.",
  "Unknown C fractures into sharp pieces. It is shiny like a metal but brittle like a nonmetal, which is typical of a metalloid.":
    "La muestra desconocida C se fractura en pedazos filosos. Es brillante como un metal pero quebradiza como un no metal, algo típico de un metaloide.",
  // Lab check, question 4
  "Unknown A in hydrochloric acid": "La muestra desconocida A en ácido clorhídrico",
  "Press {pipette}, then {addSolid}. Wait until the clock reads {endClock} (about {wait} seconds). What does the temperature readout show?":
    "Presiona el botón “{pipette}” y luego “{addSolid}”. Espera a que el reloj marque {endClock} (unos {wait} segundos). ¿Qué indica la lectura de temperatura?",
  "That is the starting temperature. Unknown A reacts with the acid and releases energy. Wait until the clock reaches {endClock}.":
    "Esa es la temperatura inicial. La muestra desconocida A reacciona con el ácido y libera energía. Espera a que el reloj llegue a {endClock}.",
  "That is how much the temperature rose. The readout shows the temperature itself, not the change.":
    "Eso es cuánto subió la temperatura. La lectura muestra la temperatura misma, no el cambio.",
  "The tube warms, not cools. The reaction releases energy into the liquid.":
    "El tubo se calienta, no se enfría. La reacción libera energía al líquido.",
  "Unknown A reacts with the acid, bubbles gas and warms the tube by {rise} °C, from {t0} to {tEnd}. Gas and warming are evidence of a chemical reaction.":
    "La muestra desconocida A reacciona con el ácido, forma burbujas de gas y calienta el tubo {rise} °C, de {t0} a {tEnd}. El gas y el calentamiento son evidencia de una reacción química.",
  // Lab check, question 5
  "Open circuit or no current": "Circuito abierto o sin corriente",
  "Press {touch}, then press {lift}. What does the tester show now?":
    "Presiona el botón “{touch}” y luego “{lift}”. ¿Qué indica ahora el conductímetro?",
  "{curA} was the reading while the probes touched the solid. After you lift them, the circuit is open. Read the tester again.":
    "{curA} era la lectura mientras las puntas tocaban el sólido. Al levantarlas, el circuito queda abierto. Vuelve a leer el conductímetro.",
  "{curB} is what an insulator gives when the probes touch it. With the probes lifted nothing is touching the solid at all.":
    "{curB} es lo que marca un aislante cuando las puntas lo tocan. Con las puntas levantadas, nada toca el sólido.",
  "{curC} is the reading for Unknown C. With the probes lifted the circuit is open for every sample.":
    "{curC} es la lectura de la muestra desconocida C. Con las puntas levantadas, el circuito está abierto con cualquier muestra.",
  "Lifting the probes opens the circuit, so the tester reads {open} for any sample. {curB} would mean the probes touch the solid but no current flows, as with the nonmetal.":
    "Al levantar las puntas se abre el circuito, así que el conductímetro marca {open} con cualquier muestra. {curB} significaría que las puntas tocan el sólido pero no pasa corriente, como con el no metal."
}};

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right choice
  // has a null key. Every {slot} is filled in by labcheck.js from the lab's model (model.js): the color and luster words,
  // the press status lines, the tester readings and the acid temperatures, so no answer is written here. Each wrong
  // choice is a common mistake. buttons are the lab's own button names, which the questions quote. The question ids
  // and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, MLC).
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
    buttons: {touch: "Touch probes to solid", lift: "Lift probes", pestle: "Press with pestle", pipette: "1. Pipette 3 mL HCl", addSolid: "2. Add solid"},
    // The sample badge above the picture, which question 1's feedback quotes.
    badge: "UNKNOWN {sample}",
    // How a sample is described from its color and luster words (model.js).
    describe: "{color} and {luster}",
    questions: [
      {id: "luster", title: "Color and luster of Unknown C", setup: {sample: "C", station: "appearance"},
        question: "Move the inspection light across Unknown C. Which description matches the bench note?",
        choices: [["right", "{cLabel}", null], ["silver", "{aLabel}", "silver"], ["yellow", "{bLabel}", "yellow"], ["dull", "{cMixed}", "dull"]],
        feedback: {
          silver: "That describes Unknown A. Check that Unknown C is selected (the badge says {badge}) and read the color word in the bench note.",
          yellow: "That describes Unknown B. Check that Unknown C is selected and read the color in the bench note.",
          dull: "Look at the luster. The bench note says the crystal faces are shiny and reflective as the light moves."
        },
        explanation: "Unknown C is {cLower}. Luster alone does not make it a metal. Use malleability, conductivity and the acid test too."},
      {id: "conduct", title: "Conductivity of Unknown C", setup: {sample: "C", station: "conductivity"},
        question: "Press {touch}. What does the tester show?",
        choices: [["right", "{curC}", null], ["strong", "{curA}", "strong"], ["none", "{curB}", "none"], ["open", "{open}", "open"]],
        feedback: {
          strong: "{curA} is Unknown A, the metal. A shiny solid is not always a strong conductor. Check which unknown is selected and read the tester.",
          none: "{curB} means no current at all, which is Unknown B. Unknown C conducts a little. Read the tester while the probes touch the solid.",
          open: "{open} means the probes are not touching the solid. Press {touch} first."
        },
        explanation: "Unknown C reads {curC}. It conducts, but much less than the metal ({curA}) and more than the nonmetal ({curB}). That is semiconductor behavior."},
      {id: "press", title: "Pressing Unknown C", setup: {sample: "C", station: "malleability"},
        question: "{pestle} once and wait for the press to finish. What does the status line under the picture show?",
        choices: [["right", "{pressC}", null], ["flat", "{pressA}", "flat"], ["mid", "{pressing}", "mid"], ["fresh", "{fresh}", "fresh"]],
        feedback: {
          flat: "{pressA} is what a metal like Unknown A does. Unknown C is shiny but brittle. Read the status after the press.",
          mid: "That shows while the pestle is still pressing. Wait about two seconds until the press finishes, then read it again.",
          fresh: "That is the starting status. {pestle}, then read the status line again."
        },
        explanation: "Unknown C fractures into sharp pieces. It is shiny like a metal but brittle like a nonmetal, which is typical of a metalloid."},
      {id: "acid", title: "Unknown A in hydrochloric acid", setup: {sample: "A", station: "acid"},
        question: "Press {pipette}, then {addSolid}. Wait until the clock reads {endClock} (about {wait} seconds). What does the temperature readout show?",
        choices: [["right", "{tEnd}", null], ["same", "{t0}", "same"], ["change", "{rise} °C", "change"], ["cool", "{drop}", "cool"]],
        feedback: {
          same: "That is the starting temperature. Unknown A reacts with the acid and releases energy. Wait until the clock reaches {endClock}.",
          change: "That is how much the temperature rose. The readout shows the temperature itself, not the change.",
          cool: "The tube warms, not cools. The reaction releases energy into the liquid."
        },
        explanation: "Unknown A reacts with the acid, bubbles gas and warms the tube by {rise} °C, from {t0} to {tEnd}. Gas and warming are evidence of a chemical reaction."},
      {id: "open", title: "Open circuit or no current", setup: {sample: "A", station: "conductivity"},
        question: "Press {touch}, then press {lift}. What does the tester show now?",
        choices: [["right", "{open}", null], ["strong", "{curA}", "strong"], ["none", "{curB}", "none"], ["weak", "{curC}", "weak"]],
        feedback: {
          strong: "{curA} was the reading while the probes touched the solid. After you lift them, the circuit is open. Read the tester again.",
          none: "{curB} is what an insulator gives when the probes touch it. With the probes lifted nothing is touching the solid at all.",
          weak: "{curC} is the reading for Unknown C. With the probes lifted the circuit is open for every sample."
        },
        explanation: "Lifting the probes opens the circuit, so the tester reads {open} for any sample. {curB} would mean the probes touch the solid but no current flows, as with the nonmetal."}
    ]
  };
  var api = {copy: copy, check: check};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="metals-lab"]');
  if (!root) return;
  // The Lab check (labcheck.js) asks for the strings and question data with this event.
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive(api); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (value) { i18n = value; }}}));
  if (!i18n) return;
  i18n.configure(copy);
}());
