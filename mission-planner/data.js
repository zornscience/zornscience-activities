(function () {
  "use strict";
  // Every student-facing string in English with its Mexican Spanish (tú). shared/zsa-i18n.js looks text up by its
  // English, so the English here must equal the text in index.html and lab.js exactly (a unit test checks both ways).
  // Terms follow the Style Kit glossary and the live Spanish lessons Tercera ley de Newton, Campos gravitacionales y
  // órbitas and 6.6 Movimiento de satélites en órbita: gravedad, jalar and jalón, trayectoria, rapidez and velocidad,
  // cantidad de movimiento, momento angular, energía total, órbita. New wording (encendido, insignia, ventana de
  // lanzamiento, frenar) is in SPANISH_TERMS.md. Numbers keep the decimal point; units stay as written.
  const es = {
    // Page, header and dialogs
    "Mission Planner": "Planificador de misiones",
    "ZornScience home": "Inicio de ZornScience",
    "Activity tools": "Herramientas de la actividad",
    "Instructions": "Instrucciones",
    "Share": "Compartir",
    "Share activity": "Compartir actividad",
    "Close": "Cerrar",
    "Close instructions": "Cerrar instrucciones",
    "Close share options": "Cerrar opciones para compartir",
    "Share this activity": "Compartir esta actividad",
    "Share a fresh activity. Your flights and patches are not included.": "Comparte la actividad desde cero. No se incluyen tus vuelos ni tus insignias.",
    "Share link": "Enlace para compartir",
    "Copy link": "Copiar enlace",
    "Email": "Correo electrónico",
    "Link copied.": "Enlace copiado.",
    "Link selected. Copy it with Ctrl+C or Command+C.": "Enlace seleccionado. Cópialo con Ctrl+C o Comando+C.",
    "Pick a mission: Orbit, Moon or Mars. You can switch any time.": "Elige una misión: Órbita, Luna o Marte. Puedes cambiar cuando quieras.",
    "Move the sliders to choose when to burn and how hard. The dotted line is your plan.": "Mueve los controles para elegir cuándo encender el motor y con qué fuerza. La línea punteada es tu plan.",
    "Press Launch and watch. If you miss, the report says what happened and what to change.": "Presiona Lanzar y observa. Si fallas, el informe dice qué pasó y qué cambiar.",
    "Each mission has three patches to earn. Fly as many times as you like.": "Cada misión tiene tres insignias para ganar. Vuela todas las veces que quieras.",
    "You can play without seeing the map. Every plan and every flight is also written out in words.": "Puedes jugar sin ver el mapa. Cada plan y cada vuelo también se describen con palabras.",
    "Nothing is graded, saved or sent.": "Nada se califica, se guarda ni se envía.",
    "Missions": "Misiones",
    "Mission map and controls": "Mapa y controles de la misión",
    "Map": "Mapa",
    "Back to the lesson": "Volver a la lección",
    "All activities": "Todas las actividades",

    // Missions, goals and patches
    "Orbit": "Órbita", "Moon": "Luna", "Mars": "Marte", "Earth": "Tierra", "Sun": "Sol",
    "Fall around the Earth": "Cae alrededor de la Tierra",
    "Catch the Moon": "Alcanza la Luna",
    "Meet Mars": "Encuentra a Marte",
    "Your rocket has climbed to 300 km. It has no sideways speed yet. How hard will you burn sideways?":
      "Tu cohete ya subió a 300 km. Todavía no se mueve de lado. ¿Con qué fuerza encenderás el motor hacia un lado?",
    "Your ship circles Earth. Choose where in the circle to burn, and how hard. The Moon keeps moving while you fly.":
      "Tu nave le da vueltas a la Tierra. Elige en qué punto de la vuelta encender el motor y con qué fuerza. La Luna se sigue moviendo mientras vuelas.",
    "Your ship circles Earth, and Earth circles the Sun. Pick a launch date and a burn. You have supplies for 300 days.":
      "Tu nave le da vueltas a la Tierra, y la Tierra le da vueltas al Sol. Elige una fecha de lanzamiento y un encendido. Llevas provisiones para 300 días.",
    "Make it all the way around": "Da la vuelta completa",
    "Fly a near-perfect circle": "Vuela en un círculo casi perfecto",
    "Leave Earth for good": "Sal de la Tierra para siempre",
    "Get within 10,000 km of the Moon": "Llega a menos de 10,000 km de la Luna",
    "Brake into orbit around the Moon": "Frena y entra en órbita alrededor de la Luna",
    "Loop past the Moon and come home": "Rodea la Luna y regresa a casa",
    "Reach Mars": "Llega a Marte",
    "Find another launch window": "Encuentra otra ventana de lanzamiento",
    "Reach Mars in under 150 days": "Llega a Marte en menos de 150 días",
    "Patches to earn": "Insignias por ganar",
    "Patches": "Insignias",
    "(earned)": "(ganada)",
    "{n} of 3 patches": "{n} de 3 insignias",
    "{n} of 9": "{n} de 9",
    "Patch earned: {goal}.": "Insignia ganada: {goal}.",

    // Controls
    "When to burn": "Cuándo encender el motor",
    "When to launch": "Cuándo lanzar",
    "How hard to burn": "Fuerza del encendido",
    "How hard to brake": "Fuerza del frenado",
    "A little earlier": "Un poco antes",
    "A little later": "Un poco después",
    "30 days earlier": "30 días antes",
    "One day earlier": "Un día antes",
    "One day later": "Un día después",
    "30 days later": "30 días después",
    "Burn a little less": "Un encendido un poco menor",
    "Burn a little more": "Un encendido un poco mayor",
    "Brake a little less": "Frenar un poco menos",
    "Brake a little more": "Frenar un poco más",
    "Launch": "Lanzar",
    "Skip to the result": "Saltar al resultado",
    "Fire the brakes": "Frenar",
    "Keep coasting": "Seguir sin frenar",
    "Go back and brake again": "Volver y frenar otra vez",
    "Show where the Moon will be": "Mostrar dónde estará la Luna",
    "Show where Mars will be": "Mostrar dónde estará Marte",
    "Fly to the Moon": "Volar a la Luna",
    "Fly to Mars": "Volar a Marte",
    "Why?": "¿Por qué?",
    "Forces": "Fuerzas",
    "v: velocity": "v: velocidad",
    "F_g: gravity's pull": "F_g: jalón de la gravedad",
    "Arrows on: velocity, v, and the force of gravity, Fg, show while the ship flies.": "Flechas activadas: la velocidad, v, y la fuerza de gravedad, Fg, se ven mientras la nave vuela.",
    "Arrows off.": "Flechas desactivadas.",
    "{n} kilometers per second": "{n} kilómetros por segundo",

    // Dates, times and the numbers on the map
    "January": "enero", "February": "febrero", "March": "marzo", "April": "abril", "May": "mayo", "June": "junio",
    "July": "julio", "August": "agosto", "September": "septiembre", "October": "octubre", "November": "noviembre", "December": "diciembre",
    "{month} {day}, {year}": "{day} de {month} de {year}",
    "{m} min": "{m} min",
    "{h} h {m} min": "{h} h {m} min",
    "{d} days": "{d} días",
    "Date": "Fecha", "Time": "Tiempo", "Speed": "Rapidez", "Distance": "Distancia",
    "day {day}": "día {day}",
    "To Mars": "A Marte",
    "{n} million km": "{n} millones de km",
    "Speed past the Moon": "Rapidez respecto a la Luna",
    "Above the Moon": "Sobre la Luna",
    "Above the ground": "Sobre el suelo",
    "Earth, zoomed in": "La Tierra de cerca",
    "Moon on day {day}": "La Luna el día {day}",
    "Mars on day {day}": "Marte el día {day}",
    "Map of the {mission} mission.": "Mapa de la misión {mission}.",
    "The ship is flying.": "La nave va volando.",
    "In flight": "En vuelo",
    "The engine fired once. Now the ship coasts, and only gravity changes its path.": "El motor se encendió una vez. Ahora la nave avanza sin motor, y solo la gravedad cambia su trayectoria.",
    "The engine stays off. Only gravity changes the ship's path.": "El motor sigue apagado. Solo la gravedad cambia la trayectoria de la nave.",
    "The ship turned around and fired its engine forward. That push slowed it down. Now gravity bends its path.": "La nave se dio vuelta y encendió el motor hacia adelante. Ese empuje la frenó. Ahora la gravedad curva su trayectoria.",

    // The plan in words
    "straight at the Moon": "directo a la Luna",
    "{n}° ahead of the Moon": "{n}° adelante de la Luna",
    "{n}° behind the Moon": "{n}° atrás de la Luna",
    "aimed {aim}": "apuntas {aim}",
    "Planned path: around the Moon, between {low} and {high} above it.": "Trayectoria planeada: alrededor de la Luna, entre {low} y {high} sobre ella.",
    "Planned path: down into the Moon.": "Trayectoria planeada: choca con la Luna.",
    "Planned path: past the Moon and away.": "Trayectoria planeada: pasa la Luna y se aleja.",
    "Planned path: away from Earth, and it never turns back.": "Trayectoria planeada: se aleja de la Tierra y nunca regresa.",
    "Planned path: all the way around, between {low} and {high} up.": "Trayectoria planeada: la vuelta completa, entre {low} y {high} de altura.",
    "Planned path: down into the air, {low} up.": "Trayectoria planeada: baja hasta el aire, a {low} de altura.",
    "Planned path: down to the ground.": "Trayectoria planeada: cae al suelo.",
    "Planned path: aimed {aim}. It reaches the Moon's distance on day {day}.": "Trayectoria planeada: apuntas {aim}. Llega a la distancia de la Luna el día {day}.",
    "Planned path: aimed {aim}. It turns back {high} from Earth, short of the Moon.": "Trayectoria planeada: apuntas {aim}. Se regresa a {high} de la Tierra, antes de llegar a la Luna.",
    "The Moon will be right there.": "La Luna estará justo ahí.",
    "The Moon will be {n} past that place.": "La Luna ya habrá pasado ese lugar por {n}.",
    "The Moon will still be {n} short of that place.": "A la Luna todavía le faltarán {n} para llegar a ese lugar.",
    "Planned path: it reaches Mars's path on day {day}, {date}.": "Trayectoria planeada: llega al camino de Marte el día {day}, {date}.",
    "Planned path: it turns back {gap} million km short of Mars's path.": "Trayectoria planeada: se regresa {gap} millones de km antes del camino de Marte.",
    "Mars will be right there.": "Marte estará justo ahí.",
    "Mars will be {n} past that place.": "Marte ya habrá pasado ese lugar por {n}.",
    "Mars will still be {n} short of that place.": "A Marte todavía le faltarán {n} para llegar a ese lugar.",

    // Reports: mission 1
    "So close": "Casi lo logras",
    "The path dips into the air, {low} up. The air slows the ship, and it comes down.": "La trayectoria baja hasta el aire, a {low} de altura. El aire frena la nave, y la nave cae.",
    "Add a little speed.": "Agrega un poco de rapidez.",
    "Back to the ground": "De regreso al suelo",
    "With no sideways speed, the ship dropped straight down.": "Sin rapidez hacia un lado, la nave cayó en línea recta.",
    "The ship came down {range} away. Gravity pulled it down faster than the ground curved away.": "La nave cayó a {range} de distancia. La gravedad la jaló hacia abajo más rápido de lo que el suelo se curvaba.",
    "Burn harder to move sideways faster.": "Usa un encendido más fuerte para moverte de lado más rápido.",
    "Goodbye, Earth": "Adiós, Tierra",
    "At {v} km/s the ship never turns back. Gravity keeps slowing it down, but the pull gets weaker with distance and never quite stops it.":
      "A {v} km/s la nave nunca regresa. La gravedad la sigue frenando, pero el jalón se debilita con la distancia y nunca llega a detenerla.",
    "Now try for a circle.": "Ahora intenta un círculo.",
    "That is a circle": "Eso es un círculo",
    "The ship stays about {high} up the whole way and goes around in {time}. The engine is off. It is falling, and it keeps missing the ground.":
      "La nave se mantiene a unos {high} de altura todo el camino y da la vuelta en {time}. El motor está apagado. Va cayendo, y nunca le atina al suelo.",
    "How much speed does it take to leave for good?": "¿Cuánta rapidez se necesita para irse para siempre?",
    "You are in orbit": "Estás en órbita",
    "The engine is off, and the ship keeps going around. It gets as low as {low} and as high as {high}, once every {time}.":
      "El motor está apagado y la nave sigue dando vueltas. Baja hasta {low} y sube hasta {high}, una vuelta cada {time}.",
    "Can you fly a circle? Get the lowest and highest points within 200 km of each other.": "¿Puedes volar en un círculo? Haz que el punto más bajo y el más alto tengan menos de 200 km de diferencia.",

    // Reports: mission 2
    "You are at the Moon!": "¡Llegaste a la Luna!",
    "You are {alt} above it, moving at {v} km/s. The Moon's gravity will not hold you unless you slow down.": "Estás a {alt} sobre ella y te mueves a {v} km/s. La gravedad de la Luna no te va a retener si no frenas.",
    "You are orbiting the Moon": "Estás en órbita alrededor de la Luna",
    "Slowing down by {b} km/s let the Moon's gravity hold on to you. You are between {low} and {high} above it.": "Al frenar {b} km/s, la gravedad de la Luna pudo retenerte. Estás entre {low} y {high} sobre ella.",
    "Next, try the trip with no brakes: pass in front of the Moon and let it swing you home.": "Ahora intenta el viaje sin frenar: pasa por delante de la Luna y deja que te regrese a casa.",
    "Too much brake": "Frenaste demasiado",
    "You slowed down so much that the path runs into the Moon.": "Frenaste tanto que la trayectoria choca con la Luna.",
    "Brake less.": "Frena menos.",
    "The Moon let you go": "La Luna te dejó ir",
    "You were still moving too fast for the Moon's gravity to hold you.": "Todavía ibas demasiado rápido para que la gravedad de la Luna te retuviera.",
    "Brake harder.": "Frena más.",
    "Home, with no fuel": "En casa, sin combustible",
    "You passed {alt} above the Moon. Its gravity bent your path, and Earth's gravity pulled you home. Four astronauts flew a loop like this on Artemis II in April 2026.":
      "Pasaste a {alt} sobre la Luna. Su gravedad curvó tu trayectoria y la gravedad de la Tierra te jaló de regreso a casa. Cuatro astronautas hicieron un recorrido así en Artemis II en abril de 2026.",
    "Next, get closer than 10,000 km and use the brakes to stay.": "Ahora acércate a menos de 10,000 km y frena para quedarte.",
    "You reached the Moon, hard": "Llegaste a la Luna, de golpe",
    "You ran into it at {v} km/s, with no brakes.": "Chocaste con ella a {v} km/s, sin frenar.",
    "Aim a little to one side, so you can slow down and stay.": "Apunta un poco hacia un lado para poder frenar y quedarte.",
    "Past the Moon": "Más allá de la Luna",
    "You came within {alt}. The Moon's gravity bent your path and sent you away from Earth.": "Pasaste a {alt}. La gravedad de la Luna curvó tu trayectoria y te alejó de la Tierra.",
    "You came within {alt}. The Moon's gravity bent your path back toward Earth, but you missed the air and kept going around.": "Pasaste a {alt}. La gravedad de la Luna curvó tu trayectoria de regreso a la Tierra, pero no tocaste el aire y seguiste dando vueltas.",
    "To come home, burn a little less and pass in front of the Moon.": "Para regresar a casa, usa un encendido un poco menor y pasa por delante de la Luna.",
    "Not enough speed": "Faltó rapidez",
    "You climbed to {high}, and gravity turned you around. The Moon is 384,400 km away.": "Subiste hasta {high} y la gravedad te hizo regresar. La Luna está a 384,400 km.",
    "Burn harder.": "Usa un encendido más fuerte.",
    "Almost": "Casi",
    "You passed {alt} above the Moon.": "Pasaste a {alt} sobre la Luna.",
    "Burn a little earlier to pass closer.": "Enciende un poco antes para pasar más cerca.",
    "Burn a little later to pass closer.": "Enciende un poco después para pasar más cerca.",
    "The Moon was not there": "La Luna no estaba ahí",
    "You got to its distance on day {day}, but the Moon had moved on. It was {n} farther along its path.": "Llegaste a su distancia el día {day}, pero la Luna ya había avanzado. Iba {n} más adelante en su camino.",
    "Burn later, so your path points farther ahead of the Moon.": "Enciende más tarde, para que tu trayectoria apunte más adelante de la Luna.",
    "You got there first": "Llegaste antes",
    "You got to the Moon's distance on day {day}, but the Moon was still {n} away.": "Llegaste a la distancia de la Luna el día {day}, pero a la Luna todavía le faltaban {n}.",
    "Burn earlier, so your path points less far ahead of the Moon.": "Enciende más temprano, para que tu trayectoria no apunte tan adelante de la Luna.",

    // Reports: mission 3
    "Welcome to Mars": "Llegaste a Marte",
    "You arrived on {date}, after {days} days. You would still have to slow down a lot to stay.": "Llegaste el {date}, después de {days} días. Todavía tendrías que frenar mucho para quedarte.",
    "When does the next chance come? Look for a launch date at least a year away.": "¿Cuándo llega la siguiente oportunidad? Busca una fecha de lanzamiento con al menos un año de diferencia.",
    "Can you get there in under 150 days? Try a bigger burn on nearby dates.": "¿Puedes llegar en menos de 150 días? Prueba un encendido mayor en fechas cercanas.",
    "The path turned back {gap} million km short of Mars's path.": "La trayectoria se regresó {gap} millones de km antes del camino de Marte.",
    "Out of supplies": "Sin provisiones",
    "Your path gets to Mars's path on day {day}, but the supplies last 300 days.": "Tu trayectoria llega al camino de Marte el día {day}, pero las provisiones duran 300 días.",
    "Burn a little harder for a shorter trip.": "Usa un encendido un poco más fuerte para un viaje más corto.",
    "Mars was not there": "Marte no estaba ahí",
    "You crossed Mars's path on day {day}. Mars was {n} farther along.": "Cruzaste el camino de Marte el día {day}. Marte iba {n} más adelante.",
    "Pick a later date. Earth gains about 3° on Mars every week.": "Elige una fecha más tarde. La Tierra le gana unos 3° a Marte cada semana.",
    "You crossed Mars's path on day {day}. Mars was still {n} away.": "Cruzaste el camino de Marte el día {day}. A Marte todavía le faltaban {n}.",
    "This launch window has closed. Move the date and watch the planets until Mars is in a better place.": "Esta ventana de lanzamiento ya se cerró. Mueve la fecha y observa los planetas hasta que Marte esté en un mejor lugar.",
    "Pick an earlier date, or burn a little less.": "Elige una fecha más temprana o usa un encendido un poco menor.",

    // Flight log
    "Flight log": "Bitácora de vuelo",
    "Your flights will be listed here.": "Aquí aparecerán tus vuelos.",
    "Activity": "Actividad",
    "Flight {n}: {mission}": "Vuelo {n}: {mission}",
    "Burn {burn}.": "Encendido de {burn}.",
    "Launch {date}, burn {burn}.": "Lanzamiento el {date}, encendido de {burn}.",
    "Burn {burn} at {m} min, aimed {aim}.": "Encendido de {burn} a los {m} min, apuntando {aim}.",
    "Brake {burn}.": "Frenado de {burn}.",
    "Copy my data": "Copiar mis datos",
    "Copy this summary and paste it into your worksheet or document.": "Copia este resumen y pégalo en tu hoja de trabajo o documento.",
    "Copied. Paste it into your worksheet or document.": "Copiado. Pégalo en tu hoja de trabajo o documento.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.": "Los datos están seleccionados. Presiona Ctrl+C, o Command+C en una Mac, para copiarlos.",
    "(correct)": "(correcto)",
    "(try again)": "(inténtalo de nuevo)",

    // The physics cards
    "The physics behind it": "La física detrás de tu vuelo",
    "What pushes the ship?": "¿Qué empuja la nave?",
    "The engine throws hot gas out the back. The gas pushes the ship forward just as hard. That is Newton's third law. No air is needed, because the ship pushes on its own gas.":
      "El motor expulsa gas caliente hacia atrás. El gas empuja la nave hacia adelante con la misma fuerza. Esa es la tercera ley de Newton. No hace falta aire, porque la nave empuja su propio gas.",
    "Momentum tells the same story. The gas gains momentum one way, the ship gains the same amount the other way, and the total does not change.":
      "La cantidad de movimiento cuenta la misma historia. El gas gana cantidad de movimiento hacia un lado, la nave gana la misma hacia el otro, y el total no cambia.",
    "Is there gravity in orbit?": "¿Hay gravedad en órbita?",
    "Yes, and plenty. At 300 km up, gravity is still about 91% as strong as on the ground. Without it, the ship would fly away in a straight line.":
      "Sí, y mucha. A 300 km de altura, la gravedad todavía tiene cerca del 91% de la intensidad que tiene en el suelo. Sin ella, la nave se iría en línea recta.",
    "Things float inside a ship in orbit because the ship and everything in it are falling around Earth together.":
      "Las cosas flotan dentro de una nave en órbita porque la nave y todo lo que lleva van cayendo juntas alrededor de la Tierra.",
    "Why not aim straight at the Moon?": "¿Por qué no apuntar directo a la Luna?",
    "The Moon will not wait. It moves about 1 km every second, or 13° along its path each day, and your trip takes days.":
      "La Luna no te espera. Avanza cerca de 1 km cada segundo, o 13° de su camino cada día, y tu viaje dura días.",
    "So you aim at the place where the Moon will be, the way you throw a ball ahead of a running friend.":
      "Por eso apuntas al lugar donde estará la Luna, como cuando lanzas una pelota adelante de un amigo que va corriendo.",
    "Why is the path an oval?": "¿Por qué la trayectoria es un óvalo?",
    "After the burn the engine is off, and gravity does the rest. It slows the ship on the way out and speeds it up on the way back in, so the ship is fastest where it is closest.":
      "Después del encendido el motor se apaga, y la gravedad hace lo demás. Frena la nave de ida y la acelera de regreso, así que la nave va más rápido donde está más cerca.",
    "Two things never change on the way around one planet: the total energy and the angular momentum.":
      "Dos cosas nunca cambian al dar la vuelta a un planeta: la energía total y el momento angular.",
    "A real one: Buran, the Soviet shuttle, reached orbit once, on November 15, 1988. It circled Earth twice with no crew and landed itself.":
      "Un caso real: el Burán, el transbordador soviético, llegó a la órbita una sola vez, el 15 de noviembre de 1988. Dio dos vueltas a la Tierra sin tripulación y aterrizó solo.",
    "Venus has windows too. It comes closer to Earth than Mars does, and it lines up for a launch about every 19 months.": "Venus también tiene ventanas. Se acerca más a la Tierra que Marte y se alinea para un lanzamiento cada 19 meses, más o menos.",
    "Why wait 26 months for Mars?": "¿Por qué esperar 26 meses para ir a Marte?",
    "Earth goes around the Sun faster than Mars does. Every day it gains about half a degree. The two planets are in the right places for a launch only once in about 26 months, so real missions wait for the window too.":
      "La Tierra le da la vuelta al Sol más rápido que Marte. Cada día le gana cerca de medio grado. Los dos planetas están en los lugares correctos para un lanzamiento solo una vez cada 26 meses, más o menos, así que las misiones reales también esperan la ventana.",
    "The ship pushes gas to the left. The gas pushes the ship to the right with an equal force.": "La nave empuja gas hacia la izquierda. El gas empuja la nave hacia la derecha con una fuerza igual.",
    "ship pushes gas": "la nave empuja gas",
    "gas pushes ship": "el gas empuja la nave",
    "same size, opposite directions": "mismo tamaño, direcciones opuestas",
    "Gravity on the ground is 9.8 newtons per kilogram. At 300 km up it is 9.0 newtons per kilogram.": "La gravedad en el suelo es de 9.8 newtons por kilogramo. A 300 km de altura es de 9.0 newtons por kilogramo.",
    "On the ground": "En el suelo",
    "300 km up": "A 300 km de altura",
    "Earth on the left. The Moon now is at the lower right. The ship's path leads to a place higher up, where the Moon will be.":
      "La Tierra a la izquierda. La Luna ahora está abajo a la derecha. La trayectoria de la nave lleva a un lugar más arriba, donde estará la Luna.",
    "Moon now": "La Luna ahora",
    "Moon when you get there": "La Luna cuando llegues",
    "An oval path with Earth near one end. The ship is fast close to Earth and slow far from it.": "Una trayectoria ovalada con la Tierra cerca de un extremo. La nave va rápido cerca de la Tierra y lento lejos de ella.",
    "close: fast": "cerca: rápido",
    "far: slow": "lejos: lento",
    "The Sun in the middle. Earth on the inner circle, and Mars ahead of it on the outer circle, with a curved path between them.":
      "El Sol en medio. La Tierra en el círculo interior y Marte más adelante en el círculo exterior, con una trayectoria curva entre los dos.",
    "g = GM/r² = 9.0 N/kg, and F_g = mg": "g = GM/r² = 9.0 N/kg, y F_g = mg",
    "K + U_G stays the same, and v₁r₁ = v₂r₂": "K + U_G no cambia, y v₁r₁ = v₂r₂",
    "Your {burn} km/s burn threw out about {p}% of the ship's starting mass as gas.": "Tu encendido de {burn} km/s expulsó como gas cerca del {p}% de la masa inicial de la nave.",
    "At the highest point of your orbit, {high} up, g was {g} N/kg.": "En el punto más alto de tu órbita, a {high} de altura, g fue de {g} N/kg.",
    "Your last trip took {day} days to get that far. The Moon moved {n} along its path in that time.": "Tu último viaje tardó {day} días en llegar hasta allá. En ese tiempo la Luna avanzó {n} en su camino.",
    "Your orbit: {v1} km/s × {r1} km at the closest point, {v2} km/s × {r2} km at the farthest. Both give about {L}.": "Tu órbita: {v1} km/s × {r1} km en el punto más cercano, {v2} km/s × {r2} km en el más lejano. Las dos dan cerca de {L}.",
    "Your launches that worked: {first} and {second}. That is about {n} months apart.": "Tus lanzamientos que funcionaron: {first} y {second}. Hay cerca de {n} meses entre los dos.",
    "Lesson:": "Lección:",
    "Newton's Third Law": "Tercera ley de Newton",
    "Gravitational Fields and Orbits": "Campos gravitacionales y órbitas",
    "2.9 Circular Motion": "2.9 Movimiento circular",
    "6.6 Motion of Orbiting Satellites": "6.6 Movimiento de satélites en órbita",

    // What is real and what is simplified
    "What is real here, and what is simplified": "Qué es real aquí y qué está simplificado",
    "Real: the masses, sizes, distances and speeds of the Sun, Earth, the Moon and Mars, from NASA and JPL.": "Real: las masas, los tamaños, las distancias y la rapidez del Sol, la Tierra, la Luna y Marte, de la NASA y el JPL.",
    "Real: Mars and Earth are where they will be on each date, from 2027 to 2031.": "Real: Marte y la Tierra están donde van a estar en cada fecha, de 2027 a 2031.",
    "Paths and distances are to scale. The ship is not, and planets are drawn bigger when they would be too small to see. Time runs fast, and faster when the ship is far from everything.":
      "Las trayectorias y las distancias están a escala. La nave no, y los planetas se dibujan más grandes cuando serían demasiado pequeños para verse. El tiempo pasa rápido, y más rápido cuando la nave está lejos de todo.",
    "The map is flat and seen from above the north pole. Real paths tilt a little.": "El mapa es plano y se ve desde arriba del polo norte. Las trayectorias reales se inclinan un poco.",
    "Each burn happens in an instant. A real burn takes minutes. The climb from the ground to 300 km is left out, and so is Earth's spin.":
      "Cada encendido ocurre en un instante. Uno real dura minutos. No se incluye la subida desde el suelo hasta 300 km ni el giro de la Tierra.",
    "On the Moon trip, Earth and the Moon both pull on the ship the whole way. The Moon's path is a perfect circle here. The real one is slightly oval.":
      "En el viaje a la Luna, la Tierra y la Luna jalan la nave todo el camino. Aquí el camino de la Luna es un círculo perfecto. El real es un poco ovalado.",
    "On the Mars trip, only the Sun pulls on the ship after it leaves Earth. Coming within 3 million km of Mars counts, because the sliders move in steps. Real missions aim much better and fix small misses with course corrections on the way.":
      "En el viaje a Marte, solo el Sol jala la nave después de salir de la Tierra. Pasar a menos de 3 millones de km de Marte cuenta, porque los controles se mueven por pasos. Las misiones reales apuntan mucho mejor y corrigen los errores pequeños en el camino.",
    "The share of mass thrown out as gas assumes the gas leaves the engine at 4.4 km/s, as in a good hydrogen engine.":
      "El porcentaje de masa expulsada como gas supone que el gas sale del motor a 4.4 km/s, como en un buen motor de hidrógeno.",
    "Sources for Buran: the Smithsonian National Air and Space Museum and RussianSpaceWeb. Source for Venus: NASA's Venus fact sheet.":
      "Fuentes sobre el Burán: el Museo Nacional del Aire y el Espacio del Smithsonian y RussianSpaceWeb. Fuente sobre Venus: la hoja de datos de Venus de la NASA.",
    "The pictures are drawings by ZornScience, not photos.": "Las imágenes son dibujos de ZornScience, no fotos."
  };
  const copy = Object.freeze({title: "Mission Planner", es: Object.freeze(es)});
  const api = Object.freeze({copy});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="mission-planner"]');
  if (root) root.addEventListener("zsa-mp:request-data", event => event.detail.receive(api));
}());
