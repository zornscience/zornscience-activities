"use strict";
// Photoelectric Effect Lab in the browser: all four parts start to finish in English and Spanish with mistakes, the
// lamp controls and what the readouts and the drawing say, a new run, the language switch, links, and layout and axe
// at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any text
// the page asks zsa-i18n.js to translate that has no Mexican Spanish. Metal X and the wavelengths come from the model
// for seed 1234: cesium, 410 nm and 690 nm.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../photoelectric-lab/model.js");
const data = require("../../photoelectric-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/chemistry/unit-2-quantum/photoelectric-effect/";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__peMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Shine light of any color|Photoelectric Effect$|The Photoelectric Effect$|3\\.12 Properties of Photons$|Chemistry$|Physics$|AP Chemistry$)/.test(text)) window.__peMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/photoelectric-lab/" + query);
  await expect(page.locator("#zsa-pe-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__peMissing)).toEqual([]);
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
async function wave(page, nm) {
  await page.locator("#zsa-pe-wave").fill(String(nm));
}

for (const lang of ["en", "es"]) {
  test("all four parts start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect(RUN).toEqual({seed: 1234, metal: "cs", test: 410, long: 690});
    await expect(page.locator("#zsa-pe-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: three trials on potassium unlock the two questions.
    await key(page, "record").click();
    await expect(page.locator("#zsa-pe-note")).toHaveText(tr(es, "Turn on the lamp first."));
    await key(page, "preset:red").click();
    await expect(page.locator("#zsa-pe-counter")).toHaveText(tr(es, "Electron counter: 0 electrons per second. No electrons come out."));
    await key(page, "record").click();
    await expect(page.locator("#zsa-pe-note")).toHaveText(t(es, "Trial {n} recorded.", {n: 1}));
    await key(page, "record").click();
    await expect(page.locator("#zsa-pe-note")).toHaveText(t(es, "That trial is already in the table (trial {n}).", {n: 1}));
    await key(page, "preset:dim").click();
    await expect(page.locator("#zsa-pe-counter")).toHaveText(t(es, "Electron counter: {count} electrons per second.", {count: 200}));
    await expect(page.locator("#zsa-pe-speed")).toHaveText(t(es, "Electron speed: {speed}.", {speed: tr(es, "low")}));
    await key(page, "record").click();
    await expect(key(page, "check-color")).toHaveCount(0);
    await key(page, "preset:bright").click();
    await expect(page.locator("#zsa-pe-counter")).toHaveText(t(es, "Electron counter: {count} electrons per second.", {count: 1000}));
    await expect(page.locator("#zsa-pe-speed")).toHaveText(t(es, "Electron speed: {speed}.", {speed: tr(es, "low")}));
    await key(page, "record").click();
    const trials = page.locator("#zsa-pe-bench table").first();
    await expect(trials.locator("tbody tr")).toHaveCount(3);
    await expect(trials.locator("tbody tr").nth(0)).toContainText(tr(es, "no electrons"));
    await check(page, "color", "bright");
    await expect(page.locator("#zsa-pe-fb-color")).toContainText(tr(es, "The violet light was dim, brightness 1. Brightness is the number of photons, not the energy of each one."));
    await check(page, "color", "right");
    await check(page, "brightness", "right");
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: the threshold of Metal X (cesium, 579 nm). Too long, then too short, then right.
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await key(page, "record-threshold").click();
    await expect(page.locator("#zsa-pe-fb-threshold")).toContainText(tr(es, "Turn on the lamp first."));
    await key(page, "lamp").click();
    await wave(page, 600);
    await key(page, "record-threshold").click();
    await expect(page.locator("#zsa-pe-fb-threshold")).toContainText(t(es, "No electrons come out at {nm} nm. Try shorter wavelengths, toward the violet and ultraviolet.", {nm: 600}));
    await wave(page, 575);
    await key(page, "record-threshold").click();
    await expect(page.locator("#zsa-pe-fb-threshold")).toContainText(t(es, "Electrons still come out at {next} nm. The threshold is the longest wavelength that still frees electrons.", {next: 576}));
    await key(page, "plus1").click(); await key(page, "plus1").click(); await key(page, "plus1").click(); await key(page, "plus1").click();
    await expect(page.locator("#zsa-pe-lampread")).toContainText(t(es, "Lamp: {nm} nm ({color}), brightness {level} of 5.", {nm: 579, color: tr(es, "yellow"), level: 5}));
    await key(page, "plus1").click();
    await expect(page.locator("#zsa-pe-counter")).toHaveText(tr(es, "Electron counter: 0 electrons per second. No electrons come out."));
    await key(page, "minus1").click();
    await key(page, "record-threshold").click();
    await expect(page.locator("#zsa-pe-fb-threshold")).toContainText(t(es, "Right. Electrons come out at {nm} nm but not at {next} nm, so the threshold wavelength is {nm} nm.", {nm: 579, next: 580}));
    await check(page, "meters0", "right");
    await expect(page.locator("#zsa-pe-fb-meters0")).toContainText("5.79 × 10⁻⁷ m");
    await check(page, "freq0", "nm");
    await expect(page.locator("#zsa-pe-fb-freq0")).toContainText(tr(es, "That used λ in nanometers. Use λ in meters, because c is in meters per second."));
    await check(page, "freq0", "right");
    await expect(page.locator("#zsa-pe-fb-freq0")).toContainText("5.18 × 10¹⁴ s⁻¹");
    await key(page, "ident:na").check();
    await key(page, "check-ident").click();
    await expect(page.locator("#zsa-pe-fb-ident")).toContainText(t(es, "The threshold frequency of {metal} is {other}, not {nu0}.", {metal: tr(es, "sodium"), other: "5.71 × 10¹⁴ s⁻¹", nu0: "5.18 × 10¹⁴ s⁻¹"}));
    await key(page, "ident:cs").check();
    await key(page, "check-ident").click();
    await expect(page.locator("#zsa-pe-fb-ident")).toContainText(t(es, "Right. The threshold frequency of Metal X, {nu0}, matches that of {metal}.", {nu0: "5.18 × 10¹⁴ s⁻¹", metal: tr(es, "cesium")}));
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: 410 nm on cesium, one step at a time, then 690 nm at brightness 5.
    await expect(page.locator("#zsa-pe-task")).toContainText("ν₀ = 5.18 × 10¹⁴ s⁻¹");
    await key(page, "preset:test").click();
    await expect(page.locator("#zsa-pe-speed")).toHaveText(t(es, "Electron speed: {speed}.", {speed: tr(es, "low")}));
    await check(page, "meters", "right");
    await expect(page.locator("#zsa-pe-fb-meters")).toContainText("4.10 × 10⁻⁷ m");
    await check(page, "frequency", "right");
    await expect(page.locator("#zsa-pe-fb-frequency")).toContainText("7.31 × 10¹⁴ s⁻¹");
    await check(page, "energy", "right");
    await expect(page.locator("#zsa-pe-fb-energy")).toContainText("4.84 × 10⁻¹⁹ J");
    await check(page, "ke", "forgot");
    await expect(page.locator("#zsa-pe-fb-ke")).toContainText(tr(es, "That is hν, the energy of the whole photon. Subtract hν₀, the energy needed to free the electron."));
    await check(page, "ke", "right");
    await expect(page.locator("#zsa-pe-fb-ke")).toContainText("ν − ν₀ = 2.13 × 10¹⁴ s⁻¹");
    await expect(page.locator("#zsa-pe-fb-ke")).toContainText("1.41 × 10⁻¹⁹ J");
    await key(page, "preset:long").click();
    await expect(page.locator("#zsa-pe-lampread")).toContainText(t(es, "Lamp: {nm} nm ({color}), brightness {level} of 5.", {nm: 690, color: tr(es, "red"), level: 5}));
    await expect(page.locator("#zsa-pe-counter")).toHaveText(tr(es, "Electron counter: 0 electrons per second. No electrons come out."));
    await check(page, "below", "bright");
    await expect(page.locator("#zsa-pe-fb-below")).toContainText(t(es, "Brightness adds photons, not energy per photon. Turn the lamp to brightness 5 at {long} nm and watch the counter.", {long: 690}));
    await check(page, "below", "right");
    await expect(page.locator("#zsa-pe-fb-below")).toContainText("4.34 × 10¹⁴ s⁻¹");
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: the builder. A wrong reasoning blank first, then all right.
    await expect(page.locator("#zsa-pe-bench")).toContainText("1.41 × 10⁻¹⁹ J");
    const pick = (name, value) => key(page, "zsa-pe-cer-" + name + ":" + value).check();
    await pick("result", "none"); await pick("compare", "below"); await pick("nu0", "cs"); await pick("bright", "more");
    await pick("packets", "photons"); await pick("one", "one"); await pick("dep", "brightness"); await pick("adds", "photons");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-pe-cer-note")).toHaveText(tr(es, "E = hν: a photon's energy depends on its frequency only."));
    await pick("dep", "frequency");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-pe-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-pe-datatable");
    await expect(table).toContainText("ν = 7.31 × 10¹⁴ s⁻¹; hν = 4.84 × 10⁻¹⁹ J; KE = 1.41 × 10⁻¹⁹ J");
    await expect(table).toContainText(t(es, "{nm} nm ({color}), brightness {level}: no electrons", {nm: 650, color: tr(es, "red"), level: 5}));
    await expect(table).toContainText("photoelectric-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-pe-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("579 nm");
    expect(copied).toContain(tr(es, "Cesium"));
    await finish(page);
  });
}

test("the lamp: switch, slider, steps, brightness, ultraviolet, and what the readouts and the drawing say", async ({page}) => {
  await open(page, "?seed=1234");
  const range = page.locator("#zsa-pe-wave");
  await expect(range).toHaveAttribute("aria-valuetext", "Lamp: 550 nm (green), brightness 3 of 5.");
  await expect(page.locator(".zsa-pe-scene title")).toHaveText("A lamp shines on a potassium plate inside a glass vacuum tube. A wire joins the plate to an electron counter. The lamp is off.");
  await expect(page.locator("#zsa-pe-counter")).toHaveText("Electron counter: the lamp is off.");
  await key(page, "lamp").click();
  await expect(key(page, "lamp")).toBeFocused();
  await expect(key(page, "lamp")).toHaveText("Turn off the lamp");
  // 550 nm is past potassium's threshold (541 nm).
  await expect(page.locator("#zsa-pe-counter")).toHaveText("Electron counter: 0 electrons per second. No electrons come out.");
  await expect(page.locator(".zsa-pe-scene title")).toContainText("The light reaches the plate, but no electrons come out.");
  await key(page, "minus10").click();
  await expect(page.locator("#zsa-pe-counter")).toHaveText("Electron counter: 600 electrons per second.");
  await expect(page.locator("#zsa-pe-speed")).toHaveText("Electron speed: very low.");
  await expect(key(page, "minus10")).toBeFocused();
  await key(page, "level:5").click();
  await expect(key(page, "level:5")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-pe-counter")).toHaveText("Electron counter: 1000 electrons per second.");
  await expect(page.locator("#zsa-pe-speed")).toHaveText("Electron speed: very low.");
  await expect(page.locator(".zsa-pe-scene title")).toContainText("Electrons fly off the plate: 1000 per second, speed very low.");
  await wave(page, 250);
  await expect(page.locator("#zsa-pe-lampread")).toContainText("Lamp: 250 nm (ultraviolet, invisible), brightness 5 of 5.");
  await expect(page.locator("#zsa-pe-speed")).toHaveText("Electron speed: high.");
  // The slider by keyboard: one step per arrow press, and it keeps focus.
  await range.focus();
  await page.keyboard.press("ArrowRight");
  await expect(range).toHaveAttribute("aria-valuetext", "Lamp: 251 nm (ultraviolet, invisible), brightness 5 of 5.");
  await expect(range).toBeFocused();
  // The limits: 200 and 700 nm.
  await wave(page, 700); await key(page, "plus10").click();
  await expect(page.locator("#zsa-pe-lampread")).toContainText("Lamp: 700 nm (red)");
  await wave(page, 200); await key(page, "minus1").click();
  await expect(page.locator("#zsa-pe-lampread")).toContainText("Lamp: 200 nm (ultraviolet, invisible)");
  // Changing parts turns the lamp off, and part 2 shows the Metal X plate.
  await key(page, "part:2").click();
  await expect(page.locator(".zsa-pe-scene title")).toHaveText("A lamp shines on the Metal X plate inside a glass vacuum tube. A wire joins the plate to an electron counter. The lamp is off.");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the trials", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  await key(page, "preset:dim").click();
  await key(page, "record").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-pe-task-title")).toHaveText(ES["Brightness and color"]);
  await expect(page.locator("#zsa-pe-bench table").first().locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("#zsa-pe-bench table").first()).toContainText("violeta");
  await expect(page.locator("#zsa-pe-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-pe-live")).toHaveText(ES["New run. Metal X is new, and your trials and answers are cleared."]);
  await expect(page.locator("#zsa-pe-bench table").first()).toContainText(ES["No trials yet."]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-pe-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/physics/unit-9-waves/the-photoelectric-effect/"));
  await expect(page.locator("#zsa-pe-back")).toHaveAttribute("href", /unit-9-waves\/the-photoelectric-effect/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-pe-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      for (const n of [1, 2, 3, 4]) {
        await key(page, "part:" + n).click();
        if (n <= 3) await key(page, "lamp").click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-pe button, .zsa-pe-choice, .zsa-pe-chip, .zsa-pe input[type=range], summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
