"use strict";
// Is This Water Safe? Copper Dilution Lab in the browser: the whole lab in English and in Spanish with mistakes, the
// trap tap, the verdict, Copy my data, normal motion, the in-place language switch, new run, links, and layout and axe
// at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any text
// the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../water-safe-lab/model.js");
const data = require("../../water-safe-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = 1234;
const LESSON = "science/chemistry/unit-7-solutions/dilutions/";

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__wsMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  if (opts.noClipboard) await page.addInitScript((noCopy) => { Object.defineProperty(navigator, "clipboard", {value: undefined}); if (noCopy) document.execCommand = () => false; }, opts.noCopyCommand !== false);
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Act as a water quality technician|Dilutions$|Molarity Calculations$|Beer's Law$|Chemistry$)/.test(text)) window.__wsMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced !== false) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/water-safe-lab/" + query);
  await expect(page.locator("#zsa-ws-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__wsMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tx = es => s => es && Object.hasOwn(ES, s) ? ES[s] : s;
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k]);
// Click the main action button n times, each once it is ready.
async function act(page, n) {
  for (let i = 0; i < n; i++) {
    const b = key(page, "act");
    await expect(b).not.toHaveAttribute("aria-disabled", "true", {timeout: 8000});
    await b.click();
  }
}
async function check(page, id, value) {
  if (value) await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
async function verdict(page, picks) {
  for (const [tap, v] of Object.entries(picks)) await key(page, "verdict:" + tap + ":" + v).check();
  await key(page, "check-verdict").click();
}
const RIGHT = {A: "above", B: "above", C: "above", D: "safe"};
// The whole lab with right answers, for seed 1234: tap A is the trap and tap C the far above tap.
async function doLab(page) {
  await check(page, "limit", "right");
  await act(page, 2);
  await check(page, "step1", "right");
  await check(page, "volume", "right");
  await act(page, 2 + 4 + 4);
  for (const id of ["factor", "trap", "high"]) await check(page, id, "right");
  await verdict(page, RIGHT);
}
const rows = page => page.locator("#zsa-ws-bench table").last().locator("tbody tr");

for (const lang of ["en", "es"]) {
  test("the whole lab with mistakes, the trap tap, the verdict and Copy my data (" + lang + ")", async ({page, context}) => {
    const es = lang === "es", t = tx(es);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "?seed=" + SEED + (es ? "&lang=es" : ""));
    await expect(page.locator("h1")).toHaveText(t("Is This Water Safe? Copper Dilution Lab"));
    await expect(page.locator("#zsa-ws-back")).toHaveAttribute("href", "https://zornscience.org/" + (es ? "es/" : "") + LESSON);
    const run = model.generate(SEED);
    expect(run.taps.map(x => x.role)).toEqual(["trap", "over", "high", "safe"]);

    // Part 1: the limit. Pick one, two mistakes (the work is then shown), then right.
    await expect(page.locator("#zsa-ws-task-title")).toHaveText(t("Set the limit"));
    await expect(page.locator(".zsa-ws-choices").first().locator(".zsa-ws-choice")).toHaveText(["2.0 × 10⁻⁵ M", "1.3 × 10⁻³ M", "2.0 × 10⁻² M", "8.3 × 10⁻² M"]);
    await check(page, "limit");
    await expect(page.locator("#zsa-ws-fb-limit")).toContainText(t("Pick one answer."));
    await check(page, "limit", "mg");
    await expect(page.locator("#zsa-ws-fb-limit")).toHaveClass(/retry/);
    await expect(page.locator("#zsa-ws-fb-limit")).toContainText(t("Not yet."));
    await expect(key(page, "check-limit")).toBeFocused();
    await check(page, "limit", "grams");
    await expect(page.locator("#zsa-ws-fb-limit")).toContainText(t("That is grams per liter, not moles per liter. Divide 0.0013 g/L by the molar mass of copper, 63.55 g/mol."));
    await expect(page.locator(".zsa-ws-work").last()).toContainText("0.0013 g/L ÷ 63.55 g/mol = 2.0 × 10⁻⁵ mol/L");
    await check(page, "limit", "right");
    await expect(page.locator("#zsa-ws-task-title")).toHaveText(t("Make the standards"));
    await expect(page.locator("#zsa-ws-task-title")).toBeFocused();

    // Part 2: the first dilution, the standard's volume, the standards and the calibration.
    await act(page, 2);
    await expect(page.locator(".zsa-ws-current .zsa-ws-choice")).toHaveText(["9.09 × 10⁻⁴ M", "1.00 × 10⁻³ M", "1.11 × 10⁻³ M", "1.00 × 10⁻¹ M"]);
    await check(page, "step1", "water");
    await expect(page.locator("#zsa-ws-fb-step1")).toContainText(t("That uses 90.0 mL, the water you added. In M₁V₁ = M₂V₂, V₂ is the final volume of the solution, 100.0 mL."));
    await check(page, "step1", "right");
    await expect(page.locator("#zsa-ws-fb-step1")).toHaveClass(/good/);
    await expect(key(page, "step1:right")).toBeDisabled();
    await expect(page.locator(".zsa-ws-current .zsa-ws-choice")).toHaveText(["0.200 mL", "2.00 mL", "98.0 mL", "5000 mL"]);
    await check(page, "volume", "stock");
    await expect(page.locator("#zsa-ws-fb-volume")).toContainText(t("That starts from the 0.0100 M stock. 0.200 mL is too little to measure well, which is why you made the 1.00 × 10⁻³ M solution first. Use it as M₁."));
    await check(page, "volume", "right");
    await act(page, 2);
    await expect(page.locator("#zsa-ws-bench table").first()).toContainText("0.308");
    await expect(page.locator("#zsa-ws-task-title")).toHaveText(t("Test the taps"));

    // Part 3: four taps, two over range, each diluted and tested again.
    await act(page, 1);
    await expect(page.locator('[data-zsa-key="reading"]')).toHaveText(t("Over range"));
    await act(page, 3);
    await expect(rows(page)).toHaveCount(4);
    for (const v of ["2.45 × 10⁻⁵ M", "1.57 × 10⁻⁵ M"]) await expect(page.locator("#zsa-ws-bench table").last()).toContainText(v);
    await expect(page.locator(".zsa-ws-next")).toContainText(fill(t("Dilute tap {tap}: 5.00 mL into a 25.00 mL volumetric flask"), {tap: "A"}));
    await act(page, 2);
    await expect(page.locator('[data-zsa-key="reading"]')).toHaveText("9.60 × 10⁻⁶ M");
    await act(page, 2);
    await expect(page.locator('[data-zsa-key="reading"]')).toHaveText("2.56 × 10⁻⁵ M");
    await expect(rows(page)).toHaveCount(6);
    await expect(page.locator("#zsa-ws-task-title")).toHaveText(t("Decide which taps are safe"));

    // Part 4: the factor, the trap tap with the factor forgotten, the far above tap, and the verdict.
    await expect(page.locator(".zsa-ws-current .zsa-ws-choice")).toHaveText(["0.200", "4.00", "5.00", "6.00"]);
    await check(page, "factor", "added");
    await expect(page.locator("#zsa-ws-fb-factor")).toContainText(t("That adds 25.00 mL of water to the 5.00 mL. The flask was filled to its 25.00 mL line, so the final volume is 25.00 mL."));
    await check(page, "factor", "right");
    await expect(page.locator(".zsa-ws-current legend")).toContainText(fill(t("The diluted sample from tap {tap} read {r}. What is the copper concentration in the water from tap {tap}?"), {tap: "A", r: "9.60 × 10⁻⁶ M"}));
    await expect(page.locator(".zsa-ws-current .zsa-ws-choice")).toHaveText(["1.92 × 10⁻⁶ M", "9.60 × 10⁻⁶ M", "3.84 × 10⁻⁵ M", "4.80 × 10⁻⁵ M"]);
    await check(page, "trap", "forgot");
    await expect(page.locator("#zsa-ws-fb-trap")).toContainText(t("That is the diluted sample. The tap water is 5.00 times as concentrated, so multiply by the dilution factor."));
    await check(page, "trap", "right");
    await expect(page.locator("#zsa-ws-fb-trap")).toContainText(fill(t("Right. {r} × 5.00 = {c}. The diluted sample was below the limit, but the tap water is above it."), {r: "9.60 × 10⁻⁶ M", c: "4.80 × 10⁻⁵ M"}));
    await check(page, "high", "right");
    await expect(page.locator("#zsa-ws-fb-high")).toContainText("2.56 × 10⁻⁵ M × 5.00 = 1.28 × 10⁻⁴ M");
    // The verdict: missing taps, then the trap marked safe, then right.
    await key(page, "verdict:A:safe").check();
    await key(page, "check-verdict").click();
    await expect(page.locator("#zsa-ws-fb-verdict")).toContainText(fill(t("The diluted sample from tap {tap} read {r}, below the limit. But the tap water is 5.00 times as concentrated, {c}, which is above 2.0 × 10⁻⁵ M."), {tap: "A", r: "9.60 × 10⁻⁶ M", c: "4.80 × 10⁻⁵ M"}));
    await key(page, "verdict:A:above").check();
    await key(page, "check-verdict").click();
    await expect(page.locator("#zsa-ws-fb-verdict")).toContainText(t("Choose Safe or Above the limit for every tap."));
    await verdict(page, Object.assign({}, RIGHT, {D: "above"}));
    await expect(page.locator("#zsa-ws-fb-verdict")).toContainText(fill(t("Tap {tap} has {c} of copper, less than 2.0 × 10⁻⁵ M, so it is safe to drink."), {tap: "D", c: "1.57 × 10⁻⁵ M"}));
    await verdict(page, RIGHT);
    await expect(page.locator("#zsa-ws-fb-verdict")).toContainText(fill(t("Right. Taps {above} are above the limit, and tap {safe} is safe to drink."), {above: fill(t("{a}, {b} and {c}"), {a: "A", b: "B", c: "C"}), safe: "D"}));
    await expect(page.locator(".zsa-ws-done .zsa-ws-tablewrap table tbody tr")).toHaveCount(4);
    await expect(page.locator(".zsa-ws-done .zsa-ws-tablewrap table")).toContainText("8.1");
    await expect(page.locator(".zsa-ws-frames li")).toHaveCount(3);
    await expect(key(page, "copy")).toBeFocused();
    await key(page, "copy").click();
    await expect(page.locator("#zsa-ws-copystatus")).toHaveText(t("Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    for (const s of [t("Is This Water Safe? Copper Dilution Lab"), "1234", "\t2.0 × 10⁻⁵ M", "0.077, 0.154, 0.231, 0.308", "\t" + t("Over range"), "\t9.60 × 10⁻⁶ M",
      "\t5.00", "\t4.80 × 10⁻⁵ M", "\t1.28 × 10⁻⁴ M", "\t" + t("Safe"), "https://activities.zornscience.org/water-safe-lab/?seed=1234" + (es ? "&lang=es" : "")]) expect(copied).toContain(s);
    await finish(page);
  });
}

test("the scene title follows the flasks, the standards, the taps and the colorimeter", async ({page}) => {
  await open(page, "?seed=" + SEED);
  const title = page.locator("#zsa-ws-scene-title");
  await expect(title).toContainText("an empty 100.0 mL volumetric flask");
  await expect(title).toContainText("The colorimeter shows: --.");
  await check(page, "limit", "right");
  await act(page, 2);
  // The description does not give away the first answer.
  await expect(title).toContainText("full to the line with copper(II) sulfate solution");
  await check(page, "step1", "right");
  await expect(title).toContainText("full to the line with 1.00 × 10⁻³ M copper(II) sulfate");
  await check(page, "volume", "right");
  await act(page, 1);
  await expect(title).toContainText("are almost colorless");
  await act(page, 1);
  await expect(title).toContainText("are purple, darker with more copper");
  await expect(title).toContainText("The colorimeter shows: Calibrated.");
  await act(page, 2);
  await expect(title).toContainText("Tap water samples tested: A and B.");
  await expect(title).toContainText("The colorimeter shows: 2.45 × 10⁻⁵ M.");
  await act(page, 3);
  await expect(title).toContainText("A 25.00 mL volumetric flask holds the diluted sample from tap A.");
  await finish(page);
});

test("normal motion: the action button says Working while it runs and keeps focus", async ({page}) => {
  await open(page, "?seed=" + SEED, {reduced: false});
  await check(page, "limit", "right");
  await key(page, "act").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "act")).toHaveAttribute("aria-disabled", "true");
  await expect(key(page, "act")).toContainText("Working. Please wait.");
  await expect(key(page, "act")).toBeFocused();
  // A second press while it works does nothing extra.
  await page.keyboard.press("Enter");
  await expect(key(page, "act")).not.toHaveAttribute("aria-disabled", "true", {timeout: 6000});
  await expect(key(page, "act")).toBeFocused();
  await expect(page.locator(".zsa-ws-next")).toContainText("Fill the flask to the line with distilled water and mix");
  await expect(page.locator("#zsa-ws-live")).toHaveText("10.00 mL of 0.0100 M copper(II) sulfate is in the 100.0 mL volumetric flask.");
  await finish(page);
});

test("the language switches in place and keeps the run, the readings and the answers", async ({page}) => {
  await open(page, "?seed=" + SEED);
  await check(page, "limit", "right");
  await act(page, 2);
  await check(page, "step1", "flipped");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("h1")).toHaveText(ES["Is This Water Safe? Copper Dilution Lab"]);
  await expect(page.locator("#zsa-ws-fb-step1")).toContainText(ES["That makes the solution more concentrated. Adding water dilutes it, so multiply by 10.00 mL ÷ 100.0 mL, which is less than 1."]);
  await expect(page.locator("#zsa-ws-task-title")).toHaveText(ES["Make the standards"]);
  // The longer Spanish shelf labels stay inside the drawing and do not run into each other.
  const boxes = await page.locator(".zsa-ws-scene .zsa-ws-svglabel").evaluateAll(list => list.map(n => { const b = n.getBBox(); return [b.x, b.x + b.width]; }));
  expect(boxes.length).toBe(3);
  boxes.forEach(([left, right]) => { expect(left).toBeGreaterThanOrEqual(0); expect(right).toBeLessThanOrEqual(1000); });
  expect(boxes[0][1]).toBeLessThan(boxes[1][0]);
  expect(new URL(page.url()).searchParams.get("seed")).toBe(String(SEED));
  await expect(page.locator("#zsa-ws-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator("#zsa-ws-task-title")).toHaveText("Make the standards");
  await finish(page);
});

test("new run asks first once there is work, and the copy fallback selects the table", async ({page}) => {
  await open(page, "", {noClipboard: true});
  const first = new URL(page.url()).searchParams.get("seed");
  expect(first).toMatch(/^\d+$/);
  await key(page, "new").click();
  const second = new URL(page.url()).searchParams.get("seed");
  expect(second).not.toBe(first);
  await check(page, "limit", "right");
  await key(page, "new").click();
  await expect(page.locator("#zsa-ws-confirm")).toBeVisible();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(second);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(second);
  await expect(page.locator("#zsa-ws-task-title")).toHaveText("Set the limit");
  await page.goto("/water-safe-lab/?seed=" + SEED);
  await doLab(page);
  await key(page, "copy").click();
  await expect(page.locator("#zsa-ws-copystatus")).toContainText("The data is selected.");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Is This Water Safe? Copper Dilution Lab");
  await finish(page);
});

test("links: back to the lesson, safe from=, clean share link, local requests only, embed", async ({page}) => {
  const requests = [];
  page.on("request", req => requests.push(req.url()));
  const lesson = "https://zornscience.org/science/chemistry/unit-7-solutions/molarity-calculations/";
  await open(page, "?seed=" + SEED + "&from=" + encodeURIComponent(lesson + "#lab"));
  await expect(page.locator("#zsa-ws-back")).toHaveAttribute("href", lesson + "#lab");
  await page.goto("/water-safe-lab/?from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-ws-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/water-safe-lab/");
  expect(requests.filter(u => !u.startsWith("http://127.0.0.1"))).toEqual([]);
  await page.goto("/water-safe-lab/?embed=1&seed=" + SEED);
  await expect(page.locator(".zsa-about")).toBeHidden();
  await expect(page.locator("#zsa-ws-back")).toBeHidden();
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
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("#zsa-ws-runbar button, #zsa-ws-task button, .zsa-ws-choice, .zsa-back"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      await look("start");
      await check(page, "limit", "mg");
      await check(page, "limit", "right");
      await act(page, 2);
      await check(page, "step1", "right");
      await check(page, "volume", "right");
      await act(page, 2 + 4 + 4);
      await look("tables");
      for (const id of ["factor", "trap", "high"]) await check(page, id, "right");
      await verdict(page, Object.assign({}, RIGHT, {A: "safe"}));
      await look("verdict");
      await verdict(page, RIGHT);
      await look("done");
      await finish(page);
    });
  }
}
