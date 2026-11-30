// The Gas Laws Sandbox Lab check (gas-laws/labcheck.js): every number, resolved from the lab's model (model.js) and
// checked against PV = nRT worked here; the question data in English and Mexican Spanish; the GALC registry entry (id
// 34, an extended id) and every first-try pattern through the teacher checker; and the lab's zsa-gs:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../gas-laws/model.js");
const data = require("../../gas-laws/data.js");
const lc = require("../../gas-laws/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const activity = read("gas-laws/activity.js"), html = read("gas-laws/index.html"), adapter = read("gas-laws/labcheck.js");
const check = data.check, ES = data.checkEs, LAB_ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's readout format (activity.js fmt): 3 significant figures.
const FORMAT = {sig3: v => Number(v).toPrecision(3)};
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, FORMAT, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("GALC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("boyle"), {right: "5.60 L", mult: "89.7 L", sub: "18.4 L", same: "22.4 L"});
  assert.deepEqual(labels("kelvin"), {right: "30.6 L", celsius: "8.21 L", same: "22.4 L", inverse: "16.4 L"});
  assert.deepEqual(labels("gaylussac"), {right: "1.50 atm", inverse: "0.666 atm", same: "1.00 atm", volume: "22.4 atm"});
  assert.deepEqual(labels("avogadro"), {right: "56.0 L", inverse: "8.97 L", same: "22.4 L", add: "24.9 L"});
  assert.deepEqual(labels("combined"), {right: "16.8 L", same: "11.2 L", inverse: "7.46 L", onebar: "33.7 L"});
  assert.equal(resolved("boyle").question, "Type 4 in the Pressure P box and press Enter. What does the V readout show, in L?");
  assert.equal(resolved("boyle").explanation, "T and n are locked, so P times V stays constant at 22.4 L·atm. With P = 4.00 atm, V = 22.4 / 4.00 = 5.60 L, the starting volume divided by 4.");
  assert.equal(resolved("kelvin").question, "The gas is heated to 100 °C. Type that temperature in kelvin, rounded to a whole number, in the Temperature T box and press Enter. What does the V readout show?");
  assert.equal(resolved("kelvin").explanation, "100 °C is 100 + 273 = 373 K. V/T stays constant, so V = 22.4 L × 373 K / 273 K = 30.6 L. The volume grows in proportion to the kelvin temperature, not the Celsius temperature.");
  assert.equal(resolved("gaylussac").feedback.inverse, "That is the upside-down ratio, 273 / 410. Heating a gas in a rigid container raises its pressure, so P goes up, not down.");
  assert.equal(resolved("gaylussac").explanation, "V and n are locked, so P/T stays constant. P = 1.00 atm × 410 K / 273 K = 1.50 atm. Hotter particles hit the walls more often and harder. V stays 22.4 L.");
  assert.equal(resolved("avogadro").feedback.add, "That adds 2.5 to the volume. V is proportional to n, so multiply by 2.5. At the start, 1.00 mol takes up 22.4 L.");
  assert.equal(resolved("avogadro").explanation, "P and T are locked, so V/n stays constant. 1.00 mol takes up 22.4 L, so 2.50 mol takes up 22.4 L × 2.5 = 56.0 L.");
  assert.equal(resolved("combined").explanation, "P is locked at 2.00 atm and n at 1.00 mol. V/T stays constant, so V = 11.2 L × 410 K / 273 K = 16.8 L. At 1 atm the same gas would need 33.7 L, twice as much.");
});

// PV = nRT worked here, not with the model, and the law each setup chooses: the typed value is one free variable and
// the readout asked for is the other, as in activity.js MODES. Every setup and typed value is inside the lab's limits.
test("the right answers agree with PV = nRT worked here, and each step is a legal move in its law", () => {
  const R = 0.0821, f = v => Number(v).toPrecision(3);
  assert.equal(M.R, R); assert.equal(M.STANDARD.T, 273); assert.equal(M.STANDARD.V, R * 273);
  assert.match(activity, /const MODES=\{boyle:\{free:\['V','P'\],locked:\['T','n'\].*charles:\{free:\['T','V'\],locked:\['P','n'\].*gay:\{free:\['T','P'\],locked:\['V','n'\].*avogadro:\{free:\['n','V'\],locked:\['P','T'\]/);
  assert.match(activity, /const LIMITS=\{P:\[0\.1,10\],V:\[2,80\],T:\[1,1200\],n:\[0\.1,4\]\};/);
  const FREE = {boyle: ["V", "P"], charles: ["T", "V"], gay: ["T", "P"], avogadro: ["n", "V"]};
  const LIMITS = {P: [0.1, 10], V: [2, 80], T: [1, 1200], n: [0.1, 4]};
  const work = {
    boyle: () => 1 * R * 273 / 4,              // V = nRT/P at 4 atm
    kelvin: () => 1 * R * (100 + 273) / 1,     // 100 °C = 373 K
    gaylussac: () => 1 * 410 / 273,            // P/T constant from 1 atm at 273 K
    avogadro: () => 2.5 * R * 273 / 1,
    combined: () => 1 * R * 410 / 2            // 2 atm, 410 K
  };
  for (const x of check.questions) {
    assert.equal(labels(x.id).right.split(" ")[0], f(work[x.id]()), x.id);
    const s = x.setup, typed = lc.typed(x.step);
    assert.deepEqual(FREE[s.law].slice().sort(), [x.step.key, x.read].sort(), x.id + ": the step and the readout are the two free variables");
    const start = {P: s.P, T: s.T, n: s.n}; start.V = s.n * R * s.T / s.P;
    const after = Object.assign({}, start, {[x.step.key]: typed});
    after[x.read] = x.read === "V" ? after.n * R * after.T / after.P : after.n * R * after.T / after.V;
    for (const k of ["P", "V", "T", "n"]) {
      assert.ok(start[k] >= LIMITS[k][0] && start[k] <= LIMITS[k][1], x.id + " start " + k);
      assert.ok(after[k] >= LIMITS[k][0] && after[k] <= LIMITS[k][1], x.id + " after " + k);
    }
    assert.equal(labels(x.id).right.split(" ")[0], f(after[x.read]), x.id);
  }
  assert.equal(lc.typed(q("kelvin").step), 373);
  assert.equal(lc.KELVIN, 273);
});

test("GALC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["boyle", "kelvin", "gaylussac", "avogadro", "combined"]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text), name = x.id + (text === es ? " es" : "");
      assert.equal(r.choices.length, 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, name + " values");
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, name + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], name + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[\u2013\u2014]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " uses decimal points");
    }
  }
  // The four numbers differ too, so no wrong choice is the right answer printed another way.
  for (const x of check.questions) {
    const nums = resolved(x.id).choices.map(c => Number(c[1].split(" ")[0]));
    assert.equal(new Set(nums).size, 4, x.id + " numbers");
  }
  // Every choice value across the whole check, as id/value, is different.
  assert.equal(new Set(check.questions.flatMap(x => x.choices.map(c => x.id + "/" + c[0]))).size, 20);
});

test("Spanish has every Lab check string, with the same {slots}, the lab's own words and no usted", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]));
  const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.notEqual(ES[s], s, s);
    assert.equal(slots(ES[s]), slots(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
    assert.doesNotMatch(ES[s], /\d,\d|[\u2013\u2014]/, s);
  }
  // No Spanish entry is left over from a string the check no longer uses.
  for (const s of Object.keys(ES)) assert.ok(strings.includes(s), "unused Spanish: " + s);
  // The shared Lab check labels, word for word as in the other lab checks.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // The questions use the lab's own Spanish names for the boxes, the laws and the locked variables.
  for (const [k, box] of [["P", "boyle"], ["T", "kelvin"], ["T", "gaylussac"], ["n", "avogadro"], ["T", "combined"]])
    assert.ok(es(q(box).question).includes("la casilla " + LAB_ES.names[k] + " " + k + " "), box);
  for (const [law, id] of [["boyle", "boyle"], ["charles", "kelvin"], ["gay", "gaylussac"], ["avogadro", "avogadro"]])
    assert.ok(es(q(id).title).startsWith(LAB_ES.lawNames[law]), id);
  assert.match(LAB_ES.explain.boyle, /se mantienen fijos/);
  assert.match(es(q("boyle").feedback.same), /T y n se mantienen fijos/);
  assert.match(LAB_ES.rounding, /Las lecturas/);
  assert.match(es(q("boyle").question), /la lectura de V/);
  // The English uses the lab's own box names too.
  for (const [k, id] of [["P", "boyle"], ["T", "kelvin"], ["n", "avogadro"]]) assert.ok(q(id).question.includes("the " + data.copy.en.names[k] + " " + k + " box"), id);
});

test("the GALC entry is id 34 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("GALC");
  assert.equal(spec.id, 34); assert.equal(spec.slug, "gas-laws"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Gas Laws Sandbox"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("gas-laws").prefix, "GALC");
  assert.equal(codes.activity("gas-lab").prefix, "GAS", "the Gas Laws and KMT Lab keeps its own entries");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.2.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "GALC", version, day: 333, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^GALC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "GALC"); assert.equal(d.activity.name, "Gas Laws Sandbox");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-30");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 2 wrong first, then Show me), November 30, 2026.
  const all = {boyle: 1, kelvin: 1, gaylussac: 1, avogadro: 1, combined: 1};
  assert.equal(codes.encode({activity: "gas-laws", version, day: 333, items: 5, totals: all,
    results: Object.assign({}, all, {kelvin: 0}), show: 1, hints: 0}), "GALC-03EV-SG02-2K8H-020S-Z");
});

test("GALC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]))
    .filter(p => p !== "GALC");
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "GALC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "GALC" && p.indexOf("GALC") !== 0 && "GALC".indexOf(p) !== 0, p);
  // Codes made before GALC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("one model: activity.js uses model.js, and nothing random touches a readout", () => {
  assert.doesNotMatch(activity, /const R=|STANDARD=\{|function solve\(/, "the model is not copied into activity.js");
  assert.match(activity, /root\.dispatchEvent\(new CustomEvent\("gas-laws-model", \{detail:\{receive:value=>\{MODEL=value;\}\}\}\)\);\nconst \{R,STANDARD,solve\}=MODEL;/);
  // Math.random is used only in syncDots, for where the decorative particles start and which way they move.
  const randoms = activity.match(/Math\.random\(\)/g) || [];
  assert.equal(randoms.length, 3);
  const sync = activity.slice(activity.indexOf("function syncDots(){"), activity.indexOf("function advance("));
  assert.equal((sync.match(/Math\.random\(\)/g) || []).length, 3);
  assert.doesNotMatch(read("gas-laws/model.js") + adapter, /Math\.random|Date\.now|performance/);
  // syncDots reads the amount of gas and changes only the dots.
  assert.doesNotMatch(sync, /state(\.\w+)?\s*=[^=]|\bmode\s*=/);
});

test("the lab hands the check its model, format and a setup that only chooses the law and the starting state", () => {
  assert.equal((activity.match(/addEventListener\('zsa-gs:request-lab'/g) || []).length, 1);
  assert.match(activity, /root\.addEventListener\('zsa-gs:request-lab',e=>e\.detail\.receive\(\{\n model:MODEL,/);
  assert.match(activity, /format:\{sig3:fmt\}/);
  assert.match(activity, /fmt=v=>Number\(v\)\.toPrecision\(3\)/);
  // The readouts print with the same format.
  assert.match(activity, /<dd>\$\{fmt\(state\[k\]\)\}<\/dd>/);
  const setup = activity.slice(activity.indexOf(" setup(s){"), activity.indexOf(" format:{"));
  assert.match(setup, /mode=s\.law;\$\('law'\)\.value=mode;const st=\{P:s\.P,T:s\.T,n:s\.n\};st\.V=solve\(st,'V'\);state=st;/);
  assert.doesNotMatch(setup, /paused|dots|change\(|number-|focus|click/, "setup does not type a value, pause or touch the particles");
  // The hook is registered before the first render, and a language switch tells the check to rebuild.
  assert.ok(activity.indexOf("zsa-gs:request-lab") < activity.lastIndexOf("render();requestAnimationFrame(frame);"));
  assert.match(activity, /render\(\);root\.dispatchEvent\(new CustomEvent\('zsa-gs:language'\)\);\};/);
  assert.match(adapter, /activity: "GALC"/);
  assert.match(adapter, /var open = new URLSearchParams\(location\.search\)\.get\("check"\) === "1";/);
  assert.match(adapter, /root\.addEventListener\("zsa-gs:language"/);
  assert.doesNotMatch(adapter, /5\.60|30\.6|1\.50|56\.0|16\.8|0\.0821|22\.4|innerHTML/, "no answer or model constant written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.2\.0" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "model.js", "activity.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("model.js") && at("model.js") < at("activity.js") && at("activity.js") < at("../shared/zsa-codes.js") &&
    at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.2\.0">/);
  assert.equal((html.match(/id="zsa-gs-check"/g) || []).length, 1);
  assert.match(html, /<\/section><\/div>\n<div id="zsa-gs-check"><\/div>\n<p class="sr" id="status"/);
  assert.equal((html.match(/id="reset"/g) || []).length, 1);
  assert.doesNotMatch(html + activity, /zsa-gs-(?!check)/);
  assert.match(read("gas-laws/README.md"), /Only the Lab check issues a completion code\./);
  // The page has no zsa-base.css, so its stylesheet gives the mount the shared Lab check colors.
  assert.match(read("gas-laws/activity.css"), /#zsa-gs-check \{ --zsa-navy:#0b2a5b;/);
});
