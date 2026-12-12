(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html and lab.js exactly (a unit test checks both ways).
  // Terms follow the Style Kit glossary and the live Spanish lessons Segunda ley de Newton, Fuerza neta, Diagramas de
  // cuerpo libre and Masa y peso, and Física 1 2.6 Fuerza gravitacional: velocidad (with its direction), rapidez (its
  // size), aceleración, fuerza normal, peso, fuerza neta, diagrama de cuerpo libre, báscula, peso aparente, hacia
  // arriba, hacia abajo, en reposo. Velocity and speed stay apart: "speeds up" is aumenta su rapidez and "steady speed"
  // is rapidez constante, as in the Physics Graphing Lab. The scale's number is the lectura de la báscula; the words
  // peso aparente come only at the end, after the reading is understood. New wording (elevador, recorrido, lectura de
  // la báscula, tabla de comparación) is in SPANISH_TERMS.md. Numbers keep the decimal point; units stay as written.
  const es = {
    // Page, header and dialogs
    "Elevator Scale Lab": "Laboratorio del elevador y la báscula",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Share activity": "Compartir actividad",
    "Close": "Cerrar",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your rides and answers are not included.": "Comparte la actividad desde cero. No se incluyen tus recorridos ni tus respuestas.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "Ride an elevator while you stand on a bathroom scale. Predict each scale reading, then find out which quantity changes it.":
      "Viaja en un elevador parado sobre una báscula de baño. Predice cada lectura de la báscula y luego descubre qué cantidad la cambia.",
    "Choose a ride: the direction the elevator moves and whether it speeds up, keeps a steady speed or slows down.":
      "Elige un recorrido: hacia dónde se mueve el elevador y si aumenta su rapidez, mantiene una rapidez constante o disminuye su rapidez.",
    "Predict whether the scale reads more than, the same as or less than at rest, then ride.":
      "Predice si la báscula marca más, lo mismo o menos que en reposo, y luego haz el recorrido.",
    "Pin rides to the comparison table and answer the two comparison questions.":
      "Agrega recorridos a la tabla de comparación y contesta las dos preguntas de comparación.",
    "Use what you found to predict one more ride with the direction reversed.":
      "Usa lo que encontraste para predecir un recorrido más con la dirección invertida.",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "Nothing is graded, saved or sent.": "Nada se califica, se guarda ni se envía.",
    "Back to the lesson": "Volver a la lección",
    "Elevator": "Elevador",
    "About this model": "Acerca de este modelo",
    "The rider's mass is 50.0 kg, and g = 9.8 m/s², as in the ZornScience Physics lessons. So the rider's weight is mg = 490 N on every ride.":
      "La masa del pasajero es 50.0 kg, y g = 9.8 m/s², como en las lecciones de Física de ZornScience. Así que el peso del pasajero es mg = 490 N en cada recorrido.",
    "Up is positive. A ride that speeds up or slows down has an acceleration of 2.0 m/s². The velocity shown is the value in the middle of the ride, 3.0 m/s.":
      "Hacia arriba es positivo. Un recorrido que aumenta o disminuye su rapidez tiene una aceleración de 2.0 m/s². La velocidad que se muestra es el valor a la mitad del recorrido, 3.0 m/s.",
    "The acceleration is always much smaller than g, so the rider never leaves the floor, and the scale always reads the normal force, m(g + a).":
      "La aceleración siempre es mucho menor que g, así que el pasajero nunca se separa del piso, y la báscula siempre marca la fuerza normal, m(g + a).",
    "A real elevator also jerks a little between parts of a ride, and a real bathroom scale takes a moment to settle. This model leaves both out.":
      "Un elevador real también da pequeños tirones entre las partes de un recorrido, y una báscula de baño real tarda un momento en estabilizarse. Este modelo deja fuera las dos cosas.",
    "All activities": "Todas las actividades",

    // Choosing a ride
    "Choose a ride": "Elige un recorrido",
    "Direction of motion": "Dirección del movimiento",
    "How the speed changes": "Cómo cambia la rapidez",
    "Going up": "Sube",
    "Going down": "Baja",
    "Speeds up": "Aumenta su rapidez",
    "Steady speed": "Rapidez constante",
    "Slows down": "Disminuye su rapidez",
    "Going up, speeding up": "Sube aumentando su rapidez",
    "Going up, steady speed": "Sube a rapidez constante",
    "Going up, slowing down": "Sube disminuyendo su rapidez",
    "Going down, speeding up": "Baja aumentando su rapidez",
    "Going down, steady speed": "Baja a rapidez constante",
    "Going down, slowing down": "Baja disminuyendo su rapidez",
    "Ride: {ride}.": "Recorrido: {ride}.",
    "Choose the direction and how the speed changes.": "Elige la dirección y cómo cambia la rapidez.",
    "Choose the direction and how the speed changes first.": "Primero elige la dirección y cómo cambia la rapidez.",

    // Predicting and riding
    "Predict the scale reading, compared with at rest ({n}):": "Predice la lectura de la báscula, comparada con la lectura en reposo ({n}):",
    "More than {n}": "Más de {n}",
    "The same, {n}": "Lo mismo, {n}",
    "Less than {n}": "Menos de {n}",
    "Ride the elevator": "Hacer el recorrido",
    "Make a prediction first.": "Primero haz una predicción.",
    "You rode this one. Change the ride to try another.": "Ya hiciste este recorrido. Cambia el recorrido para probar otro.",
    "Your prediction matched.": "Tu predicción coincidió.",
    "Your prediction did not match.": "Tu predicción no coincidió.",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",

    // The picture, the arrow cards and the reading
    "The elevator is at rest. The rider stands on a bathroom scale that reads {n}.": "El elevador está en reposo. El pasajero está parado sobre una báscula de baño que marca {n}.",
    "The velocity points up.": "La velocidad apunta hacia arriba.",
    "The velocity points down.": "La velocidad apunta hacia abajo.",
    "The acceleration points up.": "La aceleración apunta hacia arriba.",
    "The acceleration points down.": "La aceleración apunta hacia abajo.",
    "There is no acceleration.": "No hay aceleración.",
    "The scale reads {n}.": "La báscula marca {n}.",
    "up": "hacia arriba",
    "down": "hacia abajo",
    "no acceleration": "sin aceleración",
    "the forces balance": "las fuerzas están equilibradas",
    "Velocity, v": "Velocidad, v",
    "Acceleration, a": "Aceleración, a",
    "Forces on the rider": "Fuerzas sobre el pasajero",
    "Normal force, F_N: {n} up": "Fuerza normal, F_N: {n} hacia arriba",
    "Weight, F_g: {n} down": "Peso, F_g: {n} hacia abajo",
    "Net force, F_net = ma: {n}": "Fuerza neta, F_net = ma: {n}",
    "Scale reading: {reading}": "Lectura de la báscula: {reading}",
    "{n}, more than at rest ({rest})": "{n}, más que en reposo ({rest})",
    "{n}, the same as at rest": "{n}, lo mismo que en reposo",
    "{n}, less than at rest ({rest})": "{n}, menos que en reposo ({rest})",
    "The acceleration points up, so the net force on the rider points up. The scale has to push up harder than gravity pulls down.":
      "La aceleración apunta hacia arriba, así que la fuerza neta sobre el pasajero apunta hacia arriba. La báscula tiene que empujar hacia arriba con más fuerza de la que la gravedad jala hacia abajo.",
    "The acceleration points down, so the net force on the rider points down. The scale pushes up less than gravity pulls down.":
      "La aceleración apunta hacia abajo, así que la fuerza neta sobre el pasajero apunta hacia abajo. La báscula empuja hacia arriba con menos fuerza de la que la gravedad jala hacia abajo.",
    "There is no acceleration, so the net force is zero. The scale pushes up exactly as hard as gravity pulls down, even though the elevator is moving.":
      "No hay aceleración, así que la fuerza neta es cero. La báscula empuja hacia arriba exactamente con la misma fuerza con la que la gravedad jala hacia abajo, aunque el elevador se esté moviendo.",
    "The scale reads the normal force:": "La báscula marca la fuerza normal:",

    // The comparison table
    "Pin this ride to the table": "Agregar este recorrido a la tabla",
    "Clear the table": "Vaciar la tabla",
    "Ride the elevator first, then pin the ride.": "Primero haz el recorrido y luego agrégalo a la tabla.",
    "That ride is already in the table.": "Ese recorrido ya está en la tabla.",
    "The table holds two rides. Clear it to pin new ones.": "La tabla tiene espacio para dos recorridos. Vacíala para agregar otros.",
    "Ride pinned to the table ({n} of 2).": "Recorrido agregado a la tabla ({n} de 2).",
    "The table is clear.": "La tabla está vacía.",
    "Comparison table": "Tabla de comparación",
    "Ride": "Recorrido",
    "Velocity": "Velocidad",
    "Acceleration": "Aceleración",
    "Scale reading": "Lectura de la báscula",
    "No rides pinned yet.": "Todavía no hay recorridos en la tabla.",
    "At rest, the scale reads {n}. The rider's weight is {n} on every ride.": "En reposo, la báscula marca {n}. El peso del pasajero es {n} en cada recorrido.",

    // The comparisons and the transfer case
    "Compare the rides": "Compara los recorridos",
    "Each comparison uses the two rides in the comparison table. Predict and ride first, then pin.":
      "Cada comparación usa los dos recorridos de la tabla de comparación. Primero predice y haz el recorrido; luego agrégalo a la tabla.",
    "(done)": "(hecho)",
    "Rides pinned: {n} of 2.": "Recorridos en la tabla: {n} de 2.",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "The direction of the velocity": "La dirección de la velocidad",
    "The acceleration": "La aceleración",
    "The rider's mass": "La masa del pasajero",
    "Comparison 1: same direction, different acceleration": "Comparación 1: misma dirección, distinta aceleración",
    "Pin two rides that move in the same direction but have different accelerations. Try going up while speeding up, then going up at a steady speed.":
      "Agrega dos recorridos que se muevan en la misma dirección pero con distinta aceleración. Prueba subir aumentando su rapidez y luego subir a rapidez constante.",
    "These two rides do not fit. Clear the table and pin two rides with the same direction and different accelerations.":
      "Estos dos recorridos no sirven aquí. Vacía la tabla y agrega dos recorridos con la misma dirección y distinta aceleración.",
    "Both rides move the same way, but the scale readings differ. Which quantity explains the difference?":
      "Los dos recorridos se mueven en la misma dirección, pero las lecturas de la báscula son distintas. ¿Qué cantidad explica la diferencia?",
    "The velocity points the same way in both rows, but the acceleration is different, and so is the scale reading. The acceleration explains the difference.":
      "La velocidad apunta en la misma dirección en las dos filas, pero la aceleración es distinta, y la lectura de la báscula también. La aceleración explica la diferencia.",
    "Both rides move up, so the velocity points the same way in both rows. Look for the column that changes.":
      "Los dos recorridos suben, así que la velocidad apunta en la misma dirección en las dos filas. Busca la columna que cambia.",
    "Both rides move down, so the velocity points the same way in both rows. Look for the column that changes.":
      "Los dos recorridos bajan, así que la velocidad apunta en la misma dirección en las dos filas. Busca la columna que cambia.",
    "The rider's mass is 50.0 kg on every ride, and the weight stays {n}. Something else changes from row to row.":
      "La masa del pasajero es 50.0 kg en cada recorrido, y el peso sigue siendo {n}. Algo más cambia de una fila a otra.",
    "Comparison 2: opposite directions, same acceleration": "Comparación 2: direcciones opuestas, misma aceleración",
    "Clear the table. Then pin two rides that move in opposite directions but have the same acceleration. Try going up while slowing down, then going down while speeding up.":
      "Vacía la tabla. Luego agrega dos recorridos que se muevan en direcciones opuestas pero con la misma aceleración. Prueba subir disminuyendo su rapidez y luego bajar aumentando su rapidez.",
    "These two rides do not fit. Clear the table and pin two rides with opposite directions and the same acceleration.":
      "Estos dos recorridos no sirven aquí. Vacía la tabla y agrega dos recorridos con direcciones opuestas y la misma aceleración.",
    "The rides move in opposite directions, but the scale readings match. Which quantity sets the scale reading?":
      "Los recorridos se mueven en direcciones opuestas, pero las lecturas de la báscula coinciden. ¿Qué cantidad determina la lectura de la báscula?",
    "The velocities point in opposite directions, but the accelerations match, and so do the scale readings. The reading depends on the acceleration, not on the way the elevator moves.":
      "Las velocidades apuntan en direcciones opuestas, pero las aceleraciones coinciden, y las lecturas de la báscula también. La lectura depende de la aceleración, no de hacia dónde se mueve el elevador.",
    "The velocities point in opposite directions, yet the scale readings are the same. So the direction of the velocity does not set the reading.":
      "Las velocidades apuntan en direcciones opuestas, y aun así las lecturas de la báscula son iguales. Entonces la dirección de la velocidad no determina la lectura.",
    "The mass is the same on every ride, but in comparison 1 the readings were different. Mass cannot set the reading.":
      "La masa es la misma en cada recorrido, pero en la comparación 1 las lecturas fueron distintas. La masa no puede determinar la lectura.",
    "Transfer: reverse the direction": "Transferencia: invierte la dirección",
    "Going up while speeding up, the scale read {n}. Now reverse the direction: the elevator goes down and slows down as it reaches the lobby.":
      "Al subir aumentando su rapidez, la báscula marcó {n}. Ahora invierte la dirección: el elevador baja y disminuye su rapidez al llegar a la planta baja.",
    "Predict: what does the scale read?": "Predice: ¿qué marca la báscula?",
    "Going down while slowing down, the acceleration points up ({a}), the same as going up while speeding up. Same acceleration, same reading: {n}.":
      "Al bajar disminuyendo su rapidez, la aceleración apunta hacia arriba ({a}), igual que al subir aumentando su rapidez. Misma aceleración, misma lectura: {n}.",
    "That would be the reading at a steady speed. This elevator is slowing down, so it has an acceleration.":
      "Esa sería la lectura a rapidez constante. Este elevador está disminuyendo su rapidez, así que tiene aceleración.",
    "Moving down does not make the reading drop. Slowing down while going down means the acceleration points up.":
      "Moverse hacia abajo no hace que baje la lectura. Disminuir la rapidez al bajar significa que la aceleración apunta hacia arriba.",
    "Set up this ride to check it": "Preparar este recorrido para comprobarlo",
    "Make a prediction, then ride.": "Haz una predicción y luego haz el recorrido.",
    "What you found": "Lo que encontraste",
    "The scale reads the normal force, and the normal force depends on the acceleration, not on the velocity: F_N = m(g + a). The rider's weight, F_g = mg = {n}, never changed.":
      "La báscula marca la fuerza normal, y la fuerza normal depende de la aceleración, no de la velocidad: F_N = m(g + a). El peso del pasajero, F_g = mg = {n}, nunca cambió.",
    "The scale reading is also called the apparent weight. It is more than the weight when the acceleration points up, and less when it points down.":
      "La lectura de la báscula también se llama peso aparente. Es mayor que el peso cuando la aceleración apunta hacia arriba, y menor cuando apunta hacia abajo.",
    "Write your own explanation on your worksheet. You can paste your data below.":
      "Escribe tu propia explicación en tu hoja de trabajo. Puedes pegar tus datos de abajo.",

    // Copy my data
    "Activity": "Actividad",
    "Rider mass": "Masa del pasajero",
    "Weight, mg": "Peso, mg",
    "Scale reading at rest": "Lectura de la báscula en reposo",
    "v = {v}, a = {a}, scale reading {n}. My prediction: {p}.": "v = {v}, a = {a}, lectura de la báscula {n}. Mi predicción: {p}.",
    "more than at rest": "más que en reposo",
    "the same as at rest": "lo mismo que en reposo",
    "less than at rest": "menos que en reposo",
    "Comparison 1": "Comparación 1",
    "Comparison 2": "Comparación 2",
    "Transfer: going down, slowing down": "Transferencia: baja disminuyendo su rapidez",
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)"
  };
  const copy = Object.freeze({title: "Elevator Scale Lab", es: Object.freeze(es)});
  const api = Object.freeze({copy});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="elevator-lab"]');
  if (root) root.addEventListener("zsa-ev:request-data", event => event.detail.receive(api));
}());
