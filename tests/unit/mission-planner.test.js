"use strict";
// Mission Planner: the physics against NASA and JPL values and against formulas worked out here, conservation of energy,
// angular momentum and Jacobi's constant along whole flights, the launch windows on real dates, the goals, and the
// page's text and wiring. Sources for the reference values are in mission-planner/README.md.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../mission-planner/model.js");
const data = require("../../mission-planner/data.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const near = (actual, expected, tolerance, label) => assert.ok(Math.abs(actual - expected) <= tolerance, label + ": " + actual + " is not within " + tolerance + " of " + expected);
const day = (y, mo, d) => m.julian(y, mo, d) - m.FIRST_DAY;
const DAY = 86400;

// ---- The numbers -------------------------------------------------------------------------------------------------
test("mission: constants give the values on NASA's fact sheets", () => {
  near(m.escapeSpeed(m.R.earth), 11.186, 0.01, "escape speed from Earth's surface, km/s");
  near(m.G0, 9.82, 0.01, "g at the surface, N/kg");
  near(m.escapeSpeed(m.R.moon, m.GM.moon), 2.38, 0.01, "escape speed from the Moon, km/s");
  near(m.escapeSpeed(m.R.mars, 42828.37), 5.03, 0.02, "escape speed from Mars, km/s");
  near(m.MOON_PERIOD / DAY, 27.3217, 0.1, "the Moon's period, days");
  near(m.MOON_SPEED, 1.022, 0.01, "the Moon's speed, km/s");
  near(m.period(1.00000261 * m.AU, m.GM.sun) / DAY, 365.256, 0.05, "Earth's year, days");
  near(m.period(1.52371034 * m.AU, m.GM.sun) / DAY, 686.98, 0.2, "Mars's year, days");
});

test("mission: low Earth orbit is about 7.7 km/s and 90 minutes, and gravity there is about 91% of the ground's", () => {
  near(m.PARK_SPEED, Math.sqrt(398600.4355 / 6671), 1e-9, "circular speed");
  near(m.PARK_SPEED, 7.73, 0.005, "km/s"); near(m.PARK_PERIOD / 60, 90.4, 0.1, "minutes");
  near(m.PARK_ESCAPE, 7.73 * Math.SQRT2, 0.005, "escape speed at 300 km");
  near(m.field(m.PARK), 9.0, 0.05, "g at 300 km"); near(m.field(m.PARK) / m.G0, 0.91, 0.005, "share of g");
  assert.match(read("mission-planner/index.html"), /about 91% as strong/);
});

test("mission: the rocket equation agrees with adding up the momentum of small puffs of gas", () => {
  for (const burn of [3.1, 3.6, 7.75]) {
    let mass = 1, v = 0; const puff = 1e-5;
    while (v < burn) { v += m.EXHAUST * puff / (mass - puff); mass -= puff; }
    near(m.gasShare(burn), 1 - mass, 1e-3, burn + " km/s");
  }
});

// ---- Mission 1 ---------------------------------------------------------------------------------------------------
test("orbit: energy and angular momentum stay the same along every flight", () => {
  for (const burn of [3, 5, 7.6, 7.75, 9, 10.5, 10.95, 12]) {
    const f = m.orbitFlight(burn), e = m.energy(f.path[0]), l = m.angular(f.path[0]);
    // The last point of a fall is cut at the ground, so it is left out.
    f.path.slice(0, -1).forEach(p => { near(m.energy(p), e, Math.abs(e) * 1e-5 + 1e-5, burn + " energy"); near(m.angular(p), l, l * 1e-6, burn + " angular momentum"); });
  }
});

test("orbit: a slow burn falls, a middle one orbits, a near-circle is a circle and escape speed never returns", () => {
  const kind = b => m.orbitFlight(b).kind;
  for (const b of [0, 2, 5, 7]) assert.equal(kind(b), "fall", String(b));
  for (const b of [7.7, 8, 10, 10.9]) assert.equal(kind(b), "orbit", String(b));
  for (const b of [10.95, 11, 12]) assert.equal(kind(b), "escape", String(b));
  assert.ok(m.orbitFlight(7.75).circle && m.orbitFlight(7.7).circle && !m.orbitFlight(8).circle);
  // By hand for 9 km/s: a = 1 / (2/r - v²/GM), the far point is 2a - r.
  const a = 1 / (2 / 6671 - 81 / 398600.4355), f = m.orbitFlight(9);
  near(f.high, 2 * a - 6671 - 6371, 0.01, "far point"); near(f.period, 2 * Math.PI * Math.sqrt(a ** 3 / 398600.4355), 0.01, "Kepler's third law");
  near(Math.max(...f.path.map(m.distance)) - 6371, f.high, 5, "the drawn path reaches the far point");
  // Straight down from rest: no sideways range.
  assert.ok(m.orbitFlight(0).range < 1);
  // Falling flights end on the ground or at the top of the air, not under it.
  for (const b of [0, 3, 5, 7]) assert.ok(m.distance(m.orbitFlight(b).path.at(-1)) >= 6371 - 1, String(b));
  // The ship is fastest where it is closest, and v₁r₁ = v₂r₂ at the two ends.
  near(f.lowSpeed * (f.low + 6371), f.highSpeed * (f.high + 6371), 1e-6, "v₁r₁ = v₂r₂");
});

// ---- Mission 2 ---------------------------------------------------------------------------------------------------
test("moon: Jacobi's constant stays the same along whole flights", () => {
  for (const [when, burn] of [[45.2, 3.12], [57.5, 3.13], [60, 3.12], [56, 3.15], [45.2, 2.9]]) {
    const f = m.moonFlight(when, burn), c = m.jacobi(f.path[0]);
    // The last point can be cut at the surface, so it is left out.
    f.path.slice(0, -1).forEach(p => near(m.jacobi(p), c, 2e-5, when + " min " + burn));
  }
});

test("moon: aiming at the Moon misses, leading it works, and the trip takes about three days", () => {
  const start = m.MOON;
  const first = m.moonFlight(start.when.start, start.burn.start);
  assert.ok(Math.abs(first.plan.aim) < 1, "the first plan points at the Moon");
  assert.equal(first.kind, "miss"); assert.ok(first.plan.ahead > 40, "the Moon has moved on");
  const hit = m.moonFlight(57.5, 3.13);
  assert.equal(hit.kind, "pass"); assert.ok(hit.canBrake && hit.closest <= m.NEAR);
  near(hit.closestTime / DAY, 3.0, 0.3, "days"); assert.ok(hit.plan.aim > 40 && hit.plan.aim < 60);
  assert.equal(m.moonFlight(45.2, 2.9).kind, "short");
  // Apollo 11 left a 334 km orbit at about 10.83 km/s (35,545 ft/s); the speeds that reach the Moon here are close to it.
  near(m.PARK_SPEED + 3.12, 10.834, 0.05, "speed after the burn, km/s");
});

test("moon: a free return comes home, and it takes about 9 days, like Artemis II", () => {
  const f = m.moonFlight(60, 3.12);
  assert.ok(f.home && f.end === "earth" && f.front, "passes in front of the Moon and comes back to the air");
  near(m.distance(f.path.at(-1)), m.AIR, 1, "ends at the top of the air");
  near(f.time / DAY, 9, 1, "days");
});

test("moon: the brake sorts into let go, caught and crash, and a caught ship keeps its energy around the Moon", () => {
  const f = m.moonFlight(57.5, 3.13), kinds = [0, 0.2, 0.6, 0.7, 0.9, 1.3].map(b => m.brakeFlight(f, b).kind);
  assert.deepEqual(kinds, ["loose", "loose", "caught", "caught", "caught", "crash"]);
  const caught = m.brakeFlight(f, 0.7);
  assert.ok(caught.low > 0 && caught.high < 20000 && caught.laps >= 1);
  // The speed the Moon's own escape speed asks for at that height.
  assert.ok(f.closestSpeed > m.escapeSpeed(f.closest + 1737.4, m.GM.moon), "too fast to be held without a brake");
  assert.ok(caught.speedAfter < m.escapeSpeed(f.closest + 1737.4, m.GM.moon));
  near(m.moonDistance(m.brakeFlight(f, 1.3).path.at(-1)), 1737.4, 1, "a crash ends on the surface");
});

// ---- Mission 3 ---------------------------------------------------------------------------------------------------
test("mars: dates and planet positions", () => {
  assert.equal(m.julian(2000, 1, 1), 2451545);
  assert.deepEqual({...m.calendar(m.julian(2028, 2, 29))}, {year: 2028, month: 2, day: 29});
  for (let d = 0; d <= m.MARS.when.max; d += 97) { const c = m.calendar(m.FIRST_DAY + d); assert.equal(m.julian(c.year, c.month, c.day), m.FIRST_DAY + d); }
  const far = (p, jd) => { const q = m.planetAt(p, jd); return Math.hypot(q[0], q[1]) / m.AU; };
  // Earth is closest to the Sun in early January and farthest in early July: 0.983 and 1.017 au.
  near(far("earth", m.julian(2027, 1, 3)), 0.9833, 0.001, "January"); near(far("earth", m.julian(2027, 7, 5)), 1.0167, 0.001, "July");
  // Mars stays between 1.381 and 1.666 au.
  for (let d = 0; d < 700; d += 10) { const r = far("mars", m.FIRST_DAY + d); assert.ok(r > 1.378 && r < 1.668, String(r)); }
  // Opposition (Earth passes between the Sun and Mars) on February 19, 2027 and March 25, 2029.
  const lead = d => { const v = m.marsLead(d); return v > 180 ? v - 360 : v; };
  near(lead(day(2027, 2, 19)), 0, 1.5, "2027"); near(lead(day(2029, 3, 25)), 0, 1.5, "2029");
});

test("mars: the Kepler orbit matches a step by step integration", () => {
  // Leave Earth's distance sideways with 33 km/s and compare with small leapfrog steps.
  const s = [m.AU, 0, 0, 33];
  let [x, y, u, v] = s; const h = 600, gm = m.GM.sun;
  const pull = (a, b) => { const r3 = Math.hypot(a, b) ** 3; return [-gm * a / r3, -gm * b / r3]; };
  let a = pull(x, y);
  for (let i = 0; i < 200 * DAY / h; i++) { u += a[0] * h / 2; v += a[1] * h / 2; x += u * h; y += v * h; a = pull(x, y); u += a[0] * h / 2; v += a[1] * h / 2; }
  const k = m.kepler(s, 200 * DAY);
  assert.ok(Math.hypot(k[0] - x, k[1] - y) < 2000, "within 2,000 km after 200 days");
});

test("mars: launch windows are about 26 months apart, and the model finds the real 2020 window", () => {
  // For each day, is there a burn from 3.5 to 4.0 km/s that arrives?
  const open = (from, to) => { const list = []; for (let d = from; d <= to; d += 2) for (let b = 3.5; b <= 4.001; b += 0.05) if (m.marsFlight(d, Number(b.toFixed(2))).kind === "arrive") { list.push(d); break; } return list; };
  const all = open(0, m.MARS.when.max), windows = [];
  all.forEach(d => { const last = windows.at(-1); if (last && d - last[1] < 60) last[1] = d; else windows.push([d, d]); });
  assert.equal(windows.length, 2, JSON.stringify(windows));
  const months = (windows[1][0] + windows[1][1] - windows[0][0] - windows[0][1]) / 2 / 30.44;
  near(months, 26, 1.5, "months between windows");
  assert.equal(windows[0][0] > day(2028, 9, 1) && windows[0][1] < day(2029, 2, 28), true, "late 2028");
  // Perseverance launched July 30, 2020. In April and October that year nothing arrives.
  assert.ok(open(day(2020, 7, 10), day(2020, 8, 20)).length > 0);
  assert.equal(open(day(2020, 3, 1), day(2020, 4, 1)).length, 0);
  assert.equal(open(day(2020, 10, 15), day(2020, 11, 15)).length, 0);
});

test("mars: trips, misses and supplies", () => {
  const go = (y, mo, d, burn) => m.marsFlight(day(y, mo, d), burn);
  assert.equal(go(2028, 12, 3, 3.55).kind, "arrive"); near(go(2028, 12, 3, 3.55).days, 241, 5, "days");
  assert.ok(go(2028, 12, 24, 4.15).days < 150);
  assert.equal(go(2031, 1, 21, 3.5).kind, "arrive");
  assert.equal(go(2027, 1, 1, 3.6).kind, "miss"); assert.equal(go(2028, 12, 3, 3.3).kind, "short");
  // The leftover speed after leaving Earth, by energy: v∞² = (v + burn)² - v_esc².
  near(m.leftover(3.6), Math.sqrt((m.PARK_SPEED + 3.6) ** 2 - m.PARK_ESCAPE ** 2), 1e-9, "leftover speed");
  assert.ok(!m.leftover(3.1));
});

test("mission: goals are earned for the right flights, and every one can be earned with the sliders", () => {
  const goals = (f, arrivals) => [...m.earned(f, arrivals || [])].sort();
  assert.deepEqual(goals(m.orbitFlight(5)), []);
  assert.deepEqual(goals(m.orbitFlight(9)), ["around"]);
  assert.deepEqual(goals(m.orbitFlight(7.75)), ["around", "circle"]);
  assert.deepEqual(goals(m.orbitFlight(10.95)), ["escape"]);
  assert.ok(goals(m.moonFlight(60, 3.12)).includes("home"));
  assert.ok(goals(m.brakeFlight(m.moonFlight(57.5, 3.13), 0.7)).includes("stay"));
  const first = m.marsFlight(day(2028, 12, 3), 3.55), second = m.marsFlight(day(2031, 1, 21), 3.5);
  assert.deepEqual(goals(first), ["arrive"]);
  assert.ok(goals(second, [first.when]).includes("again"));
  assert.ok(!goals(m.marsFlight(day(2028, 12, 24), 4.15), [first.when]).includes("again"), "the same window does not count twice");
  assert.ok(goals(m.marsFlight(day(2028, 12, 24), 4.15), []).includes("fast"));
  // The settings used above sit on the sliders' steps.
  for (const [range, value] of [[m.ORBIT.burn, 7.75], [m.MOON.when, 57.5], [m.MOON.when, 60], [m.MOON.burn, 3.12], [m.MOON.burn, 3.13], [m.MOON.brake, 0.7], [m.MARS.burn, 3.55], [m.MARS.burn, 4.15]]) assert.equal(m.snap(range, value), value);
  assert.equal(m.snap(m.ORBIT.burn, 99), 12); assert.equal(m.snap(m.ORBIT.burn, -5), 0);
});

test("mission: no randomness, clock, storage or network", () => {
  for (const f of ["model.js", "scene.js", "lab.js", "data.js"]) {
    assert.doesNotMatch(read("mission-planner/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon|innerHTML|outerHTML|insertAdjacentHTML|window\.\w+\s*=[^=]|Object\.hasOwn/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("mission: every English string has Mexican Spanish with the same placeholders and numbers, and nothing is left over", () => {
  const es = data.copy.es, lab = read("mission-planner/lab.js"), page = read("mission-planner/index.html"), used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  assert.deepEqual([...used].filter(s => !has(es, s)), []);
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k.replace(/'/g, "&#39;")) && !page.includes(k) && !shared.includes(k)), []);
  shared.forEach(k => assert.ok(has(es, k), k));
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !has(es, s.replace(/&#39;/g, "'"))), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    const nums = s => (s.match(/\d+([.,]\d+)*/g) || []).sort().join("|");
    assert.equal(slots(sp), slots(en), en);
    assert.equal(nums(sp), nums(en), en);
    assert.doesNotMatch(en + sp, /[\u2013\u2014]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b/i, sp);
  }
});

test("mission: lesson terms are used, speed and velocity stay apart, and no text teaches the common mistakes", () => {
  const es = data.copy.es, all = Object.values(es).join(" ").toLowerCase(), en = Object.keys(es).join(" ");
  for (const term of ["trayectoria", "rapidez", "velocidad", "gravedad", "órbita", "cantidad de movimiento", "momento angular", "encendido", "insignia", "ventana de lanzamiento"]) assert.ok(all.includes(term), term);
  assert.equal(es["Speed"], "Rapidez");
  assert.doesNotMatch(all, /ímpetu|zero g|cero gravedad/);
  assert.doesNotMatch(en, /no gravity|zero gravity|zero-g|weightless|push(es)? against the air/i);
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Mission Planner \(mission-planner 1\.0\.0\)/);
  for (const term of ["Planificador de misiones", "encendido", "insignia", "ventana de lanzamiento"]) assert.ok(terms.includes("| " + term), term);
});

test("mission: no dashes in the files and the page is wired like the other labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "scene.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) assert.doesNotMatch(read("mission-planner/" + f), /[\u2013\u2014]|Zorn Science/, f);
  let depth = 0;
  for (const c of read("mission-planner/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) { if (c === "{") depth++; if (c === "}") { depth--; assert.ok(depth >= 0); } }
  assert.equal(depth, 0);
  const html = read("mission-planner/index.html"), lab = read("mission-planner/lab.js");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js", "model.js", "data.js", "scene.js", "lab.js"]) assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  for (const f of ["README.md", "TESTING.md", "TEACHER_NOTES.md"]) assert.match(read("mission-planner/" + f), /^Version: 1\.0\.0$/m, f);
  assert.match(html, /connect-src 'none'/);
  const LESSON = "https://zornscience.org/science/physics/unit-6-fields/gravitational-fields-and-orbits/";
  assert.ok(html.includes(LESSON) && lab.includes('const LESSON = "' + LESSON + '";'));
  assert.match(lab, /prefers-reduced-motion: reduce/);
  assert.match(read("index.html"), /<a href="mission-planner\/">Mission Planner<\/a>/);
  assert.ok(has(require("../../tools/seo-pages.js"), "mission-planner"));
  assert.deepEqual(require("../../tools/about-data.js").about("mission-planner", "en").lessons.map(l => l.href), [
    LESSON,
    "https://zornscience.org/science/physics/unit-6-fields/universal-gravitation/",
    "https://zornscience.org/science/physics/unit-2-forces-and-newtons-laws/newtons-third-law/",
    "https://zornscience.org/science/physics-1/unit-2-force-and-translational-dynamics/2-9-circular-motion/",
    "https://zornscience.org/science/physics-1/unit-4-linear-momentum/4-3-conservation-of-linear-momentum/",
    "https://zornscience.org/science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/6-6-motion-of-orbiting-satellites/"]);
  assert.equal(require("../../shared/zsa-codes.js").activity("mission-planner"), null);
});
