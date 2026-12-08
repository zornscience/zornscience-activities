(function () {
  "use strict";
  // Video Analysis Lab: every English string with its Mexican Spanish translation, for ../shared/zsa-i18n.js.
  // English is the default and the fallback. Symbols, units, numbers and decimal points stay exactly as written.
  // New terms are in SPANISH_TERMS.md (Video Analysis Lab) and the Style Kit glossary.
  var copy = {title: "Video Analysis Lab", es: {
    // Header, instructions and share
    "Video Analysis Lab": "Laboratorio de análisis de video",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Share activity": "Compartir actividad",
    "Close": "Cerrar",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Measure motion from a video, the way physicists and engineers do: mark where the ball is in each frame, then let the graphs tell you its velocity and acceleration.":
      "Mide el movimiento a partir de un video, como lo hacen los físicos y los ingenieros: marca dónde está la pelota en cada cuadro y deja que las gráficas te digan su velocidad y su aceleración.",
    "Pick a video: a falling ball, a ball rolling off a table, or your own video.": "Elige un video: una pelota que cae, una pelota que rueda y sale de una mesa, o tu propio video.",
    "Set the scale: drag both ends of the yellow ruler to the ends of the meter stick in the video.": "Calibra la escala: arrastra los dos extremos de la regla amarilla a los extremos de la regla de un metro del video.",
    "Set the origin: drag the cross to where you want x = 0 and y = 0.": "Coloca el origen: arrastra la cruz a donde quieras que x = 0 y y = 0.",
    "Mark the ball: click or tap its center in each frame while it is in the air. The video moves ahead on its own.": "Marca la pelota: haz clic o toca su centro en cada cuadro mientras está en el aire. El video avanza solo.",
    "Read the graphs: the straight line fit gives a velocity, and the parabola fit gives an acceleration.": "Lee las gráficas: el ajuste de línea recta da una velocidad y el ajuste de parábola da una aceleración.",
    "Copy your data into your worksheet or a spreadsheet and answer the questions under Make sense of it.": "Copia tus datos en tu hoja de trabajo o en una hoja de cálculo y contesta las preguntas de Dale sentido.",
    "Nothing is graded, saved or sent. Your own video stays on your device.": "Nada se califica, se guarda ni se envía. Tu propio video se queda en tu dispositivo.",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your marks and your own video are not included.": "Comparte la actividad desde cero. No se incluyen tus marcas ni tu propio video.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Command+C.",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",
    // Step 1
    "Step 1": "Paso 1",
    "Step 2": "Paso 2",
    "Step 3": "Paso 3",
    "Step 4": "Paso 4",
    "Step 5": "Paso 5",
    "Pick a video": "Elige un video",
    "Falling ball": "Pelota que cae",
    "Ball rolling off a table": "Pelota que sale rodando de una mesa",
    "Your own video": "Tu propio video",
    "Practice clip, 60 frames per second": "Video de práctica, 60 cuadros por segundo",
    "Film a ball next to a meter stick": "Graba una pelota junto a una regla de un metro",
    "Video file": "Archivo de video",
    "Frame rate of the file": "Cuadros por segundo del archivo",
    "Speed": "Velocidad de reproducción",
    "Your video stays on this device. Nothing is uploaded. Most phones film at 30 frames per second. A slow motion video filmed at 240 frames per second and played back at 30 is 8 times slower.":
      "Tu video se queda en este dispositivo. No se sube nada. La mayoría de los celulares graban a 30 cuadros por segundo. Un video en cámara lenta grabado a 240 cuadros por segundo y reproducido a 30 va 8 veces más lento.",
    "{fps} frames per second": "{fps} cuadros por segundo",
    "Real time": "Tiempo real",
    "Slow motion, 4 times slower": "Cámara lenta, 4 veces más lento",
    "Slow motion, 8 times slower": "Cámara lenta, 8 veces más lento",
    // Video area and frames
    "Video": "Video",
    "Video frame. Use the arrow keys to move the crosshair and press Enter to mark the ball.": "Cuadro del video. Usa las flechas para mover la cruz y presiona Enter para marcar la pelota.",
    "Choose a video file to start.": "Elige un archivo de video para empezar.",
    "Previous frame": "Cuadro anterior",
    "Next frame": "Cuadro siguiente",
    "Frame": "Cuadro",
    "Frame {frame} of {last}, t = {t} s, {marked}": "Cuadro {frame} de {last}, t = {t} s, {marked}",
    "Frame {frame}, t = {t} s": "Cuadro {frame}, t = {t} s",
    "marked": "marcado",
    "not marked": "sin marcar",
    "Origin": "Origen",
    "Ruler end 1": "Extremo 1 de la regla",
    "Ruler end 2": "Extremo 2 de la regla",
    "{name}, at {x}, {y} pixels. Move it with the arrow keys.": "{name}, en {x}, {y} píxeles. Muévelo con las flechas.",
    "Crosshair at {x}, {y} pixels.": "Cruz en {x}, {y} píxeles.",
    // Steps 2 to 4
    "Analysis steps": "Pasos del análisis",
    "Set the scale": "Calibración de la escala",
    "Drag both ends of the yellow ruler to the ends of the meter stick in the video. Then enter the real length between them.": "Arrastra los dos extremos de la regla amarilla a los extremos de la regla de un metro del video. Luego escribe la longitud real entre ellos.",
    "Ruler length (m)": "Longitud de la regla (m)",
    "Scale: 1 m = {px} pixels.": "Escala: 1 m = {px} píxeles.",
    "Enter a ruler length greater than 0 and pull the ruler ends apart.": "Escribe una longitud de la regla mayor que 0 y separa los extremos de la regla.",
    "Set the origin": "Ubicación del origen",
    "Drag the cross to where you want x = 0 and y = 0. Right and up are positive.": "Arrastra la cruz a donde quieras que x = 0 y y = 0. La derecha y arriba son positivas.",
    "Mark the ball": "Marcado de la pelota",
    "Click or tap the center of the ball in each frame while it is in the air. The video moves ahead on its own.": "Haz clic o toca el centro de la pelota en cada cuadro mientras está en el aire. El video avanza solo.",
    "After each mark, move ahead": "Después de cada marca, avanzar",
    "1 frame": "1 cuadro",
    "{n} frames": "{n} cuadros",
    "Undo last mark": "Deshacer la última marca",
    "Clear all marks": "Borrar todas las marcas",
    "Keyboard and screen reader help": "Ayuda para teclado y lector de pantalla",
    "Tab to the video and move the crosshair with the arrow keys (hold Shift for bigger steps). Press Enter or Space to mark the ball. Page Up and Page Down change the frame. The ruler ends and the origin are buttons after the video: move them with the arrow keys. Every mark is also in the data table below.":
      "Llega al video con Tab y mueve la cruz con las flechas (mantén Shift para pasos más grandes). Presiona Enter o la barra espaciadora para marcar la pelota. Re Pág y Av Pág cambian el cuadro. Los extremos de la regla y el origen son botones después del video: muévelos con las flechas. Cada marca también está en la tabla de datos de abajo.",
    "The ruler has not been moved yet. Line it up with the meter stick, or your distances will be wrong.": "Todavía no has movido la regla. Alinéala con la regla de un metro o tus distancias estarán mal.",
    "Marked frame {frame}: t = {t} s, x = {x} m, y = {y} m.": "Cuadro {frame} marcado: t = {t} s, x = {x} m, y = {y} m.",
    "Marked frame {frame}.": "Cuadro {frame} marcado.",
    "Now on frame {frame}.": "Ahora en el cuadro {frame}.",
    "This is the last frame.": "Este es el último cuadro.",
    "There are no marks to undo.": "No hay marcas que deshacer.",
    "There are no marks to clear.": "No hay marcas que borrar.",
    "Removed the mark on frame {frame}.": "Se quitó la marca del cuadro {frame}.",
    "All marks cleared.": "Se borraron todas las marcas.",
    "Your own video. Choose a video file to start.": "Tu propio video. Elige un archivo de video para empezar.",
    "{clip} loaded: {frames} frames at {fps} frames per second.": "{clip} cargado: {frames} cuadros a {fps} cuadros por segundo.",
    "Opening your video.": "Abriendo tu video.",
    "This video could not be opened. Try an MP4 or WebM file.": "No se pudo abrir este video. Prueba con un archivo MP4 o WebM.",
    "Your video is ready: {frames} frames.": "Tu video está listo: {frames} cuadros.",
    // Step 5: data and graphs
    "Data and graphs": "Datos y gráficas",
    "Marked positions": "Posiciones marcadas",
    "Remove": "Quitar",
    "No marks yet.": "Todavía no hay marcas.",
    "Copy data": "Copiar datos",
    "Download CSV": "Descargar CSV",
    "Remove the mark on frame {frame}": "Quitar la marca del cuadro {frame}",
    "x versus t": "x contra t",
    "y versus t": "y contra t",
    "Fit": "Ajuste",
    "No fit": "Sin ajuste",
    "Straight line (linear)": "Línea recta (lineal)",
    "Parabola (quadratic)": "Parábola (cuadrático)",
    "{graph} graph: {count} points, t from 0 to {tmax} s, {axis} from {lo} to {hi} m.": "Gráfica {graph}: {count} puntos, t de 0 a {tmax} s, {axis} de {lo} a {hi} m.",
    "Choose a fit to find a velocity or an acceleration.": "Elige un ajuste para encontrar una velocidad o una aceleración.",
    "Mark at least 2 points for a straight line.": "Marca al menos 2 puntos para una línea recta.",
    "Mark at least 3 points for a parabola.": "Marca al menos 3 puntos para una parábola.",
    "{axis} = {m}t{b} (R² = {r2}). Slope = velocity in {axis}: {m} m/s.": "{axis} = {m}t{b} (R² = {r2}). Pendiente = velocidad en {axis}: {m} m/s.",
    "{axis} = {A}t²{B}t{C} (R² = {r2}). Acceleration in {axis} = 2A = {a} m/s².": "{axis} = {A}t²{B}t{C} (R² = {r2}). Aceleración en {axis} = 2A = {a} m/s².",
    "Mark the ball first. There is no data to copy yet.": "Primero marca la pelota. Todavía no hay datos que copiar.",
    "Data copied. Paste it into your worksheet or a spreadsheet.": "Datos copiados. Pégalos en tu hoja de trabajo o en una hoja de cálculo.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "Your data": "Tus datos",
    "Downloaded zornscience-video-analysis.csv.": "Se descargó zornscience-video-analysis.csv.",
    // Make sense of it
    "Make sense of it": "Dale sentido",
    "Falling ball: what shape is the y versus t graph? What acceleration does the parabola fit give? Find the percent error from 9.80 m/s².":
      "Pelota que cae: ¿qué forma tiene la gráfica de y contra t? ¿Qué aceleración da el ajuste de parábola? Calcula el porcentaje de error respecto a 9.80 m/s².",
    "Ball rolling off a table: what shape is the x versus t graph after the ball leaves the table? What does that tell you about its horizontal velocity?":
      "Pelota que sale rodando de una mesa: ¿qué forma tiene la gráfica de x contra t después de que la pelota sale de la mesa? ¿Qué te dice eso sobre su velocidad horizontal?",
    "Compare the vertical acceleration of the two balls. Does moving sideways change how fast a ball falls?":
      "Compara la aceleración vertical de las dos pelotas. ¿Moverse de lado cambia qué tan rápido cae una pelota?",
    "Name two things that limit how well you can measure from a video, and how you could make each one smaller.":
      "Menciona dos cosas que limitan qué tan bien puedes medir con un video y cómo podrías reducir cada una.",
    // About the videos and the math
    "About the videos and the math": "Acerca de los videos y las matemáticas",
    "The two practice clips were made on a computer, not filmed. The ball follows the motion equations exactly, with g = 9.80 m/s² and no air resistance, at 60 frames per second, with a little blur and grain like a real camera. A careful analysis gets close to 9.80 m/s², but your clicks, the ruler and the blur add small errors, just as in a real video.":
      "Los dos videos de práctica se hicieron en una computadora, no se grabaron. La pelota sigue exactamente las ecuaciones del movimiento, con g = 9.80 m/s² y sin resistencia del aire, a 60 cuadros por segundo, con un poco de desenfoque y grano como una cámara real. Un análisis cuidadoso se acerca a 9.80 m/s², pero tus clics, la regla y el desenfoque agregan pequeños errores, igual que en un video real.",
    "Time comes from the frame number: t = frame ÷ frames per second, divided again by the slow motion factor. The scale comes from the ruler: meters per pixel = ruler length ÷ the ruler's length in pixels.":
      "El tiempo sale del número de cuadro: t = cuadro ÷ cuadros por segundo, dividido otra vez entre el factor de cámara lenta. La escala sale de la regla: metros por píxel = longitud de la regla ÷ la longitud de la regla en píxeles.",
    "The straight line fit is x = mt + b, so the slope m is the velocity. The parabola fit is y = At² + Bt + C. Compare it with y = ½at² + v₀t + y₀: A = ½a, so the acceleration is a = 2A.":
      "El ajuste de línea recta es x = mt + b, así que la pendiente m es la velocidad. El ajuste de parábola es y = At² + Bt + C. Compáralo con y = ½at² + v₀t + y₀: A = ½a, así que la aceleración es a = 2A.",
    "For your own video: hold the camera still and square to the motion, put a meter stick in the same plane as the ball, use bright light so the ball is not blurred, and film in slow motion if you can.":
      "Para tu propio video: mantén la cámara quieta y de frente al movimiento, pon una regla de un metro en el mismo plano que la pelota, usa luz brillante para que la pelota no salga borrosa y graba en cámara lenta si puedes."
  }};
  if (typeof module === "object" && module.exports) module.exports = {copy: copy};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="video-analysis-lab"]');
  if (!root) return;
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  if (!i18n) return;
  i18n.configure(copy);
}());
