(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html, lab.js and the Lab check exactly (a unit test
  // checks both ways). Terms follow the Style Kit glossary and the live Spanish AP® Biology lessons 5.3 and 5.4:
  // chi cuadrada, grados de libertad, valor crítico, no se rechaza la hipótesis nula, cruza dihíbrida, cruza de prueba,
  // genes ligados, se distribuyen de forma independiente, entrecruzamiento, tipos parentales, recombinantes, frecuencia
  // de recombinación, unidades de mapa, mapa de genes, progenitores, descendientes, cuadro de Punnett, banco de
  // palabras, afirmación, evidencia y razonamiento. Alas vestigiales and alas normales are the Fruit Fly Genetics
  // lab's words. New terms (mazorca, grano, morado, amarillo, liso, rugoso, maíz dulce, cuerpo gris, cuerpo negro, ojos
  // cinabrio, ojos púrpura, doble entrecruzamiento, visor de entrecruzamientos, frasco) are in SPANISH_TERMS.md with
  // their sources. Gene symbols (b, vg, cn, pr, R, Su) and alleles (b+, vg+) stay as written. Numbers keep the decimal
  // point and have no thousands comma.
  const es = {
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
    // The lab (lab.js)
    "Purple, smooth": "Morado, liso",
    "Purple, wrinkled": "Morado, rugoso",
    "Yellow, smooth": "Amarillo, liso",
    "Yellow, wrinkled": "Amarillo, rugoso",
    "gray body": "cuerpo gris",
    "black body": "cuerpo negro",
    "normal wings": "alas normales",
    "vestigial wings": "alas vestigiales",
    "red eyes": "ojos rojos",
    "cinnabar eyes": "ojos cinabrio",
    "purple eyes": "ojos púrpura",
    "Cross 1: b and vg": "Cruza 1: b y vg",
    "Cross 2: b and cn": "Cruza 2: b y cn",
    "Cross 3: cn and vg": "Cruza 3: cn y vg",
    "Every run has its own ear of corn and its own flies.": "Cada ensayo tiene su propia mazorca y sus propias moscas.",
    "A new run gives a new ear and new flies, and clears your counts and answers. Start a new run?":
      "Un ensayo nuevo trae una mazorca y moscas nuevas, y borra tus conteos y respuestas. ¿Empezar un ensayo nuevo?",
    "Slow motion is on: counting and sorting run at one fifth of their speed.":
      "La cámara lenta está activada: el conteo y la clasificación van a una quinta parte de su velocidad.",
    "New run. The ear and the flies are new, and your counts and answers are cleared.":
      "Ensayo nuevo. La mazorca y las moscas son nuevas, y se borraron tus conteos y respuestas.",
    "Corn ear": "Mazorca",
    "Fly cross": "Cruza de moscas",
    "Gene map": "Mapa de genes",
    "Part {n} of 4": "Parte {n} de 4",
    "An ear of corn with {N} kernels in 16 rows. Some kernels are purple and some yellow; some are smooth and some wrinkled. It has not been counted yet.":
      "Una mazorca con {N} granos en 16 hileras. Algunos granos son morados y otros amarillos; algunos son lisos y otros rugosos. Todavía no se ha contado.",
    "The counted ear: {a} purple, smooth; {b} purple, wrinkled; {c} yellow, smooth; {d} yellow, wrinkled, {N} kernels in all.":
      "La mazorca contada: {a} morados, lisos; {b} morados, rugosos; {c} amarillos, lisos; {d} amarillos, rugosos; {N} granos en total.",
    "Side 1 of 2": "Lado 1 de 2",
    "Side 2 of 2": "Lado 2 de 2",
    "Tally": "Conteo",
    "Kernels counted": "Granos contados",
    "Counting the ear.": "Contando la mazorca.",
    "Counted {N} kernels: {a} purple, smooth; {b} purple, wrinkled; {c} yellow, smooth; {d} yellow, wrinkled.":
      "Se contaron {N} granos: {a} morados, lisos; {b} morados, rugosos; {c} amarillos, lisos; {d} amarillos, rugosos.",
    "Count again": "Contar de nuevo",
    "Count the ear": "Contar la mazorca",
    "Turn the ear": "Voltear la mazorca",
    "Counted: {N} kernels on both sides of the ear.": "Contada: {N} granos en los dos lados de la mazorca.",
    "Not counted yet: {N} kernels on the ear.": "Sin contar todavía: {N} granos en la mazorca.",
    "Kind of kernel": "Tipo de grano",
    "O − E": "O − E",
    "(O − E)² ÷ E": "(O − E)² ÷ E",
    "χ² = {v}": "χ² = {v}",
    "{v}%": "{v}%",
    "Observed (O)": "Observado (O)",
    "Expected (E)": "Esperado (E)",
    "Total": "Total",
    "Kernel counts and the chi-square test for 9:3:3:1": "Conteos de granos y la prueba de chi cuadrada para 9:3:3:1",
    "Bar graph of observed and expected counts: {list}.": "Gráfica de barras de los conteos observados y esperados: {list}.",
    "Bar graph of observed counts: {list}.": "Gráfica de barras de los conteos observados: {list}.",
    "Kind of offspring": "Tipo de descendiente",
    "Number": "Número",
    "Chi-square curve for 3 degrees of freedom. χ² = {chi} is far to the right of the critical value, {crit}, off the end of the graph.":
      "Curva de chi cuadrada para 3 grados de libertad. χ² = {chi} está muy a la derecha del valor crítico, {crit}, fuera del final de la gráfica.",
    "Chi-square curve for 3 degrees of freedom. χ² = {chi} is to the left of the critical value, {crit}, where values from chance alone are common.":
      "Curva de chi cuadrada para 3 grados de libertad. χ² = {chi} está a la izquierda del valor crítico, {crit}, donde son comunes los valores debidos solo al azar.",
    "Chi-square curve for 3 degrees of freedom. χ² = {chi} is to the right of the critical value, {crit}.":
      "Curva de chi cuadrada para 3 grados de libertad. χ² = {chi} está a la derecha del valor crítico, {crit}.",
    "χ² value": "Valor de χ²",
    "Probability density": "Densidad de probabilidad",
    "Critical value {v}": "Valor crítico {v}",
    "Reject: 5% of chance results": "Se rechaza: 5% de los resultados al azar",
    "χ² = {v}, far off the scale": "χ² = {v}, muy fuera de la escala",
    "Your χ² = {v}": "Tu χ² = {v}",
    "Punnett square: RrSusu × RrSusu": "Cuadro de Punnett: RrSusu × RrSusu",
    "Each parent makes four kinds of gametes. Of the 16 boxes, 9 give purple, smooth kernels, 3 purple, wrinkled, 3 yellow, smooth and 1 yellow, wrinkled.":
      "Cada progenitor produce cuatro tipos de gametos. De las 16 casillas, 9 dan granos morados y lisos, 3 morados y rugosos, 3 amarillos y lisos, y 1 amarillo y rugoso.",
    "{kind}: {n} of 16": "{kind}: {n} de 16",
    "A vial of {N} test cross offspring, not sorted yet.": "Un frasco con {N} descendientes de una cruza de prueba, todavía sin clasificar.",
    "The sorted offspring: {a}, {na}; {b}, {nb}; {c}, {nc}; {d}, {nd}.":
      "Los descendientes clasificados: {a}, {na}; {b}, {nb}; {c}, {nc}; {d}, {nd}.",
    "Offspring vial": "Frasco de descendientes",
    "Sorting the flies.": "Clasificando las moscas.",
    "Sorted {N} flies.": "Se clasificaron {N} moscas.",
    "Sorted crosses 2 and 3. Their recombination frequencies are in the table.":
      "Se clasificaron las cruzas 2 y 3. Sus frecuencias de recombinación están en la tabla.",
    "Type": "Tipo",
    "Parental": "Parental",
    "Recombinant": "Recombinante",
    "Test cross offspring and the chi-square test for 1:1:1:1": "Descendientes de la cruza de prueba y la prueba de chi cuadrada para 1:1:1:1",
    "No crossover": "Sin entrecruzamiento",
    "Between b and cn": "Entre b y cn",
    "Between cn and vg": "Entre cn y vg",
    "Two crossovers": "Dos entrecruzamientos",
    "parental for b and vg": "parental para b y vg",
    "recombinant for b and vg": "recombinante para b y vg",
    "Egg: {alleles}. With the father's b cn vg, the fly has {traits}: {type}.":
      "Óvulo: {alleles}. Con b cn vg del padre, la mosca tiene {traits}: {type}.",
    "Chromosome 2 with b, cn and vg in order: b, {bc} map units, cn, {cv} map units, vg.":
      "Cromosoma 2 con b, cn y vg en orden: b, {bc} unidades de mapa, cn, {cv} unidades de mapa, vg.",
    "Chromosome 2 with three genes, b, cn and vg, not yet placed.": "Cromosoma 2 con tres genes, b, cn y vg, todavía sin colocar.",
    "Chromosome 2": "Cromosoma 2",
    "{v} map units": "{v} unidades de mapa",
    "b to vg cross: {v} map units": "Cruza de b y vg: {v} unidades de mapa",
    "Place the genes: b, cn and vg": "Coloca los genes: b, cn y vg",
    "Crossover viewer: the F1 mother's two copies of chromosome 2": "Visor de entrecruzamientos: las dos copias del cromosoma 2 de la madre F1",
    "From the gray parent": "Del progenitor gris",
    "From the black parent": "Del progenitor negro",
    "Egg": "Óvulo",
    "Parental for b and vg": "Parental para b y vg",
    "Recombinant for b and vg": "Recombinante para b y vg",
    "Crossovers in the egg": "Entrecruzamientos en el óvulo",
    "Sort in part 2": "Clasifica en la parte 2",
    "Three test crosses and their recombination frequencies": "Tres cruzas de prueba y sus frecuencias de recombinación",
    "Cross": "Cruza",
    "Offspring": "Descendientes",
    "Parental types": "Tipos parentales",
    "Recombinant types": "Tipos recombinantes",
    "Recombination frequency": "Frecuencia de recombinación",
    "b to cn: {bc} map units. cn to vg: {cv} map units. b to vg: {bv} map units.":
      "De b a cn: {bc} unidades de mapa. De cn a vg: {cv} unidades de mapa. De b a vg: {bv} unidades de mapa.",
    "Gene map and crossover viewer": "Mapa de genes y visor de entrecruzamientos",
    "Fly test cross": "Cruza de prueba de moscas",
    "F2 ear of corn": "Mazorca F2",
    "Graph: kernel counts": "Gráfica: conteos de granos",
    "Graph: where your χ² falls": "Gráfica: dónde cae tu χ²",
    "Sorted: {N} offspring in four dishes.": "Clasificados: {N} descendientes en cuatro cajas de Petri.",
    "Not sorted yet: {N} offspring in the vial.": "Sin clasificar todavía: {N} descendientes en el frasco.",
    "Sort the flies": "Clasificar las moscas",
    "Graph: offspring counts": "Gráfica: conteos de descendientes",
    "Graph: where χ² falls": "Gráfica: dónde cae χ²",
    "Sort crosses 2 and 3": "Clasificar las cruzas 2 y 3",
    "Count the ear in part 1 and sort the flies in part 2 to see your results here.":
      "Cuenta la mazorca en la parte 1 y clasifica las moscas en la parte 2 para ver aquí tus resultados.",
    "Part 1: the corn ear's χ²": "Parte 1: la χ² de la mazorca",
    "Part 2: the fly cross's χ²": "Parte 2: la χ² de la cruza de moscas",
    "Right. Each kernel is purple 3/4 of the time and smooth 3/4 of the time, independently: 3/4 × 3/4 = 9/16 are purple and smooth, 3/16 and 3/16 have one recessive trait, and 1/4 × 1/4 = 1/16 are yellow and wrinkled. The Punnett square shows all 16 boxes.":
      "Correcto. Cada grano es morado 3/4 de las veces y liso 3/4 de las veces, de forma independiente: 3/4 × 3/4 = 9/16 son morados y lisos, 3/16 y 3/16 tienen un rasgo recesivo, y 1/4 × 1/4 = 1/16 son amarillos y rugosos. El cuadro de Punnett muestra las 16 casillas.",
    "1:1:1:1 comes from a test cross, with a yellow, wrinkled (rrsusu) parent. Here both parents are RrSusu.":
      "1:1:1:1 viene de una cruza de prueba, con un progenitor amarillo y rugoso (rrsusu). Aquí los dos progenitores son RrSusu.",
    "3:1 is for one gene. With two genes there are four kinds of kernels.": "3:1 es para un gen. Con dos genes hay cuatro tipos de granos.",
    "1:2:1 counts the genotypes for one gene. Here you count four phenotypes for two genes.":
      "1:2:1 cuenta los genotipos de un gen. Aquí cuentas cuatro fenotipos de dos genes.",
    "Right. 9/16 × {N} = {e}. The other expected counts are 3/16 × {N} = {e3} and 1/16 × {N} = {e1}. The table now shows them.":
      "Correcto. 9/16 × {N} = {e}. Los otros conteos esperados son 3/16 × {N} = {e3} y 1/16 × {N} = {e1}. La tabla ya los muestra.",
    "That is 3/16 of the kernels, the expected count for each kind with one recessive trait. Purple and smooth is 9/16.":
      "Eso es 3/16 de los granos, el conteo esperado para cada tipo con un rasgo recesivo. Morado y liso es 9/16.",
    "That is 1/4 of the kernels, as in a test cross. Use 9/16.": "Eso es 1/4 de los granos, como en una cruza de prueba. Usa 9/16.",
    "That is half the kernels. Purple and smooth is 9/16 of {N}.": "Eso es la mitad de los granos. Morado y liso es 9/16 de {N}.",
    "Right. Add (O − E)² ÷ E for the four kinds: χ² = {chi}. The table and the graph now show it.":
      "Correcto. Suma (O − E)² ÷ E de los cuatro tipos: χ² = {chi}. La tabla y la gráfica ya la muestran.",
    "Divide each (O − E)² by E, the expected count, not by O.": "Divide cada (O − E)² entre E, el conteo esperado, no entre O.",
    "Square each O − E before you divide by E.": "Eleva al cuadrado cada O − E antes de dividir entre E.",
    "Divide each (O − E)² by its expected count, E, before you add.": "Divide cada (O − E)² entre su conteo esperado, E, antes de sumar.",
    "Right. Four kinds of kernels give 4 − 1 = 3 degrees of freedom, and the table gives a critical value of 7.81 at p = 0.05. The graph shades every χ² above 7.81: only 5% of ears that truly follow 9:3:3:1 land there.":
      "Correcto. Cuatro tipos de granos dan 4 − 1 = 3 grados de libertad, y la tabla da un valor crítico de 7.81 con p = 0.05. La gráfica sombrea toda χ² mayor que 7.81: solo el 5% de las mazorcas que de verdad siguen 9:3:3:1 caen ahí.",
    "Degrees of freedom are the number of classes minus 1: 4 − 1 = 3.": "Los grados de libertad son el número de clases menos 1: 4 − 1 = 3.",
    "There are four classes here, not two. Degrees of freedom = 4 − 1 = 3.": "Aquí hay cuatro clases, no dos. Grados de libertad = 4 − 1 = 3.",
    "Degrees of freedom = number of classes − 1 = 4 − 1 = 3.": "Grados de libertad = número de clases − 1 = 4 − 1 = 3.",
    "Right. {chi} is less than 7.81, so the difference from 9:3:3:1 is small enough to come from chance. Do not reject the null hypothesis: R and Su behave as if they assort independently.":
      "Correcto. {chi} es menor que 7.81, así que la diferencia con 9:3:3:1 es lo bastante pequeña para deberse al azar. No se rechaza la hipótesis nula: R y Su se comportan como si se distribuyeran de forma independiente.",
    "Real counts are almost never exact. Reject only when χ² is greater than the critical value, and {chi} is less than 7.81.":
      "Los conteos reales casi nunca son exactos. Rechaza solo cuando χ² es mayor que el valor crítico, y {chi} es menor que 7.81.",
    "A test that does not reject the null hypothesis supports it, but it never proves it.":
      "Una prueba que no rechaza la hipótesis nula la apoya, pero nunca la demuestra.",
    "Purple and smooth is the most common kind in a 9:3:3:1 ratio too. Linked genes would give far too many parental kernels and a large χ².":
      "Morado y liso también es el tipo más común en una proporción 9:3:3:1. Los genes ligados darían demasiados granos parentales y una χ² grande.",
    "A purple, smooth F1 corn plant (RrSusu) was self-pollinated. Each kernel on its ear is one F2 offspring. Purple (R) is dominant to yellow (r), and smooth (Su) is dominant to wrinkled (su), the sweet corn allele. The two genes are on different chromosomes.":
      "Una planta de maíz F1 morada y lisa (RrSusu) se autopolinizó. Cada grano de su mazorca es un descendiente F2. Morado (R) es dominante sobre amarillo (r), y liso (Su) es dominante sobre rugoso (su), el alelo del maíz dulce. Los dos genes están en cromosomas diferentes.",
    "Count the ear to open step 1.": "Cuenta la mazorca para abrir el paso 1.",
    "Step 1. What ratio of purple smooth : purple wrinkled : yellow smooth : yellow wrinkled kernels do you expect?":
      "Paso 1. ¿Qué proporción de granos morados lisos : morados rugosos : amarillos lisos : amarillos rugosos esperas?",
    "Step 2. The ear has {N} kernels. How many purple, smooth kernels do you expect?":
      "Paso 2. La mazorca tiene {N} granos. ¿Cuántos granos morados y lisos esperas?",
    "{e} kernels": "{e} granos",
    "{e3} kernels": "{e3} granos",
    "{e4} kernels": "{e4} granos",
    "{e8} kernels": "{e8} granos",
    "Step 3. Use χ² = Σ (O − E)² ÷ E with your counts (O) and the expected counts (E) in the table. What is χ²?":
      "Paso 3. Usa χ² = Σ (O − E)² ÷ E con tus conteos (O) y los conteos esperados (E) de la tabla. ¿Cuánto vale χ²?",
    "Step 4. How many degrees of freedom does this test have, and what is the critical value at p = 0.05?":
      "Paso 4. ¿Cuántos grados de libertad tiene esta prueba y cuál es el valor crítico con p = 0.05?",
    "3 degrees of freedom: 7.81": "3 grados de libertad: 7.81",
    "4 degrees of freedom: 9.49": "4 grados de libertad: 9.49",
    "1 degree of freedom: 3.84": "1 grado de libertad: 3.84",
    "2 degrees of freedom: 5.99": "2 grados de libertad: 5.99",
    "Step 5. χ² = {chi}, and the critical value is 7.81. What do you conclude?": "Paso 5. χ² = {chi} y el valor crítico es 7.81. ¿Qué concluyes?",
    "Do not reject the null hypothesis: the counts fit 9:3:3:1, as expected if the genes assort independently":
      "No se rechaza la hipótesis nula: los conteos se ajustan a 9:3:3:1, como se espera si los genes se distribuyen de forma independiente",
    "Reject the null hypothesis, because the counts are not exactly 9:3:3:1":
      "Se rechaza la hipótesis nula, porque los conteos no son exactamente 9:3:3:1",
    "The test proves that R and Su are on different chromosomes": "La prueba demuestra que R y Su están en cromosomas diferentes",
    "The genes are linked, because purple, smooth kernels are the most common":
      "Los genes están ligados, porque los granos morados y lisos son los más comunes",
    "A dihybrid cross gives 9:3:3:1 when the two genes assort independently, and χ² tells you whether real counts are close enough. Next, test two fruit fly genes.":
      "Una cruza dihíbrida da 9:3:3:1 cuando los dos genes se distribuyen de forma independiente, y χ² te dice si los conteos reales se acercan lo suficiente. Ahora pon a prueba dos genes de la mosca de la fruta.",
    "Right. If the genes assorted independently, the F1 mother would make b+ vg+, b+ vg, b vg+ and b vg eggs equally often, so the four kinds would come 1:1:1:1, {E} of each. The table now shows χ².":
      "Correcto. Si los genes se distribuyeran de forma independiente, la madre F1 produciría óvulos b+ vg+, b+ vg, b vg+ y b vg con la misma frecuencia, así que los cuatro tipos saldrían 1:1:1:1, {E} de cada uno. La tabla ya muestra χ².",
    "9:3:3:1 needs two dihybrid parents. Here the father is black with vestigial wings (b b vg vg): a test cross.":
      "9:3:3:1 necesita dos progenitores dihíbridos. Aquí el padre es negro con alas vestigiales (b b vg vg): es una cruza de prueba.",
    "There are four kinds of offspring here: two traits at once.": "Aquí hay cuatro tipos de descendientes: dos rasgos a la vez.",
    "The father gives only b and vg, so each offspring shows the alleles in its mother's egg. All four kinds can appear.":
      "El padre solo aporta b y vg, así que cada descendiente muestra los alelos del óvulo de su madre. Pueden aparecer los cuatro tipos.",
    "Right. {chi} is far above 7.81. Counts this far from 1:1:1:1 almost never happen by chance, so b and vg do not assort independently. They are linked on chromosome 2.":
      "Correcto. {chi} está muy por encima de 7.81. Unos conteos tan lejos de 1:1:1:1 casi nunca ocurren por azar, así que b y vg no se distribuyen de forma independiente. Están ligados en el cromosoma 2.",
    "Compare {chi} with 7.81. A χ² greater than the critical value means reject.":
      "Compara {chi} con 7.81. Una χ² mayor que el valor crítico significa que se rechaza.",
    "A large χ² does not mean a counting mistake. It means the 1:1:1:1 hypothesis does not fit the flies.":
      "Una χ² grande no significa un error de conteo. Significa que la hipótesis 1:1:1:1 no se ajusta a las moscas.",
    "Sons and daughters show the same pattern, and b and vg are both on chromosome 2. The genes are linked to each other, not to the X.":
      "Los hijos y las hijas muestran el mismo patrón, y b y vg están los dos en el cromosoma 2. Los genes están ligados entre sí, no al X.",
    "Right. The F1 mother got b+ vg+ from one parent and b vg from the other. Offspring with those combinations, the two largest groups, are parental types.":
      "Correcto. La madre F1 recibió b+ vg+ de un progenitor y b vg del otro. Los descendientes con esas combinaciones, los dos grupos más grandes, son tipos parentales.",
    "Those are the two smallest groups. They have new combinations made by crossing over: they are recombinant types.":
      "Esos son los dos grupos más pequeños. Tienen combinaciones nuevas producidas por entrecruzamiento: son tipos recombinantes.",
    "Parental types keep a grandparent's two traits together: gray with normal wings, or black with vestigial wings.":
      "Los tipos parentales mantienen juntos los dos rasgos de un abuelo: gris con alas normales, o negro con alas vestigiales.",
    "Offspring like the original parents, gray with normal wings or black with vestigial wings, are parental types.":
      "Los descendientes iguales a los progenitores originales, grises con alas normales o negros con alas vestigiales, son tipos parentales.",
    "Right. ({wm} + {mw}) ÷ {N} × 100% = {rf}%, so b and vg are about {rf} map units apart.":
      "Correcto. ({wm} + {mw}) ÷ {N} × 100% = {rf}%, así que b y vg están a unas {rf} unidades de mapa.",
    "That is the share of parental types. Use the recombinants: the two smallest groups.":
      "Esa es la fracción de tipos parentales. Usa los recombinantes: los dos grupos más pequeños.",
    "Divide the recombinants by all {N} offspring, not by the parental types.":
      "Divide los recombinantes entre los {N} descendientes, no entre los tipos parentales.",
    "Add both recombinant groups: {wm} + {mw}.": "Suma los dos grupos recombinantes: {wm} + {mw}.",
    "A gray fly with normal wings (b+ b+ vg+ vg+) was crossed with a black fly with vestigial wings (b b vg vg). Their F1 daughters (b+ b vg+ vg) were each crossed with a black, vestigial male: a test cross. Male fruit flies do not cross over, so every sperm carries b and vg.":
      "Una mosca gris con alas normales (b+ b+ vg+ vg+) se cruzó con una mosca negra con alas vestigiales (b b vg vg). Cada una de sus hijas F1 (b+ b vg+ vg) se cruzó con un macho negro y vestigial: una cruza de prueba. En los machos de la mosca de la fruta no hay entrecruzamiento, así que cada espermatozoide lleva b y vg.",
    "Sort the flies to open step 1.": "Clasifica las moscas para abrir el paso 1.",
    "Step 1. If b and vg were on different chromosomes, what ratio of the four kinds of offspring would this test cross give?":
      "Paso 1. Si b y vg estuvieran en cromosomas diferentes, ¿qué proporción de los cuatro tipos de descendientes daría esta cruza de prueba?",
    "All gray with normal wings": "Todas grises con alas normales",
    "Step 2. The table shows χ² = {chi} for 1:1:1:1, with 3 degrees of freedom (critical value 7.81). What does it show?":
      "Paso 2. La tabla muestra χ² = {chi} para 1:1:1:1, con 3 grados de libertad (valor crítico 7.81). ¿Qué muestra?",
    "Reject the null hypothesis: b and vg do not assort independently":
      "Se rechaza la hipótesis nula: b y vg no se distribuyen de forma independiente",
    "Do not reject: the counts fit 1:1:1:1": "No se rechaza: los conteos se ajustan a 1:1:1:1",
    "The flies must have been sorted wrong, because χ² is too large": "Las moscas se clasificaron mal, porque χ² es demasiado grande",
    "The genes must be on the X chromosome": "Los genes deben estar en el cromosoma X",
    "and": "y",
    "Step 3. Which two kinds are the parental types?": "Paso 3. ¿Cuáles dos tipos son los tipos parentales?",
    "There are no parental types in a test cross": "En una cruza de prueba no hay tipos parentales",
    "Step 4. Use recombination frequency = recombinant offspring ÷ total offspring × 100%. How far apart are b and vg?":
      "Paso 4. Usa frecuencia de recombinación = descendientes recombinantes ÷ descendientes totales × 100%. ¿Qué tan separados están b y vg?",
    "{rf}% ({rf} map units)": "{rf}% ({rf} unidades de mapa)",
    "{p}% ({p} map units)": "{p}% ({p} unidades de mapa)",
    "{q}% ({q} map units)": "{q}% ({q} unidades de mapa)",
    "{o}% ({o} map units)": "{o}% ({o} unidades de mapa)",
    "Linked genes break the 1:1:1:1 ratio: parental types are common and recombinant types are rare. The recombination frequency measures how far apart the genes are. Next, map three genes.":
      "Los genes ligados rompen la proporción 1:1:1:1: los tipos parentales son comunes y los recombinantes son raros. La frecuencia de recombinación mide qué tan separados están los genes. Ahora haz el mapa de tres genes.",
    "Right. The lower the recombination frequency, the closer the genes, so a crossover falls between them less often and they are more often inherited together.":
      "Correcto. Entre menor es la frecuencia de recombinación, más cerca están los genes, así que un entrecruzamiento cae entre ellos con menos frecuencia y se heredan juntos más seguido.",
    "Compare the recombination frequencies: the closest genes have the smallest one.":
      "Compara las frecuencias de recombinación: los genes más cercanos tienen la más pequeña.",
    "b and vg have the largest recombination frequency: they are the farthest apart.":
      "b y vg tienen la frecuencia de recombinación más grande: son los que están más separados.",
    "All three are linked, but crossing over separates genes that are far apart more often than genes that are close.":
      "Los tres están ligados, pero el entrecruzamiento separa más seguido a los genes lejanos que a los cercanos.",
    "Right. b and vg are {bv} map units apart, the largest distance, so they are at the two ends and cn is between them: b, {bc}, cn, {cv}, vg. The map now shows the order.":
      "Correcto. b y vg están a {bv} unidades de mapa, la distancia más grande, así que están en los dos extremos y cn está entre ellos: b, {bc}, cn, {cv}, vg. El mapa ya muestra el orden.",
    "If b were in the middle, b to cn plus b to vg would add up to cn to vg. The largest distance, {bv}, is between b and vg, so they are at the ends.":
      "Si b estuviera en medio, de b a cn más de b a vg sumaría de cn a vg. La distancia más grande, {bv}, está entre b y vg, así que ellos están en los extremos.",
    "If vg were in the middle, b to vg plus vg to cn would add up to b to cn. The largest distance, {bv}, is between b and vg, so they are at the ends.":
      "Si vg estuviera en medio, de b a vg más de vg a cn sumaría de b a cn. La distancia más grande, {bv}, está entre b y vg, así que ellos están en los extremos.",
    "Comparing the frequencies for three genes shows their order: the two genes with the largest distance are at the ends.":
      "Comparar las frecuencias de tres genes muestra su orden: los dos genes con la distancia más grande están en los extremos.",
    "Right. Two crossovers between b and vg swap the middle and then swap back, so b and vg end up in a parental combination. Those eggs hide about {gap} map units of crossing over, which is why maps are built from short distances added together.":
      "Correcto. Dos entrecruzamientos entre b y vg intercambian el tramo de en medio y luego lo regresan, así que b y vg quedan en una combinación parental. Esos óvulos esconden unas {gap} unidades de mapa de entrecruzamiento; por eso los mapas se arman sumando distancias cortas.",
    "Counting is not the reason: the gap shows up in every large b and vg cross. Try Two crossovers in the viewer.":
      "El conteo no es la razón: la diferencia aparece en toda cruza grande de b y vg. Prueba Dos entrecruzamientos en el visor.",
    "Crossovers happen on both sides of cn. Try Two crossovers in the viewer and look at b and vg.":
      "Hay entrecruzamientos a los dos lados de cn. Prueba Dos entrecruzamientos en el visor y observa b y vg.",
    "Genes far apart cross over more often, not less. Try Two crossovers in the viewer and look at b and vg.":
      "Los genes lejanos tienen entrecruzamiento más seguido, no menos. Prueba Dos entrecruzamientos en el visor y observa b y vg.",
    "Two more test crosses, made the same way, follow b with cinnabar eyes (cn) and cn with vg. Sort them, then use the three recombination frequencies to map chromosome 2. The crossover viewer shows how a crossover makes a recombinant egg.":
      "Otras dos cruzas de prueba, hechas de la misma manera, siguen b con ojos cinabrio (cn) y cn con vg. Clasifícalas y luego usa las tres frecuencias de recombinación para hacer el mapa del cromosoma 2. El visor de entrecruzamientos muestra cómo un entrecruzamiento produce un óvulo recombinante.",
    "Sort crosses 2 and 3 to open step 1.": "Clasifica las cruzas 2 y 3 para abrir el paso 1.",
    "Sort the flies in part 2 and crosses 2 and 3 here to open step 1.":
      "Clasifica las moscas en la parte 2 y las cruzas 2 y 3 aquí para abrir el paso 1.",
    "Step 1. Which two genes are most often inherited together?": "Paso 1. ¿Cuáles dos genes se heredan juntos con más frecuencia?",
    "b and cn ({bc} map units)": "b y cn ({bc} unidades de mapa)",
    "cn and vg ({cv} map units)": "cn y vg ({cv} unidades de mapa)",
    "b and vg ({bv} map units)": "b y vg ({bv} unidades de mapa)",
    "All three pairs equally, because they are on the same chromosome": "Los tres pares por igual, porque están en el mismo cromosoma",
    "Step 2. Which gene lies between the other two?": "Paso 2. ¿Qué gen está entre los otros dos?",
    "You cannot tell from recombination frequencies": "No se puede saber con las frecuencias de recombinación",
    "Step 3. b to cn plus cn to vg is {sum} map units, but the b and vg cross gave only {bv}. Use the crossover viewer. Why is the b and vg cross lower?":
      "Paso 3. De b a cn más de cn a vg son {sum} unidades de mapa, pero la cruza de b y vg dio solo {bv}. Usa el visor de entrecruzamientos. ¿Por qué es menor la cruza de b y vg?",
    "Some eggs had two crossovers, one on each side of cn. They look parental for b and vg, so they were not counted as recombinants":
      "Algunos óvulos tuvieron dos entrecruzamientos, uno a cada lado de cn. Se ven parentales para b y vg, así que no se contaron como recombinantes",
    "The b and vg flies were sorted wrong": "Las moscas de b y vg se clasificaron mal",
    "The cn gene stops crossovers next to it": "El gen cn impide los entrecruzamientos a su lado",
    "Genes far apart cross over less often": "Los genes lejanos tienen entrecruzamiento con menos frecuencia",
    "Recombination frequencies add up along a chromosome, so three test crosses give the order of the genes and the distances between them. Next, explain what your data show.":
      "Las frecuencias de recombinación se suman a lo largo de un cromosoma, así que tres cruzas de prueba dan el orden de los genes y las distancias entre ellos. Ahora explica lo que muestran tus datos.",
    "The genes for body color (b) and wing shape (vg) {linked}, about {dist} map units apart.":
      "Los genes del color del cuerpo (b) y de la forma de las alas (vg) {linked}, a unas {dist} unidades de mapa.",
    "are linked on the same chromosome": "están ligados en el mismo cromosoma",
    "assort independently": "se distribuyen de forma independiente",
    "are on the X chromosome": "están en el cromosoma X",
    "In the fly test cross, χ² for 1:1:1:1 was {chi}, far above the critical value of {crit}, and {par}% of the offspring were parental types.":
      "En la cruza de prueba de moscas, χ² para 1:1:1:1 fue {chi}, muy por encima del valor crítico de {crit}, y el {par}% de los descendientes fueron tipos parentales.",
    "Genes close together on one chromosome are usually inherited {inherit}, because a crossover falls between them {rare}. The corn genes R and Su {corn}, so their kernels fit 9:3:3:1.":
      "Los genes cercanos en un cromosoma casi siempre se heredan {inherit}, porque un entrecruzamiento cae entre ellos {rare}. Los genes R y Su del maíz {corn}, así que sus granos se ajustan a 9:3:3:1.",
    "together": "juntos",
    "separately": "por separado",
    "in a 1:1:1:1 ratio": "en una proporción 1:1:1:1",
    "rarely": "rara vez",
    "often": "seguido",
    "never": "nunca",
    "are linked": "están ligados",
    "Word bank: how the genes are inherited": "Banco de palabras: cómo se heredan los genes",
    "Word bank: the distance": "Banco de palabras: la distancia",
    "Word bank: χ² for the flies": "Banco de palabras: χ² de las moscas",
    "Word bank: the critical value": "Banco de palabras: el valor crítico",
    "Word bank: parental types": "Banco de palabras: tipos parentales",
    "Word bank: how close genes are inherited": "Banco de palabras: cómo se heredan los genes cercanos",
    "Word bank: how often a crossover falls between them": "Banco de palabras: qué tan seguido cae un entrecruzamiento entre ellos",
    "Word bank: the corn genes": "Banco de palabras: los genes del maíz",
    "Linked genes stay together unless a crossover falls between them.":
      "Los genes ligados se mantienen juntos a menos que un entrecruzamiento caiga entre ellos.",
    "Close genes have a low recombination frequency: a crossover falls between them rarely.":
      "Los genes cercanos tienen una frecuencia de recombinación baja: un entrecruzamiento cae entre ellos rara vez.",
    "Use your part 1 χ² test: the corn kernels fit 9:3:3:1.": "Usa tu prueba de χ² de la parte 1: los granos de maíz se ajustan a 9:3:3:1.",
    "Fill every blank in the claim.": "Llena todos los espacios de la afirmación.",
    "Use your part 2 χ² test: b and vg did not assort independently, and they are on chromosome 2.":
      "Usa tu prueba de χ² de la parte 2: b y vg no se distribuyeron de forma independiente, y están en el cromosoma 2.",
    "Use your answer to part 2, step 4: the recombination frequency.": "Usa tu respuesta de la parte 2, paso 4: la frecuencia de recombinación.",
    "Use the χ² from your part 2 table.": "Usa la χ² de tu tabla de la parte 2.",
    "Three degrees of freedom give a critical value of 7.81.": "Tres grados de libertad dan un valor crítico de 7.81.",
    "Parental types are the two largest groups: 100% minus the recombinants.":
      "Los tipos parentales son los dos grupos más grandes: 100% menos los recombinantes.",
    "Are the genes for body color and wing shape linked, and how do you know?":
      "¿Están ligados los genes del color del cuerpo y de la forma de las alas, y cómo lo sabes?",
    "Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your tables, graphs and answers from parts 1 to 3.":
      "Arma una explicación. Toca una palabra de cada banco de palabras para llenar los espacios y luego comprueba. Usa tus tablas, gráficas y respuestas de las partes 1 a 3.",
    "Count the ear in part 1 and sort the flies in part 2 first, so the bench shows your results.":
      "Primero cuenta la mazorca en la parte 1 y clasifica las moscas en la parte 2, para que la mesa muestre tus resultados.",
    "Genes on different chromosomes assort independently and give 9:3:3:1 or 1:1:1:1. Genes close together on one chromosome are linked: parental types outnumber recombinants, χ² rejects independent assortment, and the recombination frequency gives the map distance.":
      "Los genes en cromosomas diferentes se distribuyen de forma independiente y dan 9:3:3:1 o 1:1:1:1. Los genes cercanos en un cromosoma están ligados: los tipos parentales superan a los recombinantes, χ² rechaza la distribución independiente y la frecuencia de recombinación da la distancia en el mapa.",
    "Chi-Square Genetics Lab": "Laboratorio de genética y chi cuadrada",
    "Corn ear counts (purple smooth, purple wrinkled, yellow smooth, yellow wrinkled)":
      "Conteos de la mazorca (morado liso, morado rugoso, amarillo liso, amarillo rugoso)",
    "Expected for 9:3:3:1": "Esperado para 9:3:3:1",
    "χ² for the corn ear": "χ² de la mazorca",
    "Fly test cross (gray normal, black vestigial, gray vestigial, black normal)":
      "Cruza de prueba de moscas (gris normal, negra vestigial, gris vestigial, negra normal)",
    "χ² for the fly cross": "χ² de la cruza de moscas",
    "Recombination frequency, b and vg": "Frecuencia de recombinación, b y vg",
    "Recombination frequency, b and cn": "Frecuencia de recombinación, b y cn",
    "Recombination frequency, cn and vg": "Frecuencia de recombinación, cn y vg",
    "Gene order": "Orden de los genes",
    // The page (index.html): instructions and About this model
    "Count kernels on an ear of corn, sort fruit flies and map three genes, testing each cross with chi-square.":
      "Cuenta los granos de una mazorca, clasifica moscas de la fruta y haz el mapa de tres genes, y pon a prueba cada cruza con chi cuadrada.",
    "Part 1: Count an F2 ear of corn, predict 9:3:3:1 with a Punnett square and test it with chi-square.":
      "Parte 1: Cuenta una mazorca F2, predice 9:3:3:1 con un cuadro de Punnett y ponlo a prueba con chi cuadrada.",
    "Part 2: Sort the offspring of a fruit fly test cross, see chi-square reject 1:1:1:1 and find the recombination frequency.":
      "Parte 2: Clasifica los descendientes de una cruza de prueba de moscas de la fruta, observa cómo chi cuadrada rechaza 1:1:1:1 y encuentra la frecuencia de recombinación.",
    "Part 3: Sort two more crosses, map three genes on chromosome 2 and use the crossover viewer.":
      "Parte 3: Clasifica dos cruzas más, haz el mapa de tres genes en el cromosoma 2 y usa el visor de entrecruzamientos.",
    "Part 4: Build a claim, evidence and reasoning about whether the fly genes are linked.":
      "Parte 4: Arma una afirmación, evidencia y razonamiento sobre si los genes de la mosca están ligados.",
    "You can open the parts in any order. Nothing is graded, saved or sent. The run number lets your teacher open the same ear and the same flies.":
      "Puedes abrir las partes en cualquier orden. Nada se califica, se guarda ni se envía. El número de ensayo le permite a tu docente abrir la misma mazorca y las mismas moscas.",
    "Each kernel on the ear is drawn at random: it is purple 3/4 of the time and smooth 3/4 of the time, each on its own, so the ear follows 9:3:3:1 with the scatter real ears have. In real corn the two genes are on chromosome 10 (R) and chromosome 4 (Su).":
      "Cada grano de la mazorca se elige al azar: es morado 3/4 de las veces y liso 3/4 de las veces, cada rasgo por su cuenta, así que la mazorca sigue 9:3:3:1 con la variación que tienen las mazorcas reales. En el maíz real, los dos genes están en el cromosoma 10 (R) y en el cromosoma 4 (Su).",
    "Each fly's egg comes from the F1 mother's two copies of chromosome 2. A crossover between two genes happens at a rate set by their distance on the map (b at 48.5, pr at 54.5, cn at 57.5 and vg at 67.0 map units, close to the published map), and two crossovers can happen in the same egg. Male fruit flies do not cross over.":
      "El óvulo de cada mosca viene de las dos copias del cromosoma 2 de la madre F1. Un entrecruzamiento entre dos genes ocurre con una frecuencia que depende de su distancia en el mapa (b en 48.5, pr en 54.5, cn en 57.5 y vg en 67.0 unidades de mapa, cerca del mapa publicado), y puede haber dos entrecruzamientos en el mismo óvulo. En los machos de la mosca de la fruta no hay entrecruzamiento.",
    "The critical values come from the chi-square table at p = 0.05. The numbers of kernels and flies are chosen so every run gives a clear result.":
      "Los valores críticos vienen de la tabla de chi cuadrada con p = 0.05. Los números de granos y de moscas se eligen para que cada ensayo dé un resultado claro.",
    "Each run comes from a run number (a seed), so the same run number always gives the same ear and the same flies.":
      "Cada ensayo viene de un número de ensayo (una semilla), así que el mismo número de ensayo siempre da la misma mazorca y las mismas moscas.",
    // Lab check questions
    "Test cross ear": "Mazorca de cruza de prueba",
    "A purple, smooth RrSusu corn plant was crossed with a yellow, wrinkled rrsusu plant: a test cross. The ear has {eN} kernels. How many purple, smooth kernels do you expect?":
      "Una planta de maíz morada y lisa RrSusu se cruzó con una planta amarilla y rugosa rrsusu: una cruza de prueba. La mazorca tiene {eN} granos. ¿Cuántos granos morados y lisos esperas?",
    "{right} kernels": "{right} granos",
    "{nine} kernels": "{nine} granos",
    "{half} kernels": "{half} granos",
    "{sixteenth} kernels": "{sixteenth} granos",
    "9/16 is for two dihybrid parents. In a test cross the yellow, wrinkled parent gives only r su, so the four kinds come 1:1:1:1.":
      "9/16 es para dos progenitores dihíbridos. En una cruza de prueba el progenitor amarillo y rugoso solo aporta r su, así que los cuatro tipos salen 1:1:1:1.",
    "Half the kernels are purple, but only half of those are also smooth.":
      "La mitad de los granos son morados, pero solo la mitad de esos también son lisos.",
    "1/16 is the yellow, wrinkled share in a 9:3:3:1 cross. In a test cross each kind is 1/4.":
      "1/16 es la fracción amarilla y rugosa en una cruza 9:3:3:1. En una cruza de prueba cada tipo es 1/4.",
    "The RrSusu parent makes RSu, Rsu, rSu and rsu gametes equally often, and the other parent gives only rsu. So the four kinds come 1:1:1:1, and 1/4 × {eN} = {right} kernels are purple and smooth.":
      "El progenitor RrSusu produce gametos RSu, Rsu, rSu y rsu con la misma frecuencia, y el otro progenitor solo aporta rsu. Así que los cuatro tipos salen 1:1:1:1, y 1/4 × {eN} = {right} granos son morados y lisos.",
    "χ² for the test cross": "χ² de la cruza de prueba",
    "The test cross ear has {a} purple, smooth; {b} purple, wrinkled; {c} yellow, smooth and {d} yellow, wrinkled kernels. The expected count is {E} for each kind. What is χ²?":
      "La mazorca de la cruza de prueba tiene {a} granos morados y lisos; {b} morados y rugosos; {c} amarillos y lisos, y {d} amarillos y rugosos. El conteo esperado es {E} para cada tipo. ¿Cuánto vale χ²?",
    "χ² = Σ (O − E)² ÷ E. With E = {E} for every kind, the four terms add up to {cRight}.":
      "χ² = Σ (O − E)² ÷ E. Con E = {E} para cada tipo, los cuatro términos suman {cRight}.",
    "Conclusion": "Conclusión",
    "For the test cross ear, χ² = {cRight} with 3 degrees of freedom. The critical value at p = 0.05 is 7.81. What do you conclude?":
      "Para la mazorca de la cruza de prueba, χ² = {cRight} con 3 grados de libertad. El valor crítico con p = 0.05 es 7.81. ¿Qué concluyes?",
    "Do not reject the null hypothesis: the counts fit 1:1:1:1": "No se rechaza la hipótesis nula: los conteos se ajustan a 1:1:1:1",
    "Reject the null hypothesis, because the counts are not exactly 1:1:1:1":
      "Se rechaza la hipótesis nula, porque los conteos no son exactamente 1:1:1:1",
    "The test proves that R and Su assort independently": "La prueba demuestra que R y Su se distribuyen de forma independiente",
    "The genes are linked, because the four counts are different": "Los genes están ligados, porque los cuatro conteos son diferentes",
    "Real counts are almost never exact. Reject only when χ² is greater than 7.81.":
      "Los conteos reales casi nunca son exactos. Rechaza solo cuando χ² es mayor que 7.81.",
    "Small differences like these are what chance gives. Linked genes would give two large parental groups and a large χ².":
      "Diferencias pequeñas como estas son las que da el azar. Los genes ligados darían dos grupos parentales grandes y una χ² grande.",
    "{cRight} is less than 7.81, so the differences from 1:1:1:1 are small enough to come from chance. Do not reject the null hypothesis: the genes behave as if they assort independently.":
      "{cRight} es menor que 7.81, así que las diferencias con 1:1:1:1 son lo bastante pequeñas para deberse al azar. No se rechaza la hipótesis nula: los genes se comportan como si se distribuyeran de forma independiente.",
    "Purple eyes": "Ojos púrpura",
    "Another test cross follows b and purple eyes (pr). Of {N} offspring, {ww} are gray with red eyes, {mm} black with purple eyes, {wm} gray with purple eyes and {mw} black with red eyes. What is the recombination frequency for b and pr?":
      "Otra cruza de prueba sigue b y ojos púrpura (pr). De {N} descendientes, {ww} son grises con ojos rojos, {mm} negros con ojos púrpura, {wm} grises con ojos púrpura y {mw} negros con ojos rojos. ¿Cuál es la frecuencia de recombinación de b y pr?",
    "{rRight}% ({rRight} map units)": "{rRight}% ({rRight} unidades de mapa)",
    "{rPar}% ({rPar} map units)": "{rPar}% ({rPar} unidades de mapa)",
    "{rRatio}% ({rRatio} map units)": "{rRatio}% ({rRatio} unidades de mapa)",
    "{rOne}% ({rOne} map units)": "{rOne}% ({rOne} unidades de mapa)",
    "({wm} + {mw}) ÷ {N} × 100% = {rRight}%, so b and pr are about {rRight} map units apart.":
      "({wm} + {mw}) ÷ {N} × 100% = {rRight}%, así que b y pr están a unas {rRight} unidades de mapa.",
    "Where is pr?": "¿Dónde está pr?",
    "b to pr is {rRight} map units, b to cn is {bc} map units, and a cross of pr and cn gives about 3 map units. Where is pr on chromosome 2?":
      "De b a pr hay {rRight} unidades de mapa, de b a cn hay {bc} unidades de mapa, y una cruza de pr y cn da unas 3 unidades de mapa. ¿Dónde está pr en el cromosoma 2?",
    "Between b and cn: b, pr, cn, vg": "Entre b y cn: b, pr, cn, vg",
    "On the far side of b: pr, b, cn, vg": "Del otro lado de b: pr, b, cn, vg",
    "Between cn and vg: b, cn, pr, vg": "Entre cn y vg: b, cn, pr, vg",
    "Past vg: b, cn, vg, pr": "Después de vg: b, cn, vg, pr",
    "If pr were on the far side of b, pr to cn would be about {rRight} + {bc} = {far} map units, not 3.":
      "Si pr estuviera del otro lado de b, de pr a cn habría unas {rRight} + {bc} = {far} unidades de mapa, no 3.",
    "If pr were past cn, b to pr would be more than b to cn, but {rRight} is less than {bc}.":
      "Si pr estuviera después de cn, de b a pr habría más que de b a cn, pero {rRight} es menor que {bc}.",
    "b to pr plus pr to cn is about {rRight} + 3, close to b to cn, {bc}. So pr lies between b and cn: b, pr, cn, vg.":
      "De b a pr más de pr a cn es casi {rRight} + 3, cerca de b a cn, {bc}. Así que pr está entre b y cn: b, pr, cn, vg."
  };
  const copy = Object.freeze({title: "Chi-Square Genetics Lab", es: Object.freeze(es)});

  // Lab check (labcheck.js and ../shared/zsa-labcheck.js). Each choice is [value, label, feedback key]; the right
  // choice has a null key. Every {slot} is filled in by labcheck.js from the model (model.js) for the Lab check run
  // number, so no count is written here. Each wrong choice is a common mistake. setup is the part the question needs.
  // The question ids and titles are also the completion code's stat keys and labels (CSLC).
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
      {id: "testear", title: "Test cross ear", setup: {part: 1},
        question: "A purple, smooth RrSusu corn plant was crossed with a yellow, wrinkled rrsusu plant: a test cross. The ear has {eN} kernels. How many purple, smooth kernels do you expect?",
        choices: [["right", "{right} kernels", null], ["nine", "{nine} kernels", "nine"], ["half", "{half} kernels", "half"], ["sixteenth", "{sixteenth} kernels", "sixteenth"]],
        feedback: {
          nine: "9/16 is for two dihybrid parents. In a test cross the yellow, wrinkled parent gives only r su, so the four kinds come 1:1:1:1.",
          half: "Half the kernels are purple, but only half of those are also smooth.",
          sixteenth: "1/16 is the yellow, wrinkled share in a 9:3:3:1 cross. In a test cross each kind is 1/4."
        },
        explanation: "The RrSusu parent makes RSu, Rsu, rSu and rsu gametes equally often, and the other parent gives only rsu. So the four kinds come 1:1:1:1, and 1/4 × {eN} = {right} kernels are purple and smooth."},
      {id: "chi", title: "χ² for the test cross", setup: {part: 1},
        question: "The test cross ear has {a} purple, smooth; {b} purple, wrinkled; {c} yellow, smooth and {d} yellow, wrinkled kernels. The expected count is {E} for each kind. What is χ²?",
        choices: [["right", "{cRight}", null], ["obs", "{cObs}", "obs"], ["abs", "{cAbs}", "abs"], ["sq", "{cSq}", "sq"]],
        feedback: {
          obs: "Divide each (O − E)² by E, the expected count, not by O.",
          abs: "Square each O − E before you divide by E.",
          sq: "Divide each (O − E)² by its expected count, E, before you add."
        },
        explanation: "χ² = Σ (O − E)² ÷ E. With E = {E} for every kind, the four terms add up to {cRight}."},
      {id: "conclude", title: "Conclusion", setup: {part: 1},
        question: "For the test cross ear, χ² = {cRight} with 3 degrees of freedom. The critical value at p = 0.05 is 7.81. What do you conclude?",
        choices: [["right", "Do not reject the null hypothesis: the counts fit 1:1:1:1", null],
          ["reject", "Reject the null hypothesis, because the counts are not exactly 1:1:1:1", "reject"],
          ["prove", "The test proves that R and Su assort independently", "prove"],
          ["linked", "The genes are linked, because the four counts are different", "linked"]],
        feedback: {
          reject: "Real counts are almost never exact. Reject only when χ² is greater than 7.81.",
          prove: "A test that does not reject the null hypothesis supports it, but it never proves it.",
          linked: "Small differences like these are what chance gives. Linked genes would give two large parental groups and a large χ²."
        },
        explanation: "{cRight} is less than 7.81, so the differences from 1:1:1:1 are small enough to come from chance. Do not reject the null hypothesis: the genes behave as if they assort independently."},
      {id: "rf", title: "Purple eyes", setup: {part: 2},
        question: "Another test cross follows b and purple eyes (pr). Of {N} offspring, {ww} are gray with red eyes, {mm} black with purple eyes, {wm} gray with purple eyes and {mw} black with red eyes. What is the recombination frequency for b and pr?",
        choices: [["right", "{rRight}% ({rRight} map units)", null], ["par", "{rPar}% ({rPar} map units)", "par"], ["ratio", "{rRatio}% ({rRatio} map units)", "ratio"],
          ["one", "{rOne}% ({rOne} map units)", "one"]],
        feedback: {
          par: "That is the share of parental types. Use the recombinants: the two smallest groups.",
          ratio: "Divide the recombinants by all {N} offspring, not by the parental types.",
          one: "Add both recombinant groups: {wm} + {mw}."
        },
        explanation: "({wm} + {mw}) ÷ {N} × 100% = {rRight}%, so b and pr are about {rRight} map units apart."},
      {id: "order", title: "Where is pr?", setup: {part: 3},
        question: "b to pr is {rRight} map units, b to cn is {bc} map units, and a cross of pr and cn gives about 3 map units. Where is pr on chromosome 2?",
        choices: [["right", "Between b and cn: b, pr, cn, vg", null], ["far", "On the far side of b: pr, b, cn, vg", "far"],
          ["cnvg", "Between cn and vg: b, cn, pr, vg", "past"], ["past", "Past vg: b, cn, vg, pr", "past"]],
        feedback: {
          far: "If pr were on the far side of b, pr to cn would be about {rRight} + {bc} = {far} map units, not 3.",
          past: "If pr were past cn, b to pr would be more than b to cn, but {rRight} is less than {bc}."
        },
        explanation: "b to pr plus pr to cn is about {rRight} + 3, close to b to cn, {bc}. So pr lies between b and cn: b, pr, cn, vg."}
    ]
  });

  const api = Object.freeze({copy, check});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="chi-square-genetics-lab"]');
  if (root) root.addEventListener("zsa-csq:request-data", event => event.detail.receive(api));
}());
