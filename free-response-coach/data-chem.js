// Written by free-response-coach/tools/build-data.js from tools/src/. Do not edit by hand.
(function () {
  "use strict";
  var questions = [
{
"id": "chem1",
"course": "chem",
"unit": 1,
"kind": "short",
"minutes": 9,
"url": "https://zornscience.org/science/ap-chemistry/unit-1-atomic-structure-and-properties/",
"unitName": {
"en": "Atomic Structure and Properties",
"es": "Estructura atómica y propiedades"
},
"en": {
"title": "The mystery metal",
"intro": [
"The graph is the complete photoelectron spectrum of a pure element, X. The height of each peak shows the relative number of electrons.",
{
"fig": "c1-pes",
"alt": "Photoelectron spectrum of element X with five peaks. From the highest binding energy to the lowest: peak 1 at 151 megajoules per mole, height 2. Peak 2 at 12.1, height 2. Peak 3 at 7.79, height 6. Peak 4 at 1.09, height 2. Peak 5 at 0.58, height 1."
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Identify</b> element X. <b>Justify</b> your answer with the spectrum."
],
"points": [
{
"tag": "data",
"text": "Aluminum, with evidence from the peaks: 2 + 2 + 6 + 2 + 1 = 13 electrons, or 1*s*^{2} 2*s*^{2} 2*p*^{6} 3*s*^{2} 3*p*^{1}",
"yes": "Aluminum. The peak heights add up to 2 + 2 + 6 + 2 + 1 = 13 electrons, so the atom has 13 protons.",
"no": "Aluminum, because it matches the spectrum.",
"why": "Matches how? Point to the evidence: the peak heights add up to 13 electrons."
}
],
"sample": [
"X is aluminum. The peaks show 1*s*^{2} 2*s*^{2} 2*p*^{6} 3*s*^{2} 3*p*^{1}, which is 13 electrons. A neutral atom with 13 electrons has 13 protons."
]
},
{
"id": "B",
"ask": [
"<b>Explain</b>, using Coulomb's law, why peak 1 has a much higher binding energy than peak 4."
],
"points": [
{
"tag": "why",
"text": "Explaining that the 1*s* electrons are closer to the nucleus (and less shielded), so the nucleus attracts them more strongly",
"yes": "The 1*s* electrons are much closer to the nucleus than the 3*s* electrons, so the attraction is stronger and it takes more energy to remove them.",
"no": "The 1*s* electrons are in the first energy level, so they have a higher binding energy.",
"why": "This names the level but gives no reason. Say what changes in Coulomb's law: a shorter distance, so a stronger attraction."
}
],
"sample": [
"Peak 1 comes from 1*s* electrons and peak 4 from 3*s* electrons. The 1*s* electrons are much closer to the nucleus and are shielded less. By Coulomb's law the attraction is stronger at a shorter distance, so more energy is needed to remove them."
]
},
{
"id": "C",
"ask": [
"The 1*s* peak of the next element on the periodic table is at 178 MJ/mol. <b>Explain</b> why it is higher than peak 1 in the spectrum of X."
],
"points": [
{
"tag": "why",
"text": "Explaining that the next element has one more proton, so its nucleus attracts the 1*s* electrons more strongly",
"yes": "The next element has one more proton. Its 1*s* electrons are held by a larger nuclear charge, so they are harder to remove.",
"no": "The next element has one more electron, so it takes more energy to remove one.",
"why": "An extra electron does not hold the 1*s* electrons tighter. The extra proton does."
}
],
"sample": [
"The next element has one more proton in its nucleus. The 1*s* electrons are still very close to the nucleus with almost no shielding, so the larger positive charge attracts them more strongly."
]
},
{
"id": "D",
"ask": [
"When 1.35 g of X reacts completely with chlorine gas, 6.67 g of a chloride of X forms. <b>Use</b> these data to determine the empirical formula of the chloride. Show your work."
],
"points": [
{
"tag": "calc",
"text": "Using moles from the data: 0.0500 mol Al and 0.150 mol Cl, a 1:3 ratio, so AlCl_{3}",
"yes": "1.35 ÷ 26.98 = 0.0500 mol Al. 6.67 − 1.35 = 5.32 g Cl, and 5.32 ÷ 35.45 = 0.150 mol Cl. The ratio is 1:3, so AlCl_{3}.",
"no": "AlCl_{3}, because aluminum forms 3+ ions and chlorine forms 1− ions.",
"why": "The formula is right, but the question says to use the data. Show the moles of each element."
}
],
"sample": [
"Al: 1.35 g ÷ 26.98 g/mol = 0.0500 mol.",
"Cl: 6.67 g − 1.35 g = 5.32 g, and 5.32 g ÷ 35.45 g/mol = 0.150 mol.",
"0.150 ÷ 0.0500 = 3, so the empirical formula is AlCl_{3}."
]
}
],
"watch": "Coulomb's law has two parts, charge and distance. Say which one changes, then say what happens to the attraction."
},
"es": {
"title": "El metal misterioso",
"intro": [
"La gráfica es el espectro fotoelectrónico completo de un elemento puro, X. La altura de cada pico muestra el número relativo de electrones.",
{
"fig": "c1-pes",
"alt": "Espectro fotoelectrónico del elemento X con cinco picos. De la mayor energía de ligadura a la menor: pico 1 en 151 megajoules por mol, altura 2. Pico 2 en 12.1, altura 2. Pico 3 en 7.79, altura 6. Pico 4 en 1.09, altura 2. Pico 5 en 0.58, altura 1."
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Identifica</b> el elemento X. <b>Justifica</b> tu respuesta con el espectro."
],
"points": [
{
"tag": "data",
"text": "El aluminio, con evidencia de los picos: 2 + 2 + 6 + 2 + 1 = 13 electrones, o 1*s*^{2} 2*s*^{2} 2*p*^{6} 3*s*^{2} 3*p*^{1}",
"yes": "Aluminio. Las alturas de los picos suman 2 + 2 + 6 + 2 + 1 = 13 electrones, así que el átomo tiene 13 protones.",
"no": "Aluminio, porque coincide con el espectro.",
"why": "¿En qué coincide? Señala la evidencia: las alturas de los picos suman 13 electrones."
}
],
"sample": [
"X es aluminio. Los picos muestran 1*s*^{2} 2*s*^{2} 2*p*^{6} 3*s*^{2} 3*p*^{1}, es decir, 13 electrones. Un átomo neutro con 13 electrones tiene 13 protones."
]
},
{
"id": "B",
"ask": [
"<b>Explica</b>, usando la ley de Coulomb, por qué el pico 1 tiene una energía de ligadura mucho mayor que el pico 4."
],
"points": [
{
"tag": "why",
"text": "Explicar que los electrones 1*s* están más cerca del núcleo (y menos apantallados), así que el núcleo los atrae con más fuerza",
"yes": "Los electrones 1*s* están mucho más cerca del núcleo que los electrones 3*s*, así que la atracción es más fuerte y se necesita más energía para quitarlos.",
"no": "Los electrones 1*s* están en el primer nivel de energía, así que tienen una energía de ligadura mayor.",
"why": "Esto nombra el nivel, pero no da una razón. Di qué cambia en la ley de Coulomb: una distancia menor y, por eso, una atracción más fuerte."
}
],
"sample": [
"El pico 1 viene de los electrones 1*s* y el pico 4, de los electrones 3*s*. Los electrones 1*s* están mucho más cerca del núcleo y menos apantallados. Según la ley de Coulomb, la atracción es más fuerte a menor distancia, así que se necesita más energía para quitarlos."
]
},
{
"id": "C",
"ask": [
"El pico 1*s* del siguiente elemento de la tabla periódica está en 178 MJ/mol. <b>Explica</b> por qué es mayor que el pico 1 del espectro de X."
],
"points": [
{
"tag": "why",
"text": "Explicar que el siguiente elemento tiene un protón más, así que su núcleo atrae los electrones 1*s* con más fuerza",
"yes": "El siguiente elemento tiene un protón más. Una carga nuclear mayor atrae sus electrones 1*s*, así que es más difícil quitarlos.",
"no": "El siguiente elemento tiene un electrón más, así que se necesita más energía para quitar uno.",
"why": "Un electrón extra no sujeta mejor a los electrones 1*s*. El protón extra sí."
}
],
"sample": [
"El siguiente elemento tiene un protón más en el núcleo. Los electrones 1*s* siguen muy cerca del núcleo y casi sin apantallamiento, así que la carga positiva mayor los atrae con más fuerza."
]
},
{
"id": "D",
"ask": [
"Cuando 1.35 g de X reaccionan por completo con cloro gaseoso, se forman 6.67 g de un cloruro de X. <b>Usa estos datos</b> para determinar la fórmula empírica del cloruro. Muestra tu trabajo."
],
"points": [
{
"tag": "calc",
"text": "Usar los moles que dan los datos: 0.0500 mol de Al y 0.150 mol de Cl, una razón de 1:3, así que AlCl_{3}",
"yes": "1.35 ÷ 26.98 = 0.0500 mol de Al. 6.67 − 1.35 = 5.32 g de Cl, y 5.32 ÷ 35.45 = 0.150 mol de Cl. La razón es 1:3, así que AlCl_{3}.",
"no": "AlCl_{3}, porque el aluminio forma iones 3+ y el cloro forma iones 1−.",
"why": "La fórmula es correcta, pero la pregunta pide usar los datos. Muestra los moles de cada elemento."
}
],
"sample": [
"Al: 1.35 g ÷ 26.98 g/mol = 0.0500 mol.",
"Cl: 6.67 g − 1.35 g = 5.32 g, y 5.32 g ÷ 35.45 g/mol = 0.150 mol.",
"0.150 ÷ 0.0500 = 3, así que la fórmula empírica es AlCl_{3}."
]
}
],
"watch": "La ley de Coulomb tiene dos partes, la carga y la distancia. Di cuál cambia y luego di qué le pasa a la atracción."
}
},
{
"id": "chem2",
"course": "chem",
"unit": 2,
"kind": "short",
"minutes": 9,
"url": "https://zornscience.org/science/ap-chemistry/unit-2-compound-structure-and-properties/",
"unitName": {
"en": "Compound Structure and Properties",
"es": "Estructura y propiedades de los compuestos"
},
"en": {
"title": "Inside the nitrite ion",
"intro": [
"The nitrite ion, NO_{2}^{−}, is used to cure meats such as ham. In this ion, both oxygen atoms are bonded to the nitrogen atom."
],
"parts": [
{
"id": "A",
"ask": [
"<b>Draw</b> a complete Lewis diagram of the nitrite ion. Show all bonding and nonbonding electrons."
],
"points": [
{
"tag": "draw",
"text": "One N=O double bond, one N-O single bond, a lone pair on nitrogen, and complete octets (18 valence electrons)",
"yes": {
"fig": "c2-y",
"alt": "Lewis diagram of NO2 minus. Nitrogen in the center has one lone pair, a double bond to one oxygen with two lone pairs and a single bond to the other oxygen with three lone pairs."
},
"no": {
"fig": "c2-n",
"alt": "Lewis diagram of NO2 minus. Nitrogen in the center has no lone pair, a double bond to one oxygen with two lone pairs and a single bond to the other oxygen with three lone pairs."
},
"why": "Count the electrons: this drawing has 16, and NO_{2}^{−} has 18. The missing pair belongs on nitrogen."
}
],
"sample": [
"Valence electrons: 5 + 2(6) + 1 = 18.",
{
"fig": "c2-y",
"alt": "Lewis diagram of NO2 minus. Nitrogen in the center has one lone pair, a double bond to one oxygen with two lone pairs and a single bond to the other oxygen with three lone pairs."
}
]
},
{
"id": "B",
"ask": [
"Is the O-N-O bond angle greater than, less than, or equal to 120°? <b>Justify</b> your answer using VSEPR theory."
],
"points": [
{
"tag": "why",
"text": "\"Less than,\" because nitrogen has three electron domains and its lone pair repels the bonding pairs more strongly",
"yes": "Less than 120°. Nitrogen has three electron domains, and the lone pair pushes the two bonds closer together.",
"no": "Less than 120°, because the ion is bent.",
"why": "Bent names the shape. It does not say why the angle is smaller. Name the lone pair and its repulsion."
}
],
"sample": [
"Less than 120°. Nitrogen has three electron domains, which start out 120° apart. The lone pair takes up more space than a bond and pushes the N-O bonds closer together."
]
},
{
"id": "C",
"ask": [
"Both N-O bonds in the ion are 124 pm long. A typical N-O single bond is about 140 pm and a typical N=O double bond is about 120 pm. <b>Explain</b> why the two bonds are the same length."
],
"points": [
{
"tag": "why",
"text": "Explaining that the ion has two resonance structures, so the electrons are spread over both bonds and each bond is an average between a single and a double bond",
"yes": "There are two resonance structures. The real ion is an average of them, with the electrons spread over both bonds, so both bonds are the same, between single and double.",
"no": "The double bond flips back and forth between the two oxygen atoms, so both bonds look the same.",
"why": "Nothing flips. The ion is always one structure, an average, with the electrons spread over both bonds."
}
],
"sample": [
"Two equal resonance structures can be drawn. The real ion is an average of both, with the electrons of the second bond spread over both N-O bonds. Each bond is between a single and a double bond, so the lengths are equal."
]
},
{
"id": "D",
"ask": [
"Is the magnitude of the lattice energy of LiNO_{2} greater than, less than, or equal to that of KNO_{2}? <b>Justify</b> your answer using Coulomb's law."
],
"points": [
{
"tag": "why",
"text": "\"Greater than,\" because Li^{+} is smaller than K^{+}, so the ions are closer together and attract more strongly",
"yes": "Greater than. Li^{+} is smaller than K^{+}, so the ions in LiNO_{2} are closer together and the attraction is stronger.",
"no": "Greater than, because Li^{+} is smaller.",
"why": "So close. Finish the thought: smaller ions sit closer together, so they attract more strongly."
}
],
"sample": [
"Greater than. The charges are the same in both salts, but Li^{+} has a smaller radius than K^{+}. The ions in LiNO_{2} are closer together, so by Coulomb's law they attract more strongly."
]
}
],
"watch": "Resonance does not mean that the ion switches between structures. It means that one drawing is not enough to show where the electrons are."
},
"es": {
"title": "Dentro del ion nitrito",
"intro": [
"El ion nitrito, NO_{2}^{−}, se usa para curar carnes como el jamón. En este ion, los dos átomos de oxígeno están unidos al átomo de nitrógeno."
],
"parts": [
{
"id": "A",
"ask": [
"<b>Dibuja</b> un diagrama de Lewis completo del ion nitrito. Muestra todos los electrones enlazantes y no enlazantes."
],
"points": [
{
"tag": "draw",
"text": "Un enlace doble N=O, un enlace sencillo N-O, un par solitario en el nitrógeno y octetos completos (18 electrones de valencia)",
"yes": {
"fig": "c2-y",
"alt": "Diagrama de Lewis de NO2 menos. El nitrógeno del centro tiene un par solitario, un enlace doble con un oxígeno que tiene dos pares solitarios y un enlace sencillo con el otro oxígeno, que tiene tres pares solitarios."
},
"no": {
"fig": "c2-n",
"alt": "Diagrama de Lewis de NO2 menos. El nitrógeno del centro no tiene par solitario, tiene un enlace doble con un oxígeno que tiene dos pares solitarios y un enlace sencillo con el otro oxígeno, que tiene tres pares solitarios."
},
"why": "Cuenta los electrones: este dibujo tiene 16 y NO_{2}^{−} tiene 18. El par que falta va en el nitrógeno."
}
],
"sample": [
"Electrones de valencia: 5 + 2(6) + 1 = 18.",
{
"fig": "c2-y",
"alt": "Diagrama de Lewis de NO2 menos. El nitrógeno del centro tiene un par solitario, un enlace doble con un oxígeno que tiene dos pares solitarios y un enlace sencillo con el otro oxígeno, que tiene tres pares solitarios."
}
]
},
{
"id": "B",
"ask": [
"¿El ángulo de enlace O-N-O es mayor que, menor que o igual a 120°? <b>Justifica</b> tu respuesta usando la teoría VSEPR."
],
"points": [
{
"tag": "why",
"text": "\"Menor que\", porque el nitrógeno tiene tres dominios de electrones y su par solitario repele con más fuerza a los pares enlazantes",
"yes": "Menor que 120°. El nitrógeno tiene tres dominios de electrones, y el par solitario empuja los dos enlaces y los acerca.",
"no": "Menor que 120°, porque el ion es angular.",
"why": "Angular es el nombre de la forma. No dice por qué el ángulo es menor. Nombra el par solitario y su repulsión."
}
],
"sample": [
"Menor que 120°. El nitrógeno tiene tres dominios de electrones, que en principio están a 120° entre sí. El par solitario ocupa más espacio que un enlace y acerca los enlaces N-O."
]
},
{
"id": "C",
"ask": [
"Los dos enlaces N-O del ion miden 124 pm. Un enlace sencillo N-O típico mide unos 140 pm y un enlace doble N=O típico mide unos 120 pm. <b>Explica</b> por qué los dos enlaces tienen la misma longitud."
],
"points": [
{
"tag": "why",
"text": "Explicar que el ion tiene dos estructuras de resonancia, así que los electrones se reparten entre los dos enlaces y cada enlace es un promedio entre uno sencillo y uno doble",
"yes": "Hay dos estructuras de resonancia. El ion real es un promedio de ellas, con los electrones repartidos entre los dos enlaces, así que los dos enlaces son iguales, entre sencillo y doble.",
"no": "El enlace doble salta de un átomo de oxígeno al otro, así que los dos enlaces se ven iguales.",
"why": "Nada salta. El ion siempre es una sola estructura, un promedio, con los electrones repartidos entre los dos enlaces."
}
],
"sample": [
"Se pueden dibujar dos estructuras de resonancia equivalentes. El ion real es un promedio de las dos, con los electrones del segundo enlace repartidos entre los dos enlaces N-O. Cada enlace está entre uno sencillo y uno doble, así que las longitudes son iguales."
]
},
{
"id": "D",
"ask": [
"¿La magnitud de la energía reticular de LiNO_{2} es mayor que, menor que o igual a la de KNO_{2}? <b>Justifica</b> tu respuesta usando la ley de Coulomb."
],
"points": [
{
"tag": "why",
"text": "\"Mayor que\", porque Li^{+} es más pequeño que K^{+}, así que los iones están más cerca y se atraen con más fuerza",
"yes": "Mayor que. Li^{+} es más pequeño que K^{+}, así que los iones de LiNO_{2} están más cerca y la atracción es más fuerte.",
"no": "Mayor que, porque Li^{+} es más pequeño.",
"why": "Te falta muy poco. Termina la idea: los iones más pequeños quedan más cerca, así que se atraen con más fuerza."
}
],
"sample": [
"Mayor que. Las cargas son iguales en las dos sales, pero Li^{+} tiene un radio menor que K^{+}. Los iones de LiNO_{2} están más cerca, así que, según la ley de Coulomb, se atraen con más fuerza."
]
}
],
"watch": "Resonancia no quiere decir que el ion cambie de una estructura a otra. Quiere decir que un solo dibujo no alcanza para mostrar dónde están los electrones."
}
},
{
"id": "chem3",
"course": "chem",
"unit": 3,
"kind": "long",
"minutes": 23,
"url": "https://zornscience.org/science/ap-chemistry/unit-3-properties-of-substances-and-mixtures/",
"unitName": {
"en": "Properties of Substances and Mixtures",
"es": "Propiedades de sustancias y mezclas"
},
"en": {
"title": "Blue sparkling drink",
"intro": [
"A company makes a blue sparkling drink. The color comes from a dye, the flavor is added as a solution in ethanol, and the bubbles are carbon dioxide. A chemist measures the absorbance of four solutions of the dye at 630 nm in a cuvette with a path length of 1.00 cm.",
{
"table": [
[
"Concentration of dye (M)",
"Absorbance"
],
[
"1.00 × 10^{−6}",
"0.130"
],
[
"2.00 × 10^{−6}",
"0.260"
],
[
"3.00 × 10^{−6}",
"0.390"
],
[
"4.00 × 10^{−6}",
"0.520"
]
]
}
],
"parts": [
{
"id": "A.i",
"ask": [
"The dye absorbs light most strongly at 630 nm. <b>Explain</b> why this makes 630 nm a good wavelength for the measurements."
],
"points": [
{
"tag": "why",
"text": "Saying that a small change in concentration gives the largest change in absorbance, so the measurement is more sensitive",
"yes": "At 630 nm, even a small change in concentration makes a clear change in absorbance, so the measurement is more precise.",
"no": "630 nm is good because the dye absorbs the most light there.",
"why": "The question already says that. Add why it helps: small changes in concentration are easier to measure."
}
],
"sample": [
"Where the dye absorbs most strongly, a small change in concentration gives a large change in absorbance. That makes the measurement more sensitive."
]
},
{
"id": "A.ii",
"ask": [
"<b>Calculate</b> the molar absorptivity of the dye at 630 nm. Include units."
],
"points": [
{
"tag": "calc",
"text": "1.30 × 10^{5} M^{−1} cm^{−1}, with units",
"yes": "*ε* = *A*/(*bc*) = 0.130/[(1.00 cm)(1.00 × 10^{−6} M)] = 1.30 × 10^{5} M^{−1} cm^{−1}",
"no": "*ε* = 0.130/[(1.00)(1.00 × 10^{−6})] = 1.30 × 10^{5}",
"why": "The number is right, but the question asks for units. Dividing by cm and M gives M^{−1} cm^{−1}."
}
],
"sample": [
"*A* = *εbc*, so *ε* = *A*/(*bc*) = 0.130/[(1.00 cm)(1.00 × 10^{−6} M)] = 1.30 × 10^{5} M^{−1} cm^{−1}"
]
},
{
"id": "B",
"ask": [
"The chemist removes the gas from the drink, adds water to 5.00 mL of the drink until the volume is 50.00 mL, and measures an absorbance of 0.325 for the diluted sample. Only the dye absorbs light at 630 nm. <b>Calculate</b> the concentration of dye in the original drink."
],
"points": [
{
"tag": "calc",
"text": "The concentration of the diluted sample: 0.325/(1.30 × 10^{5}) = 2.50 × 10^{−6} M, or a value consistent with part A",
"yes": "*c* = *A*/(*εb*) = 0.325/(1.30 × 10^{5}) = 2.50 × 10^{−6} M in the diluted sample",
"no": "*c* = *A* × *ε* = (0.325)(1.30 × 10^{5}) = 4.23 × 10^{4} M",
"why": "Solve for *c* before you use numbers: divide by *ε*, not multiply. A concentration of 42,300 M is also impossible, which is a sign to check."
},
{
"tag": "calc",
"text": "Multiplying by the dilution factor of 10: 2.50 × 10^{−5} M in the drink, or a value consistent with the first step",
"yes": "The sample was diluted from 5.00 mL to 50.00 mL, so the drink is 10 times more concentrated: 2.50 × 10^{−5} M.",
"no": "The concentration of dye in the drink is 2.50 × 10^{−6} M.",
"why": "That is the diluted sample. The drink was diluted 10 times, so multiply by 10."
}
],
"sample": [
"Diluted sample: *c* = 0.325/[(1.30 × 10^{5} M^{−1} cm^{−1})(1.00 cm)] = 2.50 × 10^{−6} M",
"Drink: (2.50 × 10^{−6} M)(50.00 mL/5.00 mL) = 2.50 × 10^{−5} M"
]
},
{
"id": "C",
"ask": [
"There was a fingerprint on the cuvette when the chemist measured the diluted drink. Will the calculated concentration of dye be greater than, less than, or equal to the actual concentration? <b>Justify</b> your answer."
],
"points": [
{
"tag": "why",
"text": "\"Greater than,\" because the fingerprint blocks some light, so the measured absorbance is too high",
"yes": "Greater than. The fingerprint blocks some of the light, so the absorbance reads too high, and so does the concentration.",
"no": "Greater than, because the fingerprint affects the measurement.",
"why": "Affects it how? Say that it blocks light, so the absorbance is too high."
}
],
"sample": [
"Greater than. The fingerprint absorbs or scatters some of the light, so less light reaches the detector. The absorbance reads too high, and a higher absorbance gives a higher calculated concentration."
]
},
{
"id": "D",
"ask": [
"Ethanol and dimethyl ether have the same molecular formula, C_{2}H_{6}O. <b>Explain</b> the difference in their boiling points in terms of intermolecular forces.",
{
"table": [
[
"Substance",
"Structure",
"Boiling point (°C)"
],
[
"Ethanol",
"CH_{3}CH_{2}OH",
"78"
],
[
"Dimethyl ether",
"CH_{3}OCH_{3}",
"−24"
]
]
}
],
"points": [
{
"tag": "know",
"text": "Stating that ethanol molecules form hydrogen bonds with each other (they have an O-H bond) and dimethyl ether molecules do not",
"yes": "Ethanol has an O-H bond, so its molecules form hydrogen bonds with each other. Dimethyl ether has no O-H bond, so it has only dipole-dipole and dispersion forces.",
"no": "Ethanol has hydrogen bonds because it contains hydrogen and oxygen.",
"why": "So does dimethyl ether. Hydrogen bonds between molecules need H bonded to N, O, or F. Say that ethanol has O-H and the ether does not."
},
{
"tag": "why",
"text": "Explaining that the forces between ethanol molecules are stronger, so more energy is needed to separate the molecules",
"yes": "The forces between ethanol molecules are stronger, so it takes more energy to pull the molecules apart and boil the liquid.",
"no": "The bonds in ethanol are stronger, so it takes more heat to break them.",
"why": "Which bonds? Boiling does not break the bonds inside a molecule. Say that the forces between molecules are stronger."
}
],
"sample": [
"Both substances have dispersion and dipole-dipole forces. Ethanol also has an O-H bond, so its molecules form hydrogen bonds with each other. Dimethyl ether has no H bonded to O.",
"The forces between ethanol molecules are stronger, so more energy is needed to separate them, and the boiling point is higher."
]
},
{
"id": "E.i",
"ask": [
"The chemist collects all of the carbon dioxide from one can in a rigid 2.00 L container at 25 °C. The pressure is 0.612 atm. <b>Calculate</b> the moles of carbon dioxide."
],
"points": [
{
"tag": "calc",
"text": "*n* = *PV*/(*RT*) = 0.0501 mol (0.0500 mol is also correct), with the temperature in kelvins",
"yes": "*n* = (0.612 atm)(2.00 L)/[(0.08206 L·atm/(mol·K))(298 K)] = 0.0501 mol",
"no": "*n* = (0.612)(2.00)/[(0.08206)(25)] = 0.597 mol",
"why": "The temperature must be in kelvins: 25 + 273 = 298 K."
}
],
"sample": [
"*n* = *PV*/(*RT*) = (0.612 atm)(2.00 L)/[(0.08206 L·atm/(mol·K))(298 K)] = 0.0501 mol"
]
},
{
"id": "E.ii",
"ask": [
"The container is heated to 50 °C. <b>Explain</b>, in terms of the motion of the particles, why the pressure increases."
],
"points": [
{
"tag": "why",
"text": "Explaining that the molecules move faster, so they hit the walls more often and with more force",
"yes": "At a higher temperature the molecules move faster. They hit the walls more often and harder, so the pressure goes up.",
"no": "The pressure increases because pressure and temperature are directly proportional.",
"why": "That is the gas law. The question asks about particles: how they move and how they hit the walls."
}
],
"sample": [
"At 50 °C the average kinetic energy of the molecules is higher, so they move faster. They hit the walls more often and with more force, so the pressure increases."
]
},
{
"id": "E.iii",
"ask": [
"When the gas is cooled and compressed until it is close to becoming a liquid, the measured pressure is lower than the pressure from *PV* = *nRT*. <b>Explain</b> why."
],
"points": [
{
"tag": "why",
"text": "Explaining that attractions between the molecules reduce the force of their collisions with the walls",
"yes": "The molecules are close together and slow, so they attract each other. That pulls them back a little, and they hit the walls with less force.",
"no": "Real gases do not follow the ideal gas law at low temperatures.",
"why": "This says that the gas is not ideal, but not why. Name the cause: attractions between the molecules."
}
],
"sample": [
"When the molecules are slow and close together, the attractions between them matter. The attractions pull molecules away from the walls, so the collisions are weaker and the pressure is lower than the ideal value."
]
}
],
"watch": "Boiling separates molecules from each other. It does not break the covalent bonds inside them."
},
"es": {
"title": "Bebida azul con gas",
"intro": [
"Una empresa hace una bebida azul con gas. El color viene de un colorante, el sabor se agrega disuelto en etanol y las burbujas son de dióxido de carbono. Una química mide la absorbancia de cuatro soluciones del colorante a 630 nm en una celda con una longitud de trayectoria de 1.00 cm.",
{
"table": [
[
"Concentración del colorante (M)",
"Absorbancia"
],
[
"1.00 × 10^{−6}",
"0.130"
],
[
"2.00 × 10^{−6}",
"0.260"
],
[
"3.00 × 10^{−6}",
"0.390"
],
[
"4.00 × 10^{−6}",
"0.520"
]
]
}
],
"parts": [
{
"id": "A.i",
"ask": [
"El colorante absorbe más luz a 630 nm que a cualquier otra longitud de onda. <b>Explica</b> por qué esto hace que 630 nm sea una buena longitud de onda para las mediciones."
],
"points": [
{
"tag": "why",
"text": "Decir que un cambio pequeño de concentración da el mayor cambio de absorbancia, así que la medición es más sensible",
"yes": "A 630 nm, hasta un cambio pequeño de concentración produce un cambio claro de absorbancia, así que la medición es más precisa.",
"no": "630 nm es buena porque ahí el colorante absorbe más luz.",
"why": "Eso ya lo dice la pregunta. Agrega por qué ayuda: los cambios pequeños de concentración son más fáciles de medir."
}
],
"sample": [
"Donde el colorante absorbe más luz, un cambio pequeño de concentración da un cambio grande de absorbancia. Eso hace que la medición sea más sensible."
]
},
{
"id": "A.ii",
"ask": [
"<b>Calcula</b> la absortividad molar del colorante a 630 nm. Incluye las unidades."
],
"points": [
{
"tag": "calc",
"text": "1.30 × 10^{5} M^{−1} cm^{−1}, con unidades",
"yes": "*ε* = *A*/(*bc*) = 0.130/[(1.00 cm)(1.00 × 10^{−6} M)] = 1.30 × 10^{5} M^{−1} cm^{−1}",
"no": "*ε* = 0.130/[(1.00)(1.00 × 10^{−6})] = 1.30 × 10^{5}",
"why": "El número es correcto, pero la pregunta pide unidades. Al dividir entre cm y M queda M^{−1} cm^{−1}."
}
],
"sample": [
"*A* = *εbc*, así que *ε* = *A*/(*bc*) = 0.130/[(1.00 cm)(1.00 × 10^{−6} M)] = 1.30 × 10^{5} M^{−1} cm^{−1}"
]
},
{
"id": "B",
"ask": [
"La química le quita el gas a la bebida, agrega agua a 5.00 mL de la bebida hasta que el volumen es de 50.00 mL y mide una absorbancia de 0.325 en la muestra diluida. A 630 nm solo el colorante absorbe luz. <b>Calcula</b> la concentración del colorante en la bebida original."
],
"points": [
{
"tag": "calc",
"text": "La concentración de la muestra diluida: 0.325/(1.30 × 10^{5}) = 2.50 × 10^{−6} M, o un valor congruente con la parte A",
"yes": "*c* = *A*/(*εb*) = 0.325/(1.30 × 10^{5}) = 2.50 × 10^{−6} M en la muestra diluida",
"no": "*c* = *A* × *ε* = (0.325)(1.30 × 10^{5}) = 4.23 × 10^{4} M",
"why": "Despeja *c* antes de usar números: divide entre *ε*, no multipliques. Además, una concentración de 42,300 M es imposible, señal de que hay que revisar."
},
{
"tag": "calc",
"text": "Multiplicar por el factor de dilución, 10: 2.50 × 10^{−5} M en la bebida, o un valor congruente con el primer paso",
"yes": "La muestra se diluyó de 5.00 mL a 50.00 mL, así que la bebida está 10 veces más concentrada: 2.50 × 10^{−5} M.",
"no": "La concentración del colorante en la bebida es de 2.50 × 10^{−6} M.",
"why": "Esa es la muestra diluida. La bebida se diluyó 10 veces, así que multiplica por 10."
}
],
"sample": [
"Muestra diluida: *c* = 0.325/[(1.30 × 10^{5} M^{−1} cm^{−1})(1.00 cm)] = 2.50 × 10^{−6} M",
"Bebida: (2.50 × 10^{−6} M)(50.00 mL/5.00 mL) = 2.50 × 10^{−5} M"
]
},
{
"id": "C",
"ask": [
"La celda tenía una huella digital cuando la química midió la bebida diluida. ¿La concentración calculada del colorante será mayor que, menor que o igual a la concentración real? <b>Justifica</b> tu respuesta."
],
"points": [
{
"tag": "why",
"text": "\"Mayor que\", porque la huella bloquea parte de la luz, así que la absorbancia medida es demasiado alta",
"yes": "Mayor que. La huella bloquea parte de la luz, así que la absorbancia sale demasiado alta, y la concentración también.",
"no": "Mayor que, porque la huella afecta la medición.",
"why": "¿Cómo la afecta? Di que bloquea luz, así que la absorbancia es demasiado alta."
}
],
"sample": [
"Mayor que. La huella absorbe o dispersa parte de la luz, así que llega menos luz al detector. La absorbancia sale demasiado alta, y una absorbancia más alta da una concentración calculada mayor."
]
},
{
"id": "D",
"ask": [
"El etanol y el éter dimetílico tienen la misma fórmula molecular, C_{2}H_{6}O. <b>Explica</b> la diferencia entre sus puntos de ebullición en términos de las fuerzas intermoleculares.",
{
"table": [
[
"Sustancia",
"Estructura",
"Punto de ebullición (°C)"
],
[
"Etanol",
"CH_{3}CH_{2}OH",
"78"
],
[
"Éter dimetílico",
"CH_{3}OCH_{3}",
"−24"
]
]
}
],
"points": [
{
"tag": "know",
"text": "Decir que las moléculas de etanol forman puentes de hidrógeno entre sí (tienen un enlace O-H) y las de éter dimetílico no",
"yes": "El etanol tiene un enlace O-H, así que sus moléculas forman puentes de hidrógeno entre sí. El éter dimetílico no tiene enlace O-H, así que solo tiene fuerzas dipolo-dipolo y de dispersión.",
"no": "El etanol tiene puentes de hidrógeno porque contiene hidrógeno y oxígeno.",
"why": "El éter dimetílico también. Un puente de hidrógeno entre moléculas necesita un H unido a N, O o F. Di que el etanol tiene O-H y el éter no."
},
{
"tag": "why",
"text": "Explicar que las fuerzas entre las moléculas de etanol son más fuertes, así que se necesita más energía para separar las moléculas",
"yes": "Las fuerzas entre las moléculas de etanol son más fuertes, así que se necesita más energía para separar las moléculas y hacer hervir el líquido.",
"no": "Los enlaces del etanol son más fuertes, así que se necesita más calor para romperlos.",
"why": "¿Cuáles enlaces? Hervir no rompe los enlaces dentro de una molécula. Di que las fuerzas entre las moléculas son más fuertes."
}
],
"sample": [
"Las dos sustancias tienen fuerzas de dispersión y dipolo-dipolo. Además, el etanol tiene un enlace O-H, así que sus moléculas forman puentes de hidrógeno entre sí. El éter dimetílico no tiene H unido a O.",
"Las fuerzas entre las moléculas de etanol son más fuertes, así que se necesita más energía para separarlas, y el punto de ebullición es más alto."
]
},
{
"id": "E.i",
"ask": [
"La química junta todo el dióxido de carbono de una lata en un recipiente rígido de 2.00 L a 25 °C. La presión es de 0.612 atm. <b>Calcula</b> los moles de dióxido de carbono."
],
"points": [
{
"tag": "calc",
"text": "*n* = *PV*/(*RT*) = 0.0501 mol (0.0500 mol también es correcto), con la temperatura en kelvins",
"yes": "*n* = (0.612 atm)(2.00 L)/[(0.08206 L·atm/(mol·K))(298 K)] = 0.0501 mol",
"no": "*n* = (0.612)(2.00)/[(0.08206)(25)] = 0.597 mol",
"why": "La temperatura tiene que estar en kelvins: 25 + 273 = 298 K."
}
],
"sample": [
"*n* = *PV*/(*RT*) = (0.612 atm)(2.00 L)/[(0.08206 L·atm/(mol·K))(298 K)] = 0.0501 mol"
]
},
{
"id": "E.ii",
"ask": [
"El recipiente se calienta a 50 °C. <b>Explica</b>, en términos del movimiento de las partículas, por qué aumenta la presión."
],
"points": [
{
"tag": "why",
"text": "Explicar que las moléculas se mueven más rápido, así que chocan con las paredes más seguido y con más fuerza",
"yes": "A mayor temperatura las moléculas se mueven más rápido. Chocan con las paredes más seguido y más fuerte, así que la presión sube.",
"no": "La presión aumenta porque la presión y la temperatura son directamente proporcionales.",
"why": "Esa es la ley de los gases. La pregunta es sobre las partículas: cómo se mueven y cómo chocan con las paredes."
}
],
"sample": [
"A 50 °C la energía cinética promedio de las moléculas es mayor, así que se mueven más rápido. Chocan con las paredes más seguido y con más fuerza, y por eso aumenta la presión."
]
},
{
"id": "E.iii",
"ask": [
"Cuando el gas se enfría y se comprime hasta que está cerca de volverse líquido, la presión medida es menor que la presión que da *PV* = *nRT*. <b>Explica</b> por qué."
],
"points": [
{
"tag": "why",
"text": "Explicar que las atracciones entre las moléculas reducen la fuerza de sus choques con las paredes",
"yes": "Las moléculas están cerca y se mueven despacio, así que se atraen. Eso las jala un poco hacia atrás, y chocan con las paredes con menos fuerza.",
"no": "Los gases reales no siguen la ley de los gases ideales a temperaturas bajas.",
"why": "Esto dice que el gas no es ideal, pero no dice por qué. Nombra la causa: las atracciones entre las moléculas."
}
],
"sample": [
"Cuando las moléculas son lentas y están cerca, las atracciones entre ellas importan. Las atracciones las jalan y las alejan de las paredes, así que los choques son más débiles y la presión es menor que el valor ideal."
]
}
],
"watch": "Al hervir, las moléculas se separan unas de otras. No se rompen los enlaces covalentes dentro de ellas."
}
},
{
"id": "chem4",
"course": "chem",
"unit": 4,
"kind": "short",
"minutes": 9,
"url": "https://zornscience.org/science/ap-chemistry/unit-4-chemical-reactions/",
"unitName": {
"en": "Chemical Reactions",
"es": "Reacciones químicas"
},
"en": {
"title": "Iron in a tablet",
"intro": [
"An iron tablet contains iron as Fe^{2+} ions. A student dissolves one tablet in dilute sulfuric acid and titrates the solution with 0.0200 M KMnO_{4}. The solution first stays pale pink after 11.65 mL of KMnO_{4} has been added. The half-reactions are:",
"Fe^{2+}(*aq*) → Fe^{3+}(*aq*) + *e*^{−}",
"MnO_{4}^{−}(*aq*) + 8H^{+}(*aq*) + 5*e*^{−} → Mn^{2+}(*aq*) + 4H_{2}O(*l*)"
],
"parts": [
{
"id": "A",
"ask": [
"<b>Write</b> the balanced net ionic equation for the titration reaction."
],
"points": [
{
"tag": "know",
"text": "MnO_{4}^{−} + 8H^{+} + 5Fe^{2+} → Mn^{2+} + 4H_{2}O + 5Fe^{3+}",
"yes": "MnO_{4}^{−} + 8H^{+} + 5Fe^{2+} → Mn^{2+} + 4H_{2}O + 5Fe^{3+}",
"no": "MnO_{4}^{−} + 8H^{+} + Fe^{2+} → Mn^{2+} + 4H_{2}O + Fe^{3+}",
"why": "The atoms balance, but the charge does not: 9+ on the left and 5+ on the right. Multiply the iron half-reaction by 5 so the electrons cancel."
}
],
"sample": [
"Multiply the iron half-reaction by 5 so that 5 electrons are lost and 5 are gained, then add the half-reactions.",
"MnO_{4}^{−} + 8H^{+} + 5Fe^{2+} → Mn^{2+} + 4H_{2}O + 5Fe^{3+}"
]
},
{
"id": "B",
"ask": [
"<b>Identify</b> the ion that is oxidized. <b>Justify</b> your answer using oxidation numbers."
],
"points": [
{
"tag": "why",
"text": "Fe^{2+}, because the oxidation number of iron increases from +2 to +3",
"yes": "Fe^{2+} is oxidized. The oxidation number of iron goes up from +2 to +3.",
"no": "Fe^{2+} is oxidized, because it loses electrons.",
"why": "True, but the question asks for oxidation numbers. Add them: iron goes from +2 to +3."
}
],
"sample": [
"Fe^{2+} is oxidized. Its oxidation number increases from +2 to +3 as it loses an electron."
]
},
{
"id": "C",
"ask": [
"<b>Calculate</b> the mass of iron in the tablet, in milligrams."
],
"points": [
{
"tag": "calc",
"text": "The moles of Fe^{2+}, using the 1:5 ratio: (0.01165 L)(0.0200 M)(5) = 1.165 × 10^{−3} mol",
"yes": "(0.01165 L)(0.0200 mol/L) = 2.33 × 10^{−4} mol MnO_{4}^{−}. Times 5 is 1.165 × 10^{−3} mol Fe^{2+}.",
"no": "(0.01165 L)(0.0200 mol/L) = 2.33 × 10^{−4} mol, so there are 2.33 × 10^{−4} mol of Fe^{2+}.",
"why": "These are moles of MnO_{4}^{−}. Each one reacts with 5 Fe^{2+}, so multiply by 5."
},
{
"tag": "calc",
"text": "The mass in milligrams: 65.1 mg, or a value consistent with the moles found",
"yes": "(1.165 × 10^{−3} mol)(55.85 g/mol) = 0.0651 g = 65.1 mg",
"no": "(1.165 × 10^{−3} mol)(55.85 g/mol) = 0.0651",
"why": "No unit, and the question asks for milligrams. 0.0651 g is 65.1 mg."
}
],
"sample": [
"Moles of MnO_{4}^{−}: (0.01165 L)(0.0200 mol/L) = 2.33 × 10^{−4} mol",
"Moles of Fe^{2+}: (2.33 × 10^{−4} mol)(5) = 1.165 × 10^{−3} mol",
"Mass: (1.165 × 10^{−3} mol)(55.85 g/mol) = 0.0651 g = 65.1 mg"
]
}
],
"watch": "In a net ionic equation, check the charge as well as the atoms. Both sides must match."
},
"es": {
"title": "Hierro en una tableta",
"intro": [
"Una tableta de hierro contiene hierro en forma de iones Fe^{2+}. Un estudiante disuelve una tableta en ácido sulfúrico diluido y titula la solución con KMnO_{4} 0.0200 M. La solución se queda de color rosa pálido por primera vez después de agregar 11.65 mL de KMnO_{4}. Las semirreacciones son:",
"Fe^{2+}(*aq*) → Fe^{3+}(*aq*) + *e*^{−}",
"MnO_{4}^{−}(*aq*) + 8H^{+}(*aq*) + 5*e*^{−} → Mn^{2+}(*aq*) + 4H_{2}O(*l*)"
],
"parts": [
{
"id": "A",
"ask": [
"<b>Escribe</b> la ecuación iónica neta balanceada de la reacción de la titulación."
],
"points": [
{
"tag": "know",
"text": "MnO_{4}^{−} + 8H^{+} + 5Fe^{2+} → Mn^{2+} + 4H_{2}O + 5Fe^{3+}",
"yes": "MnO_{4}^{−} + 8H^{+} + 5Fe^{2+} → Mn^{2+} + 4H_{2}O + 5Fe^{3+}",
"no": "MnO_{4}^{−} + 8H^{+} + Fe^{2+} → Mn^{2+} + 4H_{2}O + Fe^{3+}",
"why": "Los átomos están balanceados, pero la carga no: 9+ a la izquierda y 5+ a la derecha. Multiplica por 5 la semirreacción del hierro para que se cancelen los electrones."
}
],
"sample": [
"Multiplica por 5 la semirreacción del hierro para que se pierdan 5 electrones y se ganen 5, y luego suma las semirreacciones.",
"MnO_{4}^{−} + 8H^{+} + 5Fe^{2+} → Mn^{2+} + 4H_{2}O + 5Fe^{3+}"
]
},
{
"id": "B",
"ask": [
"<b>Identifica</b> el ion que se oxida. <b>Justifica</b> tu respuesta usando números de oxidación."
],
"points": [
{
"tag": "why",
"text": "Fe^{2+}, porque el número de oxidación del hierro aumenta de +2 a +3",
"yes": "Se oxida Fe^{2+}. El número de oxidación del hierro sube de +2 a +3.",
"no": "Se oxida Fe^{2+}, porque pierde electrones.",
"why": "Es cierto, pero la pregunta pide números de oxidación. Agrégalos: el hierro pasa de +2 a +3."
}
],
"sample": [
"Se oxida Fe^{2+}. Su número de oxidación aumenta de +2 a +3 al perder un electrón."
]
},
{
"id": "C",
"ask": [
"<b>Calcula</b> la masa de hierro en la tableta, en miligramos."
],
"points": [
{
"tag": "calc",
"text": "Los moles de Fe^{2+}, usando la razón 1:5: (0.01165 L)(0.0200 M)(5) = 1.165 × 10^{−3} mol",
"yes": "(0.01165 L)(0.0200 mol/L) = 2.33 × 10^{−4} mol de MnO_{4}^{−}. Por 5 da 1.165 × 10^{−3} mol de Fe^{2+}.",
"no": "(0.01165 L)(0.0200 mol/L) = 2.33 × 10^{−4} mol, así que hay 2.33 × 10^{−4} mol de Fe^{2+}.",
"why": "Esos son los moles de MnO_{4}^{−}. Cada uno reacciona con 5 Fe^{2+}, así que multiplica por 5."
},
{
"tag": "calc",
"text": "La masa en miligramos: 65.1 mg, o un valor congruente con los moles encontrados",
"yes": "(1.165 × 10^{−3} mol)(55.85 g/mol) = 0.0651 g = 65.1 mg",
"no": "(1.165 × 10^{−3} mol)(55.85 g/mol) = 0.0651",
"why": "No tiene unidad, y la pregunta pide miligramos. 0.0651 g son 65.1 mg."
}
],
"sample": [
"Moles de MnO_{4}^{−}: (0.01165 L)(0.0200 mol/L) = 2.33 × 10^{−4} mol",
"Moles de Fe^{2+}: (2.33 × 10^{−4} mol)(5) = 1.165 × 10^{−3} mol",
"Masa: (1.165 × 10^{−3} mol)(55.85 g/mol) = 0.0651 g = 65.1 mg"
]
}
],
"watch": "En una ecuación iónica neta, revisa la carga además de los átomos. Los dos lados tienen que coincidir."
}
},
{
"id": "chem5",
"course": "chem",
"unit": 5,
"kind": "long",
"minutes": 23,
"url": "https://zornscience.org/science/ap-chemistry/unit-5-kinetics/",
"unitName": {
"en": "Kinetics",
"es": "Cinética"
},
"en": {
"title": "How fast does NOBr form?",
"intro": [
"Nitrogen monoxide and bromine gas react at constant temperature:",
"2NO(*g*) + Br_{2}(*g*) → 2NOBr(*g*)",
"A student measures the initial rate of the reaction in three experiments.",
{
"table": [
[
"Experiment",
"[NO] (M)",
"[Br_{2}] (M)",
"Initial rate at which Br_{2} is used (M/s)"
],
[
"1",
"0.100",
"0.100",
"0.0120"
],
[
"2",
"0.100",
"0.200",
"0.0240"
],
[
"3",
"0.300",
"0.100",
"0.108"
]
]
}
],
"parts": [
{
"id": "A.i",
"ask": [
"<b>Determine</b> the order of the reaction with respect to NO. <b>Justify</b> your answer with the data."
],
"points": [
{
"tag": "data",
"text": "Second order, using experiments 1 and 3: [NO] triples, [Br_{2}] is constant, and the rate is 9 times as large (9 = 3^{2})",
"yes": "Second order. From experiment 1 to 3, [NO] triples and [Br_{2}] stays the same. The rate goes up 9 times, and 9 = 3^{2}.",
"no": "Second order, because the coefficient of NO in the equation is 2.",
"why": "Orders come from data, not from coefficients. Compare two experiments."
}
],
"sample": [
"In experiments 1 and 3, [Br_{2}] is constant and [NO] triples. The rate increases by a factor of 0.108/0.0120 = 9 = 3^{2}, so the reaction is second order in NO."
]
},
{
"id": "A.ii",
"ask": [
"<b>Determine</b> the order of the reaction with respect to Br_{2}. <b>Justify</b> your answer with the data."
],
"points": [
{
"tag": "data",
"text": "First order, using experiments 1 and 2: [Br_{2}] doubles, [NO] is constant, and the rate doubles",
"yes": "First order. From experiment 1 to 2, [Br_{2}] doubles while [NO] stays at 0.100 M, and the rate doubles.",
"no": "First order, because it is not squared.",
"why": "That repeats the answer. Give the evidence: name the two experiments and say what changed."
}
],
"sample": [
"In experiments 1 and 2, [NO] is constant and [Br_{2}] doubles. The rate also doubles, from 0.0120 to 0.0240 M/s, so the reaction is first order in Br_{2}."
]
},
{
"id": "B.i",
"ask": [
"<b>Write</b> the rate law for the reaction."
],
"points": [
{
"tag": "know",
"text": "Rate = *k*[NO]^{2}[Br_{2}], or a rate law consistent with part A",
"yes": "rate = *k*[NO]^{2}[Br_{2}]",
"no": "rate = [NO]^{2}[Br_{2}]",
"why": "The rate constant *k* is missing. A rate law always includes it."
}
],
"sample": [
"rate = *k*[NO]^{2}[Br_{2}]"
]
},
{
"id": "B.ii",
"ask": [
"<b>Calculate</b> the value of the rate constant, *k*. Include units."
],
"points": [
{
"tag": "calc",
"text": "The value 12.0, or a value consistent with the rate law",
"yes": "*k* = rate/([NO]^{2}[Br_{2}]) = 0.0120/[(0.100)^{2}(0.100)] = 12.0",
"no": "*k* = (0.0120)(0.100)^{2}(0.100) = 1.20 × 10^{−5}",
"why": "Solve for *k* first: divide the rate by the concentrations."
},
{
"tag": "calc",
"text": "Units that match the rate law: M^{−2} s^{−1}",
"yes": "(M/s)/(M^{2} · M) = M^{−2} s^{−1}",
"no": "*k* = 12.0 M/s",
"why": "M/s is the unit of the rate. Divide it by M^{3} to get the unit of *k*."
}
],
"sample": [
"*k* = rate/([NO]^{2}[Br_{2}]) = (0.0120 M/s)/[(0.100 M)^{2}(0.100 M)] = 12.0 M^{−2} s^{−1}"
]
},
{
"id": "C",
"ask": [
"<b>Calculate</b> the initial rate at which NOBr forms in experiment 1."
],
"points": [
{
"tag": "calc",
"text": "Using the 2:1 ratio: 0.0240 M/s",
"yes": "2 NOBr form for every 1 Br_{2} used, so the rate is 2(0.0120) = 0.0240 M/s.",
"no": "The rate is 0.0120 M/s, because all of the rates in a reaction are the same.",
"why": "Look at the coefficients. Two NOBr form each time one Br_{2} is used, so NOBr forms twice as fast."
}
],
"sample": [
"2 mol of NOBr form for each 1 mol of Br_{2} used: 2(0.0120 M/s) = 0.0240 M/s"
]
},
{
"id": "D.i",
"ask": [
"This mechanism is proposed:",
"Step 1: NO + Br_{2} ⇌ NOBr_{2} (fast)",
"Step 2: NOBr_{2} + NO → 2NOBr (slow)",
"<b>Show that</b> the steps add up to the overall equation, and identify the intermediate."
],
"points": [
{
"tag": "know",
"text": "Adding the steps, canceling NOBr_{2}, and identifying NOBr_{2} as the intermediate",
"yes": "NO + Br_{2} + NOBr_{2} + NO → NOBr_{2} + 2NOBr. Cancel NOBr_{2}: 2NO + Br_{2} → 2NOBr. The intermediate is NOBr_{2}, which forms in step 1 and is used in step 2.",
"no": "The intermediate is NOBr_{2}, because it forms in step 1 and is used in step 2.",
"why": "Good, but that is half of the answer. Also show that the steps add up to the overall equation."
}
],
"sample": [
"Add the steps: NO + Br_{2} + NOBr_{2} + NO → NOBr_{2} + 2NOBr. NOBr_{2} is on both sides, so it cancels: 2NO + Br_{2} → 2NOBr.",
"NOBr_{2} is the intermediate. It forms in step 1 and is used in step 2."
]
},
{
"id": "D.ii",
"ask": [
"<b>Show that</b> the mechanism is consistent with the rate law in part B."
],
"points": [
{
"tag": "why",
"text": "Using the slow step and replacing [NOBr_{2}] with the fast equilibrium to get rate = *k*[NO]^{2}[Br_{2}]",
"yes": "Slow step: rate = *k*_{2}[NOBr_{2}][NO]. From step 1, [NOBr_{2}] = *K*[NO][Br_{2}]. So rate = *k*_{2}*K*[NO]^{2}[Br_{2}].",
"no": "The slow step gives rate = *k*_{2}[NOBr_{2}][NO], so the mechanism is consistent.",
"why": "An intermediate cannot stay in the rate law. Use the fast equilibrium to replace [NOBr_{2}]."
}
],
"sample": [
"The slow step sets the rate: rate = *k*_{2}[NOBr_{2}][NO].",
"Step 1 is a fast equilibrium, so *K* = [NOBr_{2}]/([NO][Br_{2}]) and [NOBr_{2}] = *K*[NO][Br_{2}].",
"Substitute: rate = *k*_{2}*K*[NO]^{2}[Br_{2}] = *k*[NO]^{2}[Br_{2}], which matches part B."
]
},
{
"id": "E",
"ask": [
"The student repeats experiment 1 at a higher temperature, and the rate increases. <b>Explain</b> why, in terms of collisions and activation energy."
],
"points": [
{
"tag": "why",
"text": "Explaining that a larger fraction of the collisions have at least the activation energy",
"yes": "At a higher temperature, a larger fraction of the collisions have enough energy to get over the activation energy, so more of them make product.",
"no": "The molecules move faster, so they collide more often.",
"why": "That is only a small part of it. The main reason is that more of the collisions have at least the activation energy."
}
],
"sample": [
"At a higher temperature the molecules have more kinetic energy on average. A larger fraction of the collisions have at least the activation energy, so more collisions each second lead to a reaction."
]
},
{
"id": "F",
"ask": [
"The diagram shows a simplified energy profile for the reaction without a catalyst. On the same axes, <b>sketch</b> the profile with a catalyst.",
{
"fig": "c5-ep",
"alt": "Energy profile. The curve starts at the energy of the reactants, rises to a peak and falls to products that are lower in energy than the reactants."
}
],
"points": [
{
"tag": "draw",
"text": "A curve with a lower peak that starts and ends at the same energies as the original curve",
"yes": {
"fig": "c5-ep-y",
"alt": "Energy profile with a second, dashed curve for the catalyst. The dashed curve starts and ends at the same energies as the first curve, and its peak is lower."
},
"no": {
"fig": "c5-ep-n",
"alt": "Energy profile with a second, dashed curve for the catalyst. The dashed curve starts at the same energy as the first curve, its peak is lower, and it ends at a lower energy."
},
"why": "The lower peak is right. The products must stay at the same energy, because a catalyst does not change ΔH."
}
],
"sample": [
{
"fig": "c5-ep-y",
"alt": "Energy profile with a second, dashed curve for the catalyst. The dashed curve starts and ends at the same energies as the first curve, and its peak is lower."
}
]
}
],
"watch": "The exponents in a rate law come from experiments. They match the coefficients only by chance, or in an elementary step."
},
"es": {
"title": "¿Qué tan rápido se forma el NOBr?",
"intro": [
"El monóxido de nitrógeno y el bromo gaseoso reaccionan a temperatura constante:",
"2NO(*g*) + Br_{2}(*g*) → 2NOBr(*g*)",
"Una estudiante mide la velocidad inicial de la reacción en tres experimentos.",
{
"table": [
[
"Experimento",
"[NO] (M)",
"[Br_{2}] (M)",
"Velocidad inicial a la que se consume Br_{2} (M/s)"
],
[
"1",
"0.100",
"0.100",
"0.0120"
],
[
"2",
"0.100",
"0.200",
"0.0240"
],
[
"3",
"0.300",
"0.100",
"0.108"
]
]
}
],
"parts": [
{
"id": "A.i",
"ask": [
"<b>Determina</b> el orden de la reacción con respecto a NO. <b>Justifica</b> tu respuesta con los datos."
],
"points": [
{
"tag": "data",
"text": "Segundo orden, usando los experimentos 1 y 3: [NO] se triplica, [Br_{2}] es constante y la velocidad es 9 veces mayor (9 = 3^{2})",
"yes": "Segundo orden. Del experimento 1 al 3, [NO] se triplica y [Br_{2}] no cambia. La velocidad es 9 veces mayor, y 9 = 3^{2}.",
"no": "Segundo orden, porque el coeficiente de NO en la ecuación es 2.",
"why": "Los órdenes vienen de los datos, no de los coeficientes. Compara dos experimentos."
}
],
"sample": [
"En los experimentos 1 y 3, [Br_{2}] es constante y [NO] se triplica. La velocidad aumenta por un factor de 0.108/0.0120 = 9 = 3^{2}, así que la reacción es de segundo orden en NO."
]
},
{
"id": "A.ii",
"ask": [
"<b>Determina</b> el orden de la reacción con respecto a Br_{2}. <b>Justifica</b> tu respuesta con los datos."
],
"points": [
{
"tag": "data",
"text": "Primer orden, usando los experimentos 1 y 2: [Br_{2}] se duplica, [NO] es constante y la velocidad se duplica",
"yes": "Primer orden. Del experimento 1 al 2, [Br_{2}] se duplica mientras [NO] sigue en 0.100 M, y la velocidad se duplica.",
"no": "Primer orden, porque no está al cuadrado.",
"why": "Eso repite la respuesta. Da la evidencia: nombra los dos experimentos y di qué cambió."
}
],
"sample": [
"En los experimentos 1 y 2, [NO] es constante y [Br_{2}] se duplica. La velocidad también se duplica, de 0.0120 a 0.0240 M/s, así que la reacción es de primer orden en Br_{2}."
]
},
{
"id": "B.i",
"ask": [
"<b>Escribe</b> la ley de velocidad de la reacción."
],
"points": [
{
"tag": "know",
"text": "Velocidad = *k*[NO]^{2}[Br_{2}], o una ley de velocidad congruente con la parte A",
"yes": "velocidad = *k*[NO]^{2}[Br_{2}]",
"no": "velocidad = [NO]^{2}[Br_{2}]",
"why": "Falta la constante de velocidad, *k*. Una ley de velocidad siempre la incluye."
}
],
"sample": [
"velocidad = *k*[NO]^{2}[Br_{2}]"
]
},
{
"id": "B.ii",
"ask": [
"<b>Calcula</b> el valor de la constante de velocidad, *k*. Incluye las unidades."
],
"points": [
{
"tag": "calc",
"text": "El valor 12.0, o un valor congruente con la ley de velocidad",
"yes": "*k* = velocidad/([NO]^{2}[Br_{2}]) = 0.0120/[(0.100)^{2}(0.100)] = 12.0",
"no": "*k* = (0.0120)(0.100)^{2}(0.100) = 1.20 × 10^{−5}",
"why": "Primero despeja *k*: divide la velocidad entre las concentraciones."
},
{
"tag": "calc",
"text": "Unidades que corresponden a la ley de velocidad: M^{−2} s^{−1}",
"yes": "(M/s)/(M^{2} · M) = M^{−2} s^{−1}",
"no": "*k* = 12.0 M/s",
"why": "M/s es la unidad de la velocidad. Divídela entre M^{3} para obtener la unidad de *k*."
}
],
"sample": [
"*k* = velocidad/([NO]^{2}[Br_{2}]) = (0.0120 M/s)/[(0.100 M)^{2}(0.100 M)] = 12.0 M^{−2} s^{−1}"
]
},
{
"id": "C",
"ask": [
"<b>Calcula</b> la velocidad inicial a la que se forma NOBr en el experimento 1."
],
"points": [
{
"tag": "calc",
"text": "Usar la razón 2:1: 0.0240 M/s",
"yes": "Se forman 2 NOBr por cada Br_{2} que se consume, así que la velocidad es 2(0.0120) = 0.0240 M/s.",
"no": "La velocidad es 0.0120 M/s, porque todas las velocidades de una reacción son iguales.",
"why": "Mira los coeficientes. Se forman dos NOBr cada vez que se consume un Br_{2}, así que NOBr se forma al doble de velocidad."
}
],
"sample": [
"Se forman 2 mol de NOBr por cada mol de Br_{2} que se consume: 2(0.0120 M/s) = 0.0240 M/s"
]
},
{
"id": "D.i",
"ask": [
"Se propone este mecanismo:",
"Paso 1: NO + Br_{2} ⇌ NOBr_{2} (rápido)",
"Paso 2: NOBr_{2} + NO → 2NOBr (lento)",
"<b>Muestra que</b> la suma de los pasos da la ecuación global e identifica el intermediario."
],
"points": [
{
"tag": "know",
"text": "Sumar los pasos, cancelar NOBr_{2} e identificar NOBr_{2} como el intermediario",
"yes": "NO + Br_{2} + NOBr_{2} + NO → NOBr_{2} + 2NOBr. Se cancela NOBr_{2}: 2NO + Br_{2} → 2NOBr. El intermediario es NOBr_{2}, que se forma en el paso 1 y se consume en el paso 2.",
"no": "El intermediario es NOBr_{2}, porque se forma en el paso 1 y se consume en el paso 2.",
"why": "Bien, pero es la mitad de la respuesta. Muestra también que la suma de los pasos da la ecuación global."
}
],
"sample": [
"Suma los pasos: NO + Br_{2} + NOBr_{2} + NO → NOBr_{2} + 2NOBr. NOBr_{2} está en los dos lados, así que se cancela: 2NO + Br_{2} → 2NOBr.",
"NOBr_{2} es el intermediario. Se forma en el paso 1 y se consume en el paso 2."
]
},
{
"id": "D.ii",
"ask": [
"<b>Muestra que</b> el mecanismo es congruente con la ley de velocidad de la parte B."
],
"points": [
{
"tag": "why",
"text": "Usar el paso lento y sustituir [NOBr_{2}] con el equilibrio rápido para obtener velocidad = *k*[NO]^{2}[Br_{2}]",
"yes": "Paso lento: velocidad = *k*_{2}[NOBr_{2}][NO]. Del paso 1, [NOBr_{2}] = *K*[NO][Br_{2}]. Entonces velocidad = *k*_{2}*K*[NO]^{2}[Br_{2}].",
"no": "El paso lento da velocidad = *k*_{2}[NOBr_{2}][NO], así que el mecanismo es congruente.",
"why": "Un intermediario no puede quedarse en la ley de velocidad. Usa el equilibrio rápido para sustituir [NOBr_{2}]."
}
],
"sample": [
"El paso lento determina la velocidad: velocidad = *k*_{2}[NOBr_{2}][NO].",
"El paso 1 es un equilibrio rápido, así que *K* = [NOBr_{2}]/([NO][Br_{2}]) y [NOBr_{2}] = *K*[NO][Br_{2}].",
"Sustituye: velocidad = *k*_{2}*K*[NO]^{2}[Br_{2}] = *k*[NO]^{2}[Br_{2}], que coincide con la parte B."
]
},
{
"id": "E",
"ask": [
"La estudiante repite el experimento 1 a una temperatura más alta y la velocidad aumenta. <b>Explica</b> por qué, en términos de los choques y la energía de activación."
],
"points": [
{
"tag": "why",
"text": "Explicar que una fracción mayor de los choques tiene al menos la energía de activación",
"yes": "A mayor temperatura, una fracción mayor de los choques tiene suficiente energía para superar la energía de activación, así que más choques forman producto.",
"no": "Las moléculas se mueven más rápido, así que chocan más seguido.",
"why": "Eso es solo una parte pequeña. La razón principal es que más choques tienen al menos la energía de activación."
}
],
"sample": [
"A mayor temperatura las moléculas tienen, en promedio, más energía cinética. Una fracción mayor de los choques tiene al menos la energía de activación, así que cada segundo hay más choques que producen una reacción."
]
},
{
"id": "F",
"ask": [
"El diagrama muestra un perfil de energía simplificado de la reacción sin catalizador. En los mismos ejes, <b>bosqueja</b> el perfil con un catalizador.",
{
"fig": "c5-ep",
"alt": "Perfil de energía. La curva empieza en la energía de los reactivos, sube hasta un máximo y baja hasta los productos, que tienen menos energía que los reactivos."
}
],
"points": [
{
"tag": "draw",
"text": "Una curva con un máximo más bajo que empieza y termina en las mismas energías que la curva original",
"yes": {
"fig": "c5-ep-y",
"alt": "Perfil de energía con una segunda curva, discontinua, para el catalizador. La curva discontinua empieza y termina en las mismas energías que la primera, y su máximo es más bajo."
},
"no": {
"fig": "c5-ep-n",
"alt": "Perfil de energía con una segunda curva, discontinua, para el catalizador. La curva discontinua empieza en la misma energía que la primera, su máximo es más bajo y termina en una energía menor."
},
"why": "El máximo más bajo está bien. Los productos tienen que quedar en la misma energía, porque un catalizador no cambia ΔH."
}
],
"sample": [
{
"fig": "c5-ep-y",
"alt": "Perfil de energía con una segunda curva, discontinua, para el catalizador. La curva discontinua empieza y termina en las mismas energías que la primera, y su máximo es más bajo."
}
]
}
],
"watch": "Los exponentes de una ley de velocidad vienen de experimentos. Coinciden con los coeficientes solo por casualidad o en un paso elemental."
}
},
{
"id": "chem6",
"course": "chem",
"unit": 6,
"kind": "short",
"minutes": 9,
"url": "https://zornscience.org/science/ap-chemistry/unit-6-thermochemistry/",
"unitName": {
"en": "Thermochemistry",
"es": "Termoquímica"
},
"en": {
"title": "Instant hand warmer",
"intro": [
"A hand warmer holds a bag of water and solid calcium chloride. When the bag breaks, the salt dissolves and the pack gets warm. To test the idea, a student dissolves 5.55 g of CaCl_{2} (molar mass 110.98 g/mol) in water in a foam cup with no lid. The total mass of the solution is 100.0 g, and its temperature rises from 22.0 °C to 31.0 °C. The specific heat capacity of the solution is 4.18 J/(g·°C)."
],
"parts": [
{
"id": "A",
"ask": [
"<b>Calculate</b> the heat, in kilojoules, gained by the solution."
],
"points": [
{
"tag": "calc",
"text": "*q* = *mc*Δ*T* with the mass of the whole solution: 3.76 kJ (3.8 kJ is also correct)",
"yes": "*q* = (100.0 g)(4.18 J/(g·°C))(9.0 °C) = 3,760 J = 3.76 kJ",
"no": "*q* = (5.55 g)(4.18 J/(g·°C))(9.0 °C) = 209 J = 0.209 kJ",
"why": "The whole solution warms up, not only the salt. Use 100.0 g."
}
],
"sample": [
"Δ*T* = 31.0 °C − 22.0 °C = 9.0 °C",
"*q* = *mc*Δ*T* = (100.0 g)(4.18 J/(g·°C))(9.0 °C) = 3,760 J = 3.76 kJ"
]
},
{
"id": "B",
"ask": [
"<b>Calculate</b> the enthalpy of solution of CaCl_{2} in kJ/mol. Include the sign."
],
"points": [
{
"tag": "calc",
"text": "−75 kJ/mol, or a negative value consistent with part A",
"yes": "5.55 g ÷ 110.98 g/mol = 0.0500 mol. Δ*H* = −3.76 kJ/0.0500 mol = −75 kJ/mol",
"no": "Δ*H* = 3.76 kJ/0.0500 mol = 75 kJ/mol",
"why": "The solution got warmer, so dissolving released energy. Δ*H* must be negative."
}
],
"sample": [
"Moles of CaCl_{2}: 5.55 g ÷ 110.98 g/mol = 0.0500 mol",
"The solution gained heat, so dissolving released it: Δ*H* = −3.76 kJ/0.0500 mol = −75 kJ/mol"
]
},
{
"id": "C",
"ask": [
"<b>Explain</b>, in terms of the attractions between particles, why dissolving CaCl_{2} releases energy."
],
"points": [
{
"tag": "why",
"text": "Explaining that the attractions that form between the ions and water release more energy than it takes to separate the ions (and the water molecules)",
"yes": "It takes energy to pull the ions apart, but more energy is released when the ions are attracted to water molecules.",
"no": "Energy is released when the ionic bonds in CaCl_{2} break.",
"why": "Breaking attractions always takes in energy. Energy is released when new attractions form between the ions and water."
}
],
"sample": [
"Separating the ions from each other and making room between the water molecules takes in energy. The new attractions between the ions and water release more energy than that, so the overall process is exothermic."
]
},
{
"id": "D",
"ask": [
"Some heat was lost to the air during the experiment. Is the magnitude of the student's Δ*H* greater than, less than, or equal to the actual magnitude? <b>Justify</b> your answer."
],
"points": [
{
"tag": "why",
"text": "\"Less than,\" because the measured temperature change is too small, so the calculated heat is too small",
"yes": "Less than. With heat lost to the air, the temperature rises less than it should, so *q* and Δ*H* come out too small.",
"no": "Less than, because some heat was lost.",
"why": "Connect it to the data. Lost heat makes Δ*T* too small, and that makes the calculated *q* too small."
}
],
"sample": [
"Less than. Heat that goes into the air does not warm the solution, so the measured Δ*T* is too small. The calculated *q* is too small, and so is the magnitude of Δ*H*."
]
}
],
"watch": "The solution gains the heat that the salt releases. The two numbers have the same size and opposite signs."
},
"es": {
"title": "Calentador de manos instantáneo",
"intro": [
"Un calentador de manos contiene una bolsa de agua y cloruro de calcio sólido. Cuando la bolsa se rompe, la sal se disuelve y el paquete se calienta. Para probar la idea, un estudiante disuelve 5.55 g de CaCl_{2} (masa molar 110.98 g/mol) en agua en un vaso de espuma sin tapa. La masa total de la solución es de 100.0 g y su temperatura sube de 22.0 °C a 31.0 °C. La capacidad calorífica específica de la solución es de 4.18 J/(g·°C)."
],
"parts": [
{
"id": "A",
"ask": [
"<b>Calcula</b> el calor, en kilojoules, que gana la solución."
],
"points": [
{
"tag": "calc",
"text": "*q* = *mc*Δ*T* con la masa de toda la solución: 3.76 kJ (3.8 kJ también es correcto)",
"yes": "*q* = (100.0 g)(4.18 J/(g·°C))(9.0 °C) = 3,760 J = 3.76 kJ",
"no": "*q* = (5.55 g)(4.18 J/(g·°C))(9.0 °C) = 209 J = 0.209 kJ",
"why": "Se calienta toda la solución, no solo la sal. Usa 100.0 g."
}
],
"sample": [
"Δ*T* = 31.0 °C − 22.0 °C = 9.0 °C",
"*q* = *mc*Δ*T* = (100.0 g)(4.18 J/(g·°C))(9.0 °C) = 3,760 J = 3.76 kJ"
]
},
{
"id": "B",
"ask": [
"<b>Calcula</b> la entalpía de disolución de CaCl_{2} en kJ/mol. Incluye el signo."
],
"points": [
{
"tag": "calc",
"text": "−75 kJ/mol, o un valor negativo congruente con la parte A",
"yes": "5.55 g ÷ 110.98 g/mol = 0.0500 mol. Δ*H* = −3.76 kJ/0.0500 mol = −75 kJ/mol",
"no": "Δ*H* = 3.76 kJ/0.0500 mol = 75 kJ/mol",
"why": "La solución se calentó, así que la disolución liberó energía. Δ*H* tiene que ser negativo."
}
],
"sample": [
"Moles de CaCl_{2}: 5.55 g ÷ 110.98 g/mol = 0.0500 mol",
"La solución ganó calor, así que la disolución lo liberó: Δ*H* = −3.76 kJ/0.0500 mol = −75 kJ/mol"
]
},
{
"id": "C",
"ask": [
"<b>Explica</b>, en términos de las atracciones entre las partículas, por qué se libera energía al disolver CaCl_{2}."
],
"points": [
{
"tag": "why",
"text": "Explicar que las atracciones que se forman entre los iones y el agua liberan más energía que la que se necesita para separar los iones (y las moléculas de agua)",
"yes": "Se necesita energía para separar los iones, pero se libera más energía cuando los iones son atraídos por las moléculas de agua.",
"no": "Se libera energía cuando se rompen los enlaces iónicos de CaCl_{2}.",
"why": "Romper atracciones siempre absorbe energía. La energía se libera cuando se forman nuevas atracciones entre los iones y el agua."
}
],
"sample": [
"Separar los iones entre sí y abrir espacio entre las moléculas de agua absorbe energía. Las nuevas atracciones entre los iones y el agua liberan más energía que esa, así que el proceso completo es exotérmico."
]
},
{
"id": "D",
"ask": [
"Durante el experimento se perdió algo de calor hacia el aire. ¿La magnitud del Δ*H* del estudiante es mayor que, menor que o igual a la magnitud real? <b>Justifica</b> tu respuesta."
],
"points": [
{
"tag": "why",
"text": "\"Menor que\", porque el cambio de temperatura medido es demasiado pequeño, así que el calor calculado es demasiado pequeño",
"yes": "Menor que. Como se pierde calor hacia el aire, la temperatura sube menos de lo que debería, así que *q* y Δ*H* salen demasiado pequeños.",
"no": "Menor que, porque se perdió algo de calor.",
"why": "Relaciónalo con los datos. El calor perdido hace que Δ*T* sea demasiado pequeño, y por eso el *q* calculado también lo es."
}
],
"sample": [
"Menor que. El calor que se va al aire no calienta la solución, así que el Δ*T* medido es demasiado pequeño. El *q* calculado es demasiado pequeño, y también la magnitud de Δ*H*."
]
}
],
"watch": "La solución gana el calor que libera la sal. Los dos números tienen el mismo tamaño y signos opuestos."
}
},
{
"id": "chem7",
"course": "chem",
"unit": 7,
"kind": "short",
"minutes": 9,
"url": "https://zornscience.org/science/ap-chemistry/unit-7-equilibrium/",
"unitName": {
"en": "Equilibrium",
"es": "Equilibrio"
},
"en": {
"title": "The brown gas",
"intro": [
"In a sealed, rigid flask, colorless N_{2}O_{4} gas is in equilibrium with brown NO_{2} gas:",
"N_{2}O_{4}(*g*) ⇌ 2NO_{2}(*g*)     Δ*H*° = +57 kJ/mol_{rxn}",
"At a certain temperature, the equilibrium partial pressures are 0.40 atm for N_{2}O_{4} and 0.60 atm for NO_{2}.",
{
"fig": "c7-flask",
"alt": "A sealed round flask filled with a light brown gas."
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Write</b> the expression for *K*_{p} and calculate its value."
],
"points": [
{
"tag": "calc",
"text": "*K*_{p} = (*P*_{NO₂})^{2}/*P*_{N₂O₄} = (0.60)^{2}/0.40 = 0.90",
"yes": "*K*_{p} = (*P*_{NO₂})^{2}/*P*_{N₂O₄} = (0.60)^{2}/0.40 = 0.90",
"no": "*K*_{p} = *P*_{NO₂}/*P*_{N₂O₄} = 0.60/0.40 = 1.5",
"why": "The coefficient 2 becomes an exponent. Square the pressure of NO_{2}."
}
],
"sample": [
"*K*_{p} = (*P*_{NO₂})^{2}/*P*_{N₂O₄} = (0.60)^{2}/0.40 = 0.90"
]
},
{
"id": "B",
"ask": [
"The flask is placed in hot water. <b>Predict</b> whether the brown color becomes darker or lighter. <b>Justify</b> your prediction."
],
"points": [
{
"tag": "why",
"text": "\"Darker,\" because the forward reaction is endothermic, so a higher temperature favors the product, NO_{2}",
"yes": "Darker. The forward reaction is endothermic, so heating shifts the equilibrium toward the products and makes more brown NO_{2}.",
"no": "Darker, because the equilibrium shifts to the right.",
"why": "Why to the right? Use Δ*H*: it is positive, so the forward reaction takes in heat."
}
],
"sample": [
"Darker. Δ*H*° is positive, so the forward reaction is endothermic. At a higher temperature the equilibrium shifts toward the products, and there is more brown NO_{2}."
]
},
{
"id": "C",
"ask": [
"At the original temperature, a second flask starts with 0.50 atm of N_{2}O_{4} and 0.50 atm of NO_{2}. <b>Determine</b> the direction in which the reaction proceeds to reach equilibrium. <b>Justify</b> your answer with a calculation."
],
"points": [
{
"tag": "calc",
"text": "*Q* = (0.50)^{2}/0.50 = 0.50, which is less than *K*_{p}, so the reaction proceeds toward the products",
"yes": "*Q* = (0.50)^{2}/0.50 = 0.50. *Q* is less than *K*_{p} (0.90), so the reaction goes toward the products.",
"no": "The two pressures are equal, so the reaction is already at equilibrium.",
"why": "Equilibrium does not mean equal amounts. Calculate *Q* and compare it with *K*_{p}."
}
],
"sample": [
"*Q* = (0.50)^{2}/0.50 = 0.50. *Q* < *K*_{p}, so the reaction proceeds toward the products until *Q* = 0.90."
]
},
{
"id": "D",
"ask": [
"Argon gas is added to the first flask at constant temperature. A student says, \"The total pressure goes up, so the equilibrium shifts toward the side with fewer moles of gas.\" Is the student correct? <b>Justify</b> your answer."
],
"points": [
{
"tag": "why",
"text": "\"Not correct,\" because the partial pressures of NO_{2} and N_{2}O_{4} do not change, so *Q* still equals *K*_{p}",
"yes": "Not correct. The flask is rigid, so the partial pressures of NO_{2} and N_{2}O_{4} stay the same. *Q* still equals *K*_{p}, so nothing shifts.",
"no": "Not correct, because argon is a noble gas and does not react.",
"why": "True, but it does not finish the argument. Say that the partial pressures of NO_{2} and N_{2}O_{4} do not change."
}
],
"sample": [
"The student is not correct. The volume of the flask is constant, so adding argon does not change the partial pressures of NO_{2} and N_{2}O_{4}. *Q* still equals *K*_{p}, and the equilibrium does not shift."
]
}
],
"watch": "Compare *Q* with *K* before you predict a direction. The amounts do not have to be equal at equilibrium."
},
"es": {
"title": "El gas café",
"intro": [
"En un matraz rígido y sellado, el gas incoloro N_{2}O_{4} está en equilibrio con el gas café NO_{2}:",
"N_{2}O_{4}(*g*) ⇌ 2NO_{2}(*g*)     Δ*H*° = +57 kJ/mol_{rxn}",
"A cierta temperatura, las presiones parciales en el equilibrio son 0.40 atm de N_{2}O_{4} y 0.60 atm de NO_{2}.",
{
"fig": "c7-flask",
"alt": "Un matraz redondo y sellado, lleno de un gas café claro."
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Escribe</b> la expresión de *K*_{p} y calcula su valor."
],
"points": [
{
"tag": "calc",
"text": "*K*_{p} = (*P*_{NO₂})^{2}/*P*_{N₂O₄} = (0.60)^{2}/0.40 = 0.90",
"yes": "*K*_{p} = (*P*_{NO₂})^{2}/*P*_{N₂O₄} = (0.60)^{2}/0.40 = 0.90",
"no": "*K*_{p} = *P*_{NO₂}/*P*_{N₂O₄} = 0.60/0.40 = 1.5",
"why": "El coeficiente 2 se vuelve un exponente. Eleva al cuadrado la presión de NO_{2}."
}
],
"sample": [
"*K*_{p} = (*P*_{NO₂})^{2}/*P*_{N₂O₄} = (0.60)^{2}/0.40 = 0.90"
]
},
{
"id": "B",
"ask": [
"El matraz se pone en agua caliente. <b>Predice</b> si el color café se vuelve más oscuro o más claro. <b>Justifica</b> tu predicción."
],
"points": [
{
"tag": "why",
"text": "\"Más oscuro\", porque la reacción directa es endotérmica, así que una temperatura mayor favorece el producto, NO_{2}",
"yes": "Más oscuro. La reacción directa es endotérmica, así que al calentar el equilibrio se desplaza hacia los productos y se forma más NO_{2} café.",
"no": "Más oscuro, porque el equilibrio se desplaza a la derecha.",
"why": "¿Por qué a la derecha? Usa Δ*H*: es positivo, así que la reacción directa absorbe calor."
}
],
"sample": [
"Más oscuro. Δ*H*° es positivo, así que la reacción directa es endotérmica. A mayor temperatura el equilibrio se desplaza hacia los productos, y hay más NO_{2} café."
]
},
{
"id": "C",
"ask": [
"A la temperatura original, un segundo matraz empieza con 0.50 atm de N_{2}O_{4} y 0.50 atm de NO_{2}. <b>Determina</b> en qué dirección avanza la reacción para llegar al equilibrio. <b>Justifica</b> tu respuesta con un cálculo."
],
"points": [
{
"tag": "calc",
"text": "*Q* = (0.50)^{2}/0.50 = 0.50, que es menor que *K*_{p}, así que la reacción avanza hacia los productos",
"yes": "*Q* = (0.50)^{2}/0.50 = 0.50. *Q* es menor que *K*_{p} (0.90), así que la reacción avanza hacia los productos.",
"no": "Las dos presiones son iguales, así que la reacción ya está en equilibrio.",
"why": "Equilibrio no quiere decir cantidades iguales. Calcula *Q* y compárala con *K*_{p}."
}
],
"sample": [
"*Q* = (0.50)^{2}/0.50 = 0.50. *Q* < *K*_{p}, así que la reacción avanza hacia los productos hasta que *Q* = 0.90."
]
},
{
"id": "D",
"ask": [
"Se agrega gas argón al primer matraz a temperatura constante. Un estudiante dice: \"La presión total sube, así que el equilibrio se desplaza hacia el lado con menos moles de gas\". ¿Tiene razón? <b>Justifica</b> tu respuesta."
],
"points": [
{
"tag": "why",
"text": "\"No tiene razón\", porque las presiones parciales de NO_{2} y N_{2}O_{4} no cambian, así que *Q* sigue siendo igual a *K*_{p}",
"yes": "No tiene razón. El matraz es rígido, así que las presiones parciales de NO_{2} y N_{2}O_{4} no cambian. *Q* sigue siendo igual a *K*_{p}, así que no hay desplazamiento.",
"no": "No tiene razón, porque el argón es un gas noble y no reacciona.",
"why": "Es cierto, pero no termina el argumento. Di que las presiones parciales de NO_{2} y N_{2}O_{4} no cambian."
}
],
"sample": [
"El estudiante no tiene razón. El volumen del matraz es constante, así que agregar argón no cambia las presiones parciales de NO_{2} y N_{2}O_{4}. *Q* sigue siendo igual a *K*_{p} y el equilibrio no se desplaza."
]
}
],
"watch": "Compara *Q* con *K* antes de predecir una dirección. Las cantidades no tienen que ser iguales en el equilibrio."
}
},
{
"id": "chem8",
"course": "chem",
"unit": 8,
"kind": "long",
"minutes": 23,
"url": "https://zornscience.org/science/ap-chemistry/unit-8-acids-and-bases/",
"unitName": {
"en": "Acids and Bases",
"es": "Ácidos y bases"
},
"en": {
"title": "The acid in sour milk",
"intro": [
"Milk turns sour when bacteria change its sugar into lactic acid, HC_{3}H_{5}O_{3}. Lactic acid is a weak acid with one acidic hydrogen and *K*_{a} = 1.4 × 10^{−4} at 25 °C. A student titrates 25.00 mL of 0.100 M lactic acid with 0.100 M NaOH."
],
"parts": [
{
"id": "A",
"ask": [
"<b>Write</b> the balanced net ionic equation for the reaction between lactic acid and NaOH."
],
"points": [
{
"tag": "know",
"text": "HC_{3}H_{5}O_{3} + OH^{−} → C_{3}H_{5}O_{3}^{−} + H_{2}O",
"yes": "HC_{3}H_{5}O_{3} + OH^{−} → C_{3}H_{5}O_{3}^{−} + H_{2}O",
"no": "H^{+} + OH^{−} → H_{2}O",
"why": "That is for a strong acid. Lactic acid is weak, so most of it is not ionized. Write the whole molecule, HC_{3}H_{5}O_{3}."
}
],
"sample": [
"HC_{3}H_{5}O_{3} + OH^{−} → C_{3}H_{5}O_{3}^{−} + H_{2}O"
]
},
{
"id": "B",
"ask": [
"<b>Calculate</b> the pH of the 0.100 M lactic acid before any NaOH is added."
],
"points": [
{
"tag": "calc",
"text": "A correct setup: 1.4 × 10^{−4} = *x*^{2}/0.100, or with (0.100 − *x*) in the denominator",
"yes": "*K*_{a} = [H_{3}O^{+}][C_{3}H_{5}O_{3}^{−}]/[HC_{3}H_{5}O_{3}], so 1.4 × 10^{−4} = *x*^{2}/0.100",
"no": "[H_{3}O^{+}] = 0.100 M, because the acid is 0.100 M",
"why": "Only a strong acid ionizes completely. For a weak acid, use *K*_{a} to find [H_{3}O^{+}]."
},
{
"tag": "calc",
"text": "pH = 2.43 (2.44 without the approximation), or a value consistent with the setup",
"yes": "*x* = [H_{3}O^{+}] = 3.7 × 10^{−3} M, so pH = −log(3.7 × 10^{−3}) = 2.43",
"no": "*x* = 3.7 × 10^{−3}",
"why": "This is [H_{3}O^{+}]. The question asks for the pH, so take the negative log."
}
],
"sample": [
"*K*_{a} = [H_{3}O^{+}][C_{3}H_{5}O_{3}^{−}]/[HC_{3}H_{5}O_{3}], so 1.4 × 10^{−4} = *x*^{2}/0.100",
"*x* = [H_{3}O^{+}] = 3.7 × 10^{−3} M, and pH = −log(3.7 × 10^{−3}) = 2.43"
]
},
{
"id": "C",
"ask": [
"<b>Determine</b> the pH after 12.50 mL of NaOH has been added. <b>Justify</b> your answer."
],
"points": [
{
"tag": "why",
"text": "pH = p*K*_{a} = 3.85, because half of the acid has reacted and [HC_{3}H_{5}O_{3}] = [C_{3}H_{5}O_{3}^{−}]",
"yes": "Half of the acid has reacted, so [HC_{3}H_{5}O_{3}] = [C_{3}H_{5}O_{3}^{−}] and pH = p*K*_{a} = 3.85.",
"no": "Half of the acid is left, so [H_{3}O^{+}] is half as large: 1.85 × 10^{−3} M. The pH is 2.73.",
"why": "Half of the acid is left, but now there is also C_{3}H_{5}O_{3}^{−} in the flask. The two concentrations are equal, so pH = p*K*_{a} = 3.85."
}
],
"sample": [
"12.50 mL is half of the 25.00 mL needed to reach the equivalence point. Half of the acid has become C_{3}H_{5}O_{3}^{−}, so [HC_{3}H_{5}O_{3}] = [C_{3}H_{5}O_{3}^{−}] and pH = p*K*_{a} = −log(1.4 × 10^{−4}) = 3.85."
]
},
{
"id": "D.i",
"ask": [
"On the axes, <b>sketch</b> the titration curve from 0 to 40 mL of NaOH.",
{
"fig": "c8-axes",
"alt": "Blank axes for pH against volume of sodium hydroxide. The volume runs from 0 to 40 milliliters and the pH from 0 to 14."
}
],
"points": [
{
"tag": "draw",
"text": "A curve that starts near pH 2.4, rises slowly, and passes near pH 3.85 at 12.5 mL",
"yes": {
"fig": "c8-y",
"alt": "Titration curve. It starts at pH 2.4, rises slowly through pH 3.85 at 12.5 milliliters, rises steeply at 25 milliliters through pH 8.3 and levels off near pH 12.4."
},
"no": {
"fig": "c8-n1",
"alt": "Titration curve. It starts at pH 1, stays near pH 1.5 at 12.5 milliliters, rises steeply at 25 milliliters and levels off near pH 12.4."
},
"why": "This start, pH 1, belongs to a strong acid. A weak acid starts higher, and here the curve must pass pH 3.85 at 12.5 mL."
},
{
"tag": "draw",
"text": "A steep rise at 25.0 mL with the equivalence point above pH 7, and then a curve that levels off near pH 12",
"yes": {
"fig": "c8-y",
"alt": "Titration curve. It starts at pH 2.4, rises slowly through pH 3.85 at 12.5 milliliters, rises steeply at 25 milliliters through pH 8.3 and levels off near pH 12.4."
},
"no": {
"fig": "c8-n2",
"alt": "Titration curve. It starts at pH 2.4, rises slowly, rises steeply at 25 milliliters with the equivalence point marked at pH 7 and levels off near pH 12.4."
},
"why": "The volume is right, but the equivalence point is marked at pH 7. For a weak acid and a strong base it is above 7."
}
],
"sample": [
{
"fig": "c8-y",
"alt": "Titration curve. It starts at pH 2.4, rises slowly through pH 3.85 at 12.5 milliliters, rises steeply at 25 milliliters through pH 8.3 and levels off near pH 12.4."
}
]
},
{
"id": "D.ii",
"ask": [
"The pH at the equivalence point is 8.28. <b>Explain</b> why it is greater than 7."
],
"points": [
{
"tag": "why",
"text": "Explaining that C_{3}H_{5}O_{3}^{−} is a weak base that reacts with water and makes OH^{−}",
"yes": "At the equivalence point all of the acid has become C_{3}H_{5}O_{3}^{−}. This ion is a weak base, and it reacts with water to make some OH^{−}.",
"no": "It is greater than 7 because NaOH is a strong base.",
"why": "At the equivalence point there is no extra NaOH. Look at what is left: C_{3}H_{5}O_{3}^{−}, a weak base."
}
],
"sample": [
"At the equivalence point all of the lactic acid has been changed into its conjugate base, C_{3}H_{5}O_{3}^{−}. This weak base reacts with water: C_{3}H_{5}O_{3}^{−} + H_{2}O ⇌ HC_{3}H_{5}O_{3} + OH^{−}. The OH^{−} makes the solution basic."
]
},
{
"id": "E",
"ask": [
"<b>Choose</b> the best indicator for this titration. <b>Justify</b> your choice with the data.",
{
"table": [
[
"Indicator",
"pH range of color change"
],
[
"Methyl red",
"4.4 to 6.2"
],
[
"Bromothymol blue",
"6.0 to 7.6"
],
[
"Phenolphthalein",
"8.2 to 10.0"
]
]
}
],
"points": [
{
"tag": "data",
"text": "Phenolphthalein, because its range includes the pH at the equivalence point, 8.28",
"yes": "Phenolphthalein. Its range, 8.2 to 10.0, includes 8.28, the pH at the equivalence point.",
"no": "Phenolphthalein, because it is the one that is used for acid-base titrations.",
"why": "All three are used. Compare the ranges with 8.28, the pH at the equivalence point."
}
],
"sample": [
"Phenolphthalein. It changes color from pH 8.2 to 10.0, and the pH at the equivalence point, 8.28, is in that range."
]
},
{
"id": "F",
"ask": [
"The student mixes equal volumes of 0.100 M lactic acid and 0.100 M sodium lactate, NaC_{3}H_{5}O_{3}. A few drops of dilute HCl are added, and the pH changes very little. <b>Explain</b> why. <b>Include a net ionic equation</b>."
],
"points": [
{
"tag": "why",
"text": "C_{3}H_{5}O_{3}^{−} + H_{3}O^{+} → HC_{3}H_{5}O_{3} + H_{2}O, and explaining that the C_{3}H_{5}O_{3}^{−} uses up the added acid",
"yes": "C_{3}H_{5}O_{3}^{−} + H_{3}O^{+} → HC_{3}H_{5}O_{3} + H_{2}O. The lactate ion reacts with the added acid, so [H_{3}O^{+}] stays almost the same.",
"no": "The mixture is a buffer, and buffers resist changes in pH.",
"why": "That is the definition of a buffer. Show what happens: C_{3}H_{5}O_{3}^{−} reacts with the added H_{3}O^{+}."
}
],
"sample": [
"C_{3}H_{5}O_{3}^{−} + H_{3}O^{+} → HC_{3}H_{5}O_{3} + H_{2}O. The conjugate base uses up almost all of the added acid. The ratio of acid to base changes only slightly, so the pH does too."
]
},
{
"id": "G",
"ask": [
"The student dilutes some of the 0.100 M lactic acid to 0.0100 M. Does the percent of the acid that is ionized increase, decrease, or stay the same? <b>Justify</b> your answer."
],
"points": [
{
"tag": "why",
"text": "\"Increase,\" with a correct reason: after dilution *Q* is less than *K*_{a}, so more acid ionizes (or calculated values of about 3.7% and 11% or 12%)",
"yes": "It increases. Adding water makes *Q* less than *K*_{a}, so more of the acid ionizes to get back to equilibrium.",
"no": "It decreases, because [H_{3}O^{+}] is lower in the diluted solution.",
"why": "[H_{3}O^{+}] does go down, but a larger share of the acid ionizes: about 3.7% at 0.100 M and 11% at 0.0100 M."
}
],
"sample": [
"It increases. Adding water lowers the concentration of every particle, so *Q* becomes less than *K*_{a} and more acid ionizes. The percent goes from about 3.7% in 0.100 M acid to about 11% in 0.0100 M acid."
]
}
],
"watch": "A weak acid and a strong base do not meet at pH 7. At the equivalence point, ask what is left in the flask."
},
"es": {
"title": "El ácido de la leche agria",
"intro": [
"La leche se agria cuando las bacterias convierten su azúcar en ácido láctico, HC_{3}H_{5}O_{3}. El ácido láctico es un ácido débil con un hidrógeno ácido y *K*_{a} = 1.4 × 10^{−4} a 25 °C. Una estudiante titula 25.00 mL de ácido láctico 0.100 M con NaOH 0.100 M."
],
"parts": [
{
"id": "A",
"ask": [
"<b>Escribe</b> la ecuación iónica neta balanceada de la reacción entre el ácido láctico y NaOH."
],
"points": [
{
"tag": "know",
"text": "HC_{3}H_{5}O_{3} + OH^{−} → C_{3}H_{5}O_{3}^{−} + H_{2}O",
"yes": "HC_{3}H_{5}O_{3} + OH^{−} → C_{3}H_{5}O_{3}^{−} + H_{2}O",
"no": "H^{+} + OH^{−} → H_{2}O",
"why": "Esa es para un ácido fuerte. El ácido láctico es débil, así que casi todo está sin ionizar. Escribe la molécula completa, HC_{3}H_{5}O_{3}."
}
],
"sample": [
"HC_{3}H_{5}O_{3} + OH^{−} → C_{3}H_{5}O_{3}^{−} + H_{2}O"
]
},
{
"id": "B",
"ask": [
"<b>Calcula</b> el pH del ácido láctico 0.100 M antes de agregar NaOH."
],
"points": [
{
"tag": "calc",
"text": "Un planteamiento correcto: 1.4 × 10^{−4} = *x*^{2}/0.100, o con (0.100 − *x*) en el denominador",
"yes": "*K*_{a} = [H_{3}O^{+}][C_{3}H_{5}O_{3}^{−}]/[HC_{3}H_{5}O_{3}], así que 1.4 × 10^{−4} = *x*^{2}/0.100",
"no": "[H_{3}O^{+}] = 0.100 M, porque el ácido es 0.100 M",
"why": "Solo un ácido fuerte se ioniza por completo. Con un ácido débil, usa *K*_{a} para encontrar [H_{3}O^{+}]."
},
{
"tag": "calc",
"text": "pH = 2.43 (2.44 sin la aproximación), o un valor congruente con el planteamiento",
"yes": "*x* = [H_{3}O^{+}] = 3.7 × 10^{−3} M, así que pH = −log(3.7 × 10^{−3}) = 2.43",
"no": "*x* = 3.7 × 10^{−3}",
"why": "Eso es [H_{3}O^{+}]. La pregunta pide el pH, así que calcula el logaritmo negativo."
}
],
"sample": [
"*K*_{a} = [H_{3}O^{+}][C_{3}H_{5}O_{3}^{−}]/[HC_{3}H_{5}O_{3}], así que 1.4 × 10^{−4} = *x*^{2}/0.100",
"*x* = [H_{3}O^{+}] = 3.7 × 10^{−3} M, y pH = −log(3.7 × 10^{−3}) = 2.43"
]
},
{
"id": "C",
"ask": [
"<b>Determina</b> el pH después de agregar 12.50 mL de NaOH. <b>Justifica</b> tu respuesta."
],
"points": [
{
"tag": "why",
"text": "pH = p*K*_{a} = 3.85, porque reaccionó la mitad del ácido y [HC_{3}H_{5}O_{3}] = [C_{3}H_{5}O_{3}^{−}]",
"yes": "Reaccionó la mitad del ácido, así que [HC_{3}H_{5}O_{3}] = [C_{3}H_{5}O_{3}^{−}] y pH = p*K*_{a} = 3.85.",
"no": "Queda la mitad del ácido, así que [H_{3}O^{+}] es la mitad: 1.85 × 10^{−3} M. El pH es 2.73.",
"why": "Queda la mitad del ácido, pero ahora también hay C_{3}H_{5}O_{3}^{−} en el matraz. Las dos concentraciones son iguales, así que pH = p*K*_{a} = 3.85."
}
],
"sample": [
"12.50 mL es la mitad de los 25.00 mL que se necesitan para llegar al punto de equivalencia. La mitad del ácido se volvió C_{3}H_{5}O_{3}^{−}, así que [HC_{3}H_{5}O_{3}] = [C_{3}H_{5}O_{3}^{−}] y pH = p*K*_{a} = −log(1.4 × 10^{−4}) = 3.85."
]
},
{
"id": "D.i",
"ask": [
"En los ejes, <b>bosqueja</b> la curva de titulación de 0 a 40 mL de NaOH.",
{
"fig": "c8-axes",
"alt": "Ejes en blanco de pH contra volumen de hidróxido de sodio. El volumen va de 0 a 40 mililitros y el pH de 0 a 14."
}
],
"points": [
{
"tag": "draw",
"text": "Una curva que empieza cerca de pH 2.4, sube despacio y pasa cerca de pH 3.85 a los 12.5 mL",
"yes": {
"fig": "c8-y",
"alt": "Curva de titulación. Empieza en pH 2.4, sube despacio y pasa por pH 3.85 a los 12.5 mililitros, sube casi vertical a los 25 mililitros pasando por pH 8.3 y se aplana cerca de pH 12.4."
},
"no": {
"fig": "c8-n1",
"alt": "Curva de titulación. Empieza en pH 1, sigue cerca de pH 1.5 a los 12.5 mililitros, sube casi vertical a los 25 mililitros y se aplana cerca de pH 12.4."
},
"why": "Ese inicio, pH 1, es de un ácido fuerte. Un ácido débil empieza más arriba, y aquí la curva tiene que pasar por pH 3.85 a los 12.5 mL."
},
{
"tag": "draw",
"text": "Una subida casi vertical a los 25.0 mL con el punto de equivalencia arriba de pH 7, y luego una curva que se aplana cerca de pH 12",
"yes": {
"fig": "c8-y",
"alt": "Curva de titulación. Empieza en pH 2.4, sube despacio y pasa por pH 3.85 a los 12.5 mililitros, sube casi vertical a los 25 mililitros pasando por pH 8.3 y se aplana cerca de pH 12.4."
},
"no": {
"fig": "c8-n2",
"alt": "Curva de titulación. Empieza en pH 2.4, sube despacio, sube casi vertical a los 25 mililitros con el punto de equivalencia marcado en pH 7 y se aplana cerca de pH 12.4."
},
"why": "El volumen está bien, pero el punto de equivalencia está marcado en pH 7. Con un ácido débil y una base fuerte está arriba de 7."
}
],
"sample": [
{
"fig": "c8-y",
"alt": "Curva de titulación. Empieza en pH 2.4, sube despacio y pasa por pH 3.85 a los 12.5 mililitros, sube casi vertical a los 25 mililitros pasando por pH 8.3 y se aplana cerca de pH 12.4."
}
]
},
{
"id": "D.ii",
"ask": [
"El pH en el punto de equivalencia es 8.28. <b>Explica</b> por qué es mayor que 7."
],
"points": [
{
"tag": "why",
"text": "Explicar que C_{3}H_{5}O_{3}^{−} es una base débil que reacciona con el agua y forma OH^{−}",
"yes": "En el punto de equivalencia todo el ácido se volvió C_{3}H_{5}O_{3}^{−}. Este ion es una base débil y reacciona con el agua para formar un poco de OH^{−}.",
"no": "Es mayor que 7 porque NaOH es una base fuerte.",
"why": "En el punto de equivalencia no sobra NaOH. Mira lo que queda: C_{3}H_{5}O_{3}^{−}, una base débil."
}
],
"sample": [
"En el punto de equivalencia todo el ácido láctico se convirtió en su base conjugada, C_{3}H_{5}O_{3}^{−}. Esta base débil reacciona con el agua: C_{3}H_{5}O_{3}^{−} + H_{2}O ⇌ HC_{3}H_{5}O_{3} + OH^{−}. El OH^{−} hace que la solución sea básica."
]
},
{
"id": "E",
"ask": [
"<b>Elige</b> el mejor indicador para esta titulación. <b>Justifica</b> tu elección con los datos.",
{
"table": [
[
"Indicador",
"Intervalo de pH del cambio de color"
],
[
"Rojo de metilo",
"4.4 a 6.2"
],
[
"Azul de bromotimol",
"6.0 a 7.6"
],
[
"Fenolftaleína",
"8.2 a 10.0"
]
]
}
],
"points": [
{
"tag": "data",
"text": "La fenolftaleína, porque su intervalo incluye el pH en el punto de equivalencia, 8.28",
"yes": "Fenolftaleína. Su intervalo, de 8.2 a 10.0, incluye 8.28, el pH en el punto de equivalencia.",
"no": "Fenolftaleína, porque es la que se usa en las titulaciones ácido-base.",
"why": "Los tres se usan. Compara los intervalos con 8.28, el pH en el punto de equivalencia."
}
],
"sample": [
"Fenolftaleína. Cambia de color entre pH 8.2 y 10.0, y el pH en el punto de equivalencia, 8.28, está en ese intervalo."
]
},
{
"id": "F",
"ask": [
"La estudiante mezcla volúmenes iguales de ácido láctico 0.100 M y lactato de sodio 0.100 M, NaC_{3}H_{5}O_{3}. Se agregan unas gotas de HCl diluido y el pH cambia muy poco. <b>Explica</b> por qué. <b>Incluye una ecuación iónica neta</b>."
],
"points": [
{
"tag": "why",
"text": "C_{3}H_{5}O_{3}^{−} + H_{3}O^{+} → HC_{3}H_{5}O_{3} + H_{2}O, y explicar que C_{3}H_{5}O_{3}^{−} consume el ácido agregado",
"yes": "C_{3}H_{5}O_{3}^{−} + H_{3}O^{+} → HC_{3}H_{5}O_{3} + H_{2}O. El ion lactato reacciona con el ácido agregado, así que [H_{3}O^{+}] casi no cambia.",
"no": "La mezcla es una solución amortiguadora, y estas soluciones resisten los cambios de pH.",
"why": "Esa es la definición de solución amortiguadora. Muestra lo que pasa: C_{3}H_{5}O_{3}^{−} reacciona con el H_{3}O^{+} agregado."
}
],
"sample": [
"C_{3}H_{5}O_{3}^{−} + H_{3}O^{+} → HC_{3}H_{5}O_{3} + H_{2}O. La base conjugada consume casi todo el ácido agregado. La razón entre el ácido y la base cambia muy poco, y el pH también."
]
},
{
"id": "G",
"ask": [
"La estudiante diluye parte del ácido láctico 0.100 M hasta 0.0100 M. ¿El porcentaje del ácido que está ionizado aumenta, disminuye o queda igual? <b>Justifica</b> tu respuesta."
],
"points": [
{
"tag": "why",
"text": "\"Aumenta\", con una razón correcta: después de diluir, *Q* es menor que *K*_{a}, así que se ioniza más ácido (o valores calculados de cerca de 3.7% y 11% o 12%)",
"yes": "Aumenta. Al agregar agua, *Q* es menor que *K*_{a}, así que se ioniza más ácido para volver al equilibrio.",
"no": "Disminuye, porque [H_{3}O^{+}] es menor en la solución diluida.",
"why": "[H_{3}O^{+}] sí baja, pero se ioniza una parte mayor del ácido: cerca de 3.7% a 0.100 M y 11% a 0.0100 M."
}
],
"sample": [
"Aumenta. Al agregar agua baja la concentración de cada partícula, así que *Q* es menor que *K*_{a} y se ioniza más ácido. El porcentaje pasa de cerca de 3.7% en el ácido 0.100 M a cerca de 11% en el ácido 0.0100 M."
]
}
],
"watch": "Con un ácido débil y una base fuerte, el punto de equivalencia no está en pH 7. En el punto de equivalencia, pregúntate qué queda en el matraz."
}
},
{
"id": "chem9",
"course": "chem",
"unit": 9,
"kind": "short",
"minutes": 9,
"url": "https://zornscience.org/science/ap-chemistry/unit-9-thermodynamics-and-electrochemistry/",
"unitName": {
"en": "Thermodynamics and Electrochemistry",
"es": "Termodinámica y electroquímica"
},
"en": {
"title": "Copper and nickel cell",
"intro": [
"A student builds a galvanic cell at 25 °C. One half-cell has a nickel electrode in 1.0 M Ni(NO_{3})_{2}. The other has a copper electrode in 1.0 M Cu(NO_{3})_{2}.",
{
"fig": "c9-cell",
"alt": "Galvanic cell. A nickel electrode stands in a solution of nickel 2 plus ions on the left, and a copper electrode stands in a solution of copper 2 plus ions on the right. A wire with a voltmeter joins the electrodes, and a salt bridge joins the solutions."
},
{
"table": [
[
"Half-reaction",
"*E*° (V)"
],
[
"Cu^{2+}(*aq*) + 2*e*^{−} → Cu(*s*)",
"+0.34"
],
[
"Ni^{2+}(*aq*) + 2*e*^{−} → Ni(*s*)",
"−0.26"
]
]
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Calculate</b> the standard cell potential, *E*°_{cell}."
],
"points": [
{
"tag": "calc",
"text": "0.34 V − (−0.26 V) = 0.60 V",
"yes": "*E*°_{cell} = 0.34 V − (−0.26 V) = 0.60 V",
"no": "*E*°_{cell} = 0.34 V + (−0.26 V) = 0.08 V",
"why": "Nickel is oxidized, so its reduction potential is subtracted: 0.34 − (−0.26)."
}
],
"sample": [
"Copper(II) has the higher reduction potential, so it is reduced. *E*°_{cell} = 0.34 V − (−0.26 V) = 0.60 V"
]
},
{
"id": "B",
"ask": [
"<b>Calculate</b> Δ*G*° for the cell reaction in kJ/mol_{rxn}."
],
"points": [
{
"tag": "calc",
"text": "Using *n* = 2 in Δ*G*° = −*nFE*°: about −120 kJ/mol_{rxn} (−116), or a value consistent with part A",
"yes": "Δ*G*° = −*nFE*° = −(2)(96,485 C/mol)(0.60 V) = −116,000 J = −116 kJ/mol_{rxn}",
"no": "Δ*G*° = −*nFE*° = −(1)(96,485 C/mol)(0.60 V) = −58 kJ/mol_{rxn}",
"why": "Count the electrons in the half-reactions. Two are transferred, so *n* = 2."
}
],
"sample": [
"Δ*G*° = −*nFE*° = −(2)(96,485 C/mol)(0.60 J/C) = −116,000 J/mol_{rxn}, or about −120 kJ/mol_{rxn}"
]
},
{
"id": "C",
"ask": [
"Which electrode loses mass as the cell runs? <b>Justify</b> your answer with a half-reaction."
],
"points": [
{
"tag": "why",
"text": "The nickel electrode, because Ni(*s*) → Ni^{2+}(*aq*) + 2*e*^{−}, so nickel atoms leave the metal as ions",
"yes": "The nickel electrode. Ni(*s*) → Ni^{2+}(*aq*) + 2*e*^{−}, so nickel atoms leave the metal and go into the solution as ions.",
"no": "The nickel electrode, because it is the anode.",
"why": "True, but the question asks for a half-reaction. Show nickel metal turning into ions."
}
],
"sample": [
"The nickel electrode loses mass. Nickel is oxidized at the anode: Ni(*s*) → Ni^{2+}(*aq*) + 2*e*^{−}. Atoms of the solid metal become ions in the solution."
]
},
{
"id": "D",
"ask": [
"The student builds a second cell that is the same, except that [Cu^{2+}] is 0.010 M. Is the potential of this cell greater than, less than, or equal to *E*°_{cell}? <b>Justify</b> your answer using *Q*."
],
"points": [
{
"tag": "why",
"text": "\"Less than,\" because *Q* = [Ni^{2+}]/[Cu^{2+}] = 100 is greater than 1, so the cell is closer to equilibrium",
"yes": "Less than. *Q* = [Ni^{2+}]/[Cu^{2+}] = 1.0/0.010 = 100. *Q* is greater than 1, so the cell is closer to equilibrium and the voltage is lower.",
"no": "Less than, because there is less Cu^{2+} to react.",
"why": "The question asks you to use *Q*. Show that *Q* is greater than 1, so the cell is closer to equilibrium than the standard cell."
}
],
"sample": [
"Less than. *Q* = [Ni^{2+}]/[Cu^{2+}] = 1.0/0.010 = 100. In the standard cell *Q* = 1. A larger *Q* is closer to *K*, so the driving force and the voltage are smaller."
]
}
],
"watch": "At equilibrium *Q* = *K* and the voltage is zero. The closer *Q* is to *K*, the lower the voltage."
},
"es": {
"title": "Celda de cobre y níquel",
"intro": [
"Un estudiante arma una celda galvánica a 25 °C. Una semicelda tiene un electrodo de níquel en Ni(NO_{3})_{2} 1.0 M. La otra tiene un electrodo de cobre en Cu(NO_{3})_{2} 1.0 M.",
{
"fig": "c9-cell",
"alt": "Celda galvánica. A la izquierda, un electrodo de níquel está en una solución de iones níquel 2 más y, a la derecha, un electrodo de cobre está en una solución de iones cobre 2 más. Un cable con un voltímetro une los electrodos y un puente salino une las soluciones."
},
{
"table": [
[
"Semirreacción",
"*E*° (V)"
],
[
"Cu^{2+}(*aq*) + 2*e*^{−} → Cu(*s*)",
"+0.34"
],
[
"Ni^{2+}(*aq*) + 2*e*^{−} → Ni(*s*)",
"−0.26"
]
]
}
],
"parts": [
{
"id": "A",
"ask": [
"<b>Calcula</b> el potencial estándar de la celda, *E*°_{celda}."
],
"points": [
{
"tag": "calc",
"text": "0.34 V − (−0.26 V) = 0.60 V",
"yes": "*E*°_{celda} = 0.34 V − (−0.26 V) = 0.60 V",
"no": "*E*°_{celda} = 0.34 V + (−0.26 V) = 0.08 V",
"why": "El níquel se oxida, así que su potencial de reducción se resta: 0.34 − (−0.26)."
}
],
"sample": [
"El cobre(II) tiene el potencial de reducción más alto, así que se reduce. *E*°_{celda} = 0.34 V − (−0.26 V) = 0.60 V"
]
},
{
"id": "B",
"ask": [
"<b>Calcula</b> Δ*G*° de la reacción de la celda en kJ/mol_{rxn}."
],
"points": [
{
"tag": "calc",
"text": "Usar *n* = 2 en Δ*G*° = −*nFE*°: cerca de −120 kJ/mol_{rxn} (−116), o un valor congruente con la parte A",
"yes": "Δ*G*° = −*nFE*° = −(2)(96,485 C/mol)(0.60 V) = −116,000 J = −116 kJ/mol_{rxn}",
"no": "Δ*G*° = −*nFE*° = −(1)(96,485 C/mol)(0.60 V) = −58 kJ/mol_{rxn}",
"why": "Cuenta los electrones de las semirreacciones. Se transfieren dos, así que *n* = 2."
}
],
"sample": [
"Δ*G*° = −*nFE*° = −(2)(96,485 C/mol)(0.60 J/C) = −116,000 J/mol_{rxn}, o cerca de −120 kJ/mol_{rxn}"
]
},
{
"id": "C",
"ask": [
"¿Cuál electrodo pierde masa mientras funciona la celda? <b>Justifica</b> tu respuesta con una semirreacción."
],
"points": [
{
"tag": "why",
"text": "El electrodo de níquel, porque Ni(*s*) → Ni^{2+}(*aq*) + 2*e*^{−}, así que los átomos de níquel salen del metal como iones",
"yes": "El electrodo de níquel. Ni(*s*) → Ni^{2+}(*aq*) + 2*e*^{−}, así que los átomos de níquel salen del metal y pasan a la solución como iones.",
"no": "El electrodo de níquel, porque es el ánodo.",
"why": "Es cierto, pero la pregunta pide una semirreacción. Muestra el níquel metálico convirtiéndose en iones."
}
],
"sample": [
"El electrodo de níquel pierde masa. El níquel se oxida en el ánodo: Ni(*s*) → Ni^{2+}(*aq*) + 2*e*^{−}. Los átomos del metal sólido se vuelven iones en la solución."
]
},
{
"id": "D",
"ask": [
"El estudiante arma una segunda celda igual, pero con [Cu^{2+}] de 0.010 M. ¿El potencial de esta celda es mayor que, menor que o igual a *E*°_{celda}? <b>Justifica</b> tu respuesta usando *Q*."
],
"points": [
{
"tag": "why",
"text": "\"Menor que\", porque *Q* = [Ni^{2+}]/[Cu^{2+}] = 100 es mayor que 1, así que la celda está más cerca del equilibrio",
"yes": "Menor que. *Q* = [Ni^{2+}]/[Cu^{2+}] = 1.0/0.010 = 100. *Q* es mayor que 1, así que la celda está más cerca del equilibrio y el voltaje es menor.",
"no": "Menor que, porque hay menos Cu^{2+} para reaccionar.",
"why": "La pregunta pide usar *Q*. Muestra que *Q* es mayor que 1, así que la celda está más cerca del equilibrio que la celda estándar."
}
],
"sample": [
"Menor que. *Q* = [Ni^{2+}]/[Cu^{2+}] = 1.0/0.010 = 100. En la celda estándar *Q* = 1. Una *Q* mayor está más cerca de *K*, así que la fuerza impulsora y el voltaje son menores."
]
}
],
"watch": "En el equilibrio *Q* = *K* y el voltaje es cero. Cuanto más cerca está *Q* de *K*, menor es el voltaje."
}
}
];
  if (typeof module === "object" && module.exports) { module.exports = questions; return; }
  var root = document.querySelector('[data-zsa-activity="free-response-coach"]');
  if (root) root.addEventListener("zsa:request-chem", function (event) { event.detail.receive(questions); }, {once: true});
}());
