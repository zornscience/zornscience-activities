// Cosmology Model: the pure model (Runge-Kutta against closed-form universes, the presets' ages, turning points, step
// sizes, typed numbers) and the English and Spanish strings. Worked values are in the comments.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const model = require("../../cosmology-model/model.js");

const DIR = path.join(__dirname, "..", "..", "cosmology-model");
const read = (f) => fs.readFileSync(path.join(DIR, f), "utf8");
function loadCopy() {
  let value;
  const root = {addEventListener(name, handler) { handler({detail: {receive(v) { value = v; }}}); }};
  vm.runInNewContext(read("copy.js"), {document: {querySelector() { return root; }}});
  return value;
}
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || "") + " " + a + " vs " + b);
const H0 = (d) => d / model.HUBBLE_FACTOR;

test("cosmology: a matter-only flat universe follows a = (1 + 1.5 H0 t)^(2/3) and is 2 / (3 H0) old", () => {
  // d = 0.678 gives H0 = 0.678 / 9.777920069 = 0.069340 per Gy, so the age is 2 / (3 * 0.069340) = 9.6139 Gy.
  const p = {d: 0.678, Or: 0, Om: 1, OL: 0};
  const r = model.solve(p, 0.001, 14);
  close(r.age, 2 / (3 * H0(0.678)), 0.002, "age");
  [-5, -1, 1, 5, 14].forEach((t) => close(model.valueAt(r, t), Math.pow(1 + 1.5 * H0(0.678) * t, 2 / 3), 2e-4, "a(" + t + ")"));
  assert.equal(r.past, "bigbang");
  assert.equal(r.geometry, "flat");
  assert.equal(r.Ok, 0);
});

test("cosmology: a dark-energy-only flat universe is a = exp(H0 t) forward and never reaches a = 0 backward", () => {
  const p = {d: 0.678, Or: 0, Om: 0, OL: 1};
  const r = model.solve(p, 0.01, 25);
  [-20, -5, 5, 25].forEach((t) => close(model.valueAt(r, t), Math.exp(H0(0.678) * t), 1e-4 * Math.exp(H0(0.678) * Math.max(t, 0)), "a(" + t + ")"));
  assert.equal(r.past, "unfinished");
  assert.equal(r.age, null);
});

test("cosmology: the starting points give the ages the page quotes, and ΩΛ moves the age as the paper says", () => {
  // Step size 0.01. The paper read 13.46, 13.89, 11.69 and 13.73 off its plots; these differ by 0.03 to 0.05 because the
  // paper's program mixed forward stages into its backward steps (see the page's note).
  const age = (k) => model.solve(model.PRESETS[k], 0.01, 14).age;
  close(age("program"), 13.43, 0.005, "program");
  close(age("accepted"), 13.86, 0.005, "accepted");
  close(age("nolambda"), 11.65, 0.005, "nolambda");
  close(age("fit"), 13.68, 0.005, "fit");
  close(age("crunch"), 6.37, 0.005, "crunch");
  assert.ok(age("nolambda") < age("fit") && age("fit") < age("accepted"));
  // Doubling and halving Ωr barely changes the age, as in the paper (13.89 for both).
  const base = {d: 0.678, Or: 0.00005, Om: 0.3, OL: 0.69};
  close(model.ageOnly({...base, Or: 0.0001}, 0.01), model.ageOnly(base, 0.01), 0.01, "double Or");
  close(model.ageOnly({...base, Or: 0.000025}, 0.01), model.ageOnly(base, 0.01), 0.01, "half Or");
});

test("cosmology: a universe with too much matter stops growing near a = 1.25 and would collapse", () => {
  // Ωm = 5, ΩΛ = 0: curvature is -4.0005 and the square root vanishes where 5/a^3 - 4/a^2 = 0, at a = 1.25.
  const r = model.solve(model.PRESETS.crunch, 0.01, 50);
  assert.equal(r.future, "turnaround");
  close(r.maxA, 1.25, 0.002, "largest a");
  assert.equal(r.geometry, "closed");
  assert.ok(r.futureEnd > 0 && r.futureEnd < 50);
  assert.equal(r.past, "bigbang");
});

test("cosmology: a universe that never gets small has no age (the past turns around)", () => {
  const r = model.solve({d: 0.678, Or: 0, Om: 0.01, OL: 5}, 0.01, 50);
  assert.equal(r.past, "turnaround");
  assert.equal(r.age, null);
  assert.ok(r.pastEnd < 0 && model.valueAt(r, r.pastEnd) > 0.2);
});

test("cosmology: steps of 0.01 and smaller agree, and the two biggest steps are off", () => {
  const p = model.PRESETS.program, ages = [0.01, 0.001, 0.0001].map((h) => model.ageOnly(p, h));
  assert.ok(Math.max(...ages) - Math.min(...ages) < 0.002, ages.join(" "));
  assert.ok(Math.abs(model.ageOnly(p, 0.1) - ages[0]) > 0.5);
  assert.ok(Math.abs(model.ageOnly(p, 1) - ages[0]) > 0.05);
  // ageOnly and solve find the same age.
  close(model.ageOnly(p, 0.01), model.solve(p, 0.01, 14).age, 1e-9);
});

// The age is the integral of da / (a H(a)) from 0 to 1, found here without the model's stepping: with a = x^2 the curve is
// smooth, and Simpson's rule with 20,000 parts is good to better than 0.0001.
function integralAge(p) {
  const Ok = 1 - p.Or - p.Om - p.OL, n = 20000;
  const f = (x) => { const a = x * x; return x === 0 ? 0 : 2 * x ** 3 / Math.sqrt(p.Or + p.Om * a + Ok * a * a + p.OL * a ** 4); };
  let sum = f(0) + f(1);
  for (let i = 1; i < n; i++) sum += f(i / n) * (i % 2 ? 4 : 2);
  return sum / (3 * n) / H0(p.d);
}

test("cosmology: small steps no longer jump over the Big Bang, checked against a direct integral of the equation", () => {
  // The integral itself against the closed form for a flat universe: 2 / (3 H0 sqrt(0.7)) * asinh(sqrt(0.7 / 0.3)).
  close(integralAge({d: 0.7, Or: 0, Om: 0.3, OL: 0.7}), 2 / (3 * H0(0.7) * Math.sqrt(0.7)) * Math.asinh(Math.sqrt(0.7 / 0.3)), 1e-4, "closed form");
  // These gave 16.80, 19.20, 45.30, 13.75 and 13.69 before version 1.0.2.
  const program = model.PRESETS.program;
  [[{...program, OL: 0.2}, 0.01, 11.86], [{...program, OL: 0.1}, 0.001, 11.61], [{d: 0.7, Or: 0.05, Om: 0.5, OL: 0.5}, 0.01, 10.75], [model.PRESETS.fit, 0.0001, 13.68], [model.PRESETS.fit, 0.01, 13.68]].forEach(([p, h, age]) => {
    close(model.ageOnly(p, h), age, 0.0051, JSON.stringify(p) + " step " + h);
    close(model.ageOnly(p, h), integralAge(p), 0.01, "integral " + JSON.stringify(p));
    close(model.solve(p, h, 14).age, model.ageOnly(p, h), 1e-9, "graph and table");
  });
  for (const Or of [0, 0.0001, 0.01, 0.05, 0.2]) for (const Om of [0.1, 0.3, 0.5, 1, 5]) for (const OL of [0, 0.1, 0.2, 0.5, 0.7]) {
    const p = {d: 0.7, Or, Om, OL}, right = integralAge(p);
    [0.01, 0.001].forEach((h) => close(model.ageOnly(p, h), right, 0.01, JSON.stringify(p) + " step " + h));
  }
});

test("cosmology: the 0.1 and 1 steps still show what a step that is too big does", () => {
  close(model.ageOnly(model.PRESETS.program, 0.1), 15.444, 0.0005, "0.1");
  close(model.ageOnly(model.PRESETS.program, 1), 13.656, 0.0005, "1");
  close(model.solve(model.PRESETS.program, 0.1, 14).age, 15.444, 0.0005, "graph at 0.1");
});

test("cosmology: with small steps the curve only rises from the Big Bang to today", () => {
  const program = model.PRESETS.program;
  [program, model.PRESETS.fit, {...program, OL: 0.2}, {d: 0.7, Or: 0.05, Om: 0.5, OL: 0.5}, {d: 0.7, Or: 0.01, Om: 0.05, OL: 0}].forEach((p) => [0.01, 0.001].forEach((h) => {
    const r = model.solve(p, h, 14), today = r.t.indexOf(0);
    assert.equal(r.a[0], 0);
    assert.equal(r.t[0], -r.age);
    for (let i = 1; i <= today; i++) assert.ok(r.t[i] > r.t[i - 1] && r.a[i] > r.a[i - 1], JSON.stringify(p) + " step " + h + " point " + i);
  }));
});

test("cosmology: the shape of space, the curvature and the same universe without dark energy", () => {
  assert.equal(model.curvature({Or: 0.01, Om: 0.3, OL: 0.69}), 0);
  close(model.curvature({Or: 0.0005, Om: 0.3, OL: 0}), 0.6995, 1e-12);
  assert.equal(model.geometry({Or: 0.01, Om: 0.3, OL: 0.69}), "flat");
  assert.equal(model.geometry({Or: 0, Om: 0.3, OL: 0.5}), "open");
  assert.equal(model.geometry({Or: 0, Om: 2, OL: 0.5}), "closed");
  assert.deepEqual(model.withoutLambda({d: 0.7, Or: 0.01, Om: 0.3, OL: 0.69}), {d: 0.7, Or: 0.01, Om: 0.3, OL: 0});
});

test("cosmology: the curve passes through today, reads between points, and the table includes today", () => {
  const r = model.solve(model.PRESETS.program, 0.01, 14);
  assert.equal(model.valueAt(r, 0), 1);
  assert.equal(model.valueAt(r, -r.age), 0);
  assert.equal(model.valueAt(r, 20), null);
  assert.equal(model.valueAt(r, -20), null);
  const rows = model.table(r, 13);
  assert.ok(rows.some((row) => row[0] === 0 && row[1] === 1));
  assert.deepEqual(rows.map((row) => row[0]), rows.map((row) => row[0]).slice().sort((a, b) => a - b));
  // A finer step keeps a plotted curve small enough to draw.
  assert.ok(model.solve(model.PRESETS.program, 0.0001, 50).t.length < 9000);
});

test("cosmology: typed numbers are read with a point or a comma, and bad ones are named", () => {
  assert.deepEqual(model.parseNumber("0.3", 0, 10), {value: 0.3, error: null});
  assert.deepEqual(model.parseNumber(" 0,3 ", 0, 10), {value: 0.3, error: null});
  assert.deepEqual(model.parseNumber("5e-5", 0, 10), {value: 0.00005, error: null});
  assert.deepEqual(model.parseNumber("", 0, 10), {value: null, error: "empty"});
  assert.deepEqual(model.parseNumber("abc", 0, 10), {value: null, error: "number"});
  assert.deepEqual(model.parseNumber("1.2.3", 0, 10), {value: null, error: "number"});
  assert.deepEqual(model.parseNumber("-1", 0, 10), {value: null, error: "range"});
  assert.deepEqual(model.parseNumber("11", 0, 10), {value: null, error: "range"});
  assert.equal(model.fmt(13.4257), "13.43");
  assert.equal(model.fmt(-0.001), "0.00");
});

test("cosmology: every English string has Mexican Spanish with the same placeholders, and none uses a dash", () => {
  const es = loadCopy().es, js = read("cosmology-model.js"), html = read("index.html");
  const english = new Set();
  [...js.matchAll(/\bt\(\s*(?:[^"()]*\?\s*)?"((?:[^"\\]|\\.)*)"(?:\s*:\s*"((?:[^"\\]|\\.)*)")?/g)].forEach((m) => { english.add(m[1]); if (m[2]) english.add(m[2]); });
  [...js.matchAll(/^\s+(?:[a-zA-Z]+|"[^"]+"): "([^"]+)"[,}]?\s*$/gm)].forEach((m) => english.add(m[1]));
  const body = html.slice(html.indexOf("<body>")).replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  [...body.matchAll(/>([^<>]+)</g)].forEach((m) => { if (m[1].trim()) english.add(m[1].trim().replace(/&amp;/g, "&")); });
  [...body.matchAll(/aria-label="([^"]+)"/g)].forEach((m) => english.add(m[1]));
  const skip = new Set(["ZornScience", "CC BY-NC-SA 4.0", "da/dt = a × H0 × √( Ωr a⁻⁴ + Ωm a⁻³ + ΩΛ + Ωk a⁻² )"]);
  const missing = [...english].filter((s) => /[A-Za-z]/.test(s) && !skip.has(s) && !/^[-.a-z0-9: ]+$/.test(s) || /^[A-Z][a-z]+( [a-z]+)* ?\{/.test(s)).filter((s) => !skip.has(s) && !Object.prototype.hasOwnProperty.call(es, s));
  const real = missing.filter((s) => !/^(use strict|zsa-|px |-hint|Cosmology Model \|)/.test(s) && !/system-ui/.test(s) && !/^\{?[a-z]+\}?$/.test(s));
  assert.deepEqual(real, []);
  Object.keys(es).forEach((k) => {
    const place = (s) => (s.match(/\{\w+\}/g) || []).sort().join(",");
    assert.equal(place(es[k]), place(k), k);
    assert.doesNotMatch(k + es[k], /[—–]/, k);
  });
  ["model.js", "copy.js", "cosmology-model.js", "cosmology-model.css", "index.html", "README.md", "TESTING.md"].forEach((f) => {
    assert.doesNotMatch(read(f), /[—–]/, f);
    assert.doesNotMatch(read(f), /Object\.hasOwn\(/, f);
  });
});

test("cosmology: Spanish says mil millones for billion, keeps Runge-Kutta, Big Bang and Big Crunch, and uses the Style Kit terms", () => {
  const es = loadCopy().es, all = Object.values(es).join("\n");
  assert.doesNotMatch(all, /\bbillones?\b/i);
  assert.match(all, /mil millones de años/);
  ["factor de escala", "energía oscura", "constante cosmológica", "tamaño de paso", "Runge-Kutta", "Big Bang", "Big Crunch", "ecuación de Friedmann", "parámetro de Hubble", "densidad de radiación", "densidad de materia"]
    .forEach((term) => assert.ok(all.toLowerCase().includes(term.toLowerCase()), term));
  assert.match(fs.readFileSync(path.join(__dirname, "..", "..", "SPANISH_TERMS.md"), "utf8"), /## Cosmology Model \(cosmology-model 1\.0\.2\)/);
});

test("cosmology: the page is wired like the other tools", () => {
  const html = read("index.html"), root = (f) => fs.readFileSync(path.join(__dirname, "..", "..", f), "utf8");
  assert.match(html, /<meta name="zsa-version" content="1\.0\.2">/);
  assert.equal((html.match(/\?v=1\.0\.2/g) || []).length >= 8, true);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/cosmology-model\/\?lang=es"/);
  assert.match(read("README.md"), /^Version: 1\.0\.2$/m);
  assert.match(read("TESTING.md"), /^Version: 1\.0\.2$/m);
  assert.match(root("index.html"), /<a href="cosmology-model\/">Cosmology Model<\/a>/);
  assert.ok(Object.prototype.hasOwnProperty.call(require("../../tools/seo-pages.js"), "cosmology-model"));
  assert.ok(require("../../tools/about-data.js").activities.includes("cosmology-model"));
  assert.match(root("README.md"), /cosmology-model\/ +Cosmology Model, v1\.0\.2/);
  assert.match(html, /id="zsa-cm-back"[^>]*hidden/);
});

test("cosmology: the model uses no clock, no randomness and no storage", () => {
  assert.doesNotMatch(read("model.js"), /Math\.random|Date\.|new Date|localStorage|sessionStorage|fetch\(/);
});
