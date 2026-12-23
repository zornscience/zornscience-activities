(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish AP® Biology lessons 7.4 and 7.5 and the
  // Statistics lesson on chi-square: equilibrio de Hardy-Weinberg, frecuencia alélica, frecuencia genotípica, acervo
  // génico, homocigoto, heterocigoto, dominancia incompleta, apareamiento aleatorio y no aleatorio, deriva génica,
  // flujo génico, selección natural, prueba de chi cuadrada, grados de libertad, valor crítico, hipótesis nula,
  // cuadrante, escarabajo, charola, pradera, malla, banco de palabras, afirmación, evidencia y razonamiento. New terms
  // (autopolinización, plántula, sobre de semillas, bolsa de malla, plantas fundadoras, Pradera X, parcela, barra de
  // conteo) are in SPANISH_TERMS.md with their sources. Symbols stay as written (p, q, RR, RW, WW, χ², df, o, e).
  // Numbers keep the decimal point and have no thousands comma (1000 plántulas).
  const es = {
    // Page, header, dialogs and the run bar (as in the other labs)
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
    "Check": "Comprobar",
    "Pick one answer.": "Elige una respuesta.",
    "Step 2 opens when step 1 is right.": "El paso 2 se abre cuando el paso 1 esté correcto.",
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
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",
    "Correct.": "Correcto.",
    "Not yet.": "Todavía no.",

    // Page, header and dialogs
    "Hardy-Weinberg Lab": "Laboratorio de Hardy-Weinberg",
    "Count flowers in Meadow X, watch a garden reach equilibrium, break one condition at a time and test three fields with chi-square.":
      "Cuenta flores en la Pradera X, observa cómo un jardín llega al equilibrio, rompe una condición a la vez y pon a prueba tres campos con chi cuadrada.",
    "Part 1: Count a patch of red, pink and white flowers, find p by counting alleles, and predict the number of pink plants.":
      "Parte 1: Cuenta una parcela de flores rojas, rosas y blancas, encuentra p contando alelos y predice el número de plantas rosas.",
    "Part 2: Start a garden with red and white plants only, let bees pollinate at random and watch the genotypes over five generations.":
      "Parte 2: Empieza un jardín solo con plantas rojas y blancas, deja que las abejas polinicen al azar y observa los genotipos durante cinco generaciones.",
    "Part 3: Break one Hardy-Weinberg condition at a time (population size, selection, gene flow, random mating) and graph p over 30 generations.":
      "Parte 3: Rompe una condición de Hardy-Weinberg a la vez (tamaño de la población, selección, flujo génico, apareamiento aleatorio) y grafica p durante 30 generaciones.",
    "Part 4: Count three fields grown from one seed packet and test them with chi-square.":
      "Parte 4: Cuenta tres campos sembrados con un mismo sobre de semillas y ponlos a prueba con chi cuadrada.",
    "Part 5: Build a claim, evidence and reasoning about whether Field B is in equilibrium.":
      "Parte 5: Arma una afirmación, evidencia y razonamiento sobre si el Campo B está en equilibrio.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same meadow, garden and fields.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu maestro abrir la misma pradera, el mismo jardín y los mismos campos.",
    "One gene sets flower color, with two alleles, R and W, and incomplete dominance: RR plants are red, RW plants are pink and WW plants are white, so every plant's color shows its genotype. p is the frequency of R and q is the frequency of W.":
      "Un gen determina el color de la flor, con dos alelos, R y W, y dominancia incompleta: las plantas RR son rojas, las RW son rosas y las WW son blancas, así que el color de cada planta muestra su genotipo. p es la frecuencia de R y q es la frecuencia de W.",
    "Each plant in a patch or a field gets two alleles drawn at random from its gene pool, so counts sit near p², 2pq and q² with real sampling scatter. Each garden generation has 1000 seedlings; each flower in the tray stands for 10 of them.":
      "Cada planta de una parcela o de un campo recibe dos alelos tomados al azar de su acervo génico, así que los conteos quedan cerca de p², 2pq y q² con la variación real de un muestreo. Cada generación del jardín tiene 1000 plántulas; cada flor de la charola representa 10 de ellas.",
    "In the simulator a small population draws its alleles at random each generation, so p drifts. Selection, gene flow and self-pollination are worked for a very large population, with no chance in them. White plants leave half as many seeds under beetles, 10% of the alleles come from the red field each generation, and half of the seeds come from self-pollination.":
      "En el simulador, una población pequeña toma sus alelos al azar en cada generación, así que p cambia por deriva. La selección, el flujo génico y la autopolinización se calculan para una población muy grande, sin azar. Con los escarabajos, las plantas blancas dejan la mitad de semillas; en cada generación el 10% de los alelos viene del campo rojo, y la mitad de las semillas viene de autopolinización.",
    "The chi-square test uses the seed packet's p for the expected counts, so there are 3 − 1 = 2 degrees of freedom and the critical value at p = 0.05 is 5.99.":
      "La prueba de chi cuadrada usa la p del sobre de semillas para los conteos esperados, así que hay 3 − 1 = 2 grados de libertad y el valor crítico con p = 0.05 es 5.99.",
    "Each run comes from a run number (a seed), so the same run number always gives the same meadow, garden and fields.":
      "Cada ensayo sale de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da la misma pradera, el mismo jardín y los mismos campos.",

    // Names used on every bench
    "red": "roja",
    "pink": "rosa",
    "white": "blanca",
    "North patch": "Parcela norte",
    "South patch": "Parcela sur",
    "East patch": "Parcela este",
    "Field A": "Campo A",
    "Field B": "Campo B",
    "Field C": "Campo C",
    "No condition broken": "Ninguna condición rota",
    "Small population": "Población pequeña",
    "Beetles eat white flowers": "Los escarabajos se comen las flores blancas",
    "Pollen from an all-red field": "Polen de un campo todo rojo",
    "Self-pollination": "Autopolinización",

    // Run bar and parts
    "Every run has its own Meadow X, seed packet and fields.": "Cada ensayo tiene su propia Pradera X, su propio sobre de semillas y sus propios campos.",
    "A new run gives a new Meadow X, seed packet and fields, and clears your counts and answers. Start a new run?":
      "Un ensayo nuevo trae una Pradera X, un sobre de semillas y unos campos nuevos, y borra tus conteos y respuestas. ¿Empezar un ensayo nuevo?",
    "Slow motion is on: counts, generations and simulations play at one fifth of their speed.":
      "La cámara lenta está activada: los conteos, las generaciones y las simulaciones se reproducen a la quinta parte de su velocidad.",
    "New run. Meadow X, the seed packet and the fields are new, and your counts and answers are cleared.":
      "Ensayo nuevo. La Pradera X, el sobre de semillas y los campos son nuevos, y se borraron tus conteos y respuestas.",
    "Meadow": "Pradera",
    "Garden": "Jardín",
    "Break it": "Rómpelo",
    "Chi-square": "Chi cuadrada",

    // The meadow bench
    "Meadow X: the {patch} inside a quadrat, 20 rows of 20 plants. Red flowers are RR, pink flowers are RW and white flowers are WW.":
      "Pradera X: la {patch} dentro de un cuadrante, 20 filas de 20 plantas. Las flores rojas son RR, las rosas son RW y las blancas son WW.",
    "Counted: {r} red (RR), {p} pink (RW) and {w} white (WW).": "Contadas: {r} rojas (RR), {p} rosas (RW) y {w} blancas (WW).",
    "400 plants": "400 plantas",
    "Map of Meadow X": "Mapa de la Pradera X",
    "Counting. The survey bar adds each row of the quadrat to the tallies.":
      "Contando. La barra de conteo suma cada fila del cuadrante a los contadores.",
    "Counted the {patch}: {r} red (RR), {p} pink (RW) and {w} white (WW).":
      "Se contó la {patch}: {r} rojas (RR), {p} rosas (RW) y {w} blancas (WW).",
    "{patch} on the bench.": "{patch} en la mesa.",
    "Patch": "Parcela",
    "Counting": "Contando",
    "Counted": "Ya se contó",
    "Count this patch": "Contar esta parcela",
    "Not counted yet. Count this patch to fill the tallies.": "Todavía no se cuenta. Cuenta esta parcela para llenar los contadores.",
    "Patch counts": "Conteos de las parcelas",
    "Red (RR)": "Rojas (RR)",
    "Pink (RW)": "Rosas (RW)",
    "White (WW)": "Blancas (WW)",
    "Total": "Total",
    "No patches counted yet.": "Todavía no hay parcelas contadas.",
    "The p column fills in when step 1 of part 1 is right.": "La columna p se llena cuando el paso 1 de la parte 1 esté correcto.",
    "Number of plants": "Número de plantas",
    "Observed (solid)": "Observado (sólido)",
    "Expected (striped)": "Esperado (rayado)",
    "No bars yet. Count the north patch to draw them.": "Todavía no hay barras. Cuenta la parcela norte para dibujarlas.",
    "The north patch's counts. The expected bars appear when step 2 of part 1 is right.":
      "Los conteos de la parcela norte. Las barras de lo esperado aparecen cuando el paso 2 de la parte 1 esté correcto.",
    "The north patch: observed {r}, {p} and {w}; expected {er}, {ep} and {ew} from p = {pv}. Observed and expected are close.":
      "La parcela norte: observado {r}, {p} y {w}; esperado {er}, {ep} y {ew} con p = {pv}. Lo observado y lo esperado están cerca.",
    "Graph: the north patch, observed and expected": "Gráfica: la parcela norte, observado y esperado",

    // The garden bench
    "The garden, generation {n}: {r} red (RR), {p} pink (RW) and {w} white (WW) plants. The jar holds the gene pool: p = {pv}.":
      "El jardín, generación {n}: {r} plantas rojas (RR), {p} rosas (RW) y {w} blancas (WW). El frasco contiene el acervo génico: p = {pv}.",
    "Gene pool": "Acervo génico",
    "Each flower is 1 of the 100 founders.": "Cada flor es 1 de las 100 plantas fundadoras.",
    "Each flower stands for 10 of the 1000 seedlings.": "Cada flor representa 10 de las 1000 plántulas.",
    "Bees are carrying pollen at random. Each seedling gets two alleles drawn from the gene pool.":
      "Las abejas llevan el polen al azar. Cada plántula recibe dos alelos tomados del acervo génico.",
    "Generation {n}: {r} red (RR), {p} pink (RW) and {w} white (WW) seedlings, p = {pv}.":
      "Generación {n}: {r} plántulas rojas (RR), {p} rosas (RW) y {w} blancas (WW), p = {pv}.",
    "Founders: {r} red (RR) and {w} white (WW) plants.": "Plantas fundadoras: {r} rojas (RR) y {w} blancas (WW).",
    "Red founders out of 100 (the rest are white)": "Plantas fundadoras rojas de 100 (las demás son blancas)",
    "{r} red founders": "{r} plantas fundadoras rojas",
    "Pollinating": "Polinizando",
    "Make the next generation": "Hacer la siguiente generación",
    "Back to the founders": "Volver a las plantas fundadoras",
    "Garden generations": "Generaciones del jardín",
    "Garden generations ({r} red founders)": "Generaciones del jardín ({r} plantas fundadoras rojas)",
    "Generation": "Generación",
    "Pink share": "Fracción de rosas",
    "Graph: genotype shares by generation": "Gráfica: fracción de cada genotipo por generación",
    "Only the founders so far: {r}% red and {w}% white, no pink. Make generations to fill the graph.":
      "Por ahora solo están las plantas fundadoras: {r}% rojas y {w}% blancas, ninguna rosa. Haz generaciones para llenar la gráfica.",
    "Generations 0 to {n}. After one generation of random pollination the shares are near p², 2pq and q² ({a}, {b} and {c}) and stay there, and p stays near {pv}.":
      "Generaciones 0 a {n}. Después de una generación de polinización al azar, las fracciones quedan cerca de p², 2pq y q² ({a}, {b} y {c}) y se mantienen ahí, y p se mantiene cerca de {pv}.",
    "Share of plants": "Fracción de plantas",
    "Garden generation {n}": "Generación {n} del jardín",
    "pink share": "fracción de rosas",

    // The simulator
    "p, the R allele's frequency": "p, la frecuencia del alelo R",
    "Small population: 5 populations of {n} plants each, starting at p = 0.500.":
      "Población pequeña: 5 poblaciones de {n} plantas cada una, que empiezan en p = 0.500.",
    "{condition}: one very large population, starting at p = 0.500.": "{condition}: una población muy grande, que empieza en p = 0.500.",
    "After 30 generations p is {list}.": "Después de 30 generaciones, p es {list}.",
    "After 30 generations p is {pv} and the pink share is {h}.": "Después de 30 generaciones, p es {pv} y la fracción de rosas es {h}.",
    "{n} plants (50 drawn)": "{n} plantas (se dibujan 50)",
    "{n} plants": "{n} plantas",
    "Chance decides which plants leave seeds.": "El azar decide qué plantas dejan semillas.",
    "White (WW) plants leave half as many seeds.": "Las plantas blancas (WW) dejan la mitad de semillas.",
    "Neighbor field: all red": "Campo vecino: todo rojo",
    "Our field": "Nuestro campo",
    "Each generation 10% of the alleles come from the red field.": "En cada generación, el 10% de los alelos viene del campo rojo.",
    "Mesh bags keep the bees out.": "Las bolsas de malla no dejan entrar a las abejas.",
    "Half of the seeds come from a flower pollinating itself.": "La mitad de las semillas viene de una flor que se poliniza a sí misma.",
    "A very large population, random mating, no selection, no gene flow, no mutation.":
      "Una población muy grande, apareamiento aleatorio, sin selección, sin flujo génico, sin mutación.",
    "p and the pink share": "p y la fracción de rosas",
    "Pop. {n}": "Pob. {n}",
    "p (R allele)": "p (alelo R)",
    "Pink (RW) share": "Fracción de rosas (RW)",
    "Running 30 generations. Watch the graph.": "Corriendo 30 generaciones. Observa la gráfica.",
    "Done: {summary}": "Listo: {summary}",
    "Condition to break": "Condición que se rompe",
    "Plants in each population": "Plantas en cada población",
    "Running": "Corriendo",
    "Run again": "Correr otra vez",
    "Run 30 generations": "Correr 30 generaciones",
    "Simulation results": "Resultados de la simulación",
    "Simulation results after 30 generations (start: p = 0.500, pink share 0.500)":
      "Resultados de la simulación después de 30 generaciones (inicio: p = 0.500, fracción de rosas 0.500)",
    "Condition": "Condición",
    "Plants": "Plantas",
    "p at generation 30": "p en la generación 30",
    "Pink share at generation 30": "Fracción de rosas en la generación 30",
    "No runs yet.": "Todavía no hay corridas.",
    "very many": "muchísimas",

    // The field bench
    "Open to bees": "Abierto a las abejas",
    "Flowers under mesh bags": "Flores cubiertas con bolsas de malla",
    "Grown by a neighbor": "Sembrado por un vecino",
    "{field}, grown from the seed packet (p = {pk}): {sign}. 200 seedlings in 10 rows of 20.":
      "{field}, sembrado con el sobre de semillas (p = {pk}): {sign}. 200 plántulas en 10 filas de 20.",
    "Seed packet": "Sobre de semillas",
    "Counting. The survey bar adds each row of the field to the tallies.":
      "Contando. La barra de conteo suma cada fila del campo a los contadores.",
    "Counted {field}: {r} red (RR), {p} pink (RW) and {w} white (WW).": "Se contó el {field}: {r} rojas (RR), {p} rosas (RW) y {w} blancas (WW).",
    "{field} on the bench.": "{field} en la mesa.",
    "Field": "Campo",
    "Count this field": "Contar este campo",
    "Not counted yet. Count this field to fill the tallies.": "Todavía no se cuenta. Cuenta este campo para llenar los contadores.",
    "Chi-square table": "Tabla de chi cuadrada",
    "Chi-square table: {field}": "Tabla de chi cuadrada: {field}",
    "Genotype": "Genotipo",
    "Observed, o": "Observado, o",
    "Expected, e": "Esperado, e",
    "Count this field to fill the table.": "Cuenta este campo para llenar la tabla.",
    "The expected column fills in when step 1 of part 4 is right, and the last column when that field's χ² step is right.":
      "La columna de lo esperado se llena cuando el paso 1 de la parte 4 esté correcto, y la última columna cuando el paso de χ² de ese campo esté correcto.",
    "Field C has no χ² step on this page, so its last column stays empty. Work out its χ² yourself from o and e.":
      "El campo C no tiene un paso de χ² en esta página, así que su última columna queda vacía. Calcula su χ² tú a partir de o y e.",
    "Chi-square critical values": "Valores críticos de chi cuadrada",
    "Chi-square critical values (p = 0.05)": "Valores críticos de chi cuadrada (p = 0.05)",
    "Degrees of freedom": "Grados de libertad",
    "Critical value": "Valor crítico",
    "No bars yet. Count this field to draw them.": "Todavía no hay barras. Cuenta este campo para dibujarlas.",
    "{field}'s counts. The expected bars appear when step 1 of part 4 is right.":
      "Los conteos del {field}. Las barras de lo esperado aparecen cuando el paso 1 de la parte 4 esté correcto.",
    "{field}: observed {r}, {p} and {w}; expected {er}, {ep} and {ew} from the packet's p = {pk}.":
      "{field}: observado {r}, {p} y {w}; esperado {er}, {ep} y {ew} con la p del sobre, p = {pk}.",
    "Graph: {field}, observed and expected": "Gráfica: {field}, observado y esperado",
    "Field bench": "Mesa del campo",
    "Simulator": "Simulador",
    "Garden bench": "Mesa del jardín",
    "Meadow bench": "Mesa de la pradera",

    // Part 1
    "Right. Each RR plant has two R alleles and each RW plant has one: p = (2 × {r} + {p}) ÷ (2 × 400) = {value}.":
      "Correcto. Cada planta RR tiene dos alelos R y cada planta RW tiene uno: p = (2 × {r} + {p}) ÷ (2 × 400) = {value}.",
    "That is the share of red plants, p². Count alleles: each RR plant has two R alleles and each RW plant has one.":
      "Esa es la fracción de plantas rojas, p². Cuenta alelos: cada planta RR tiene dos alelos R y cada planta RW tiene uno.",
    "There are 2 × 400 = 800 alleles in 400 plants. Divide by 800, not 400.":
      "Hay 2 × 400 = 800 alelos en 400 plantas. Divide entre 800, no entre 400.",
    "That counts plants with at least one R. Count alleles: RR plants have two R alleles, RW plants have one.":
      "Eso cuenta las plantas con al menos un R. Cuenta alelos: las plantas RR tienen dos alelos R y las RW tienen uno.",
    "Right. Expected pink plants = 2pq × N = 2({pv})({qv}) × 400 = {value}. The patch has {obs}: close.":
      "Correcto. Plantas rosas esperadas = 2pq × N = 2({pv})({qv}) × 400 = {value}. La parcela tiene {obs}: están cerca.",
    "Heterozygotes can get R from either parent, so their frequency is 2pq, not pq.":
      "Los heterocigotos pueden recibir R de cualquiera de los dos progenitores, así que su frecuencia es 2pq, no pq.",
    "That is the expected frequency, 2pq. Multiply by the 400 plants to get a number of plants.":
      "Esa es la frecuencia esperada, 2pq. Multiplícala por las 400 plantas para obtener un número de plantas.",
    "That is p² + 2pq, every plant with an R allele. Pink plants are only the RW ones: 2pq.":
      "Eso es p² + 2pq, todas las plantas con un alelo R. Las plantas rosas son solo las RW: 2pq.",
    "Right. The three patches come from one gene pool, so p is nearly the same. Each sample of 400 differs a little by chance.":
      "Correcto. Las tres parcelas vienen de un mismo acervo génico, así que p es casi igual. Cada muestra de 400 varía un poco por azar.",
    "Look at the p column: the patches are close but not exactly the same. Random samples differ a little.":
      "Mira la columna p: las parcelas están cerca, pero no son exactamente iguales. Las muestras al azar varían un poco.",
    "Look at the p column: the patches are close to each other, not far apart.":
      "Mira la columna p: las parcelas están cerca unas de otras, no muy separadas.",
    "Small differences between samples are chance, not evolution. All three patches are close.":
      "Las diferencias pequeñas entre muestras son azar, no evolución. Las tres parcelas están cerca.",
    "Meadow X has one flower-color gene with two alleles. R makes red and W makes white, and neither is dominant, so every plant's color shows its genotype: red RR, pink RW, white WW.":
      "La Pradera X tiene un gen del color de la flor con dos alelos. R da el rojo y W da el blanco, y ninguno es dominante, así que el color de cada planta muestra su genotipo: roja RR, rosa RW, blanca WW.",
    "p is the frequency of R and q is the frequency of W, so p + q = 1. Count the north patch for steps 1 and 2.":
      "p es la frecuencia de R y q es la frecuencia de W, así que p + q = 1. Cuenta la parcela norte para los pasos 1 y 2.",
    "Show the north patch": "Mostrar la parcela norte",
    "Count the north patch to open steps 1 and 2.": "Cuenta la parcela norte para abrir los pasos 1 y 2.",
    "Step 1. What is p, the frequency of the R allele in the north patch?": "Paso 1. ¿Cuánto vale p, la frecuencia del alelo R en la parcela norte?",
    "Step 2. q = 1 − p = {q}. If the meadow is in Hardy-Weinberg equilibrium, how many of the 400 plants should be pink (RW)?":
      "Paso 2. q = 1 − p = {q}. Si la pradera está en equilibrio de Hardy-Weinberg, ¿cuántas de las 400 plantas deberían ser rosas (RW)?",
    "Compare three patches": "Compara tres parcelas",
    "Count the south and east patches too. All three are samples of the same meadow.":
      "Cuenta también las parcelas sur y este. Las tres son muestras de la misma pradera.",
    "Patches counted: {n} of 3.": "Parcelas contadas: {n} de 3.",
    "Step 3. Compare p for the three patches. Which is true?": "Paso 3. Compara p en las tres parcelas. ¿Qué es cierto?",
    "p is nearly the same in all three; the samples differ a little by chance": "p es casi igual en las tres; las muestras varían un poco por azar",
    "p is exactly the same in all three": "p es exactamente igual en las tres",
    "p is very different in each patch": "p es muy diferente en cada parcela",
    "the patches with different p are evolving": "las parcelas con p diferente están evolucionando",
    "Allele frequencies come from counting alleles, and p², 2pq and q² predict the genotypes. Next, see how a population gets to those shares.":
      "Las frecuencias alélicas salen de contar alelos, y p², 2pq y q² predicen los genotipos. Ahora ve cómo una población llega a esas fracciones.",

    // Part 2
    "Right. 30 red founders have 60 R alleles out of 200: p = 60 ÷ 200 = 0.300.":
      "Correcto. 30 plantas fundadoras rojas tienen 60 alelos R de 200: p = 60 ÷ 200 = 0.300.",
    "Each RR founder carries two R alleles. 30 RR plants have 60 R alleles out of 200.":
      "Cada planta fundadora RR lleva dos alelos R. 30 plantas RR tienen 60 alelos R de 200.",
    "That is q, the W allele's frequency. p is the R allele's frequency.": "Esa es q, la frecuencia del alelo W. p es la frecuencia del alelo R.",
    "Only some founders are red. Count their R alleles: 60 out of 200.": "Solo algunas de las plantas fundadoras son rojas. Cuenta sus alelos R: hay 60 de 200.",
    "Right. With random pollination a seedling is RW if it gets R from one parent and W from the other: 2pq = 2(0.3)(0.7) = 0.42. The tray shows {obs}.":
      "Correcto. Con polinización al azar, una plántula es RW si recibe R de un progenitor y W del otro: 2pq = 2(0.3)(0.7) = 0.42. La charola muestra {obs}.",
    "Right. With random pollination a seedling is RW if it gets R from one parent and W from the other: 2pq = 2(0.3)(0.7) = 0.42. Make the first generation and compare the tray.":
      "Correcto. Con polinización al azar, una plántula es RW si recibe R de un progenitor y W del otro: 2pq = 2(0.3)(0.7) = 0.42. Produce la primera generación y compara con lo que muestra la charola.",
    "The founders have no pink plants, but their seedlings can: an R from a red parent and a W from a white parent make RW.":
      "Las plantas fundadoras no tienen plantas rosas, pero sus plántulas sí pueden: un alelo R de un progenitor rojo y un alelo W de un progenitor blanco dan una plántula RW.",
    "A seedling can get R from either parent, so the RW frequency is 2pq, not pq.":
      "Una plántula puede recibir el alelo R de cualquiera de sus dos progenitores, así que la frecuencia de RW es 2pq, no pq.",
    "0.50 would need p = 0.5. Here p = 0.3, so 2pq = 0.42.": "Para obtener 0.50 se necesitaría que p = 0.5. Aquí p = 0.3, así que 2pq = 0.42.",
    "Right. With a large, randomly mating population and nothing else acting, p stays near 0.300 and the genotypes stay near p², 2pq and q² after the first generation: Hardy-Weinberg equilibrium.":
      "Correcto. Con una población grande, apareamiento aleatorio y ningún otro factor que actúe, p se mantiene cerca de 0.300 y los genotipos siguen cerca de p², 2pq y q² después de la primera generación: equilibrio de Hardy-Weinberg.",
    "Look at the table: the pink share stays near 0.42 after generation 1. It does not keep rising.":
      "Mira la tabla: la fracción de rosas se mantiene cerca de 0.42 después de la generación 1. No sigue subiendo.",
    "Look at the p column: p stays near 0.300. Random mating does not push it to 0.5.":
      "Mira la columna p: p se mantiene cerca de 0.300. El apareamiento aleatorio no la acerca a 0.5.",
    "Look at the table: red plants stay at about 9% of the population. Nothing removes them.":
      "Mira la tabla: las plantas rojas se mantienen en alrededor del 9% de la población. Nada las elimina.",
    "The garden starts with 100 founders: some red (RR) and the rest white (WW). There are no pink plants. Bees then carry pollen at random, so every seedling gets two alleles drawn from the parents' gene pool.":
      "El jardín empieza con 100 plantas fundadoras: algunas rojas (RR) y las demás blancas (WW). No hay plantas rosas. Luego las abejas llevan el polen al azar, así que cada plántula recibe dos alelos tomados del acervo génico de los progenitores.",
    "Use 30 red founders for the steps. Make five generations to finish the part.":
      "Usa 30 plantas fundadoras rojas para los pasos. Haz cinco generaciones para terminar la parte.",
    "Set 30 red founders": "Poner 30 plantas fundadoras rojas",
    "30 red (RR) founders": "30 plantas fundadoras rojas (RR)",
    "70 white (WW) founders": "70 plantas fundadoras blancas (WW)",
    "0 pink (RW) founders": "0 plantas fundadoras rosas (RW)",
    "Step 1. What is p, the R allele's frequency, among the 100 founders?": "Paso 1. ¿Cuánto vale p, la frecuencia del alelo R, entre las 100 plantas fundadoras?",
    "Step 2. Predict: what share of the first generation of seedlings will be pink (RW)?":
      "Paso 2. Predice: ¿qué fracción de la primera generación de plántulas será rosa (RW)?",
    "Generations made with 30 red founders: {n} of 5.": "Generaciones hechas con 30 plantas fundadoras rojas: {n} de 5.",
    "Make all five generations with 30 red founders to open step 3.": "Haz las cinco generaciones con 30 plantas fundadoras rojas para abrir el paso 3.",
    "Step 3. Look at generations 1 to 5. What happens after the first generation?": "Paso 3. Mira las generaciones 1 a 5. ¿Qué pasa después de la primera generación?",
    "p and the genotype shares stay about the same": "p y las fracciones de los genotipos se mantienen casi iguales",
    "the pink share keeps rising until every plant is pink": "la fracción de rosas sigue subiendo hasta que todas las plantas son rosas",
    "p moves toward 0.5": "p se mueve hacia 0.5",
    "the red plants disappear": "las plantas rojas desaparecen",
    "One generation of random mating sets the genotypes to p², 2pq and q², and then nothing changes. Next, break one condition at a time and watch what changes.":
      "Una generación de apareamiento aleatorio pone los genotipos en p², 2pq y q², y luego nada cambia. Ahora rompe una condición a la vez y observa qué cambia.",

    // Part 3
    "Right. With only 10 plants, chance in who leaves seeds moves p a lot each generation, so the five populations spread far apart: genetic drift.":
      "Correcto. Con solo 10 plantas, el azar en quién deja semillas mueve mucho a p en cada generación, así que las cinco poblaciones se separan mucho: deriva génica.",
    "Compare the end values in the table: the populations of 10 spread out more than the populations of 50.":
      "Compara los valores finales en la tabla: las poblaciones de 10 se separan más que las poblaciones de 50.",
    "Compare the end values in the table: the populations of 500 stay closest to 0.500.":
      "Compara los valores finales en la tabla: las poblaciones de 500 se quedan más cerca de 0.500.",
    "Compare the end values in the table: the smaller the population, the more p spreads.":
      "Compara los valores finales en la tabla: mientras más pequeña es la población, más se separa p.",
    "Right. {n} of your 5 populations of 10 plants ended with p = 0 or p = 1: one allele was lost by chance alone. Drift can lose alleles, even useful ones.":
      "Correcto. {n} de tus 5 poblaciones de 10 plantas terminaron con p = 0 o p = 1: un alelo se perdió solo por azar. La deriva puede hacer que se pierdan alelos, incluso los útiles.",
    "Count the populations of 10 whose p ended at 0.000 or 1.000 in the table.":
      "Cuenta en la tabla las poblaciones de 10 cuya p terminó en 0.000 o en 1.000.",
    "Right. White plants leave fewer seeds, so fewer W alleles reach each generation and p rises steadily, from 0.500 to {pv}: natural selection.":
      "Correcto. Las plantas blancas dejan menos semillas, así que llegan menos alelos W a cada generación y p sube de forma constante, de 0.500 a {pv}: selección natural.",
    "Look at the graph again: p goes up. White plants lose, so W gets rarer and R more common.":
      "Vuelve a mirar la gráfica: p sube. Las plantas blancas pierden, así que W se vuelve más rara y R más común.",
    "Selection pushes in one direction every generation. The line rises smoothly; it does not wander.":
      "La selección empuja en una sola dirección en cada generación. La línea sube de forma suave; no va de un lado a otro.",
    "Look at the graph again: p does not stay at 0.500.": "Vuelve a mirar la gráfica: p no se queda en 0.500.",
    "Right. Every generation some plants come from the all-red field, so p moves toward that field's p of 1: from 0.500 to {pv}. Gene flow makes populations more alike.":
      "Correcto. En cada generación llegan algunas plantas del campo todo rojo, así que p se mueve hacia la p de ese campo, que es 1: de 0.500 a {pv}. El flujo génico hace que las poblaciones se parezcan más.",
    "The plants that arrive are all red, so they bring R alleles. p rises toward 1.":
      "Las plantas que llegan son todas rojas, así que traen alelos R. p sube hacia 1.",
    "Gene flow pushes in one direction, toward the other field's p. The line rises smoothly.":
      "El flujo génico empuja en una sola dirección, hacia la p del otro campo. La línea sube de forma suave.",
    "Right. p stays at 0.500, but the pink share falls from 0.500 to {h}. A flower pollinating itself makes more homozygotes: nonrandom mating changes genotype frequencies without changing allele frequencies.":
      "Correcto. p se queda en 0.500, pero la fracción de rosas baja de 0.500 a {h}. Una flor que se poliniza a sí misma produce más homocigotos: el apareamiento no aleatorio cambia las frecuencias genotípicas sin cambiar las frecuencias alélicas.",
    "Look at the purple line: p stays at 0.500. Self-pollination does not add or remove alleles.":
      "Mira la línea morada: p se queda en 0.500. La autopolinización no agrega ni quita alelos.",
    "Look at the pink dashed line: the pink share falls.": "Mira la línea rosa discontinua: la fracción de rosas baja.",
    "Look at the pink dashed line: the pink share falls, not rises. An RW plant that pollinates itself has only half pink offspring.":
      "Mira la línea rosa discontinua: la fracción de rosas baja, no sube. Una planta RW que se poliniza a sí misma tiene solo la mitad de descendientes rosas.",
    "Hardy-Weinberg equilibrium needs five conditions: a very large population, no gene flow, no mutation, random mating and no natural selection. Break one at a time and watch p over 30 generations.":
      "El equilibrio de Hardy-Weinberg necesita cinco condiciones: una población muy grande, sin flujo génico, sin mutación, apareamiento aleatorio y sin selección natural. Rompe una a la vez y observa p durante 30 generaciones.",
    "Every run starts at p = 0.500 with the genotypes at p², 2pq and q².": "Cada corrida empieza en p = 0.500 con los genotipos en p², 2pq y q².",
    "A small population": "Una población pequeña",
    "Choose Small population and run 30 generations with 10, 50 and 500 plants.":
      "Elige Población pequeña y corre 30 generaciones con 10, 50 y 500 plantas.",
    "Population sizes run: {n} of 3.": "Tamaños de población corridos: {n} de 3.",
    "Step 1. Which population size made p spread out the most?": "Paso 1. ¿Con qué tamaño de población se separó más p?",
    "10 plants": "10 plantas",
    "50 plants": "50 plantas",
    "500 plants": "500 plantas",
    "They all spread the same": "Todas se separaron igual",
    "Step 2. How many of your 5 populations of 10 plants lost an allele (ended at p = 0.000 or 1.000)?":
      "Paso 2. ¿Cuántas de tus 5 poblaciones de 10 plantas perdieron un alelo (terminaron en p = 0.000 o en 1.000)?",
    "Selection, gene flow and self-pollination": "Selección, flujo génico y autopolinización",
    "Run the other three conditions: beetles that eat white flowers, pollen from an all-red field and self-pollination. Each is one very large population, so chance plays no part.":
      "Corre las otras tres condiciones: escarabajos que se comen las flores blancas, polen de un campo todo rojo y autopolinización. Cada una es una sola población muy grande, así que el azar no participa.",
    "Step 3. Beetles eat white flowers. What happened to p?": "Paso 3. Los escarabajos se comen las flores blancas. ¿Qué le pasó a p?",
    "It rose steadily toward 1": "Subió de forma constante hacia 1",
    "It fell toward 0": "Bajó hacia 0",
    "It wandered up and down at random": "Subió y bajó al azar",
    "It stayed at 0.500": "Se quedó en 0.500",
    "Run the beetles condition to open step 3.": "Corre la condición de los escarabajos para abrir el paso 3.",
    "Step 4. Pollen and seeds arrive from an all-red field. What happened to p?": "Paso 4. Llegan polen y semillas de un campo todo rojo. ¿Qué le pasó a p?",
    "It moved toward the red field's p of 1": "Se movió hacia la p del campo rojo, que es 1",
    "It moved away from the red field, toward 0": "Se alejó del campo rojo, hacia 0",
    "Run Pollen from an all-red field to open step 4.": "Corre Polen de un campo todo rojo para abrir el paso 4.",
    "Step 5. Half of the seeds come from self-pollination. What changed?": "Paso 5. La mitad de las semillas viene de autopolinización. ¿Qué cambió?",
    "p stayed the same, but the pink share fell": "p se quedó igual, pero la fracción de rosas bajó",
    "p fell, and the pink share stayed the same": "p bajó, y la fracción de rosas se quedó igual",
    "Neither p nor the pink share changed": "Ni p ni la fracción de rosas cambiaron",
    "The pink share rose": "La fracción de rosas subió",
    "Run Self-pollination to open step 5.": "Corre Autopolinización para abrir el paso 5.",
    "Drift moves p at random, most in small populations. Selection and gene flow push p one way. Nonrandom mating changes the genotypes but not p. Next, test real counts with chi-square.":
      "La deriva mueve a p al azar, sobre todo en poblaciones pequeñas. La selección y el flujo génico empujan a p en una sola dirección. El apareamiento no aleatorio cambia los genotipos, pero no a p. Ahora pon a prueba conteos reales con chi cuadrada.",

    // Part 4
    "Right. Expected = p²N, 2pqN and q²N = {value} for 200 seedlings from the packet's p = {pk}.":
      "Correcto. Esperado = p²N, 2pqN y q²N = {value} para 200 plántulas con la p del sobre, p = {pk}.",
    "Hardy-Weinberg does not predict equal shares. Use p², 2pq and q² with the packet's p.":
      "Hardy-Weinberg no predice fracciones iguales. Usa p², 2pq y q² con la p del sobre.",
    "Random mating makes heterozygotes too: the shares are p², 2pq and q².": "El apareamiento aleatorio también produce heterocigotos: las fracciones son p², 2pq y q².",
    "The heterozygote share is 2pq, not pq. RW can get R from either parent.":
      "La fracción de heterocigotos es 2pq, no pq. RW puede recibir R de cualquiera de los dos progenitores.",
    "Right. χ² = Σ(o − e)² ÷ e = {value}.": "Correcto. χ² = Σ(o − e)² ÷ e = {value}.",
    "Square each difference before dividing: χ² = Σ(o − e)² ÷ e.": "Eleva al cuadrado cada diferencia antes de dividir: χ² = Σ(o − e)² ÷ e.",
    "Use counts, not percents: o and e are numbers of plants.": "Usa conteos, no porcentajes: o y e son números de plantas.",
    "Divide each squared difference by its expected count: χ² = Σ(o − e)² ÷ e.":
      "Divide cada diferencia al cuadrado entre su conteo esperado: χ² = Σ(o − e)² ÷ e.",
    "Right. Three genotype categories: df = 3 − 1 = 2, so the critical value at p = 0.05 is 5.99.":
      "Correcto. Tres categorías de genotipo: gl = 3 − 1 = 2, así que el valor crítico con p = 0.05 es 5.99.",
    "df is the number of categories minus 1. There are three genotypes.": "Los gl son el número de categorías menos 1. Hay tres genotipos.",
    "df is the number of categories minus 1, not the number of categories.": "Los gl son el número de categorías menos 1, no el número de categorías.",
    "df counts categories, not plants: three genotypes, so 3 − 1.": "Los gl cuentan categorías, no plantas: tres genotipos, así que 3 − 1.",
    "Right. {chi} is less than 5.99, so you fail to reject the null hypothesis: Field A's counts are consistent with Hardy-Weinberg equilibrium at the packet's p.":
      "Correcto. {chi} es menor que 5.99, así que no rechazas la hipótesis nula: los conteos del Campo A son congruentes con el equilibrio de Hardy-Weinberg con la p del sobre.",
    "Reject only when χ² is greater than the critical value. {chi} is less than 5.99.":
      "Rechaza solo cuando χ² sea mayor que el valor crítico. {chi} es menor que 5.99.",
    "Failing to reject is not proof. The counts are consistent with equilibrium; they do not prove it.":
      "No rechazar no es una prueba. Los conteos son congruentes con el equilibrio; no lo demuestran.",
    "χ² is below the critical value, so the difference is small enough to be chance.":
      "χ² está por debajo del valor crítico, así que la diferencia es lo bastante pequeña para ser azar.",
    "Right. {chi} is greater than 5.99, so reject the null hypothesis. Field B has fewer pink plants and more red and white plants than expected, and p is still about {pb}: the pattern of nonrandom mating, as when bagged flowers pollinate themselves.":
      "Correcto. {chi} es mayor que 5.99, así que rechazas la hipótesis nula. El Campo B tiene menos plantas rosas y más plantas rojas y blancas de lo esperado, y p sigue cerca de {pb}: el patrón del apareamiento no aleatorio, como cuando las flores cubiertas con bolsas se polinizan a sí mismas.",
    "Selection against white flowers would leave fewer white plants. Field B has more white plants than expected, not fewer.":
      "La selección en contra de las flores blancas dejaría menos plantas blancas. El Campo B tiene más plantas blancas de lo esperado, no menos.",
    "{chi} is greater than 5.99: reject the null hypothesis.": "{chi} es mayor que 5.99: rechaza la hipótesis nula.",
    "Gene flow from a red field would raise p. Field B's p is still about {pb}, close to the packet's p.":
      "El flujo génico desde un campo rojo subiría p. La p del Campo B sigue cerca de {pb}, cerca de la p del sobre.",
    "A seed packet says its seeds have p = {pk}. Fields A, B and C were grown from it, and 200 seedlings were counted in each. Test each field with chi-square: is it in Hardy-Weinberg equilibrium at the packet's p?":
      "Un sobre de semillas dice que sus semillas tienen p = {pk}. Los campos A, B y C se sembraron con él, y se contaron 200 plántulas en cada uno. Pon a prueba cada campo con chi cuadrada: ¿está en equilibrio de Hardy-Weinberg con la p del sobre?",
    "Null hypothesis: the field's genotypes match p², 2pq and q² for the packet's p, and any difference is chance.":
      "Hipótesis nula: los genotipos del campo coinciden con p², 2pq y q² para la p del sobre, y cualquier diferencia es azar.",
    "Show Field A": "Mostrar el Campo A",
    "Count Field A to open steps 1 to 4.": "Cuenta el Campo A para abrir los pasos 1 a 4.",
    "Step 1. What are the expected numbers of RR, RW and WW seedlings?": "Paso 1. ¿Cuáles son los números esperados de plántulas RR, RW y WW?",
    "Step 2. What is χ² for Field A?": "Paso 2. ¿Cuánto vale χ² para el Campo A?",
    "Step 3. How many degrees of freedom does this test have?": "Paso 3. ¿Cuántos grados de libertad tiene esta prueba?",
    "Step 4. χ² = {chi} for Field A. What do you conclude?": "Paso 4. χ² = {chi} para el Campo A. ¿Qué concluyes?",
    "Fail to reject: consistent with Hardy-Weinberg equilibrium": "No se rechaza: congruente con el equilibrio de Hardy-Weinberg",
    "Reject: Field A is not in equilibrium": "Se rechaza: el Campo A no está en equilibrio",
    "The counts prove Field A is in equilibrium": "Los conteos demuestran que el Campo A está en equilibrio",
    "Field A is evolving, since o and e are not equal": "El Campo A está evolucionando, porque o y e no son iguales",
    "Count Field B to open steps 5 and 6.": "Cuenta el Campo B para abrir los pasos 5 y 6.",
    "Step 5. Use the same expected counts. What is χ² for Field B?": "Paso 5. Usa los mismos conteos esperados. ¿Cuánto vale χ² para el Campo B?",
    "Step 6. χ² = {chi} for Field B. What do you conclude, and which condition is most likely broken?":
      "Paso 6. χ² = {chi} para el Campo B. ¿Qué concluyes, y qué condición es más probable que esté rota?",
    "Reject: too few pink plants, as when flowers pollinate themselves": "Se rechaza: hay muy pocas plantas rosas, como cuando las flores se polinizan a sí mismas",
    "Reject: white plants were eaten by beetles": "Se rechaza: los escarabajos se comieron las plantas blancas",
    "Fail to reject: Field B is in equilibrium": "No se rechaza: el Campo B está en equilibrio",
    "Reject: pollen came in from an all-red field": "Se rechaza: llegó polen de un campo todo rojo",
    "χ² compares observed and expected counts. A big χ² rejects equilibrium, and the pattern of the difference hints at which condition is broken.":
      "χ² compara los conteos observados con los esperados. Una χ² grande rechaza el equilibrio, y el patrón de la diferencia da una pista de qué condición está rota.",

    // Part 5
    "Field B {result} in Hardy-Weinberg equilibrium.": "El Campo B {result} en equilibrio de Hardy-Weinberg.",
    "is not": "no está",
    "is": "está",
    "might or might not be": "puede o no estar",
    "χ² = {chi}, which is {compare} the critical value of 5.99 for 2 degrees of freedom, and Field B has {pink} pink plants where {e} were expected.":
      "χ² = {chi}, que es {compare} 5.99, el valor crítico para 2 grados de libertad, y el Campo B tiene {pink} plantas rosas donde se esperaban {e}.",
    "greater than": "mayor que",
    "less than": "menor que",
    "equal to": "igual a",
    "The flowers were bagged, so they pollinated themselves. This is {kind}, which makes {more} and fewer heterozygotes. It changes the {what} but leaves the {stays} about the same, so p is still about {pb}.":
      "Las flores estaban cubiertas con bolsas, así que se polinizaron a sí mismas. Esto es {kind}, que produce {more} y menos heterocigotos. Cambia {what}, pero deja {stays} casi sin cambio, así que p sigue cerca de {pb}.",
    "nonrandom mating": "apareamiento no aleatorio",
    "natural selection": "selección natural",
    "genetic drift": "deriva génica",
    "more homozygotes": "más homocigotos",
    "more new alleles": "más alelos nuevos",
    "more pink plants": "más plantas rosas",
    "genotype frequencies": "las frecuencias genotípicas",
    "allele frequencies": "las frecuencias alélicas",
    "population size": "el tamaño de la población",
    "number of genes": "el número de genes",
    "Word bank: is Field B in equilibrium?": "Banco de palabras: ¿está el Campo B en equilibrio?",
    "Word bank: χ² and the critical value": "Banco de palabras: χ² y el valor crítico",
    "Word bank: Field B's pink plants": "Banco de palabras: las plantas rosas del Campo B",
    "Word bank: which condition is broken": "Banco de palabras: qué condición está rota",
    "Word bank: what self-pollination makes": "Banco de palabras: qué produce la autopolinización",
    "Word bank: what changes": "Banco de palabras: qué cambia",
    "Word bank: what stays the same": "Banco de palabras: qué se queda igual",
    "A flower pollinating itself does not mate at random: it is nonrandom mating, not selection or drift.":
      "Una flor que se poliniza a sí misma no se aparea al azar: es apareamiento no aleatorio, no selección ni deriva.",
    "Selfing an RW plant gives 1/4 RR, 1/2 RW and 1/4 WW: more homozygotes, not new alleles.":
      "La autopolinización de una planta RW da 1/4 RR, 1/2 RW y 1/4 WW: más homocigotos, no alelos nuevos.",
    "Field B's genotype shares are off, but its p is close to the packet's p: the genotype frequencies changed.":
      "Las fracciones de genotipos del Campo B no coinciden, pero su p está cerca de la p del sobre: cambiaron las frecuencias genotípicas.",
    "Self-pollination passes on the same alleles: the allele frequencies stay about the same.":
      "La autopolinización transmite los mismos alelos: las frecuencias alélicas se quedan casi iguales.",
    "Choose whether Field B is in equilibrium.": "Elige si el Campo B está en equilibrio.",
    "Use your χ² test from part 4: was the null hypothesis rejected?": "Usa tu prueba de χ² de la parte 4: ¿se rechazó la hipótesis nula?",
    "Compare Field B's χ² with 5.99: which is bigger?": "Compara la χ² del Campo B con 5.99: ¿cuál es mayor?",
    "Use the number of pink plants counted in Field B.": "Usa el número de plantas rosas que se contaron en el Campo B.",
    "Is Field B in Hardy-Weinberg equilibrium, and why not?": "¿Está el Campo B en equilibrio de Hardy-Weinberg, y por qué no?",
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your Field B results on the bench.":
      "Arma una explicación. Toca una palabra de cada banco de palabras para llenar los espacios y luego comprueba. Usa tus resultados del Campo B en la mesa.",
    "Count Field B in part 4 first, so the bench shows its counts.": "Primero cuenta el Campo B en la parte 4, para que la mesa muestre sus conteos.",
    "Hardy-Weinberg is the null model of a population that is not evolving. Counts that do not fit it show that a condition is broken, and the pattern points to which one.":
      "Hardy-Weinberg es el modelo nulo de una población que no está evolucionando. Los conteos que no se ajustan a él muestran que una condición está rota, y el patrón señala cuál.",

    // Lab check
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
    "Allele frequency in a new patch": "Frecuencia alélica en otra parcela",
    "Count the {patch} of Meadow X. What is p, the frequency of the R allele?":
      "Cuenta la {patch} de la Pradera X. ¿Cuánto vale p, la frecuencia del alelo R?",
    "The {patch} has {r} red (RR), {p} pink (RW) and {w} white (WW) plants. Each RR plant has two R alleles and each RW plant has one: p = (2 × {r} + {p}) ÷ 800 = {pRight}.":
      "La {patch} tiene {r} plantas rojas (RR), {p} rosas (RW) y {w} blancas (WW). Cada planta RR tiene dos alelos R y cada planta RW tiene uno: p = (2 × {r} + {p}) ÷ 800 = {pRight}.",
    "Expected pink plants": "Plantas rosas esperadas",
    "Use the same patch. If Meadow X is in Hardy-Weinberg equilibrium, how many of its 400 plants should be pink (RW)?":
      "Usa la misma parcela. Si la Pradera X está en equilibrio de Hardy-Weinberg, ¿cuántas de sus 400 plantas deberían ser rosas (RW)?",
    "q = 1 − p = {q}. Expected pink plants = 2pq × 400 = 2({pRight})({q}) × 400 = {kRight}. The patch has {p} pink plants: close.":
      "q = 1 − p = {q}. Plantas rosas esperadas = 2pq × 400 = 2({pRight})({q}) × 400 = {kRight}. La parcela tiene {p} plantas rosas: están cerca.",
    "Pink seedlings": "Plántulas rosas",
    "Start the garden with {cf} red founders and {cw} white founders. What share of the first generation of seedlings should be pink (RW)?":
      "Empieza el jardín con {cf} plantas fundadoras rojas y {cw} blancas. ¿Qué fracción de la primera generación de plántulas debería ser rosa (RW)?",
    "0.50 would need p = 0.5. Here p = {cp}, so use 2pq.": "0.50 necesitaría p = 0.5. Aquí p = {cp}, así que usa 2pq.",
    "{cf} red founders have {cf2} R alleles out of 200, so p = {cp} and q = {cq}. With random pollination the pink share is 2pq = 2({cp})({cq}) = {gRight}.":
      "{cf} plantas fundadoras rojas tienen {cf2} alelos R de 200, así que p = {cp} y q = {cq}. Con polinización al azar, la fracción de rosas es 2pq = 2({cp})({cq}) = {gRight}.",
    "Chi-square for Field C": "Chi cuadrada para el Campo C",
    "Count Field C. The packet's p is {pk}. What is χ² for Field C?": "Cuenta el Campo C. La p del sobre es {pk}. ¿Cuánto vale χ² para el Campo C?",
    "Field C has o = {o} (RR, RW, WW). The packet's p = {pk} gives e = {e}. χ² = Σ(o − e)² ÷ e = {cRight}.":
      "El Campo C tiene o = {o} (RR, RW, WW). La p del sobre, p = {pk}, da e = {e}. χ² = Σ(o − e)² ÷ e = {cRight}.",
    "Field C's conclusion": "Conclusión sobre el Campo C",
    "χ² = {cRight} for Field C, with 2 degrees of freedom. What do you conclude, and which condition is most likely broken?":
      "χ² = {cRight} para el Campo C, con 2 grados de libertad. ¿Qué concluyes, y qué condición es más probable que esté rota?",
    "Reject: fewer pink plants than expected, as when flowers pollinate themselves": "Se rechaza: hay menos plantas rosas de lo esperado, como cuando las flores se polinizan a sí mismas",
    "Fail to reject: Field C is in equilibrium": "No se rechaza: el Campo C está en equilibrio",
    "{cRight} is greater than 5.99: reject the null hypothesis.": "{cRight} es mayor que 5.99: rechaza la hipótesis nula.",
    "Selection against white flowers would leave fewer white plants. Field C has {ow} white plants where {ew} were expected.":
      "La selección en contra de las flores blancas dejaría menos plantas blancas. El Campo C tiene {ow} plantas blancas donde se esperaban {ew}.",
    "Gene flow from a red field would raise p. Field C's p is {pc}, close to the packet's p of {pk}.":
      "El flujo génico desde un campo rojo subiría p. La p del Campo C es {pc}, cerca de la p del sobre, {pk}.",
    "{cRight} is greater than 5.99, so reject the null hypothesis. Field C has {op} pink plants where {ep} were expected, and its p is still about {pc}: fewer heterozygotes with the same allele frequencies is the pattern of nonrandom mating, as when flowers pollinate themselves.":
      "{cRight} es mayor que 5.99, así que rechazas la hipótesis nula. El Campo C tiene {op} plantas rosas donde se esperaban {ep}, y su p sigue cerca de {pc}: menos heterocigotos con las mismas frecuencias alélicas es el patrón del apareamiento no aleatorio, como cuando las flores se polinizan a sí mismas."
  };
  const copy = Object.freeze({title: "Hardy-Weinberg Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no count, frequency or χ² is written here. Each wrong choice is a common mistake. setup is the part and
  // settings the question needs. The question ids and titles are also the completion code's stat keys and labels (HWLC).
  // Question 5's choices are words, not numbers: the unit test checks that the Lab check run's Field C is the inbred kind.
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
      {id: "patchp", title: "Allele frequency in a new patch", setup: {part: 1, patch: "cp"},
        question: "Count the {patch} of Meadow X. What is p, the frequency of the R allele?",
        choices: [["right", "{pRight}", null], ["dom", "{pDom}", "dom"], ["double", "{pDouble}", "double"], ["plants", "{pPlants}", "plants"]],
        feedback: {
          dom: "That is the share of red plants, p². Count alleles: each RR plant has two R alleles and each RW plant has one.",
          double: "There are 2 × 400 = 800 alleles in 400 plants. Divide by 800, not 400.",
          plants: "That counts plants with at least one R. Count alleles: RR plants have two R alleles, RW plants have one."
        },
        explanation: "The {patch} has {r} red (RR), {p} pink (RW) and {w} white (WW) plants. Each RR plant has two R alleles and each RW plant has one: p = (2 × {r} + {p}) ÷ 800 = {pRight}."},
      {id: "patchpink", title: "Expected pink plants", setup: {part: 1, patch: "cp"},
        question: "Use the same patch. If Meadow X is in Hardy-Weinberg equilibrium, how many of its 400 plants should be pink (RW)?",
        choices: [["right", "{kRight}", null], ["pq", "{kPq}", "pq"], ["freq", "{kFreq}", "freq"], ["dom", "{kDom}", "dom"]],
        feedback: {
          pq: "Heterozygotes can get R from either parent, so their frequency is 2pq, not pq.",
          freq: "That is the expected frequency, 2pq. Multiply by the 400 plants to get a number of plants.",
          dom: "That is p² + 2pq, every plant with an R allele. Pink plants are only the RW ones: 2pq."
        },
        explanation: "q = 1 − p = {q}. Expected pink plants = 2pq × 400 = 2({pRight})({q}) × 400 = {kRight}. The patch has {p} pink plants: close."},
      {id: "garden", title: "Pink seedlings", setup: {part: 2, founders: "cf"},
        question: "Start the garden with {cf} red founders and {cw} white founders. What share of the first generation of seedlings should be pink (RW)?",
        choices: [["right", "{gRight}", null], ["zero", "{gZero}", "zero"], ["pq", "{gPq}", "pq"], ["half", "{gHalf}", "half"]],
        feedback: {
          zero: "The founders have no pink plants, but their seedlings can: an R from a red parent and a W from a white parent make RW.",
          pq: "A seedling can get R from either parent, so the RW frequency is 2pq, not pq.",
          half: "0.50 would need p = 0.5. Here p = {cp}, so use 2pq."
        },
        explanation: "{cf} red founders have {cf2} R alleles out of 200, so p = {cp} and q = {cq}. With random pollination the pink share is 2pq = 2({cp})({cq}) = {gRight}."},
      {id: "chi", title: "Chi-square for Field C", setup: {part: 4, field: "C"},
        question: "Count Field C. The packet's p is {pk}. What is χ² for Field C?",
        choices: [["right", "{cRight}", null], ["nosq", "{cNosq}", "nosq"], ["pct", "{cPct}", "pct"], ["nodiv", "{cNodiv}", "nodiv"]],
        feedback: {
          nosq: "Square each difference before dividing: χ² = Σ(o − e)² ÷ e.",
          pct: "Use counts, not percents: o and e are numbers of plants.",
          nodiv: "Divide each squared difference by its expected count: χ² = Σ(o − e)² ÷ e."
        },
        explanation: "Field C has o = {o} (RR, RW, WW). The packet's p = {pk} gives e = {e}. χ² = Σ(o − e)² ÷ e = {cRight}."},
      {id: "conclude", title: "Field C's conclusion", setup: {part: 4, field: "C"},
        question: "χ² = {cRight} for Field C, with 2 degrees of freedom. What do you conclude, and which condition is most likely broken?",
        choices: [["right", "Reject: fewer pink plants than expected, as when flowers pollinate themselves", null],
          ["fail", "Fail to reject: Field C is in equilibrium", "fail"],
          ["selection", "Reject: white plants were eaten by beetles", "selection"],
          ["flow", "Reject: pollen came in from an all-red field", "flow"]],
        feedback: {
          fail: "{cRight} is greater than 5.99: reject the null hypothesis.",
          selection: "Selection against white flowers would leave fewer white plants. Field C has {ow} white plants where {ew} were expected.",
          flow: "Gene flow from a red field would raise p. Field C's p is {pc}, close to the packet's p of {pk}."
        },
        explanation: "{cRight} is greater than 5.99, so reject the null hypothesis. Field C has {op} pink plants where {ep} were expected, and its p is still about {pc}: fewer heterozygotes with the same allele frequencies is the pattern of nonrandom mating, as when flowers pollinate themselves."}
    ]
  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="hardy-weinberg-lab"]');
  if (root) root.addEventListener("zsa-hw:request-data", event => event.detail.receive(api));
}());
