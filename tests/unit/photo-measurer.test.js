// Photo Measurer: the measuring in photo-measurer/model.js against known answers. Rf values come from strips built at
// any tilt and seen by a simple pinhole camera at a slant. Colors go through a model camera written here on its own
// (solutions at 61 wavelengths, three broad sensors, a color matrix, stray light, a tone curve, grain, 8 bits), so the
// accuracy the page claims is measured, not assumed. Then the photo checks, photo sizes, the table and the Spanish.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const M = require("../../photo-measurer/model.js");
const data = require("../../photo-measurer/data.js");
const T = require("../../photo-measurer/photos/truth.json");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || "") + " " + a + " is not within " + tol + " of " + b);

// ---- Rf values ------------------------------------------------------------------------------------------------------
test("photo measurer: Rf is the same at every tilt, for spots off the center line, and off the strip it is out of range", () => {
  for (let deg = 0; deg < 360; deg += 15) {
    const u = [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)], v = [-u[1], u[0]], n = 640;
    const strip = {start: [900, 700], front: [900 + u[0] * n, 700 + u[1] * n]};
    for (const rf of [0, 0.14, 0.5, 0.83, 1]) for (const off of [-40, 0, 25]) {
      near(M.rf(strip, [900 + u[0] * n * rf + v[0] * off, 700 + u[1] * n * rf + v[1] * off]), rf, 1e-9, deg + " degrees");
    }
  }
  const s = {start: [0, 100], front: [0, 0]};
  assert.ok(M.rf(s, [0, 110]) < 0 && M.rf(s, [0, -5]) > 1);
  assert.ok(Number.isNaN(M.rf({start: [5, 5], front: [6, 6]}, [5, 5])), "a front on top of the start gives no Rf");
  assert.ok(Number.isNaN(M.rf({start: [5, 5], front: null}, [5, 5])));
});

test("photo measurer: the page's warning about a slanted photo is true (about 0.02 at 15 degrees, more at 30)", () => {
  // An 8.5 cm run seen by a camera 30 cm away, tilted along the strip.
  function error(deg) {
    const a = deg * Math.PI / 180, see = s => [0, 30 * s * Math.cos(a) / (30 + s * Math.sin(a)) * 100];
    const strip = {start: see(-4.25), front: see(4.25)};
    let worst = 0;
    for (let rf = 0; rf <= 1; rf += 0.05) worst = Math.max(worst, Math.abs(M.rf(strip, see(-4.25 + 8.5 * rf)) - rf));
    return worst;
  }
  assert.ok(error(0) < 1e-9);
  near(error(15), 0.02, 0.005); near(error(30), 0.036, 0.006);
  assert.ok(read("photo-measurer/index.html").includes("At a slant of about 15°, an Rf near the middle changes by about 0.02."));
});

test("photo measurer: the marker picture gives back its Rf values, and a mark 3 pixels off changes them by less than 0.01", () => {
  const t = T.marker, strip = {start: t.start, front: t.front};
  t.spots.forEach(s => near(M.rf(strip, [s.x, s.y]), s.rf, 0.002, s.color));
  t.spots.forEach(s => { for (const d of [[3, 0], [0, 3], [-3, 0], [0, -3]]) near(M.rf(strip, [s.x + d[0], s.y + d[1]]), s.rf, 0.01, s.color); });
});

test("photo measurer: the ruler turns pixels into centimeters, and only when it can", () => {
  const ruler = {on: true, a: [0, 0], b: [300, 400], length: 10};
  near(M.scale(ruler) * M.length([10, 10], [10, 260]), 5, 1e-9);
  assert.equal(M.scale({...ruler, on: false}), null);
  assert.equal(M.scale({...ruler, length: 0}), null);
  assert.equal(M.scale({...ruler, b: [1, 1]}), null);
});

// ---- Reading a color ------------------------------------------------------------------------------------------------
function flat(w, h, rgb) { const d = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) d.set([rgb[0], rgb[1], rgb[2], 255], i * 4); return d; }
test("photo measurer: a circle reads the light, ignores dust, and reports glare and edges", () => {
  const w = 80, d = flat(w, 80, [188, 128, 64]), lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  let s = M.sample(d, w, 80, 40, 40, 12);
  [188, 128, 64].forEach((v, k) => near(s.rgb[k], lin(v), 1e-9));
  assert.equal(M.css(s.rgb), "rgb(188, 128, 64)");
  assert.equal(s.glare, 0); near(s.spread, 0, 1e-9);
  for (const [x, y] of [[38, 40], [44, 37], [41, 45]]) d.set([0, 0, 0, 255], (y * w + x) * 4);
  near(M.sample(d, w, 80, 40, 40, 12).rgb[0], lin(188), 1e-9, "three black specks");
  for (let y = 0; y < 80; y++) for (let x = 46; x < 80; x++) d.set([255, 255, 255, 255], (y * w + x) * 4);
  s = M.sample(d, w, 80, 40, 40, 12);
  assert.ok(s.glare > 0.1 && s.spread > 0.16);
  assert.ok(M.sample(d, w, 80, 0, 0, 12).count > 50, "a circle hanging off the corner still reads what is in the photo");
  assert.equal(M.sample(d, w, 80, -50, -50, 12), null);
});

test("photo measurer: the paper squares find white paper beside colored solutions, above or below, in uneven light", () => {
  const w = 300, h = 200, pts = [[50, 120], [150, 120], [250, 120]], tint = [[1, 1, 1], [0.8, 0.95, 1], [0.4, 0.8, 0.95]];
  const make = (top, bottom) => {
    const d = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = Math.floor(x / 100), inside = Math.abs(x - pts[k][0]) < 25 && y > top && y < bottom, light = 235 - x * 0.25;
      d.set([0, 1, 2].map(c => light * (inside ? tint[k][c] : 1)).concat(255), (y * w + x) * 4);
    }
    return d;
  };
  let o = M.findPaper(make(60, 180), w, h, pts, 8);
  assert.equal(o[0], 0); assert.ok(o[1] <= -66 && o[1] > -90, "just above the solutions: " + o);
  o = M.findPaper(make(-1, 150), w, h, pts, 8);
  assert.ok(o[1] >= 38 && o[1] < 60, "just below them: " + o);
  assert.equal(M.findPaper(flat(w, h, [255, 255, 255]), w, h, pts, 8), null, "blown out everywhere");
});

test("photo measurer: spots get the name a person would give them, under white and yellow light", () => {
  const cases = {red: [220, 60, 60], orange: [240, 140, 60], yellow: [240, 215, 70], green: [90, 170, 90], blue: [90, 150, 220], purple: [130, 90, 190], pink: [235, 130, 190], gray: [150, 150, 150], black: [20, 20, 20]};
  const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  for (const [name, c] of Object.entries(cases)) {
    assert.equal(M.colorName(c.map(lin), [1, 1, 1]), name);
    const warm = [0.8, 0.7, 0.5];
    assert.equal(M.colorName(c.map((v, k) => lin(v) * warm[k]), warm), name, name + " under yellow light");
    assert.ok(data.copy.es[name], name + " has Spanish");
  }
});

// ---- A model camera -------------------------------------------------------------------------------------------------
function random(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const WL = Array.from({length: 61}, (_, i) => 400 + 5 * i), bell = (p, s) => WL.map(w => Math.exp(-0.5 * ((w - p) / s) ** 2));
const top = a => { const m = Math.max(...a); return a.map(v => v / m); };
const DYES = {
  red: top(bell(504, 40)),
  permanganate: top(bell(525, 28).map((v, i) => v + 0.7 * bell(546, 14)[i])),
  copper: top(WL.map(w => Math.exp(-0.5 * ((w - 810) / 110) ** 2))),
  yellow: top(bell(427, 38))
};
const enc = x => { x = Math.max(0, Math.min(1, x)); return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055; };
const dec = v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
// One class photo: a blank, five standards and an unknown, each poured with a 2% error, under a random lamp and camera.
function photo(rand, dye, o) {
  o = {strongest: 1, uneven: 0, tone: 0.15, stray: 0.01, pour: 0.02, matrix: 0.25, grain: 0.004, ...o};
  const uni = (a, b) => a + (b - a) * rand(), gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
  const warm = uni(-0.4, 0.4), blueLed = uni(0, 0.6), led = bell(450, 12), lamp = WL.map((w, i) => (1 + warm * (w - 550) / 150) * (1 + blueLed * led[i]));
  const sensors = [bell(600 + uni(-8, 8), 32), bell(535 + uni(-8, 8), 38), bell(460 + uni(-6, 6), 26)];
  const white = sensors.map(s => s.reduce((a, v, i) => a + v * lamp[i], 0));
  const truth = uni(0.25, 0.85), conc = [0, 0.2, 0.4, 0.6, 0.8, 1, truth], dir = rand() < 0.5 ? -1 : 1;
  const see = light => {
    return [0, 1, 2].map(k => {
      // The camera's color matrix: each channel is raised and the other two are taken away from it a little.
      let v = light.reduce((a, x, j) => a + (j === k ? 1 + o.matrix : -o.matrix) * x, 0) / (1 - o.matrix);
      v = enc(Math.max(0, Math.min(1, v * 0.72 + o.stray)));
      v += o.tone * (v - 0.5) * 4 * v * (1 - v) * 0.5;
      return dec(Math.round(255 * Math.max(0, Math.min(1, v + gauss() * o.grain))) / 255);
    });
  };
  const samples = conc.map((c, i) => {
    const light = 1 + 2 * o.uneven * dir * (i / 6 - 0.5), a = c * o.strongest * (1 + gauss() * o.pour);
    const through = sensors.map((s, k) => s.reduce((t, v, j) => t + v * lamp[j] * 10 ** (-a * DYES[dye][j]), 0) / white[k] * light);
    const plainPaper = [1, 1, 1].map(() => 1.05 * light);
    return {id: i, kind: i === 0 ? "blank" : i === 6 ? "unknown" : "known", conc: i === 6 ? 0 : c * 50,
      spot: {rgb: see(through), glare: 0, spread: 0}, paper: {rgb: o.noPaper ? [0.7, 0.7, 0.7] : see(plainPaper), glare: 0, spread: 0}};
  });
  return {samples, truth: truth * 50};
}
function trials(dye, o, n = 250) {
  const rand = random(20261230), out = {errors: [], covered: 0, withheld: 0, r2: []};
  for (let i = 0; i < n; i++) {
    const p = photo(rand, dye, o), c = M.calibrate(p.samples);
    if (c.fit) out.r2.push(c.fit.r2);
    if (c.state !== "ready" || c.unknowns[0].dark) { out.withheld++; continue; }
    const u = c.unknowns[0];
    out.errors.push(Math.abs(u.conc - p.truth) / p.truth);
    if (u.low <= p.truth && p.truth <= u.high) out.covered++;
  }
  out.errors.sort((a, b) => a - b); out.r2.sort((a, b) => a - b);
  out.half = out.errors[Math.floor(out.errors.length / 2)]; out.nine = out.errors[Math.floor(out.errors.length * 0.9)];
  out.midR2 = out.r2[Math.floor(out.r2.length / 2)];
  return out;
}
test("photo measurer: with a good photo, half the answers are within about 5% and nine in ten within about 10%, as the page says", () => {
  for (const dye of ["red", "permanganate", "copper"]) {
    const t = trials(dye);
    assert.ok(t.half < 0.055, dye + " half " + t.half); assert.ok(t.nine < 0.115, dye + " nine in ten " + t.nine);
    assert.ok(t.withheld < 10, dye + " withheld " + t.withheld);
    assert.ok(t.covered / t.errors.length > 0.88, dye + " likely range holds the truth in " + t.covered + " of " + t.errors.length);
  }
  assert.match(read("photo-measurer/index.html"), /within about 5% half the time and within about 10% nine times out of ten/);
});

test("photo measurer: uneven light ruins the answer while the line still looks perfect, and the paper squares fix it", () => {
  for (const dye of ["red", "permanganate", "copper"]) {
    const bad = trials(dye, {uneven: 0.15, noPaper: true}), good = trials(dye, {uneven: 0.15});
    assert.ok(bad.midR2 > 0.985, dye + " without paper R² " + bad.midR2);
    assert.ok(bad.half > 0.12, dye + " without paper is off by " + bad.half);
    assert.ok(good.half < 0.06 && good.nine < 0.13, dye + " with paper " + good.half + " " + good.nine);
  }
});

test("photo measurer: a dye that blacks out its color channel gets few wild answers, because the bent line is refused", () => {
  const strong = trials("yellow", {strongest: 1.6});
  assert.ok(strong.withheld > 125, strong.withheld + " of 250 withheld");
  const wrong = strong.errors.filter(e => e > 0.25).length;
  assert.ok(wrong < 250 * 0.12, wrong + " of 250 answers were off by more than 25%");
});

// ---- The calibration ------------------------------------------------------------------------------------------------
const PAPER = {rgb: [0.8, 0.8, 0.8], glare: 0, spread: 0.01};
function made(list, slope = 0.05) {
  return list.map(([kind, conc, extra], id) => ({id, kind, conc: kind === "unknown" ? 0 : conc,
    spot: {rgb: [0.8, 0.8 * 10 ** (-slope * conc), 0.8], glare: 0, spread: 0.01, ...(extra && extra.spot)}, paper: extra && extra.paper || PAPER}));
}
test("photo measurer: exact data gives the exact answer in the right channel, whatever the order of the solutions", () => {
  const c = M.calibrate(made([["unknown", 7.3], ["known", 12], ["blank", 0], ["known", 4], ["known", 8]]));
  assert.equal(c.state, "ready"); assert.equal(c.channel, 1); near(c.unknowns[0].conc, 7.3, 1e-6); near(c.fit.m, 0.05, 1e-9); near(c.fit.r2, 1, 1e-9);
  assert.ok(c.unknowns[0].inside); assert.deepEqual(c.problems, []);
});
test("photo measurer: no answer without a blank, with too few standards, with one color, or with a bent line", () => {
  assert.equal(M.calibrate([]).state, "blank");
  assert.equal(M.calibrate(made([["known", 4], ["known", 8], ["unknown", 5]])).state, "blank");
  assert.equal(M.calibrate(made([["blank", 0], ["known", 4], ["unknown", 5]])).state, "known");
  assert.equal(M.calibrate(made([["blank", 0], ["known", 0], ["known", 8], ["unknown", 5]])).state, "known", "a standard with no concentration typed yet");
  assert.equal(M.calibrate(made([["blank", 0], ["known", 4], ["known", 8], ["known", 12], ["unknown", 5]], 0.0005)).state, "flat");
  const bent = made([["blank", 0], ["known", 4], ["known", 8], ["known", 12], ["unknown", 5]]);
  bent[3].spot = bent[1].spot;
  assert.equal(M.calibrate(bent).state, "bent");
});
test("photo measurer: the photo check names glare, an edge, dark paper, a solution that is too dark and an unknown out of range", () => {
  const kinds = c => c.problems.map(p => p.kind + p.id);
  const base = [["blank", 0], ["known", 4], ["known", 8], ["known", 12]];
  assert.deepEqual(kinds(M.calibrate(made([...base, ["unknown", 5, {spot: {glare: 0.2}}]]))), ["glare4"]);
  assert.deepEqual(kinds(M.calibrate(made([...base, ["unknown", 5, {spot: {spread: 0.4}}]]))), ["edge4"]);
  assert.deepEqual(kinds(M.calibrate(made([...base, ["unknown", 5, {paper: {rgb: [0.05, 0.05, 0.06], glare: 0, spread: 0}}]]))), ["paper4"]);
  const dark = M.calibrate(made([...base, ["known", 40], ["unknown", 5]]));
  assert.deepEqual(kinds(dark), ["dark4"]); near(dark.unknowns[0].conc, 5, 1e-6, "the dark one is left out of the line");
  assert.equal(M.calibrate(made([...base, ["unknown", 15]])).unknowns[0].inside, false);
  assert.equal(M.calibrate(made([...base, ["unknown", 40]])).unknowns[0].dark, true);
});

test("photo measurer: one unknown that is too dark does not touch the others, and very dilute answers keep their figures", () => {
  const two = M.calibrate(made([["blank", 0], ["known", 4], ["known", 8], ["known", 12], ["unknown", 40], ["unknown", 5]]));
  assert.deepEqual(two.unknowns.map(u => u.dark), [true, false]); near(two.unknowns[1].conc, 5, 1e-6);
  for (const [top, digits] of [[100, 0], [50, 0], [20, 1], [5, 1], [4, 2], [0.5, 2], [0.4, 3], [0.05, 3], [0.04, 4], [0.005, 4], [0.00002, 7]]) assert.equal(M.digitsFor(top), digits, "digits for " + top);
  assert.equal(M.fmt(0.000015, M.digitsFor(0.00002)), "0.0000150");
  assert.deepEqual([M.ticks(0.00002).digits, M.ticks(3e-7).digits, M.ticks(0.9).digits, M.ticks(30).digits], [5, 7, 2, 0]);
});

// ---- Photos, numbers and the table ----------------------------------------------------------------------------------
test("photo measurer: any photo size becomes a working size a phone can hold, with its shape kept", () => {
  for (const [w, h] of [[4032, 3024], [3024, 4032], [8160, 6120], [16320, 12240], [12000, 2000], [640, 480], [1, 1]]) {
    const s = M.workingSize(w, h);
    assert.ok(Math.max(...s) <= 2400 && Math.min(...s) >= 1 && s[0] * s[1] <= 2400 * 2400);
    if (Math.min(w, h) > 100) near(s[0] / s[1], w / h, 0.01 * w / h);
  }
  assert.deepEqual(M.workingSize(640, 480), [640, 480], "a small photo is not blown up");
});
test("photo measurer: zooming keeps the point under the finger, stays within limits and keeps the photo on the stage", () => {
  const fit = M.fitView(1200, 900, 800, 400);
  let v = M.zoomView(fit, 3, 400, 200, 1200, 900, 800, 400);
  near((400 - v.x) / v.k, (400 - fit.x) / fit.k, 1e-6); near((200 - v.y) / v.k, (200 - fit.y) / fit.k, 1e-6);
  for (let i = 0; i < 30; i++) v = M.zoomView(v, 2, 0, 0, 1200, 900, 800, 400);
  near(v.k, fit.k * 12, 1e-9);
  for (let i = 0; i < 30; i++) v = M.zoomView(v, 0.5, 800, 400, 1200, 900, 800, 400);
  assert.deepEqual([v.k, v.x, v.y], [fit.k, fit.x, fit.y]);
});
test("photo measurer: numbers as students type them, and a table that is safe to open in a spreadsheet", () => {
  assert.equal(M.readNumber("0.25"), 0.25); assert.equal(M.readNumber(" 0,25 "), 0.25); assert.equal(M.readNumber(".5"), 0.5); assert.equal(M.readNumber("5."), 5);
  for (const bad of ["", "0", "-1", "1e5", "abc", "1.2.3", "1,000.5"]) assert.ok(Number.isNaN(M.readNumber(bad)), bad);
  assert.equal(M.fmt(-0.004, 2), "0.00"); assert.equal(M.fmt(-0.05, 2), "\u22120.05"); assert.equal(M.plain(NaN, 2), "");
  assert.equal(M.table([["=1+1", "a,b", 'say "x"', "-0.05"]], ","), "'=1+1,\"a,b\",\"say \"\"x\"\"\",-0.05\n");
  assert.equal(M.table([["a\tb", "@x"]], "\t"), "a b\t'@x\n");
  assert.equal(M.safeFrom("https://zornscience.org/es/x/"), "https://zornscience.org/es/x/");
  for (const bad of ["", "http://zornscience.org/", "https://zornscience.org.evil.com/", "javascript:alert(1)", "https://a@zornscience.org/"]) assert.equal(M.safeFrom(bad), "", bad);
});

// ---- The page -------------------------------------------------------------------------------------------------------
const lab = read("photo-measurer/lab.js"), html = read("photo-measurer/index.html"), es = data.copy.es;
test("photo measurer: every English string has Mexican Spanish with the same placeholders", () => {
  const used = new Set();
  for (const m of lab.matchAll(/\btr\("((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + m[1] + '"'));
  const lists = lab.slice(lab.indexOf("var TIPS"), lab.indexOf("function tips"));
  for (const m of lists.matchAll(/\["\w+", "([^"]+)", "([^"]+)"\]/g)) { used.add(m[1]); used.add(m[2]); }
  for (const m of lab.matchAll(/(?:title|note): "([^"]+)"/g)) used.add(m[1]);
  for (const word of ["Start line", "Solvent front", "Spots", "Blank", "Known solutions", "Unknown", "Known", "Rf values", "Concentration"]) { assert.ok(lab.includes('"' + word + '"'), word); used.add(word); }
  assert.ok(used.size > 110, String(used.size));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  const body = html.slice(html.indexOf("<body>")).replace(/<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s)), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => [...new Set(s.match(/\{\w+\}/g) || [])].sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
    assert.notEqual(sp.trim(), "", en);
  }
  const all = Object.values(es).join(" ").toLowerCase();
  for (const term of ["línea de partida", "frente del disolvente", "mancha", "tira", "blanco", "soluciones conocidas", "muestra desconocida", "curva de calibración", "absorbancia", "espectrofotómetro"]) assert.ok(all.includes(term), term);
  assert.match(read("SPANISH_TERMS.md"), /## Photo Measurer \(photo-measurer 1\.0\.0\)/);
});
test("photo measurer: the sample photos match truth.json, are small, and the tool says which ones are real", () => {
  const size = f => { const b = fs.readFileSync(path.join(ROOT, "photo-measurer/photos", f + ".webp")); assert.equal(b.toString("ascii", 12, 16), "VP8 "); assert.ok(b.length < 80000, f); return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
  for (const f of ["marker", "copper", "drink", "strips"]) assert.deepEqual(size(f), [T[f].width, T[f].height], f);
  for (const [f, name] of [["copper", "COPPER"], ["drink", "DRINK"]]) {
    const vials = JSON.parse(lab.match(new RegExp("var " + name + " = (\\[\\[.*?\\]\\]);"))[1]);
    assert.deepEqual(vials.map(v => [v[1], v[2]]), T[f].vials.map(v => [v.unknown ? 0 : v.conc, v.x]), f);
    assert.match(lab, new RegExp(name + ", y: " + T[f].vials[0].y + ",.*answer: " + T[f].unknown + "\\}"));
  }
  assert.ok(lab.includes('answers: [["", "' + T.marker.spots.map(s => s.rf.toFixed(2)).join(", ") + '"]]'));
  assert.equal((lab.match(/note: "Made on a computer"/g) || []).length, 3); assert.equal((lab.match(/note: "Real lab photo"/g) || []).length, 1);
});
test("photo measurer: photos never leave the device, no dashes, and one version everywhere", () => {
  assert.match(html, /connect-src 'none'/); assert.match(html, /img-src 'self' data:/);
  assert.doesNotMatch(lab, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB|innerHTML/);
  assert.match(lab, /readAsDataURL\(file\)/);
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md", "photos/make_photos.py"]) assert.doesNotMatch(read("photo-measurer/" + f), /[—–]/, f);
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  // The color mode is never called an absorbance reading.
  assert.ok(html.includes("it is not an absorbance reading") && lab.includes("An estimate from a photo, not an absorbance reading."));
});
