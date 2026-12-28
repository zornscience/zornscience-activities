"use strict";
// Work and Energy Lab in the browser: all five parts start to finish in English and Spanish with mistakes, the launch,
// the slide and the lift with motion on, slow motion, the scene titles, a new run, the language switch, links, and
// layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP
// violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The readings come from
// the model for seed 1234: k = 150 N/m, μ = 0.30 and Motor X 6.0 W.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../work-energy-lab/model.js");
const data = require("../../work-energy-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/physics-1/unit-3-work-energy-and-power/3-4-conservation-of-energy/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__weMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Launch a cart with a spring and find|3\\.[1-5] |Physics 1$|AP® Physics 1)/.test(text)) window.__weMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/work-energy-lab/" + query);
  await expect(page.locator("#zsa-we-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__weMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tr = (es, text) => es ? ES[text] : text;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k] === undefined ? m : values[k]);
// Subscripts are drawn as <sub>, so the page's text has K_i as "Ki".
const plain = s => s.replace(/([A-Za-zΔ]+)_([A-Za-zé]+(?:,[a-zé]+)?)/g, "$1$2");
const t = (es, text, values) => plain(fill(tr(es, text), values || {}));
async function check(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
async function press(page, k, n) { for (let i = 0; i < (n || 1); i++) await key(page, k).click(); }
// Each bench ends at once with reduced motion.
async function launchTrial(page, m, x) {
  await key(page, "m:" + m).click(); await key(page, "x:" + x).click();
  await key(page, "launch-task").click(); await key(page, "record-launch").click();
}
async function hillTrial(page, H, d) {
  await key(page, "H:" + H).click(); await key(page, "d:" + d).click();
  await key(page, "slide-task").click(); await key(page, "record-hill").click();
}
async function liftTrial(page, m) {
  await key(page, "load:" + m).click();
  await key(page, "lift-task").click(); await key(page, "record-lift").click();
}

for (const lang of ["en", "es"]) {
  test("all five parts start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.k, RUN.mu, RUN.P]).toEqual([150, 0.3, 6]);
    await expect(page.locator("#zsa-we-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: record before a launch, the 500 g, 8 cm launch twice, the steps, the predictions, then the graph.
    await key(page, "record-launch").click();
    await expect(page.locator("#zsa-we-note")).toHaveText(tr(es, "Launch the cart first, so the speed gate can read it."));
    await key(page, "preset:l").click();
    await key(page, "launch-task").click();
    await expect(page.locator("#zsa-we-note")).toHaveText(t(es, "The speed gate read v = {v} m/s.", {v: "1.38"}));
    await expect(page.locator("#zsa-we-read-v")).toHaveText(t(es, "Speed gate: v = {v} m/s.", {v: "1.38"}));
    await key(page, "record-launch").click();
    await expect(page.locator("#zsa-we-note")).toHaveText(t(es, "Trial {n} recorded.", {n: 1}));
    await key(page, "record-launch").click();
    await expect(page.locator("#zsa-we-note")).toHaveText(t(es, "That trial is already in the table (trial {n}).", {n: 1}));
    await check(page, "K", "nohalf");
    await expect(page.locator("#zsa-we-fb-K")).toContainText(tr(es, "Kinetic energy has a ½ in it: K = ½mv²."));
    await check(page, "K", "right");
    await expect(page.locator("#zsa-we-fb-K")).toContainText(t(es, "Right. K = ½mv² = ½(0.500 kg)({v} m/s)² = {value}.", {v: "1.38", value: "0.476 J"}));
    await expect(key(page, "check-k")).toBeFocused();
    await check(page, "k", "cm");
    await expect(page.locator("#zsa-we-fb-k")).toContainText(tr(es, "Change x to meters first: 8 cm = 0.080 m."));
    await check(page, "k", "right");
    await expect(page.locator("#zsa-we-fb-k")).toContainText("149 N/m");
    await check(page, "predict", "four");
    await expect(page.locator("#zsa-we-fb-predict")).toContainText(tr(es, "The energy is four times as big, but K grows with v², so the speed only doubles."));
    await check(page, "predict", "double");
    await check(page, "cart", "speed");
    await expect(page.locator("#zsa-we-fb-cart")).toContainText(tr(es, "The speeds differ, but K = ½mv² is the same: the heavier cart is slower."));
    await check(page, "cart", "same");
    for (const x of [2, 4, 6]) await launchTrial(page, 500, x);
    await launchTrial(page, 250, 6);
    await expect(page.locator("#zsa-we-bench table").first().locator("tbody tr")).toHaveCount(5);
    const fl = model.fit([8, 2, 4, 6].map(x => { const s = model.launch(RUN, 500, x); return [s.x2, s.v2]; }));
    const SS = model.slopeSpring(fl.slope, 500);
    await expect(page.locator("#zsa-we-plot-note")).toContainText(t(es, "For the 500 g cart the best-fit line has slope {s}.", {s: model.fix(fl.slope, 3) + " 1/s²"}));
    await check(page, "spring", "slope");
    await expect(page.locator("#zsa-we-fb-spring")).toContainText(tr(es, "The slope is k ÷ m, not k. Multiply it by the cart's mass."));
    await check(page, "spring", "right");
    await expect(page.locator("#zsa-we-fb-spring")).toContainText(SS.right);
    expect(Math.abs(SS.value - RUN.k) / RUN.k).toBeLessThan(0.03);
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: record before a slide, the 40 cm, 30 cm slide, three steps, the heavier block, then the graph.
    await expect(page.locator(".zsa-we-benchtitle")).toHaveText(tr(es, "Hill bench"));
    await key(page, "record-hill").click();
    await expect(page.locator("#zsa-we-note")).toHaveText(tr(es, "Let the block go first, so the marker can show its highest point."));
    await key(page, "preset:h").click();
    await key(page, "slide-task").click();
    await expect(page.locator("#zsa-we-note")).toHaveText(t(es, "The marker shows the highest point on the second ramp: h = {h}.", {h: "30.9 cm"}));
    await expect(page.locator("#zsa-we-read-h")).toHaveText(t(es, "Highest point on the second ramp: h = {h}.", {h: "30.9 cm"}));
    await key(page, "record-hill").click();
    await check(page, "eth", "all");
    await expect(page.locator("#zsa-we-fb-eth")).toContainText(t(es, "That is all of the starting energy, mgH. The block still had mgh at its highest point; only the difference became thermal energy."));
    await check(page, "eth", "right");
    await expect(page.locator("#zsa-we-fb-eth")).toContainText(t(es, "Right. The block started with U_g = mgH and stopped at height h. The missing energy is thermal: ΔE_th = mg(H − h) = (0.500)(9.8)({drop} m) = {value}.", {drop: "0.091", value: "0.446 J"}));
    await check(page, "force", "weight");
    await expect(page.locator("#zsa-we-fb-force")).toContainText(t(es, "That is the block's weight, mg. Friction is the force that turned {Eth} into thermal energy over 0.300 m.", {Eth: "0.446 J"}));
    await check(page, "force", "right");
    await expect(page.locator("#zsa-we-fb-force")).toContainText("1.49 N");
    await check(page, "work", "pos");
    await expect(page.locator("#zsa-we-fb-work")).toContainText(tr(es, "Friction points against the motion, so its work on the block is negative."));
    await check(page, "work", "right");
    await expect(page.locator("#zsa-we-fb-work")).toContainText("−0.446 J");
    await check(page, "block", "lower");
    await check(page, "block", "same");
    for (const d of [0, 10, 20]) await hillTrial(page, 40, d);
    const fh = model.fit([30, 0, 10, 20].map(d => [d, model.hill(RUN, 40, d).h]));
    const SF = model.slopeFriction(fh.slope);
    await check(page, "mu", "inv");
    await expect(page.locator("#zsa-we-fb-mu")).toContainText(tr(es, "The slope is −μ, not −1 ÷ μ. Every centimeter of sandpaper takes μ centimeters off the height."));
    await check(page, "mu", "right");
    await expect(page.locator("#zsa-we-fb-mu")).toContainText(t(es, "Right. mgH − μmgd = mgh gives h = H − μd. The slope of h against d is −μ, so μ = {value}.", {value: SF.right}));
    expect(Math.abs(SF.value - RUN.mu)).toBeLessThanOrEqual(0.02);
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: record before a lift, the 0.400 kg lift, the steps, the predictions, then the graph.
    await expect(page.locator(".zsa-we-benchtitle")).toHaveText(tr(es, "Lift bench"));
    await key(page, "record-lift").click();
    await expect(page.locator("#zsa-we-note")).toHaveText(tr(es, "Turn on Motor X first, so the timer can time the lift."));
    await key(page, "preset:t").click();
    await key(page, "lift-task").click();
    await expect(page.locator("#zsa-we-note")).toHaveText(t(es, "The timer read t = {t} s between the gates.", {t: "0.524"}));
    await expect(page.locator("#zsa-we-read-t")).toHaveText(t(es, "Timer: t = {t} s from gate 1 to gate 2.", {t: "0.524"}));
    await key(page, "record-lift").click();
    await check(page, "v", "twice");
    await expect(page.locator("#zsa-we-fb-v")).toContainText(tr(es, "The load is already moving at constant speed at gate 1, so v = d ÷ t, with no 2. (2d ÷ t is for speeding up from rest.)"));
    await check(page, "v", "right");
    await expect(page.locator("#zsa-we-fb-v")).toContainText("1.53 m/s");
    await check(page, "P", "nog");
    await expect(page.locator("#zsa-we-fb-P")).toContainText(tr(es, "The force is the load's weight, mg. Multiply by g = 9.8 m/s² too."));
    await check(page, "P", "right");
    await expect(page.locator("#zsa-we-fb-P")).toContainText("6.00 W");
    await check(page, "load", "same");
    await check(page, "load", "half");
    await check(page, "meaning", "work");
    await check(page, "meaning", "power");
    await liftTrial(page, 200);
    await liftTrial(page, 600);
    const ft = model.fit([400, 200, 600].map(m => { const s = model.lift(RUN, m); return [s.inv, s.v]; }));
    const SP = model.slopePower(ft.slope);
    await check(page, "power", "slope");
    await expect(page.locator("#zsa-we-fb-power")).toContainText(tr(es, "The slope is P ÷ g, not P. Multiply it by g."));
    await check(page, "power", "right");
    await expect(page.locator("#zsa-we-fb-power")).toContainText(SP.right);
    expect(Math.abs(SP.value - RUN.P) / RUN.P).toBeLessThan(0.02);
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: four bar charts. Chart A first checked with K_f missing, then right; the others set and checked.
    await expect(page.locator(".zsa-we-benchtitle")).toHaveText(tr(es, "Energy bar charts"));
    await expect(key(page, "plus:Usi")).toBeDisabled();
    await key(page, "check-chart").click();
    await expect(page.locator("#zsa-we-fb-chart")).toContainText(t(es, "All 4 squares of spring energy become the cart's kinetic energy: K_f = 4."));
    await press(page, "plus:Kf", 4);
    await key(page, "check-chart").click();
    await expect(page.locator("#zsa-we-fb-chart")).toContainText(t(es, "Right. The bars balance: K_i + U_g,i + U_s,i + W_ext = K_f + U_g,f + U_s,f + ΔE_th."));
    await key(page, "next-chart").click();
    // Chart B: the spring is outside, so its push is external work.
    await key(page, "check-chart").click();
    await expect(page.locator("#zsa-we-fb-chart")).toContainText(t(es, "The spring pushes the cart forward as it moves, so it does positive work on the system: W_ext = +4 squares, the cart's K_f."));
    await press(page, "plus:W", 4);
    await key(page, "check-chart").click();
    await key(page, "next-chart").click();
    // Chart C: h = 30.9 cm is 6.18 squares, so 6 or 7 both count, with ΔE_th making the chart balance.
    await press(page, "plus:Ugf", 6);
    await press(page, "plus:Eth", 1);
    await key(page, "check-chart").click();
    await expect(page.locator("#zsa-we-fb-chart")).toContainText(t(es, "The sandpaper turned the rest into thermal energy: ΔE_th = 8 − U_g,f."));
    await press(page, "plus:Eth", 1);
    await key(page, "check-chart").click();
    await expect(page.locator("#zsa-we-fb-chart")).toContainText(t(es, "Right. The bars balance: K_i + U_g,i + U_s,i + W_ext = K_f + U_g,f + U_s,f + ΔE_th."));
    await key(page, "next-chart").click();
    // Chart D: K stays at 1 and the 4 squares of work all go into U_g.
    await press(page, "plus:Kf", 1);
    await press(page, "plus:Ugf", 4);
    await key(page, "check-chart").click();
    await expect(page.locator("#zsa-we-fb-chart")).toContainText(t(es, "Right. The bars balance: K_i + U_g,i + U_s,i + W_ext = K_f + U_g,f + U_s,f + ΔE_th."));
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 5: the builder. A wrong reasoning blank first, then all right.
    await expect(page.locator(".zsa-we-benchtitle")).toHaveText(tr(es, "Your results"));
    const pick = (name, value) => key(page, "zsa-we-cer-" + name + ":" + value).check();
    await pick("result", "lower"); await pick("h30", "right"); await pick("slope", "neg");
    await pick("work", "neg"); await pick("what", "heat"); await pick("left", "less");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-we-cer-note")).toHaveText(tr(es, "Friction takes kinetic energy, part of the mechanical energy, and turns it into thermal energy."));
    await pick("what", "mech");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-we-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:5")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-we-datatable");
    await expect(table).toContainText(SS.right);
    await expect(table).toContainText(SF.right);
    await expect(table).toContainText(SP.right);
    await expect(table).toContainText("work-energy-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-we-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("v = 1.38 m/s");
    expect(copied).toContain("h = 30.9 cm");
    expect(copied).toContain("t = 0.524 s");
    expect(copied).toContain(tr(es, "Work and Energy Lab"));
    await finish(page);
  });
}

test("with motion on, the cart launches, the block slides, Motor X lifts, and slow motion slows them", async ({page}) => {
  await open(page, "?seed=1234", true);
  await key(page, "launch").click();
  await expect(key(page, "launch")).toBeDisabled();
  await expect(key(page, "launch")).toHaveText("Moving");
  await expect(page.locator("#zsa-we-live")).toHaveText("Launched. Watch the energy bars as the spring pushes.");
  await expect(page.locator("#zsa-we-read-v")).toHaveText("Speed gate: v = 1.38 m/s.", {timeout: 10000});
  await expect(key(page, "launch")).toBeEnabled();
  await expect(page.locator(".zsa-we-scene title")).toContainText("The speed gate read 1.38 m/s.");
  // Slow motion: the same launch takes several times longer.
  await key(page, "slow").click();
  await expect(key(page, "slow")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-we-live")).toHaveText("Slow motion is on: launches, slides and lifts play at one fifth of real speed.");
  const t0 = Date.now();
  await key(page, "launch").click();
  await expect(page.locator("#zsa-we-note")).toHaveText("The speed gate read v = 1.38 m/s.", {timeout: 20000});
  expect(Date.now() - t0).toBeGreaterThan(700);
  await key(page, "slow").click();
  await key(page, "part:2").click();
  await key(page, "slide").click();
  await expect(key(page, "slide")).toHaveText("Sliding");
  await expect(page.locator("#zsa-we-read-h")).toHaveText("Highest point on the second ramp: h = 30.9 cm.", {timeout: 30000});
  await expect(key(page, "slide")).toBeEnabled({timeout: 30000});
  await key(page, "part:3").click();
  await key(page, "lift").click();
  await expect(key(page, "lift")).toHaveText("Lifting");
  const lcd = page.locator(".zsa-we-lcd");
  await expect.poll(async () => Number((await lcd.textContent()).split(" ")[0]), {timeout: 5000}).toBeGreaterThan(0.1);
  await expect(page.locator("#zsa-we-read-t")).toHaveText("Timer: t = 0.524 s from gate 1 to gate 2.", {timeout: 20000});
  await expect(key(page, "lift")).toBeEnabled({timeout: 20000});
  await finish(page);
});

test("the scene titles describe the launch, the hill, the lift and a bar chart", async ({page}) => {
  await open(page, "?seed=1234");
  const title = page.locator(".zsa-we-scene title");
  await expect(title).toHaveText("A 500 g cart rests against a spring launcher on a level track. The spring is pushed in 8 cm. A speed gate is past the launcher.");
  await key(page, "m:750").click();
  await expect(key(page, "m:750")).toBeFocused();
  await expect(page.locator("#zsa-we-read-set")).toHaveText("Cart: m = 750 g. Spring pushed in x = 8 cm.");
  await key(page, "part:2").click();
  await key(page, "d:0").click();
  await expect(title).toHaveText("A 0.500 kg block is let go from rest 40 cm up a smooth ramp. It slides across a level track with a strip of sandpaper 0 cm long and up a second smooth ramp.");
  await key(page, "slide").click();
  await expect(title).toContainText("The marker shows its highest point on the second ramp: h = 40.0 cm.");
  await key(page, "part:3").click();
  await key(page, "load:1000").click();
  await expect(title).toHaveText("Motor X sits on top of a tower and lifts a 1.000 kg load on a string. Two light gates on the tower are 0.800 m apart.");
  await key(page, "part:4").click();
  await expect(title).toHaveText("Chart A: the launch, system = cart and spring. Ki = 0, Ug,i = 0, Us,i = 4, Wext = 0, Kf = 0, Ug,f = 0, Us,f = 0, ΔEth = 0.");
  await key(page, "plus:Kf").click();
  await expect(key(page, "plus:Kf")).toBeFocused();
  await expect(page.locator("#zsa-we-live")).toHaveText("Kinetic energy at the end, Kf: 1 squares");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the trials", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  const run = model.generate(seed);
  await key(page, "part:3").click();
  await key(page, "lift-task").click();
  await key(page, "record-lift").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-we-task-title")).toHaveText(ES["Lift"]);
  await expect(page.locator("#zsa-we-bench table").first().locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("#zsa-we-bench table").first()).toContainText(model.fix(model.lift(run, 400).t, 3));
  await expect(page.locator("#zsa-we-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-we-live")).toHaveText(ES["New run. The spring, the sandpaper and Motor X are new, and your trials and answers are cleared."]);
  await expect(page.locator("#zsa-we-bench table").first()).toContainText(ES["No trials yet."]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-we-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/physics-1/unit-3-work-energy-and-power/3-5-power/"));
  await expect(page.locator("#zsa-we-back")).toHaveAttribute("href", /3-5-power/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-we-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      // Enough work that every part shows its questions.
      await key(page, "launch-task").click(); await key(page, "record-launch").click();
      for (const n of [1, 2, 3, 4, 5]) {
        await key(page, "part:" + n).click();
        if (n === 2) { await key(page, "slide-task").click(); await key(page, "record-hill").click(); }
        if (n === 3) { await key(page, "lift-task").click(); await key(page, "record-lift").click(); }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-we button, .zsa-we-choice, .zsa-we-chip, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
