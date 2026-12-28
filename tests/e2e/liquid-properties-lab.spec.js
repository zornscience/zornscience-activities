"use strict";
// Properties of Liquids Lab in the browser: all five parts start to finish in English and Spanish with mistakes, the
// trial animation, a new run, the language switch, links, and layout and axe at phone and laptop sizes. Every test
// fails on console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to
// translate that has no Mexican Spanish. The numbers come from the model for seed 1234.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../liquid-properties-lab/model.js");
const data = require("../../liquid-properties-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const deg = v => v.toFixed(1) + " °C";

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__lqMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Count drops of water|Properties Due to IMF$|Types of IMF$|Chemistry$)/.test(text)) window.__lqMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (!opts.motion) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/liquid-properties-lab/" + query);
  await expect(page.locator("#zsa-lq-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__lqMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tr = (es, text) => es ? ES[text] : text;
async function trials(page, ids) {
  for (const id of ids) { await key(page, "liquid:" + id).click(); await key(page, "act").click(); }
}
async function bank(page, which, picks) {
  for (const [name, value] of Object.entries(picks)) await key(page, "zsa-lq-" + which + "-" + name + ":" + value).check();
  await key(page, "check-" + which).click();
}
const row = (page, table, name) => table.locator("tr", {has: page.locator("th", {hasText: new RegExp("^" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).first();

for (const lang of ["en", "es"]) {
  test("all five parts start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    await expect(page.locator("#zsa-lq-runbar")).toContainText(tr(es, "Run number {n}").replace("{n}", "1234"));
    await expect(page.locator("#zsa-lq-runbar")).toContainText("21.1");

    // Part 1: drops on a penny. Each count goes into the table and the live region.
    await trials(page, model.FOUR);
    await expect(page.locator("#zsa-lq-live")).toContainText(String(RUN.drops.oil));
    const pennies = page.locator("#zsa-lq-bench table").first();
    for (const [id, cap] of [["water", "Water"], ["acetone", "Acetone"], ["ipa", "Isopropyl alcohol"], ["oil", "Mineral oil"]]) {
      await expect(row(page, pennies, tr(es, cap))).toContainText(String(RUN.drops[id]));
    }
    await expect(page.locator(".zsa-lq-observe")).toContainText(tr(es, "Runs off the edge after only a few drops."));
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: evaporation. The start, the lowest temperature and the drop for each liquid.
    await trials(page, model.FOUR);
    const evap = page.locator("#zsa-lq-bench table").first();
    await expect(row(page, evap, tr(es, "Acetone"))).toContainText(RUN.dt.acetone.toFixed(1));
    await expect(row(page, evap, tr(es, "Acetone"))).toContainText(model.lowest(RUN, "acetone").temp.toFixed(1));
    await expect(row(page, evap, tr(es, "Water"))).toContainText(RUN.dt.water.toFixed(1));
    await expect(page.locator("#zsa-lq-live")).toContainText(deg(RUN.dt.oil));
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: mixing, then the check with a wrong first try.
    await trials(page, model.MIXERS);
    await expect(page.locator("#zsa-lq-scene-title")).toContainText(tr(es, "There are two layers: clear mineral oil floats on top of the blue water."));
    const mix = page.locator("#zsa-lq-bench table").first();
    await expect(row(page, mix, tr(es, "Mineral oil"))).toContainText(tr(es, "Does not mix: two layers, oil on top"));
    await expect(row(page, mix, tr(es, "Acetone"))).toContainText(tr(es, "Mixes: one layer"));
    await key(page, "mix:heavy").check();
    await key(page, "check-mix").click();
    await expect(page.locator("#zsa-lq-fb-mix")).toContainText(tr(es, "The oil floats on top, so it is less dense than water. Mixing depends on polarity, not on how heavy the molecules are."));
    await expect(key(page, "part:3")).not.toContainText(tr(es, "(done)"));
    await key(page, "mix:right").check();
    await key(page, "check-mix").click();
    await expect(page.locator("#zsa-lq-fb-mix")).toContainText(es ? "Correcto." : "Right.");
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: the alcohol series, then the check with a wrong first try.
    await trials(page, model.ALCOHOLS);
    const series = page.locator("#zsa-lq-bench table").first();
    for (const [id, cap] of [["methanol", "Methanol"], ["ethanol", "Ethanol"], ["propanol", "1-Propanol"], ["butanol", "1-Butanol"]]) {
      await expect(row(page, series, tr(es, cap))).toContainText(RUN.dt[id].toFixed(1));
    }
    await key(page, "series:hbond").check();
    await key(page, "check-series").click();
    await expect(page.locator("#zsa-lq-fb-series")).toContainText(tr(es, "Every alcohol in the series has an O-H group, so every one can form hydrogen bonds."));
    await key(page, "series:right").check();
    await key(page, "check-series").click();
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 5: the pair builder with a wrong IMF for acetone first; the series builder right away.
    await bank(page, "pair", {dir: "stronger", more: "water", cooled: "acetone", water: "hbond", acetone: "hbond", cohesion: "more", speed: "slower"});
    const pair = page.locator(".zsa-lq-builder").first();
    await expect(pair.locator(".zsa-lq-cer-note")).toHaveText(tr(es, "Acetone is polar, but its H atoms are bonded to C, not to N, O or F. So its strongest IMF is dipole-dipole."));
    await key(page, "zsa-lq-pair-acetone:dipole").check();
    await key(page, "check-pair").click();
    await expect(pair).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(pair.locator(".zsa-lq-sentence").nth(1)).toContainText(deg(RUN.dt.acetone));
    await expect(pair.locator(".zsa-lq-sentence").nth(1)).toContainText(es ? "el agua sostuvo más gotas (36 gotas)" : "water held more drops (36 drops)");
    await bank(page, "series", {dir: "decreases", fast: "methanol", slow: "butanol", imf: "hbond", ldf: "stronger", speed: "slower"});
    const seriesBuilder = page.locator(".zsa-lq-builder").nth(1);
    await expect(seriesBuilder).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(seriesBuilder.locator(".zsa-lq-sentence").nth(1)).toContainText(es ? "el metanol enfrió más el sensor (11.3 °C) y el 1-butanol lo enfrió menos (2.8 °C)"
      : "methanol cooled the probe the most (11.3 °C) and 1-butanol cooled it the least (2.8 °C)");
    await expect(key(page, "part:5")).toContainText(tr(es, "(done)"));

    // Copy my data has every number and both explanations.
    const copied = await page.locator("#zsa-lq-datatable").innerText();
    for (const v of ["36", deg(RUN.dt.acetone), deg(RUN.dt.butanol), deg(RUN.dt.methanol), "seed=1234"]) expect(copied).toContain(v);
    expect(copied).toContain(es ? "la rapidez de evaporación disminuye" : "the evaporation rate decreases");
    expect(copied).toContain(tr(es, "Does not mix: two layers, oil on top"));
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-lq-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    await finish(page);
  });
}

test("evidence waits for the trials, and the reasoning note names the first wrong blank", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "part:5").click();
  await bank(page, "series", {dir: "increases", fast: "methanol", slow: "butanol", imf: "hbond", ldf: "weaker", speed: "faster"});
  const notes = page.locator(".zsa-lq-builder").nth(1).locator(".zsa-lq-cer-note");
  await expect(notes.nth(0)).toHaveText("Look at your results. A bigger temperature drop means faster evaporation.");
  await expect(notes.nth(1)).toHaveText("Run all four alcohols in part 4 first, then choose from your results.");
  await expect(notes.nth(2)).toHaveText("More electrons means stronger London dispersion forces.");
  await expect(page.locator(".zsa-lq-builder").nth(1).locator(".zsa-lq-sentence").nth(1)).toContainText("(____)");
  await expect(page.locator("#zsa-lq-datatable")).toHaveCount(0);
  await finish(page);
});

test("a trial plays with normal motion: the button waits, and the probe ends at the lab values", async ({page}) => {
  await open(page, "?seed=1234", {motion: true});
  await key(page, "part:2").click();
  await key(page, "liquid:acetone").click();
  await key(page, "act").click();
  await expect(key(page, "act")).toHaveAttribute("aria-disabled", "true");
  await expect(key(page, "act")).toContainText("Running. Please wait.");
  await key(page, "act").click();
  await expect(key(page, "act")).toContainText("Watch it again", {timeout: 12000});
  await expect(key(page, "clock")).toHaveText("240");
  await expect(key(page, "reading")).toHaveText(model.temp(RUN, "acetone", 240).toFixed(1));
  await expect(page.locator("#zsa-lq-scene-title")).toContainText("The lowest so far is " + deg(model.lowest(RUN, "acetone").temp) + ".");
  // The penny counts up drop by drop.
  await key(page, "part:1").click();
  await key(page, "liquid:water").click();
  await key(page, "act").click();
  await expect(key(page, "act")).toContainText("Running. Please wait.");
  await expect(key(page, "act")).toContainText("Watch it again", {timeout: 12000});
  await expect(key(page, "count")).toHaveText(String(RUN.drops.water));
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const first = new URL(page.url()).searchParams.get("seed");
  await trials(page, ["water"]);
  await key(page, "new").click();
  await expect(page.locator("#zsa-lq-confirm")).toBeVisible();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + first));
  await trials(page, ["acetone"]);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + first));
  await expect(page.locator("#zsa-lq-task-title")).toHaveText(ES["Drops on a penny"]);
  await expect(page.locator(".zsa-lq-observe")).toContainText(ES["Makes a low, flat dome, then spills."]);
  await expect(key(page, "act")).toContainText("Verlo otra vez");
  await key(page, "liquid:water").click();
  await expect(key(page, "act")).toContainText("Verlo otra vez");
  await key(page, "liquid:oil").click();
  await expect(key(page, "act")).toContainText("Agrega gotas del aceite mineral a la moneda");
  await expect(page.locator("#zsa-lq-back")).toHaveAttribute("href", /\/es\/science\/chemistry\/unit-4-covalent-bonding\/properties-due-to-imf\//);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page).not.toHaveURL(new RegExp("seed=" + first + "(&|$)"));
  await expect(page.locator("#zsa-lq-bench table").first()).toContainText(ES["Not done yet"]);
  await finish(page);
});

test("links: back to the lesson, a safe from=, and an unsafe one ignored", async ({page}) => {
  await open(page, "?seed=5&from=" + encodeURIComponent("https://zornscience.org/science/chemistry/unit-4-covalent-bonding/types-of-imf/"));
  await expect(page.locator("#zsa-lq-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-4-covalent-bonding/types-of-imf/");
  await page.goto("/liquid-properties-lab/?seed=5&from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-lq-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-4-covalent-bonding/properties-due-to-imf/");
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
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("main button, main summary, .zsa-lq-choice, .zsa-lq-chip"))
          .filter(b => b.offsetParent && !b.closest(".zsa-about, footer")).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      await trials(page, ["water", "oil"]);
      await check("part 1");
      await key(page, "part:2").click();
      await trials(page, ["acetone"]);
      await check("part 2");
      await key(page, "part:3").click();
      await trials(page, model.MIXERS);
      await check("part 3");
      await key(page, "part:5").click();
      await bank(page, "pair", {dir: "stronger", more: "water"});
      await check("part 5");
      await finish(page);
    });
  }
}
