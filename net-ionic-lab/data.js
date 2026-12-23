(function () {
  "use strict";
  // Net Ionic Reactions Lab: every English string with its Mexican Spanish translation, for ../shared/zsa-i18n.js.
  // English is the default and the fallback. Formulas, charges, state symbols, numbers and units stay exactly as written.
  var copy = {title:"Net Ionic Reactions Lab", es:{
  // Header, instructions and share
  "Net Ionic Reactions Lab": "Laboratorio de reacciones iónicas netas",
  "ZornScience home": "Inicio de ZornScience",
  "Activity tools": "Herramientas de la actividad",
  "Instructions": "Instrucciones",
  "Share": "Compartir",
  "How to use this lab": "Guía para usar este laboratorio",
  "Close instructions": "Cerrar instrucciones",
  "Choose a reaction under {select}.": "Elige una reacción en {select}.",
  "Inspect the starting solutions, then choose {mix}. The beaker starts empty. Watch each 10 mL portion pour in and raise the liquid level; for the zinc trial, the solution goes in before the metal strip.": "Revisa las soluciones iniciales y luego elige {mix}. El vaso de precipitados empieza vacío. Observa cómo se vierte cada porción de 10 mL y cómo sube el nivel del líquido. En el ensayo con zinc, la solución se agrega antes que la tira de metal.",
  "For mixtures that form a precipitate, wait five seconds after mixing finishes. The solid then settles automatically, leaving clearer liquid above. For the zinc trial, observe the coating on the metal.": "En las mezclas que forman un precipitado, espera cinco segundos después de que termine la mezcla. Luego el sólido se asienta solo y deja arriba un líquido más transparente. En el ensayo con zinc, observa el recubrimiento sobre el metal.",
  "Reset to replay, or select another mixture. Open {reveal} after making your own observations.": "Reinicia para repetir o elige otra mezcla. Abre {reveal} después de hacer tus propias observaciones.",
  "The ten mixtures follow the attached lab’s observation table. Solution colors and precipitate textures are illustrative; actual appearance depends on lighting, concentration and time. Mixing colors alone does not establish a reaction.": "Las diez mezclas siguen la tabla de observaciones del laboratorio adjunto. Los colores de las soluciones y las texturas de los precipitados son ilustrativos; el aspecto real depende de la iluminación, la concentración y el tiempo. Que los colores se mezclen no demuestra por sí solo que haya una reacción.",
  "Virtual reagents only. In a real lab, use eye protection and your teacher’s handling and waste instructions, especially for lead and silver compounds and sodium hydroxide.": "Solo reactivos virtuales. En un laboratorio real, usa protección para los ojos y sigue las instrucciones de tu maestro o maestra para manejar y desechar los reactivos, sobre todo los compuestos de plomo y de plata y el hidróxido de sodio.",
  "Share this activity": "Compartir esta actividad",
  "Close share options": "Cerrar opciones para compartir",
  "Share a fresh lab with your class.": "Comparte el laboratorio desde cero con tu grupo.",
  "Activity link": "Enlace de la actividad",
  "Copy link": "Copiar enlace",
  "Share by email": "Compartir por correo electrónico",
  "Link copied.": "Enlace copiado.",
  "Select and copy the activity link.": "Selecciona y copia el enlace de la actividad.",
  "Enable JavaScript to use this simulation.": "Activa JavaScript para usar esta simulación.",
  // Mixture list and bench
  "Select a mixture": "Elige una mezcla",
  "Lab mixtures": "Mezclas del laboratorio",
  "Sodium chloride": "Cloruro de sodio",
  "Copper(II) sulfate": "Sulfato de cobre(II)",
  "Lead(II) nitrate": "Nitrato de plomo(II)",
  "Silver nitrate": "Nitrato de plata",
  "Calcium chloride": "Cloruro de calcio",
  "Iron(III) nitrate": "Nitrato de hierro(III)",
  "Sodium hydroxide": "Hidróxido de sodio",
  "Zinc": "Zinc",
  "solid": "sólido",
  "BOROSILICATE GLASSWARE": "MATERIAL DE VIDRIO DE BOROSILICATO",
  "ROOM TEMPERATURE · 22 °C": "TEMPERATURA AMBIENTE · 22 °C",
  "Two reagent bottles and a glass reaction beaker on a laboratory bench": "Dos frascos de reactivo y un vaso de precipitados de vidrio para la reacción sobre una mesa de laboratorio",
  "10 mL of each solution · zinc trial uses a small metal strip": "10 mL de cada solución · el ensayo con zinc usa una tira pequeña de metal",
  "Zn · metal strip": "Zn · tira de metal",
  "REACTION BEAKER": "VASO DE PRECIPITADOS PARA LA REACCIÓN",
  // Controls, phases and status
  "Mix reagents": "Mezclar reactivos",
  "Reset mixture": "Reiniciar mezcla",
  "Drag a bottle into the beaker": "Arrastra un frasco al vaso de precipitados",
  "Fresh glassware is ready.": "El material de vidrio limpio está listo.",
  "Ready to mix": "Listo para mezclar",
  "The beaker is empty. Ready to add the reagents.": "El vaso de precipitados está vacío. Todo listo para agregar los reactivos.",
  "Adding {reagent}": "Agregando {lower}",
  "Adding {reagent}.": "Agregando {lower}.",
  "First addition complete": "Primera adición completa",
  "First addition complete.": "Primera adición completa.",
  "Lowering the zinc strip": "Bajando la tira de zinc",
  "Lowering the zinc strip.": "Bajando la tira de zinc.",
  "Observing the mixture": "Observando la mezcla",
  "Observing the mixture.": "Observando la mezcla.",
  "Mixed": "Mezclado",
  "Reaction time accelerated: lead has deposited on the zinc.": "Tiempo de reacción acelerado: el plomo se depositó sobre el zinc.",
  "Observe the liquid and look for suspended solid.": "Observa el líquido y busca sólido en suspensión.",
  "Settling…": "Asentándose…",
  "The precipitate is sinking, leaving clearer liquid above.": "El precipitado se hunde y deja arriba un líquido más transparente.",
  "Settled": "Asentado",
  "Solid has collected at the bottom of the beaker. Settling time is accelerated.": "El sólido se juntó en el fondo del vaso de precipitados. El tiempo de asentamiento está acelerado.",
  // Observations
  "WHAT CAN YOU SEE?": "¿QUÉ PUEDES VER?",
  "Before mixing": "Antes de mezclar",
  "After mixing": "Después de mezclar",
  "{first}: {firstLook}. {second}: {secondLook}.": "{first}: {firstLook}. {second}: {secondLook}.",
  "a silvery gray metal strip": "una tira de metal gris plateado",
  "a transparent blue solution": "una solución azul transparente",
  "a transparent yellow solution": "una solución amarilla transparente",
  "a clear, colorless solution": "una solución transparente e incolora",
  "The mixture stays transparent and blue, paler than the original copper(II) sulfate solution. No precipitate appears.": "La mezcla se mantiene transparente y azul, más pálida que la solución original de sulfato de cobre(II). No aparece ningún precipitado.",
  "A dark gray, crystalline lead coating grows on the zinc. Some zinc dissolves; the solution remains colorless.": "Sobre el zinc crece un recubrimiento cristalino de plomo, de color gris oscuro. Parte del zinc se disuelve y la solución sigue incolora.",
  "A white, curdy cloud appears immediately. Silver chloride particles gather and settle, leaving a clearer liquid above.": "De inmediato aparece una nube blanca y grumosa. Las partículas de cloruro de plata se juntan y se asientan, y dejan arriba un líquido más transparente.",
  "The mixture remains transparent and pale yellow. No solid or gas appears.": "La mezcla sigue transparente y de color amarillo pálido. No aparece ningún sólido ni gas.",
  "A rust-brown, gelatinous precipitate forms and slowly settles into loose clumps.": "Se forma un precipitado gelatinoso de color café rojizo que se asienta poco a poco en grumos sueltos.",
  "The mixture stays transparent and pale yellow. No precipitate appears.": "La mezcla se mantiene transparente y de color amarillo pálido. No aparece ningún precipitado.",
  "The two transparent solutions combine into a blue-green mixture. No solid forms.": "Las dos soluciones transparentes se combinan en una mezcla verde azulada. No se forma ningún sólido.",
  "A fine white lead(II) sulfate precipitate forms in a pale blue solution. The blue liquid remains above the settling solid.": "Se forma un precipitado blanco y fino de sulfato de plomo(II) en una solución azul pálido. El líquido azul queda arriba del sólido que se asienta.",
  "A white crystalline precipitate forms and settles. The liquid above it remains colorless.": "Se forma un precipitado blanco y cristalino que se asienta. El líquido de arriba sigue incoloro.",
  "A light blue, gelatinous precipitate forms. Fluffy clumps gradually collect beneath the clearer liquid.": "Se forma un precipitado gelatinoso de color azul claro. Poco a poco se juntan grumos esponjosos debajo del líquido más transparente.",
  // The chemistry
  "Reveal the chemistry": "Mostrar la química",
  "No net ionic reaction.": "No hay reacción iónica neta.",
  "The ions remain dissolved. The blue solution is diluted when mixed with colorless sodium chloride.": "Los iones permanecen disueltos. La solución azul se diluye al mezclarse con el cloruro de sodio incoloro.",
  "Zinc transfers electrons to lead(II) ions. Lead metal deposits on the zinc surface; no gas is expected.": "El zinc transfiere electrones a los iones de plomo(II). El plomo metálico se deposita sobre la superficie del zinc; no se espera que se forme gas.",
  "Silver chloride has very low solubility. Sodium and nitrate ions remain in solution.": "El cloruro de plata tiene una solubilidad muy baja. Los iones de sodio y los iones nitrato permanecen en solución.",
  "The salts remain soluble. The iron(III) solution becomes paler through dilution.": "Las sales siguen siendo solubles. La solución de hierro(III) se vuelve más pálida por la dilución.",
  "Iron(III) hydroxide is insoluble. Hydroxide is in excess at these solution concentrations.": "El hidróxido de hierro(III) es insoluble. Con estas concentraciones de las soluciones, el hidróxido está en exceso.",
  "The ions remain dissolved under these conditions. Dilution can change the intensity of the yellow color.": "En estas condiciones, los iones permanecen disueltos. La dilución puede cambiar la intensidad del color amarillo.",
  "The combined blue and yellow colors do not by themselves indicate a chemical reaction. These salts remain dissolved.": "La combinación de los colores azul y amarillo no indica por sí sola una reacción química. Estas sales permanecen disueltas.",
  "Lead(II) sulfate is sparingly soluble. Copper(II) ions remain dissolved and give the liquid its blue color.": "El sulfato de plomo(II) es poco soluble. Los iones de cobre(II) permanecen disueltos y le dan al líquido su color azul.",
  "At room temperature and these concentrations, lead(II) chloride precipitates. Its appearance differs from the curdy silver chloride solid.": "A temperatura ambiente y con estas concentraciones, el cloruro de plomo(II) se precipita. Su aspecto es distinto al del sólido grumoso de cloruro de plata.",
  "Copper(II) hydroxide is insoluble. Hydroxide is in excess at these solution concentrations.": "El hidróxido de cobre(II) es insoluble. Con estas concentraciones de las soluciones, el hidróxido está en exceso.",
  // Footer
  "ZornScience · Idealized visual simulation · Reaction and settling times are accelerated.": "ZornScience · Simulación visual idealizada · Los tiempos de reacción y de asentamiento están acelerados.",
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
  // Lab check, the question asked in questions 3 and 4 (with a different observation)
  "Press Mix reagents and wait for Mixed. A gray coating grows on the zinc strip. Open Reveal the chemistry. Which net ionic equation does the lab show?":
    "Presiona Mezclar reactivos y espera a que diga Mezclado. Sobre la tira de zinc crece un recubrimiento gris. Abre Mostrar la química. ¿Qué ecuación iónica neta muestra el laboratorio?",
  "Press Mix reagents and wait for Mixed. A rust-brown solid forms. Open Reveal the chemistry. Which net ionic equation does the lab show?":
    "Presiona Mezclar reactivos y espera a que diga Mezclado. Se forma un sólido café rojizo. Abre Mostrar la química. ¿Qué ecuación iónica neta muestra el laboratorio?",
  // Lab check, question 1
  "A precipitate forms": "Se forma un precipitado",
  "Press Mix reagents and wait for Mixed. Open Reveal the chemistry. Which is the net ionic equation the lab shows?":
    "Presiona Mezclar reactivos y espera a que diga Mezclado. Abre Mostrar la química. ¿Cuál es la ecuación iónica neta que muestra el laboratorio?",
  "That is the molecular equation. A net ionic equation shows only the ions that change, and writes soluble salts as ions.":
    "Esa es la ecuación molecular. Una ecuación iónica neta muestra solo los iones que cambian y escribe las sales solubles como iones.",
  "Sodium and nitrate ions stay dissolved. They are spectators, so they do not appear in the net ionic equation.":
    "Los iones de sodio y los iones nitrato permanecen disueltos. Son iones espectadores, así que no aparecen en la ecuación iónica neta.",
  "Look at the beaker. A white solid forms, so the ions did react. Check the observation after mixing.":
    "Mira el vaso de precipitados. Se forma un sólido blanco, así que los iones sí reaccionaron. Revisa la observación después de mezclar.",
  "Silver ions and chloride ions join to make solid silver chloride. Sodium and nitrate ions stay dissolved, so they are left out. The net ionic equation is {right}.":
    "Los iones de plata y los iones cloruro se unen y forman cloruro de plata sólido. Los iones de sodio y los iones nitrato permanecen disueltos, así que no se incluyen. La ecuación iónica neta es {right}.",
  // Lab check, question 2
  "A color change, no reaction": "Un cambio de color sin reacción",
  "Press Mix reagents and wait for Mixed. The mixture turns blue-green. Open Reveal the chemistry. What does the lab show?":
    "Presiona Mezclar reactivos y espera a que diga Mezclado. La mezcla se vuelve verde azulada. Abre Mostrar la química. ¿Qué muestra el laboratorio?",
  "No solid forms in the beaker. Iron(III) sulfate is soluble, so those ions stay dissolved.":
    "No se forma ningún sólido en el vaso de precipitados. El sulfato de hierro(III) es soluble, así que esos iones permanecen disueltos.",
  "No solid forms in the beaker. Copper(II) nitrate is soluble, so those ions stay dissolved.":
    "No se forma ningún sólido en el vaso de precipitados. El nitrato de cobre(II) es soluble, así que esos iones permanecen disueltos.",
  "Two positive ions do not join into one ion. The color changes because blue and yellow solutions mix.":
    "Dos iones positivos no se unen en un solo ion. El color cambia porque se mezclan una solución azul y una amarilla.",
  "Blue and yellow solutions mixing look blue-green, but no solid, gas or new substance forms. All the ions stay dissolved, so the lab shows: {right} {ex6}":
    "Al mezclarse, una solución azul y una amarilla se ven verde azuladas, pero no se forma ningún sólido, gas ni sustancia nueva. Todos los iones permanecen disueltos, así que el laboratorio muestra: {right} {ex6}",
  // Lab check, question 3
  "A metal displaces a metal ion": "Un metal desplaza a un ion metálico",
  "That has the metals the wrong way round. The coating grows on the zinc, so lead metal forms and zinc dissolves.":
    "Ahí los metales están al revés. El recubrimiento crece sobre el zinc, así que se forma plomo metálico y el zinc se disuelve.",
  "Charge must balance. Zn loses 2 electrons and Pb²⁺ gains 2 electrons, so zinc becomes Zn²⁺.":
    "La carga debe estar balanceada. El Zn pierde 2 electrones y el Pb²⁺ gana 2 electrones, así que el zinc se convierte en Zn²⁺.",
  "That is the molecular equation. A net ionic equation leaves out the nitrate spectator ions.":
    "Esa es la ecuación molecular. Una ecuación iónica neta no incluye los iones nitrato, que son iones espectadores.",
  "Zinc gives electrons to lead(II) ions. Zinc dissolves as Zn²⁺ and lead metal coats the strip. The net ionic equation is {right}. {ex1}":
    "El zinc les cede electrones a los iones de plomo(II). El zinc se disuelve como Zn²⁺ y el plomo metálico recubre la tira. La ecuación iónica neta es {right}. {ex1}",
  // Lab check, question 4
  "Balance and states": "Balanceo y estados físicos",
  "Count the atoms and charges. Fe(OH)₃ has three hydroxide ions, so you need 3 OH⁻ on the left.":
    "Cuenta los átomos y las cargas. El Fe(OH)₃ tiene tres iones hidróxido, así que necesitas 3 OH⁻ a la izquierda.",
  "A solid forms in the beaker, so the product is (s), not (aq).":
    "En el vaso de precipitados se forma un sólido, así que el producto es (s), no (aq).",
  "Na⁺ is on both sides, so it is a spectator. Cross it out of a net ionic equation.":
    "El Na⁺ está en ambos lados, así que es un ion espectador. Táchalo de la ecuación iónica neta.",
  "One Fe³⁺ needs three OH⁻ to make Fe(OH)₃, and the brown solid is (s). Na⁺ is a spectator, so it is left out. The net ionic equation is {right}.":
    "Un Fe³⁺ necesita tres OH⁻ para formar Fe(OH)₃, y el sólido café es (s). El Na⁺ es un ion espectador, así que no se incluye. La ecuación iónica neta es {right}.",
  // Lab check, question 5
  "Spectator ions": "Iones espectadores",
  "Press Mix reagents and wait for Mixed. The liquid above the white solid stays blue. Open Reveal the chemistry. Which ion stays dissolved and gives the liquid its blue color?":
    "Presiona Mezclar reactivos y espera a que diga Mezclado. El líquido arriba del sólido blanco sigue azul. Abre Mostrar la química. ¿Qué ion permanece disuelto y le da al líquido su color azul?",
  "Sulfate ions leave the solution in the white solid PbSO₄. Check the net ionic equation.":
    "Los iones sulfato salen de la solución en el sólido blanco PbSO₄. Revisa la ecuación iónica neta.",
  "Lead ions leave the solution in the white solid PbSO₄. Check the net ionic equation.":
    "Los iones de plomo salen de la solución en el sólido blanco PbSO₄. Revisa la ecuación iónica neta.",
  "Nitrate ions do stay dissolved, but they are colorless. Read which ion the explanation says gives the blue color.":
    "Los iones nitrato sí permanecen disueltos, pero son incoloros. Lee qué ion, según la explicación, da el color azul.",
  "Pb²⁺ and SO₄²⁻ form the white solid PbSO₄. Cu²⁺ and NO₃⁻ stay dissolved. Copper(II) ions are blue, so the liquid stays blue. {ex7}":
    "El Pb²⁺ y el SO₄²⁻ forman el sólido blanco PbSO₄. El Cu²⁺ y el NO₃⁻ permanecen disueltos. Los iones de cobre(II) son azules, así que el líquido sigue azul. {ex7}"
}};

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. setup.trial is the mixture Set up the lab selects (its index in model.js trials, through
  // the zsa-ni:request-lab event in lab.js). labcheck.js fills the slots from model.js as the lab prints them:
  // {eq0} to {eq9} are the mixtures' net ionic equations (Reveal the chemistry), {ex0} to {ex9} their explanations,
  // {ag}, {nacl}, {zn}, {pb} and the other reagent keys are the formulas on the bottle labels, and {right} is the
  // right choice. So no equation or explanation the lab shows is written here. Formulas, charges and state symbols are
  // the same in English and Spanish. The question ids and titles are also the completion code's stat keys and labels
  // (shared/zsa-codes.js, NLC).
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
      {id: "silver", title: "A precipitate forms", setup: {trial: 2},
        question: "Press Mix reagents and wait for Mixed. Open Reveal the chemistry. Which is the net ionic equation the lab shows?",
        choices: [["right", "{eq2}", null], ["molecular", "{ag}(aq) + {nacl}(aq) → AgCl(s) + NaNO₃(aq)", "molecular"],
          ["spectator", "Na⁺(aq) + NO₃⁻(aq) → NaNO₃(s)", "spectator"], ["none", "{eq0}", "none"]],
        feedback: {
          molecular: "That is the molecular equation. A net ionic equation shows only the ions that change, and writes soluble salts as ions.",
          spectator: "Sodium and nitrate ions stay dissolved. They are spectators, so they do not appear in the net ionic equation.",
          none: "Look at the beaker. A white solid forms, so the ions did react. Check the observation after mixing."
        },
        explanation: "Silver ions and chloride ions join to make solid silver chloride. Sodium and nitrate ions stay dissolved, so they are left out. The net ionic equation is {right}."},
      {id: "none", title: "A color change, no reaction", setup: {trial: 6},
        question: "Press Mix reagents and wait for Mixed. The mixture turns blue-green. Open Reveal the chemistry. What does the lab show?",
        choices: [["right", "{eq6}", null], ["iron", "2 Fe³⁺(aq) + 3 SO₄²⁻(aq) → Fe₂(SO₄)₃(s)", "iron"],
          ["copper", "Cu²⁺(aq) + 2 NO₃⁻(aq) → Cu(NO₃)₂(s)", "copper"], ["join", "Cu²⁺(aq) + Fe³⁺(aq) → CuFe⁵⁺(aq)", "join"]],
        feedback: {
          iron: "No solid forms in the beaker. Iron(III) sulfate is soluble, so those ions stay dissolved.",
          copper: "No solid forms in the beaker. Copper(II) nitrate is soluble, so those ions stay dissolved.",
          join: "Two positive ions do not join into one ion. The color changes because blue and yellow solutions mix."
        },
        explanation: "Blue and yellow solutions mixing look blue-green, but no solid, gas or new substance forms. All the ions stay dissolved, so the lab shows: {right} {ex6}"},
      {id: "single", title: "A metal displaces a metal ion", setup: {trial: 1},
        question: "Press Mix reagents and wait for Mixed. A gray coating grows on the zinc strip. Open Reveal the chemistry. Which net ionic equation does the lab show?",
        choices: [["right", "{eq1}", null], ["reverse", "Pb(s) + Zn²⁺(aq) → Pb²⁺(aq) + Zn(s)", "reverse"],
          ["charge", "Zn(s) + Pb²⁺(aq) → Zn⁺(aq) + Pb(s)", "charge"], ["molecular", "{zn}(s) + {pb}(aq) → Zn(NO₃)₂(aq) + Pb(s)", "molecular"]],
        feedback: {
          reverse: "That has the metals the wrong way round. The coating grows on the zinc, so lead metal forms and zinc dissolves.",
          charge: "Charge must balance. Zn loses 2 electrons and Pb²⁺ gains 2 electrons, so zinc becomes Zn²⁺.",
          molecular: "That is the molecular equation. A net ionic equation leaves out the nitrate spectator ions."
        },
        explanation: "Zinc gives electrons to lead(II) ions. Zinc dissolves as Zn²⁺ and lead metal coats the strip. The net ionic equation is {right}. {ex1}"},
      {id: "balance", title: "Balance and states", setup: {trial: 4},
        question: "Press Mix reagents and wait for Mixed. A rust-brown solid forms. Open Reveal the chemistry. Which net ionic equation does the lab show?",
        choices: [["right", "{eq4}", null], ["unbalanced", "Fe³⁺(aq) + OH⁻(aq) → Fe(OH)₃(s)", "unbalanced"],
          ["state", "Fe³⁺(aq) + 3 OH⁻(aq) → Fe(OH)₃(aq)", "state"], ["spectators", "Fe³⁺(aq) + 3 OH⁻(aq) + 3 Na⁺(aq) → Fe(OH)₃(s) + 3 Na⁺(aq)", "spectators"]],
        feedback: {
          unbalanced: "Count the atoms and charges. Fe(OH)₃ has three hydroxide ions, so you need 3 OH⁻ on the left.",
          state: "A solid forms in the beaker, so the product is (s), not (aq).",
          spectators: "Na⁺ is on both sides, so it is a spectator. Cross it out of a net ionic equation."
        },
        explanation: "One Fe³⁺ needs three OH⁻ to make Fe(OH)₃, and the brown solid is (s). Na⁺ is a spectator, so it is left out. The net ionic equation is {right}."},
      {id: "spectator", title: "Spectator ions", setup: {trial: 7},
        question: "Press Mix reagents and wait for Mixed. The liquid above the white solid stays blue. Open Reveal the chemistry. Which ion stays dissolved and gives the liquid its blue color?",
        choices: [["right", "Cu²⁺(aq)", null], ["sulfate", "SO₄²⁻(aq)", "sulfate"], ["lead", "Pb²⁺(aq)", "lead"], ["nitrate", "NO₃⁻(aq)", "nitrate"]],
        feedback: {
          sulfate: "Sulfate ions leave the solution in the white solid PbSO₄. Check the net ionic equation.",
          lead: "Lead ions leave the solution in the white solid PbSO₄. Check the net ionic equation.",
          nitrate: "Nitrate ions do stay dissolved, but they are colorless. Read which ion the explanation says gives the blue color."
        },
        explanation: "Pb²⁺ and SO₄²⁻ form the white solid PbSO₄. Cu²⁺ and NO₃⁻ stay dissolved. Copper(II) ions are blue, so the liquid stays blue. {ex7}"}
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = {copy: copy, check: check};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="net-ionic-lab"]');
  if (!root) return;
  root.addEventListener("zsa:request-data", function (event) { event.detail.receive({check: check}); });
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) return;
  i18n.configure(copy);
  // Three instruction steps name a control in bold. In Spanish each step is rebuilt from one full template,
  // with the translated control name in its own <strong>, so the sentence keeps Spanish word order.
  if (i18n.lang !== "es") return;
  var items = root.querySelectorAll("#help ol li");
  [[0, "Choose a reaction under {select}.", {select:"Select a mixture"}],
   [1, "Inspect the starting solutions, then choose {mix}. The beaker starts empty. Watch each 10 mL portion pour in and raise the liquid level; for the zinc trial, the solution goes in before the metal strip.", {mix:"Mix reagents"}],
   [3, "Reset to replay, or select another mixture. Open {reveal} after making your own observations.", {reveal:"Reveal the chemistry"}]
  ].forEach(function (step) {
    var li = items[step[0]];
    if (!li) return;
    li.replaceChildren.apply(li, i18n.text(step[1]).split(/\{(\w+)\}/).map(function (part, i) {
      if (i % 2 === 0) return document.createTextNode(part);
      var strong = document.createElement("strong");
      strong.textContent = i18n.text(step[2][part]);
      return strong;
    }));
  });
}());
