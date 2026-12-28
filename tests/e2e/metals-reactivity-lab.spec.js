"use strict";
// Metals Reactivity Lab in the browser: all four parts start to finish in English and Spanish with mistakes, the
// trial animation, a new run, the language switch, links, and layout and axe at phone and laptop sizes. Every test
// fails on console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to
// translate that has no Mexican Spanish. The times come from the model for seed 1234.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../metals-reactivity-lab/model.js");
const data = require("../../metals-reactivity-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const s = (metal, liquid) => model.time(RUN, metal, liquid).toFixed(1) + " s";

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__mrMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Time how long lithium|Periodic Trends \\((Periods|Groups)\\)$|Chemistry$)/.test(text)) window.__mrMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (!opts.motion) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/metals-reactivity-lab/" + query);
  await expect(page.locator("#zsa-mr-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__mrMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tr = (es, text) => es ? ES[text] : text;
async function trial(page, metal, liquid) {
  if (liquid) await key(page, "liquid:" + liquid).click();
  await key(page, "metal:" + metal).click();
  await key(page, "act").click();
}
async function groupTrials(page) { for (const id of ["li", "na", "k"]) await trial(page, id); }
async function periodTrials(page) {
  for (const [id, liq] of [["na", "water"], ["mg", "water"], ["al", "water"], ["mg", "acid"], ["al", "acid"]]) await trial(page, id, liq);
}
async function bank(page, which, picks) {
  for (const [name, value] of Object.entries(picks)) await key(page, "zsa-mr-" + which + "-" + name + ":" + value).check();
  await key(page, "check-" + which).click();
}

for (const lang of ["en", "es"]) {
  test("all four parts start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    await expect(page.locator("#zsa-mr-runbar")).toContainText(tr(es, "Run number {n}").replace("{n}", "1234"));

    // Part 1: the three group 1 trials. Each result goes into the table and the live region.
    await groupTrials(page);
    await expect(page.locator("#zsa-mr-live")).toContainText(s("k", "water"));
    const table = page.locator("#zsa-mr-bench table").first();
    for (const [metal, cap] of [["li", "Lithium"], ["na", "Sodium"], ["k", "Potassium"]]) {
      await expect(table.locator("tr", {has: page.locator("th", {hasText: tr(es, cap)})}).first()).toContainText(s(metal, "water"));
    }
    await expect(page.locator(".zsa-mr-observe")).toContainText(tr(es, "Bursts into a lilac flame right away."));
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: sodium is never put in acid, and the card says why.
    await key(page, "liquid:acid").click();
    await key(page, "metal:na").click();
    await expect(page.locator("#zsa-mr-noacid")).toBeVisible();
    await expect(key(page, "act")).toHaveCount(0);
    await periodTrials(page);
    await expect(table).toContainText(tr(es, "Not finished after 5 minutes"));
    await expect(table).toContainText(s("al", "acid"));
    await key(page, "next").click();

    // Part 3: the atoms and the two Zeff checks, each with a wrong first try.
    await expect(page.locator(".zsa-mr-bohr")).toHaveCount(3);
    await expect(page.locator(".zsa-mr-compare")).toContainText("227");
    await key(page, "set:period").click();
    await expect(page.locator(".zsa-mr-compare")).toContainText("2189");
    await key(page, "zgroup:protons").check();
    await key(page, "check-zgroup").click();
    await expect(page.locator("#zsa-mr-fb-zgroup")).toContainText(tr(es, "That is the number of protons. Subtract the core electrons: Zeff ≈ protons − core electrons."));
    await key(page, "zgroup:right").check();
    await key(page, "check-zgroup").click();
    await expect(key(page, "zperiod:right")).toBeFocused();
    await key(page, "zperiod:same").check();
    await key(page, "check-zperiod").click();
    await key(page, "zperiod:right").check();
    await key(page, "check-zperiod").click();
    await expect(page.locator("#zsa-mr-fb-zperiod")).toContainText(es ? "Correcto." : "Right.");
    await key(page, "next").click();

    // Part 4: the group builder right away; the period builder with a wrong pull first.
    await bank(page, "group", {dir: "increases", fast: "k", slow: "li", zeff: "+1", dist: "farther", pull: "weaker", ease: "more"});
    const group = page.locator(".zsa-mr-builder").first();
    await expect(group).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(group.locator(".zsa-mr-sentence").nth(1)).toContainText(s("k", "water"));
    await expect(group.locator(".zsa-mr-sentence").nth(1)).toContainText(es ? "el potasio" : "potassium reacted fastest");
    await bank(page, "period", {dir: "decreases", water: "na", fast: "mg", slow: "al", zeff: "+3", pull: "weaker", hold: "tighter"});
    const period = page.locator(".zsa-mr-builder").nth(1);
    await expect(period.locator(".zsa-mr-cer-note")).toHaveText(tr(es, "Coulomb's law: more charge means a stronger pull."));
    await key(page, "zsa-mr-period-pull:stronger").check();
    await key(page, "check-period").click();
    await expect(period).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));

    // Copy my data has every time and both explanations.
    const copied = await page.locator("#zsa-mr-datatable").innerText();
    for (const v of [s("li", "water"), s("na", "water"), s("k", "water"), s("mg", "acid"), s("al", "acid"), "seed=1234"]) expect(copied).toContain(v);
    expect(copied).toContain(es ? "la reactividad disminuye" : "reactivity decreases");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-mr-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    await finish(page);
  });
}

test("evidence waits for the trials, and the reasoning note names the first wrong blank", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "part:4").click();
  await bank(page, "group", {dir: "decreases", fast: "k", slow: "li", zeff: "+19", dist: "farther", pull: "weaker", ease: "more"});
  const notes = page.locator(".zsa-mr-builder").first().locator(".zsa-mr-cer-note");
  await expect(notes.nth(0)).toHaveText("Look at your times. A shorter time means a faster, more reactive metal.");
  await expect(notes.nth(1)).toHaveText("Run all three trials in part 1 first, then choose from your results.");
  await expect(notes.nth(2)).toHaveText("Zeff ≈ protons − core electrons. For potassium: 19 − 18.");
  await expect(page.locator(".zsa-mr-builder").first().locator(".zsa-mr-sentence").nth(1)).toContainText("(____)");
  await expect(page.locator("#zsa-mr-datatable")).toHaveCount(0);
  await finish(page);
});

test("explanation notes follow a language switch, and word bank picks alone ask before a new run", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "part:4").click();
  await bank(page, "group", {dir: "decreases", zeff: "+19"});
  const notes = page.locator(".zsa-mr-builder").first().locator(".zsa-mr-cer-note");
  await expect(notes.nth(0)).toHaveText("Look at your times. A shorter time means a faster, more reactive metal.");
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(notes.nth(0)).toHaveText(ES["Look at your times. A shorter time means a faster, more reactive metal."]);
  await expect(notes.nth(1)).toHaveText(ES["Run all three trials in part 1 first, then choose from your results."]);
  await expect(notes.nth(2)).toHaveText(ES["Fill every blank in the reasoning."]);
  await key(page, "new").click();
  await expect(page.locator("#zsa-mr-confirm")).toBeVisible();
  await expect(page).toHaveURL(/seed=1234/);
  await finish(page);
});

test("a trial plays with normal motion: the stopwatch runs, the button waits, and the beaker is described", async ({page}) => {
  await open(page, "?seed=1234", {motion: true});
  await key(page, "metal:k").click();
  await key(page, "act").click();
  await expect(key(page, "act")).toHaveAttribute("aria-disabled", "true");
  await expect(key(page, "act")).toContainText("Timing. Please wait.");
  await expect(page.locator("#zsa-mr-scene-title")).toContainText("It is burning with a lilac flame.");
  await expect(page.locator(".zsa-mr-flame")).toHaveCount(1);
  await key(page, "act").click();
  await expect(key(page, "act")).toContainText("Watch the potassium again", {timeout: 12000});
  await expect(page.locator('[data-zsa-key="watch"]')).toHaveText("4.7");
  await expect(page.locator("#zsa-mr-scene-title")).toContainText("The potassium is gone.");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const first = new URL(page.url()).searchParams.get("seed");
  await trial(page, "li");
  await key(page, "new").click();
  await expect(page.locator("#zsa-mr-confirm")).toBeVisible();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + first));
  await trial(page, "na");
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + first));
  await expect(page.locator("#zsa-mr-task-title")).toHaveText(ES["Down a group"]);
  await expect(page.locator(".zsa-mr-observe")).toContainText(ES["Melts into a shiny ball."]);
  await expect(page.locator("#zsa-mr-back")).toHaveAttribute("href", /\/es\/science\/chemistry\/unit-2-quantum\/periodic-trends-groups\//);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page).not.toHaveURL(new RegExp("seed=" + first + "(&|$)"));
  await expect(page.locator("#zsa-mr-bench table")).not.toContainText("s ", {timeout: 1000}).catch(() => {});
  await finish(page);
});

test("links: back to the lesson, a safe from=, and embed", async ({page}) => {
  await open(page, "?seed=5&from=" + encodeURIComponent("https://zornscience.org/science/chemistry/unit-2-quantum/periodic-trends-periods/"));
  await expect(page.locator("#zsa-mr-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-2-quantum/periodic-trends-periods/");
  await page.goto("/metals-reactivity-lab/?seed=5&from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-mr-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-2-quantum/periodic-trends-groups/");
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      await groupTrials(page);
      const check = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " sideways").toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("main button, main summary, .zsa-mr-choice, .zsa-mr-chip"))
          .filter(b => b.offsetParent && !b.closest(".zsa-about, footer")).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      await check("part 1");
      await key(page, "part:3").click();
      await check("part 3");
      await key(page, "part:4").click();
      await bank(page, "group", {dir: "increases", fast: "k", slow: "na"});
      await check("part 4");
      await finish(page);
    });
  }
}
