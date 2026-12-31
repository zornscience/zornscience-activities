# Spanish terminology choices

Reference: the ZornScience Style Kit v1.7, sections 4 to 6. Mexican Spanish, tú, noun-phrase titles, unchanged chemistry and decimal points. This inventory records choices beyond the supplied fixed interface text and glossary. Full feedback and explanatory translations are in each activity's `data.js`. Existing Gas Laws Spanish wording is preserved.

## Install manifests (manifest.json, manifest-es.json)

The app name a browser shows when a student installs the site. "Practice Activities" is the Style Kit section 5 term; the descriptions are the landing page's own meta descriptions.

English | Mexican Spanish
--- | ---
ZornScience Practice Activities (app name) | Actividades de práctica de ZornScience

## About this activity (tools/about-data.js)

Each activity's intro and related lessons, shown above the footer. Lesson titles are the official titles in Style Kit Appendix A; Physics Units 6 to 9, Quantitative Skills and the lab pages use the titles of their live Spanish pages on zornscience.org. The Quantitative Skills titles below are as listed on the live Spanish course page (Habilidades cuantitativas) on November 10, 2026. Activity terms in the intros follow the choices already recorded below (pesas ranuradas, línea de mejor ajuste, tarjetas de estudio, corrientes parásitas, foco, vaso de precipitados, bureta, semirreacción).

English | Mexican Spanish
--- | ---
About this activity | Acerca de esta actividad
Related lessons | Lecciones relacionadas
Students (course label) | Estudiantes
Physical Labs (course label) | Laboratorios presenciales
Quantitative Skills (course label) | Habilidades cuantitativas
Circuit Basics | Conceptos básicos de circuitos
Ohm's Law | Ley de Ohm
Series Circuits | Circuitos en serie
Electric Fields | Campos eléctricos
Electromagnetic Induction | Inducción electromagnética
Standing Waves | Ondas estacionarias
Refraction | Refracción
Scientific Notation | Notación científica
Calculator Skills | Habilidades con la calculadora
Reading Graphs | Lectura de gráficas
Slope and Rate of Change | Pendiente y razón de cambio
Significant Figures | Cifras significativas
Metric Prefixes | Prefijos métricos
Unit Conversions | Conversiones de unidades
Dimensional Analysis | Análisis dimensional
Ratios and Proportions | Razones y proporciones
Percents | Porcentajes
Percent Error and Percent Change | Error porcentual y cambio porcentual
Reading Formulas | Lectura de fórmulas
Rearranging Equations | Despeje de ecuaciones
Substituting with Units | Sustitución con unidades
Direct and Inverse Relationships | Relaciones directas e inversas
Exponents and Logarithms | Exponentes y logaritmos
Trigonometry Basics | Conceptos básicos de trigonometría
Vectors | Vectores
Numbers, Units, Ratios and Percents, Equations, Graphs and Change, Advanced Tools (Quantitative Skills sections) | Números, Unidades, Razones y porcentajes, Ecuaciones, Gráficas y cambio, Herramientas avanzadas
Net Ionic Equations Lab | Laboratorio de ecuaciones iónicas netas

## Quantitative Skills practice (shared words)

The generated practice pages follow the live Spanish Quantitative Skills lessons and Style Kit sections 4 to 6: cifras significativas (never abbreviated), notación científica, punto decimal, lugares decimales, redondear. Numbers keep the decimal point and comma thousands. The engine's notes for typed answers (in `shared/zsa-practice-model.js`):

English | Mexican Spanish
--- | ---
Your answer (field label) | Tu respuesta
New numbers every set. | Números nuevos en cada serie.
skill (topic) | habilidad
Check the unit. This answer is in {unit}. | Revisa la unidad. Esta respuesta va en {unit}.
This answer has no unit. | Esta respuesta no lleva unidad.
standard notation | notación estándar
a number from 1 to less than 10, times a power of 10 | un número de 1 a menos de 10, por una potencia de 10
first number (coefficient) | primer número
Check the sign. | Revisa el signo.
rounded too far | demasiado redondeada
Use a decimal point, not a comma, like 3.5. | Usa punto decimal, no coma, como en 3.5.
Type only the number, like 3.2e4 or 3.2 x 10^4. (three labs, shared/zsa-number.js) | Escribe solo el número, como 3.2e4 o 3.2 x 10^4.
Write the power of 10 with ^, like 3.2 x 10^4. | Escribe la potencia de 10 con ^, como en 3.2 x 10^4.
Type the unit after the number. | Escribe la unidad después del número.

## Question-set practice interface (shared/zsa-practice.js 1.1)

The skill cards, progress track, streak, steps panel and results of all 24 question-set pages (the Quantitative Skills sets and AP Chemistry Units 1 to 9). The words are in `M.engineEs` in `shared/zsa-practice-model.js`; the engine uses them before a page's own table. Buttons keep the site's infinitive style (Elegir otro tema, Intentar de nuevo); prompts to the student use tú (Elige). Practicar mis errores and Mejor racha were already in this file and are reused as they are.

English | Mexican Spanish
--- | ---
Choose a skill to practice (legend over the cards) | Elige una habilidad para practicar
Choose a topic to practice (AP legend) | Elige un tema para practicar
Choose a skill (button) | Elegir una habilidad
Choose a topic (AP button) | Elegir un tema
Every skill in one set (Mixed review card) | Todas las habilidades en una serie
Every topic in one set (AP Mixed review card) | Todos los temas en una serie
Multiple choice / {n} multiple choice | Opción múltiple / {n} de opción múltiple
Typed answers / 1 typed answer / {n} typed answers | Respuestas escritas / 1 respuesta escrita / {n} respuestas escritas
Typed answers with units | Respuestas escritas con unidades
Typed equations | Ecuaciones escritas
Show the steps | Mostrar los pasos
{n} correct in a row. (feedback) | {n} correctas seguidas.
{n} in a row (streak chip) | {n} seguidas
Best streak: {n} in a row | Mejor racha: {n} seguidas
New numbers (a new generated set) | Números nuevos
Practice my misses | Practicar mis errores
Results by skill | Resultados por habilidad
Choose a unit (unit menu prompt, shared copy) | Elige una unidad

Sources that agreed: opción múltiple is the question type in Google Forms' Spanish help and the wording of Ceneval's EXANI-II guide (Mexico); mostrar los pasos matches Symbolab's "Mostrar pasos" and eMathHelp's "mostrando los pasos", and this file's "Mostrar la solución paso a paso"; racha for consecutive correct answers matches this file's Mejor racha and Duolingo's racha as reported by Xataka México; respuestas escritas follows the Jalisco Recrea Avanza booklets' "preguntas que se contestan por escrito" and this file's Tu respuesta; serie and habilidad were already set for these pages (Avance de la serie, skill (topic) | habilidad).

## AP Units 5 to 9 topic summaries (1.1.1)

One line per topic on the topic cards, in `summary` in each unit's `data.js`. They reuse each unit's glossary above (velocidad, intermediario, paso determinante de la velocidad, alrededores, calorímetro de vaso de espuma, tabla ICE, regla del 5%, perturbación, desplazamiento, amortiguador, semiequivalencia, titulante, E°celda, ecuación de Nernst). Wording new to these pages:

English | Mexican Spanish
--- | ---
salt solutions | soluciones salinas
basic anions | aniones básicos
physically sensible roots | raíces con sentido físico (as "raíz física" in Unit 7)
the temperature where ΔG° changes sign | temperatura donde ΔG° cambia de signo
freeze (heating curve) | congelar (as "congelación" in Unit 6)

## Scientific Notation Practice (1.0.0)

Terms from the live Spanish lesson: notación científica, notación estándar, coeficiente (called "primer número" in feedback, as in the lesson's own explanations), base, exponente positivo / negativo, punto decimal, dígito distinto de cero, "llena los lugares vacíos con ceros". Additional wording:

English | Mexican Spanish
--- | ---
To scientific notation | A notación científica
To standard notation | A notación estándar
Reading scientific notation | Lectura de la notación científica
Move the decimal point 3 places to the left | Mueve el punto decimal 3 lugares a la izquierda
10 or more / from 1 to less than 10 / less than 1 | 10 o más / de 1 a menos de 10 / menor que 1
The exponent counts the places the decimal point moved. | El exponente cuenta los lugares que se movió el punto decimal.
Scientific notation rules | Reglas de la notación científica

## Significant Figures Practice (1.0.0)

Terms from the live Spanish lesson: dígitos distintos de cero, ceros al inicio, ceros entre dígitos distintos de cero, ceros al final, el primer dígito que quitas, redondea hacia arriba. Additional wording:

English | Mexican Spanish
--- | ---
Counting significant figures | Conteo de cifras significativas
Rounding | Redondeo
Multiplying and dividing | Multiplicación y división
Adding and subtracting | Suma y resta
the last kept digit | el último dígito que conservas
Zeros hold the places | Los ceros ocupan los lugares
Line up the decimal points. | Alinea los puntos decimales.
Significant figure rules | Reglas de las cifras significativas
beaker (lab) | vaso de precipitados
cart | carrito

## Ratios and Proportions Practice (1.0.0)

The live Spanish lesson is titled Razones y proporciones (section Razones y porcentajes) and says razón for ratio. Lesson and section names keep those titles; activity text follows the Style Kit glossary: relación for ratio and relación molar for mole ratio. Additional wording:

English | Mexican Spanish
--- | ---
Writing and simplifying ratios | Escritura y simplificación de relaciones
Solving proportions | Resolución de proporciones
Mole ratios | Relaciones molares
the ratio of X to Y | la relación de X a Y
3 to 2 | 3 a 2
in simplest form | en su forma más simple
the reverse order | el orden inverso
the first quantity named goes first | la cantidad que se menciona primero va primero
Keep the same units in the same spots | Mantén las mismas unidades en los mismos lugares
the unknown (x) | la incógnita
Cross-multiply | Multiplica en cruz
coefficient | coeficiente
balanced equation | ecuación balanceada
A formula with no number in front has a coefficient of 1. | Una fórmula sin número al frente tiene coeficiente 1.
The ratio is upside down. | La relación está invertida.
form from / react with / are needed to make | se forman a partir de / reaccionan con / se necesitan para producir
pea plant cross; tall, short | cruza de plantas de chícharo; altas, bajas
marbles | canicas
flask | matraz
string, rope | hilo, cuerda
scoop (of salt) | porción
baking soda | bicarbonato de sodio
towns (on a map) | pueblos
At the same speed | A la misma rapidez
stretches a spring | estira un resorte

## Percents Practice (1.0.0)

Follows the live Spanish lesson, Porcentajes, and the Style Kit glossary (porcentaje, composición porcentual, rendimiento porcentual, teórico, real, masa molar). Additional wording:

English | Mexican Spanish
--- | ---
Percents and decimals | Porcentajes y decimales
Percent of a whole | Porcentaje de un total
whole (part ÷ whole) | total
part | parte
Percent means per hundred | Porcentaje significa por cada cien
move the decimal point 2 places left | mueve el punto decimal 2 lugares a la izquierda
percent by mass, by volume | porcentaje en masa, en volumen
actual yield, theoretical yield | rendimiento real, rendimiento teórico
You collect (a product) | Obtienes
breaks down into | se descompone en
Which calculation gives ...? | ¿Qué cálculo da ...?
sprouted; absent, present; trials | germinaron; faltaron, asistieron; intentos
soil sample; brass key | muestra de suelo; llave de latón
seawater; fertilizer bag | agua de mar; costal de fertilizante
vinegar, acetic acid | vinagre, ácido acético
Questions give any others. | Las preguntas dan las demás.
advice, not scored | una sugerencia y no cuentan en la puntuación

## Percent Error and Percent Change Practice (1.0.0)

The live Spanish lesson is titled Error porcentual y cambio porcentual and says error porcentual, and the activity text and the Molar Volume lab use the same term (unified December 22, 2026).

English | Mexican Spanish
--- | ---
Percent error | Porcentaje de error
Percent change | Cambio porcentual
Setups and signs | Planteamientos y signos
the true value scientists agree on | el valor verdadero en el que coinciden los científicos
goes on the bottom | va abajo
absolute value bars | barras de valor absoluto
new minus original | nuevo menos original
A decrease needs a negative sign. | Una disminución lleva signo negativo.
Keep the sign. | Conserva el signo.
increased, decreased | aumentó, disminuyó
by 12% of the original mass | 12% respecto a la masa original
It cannot be found without an accepted value. | No se puede saber sin un valor aceptado.
Positive, Negative (the percent change) | Positivo, Negativo
the answer keeps n significant figures | la respuesta conserva n cifras significativas
standard mass; standard rod | pesa patrón; barra patrón
acceleration due to gravity | aceleración debida a la gravedad
speed of sound; specific heat | rapidez del sonido; calor específico
## Trigonometry Basics Practice (1.0.0)

Terms from the live Spanish lesson (Conceptos básicos de trigonometría): triángulo rectángulo, ángulo recto, hipotenusa, lado opuesto, lado adyacente, cateto, seno (sen θ, sen⁻¹), coseno, tangente, función trigonométrica inversa, modo de grados, radianes. Calculator keys stay SIN, COS, TAN and 2nd. SOH CAH TOA keeps its English expansion, marked `lang="en"`. Ratio is relación (Style Kit glossary), where the lesson says razón and razones trigonométricas. Additional wording:

English | Mexican Spanish
--- | ---
Naming the sides (topic) | Identificación de los lados
Finding a side (topic) | Cálculo de un lado
Finding an angle (topic) | Cálculo de un ángulo
Round to the nearest degree. | Redondea al grado más cercano.
across from θ | frente a θ
the leg next to θ | el cateto junto a θ
the other acute angle, at the top of the triangle | el otro ángulo agudo, en la parte de arriba del triángulo
on top of / on the bottom of the ratio | en el numerador / en el denominador de la relación
opposite over adjacent | opuesto entre adyacente
The −1 means undo, not 1 over. | El −1 significa deshacer, no 1 entre.
That ratio is upside down. | Esa relación está invertida.
Memory aid: | Para recordar (en inglés):
Not to scale. | No está a escala.
kite | papalote
ladder | escalera
wheelchair ramp | rampa para silla de ruedas
rise (of a ramp or roof) | subida
line of sight | línea de visión
the wrong trig function | la función trigonométrica equivocada
Which expression gives θ? | ¿Qué expresión da el valor de θ?

## Vectors Practice (1.0.0)

Terms from the live Spanish lesson (Vectores): vector, escalar, magnitud, dirección, resultante, de punta a cola, cola, punta, desplazamiento, velocidad, rapidez, fuerza neta, perpendiculares, teorema de Pitágoras, componente horizontal, componente vertical, al norte del este, al sur del este, sobre la horizontal; components are written R sen θ. The topic title follows the glossary (componentes de vectores). Additional wording:

English | Mexican Spanish
--- | ---
Scalars and vectors (topic) | Escalares y vectores
Same and opposite directions (topic) | Misma dirección y direcciones opuestas
Perpendicular vectors (topic) | Vectores perpendiculares
has a size only | solo tiene magnitud
15 N upward, 15 N downward | 15 N hacia arriba, 15 N hacia abajo
7 N east (a direction after a vector) | 7 N al este
points east | apunta hacia el este
1 square = 10 N (arrow scale) | 1 cuadro = 10 N
37° south of west | 37° al sur del oeste
25° east of north | 25° al este del norte
at 25° from the vertical | con un ángulo de 25° respecto a la vertical
east component | componente hacia el este
sine and cosine switch | el seno y el coseno se intercambian
Measure from east | Mide desde el este
relative to the water, relative to the shore | respecto al agua, respecto a la orilla
tug of war | competencia de jalar la cuerda
hiker | excursionista
wagon | carrito

## Metric Prefixes Practice (1.0.0)

Terms from the live Spanish lesson (Prefijos métricos): prefijo métrico, unidad base, potencia de diez, escalera de prefijos, peldaño, mueve el punto decimal, lugares. Prefix names: mega, kilo, centi, mili (not milli), micro, nano; with meters they take an accent (kilómetros, centímetros, milímetros, micrómetros, nanómetros, megámetros); gramos and litros do not (miligramos, microlitros). Symbols keep their case (M, m, μ). Additional wording:

English | Mexican Spanish
--- | ---
Prefix meanings | Significado de los prefijos
The prefix ladder | La escalera de prefijos
Converting | Conversiones
Rungs from top to bottom | Peldaños de arriba hacia abajo
Moving the decimal point | Movimiento del punto decimal
In 4.5 mg, what power of ten does the prefix stand for? | En 4.5 mg, ¿qué potencia de diez representa el prefijo?
How do you write 37 nanograms with a symbol? | ¿Cómo escribes 37 nanogramos con símbolo?
so they are 3 places apart | así que están a 3 lugares de distancia
The new unit, m, is smaller, so the number gets bigger | La unidad nueva, m, es más pequeña, así que el número se hace más grande
3 places to the right / to the left | 3 lugares a la derecha / a la izquierda
Count places, not rungs. | Cuenta lugares, no peldaños.
The exponents differ by 5 | Los exponentes difieren en 5
Not every rung is 3 places apart. | No todos los peldaños están a 3 lugares.
Capital M is mega; lowercase m is milli. | La M mayúscula es mega; la m minúscula es mili.
μ is the Greek letter mu. | μ es la letra griega mu.
Case matters | Las mayúsculas importan
The zero at the end stays | El cero al final se queda

## Unit Conversions Practice (1.0.0)

Terms from the live Spanish lesson (Conversiones de unidades) and the Style Kit: factor de conversión, igualdad, numerador, denominador, unidad nueva arriba, unidad inicial abajo, tacha las unidades que se cancelan, voltea el factor, factores exactos, planteamiento (setup), cifras significativas. Unit names: segundos, minutos, horas, días, yardas, pies, pulgadas, centímetros; the symbols stay s, min, h, d, yd, ft, in, cm. Additional wording:

English | Mexican Spanish
--- | ---
Conversion factors | Factores de conversión
Setting up and converting | Planteamiento y conversión
Exact factors and significant figures | Factores exactos y cifras significativas
Using conversion factors | Uso de los factores de conversión
Exact equalities | Igualdades exactas
defined equality | igualdad definida
exact equality | igualdad exacta
Which conversion factor do you multiply by? | ¿Por qué factor de conversión multiplicas?
Which setup converts ...? | ¿Qué planteamiento convierte ...?
What went wrong? | ¿Qué salió mal?
the units come out as s²/min | las unidades quedan como s²/min
Keep each number with its own unit. | Deja cada número con su propia unidad.
the flipped factor | el factor volteado
upside down | al revés
Your factor was upside down. | Tu factor estaba al revés.
A calculator shows | Una calculadora muestra
every calculator digit | todos los dígitos de la calculadora
unlimited significant figures | cifras significativas ilimitadas
the measurement's 3 significant figures | las 3 cifras significativas de la medición
Significant figures count here. | Aquí cuentan las cifras significativas.

## Dimensional Analysis Practice (1.0.0)

Terms from the live Spanish lesson (Análisis dimensional) and the Style Kit: análisis dimensional, traza el camino, encadena factores, meta, unidades al cuadrado y al cubo, eleva al cubo el factor, centímetro cúbico, razón de cambio (rate), densidad, planteamiento. Additional wording:

English | Mexican Spanish
--- | ---
Chains of factors | Cadenas de factores
Rates and densities | Razones de cambio y densidades
Squared and cubed units | Unidades al cuadrado y al cubo
Units of the result | Unidades del resultado
Path: d → h → min → s. | Camino: d → h → min → s.
Map the path first | Primero traza el camino
each bottom unit cancels the top unit before it | cada unidad de abajo cancela la unidad de arriba anterior
Convert one unit at a time. | Convierte una unidad a la vez.
The unit h is on the bottom of km/h, so h goes on top of its factor. | La unidad h está abajo en km/h, así que h va arriba en su factor.
Square / Cube the whole factor, numbers and units | Eleva al cuadrado / al cubo todo el factor, números y unidades
Cubic units need the factor cubed, not squared. | Las unidades cúbicas necesitan el factor al cubo, no al cuadrado.
Follow the path to the end | Sigue el camino hasta el final
Convert both parts of g/mL | Convierte las dos partes de g/mL
on the wrong side | del lado equivocado
Let the units check the setup | Deja que las unidades revisen el planteamiento
What unit does ... give? | ¿Qué unidad da ...?
exactly (1 cm³ = 1 mL exactly) | exactamente

## Reading Formulas Practice (1.0.0)

Terms from the live Spanish lesson "Lectura de fórmulas": fórmula, variable, constante, subíndice (etiquetas con nombre), inicial / final, cambio en, final menos inicial, multiplicación implícita, mayúsculas y minúsculas, masa, masa molar, volumen, velocidad, peso. "Times" is "por" and "divided by" is "entre". Formulas and symbols are unchanged. Additional wording:

English | Mexican Spanish
--- | ---
Equations (lesson section) | Ecuaciones
Symbols and subscripts | Símbolos y subíndices
Formulas in words | Fórmulas en palabras
Change: final minus initial | Cambio: final menos inicial
One-step substitution | Sustitución de un paso
What does d stand for? | ¿Qué representa d?
How do you read F = ma aloud? | ¿Cómo se lee F = ma en voz alta?
Case matters. | Las mayúsculas y minúsculas importan.
capital / lowercase (letter) | mayúscula / minúscula
Letters side by side mean multiply. | Las letras juntas significan multiplicar.
fraction bar | barra de fracción
acceleration due to gravity | aceleración de la gravedad
gas constant | constante de los gases
moles of gas | moles de gas
reference sheet | hoja de referencia
name tag | etiqueta con nombre
The negative sign means the temperature decreased. | El signo negativo significa que la temperatura disminuyó.
warms / cools (temperature) | se calienta / se enfría
speeds up / slows down | acelera / frena
Keep 1 decimal place, and include the sign if it is negative. | Conserva 1 lugar decimal e incluye el signo si es negativo.
backpack, box, large dog | mochila, caja, perro grande

## Rearranging Equations Practice (1.1.0)

Terms from the live Spanish lesson "Despeje de ecuaciones": despejar ("despeja m"), reacomodar, dejar sola la variable, sustituir, operación opuesta, en ambos lados, orden inverso, deshacer, balanza, denominador, el atajo del triángulo, dividir entre. Additional wording:

English | Mexican Spanish
--- | ---
Solving for one variable | Despeje de una variable
The first step | El primer paso
Rearrange, then calculate | Despeje y cálculo
Solve d = vt for t. | Despeja t en d = vt.
This is upside down. | Esto está al revés.
Undo steps in reverse order. | Deshaz los pasos en orden inverso.
Divide both sides by v. | Divide ambos lados entre v.
Subtract 32 from both sides. | Resta 32 en ambos lados.
one side only | solo en un lado
An equation is a balance. | Una ecuación es una balanza.
three-letter formula | fórmula de tres letras
Your equation | Tu ecuación
Type your answer as an equation. | Escribe tu respuesta como una ecuación.
Write an equation with t alone on one side. Letters you can use: d, v and t. | Escribe una ecuación con t sola en un lado. Letras que puedes usar: d, v y t.
(type vf) | (escribe vf)
Type your equation first. | Primero escribe tu ecuación.
Write one equation with a single equals sign, like t = d/v. | Escribe una ecuación con un solo signo igual, como t = d/v.
Get t alone on one side of the equals sign, and leave it out of the other side. | Deja t sola en un lado del signo igual y quítala del otro lado.
The letter w is not in this problem. Use only: d, v, t. | La letra w no está en este problema. Usa solo: d, v, t.
Check your parentheses: each ( needs a ). | Revisa tus paréntesis: cada ( necesita un ).
Almost: write parentheses around what is on the bottom of the fraction. | Casi: escribe paréntesis alrededor de lo que está abajo de la fracción.
That is not the same as the answer. Check that you did the same step to both sides. | Eso no es igual a la respuesta. Revisa que hayas hecho el mismo paso en ambos lados.
specific heat | calor específico
absorbs … of heat | absorbe … de calor
A thermometer reads 98.6 °F. | Un termómetro marca 98.6 °F.
a piece of (metal) | un trozo de
aluminum, copper, iron, lead, mercury, gold, ethanol, silver | aluminio, cobre, hierro, plomo, mercurio, oro, etanol, plata
Then substitute: | Luego sustituye:
To 3 significant figures, that is 37.0 °C. | Con 3 cifras significativas, eso es 37.0 °C.

## Substituting with Units Practice (1.0.0)

Terms from the live Spanish lesson "Sustitución con unidades": sustituir, unidad, se cancelan, convierte antes de sustituir, predice la unidad, planteamiento, fuerza neta, trabajo, presión, rapidez (promedio), newton, joule, kelvin, energía cinética (EC). Unit names stay lowercase and unchanged (newton, joule, kelvin); KE is written EC. Additional wording:

English | Mexican Spanish
--- | ---
Units in a substitution | Unidades en una sustitución
Choosing the setup | Elección del planteamiento
Answers with units | Respuestas con unidades
Convert, then substitute | Conversión antes de sustituir
What unit does this substitution leave? | ¿Qué unidad deja esta sustitución?
kg·m/s², which is a newton (N) | kg·m/s², que es un newton (N)
Which setup gives … in m/s? | ¿Qué planteamiento da … en m/s?
Predict the unit. Is the setup right? | Predice la unidad. ¿Es correcto el planteamiento?
so the setup is right / wrong | así que el planteamiento es correcto / incorrecto
Work the units: | Calcula las unidades:
named units / base units | unidades con nombre / unidades base
Type the unit after the number. | Escribe la unidad después del número.
container (gas) | recipiente
toy car | carrito de juguete
push (a box) | empujar (una caja)
Change it to kelvin. | Cámbiala a kelvin.

## Direct and Inverse Relationships Practice (1.0.0)

Terms from the live Spanish lesson: relación directa, relación inversa, directamente proporcional, inversamente proporcional, pasa por el origen, se duplica, se triplica, se reduce a la mitad, se reduce a la tercera parte, se multiplica por 4, prueba del producto, constante, lineal, cuadrática (squared), ley de Boyle. The lesson's "prueba de la razón" (ratio test) is not used: the Style Kit keeps "relación" for ratio, and in this lesson "relación" also names the relationship, so the Spanish text writes the test out as "y ÷ x da el mismo valor en todas las filas". In Spanish sentences the variable y is "la variable y", so it is never read as the word "y" (and); formulas keep y ÷ x and x × y. Additional wording:

English | Mexican Spanish
--- | ---
Identifying relationships | Identificación de relaciones
Changing x | Cambios en x
Finding the constant | Cálculo de la constante
Predictions | Predicciones
Squared relationship | Relación cuadrática
Linear, but not direct | Lineal, pero no directa
Tests for relationships (reference) | Pruebas para identificar relaciones
a curve that drops steeply, then flattens out and never touches the axes | una curva que baja de forma pronunciada, luego se aplana y nunca toca los ejes
a curve that bends upward | una curva que se dobla hacia arriba
is cut in half / becomes one third (one fourth) as large | se reduce a la mitad / se reduce a la tercera (cuarta) parte
increases by 2 / decreases by 3 | aumenta en 2 / disminuye en 3
a graph of y against x | la gráfica de y contra x
What kind of relationship is this? | ¿Qué tipo de relación es?
What happens to y? | ¿Qué le pasa a la variable y?
in every row | en todas las filas
kelvin temperature | temperatura en kelvin
distance fallen | distancia de caída
stretch (spring) | estiramiento
weights hung on a spring | pesas colgadas de un resorte
pulled with a force | se jala con una fuerza
a ball dropped from rest | una pelota que se suelta desde el reposo
the same trip / average speed | el mismo viaje / rapidez promedio

## Exponents and Logarithms Practice (1.0.0)

Terms from the live Spanish lesson: exponente, logaritmo (log), potencia de diez, base, coeficientes, suma / resta / multiplica los exponentes, potencia de una potencia, exponente cero, exponente negativo, concentración de iones de hidrógeno, tecla LOG, segunda función, lugares decimales, deshaz el log. The calculator key keeps its label: "segunda función: 2nd, LOG". Additional wording:

English | Mexican Spanish
--- | ---
Exponent rules | Reglas de los exponentes
Logarithms | Logaritmos
Exponent and log rules (reference) | Reglas de exponentes y logaritmos
Write ... as one power of ten. What is the exponent? | Escribe ... como una sola potencia de diez. ¿Cuál es el exponente?
Enter only the exponent | Escribe solo el exponente
top minus bottom | el de arriba menos el de abajo
Adjust (the coefficient) | Ajusta
Which number equals ...? | ¿Qué número es igual a ...?
log(x) is between which two whole numbers? | ¿Entre qué dos números enteros está log(x)?
Numbers below 1 have negative logs. | Los números menores que 1 tienen logaritmos negativos.
log asks: 10 to what power? | El log pregunta: ¿10 elevado a qué potencia?
Check: (bracketing) | Comprobación:
Use the lesson's rule | Usa la regla de la lección
precision counts | la precisión cuenta
Light travels at ... | La luz viaja a ...
How long does it take? | ¿Cuánto tarda?

## AP Chemistry Unit 9 Practice (1.0.0)

Uses the supplied AP glossary, including entropía absoluta, energía libre de Gibbs, favorabilidad termodinámica, termodinámicamente favorable, control cinético, control termodinámico, reacciones acopladas, celda galvánica (voltaica), celda electrolítica, ánodo, cátodo, puente salino, semirreacción, potencial estándar de reducción, potencial de celda, constante de Faraday, electrólisis and ley de Faraday. Formulas, state symbols, unit symbols and decimal points are preserved. New activity wording beyond the supplied glossary:

English | Mexican Spanish
--- | ---
hydration shell | capa de hidratación
current efficiency | eficiencia de corriente
electrical work | trabajo eléctrico
charge balance | balance de carga
activation barrier | barrera de activación
ground-state arrangement | distribución del estado fundamental
standard reduction potential table | tabla de potenciales estándar de reducción
driving force | fuerza impulsora
ion migration | migración de iones
intensive potential | potencial intensivo
positional freedom | libertad de posición

New question-set unit IDs are J/(mol·K), V, C and A. Existing IDs kJ/mol, K, s, g, mol and ratio are reused. Unit symbols are identical in both languages; ratio is displayed as no units / sin unidades. Use ampere and coulomb for spelled-out unit names.

## AP Chemistry Unit 8 Practice (1.0.0)

Mexican Spanish follows Style Kit sections 4 to 6. AP terms use amortiguador, capacidad amortiguadora, titulación, punto de equivalencia, punto de semiequivalencia, curva de titulación, indicador, punto final, par conjugado ácido-base, ion hidronio, constante de acidez (Ka), constante de basicidad (Kb), porcentaje de ionización, anfótero, ácido poliprótico and tabla ICE. Decimal points, state symbols and formulas are preserved. Added wording beyond the supplied glossary:

English | Mexican Spanish
--- | ---
analyte | analito
titrant | titulante
deprotonated form | forma desprotonada
normalized species fractions | fracciones normalizadas de especies
conjugate ratio | razón conjugada
conjugate-base hydrolysis | hidrólisis de la base conjugada
stoichiometric limit | límite estequiométrico
external reservoir | reservorio externo
alkoxide | alcóxido
carboxyl group | grupo carboxilo
free-ion concentrations | concentraciones de iones libres
analytical concentration | concentración analítica
counterion | contraion
fraction ionized | fracción ionizada
proton donor | donador de protones
protonation | protonación

## AP Chemistry Unit 7 Practice (1.0.0)

Reviewed against the attached ZornScience Style Kit v1.9, sections 1, 4, 5 and 6. All twelve supplied topic titles and AP glossary terms are preserved. Uses tabla ICE (inicial, cambio, equilibrio), never RICE; ion has no accent. Equilibrium constants and quotients use no units / sin unidades, as in earlier units. Additional activity wording:

English | Mexican Spanish
--- | ---
concentration versus time | concentración contra tiempo
rate versus time | velocidad contra tiempo
plateau | meseta
small-x approximation | aproximación de x pequeña
re-equilibration | restablecimiento del equilibrio
ion product | producto iónico
sparingly soluble | poco soluble
dimer | dímero
monomer | monómero
association / dissociation | asociación / disociación
activity (thermodynamic) | actividad
physical root | raíz física
macroscopic composition | composición macroscópica

## AP Chemistry Unit 6 Practice (1.0.0)

Uses the supplied Style Kit v1.9 AP glossary and exact Unit 6 topic titles. Sistema / alrededores, calor / temperatura / energía térmica, equilibrio térmico, capacidad calorífica, capacidad calorífica específica (calor específico), capacidad calorífica molar, calorímetro de vaso de espuma, calor de fusión / vaporización (entalpía de fusión / vaporización), tramo inclinado / tramo plano, entalpía de reacción, entalpía de enlace, entalpía de formación (entalpía estándar de formación), estado estándar, función de estado, diagrama de energía, primera ley de la termodinámica and endotérmico / exotérmico retain the glossary wording. Units remain J, kJ, kJ/mol and °C, never translated.

Additional activity wording recorded here:

English | Mexican Spanish
--- | ---
heat-capacity-weighted mean | promedio ponderado por capacidad calorífica
heat of mixing | calor de mezcla
pressure-volume work | trabajo de presión-volumen
thermostatted vessel | recipiente con termostato
atomization | atomización
gas-phase bond-breaking quantity | cantidad de ruptura de enlace en fase gaseosa
reference form | forma de referencia
reaction as written | reacción tal como está escrita
heat-loss bias | sesgo por pérdida de calor

## AP Chemistry Unit 5 Practice (1.0.0)

Reviewed against the attached ZornScience Style Kit v1.9, sections 1, 4, 5 and 6. The eleven user-supplied topic titles and AP glossary are exact. Interface title: Práctica de la unidad 5 de Química AP. Reaction rate always uses velocidad, never rapidez. State symbols, formulas, decimal points and units are preserved. All questions, feedback, reference text and SVG descriptions are bilingual.

Required AP terms retained: ley de velocidad, constante de velocidad, orden de reacción, orden global, vida media, ley de velocidad integrada, velocidad inicial, método de las velocidades iniciales, velocidad promedio, velocidad instantánea, reacción elemental, mecanismo de reacción, reacción global, intermediario, catalizador, paso determinante de la velocidad, molecularidad, modelo de colisiones, colisión exitosa, energía de activación, complejo activado, estado de transición, coordenada de reacción, perfil de energía, aproximación de preequilibrio and ecuación de Arrhenius.

Newly recorded vocabulary used in this unit:

English | Mexican Spanish
--- | ---
secant slope | pendiente secante
tangent slope | pendiente tangente
normalized reaction rate | velocidad de reacción normalizada
pre-exponential factor / Arrhenius prefactor | factor preexponencial de Arrhenius
local forward barrier | barrera directa local
free equilibrium concentration | concentración libre de equilibrio
initial analytical totals | totales analíticos iniciales
collision-count model | modelo de conteo de colisiones
surface site / active site | sitio de superficie / sitio activo
heterogeneous catalysis | catálisis heterogénea
uncatalyzed / catalyzed pathway | ruta sin catalizador / ruta con catalizador
finite lifetime | vida finita

No source style kit, WordPress or zornscience.org edits.

## AP Chemistry Unit 4 Practice (1.0.0)

Reviewed against the attached ZornScience Style Kit v1.9, sections 1, 4, 5 and 6. The user's supplied nine topic titles and AP glossary take precedence. Interface title: Práctica de la unidad 4 de Química AP. All questions, distractors, explanations, reference rules and model SVG text are paired. State symbols remain (aq). Oxidation uses número de oxidación. AP practice uses razón molar as requested; existing Chemistry activities keep relación molar.

English | Mexican Spanish
--- | ---
net ionic equation | ecuación iónica neta
complete ionic equation | ecuación iónica completa
molecular equation | ecuación molecular
spectator ion | ion espectador
limiting reactant | reactivo limitante
theoretical / actual / percent yield | rendimiento teórico / rendimiento real / rendimiento porcentual
mole ratio / stoichiometry | razón molar / estequiometría
buret / titrant / analyte | bureta / titulante / analito
equivalence point / endpoint | punto de equivalencia / punto final
strong / weak electrolyte | electrolito fuerte / electrolito débil
precipitation reaction | reacción de precipitación
Brønsted-Lowry acid / base | ácido de Brønsted-Lowry / base de Brønsted-Lowry
conjugate acid / base | ácido conjugado / base conjugada
oxidation number | número de oxidación
oxidizing / reducing agent | agente oxidante / agente reductor
half-reaction | semirreacción
physical / chemical change | cambio físico / cambio químico
evidence of a reaction | evidencia de una reacción
extent of ionization | grado de ionización
molecular connectivity | conectividad molecular
bond-counting model | modelo de conteo de enlaces
reaction group | grupo de reacción

Newly documented term entries for this unit: complete ionic equation, molecular equation, evidence of a reaction, extent of ionization, molecular connectivity, bond-counting model and reaction group. Other rows retain or collect the requested existing AP terms. Overshoot wording is “se pasa” in the student prompt and an explicit volume comparison in the explanation. No changes to the source style kit, WordPress or zornscience.org.

## AP Chemistry Unit 3 Practice (1.0.0)

Reviewed against the attached ZornScience Style Kit v1.9, sections 1, 4, 5 and 6, with the user's supplied thirteen topic titles taking precedence. Interface title: Práctica de la unidad 3 de Química AP. All topic titles appear exactly as supplied in `apchem-unit3-practice/data.js`. Formulas, charges, decimal points and numbers match English. Particle speed uses rapidez and temperatures use lowercase kelvin. The schematic SVG is labeled modelo and has translated accessible text.

Required AP glossary terms used in the questions and reference:

English | Mexican Spanish
--- | ---
London dispersion forces (LDF) | fuerzas de dispersión de London (FDL)
hydrogen bond | puente de hidrógeno
partial pressure / mole fraction | presión parcial / fracción molar
kinetic molecular theory | teoría cinético-molecular
Maxwell-Boltzmann distribution | distribución de Maxwell-Boltzmann
particle speed | rapidez de partículas
molarity | molaridad
miscible / immiscible | miscible / inmiscible
chromatography | cromatografía
stationary phase / mobile phase | fase estacionaria / fase móvil
retention factor | factor de retención
wavelength / frequency | longitud de onda / frecuencia
photon / Planck's constant | fotón / constante de Planck
absorbance | absorbancia
path length / molar absorptivity | longitud de trayectoria / absortividad molar
calibration curve | curva de calibración
cuvette | celda
like dissolves like | lo semejante disuelve a lo semejante

New activity-specific terms beyond the supplied glossary:

English | Mexican Spanish
--- | ---
excluded volume | volumen excluido
compressibility | compresibilidad
volatility | volatilidad
solvent front | frente del disolvente
solvent blank | blanco de disolvente
hydroxyl group | grupo hidroxilo
hydrolysis | hidrólisis
azeotrope | azeótropo
distillate | destilado
rotational transition | transición rotacional
vibrational transition | transición vibracional
electronic excitation | excitación electrónica

Retained existing terms include hidratación, no electrolito and ordenada al origen. Full paired question and feedback translations, including the model curve and reference panel, are in `apchem-unit3-practice/data.js`. No edits to the source style kit, WordPress or zornscience.org.

## AP Chemistry Unit 2 Practice (1.0.0)

Reviewed against the attached ZornScience Style Kit v1.9, sections 1, 4, 5 and 6. The seven supplied topic titles are used exactly. AP vocabulary uses diagrama de Lewis, carga formal, resonancia, hibridación, enlace metálico, mar de electrones, aleación intersticial / sustitucional, red cristalina and ley de Coulomb. Existing par libre, geometría electrónica, geometría molecular and ángulo de enlace are retained. Geometry names agree in the feminine: lineal, trigonal plana, tetraédrica and piramidal trigonal.

Newly recorded terms used in this activity:

English | Spanish
--- | ---
Lewis diagram | diagrama de Lewis
hybridization | hibridación
metallic bonding | enlace metálico
sea of electrons | mar de electrones
interstitial alloy | aleación intersticial
substitutional alloy | aleación sustitucional
crystal lattice | red cristalina
Coulomb's law | ley de Coulomb
network covalent solid | sólido covalente de red
bond order | orden de enlace
bond length | longitud de enlace
bond dissociation energy | energía de disociación del enlace
internuclear distance | distancia internuclear
potential well depth | profundidad del pozo
bonding pair | par de enlace
nonbonding electrons | electrones no enlazantes
delocalized electrons | electrones deslocalizados
resonance contributor | contribuyente de resonancia
resonance hybrid | híbrido de resonancia
charge separation | separación de cargas
elementary charge | carga elemental
metal core | centro metálico
host metal | metal base
brass | latón
hardness | dureza
malleability / ductility | maleabilidad / ductilidad
sigma bond / pi bond | enlace sigma / enlace pi
unhybridized p orbital | orbital p no hibridado
side-by-side overlap | superposición lateral
ethene | eteno
cyanate | cianato

Interface title: Práctica de la unidad 2 de Química AP. Mixed review remains Repaso mixto. Units use pm, kJ, kJ/mol and e unchanged. The angle unit is degrees / grados. Formal charges use signed integers in units of e. Full paired feedback and the accessible SVG description are in `apchem-unit2-practice/data.js`.

## AP Chemistry Unit 1 Practice (1.0.0)

The eight topic titles follow the supplied official titles exactly. Decimal points, formulas, charges, numbers, and unit symbols are identical in both languages. Interface title: Práctica de la unidad 1 de Química AP. Mixed review: Repaso mixto. Complete question and feedback translations are paired in `apchem-unit1-practice/data.js`.

English | Spanish
--- | ---
binding energy | energía de ligadura
core electrons | electrones internos
shielding | apantallamiento
subshell | subnivel
unpaired electron | electrón desapareado
integrated peak area | área integrada de un pico
mass fraction | fracción en masa
mass percent | porcentaje en masa
percent abundance | abundancia porcentual
molecular formula | fórmula molecular
Pauli exclusion principle | principio de exclusión de Pauli
Hund's rule | regla de Hund
principal quantum number | número cuántico principal
ionic lattice | red iónica
successive ionization energies | energías de ionización sucesivas

## Ion Charge Trainer: Explore (1.6.0)

Words for the free-play screen. Atom, proton, electron, ion, cation, anion, noble gas level and charge follow the Style Kit section 6 glossary (átomo, protón, electrón, ion with no accent, catión, anión, nivel de energía). The mode names match the Nuclear Stability Model (Explore = Explorar, Challenges = Retos).

English | Mexican Spanish
--- | ---
Explore / Challenges | Explorar / Retos
Build an ion | Construye un ion
Neutral atom | Átomo neutro
Cation: a positive ion | Catión: un ion positivo
Anion: a negative ion | Anión: un ion negativo
Particle balance | Balance de partículas
Full outer level, like neon | Nivel externo lleno, como neón
Drag an electron in (the tray) | Arrastra un electrón hacia el átomo
Back to neutral | Volver a neutro

## Science terms and ion names

English | Spanish
--- | ---
(electron) arrangement | distribución
a higher electronegativity | una mayor electronegatividad
a higher first ionization energy | una mayor primera energía de ionización
a larger atomic radius | un mayor radio atómico
actinium ion | ion de actinio
activity series | serie de actividad
aluminum atom | átomo de aluminio
aluminum ion | ion de aluminio
americium ion | ion de americio
ammonia | amoniaco
ammonium | amonio
ammonium ion | ion amonio
antimonide ion | ion antimoniuro
arsenide ion | ion arseniuro
astatide ion | ion astaturo
atomic mass | masa atómica
barium ion | ion de bario
bent | angular
berkelium ion | ion de berkelio
beryllium chloride | cloruro de berilio
beryllium ion | ion de berilio
bismuth ion | ion de bismuto
bond angle | ángulo de enlace
bond dipole | dipolo de enlace
bonding electrons | electrones de enlace
boron trifluoride | trifluoruro de boro
brine | salmuera
bromide | bromuro
bromide ion | ion bromuro
bromine atom | átomo de bromo
bromine pentafluoride | pentafluoruro de bromo
building block | bloque
cadmium ion | ion de cadmio
calcium atom | átomo de calcio
calcium carbonate | carbonato de calcio
calcium ion | ion de calcio
californium ion | ion de californio
carbon dioxide | dióxido de carbono
carbon disulfide | disulfuro de carbono
carbon monoxide | monóxido de carbono
carbon tetrachloride | tetracloruro de carbono
carbonate | carbonato
carbonate ion | ion carbonato
central atom | átomo central
cerium(III) ion | ion de cerio(III)
cerium(IV) ion | ion de cerio(IV)
cesium ion | ion de cesio
charge | carga
chlorate ion | ion clorato
chloride | cloruro
chloride ion | ion cloruro
chlorine atom | átomo de cloro
chlorine trifluoride | trifluoruro de cloro
chromium(II) ion | ion de cromo(II)
chromium(III) ion | ion de cromo(III)
cobalt(II) ion | ion de cobalto(II)
cobalt(III) ion | ion de cobalto(III)
conversion setup | planteamiento de conversión
copper atom | átomo de cobre
copper(I) ion | ion de cobre(I)
copper(II) ion | ion de cobre(II)
cryolite | criolita
curium ion | ion de curio
cyanide ion | ion cianuro
denominator / numerator | denominador / numerador
dichloromethane | diclorometano
dipole | dipolo
displacement | desplazamiento
double bond / single bond / triple bond | enlace doble / enlace simple / enlace triple
dysprosium ion | ion de disprosio
effective nuclear charge | carga nuclear efectiva
einsteinium ion | ion de einsteinio
electron domain | dominio electrónico
electron geometry | geometría electrónica
electron transfer | transferencia de electrones
erbium ion | ion de erbio
europium(II) ion | ion de europio(II)
europium(III) ion | ion de europio(III)
excess (reacts with excess oxygen) | en exceso
expanded octet | octeto expandido
feedback | retroalimentación
fermium ion | ion de fermio
filling order | orden de llenado
fluoride | fluoruro
fluoride ion | ion fluoruro
formal charge | carga formal
formaldehyde | formaldehído
francium ion | ion de francio
free element | elemento libre
full outer energy level | nivel externo lleno
gadolinium ion | ion de gadolinio
gain / loss | ganancia / pérdida
gain electrons / lose electrons | ganar electrones / perder electrones
gallium ion | ion de galio
given (value) | dato
given quantity | cantidad dada
gold(I) ion | ion de oro(I)
gold(III) ion | ion de oro(III)
greatest common factor | máximo común divisor
ground state | estado fundamental
group / column | grupo / columna
hafnium ion | ion de hafnio
half-life | vida media
halogens | halógenos
heatmap | mapa de calor
holmium ion | ion de holmio
hydride ion | ion hidruro
hydrogen chloride | cloruro de hidrógeno
hydrogen cyanide | cianuro de hidrógeno
hydrogen ion | ion de hidrógeno
hydrogen sulfide | sulfuro de hidrógeno
hydroxide | hidróxido
ignition | ignición
indium ion | ion de indio
inert anode | ánodo inerte
iodate | yodato
iodide | yoduro
iodide ion | ion yoduro
iodine atom | átomo de yodo
iridium(III) ion | ion de iridio(III)
iridium(IV) ion | ion de iridio(IV)
iron atom | átomo de hierro
iron(II) ion | ion de hierro(II)
iron(III) ion | ion de hierro(III)
isoelectronic | isoelectrónico
lanthanum ion | ion de lantano
lawrencium ion | ion de lawrencio
lead(II) ion | ion de plomo(II)
lead(IV) ion | ion de plomo(IV)
left over (leftover molecules) | sobrante (moléculas que sobran)
linear | lineal
lithium atom | átomo de litio
lithium ion | ion de litio
lutetium ion | ion de lutecio
magnesium atom | átomo de magnesio
magnesium ion | ion de magnesio
manganese(II) ion | ion de manganeso(II)
manganese(IV) ion | ion de manganeso(IV)
mendelevium ion | ion de mendelevio
mercury(I) ion | ion de mercurio(I)
mercury(II) ion | ion de mercurio(II)
methane | metano
molecular geometry | geometría molecular
molecule / molecules | molécula / moléculas
molten | fundido
molybdenum(IV) ion | ion de molibdeno(IV)
molybdenum(VI) ion | ion de molibdeno(VI)
negative charge | carga negativa
neodymium ion | ion de neodimio
neptunium ion | ion de neptunio
neutral atom | átomo neutro
nickel ion | ion de níquel
niobium ion | ion de niobio
nitrate | nitrato
nitrate ion | ion nitrato
nitride | nitruro
nitride ion | ion nitruro
nitrite | nitrito
nitrite ion | ion nitrito
nitrogen atom | átomo de nitrógeno
nitrogen trifluoride | trifluoruro de nitrógeno
nobelium(II) ion | ion de nobelio(II)
nobelium(III) ion | ion de nobelio(III)
octahedral | octaédrica
octet / octet rule | octeto / regla del octeto
osmium ion | ion de osmio
outer atom | átomo externo
outer electrons | electrones externos
outer energy level | nivel externo
oxide | óxido
oxide ion | ion óxido
oxygen atom | átomo de oxígeno
oxygen difluoride | difluoruro de oxígeno
ozone | ozono
palladium(II) ion | ion de paladio(II)
palladium(IV) ion | ion de paladio(IV)
partner swap | intercambio de pareja
Pauling scale | escala de Pauling
period / row | periodo / fila
phosphate | fosfato
phosphate ion | ion fosfato
phosphide ion | ion fosfuro
phosphorus pentachloride | pentacloruro de fósforo
phosphorus trichloride | tricloruro de fósforo
platinum(II) ion | ion de platino(II)
platinum(IV) ion | ion de platino(IV)
plutonium ion | ion de plutonio
polonium(II) ion | ion de polonio(II)
polonium(IV) ion | ion de polonio(IV)
positive charge | carga positiva
potassium atom | átomo de potasio
potassium chlorate | clorato de potasio
potassium ion | ion de potasio
praseodymium ion | ion de praseodimio
promethium ion | ion de prometio
protactinium ion | ion de protactinio
radium ion | ion de radio
reaction box | caja de reacción
resonance structure | estructura de resonancia
rhenium(IV) ion | ion de renio(IV)
rhenium(VII) ion | ion de renio(VII)
rhodium ion | ion de rodio
rubidium ion | ion de rubidio
ruthenium(III) ion | ion de rutenio(III)
ruthenium(IV) ion | ion de rutenio(IV)
samarium ion | ion de samario
scandium ion | ion de escandio
seesaw | de balancín
selenide ion | ion seleniuro
setup (chain of conversion factors) | planteamiento
silane | silano
silver atom | átomo de plata
silver ion | ion de plata
single-bond covalent radius | radio covalente de enlace simple
sodium atom | átomo de sodio
sodium ion | ion de sodio
sparingly soluble | poco soluble
square planar | cuadrada plana
square pyramidal | piramidal cuadrada
stable isotope | isótopo estable
starting moles | moles iniciales
stoichiometric | estequiométrico
stranded (molecules with nothing to react with) | se quedan sin reaccionar
strontium ion | ion de estroncio
sulfate | sulfato
sulfate ion | ion sulfato
sulfide | sulfuro
sulfide ion | ion sulfuro
sulfite | sulfito
sulfite ion | ion sulfito
sulfur atom | átomo de azufre
sulfur dichloride | dicloruro de azufre
sulfur dioxide | dióxido de azufre
sulfur hexafluoride | hexafluoruro de azufre
sulfur tetrafluoride | tetrafluoruro de azufre
sulfur trioxide | trióxido de azufre
T-shaped | en forma de T
tantalum ion | ion de tantalio
technetium(IV) ion | ion de tecnecio(IV)
technetium(VII) ion | ion de tecnecio(VII)
telluride ion | ion telururo
terbium ion | ion de terbio
tetrahedral | tetraédrica
thallium(I) ion | ion de talio(I)
thallium(III) ion | ion de talio(III)
thorium ion | ion de torio
thulium ion | ion de tulio
tin(II) ion | ion de estaño(II)
tin(IV) ion | ion de estaño(IV)
titanium(III) ion | ion de titanio(III)
titanium(IV) ion | ion de titanio(IV)
trend direction | dirección de la tendencia
trigonal bipyramidal | bipiramidal trigonal
trigonal planar | trigonal plana
trigonal pyramidal | piramidal trigonal
triiodide ion | ion triyoduro
tungsten(IV) ion | ion de tungsteno(IV)
tungsten(VI) ion | ion de tungsteno(VI)
unrounded | sin redondear
uranium(IV) ion | ion de uranio(IV)
uranium(VI) ion | ion de uranio(VI)
vanadium(III) ion | ion de vanadio(III)
vanadium(V) ion | ion de vanadio(V)
water | agua
worked solution | solución paso a paso
xenon difluoride | difluoruro de xenón
xenon tetrafluoride | tetrafluoruro de xenón
ytterbium ion | ion de iterbio
yttrium ion | ion de itrio
zinc atom | átomo de zinc
zinc ion | ion de zinc
zirconium ion | ion de zirconio
(a catalyst) is used up / is given back | se consume / se recupera al final
A-B collisions | colisiones A-B
absolute zero | cero absoluto
acetic acid | ácido acético
Apple green flame | Llama de color verde manzana
average collision energy (RT) | energía de colisión promedio (RT)
barium chloride | cloruro de bario
barrier (energy profile) | barrera
beaker | vaso de precipitados
best-fit line | línea de mejor ajuste
bisulfite | bisulfito
blank (spectrophotometer) | blanco
Blue-green flame | Llama de color verde azulado
Blue-violet flame | Llama de color violeta azulado
bromothymol blue | azul de bromotimol
Bunsen burner | mechero Bunsen
calcium chloride | cloruro de calcio
cesium chloride | cloruro de cesio
clear (solution) | transparente
Cobalt(II) chloride / Nickel(II) chloride / Copper(II) sulfate | Cloruro de cobalto(II) / Cloruro de níquel(II) / Sulfato de cobre(II)
collision energy | energía de colisión
collision theory | teoría de colisiones
colorless / pale pink / pink (solution colors) | incolora / rosa pálido / rosa
colorless | incoloro
colors of light (violet, blue, green, yellow, orange, red, deep red, infrared) | luz violeta, azul, verde, amarilla, naranja, roja, roja intensa, infrarroja (feminine, agree with luz)
compression / expansion | compresión / expansión
concentration vs. time (graph title) | concentración en función del tiempo
condense / condensation | condensarse / condensación
condition (a solution in a bath) | acondicionar
container (of gas) | recipiente
copper chloride | cloruro de cobre
Crimson red flame | Llama de color rojo carmesí
detector | detector
DI water / deionized | agua desionizada / desionizada (bottle label "H₂O DI")
distilled water | agua destilada
disturbance / disturb (an equilibrium) | perturbación / perturbar
drop by drop / slow stream / fast stream | gota a gota / chorro lento / chorro rápido
electron cloud | nube electrónica
endpoint (clock reaction) | punto final
energy balance | balance de energía
energy conservation | conservación de la energía
equivalence (short graph label) / half-equivalence | equivalencia / semiequivalencia
flame color | color de la llama
flame test | prueba de la llama
flame | llama
flask (Erlenmeyer) | matraz
formic acid | ácido fórmico
graduated cylinder | probeta graduada
grating (diffraction) | rejilla
handout (lab) | hoja de trabajo del laboratorio
heat flow | flujo de calor
heat transfer | transferencia de calor
Heated metal in water | Metal caliente en agua
heating / cooling | calentar / enfriar
held (constant) | constante
helium, neon, argon, krypton, xenon | helio, neón, argón, kriptón, xenón
hit (a particle hitting a wall) | choque
ΔHreaction, Tmetal,initial | ΔHreacción, Tmetal,inicial
hydrochloric acid | ácido clorhídrico
hypochlorous acid | ácido hipocloroso
ice bath / warm (water) bath | baño de hielo / baño tibio (baño de agua tibia)
ideal gas model | modelo de gas ideal
indicator range | intervalo del indicador
insulated calorimeter | calorímetro aislado
insulation (calorimeter label) | aislante
Intense golden yellow flame | Llama de color amarillo dorado intenso
intercept (y-intercept) | ordenada al origen
inverse-rate proxy | medida indirecta del inverso de la velocidad de reacción
iodine clock | reloj de yodo
iodine-starch complex | complejo yodo-almidón
kelvin (spoken) | kelvin
key points (of a titration curve) | puntos clave
kinetic energy (KE, abbreviated) | energía cinética (EC)
known salts | sales conocidas
lab bench | mesa de laboratorio
lamp (light source, instrument drawing) | fuente
limiting reagent | reactivo limitante
lithium chloride | cloruro de litio
London dispersion attractions | atracciones de dispersión de London
mass-action teaching model | modelo didáctico basado en la ley de acción de masas
meniscus | menisco
metal salt | sal metálica
metal sample | muestra de metal
methyl orange | naranja de metilo
methyl red | rojo de metilo
methylamine | metilamina
mixture | mezcla
mol/(L·simulated s) | mol/(L·s simulado)
molar (spoken concentration unit) | molar
monoprotic acids and bases | ácidos y bases monopróticos
most probable speed | rapidez más probable
nitrogen, oxygen | nitrógeno, oxígeno
Orange-red / brick red flame | Llama de color rojo anaranjado / rojo ladrillo
Pale lilac flame | Llama de color lila pálido
particle / dot (in the simulation) | partícula / punto
particle / particles | partícula / partículas
pathway (catalyst's lower-Ea route) | ruta
pH curve | curva de pH
pH meter (sentences) | medidor de pH
pH meter (short apparatus label) | pHmetro
pH probe | electrodo de pH
phenolphthalein | fenolftaleína
piston | pistón
potassium chloride | cloruro de potasio
potassium iodate | yodato de potasio
pressure gauge | manómetro
qwater, qsolution, mwater, Twater (subscript words) | qagua, qsolución, magua, Tagua
r(forward) / r(reverse) (rate symbols) | rdirecta / rinversa
reaction progress (energy profile axis) | avance de la reacción
reaction vessel | recipiente de reacción
reagent | reactivo
real gas / ideal gas mode | gas real / modo ideal
red / orange / yellow / green / blue (solution colors) | roja / naranja / amarilla / verde / azul (feminine: they describe la solución)
relative forward / reverse reaction rate | velocidad relativa de la reacción directa / inversa
root mean square speed | media cuadrática (de la rapidez)
sample holder | portamuestras
Scarlet red flame | Llama de color rojo escarlata
schematic molecule counts | número esquemático de moléculas
share of collisions (chart axis) | fracción de colisiones
sodium chloride | cloruro de sodio
sodium contamination | contaminación con sodio
sodium hydroxide | hidróxido de sodio
sodium metabisulfite | metabisulfito de sodio
solid curve / dashed curve | curva continua / curva discontinua
solution colors (pink, pale ..., deep ..., colorless) | rosa, ... pálido, ... intenso, incoloro
speed distribution | distribución de rapideces
standard (calibration standard) | estándar (pl. estándares)
starch | almidón
starting pH | pH inicial
stock solution (KIO₃ stock) | solución concentrada (KIO₃ concentrado on short labels)
stopcock | llave de paso
stopwatch | cronómetro
stray light | luz parásita
Strong acid + strong base | Ácido fuerte + base fuerte
strontium chloride | cloruro de estroncio
successful collisions (count) | colisiones exitosas
sweep (automatic series of points) | barrido
temperature probe | sonda de temperatura
temperature trace | curva de temperatura
thermometer | termómetro
transmittance | transmitancia
trial / run | ensayo
undefined (Qc of an empty vessel) | indefinido
unknown (sample of unknown concentration) | muestra desconocida
unknown sample | muestra desconocida
used up (reactant consumed) | se consume / se consumió
van der Waals equation | ecuación de van der Waals
variable-volume reactor | reactor de volumen variable
wire loop | asa de alambre
X vs Y (graph name) | X contra Y
zero (the spectrophotometer), zeroed | ajustar a cero, ajustado a cero
chemical bonding (lab title) | enlace químico
Unknown {n} (unknown sample in this lab, in sentences) | muestra desconocida {n}
Unknowns 1, 2, and 3 | las muestras desconocidas 1, 2 y 3
aluminum foil boat / foil boat | charola de papel aluminio / charola
hot plate | parrilla
beaker tongs / tongs | pinzas para vaso de precipitados / pinzas
watch glass | vidrio de reloj
inspection light | lámpara de inspección
borosilicate | borosilicato
conductivity tester (direct-contact) | conductímetro (de contacto directo)
conductivity probe (immersed) / probes (touching a solid) | sonda de conductividad / puntas
conductivity meter (instrument label) | conductímetro
solid conductivity / liquid conductivity | conductividad del sólido / conductividad del líquido
conductivity readings: none, low, medium, high, very high | nula, baja, media, alta, muy alta
OPEN (circuit, meter display) | ABIERTO
current (meter indicator) | corriente
electrodes | electrodos
balance (laboratory) | balanza
weigh boat | navecilla de pesaje
glass stirring rod | varilla de vidrio
test tube | tubo de ensayo
stirrer / coffee stirrer | agitador / agitador de café
mortar and pestle | mortero y pistilo
scoopula | espátula
spatula-tip portion | porción tomada con la punta de la espátula
cyclohexane | ciclohexano
nonpolar solvent | disolvente no polar
lactose | lactosa
appearance | apariencia
luster / metallic luster | brillo / brillo metálico
malleable / malleability | maleable / maleabilidad
brittle | quebradizo
melting behavior | comportamiento al fundirse
melt / sublime / vaporize / decompose | fundirse / sublimarse / vaporizarse / descomponerse
browns (on heating) | se pone café
granules | gránulos
facets (of crystals) | caras
off-white | blanquecino
yellow-brown | café amarillento
goggles | lentes de seguridad
anode / cathode | ánodo / cátodo
cell potential | potencial de celda
standard reduction potential | potencial estándar de reducción
galvanic (cell) / electrolytic (cell) | galvánica / electrolítica
half-cell | semicelda
salt bridge | puente salino
electrode | electrodo
electrochemical cell | celda electroquímica
voltmeter | voltímetro
power supply | fuente de poder
DC supply (SVG label) | FUENTE CD
load (external circuit) | carga
meter branch | rama del medidor
unit ion activity | actividad iónica unitaria
overpotential | sobrepotencial
negligible current | corriente despreciable
terminal voltage under load | voltaje en las terminales bajo carga
neutral metal atoms | átomos metálicos neutros
nitrate ions / potassium ions | iones nitrato / iones de potasio
charge balance | balance de carga
agar gel | gel de agar
E°cell = E°cathode − E°anode | E°celda = E°cátodo − E°ánodo
zinc / copper / silver | zinc / cobre / plata
balanced reaction event | evento de reacción balanceado
analytical balance | balanza analítica
Büchner funnel | embudo Büchner
clay triangle | triángulo de porcelana
constant mass | masa constante
crucible | crisol
crucible tongs | pinzas para crisol
decant | decantar
desiccator | desecador
drying oven | horno de secado
filter paper | papel filtro
filtrate | filtrado
hot-vessel gripper | sujetador para recipientes calientes
hygroscopic | higroscópico
insoluble | insoluble
potassium carbonate | carbonato de potasio
residual moisture / residual water | humedad residual / agua residual
sediment / settle (a precipitate) | sedimento / asentarse, sedimentación
side-arm flask | matraz Kitasato
sodium carbonate | carbonato de sodio
stirring rod | varilla de agitación
supernatant | sobrenadante
vacuum filtration | filtración al vacío
wash (a precipitate) | lavado (lavar)
weighing (a measurement) | pesada
conductivity | conductividad
conductivity tester (solid conductivity tester) | conductímetro (conductímetro para sólidos)
doping (semiconductor) | dopaje
dull (surface) | opaco
fracture / fractures (a solid) | fracturarse / se fractura
HCl Waste (beaker label) | Residuos de HCl (SVG label "RESIDUOS DE HCl")
metallic reflection | reflejo metálico
pestle | pistilo
pipette (noun) / to pipette | pipeta / pipetear
semiconductor behavior | se comporta como semiconductor
sheet (a flattened metal) | lámina
surface oxide layer | capa de óxido de la superficie
test tube / test-tube rack | tubo de ensayo / gradilla
unknown (solid sample, this lab) | muestra desconocida (button caption "Desconocida")
waste beaker | vaso de precipitados para residuos
Copper(II) sulfate | Sulfato de cobre(II)
Lead(II) nitrate | Nitrato de plomo(II)
Silver nitrate | Nitrato de plata
Iron(III) nitrate | Nitrato de hierro(III)
lead(II) sulfate | sulfato de plomo(II)
lead(II) chloride | cloruro de plomo(II)
silver chloride | cloruro de plata
iron(III) hydroxide | hidróxido de hierro(III)
copper(II) hydroxide | hidróxido de cobre(II)
borosilicate glassware | material de vidrio de borosilicato
reagent bottle | frasco de reactivo
metal strip | tira de metal
coating (on a metal) | recubrimiento
settle / settling (of a precipitate) | asentarse / asentamiento
curdy (precipitate) | grumoso
gelatinous | gelatinoso
rust-brown | café rojizo
blue-green | verde azulado
No net ionic reaction. | No hay reacción iónica neta.
Redox Half-Reaction Balancer Coach | Práctica de balanceo de semirreacciones redox
half-reaction | semirreacción
oxidation half-reaction / reduction half-reaction | semirreacción de oxidación / semirreacción de reducción
half-reaction method | método de semirreacciones
acidic medium / basic medium | medio ácido / medio básico
permanganate | permanganato
skeleton coefficients | coeficientes de la ecuación base
species (chemical) | especie
electron loss / electron gain | pérdida de electrones / ganancia de electrones
least common multiple | mínimo común múltiplo
smallest whole-number ratio | relación de números enteros más pequeños
mass balance / charge balance | balance de masa / balance de carga
oxidation state (English text) | número de oxidación
pulley / ideal pulley / frictionless pulley | polea / polea ideal / polea sin fricción
string (massless, inextensible) | cuerda (sin masa, inextensible)
string tension | tensión de la cuerda
net driving force (readout label) | fuerza neta
signed driving force | fuerza impulsora con signo
free motion | movimiento libre
travel limit / travel distance | límite de recorrido / distancia de recorrido
weight difference | diferencia de pesos
added mass | masa agregada
brass discs / brass masses | discos de latón / masas de latón
steel support stand | soporte de acero
mechanics lab | laboratorio de mecánica
perfectly elastic / perfectly inelastic (collision) | perfectamente elástica / perfectamente inelástica
total momentum | cantidad de movimiento total
internal energy | energía interna
external impulse | impulso externo
rolling resistance | resistencia a la rodadura
catch-up collision | colisión por alcance
head-on (collision) | de frente
at rest | en reposo
extension (of a spring) | elongación
Hooke's law | ley de Hooke
harmonic motion | movimiento armónico
damping / damped motion | amortiguamiento / movimiento amortiguado
amplitude | amplitud
period (of an oscillation) / measured period | periodo / periodo medido
cycle / peak (of an oscillation) | ciclo / pico
equilibrium (position) | equilibrio
oscillate / oscillation | oscilar / oscilación
slotted masses | pesas ranuradas
mass-spring system | sistema masa-resorte
extension spring / helical spring | resorte de extensión / resorte helicoidal
retort stand | soporte universal
ruler | regla
mechanical energy | energía mecánica
elastic limit | límite elástico
air resistance | resistencia del aire
sine wave | onda senoidal
inclined plane / adjustable inclined plane | plano inclinado / plano inclinado ajustable
ramp / ramp angle | rampa / ángulo de la rampa
contact surface | superficie de contacto
wood on wood / felt on wood / smooth plastic on wood | madera sobre madera / fieltro sobre madera / plástico liso sobre madera
downhill | cuesta abajo
critical angle | ángulo crítico
dry friction | fricción seca
resolve (gravity, the weight) / gravity components | descomponer (la gravedad, el peso) / componentes de la gravedad
tipping point (where the block first slips) | punto de deslizamiento
end stop (padded) | tope final (acolchado)
contact force | fuerza de contacto
protractor | transportador
hinge / hinged | bisagra / con bisagra
track (1.20 m) | riel (de 1.20 m)
STATIC / AT REST, KINETIC / SLIDING | ESTÁTICO / EN REPOSO, CINÉTICO / EN DESLIZAMIENTO
The Simple Pendulum (activity title) | El péndulo simple
(pendulum) bob / brass bob | esfera / esfera de latón
pivot | pivote
meter rule | regla de un metro
angle scale | escala de ángulos
release angle | ángulo de liberación
oscillation / complete oscillation | oscilación / oscilación completa
period (of oscillation) | periodo
small-angle period / model period | periodo para ángulos pequeños / periodo del modelo
restoring force / restoring effect | fuerza restauradora / efecto restaurador
turning point | punto de retorno
total mechanical energy | energía mecánica total
zero gravity | gravedad cero
point-mass bob | esfera puntual
complete elliptic integral | integral elíptica completa
fourth-order Runge-Kutta integrator | integrador de Runge-Kutta de cuarto orden
Projectile Motion Vector Lab (lab title) | Laboratorio de vectores del movimiento de proyectiles
the ball (the projectile in this lab) | el proyectil
cannon | cañón
ledge | cornisa
cliff | acantilado
launch (noun) | lanzamiento
launch height / launch angle / launch speed | altura de lanzamiento / ángulo de lanzamiento / rapidez de lanzamiento
velocity components | componentes de la velocidad
horizontal velocity / vertical velocity | velocidad horizontal / velocidad vertical
vx, vy (in sentences) | vx, vy (feminine: vx es pequeña, vy es negativa)
highest point / top of the path | punto más alto / punto más alto de la trayectoria
path | trayectoria
range | alcance
time in the air | tiempo en el aire
landing / at landing | al llegar al suelo
landing velocity | velocidad al llegar al suelo
above / below horizontal | sobre la horizontal / bajo la horizontal
straight up / straight down | verticalmente hacia arriba / verticalmente hacia abajo
(the vy arrow) flips | cambia de sentido
the cannon's pivot | el eje de giro del cañón
battery (circuit part) | pila
wire (circuit part) | cable
switch / open switch / closed switch | interruptor / interruptor abierto / interruptor cerrado
series / parallel (circuit) | en serie / en paralelo
branch (parallel circuit) | rama
complete loop / loop (closed circuit) | circuito cerrado completo / circuito cerrado
short circuit | cortocircuito
voltage / voltage across a part | voltaje / voltaje entre los extremos de la pieza
current through a part | corriente que pasa por la pieza
conventional current | corriente convencional
power (electrical) | potencia
brightness (bulb) | brillo
ideal battery | pila ideal
total resistance | resistencia total
+ end / − end (battery) | extremo + / extremo −
probe (multimeter) / red probe / black probe | punta / punta roja / punta negra
multimeter / meter (in sentences) | multímetro
voltage mode / current mode | modo de voltaje / modo de corriente
electric field / electric field strength | campo eléctrico / intensidad del campo
electric potential / electric potential energy | potencial eléctrico / energía potencial eléctrica
voltage / voltage reading | voltaje / lectura de voltaje
point charge / point-charge model | carga puntual / modelo de carga puntual
positive charge / negative charge / like charges / opposite charges | carga positiva / carga negativa / cargas iguales / cargas opuestas
test charge | carga de prueba
quadrupole | cuadrupolo
equipotential (noun) / equipotential contour | línea equipotencial / curva equipotencial
contour (equal-voltage line) / contour spacing | curva / separación entre curvas
negative gradient of potential | gradiente negativo del potencial
reference at infinity | referencia en el infinito
conductive paper / conductive sheet | papel conductor / hoja conductora
electrode / fixed-voltage electrodes | electrodo / electrodos de voltaje fijo
thumbtack | tachuela
nonzero | distinto de cero
nanocoulombs (spoken unit) | nanocoulombs
volts (spoken unit) | volts
Faraday's law | ley de Faraday
magnet / neodymium magnet | imán / imán de neodimio
magnetic flux / flux | flujo magnético / flujo
changing flux | flujo que cambia
induced current / induced field / induced magnetic field | corriente inducida / campo inducido / campo magnético inducido
current loop / conducting loops | espira de corriente / espiras conductoras
circulating currents / local currents | corrientes circulantes / corrientes locales
clockwise / counterclockwise (viewed from above) | en el sentido de las manecillas del reloj / en sentido contrario al de las manecillas del reloj (vista desde arriba)
magnetic braking / braking force / braking | frenado magnético / fuerza de frenado / frenado
magnetic drag | arrastre magnético
magnetic moment | momento magnético
poles (of a magnet), reverse the poles | polos, invertir los polos
N down / S down (pole letters stay N and S) | N abajo / S abajo
ferromagnetic | ferromagnético
insulator / insulating | aislante
electromagnetic induction | inducción electromagnética
copper tube / plastic tube / slotted copper | tubo de cobre / tubo de plástico / cobre con ranura
lengthwise slot | ranura a lo largo (del tubo)
tube wall / conducting wall | pared del tubo / pared conductora
fixed ring (a slice of the tube wall) | anillo fijo
magnet drop | caída del imán
acceleration versus time graph | gráfica de aceleración contra tiempo
initial position / initial velocity | posición inicial / velocidad inicial
point object | objeto puntual
origin (of the position axis) | origen
turn around, reverse direction (the cart) | cambiar de sentido
speeds up / slows down (the cart) | su rapidez aumenta / su rapidez disminuye
crosses zero (velocity) | pasa por cero
curvature (of a graph) | curvatura
off the scale (graph value) | fuera de la escala
Snell's law | ley de Snell
refraction / refracted ray | refracción / rayo refractado
incident ray / transmitted ray / reflected ray | rayo incidente / rayo transmitido / rayo reflejado
the normal (line) / dashed normal | la normal / la normal discontinua
angle of incidence | ángulo de incidencia
refractive index / custom index | índice de refracción / índice personalizado
higher-index medium / lower-index medium | medio de mayor índice / medio de menor índice
bend (of a ray) / bends toward, away from the normal | desviación / se acerca a la normal, se aleja de la normal
light speed (v = c/n) | rapidez de la luz
surrounding medium | medio que lo rodea
interface (optical) | interfaz
radial entry | entrada radial
grazes the surface | roza la superficie
evanescent fields | campos evanescentes
lossless, isotropic materials | materiales sin pérdidas e isótropos
optical bench / optical breadboard | banco óptico / mesa óptica
optical block / rectangular block / semicircular block | bloque óptico / bloque rectangular / bloque semicircular
acrylic / glass / diamond | acrílico / vidrio / diamante
laser | láser
beam | haz
Standing Waves on a String (activity title) | Ondas estacionarias en una cuerda
loop (of a standing wave) / number of loops | segmento / número de segmentos
oscillator / vibrator (mechanical) | oscilador / vibrador
drive (the driving signal) / drive amplitude / driving frequency | excitación / amplitud de excitación / frecuencia de excitación
no drive / nonzero drive | sin excitación / una excitación mayor que cero
resonance / resonance frequencies / between resonances | resonancia / frecuencias de resonancia / entre resonancias
tuned / detuned (resonance readout) | sintonizada / desintonizada
tune (the generator, a harmonic) / fine tune | sintonizar / ajuste fino
fundamental f₁ (readout) | FUNDAMENTAL f₁
nearest harmonic / nearest resonance | armónico más cercano / resonancia más cercana
frequency ratio | razón de frecuencias
wave speed (readout) | rapidez de la onda
hanging mass / vibrating length / string density | masa colgante / longitud de vibración / densidad de la cuerda
light / medium / heavy cord | cuerda ligera / cuerda media / cuerda pesada
stationary nodes (not moving) | nodos inmóviles
neighboring nodes / adjacent nodes | nodos vecinos / nodos adyacentes
crest | cresta
transverse motion | movimiento transversal
motion envelope | envolvente del movimiento
strobe lock / strobe phase | bloqueo estroboscópico / fase de la luz estroboscópica
synchronized phase | fase sincronizada
string point (one tracked point) | punto de la cuerda
modal sum / modes | suma de modos / modos
damping ratio | coeficiente de amortiguamiento
transients | transitorios
alias (display sampling) | efectos de muestreo (aliasing)
screen refresh rate | frecuencia de actualización de pantalla
scatter plot | gráfica de dispersión
y-intercept, b (results label) | ordenada al origen, b (the existing intercept term)
line of best fit / best-fit line / linear best fit | línea de mejor ajuste
fitted line | línea ajustada
least-squares linear regression | regresión lineal por mínimos cuadrados
R squared (spoken) | R al cuadrado
extrapolation / estimate | extrapolación / estimación
measured range | intervalo medido
independent variable / dependent variable | variable independiente / variable dependiente
axis label / label (a graph or a variable) | rótulo del eje / rotular
lab write-up / lab report | reporte de laboratorio
causation | causalidad
y-units / x-unit | unidades de y / unidad de x
order of operations | jerarquía de operaciones
angle mode | modo de ángulo
second function (calculator) | segunda función
natural logarithm / base 10 logarithm | logaritmo natural / logaritmo base 10
inverse (function) | función inversa
combinations | combinaciones
random integer | entero aleatorio
coordinate conversion / rectangular / polar | conversión de coordenadas / rectangulares / polares
statistics mode (calculator) | modo estadístico
calculator keys / computer keyboard | teclas de la calculadora / teclado
calculator display errors SYNTAX / DOMAIN / DIVIDE BY 0 / DOMAIN / OVERFLOW / NO DATA / INSUFFICIENT DATA / ENTER OP + VALUE | kept in English, as a real calculator shows them
history (of calculations) | historial
Your work will appear here. Try your first calculation. (empty calculator history) | Tu trabajo aparecerá aquí. Haz tu primer cálculo.

## Additional interface labels

English | Spanish
--- | ---
(hint) | (pista)
(in this question) | (en esta pregunta)
(in this structure) | (en esta estructura)
(opens in a new tab) | (se abre en una pestaña nueva)
(this element) | (este elemento)
(tried, not correct) | (intentado, incorrecto)
{count} card left | {count} tarjeta restante
{count} cards left | {count} tarjetas restantes
{low} to {high} | {low} a {high}
← Back to the lesson | ← Volver a la lección
↶ Back to question | ↶ Volver a la pregunta
↺ Still learning | ↺ Sigo aprendiendo
+ Cations | + Cationes
− Anions | − Aniones
▣ Flashcards | ▣ Tarjetas de estudio
◆ Quiz game | ◆ Juego de preguntas
✓ I knew it | ✓ Lo sabía
0 of 10 | 0 de 10
0 of 10 completed | 0 de 10 completados
1. Read the problem | 1. Lee el problema
1. Set up | 1. Preparación
1− anions · 10 ions | Aniones 1− · 10 iones
2. Build your setup | 2. Arma tu planteamiento
2. Predict | 2. Predicción
2− anions · 5 ions | Aniones 2− · 5 iones
20 seconds per question | 20 segundos por pregunta
3. Calculate and check | 3. Calcula y revisa
3. Watch the molecules | 3. Observa las moléculas
4. Track the moles | 4. Sigue los moles
5. Explain | 5. Explicación
6. Check your thinking | 6. Revisa tu razonamiento
7. Make sense of it | 7. Dale sentido
90° and 120° | 90° y 120°
A path from given to wanted | Un camino de lo que tienes a lo que buscas
about 107° | aproximadamente 107°
Accuracy | Porcentaje de aciertos
Acetate | Acetato
Across a period | A lo largo de un periodo
Actinides | Actínidos
Activity links | Enlaces de la actividad
Activity tools | Herramientas de la actividad
Add factor | Agregar factor
After | Después
all 0 (formal charges) | todas iguales a 0
All 17 shaded ions | Los 17 iones sombreados
All three trends | Las tres tendencias
Ammonium & phosphate · 2 ions | Amonio y fosfato · 2 iones
Ammonium | Amonio
Another hint | Otra pista
Answer | Respuesta
AP setting | opción AP
AP: expanded octets | AP: octetos expandidos
AP: expanded octets and formal charge | AP: octetos expandidos y carga formal
Aqueous potassium bromide | Bromuro de potasio acuoso
Aqueous potassium iodide | Yoduro de potasio acuoso
Aqueous silver nitrate | Nitrato de plata acuoso
Aqueous sodium iodide; no excess chlorine | Yoduro de sodio acuoso; sin exceso de cloro
Aqueous solution; aluminum oxide coating removed | Solución acuosa; sin la capa de óxido de aluminio
Aqueous solutions | Soluciones acuosas
Aqueous solutions at room temperature | Soluciones acuosas a temperatura ambiente
Assume complete reaction | Supón que la reacción es completa
Atom | Átomo
Atomic mass | Masa atómica
Atomic radius (covalent) | Radio atómico (covalente)
Atomic radius only | Solo radio atómico
Atoms | Átomos
Balance the equation | Balancea la ecuación
Balanced | Balanceados
Balanced equation | Ecuación balanceada
Before | Antes
Before you react | Antes de reaccionar
Before, change, after | Antes, cambio, después
Best streak | Mejor racha
Block (s, p, d, f) | Bloque (s, p, d, f)
Block | Bloque
bond not set | enlace sin definir
Both at the same time | Ambos al mismo tiempo
Both hints shown | Ya se mostraron ambas pistas
Build the products | Construye los productos
Building blocks | Bloques
By reaction type | Por tipo de reacción
Carbonate | Carbonato
card | tarjeta
cards | tarjetas
Cards rated | Tarjetas evaluadas
Cards recalled | Tarjetas recordadas
Category | Categoría
center (atom position) | central
Central atom | Átomo central
Change | Cambio
Change reaction types | Cambiar los tipos de reacción
Check answer | Revisar respuesta
Check balance | Revisar balanceo
Check my answers | Revisar mis respuestas
Check my work | Revisar mi trabajo
Check products | Revisar productos
Chlorate | Clorato
Chlorine family · 4 ions | Familia del cloro · 4 iones
Chlorite | Clorito
Choose a conversion factor | Elige un factor de conversión
Choose a new session | Elegir una sesión nueva
Choose a structure | Elige una estructura
Choose a trend | Elige una tendencia
Choose an element | Elige un elemento
Choose reaction types | Elige los tipos de reacción
Choose your first factor | Elige tu primer factor
Choose your next factor | Elige tu siguiente factor
Choose your path | Elige tu ruta
Choose your practice | Elige tu práctica
Chosen element | Elemento elegido
Chosen element complete | Elemento elegido terminado
Chosen structure | Estructura elegida
Chosen structure complete | Estructura elegida terminada
Chromate | Cromato
Clean magnesium in aqueous silver fluoride | Magnesio limpio en fluoruro de plata acuoso
Close | Cerrar
Close details | Cerrar detalles
Close instructions | Cerrar instrucciones
Close share options | Cerrar opciones para compartir
Code copied. | Código copiado.
Code selected | Código seleccionado
Color by | Colorear por
Common ion charges | Cargas de iones comunes
Compare related ions: | Compara iones relacionados:
Completion code | Código de finalización
Completion code ready. | Código de finalización listo.
Concentrated aqueous solutions | Soluciones acuosas concentradas
Controlled reaction | Reacción controlada
Controlled reaction in oxygen | Reacción controlada en oxígeno
Copy code | Copiar código
Copy link | Copiar enlace
Correct first try | Correctos al primer intento
Correct: | Correcto:
Count | Contar
Cyanide | Cianuro
d-block | bloque d
Data sources | Fuentes de datos
Decomposition | Descomposición
decreases | disminuye
Decreases | Disminuye
Dichromate | Dicromato
Direction | Dirección
Domains and electron geometry | Dominios y geometría electrónica
Double Replacement | Sustitución doble
Down a group | Al bajar en un grupo
Dry nitrogen | Nitrógeno seco
Electrolysis of molten lithium bromide | Electrólisis de bromuro de litio fundido
Electrolysis of molten lithium chloride | Electrólisis de cloruro de litio fundido
Electrolysis of molten potassium bromide | Electrólisis de bromuro de potasio fundido
Electrolysis of molten potassium chloride | Electrólisis de cloruro de potasio fundido
Electrolysis of molten sodium bromide | Electrólisis de bromuro de sodio fundido
Electrolysis of molten sodium chloride | Electrólisis de cloruro de sodio fundido
Electrolysis of molten sodium iodide | Electrólisis de yoduro de sodio fundido
Electron configuration | Configuración electrónica
Electronegativity (Pauling) | Electronegatividad (Pauling)
Electronegativity only | Solo electronegatividad
Element | Elemento
Element and periodic table | Elemento y tabla periódica
Element complete | Elemento terminado
Element details | Detalles del elemento
Email | Correo electrónico
End session | Terminar sesión
Enter fullscreen | Entrar a pantalla completa
Enter whole-number coefficients | Escribe coeficientes enteros
Equation coefficients | Coeficientes de la ecuación
excess (table tag) | en exceso
Exit full screen | Salir de pantalla completa
Exit fullscreen | Salir de pantalla completa
f-block | bloque f
Feedback after each step | Retroalimentación después de cada paso
Find | Buscar
Find an element | Buscar un elemento
First ionization energy | Primera energía de ionización
First ionization energy only | Solo primera energía de ionización
First part | Primera parte
First-try correct on original elements | Respuestas correctas al primer intento en los elementos originales
First-try correct on original questions | Respuestas correctas al primer intento en las preguntas originales
First-try correct on original structures | Respuestas correctas al primer intento en las estructuras originales
Formula + charge → name | Fórmula + carga → nombre
Formula + charge | Fórmula + carga
Full screen | Pantalla completa
Gain | Gana
Gain or lose | Ganancia o pérdida
Grams → grams | Gramos → gramos
Grams → Moles → Moles → Grams | Gramos → Moles → Moles → Gramos
Grams → moles | Gramos → moles
Group | Grupo
Guided practice | Práctica guiada
Heat | Calor
Heat in dry nitrogen | Calor en nitrógeno seco
Heat under dry, oxygen-free conditions | Calor en condiciones secas y sin oxígeno
Here’s how you did | Estos son tus resultados
Hint | Pista
Hint: | Pista:
How do conversion factors work? | ¿Cómo funcionan los factores de conversión?
How to use Ionic Reaction Builder | Cómo usar el Constructor de reacciones iónicas
Hydrogen carbonate | Hidrogenocarbonato
Hydroxide | Hidróxido
Hypochlorite | Hipoclorito
Ignition in oxygen | Ignición en oxígeno
In your setup | En tu planteamiento
increases | aumenta
Increases | Aumenta
Independent practice | Práctica independiente
Instructions | Instrucciones
Ion | Ion
ion charge | carga del ion
Ion name | Nombre del ion
Ion practice | Práctica de iones
Ion set | Conjunto de iones
Ionic Reaction Builder | Constructor de reacciones iónicas
Keep practicing | Sigue practicando
kilojoules per mole | kilojoules por mol
Lanthanides | Lantánidos
left / right / top / bottom / top right / top left (atom position) | de la izquierda / de la derecha / de arriba / de abajo / de arriba a la derecha / de arriba a la izquierda
Left over (excess) | Sobrante (exceso)
less than 120° | menos de 120°
Lewis Structure and VSEPR Builder | Constructor de estructuras de Lewis y VSEPR
Lewis structure practice | Práctica de estructuras de Lewis
limiting (table tag) | limitante
Limiting Reactant Visualizer | Visualizador del reactivo limitante
Link copied. | Enlace copiado.
Link selected. Copy it with Ctrl+C or Command+C. | Enlace seleccionado. Cópialo con Ctrl+C o Command+C.
Liquid | Líquido
Lone pairs | Pares libres
Lose | Pierde
Main groups only. Both elements in the question are marked. | Solo grupos principales. Los dos elementos de la pregunta están marcados.
Measured: about {measured}. | Valor medido: aproximadamente {measured}.
Metal, nonmetal, metalloid | Metal, no metal, metaloide
Missed (includes skips) | Con errores (incluye omitidos)
Mix both directions | Combinar ambas direcciones
Mixed practice | Práctica mixta
Mixed reaction practice | Práctica de reacciones mixtas
Molar masses | Masas molares
Molecules in the box | Moléculas en la caja
Moles → moles | Moles → moles
Molten-oxide electrolysis with inert anodes | Electrólisis del óxido fundido con ánodos inertes
More share options | Más opciones para compartir
Move to the next card | Pasar a la siguiente tarjeta
Name → formula + charge | Nombre → fórmula + carga
Name the ion | Nombre del ion
Name, symbol or number | Nombre, símbolo o número
Need a hint? | ¿Necesitas una pista?
Neither | Ninguno
New problem | Problema nuevo
Next element | Siguiente elemento
Next problem | Siguiente problema
Next question → | Siguiente pregunta →
Next question | Siguiente pregunta
Next reaction | Siguiente reacción
Next structure | Siguiente estructura
Nitrate | Nitrato
Nitrite | Nitrito
No change | No cambia
No common simple ion | Sin ion simple común
No data | Sin datos
no data | sin datos
Noble-gas configuration | Configuración de gas noble
None (f-block row) | Ninguno (fila del bloque f)
Nonpolar or nearly nonpolar bonds | Enlaces no polares o casi no polares
Not balanced | No balanceados
Not counted this way for d- and f-block elements | No se cuentan así para los elementos de los bloques d y f
Numerical answer | Respuesta numérica
Octet rule | Regla del octeto
Options | Opciones
p-block | bloque p
Paste this code into your Google Classroom assignment. | Pega este código en tu tarea de Google Classroom.
Pause | Pausar
Perchlorate | Perclorato
Periodic table (scrolls sideways on small screens) | Tabla periódica (se desplaza hacia los lados en pantallas pequeñas)
Periodic Table / ZornScience | Tabla periódica / ZornScience
Periodic Table | Tabla periódica
Periodic table of the elements | Tabla periódica de los elementos
Periodic Trends Practice | Práctica de tendencias periódicas
Phosphate | Fosfato
Points | Puntos
Polar / Nonpolar | Polar / No polar
Polar bonds that cancel by symmetry | Enlaces polares que se cancelan por simetría
Polar bonds that do not cancel | Enlaces polares que no se cancelan
Polar or nonpolar | Polar o no polar
Polyatomic Ion Trainer | Práctica de iones poliatómicos
Practice again | Practicar de nuevo
Practice complete | Práctica terminada
Practice mode | Modo de práctica
Practice my misses | Practicar mis errores
Practice options | Opciones de práctica
Practice options lets you choose a structure, start a new round, or switch to the AP setting. Finish a full mixed round for a completion code. | Opciones de práctica te permite elegir una estructura, iniciar una ronda nueva o cambiar a la opción AP. Termina una ronda mixta completa para obtener un código de finalización.
Practice settings | Configuración de la práctica
Practice this card again | Practicar esta tarjeta de nuevo
Practice this element | Practicar este elemento
Practice this structure | Practicar esta estructura
Practice this trend | Practicar esta tendencia
Predicting Ion Charge Trainer | Práctica de predicción de la carga de iones
Print | Imprimir
Problem 1 of 10 | Problema 1 de 10
Problem type | Tipo de problema
product (table tag) | producto
Products | Productos
Products predicted | Productos predichos
Question | Pregunta
Question and periodic table | Pregunta y tabla periódica
Question complete | Pregunta terminada
Quiz pace | Ritmo de preguntas
React all | Reaccionar todo
React once | Reaccionar una vez
Reactants | Reactivos
Reaction | Reacción
Reaction box | Caja de reacción
Recall the formula + charge | Recuerda la fórmula + carga
Recall the ion name | Recuerda el nombre del ion
Recall, flip, repeat | Recuerda, voltea, repite
Recalled | Recordadas
Reference & memory patterns · 17 shaded ions | Referencia y patrones para recordar · 17 iones sombreados
Reference | Referencia
Review | Repaso
Review complete | Repaso terminado
Review element | Elemento de repaso
Review items do not change the first-try counts. | Las estructuras de repaso no cambian los conteos del primer intento.
Review missed ions → | Repasar los iones con errores →
Review your practice | Repasa tu práctica
Round complete | Ronda terminada
Round progress | Progreso de la ronda
s-block | bloque s
Same group | Mismo grupo
Same group or period | Mismo grupo o periodo
Same number of electrons as | Mismo número de electrones que
Same period | Mismo periodo
Scroll sideways for more → | Desplázate hacia los lados para ver más →
search match | coincidencia de búsqueda
Second part | Segunda parte
See results → | Ver resultados →
See round summary | Ver resumen de la ronda
See this trend on the Periodic Table | Ver esta tendencia en la tabla periódica
selected | seleccionado
Session complete | Sesión terminada
Session progress | Progreso de la sesión
Set up and predict | Preparación y predicción
Shape and bond angle | Geometría y ángulo de enlace
Share | Compartir
Share activity | Compartir actividad
Share link | Enlace para compartir
Share this activity | Compartir esta actividad
Share this periodic table | Compartir esta tabla periódica
Show answer ↻ | Mostrar respuesta ↻
Show electronegativity / Hide electronegativity | Mostrar electronegatividad / Ocultar electronegatividad
Show me | Muéstrame
Show trend arrows | Mostrar flechas de tendencias
Show worked solution | Mostrar la solución paso a paso
Shown: | Mostrado:
Single / Double / Triple (bond buttons) | Simple / Doble / Triple
Single Replacement | Sustitución simple
Skip problem | Saltar problema
Skipped | Omitidos
Solid | Sólido
Start a new round | Iniciar una ronda nueva
Start flashcards → | Iniciar tarjetas de estudio →
Start over | Empezar de nuevo
Start practice | Iniciar práctica
Start quiz → | Iniciar preguntas →
Starting amounts | Cantidades iniciales
State at room temperature | Estado a temperatura ambiente
Stoichiometric aqueous solutions at room temperature | Soluciones acuosas estequiométricas a temperatura ambiente
Stoichiometric aqueous solutions; no excess hydroxide | Soluciones acuosas estequiométricas; sin exceso de hidróxido
Stoichiometry Coach | Práctica de estequiometría
Stopped. | Reacción detenida.
Structure | Estructura
Structure complete | Estructura terminada
Study mode | Modo de estudio
Subscript | Subíndice
Sulfate | Sulfato
Sulfite | Sulfito
Symbol | Símbolo
Synthesis | Síntesis
Test each idea in the box | Pon a prueba cada idea en la caja
The code is selected. Press Ctrl+C, or Command+C on a Mac, to copy it. | El código está seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo.
The reaction box | La caja de reacción
Three significant figures | Tres cifras significativas
Time remaining: | Tiempo restante:
Total valence electrons | Electrones de valencia totales
Trend direction | Dirección de la tendencia
Trend practice | Práctica de tendencias
Trend practice complete | Práctica de la tendencia terminada
Try the full problem before checking | Intenta el problema completo antes de revisar
Type | Tipo
Unknown | Desconocido
Untimed · recommended | Sin límite de tiempo · recomendado
valence (table header) | valencia
View summary | Ver resumen
vs (electronegativity comparison) | frente a
Which element | Qué elemento
Whole ions | Iones completos
Why | Por qué
Why did it stop? | ¿Por qué se detuvo?
Worked solution | Solución paso a paso
You have | Tienes
You need | Necesitas
Your answers | Tus respuestas
Your answers so far | Tus respuestas hasta ahora
Your practice | Tu práctica
Your route | Tu ruta
Your setup | Tu planteamiento
ZornScience home | Inicio de ZornScience
A change (legend) | Un cambio
About the model | Acerca del modelo
Add a catalyst / Remove the catalyst | Agregar un catalizador / Quitar el catalizador
Add B & start clock | Agregar B e iniciar el reloj
Add DI water | Agregar agua desionizada
Add one drop | Agregar una gota
Add or remove substance | Agregar o quitar sustancia
Advance 1 s | Avanzar 1 s
All activities | Todas las actividades
← All activities | ← Todas las actividades
Analyte concentration | Concentración del analito
4. Analyze | 4. Análisis
At equilibrium | En equilibrio
Beat the 20-second clock | Vence al reloj de 20 segundos
Beer's Law Spectrophotometer Lab | Laboratorio de la ley de Beer con espectrofotómetro
Blue endpoint | Punto final azul
Bounce (legend) | Rebote
BUNSEN BURNER · READY | MECHERO BUNSEN · LISTO
Burette reading | Lectura de la bureta
°C axis | Eje en °C
Calorimetry & Enthalpy Lab | Laboratorio de calorimetría y entalpía
Catalyst added / Catalyst removed (graph marks) | Catalizador agregado / Catalizador retirado
Change the conditions | Cambia las condiciones
Check calculation | Revisar cálculo
Check my answer | Revisar mi respuesta
5. Check your thinking | 5. Revisa tu razonamiento
Chemistry, brought to life. | La química cobra vida.
Chosen investigation | Investigación elegida
Clear comparison | Borrar comparación
Clear earlier runs | Borrar las corridas anteriores
↺ Clear flame | ↺ Limpiar la llama
Clear standards | Borrar estándares
Clear | Borrar
Clock | Reloj
Closed | Cerrada
Collide. Graph. Explain. Nothing you enter leaves this tab. | Choca. Grafica. Explica. Nada de lo que escribes sale de esta pestaña.
Compare with | Comparar con
COMPARE YOUR TRIALS | COMPARA TUS ENSAYOS
Concentration vs. time | Concentración contra tiempo
Condition Solution A | Acondicionar la solución A
Conditions | Condiciones
Copy data | Copiar datos
(current) | (actual)
Download data (CSV) | Descargar datos (CSV)
Download lab data (CSV) | Descargar datos del laboratorio (CSV)
Download run data (CSV) | Descargar los datos de la corrida (CSV)
Download titration data (CSV) | Descargar datos de la titulación (CSV)
e.g. {c} | p. ej. {c}
Earlier runs ([A] only) | Corridas anteriores (solo [A])
Empty vessel | Recipiente vacío
Equilibrium Sandbox | Explorador del equilibrio
Experiment | Experimento
Find the key points | Encuentra los puntos clave
Find the unknown | Concentración desconocida
03 / FOLLOW THE RESPONSE | 03 / SIGUE LA RESPUESTA
Forward → / ← Reverse | Directa → / ← Inversa
From your curve | Con tu curva
Gas Laws and KMT Lab | Laboratorio de leyes de los gases y TCM
Gas model | Modelo de gas
Go to final reading | Ir a la lectura final
3. Graph | 3. Gráfica
Graphs / Speeds / Investigations (tabs) | Gráficas / Rapideces / Investigaciones
Hold constant | Mantener constante
How to use the iodine clock lab | Uso del laboratorio del reloj de yodo
How to use this lab | Guía para usar este laboratorio
In the burette (titrant) | En la bureta (titulante)
In the cuvette | En la celda
In the flask (analyte) | En el matraz (analito)
Insert blank and zero | Colocar el blanco y ajustar a cero
Instructions and sharing | Instrucciones y opciones para compartir
Investigate & understand the model | Investiga y comprende el modelo
Investigation complete | Investigación terminada
Investigation | Investigación
Iodine Clock Lab | Laboratorio del reloj de yodo
It will rise / fall / stay the same | Va a subir / Va a bajar / Va a quedar igual
Kinetics and Collision Theory Sandbox | Simulador de cinética y teoría de colisiones
LAB CONTROLS | CONTROLES DEL LABORATORIO
Lab tools | Herramientas del laboratorio
LIVE EXPERIMENT | EXPERIMENTO EN VIVO
4. Look at the energy | 4. Observa la energía
5. Make sense of it | 5. Dale sentido
6. Make sense of it | 6. Dale sentido
Make the change for me | Haz el cambio por mí
Measure KIO₃ | Medir KIO₃
Measure standard | Medir estándar
Measure the unknown | Medir la muestra desconocida
2. Measure | 2. Medición
Measuring… | Midiendo…
Mix solutions & start | Mezcla las soluciones e inicia
Mixture volume | Volumen de la mezcla
Model limits: | Límites del modelo:
↻ New investigation | ↻ Nueva investigación
New run | Corrida nueva
↺ New trial | ↺ Nuevo ensayo
New unknown | Muestra desconocida nueva
Next investigation | Siguiente investigación
No indicator | Sin indicador
No sample | Sin muestra
none yet | ninguna aún
Not started | Sin iniciar
02 / OBSERVE THE SYSTEM | 02 / OBSERVA EL SISTEMA
Optional prediction… | Predicción opcional…
Paused | En pausa
Paused. | En pausa.
Place metal & start | Coloca el metal e inicia
Play | Reproducir
Playback | Reproducción
Predict / Test in the lab / Explain with particles | Predicción / Prueba en el laboratorio / Explicación con partículas
Prepare another trial | Preparar otro ensayo
Print lab | Imprimir laboratorio
3. Read the graph | 3. Lee la gráfica
Ready to prepare | Listo para preparar
1× real time / 4× speed | 1× tiempo real / 4× más rápido
Record endpoint | Registrar punto final
Record point | Registrar punto
Refill burette | Rellenar la bureta
Remove | Quitar
Reset experiment | Reiniciar experimento
Reset | Reiniciar
Resume | Reanudar
Room (bath choice) | Ambiente
run (one experiment run) | experimento
run (one trial of the simulation) | corrida
Run sweep | Hacer barrido
Run {n} | Corrida {n}
Running | En marcha
Running. | En marcha.
sample bottle | frasco
20-second challenge | Reto de 20 segundos
SECONDS (stopwatch label) | SEG
1. Set conditions | 1. Ajusta las condiciones
Set up the lab | Preparar el laboratorio
Shifting right → / ← Shifting left | Desplazamiento a la derecha → / ← Desplazamiento a la izquierda
Show data table / Hide data table | Mostrar tabla de datos / Ocultar tabla de datos
Show key points / Hide key points | Mostrar puntos clave / Ocultar puntos clave
Show the answer | Mostrar la respuesta
Simulated time (s) | Tiempo simulado (s)
Solution color | Color de la solución
Step (advance the simulation) | Avanzar
Stopped | Detenido
Success rate | Porcentaje de éxito
Successful (readout) | Exitosas
Temperature (°C) versus time. | Temperatura (°C) contra tiempo.
Temperature / Volume / Pressure | Temperatura / Volumen / Presión
The bench | La mesa de trabajo
THE OBSERVATION CHAMBER | LA CÁMARA DE OBSERVACIÓN
Time (s),[A] (M),[B] (M),[C] (M),[D] (M),A-B collisions,Successful collisions (CSV header) | Tiempo (s),[A] (M),[B] (M),[C] (M),[D] (M),Colisiones A-B,Colisiones exitosas
time_s,...,temperature_K,volume_L,...,forward_rate_M_per_sim_s,reverse_rate_M_per_sim_s (CSV header) | tiempo_s,...,temperatura_K,volumen_L,...,velocidad_directa_M_por_s_sim,velocidad_inversa_M_por_s_sim
time_s,temperature_C (CSV header) | tiempo_s,temperatura_C
Titrant added (mL),pH (CSV header) | Titulante agregado (mL),pH
Titrant added | Titulante agregado
2. Titrate | 2. Titula
Titrate. Graph. Explain. Nothing you enter leaves this tab. | Titula. Grafica. Explica. Nada de lo que escribes sale de esta pestaña.
trial (comparison row) | ensayo
Trial / setup | Ensayo / condiciones
Unknown (find it) | Desconocida (encuéntrala)
Unknown (sample, this lab) | Muestra desconocida
UNKNOWN SAMPLE · OBSERVING | MUESTRA DESCONOCIDA · EN OBSERVACIÓN
Use Copy link or email instead. | Usa Copiar enlace o el correo electrónico.
Use λmax ({peak} nm) | Usar λmax ({peak} nm)
Virtual Flame Test Lab | Laboratorio virtual de prueba de la llama
Virtual laboratory | Laboratorio virtual
Virtual Titration Simulator | Simulador virtual de titulación
3. Watch the curve | 3. Observa la curva
2. Watch the particles | 2. Observa las partículas
Wavelength knob (drawing, two lines) | Perilla / de λ
Your data | Tus datos
Your endpoint | Tu punto final
Your sample tray | Tu charola de muestras
Your titration | Tu titulación
Zero first | Primero ajusta a cero
ZornScience · Idealized models for learning | ZornScience · Modelos idealizados para aprender
{count} / 8 tested | {count} / 8 probadas
{nm} nm ({light}) | {nm} nm (luz {light})
{time} simulated s | {time} s simulados
Chemical Bonding Lab | Laboratorio de enlace químico
The unknowns | Las muestras desconocidas
Unknown samples | Muestras desconocidas
Unknown (sample button caption) | Desconocida
UNKNOWN {n} | MUESTRA DESCONOCIDA {n}
ALL FOUR UNKNOWNS | LAS CUATRO MUESTRAS DESCONOCIDAS
SELECT A TEST | ELIGE UNA PRUEBA
Lab stations | Estaciones del laboratorio
Appearance / Color & luster | Apariencia / Color y brillo
Solid conductivity / Touch both probes | Conductividad del sólido / Toca con ambas puntas
Melting behavior / Heat all four together | Comportamiento al fundirse / Calienta las cuatro juntas
In water / Dissolve & test conductivity | En agua / Disuelve y mide la conductividad
In cyclohexane / Explore a nonpolar solvent | En ciclohexano / Explora un disolvente no polar
Malleability / Flatten or fracture? | Maleabilidad / ¿Se aplana o se fractura?
VIRTUAL LAB BENCH | MESA DE LABORATORIO VIRTUAL
AT THE BENCH | EN LA MESA
↺ Reset this test | ↺ Reiniciar esta prueba
About this simulation | Acerca de esta simulación
Investigate four unknown solids (instructions title) | Investigación de cuatro sólidos desconocidos
Each link opens a fresh lab bench. | Cada enlace abre una mesa de laboratorio nueva.
Activity link | Enlace de la actividad
Appearance station | Estación de apariencia
Equipment in use | Equipo en uso
Hot plate on / Hot plate off | Parrilla encendida / Parrilla apagada
Boat cooling away from hot plate | La charola se enfría lejos de la parrilla
Test in progress | Prueba en curso
Fresh solid • Room temperature | Sólido nuevo • Temperatura ambiente
30× simulated time | Tiempo simulado a 30×
Solvent observation time | Tiempo de observación del disolvente
Move the inspection light | Mueve la lámpara de inspección
Touch probes to solid / Lift probes | Toca el sólido con las puntas / Levanta las puntas
Press with pestle / Press with scoopula | Presiona con el pistilo / Presiona con la espátula
Load all four portions | Coloca las cuatro porciones
Switch on hot plate / Switch off hot plate | Enciende la parrilla / Apaga la parrilla
Lift boat with tongs | Levanta la charola con las pinzas
Dispose of cooled boat | Desecha la charola fría
Weigh 0.10 g / Measure 50.0 mL water / Transfer to beaker | Pesa 0.10 g / Mide 50.0 mL de agua / Pasa al vaso de precipitados
Stir with glass rod / Immerse conductivity probe / Lift & rinse probe | Agita con la varilla de vidrio / Sumerge la sonda de conductividad / Levanta y enjuaga la sonda
Measure 5.0 mL cyclohexane / Add solvent & spatula-tip solid / Stir & start observation | Mide 5.0 mL de ciclohexano / Agrega el disolvente y una punta de espátula de sólido / Agita e inicia la observación
Advance to 5:00 / Repeat with fresh portion | Adelanta a 5:00 / Repite con una porción nueva
WATCH GLASS / INSPECTION LIGHT | VIDRIO DE RELOJ / LÁMPARA DE INSPECCIÓN
DIRECT-CONTACT CONDUCTIVITY TESTER | CONDUCTÍMETRO DE CONTACTO DIRECTO
ALUMINUM FOIL BOAT / HOT PLATE / TONGS | CHAROLA DE PAPEL ALUMINIO / PARRILLA / PINZAS
BALANCE / GRADUATED CYLINDER / BEAKER | BALANZA / PROBETA GRADUADA / VASO DE PRECIPITADOS
GRADUATED CYLINDER / TEST TUBE / STIRRER | PROBETA GRADUADA / TUBO DE ENSAYO / AGITADOR
MORTAR & PESTLE / SCOOPULA | MORTERO Y PISTILO / ESPÁTULA
SOLID CONDUCTIVITY (meter label) | CONDUCT. DEL SÓLIDO
CONDUCTIVITY METER (meter label) | CONDUCTÍMETRO
HOT / PLATE (hot plate indicator) | CALIENTE / PARRILLA
VAPORIZED (sample label) | VAPORIZADA
DI WATER (bottle label) | H₂O DI
BOTH PROBES MUST TOUCH THE SOLID | AMBAS PUNTAS DEBEN TOCAR EL SÓLIDO
BOAT LIFTED WITH BEAKER TONGS | CHAROLA LEVANTADA CON PINZAS PARA VASO
SEPARATE PORTIONS / SAME HEATING CONDITIONS | PORCIONES SEPARADAS / MISMAS CONDICIONES DE CALENTAMIENTO
0.10 g SOLID + 50.0 mL DEIONIZED WATER | 0.10 g DE SÓLIDO + 50.0 mL DE AGUA DESIONIZADA
5.0 mL SOLVENT / SPATULA-TIP PORTION | 5.0 mL DE DISOLVENTE / PORCIÓN CON PUNTA DE ESPÁTULA
PORCELAIN MORTAR & PESTLE | MORTERO Y PISTILO DE PORCELANA
STAINLESS STEEL SCOOPULA / WATCH GLASS | ESPÁTULA DE ACERO INOXIDABLE / VIDRIO DE RELOJ
Electrochemistry Cell Builder | Constructor de celdas electroquímicas
How to build your cell | Guía para armar tu celda
Your electrochemical cell | Tu celda electroquímica
01 / Explore | 01 / Explora
02 / Observe | 02 / Observa
Start with an example | Empieza con un ejemplo
Build your own (option) / Build your own cell (section) | Arma tu propia celda
Swap left and right | Intercambiar izquierda y derecha
Cell type | Tipo de celda
Galvanic · spontaneous | Galvánica · espontánea
Electrolytic · driven by power | Electrolítica · con fuente
Place {metal} left / Place {metal} right | Colocar {metal} a la izquierda / Colocar {metal} a la derecha
Add KNO₃ salt bridge | Agregar puente salino de KNO₃
Connect circuit + voltmeter | Conectar circuito + voltímetro
Power supply / V | Fuente de poder / V
Clear bench | Despejar la mesa
Run cell | Iniciar la celda
Step once | Avanzar un paso
Restart particles | Reiniciar partículas
Sample complete | Muestra completa
Show ions / Show explanations | Mostrar iones / Mostrar explicaciones
Animation speed | Velocidad de la animación
Slow / Normal / Fast | Lenta / Normal / Rápida
Animation controls | Controles de la animación
e⁻ = electron | e⁻ = electrón
Charged circle = ion | Círculo con carga = ion
Solid bead = neutral atom | Esfera sólida = átomo neutro
How is E° calculated? (drawer summary) | Cálculo de E°
Particle key | Simbología de las partículas
Particle sample counts | Conteos de la muestra de partículas
Anode · oxidation · {sign} | Ánodo · oxidación · {sign}
Cathode · reduction · {sign} | Cátodo · reducción · {sign}
Left half-cell / Right half-cell | Semicelda izquierda / Semicelda derecha
Left solution (1 M) / Right solution (1 M) | Solución izquierda (1 M) / Solución derecha (1 M) (no-break space in "1 M")
Choose ionic solution | Elige la solución
Choose a solution below (SVG) | Elige una solución abajo
Electrochemical cell apparatus | Montaje de la celda electroquímica
LOAD (SVG) | CARGA
KNO₃ · agar gel | KNO₃ · gel de agar
STANDARD E° / V | E° ESTÁNDAR / V
OFF (meter display) | APAGADO
<strong>{events} / 12</strong> events | <strong>{events} / 12</strong> eventos
<strong>{n}</strong> e⁻ transferred | <strong>{n}</strong> e⁻ transferidos
<strong>{n}</strong> {metal} atoms lost | <strong>{n}</strong> átomos de {metal} perdidos
<strong>{n}</strong> {metal} atoms deposited | <strong>{n}</strong> átomos de {metal} depositados
Share a fresh lab. Your cell setup and answers are not included. | Comparte el laboratorio desde cero. No se incluyen el montaje de tu celda ni tus respuestas.
Use Copy link, email, or one of the social links instead. | Usa Copiar enlace, el correo electrónico o una de las redes sociales.
Choose a Chemistry Lab (page title) | Selección de un laboratorio de química
Choose your chemistry lab (heading) | Selección de tu laboratorio de química
ZornScience · AP Chemistry | ZornScience · Química AP
Gravimetric Analysis | Análisis gravimétrico
GRAVIMETRY BENCH | MESA DE GRAVIMETRÍA
Interactive laboratory bench | Mesa de laboratorio interactiva
Laboratory equipment | Equipo de laboratorio
Experiment progress | Progreso del experimento
Prepare / Precipitate / Separate / Dry & weigh (phases) | Preparación / Precipitación / Separación / Secado y pesada
THE SEPARATION | LA SEPARACIÓN
In progress… | En proceso…
Unknown sample | Muestra desconocida
READY TO PREPARE | LISTO PARA PREPARAR
PREPARE THE SAMPLE | PREPARACIÓN DE LA MUESTRA
PRECIPITATE CaCO₃ | PRECIPITACIÓN DE CaCO₃
VACUUM FILTRATION | FILTRACIÓN AL VACÍO
DRY TO CONSTANT MASS | SECADO A MASA CONSTANTE
DRYING OVEN | HORNO DE SECADO
ANALYTICAL BALANCE | BALANZA ANALÍTICA
400 mL BEAKER | VASO DE 400 mL
BÜCHNER VACUUM FILTRATION | FILTRACIÓN BÜCHNER AL VACÍO
WATCH GLASS | VIDRIO DE RELOJ
CRUCIBLE TONGS | PINZAS PARA CRISOL
LIVE READING · ±0.001 g | LECTURA EN VIVO · ±0.001 g
Current balance reading | Lectura actual de la balanza
● Goggles on · Handle hot glassware with tongs | ● Lentes de seguridad puestos · Toma el vidrio caliente con pinzas
Accelerated lab time | Tiempo de laboratorio acelerado
A mass with a meaning | Una masa con significado
Reveal the unknown | Revela la muestra desconocida
ZornScience · Gravimetric Analysis · Idealized model for learning · | ZornScience · Análisis gravimétrico · Modelo idealizado para aprender ·
Identify the unknown: | Identifica la muestra desconocida:
Step titles (noun phrases), e.g. Prepare the crucible / Cool in the desiccator / Weigh the empty crucible / Add the unknown / Drive off moisture / Let the solid settle / Wash the solid: 1 of 3 / Break up the solid / Check for constant mass / The evidence is ready | Preparación del crisol / Enfriamiento en el desecador / Pesada del crisol vacío / Adición de la muestra desconocida / Eliminación de la humedad / Sedimentación del sólido / Lavado del sólido: 1 de 3 / Fragmentación del sólido / Comprobación de masa constante / Evidencia lista
Step action buttons (tú imperative), e.g. Dry crucible in oven / Weigh empty crucible / Add calcium chloride / Allow overnight settling / Dry, cool & reweigh | Seca el crisol en el horno / Pesa el crisol vacío / Agrega cloruro de calcio / Deja reposar toda la noche / Seca, enfría y vuelve a pesar
Metals, Nonmetals & Metalloids | Metales, no metales y metaloides
Metals, Nonmetals & Metalloids Lab | Laboratorio de metales, no metales y metaloides
Investigate three unknowns | Investigación de tres muestras desconocidas
02 / SELECT A TEST | 02 / ELIGE UNA PRUEBA
Color & luster | Color y brillo
Flatten or fracture? | ¿Se aplana o se fractura?
Complete the circuit | Completa el circuito
Chemical properties | Propiedades químicas
Reaction with HCl | Reacción con HCl
PORCELAIN MORTAR / PESTLE | MORTERO DE PORCELANA / PISTILO
SOLID CONDUCTIVITY TESTER / PROBES | CONDUCTÍMETRO PARA SÓLIDOS / PUNTAS
TEST TUBE / PIPETTE / HCl WASTE | TUBO DE ENSAYO / PIPETA / RESIDUOS DE HCl
BOROSILICATE WATCH GLASS | VIDRIO DE RELOJ DE BOROSILICATO
SOLID CONDUCTIVITY TESTER | CONDUCTÍMETRO PARA SÓLIDOS
CURRENT | CORRIENTE
DIRECT CONTACT / SENSITIVE CURRENT DETECTION | CONTACTO DIRECTO / DETECCIÓN SENSIBLE DE CORRIENTE
ACID + SOLIDS | ÁCIDO + SÓLIDOS
0.65 M HYDROCHLORIC ACID / FRESH SOLID PORTION | ÁCIDO CLORHÍDRICO 0.65 M / PORCIÓN NUEVA DE SÓLIDO
OPEN / STRONG / NONE / WEAK (current meter) | ABIERTO / FUERTE / NULA / DÉBIL
READY TO INSPECT | LISTO PARA INSPECCIONAR
FRESH SOLID IN MORTAR | SÓLIDO NUEVO EN EL MORTERO
PROBES DISCONNECTED | PUNTAS DESCONECTADAS
EMPTY TUBE | TUBO VACÍO
FRESH PORTION | PORCIÓN NUEVA
TESTING MALLEABILITY | PRUEBA DE MALEABILIDAD EN CURSO
SOLID FLATTENS / SOLID FRACTURES | EL SÓLIDO SE APLANA / EL SÓLIDO SE FRACTURA
BOTH PROBES TOUCHING SOLID | AMBAS PUNTAS TOCAN EL SÓLIDO
PIPETTING ACID | PIPETEANDO ÁCIDO
3 mL HCl / READY FOR SOLID | 3 mL DE HCl / LISTO PARA EL SÓLIDO
ADDING FRESH SOLID | AGREGANDO SÓLIDO NUEVO
OBSERVATION PAUSED | OBSERVACIÓN EN PAUSA
OBSERVING / 20× TIME | EN OBSERVACIÓN / TIEMPO 20×
OBSERVATION COMPLETE | OBSERVACIÓN TERMINADA
POURING INTO WASTE | VERTIENDO EN RESIDUOS
WASTE COLLECTED | RESIDUOS RECOLECTADOS
Move the inspection light / LEFT ↔ RIGHT | Mueve la lámpara de inspección / IZQUIERDA ↔ DERECHA
Press with pestle / Press again / Test complete | Presiona con el pistilo / Presiona otra vez / Prueba terminada
Fresh portion | Porción nueva
1. Pipette 3 mL HCl | 1. Pipetea 3 mL de HCl
2. Add solid | 2. Agrega el sólido
3. Pour into HCl Waste | 3. Vierte en Residuos de HCl
Fresh tube | Tubo nuevo
Pause observation / Resume observation | Pausar observación / Reanudar observación
Acid observation time | Tiempo de observación del ácido
ZornScience · Explore. Observe. Explain. | ZornScience · Explora. Observa. Explica.
Virtual lab · No data entry or saving | Laboratorio virtual · Sin captura ni guardado de datos
This simulation needs JavaScript. | Esta simulación necesita JavaScript.
Net Ionic Reactions Lab | Laboratorio de reacciones iónicas netas
Select a mixture | Elige una mezcla
Lab mixtures | Mezclas del laboratorio
Mix reagents | Mezclar reactivos
Reset mixture | Reiniciar mezcla
Reveal the chemistry | Mostrar la química
WHAT CAN YOU SEE? | ¿QUÉ PUEDES VER?
Before mixing | Antes de mezclar
After mixing | Después de mezclar
Ready to mix | Listo para mezclar
Mixed | Mezclado
Settling… | Asentándose…
Settled | Asentado
First addition complete | Primera adición completa
Lowering the zinc strip | Bajando la tira de zinc
Observing the mixture | Observando la mezcla
BOROSILICATE GLASSWARE | MATERIAL DE VIDRIO DE BOROSILICATO
ROOM TEMPERATURE · 22 °C | TEMPERATURA AMBIENTE · 22 °C
REACTION BEAKER | VASO DE PRECIPITADOS PARA LA REACCIÓN
Zn · metal strip | Zn · tira de metal
solid (bottle label) | sólido
Share by email | Compartir por correo electrónico
ZornScience · Idealized visual simulation · Reaction and settling times are accelerated. | ZornScience · Simulación visual idealizada · Los tiempos de reacción y de asentamiento están acelerados.
How to use Redox Balancer Coach | Guía para usar la práctica de balanceo redox
Share the activity link. Your equation, answers and progress are not included. | Comparte el enlace de la actividad desde cero. No se incluyen tu ecuación, tus respuestas ni tu progreso.
Your reaction | Tu reacción
Practice problem | Problema de práctica
Progress | Progreso
Undo last action | Deshacer la última acción
Restart problem | Reiniciar problema
Check Answer | Revisar respuesta
Permanganate and iron | Permanganato y hierro
Permanganate and iodide | Permanganato y yoduro
yields (arrow label) | produce
No species | Sin especies
Unassigned species | Especies sin asignar
Split into half-reactions | Separación en semirreacciones
Mass balance: O and H | Balance de masa: O y H
Charge balance: electrons | Balance de carga: electrones
Equalize electrons | Igualación de electrones
Combine and cancel | Suma y cancelación
Basic media adjustment | Ajuste para medio básico
Oxidation Half-Reaction / Reduction Half-Reaction | Semirreacción de oxidación / Semirreacción de reducción
oxidation reactants / oxidation products | reactivos de la oxidación / productos de la oxidación
reduction reactants / reduction products | reactivos de la reducción / productos de la reducción
Oxidation multiplier / Reduction multiplier | Multiplicador de la oxidación / Multiplicador de la reducción
Oxidation multiplied preview / Reduction multiplied preview | Vista previa de la oxidación multiplicada / Vista previa de la reducción multiplicada
Cancel mode: ON / Cancel mode: OFF | Modo cancelar: ACTIVADO / Modo cancelar: DESACTIVADO
Merge mode: H⁺ + OH⁻ → H₂O | Modo combinar: H⁺ + OH⁻ → H₂O
Selection cleared. | Se borró la selección.
Last action undone. | Se deshizo la última acción.
Enter a positive whole number. | Escribe un número entero positivo.
Select a term to begin. | Selecciona un término para empezar.
Verified. Continue with the next step. | Verificado. Sigue con el siguiente paso.
Success! You balanced the reaction. | ¡Lo lograste! Balanceaste la reacción.
token (draggable piece) | ficha
Space (key) | la barra espaciadora
The Atwood Machine (activity title) | La máquina de Atwood
The Atwood apparatus | El aparato de Atwood
Explore Newton's second law (instructions heading) | Exploración de la segunda ley de Newton
Set the masses | Ajuste de las masas
Left hanger / Right hanger | Portapesas izquierdo / Portapesas derecho
▶ Release masses / Ⅱ Pause / ▶ Resume | ▶ Soltar las masas / Ⅱ Pausar / ▶ Reanudar
↺ Reset position | ↺ Reiniciar posición
⇄ Swap masses / Equal masses / Transfer 25 g → | ⇄ Intercambiar masas / Masas iguales / Pasar 25 g →
Acceleration arrows / Gravity & tension arrows | Flechas de aceleración / Flechas de gravedad y tensión
Playback speed | Ritmo de reproducción (avoids velocidad/rapidez for a non-physics setting)
Real time · 1× / Slow motion · ¼× | Tiempo real · 1× / Cámara lenta · ¼×
READY TO RELEASE / IN MOTION / PAUSED | LISTO PARA SOLTAR / EN MOVIMIENTO / EN PAUSA
TRAVEL LIMIT / RESET TO REPEAT | LÍMITE DE RECORRIDO / REINICIA PARA REPETIR
Travel complete | Recorrido completo
SPEED (readout) | RAPIDEZ
n/a (readout) | n/d
← All ZornScience activities | ← Todas las actividades de ZornScience
About the ideal model | Acerca del modelo ideal
Collision Carts (activity title) | Carritos de colisión
cart / dynamics cart | carrito / carrito de dinámica
CART A (plate on the cart) | CARRITO A
dynamics track / low-friction dynamics track | pista de dinámica / pista de dinámica de baja fricción
end stop | tope
bumper / magnetic bumpers | parachoques / parachoques magnéticos
hook-and-loop pads | almohadillas de velcro
magnetic (bumper menu option) | imanes
slotted steel masses | pesas ranuradas de acero
leveling feet | patas niveladoras
Launch / Resume / Pause | Lanzar / Reanudar / Pausar
Step +0.02 s | Avanzar +0.02 s
slow motion | cámara lenta
advance one frame | avanzar un cuadro
Run complete | Corrida completa
Starting velocity | Velocidad inicial
Total mass | Masa total
Try a setup | Prueba una configuración
SHOW VECTORS | MOSTRAR VECTORES
Separate scales | Escalas separadas
READY TO LAUNCH / CARTS IN MOTION / PAUSED | LISTO PARA LANZAR / CARRITOS EN MOVIMIENTO / EN PAUSA
AFTER COLLISION / REBOUND, JOINED | DESPUÉS DE LA COLISIÓN / REBOTE, UNIDOS
PAUSED BEFORE END STOP | EN PAUSA ANTES DEL TOPE
+ RIGHT → | + DERECHA →
Physics behind the simulation | La física detrás de la simulación
Hooke's Law & Harmonic Motion (activity title) | Ley de Hooke y movimiento armónico
Pull & release (button) / pull (noun) | Jalar y soltar / jalón
Settle at equilibrium (button) | Llevar al equilibrio
Release displacement | Desplazamiento al soltar
Step 0.02 s | Avanzar 0.02 s
Time speed (simulation rate) | Ritmo de la simulación
Reset lab | Reiniciar laboratorio
Show forces / Show spring constant | Mostrar fuerzas / Mostrar la constante del resorte
Spring A · soft / B · medium / C · firm | Resorte A · suave / B · medio / C · rígido
Damping: None · ideal spring / Light · air resistance / Strong · damped motion | Ninguno · resorte ideal / Ligero · resistencia del aire / Fuerte · movimiento amortiguado
AT EQUILIBRIUM / OSCILLATING / HELD / PAUSED (bench state) | EN EQUILIBRIO / OSCILANDO / SUJETA / EN PAUSA
Unloaded end | Extremo sin carga
DIGITAL TIMER / SIMULATION TIME / s | CRONÓMETRO DIGITAL / TIEMPO SIMULADO / s
Investigate (investigation menu) | Investiga
Find the spring constant (investigation) | Obtención de la constante del resorte
What to look for | Qué observar
Physics behind the bench | La física del experimento
Inclined Plane & Friction (activity title) | Plano inclinado y fricción
Set up the ramp | Preparación de la rampa
Block + added mass | Bloque + masa agregada
Return block to top | Regresar el bloque arriba
Show force arrows | Mostrar flechas de fuerza
Resolve gravity | Descomponer la gravedad
Slow motion (¼ speed) | Cámara lenta (¼ del tiempo real)
LIVE APPARATUS | MONTAJE EN VIVO
MECHANICS BENCH | MESA DE MECÁNICA
ACCELERATION / SPEED / DISTANCE (readings) | ACELERACIÓN / RAPIDEZ / DISTANCIA
● Normal / ● Weight / ● Friction (legend) | ● Fuerza normal / ● Peso / ● Fricción
Explore the physics | Explora la física
Ideal dry friction · No data saved | Fricción seca ideal · No se guardan datos
Release bob / Release to start | Soltar la esfera / Suelta la esfera para empezar
Bob mass / Bob speed (readout) | Masa de la esfera / Rapidez de la esfera
Step +0.05 s | Avanzar +0.05 s
Reset position | Reiniciar posición
Adjust apparatus / Hide apparatus settings | Ajustar el aparato / Ocultar los ajustes del aparato
setup (one pendulum's settings in a comparison) | montaje
Double the mass / Double the length / Go to the Moon | Duplicar la masa / Duplicar la longitud / Ir a la Luna
Free exploration | Exploración libre
Playback speed / Real time / Slow motion | Ritmo de reproducción / Tiempo real / Cámara lenta
EARTH / MOON / JUPITER / ZERO GRAVITY LABORATORY | LABORATORIO EN LA TIERRA / EN LA LUNA / EN JÚPITER / SIN GRAVEDAD
READY TO RELEASE / OSCILLATING / PAUSED | LISTO PARA SOLTAR / OSCILANDO / EN PAUSA
Outbound / Returning (halves of an oscillation) | Ida / Regreso
dashed outline / dashed reference | contorno discontinuo / referencia discontinua
Launch / Launch again | Lanzar / Lanzar de nuevo
Pause / Resume / Reset | Pausar / Reanudar / Reiniciar
Pause at the top | Pausa en el punto más alto
Snapshots along the path / snapshots | Instantáneas a lo largo de la trayectoria / instantáneas
Show on the ball | Mostrar en el proyectil
Launch settings / Custom settings | Ajustes de lanzamiento / Ajustes personalizados
Start with a scenario (scenario) | Empieza con una situación (situación)
Across, x / Height, y / Speed, abs(v) / Direction | Distancia horizontal, x / Altura, y / Rapidez, abs(v) / Dirección
Distance across (range) | Distancia horizontal (alcance)
Arrows: {list}. | Flechas: {list}.
Rising / Falling | De subida / De bajada
Launch from a ledge / Ground to ground at 45° / Horizontal launch from a cliff / Steep launch / Low and fast | Lanzamiento desde una cornisa / Del suelo al suelo a 45° / Lanzamiento horizontal desde un acantilado / Lanzamiento muy inclinado / Bajo y rápido
Download flight data (CSV) | Descargar datos del vuelo (CSV)
Predict. Observe. Explain. Nothing you enter leaves this tab. | Predice. Observa. Explica. Nada de lo que escribes sale de esta pestaña.
Circuit Builder (activity title) | Constructor de circuitos
circuit board / board | tablero de circuitos / tablero
spot (place between two dots) | lugar
part (circuit component) | pieza
component | componente
Parts (palette) | Piezas
Select and move / Erase (tools) | Seleccionar y mover / Borrar
Show current flow | Mostrar el flujo de corriente
Clear board | Vaciar el tablero
Tap board (place a probe) | Tocar el tablero
Swap probes | Intercambiar las puntas
Not placed (probe) | Sin colocar
Current through (meter target) | Corriente a través de
Flip battery | Voltear la pila
Close switch / Open switch | Cerrar el interruptor / Abrir el interruptor
Measure voltage across it / Measure current through it | Medir el voltaje entre sus extremos / Medir la corriente que pasa por la pieza
Readings for every part / Readings table | Lecturas de cada pieza / Tabla de lecturas
Part, Where, Setting, Voltage, Current, Power, Brightness (table) | Pieza, Ubicación, Ajuste, Voltaje, Corriente, Potencia, Brillo
Download readings (CSV) | Descargar lecturas (CSV)
zornscience-circuit-readings.csv (file name) | zornscience-lecturas-del-circuito.csv
{ohms} Ω bulb (setting) | foco de {ohms} Ω
One bulb / Two bulbs in series / Two bulbs in parallel | Un foco / Dos focos en serie / Dos focos en paralelo
Three bulbs in series / Three bulbs in parallel | Tres focos en serie / Tres focos en paralelo
Series and parallel side by side / One bulb, then two in parallel | Serie y paralelo lado a lado / Un foco y luego dos en paralelo
Parallel with a switch / Resistors share the voltage | Paralelo con un interruptor / Las resistencias se reparten el voltaje
Empty board / Your own circuit | Tablero vacío / Tu propio circuito
Lit / Equally bright / Brightest / Dark (insight labels) | Con luz / Brillo igual / Mayor brillo / Sin luz
Warning: short circuit. | Atención: cortocircuito.
Equipotential & Electric Field Mapping (activity title) | Líneas equipotenciales y mapeo de campos eléctricos
Map the invisible (instructions heading) | Mapeo de lo invisible
Explore oscillations & energy (instructions heading) | Exploración de las oscilaciones y la energía
probe / red probe / voltage probe | punta / punta roja / punta del voltímetro
digital voltmeter | voltímetro digital
Charge tray | Charola de cargas
Arrange the charges | Acomodo de las cargas
Explore a question / Choose an exploration | Explora una pregunta / Elige una exploración
Reveal & explain | Revelar y explicar
Remove selected | Quitar la seleccionada
Show on the grid | Mostrar en la cuadrícula
Field arrow at probe / Field arrows across grid | Flecha del campo en la punta / Flechas del campo en toda la cuadrícula
Equipotential through probe | Línea equipotencial por la punta
Potential color map | Mapa de color del potencial
Mapping grid / 5 cm grid | Cuadrícula de mapeo / Cuadrícula de 5 cm
POINT-CHARGE SANDBOX | SIMULADOR DE CARGAS PUNTUALES
CONDUCTIVE-PAPER STYLE GRID | CUADRÍCULA ESTILO PAPEL CONDUCTOR
∞ REFERENCE (meter terminal) | ∞ REFERENCIA
V DC, COM, V Ω, OL (meter markings) | unchanged, as printed on a real meter
Gold arrow / Dashed line (map key) | Flecha dorada / Línea discontinua
Faraday's Law · Magnet Drop (activity title) | Ley de Faraday · Caída del imán
Magnet strength | Intensidad del imán
Tube material | Material del tubo
Copper · intact / Copper · lengthwise slot / Plastic · insulating | Cobre · intacto / Cobre · ranura a lo largo / Plástico · aislante
See the invisible (panel heading) | Visualización de lo invisible
Tube cutaway | Corte del tubo
Force arrows | Flechas de fuerza
Observe / Explain (view presets) | Observar / Explicar
Visualization presets | Vistas predefinidas
Release magnets / Release again | Soltar los imanes / Soltar de nuevo
Inspect the drop (replay slider) / Ready | Revisar la caída / Lista
Slow motion · ¼ speed / ¼ SPEED / REAL TIME | Cámara lenta · ¼ del tiempo real / ¼ DEL TIEMPO REAL / TIEMPO REAL
MAGNETS FALLING / BOTH MAGNETS CAUGHT / PAUSED · SIMULATED TIME FROZEN | IMANES EN CAÍDA / AMBOS IMANES ATRAPADOS / EN PAUSA · TIEMPO SIMULADO DETENIDO
soft catch tray | charola suave para atrapar (el imán)
Held in two retort clamps | Sujeto con dos pinzas al soporte
Free-fall comparison / IDENTICAL MAGNET | Comparación en caída libre / IMÁN IDÉNTICO
LENZ'S LAW IN ACTION | LA LEY DE LENZ EN ACCIÓN
Break the current loop / Reverse the poles (prompts) | Romper la espira de corriente / Invertir los polos
Exploration prompts | Sugerencias para explorar
How the model works | Funcionamiento del modelo
Your goal: | Tu objetivo:
Physics Graphing Lab (activity title) | Laboratorio de gráficas de física
Lab mode | Modo del laboratorio
Explore / Predict and compare (modes) | Explorar / Predecir y comparar
Explore mode. (print line) | Modo de exploración.
Experiment settings | Ajustes del experimento
1. Set the motion / 2. Watch it move / 3. Connect the graphs / 4. Make sense of it | 1. Ajusta el movimiento / 2. Observa cómo se mueve / 3. Conecta las gráficas / 4. Dale sentido
The motion track | La pista del movimiento
Run motion / Pause / Replay / Reset | Iniciar el movimiento / Pausar / Repetir / Reiniciar
Reveal and compare / Clear predictions | Revelar y comparar / Borrar predicciones
Sketch your prediction / Drag across the graph | Dibuja tu predicción / Arrastra sobre la gráfica
sketch (a prediction drawn on a graph) | dibujo
Download motion data (CSV) | Descargar datos del movimiento (CSV)
Cruise to the right / Speed up to the right / Slow to a stop / Turn around / Speed up to the left / Stay at rest (scenarios) | Avance constante a la derecha / Cada vez más rápido a la derecha / Frenado hasta detenerse / Cambio de sentido / Cada vez más rápido a la izquierda / En reposo
Slope = velocity / Slope = acceleration / Changes velocity (graph captions) | Pendiente = velocidad / Pendiente = aceleración / Cambia la velocidad
trials (runs of the cart, compared) | corridas
Snell's Law & Refraction (activity title) | Ley de Snell y refracción
Follow the light (instructions heading) | El recorrido de la luz
Laser on / Laser off | Láser encendido / Láser apagado
Set to critical angle | Ir al ángulo crítico
Just below / Just above (critical angle) | Justo por debajo / Justo por encima
Snap to normal | Alinear con la normal
Zoom to entry / Full bench | Acercar a la entrada / Banco completo
Angle guides / Show measurements | Guías de ángulos / Mostrar mediciones
Reset bench ↺ | Reiniciar banco ↺
Virtual protractor | Transportador virtual
PROTRACTOR PARKED / PROTRACTOR SNAPPED | TRANSPORTADOR GUARDADO / TRANSPORTADOR ALINEADO
Try an investigation | Prueba una investigación
1. Measure the bend / 2. Compare materials / 3. Find the threshold | 1. Mide la desviación / 2. Compara materiales / 3. Encuentra el umbral
Custom material / Custom medium | Material personalizado / Medio personalizado
Measure θ₂ / Find θc (hidden readouts) | Mide θ₂ / Encuentra θc
None (no critical angle) | Ninguno
Solid / Dashed / Arrows (ray key) | Continuo / Discontinuo / Flechas
01 / SIGNAL GENERATOR | 01 / GENERADOR DE SEÑALES
02 / STRING & TENSION | 02 / CUERDA Y TENSIÓN
VIBRATOR / PULLEY / MASS HANGER | VIBRADOR / POLEA / PORTAPESAS
WAVES LABORATORY / WAVES & RESONANCE | LABORATORIO DE ONDAS / ONDAS Y RESONANCIA
Standing-wave apparatus / Standing-wave lab bench | Aparato de ondas estacionarias / Mesa de laboratorio de ondas estacionarias
▶ Start oscillator / ■ Stop oscillator | ▶ Encender el oscilador / ■ Apagar el oscilador
Strobe lock: on / Strobe lock: off | Bloqueo estroboscópico: encendido / Bloqueo estroboscópico: apagado
OSCILLATOR OFF / STROBE LOCKED / SLOW MOTION (badge) | OSCILADOR APAGADO / LUZ ESTROBOSCÓPICA SINCRONIZADA / CÁMARA LENTA
SLOW MOTION · 1/40 SPEED | CÁMARA LENTA · 1/40 DEL TIEMPO REAL
STROBE · SYNCHRONIZED PHASE | LUZ ESTROBOSCÓPICA · FASE SINCRONIZADA
READY TO DRIVE THE STRING | LISTO PARA HACER VIBRAR LA CUERDA
Label nodes & antinodes / Show motion envelope / Track one string point | Marcar nodos y antinodos / Mostrar la envolvente del movimiento / Seguir un punto de la cuerda
Place cursors on adjacent nodes | Colocar los cursores en nodos adyacentes
CURSOR SEPARATION | SEPARACIÓN DE LOS CURSORES
Ruler cursor {letter} | Cursor {letter} de la regla
Find the harmonics (instructions heading) | Búsqueda de los armónicos
1 · Find harmonics / 2 · Measure wavelength / 3 · Change tension | 1 · Busca armónicos / 2 · Mide la longitud de onda / 3 · Cambia la tensión
Measure the string | Medición de la cuerda
Why does this happen? | ¿Por qué pasa esto?
Scientific Calculator Practice | Práctica con la calculadora científica
Let’s make it click. (practice heading) | Calculadora sin misterios.
Your keyboard works here (instructions heading) | Uso del teclado
Fractions, made simple / Powers & roots / Get an angle on trig | Fracciones sin complicaciones / Potencias y raíces / Trigonometría desde otro ángulo
Order matters / Count the possibilities / Logs without the guesswork | La importancia del orden / Conteo de posibilidades / Logaritmos sin adivinar
A good test-day habit | Un buen hábito para el día del examen
ZornScience SCIENTIFIC / CALCULATOR PRACTICE (printed on the calculator body) | ZornScience CIENTÍFICA / PRÁCTICA DE CALCULADORA
up arrow / down arrow / left arrow / right arrow | Flecha arriba / Flecha abajo / Flecha izquierda / Flecha derecha
Virtual Lab Graphing Tool | Herramienta de gráficas para el laboratorio virtual
Set up your data / See the relationship / Read your best-fit line | Preparación de tus datos / Visualización de la relación / Lectura de tu línea de mejor ajuste
Before you turn it in / A little graphing help | Revisión antes de entregar / Un poco de ayuda para graficar
Remember DRY MIX (graphing help heading) | Qué va en cada eje
Read the scale / Explain the slope | Lectura de la escala / Explicación de la pendiente
Heating water / Burning candle / Gas production (curved) | Calentamiento de agua / Vela encendida / Producción de gas (curva)
Reading Graphs (lesson link) / ← Reading Graphs lesson | Lectura de gráficas / ← Lección de lectura de gráficas
zornscience-graph (download name) | zornscience-grafica
Practice Activities (landing page) | Actividades de práctica
Jump to a subject / Atoms and bonding / Test prep / Lab tools | Ir a un tema / Átomos y enlaces / Preparación para exámenes / Herramientas de laboratorio
Atoms, ions and bonding / Reactions and stoichiometry / Lab tools and quantitative skills | Átomos, iones y enlaces / Reacciones y estequiometría / Herramientas de laboratorio y habilidades cuantitativas
Reference / Timed quiz / Untimed / Lab tool / Your own data (landing page tags) | Consulta / Cuestionario cronometrado / Sin límite de tiempo / Herramienta de laboratorio / Tus propios datos
For teachers / Check completion codes | Para docentes / Revisar códigos de finalización (en inglés)
AP Chemistry · (topic) | Química AP · (tema)

## Full sentence templates

Counts and names are filled into one complete template per sentence, never joined from fragments, so the Spanish word order stays natural.

English | Spanish
--- | ---
{points} points · {streak} streak | {points} puntos · racha de {streak}
{recalled} of {total} recalled | {recalled} de {total} recordadas
Question {number} of {total} | Pregunta {number} de {total}
Review · Question {number} of {total} | Repaso · Pregunta {number} de {total}
Card {number} · {count} left | Tarjeta {number} · {count} restantes
Review · Card {number} · {count} left | Repaso · Tarjeta {number} · {count} restantes
Review · {count} cards left | Repaso · {count} tarjetas restantes
Review · {count} card left | Repaso · {count} tarjeta restante
✓ Correct. {answer}. {note} | ✓ Correcto. {answer}. {note}
Time’s up. {answer}. {note} | Se acabó el tiempo. {answer}. {note}
Not quite. {answer}. {note} | Todavía no. {answer}. {note}
{correct} correct out of {answered} answered. Unanswered questions do not count. Try missed ions now, then return tomorrow. | Acertaste {correct} de {answered} preguntas respondidas. Las preguntas sin responder no cuentan. Practica ahora los iones con errores y vuelve mañana.
{label} {number} of {total} · Step {step} of {steps} | {label} {number} de {total} · Paso {step} de {steps}
{count} valence electron | {count} electrón de valencia
{count} valence electrons | {count} electrones de valencia
Loses {count} | Pierde {count}
Gains {count} | Gana {count}
Charge {charge} | Carga {charge}
{ion}, like {gas} | {ion}, como {gas}
group {n} | grupo {n}
period {n} | periodo {n}
{finished} of {total} finished | {finished} de {total} terminados
Problem {number} of {total} | Problema {number} de {total}
Problem {number} of {total}. {type}. Predict the products. | Problema {number} de {total}. {type}. Predice los productos.
{name} selected. Choose a product space. | Seleccionaste {name}. Elige un espacio de producto.
{name} placed in product {product}, component {part}. | Colocaste {name} en el producto {product}, componente {part}.
Product {product} component {part} cleared. | Se vació el componente {part} del producto {product}.
Product {product} component {part}: {content} | Producto {product}, componente {part}: {content}
Product {product} component {part}: {formula} {name} | Producto {product}, componente {part}: {formula} {name}
Product {product} | Producto {product}
Product {product} component {part} subscript | Subíndice del producto {product}, componente {part}
Increase product {product} component {part} subscript | Aumentar el subíndice del producto {product}, componente {part}
Decrease product {product} component {part} subscript | Disminuir el subíndice del producto {product}, componente {part}
Product {product} formula preview | Vista previa de la fórmula del producto {product}
Coefficient for {formula} | Coeficiente de {formula}
Increase coefficient for {formula} | Aumentar el coeficiente de {formula}
Decrease coefficient for {formula} | Disminuir el coeficiente de {formula}
{symbol}: {left} on reactants, {right} on products | {symbol}: {left} en los reactivos, {right} en los productos
One product is {formula}. {hint} | Un producto es {formula}. {hint}
Start with {symbol}: {left} on the reactant side and {right} on the product side. A coefficient multiplies the entire formula. | Empieza con {symbol}: {left} en el lado de los reactivos y {right} en el lado de los productos. Un coeficiente multiplica toda la fórmula.
You finished {total} problems. You missed {missed}, including {skipped} skipped. | Terminaste {total} problemas. Tuviste errores en {missed}; de esos, omitiste {skipped}.
{type} · Skipped | {type} · Omitido
{type} · Needed another try | {type} · Necesitó otro intento
{type}: {correct} of {total} correct first try | {type}: {correct} de {total} correctos al primer intento
Practice complete. {missed} problems missed, including {skipped} skipped. | Práctica terminada. Tuviste errores en {missed}; de esos, omitiste {skipped}.
Are {nameA} and {nameB} in the same group or the same period? | ¿El {nameA} y el {nameB} están en el mismo grupo o en el mismo periodo?
Across a period (left to right), how does {label} change? | A lo largo de un periodo (de izquierda a derecha), ¿cómo cambia {theLabel}?
Down a group (top to bottom), how does {label} change? | Al bajar en un grupo (de arriba hacia abajo), ¿cómo cambia {theLabel}?
Which has the larger atomic radius? | ¿Cuál tiene el mayor radio atómico?
Which has the higher electronegativity? | ¿Cuál tiene la mayor electronegatividad?
Which has the higher first ionization energy? | ¿Cuál tiene la mayor primera energía de ionización?
{NameA} is in group {groupA}, period {periodA}; {nameB} is in group {groupB}, period {periodB}. A group is a column; a period is a row. | El {nameA} está en el grupo {groupA}, periodo {periodA}; el {nameB} está en el grupo {groupB}, periodo {periodB}. Un grupo es una columna; un periodo es una fila.
A larger atomic number does not always mean a {higher} {label}. Use the trend: {label} {direction} {where}. | Un número atómico mayor no siempre significa {aHigher}. Usa la tendencia: {theLabel} {direction} {where}.
Use the direction you found: {label} {direction} {where}, so the element farther {toward} has the {higher} value. | Usa la dirección que encontraste: {theLabel} {direction} {where}, así que el elemento que está más {toward} tiene el valor mayor.
{NameA}: group {groupA}, period {periodA}. {NameB}: group {groupB}, period {periodB}. | {NameA}: grupo {groupA}, periodo {periodA}. {NameB}: grupo {groupB}, periodo {periodB}.
{Label} {direction} {where}. {NameA} is {positionA} {nameB}. | {TheLabel} {direction} {where}. El {nameA} está {positionA} {nameB}.
Both are in {place}. | Ambos están en {place}.
group {group} / period {period} (inside Both are in) | el grupo {group} / el periodo {period}
{Winner} has the {higher} {label}: {symbolA} {valueA}, {symbolB} {valueB}. | El {winner} tiene {aHigher}: {symbolA} {valueA}, {symbolB} {valueB}.
{Winner} has the {higher} {label}. {SymbolA}: {valueA}. {SymbolB}: {valueB}. | El {winner} tiene {aHigher}. {SymbolA}: {valueA}. {SymbolB}: {valueB}.
{NameA} and {nameB}: {label}. {Winner} is {higher}. | {NameA} y {nameB}: {theLabel}. El {winner} tiene el valor mayor.
{NameA} ({symbolA}) and {nameB} ({symbolB}) | {NameA} ({symbolA}) y {nameB} ({symbolB})
Compare: {label} | Compara: {theLabel}
Same {relation} | Mismo {relationWord}
{Label} {direction} | {TheLabel} {direction}
to the left of / above (before an element name) | a la izquierda del / arriba del
farther right / left / down / up | más a la derecha / a la izquierda / abajo / arriba
How many electron domains are around {center}, and which electron geometry? | ¿Cuántos dominios electrónicos hay alrededor de {center} y cuál es la geometría electrónica?
{Position} {symbol} (atom name) | {symbol} {position}
the {position} {symbol} (atom in a sentence) | el {symbol} {position}
{Atom}: {count} of {target} electrons | {Atom}: {count} de {target} electrones
{bond}, {pairs}, {count} of {target} electrons | {bond}, {pairs}, {count} de {target} electrones
Bond between {atom} and {center} | Enlace entre {atom} y {center}
Lone pairs on {atom} | Pares libres en {atom}
Placed {used} of {total}. | Colocados: {used} de {total}.
Set every bond: {n} bonds are not set yet. | Define todos los enlaces: faltan {count}.
Set every bond: 1 bond is not set yet. | Define todos los enlaces: falta 1.
{n} electrons left to place. | Faltan {n} electrones por colocar.
That is {n} too many. Remove some. | Son {n} de más. Quita algunos.
Lewis structure: {description} | Estructura de Lewis: {description}
{symbol} in the center with {pairs} | {symbol} en el centro, {pairs}
{count} electron / {count} electrons | {count} electrón / {count} electrones
1 lone pair / {n} lone pairs / no lone pairs | 1 par libre / {n} pares libres / ningún par libre (sin pares libres in atom labels)
1 bonded atom / {n} bonded atoms | 1 átomo enlazado / {n} átomos enlazados
{Bonds} single bonds use {used} electrons, leaving {left}. | {Bonds} enlaces simples usan {used} electrones, así que quedan {left}.
One single bond uses {used} electrons, leaving {left}. | Un enlace simple usa {used} electrones, así que quedan {left}.
The {label} charge adds {electrons}. | La carga {label} agrega {electrons}.
The {label} charge takes away {electrons}. | La carga {label} quita {electrons}.
{Center} has {bonded} and {lonePairs}: {n} domains, so {eg} electron geometry. | {Center} tiene {bonded} y {lonePairs}: {n} dominios, así que la geometría electrónica es {eg}.
{Mg}, {angle}. {LonePairs} take corners of the {eg} arrangement, so the atoms form a {mg} shape. | {Mg}, {angle}. {LonePairs} ocupan vértices de la distribución {eg}, así que los átomos forman una geometría {mg}.
{Mg}, {angle}. 1 lone pair takes a corner of the {eg} arrangement, so the atoms form a {mg} shape. | {Mg}, {angle}. El par libre ocupa un vértice de la distribución {eg}, así que los átomos forman una geometría {mg}.
Electronegativity: {enList}. The shape is {mg}, with {lonePairs} on {center}. | Electronegatividad: {enList}. La geometría es {mg}, con {lonePairs} en {center}.
{Center} goes in the center: it is the least electronegative atom (H is never central). | {Center} va en el centro: es el átomo menos electronegativo (H nunca es el átomo central).
Structure {best} is best: {bestCharges}. Its formal charges are closest to 0, with negative charges on O. | La estructura {best} es la mejor: {bestCharges}. Sus cargas formales son las más cercanas a 0, con las cargas negativas en O.
{Eg} electron geometry; {mg}, {angle}. | Geometría electrónica {eg}; geometría molecular {mg}, {angle}.
This is one of {k} resonance structures: {where}. | Esta es una de {k} estructuras de resonancia: {where}.
{a} {aEN} vs {b} {bEN} | {a} {aEN} frente a {b} {bEN}
{formula}, {n} minus (spoken charge) | {formula}, carga {n} negativa
{count} solved this session | Resueltos en esta sesión: {count}
How many moles of {from} are in {value} g of {from}? | ¿Cuántos moles de {from} hay en {value} g de {from}?
How many moles of {to} form from {value} {start}? | ¿Cuántos moles de {to} se forman a partir de {value} {start}?
How many grams of {to} form from {value} {start}? | ¿Cuántos gramos de {to} se forman a partir de {value} {start}?
{n} {top} per {d} {bottom} | {n} {top} por {d} {bottom}
Given: {value} {unit} | Dato: {value} {unit}
Given: {value} {unit}, {unit} cancels | Dato: {value} {unit}; {unit} se cancela
Factor {number}: {factor}. Fits: {unit} cancels. | Factor {number}: {factor}. Encaja: {unit} se cancela.
Factor {number}: {factor}. Does not fit. | Factor {number}: {factor}. No encaja.
Move factor {number} left | Mover el factor {number} a la izquierda
Move factor {number} right | Mover el factor {number} a la derecha
Remove factor {number} | Quitar el factor {number}
Added {factor}. | Agregaste {factor}.
Removed {factor}. | Quitaste {factor}.
Moved factor {from} to position {to}. | Moviste el factor {from} a la posición {to}.
{news} Your setup has {count} of {total} factors. | {news} Tu planteamiento tiene {count} de {total} factores.
{news} Your setup has {count} of {total} factors. {feedback} | {news} Tu planteamiento tiene {count} de {total} factores. {feedback}
New problem. {question} | Problema nuevo. {question}
Hint: {hint} | Pista: {hint}
You have {unit}. Put {unit} in the denominator of the next factor so it cancels. | Tienes {unit}. Pon {unit} en el denominador del siguiente factor para que se cancele.
Check the molar mass: {from} has a molar mass of {mass} g/mol. Units can cancel even when a number is wrong. | Revisa la masa molar: la masa molar de {from} es {mass} g/mol. Las unidades pueden cancelarse aunque un número esté mal.
Your setup ends in {unit} so far. Continue until you reach {target}. | Por ahora, tu planteamiento termina en {unit}. Continúa hasta llegar a {target}.
Build your setup first. Choose a factor whose denominator is {unit}. | Primero arma tu planteamiento. Elige un factor cuyo denominador sea {unit}.
Start with grams of {from}. Use its molar mass ({mass} g/mol), with grams in the denominator. | Comienza con los gramos de {from}. Usa su masa molar ({mass} g/mol), con los gramos en el denominador.
Use the balanced equation: {cf} mol {from} corresponds to {ct} mol {to}. Put the substance you have in the denominator. | Usa la ecuación balanceada: la relación es de {cf} mol {from} a {ct} mol {to}. Pon en el denominador la sustancia que tienes.
You have moles of {to}. Multiply by its molar mass ({mass} g/mol) with grams on top. | Tienes moles de {to}. Multiplica por su masa molar ({mass} g/mol), con los gramos en el numerador.
{hint} The next factor is {factor}. | {hint} El siguiente factor es {factor}.
Convert grams to moles of {from} using its molar mass. | Convierte los gramos a moles de {from} con su masa molar.
Convert moles of {from} to moles of {to} using the balanced coefficients. | Convierte los moles de {from} a moles de {to} con los coeficientes de la ecuación balanceada.
Convert moles to grams of {to} using its molar mass. | Convierte los moles a gramos de {to} con su masa molar.
Follow the units from {start} to {target}. | Sigue las unidades desde {start} hasta {target}.
Unrounded: {unrounded} {unit}. Final answer: {answer} (three significant figures). | Sin redondear: {unrounded} {unit}. Respuesta final: {answer} (tres cifras significativas).
{message} Solved this session: {count}. | {message} Problemas resueltos en esta sesión: {count}.
{message} This problem was completed with the worked solution visible, so it does not add to your solved count. | {message} Completaste este problema con la solución visible, así que no se suma a tus problemas resueltos.
Starting moles of {f} | Moles iniciales de {f}
1 mol less {f} / 1 mol more {f} | 1 mol menos de {f} / 1 mol más de {f}
How many mol of {f} will form? | ¿Cuántos moles de {f} se formarán?
Each molecule in the box stands for 1/{k} mol. | Cada molécula en la caja representa 1/{k} mol.
{n} {f} molecule / {n} {f} molecules | {n} molécula de {f} / {n} moléculas de {f}
Left over: {n} {f}, nothing to react with | Sobrante: {n} {f}, sin nada con qué reaccionar
Reacting: {done} of {sets} reactions. | Reaccionando. Reacciones: {done} de {sets}.
{done} of {sets} reactions done. | Reacciones completadas: {done} de {sets}.
Paused after {started} of {sets} reactions. | En pausa. Reacciones iniciadas: {started} de {sets}.
Ready: {na} {A} and {nb} {B} molecules. Predict, then press React all or React once. | Listo. Moléculas: {na} de {A} y {nb} de {B}. Predice y luego presiona Reaccionar todo o Reaccionar una vez.
Reaction {n} of {sets}: {ca} {A} and {cb} {B} make {cp} {P}. | Reacción {n} de {sets}: {ca} {A} y {cb} {B} forman {cp} {P}.
{a} {A} and {b} {B}: {na} {A} and {nb} {B} molecules in the box. | {a} de {A} y {b} de {B}. Moléculas en la caja: {na} de {A} y {nb} de {B}.
{made} {P} made. {L} is the limiting reactant; {end} {E} is in excess. | La reacción formó {made} de {P}. {L} es el reactivo limitante y hay {end} de {E} en exceso.
No {P} made: {L} is missing. | No se formó {P}: falta {L}.
The equation needs {ca} {A} for every {cb} {B}. | La ecuación necesita {ca} {A} por cada {cb} {B}.
To use all {a} {A} you need {need} {B}. | Para usar por completo {a} de {A}, necesitas {need} de {B}.
The {n} {E} molecules left ({mol}) have no {L} to react with, so they are stranded. | Las {n} moléculas de {E} que sobran ({mol}) no tienen {L} con qué reaccionar, así que se quedan sin reaccionar.
✓ You predicted that {X} would run out first. Right. | ✓ Predijiste que {X} se acabaría primero. Correcto.
You predicted that {X} would run out first. In fact {L} ran out first. | Predijiste que {X} se acabaría primero. En realidad, {L} se acabó primero.
You predicted {v} {P}. The reaction made {made}. | Predijiste {v} de {P}. La reacción formó {made}.
{right} of {total} correct. | Correctas: {right} de {total}.
{equation}, starting with {a} {A} and {b} {B}. | {equation}, empezando con {a} de {A} y {b} de {B}.
Start by inserting the blank (distilled water) and zeroing the spectrophotometer. | Empieza por colocar el blanco (agua destilada) y ajustar a cero el espectrofotómetro.
Zero the spectrophotometer with the blank first. | Primero ajusta a cero el espectrofotómetro con el blanco.
Blank inserted and zeroed: absorbance 0.000, transmittance 100.0%. Now measure your standards. | Blanco colocado y ajuste a cero listo: absorbancia 0.000, transmitancia 100.0%. Ahora mide tus estándares.
Standard {n}: {c} M, absorbance {a}, transmittance {t}%. Added to the calibration curve. | Estándar {n}: {c} M, absorbancia {a}, transmitancia {t}%. Se agregó a la curva de calibración.
Unknown: absorbance {a}, transmittance {t}%. Use your calibration curve to find its concentration. | Muestra desconocida: absorbancia {a}, transmitancia {t}%. Usa tu curva de calibración para encontrar su concentración.
Clear your standards to change the wavelength. A calibration curve only works at the wavelength it was measured at. | Borra tus estándares para cambiar la longitud de onda. Una curva de calibración solo sirve a la longitud de onda en la que se midió.
{name} ({ion} ions) is {hue} because it absorbs {colors} light most strongly: λmax = {peak} nm. Standards from 0 to {max} M. | El {lower} (iones {ion}) es {hue} porque absorbe con más fuerza la luz {colors}: λmax = {peak} nm. Estándares de 0 a {max} M.
Spectrophotometer set to {nm} nm ({light} light). | Espectrofotómetro ajustado a {nm} nm (luz {light}).
Absorbance {a}, transmittance {t}%: {t}% of the light reaches the detector. | Absorbancia {a}, transmitancia {t}%: el {t}% de la luz llega al detector.
✓ Correct. The unknown is {c} M. | ✓ Correcto. La concentración de la muestra desconocida es {c} M.
Not yet. {hint} | Todavía no. {hint}
That is the unknown's absorbance, not its concentration. Use the calibration line to convert it: {formula}. | Esa es la absorbancia de la muestra desconocida, no su concentración. Usa la línea de calibración para convertirla: {formula}.
It looks like you multiplied by the slope. Divide by it instead: {formula}. | Parece que multiplicaste por la pendiente. Mejor divide entre ella: {formula}.
Check the sign of the intercept: subtract b from the absorbance before dividing by the slope. | Revisa el signo de la ordenada al origen: resta b a la absorbancia antes de dividir entre la pendiente.
Your best-fit line gives c = (A − b) ÷ m = ({a} − {b}) ÷ {m} = {mine} M, {err}% from the actual value. | Tu línea de mejor ajuste da c = (A − b) ÷ m = ({a} − {b}) ÷ {m} = {mine} M, a {err}% del valor real.
Your standards fall on a straight line (R² = {r2}): absorbance is proportional to concentration, as Beer's law, A = εbc, predicts. | Tus estándares quedan sobre una línea recta (R² = {r2}): la absorbancia es proporcional a la concentración, como predice la ley de Beer, A = εbc.
The slope, {m} M⁻¹, equals εb, so ε = {e} L/(mol·cm) at {nm} nm with the {b} cm cuvette. | La pendiente, {m} M⁻¹, es igual a εb, así que ε = {e} L/(mol·cm) a {nm} nm con la celda de {b} cm.
Readings above about 1.5 let less than 3% of the light through, so stray light makes them read a little low. Standards below that are more reliable. | Las lecturas mayores que aproximadamente 1.5 dejan pasar menos del 3% de la luz, así que la luz parásita hace que salgan un poco bajas. Los estándares por debajo de ese valor son más confiables.
The unknown's absorbance, {a}, is above your highest standard, so you would be extending the line past your data. Add a standard above it. | La absorbancia de la muestra desconocida, {a}, está arriba de tu estándar más alto, así que estarías extendiendo la línea más allá de tus datos. Agrega un estándar arriba de ella.
Unknowns found: {n}. Each new unknown has a different random concentration. | Muestras desconocidas resueltas: {n}. Cada muestra desconocida nueva tiene una concentración aleatoria diferente.
Beer's law lab: {name} at {nm} nm, {b} cm cuvette. | Laboratorio de la ley de Beer: {name} a {nm} nm, celda de {b} cm.
Heated metal and water in an insulated calorimeter with a temperature probe reading {temp} degrees Celsius. | Metal caliente y agua en un calorímetro aislado con una sonda de temperatura que marca {temp} grados Celsius.
Acid-base solution in an insulated calorimeter with a temperature probe reading {temp} degrees Celsius. | Solución ácido-base en un calorímetro aislado con una sonda de temperatura que marca {temp} grados Celsius.
The warmer metal cools as the water warms. Total energy is conserved. | El metal, más caliente, se enfría mientras el agua se calienta. La energía total se conserva.
Set up an experiment, then start the run. | Prepara un experimento y luego inícialo.
Run started. Watch the temperature change; pause or go directly to the final reading. | El experimento comenzó. Observa cómo cambia la temperatura. Puedes pausar o ir directo a la lectura final.
Run paused. Inspect the temperature, resume, or go to the final reading. | Experimento en pausa. Revisa la temperatura, reanuda o ve a la lectura final.
Thermal equilibrium reached. Use the measured values to calculate, then compare another trial. | Se alcanzó el equilibrio térmico. Usa los valores medidos para calcular y luego compara otro ensayo.
Your prediction is supported. {observation} | Tu predicción se confirma. {observation}
Revise your prediction using the measurements. {observation} | Revisa tu predicción con las mediciones. {observation}
Observed: {observation} | Observación: {observation}
{material}, {m} g metal at {tm} °C; {w} g water | {material}, {m} g de metal a {tm} °C; {w} g de agua
Specific heat = {c} J/(g·°C) | Calor específico = {c} J/(g·°C)
H₂O formed = {n} mol (limiting reactant). | H₂O formada = {n} mol (reactivo limitante).
The solution gains heat; the reaction loses heat. ΔHreaction is negative. | La solución gana calor y la reacción pierde calor. ΔHreacción es negativo.
Specific heat is positive. The water and metal have opposite heat changes: qwater = −qmetal. Use each material’s own initial temperature. | El calor específico es positivo. El agua y el metal tienen cambios de calor opuestos: qagua = −qmetal. Usa la temperatura inicial propia de cada material.
Check the sign: the solution gains heat, so the reaction releases heat. ΔHreaction must be negative. | Revisa el signo: la solución gana calor, así que la reacción libera calor. ΔHreacción debe ser negativo.
Check your units: specific heat uses J/(g·°C); molar enthalpy uses kJ/mol. A factor of 1000 may be missing. | Revisa tus unidades: el calor específico usa J/(g·°C) y la entalpía molar usa kJ/mol. Tal vez falta un factor de 1000.
The initial temperatures are equal: ΔT = 0 and q = 0 for both materials. These data cannot determine specific heat (the calculation would divide 0 by 0). Choose different starting temperatures and run again. | Las temperaturas iniciales son iguales: ΔT = 0 y q = 0 para ambos materiales. Con estos datos no se puede determinar el calor específico (el cálculo dividiría 0 entre 0). Elige temperaturas iniciales distintas y repite el experimento.
Enter valid values within the indicated input limits. | Ingresa valores válidos dentro de los límites indicados.
Added {amount} mol {species}. The reaction shifts right toward products. Kc stays constant. | Agregaste {amount} mol de {species}. La reacción se desplaza a la derecha, hacia los productos. Kc se mantiene constante.
Removed {amount} mol {species}. The reaction shifts left toward reactants. Kc stays constant. | Quitaste {amount} mol de {species}. La reacción se desplaza a la izquierda, hacia los reactivos. Kc se mantiene constante.
Start at equilibrium. Make one change and compare Qc with Kc as the system responds. | Empieza en equilibrio. Haz un cambio y compara Qc con Kc mientras el sistema responde.
Heating favors the endothermic forward reaction. Kc increases; the system produces more NO₂. | Calentar favorece la reacción directa endotérmica. Kc aumenta y el sistema produce más NO₂.
Cooling favors the exothermic reverse reaction. Kc decreases; the system produces more N₂O₄. | Enfriar favorece la reacción inversa exotérmica. Kc disminuye y el sistema produce más N₂O₄.
Compression instantly raises both concentrations. The reaction then shifts left toward fewer gas molecules. Kc stays constant. | La compresión aumenta al instante ambas concentraciones. Luego la reacción se desplaza a la izquierda, hacia menos moléculas de gas. Kc se mantiene constante.
Expansion instantly lowers both concentrations. The reaction then shifts right toward more gas molecules. Kc stays constant. | La expansión disminuye al instante ambas concentraciones. Luego la reacción se desplaza a la derecha, hacia más moléculas de gas. Kc se mantiene constante.
No molecules: neither reaction can occur. Add substance to begin. | No hay moléculas: ninguna de las dos reacciones puede ocurrir. Agrega sustancia para empezar.
The faster direction changes the composition. Rate indicators are illustrative mol/(L·simulated s); compare their sizes. | La dirección más rápida cambia la composición. Los indicadores de velocidad son ilustrativos en mol/(L·s simulado). Compara sus tamaños.
Equal rates do not require equal concentrations. Bars compare the two directions at this instant and are scaled to the faster rate. Use the numbers to compare across times. | Velocidades iguales no requieren concentraciones iguales. Las barras comparan las dos direcciones en este instante y se escalan a la velocidad mayor. Usa los números para comparar entre distintos momentos.
This run has reached its recording limit. Reset experiment to start a new graph. | Esta simulación llegó a su límite de registro. Usa Reiniciar experimento para empezar una gráfica nueva.
Share a fresh lab. Your experiment settings and data are not included. | Comparte el laboratorio desde cero. No se incluyen los ajustes ni los datos de tu experimento.
Kc = [NO₂]²/[N₂O₄]. Qc uses the current concentrations. Qc < Kc favors products; Qc > Kc favors reactants. Equilibrium means equal forward and reverse rates, not equal concentrations. | Kc = [NO₂]²/[N₂O₄]. Qc usa las concentraciones actuales. Si Qc < Kc, se favorecen los productos. Si Qc > Kc, se favorecen los reactivos. Equilibrio significa velocidades directa e inversa iguales, no concentraciones iguales.
A clean blue flame. Ready to explore? | Una llama azul y limpia. ¿Todo listo para explorar?
Look closely. What do you notice? | Observa con atención. ¿Qué notas?
Click or tap a sample to test it in the flame. | Haz clic o toca una muestra para probarla en la llama.
Test {Element} chloride (aria-label, one key per salt) | Prueba el cloruro de {elemento}
{ELEMENT} CHLORIDE · {formula} (one key per salt) | CLORURO DE {ELEMENTO} · {formula}
Share a fresh investigation. Your unknown sample and tested samples are not included. | Comparte una investigación nueva. No se incluyen tu muestra desconocida ni las muestras que probaste.
Compare eight known metal salts and identify an unknown sample in the ZornScience virtual flame test lab. | Compara ocho sales metálicas conocidas e identifica una muestra desconocida en el laboratorio virtual de prueba de la llama de ZornScience.
Click a sample to compare the characteristic flame colors of eight known metal salts and one unknown. | Haz clic en una muestra para comparar los colores característicos de la llama de ocho sales metálicas conocidas y una desconocida.
Click or tap a sample bottle to place its sample in the flame. With a keyboard, focus a bottle and press Enter or Space. | Haz clic o toca un frasco para poner su muestra en la llama. Con el teclado, selecciona un frasco y presiona Enter o la barra espaciadora.
Watch how the flame color changes. Click different samples to compare them. The virtual wire loop is automatically cleaned between tests. | Observa cómo cambia el color de la llama. Haz clic en distintas muestras para compararlas. El asa de alambre virtual se limpia automáticamente entre una prueba y otra.
Its identity is one of the eight known salts. Compare its flame color with the known samples. Use New investigation to start again with a randomly selected unknown. | Es una de las ocho sales conocidas. Compara el color de su llama con el de las muestras conocidas. Usa Nueva investigación para empezar otra vez con una muestra desconocida elegida al azar.
Heating excites atoms and ions in the sample. As electrons return to lower energy levels, they emit characteristic wavelengths of light. Flame tests provide clues; similar colors may need another method to confirm an identity. | Al calentar la muestra, sus átomos e iones se excitan. Cuando los electrones regresan a niveles de energía más bajos, emiten luz con longitudes de onda características. Las pruebas de la llama dan pistas. Si dos colores se parecen, quizá necesites otro método para confirmar la identidad.
This simulation uses separate, pure samples and idealized colors. Sodium contamination can mask other colors in a real lab. Follow your teacher’s safety instructions for physical experiments. | Esta simulación usa muestras puras y separadas, y colores idealizados. En un laboratorio real, la contaminación con sodio puede ocultar otros colores. Sigue las instrucciones de seguridad de tu maestro o maestra en los experimentos reales.
Temperature is held constant. Change the volume or the moles and the pressure responds. | La temperatura se mantiene constante. Cambia el volumen o los moles y la presión responde.
Pressure is held constant at {p}. Change the temperature or the moles and the piston moves. | La presión se mantiene constante en {p}. Cambia la temperatura o los moles y el pistón se mueve.
Averaged over {s} s of wall hits | Promedio de {s} s de choques con las paredes
Container with a piston at {V} L holding {what} at {T} K. | Recipiente con un pistón en {V} L que contiene {what} a {T} K.
Below {tc} K, {gas} can condense. In the van der Waals model {pct} of it is liquid at this volume, so the pressure stays at the model's vapor pressure. (The model does not include freezing.) | Por debajo de {tc} K, el {gas} puede condensarse. En el modelo de van der Waals, el {pct} es líquido a este volumen, así que la presión se queda en la presión de vapor del modelo. (El modelo no incluye la congelación.)
P total = {parts} = {sum} {atm}. Each gas's partial pressure is its mole fraction times the total. | P total = {parts} = {sum} {atm}. La presión parcial de cada gas es su fracción molar multiplicada por la presión total.
Pressure held at {P}; the piston moved to {V} L. | Presión constante en {P}. El pistón se movió a {V} L.
No points yet. Press Record point or Run sweep. | Todavía no hay puntos. Presiona Registrar punto o Hacer barrido.
Sweep done: {count} points. | Barrido terminado: {count} puntos.
Copied {count} rows. Paste into Google Sheets. | Se copiaron {count} filas. Pégalas en Google Sheets.
The dashed line reaches zero at {t}. The open circle marks absolute zero, 0 K (−273.15 °C). | La línea discontinua llega a cero en {t}. El círculo vacío marca el cero absoluto, 0 K (−273.15 °C).
Speed distribution of {gas} at {T} K: {count} dots, most probable speed {vmp} m/s.{overlay} | Distribución de rapideces del {gas} a {T} K: {count} puntos, rapidez más probable {vmp} m/s.{overlay}
{curve}: {style} curve | {curve}: curva {style}
The lab is set up: {what}. Now {run}, or press Make the change for me. | El laboratorio está listo: {what}. Ahora {run} o presiona Haz el cambio por mí.
Done: {what}. Read the answer in the lab. | Cambio hecho ({what}). Lee la respuesta en el laboratorio.
That is the reading before the change. Make the change in the lab ({run}) and read it again. | Esa es la lectura antes del cambio. Haz el cambio en el laboratorio ({run}) y vuelve a leerla.
Use kelvins. Ratios in the gas laws and kinetic energy only work with absolute temperature: {t1} °C is {k1} K and {t2} °C is {k2} K. | Usa kelvin. Las relaciones en las leyes de los gases y en la energía cinética solo funcionan con la temperatura absoluta: {t1} °C son {k1} K y {t2} °C son {k2} K.
set the volume to 3.0 L | fija el volumen en 3.0 L
{x} times | {x} veces
Review items do not change the first-try counts. (investigations) | Las investigaciones de repaso no cambian los conteos del primer intento.
Measure the potassium iodate to begin. | Mide el yodato de potasio para empezar.
Choose your recipe. Aim for a blue endpoint at 20.0 s. | Elige tu receta. Busca un punto final azul a los 20.0 s.
The beaker is empty. Both reagents are colorless. | El vaso de precipitados está vacío. Ambos reactivos son incoloros.
Read the graduated cylinder at the meniscus. | Lee la probeta graduada en el menisco.
Add {water} mL DI water to make 16.0 mL of Solution A. | Agrega {water} mL de agua desionizada para obtener 16.0 mL de solución A.
Condition the beaker before adding Solution B. | Acondiciona el vaso de precipitados antes de agregar la solución B.
Bath conditioning is accelerated; the thermometer measures Solution A. | El acondicionamiento en el baño está acelerado; el termómetro mide la solución A.
Solution A is at {temp} °C. | La solución A está a {temp} °C.
The mixture is clear. Initial mixed temperature: {temp} °C. | La mezcla es transparente. Temperatura inicial de la mezcla: {temp} °C.
Challenge met! The clock turned blue near 20 s. | ¡Reto cumplido! El reloj se puso azul cerca de los 20 s.
{delta} s early - adjust your next mixture. | Llegó {delta} s antes. Ajusta tu siguiente mezcla.
{delta} s late - adjust your next mixture. | Llegó {delta} s tarde. Ajusta tu siguiente mezcla.
Clock stopped at {time} s. Try more potassium iodate. | El reloj se detuvo a los {time} s. Prueba con más yodato de potasio.
Clock stopped at {time} s. Iodine now persists and forms a dark blue complex with starch. | El reloj se detuvo a los {time} s. Ahora el yodo persiste y forma un complejo azul oscuro con el almidón.
Find a mixture that turns blue at {target} (within ±1.0 s). Try a recipe, observe, and adjust. | Encuentra una mezcla que se ponga azul a los {target} (con un margen de ±1.0 s). Prueba una receta, observa y ajusta.
Keep the volume constant. How does more potassium iodate change the wait? | Mantén el volumen constante. ¿Cómo cambia la espera con más yodato de potasio?
Prepare an iodine clock reaction, explore concentration and temperature, and try the 20-second challenge. | Prepara una reacción de reloj de yodo, explora la concentración y la temperatura, y prueba el reto de 20 segundos.
{v} molar, {n} particles each of A and B | {v} molar, {n} partículas de A y {n} de B
Catalyst in the box: Ea is lowered from {from} to {to} kJ/mol. | Hay un catalizador en la caja: la Ea baja de {from} a {to} kJ/mol.
A catalyst offers a pathway with half the activation energy. | Un catalizador ofrece una ruta con la mitad de la energía de activación.
Catalyst added. Ea is now {ea} kJ/mol, so {pct} of collisions have enough energy. | Se agregó el catalizador. Ahora la Ea es {ea} kJ/mol, así que el {pct} de las colisiones tiene suficiente energía.
{pct} of collisions have enough energy to react. | El {pct} de las colisiones tiene suficiente energía para reaccionar.
New run {n}: {settings}, {count} A and {count} B particles. | Corrida nueva {n}: {settings}, {count} partículas de A y {count} de B.
Run {n} is kept on the graph. | La corrida {n} se queda en la gráfica.
Press Play to start. | Presiona Reproducir para empezar.
Paused at {t} s. | En pausa a los {t} s.
{wins} of {hits} A-B collisions have been successful. | Han sido exitosas {wins} de {hits} colisiones A-B.
Half of A has reacted at {t} s. | La mitad de A ha reaccionado a los {t} s.
All of A has reacted at {t} s. Press Play for a new run. | Todo A ha reaccionado a los {t} s. Presiona Reproducir para una corrida nueva.
The run stopped at 10 minutes. Press Play for a new run. | La corrida se detuvo a los 10 minutos. Presiona Reproducir para una corrida nueva.
Paused because your device asks for less motion. Press Play to run. | En pausa porque tu dispositivo pide menos movimiento. Presiona Reproducir para iniciar.
Run {n}: {run}. Half of A used up at {half} s. | Corrida {n}: {run}. La mitad de A se consumió a los {half} s.
{conc} M, {T} K, Ea {ea} kJ/mol with a catalyst (Ea {cat}) | {conc} M, {T} K, Ea {ea} kJ/mol con un catalizador (Ea {cat})
{settings}, then changed | {settings}, con cambios después
Concentration versus time graph, 0 to {x} s, 0 to {y} M. | Gráfica de concentración contra tiempo, de 0 a {x} s y de 0 a {y} M.
[A] falls from {a0} to {a} M and [C] rises from 0.00 to {c} M over {t} s. | [A] baja de {a0} a {a} M y [C] sube de 0.00 a {c} M en {t} s.
Ea: {pct} react | Ea: reacciona el {pct}
At {T} K, the average collision energy (RT) is {rt} kJ/mol. | A {T} K, la energía de colisión promedio (RT) es {rt} kJ/mol.
Collision theory predicts that {pct} of A-B collisions have at least Ea = {ea} kJ/mol. | La teoría de colisiones predice que el {pct} de las colisiones A-B tiene al menos Ea = {ea} kJ/mol.
So far this run, {wins} of {hits} A-B collisions ({pct}) were successful. | Hasta ahora, en esta corrida fueron exitosas {wins} de {hits} colisiones A-B ({pct}).
Run {n}: {run}. After {t} s, [A] = {a} M; {wins} of {hits} A-B collisions were successful. | Corrida {n}: {run}. Después de {t} s, [A] = {a} M; fueron exitosas {wins} de {hits} colisiones A-B.
Run data downloaded as zornscience-kinetics-data.csv: {rows} rows of time, concentrations and collisions. | Datos de la corrida descargados como zornscience-kinetics-data.csv: {rows} filas de tiempo, concentraciones y colisiones.
{name} is {acid} below pH {low} and {base} above pH {high}. | Con {lower}, la solución es {acid} por debajo de pH {low} y {base} por encima de pH {high}.
{va} mL of {ca} M {analyte} with {ct} M {titrant}, {indicator} | {va} mL de {analyte} {ca} M con {titrant} {ct} M, {indicator}
{va} mL of an unknown concentration of {analyte} with {ct} M {titrant}, {indicator} | {va} mL de {analyte} de concentración desconocida con {titrant} {ct} M, {indicator}
New titration: {setup}. The burette is full and nothing has been added. | Nueva titulación: {setup}. La bureta está llena y no se ha agregado nada.
Burette reading {r} mL, stopcock {flow}. The flask holds {v} mL of {color} solution. The pH meter reads {pH}. | Lectura de la bureta: {r} mL, llave de paso {flow}. El matraz contiene {v} mL de solución {color}. El medidor de pH marca {pH}.
Stopcock open: {flow}. | Llave de paso abierta: {flow}.
The solution turned {color} at {v} mL. | La solución se volvió {color} a los {v} mL.
One drop. {v} mL added, pH {pH}, {color}. | Una gota. {v} mL agregados, pH {pH}, {color}.
The burette is empty. Refill it to keep going. | La bureta está vacía. Rellénala para continuar.
Endpoint recorded at {v} mL (pH {pH}, {color}). | Punto final registrado a los {v} mL (pH {pH}, {color}).
Add titrant before you record an endpoint. | Agrega titulante antes de registrar un punto final.
pKa of {formula}, from the half-equivalence point | pKa de {formula}, a partir del punto de semiequivalencia
{label}: ✓ Correct, within the precision of the curve. | {label}: ✓ Correcto, dentro de la precisión de la curva.
{label}: Not yet. {hint} | {label}: Todavía no. {hint}
Find the middle of the steepest part of the curve, where the pH changes most for each drop. | Busca la mitad de la parte más empinada de la curva, donde el pH cambia más con cada gota.
Halve the equivalence volume and read the pH there. At that point [HA] = [A⁻], so pH = pKa. | Divide entre dos el volumen de equivalencia y lee el pH ahí. En ese punto [HA] = [A⁻], así que pH = pKa.
{range} changes color at about {v} mL, within {diff} mL of the equivalence point. A good choice. | {range} cambia de color a unos {v} mL, a no más de {diff} mL del punto de equivalencia. Es una buena elección.
{range} changes color at about {v} mL, {diff} mL before the equivalence point. Choose an indicator whose range includes the equivalence pH, {eq}. | {range} cambia de color a unos {v} mL, {diff} mL antes del punto de equivalencia. Elige un indicador cuyo intervalo incluya el pH de equivalencia, {eq}.
At equivalence ({v} mL) the pH is {pH}. | En el punto de equivalencia ({v} mL), el pH es {pH}.
At the half-equivalence point ({half} mL), half of the {formula} has reacted, so the weak acid and its conjugate base are equal and pH = pKa = {pKa}. | En el punto de semiequivalencia ({half} mL), la mitad del {formula} ya reaccionó, así que el ácido débil y su base conjugada están en cantidades iguales y pH = pKa = {pKa}.
The flat region around it is a buffer. | La región plana a su alrededor es la región de amortiguador.
pH versus volume of titrant graph, 0 to {max} mL, pH 0 to 14. | Gráfica de pH contra volumen de titulante, de 0 a {max} mL, pH de 0 a 14.
Key points shown. Equivalence at {v} mL, pH {pH}. | Se muestran los puntos clave. Equivalencia a los {v} mL, pH {pH}.
Titration: {setup}. Titrant added: {v} mL, pH {pH}. Endpoint: {end} mL. | Titulación: {setup}. Titulante agregado: {v} mL, pH {pH}. Punto final: {end} mL.
{station}, all four unknowns | {station}, las cuatro muestras desconocidas
{station}, Unknown {n} | {station}, muestra desconocida {n}
{equipment}. {observation} | {equipment}. {observation}
Solid conductivity: very high. Both probes are touching the solid. | Conductividad del sólido: muy alta. Ambas puntas tocan el sólido.
Solid conductivity: none. Both probes are touching the solid. | Conductividad del sólido: nula. Ambas puntas tocan el sólido.
The probes are lifted. OPEN means the test circuit is incomplete. | Las puntas están levantadas. ABIERTO significa que el circuito de prueba está incompleto.
A qualitative, sensitive tester. OPEN and NONE have different meanings. | Es un conductímetro cualitativo y sensible. ABIERTO y NULA no significan lo mismo.
The balance reads 0.10 g of Unknown {n} in the weigh boat. | La balanza marca 0.10 g de la muestra desconocida {n} en la navecilla de pesaje.
{water} Liquid conductivity: high. The electrodes are immersed above any undissolved solid. | {water} Conductividad del líquido: alta. Los electrodos están sumergidos por encima de cualquier sólido sin disolver.
{water} Liquid conductivity: none. The electrodes are immersed above any undissolved solid. | {water} Conductividad del líquido: nula. Los electrodos están sumergidos por encima de cualquier sólido sin disolver.
The solvent and a small spatula-tip portion of Unknown {n} are in the test tube. Stir to mix them. | El disolvente y una pequeña porción de la muestra desconocida {n}, tomada con la punta de la espátula, están en el tubo de ensayo. Agita para mezclarlos.
{observation} Observation after five simulated minutes. | {observation} Observación después de cinco minutos simulados.
{observation} The plate is switched off; the boat remains hot. | {observation} La parrilla se apagó; la charola sigue caliente.
Unknown 1 melts near 232 °C into a shiny liquid. Unknown 2 remains solid up to 300 °C. Unknown 3 has browned and decomposed; Unknown 4 melted first and then vaporized. The foil stays solid. | La muestra desconocida 1 se funde cerca de 232 °C y forma un líquido brillante. La muestra desconocida 2 sigue sólida hasta 300 °C. La muestra desconocida 3 se puso café y se descompuso; la muestra desconocida 4 se fundió primero y luego se vaporizó. El papel aluminio sigue sólido.
Heating stopped. The boat and hot plate are still hot. Lift the boat with the tongs to cool it. | Se detuvo el calentamiento. La charola y la parrilla siguen calientes. Levanta la charola con las pinzas para que se enfríe.
The foil boat has cooled to room temperature. Dispose of the used foil boat to finish this test. | La charola ya se enfrió a temperatura ambiente. Desecha la charola usada para terminar esta prueba.
Select and copy the link using your device's copy command. | Selecciona el enlace y cópialo con el comando para copiar de tu dispositivo.
{metal} selected. Use a Place button or drag to a beaker. | Metal seleccionado: {metalLower}. Usa un botón Colocar o arrástralo a un vaso de precipitados.
{metal} loses neutral atoms; ions enter solution. | El electrodo de {metalLower} pierde átomos neutros; los iones pasan a la solución.
{metal} gains neutral atoms; ions leave solution. | El electrodo de {metalLower} gana átomos neutros; los iones salen de la solución.
{metal} electrode. | Electrodo de {metalLower}.
Choose or drop an electrode. | Elige o suelta un electrodo.
Spontaneous: chemical → electrical energy. | Espontánea: energía química → eléctrica.
Driven in reverse: electrical → chemical energy. | Impulsada en sentido inverso: energía eléctrica → química.
Place two different metals, then choose their matching ionic solutions. | Coloca dos metales diferentes y luego elige la solución iónica de cada uno.
Identical standard half-cells have E° = 0.00 V. Choose different metals to drive a reaction. | Dos semiceldas estándar idénticas tienen E° = 0.00 V. Elige metales diferentes para que ocurra una reacción.
Match each electrode with its own metal-ion solution. This model does not simulate mismatched half-cells. | Combina cada electrodo con la solución de su propio ion metálico. Este modelo no simula semiceldas que no coinciden.
Salt bridge disconnected: charge would build up, stopping sustained electron flow. Add the bridge to continue. | Puente salino desconectado: se acumularía carga y se detendría el flujo continuo de electrones. Agrega el puente para continuar.
Complete the external circuit to allow electron flow. The voltmeter measures across the two electrodes. | Completa el circuito externo para permitir el flujo de electrones. El voltímetro mide entre los dos electrodos.
Set the applied voltage above {v} V (up to 10 V) to drive the reverse reaction. | Ajusta el voltaje aplicado por encima de {v} V (hasta 10 V) para impulsar la reacción inversa.
Sample complete: 12 balanced events. Restart particles to repeat or change the setup. | Muestra completa: 12 eventos balanceados. Usa Reiniciar partículas para repetirla o cambia el montaje.
Running a short particle sample. Pause to inspect, or use Step once. | Se está reproduciendo una muestra corta de partículas. Pausa para observarla, o usa Avanzar un paso.
Ready. Step once to observe a balanced reaction event, or run the sample. | Lista. Avanza un paso para observar un evento de reacción balanceado, o inicia la muestra.
Event {events} of 12: {a} {anode} atom lost, {c} {cathode} atom deposited, {n} electrons transferred. K⁺ and NO₃⁻ maintain charge balance. | Evento {events} de 12: se perdió {a} átomo de {anode}, se depositó {c} átomo de {cathode} y se transfirieron {n} electrones. K⁺ y NO₃⁻ mantienen el balance de carga.
Event {events} of 12: {a} {anode} atom lost, {c} {cathode} atoms deposited, {n} electrons transferred. K⁺ and NO₃⁻ maintain charge balance. | Evento {events} de 12: se perdió {a} átomo de {anode}, se depositaron {c} átomos de {cathode} y se transfirieron {n} electrones. K⁺ y NO₃⁻ mantienen el balance de carga.
Event {events} of 12: {a} {anode} atoms lost, {c} {cathode} atom deposited, {n} electrons transferred. K⁺ and NO₃⁻ maintain charge balance. | Evento {events} de 12: se perdieron {a} átomos de {anode}, se depositó {c} átomo de {cathode} y se transfirieron {n} electrones. K⁺ y NO₃⁻ mantienen el balance de carga.
Event {events} of 12: {a} {anode} atoms lost, {c} {cathode} atoms deposited, {n} electrons transferred. K⁺ and NO₃⁻ maintain charge balance. | Evento {events} de 12: se perdieron {a} átomos de {anode}, se depositaron {c} átomos de {cathode} y se transfirieron {n} electrones. K⁺ y NO₃⁻ mantienen el balance de carga.
Calculated E° for this reaction: {e} V. The meter branch carries negligible current; electrons follow the load or power-supply circuit. | E° calculado para esta reacción: {e} V. Por la rama del medidor pasa una corriente despreciable; los electrones siguen el circuito de la carga o de la fuente de poder.
Calculated E° for this reaction: {e} V. Applied supply: {p} V. The meter branch carries negligible current; electrons follow the load or power-supply circuit. | E° calculado para esta reacción: {e} V. Voltaje aplicado por la fuente: {p} V. Por la rama del medidor pasa una corriente despreciable; los electrones siguen el circuito de la carga o de la fuente de poder.
Choose matching standard half-cells to calculate E°. | Elige semiceldas estándar que coincidan para calcular E°.
Electrons: {anode} → load → {cathode}. K⁺ moves toward the cathode; NO₃⁻ toward the anode. Electrons never cross the salt bridge. | Electrones: {anode} → carga → {cathode}. El K⁺ se mueve hacia el cátodo y el NO₃⁻ hacia el ánodo. Los electrones nunca cruzan el puente salino.
Electrons: {anode} → power supply → {cathode}. K⁺ moves toward the cathode; NO₃⁻ toward the anode. Electrons never cross the salt bridge. | Electrones: {anode} → fuente de poder → {cathode}. El K⁺ se mueve hacia el cátodo y el NO₃⁻ hacia el ánodo. Los electrones nunca cruzan el puente salino.
Electron flow requires a complete circuit and a salt bridge for charge balance. | El flujo de electrones requiere un circuito completo y un puente salino para el balance de carga.
Choose two different metals and match their solutions. | Elige dos metales diferentes y combina cada uno con su solución.
Electrons travel from {anode} to {cathode}. Metal ions gain electrons at the cathode and deposit as neutral atoms. Anode metal dissolves into ions. | Los electrones viajan de {anode} a {cathode}. Los iones metálicos ganan electrones en el cátodo y se depositan como átomos neutros. El metal del ánodo se disuelve en forma de iones.
Two beakers with electrodes connected by a salt bridge and insulated meter leads. | Dos vasos de precipitados con electrodos, conectados por un puente salino y por los cables aislados del medidor.
Use standard *reduction* potentials for both electrodes. Do not multiply potentials when balancing electrons. | Usa los potenciales estándar de *reducción* de ambos electrodos. No multipliques los potenciales al balancear los electrones.
Build galvanic and electrolytic cells and explore electron flow with ZornScience. | Arma celdas galvánicas y electrolíticas y explora el flujo de electrones con ZornScience.
These experiments now have their own pages. Choose a lab to get started. | Estos experimentos ahora tienen sus propias páginas. Elige un laboratorio para empezar.
Explore Le Chatelier’s principle with concentration, volume and temperature changes. | Explora el principio de Le Châtelier con cambios de concentración, volumen y temperatura.
Investigate heated metals and acid-base neutralization with live temperature traces. | Investiga metales calientes y la neutralización ácido-base con curvas de temperatura en tiempo real.
STEP {n} / {total} | PASO {n} / {total}
Unknown {letter} | Muestra desconocida {letter}
{name} ({formula}). The model yields {mass} g CaCO₃; the inferred molar mass is approximately {molar} g/mol. | {name} ({formula}). El modelo produce {mass} g de CaCO₃; la masa molar deducida es aproximadamente {molar} g/mol.
Share a fresh lab. Each visitor starts with a new unknown sample. | Comparte el laboratorio desde cero. Cada visitante empieza con una muestra desconocida nueva.
Identify an unknown carbonate using precipitation, vacuum filtration, and constant-mass drying. | Identifica un carbonato desconocido mediante precipitación, filtración al vacío y secado a masa constante.
Constant mass confirmed. Use the balance evidence to identify the unknown. | Masa constante confirmada. Usa la evidencia de la balanza para identificar la muestra desconocida.
Analysis complete. A dry precipitate, a constant mass, and evidence for your unknown. | Análisis terminado. Un precipitado seco, una masa constante y evidencia sobre tu muestra desconocida.
Two consecutive balance readings agree to 0.001 g. | Dos lecturas consecutivas de la balanza coinciden hasta 0.001 g.
The crucible is dry and hot. Never weigh a hot vessel. | El crisol está seco y caliente. Nunca peses un recipiente caliente.
Add 125 mL of 0.200 M calcium chloride. Calcium ions bind carbonate ions into insoluble calcium carbonate. | Agrega 125 mL de cloruro de calcio 0.200 M. Los iones de calcio se unen a los iones carbonato y forman carbonato de calcio insoluble.
Dry carbonate: 2.000 g. Subtract the filter paper mass (0.598 g) from the final balance reading to find the CaCO₃ mass. Each mole of CaCO₃ represents one mole of the original carbonate. | Carbonato seco: 2.000 g. Resta la masa del papel filtro (0.598 g) a la lectura final de la balanza para encontrar la masa de CaCO₃. Cada mol de CaCO₃ representa un mol del carbonato original.
UNKNOWN {sample} | MUESTRA DESCONOCIDA {sample}
Appearance station, Unknown {sample} | Estación de apariencia, muestra desconocida {sample}
Malleability station, Unknown {sample} | Estación de maleabilidad, muestra desconocida {sample}
Conductivity station, Unknown {sample} | Estación de conductividad, muestra desconocida {sample}
Reaction with HCl station, Unknown {sample} | Estación de reacción con HCl, muestra desconocida {sample}
A fresh portion of Unknown {sample} is in the mortar. Press with the pestle and watch whether it flattens or fractures. | Hay una porción nueva de la muestra desconocida {sample} en el mortero. Presiona con el pistilo y observa si se aplana o se fractura.
The circuit is open. Bring both probes into direct contact with Unknown {sample} to test the solid itself. | El circuito está abierto. Pon ambas puntas en contacto directo con la muestra desconocida {sample} para probar el sólido mismo.
The test tube contains 3 mL of clear 0.65 M HCl. Add a small, fresh portion of Unknown {sample}. | El tubo de ensayo contiene 3 mL de HCl 0.65 M transparente. Agrega una porción pequeña y nueva de la muestra desconocida {sample}.
Adding a small portion of Unknown {sample} to the acid. | Agregando una porción pequeña de la muestra desconocida {sample} al ácido.
Five-minute observation complete. {observation} Dispose of the mixture in HCl Waste. | Terminó la observación de cinco minutos. {observation} Desecha la mezcla en Residuos de HCl.
Share a fresh lab. Each link opens a fresh bench. | Comparte el laboratorio desde cero. Cada enlace abre una mesa de trabajo nueva.
Explore three unknown solids with four physical and chemical property tests. | Explora tres sólidos desconocidos con cuatro pruebas de propiedades físicas y químicas.
Use physical and chemical evidence to decide which sample is a metal, a nonmetal, and a metalloid. | Usa evidencias físicas y químicas para decidir qué muestra es un metal, cuál es un no metal y cuál es un metaloide.
The tester detects strong current through the solid. Both probes are in direct contact with the sample. | El conductímetro detecta una corriente fuerte a través del sólido. Ambas puntas están en contacto directo con la muestra.
No current is detected by this tester. Both probes are touching the solid, but the current indicator stays dark. | Este conductímetro no detecta corriente. Ambas puntas tocan el sólido, pero el indicador de corriente sigue apagado.
The sensitive tester detects weak current, much less than for Unknown A. This sample shows semiconductor behavior; real readings depend strongly on purity, doping, and probe contact. | El conductímetro sensible detecta una corriente débil, mucho menor que con la muestra desconocida A. Esta muestra se comporta como semiconductor; las lecturas reales dependen mucho de la pureza, el dopaje y el contacto de las puntas.
The probes are lifted. The circuit is open and the tester no longer detects current. | Las puntas están levantadas. El circuito está abierto y el conductímetro ya no detecta corriente.
The solid sits in clear acid. There is little visible change at first while the surface oxide layer is attacked. | El sólido reposa en el ácido transparente. Al principio hay poco cambio visible mientras el ácido ataca la capa de óxido de la superficie.
Small bubbles form on the solid and rise through the liquid. Gas formation is evidence of a chemical reaction; the tube begins to warm. | Se forman burbujas pequeñas en el sólido que suben por el líquido. La formación de gas es evidencia de una reacción química; el tubo empieza a calentarse.
Persistent gas bubbles rise from the shrinking solid. The temperature has risen; the liquid remains clear, with no new precipitate. The original solid is not a precipitate. | Del sólido, que se hace cada vez más pequeño, siguen subiendo burbujas de gas. La temperatura subió; el líquido sigue transparente, sin un precipitado nuevo. El sólido original no es un precipitado.
The yellow solid remains in the clear acid. No persistent bubbles, new color, warming, or new precipitate appear during this observation. | El sólido amarillo permanece en el ácido transparente. Durante esta observación no aparecen burbujas persistentes, color nuevo, calentamiento ni un precipitado nuevo.
The gray solid remains in the clear acid. No persistent bubbles, new color, warming, or new precipitate appear during this observation. | El sólido gris permanece en el ácido transparente. Durante esta observación no aparecen burbujas persistentes, color nuevo, calentamiento ni un precipitado nuevo.
The acid and remaining solid are in HCl Waste. The tube is empty. You can start a fresh tube, choose another test, or investigate another unknown. | El ácido y el sólido restante están en Residuos de HCl. El tubo está vacío. Puedes empezar con un tubo nuevo, elegir otra prueba o investigar otra muestra desconocida.
Adding {reagent} (phase label; Spanish uses the lowercase name) | Agregando {lower}
Adding {reagent}. (status) | Agregando {lower}.
{first}: {firstLook}. {second}: {secondLook}. | {first}: {firstLook}. {second}: {secondLook}.
a silvery gray metal strip | una tira de metal gris plateado
a transparent blue solution | una solución azul transparente
a transparent yellow solution | una solución amarilla transparente
a clear, colorless solution | una solución transparente e incolora
Choose a reaction under {select}. | Elige una reacción en {select}.
Inspect the starting solutions, then choose {mix}. The beaker starts empty. Watch each 10 mL portion pour in and raise the liquid level; for the zinc trial, the solution goes in before the metal strip. | Revisa las soluciones iniciales y luego elige {mix}. El vaso de precipitados empieza vacío. Observa cómo se vierte cada porción de 10 mL y cómo sube el nivel del líquido. En el ensayo con zinc, la solución se agrega antes que la tira de metal.
Reset to replay, or select another mixture. Open {reveal} after making your own observations. | Reinicia para repetir o elige otra mezcla. Abre {reveal} después de hacer tus propias observaciones.
Share a fresh lab with your class. | Comparte el laboratorio desde cero con tu grupo.
Select and copy the activity link. | Selecciona y copia el enlace de la actividad.
The beaker is empty. Ready to add the reagents. | El vaso de precipitados está vacío. Todo listo para agregar los reactivos.
Fresh glassware is ready. | El material de vidrio limpio está listo.
Reaction time accelerated: lead has deposited on the zinc. | Tiempo de reacción acelerado: el plomo se depositó sobre el zinc.
Observe the liquid and look for suspended solid. | Observa el líquido y busca sólido en suspensión.
The precipitate is sinking, leaving clearer liquid above. | El precipitado se hunde y deja arriba un líquido más transparente.
Solid has collected at the bottom of the beaker. Settling time is accelerated. | El sólido se juntó en el fondo del vaso de precipitados. El tiempo de asentamiento está acelerado.
Hydroxide is in excess at these solution concentrations. | Con estas concentraciones de las soluciones, el hidróxido está en exceso.
Virtual reagents only. In a real lab, use eye protection and your teacher’s handling and waste instructions, especially for lead and silver compounds and sodium hydroxide. | Solo reactivos virtuales. En un laboratorio real, usa protección para los ojos y sigue las instrucciones de tu maestro o maestra para manejar y desechar los reactivos, sobre todo los compuestos de plomo y de plata y el hidróxido de sodio.
{title} (acidic) | {title} (ácido)
{title} (basic) | {title} (básico)
{number}. {title}, completed and locked | {number}. {title}, completado y bloqueado
{number}. {title}, locked | {number}. {title}, bloqueado
{number}. {title}, current | {number}. {title}, paso actual
Step {number}: {title} | Paso {number}: {title}
{n} {formula} on left | {n} {formula} a la izquierda
{n} {formula} on right | {n} {formula} a la derecha
Select {formula} reactant | Seleccionar el reactivo {formula}
Select {formula} product | Seleccionar el producto {formula}
{formula} selected. Choose a destination. | Seleccionaste {formula}. Elige un destino.
Place selected species in oxidation reactants | Colocar la especie seleccionada en los reactivos de la oxidación
Place selected species in oxidation products | Colocar la especie seleccionada en los productos de la oxidación
Place selected species in reduction reactants | Colocar la especie seleccionada en los reactivos de la reducción
Place selected species in reduction products | Colocar la especie seleccionada en los productos de la reducción
Species placed in oxidation reactants. | Colocaste la especie en los reactivos de la oxidación.
Species placed in oxidation products. | Colocaste la especie en los productos de la oxidación.
Species placed in reduction reactants. | Colocaste la especie en los reactivos de la reducción.
Species placed in reduction products. | Colocaste la especie en los productos de la reducción.
Total charge: {charge} | Carga total: {charge}
Atoms: {counts} | Átomos: {counts}
Add {formula} | Agregar {formula}
Multiply entire reaction by {multiplier} | Multiplica toda la reacción por {multiplier}
Add {n} OH⁻ to EACH side, then check. This preserves charge. | Agrega {n} OH⁻ a CADA lado y luego revisa. Así se conserva la carga.
Add OH⁻ to left ({added}/{required}) | Agregar OH⁻ a la izquierda ({added}/{required})
Add OH⁻ to right ({added}/{required}) | Agregar OH⁻ a la derecha ({added}/{required})
Add exactly {n} OH⁻ to EACH side. | Agrega exactamente {n} OH⁻ a CADA lado.
Formed {n} H₂O from H⁺ and OH⁻ on the left. | Se formaron {n} H₂O a partir de H⁺ y OH⁻ a la izquierda.
Formed {n} H₂O from H⁺ and OH⁻ on the right. | Se formaron {n} H₂O a partir de H⁺ y OH⁻ a la derecha.
Cancelled {n} {formula} from each side. Any remainder stays in the equation. | Cancelaste {n} {formula} de cada lado. Lo que sobra se queda en la ecuación.
Check your oxygen atoms in the oxidation half-reaction. | Revisa tus átomos de oxígeno en la semirreacción de oxidación.
Check your oxygen atoms in the reduction half-reaction. | Revisa tus átomos de oxígeno en la semirreacción de reducción.
Check your hydrogen atoms in the oxidation half-reaction. | Revisa tus átomos de hidrógeno en la semirreacción de oxidación.
Check your hydrogen atoms in the reduction half-reaction. | Revisa tus átomos de hidrógeno en la semirreacción de reducción.
Check your {element} atoms in the oxidation half-reaction. | Revisa tus átomos de {element} en la semirreacción de oxidación.
Check your {element} atoms in the reduction half-reaction. | Revisa tus átomos de {element} en la semirreacción de reducción.
Charge is not balanced in the oxidation half-reaction. Each electron contributes −1. | La carga no está balanceada en la semirreacción de oxidación. Cada electrón aporta −1.
Charge is not balanced in the reduction half-reaction. Each electron contributes −1. | La carga no está balanceada en la semirreacción de reducción. Cada electrón aporta −1.
Pair the same changing element. A rise in oxidation state means oxidation. | Junta las especies del mismo elemento que cambia. Si el número de oxidación aumenta, hay oxidación.
Oxidation releases electrons. / Reduction accepts electrons. | En la oxidación se liberan electrones. / En la reducción se aceptan electrones.
Smallest whole-number ratio. Total charge: {charge} on both sides. No H⁺ remains in this basic equation. | Relación de números enteros más pequeños. Carga total: {charge} en ambos lados. No queda H⁺ en esta ecuación en medio básico.
Smallest whole-number ratio. Total charge: {charge} on both sides. You completed the half-reaction method. | Relación de números enteros más pequeños. Carga total: {charge} en ambos lados. Completaste el método de semirreacciones.
Predict which side will move down. Select {button} and watch both acceleration arrows. | Predice qué lado va a bajar. Selecciona {button} y observa las dos flechas de aceleración.
Left mass {m1} grams, right mass {m2} grams. {direction} {motion} | Masa izquierda de {m1} gramos, masa derecha de {m2} gramos. {direction} {motion}
Acceleration {a} meters per second squared. | Aceleración de {a} metros por segundo al cuadrado.
Right side accelerates down. / Left side accelerates down. | El lado derecho acelera hacia abajo. / El lado izquierdo acelera hacia abajo.
Balanced: no acceleration. | Equilibrado: no hay aceleración.
Travel limit reached. Reset to repeat. | Se alcanzó el límite de recorrido. Reinicia para repetir.
CART {letter} | CARRITO {letter}
The carts have rebounded. Total momentum and kinetic energy are unchanged. Compare each cart’s new velocity and momentum arrows. | Los carritos rebotaron. La cantidad de movimiento total y la energía cinética no cambian. Compara las nuevas flechas de velocidad y de cantidad de movimiento de cada carrito.
The run paused before an end stop. An end-stop impact would exert an external impulse on the two-cart system. Reset to try another collision. | La corrida se pausó antes de un tope. Un impacto contra el tope ejercería un impulso externo sobre el sistema de dos carritos. Reinicia para probar otra colisión.
{g} g total suspended mass | {g} g de masa suspendida en total
This load: {f} N at {x} m extension. | Esta carga: {f} N con una elongación de {x} m.
Measured period: {period} s (successive positive peaks). | Periodo medido: {period} s (picos positivos sucesivos).
Weight: {w} N down. / Spring force: {s} N up. / Net force: {n} N (balanced). | Peso: {w} N hacia abajo. / Fuerza del resorte: {s} N hacia arriba. / Fuerza neta: {n} N (equilibrada).
Net force: {n} N down (includes damping). | Fuerza neta: {n} N hacia abajo (incluye el amortiguamiento).
{cm} centimeters from equilibrium, positive downward | {cm} centímetros desde el equilibrio, positivo hacia abajo
k = {f} N / {x} m = {k} N/m. Ideal T = {period} s (no damping). | k = {f} N / {x} m = {k} N/m. T ideal = {period} s (sin amortiguamiento).
Use **Settle at equilibrium** to stop motion. ... (instruction step with a bold button name, one template) | Usa **Llevar al equilibrio** para detener el movimiento. ...
{surface}: μₛ = {mus}, μₖ = {muk}. Critical angle: {angle}°. g = 9.81 m/s². | {surface}: μₛ = {mus}, μₖ = {muk}. Ángulo crítico: {angle}°. g = 9.81 m/s².
Static friction balances downhill gravity. | La fricción estática equilibra la gravedad cuesta abajo.
Gravity overcomes kinetic friction. The block accelerates downhill. | La gravedad supera la fricción cinética. El bloque acelera cuesta abajo.
{count} complete oscillation / {count} complete oscillations | {count} oscilación completa / {count} oscilaciones completas
Total {energy} J | Total {energy} J
Same scale for both setups. Dashed reference total: {reference} J. Brass bob total: {total} J. | Misma escala para los dos montajes. Total de la referencia discontinua: {reference} J. Total de la esfera de latón: {total} J.
At a turning point: greatest height and potential energy; speed reaches zero. | En un punto de retorno: la altura y la energía potencial son máximas; la rapidez llega a cero.
Launch: {name}. (print line) | Situación de lanzamiento: {name}.
{v} m/s right / left / up / down | {v} m/s hacia la derecha / hacia la izquierda / hacia arriba / hacia abajo
{t} seconds, top of the path / {t} seconds, landed | {t} segundos, punto más alto de la trayectoria / {t} segundos, en el suelo
Landed at {t} s, {x} m away. | Llegó al suelo a los {t} s, a {x} m de distancia.
At {t} s the ball is {x} m across and {y} m high. | A los {t} s el proyectil está a {x} m en horizontal y a {y} m de altura.
Velocity components versus time, 0 to {T} s. | Componentes de la velocidad contra tiempo, de 0 a {T} s.
Reset to the launch. | De vuelta al lanzamiento.
{a} to {b} (spot or part ends, in sentences) | de {a} a {b}
{a} to {b}: {state} (spot name) | De {a} a {b}: {state}
{part}, selected (spot name) | {part}, pieza seleccionada
{name} placed from {slot}. | Se colocó {name} {slot}.
{name} removed from {slot}. / {name} moved to {slot}. | Se quitó {name} del lugar {slot}. / Se movió {name} al lugar {slot}.
{name} pushes {current} through the circuit, a total resistance of {ohms} Ω. | {name} empuja {current} por el circuito, con una resistencia total de {ohms} Ω.
Lit: {names} at {b}. | Con luz: {names}, al {b}.
Meter reads {display}. {caption} | El multímetro marca {display}. {caption}
Red at {red}, black at {black}: across {name}. | Roja en {red}, negra en {black}: entre los extremos de {name}.
Through {name}, flowing from {from} to {to}. | A través de {name}, circulando de {from} a {to}.
{name} set to {setting}. / {name} closed. / {name} opened. | Ajustaste {name} a {setting}. / Cerraste {name}. / Abriste {name}.
Start with an optional exploration in {strong}, or build your own arrangement. Predict what will happen before selecting Reveal & explain. | Empieza con una exploración opcional en {strong} o arma tu propio acomodo. Predice qué va a pasar antes de seleccionar Revelar y explicar.
Positive charge {q} nanocoulombs at {x}, {y} centimeters. Use arrow keys to move. | Carga positiva de {q} nanocoulombs en {x}, {y} centímetros. Usa las flechas para moverla.
Voltage probe, {v} volts. Use arrow keys to move. | Punta del voltímetro, {v} volts. Usa las flechas para moverla.
Electric field: {e} V/m | Campo eléctrico: {e} V/m
Probe reads {v} V. | La punta marca {v} V.
Near-zero voltage can still have a nonzero electric field. | Un voltaje casi cero todavía puede tener un campo eléctrico distinto de cero.
V = 0 does not imply E = 0. | V = 0 no implica E = 0.
Reverse poles · {pole} down | Invertir polos · {pole} abajo
{t} seconds into the drop | {t} segundos desde el inicio de la caída
Approaching the ring: flux is increasing. / Leaving the ring: flux is decreasing. | El imán se acerca al anillo: el flujo aumenta. / El imán se aleja del anillo: el flujo disminuye.
The induced field points down; conventional current is clockwise viewed from above. | El campo inducido apunta hacia abajo; la corriente convencional va en el sentido de las manecillas del reloj, vista desde arriba.
At the ring: flux is near its maximum. Its rate of change passes through zero, and the current reverses as the magnet passes. | En el anillo: el flujo está cerca de su máximo. Su razón de cambio pasa por cero y la corriente se invierte cuando pasa el imán.
{label} explain how changing magnetic flux creates a current and why that current slows a falling magnet. | {label} explicar cómo un flujo magnético que cambia crea una corriente y por qué esa corriente frena a un imán que cae.
Cart at {x} m, moving right at {v} m/s, at {t} s. | Carrito en {x} m, moviéndose a la derecha a {v} m/s, a los {t} s.
Position versus time graph, 0 to 10 seconds, m from {lo} to {hi}. | Gráfica de posición contra tiempo, de 0 a 10 segundos, en m de {lo} a {hi}.
Off the scale: {values}. Shown at the edge. | Fuera de la escala: {values}. Se muestran en el borde.
{name}: Your drawn values closely follow the model. | {name}: Tus valores dibujados siguen de cerca al modelo.
The cart speeds up when velocity and acceleration have the same sign, and slows down when their signs differ. | La rapidez del carrito aumenta cuando la velocidad y la aceleración tienen el mismo signo, y disminuye cuando sus signos son distintos.
The run is complete at 10 s. Position {x} m, velocity {v} m/s. | La corrida terminó a los 10 s. Posición: {x} m. Velocidad: {v} m/s.
Experiment: {name}. x₀ = {x0} m, v₀ = {v0} m/s, a = {a} m/s². (print line) | Experimento: {name}. x₀ = {x0} m, v₀ = {v0} m/s, a = {a} m/s².
{n} degrees from the normal | {n} grados desde la normal
First flat surface: n₁ = {n1} (incident), n₂ = {n2} (other side) | Primera superficie plana: n₁ = {n1} (incidente), n₂ = {n2} (otro lado)
Rectangular {block} block in {medium}. Incidence {angle} degrees. {result} | Bloque rectangular de {block} en {medium}. Incidencia de {angle} grados. {result}
At {angle}°, the transmitted ray runs along the surface. | A {angle}°, el rayo transmitido corre a lo largo de la superficie.
Light bends toward the normal as it enters the higher-index medium. | La luz se acerca a la normal al entrar al medio de mayor índice.
Transmission would require sin θ₂ = {value} > 1. No real refracted angle exists: total internal reflection. | La transmisión requeriría sin θ₂ = {value} > 1. No existe un ángulo refractado real: hay reflexión interna total.
Open {investigation} for short exploration prompts. ... Use {below} and {above} ... (instructions paragraph, one template) | Abre {investigation} para ver indicaciones breves de exploración. ... Usa {below} y {above} ...
HARMONIC {n} · {n} LOOP / HARMONIC {n} · {n} LOOPS | ARMÓNICO {n} · {n} SEGMENTO / ARMÓNICO {n} · {n} SEGMENTOS
TENSION {t} N | TENSIÓN {t} N
Harmonic {n}: {nodes} nodes, {n} antinodes. Adjacent nodes are {spacing} m apart; wavelength is {wavelength} m. | Armónico {n}. Nodos: {nodes}. Antinodos: {n}. Los nodos adyacentes están a {spacing} m uno del otro; la longitud de onda es {wavelength} m.
Nearest resonance: {f} Hz · increase by {delta} Hz / decrease by {delta} Hz | Resonancia más cercana: {f} Hz · sube {delta} Hz / baja {delta} Hz
Neighboring nodes: Δx = {dx} m = λ/2. Your measured wavelength is λ = 2Δx = {wavelength} m. | Nodos vecinos: Δx = {dx} m = λ/2. La longitud de onda que mediste es λ = 2Δx = {wavelength} m.
Motion is shown at 1/40 speed. | El movimiento se muestra a 1/40 del tiempo real.
Step {step} / {total} · Press {key} | Paso {step} / {total} · Presiona {key}
✓ Nice work! {after} | ✓ ¡Buen trabajo! {after}
Statistics · {mode} | Estadística · {mode}
Enter radius and angle in {mode}. | Escribe el radio y el ángulo en {mode}.
Press [Fullscreen] for a calculator-only view ...; use [Exit fullscreen] to return to practice. (instructions paragraph, one template, [brackets] mark bold) | Presiona [Pantalla completa] para ver solo la calculadora ...; usa [Salir de pantalla completa] para volver a la práctica.
{count} point / {count} points | {count} punto / {count} puntos
Not plotted: row {rows}. / Not plotted: rows {rows}. ... | Sin graficar: fila {rows}. / Sin graficar: filas {rows}. ...
{count} measurements plotted. Blue points: your measurements. / {one} ... | {count} mediciones graficadas. Puntos azules: tus mediciones. / {one} medición graficada. Punto azul: tu medición.
Scatter plot of {y} versus {x}. {count} data points. Linear best fit: {equation}. R squared {r2}. ... | Gráfica de dispersión de {y} contra {x}. {count} puntos de datos. Línea de mejor ajuste: {equation}. R al cuadrado: {r2}. ...
As {x} increases, the fitted line for {y} increases. Slope tells you the change in y per unit of x. | Cuando {x} aumenta, la línea ajustada de {y} aumenta. La pendiente te dice el cambio en y por cada unidad de x.
{y} ≈ {yValue} at {x} = {xValue}. Extrapolation: outside your measured range; use caution. | {y} ≈ {yValue} cuando {x} = {xValue}. Extrapolación: está fuera de tu intervalo medido; úsala con cuidado.
Line {line}: expected exactly two columns, separated by commas or tabs. | Línea {line}: se esperaban exactamente dos columnas, separadas por comas o tabulaciones.
Row {row}: {x} = {xValue}, {y} = {yValue} | Fila {row}: {x} = {xValue}, {y} = {yValue}
{format} download ready. | Tu descarga en {format} está lista.

## Agreement notes

- Element names take the article el in running sentences (el sodio, del cloro), but not in headings, answer choices or chips. Periodic Trends passes the article inside each template slot ({theLabel}, {aHigher}) so English stays unchanged.
- VSEPR geometry names are feminine (lineal, trigonal plana, tetraédrica, piramidal trigonal, angular) so they agree with geometría and distribución in every Lewis builder sentence. The Lewis builder is a Chemistry activity, so it uses estructura de Lewis, not the AP term diagrama de Lewis.
- Stoichiometry Coach and Limiting Reactant Visualizer use relación molar, the Chemistry page term, not the AP term razón molar.
- Where a count would force agreement with a noun that changes, the Spanish template puts the count after a label (Reacciones: 2 de 4, Resueltos en esta sesión: 3), so one template is correct for every number.
- Physics labs keep rapidez (speed, a number) and velocidad (velocity, with direction) separate in every label, readout and sentence. Settings that are not physics quantities avoid both words: Playback speed is Ritmo de reproducción and Time speed is Ritmo de la simulación. The Iodine Clock Lab uses Ritmo de reproducción too, so in Chemistry velocidad keeps its reaction-rate meaning.
- In the Projectile lab, vx and vy are feminine in sentences because they stand for la velocidad horizontal and la velocidad vertical (vx es pequeña, vy es negativa).
- The Simple Pendulum counts oscillations with separate singular and plural templates ({count} oscilación completa, {count} oscilaciones completas).
- Standing Waves on a String puts its counts after labels (Nodos: 4. Antinodos: 3.) and gives LOOP / LOOPS separate singular and plural templates. Circuit Builder's insight labels (Con luz, Brillo igual, Mayor brillo, Sin luz) avoid agreeing with foco, pila or resistencia.
- Spelled-out units stay as the Style Kit writes them (volts, hertz, newtons, nanocoulombs), while centimeters is spelled centímetros, as earlier labs spelled gramos and metros.
- Scientific Calculator Practice (scientific-calculator 1.2.13) keeps every key label, menu item and display symbol as printed on a real scientific calculator (2nd, DRG, LOG, LN, SIN, ENTER, DATA, STATVAR, DEG, RAD, nPr, nCr, 1-VAR and the statistics names). The error words on the display (SYNTAX, DOMAIN, DIVIDE BY 0 and the rest) also stay in English, as a real calculator shows them. Only the words around them are translated, including the menu prompts on the display. Arrow keys in a lesson's key sequence read derecha, izquierda, arriba and abajo.
- The calculator's ready line reads Cuando quieras, which avoids agreeing with la calculadora.
- The phone layout in virtual-lab-graphing 1.2.12 reuses the translated chart title and the words of the full-size chart. No new Spanish text.
- The Virtual Lab Graphing Tool's English counts some things in the plural even for one point (1 measurements plotted). Spanish uses the singular through separate templates whose count is filled as {one}, which read exactly the same in English.
- DRY MIX is an English mnemonic. Spanish states the rule instead (Qué va en cada eje: lo que cambias va en x y lo que mides va en y).
- Student variable names are filled into sentences without an article (Cuando Tiempo aumenta), since they can be any word a student types.
- The landing page uses each activity's own Spanish title and the Style Kit's Appendix A lesson titles where one exists (Enlace iónico, Enlace covalente, Movimiento lineal, Dinámica en 2D, Conservación de la cantidad de movimiento, Segunda ley de Newton, Ley de Beer, Lectura de gráficas). The ACT activities keep their English names, followed by " (en inglés)", since the exam is given only in English.

## Element-name spellings

The kit requires standard Spanish element names. Individual spellings are listed here so the choices are explicit, including zinc and tungsteno.

English | Spanish
--- | ---
Hydrogen | Hidrógeno
Helium | Helio
Lithium | Litio
Beryllium | Berilio
Boron | Boro
Carbon | Carbono
Nitrogen | Nitrógeno
Oxygen | Oxígeno
Fluorine | Flúor
Neon | Neón
Sodium | Sodio
Magnesium | Magnesio
Aluminum | Aluminio
Silicon | Silicio
Phosphorus | Fósforo
Sulfur | Azufre
Chlorine | Cloro
Argon | Argón
Potassium | Potasio
Calcium | Calcio
Scandium | Escandio
Titanium | Titanio
Vanadium | Vanadio
Chromium | Cromo
Manganese | Manganeso
Iron | Hierro
Cobalt | Cobalto
Nickel | Níquel
Copper | Cobre
Zinc | Zinc
Gallium | Galio
Germanium | Germanio
Arsenic | Arsénico
Selenium | Selenio
Bromine | Bromo
Krypton | Kriptón
Rubidium | Rubidio
Strontium | Estroncio
Yttrium | Itrio
Zirconium | Zirconio
Niobium | Niobio
Molybdenum | Molibdeno
Technetium | Tecnecio
Ruthenium | Rutenio
Rhodium | Rodio
Palladium | Paladio
Silver | Plata
Cadmium | Cadmio
Indium | Indio
Tin | Estaño
Antimony | Antimonio
Tellurium | Telurio
Iodine | Yodo
Xenon | Xenón
Cesium | Cesio
Barium | Bario
Lanthanum | Lantano
Cerium | Cerio
Praseodymium | Praseodimio
Neodymium | Neodimio
Promethium | Prometio
Samarium | Samario
Europium | Europio
Gadolinium | Gadolinio
Terbium | Terbio
Dysprosium | Disprosio
Holmium | Holmio
Erbium | Erbio
Thulium | Tulio
Ytterbium | Iterbio
Lutetium | Lutecio
Hafnium | Hafnio
Tantalum | Tantalio
Tungsten | Tungsteno
Rhenium | Renio
Osmium | Osmio
Iridium | Iridio
Platinum | Platino
Gold | Oro
Mercury | Mercurio
Thallium | Talio
Lead | Plomo
Bismuth | Bismuto
Polonium | Polonio
Astatine | Astato
Radon | Radón
Francium | Francio
Radium | Radio
Actinium | Actinio
Thorium | Torio
Protactinium | Protactinio
Uranium | Uranio
Neptunium | Neptunio
Plutonium | Plutonio
Americium | Americio
Curium | Curio
Berkelium | Berkelio
Californium | Californio
Einsteinium | Einsteinio
Fermium | Fermio
Mendelevium | Mendelevio
Nobelium | Nobelio
Lawrencium | Lawrencio
Rutherfordium | Rutherfordio
Dubnium | Dubnio
Seaborgium | Seaborgio
Bohrium | Bohrio
Hassium | Hassio
Meitnerium | Meitnerio
Darmstadtium | Darmstatio
Roentgenium | Roentgenio
Copernicium | Copernicio
Nihonium | Nihonio
Flerovium | Flerovio
Moscovium | Moscovio
Livermorium | Livermorio
Tennessine | Teneso
Oganesson | Oganesón

## Deliberately incorrect naming choices

Metal-name distractors are intentionally invalid names ending in `uro`: litiouro, sodiouro, potasiouro, rubidiouro, cesiouro, magnesiouro, calciouro, estronciouro, bariouro, aluminiouro. Negative-ion distractors deliberately keep `ion de` plus the element name instead of the correct anion name. These are wrong answer choices, never glossary recommendations.

Chemical formulas, symbols, numerical charges, state markers, units, keyboard key names and proper source titles retain their original notation. `picometers`, `kilojoules`, `mol` and `electron volts` remain unit names; prose uses `por mol`.

## Solutions Lab (1.0.0)

English | Spanish
--- | ---
volumetric flask | matraz aforado
fill line | línea de aforo
meniscus | menisco
balance | balanza
volumetric pipet | pipeta volumétrica
graduated cylinder | probeta graduada
wash bottle | piseta
seed crystal | cristal semilla
unsaturated solution | solución insaturada
supersaturated solution | solución sobresaturada
strong electrolyte | electrolito fuerte
nonelectrolyte | no electrolito
aliquot | alícuota
tare (verb) | tarar
sucrose | sacarosa
copper(II) sulfate pentahydrate | sulfato de cobre(II) pentahidratado

Existing choices retained: solution / solución, solute / soluto, solvent / disolvente,
stock solution / solución concentrada, beaker / vaso de precipitados,
weigh boat / navecilla de pesaje, saturated solution / solución saturada.

## Equilibrium Constant Lab (1.0.0)

Mexican Spanish activity terminology. Existing glossary terms are repeated here to make the activity vocabulary reviewable.

| English | Mexican Spanish |
| --- | --- |
| equilibrium constant | constante de equilibrio |
| reaction quotient (Q) | cociente de reacción (Q) |
| ICE table (initial, change, equilibrium) | tabla ICE (inicial, cambio, equilibrio) |
| RICE table | tabla RICE |
| solubility product (Ksp) | producto de solubilidad (Ksp) |
| molar solubility | solubilidad molar |
| common-ion effect | efecto del ion común |
| common ion | ion común |
| shift right | desplazamiento a la derecha |
| shift left | desplazamiento a la izquierda |
| products favored | se favorecen los productos |
| reactants favored | se favorecen los reactivos |
| forward reaction | reacción directa |
| reverse reaction | reacción inversa |
| K magnitude | magnitud de K |
| small-x shortcut | aproximación de x pequeña |
| 5% check | verificación del 5% |
| reaction extent | extensión de reacción |
| bisection | bisección |
| formula unit | unidad fórmula |
| partial pressure | presión parcial |
| net coefficient | coeficiente neto |
| target reaction | reacción objetivo |
| logarithmic scale | escala logarítmica |
| solid: ignore | sólido: se omite |
| partial particles | partículas parciales |
| relaxation clock | reloj de relajación |
| transformed constant | constante transformada |
| molarity | molaridad |
| exothermic | exotérmica |

### Equilibrium Constant Lab Style Kit review (1.0.1)

Reviewed against ZornScience Style Kit v1.8, sections 1, 4, 5, 6 and 7. Reaction rates use velocidad, as required by section 6.

| English | Mexican Spanish |
| --- | --- |
| forward reaction rate | velocidad de reacción directa |
| reverse reaction rate | velocidad de reacción inversa |
| stress | perturbación |

### Equilibrium Constant Lab algebra and notation fixes (1.0.1)

| English | Mexican Spanish |
| --- | --- |
| linear expression | expresión lineal |
| constant term | término constante |
| coefficient of x | coeficiente de x |
| solve for x | resolución de x |
| square-root step | paso de la raíz cuadrada |
| scientific notation | notación científica |
| solid line | línea continua |
| dashed line | línea discontinua |

Action labels use Verificar x. The equilibrium table keeps the lesson letters I, C, E and, for Chemistry, R. Formulas, numerical values, x, s, and state symbols remain unchanged.


### Equilibrium Constant Lab bench (1.1.0)

Recipiente de reacción and balanza were already in the glossary. Pausar keeps the Style Kit action label for Pause; Reanudar is used for the button that starts the motion again, since Iniciar already means Run in this lab. Velocidad keeps the Style Kit section 6 rule for reaction rates.

| English | Mexican Spanish |
| --- | --- |
| Reaction vessel | Recipiente de reacción |
| sealed reaction vessel | recipiente de reacción sellado |
| excess solid | sólido en exceso |
| Q vs K balance | balanza Q contra K |
| The balance tips toward the side the reaction shifts to. | La balanza se inclina hacia el lado al que se desplaza la reacción. |
| Pause motion / Play motion | Pausar movimiento / Reanudar movimiento |
| 1 particle = {unit} | 1 partícula = {unit} |
| fewer than 1 particle | menos de 1 partícula |
| Forward and reverse reactions continue at equal rates. | Las reacciones directa e inversa continúan con la misma velocidad. |
| Ready. Press Run. | Listo. Presiona Iniciar. |
| Step {s} of 80 | Paso {s} de 80 |

### Reaction Energy Lab (1.0.0)

Style Kit 1.6, sections 1, 4, 5, 6 and 7. These activity terms include the required lesson vocabulary and the new control and feedback terms. The AP label is diagrama de energía; Chemistry uses diagrama de energía potencial.

| English | Mexican Spanish |
| --- | --- |
| Reaction Energy Lab | Laboratorio virtual de energía de reacción |
| thermoneutral | termoneutro |
| read and sketch | lectura y construcción del diagrama |
| peak | pico |
| reactant PE | energía potencial de los reactivos |
| product PE | energía potencial de los productos |
| surroundings thermometer | termómetro de los alrededores |
| energy flow | flujo de energía |
| instant cold pack | compresa fría instantánea |
| frost | escarcha |
| phase endpoint | extremo de fase |
| start phase / end phase | fase inicial / fase final |
| heating and cooling curves | curvas de calentamiento y enfriamiento |
| sloped segment / flat segment | tramo inclinado / tramo plano |
| heat of fusion / heat of vaporization | calor de fusión / calor de vaporización |
| two-phase segments | tramos con dos fases |
| particle spacing | separación de las partículas |
| segment calculator | calculadora de tramos |
| elapsed time | tiempo transcurrido |
| bond tallies | conteo de enlaces |
| bonds broken / bonds formed | enlaces rotos / enlaces formados |
| lone pairs | pares libres |
| unknown formation enthalpy | entalpía de formación desconocida |
| formation heat, Chemistry | calor de formación |
| formation enthalpy, AP | entalpía de formación |
| standard state | estado estándar |
| running sum | suma acumulada |
| scaled reaction enthalpy | entalpía de reacción escalada |
| canceled species | especies canceladas |
| net reaction | reacción neta |
| multiplier | multiplicador |
| reverse a step | invertir un paso |
| graphite / diamond | grafito / diamante |

Action labels: Check = Comprobar; Start process = Iniciar proceso; Play = Iniciar; Pause = Pausar; Reset = Reiniciar. Equations, state symbols, units and decimal points are preserved.

### Free Energy Lab (1.0.0)

Reviewed against ZornScience Style Kit sections 1, 4, 5, 6 and 7. The supplied glossary terms remain entropía, microestado, energía libre de Gibbs, favorabilidad termodinámica, control cinético, control termodinámico, reacción acoplada, energía de activación, estado estándar and kelvin. Espontáneo appears only where English says spontaneous. Reaction rate uses velocidad de reacción; particle speed uses rapidez.

The following activity-specific choices are newly recorded here:

| English | Mexican Spanish |
| --- | --- |
| crossover temperature | temperatura de cruce |
| common intermediate | intermediario común |
| entropy-driven | impulsada por la entropía |
| enthalpy-driven | impulsada por la entalpía |
| ion-dipole attractions | atracciones ion-dipolo |
| hydration | hidratación |
| accessible microstates | microestados accesibles |
| matter becomes more dispersed | la materia se dispersa más |
| matter becomes less dispersed | la materia se dispersa menos |
| ordering of water | ordenamiento del agua |
| fixed lattice | red fija |
| mobile neighbors | partículas vecinas móviles |
| activation barrier | barrera de activación |
| observed reaction rate | velocidad de reacción observada |
| Gibbs free energy of formation | energía libre de Gibbs de formación |
| four-case sign grid | cuadro de los cuatro casos de signos |
| coupled-reaction partner | reacción para acoplar |
| Maxwell-Boltzmann style curves | curvas de tipo Maxwell-Boltzmann |

The activity title is Laboratorio virtual de entropía y energía libre. Section titles are noun phrases; buttons remain actions. Decimal points, formulas, charges, units and state symbols are preserved. All feedback and complete sentence templates are in `free-energy-lab/data.js`.

### Free Energy Lab bench (1.1.0)

Red fija, favorecida and espontánea were already in use in this lab. Fusión and ebullición name the phase changes; se funde and hierve are the verbs. Verificar keeps this lab's Check label.

| English | Mexican Spanish |
| --- | --- |
| Phase chamber: water at 1 atm | Cámara de fases: agua a 1 atm |
| Chamber temperature (K) | Temperatura de la cámara (K) |
| Entropy (relative, schematic) | Entropía (relativa, esquemática) |
| Melts at 273 K and boils at 373 K at 1 atm. | A 1 atm, se funde a 273 K y hierve a 373 K. |
| molecules vibrate in a fixed lattice | las moléculas vibran en una red fija |
| molecules slide past their neighbors | las moléculas se deslizan entre sus vecinas |
| melting / boiling | fusión / ebullición |
| Favored / Not favored (zone labels) | Favorecida / No favorecida |
| Spontaneous / Nonspontaneous (zone labels) | Espontánea / No espontánea |
| Linking ΔG° and K | Relación entre ΔG° y K |
| Standard free energy | Energía libre estándar |
| Equilibrium mixture | Mezcla en equilibrio |
| Squares / Diamonds | Cuadrados / Rombos |
| Pause motion / Play motion | Pausar movimiento / Reanudar movimiento |

### Reaction Energy Lab (1.0.1)

| English | Mexican Spanish |
| --- | --- |
| Your prediction | Tu predicción |
| Process running | Proceso en curso |
| Your prediction matched. | Tu predicción coincidió. |
| Your prediction did not match. | Tu predicción no coincidió. |
| not yet | todavía no |
| Show answer | Mostrar respuesta |
| Row correct. | Fila correcta. |
| Row incorrect. | Fila incorrecta. |
| Complete water curve (1.00 g) | Curva completa del agua (1.00 g) |
| Lone pairs: Cl has 3 pairs. | Pares libres: Cl tiene 3 pares. |
| Lone pairs: O has 2 pairs. | Pares libres: O tiene 2 pares. |
| Lone pairs: N in NH₃ has 1 pair. | Pares libres: N en NH₃ tiene 1 par. |


### Reaction Energy Lab bench (1.1.0)

Matraz, parrilla, complejo activado, avance de la reacción, enlaces rotos and enlaces formados were already in the glossary or this lab. Iniciar keeps the lab's Play label.

| English | Mexican Spanish |
| --- | --- |
| Reaction pathway | Camino de reacción |
| Run reaction | Iniciar reacción |
| Reaction progress (%) | Avance de la reacción (%) |
| Climbing the barrier | Subida de la barrera |
| Downhill: new bonds form. | Bajada: se forman enlaces nuevos. |
| Bonds breaking and forming | Enlaces que se rompen y se forman |
| Break bonds / Form bonds | Romper enlaces / Formar enlaces |
| Separate atoms | Átomos separados |
| Energy absorbed breaking bonds | Energía absorbida al romper enlaces |
| Energy released forming bonds | Energía liberada al formar enlaces |
| Flask and thermometer | Matraz y termómetro |
| Ice melting / Water boiling | Hielo que se funde / Agua en ebullición |
| Water freezing / Steam condensing | Agua que se congela / Vapor de agua que se condensa |
| Hot plate: adding 500 J/s | Parrilla: agrega 500 J/s |
| Cold plate: removing 500 J/s | Placa de enfriamiento: retira 500 J/s |

## Gas lab check pilot (gas-lab 1.2.0)

| English | Mexican Spanish | Use |
| --- | --- | --- |
| Lab check | Comprobación del laboratorio | Optional five-question section, distinct from Investigaciones. |
| Question {current} of {total} | Pregunta {current} de {total} | Full progress template. |
| {score} of {total} right on the first try. | {score} de {total} correctas al primer intento. | Completion score, with decimal points unchanged in numeric choices. |
| Correct answer | Respuesta correcta | Visible marker after a correct answer or Show me. |
| Answer shown. {explanation} | Respuesta mostrada. {explanation} | Full feedback template. |
| Try again. | Inténtalo de nuevo. | Used within the full feedback template. |
| Light and heavy particles | Partículas ligeras y pesadas | Question title, noun phrase. |
| Share the pressure | Presión compartida | Question title, noun phrase. |
| When helium is not ideal | Helio no ideal | Question title, noun phrase. |
| speed ratio / mass ratio | razón de rapideces / razón de masas | Kinetic energy explanation. |
| free space | espacio libre | Real-gas explanation. |
| own volume | volumen propio | Volume occupied by the atoms. |

Other pilot text reuses existing terms, including rapidez promedio, energía cinética promedio, fracción molar, presión parcial, línea discontinua, código de finalización, Preparar el laboratorio, Muéstrame, and Empezar de nuevo.

## Leaf Disk Lab

Mexican Spanish, tú, decimal points and unchanged units. The lesson title and the /es/ lesson twin await the teacher's verification.

| English | Mexican Spanish | Review |
| --- | --- | --- |
| Leaf Disk Lab | Laboratorio de discos de hoja | needs review |
| Biology | Biología | |
| Rates of Photosynthesis | Velocidad de la fotosíntesis | the live lesson title and the Style Kit |
| floating leaf disk assay | ensayo de flotación de discos de hoja | needs review |
| leaf disk | disco de hoja | |
| spinach | espinaca | |
| photosynthesis | fotosíntesis | |
| respiration | respiración | |
| net photosynthesis | fotosíntesis neta | |
| oxygen | oxígeno | |
| carbon dioxide | dióxido de carbono | |
| air spaces | espacios de aire | needs review, simplified for grade 9 |
| leaf disk cutaway | corte de un disco de hoja | needs review |
| sodium bicarbonate | bicarbonato de sodio | |
| light color | color de la luz | |
| light brightness | intensidad de la luz | |
| lamp distance | distancia de la lámpara | |
| enzymes | enzimas | |
| minutes until 5 of 10 disks float | minutos hasta que floten 5 de los 10 discos | |
| Claim, Evidence, Reasoning | Afirmación, evidencia y razonamiento | needs review, classroom framework |
| kept the same | sin cambios | |
| illustrative teaching model | modelo ilustrativo para la enseñanza | |

Fixed words retain Instrucciones, Compartir, Laboratorio virtual, tabla de datos,
vaso de precipitados, jeringa, ensayo and Ritmo de reproducción. Each explanatory
sentence is translated as one template in leaf-disk-lab/data.js.

## Feed the Yeast: Fermentation and Energy (yeast-fermentation-lab 1.1.2, pending proofreading)

Mexican Spanish, tú, decimal points and unchanged units and formulas (CO₂, ATP). All of this lab's Spanish waits for a proofread before `spanishReady` is turned on; until then the lab opens in English. Reviewers can see it with `?lang=es&preview=1`.

| English | Mexican Spanish | Review |
| --- | --- | --- |
| Feed the Yeast: Fermentation and Energy | Alimenta a la levadura: fermentación y energía | needs review |
| yeast | levadura | |
| fermentation | fermentación | |
| cellular respiration | respiración celular | |
| carbon dioxide | dióxido de carbono | |
| ethanol | etanol | |
| glucose | glucosa | |
| fructose | fructosa | |
| table sugar (sucrose) | azúcar de mesa (sacarosa) | |
| artificial sweetener | edulcorante artificial | needs review (endulzante is also common in Mexico) |
| starch | almidón | |
| invertase | invertasa | |
| transport protein | proteína de transporte | |
| mitochondrion | mitocondria | |
| vacuole | vacuola | |
| cell wall, membrane | pared celular, membrana | |
| fair test | prueba justa | needs review |
| control (bottle) | control | |
| trial, average | ensayo, promedio | |
| levels off | se nivela | needs review |
| balloon, tape measure | globo, cinta | |
| water bath | baño de agua | |
| lab partner | compañero de laboratorio | needs review (gender-neutral option) |
| setup | montaje | needs review |
| Hook, Zoom, Check (progress steps) | Inicio, Célula, Repaso | needs review |
| conclusion sentence starters | inicios de oraciones para tus conclusiones | needs review |

## Population Sampling Lab

Mexican Spanish, tú, decimal points unchanged. Previously approved equivalents are reused where recorded above. New classroom terms and provisional titles await review.

| English | Mexican Spanish | Review |
| --- | --- | --- |
| Population Sampling Lab | Laboratorio de muestreo de poblaciones | needs review |
| Population Sampling | Muestreo de poblaciones | the live lesson title |
| quadrat | cuadrante | Style Kit section 6 |
| grid square | cuadro | Style Kit section 6 |
| mark and recapture | captura y recaptura | needs review |
| sample | muestra | reused, earlier sample terms |
| population | población | needs review |
| estimate | estimación | reused, earlier extrapolation / estimate entry |
| density | densidad | reused, earlier dimensional-analysis terms |
| random | al azar | reused, earlier unknown-selection wording |
| bias | sesgo | needs review |
| percent error | error porcentual | Style Kit section 6 |
| net | red | needs review |
| recapture | recaptura | needs review |
| marks wear off | las marcas se borran | needs review |
| marked fish avoid the net | los peces marcados evitan la red | needs review |
| quadrat samples | muestras de cuadrantes | needs review |
| sampling bias | sesgo de muestreo | needs review |
| meadow | pradera | Style Kit glossary |
| pond | estanque | needs review |
| spread of estimates | dispersión de las estimaciones | needs review |
| Data for your worksheet | Datos para tu hoja de trabajo | needs review |
| Answer these in your document | Responde estas preguntas en tu documento | needs review |
| ladybug | catarina | needs review |
| sea star | estrella de mar | needs review |
| sand dollar | dólar de arena | needs review |
| sampling plot | parcela de muestreo | needs review |

## Mitosis Detective (mitosis-lab 1.1.4)

Mexican Spanish, tú, decimal points unchanged. Published December 5, 2026 (mitosis-lab 1.1.0): `FLAGS.spanishToggle` is on. The strings were checked against the Style Kit and Mexican sources (UNAM CCH mitosis practice and guides on the apical meristem of onion root, cofia, placa celular and the five phases; Universidad de Granada and UNAM biology notes). No wording changed. No native speaker has read them.

| English | Mexican Spanish | Review |
| --- | --- | --- |
| Mitosis Detective: Inside an Onion Root Tip | Detective de la mitosis: dentro de la punta de una raíz de cebolla | checked Dec 5, 2026 |
| interphase, prophase, metaphase, anaphase, telophase | interfase, profase, metafase, anafase, telofase | checked Dec 5, 2026 |
| root cap | cofia | checked Dec 5, 2026 |
| meristem | meristemo | checked Dec 5, 2026 |
| elongation zone, mature zone | zona de elongación, zona de maduración | checked Dec 5, 2026 |
| root hairs | pelos radiculares | checked Dec 5, 2026 |
| sister chromatids | cromátidas hermanas | checked Dec 5, 2026 |
| cell plate | placa celular | checked Dec 5, 2026 |
| cell cycle | ciclo celular | checked Dec 5, 2026 |
| low power, high power | bajo aumento, alto aumento | checked Dec 5, 2026 |
| fine focus, auto focus | enfoque fino, enfoque automático | checked Dec 5, 2026 |
| objective lens | lente objetivo | checked Dec 5, 2026 |
| slide (move the slide) | portaobjetos | checked Dec 5, 2026 |
| field (field of view) | campo | checked Dec 5, 2026 |
| counting ring | anillo de conteo | checked Dec 5, 2026 |
| tally | conteo | checked Dec 5, 2026 |
| time card | tarjeta de tiempo | checked Dec 5, 2026 |
| sentence starter | inicio de oración | checked Dec 5, 2026 |
| Biology lessons (lesson link placeholder, shared with other Biology labs) | Lecciones de Biología | checked Dec 5, 2026 |

## Atwood Machine lab check (atwood-machine 1.2.4)

The shared Lab check labels are the Gas lab pilot's (Comprobación del laboratorio, Preparar el laboratorio, Comprobar, Muéstrame, Empezar de nuevo, Código de finalización). Readout and button names follow the lab: fuerza neta (NET DRIVING FORCE), tensión de la cuerda, portapesas, Pasar 25 g →, Masas iguales, Soltar las masas, Recorrido completo, Flechas de gravedad y tensión, n/d.

| English | Mexican Spanish | Use |
| --- | --- | --- |
| Double the difference | El doble de diferencia | Question title, noun phrase. |
| Add mass to both sides | Más masa en los dos lados | Question title, noun phrase. |
| Tension in the string | La tensión de la cuerda | Question title. |
| Time the fall | Mide el tiempo de la caída | Question title. |
| light hanger / heavy hanger | portapesas ligero / portapesas pesado | The two hangers in questions 3 and 4. |
| (the hanger) speeds up | (el portapesas) aumenta su rapidez | Uses rapidez, as in the SPEED readout. |
| readout (the tension readout) | lectura (la lectura de la tensión) | A number the lab shows. |
| statement (Which statement matches the lab?) | enunciado | Choice wording. |
| fall freely | caer libremente | Free-fall distractor. |
| What does the acceleration read now? | ¿Qué indica ahora la aceleración? | Same verb (indicar) as the Gas lab check. |

## Osmosis Lab

Mexican Spanish, tú, decimal points and unchanged units. All strings are in osmosis-lab/data.js. Not yet proofread: the page has no language toggle until it is (SPANISH_READY in data.js).

| English | Mexican Spanish | Review |
| --- | --- | --- |
| Osmosis: Potato Cores in Sucrose Solutions | Ósmosis: cilindros de papa en soluciones de sacarosa | needs review |
| potato core | cilindro de papa | needs review |
| sucrose | sacarosa | |
| osmosis | ósmosis | |
| isotonic / hypotonic / hypertonic | isotónica / hipotónica / hipertónica (agrees with solución) | |
| isotonic point | punto isotónico | |
| cell membrane | membrana celular | |
| blot dry | secar (con la toalla de papel) | needs review |
| paper towel | toalla de papel | |
| balance | balanza | |
| beaker | vaso de precipitados (vaso for short) | |
| starting mass / final mass | masa inicial / masa final | |
| percent change | cambio porcentual | |
| best-fit line | línea de mejor ajuste | |
| tray | charola | needs review |
| raisin / pickle / brine | pasa / pepinillo / salmuera | |
| Fast-forward 24 hours | Adelantar 24 horas | needs review |
| Cell transport (landing page topic) | Transporte celular | needs review |
| Biology lessons (placeholder lesson link) | Lecciones de Biología | needs review |


## Genetics Lab: Crossing Fruit Flies

Mexican Spanish, tú. All strings are in fruit-fly-genetics-lab/data.js (one I18N object, en and es keyed by id). Not yet proofread: no language toggle, no Spanish hreflang, and "(en inglés)" on the landing page until SPANISH_PUBLISHED in data.js is true. Allele letters (N, n, R, r), genotypes and ratios stay unchanged.

| English | Mexican Spanish | Review |
| --- | --- | --- |
| Genetics Lab: Crossing Fruit Flies | Laboratorio de genética: cruzas de moscas de la fruta | needs review |
| fruit fly | mosca de la fruta | |
| cross / test cross | cruza / cruza de prueba (cruza as in the pea plant cross above) | needs review |
| parent | progenitor | needs review |
| offspring | descendientes | needs review |
| raise offspring | obtener descendientes | needs review |
| allele / gamete | alelo / gameto | |
| dominant / recessive | dominante / recesivo | |
| genotype / phenotype | genotipo / fenotipo | |
| homozygous / heterozygous | homocigoto / heterocigoto (homocigota / heterocigota for a mosca) | needs review |
| true-breeding | de línea pura | needs review |
| normal wings / vestigial wings | alas normales / alas vestigiales | |
| red eyes / sepia eyes | ojos rojos / ojos sepia | |
| Punnett square | cuadro de Punnett | |
| vial | frasco | needs review |
| allele tile / gamete tile | ficha de alelo / ficha de gameto | needs review |
| percentage points | puntos porcentuales | |
| Copy my data | Copiar mis datos | |
| conclusion sentence starters | inicios de oraciones para tus conclusiones | needs review |
| Genetics (landing page topic) | Genética | |

## Simple Pendulum lab check (pendulum-lab 1.3.0)

The shared Lab check labels are the Gas lab pilot's. Readout and control names follow the lab: periodo del modelo (MODEL PERIOD), periodo para ángulos pequeños (SMALL-ANGLE PERIOD), rapidez de la esfera (BOB SPEED), ángulo actual, ángulo de liberación, gravedad, Luna, Avanzar (the Step +0.05 s button), energía total, la parte más baja, puntos de retorno, control deslizante. KE and PE are written EC and EP.

| English | Mexican Spanish | Use |
| --- | --- | --- |
| Four times the length | Cuatro veces la longitud | Question title. |
| A heavier bob | Una esfera más pesada | Question title. |
| Take it to the Moon | Llévalo a la Luna | Question title. |
| A big release angle | Un ángulo de liberación grande | Question title. |
| Speed at the bottom | Rapidez en la parte más baja | Question title. |
| swing (one swing, the swing gets slower) | oscilación | As in the lab's oscillation counter. |
| drop height / the bob drops | altura de caída / la esfera baja | Question 5. |
| {start} s becomes {right} s | {start} s se convierte en {right} s | Explanations. |
| About {percent}% longer / shorter | Aproximadamente {percent}% más largo / más corto | Question 4 choices. |
| a weaker pull back toward the bottom | jala la esfera con menos fuerza de regreso hacia la parte más baja | Moon feedback. |
| inertia | inercia | Question 2 feedback and explanation. |
| the force of gravity | la fuerza de gravedad | Question 2 explanation. |
| gravity pulls (on the bob) | la gravedad jala | Question 2 feedback; jalar as elsewhere in the glossary. |
| release point / release height | punto de liberación / altura de liberación | Question 2 explanation and question 5 feedback. |
| stores (energy) | almacena | Question 2 feedback and explanation. |
| weaker (gravity) | más débil | Questions 3 and 4; the Moon is 6.06 veces más débil. |
| square root (of the length) | raíz cuadrada | Question 1 explanation. |
| arc (of the swing) | arco | Question 5 feedback. |
| string (open question) | cuerda | The check says cuerda, but the lab's own text says hilo. Both are in the glossary (string, rope | hilo, cuerda). Pick one at the Spanish proofread. |

## Hooke's Law lab check (hookes-law-lab 1.3.0)

The shared Lab check labels are the Gas lab pilot's. Control and readout names follow the lab: resorte, Resorte A, Resorte C (rígido), constante del resorte, portapesas, pesas ranuradas, elongación en equilibrio, periodo medido, desplazamiento al soltar, Jalar y soltar, Mostrar fuerzas, fuerza del resorte, fuerza neta, peso. Question 3's title reuses the Investigate option Masa y periodo.

| English | Mexican Spanish | Use |
| --- | --- | --- |
| A stiffer spring | Un resorte más rígido | Question title. |
| Double the weight | El doble de peso | Question title. |
| A bigger pull | Un jalón más grande | Question title; jalón as in the lab's "pull (noun)". |
| Net force on the mass | Fuerza neta sobre la masa | Question title. |
| stretch (noun) / it stretches | estiramiento / se estira | Hooke's law explanation; the readout itself is elongación. |
| bounce (each bounce, bounce faster) | rebote / rebotar | Period distractors. |
| the down arrow key | la tecla de flecha hacia abajo | Question 5. |
| the force description | la descripción de las fuerzas | The Show forces sentence under the apparatus. |
| The period grows by √2. | El periodo aumenta √2 veces. | Amplitude distractor. |


## Collision Carts lab check (collision-carts 1.2.0)

The shared Lab check labels are the Gas lab pilot's. Readout and control names follow the lab: Velocidad del carrito A, Cantidad de movimiento total, Energía cinética, parachoques magnéticos, almohadillas de velcro, colisión elástica, energía interna. The lab already says cantidad de movimiento (not momento) for momentum and colisión (not choque) for collision, so the lab check does too.

| English | Mexican Spanish | Use |
| --- | --- | --- |
| Equal masses, one at rest | Masas iguales, uno en reposo | Question title; as in the Try a setup menu. |
| Carts that stick | Carritos que se pegan | Question title. |
| Heavy cart meets light cart | Un carrito pesado choca con uno ligero | Question title; the Try a setup option. |
| Head-on, equal and opposite | De frente, velocidades iguales y opuestas | Question title. |
| Predict, then launch | Predice y luego lanza | Question title. |
| the Cart B velocity readout | la lectura Velocidad del carrito B | Questions 1 and 3; the readout's own name follows "lectura". |
| the hit (the moment of impact) | el golpe | Question 1 feedback. |
| kilograms (as a count of mass moving) | kilogramos | Question 5 feedback. |
| shoots ahead | sale disparado | Question 3 explanation. |
| stuck carts / the carts stick | carritos pegados / los carritos se pegan | Questions 2, 4 and 5. |
| plain average | promedio simple | Question 5 feedback. |

## Inclined Plane & Friction lab check (inclined-plane 1.2.6)

The shared Lab check labels are the Gas lab pilot's. Names follow the lab: rampa, Ángulo de la rampa, Bloque + masa agregada, Superficie de contacto, Fieltro sobre madera, Cámara lenta, flecha de fricción, fricción estática, fricción cinética, fuerza normal, peso, ángulo crítico, Explora la física. The lab already says rapidez for speed, and the lab check does too.

| English | Mexican Spanish | Use |
| --- | --- | --- |
| Tilt the ramp | Inclina la rampa | Question title. |
| Friction at rest | Fricción en reposo | Question title. |
| Change the surface | Cambia la superficie | Question title. |
| Add mass to a sliding block | Agrega masa a un bloque que se desliza | Question title. |
| Find the friction coefficient | Encuentra el coeficiente de fricción | Question title; coeficiente as in the lab's note. |
| the downhill part of the weight | la parte del peso cuesta abajo | Feedback and explanations; the lab's "cuesta abajo". |
| the most static friction can supply | el máximo que puede dar la fricción estática | Questions 2 and 3. |
| grips (felt grips better) | agarra | Question 3 explanation. |
| slides, slips (the first slip) | se desliza (el primer deslizamiento) | Questions 3 and 5; slip is deslizarse as in the lab's instructions. |
| the arrow labeled N | la flecha con la etiqueta N | Question 1 feedback. |
| pulls back on the block | jala el bloque hacia atrás | Question 4 feedback. |
| the masses cancel | las masas se cancelan | Questions 4 and 5. |
| your calculator is set to degrees | tu calculadora esté en grados | Question 5 feedback. |

## Projectile Motion Vector Lab check (projectile-lab 1.2.0)

The shared Lab check labels are the Gas lab pilot's. Readout and control names follow the lab: Tiempo (the Time slider, "el control deslizante Tiempo"), Altura, y, Rapidez, |v|, Resultados del vuelo, Tiempo en el aire, Distancia horizontal (alcance) (written "el alcance" in sentences), Pausa en el punto más alto and Lanzar. Speed is "rapidez" and velocity is "velocidad", kept separate; vx and vy are feminine in sentences (la velocidad horizontal); the ball is "el proyectil" and the ledge is "la cornisa".

| English | Mexican Spanish | Use |
| --- | --- | --- |
| Sideways velocity | Velocidad horizontal | Question 1 title. |
| Height at the top | Altura en el punto más alto | Question 2 title. |
| Two angles, one range | Dos ángulos, el mismo alcance | Question 3 title. |
| Faster launch, same fall | Lanzamiento más rápido, misma caída | Question 4 title. |
| Predict, then launch | Predice y luego lanza | Question 5 title; as in the Collision Carts check. |
| the Time slider | el control deslizante Tiempo | Question 1; the slider's own label is Tiempo. |
| the vx readout | la lectura de vx | Question 1; the readout's own name follows "lectura de". |
| the Speed readout | la lectura Rapidez, \|v\| | Questions 1 and 5 feedback. |
| the sideways part / the vertical part | la parte horizontal / la parte vertical | Feedback for questions 1 and 5. |
| the launch components under the sliders | las componentes del lanzamiento debajo de los controles deslizantes | Question 1 feedback. |
| stops rising / rises above the ledge | deja de subir / sube por encima de la cornisa | Question 2 explanation. |
| fall time | tiempo de caída | Question 5. |
| flies for / stays up for | vuela / se queda en el aire | Question 3 explanation. |
| Both land {right} m away. | Los dos caen a {right} m de distancia. | Question 3 explanation. |

## Snell's Law lab check (snells-law-lab 1.2.0)

The shared Lab check labels are the Gas lab pilot's. Readout and control names follow the lab: la lectura Refracción θ₂, la lectura Ángulo crítico, el menú Bloque óptico, el menú Medio que lo rodea, Vidrio, Aire, Agua, Diamante, bloque semicircular. Glass is "vidrio" (not "cristal"), the sine is "seno" (written "sen" in formulas, as in sen θc = n₂ / n₁). Not yet proofread by a native speaker.

| English | Mexican Spanish | Use |
| --- | --- | --- |
| Air into glass | Del aire al vidrio | Question 1 title. |
| Diamond bends the most | El diamante desvía más | Question 2 title. |
| Matching indices | Índices iguales | Question 3 title. |
| Critical angle, glass to air | Ángulo crítico, del vidrio al aire | Question 4 title. |
| Glass in water | Vidrio en agua | Question 5 title. |
| the Refraction θ₂ readout | la lectura Refracción θ₂ | Questions 1, 2, 3 and 5. |
| the Critical angle readout | la lectura Ángulo crítico | Question 4. |
| the dashed normal | la normal discontinua | Question 1 feedback. |
| bends toward / away from the normal | se desvía hacia / lejos de la normal | Explanations. |
| inverse sine / inverse tangent | seno inverso / tangente inversa | Question 4 feedback. |
| surroundings | lo que lo rodea | Question 3. |

## Standing Waves lab check (standing-waves-lab 1.2.3)

The shared Lab check labels are the Gas lab pilot's. Readout and control names follow the lab: la lectura FUNDAMENTAL f₁, la lectura RAPIDEZ DE LA ONDA, Medición de la cuerda, Colocar los cursores en nodos adyacentes, Marcar nodos y antinodos, armónico, masa colgante, cuerda media y cuerda pesada. Loops are "segmentos" and wave speed is "rapidez de la onda". Not yet proofread by a native speaker.

| English | Mexican Spanish | Use |
| --- | --- | --- |
| Three loops | Tres segmentos | Question 1 title. |
| Wavelength from the nodes | Longitud de onda a partir de los nodos | Question 2 title. |
| The same speed | La misma rapidez | Question 3 title. |
| More tension | Más tensión | Question 4 title. |
| A heavier cord | Una cuerda más pesada | Question 5 title. |
| the generator frequency | la frecuencia del generador | Questions 1 and 3. |
| neighboring nodes | nodos vecinos | Question 2 (the lab says "nodos adyacentes" for the button and "nodos adyacentes" in its readout). |
| half a wavelength | media longitud de onda | Question 2. |
| a factor of √2 | un factor de √2 | Question 4 explanation. |
| harder to move | cuesta más mover | Question 5 feedback. |

## BTB Carbon Cycle Lab (btb-carbon-cycle-lab 1.0.4)

Strings in `btb-carbon-cycle-lab/data.js`.

Sources compared: Mexican secondary and preparatoria Biology and chemistry textbooks, SEP and UNAM Biology materials, Khan Academy Spanish, and university lab glossaries. Most agree on "azul de bromotimol", with "AZB" less common but used in lab guides; the page spells the name out in the title and intro and uses AZB afterward.

English | Mexican Spanish
--- | ---
bromothymol blue (BTB) | azul de bromotimol (AZB)
indicator | indicador
control tube | tubo de control
aluminum foil (wrapped in foil) | papel aluminio (envuelto en papel aluminio)
spinach strip | tira de espinaca
straw | popote
flask | matraz
rack | gradilla
breath (blowing through a straw) | soplido
pattern aid | patrones para distinguir colores
time-lapse | avance en el tiempo
yellow-green / blue-green | verde amarillento / azul verdoso

## Natural Selection Lab

Mexican Spanish, tú, decimal points retained. Terms without an earlier approved
entry remain needs review. The /es/ lesson page does not exist yet. Its title is
provisional, matching the Leaf Disk Lab registration convention.

| English | Mexican Spanish | Review |
| --- | --- | --- |
| Natural Selection Lab | Laboratorio de selección natural | needs review |
| Natural Selection | Selección natural | needs review, provisional lesson title |
| natural selection | selección natural | needs review |
| variation | variación | needs review |
| heritable | hereditario | needs review |
| generation | generación | needs review |
| predator | depredador | needs review |
| camouflage | camuflaje | needs review |
| survive | sobrevivir | needs review |
| offspring | descendencia | needs review |
| population | población | needs review |
| trait | rasgo | needs review |
| beetle | escarabajo | needs review |
| inheritance | herencia | needs review |
| survival | supervivencia | needs review |
| shell | caparazón | needs review |
| drought | sequía | needs review |
| rare random change | cambio aleatorio poco frecuente | needs review |
| Data for your worksheet | Datos para tu hoja de trabajo | needs review |
| Answer these in your document | Responde estas preguntas en tu documento | needs review |
| run | ensayo | approved in earlier labs |
| illustrative teaching model | modelo ilustrativo para la enseñanza | approved in Leaf Disk Lab |

Prediction, feedback and worksheet prompts are complete sentence templates in
data.js. Prompt identifiers 1A to 3C are unchanged in Spanish. No typed answers
are collected. Selector labels use población inicial and tamaño de la población.

## pH & Buffer Lab and Titration Simulator terminology (accessibility pass, Nov 2026)

Standardized on "solución amortiguadora" (the Style Kit section 6 term for buffer) in the pH & Buffer Lab, the landing card and the SEO description. The noun "amortiguador" alone is no longer used there. "capacidad amortiguadora" and the glossary phrase "región de amortiguador" are unchanged. No new terms and nothing pending approval.

English | Mexican Spanish
--- | ---
buffer (the solution) | solución amortiguadora
buffer capacity | capacidad amortiguadora
1 reading (singular) | 1 lectura
pH = pKa of NH₄⁺ (weak base half-equivalence) | pH = pKa de NH₄⁺
endpoint vs equivalence point | punto final vs punto de equivalencia (kept distinct)

Still using "amortiguador" as a noun (outside this pass): apchem-unit8 and enzyme-lab.

## pH & Buffer Lab bench (1.1.0)

Vaso de precipitados and verde azulado were already in the glossary. Colors agree with the indicator as a masculine noun (el indicador está rojo).

| English | Mexican Spanish |
| --- | --- |
| Beaker with universal indicator | Vaso de precipitados con indicador universal |
| universal indicator | indicador universal |
| pH meter | medidor de pH |
| yellow green / blue green / violet | verde amarillento / verde azulado / violeta |
| drawn on a log scale | dibujados en escala logarítmica |
| +{n} drops | +{n} gotas |
| Pause motion / Play motion | Pausar movimiento / Reanudar movimiento |

## The Molar Mass Trap Lab

The virtual lab follows Style Kit 1.33 and the published Spanish procedure. The station and instrument labels keep W, G, O and M and the symbols mL, mm and s.

| English | Mexican Spanish |
| --- | --- |
| Bead or spread? | ¿Gota alta o charco plano? |
| Steel shot race | Carrera del perdigón de acero |
| Mix or layer? | ¿Se mezclan o forman capas? |
| wax paper / box | papel encerado / casilla |
| dropper bottle | frasco gotero |
| bead / puddle | gota / charco |
| tall bead / flat puddle | gota alta / charco plano |
| top view / eye-level view | vista desde arriba / vista lateral |
| millimeter ruler | regla milimetrada |
| wetting | humectación |
| steel shot / sealed tube | perdigón de acero / tubo sellado |
| stopwatch / timing mode | cronómetro / modo de cronometraje |
| stopper / first contact with the bottom | tapón / primer contacto con el fondo |
| trial / average | ensayo / promedio |
| event timing mode | automático |
| instrument-timed reading | medición automática |
| fall time / average fall time | tiempo de caída / promedio del tiempo de caída |
| lab notebook | cuaderno de laboratorio |
| slow-motion replay | repetición en cámara lenta |
| graduated transfer pipette / aliquot | pipeta de transferencia graduada / alícuota |
| mixing rack / test tube | gradilla de mezclas / tubo de ensayo |
| invert / let stand | invertir / dejar reposar |
| liquid layer / dye | capa de líquido / colorante |
| liquid pair / one layer or two? | par de líquidos / ¿Una capa o dos? |
| streaks in a liquid / boundary between bands | vetas en un líquido / límite entre las franjas |
| waste beaker | vaso de precipitados para residuos (vaso de residuos on the bench) |
| prediction / debrief | predicción / reflexión final |
| cite an observation | citar una observación |
| saved notebook file | archivo del cuaderno guardado |
| lab's average / your average | promedio del laboratorio / tu promedio |
| timing / paused (stopwatch) | en marcha / en pausa |

### The Alka-Seltzer Reaction

| English | Mexican Spanish | Usage |
| --- | --- | --- |
| whole tablet | tableta entera | One full tablet in each preparation. |
| quartered tablet (all 4 pieces) | tableta en cuartos (los 4 trozos) | All four pieces go into the same beaker. |
| crushed powder | tableta triturada en polvo | The entire powder sample goes into the beaker. |
| powder specks | granos de polvo | Visible particles near the bottom of the beaker. |
| citric acid / sodium citrate | ácido cítrico / citrato de sodio | [UNAM tablet chemistry](https://tesiunamdocumentos.dgb.unam.mx/ptd2009/julio/0646024/0646024.pdf) and [Diario Oficial de la Federación](https://dof.gob.mx/nota_detalle_popup.php?codigo=5189422). |
| bar graph | gráfica de barras | For the graph on the paper worksheet. |

This lab uses the existing terms *ensayo*, *vaso de precipitados*, *cronómetro*, *varilla de vidrio* and *azul de bromotimol* (AZB). The instructions identify AZB as the BTB on the English worksheet.

## Chemistry lab chooser (equilibrium-thermo-lab 1.2.0)

Open lab (button on each lab card) | Abrir laboratorio

## Trainer question screens (ion-charge-trainer 1.5.3, periodic-trends 1.2.3, lewis-vsepr 1.2.3)

The drawings added to the three engine trainers. Existing choices are reused: nivel de energía and nivel externo, átomo neutro, dipolo de enlace, geometría for shape, estructura de Lewis (not diagrama de Lewis, as in the rest of the Lewis builder), frente a for vs, casi no polares, se cancelan. Element and noble gas names follow "Element-name spellings"; "como {gas}" matches the existing step 4 chip ("{ion}, como {gas}").

English | Mexican Spanish
--- | ---
Bohr model | Modelo de Bohr
Bohr model of {name} with {levels} energy levels. | Modelo de Bohr del {name} con {levels} niveles de energía.
Neutral atom | Átomo neutro
{protons} protons, {electrons} electrons | {protons} protones, {electrons} electrones
Outer level: ? | Nivel externo: ?
Electrons by level: {list} | Electrones por nivel: {list}
Dashed circles: electrons lost | Círculos discontinuos: electrones perdidos
Open circles: electrons gained | Círculos sin relleno: electrones ganados
Like {gas} | Como {gas}
vs (between the two element cards) | frente a
Group {group} · Period {period} | Grupo {group} · Periodo {period}
{Label} {direction} {where} | {TheLabel} {direction} {where}
{Winner} has the {higher} {label} | El {winner} tiene {aHigher}
Circles drawn to scale by atomic radius | Círculos dibujados a escala según el radio atómico
Comparison of {nameA} and {nameB}. | Comparación entre el {nameA} y el {nameB}.
{name} ({symbol}), atomic number {z} | {name} ({symbol}), número atómico {z}
{label} {value} (a value in the picture's label) | {label} de {value}
Lewis structure (stage label) | Estructura de Lewis
Shape (stage label) | Geometría
Wedge: toward you. Dashes: away from you. | Cuña: hacia ti. Guiones: lejos de ti.
Small arrows: bond dipoles, toward the more electronegative atom. Large arrow: net dipole. | Flechas pequeñas: dipolos de enlace, hacia el átomo más electronegativo. Flecha grande: dipolo neto.
The bond dipoles cancel: no net dipole. | Los dipolos de enlace se cancelan: no hay dipolo neto.
The bonds are nearly nonpolar: no net dipole. | Los enlaces son casi no polares: no hay dipolo neto.

Sources that agreed (November 2026): modelo de Bohr and nivel de energía in OpenStax Química 2e (6.2 El modelo de Bohr) and the SEP Nueva Escuela Mexicana unit "¿Cómo representar los átomos?"; dipolo de enlace and dipolo neto in OpenStax Química 2e (7.6 Estructura molecular y polaridad), the Universitat de València polarity questions (uv.es/quimicajmol) and UNAM course notes (Polaridad molecular); cuñas y guiones for wedges and dashes in UNAM course notes (TRPECV y teoría del enlace de valencia) and LibreTexts en español (Fórmulas moleculares y estructuras de Lewis).

## Pedigree Detective (pedigree-lab 1.0.0)

Mexican Spanish, tú. All strings are in pedigree-lab/data.js. Published with an EN / ES toggle that switches in place. Style Kit section 6 terms used as listed: árbol genealógico, autosómico, dominante, recesivo, ligado al X (recesivo ligado al X), portador, genotipo, fenotipo, homocigoto, heterocigoto, alelos, probabilidad, cuadro de Punnett, afectado, AER (afirmación, evidencia, razonamiento), banco de palabras. Allele letters, genotypes (Aa, X<sup>A</sup>X<sup>a</sup>), generation labels (II-3) and numbers stay as written; percents are written 25%, as in the other Spanish activities. Before a generation I label, "y" becomes "e" (I-1 e I-2), as on the live 10.7 lesson.

Source check (November 29, 2026): the live Spanish lesson 10.7 Árboles genealógicos on zornscience.org was read directly. The other sources below were found through web search results; es.khanacademy.org and espanol.libretexts.org could not be opened from the build environment, and OpenStax, SEP (CONALITEG) and UNAM course pages were not opened directly. Rows marked limited check should be rechecked against those sources.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Pedigree Detective (title) | Detective de árboles genealógicos | Noun-phrase title like Detective de la mitosis; árbol genealógico from the Style Kit | |
| clue (evidence in the tree) | pista | ZornScience 10.7 ("Pista: dos progenitores sin el rasgo..."); estudyando.com pedigree explainer | |
| parent (either sex) | progenitor, progenitores | ZornScience 10.7; MSD Manual en español ("un progenitor afectado"); Khan Academy genetics course on LibreTexts ("genotipos progenitores"). CK-12 on LibreTexts uses padres. | limited check |
| key (legend of symbols) | simbología | UNAM Revista de la Facultad de Medicina, "Genética básica 1" ("simbología más frecuentemente utilizada"); UNAM FES Zaragoza Genética course plan ("Simbología"); Clínica Universidad de Navarra dictionary. The 10.7 lesson's image alt text says "Clave de los símbolos"; clave was not used because it means answer key on the site. | limited check |
| shaded (affected symbol) | relleno | ZornScience 10.7 ("Un símbolo relleno significa que la persona tiene el rasgo"); Clínica Universidad de Navarra ("figura rellena"). Khan Academy's course on LibreTexts uses sombreado. Relleno matches the site's lesson. | limited check |
| half shaded (carrier symbol) | medio relleno | No source found for medio relleno; one diagram software guide uses medio sombreado. Chosen to match relleno. | limited check |
| male / female (animal families) | macho / hembra | Khan Academy course on LibreTexts ("los machos... que las hembras"). The 10.7 lesson uses hombres / mujeres for people. | limited check |
| married into the family | entró a la familia por matrimonio | ZornScience 10.7 ("una persona que entró a la familia por matrimonio no es portadora"). Universidad de Granada problems phrase it "se casase con". | |
| pattern (of inheritance) | patrón (patrón de herencia) | ZornScience 10.7 ("qué patrón sigue", "Halla el patrón"); Clínica Universidad de Navarra ("el patrón de herencia de un rasgo"); Osmosis en español; MedlinePlus en español | |
| rule out | descartar | ZornScience 10.7 ("se descarta aa") | |
| cannot tell (answer choice) | No se puede determinar | No source found with either option as an answer choice. Chosen as the usual wording for answer choices; No se puede saber was the other option. | limited check |
| box (of a Punnett square) | casilla | ZornScience 10.7 ("tiene cuatro casillas"); Khan Academy and CK-12 on LibreTexts ("las letras en las casillas"). One LibreTexts page uses celdas. | |
| affected / not affected | afectado / no afectado (afectada for a female) | Style Kit; MSD Manual en español ("un progenitor afectado y otro no afectado"); Khan Academy on LibreTexts ("están afectados") | |
| has the trait / does not have the trait | tiene el rasgo / no tiene el rasgo (sin el rasgo) | ZornScience 10.7 | |
| carrier (female) | portadora | ZornScience 10.7 ("una hija que es portadora") | |
| first couple (generation I) | primera pareja | Plain wording | |
| partner / new partner | pareja / nueva pareja | Plain wording | |
| pin (mark a clue) | fijar (marca de pista) | Plain wording; chincheta and tachuela avoided | |
| cross out | tachar | Plain wording | |
| case / case number / case file | caso / número de caso / expediente del caso | Seed = semilla, as in the other labs | |
| level | nivel | | |
| family member | miembro de la familia | | |
| son / daughter | hijo / hija | ZornScience 10.7 | |
| bunny, fox, cat, mouse family | familia de conejos, zorros, gatos, ratones | | |
| blue fur, a curly tail, spotted ears, long whiskers, a star-shaped nose, a white-tipped tail | pelaje azul, cola rizada, orejas con manchas, bigotes largos, nariz en forma de estrella, cola con punta blanca | Made-up traits | |
| Heredity (landing page topic) | Herencia | Style Kit Appendix A (Unit 10) | |

## Codon Translator and Mutation Lab (codon-lab 1.0.0)

Mexican Spanish, tú. All strings are in codon-lab/data.js; the six strings of the shared word banks and Copy my data panel (shared/zsa-labkit.js) match Pedigree Detective. Published with an EN / ES toggle that switches in place. Style Kit section 6 terms used as listed: ADN, ARN, ARNm, ARNt, transcripción, traducción, ARN polimerasa, cadena molde, cadena codificante, codón, anticodón, código genético, marco de lectura, codón de inicio, codón de terminación, aminoácidos, polipéptido, ribosoma, mutación, sustitución, inserción, deleción, mutación silenciosa, mutación de sentido erróneo, mutación sin sentido, mutación de cambio del marco de lectura, adenina, timina, guanina, citosina, uracilo, apareamiento de bases, rasgo, afirmación, evidencia y razonamiento, banco de palabras, semilla. Base letters, codons, amino acid abbreviations (Met, Ala), gene numbers and positions stay as written.

Source check (November 29, 2026): the live Spanish lessons 9.5 Transcripción, 9.6 Traducción and 9.7 Mutaciones on zornscience.org were read directly. The other sources were found only through web search results: portalacademico.cch.unam.mx, espanol.libretexts.org, openstax.org, es.khanacademy.org, rae.es, fundeu.es and libros.conaliteg.gob.mx could not be opened from the build environment, and no SEP or CONALITEG textbook page came up. Every outside source below is snippet only, so rows marked limited check should be rechecked.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Codon Translator and Mutation Lab (title) | Laboratorio de traducción de codones y mutaciones | Noun phrase title like the other labs; traducción and mutación from the Style Kit | |
| the 20 amino acids | alanina, arginina, asparagina, ácido aspártico, cisteína, glutamina, ácido glutámico, glicina, histidina, isoleucina, leucina, lisina, metionina, fenilalanina, prolina, serina, treonina, triptófano, tirosina, valina | ZornScience 9.6 ("AUG codifica la metionina (Met)"); UNAM CCH Guía de Biología I codon table ("Ac. Aspártico", "Ac. Glutámico"); a UNAM Facultad de Química thesis ("ácido glutámico y ácido aspártico"); RAE DLE (cisteína); Khan Academy en español (triptófano). Differed: Khan Academy en español, UNAM UAPA Aminoácidos and Facultad de Medicina UNAM biochemistry notes use aspartato and glutamato. High school codon tables use the ácido forms. | limited check |
| in-frame insertion or deletion (fifth choice) | inserción o deleción que conserva el marco de lectura; adjective in a sentence: que conserva el marco de lectura | ZornScience 9.7 ("Agregar o quitar un múltiplo de 3 bases conserva el marco"); Khan Academy en español ("Las inserciones y deleciones que son múltiplos de tres nucleótidos no causan mutaciones de marco de lectura"); NHGRI glosario ("no cambiará la fase de lectura"). Differed: LibreTexts Suza y Lee "inserciones y deleciones en marco"; an IPN thesis "en fase". No fixed name exists, so a description is used. | limited check |
| stop codon lost / start codon lost (feedback) | ya no está el codón de terminación / ya no está el codón de inicio | Descriptive, built on codón de terminación and codón de inicio (Style Kit; Khan Academy en español; Facultad de Ciencias UNAM). No Spanish source gives a fixed name for a nonstop or start-loss mutation; "mutación sin parada" got no hits. Mexican sources also say codón de paro (Facultad de Medicina UNAM, IPN); the site keeps codón de terminación. | limited check |
| amino acid chain | cadena de aminoácidos | ZornScience 9.6 and 9.7 ("la cadena"); Khan Academy en español ("una sola cadena de aminoácidos") | |
| codon chart | tabla del código genético | ZornScience 9.6 ("la tabla del código genético"); UNAM CCH Guía de Biología I ("Tabla del código genético"). Differed: Khan Academy en español and LibreTexts say tabla de codones. | |
| pairs with (A pairs with U) | se aparea con | ZornScience 9.6 ("un anticodón que se aparea"); Clínica Universidad de Navarra dictionary ("La adenina se aparea con el uracilo"); Revista de Educación Bioquímica, Facultad de Medicina UNAM. Differed: NHGRI glosario "se emparejan"; ZornScience 9.5 uses empareja for the polymerase's action. | |
| glow protein (made up) | proteína luminosa | Plain wording. Educación Química (UNAM journal) says "proteína verde bioluminiscente"; Gaceta UNAM "ratones que brillan". Fluorescente was not used: fluorescence needs outside light. | limited check |
| glow critter (made up) | criatura luminosa (la criatura) | Plain wording | |
| glows brightly / glows dimly / does not glow | brilla mucho / brilla poco / no brilla | No source found; Gaceta UNAM uses brillan. Brilla con fuerza / débilmente were judged more formal. | limited check |
| challenge card | tarjeta de reto | Reto is the everyday Mexican school word (SEP Nueva Escuela Mexicana "Los retos y yo"; UNAM "Reto docente"). Differed: desafío (CIMAT puzzle cards; SEP "Desafíos matemáticos"). | limited check |
| RNA polymerase reads the template strand | la ARN polimerasa lee la cadena molde | ZornScience 9.5; Khan Academy en español (cadena molde). Differed: some Khan pages say cadena no codificante. | |
| codon finder | buscador de codones | Plain wording | |
| station (of the lab) | estación | Plain wording | |
| gene number (seed) | número de gen (semilla); "Gen número 12" on the gene bar | Seed = semilla, as in the other labs | |
| Start / Stop tags on codons; STOP bead | Inicio / Fin; FIN | Short labels for codón de inicio and codón de terminación | |
| Stop (no amino acid) (answer choice) | Terminación (ningún aminoácido) | ZornScience 9.6 ("UAA = terminación") | |
| 1st / 2nd: U (chart headers) | 1.ª / 2.ª: U | Feminine ordinal for base (primera base, segunda base, as in 9.6) | |
| work the same / work less / stop working (word bank) | funcionara igual / funcionara menos / dejara de funcionar | Fits "hizo que la proteína luminosa ___" | |
| a short or scrambled chain | una cadena corta o revuelta | ZornScience 9.7 ("Una proteína más corta o revuelta") | |
| Mutate (progress track) | Mutar | Plain wording, matches Transcribir and Traducir | |
| DNA and Gene Expression (landing page topic) | ADN y expresión génica | Style Kit Appendix A (Unit 9) | |

## Isotope Sorting Lab (isotope-lab 1.1.3)

Mexican Spanish, tú. All strings are in isotope-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js) match Pedigree Detective. Published with an EN / ES toggle that switches in place. Style Kit section 6 terms used as listed: isótopo, número de masa, masa atómica promedio, muestra, balanza, tabla periódica, cifras significativas, espectrómetro de masas, notación con guion (Zo-84). Terms from the live Spanish lesson Masa atómica promedio: abundancia porcentual, promedio ponderado, promedio simple, término, planteamiento (Style Kit "conversion setup").

Source check (November 29, 2026): the live Spanish lesson Masa atómica promedio on zornscience.org was read directly. The other sources were found through web search results; the build environment could not open openstax.org, nuevaescuelamexicana.sep.gob.mx, blogs.ugto.mx, espanol.libretexts.org, the RAE or Fundéu pages directly, so wording quoted from them may be paraphrased by the search tool. Rows marked limited check should be rechecked.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Isotope Sorting Lab (title) | Laboratorio de clasificación de isótopos (lab pages: Laboratorio virtual de clasificación de isótopos) | Noun-phrase title (Style Kit section 5), like Laboratorio de muestreo de poblaciones; clasificación as below | |
| sort / sorting | clasificar / clasificación | SEP Nueva Escuela Mexicana ("Clasifiquemos en sólidos, líquidos y gaseosos"); LEGO Education Spanish lessons ("Crear una máquina clasificadora", "Clasificar para reciclar"); "Clasificación de frijoles" (GreatSchools, Spanish). Mexican waste rules use separación for sorting trash. | |
| bin (one per isotope) | recipiente | Mexican regulations define contenedor as "el recipiente destinado al depósito de los residuos" (SEDEMA CDMX, NADF-024-AMBT-2013), so recipiente is the general word and contenedor has a waste sense. Charola is a flat tray, kept for the sample tray. No science activity found that names its sorting bins. | limited check |
| sample tray | charola de la muestra | charola is the Mexican word for a tray (Larousse; the unpublished Penny Isotope Lab used charola) | |
| pan (of a balance) | platillo | Standard name of the balance pan | |
| percent abundance | abundancia porcentual | ZornScience Masa atómica promedio (live page); OpenStax Química 2e exercises; LibreTexts Español ("equivalente decimal de su abundancia porcentual"); Universidad de Guanajuato, Clase digital 8. Khan Academy en español and UNAM Facultad de Química guides say abundancia relativa (Style Kit "relative abundance"). | |
| decimal abundance | abundancia en forma decimal | Universidad de Guanajuato ("abundancia (en forma decimal)"); the live lesson says "Usa la abundancia como decimal" and "abundancia decimal". LibreTexts Español (CK-12, Malik) and Ciencias de Joseleg call it abundancia fraccionaria (fraccional). En forma decimal keeps the lesson's word and is clear for students. | limited check |
| weighted average | promedio ponderado | ZornScience Masa atómica promedio; Khan Academy en español video "Masa atómica promedio"; Universidad de Guanajuato; OpenStax Química 2e 2.3; LibreTexts Español (CK-12) 4.20; SEP DGETA Química I. Guanajuato also says media ponderada. | |
| simple average | promedio simple | ZornScience Masa atómica promedio; Mextudia (Mexico). Universidad de Guanajuato says promedio aritmético; a UNAM thesis says media aritmética. | |
| atomic mass unit (amu) | amu (unidad de masa atómica) | Kept as amu, the symbol on the live Spanish lesson, under Style Kit section 4 (unit symbols are not translated). Mexican sources write uma (UNAM course notes, UNAM Facultad de Ingeniería, Universidad de Guanajuato) or u (SEP Nueva Escuela Mexicana secundaria). Recorded here so a future change to uma is made on the lessons and the lab together. | |
| made-up element | elemento ficticio | Eduteka ("un nuevo elemento químico ficticio"); edtk.co lesson plan ("inventará un elemento ficticio"); CCFP Rosario ("elementos ficticios"). Fisicoquimica56 says elemento imaginario. No Mexican source found. | limited check |
| balance reading | lectura (de la balanza) | Universidad Veracruzana balance instructions ("una vez tomada la lectura"); the UNAM Facultad de Química manual says indicación | limited check |
| count (noun, a tally) | conteo | RAE DLE (conteo: cuenta, acción de contar; used in América); chemistry texts say número de átomos, used for the box label | |
| made-up element names | zornio, quintio, vexio, lumenio, kalorio, nebulio | Spanish element names end in -io and are lowercase (sodio, magnesio) | |
| lab robot | robot del laboratorio | Plain wording | |
| sentence starter | inicio de oración | Plain wording; Style Kit has marco de oración for sentence frames | |
| look inside (a bin) | ver adentro | Plain Mexican wording (adentro, not dentro) | |
| key 1 (keyboard key) | tecla 1 | | |
| Isotopes and atomic mass (landing page topic) | Isótopos y masa atómica | | |

### Isotope Sorting Lab check (isotope-lab 1.1.0)

The shared Lab check labels are the Gas lab pilot's, word for word (Comprobación del laboratorio, Preparar el laboratorio, Comprobar, Muéstrame, Empezar de nuevo, Código de finalización). Lab words follow the lab's own Spanish: balanza, recipiente, charola, Ver adentro, abundancia porcentual, abundancia en forma decimal, promedio simple, masa atómica promedio, valor real, valor de la tabla periódica, abundancia natural, robot, al azar, and "jala el promedio hacia él" as in the live lesson. No new science terms. Plain wording added: "marca" for what the balance reads (la balanza marca 64.949 amu), "isótopo menos común" for the rarest isotope, "proporción de cada isótopo" for an isotope's share of the sample, "unos átomos de más o de menos" for a few too many or too few, and "por azar" for by chance. Numbers keep the decimal point; 10,000 comes from a slot so no Spanish sentence writes a digit, comma, digit.

### Calorimetry Lab check (calorimetry-lab 1.4.0)

The shared labels match the isotope lab check. The questions reuse the lab's own words: Coloca el metal e inicia, Mezcla las soluciones e inicia, Ir a la lectura final, tabla Temperaturas medidas, fila Metal, marca el termómetro, experimento, condiciones. Titles: Cobre caliente en agua / El signo del cambio de temperatura / Duplica la masa del metal / Ácido y base / Un metal más frío que el agua. Science terms already in the file: capacidad calorífica, calor específico, balance de energía, reactivo limitante, en exceso, final menos inicial. "punto medio" (midpoint) is plain math wording.

### Hot and cold water, and real cups (calorimetry-lab 1.5.1)

Words the site already uses: vaso de espuma, tapa, vaso de precipitados, vaso de papel, calorímetro, error porcentual, valor aceptado, ensayo. Plain wording: Agua caliente en agua fría; Aislamiento perfecto (ideal); Ponle una tapa; el cuarto (the room, also the row Cuarto); intercambian calor (trade heat); A dónde fue el calor (Where the heat went); Diferencia con el aislamiento perfecto (Change from perfect insulation); magnitud de ΔH (size of ΔH). In drawings PAPEL and VIDRIO replace AISLANTE.

### Gravimetric Analysis lab check (gravimetric-lab 1.2.5)

Shared Lab check labels as the Gas lab pilot's. Names follow the lab: botón de acción, lectura de la balanza, crisol vacío, papel filtro, pesada, masa constante, Pesa el crisol vacío, Enfría y pesa papel + sólido, Seca, enfría y vuelve a pesar, muestra desconocida B, relación molar, masa molar. Titles: Masa por diferencia / Masa constante / Masa del precipitado / Moles a partir de la relación molar / Identifica la muestra desconocida; dos lecturas seguidas; 1 a 1. No new science terms.

### Metals, Nonmetals & Metalloids Lab check (metals-lab 1.2.5)

Shared Lab check labels are the Gas lab pilot's. Names follow the lab (FUERTE, DÉBIL, NULA, ABIERTO, EL SÓLIDO SE FRACTURA / SE APLANA, the button names, MUESTRA DESCONOCIDA C). Buttons quoted as Presiona el botón “…”. Silvery gray / Dark gray / Yellow = Gris plateado / Gris oscuro / Amarillo; shiny / dull = brillante / opaco; {color} y {luster}; bench note = nota de la mesa; status line = línea de estado; tester = conductímetro; insulator = aislante. No new science terms.

### Ion system (equilibrium-lab 1.5.4)

Words the lesson and the glossary already use: ion común, tubo de ensayo, sólido, se desvanece, se oscurece, desplazamiento, Kps. Plain wording: Sistema de reacción; Gases en un recipiente; Iones en agua; Agrega una sal; INICIO / AHORA (tube labels); VISTA DE PARTÍCULAS; rojo más claro / más oscuro que al inicio; el Ag⁺ se une con el SCN⁻.

### Chemical Bonding Lab check (chemical-bonding-lab 1.3.7)

shared labels word for word; lab words: muestra desconocida, conductímetro, puntas, sonda, NULA / ALTA / MUY ALTA / ABIERTO, parrilla, EN LA MESA, disolvente no polar, maleable, quebradizo, mar de electrones, lo semejante disuelve a lo semejante; "marca" for what the tester reads. New term: sólido iónico / sólido molecular (sources: UNAM Facultad de Química course material amyd.quimica.unam.mx; UNAM "13 Líquidos y sólidos" notes epaginapersonal.unam.mx; OpenStax Química 2e 10.5).

### Electrochemistry Cell Builder lab check (electrochemistry-lab 1.5.6)

Shared labels as the Gas lab pilot. Lab words: Avanzar un paso, Iniciar la celda, vaso de precipitados, puente salino, potencial de reducción, fuente de poder, voltímetro, conteos de partículas, átomos de Zn perdidos / átomos de Ag depositados; Más de 0.46 V, magnitud de E°, sentido inverso. No new science terms.

### Net Ionic Reactions Lab check (net-ionic-lab 1.2.0)

Shared Lab check labels word for word. Lab words: Mezclar reactivos, Mezclado, Mostrar la química, vaso de precipitados, recubrimiento, tira de zinc, café rojizo, No hay reacción iónica neta. Terms in file: ecuación iónica neta, ecuación molecular, ion espectador, desplaza. Plain wording: Balanceo y estados físicos, ion metálico, espera a que diga Mezclado. No new science terms.

### Equilibrium Sandbox lab check (equilibrium-lab 1.5.4)

tile = recuadro (el recuadro de Kc, el recuadro Presión, la etiqueta del recuadro); slider = el control deslizante Volumen / Temperatura; Home / End = la tecla Inicio (Home) / Fin (End); substance menu = el menú Agregar o quitar sustancia; rate panel = el panel de velocidades; Reverse / Forward = Inversa / Directa (the lab's own labels); la Kc, el Qc; bottom of Qc = el denominador de Qc. Titles: Agrega reactivo, Comprime el recipiente, Calienta la reacción, Equilibrio dinámico, Constante o cociente. No new science terms.

### Iodine Clock Lab check (iodine-clock-lab 1.2.6)

status line = mensaje de estado; target (20.0 s) = meta; weight by volume = promedio ponderado por volumen; "{x} s early / late" choices = "Llegó {x} s antes / tarde" (the lab's own status line). No new science terms.

### pH & Buffer Lab check (ph-buffer-lab 1.2.6)

Shared Lab check labels word for word. pH readout = lectura de pH; formula unit = unidad fórmula; square root = raíz cuadrada; ratio = razón (the lab's own word); substitution line = línea de sustitución; buffer = solución amortiguadora (the lab's own word). No new science terms.

### Reaction Energy Lab check (reaction-energy-lab 1.2.0)

Shared Lab check labels word for word. Lab words: tramo (segment), q total, Calculadora de tramos, calor de fusión, condensación, Invertir / Multiplicador, reacción objetivo, reacción neta, enlaces rotos / formados, ΔH medido, alrededores, liberó / absorbió energía, joules. No new science terms.

### Equilibrium Constant Lab check (equilibrium-k-lab 1.2.6)

Shared Lab check labels word for word. Controls and readouts follow the lab (Perturbación de la mezcla, Especie, Agregar 0.050 M, Iniciar, Tabla de datos, Calentar +25 K, línea Equilibrio). Wording: readout = lectura; top of Q = numerador de Q; multiplier = factor; ratio = razón; takes in heat = absorbe calor. No new science terms.

### Free Energy Lab check (free-energy-lab 1.2.0)

Shared Lab check labels word for word, except that the lab's own buttons stay "Verificar" when a question names them (the Lab check's own button is "Comprobar"). Wording: temperatura de cruce, lectura, magnitud de ΔG, joules, "divide entre 1000". No new science terms.

### Beer's Law Spectrophotometer Lab check (beers-law-lab 1.2.5)

Shared Lab check labels word for word. Titles: Ajuste a cero con el blanco (Zero with the blank), Lejos del pico (Away from the peak), La pendiente de la línea de calibración, Concentración desconocida (the lab's own words). readout = lectura. Existing terms: blanco, absortividad molar, ordenada al origen, luz parásita, transmitancia, celda, línea de mejor ajuste. No new science terms.

### Virtual Flame Test Lab check (flame-test-lab 1.2.0)

Shared Lab check labels word for word. flame readout = lectura de la llama; tray counter = contador de la charola; Group 1 chlorides = cloruros del grupo 1; emission wavelengths = longitudes de onda de emisión; bottle = frasco (the lab's own word). No new science terms.

### Gas Laws Sandbox lab check (gas-laws 1.2.0)

Shared Lab check labels word for word. Lab words: Presión P, Temperatura T, Cantidad de gas n, lectura de V / P, se mantienen fijos, Ley de Boyle / Charles / Gay-Lussac / Avogadro. number box = casilla; press Enter = presiona Enter; upside-down ratio = relación invertida; title Two changes in a row = Dos cambios seguidos. No new science terms.

### Kinetics and Collision Theory Sandbox Lab check (kinetics-lab 1.2.0)

Shared Lab check labels word for word. share of collisions = fracción de colisiones (existing term); the energy text under the charts = el texto de energía bajo las gráficas; click the Temperature label = haz clic en la etiqueta Temperatura; End / Home key = tecla Fin (End) / tecla Inicio (Home) (as in equilibrium-lab); Right arrow key = tecla de flecha hacia la derecha; slider reads = el control deslizante marque; high-energy tail = cola de alta energía (the lab's own word). No new science terms.

### Limiting Reactant Visualizer Lab check (limiting-reactant 1.2.0)

Shared Lab check labels word for word. reactivo limitante, en exceso, sobrante (Sobrante: 1 mol de N₂), relación molar, coeficiente, fila Después / Cambio, etiqueta limitante, línea de estado; the lab's buttons Antes de reaccionar, Reaccionar todo, Reacción detenida. No new science terms.

### Solutions Lab check (solutions-lab 1.1.0)

Shared Lab check labels word for word; the restart button uses its own key, "Lab check: Start over" = Empezar de nuevo, because the lab's own Start over is Volver a empezar. Names follow the lab: Colocar la navecilla de pesaje y tarar, Fijar la masa, Transferir el soluto al matraz, Agregar un poco de agua y agitar, Chorro grande, Una gota, Tapar e invertir para mezclar, Molaridad (M), Volumen (L), Medir 1.00 L de agua en su lugar, Medir y transferir V₁, Moles antes, Agregar 10 g, Masa agregada (g), Cristales formados (g), Gas liberado (g), Enfriar suavemente (sin cristales). Slider = el control deslizante. Plain wording: marca, más diluida, cristalizan. No new science terms.

### Virtual Titration Simulator Lab check (titration-lab 1.3.13)

Shared Lab check labels word for word. the pink endpoint = el punto final rosa; The ratio is upside down. = La relación está invertida.; a pOH mix-up = una confusión con el pOH. Lab words for buttons, the Indicator menu and Key points as in the lab. No new science terms.

### Molar Mass Trap Lab check (molar-mass-trap-lab 1.3.0)

Shared Lab check labels word for word. The lab's own words: Agregar una gota, Tiempo de reposo, Leer los bordes, regla vertical, vista lateral, Inclinar tubo, Poner en vertical, Cronómetro, Agregar líquido, Poner el tapón, Invertir con cuidado, Avanzar a 60 s, Leer las capas, franja. Existing terms: puentes de hidrógeno, fuerzas de dispersión de London, no polar, lo semejante disuelve a lo semejante. New term: viscous / viscosity = viscoso / viscosidad (sources: UNAM "13 Líquidos y sólidos" notes, epaginapersonal.unam.mx; UAEH Preparatoria 4 article, repository.uaeh.edu.mx).

### Nuclear Stability Model Lab check (nuclear-stability 1.1.0)

Shared Lab check labels word for word. Lab words: lectura Neutrones por protón, etiqueta (Estable / Radiactivo), el botón + de los neutrones, demasiados / muy pocos neutrones, la gráfica, número de masa; names "Aluminio-27" on screen and "el aluminio-27" in a sentence. Style Kit: decaimiento beta, decaimiento alfa, decaer, banda de estabilidad. Titles: Neutrones por protón, La banda de estabilidad, El decaimiento beta forma un elemento nuevo, Muy pocos neutrones, Decaer hasta ser estable. New term: positron emission = emisión de positrones (sources: OpenStax Química 2e 21.3 Decaimiento radiactivo; UNAM thesis repository ru.dgb.unam.mx, tomografía por emisión de positrones; UNAM Facultad de Química notes, amyd.quimica.unam.mx).

## Nuclear Stability Model (nuclear-stability 1.0.0)

1.2.0 adds one interface line, no new science term: "Agrega partículas con + y mira el brillo: verde significa estable y naranja significa radiactivo." (brillo = glow, plain wording).

Mexican Spanish, tú. All strings are in nuclear-stability/data.js. Built November 27, 2026 and shipped November 29, 2026. Style Kit section 6 terms used as listed: núcleo, protón, neutrón, número de masa, número atómico, símbolo nuclear, isótopo, estable, inestable, radiactivo (not radioactivo), banda de estabilidad, decaimiento (verb decaer). Element names are the standard Spanish names (flúor, argón, potasio); a sentence that starts with an element name puts the article first ("El carbono-14 es radiactivo"), so the name stays lowercase. No new science terms; the interface words below are plain wording.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Nuclear Stability Model (title) | Modelo de estabilidad nuclear | Noun-phrase title; estabilidad nuclear from the Style Kit | |
| Build a nucleus / Check my nucleus | Construye un núcleo / Revisar mi núcleo | Plain wording | |
| Challenges / Challenge 1 of 6 | Retos / Reto 1 de 6 | Plain wording | |
| Neutrons per proton | Neutrones por protón | Plain wording | |
| New element: {element}. | Elemento nuevo: {element}. | Plain wording | |
| Virtual model | Modelo virtual | Plain wording | |
| Nuclear stability (landing page topic) | Estabilidad nuclear | Style Kit section 6 | |

## Confidence rating in the question-set practice engine (shared/zsa-practice.js 1.2)

The optional "How sure are you?" row on all 24 AP Chemistry and Quantitative Skills practice sets, its feedback notes and its results. The words are in `M.engineEs` (`shared/zsa-practice-model.js`). The wording is gender-neutral on purpose: "¿Qué tan seguro estás?" would need seguro or segura for each student, so every line names the noun seguridad instead. "Qué tanto" / "qué tanta" is the everyday Mexican form of "cuánto" / "cuánta" (RAE Diccionario panhispánico de dudas, entry "qué": "qué tanto" is common in American Spanish, especially Mexico). Interface wording, no science term, so no outside glossary check.

English | Mexican Spanish
--- | ---
How sure are you? | ¿Qué tanta seguridad tienes?
Optional | Opcional
Guessing | Estoy adivinando
Fairly sure | Algo de seguridad
Very sure | Mucha seguridad
How sure you were (results heading) | Qué tanta seguridad tenías
You were very sure, but this answer is wrong. A sure answer that is wrong usually means a mixed-up idea, so read the steps closely. | Tenías mucha seguridad, pero esta respuesta es incorrecta. Cuando una respuesta con mucha seguridad es incorrecta, casi siempre hay una idea confundida, así que lee los pasos con atención.
Correct, but you were guessing. Read the steps so you know it next time. | Es correcta, pero estabas adivinando. Lee los pasos para que la próxima vez lo sepas.
Wrong but very sure: {n}. Start your review with these. They are marked below. | Incorrectas con mucha seguridad: {n}. Empieza tu repaso con estas. Están marcadas abajo.
Every answer you were very sure of was correct. | Todas las respuestas en las que tenías mucha seguridad fueron correctas.

## Reason step in the question-set practice engine (shared/zsa-practice.js 1.3)

The second tier of the two-tier questions: on a multiple-choice question whose bank gives `q.reasons`, the student picks a reason after the answer is locked. First used by AP Chemistry Unit 3 Practice 1.3.0 (12 questions). The words are in `M.engineEs` (`shared/zsa-practice-model.js`). "Razón" is the everyday word for reason; the AP sets use "razón molar" for mole ratio, but the two never share a screen and "¿Por qué?" sets the meaning. Spanish two-tier research uses "justificación" for the second tier (Eureka, Universidad de Cádiz) and "doble escalón" for the format (UNAM master's thesis on chemical equilibrium, 2023); "justificación" reads as a written defense to a high school student, so the interface keeps "razón". Interface wording, no science term.

English | Mexican Spanish
--- | ---
Why? Pick the reason for your answer. | ¿Por qué? Elige la razón de tu respuesta.
Your answer is locked in. Now pick the reason. | Tu respuesta ya quedó fijada. Ahora elige la razón.
Pick a reason first. | Primero elige una razón.
Your reason is right too. | Tu razón también es correcta.
Right answer, but not the right reason. | La respuesta es correcta, pero la razón no.
Your reason is right, so use it to check the answer choices again. | Tu razón es correcta, así que úsala para revisar otra vez las opciones de respuesta.
Correct reason: | Razón correcta:
Answer and reason (results heading) | Respuesta y razón
Right answer and right reason | Respuesta y razón correctas
Right answer, wrong reason: {n}. A right answer for a wrong reason can fail on the next question, so review these too. They are marked below. | Respuesta correcta con razón incorrecta: {n}. Una respuesta correcta con una razón incorrecta puede fallar en la siguiente pregunta, así que repasa estas también. Están marcadas abajo.
Every right answer also had the right reason. | Todas tus respuestas correctas también tuvieron la razón correcta.
Wrong reason (review badge) | Razón incorrecta

AP Chemistry Unit 3 reasons (apchem-unit3-practice 1.3.0). Science terms reuse the unit's own Spanish and the Style Kit glossary: fuerzas de dispersión, puentes de hidrógeno, energía cinética promedio, rapidez, temperatura en kelvin, volumen excluido, no electrolito, gas hidrógeno, longitud de onda, frecuencia, brillo. New wording:

English | Mexican Spanish | Notes
--- | --- | ---
free volume (of a real gas) | volumen libre | Agreeing: UNAM Facultad de Química class notes on real gases (Clase 10A, V − nb as "volumen libre"), Universidad de Guanajuato digital class 11 on the van der Waals equation, LibreTexts Español (gases reales). No source used another term.
swell (particles) | hincharse | Plain wording for the "particles get bigger" mixed-up idea.
absolute zero | cero absoluto | Standard (RAE, OpenStax Química 2e).
soda goes flat | un refresco se queda sin gas | Everyday Mexican wording; "refresco" is the Mexican word for soda.

AP Chemistry Unit 4 reasons (apchem-unit4-practice 1.3.0). Every science term reuses the unit's own Spanish and the Style Kit glossary: ion espectador, ecuación iónica neta, reactivo limitante, razón molar, masa molar, subíndice, coeficiente, reacción de precipitación, par conjugado, protón, número de oxidación, semirreacción, combustión, vaso de precipitados. No new science term, so the Style Kit glossary is unchanged. Plain wording: "intercambian iones" (swap ions), "metano" (methane, already in this file), "los átomos se reorganizan" (atoms are rearranged). Where these reasons mean ratio, they say "razón molar" or give the numbers ("razón de 2 a 1", "razón en gramos"), so ratio is not read as the reason the step asks for.

## Language switch confirmation (shared/zsa-i18n.js)

The question the EN / ES links ask before a reload would lose answers in a practice set, a trainer round or a Lab check, or the completion code of a finished Lab check that has not been copied. It is written in the language the student is reading, so the Spanish line asks about switching to English. The words are in `LEAVE` in `shared/zsa-i18n.js`. Quedarme follows the tú form of the rest of the interface. Código de finalización is the shared Lab check term. Interface wording, no science term, so no outside glossary check.

English | Mexican Spanish
--- | ---
Switch to English? (dialog title) | ¿Cambiar a inglés?
The page will reload in English, and your answers so far will be lost. | La página se volverá a cargar en inglés y se perderán tus respuestas hasta ahora.
The page will reload in English, and the completion code you have not copied yet will be lost. (a finished Lab check) | La página se volverá a cargar en inglés y se perderá el código de finalización que todavía no has copiado.
Stay | Quedarme
Switch | Cambiar

## Freezing Point Depression Lab (freezing-point-lab 1.0.0)

Mexican Spanish, tú. All strings are in freezing-point-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js) match the Isotope Sorting Lab. Published with an EN / ES toggle that switches in place. Style Kit section 6 terms used as listed: punto de congelación, curva de enfriamiento (from curvas de calentamiento y enfriamiento), soluto, disolvente, solución, unidad fórmula, ion de sodio, ion cloruro (metal ions "ion de" + element, nonmetal anions "ion" + -uro name), subíndice, compuesto iónico, propiedades coligativas (AP Chemistry table), sacarosa, tubo de ensayo, ensayo (trial), gráfica, inicio de oración, marco de oración.

Source check (November 29, 2026): sources were found through web search and read with the fetch tool where it could open them (OpenStax Química: comenzando con los átomos 2e 11.4, the UNAM Facultad de Química practice "Propiedades coligativas" (LEyC 5A and 5B), Universidad de Guanajuato Clase digital 14, divulgameteo, Science Friday en español). The RAE and es.wikipedia pages could not be opened.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Freezing Point Depression Lab (title) | Laboratorio de descenso del punto de congelación | Noun-phrase title (Style Kit section 5); descenso as below | |
| freezing point depression | descenso del punto de congelación | Universidad de Guanajuato, Clase digital 14 ("Descenso del punto de congelación (ΔTf)"); OpenStax Química 2e 11.4 says descenso crioscópico. Differed: UNAM Facultad de Química practice says "abatimiento de la temperatura de congelación" (and "disminución"); LibreTexts Español (Ellgen) says depresión del punto de congelación. Descenso is the word two of four sources share and matches punto de congelación in the glossary. | |
| drop (in freezing point) | descenso | Same sources; used for the number students calculate ("descenso = punto de congelación del agua − punto de congelación de la solución") | |
| supercooling | sobreenfriamiento | divulgameteo, "Ciencia: sobreenfriamiento" ("este fenómeno, llamado sobreenfriamiento"). Differed: Science Friday en español says agua superenfriada; snowy.es says agua superenfriada. No SEP or UNAM page found that names it. | limited check |
| ice and salt bath | baño de hielo y sal | UNAM Facultad de Química practice describes "una mezcla de hielo, agua y sal" for the cooling bath; plain wording otherwise. The bench note says "hielo, agua y sal". | limited check |
| digital thermometer | termómetro digital | UNAM Facultad de Química practice ("Termómetro digital") | |
| cooling curve | curva de enfriamiento | UNAM Facultad de Química practice ("curva de enfriamiento"); Style Kit curvas de calentamiento y enfriamiento | |
| dissolved particles | partículas disueltas | Universidad de Guanajuato, Clase digital 14 ("partículas disueltas (moléculas, átomos o iones)"); OpenStax says partículas de soluto | |
| calcium chloride / aluminum chloride | cloruro de calcio / cloruro de aluminio | OpenStax Química 2e 11.4 (cloruro de calcio); IUPAC-based names | |
| de-icing roads with salt | derretir el hielo en las carreteras | OpenStax Química 2e 11.4 ("para derretir el hielo en las carreteras y aceras"); the lab says "Los equipos de carreteras echan sal o cloruro de calcio en los caminos con hielo" | |
| table salt | sal de mesa | Standard; with cloruro de sodio in parentheses | |
| run (one seeded set of four tubes) | ensayo; run number = número de ensayo; new run = ensayo nuevo | Style Kit trial = ensayo | |
| levels off (a curve) | se nivela | Plain wording | |
| dip (on the cooling curve) | bajada | Plain wording, so students are not given a second technical term next to sobreenfriamiento | |
| zoom in near freezing / show the whole run | Acercar cerca de la congelación / Mostrar todo el ensayo | Plain wording | |
| reads a little off (thermometer) | marca un poco de más o de menos | Plain Mexican wording | |
| Solutions and freezing point (landing page topic) | Soluciones y punto de congelación | | |

## Mixture Sorting Lab (mixture-sorting-lab 1.0.3)

Mexican Spanish, tú. All strings are in mixture-sorting-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js) match the other labs. Published with an EN / ES toggle that switches in place. Terms used as in Style Kit section 6 and the live Spanish lesson Características de las soluciones: solución, coloide, suspensión, mezcla homogénea / heterogénea, efecto Tyndall, haz de luz, dispersar la luz, se sedimenta, transparente, turbio, partículas, tamaño de partícula, iones o moléculas sueltas, vaso de precipitados, desconocido (Desconocido A, as the label), ensayo, semilla, almidón, sulfato de cobre(II), filtración.

Source check (November 30, 2026): sources were found through web search and read with the fetch tool where it could open them: the IPN CECyT 11 chemistry practice 5 (separating mixtures), the SEP Educación Básica card "¿Cómo se forma una mezcla?" (4th grade), the SEP Nueva Escuela Mexicana resource "Coloides y suspensiones", OpenStax Química 2e 11.5 Coloides, and CONAGUA's manual "Diseño de plantas potabilizadoras de tecnología simplificada" (2016).

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Mixture Sorting Lab (title) | Laboratorio de clasificación de mezclas | Noun-phrase title (Style Kit section 5); clasificación as in Laboratorio de clasificación de isótopos | |
| filter paper | papel filtro | IPN CECyT 11 practice 5 materials list ("Papel filtro"); the lab says Pasar por un filtro for the button | |
| let it stand | dejar reposar | IPN CECyT 11 practice 5 ("deja reposar 5 minutos y separa por decantación") | |
| settles (to the bottom) | se sedimenta | Live Spanish lesson ("las partículas nunca se sedimentan"). OpenStax Química 2e 11.5 says "se asientan"; the live lesson wins | |
| coagulation | coagulación | CONAGUA 2016 ("la coagulación-floculación, seguida por sedimentación") | |
| alum | alumbre | CONAGUA 2016 ("y alumbre"); the manual also names sulfato de aluminio as the coagulant | |
| water treatment plant | planta potabilizadora | CONAGUA 2016 title ("Diseño de Plantas Potabilizadoras") | |
| gelatin (unflavored, as a mixture) | grenetina | SEP Educación Básica card ("grenetina y agua"). OpenStax 11.5 says gelatina (the dessert); grenetina is the Mexican word for the unflavored powder | |
| chalk powder | gis en polvo | Mexican Spanish for chalk is gis (RAE: Méx.); no SEP page found that uses "gis en polvo" | limited check |
| curds / clumps | grumos (cuajada once, in the coagulation note) | Plain wording | limited check |
| the milk curdles | la leche se corta | Plain Mexican wording | |
| striped card (behind the beaker) | tarjeta con rayas | Plain wording | |
| clear / cloudy (how a mixture looks) | transparente / turbia | Live Spanish lesson ("se ve transparente", "se ven turbios"); feminine to agree with mezcla | |
| colorless, white, pale yellow, tan | incolora, blanca, amarillo pálido, café claro | Plain Mexican wording | |
| Sand and water / Salt water / Sugar water | Arena y agua / Agua con sal / Agua con azúcar | SEP Educación Básica card ("agua y arena") | |
| Solutions, colloids and suspensions (landing page topic) | Soluciones, coloides y suspensiones | Live Spanish lesson heading | |

## Crucible Oxide Lab (crucible-oxide-lab 1.0.6)

Mexican Spanish, tú. All strings are in crucible-oxide-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js) and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit terms used as listed: balanza, mechero Bunsen, masa constante (from secado hasta masa constante), relación molar, fórmula empírica, ensayo. The table below is in the Style Kit glossary too: triángulo de porcelana since v1.76 and the other terms since v1.77. Lesson titles from the live Spanish pages: Compuestos binarios, Fórmulas empíricas, Análisis gravimétrico. The steps follow the live Empirical Formulas lesson ("Divide entre el menor", "la relación más simple en números enteros"). "ion" has no accent.

Source check (December 2, 2026): sources were found through web search (IPN CECyT 11 práctica 8 y 9 on the combustion of magnesium; the SEP Nueva Escuela Mexicana ficha on oxides; UNAM CCH practice guides; the Cosmos México catalog and the EC-350 school chemistry kit; Reasol and Jalmek reagent listings; Lifeder; OpenStax Química 2e). Search snippets were read, not whole pages, so the items marked "limited check" rest on one or two sources.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Crucible Oxide Lab (title) | Laboratorio de óxidos en el crisol | Noun-phrase title (Style Kit section 5); the worksheet title will be "Laboratorio virtual de óxidos en el crisol" | limited check |
| crucible lid | tapa del crisol | EC-350 school kit lists "tapa para crisol"; "tapa" alone once the crucible is named | |
| clay triangle (pipe-clay triangle) | triángulo de porcelana | Cosmos México catalog and the EC-350 kit ("triángulo de porcelana"). Settled December 2, 2026: both labs say triángulo de porcelana (gravimetric-lab 1.2.1 changed from triángulo de arcilla); in the Style Kit glossary since v1.76 | |
| crucible tongs | pinzas para crisol | IPN CECyT 11 práctica 8 y 9; SEP Nueva Escuela Mexicana ficha; UNAM CCH | |
| magnesium ribbon | cinta de magnesio | IPN CECyT 11; SEP; UNAM CCH | |
| tin granules | granalla de estaño | Cosmos México ("Estaño granalla"), Reasol, Jalmek | |
| sand (the ribbon), sandpaper | lijar, lija | Plain wording | limited check |
| white smoke | humo blanco | Plain wording; a UNAM text describes the smoke as carrying oxide particles | limited check |
| magnesium oxide | óxido de magnesio | Live Binary Compounds lesson | |
| tin(IV) oxide | óxido de estaño(IV) | Lifeder; stock-system name as in the lessons | |
| oxygen by difference, mass by difference | oxígeno por diferencia, masa por diferencia | The Gravimetric Analysis Lab already says "Masa por diferencia" | |
| heat to constant mass | calentar hasta masa constante | From the Style Kit's secado hasta masa constante | |
| heating (one round of heating) | calentamiento; after heating 2 = después del calentamiento 2 | Plain wording | |
| desiccator | desecador | Standard; the Gravimetric Analysis Lab | |
| heat, cool and weigh | calentar, enfriar y pesar | Plain wording | |
| run number (seed) | número de ensayo (semilla) | As in the Freezing Point Depression Lab | |
| Mode 1: Formula of an ionic compound / Mode 2: Empirical formula and constant mass | Modo 1: Fórmula de un compuesto iónico / Modo 2: Fórmula empírica y masa constante | Glossary terms | |
| Lift the lid too long (error to explain) | Levantar la tapa demasiado tiempo (error para explicar) | Plain wording | |
| balance display, balance readings | pantalla de la balanza, lecturas de la balanza | Plain wording; balanza from the glossary | |
| Formulas of oxides (landing page topic) | Fórmulas de los óxidos | Plain wording | |

## Metals Reactivity Lab (metals-reactivity-lab 1.0.7)

Mexican Spanish, tú. All strings are in metals-reactivity-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit terms used as listed: carga nuclear efectiva and its symbol Zeff (eff as a true subscript on the page; the Lab check writes the words out), electrones internos, electrones de valencia, electrones externos, nivel de energía, radio atómico, primera energía de ionización, ley de Coulomb, modelo de Bohr, grupo, periodo (no accent), fenolftaleína, ácido clorhídrico, hidróxido, vaso de precipitados, cronómetro, charola, lentes de seguridad, banco de palabras, Afirmación / Evidencia / Razonamiento, número de ensayo (semilla). Lesson titles from the live Spanish pages: Tendencias periódicas (periodos), Tendencias periódicas (grupos). Metal names are lowercase with the article in sentences (el sodio) and capitalized in buttons and tables. The table below is in the Style Kit glossary too, since v1.83.

Source check (December 3, 2026): the live Spanish lesson Tendencias periódicas (grupos) on zornscience.org was read in full, and the words it uses for the trials and the pull come first. Other sources were found through web search (the SEP Nueva Escuela Mexicana resource "Reactividad de los elementos alcalinos"; StudySmarter "Reactividad de los metales"; OpenStax Química 2e section 18.1 Periodicidad; LibreTexts Español "Carga nuclear efectiva" and CK-12 6.9 "Hidrógeno y metales alcalinos"; UNAM "Propiedades periódicas de los elementos" notes; UNAM CCH Manual de experimentos Química 3; the ACS Spanish guide "Seguridad en laboratorios académicos"; Universitat de València "Tema 2 Metales Grupo 1"; the Virtual Flame Test Lab already in this file). Search results gave titles and links, not whole pages, so the items marked "limited check" rest on plain wording or one or two sources.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Metals Reactivity Lab (title) | Laboratorio de reactividad de los metales | Noun-phrase title (Style Kit section 5); "Reactividad de los metales" (StudySmarter), "Reactividad de los elementos alcalinos" (SEP Nueva Escuela Mexicana). The worksheet title will be "Laboratorio virtual de reactividad de los metales" | |
| reactivity, more reactive | reactividad, más reactivo | SEP Nueva Escuela Mexicana; StudySmarter; OpenStax Química 2e 18.1; serie de actividad is already in the glossary. Differed: none found | |
| trial (one metal in one liquid) | prueba; to test = probar | Plain wording. The glossary's trial = ensayo is kept for a repeat of a measurement; here ensayo already means the run (número de ensayo), so a single metal drop is a prueba to keep the two apart | limited check |
| safety screen (safety shield) | pantalla de seguridad | ACS Spanish lab safety guide and Spanish school safety sheets (Junta de Andalucía) use pantalla for a protective screen; differed: pantalla protectora, escudo de seguridad (catalogs) | limited check |
| react completely, time to react completely | reaccionar por completo, tiempo para reaccionar por completo | Plain wording | |
| fizzes, bubbles | burbujea, burbujas; hydrogen gas = gas hidrógeno | The live Spanish lesson Tendencias periódicas (grupos) ("burbujea lentamente", "las burbujas son gas hidrógeno"); the Net Ionic Reactions Lab also says burbujas | |
| melts into a shiny ball | se derrite en una bolita brillante | The live Spanish lesson Tendencias periódicas (grupos): "se derrite en una bolita". Differed: se funde (UV Tema 2 Metales Grupo 1 and other Spain sources) | |
| zips around on the surface | corre por la superficie | The live Spanish lesson Tendencias periódicas (grupos). Differed: se desplaza por la superficie (estudyando, Spain sources) | |
| hisses | sisea (sisear) | RAE sisear; plain wording | limited check |
| crackles | chisporrotea (chisporrotear) | RAE chisporrotear (to throw sparks again and again); plain wording | limited check |
| pops (at the end) | truena (tronar) | Mexican everyday use of tronar for a small bang | limited check |
| lilac flame | llama lila | As in the Virtual Flame Test Lab (Llama de color lila pálido) | |
| floats, sinks to the bottom | flota, se hunde hasta el fondo | Plain wording | |
| oxide layer (on aluminum) | capa de óxido; capa delgada de óxido de aluminio | Already used in the Net Ionic Reactions Lab (capa de óxido de la superficie) | |
| pull (of the nucleus on an electron) | jalón; a stronger / weaker pull = un jalón más fuerte / más débil; the nucleus pulls = el núcleo jala | The live Spanish lesson Tendencias periódicas (grupos) ("jalón más débil", "jalón fuerte"); jalón is already in the glossary (v1.79). Differed: atracción (OpenStax Química 2e, LibreTexts Español) | |
| outer energy level | nivel de energía externo | From nivel de energía and electrones externos in the glossary | |
| energy to remove all the valence electrons | energía para quitar todos los electrones de valencia | Plain wording from energía de ionización | limited check |
| holds its electrons more tightly | sujeta sus electrones con más fuerza | The live Spanish lesson Tendencias periódicas (grupos) ("sujetan sus electrones de valencia con menos fuerza") | |
| Down a group / Across a period (part names) | Hacia abajo en un grupo / A lo largo de un periodo | The live Spanish lesson Tendencias periódicas (grupos) uses both ("Reactividad de los metales hacia abajo en un grupo", "disminuye a lo largo de un periodo") | |
| Periodic trends (landing page topic) | Tendencias periódicas | Live lesson titles | |

## Virtual Titration Simulator, Redox mode (titration-lab 1.3.13)

Mexican Spanish, tú. All strings are in titration-lab/data.js. The user supplied titulación, punto final, permanganato de potasio and sulfato de hierro(II); the rest below are new.

Source check (December 3, 2026): found through web search. The Universidad Nacional de Catamarca (UNCA, Argentina) Permanganimetría notes ("autoindicación", Fe(II) en medio ácido, MnO₄⁻ : Fe²⁺ de 1 a 5, "rosado pálido"); UNAM Facultad de Química (amyd.quimica.unam.mx) practice guides (acidular con H₂SO₄, "ligera tonalidad rosa"); the Universitat de València redox volumetry notes; a Xunta de Galicia permanganimetría handout and an Elortegui lab note (the permanganate is its own indicator). The Argentine and Spanish sources use "valoración"; the Style Kit and the live Mexican lessons use "titulación", so this lab does too. Spelling of colors is limited to one check because the sources split between "rosa" and "rosado" and between "violeta" and "violáceo"; Mexican school texts use "rosa" and "violeta".

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Redox titration (iron(II) with permanganate) | Titulación redox (hierro(II) con permanganato) | User-supplied terms; UNCA Titulaciones Redox and Permanganimetría | limited check |
| acidified (iron(II) sulfate) | acidificado (sulfato de hierro(II) acidificado) | UNAM guides say "acidular"; "acidificado" is the plain participle | limited check |
| permanganate is its own indicator | el permanganato es su propio indicador | UNCA ("autoindicación"); Elortegui lab note | |
| pale pink (the endpoint color) | rosa pálido | UNCA ("rosado pálido"); UNAM ("ligera tonalidad rosa") | limited check |
| purple (permanganate) | violeta | Elortegui and Xunta handouts ("violeta", "violáceo"); standard color name | limited check |
| fading purple | violeta que se desvanece | Plain wording | limited check |
| pale yellow (the iron(III) solution) | amarillo pálido | Plain wording | limited check |
| swirl the flask | agitar el matraz | Plain wording; matraz from the glossary (UNAM guides say "matraz Erlenmeyer") | |
| the color stays, the purple faded | el color se mantiene, el violeta se desvaneció | Plain wording | |
| 5 Fe²⁺ for every 1 MnO₄⁻ (mole ratio) | 5 Fe²⁺ por cada 1 MnO₄⁻; relación de 5 a 1 | UNCA (stoichiometry 1 to 5); plain wording | |
| mmol | mmol | Symbol, not translated (the labs already use it) | |
| Mn²⁺ nearly colorless | Mn²⁺ casi incoloro | UNCA ("casi incoloro, rosa muy pálido") | |
| Redox Lab check (TRLC) | Comprobación del laboratorio redox | Same pattern as the other Lab check labels | |

## Reaction Energy Lab, Cooling curve mode (reaction-energy-lab 1.3.0)

Mexican Spanish, tú. All strings are in reaction-energy-lab/data.js. From the Style Kit glossary (section 6): curva de enfriamiento, tramo plano, tramo inclinado, sobreenfriamiento, energía cinética, energía potencial, baño de hielo y sal, la bajada (the supercooling dip), ensayo (a run), punto de congelación, vaso de precipitados. The lab's existing words are kept: Tramo, Iniciar, Pausar, Reiniciar, Avance del tiempo (%), Comprobar, Tabla de datos. The rest below are new.

Source check (December 3, 2026): found through web search. Universidad Industrial de Santander thesis on lauric acid from palm kernel oil ("ácido láurico"); UNAM Facultad de Química, Propiedades coligativas practice guide (amyd.quimica.unam.mx), which builds a "curva de enfriamiento" of temperature against time and reads the freezing temperature where it holds constant; Lifeder ("ácido láurico", melts near 43 °C).

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| lauric acid | ácido láurico | UIS thesis; Lifeder; standard name (IUPAC: ácido dodecanoico) | limited check |
| Cooling curve (tab) | Curva de enfriamiento | Style Kit glossary | |
| Supercooling dip (checkbox) | Bajada por sobreenfriamiento | Style Kit glossary (la bajada; sobreenfriamiento) | |
| Label the segments | Etiqueta los tramos | Style Kit glossary (tramo); plain wording | |
| Kinetic energy changing / Potential energy changing | Cambia la energía cinética / Cambia la energía potencial | Glossary terms; plain wording | |
| KE / PE (short labels on the graph) | E. cinética / E. potencial | The lab's Spanish spells out energía cinética and energía potencial; shortened only on the graph | limited check |
| Not labeled | Sin etiqueta | Plain wording | |
| tap (a segment) | toca (un tramo) | Plain wording | |
| Skip to the end | Saltar al final | Same as the Freezing Point Depression Lab | |
| Right. / Not yet. (per segment after Check) | Correcto. / Todavía no. | Plain wording; todavía no as the lab's "not yet" | |
| Your label (Data table column) | Tu etiqueta | Plain wording | |
| a beaker of water at 20.0 °C | un vaso de precipitados con agua a 20.0 °C | Glossary (vaso de precipitados) | |
| lock into the solid (particles) | se acomodan en el sólido | Plain wording | limited check |
| jumps back up (the temperature after the dip) | sube de golpe | Plain wording | |
| Cooling curve Lab check (CCLC) | Comprobación del laboratorio (same label as the RLC check) | Shared Lab check labels word for word | |
| Lab check titles: Lauric acid freezing point, Energy on the flat segment, Twice the mass | Punto de congelación del ácido láurico, La energía en el tramo plano, El doble de masa | Noun-phrase titles (Style Kit section 5) | |

## Ion Ratio Lab (ion-ratio-lab 1.0.2)

Mexican Spanish, tú. All strings are in ion-ratio-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit terms used as listed: estructura de Lewis, electrones de valencia, catión, anión, ion (no accent), enlace iónico, enlace covalente, unidad fórmula, subíndice, red cristalina, octeto, relación (ratio), banco de palabras, Afirmación / Evidencia / Razonamiento, número de ensayo (semilla). Lesson title from the live Spanish page: Estructuras de Lewis. Element names are lowercase with the article in sentences (el magnesio) and capitalized at the start of a button or table cell; ion names follow the lesson (ion de sodio, ion cloruro, ion óxido, ion nitruro). The table below is in the Style Kit glossary too, since v1.85.

Source check (December 3, 2026): the live Spanish lesson Estructuras de Lewis (Química, unidad 3) on zornscience.org was read in full, and its words come first: diagramas de puntos de Lewis, lugares abiertos, ceder and pasar electrones, transferencia de electrones, corchetes, electrones perdidos / ganados. Other sources were found through web search (OpenStax Química 2e sections 2.6 and 7.1; SEP Nueva Escuela Mexicana material on ionic bonding, "ceder electrones", "se une un ion de calcio con dos iones de flúor"; UNAM CCH notes, "ion cloruro", "ion sodio"; the ACS Spanish activity with foam-sphere ion models). Search results gave titles and snippets, not whole pages, so the items marked "limited check" rest on plain wording.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Ion Ratio Lab (title) | Laboratorio de la relación de iones | Noun-phrase title (Style Kit section 5) with the glossary's ratio = relación. Differed: proporción (the live lesson, "proporción 1:1"; OpenStax Química 2e 2.6, "en la proporción de un ion Na+ por cada ion Cl-") | |
| smallest whole-number ratio | la relación más pequeña de números enteros | Already used in the Ionic Reaction Builder and the Lewis builder in this repository; glossary relación. Differed: la proporción más sencilla (OpenStax 2.6), cociente más sencillo (OpenStax 7.1), relación entera más sencilla (AP Chemistry Unit 1 practice here) | |
| give (valence electrons), lose / gain | ceder; perder / ganar; pasar (move one electron) | The live lesson ("Pasa los electrones", "ceden"); SEP Nueva Escuela Mexicana ("ceder electrones") | |
| open spot (in the octet) | lugar abierto | The live lesson ("lugares abiertos") | |
| sodium ion, chloride ion (and the other ions) | ion de sodio, ion cloruro; ion de calcio, ion de aluminio; ion óxido, ion nitruro, ion fosfuro, ion sulfuro, ion fluoruro, ion bromuro, ion yoduro | The live lesson; SEP Nueva Escuela Mexicana ("ion de calcio"); UNAM CCH ("ion cloruro"). Differed: ion sodio without de (UNAM CCH) | |
| paper cutout (of an ion) | recorte (de papel) | Plain wording; Mexican classroom use for a paper cutout | limited check |
| tab (on a cation cutout) | pestaña | Plain wording (RAE pestaña: a narrow strip that sticks out) | limited check |
| notch (in an anion cutout) | muesca | Plain wording (RAE muesca: a hollow cut to fit another piece) | limited check |
| the edges fit; check the fit | los bordes encajan; comprobar si encajan | Plain wording (RAE encajar) | limited check |
| tabs sticking out; empty notches | pestañas que sobresalen; muescas vacías | Plain wording | limited check |
| Lewis dot diagram | diagrama de puntos de Lewis | The live lesson; estructura de Lewis is in the glossary | |
| Gave 2 / Gained 2 (atom captions) | Cedió 2 / Ganó 2 | Plain wording | |
| Electron count; Total charge; Charge check | Conteo de electrones; Carga total; Revisión de cargas | Plain wording | |
| Round (Part 3), first try | Ronda, primer intento | As in the other labs' Lab check text ("al primer intento") | |

## Properties of Liquids Lab (liquid-properties-lab 1.0.6)

Mexican Spanish, tú. All strings are in liquid-properties-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit and lesson terms used as listed: FIM (fuerzas intermoleculares), puentes de hidrógeno, fuerzas de dispersión de London, dipolo-dipolo, polar, no polar, cohesión, tensión superficial, rapidez de evaporación, punto de ebullición, lo semejante disuelve a lo semejante (glossary form, with "a"), electrones, etanol, 1-butanol, tubo de ensayo, gotero, lentes de seguridad, inflamable, banco de palabras, Afirmación / Evidencia / Razonamiento, número de ensayo (semilla). Lesson title from the live Spanish page: Propiedades debidas a las fuerzas intermoleculares. Liquid names are lowercase with the article in sentences (el agua, el metanol) and capitalized without it in buttons and tables (Agua, Metanol); the page contracts "de el" and "a el" to "del" and "al" when a name fills a slot. The table below is in the Style Kit glossary too.

Source check (December 3, 2026): the live Spanish lesson Propiedades debidas a las fuerzas intermoleculares on zornscience.org was read in full, and its words come first ("caben tantas gotas sobre una moneda", puentes de hidrógeno, rapidez de evaporación). Other sources were found through web search: the ACS Spanish middle school chemistry chapter 5 lesson 2 activity sheet and lesson plan (water drops on a penny), the San Francisco Public Library science activity "Gotas encima de un centavo", the ICIQ outreach activity "Cúpula de agua", a U.S. Fish and Wildlife Service and 4-H bilingual water activity sheet, UNAM CCH "Identificación de grasas" lab notes, and IUPAC-based Spanish nomenclature for the alcohols. Search results gave titles and short excerpts, not always whole pages, so the items marked "limited check" rest on plain wording or one or two sources.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Properties of Liquids Lab (title) | Laboratorio de propiedades de los líquidos | Noun-phrase title (Style Kit section 5); "propiedades de los líquidos" is the usual chapter name in Mexican chemistry texts and in the lesson | |
| dome (of water on a penny) | cúpula | ACS Spanish ch. 5 lesson 2 activity sheet and lesson plan, SFPL "Gotas encima de un centavo", ICIQ "Cúpula de agua", FWS and 4-H bilingual sheet. Differed: montículo (also in the ACS lesson plan) | |
| spills (over the edge) | se derrama | ACS Spanish ch. 5 lesson 2, SFPL, ICIQ. Differed: se desborda (ACS, FWS sheet) | |
| drops on a penny | gotas sobre una moneda | The live Spanish lesson ("caben tantas gotas sobre una moneda"); moneda for penny as in the ACS Spanish sheets (moneda de un centavo) | |
| food coloring | colorante vegetal | Mexican everyday and school use. Differed: colorante alimentario (ICIQ, Spain) | limited check |
| stopper the tube | tapa el tubo; stopper = tapón | Plain wording. The glossary's "stopper (end of track) = tope" is a different sense | limited check |
| shake | agita (agitar) | UNAM CCH "Identificación de grasas" ("agita vigorosamente"); plain lab wording | |
| one layer, two layers | una capa, dos capas | The live Spanish lesson and glossary (capa) | |
| temperature drop, ΔT | descenso de temperatura | Follows the glossary pattern "descenso del punto de congelación" | |
| start temperature, lowest temperature | temperatura inicial, temperatura más baja | Plain wording | |
| temperature probe | sensor de temperatura; on the drawing and in sentences, sensor | Common in Mexican school lab guides for probeware (sensor de temperatura) | limited check |
| filter paper | papel filtro | Glossary and earlier labs | |
| The alcohol series | La serie de los alcoholes | Plain wording | |
| methanol, ethanol, 1-propanol, 1-butanol | metanol, etanol, 1-propanol, 1-butanol | IUPAC-based Spanish nomenclature; etanol and 1-butanol are already in the glossary | |
| acetone, isopropyl alcohol, mineral oil | acetona, alcohol isopropílico, aceite mineral | The live Spanish lesson | |
| cooled the probe the most / the least | enfrió más el sensor / lo enfrió menos | Plain wording | |
| Like dissolves like (Lab check title) | Lo semejante disuelve a lo semejante | Glossary form | |
| Lab check (LPLC) | Comprobación del laboratorio (same label as the other Lab checks) | Shared Lab check labels word for word | |
## Stoichiometry Yield Lab (stoichiometry-yield-lab 1.0.9)

Mexican Spanish, tú. All strings are in stoichiometry-yield-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit terms used as listed: reactivo limitante, reactivo en exceso, rendimiento teórico, rendimiento real, rendimiento porcentual, secado hasta masa constante, balanza, tarar, navecilla de pesaje, piseta, papel filtro, vaso de precipitados, relación molar, masa molar, ensayo. Lesson wording from the live Spanish lesson Reactivo limitante y en exceso (sobrante, se acaba primero, convierte a moles). Colors as in the other labs: verde azulado, café rojizo, incolora. The new terms below are in the Style Kit glossary too.

Source check (December 3, 2026): UNAM Facultad de Química, Química General I, práctica 14 (a yield practice: "embudo", "papel filtro", "seca en la estufa", "hasta que su masa sea constante", "rendimiento"); UNAM CCH Naucalpan, Química III lab manual ("limadura de hierro", "embudo de vidrio", "papel filtro", "piseta"); Revista Eureka sobre Enseñanza y Divulgación de las Ciencias, an aluminum and copper(II) chloride classroom practice ("papel de aluminio", "embudo y papel de filtro", the copper as a "sólido rojizo"). Pages were read in full through a fetch tool, except where marked limited check.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Stoichiometry Yield Lab (title) | Laboratorio de estequiometría y rendimiento | Noun-phrase title (Style Kit section 5); the worksheet title will be "Laboratorio virtual de estequiometría y rendimiento" | limited check |
| copper(II) chloride | cloruro de cobre(II) | Stock-system name as in the lessons and the glossary (sulfato de cobre(II), ion de cobre(II)) | |
| iron filings | limadura de hierro | UNAM CCH Naucalpan Química III manual | |
| aluminum foil | papel aluminio | Already in this file (charola de papel aluminio; the BTB Carbon Cycle Lab); Revista Eureka (Spain) says "papel de aluminio", Mexican usage drops the "de" | |
| funnel | embudo | UNAM QGI práctica 14; UNAM CCH; Revista Eureka | |
| drying oven | horno de secado | Same as the Gravimetric Analysis Lab, for consistency. UNAM QGI práctica 14 says "estufa" | |
| stirring rod | varilla de agitación | Same as the Gravimetric Analysis Lab | |
| drying (one round of drying); after drying 2 | secado; después del secado 2 | From the glossary's secado hasta masa constante, as calentamiento in the Crucible Oxide Lab | |
| Dry and weigh again | Secar y pesar otra vez | Plain wording, as Calentar, enfriar y pesar otra vez | |
| leftover (metal) | (metal) sobrante | Live Spanish lesson Reactivo limitante y en exceso | |
| pale green (solution) | verde pálido | Same pattern as rosa pálido and amarillo pálido in this file | |
| red-brown (copper) | café rojizo | Already in this file (rust-brown = café rojizo); Revista Eureka says "rojizo" | |
| fizz (aluminum in the solution, leftover metal in acid) | burbujear | Plain wording | limited check |
| Weigh the copper after one short drying (error to explain) | Pesar el cobre después de un secado corto (error para explicar) | Plain wording, as the Crucible Oxide Lab error | |
| anhydrous / dihydrate | anhidro / dihidrato | Standard IUPAC-based nomenclature | |
| Limiting reactant and percent yield (landing page topic) | Reactivo limitante y rendimiento porcentual | Glossary terms | |
| Lab check titles: Find the limiting reactant, Theoretical yield, Evidence in the beaker, Percent yield at constant mass, Over 100% | Encuentra el reactivo limitante, Rendimiento teórico, Evidencia en el vaso de precipitados, Rendimiento porcentual a masa constante, Mayor que 100% | Glossary terms; noun-phrase titles | |
## Molar Volume of Hydrogen Lab (molar-volume-lab 1.0.7)

Mexican Spanish, tú. All strings are in molar-volume-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit terms used as listed: volumen molar, TPE (never STP in Spanish), presión de vapor, ley de Dalton (de las presiones parciales), error porcentual, valor aceptado, cinta de magnesio, lijar, soporte universal, pinzas para bureta, menisco, vaso de precipitados, ácido clorhídrico, gas hidrógeno, burbujea, kelvin (lowercase), balanza, charola, lentes de seguridad, número de ensayo (semilla). Lesson title from the live Spanish page: Conversiones de 1 paso. The table below is in the Style Kit glossary too, since v1.84.

Source check (December 3, 2026): sources were found through web search and read in part (UNAM Facultad de Química Práctica 4 on the molar volume of hydrogen; Universidad de Granada práctica 6.2; OpenStax Química 2e section 9.3, Recolección de gases sobre el agua; a UNAM Facultad de Ingeniería lab guide). Items marked "limited check" rest on one source or plain wording.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Molar Volume of Hydrogen Lab (title) | Laboratorio de volumen molar del hidrógeno | Noun-phrase title (Style Kit section 5); UNAM Facultad de Química Práctica 4 (volumen molar del hidrógeno) | |
| gas measuring tube (eudiometer) | tubo graduado | Universidad de Granada. Differed: bureta de 50 mL sin llave (UNAM Facultad de Química); eudiómetro not found in school sources | |
| copper wire cage | espiral de alambre de cobre | Universidad de Granada (alambre de cobre acabado en espiral) | limited check |
| one-hole stopper | tapón con un orificio | Universidad de Granada | limited check |
| collected over water | recolectado sobre agua | OpenStax Química 2e 9.3; UNAM Facultad de Ingeniería | |
| barometric pressure, barometer | presión barométrica, barómetro | UNAM Facultad de Química; OpenStax Química 2e. Differed: presión atmosférica (Universidad de Granada, OpenStax, UNAM Facultad de Ingeniería); the lab says presión barométrica because students read it from the barometer | |
| water vapor pressure | presión de vapor del agua | UNAM Facultad de Química; Universidad de Granada; OpenStax Química 2e; UNAM Facultad de Ingeniería | |
| dry hydrogen | hidrógeno seco | UNAM Facultad de Química (H2 seco); OpenStax Química 2e (gas seco) | |
| line up the water levels | igualar los niveles del agua | UNAM Facultad de Química; OpenStax Química 2e. Differed: enrasar (Universidad de Granada) | |
| air bubble | burbuja de aire | UNAM Facultad de Química; Universidad de Granada | |
| upside down, tap the tube, close-up | boca abajo, dar golpecitos al tubo, vista de cerca | Plain wording | |
| Collect the hydrogen / Read the conditions / Find the molar volume (part names) | Recolectar el hidrógeno / Leer las condiciones / Encontrar el volumen molar | Plain wording | |
| Molar volume (landing page topic) | Volumen molar | Style Kit glossary | |
## Gas Discharge Tube Lab (gas-discharge-lab 1.0.4)

Mexican Spanish, tú. All strings are in gas-discharge-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit terms used as listed: tubo de descarga, espectroscopio, espectro de líneas, línea brillante, espectro de emisión, longitud de onda, frecuencia, fotón, constante de Planck, velocidad de la luz, nivel de energía, caída, diferencia de energía, vapor de mercurio, Desconocido X (here Desconocido A and Desconocido B), escala, banco de palabras, Afirmación / Evidencia / Razonamiento, número de ensayo (semilla). The lesson title Espectros de emisión is from the live Spanish page. Gas names are lowercase in sentences (el tubo de hidrógeno) and capitalized in buttons and tables. Una línea is feminine, so the color words that describe a line agree with it (una línea roja, amarilla, roja oscura). Unknown B's claim is two sentences ("contiene neón. También contiene sodio.") so it never reads "y hidrógeno", and the Lab check sorts each pair so hydrogen comes first. The table below is in the Style Kit glossary too, since v1.88.

Source check (December 3, 2026): the UTM (Universidad Tecnológica de la Mixteca, Oaxaca) Laboratorio de Física practice "Espectros de emisión" and two 3B Scientific Spanish manuals (Aparato de red para tubos espectrales 1000683/1000684 and experiment UE5020100 Espectros de líneas) were read in full. Search results gave titles only for the other pages, and the UNAM Fundamentos de espectroscopía manual has no spectral tube practice, so it is not counted. Items marked "limited check" rest on plain wording or one source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Gas Discharge Tube Lab (title) | Laboratorio de tubos de descarga | Noun-phrase title (Style Kit section 5) from tubo de descarga in the glossary. The worksheet title will be "Laboratorio virtual de tubos de descarga" | |
| (high-voltage) power supply | fuente de alimentación (de alto voltaje) | UTM Espectros de emisión ("Fuente de alimentación para lámpara espectral"); 3B Scientific 1000683/1000684 ("fuente de alimentación de los tubos espectrales"); 3B Scientific UE5020100 ("Fuente de alimentación de tubos espectrales"). Differed: fuente de poder (common in Mexico for a computer or DC supply, used by UNAM for a DC source, not for spectral tubes); aparato de red (3B product title, Spain) | |
| tube holder | soporte | 3B Scientific 1000683/1000684 ("soporte de contacto por muelle", "se inserta el tubo en soporte inferior"). Differed: montura (UTM, for a lamp mount), base (3B UE5020100) | limited check |
| marker (on the wavelength scale) | marcador; Marker position = Posición del marcador | Plain wording; none of the three manuals has an on-screen marker. Differed: cursor (software use) | limited check |
| record a line, Record this line | registrar una línea, Registrar esta línea | 3B Scientific UE5020100 ("Registro del espectro de líneas"); plain wording. Differed: grabar (UTM, for recording software data), anotar (used here for writing lines into the reference table) | limited check |
| turn on / turn off the power supply | encender / apagar la fuente de alimentación | UTM ("Conecte y encienda la fuente"); plain wording | |
| Unknown A, Unknown B | Desconocido A, Desconocido B | Desconocido X in the glossary (v1.62) | |
| Reference spectra | Espectros de referencia | Plain wording from espectro in the glossary | |
| glow (the tube's color) | color del brillo; the tube glows = el tubo brilla | Plain wording | limited check |
| line color words | violeta, azul violeta, azul verde, roja, azul, azul claro, cian, verde, amarilla, naranja, roja oscura (feminine, for una línea) | Plain wording; agreement with línea | limited check |
| glow color words | rosa morado, naranja rosado pálido, rojo anaranjado brillante, azul violeta pálido, amarillo anaranjado | Plain wording; describes el color del brillo | limited check |
| Previous line / Next line | Línea anterior / Línea siguiente | Plain wording | |
| Known gases / Identify the unknowns / Energy of a line / Explain it (part names) | Gases conocidos / Identifica los desconocidos / Energía de una línea / Explícalo | Plain wording | |
| Emission spectra (landing page topic) | Espectros de emisión | Live lesson title | |

## Biomolecules Food Testing Lab (biomolecules-lab 1.1.0)

Mexican Spanish, tú. All strings are in biomolecules-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit and live Unit 5 lesson terms used as listed: carbohidratos, azúcares simples, glucosa, almidón, lípidos, grasa, proteínas, clara de huevo, aceite vegetal, tubo de ensayo, gradilla, lentes de seguridad, ensayo (trial), número de ensayo (semilla), ejemplo resuelto, predicción, Comprobación del laboratorio. The lesson titles (Monómeros y polímeros, Carbohidratos, Lípidos, Proteínas) and the unit name Moléculas de la vida are from the live Spanish pages. Color words are masculine, since they describe el color (azul, rojo ladrillo, café amarillento). The table below is in the Style Kit glossary too.

Source check (December 5, 2026): the UNAM CCH Vallejo food-testing practice (Actividad 4, Nutrientes en los alimentos) and the CCH "Grasas" activity were found through search; their full pages and the UNICLA lab manual could not be opened from this environment (host blocked), so they count from their search excerpts only. Other sources: Universidad de Puerto Rico (UPR) and Universidad del Valle de Guatemala (UVG) biomolecule lab guides, IPN CECyT 11 practice sheets, Universidad Nacional del Litoral (UNL), Xunta de Galicia (Spain, used only as a tiebreaker), the Chile curriculum site and Universidad de Guadalajara. Items marked "limited check" rest on plain wording or one source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Biomolecules Food Testing Lab (title) | Laboratorio de biomoléculas en los alimentos | Noun-phrase title (Style Kit section 5); biomoléculas from the Unit 5 lessons | |
| Benedict's solution | reactivo de Benedict | UNAM CCH Vallejo Actividad 4; UPR; UVG. Differed: solución de Benedict (UNICLA) | |
| iodine solution (Lugol's) | lugol; in the reagent name, Lugol (solución de yodo) | UNAM CCH; UNICLA; Spanish-language lab guides. Differed: solución de yodo alone (plain wording, kept in parentheses) | |
| biuret reagent | reactivo de Biuret | UNAM CCH; Xunta de Galicia. Differed: solución de Biuret (UNICLA) | |
| brown paper (fat test) | papel estraza | UNAM CCH "Grasas". Differed: papel Kraft (product name), papel filtro (Universidad de Guadalajara, a different method) | |
| see-through (translucent) spot | mancha translúcida | UNAM CCH ("traslúcida"; the RAE accepts both spellings); UNL. Differed: none | |
| hold up to the light | a contraluz | UNL. Differed: al trasluz (UNAM CCH; same meaning) | limited check |
| hot-water bath | baño María | IPN CECyT 11; UPR. Differed: none | |
| brick red | rojo ladrillo | UPR; several Benedict guides. Differed: none | |
| orange | naranja | UNAM CCH ("precipitado naranja"). Differed: anaranjado (UPR) | |
| yellow-brown (iodine, no starch) | café amarillento | Plain Mexican usage of café for brown. Differed: amarillo (Greek university guide in Spanish) | limited check |
| blue-black | azul negro | Spanish lab guides ("azul-negro"). Differed: azul violeta (UNAM CCH) | |
| light violet / purple (biuret) | violeta claro / morado | Xunta (violeta); UVG (morado). Differed: lavanda (an English guide) | |
| negative / positive control | control negativo / control positivo | UPR; Chile curriculum site. Differed: none | |
| indicator | indicador | Plain science usage; UPR | |
| positive result | resultado positivo | UPR; plain wording | |
| simple sugar | azúcar simple | Live lesson Carbohidratos (azúcares simples) | |
| mystery food | alimento misterioso | Plain wording; the glossary keeps desconocido for an unknown sample, but a food reads better as misterioso for grade 9 | limited check |
| gelatin (unflavored) | grenetina | Common Mexican word for unflavored gelatin. Differed: gelatina (Spain and the flavored dessert in Mexico) | limited check |
| tortilla chips / peanuts | totopos / cacahuates | Mexican usage; UNAM CCH lists crema de cacahuate. Differed: maní (South America) | |
| potato, banana, avocado, cooked beans | papa, plátano, aguacate, frijoles cocidos | Mexican usage; UNAM CCH (aguacate) | |
| nonfat yogurt, melted butter, apple juice | yogur descremado, mantequilla derretida, jugo de manzana | Mexican usage | |
| spot plate | placa de toque | Spanish lab catalogs | limited check |
| test tube holder | pinzas para tubo de ensayo | Mexican lab equipment lists | |
| Key terms | Términos clave | Plain wording | |
| Row, Run the test, Run all four tests | Fila, Hacer la prueba, Hacer las cuatro pruebas (buttons use the infinitive) | Plain wording | |
| Sugar test / Starch test / Protein test / Fat test | Prueba de azúcares / Prueba de almidón / Prueba de proteínas / Prueba de grasas | UNAM CCH (prueba de ... for each nutrient) | |
| More / Same / Less / Fewer (predictions) | Más / Igual / Menos / Menos | Plain wording | |

## Homeostasis Feedback Loop Lab (homeostasis-lab 1.0.1)

Mexican Spanish, tú. All strings are in homeostasis-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit and live Unit 6 lesson terms used as listed: homeostasis, retroalimentación negativa, estímulo, respuesta, glucosa, ensayo (trial), número de ensayo (semilla), ejemplo resuelto, predicción, Comprobación del laboratorio. The lesson titles (Sistemas de órganos, Estímulo y respuesta) and the unit name Células y homeostasis are from the live Spanish pages. The table below is in the Style Kit glossary too.

Source check (December 5, 2026): UNAM Facultad de Medicina, Departamento de Fisiología (homeostasis practice: receptor, centro de control, efector); UNAM course slides on homeostatic control (insulina, glucagón, glucosa en sangre, retroalimentación negativa); UNAM DGB thesis repository (glucemia, homeostasis); IMSS bulletin (nivel de azúcar en la sangre, mg/dL); IPN repository (insulina producida en el páncreas, azúcar en la sangre); MedlinePlus en español (glucosa en la sangre, insulina); Estado de México and CDMX government health leaflets (golpe de calor, temperatura corporal); Kenhub en español and LibreTexts en español (OpenStax), used as tiebreakers. Items marked "limited check" rest on plain wording or one source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Homeostasis Feedback Loop Lab (title) | Laboratorio de homeostasis y retroalimentación | Noun-phrase title (Style Kit section 5); both words from the glossary | |
| sensor (in a feedback loop) | receptor | UNAM Facultad de Medicina (receptor, centro de control, efector); Coggle and LibreTexts Spanish diagrams. Differed: sensor (Kenhub en español) | |
| blood sugar | azúcar en la sangre | IMSS; IPN; MedlinePlus; Mexican press (El Financiero). Differed: glucosa en sangre (UNAM slides, MedlinePlus), glucemia (UNAM DGB, technical) | |
| normal range | rango normal | Mexican health press and leaflets (rango normal de glucosa); LibreTexts. Differed: valores normales (CDMX leaflet), rango óptimo (Kenhub) | |
| insulin / glucagon | insulina / glucagón | UNAM slides; IPN; MedlinePlus. Differed: none | |
| pancreas / liver | páncreas / hígado | UNAM; IPN; IMSS. Differed: none | |
| shivering (strong) | escalofríos (fuertes); verb temblar | UNAM-hosted physiology notes; Mexican health pages (IMSS-based symptom lists). Differed: tiritar (Spain) | |
| sweating (light, heavy) | sudoración (leve, abundante); verb sudar | UNAM-hosted physiology notes; Quirónsalud; Mexican health pages. Differed: transpiración (less common in school biology) | |
| body temperature | temperatura corporal | Estado de México and CDMX government leaflets; UNAM. Differed: none | |
| feedback loop | ciclo de retroalimentación | Kenhub en español; UNAM Facultad de Medicina (mecanismos de retroalimentación). Differed: bucle (LibreTexts translation), asa (medical texts) | limited check |
| control center | centro de control | UNAM Facultad de Medicina. Differed: centro integrador (some physiology texts) | |
| volunteer | voluntario | Plain wording | limited check |
| meal (small, medium, large) | comida (pequeña, mediana, grande) | Plain Mexican usage | |
| room (at 10 °C) | cuarto (a 10 °C) | Plain Mexican usage. Differed: habitación (Spain, formal) | |
| Higher / Same / Lower; Warmer / Same / Cooler (predictions) | Más alto / Igual / Más bajo; Más alta / Igual / Más baja | Plain wording; alto agrees with nivel, alta with temperatura | |
| a little / some / a lot / no change (hormone released) | poca cantidad / cantidad media / gran cantidad / sin cambio | Plain wording that needs no gender agreement with insulina or glucagón | limited check |
| sensor on / off | receptor encendido / apagado | Plain wording | |
| Body dashboard | Panel del cuerpo | Plain wording | limited check |

## Virtual Microscope and Cell Structure Lab (microscope-lab 1.0.2)

Mexican Spanish, tú. All strings are in microscope-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit and live Unit 6 lesson terms used as listed: célula, núcleo, organelo, pared celular, membrana celular, cloroplasto, mitocondria, aparato de Golgi, lisosoma, retículo endoplasmático rugoso (RE rugoso), vesícula, procariota, eucariota, aumento (the lessons' fórmula de aumento), micrómetro (µm), ATP, lugol, ensayo (trial), número de ensayo (semilla), ejemplo resuelto, predicción, Comprobación del laboratorio. The lesson titles (Teoría celular, Células procariotas y eucariotas, Organelos) are from the live Spanish pages. Spanish numbers have no thousands comma (4500 µm). The table below is in the Style Kit glossary too.

Source check (December 5, 2026): Universidad de Puerto Rico Mayagüez, El microscopio y la célula vegetal (campo visual, objetivos 4X, 10X, 40X, magnificación total); Universidad Autónoma de Sinaloa DGEP, Manual de prácticas Organismos, estructuras y procesos I (tornillo macrométrico y micrométrico, campos microscópicos, portaobjetos); UAEH Preparatoria 3 microscopy practice and Mexican school practice reports (epidermis de cebolla, mucosa bucal, azul de metileno); a Spanish-language Elodea practice (hoja de elodea, cloroplastos, portaobjetos, cubreobjetos). Items marked "limited check" rest on plain wording or one source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Virtual Microscope and Cell Structure Lab (title) | Laboratorio de microscopio virtual y estructura celular | Noun-phrase title (Style Kit section 5); estructura celular as in the Unit 6 lessons | |
| magnification | aumento | Live lessons (fórmula de aumento); UAS manual (menor y mayor aumento). Differed: magnificación (UPR Mayagüez) | |
| field of view | campo visual | UPR Mayagüez; UAS manual says campo microscópico. Differed: campo de visión (general usage) | |
| focus knob | tornillo de enfoque | UAS manual and UNAM-style guides name the tornillo macrométrico and micrométrico; one knob here, so tornillo de enfoque. Differed: perilla (some catalogs) | limited check |
| slide (the prepared sample) | muestra; Place the slide = Colocar la muestra | Plain wording for grade 9; manuals say preparación or portaobjetos for the glass. Differed: laminilla (some Mexican labs) | limited check |
| in focus / out of focus | enfocado / desenfocado | Plain usage; manuals say enfocar | |
| onion skin | epidermis de cebolla | UAEH practice; Mexican school practice reports. Differed: piel de cebolla (everyday) | |
| cheek cells | células de la mejilla | Plain wording for grade 9. Differed: células de la mucosa bucal (university protocols) | limited check |
| Elodea leaf | hoja de elodea | Spanish-language Elodea practices | |
| yogurt bacteria | bacterias del yogur | yogur as in the Biomolecules lab (yogur descremado) and the RAE. Differed: yogurt (common Mexican spelling) | |
| scale bar | barra de escala | Plain science usage | limited check |
| stage (of a microscope) | platina | UAS manual (los de la platina) | |
| packages of protein | paquetes de proteína | Plain wording | limited check |
| stopped (organelle) | detenido, detenida | Plain wording; agrees with each organelle (lisosomas detenidos, mitocondrias detenidas) | |
| wastes and old parts | desechos y partes viejas | Plain wording; the live Organelles lesson says desechos | |
| Broken organelle (part title) | Organelo descompuesto | Plain wording; organelo from the lessons | limited check |
| More / Bigger / Same / Fewer / Smaller / Less (predictions) | Más / Más grande / Igual / Menos / Más pequeña / Menos | Plain wording; pequeña agrees with célula | |

## Energy Pyramid and Trophic Cascade Lab (energy-pyramid-lab 1.0.2)

Mexican Spanish, tú. All strings are in energy-pyramid-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit and live Biology Unit 1 and Unit 3 lesson terms used as listed: nivel trófico, pirámide de energía, regla del 10 por ciento, productor, consumidor primario, secundario y terciario, depredadores del tope, cadena alimenticia, respiración celular, cascada trófica, especie clave, nutrias marinas, erizos de mar, kelp, páramos de erizos, estrellas de mar, mejillones, costa rocosa, pasto, saltamontes, ratones, serpientes. The lesson titles (Pirámides de energía, Productores, consumidores y redes tróficas, Depredadores, presas y especies clave) are from the live Spanish pages. Spanish numbers have no thousands comma (10000 kcal), so the lab writes 10000 where the live lesson writes 10,000. Each prediction measure carries its own article ("¿cómo será la energía almacenada?"), so the question agrees with feminine and plural measures. The table below is in the Style Kit glossary too.

Source check (December 5, 2026): the live ZornScience Spanish lessons (Pirámides de energía; Depredadores, presas y especies clave); HHMI BioInteractive Cascadas tróficas (guía del educador, which says bosques de algas pardas); WWF en español on sea otters and kelp (nutrias marinas, bosques de kelp); ECOticias on the Monterey urchin outbreak (bosques de algas, erizos); National Geographic en Español on Robert Paine (estrella de mar, especie clave); LibreTexts Español (CK-12 and Boundless) on trophic levels and ecological pyramids. Items marked "limited check" rest on plain wording or one source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Energy Pyramid and Trophic Cascade Lab (title) | Laboratorio de pirámide de energía y cascada trófica | Noun-phrase title (Style Kit section 5); both terms from the live lessons | |
| drought year | año de sequía | sequía is the RAE and general science word for drought; Normal year = Año normal | |
| wet year | año lluvioso | Plain wording | limited check |
| very dry year | año muy seco | Plain wording | limited check |
| study area | área de estudio | Plain science usage in field ecology | limited check |
| snails | caracoles | RAE; general Spanish science usage | |
| seaweed | algas marinas; clumps of seaweed = matas de algas marinas | General usage (WWF en español, National Geographic en Español). Differed: algas alone (common shorthand) | |
| kelp forest | bosque de kelp | Live lesson uses kelp; WWF en español says bosques de kelp. Differed: bosque de algas pardas (HHMI), bosque de algas (ECOticias), quelpo (rare) | |
| kelp plants | plantas de kelp | Plain wording for grade 9 (kelp is a large alga, not a true plant) | limited check |
| Mussels covered the rocks | Los mejillones cubrieron las rocas | mejillones from the live lesson; National Geographic en Español on Paine | |
| kilocalories (kcal) | kilocalorías (kcal) | RAE; SI symbol unchanged | |

## Meiosis and Crossing Over Lab (meiosis-lab 1.0.2)

Mexican Spanish, tú. All strings are in meiosis-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit and live Biology Unit 10 and Unit 7 lesson terms used as listed: meiosis I, meiosis II, mitosis, cromosoma, cromosomas homólogos, diploide, haploide, gameto, cigoto, óvulo, espermatozoide, progenitor, alelo, tétrada, entrecruzamiento, distribución independiente, fecundación, no disyunción, trisomía 21, reducción a la mitad, unidades de ADN. The lesson titles (Meiosis, Trastornos cromosómicos y cariotipos, Mitosis) are from the live Spanish pages. Each Spanish prediction measure carries its own article ("¿cómo será el número de tipos de gametos?"). The table below is in the Style Kit glossary too.

Source check (December 5, 2026): the live ZornScience Spanish lessons (Meiosis; Trastornos cromosómicos y cariotipos: "no disyunción"); UNAM Facultad de Medicina (Revista de la Facultad de Medicina) on meiosis reducing the genetic information by half; a UNAM CCH meiosis guide (tétrada, entrecruzamiento) and its pipe-cleaner simulation; Universidad de Granada genetics notes (entrecruzamiento separates linked genes); Mexican university notes (Govea, Recombinación genética) on independent separation of homologs. Items marked "limited check" rest on plain wording or one source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Meiosis and Crossing Over Lab (title) | Laboratorio de meiosis y entrecruzamiento | Noun-phrase title (Style Kit section 5); entrecruzamiento as in the live Meiosis lesson, UNAM CCH and Universidad de Granada. Differed: sobrecruzamiento and crossing over (some university texts) | |
| copying (of the DNA, before meiosis) | copiado; Before copying = Antes del copiado | Live Meiosis lesson (Antes del copiado, Después del copiado). Differed: replicación or duplicación del ADN (university texts) | |
| model cell | célula modelo | Plain wording | limited check |
| new combination / old combinations (of alleles) | combinación nueva / combinaciones originales | Live lesson (nuevas combinaciones de alelos; los cromosomas originales). Differed: recombinantes and parentales (university genetics) | |
| squares (on the model chromosome) | cuadros | Plain Mexican usage for the squares of a grid | limited check |
| Meiosis tracker | seguimiento de la meiosis | Plain wording | limited check |
| Halving the chromosomes (part title) | Reducción a la mitad de los cromosomas | Live lesson (Reducción a la mitad) | |
| Error in meiosis I / II | Error en la meiosis I / II | Plain wording; no disyunción from the live Chromosomal Disorders lesson | |
| wrong number (of chromosomes) | número incorrecto | Plain wording; the live lesson says "no tiene el número usual" | limited check |
| from the mother / from the father | de la madre / del padre | Plain wording; progenitor in the lesson text | |

## Leaf Disk Lab and Population Sampling Lab checks (leaf-disk-lab 1.2.3, population-sampling-lab 1.5.0)

Mexican Spanish, tú. The Lab check strings are in leaf-disk-lab/data.js and population-sampling-lab/data.js; the shared Lab check labels match the other lab checks. Both labs keep their own existing terms (Leaf Disk: ensayo, discos, bicarbonato; Population Sampling: cuadro, marcados, captura, al azar, prado, estanque; the lab now says marcar, marcados and marcas to match the Style Kit glossary).

Source check (December 6, 2026): the SEP Aprende en Casa secundaria Matemáticas guide (rango as a measure of dispersión, more spread = más disperso) and a study of dispersion measures in Mexican secundaria textbooks. No Mexican source for "fair test" in secundaria science turned up in search, so the wording follows the labs' existing "comparación justa".

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| a fair test (question title) | Un experimento justo | The Leaf Disk Lab already says "comparación justa"; no source found for another term | limited check |
| spread (of estimates) | dispersión ("una dispersión mayor") | SEP Aprende en Casa secundaria Matemáticas; textbook study of medidas de dispersión | |
| closer together | más cercanas entre sí | Plain wording | |
| dimmer light | luz menos intensa | Matches the lab's "intensidad de la luz" | |

## First-group Lab checks (physics-graphing-lab 1.2.0, circuit-builder 1.2.2, equipotential-lab 1.3.2, faraday-lab 1.3.2)

Mexican Spanish, tú. The Lab check strings are in each lab's data.js; the shared Lab check labels match the other lab checks. Each lab keeps its own existing terms: Physics Graphing (control deslizante Tiempo, lectura de Posición / Velocidad / Tiempo, carrito), Circuit Builder (pila, foco, resistor, multímetro, modo Corriente / Voltaje, en serie, en paralelo, rama), Equipotential (punta, voltímetro, campo eléctrico, punto medio, Shift, flechas), Faraday (Soltar los imanes, Revisar la caída, cobre con ranura, corrientes parásitas, rapidez terminal, intensidad del imán).

Source check (December 6, 2026): the RAE Diccionario panhispánico de dudas (barra) and the Unicode Spanish names for U+002F (barra, diagonal, inclinada); Lenovo, IONOS and Adobe Latin America help pages for the Shift key (Mayús).

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| the slash (in "0.00 s / 3.55 s") | la barra diagonal | RAE DPD (barra); Unicode Spanish names (diagonal, barra inclinada). Mexican usage says "diagonal"; "barra diagonal" is understood in both | |
| Shift + Left Arrow (key press) | Shift + flecha izquierda | The lab's existing Spanish keyboard help says "Mantén presionada Shift"; Latin American keyboards usually print Shift or ⇧. Differed: Mayús (Lenovo, IONOS, Adobe and Microsoft help, mostly Spain) | |
| the battery has to supply (current) | la pila tiene que suministrar | Plain wording; suministrar corriente is standard in Mexican physics texts | limited check |
| a stronger magnet | un imán más intenso | Matches the lab's "intensidad del imán" | |
| What does the meter show? / the readout show? | ¿Qué marca el medidor? / ¿Qué marca la lectura? | Plain wording, as in the other Lab checks | |

## Is This Water Safe? Copper Dilution Lab (water-safe-lab 1.0.7)

Mexican Spanish, tú. All strings are in water-safe-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: solución concentrada (stock solution, not solución madre), matraz aforado, línea de aforo, pipeta volumétrica, solución estándar and estándares (not solución patrón), colorímetro, absorbancia, curva de calibración, alícuota, sulfato de cobre(II), agua destilada, menisco, vaso de precipitados, masa molar, número de ensayo. The Solutions Lab and the Beer's Law Lab already use línea de aforo, estándar, agua destilada and marcar for a reading, and this lab matches them.

Source check (December 7, 2026): the US EPA Spanish fact sheet on the Lead and Copper Rule Improvements and the Washington State Department of Health Spanish public notices for the Lead and Copper Rule (nivel de acción, 1.3 mg/L); Expansión (Mexico City) and Profeco coverage on drinking water (agua de la llave); Hanna Instruments Spanish product sheets for copper photometers (método del bicinconinato, color púrpura) and a Hanna Spanish photometer manual (a reading above the range means dilute the sample and measure again); Wikipedia and Lifeder on the dilution factor and the alícuota. Items marked "limited check" rest on plain wording or one kind of source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Is This Water Safe? Copper Dilution Lab (title) | ¿Es segura esta agua? Laboratorio de dilución de cobre | A question plus a noun phrase; no infinitive or "Cómo" (Style Kit section 5) | |
| action level (for copper) | nivel de acción | EPA Spanish LCRI fact sheet; Washington DOH Spanish Lead and Copper notices. Differed: Mexican norms (NOM-127-SSA1) say límite permisible for their own limits | |
| tap (faucet); tap water | llave; agua de la llave | Expansión and Profeco coverage (agua de la llave); Mexican usage. Differed: grifo (Spain, and once in Expansión) | |
| dilution factor | factor de dilución | Wikipedia (ratio of aliquot volume to final volume) and Spanish lab manuals | limited check |
| Over range (colorimeter display) | fuera de rango (display: Fuera de rango) | Hanna Spanish photometer manual (dilute the sample and measure again when a reading is above the range) | limited check |
| color reagent (bicinchoninate) | reactivo de color (bicinconinato) | Hanna Spanish copper reagent sheets (método del bicinconinato, color púrpura) | |
| water quality technician | técnico de calidad del agua | Plain wording | limited check |
| above the limit / below the limit | por encima del límite / por debajo del límite | Plain wording; matches "está por encima" in the other labs | |
| safe (to drink) | segura (para beber) | Plain wording; agrees with agua | |
| calibrate the colorimeter; Calibrated | calibra el colorímetro; Calibrado | Beer's Law Lab (curva de calibración) | |
| sentence frames | inicios de oración | Plain wording | limited check |

## Elevator Scale Lab (elevator-lab 1.1.0)

Mexican Spanish, tú. All strings are in elevator-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js) and the header strings match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: velocidad, rapidez, aceleración, fuerza normal, peso, fuerza neta, diagrama de cuerpo libre, peso aparente, en reposo, hacia arriba, hacia abajo. Velocity and speed stay apart: velocidad is the signed vector, and a change in speed is aumenta su rapidez or disminuye su rapidez, as in the Physics Graphing Lab. The live Spanish lessons Segunda ley de Newton, Fuerza neta, Diagramas de cuerpo libre and Masa y peso (Física) and 2.5 Segunda ley de Newton and 2.6 Fuerza gravitacional (Física 1) were read and their words come first: báscula (Física 1: "Una báscula marca la fuerza normal", báscula de baño), elevador, peso aparente, fuerza normal. The scale's number is always the lectura de la báscula; peso aparente appears only in the final summary, after the reading is understood as the normal force. Balanza (a pan balance) and dinamómetro (a spring scale) are not used for the bathroom scale. F_N, F_g and F_net keep their subscripts.

Source check (December 12, 2026): the live ZornScience lessons named above, in Spanish. Items marked "limited check" rest on plain wording or one kind of source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Elevator Scale Lab (title) | Laboratorio del elevador y la báscula | Glossary báscula; noun phrase like the other lab titles | |
| bathroom scale | báscula de baño | Live Física 1 lesson 2.6 ("¿Qué marca una báscula de baño?") | |
| scale reading | lectura de la báscula | Live Física 1 lessons 2.5 and 2.6 ("Una báscula marca la fuerza normal"); lectura as for other instruments in this file | limited check |
| apparent weight | peso aparente | Glossary; live Física 1 lesson 2.6 | |
| elevator | elevador | Live Física 1 lessons 2.5 and 2.6 (Mexican usage; ascensor is used in Spain) | |
| ride (one trip of the elevator) | recorrido | Plain wording | limited check |
| going up; going down | sube; baja | Live Física 1 lessons 2.5 ("un elevador que sube aumentando su rapidez") and 2.6 ("un elevador que baja aumentando su rapidez") | |
| speeds up; slows down; steady speed | aumenta su rapidez; disminuye su rapidez; rapidez constante | Physics Graphing Lab in this file; glossary rapidez | |
| rider (the person on the scale) | pasajero | Plain wording | limited check |
| comparison table; pin a ride to the table; clear the table | tabla de comparación; agregar un recorrido a la tabla; vaciar la tabla | Plain wording (agregar for "pin", so no new verb is needed) | limited check |
| transfer (the final, reversed ride) | transferencia | Plain wording, as a section label | limited check |
| lobby (ground floor) | planta baja | Plain wording (Mexican usage) | limited check |
| the forces balance | las fuerzas están equilibradas | Hooke's Law Lab (equilibrada) | |

## Population Growth Lab (population-growth-lab 1.0.2)

Mexican Spanish, tú. All strings are in population-growth-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: levadura, microscopio, cámara lenta, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. The live Spanish lessons 8.3 and 8.4 of AP® Biology were read and their words come first: capacidad de carga, crecimiento exponencial y logístico, curva en forma de J y en forma de S, tasa de crecimiento per cápita, tasa máxima de crecimiento per cápita, densidad de población, factores dependientes e independientes de la densidad, retroalimentación negativa, aglomerada, heladas fuertes, inundaciones, eventos abióticos, venados, manada, caldo and rebasar K. Lenteja de agua for duckweed is the site's word (the Road Salt and Duckweed lab). The symbols r_max, N, K and dN/dt stay as written; the page shows r_max with a subscript, and the plain text notes and the Lab check write rmax.

Source check (December 22, 2026): Universidad Nacional de Colombia (Revista Colombiana de Biotecnología, Lemna minuta: frondas, tiempo de duplicación); Uniminuto (Lemna minor, lenteja de agua, número de frondas, modelo logístico); Revista Mexicana de Ciencias Pecuarias on SciELO México and FAO AGRIS (lenteja de agua); Chile's Currículum Nacional (lentejas de agua, crecimiento exponencial); Universidad de Valencia, Universitat Politècnica de València and Lifeder (cámara de Neubauer, diluciones al décimo); Algor Education and Sigma-Aldrich in Spanish (hemocitómetro); Universidad Libre de Colombia (caldo nutritivo, Saccharomyces cerevisiae); two UNAM theses (matraces con agitación orbital, cultivo de levaduras); LibreTexts Español, OpenStax Biología and Kimball Biología (factores dependientes de la densidad: depredación, enfermedades; factores independientes: congelaciones, inundaciones); LibreTexts Español, Omni Calculator and UNICEN (tiempo de duplicación). Items marked "limited check" rest on plain wording or one kind of source. Mexican pages were preferred; where none was found, the term most of the Spanish-language sources agreed on was used.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Population Growth Lab (title) | Laboratorio de crecimiento de poblaciones | Style Kit section 5 title pattern; live lesson 8.3 (crecimiento de la población) | |
| duckweed | lenteja de agua | The site's Road Salt and Duckweed lab; Uniminuto, SciELO México, FAO AGRIS, Currículum Nacional (Chile) | |
| frond (of duckweed) | fronda | UNAL (Lemna minuta), Uniminuto (Lemna minor) | |
| hemocytometer | hemocitómetro; first mention hemocitómetro (cámara de Neubauer) | Algor Education, Sigma-Aldrich (hemocitómetro). Differed: cámara de Neubauer (Universidad de Valencia, UPV, Lifeder); the lab's grid and 0.000004 mL squares are a Neubauer ruling, so the first mention gives both | |
| square (of the hemocytometer grid) | cuadro | Universidad de Carabobo guide via search (25 cuadros). Differed: cuadrado (UV, USP) | limited check |
| 1 in 10 dilution | dilución 1 en 10 | Plain wording that follows the English. Differed: 1:10 or al décimo (UPV, Universidad Libre); the colon ratio is avoided so it is not read as a time | limited check |
| flask; shaker | matraz; agitador | UNAM theses (matraces, agitación orbital) | |
| broth | caldo | Live lesson 8.4; Universidad Libre (caldo nutritivo) | |
| starvation | inanición | Real Academia Española (inanición); plain wording. No source found that names it as a separate factor; OpenStax Spanish lists competencia por recursos | limited check |
| hard winter | invierno crudo | Plain wording. Hard freeze stays helada fuerte as in live lesson 8.4 | limited check |
| hard freeze; flood | helada fuerte; inundación | Live lesson 8.4; Kimball Biología on LibreTexts Español (congelaciones, inundaciones) | |
| wolves | lobos | Plain wording | |
| doubling time | tiempo de duplicación | UNAL, LibreTexts Español (Ciencias Ambientales), Omni Calculator, UNICEN | |
| Crowding (part name) | Aglomeración | Live lesson 8.4 (aglomerada); noun form of the same word | limited check |
| deer; herd | venados; manada | Live lesson 8.4 | |
| Island A; Island deer | Isla A; Venados de la isla | Plain wording, as with Planeta X and Plásmido X | |

## Angular Momentum Lab (angular-momentum-lab 1.0.2)

Mexican Spanish, tú. All strings are in angular-momentum-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: momento angular, impulso angular, torca (never torque), inercia rotacional, velocidad angular, brazo de palanca, energía cinética, tornamesa, carrete, sensor de fuerza, riel, jalón, línea de mejor ajuste, pendiente, cámara lenta, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo, tu docente. The live Spanish lessons 6.1, 6.3 and 6.4 of Física 1 (AP® Physics 1) were read and their words come first: patinadora artística, recoge los brazos, colisiones rotacionales, energía térmica. Carrete, masas móviles and the torca wording match the Torque and Rotation Lab.

Source check (December 22, 2026): a UNAM DGB thesis on tachometers (tacómetro, for a device that reads rotational speed); a Universidad de Sonora and a USAC physics lab manual in the same search (tacómetro); the Style Kit glossary and the live lessons for every other science word. Searches for a Spanish-language ring-drop or rotating-stool practice found only English sources (PASCO, Ship, WWU, Purdue, UTexas) and a Universidad Nacional de Cuyo practice with a different setup, so the remaining words are plain wording and marked limited check.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Angular Momentum Lab (title) | Laboratorio de momento angular | Style Kit section 5 title pattern; glossary momento angular | |
| tachometer | tacómetro | UNAM DGB thesis; Universidad de Sonora and USAC lab manuals. No UNAM practice with a tachometer was found | limited check |
| hollow axle (the masses' rods run through it) | eje hueco | Plain wording (eje, as in the glossary's eje de rotación) | limited check |
| pull handle (on the masses' strings) | manija para jalar | Plain wording; jalar as in the glossary's jalón | limited check |
| ring (dropped on the turntable) | anillo | Plain wording | limited check |
| starting spin | giro inicial | Interface wording | limited check |
| Wheel X; Ring X (unknowns) | Rueda X; Anillo X | Same pattern as Masa X and Objeto X (Torque and Rotation Lab); labels | |
| trapezoid (area under the force graph) | trapecio | Standard geometry term | |
| pull (of the string) | jalón | Style Kit glossary (jalón, v1.79) | |
| turntable | tornamesa | Style Kit glossary. Differed: plato giratorio, plataforma giratoria (not used) | |

## Chi-Square Genetics Lab (chi-square-genetics-lab 1.0.1)

Mexican Spanish, tú. All strings are in chi-square-genetics-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: chi cuadrada, grados de libertad, valor crítico, no se rechaza la hipótesis nula, cruza dihíbrida, cruza de prueba, genes ligados, frecuencia de recombinación, unidad de mapa, tipos parentales, descendientes, cámara lenta, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. The live Spanish lessons 5.3 and 5.4 of AP® Biology were read and their words come first: se distribuyen de forma independiente, entrecruzamiento, descendientes recombinantes, mapas de genes, progenitores, cuadro de Punnett, 9:3:3:1. Alas vestigiales and alas normales are the Fruit Fly Genetics Lab's words, and entrecruzamiento is also the Meiosis Lab's. Gene symbols (b, vg, cn, pr, R, Su) and alleles (b+, vg+) stay as written.

Source check (December 22, 2026): INIFAP (mazorca, grano, grano rugoso, maíz dulce); Revista Fitotecnia Mexicana (mazorca, grano, maíz dulce); Universidade de São Paulo Spanish practical (cuerpo negro, cuerpo gris); a Universidad de Oviedo fruit fly handout (ojos cinabrio); UNAM CCH (tipo silvestre); Universidad de Granada and Universidad de Oviedo genetics notes (doble entrecruzamiento). Terms marked limited check rest on plain wording or one source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Chi-Square Genetics Lab (title) | Laboratorio de genética y chi cuadrada | Style Kit section 5 title pattern; Style Kit glossary (chi cuadrada) | |
| ear of corn; kernel | mazorca; grano | INIFAP, Revista Fitotecnia Mexicana. Differed: elote (the fresh ear eaten as food in Mexico) | |
| purple; yellow (kernels) | morado; amarillo | Plain wording | limited check |
| smooth; wrinkled (kernels) | liso; rugoso | INIFAP (grano rugoso); liso y rugoso as for Mendel's peas. Differed: arrugado in some texts | |
| sweet corn | maíz dulce | INIFAP, Revista Fitotecnia Mexicana | |
| gray body; black body | cuerpo gris; cuerpo negro | USP Spanish practical | |
| cinnabar eyes | ojos cinabrio | Universidad de Oviedo fruit fly handout | limited check |
| purple eyes | ojos púrpura | Plain wording | limited check |
| wild type | tipo silvestre | UNAM CCH. For the worksheets; the page writes b+ and vg+ | |
| double crossover | doble entrecruzamiento (the viewer button says Dos entrecruzamientos) | Universidad de Granada, Universidad de Oviedo | |
| crossover viewer | visor de entrecruzamientos | Plain wording built from entrecruzamiento (lesson 5.4, Meiosis Lab) | limited check |
| vial (of flies) | frasco | Plain wording. Differed: vial (catalog word) | limited check |
| egg (from the F1 mother) | óvulo | Style Kit glossary (óvulo); espermatozoide for sperm | |
| map units | unidades de mapa | Style Kit glossary (unidad de mapa, centimorgan); the lab does not use centimorgan | |
| self-pollinated | se autopolinizó | Style Kit glossary (autopolinización, Hardy-Weinberg Lab) | |
| tally | conteo | Hardy-Weinberg Lab (conteo) | |
| dish (for sorted flies) | caja de Petri | Style Kit glossary (caja de Petri) | |

## Gel Electrophoresis and Restriction Mapping Lab (gel-electrophoresis-lab 1.0.0)

Mexican Spanish, tú. All strings are in gel-electrophoresis-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: electroforesis en gel, escalera de ADN (marcador de peso molecular), solución amortiguadora (never buffer or tampón), enzima de restricción, plásmido, repeticiones cortas en tándem, perfil de ADN (the glossary's word for a DNA profile, used for the DNA fingerprint), escala logarítmica, cámara lenta, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. The live Spanish lesson 6.8 of AP® Biology was read and its words come first (pozos for the wells, carga negativa por los fosfatos). In Spanish the ladder lane is labeled M (marcador) instead of L.

Source check (December 22, 2026): Universidad de Guanajuato (UGTO) and Universidad de Puerto Rico en Mayagüez (UPRM) electrophoresis practices; LibreTexts Español, Analizando ADN; Universidad Nacional de Cuyo (UNCuyo) and a Xunta de Galicia school guide; a nesper94 electrophoresis guide and a Pontificia Universidad Católica del Perú (PUCP) thesis; Thermo Fisher Scientific México application pages; a Benemérita Universidad Autónoma de Puebla (BUAP) thesis; the Universidad de Granada genetics practice manual; the NHGRI Spanish glossary on genome.gov; Science in School (EIROforum) in Spanish; Dialnet articles on DNA fingerprinting; a Cold Spring Harbor Laboratory (DNA Learning Center) practice in Puerto Rican Spanish; a Panamanian forensic genetics article. espanol.libretexts.org could not be opened from the build machine, so its wording was taken from search results only. Items marked "limited check" rest on plain wording or one kind of source. Mexican pages were preferred; where none was found, the term most of the Spanish-language sources agreed on was used.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Gel Electrophoresis and Restriction Mapping Lab (title) | Laboratorio de electroforesis en gel y mapas de restricción | Style Kit section 5 title pattern; glossary (electroforesis en gel) | |
| well (in the gel) | pozo | UGTO, UPRM, LibreTexts Español (Analizando ADN). Differed: pocillo (UNCuyo, Xunta de Galicia guide) | |
| loading dye | colorante de carga | UGTO wording (colorante); plain wording. Differed: buffer de carga (UPRM), tampón de carga (Xunta de Galicia); buffer and tampón are avoided because the glossary uses solución amortiguadora | limited check |
| power supply | fuente de poder | nesper94 guide, PUCP thesis, UGTO; the site's Electrochemistry and Series Plating labs use it for a DC supply. Differed: fuente de corriente (UNCuyo); fuente de alimentación (Spain, and the Style Kit's word for the Gas Discharge lab's high-voltage supply) | |
| gel box | cámara de electroforesis | UGTO (cámara horizontal de electroforesis) | |
| black lead; red lead | cable negro; cable rojo | Plain wording | limited check |
| standard curve | curva estándar | The Style Kit notes that the live Beer's law pages use curva estándar. Differed: curva de calibración (Thermo Fisher México, and the Style Kit's chemistry table for a calibration curve). Kept curva estándar because the lab builds the curve from a ladder of standards | limited check |
| restriction map; double digest | mapa de restricción; digestión doble | Universidad de Granada genetics manual | |
| DNA fingerprint | perfil de ADN | Style Kit glossary (DNA profile = perfil de ADN), kept for consistency. Differed: huella genética (NHGRI Spanish glossary, Science in School in Spanish, Dialnet articles), huella de ADN (news sources) | |
| suspect; crime scene | sospechoso; escena del crimen | NHGRI glossary, CSHL Puerto Rico practice, Science in School in Spanish | |
| tandem repeats (short tandem repeats) | repeticiones cortas en tándem | Style Kit glossary (repeticiones cortas en tándem, STR). Differed: repeticiones en tándem (NHGRI glossary, a Panamanian forensic article) | |
| bp (base pairs) | pb (pares de bases) | Thermo Fisher México, BUAP thesis | |
| stain the gel; stained gel | tiñe el gel; gel teñido | nesper94 guide (colorante de ADN), UGTO | |
| log scale | escala logarítmica | Plain mathematical wording | |
| lane | carril | UGTO, UPRM | |
| Plasmid X; Sample A; Suspect 1 | Plásmido X; Muestra A; Sospechoso 1 | Plain wording, as with Planeta X and Carrito X in the physics labs | |

## Water Potential and Transpiration Lab (water-potential-lab 1.0.1)

Mexican Spanish, tú. All strings are in water-potential-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: vaso de precipitados, balanza, portaobjetos, campo visual (as in the Virtual Microscope lab), microscopio, sacarosa, solución (never disolución for a solution), unidad fórmula, células guardianas, xilema, cámara lenta, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. The live Spanish lesson 2.7 of AP® Biology was read and its words come first: potencial hídrico, potencial osmótico for ΨS, potencial de presión for ΨP, bares, constante de ionización, turgente and plasmólisis; transpiración and estomas as in the live Unit 2 and Unit 8 lessons.

Source check (December 21, 2026): LibreTexts Español, Observación de ósmosis, and a Universidad Politécnica de Cartagena (UPCT) osmosis practice (tubo de diálisis); EcuRed, Estoma, the Universidad de Vigo plant atlas (Atlas de histología vegetal y animal) and Kiddle Spanish (células oclusivas); Spanish Wikipedia, Potómetro, and a Spanish translation of a WJEC transpiration practical (potómetro, vaselina, burbuja); Revista Fitotecnia Mexicana and Redalyc stomata studies, and a US patent in Spanish (impresión con esmalte de uñas transparente, densidad estomática en estomas/mm², área foliar); Universidad Nacional de La Plata (UNLP) plasmolysis practice (cebolla morada, antocianinas en la vacuola, plasmólisis); mclibre, Xunta de Galicia and Universidad Autónoma de Chiapas plasmolysis pages (célula plasmolizada, turgente, flácida); the Real Academia Española dictionary (vaselina, envés, haz). Items marked "limited check" rest on plain wording or one kind of source. Mexican pages were preferred; where none was found, the term most of the Spanish-language sources agreed on was used.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Water Potential and Transpiration Lab (title) | Laboratorio de potencial hídrico y transpiración | Style Kit section 5 title pattern; live lesson 2.7 (potencial hídrico) | |
| dialysis tubing; dialysis bag | tubo de diálisis; bolsa de diálisis | LibreTexts Español (Observación de ósmosis), UPCT practice; bolsa de diálisis in translated school lab handouts. Differed: membrana de diálisis (catalogs) | |
| potometer | potómetro | Spanish Wikipedia, WJEC practical in Spanish; a Portuguese source uses the same pipette setup | |
| petroleum jelly | vaselina | RAE dictionary, WJEC practical in Spanish. Differed: petrolato (pharmacy and catalog name) | |
| clear nail polish; leaf peel (nail polish impression) | esmalte de uñas transparente; impresión | Revista Fitotecnia Mexicana, Redalyc stomata studies, US patent in Spanish. Differed: esmalte incoloro (some university guides); réplica (research papers) | |
| stomatal density (stomata per mm²) | densidad estomática (estomas por mm²) | Revista Fitotecnia Mexicana, Redalyc stomata studies | |
| guard cells | células guardianas | Style Kit glossary (as on the live Biology lesson 6.10), kept for consistency. Differed: células oclusivas (EcuRed, Estoma; Universidad de Vigo atlas; Kiddle), células guarda (a translated UK guide) | |
| red onion | cebolla morada | UNLP plasmolysis practice (antocianinas en la vacuola); the usual Mexican name. Differed: cebolla roja (Spain) | |
| plasmolyzed; firm (turgid); limp (flaccid) | plasmolizada; turgente; flácida | Live lesson 2.7 (turgente, plasmólisis); UNLP, mclibre, Xunta de Galicia, Universidad Autónoma de Chiapas | |
| lower surface; upper surface (of a leaf) | envés (cara inferior); haz (cara superior) | RAE dictionary; standard botany usage. The lab adds the plain words in parentheses on the buttons | limited check |
| leaf area | área foliar | Revista Fitotecnia Mexicana, Redalyc studies | |
| cell sap | savia celular | Plain botany wording; UNLP practice (contenido de la vacuola) | limited check |
| fan; lamp; plastic bag | ventilador; lámpara; bolsa de plástico | Plain wording; WJEC practical in Spanish (ventilador) | limited check |
| bubble (in the pipette); pipette reading | burbuja; lectura de la pipeta | WJEC practical in Spanish; plain wording | limited check |
| shoot (leafy shoot) | rama con hojas | Plain wording used in the potometer pages | limited check |
| net movement of water | movimiento neto de agua | Live lesson 2.7 wording (movimiento neto) | |

## Hardy-Weinberg Lab (hardy-weinberg-lab 1.0.4)

Mexican Spanish, tú. All strings are in hardy-weinberg-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: equilibrio de Hardy-Weinberg, frecuencia alélica, frecuencia genotípica, apareamiento aleatorio, homocigoto, heterocigoto, dominancia incompleta, deriva génica, flujo génico, apareamiento no aleatorio, selección natural, efecto fundador, prueba de chi cuadrada, grados de libertad (gl), valor crítico, hipótesis nula ("no se rechaza la hipótesis nula"), cuadrante, escarabajo, charola, prado, malla, cámara lenta, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. The live Spanish lessons 7.4 and 7.5 of AP® Biology and the Quantitative Skills lesson Hipótesis nula y chi cuadrada were read and their words come first: acervo génico (lesson 7.4, never reservorio or pool génico), chi cuadrada (never chi-cuadrado or ji cuadrada) and gl for df.

Source check (December 21, 2026): Redalyc, a pollination study of Echeveria in Morelos (autopolinización, polinización cruzada, embolsado de flores); CICTAMEX (Estado de México) chirimoya pollination report on core.ac.uk (autopolinización); CONICET, a Prosopis breeding study (flores que se embolsaron para impedir la visita de polinizadores); Universidad de Guanajuato, Verano de la Ciencia germination manual (plántula, charola); hydroenv.com.mx (Mexican hydroponics supplier) germination guide and a Querétaro moringa nursery study (charola de germinación, plántulas); a Redalyc study of a protected area in Coahuila and a Spanish vegetation-methods text on core.ac.uk (parcelas de muestreo), and a UTN (Ecuador) quadrat protocol (cuadrantes); the NHGRI Spanish glossary on genome.gov and Khan Academy's Genética clásica in LibreTexts Español (un alelo de cada progenitor). Items marked "limited check" rest on plain wording or one kind of source. Mexican pages were preferred; where none was found, the term most of the Spanish-language sources agreed on was used.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Hardy-Weinberg Lab (title) | Laboratorio de Hardy-Weinberg | Style Kit section 5 title pattern; live lesson 7.5 (Equilibrio de Hardy-Weinberg) | |
| self-pollination; pollinate itself | autopolinización; polinizarse a sí misma | Redalyc (Echeveria, Morelos), CICTAMEX chirimoya report, CONICET Prosopis study. Differed: autofecundación (used in genetics texts for selfing in general; autopolinización is the plant word in the Mexican pages) | |
| seedling | plántula | Universidad de Guanajuato manual, hydroenv.com.mx guide, Querétaro moringa study. Differed: plantón (Spain, for a larger transplant) | |
| seed packet | sobre de semillas | Plain wording used by Mexican seed sellers | limited check |
| mesh bag (pollination bag) | bolsa de malla | CONICET (embolsaron); malla from the glossary (malla mosquitera). Differed: bolsa de polinización (technical catalogs) | limited check |
| founders; founder plants | plantas fundadoras | efecto fundador in the glossary; plain wording | limited check |
| patch (of the meadow) | parcela | Redalyc Coahuila inventory and core.ac.uk vegetation-methods text (parcelas de muestreo); cuadrante kept for the quadrat frame (UTN protocol and the glossary) | |
| survey bar (the bar that sweeps the quadrat) | barra de conteo | Plain wording | limited check |
| tally (counter) | contador | Plain wording | limited check |
| Meadow X | Pradera X | pradera from the Style Kit glossary; same label pattern as Metal X and Planeta X | |
| gene pool | acervo génico | Live lesson 7.4. Differed: reservorio génico (an Argentine spreadsheet simulation and a UAB course page), pool génico (anglicism) | |
| pink share (share of RW plants) | fracción de rosas | Plain wording; fracción as in the lesson's genotype fractions | limited check |
| parent (of a seedling) | progenitor | NHGRI Spanish glossary (uno de cada progenitor) and Khan Academy Genética clásica in LibreTexts Español. Differed: padre (everyday word, also used in Punnett-square pages) | |
| bead (in the gene-pool jar) | cuenta | Plain wording | limited check |

## Circular Motion and Gravity Lab (circular-gravity-lab 1.0.3)

Mexican Spanish, tú. All strings are in circular-gravity-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: movimiento circular, aceleración centrípeta, fuerza centrípeta, periodo (never período), tensión, fuerza normal, peso, masa colgante, carrito, rampa, pista, fotocompuerta, sensor de rapidez, cronómetro, cámara lenta, pendiente, línea de mejor ajuste, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. The live Spanish lessons 2.6, 2.9 and 6.6 of Physics 1 were read and their words come first: rizo (lesson 2.9, never lazo or bucle), fuerza gravitacional (lesson 2.6), órbita circular and satélite (lessons 2.9 and 6.6), and the gravity of the planet giving the centripetal force (la gravedad aporta la fuerza centrípeta, lesson 6.6).

Source check (December 21, 2026): Universidad Distrital (Colombia), Mesa con cojín de aire practice (Leybold; deslizadores, movimientos circulares); Revista Góndola (2010), El cojín neumático como una experiencia de laboratorio; a university lab report on Scribd (disco de metal sobre un tablero con aire comprimido, polea, cuerda y canastilla); Universitat de València, Física en demos 088 (disco de aire); Avantor Sciences México catalog (air table listing); PASCO and Vernier force sensor practices (the Spanish name sensor de fuerza is the one used in Mexican school catalogs; the pages found were in English); the WordReference forum thread that quotes Fundéu, "cámara rápida, mejor que time-lapse" (the Fundéu page itself could not be opened from the build environment); Billiken, UVa (Universidad de Valladolid) problem set and definicion.de on fuerza centrífuga as a fictitious force; Billiken, Astro4edu glossary and definicion.de on ingravidez and caída libre; JoVE Spanish and StudySmarter (tercera ley de Kepler). Items marked "limited check" rest on plain wording or one kind of source. Mexican pages were preferred; where none was found, the term most of the Spanish-language sources agreed on was used.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Circular Motion and Gravity Lab (title) | Laboratorio de movimiento circular y gravitación | Style Kit section 5 title pattern; live lessons 2.9 (movimiento circular) and 2.6 (fuerza gravitacional); gravitación as in ley de la gravitación universal | |
| air table | mesa de aire | Scribd lab report and Universitat de València (disco de aire, aire comprimido); Avantor México catalog. Differed: mesa con cojín de aire (Leybold, Universidad Distrital), mesa de cojín neumático (Góndola); mesa de aire is the short form most school pages use | limited check |
| puck; Puck X | disco; Disco X | Scribd lab report (disco de metal), Universitat de València (disco de aire), Revista Góndola (fichas). Same label pattern as Metal X and Motor X. Never the English puck | |
| force sensor | sensor de fuerza | PASCO and Vernier catalogs (Spanish product name); matches sensor de rapidez in the glossary. Differed: dinamómetro (a spring scale, not an electronic sensor) | |
| leave the track; "Left the track" (drawing label) | salirse de la pista; Se salió de la pista | Live lesson 2.9 (el carro se saldría de la vía); pista as in the Work and Energy Lab and the glossary. vía is kept for rail track in the lesson; the lab draws a track, so pista | limited check |
| time-lapse (timer and orbit playback) | cámara rápida | Fundéu via the WordReference thread (cámara rápida, mejor que time-lapse); several Spanish photography guides (vídeo a cámara rápida). Differed: secuencia acelerada (one forum user); time-lapse unchanged (bilingual usage). Pairs with cámara lenta in the glossary | |
| centrifugal force (named only as a wrong answer) | fuerza centrífuga | Billiken, UVa, definicion.de, StudySmarter (all fuerza centrífuga, a fictitious force) | |
| weightless | ingrávido (ingravidez) | DLE ingrávido; Billiken and Astro4edu (ingravidez, caída libre). Differed: sin peso (live lesson 2.6, used for the feeling, te sientes sin peso) | |
| Kepler's third law | tercera ley de Kepler | JoVE Spanish, StudySmarter, Omni Calculator (all tercera ley de Kepler) | |
| Cart X; Planet X | Carrito X; Planeta X | Same pattern as Metal X and Motor X; carrito from the glossary | |
| loop run (one trip around the loop) | corrida por el rizo | Plain wording; rizo from lesson 2.9 | limited check |
| whirl (one trial on the air table); Whirl (part name) | giro; Giro | Plain wording (hacer girar) | limited check |
| counterclockwise | en sentido contrario a las manecillas del reloj | Usual Mexican wording (manecillas, not agujas) | |
| Picture A to D (force pictures) | Imagen A a D | Plain wording | |

## Work and Energy Lab (work-energy-lab 1.0.3)

Mexican Spanish, tú. All strings are in work-energy-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: energía cinética, trabajo, energía potencial gravitacional, energía potencial elástica, constante del resorte, energía térmica, energía mecánica, fricción cinética, potencia, gráfica de barras de energía, sistema, carrito, carga, cronómetro, fotocompuerta, sensor de rapidez, cámara lenta, pendiente, línea de mejor ajuste, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. The live Spanish lessons 3.1 to 3.5 of Physics 1 were read and their words come first: trabajo externo and fricción cinética from lesson 3.4, and the subscript tér (ΔE_tér = f_k d in lesson 3.4). Coeficiente de fricción cinética follows the glossary's fricción cinética.

Source check (December 21, 2026): Universidad Tecnológica de la Mixteca (UTM), práctica Fricción cinética (bloque de madera con gancho, fotopuerta); Pontificia Universidad Católica de Chile, guía Conservación de la energía (resorte, carro, riel; energía potencial de un resorte convertida en energía cinética); Currículum Nacional de Chile, 2.º medio OA 11 (carrito unido a un resorte, compresión); Universidad Michoacana, Laboratorio de Física II (riel, energía cinética y potencial); the Real Academia Española DLE (lija); Honeywell México, Cosmos (Mexican supplier directory), RS Components and Electrónica Embajadores catalogs (interruptor de fin de carrera, final de carrera); Acomee (Mexican Allen-Bradley catalog, interruptor de límite). Items marked "limited check" rest on plain wording or one kind of source. Mexican pages were preferred; where none was found, the term most of the Spanish-language sources agreed on was used.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Work and Energy Lab (title) | Laboratorio de trabajo y energía | Style Kit section 5 title pattern; live Unit 3 title (trabajo, energía) | |
| spring launcher | lanzador de resorte | Live lesson 3.4 (resorte); PUC Chile guide (resorte, carro); Currículum Nacional de Chile (carrito unido a un resorte). Glossary resorte, never muelle | limited check |
| push (how far the spring is pushed in), x | compresión, x | Currículum Nacional de Chile (compresión o estiramiento); live lesson 3.3 | |
| sandpaper strip | tira de lija | DLE lija; plain wording. Differed: papel de lija (Spain and some catalogs); lija alone is the usual Mexican word | limited check |
| block (that slides) | bloque | UTM práctica Fricción cinética (bloque de madera); live lesson 3.2 | |
| marker (that shows the highest point) | marcador | Plain wording | limited check |
| release height, H | altura de salida | Plain wording; matches salida in the Collision Carts and Fluid Flow labs | limited check |
| smooth ramp; level track | rampa lisa; pista horizontal | Live lesson 6.5 (rampa); plain wording (lisa for frictionless surfaces, as in the Fluid Flow notes) | |
| stop switch (at the top of the tower) | interruptor de fin de carrera (on the drawing, the short noun form Fin de carrera) | Honeywell México, Cosmos (México), RS Components, Electrónica Embajadores (interruptor de fin de carrera, final de carrera). Differed: interruptor de límite (Acomee, México; listed as a synonym by Electrónica Embajadores) | |
| tower (that holds Motor X) | torre | Plain wording | limited check |
| square (one unit of a bar chart) | cuadro | Plain wording, as in squared paper (papel cuadriculado) | limited check |
| Motor X | Motor X | Same pattern as Metal X and Tubería X; a label | |
| launch; slide; lift (bench names) | lanzamiento; deslizamiento; elevación | Plain wording | |
| thermal energy (subscript) | ΔE_tér | Live lesson 3.4; glossary energía térmica | |

## Torque and Rotation Lab (torque-rotation-lab 1.0.3)

Mexican Spanish, tú. All strings are in torque-rotation-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: torca, brazo de palanca, centro de masa, inercia rotacional, aceleración angular, polea, tensión, cronómetro, fotocompuerta, sensor de rapidez, pendiente, línea de mejor ajuste, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. The live Spanish lessons 5.3 Torca, 5.4 Inercia rotacional, 5.5 Equilibrio rotacional y la primera ley de Newton en forma rotacional, 5.6 La segunda ley de Newton en forma rotacional and 6.5 Rodamiento were read and their words come first: pivote, regla de un metro, aro, esfera sólida, rampa, rodar sin deslizar, energía cinética rotacional.

Source check (December 21, 2026): Universidad Complutense de Madrid, práctica 26 (carrete, masa colgante, momento de inercia); Universitat de València, demostración 137 (husillo, masa colgante, cilindro macizo); UNAM, práctica 2 Equilibrio rotacional (punto de apoyo fijo o pivote, nivel de mano); Universidad de Salamanca repository (nivel de burbuja); OpenStax Física universitaria volumen 1, capítulo 11 (esfera hueca, rodar sin deslizar); an Overleaf Spanish article on moments of inertia (cilindro sólido, esfera hueca); Universidad de Cantabria, práctica Inercia (masas móviles); Universidad de Granada rolling applet (rodadura, aro, esfera); Universidad de Sonora lab manual (masa colgante). Items marked "limited check" rest on plain wording or one kind of source. Mexican pages were preferred; where none was found, the term most of the Spanish-language university sources agreed on was used.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Torque and Rotation Lab (title) | Laboratorio de torca y rotación | Style Kit section 5 title pattern; glossary torca | |
| pivot | pivote | Live lesson 5.5; UNAM práctica 2 (punto de apoyo fijo o pivote) | |
| spool (on the rotor's axle) | carrete | UCM práctica 26. Differed: husillo (Universitat de València) | |
| hanging mass | masa colgante | UCM práctica 26; Universitat de València demo 137; Universidad de Sonora manual. The glossary has peso colgante for the Atwood machine, where the force is meant | |
| sliding masses (on the rotor's arm) | masas móviles | Universidad de Cantabria práctica Inercia. Differed: masas deslizantes (plain wording) | limited check |
| hollow sphere | esfera hueca | OpenStax Física universitaria vol. 1, ch. 11; Overleaf article | |
| solid cylinder | cilindro sólido | Overleaf article; same pattern as the live lesson's esfera sólida and disco sólido. Differed: cilindro macizo (Universitat de València) | |
| bubble level | nivel de burbuja | Universidad de Salamanca repository. Differed: nivel de mano (UNAM práctica 2) | limited check |
| stop (that the tipped stick rests on) | tope | Plain wording (mechanical stop) | limited check |
| rotor | rotor | Same word in Spanish; plain wording | |
| setup A, setup B | montaje A, montaje B | Plain wording for a lab arrangement | |
| race (down the ramp) | carrera | Plain wording | |
| sealed can (Object X) | lata sellada | Plain wording | |
| Mass X, Object X | Masa X, Objeto X | Same pattern as Metal X and Tubería X; labels | |

## Fluid Flow Lab (fluid-flow-lab 1.0.1)

Mexican Spanish, tú. All strings are in fluid-flow-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: gasto (volume flow rate, Q), ecuación de continuidad, ecuación de Bernoulli, teorema de Torricelli, fluido ideal, bomba, pendiente, línea de mejor ajuste, cronómetro, colorante, rapidez, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. The live Spanish lesson 8.4 Los fluidos y las leyes de conservación was read and its words come first: tubería, sección angosta, rapidez, orificio, tanque.

Source check (December 21, 2026): Universidad Veracruzana, Laboratorio de Termofluidos, prácticas 3 (Bernoulli) and N3 (tubo Venturi; tabla piezométrica, manómetros, bomba, banco hidráulico); Universidad de Guadalajara, Centro Universitario de los Lagos, manual FME-03 Bernoulli (tubo de Venturi, ocho tubos manométricos); Universidad Distrital (Colombia), Guía Teorema de Bernoulli (tubos manométricos, alturas piezométricas); UAEH, Principio de Bernoulli (tubo Venturi); UNAM FES Acatlán, Hidráulica de tuberías; Universidad Nacional de Colombia thesis on a fotocompuerta for PhysicsSensor and Universidad Autónoma del Caribe paper (fotocompuertas, fotopuertas); Pontificia Universidad Católica de Chile guide (fotocelda); Walmart México, Truper, Rotoplas and Home Depot México product pages (válvula de flotador, for tinacos); the Dlubal RWIND Spanish manual (partículas trazadoras, líneas de corriente). Items marked "limited check" rest on plain wording or one kind of source. The Mexican lab pages (uaa.mx, lagos.udg.mx) could not be opened from the build environment, so their wording was read from search results.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Fluid Flow Lab (title) | Laboratorio de flujo de fluidos | Style Kit section 5 title pattern | |
| standpipe (open vertical tube that shows the pressure) | tubo manométrico | UdeG FME-03 (tubos manométricos); Universidad Distrital (tubos manométricos, alturas piezométricas). Differed: tubo piezométrico (Venezuelan article), tabla piezométrica (UV, for the board of tubes) | |
| light gate (photogate) | fotocompuerta | Universidad Nacional de Colombia thesis; Universidad Autónoma del Caribe (fotocompuertas). Differed: fotocelda (PUC Chile), fotopuerta (same Caribe paper), sensor (IB Argentina). No Mexican page found | limited check |
| speed gate (reads the jet's speed) | sensor de rapidez | Plain wording with the glossary's rapidez | limited check |
| narrow section (of the pipe) | sección angosta | Live Spanish lesson 8.4 | |
| wide pipe | tubería ancha | Live lesson (tubería); plain wording | |
| jet (of water) | chorro | Universidad de Sonora and UIS teaching pages on Torricelli (chorro de agua) | |
| float valve | válvula de flotador | Walmart México, Truper, Rotoplas, Home Depot México (válvula de flotador para tinaco) | |
| tracer specks | partículas trazadoras | Dlubal RWIND Spanish manual; CONICET paper (trazador) | limited check |
| dye (pulse of) | colorante (pulso de colorante) | Glossary colorante vegetal; plain wording | |
| Pipe X (unknown narrow section) | Tubería X | Same pattern as Metal X; a label | |
| slow motion | cámara lenta | Video Analysis Lab and Collision Carts | |

## Photoelectric Effect Lab (photoelectric-lab 1.1.0)

Mexican Spanish, tú. All strings are in photoelectric-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: efecto fotoeléctrico, fotón, constante de Planck, longitud de onda, frecuencia, energía cinética, rapidez, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo. The live Spanish lessons Efecto fotoeléctrico (Química) and El efecto fotoeléctrico (Física) were read and their words come first: frecuencia umbral, brillo (with intensidad), placa de metal, energía cinética, rapidez.

Source check (December 8, 2026): the live ZornScience lessons; a UNAM teaching page on the photoelectric effect (paginaspersonales.unam.mx, función de trabajo, frecuencia umbral, longitud de onda umbral); the UNAM Facultad de Ingeniería infographic on the photoelectric effect; OpenStax Física universitaria volumen 3, section 6.2 (función de trabajo, tubo de vidrio al vacío); the Universidad Carlos III de Madrid lab guide (función de trabajo); a PhET virtual lab guide in Spanish (longitud de onda umbral, frecuencia umbral, función trabajo); an Universidad Anáhuac (Mexico) article and La Web de Física lab guide (tubo fotoeléctrico); the Universidad Complutense lab guide (fotocélula) and the 3B Scientific Spanish manual (célula fotoeléctrica). Items marked "limited check" rest on plain wording or one kind of source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Photoelectric Effect Lab (title) | Laboratorio del efecto fotoeléctrico | Glossary efecto fotoeléctrico; noun phrase like the other lab titles | |
| threshold frequency (ν₀) | frecuencia umbral | Live Química and Física lessons; UNAM teaching page; PhET Spanish guide | |
| threshold wavelength | longitud de onda umbral | UNAM teaching page; PhET Spanish guide; Spain PAU problem sets. Differed: OpenStax says frecuencia de corte for the frequency | |
| work function | función de trabajo | UNAM teaching page; OpenStax Física universitaria; UC3M lab guide. Differed: función trabajo (PhET Spanish guide), trabajo de extracción (Spain) | |
| phototube | tubo fotoeléctrico | Universidad Anáhuac article; La Web de Física lab guide. Differed: fotocélula (Complutense), célula fotoeléctrica (3B Scientific), fototubo (Spanish Wikipedia) | |
| vacuum tube (glass) | tubo (de vidrio) al vacío | OpenStax Física universitaria (tubo de vidrio al vacío) | |
| electron counter | contador de electrones | Plain wording (contador, as for the Geiger counter) | limited check |
| metal plate | placa de metal | Live Química lesson | |
| brightness (of the lamp); dim; bright | brillo; tenue; brillante | Live Química and Física lessons (brillo, with intensidad); plain wording for tenue | |
| electron speed: very low, low, medium, high | rapidez de los electrones: muy baja, baja, media, alta | Glossary rapidez; feminine adjectives agree with rapidez | |
| Metal X (unknown metal) | Metal X | Same pattern as Desconocido A in the Gas Discharge Tube Lab; a label, not translated | |
| ultraviolet, invisible | ultravioleta, invisible | Live lessons (luz ultravioleta) | |

## Building Elements Lab (building-elements-lab 2.0.1)

Mexican Spanish, tú. All strings are in building-elements-lab/data.js; the six strings of the shared Copy my data panel (shared/zsa-labkit.js), the header strings and the Lab check labels match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: átomo, núcleo, protón, neutrón, electrón, número atómico, número de masa, isótopo, ion (no accent), gases nobles, nivel de energía, diagrama de llenado de orbitales, notación abreviada, notación de gas noble, configuración electrónica, orbital atómico, principio de Aufbau, estado fundamental, notación con guion (nitrógeno-14), metal de transición, número de ensayo. Element names match the Periodic Table activity (periodic-table/data.js). Configurations, symbols and numbers stay as written.

Source check (December 8, 2026): Universidad Autónoma del Estado de Hidalgo, Química Inorgánica slides for its preparatoria (subnivel, principio de exclusión de Pauli, regla de Hund, electrones desapareados); Lifeder, Regla de Hund (regla de Hund, máxima multiplicidad, electrones desapareados, espín); Kiddle en español, Regla de Hund and Principio de Aufbau; Wikipedia en español, Anexo: Configuraciones electrónicas (the chromium and copper exceptions, 4s¹ 3d⁵). Items marked "limited check" rest on plain wording or one kind of source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Building Elements Lab (title) | Laboratorio de construcción de elementos | A noun phrase, like the other lab titles (Style Kit section 5) | |
| sublevel | subnivel | UAEH Química Inorgánica; Lifeder; the live Spanish lesson Diagramas de llenado de orbitales | |
| Hund's rule | regla de Hund | UAEH; Lifeder; Kiddle. Lifeder also gives principio de máxima multiplicidad as another name | |
| Pauli exclusion principle | principio de exclusión de Pauli | UAEH; Lifeder; Kiddle | |
| unpaired / paired electrons | electrones desapareados / apareados | UAEH; Lifeder (magnetic properties count the electrones desapareados) | |
| spin (up, opposite) | espín (hacia arriba, opuesto) | Lifeder (espín, espines paralelos); Kiddle. RAE spelling espín; spin (English spelling) also appears in some sources | |
| box (one orbital in the diagram) | casilla | Style Kit already uses casilla for a box of a Punnett square; Spanish orbital diagram material calls them casillas | limited check |
| arrow (one electron) | flecha | Plain wording; Spanish orbital diagram material | |
| half-filled (sublevel) | semilleno (subnivel 3d semilleno) | Spanish chemistry exam questions on chromium's exception; Wikipedia en español lists the exceptions. Differed: medio lleno in a few translated pages | limited check |
| superscript | superíndice | RAE; plain wording | |
| free build | construcción libre | Plain wording | limited check |
| exception (to the filling order) | excepción | Wikipedia en español Anexo: Configuraciones electrónicas; the live Spanish lesson Iones y excepciones | |
| Challenges (the second tab, 2.0.0) | Retos | Plain wording, already used for challenges in other activities | |
| star (a score of 1 to 3, 2.0.0) | estrella | Plain wording | |
| {n} in a row! (2.0.0) | ¡{n} seguidos! | Plain wording | |
| tile (an element in the collection, 2.0.0) | ficha | Plain wording | |
| colored glow (where the electrons are likely to be, 2.0.0) | brillo de color | Plain wording that describes the picture; not a new science term | |

## Video Analysis Lab (video-analysis-lab 1.0.1)

Mexican Spanish, tú. All strings are in video-analysis-lab/data.js; the header and Share strings match the other labs word for word. Published with an EN / ES toggle that switches in place. Existing terms used as listed: regla de un metro (Pendulum Lab), cuadro and cámara lenta (Collision Carts: "avanza un cuadro o usa la cámara lenta"), aceleración, velocidad, gráfica, pendiente. Axis letters (x, y, t) and the unit symbols stay as they are.

Source check (December 8, 2026): Apple Soporte (Latin American Spanish) on frame rates ("frecuencia de cuadros", cámara lenta); Android Developers es-419 (cámara lenta); Platzi ("velocidad de cuadros", "cuadros por segundo"); Tecnológico de Monterrey edutools ("dividir el video en cuadros"); the Spanish help for the Tracker video analysis program as quoted in Spanish-language physics teaching pages (calibrar, vara de calibración, origen de coordenadas); Universidad de Buenos Aires physics lab guides (ajuste lineal, ajuste por cuadrados mínimos); Artlist Spanish blog (cámara lenta, desenfoque de movimiento). Items marked "limited check" rest on plain wording or one kind of source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Video Analysis Lab (title) | Laboratorio de análisis de video | Style Kit section 5 title pattern; "video" without accent is standard in Mexico (RAE accepts both; vídeo is Spain) | |
| frame (of a video) | cuadro | Apple Soporte es-LA, Platzi, Tec de Monterrey edutools, Collision Carts ("avanza un cuadro"). Differed: fotograma (LibreTexts español, Spain usage) | |
| frames per second | cuadros por segundo | Apple Soporte es-LA (frecuencia de cuadros), Platzi. Differed: fotogramas por segundo (Spain) | |
| slow motion | cámara lenta | Apple Soporte es-LA, Android Developers es-419, Artlist, Collision Carts | |
| set the scale (calibrate) | calibrar la escala (heading: Calibración de la escala) | Tracker Spanish help as quoted in teaching pages (calibrar); Beer's Law Lab (calibración). Differed: Universidad de Oviedo guide calls the ruler "vara de calibración" | |
| origin (x = 0, y = 0) | origen | Tracker Spanish help (origen de coordenadas); standard math usage | |
| straight line fit; parabola fit | ajuste lineal (shown as Línea recta (lineal)); ajuste cuadrático (shown as Parábola (cuadrático)) | UBA physics lab guides (ajuste lineal); ajuste cuadrático follows the same pattern | ajuste cuadrático: limited check |
| crosshair | cruz | Plain wording; mira (gun sight) avoided for a school page | limited check |
| motion blur | desenfoque | Artlist (desenfoque de movimiento); Apple Soporte es-LA | |
| yellow ruler (the on-screen calibration ruler) | regla amarilla | Plain wording; matches regla de un metro (Pendulum Lab) | |
| Copy data; Download CSV | Copiar datos; Descargar CSV | Matches Copiar mis datos in the other labs | |

## Photo Measurer (photo-measurer 1.0.0)

Mexican Spanish, tú. All strings are in photo-measurer/data.js; the header and Share strings match the other labs word for word. Existing Style Kit terms used as listed: línea de partida, frente del disolvente, mancha, tira, colorante vegetal, blanco, solución conocida, muestra desconocida, curva de calibración, absorbancia, espectrofotómetro, longitud de onda, cruz (crosshair). "Rf", the unit symbols and the strip names stay as they are.

| English | Mexican Spanish | Notes | Review |
| --- | --- | --- | --- |
| Photo Measurer (title) | Medidor de fotos | Noun-phrase title, plain wording | limited check |
| color strength | intensidad del color | Plain wording; kept apart from absorbancia on purpose, because it is not an absorbance reading | limited check |
| marker (pen) | plumón | Everyday Mexican word; rotulador is Spain, and marcador is already used for a marker on a scale | limited check |
| glare / reflection | reflejo | Plain wording | |
| photo check | revisión de la foto | Plain wording | |
| uneven light / even light | luz dispareja / luz pareja | Everyday Mexican words | limited check |
| crooked photo / photo taken at a slant | foto chueca / foto tomada con inclinación | chueca is everyday Mexican Spanish | limited check |
| zoom in / zoom out | acercar / alejar | Matches the other labs | |
| screenshot | captura de pantalla | Standard device wording | |

## Osmosis at Equilibrium Lab (osmosis-equilibrium-lab 1.0.2)

Mexican Spanish, tú. All strings are in osmosis-equilibrium-lab/data.js; the header, Share, run bar, word bank and Copy my data strings match the other labs word for word. Published with an EN / ES toggle that switches in place. Existing terms used as listed: ósmosis, membrana celular, selectivamente permeable, soluto, solución (never disolución), solución hipotónica / isotónica / hipertónica, equilibrio dinámico, transporte pasivo, Afirmación / Evidencia / Razonamiento, banco de palabras, conteo, ensayo, cilindros de papa, sacarosa, Simbología and the key strings of the potato core lab (Círculo azul pequeño: molécula de agua; Cuentas rosas con canales: membrana celular).

Source check (December 12, 2026): the live Spanish lesson Transporte pasivo (zornscience.org/es/science/biology/unit-6-cells-and-homeostasis/passive-transport/), which uses movimiento neto, "no hay movimiento neto de agua", se hincha, se encoge and says that at equilibrium the particles keep moving; Style Kit section 6 (ósmosis, equilibrio dinámico, hipotónica / isotónica / hipertónica, conteo, intervalo in "tiempo a la mitad del intervalo"). Items marked "limited check" rest on plain wording or one kind of source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Osmosis at Equilibrium Lab (title) | Laboratorio de ósmosis en equilibrio | Style Kit section 5 title pattern; ósmosis and equilibrio from the glossary | |
| net movement of water | movimiento neto de agua | Live lesson Transporte pasivo ("no hay movimiento neto de agua") | |
| time window | intervalo de tiempo (Window 3 = Intervalo 3; Next window = Siguiente intervalo) | Style Kit (intervalo in tiempo a la mitad del intervalo); plain wording | limited check |
| swell; shrink; stay the same size | hincharse; encogerse; quedarse del mismo tamaño | Live lesson Transporte pasivo (se hincha, se encoge) | |
| crossings (of the membrane); cross in / out | cruces; entran / salen (table heads Entran (a la célula), Salen (de la célula)) | Plain wording | limited check |
| net (in − out) | neto (entran − salen) | Plain wording; matches movimiento neto | |
| cell volume (units) | volumen de la célula (unidades) | Plain wording | |
| model cell | célula modelo | Plain wording | limited check |
| same sugar outside | misma cantidad de azúcar afuera | Plain wording; avoids the masculine / feminine choice for azúcar (the potato core lab writes azúcar disuelta) | limited check |
| at the same rate | al mismo ritmo | Plain wording; velocidad is kept for reaction rate in chemistry | limited check |
| solid arrow; dashed arrow; dashed circle | flecha continua; flecha discontinua; círculo discontinuo | Plain wording | |
| Dynamic means moving. Equilibrium means balanced. | Dinámico quiere decir que hay movimiento. Equilibrio quiere decir que está balanceado. | Plain wording; balancear as in the live Chemistry pages (balanceo de ecuaciones) | limited check |

## Initial Rates Lab (initial-rates-lab 1.1.5)

Mexican Spanish, tú. All strings are in initial-rates-lab/data.js; the header strings, the share sentence and the shared lab kit strings (shared/zsa-labkit.js) match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: ley de velocidad, constante de velocidad, orden de reacción (orden cero, primer orden, segundo orden), orden global, velocidad inicial, velocidad de reacción (velocidad, not rapidez), ensayo, predicción, evidencia. The live Spanish lesson 5.2 Introducción a la ley de velocidad was read and its words come first: velocidad = k[A]^m[B]^n ("rate" inside a formula is velocidad), the table headings Ensayo and Velocidad inicial (M/s), se duplica, se triplica, la velocidad aumentó 4 veces, Segundo orden en A, Primer orden en B, de tercer orden global, orden cero, Despeja. Formulas, units (M, M/s, s⁻¹, M⁻¹ s⁻¹, M⁻² s⁻¹) and decimal points are unchanged. "Order" is the chemistry term throughout (el orden de reacción, masculine, as in the lesson), so the everyday meaning needs no note.

Source check (December 12, 2026): the live ZornScience lessons 5.2 Introducción a la ley de velocidad and 5.3 Cambios de concentración con el tiempo; earlier entries in this file for se reduce a la mitad, constante (held constant), mantener constante and predicción. Items marked "limited check" rest on plain wording.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Initial Rates Lab (title) | Laboratorio de velocidades iniciales | Glossary velocidad inicial; noun phrase like the other lab titles | |
| rate = k[A] (in a formula) | velocidad = k[A] | Live lesson 5.2 (velocidad = k[A]^m[B]^n) | |
| Initial rate (M/s) (table heading) | Velocidad inicial (M/s) | Live lesson 5.2 table | |
| Trial | Ensayo | Glossary; live lesson 5.2 table | |
| held constant (table tag) | constante | Earlier entries "held (constant)" and "Hold constant" (Mantener constante) | |
| Law 1, Law 2 (the two candidate laws) | Ley 1, Ley 2 (la ley 1 in a sentence) | Plain wording from ley de velocidad | limited check |
| fits (a law fits the trials) | se ajusta | Plain wording | limited check |
| tell apart | distinguir | Plain wording | limited check |
| Double [A] only; Triple [A] only; Cut [B] in half only; Double both | Duplicar solo [A]; Triplicar solo [A]; Reducir solo [B] a la mitad; Duplicar las dos | Live lesson 5.2 (se duplica, se triplica); earlier entry se reduce a la mitad | |
| doubles; triples; stays the same; is cut in half | se duplica; se triplica; no cambia; se reduce a la mitad | Live lesson 5.2; earlier entry | |
| went up 4 times | aumentó 4 veces | Live lesson 5.2 (la velocidad aumentó 4 veces) | |
| raised to the order | elevado al orden | Plain math wording (elevado a) | limited check |
| drops out (a zero-order reactant) | desaparece de la ley de velocidad | Plain wording; the lesson shows [B]^0 = 1 | limited check |
| Solve the rate law for k | Despeja k de la ley de velocidad | Live lesson 5.2 (Despeja) | |
| predicted rate; measured rate | velocidad predicha; velocidad medida | Plain wording from predicción | limited check |
| Run trial 3 (button) | Hacer el ensayo 3 | Plain wording; hacer ensayos as in other labs | limited check |
| New reactions (button) | Reacciones nuevas | Plain wording | limited check |
| Case 1, Case 2 | Caso 1, Caso 2 | Earlier entry case = caso | |

## Series Plating Lab (series-plating-lab 1.0.4)

Mexican Spanish, tú. All strings are in series-plating-lab/data.js; the shared Copy my data strings (shared/zsa-labkit.js) and the header strings match the other labs word for word. Published with an EN / ES toggle that switches in place. Style Kit glossary terms used as listed: electrólisis, celda electrolítica, constante de Faraday, galvanoplastia, corriente, masa molar, semirreacción, ánodo, cátodo. The live Spanish lesson 9.11 Electrólisis y ley de Faraday was read and its words come first: ley de Faraday, carga, moles de electrones, semirreacción, fuente de poder, masa molar, galvanoplastia, se deposita. Words already in this file are reused: en serie, fuente de poder de CD, corrida, eficiencia de corriente.

Source check (December 12, 2026): the live ZornScience lesson 9.11 Electrólisis y ley de Faraday and the Style Kit glossary only; no outside sources were read for this lab. Items marked "limited check" rest on plain wording or one kind of source. Nick may want to add the new terms below to the Style Kit glossary.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Series Plating Lab (title) | Laboratorio de galvanoplastia en serie | Glossary galvanoplastia; en serie as in the earlier entries in this file; noun phrase like the other lab titles | limited check |
| electric charge (q, in C) | carga eléctrica | Live lesson (carga); spec asks to tell corriente (A) from carga eléctrica (C) | |
| moles of electrons (mol e⁻) | moles de electrones | Live lesson (moles de electrones, mol de electrones) | |
| electrons per metal ion | electrones por ion metálico | Plain wording; ion metálico as in the Electrochemistry Cell Builder | limited check |
| reduction half-reaction | semirreacción de reducción | Glossary semirreacción; live lesson | |
| mass deposited at the cathode | masa depositada en el cátodo | Live lesson (se deposita en el cátodo) | |
| in series (cells, circuit) | en serie | Earlier entries in this file (series / parallel circuits) | |
| DC power supply | fuente de poder de CD | Live lesson (fuente de poder); used in other labs in this file | |
| current efficiency | eficiencia de corriente | Earlier entry in this file | |
| run both cells (button) | poner a funcionar las dos celdas | Plain wording | limited check |
| run; saved run | corrida; corrida guardada | corrida as in the earlier entries in this file | |
| setting (current and time) | ajuste | Plain wording | limited check |
| Same; Different (table column) | Igual; Diferente | Igual as in other labs | |

## Cosmology Model (cosmology-model 1.0.2)

Mexican Spanish, tú. All strings are in cosmology-model/copy.js; the header and share strings match the other tools word for word. Style Kit glossary terms used as listed (section 6, Research page, v1.148): factor de escala, constante cosmológica, energía oscura, tamaño de paso; Runge-Kutta and Big Bang stay in English form there, and Big Crunch follows them. In Spanish, "billion" is mil millones (a Spanish billón is a million million), so every age reads "mil millones de años" with a decimal point.

Source check (December 22, 2026): Spanish-language lecture notes on the first Friedmann equation (Introducción a la Astrofísica 2025, Universidad de Chile; Ω < 1 abierto, Ω > 1 cerrado, Ω = 1 plano), a Vucetich article on the dimensionless Hubble parameter and Ωk = 1 − Ω0 − ΩΛ (indexed by BIBLAT, UNAM), and Mexican popular science pages on the Big Crunch (Generación Universitaria, Meteored). No SEP or UNAM textbook was read. Items marked "limited check" rest on plain wording or one kind of source.

| English | Mexican Spanish | Sources | Review |
| --- | --- | --- | --- |
| Cosmology Model (title) | Modelo cosmológico | Noun phrase like the other tool titles | limited check |
| Friedmann equation | ecuación de Friedmann | Lecture notes (primera ecuación de Friedmann); Vucetich | |
| Hubble parameter (no units) | parámetro de Hubble (sin unidades) | Vucetich (parámetro de Hubble actual, densidades adimensionales) | limited check |
| radiation density (Ωr) | densidad de radiación | Lecture notes (densidades de radiación, materia y constante cosmológica) | |
| matter density (Ωm) | densidad de materia | Same | |
| dark energy density (ΩΛ) | densidad de energía oscura | Same; Style Kit energía oscura | |
| curvature density (Ωk) | densidad de curvatura | Vucetich (la densidad asociada a la curvatura) | |
| flat, open, closed space | espacio plano, abierto, cerrado | Lecture notes (universo abierto, cerrado o plano) | |
| megaparsec | megaparsec | Standard in Spanish astronomy texts | |
| Big Crunch | Big Crunch | Kept in English like Big Bang; Mexican popular pages also write Gran Colapso or Gran Implosión | limited check |
| the slider's "moment in time" | momento en el tiempo | Plain wording | limited check |
| billion years | mil millones de años | Standard; a Spanish billón is 10^12 | |

## Style Kit glossary alignment (Dec 22 2026)

Three labs used older words where the Style Kit glossary (section 6) has a set term. The Kit wins, so these now match it. Gender agreement was fixed with each change (la misma pradera, toda la pradera, su propia Pradera X).

English | Before | Now | Where
--- | --- | --- | ---
meadow | prado | pradera | hardy-weinberg-lab 1.0.2, population-sampling-lab 1.5.1, About text
reaction pathway | trayectoria de la reacción | camino de reacción | reaction-energy-lab 1.3.1
flame test | prueba de llama | prueba de la llama | flame-test-lab 1.2.2, landing page, meta description

## Kinetics and Collision Theory Sandbox, surface area and gas pressure (kinetics-lab 1.3.4)

Words follow the live lesson Factores que afectan la velocidad de reacción and the Style Kit glossary: área superficial, superficie, pedazos, émbolo, comprimir, presión, volumen, velocidad de reacción, rapidez for particles.

English | Mexican Spanish | Source
--- | --- | ---
How A starts (surface area) | Cómo empieza A (área superficial) | Style Kit; lesson
one large piece / medium pieces / small pieces | un pedazo grande / pedazos medianos / pedazos pequeños | lesson (Los pedazos más pequeños exponen más superficie)
exposed surface | superficie expuesta | lesson (exponen más superficie)
held in the solid | fijas en el sólido | plain wording
the piston | el émbolo | lesson (Al empujar el émbolo hacia abajo)
squeezed to {volume} L | comprimida a {volume} L | lesson (se comprimen en un volumen más pequeño)
{p} times as high (pressure) | {p} veces la inicial | plain wording
crushing a solid | triturar un sólido | plain wording

## Periodic Trends Explore (periodic-trends 1.3.0)

Existing terms are reused: nivel de energía, electrones externos, electrones compartidos, radio atómico, electronegatividad, energía de ionización, Retos and Explorar (nuclear-stability), Racha (Style Kit section 5). The rest is plain wording, so there are no new science terms.

English | Mexican Spanish
--- | ---
How big is it? / How strong is its pull? / How tight is its grip? | ¿Qué tan grande es? / ¿Con qué fuerza atrae? / ¿Con qué fuerza sujeta?
Across a period / Down a group (buttons) | A lo largo de un periodo / Hacia abajo en un grupo
Get your completion code (on the Challenges tab) | Obtén tu código de finalización
Tap two atoms to compare | Toca dos átomos para compararlos
Bigger ball, bigger atom. | Bola más grande, átomo más grande.
Taller column | Columna más alta
Surprise! This pair does not follow the trend. | ¡Sorpresa! Este par no sigue la tendencia.
Streak: {n} | Racha: {n}

## Small wording fixes (projectile-lab 1.2.3, periodic-trends 1.3.1)

English | Mexican Spanish | Source
--- | --- | ---
sin θ (model equations) | sen θ | Style Kit; inclined-plane
covalent radius / metallic radius | radio covalente / radio metálico | radio covalente is already used in this file; radio metálico is the standard pair in general chemistry

## Mission Planner (mission-planner 1.0.0)

Mexican Spanish, tú. All strings are in mission-planner/data.js. The live lessons Tercera ley de Newton, Campos gravitacionales y órbitas, Gravitación universal and 6.6 Movimiento de satélites en órbita were read and their words come first: jalar and jalón for the pull of gravity, trayectoria, órbita, momento angular, energía total, cantidad de movimiento. Rapidez is speed and velocidad is the vector.

| English | Mexican Spanish | Source |
| --- | --- | --- |
| Mission Planner | Planificador de misiones | Plain wording |
| burn (one firing of the engine) | encendido | Common in Spanish space news (encendido del motor) |
| How hard to burn | Fuerza del encendido | Plain wording |
| to brake | frenar | Plain wording |
| launch window | ventana de lanzamiento | Standard term |
| patch (mission patch) | insignia | Common for mission patches (insignia de la misión) |
| flight log | bitácora de vuelo | Bitácora is the usual word in Mexico |
| planned path | trayectoria planeada | trayectoria from the lessons |
| Mars's path (its orbit as a line on the map) | el camino de Marte | Plain wording, so it is not confused with the ship's trayectoria |
| supplies | provisiones | Plain wording |

## Free-Response Coach (free-response-coach 1.0.0)

New activity. The title follows the "Práctica de" pattern of the Style Kit. AP Chemistry, AP Biology and AP Physics 1 names and unit names are the ones on the live Spanish pages.

English | Mexican Spanish
--- | ---
Free-Response Coach | Práctica de respuesta libre
free-response question | pregunta de respuesta libre
rubric | guía de calificación
score (verb) | calificar
earns the point / does not earn the point | gana el punto / no gana el punto
You be the scorer | Ahora calificas tú
sample answer | ejemplo de respuesta
Why it misses: | Por qué no lo gana:
Not yet | Todavía no
My fix | Mi corrección
timer | cronómetro
sketch / draw and label | bosqueja / dibuja y rotula
a value consistent with part A | un valor congruente con la parte A
contractions per minute (rate of a repeated event) | frecuencia de contracción
dashed line | línea discontinua
turns around (motion) | cambia de sentido
food web | red trófica
overall equation | ecuación global
buffer | solución amortiguadora
driving force (cell) | fuerza impulsora

Uncertain: "red trófica" follows the Style Kit; the published AP Biology Unit 8 free-response files say "red alimenticia".

## Trials and Error Bars (trials-error-bars 1.0.0)

Reused from the Statistics and Graphs lessons and the Style Kit: ensayo, media, rango, desviación estándar, error estándar (EE), barras de error, se traslapan, contra (vs.), pendiente, ordenada al origen, línea de mejor ajuste, tabla, reporte de laboratorio.

English | Mexican Spanish | Source
--- | --- | ---
straighten a curve | enderezar una curva | plain wording
Which one looks straight? | ¿Cuál parece una recta? | recta, as in the Graphs lessons
error bars show ±2 SE | las barras de error muestran ±2 EE | lesson (EE)
figure caption | pie de figura | standard term in Mexican school reports
y by group (graph title) | y según grupo | plain wording
Each trial | Cada ensayo | lesson (ensayo)
Made-up practice data | Datos inventados para practicar | plain wording
When x goes up by 1 s, y goes up by 2 m | Por cada 1 s más de x, hay 2 m más de y | plain wording; needs no article before the student's own words

## Test Study Planner (test-study-planner 1.0.1)

Style Kit section 5 terms are used as they are (Guía de estudio, Problemas de práctica, Ideas clave, Lo entendí, Todavía no, Recuerda lo aprendido). The choices below are new. Lesson and unit titles come from the live Spanish pages.

English | Mexican Spanish
--- | ---
Test Study Planner | Planificador de estudio para tu examen
Study tools (landing page section) | Herramientas de estudio
Shaky (a topic that needs more work) | Me cuesta
Quick check | Revisión rápida
Mixed practice | Práctica mixta
Whole unit | Toda la unidad
Topic coming back | Tema que regresa
Day off | Día libre
Strong (three good visits) | Dominado
Feeling behind? | ¿Sientes que vas atrasado?
final exam | examen final

## Uncertainty Calculator (uncertainty-calculator 1.0.0)

Words follow the Style Kit glossary (probeta graduada, bureta, vaso de precipitados, rapidez, rendimiento porcentual, error porcentual). The rest:

English | Mexican Spanish | Source
--- | --- | ---
uncertainty | incertidumbre | live ZornScience pages; UNAM, Guía de Laboratorio de Física
could be off by ± / Find my ± | puede variar ± / Buscar mi ± | plain wording
reading (of a tool) | lectura | UNAM, Guía de Laboratorio de Física
half of the smallest mark | la mitad de la marca más pequeña | plain wording for la mitad de la mínima división (UNAM)
add them / square rule | sumarlos / regla de los cuadrados | plain wording
accepted value | valor aceptado | Style Kit
zeroed balance | balanza tarada | from tarar (Style Kit)
volumetric flask | matraz aforado | Style Kit
caliper | vernier | UNAM, Guía de Laboratorio de Física
tape measure | cinta métrica | Style Kit
stopwatch / photogate | cronómetro / fotocompuerta | Style Kit
lab report | reporte de laboratorio | other activities on this site

## Lab Report Builder (lab-report-builder 1.0.0)

Style Kit terms are reused: reporte de laboratorio, marco de oración, tabla de datos, ensayo, error porcentual, gráfica. The section names match the Spanish lab handouts. Terms marked plain wording have had a limited check.

English | Mexican Spanish | Source
--- | --- | ---
Lab Report Builder (title) | Arma tu reporte de laboratorio | plain wording
Question / Background / Prediction / Procedure | Pregunta / Antecedentes / Predicción / Procedimiento | Spanish lab handouts
Data / Calculations / Claim / Evidence / Reasoning | Datos / Cálculos / Afirmación / Evidencia / Razonamiento | Style Kit; Spanish lab handouts
Sources of error / Works cited | Fuentes de error / Referencias | Spanish lab handouts; plain wording
connecting words | conectores | plain wording (used in Mexican Spanish classes)
Starters / Example / Check | Para empezar / Ejemplo / Revisar | plain wording
subscript / superscript | subíndice / superíndice | standard pair
Google Docs / Google Sheets | Documentos de Google / Hojas de cálculo de Google | Google's own Spanish names
Shared computer | Computadora compartida | plain wording

## Reduced motion notes (faraday-lab 1.3.3, hookes-law-lab 1.3.5, pendulum-lab 1.3.5)

The first words match the note in Kinetics and Collision Theory Sandbox. Limited check, plain wording.

English | Mexican Spanish | Source
--- | --- | ---
Your device asks for less motion | Tu dispositivo pide menos movimiento | Kinetics and Collision Theory Sandbox on this site
Show the motion anyway | Mostrar el movimiento de todos modos | plain wording
Next quarter trip | Siguiente cuarto del viaje | viaje, the lab's word for one full trip of the bob
four cycles | cuatro ciclos | the lab's own Spanish
