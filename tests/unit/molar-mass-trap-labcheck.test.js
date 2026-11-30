// The Molar Mass Trap Lab check (molar-mass-trap-lab/labcheck.js): every value, resolved from the lab's model and
// checked against a cap volume and the stopwatch rule worked here; the question data in English and Mexican Spanish;
// the MMLC registry entry (extended id 42) and every first-try pattern through the teacher checker; and the lab's
// zsa-mmt:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../molar-mass-trap-lab/model.js");
const data = require("../../molar-mass-trap-lab/data.js");
const lc = require("../../molar-mass-trap-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("molar-mass-trap-lab/lab.js"), html = read("molar-mass-trap-lab/index.html"), adapter = read("molar-mass-trap-lab/labcheck.js");
const shot = read("molar-mass-trap-lab/shot.js"), mixing = read("molar-mass-trap-lab/mixing.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const fill = (s, values) => s.replace(/\{(\w+)\}/g, (m, k) => values[k] === undefined ? m : values[k]);
// The lab's own readout formats and Read layers wording (lab.js, shot.js and mixing.js), rebuilt here for Node.
function api(text) {
  const t = (key, values) => fill(text(key), values || {});
  const one = {blue: "One uniform blue-tinted layer.", red: "One uniform red-tinted layer.", clear: "One uniform clear layer."};
  const bands = ([lower, upper]) => {
    if (!upper) return t(one[lower.tint]);
    const template = upper.ml < lower.ml ? "A smaller {upper} band above a {lower} band." :
      upper.ml > lower.ml ? "A {upper} band above a smaller {lower} band." : "A {upper} band above a {lower} band.";
    return t(template, {upper: t(upper.tint), lower: t(lower.tint)});
  };
  const portions = pair => pair.map(code => ({code, ml: M.mixing.portionMl[code]}));
  return {
    model: M,
    format: {edge: mm => String(mm).replace("-", "−"), height: mm => mm.toFixed(1),
      stopwatch: ms => (ms < M.shot.fastFallThresholdS * 1000 ? "<0.5" : (ms / 1000).toFixed(2)) + " s"},
    layers(pair, stage) {
      if (stage === "settled") return bands(M.mixSettledBands({aliquots: portions(pair)}));
      if (stage === "invert-ready") {
        const b = M.mixPouredBands(portions(pair));
        return t("Before inversion, a {upper} band sits above a {lower} band.", {upper: t(b[1].tint), lower: t(b[0].tint)});
      }
      return t("Streaks are visible in the tube. Read the settled layers after five inversions and 60 s upright.");
    },
    bands
  };
}
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), api(text || en), text || en);
const labels = (id, text) => Object.fromEntries(resolved(id, text).choices.map(c => [c[0], c[1]]));

test("MMLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("diameter"), {right: "10 mm", radius: "5 mm", unaligned: "19 mm", height: "3.3 mm"});
  assert.deepEqual(labels("spread"), {right: "0.8 mm", double: "1.6 mm", water: "3.3 mm", diameter: "22 mm"});
  assert.deepEqual(labels("race"), {right: "G Glycerin: 6.40 s", heaviest: "M Mineral oil: 2.25 s", alcohol: "O 1-octanol: 0.98 s", fastest: "W Water: <0.5 s"});
  assert.deepEqual(labels("mix"), {right: "One uniform blue-tinted layer.", before: "Before inversion, a blue band sits above a clear band.",
    early: "Streaks are visible in the tube. Read the settled layers after five inversions and 60 s upright.", apart: "A blue band above a clear band."});
  assert.deepEqual(labels("layers"), {right: "A smaller clear band above a blue band.", oneLayer: "One uniform blue-tinted layer.",
    sink: "A blue band above a smaller clear band.", equal: "A clear band above a blue band."});
  assert.deepEqual(labels("race", es), {right: "G Glicerina: 6.40 s", heaviest: "M Aceite mineral: 2.25 s", alcohol: "O 1-octanol: 0.98 s", fastest: "W Agua: <0.5 s"});
  assert.equal(labels("layers", es).right, "Una franja transparente más pequeña sobre una franja azul.");
  assert.equal(labels("mix", es).right, "Una sola capa de color azul uniforme.");
  assert.equal(resolved("diameter").explanation, "With zero on the left edge, the right edge reads 10 mm, so the water puddle is 10 mm across and about 3.3 mm tall. Water molecules are small, but each one forms hydrogen bonds with its neighbors. This strong cohesion pulls the water into a tall bead on the wax.");
  assert.equal(resolved("spread").feedback.water, "About 3.3 mm is the height of the water bead. Read the height of the mineral oil puddle in box M.");
  assert.match(resolved("race").explanation, /^The Stopwatch reads 6\.40 s in glycerin, 2\.25 s in mineral oil, 0\.98 s in 1-octanol and <0\.5 s in water\. /);
});

// Worked here, not with the model: a spherical cap of 3 drops of 0.05 mL whose contact circle is the settled
// diameter has volume pi h (3a² + h²) / 6. The Stopwatch reads less than 0.5 s for a faster fall.
test("the right answers agree with a cap volume and the stopwatch rule worked here", () => {
  const volume = 3 * 0.05 * 1000;
  const height = d => { let lo = 0, hi = d; for (let i = 0; i < 100; i++) { const h = (lo + hi) / 2; if (Math.PI * h * (3 * (d / 2) ** 2 + h * h) / 6 < volume) lo = h; else hi = h; } return lo; };
  assert.equal(labels("diameter").right, M.wax.diameterMm.W + " mm");
  assert.equal(labels("diameter").radius, M.wax.diameterMm.W / 2 + " mm");
  assert.equal(labels("diameter").unaligned, (M.wax.diameterMm.W / 2 - M.ruler.startMm) + " mm");
  assert.equal(labels("diameter").height, height(M.wax.diameterMm.W).toFixed(1) + " mm");
  assert.equal(labels("spread").right, height(M.wax.diameterMm.M).toFixed(1) + " mm");
  assert.equal(labels("spread").double, (2 * height(M.wax.diameterMm.M)).toFixed(1) + " mm");
  assert.equal(labels("spread").diameter, M.wax.diameterMm.M + " mm");
  // Water beads up taller than mineral oil, which spreads wider: the trap the questions test.
  assert.ok(height(M.wax.diameterMm.W) > 3 * height(M.wax.diameterMm.M));
  // The slowest fall is glycerin's, and mineral oil, the heaviest molecule, is not the slowest.
  const times = M.shot.travelMs, order = Object.keys(times).sort((a, b) => times[b] - times[a]);
  assert.deepEqual(order, ["G", "M", "O", "W"]);
  assert.ok(times.W < 500, "water reads less than 0.5 s");
  assert.deepEqual(q("race").liquids, {heaviest: "M", alcohol: "O"});
  // The pairs: water and glycerin form one layer, water and 1-octanol two, with 1-octanol (less dense, 0.5 mL) on top.
  assert.equal(M.formsOneLayer("W", "G"), true);
  assert.equal(M.formsOneLayer("W", "O"), false);
  assert.ok(M.mixing.densityGmL.O < M.mixing.densityGmL.W);
  assert.deepEqual(M.mixing.portionMl, {W: 1, G: 1, O: 0.5, M: 1});
  assert.deepEqual(q("mix").pair, ["W", "G"]); assert.deepEqual(q("layers").pair, ["W", "O"]);
  // Every setup names a real station and liquid or tube.
  for (const x of check.questions) {
    assert.ok(["wax", "shot", "mixing"].includes(x.setup.station), x.id);
    if (x.setup.station === "mixing") assert.ok(x.setup.tube >= 1 && x.setup.tube <= M.mixing.tubeCount, x.id);
    else assert.ok(Object.hasOwn(M.liquids, x.setup.liquid), x.id);
  }
});

test("MMLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["diameter", "spread", "race", "mix", "layers"]);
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
  // The numbers differ too, so no wrong choice is the right answer printed another way.
  for (const id of ["diameter", "spread"]) {
    const nums = resolved(id).choices.map(c => Number(c[1].replace(" mm", "")));
    assert.equal(new Set(nums).size, 4, id + " numbers");
  }
  assert.equal(new Set(resolved("race").choices.map(c => c[1].split(": ")[1])).size, 4, "race readings");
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
  // The shared Lab check labels, word for word as in the other lab checks.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // The questions use the lab's own Spanish button and readout names.
  const questions = check.questions.map(x => es(x.question)).join(" ");
  for (const english of ["Add a drop", "Read edges", "Tilt tube", "Turn upright", "Dispense liquid", "Add stopper", "Gently invert", "Advance to 60 s", "Read layers"]) {
    assert.ok(questions.includes(ES[english]), english);
  }
  assert.ok(questions.includes("Tiempo de reposo") && questions.includes("Cronómetro"));
  for (const term of ["puentes de hidrógeno", "fuerzas de dispersión de London", "Lo semejante disuelve a lo semejante", "no polar"]) {
    assert.ok(check.questions.some(x => es(x.explanation).includes(term)), term);
  }
});

test("the MMLC entry is extended id 42 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("MMLC");
  assert.equal(spec.id, 42); assert.equal(spec.slug, "molar-mass-trap-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Molar Mass Trap Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("molar-mass-trap-lab").prefix, "MMLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.3.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "MMLC", version, day: 333, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^MMLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "MMLC"); assert.equal(d.activity.name, "Molar Mass Trap Lab");
      assert.equal(d.activity.id, 42);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.3"); assert.equal(d.date, "2026-11-30");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
});

test("MMLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "MMLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("MMLC") !== 0 && "MMLC".indexOf(p) !== 0, p);
  // Codes made before MMLC was registered read the same.
  [["MLC-0378-SG02-2F0H-P11", 22], ["ISLC-0378-SG02-2F0H-090C-A", 41], ["CALC-0378-SG02-2F11-MQG", 20]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, readout formats and a setup that only selects the station", () => {
  assert.equal((lab.match(/addEventListener\("zsa-mmt:request-lab"/g) || []).length, 1);
  const setup = lab.slice(lab.indexOf("  function labSetup(s) {"), lab.indexOf('  root.addEventListener("zsa-mmt:request-lab"'));
  assert.match(setup, /state = model\.createState\(\);/);
  assert.match(setup, /mixingStation\.reset\(\);/);
  assert.match(setup, /showIntro\(false\);/);
  assert.doesNotMatch(setup, /dispense|operateShot|pourMixAliquot|stopperMixTube|invertMixTube|advanceMixTime|edgeReading|click|focus/, "setup does not run the lab or answer anything");
  // Read edges and the Stopwatch print with the same formats the check gets.
  assert.match(lab, /sample\.edgeReading = \{left: formatEdge\(left\), right: formatEdge\(right\), height: formatHeight\(geometry\.heightMm\)\};/);
  assert.match(lab, /format: \{edge: formatEdge, height: formatHeight, stopwatch: \(ms\) => shotStation\.reading\(ms\) \+ " s"\}/);
  assert.match(shot, /reading: \(elapsedMs\) => readingText\(\{startedAt: 0\}, elapsedMs\)/);
  assert.match(mixing, /describe: describeObservation, describeBands/);
  // A language switch tells the check to rebuild.
  assert.match(lab, /i18n\.onChange = \(\) => \{[\s\S]*?root\.dispatchEvent\(new CustomEvent\("zsa-mmt:language"\)\);\n  \};/);
  assert.ok(lab.indexOf("zsa-mmt:request-lab") < lab.lastIndexOf("renderBench();"));
  assert.match(adapter, /activity: "MMLC"/);
  assert.match(adapter, /new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.match(adapter, /root\.addEventListener\("zsa-mmt:language", build\)/);
  assert.doesNotMatch(adapter, /6\.40|2\.25|0\.98|"10 mm"|3\.3|0\.8|Glycerin|uniform|innerHTML|Math\.random/, "no answer written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.3\.0" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["model.js", "data.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.3\.0">/);
  assert.equal((html.match(/id="zsa-mmt-check"/g) || []).length, 1);
  assert.match(html, /    <\/section>\n  <\/div>\n  <div class="labcheck-mount" id="zsa-mmt-check"><\/div>\n\n  <details class="zsa-mmt-model">/);
  // Nothing else in the lab or its stylesheet uses the mount's name or the new events.
  for (const file of ["lab.css", "lab.js", "shot.js", "mixing.js", "model.js"]) assert.doesNotMatch(read("molar-mass-trap-lab/" + file), /zsa-mmt-check/, file);
  assert.doesNotMatch(html, /\?v=1\.2\.2/);
  assert.match(read("molar-mass-trap-lab/README.md"), /Only the Lab check issues a completion code\./);
});
