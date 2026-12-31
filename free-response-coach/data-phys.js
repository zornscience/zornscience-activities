// Written by free-response-coach/tools/build-data.js from tools/src/. Do not edit by hand.
(function () {
  "use strict";
  var questions = [
{
"id": "phys1",
"course": "phys",
"unit": 1,
"kind": "mr",
"minutes": 24,
"url": "https://zornscience.org/science/physics-1/unit-1-kinematics/",
"unitName": {
"en": "Kinematics",
"es": "Cinemática"
},
"en": {
"title": "Two carts side by side",
"intro": [
"Two carts move on straight, parallel tracks. Both carts pass *x* = 0 at time *t* = 0. Cart 1 is moving at +6.0 m/s and has a constant acceleration of −2.0 m/s^{2}. Cart 2 moves at a constant velocity of +2.0 m/s.",
{
"fig": "p1-carts",
"alt": "Two carts side by side at x = 0 on parallel tracks. Cart 1 has a velocity arrow to the right labeled 6.0 m/s. Cart 2 has a shorter velocity arrow to the right labeled 2.0 m/s. Right is the positive x direction."
}
],
"parts": [
{
"id": "A",
"ask": [
"On the axes, <b>draw and label</b> the velocity-time graph of each cart from *t* = 0 to *t* = 6.0 s.",
{
"fig": "p1-vt",
"alt": "Blank velocity-time axes. Time runs from 0 to 6 s and velocity runs from −8 to 8 m/s."
}
],
"points": [
{
"tag": "draw",
"text": "A straight line for Cart 1 that starts at +6.0 m/s and has a negative slope",
"yes": {
"fig": "p1-vt-a",
"alt": "Velocity-time graph. Cart 1 is a straight line from 6 m/s at 0 s, through 0 at 3 s, to −6 m/s at 6 s. Cart 2 is a horizontal dashed line at 2 m/s."
},
"no": {
"fig": "p1-n1",
"alt": "Velocity-time graph. Cart 1 is a straight line that starts at 0 m/s and slopes down to about −8 m/s. Cart 2 is a horizontal dashed line at 2 m/s."
},
"why": "The slope is negative, but the line starts at 0. At *t* = 0, Cart 1 is moving at +6.0 m/s."
},
{
"tag": "draw",
"text": "A Cart 1 line that crosses zero at 3.0 s and reaches −6.0 m/s at 6.0 s",
"yes": {
"fig": "p1-vt-a",
"alt": "Velocity-time graph. Cart 1 is a straight line from 6 m/s at 0 s, through 0 at 3 s, to −6 m/s at 6 s. Cart 2 is a horizontal dashed line at 2 m/s."
},
"no": {
"fig": "p1-n2",
"alt": "Velocity-time graph. Cart 1 is a line from 6 m/s at 0 s to 0 at 3 s, and then it stays at zero. Cart 2 is a horizontal dashed line at 2 m/s."
},
"why": "The acceleration is constant, so Cart 1 does not stay at rest. Its velocity keeps decreasing to −6.0 m/s."
},
{
"tag": "draw",
"text": "A horizontal line for Cart 2 at +2.0 m/s",
"yes": {
"fig": "p1-vt-a",
"alt": "Velocity-time graph. Cart 1 is a straight line from 6 m/s at 0 s, through 0 at 3 s, to −6 m/s at 6 s. Cart 2 is a horizontal dashed line at 2 m/s."
},
"no": {
"fig": "p1-n3",
"alt": "Velocity-time graph. Cart 1 is a straight line from 6 m/s to −6 m/s. Cart 2 is a dashed line that starts at 0 and rises."
},
"why": "A rising line means that the cart speeds up. Cart 2 has a constant velocity, so its line is flat at +2.0 m/s."
}
],
"sample": [
{
"fig": "p1-vt-a",
"alt": "Velocity-time graph. Cart 1 is a straight line from 6 m/s at 0 s, through 0 at 3 s, to −6 m/s at 6 s. Cart 2 is a horizontal dashed line at 2 m/s. The lines cross at 2 s."
}
]
},
{
"id": "B",
"ask": [
"<b>Calculate</b> the time *t* > 0 when the carts are side by side again, and the position *x* where this happens."
],
"points": [
{
"tag": "calc",
"text": "Setting the two position expressions equal: 6.0*t* − ½(2.0)*t*^{2} = 2.0*t*",
"yes": "6.0*t* − 1.0*t*^{2} = 2.0*t*",
"no": "6.0 − 2.0*t* = 2.0",
"why": "This sets the velocities equal. Side by side means equal positions, so set the position expressions equal."
},
{
"tag": "calc",
"text": "*t* = 4.0 s and *x* = 8.0 m",
"yes": "4.0*t* = *t*^{2}, so *t* = 4.0 s. *x* = (2.0)(4.0) = 8.0 m",
"no": "*t* = 4.0 s",
"why": "The question also asks for the position. Put *t* = 4.0 s into either position expression."
}
],
"sample": [
"Cart 1: *x*_{1} = (6.0)*t* + ½(−2.0)*t*^{2}. Cart 2: *x*_{2} = (2.0)*t*.",
"Side by side: 6.0*t* − 1.0*t*^{2} = 2.0*t*, so *t* = 4.0 s. Then *x* = (2.0 m/s)(4.0 s) = 8.0 m."
]
},
{
"id": "C",
"ask": [
"Between *t* = 0 and the time you found in part B, Cart 1 is ahead of Cart 2. <b>Determine</b> the time when Cart 1 is farthest ahead, and <b>calculate</b> how far ahead it is."
],
"points": [
{
"tag": "why",
"text": "Stating or using that the gap is largest when the velocities are equal, at *t* = 2.0 s",
"yes": "The gap grows until both carts have the same velocity. 6.0 − 2.0*t* = 2.0 gives *t* = 2.0 s.",
"no": "Cart 1 is farthest ahead at *t* = 3.0 s, when it stops.",
"why": "Cart 1 is slower than Cart 2 before it stops, so Cart 2 is already catching up. Use equal velocities."
},
{
"tag": "calc",
"text": "A gap of 4.0 m",
"yes": "*x*_{1} = 8.0 m and *x*_{2} = 4.0 m, so Cart 1 is 4.0 m ahead.",
"no": "*x*_{1} = (6.0)(2.0) − (1.0)(2.0)^{2} = 8.0 m, so Cart 1 is 8.0 m ahead.",
"why": "That is the position of Cart 1. How far ahead means the difference: subtract the position of Cart 2, 4.0 m."
}
],
"sample": [
"Cart 1 pulls ahead while it is faster than Cart 2. The gap is largest when the velocities match: 6.0 − 2.0*t* = 2.0, so *t* = 2.0 s.",
"*x*_{1} = (6.0)(2.0) − (1.0)(2.0)^{2} = 8.0 m and *x*_{2} = (2.0)(2.0) = 4.0 m. The gap is 4.0 m. (This is also the area between the two lines on the graph.)"
]
},
{
"id": "D",
"ask": [
"<b>Calculate</b> the total distance Cart 1 travels from *t* = 0 to *t* = 4.0 s."
],
"points": [
{
"tag": "calc",
"text": "Showing that Cart 1 turns around at *t* = 3.0 s, at *x* = 9.0 m",
"yes": "Cart 1 stops when 6.0 − 2.0*t* = 0, at 3.0 s. There *x* = 18 − 9.0 = 9.0 m.",
"no": "Cart 1 turns around during the trip.",
"why": "Good idea, but show where. Find the time when *v* = 0 and the position at that time."
},
{
"tag": "calc",
"text": "Adding the two parts of the trip: 9.0 m + 1.0 m = 10 m",
"yes": "9.0 m forward and 1.0 m back is 10 m in total.",
"no": "*x* = (6.0)(4.0) − (1.0)(4.0)^{2} = 8.0 m, so the distance is 8.0 m.",
"why": "That is the displacement. Distance counts the trip back too: 9.0 m + 1.0 m."
}
],
"sample": [
"Cart 1 stops at *t* = 3.0 s, at *x* = (6.0)(3.0) − (1.0)(3.0)^{2} = 9.0 m. It then moves back to *x* = 8.0 m, which is another 1.0 m.",
"Total distance = 9.0 m + 1.0 m = 10 m."
]
},
{
"id": "E",
"ask": [
"A student claims, \"When the carts are side by side at the time in part B, they must have the same velocity.\" Is the student correct? <b>Justify</b> your answer using your graph."
],
"points": [
{
"tag": "data",
"text": "Saying the student is incorrect, with evidence that the velocities differ at 4.0 s (−2.0 m/s and +2.0 m/s), or that the lines cross at 2.0 s and not at 4.0 s",
"yes": "Not correct. On my graph the lines cross at 2.0 s, not at 4.0 s. At 4.0 s Cart 1 is at −2.0 m/s and Cart 2 is at +2.0 m/s.",
"no": "Not correct, because being at the same position does not mean that they have the same velocity.",
"why": "True, but the question asks you to use the graph. Read the two velocities at 4.0 s."
}
],
"sample": [
"The student is incorrect. Side by side means the positions are equal, not the velocities. At 4.0 s the graph shows Cart 1 at −2.0 m/s and Cart 2 at +2.0 m/s. The velocities are equal only where the lines cross, at 2.0 s."
]
}
],
"watch": "In part D, the answer 8.0 m is the displacement, not the distance. Cart 1 reverses direction before 4.0 s."
},
"es": {
"title": "Dos carritos lado a lado",
"intro": [
"Dos carritos se mueven sobre rieles rectos y paralelos. Los dos pasan por *x* = 0 en el tiempo *t* = 0. El carrito 1 se mueve a +6.0 m/s y tiene una aceleración constante de −2.0 m/s^{2}. El carrito 2 se mueve con una velocidad constante de +2.0 m/s.",
{
"fig": "p1-carts",
"alt": "Dos carritos lado a lado en x = 0 sobre rieles paralelos. El carrito 1 tiene una flecha de velocidad hacia la derecha con la etiqueta 6.0 m/s. El carrito 2 tiene una flecha más corta hacia la derecha con la etiqueta 2.0 m/s. La derecha es la dirección positiva de x."
}
],
"parts": [
{
"id": "A",
"ask": [
"En los ejes, <b>dibuja y rotula</b> la gráfica de velocidad contra tiempo de cada carrito desde *t* = 0 hasta *t* = 6.0 s.",
{
"fig": "p1-vt",
"alt": "Ejes de velocidad contra tiempo en blanco. El tiempo va de 0 a 6 s y la velocidad va de −8 a 8 m/s."
}
],
"points": [
{
"tag": "draw",
"text": "Una línea recta para el carrito 1 que empieza en +6.0 m/s y tiene pendiente negativa",
"yes": {
"fig": "p1-vt-a",
"alt": "Gráfica de velocidad contra tiempo. El carrito 1 es una línea recta que va de 6 m/s en 0 s, pasa por 0 en 3 s y llega a −6 m/s en 6 s. El carrito 2 es una línea discontinua horizontal en 2 m/s."
},
"no": {
"fig": "p1-n1",
"alt": "Gráfica de velocidad contra tiempo. El carrito 1 es una línea recta que empieza en 0 m/s y baja hasta cerca de −8 m/s. El carrito 2 es una línea discontinua horizontal en 2 m/s."
},
"why": "La pendiente es negativa, pero la línea empieza en 0. En *t* = 0, el carrito 1 se mueve a +6.0 m/s."
},
{
"tag": "draw",
"text": "Una línea del carrito 1 que cruza el cero en 3.0 s y llega a −6.0 m/s en 6.0 s",
"yes": {
"fig": "p1-vt-a",
"alt": "Gráfica de velocidad contra tiempo. El carrito 1 es una línea recta que va de 6 m/s en 0 s, pasa por 0 en 3 s y llega a −6 m/s en 6 s. El carrito 2 es una línea discontinua horizontal en 2 m/s."
},
"no": {
"fig": "p1-n2",
"alt": "Gráfica de velocidad contra tiempo. El carrito 1 es una línea que va de 6 m/s en 0 s a 0 en 3 s, y luego se queda en cero. El carrito 2 es una línea discontinua horizontal en 2 m/s."
},
"why": "La aceleración es constante, así que el carrito 1 no se queda en reposo. Su velocidad sigue disminuyendo hasta −6.0 m/s."
},
{
"tag": "draw",
"text": "Una línea horizontal para el carrito 2 en +2.0 m/s",
"yes": {
"fig": "p1-vt-a",
"alt": "Gráfica de velocidad contra tiempo. El carrito 1 es una línea recta que va de 6 m/s en 0 s, pasa por 0 en 3 s y llega a −6 m/s en 6 s. El carrito 2 es una línea discontinua horizontal en 2 m/s."
},
"no": {
"fig": "p1-n3",
"alt": "Gráfica de velocidad contra tiempo. El carrito 1 es una línea recta de 6 m/s a −6 m/s. El carrito 2 es una línea discontinua que empieza en 0 y sube."
},
"why": "Una línea que sube significa que el carrito aumenta su rapidez. El carrito 2 tiene velocidad constante, así que su línea es horizontal en +2.0 m/s."
}
],
"sample": [
{
"fig": "p1-vt-a",
"alt": "Gráfica de velocidad contra tiempo. El carrito 1 es una línea recta que va de 6 m/s en 0 s, pasa por 0 en 3 s y llega a −6 m/s en 6 s. El carrito 2 es una línea discontinua horizontal en 2 m/s. Las líneas se cruzan en 2 s."
}
]
},
{
"id": "B",
"ask": [
"<b>Calcula</b> el tiempo *t* > 0 en el que los carritos vuelven a estar lado a lado y la posición *x* donde esto ocurre."
],
"points": [
{
"tag": "calc",
"text": "Igualar las dos expresiones de posición: 6.0*t* − ½(2.0)*t*^{2} = 2.0*t*",
"yes": "6.0*t* − 1.0*t*^{2} = 2.0*t*",
"no": "6.0 − 2.0*t* = 2.0",
"why": "Esto iguala las velocidades. Lado a lado significa posiciones iguales, así que iguala las expresiones de posición."
},
{
"tag": "calc",
"text": "*t* = 4.0 s y *x* = 8.0 m",
"yes": "4.0*t* = *t*^{2}, así que *t* = 4.0 s. *x* = (2.0)(4.0) = 8.0 m",
"no": "*t* = 4.0 s",
"why": "La pregunta también pide la posición. Sustituye *t* = 4.0 s en cualquiera de las dos expresiones de posición."
}
],
"sample": [
"Carrito 1: *x*_{1} = (6.0)*t* + ½(−2.0)*t*^{2}. Carrito 2: *x*_{2} = (2.0)*t*.",
"Lado a lado: 6.0*t* − 1.0*t*^{2} = 2.0*t*, así que *t* = 4.0 s. Entonces *x* = (2.0 m/s)(4.0 s) = 8.0 m."
]
},
{
"id": "C",
"ask": [
"Entre *t* = 0 y el tiempo que encontraste en la parte B, el carrito 1 va adelante del carrito 2. <b>Determina</b> el tiempo en el que el carrito 1 lleva la mayor ventaja y <b>calcula</b> esa ventaja."
],
"points": [
{
"tag": "why",
"text": "Afirmar o usar que la separación es máxima cuando las velocidades son iguales, en *t* = 2.0 s",
"yes": "La separación aumenta hasta que los dos carritos tienen la misma velocidad. 6.0 − 2.0*t* = 2.0 da *t* = 2.0 s.",
"no": "El carrito 1 lleva la mayor ventaja en *t* = 3.0 s, cuando se detiene.",
"why": "El carrito 1 ya es más lento que el carrito 2 antes de detenerse, así que el carrito 2 ya se acerca. Usa velocidades iguales."
},
{
"tag": "calc",
"text": "Una separación de 4.0 m",
"yes": "*x*_{1} = 8.0 m y *x*_{2} = 4.0 m, así que el carrito 1 va 4.0 m adelante.",
"no": "*x*_{1} = (6.0)(2.0) − (1.0)(2.0)^{2} = 8.0 m, así que el carrito 1 va 8.0 m adelante.",
"why": "Esa es la posición del carrito 1. La ventaja es la diferencia: resta la posición del carrito 2, 4.0 m."
}
],
"sample": [
"El carrito 1 se aleja mientras es más rápido que el carrito 2. La separación es máxima cuando las velocidades son iguales: 6.0 − 2.0*t* = 2.0, así que *t* = 2.0 s.",
"*x*_{1} = (6.0)(2.0) − (1.0)(2.0)^{2} = 8.0 m y *x*_{2} = (2.0)(2.0) = 4.0 m. La separación es de 4.0 m. (También es el área entre las dos líneas de la gráfica.)"
]
},
{
"id": "D",
"ask": [
"<b>Calcula</b> la distancia total que recorre el carrito 1 desde *t* = 0 hasta *t* = 4.0 s."
],
"points": [
{
"tag": "calc",
"text": "Mostrar que el carrito 1 cambia de sentido en *t* = 3.0 s, en *x* = 9.0 m",
"yes": "El carrito 1 se detiene cuando 6.0 − 2.0*t* = 0, en 3.0 s. Ahí *x* = 18 − 9.0 = 9.0 m.",
"no": "El carrito 1 cambia de sentido durante el recorrido.",
"why": "Buena idea, pero muestra dónde. Encuentra el tiempo en el que *v* = 0 y la posición en ese tiempo."
},
{
"tag": "calc",
"text": "Sumar las dos partes del recorrido: 9.0 m + 1.0 m = 10 m",
"yes": "9.0 m hacia adelante y 1.0 m de regreso son 10 m en total.",
"no": "*x* = (6.0)(4.0) − (1.0)(4.0)^{2} = 8.0 m, así que la distancia es 8.0 m.",
"why": "Ese es el desplazamiento. La distancia también cuenta el regreso: 9.0 m + 1.0 m."
}
],
"sample": [
"El carrito 1 se detiene en *t* = 3.0 s, en *x* = (6.0)(3.0) − (1.0)(3.0)^{2} = 9.0 m. Luego regresa a *x* = 8.0 m, que es 1.0 m más.",
"Distancia total = 9.0 m + 1.0 m = 10 m."
]
},
{
"id": "E",
"ask": [
"Un estudiante afirma: \"Cuando los carritos están lado a lado en el tiempo de la parte B, deben tener la misma velocidad\". ¿Tiene razón el estudiante? <b>Justifica</b> tu respuesta con tu gráfica."
],
"points": [
{
"tag": "data",
"text": "Decir que el estudiante no tiene razón, con evidencia de que las velocidades son distintas en 4.0 s (−2.0 m/s y +2.0 m/s) o de que las líneas se cruzan en 2.0 s y no en 4.0 s",
"yes": "No tiene razón. En mi gráfica las líneas se cruzan en 2.0 s, no en 4.0 s. En 4.0 s el carrito 1 va a −2.0 m/s y el carrito 2 a +2.0 m/s.",
"no": "No tiene razón, porque estar en la misma posición no significa tener la misma velocidad.",
"why": "Es cierto, pero la pregunta pide usar la gráfica. Lee las dos velocidades en 4.0 s."
}
],
"sample": [
"El estudiante no tiene razón. Lado a lado significa que las posiciones son iguales, no las velocidades. En 4.0 s la gráfica muestra el carrito 1 a −2.0 m/s y el carrito 2 a +2.0 m/s. Las velocidades son iguales solo donde se cruzan las líneas, en 2.0 s."
]
}
],
"watch": "En la parte D, 8.0 m es el desplazamiento, no la distancia. El carrito 1 cambia de sentido antes de 4.0 s."
}
},
{
"id": "phys2",
"course": "phys",
"unit": 2,
"kind": "tbr",
"minutes": 28,
"url": "https://zornscience.org/science/physics-1/unit-2-force-and-translational-dynamics/",
"unitName": {
"en": "Force and Translational Dynamics",
"es": "Fuerza y dinámica traslacional"
},
"en": {
"title": "Coin on a turntable",
"intro": [
"A coin of mass *m* sits on a level turntable at a distance *r* from the axis. The turntable starts at rest and speeds up very slowly, so the coin's speed is nearly constant during any one turn. The coefficient of static friction between the coin and the turntable is *μ*_{s}. When the coin's speed is greater than *v*_{max}, the coin slips.",
{
"fig": "p2-disk",
"alt": "Two views of a turntable. The top view shows a coin a distance r from the center. The side view shows the coin on top of the turntable, to the right of the vertical axis."
}
],
"parts": [
{
"id": "A",
"ask": [
"The dot represents the coin in the side view, when the coin is to the right of the axis and is moving in a circle without slipping. <b>Draw and label</b> the forces exerted on the coin.",
{
"fig": "p2-coin",
"alt": "A single dot with empty space around it."
}
],
"points": [
{
"tag": "draw",
"text": "An upward normal force and a downward gravitational force of equal length",
"yes": {
"fig": "p2-coin-a",
"alt": "Free-body diagram. The normal force points up and the gravitational force points down with equal length. The static friction force points left, toward the axis."
},
"no": {
"fig": "p2-n1",
"alt": "Free-body diagram. The normal force points up and is about half as long as the gravitational force, which points down. The static friction force points left."
},
"why": "The coin does not move up or down, so these two forces balance. Draw them the same length."
},
{
"tag": "draw",
"text": "A static friction force that points left, toward the axis",
"yes": {
"fig": "p2-coin-a",
"alt": "Free-body diagram. The normal force points up and the gravitational force points down with equal length. The static friction force points left, toward the axis."
},
"no": {
"fig": "p2-n2",
"alt": "Free-body diagram. The normal force points up and the gravitational force points down with equal length. The static friction force points right, away from the axis."
},
"why": "Friction is what keeps the coin in a circle, so it must point toward the axis, to the left."
},
{
"tag": "draw",
"text": "No other forces, such as an outward force or a separate \"centripetal force\"",
"yes": {
"fig": "p2-coin-a",
"alt": "Free-body diagram. The normal force points up and the gravitational force points down with equal length. The static friction force points left, toward the axis."
},
"no": {
"fig": "p2-n3",
"alt": "Free-body diagram with four arrows: the normal force up, the gravitational force down, the static friction force to the left, and one more to the left labeled centripetal force."
},
"why": "\"Centripetal\" describes the direction of the net force. Here friction does that job, so do not add another arrow."
}
],
"sample": [
{
"fig": "p2-coin-a",
"alt": "Free-body diagram. The normal force points up and the gravitational force points down with equal length. The static friction force points left, toward the axis."
}
]
},
{
"id": "B",
"ask": [
"<b>Derive</b> an expression for *v*_{max} in terms of *μ*_{s}, *r*, and physical constants."
],
"points": [
{
"tag": "know",
"text": "Using friction as the net force toward the center: *f*_{s} = *mv*^{2}/*r*",
"yes": "Friction is the only horizontal force, so *f*_{s} = *mv*^{2}/*r*.",
"no": "*F* = *ma*, so *f*_{s} = *ma*.",
"why": "Go one step further. The coin moves in a circle, so its acceleration is *v*^{2}/*r*."
},
{
"tag": "know",
"text": "Using the maximum static friction force *μ*_{s}*F*_{N} with *F*_{N} = *mg*",
"yes": "At *v*_{max} the friction is at its maximum, *μ*_{s}*F*_{N}, and *F*_{N} = *mg*. So *f*_{s} = *μ*_{s}*mg*.",
"no": "*f*_{s} = *μ*_{s}*F*_{N}",
"why": "Good start, but *F*_{N} is not a given quantity. The turntable is level, so *F*_{N} = *mg*."
},
{
"tag": "calc",
"text": "A correct final expression: *v*_{max} = √(*μ*_{s}*gr*)",
"yes": "*v*_{max} = √(*μ*_{s}*gr*)",
"no": "*v*_{max}^{2} = *μ*_{s}*gr*",
"why": "One step left. The question asks for *v*_{max}, so take the square root."
}
],
"sample": [
"Friction is the only horizontal force, so *f*_{s} = *mv*^{2}/*r*.",
"At the greatest speed, *f*_{s} = *μ*_{s}*F*_{N} = *μ*_{s}*mg*. Then *μ*_{s}*mg* = *mv*_{max}^{2}/*r*.",
"*v*_{max} = √(*μ*_{s}*gr*)"
]
},
{
"id": "C",
"ask": [
"On the axes, <b>sketch</b> the magnitude of the friction force on the coin as a function of the coin's speed, from rest to *v*_{max}. On the vertical axis, label the friction force at *v*_{max} in terms of given quantities and physical constants.",
{
"fig": "p2-fv",
"alt": "Blank axes for friction force against speed. The speed v max is marked on the horizontal axis."
}
],
"points": [
{
"tag": "draw",
"text": "A curve that starts at zero force at zero speed",
"yes": {
"fig": "p2-fv-a",
"alt": "The friction force starts at zero and rises along a curve that gets steeper. It ends at the speed v max, where the force is mu s times m times g."
},
"no": {
"fig": "p2-c1",
"alt": "The friction force starts well above zero at zero speed and rises along a curve to mu s times m times g at v max."
},
"why": "At rest the coin needs no force toward the center, so friction is zero. Start the curve at the origin."
},
{
"tag": "draw",
"text": "A curve that gets steeper as speed increases",
"yes": {
"fig": "p2-fv-a",
"alt": "The friction force starts at zero and rises along a curve that gets steeper. It ends at the speed v max, where the force is mu s times m times g."
},
"no": {
"fig": "p2-c2",
"alt": "The friction force rises in a straight line from zero to mu s times m times g at v max."
},
"why": "Friction depends on *v*^{2}, not on *v*. The graph is a curve that gets steeper."
},
{
"tag": "draw",
"text": "A curve that ends at *v*_{max} with the force labeled *μ*_{s}*mg*",
"yes": {
"fig": "p2-fv-a",
"alt": "The friction force starts at zero and rises along a curve that gets steeper. It ends at the speed v max, where the force is mu s times m times g."
},
"no": {
"fig": "p2-c3",
"alt": "The friction force starts at zero and rises along a curve that gets steeper. It ends at the speed v max, where the force is labeled f max."
},
"why": "The label must use given quantities. At *v*_{max} the friction force is *μ*_{s}*mg*."
}
],
"sample": [
{
"fig": "p2-fv-a",
"alt": "The friction force starts at zero and rises along a curve that gets steeper. It ends at the speed v max, where the force is mu s times m times g."
}
]
},
{
"id": "D.i",
"ask": [
"The coin is replaced by a coin of mass 2*m* made of the same metal, at the same distance *r*. Is the greatest speed without slipping now greater than, less than, or equal to *v*_{max}? <b>Justify</b> your answer."
],
"points": [
{
"tag": "why",
"text": "\"Equal to,\" because mass cancels: doubling *m* doubles both the friction force needed and the maximum friction force available",
"yes": "Equal to. A coin with twice the mass needs twice the friction, but the maximum friction doubles too, so the mass cancels.",
"no": "Less than, because the heavier coin is harder to keep in a circle.",
"why": "It does need more force, but the maximum friction force also doubles. The two effects cancel."
}
],
"sample": [
"Equal to. The expression *v*_{max} = √(*μ*_{s}*gr*) does not contain mass. The heavier coin needs twice the friction force, but the turntable can also exert twice as much."
]
},
{
"id": "D.ii",
"ask": [
"Two identical coins now sit on the turntable at the same time, one at distance *r* and one at distance 2*r*. The turntable slowly speeds up from rest. Which coin slips first? <b>Justify</b> your answer."
],
"points": [
{
"tag": "why",
"text": "Saying that both coins have the same period, so the coin at 2*r* always moves twice as fast",
"yes": "Both coins go around in the same time, but the outer one travels twice as far. So it moves twice as fast.",
"no": "Both coins are on the same turntable, so they have the same speed.",
"why": "They have the same period, not the same speed. The outer coin covers a bigger circle in the same time."
},
{
"tag": "why",
"text": "Concluding that the coin at 2*r* slips first, because it needs twice the friction force (*mv*^{2}/*r* with 2*v* and 2*r*) while both coins have the same maximum friction force",
"yes": "The outer coin slips first. It needs *m*(2*v*)^{2}/(2*r*), twice as much friction, but both coins have the same maximum friction.",
"no": "The outer coin slips first, because it is moving faster.",
"why": "It is faster, but its circle is also bigger. Compare the force needed, twice as much, with the maximum friction, the same for both."
}
],
"sample": [
"The coins go around together, so they have the same period. The outer coin travels twice as far in that time, so its speed is twice as great.",
"The friction force needed is *m*(2*v*)^{2}/(2*r*) = 2*mv*^{2}/*r*, twice the force the inner coin needs. Both coins have the same maximum friction force *μ*_{s}*mg*, so the coin at 2*r* slips first."
]
}
],
"watch": "*v*_{max} is larger at 2*r*, but only by a factor of √2. The outer coin's actual speed is larger by a factor of 2, so it still slips first."
},
"es": {
"title": "Una moneda en la tornamesa",
"intro": [
"Una moneda de masa *m* está sobre una tornamesa horizontal, a una distancia *r* del eje. La tornamesa parte del reposo y aumenta su rapidez muy despacio, así que la rapidez de la moneda es casi constante en cada vuelta. El coeficiente de fricción estática entre la moneda y la tornamesa es *μ*_{s}. Cuando la rapidez de la moneda es mayor que *v*_{máx}, la moneda se desliza.",
{
"fig": "p2-disk",
"alt": "Dos vistas de una tornamesa. La vista desde arriba muestra una moneda a una distancia r del centro. La vista de lado muestra la moneda encima de la tornamesa, a la derecha del eje vertical."
}
],
"parts": [
{
"id": "A",
"ask": [
"El punto representa la moneda en la vista de lado, cuando está a la derecha del eje y se mueve en un círculo sin deslizarse. <b>Dibuja y rotula</b> las fuerzas que se ejercen sobre la moneda.",
{
"fig": "p2-coin",
"alt": "Un solo punto con espacio vacío alrededor."
}
],
"points": [
{
"tag": "draw",
"text": "Una fuerza normal hacia arriba y una fuerza gravitacional hacia abajo de igual longitud",
"yes": {
"fig": "p2-coin-a",
"alt": "Diagrama de cuerpo libre. La fuerza normal apunta hacia arriba y la fuerza gravitacional apunta hacia abajo con igual longitud. La fuerza de fricción estática apunta a la izquierda, hacia el eje."
},
"no": {
"fig": "p2-n1",
"alt": "Diagrama de cuerpo libre. La fuerza normal apunta hacia arriba y mide cerca de la mitad de la fuerza gravitacional, que apunta hacia abajo. La fuerza de fricción estática apunta a la izquierda."
},
"why": "La moneda no se mueve hacia arriba ni hacia abajo, así que estas dos fuerzas se equilibran. Dibújalas de la misma longitud."
},
{
"tag": "draw",
"text": "Una fuerza de fricción estática que apunta a la izquierda, hacia el eje",
"yes": {
"fig": "p2-coin-a",
"alt": "Diagrama de cuerpo libre. La fuerza normal apunta hacia arriba y la fuerza gravitacional apunta hacia abajo con igual longitud. La fuerza de fricción estática apunta a la izquierda, hacia el eje."
},
"no": {
"fig": "p2-n2",
"alt": "Diagrama de cuerpo libre. La fuerza normal apunta hacia arriba y la fuerza gravitacional apunta hacia abajo con igual longitud. La fuerza de fricción estática apunta a la derecha, en dirección opuesta al eje."
},
"why": "La fricción es lo que mantiene la moneda en un círculo, así que tiene que apuntar hacia el eje, a la izquierda."
},
{
"tag": "draw",
"text": "No incluir otras fuerzas, como una fuerza hacia afuera o una \"fuerza centrípeta\" aparte",
"yes": {
"fig": "p2-coin-a",
"alt": "Diagrama de cuerpo libre. La fuerza normal apunta hacia arriba y la fuerza gravitacional apunta hacia abajo con igual longitud. La fuerza de fricción estática apunta a la izquierda, hacia el eje."
},
"no": {
"fig": "p2-n3",
"alt": "Diagrama de cuerpo libre con cuatro flechas: la fuerza normal hacia arriba, la fuerza gravitacional hacia abajo, la fuerza de fricción estática a la izquierda y una más a la izquierda rotulada fuerza centrípeta."
},
"why": "\"Centrípeta\" describe la dirección de la fuerza neta. Aquí la fricción cumple esa función, así que no agregues otra flecha."
}
],
"sample": [
{
"fig": "p2-coin-a",
"alt": "Diagrama de cuerpo libre. La fuerza normal apunta hacia arriba y la fuerza gravitacional apunta hacia abajo con igual longitud. La fuerza de fricción estática apunta a la izquierda, hacia el eje."
}
]
},
{
"id": "B",
"ask": [
"<b>Deduce</b> una expresión para *v*_{máx} en términos de *μ*_{s}, *r* y constantes físicas."
],
"points": [
{
"tag": "know",
"text": "Usar la fricción como la fuerza neta hacia el centro: *f*_{s} = *mv*^{2}/*r*",
"yes": "La fricción es la única fuerza horizontal, así que *f*_{s} = *mv*^{2}/*r*.",
"no": "*F* = *ma*, así que *f*_{s} = *ma*.",
"why": "Da un paso más. La moneda se mueve en un círculo, así que su aceleración es *v*^{2}/*r*."
},
{
"tag": "know",
"text": "Usar la fuerza de fricción estática máxima *μ*_{s}*F*_{N} con *F*_{N} = *mg*",
"yes": "En *v*_{máx} la fricción es máxima, *μ*_{s}*F*_{N}, y *F*_{N} = *mg*. Entonces *f*_{s} = *μ*_{s}*mg*.",
"no": "*f*_{s} = *μ*_{s}*F*_{N}",
"why": "Buen inicio, pero *F*_{N} no es una cantidad dada. La tornamesa es horizontal, así que *F*_{N} = *mg*."
},
{
"tag": "calc",
"text": "Una expresión final correcta: *v*_{máx} = √(*μ*_{s}*gr*)",
"yes": "*v*_{máx} = √(*μ*_{s}*gr*)",
"no": "*v*_{máx}^{2} = *μ*_{s}*gr*",
"why": "Falta un paso. La pregunta pide *v*_{máx}, así que saca la raíz cuadrada."
}
],
"sample": [
"La fricción es la única fuerza horizontal, así que *f*_{s} = *mv*^{2}/*r*.",
"Con la rapidez máxima, *f*_{s} = *μ*_{s}*F*_{N} = *μ*_{s}*mg*. Entonces *μ*_{s}*mg* = *mv*_{máx}^{2}/*r*.",
"*v*_{máx} = √(*μ*_{s}*gr*)"
]
},
{
"id": "C",
"ask": [
"En los ejes, <b>bosqueja</b> la magnitud de la fuerza de fricción sobre la moneda en función de su rapidez, desde el reposo hasta *v*_{máx}. En el eje vertical, rotula la fuerza de fricción en *v*_{máx} en términos de las cantidades dadas y constantes físicas.",
{
"fig": "p2-fv",
"alt": "Ejes en blanco de fuerza de fricción contra rapidez. La rapidez v máx está marcada en el eje horizontal."
}
],
"points": [
{
"tag": "draw",
"text": "Una curva que empieza en fuerza cero cuando la rapidez es cero",
"yes": {
"fig": "p2-fv-a",
"alt": "La fuerza de fricción empieza en cero y sube por una curva cada vez más inclinada. Termina en la rapidez v máx, donde la fuerza es mu s por m por g."
},
"no": {
"fig": "p2-c1",
"alt": "La fuerza de fricción empieza muy por encima de cero cuando la rapidez es cero y sube por una curva hasta mu s por m por g en v máx."
},
"why": "En reposo la moneda no necesita una fuerza hacia el centro, así que la fricción es cero. Empieza la curva en el origen."
},
{
"tag": "draw",
"text": "Una curva cada vez más inclinada al aumentar la rapidez",
"yes": {
"fig": "p2-fv-a",
"alt": "La fuerza de fricción empieza en cero y sube por una curva cada vez más inclinada. Termina en la rapidez v máx, donde la fuerza es mu s por m por g."
},
"no": {
"fig": "p2-c2",
"alt": "La fuerza de fricción sube en línea recta desde cero hasta mu s por m por g en v máx."
},
"why": "La fricción depende de *v*^{2}, no de *v*. La gráfica es una curva cada vez más inclinada."
},
{
"tag": "draw",
"text": "Una curva que termina en *v*_{máx} con la fuerza rotulada *μ*_{s}*mg*",
"yes": {
"fig": "p2-fv-a",
"alt": "La fuerza de fricción empieza en cero y sube por una curva cada vez más inclinada. Termina en la rapidez v máx, donde la fuerza es mu s por m por g."
},
"no": {
"fig": "p2-c3",
"alt": "La fuerza de fricción empieza en cero y sube por una curva cada vez más inclinada. Termina en la rapidez v máx, donde la fuerza está rotulada f máx."
},
"why": "El rótulo tiene que usar cantidades dadas. En *v*_{máx} la fuerza de fricción es *μ*_{s}*mg*."
}
],
"sample": [
{
"fig": "p2-fv-a",
"alt": "La fuerza de fricción empieza en cero y sube por una curva cada vez más inclinada. Termina en la rapidez v máx, donde la fuerza es mu s por m por g."
}
]
},
{
"id": "D.i",
"ask": [
"Se cambia la moneda por una de masa 2*m* hecha del mismo metal, a la misma distancia *r*. ¿La mayor rapidez sin deslizarse es ahora mayor que, menor que o igual a *v*_{máx}? <b>Justifica</b> tu respuesta."
],
"points": [
{
"tag": "why",
"text": "\"Igual a\", porque la masa se cancela: al duplicar *m* se duplican tanto la fuerza de fricción necesaria como la fuerza de fricción máxima disponible",
"yes": "Igual a. Una moneda con el doble de masa necesita el doble de fricción, pero la fricción máxima también se duplica, así que la masa se cancela.",
"no": "Menor que, porque es más difícil mantener en un círculo la moneda más pesada.",
"why": "Sí necesita más fuerza, pero la fuerza de fricción máxima también se duplica. Los dos efectos se cancelan."
}
],
"sample": [
"Igual a. La expresión *v*_{máx} = √(*μ*_{s}*gr*) no contiene la masa. La moneda más pesada necesita el doble de fuerza de fricción, pero la tornamesa también puede ejercer el doble."
]
},
{
"id": "D.ii",
"ask": [
"Ahora hay dos monedas idénticas sobre la tornamesa al mismo tiempo, una a una distancia *r* y otra a una distancia 2*r*. La tornamesa aumenta su rapidez despacio desde el reposo. ¿Cuál moneda se desliza primero? <b>Justifica</b> tu respuesta."
],
"points": [
{
"tag": "why",
"text": "Decir que las dos monedas tienen el mismo periodo, así que la moneda en 2*r* siempre se mueve al doble de rapidez",
"yes": "Las dos monedas dan la vuelta en el mismo tiempo, pero la de afuera recorre el doble. Así que se mueve al doble de rapidez.",
"no": "Las dos monedas están en la misma tornamesa, así que tienen la misma rapidez.",
"why": "Tienen el mismo periodo, no la misma rapidez. La moneda de afuera recorre un círculo más grande en el mismo tiempo."
},
{
"tag": "why",
"text": "Concluir que la moneda en 2*r* se desliza primero, porque necesita el doble de fuerza de fricción (*mv*^{2}/*r* con 2*v* y 2*r*) y las dos monedas tienen la misma fuerza de fricción máxima",
"yes": "La moneda de afuera se desliza primero. Necesita *m*(2*v*)^{2}/(2*r*), el doble de fricción, pero las dos monedas tienen la misma fricción máxima.",
"no": "La moneda de afuera se desliza primero, porque se mueve más rápido.",
"why": "Más rápido, pero en un círculo más grande. Compara la fuerza necesaria, el doble, con la fricción máxima, igual para las dos."
}
],
"sample": [
"Las monedas giran juntas, así que tienen el mismo periodo. La moneda de afuera recorre el doble de distancia en ese tiempo, así que su rapidez es el doble.",
"La fuerza de fricción necesaria es *m*(2*v*)^{2}/(2*r*) = 2*mv*^{2}/*r*, el doble de la que necesita la moneda de adentro. Las dos monedas tienen la misma fuerza de fricción máxima *μ*_{s}*mg*, así que la moneda en 2*r* se desliza primero."
]
}
],
"watch": "*v*_{máx} es mayor en 2*r*, pero solo por un factor de √2. La rapidez real de la moneda de afuera es mayor por un factor de 2, así que de todos modos se desliza primero."
}
},
{
"id": "phys3",
"course": "phys",
"unit": 3,
"kind": "qqt",
"minutes": 19,
"url": "https://zornscience.org/science/physics-1/unit-3-work-energy-and-power/",
"unitName": {
"en": "Work, Energy, and Power",
"es": "Trabajo, energía y potencia"
},
"en": {
"title": "Steep ramp or shallow ramp?",
"intro": [
"Two identical boxes are released from rest at the same height *h* on two ramps. Ramp 1 is steep and Ramp 2 is shallow. The coefficient of kinetic friction *μ* is the same for both ramps, and both boxes slide to the bottom.",
{
"fig": "p3-two",
"alt": "Two ramps with the same height h. Ramp 1 is steep with angle theta 1. Ramp 2 is longer and shallow with angle theta 2. A box sits at the top of each ramp."
}
],
"parts": [
{
"id": "A",
"ask": [
"At the bottom, is the speed of the box on Ramp 1 <b>greater than</b>, <b>less than</b>, or <b>equal to</b> the speed of the box on Ramp 2? Without using or manipulating equations, <b>justify</b> your answer. Discuss both the gravitational potential energy and the friction force."
],
"points": [
{
"tag": "why",
"text": "Choosing \"greater than\" with an attempt at a relevant justification",
"yes": "Greater than. The box on Ramp 1 loses less energy to friction, so it is faster at the bottom.",
"no": "Greater than.",
"why": "A choice with no reason does not earn the point. Add at least one relevant reason."
},
{
"tag": "why",
"text": "Reasoning that both box-Earth systems lose the same amount of gravitational potential energy, because the boxes and the heights are the same",
"yes": "The boxes are the same and start at the same height, so both systems lose the same amount of gravitational potential energy.",
"no": "The boxes start with gravitational potential energy that turns into kinetic energy.",
"why": "True for any ramp. Compare the two: same boxes and same height, so the same loss of potential energy."
},
{
"tag": "why",
"text": "Reasoning that friction dissipates more energy on Ramp 2, because the friction force is larger on a shallow ramp and acts over a longer distance",
"yes": "On the shallow ramp the friction force is larger and the box slides farther, so friction dissipates more energy there.",
"no": "Ramp 2 has more friction.",
"why": "More friction force, a longer distance, or both? Say both, and link them to the energy dissipated."
}
],
"sample": [
"Greater than. Both boxes start at the same height, so both systems lose the same gravitational potential energy.",
"On the shallow ramp the box presses harder against the surface, so the friction force is larger. The box also slides a longer distance. More energy becomes thermal energy on Ramp 2, so less is left as kinetic energy. The box on Ramp 1 is faster."
]
},
{
"id": "B",
"ask": [
"A box slides from rest at height *h* to the bottom of a ramp with angle *θ*. <b>Derive</b> an expression for its speed *v* at the bottom in terms of *h*, *θ*, *μ*, and physical constants."
],
"points": [
{
"tag": "know",
"text": "An energy equation that includes friction: *mgh* − *f*_{k}*d* = ½*mv*^{2}",
"yes": "*mgh* − *f*_{k}*d* = ½*mv*^{2}",
"no": "*mgh* = ½*mv*^{2}",
"why": "This leaves out friction. Subtract the energy that friction dissipates, *f*_{k}*d*."
},
{
"tag": "know",
"text": "Using *f*_{k} = *μmg* cos *θ* and *d* = *h*/sin *θ*",
"yes": "*f*_{k} = *μF*_{N} = *μmg* cos *θ*, and *d* = *h*/sin *θ*",
"no": "*f*_{k} = *μmg*, and *d* = *h*/sin *θ*",
"why": "The distance is right. On a ramp the normal force is *mg* cos *θ*, not *mg*."
},
{
"tag": "calc",
"text": "A correct final expression: *v* = √[2*gh*(1 − *μ* cos *θ*/sin *θ*)]",
"yes": "*v* = √[2*gh*(1 − *μ* cos *θ*/sin *θ*)]",
"no": "*v* = √[2(*gh* − *μgd* cos *θ*)]",
"why": "The physics is right, but *d* is not one of the allowed quantities. Replace it with *h*/sin *θ*."
}
],
"sample": [
"*mgh* − *f*_{k}*d* = ½*mv*^{2}, with *f*_{k} = *μmg* cos *θ* and *d* = *h*/sin *θ*",
"*mgh* − *μmgh* cos *θ*/sin *θ* = ½*mv*^{2}",
"*v* = √[2*gh*(1 − *μ* cos *θ*/sin *θ*)]"
]
},
{
"id": "C",
"ask": [
"<b>Explain</b> how your expression from part B supports your answer to part A."
],
"points": [
{
"tag": "why",
"text": "Stating that when *θ* gets smaller, cos *θ* increases and sin *θ* decreases, so the friction term *μ* cos *θ*/sin *θ* gets larger",
"yes": "When the angle is smaller, cos *θ* goes up and sin *θ* goes down, so *μ* cos *θ*/sin *θ* is larger for Ramp 2.",
"no": "The expression has *θ* in it, so the speed depends on the angle.",
"why": "Depends on it how? Say what happens to cos *θ*, sin *θ*, and the friction term when *θ* gets smaller."
},
{
"tag": "why",
"text": "Concluding that a larger friction term gives a smaller *v*, so the box on the steep ramp is faster, which agrees with part A",
"yes": "A bigger number is subtracted from 1 for Ramp 2, so *v* is smaller there. The box on Ramp 1 is faster, like I said in part A.",
"no": "This agrees with my answer to part A.",
"why": "Show the agreement. A larger friction term makes *v* smaller, so the box on the steep ramp is faster."
}
],
"sample": [
"The height *h* is the same for both ramps, so only the friction term is different. A smaller angle has a larger cosine and a smaller sine, so cos *θ*/sin *θ* is larger for Ramp 2.",
"A larger number is subtracted from 1, so *v* is smaller for Ramp 2. The box on Ramp 1 is faster, as stated in part A."
]
}
],
"watch": "\"Same height means same speed\" is true only when friction is negligible."
},
"es": {
"title": "¿Rampa muy inclinada o poco inclinada?",
"intro": [
"Dos cajas idénticas se sueltan desde el reposo a la misma altura *h* en dos rampas. La rampa 1 es muy inclinada y la rampa 2 es poco inclinada. El coeficiente de fricción cinética *μ* es el mismo en las dos rampas y las dos cajas se deslizan hasta abajo.",
{
"fig": "p3-two",
"alt": "Dos rampas con la misma altura h. La rampa 1 es muy inclinada, con ángulo theta 1. La rampa 2 es más larga y poco inclinada, con ángulo theta 2. Hay una caja en la parte de arriba de cada rampa."
}
],
"parts": [
{
"id": "A",
"ask": [
"Abajo, ¿la rapidez de la caja de la rampa 1 es <b>mayor que</b>, <b>menor que</b> o <b>igual a</b> la rapidez de la caja de la rampa 2? Sin usar ni manipular ecuaciones, <b>justifica</b> tu respuesta. Habla tanto de la energía potencial gravitacional como de la fuerza de fricción."
],
"points": [
{
"tag": "why",
"text": "Elegir \"mayor que\" con un intento de justificación pertinente",
"yes": "Mayor que. La caja de la rampa 1 pierde menos energía por la fricción, así que es más rápida abajo.",
"no": "Mayor que.",
"why": "Una elección sin razón no gana el punto. Agrega al menos una razón pertinente."
},
{
"tag": "why",
"text": "Razonar que los dos sistemas caja-Tierra pierden la misma cantidad de energía potencial gravitacional, porque las cajas y las alturas son iguales",
"yes": "Las cajas son iguales y empiezan a la misma altura, así que los dos sistemas pierden la misma cantidad de energía potencial gravitacional.",
"no": "Las cajas empiezan con energía potencial gravitacional que se convierte en energía cinética.",
"why": "Eso es cierto en cualquier rampa. Compara las dos: cajas iguales y misma altura, así que pierden la misma energía potencial."
},
{
"tag": "why",
"text": "Razonar que la fricción disipa más energía en la rampa 2, porque la fuerza de fricción es mayor en una rampa poco inclinada y actúa en una distancia más larga",
"yes": "En la rampa poco inclinada la fuerza de fricción es mayor y la caja se desliza más lejos, así que ahí la fricción disipa más energía.",
"no": "La rampa 2 tiene más fricción.",
"why": "¿Más fuerza de fricción, más distancia o las dos? Di las dos y relaciónalas con la energía disipada."
}
],
"sample": [
"Mayor que. Las dos cajas empiezan a la misma altura, así que los dos sistemas pierden la misma energía potencial gravitacional.",
"En la rampa poco inclinada la caja presiona más contra la superficie, así que la fuerza de fricción es mayor. La caja también se desliza una distancia más larga. En la rampa 2 más energía se convierte en energía térmica, así que queda menos energía cinética. La caja de la rampa 1 es más rápida."
]
},
{
"id": "B",
"ask": [
"Una caja se desliza desde el reposo a una altura *h* hasta la parte de abajo de una rampa con ángulo *θ*. <b>Deduce</b> una expresión para su rapidez *v* abajo en términos de *h*, *θ*, *μ* y constantes físicas."
],
"points": [
{
"tag": "know",
"text": "Una ecuación de energía que incluye la fricción: *mgh* − *f*_{k}*d* = ½*mv*^{2}",
"yes": "*mgh* − *f*_{k}*d* = ½*mv*^{2}",
"no": "*mgh* = ½*mv*^{2}",
"why": "Aquí falta la fricción. Resta la energía que disipa la fricción, *f*_{k}*d*."
},
{
"tag": "know",
"text": "Usar *f*_{k} = *μmg* cos *θ* y *d* = *h*/sen *θ*",
"yes": "*f*_{k} = *μF*_{N} = *μmg* cos *θ*, y *d* = *h*/sen *θ*",
"no": "*f*_{k} = *μmg*, y *d* = *h*/sen *θ*",
"why": "La distancia está bien. En una rampa la fuerza normal es *mg* cos *θ*, no *mg*."
},
{
"tag": "calc",
"text": "Una expresión final correcta: *v* = √[2*gh*(1 − *μ* cos *θ*/sen *θ*)]",
"yes": "*v* = √[2*gh*(1 − *μ* cos *θ*/sen *θ*)]",
"no": "*v* = √[2(*gh* − *μgd* cos *θ*)]",
"why": "La física está bien, pero *d* no es una de las cantidades permitidas. Sustitúyela por *h*/sen *θ*."
}
],
"sample": [
"*mgh* − *f*_{k}*d* = ½*mv*^{2}, con *f*_{k} = *μmg* cos *θ* y *d* = *h*/sen *θ*",
"*mgh* − *μmgh* cos *θ*/sen *θ* = ½*mv*^{2}",
"*v* = √[2*gh*(1 − *μ* cos *θ*/sen *θ*)]"
]
},
{
"id": "C",
"ask": [
"<b>Explica</b> cómo tu expresión de la parte B apoya tu respuesta de la parte A."
],
"points": [
{
"tag": "why",
"text": "Decir que cuando *θ* es menor, cos *θ* aumenta y sen *θ* disminuye, así que el término de fricción *μ* cos *θ*/sen *θ* es mayor",
"yes": "Cuando el ángulo es menor, cos *θ* aumenta y sen *θ* disminuye, así que *μ* cos *θ*/sen *θ* es mayor en la rampa 2.",
"no": "La expresión tiene *θ*, así que la rapidez depende del ángulo.",
"why": "¿Cómo depende? Di qué les pasa a cos *θ*, a sen *θ* y al término de fricción cuando *θ* es menor."
},
{
"tag": "why",
"text": "Concluir que un término de fricción mayor da una *v* menor, así que la caja de la rampa más inclinada es más rápida, lo que coincide con la parte A",
"yes": "En la rampa 2 se resta de 1 un número más grande, así que *v* es menor ahí. La caja de la rampa 1 es más rápida, como dije en la parte A.",
"no": "Esto coincide con mi respuesta de la parte A.",
"why": "Muestra en qué coincide. Un término de fricción mayor hace menor a *v*, así que la caja de la rampa más inclinada es más rápida."
}
],
"sample": [
"La altura *h* es la misma en las dos rampas, así que solo cambia el término de fricción. Un ángulo menor tiene un coseno mayor y un seno menor, así que cos *θ*/sen *θ* es mayor en la rampa 2.",
"En la rampa 2 se resta de 1 un número más grande, así que *v* es menor. La caja de la rampa 1 es más rápida, como en la parte A."
]
}
],
"watch": "\"Misma altura significa misma rapidez\" solo es cierto cuando la fricción es despreciable."
}
},
{
"id": "phys4",
"course": "phys",
"unit": 4,
"kind": "lab",
"minutes": 24,
"url": "https://zornscience.org/science/physics-1/unit-4-linear-momentum/",
"unitName": {
"en": "Linear Momentum",
"es": "Cantidad de movimiento lineal"
},
"en": {
"title": "Sticky carts",
"intro": [
"A spring launcher always gives Cart A the same speed *v*_{0} on a level, low-friction track. Cart A hits Cart B, which is at rest, and the carts stick together. A photogate measures the speed *v* of the joined carts. Students can change the mass *M* of Cart B by adding known masses, and they have a balance only for Cart B. They want to determine *v*_{0} and the mass *m*_{A} of Cart A.",
{
"fig": "p4-lab",
"alt": "A launcher at the left sends Cart A to the right at speed v 0. Cart B, loaded with added masses, is at rest. A photogate stands farther to the right."
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Describe</b> a procedure the students could use to collect the data they need. Include the quantities to measure, how to measure them, and one step that reduces experimental uncertainty."
],
"points": [
{
"tag": "plan",
"text": "Measuring the total mass *M* of Cart B and the speed *v* of the joined carts for at least four or five different values of *M*",
"yes": "Put Cart B on the balance to get *M*. Launch Cart A and read *v* of the joined carts from the photogate. Do this for five different masses.",
"no": "Measure *M* with the balance, launch Cart A, and read *v* from the photogate.",
"why": "One value of *M* gives one point, not a graph. Say that you repeat it for at least four or five masses."
},
{
"tag": "plan",
"text": "A valid step that reduces uncertainty, such as several trials at each mass with the average of *v*, or checking that the track is level",
"yes": "Do three trials with each mass and average the speeds.",
"no": "Be careful and measure everything accurately.",
"why": "Too vague to follow. Name one step, such as three trials at each mass and the average of *v*."
}
],
"sample": [
"Measure the mass *M* of Cart B with its added masses on the balance. Place Cart B at rest before the photogate. Launch Cart A so the carts stick together, and record the speed *v* from the photogate.",
"Do three trials and average *v*. Repeat with at least five values of *M*. Check that the track is level so that no net external force acts along it."
]
},
{
"id": "B",
"ask": [
"The students graph 1/*v* on the vertical axis and *M* on the horizontal axis. <b>Show that</b> the graph should be a straight line, and <b>explain</b> how to use it to <b>find</b> *v*_{0} and *m*_{A}."
],
"points": [
{
"tag": "know",
"text": "Using conservation of momentum to show that 1/*v* = [1/(*m*_{A}*v*_{0})]*M* + 1/*v*_{0}",
"yes": "*m*_{A}*v*_{0} = (*m*_{A} + *M*)*v*, so 1/*v* = [1/(*m*_{A}*v*_{0})]*M* + 1/*v*_{0}. This has the form *y* = *mx* + *b*.",
"no": "*m*_{A}*v*_{0} = (*m*_{A} + *M*)*v*, so the graph is a straight line.",
"why": "The starting equation is right, but the line is not shown yet. Solve for 1/*v* to get the form *y* = *mx* + *b*."
},
{
"tag": "why",
"text": "Stating that the vertical intercept is 1/*v*_{0} and the slope is 1/(*m*_{A}*v*_{0}) (or that *m*_{A} is the intercept divided by the slope)",
"yes": "The intercept is 1/*v*_{0}, and the slope is 1/(*m*_{A}*v*_{0}).",
"no": "Use the slope and the intercept to find *v*_{0} and *m*_{A}.",
"why": "Say what each one equals: the intercept is 1/*v*_{0}, and the slope is 1/(*m*_{A}*v*_{0})."
}
],
"sample": [
"*m*_{A}*v*_{0} = (*m*_{A} + *M*)*v*, so 1/*v* = (*m*_{A} + *M*)/(*m*_{A}*v*_{0}) = [1/(*m*_{A}*v*_{0})]*M* + 1/*v*_{0}.",
"The intercept is 1/*v*_{0}, so *v*_{0} = 1/intercept. The slope is 1/(*m*_{A}*v*_{0}), so *m*_{A} = intercept/slope."
]
},
{
"id": "C.i",
"ask": [
"One group recorded the data in the table. <b>Complete</b> the table.",
{
"table": [
[
"*M* (kg)",
"*v* (m/s)",
"1/*v* (s/m)"
],
[
"0.25",
"0.53",
""
],
[
"0.50",
"0.41",
""
],
[
"0.75",
"0.32",
""
],
[
"1.00",
"0.27",
""
],
[
"1.25",
"0.23",
""
]
]
}
],
"points": [
{
"tag": "calc",
"text": "Five correct values: 1.89, 2.44, 3.13, 3.70, and 4.35 s/m (values rounded to two digits are also correct)",
"yes": "1.89, 2.44, 3.13, 3.70, 4.35",
"no": "1.89, 2.44, 3.33, 3.70, 4.35",
"why": "Four are right, but 1/0.32 = 3.13, not 3.33. All five are needed, so check each one on your calculator."
}
],
"sample": [
"1/*v* (s/m): 1.89, 2.44, 3.13, 3.70, 4.35"
]
},
{
"id": "C.ii",
"ask": [
"<b>Plot</b> 1/*v* as a function of *M* on the grid. Label the axes with quantities, units, and a numbered scale. <b>Draw</b> a straight line of best fit.",
{
"fig": "grid",
"alt": "Blank grid, 10 large squares wide and 8 large squares tall, with no labels."
}
],
"points": [
{
"tag": "draw",
"text": "Axes labeled with quantities and units, with a linear scale that uses at least half of the grid",
"yes": {
"fig": "p4-lab-a",
"alt": "Graph with axes labeled 1 over v in seconds per meter and M in kilograms, an even scale, five points in a rising line and a straight line of best fit."
},
"no": {
"fig": "p4-n1",
"alt": "The same graph with the axes labeled only 1 over v and M, with no units."
},
"why": "The scale is fine, but the units are missing. Write 1/*v* (s/m) and *M* (kg)."
},
{
"tag": "draw",
"text": "Correctly plotting the five points",
"yes": {
"fig": "p4-lab-a",
"alt": "Graph with five points at (0.25, 1.89), (0.50, 2.44), (0.75, 3.13), (1.00, 3.70) and (1.25, 4.35)."
},
"no": {
"fig": "p4-n2",
"alt": "The same graph with the third point at (0.75, 2.1), far below the line that the other points make."
},
"why": "The third point should be at 3.13 s/m. When one point is far from the pattern, check it against the table."
},
{
"tag": "draw",
"text": "A straight line of best fit that follows the trend and does not have to pass through the origin",
"yes": {
"fig": "p4-lab-a",
"alt": "Graph with a straight line of best fit that passes close to all five points and crosses the vertical axis at about 1.2."
},
"no": {
"fig": "p4-n3",
"alt": "Graph with a straight line that starts at the origin and passes above or below most of the points."
},
"why": "This line was forced through the origin. Follow the points and let the line cross the axis where it does, near 1.2 s/m."
}
],
"sample": [
{
"fig": "p4-lab-a",
"alt": "Graph of 1 over v in seconds per meter against the mass of Cart B in kilograms. Five points rise in a straight line from (0.25, 1.89) to (1.25, 4.35). The best fit line has a slope of about 2.5 and crosses the vertical axis at about 1.2 seconds per meter."
}
]
},
{
"id": "D",
"ask": [
"Use your line of best fit to <b>calculate</b> *v*_{0} and *m*_{A}."
],
"points": [
{
"tag": "calc",
"text": "Calculating *v*_{0} from the intercept (intercept about 1.2 s/m, *v*_{0} about 0.8 m/s)",
"yes": "The intercept is 1.24 s/m, so *v*_{0} = 1/1.24 = 0.81 m/s.",
"no": "The intercept is 1.24, so *v*_{0} = 1.24 m/s.",
"why": "The intercept is 1/*v*_{0}, in s/m. Take 1 divided by it."
},
{
"tag": "calc",
"text": "Calculating *m*_{A} from the slope and intercept (slope about 2.5 s/(m·kg), *m*_{A} about 0.5 kg)",
"yes": "Slope = (4.20 − 1.24)/1.20 = 2.47. *m*_{A} = 1.24/2.47 = 0.50 kg",
"no": "*m*_{A} = slope = 2.47 kg",
"why": "The slope is 1/(*m*_{A}*v*_{0}), not the mass. Divide the intercept by the slope."
}
],
"sample": [
"Two points on the line: (0, 1.24 s/m) and (1.20 kg, 4.20 s/m). Slope = (2.96 s/m)/(1.20 kg) = 2.47 s/(m·kg).",
"*v*_{0} = 1/(1.24 s/m) = 0.81 m/s",
"*m*_{A} = intercept/slope = 1.24/2.47 = 0.50 kg"
]
}
],
"watch": "Kinetic energy is not conserved when the carts stick together. Use momentum, not energy, to relate *v* and *v*_{0}."
},
"es": {
"title": "Carritos que quedan pegados",
"intro": [
"Un lanzador de resorte siempre le da al carrito A la misma rapidez *v*_{0} sobre un riel horizontal con muy poca fricción. El carrito A choca con el carrito B, que está en reposo, y los carritos quedan pegados. Una fotocompuerta mide la rapidez *v* de los carritos unidos. Los estudiantes pueden cambiar la masa *M* del carrito B agregando masas conocidas, y tienen una balanza solo para el carrito B. Quieren determinar *v*_{0} y la masa *m*_{A} del carrito A.",
{
"fig": "p4-lab",
"alt": "Un lanzador a la izquierda envía el carrito A hacia la derecha con rapidez v 0. El carrito B, cargado con masas agregadas, está en reposo. Más a la derecha hay una fotocompuerta."
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Describe</b> un procedimiento que los estudiantes podrían usar para obtener los datos que necesitan. Incluye las cantidades que deben medir, cómo medirlas y un paso que reduzca la incertidumbre experimental."
],
"points": [
{
"tag": "plan",
"text": "Medir la masa total *M* del carrito B y la rapidez *v* de los carritos unidos para al menos cuatro o cinco valores distintos de *M*",
"yes": "Pon el carrito B en la balanza para obtener *M*. Lanza el carrito A y lee en la fotocompuerta la *v* de los carritos unidos. Hazlo con cinco masas distintas.",
"no": "Mide *M* con la balanza, lanza el carrito A y lee *v* en la fotocompuerta.",
"why": "Un valor de *M* da un punto, no una gráfica. Di que lo repites con al menos cuatro o cinco masas."
},
{
"tag": "plan",
"text": "Un paso válido que reduzca la incertidumbre, como hacer varios ensayos con cada masa y promediar *v*, o revisar que el riel esté horizontal",
"yes": "Haz tres ensayos con cada masa y promedia las rapideces.",
"no": "Ten cuidado y mide todo con exactitud.",
"why": "Es muy vago para seguirlo. Nombra un paso, como hacer tres ensayos con cada masa y promediar *v*."
}
],
"sample": [
"Mide en la balanza la masa *M* del carrito B con sus masas agregadas. Pon el carrito B en reposo antes de la fotocompuerta. Lanza el carrito A para que los carritos queden pegados y anota la rapidez *v* de la fotocompuerta.",
"Haz tres ensayos y promedia *v*. Repite con al menos cinco valores de *M*. Revisa que el riel esté horizontal para que no haya una fuerza externa neta a lo largo de él."
]
},
{
"id": "B",
"ask": [
"Los estudiantes grafican 1/*v* en el eje vertical y *M* en el eje horizontal. <b>Muestra que</b> la gráfica debe ser una línea recta y <b>explica</b> cómo usarla para <b>encontrar</b> *v*_{0} y *m*_{A}."
],
"points": [
{
"tag": "know",
"text": "Usar la conservación de la cantidad de movimiento para mostrar que 1/*v* = [1/(*m*_{A}*v*_{0})]*M* + 1/*v*_{0}",
"yes": "*m*_{A}*v*_{0} = (*m*_{A} + *M*)*v*, así que 1/*v* = [1/(*m*_{A}*v*_{0})]*M* + 1/*v*_{0}. Tiene la forma *y* = *mx* + *b*.",
"no": "*m*_{A}*v*_{0} = (*m*_{A} + *M*)*v*, así que la gráfica es una línea recta.",
"why": "La ecuación inicial está bien, pero falta mostrar la línea. Despeja 1/*v* para llegar a la forma *y* = *mx* + *b*."
},
{
"tag": "why",
"text": "Decir que la ordenada al origen es 1/*v*_{0} y la pendiente es 1/(*m*_{A}*v*_{0}) (o que *m*_{A} es la ordenada al origen entre la pendiente)",
"yes": "La ordenada al origen es 1/*v*_{0} y la pendiente es 1/(*m*_{A}*v*_{0}).",
"no": "Usa la pendiente y la ordenada al origen para encontrar *v*_{0} y *m*_{A}.",
"why": "Di a qué es igual cada una: la ordenada al origen es 1/*v*_{0} y la pendiente es 1/(*m*_{A}*v*_{0})."
}
],
"sample": [
"*m*_{A}*v*_{0} = (*m*_{A} + *M*)*v*, así que 1/*v* = (*m*_{A} + *M*)/(*m*_{A}*v*_{0}) = [1/(*m*_{A}*v*_{0})]*M* + 1/*v*_{0}.",
"La ordenada al origen es 1/*v*_{0}, así que *v*_{0} = 1/ordenada al origen. La pendiente es 1/(*m*_{A}*v*_{0}), así que *m*_{A} = ordenada al origen/pendiente."
]
},
{
"id": "C.i",
"ask": [
"Un grupo anotó los datos de la tabla. <b>Completa</b> la tabla.",
{
"table": [
[
"*M* (kg)",
"*v* (m/s)",
"1/*v* (s/m)"
],
[
"0.25",
"0.53",
""
],
[
"0.50",
"0.41",
""
],
[
"0.75",
"0.32",
""
],
[
"1.00",
"0.27",
""
],
[
"1.25",
"0.23",
""
]
]
}
],
"points": [
{
"tag": "calc",
"text": "Cinco valores correctos: 1.89, 2.44, 3.13, 3.70 y 4.35 s/m (los valores redondeados a dos cifras también son correctos)",
"yes": "1.89, 2.44, 3.13, 3.70, 4.35",
"no": "1.89, 2.44, 3.33, 3.70, 4.35",
"why": "Cuatro están bien, pero 1/0.32 = 3.13, no 3.33. Se necesitan los cinco, así que revisa cada uno en tu calculadora."
}
],
"sample": [
"1/*v* (s/m): 1.89, 2.44, 3.13, 3.70, 4.35"
]
},
{
"id": "C.ii",
"ask": [
"<b>Grafica</b> 1/*v* en función de *M* en la cuadrícula. Rotula los ejes con cantidades, unidades y una escala numerada. <b>Dibuja</b> una línea recta de mejor ajuste.",
{
"fig": "grid",
"alt": "Cuadrícula en blanco, de 10 cuadros grandes de ancho y 8 cuadros grandes de alto, sin etiquetas."
}
],
"points": [
{
"tag": "draw",
"text": "Ejes rotulados con cantidades y unidades, con una escala lineal que use al menos la mitad de la cuadrícula",
"yes": {
"fig": "p4-lab-a",
"alt": "Gráfica con ejes rotulados 1 entre v en segundos por metro y M en kilogramos, una escala uniforme, cinco puntos que suben en línea y una línea recta de mejor ajuste."
},
"no": {
"fig": "p4-n1",
"alt": "La misma gráfica con los ejes rotulados solo 1 entre v y M, sin unidades."
},
"why": "La escala está bien, pero faltan las unidades. Escribe 1/*v* (s/m) y *M* (kg)."
},
{
"tag": "draw",
"text": "Graficar correctamente los cinco puntos",
"yes": {
"fig": "p4-lab-a",
"alt": "Gráfica con cinco puntos en (0.25, 1.89), (0.50, 2.44), (0.75, 3.13), (1.00, 3.70) y (1.25, 4.35)."
},
"no": {
"fig": "p4-n2",
"alt": "La misma gráfica con el tercer punto en (0.75, 2.1), muy abajo de la línea que forman los demás."
},
"why": "El tercer punto debe estar en 3.13 s/m. Cuando un punto queda lejos del patrón, compáralo con la tabla."
},
{
"tag": "draw",
"text": "Una línea recta de mejor ajuste que siga la tendencia, aunque no pase por el origen",
"yes": {
"fig": "p4-lab-a",
"alt": "Gráfica con una línea recta de mejor ajuste que pasa cerca de los cinco puntos y cruza el eje vertical cerca de 1.2."
},
"no": {
"fig": "p4-n3",
"alt": "Gráfica con una línea recta que empieza en el origen y pasa por arriba o por abajo de la mayoría de los puntos."
},
"why": "Esta línea se forzó a pasar por el origen. Sigue los puntos y deja que la línea cruce el eje donde le toca, cerca de 1.2 s/m."
}
],
"sample": [
{
"fig": "p4-lab-a",
"alt": "Gráfica de 1 entre v en segundos por metro contra la masa del carrito B en kilogramos. Cinco puntos suben en línea recta de (0.25, 1.89) a (1.25, 4.35). La línea de mejor ajuste tiene una pendiente de aproximadamente 2.5 y cruza el eje vertical en aproximadamente 1.2 segundos por metro."
}
]
},
{
"id": "D",
"ask": [
"Usa tu línea de mejor ajuste para <b>calcular</b> *v*_{0} y *m*_{A}."
],
"points": [
{
"tag": "calc",
"text": "Calcular *v*_{0} con la ordenada al origen (ordenada de aproximadamente 1.2 s/m, *v*_{0} de aproximadamente 0.8 m/s)",
"yes": "La ordenada al origen es 1.24 s/m, así que *v*_{0} = 1/1.24 = 0.81 m/s.",
"no": "La ordenada al origen es 1.24, así que *v*_{0} = 1.24 m/s.",
"why": "La ordenada al origen es 1/*v*_{0}, en s/m. Divide 1 entre ella."
},
{
"tag": "calc",
"text": "Calcular *m*_{A} con la pendiente y la ordenada al origen (pendiente de aproximadamente 2.5 s/(m·kg), *m*_{A} de aproximadamente 0.5 kg)",
"yes": "Pendiente = (4.20 − 1.24)/1.20 = 2.47. *m*_{A} = 1.24/2.47 = 0.50 kg",
"no": "*m*_{A} = pendiente = 2.47 kg",
"why": "La pendiente es 1/(*m*_{A}*v*_{0}), no la masa. Divide la ordenada al origen entre la pendiente."
}
],
"sample": [
"Dos puntos de la línea: (0, 1.24 s/m) y (1.20 kg, 4.20 s/m). Pendiente = (2.96 s/m)/(1.20 kg) = 2.47 s/(m·kg).",
"*v*_{0} = 1/(1.24 s/m) = 0.81 m/s",
"*m*_{A} = ordenada al origen/pendiente = 1.24/2.47 = 0.50 kg"
]
}
],
"watch": "La energía cinética no se conserva cuando los carritos quedan pegados. Usa la cantidad de movimiento, no la energía, para relacionar *v* y *v*_{0}."
}
},
{
"id": "phys5",
"course": "phys",
"unit": 5,
"kind": "mr",
"minutes": 24,
"url": "https://zornscience.org/science/physics-1/unit-5-torque-and-rotational-dynamics/",
"unitName": {
"en": "Torque and Rotational Dynamics",
"es": "Torca y dinámica rotacional"
},
"en": {
"title": "The sign and the cable",
"intro": [
"A uniform beam is 3.0 m long and has a mass of 8.0 kg. A hinge attaches one end of the beam to a wall. A cable from the wall to the other end holds the beam horizontal and makes an angle of 37° with the beam. A 12 kg sign hangs from the beam 2.0 m from the hinge. Use *g* = 10 m/s^{2}, sin 37° = 0.60, and cos 37° = 0.80.",
{
"fig": "p5-beam",
"alt": "A horizontal beam attached to a wall by a hinge at its left end. A cable runs from the wall above down to the right end of the beam and makes a 37° angle with the beam. The beam is 3.0 m long. A 12 kg sign hangs 2.0 m from the hinge."
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Sketch</b> the beam as a line. <b>Draw and label</b> an arrow for each force exerted on the beam. Each arrow must start at the point where the force acts."
],
"points": [
{
"tag": "draw",
"text": "Downward arrows for the beam's weight at 1.5 m and for the pull of the sign at 2.0 m from the hinge",
"yes": {
"fig": "p5-beam-a",
"alt": "The beam with four forces. The 80 N weight acts down at the middle. The 120 N pull of the sign acts down 2.0 m from the hinge. The cable tension acts at the far end, up and to the left. The hinge force acts at the wall."
},
"no": {
"fig": "p5-n1",
"alt": "The beam with four forces. The 80 N weight acts down at the far end. The 120 N pull of the sign acts down 2.0 m from the hinge. The cable tension acts at the far end, up and to the left. The hinge force acts at the wall."
},
"why": "The weight of a uniform beam acts at its center, 1.5 m from the hinge, not at its end."
},
{
"tag": "draw",
"text": "An arrow for the cable at the far end that points up and toward the wall, and a hinge force at the wall",
"yes": {
"fig": "p5-beam-a",
"alt": "The beam with four forces. The 80 N weight acts down at the middle. The 120 N pull of the sign acts down 2.0 m from the hinge. The cable tension acts at the far end, up and to the left. The hinge force acts at the wall."
},
"no": {
"fig": "p5-n2",
"alt": "The beam with three forces. The 80 N weight acts down at the middle. The 120 N pull of the sign acts down 2.0 m from the hinge. The cable tension acts at the far end, up and to the left."
},
"why": "The cable is right, but the hinge also pushes on the beam. Add a force that starts at the wall."
}
],
"sample": [
{
"fig": "p5-beam-a",
"alt": "The beam with four forces. The 80 N weight of the beam acts down at the middle. The 120 N pull of the sign acts down 2.0 m from the hinge. The cable tension T acts at the far end, up and to the left. The hinge force F H acts at the wall, up and to the right."
}
]
},
{
"id": "B",
"ask": [
"<b>Calculate</b> the tension in the cable. Include units."
],
"points": [
{
"tag": "know",
"text": "Setting the sum of the torques about the hinge equal to zero",
"yes": "The beam is not rotating, so the torques about the hinge add up to zero.",
"no": "The forces are balanced, so *T* sin 37° = 80 N + 120 N.",
"why": "This skips the hinge force. Use torques about the hinge, so that the hinge force drops out."
},
{
"tag": "know",
"text": "Correct lever arms: 1.5 m for the beam's weight, 2.0 m for the sign, and (3.0 m) sin 37° for the cable",
"yes": "*T*(3.0)(0.60) = (80)(1.5) + (120)(2.0)",
"no": "*T*(3.0) = (80)(1.5) + (120)(2.0)",
"why": "The right side is correct. The cable pulls at an angle, so its lever arm is (3.0 m) sin 37°."
},
{
"tag": "calc",
"text": "*T* = 200 N, with units",
"yes": "*T* = 360/1.8 = 200 N",
"no": "*T* = 200",
"why": "The number is right, but there is no unit. A force needs newtons."
}
],
"sample": [
"About the hinge: *T*(3.0 m)(0.60) = (80 N)(1.5 m) + (120 N)(2.0 m)",
"*T*(1.8 m) = 120 N·m + 240 N·m = 360 N·m, so *T* = 200 N."
]
},
{
"id": "C",
"ask": [
"<b>Calculate</b> the horizontal and vertical components of the force the hinge exerts on the beam."
],
"points": [
{
"tag": "calc",
"text": "A horizontal component of 160 N, away from the wall",
"yes": "The cable pulls the beam toward the wall with 200(0.80) = 160 N, so the hinge pushes away from the wall with 160 N.",
"no": "The horizontal component is 200(0.60) = 120 N, away from the wall.",
"why": "The angle is between the cable and the horizontal beam, so the horizontal part uses cos 37° = 0.80."
},
{
"tag": "calc",
"text": "A vertical component of 80 N upward",
"yes": "*F*_{y} = 80 + 120 − 120 = 80 N, upward",
"no": "*F*_{y} = 80 + 120 = 200 N, upward",
"why": "The cable also holds the beam up, with 200(0.60) = 120 N. Subtract it."
}
],
"sample": [
"Horizontal: the cable pulls the beam toward the wall with (200 N)(0.80) = 160 N, so the hinge pushes away from the wall with 160 N.",
"Vertical: *F*_{y} + (200 N)(0.60) − 80 N − 120 N = 0, so *F*_{y} = 80 N upward."
]
},
{
"id": "D",
"ask": [
"The sign is removed. Then the cable breaks, and the beam begins to rotate about the hinge. The rotational inertia of the beam about the hinge is ⅓*ML*^{2}. <b>Calculate</b> the angular acceleration of the beam just after the cable breaks. Include units."
],
"points": [
{
"tag": "know",
"text": "Using *τ*_{net} = *Iα* with a torque of (80 N)(1.5 m) = 120 N·m and *I* = ⅓(8.0 kg)(3.0 m)^{2} = 24 kg·m^{2}",
"yes": "*τ* = (80)(1.5) = 120 N·m and *I* = ⅓(8.0)(3.0)^{2} = 24 kg·m^{2}, with *τ* = *Iα*",
"no": "*τ* = (80)(3.0) = 240 N·m and *I* = 24 kg·m^{2}, with *τ* = *Iα*",
"why": "The rotational inertia is right. The weight acts at the center of the beam, so its lever arm is 1.5 m."
},
{
"tag": "calc",
"text": "*α* = 5.0 rad/s^{2}, with correct units",
"yes": "*α* = 120/24 = 5.0 rad/s^{2}",
"no": "*α* = 120/24 = 5.0 m/s^{2}",
"why": "The number is right, but m/s^{2} is for linear acceleration. Angular acceleration is in rad/s^{2}."
}
],
"sample": [
"*I* = ⅓(8.0 kg)(3.0 m)^{2} = 24 kg·m^{2} and *τ* = (80 N)(1.5 m) = 120 N·m",
"*α* = *τ*/*I* = (120 N·m)/(24 kg·m^{2}) = 5.0 rad/s^{2}"
]
},
{
"id": "E",
"ask": [
"A student claims, \"Just after the cable breaks, the free end of the beam cannot have an acceleration greater than *g*, because only gravity makes the beam fall.\" <b>Use a calculation</b> to evaluate the claim."
],
"points": [
{
"tag": "calc",
"text": "*a* = *αL* = (5.0 rad/s^{2})(3.0 m) = 15 m/s^{2}, which is greater than *g*, so the claim is incorrect",
"yes": "*a* = *αL* = (5.0)(3.0) = 15 m/s^{2}. That is more than 10 m/s^{2}, so the claim is wrong.",
"no": "The claim is wrong, because the beam rotates and does not fall freely.",
"why": "The question asks for a calculation. Find *a* = *αL* for the free end and compare it with *g*."
}
],
"sample": [
"*a* = *αr* = (5.0 rad/s^{2})(3.0 m) = 15 m/s^{2}. This is greater than 10 m/s^{2}, so the claim is incorrect. The beam is rigid, so the rest of the beam pulls the free end down along with gravity."
]
}
],
"watch": "The beam's weight acts at its center, 1.5 m from the hinge, not at its end."
},
"es": {
"title": "El letrero y el cable",
"intro": [
"Una viga uniforme mide 3.0 m de largo y tiene una masa de 8.0 kg. Una bisagra une un extremo de la viga a una pared. Un cable que va de la pared al otro extremo mantiene la viga horizontal y forma un ángulo de 37° con la viga. Un letrero de 12 kg cuelga de la viga a 2.0 m de la bisagra. Usa *g* = 10 m/s^{2}, sen 37° = 0.60 y cos 37° = 0.80.",
{
"fig": "p5-beam",
"alt": "Una viga horizontal unida a una pared por una bisagra en su extremo izquierdo. Un cable baja desde la pared hasta el extremo derecho de la viga y forma un ángulo de 37° con ella. La viga mide 3.0 m. Un letrero de 12 kg cuelga a 2.0 m de la bisagra."
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Bosqueja</b> la viga como una línea. <b>Dibuja y rotula</b> una flecha para cada fuerza que se ejerce sobre la viga. Cada flecha debe empezar en el punto donde actúa la fuerza."
],
"points": [
{
"tag": "draw",
"text": "Flechas hacia abajo para el peso de la viga a 1.5 m y para el jalón del letrero a 2.0 m de la bisagra",
"yes": {
"fig": "p5-beam-a",
"alt": "La viga con cuatro fuerzas. El peso de 80 N actúa hacia abajo en el centro. El jalón del letrero, de 120 N, actúa hacia abajo a 2.0 m de la bisagra. La tensión del cable actúa en el extremo lejano, hacia arriba y a la izquierda. La fuerza de la bisagra actúa en la pared."
},
"no": {
"fig": "p5-n1",
"alt": "La viga con cuatro fuerzas. El peso de 80 N actúa hacia abajo en el extremo lejano. El jalón del letrero, de 120 N, actúa hacia abajo a 2.0 m de la bisagra. La tensión del cable actúa en el extremo lejano, hacia arriba y a la izquierda. La fuerza de la bisagra actúa en la pared."
},
"why": "El peso de una viga uniforme actúa en su centro, a 1.5 m de la bisagra, no en su extremo."
},
{
"tag": "draw",
"text": "Una flecha del cable en el extremo lejano que apunta hacia arriba y hacia la pared, y una fuerza de la bisagra en la pared",
"yes": {
"fig": "p5-beam-a",
"alt": "La viga con cuatro fuerzas. El peso de 80 N actúa hacia abajo en el centro. El jalón del letrero, de 120 N, actúa hacia abajo a 2.0 m de la bisagra. La tensión del cable actúa en el extremo lejano, hacia arriba y a la izquierda. La fuerza de la bisagra actúa en la pared."
},
"no": {
"fig": "p5-n2",
"alt": "La viga con tres fuerzas. El peso de 80 N actúa hacia abajo en el centro. El jalón del letrero, de 120 N, actúa hacia abajo a 2.0 m de la bisagra. La tensión del cable actúa en el extremo lejano, hacia arriba y a la izquierda."
},
"why": "El cable está bien, pero la bisagra también empuja la viga. Agrega una fuerza que empiece en la pared."
}
],
"sample": [
{
"fig": "p5-beam-a",
"alt": "La viga con cuatro fuerzas. El peso de la viga, de 80 N, actúa hacia abajo en el centro. El jalón del letrero, de 120 N, actúa hacia abajo a 2.0 m de la bisagra. La tensión del cable T actúa en el extremo lejano, hacia arriba y a la izquierda. La fuerza de la bisagra F B actúa en la pared, hacia arriba y a la derecha."
}
]
},
{
"id": "B",
"ask": [
"<b>Calcula</b> la tensión en el cable. Incluye unidades."
],
"points": [
{
"tag": "know",
"text": "Igualar a cero la suma de las torcas respecto a la bisagra",
"yes": "La viga no gira, así que las torcas respecto a la bisagra suman cero.",
"no": "Las fuerzas están equilibradas, así que *T* sen 37° = 80 N + 120 N.",
"why": "Esto se salta la fuerza de la bisagra. Usa torcas respecto a la bisagra, para que esa fuerza no aparezca."
},
{
"tag": "know",
"text": "Brazos de palanca correctos: 1.5 m para el peso de la viga, 2.0 m para el letrero y (3.0 m) sen 37° para el cable",
"yes": "*T*(3.0)(0.60) = (80)(1.5) + (120)(2.0)",
"no": "*T*(3.0) = (80)(1.5) + (120)(2.0)",
"why": "El lado derecho es correcto. El cable jala en ángulo, así que su brazo de palanca es (3.0 m) sen 37°."
},
{
"tag": "calc",
"text": "*T* = 200 N, con unidades",
"yes": "*T* = 360/1.8 = 200 N",
"no": "*T* = 200",
"why": "El número es correcto, pero falta la unidad. Una fuerza necesita newtons."
}
],
"sample": [
"Respecto a la bisagra: *T*(3.0 m)(0.60) = (80 N)(1.5 m) + (120 N)(2.0 m)",
"*T*(1.8 m) = 120 N·m + 240 N·m = 360 N·m, así que *T* = 200 N."
]
},
{
"id": "C",
"ask": [
"<b>Calcula</b> las componentes horizontal y vertical de la fuerza que ejerce la bisagra sobre la viga."
],
"points": [
{
"tag": "calc",
"text": "Una componente horizontal de 160 N, en dirección opuesta a la pared",
"yes": "El cable jala la viga hacia la pared con 200(0.80) = 160 N, así que la bisagra empuja la viga en dirección opuesta a la pared con 160 N.",
"no": "La componente horizontal es 200(0.60) = 120 N, en dirección opuesta a la pared.",
"why": "El ángulo está entre el cable y la viga horizontal, así que la parte horizontal usa cos 37° = 0.80."
},
{
"tag": "calc",
"text": "Una componente vertical de 80 N hacia arriba",
"yes": "*F*_{y} = 80 + 120 − 120 = 80 N, hacia arriba",
"no": "*F*_{y} = 80 + 120 = 200 N, hacia arriba",
"why": "El cable también sostiene la viga, con 200(0.60) = 120 N. Réstalo."
}
],
"sample": [
"Horizontal: el cable jala la viga hacia la pared con (200 N)(0.80) = 160 N, así que la bisagra la empuja alejándola de la pared con 160 N.",
"Vertical: *F*_{y} + (200 N)(0.60) − 80 N − 120 N = 0, así que *F*_{y} = 80 N hacia arriba."
]
},
{
"id": "D",
"ask": [
"Se quita el letrero. Luego el cable se rompe y la viga empieza a girar alrededor de la bisagra. La inercia rotacional de la viga respecto a la bisagra es ⅓*ML*^{2}. <b>Calcula</b> la aceleración angular de la viga justo después de que se rompe el cable. Incluye unidades."
],
"points": [
{
"tag": "know",
"text": "Usar *τ*_{neta} = *Iα* con una torca de (80 N)(1.5 m) = 120 N·m e *I* = ⅓(8.0 kg)(3.0 m)^{2} = 24 kg·m^{2}",
"yes": "*τ* = (80)(1.5) = 120 N·m e *I* = ⅓(8.0)(3.0)^{2} = 24 kg·m^{2}, con *τ* = *Iα*",
"no": "*τ* = (80)(3.0) = 240 N·m e *I* = 24 kg·m^{2}, con *τ* = *Iα*",
"why": "La inercia rotacional es correcta. El peso actúa en el centro de la viga, así que su brazo de palanca es 1.5 m."
},
{
"tag": "calc",
"text": "*α* = 5.0 rad/s^{2}, con las unidades correctas",
"yes": "*α* = 120/24 = 5.0 rad/s^{2}",
"no": "*α* = 120/24 = 5.0 m/s^{2}",
"why": "El número es correcto, pero m/s^{2} es de la aceleración lineal. La aceleración angular se mide en rad/s^{2}."
}
],
"sample": [
"*I* = ⅓(8.0 kg)(3.0 m)^{2} = 24 kg·m^{2} y *τ* = (80 N)(1.5 m) = 120 N·m",
"*α* = *τ*/*I* = (120 N·m)/(24 kg·m^{2}) = 5.0 rad/s^{2}"
]
},
{
"id": "E",
"ask": [
"Un estudiante afirma: \"Justo después de que se rompe el cable, el extremo libre de la viga no puede tener una aceleración mayor que *g*, porque solo la gravedad hace caer la viga\". <b>Usa un cálculo</b> para evaluar la afirmación."
],
"points": [
{
"tag": "calc",
"text": "*a* = *αL* = (5.0 rad/s^{2})(3.0 m) = 15 m/s^{2}, que es mayor que *g*, así que la afirmación es incorrecta",
"yes": "*a* = *αL* = (5.0)(3.0) = 15 m/s^{2}. Es más que 10 m/s^{2}, así que la afirmación es incorrecta.",
"no": "La afirmación es incorrecta, porque la viga gira y no cae libremente.",
"why": "La pregunta pide un cálculo. Encuentra *a* = *αL* para el extremo libre y compárala con *g*."
}
],
"sample": [
"*a* = *αr* = (5.0 rad/s^{2})(3.0 m) = 15 m/s^{2}. Es mayor que 10 m/s^{2}, así que la afirmación es incorrecta. La viga es rígida, así que el resto de la viga jala el extremo libre hacia abajo junto con la gravedad."
]
}
],
"watch": "El peso de la viga actúa en su centro, a 1.5 m de la bisagra, no en su extremo."
}
},
{
"id": "phys6",
"course": "phys",
"unit": 6,
"kind": "qqt",
"minutes": 19,
"url": "https://zornscience.org/science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/",
"unitName": {
"en": "Energy and Momentum of Rotating Systems",
"es": "Energía y cantidad de movimiento de sistemas que giran"
},
"en": {
"title": "Satellite on an oval path",
"intro": [
"A satellite moves around a planet of mass *M* in an elliptical orbit. At point P the satellite is closest to the planet, at a distance *r*_{P} from the planet's center. At point Q it is farthest away, at a distance *r*_{Q}. Its speeds at these points are *v*_{P} and *v*_{Q}. No other objects affect the satellite.",
{
"fig": "p6-orbit",
"alt": "An elliptical orbit around a planet. Point P is the closest point, on the left, at distance r P from the planet's center. Point Q is the farthest point, on the right, at distance r Q."
}
],
"parts": [
{
"id": "A",
"ask": [
"Is *v*_{Q} <b>greater than</b>, <b>less than</b>, or <b>equal to</b> *v*_{P}? Without using or manipulating equations, <b>justify</b> your answer in terms of energy."
],
"points": [
{
"tag": "why",
"text": "Choosing \"less than\" with an attempt at a relevant justification",
"yes": "Less than. The satellite has less kinetic energy when it is far away.",
"no": "Less than.",
"why": "A choice with no reason does not earn the point. Add at least one relevant reason about energy."
},
{
"tag": "know",
"text": "Saying that the total mechanical energy of the satellite-planet system is constant",
"yes": "The total mechanical energy of the satellite and the planet together stays the same.",
"no": "The satellite has energy at both points.",
"why": "Say what happens to the total: the mechanical energy of the satellite-planet system is constant."
},
{
"tag": "why",
"text": "Reasoning that the gravitational potential energy increases as the satellite moves away, so its kinetic energy and speed decrease",
"yes": "As it moves away, the gravitational potential energy goes up, so the kinetic energy has to go down. It is slower at Q.",
"no": "It is slower at Q, because gravity is weaker there.",
"why": "A weaker force does not mean a lower speed. Use energy: potential energy goes up, so kinetic energy goes down."
}
],
"sample": [
"Less than. No external force does work on the satellite-planet system, so its total mechanical energy stays the same.",
"As the satellite moves from P to Q, it gets farther from the planet, and the gravitational potential energy of the system increases. The kinetic energy must decrease by the same amount, so the satellite is slower at Q."
]
},
{
"id": "B",
"ask": [
"<b>Derive</b> an expression for *v*_{P} in terms of *M*, *r*_{P}, *r*_{Q}, and physical constants."
],
"points": [
{
"tag": "know",
"text": "Using conservation of angular momentum: *mv*_{P}*r*_{P} = *mv*_{Q}*r*_{Q}",
"yes": "Angular momentum is conserved: *mv*_{P}*r*_{P} = *mv*_{Q}*r*_{Q}",
"no": "Momentum is conserved: *mv*_{P} = *mv*_{Q}",
"why": "Linear momentum changes, because gravity pulls on the satellite. Angular momentum about the planet is constant, so include *r*."
},
{
"tag": "know",
"text": "Using conservation of energy: ½*mv*_{P}^{2} − *GMm*/*r*_{P} = ½*mv*_{Q}^{2} − *GMm*/*r*_{Q}",
"yes": "½*mv*_{P}^{2} − *GMm*/*r*_{P} = ½*mv*_{Q}^{2} − *GMm*/*r*_{Q}",
"no": "½*mv*_{P}^{2} + *mgr*_{P} = ½*mv*_{Q}^{2} + *mgr*_{Q}",
"why": "*mgh* works only near the surface, where *g* is constant. For an orbit use −*GMm*/*r*."
},
{
"tag": "calc",
"text": "A correct final expression: *v*_{P} = √{2*GMr*_{Q}/[*r*_{P}(*r*_{P} + *r*_{Q})]}",
"yes": "*v*_{P} = √{2*GMr*_{Q}/[*r*_{P}(*r*_{P} + *r*_{Q})]}",
"no": "*v*_{P} = √(*GM*/*r*_{P})",
"why": "That is the speed for a circular orbit. This orbit is an ellipse, so the answer must include *r*_{Q}."
}
],
"sample": [
"*v*_{Q} = *v*_{P}*r*_{P}/*r*_{Q}. Substitute into the energy equation:",
"½*v*_{P}^{2}(1 − *r*_{P}^{2}/*r*_{Q}^{2}) = *GM*(1/*r*_{P} − 1/*r*_{Q})",
"½*v*_{P}^{2}(*r*_{Q} − *r*_{P})(*r*_{Q} + *r*_{P})/*r*_{Q}^{2} = *GM*(*r*_{Q} − *r*_{P})/(*r*_{P}*r*_{Q})",
"*v*_{P} = √{2*GMr*_{Q}/[*r*_{P}(*r*_{P} + *r*_{Q})]}"
]
},
{
"id": "C",
"ask": [
"In one orbit, *r*_{Q} = 3*r*_{P}. Use a relationship from part B to <b>find</b> *v*_{Q} in terms of *v*_{P}, and <b>explain</b> how the result supports your answer to part A."
],
"points": [
{
"tag": "calc",
"text": "*v*_{Q} = *v*_{P}/3 from conservation of angular momentum",
"yes": "*v*_{Q} = *v*_{P}*r*_{P}/(3*r*_{P}) = *v*_{P}/3",
"no": "*v*_{Q} = 3*v*_{P}, because *r*_{Q} = 3*r*_{P}",
"why": "The product *vr* stays constant. When *r* is 3 times as large, *v* is one third as large."
},
{
"tag": "why",
"text": "Stating that this agrees with part A, because the satellite is slower (one third the speed and one ninth the kinetic energy) at the farthest point",
"yes": "At Q the speed is only one third as large, so the satellite is slower at the farthest point. That is what I said in part A.",
"no": "The math supports my answer to part A.",
"why": "Say how. The result, *v*_{P}/3, shows that the satellite is slower at Q."
}
],
"sample": [
"*v*_{Q} = *v*_{P}*r*_{P}/*r*_{Q} = *v*_{P}/3.",
"The speed at Q is one third of the speed at P, and the kinetic energy is one ninth as large. That agrees with part A."
]
}
],
"watch": "The equation *v* = √(*GM*/*r*) works only for circular orbits. It does not give the speed at P or Q."
},
"es": {
"title": "Un satélite en una órbita ovalada",
"intro": [
"Un satélite se mueve alrededor de un planeta de masa *M* en una órbita elíptica. En el punto P el satélite está más cerca del planeta, a una distancia *r*_{P} del centro del planeta. En el punto Q está más lejos, a una distancia *r*_{Q}. Su rapidez en estos puntos es *v*_{P} y *v*_{Q}. Ningún otro objeto afecta al satélite.",
{
"fig": "p6-orbit",
"alt": "Una órbita elíptica alrededor de un planeta. El punto P es el más cercano, a la izquierda, a una distancia r P del centro del planeta. El punto Q es el más lejano, a la derecha, a una distancia r Q."
}
],
"parts": [
{
"id": "A",
"ask": [
"¿*v*_{Q} es <b>mayor que</b>, <b>menor que</b> o <b>igual a</b> *v*_{P}? Sin usar ni manipular ecuaciones, <b>justifica</b> tu respuesta en términos de energía."
],
"points": [
{
"tag": "why",
"text": "Elegir \"menor que\" con un intento de justificación pertinente",
"yes": "Menor que. El satélite tiene menos energía cinética cuando está lejos.",
"no": "Menor que.",
"why": "Una elección sin razón no gana el punto. Agrega al menos una razón pertinente sobre la energía."
},
{
"tag": "know",
"text": "Decir que la energía mecánica total del sistema satélite-planeta es constante",
"yes": "La energía mecánica total del satélite y el planeta juntos no cambia.",
"no": "El satélite tiene energía en los dos puntos.",
"why": "Di qué pasa con el total: la energía mecánica del sistema satélite-planeta es constante."
},
{
"tag": "why",
"text": "Razonar que la energía potencial gravitacional aumenta cuando el satélite se aleja, así que su energía cinética y su rapidez disminuyen",
"yes": "Al alejarse, la energía potencial gravitacional aumenta, así que la energía cinética tiene que disminuir. Es más lento en Q.",
"no": "Es más lento en Q, porque ahí la gravedad es más débil.",
"why": "Una fuerza más débil no significa menor rapidez. Usa la energía: la potencial aumenta, así que la cinética disminuye."
}
],
"sample": [
"Menor que. Ninguna fuerza externa hace trabajo sobre el sistema satélite-planeta, así que su energía mecánica total no cambia.",
"Cuando el satélite va de P a Q, se aleja del planeta y la energía potencial gravitacional del sistema aumenta. La energía cinética debe disminuir la misma cantidad, así que el satélite es más lento en Q."
]
},
{
"id": "B",
"ask": [
"<b>Deduce</b> una expresión para *v*_{P} en términos de *M*, *r*_{P}, *r*_{Q} y constantes físicas."
],
"points": [
{
"tag": "know",
"text": "Usar la conservación del momento angular: *mv*_{P}*r*_{P} = *mv*_{Q}*r*_{Q}",
"yes": "El momento angular se conserva: *mv*_{P}*r*_{P} = *mv*_{Q}*r*_{Q}",
"no": "La cantidad de movimiento se conserva: *mv*_{P} = *mv*_{Q}",
"why": "La cantidad de movimiento lineal cambia, porque la gravedad jala al satélite. El momento angular respecto al planeta es constante, así que incluye *r*."
},
{
"tag": "know",
"text": "Usar la conservación de la energía: ½*mv*_{P}^{2} − *GMm*/*r*_{P} = ½*mv*_{Q}^{2} − *GMm*/*r*_{Q}",
"yes": "½*mv*_{P}^{2} − *GMm*/*r*_{P} = ½*mv*_{Q}^{2} − *GMm*/*r*_{Q}",
"no": "½*mv*_{P}^{2} + *mgr*_{P} = ½*mv*_{Q}^{2} + *mgr*_{Q}",
"why": "*mgh* solo funciona cerca de la superficie, donde *g* es constante. Para una órbita usa −*GMm*/*r*."
},
{
"tag": "calc",
"text": "Una expresión final correcta: *v*_{P} = √{2*GMr*_{Q}/[*r*_{P}(*r*_{P} + *r*_{Q})]}",
"yes": "*v*_{P} = √{2*GMr*_{Q}/[*r*_{P}(*r*_{P} + *r*_{Q})]}",
"no": "*v*_{P} = √(*GM*/*r*_{P})",
"why": "Esa es la rapidez de una órbita circular. Esta órbita es una elipse, así que la respuesta tiene que incluir *r*_{Q}."
}
],
"sample": [
"*v*_{Q} = *v*_{P}*r*_{P}/*r*_{Q}. Se sustituye en la ecuación de energía:",
"½*v*_{P}^{2}(1 − *r*_{P}^{2}/*r*_{Q}^{2}) = *GM*(1/*r*_{P} − 1/*r*_{Q})",
"½*v*_{P}^{2}(*r*_{Q} − *r*_{P})(*r*_{Q} + *r*_{P})/*r*_{Q}^{2} = *GM*(*r*_{Q} − *r*_{P})/(*r*_{P}*r*_{Q})",
"*v*_{P} = √{2*GMr*_{Q}/[*r*_{P}(*r*_{P} + *r*_{Q})]}"
]
},
{
"id": "C",
"ask": [
"En una órbita, *r*_{Q} = 3*r*_{P}. Usa una relación de la parte B para <b>encontrar</b> *v*_{Q} en términos de *v*_{P} y <b>explica</b> cómo el resultado apoya tu respuesta de la parte A."
],
"points": [
{
"tag": "calc",
"text": "*v*_{Q} = *v*_{P}/3 a partir de la conservación del momento angular",
"yes": "*v*_{Q} = *v*_{P}*r*_{P}/(3*r*_{P}) = *v*_{P}/3",
"no": "*v*_{Q} = 3*v*_{P}, porque *r*_{Q} = 3*r*_{P}",
"why": "El producto *vr* es constante. Cuando *r* es 3 veces mayor, *v* es un tercio."
},
{
"tag": "why",
"text": "Decir que esto coincide con la parte A, porque el satélite es más lento (un tercio de la rapidez y un noveno de la energía cinética) en el punto más lejano",
"yes": "En Q la rapidez es solo un tercio, así que el satélite es más lento en el punto más lejano. Es lo que dije en la parte A.",
"no": "Las matemáticas apoyan mi respuesta de la parte A.",
"why": "Di cómo. El resultado, *v*_{P}/3, muestra que el satélite es más lento en Q."
}
],
"sample": [
"*v*_{Q} = *v*_{P}*r*_{P}/*r*_{Q} = *v*_{P}/3.",
"La rapidez en Q es un tercio de la rapidez en P, y la energía cinética es un noveno. Eso coincide con la parte A."
]
}
],
"watch": "La ecuación *v* = √(*GM*/*r*) solo funciona para órbitas circulares. No da la rapidez en P ni en Q."
}
},
{
"id": "phys7",
"course": "phys",
"unit": 7,
"kind": "tbr",
"minutes": 28,
"url": "https://zornscience.org/science/physics-1/unit-7-oscillations/",
"unitName": {
"en": "Oscillations",
"es": "Oscilaciones"
},
"en": {
"title": "Block on a spring",
"intro": [
"A block of mass *m* is attached to a horizontal spring with spring constant *k* on a frictionless surface. The block is pulled to *x* = +*A* and released from rest at time *t* = 0. It moves with simple harmonic motion with period *T* and total energy *E*. Right is positive."
],
"parts": [
{
"id": "A",
"ask": [
"The block first moves from +*A* through *x* = 0 to −*A*. On the figure, <b>draw</b> arrows that start on the dots to show the net force on the block and the velocity of the block at each position during this first trip. If a quantity is zero, write \"0\" next to the dot.",
{
"fig": "p7-arrows",
"alt": "A spring attached to a wall on the left, with the block shown at three positions: minus A, zero, and plus A. Below each position is a dot for net force and a dot for velocity."
}
],
"points": [
{
"tag": "draw",
"text": "Net force arrows of equal length that point toward *x* = 0 at both ends",
"yes": {
"fig": "p7-arrows-a",
"alt": "At minus A the net force points right and the velocity is zero. At zero the net force is zero and the velocity points left. At plus A the net force points left and the velocity is zero."
},
"no": {
"fig": "p7-n1",
"alt": "At minus A the net force points left and at plus A it points right. At zero the net force is zero. At zero the velocity points left, and at both ends it is zero."
},
"why": "A stretched spring pulls the block back, and a squeezed spring pushes it back. Both force arrows must point toward *x* = 0."
},
{
"tag": "draw",
"text": "Zero net force at *x* = 0",
"yes": {
"fig": "p7-arrows-a",
"alt": "At minus A the net force points right and the velocity is zero. At zero the net force is zero and the velocity points left. At plus A the net force points left and the velocity is zero."
},
"no": {
"fig": "p7-n2",
"alt": "At minus A the net force points right and at plus A it points left. At zero the net force points left. At zero the velocity points left, and at both ends it is zero."
},
"why": "The block is moving left there, but the spring is not stretched. No stretch means no force, so write 0."
},
{
"tag": "draw",
"text": "Zero velocity at both ends and a velocity arrow to the left at *x* = 0",
"yes": {
"fig": "p7-arrows-a",
"alt": "At minus A the net force points right and the velocity is zero. At zero the net force is zero and the velocity points left. At plus A the net force points left and the velocity is zero."
},
"no": {
"fig": "p7-n3",
"alt": "At minus A the net force points right and at plus A it points left. At zero the net force is zero. At zero the velocity points right, and at both ends it is zero."
},
"why": "The question is about the first trip, from +*A* to −*A*. The block is moving left as it passes *x* = 0."
}
],
"sample": [
{
"fig": "p7-arrows-a",
"alt": "At minus A the net force points right and the velocity is zero. At zero the net force is zero and the velocity points left. At plus A the net force points left and the velocity is zero. The two force arrows have equal length."
}
]
},
{
"id": "B",
"ask": [
"<b>Derive</b> an expression for the maximum speed of the block in terms of *A*, *k*, and *m*."
],
"points": [
{
"tag": "know",
"text": "Using conservation of energy between *x* = *A* and *x* = 0",
"yes": "There is no friction, so the total energy at *x* = *A* equals the total energy at *x* = 0.",
"no": "The force of the spring is *F* = *kx*.",
"why": "True, but the force changes along the way. Compare the energy at *x* = *A* with the energy at *x* = 0."
},
{
"tag": "know",
"text": "Setting ½*kA*^{2} equal to ½*mv*_{max}^{2}",
"yes": "½*kA*^{2} = ½*mv*_{max}^{2}",
"no": "*kA* = ½*mv*_{max}^{2}",
"why": "*kA* is a force, not an energy. The energy in the spring is ½*kA*^{2}."
},
{
"tag": "calc",
"text": "A correct final expression: *v*_{max} = *A*√(*k*/*m*)",
"yes": "*v*_{max} = *A*√(*k*/*m*)",
"no": "*v*_{max} = √(*kA*/*m*)",
"why": "*A* is squared in the energy equation, so it comes out of the square root: *A*√(*k*/*m*)."
}
],
"sample": [
"At *x* = *A* all of the energy is in the spring, and at *x* = 0 all of it is kinetic.",
"½*kA*^{2} = ½*mv*_{max}^{2}, so *v*_{max} = *A*√(*k*/*m*)."
]
},
{
"id": "C",
"ask": [
"On the axes, <b>sketch and label</b> the spring potential energy *U*_{s} and the kinetic energy *K* as functions of position from −*A* to +*A*.",
{
"fig": "p7-ku",
"alt": "Blank axes for energy against position. Positions minus A, zero, and plus A are marked. The total energy E is marked with a horizontal dotted line."
}
],
"points": [
{
"tag": "draw",
"text": "A *U*_{s} curve that is zero at *x* = 0, curves upward, and reaches *E* at both ends",
"yes": {
"fig": "p7-ku-a",
"alt": "The spring potential energy is a U-shaped curve that is zero at the center and reaches E at both ends. The kinetic energy is an upside-down curve that is E at the center and zero at both ends."
},
"no": {
"fig": "p7-c1",
"alt": "The spring potential energy is a V made of two straight lines, zero at the center and E at both ends. The kinetic energy is an upside-down curve, E at the center and zero at both ends."
},
"why": "The energy depends on *x*^{2}, so the graph is a curve, not a V."
},
{
"tag": "draw",
"text": "A *K* curve that is *E* at *x* = 0, curves downward, and reaches zero at both ends",
"yes": {
"fig": "p7-ku-a",
"alt": "The spring potential energy is a U-shaped curve that is zero at the center and reaches E at both ends. The kinetic energy is an upside-down curve that is E at the center and zero at both ends."
},
"no": {
"fig": "p7-c2",
"alt": "The spring potential energy is a curve that is zero at the center and E at both ends. The kinetic energy is an upside-down curve that reaches only about 60 percent of E at the center."
},
"why": "At *x* = 0 the spring stores no energy, so all of it is kinetic. The *K* curve must reach *E*."
},
{
"tag": "draw",
"text": "Curves that add up to *E* at every position (they cross at *E*/2)",
"yes": {
"fig": "p7-ku-a",
"alt": "The spring potential energy is a U-shaped curve that is zero at the center and reaches E at both ends. The kinetic energy is an upside-down curve that is E at the center and zero at both ends. The curves cross at half of E."
},
"no": {
"fig": "p7-c3",
"alt": "The spring potential energy is a curve that is zero at the center and E at both ends. The kinetic energy is a narrow peak that is E at the center and falls quickly, so the curves cross far below half of E."
},
"why": "Check a point between the center and an end. *U*_{s} + *K* must equal *E* there too, so the curves cross at *E*/2."
}
],
"sample": [
{
"fig": "p7-ku-a",
"alt": "The spring potential energy is a U-shaped curve that is zero at the center and reaches E at minus A and plus A. The kinetic energy is an upside-down curve that is E at the center and zero at both ends. The curves cross at half of E."
}
]
},
{
"id": "D.i",
"ask": [
"The block is replaced with a block of mass 4*m*. It is pulled to the same position +*A* and released from rest. <b>Describe</b> how the graph in part C changes, if at all. <b>Justify</b> your answer."
],
"points": [
{
"tag": "why",
"text": "Saying that the graph does not change, because *E* = ½*kA*^{2} and *U*_{s} = ½*kx*^{2} do not depend on mass",
"yes": "It doesn't change. The spring and the stretch are the same, and ½*kA*^{2} has no mass in it.",
"no": "Both curves get higher, because the block has more mass and so more energy.",
"why": "The energy comes from stretching the spring, ½*kA*^{2}. Mass is not part of it, so nothing changes."
}
],
"sample": [
"The graph does not change. The spring is the same and is stretched the same amount, so *E* = ½*kA*^{2} and *U*_{s} = ½*kx*^{2} are the same at every position. Then *K* = *E* − *U*_{s} is also the same."
]
},
{
"id": "D.ii",
"ask": [
"<b>Determine</b> how the period and the maximum speed of the block of mass 4*m* compare with those of the block of mass *m*."
],
"points": [
{
"tag": "calc",
"text": "A period that is twice as long, from *T* = 2*π*√(*m*/*k*)",
"yes": "*T* = 2*π*√(*m*/*k*), so with 4*m* the period is √4 = 2 times as long.",
"no": "The period is 4 times as long, because the mass is 4 times as large.",
"why": "The mass is inside a square root in *T* = 2*π*√(*m*/*k*). The square root of 4 is 2."
},
{
"tag": "calc",
"text": "A maximum speed that is half as large, from *v*_{max} = *A*√(*k*/*m*)",
"yes": "*v*_{max} = *A*√(*k*/*m*), so with 4*m* the speed is half as large.",
"no": "The maximum speed is the same, because the energy is the same.",
"why": "The kinetic energy is the same, but the mass is larger, so the speed must be smaller. Use *A*√(*k*/*m*)."
}
],
"sample": [
"*T* is proportional to √*m*, so the new period is 2*T*.",
"*v*_{max} is proportional to 1/√*m*, so the new maximum speed is half of the first one. The kinetic energy at the center is the same, but the mass is four times as large."
]
}
],
"watch": "The net force and the acceleration are greatest where the speed is zero, and zero where the speed is greatest."
},
"es": {
"title": "Un bloque en un resorte",
"intro": [
"Un bloque de masa *m* está unido a un resorte horizontal con constante del resorte *k* sobre una superficie sin fricción. El bloque se jala hasta *x* = +*A* y se suelta desde el reposo en el tiempo *t* = 0. Se mueve con movimiento armónico simple con periodo *T* y energía total *E*. La derecha es positiva."
],
"parts": [
{
"id": "A",
"ask": [
"Primero el bloque se mueve de +*A* a −*A* pasando por *x* = 0. En la figura, <b>dibuja</b> flechas que empiecen en los puntos para mostrar la fuerza neta sobre el bloque y la velocidad del bloque en cada posición durante este primer recorrido. Si una cantidad es cero, escribe \"0\" junto al punto.",
{
"fig": "p7-arrows",
"alt": "Un resorte unido a una pared a la izquierda, con el bloque dibujado en tres posiciones: menos A, cero y más A. Debajo de cada posición hay un punto para la fuerza neta y un punto para la velocidad."
}
],
"points": [
{
"tag": "draw",
"text": "Flechas de fuerza neta de igual longitud que apuntan hacia *x* = 0 en los dos extremos",
"yes": {
"fig": "p7-arrows-a",
"alt": "En menos A la fuerza neta apunta a la derecha y la velocidad es cero. En cero la fuerza neta es cero y la velocidad apunta a la izquierda. En más A la fuerza neta apunta a la izquierda y la velocidad es cero."
},
"no": {
"fig": "p7-n1",
"alt": "En menos A la fuerza neta apunta a la izquierda y en más A apunta a la derecha. En cero la fuerza neta es cero. En cero la velocidad apunta a la izquierda, y en los dos extremos es cero."
},
"why": "Un resorte estirado o comprimido regresa el bloque. Las dos flechas de fuerza tienen que apuntar hacia *x* = 0."
},
{
"tag": "draw",
"text": "Una fuerza neta de cero en *x* = 0",
"yes": {
"fig": "p7-arrows-a",
"alt": "En menos A la fuerza neta apunta a la derecha y la velocidad es cero. En cero la fuerza neta es cero y la velocidad apunta a la izquierda. En más A la fuerza neta apunta a la izquierda y la velocidad es cero."
},
"no": {
"fig": "p7-n2",
"alt": "En menos A la fuerza neta apunta a la derecha y en más A apunta a la izquierda. En cero la fuerza neta apunta a la izquierda. En cero la velocidad apunta a la izquierda, y en los dos extremos es cero."
},
"why": "Ahí el bloque se mueve a la izquierda, pero el resorte no está estirado. Sin estiramiento no hay fuerza, así que escribe 0."
},
{
"tag": "draw",
"text": "Una velocidad de cero en los dos extremos y una flecha de velocidad hacia la izquierda en *x* = 0",
"yes": {
"fig": "p7-arrows-a",
"alt": "En menos A la fuerza neta apunta a la derecha y la velocidad es cero. En cero la fuerza neta es cero y la velocidad apunta a la izquierda. En más A la fuerza neta apunta a la izquierda y la velocidad es cero."
},
"no": {
"fig": "p7-n3",
"alt": "En menos A la fuerza neta apunta a la derecha y en más A apunta a la izquierda. En cero la fuerza neta es cero. En cero la velocidad apunta a la derecha, y en los dos extremos es cero."
},
"why": "La pregunta es sobre el primer recorrido, de +*A* a −*A*. El bloque se mueve a la izquierda al pasar por *x* = 0."
}
],
"sample": [
{
"fig": "p7-arrows-a",
"alt": "En menos A la fuerza neta apunta a la derecha y la velocidad es cero. En cero la fuerza neta es cero y la velocidad apunta a la izquierda. En más A la fuerza neta apunta a la izquierda y la velocidad es cero. Las dos flechas de fuerza tienen igual longitud."
}
]
},
{
"id": "B",
"ask": [
"<b>Deduce</b> una expresión para la rapidez máxima del bloque en términos de *A*, *k* y *m*."
],
"points": [
{
"tag": "know",
"text": "Usar la conservación de la energía entre *x* = *A* y *x* = 0",
"yes": "No hay fricción, así que la energía total en *x* = *A* es igual a la energía total en *x* = 0.",
"no": "La fuerza del resorte es *F* = *kx*.",
"why": "Es cierto, pero la fuerza cambia en el camino. Compara la energía en *x* = *A* con la energía en *x* = 0."
},
{
"tag": "know",
"text": "Igualar ½*kA*^{2} con ½*mv*_{máx}^{2}",
"yes": "½*kA*^{2} = ½*mv*_{máx}^{2}",
"no": "*kA* = ½*mv*_{máx}^{2}",
"why": "*kA* es una fuerza, no una energía. La energía del resorte es ½*kA*^{2}."
},
{
"tag": "calc",
"text": "Una expresión final correcta: *v*_{máx} = *A*√(*k*/*m*)",
"yes": "*v*_{máx} = *A*√(*k*/*m*)",
"no": "*v*_{máx} = √(*kA*/*m*)",
"why": "*A* está al cuadrado en la ecuación de energía, así que sale de la raíz: *A*√(*k*/*m*)."
}
],
"sample": [
"En *x* = *A* toda la energía está en el resorte y en *x* = 0 toda es cinética.",
"½*kA*^{2} = ½*mv*_{máx}^{2}, así que *v*_{máx} = *A*√(*k*/*m*)."
]
},
{
"id": "C",
"ask": [
"En los ejes, <b>bosqueja y rotula</b> la energía potencial elástica *U*_{s} y la energía cinética *K* en función de la posición desde −*A* hasta +*A*.",
{
"fig": "p7-ku",
"alt": "Ejes en blanco de energía contra posición. Están marcadas las posiciones menos A, cero y más A. La energía total E está marcada con una línea punteada horizontal."
}
],
"points": [
{
"tag": "draw",
"text": "Una curva de *U*_{s} que es cero en *x* = 0, se curva hacia arriba y llega a *E* en los dos extremos",
"yes": {
"fig": "p7-ku-a",
"alt": "La energía potencial elástica es una curva en forma de U que es cero en el centro y llega a E en los dos extremos. La energía cinética es una curva invertida que es E en el centro y cero en los dos extremos."
},
"no": {
"fig": "p7-c1",
"alt": "La energía potencial del resorte es una V formada por dos rectas, cero en el centro y E en los dos extremos. La energía cinética es una curva invertida, E en el centro y cero en los dos extremos."
},
"why": "La energía depende de *x*^{2}, así que la gráfica es una curva, no una V."
},
{
"tag": "draw",
"text": "Una curva de *K* que es *E* en *x* = 0, se curva hacia abajo y llega a cero en los dos extremos",
"yes": {
"fig": "p7-ku-a",
"alt": "La energía potencial elástica es una curva en forma de U que es cero en el centro y llega a E en los dos extremos. La energía cinética es una curva invertida que es E en el centro y cero en los dos extremos."
},
"no": {
"fig": "p7-c2",
"alt": "La energía potencial del resorte es una curva que es cero en el centro y E en los dos extremos. La energía cinética es una curva invertida que en el centro llega solo a cerca de 60 por ciento de E."
},
"why": "En *x* = 0 el resorte no guarda energía, así que toda es cinética. La curva de *K* tiene que llegar a *E*."
},
{
"tag": "draw",
"text": "Curvas que suman *E* en cada posición (se cruzan en *E*/2)",
"yes": {
"fig": "p7-ku-a",
"alt": "La energía potencial elástica es una curva en forma de U que es cero en el centro y llega a E en los dos extremos. La energía cinética es una curva invertida que es E en el centro y cero en los dos extremos. Las curvas se cruzan en la mitad de E."
},
"no": {
"fig": "p7-c3",
"alt": "La energía potencial del resorte es una curva que es cero en el centro y E en los dos extremos. La energía cinética es un pico angosto que es E en el centro y baja rápido, así que las curvas se cruzan muy por debajo de la mitad de E."
},
"why": "Revisa un punto entre el centro y un extremo. Ahí *U*_{s} + *K* también tiene que ser igual a *E*, así que las curvas se cruzan en *E*/2."
}
],
"sample": [
{
"fig": "p7-ku-a",
"alt": "La energía potencial elástica es una curva en forma de U que es cero en el centro y llega a E en menos A y más A. La energía cinética es una curva invertida que es E en el centro y cero en los dos extremos. Las curvas se cruzan en la mitad de E."
}
]
},
{
"id": "D.i",
"ask": [
"Se cambia el bloque por uno de masa 4*m*. Se jala hasta la misma posición +*A* y se suelta desde el reposo. <b>Describe</b> cómo cambia la gráfica de la parte C, si es que cambia. <b>Justifica</b> tu respuesta."
],
"points": [
{
"tag": "why",
"text": "Decir que la gráfica no cambia, porque *E* = ½*kA*^{2} y *U*_{s} = ½*kx*^{2} no dependen de la masa",
"yes": "No cambia. El resorte y el estiramiento son los mismos, y ½*kA*^{2} no contiene la masa.",
"no": "Las dos curvas suben, porque el bloque tiene más masa y por eso más energía.",
"why": "La energía viene de estirar el resorte, ½*kA*^{2}. La masa no forma parte de ella, así que nada cambia."
}
],
"sample": [
"La gráfica no cambia. El resorte es el mismo y se estira lo mismo, así que *E* = ½*kA*^{2} y *U*_{s} = ½*kx*^{2} son iguales en cada posición. Entonces *K* = *E* − *U*_{s} también es igual."
]
},
{
"id": "D.ii",
"ask": [
"<b>Determina</b> cómo se comparan el periodo y la rapidez máxima del bloque de masa 4*m* con los del bloque de masa *m*."
],
"points": [
{
"tag": "calc",
"text": "Un periodo dos veces mayor, a partir de *T* = 2*π*√(*m*/*k*)",
"yes": "*T* = 2*π*√(*m*/*k*), así que con 4*m* el periodo es √4 = 2 veces mayor.",
"no": "El periodo es 4 veces mayor, porque la masa es 4 veces mayor.",
"why": "La masa está dentro de una raíz cuadrada en *T* = 2*π*√(*m*/*k*). La raíz cuadrada de 4 es 2."
},
{
"tag": "calc",
"text": "Una rapidez máxima igual a la mitad, a partir de *v*_{máx} = *A*√(*k*/*m*)",
"yes": "*v*_{máx} = *A*√(*k*/*m*), así que con 4*m* la rapidez es la mitad.",
"no": "La rapidez máxima es la misma, porque la energía es la misma.",
"why": "La energía cinética es la misma, pero la masa es mayor, así que la rapidez tiene que ser menor. Usa *A*√(*k*/*m*)."
}
],
"sample": [
"*T* es proporcional a √*m*, así que el nuevo periodo es 2*T*.",
"*v*_{máx} es proporcional a 1/√*m*, así que la nueva rapidez máxima es la mitad de la primera. La energía cinética en el centro es la misma, pero la masa es cuatro veces mayor."
]
}
],
"watch": "La fuerza neta y la aceleración son máximas donde la rapidez es cero, y son cero donde la rapidez es máxima."
}
},
{
"id": "phys8",
"course": "phys",
"unit": 8,
"kind": "lab",
"minutes": 24,
"url": "https://zornscience.org/science/physics-1/unit-8-fluids/",
"unitName": {
"en": "Fluids",
"es": "Fluidos"
},
"en": {
"title": "The floating tube",
"intro": [
"Students have a hollow tube that is closed at the bottom. A few masses inside make it float upright in a liquid of unknown density. The tube's cross-sectional area is 5.0 × 10^{−4} m^{2}. The mass *M*_{0} of the tube with these first masses is unknown. The students can add more known masses to the tube, and they have a ruler. They want to determine the density *ρ* of the liquid and *M*_{0}.",
{
"fig": "p8-lab",
"alt": "A tube with masses in its base floats upright in a liquid. The bottom of the tube is a depth d below the surface."
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Describe</b> a procedure the students could use to collect the data they need. Include the quantities to measure, how to measure them, and one step that reduces experimental uncertainty."
],
"points": [
{
"tag": "plan",
"text": "Measuring the depth *d* of the bottom of the tube with the ruler for at least four or five different values of added mass",
"yes": "Add a known mass and use the ruler to measure the depth of the bottom of the tube. Do this for five different added masses.",
"no": "Add a mass to the tube and measure how it floats.",
"why": "Measure what, and how many times? Name the depth *d*, the ruler, and at least four or five masses."
},
{
"tag": "plan",
"text": "A valid step that reduces uncertainty, such as waiting until the tube is still, reading at eye level, or repeating and averaging",
"yes": "Wait until the tube stops moving, and read the ruler at eye level.",
"no": "Repeat the experiment in a different liquid.",
"why": "A different liquid has a different density, so the readings do not belong together. Keep the same liquid, take several readings at each mass, and average them."
}
],
"sample": [
"Let the tube float upright and wait until it is still. Use the ruler to measure the depth *d* from the liquid surface to the bottom of the tube. Record *d* and the added mass *M*.",
"Read the ruler at eye level, and take three readings and average them. Repeat with at least five values of *M*."
]
},
{
"id": "B",
"ask": [
"The students graph *d* on the vertical axis and the added mass *M* on the horizontal axis. <b>Show that</b> the graph should be a straight line, and <b>explain</b> how to use it to <b>find</b> *ρ* and *M*_{0}."
],
"points": [
{
"tag": "know",
"text": "Using *F*_{b} = *F*_{g} to show that *d* = [1/(*ρA*)]*M* + *M*_{0}/(*ρA*)",
"yes": "It floats, so *F*_{b} = *F*_{g}: *ρAdg* = (*M* + *M*_{0})*g*. Then *d* = [1/(*ρA*)]*M* + *M*_{0}/(*ρA*), which is a line.",
"no": "The deeper the tube goes, the more mass it has, so the graph is a straight line.",
"why": "That says that *d* goes up with *M*, not that it is a line. Start from *F*_{b} = *F*_{g} and solve for *d*."
},
{
"tag": "why",
"text": "Stating that the slope is 1/(*ρA*) and the vertical intercept is *M*_{0}/(*ρA*) (or that *M*_{0} is the intercept divided by the slope)",
"yes": "The slope is 1/(*ρA*) and the intercept is *M*_{0}/(*ρA*).",
"no": "The slope is the density *ρ* and the intercept is *M*_{0}.",
"why": "Compare your equation with *y* = *mx* + *b*. The slope is 1/(*ρA*), and the intercept is *M*_{0}/(*ρA*)."
}
],
"sample": [
"The tube floats at rest, so *ρAdg* = (*M* + *M*_{0})*g* and *d* = [1/(*ρA*)]*M* + *M*_{0}/(*ρA*).",
"The slope is 1/(*ρA*), so *ρ* = 1/(*A* × slope). The intercept divided by the slope is *M*_{0}."
]
},
{
"id": "C.i",
"ask": [
"One group recorded the data in the table. <b>Complete</b> the table by converting each depth to meters.",
{
"table": [
[
"*M* (kg)",
"*d* (cm)",
"*d* (m)"
],
[
"0",
"5.1",
""
],
[
"0.010",
"7.4",
""
],
[
"0.020",
"10.1",
""
],
[
"0.030",
"12.4",
""
],
[
"0.040",
"15.1",
""
]
]
}
],
"points": [
{
"tag": "calc",
"text": "Five correct values: 0.051, 0.074, 0.101, 0.124, and 0.151 m",
"yes": "0.051, 0.074, 0.101, 0.124, 0.151",
"no": "0.51, 0.74, 1.01, 1.24, 1.51",
"why": "Divide by 100, not by 10. A depth of 1.51 m is almost as tall as a person, which is a sign to check."
}
],
"sample": [
"*d* (m): 0.051, 0.074, 0.101, 0.124, 0.151"
]
},
{
"id": "C.ii",
"ask": [
"<b>Plot</b> *d* in meters as a function of *M* on the grid. Label the axes with quantities, units, and a numbered scale. <b>Draw</b> a straight line of best fit.",
{
"fig": "grid",
"alt": "Blank grid, 10 large squares wide and 8 large squares tall, with no labels."
}
],
"points": [
{
"tag": "draw",
"text": "Axes labeled with quantities and units, with a linear scale that uses at least half of the grid",
"yes": {
"fig": "p8-lab-a",
"alt": "Graph with axes labeled depth in meters and added mass in kilograms, a scale that fills most of the grid, five points and a straight line of best fit."
},
"no": {
"fig": "p8-n1",
"alt": "The same data on a scale that is much too big, so that all five points sit in one small corner of the grid."
},
"why": "The labels are fine, but the data must fill at least half of the grid. Choose a scale that spreads the points out."
},
{
"tag": "draw",
"text": "Correctly plotting the five points",
"yes": {
"fig": "p8-lab-a",
"alt": "Graph with five points at (0, 0.051), (0.010, 0.074), (0.020, 0.101), (0.030, 0.124) and (0.040, 0.151)."
},
"no": {
"fig": "p8-n2",
"alt": "The same graph with only four points. The point for zero added mass is missing."
},
"why": "The row for 0 kg is data too. Plot it on the vertical axis, at 0.051 m."
},
{
"tag": "draw",
"text": "A straight line of best fit that follows the trend and does not have to pass through the origin",
"yes": {
"fig": "p8-lab-a",
"alt": "Graph with one straight line of best fit that passes close to all five points."
},
"no": {
"fig": "p8-n3",
"alt": "Graph with the five points joined from dot to dot, which makes a slightly bent path."
},
"why": "Do not connect the dots. Draw one straight line that follows the trend."
}
],
"sample": [
{
"fig": "p8-lab-a",
"alt": "Graph of depth d in meters against added mass in kilograms. Five points rise in a straight line from (0, 0.051) to (0.040, 0.151). The best fit line has a slope of about 2.5 meters per kilogram and crosses the vertical axis at about 0.050 m."
}
]
},
{
"id": "D",
"ask": [
"Use your line of best fit to <b>calculate</b> the density of the liquid and *M*_{0}."
],
"points": [
{
"tag": "calc",
"text": "Calculating *ρ* from the slope (slope about 2.5 m/kg, *ρ* about 800 kg/m^{3})",
"yes": "Slope = 2.5 m/kg. *ρ* = 1/[(5.0 × 10^{−4})(2.5)] = 800 kg/m^{3}",
"no": "Slope = 2.5 m/kg, so *ρ* = 1/2.5 = 0.40 kg/m",
"why": "The slope is 1/(*ρA*), so the area belongs in the calculation. The unit kg/m is a sign that something is missing."
},
{
"tag": "calc",
"text": "Calculating *M*_{0} from the intercept and slope (about 0.020 kg)",
"yes": "*M*_{0} = intercept/slope = 0.050/2.5 = 0.020 kg",
"no": "*M*_{0} = intercept = 0.050 kg",
"why": "The intercept is a depth, 0.050 m, not a mass. Divide it by the slope."
}
],
"sample": [
"Two points on the line: (0, 0.050 m) and (0.040 kg, 0.150 m). Slope = 0.100/0.040 = 2.5 m/kg.",
"*ρ* = 1/[(5.0 × 10^{−4} m^{2})(2.5 m/kg)] = 800 kg/m^{3}",
"*M*_{0} = intercept/slope = (0.050 m)/(2.5 m/kg) = 0.020 kg"
]
}
],
"watch": "A steeper line means a less dense liquid, because the tube must sink farther to displace the same mass of liquid."
},
"es": {
"title": "El tubo que flota",
"intro": [
"Unos estudiantes tienen un tubo hueco cerrado por abajo. Unas cuantas masas en su interior hacen que flote derecho en un líquido de densidad desconocida. El área de la sección transversal del tubo es de 5.0 × 10^{−4} m^{2}. La masa *M*_{0} del tubo con estas primeras masas es desconocida. Los estudiantes pueden agregar más masas conocidas al tubo y tienen una regla. Quieren determinar la densidad *ρ* del líquido y *M*_{0}.",
{
"fig": "p8-lab",
"alt": "Un tubo con masas en su base flota derecho en un líquido. La base del tubo está a una profundidad d bajo la superficie."
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Describe</b> un procedimiento que los estudiantes podrían usar para obtener los datos que necesitan. Incluye las cantidades que deben medir, cómo medirlas y un paso que reduzca la incertidumbre experimental."
],
"points": [
{
"tag": "plan",
"text": "Medir con la regla la profundidad *d* de la base del tubo para al menos cuatro o cinco valores distintos de masa agregada",
"yes": "Agrega una masa conocida y mide con la regla la profundidad de la base del tubo. Hazlo con cinco masas agregadas distintas.",
"no": "Agrega una masa al tubo y mide cómo flota.",
"why": "¿Qué se mide y cuántas veces? Nombra la profundidad *d*, la regla y al menos cuatro o cinco masas."
},
{
"tag": "plan",
"text": "Un paso válido que reduzca la incertidumbre, como esperar a que el tubo esté quieto, leer a la altura de los ojos o repetir y promediar",
"yes": "Espera a que el tubo deje de moverse y lee la regla a la altura de los ojos.",
"no": "Repite el experimento con otro líquido.",
"why": "Otro líquido tiene otra densidad, así que las lecturas no van juntas. Usa el mismo líquido, toma varias lecturas con cada masa y promédialas."
}
],
"sample": [
"Deja que el tubo flote derecho y espera a que esté quieto. Usa la regla para medir la profundidad *d* desde la superficie del líquido hasta la base del tubo. Anota *d* y la masa agregada *M*.",
"Lee la regla a la altura de los ojos, toma tres lecturas y promédialas. Repite con al menos cinco valores de *M*."
]
},
{
"id": "B",
"ask": [
"Los estudiantes grafican *d* en el eje vertical y la masa agregada *M* en el eje horizontal. <b>Muestra que</b> la gráfica debe ser una línea recta y <b>explica</b> cómo usarla para <b>encontrar</b> *ρ* y *M*_{0}."
],
"points": [
{
"tag": "know",
"text": "Usar *F*_{b} = *F*_{g} para mostrar que *d* = [1/(*ρA*)]*M* + *M*_{0}/(*ρA*)",
"yes": "Flota, así que *F*_{b} = *F*_{g}: *ρAdg* = (*M* + *M*_{0})*g*. Entonces *d* = [1/(*ρA*)]*M* + *M*_{0}/(*ρA*), que es una línea.",
"no": "Cuanto más se hunde el tubo, más masa tiene, así que la gráfica es una línea recta.",
"why": "Eso dice que *d* aumenta con *M*, no que sea una línea recta. Empieza con *F*_{b} = *F*_{g} y despeja *d*."
},
{
"tag": "why",
"text": "Decir que la pendiente es 1/(*ρA*) y la ordenada al origen es *M*_{0}/(*ρA*) (o que *M*_{0} es la ordenada al origen entre la pendiente)",
"yes": "La pendiente es 1/(*ρA*) y la ordenada al origen es *M*_{0}/(*ρA*).",
"no": "La pendiente es la densidad *ρ* y la ordenada al origen es *M*_{0}.",
"why": "Compara tu ecuación con *y* = *mx* + *b*. La pendiente es 1/(*ρA*) y la ordenada al origen es *M*_{0}/(*ρA*)."
}
],
"sample": [
"El tubo flota en reposo, así que *ρAdg* = (*M* + *M*_{0})*g* y *d* = [1/(*ρA*)]*M* + *M*_{0}/(*ρA*).",
"La pendiente es 1/(*ρA*), así que *ρ* = 1/(*A* × pendiente). La ordenada al origen entre la pendiente es *M*_{0}."
]
},
{
"id": "C.i",
"ask": [
"Un grupo anotó los datos de la tabla. <b>Completa</b> la tabla convirtiendo cada profundidad a metros.",
{
"table": [
[
"*M* (kg)",
"*d* (cm)",
"*d* (m)"
],
[
"0",
"5.1",
""
],
[
"0.010",
"7.4",
""
],
[
"0.020",
"10.1",
""
],
[
"0.030",
"12.4",
""
],
[
"0.040",
"15.1",
""
]
]
}
],
"points": [
{
"tag": "calc",
"text": "Cinco valores correctos: 0.051, 0.074, 0.101, 0.124 y 0.151 m",
"yes": "0.051, 0.074, 0.101, 0.124, 0.151",
"no": "0.51, 0.74, 1.01, 1.24, 1.51",
"why": "Divide entre 100, no entre 10. Una profundidad de 1.51 m es casi la estatura de una persona, señal de que hay que revisar."
}
],
"sample": [
"*d* (m): 0.051, 0.074, 0.101, 0.124, 0.151"
]
},
{
"id": "C.ii",
"ask": [
"<b>Grafica</b> *d* en metros en función de *M* en la cuadrícula. Rotula los ejes con cantidades, unidades y una escala numerada. <b>Dibuja</b> una línea recta de mejor ajuste.",
{
"fig": "grid",
"alt": "Cuadrícula en blanco, de 10 cuadros grandes de ancho y 8 cuadros grandes de alto, sin etiquetas."
}
],
"points": [
{
"tag": "draw",
"text": "Ejes rotulados con cantidades y unidades, con una escala lineal que use al menos la mitad de la cuadrícula",
"yes": {
"fig": "p8-lab-a",
"alt": "Gráfica con ejes rotulados profundidad en metros y masa agregada en kilogramos, una escala que ocupa casi toda la cuadrícula, cinco puntos y una línea recta de mejor ajuste."
},
"no": {
"fig": "p8-n1",
"alt": "Los mismos datos en una escala demasiado grande, con los cinco puntos en una esquina pequeña de la cuadrícula."
},
"why": "Los rótulos están bien, pero los datos tienen que ocupar al menos la mitad de la cuadrícula. Elige una escala que separe más los puntos."
},
{
"tag": "draw",
"text": "Graficar correctamente los cinco puntos",
"yes": {
"fig": "p8-lab-a",
"alt": "Gráfica con cinco puntos en (0, 0.051), (0.010, 0.074), (0.020, 0.101), (0.030, 0.124) y (0.040, 0.151)."
},
"no": {
"fig": "p8-n2",
"alt": "La misma gráfica con solo cuatro puntos. Falta el punto de cero masa agregada."
},
"why": "La fila de 0 kg también es un dato. Grafícala en el eje vertical, en 0.051 m."
},
{
"tag": "draw",
"text": "Una línea recta de mejor ajuste que siga la tendencia, aunque no pase por el origen",
"yes": {
"fig": "p8-lab-a",
"alt": "Gráfica con una sola línea recta de mejor ajuste que pasa cerca de los cinco puntos."
},
"no": {
"fig": "p8-n3",
"alt": "Gráfica con los cinco puntos unidos uno por uno, lo que forma un camino un poco quebrado."
},
"why": "No unas los puntos. Dibuja una sola línea recta que siga la tendencia."
}
],
"sample": [
{
"fig": "p8-lab-a",
"alt": "Gráfica de la profundidad d en metros contra la masa agregada en kilogramos. Cinco puntos suben en línea recta de (0, 0.051) a (0.040, 0.151). La línea de mejor ajuste tiene una pendiente de aproximadamente 2.5 metros por kilogramo y cruza el eje vertical en aproximadamente 0.050 m."
}
]
},
{
"id": "D",
"ask": [
"Usa tu línea de mejor ajuste para <b>calcular</b> la densidad del líquido y *M*_{0}."
],
"points": [
{
"tag": "calc",
"text": "Calcular *ρ* con la pendiente (pendiente de aproximadamente 2.5 m/kg, *ρ* de aproximadamente 800 kg/m^{3})",
"yes": "Pendiente = 2.5 m/kg. *ρ* = 1/[(5.0 × 10^{−4})(2.5)] = 800 kg/m^{3}",
"no": "Pendiente = 2.5 m/kg, así que *ρ* = 1/2.5 = 0.40 kg/m",
"why": "La pendiente es 1/(*ρA*), así que el área va en el cálculo. La unidad kg/m es señal de que falta algo."
},
{
"tag": "calc",
"text": "Calcular *M*_{0} con la ordenada al origen y la pendiente (aproximadamente 0.020 kg)",
"yes": "*M*_{0} = ordenada al origen/pendiente = 0.050/2.5 = 0.020 kg",
"no": "*M*_{0} = ordenada al origen = 0.050 kg",
"why": "La ordenada al origen es una profundidad, 0.050 m, no una masa. Divídela entre la pendiente."
}
],
"sample": [
"Dos puntos de la línea: (0, 0.050 m) y (0.040 kg, 0.150 m). Pendiente = 0.100/0.040 = 2.5 m/kg.",
"*ρ* = 1/[(5.0 × 10^{−4} m^{2})(2.5 m/kg)] = 800 kg/m^{3}",
"*M*_{0} = ordenada al origen/pendiente = (0.050 m)/(2.5 m/kg) = 0.020 kg"
]
}
],
"watch": "Una línea más inclinada significa un líquido menos denso, porque el tubo debe hundirse más para desplazar la misma masa de líquido."
}
}
];
  if (typeof module === "object" && module.exports) { module.exports = questions; return; }
  var root = document.querySelector('[data-zsa-activity="free-response-coach"]');
  if (root) root.addEventListener("zsa:request-phys", function (event) { event.detail.receive(questions); }, {once: true});
}());
