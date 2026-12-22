// Kinetics and Collision Theory Sandbox (kinetics-lab/): the defaults, running and pausing on a fake clock (one
// animation loop however fast Play and Pause are pressed), the readouts against the model, the sliders by keyboard,
// the catalyst, marks on the graph, new runs kept for comparison, the energy charts, the questions, CSV export,
// printing, reduced motion, layout and 44 px targets, axe-core at two sizes, deep links, embed mode, network and
// storage, and the landing page link. Selects by role, label, id and text, and fails on console errors or CSP
// violations.
"use strict";
var fs = require("fs");
var path = require("path");
var {test, expect, seedRandom} = require("./fixtures");
var M = require("../../kinetics-lab/sim.js");

var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
var DEFAULT_BACK = "https://zornscience.org/science/ap-chemistry/";
var VERSION = fs.readFileSync(path.join(__dirname, "..", "..", "kinetics-lab", "index.html"), "utf8").match(/zsa-version" content="([\d.]+)"/)[1];

// Pages on the fake clock: the live region fills 50 ms after an announcement, so heard() moves the clock on first.
var clocked = new WeakSet();
async function fakeClock(page) {
  clocked.add(page);
  await page.clock.install({time: new Date("2026-10-18T12:00:00")});
  await page.clock.pauseAt(new Date("2026-10-18T12:00:01"));
}
async function go(page, query, opts) {
  opts = opts || {};
  await page.addInitScript(seedRandom, opts.seed === undefined ? 5 : opts.seed);
  if (opts.clock !== false) await fakeClock(page);
  await page.goto("/kinetics-lab/" + (query || ""));
  await expect(page.getByRole("heading", {level: 1, name: opts.heading || "Kinetics and Collision Theory Sandbox"})).toBeVisible();
}
function live(page) { return page.locator("#zsa-kn-live"); }
async function heard(page, text) {
  if (clocked.has(page)) await page.clock.runFor(100);
  await expect(live(page)).toHaveText(text);
}
function readout(page, id) { return page.locator("#zsa-kn-" + id + "-value"); }
async function seconds(page) { return parseFloat(await readout(page, "time").textContent()); }
function graph(page) { return page.getByRole("img", {name: /^Concentration versus time graph/}); }
function box(page) { return page.locator("#zsa-kn-canvas"); }
async function audit(page, label) {
  await page.evaluate(AXE);
  var r = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(r.violations.map((v) => label + ": " + v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
}

test("opens at 0.50 M, 300 K and Ea 8.0 kJ/mol, running, with the readouts and charts", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.getByLabel(/^Temperature/)).toHaveValue("300");
  await expect(page.getByLabel(/^Concentration of A and B/)).toHaveValue("0.5");
  await expect(page.getByLabel(/^Activation energy/)).toHaveValue("8");
  await expect(page.locator("#zsa-kn-temp-out")).toHaveText("300 K");
  await expect(page.locator("#zsa-kn-conc-out")).toHaveText("0.50 M");
  await expect(page.locator("#zsa-kn-ea-out")).toHaveText("8.0 kJ/mol");
  await expect(page.getByLabel(/^Temperature/)).toHaveAttribute("aria-valuetext", "300 kelvin");
  await expect(page.getByLabel(/^Concentration of A and B/)).toHaveAttribute("aria-valuetext", "0.50 molar, 50 particles each of A and B");
  await expect(page.getByRole("button", {name: "Add a catalyst"})).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", {name: "Pause"})).toBeVisible();
  await expect(page.locator("#zsa-kn-status")).toHaveText("Running.");
  await expect(readout(page, "time")).toHaveText("0.0 s");
  await expect(readout(page, "a")).toHaveText("0.50 M");
  await expect(readout(page, "pct")).toHaveText("none yet");
  await expect(box(page)).toHaveAttribute("aria-label", /^Box at 300 K after 0\.0 s: 50 A and 50 B particles, 0 C and 0 D particles\./);
  await expect(graph(page)).toHaveAccessibleName("Concentration versus time graph, 0 to 30 s, 0 to 0.6 M. No data yet.");
  await expect(page.locator("#zsa-kn-energy-text")).toHaveText("At 300 K, the average collision energy (RT) is 2.49 kJ/mol. Collision theory predicts that 4.0% of A-B collisions have at least Ea = 8.0 kJ/mol.");
  await expect(page.getByRole("img", {name: /^Energy profile\. The reactants A \+ B climb a barrier of 8\.0 kJ\/mol and end as C \+ D, 10 kJ\/mol lower\.$/})).toBeVisible();
  await expect(page.getByRole("img", {name: /^Collision energies at 300 K: .* The share at or above Ea = 8\.0 kJ\/mol is shaded: 4\.0%\. Bars: 0 A-B collisions/})).toBeVisible();
  await expect(page.locator("#zsa-kn-questions fieldset")).toHaveCount(6);
  await expect(page.getByLabel("How A starts (surface area)")).toHaveValue("mixed");
  await expect(page.locator("#zsa-kn-volume-out")).toHaveText("1.00 L");
  await expect(page.locator("#zsa-kn-a-name")).toHaveText("[A] = [B]");
  await expect(page.locator("#zsa-kn-earlier")).toBeHidden();
});

test("runs in real time on a fake clock, pauses and plays, and the readouts agree with the counts", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.clock.runFor(3000);
  var t = await seconds(page);
  expect(t).toBeGreaterThan(2.8);
  expect(t).toBeLessThan(3.1);
  await page.getByRole("button", {name: "Pause"}).click();
  await expect(page.getByRole("button", {name: "Play"})).toBeVisible();
  await expect(page.locator("#zsa-kn-status")).toHaveText("Paused.");
  await heard(page, /^Paused at \d+\.\d s\. \[A\] is 0\.\d\d M\. \d+ of \d+ A-B collisions have been successful\./);
  var paused = await readout(page, "time").textContent();
  await page.clock.runFor(2000);
  await expect(readout(page, "time")).toHaveText(paused);
  // The readouts and descriptions from the live run.
  var text = await live(page).textContent();
  var m = text.match(/\[A\] is (0\.\d\d) M\. (\d+) of (\d+)/);
  await expect(readout(page, "a")).toHaveText(m[1] + " M");
  expect(Number(m[1])).toBeCloseTo(0.5 - Number(m[2]) * 0.01, 5);
  await expect(page.locator("#zsa-kn-energy-text")).toContainText("So far this run, " + m[2] + " of " + m[3] + " A-B collisions");
  await expect(graph(page)).toHaveAccessibleName(new RegExp("\\[A\\] falls from 0\\.50 to " + m[1].replace(".", "\\.") + " M"));
  await expect(box(page)).toHaveAttribute("aria-label", new RegExp("^Box at 300 K after " + paused.replace(" s", "").replace(".", "\\.") + " s: " + Math.round(Number(m[1]) * 100) + " A"));
  await page.getByRole("button", {name: "Play"}).click();
  await heard(page, "Running.");
  await page.clock.runFor(1000);
  expect(await seconds(page)).toBeGreaterThan(parseFloat(paused) + 0.9);
  // Line points: the [A] and [C] lines and a marker for now.
  await expect(page.locator("#zsa-kn-graph .zsa-kn-line-a")).toHaveCount(1);
  await expect(page.locator("#zsa-kn-graph .zsa-kn-line-c")).toHaveCount(1);
  await expect(page.locator("#zsa-kn-dist .zsa-kn-bar").first()).toBeVisible();
});

test("one animation loop however fast Play and Pause are pressed", async ({page, problems}) => {
  void problems;
  await page.addInitScript(() => {
    var raf = window.requestAnimationFrame.bind(window);
    window.__rafCalls = 0;
    window.requestAnimationFrame = function (cb) { window.__rafCalls++; return raf(cb); };
  });
  await go(page);
  await page.evaluate(() => {
    var b = document.getElementById("zsa-kn-play");
    for (var i = 0; i < 12; i++) b.click();
    window.__rafCalls = 0;
  });
  await expect(page.getByRole("button", {name: "Pause"})).toBeVisible();
  var before = await seconds(page);
  await page.clock.runFor(1000);
  var after = await seconds(page);
  expect(after - before).toBeGreaterThan(0.9);
  expect(after - before).toBeLessThan(1.1);
  expect(await page.evaluate(() => window.__rafCalls)).toBeLessThanOrEqual(70);
});

test("the sliders by keyboard: temperature and Ea apply at once and mark the graph", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.clock.runFor(2000);
  var temp = page.getByLabel(/^Temperature/);
  await temp.focus();
  for (var i = 0; i < 10; i++) await page.keyboard.press("ArrowRight");
  await expect(temp).toHaveValue("400");
  await expect(temp).toHaveAttribute("aria-valuetext", "400 kelvin");
  await expect(page.locator("#zsa-kn-temp-out")).toHaveText("400 K");
  var f = M.percent(M.fractionAbove(8, 400));
  await expect(page.locator("#zsa-kn-energy-text")).toContainText("At 400 K, the average collision energy (RT) is 3.33 kJ/mol. Collision theory predicts that " + f);
  await page.clock.runFor(500);
  await heard(page, "Temperature 400 K. " + f + " of collisions have enough energy to react.");
  await expect(page.locator("#zsa-kn-graph .zsa-kn-mark-label")).toHaveText(["400 K"]);
  await expect(graph(page)).toHaveAccessibleName(/Changes: 400 K at 2\.\d s\./);
  var ea = page.getByLabel(/^Activation energy/);
  await ea.focus();
  await page.clock.runFor(1500);
  await page.keyboard.press("Home");
  await expect(ea).toHaveValue("2");
  await expect(page.locator("#zsa-kn-ea-out")).toHaveText("2.0 kJ/mol");
  await expect(page.locator("#zsa-kn-graph .zsa-kn-mark-label")).toHaveText(["400 K", "Ea 2.0"]);
  await expect(page.getByRole("img", {name: /^Energy profile\. The reactants A \+ B climb a barrier of 2\.0 kJ\/mol/})).toBeVisible();
});

test("the catalyst halves Ea, shows the second path and the threshold, and is marked", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.clock.runFor(1500);
  await page.getByRole("button", {name: "Add a catalyst"}).click();
  var cat = page.getByRole("button", {name: "Remove the catalyst"});
  await expect(cat).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-kn-catalyst-text")).toHaveText("Catalyst in the box: Ea is lowered from 8.0 to 4.0 kJ/mol.");
  await heard(page, "Catalyst added. Ea is now 4.0 kJ/mol, so 20% of collisions have enough energy.");
  await expect(page.locator("#zsa-kn-profile .zsa-kn-curve-cat")).toHaveCount(1);
  await expect(page.locator("#zsa-kn-dist .zsa-kn-ealine-old")).toHaveCount(1);
  await expect(page.getByRole("img", {name: /or 4\.0 kJ\/mol by the catalyst's pathway/})).toBeVisible();
  await expect(page.locator("#zsa-kn-energy-text")).toContainText("predicts that 20% of A-B collisions have at least Ea = 4.0 kJ/mol");
  await expect(page.locator("#zsa-kn-graph .zsa-kn-mark-label")).toHaveText(["Catalyst added"]);
  await page.clock.runFor(1500);
  await cat.click();
  await expect(page.getByRole("button", {name: "Add a catalyst"})).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#zsa-kn-profile .zsa-kn-curve-cat")).toHaveCount(0);
  await expect(page.locator("#zsa-kn-graph .zsa-kn-mark-label")).toHaveText(["Catalyst added", "Catalyst removed"]);
});

test("a new concentration starts a new run; earlier runs stay on the graph (up to 3) until cleared", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.clock.runFor(4000);
  var conc = page.getByLabel(/^Concentration of A and B/);
  await conc.focus();
  for (var i = 0; i < 10; i++) await page.keyboard.press("ArrowRight");
  await expect(conc).toHaveValue("1");
  await expect(readout(page, "a")).not.toHaveText("1.00 M", {timeout: 100});
  // The new run starts once the value settles.
  await page.clock.runFor(400);
  await expect(readout(page, "a")).toHaveText(/^(1\.00|0\.9\d) M$/);
  await expect(readout(page, "time")).toHaveText(/^0\.\d s$/);
  await expect(page.locator("#zsa-kn-runs li")).toHaveCount(1);
  await expect(page.locator("#zsa-kn-runs li").first()).toHaveText(/^Run 1: 0\.50 M, 300 K, Ea 8\.0 kJ\/mol\. /);
  await heard(page, "New run 2: 1.00 M, 300 K, Ea 8.0 kJ/mol, 100 A and 100 B particles. Run 1 is kept on the graph.");
  await expect(page.locator("#zsa-kn-graph .zsa-kn-old")).toHaveCount(1);
  await expect(graph(page)).toHaveAccessibleName(/0 to 1\.0 M\. .*Earlier run 1 \(0\.50 M, 300 K, Ea 8\.0 kJ\/mol\)/);
  await expect(box(page)).toHaveAttribute("aria-label", /^Box at 300 K after 0\.\d s: (100|9\d) A and (100|9\d) B particles/);
  // New run keeps up to 3 earlier runs, numbered, oldest dropped. A run under 1 s is not kept.
  for (var k = 0; k < 3; k++) {
    await page.clock.runFor(1500);
    await page.getByRole("button", {name: "New run"}).click();
  }
  await page.getByRole("button", {name: "New run"}).click();
  await expect(page.locator("#zsa-kn-runs li")).toHaveCount(3);
  await expect(page.locator("#zsa-kn-runs li").first()).toHaveText(/^Run \d+: 1\.00 M/);
  await expect(page.locator("#zsa-kn-graph .zsa-kn-old-label")).toHaveCount(3);
  await page.getByRole("button", {name: "Clear earlier runs"}).click();
  await expect(page.locator("#zsa-kn-earlier")).toBeHidden();
  await expect(page.locator("#zsa-kn-graph .zsa-kn-old")).toHaveCount(0);
  await heard(page, "Earlier runs cleared from the graph.");
  await expect(page.getByRole("button", {name: "New run"})).toBeFocused();
});

[
  {lang: "English", query: "", running: /^Running\. Half of A had reacted at (\d+\.\d) s\.$/, paused: /^Paused\. Half of A had reacted at (\d+\.\d) s\.$/, start: "Running.", used: "Half of A used up at"},
  {lang: "Spanish", query: "&lang=es", heading: "Simulador de cinética y teoría de colisiones", running: /^En marcha\. La mitad de A había reaccionado a los (\d+\.\d) s\.$/, paused: /^En pausa\. La mitad de A había reaccionado a los (\d+\.\d) s\.$/, start: "En marcha.", used: "La mitad de A se consumió a los"}
].forEach(function (c) {
  test("the line under the buttons gives the half time without touching a control, and keeps it after Pause (" + c.lang + ")", async ({page, problems}) => {
    void problems;
    await go(page, "?ea=2" + c.query, {heading: c.heading});
    const status = page.locator("#zsa-kn-status"), top = () => page.locator("#zsa-kn-time-value").evaluate(el => Math.round(el.getBoundingClientRect().top + window.scrollY));
    await expect(status).toHaveText(c.start);
    const before = await top();
    for (var i = 0; i < 60 && (await status.textContent()) === c.start; i++) await page.clock.runFor(500);
    await expect(status).toHaveText(c.running);
    const half = (await status.textContent()).match(c.running)[1];
    expect(await top()).toBe(before);
    await page.locator("#zsa-kn-play").click();
    await expect(status).toHaveText(c.paused);
    expect((await status.textContent()).match(c.paused)[1]).toBe(half);
    await page.locator("#zsa-kn-new").click();
    await expect(page.locator("#zsa-kn-runs li")).toContainText(c.used + " " + half + " s");
    await expect(status).not.toContainText(half + " s");
  });
});

test("gas pressure: a smaller volume starts a new run with the same particles, more concentrated", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.locator("#zsa-kn-volume-text")).toHaveText(/^For gases\. A smaller volume squeezes/);
  await page.clock.runFor(4000);
  const volume = page.getByLabel(/^Volume \(gas pressure\)/);
  await volume.focus();
  await page.keyboard.press("Home");
  await expect(volume).toHaveValue("0.5");
  await expect(volume).toHaveAttribute("aria-valuetext", "0.50 liters, 2.00 times the pressure of the full box");
  await expect(page.locator("#zsa-kn-volume-text")).toHaveText("The same 50 A and 50 B in 0.50 L: the pressure is 2.00 times as high, and [A] = [B] = 1.00 M.");
  await page.clock.runFor(400);
  await expect(readout(page, "a")).toHaveText(/^(1\.00|0\.9\d) M$/);
  await heard(page, "New run 2: 0.50 M, 300 K, Ea 8.0 kJ/mol, squeezed to 0.50 L, 50 A and 50 B particles. Run 1 is kept on the graph.");
  await expect(box(page)).toHaveAttribute("aria-label", /: (50|4\d) A and (50|4\d) B particles, .* The piston holds the volume at 0\.50 L\./);
  await expect(graph(page)).toHaveAccessibleName(/0 to 1\.0 M\. .*Earlier run 1 \(0\.50 M, 300 K, Ea 8\.0 kJ\/mol\)/);
  // The piston is drawn: the right half of the canvas has no particles, only the piston's two grays.
  const grays = await box(page).evaluate((c) => {
    const d = c.getContext("2d").getImageData(Math.round(c.width * 0.53), 0, Math.round(c.width * 0.45), c.height).data, seen = new Set();
    for (let i = 0; i < d.length; i += 4) seen.add(Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 45);
    return [...seen];
  });
  expect(grays).toEqual([true]);
});

[
  {lang: "English", query: "", menu: "How A starts (surface area)", large: /^All 50 A are held in one piece\./, small: "The same 50 A, cut into 13 pieces: 3.4 times the exposed surface of one large piece.",
    box: /50 A particles held in the solid, 50 B, 0 C and 0 D/, run: "solid A in one large piece", title: "Earlier runs ([B] only)", mixed: "Earlier runs ([A] only)", summary: /, \[B\] = 0\.\d\d M;/, csv: "Time (s),A in the solid (particles),[B] (M)", pause: "Pause"},
  {lang: "Spanish", query: "&lang=es", heading: "Simulador de cinética y teoría de colisiones", menu: "Cómo empieza A (área superficial)", large: /^Las 50 partículas de A están fijas en un solo pedazo\./, small: "Las mismas 50 partículas de A, cortadas en 13 pedazos: 3.4 veces la superficie expuesta de un solo pedazo grande.",
    box: /50 partículas de A fijas en el sólido/, run: "A sólido en un pedazo grande", title: "Corridas anteriores (solo [B])", mixed: "Corridas anteriores (solo [A])", summary: /, \[B\] = 0\.\d\d M;/, csv: "Tiempo (s),A en el sólido (partículas),[B] (M)", pause: "Pausar"}
].forEach(function (c) {
  test("surface area: one large piece, then small pieces, react faster with the same A (" + c.lang + ")", async ({page, problems}) => {
    void problems;
    await page.emulateMedia({reducedMotion: "reduce"});
    await go(page, "?solid=large&temp=500&ea=6" + c.query, {heading: c.heading});
    const menu = page.getByLabel(c.menu), play = page.locator("#zsa-kn-play");
    await expect(menu).toHaveValue("large");
    await expect(page.locator("#zsa-kn-form-text")).toHaveText(c.large);
    await expect(box(page)).toHaveAttribute("aria-label", c.box);
    await expect(page.locator("#zsa-kn-a-name")).toHaveText("[B]");
    await expect(page.locator("#zsa-kn-a-key")).toHaveText("[B]");
    await play.click();
    await page.clock.runFor(8000);
    const large = parseFloat(await readout(page, "a").textContent());
    await expect(page.locator("#zsa-kn-print-summary")).toHaveText(c.summary);
    const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#zsa-kn-csv").click()]);
    expect(fs.readFileSync(await download.path(), "utf8").startsWith(c.csv)).toBe(true);
    await menu.selectOption("small");
    await expect(page.locator("#zsa-kn-form-text")).toHaveText(c.small);
    await page.clock.runFor(8300);
    expect(parseFloat(await readout(page, "a").textContent())).toBeLessThan(large - 0.05);
    await expect(page.locator("#zsa-kn-runs li")).toContainText(c.run);
    await expect(page.locator("#zsa-kn-earlier-title")).toHaveText(c.title);
    // Back to A mixed with B: the names follow the run and the runs kept on the graph.
    await menu.selectOption("mixed");
    await page.clock.runFor(400);
    await expect(page.locator("#zsa-kn-a-name")).toHaveText("[A] = [B]");
    await expect(page.locator("#zsa-kn-earlier-title")).toHaveText(c.title);
    await page.locator("#zsa-kn-clear").click();
    await expect(page.locator("#zsa-kn-earlier-title")).toHaveText(c.mixed);
  });
});

test("half of A is announced, and a finished run offers Play for a new run", async ({page, problems}) => {
  void problems;
  await go(page, "?ea=2&conc=0.1&temp=600");
  for (var i = 0; i < 60 && !(await page.locator("#zsa-kn-status").textContent()).startsWith("All of A"); i++) await page.clock.runFor(5000);
  await expect(page.locator("#zsa-kn-status")).toHaveText(/^All of A has reacted at \d+\.\d s\. Press Play for a new run\.$/);
  await heard(page, /^All of A has reacted at \d+\.\d s\.$/);
  await expect(readout(page, "a")).toHaveText("0.00 M");
  await expect(graph(page)).toHaveAccessibleName(/Half of A was used up at \d+\.\d s\./);
  await page.getByRole("button", {name: "Play"}).click();
  await expect(readout(page, "a")).toHaveText("0.10 M");
  await expect(page.getByRole("button", {name: "Pause"})).toBeVisible();
  await expect(page.locator("#zsa-kn-runs li")).toHaveCount(1);
});

test("check your thinking: blanks, wrong and right answers", async ({page, problems}) => {
  void problems;
  await go(page, "", {clock: false});
  await page.getByRole("button", {name: "Check my answers"}).click();
  var fb = page.locator("#zsa-kn-feedback");
  await expect(fb.locator("p")).toHaveText(["1. No answer yet.", "2. No answer yet.", "3. No answer yet.", "4. No answer yet.", "5. No answer yet.", "6. No answer yet."]);
  await heard(page, /^0 of 6 correct\./);
  await page.getByRole("group", {name: /^1\. Raising the temperature/}).getByLabel("the activation energy gets smaller.").check();
  await page.getByRole("group", {name: /^2\. If you double/}).getByLabel("four times as fast.").check();
  await page.getByRole("group", {name: /^3\. A catalyst/}).getByLabel("offers a pathway with a lower activation energy.").check();
  await page.getByRole("group", {name: /^4\. As the reaction goes on/}).getByLabel("fewer A and B particles are left to collide.").check();
  await page.getByRole("group", {name: /^5\. Crushing a solid/}).getByLabel("more of its particles are at the surface, where they can be hit.").check();
  await page.getByRole("group", {name: /^6\. Squeezing two gases/}).getByLabel("the same particles are closer together, so they collide more often.").check();
  await page.getByRole("button", {name: "Check my answers"}).click();
  await expect(fb.locator("p").first()).toHaveText(/^1\. Not quite\. Temperature does not change Ea/);
  await expect(fb.locator("p.zsa-kn-ok")).toHaveCount(5);
  await expect(fb.locator("p").nth(1)).toHaveText(/^2\. ✓ Yes\. Twice as many A/);
  await heard(page, /^5 of 6 correct\./);
  await page.getByLabel("a larger fraction of collisions have at least the activation energy.").check();
  await page.getByRole("button", {name: "Check my answers"}).click();
  await expect(fb.locator("p.zsa-kn-ok")).toHaveCount(6);
});

test("CSV download and printing", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.clock.runFor(2000);
  await page.getByRole("button", {name: "Pause"}).click();
  var [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", {name: "Download run data (CSV)"}).click()]);
  expect(download.suggestedFilename()).toBe("zornscience-kinetics-data.csv");
  var csv = fs.readFileSync(await download.path(), "utf8").trim().split("\n");
  expect(csv[0]).toBe("Time (s),[A] (M),[B] (M),[C] (M),[D] (M),A-B collisions,Successful collisions");
  expect(csv[1]).toBe("0.00,0.50,0.50,0.00,0.00,0,0");
  expect(csv[2]).toMatch(/^0\.25,0\.\d\d,0\.\d\d,0\.\d\d,0\.\d\d,\d+,\d+$/);
  expect(csv.length).toBeGreaterThanOrEqual(9);
  await heard(page, /^Run data downloaded as zornscience-kinetics-data\.csv: \d+ rows/);
  var long = Array.from({length: 30}, (_, i) => "Line " + (i + 1) + " of my reflection.").join("\n");
  await page.getByLabel("Explain using evidence from your runs.").fill(long);
  await page.emulateMedia({media: "print"});
  await expect(page.locator("#zsa-kn-print-summary")).toHaveText(/^Run 1: 0\.50 M, 300 K, Ea 8\.0 kJ\/mol\. After \d+\.\d s, \[A\] = 0\.\d\d M; \d+ of \d+ A-B collisions were successful\./);
  await expect(page.locator("#zsa-kn-print-reflection")).toHaveText(long, {useInnerText: true});
  await expect(page.locator("#zsa-kn-print-reflection")).toBeVisible();
  for (var id of ["zsa-kn-play", "zsa-kn-reflection", "zsa-kn-csv", "zsa-kn-print"]) await expect(page.locator("#" + id)).toBeHidden();
  await expect(graph(page)).toBeVisible();
  await expect(box(page)).toBeVisible();
  await page.emulateMedia({media: "screen"});
  await page.evaluate(() => { window.print = () => document.body.setAttribute("data-printed", "yes"); });
  await page.getByRole("button", {name: "Print lab"}).click();
  await expect(page.locator("body")).toHaveAttribute("data-printed", "yes");
});

test("reduced motion starts paused until Play", async ({page, problems}) => {
  void problems;
  await page.emulateMedia({reducedMotion: "reduce"});
  await go(page);
  await expect(page.getByRole("button", {name: "Play"})).toBeVisible();
  await expect(page.locator("#zsa-kn-status")).toHaveText("Paused because your device asks for less motion. Press Play to run.");
  await page.clock.runFor(1000);
  await expect(readout(page, "time")).toHaveText("0.0 s");
  await page.getByRole("button", {name: "Play"}).click();
  await page.clock.runFor(1000);
  expect(await seconds(page)).toBeGreaterThan(0.9);
});

test("layout: no sideways scrolling and 44 px targets at nine sizes", async ({page, problems}) => {
  void problems;
  await go(page, "", {clock: false});
  await page.waitForTimeout(2500);
  await page.getByRole("button", {name: "Add a catalyst"}).click();
  await page.waitForTimeout(1500);
  await page.getByRole("button", {name: "New run"}).click();
  await page.getByRole("button", {name: "Check my answers"}).click();
  await page.getByLabel("How A starts (surface area)").selectOption("medium");
  await page.getByLabel(/^Volume/).press("Home");
  await page.waitForTimeout(1500);
  for (var [w, h] of [[320, 568], [360, 640], [390, 664], [768, 1024], [1024, 768], [1280, 617], [1366, 657], [1920, 960], [683, 329]]) {
    await page.setViewportSize({width: w, height: h});
    await page.waitForTimeout(200);
    var r = await page.evaluate(() => {
      var small = [];
      document.querySelectorAll("button, input, select, textarea, a").forEach((el) => {
        var b = el.getBoundingClientRect();
        if (!b.width || el.closest("[hidden]")) return;
        var target = el.type === "radio" ? el.closest("label").getBoundingClientRect() : b;
        if (target.height < 43.5 || (el.type !== "radio" && target.width < 43.5)) small.push((el.id || el.type || el.tagName) + " " + Math.round(target.width) + "x" + Math.round(target.height));
      });
      return {scroll: document.documentElement.scrollWidth - window.innerWidth, small: small};
    });
    expect(r.scroll, w + "x" + h + " sideways scroll").toBeLessThanOrEqual(0);
    expect(r.small, w + "x" + h + " small targets").toEqual([]);
  }
});

test("axe-core finds nothing at two sizes, running and after answers", async ({page, problems}) => {
  void problems;
  await go(page, "", {clock: false});
  await page.waitForTimeout(2000);
  await audit(page, "1366 start");
  await page.getByRole("button", {name: "Add a catalyst"}).click();
  await page.waitForTimeout(1500);
  await page.getByRole("button", {name: "New run"}).click();
  await page.getByRole("button", {name: "Check my answers"}).click();
  await audit(page, "1366 compared");
  await page.setViewportSize({width: 390, height: 664});
  await audit(page, "390");
  await go(page, "?solid=medium&volume=0.5", {clock: false});
  await page.waitForTimeout(1000);
  await audit(page, "390 solid, squeezed");
});

test("deep links, the back link, embed mode, network and storage", async ({page, problems}) => {
  void problems;
  var requests = [];
  page.on("request", (r) => requests.push(r.url()));
  await go(page, "?temp=450&conc=0.25&ea=12.5&catalyst=1&from=" + encodeURIComponent("https://zornscience.org/science/ap-chemistry/kinetics/"));
  await expect(page.locator("#zsa-kn-temp-out")).toHaveText("450 K");
  await expect(page.locator("#zsa-kn-conc-out")).toHaveText("0.25 M");
  await expect(page.locator("#zsa-kn-ea-out")).toHaveText("12.5 kJ/mol");
  await expect(page.getByRole("button", {name: "Remove the catalyst"})).toHaveAttribute("aria-pressed", "true");
  await expect(readout(page, "a")).toHaveText("0.25 M");
  await expect(page.getByRole("link", {name: "← Back to the lesson"})).toHaveAttribute("href", "https://zornscience.org/science/ap-chemistry/kinetics/");
  expect(requests.every((u) => u.startsWith("http://127.0.0.1:"))).toBe(true);
  requests.filter((u) => /\.(js|css)(\?|$)/.test(u)).forEach((u) => expect(u).toContain("?v=" + VERSION));
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, ""]);

  await page.goto("/kinetics-lab/?solid=small&volume=0.75");
  await expect(page.getByLabel("How A starts (surface area)")).toHaveValue("small");
  await expect(page.locator("#zsa-kn-volume-out")).toHaveText("0.75 L");
  await expect(readout(page, "a")).toHaveText("0.67 M");
  for (var q of ["?volume=0.4", "?volume=0.52", "?solid=mixed", "?solid=powder", "?solid="]) {
    await page.goto("/kinetics-lab/" + q);
    await expect(page.getByLabel("How A starts (surface area)")).toHaveValue("mixed");
    await expect(page.locator("#zsa-kn-volume-out")).toHaveText("1.00 L");
  }
  for (q of ["?temp=455", "?temp=900", "?conc=0.12", "?ea=abc", "?ea=", "?catalyst=yes"]) {
    await page.goto("/kinetics-lab/" + q);
    await expect(page.locator("#zsa-kn-temp-out")).toHaveText("300 K");
    await expect(page.locator("#zsa-kn-conc-out")).toHaveText("0.50 M");
    await expect(page.locator("#zsa-kn-ea-out")).toHaveText("8.0 kJ/mol");
    await expect(page.getByRole("button", {name: "Add a catalyst"})).toBeVisible();
  }
  for (var bad of ["https://evil.example/", "http://zornscience.org/x", "https://zornscience.org.evil.example/", "https://user@zornscience.org/", "https://zornscience.org:8443/", "javascript:alert(1)", "not a url", "//zornscience.org/"]) {
    await page.goto("/kinetics-lab/?from=" + encodeURIComponent(bad));
    await expect(page.getByRole("link", {name: "← Back to the lesson"})).toHaveAttribute("href", DEFAULT_BACK);
  }
  await page.goto("/kinetics-lab/?embed=1");
  await expect(page.locator("main")).toHaveClass(/zsa--embedded/);
  await expect(page.getByRole("link", {name: "← Back to the lesson"})).toBeHidden();
  await expect(page.locator("footer")).toBeHidden();
});

test("the landing page links to the sandbox", async ({page, problems}) => {
  void problems;
  await page.goto("/");
  await page.getByRole("link", {name: "Kinetics and Collision Theory Sandbox"}).click();
  await expect(page).toHaveURL(/\/kinetics-lab\/$/);
  await expect(page.getByRole("heading", {level: 1, name: "Kinetics and Collision Theory Sandbox"})).toBeVisible();
});
