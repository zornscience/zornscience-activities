"use strict";
// Building Elements Lab in the browser: Free build (buttons, dragging, taps, ions, rule breaks, chromium, the element
// collection), the challenges in English and in Spanish with mistakes (the nucleus, Aufbau and Hund diagrams, wrong
// configurations), stars and the streak, Show me, the in-place language switch, new run, links, motion, and layout and
// axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and
// any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The atoms come from the model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../building-elements-lab/model.js");
const data = require("../../building-elements-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = 1234;
const LESSON = "science/chemistry/unit-2-quantum/orbital-filling-diagrams/";

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__beMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  if (opts.noClipboard) await page.addInitScript(() => { Object.defineProperty(navigator, "clipboard", {value: undefined}); document.execCommand = () => false; });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Build atoms from hydrogen to krypton with protons|Orbital Filling Diagrams$|Models of the Atom$|Shorthand Notation$|Noble Gas Notation$|Ions and Exceptions$|Chemistry$)/.test(text)) window.__beMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: opts.motion ? "no-preference" : "reduce"});
  await page.goto("/building-elements-lab/" + query);
  await expect(key(page, "tile")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__beMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tx = es => s => es && Object.hasOwn(ES, s) ? ES[s] : s;
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k]);
async function check(page, id, value) {
  if (value) await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
// A right answer shows its stars and why; Next opens the next challenge.
async function next(page) { await key(page, "next").click(); }
async function clicks(page, k, n) { for (let i = 0; i < n; i++) await key(page, k).click(); }
// Taps the boxes from `from` on until the diagram is the ground state of z (each tap adds one electron).
async function fillDiagram(page, z, from) {
  const target = model.diagramOf(model.ground(z));
  for (let i = from; i < target.length; i++) await clicks(page, "box:" + i, target[i]);
}
const LOCKED = {first: 0, second: 5, third: 9};
async function nucleus(page, a) {
  await clicks(page, "p-more", a.protons);
  await clicks(page, "n-more", a.neutrons);
  await key(page, "check-nucleus").click();
}
// The whole lab with right answers.
async function doLab(page, seed) {
  const run = model.generate(seed || SEED);
  await nucleus(page, run.first); await next(page);
  await check(page, "isotope", "right"); await next(page);
  await check(page, "proton", "right"); await next(page);
  await fillDiagram(page, run.first.z, 0);
  await key(page, "check-diagram").click(); await next(page);
  await check(page, "unpaired", String(model.unpaired(model.diagramOf(model.ground(run.first.z))))); await next(page);
  await fillDiagram(page, run.second.z, LOCKED.second);
  await key(page, "check-diagram").click(); await next(page);
  await check(page, "config2", "right"); await next(page);
  await fillDiagram(page, run.third.z, LOCKED.third);
  await key(page, "check-diagram").click(); await next(page);
  for (const id of ["config3", "noble", "exception"]) { await check(page, id, "right"); await next(page); }
}

for (const lang of ["en", "es"]) {
  test("the challenges with mistakes, stars, Show me and Copy my data (" + lang + ")", async ({page, context}) => {
    const es = lang === "es", t = tx(es);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "?seed=" + SEED + (es ? "&lang=es" : ""));
    await expect(page.locator("h1")).toHaveText(t("Building Elements Lab"));
    await expect(page.locator("#zsa-be-back")).toHaveAttribute("href", "https://zornscience.org/" + (es ? "es/" : "") + LESSON);
    const run = model.generate(SEED);
    expect([run.first.symbol, run.second.symbol, run.third.symbol]).toEqual(["B", "Cl", "Se"]);
    const B = t("Boron"), b = B.toLowerCase();
    // Part 1: the nucleus. Nothing, then the mass number as the neutrons, then right.
    await expect(page.locator("#zsa-be-task-title")).toHaveText(t("Build the nucleus"));
    await key(page, "check-nucleus").click();
    await expect(page.locator("#zsa-be-fb-nucleus")).toContainText(t("Add protons and neutrons with the buttons first."));
    await expect(key(page, "p-less")).toBeDisabled();
    await clicks(page, "p-more", 5);
    await expect(key(page, "tile")).toContainText("B");
    await expect(key(page, "tile")).toContainText(B);
    await clicks(page, "n-more", 11);
    await key(page, "check-nucleus").click();
    await expect(page.locator("#zsa-be-fb-nucleus")).toHaveClass(/retry/);
    await expect(page.locator("#zsa-be-fb-nucleus")).toContainText(t("That makes the number of neutrons equal to the mass number. The mass number counts protons and neutrons together, so neutrons = {mass} − {z}.").replace("{mass}", "11").replace("{z}", "5"));
    await expect(key(page, "check-nucleus")).toBeFocused();
    await clicks(page, "n-less", 5);
    await expect(key(page, "mass")).toHaveText("11");
    await key(page, "check-nucleus").click();
    // Right on the second try: two stars, why it is right, and Next has the focus.
    const stars = n => expect(key(page, "stars")).toContainText(fill(t("{n} of {total} stars"), {n, total: 3}));
    await expect(page.locator("#zsa-be-fb-nucleus")).toHaveClass(/good/);
    await stars(2);
    await expect(key(page, "streak")).toHaveCount(0);
    await expect(key(page, "next")).toBeFocused();
    await next(page);
    // Isotope and next element. The right answer flies in on the stage.
    await check(page, "isotope", "same");
    await expect(page.locator("#zsa-be-fb-isotope")).toContainText(fill(t("A neutron has a mass of about 1 amu, so the mass number goes up by 1, from {A} to {A1}."), {A: 11, A1: 12}));
    await expect(key(page, "mass")).toHaveText("11");
    await check(page, "isotope", "right");
    await expect(key(page, "isotope")).toHaveText(B + "-12");
    await next(page);
    await check(page, "proton", "isotope");
    await expect(page.locator("#zsa-be-fb-proton")).toContainText(fill(t("Isotopes differ in neutrons, not protons. Adding a proton changes the atomic number from {z} to {z1}."), {z: 5, z1: 6}));
    await check(page, "proton", "right");
    await expect(key(page, "tile")).toContainText(t("Carbon"));
    await next(page);
    await expect(key(page, "tile")).toContainText(B);
    await expect(page.locator("#zsa-be-task-title")).toHaveText(t("Fill the orbitals"));
    await expect(page.locator("#zsa-be-task-title")).toBeFocused();
    // Part 2: boron's diagram. Hund (a pair in 2p with an empty box), then Aufbau (2p before 2s is full), then Show me.
    await clicks(page, "box:0", 2);
    await clicks(page, "box:1", 2);
    await clicks(page, "box:2", 2);
    await expect(key(page, "box:2")).toHaveAttribute("aria-label", t("{sub} box {k}: {state}").replace("{sub}", "2p").replace("{k}", "1").replace("{state}", t("2 electrons, opposite spins")));
    await key(page, "check-diagram").click();
    await expect(page.locator("#zsa-be-fb-diagram")).toContainText(fill(t("{sub} has a pair while one of its boxes is empty. Put one electron in each {sub} box before you pair any of them (Hund's rule)."), {sub: "2p"}));
    await expect(key(page, "check-diagram")).toBeFocused();
    await clicks(page, "box:2", 1);   // 2p box 1 empty again
    await clicks(page, "box:1", 2);   // 2s: 2 → 0 → 1
    await clicks(page, "box:2", 1);
    await clicks(page, "box:3", 1);
    await key(page, "check-diagram").click();
    await expect(page.locator("#zsa-be-fb-diagram")).toContainText(fill(t("There is an electron in {sub} while {room} still has room. Electrons fill the lowest energy sublevel first (Aufbau principle), so fill {room} before {sub}."), {sub: "2p", room: "2s"}));
    await key(page, "show-diagram").click();
    await expect(page.locator("#zsa-be-fb-diagram")).toContainText(fill(t("Here is the diagram for {x}: {config}. Look at how each sublevel fills before the next one starts."), {x: b, config: "1s² 2s² 2p¹"}));
    await stars(1);
    await expect(key(page, "config")).toHaveText("1s² 2s² 2p¹");
    await next(page);
    await check(page, "unpaired", "3");
    await expect(page.locator("#zsa-be-fb-unpaired")).toHaveClass(/retry/);
    await check(page, "unpaired", "1");
    await next(page);
    // Chlorine on top of the [Ne] core: the core boxes are locked.
    await expect(key(page, "box:0")).toBeDisabled();
    await expect(key(page, "box:4")).toBeDisabled();
    await expect(key(page, "box:5")).toBeEnabled();
    await expect(key(page, "e-value")).toHaveText(fill(t("{e} of {z}"), {e: 10, z: 17}));
    await expect(key(page, "e-more")).toBeHidden();
    await fillDiagram(page, 17, LOCKED.second);
    await key(page, "check-diagram").click();
    await stars(3);
    await next(page);
    await expect(page.locator("#zsa-be-task-title")).toHaveText(t("Write the configuration"));
    // Part 3: configurations.
    await check(page, "config2");
    await expect(page.locator("#zsa-be-fb-config2")).toContainText(t("Pick one answer."));
    await check(page, "config2", "order");
    await expect(page.locator("#zsa-be-fb-config2")).toContainText(t("That leaves out 3s. 3s fills before 3p, and 3p holds at most 6 electrons."));
    await check(page, "config2", "count");
    await expect(page.locator("#zsa-be-fb-config2")).toContainText(fill(t("Those superscripts add up to {n} electrons, but {x} has {z}. Add up the superscripts to check."), {n: 16, x: t("Chlorine").toLowerCase(), z: 17}));
    await expect(page.locator(".zsa-be-work")).toContainText("1s² 2s² 2p⁶ 3s² 3p⁵");
    await check(page, "config2", "right");
    await stars(1);
    await next(page);
    await fillDiagram(page, 34, LOCKED.third);
    await key(page, "check-diagram").click();
    await next(page);
    await check(page, "config3", "label");
    await expect(page.locator("#zsa-be-fb-config3")).toContainText(t("The d sublevel that fills after 4s is 3d, one energy level lower. There is no 4d until after 5s."));
    await check(page, "config3", "right");
    await next(page);
    await expect(page.locator("#zsa-be-task-title")).toHaveText(t("Noble gas notation and exceptions"));
    // Part 4: noble gas notation and chromium on the bench.
    await check(page, "noble", "small");
    await expect(page.locator("#zsa-be-fb-noble")).toContainText(fill(t("Neon is in an earlier row, and [Ne] stands for only 10 electrons. Use argon, the noble gas just before {x}."), {x: t("Selenium").toLowerCase()}));
    await check(page, "noble", "right");
    await next(page);
    await expect(key(page, "config")).toHaveText("1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d⁵");
    await check(page, "exception", "higher");
    await check(page, "exception", "right");
    await expect(key(page, "next")).toHaveText(t("See your results"));
    await next(page);
    // The report. Stars: 2, 2, 2, 1, 2, 3, 1, 3, 2, 2, 2.
    await expect(page.locator("#zsa-be-task-title")).toHaveText(t("You built three atoms!"));
    await expect(page.locator("#zsa-be-task-title")).toBeFocused();
    await expect(key(page, "stars-total")).toHaveText(fill(t("{n} of {total} stars"), {n: 22, total: 33}));
    await expect(page.locator(".zsa-be-done .zsa-be-tablewrap table tbody tr")).toHaveCount(3);
    await expect(page.locator(".zsa-be-done .zsa-be-tablewrap table")).toContainText("1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁴");
    await expect(page.locator(".zsa-be-frames li")).toHaveCount(3);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-be-copystatus")).toHaveText(t("Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    for (const s of [t("Building Elements Lab"), "1234", B + "-11", "\t1\n", "\t1s² 2s² 2p⁶ 3s² 3p⁵", "\t[Ar] 4s² 3d¹⁰ 4p⁴",
      "https://activities.zornscience.org/building-elements-lab/?seed=1234" + (es ? "&lang=es" : "")]) expect(copied).toContain(s);
    await finish(page);
  });
}

test("free build: opens on carbon, any atom, ions, rule breaks, chromium's measured state, and the challenges keep their place", async ({page}) => {
  await open(page, "");
  expect(new URL(page.url()).search).toBe("");
  await expect(key(page, "mode-free")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-be-task")).toBeHidden();
  await expect(key(page, "isotope")).toHaveText("Carbon-12");
  await expect(key(page, "config")).toHaveText("1s² 2s² 2p²");
  await expect(key(page, "status")).toHaveText("Neutral carbon, in its ground state.");
  await expect(key(page, "built")).toHaveText("1 of 36 built");
  // The electron button finds the right box by itself. One more proton and one more electron make nitrogen.
  await clicks(page, "p-more", 1);
  await expect(key(page, "status")).toHaveText("Nitrogen ion, 1+. Electrons to add to make it neutral: 1.");
  await clicks(page, "e-more", 1);
  await expect(key(page, "config")).toHaveText("1s² 2s² 2p³");
  await expect(key(page, "status")).toHaveText("New element! You built nitrogen.");
  await expect(key(page, "built")).toHaveText("2 of 36 built");
  await expect(key(page, "el:7")).toHaveAccessibleName("7 N Nitrogen (built)");
  await expect(key(page, "el:7")).toHaveAttribute("aria-current", "true");
  await clicks(page, "e-more", 1);
  await expect(key(page, "charge")).toHaveText("1− (ion)");
  await expect(key(page, "status")).toHaveText("Nitrogen ion, 1−. Electrons to remove to make it neutral: 1.");
  // Empty, then lithium one box at a time.
  await key(page, "free-clear").click();
  await expect(key(page, "status")).toHaveText("Drag a proton to the center to start an atom.");
  await expect(key(page, "p-less")).toBeDisabled();
  await clicks(page, "p-more", 3);
  await expect(key(page, "status")).toHaveText("Lithium needs 3 electrons to be neutral. Add them.");
  await expect(key(page, "charge")).toHaveText("3+ (ion)");
  await clicks(page, "box:0", 2);
  await clicks(page, "box:2", 1);
  await expect(key(page, "status")).toHaveText("Not the ground state: 2p has an electron while 2s still has room (Aufbau principle).");
  await expect(key(page, "charge")).toHaveText("0 (neutral atom)");
  await expect(key(page, "built")).toHaveText("2 of 36 built");
  await clicks(page, "box:2", 2);   // 2p box 1: 1 → 2 → empty
  await clicks(page, "box:1", 1);
  await expect(key(page, "config")).toHaveText("1s² 2s¹");
  await expect(key(page, "built")).toHaveText("3 of 36 built");
  // A tile brings its nucleus and no electrons. Iron loses its 4s electrons first.
  await key(page, "el:26").click();
  await expect(key(page, "isotope")).toHaveText("Iron-56");
  await expect(key(page, "config")).toHaveText("No electrons yet.");
  await clicks(page, "e-more", 26);
  await expect(key(page, "status")).toHaveText("New element! You built iron.");
  await clicks(page, "e-less", 2);
  await expect(key(page, "config")).toHaveText("1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶");
  await expect(key(page, "status")).toHaveText("Iron ion, 2+. Its 4s electrons leave before its 3d electrons.");
  // Chromium: the filling order's prediction, then the measured ground state.
  await key(page, "el:24").click();
  await expect(key(page, "isotope")).toHaveText("Chromium-52");
  const predicted = model.diagramOf(model.filling(24)), d3 = model.START[6];
  for (let i = 0; i < predicted.length; i++) await clicks(page, "box:" + i, predicted[i]);
  await expect(key(page, "status")).toHaveText("The filling order predicts this, but chromium is an exception. Move one electron from 4s to 3d.");
  await clicks(page, "box:" + model.START[5], 2);   // 4s: 2 → 0 → 1
  await clicks(page, "box:" + (d3 + 4), 1);
  const measured = "This is chromium's measured ground state, an exception: a half-filled 3d sublevel is extra stable.";
  await expect(key(page, "status")).toHaveText(measured);
  // The same sublevel totals with 3d drawn as two pairs and an empty box are not the ground state.
  await clicks(page, "box:" + d3, 1);
  await clicks(page, "box:" + (d3 + 4), 2);
  await expect(key(page, "config")).toHaveText("1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d⁵");
  await expect(key(page, "status")).not.toHaveText(measured);
  // The challenges keep their place, and so does the free atom.
  await key(page, "mode-lab").click();
  await expect(key(page, "mode-lab")).toBeFocused();
  await expect(page.locator("#zsa-be-task-title")).toHaveText("Build the nucleus");
  await expect(page.locator("#zsa-be-collection")).toBeHidden();
  const seed = new URL(page.url()).searchParams.get("seed");
  expect(seed).toMatch(/^\d+$/);
  await clicks(page, "p-more", 2);
  await key(page, "mode-free").click();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(null);
  await expect(key(page, "isotope")).toHaveText("Chromium-52");
  await key(page, "mode-lab").click();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(seed);
  await expect(key(page, "p-value")).toHaveText("2");
  await finish(page);
});

// Drags a ball from the tray to the middle of a target (offset up from the middle by dy).
async function dragTo(page, ball, target, dy = 0) {
  await key(page, ball).scrollIntoViewIfNeeded();
  const a = await key(page, ball).boundingBox(), b = await target.boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2 + 20, a.y + 5, {steps: 3});
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - dy, {steps: 5});
  await page.mouse.up();
}
test("free build: dragging and tapping the particles, and holding a button, with motion on", async ({page}) => {
  await page.setViewportSize({width: 1366, height: 768});
  await open(page, "", {motion: true});
  const atom = page.locator(".zsa-be-atom");
  await key(page, "free-clear").click();
  await dragTo(page, "p-ball", atom);
  await expect(key(page, "isotope")).toHaveText("Hydrogen-1");
  await dragTo(page, "n-ball", atom);
  await expect(key(page, "isotope")).toHaveText("Hydrogen-2");
  await dragTo(page, "e-ball", atom);
  await expect(key(page, "config")).toHaveText("1s¹");
  await expect(key(page, "status")).toHaveText("New element! You built hydrogen.");
  // Straight into a box: 2s, which breaks the Aufbau principle.
  await dragTo(page, "e-ball", key(page, "box:1"));
  await expect(key(page, "config")).toHaveText("1s¹ 2s¹");
  await expect(key(page, "status")).toContainText("Aufbau principle");
  // Dropped outside the atom, nothing happens; a tap adds one.
  await dragTo(page, "p-ball", page.locator("h1"));
  await expect(key(page, "p-value")).toHaveText("1");
  await expect(page.locator(".zsa-be-ghost")).toHaveCount(0);
  await key(page, "p-ball").click();
  await expect(key(page, "p-value")).toHaveText("2");
  // Holding + keeps adding, and letting go adds nothing more.
  const more = await key(page, "n-more").boundingBox();
  await page.mouse.move(more.x + 20, more.y + 20);
  await page.mouse.down();
  await expect.poll(async () => Number(await key(page, "n-value").textContent())).toBeGreaterThan(4);
  await page.mouse.up();
  const held = await key(page, "n-value").textContent();
  await page.waitForTimeout(300);
  await expect(key(page, "n-value")).toHaveText(held);
  await key(page, "n-more").press("Enter");
  await expect(key(page, "n-value")).toHaveText(String(Number(held) + 1));
  await finish(page);
});

test("challenges: an electron dragged into a box counts, and a dropped proton builds the nucleus", async ({page}) => {
  await page.setViewportSize({width: 1366, height: 900});
  await open(page, "?mode=challenges");
  await expect(key(page, "mode-lab")).toHaveAttribute("aria-pressed", "true");
  await page.goto("/building-elements-lab/?seed=" + SEED + "&mode=free");
  await expect(key(page, "mode-free")).toHaveAttribute("aria-pressed", "true");
  // Changing the mode takes the link's mode out of the address, so a reload opens the mode on the screen.
  await key(page, "mode-lab").click();
  await expect(page).toHaveURL(new RegExp("\\?seed=" + SEED + "$"));
  await page.reload();
  await expect(key(page, "mode-lab")).toHaveAttribute("aria-pressed", "true");
  await page.goto("/building-elements-lab/?mode=challenges");
  await key(page, "mode-free").click();
  await page.reload();
  await expect(key(page, "mode-free")).toHaveAttribute("aria-pressed", "true");
  // Carbon's two 2p electrons can be in any two boxes: it is still the ground state, not an exception.
  await clicks(page, "box:4", 1);
  await clicks(page, "box:2", 2);
  await expect(key(page, "status")).toHaveText("Neutral carbon, in its ground state.");
  await page.goto("/building-elements-lab/?seed=" + SEED);
  await dragTo(page, "p-ball", page.locator(".zsa-be-atom"));
  await expect(key(page, "p-value")).toHaveText("1");
  await clicks(page, "p-more", 4);
  await clicks(page, "n-more", 6);
  await key(page, "check-nucleus").click(); await next(page);
  await check(page, "isotope", "right");
  await expect(key(page, "streak")).toHaveText("2 in a row!");
  await next(page);
  await check(page, "proton", "right"); await next(page);
  await dragTo(page, "e-ball", key(page, "box:0"));
  await expect(key(page, "box:0")).toHaveAttribute("data-electrons", "1");
  // Only boxes take electrons here: the student decides where each one goes.
  await dragTo(page, "e-ball", page.locator(".zsa-be-atom"));
  await expect(key(page, "e-value")).toHaveText("1 of 5");
  await finish(page);
});

test("the language switches in place and keeps the run, the diagram and the answers", async ({page}) => {
  await open(page, "?seed=" + SEED);
  const run = model.generate(SEED);
  await nucleus(page, run.first); await next(page);
  await check(page, "isotope", "right"); await next(page);
  await check(page, "proton", "right"); await next(page);
  await clicks(page, "box:0", 2);
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("h1")).toHaveText(ES["Building Elements Lab"]);
  await expect(page.locator("#zsa-be-task-title")).toHaveText(ES["Fill the orbitals"]);
  await expect(key(page, "box:0")).toHaveAttribute("aria-label", "1s, casilla 1: 2 electrones, espines opuestos");
  await expect(key(page, "tile")).toContainText("Boro");
  expect(new URL(page.url()).searchParams.get("seed")).toBe(String(SEED));
  await expect(page.locator("#zsa-be-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator("#zsa-be-task-title")).toHaveText("Fill the orbitals");
  await expect(key(page, "config")).toHaveText("1s²");
  await finish(page);
});

test("new run asks first once there is work, and the copy fallback selects the table", async ({page}) => {
  await open(page, "?mode=challenges", {noClipboard: true});
  const first = new URL(page.url()).searchParams.get("seed");
  expect(first).toMatch(/^\d+$/);
  await key(page, "new").click();
  const second = new URL(page.url()).searchParams.get("seed");
  expect(second).not.toBe(first);
  await clicks(page, "p-more", 1);
  await key(page, "new").click();
  await expect(page.locator("#zsa-be-confirm")).toBeVisible();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(second);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(second);
  await expect(key(page, "p-value")).toHaveText("0");
  await page.goto("/building-elements-lab/?seed=" + SEED);
  await doLab(page);
  await key(page, "copy").click();
  await expect(page.locator("#zsa-be-copystatus")).toContainText("The data is selected.");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Building Elements Lab");
  await finish(page);
});

test("links: back to the lesson, safe from=, clean share link, local requests only, embed", async ({page}) => {
  const requests = [];
  page.on("request", req => requests.push(req.url()));
  const lesson = "https://zornscience.org/science/chemistry/unit-2-quantum/models-of-the-atom/";
  await open(page, "?seed=" + SEED + "&from=" + encodeURIComponent(lesson + "#lab"));
  await expect(page.locator("#zsa-be-back")).toHaveAttribute("href", lesson + "#lab");
  await page.goto("/building-elements-lab/?from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-be-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/building-elements-lab/");
  expect(requests.filter(u => !u.startsWith("http://127.0.0.1"))).toEqual([]);
  await page.goto("/building-elements-lab/?embed=1&seed=" + SEED);
  await expect(page.locator(".zsa-about")).toBeHidden();
  await expect(page.locator("#zsa-be-back")).toBeHidden();
  await finish(page);
});

// Every part at phone and laptop sizes in both languages: no sideways scrolling, 44 px targets, and axe.
for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=" + SEED + (es ? "&lang=es" : ""));
      const look = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " sideways").toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("#zsa-be-modes button, #zsa-be-runbar button, #zsa-be-bench button, #zsa-be-task button, #zsa-be-task summary, #zsa-be-actions button, .zsa-be-choice, .zsa-back"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        // The periodic table keeps its 8 columns on a phone, so there its tiles are 44 px tall but narrower (WCAG 2.2 AA
        // asks for 24 px); the + and − buttons reach every element too.
        const tiles = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-be-el")).filter(b => b.offsetParent)
          .map(b => { const r = b.getBoundingClientRect(); return [b.textContent, Math.round(r.width), Math.round(r.height)]; }));
        expect(tiles.filter(([, w, h]) => w < (width < 640 ? 28 : 44) || h < 44), label + " tiles").toEqual([]);
        expect(small, label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      await look("start");
      const run = model.generate(SEED);
      await nucleus(page, run.first); await next(page);
      await check(page, "isotope", "same");
      await look("check");
      await check(page, "isotope", "right");
      await look("right answer");
      await next(page);
      await check(page, "proton", "right"); await next(page);
      await clicks(page, "box:0", 2);
      await clicks(page, "box:2", 2);
      await key(page, "check-diagram").click();
      await look("diagram");
      await page.goto("/building-elements-lab/?seed=" + SEED + (es ? "&lang=es" : ""));
      await doLab(page);
      await look("done");
      await key(page, "free-end").click();
      await look("free build");
      await key(page, "el:36").click();
      await clicks(page, "box:5", 1);
      await look("a rule broken");
      await finish(page);
    });
  }
}
