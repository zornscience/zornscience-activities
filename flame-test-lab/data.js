(function () {
  "use strict";
  // Virtual Flame Test Lab: every English string with its Mexican Spanish translation. English is the default and
  // the fallback. Formulas, symbols and numbers stay exactly as written.
  var copy = {title:"Virtual Flame Test Lab", es:{
  // Header and share panel
  "Virtual Flame Test Lab": "Laboratorio virtual de prueba de la llama",
  "ZornScience home": "Inicio de ZornScience",
  "Activity links": "Enlaces de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "Share activity": "Compartir actividad",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Share a fresh investigation. Your unknown sample and tested samples are not included.": "Comparte una investigación nueva. No se incluyen tu muestra desconocida ni las muestras que probaste.",
  "Share link": "Enlace para compartir",
  "Copy link": "Copiar enlace",
  "Email": "Correo electrónico",
  "More share options": "Más opciones para compartir",
  "Link copied.": "Enlace copiado.",
  "Link selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Enlace seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo.",
  "Share options opened.": "Se abrieron las opciones para compartir.",
  "Use Copy link or email instead.": "Usa Copiar enlace o el correo electrónico.",
  "Compare eight known metal salts and identify an unknown sample in the ZornScience virtual flame test lab.": "Compara ocho sales metálicas conocidas e identifica una muestra desconocida en el laboratorio virtual de prueba de la llama de ZornScience.",
  // Workbench
  "Virtual laboratory": "Laboratorio virtual",
  "LIVE EXPERIMENT": "EXPERIMENTO EN VIVO",
  "↺ Clear flame": "↺ Limpiar la llama",
  "Bunsen burner showing the flame color of the selected sample": "Mechero Bunsen que muestra el color de la llama de la muestra seleccionada",
  "THE OBSERVATION CHAMBER": "LA CÁMARA DE OBSERVACIÓN",
  "Look closely. What do you notice?": "Observa con atención. ¿Qué notas?",
  "BUNSEN BURNER · READY": "MECHERO BUNSEN · LISTO",
  "A clean blue flame. Ready to explore?": "Una llama azul y limpia. ¿Todo listo para explorar?",
  "UNKNOWN SAMPLE · OBSERVING": "MUESTRA DESCONOCIDA · EN OBSERVACIÓN",
  // Sample tray
  "Your sample tray": "Tu charola de muestras",
  "{count} / 8 tested": "{count} / 8 probadas",
  "Click or tap a sample to test it in the flame.": "Haz clic o toca una muestra para probarla en la llama.",
  "↻ New investigation": "↻ Nueva investigación",
  "Unknown sample": "Muestra desconocida",
  "One of the eight known salts": "Una de las ocho sales conocidas",
  "Test": "Prueba",
  "Lithium": "Litio",
  "Sodium": "Sodio",
  "Potassium": "Potasio",
  "Calcium": "Calcio",
  "Strontium": "Estroncio",
  "Barium": "Bario",
  "Copper": "Cobre",
  "Cesium": "Cesio",
  "LITHIUM CHLORIDE · {formula}": "CLORURO DE LITIO · {formula}",
  "SODIUM CHLORIDE · {formula}": "CLORURO DE SODIO · {formula}",
  "POTASSIUM CHLORIDE · {formula}": "CLORURO DE POTASIO · {formula}",
  "CALCIUM CHLORIDE · {formula}": "CLORURO DE CALCIO · {formula}",
  "STRONTIUM CHLORIDE · {formula}": "CLORURO DE ESTRONCIO · {formula}",
  "BARIUM CHLORIDE · {formula}": "CLORURO DE BARIO · {formula}",
  "COPPER CHLORIDE · {formula}": "CLORURO DE COBRE · {formula}",
  "CESIUM CHLORIDE · {formula}": "CLORURO DE CESIO · {formula}",
  "Crimson red flame": "Llama de color rojo carmesí",
  "Intense golden yellow flame": "Llama de color amarillo dorado intenso",
  "Pale lilac flame": "Llama de color lila pálido",
  "Orange-red / brick red flame": "Llama de color rojo anaranjado / rojo ladrillo",
  "Scarlet red flame": "Llama de color rojo escarlata",
  "Apple green flame": "Llama de color verde manzana",
  "Blue-green flame": "Llama de color verde azulado",
  "Blue-violet flame": "Llama de color violeta azulado",
  // Footer
  "Chemistry, brought to life.": "La química cobra vida.",
  "Idealized flame colors · Real observations can vary": "Colores de llama idealizados · Las observaciones reales pueden variar",
  // Instructions dialog
  "How to use this lab": "Guía para usar este laboratorio",
  "Close instructions": "Cerrar instrucciones",
  "Click a sample to compare the characteristic flame colors of eight known metal salts and one unknown.": "Haz clic en una muestra para comparar los colores característicos de la llama de ocho sales metálicas conocidas y una desconocida.",
  "Explore the known samples.": "Explora las muestras conocidas.",
  "Click or tap a sample bottle to place its sample in the flame. With a keyboard, focus a bottle and press Enter or Space.": "Haz clic o toca un frasco para poner su muestra en la llama. Con el teclado, selecciona un frasco y presiona Enter o la barra espaciadora.",
  "Observe and compare.": "Observa y compara.",
  "Watch how the flame color changes. Click different samples to compare them. The virtual wire loop is automatically cleaned between tests.": "Observa cómo cambia el color de la llama. Haz clic en distintas muestras para compararlas. El asa de alambre virtual se limpia automáticamente entre una prueba y otra.",
  "Investigate the unknown.": "Investiga la muestra desconocida.",
  "Its identity is one of the eight known salts. Compare its flame color with the known samples. Use New investigation to start again with a randomly selected unknown.": "Es una de las ocho sales conocidas. Compara el color de su llama con el de las muestras conocidas. Usa Nueva investigación para empezar otra vez con una muestra desconocida elegida al azar.",
  "Heating excites atoms and ions in the sample. As electrons return to lower energy levels, they emit characteristic wavelengths of light. Flame tests provide clues; similar colors may need another method to confirm an identity.": "Al calentar la muestra, sus átomos e iones se excitan. Cuando los electrones regresan a niveles de energía más bajos, emiten luz con longitudes de onda características. Las pruebas de la llama dan pistas. Si dos colores se parecen, quizá necesites otro método para confirmar la identidad.",
  "This simulation uses separate, pure samples and idealized colors. Sodium contamination can mask other colors in a real lab. Follow your teacher’s safety instructions for physical experiments.": "Esta simulación usa muestras puras y separadas, y colores idealizados. En un laboratorio real, la contaminación con sodio puede ocultar otros colores. Sigue las instrucciones de seguridad de tu maestro o maestra en los experimentos reales.",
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
  "Lithium's flame": "La llama del litio",
  "Click the Lithium LiCl bottle. What does the flame readout say?": "Haz clic en el frasco Litio LiCl. ¿Qué dice la lectura de la llama?",
  "Strontium gives a scarlet red flame, but this is lithium. Make sure you clicked the Lithium LiCl bottle, then read the flame readout.":
    "El estroncio da una llama de color rojo escarlata, pero esta muestra es litio. Asegúrate de hacer clic en el frasco Litio LiCl y luego lee la lectura de la llama.",
  "That is the calcium flame. Check which bottle you clicked. The sample label above the readout names it.":
    "Esa es la llama del calcio. Revisa en qué frasco hiciste clic. La etiqueta de la muestra, arriba de la lectura, dice cuál es.",
  "That is the sodium flame, the golden yellow one. Check the sample label above the readout. It should say LITHIUM CHLORIDE.":
    "Esa es la llama del sodio, la amarilla dorada. Revisa la etiqueta de la muestra, arriba de la lectura. Debe decir CLORURO DE LITIO.",
  "Lithium chloride gives a {liFlame}. Strontium looks red too ({srFlame}) and calcium is more orange ({caFlame}), so read the exact color text, not just the word red.":
    "El cloruro de litio da una {liFlame}. El estroncio también se ve rojo ({srFlame}) y el calcio es más anaranjado ({caFlame}), así que lee el texto exacto del color, no solo la palabra rojo.",
  // Lab check, question 2
  "Green flames": "Llamas verdes",
  "Click the Copper CuCl₂ bottle and then the Barium BaCl₂ bottle. Which sample gives the apple green flame?":
    "Haz clic en el frasco Cobre CuCl₂ y luego en el frasco Bario BaCl₂. ¿Qué muestra da la llama de color verde manzana?",
  "Copper looks green too, but its readout says Blue-green. Look for Apple green in the flame readout.":
    "El cobre también se ve verde, pero su lectura dice verde azulado. Busca verde manzana en la lectura de la llama.",
  "Cesium gives a blue-violet flame. Click it and compare the readout with the apple green one.":
    "El cesio da una llama de color violeta azulado. Haz clic en él y compara su lectura con la de la llama verde manzana.",
  "Potassium gives a pale lilac flame. Look for Apple green in the flame readout.":
    "El potasio da una llama de color lila pálido. Busca verde manzana en la lectura de la llama.",
  "The {baFlame} is barium. Copper gives a {cuFlame}. Both look green, so the exact color text and the sample label tell them apart.":
    "La {baFlame} es del bario. El cobre da una {cuFlame}. Las dos se ven verdes, así que el texto exacto del color y la etiqueta de la muestra las distinguen.",
  // Lab check, question 3
  "Group 1 chlorides": "Cloruros del grupo 1",
  "Click the four Group 1 chlorides: Lithium LiCl, Sodium NaCl, Potassium KCl and Cesium CsCl. Which one gives the blue-violet flame?":
    "Haz clic en los cuatro cloruros del grupo 1: Litio LiCl, Sodio NaCl, Potasio KCl y Cesio CsCl. ¿Cuál da la llama de color violeta azulado?",
  "Potassium is the pale lilac one, a light purple. Look for blue-violet in the flame readout.":
    "El potasio es el de color lila pálido, un morado claro. Busca violeta azulado en la lectura de la llama.",
  "Sodium gives an intense golden yellow flame. Look for blue-violet in the flame readout.":
    "El sodio da una llama de color amarillo dorado intenso. Busca violeta azulado en la lectura de la llama.",
  "Lithium gives a crimson red flame. Look for blue-violet in the flame readout.":
    "El litio da una llama de color rojo carmesí. Busca violeta azulado en la lectura de la llama.",
  "Metals in the same group do not give the same color. Cesium gives a {csFlame}, potassium a {kFlame}, sodium an {naFlame} and lithium a {liFlame}. Each ion has its own set of emission wavelengths.":
    "Los metales del mismo grupo no dan el mismo color. El cesio da una {csFlame}, el potasio una {kFlame}, el sodio una {naFlame} y el litio una {liFlame}. Cada ion tiene su propio conjunto de longitudes de onda de emisión.",
  // Lab check, question 4
  "The tray counter": "El contador de la charola",
  "Click these bottles in this order: Lithium, Sodium, Lithium again, the Unknown sample, then Potassium. What does the tray counter show?":
    "Haz clic en estos frascos en este orden: Litio, Sodio, otra vez Litio, la Muestra desconocida y luego Potasio. ¿Qué marca el contador de la charola?",
  "That counts every click. The counter counts different known samples, so a repeat does not add to it.":
    "Eso cuenta cada clic. El contador cuenta muestras conocidas distintas, así que repetir una no suma.",
  "The Unknown sample does not add to the count, because the counter tracks the eight known samples. Count the different known bottles you clicked.":
    "La Muestra desconocida no suma al conteo, porque el contador lleva la cuenta de las ocho muestras conocidas. Cuenta los frascos conocidos distintos en los que hiciste clic.",
  "The counter keeps every known sample you tested, not just the last one. Count the different known bottles you clicked.":
    "El contador guarda todas las muestras conocidas que probaste, no solo la última. Cuenta los frascos conocidos distintos en los que hiciste clic.",
  "You tested three different known samples: lithium, sodium and potassium. The repeat of lithium and the unknown do not add, so the tray shows {right}.":
    "Probaste tres muestras conocidas distintas: litio, sodio y potasio. La repetición del litio y la muestra desconocida no suman, así que la charola marca {right}.",
  // Lab check, question 5. Only the explanation, shown after a right answer or Show me, names the unknown.
  "Identify the unknown": "Identifica la muestra desconocida",
  "Click the Unknown sample and read its flame. Then click the known samples and compare. Which known salt is the unknown?":
    "Haz clic en la Muestra desconocida y lee su llama. Luego haz clic en las muestras conocidas y compara. ¿Qué sal conocida es la muestra desconocida?",
  "Strontium is red too, but its flame text is Scarlet red. Compare the exact text of the unknown's flame readout with each known flame.":
    "El estroncio también es rojo, pero el texto de su llama es rojo escarlata. Compara el texto exacto de la lectura de la llama de la muestra desconocida con cada llama conocida.",
  "Lithium gives a crimson red flame. Compare the exact text of the unknown's flame readout with each known flame.":
    "El litio da una llama de color rojo carmesí. Compara el texto exacto de la lectura de la llama de la muestra desconocida con cada llama conocida.",
  "Sodium gives an intense golden yellow flame, which is a different color. Compare the exact text of the unknown's flame readout with each known flame.":
    "El sodio da una llama de color amarillo dorado intenso, que es un color distinto. Compara el texto exacto de la lectura de la llama de la muestra desconocida con cada llama conocida.",
  "The unknown's flame readout says {unk}. Only calcium chloride gives that. Strontium ({srFlame}) is the closest look-alike, so read the text carefully before you decide.":
    "La lectura de la llama de la muestra desconocida dice {unk}. Solo el cloruro de calcio da esa llama. El estroncio ({srFlame}) es el que más se le parece, así que lee el texto con cuidado antes de decidir."
}};

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the lab's own salts (model.js) and the text the
  // page prints (the zsa-ft:request-lab event in lab.js), so no answer is written here. setup is what Set up the lab
  // does: a fresh investigation with the mystery sample fixed to setup.unknown. read is the readout the choices quote:
  // "flame" (#observation), "sample" (the bottle text) or "progress" (#progress). salts names the salt behind each
  // choice; a question without a right salt (question 5) asks for the setup's unknown. clicks is the order question 4
  // asks for. {liFlame} and the like are each salt's flame readout inside a sentence; {unk} is the unknown's readout.
  // The question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, FLLC).
  var fixed = {unknown: "ca"};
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
      {id: "lithium", title: "Lithium's flame", setup: fixed, read: "flame", salts: {right: "li", sr: "sr", ca: "ca", na: "na"},
        question: "Click the Lithium LiCl bottle. What does the flame readout say?",
        choices: [["right", "{right}", null], ["sr", "{sr}", "sr"], ["ca", "{ca}", "ca"], ["na", "{na}", "na"]],
        feedback: {
          sr: "Strontium gives a scarlet red flame, but this is lithium. Make sure you clicked the Lithium LiCl bottle, then read the flame readout.",
          ca: "That is the calcium flame. Check which bottle you clicked. The sample label above the readout names it.",
          na: "That is the sodium flame, the golden yellow one. Check the sample label above the readout. It should say LITHIUM CHLORIDE."
        },
        explanation: "Lithium chloride gives a {liFlame}. Strontium looks red too ({srFlame}) and calcium is more orange ({caFlame}), so read the exact color text, not just the word red."},
      {id: "green", title: "Green flames", setup: fixed, read: "sample", salts: {right: "ba", cu: "cu", cs: "cs", k: "k"},
        question: "Click the Copper CuCl₂ bottle and then the Barium BaCl₂ bottle. Which sample gives the apple green flame?",
        choices: [["right", "{right}", null], ["cu", "{cu}", "cu"], ["cs", "{cs}", "cs"], ["k", "{k}", "k"]],
        feedback: {
          cu: "Copper looks green too, but its readout says Blue-green. Look for Apple green in the flame readout.",
          cs: "Cesium gives a blue-violet flame. Click it and compare the readout with the apple green one.",
          k: "Potassium gives a pale lilac flame. Look for Apple green in the flame readout."
        },
        explanation: "The {baFlame} is barium. Copper gives a {cuFlame}. Both look green, so the exact color text and the sample label tell them apart."},
      {id: "group1", title: "Group 1 chlorides", setup: fixed, read: "sample", salts: {right: "cs", k: "k", na: "na", li: "li"},
        question: "Click the four Group 1 chlorides: Lithium LiCl, Sodium NaCl, Potassium KCl and Cesium CsCl. Which one gives the blue-violet flame?",
        choices: [["right", "{right}", null], ["k", "{k}", "k"], ["na", "{na}", "na"], ["li", "{li}", "li"]],
        feedback: {
          k: "Potassium is the pale lilac one, a light purple. Look for blue-violet in the flame readout.",
          na: "Sodium gives an intense golden yellow flame. Look for blue-violet in the flame readout.",
          li: "Lithium gives a crimson red flame. Look for blue-violet in the flame readout."
        },
        explanation: "Metals in the same group do not give the same color. Cesium gives a {csFlame}, potassium a {kFlame}, sodium an {naFlame} and lithium a {liFlame}. Each ion has its own set of emission wavelengths."},
      {id: "tray", title: "The tray counter", setup: fixed, read: "progress", clicks: ["li", "na", "li", "unknown", "k"],
        question: "Click these bottles in this order: Lithium, Sodium, Lithium again, the Unknown sample, then Potassium. What does the tray counter show?",
        choices: [["right", "{right}", null], ["clicks", "{clicks}", "clicks"], ["unknown", "{unknown}", "unknown"], ["last", "{last}", "last"]],
        feedback: {
          clicks: "That counts every click. The counter counts different known samples, so a repeat does not add to it.",
          unknown: "The Unknown sample does not add to the count, because the counter tracks the eight known samples. Count the different known bottles you clicked.",
          last: "The counter keeps every known sample you tested, not just the last one. Count the different known bottles you clicked."
        },
        explanation: "You tested three different known samples: lithium, sodium and potassium. The repeat of lithium and the unknown do not add, so the tray shows {right}."},
      {id: "unknown", title: "Identify the unknown", setup: fixed, read: "sample", salts: {sr: "sr", li: "li", na: "na"},
        question: "Click the Unknown sample and read its flame. Then click the known samples and compare. Which known salt is the unknown?",
        choices: [["right", "{right}", null], ["sr", "{sr}", "sr"], ["li", "{li}", "li"], ["na", "{na}", "na"]],
        feedback: {
          sr: "Strontium is red too, but its flame text is Scarlet red. Compare the exact text of the unknown's flame readout with each known flame.",
          li: "Lithium gives a crimson red flame. Compare the exact text of the unknown's flame readout with each known flame.",
          na: "Sodium gives an intense golden yellow flame, which is a different color. Compare the exact text of the unknown's flame readout with each known flame."
        },
        explanation: "The unknown's flame readout says {unk}. Only calcium chloride gives that. Strontium ({srFlame}) is the closest look-alike, so read the text carefully before you decide."}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="flame-test-lab"]');
  if (!root) return;
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  i18n.configure(copy);
}());
