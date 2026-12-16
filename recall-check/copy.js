// Every word Recall Check shows: English, with its Mexican Spanish for shared/zsa-i18n.js.
// Spanish follows the Style Kit: Ideas clave for Big Ideas, cronómetro for a timer readout, tú for students, and no
// em dashes. The activity title, Recuerda lo aprendido, is new (limited check, see the Style Kit glossary).
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="recall-check"]');
  if (!root) return;
  var copy = {title: "Recall Check", es: {
    "Recall Check": "Recuerda lo aprendido",
    // Header and dialogs
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Instructions": "Instrucciones",
    "Close instructions": "Cerrar instrucciones",
    "Close": "Cerrar",
    "Share activity": "Compartir actividad",
    "Share": "Compartir",
    "Share this tool": "Comparte esta herramienta",
    "Close share options": "Cerrar opciones para compartir",
    "Share a clean link to the tool. Your writing is not included.": "Comparte un enlace limpio a la herramienta. Lo que escribiste no se incluye.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "Close your notes and the lesson page.": "Cierra tus apuntes y la página de la lección.",
    "Press Start 2 minutes, or skip the timer, and write what you remember in your own words.": "Presiona Empezar 2 minutos, o sáltate el cronómetro, y escribe lo que recuerdas con tus propias palabras.",
    "Open the lesson's Big Ideas and read each one. Mark whether you wrote it, wrote part of it, or missed it.": "Abre las ideas clave de la lección y lee cada una. Marca si la escribiste, si escribiste una parte o si se te olvidó.",
    "In step 3, write what you missed in your own words.": "En el paso 3, escribe con tus propias palabras lo que se te olvidó.",
    "Nothing you write is saved or sent anywhere. Closing or reloading the page clears it. Press Copy my writing first if you want to keep it.": "Nada de lo que escribes se guarda ni se envía. Si cierras o recargas la página, se borra. Presiona Copiar lo que escribí antes, si quieres conservarlo.",
    "This tool needs JavaScript. Turn it on to use the Recall Check.": "Esta herramienta necesita JavaScript. Actívalo para usar Recuerda lo aprendido.",
    // Intro
    "Two minutes to write what you remember, then check it against the Big Ideas.": "Dos minutos para escribir lo que recuerdas y luego compararlo con las ideas clave.",
    "This is optional.": "Esto es opcional.",
    "Use it at the end of a lesson if you want to see what stuck. What you write stays in this page. It is not saved or sent anywhere, and it is cleared when you close or reload the page.": "Úsalo al final de una lección si quieres ver qué se te quedó. Lo que escribes se queda en esta página. No se guarda ni se envía, y se borra cuando cierras o recargas la página.",
    // Step 1
    "1. Write what you remember": "1. Escribe lo que recuerdas",
    "Close your notes and the lesson. Write what you remember in your own words. Ideas matter more than perfect sentences.": "Cierra tus apuntes y la lección. Escribe lo que recuerdas con tus propias palabras. Las ideas importan más que las oraciones perfectas.",
    "Time left": "Tiempo restante",
    "Start 2 minutes": "Empezar 2 minutos",
    "Pause": "Pausar",
    "Resume": "Continuar",
    "Reset timer": "Reiniciar cronómetro",
    "The timer is optional. You can write without it.": "El cronómetro es opcional. Puedes escribir sin él.",
    "What I remember": "Lo que recuerdo",
    "0 words": "0 palabras",
    "1 word": "1 palabra",
    "{n} words": "{n} palabras",
    "I'm done, go to step 2": "Ya terminé, ir al paso 2",
    "One minute left.": "Queda un minuto.",
    "30 seconds left.": "Quedan 30 segundos.",
    "Time is up. You can keep writing, or go to step 2.": "Se acabó el tiempo. Puedes seguir escribiendo o pasar al paso 2.",
    "Timer reset.": "Cronómetro reiniciado.",
    "Timer paused.": "Cronómetro en pausa.",
    // Step 2
    "2. Compare with the Big Ideas": "2. Compáralo con las ideas clave",
    "Open the lesson's Big Ideas section and read each one. Then mark how well your own words covered it. Answer honestly. A missed idea is the most useful thing you can find.": "Abre la sección de ideas clave de la lección y lee cada una. Luego marca qué tanto la cubrieron tus propias palabras. Responde con sinceridad. Una idea que se te olvidó es lo más útil que puedes encontrar.",
    "Open the Big Ideas (opens in a new tab)": "Abrir las ideas clave (se abre en una pestaña nueva)",
    "Go to your lesson page and find the Big Ideas section near the bottom.": "Ve a la página de tu lección y busca la sección de ideas clave cerca del final.",
    "Big Idea {n}": "Idea clave {n}",
    "I wrote it": "La escribí",
    "I wrote part of it": "Escribí una parte",
    "I missed it": "Se me olvidó",
    "Add a Big Idea": "Agregar una idea clave",
    "Remove the last one": "Quitar la última",
    "You can compare up to 6 Big Ideas.": "Puedes comparar hasta 6 ideas clave.",
    "Rate each Big Idea to see your result.": "Califica cada idea clave para ver tu resultado.",
    "{rated} of {total} rated so far.": "{rated} de {total} calificadas hasta ahora.",
    "You wrote {full} of {total} Big Ideas in full, {part} in part, and missed {missed}.": "Escribiste {full} de {total} ideas clave completas, {part} en parte y se te olvidaron {missed}.",
    "Go to step 3 and write the missed and partial ideas again, now with the Big Ideas in view.": "Ve al paso 3 y vuelve a escribir las ideas que se te olvidaron o que escribiste en parte, ahora con las ideas clave a la vista.",
    "Nothing to fix. Come back tomorrow and try again to see what stays.": "No hay nada que corregir. Vuelve mañana e inténtalo otra vez para ver qué se queda.",
    // Step 3
    "3. Fix it now": "3. Corrígelo ahora",
    "In your own words, write what you missed. Fixing a gap right away helps it stick.": "Con tus propias palabras, escribe lo que se te olvidó. Corregir un hueco enseguida ayuda a que se te quede.",
    "What I missed": "Lo que se me olvidó",
    "Copy my writing": "Copiar lo que escribí",
    "Start over": "Empezar de nuevo",
    "Copied.": "Copiado.",
    "Nothing to copy yet.": "Todavía no hay nada que copiar.",
    "Could not copy. Select the text and copy it yourself.": "No se pudo copiar. Selecciona el texto y cópialo tú.",
    "Cleared everything you wrote.": "Se borró todo lo que escribiste.",
    "Undo": "Deshacer",
    // Footer
    "No account needed. Nothing you write leaves this page or is saved.": "No necesitas cuenta. Nada de lo que escribes sale de esta página ni se guarda.",
    "All activities": "Todas las actividades",
    "← Back to the lesson": "← Volver a la lección"
  }};
  root.addEventListener("zsa:request-copy", function (event) { event.detail.receive(copy); }, {once: true});
}());
