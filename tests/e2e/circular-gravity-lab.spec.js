"use strict";
// Circular Motion and Gravity Lab in the browser: all five parts start to finish in English and Spanish with
// mistakes, the whirl, the loop (over the top and off the track) and the orbit with motion on, slow motion, the scene
// titles, a new run, the language switch, links, and layout and axe at phone and laptop sizes. Every test fails on
// console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has
// no Mexican Spanish. The readings come from the model for seed 1234: Puck X 150 g, Cart X 400 g, Planet X 9 × 10²⁴ kg.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../circular-gravity-lab/model.js");
const data = require("../../circular-gravity-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/physics-1/unit-2-force-and-translational-dynamics/2-9-circular-motion/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__cgMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.prototype.hasOwnProperty.call(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Whirl a puck on an air table and find|2\\.[69] |6\\.6 |Physics 1$|AP® Physics 1)/.test(text)) window.__cgMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/circular-gravity-lab/" + query);
  await expect(page.locator("#zsa-cg-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__cgMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tr = (es, text) => es ? ES[text] : text;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k] === undefined ? m : values[k]);
// Subscripts are drawn as <sub>, so the page's text has m_h as "mh".
const plain = s => s.replace(/([A-Za-zΔ]+)_([A-Za-zé]+(?:,[a-zé]+)?)/g, "$1$2");
const t = (es, text, values) => plain(fill(tr(es, text), values || {}));
async function check(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
// Each bench ends at once with reduced motion.
async function whirlTrial(page, m, r) {
  await key(page, "hang:" + m).click(); await key(page, "r:" + r).click();
  await key(page, "spin-task").click(); await key(page, "record-whirl").click();
}
async function loopTrial(page, h) {
  await key(page, "h:" + h).click();
  await key(page, "drop-task").click(); await key(page, "record-loop").click();
}
async function orbitTrial(page, r, sat) {
  await key(page, "orbit:" + String(r)).click(); await key(page, "sat:" + sat).click();
  await key(page, "go-task").click(); await key(page, "record-orbit").click();
}

for (const lang of ["en", "es"]) {
  test("all five parts on seed 1234 with mistakes (" + lang + ")", async ({page}) => {
    test.setTimeout(120000);
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.puck, RUN.cart, RUN.planet]).toEqual([150, 400, 9]);
    await expect(page.locator("#zsa-cg-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: record before a whirl, the 100 g, 40 cm whirl twice, the steps, the prediction, then the graph.
    await key(page, "record-whirl").click();
    await expect(page.locator("#zsa-cg-note")).toHaveText(tr(es, "Start the puck first, so the light gate can time it."));
    await key(page, "preset:w").click();
    await key(page, "spin-task").click();
    await expect(page.locator("#zsa-cg-note")).toHaveText(t(es, "The light gate read T = {T} s for one revolution.", {T: "1.55"}));
    await expect(page.locator("#zsa-cg-read-T")).toHaveText(t(es, "Light gate: T = {T} s for one revolution.", {T: "1.55"}));
    await key(page, "record-whirl").click();
    await expect(page.locator("#zsa-cg-note")).toHaveText(t(es, "Trial {n} recorded.", {n: 1}));
    await key(page, "record-whirl").click();
    await expect(page.locator("#zsa-cg-note")).toHaveText(t(es, "That trial is already in the table (trial {n}).", {n: 1}));
    await check(page, "v", "nopi");
    await expect(page.locator("#zsa-cg-fb-v")).toContainText(tr(es, "In one period the puck goes around the whole circle, a distance of 2πr, not r."));
    await check(page, "v", "right");
    await expect(page.locator("#zsa-cg-fb-v")).toContainText("1.62 m/s");
    await expect(key(page, "check-a")).toBeFocused();
    await check(page, "a", "nosq");
    await expect(page.locator("#zsa-cg-fb-a")).toContainText(t(es, "Square the speed: a_c = v² ÷ r."));
    await check(page, "a", "right");
    await expect(page.locator("#zsa-cg-fb-a")).toContainText("6.56 m/s²");
    await check(page, "M", "grams");
    await expect(page.locator("#zsa-cg-fb-M")).toContainText(tr(es, "Change the hanging mass to kilograms first: 100 g = 0.100 kg."));
    await check(page, "M", "right");
    await expect(page.locator("#zsa-cg-fb-M")).toContainText("0.149 kg");
    await check(page, "radius", "double");
    await expect(page.locator("#zsa-cg-fb-radius")).toContainText(t(es, "The puck goes twice as far around, but it also goes faster, since v² = m_h g r ÷ M. T = 2π√(Mr ÷ m_h g) grows with √r."));
    await check(page, "radius", "root");
    for (const m of [50, 150, 200]) await whirlTrial(page, m, 40);
    await expect(page.locator("#zsa-cg-bench table").first().locator("tbody tr")).toHaveCount(4);
    const fw = model.fit([100, 50, 150, 200].map(m => { const s = model.whirl(RUN, m, 40); return [s.a, s.F]; }));
    const SW = model.slopePuck(fw.slope);
    await expect(page.locator("#zsa-cg-plot-note")).toContainText(t(es, "The best-fit line has slope {s}.", {s: model.fix(fw.slope, 3) + " N·s²/m"}));
    await check(page, "puck", "inv");
    await expect(page.locator("#zsa-cg-fb-puck")).toContainText(t(es, "The tension is on the y-axis: m_h g = Ma_c. The slope is M itself, not 1 ÷ M."));
    await check(page, "puck", "right");
    await expect(page.locator("#zsa-cg-fb-puck")).toContainText(SW.right);
    expect(Math.abs(SW.value - 0.15) / 0.15).toBeLessThan(0.03);
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: record before a run, a 70 cm run that leaves the track, the 100 cm run, the steps, the lowest start, the graph.
    await expect(page.locator(".zsa-cg-benchtitle")).toHaveText(tr(es, "Loop bench"));
    await key(page, "record-loop").click();
    await expect(page.locator("#zsa-cg-note")).toHaveText(tr(es, "Let Cart X go first, so the sensors can read the top of the loop."));
    await key(page, "h:70").click();
    await key(page, "drop-task").click();
    await expect(page.locator("#zsa-cg-note")).toHaveText(t(es, "Cart X left the track {a}° before the top of the loop. Nothing reached the sensors.", {a: 27}));
    await expect(page.locator("#zsa-cg-read-top")).toHaveText(t(es, "Cart X left the track {a}° before the top of the loop.", {a: 27}));
    await key(page, "record-loop").click();
    await expect(page.locator("#zsa-cg-note")).toHaveText(tr(es, "Cart X never reached the top, so there is no reading to record. Try a greater height."));
    await key(page, "preset:l").click();
    await key(page, "drop-task").click();
    await expect(page.locator("#zsa-cg-note")).toHaveText(t(es, "At the top the speed gate read {v} m/s and the force sensor read N = {N} N.", {v: "2.80", N: "6.52"}));
    await expect(page.locator("#zsa-cg-read-top")).toHaveText(t(es, "Top of the loop: v = {v} m/s, N = {N} N.", {v: "2.80", N: "6.52"}));
    await key(page, "record-loop").click();
    await check(page, "vtop", "full");
    await expect(page.locator("#zsa-cg-fb-vtop")).toContainText(tr(es, "That is the speed at the bottom, √(2gh). At the top the cart is 2R = 0.600 m above the floor."));
    await check(page, "vtop", "right");
    await expect(page.locator("#zsa-cg-fb-vtop")).toContainText("2.80 m/s");
    await check(page, "mass", "weight");
    await expect(page.locator("#zsa-cg-fb-mass")).toContainText(tr(es, "N is not the weight. At the top N + mg = mv² ÷ R."));
    await check(page, "mass", "right");
    await expect(page.locator("#zsa-cg-fb-mass")).toContainText("0.399 kg");
    await check(page, "lowest", "h60");
    await expect(page.locator("#zsa-cg-fb-lowest")).toContainText(tr(es, "From 60 cm the cart would reach the top of the loop with no speed at all. It needs v² ≥ gR at the top to stay on the track."));
    await check(page, "lowest", "h75");
    for (const h of [80, 110, 120]) await loopTrial(page, h);
    const fl = model.fit([100, 80, 110, 120].map(h => { const s = model.loop(RUN, h); return [s.v2, s.N]; }));
    const SC = model.slopeCart(fl.slope);
    await check(page, "cart", "slope");
    await expect(page.locator("#zsa-cg-fb-cart")).toContainText(tr(es, "The slope is m ÷ R, not m. Multiply it by R = 0.300 m."));
    await check(page, "cart", "right");
    await expect(page.locator("#zsa-cg-fb-cart")).toContainText(SC.right);
    expect(Math.abs(SC.value - 0.4) / 0.4).toBeLessThan(0.03);
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: record before an orbit, the 100 kg satellite at 2.0 × 10⁷ m, the steps, the predictions, then the graph.
    await expect(page.locator(".zsa-cg-benchtitle")).toHaveText(tr(es, "Orbit bench"));
    await key(page, "record-orbit").click();
    await expect(page.locator("#zsa-cg-note")).toHaveText(tr(es, "Put the satellite in orbit first, so the timer can time it."));
    await key(page, "preset:o").click();
    await key(page, "go-task").click();
    await expect(page.locator("#zsa-cg-note")).toHaveText(t(es, "The timer read T = {T} h for one orbit.", {T: "6.38"}));
    await expect(page.locator("#zsa-cg-read-Th")).toHaveText(t(es, "Timer: T = {T} h for one orbit.", {T: "6.38"}));
    await key(page, "record-orbit").click();
    await check(page, "ov", "hours");
    await expect(page.locator("#zsa-cg-fb-ov")).toContainText(tr(es, "The period is in hours. Change it to seconds first: 1 h = 3600 s."));
    await check(page, "ov", "right");
    await expect(page.locator("#zsa-cg-fb-ov")).toContainText("5470 m/s");
    await check(page, "planetM", "r2");
    await expect(page.locator("#zsa-cg-fb-planetM")).toContainText(tr(es, "One r cancels: GMm ÷ r² = mv² ÷ r gives M = v²r ÷ G."));
    await check(page, "planetM", "right");
    await expect(page.locator("#zsa-cg-fb-planetM")).toContainText("8.97 × 10²⁴ kg");
    await check(page, "sat", "longer");
    await expect(page.locator("#zsa-cg-fb-sat")).toContainText(tr(es, "A heavier satellite feels more gravity, but it also needs more force to turn. The mass cancels, so the period is the same."));
    await check(page, "sat", "same");
    await check(page, "kepler", "four");
    await check(page, "kepler", "eight");
    await orbitTrial(page, 2.0, 1000);
    await expect(page.locator("#zsa-cg-read-Th")).toHaveText(t(es, "Timer: T = {T} h for one orbit.", {T: "6.38"}));
    await orbitTrial(page, 1.0, 100);
    await orbitTrial(page, 4.0, 100);
    const pts = [[2.0, 100], [2.0, 1000], [1.0, 100], [4.0, 100]].map(([r, m]) => { const s = model.orbit(RUN, r, m); return [s.r3, s.T2]; });
    const SPl = model.slopePlanet(model.fit(pts).slope);
    await expect(page.locator("#zsa-cg-plot-note")).toContainText(t(es, "{n} points of T² against r³. They lie on one straight line through the origin, whatever the satellite's mass: Kepler's third law.", {n: 4}));
    await check(page, "planet", "nopi");
    await expect(page.locator("#zsa-cg-fb-planet")).toContainText(tr(es, "The slope is 4π² ÷ GM. Keep the 4π²: M = 4π² ÷ (G × slope)."));
    await check(page, "planet", "right");
    await expect(page.locator("#zsa-cg-fb-planet")).toContainText(SPl.right);
    expect(Math.abs(SPl.value - 9e24) / 9e24).toBeLessThan(0.02);
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: four pictures, each with an outward force or another misconception first.
    await expect(page.locator(".zsa-cg-benchtitle")).toHaveText(tr(es, "Force pictures"));
    await check(page, "fA", "outward");
    await expect(page.locator("#zsa-cg-fb-fA")).toContainText(tr(es, "Nothing pushes the puck outward. Once the string breaks there is no force at all, so it keeps the velocity it had, along the tangent."));
    await check(page, "fA", "tangent");
    await key(page, "next-situation").click();
    await expect(page.locator("#zsa-cg-situ-title")).toHaveText(tr(es, "Picture B: the top of the loop"));
    await check(page, "fB", "outward");
    await check(page, "fB", "both");
    await key(page, "next-situation").click();
    await check(page, "fC", "equal");
    await check(page, "fC", "more");
    await key(page, "next-situation").click();
    await check(page, "fD", "none");
    await expect(page.locator("#zsa-cg-fb-fD")).toContainText(tr(es, "The satellite is not weightless: Planet X's gravity pulls on it all the time. That pull is what keeps turning it around the planet."));
    await check(page, "fD", "direction");
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 5: the builder. A wrong reasoning blank first, then all right.
    await expect(page.locator(".zsa-cg-benchtitle")).toHaveText(tr(es, "Your results"));
    const pick = (name, value) => key(page, "zsa-cg-cer-" + name + ":" + value).check();
    await pick("result", "no"); await pick("t1000", "right"); await pick("line", "one");
    await pick("force", "out"); await pick("sides", "both"); await pick("cancel", "cancels"); await pick("only", "planet");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-cg-cer-note")).toHaveText(tr(es, "Gravity is the only force, and it points to the center, so it is the centripetal force. Nothing pushes the satellite outward."));
    await pick("force", "cent");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-cg-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:5")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-cg-datatable");
    await expect(table).toContainText(SW.right);
    await expect(table).toContainText(SC.right);
    await expect(table).toContainText(SPl.right);
    await expect(table).toContainText("circular-gravity-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-cg-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("T = 1.55 s");
    expect(copied).toContain("N = 6.52 N");
    expect(copied).toContain("T = 6.38 h");
    expect(copied).toContain(tr(es, "Circular Motion and Gravity Lab"));
    await finish(page);
  });
}

test("with motion on, the puck whirls, the cart leaves the track from 70 cm, the satellite orbits, and slow motion slows them", async ({page}) => {
  test.setTimeout(90000);
  await open(page, "?seed=1234", true);
  await key(page, "spin").click();
  await expect(key(page, "spin")).toBeDisabled();
  await expect(key(page, "spin")).toHaveText("Moving");
  await expect(page.locator("#zsa-cg-live")).toHaveText("Puck X is moving. Watch the arrows: the velocity is along the circle, the net force points to the center.");
  await expect(page.locator("#zsa-cg-read-T")).toHaveText("Light gate: T = 1.55 s for one revolution.", {timeout: 15000});
  await expect(key(page, "spin")).toBeEnabled({timeout: 15000});
  await expect(page.locator(".zsa-cg-scene title")).toContainText("The light gate read T = 1.55 s.");
  // Slow motion: the same whirl takes several times longer.
  await key(page, "slow").click();
  await expect(key(page, "slow")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-cg-live")).toHaveText("Slow motion is on: whirls, loop runs and orbits play at one fifth of their speed.");
  const t0 = Date.now();
  await key(page, "spin").click();
  await expect(page.locator("#zsa-cg-note")).toHaveText("The light gate read T = 1.55 s for one revolution.", {timeout: 40000});
  expect(Date.now() - t0).toBeGreaterThan(3000);
  await key(page, "slow").click();
  await key(page, "part:2").click();
  await key(page, "h:70").click();
  await key(page, "drop").click();
  await expect(key(page, "drop")).toHaveText("Rolling");
  await expect(page.locator("#zsa-cg-note")).toHaveText("Cart X left the track 27° before the top of the loop. Nothing reached the sensors.", {timeout: 20000});
  await expect(key(page, "drop")).toBeEnabled({timeout: 20000});
  await expect(page.locator(".zsa-cg-scene")).toContainText("Left the track");
  await key(page, "h:100").click();
  await key(page, "drop").click();
  await expect(page.locator("#zsa-cg-read-top")).toHaveText("Top of the loop: v = 2.80 m/s, N = 6.52 N.", {timeout: 20000});
  await key(page, "part:3").click();
  await key(page, "go").click();
  await expect(key(page, "go")).toHaveText("Orbiting");
  const lcd = page.locator(".zsa-cg-lcd").first();
  await expect.poll(async () => Number((await lcd.textContent()).split(" ")[0]), {timeout: 5000}).toBeGreaterThan(0.1);
  await expect(page.locator("#zsa-cg-read-Th")).toHaveText("Timer: T = 6.38 h for one orbit.", {timeout: 20000});
  await expect(key(page, "go")).toBeEnabled({timeout: 20000});
  await finish(page);
});

test("the scene titles describe the whirl, the loop, the orbit and a force picture", async ({page}) => {
  await open(page, "?seed=1234");
  const title = page.locator(".zsa-cg-scene title");
  await expect(title).toHaveText("Puck X glides around a circle of radius 40 cm on an air table. Its string runs through a hole in the middle of the table to a 100 g hanging mass. A light gate at the front of the circle times one revolution.");
  await key(page, "hang:250").click();
  await expect(key(page, "hang:250")).toBeFocused();
  await expect(page.locator("#zsa-cg-read-set")).toHaveText("Hanging mass: mh = 250 g. Radius: r = 40 cm.");
  await key(page, "part:2").click();
  await key(page, "h:60").click();
  await expect(title).toHaveText("Cart X is let go from rest 60 cm above the floor on a smooth ramp that leads into a vertical loop of radius 30 cm. A speed gate and a force sensor sit at the top of the loop.");
  await key(page, "drop").click();
  await expect(title).toContainText("Cart X left the track 48° before the top of the loop.");
  await key(page, "part:3").click();
  await key(page, "sat:1000").click();
  await key(page, "orbit:4").click();
  await expect(title).toHaveText("A 1000 kg satellite circles Planet X at an orbit radius of 4.0 × 10⁷ m. A time-lapse timer times one orbit.");
  await key(page, "go").click();
  await expect(title).toContainText("The timer read T = 18.0 h.");
  await key(page, "part:4").click();
  await expect(page.locator("#zsa-cg-situ-title")).toHaveText("Picture A: the string breaks");
  await key(page, "situation:C").click();
  await expect(key(page, "situation:C")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-cg-live")).toHaveText("Picture C: the bottom of the loop");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the trials", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  const run = model.generate(seed);
  await key(page, "part:3").click();
  await key(page, "go-task").click();
  await key(page, "record-orbit").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-cg-task-title")).toHaveText(ES["Orbit"]);
  await expect(page.locator("#zsa-cg-bench table").first().locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("#zsa-cg-bench table").first()).toContainText(model.fix(model.orbit(run, 2.0, 100).Th, 3));
  await expect(page.locator("#zsa-cg-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-cg-live")).toHaveText(ES["New run. Puck X, Cart X and Planet X are new, and your trials and answers are cleared."]);
  await expect(page.locator("#zsa-cg-bench table").first()).toContainText(ES["No trials yet."]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-cg-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/6-6-motion-of-orbiting-satellites/"));
  await expect(page.locator("#zsa-cg-back")).toHaveAttribute("href", /6-6-motion-of-orbiting-satellites/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-cg-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      test.setTimeout(90000);
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      // Enough work that every part shows its questions.
      await key(page, "spin-task").click(); await key(page, "record-whirl").click();
      for (const n of [1, 2, 3, 4, 5]) {
        await key(page, "part:" + n).click();
        if (n === 2) { await key(page, "drop-task").click(); await key(page, "record-loop").click(); }
        if (n === 3) { await key(page, "go-task").click(); await key(page, "record-orbit").click(); }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-cg button, .zsa-cg-choice, .zsa-cg-chip, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
