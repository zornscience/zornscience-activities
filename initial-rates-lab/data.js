(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html and lab.js exactly (a unit test checks both ways).
  // Terms follow the Style Kit glossary and the live Spanish lesson 5.2 Introducción a la ley de velocidad: velocidad
  // inicial, ley de velocidad, constante de velocidad, orden de reacción (orden cero, primer orden, segundo orden),
  // orden global, ensayo, concentración, reactivo, productos, se duplica, se triplica, aumentó 4 veces, despeja. New
  // wording (constante for "held constant", Ley 1 and Ley 2, plan, predicción, reacciones nuevas) is in
  // SPANISH_TERMS.md with its sources. Formulas, units and the decimal point are unchanged; "rate" inside a formula is
  // "velocidad", as in the lesson (velocidad = k[A]^m[B]^n). A caret token (^2, ^−1) is a superscript, drawn by lab.js.
  const es = {
    // Page, header and dialogs
    "Initial Rates Lab": "Laboratorio de velocidades iniciales",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Share activity": "Compartir actividad",
    "Close": "Cerrar",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your answers and results are not included.": "Comparte una actividad nueva. Tus respuestas y resultados no se incluyen.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "Run trials of the reaction A + B → products at one constant temperature, and use the initial rates to find its rate law.":
      "Haz ensayos de la reacción A + B → productos a una temperatura constante y usa las velocidades iniciales para encontrar su ley de velocidad.",
    "Case 1: Two rate laws fit the first two trials. Plan a third trial that tells them apart, predict its rate under each law, then run it.":
      "Caso 1: Dos leyes de velocidad se ajustan a los dos primeros ensayos. Planea un tercer ensayo que las distinga, predice su velocidad según cada ley y luego hazlo.",
    "Case 2: Plan trials for a new reaction. Find the order of reaction in each reactant, then the rate constant k with its units.":
      "Caso 2: Planea ensayos para una reacción nueva. Encuentra el orden de reacción en cada reactivo y luego la constante de velocidad k con sus unidades.",
    "You can open the cases in any order. Nothing is graded, saved or sent. The New reactions button changes the hidden rate laws.":
      "Puedes abrir los casos en cualquier orden. Nada se califica, se guarda ni se envía. El botón Reacciones nuevas cambia las leyes de velocidad ocultas.",
    "Back to the lesson": "Volver a la lección",
    "Lab progress": "Avance del laboratorio",
    "About this model": "Acerca de este modelo",
    "Each trial's initial rate comes from a hidden rate law with an order of 0, 1 or 2 in each reactant. The temperature does not change, so the rate constant k is the same in every trial.":
      "La velocidad inicial de cada ensayo sale de una ley de velocidad oculta con un orden de 0, 1 o 2 en cada reactivo. La temperatura no cambia, así que la constante de velocidad k es la misma en todos los ensayos.",
    "The initial rate is the rate at the very start of a trial, before the concentrations change much.":
      "La velocidad inicial es la velocidad justo al inicio de un ensayo, antes de que las concentraciones cambien mucho.",
    "The rates are exact, with no measurement error. In a real lab, measured rates scatter, so the orders are rounded to the nearest whole number.":
      "Las velocidades son exactas, sin error de medición. En un laboratorio real, las velocidades medidas varían un poco, así que los órdenes se redondean al número entero más cercano.",
    "The hidden rate laws come from a number in the page's address, so reloading the page keeps the same reactions.":
      "Las leyes de velocidad ocultas salen de un número en la dirección de la página, así que al volver a cargar la página se conservan las mismas reacciones.",
    "All activities": "Todas las actividades",
    // Shared lab kit strings (shared/zsa-labkit.js)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",

    // Run bar, progress track and checks
    "A + B → products": "A + B → productos",
    "Every trial runs at the same constant temperature, so k does not change.": "Todos los ensayos se hacen a la misma temperatura constante, así que k no cambia.",
    "New reactions have new hidden rate laws and clear your trials and answers. Start over?":
      "Las reacciones nuevas tienen leyes de velocidad ocultas nuevas y borran tus ensayos y respuestas. ¿Quieres empezar de nuevo?",
    "Yes, start over": "Sí, empezar de nuevo",
    "Keep these": "Conservar estas",
    "New reactions": "Reacciones nuevas",
    "New reactions. The hidden rate laws are new, and your trials and answers are cleared.":
      "Reacciones nuevas. Las leyes de velocidad ocultas son nuevas y se borraron tus ensayos y respuestas.",
    "Case 1: Two possible laws": "Caso 1: Dos leyes posibles",
    "Case 2: A new reaction": "Caso 2: Una reacción nueva",
    "Case {n} of 2": "Caso {n} de 2",
    "(done)": "(hecho)",
    "Check": "Comprobar",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Pick one answer.": "Elige una respuesta.",
    "Go on to {part}": "Seguir con {part}",
    "Not every part is right yet. Read the notes, change your picks and check again.":
      "Todavía no todo está correcto. Lee las notas, cambia tus respuestas y vuelve a comprobar.",

    // The evidence table
    "Evidence": "Evidencia",
    "Trial": "Ensayo",
    "Initial rate (M/s)": "Velocidad inicial (M/s)",
    "held constant": "constante",
    "Initial rates, case 1": "Velocidades iniciales, caso 1",
    "Initial rates, case 2": "Velocidades iniciales, caso 2",
    "Two possible rate laws": "Dos leyes de velocidad posibles",
    "Rate law": "Ley de velocidad",
    "rate = k{term}": "velocidad = k{term}",
    "Law {n}: {law}": "Ley {n}: {law}",
    "Trial {n} holds [{x}] constant at {c} M, the same as trial 1.": "El ensayo {n} mantiene [{x}] constante en {c} M, igual que el ensayo 1.",
    "Trial {n}: [A] = {a} M, [B] = {b} M, initial rate {rate} M/s.": "Ensayo {n}: [A] = {a} M, [B] = {b} M, velocidad inicial {rate} M/s.",

    // Plans
    "Double [A] only": "Duplicar solo [A]",
    "Double [B] only": "Duplicar solo [B]",
    "Double both": "Duplicar las dos",
    "Triple [A] only": "Triplicar solo [A]",
    "Triple [B] only": "Triplicar solo [B]",
    "Cut [B] in half only": "Reducir solo [B] a la mitad",
    "doubles": "se duplica",
    "triples": "se triplica",
    "stays the same": "no cambia",
    "is cut in half": "se reduce a la mitad",

    // Case 1
    "Trials 1 and 2 doubled [A] and [B] together, and the initial rate doubled. Two rate laws could explain that.":
      "En los ensayos 1 y 2, [A] y [B] se duplicaron a la vez y la velocidad inicial se duplicó. Dos leyes de velocidad podrían explicarlo.",
    "Which rate law fits trials 1 and 2?": "¿Qué ley de velocidad se ajusta a los ensayos 1 y 2?",
    "Only Law 1, {law}": "Solo la ley 1, {law}",
    "Only Law 2, {law}": "Solo la ley 2, {law}",
    "Both laws": "Las dos leyes",
    "Neither law": "Ninguna de las dos",
    "Right. [A] and [B] both doubled, so Law 1 says the rate doubles, and so does Law 2. Trials 1 and 2 cannot tell them apart.":
      "Correcto. [A] y [B] se duplicaron, así que la ley 1 dice que la velocidad se duplica, y la ley 2 también. Los ensayos 1 y 2 no pueden distinguirlas.",
    "Law 1 fits, but check Law 2 too: [B] also doubled, so Law 2 also says the rate doubles.":
      "La ley 1 se ajusta, pero revisa también la ley 2: [B] también se duplicó, así que la ley 2 también dice que la velocidad se duplica.",
    "Law 2 fits, but check Law 1 too: [A] also doubled, so Law 1 also says the rate doubles.":
      "La ley 2 se ajusta, pero revisa también la ley 1: [A] también se duplicó, así que la ley 1 también dice que la velocidad se duplica.",
    "Look again: [A] and [B] both doubled and the rate doubled. Law 1 and Law 2 each say the rate doubles.":
      "Vuelve a mirar: [A] y [B] se duplicaron y la velocidad se duplicó. La ley 1 y la ley 2 dicen, cada una, que la velocidad se duplica.",
    "Plan trial 3": "Planea el ensayo 3",
    "Pick starting concentrations that could tell the two laws apart. Then predict the rate under each law.":
      "Elige concentraciones iniciales que puedan distinguir las dos leyes. Luego predice la velocidad según cada ley.",
    "Trial 3 starting concentrations": "Concentraciones iniciales del ensayo 3",
    "If Law 1, {law}, is right, the rate of trial 3 is:": "Si la ley 1, {law}, es correcta, la velocidad del ensayo 3 es:",
    "If Law 2, {law}, is right, the rate of trial 3 is:": "Si la ley 2, {law}, es correcta, la velocidad del ensayo 3 es:",
    "Drag Run onto the flask": "Arrastra Hacer el ensayo al matraz",
    "Check my plan": "Comprobar mi plan",
    "Pick a plan and both predictions.": "Elige un plan y las dos predicciones.",
    "Good plan. It changes [{x}] only and holds [{y}] constant, so the two laws predict different rates.":
      "Buen plan. Cambia solo [{x}] y mantiene [{y}] constante, así que las dos leyes predicen velocidades distintas.",
    "This plan doubles [A] and [B] together, like trial 2. Both laws predict the same rate, so trial 3 could not tell them apart. Change one concentration and hold the other constant.":
      "Este plan duplica [A] y [B] a la vez, como el ensayo 2. Las dos leyes predicen la misma velocidad, así que el ensayo 3 no podría distinguirlas. Cambia una concentración y mantén la otra constante.",
    "Law {n} says the rate changes by the same factor as [{x}]. In this plan [{x}] {change}, so the rate is {rate} M/s.":
      "La ley {n} dice que la velocidad cambia por el mismo factor que [{x}]. En este plan, [{x}] {change}, así que la velocidad es {rate} M/s.",
    "Your plan and predictions are ready. Run trial 3.": "Tu plan y tus predicciones están listos. Haz el ensayo 3.",
    "Run trial 3": "Hacer el ensayo 3",
    "Predictions and result": "Predicciones y resultado",
    "Trial 3: predicted and measured rates": "Ensayo 3: velocidades predichas y medidas",
    "Predicted rate (M/s)": "Velocidad predicha (M/s)",
    "Matches trial 3?": "¿Coincide con el ensayo 3?",
    "Measured in trial 3": "Medida en el ensayo 3",
    "Yes": "Sí",
    "No": "No",
    "Which rate law does the evidence support?": "¿Qué ley de velocidad apoya la evidencia?",
    "Still can't tell": "Todavía no se puede saber",
    "Right. Trial 3 measured {rate} M/s, the rate Law {n} predicted. The reaction is first order in {x} and zero order in {y}: changing [{y}] does not change the rate.":
      "Correcto. El ensayo 3 midió {rate} M/s, la velocidad que predijo la ley {n}. La reacción es de primer orden en {x} y de orden cero en {y}: cambiar [{y}] no cambia la velocidad.",
    "Trial 3 measured {rate} M/s, but Law {n} predicted {pred} M/s. Compare the measured rate with each prediction.":
      "El ensayo 3 midió {rate} M/s, pero la ley {n} predijo {pred} M/s. Compara la velocidad medida con cada predicción.",
    "If the rate law were {law}, trial 2 would be 4 times as fast as trial 1, not 2 times.":
      "Si la ley de velocidad fuera {law}, el ensayo 2 sería 4 veces más rápido que el ensayo 1, no 2 veces.",
    "Trial 3 held one concentration constant, so the two laws predicted different rates. Which prediction matches the measured rate?":
      "El ensayo 3 mantuvo constante una concentración, así que las dos leyes predijeron velocidades distintas. ¿Qué predicción coincide con la velocidad medida?",
    "Changing one concentration and holding the other constant made the two laws predict different rates, so only one could match.":
      "Al cambiar una concentración y mantener la otra constante, las dos leyes predijeron velocidades distintas, así que solo una podía coincidir.",

    // Case 2
    "A new reaction runs at the same constant temperature. Its rate law is {law}, and each order is 0, 1 or 2. Plan trials to find m and n, then find k.":
      "Una reacción nueva se hace a la misma temperatura constante. Su ley de velocidad es {law}, y cada orden es 0, 1 o 2. Planea ensayos para encontrar m y n, y luego encuentra k.",
    "Plan the next trial": "Planea el siguiente ensayo",
    "Starting concentrations for trial {n}": "Concentraciones iniciales del ensayo {n}",
    "Run trial {n}": "Hacer el ensayo {n}",
    "Pick a plan first.": "Primero elige un plan.",
    "This plan changes [A] and [B] together, so the change in rate could come from either one. Change one concentration and hold the other constant.":
      "Este plan cambia [A] y [B] a la vez, así que el cambio de velocidad podría venir de cualquiera de las dos. Cambia una concentración y mantén la otra constante.",
    "You have run every trial that changes one concentration.": "Ya hiciste todos los ensayos que cambian una sola concentración.",
    "Find the orders": "Encuentra los órdenes",
    "Run at least one trial that changes only [A] and one that changes only [B]. Then compare each with trial 1.":
      "Haz al menos un ensayo que cambie solo [A] y otro que cambie solo [B]. Luego compara cada uno con el ensayo 1.",
    "Order in A, m": "Orden en A, m",
    "Order in B, n": "Orden en B, n",
    "0 (zero order)": "0 (orden cero)",
    "1 (first order)": "1 (primer orden)",
    "2 (second order)": "2 (segundo orden)",
    "Check orders": "Comprobar órdenes",
    "Pick an order for A and for B.": "Elige un orden para A y otro para B.",
    "Both orders are right. Now find k.": "Los dos órdenes son correctos. Ahora encuentra k.",
    "In trials 1 and {i}, [{x}] went up {f} times and the rate {result}.": "En los ensayos 1 y {i}, [{x}] aumentó {f} veces y la velocidad {result}.",
    "did not change": "no cambió",
    "went up 2 times": "aumentó 2 veces",
    "went up 3 times": "aumentó 3 veces",
    "went up 4 times": "aumentó 4 veces",
    "went up 9 times": "aumentó 9 veces",
    "The rate changes by the factor raised to the order: {f}^{o} = {r}, so the order in {x} is {o}.":
      "La velocidad cambia por el factor elevado al orden: {f}^{o} = {r}, así que el orden en {x} es {o}.",
    "The rate changes by the factor raised to the order. Which order gives that?":
      "La velocidad cambia por el factor elevado al orden. ¿Qué orden da ese resultado?",
    "Find k": "Encuentra k",
    "[{x}]^0 = 1, so [{x}] drops out of the rate law.": "[{x}]^0 = 1, así que [{x}] desaparece de la ley de velocidad.",
    "Use trial 1 to find k, with its units.": "Usa el ensayo 1 para encontrar k, con sus unidades.",
    "Right. k = rate ÷ {div} = {setup} = {k}. The overall order is {o}, so k has units of {units}.":
      "Correcto. k = velocidad ÷ {div} = {setup} = {k}. El orden global es {o}, así que las unidades de k son {units}.",
    "The number is right, but check the units. The overall order is {o}, so divide M/s by M^{o}: k has units of {units}.":
      "El número es correcto, pero revisa las unidades. El orden global es {o}, así que divide M/s entre M^{o}: las unidades de k son {units}.",
    "Solve the rate law for k: divide the rate by {div}. Do not multiply.": "Despeja k de la ley de velocidad: divide la velocidad entre {div}. No multipliques.",
    "Raise each concentration to its order. The rate law has {term}, so k = rate ÷ {div}.":
      "Eleva cada concentración a su orden. La ley de velocidad tiene {term}, así que k = velocidad ÷ {div}.",
    "A zero-order reactant drops out: [{y}]^0 = 1. Divide only by {div}.": "Un reactivo de orden cero desaparece de la ley: [{y}]^0 = 1. Divide solo entre {div}.",
    "You found the rate law from initial rates: change one concentration, hold the other constant and compare each trial with trial 1.":
      "Encontraste la ley de velocidad con velocidades iniciales: cambia una concentración, mantén la otra constante y compara cada ensayo con el ensayo 1."
  };
  const copy = Object.freeze({title: "Initial Rates Lab", es: Object.freeze(es)});

  const api = Object.freeze({copy});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="initial-rates-lab"]');
  if (root) root.addEventListener("zsa-ir:request-data", event => event.detail.receive(api));
}());
