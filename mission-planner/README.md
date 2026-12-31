# Mission Planner

Version: 1.0.0

A space mission planner for Physics Unit 6, Gravitational Fields and Orbits, also listed under Universal Gravitation, Newton's Third Law and Physics 1 2.9 Circular Motion, 4.3 Conservation of Linear Momentum and 6.6 Motion of Orbiting Satellites. It supports HS-ESS1-4 (use mathematical or computational representations to predict the motion of orbiting objects).

Students play first. The physics is one tap away, in five short cards.

1. **Orbit.** The rocket has climbed to 300 km and has no sideways speed. The student picks one sideways burn and sees the ship fall, go around, fly a near-perfect circle or leave for good.
2. **Moon.** The ship circles Earth. The student picks when and how hard to burn. The first plan points straight at the Moon, and it misses, because the Moon moves on. Beside the Moon the flight waits: brake into orbit, or keep coasting and let gravity bring the ship home.
3. **Mars.** The student picks a real date from 2027 to 2031 and a burn. Launches work only in windows about 26 months apart.

Each mission has three patches to earn. A miss says what happened, by how much, and what to try next. Nobody gets hurt and nothing blows up. The dotted line is the plan, the solid line is the flight, and earlier tries stay as thin lines. Forces shows the velocity and the force of gravity on the ship. The flight log collects every flight for Copy my data.

English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 30, 2026 before building. PhET has Gravity and Orbits, My Solar System and Kepler's Laws. They show orbits, but the listings describe no trip from one body to a moving one, no launch date and no launch window. This activity adds the choice of when to burn, real dates for Mars, a brake beside the Moon and a free return, and pairs with 6.6 and the Unit 6 lesson. The PhET listings were read from search results, because phet.colorado.edu is blocked from the build environment.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The physics, with no DOM, clock or random numbers. Runs in Node (`module.exports`) and in the page through the `zsa-mp:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish. |
| `scene.js` | The map: Earth, the Moon, Mars, the Sun, the ship, paths and arrows, drawn on a canvas. Every picture is drawn by this file; there are no image files and no photos. |
| `lab.js` | The page: missions, sliders, flights, reports, patches, the physics cards and the flight log. |
| `lab.css` | Styles, prefixed `zsa-mp-`. |
| `TEACHER_NOTES.md` | How to use it in class. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-embed.js` and `zsa-about.css`.

## The science

- **Orbit.** One body, Earth. Fourth-order Runge-Kutta, with a step that shrinks close to Earth. At 300 km the circular speed is 7.73 km/s and the escape speed is 10.93 km/s. A circle counts when the highest and lowest points are less than 200 km apart. A path that dips below 100 km ends, because the ship is back in the air.
- **Moon.** The circular restricted three-body problem: Earth and the Moon circle their common center of mass, and both pull on the ship the whole way. The clock in minutes says where on its 90.4 minute orbit the ship burns. Jacobi's constant is checked along whole flights.
- **Mars.** Patched conics. The burn adds to the 7.73 km/s of low Earth orbit, the speed left after climbing away from Earth is added along Earth's motion, and the ship follows a Kepler orbit around the Sun. Earth and Mars come from JPL's approximate elements for 1800 to 2050 on real dates, flattened onto one plane. Coming within 3 million km of Mars within 300 days counts as arriving.
- **Share of mass thrown out.** The rocket equation with gas leaving at 4.4 km/s.

What is simplified is said on the page, under What is real here, and what is simplified.

## Sources

- GM of the Sun, Earth and the Moon, and the astronomical unit: JPL, Astrodynamic Parameters, https://ssd.jpl.nasa.gov/astro_par.html
- Orbits of Earth and Mars: JPL, Approximate Positions of the Planets, Table 1, https://ssd.jpl.nasa.gov/planets/approx_pos.html
- Radii, the Moon's distance, speed and period, escape speeds: NASA fact sheets, https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html, https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html and https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html
- Mars launch windows about every 26 months and a cruise of about 200 days: NASA, https://science.nasa.gov/planetary-science/programs/mars-exploration/mission-timeline/
- The Apollo 11 burn for the Moon, used as a check (35,545 ft/s, or 10.83 km/s): NASA SP-4029, Apollo by the Numbers
- Artemis II, launched April 1, 2026 and home April 10, 2026 after a loop around the Moon: NASA, https://www.nasa.gov/news-release/nasa-welcomes-record-setting-artemis-ii-moonfarers-back-to-earth/
- Buran, one flight on November 15, 1988, no crew, two orbits, automatic landing: Smithsonian National Air and Space Museum, https://airandspace.si.edu/stories/editorial/soviet-buran-shuttle-one-flight-long-history, and RussianSpaceWeb, https://www.russianspaceweb.com/buran.html
- Venus, closest approach 38.2 million km and a synodic period of 583.92 days (19.2 months): NASA, https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html
- Gas speed of a hydrogen engine: RS-25, 452 s in vacuum, or 4.43 km/s, L3Harris, https://www.l3harris.com/all-capabilities/rs-25-engine
