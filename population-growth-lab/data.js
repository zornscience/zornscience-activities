(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish AP® Biology lessons 8.3 and 8.4:
  // capacidad de carga, crecimiento exponencial y logístico, curva en forma de J y de S, tasa de crecimiento per cápita,
  // tasa máxima de crecimiento per cápita, densidad de población, factores dependientes e independientes de la
  // densidad, retroalimentación negativa, aglomerada, heladas fuertes, inundaciones, rebasar K, venados, manada, caldo,
  // banco de palabras, afirmación, evidencia y razonamiento. Lenteja de agua is the site's word for duckweed (the Road
  // Salt and Duckweed lab). New terms (fronda, hemocitómetro, dilución 1 en 10, matraz, agitador, inanición, invierno
  // crudo, cuadro of a hemocytometer, tiempo de duplicación) are in SPANISH_TERMS.md with their sources. Symbols
  // (r_max, N, K, dN/dt) stay as written; lab.js shows r_max with a subscript, and the static notes and the Lab check,
  // which are plain text, write rmax. Numbers keep the decimal point and have no thousands comma.
  const es = {
    // Page, header, dialogs, the run bar, the builder, Copy my data and the Lab check runner (as in the other labs)
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Close": "Cerrar",
    "Copy your data into your worksheet.": "Copia tus datos en tu hoja de trabajo.",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your run and answers are not included.": "Comparte la actividad desde cero. No se incluyen tu ensayo ni tus respuestas.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Back to the lesson": "Volver a la lección",
    "About this model": "Acerca de este modelo",
    "All activities": "Todas las actividades",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Share activity": "Compartir actividad",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Lab progress": "Avance del laboratorio",
    "Lab bench": "Mesa de laboratorio",
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Fill every blank in the evidence.": "Llena todos los espacios de la evidencia.",
    "Fill every blank in the reasoning.": "Llena todos los espacios del razonamiento.",
    "Claim": "Afirmación",
    "Evidence": "Evidencia",
    "Reasoning": "Razonamiento",
    "Strong explanation. Every sentence is supported.": "Explicación sólida. Cada oración está respaldada.",
    "Some sentences need work. Read the notes, change a word and check again.":
      "Algunas oraciones necesitan trabajo. Lee las notas, cambia una palabra y vuelve a comprobar.",
    "Write your own claim, evidence and reasoning on your worksheet. You can paste your data below.":
      "Escribe tu propia afirmación, evidencia y razonamiento en tu hoja de trabajo. Puedes pegar tus datos abajo.",
    "Activity": "Actividad",
    "Run number (seed)": "Número de ensayo (semilla)",
    "Open this run": "Abrir este ensayo",
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.":
      "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",
    "Run number {n}": "Número de ensayo {n}",
    "Yes, new run": "Sí, ensayo nuevo",
    "Keep this run": "Seguir con este ensayo",
    "Slow motion": "Cámara lenta",
    "Slow motion is off.": "La cámara lenta está desactivada.",
    "Try a new run": "Probar un ensayo nuevo",
    "Explain it": "Explícalo",
    "(done)": "(terminada)",
    "Part {n} of 5": "Parte {n} de 5",
    "Your results": "Tus resultados",
    "Go on to {part}": "Sigue con {part}",
    "Lab check": "Comprobación del laboratorio",
    "Question {current} of {total}": "Pregunta {current} de {total}",
    "Set up the lab": "Preparar el laboratorio",
    "The lab is set up. Follow the question and use the lab controls.":
      "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.",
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
    // The lab
    "1% sugar": "1% de azúcar",
    "2% sugar": "2% de azúcar",
    "Disease": "Enfermedad",
    "Starvation": "Inanición",
    "Hard freeze": "Helada fuerte",
    "Flood": "Inundación",
    "Island {n}": "Isla {n}",
    "{v} million cells per mL": "{v} millones de células por mL",
    "Every run has its own pond, flasks and islands.": "Cada ensayo tiene su propio estanque, sus matraces y sus islas.",
    "A new run gives a new pond, new flasks and new islands, and clears your results and answers. Start a new run?":
      "Un ensayo nuevo trae un estanque, matraces e islas nuevos, y borra tus resultados y respuestas. ¿Empezar un ensayo nuevo?",
    "Slow motion is on: the pond, the flasks and the islands change at one fifth of their speed.":
      "La cámara lenta está activada: el estanque, los matraces y las islas cambian a una quinta parte de su velocidad.",
    "New run. The pond, the flasks and the islands are new, and your results and answers are cleared.":
      "Ensayo nuevo. El estanque, los matraces y las islas son nuevos, y se borraron tus resultados y respuestas.",
    "Duckweed": "Lenteja de agua",
    "Yeast": "Levadura",
    "Island deer": "Venados de la isla",
    "Crowding": "Aglomeración",
    "A pond seen from above, with duckweed fronds floating in clumps.":
      "Un estanque visto desde arriba, con frondas de lenteja de agua que flotan en grupos.",
    "Day 0: {n} fronds.": "Día 0: {n} frondas.",
    "Day {d}: {n} fronds, up from {n0} on day 0.": "Día {d}: {n} frondas, frente a {n0} el día 0.",
    "Day": "Día",
    "Fronds": "Frondas",
    "Close-up: a frond buds a new frond": "Acercamiento: una fronda produce una fronda nueva",
    "Growing to day {d}.": "Creciendo hasta el día {d}.",
    "Growing to hour {h}.": "Creciendo hasta la hora {h}.",
    "Running to year {y}.": "Avanzando hasta el año {y}.",
    "Day {d}: {n} fronds.": "Día {d}: {n} frondas.",
    "Hour {h}: 1% sugar {a} and 2% sugar {b} million cells per mL.": "Hora {h}: 1% de azúcar {a} y 2% de azúcar {b} millones de células por mL.",
    "Year {y}: {n} deer.": "Año {y}: {n} venados.",
    "Grow 1 day": "Crecer 1 día",
    "Grow to day 12": "Crecer hasta el día 12",
    "Day {d}: {n} fronds. Yesterday there were {p}, so {g} new fronds grew in one day.":
      "Día {d}: {n} frondas. Ayer había {p}, así que crecieron {g} frondas nuevas en un día.",
    "Duckweed fronds counted each day": "Frondas de lenteja de agua contadas cada día",
    "Fronds (N)": "Frondas (N)",
    "New fronds by the next day": "Frondas nuevas al día siguiente",
    "Graph": "Gráfica",
    "Graph: fronds against day": "Gráfica: frondas contra día",
    "Graph: new fronds per day against fronds": "Gráfica: frondas nuevas por día contra frondas",
    "Fronds against day": "Frondas contra día",
    "New fronds per day against fronds": "Frondas nuevas por día contra frondas",
    "Fronds against day.": "Frondas contra día.",
    "New fronds per day against fronds.": "Frondas nuevas por día contra frondas.",
    "No points yet. Grow the duckweed to plot the counts.": "Todavía no hay puntos. Haz crecer la lenteja de agua para graficar los conteos.",
    "The count rises faster each day: the points curve upward into a J shape.":
      "El conteo sube más rápido cada día: los puntos se curvan hacia arriba en forma de J.",
    "Grow the duckweed for at least 2 days to plot new fronds per day.":
      "Haz crecer la lenteja de agua al menos 2 días para graficar las frondas nuevas por día.",
    "New fronds per day rise in a straight line with the number of fronds. The dashed line through 0 has a slope of about {r} per day.":
      "Las frondas nuevas por día suben en línea recta con el número de frondas. La línea discontinua que pasa por 0 tiene una pendiente de unos {r} por día.",
    "New fronds per day": "Frondas nuevas por día",
    "Two flasks of broth on a shaker, 1% sugar and 2% sugar, each with {n} million yeast cells per mL. A microscope shows a drop on a hemocytometer.":
      "Dos matraces con caldo en un agitador, con 1% y 2% de azúcar, cada uno con {n} millones de células de levadura por mL. Un microscopio muestra una gota en un hemocitómetro.",
    "Hour {h}: the 1% sugar flask has {a} and the 2% sugar flask {b} million cells per mL. The broth is cloudier where there are more cells.":
      "Hora {h}: el matraz con 1% de azúcar tiene {a} y el de 2% de azúcar {b} millones de células por mL. El caldo está más turbio donde hay más células.",
    "Shaker, 30 °C": "Agitador, 30 °C",
    "Hour": "Hora",
    "{flask}, hour {h}: 1 in {d} dilution": "{flask}, hora {h}: dilución 1 en {d}",
    "Microscope view": "Vista al microscopio",
    "The microscope shows the {flask} flask.": "El microscopio muestra el matraz con {flask}.",
    "Grow 2 hours": "Crecer 2 horas",
    "Grow to 24 hours": "Crecer hasta 24 horas",
    "{flask}, hour {h}: {c} cells in the 5 squares, diluted 1 in {d}. ({c} ÷ 5) × {d} × 0.25 = {n} million cells per mL.":
      "{flask}, hora {h}: {c} células en los 5 cuadros, con dilución 1 en {d}. ({c} ÷ 5) × {d} × 0.25 = {n} millones de células por mL.",
    "Yeast counts (millions of cells per mL)": "Conteos de levadura (millones de células por mL)",
    "1% sugar: cells in 5 squares": "1% de azúcar: células en 5 cuadros",
    "1% sugar (millions per mL)": "1% de azúcar (millones por mL)",
    "2% sugar: cells in 5 squares": "2% de azúcar: células en 5 cuadros",
    "2% sugar (millions per mL)": "2% de azúcar (millones por mL)",
    "{c} (1 in {d})": "{c} (1 en {d})",
    "Millions of cells per mL = (cells in 5 squares ÷ 5) × dilution × 0.25.":
      "Millones de células por mL = (células en 5 cuadros ÷ 5) × dilución × 0.25.",
    "Graph: yeast against time": "Gráfica: levadura contra tiempo",
    "Graph: growth per hour against yeast": "Gráfica: crecimiento por hora contra levadura",
    "Yeast against time": "Levadura contra tiempo",
    "Growth per hour against yeast": "Crecimiento por hora contra levadura",
    "Yeast against time.": "Levadura contra tiempo.",
    "Growth per hour against yeast.": "Crecimiento por hora contra levadura.",
    "No points yet. Grow the yeast to plot the counts.": "Todavía no hay puntos. Haz crecer la levadura para graficar los conteos.",
    "Both flasks' counts rise slowly at first, then faster.": "Los conteos de los dos matraces suben despacio al principio y luego más rápido.",
    "Both curves are S-shaped: slow, then fast, then leveling off. The 2% sugar flask levels off about twice as high.":
      "Las dos curvas tienen forma de S: lenta, luego rápida y luego se estabiliza. El matraz con 2% de azúcar se estabiliza a casi el doble de altura.",
    "Time (hours)": "Tiempo (horas)",
    "Yeast (millions per mL)": "Levadura (millones por mL)",
    "Grow the yeast for at least 4 hours to plot growth per hour.": "Haz crecer la levadura al menos 4 horas para graficar el crecimiento por hora.",
    "Growth per hour rises, peaks, then falls toward 0: an upside-down U. It peaks near half of each flask's final count.":
      "El crecimiento por hora sube, llega a un máximo y luego baja hacia 0: una U invertida. El máximo está cerca de la mitad del conteo final de cada matraz.",
    "Growth (millions per mL per hour)": "Crecimiento (millones por mL por hora)",
    "An island in the sea seen from above, with forest and meadow. {n} deer have just been released.":
      "Una isla en el mar vista desde arriba, con bosque y pradera. Se acaban de liberar {n} venados.",
    "Year {y}: {n} deer on the island.": "Año {y}: {n} venados en la isla.",
    "A hard winter killed {p}% of the herd this year.": "Un invierno crudo mató al {p}% de la manada este año.",
    "Year": "Año",
    "Deer": "Venados",
    "= 5 deer": "= 5 venados",
    "Year {y}: hard winter, {p}% died": "Año {y}: invierno crudo, murió el {p}%",
    "{n} deer released": "{n} venados liberados",
    "Year {y}": "Año {y}",
    "Run 1 year": "Avanzar 1 año",
    "Run 10 years": "Avanzar 10 años",
    "Run to year 40": "Avanzar hasta el año 40",
    "Year 0: {n} deer released.": "Año 0: {n} venados liberados.",
    "Year {y}: {n} deer, {c} since last year.": "Año {y}: {n} venados, {c} desde el año pasado.",
    "The island's deer, counted each year": "Los venados de la isla, contados cada año",
    "Deer (N)": "Venados (N)",
    "Change from the year before": "Cambio respecto al año anterior",
    "Event": "Evento",
    "Hard winter: {p}% died": "Invierno crudo: murió el {p}%",
    "Graph: deer against year": "Gráfica: venados contra año",
    "No points yet. Run the island to plot the herd.": "Todavía no hay puntos. Haz avanzar la isla para graficar la manada.",
    "The herd grows in an S-shaped curve and levels off. Each hard winter knocks it down, and it climbs back to the same level.":
      "La manada crece en una curva en forma de S y se estabiliza. Cada invierno crudo la reduce, y vuelve a subir al mismo nivel.",
    "Three islands of the same size: Island A has {a}, Island B {b} and Island C {c} deer per km².":
      "Tres islas del mismo tamaño: la Isla A tiene {a}, la Isla B {b} y la Isla C {c} venados por km².",
    "After the winter, Island A lost {a}, Island B {b} and Island C {c} deer.":
      "Después del invierno, la Isla A perdió {a}, la Isla B {b} y la Isla C {c} venados.",
    "{d} deer per km²": "{d} venados por km²",
    "The winter is over.": "Terminó el invierno.",
    "Lost {n} of {m}": "Perdió {n} de {m}",
    "{m} deer": "{m} venados",
    "After the winter": "Después del invierno",
    "Before the winter": "Antes del invierno",
    "The winter begins on all three islands.": "Empieza el invierno en las tres islas.",
    "Island A lost {a}, Island B {b} and Island C {c} deer.": "La Isla A perdió {a}, la Isla B {b} y la Isla C {c} venados.",
    "Winter going on": "Invierno en curso",
    "Winter done": "Invierno terminado",
    "Run the winter": "Pasar el invierno",
    "{n} ({p}%)": "{n} ({p}%)",
    "Deer lost in one winter: number (percent of the island's deer)":
      "Venados perdidos en un invierno: número (porcentaje de los venados de la isla)",
    "Island": "Isla",
    "Deer per km²": "Venados por km²",
    "Graph: percent of deer lost against crowding": "Gráfica: porcentaje de venados perdidos contra aglomeración",
    "No points yet. Run the winter to plot each cause.": "Todavía no hay puntos. Pasa el invierno para graficar cada causa.",
    "Disease and starvation take a larger share on the more crowded islands. The hard freeze and the flood take about the same share on every island.":
      "La enfermedad y la inanición se llevan una fracción mayor en las islas más aglomeradas. La helada fuerte y la inundación se llevan casi la misma fracción en todas las islas.",
    "Deer lost (%)": "Venados perdidos (%)",
    "Three islands": "Tres islas",
    "The island": "La isla",
    "Yeast flasks and microscope": "Matraces de levadura y microscopio",
    "Duckweed pond": "Estanque con lenteja de agua",
    "Run the island in part 3 and the winter in part 4 to see your results here.":
      "Haz avanzar la isla en la parte 3 y pasa el invierno en la parte 4 para ver aquí tus resultados.",
    "{v} per day": "{v} por día",
    "{v} deer": "{v} venados",
    "{v} deer per year": "{v} venados por año",
    "Right. The number of new fronds each day keeps rising, so the curve gets steeper and steeper: exponential growth.":
      "Correcto. El número de frondas nuevas cada día sigue subiendo, así que la curva se vuelve cada vez más empinada: crecimiento exponencial.",
    "A straight line would add the same number of fronds each day. In the table, the new fronds each day keep rising.":
      "Una línea recta sumaría el mismo número de frondas cada día. En la tabla, las frondas nuevas de cada día siguen subiendo.",
    "An S-shaped curve levels off, but the duckweed never slows down in these 12 days.":
      "Una curva en forma de S se estabiliza, pero la lenteja de agua nunca se frena en estos 12 días.",
    "In the table, the new fronds each day get larger, not smaller.": "En la tabla, las frondas nuevas de cada día aumentan, no disminuyen.",
    "Right. r = ({b} − {a}) ÷ {a} = {r} per day: the duckweed grew by about {p}% a day.":
      "Correcto. r = ({b} − {a}) ÷ {a} = {r} por día: la lenteja de agua creció cerca de {p}% al día.",
    "That is how many times larger the count got ({b} ÷ {a}). The per capita rate is the growth for each frond: ({b} − {a}) ÷ {a}.":
      "Eso es cuántas veces creció el conteo ({b} ÷ {a}). La tasa per cápita es el crecimiento por cada fronda: ({b} − {a}) ÷ {a}.",
    "That is the number of new fronds in one day. Divide it by the {a} fronds on day {d} to get the rate for each frond.":
      "Ese es el número de frondas nuevas en un día. Divídelo entre las {a} frondas del día {d} para obtener la tasa por cada fronda.",
    "Divide by the fronds at the start of the day ({a}), not at the end.": "Divide entre las frondas al inicio del día ({a}), no al final.",
    "Right. A straight line through 0 means new fronds per day = r_max × N, with the same r_max at every size: dN/dt = r_max N.":
      "Correcto. Una línea recta que pasa por 0 significa que las frondas nuevas por día = r_max × N, con la misma r_max a cualquier tamaño: dN/dt = r_max N.",
    "The same number every day would be a flat line on this graph. Here, more fronds make more new fronds.":
      "El mismo número cada día sería una línea horizontal en esta gráfica. Aquí, más frondas producen más frondas nuevas.",
    "A pond running out of space would make the points bend down. They stay on a straight line.":
      "Si al estanque se le acabara el espacio, los puntos se doblarían hacia abajo. Se mantienen en línea recta.",
    "If each frond budded more slowly when crowded, the points would bend down. They stay on a straight line.":
      "Si cada fronda produjera frondas más despacio al estar aglomerada, los puntos se doblarían hacia abajo. Se mantienen en línea recta.",
    "A few duckweed fronds float on a large pond with plenty of light and nutrients. Each frond buds new fronds. Count them every day for 12 days.":
      "Unas cuantas frondas de lenteja de agua flotan en un estanque grande con mucha luz y nutrientes. Cada fronda produce frondas nuevas. Cuéntalas cada día durante 12 días.",
    "Grow the duckweed to day 12 to open step 1.": "Haz crecer la lenteja de agua hasta el día 12 para abrir el paso 1.",
    "Step 1. Look at the graph of fronds against day. What shape does it make?":
      "Paso 1. Observa la gráfica de frondas contra día. ¿Qué forma tiene?",
    "A J-shaped curve that gets steeper and steeper": "Una curva en forma de J que se vuelve cada vez más empinada",
    "A straight line": "Una línea recta",
    "An S-shaped curve that levels off": "Una curva en forma de S que se estabiliza",
    "A curve that rises fast, then slows down": "Una curva que sube rápido y luego se frena",
    "Step 2. On day {d} there were {a} fronds, and on day {e} there were {b}. What is the per capita growth rate, r?":
      "Paso 2. El día {d} había {a} frondas, y el día {e} había {b}. ¿Cuál es la tasa de crecimiento per cápita, r?",
    "Step 3. Switch the graph to new fronds per day against fronds. The points fall close to a straight line through 0. What does that show?":
      "Paso 3. Cambia la gráfica a frondas nuevas por día contra frondas. Los puntos quedan cerca de una línea recta que pasa por 0. ¿Qué muestra eso?",
    "Each frond adds new fronds at the same rate, however many fronds there are":
      "Cada fronda agrega frondas nuevas a la misma tasa, sin importar cuántas frondas haya",
    "The pond adds the same number of fronds every day": "El estanque agrega el mismo número de frondas cada día",
    "The pond is about to run out of space": "Al estanque está por acabársele el espacio",
    "Each frond buds more slowly when there are more fronds": "Cada fronda produce frondas más despacio cuando hay más frondas",
    "With unlimited resources the per capita rate stays the same, so the population grows faster and faster. Next, see what happens when the food runs out.":
      "Con recursos ilimitados la tasa per cápita se mantiene igual, así que la población crece cada vez más rápido. Ahora, ve qué pasa cuando se acaba el alimento.",
    "Right. The 1% sugar flask levels off near {v} million cells per mL: the most yeast this flask can hold.":
      "Correcto. El matraz con 1% de azúcar se estabiliza cerca de {v} millones de células por mL: la mayor cantidad de levadura que puede sostener este matraz.",
    "That is about half of K, where the yeast grew fastest. K is where the count levels off.":
      "Eso es cerca de la mitad de K, donde la levadura creció más rápido. K es donde el conteo se estabiliza.",
    "That is where the 2% sugar flask levels off. Read the 1% sugar flask.":
      "Ahí se estabiliza el matraz con 2% de azúcar. Lee el matraz con 1% de azúcar.",
    "That is about the fastest growth per hour, not a count. K is where the count levels off.":
      "Eso es cerca del crecimiento por hora más rápido, no un conteo. K es donde el conteo se estabiliza.",
    "Right. For the first hours the two flasks match, so r_max is the same. But the 2% sugar flask levels off near {high}, about twice {low}. More food raises K.":
      "Correcto. En las primeras horas los dos matraces coinciden, así que r_max es la misma. Pero el matraz con 2% de azúcar se estabiliza cerca de {high}, casi el doble de {low}. Más alimento aumenta K.",
    "Compare the first 6 hours: both flasks have about the same counts, so the early growth did not change.":
      "Compara las primeras 6 horas: los dos matraces tienen casi los mismos conteos, así que el crecimiento inicial no cambió.",
    "Only one of them changed. In the first hours both flasks have about the same counts.":
      "Solo cambió una de las dos cosas. En las primeras horas los dos matraces tienen casi los mismos conteos.",
    "Compare the last counts: the 2% sugar flask levels off much higher.":
      "Compara los últimos conteos: el matraz con 2% de azúcar se estabiliza mucho más arriba.",
    "Right. It grew about {g} million cells per mL each hour then, as the count rose from {from} to {to}: the steep middle of the S. Growth is fastest near half of K ({half}), and the counts scatter a little, so the tallest point can sit just to one side of it.":
      "Correcto. En ese momento creció unos {g} millones de células por mL cada hora, mientras el conteo subía de {from} a {to}: la parte empinada de la S. El crecimiento es más rápido cerca de la mitad de K ({half}), y los conteos varían un poco, así que el punto más alto puede quedar un poco a un lado.",
    "At the start there were few cells, so even at r_max few new cells were added.":
      "Al principio había pocas células, así que, aun a r_max, se agregaban pocas células nuevas.",
    "Near K the count hardly rises. Find the tallest point on the growth graph.":
      "Cerca de K el conteo casi no sube. Busca el punto más alto en la gráfica de crecimiento.",
    "By then the count was past half of K, and growth was slowing. Find the tallest point on the growth graph.":
      "Para entonces el conteo ya había pasado la mitad de K, y el crecimiento se estaba frenando. Busca el punto más alto en la gráfica de crecimiento.",
    "Between hour {a} and hour {b}": "Entre la hora {a} y la hora {b}",
    "Yeast grows in two flasks of broth, one with 1% sugar and one with 2% sugar. Every 2 hours a drop from each flask is counted on a hemocytometer under the microscope.":
      "La levadura crece en dos matraces con caldo, uno con 1% de azúcar y otro con 2%. Cada 2 horas se cuenta una gota de cada matraz en un hemocitómetro (cámara de Neubauer) al microscopio.",
    "Grow the yeast to 24 hours to open step 1.": "Haz crecer la levadura hasta 24 horas para abrir el paso 1.",
    "Step 1. The 1% sugar flask's count rises, then levels off. About what is its carrying capacity, K?":
      "Paso 1. El conteo del matraz con 1% de azúcar sube y luego se estabiliza. ¿Cuál es aproximadamente su capacidad de carga, K?",
    "Step 2. Compare the two flasks. What did doubling the sugar change?": "Paso 2. Compara los dos matraces. ¿Qué cambió al duplicar el azúcar?",
    "K about doubled, and the early growth stayed about the same": "K casi se duplicó, y el crecimiento inicial quedó casi igual",
    "The early growth doubled, and K stayed the same": "El crecimiento inicial se duplicó, y K quedó igual",
    "Both K and the early growth doubled": "Se duplicaron tanto K como el crecimiento inicial",
    "Nothing: both flasks leveled off at the same count": "Nada: los dos matraces se estabilizaron en el mismo conteo",
    "Step 3. Switch the graph to growth per hour. When was the 2% sugar flask growing fastest?":
      "Paso 3. Cambia la gráfica a crecimiento por hora. ¿Cuándo creció más rápido el matraz con 2% de azúcar?",
    "Logistic growth makes an S-shaped curve: fastest near half of K, stopping at K. More food raised K. Next, follow a herd of deer on an island for 40 years.":
      "El crecimiento logístico forma una curva en forma de S: es más rápido cerca de la mitad de K y se detiene en K. Más alimento aumentó K. Ahora, sigue a una manada de venados en una isla durante 40 años.",
    "Right. The herd levels off and wavers around {v} deer, and climbs back there after each hard winter.":
      "Correcto. La manada se estabiliza y oscila alrededor de {v} venados, y vuelve a subir ahí después de cada invierno crudo.",
    "The herd grows fastest near that size, but it keeps growing. K is where it levels off.":
      "La manada crece más rápido cerca de ese tamaño, pero sigue creciendo. K es donde se estabiliza.",
    "The herd never gets near that size. K is where it levels off.": "La manada nunca se acerca a ese tamaño. K es donde se estabiliza.",
    "That is the herd's largest gain in one year, not its size. K is where it levels off.":
      "Esa es la mayor ganancia de la manada en un año, no su tamaño. K es donde se estabiliza.",
    "Right. (K − N)/K = ({K} − {N})/{K} = {f}, so dN/dt = {r} × {N} × {f} ≈ {v} deer per year.":
      "Correcto. (K − N)/K = ({K} − {N})/{K} = {f}, así que dN/dt = {r} × {N} × {f} ≈ {v} venados por año.",
    "That is r_max N, exponential growth. Multiply by (K − N)/K = {f} too.":
      "Eso es r_max N, crecimiento exponencial. Multiplica también por (K − N)/K = {f}.",
    "The factor is (K − N)/K, not N/K. Here (K − N)/K = {f}.": "El factor es (K − N)/K, no N/K. Aquí (K − N)/K = {f}.",
    "Multiply by N too: dN/dt = r_max × N × (K − N)/K.": "Multiplica también por N: dN/dt = r_max × N × (K − N)/K.",
    "Right. The herd gained {ga} deer in the year after the winter but only {gb} in the year before it. Far below K, each deer has more food, so the herd grows faster.":
      "Correcto. La manada ganó {ga} venados el año después del invierno, pero solo {gb} el año anterior. Muy por debajo de K, cada venado tiene más alimento, así que la manada crece más rápido.",
    "Check the table: the herd gained {ga} deer in the year after the winter and {gb} in the year before it.":
      "Revisa la tabla: la manada ganó {ga} venados el año después del invierno y {gb} el año anterior.",
    "r_max did not change, but N did. Far below K the factor (K − N)/K is larger, so growth is faster.":
      "r_max no cambió, pero N sí. Muy por debajo de K el factor (K − N)/K es mayor, así que el crecimiento es más rápido.",
    "The winter killed deer but did not take the island's food. The herd climbed back toward the same K.":
      "El invierno mató venados, pero no se llevó el alimento de la isla. La manada volvió a subir hacia la misma K.",
    "{n} deer are released on an island that has no deer. Follow the herd for 40 years.":
      "Se liberan {n} venados en una isla donde no hay venados. Sigue a la manada durante 40 años.",
    "Run the island to year 40 to open step 1.": "Haz avanzar la isla hasta el año 40 para abrir el paso 1.",
    "Step 1. About what is the island's carrying capacity for deer, K?":
      "Paso 1. ¿Cuál es aproximadamente la capacidad de carga de la isla para los venados, K?",
    "Step 2. For this island, r_max = {r} per year and K = {K}. Use dN/dt = r_max N(K − N)/K. How fast does the herd grow when N = {N}?":
      "Paso 2. Para esta isla, r_max = {r} por año y K = {K}. Usa dN/dt = r_max N(K − N)/K. ¿Qué tan rápido crece la manada cuando N = {N}?",
    "Step 3. In year {y}, a hard winter cut the herd from {a} to {b} deer. Compare the herd's growth in the year after the winter with its growth in the year before it.":
      "Paso 3. En el año {y}, un invierno crudo redujo la manada de {a} a {b} venados. Compara el crecimiento de la manada el año después del invierno con su crecimiento el año anterior.",
    "Faster: the herd was farther below K, so (K − N)/K was larger": "Más rápido: la manada estaba más por debajo de K, así que (K − N)/K era mayor",
    "Slower: fewer deer were left to have fawns": "Más lento: quedaron menos venados para tener crías",
    "The same: r_max did not change": "Igual: r_max no cambió",
    "It stopped growing: the winter lowered K": "Dejó de crecer: el invierno redujo K",
    "A population near K hardly grows. Knocked below K, it grows back toward K. Next, find out which causes of death hold a herd near K.":
      "Una población cerca de K casi no crece. Si baja de K, vuelve a crecer hacia K. Ahora, descubre qué causas de muerte mantienen a una manada cerca de K.",
    "Right. Disease killed {da}% on Island A but {dc}% on Island C, and starvation {sa}% and {sc}%. They are density-dependent factors.":
      "Correcto. La enfermedad mató al {da}% en la Isla A pero al {dc}% en la Isla C, y la inanición al {sa}% y al {sc}%. Son factores dependientes de la densidad.",
    "Compare the percents: the hard freeze and the flood took about the same share on every island.":
      "Compara los porcentajes: la helada fuerte y la inundación se llevaron casi la misma fracción en todas las islas.",
    "Only two causes took a larger share on Island C. Compare each cause's percent across the islands.":
      "Solo dos causas se llevaron una fracción mayor en la Isla C. Compara el porcentaje de cada causa en las tres islas.",
    "The hard freeze took about the same share on every island. Compare each cause's percent across the islands.":
      "La helada fuerte se llevó casi la misma fracción en todas las islas. Compara el porcentaje de cada causa en las tres islas.",
    "Right. The flood killed more deer on Island C only because more deer lived there. Its share was about the same everywhere, so it is density-independent.":
      "Correcto. La inundación mató más venados en la Isla C solo porque ahí vivían más venados. Su fracción fue casi la misma en todas partes, así que es independiente de la densidad.",
    "It killed more deer on Island C, but as a share it was about the same everywhere. Compare percents, not numbers.":
      "Mató más venados en la Isla C, pero como fracción fue casi la misma en todas partes. Compara porcentajes, no números.",
    "A flood is an abiotic event, and it took about the same share on every island.":
      "Una inundación es un evento abiótico, y se llevó casi la misma fracción en todas las islas.",
    "Any cause of death can limit a population. Classify it by whether its share changes with crowding.":
      "Cualquier causa de muerte puede limitar una población. Clasifícala según si su fracción cambia con la aglomeración.",
    "Right. That is negative feedback: crowding raises deaths and lowers births, which pulls the population back toward K.":
      "Correcto. Eso es retroalimentación negativa: la aglomeración aumenta las muertes y reduce los nacimientos, lo que regresa a la población hacia K.",
    "That describes density-independent factors. Disease and starvation took a larger share on the crowded island.":
      "Eso describe los factores independientes de la densidad. La enfermedad y la inanición se llevaron una fracción mayor en la isla aglomerada.",
    "Disease and starvation took the smallest share on the least crowded island.":
      "La enfermedad y la inanición se llevaron la fracción más pequeña en la isla menos aglomerada.",
    "Crowding lowers births, because each animal has less food.": "La aglomeración reduce los nacimientos, porque cada animal tiene menos alimento.",
    "Three islands of 10 km² have few, more and many deer per km². The same winter strikes all three. Run the winter and compare what killed the deer.":
      "Tres islas de 10 km² tienen pocos, más y muchos venados por km². El mismo invierno azota a las tres. Pasa el invierno y compara qué mató a los venados.",
    "Run the winter to open step 1.": "Pasa el invierno para abrir el paso 1.",
    "Step 1. Which causes killed a larger share of the deer on the more crowded islands?":
      "Paso 1. ¿Qué causas mataron una fracción mayor de los venados en las islas más aglomeradas?",
    "Disease and starvation": "La enfermedad y la inanición",
    "Hard freeze and flood": "La helada fuerte y la inundación",
    "All four causes": "Las cuatro causas",
    "Hard freeze and starvation": "La helada fuerte y la inanición",
    "Step 2. The flood killed {a}%, {b}% and {c}% of the deer on Islands A, B and C. What kind of factor is it?":
      "Paso 2. La inundación mató al {a}%, al {b}% y al {c}% de los venados en las Islas A, B y C. ¿Qué tipo de factor es?",
    "Density-independent: it takes about the same share at any density":
      "Independiente de la densidad: se lleva casi la misma fracción a cualquier densidad",
    "Density-dependent: it killed the most deer on Island C": "Dependiente de la densidad: mató más venados en la Isla C",
    "Density-dependent: a flood is a living factor": "Dependiente de la densidad: una inundación es un factor vivo",
    "Not a limiting factor: it kills too few deer": "No es un factor limitante: mata muy pocos venados",
    "Step 3. How do density-dependent factors such as disease and starvation hold a population near K?":
      "Paso 3. ¿Cómo mantienen los factores dependientes de la densidad, como la enfermedad y la inanición, a una población cerca de K?",
    "They take a larger share when the population is large, so deaths rise until they balance births":
      "Se llevan una fracción mayor cuando la población es grande, así que las muertes aumentan hasta equilibrar los nacimientos",
    "They take the same share at every size": "Se llevan la misma fracción a cualquier tamaño",
    "They act only when a population is small": "Solo actúan cuando una población es pequeña",
    "They raise the birth rate in crowded populations": "Aumentan la tasa de natalidad en las poblaciones aglomeradas",
    "Density-dependent factors such as disease and starvation get stronger as a population gets crowded. Density-independent factors such as freezes and floods take the same share at any density. Next, explain why the herd leveled off.":
      "Los factores dependientes de la densidad, como la enfermedad y la inanición, se vuelven más fuertes cuando una población se aglomera. Los factores independientes de la densidad, como las heladas y las inundaciones, se llevan la misma fracción a cualquier densidad. Ahora, explica por qué la manada se estabilizó.",
    "The island's deer herd shows {kind} growth and levels off near {k} deer.":
      "La manada de venados de la isla muestra un crecimiento {kind} y se estabiliza cerca de {k} venados.",
    "logistic (S-shaped)": "logístico (en forma de S)",
    "exponential (J-shaped)": "exponencial (en forma de J)",
    "steady (straight-line)": "constante (en línea recta)",
    "The herd grew fastest at about {half} deer and hardly grew near K, and disease killed {pc}% of the deer on the most crowded island but only {pa}% on the least crowded one.":
      "La manada creció más rápido con unos {half} venados y casi no creció cerca de K, y la enfermedad mató al {pc}% de los venados en la isla más aglomerada, pero solo al {pa}% en la menos aglomerada.",
    "As N nears K, {factors} such as disease and starvation take a {share} share of the deer, so deaths rise until they balance births. The duckweed had {res} light and nutrients, so its per capita rate stayed the same and its growth kept getting {speed}.":
      "Al acercarse N a K, {factors}, como la enfermedad y la inanición, se llevan una fracción {share} de los venados, así que las muertes aumentan hasta equilibrar los nacimientos. La lenteja de agua tenía luz y nutrientes {res}, así que su tasa per cápita se mantuvo igual y su crecimiento se volvió cada vez {speed}.",
    "density-dependent factors": "los factores dependientes de la densidad",
    "density-independent factors": "los factores independientes de la densidad",
    "abiotic events": "los eventos abióticos",
    "larger": "mayor",
    "smaller": "menor",
    "steady": "constante",
    "plenty of": "en abundancia",
    "too little": "escasos",
    "barely any": "casi nulos",
    "faster": "más rápido",
    "slower": "más lento",
    "Word bank: kind of growth": "Banco de palabras: tipo de crecimiento",
    "Word bank: where the herd levels off": "Banco de palabras: dónde se estabiliza la manada",
    "Word bank: where growth was fastest": "Banco de palabras: dónde el crecimiento fue más rápido",
    "Word bank: disease on the most crowded island": "Banco de palabras: la enfermedad en la isla más aglomerada",
    "Word bank: which factors": "Banco de palabras: qué factores",
    "Word bank: how large a share": "Banco de palabras: qué tan grande es la fracción",
    "Word bank: the duckweed's resources": "Banco de palabras: los recursos de la lenteja de agua",
    "Word bank: how the duckweed's growth changed": "Banco de palabras: cómo cambió el crecimiento de la lenteja de agua",
    "Disease and starvation took a larger share on the crowded islands: they are density-dependent.":
      "La enfermedad y la inanición se llevaron una fracción mayor en las islas aglomeradas: son dependientes de la densidad.",
    "On the crowded island, disease and starvation killed a larger share of the deer.":
      "En la isla aglomerada, la enfermedad y la inanición mataron una fracción mayor de los venados.",
    "The duckweed's pond was large, with plenty of light and nutrients.": "El estanque de la lenteja de agua era grande, con mucha luz y nutrientes.",
    "The duckweed added more fronds each day than the day before.": "La lenteja de agua agregó cada día más frondas que el día anterior.",
    "Fill every blank in the claim.": "Llena todos los espacios de la afirmación.",
    "Use your part 3 graph: the herd's curve rises, then levels off.":
      "Usa tu gráfica de la parte 3: la curva de la manada sube y luego se estabiliza.",
    "Use your answer to part 3, step 1: where does the herd level off?": "Usa tu respuesta de la parte 3, paso 1: ¿dónde se estabiliza la manada?",
    "Logistic growth is fastest near half of K.": "El crecimiento logístico es más rápido cerca de la mitad de K.",
    "Use your part 4 table: the share disease killed on Island C.": "Usa tu tabla de la parte 4: la fracción que mató la enfermedad en la Isla C.",
    "Why did the island's deer stop growing near K, while the duckweed kept growing faster?":
      "¿Por qué los venados de la isla dejaron de crecer cerca de K, mientras que la lenteja de agua siguió creciendo cada vez más rápido?",
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your graphs, tables and answers from parts 1 to 4.":
      "Construye una explicación. Toca una palabra de cada banco de palabras para llenar los espacios y luego comprueba. Usa tus gráficas, tablas y respuestas de las partes 1 a 4.",
    "Run the island to year 40 in part 3 and the winter in part 4 first, so the bench shows your results.":
      "Primero haz avanzar la isla hasta el año 40 en la parte 3 y pasa el invierno en la parte 4, para que la mesa muestre tus resultados.",
    "Exponential growth speeds up while resources last. As a population nears its carrying capacity, density-dependent factors slow it down, so it levels off in an S-shaped curve.":
      "El crecimiento exponencial se acelera mientras duran los recursos. Cuando una población se acerca a su capacidad de carga, los factores dependientes de la densidad la frenan, así que se estabiliza en una curva en forma de S.",
    "Population Growth Lab": "Laboratorio de crecimiento de poblaciones",
    "Duckweed fronds, days 0 to {d}": "Frondas de lenteja de agua, días 0 a {d}",
    "Per capita growth rate, r": "Tasa de crecimiento per cápita, r",
    "{flask} yeast, hours 0 to {h} (millions per mL)": "Levadura con {flask}, horas 0 a {h} (millones por mL)",
    "K for the 1% sugar flask": "K del matraz con 1% de azúcar",
    "Fastest growth, 2% sugar flask": "Crecimiento más rápido, matraz con 2% de azúcar",
    "Island deer, years 0 to {y}": "Venados de la isla, años 0 a {y}",
    "K for the island": "K de la isla",
    "dN/dt at N = {N}": "dN/dt con N = {N}",
    "{island} ({d} deer per km²)": "{island} ({d} venados por km²)",
    "Watch populations grow with and without limits, find carrying capacity, and sort the causes of death that hold a population near it.":
      "Observa cómo crecen las poblaciones con y sin límites, encuentra la capacidad de carga y clasifica las causas de muerte que mantienen a una población cerca de ella.",
    "Part 1: Grow duckweed on a large pond for 12 days, graph the counts and find the per capita growth rate.":
      "Parte 1: Haz crecer lenteja de agua en un estanque grande durante 12 días, grafica los conteos y encuentra la tasa de crecimiento per cápita.",
    "Part 2: Grow yeast in broth with 1% and 2% sugar, count it under the microscope and find each flask's carrying capacity.":
      "Parte 2: Haz crecer levadura en caldo con 1% y 2% de azúcar, cuéntala al microscopio y encuentra la capacidad de carga de cada matraz.",
    "Part 3: Release 12 deer on an island, follow the herd for 40 years and use the logistic growth equation.":
      "Parte 3: Libera 12 venados en una isla, sigue a la manada durante 40 años y usa la ecuación de crecimiento logístico.",
    "Part 4: Put three islands with few, more and many deer through the same winter and compare what killed the deer.":
      "Parte 4: Haz pasar el mismo invierno a tres islas con pocos, más y muchos venados, y compara qué mató a los venados.",
    "Part 5: Build a claim, evidence and reasoning about why the herd stopped growing.":
      "Parte 5: Construye una afirmación, evidencia y razonamiento sobre por qué la manada dejó de crecer.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same pond, flasks and islands.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu docente abrir el mismo estanque, los mismos matraces y las mismas islas.",
    "The duckweed pond is large, with plenty of light and nutrients, so every frond buds new fronds at the same per capita rate however many fronds there are: each day the count grows by N × r, with a little scatter, where r comes from a doubling time of 2, 3 or 4 days. That is exponential growth, dN/dt = rmax N.":
      "El estanque con lenteja de agua es grande, con mucha luz y nutrientes, así que cada fronda produce frondas nuevas a la misma tasa per cápita sin importar cuántas frondas haya: cada día el conteo crece N × r, con una pequeña variación, donde r viene de un tiempo de duplicación de 2, 3 o 4 días. Eso es crecimiento exponencial, dN/dt = rmax N.",
    "The yeast follows the logistic equation dN/dt = rmax N(K − N)/K. Both flasks start with 2 million cells per mL and have the same rmax, and the 2% sugar flask has twice the carrying capacity of the 1% flask. Each count is the cells in 5 squares of a hemocytometer, which scatters by a few percent, as real counts do. Real yeast also slows down as alcohol builds up, and its count can fall after the sugar runs out.":
      "La levadura sigue la ecuación logística dN/dt = rmax N(K − N)/K. Los dos matraces empiezan con 2 millones de células por mL y tienen la misma rmax, y el matraz con 2% de azúcar tiene el doble de capacidad de carga que el de 1%. Cada conteo son las células en 5 cuadros de un hemocitómetro, que varía unos cuantos por ciento, como los conteos reales. La levadura real también se frena cuando se acumula el alcohol, y su conteo puede bajar cuando se acaba el azúcar.",
    "The island's herd grows by rmax N(K − N)/K each year, with some scatter from year to year. Two hard winters each kill 30% to 45% of the herd, whatever its size. Real herds can also overshoot K, damage their food supply and crash.":
      "La manada de la isla crece rmax N(K − N)/K cada año, con cierta variación de un año a otro. Dos inviernos crudos matan cada uno del 30% al 45% de la manada, sea cual sea su tamaño. Las manadas reales también pueden rebasar K, dañar su fuente de alimento y desplomarse.",
    "On the three islands, disease and starvation take a share of the deer that rises with crowding, while the hard freeze and the flood take about the same share on every island. The numbers are made up to show the pattern clearly.":
      "En las tres islas, la enfermedad y la inanición se llevan una fracción de los venados que aumenta con la aglomeración, mientras que la helada fuerte y la inundación se llevan casi la misma fracción en todas las islas. Los números son inventados para mostrar el patrón con claridad.",
    "Each run comes from a run number (a seed), so the same run number always gives the same pond, flasks and islands.":
      "Cada ensayo viene de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da el mismo estanque, los mismos matraces y las mismas islas.",
    // Lab check questions
    "That is rmax N, exponential growth. Multiply by (K − N)/K = {f} too.":
      "Eso es rmax N, crecimiento exponencial. Multiplica también por (K − N)/K = {f}.",
    "Doubling time": "Tiempo de duplicación",
    "Grow the duckweed to day 12. About how many days does it take the number of fronds to double?":
      "Haz crecer la lenteja de agua hasta el día 12. ¿Aproximadamente en cuántos días se duplica el número de frondas?",
    "{dRight} days": "{dRight} días",
    "{dA} days": "{dA} días",
    "{dB} days": "{dB} días",
    "{dC} days": "{dC} días",
    "Find the day when the count is about twice the {a} fronds of day 0. Then check that it doubles again after the same number of days.":
      "Busca el día en que el conteo es casi el doble de las {a} frondas del día 0. Luego comprueba que se vuelve a duplicar después del mismo número de días.",
    "On day 0 there were {a} fronds and on day {dRight} there were {b}, about twice as many. The count doubles again every {dRight} days, so each doubling adds more fronds than the one before.":
      "El día 0 había {a} frondas y el día {dRight} había {b}, casi el doble. El conteo se vuelve a duplicar cada {dRight} días, así que cada duplicación agrega más frondas que la anterior.",
    "For this pond, rmax is about {r} per day. Use dN/dt = rmax N. If nothing limited the duckweed, about how many new fronds a day would the pond add when it had {N} fronds?":
      "Para este estanque, rmax es de unos {r} por día. Usa dN/dt = rmax N. Si nada limitara a la lenteja de agua, ¿aproximadamente cuántas frondas nuevas al día agregaría el estanque cuando tuviera {N} frondas?",
    "{pRight} new fronds a day": "{pRight} frondas nuevas al día",
    "{pTotal} new fronds a day": "{pTotal} frondas nuevas al día",
    "{pDivide} new fronds a day": "{pDivide} frondas nuevas al día",
    "{pDouble} new fronds a day": "{pDouble} frondas nuevas al día",
    "That is the whole count on the next day. dN/dt is only the new fronds: rmax × N.":
      "Ese es el conteo total del día siguiente. dN/dt son solo las frondas nuevas: rmax × N.",
    "Multiply rmax by N. Do not divide.": "Multiplica rmax por N. No dividas.",
    "The count doubles in {T} days, not in one day. Use dN/dt = rmax × N.": "El conteo se duplica en {T} días, no en un día. Usa dN/dt = rmax × N.",
    "dN/dt = rmax × N = {r} × {N} ≈ {pRight} new fronds a day. The more fronds there are, the more new fronds a day.":
      "dN/dt = rmax × N = {r} × {N} ≈ {pRight} frondas nuevas al día. Entre más frondas hay, más frondas nuevas al día.",
    "Hemocytometer count": "Conteo en el hemocitómetro",
    "At hour {h}, a drop from the 2% sugar flask was diluted 1 in {dil} and counted on a hemocytometer. Its 5 squares held {sq} = {cells} cells. Use millions of cells per mL = (cells ÷ 5) × dilution × 0.25. How many millions of cells per mL were in the flask?":
      "En la hora {h}, una gota del matraz con 2% de azúcar se diluyó 1 en {dil} y se contó en un hemocitómetro. Sus 5 cuadros tenían {sq} = {cells} células. Usa millones de células por mL = (células ÷ 5) × dilución × 0.25. ¿Cuántos millones de células por mL había en el matraz?",
    "{hRight} million cells per mL": "{hRight} millones de células por mL",
    "{hNoFive} million cells per mL": "{hNoFive} millones de células por mL",
    "{hNoDil} million cells per mL": "{hNoDil} millones de células por mL",
    "{hNoQ} million cells per mL": "{hNoQ} millones de células por mL",
    "Divide the {cells} cells by 5 first: the rule uses the cells in one square.":
      "Primero divide las {cells} células entre 5: la regla usa las células de un cuadro.",
    "The drop was diluted 1 in {dil}, so multiply by {dil} too.": "La gota se diluyó 1 en {dil}, así que multiplica también por {dil}.",
    "Multiply by 0.25 too: one square holds 0.000004 mL, so each cell in a square stands for 0.25 million cells per mL.":
      "Multiplica también por 0.25: un cuadro contiene 0.000004 mL, así que cada célula de un cuadro representa 0.25 millones de células por mL.",
    "{cells} ÷ 5 = {per} cells per square, and {per} × {dil} × 0.25 = {hRight} million cells per mL. The table at hour {h} shows the same count.":
      "{cells} ÷ 5 = {per} células por cuadro, y {per} × {dil} × 0.25 = {hRight} millones de células por mL. La tabla en la hora {h} muestra el mismo conteo.",
    "Above carrying capacity": "Por encima de la capacidad de carga",
    "Suppose a mild winter lets the herd reach {oN} deer, above its K of {K}. With rmax = {oR} per year, use dN/dt = rmax N(K − N)/K. What is dN/dt?":
      "Supón que un invierno suave permite que la manada llegue a {oN} venados, por encima de su K de {K}. Con rmax = {oR} por año, usa dN/dt = rmax N(K − N)/K. ¿Cuánto vale dN/dt?",
    "{oRight} deer per year": "{oRight} venados por año",
    "{oPos} deer per year": "{oPos} venados por año",
    "{oExpo} deer per year": "{oExpo} venados por año",
    "0 deer per year": "0 venados por año",
    "Check the sign: when N is above K, K − N is negative.": "Revisa el signo: cuando N está por encima de K, K − N es negativo.",
    "dN/dt is 0 only when N equals K. Above K it is negative.": "dN/dt vale 0 solo cuando N es igual a K. Por encima de K es negativo.",
    "(K − N)/K = ({K} − {oN})/{K} = {f}, so dN/dt = {oR} × {oN} × ({f}) ≈ {oRight} deer per year. The herd shrinks back toward K.":
      "(K − N)/K = ({K} − {oN})/{K} = {f}, así que dN/dt = {oR} × {oN} × ({f}) ≈ {oRight} venados por año. La manada se reduce de vuelta hacia K.",
    "Wolves": "Lobos",
    "Wolves reach all three islands. In one year they kill {wa}% of the deer on Island A, {wb}% on Island B and {wc}% on Island C. What kind of factor are the wolves?":
      "Llegan lobos a las tres islas. En un año matan al {wa}% de los venados en la Isla A, al {wb}% en la Isla B y al {wc}% en la Isla C. ¿Qué tipo de factor son los lobos?",
    "Density-dependent: they take a larger share where deer are crowded":
      "Dependiente de la densidad: se llevan una fracción mayor donde los venados están aglomerados",
    "Density-independent: they kill deer on every island": "Independiente de la densidad: matan venados en todas las islas",
    "Density-independent: wolves are an abiotic factor": "Independiente de la densidad: los lobos son un factor abiótico",
    "Not a limiting factor: wolves only catch weak deer": "No es un factor limitante: los lobos solo atrapan venados débiles",
    "They kill deer on every island, but their share rises with crowding. Compare the percents.":
      "Matan venados en todas las islas, pero su fracción aumenta con la aglomeración. Compara los porcentajes.",
    "Wolves are living things, a biotic factor, and their share rises with crowding.":
      "Los lobos son seres vivos, un factor biótico, y su fracción aumenta con la aglomeración.",
    "Any cause of death can limit a population. The wolves' share rises with crowding.":
      "Cualquier causa de muerte puede limitar una población. La fracción de los lobos aumenta con la aglomeración.",
    "The wolves' share rises from {wa}% to {wc}% as the deer get more crowded. Wolves find prey more often where it is common, so predation is density-dependent.":
      "La fracción de los lobos aumenta del {wa}% al {wc}% a medida que los venados se aglomeran. Los lobos encuentran presas con más frecuencia donde abundan, así que la depredación es dependiente de la densidad."
  };
  const copy = Object.freeze({title: "Population Growth Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no count or rate is written here. Each wrong choice is a common mistake. setup is the part the question
  // needs. The question ids and titles are also the completion code's stat keys and labels (PGLC).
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
      {id: "double", title: "Doubling time", setup: {part: 1},
        question: "Grow the duckweed to day 12. About how many days does it take the number of fronds to double?",
        choices: [["right", "{dRight} days", null], ["a", "{dA} days", "other"], ["b", "{dB} days", "other"], ["c", "{dC} days", "other"]],
        feedback: {
          other: "Find the day when the count is about twice the {a} fronds of day 0. Then check that it doubles again after the same number of days."
        },
        explanation: "On day 0 there were {a} fronds and on day {dRight} there were {b}, about twice as many. The count doubles again every {dRight} days, so each doubling adds more fronds than the one before."},
      {id: "perday", title: "New fronds per day", setup: {part: 1},
        question: "For this pond, rmax is about {r} per day. Use dN/dt = rmax N. If nothing limited the duckweed, about how many new fronds a day would the pond add when it had {N} fronds?",
        choices: [["right", "{pRight} new fronds a day", null], ["total", "{pTotal} new fronds a day", "total"], ["divide", "{pDivide} new fronds a day", "divide"],
          ["double", "{pDouble} new fronds a day", "double"]],
        feedback: {
          total: "That is the whole count on the next day. dN/dt is only the new fronds: rmax × N.",
          divide: "Multiply rmax by N. Do not divide.",
          double: "The count doubles in {T} days, not in one day. Use dN/dt = rmax × N."
        },
        explanation: "dN/dt = rmax × N = {r} × {N} ≈ {pRight} new fronds a day. The more fronds there are, the more new fronds a day."},
      {id: "hemo", title: "Hemocytometer count", setup: {part: 2},
        question: "At hour {h}, a drop from the 2% sugar flask was diluted 1 in {dil} and counted on a hemocytometer. Its 5 squares held {sq} = {cells} cells. Use millions of cells per mL = (cells ÷ 5) × dilution × 0.25. How many millions of cells per mL were in the flask?",
        choices: [["right", "{hRight} million cells per mL", null], ["nofive", "{hNoFive} million cells per mL", "nofive"], ["nodil", "{hNoDil} million cells per mL", "nodil"],
          ["noq", "{hNoQ} million cells per mL", "noq"]],
        feedback: {
          nofive: "Divide the {cells} cells by 5 first: the rule uses the cells in one square.",
          nodil: "The drop was diluted 1 in {dil}, so multiply by {dil} too.",
          noq: "Multiply by 0.25 too: one square holds 0.000004 mL, so each cell in a square stands for 0.25 million cells per mL."
        },
        explanation: "{cells} ÷ 5 = {per} cells per square, and {per} × {dil} × 0.25 = {hRight} million cells per mL. The table at hour {h} shows the same count."},
      {id: "over", title: "Above carrying capacity", setup: {part: 3},
        question: "Suppose a mild winter lets the herd reach {oN} deer, above its K of {K}. With rmax = {oR} per year, use dN/dt = rmax N(K − N)/K. What is dN/dt?",
        choices: [["right", "{oRight} deer per year", null], ["positive", "{oPos} deer per year", "positive"], ["expo", "{oExpo} deer per year", "expo"], ["zero", "0 deer per year", "zero"]],
        feedback: {
          positive: "Check the sign: when N is above K, K − N is negative.",
          expo: "That is rmax N, exponential growth. Multiply by (K − N)/K = {f} too.",
          zero: "dN/dt is 0 only when N equals K. Above K it is negative."
        },
        explanation: "(K − N)/K = ({K} − {oN})/{K} = {f}, so dN/dt = {oR} × {oN} × ({f}) ≈ {oRight} deer per year. The herd shrinks back toward K."},
      {id: "wolves", title: "Wolves", setup: {part: 4},
        question: "Wolves reach all three islands. In one year they kill {wa}% of the deer on Island A, {wb}% on Island B and {wc}% on Island C. What kind of factor are the wolves?",
        choices: [["right", "Density-dependent: they take a larger share where deer are crowded", null],
          ["indep", "Density-independent: they kill deer on every island", "indep"],
          ["abiotic", "Density-independent: wolves are an abiotic factor", "abiotic"],
          ["none", "Not a limiting factor: wolves only catch weak deer", "none"]],
        feedback: {
          indep: "They kill deer on every island, but their share rises with crowding. Compare the percents.",
          abiotic: "Wolves are living things, a biotic factor, and their share rises with crowding.",
          none: "Any cause of death can limit a population. The wolves' share rises with crowding."
        },
        explanation: "The wolves' share rises from {wa}% to {wc}% as the deer get more crowded. Wolves find prey more often where it is common, so predation is density-dependent."}
    ]
  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="population-growth-lab"]');
  if (root) root.addEventListener("zsa-pop:request-data", event => event.detail.receive(api));
}());
