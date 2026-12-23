(function () {
  "use strict";
  // Equipotential & Electric Field Mapping: every English string with its Mexican Spanish translation, for
  // ../shared/zsa-i18n.js. English is the default and the fallback. Symbols, numbers, units and decimal points
  // stay exactly as written.
  var copy = {title:"Equipotential & Electric Field Mapping", es:{
  // Header, instructions and share
  "Equipotential & Electric Field Mapping": "Líneas equipotenciales y mapeo de campos eléctricos",
  "ZornScience home": "Inicio de ZornScience",
  "Activity links": "Enlaces de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Close instructions": "Cerrar instrucciones",
  "Share the activity. Each link opens a fresh field map.": "Comparte la actividad. Cada enlace abre un mapa del campo desde cero.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "More share options": "Más opciones para compartir",
  "Link copied.": "Enlace copiado.",
  "Link selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Enlace seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo.",
  "Share options opened.": "Se abrieron las opciones para compartir.",
  "Use Copy link or email instead.": "Usa Copiar enlace o el correo electrónico.",
  "Explore electric potential and electric fields with movable charges and a virtual probe.": "Explora el potencial eléctrico y los campos eléctricos con cargas que puedes mover y una punta virtual.",
  "Map the invisible": "Mapeo de lo invisible",
  "Start with an optional exploration in {strong}, or build your own arrangement. Predict what will happen before selecting Reveal & explain.": "Empieza con una exploración opcional en {strong} o arma tu propio acomodo. Predice qué va a pasar antes de seleccionar Revelar y explicar.",
  "Drag a positive or negative charge from the tray onto the paper, or press its Add button. Move charges to change the field.": "Arrastra una carga positiva o negativa de la charola al papel, o presiona su botón para agregarla. Mueve las cargas para cambiar el campo.",
  "Drag the red probe tip across the grid. The voltmeter reads electric potential relative to infinity. Click the grid to move the probe there.": "Arrastra la punta roja por la cuadrícula. El voltímetro mide el potencial eléctrico respecto al infinito. Haz clic en la cuadrícula para mover la punta ahí.",
  "Turn on equipotentials to reveal equal-voltage contours. The dashed probe contour follows the probe’s present voltage; move along it and compare voltage readings. The gold arrow points toward decreasing potential and is perpendicular to the contour. Electric field arrows point in the direction a positive test charge would accelerate.": "Activa las líneas equipotenciales para ver las curvas de igual voltaje. La curva discontinua de la punta sigue el voltaje actual de la punta; muévete a lo largo de ella y compara las lecturas de voltaje. La flecha dorada apunta hacia donde disminuye el potencial y es perpendicular a la curva. Las flechas del campo eléctrico apuntan en la dirección en que se aceleraría una carga de prueba positiva.",
  "Compare a single charge, a dipole and like charges. Select a charge to change its strength or remove it.": "Compara una sola carga, un dipolo y cargas iguales. Selecciona una carga para cambiar su intensidad o quitarla.",
  "Tap anywhere on the grid to place the probe. You can add charges with the tray buttons instead of dragging.": "Toca cualquier lugar de la cuadrícula para colocar la punta. Puedes agregar cargas con los botones de la charola en vez de arrastrarlas.",
  "Keyboard: Tab to a charge or the probe, then use arrow keys to move it. Hold Shift for larger steps. Delete removes a selected charge.": "Teclado: usa Tab para llegar a una carga o a la punta y luego muévela con las flechas. Mantén presionada Shift para dar pasos más grandes. Supr quita la carga seleccionada.",
  "This is an ideal point-charge sandbox, styled after a conductive-paper lab. It uses V = Σkq/r and E = Σkq r̂/r² in a plane through three-dimensional space. It does not solve a conductive sheet or fixed-voltage electrodes. Values within 1.2 cm of a charge are hidden; the point-charge model is singular there. Nothing is recorded.": "Este es un simulador ideal de cargas puntuales, con el estilo de un laboratorio de papel conductor. Usa V = Σkq/r y E = Σkq r̂/r² en un plano dentro del espacio tridimensional. No resuelve una hoja conductora ni electrodos de voltaje fijo. Los valores a menos de 1.2 cm de una carga se ocultan; ahí el modelo de carga puntual es singular. No se registra nada.",
  // Explorations
  "Explore a question": "Explora una pregunta",
  "Choose an exploration": "Elige una exploración",
  "Free exploration": "Exploración libre",
  "1 · Distance and field strength": "1 · Distancia e intensidad del campo",
  "2 · Along an equipotential": "2 · A lo largo de una línea equipotencial",
  "3 · Zero voltage, nonzero field?": "3 · ¿Voltaje cero, campo distinto de cero?",
  "4 · Zero field, nonzero voltage?": "4 · ¿Campo cero, voltaje distinto de cero?",
  "Reveal & explain": "Revelar y explicar",
  "Predict: what happens to voltage and field strength as you move closer to a positive charge?": "Predice: ¿qué pasa con el voltaje y la intensidad del campo cuando te acercas a una carga positiva?",
  "Move the probe toward and away from the charge. Compare V and V/m before revealing the map.": "Acerca y aleja la punta de la carga. Compara V y V/m antes de revelar el mapa.",
  "For one point charge, V varies as 1/r and field strength as 1/r². Halving distance doubles voltage and quadruples field strength. With equal voltage steps, contours get closer together where the field is stronger.": "Para una carga puntual, V varía como 1/r y la intensidad del campo como 1/r². Si la distancia se reduce a la mitad, el voltaje se duplica y la intensidad del campo se cuadruplica. Con pasos de voltaje iguales, las curvas quedan más juntas donde el campo es más intenso.",
  "Predict: does the voltage change when you move around a charge at a constant distance?": "Predice: ¿cambia el voltaje cuando te mueves alrededor de una carga a una distancia constante?",
  "Select Reveal, then move around the charge while keeping about 15 cm away. Keep the dashed contour at the same radius.": "Selecciona Revelar y luego muévete alrededor de la carga a unos 15 cm de distancia. Mantén la curva discontinua en el mismo radio.",
  "An equipotential joins equal voltages. The field crosses it at right angles, toward lower V. Moving a test charge along an equipotential changes no electric potential energy: ΔU = qΔV = 0.": "Una línea equipotencial une puntos de igual voltaje. El campo la cruza en ángulo recto, hacia el V menor. Mover una carga de prueba a lo largo de una línea equipotencial no cambia su energía potencial eléctrica: ΔU = qΔV = 0.",
  "Predict: if the voltmeter reads zero between opposite charges, must the electric field also be zero?": "Predice: si el voltímetro marca cero entre cargas opuestas, ¿el campo eléctrico también tiene que ser cero?",
  "Read the meter at the midpoint. Reveal the arrows, then move the probe up and down the center line.": "Lee el medidor en el punto medio. Revela las flechas y luego mueve la punta hacia arriba y hacia abajo por la línea central.",
  "Equal and opposite potentials cancel on the center line. Their electric fields do not: horizontal components reinforce from + toward −. V = 0 does not imply E = 0.": "En la línea central, los potenciales iguales y opuestos se cancelan. Sus campos eléctricos no: las componentes horizontales se refuerzan de + hacia −. V = 0 no implica E = 0.",
  "Predict: what are the voltage and electric field halfway between two equal positive charges?": "Predice: ¿cuáles son el voltaje y el campo eléctrico a la mitad entre dos cargas positivas iguales?",
  "Compare the midpoint with points slightly to its left and right. Reveal the field, then return to the midpoint.": "Compara el punto medio con puntos un poco a su izquierda y a su derecha. Revela el campo y luego regresa al punto medio.",
  "At the midpoint the electric fields cancel, so there is no field arrow. The positive potentials add. E = 0 does not imply V = 0.": "En el punto medio los campos eléctricos se cancelan, así que no hay flecha de campo. Los potenciales positivos se suman. E = 0 no implica V = 0.",
  // Charge tray and controls
  "Charge tray": "Charola de cargas",
  "Positive": "Positiva",
  "Negative": "Negativa",
  "Positive +0.10 nC, add charge": "Positiva +0.10 nC, agregar carga",
  "Negative −0.10 nC, add charge": "Negativa −0.10 nC, agregar carga",
  "Drag onto the grid or click to add.": "Arrastra a la cuadrícula o haz clic para agregar.",
  "Arrange the charges": "Acomodo de las cargas",
  "Configuration": "Configuración",
  "Dipole (+ / −)": "Dipolo (+ / −)",
  "Single positive charge": "Una carga positiva",
  "Like charges (+ / +)": "Cargas iguales (+ / +)",
  "Quadrupole": "Cuadrupolo",
  "Empty grid": "Cuadrícula vacía",
  "Selected charge": "Carga seleccionada",
  "None": "Ninguna",
  "Remove selected": "Quitar la seleccionada",
  "Show on the grid": "Mostrar en la cuadrícula",
  "Field arrow at probe": "Flecha del campo en la punta",
  "Equipotential through probe": "Línea equipotencial por la punta",
  "Equipotential lines": "Líneas equipotenciales",
  "Field arrows across grid": "Flechas del campo en toda la cuadrícula",
  "Potential color map": "Mapa de color del potencial",
  "Contour spacing": "Separación entre curvas",
  "Equal voltage steps. Closer lines mean a stronger field. Map shows −40 to +40 V.": "Pasos de voltaje iguales. Las líneas más juntas indican un campo más intenso. El mapa muestra de −40 a +40 V.",
  "Reset lab": "Reiniciar laboratorio",
  // Workbench and meter
  "Electric field workbench": "Mesa de trabajo del campo eléctrico",
  "Electric field mapping": "Mapeo de campos eléctricos",
  "POINT-CHARGE SANDBOX": "SIMULADOR DE CARGAS PUNTUALES",
  "CONDUCTIVE-PAPER STYLE GRID": "CUADRÍCULA ESTILO PAPEL CONDUCTOR",
  "Mapping grid": "Cuadrícula de mapeo",
  "Live electric potential contours and electric field arrows": "Curvas del potencial eléctrico y flechas del campo eléctrico en vivo",
  "Voltage probe. Use arrow keys to move.": "Punta del voltímetro. Usa las flechas para moverla.",
  "Drag the probe tip": "Arrastra la punta",
  "Gold arrow: field direction at the probe, toward lower voltage. Dashed line: probe’s voltage.": "Flecha dorada: dirección del campo en la punta, hacia el menor voltaje. Línea discontinua: voltaje de la punta.",
  "Positive potential": "Potencial positivo",
  "Negative potential": "Potencial negativo",
  "5 cm grid": "Cuadrícula de 5 cm",
  "DIGITAL VOLTMETER": "VOLTÍMETRO DIGITAL",
  "Move the red probe": "Mueve la punta roja",
  "Reference: V = 0 at infinity": "Referencia: V = 0 en el infinito",
  "∞   REFERENCE": "∞   REFERENCIA",
  "Drag a charge or the red probe to explore.": "Arrastra una carga o la punta roja para explorar.",
  "About the model": "Acerca del modelo",
  "Equipotentials are computed from the summed Coulomb potentials; field arrows show the negative gradient of potential. Red indicates positive potential, blue negative, and white zero. The gold probe arrow shows direction only. Grid arrows use a compressed length scale so weak fields remain visible; use the numerical V/m readout to compare strength. The dashed contour is recalculated at the current probe voltage, not saved. Zero field means there is no preferred direction at that point. The probe does not disturb the charges. The voltmeter has an ideal reference at infinity. Physical thumbtacks on conductive paper instead set electrode voltages and produce a two-dimensional conduction problem.": "Las líneas equipotenciales se calculan con la suma de los potenciales de Coulomb; las flechas del campo muestran el gradiente negativo del potencial. El rojo indica potencial positivo, el azul negativo y el blanco cero. La flecha dorada de la punta solo muestra la dirección. Las flechas de la cuadrícula usan una escala de longitud comprimida para que los campos débiles sigan visibles; usa la lectura numérica en V/m para comparar la intensidad. La curva discontinua se recalcula con el voltaje actual de la punta y no se guarda. Un campo cero significa que en ese punto no hay una dirección preferida. La punta no altera las cargas. El voltímetro tiene una referencia ideal en el infinito. En un laboratorio real, las tachuelas sobre papel conductor fijan los voltajes de los electrodos y producen un problema de conducción bidimensional.",
  "ZornScience · Equipotential & Electric Field Mapping": "ZornScience · Líneas equipotenciales y mapeo de campos eléctricos",
  "All activities": "Todas las actividades",
  // Readouts, spoken descriptions and messages
  "Positive charge {q} nanocoulombs at {x}, {y} centimeters. Use arrow keys to move.": "Carga positiva de {q} nanocoulombs en {x}, {y} centímetros. Usa las flechas para moverla.",
  "Negative charge {q} nanocoulombs at {x}, {y} centimeters. Use arrow keys to move.": "Carga negativa de {q} nanocoulombs en {x}, {y} centímetros. Usa las flechas para moverla.",
  "Too close to a point charge": "Demasiado cerca de una carga puntual",
  "Electric field: {e} V/m": "Campo eléctrico: {e} V/m",
  "Compare both readouts, then reveal the explanation.": "Compara las dos lecturas y luego revela la explicación.",
  "Too close: move the probe away to measure.": "Demasiado cerca: aleja la punta para medir.",
  "Near-zero voltage can still have a nonzero electric field.": "Un voltaje casi cero todavía puede tener un campo eléctrico distinto de cero.",
  "Zero field here, but the electric potential is not zero.": "Aquí el campo es cero, pero el potencial eléctrico no es cero.",
  "Voltage probe, too close to a charge. Use arrow keys to move.": "Punta del voltímetro, demasiado cerca de una carga. Usa las flechas para moverla.",
  "Voltage probe, {v} volts. Use arrow keys to move.": "Punta del voltímetro, {v} volts. Usa las flechas para moverla.",
  "The grid holds up to 12 charges. Remove one to add another.": "La cuadrícula admite hasta 12 cargas. Quita una para agregar otra.",
  "Positive charge added. Drag it to arrange your field.": "Se agregó una carga positiva. Arrástrala para acomodar tu campo.",
  "Negative charge added. Drag it to arrange your field.": "Se agregó una carga negativa. Arrástrala para acomodar tu campo.",
  "Charge removed.": "Se quitó la carga.",
  "Move the probe away from the charge to read voltage.": "Aleja la punta de la carga para leer el voltaje.",
  "Probe reads {v} V.": "La punta marca {v} V.",
  "Configuration changed.": "Cambió la configuración.",
  "Lab reset to a dipole.": "El laboratorio se reinició con un dipolo.",
  "Predict first, explore with the probe, then reveal the explanation.": "Primero predice, explora con la punta y luego revela la explicación.",
  "Map revealed. Keep moving the probe to test the explanation.": "Mapa revelado. Sigue moviendo la punta para poner a prueba la explicación.",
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
  // Lab check, questions and feedback
  "Closer to a charge": "Más cerca de una carga",
  "The probe starts 20 cm from a +0.10 nC charge. Select the probe, then press Shift + Left Arrow 5 times to move it to x = 40.0 cm. What does the voltmeter read?": "La punta empieza a 20 cm de una carga de +0.10 nC. Selecciona la punta y luego presiona Shift + flecha izquierda 5 veces para moverla a x = 40.0 cm. ¿Qué marca el voltímetro?",
  "Voltage depends on 1/r, not 1/r². The 1/r² rule is for the field. Halving the distance doubles the voltage.": "El voltaje depende de 1/r, no de 1/r². La regla de 1/r² es para el campo. Si la distancia se reduce a la mitad, el voltaje se duplica.",
  "Closer to a positive charge means a higher voltage, not a lower one. Compare the voltmeter before and after you move the probe.": "Más cerca de una carga positiva, el voltaje es mayor, no menor. Compara el voltímetro antes y después de mover la punta.",
  "That is the reading at the start. Move the probe first, then read the voltmeter again.": "Esa es la lectura del inicio. Primero mueve la punta y luego vuelve a leer el voltímetro.",
  "Voltage from a point charge depends on 1/r. At 20 cm the voltmeter reads {start} V. At 10 cm it reads {right} V, twice as much.": "El voltaje de una carga puntual depende de 1/r. A 20 cm, el voltímetro marca {start} V. A 10 cm marca {right} V, el doble.",
  "The field weakens faster": "El campo se debilita más rápido",
  "The probe starts 10 cm from a +0.10 nC charge. Select the probe, then press Shift + Right Arrow 5 times to move it to x = 50.0 cm. What does the electric field readout show?": "La punta empieza a 10 cm de una carga de +0.10 nC. Selecciona la punta y luego presiona Shift + flecha derecha 5 veces para moverla a x = 50.0 cm. ¿Qué marca la lectura del campo eléctrico?",
  "That would be right if the field depended on 1/r. It depends on 1/r², so doubling the distance does more than halve it.": "Eso sería correcto si el campo dependiera de 1/r. Depende de 1/r², así que duplicar la distancia lo reduce a menos de la mitad.",
  "That is the reading at the start. Move the probe to x = 50.0 cm first, then read the Electric field line.": "Esa es la lectura del inicio. Primero mueve la punta a x = 50.0 cm y luego lee la línea Campo eléctrico.",
  "The field gets weaker as you move away from a charge. Check whether your reading went up or down.": "El campo se debilita cuando te alejas de una carga. Revisa si tu lectura subió o bajó.",
  "The field depends on 1/r². Doubling the distance cuts it to one quarter, from {same} V/m to {right} V/m. The voltage only falls to half, from {vNear} V to {vFar} V.": "El campo depende de 1/r². Al duplicar la distancia, baja a la cuarta parte, de {same} V/m a {right} V/m. El voltaje solo baja a la mitad, de {vNear} V a {vFar} V.",
  "Zero voltage, but not zero field": "Voltaje cero, pero campo distinto de cero",
  "A +0.10 nC charge is at x = 20.0 cm and a −0.10 nC charge at x = 40.0 cm. Select the probe, then press Shift + Up Arrow 4 times to move it to the midpoint, x = 30.0 cm, y = 20.0 cm. What does the electric field readout show?": "Hay una carga de +0.10 nC en x = 20.0 cm y una de −0.10 nC en x = 40.0 cm. Selecciona la punta y luego presiona Shift + flecha arriba 4 veces para moverla al punto medio, x = 30.0 cm, y = 20.0 cm. ¿Qué marca la lectura del campo eléctrico?",
  "The voltage is zero at the midpoint, but the field is not. Voltage and field are different quantities. Read the Electric field line.": "El voltaje es cero en el punto medio, pero el campo no. El voltaje y el campo son magnitudes distintas. Lee la línea Campo eléctrico.",
  "That is the field from one charge. The other charge adds to it, because both fields point from + toward −.": "Ese es el campo de una sola carga. La otra carga se suma, porque los dos campos apuntan de + hacia −.",
  "That number is the voltage one charge makes at the midpoint. The field is a different quantity. Read the Electric field line.": "Ese número es el voltaje que produce una carga en el punto medio. El campo es una magnitud distinta. Lee la línea Campo eléctrico.",
  "The two voltages cancel, +{volt} V and −{volt} V, so the voltmeter reads {v} V. The fields do not cancel. Both point from + toward −, so they add: {one} + {one} = {right} V/m.": "Los dos voltajes se cancelan, +{volt} V y −{volt} V, así que el voltímetro marca {v} V. Los campos no se cancelan. Los dos apuntan de + hacia −, así que se suman: {one} + {one} = {right} V/m.",
  "Zero field, but not zero voltage": "Campo cero, pero voltaje distinto de cero",
  "Two +0.10 nC charges are at x = 20.0 cm and x = 40.0 cm. Select the probe, then press Shift + Up Arrow 4 times to move it to the midpoint, x = 30.0 cm, y = 20.0 cm. What does the voltmeter read?": "Hay dos cargas de +0.10 nC en x = 20.0 cm y x = 40.0 cm. Selecciona la punta y luego presiona Shift + flecha arriba 4 veces para moverla al punto medio, x = 30.0 cm, y = 20.0 cm. ¿Qué marca el voltímetro?",
  "The field is zero at the midpoint, but the voltage is not. Both charges are positive, so their voltages add.": "El campo es cero en el punto medio, pero el voltaje no. Las dos cargas son positivas, así que sus voltajes se suman.",
  "That is the voltage from one charge. The other charge adds to it.": "Ese es el voltaje de una sola carga. La otra carga se suma.",
  "That uses 20 cm, the distance between the charges. Each charge is only 10 cm from the midpoint.": "Eso usa 20 cm, la distancia entre las cargas. Cada carga está a solo 10 cm del punto medio.",
  "The fields are equal and opposite, so the field readout is {e} V/m. Voltage has no direction. Each charge adds {one} V, so the total is {right} V.": "Los campos son iguales y opuestos, así que la lectura del campo es {e} V/m. El voltaje no tiene dirección. Cada carga suma {one} V, así que el total es {right} V.",
  "Around a charge": "Alrededor de una carga",
  "The probe starts 14 cm to the right of a +0.10 nC charge. Select the probe, then press Shift + Left Arrow 7 times and Shift + Up Arrow 7 times to move it to x = 30.0 cm, y = 34.0 cm. What does the voltmeter read?": "La punta empieza 14 cm a la derecha de una carga de +0.10 nC. Selecciona la punta y luego presiona Shift + flecha izquierda 7 veces y Shift + flecha arriba 7 veces para moverla a x = 30.0 cm, y = 34.0 cm. ¿Qué marca el voltímetro?",
  "Voltage does not depend on the direction from the charge. Read the voltmeter at the new position.": "El voltaje no depende de la dirección respecto a la carga. Lee el voltímetro en la nueva posición.",
  "That uses the 28 cm the probe traveled. Voltage depends on the distance from the charge, not on the path.": "Eso usa los 28 cm que recorrió la punta. El voltaje depende de la distancia a la carga, no del camino.",
  "That uses the straight line between the two probe positions. Use the distance from the probe to the charge.": "Eso usa la línea recta entre las dos posiciones de la punta. Usa la distancia de la punta a la carga.",
  "Both points are {d} cm from the charge, and voltage depends only on that distance, so the voltmeter still reads {right} V. All points {d} cm from a single charge are on one equipotential circle.": "Los dos puntos están a {d} cm de la carga, y el voltaje solo depende de esa distancia, así que el voltímetro sigue marcando {right} V. Todos los puntos a {d} cm de una sola carga están en un mismo círculo equipotencial."
}};
  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (model.js sample and
  // format), so no reading is written here. setup is the starting setup and where the probe starts, in the position
  // readout's centimeters ({preset, probe: {x, y}}). The question ids and titles are also the completion code's stat
  // keys and labels (ELC).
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
      {id: "closer", title: "Closer to a charge", setup: {preset: "single", probe: {x: 50, y: 20}},
        question: "The probe starts 20 cm from a +0.10 nC charge. Select the probe, then press Shift + Left Arrow 5 times to move it to x = 40.0 cm. What does the voltmeter read?",
        choices: [["right", "{right} V", null], ["squared", "{squared} V", "squared"], ["falls", "{falls} V", "falls"], ["same", "{start} V", "same"]],
        feedback: {
          squared: "Voltage depends on 1/r, not 1/r². The 1/r² rule is for the field. Halving the distance doubles the voltage.",
          falls: "Closer to a positive charge means a higher voltage, not a lower one. Compare the voltmeter before and after you move the probe.",
          same: "That is the reading at the start. Move the probe first, then read the voltmeter again."
        },
        explanation: "Voltage from a point charge depends on 1/r. At 20 cm the voltmeter reads {start} V. At 10 cm it reads {right} V, twice as much."},
      {id: "field", title: "The field weakens faster", setup: {preset: "single", probe: {x: 40, y: 20}},
        question: "The probe starts 10 cm from a +0.10 nC charge. Select the probe, then press Shift + Right Arrow 5 times to move it to x = 50.0 cm. What does the electric field readout show?",
        choices: [["right", "{right} V/m", null], ["half", "{half} V/m", "half"], ["same", "{same} V/m", "same"], ["grows", "{grows} V/m", "grows"]],
        feedback: {
          half: "That would be right if the field depended on 1/r. It depends on 1/r², so doubling the distance does more than halve it.",
          same: "That is the reading at the start. Move the probe to x = 50.0 cm first, then read the Electric field line.",
          grows: "The field gets weaker as you move away from a charge. Check whether your reading went up or down."
        },
        explanation: "The field depends on 1/r². Doubling the distance cuts it to one quarter, from {same} V/m to {right} V/m. The voltage only falls to half, from {vNear} V to {vFar} V."},
      {id: "dipole", title: "Zero voltage, but not zero field", setup: {preset: "dipole", probe: {x: 30, y: 12}},
        question: "A +0.10 nC charge is at x = 20.0 cm and a −0.10 nC charge at x = 40.0 cm. Select the probe, then press Shift + Up Arrow 4 times to move it to the midpoint, x = 30.0 cm, y = 20.0 cm. What does the electric field readout show?",
        choices: [["right", "{right} V/m", null], ["zero", "{zero} V/m", "zero"], ["one", "{one} V/m", "one"], ["volt", "{volt} V/m", "volt"]],
        feedback: {
          zero: "The voltage is zero at the midpoint, but the field is not. Voltage and field are different quantities. Read the Electric field line.",
          one: "That is the field from one charge. The other charge adds to it, because both fields point from + toward −.",
          volt: "That number is the voltage one charge makes at the midpoint. The field is a different quantity. Read the Electric field line."
        },
        explanation: "The two voltages cancel, +{volt} V and −{volt} V, so the voltmeter reads {v} V. The fields do not cancel. Both point from + toward −, so they add: {one} + {one} = {right} V/m."},
      {id: "like", title: "Zero field, but not zero voltage", setup: {preset: "like", probe: {x: 30, y: 12}},
        question: "Two +0.10 nC charges are at x = 20.0 cm and x = 40.0 cm. Select the probe, then press Shift + Up Arrow 4 times to move it to the midpoint, x = 30.0 cm, y = 20.0 cm. What does the voltmeter read?",
        choices: [["right", "{right} V", null], ["zero", "{zero} V", "zero"], ["one", "{one} V", "one"], ["twenty", "{twenty} V", "twenty"]],
        feedback: {
          zero: "The field is zero at the midpoint, but the voltage is not. Both charges are positive, so their voltages add.",
          one: "That is the voltage from one charge. The other charge adds to it.",
          twenty: "That uses 20 cm, the distance between the charges. Each charge is only 10 cm from the midpoint."
        },
        explanation: "The fields are equal and opposite, so the field readout is {e} V/m. Voltage has no direction. Each charge adds {one} V, so the total is {right} V."},
      {id: "around", title: "Around a charge", setup: {preset: "single", probe: {x: 44, y: 20}},
        question: "The probe starts 14 cm to the right of a +0.10 nC charge. Select the probe, then press Shift + Left Arrow 7 times and Shift + Up Arrow 7 times to move it to x = 30.0 cm, y = 34.0 cm. What does the voltmeter read?",
        choices: [["right", "{right} V", null], ["zero", "{zero} V", "zero"], ["path", "{path} V", "path"], ["straight", "{straight} V", "straight"]],
        feedback: {
          zero: "Voltage does not depend on the direction from the charge. Read the voltmeter at the new position.",
          path: "That uses the 28 cm the probe traveled. Voltage depends on the distance from the charge, not on the path.",
          straight: "That uses the straight line between the two probe positions. Use the distance from the probe to the charge."
        },
        explanation: "Both points are {d} cm from the charge, and voltage depends only on that distance, so the voltmeter still reads {right} V. All points {d} cm from a single charge are on one equipotential circle."}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="equipotential-lab"]');
  if (!root) return;
  // The Lab check questions (labcheck.js) reach the page through this event.
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  i18n.configure(copy);
  // The opening instruction holds the bold section name inside one sentence. Rebuild it from one full template,
  // so Spanish keeps its own word order around that name.
  var intro = root.querySelector("#zsa-th-instructions > p"), strong = intro && intro.querySelector("strong");
  if (i18n.lang === "es" && strong) {
    var parts = i18n.text("Start with an optional exploration in {strong}, or build your own arrangement. Predict what will happen before selecting Reveal & explain.").split("{strong}");
    intro.replaceChildren(document.createTextNode(parts[0]), strong, document.createTextNode(parts[1] || ""));
  }
}());
