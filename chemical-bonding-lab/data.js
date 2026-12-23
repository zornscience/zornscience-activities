(function () {
  "use strict";
  // Chemical Bonding Lab: every English string with its Mexican Spanish translation, for ../shared/zsa-i18n.js.
  // English is the default and the fallback. Formulas, numbers, units and decimal points stay exactly as written.
  var root = document.querySelector('[data-zsa-activity="chemical-bonding-lab"]');
  if (!root) return;
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  var copy = {title:"Chemical Bonding Lab", es:{
  // Header, instructions and share
  "Chemical Bonding Lab": "Laboratorio de enlace químico",
  "ZornScience home": "Inicio de ZornScience",
  "Activity tools": "Herramientas de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Close instructions": "Cerrar instrucciones",
  "Each link opens a fresh lab bench.": "Cada enlace abre una mesa de laboratorio nueva.",
  "Activity link": "Enlace de la actividad",
  "Copy link": "Copiar enlace",
  "Link copied.": "Enlace copiado.",
  "Select and copy the link using your device's copy command.": "Selecciona el enlace y cópialo con el comando para copiar de tu dispositivo.",
  "All activities": "Todas las actividades",
  "Investigate four unknown solids": "Investigación de cuatro sólidos desconocidos",
  "Choose an unknown and a test. Operate the equipment, compare the responses, and use the evidence to infer the type of bonding.": "Elige una muestra desconocida y una prueba. Opera el equipo, compara las respuestas y usa la evidencia para deducir el tipo de enlace.",
  "Appearance:": "Apariencia:",
  "sweep the inspection light across the solid and look for color, texture, and luster.": "pasa la lámpara de inspección sobre el sólido y observa el color, la textura y el brillo.",
  "Solid conductivity:": "Conductividad del sólido:",
  "lower both clean probes onto the solid. Read the tester's qualitative response.": "baja ambas puntas limpias hasta el sólido. Lee la respuesta cualitativa del conductímetro.",
  "Melting behavior:": "Comportamiento al fundirse:",
  "load fresh portions of all four unknowns into separate corners of an aluminum foil boat. Turn on the hot plate and compare the order of changes. Switch off, lift the boat with tongs, and allow it to cool.": "coloca porciones nuevas de las cuatro muestras desconocidas en esquinas separadas de una charola de papel aluminio. Enciende la parrilla y compara el orden de los cambios. Apágala, levanta la charola con las pinzas y deja que se enfríe.",
  "In water:": "En agua:",
  "weigh 0.10 g, measure 50.0 mL of deionized water, transfer both to a beaker, stir, and immerse the conductivity probe. The probe measures the liquid without touching undissolved solids.": "pesa 0.10 g, mide 50.0 mL de agua desionizada, pasa ambos a un vaso de precipitados, agita y sumerge la sonda de conductividad. La sonda mide el líquido sin tocar los sólidos sin disolver.",
  "In cyclohexane:": "En ciclohexano:",
  "measure 5.0 mL, add a spatula-tip portion to a test tube, and stir. Watch five simulated minutes at 30× speed, or advance the clock to the final observation.": "mide 5.0 mL, agrega a un tubo de ensayo una porción tomada con la punta de la espátula y agita. Observa cinco minutos simulados a velocidad 30×, o adelanta el reloj hasta la observación final.",
  "Malleability:": "Maleabilidad:",
  "use the mortar and pestle for Unknown 1 and the scoopula for Unknowns 2, 3, and 4. Observe whether the solid flattens or breaks.": "usa el mortero y el pistilo para la muestra desconocida 1 y la espátula para las muestras desconocidas 2, 3 y 4. Observa si el sólido se aplana o se rompe.",
  "Every station and unknown selection starts a fresh test. The melting station compares all four at once. No observations or student answers are collected or saved.": "Cada vez que eliges una estación o una muestra desconocida empieza una prueba nueva. La estación de fusión compara las cuatro a la vez. No se recopilan ni se guardan observaciones ni respuestas de los estudiantes.",
  // Unknowns and stations
  "The unknowns": "Las muestras desconocidas",
  "Unknown samples": "Muestras desconocidas",
  "Unknown": "Desconocida",
  "Compare the evidence. What holds each solid together?": "Compara la evidencia. ¿Qué mantiene unido a cada sólido?",
  "SELECT A TEST": "ELIGE UNA PRUEBA",
  "Lab stations": "Estaciones del laboratorio",
  "Appearance": "Apariencia",
  "Color & luster": "Color y brillo",
  "Solid conductivity": "Conductividad del sólido",
  "Touch both probes": "Toca con ambas puntas",
  "Melting behavior": "Comportamiento al fundirse",
  "Heat all four together": "Calienta las cuatro juntas",
  "In water": "En agua",
  "Dissolve & test conductivity": "Disuelve y mide la conductividad",
  "In cyclohexane": "En ciclohexano",
  "Explore a nonpolar solvent": "Explora un disolvente no polar",
  "Malleability": "Maleabilidad",
  "Flatten or fracture?": "¿Se aplana o se fractura?",
  "◈ Every station starts with a fresh portion.": "◈ Cada estación empieza con una porción nueva.",
  "UNKNOWN 1": "MUESTRA DESCONOCIDA 1",
  "UNKNOWN {n}": "MUESTRA DESCONOCIDA {n}",
  "ALL FOUR UNKNOWNS": "LAS CUATRO MUESTRAS DESCONOCIDAS",
  "WATCH GLASS / INSPECTION LIGHT": "VIDRIO DE RELOJ / LÁMPARA DE INSPECCIÓN",
  "DIRECT-CONTACT CONDUCTIVITY TESTER": "CONDUCTÍMETRO DE CONTACTO DIRECTO",
  "ALUMINUM FOIL BOAT / HOT PLATE / TONGS": "CHAROLA DE PAPEL ALUMINIO / PARRILLA / PINZAS",
  "BALANCE / GRADUATED CYLINDER / BEAKER": "BALANZA / PROBETA GRADUADA / VASO DE PRECIPITADOS",
  "GRADUATED CYLINDER / TEST TUBE / STIRRER": "PROBETA GRADUADA / TUBO DE ENSAYO / AGITADOR",
  "MORTAR & PESTLE / SCOOPULA": "MORTERO Y PISTILO / ESPÁTULA",
  "VIRTUAL LAB BENCH": "MESA DE LABORATORIO VIRTUAL",
  "Sweep the light across the solid. Look for color, texture, and luster.": "Pasa la luz sobre el sólido. Observa el color, la textura y el brillo.",
  "Lower both probes so they touch the same solid and complete the test circuit.": "Baja ambas puntas para que toquen el mismo sólido y cierren el circuito de prueba.",
  "Load a small fresh portion of each unknown into a different corner of the foil boat.": "Coloca una porción pequeña y nueva de cada muestra desconocida en una esquina distinta de la charola de papel aluminio.",
  "Weigh 0.10 g of the selected unknown, then measure 50.0 mL of deionized water.": "Pesa 0.10 g de la muestra desconocida elegida y luego mide 50.0 mL de agua desionizada.",
  "Measure 5.0 mL of cyclohexane. This station is separate from the hot plate.": "Mide 5.0 mL de ciclohexano. Esta estación está separada de la parrilla.",
  "Apply pressure to a fresh solid. Does it change shape or break into fragments?": "Aplica presión a un sólido nuevo. ¿Cambia de forma o se rompe en fragmentos?",
  // Scene, status and accessible description
  "Appearance station": "Estación de apariencia",
  "An unknown solid on a watch glass under a laboratory inspection light.": "Un sólido desconocido en un vidrio de reloj bajo una lámpara de inspección de laboratorio.",
  "{station}, all four unknowns": "{station}, las cuatro muestras desconocidas",
  "{station}, Unknown {n}": "{station}, muestra desconocida {n}",
  "{equipment}. {observation}": "{equipment}. {observation}",
  "Fresh solid • Room temperature": "Sólido nuevo • Temperatura ambiente",
  "Equipment in use": "Equipo en uso",
  "Hot plate on": "Parrilla encendida",
  "Boat cooling away from hot plate": "La charola se enfría lejos de la parrilla",
  "Hot plate off": "Parrilla apagada",
  "Test in progress": "Prueba en curso",
  "30× simulated time": "Tiempo simulado a 30×",
  "AT THE BENCH": "EN LA MESA",
  "Move the inspection light to examine the surface.": "Mueve la lámpara de inspección para examinar la superficie.",
  "Fresh portions. Clean equipment. Repeat any test.": "Porciones nuevas. Equipo limpio. Repite cualquier prueba.",
  "↺ Reset this test": "↺ Reiniciar esta prueba",
  // SVG labels
  "BOROSILICATE WATCH GLASS": "VIDRIO DE RELOJ DE BOROSILICATO",
  "CONDUCTIVITY METER": "CONDUCTÍMETRO",
  "SOLID CONDUCTIVITY": "CONDUCT. DEL SÓLIDO",
  "CURRENT": "CORRIENTE",
  "OPEN": "ABIERTO",
  "NONE": "NULA",
  "HIGH": "ALTA",
  "VERY HIGH": "MUY ALTA",
  "BOTH PROBES MUST TOUCH THE SOLID": "AMBAS PUNTAS DEBEN TOCAR EL SÓLIDO",
  "HOT": "CALIENTE",
  "PLATE": "PARRILLA",
  "VAPORIZED": "VAPORIZADA",
  "BOAT LIFTED WITH BEAKER TONGS": "CHAROLA LEVANTADA CON PINZAS PARA VASO",
  "SEPARATE PORTIONS / SAME HEATING CONDITIONS": "PORCIONES SEPARADAS / MISMAS CONDICIONES DE CALENTAMIENTO",
  "DI WATER": "H₂O DI",
  "0.10 g SOLID + 50.0 mL DEIONIZED WATER": "0.10 g DE SÓLIDO + 50.0 mL DE AGUA DESIONIZADA",
  "CYCLOHEXANE": "CICLOHEXANO",
  "NONPOLAR": "NO POLAR",
  "5.0 mL SOLVENT / SPATULA-TIP PORTION": "5.0 mL DE DISOLVENTE / PORCIÓN CON PUNTA DE ESPÁTULA",
  "PORCELAIN MORTAR &amp; PESTLE": "MORTERO Y PISTILO DE PORCELANA",
  "STAINLESS STEEL SCOOPULA / WATCH GLASS": "ESPÁTULA DE ACERO INOXIDABLE / VIDRIO DE RELOJ",
  // Sample observations
  "Shiny, silver-gray solid with a reflective metallic surface.": "Sólido brillante, gris plateado, con una superficie metálica reflectante.",
  "An undissolved silver-gray solid remains at the bottom. The water stays clear.": "Un sólido gris plateado sin disolver queda en el fondo. El agua sigue transparente.",
  "The silver-gray solid remains undissolved; the solvent stays clear.": "El sólido gris plateado no se disuelve; el disolvente sigue transparente.",
  "The solid flattens into a thin piece rather than crumbling. It is malleable.": "El sólido se aplana en una pieza delgada en lugar de desmoronarse. Es maleable.",
  "White, angular crystals. Facets reflect the light, but the sample has no metallic luster.": "Cristales blancos y angulosos. Sus caras reflejan la luz, pero la muestra no tiene brillo metálico.",
  "The white crystals dissolve completely, leaving a clear, colorless solution.": "Los cristales blancos se disuelven por completo y dejan una solución transparente e incolora.",
  "The white crystals remain at the bottom. No visible dissolution.": "Los cristales blancos se quedan en el fondo. No se ve que se disuelvan.",
  "The crystals fracture into smaller angular pieces. The solid is brittle.": "Los cristales se fracturan en pedazos angulosos más pequeños. El sólido es quebradizo.",
  "White to off-white granules with a dull, powdery surface.": "Gránulos de color blanco a blanquecino, con una superficie opaca y polvosa.",
  "The pale granules dissolve completely, leaving a clear, colorless solution.": "Los gránulos pálidos se disuelven por completo y dejan una solución transparente e incolora.",
  "The pale granules remain undissolved. The solvent stays clear.": "Los gránulos pálidos no se disuelven. El disolvente sigue transparente.",
  "The granules crumble into finer powder. The solid is brittle.": "Los gránulos se desmoronan en un polvo más fino. El sólido es quebradizo.",
  "Dark gray crystals with a violet cast and reflective facets.": "Cristales gris oscuro con un tono violeta y caras reflectantes.",
  "Only a small portion dissolves. Dark crystals remain under a faint yellow-brown liquid.": "Solo se disuelve una pequeña parte. Quedan cristales oscuros bajo un líquido tenue de color café amarillento.",
  "The dark crystals dissolve, producing a violet solution.": "Los cristales oscuros se disuelven y forman una solución violeta.",
  "The dark crystals break into small fragments. The solid is brittle.": "Los cristales oscuros se rompen en fragmentos pequeños. El sólido es quebradizo.",
  // Appearance, solid conductivity and malleability
  "Move the inspection light": "Mueve la lámpara de inspección",
  "Sweep the light to inspect the same sample from different angles.": "Mueve la luz para examinar la misma muestra desde distintos ángulos.",
  "Tap or drag to the glowing equipment": "Toca o arrastra al equipo que brilla",
  "Drag the probes down onto the solid, or use the button.": "Arrastra las sondas hacia el sólido, o usa el botón.",
  "Drag the tool down onto the solid, or use the button.": "Arrastra la herramienta hacia el sólido, o usa el botón.",
  "Drag across the bench to move the light, or use the slider.": "Arrastra sobre la mesa para mover la luz, o usa el control deslizante.",
  "Touch probes to solid": "Toca el sólido con las puntas",
  "Lift probes": "Levanta las puntas",
  "Solid conductivity: very high. Both probes are touching the solid.": "Conductividad del sólido: muy alta. Ambas puntas tocan el sólido.",
  "Solid conductivity: none. Both probes are touching the solid.": "Conductividad del sólido: nula. Ambas puntas tocan el sólido.",
  "The probes are lifted. OPEN means the test circuit is incomplete.": "Las puntas están levantadas. ABIERTO significa que el circuito de prueba está incompleto.",
  "A qualitative, sensitive tester. OPEN and NONE have different meanings.": "Es un conductímetro cualitativo y sensible. ABIERTO y NULA no significan lo mismo.",
  "Press with pestle": "Presiona con el pistilo",
  "Press with scoopula": "Presiona con la espátula",
  "Applying pressure to the solid...": "Aplicando presión al sólido...",
  "Use the mortar and pestle to apply pressure.": "Usa el mortero y el pistilo para aplicar presión.",
  "Press the tip of the scoopula onto the solid.": "Presiona la punta de la espátula sobre el sólido.",
  // Melting
  "Load all four portions": "Coloca las cuatro porciones",
  "Four fresh portions are in separate corners of the foil boat. Numbers identify the unknowns.": "Hay cuatro porciones nuevas en esquinas separadas de la charola de papel aluminio. Los números identifican las muestras desconocidas.",
  "Switch on hot plate": "Enciende la parrilla",
  "Switch off hot plate": "Apaga la parrilla",
  "Lift boat with tongs": "Levanta la charola con las pinzas",
  "Dispose of cooled boat": "Desecha la charola fría",
  "All four portions remain solid as the foil boat warms.": "Las cuatro porciones siguen sólidas mientras la charola se calienta.",
  "Unknown 4 gives off faint violet vapor as some of the solid sublimes. The other portions remain solid.": "La muestra desconocida 4 desprende un vapor violeta tenue porque parte del sólido se sublima. Las otras porciones siguen sólidas.",
  "Unknown 4 forms a dark liquid near 114 °C and gives off violet vapor. Unknowns 1, 2, and 3 remain solid.": "La muestra desconocida 4 forma un líquido oscuro cerca de 114 °C y desprende vapor violeta. Las muestras desconocidas 1, 2 y 3 siguen sólidas.",
  "Unknown 4 has vaporized as heating passes about 184 °C. Unknowns 1, 2, and 3 remain solid.": "La muestra desconocida 4 se vaporizó cuando el calentamiento pasó de unos 184 °C. Las muestras desconocidas 1, 2 y 3 siguen sólidas.",
  "Unknown 3 softens and browns near 203 °C; decomposition accompanies the change. Unknown 4 melted first and has now vaporized. Unknowns 1 and 2 remain solid.": "La muestra desconocida 3 se ablanda y se pone café cerca de 203 °C; el cambio viene acompañado de descomposición. La muestra desconocida 4 se fundió primero y ahora ya se vaporizó. Las muestras desconocidas 1 y 2 siguen sólidas.",
  "Unknown 1 melts near 232 °C into a shiny liquid. Unknown 2 remains solid up to 300 °C. Unknown 3 has browned and decomposed; Unknown 4 melted first and then vaporized. The foil stays solid.": "La muestra desconocida 1 se funde cerca de 232 °C y forma un líquido brillante. La muestra desconocida 2 sigue sólida hasta 300 °C. La muestra desconocida 3 se puso café y se descompuso; la muestra desconocida 4 se fundió primero y luego se vaporizó. El papel aluminio sigue sólido.",
  "{observation} The plate is switched off; the boat remains hot.": "{observation} La parrilla se apagó; la charola sigue caliente.",
  "Heating stopped. The boat and hot plate are still hot. Lift the boat with the tongs to cool it.": "Se detuvo el calentamiento. La charola y la parrilla siguen calientes. Levanta la charola con las pinzas para que se enfríe.",
  "The hot foil boat is lifted with beaker tongs. Let it cool before disposal.": "La charola caliente se levantó con las pinzas para vaso de precipitados. Deja que se enfríe antes de desecharla.",
  "The foil boat has cooled to room temperature. Dispose of the used foil boat to finish this test.": "La charola ya se enfrió a temperatura ambiente. Desecha la charola usada para terminar esta prueba.",
  "The cooled foil boat has been discarded. Load fresh portions to repeat the comparison.": "Se desechó la charola fría. Coloca porciones nuevas para repetir la comparación.",
  "Accelerated heating: about 20 °C per real second. Plate limit: 300 °C. The display models sample temperature.": "Calentamiento acelerado: unos 20 °C por segundo real. Límite de la parrilla: 300 °C. La pantalla modela la temperatura de las muestras.",
  "Cooling with the heat switched off. Use tongs while the equipment is hot.": "Se está enfriando con la parrilla apagada. Usa las pinzas mientras el equipo esté caliente.",
  "Ready for disposal. Fresh portions are used if you repeat the test.": "Lista para desecharse. Si repites la prueba, se usan porciones nuevas.",
  // In water
  "Weigh 0.10 g": "Pesa 0.10 g",
  "Measure 50.0 mL water": "Mide 50.0 mL de agua",
  "Transfer to beaker": "Pasa al vaso de precipitados",
  "Stir with glass rod": "Agita con la varilla de vidrio",
  "Immerse conductivity probe": "Sumerge la sonda de conductividad",
  "Lift & rinse probe": "Levanta y enjuaga la sonda",
  "The balance reads 0.10 g of Unknown {n} in the weigh boat.": "La balanza marca 0.10 g de la muestra desconocida {n} en la navecilla de pesaje.",
  "The graduated cylinder contains 50.0 mL of deionized water, read at the bottom of the meniscus.": "La probeta graduada contiene 50.0 mL de agua desionizada, leídos en la parte inferior del menisco.",
  "The measured water and solid are transferred to the beaker. Stir to test solubility.": "El agua y el sólido medidos ya están en el vaso de precipitados. Agita para probar la solubilidad.",
  "Stirring the measured portion in deionized water...": "Agitando la porción medida en agua desionizada...",
  "{water} Liquid conductivity: high. The electrodes are immersed above any undissolved solid.": "{water} Conductividad del líquido: alta. Los electrodos están sumergidos por encima de cualquier sólido sin disolver.",
  "{water} Liquid conductivity: none. The electrodes are immersed above any undissolved solid.": "{water} Conductividad del líquido: nula. Los electrodos están sumergidos por encima de cualquier sólido sin disolver.",
  "The probe has been lifted and rinsed with deionized water. The beaker still contains the same mixture.": "La sonda se levantó y se enjuagó con agua desionizada. El vaso de precipitados todavía contiene la misma mezcla.",
  "Follow the preparation steps before testing the liquid. Fresh water and clean tools for every unknown.": "Sigue los pasos de preparación antes de probar el líquido. Usa agua nueva y material limpio para cada muestra desconocida.",
  "Qualitative conductivity scale: none, low, medium, high, very high. Deionized water alone has negligible conductivity here.": "Escala cualitativa de conductividad: nula, baja, media, alta, muy alta. Aquí el agua desionizada sola tiene una conductividad despreciable.",
  // In cyclohexane
  "Measure 5.0 mL cyclohexane": "Mide 5.0 mL de ciclohexano",
  "Add solvent & spatula-tip solid": "Agrega el disolvente y una punta de espátula de sólido",
  "Stir & start observation": "Agita e inicia la observación",
  "Advance to 5:00": "Adelanta a 5:00",
  "Repeat with fresh portion": "Repite con una porción nueva",
  "The graduated cylinder contains 5.0 mL of cyclohexane.": "La probeta graduada contiene 5.0 mL de ciclohexano.",
  "The solvent and a small spatula-tip portion of Unknown {n} are in the test tube. Stir to mix them.": "El disolvente y una pequeña porción de la muestra desconocida {n}, tomada con la punta de la espátula, están en el tubo de ensayo. Agita para mezclarlos.",
  "The mixture is stirred with a coffee stirrer. Observe five simulated minutes for dissolution.": "La mezcla se agita con un agitador de café. Observa durante cinco minutos simulados si se disuelve.",
  "30× time: five simulated minutes takes ten seconds. Cyclohexane is a nonpolar solvent; this station uses no heat.": "Tiempo a 30×: cinco minutos simulados duran diez segundos. El ciclohexano es un disolvente no polar; esta estación no usa calor.",
  "{observation} Observation after five simulated minutes.": "{observation} Observación después de cinco minutos simulados.",
  "Solvent observation time": "Tiempo de observación del disolvente",
  // About this simulation
  "About this simulation": "Acerca de esta simulación",
  "Investigate four representative solids using the six tests in the U3 & U4 Chemical Bonding lab. The unknowns remain unlabeled so you can use their properties as evidence. These are illustrative responses, not measurements of your classroom samples. Melting changes attractions between particles; it does not break the covalent bonds within intact molecules. Real substances have exceptions, so use several tests together.": "Investiga cuatro sólidos representativos con las seis pruebas del laboratorio de enlace químico de U3 y U4. Las muestras desconocidas no tienen etiqueta para que uses sus propiedades como evidencia. Son respuestas ilustrativas, no mediciones de las muestras de tu salón. Al fundirse un sólido cambian las atracciones entre partículas; no se rompen los enlaces covalentes dentro de las moléculas intactas. Las sustancias reales tienen excepciones, así que usa varias pruebas juntas.",
  "Heating and solvent observations use accelerated time. Lactose decomposes near its reported melting temperature, and iodine can sublime as it warms. The hot plate stops at 300 °C; a solid that remains unmelted may melt above this range. Real experiments require goggles, ventilation, and your teacher's chemical-handling instructions. Keep cyclohexane away from heat.": "Las observaciones de calentamiento y con disolventes usan tiempo acelerado. La lactosa se descompone cerca de su temperatura de fusión reportada, y el yodo puede sublimarse al calentarse. La parrilla se detiene en 300 °C; un sólido que no se funde podría fundirse por encima de este intervalo. Los experimentos reales requieren lentes de seguridad, ventilación y las instrucciones de tu maestro para manejar sustancias químicas. Mantén el ciclohexano lejos del calor.",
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
  // Lab check, question 1 (its title is the station name, Solid conductivity, above)
  "Press Touch probes to solid. What does the conductivity tester show for Unknown 2?": "Presiona Toca el sólido con las puntas. ¿Qué marca el conductímetro para la muestra desconocida 2?",
  "That is what Unknown 2 shows when it is dissolved in water. In a solid the ions are locked in place and cannot carry a current.": "Esa es la lectura de la muestra desconocida 2 cuando está disuelta en agua. En un sólido los iones están fijos en su lugar y no pueden conducir la corriente.",
  "That is the reading for a metal. Unknown 2 has no free electrons. Check which unknown you selected and read the tester after the probes touch.": "Esa es la lectura de un metal. La muestra desconocida 2 no tiene electrones libres. Revisa qué muestra desconocida elegiste y lee el conductímetro después de que las puntas toquen el sólido.",
  "{open} only means the test circuit is incomplete, because the probes are lifted. Press Touch probes to solid first.": "{open} solo significa que el circuito de prueba está incompleto, porque las puntas están levantadas. Primero presiona Toca el sólido con las puntas.",
  "The tester shows {solid2}. In an ionic solid the ions can only vibrate in place, so no charge moves. Unknown 1, a metal, shows {solid1} because its electrons move freely.": "El conductímetro marca {solid2}. En un sólido iónico los iones solo pueden vibrar en su lugar, así que no se mueve ninguna carga. La muestra desconocida 1, un metal, marca {solid1} porque sus electrones se mueven libremente.",
  // Lab check, question 2
  "Dissolving and conducting": "Disolverse y conducir",
  "Press the step button through Immerse conductivity probe. What happens to Unknown 3 in water, and what does the meter show?": "Presiona el botón de cada paso hasta Sumerge la sonda de conductividad. ¿Qué le pasa a la muestra desconocida 3 en agua y qué marca el conductímetro?",
  "It dissolves completely and the conductivity is {reading}": "Se disuelve por completo y la conductividad es {reading}",
  "It stays at the bottom and the conductivity is {reading}": "Se queda en el fondo y la conductividad es {reading}",
  "Only a small part dissolves and the conductivity is {reading}": "Solo se disuelve una pequeña parte y la conductividad es {reading}",
  "Dissolving does not always mean conducting. Only ions carry current in water. Read the meter after you immerse the probe.": "Disolverse no siempre significa conducir. En el agua solo los iones conducen la corriente. Lee el conductímetro después de sumergir la sonda.",
  "Watch the beaker after you stir. The pale granules dissolve completely and leave a clear, colorless solution.": "Observa el vaso de precipitados después de agitar. Los gránulos pálidos se disuelven por completo y dejan una solución transparente e incolora.",
  "That is what Unknown 4 does. Check that Unknown 3 is selected. Unknown 3 dissolves completely.": "Eso es lo que hace la muestra desconocida 4. Revisa que esté elegida la muestra desconocida 3. La muestra desconocida 3 se disuelve por completo.",
  "Unknown 3 dissolves as whole neutral molecules, so no ions form and the liquid conductivity is {liquid3}. Unknown 2 also dissolves completely, but it gives {liquid2} because it makes ions.": "La muestra desconocida 3 se disuelve como moléculas neutras completas, así que no se forman iones y la conductividad del líquido es {liquid3}. La muestra desconocida 2 también se disuelve por completo, pero da {liquid2} porque forma iones.",
  // Lab check, question 3
  "Melting at 300 °C": "Fusión a 300 °C",
  "Press Load all four portions, then Switch on hot plate. Wait until the plate reaches {plate} °C and read the At the bench line. Which unknown is still an unchanged solid?": "Presiona Coloca las cuatro porciones y luego Enciende la parrilla. Espera a que la parrilla llegue a {plate} °C y lee el texto de EN LA MESA. ¿Qué muestra desconocida sigue siendo un sólido sin cambios?",
  "Unknown {still}": "Muestra desconocida {still}",
  "Unknown {melted}": "Muestra desconocida {melted}",
  "Unknown {decomposed}": "Muestra desconocida {decomposed}",
  "Unknown {vaporized}": "Muestra desconocida {vaporized}",
  "Unknown {melted} melts near {tin} °C into a shiny liquid. That is below the {plate} °C limit of the plate.": "La muestra desconocida {melted} se funde cerca de {tin} °C y forma un líquido brillante. Eso está por debajo del límite de {plate} °C de la parrilla.",
  "Unknown {decomposed} softens and browns near {lactose} °C. It decomposes, so it does not stay unchanged.": "La muestra desconocida {decomposed} se ablanda y se pone café cerca de {lactose} °C. Se descompone, así que no queda sin cambios.",
  "Unknown {vaporized} melts near {iodine} °C and then vaporizes. It melts first, and it has the weakest attractions.": "La muestra desconocida {vaporized} se funde cerca de {iodine} °C y luego se vaporiza. Se funde primero, y tiene las atracciones más débiles.",
  "Only Unknown {still} is unchanged at {plate} °C. It is an ionic solid, so its strong ion-to-ion attractions take far more energy to break than the plate can supply. The others changed at {iodine}, {lactose} and {tin} °C.": "Solo la muestra desconocida {still} sigue sin cambios a {plate} °C. Es un sólido iónico, así que romper sus fuertes atracciones entre iones requiere mucha más energía de la que la parrilla puede dar. Las demás cambiaron a {iodine}, {lactose} y {tin} °C.",
  // Lab check, question 4
  "Like dissolves like": "Lo semejante disuelve a lo semejante",
  "Press the three step buttons, then Advance to 5:00. What happens to Unknown 4 in cyclohexane?": "Presiona los botones de los tres pasos y luego Adelanta a 5:00. ¿Qué le pasa a la muestra desconocida 4 en ciclohexano?",
  "The crystals dissolve and the liquid turns violet": "Los cristales se disuelven y el líquido se pone violeta",
  "The crystals stay at the bottom and the liquid stays clear": "Los cristales se quedan en el fondo y el líquido sigue transparente",
  "The crystals dissolve and the liquid stays clear": "Los cristales se disuelven y el líquido sigue transparente",
  "The crystals stay at the bottom and the liquid turns yellow-brown": "Los cristales se quedan en el fondo y el líquido se pone café amarillento",
  "That is what happens to Unknowns 2 and 3 in cyclohexane. Check that Unknown 4 is selected and that you advanced to 5:00.": "Eso es lo que les pasa a las muestras desconocidas 2 y 3 en ciclohexano. Revisa que esté elegida la muestra desconocida 4 y que hayas adelantado a 5:00.",
  "Look at the color of the liquid after five minutes. Something dissolved in it.": "Fíjate en el color del líquido después de cinco minutos. Algo se disolvió en él.",
  "That is how Unknown 4 looks in water, where only a little dissolves. Cyclohexane is a different solvent.": "Así se ve la muestra desconocida 4 en agua, donde solo se disuelve un poco. El ciclohexano es un disolvente distinto.",
  "Cyclohexane is nonpolar, and Unknown 4 is a nonpolar molecular solid, so it dissolves and gives a violet solution. In polar water only a small part dissolves.": "El ciclohexano es no polar, y la muestra desconocida 4 es un sólido molecular no polar, así que se disuelve y forma una solución violeta. En el agua, que es polar, solo se disuelve una pequeña parte.",
  // Lab check, question 5
  "Malleable or brittle": "Maleable o quebradizo",
  "Press Press with pestle. What does Unknown 1 do?": "Usa el botón Presiona con el pistilo. ¿Qué hace la muestra desconocida 1?",
  "It flattens into a thin piece": "Se aplana en una pieza delgada",
  "It fractures into smaller angular pieces": "Se fractura en pedazos angulosos más pequeños",
  "It crumbles into a finer powder": "Se desmorona en un polvo más fino",
  "Nothing happens, because metals are too hard": "No pasa nada, porque los metales son demasiado duros",
  "That is how Unknown 2, an ionic solid, behaves. Check which unknown is selected. A metal does not break.": "Así se comporta la muestra desconocida 2, un sólido iónico. Revisa qué muestra desconocida está elegida. Un metal no se rompe.",
  "That is how Unknown 3 behaves. Unknown 1 does not turn to powder.": "Así se comporta la muestra desconocida 3. La muestra desconocida 1 no se hace polvo.",
  "Metals are hard but not brittle. Wait for the pestle to finish pressing and read the At the bench line.": "Los metales son duros, pero no quebradizos. Espera a que el pistilo termine de presionar y lee el texto de EN LA MESA.",
  "Unknown 1 is malleable. In a metal the atoms slide past each other while the sea of electrons keeps holding them. In an ionic solid, sliding puts like charges together, so the crystal cracks.": "La muestra desconocida 1 es maleable. En un metal los átomos se deslizan unos sobre otros mientras el mar de electrones los sigue manteniendo unidos. En un sólido iónico, al deslizarse quedan juntas cargas del mismo signo, así que el cristal se agrieta."
}};
  if (i18n) {
    // configure() rewrites links to absolute URLs; the All activities link keeps its relative form, with ?lang=es in Spanish.
    var back = root.querySelector('.zsa-footer a[href="../"]'), backHref = back && back.getAttribute("href");
    i18n.configure(copy);
    if (back) back.setAttribute("href", i18n.lang === "es" ? backHref + "?lang=es" : backHref);
  }
  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's model (model.js): the tester and
  // meter words ({solid2}, {liquid2}), the water results ({water3}: a sentence below with the meter reading), which
  // unknown is still solid at the plate limit ({still}) and the temperatures ({plate}, {tin}, {lactose}, {iodine}).
  // setup is {sample, station}: the unknown and the station the lab's buttons select, with a fresh portion.
  // The question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, CHLC).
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
    // What a solid does in water, with the meter reading: all for a sample that dissolves, none for one that does not,
    // and part for the one that only partly dissolves.
    water: {
      all: "It dissolves completely and the conductivity is {reading}",
      none: "It stays at the bottom and the conductivity is {reading}",
      part: "Only a small part dissolves and the conductivity is {reading}"
    },
    questions: [
      {id: "solid", title: "Solid conductivity", setup: {sample: 2, station: "solid"},
        question: "Press Touch probes to solid. What does the conductivity tester show for Unknown 2?",
        choices: [["right", "{solid2}", null], ["high", "{liquid2}", "high"], ["veryHigh", "{solid1}", "veryHigh"], ["open", "{open}", "open"]],
        feedback: {
          high: "That is what Unknown 2 shows when it is dissolved in water. In a solid the ions are locked in place and cannot carry a current.",
          veryHigh: "That is the reading for a metal. Unknown 2 has no free electrons. Check which unknown you selected and read the tester after the probes touch.",
          open: "{open} only means the test circuit is incomplete, because the probes are lifted. Press Touch probes to solid first."
        },
        explanation: "The tester shows {solid2}. In an ionic solid the ions can only vibrate in place, so no charge moves. Unknown 1, a metal, shows {solid1} because its electrons move freely."},
      {id: "water", title: "Dissolving and conducting", setup: {sample: 3, station: "water"},
        question: "Press the step button through Immerse conductivity probe. What happens to Unknown 3 in water, and what does the meter show?",
        choices: [["right", "{water3}", null], ["ions", "{water2}", "ions"], ["stays", "{water1}", "stays"], ["part", "{part4}", "part"]],
        feedback: {
          ions: "Dissolving does not always mean conducting. Only ions carry current in water. Read the meter after you immerse the probe.",
          stays: "Watch the beaker after you stir. The pale granules dissolve completely and leave a clear, colorless solution.",
          part: "That is what Unknown 4 does. Check that Unknown 3 is selected. Unknown 3 dissolves completely."
        },
        explanation: "Unknown 3 dissolves as whole neutral molecules, so no ions form and the liquid conductivity is {liquid3}. Unknown 2 also dissolves completely, but it gives {liquid2} because it makes ions."},
      {id: "melt", title: "Melting at 300 °C", setup: {sample: 1, station: "melting"},
        question: "Press Load all four portions, then Switch on hot plate. Wait until the plate reaches {plate} °C and read the At the bench line. Which unknown is still an unchanged solid?",
        choices: [["right", "Unknown {still}", null], ["one", "Unknown {melted}", "one"], ["three", "Unknown {decomposed}", "three"], ["four", "Unknown {vaporized}", "four"]],
        feedback: {
          one: "Unknown {melted} melts near {tin} °C into a shiny liquid. That is below the {plate} °C limit of the plate.",
          three: "Unknown {decomposed} softens and browns near {lactose} °C. It decomposes, so it does not stay unchanged.",
          four: "Unknown {vaporized} melts near {iodine} °C and then vaporizes. It melts first, and it has the weakest attractions."
        },
        explanation: "Only Unknown {still} is unchanged at {plate} °C. It is an ionic solid, so its strong ion-to-ion attractions take far more energy to break than the plate can supply. The others changed at {iodine}, {lactose} and {tin} °C."},
      {id: "solvent", title: "Like dissolves like", setup: {sample: 4, station: "cyclohexane"},
        question: "Press the three step buttons, then Advance to 5:00. What happens to Unknown 4 in cyclohexane?",
        choices: [["right", "The crystals dissolve and the liquid turns violet", null],
          ["stays", "The crystals stay at the bottom and the liquid stays clear", "stays"],
          ["clear", "The crystals dissolve and the liquid stays clear", "clear"],
          ["water", "The crystals stay at the bottom and the liquid turns yellow-brown", "water"]],
        feedback: {
          stays: "That is what happens to Unknowns 2 and 3 in cyclohexane. Check that Unknown 4 is selected and that you advanced to 5:00.",
          clear: "Look at the color of the liquid after five minutes. Something dissolved in it.",
          water: "That is how Unknown 4 looks in water, where only a little dissolves. Cyclohexane is a different solvent."
        },
        explanation: "Cyclohexane is nonpolar, and Unknown 4 is a nonpolar molecular solid, so it dissolves and gives a violet solution. In polar water only a small part dissolves."},
      {id: "press", title: "Malleable or brittle", setup: {sample: 1, station: "malleability"},
        question: "Press Press with pestle. What does Unknown 1 do?",
        choices: [["right", "It flattens into a thin piece", null], ["fracture", "It fractures into smaller angular pieces", "fracture"],
          ["crumble", "It crumbles into a finer powder", "crumble"], ["nothing", "Nothing happens, because metals are too hard", "nothing"]],
        feedback: {
          fracture: "That is how Unknown 2, an ionic solid, behaves. Check which unknown is selected. A metal does not break.",
          crumble: "That is how Unknown 3 behaves. Unknown 1 does not turn to powder.",
          nothing: "Metals are hard but not brittle. Wait for the pestle to finish pressing and read the At the bench line."
        },
        explanation: "Unknown 1 is malleable. In a metal the atoms slide past each other while the sea of electrons keeps holding them. In an ionic solid, sliding puts like charges together, so the crystal cracks."}
    ]
  };
  // The page language is set when the page loads (the EN / ES links reload it), so the check is localized once here.
  // Ids, setups, choice values and feedback keys stay as they are. text() also localizes the model's tester and meter
  // words for labcheck.js.
  var text = function (value) { return i18n ? i18n.text(value) : value; };
  // A label that is only a slot, such as "{solid2}", has nothing to translate.
  var label = function (value) { return /[A-Za-z]{2}/.test(value.replace(/\{\w+\}/g, "")) ? text(value) : value; };
  var labels = {}, water = {};
  Object.keys(check.labels).forEach(function (k) { labels[k] = text(check.labels[k]); });
  Object.keys(check.water).forEach(function (k) { water[k] = text(check.water[k]); });
  var localized = {labels: labels, water: water, questions: check.questions.map(function (q) {
    var feedback = {};
    Object.keys(q.feedback).forEach(function (k) { feedback[k] = text(q.feedback[k]); });
    return {id: q.id, title: text(q.title), setup: q.setup, question: text(q.question),
      choices: q.choices.map(function (c) { return [c[0], label(c[1]), c[2]]; }), feedback: feedback, explanation: text(q.explanation)};
  })};
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: localized, text: text}); });
}());
