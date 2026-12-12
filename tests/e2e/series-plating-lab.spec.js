"use strict";
// Series Plating Lab in the browser: the whole lab start to finish in English and Spanish with mistakes, focus on first
// load, the language switch in place, links, and layout and axe at phone and laptop sizes. Every test fails on console
// errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no
// Mexican Spanish. The numbers come from the model: 2.00 A for 15.0 min and 1.00 A for 30.0 min both pass
// 1.80 × 10³ C, depositing 0.593 g of copper and 2.01 g of silver.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../series-plating-lab/model.js");
const data = require("../../series-plating-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const LESSON = "science/ap-chemistry/unit-9-thermodynamics-and-electrochemistry/9-11-electrolysis-and-faradays-law/";
const RUN = model.run("2.00", "15.0");

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__spMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Run a copper cell and a silver cell|9\\.11 Electrolysis and Faraday's Law$|9\\.8 Galvanic \\(Voltaic\\) and Electrolytic Cells$|AP Chemistry$)/.test(text)) window.__spMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/series-plating-lab/" + query);
  await expect(page.locator("#zsa-sp-part1-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__spMissing)).toEqual([]);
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
// The page writes superscripts as real <sup> elements, so their textContent is plain: 10³ reads 103, Cu²⁺ reads Cu2+.
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻";
const dom = text => text.replace(/[⁰¹²³⁴-⁹⁺⁻]/g, c => "0123456789+−"[SUPS.indexOf(c)]);
const setting = (es, current, time) => t(es, "{current} A for {time} min", {current, time});
async function check(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}

for (const lang of ["en", "es"]) {
  test("the whole lab start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, es ? "?lang=es" : "");
    // Nothing takes focus on first load, and nothing has run yet.
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    await expect(page.locator("#zsa-sp-result")).toHaveText(tr(es, "The cells have not run yet."));
    await expect(page.locator("#zsa-sp-part2-title")).toHaveCount(0);
    await expect(page.locator(".zsa-sp-scene")).toHaveAttribute("role", "img");

    // Part 1: Run waits for both predictions.
    await key(page, "run").click();
    await expect(page.locator("#zsa-sp-runnote")).toHaveText(tr(es, "Make both predictions first. They are in part 1."));
    await expect(key(page, "run")).toBeFocused();
    await key(page, "pcharge:cu").check();
    await key(page, "pmass:same").check();
    await key(page, "current:2.00").click();
    await expect(key(page, "current:2.00")).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "current:1.00")).toHaveAttribute("aria-pressed", "false");
    await key(page, "time:15.0").click();
    await expect(page.locator("#zsa-sp-setread")).toHaveText(t(es, "Setting: {setting}.", {setting: setting(es, "2.00", "15.0")}));
    await key(page, "run").click();
    const masses = {q: model.cellText(RUN, "cu", "charge"), cu: model.cellText(RUN, "cu", "mass"), ag: model.cellText(RUN, "ag", "mass")};
    expect(masses).toEqual({q: "1.80 × 10³ C", cu: "0.593 g Cu", ag: "2.01 g Ag"});
    await expect(page.locator("#zsa-sp-live")).toHaveText(t(es, "Run done, {setting}. {q} passed through each cell. The copper cathode gained {cu} and the silver cathode gained {ag}.",
      Object.assign({setting: setting(es, "2.00", "15.0")}, masses)));
    await expect(page.locator("#zsa-sp-result")).toContainText(masses.ag);
    await expect(page.locator(".zsa-sp-scene title")).toContainText(masses.cu);
    await expect(key(page, "pcharge:cu")).toBeDisabled();

    // Part 2: the table one row at a time. The half-reactions appear at the first row that differs.
    const rows = page.locator("#zsa-sp-compare tbody tr");
    await expect(rows).toHaveCount(1);
    for (let n = 2; n <= 4; n++) { await key(page, "step").click(); await expect(rows).toHaveCount(n); }
    await expect(key(page, "step")).toBeFocused();
    await expect(page.locator("#zsa-sp-half")).toHaveCount(0);
    await expect(page.locator('#zsa-sp-compare tr[data-row="charge"]')).toContainText(tr(es, "Same"));
    await expect(page.locator("#zsa-sp-stepnote")).toContainText("96,485");
    await key(page, "step").click();
    await expect(rows).toHaveCount(5);
    await expect(page.locator("#zsa-sp-half")).toContainText(dom("Cu²⁺(aq) + 2e⁻ → Cu(s)"));
    await expect(page.locator("#zsa-sp-half")).toContainText(dom("Ag⁺(aq) + e⁻ → Ag(s)"));
    await expect(page.locator("#zsa-sp-half sup").first()).toHaveText("2+");
    const first = page.locator("#zsa-sp-compare tr.zsa-sp-firstdiff");
    await expect(first).toHaveCount(1);
    await expect(first).toHaveAttribute("data-row", "perIon");
    await expect(first).toContainText(tr(es, "Different: the first row that differs"));
    await key(page, "all").click();
    await expect(rows).toHaveCount(8);
    await expect(page.locator("#zsa-sp-results")).toBeFocused();
    await expect(page.locator('#zsa-sp-compare tr[data-row="mass"]')).toContainText("0.593 g Cu");
    await expect(page.locator('#zsa-sp-compare tr[data-row="mass"]')).toContainText("2.01 g Ag");

    // The predictions checked, then revised.
    await expect(page.locator("#zsa-sp-pfb-charge")).toHaveClass(/zsa-sp-feedback--retry/);
    await expect(page.locator("#zsa-sp-pfb-mass")).toContainText(dom(t(es, "You predicted the same mass. The same charge does not give the same mass: the silver cathode gained {ag} and the copper cathode gained {cu}.", masses)));
    await key(page, "check-rcharge").click();
    await expect(page.locator("#zsa-sp-fb-rcharge")).toContainText(tr(es, "Pick one answer."));
    await check(page, "rcharge", "ag");
    await expect(page.locator("#zsa-sp-fb-rcharge")).toContainText(tr(es, "Look at the charge row of the table again."));
    await expect(key(page, "check-rcharge")).toBeFocused();
    await check(page, "rcharge", "same");
    await expect(page.locator("#zsa-sp-fb-rcharge")).toContainText(dom(t(es, "Right. The cells are in series, so the same charge, {q}, passes through both.", masses)));
    await expect(page.locator("#zsa-sp-fb-rcharge")).toBeFocused();
    await check(page, "rmass", "ag");
    await expect(page.locator("#zsa-sp-fb-rmass")).toHaveClass(/zsa-sp-feedback--good/);

    // Part 3: save, a repeated save, then the same charge another way.
    await key(page, "save").click();
    await expect(page.locator("#zsa-sp-live")).toHaveText(t(es, "Saved run {n}: {setting}, {q}.", {n: 1, setting: setting(es, "2.00", "15.0"), q: masses.q}));
    await expect(page.locator(".zsa-sp-hint")).toBeVisible();
    await key(page, "save").click();
    await expect(page.locator("#zsa-sp-savenote")).toHaveText(tr(es, "This setting is already saved. Pick another current and time, run the cells, then save."));
    await key(page, "current:1.00").click();
    await key(page, "time:30.0").click();
    await key(page, "run").click();
    await key(page, "save").click();
    await expect(page.locator("#zsa-sp-saved tbody tr")).toHaveCount(2);
    await expect(page.locator("#zsa-sp-saved tbody tr.zsa-sp-match")).toHaveCount(2);
    await expect(page.locator("#zsa-sp-saved")).toContainText(tr(es, "(same charge)"));
    await check(page, "compare", "current");
    await expect(page.locator("#zsa-sp-fb-compare")).toContainText(tr(es, "Look at the saved runs table: the masses match. The larger current ran for a shorter time."));
    await check(page, "compare", "same");
    await expect(page.locator("#zsa-sp-fb-compare")).toHaveClass(/zsa-sp-feedback--good/);
    await expect(page.locator("#zsa-sp-part4-title")).toBeFocused();

    // Part 4: one wrong answer each, then right.
    for (const [id, wrong, note] of [["series", "ions", "The ions are different: Cu²⁺ in cell 1 and Ag⁺ in cell 2. Look at the circuit: the current has only one path."],
      ["moles", "molar", "Molar mass turns moles into grams. It does not change the moles. Look at the row Electrons per metal ion."],
      ["factor", "perion", "That gives twice the moles of silver, a factor of 2. The heavier silver atoms add the rest."]]) {
      await check(page, id, wrong);
      await expect(page.locator("#zsa-sp-fb-" + id)).toContainText(dom(tr(es, note)));
      await check(page, id, id);
      await expect(page.locator("#zsa-sp-fb-" + id)).toHaveClass(/zsa-sp-feedback--good/);
    }
    await expect(key(page, "factor:factor")).toBeDisabled();
    await expect(page.locator("#zsa-sp-task")).toContainText(tr(es, "Cells in series pass the same charge. The mass each cathode gains depends on the electrons per metal ion and on the metal's molar mass."));

    // Copy my data
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-sp-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    for (const s of [tr(es, "Series Plating Lab"), tr(es, "More charge passes through the copper cell."), "0.009328 mol Cu, 0.593 g Cu", "0.01866 mol Ag, 2.01 g Ag",
      t(es, "Runs {a} and {b}: the same masses", {a: 1, b: 2}), setting(es, "1.00", "30.0") + ": 1.80 × 10³ C, 0.593 g Cu, 2.01 g Ag"]) expect(copied).toContain(s);
    await finish(page);
  });
}

test("the language switches in place and keeps the runs and answers", async ({page}) => {
  await open(page, "");
  await key(page, "pcharge:same").check();
  await key(page, "pmass:ag").check();
  await key(page, "run").click();
  await key(page, "all").click();
  await key(page, "save").click();
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("#zsa-sp-part1-title")).toHaveText(ES["Predict"]);
  await expect(key(page, "pcharge:same")).toBeChecked();
  await expect(page.locator("#zsa-sp-compare tbody tr")).toHaveCount(8);
  await expect(page.locator("#zsa-sp-saved tbody tr")).toHaveCount(1);
  await expect(page.locator("#zsa-sp-pfb-charge")).toContainText(ES["Correct."]);
  await expect(page.locator(".zsa-sp-assume h2")).toHaveText(ES["What the model assumes"]);
  await expect(page.locator("#zsa-sp-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "clear").click();
  await expect(page.locator("#zsa-sp-live")).toHaveText(ES["Saved runs cleared."]);
  await expect(page.locator("#zsa-sp-saved")).toContainText(ES["No saved runs yet."]);
  await finish(page);
});

test("a saved run with no same-charge partner says so", async ({page}) => {
  await open(page, "");
  await key(page, "pcharge:same").check();
  await key(page, "pmass:ag").check();
  await key(page, "current:0.500").click();
  await key(page, "time:15.0").click();
  await key(page, "run").click();
  await key(page, "all").click();
  await key(page, "save").click();
  await expect(page.locator("#zsa-sp-alone")).toContainText("No other current and time passes 4.50 × 10");
  await expect(page.locator("#zsa-sp-alone")).toContainText("such as 1.00 A for 30.0 min");
  await expect(page.locator(".zsa-sp-hint")).toHaveCount(1);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-sp-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/ap-chemistry/unit-9-thermodynamics-and-electrochemistry/9-8-galvanic-voltaic-and-electrolytic-cells/"));
  await expect(page.locator("#zsa-sp-back")).toHaveAttribute("href", /9-8-galvanic-voltaic-and-electrolytic-cells/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-sp-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      await open(page, lang === "es" ? "?lang=es" : "");
      const look = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways " + label).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-sp button, .zsa-sp-choice, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets " + label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      await look("before a run");
      await key(page, "pcharge:cu").check();
      await key(page, "pmass:cu").check();
      await key(page, "run").click();
      await key(page, "step").click();
      await look("first step");
      await key(page, "all").click();
      await key(page, "save").click();
      await key(page, "current:2.00").click();
      await key(page, "time:15.0").click();
      await key(page, "run").click();
      await key(page, "save").click();
      await check(page, "compare", "time");
      await check(page, "series", "supply");
      await page.locator("details.zsa-sp-model summary").click();
      await look("every part");
      await finish(page);
    });
  }
}
