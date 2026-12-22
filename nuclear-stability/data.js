(function () {
  "use strict";
  // Each challenge: the target number of protons (z) and the neutron counts that count as correct (n).
  const copy = {
    challenges: [
      {z: 6, n: [6], prompt: "Build a carbon-12 nucleus.",
        hint: "Carbon is element 6, so it has 6 protons. The mass number, 12, is protons plus neutrons.",
        done: "Carbon-12 has 6 protons and 6 neutrons, and it is stable. Small stable nuclei have about the same number of protons and neutrons."},
      {z: 6, n: [8], prompt: "Keep 6 protons and add neutrons one at a time. Stop at the first carbon nucleus that is radioactive.",
        hint: "Start from carbon-12. Add one neutron at a time and watch the label change from Stable to Radioactive.",
        done: "Carbon-13 is stable, but carbon-14 (8 neutrons) is radioactive. It has too many neutrons for its protons. Scientists use carbon-14 to find the age of ancient objects."},
      {z: 7, n: [6], prompt: "Build carbon-12 again, then add one proton. Check the nucleus you made.",
        hint: "Set 6 protons and 6 neutrons, then press the + button for protons once. Read the element name.",
        done: "Adding a proton made a new element, nitrogen-13. It is radioactive because it has too few neutrons. Changing the protons changes the element. Changing the neutrons changes only the isotope."},
      {z: 8, n: [9, 10], prompt: "Find a stable isotope of oxygen that has more neutrons than protons.",
        hint: "Oxygen has 8 protons. Try neutron numbers above 8 and watch the label.",
        done: "Oxygen-17 and oxygen-18 are both stable. Oxygen-16, with 8 neutrons, is the most common isotope of oxygen."},
      {z: 9, n: [10], prompt: "Fluorine has only one stable isotope. Find it.",
        hint: "Fluorine has 9 protons. Try neutron numbers from 8 to 12.",
        done: "Fluorine-19 (9 protons, 10 neutrons) is the only stable fluorine nucleus. Any other number of neutrons makes it radioactive."},
      {z: 18, n: [22], prompt: "Build the heaviest stable isotope of argon.",
        hint: "Argon has 18 protons. You can type numbers in the boxes. On the chart, find the highest dot above 18 protons.",
        done: "Argon-40 has 18 protons and 22 neutrons, or 1.22 neutrons per proton. Larger nuclei need extra neutrons to hold their protons together, so the band of stability curves upward."}
    ],
    summary: [
      "The number of protons decides the element. Adding or removing a proton makes a new element.",
      "Adding or removing neutrons makes a different isotope of the same element. Some isotopes are stable and some are radioactive.",
      "Small stable nuclei have about the same number of protons and neutrons. Larger stable nuclei need more neutrons than protons.",
      "A nucleus with too many or too few neutrons is radioactive."
    ],
    // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each setup is a number of protons (z) and neutrons (n)
    // that "Set up the lab" puts in the nucleus. Each choice is [value, label, feedback key]; the right choice has a null
    // key. Every {slot} is filled in by labcheck.js from model.js and the lab's own name, label and Neutrons per proton
    // formats, so no answer is written here. Each wrong choice is what the lab shows after a common wrong move. The
    // question ids and titles are also the completion code's stat keys and labels (shared/zsa-codes.js, NSLC).
    check: {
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
        {id: "ratio", title: "Neutrons per proton", setup: {z: 3, n: 3},
          question: "Press the + button for neutrons once. What does the Neutrons per proton readout show now?",
          choices: [["right", "{right}", null], ["flipped", "{flipped}", "flipped"], ["before", "{before}", "before"], ["mass", "{mass}", "mass"]],
          feedback: {
            flipped: "That is protons per neutron, {z} ÷ {n}. The readout divides the other way: neutrons ÷ protons.",
            before: "{before} is the reading for {start}, before you add the neutron. Press the + button for neutrons once and read again.",
            mass: "That is the mass number divided by the protons, {massNumber} ÷ {z}. Neutrons per proton uses only the neutrons: {n} ÷ {z}."
          },
          explanation: "With {z} protons and {n} neutrons, {name} has {n} ÷ {z} = {right} neutrons per proton. Adding a neutron raised the ratio and made a different isotope, but the element is still {element} because the number of protons did not change."},
        {id: "band", title: "The band of stability", setup: {z: 19, n: 17},
          question: "Add neutrons one at a time. Stop at the first {element} nucleus whose label says Stable. What does the Neutrons per proton readout show?",
          choices: [["right", "{right}", null], ["equal", "{equal}", "equal"], ["before", "{before}", "before"], ["mass", "{mass}", "mass"]],
          feedback: {
            equal: "{equal} is the reading for {equalName}, which has equal numbers of protons and neutrons. Its label says {equalStatus}: equal numbers are not enough for a nucleus this big. Keep adding neutrons.",
            before: "{before} is the reading for {start}, before you add any neutrons. Its label says {startStatus}. Add neutrons until the label says Stable.",
            mass: "That is the mass number divided by the protons, {massNumber} ÷ {z}. Neutrons per proton uses only the neutrons: {n} ÷ {z}."
          },
          explanation: "The first stable {element} nucleus is {name}: {n} neutrons for {z} protons, or {right} neutrons per proton. On the chart, small stable nuclei sit on or near the line where neutrons equal protons. Bigger stable nuclei need more neutrons than protons, so the band of stability curves above that line."},
        {id: "beta", title: "Beta decay makes a new element", setup: {z: 12, n: 15},
          question: "The message says {start} has too many neutrons. In beta decay, one neutron in the nucleus changes into a proton. Show that in the lab: remove one neutron and add one proton. What do the name and the label show?",
          choices: [["right", "{right}", null], ["neutron", "{neutron}", "neutron"], ["proton", "{proton}", "proton"], ["reverse", "{reverse}", "reverse"]],
          feedback: {
            neutron: "That only removes a neutron, so the element is still {element}. In beta decay the neutron does not leave the nucleus: it changes into a proton. Add a proton too.",
            proton: "That adds a proton but keeps every neutron. The new proton comes from a neutron, so remove one neutron as well.",
            reverse: "That changes a proton into a neutron, the opposite of beta decay, and leaves even more extra neutrons. Remove a neutron and add a proton."
          },
          explanation: "One neutron became a proton, so the nucleus now has {z2} protons and {n2} neutrons. The new number of protons makes a new element, {name}, and the mass number stays {mass}. The neutrons per proton drop from {before} to {after}, onto the band of stability, and {name} is stable."},
        {id: "positron", title: "Too few neutrons", setup: {z: 8, n: 7},
          question: "The message says {start} has too few neutrons. Try each change below in the lab, and press Set up the lab before each one. Which change gives a stable nucleus?",
          choices: [["right", "A proton changes into a neutron (positron emission).", null],
            ["beta", "A neutron changes into a proton (beta decay).", "beta"],
            ["neutron", "The nucleus loses a neutron.", "neutron"],
            ["alpha", "The nucleus loses 2 protons and 2 neutrons (alpha decay).", "alpha"]],
          feedback: {
            beta: "That gives {beta}, and its label says {betaStatus}. The nucleus already has too few neutrons, and beta decay turns one more neutron into a proton.",
            neutron: "That gives {neutron}, and its label says {neutronStatus}. Losing a neutron leaves even fewer neutrons.",
            alpha: "That gives {alpha}, and its label says {alphaStatus}. Alpha decay takes away as many neutrons as protons, so the nucleus still has too few neutrons."
          },
          explanation: "In positron emission a proton changes into a neutron: {z2} protons and {n2} neutrons make {name}, and its label says {nameStatus}. A nucleus with too few neutrons sits below the band of stability on the chart. Changing a proton into a neutron moves it up and to the left, onto the band. Beta decay does the opposite, for nuclei with too many neutrons."},
        {id: "chain", title: "Decay until stable", setup: {z: 14, n: 18},
          question: "The message says {start} has too many neutrons. Do one beta decay at a time (remove one neutron and add one proton) until the label says Stable. Which nucleus do you end with?",
          choices: [["right", "{right}", null], ["one", "{one}", "one"], ["neutrons", "{neutrons}", "neutrons"], ["protons", "{protons}", "protons"]],
          feedback: {
            one: "That is the nucleus after one beta decay. Its label still says {oneStatus}, so do another beta decay.",
            neutrons: "That removes neutrons but adds no protons. In beta decay each neutron changes into a proton, so the element changes and the mass number stays {mass}.",
            protons: "That adds protons but keeps every neutron. Each new proton comes from a neutron, so the mass number stays {mass}."
          },
          explanation: "Each beta decay changes one neutron into a proton, so the mass number stays {mass}. The nucleus goes from {start} to {middle}, whose label still says {oneStatus}, and then to {name}, which is stable. A nucleus far from the band of stability can decay more than once, making a new element each time, until it reaches the band."}
      ]
    }
  };
  // Mexican Spanish for every string above, the lab's and the Lab check's.
  const es = {
    "Nuclear Stability Model": "Modelo de estabilidad nuclear",
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Share activity": "Compartir actividad",
    "Share this activity": "Compartir esta actividad",
    "Close share options": "Cerrar opciones para compartir",
    "Share a fresh model. Your nucleus and challenges are not included.": "Comparte un modelo nuevo. No se incluyen tu núcleo ni tus retos.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "More share options": "Más opciones para compartir",
    "Instructions and sharing": "Instrucciones y compartir",
    "ZornScience home": "Inicio de ZornScience",
    "Back to the lesson": "Volver a la lección",
    "Close instructions": "Cerrar instrucciones",
    "Virtual model": "Modelo virtual",
    "Build a nucleus": "Construye un núcleo",
    "Drag particles into the nucleus. A green glow means stable.": "Arrastra partículas al núcleo. Un brillo verde significa estable.",
    "Explore": "Explorar",
    "Show chart": "Mostrar gráfica",
    "Hide chart": "Ocultar gráfica",
    "Mode": "Modo",
    "Nuclide symbol": "Símbolo nuclear",
    "Nuclide symbol for {name}": "Símbolo nuclear del {name}",
    "Hydrogen-1": "Hidrógeno-1",
    "Stable": "Estable",
    "Radioactive": "Radiactivo",
    "No element": "Ningún elemento",
    "Protons": "Protones",
    "Neutrons": "Neutrones",
    "Remove a proton": "Quitar un protón",
    "Add a proton": "Agregar un protón",
    "Remove a neutron": "Quitar un neutrón",
    "Add a neutron": "Agregar un neutrón",
    "Mass number": "Número de masa",
    "Neutrons per proton": "Neutrones por protón",
    "Start over with hydrogen-1": "Empezar de nuevo con hidrógeno-1",
    "Band of stability": "Banda de estabilidad",
    "Each dot is a stable nucleus. The ring is your nucleus.": "Cada punto es un núcleo estable. El anillo es tu núcleo.",
    "Challenges": "Retos",
    "Challenges done": "Retos completados",
    "Finished challenges": "Retos terminados",
    "Challenge 1 of 6": "Reto 1 de 6",
    "Challenge {n} of {total}": "Reto {n} de {total}",
    "All {total} challenges done": "Completaste los {total} retos",
    "Model details": "Detalles del modelo",
    "This model covers the first 20 elements, from hydrogen to calcium, with up to 30 neutrons. It marks a nucleus as stable when it matches one of the stable isotopes found in nature. Every other combination is radioactive.": "Este modelo incluye los primeros 20 elementos, del hidrógeno al calcio, con hasta 30 neutrones. Marca un núcleo como estable cuando coincide con uno de los isótopos estables que existen en la naturaleza. Cualquier otra combinación es radiactiva.",
    "Calcium-48 is shown as radioactive. It decays so slowly that it is found in nature, but it does decay.": "El calcio-48 aparece como radiactivo. Decae tan lentamente que se encuentra en la naturaleza, pero sí decae.",
    "The model does not show how fast a radioactive nucleus decays or what it decays into. In general, nuclei far from the band of stability decay faster. Beyond calcium, the band keeps curving upward, and every element after bismuth (atomic number 83) has only radioactive isotopes.": "El modelo no muestra qué tan rápido decae un núcleo radiactivo ni en qué se convierte. En general, los núcleos que están lejos de la banda de estabilidad decaen más rápido. Después del calcio, la banda sigue curvándose hacia arriba, y todos los elementos después del bismuto (número atómico 83) solo tienen isótopos radiactivos.",
    "The drawing shows protons and neutrons as balls packed together. Real nuclei are not this simple, and the particles are not drawn to scale.": "El dibujo muestra los protones y los neutrones como esferas juntas. Los núcleos reales no son tan simples, y las partículas no están dibujadas a escala.",
    "Add or remove protons and neutrons with the buttons, or type a number in each box. Watch the element, the nuclide symbol and the label change.": "Agrega o quita protones y neutrones con los botones, o escribe un número en cada casilla. Observa cómo cambian el elemento, el símbolo nuclear y la etiqueta.",
    "Stable means the nucleus does not change over time. Radioactive means it will decay sooner or later. Changing the number of protons makes a new element.": "Estable significa que el núcleo no cambia con el tiempo. Radiactivo significa que tarde o temprano va a decaer. Cambiar el número de protones forma un elemento nuevo.",
    "Work through the challenges on the right. Use the chart to compare your nucleus with the stable ones. Nothing is saved or sent.": "Resuelve los retos. Usa la gráfica para comparar tu núcleo con los núcleos estables. No se guarda ni se envía nada.",
    "This simulation requires JavaScript.": "Esta simulación necesita JavaScript.",
    "ZornScience · CC BY-NC-SA 4.0": "ZornScience · CC BY-NC-SA 4.0",
    "Virtual model · Nothing is saved or sent": "Modelo virtual · No se guarda ni se envía nada",
    "An empty nucleus": "Un núcleo vacío",
    "Empty": "Vacío",
    "A nucleus with {z} protons and {n} neutrons": "Un núcleo con {z} protones y {n} neutrones",
    "Chart of neutrons versus protons. Dots mark the {count} stable nuclei of the first 20 elements. They start near the line where neutrons equal protons and curve above it. Your nucleus: {z} protons and {n} neutrons, {status}.": "Gráfica de neutrones contra protones. Los puntos marcan los {count} núcleos estables de los primeros 20 elementos. Empiezan cerca de la línea donde los neutrones son iguales a los protones y se curvan por encima de ella. Tu núcleo: {z} protones y {n} neutrones, {status}.",
    "neutrons = protons": "neutrones = protones",
    "Protons (Z)": "Protones (Z)",
    "Neutrons (N)": "Neutrones (N)",
    "No protons, so this is not an element. Add a proton. The number of protons decides the element.": "No hay protones, así que esto no es un elemento. Agrega un protón. El número de protones decide el elemento.",
    "{name} is stable. It does not change over time.": "El {name} es estable. No cambia con el tiempo.",
    "{name} is radioactive. It has too many neutrons for its {z} protons, so sooner or later it will decay.": "El {name} es radiactivo. Tiene demasiados neutrones para sus {z} protones, así que tarde o temprano va a decaer.",
    "{name} is radioactive. It has too few neutrons to hold its {z} protons together, so sooner or later it will decay.": "El {name} es radiactivo. Tiene muy pocos neutrones para mantener unidos sus {z} protones, así que tarde o temprano va a decaer.",
    "{name} is radioactive, even though {element} has stable isotopes with fewer and with more neutrons. Stability depends on the exact numbers, not only on the ratio.": "El {name} es radiactivo, aunque el {element} tiene isótopos estables con menos y con más neutrones. La estabilidad depende de los números exactos, no solo de la proporción.",
    "New element: {element}.": "Elemento nuevo: {element}.",
    "Check my nucleus": "Revisar mi núcleo",
    "Hint": "Pista",
    "Show me": "Muéstrame",
    "Shown:": "Se mostró:",
    "Correct.": "Correcto.",
    "Not yet. Your nucleus has no protons. {Target} has {count} protons.": "Todavía no. Tu núcleo no tiene protones. El {Target} tiene {count} protones.",
    "Not yet. Your nucleus has {z} protons, so it is {element}. {Target} has {count} protons.": "Todavía no. Tu núcleo tiene {z} protones, así que es {element}. El {Target} tiene {count} protones.",
    "Not yet. You have the right element. Now change the number of neutrons.": "Todavía no. Ya tienes el elemento correcto. Ahora cambia el número de neutrones.",
    "What you found": "Lo que descubriste",
    "Solved on your first check: {score} of {total}.": "Resueltos en tu primera revisión: {score} de {total}.",
    "Do the challenges again": "Hacer los retos otra vez",
    "Build a carbon-12 nucleus.": "Construye un núcleo de carbono-12.",
    "Carbon is element 6, so it has 6 protons. The mass number, 12, is protons plus neutrons.": "El carbono es el elemento 6, así que tiene 6 protones. El número de masa, 12, es la suma de protones y neutrones.",
    "Carbon-12 has 6 protons and 6 neutrons, and it is stable. Small stable nuclei have about the same number of protons and neutrons.": "El carbono-12 tiene 6 protones y 6 neutrones, y es estable. Los núcleos estables pequeños tienen más o menos el mismo número de protones y de neutrones.",
    "Keep 6 protons and add neutrons one at a time. Stop at the first carbon nucleus that is radioactive.": "Deja 6 protones y agrega neutrones uno por uno. Detente en el primer núcleo de carbono que sea radiactivo.",
    "Start from carbon-12. Add one neutron at a time and watch the label change from Stable to Radioactive.": "Empieza con el carbono-12. Agrega un neutrón a la vez y observa cuándo la etiqueta cambia de Estable a Radiactivo.",
    "Carbon-13 is stable, but carbon-14 (8 neutrons) is radioactive. It has too many neutrons for its protons. Scientists use carbon-14 to find the age of ancient objects.": "El carbono-13 es estable, pero el carbono-14 (8 neutrones) es radiactivo. Tiene demasiados neutrones para sus protones. Los científicos usan el carbono-14 para encontrar la edad de objetos antiguos.",
    "Build carbon-12 again, then add one proton. Check the nucleus you made.": "Construye otra vez el carbono-12 y luego agrega un protón. Revisa el núcleo que formaste.",
    "Set 6 protons and 6 neutrons, then press the + button for protons once. Read the element name.": "Pon 6 protones y 6 neutrones y luego presiona una vez el botón + de los protones. Lee el nombre del elemento.",
    "Adding a proton made a new element, nitrogen-13. It is radioactive because it has too few neutrons. Changing the protons changes the element. Changing the neutrons changes only the isotope.": "Agregar un protón formó un elemento nuevo, el nitrógeno-13. Es radiactivo porque tiene muy pocos neutrones. Cambiar los protones cambia el elemento. Cambiar los neutrones solo cambia el isótopo.",
    "Find a stable isotope of oxygen that has more neutrons than protons.": "Encuentra un isótopo estable del oxígeno que tenga más neutrones que protones.",
    "Oxygen has 8 protons. Try neutron numbers above 8 and watch the label.": "El oxígeno tiene 8 protones. Prueba con más de 8 neutrones y observa la etiqueta.",
    "Oxygen-17 and oxygen-18 are both stable. Oxygen-16, with 8 neutrons, is the most common isotope of oxygen.": "El oxígeno-17 y el oxígeno-18 son estables. El oxígeno-16, con 8 neutrones, es el isótopo más común del oxígeno.",
    "Fluorine has only one stable isotope. Find it.": "El flúor tiene un solo isótopo estable. Encuéntralo.",
    "Fluorine has 9 protons. Try neutron numbers from 8 to 12.": "El flúor tiene 9 protones. Prueba con 8 a 12 neutrones.",
    "Fluorine-19 (9 protons, 10 neutrons) is the only stable fluorine nucleus. Any other number of neutrons makes it radioactive.": "El flúor-19 (9 protones, 10 neutrones) es el único núcleo estable de flúor. Con cualquier otro número de neutrones es radiactivo.",
    "Build the heaviest stable isotope of argon.": "Construye el isótopo estable más pesado del argón.",
    "Argon has 18 protons. You can type numbers in the boxes. On the chart, find the highest dot above 18 protons.": "El argón tiene 18 protones. Puedes escribir números en las casillas. En la gráfica, busca el punto más alto sobre los 18 protones.",
    "Argon-40 has 18 protons and 22 neutrons, or 1.22 neutrons per proton. Larger nuclei need extra neutrons to hold their protons together, so the band of stability curves upward.": "El argón-40 tiene 18 protones y 22 neutrones, o 1.22 neutrones por protón. Los núcleos más grandes necesitan neutrones extra para mantener unidos sus protones, por eso la banda de estabilidad se curva hacia arriba.",
    "The number of protons decides the element. Adding or removing a proton makes a new element.": "El número de protones decide el elemento. Agregar o quitar un protón forma un elemento nuevo.",
    "Adding or removing neutrons makes a different isotope of the same element. Some isotopes are stable and some are radioactive.": "Agregar o quitar neutrones forma otro isótopo del mismo elemento. Algunos isótopos son estables y otros son radiactivos.",
    "Small stable nuclei have about the same number of protons and neutrons. Larger stable nuclei need more neutrons than protons.": "Los núcleos estables pequeños tienen más o menos el mismo número de protones y de neutrones. Los núcleos estables más grandes necesitan más neutrones que protones.",
    "A nucleus with too many or too few neutrons is radioactive.": "Un núcleo con demasiados o muy pocos neutrones es radiactivo.",
    "Explore how the number of protons and neutrons decides whether a nucleus is stable or radioactive.": "Explora cómo el número de protones y de neutrones decide si un núcleo es estable o radiactivo.",
    "Link copied.": "Enlace copiado.",
    "Link selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Enlace seleccionado. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlo.",
    "Share options opened.": "Se abrieron las opciones para compartir.",
    "Use Copy link or email instead.": "Usa Copiar enlace o el correo electrónico.",

    // Lab check: the shared labels, word for word as in the other lab checks ("Show me" is above, from the challenges)
    "Lab check": "Comprobación del laboratorio",
    "Question {current} of {total}": "Pregunta {current} de {total}",
    "Set up the lab": "Preparar el laboratorio",
    "The lab is set up. Follow the question and use the lab controls.": "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.",
    "Check": "Comprobar",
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
    // Lab check, question 1 (the title is the readout, "Neutrons per proton", above)
    "Press the + button for neutrons once. What does the Neutrons per proton readout show now?":
      "Presiona una vez el botón + de los neutrones. ¿Qué muestra ahora la lectura Neutrones por protón?",
    "That is protons per neutron, {z} ÷ {n}. The readout divides the other way: neutrons ÷ protons.":
      "Eso es protones por neutrón, {z} ÷ {n}. La lectura divide al revés: neutrones ÷ protones.",
    "{before} is the reading for {start}, before you add the neutron. Press the + button for neutrons once and read again.":
      "{before} es la lectura del {start}, antes de agregar el neutrón. Presiona una vez el botón + de los neutrones y vuelve a leer.",
    "That is the mass number divided by the protons, {massNumber} ÷ {z}. Neutrons per proton uses only the neutrons: {n} ÷ {z}.":
      "Eso es el número de masa entre los protones, {massNumber} ÷ {z}. Neutrones por protón usa solo los neutrones: {n} ÷ {z}.",
    "With {z} protons and {n} neutrons, {name} has {n} ÷ {z} = {right} neutrons per proton. Adding a neutron raised the ratio and made a different isotope, but the element is still {element} because the number of protons did not change.":
      "Con {z} protones y {n} neutrones, el {name} tiene {n} ÷ {z} = {right} neutrones por protón. Agregar un neutrón subió la proporción y formó otro isótopo, pero el elemento sigue siendo el {element} porque el número de protones no cambió.",
    // Lab check, question 2
    "The band of stability": "La banda de estabilidad",
    "Add neutrons one at a time. Stop at the first {element} nucleus whose label says Stable. What does the Neutrons per proton readout show?":
      "Agrega neutrones uno por uno. Detente en el primer núcleo de {element} cuya etiqueta diga Estable. ¿Qué muestra la lectura Neutrones por protón?",
    "{equal} is the reading for {equalName}, which has equal numbers of protons and neutrons. Its label says {equalStatus}: equal numbers are not enough for a nucleus this big. Keep adding neutrons.":
      "{equal} es la lectura del {equalName}, que tiene el mismo número de protones y de neutrones. Su etiqueta dice {equalStatus}: el mismo número no basta para un núcleo de este tamaño. Sigue agregando neutrones.",
    "{before} is the reading for {start}, before you add any neutrons. Its label says {startStatus}. Add neutrons until the label says Stable.":
      "{before} es la lectura del {start}, antes de agregar neutrones. Su etiqueta dice {startStatus}. Agrega neutrones hasta que la etiqueta diga Estable.",
    "The first stable {element} nucleus is {name}: {n} neutrons for {z} protons, or {right} neutrons per proton. On the chart, small stable nuclei sit on or near the line where neutrons equal protons. Bigger stable nuclei need more neutrons than protons, so the band of stability curves above that line.":
      "El primer núcleo estable de {element} es el {name}: {n} neutrones para {z} protones, o {right} neutrones por protón. En la gráfica, los núcleos estables pequeños están sobre la línea donde los neutrones son iguales a los protones, o cerca de ella. Los núcleos estables más grandes necesitan más neutrones que protones, por eso la banda de estabilidad se curva por encima de esa línea.",
    // Lab check, question 3
    "Beta decay makes a new element": "El decaimiento beta forma un elemento nuevo",
    "The message says {start} has too many neutrons. In beta decay, one neutron in the nucleus changes into a proton. Show that in the lab: remove one neutron and add one proton. What do the name and the label show?":
      "El mensaje dice que el {start} tiene demasiados neutrones. En el decaimiento beta, un neutrón del núcleo se convierte en un protón. Muéstralo en el laboratorio: quita un neutrón y agrega un protón. ¿Qué muestran el nombre y la etiqueta?",
    "That only removes a neutron, so the element is still {element}. In beta decay the neutron does not leave the nucleus: it changes into a proton. Add a proton too.":
      "Eso solo quita un neutrón, así que el elemento sigue siendo el {element}. En el decaimiento beta el neutrón no sale del núcleo: se convierte en un protón. Agrega también un protón.",
    "That adds a proton but keeps every neutron. The new proton comes from a neutron, so remove one neutron as well.":
      "Eso agrega un protón pero deja todos los neutrones. El protón nuevo viene de un neutrón, así que también quita un neutrón.",
    "That changes a proton into a neutron, the opposite of beta decay, and leaves even more extra neutrons. Remove a neutron and add a proton.":
      "Eso convierte un protón en un neutrón, lo contrario del decaimiento beta, y deja todavía más neutrones de sobra. Quita un neutrón y agrega un protón.",
    "One neutron became a proton, so the nucleus now has {z2} protons and {n2} neutrons. The new number of protons makes a new element, {name}, and the mass number stays {mass}. The neutrons per proton drop from {before} to {after}, onto the band of stability, and {name} is stable.":
      "Un neutrón se convirtió en un protón, así que ahora el núcleo tiene {z2} protones y {n2} neutrones. El nuevo número de protones forma un elemento nuevo, el {name}, y el número de masa sigue siendo {mass}. Los neutrones por protón bajan de {before} a {after}, hasta la banda de estabilidad, y el {name} es estable.",
    // Lab check, question 4
    "Too few neutrons": "Muy pocos neutrones",
    "The message says {start} has too few neutrons. Try each change below in the lab, and press Set up the lab before each one. Which change gives a stable nucleus?":
      "El mensaje dice que el {start} tiene muy pocos neutrones. Prueba cada cambio en el laboratorio y presiona Preparar el laboratorio antes de cada uno. ¿Qué cambio da un núcleo estable?",
    "A proton changes into a neutron (positron emission).": "Un protón se convierte en un neutrón (emisión de positrones).",
    "A neutron changes into a proton (beta decay).": "Un neutrón se convierte en un protón (decaimiento beta).",
    "The nucleus loses a neutron.": "El núcleo pierde un neutrón.",
    "The nucleus loses 2 protons and 2 neutrons (alpha decay).": "El núcleo pierde 2 protones y 2 neutrones (decaimiento alfa).",
    "That gives {beta}, and its label says {betaStatus}. The nucleus already has too few neutrons, and beta decay turns one more neutron into a proton.":
      "Eso da el {beta}, y su etiqueta dice {betaStatus}. El núcleo ya tiene muy pocos neutrones, y el decaimiento beta convierte otro neutrón en protón.",
    "That gives {neutron}, and its label says {neutronStatus}. Losing a neutron leaves even fewer neutrons.":
      "Eso da el {neutron}, y su etiqueta dice {neutronStatus}. Perder un neutrón deja todavía menos neutrones.",
    "That gives {alpha}, and its label says {alphaStatus}. Alpha decay takes away as many neutrons as protons, so the nucleus still has too few neutrons.":
      "Eso da el {alpha}, y su etiqueta dice {alphaStatus}. El decaimiento alfa quita tantos neutrones como protones, así que al núcleo le siguen faltando neutrones.",
    "In positron emission a proton changes into a neutron: {z2} protons and {n2} neutrons make {name}, and its label says {nameStatus}. A nucleus with too few neutrons sits below the band of stability on the chart. Changing a proton into a neutron moves it up and to the left, onto the band. Beta decay does the opposite, for nuclei with too many neutrons.":
      "En la emisión de positrones un protón se convierte en un neutrón: {z2} protones y {n2} neutrones forman el {name}, y su etiqueta dice {nameStatus}. Un núcleo con muy pocos neutrones está debajo de la banda de estabilidad en la gráfica. Convertir un protón en un neutrón lo mueve hacia arriba y a la izquierda, hasta la banda. El decaimiento beta hace lo contrario, en los núcleos con demasiados neutrones.",
    // Lab check, question 5
    "Decay until stable": "Decaer hasta ser estable",
    "The message says {start} has too many neutrons. Do one beta decay at a time (remove one neutron and add one proton) until the label says Stable. Which nucleus do you end with?":
      "El mensaje dice que el {start} tiene demasiados neutrones. Haz un decaimiento beta a la vez (quita un neutrón y agrega un protón) hasta que la etiqueta diga Estable. ¿Con qué núcleo terminas?",
    "That is the nucleus after one beta decay. Its label still says {oneStatus}, so do another beta decay.":
      "Ese es el núcleo después de un decaimiento beta. Su etiqueta todavía dice {oneStatus}, así que haz otro decaimiento beta.",
    "That removes neutrons but adds no protons. In beta decay each neutron changes into a proton, so the element changes and the mass number stays {mass}.":
      "Eso quita neutrones pero no agrega protones. En el decaimiento beta cada neutrón se convierte en un protón, así que el elemento cambia y el número de masa sigue siendo {mass}.",
    "That adds protons but keeps every neutron. Each new proton comes from a neutron, so the mass number stays {mass}.":
      "Eso agrega protones pero deja todos los neutrones. Cada protón nuevo viene de un neutrón, así que el número de masa sigue siendo {mass}.",
    "Each beta decay changes one neutron into a proton, so the mass number stays {mass}. The nucleus goes from {start} to {middle}, whose label still says {oneStatus}, and then to {name}, which is stable. A nucleus far from the band of stability can decay more than once, making a new element each time, until it reaches the band.":
      "Cada decaimiento beta convierte un neutrón en un protón, así que el número de masa sigue siendo {mass}. El núcleo pasa del {start} al {middle}, cuya etiqueta todavía dice {oneStatus}, y luego al {name}, que es estable. Un núcleo lejos de la banda de estabilidad puede decaer más de una vez, y forma un elemento nuevo cada vez, hasta llegar a la banda."
  };
  if (typeof module === "object" && module.exports) module.exports = {copy, es};
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="nuclear-stability"]');
  if (!root) return;
  root.addEventListener("ns-data", event => event.detail.receive(copy));
  let i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  if (i18n) i18n.configure({title: "Nuclear Stability Model", es});
}());
