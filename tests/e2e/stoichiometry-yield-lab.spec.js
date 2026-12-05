"use strict";
// Stoichiometry Yield Lab in the browser: aluminum (limiting) and iron (in excess, with the acid step) done start to
// finish in English and in Spanish with mistakes; the stop check; the drying error; Copy my data; the in-place language
// switch; new run; links; and layout and axe at phone and laptop sizes. Every test fails on console errors or warnings,
// page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The
// numbers come from the model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../stoichiometry-yield-lab/model.js");
const data = require("../../stoichiometry-yield-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = 1234;
const LESSON = "science/chemistry/unit-6-stoichiometry/limiting-and-excess-reactants/";
const g3 = mg => (mg / 1000).toFixed(3);

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__syMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  if (opts.noClipboard) await page.addInitScript((noCopy) => { Object.defineProperty(navigator, "clipboard", {value: undefined}); if (noCopy) document.execCommand = () => false; }, opts.noCopyCommand !== false);
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|React copper\\(II\\) chloride with aluminum foil or iron filings\\. Find the limiting reactant and the theoretical yield, then|Limiting & Excess Reactants$|4\\.5 Stoichiometry$|Chemistry$|AP Chemistry$)/.test(text)) window.__syMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced !== false) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/stoichiometry-yield-lab/" + query);
  await expect(page.locator("#zsa-sy-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__syMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tx = es => s => es && Object.hasOwn(ES, s) ? ES[s] : s;
// Click the main action button n times, each once it is ready.
async function act(page, n) {
  for (let i = 0; i < n; i++) {
    const b = key(page, "act");
    await expect(b).not.toHaveAttribute("aria-disabled", "true", {timeout: 6000});
    await b.click();
  }
}
async function pick(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
// Part 1 and Part 2: mix, then the two right answers.
async function mixAndCheck(page) {
  await act(page, 4);
  await pick(page, "limiting", "right");
  await pick(page, "theory", "right");
}
// Part 3: the acid step if metal is left, the paper, filtering and the first drying; then dry again until drying
// `upTo` has been weighed.
async function dryTo(page, run, upTo, from) {
  if (!from) { await act(page, (run.metalLeft ? 1 : 0) + 2 + 2); from = 1; }
  for (let k = from + 1; k <= upTo; k++) { await key(page, "again").click(); await act(page, 1); }
}
const rows = page => page.locator("#zsa-sy-bench table tbody tr");
const choices = (page, n) => page.locator(".zsa-sy-choices").nth(n).locator(".zsa-sy-choice");

for (const lang of ["en", "es"]) {
  test("aluminum and iron start to finish with mistakes, the stop check, the drying error and Copy my data (" + lang + ")", async ({page, context}) => {
    const es = lang === "es", t = tx(es);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "?seed=" + SEED + "&metal=al" + (es ? "&lang=es" : ""));
    await expect(page.locator("h1")).toHaveText(t("Stoichiometry Yield Lab"));
    await expect(page.locator("#zsa-sy-back")).toHaveAttribute("href", "https://zornscience.org/" + (es ? "es/" : "") + LESSON);
    await expect(page.locator("#zsa-sy-runbar")).toContainText("2 Al(s) + 3 CuCl₂(aq) → 2 AlCl₃(aq) + 3 Cu(s)");

    // Aluminum: Part 1, then the limiting reactant with two mistakes and the work shown.
    const al = model.generate(SEED, {metal: "al"});
    expect(al.limiting).toBe("metal");
    await act(page, 4);
    await expect(page.locator("#zsa-sy-task-title")).toHaveText(t("Limiting reactant"));
    await expect(rows(page)).toHaveCount(2);
    await expect(page.locator("#zsa-sy-bench table")).toContainText("2.704");
    await expect(page.locator("#zsa-sy-bench table")).toContainText("0.281");
    await expect(page.locator(".zsa-sy-observe")).toContainText(t("All the foil is gone."));
    await expect(page.locator(".zsa-sy-observe")).toContainText(t("The solution is still blue-green, but paler than before."));
    await key(page, "check-limiting").click();
    await expect(page.locator("#zsa-sy-fb-limiting")).toContainText(t("Pick one answer."));
    await pick(page, "limiting", "mass");
    await expect(page.locator("#zsa-sy-fb-limiting")).toHaveClass(/retry/);
    await expect(page.locator("#zsa-sy-fb-limiting")).toContainText(t("Not yet."));
    // Aluminum is limiting, so the "smaller mass" answer names the right reactant for the wrong reason.
    await expect(page.locator("#zsa-sy-fb-limiting")).toContainText(t("The {lim} is the limiting reactant, but not because of its mass. Less mass does not mean limiting: change each mass to moles and use the mole ratio to find the copper each reactant can make.").replace("{lim}", t("aluminum")));
    await expect(key(page, "check-limiting")).toBeFocused();
    await pick(page, "limiting", "more");
    await expect(page.locator(".zsa-sy-work")).toContainText("2.704 g ÷ 134.45 g/mol = 0.0201 mol");
    await expect(page.locator(".zsa-sy-work")).toContainText("0.281 g ÷ 26.98 g/mol = 0.0104 mol");
    await pick(page, "limiting", "right");
    await expect(page.locator("#zsa-sy-fb-limiting")).toHaveClass(/good/);
    await expect(key(page, "limiting:right")).toBeDisabled();
    // The theoretical yield choices are the right one and three mistakes, smallest first.
    await expect(choices(page, 1)).toHaveText(["0.281 g", "0.993 g", "1.278 g", "2.100 g"]);
    await expect(key(page, "theory:same")).toBeFocused();
    await pick(page, "theory", "molar");
    await expect(page.locator("#zsa-sy-fb-theory")).toContainText("134.45 g/mol");
    await pick(page, "theory", "right");
    await expect(page.locator("#zsa-sy-task-title")).toHaveText(t("Recover the copper"));
    // The theoretical yield check stays in view at the start of Part 3.
    await expect(page.locator("#zsa-sy-theorydone")).toContainText("0.0156 mol");
    await expect(page.locator("#zsa-sy-theorydone")).toContainText("0.993 g");

    // Part 3: no acid step (no aluminum is left); the stop check after one reading, then constant mass at drying 3.
    await expect(page.locator(".zsa-sy-next")).toContainText(t("Weigh a dry filter paper"));
    await dryTo(page, al, 1);
    await key(page, "stop").click();
    await expect(page.locator(".zsa-sy-feedback--retry")).toContainText(t("You have only one reading after drying. Dry and weigh again, then compare two readings in a row."));
    await dryTo(page, al, 2, 1);
    await key(page, "stop").click();
    await expect(page.locator(".zsa-sy-feedback--retry")).toContainText("0.093 g");
    expect(model.constantAt(al)).toBe(3);
    await dryTo(page, al, 3, 2);
    await expect(rows(page)).toHaveCount(3 + 3);
    await key(page, "stop").click();
    await expect(page.locator("#zsa-sy-task-title")).toHaveText(t("Percent yield"));
    await expect(page.locator("#zsa-sy-stopdone")).toContainText(g3(al.dryings[2]) + " g");

    // Part 4: the percent yield with the flipped mistake, then the reason.
    await expect(choices(page, 0)).toHaveText(["70.2%", "90.3%", "110.7%", "190.6%", "319.2%"]);
    await pick(page, "percent", "flipped");
    await expect(page.locator("#zsa-sy-fb-percent")).toContainText(t("That is the theoretical yield divided by the actual yield. Percent yield = actual ÷ theoretical × 100%."));
    await pick(page, "percent", "paper");
    await expect(page.locator(".zsa-sy-work")).toContainText("1.892 g − 0.995 g = 0.897 g");
    await pick(page, "percent", "right");
    await pick(page, "reason", "wet");
    await expect(page.locator("#zsa-sy-fb-reason")).toContainText(t("Water left in the copper would make it weigh more, so the percent yield would be too high, not too low."));
    await pick(page, "reason", "right");
    await expect(key(page, "copy")).toBeFocused();
    await key(page, "copy").click();
    await expect(page.locator("#zsa-sy-copystatus")).toHaveText(t("Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain(t("Stoichiometry Yield Lab"));
    expect(copied).toContain("1234");
    expect(copied).toContain("1.892 g");
    expect(copied).toContain("\t0.993 g");
    expect(copied).toContain("\t90.3%");
    expect(copied).toContain("https://activities.zornscience.org/stoichiometry-yield-lab/?seed=1234&metal=al" + (es ? "&lang=es" : ""));

    // Iron, from the done panel: copper(II) chloride is limiting, so the leftover iron is dissolved first.
    await key(page, "other").click();
    await expect(page).toHaveURL(/metal=fe/);
    await expect(key(page, "metal:fe")).toHaveAttribute("aria-pressed", "true");
    const fe = model.generate(SEED, {metal: "fe"});
    await act(page, 4);
    await expect(page.locator(".zsa-sy-observe")).toContainText(t("Some gray iron filings are left."));
    await expect(page.locator(".zsa-sy-observe")).toContainText(t("The blue-green color is gone. The solution is pale green."));
    await pick(page, "limiting", "left");
    await expect(page.locator("#zsa-sy-fb-limiting")).toContainText(t("The reactant with some left over is the excess reactant. The limiting reactant is the one that runs out."));
    await pick(page, "limiting", "right");
    await expect(choices(page, 1)).toHaveText(["0.869 g", "0.988 g", "1.758 g", "2.091 g"]);
    await pick(page, "theory", "metal");
    await expect(page.locator("#zsa-sy-fb-theory")).toContainText("55.85 g/mol");
    await pick(page, "theory", "right");
    await expect(page.locator(".zsa-sy-next")).toContainText(t("Dissolve the leftover {metal} with hydrochloric acid").replace("{metal}", t("iron")));
    await dryTo(page, fe, model.constantAt(fe));
    await key(page, "stop").click();
    await expect(choices(page, 0)).toHaveText(["44.3%", "52.7%", "93.8%", "106.6%", "192.3%"]);
    await pick(page, "percent", "right");
    await pick(page, "reason", "right");
    await expect(page.locator("#zsa-sy-datatable")).toContainText(t("After drying {a} and {b}").replace("{a}", "3").replace("{b}", "4"));
    await expect(page.locator("#zsa-sy-datatable")).toContainText(t("Copper(II) chloride"));

    // The drying error with aluminum: one short drying, over 100%, and why.
    await key(page, "metal:al").click();
    await key(page, "error").check();
    await expect(page).toHaveURL(/error=wet/);
    await mixAndCheck(page);
    await act(page, 2);
    await expect(page.locator(".zsa-sy-next")).toContainText(t("Dry it in the drying oven for a short time"));
    await act(page, 1);
    await expect(page.locator("#zsa-sy-live")).toHaveText(t("Drying 1 is done, after only a short time. Weigh the paper and copper."));
    await act(page, 1);
    await expect(page.locator("#zsa-sy-task-title")).toHaveText(t("Percent yield"));
    await expect(choices(page, 0)).toHaveText(["90.4%", "110.6%", "210.8%", "390.7%"]);
    await pick(page, "percent", "right");
    await pick(page, "reason", "lost");
    await expect(page.locator("#zsa-sy-fb-reason")).toContainText(t("Losing copper makes the percent yield lower, not higher."));
    await pick(page, "reason", "right");
    await expect(page.locator(".zsa-sy-done")).toContainText(t("Explain it in your own words on your worksheet: what was still in the copper, and why it made the percent yield too high."));
    await expect(page.locator("#zsa-sy-datatable")).toContainText(t("One short drying (error run)"));
    await expect(page.locator("#zsa-sy-datatable")).toContainText(t("The copper was still wet, so the water in it was weighed as copper."));

    // Each metal and the error keep their own progress: aluminum dried to constant mass is still finished.
    await key(page, "error").uncheck();
    await expect(page.locator("#zsa-sy-task-title")).toHaveText(t("Percent yield"));
    await expect(key(page, "reason:right")).toBeChecked();
    await finish(page);
  });
}

test("normal motion: the action button says Working while it runs and keeps focus, and the reaction is drawn", async ({page}) => {
  await open(page, "?seed=" + SEED + "&metal=fe", {reduced: false});
  await act(page, 1);
  await key(page, "act").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "act")).toHaveAttribute("aria-disabled", "true");
  await expect(key(page, "act")).toContainText("Working. Please wait.");
  await expect(key(page, "act")).toBeFocused();
  // A second press while it works does nothing extra.
  await page.keyboard.press("Enter");
  await expect(key(page, "act")).not.toHaveAttribute("aria-disabled", "true", {timeout: 6000});
  await expect(key(page, "act")).toBeFocused();
  await expect(page.locator(".zsa-sy-next")).toContainText("Weigh the iron filings");
  await act(page, 1);
  // The reaction: the drawing's title says copper is forming while it runs, then what is left.
  await key(page, "act").click();
  await expect(page.locator("#zsa-sy-scene-title")).toContainText("Red-brown copper is forming");
  await expect(page.locator("#zsa-sy-task-title")).toHaveText("Limiting reactant", {timeout: 8000});
  await expect(page.locator("#zsa-sy-scene-title")).toContainText("Gray iron filings are left over.");
  await expect(page.locator("#zsa-sy-scene-title")).toContainText("The solution is pale green.");
  await expect(page.locator("#zsa-sy-live")).toContainText("The reaction has stopped.");
  await finish(page);
});

test("the language switches in place and keeps the run, the metal and the work", async ({page}) => {
  const fe = model.generate(SEED, {metal: "fe"});
  await open(page, "?seed=" + SEED + "&metal=fe");
  await mixAndCheck(page);
  await dryTo(page, fe, 2);
  await key(page, "stop").click();
  await expect(page.locator(".zsa-sy-feedback--retry")).toContainText("Two readings in a row must agree within 0.002 g.");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("h1")).toHaveText(ES["Stoichiometry Yield Lab"]);
  await expect(page.locator(".zsa-sy-feedback--retry")).toContainText("0.002 g");
  await expect(page.locator(".zsa-sy-feedback--retry")).not.toContainText("Two readings");
  await expect(rows(page)).toHaveCount(5);
  await expect(key(page, "again")).toHaveText(ES["Dry and weigh again"]);
  expect(new URL(page.url()).searchParams.get("seed")).toBe(String(SEED));
  expect(new URL(page.url()).searchParams.get("metal")).toBe("fe");
  await expect(page.locator("#zsa-sy-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(key(page, "again")).toHaveText("Dry and weigh again");
  await finish(page);
});

test("new run asks first once there is work, and the copy fallback selects the table", async ({page}) => {
  await open(page, "", {noClipboard: true});
  const first = new URL(page.url()).searchParams.get("seed");
  expect(first).toMatch(/^\d+$/);
  await key(page, "new").click();
  const second = new URL(page.url()).searchParams.get("seed");
  expect(second).not.toBe(first);
  await act(page, 1);
  await key(page, "new").click();
  await expect(page.locator("#zsa-sy-confirm")).toBeVisible();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(second);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  const third = new URL(page.url()).searchParams.get("seed");
  expect(third).not.toBe(second);
  await expect(page.locator("#zsa-sy-bench table tbody")).toHaveText("No readings yet.");
  const run = model.generate(Number(third), {metal: "al"});
  await mixAndCheck(page);
  await dryTo(page, run, model.constantAt(run));
  await key(page, "stop").click();
  await pick(page, "percent", "right");
  await pick(page, "reason", "right");
  await key(page, "copy").click();
  await expect(page.locator("#zsa-sy-copystatus")).toContainText("The data is selected.");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Stoichiometry Yield Lab");
  await finish(page);
});

test("links: back to the lesson, safe from=, clean share link, local requests only, embed", async ({page}) => {
  const requests = [];
  page.on("request", req => requests.push(req.url()));
  const lesson = "https://zornscience.org/science/ap-chemistry/unit-4-chemical-reactions/4-5-stoichiometry/";
  await open(page, "?seed=" + SEED + "&from=" + encodeURIComponent(lesson + "#lab"));
  await expect(page.locator("#zsa-sy-back")).toHaveAttribute("href", lesson + "#lab");
  await page.goto("/stoichiometry-yield-lab/?from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-sy-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/stoichiometry-yield-lab/");
  expect(requests.filter(u => !u.startsWith("http://127.0.0.1"))).toEqual([]);
  await page.goto("/stoichiometry-yield-lab/?embed=1&seed=" + SEED);
  await expect(page.locator(".zsa-about")).toBeHidden();
  await expect(page.locator("#zsa-sy-back")).toBeHidden();
  await finish(page);
});

// Every part at phone and laptop sizes in both languages: no sideways scrolling, 44 px targets, and axe.
for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      const fe = model.generate(SEED, {metal: "fe"});
      await open(page, "?seed=" + SEED + "&metal=fe" + (es ? "&lang=es" : ""));
      const check = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " sideways").toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("#zsa-sy-runbar button, #zsa-sy-runbar label, #zsa-sy-task button, .zsa-sy-choice, .zsa-back"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      await check("start");
      await act(page, 4);
      await pick(page, "limiting", "more");
      await check("limiting");
      await pick(page, "limiting", "right");
      await pick(page, "theory", "right");
      await dryTo(page, fe, 1);
      await check("decide");
      await key(page, "stop").click();
      await dryTo(page, fe, model.constantAt(fe), 1);
      await key(page, "stop").click();
      await pick(page, "percent", "excess");
      await pick(page, "percent", "right");
      await pick(page, "reason", "right");
      await check("percent yield");
      await finish(page);
    });
  }
}
