"use strict";
// Gas Discharge Tube Lab in the browser: all four parts start to finish in English and Spanish with mistakes, the
// marker and its readout, a new run, the language switch, links, and layout and axe at phone and laptop sizes. Every
// test fails on console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to
// translate that has no Mexican Spanish. The unknown tubes come from the model for seed 1234.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../gas-discharge-lab/model.js");
const data = require("../../gas-discharge-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__gdMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Turn on discharge tubes|Emission Spectra$|Chemistry$)/.test(text)) window.__gdMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/gas-discharge-lab/" + query);
  await expect(page.locator("#zsa-gd-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__gdMissing)).toEqual([]);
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
const NAME = {h: "hydrogen", he: "helium", ne: "neon", hg: "mercury", na: "sodium"};
const CAP = {h: "Hydrogen", he: "Helium", ne: "Neon", hg: "Mercury", na: "Sodium"};
// Turn on a tube and record every line with Next line and Record this line.
async function recordAll(page, which) {
  await key(page, "tube:" + which).click();
  // The power button is the primary button only while the power supply is off.
  if (/zsa-btn--primary/.test(await key(page, "power").getAttribute("class"))) await key(page, "power").click();
  await page.locator("#zsa-gd-marker").fill("400");
  for (const nm of model.wavelengths(RUN, which)) {
    await key(page, "next-line").click();
    await expect(page.locator("#zsa-gd-readout")).toContainText(nm + " nm");
    await key(page, "record").click();
  }
}
async function check(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}

for (const lang of ["en", "es"]) {
  test("all four parts start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect(RUN).toEqual({seed: 1234, a: "h", b: ["ne", "na"]});
    await expect(page.locator("#zsa-gd-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: the five known gases go into the reference table, then the helium or sodium check.
    const ref = page.locator("#zsa-gd-bench table").first();
    await expect(ref).toContainText(tr(es, "Not observed yet"));
    await expect(page.locator(".zsa-gd-spectrum title")).toContainText(tr(es, "Spectroscope view from 400 to 700 nm: dark. Turn on the power supply to see the lines."));
    for (const id of model.ORDER) {
      await key(page, "gas:" + id).click();
      await expect(key(page, "gas:" + id)).toHaveAttribute("aria-pressed", "true");
      await key(page, "power").click();
      const list = model.GASES[id].lines.map(l => l[0]).join(", ");
      await expect(ref.locator("tr", {has: page.locator("th", {hasText: tr(es, CAP[id])})})).toContainText(list);
      await expect(page.locator(".zsa-gd-observe")).toContainText(list + " nm");
      await expect(page.locator("#zsa-gd-live")).toContainText(t(es, "The {gas} tube glows {glow}. Its bright lines are at {list}. They are in the reference table.", {gas: tr(es, NAME[id]), glow: tr(es, {h: "pink-purple", he: "pale pinkish orange", ne: "bright red-orange", hg: "pale blue-violet", na: "yellow-orange"}[id]), list: list + " nm"}));
    }
    await expect(page.locator(".zsa-gd-scene title").first()).toContainText(tr(es, "The power supply is on. The tube glows {glow}.").split("{glow}")[0]);
    await check(page, "pattern", "glow");
    await expect(page.locator("#zsa-gd-fb-pattern")).toContainText(tr(es, "Two gases can glow similar colors. Compare the lines, not just the glow."));
    await check(page, "pattern", "right");
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: Unknown A (hydrogen). Recording needs the power on; naming needs every line.
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await key(page, "record").click();
    await expect(page.locator("#zsa-gd-recordnote")).toHaveText(tr(es, "Turn on the power supply first."));
    await key(page, "power").click();
    await page.locator("#zsa-gd-marker").fill("550");
    await key(page, "record").click();
    await expect(page.locator("#zsa-gd-recordnote")).toHaveText(tr(es, "No bright line under the marker. Move it onto a line, or use Next line."));
    await check(page, "ida", "h");
    await expect(page.locator("#zsa-gd-fb-ida")).toContainText(t(es, "Record every bright line of {tube} first. Move the marker across the whole scale. Lines recorded so far: {n}.", {tube: tr(es, "Unknown A"), n: 0}));
    await recordAll(page, "a");
    await key(page, "record").click();
    await expect(page.locator("#zsa-gd-recordnote")).toHaveText(t(es, "The line at {nm} nm is already recorded.", {nm: 656}));
    await check(page, "ida", "he");
    await expect(page.locator("#zsa-gd-fb-ida")).toContainText(t(es, "The {gas} tube has a line at {nm} nm that {tube} does not have. One missing line rules a gas out.", {gas: tr(es, "helium"), nm: 447, tube: tr(es, "Unknown A")}));
    await check(page, "ida", "h");
    await expect(page.locator("#zsa-gd-fb-ida")).toContainText(tr(es, "Correct."));
    // Unknown B (neon and sodium): two gases, then the right two.
    await recordAll(page, "b");
    await expect(page.locator("#zsa-gd-bench table").nth(1)).toContainText(model.wavelengths(RUN, "b").join(", "));
    await key(page, "idb:ne").click();
    await key(page, "check-idb").click();
    await expect(page.locator("#zsa-gd-fb-idb")).toContainText(tr(es, "Pick exactly two gases."));
    await key(page, "idb:h").click();
    await key(page, "check-idb").click();
    await expect(page.locator("#zsa-gd-fb-idb")).toContainText(t(es, "The {gas} tube has a line at {nm} nm that {tube} does not have. One missing line rules a gas out.", {gas: tr(es, "hydrogen"), nm: 410, tube: tr(es, "Unknown B")}));
    await key(page, "idb:h").click();
    await key(page, "idb:na").click();
    await key(page, "check-idb").click();
    await expect(page.locator("#zsa-gd-fb-idb")).toContainText(tr(es, "Correct."));
    await expect(page.locator("#zsa-gd-bench table").nth(1)).toContainText(t(es, "{first} and {second}", {first: tr(es, "Neon"), second: tr(es, "sodium")}));
    await key(page, "next").click();

    // Part 3: the brightest line of Unknown A (hydrogen, 656 nm), one wrong step, and hydrogen's biggest drop.
    const L = model.light(656);
    await expect(page.locator("#zsa-gd-task")).toContainText(t(es, "The brightest line of Unknown A is at {nm} nm. Find the energy of one photon of this light, one step at a time.", {nm: 656}));
    await check(page, "meters", "nine");
    await expect(page.locator("#zsa-gd-fb-meters")).toContainText(tr(es, "Moving the decimal two places left makes the number smaller, so the exponent goes up by two: from −9 to −7."));
    await check(page, "meters", "right");
    await expect(page.locator("#zsa-gd-fb-meters")).toContainText("6.56 × 10⁻⁷ m");
    await check(page, "frequency", "right");
    await expect(page.locator("#zsa-gd-fb-frequency")).toContainText("4.57 × 10¹⁴ s⁻¹");
    await check(page, "energy", "lambda");
    await expect(page.locator("#zsa-gd-fb-energy")).toContainText(tr(es, "That is h × λ. Use the frequency: E = hν."));
    await check(page, "energy", "right");
    await expect(page.locator("#zsa-gd-fb-energy")).toContainText(L.energy.right);
    expect(L.energy.right).toBe("3.03 × 10⁻¹⁹ J");
    await check(page, "most", "right");
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: the builder. A wrong reasoning blank first, then all right.
    const pick = (name, value) => key(page, "zsa-gd-cer-" + name + ":" + value).check();
    await pick("first", "ne"); await pick("second", "na");
    await pick("count", String(model.wavelengths(RUN, "b").length)); await pick("missing", "none");
    await pick("levels", "levels"); await pick("gap", "speed"); await pick("set", "wavelengths");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-gd-cer-note")).toHaveText(tr(es, "Photon energy = the energy gap between the two levels, not a little more and not a little less."));
    await pick("gap", "gap");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-gd-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-gd-datatable");
    await expect(table).toContainText(t(es, "Unknown B contains {first}. It also contains {second}.", {first: tr(es, "Neon"), second: tr(es, "sodium")}));
    await expect(table).toContainText("λ = 6.56 × 10⁻⁷ m; ν = 4.57 × 10¹⁴ s⁻¹; E = 3.03 × 10⁻¹⁹ J");
    await expect(table).toContainText("gas-discharge-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-gd-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("410, 434, 486, 656 nm");
    await finish(page);
  });
}

test("the marker: the slider, Next and Previous line, and what the readout and the drawing say", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "gas:hg").click();
  const range = page.locator("#zsa-gd-marker");
  await expect(range).toHaveAttribute("aria-valuetext", "Marker at 550 nm. The tube is off.");
  await key(page, "next-line").click();
  await expect(page.locator("#zsa-gd-live")).toHaveText("Turn on the power supply first.");
  await key(page, "power").click();
  await expect(page.locator(".zsa-gd-spectrum title")).toContainText("5 bright lines, at 405, 436, 546, 577, 579 nm.");
  await range.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#zsa-gd-readout")).toHaveText("Marker at 546 nm. On a green line at 546 nm.");
  await expect(range).toHaveAttribute("aria-valuetext", "Marker at 546 nm. On a green line at 546 nm.");
  await expect(range).toBeFocused();
  await key(page, "next-line").click();
  await expect(page.locator("#zsa-gd-readout")).toHaveText("Marker at 577 nm. On a yellow line at 577 nm.");
  await key(page, "next-line").click(); await key(page, "next-line").click();
  await expect(page.locator("#zsa-gd-live")).toHaveText("No more lines to the right.");
  await key(page, "prev-line").click();
  await expect(page.locator("#zsa-gd-readout")).toHaveText("Marker at 577 nm. On a yellow line at 577 nm.");
  // Unknown tubes do not list their lines in the drawing's title.
  await key(page, "part:2").click();
  await key(page, "power").click();
  await expect(page.locator(".zsa-gd-spectrum title")).toContainText("Spectroscope view from 400 to 700 nm: 4 bright lines. Use Next line to move the marker from line to line.");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the lines", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  await key(page, "part:2").click();
  await key(page, "power").click();
  await page.locator("#zsa-gd-marker").fill("400");
  await key(page, "next-line").click();
  await key(page, "record").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-gd-task-title")).toHaveText("Identifica los desconocidos");
  const first = model.wavelengths(model.generate(seed), "a")[0];
  await expect(page.locator("#zsa-gd-bench table").nth(1)).toContainText(String(first));
  await expect(page.locator("#zsa-gd-back")).toHaveAttribute("href", "https://zornscience.org/es/science/chemistry/unit-2-quantum/emissions-spectra/");
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-gd-live")).toHaveText("Ensayo nuevo. Los tubos desconocidos son nuevos y se borraron tus líneas y respuestas.");
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-gd-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-2-quantum/emissions-spectra/");
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/ap-chemistry/unit-3-properties-of-substances-and-mixtures/3-11-spectroscopy-and-the-electromagnetic-spectrum/"));
  await expect(page.locator("#zsa-gd-back")).toHaveAttribute("href", /3-11-spectroscopy/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-gd-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-2-quantum/emissions-spectra/");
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
        if (n <= 2) await key(page, "power").click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-gd button, .zsa-gd-choice, .zsa-gd-chip, .zsa-gd input[type=range], summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
