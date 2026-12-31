// Trials and Error Bars: every word a student reads that is not in index.html, the Mexican Spanish for all of it, the
// four practice data sets and the hints for each straightened graph. Terms follow the Statistics lessons: media,
// desviación estándar, error estándar (EE), barras de error, ensayo, traslape. The page asks with zsa:request-data.
(function () {
  "use strict";
  // Made-up practice data. Plants uses the numbers of Examples 1 and 2 in Standard Error and Error Bars.
  var examples = {
    plants: {xname: "Treatment", xunit: "", yname: "Plant height", yunit: "cm", rows: [
      ["Control", "12", "15", "14", "11", "13"], ["Fertilizer", "16", "18", "14", "16", "16"]]},
    pendulum: {xname: "Length", xunit: "m", yname: "Period", yunit: "s", rows: [
      ["0.20", "0.78", "1.00", "0.85", "0.97"], ["0.40", "1.15", "1.40", "1.21", "1.32"], ["0.60", "1.68", "1.42", "1.60", "1.51"],
      ["0.80", "1.66", "1.94", "1.84", "1.73"], ["1.00", "2.14", "1.87", "1.97", "2.05"]]},
    dye: {xname: "Time", xunit: "s", yname: "[Dye]", yunit: "µM", rows: [
      ["0", "8.5", "7.6", "8.0"], ["20", "5.0", "5.8", "5.3"], ["40", "4.0", "3.2", "3.6"], ["60", "2.1", "2.8", "2.4"], ["80", "1.8", "1.4", "1.6"], ["100", "1.0", "1.3", "0.9"]]},
    gas: {xname: "Volume", xunit: "mL", yname: "Pressure", yunit: "kPa", rows: [
      ["10", "192", "206", "211"], ["15", "142", "128", "134"], ["20", "107", "95", "101"], ["30", "72", "62", "68"], ["40", "47", "54", "50"], ["60", "36", "30", "35"]]}
  };
  // One hint for each graph, by "y change|x change".
  var hints = {
    "same|same": "This is your graph as measured. If it already looks straight, the slope is how much y changes for each 1 of x.",
    "same|sq": "Try this when the curve bends upward. Example: distance vs. time² for something speeding up from rest. The slope is half the acceleration.",
    "same|sqrt": "Try this when the curve rises, then flattens. Example: the period of a pendulum vs. √length.",
    "same|inv": "Try this when the curve drops, then flattens. Example: gas pressure vs. 1/volume (Boyle’s law).",
    "same|inv2": "Try this when the curve drops very fast. Example: the force between two charges vs. 1/distance².",
    "ln|same": "Straight here means first order. For concentration vs. time, slope = −k.",
    "inv|same": "Straight here means second order. For concentration vs. time, slope = k.",
    "sq|same": "Try this when the curve rises, then flattens. Example: period² vs. length for a pendulum. The slope is 4π² ÷ g.",
    "ln|inv": "This is the Arrhenius plot: ln k vs. 1/temperature, in kelvins. The slope is −Ea ÷ R."
  };
  var es = {
    // Header and dialogs
    "Trials and Error Bars": "Ensayos y barras de error",
    "ZornScience home": "Inicio de ZornScience", "Activity tools": "Herramientas de la actividad", "Instructions": "Instrucciones", "Share": "Compartir", "Share activity": "Compartir actividad",
    "Share this activity": "Compartir esta actividad", "Close": "Cerrar", "Close instructions": "Cerrar instrucciones", "Close share dialog": "Cerrar la ventana para compartir",
    "Activity link": "Enlace de la actividad", "Copy link": "Copiar enlace", "Email": "Correo electrónico", "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Command+C.",
    "The link opens a fresh copy. Your data is not included.": "El enlace abre una copia nueva. Tus datos no se incluyen.",
    "Name what you changed and what you measured, with units.": "Escribe qué cambiaste y qué mediste, con sus unidades.",
    "Give each group or value its own row, and type every trial. You can also paste cells from a spreadsheet.": "Usa una fila para cada grupo o valor y escribe todos los ensayos. También puedes pegar celdas de una hoja de cálculo.",
    "Read the averages and error bars, then compare two groups.": "Lee los promedios y las barras de error, y luego compara dos grupos.",
    "If your graph curves, open Straighten a curve and pick the graph that looks straight. Its slope has your answer.": "Si tu gráfica es una curva, abre Enderezar una curva y elige la gráfica que parezca una recta. Su pendiente tiene tu respuesta.",
    "Download the graph and copy the table for your lab report.": "Descarga la gráfica y copia la tabla para tu reporte de laboratorio.",
    "Your data stays in this browser tab. Closing or reloading the page clears it, so download it first.": "Tus datos se quedan en esta pestaña del navegador. Si cierras o vuelves a cargar la página, se borran, así que descárgalos antes.",
    // Start bar
    "Try one:": "Prueba uno:", "Plants": "Plantas", "Pendulum": "Péndulo", "Fading dye": "Colorante", "Squeezed gas": "Gas comprimido", "Use my own data": "Usar mis datos",
    // Trials
    "Your trials": "Tus ensayos", "What you changed (x)": "Lo que cambiaste (x)", "What you measured (y)": "Lo que mediste (y)", "What you changed": "Lo que cambiaste", "Unit": "Unidad",
    "Row": "Fila", "Trial": "Ensayo", "Undo": "Deshacer", "Paste from a spreadsheet": "Pegar de una hoja de cálculo", "Change the sign of the last number": "Cambiar el signo del último número",
    "First column: your groups or x values. Other columns: trials.": "Primera columna: tus grupos o valores de x. Las demás columnas: ensayos.",
    "Copied cells": "Celdas copiadas", "Use this table": "Usar esta tabla",
    "x or group": "x o grupo", "trial {n}": "ensayo {n}", "{x}, row {n}": "{x}, fila {n}", "{row}, trial {n}": "{row}, ensayo {n}", "Row {n}": "Fila {n}", "Remove {row}": "Quitar {row}",
    "{row} removed.": "Se quitó {row}.", "Pasted.": "Se pegó la tabla.", "Table cleared.": "Se vació la tabla.", "Your data was replaced by an example.": "Un ejemplo reemplazó tus datos.",
    "Paste at least two columns: the first names each row, the rest are trials.": "Pega al menos dos columnas: la primera nombra cada fila y las demás son ensayos.",
    "{row}, trial {n}: “{raw}”": "{row}, ensayo {n}: “{raw}”",
    "Write decimals with a point, like 1.5. Left out for now: {list}": "Escribe los decimales con punto, como 1.5. Por ahora no se usa: {list}",
    "Too large or too small to graph. Left out for now: {list}": "Demasiado grande o demasiado pequeño para graficar. Por ahora no se usa: {list}",
    "Not a number, so left out for now: {list}": "No es un número, así que por ahora no se usa: {list}",
    "{row} needs a number for {x}.": "{row} necesita un número para {x}.",
    // Graph
    "Your graph": "Tu gráfica", "Choose a view": "Elige una vista", "Averages": "Promedios", "Straighten a curve": "Enderezar una curva", "Error bars show": "Las barras de error muestran",
    "±2 SE": "±2 EE", "±1 SE": "±1 EE", "±1 s": "±1 s", "SE": "EE", "Each trial": "Cada ensayo", "Bars": "Barras", "Start at zero": "Empezar en cero", "Best fit": "Mejor ajuste", "Mean": "Media",
    "{y} by {x}": "{y} según {x}", "{y} vs. {x}": "{y} contra {x}", "{low} to {high}": "{low} a {high}", "Made-up practice data": "Datos inventados para practicar",
    "Your graph appears here as you type.": "Tu gráfica aparece aquí mientras escribes.",
    "Empty graph. Type your trials to see it.": "Gráfica vacía. Escribe tus ensayos para verla.",
    // Averages
    "Table of averages": "Tabla de promedios", "Group": "Grupo", "Mean x̄": "Media x̄", "x̄ ± 2 SE": "x̄ ± 2 EE", "needs 2 trials": "necesita 2 ensayos",
    "n is the number of trials, s is the standard deviation, and SE is the standard error.": "n es el número de ensayos, s es la desviación estándar y EE es el error estándar.",
    "Type at least two trials in a row to see its error bar.": "Escribe al menos dos ensayos en una fila para ver su barra de error.",
    "Each bar runs 2 SE above and below the mean. We are about 95% confident the true mean is inside it.": "Cada barra abarca 2 EE por encima y por debajo de la media. Tenemos una confianza de aproximadamente 95% de que la media verdadera está dentro.",
    "Each bar runs 1 SE above and below the mean. It shows how much the mean would shift from sample to sample.": "Cada barra abarca 1 EE por encima y por debajo de la media. Muestra cuánto variaría la media de una muestra a otra.",
    "Each bar runs 1 standard deviation above and below the mean. It shows how spread out the trials are.": "Cada barra abarca 1 desviación estándar por encima y por debajo de la media. Muestra qué tan dispersos están los ensayos.",
    "One trial has no spread, so {name} gets no error bar. Add another trial.": "Un solo ensayo no tiene dispersión, así que {name} no lleva barra de error. Agrega otro ensayo.",
    "With fewer than 5 trials, ±2 SE is only a rough guide. More trials make it more trustworthy.": "Con menos de 5 ensayos, ±2 EE es solo una guía aproximada. Con más ensayos es más confiable.",
    "Show the math": "Mostrar los cálculos", "x (trial)": "x (ensayo)", "How far each trial is from the mean": "Qué tan lejos está cada ensayo de la media", "Range": "Rango", "Standard deviation": "Desviación estándar", "Standard error": "Error estándar", "Error bar": "Barra de error",
    "SE = s ÷ √n": "EE = s ÷ √n", "The tool rounds only at the end. If you round along the way, your last digit can differ.": "La herramienta redondea solo al final. Si redondeas en cada paso, tu última cifra puede ser distinta.",
    "Is the difference real?": "¿La diferencia es real?", "First group": "Primer grupo", "Second group": "Segundo grupo", "or": "o",
    "Not enough trials yet": "Todavía faltan ensayos", "Each group needs at least 2 trials.": "Cada grupo necesita al menos 2 ensayos.",
    "The bars overlap": "Las barras se traslapan", "The bars do not overlap": "Las barras no se traslapan",
    "The data do not support a real difference. Chance alone could explain the gap.": "Los datos no respaldan una diferencia real. El azar por sí solo podría explicar la diferencia.",
    "The difference between the means is likely real.": "Es probable que la diferencia entre las medias sea real.",
    "This check always uses ±2 SE. Overlap does not prove the groups are the same.": "Esta comparación siempre usa ±2 EE. El traslape no demuestra que los grupos sean iguales.",
    // Straighten
    "Which one looks straight?": "¿Cuál parece una recta?", "Choose your own axes": "Elige tus propios ejes", "y-axis": "Eje y", "x-axis": "Eje x", "Try the pendulum": "Probar el péndulo",
    "Straightening needs at least 3 different x values.": "Para enderezar una curva se necesitan al menos 3 valores distintos de x.",
    "Straightening needs a number for x in every row.": "Para enderezar una curva se necesita un número para x en cada fila.",
    "Read the slope": "Lee la pendiente", "Slope": "Pendiente", "y-intercept": "Ordenada al origen", "Not enough points": "Faltan puntos", "none (flat line)": "ninguno (línea horizontal)",
    "Left out, because this math has no answer there: {list}.": "No se usa, porque este cálculo no tiene resultado ahí: {list}.",
    "Change temperatures to kelvins first. This math needs a scale that starts at absolute zero.": "Primero cambia las temperaturas a kelvin. Este cálculo necesita una escala que empiece en el cero absoluto.",
    "Type both units to see the units of the slope.": "Escribe las dos unidades para ver las unidades de la pendiente.", "This slope has no units.": "Esta pendiente no tiene unidades.",
    "When {x} goes up by 1{xu}, {y} goes up by {m}{yu}.": "Por cada 1{xu} más de {x}, hay {m}{yu} más de {y}.",
    "When {x} goes up by 1{xu}, {y} goes down by {m}{yu}.": "Por cada 1{xu} más de {x}, hay {m}{yu} menos de {y}.",
    "{y} stays the same as {x} changes.": "{y} no cambia cuando {x} cambia.",
    "R² near 1 means a close fit, but trust your eyes too: the points should not bend away from the line.": "Una R² cercana a 1 indica un buen ajuste, pero confía también en tus ojos: los puntos no deben curvarse y alejarse de la línea.",
    "Your own mix. If the points line up, the slope tells you how the two axes are linked.": "Tu propia combinación. Si los puntos forman una recta, la pendiente te dice cómo se relacionan los dos ejes.",
    "This is your graph as measured. If it already looks straight, the slope is how much y changes for each 1 of x.": "Esta es tu gráfica tal como la mediste. Si ya parece una recta, la pendiente es cuánto cambia y por cada 1 de x.",
    "Try this when the curve bends upward. Example: distance vs. time² for something speeding up from rest. The slope is half the acceleration.": "Úsala cuando la curva sube cada vez más. Ejemplo: distancia contra tiempo² de algo que acelera desde el reposo. La pendiente es la mitad de la aceleración.",
    "Try this when the curve rises, then flattens. Example: the period of a pendulum vs. √length.": "Úsala cuando la curva sube y luego se aplana. Ejemplo: el periodo de un péndulo contra √longitud.",
    "Try this when the curve drops, then flattens. Example: gas pressure vs. 1/volume (Boyle’s law).": "Úsala cuando la curva baja y luego se aplana. Ejemplo: la presión de un gas contra 1/volumen (ley de Boyle).",
    "Try this when the curve drops very fast. Example: the force between two charges vs. 1/distance².": "Úsala cuando la curva baja muy rápido. Ejemplo: la fuerza entre dos cargas contra 1/distancia².",
    "Straight here means first order. For concentration vs. time, slope = −k.": "Si aquí es una recta, es de primer orden. Para concentración contra tiempo, pendiente = −k.",
    "Straight here means second order. For concentration vs. time, slope = k.": "Si aquí es una recta, es de segundo orden. Para concentración contra tiempo, pendiente = k.",
    "Try this when the curve rises, then flattens. Example: period² vs. length for a pendulum. The slope is 4π² ÷ g.": "Úsala cuando la curva sube y luego se aplana. Ejemplo: periodo² contra longitud de un péndulo. La pendiente es 4π² ÷ g.",
    "This is the Arrhenius plot: ln k vs. 1/temperature, in kelvins. The slope is −Ea ÷ R.": "Esta es la gráfica de Arrhenius: ln k contra 1/temperatura, en kelvin. La pendiente es −Ea ÷ R.",
    "Slope: {m}. R²: {r}.": "Pendiente: {m}. R²: {r}.",
    // Report
    "For your lab report": "Para tu reporte de laboratorio", "Graph title": "Título de la gráfica", "Download graph": "Descargar gráfica", "Copy graph": "Copiar gráfica", "Copy table": "Copiar tabla", "Download data (CSV)": "Descargar datos (CSV)", "Copy caption": "Copiar pie de figura",
    "Your data stays in this browser tab. Reloading clears it.": "Tus datos se quedan en esta pestaña del navegador. Si vuelves a cargar la página, se borran.",
    "Your figure caption will appear here.": "Aquí aparecerá el pie de tu figura.",
    "Figure 1. Mean {y} by {x}.": "Figura 1. Media de {y} según {x}.", "Figure 1. Mean {y} vs. {x}.": "Figura 1. Media de {y} contra {x}.", "Figure 1. {y} vs. {x}.": "Figura 1. {y} contra {x}.",
    "Each mean is from {n}, and error bars show {bars}.": "Cada media es de {n} y las barras de error muestran {bars}.", "Each mean is from {n}.": "Cada media es de {n}.",
    "The line of best fit has a slope of {m} and R² = {r}.": "La línea de mejor ajuste tiene una pendiente de {m} y R² = {r}.", "Made-up practice data.": "Datos inventados para practicar.",
    "1 trial": "1 ensayo", "{n} trials": "{n} ensayos", "{a} to {b} trials": "{a} a {b} ensayos", "Trial {n}": "Ensayo {n}",
    "Graph downloaded.": "Gráfica descargada.", "Graph copied. Paste it into your report.": "Gráfica copiada. Pégala en tu reporte.", "Table copied. Paste it into your report or a spreadsheet.": "Tabla copiada. Pégala en tu reporte o en una hoja de cálculo.",
    "Data downloaded.": "Datos descargados.", "Caption copied.": "Pie de figura copiado.", "That did not work in this browser. Try Download graph.": "Eso no funcionó en este navegador. Prueba Descargar gráfica.",
    "Selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo.",
    "Only one measurement for each x? Use the": "¿Solo una medición para cada x? Usa la", "Virtual Lab Graphing Tool": "Herramienta de gráficas para el laboratorio virtual", "All activities": "Todas las actividades",
    // Practice data
    "Treatment": "Tratamiento", "Plant height": "Altura de la planta", "Control": "Control", "Fertilizer": "Fertilizante", "Length": "Longitud", "Period": "Periodo", "Time": "Tiempo", "[Dye]": "[Colorante]", "Volume": "Volumen", "Pressure": "Presión"
  };
  var data = {title: "Trials and Error Bars", examples: examples, hints: hints, es: es};
  if (typeof module === "object" && module.exports) module.exports = data;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="trials-error-bars"]');
  if (root) root.addEventListener("zsa:request-data", function (event) { event.detail.receive(data); });
}());
