(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish lesson Diagramas de llenado de orbitales:
  // núcleo, protón, neutrón, electrón, número atómico, número de masa, isótopo, ion (no accent), configuración
  // electrónica, diagrama de llenado de orbitales, notación de gas noble, estado fundamental, electrones de valencia,
  // casilla (box = one orbital), flecha, espín, subnivel, principio de Aufbau, principio de exclusión de Pauli, regla de
  // Hund, apareados and desapareados, número de ensayo (run number). New terms (subnivel semilleno, construcción libre,
  // the lab title) are in SPANISH_TERMS.md with their sources. Configurations and numbers stay as written.
  const es = {
    // Page, header and dialogs
    "Building Elements Lab": "Laboratorio de construcción de elementos",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Share activity": "Compartir actividad",
    "Close": "Cerrar",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your run and answers are not included.": "Comparte la actividad desde cero. No se incluyen tu ensayo ni tus respuestas.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "Build atoms from protons, neutrons and electrons, then fill their orbital filling diagrams and write their electron configurations.":
      "Construye átomos con protones, neutrones y electrones; luego llena sus diagramas de llenado de orbitales y escribe sus configuraciones electrónicas.",
    "Part 1: Build a nucleus with the right number of protons and neutrons, and see what one more neutron or one more proton does.":
      "Parte 1: Construye un núcleo con el número correcto de protones y neutrones, y observa qué pasa con un neutrón más o un protón más.",
    "Part 2: Fill the orbital filling diagrams of two atoms with the Aufbau principle, the Pauli exclusion principle and Hund's rule.":
      "Parte 2: Llena los diagramas de llenado de orbitales de dos átomos con el principio de Aufbau, el principio de exclusión de Pauli y la regla de Hund.",
    "Part 3: Fill a third diagram that reaches 4s and 3d, and choose the full electron configurations.":
      "Parte 3: Llena un tercer diagrama que llega a 4s y 3d, y elige las configuraciones electrónicas completas.",
    "Part 4: Choose the noble gas notation, and explain why chromium is an exception.":
      "Parte 4: Elige la notación de gas noble y explica por qué el cromo es una excepción.",
    "Copy your data into your worksheet and write your claim, evidence and reasoning.":
      "Copia tus datos en tu hoja de trabajo y escribe tu afirmación, tu evidencia y tu razonamiento.",
    "Free build lets you build any atom from hydrogen to krypton. Nothing is graded, saved or sent. The run number lets your teacher open the same atoms.":
      "La construcción libre te deja construir cualquier átomo del hidrógeno al kriptón. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir los mismos átomos.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    "Lab progress": "Progreso del laboratorio",
    "Atom builder": "Constructor de átomos",
    "About this model": "Acerca de este modelo",
    "You build each atom from its parts: protons and neutrons in the nucleus, electrons in the orbitals. The atoms here go from hydrogen (1) to krypton (36), so the sublevels go from 1s to 4p. Each nucleus uses the most common isotope of the element.":
      "Construyes cada átomo con sus partes: protones y neutrones en el núcleo, electrones en los orbitales. Aquí los átomos van del hidrógeno (1) al kriptón (36), así que los subniveles van de 1s a 4p. Cada núcleo usa el isótopo más común del elemento.",
    "Electrons fill the sublevels in the order of the diagonal rule: 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p. 4s is a little lower in energy than 3d, so it fills first. Each box holds at most 2 electrons with opposite spins, and a sublevel gets one electron in each box, all pointing up, before any box gets a second one.":
      "Los electrones llenan los subniveles en el orden de la regla de la diagonal: 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p. 4s tiene un poco menos de energía que 3d, así que se llena primero. Cada casilla tiene como máximo 2 electrones con espines opuestos, y un subnivel recibe un electrón en cada casilla, todos hacia arriba, antes de que alguna casilla reciba un segundo.",
    "Chromium and copper are the two atoms in this range that do not follow the filling order. Their measured ground states are [Ar] 4s¹ 3d⁵ and [Ar] 4s¹ 3d¹⁰, because a half-filled or filled d sublevel is extra stable and 4s and 3d are very close in energy.":
      "El cromo y el cobre son los dos átomos de este intervalo que no siguen el orden de llenado. Sus estados fundamentales medidos son [Ar] 4s¹ 3d⁵ y [Ar] 4s¹ 3d¹⁰, porque un subnivel d semilleno o lleno es más estable y 4s y 3d tienen energías muy parecidas.",
    "The three atoms change with the run number (a seed), so the same run number always gives the same atoms.":
      "Los tres átomos cambian con el número de ensayo (una semilla), así que el mismo número de ensayo siempre da los mismos átomos.",

    // Parts, run bar and track
    "Build the nucleus": "Construcción del núcleo",
    "Fill the orbitals": "Llenado de los orbitales",
    "Write the configuration": "Escritura de la configuración",
    "Noble gas notation and exceptions": "Notación de gas noble y excepciones",
    "Part {n} of 4": "Parte {n} de 4",
    "Go on to {part}.": "Sigue con {part}.",
    "Free build": "Construcción libre",
    "Run number {n}": "Ensayo número {n}",
    "Build any atom from hydrogen to krypton.": "Construye cualquier átomo del hidrógeno al kriptón.",
    "Three atoms to build: {a}, {b} and {c}.": "Tres átomos por construir: {a}, {b} y {c}.",
    "A new run gives new atoms and clears your diagrams and answers. Start a new run?":
      "Un ensayo nuevo da átomos nuevos y borra tus diagramas y respuestas. ¿Empezar un ensayo nuevo?",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Back to the lab": "Volver al laboratorio",
    "Try a new run": "Probar un ensayo nuevo",
    "New run. The atoms are new, and the lab starts over.": "Ensayo nuevo. Los átomos son nuevos y el laboratorio empieza de nuevo.",
    "Free build. Build any atom from hydrogen to krypton.": "Construcción libre. Construye cualquier átomo del hidrógeno al kriptón.",
    "Back to the lab. Your run is where you left it.": "De vuelta al laboratorio. Tu ensayo está donde lo dejaste.",
    "(done)": "(completado)",

    // The bench
    "0 (neutral atom)": "0 (átomo neutro)",
    "{q} (ion)": "{q} (ion)",
    "Add a proton to start an atom.": "Agrega un protón para empezar un átomo.",
    "No electrons yet. Tap the boxes to add them.": "Todavía no hay electrones. Toca las casillas para agregarlos.",
    "This is chromium's measured ground state, an exception: a half-filled 3d sublevel is extra stable.":
      "Este es el estado fundamental medido del cromo, una excepción: un subnivel 3d semilleno es más estable.",
    "This is copper's measured ground state, an exception: a filled 3d sublevel is extra stable.":
      "Este es el estado fundamental medido del cobre, una excepción: un subnivel 3d lleno es más estable.",
    "Not the ground state: {sub} has an electron while {room} still has room (Aufbau principle).":
      "No es el estado fundamental: {sub} tiene un electrón mientras {room} todavía tiene lugar (principio de Aufbau).",
    "Not the ground state: {sub} has a pair while one of its boxes is empty (Hund's rule).":
      "No es el estado fundamental: {sub} tiene un par mientras una de sus casillas está vacía (regla de Hund).",
    "This arrangement follows the Aufbau principle, the Pauli exclusion principle and Hund's rule.":
      "Este acomodo sigue el principio de Aufbau, el principio de exclusión de Pauli y la regla de Hund.",
    "{element} ({symbol})": "{element} ({symbol})",
    "no element yet": "todavía ningún elemento",
    "Nucleus with {p} protons and {n} neutrons: {who}, mass number {a}. {e} electrons.":
      "Núcleo con {p} protones y {n} neutrones: {who}, número de masa {a}. {e} electrones.",
    "Nucleus: {p} protons and {n} neutrons.": "Núcleo: {p} protones y {n} neutrones.",
    "Empty": "Vacío",
    "Remove a proton": "Quitar un protón",
    "Remove a neutron": "Quitar un neutrón",
    "Add a proton": "Agregar un protón",
    "Add a neutron": "Agregar un neutrón",
    "{p} protons and {n} neutrons: {who}, mass number {a}.": "{p} protones y {n} neutrones: {who}, número de masa {a}.",
    "empty": "vacía",
    "1 electron, spin up": "1 electrón, espín hacia arriba",
    "2 electrons, opposite spins": "2 electrones, espines opuestos",
    "{sub} box {k}: {state}. Electrons placed: {e}.": "{sub}, casilla {k}: {state}. Electrones colocados: {e}.",
    "Orbital filling diagram": "Diagrama de llenado de orbitales",
    "Lowest energy on the left. Each box is one orbital; each arrow is one electron.":
      "La menor energía está a la izquierda. Cada casilla es un orbital; cada flecha es un electrón.",
    "{sub} box {k}: {state}": "{sub}, casilla {k}: {state}",
    "(filled in for you)": "(ya está llena)",
    "Proton": "Protón",
    "Neutron": "Neutrón",
    "Protons": "Protones",
    "Neutrons": "Neutrones",
    "No element yet": "Todavía ningún elemento",
    "Atomic number": "Número atómico",
    "Mass number": "Número de masa",
    "Electrons": "Electrones",
    "Charge": "Carga",
    "Isotope": "Isótopo",
    "Electron configuration": "Configuración electrónica",
    "No electrons yet.": "Todavía no hay electrones.",
    "Chromium's measured ground state: [Ar] 4s¹ 3d⁵.": "Estado fundamental medido del cromo: [Ar] 4s¹ 3d⁵.",
    "Check the nucleus": "Comprobar el núcleo",
    "Electrons placed: {e} of {z}": "Electrones colocados: {e} de {z}",
    "Check the diagram": "Comprobar el diagrama",
    "Clear the diagram": "Borrar el diagrama",
    "Diagram cleared.": "Diagrama borrado.",
    "Show me the diagram": "Muéstrame el diagrama",

    // The nucleus and the diagrams
    "Right. {Iso} has {z} protons, which makes it {X}, and {mass} − {z} = {n} neutrons.":
      "Correcto. El {iso} tiene {z} protones, lo que lo hace {x}, y {mass} − {z} = {n} neutrones.",
    "Add protons and neutrons with the buttons first.": "Primero agrega protones y neutrones con los botones.",
    "The number of protons decides the element. {X} has atomic number {z}, so it has {z} protons. Watch the element tile change as you add them.":
      "El número de protones decide el elemento. El {x} tiene número atómico {z}, así que tiene {z} protones. Observa cómo cambia la ficha del elemento al agregarlos.",
    "That makes the number of neutrons equal to the mass number. The mass number counts protons and neutrons together, so neutrons = {mass} − {z}.":
      "Así el número de neutrones es igual al número de masa. El número de masa cuenta protones y neutrones juntos, así que neutrones = {mass} − {z}.",
    "The protons are right. Now make the mass number {mass}: neutrons = mass number − protons.":
      "Los protones están bien. Ahora haz que el número de masa sea {mass}: neutrones = número de masa − protones.",
    "Work it through: protons = atomic number = {z}. Neutrons = mass number − protons = {mass} − {z} = {n}.":
      "Resuélvelo paso a paso: protones = número atómico = {z}. Neutrones = número de masa − protones = {mass} − {z} = {n}.",
    "Here is the diagram for {x}: {config}. Look at how each sublevel fills before the next one starts.":
      "Este es el diagrama del {x}: {config}. Observa cómo cada subnivel se llena antes de que empiece el siguiente.",
    "Right. {X} has {z} electrons: {config}.": "Correcto. El {x} tiene {z} electrones: {config}.",
    "Tap the boxes to add electrons first.": "Primero toca las casillas para agregar electrones.",
    "There is an electron in {sub} while {room} still has room. Electrons fill the lowest energy sublevel first (Aufbau principle), so fill {room} before {sub}.":
      "Hay un electrón en {sub} mientras {room} todavía tiene lugar. Los electrones llenan primero el subnivel de menor energía (principio de Aufbau), así que llena {room} antes que {sub}.",
    "{sub} has a pair while one of its boxes is empty. Put one electron in each {sub} box before you pair any of them (Hund's rule).":
      "{sub} tiene un par mientras una de sus casillas está vacía. Pon un electrón en cada casilla de {sub} antes de aparear alguno (regla de Hund).",
    "The rules are followed, but there are {have} electrons and {x} has {need}. A neutral atom has as many electrons as protons.":
      "Las reglas se cumplen, pero hay {have} electrones y el {x} tiene {need}. Un átomo neutro tiene tantos electrones como protones.",
    "There are {have} electrons, but {x} has only {need}. A neutral atom has as many electrons as protons.":
      "Hay {have} electrones, pero el {x} solo tiene {need}. Un átomo neutro tiene tantos electrones como protones.",

    // The choice checks
    "A {x} ion with a 1− charge": "Un ion de {x} con carga 1−",
    "{X}-{A1}, an isotope of {x}": "{X}-{A1}, un isótopo del {x}",
    "{Y}-{A1}, a different element": "{Y}-{A1}, otro elemento",
    "{X}-{A}: neutrons do not change the mass number": "{X}-{A}: los neutrones no cambian el número de masa",
    "Still {x}, a heavier isotope": "Sigue siendo {x}, un isótopo más pesado",
    "{W}, one step back on the periodic table": "{W}, un lugar antes en la tabla periódica",
    "{Y}, because it now has {z1} protons": "{Y}, porque ahora tiene {z1} protones",
    "Still {x}, but now an ion": "Sigue siendo {x}, pero ahora es un ion",
    "4s is higher in energy than 3d, so 4s always fills last.": "4s tiene más energía que 3d, así que 4s siempre se llena al final.",
    "Chromium lost a 4s electron, so it is an ion.": "El cromo perdió un electrón de 4s, así que es un ion.",
    "A half-filled 3d sublevel, with one electron in each of its 5 boxes, is extra stable, and 4s and 3d are very close in energy.":
      "Un subnivel 3d semilleno, con un electrón en cada una de sus 5 casillas, es más estable, y 4s y 3d tienen energías muy parecidas.",
    "Hund's rule says every box in a sublevel must be full.": "La regla de Hund dice que todas las casillas de un subnivel deben estar llenas.",
    "You add one more neutron to your {iso} nucleus. What do you have now?": "Agregas un neutrón más a tu núcleo de {iso}. ¿Qué tienes ahora?",
    "Instead, you add one more proton to {iso}. Which element is it now?": "En cambio, agregas un protón más al {iso}. ¿Qué elemento es ahora?",
    "How many unpaired electrons does {x} have? An unpaired electron is alone in its box.":
      "¿Cuántos electrones desapareados tiene el {x}? Un electrón desapareado está solo en su casilla.",
    "Which is the full electron configuration of {x}?": "¿Cuál es la configuración electrónica completa del {x}?",
    "Which is the noble gas notation for {x}?": "¿Cuál es la notación de gas noble del {x}?",
    "The filling order predicts [Ar] 4s² 3d⁴ for chromium. Experiments show [Ar] 4s¹ 3d⁵, as on the bench. Why?":
      "El orden de llenado predice [Ar] 4s² 3d⁴ para el cromo. Los experimentos muestran [Ar] 4s¹ 3d⁵, como en la mesa. ¿Por qué?",
    "Pick one answer.": "Elige una respuesta.",
    "Right. A neutron has no charge, so the element and the charge stay the same. The mass number goes up by 1: {x}-{A1} is an isotope of {x}.":
      "Correcto. Un neutrón no tiene carga, así que el elemento y la carga no cambian. El número de masa sube 1: el {x}-{A1} es un isótopo del {x}.",
    "The element is set by the number of protons, and you added a neutron. It is still {x}, with {z} protons.":
      "El elemento lo decide el número de protones, y agregaste un neutrón. Sigue siendo {x}, con {z} protones.",
    "A neutron has no charge, so the charge does not change. An ion forms when an atom gains or loses electrons.":
      "Un neutrón no tiene carga, así que la carga no cambia. Un ion se forma cuando un átomo gana o pierde electrones.",
    "A neutron has a mass of about 1 amu, so the mass number goes up by 1, from {A} to {A1}.":
      "Un neutrón tiene una masa de más o menos 1 amu, así que el número de masa sube 1, de {A} a {A1}.",
    "Right. The number of protons, the atomic number, decides the element: {z1} protons make any atom {y}.":
      "Correcto. El número de protones, el número atómico, decide el elemento: {z1} protones hacen que cualquier átomo sea {y}.",
    "Isotopes differ in neutrons, not protons. Adding a proton changes the atomic number from {z} to {z1}.":
      "Los isótopos difieren en neutrones, no en protones. Agregar un protón cambia el número atómico de {z} a {z1}.",
    "Adding a proton does change the charge, but it also changes the atomic number. {z1} protons make the atom {y}.":
      "Agregar un protón sí cambia la carga, pero también cambia el número atómico. Con {z1} protones el átomo es {y}.",
    "Adding a proton raises the atomic number from {z} to {z1}. One step forward on the periodic table is {y}.":
      "Agregar un protón sube el número atómico de {z} a {z1}. Un lugar después en la tabla periódica está el {y}.",
    "Right. Count the arrows that are alone in a box: {x} has {u}.": "Correcto. Cuenta las flechas que están solas en una casilla: el {x} tiene {u}.",
    "That counts every electron in 2p. Count only the arrows that are alone in a box.":
      "Así cuentas todos los electrones de 2p. Cuenta solo las flechas que están solas en una casilla.",
    "Look at 2p: at least one of its boxes has only one arrow.": "Mira 2p: al menos una de sus casillas tiene una sola flecha.",
    "Count only the arrows that are alone in a box. {X} has {k} electrons in 2p, spread over its 3 boxes by Hund's rule.":
      "Cuenta solo las flechas que están solas en una casilla. El {x} tiene {k} electrones en 2p, repartidos en sus 3 casillas por la regla de Hund.",
    "Right. {config}: the superscripts add up to {z}.": "Correcto. {config}: los superíndices suman {z}.",
    "Those superscripts add up to {n} electrons, but {x} has {z}. Add up the superscripts to check.":
      "Esos superíndices suman {n} electrones, pero el {x} tiene {z}. Suma los superíndices para comprobar.",
    "2p has 3 boxes, so it holds at most 6 electrons. The next 2 electrons go into 3s.":
      "2p tiene 3 casillas, así que tiene como máximo 6 electrones. Los 2 electrones siguientes van en 3s.",
    "The d sublevel that fills after 4s is 3d, one energy level lower. There is no 4d until after 5s.":
      "El subnivel d que se llena después de 4s es 3d, un nivel de energía más abajo. No hay 4d sino hasta después de 5s.",
    "That puts the last electrons in 3d. 4s is lower in energy than 3d, so 4s fills first.":
      "Así pones los últimos electrones en 3d. 4s tiene menos energía que 3d, así que 4s se llena primero.",
    "That leaves out 3s. 3s fills before 3p, and 3p holds at most 6 electrons.":
      "Así falta 3s. 3s se llena antes que 3p, y 3p tiene como máximo 6 electrones.",
    "That leaves out 4s. 4s fills before 3d, so it gets 2 electrons first.":
      "Así falta 4s. 4s se llena antes que 3d, así que primero recibe 2 electrones.",
    "That leaves out 3d. After 4s comes 3d, which takes 10 electrons, and then 4p.":
      "Así falta 3d. Después de 4s viene 3d, que recibe 10 electrones, y luego 4p.",
    "Right. [Ar] stands for the first 18 electrons, and the rest start with 4s: {noble}.":
      "Correcto. [Ar] representa los primeros 18 electrones, y los demás empiezan con 4s: {noble}.",
    "[Ar] already stands for 1s² 2s² 2p⁶ 3s² 3p⁶. Write only the electrons after the core.":
      "[Ar] ya representa 1s² 2s² 2p⁶ 3s² 3p⁶. Escribe solo los electrones que van después del gas noble.",
    "Neon is in an earlier row, and [Ne] stands for only 10 electrons. Use argon, the noble gas just before {x}.":
      "El neón está en un periodo anterior, y [Ne] representa solo 10 electrones. Usa el argón, el gas noble justo antes del {x}.",
    "Krypton comes after {x}, so it cannot be the core. Use argon, the noble gas just before it.":
      "El kriptón viene después del {x}, así que no puede ir entre corchetes. Usa el argón, el gas noble justo antes.",
    "Right. Moving one electron from 4s into 3d gives a half-filled 3d sublevel, one electron in each of its 5 boxes, so chromium has 6 unpaired electrons: 5 in 3d and 1 in 4s. Copper does the same to fill 3d: [Ar] 4s¹ 3d¹⁰.":
      "Correcto. Al pasar un electrón de 4s a 3d queda un subnivel 3d semilleno, con un electrón en cada una de sus 5 casillas, así que el cromo tiene 6 electrones desapareados: 5 en 3d y 1 en 4s. El cobre hace lo mismo para llenar 3d: [Ar] 4s¹ 3d¹⁰.",
    "4s fills before 3d from potassium to zinc. The two are very close in energy, and for chromium a half-filled 3d wins.":
      "4s se llena antes que 3d del potasio al zinc. Los dos tienen energías muy parecidas, y en el cromo gana un 3d semilleno.",
    "It still has 24 electrons for its 24 protons, so it is a neutral atom. One electron moved from 4s to 3d.":
      "Sigue teniendo 24 electrones para sus 24 protones, así que es un átomo neutro. Un electrón pasó de 4s a 3d.",
    "Hund's rule puts one electron in each box before pairing. It does not say the boxes must be full. In [Ar] 4s¹ 3d⁵ each 3d box has one electron.":
      "La regla de Hund pone un electrón en cada casilla antes de aparear. No dice que las casillas deban estar llenas. En [Ar] 4s¹ 3d⁵ cada casilla de 3d tiene un electrón.",
    "Work it through: a neutron adds about 1 amu and no charge. The protons stay at {z}, so it is still {x}, and the mass number is {A} + 1 = {A1}.":
      "Resuélvelo paso a paso: un neutrón agrega más o menos 1 amu y nada de carga. Los protones siguen siendo {z}, así que sigue siendo {x}, y el número de masa es {A} + 1 = {A1}.",
    "Work it through: {z} + 1 = {z1} protons. Atomic number {z1} is {y}.":
      "Resuélvelo paso a paso: {z} + 1 = {z1} protones. El número atómico {z1} es el {y}.",
    "Work it through: {x} has {k} electrons in 2p. Hund's rule puts one in each of the 3 boxes before pairing, so {u} are alone.":
      "Resuélvelo paso a paso: el {x} tiene {k} electrones en 2p. La regla de Hund pone uno en cada una de las 3 casillas antes de aparear, así que {u} quedan solos.",
    "Work it through: {x} has {z} electrons. Fill the sublevels in order (1s, 2s, 2p, 3s, 3p, 4s) until all {z} are placed: {config}.":
      "Resuélvelo paso a paso: el {x} tiene {z} electrones. Llena los subniveles en orden (1s, 2s, 2p, 3s, 3p, 4s) hasta colocar los {z}: {config}.",
    "Work it through: {x} has {z} electrons. After 3p comes 4s, then 3d, then 4p: {config}.":
      "Resuélvelo paso a paso: el {x} tiene {z} electrones. Después de 3p viene 4s, luego 3d y luego 4p: {config}.",
    "Work it through: argon, with 18 electrons, is the noble gas just before {x}. Write [Ar], then the other {rest} electrons: {noble}.":
      "Resuélvelo paso a paso: el argón, con 18 electrones, es el gas noble justo antes del {x}. Escribe [Ar] y luego los otros {rest} electrones: {noble}.",
    "Work it through: in [Ar] 4s¹ 3d⁵ every 3d box has one electron. A half-filled d sublevel is extra stable, and 4s and 3d are close in energy, so one 4s electron moves up.":
      "Resuélvelo paso a paso: en [Ar] 4s¹ 3d⁵ cada casilla de 3d tiene un electrón. Un subnivel d semilleno es más estable, y 4s y 3d tienen energías parecidas, así que un electrón de 4s sube.",
    "Check": "Comprobar",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",

    // The task card
    "Build the nucleus of a {x} atom: {iso}.": "Construye el núcleo de un átomo de {x}: {iso}.",
    "Use the Protons and Neutrons buttons on the bench. The element tile names the element as soon as the number of protons is right. The number after the name is the mass number: protons plus neutrons.":
      "Usa los botones Protones y Neutrones de la mesa. La ficha del elemento muestra su nombre en cuanto el número de protones es el correcto. El número después del nombre es el número de masa: protones más neutrones.",
    "Fill the orbital filling diagram for {x}: {z} electrons.": "Llena el diagrama de llenado de orbitales del {x}: {z} electrones.",
    "The first {k} electrons, the same as in {core}, are filled in for you in the gray boxes.":
      "Los primeros {k} electrones, igual que en el {core}, ya están en las casillas grises.",
    "Tap a box to add an electron. Tap it again to add a second electron with the opposite spin, and a third time to empty it. Then check the diagram.":
      "Toca una casilla para agregar un electrón. Tócala otra vez para agregar un segundo electrón con el espín opuesto, y una tercera vez para vaciarla. Luego comprueba el diagrama.",
    "Atoms are built from protons, neutrons and electrons. The protons and neutrons make up the nucleus. The number of protons, the atomic number, decides which element the atom is.":
      "Los átomos están hechos de protones, neutrones y electrones. Los protones y los neutrones forman el núcleo. El número de protones, el número atómico, decide qué elemento es el átomo.",
    "Electrons fill sublevels from the lowest energy up. In the diagram, each box is one orbital and each arrow is one electron.":
      "Los electrones llenan los subniveles desde la menor energía hacia arriba. En el diagrama, cada casilla es un orbital y cada flecha es un electrón.",
    "Aufbau principle: fill the lowest energy sublevel first.": "Principio de Aufbau: llena primero el subnivel de menor energía.",
    "Pauli exclusion principle: at most 2 electrons in a box, with opposite spins. The boxes here follow it for you.":
      "Principio de exclusión de Pauli: como máximo 2 electrones en una casilla, con espines opuestos. Aquí las casillas lo cumplen por ti.",
    "Hund's rule: in a sublevel, put one electron in each box before you pair them.":
      "Regla de Hund: en un subnivel, pon un electrón en cada casilla antes de aparearlos.",
    "An electron configuration writes the diagram without the boxes. Each sublevel gets a superscript, the number of electrons in it, and the superscripts add up to the number of electrons.":
      "Una configuración electrónica escribe el diagrama sin las casillas. Cada subnivel lleva un superíndice, el número de electrones que tiene, y los superíndices suman el número de electrones.",
    "Noble gas notation starts with the noble gas just before the element, in brackets, then the electrons after it. A few atoms do not follow the filling order.":
      "La notación de gas noble empieza con el gas noble justo antes del elemento, entre corchetes, y luego los electrones que siguen. Algunos átomos no siguen el orden de llenado.",
    "Build any atom": "Construye cualquier átomo",
    "Add protons and neutrons with the buttons, and tap the boxes to add electrons. The bench shows the element, its mass number, its charge and its electron configuration.":
      "Agrega protones y neutrones con los botones, y toca las casillas para agregar electrones. La mesa muestra el elemento, su número de masa, su carga y su configuración electrónica.",
    "Add one proton at a time and watch the element change.": "Agrega un protón a la vez y observa cómo cambia el elemento.",
    "Keep the protons and change the neutrons: the element stays the same, and you make its isotopes.":
      "Deja los protones y cambia los neutrones: el elemento sigue igual y formas sus isótopos.",
    "Give the atom more or fewer electrons than protons to make an ion.": "Dale al átomo más o menos electrones que protones para formar un ion.",
    "Build chromium (24) or copper (29) by the filling order, then try their measured ground states.":
      "Construye el cromo (24) o el cobre (29) con el orden de llenado y luego prueba sus estados fundamentales medidos.",
    "Clear the atom": "Borrar el átomo",
    "The atom is cleared.": "El átomo está borrado.",

    // Results, report and Copy my data
    "Your results": "Tus resultados",
    "Atom": "Átomo",
    "Noble gas notation for {x}: {noble}. Chromium: [Ar] 4s¹ 3d⁵.": "Notación de gas noble del {x}: {noble}. Cromo: [Ar] 4s¹ 3d⁵.",
    "Write your conclusion": "Escribe tu conclusión",
    "Write a claim, evidence and reasoning on your worksheet. Use these sentence frames.":
      "Escribe una afirmación, evidencia y razonamiento en tu hoja de trabajo. Usa estos inicios de oración.",
    "Claim: The number of ____ decides which element an atom is.": "Afirmación: El número de ____ decide qué elemento es un átomo.",
    "Evidence: When I added one neutron to ____, it became ____, but when I added one proton, it became ____.":
      "Evidencia: Cuando agregué un neutrón al ____, se convirtió en ____, pero cuando agregué un protón, se convirtió en ____.",
    "Reasoning: Electrons fill sublevels from the lowest energy up, so in ____ the 4s sublevel fills before 3d.":
      "Razonamiento: Los electrones llenan los subniveles desde la menor energía hacia arriba, así que en el ____ el subnivel 4s se llena antes que 3d.",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "My nucleus": "Mi núcleo",
    "{iso}: {p} protons, {n} neutrons": "{iso}: {p} protones, {n} neutrones",
    "Unpaired electrons in {x}": "Electrones desapareados del {x}",
    "Configuration of {x}": "Configuración del {x}",
    "Noble gas notation of {x}": "Notación de gas noble del {x}",
    "Open this run": "Abrir este ensayo",
    // Copy my data (the first six are the shared labkit strings)
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Comando+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",

    // Element names, hydrogen to krypton (as in the Periodic Table activity)
    "Hydrogen": "Hidrógeno", "Helium": "Helio", "Lithium": "Litio", "Beryllium": "Berilio", "Boron": "Boro", "Carbon": "Carbono",
    "Nitrogen": "Nitrógeno", "Oxygen": "Oxígeno", "Fluorine": "Flúor", "Neon": "Neón", "Sodium": "Sodio", "Magnesium": "Magnesio",
    "Aluminum": "Aluminio", "Silicon": "Silicio", "Phosphorus": "Fósforo", "Sulfur": "Azufre", "Chlorine": "Cloro", "Argon": "Argón",
    "Potassium": "Potasio", "Calcium": "Calcio", "Scandium": "Escandio", "Titanium": "Titanio", "Vanadium": "Vanadio", "Chromium": "Cromo",
    "Manganese": "Manganeso", "Iron": "Hierro", "Cobalt": "Cobalto", "Nickel": "Níquel", "Copper": "Cobre", "Zinc": "Zinc",
    "Gallium": "Galio", "Germanium": "Germanio", "Arsenic": "Arsénico", "Selenium": "Selenio", "Bromine": "Bromo", "Krypton": "Kriptón",

    // Lab check: the shared labels, word for word as in the other lab checks
    "Lab check": "Comprobación del laboratorio",
    "Question {current} of {total}": "Pregunta {current} de {total}",
    "Set up the lab": "Preparar el laboratorio",
    "The lab is set up. Follow the question and use the lab controls.": "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.",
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
    "One more neutron": "Un neutrón más",
    "Start the lab and build {iso}. You add one more neutron. What do you have now?":
      "Empieza el laboratorio y construye el {iso}. Agregas un neutrón más. ¿Qué tienes ahora?",
    "A neutron has no charge, so the element and the charge stay the same. The mass number goes up by 1: {x}-{A1} is an isotope of {x}.":
      "Un neutrón no tiene carga, así que el elemento y la carga no cambian. El número de masa sube 1: el {x}-{A1} es un isótopo del {x}.",
    // Lab check, question 2
    "Which rule is broken": "Qué regla no se cumple",
    "A classmate draws {x} as 1s [↑↓], 2s [↑↓], 2p {wrong}. Which rule does the diagram break?":
      "Un compañero dibuja el {x} como 1s [↑↓], 2s [↑↓], 2p {wrong}. ¿Qué regla no cumple el diagrama?",
    "Hund's rule": "La regla de Hund",
    "The Pauli exclusion principle": "El principio de exclusión de Pauli",
    "The Aufbau principle": "El principio de Aufbau",
    "None: it is a correct diagram": "Ninguna: es un diagrama correcto",
    "The pair in 2p has opposite spins, and no box holds more than 2 electrons, so the Pauli exclusion principle is followed.":
      "El par de 2p tiene espines opuestos y ninguna casilla tiene más de 2 electrones, así que el principio de exclusión de Pauli se cumple.",
    "1s and 2s are full before 2p starts, so the filling order is followed.": "1s y 2s están llenos antes de que empiece 2p, así que el orden de llenado se cumple.",
    "Look at 2p: one box has a pair while another box is empty.": "Mira 2p: una casilla tiene un par mientras otra casilla está vacía.",
    "In 2p, one box has a pair while another box is empty. Hund's rule puts one electron in each box before pairing: 2p {right2p}.":
      "En 2p, una casilla tiene un par mientras otra casilla está vacía. La regla de Hund pone un electrón en cada casilla antes de aparear: 2p {right2p}.",
    // Lab check, question 3
    "The full configuration": "La configuración completa",
    "Fill the diagram for {x2}. Which is its full electron configuration?": "Llena el diagrama del {x2}. ¿Cuál es su configuración electrónica completa?",
    "Those superscripts add up to {n2} electrons, but {x2} has {z2}.": "Esos superíndices suman {n2} electrones, pero el {x2} tiene {z2}.",
    "The superscripts must add up to {z2}, the electrons in {x2}: {c2}.": "Los superíndices deben sumar {z2}, los electrones del {x2}: {c2}.",
    // Lab check, question 4
    "Noble gas notation": "Notación de gas noble",
    "Which is the noble gas notation for {x3}?": "¿Cuál es la notación de gas noble del {x3}?",
    "Neon is in an earlier row, and [Ne] stands for only 10 electrons. Use argon, the noble gas just before {x3}.":
      "El neón está en un periodo anterior, y [Ne] representa solo 10 electrones. Usa el argón, el gas noble justo antes del {x3}.",
    "Krypton comes after {x3}, so it cannot be the core. Use argon, the noble gas just before it.":
      "El kriptón viene después del {x3}, así que no puede ir entre corchetes. Usa el argón, el gas noble justo antes.",
    "Argon is the noble gas just before {x3}. [Ar] stands for its 18 electrons, and the rest start with 4s: {noble}.":
      "El argón es el gas noble justo antes del {x3}. [Ar] representa sus 18 electrones, y los demás empiezan con 4s: {noble}.",
    // Lab check, question 5
    "Chromium's exception": "La excepción del cromo",
    "Chromium's measured configuration is [Ar] 4s¹ 3d⁵, not [Ar] 4s² 3d⁴. Why?": "La configuración medida del cromo es [Ar] 4s¹ 3d⁵, no [Ar] 4s² 3d⁴. ¿Por qué?",
    "Moving one electron from 4s into 3d gives a half-filled 3d sublevel, one electron in each of its 5 boxes, so chromium has 6 unpaired electrons: 5 in 3d and 1 in 4s. Copper does the same to fill 3d: [Ar] 4s¹ 3d¹⁰.":
      "Al pasar un electrón de 4s a 3d queda un subnivel 3d semilleno, con un electrón en cada una de sus 5 casillas, así que el cromo tiene 6 electrones desapareados: 5 en 3d y 1 en 4s. El cobre hace lo mismo para llenar 3d: [Ar] 4s¹ 3d¹⁰."
  };
  const copy = Object.freeze({title: "Building Elements Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no element, number or configuration is written here. Each wrong choice is a common mistake, and its
  // feedback is the lab's own sentence for it where the lab has one. setup names the part of the lab the question
  // needs; Set up the lab brings back the Lab check run. The question ids and titles are also the completion code's stat
  // keys and labels (BELC).
  const check = Object.freeze({
    seed: 2026,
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
      {id: "isotope", title: "One more neutron", setup: {part: 1},
        question: "Start the lab and build {iso}. You add one more neutron. What do you have now?",
        choices: [["right", "{X}-{A1}, an isotope of {x}", null], ["element", "{Y}-{A1}, a different element", "element"],
          ["ion", "A {x} ion with a 1− charge", "ion"], ["same", "{X}-{A}: neutrons do not change the mass number", "same"]],
        feedback: {
          element: "The element is set by the number of protons, and you added a neutron. It is still {x}, with {z} protons.",
          ion: "A neutron has no charge, so the charge does not change. An ion forms when an atom gains or loses electrons.",
          same: "A neutron has a mass of about 1 amu, so the mass number goes up by 1, from {A} to {A1}."
        },
        explanation: "A neutron has no charge, so the element and the charge stay the same. The mass number goes up by 1: {x}-{A1} is an isotope of {x}."},
      {id: "hund", title: "Which rule is broken", setup: {part: 2},
        question: "A classmate draws {x} as 1s [↑↓], 2s [↑↓], 2p {wrong}. Which rule does the diagram break?",
        choices: [["right", "Hund's rule", null], ["pauli", "The Pauli exclusion principle", "pauli"],
          ["aufbau", "The Aufbau principle", "aufbau"], ["none", "None: it is a correct diagram", "none"]],
        feedback: {
          pauli: "The pair in 2p has opposite spins, and no box holds more than 2 electrons, so the Pauli exclusion principle is followed.",
          aufbau: "1s and 2s are full before 2p starts, so the filling order is followed.",
          none: "Look at 2p: one box has a pair while another box is empty."
        },
        explanation: "In 2p, one box has a pair while another box is empty. Hund's rule puts one electron in each box before pairing: 2p {right2p}."},
      {id: "config", title: "The full configuration", setup: {part: 3},
        question: "Fill the diagram for {x2}. Which is its full electron configuration?",
        choices: [["right", "{c2}", null], ["count", "{count}", "count"], ["order", "{order}", "order"], ["overfill", "{overfill}", "overfill"]],
        feedback: {
          count: "Those superscripts add up to {n2} electrons, but {x2} has {z2}.",
          order: "That leaves out 3s. 3s fills before 3p, and 3p holds at most 6 electrons.",
          overfill: "2p has 3 boxes, so it holds at most 6 electrons. The next 2 electrons go into 3s."
        },
        explanation: "The superscripts must add up to {z2}, the electrons in {x2}: {c2}."},
      {id: "noble", title: "Noble gas notation", setup: {part: 4},
        question: "Which is the noble gas notation for {x3}?",
        choices: [["right", "{noble}", null], ["double", "{double}", "double"], ["small", "{small}", "small"], ["after", "{after}", "after"]],
        feedback: {
          double: "[Ar] already stands for 1s² 2s² 2p⁶ 3s² 3p⁶. Write only the electrons after the core.",
          small: "Neon is in an earlier row, and [Ne] stands for only 10 electrons. Use argon, the noble gas just before {x3}.",
          after: "Krypton comes after {x3}, so it cannot be the core. Use argon, the noble gas just before it."
        },
        explanation: "Argon is the noble gas just before {x3}. [Ar] stands for its 18 electrons, and the rest start with 4s: {noble}."},
      {id: "exception", title: "Chromium's exception", setup: {part: 4},
        question: "Chromium's measured configuration is [Ar] 4s¹ 3d⁵, not [Ar] 4s² 3d⁴. Why?",
        choices: [["right", "A half-filled 3d sublevel, with one electron in each of its 5 boxes, is extra stable, and 4s and 3d are very close in energy.", null],
          ["higher", "4s is higher in energy than 3d, so 4s always fills last.", "higher"],
          ["ion", "Chromium lost a 4s electron, so it is an ion.", "ion"],
          ["hund", "Hund's rule says every box in a sublevel must be full.", "hund"]],
        feedback: {
          higher: "4s fills before 3d from potassium to zinc. The two are very close in energy, and for chromium a half-filled 3d wins.",
          ion: "It still has 24 electrons for its 24 protons, so it is a neutral atom. One electron moved from 4s to 3d.",
          hund: "Hund's rule puts one electron in each box before pairing. It does not say the boxes must be full. In [Ar] 4s¹ 3d⁵ each 3d box has one electron."
        },
        explanation: "Moving one electron from 4s into 3d gives a half-filled 3d sublevel, one electron in each of its 5 boxes, so chromium has 6 unpaired electrons: 5 in 3d and 1 in 4s. Copper does the same to fill 3d: [Ar] 4s¹ 3d¹⁰."}
    ]
  });
  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="building-elements-lab"]');
  if (root) root.addEventListener("zsa-be:request-data", event => event.detail.receive(api));
}());
