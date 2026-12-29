"use strict";
// Torque and Rotation Lab in the browser: all four parts start to finish in English and Spanish with mistakes, the
// falling mass, the turning rotor and the race with motion on, the scene titles, a new run, the language switch, links,
// and layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP
// violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. Mass X, the stick and the
// readings come from the model for seed 1234: Mass X is 60 g, the stick 140 g and Object X a hoop.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../torque-rotation-lab/model.js");
const data = require("../../torque-rotation-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/physics-1/unit-5-torque-and-rotational-dynamics/5-5-rotational-equilibrium-and-newtons-first-law-in-rotational-form/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__tqMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Balance a meter stick|5\\.[456] |6\\.5 Rolling$|Physics 1$|AP® Physics 1)/.test(text)) window.__tqMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/torque-rotation-lab/" + query);
  await expect(page.locator("#zsa-tq-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__tqMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tr = (es, text) => es ? ES[text] : text;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k] === undefined ? m : values[k]);
const t = (es, text, values) => fill(tr(es, text), values || {});
async function check(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
async function press(page, k, n) { for (let i = 0; i < (n || 1); i++) await key(page, k).click(); }
// Set the rotor, release the mass (it lands at once with reduced motion) and record the trial.
async function spinTrial(page, m) {
  await key(page, "m:" + m).click();
  await key(page, "release-task").click();
  await key(page, "record-spin").click();
}
// Set the ramp height, run the race (it finishes at once with reduced motion) and record the speeds.
async function rampTrial(page, h) {
  await key(page, "h:" + h).click();
  await key(page, "race-task").click();
  await key(page, "record-ramp").click();
}
// Level both setups of the balance: A at the 68 cm mark (from 60) and B at the 16 cm mark (from 25).
async function levelA(page) { await press(page, "right5"); await press(page, "right1", 3); }
async function levelB(page) { await press(page, "left5"); await press(page, "left1", 4); }

for (const lang of ["en", "es"]) {
  test("all four parts start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.x, RUN.stick, RUN.objx, model.balanceA(RUN.x), model.balanceB(RUN.stick)]).toEqual([60, 140, "hoop", 68, 16]);
    await expect(page.locator("#zsa-tq-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: record before the stick is level, then level setup A, record it twice and answer.
    await expect(page.locator("#zsa-tq-read-tilt")).toHaveText(tr(es, "The left end is down."));
    await key(page, "record").click();
    await expect(page.locator("#zsa-tq-note")).toHaveText(tr(es, "The stick is not level yet. Move the mass until the bubble sits in the middle."));
    await press(page, "right5"); await press(page, "right1", 4);
    await expect(page.locator("#zsa-tq-read-tilt")).toHaveText(tr(es, "The right end is down."));
    await press(page, "left1");
    await expect(page.locator("#zsa-tq-read-mark")).toHaveText(t(es, "Pivot at the {pivot} cm mark. The {m} g mass hangs at the {p} cm mark.", {pivot: 50, m: 100, p: 68}));
    await expect(page.locator("#zsa-tq-read-tilt")).toHaveText(tr(es, "The stick is level."));
    await key(page, "record").click();
    await expect(page.locator("#zsa-tq-note")).toHaveText(t(es, "Balance recorded: the {m} g mass at the {p} cm mark.", {m: 100, p: 68}));
    await key(page, "record").click();
    await expect(page.locator("#zsa-tq-note")).toHaveText(tr(es, "That balance is already in the table."));
    await check(page, "massx", "flip");
    await expect(page.locator("#zsa-tq-fb-massx")).toContainText(t(es, "Each mass goes with its own distance from the pivot: (100 g)({d} cm) = X(30 cm). The mass nearer the pivot is the heavier one.", {d: 18}));
    await check(page, "massx", "right");
    await expect(page.locator("#zsa-tq-fb-massx")).toContainText(t(es, "Right. Level means the torques balance: (100 g)({d} cm) = X(30 cm), so X = {value}.", {d: 18, value: "60 g"}));
    await expect(key(page, "check-tx")).toBeFocused();
    await check(page, "tx", "nog");
    await expect(page.locator("#zsa-tq-fb-tx")).toContainText(tr(es, "Torque comes from a force. The force is the weight, mg: multiply by g = 9.8 m/s² too."));
    await check(page, "tx", "right");
    await expect(page.locator("#zsa-tq-fb-tx")).toContainText("0.176 N·m");
    await check(page, "why", "light");
    await check(page, "why", "right");
    await expect(key(page, "setup:B")).toBeFocused();
    // Setup B: the stick's own mass.
    await key(page, "preset:b").click();
    await expect(key(page, "setup:B")).toHaveAttribute("aria-pressed", "true");
    await levelB(page);
    await expect(page.locator("#zsa-tq-read-tilt")).toHaveText(tr(es, "The stick is level."));
    await key(page, "record").click();
    await expect(page.locator("#zsa-tq-note")).toHaveText(t(es, "Balance recorded: the {m} g mass at the {p} cm mark.", {m: 200, p: 16}));
    await check(page, "stick", "end");
    await expect(page.locator("#zsa-tq-fb-stick")).toContainText(tr(es, "The weight acts at the 50 cm mark, and the lever arm is measured from the pivot at 30 cm: 50 − 30 = 20 cm."));
    await check(page, "stick", "right");
    await expect(page.locator("#zsa-tq-fb-stick")).toContainText(t(es, "Right. The stick's weight acts at its center, 20 cm from the pivot: (200 g)({d} cm) = M(20 cm), so M = {value}.", {d: 14, value: "140 g"}));
    const balances = page.locator("#zsa-tq-bench table").first();
    await expect(balances.locator("tbody tr")).toHaveCount(2);
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: record before a release, the 60 g, 15 cm trial twice, the three steps, the prediction, then the graph.
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await key(page, "record-spin").click();
    await expect(page.locator("#zsa-tq-note")).toHaveText(tr(es, "Release the mass first, so the timer can time the fall."));
    await key(page, "preset:s").click();
    await key(page, "release-task").click();
    await expect(page.locator("#zsa-tq-note")).toHaveText(t(es, "The mass fell 0.500 m in t = {t} s.", {t: "3.82"}));
    await expect(page.locator("#zsa-tq-read-time")).toHaveText(t(es, "Fall time: t = {t} s over 0.500 m.", {t: "3.82"}));
    await key(page, "record-spin").click();
    await expect(page.locator("#zsa-tq-note")).toHaveText(t(es, "Trial {n} recorded.", {n: 1}));
    await key(page, "record-spin").click();
    await expect(page.locator("#zsa-tq-note")).toHaveText(t(es, "That trial is already in the table (trial {n}).", {n: 1}));
    await check(page, "a", "nosq");
    await expect(page.locator("#zsa-tq-fb-a")).toContainText(tr(es, "Square the time: a = 2h ÷ t²."));
    await check(page, "a", "right");
    await expect(page.locator("#zsa-tq-fb-a")).toContainText(t(es, "Right. From rest, h = ½at², so a = 2h ÷ t² = 2(0.500 m) ÷ ({t} s)² = {value}.", {t: "3.82", value: "0.0685 m/s²"}));
    await check(page, "alpha", "right");
    await expect(page.locator("#zsa-tq-fb-alpha")).toContainText("2.28 rad/s²");
    await check(page, "tau", "grams");
    await expect(page.locator("#zsa-tq-fb-tau")).toContainText(tr(es, "Change the mass to kilograms first: 60 g = 0.060 kg."));
    await check(page, "tau", "right");
    await expect(page.locator("#zsa-tq-fb-tau")).toContainText("0.0175 N·m");
    await check(page, "predict", "shorter");
    await check(page, "predict", "longer");
    // Two more hanging masses at 15 cm open the graph question.
    await spinTrial(page, 20);
    await spinTrial(page, 100);
    const spins = page.locator("#zsa-tq-bench table").first();
    await expect(spins.locator("tbody tr")).toHaveCount(3);
    await expect(spins.locator("tbody tr").nth(2)).toContainText("2.96");
    const f = model.fit([60, 20, 100].map(m => { const s = model.spin(RUN, m, 15); return [s.tau, s.alpha]; }));
    const I = model.slopeInertia(f.slope, 15, 60);
    await expect(page.locator("#zsa-tq-plot-note")).toContainText(t(es, "At R = 15 cm the best-fit line has slope {s}.", {s: model.fix(f.slope, 3) + " 1/(kg·m²)"}));
    await check(page, "inertia", "slope");
    await expect(page.locator("#zsa-tq-fb-inertia")).toContainText(tr(es, "That is the slope itself. The slope of α against τ is 1 ÷ I, so I is 1 ÷ slope."));
    await check(page, "inertia", "right");
    await expect(page.locator("#zsa-tq-fb-inertia")).toContainText(I.right);
    expect(Math.abs(I.value - model.inertia(RUN, 15)) / model.inertia(RUN, 15)).toBeLessThan(0.02);
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: record before a race, then four heights and a repeated height, then the questions and Object X.
    await expect(page.locator(".zsa-tq-benchtitle")).toHaveText(tr(es, "Ramp bench"));
    await key(page, "record-ramp").click();
    await expect(page.locator("#zsa-tq-rampnote")).toHaveText(tr(es, "Start the race first, so the speed gate can read each object."));
    await key(page, "race-task").click();
    const order = [tr(es, "Solid sphere"), tr(es, "Solid cylinder"), t(es, "{a} and {b} (a tie)", {a: tr(es, "Hoop"), b: tr(es, "Object X")})].join(", ");
    await expect(page.locator("#zsa-tq-rampnote")).toHaveText(t(es, "Order at the bottom: {order}.", {order}));
    await expect(page.locator("#zsa-tq-read-speeds")).toHaveText(t(es, "Speed gate: solid sphere {sphere}, solid cylinder {cylinder}, hoop {hoop}, Object X {x}.",
      {sphere: "2.04 m/s", cylinder: "1.98 m/s", hoop: "1.71 m/s", x: "1.73 m/s"}));
    await key(page, "record-ramp").click();
    await expect(page.locator("#zsa-tq-rampnote")).toHaveText(t(es, "Height {h} cm recorded.", {h: 30}));
    await key(page, "record-ramp").click();
    await expect(page.locator("#zsa-tq-rampnote")).toHaveText(tr(es, "That height is already in the table."));
    await check(page, "order", "cyl");
    await expect(page.locator("#zsa-tq-fb-order")).toContainText(tr(es, "Look at the speed gate: the solid sphere is faster than the solid cylinder."));
    await check(page, "order", "right");
    await check(page, "mass", "faster");
    await check(page, "mass", "same");
    await check(page, "share", "third");
    await expect(page.locator("#zsa-tq-fb-share")).toContainText(tr(es, "That is the solid cylinder's share, β ÷ (1 + β) = 0.5 ÷ 1.5. For a hoop, β = 1."));
    await check(page, "share", "half");
    for (const h of [10, 20, 60]) await rampTrial(page, h);
    await expect(page.locator("#zsa-tq-bench table").first().locator("tbody tr")).toHaveCount(4);
    const fx = model.fit([10, 20, 30, 60].map(h => [h / 100, model.roll(RUN, "x", h).v2]));
    const slope = model.fix(fx.slope, 3);
    await check(page, "objx", "sphere");
    await expect(page.locator("#zsa-tq-fb-objx")).toContainText(t(es, "{name}: β = {frac}, so the slope would be 2g ÷ (1 + β) = {would}. Object X's slope is {slope}.",
      {name: tr(es, "A solid sphere (I = 2/5 mR²)"), frac: "2/5", would: model.fix(2 * 9.8 / 1.4, 3) + " m/s²", slope: slope + " m/s²"}));
    await check(page, "objx", "hoop");
    await expect(page.locator("#zsa-tq-fb-objx")).toContainText(t(es, "Right. β = 2g ÷ slope − 1 = 2(9.8) ÷ {slope} − 1 = {beta}, closest to {frac}: {name}.",
      {slope, beta: model.betaFrom(fx.slope).toFixed(2), frac: "1", name: tr(es, "A hoop (I = mR²)")}));
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: the builder. A wrong reasoning blank first, then all right.
    await expect(page.locator(".zsa-tq-benchtitle")).toHaveText(tr(es, "Your results"));
    const pick = (name, value) => key(page, "zsa-tq-cer-" + name + ":" + value).check();
    await pick("result", "last"); await pick("vh", "right"); await pick("slope", "least");
    await pick("split", "heat"); await pick("inertia", "largest"); await pick("spin", "spin");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-tq-cer-note")).toHaveText(tr(es, "Rolling without slipping, friction does no work, so no energy turns into heat. The energy becomes ½mv² + ½Iω²."));
    await pick("split", "both");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-tq-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-tq-datatable");
    await expect(table).toContainText("60 g");
    await expect(table).toContainText("140 g");
    await expect(table).toContainText(I.right);
    await expect(table).toContainText(tr(es, "A hoop (I = mR²)"));
    await expect(table).toContainText("torque-rotation-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-tq-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("t = 3.82 s");
    expect(copied).toContain("68 cm");
    expect(copied).toContain(tr(es, "Torque and Rotation Lab"));
    await finish(page);
  });
}

test("with motion on, the stick swings, the mass falls, the timer counts, the rotor turns and the race runs", async ({page}) => {
  await open(page, "?seed=1234", true);
  // The stick swings toward its stop when the slider moves.
  // The stick swings: its angle changes between two looks while it settles on the other stop.
  const beam = page.locator(".zsa-tq-beam");
  await key(page, "right5").click();
  await key(page, "right5").click();
  const a0 = await beam.getAttribute("transform");
  await expect.poll(async () => beam.getAttribute("transform")).not.toBe(a0);
  await key(page, "part:2").click();
  await key(page, "release").click();
  await expect(key(page, "release")).toBeDisabled();
  await expect(key(page, "release")).toHaveText("Falling");
  await expect(page.locator("#zsa-tq-live")).toHaveText("Released. The timer runs until the mass reaches the light gate.");
  const lcd = page.locator(".zsa-tq-lcd");
  await expect.poll(async () => Number((await lcd.textContent()).split(" ")[0]), {timeout: 5000}).toBeGreaterThan(0.3);
  const s = model.spin(RUN, 60, 15);
  await expect(page.locator("#zsa-tq-read-time")).toHaveText("Fall time: t = " + model.fix(s.t, 3) + " s over 0.500 m.", {timeout: 30000});
  await expect(key(page, "release")).toBeEnabled();
  await expect(page.locator(".zsa-tq-scene title")).toContainText("The mass fell 0.500 m in " + model.fix(s.t, 3) + " s.");
  await key(page, "part:3").click();
  await key(page, "race").click();
  await expect(key(page, "race")).toHaveText("Racing");
  await expect(page.locator("#zsa-tq-read-speeds")).toContainText("Speed gate: solid sphere 2.04 m/s", {timeout: 30000});
  await expect(key(page, "race")).toBeEnabled();
  await finish(page);
});

test("the scene titles describe the balance, the rotor and the ramp", async ({page}) => {
  await open(page, "?seed=1234");
  const title = page.locator(".zsa-tq-scene title");
  await expect(title).toHaveText("A meter stick rests on a pivot at the 50 cm mark. Mass X hangs at the 20 cm mark, and a 100 g mass hangs at the 60 cm mark. The left end is down.");
  await key(page, "setup:B").click();
  await expect(key(page, "setup:B")).toHaveAttribute("aria-pressed", "true");
  await expect(key(page, "setup:B")).toBeFocused();
  await expect(title).toHaveText("A meter stick rests on a pivot at the 30 cm mark. Its own weight acts at its center, the 50 cm mark. A 200 g mass hangs at the 25 cm mark. The right end is down.");
  await key(page, "part:2").click();
  await key(page, "R:20").click();
  await expect(key(page, "R:20")).toBeFocused();
  await expect(title).toHaveText("A rotor turns on a vertical axle. Two 100 g masses slide on its arm, 20 cm from the axle. A string wound on its spool runs over a pulley to a 60 g hanging mass, 0.500 m above a light gate.");
  await expect(page.locator("#zsa-tq-read-set")).toHaveText("Hanging mass: m = 60 g. Sliding masses: R = 20 cm from the axle.");
  await key(page, "part:3").click();
  await key(page, "h:50").click();
  await expect(page.locator("#zsa-tq-read-height")).toHaveText("Ramp height: h = 50 cm = 0.50 m. The ramp is 1.50 m long.");
  await expect(title).toHaveText("Four objects roll from rest down a ramp 1.50 m long that starts 50 cm above its bottom: a solid sphere, a solid cylinder, a hoop and Object X, a sealed can.");
  await expect(page.locator("#zsa-tq-read-order")).toHaveText("Start the race to read the speeds.");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the trials", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  const run = model.generate(seed);
  await key(page, "part:2").click();
  await key(page, "release-task").click();
  await key(page, "record-spin").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-tq-task-title")).toHaveText(ES["Spin"]);
  await expect(page.locator("#zsa-tq-bench table").first().locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("#zsa-tq-bench table").first()).toContainText(model.fix(model.spin(run, 60, 15).t, 3));
  await expect(page.locator("#zsa-tq-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-tq-live")).toHaveText(ES["New run. Mass X, the meter stick, the rotor and Object X are new, and your trials and answers are cleared."]);
  await expect(page.locator("#zsa-tq-bench table").first()).toContainText(ES["No trials yet."]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-tq-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/6-5-rolling/"));
  await expect(page.locator("#zsa-tq-back")).toHaveAttribute("href", /6-5-rolling/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-tq-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      // Enough work that every part shows its questions.
      await levelA(page); await key(page, "record").click();
      for (const n of [1, 2, 3, 4]) {
        await key(page, "part:" + n).click();
        if (n === 2) { await key(page, "release-task").click(); await key(page, "record-spin").click(); }
        if (n === 3) for (const h of [10, 20, 40, 60]) await rampTrial(page, h);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-tq button, .zsa-tq-choice, .zsa-tq-chip, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
