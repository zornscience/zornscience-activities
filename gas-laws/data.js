(function () {
  "use strict";
  var copy = {en:{eyebrow:'Chemistry · Virtual lab',title:'Gas Laws Sandbox',intro:'Change one variable. Watch the gas respond. Choose a law to lock two variables, then adjust either of the two unlocked controls.',choose:'Gas law and locked variables',reset:'Reset',particles:'Particle model',controls:'Gas controls',limits:'Control limits adjust together so the other variable stays in range. Locked values stay fixed until you choose another law or reset.',graph:'Live graph',graphNote:'The curve shows the model at the current locked values. The blue point is your current setting.',rounding:'Readouts show 3 significant figures. Calculations use full precision. Reset uses 1 atm, 273 K and 1 mol, giving 22.4133 L (displayed as 22.4 L).',ideal:'Ideal gas model: particles have negligible volume and no attractions. Real gases can depart from this model, especially at low temperature or high pressure.',back:'Back to ZornScience',names:{P:'Pressure',V:'Volume',T:'Temperature',n:'Amount of gas'},locked:'Locked',unlocked:'Adjustable',constant:'constant',pause:'Pause motion',resume:'Resume motion',resetDone:'Standard conditions restored.',bad:'Enter a finite value within the displayed range. Temperature must be above 0 K.',range:'Allowed range',dots:'representative particles',speed:'Relative speed',modelNote:'Each dot represents a group of molecules (about 80 dots per mol). Speed scales with √T. Wall flashes show impacts. The piston position represents volume; the drawing is not to scale.',canvas:'Gas particles in a container with a movable piston. Wall flashes mark collisions.',point:'Current point',x:'Horizontal axis',y:'Vertical axis',lawNames:{boyle:"Boyle's law",charles:"Charles's law",gay:"Gay-Lussac's law",avogadro:"Avogadro's law"},lock:'lock',and:'and',explain:{boyle:'T and n stay fixed. Halve the volume and the pressure doubles. The same particles hit the piston more often.',charles:'P and n stay fixed. Double the temperature in K and the volume doubles. The gas expands as particles move faster.',gay:'V and n stay fixed. Double the temperature in K and the pressure doubles. Particles hit the walls more often and with greater momentum.',avogadro:'P and T stay fixed. Double the amount of gas and the volume doubles. More particles need more space to keep the same pressure.'}},es:{eyebrow:'Química · Laboratorio virtual',title:'Explorador de las leyes de los gases',intro:'Cambia una variable. Observa la respuesta del gas. Elige una ley para fijar dos variables. Después ajusta cualquiera de los dos controles disponibles.',choose:'Ley de los gases y variables fijas',reset:'Reiniciar',particles:'Modelo de partículas',controls:'Controles del gas',limits:'Los límites de los controles se ajustan juntos para mantener la otra variable dentro del intervalo. Los valores fijos se mantienen hasta que elijas otra ley o reinicies.',graph:'Gráfica en tiempo real',graphNote:'La curva muestra el modelo con los valores fijos actuales. El punto azul es tu ajuste actual.',rounding:'Las lecturas muestran 3 cifras significativas. Los cálculos usan la precisión completa. Al reiniciar se usan 1 atm, 273 K y 1 mol, lo que da 22.4133 L (se muestra como 22.4 L).',ideal:'Modelo de gas ideal: las partículas tienen un volumen despreciable y no se atraen. Los gases reales pueden desviarse de este modelo, especialmente a baja temperatura o alta presión.',back:'Volver a ZornScience',names:{P:'Presión',V:'Volumen',T:'Temperatura',n:'Cantidad de gas'},locked:'Fija',unlocked:'Ajustable',constant:'constante',pause:'Pausar movimiento',resume:'Reanudar movimiento',resetDone:'Se restablecieron las condiciones estándar.',bad:'Ingresa un valor finito dentro del intervalo indicado. La temperatura debe ser mayor que 0 K.',range:'Intervalo permitido',dots:'partículas representativas',speed:'Rapidez relativa',modelNote:'Cada punto representa un grupo de moléculas (unos 80 puntos por mol). La rapidez cambia con √T. Los destellos en las paredes muestran los choques. La posición del pistón representa el volumen. El dibujo no está a escala.',canvas:'Partículas de gas en un recipiente con un pistón móvil. Los destellos en las paredes indican colisiones.',point:'Punto actual',x:'Eje horizontal',y:'Eje vertical',lawNames:{boyle:'Ley de Boyle',charles:'Ley de Charles',gay:'Ley de Gay-Lussac',avogadro:'Ley de Avogadro'},lock:'fija',and:'y',explain:{boyle:'T y n se mantienen fijos. Reduce el volumen a la mitad y la presión se duplica. Las mismas partículas chocan con el pistón con mayor frecuencia.',charles:'P y n se mantienen fijos. Duplica la temperatura en K y el volumen se duplica. El gas se expande mientras las partículas se mueven más rápido.',gay:'V y n se mantienen fijos. Duplica la temperatura en K y la presión se duplica. Las partículas chocan con las paredes con mayor frecuencia y mayor cantidad de movimiento.',avogadro:'P y T se mantienen fijos. Duplica la cantidad de gas y el volumen se duplica. Más partículas necesitan más espacio para mantener la misma presión.'}}};
  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right choice
  // has a null key. Every {slot} is filled in by labcheck.js from the lab's own model (model.js) and its readout format
  // (3 significant figures), so no answer is written here. setup is what Set up the lab does (the zsa-gs:request-lab
  // event in activity.js): the law and the starting P, T and n, with V solved from PV = nRT. step is the value the
  // student types in a box and enters (key: the box; value, or celsius for a temperature given in °C, converted with
  // K = °C + 273 as on the printed sheet), and read is the readout the question asks for. The question ids and titles
  // are also the completion code's stat keys and labels (shared/zsa-codes.js, GALC).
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
      {id: "boyle", title: "Boyle's law", setup: {law: "boyle", P: 1, T: 273, n: 1}, step: {key: "P", value: 4}, read: "V",
        question: "Type {step} in the Pressure P box and press Enter. What does the V readout show, in L?",
        choices: [["right", "{right} L", null], ["mult", "{mult} L", "mult"], ["sub", "{sub} L", "sub"], ["same", "{same} L", "same"]],
        feedback: {
          mult: "That multiplies V by {step}. Pressure and volume are inverse in Boyle's law, so a higher pressure gives a smaller volume. Check that P times V is the same as before.",
          sub: "The volume does not drop by {step} L. P times V stays constant, so V is divided by {step}. Check the PV line under PV = nRT.",
          same: "That is the starting volume. T and n are locked, so changing P must change V. Press Enter after typing, then read the V readout."
        },
        explanation: "T and n are locked, so P times V stays constant at {pv} L·atm. With P = {p} atm, V = {pv} / {p} = {right} L, the starting volume divided by {step}."},
      {id: "kelvin", title: "Charles's law and kelvin", setup: {law: "charles", P: 1, T: 273, n: 1}, step: {key: "T", celsius: 100}, read: "V",
        question: "The gas is heated to {c} °C. Type that temperature in kelvin, rounded to a whole number, in the Temperature T box and press Enter. What does the V readout show?",
        choices: [["right", "{right} L", null], ["celsius", "{celsius} L", "celsius"], ["same", "{same} L", "same"], ["inverse", "{inverse} L", "inverse"]],
        feedback: {
          celsius: "That uses {c} as the kelvin value. The T box needs kelvin. Convert {c} °C to K first (add 273), then check that the line under the T box reads about {c} °C.",
          same: "That is the starting volume. P and n are locked, so a higher T makes V larger. Press Enter after typing, then read the V readout.",
          inverse: "That makes V shrink when the gas is heated. In Charles's law, V and T are directly proportional, so heating makes V grow."
        },
        explanation: "{c} °C is {c} + 273 = {k} K. V/T stays constant, so V = {same} L × {k} K / {t0} K = {right} L. The volume grows in proportion to the kelvin temperature, not the Celsius temperature."},
      {id: "gaylussac", title: "Gay-Lussac's law", setup: {law: "gay", P: 1, T: 273, n: 1}, step: {key: "T", value: 410}, read: "P",
        question: "Type {step} in the Temperature T box and press Enter. What does the P readout show, in atm?",
        choices: [["right", "{right} atm", null], ["inverse", "{inverse} atm", "inverse"], ["same", "{same} atm", "same"], ["volume", "{volume} atm", "volume"]],
        feedback: {
          inverse: "That is the upside-down ratio, {t0} / {step}. Heating a gas in a rigid container raises its pressure, so P goes up, not down.",
          same: "That is the starting pressure. V and n are locked, so P changes with T. Press Enter after typing, then read the P readout.",
          volume: "That is the V readout, which stays fixed in this law. Read the P readout."
        },
        explanation: "V and n are locked, so P/T stays constant. P = {p0} atm × {step} K / {t0} K = {right} atm. Hotter particles hit the walls more often and harder. V stays {volume} L."},
      {id: "avogadro", title: "Avogadro's law", setup: {law: "avogadro", P: 1, T: 273, n: 1}, step: {key: "n", value: 2.5}, read: "V",
        question: "Type {step} in the Amount of gas n box and press Enter. What does the V readout show, in L?",
        choices: [["right", "{right} L", null], ["inverse", "{inverse} L", "inverse"], ["same", "{same} L", "same"], ["add", "{add} L", "add"]],
        feedback: {
          inverse: "That divides V by {step}. More gas at the same pressure and temperature needs more space, so V grows.",
          same: "That is the starting volume. P and T are locked, so changing n must change V. Press Enter after typing, then read the V readout.",
          add: "That adds {step} to the volume. V is proportional to n, so multiply by {step}. At the start, {n0} mol takes up {same} L."
        },
        explanation: "P and T are locked, so V/n stays constant. {n0} mol takes up {same} L, so {n} mol takes up {same} L × {step} = {right} L."},
      {id: "combined", title: "Two changes in a row", setup: {law: "charles", P: 2, T: 273, n: 1}, step: {key: "T", value: 410}, read: "V",
        question: "Type {step} in the Temperature T box and press Enter. What does the V readout show, in L?",
        choices: [["right", "{right} L", null], ["same", "{same} L", "same"], ["inverse", "{inverse} L", "inverse"], ["onebar", "{onebar} L", "onebar"]],
        feedback: {
          same: "That is the starting volume. P and n are locked, so heating the gas makes V larger. Press Enter after typing, then read the V readout.",
          inverse: "That makes V shrink when the gas is heated. V and T are directly proportional when P and n are locked.",
          onebar: "That is V at 1 atm. This gas is at {p} atm, so it takes up half as much volume. Check the P readout."
        },
        explanation: "P is locked at {p} atm and n at {n} mol. V/T stays constant, so V = {v0} L × {step} K / {t0} K = {right} L. At 1 atm the same gas would need {onebar} L, twice as much."}
    ]
  };
  // Mexican Spanish for the Lab check, keyed by the English. The shared labels are word for word as in the other lab
  // checks; the questions use the lab's own words (Presión P, Temperatura T, Cantidad de gas n, lectura, se mantienen
  // fijos, Ley de Boyle). The numbers and {slots} are the same as in English.
  var checkEs = {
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
    // Question 1
    "Boyle's law": "Ley de Boyle",
    "Type {step} in the Pressure P box and press Enter. What does the V readout show, in L?":
      "Escribe {step} en la casilla Presión P y presiona Enter. ¿Qué muestra la lectura de V, en L?",
    "That multiplies V by {step}. Pressure and volume are inverse in Boyle's law, so a higher pressure gives a smaller volume. Check that P times V is the same as before.":
      "Eso multiplica V por {step}. En la ley de Boyle, la presión y el volumen son inversamente proporcionales, así que una presión mayor da un volumen menor. Revisa que P por V sea igual que antes.",
    "The volume does not drop by {step} L. P times V stays constant, so V is divided by {step}. Check the PV line under PV = nRT.":
      "El volumen no baja {step} L. P por V se mantiene constante, así que V se divide entre {step}. Revisa la línea PV debajo de PV = nRT.",
    "That is the starting volume. T and n are locked, so changing P must change V. Press Enter after typing, then read the V readout.":
      "Ese es el volumen inicial. T y n se mantienen fijos, así que si cambias P, V tiene que cambiar. Presiona Enter después de escribir y luego lee la lectura de V.",
    "T and n are locked, so P times V stays constant at {pv} L·atm. With P = {p} atm, V = {pv} / {p} = {right} L, the starting volume divided by {step}.":
      "T y n se mantienen fijos, así que P por V se mantiene constante en {pv} L·atm. Con P = {p} atm, V = {pv} / {p} = {right} L, el volumen inicial dividido entre {step}.",
    // Question 2
    "Charles's law and kelvin": "Ley de Charles y kelvin",
    "The gas is heated to {c} °C. Type that temperature in kelvin, rounded to a whole number, in the Temperature T box and press Enter. What does the V readout show?":
      "El gas se calienta a {c} °C. Escribe esa temperatura en kelvin, redondeada a un número entero, en la casilla Temperatura T y presiona Enter. ¿Qué muestra la lectura de V?",
    "That uses {c} as the kelvin value. The T box needs kelvin. Convert {c} °C to K first (add 273), then check that the line under the T box reads about {c} °C.":
      "Eso usa {c} como el valor en kelvin. La casilla T necesita kelvin. Primero convierte {c} °C a K (suma 273) y luego revisa que la línea debajo de la casilla T marque unos {c} °C.",
    "That is the starting volume. P and n are locked, so a higher T makes V larger. Press Enter after typing, then read the V readout.":
      "Ese es el volumen inicial. P y n se mantienen fijos, así que una T mayor hace que V aumente. Presiona Enter después de escribir y luego lee la lectura de V.",
    "That makes V shrink when the gas is heated. In Charles's law, V and T are directly proportional, so heating makes V grow.":
      "Eso hace que V disminuya cuando el gas se calienta. En la ley de Charles, V y T son directamente proporcionales, así que al calentar el gas V aumenta.",
    "{c} °C is {c} + 273 = {k} K. V/T stays constant, so V = {same} L × {k} K / {t0} K = {right} L. The volume grows in proportion to the kelvin temperature, not the Celsius temperature.":
      "{c} °C es {c} + 273 = {k} K. V/T se mantiene constante, así que V = {same} L × {k} K / {t0} K = {right} L. El volumen aumenta en proporción a la temperatura en kelvin, no a la temperatura en grados Celsius.",
    // Question 3
    "Gay-Lussac's law": "Ley de Gay-Lussac",
    "Type {step} in the Temperature T box and press Enter. What does the P readout show, in atm?":
      "Escribe {step} en la casilla Temperatura T y presiona Enter. ¿Qué muestra la lectura de P, en atm?",
    "That is the upside-down ratio, {t0} / {step}. Heating a gas in a rigid container raises its pressure, so P goes up, not down.":
      "Esa es la relación invertida, {t0} / {step}. Al calentar un gas en un recipiente rígido, su presión aumenta, así que P sube, no baja.",
    "That is the starting pressure. V and n are locked, so P changes with T. Press Enter after typing, then read the P readout.":
      "Esa es la presión inicial. V y n se mantienen fijos, así que P cambia con T. Presiona Enter después de escribir y luego lee la lectura de P.",
    "That is the V readout, which stays fixed in this law. Read the P readout.":
      "Esa es la lectura de V, que se mantiene fija en esta ley. Lee la lectura de P.",
    "V and n are locked, so P/T stays constant. P = {p0} atm × {step} K / {t0} K = {right} atm. Hotter particles hit the walls more often and harder. V stays {volume} L.":
      "V y n se mantienen fijos, así que P/T se mantiene constante. P = {p0} atm × {step} K / {t0} K = {right} atm. Las partículas más calientes chocan con las paredes con mayor frecuencia y con más fuerza. V se mantiene en {volume} L.",
    // Question 4
    "Avogadro's law": "Ley de Avogadro",
    "Type {step} in the Amount of gas n box and press Enter. What does the V readout show, in L?":
      "Escribe {step} en la casilla Cantidad de gas n y presiona Enter. ¿Qué muestra la lectura de V, en L?",
    "That divides V by {step}. More gas at the same pressure and temperature needs more space, so V grows.":
      "Eso divide V entre {step}. Más gas a la misma presión y temperatura necesita más espacio, así que V aumenta.",
    "That is the starting volume. P and T are locked, so changing n must change V. Press Enter after typing, then read the V readout.":
      "Ese es el volumen inicial. P y T se mantienen fijos, así que si cambias n, V tiene que cambiar. Presiona Enter después de escribir y luego lee la lectura de V.",
    "That adds {step} to the volume. V is proportional to n, so multiply by {step}. At the start, {n0} mol takes up {same} L.":
      "Eso suma {step} al volumen. V es proporcional a n, así que multiplica por {step}. Al inicio, {n0} mol ocupa {same} L.",
    "P and T are locked, so V/n stays constant. {n0} mol takes up {same} L, so {n} mol takes up {same} L × {step} = {right} L.":
      "P y T se mantienen fijos, así que V/n se mantiene constante. {n0} mol ocupa {same} L, así que {n} mol ocupan {same} L × {step} = {right} L.",
    // Question 5
    "Two changes in a row": "Dos cambios seguidos",
    "Type {step} in the Temperature T box and press Enter. What does the V readout show, in L?":
      "Escribe {step} en la casilla Temperatura T y presiona Enter. ¿Qué muestra la lectura de V, en L?",
    "That is the starting volume. P and n are locked, so heating the gas makes V larger. Press Enter after typing, then read the V readout.":
      "Ese es el volumen inicial. P y n se mantienen fijos, así que al calentar el gas V aumenta. Presiona Enter después de escribir y luego lee la lectura de V.",
    "That makes V shrink when the gas is heated. V and T are directly proportional when P and n are locked.":
      "Eso hace que V disminuya cuando el gas se calienta. V y T son directamente proporcionales cuando P y n se mantienen fijos.",
    "That is V at 1 atm. This gas is at {p} atm, so it takes up half as much volume. Check the P readout.":
      "Ese es V a 1 atm. Este gas está a {p} atm, así que ocupa la mitad del volumen. Revisa la lectura de P.",
    "P is locked at {p} atm and n at {n} mol. V/T stays constant, so V = {v0} L × {step} K / {t0} K = {right} L. At 1 atm the same gas would need {onebar} L, twice as much.":
      "P se mantiene fija en {p} atm y n en {n} mol. V/T se mantiene constante, así que V = {v0} L × {step} K / {t0} K = {right} L. A 1 atm, el mismo gas necesitaría {onebar} L, el doble."
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check, checkEs: checkEs};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="gas-laws"]');
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  i18n.configure({title:copy.en.title, es:Object.assign({[copy.en.title]:copy.es.title}, checkEs)});
  // activity.js reads copy.en and copy.es; labcheck.js reads check.
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({en: copy.en, es: copy.es, check: check}); });
}());
