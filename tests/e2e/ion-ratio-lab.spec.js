"use strict";
// Ion Ratio Lab in the browser: all four parts start to finish in English and Spanish with mistakes, a new run, the
// language switch, links, and layout and axe at phone and laptop sizes. Every test fails on console errors or
// warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican
// Spanish. The Part 3 round comes from the model for seed 1234.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../ion-ratio-lab/model.js");
const data = require("../../ion-ratio-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const ROUND = model.generate(1234).round;

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__irMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Move valence electrons from metal|Lewis Structures$|Predicting Charge$|Binary Compounds$|Chemistry$)/.test(text)) window.__irMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.goto("/ion-ratio-lab/" + query);
  await expect(page.locator("#zsa-ir-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__irMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tr = (es, text) => es ? ES[text] : text;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k]);
async function times(page, k, n) { for (let i = 0; i < n; i++) await key(page, k).click(); }
async function formula(page, id, f) {
  await key(page, id + ":" + f).check();
  await key(page, "check-" + id).click();
}
async function bank(page, picks) {
  for (const [name, value] of Object.entries(picks)) await key(page, "zsa-ir-cer-" + name + ":" + value).check();
  await key(page, "check-cer").click();
}
const RIGHT = {formula: "right", lose: "3", gain: "2", lost: "6", gained: "6", moved: "transferred", match: "equal", sum: "zero", why: "opposite"};

for (const lang of ["en", "es"]) {
  test("all four parts start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    await expect(page.locator("#zsa-ir-runbar")).toContainText(fill(tr(es, "Run number {n}"), {n: 1234}));
    const lost = page.locator('[data-zsa-key="lost"]'), gained = page.locator('[data-zsa-key="gained"]');

    // Part 1, sodium and chlorine: one electron balances it.
    await key(page, "nonmetal:0").click();
    await expect(page.locator("#zsa-ir-live")).toContainText(fill(tr(es, "Balanced: electrons lost = electrons gained = {n}."), {n: 1}));
    await expect(lost).toHaveText("1"); await expect(gained).toHaveText("1");
    await formula(page, "f1-na-cl", "NaCl");
    await key(page, "next").click();
    // Magnesium and chlorine: a second electron into a full chlorine is refused, then a second chlorine atom.
    await key(page, "nonmetal:0").click();
    await key(page, "nonmetal:0").click();
    await expect(page.locator("#zsa-ir-note")).toContainText(es ? "Agrega un átomo de cloro." : "Add a chlorine atom.");
    await key(page, "atoms-x-up").click();
    await expect(lost).toHaveText("0");
    await times(page, "nonmetal:0", 1); await times(page, "nonmetal:1", 1);
    await formula(page, "f1-mg-cl", "Mg₂Cl");
    await expect(page.locator("#zsa-ir-fb-f1-mg-cl")).toContainText(fill(tr(es, "The subscripts are the wrong way around. Check the charges: {check}."), {check: "2(+2) + (−1) = +3"}));
    await formula(page, "f1-mg-cl", "MgCl₂");
    await key(page, "next").click();
    // Potassium and sulfur.
    await key(page, "atoms-m-up").click();
    await times(page, "nonmetal:0", 2);
    await formula(page, "f1-k-s", "K₂S");
    await key(page, "next").click();
    // Magnesium and nitrogen: one of each runs out of electrons, then 3 and 2.
    await times(page, "nonmetal:0", 2);
    await key(page, "nonmetal:0").click();
    await expect(page.locator("#zsa-ir-note")).toContainText(es ? "Agrega un átomo de magnesio." : "Add a magnesium atom.");
    await times(page, "atoms-m-up", 2); await key(page, "atoms-x-up").click();
    await times(page, "nonmetal:0", 3); await times(page, "nonmetal:1", 3);
    await expect(lost).toHaveText("6"); await expect(gained).toHaveText("6");
    await expect(key(page, "metal:2")).toContainText(fill(tr(es, "Gave {n}"), {n: 2}));
    await formula(page, "f1-mg-n", "Mg₃N₂");
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: calcium oxide with two of each first (fits, but not the fewest pieces).
    await key(page, "pieces-m-up").click(); await key(page, "pieces-x-up").click();
    await key(page, "check-fit").click();
    await expect(page.locator("#zsa-ir-fb-fit")).toContainText(fill(tr(es, "The edges fit, but you can use fewer pieces. Divide both numbers by {g}: a formula uses the smallest whole-number ratio."), {g: 2}));
    await key(page, "pieces-m-down").click(); await key(page, "pieces-x-down").click();
    await key(page, "check-fit").click();
    await expect(page.locator("#zsa-ir-cutout-title")).toContainText(fill(tr(es, "Tabs: {n}. Notches: {n}. The edges fit."), {n: 2}));
    await key(page, "next").click();
    await times(page, "pieces-x-up", 2); await key(page, "check-fit").click(); await key(page, "next").click();
    // Lithium nitride: one of each leaves an empty notch first.
    await key(page, "check-fit").click();
    await expect(page.locator("#zsa-ir-fb-fit")).toContainText(fill(tr(es, "Notches are empty, so the total charge is negative: {check}. Add a cation cutout or remove an anion cutout."), {check: "(+1) + (−3) = −2"}));
    await expect(page.locator(".zsa-ir-gap")).toHaveCount(1);
    await times(page, "pieces-m-up", 2); await key(page, "check-fit").click(); await key(page, "next").click();
    await key(page, "pieces-m-up").click(); await times(page, "pieces-x-up", 2); await key(page, "check-fit").click();
    await expect(page.locator('[data-zsa-key="total"]')).toHaveText("2(+3) + 3(−2) = 0");
    await expect(key(page, "pieces-m-up")).toHaveAttribute("aria-disabled", "true");
    await key(page, "next").click();

    // Part 3: the seeded round, the first compound wrong on the first try.
    for (let i = 0; i < ROUND.length; i++) {
      await expect(page.locator("#zsa-ir-bench h2")).toHaveText(fill(tr(es, "Compound {i} of {n}"), {i: i + 1, n: 6}));
      if (i === 0) {
        await formula(page, "f3-0", model.choices(ROUND[0]).find(c => c.key === "swap").formula);
        await expect(page.locator("#zsa-ir-fb-f3-0")).toContainText(es ? "El magnesio forma Mg2+" : "Magnesium forms Mg2+");
      }
      await formula(page, "f3-" + i, model.answer(ROUND[i]));
      await expect(page.locator(".zsa-ir-cutouts")).toHaveCount(1);
      await key(page, "next").click();
    }

    // Part 4: a wrong reasoning blank first, then all right.
    await bank(page, Object.assign({}, RIGHT, {moved: "shared"}));
    await expect(page.locator(".zsa-ir-cer-note")).toHaveText(tr(es, "In an ionic bond, electrons move from the metal to the nonmetal. They are not shared."));
    await bank(page, RIGHT);
    await expect(page.locator("#zsa-ir-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    for (const n of [1, 2, 3, 4]) await expect(key(page, "part:" + n)).toContainText(tr(es, "(done)"));

    // Copy my data has every formula, the score and the explanation.
    const copied = await page.locator("#zsa-ir-datatable").innerText();
    for (const v of ["NaCl", "MgCl₂", "K₂S", "Mg₃N₂", "CaO", "AlCl₃", "Li₃N", "Al₂O₃"].concat(ROUND.map(model.answer), ["seed=1234"])) expect(copied).toContain(v);
    expect(copied).toContain(fill(tr(es, "{score} of {n}"), {score: 5, n: 6}));
    expect(copied).toContain(es ? "las cargas opuestas se atraen" : "opposite charges attract");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-ir-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    await finish(page);
  });
}

test("formulas and charges use true subscripts and superscripts, and the atoms are named in words", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "pair:mg-n").click();
  await expect(key(page, "metal:0")).toContainText("Magnesium atom 1. Valence electrons left to give: 2. Giving electrons now.");
  await expect(key(page, "metal:0")).toHaveAttribute("aria-pressed", "true");
  await expect(key(page, "nonmetal:0")).toContainText("Nitrogen atom 1. Valence electrons: 5. Still needs: 3.");
  await key(page, "atoms-m-up").click();
  await key(page, "metal:1").click();
  await expect(key(page, "metal:1")).toHaveAttribute("aria-pressed", "true");
  await times(page, "nonmetal:0", 3);
  await expect(key(page, "metal:1")).toContainText("Magnesium ion 2: it gave all its valence electrons.");
  await expect(key(page, "metal:0")).toContainText("Valence electrons left to give: 1. Giving electrons now.");
  await expect(key(page, "nonmetal:0")).toContainText("Nitride ion 1: 8 valence electrons, an octet.");
  await key(page, "part:3").click();
  await expect(page.locator(".zsa-ir-choices sub").first()).toBeVisible();
  await key(page, "part:2").click();
  await expect(page.locator(".zsa-ir-steplabel").first()).toContainText("Calcium ion cutouts");
  await expect(page.locator(".zsa-ir-steplabel sup").first()).toHaveText("2+");
  await finish(page);
});

test("a new run asks first once there is part 3 work, and the language switches in place", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const first = new URL(page.url()).searchParams.get("seed");
  await key(page, "nonmetal:0").click();
  await key(page, "part:3").click();
  await page.locator(".zsa-ir-choices input").first().check();
  await page.locator('[data-zsa-key="check-f3-0"]').click();
  await key(page, "new").click();
  await expect(page.locator("#zsa-ir-confirm")).toBeVisible();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + first));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + first));
  await expect(page.locator("#zsa-ir-task-title")).toHaveText(ES["Predict the formula"]);
  await key(page, "part:1").click();
  await expect(page.locator('[data-zsa-key="lost"]')).toHaveText("1");
  await expect(page.locator("#zsa-ir-back")).toHaveAttribute("href", /\/es\/science\/chemistry\/unit-3-ionic-bonding\/lewis-structures\//);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page).not.toHaveURL(new RegExp("seed=" + first + "(&|$)"));
  await finish(page);
});

test("links: back to the lesson, a safe from=, and an unsafe one ignored", async ({page}) => {
  await open(page, "?seed=5&from=" + encodeURIComponent("https://zornscience.org/science/chemistry/unit-3-ionic-bonding/binary-compounds/"));
  await expect(page.locator("#zsa-ir-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-3-ionic-bonding/binary-compounds/");
  await page.goto("/ion-ratio-lab/?seed=5&from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-ir-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-3-ionic-bonding/lewis-structures/");
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      const check = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " sideways").toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("main button, main summary, .zsa-ir-choice, .zsa-ir-chip"))
          .filter(b => b.offsetParent && !b.closest(".zsa-about, footer")).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      await key(page, "pair:mg-n").click();
      await times(page, "atoms-m-up", 2); await key(page, "atoms-x-up").click();
      await times(page, "nonmetal:0", 3); await times(page, "nonmetal:1", 2);
      await check("part 1");
      await key(page, "part:2").click();
      await key(page, "pair:al-o").click();
      await key(page, "pieces-x-up").click();
      await key(page, "check-fit").click();
      await check("part 2");
      await key(page, "part:3").click();
      await formula(page, "f3-0", model.answer(ROUND[0]));
      await check("part 3");
      await key(page, "part:4").click();
      await bank(page, RIGHT);
      await check("part 4");
      await finish(page);
    });
  }
}
