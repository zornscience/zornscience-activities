"use strict";
// Mixture Sorting Lab in the browser. Every test fails on console errors or warnings, page errors, CSP violations and
// any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. Runs come from the same model the page
// uses, so each test knows the answers: the model is tested on its own in tests/unit/mixture-sorting-lab.test.js.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../mixture-sorting-lab/model.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const SEED = 2222;
const RUN = model.generate(SEED);
const LETTERS = ["A", "B", "C", "D", "E", "F"];
const TESTS = ["settles", "filter", "beam"];
const U = k => model.byLetter(RUN, k);
const yn = v => v ? "yes" : "no";

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__mslMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  if (opts.noClipboard) await page.addInitScript((noCopy) => { Object.defineProperty(navigator, "clipboard", {value: undefined}); if (noCopy) document.execCommand = () => false; }, opts.noCopyCommand !== false);
  // Record any text the page asks to translate that has no Spanish. The About section has its own Spanish in
  // the page (tools/build-about.js), so its English is skipped here.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Let six unknown mixtures|Characteristics of Solutions$|Chemistry$)/.test(text)) window.__mslMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/mixture-sorting-lab/" + query);
  await expect(page.locator("#zsa-msl-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__mslMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function guessAll(page, kind) {
  for (const k of LETTERS) await key(page, "guess:" + k).selectOption(kind || "solution");
  await key(page, "next:2").click();
}
async function testAll(page, keys) {
  for (const k of keys || LETTERS) {
    await key(page, "pick:" + k).click();
    for (const t of TESTS) await key(page, "test:" + t).click();
  }
}
async function recordAll(page) {
  for (const k of LETTERS) for (const t of TESTS) await key(page, "obs:" + k + ":" + t).selectOption(yn(U(k).results[t]));
  await key(page, "check-obs").click();
  await expect(key(page, "next:3")).toBeVisible();
}
async function sortAll(page) {
  await key(page, "next:3").click();
  for (const k of LETTERS) await key(page, "kind:" + k).selectOption(U(k).sample.kind);
  await key(page, "check-kind").click();
  await expect(key(page, "next:4")).toBeVisible();
}
async function coagulate(page) {
  await coagulateFrom(page);
}
async function coagulateFrom(page) {
  await key(page, "next:4").click();
  await key(page, "to-milk").click();
  await key(page, "vinegar").click();
  for (const t of TESTS) await key(page, "test:" + t).click();
  for (const t of TESTS) await key(page, "obs:curdled:" + t).selectOption("yes");
  await key(page, "kind:curdled").selectOption("suspension");
  await key(page, "coag:clump").check();
  await key(page, "check-coag").click();
  await expect(key(page, "next:5")).toBeVisible();
}

for (const lang of ["en", "es"]) {
  test("whole lab with mistakes and hints (" + lang + ")", async ({page, context}) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const es = lang === "es";
    await open(page, "?seed=" + SEED + (es ? "&lang=es" : ""), {reduced: true});
    // Step 1: the locked steps, then a guess for each unknown from looks alone.
    await key(page, "go:3").click({force: true});
    await expect(page.locator("#zsa-msl-live")).toHaveText(es ? "Primero termina el paso 1." : "Finish step 1 first.");
    await expect(page.locator("#zsa-msl-task")).toContainText(es ? "transparente, amarillo pálido" : "clear, pale yellow");
    await expect(key(page, "next:2")).toHaveCount(0);
    await guessAll(page, "solution");
    // Step 2: a test must run before its result can be recorded.
    await expect(page.locator("#zsa-msl-task")).toContainText(es ? "Primero haz esta prueba." : "Run this test first.");
    await key(page, "pick:B").click();
    await key(page, "test:beam").click();
    await expect(page.locator("#zsa-msl-caption")).toHaveText(es ? "El haz se ve como un camino brillante a través del líquido de Desconocido B." : "The beam is visible as a bright path through the liquid in Unknown B.");
    await expect(page.locator(".zsa-msl-svg title")).toHaveText(await page.locator("#zsa-msl-caption").textContent());
    await key(page, "pick:F").click();
    await key(page, "test:settles").click();
    await expect(page.locator("#zsa-msl-caption")).toContainText(es ? "se juntó una capa de sólido en el fondo de Desconocido F" : "a layer of solid has collected on the bottom of Unknown F");
    await key(page, "pick:D").click();
    await key(page, "test:beam").click();
    await expect(page.locator("#zsa-msl-caption")).toContainText(es ? "no se ve dentro del líquido" : "cannot be seen inside the liquid");
    await key(page, "test:filter").click();
    await expect(page.locator("#zsa-msl-caption")).toContainText(es ? "transparente, azul" : "clear, blue");
    await testAll(page);
    // Wrong observations: the gelatin's beam and the chalk's settling.
    for (const k of LETTERS) for (const t of TESTS) await key(page, "obs:" + k + ":" + t).selectOption(yn(U(k).results[t]));
    await key(page, "obs:B:beam").selectOption("no");
    await key(page, "obs:F:settles").selectOption("no");
    await key(page, "check-obs").click();
    await expect(page.locator("#zsa-msl-o-B-beam-fb")).toContainText(es ? "haz pasar la luz a través de Desconocido B" : "shine the light through Unknown B");
    await expect(page.locator("#zsa-msl-o-F-settles-fb")).toContainText(es ? "deja reposar Desconocido F" : "let Unknown F stand");
    await expect(key(page, "obs:B:beam")).toBeFocused();
    await expect(key(page, "obs:A:settles")).toBeDisabled();
    await key(page, "obs:B:beam").selectOption("yes");
    await key(page, "obs:F:settles").selectOption("yes");
    await key(page, "check-obs").click();
    await expect(key(page, "next:3")).toBeFocused();
    await expect(key(page, "check-obs")).toHaveCount(0);
    // Step 3: the clear colloid as a solution and the chalk as a colloid, then right.
    await key(page, "next:3").click();
    for (const k of LETTERS) await key(page, "kind:" + k).selectOption(U(k).sample.kind);
    await key(page, "kind:B").selectOption("solution");
    await key(page, "kind:F").selectOption("colloid");
    await key(page, "check-kind").click();
    await expect(page.locator("#zsa-msl-kind-B-fb")).toContainText(es ? "Desconocido B: Desconocido B puede verse como una solución" : "Unknown B: Unknown B may look like a solution");
    await expect(page.locator("#zsa-msl-kind-F-fb")).toContainText(es ? "el haz solo no distingue" : "the beam alone cannot tell");
    await expect(key(page, "kind:B")).toBeFocused();
    await key(page, "kind:B").selectOption("colloid");
    await key(page, "kind:F").selectOption("suspension");
    await key(page, "check-kind").click();
    await expect(key(page, "next:4")).toBeFocused();
    await expect(key(page, "kind:F")).toBeDisabled();
    await expect(page.locator("#zsa-msl-task")).toContainText(es ? "clasificaste bien 2 de 6" : "you sorted 2 of 6 correctly");
    await expect(page.locator("#zsa-msl-task")).toContainText(es ? "Grenetina y agua" : "Gelatin and water");
    // Step 4: coagulation, with a wrong explanation first.
    await key(page, "next:4").click();
    await expect(page.locator("#zsa-msl-task")).toContainText(es ? "Desconocido C era leche y agua" : "Unknown C was milk and water");
    await key(page, "to-milk").click();
    await expect(key(page, "vinegar")).toBeFocused();
    await key(page, "vinegar").click();
    await expect(key(page, "pick:curdled")).toHaveAttribute("aria-pressed", "true");
    for (const t of TESTS) await key(page, "test:" + t).click();
    for (const t of TESTS) await key(page, "obs:curdled:" + t).selectOption("yes");
    await key(page, "kind:curdled").selectOption("colloid");
    await key(page, "coag:smaller").check();
    await key(page, "check-coag").click();
    await expect(page.locator("#zsa-msl-kind-curdled-fb")).toContainText(es ? "No es un coloide" : "Not a colloid");
    await expect(page.locator("#zsa-msl-coagfb")).toContainText(es ? "grumos" : "clumps");
    await key(page, "kind:curdled").selectOption("suspension");
    await key(page, "coag:clump").check();
    await key(page, "check-coag").click();
    await expect(key(page, "next:5")).toBeFocused();
    await expect(key(page, "coag:dissolve")).toBeDisabled();
    // Step 5: write first, then compare; Copy my data follows edits.
    await key(page, "next:5").click();
    await key(page, "show:0").click();
    await expect(page.locator("#zsa-msl-live")).toHaveText(es ? "Primero escribe tu propia respuesta. Luego compara." : "Write your own answer first. Then compare.");
    for (let i = 0; i < 4; i++) { await page.fill("#zsa-msl-a" + i, "An answer that is long enough to compare."); await key(page, "show:" + i).click(); }
    await expect(page.locator("#zsa-msl-m2")).toContainText(es ? "Desconocido B (Grenetina y agua) era transparente" : "Unknown B (Gelatin and water) was clear");
    await expect(page.locator("#zsa-msl-m0")).toContainText(es ? "Desconocidos B y C" : "Unknowns B and C");
    await page.fill("#zsa-msl-a1", "My revised answer: chalk settles and milk does not.");
    await expect(page.locator("#zsa-msl-datatable")).toContainText("My revised answer: chalk settles and milk does not.");
    await key(page, "copy").click();
    await expect(page.locator("#zsa-msl-copystatus")).toHaveText(es ? "Copiado. Pégalo en tu hoja de trabajo o documento." : "Copied. Paste it into your worksheet or document.");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("2222");
    expect(copied).toContain(es ? "se ve transparente, amarillo pálido; predicción solución; se sedimenta no; el filtro atrapa sólido no; se ve el haz sí; coloide"
      : "looks clear, pale yellow; guess solution; settles no; filter catches solid no; beam visible yes; colloid");
    expect(copied).toContain("My revised answer: chalk settles and milk does not.");
    expect(copied).toContain("mixture-sorting-lab/?seed=2222" + (es ? "&lang=es" : ""));
    await expect(page.locator("#zsa-msl-track [aria-disabled]")).toHaveCount(0);
    await finish(page);
  });
}

test("a guess cleared after step 2 shows as blank in the reveal, and a starch run's reflection names the clear starch", async ({page}) => {
  await open(page, "?seed=300", {reduced: true});
  const run = model.generate(300), u = k => model.byLetter(run, k);
  for (const k of LETTERS) await key(page, "guess:" + k).selectOption("solution");
  await key(page, "next:2").click();
  await key(page, "go:1").click();
  await key(page, "guess:A").selectOption("");
  await key(page, "go:2").click();
  await testAll(page);
  for (const k of LETTERS) for (const t of TESTS) await key(page, "obs:" + k + ":" + t).selectOption(yn(u(k).results[t]));
  await key(page, "check-obs").click();
  await key(page, "next:3").click();
  for (const k of LETTERS) await key(page, "kind:" + k).selectOption(u(k).sample.kind);
  await key(page, "check-kind").click();
  await expect(key(page, "next:4")).toBeVisible();
  await expect(page.locator("#zsa-msl-task")).toContainText("____");
  const starch = model.byId(run, "starch").letter;
  await expect(key(page, "pick:" + starch)).toContainText("clear, colorless");
  await coagulateFrom(page);
  await key(page, "next:5").click();
  await page.fill("#zsa-msl-a2", "An answer that is long enough to compare.");
  await key(page, "show:2").click();
  await expect(page.locator("#zsa-msl-m2")).toContainText("Unknown " + starch + " (Boiled starch and water) was clear like the solutions");
  await finish(page);
});

test("keyboard: picking unknowns, running tests and checking work without a mouse", async ({page}) => {
  await open(page, "?seed=" + SEED, {reduced: true});
  for (const k of LETTERS) { await key(page, "guess:" + k).focus(); await page.keyboard.press("ArrowDown"); }
  await expect(key(page, "next:2")).toBeVisible();
  await key(page, "next:2").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-msl-task-title")).toBeFocused();
  await key(page, "pick:C").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "pick:C")).toHaveAttribute("aria-pressed", "true");
  await expect(key(page, "pick:C")).toBeFocused();
  for (const t of TESTS) { await key(page, "test:" + t).focus(); await page.keyboard.press("Enter"); await expect(key(page, "test:" + t)).toBeFocused(); }
  await key(page, "obs:C:beam").focus();
  await page.keyboard.press("ArrowDown");
  await expect(key(page, "obs:C:beam")).toHaveValue("yes");
  await finish(page);
});

test("the language switches in place and keeps the run, the work and the feedback", async ({page}) => {
  await open(page, "?seed=" + SEED, {reduced: true});
  await guessAll(page);
  await testAll(page);
  await recordAll(page);
  await key(page, "next:3").click();
  await key(page, "kind:B").selectOption("solution");
  await key(page, "check-kind").click();
  await expect(page.locator("#zsa-msl-kind-B-fb")).toContainText("Unknown B may look like a solution");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("#zsa-msl-task-title")).toHaveText("Clasifícalos");
  expect(new URL(page.url()).searchParams.get("seed")).toBe(String(SEED));
  await expect(page.locator("#zsa-msl-kind-B-fb")).toContainText("Desconocido B puede verse como una solución");
  await expect(page.locator("#zsa-msl-back")).toHaveAttribute("href", "https://zornscience.org/es/science/chemistry/unit-7-solutions/characteristics-of-solutions/");
  await expect(page.locator("h1")).toHaveText("Laboratorio de clasificación de mezclas");
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator("#zsa-msl-task-title")).toHaveText("Sort them");
  await finish(page);
});

test("new run asks first once there is work, and the copy fallback selects the table", async ({page}) => {
  await open(page, "?seed=" + SEED, {noClipboard: true, reduced: true});
  const first = new URL(page.url()).searchParams.get("seed");
  await key(page, "new").click();
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(first);
  const second = new URL(page.url()).searchParams.get("seed");
  await key(page, "guess:A").selectOption("colloid");
  await key(page, "new").click();
  await expect(page.locator("#zsa-msl-confirm")).toBeVisible();
  await key(page, "new-no").click();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(second);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(second);
  await page.goto("/mixture-sorting-lab/?seed=" + SEED);
  await guessAll(page);
  await testAll(page);
  await recordAll(page);
  await sortAll(page);
  await coagulate(page);
  await key(page, "next:5").click();
  await key(page, "copy").click();
  await expect(page.locator("#zsa-msl-copystatus")).toContainText("The data is selected.");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Mixture Sorting Lab");
  await finish(page);
});

// Every step at phone and laptop sizes in both languages: no sideways scrolling, 44 px targets, and axe.
for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      await open(page, "?seed=" + SEED + (lang === "es" ? "&lang=es" : ""), {reduced: true});
      const check = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " sideways").toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("#zsa-msl-bench button, #zsa-msl-task button, #zsa-msl-task select, #zsa-msl-task label.zsa-msl-choice, #zsa-msl-runbar button, #zsa-msl-track button"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.getAttribute("data-zsa-key") || b.textContent.trim(), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, label);
      };
      await check("look");
      await guessAll(page, "colloid");
      await check("test, nothing run");
      await testAll(page, ["A", "B"]);
      await key(page, "pick:B").click();
      await key(page, "test:filter").click();
      await key(page, "obs:A:settles").selectOption("no");
      await key(page, "check-obs").click();
      await check("test with notes");
      await testAll(page);
      for (const k of LETTERS) for (const t of TESTS) await key(page, "obs:" + k + ":" + t).selectOption(yn(U(k).results[t]));
      await key(page, "check-obs").click();
      await check("test done");
      await key(page, "next:3").click();
      await key(page, "check-kind").click();
      await check("sort with notes");
      for (const k of LETTERS) await key(page, "kind:" + k).selectOption(U(k).sample.kind);
      await key(page, "check-kind").click();
      await check("sort done");
      await key(page, "next:4").click();
      await check("coagulation, before vinegar");
      await key(page, "to-milk").click();
      await key(page, "vinegar").click();
      await key(page, "test:beam").click();
      await key(page, "check-coag").click();
      await check("coagulation with notes");
      for (const t of TESTS) await key(page, "test:" + t).click();
      for (const t of TESTS) await key(page, "obs:curdled:" + t).selectOption("yes");
      await key(page, "kind:curdled").selectOption("suspension");
      await key(page, "coag:clump").check();
      await key(page, "check-coag").click();
      await check("coagulation done");
      await key(page, "next:5").click();
      for (let i = 0; i < 4; i++) { await page.fill("#zsa-msl-a" + i, "An answer that is long enough to compare."); await key(page, "show:" + i).click(); }
      await check("reflect");
      await finish(page);
    });
  }
}

test("reduced motion settles at once; normal motion shows the time-lapse with Skip to 10 minutes", async ({page}) => {
  await open(page, "?seed=" + SEED, {reduced: true});
  await key(page, "test:settles").click();
  await expect(page.locator("#zsa-msl-clock")).toHaveText("Time standing: 10 min");
  await expect(key(page, "skip")).toHaveCount(0);
  const p2 = await page.context().newPage();
  await p2.goto("/mixture-sorting-lab/?seed=" + SEED);
  await p2.locator('[data-zsa-key="test:settles"]').click();
  await expect(p2.locator('[data-zsa-key="skip"]')).toBeVisible();
  await expect(p2.locator('[data-zsa-key="skip"]')).toBeFocused();
  await p2.locator('[data-zsa-key="skip"]').click();
  await expect(p2.locator("#zsa-msl-caption")).toContainText("After 10 minutes, a layer of solid has collected on the bottom of Unknown A");
  await expect(p2.locator('[data-zsa-key="test:settles"]')).toHaveText("Stir and let it stand again");
  await finish(page);
});

test("links: back to the lesson, safe from=, clean share link, local requests only, embed", async ({page}) => {
  const requests = [];
  page.on("request", req => requests.push(req.url()));
  const lesson = "https://zornscience.org/science/chemistry/unit-7-solutions/characteristics-of-solutions/";
  await open(page, "?seed=" + SEED + "&from=" + encodeURIComponent(lesson + "#practice"));
  await expect(page.locator("#zsa-msl-back")).toHaveAttribute("href", lesson + "#practice");
  await page.goto("/mixture-sorting-lab/?from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-msl-back")).toHaveAttribute("href", lesson);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/mixture-sorting-lab/");
  expect(requests.filter(u => !u.startsWith("http://127.0.0.1"))).toEqual([]);
  await page.goto("/mixture-sorting-lab/?embed=1&seed=" + SEED);
  await expect(page.locator(".zsa-about")).toBeHidden();
  await expect(page.locator("#zsa-msl-back")).toBeHidden();
  await finish(page);
});
