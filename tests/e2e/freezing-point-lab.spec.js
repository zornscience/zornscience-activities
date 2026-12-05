"use strict";
// Freezing Point Depression Lab in the browser. Every test fails on console errors or warnings, page errors, CSP
// violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. Runs come from the same
// model the page uses, so each test knows the answers: the model is tested on its own in
// tests/unit/freezing-point-lab.test.js.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../freezing-point-lab/model.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const SEED = 2222;
const RUN = model.generate(SEED);
const TR = id => RUN.trials.find(t => t.id === id);
const IDS = ["water", "sucrose", "nacl", "cacl2"];
const W = TR("water").freezingPoint;
const DROP = id => model.dropOf(W, TR(id).freezingPoint);
const RATIO = id => model.ratioOf(DROP(id), DROP("sucrose"));

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__fpdMissing = [];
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
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Cool pure water and three|Characteristics of Solutions$|Heating & Cooling Curves$|Chemistry$)/.test(text)) window.__fpdMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/freezing-point-lab/" + query);
  await expect(page.locator("#zsa-fpd-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__fpdMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const task = page => page.locator("#zsa-fpd-task");
const minus = v => String(v).replace("-", "−");

async function cool(page, id) {
  await key(page, "tube:" + id).click();
  await key(page, "start").click();
  await expect(key(page, "start")).toBeVisible({timeout: 15000});
  await expect(key(page, "reading")).toHaveText(minus(TR(id).endReading.toFixed(1)));
}
async function stepTwo(page) {
  await key(page, "predict:nacl").click();
  await key(page, "next:2").click();
  for (const id of IDS) {
    await cool(page, id);
    await page.fill("#zsa-fpd-fp-" + id, String(TR(id).freezingPoint));
    await key(page, "check-fp:" + id).click();
    await expect(page.locator("#zsa-fpd-fpfb-" + id)).toHaveClass(/good/);
  }
}
async function stepThree(page) {
  await key(page, "next:3").click();
  for (const id of ["sucrose", "nacl", "cacl2"]) {
    await page.fill("#zsa-fpd-drop-" + id, String(DROP(id)));
    await key(page, "particles:" + id + ":" + TR(id).sample.particles).check();
    if (id !== "sucrose") await page.fill("#zsa-fpd-ratio-" + id, String(RATIO(id)));
  }
  await key(page, "check-drops").click();
  await expect(key(page, "next:4")).toBeVisible();
}

for (const lang of ["en", "es"]) {
  test("whole lab with mistakes and hints (" + lang + ")", async ({page, context}) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const es = lang === "es";
    await open(page, "?seed=" + SEED + (es ? "&lang=es" : ""));
    await expect(page.locator("h1")).toHaveText(es ? "Laboratorio de descenso del punto de congelación" : "Freezing Point Depression Lab");
    // Step 2 is locked until a prediction is chosen.
    await key(page, "go:2").click({force: true});
    await expect(page.locator("#zsa-fpd-live")).toHaveText(es ? "Primero termina el paso 1." : "Finish step 1 first.");
    await key(page, "predict:cacl2").click();
    await key(page, "next:2").click();
    await expect(page.locator("#zsa-fpd-task-title")).toBeFocused();
    // A row cannot be typed in before its tube is cooled.
    await expect(page.locator("#zsa-fpd-fp-water")).toHaveCount(0);
    await cool(page, "water");
    // Pure water reads 0.2 °C on this thermometer: 0 is the named slip, the dip is another.
    await page.fill("#zsa-fpd-fp-water", "0");
    await key(page, "check-fp:water").click();
    await expect(page.locator("#zsa-fpd-fpfb-water")).toContainText(es ? "como muchos termómetros reales" : "like many real thermometers");
    await page.fill("#zsa-fpd-fp-water", String(TR("water").dipReading));
    await key(page, "check-fp:water").click();
    // Second miss: the hint now says where the curve levels off.
    await expect(page.locator("#zsa-fpd-fpfb-water")).toContainText(es ? "la curva se nivela en 0.2 °C" : "the curve levels off at 0.2 °C");
    await page.fill("#zsa-fpd-fp-water", "0.2");
    await page.locator("#zsa-fpd-fp-water").press("Enter");
    await expect(page.locator("#zsa-fpd-fpfb-water")).toHaveClass(/good/);
    for (const id of ["sucrose", "nacl", "cacl2"]) {
      await cool(page, id);
      if (id === "sucrose") {
        await page.fill("#zsa-fpd-fp-sucrose", String(-TR("sucrose").freezingPoint));
        await key(page, "check-fp:sucrose").click();
        await expect(page.locator("#zsa-fpd-fpfb-sucrose")).toContainText(es ? "signo menos" : "minus sign");
      }
      if (id === "nacl") {
        await page.fill("#zsa-fpd-fp-nacl", String(TR("nacl").endReading));
        await key(page, "check-fp:nacl").click();
        await expect(page.locator("#zsa-fpd-fpfb-nacl")).toContainText(es ? "última lectura" : "last reading");
      }
      await page.fill("#zsa-fpd-fp-" + id, minus(TR(id).freezingPoint) + " °C");
      await key(page, "check-fp:" + id).click();
      await expect(page.locator("#zsa-fpd-fpfb-" + id)).toHaveClass(/good/);
    }
    await expect(page.locator("#zsa-fpd-live")).toContainText(es ? "Ya tienes los cuatro" : "All four freezing points are in.");
    // Zoom and the readings table.
    await key(page, "zoom").click();
    await expect(key(page, "zoom")).toHaveText(es ? "Mostrar todo el ensayo" : "Show the whole run");
    await expect(page.locator(".zsa-fpd-tablebox tbody tr")).toHaveCount(61);
    // Step 3 with mistakes.
    await key(page, "next:3").click();
    await page.fill("#zsa-fpd-drop-sucrose", String(-DROP("sucrose")));
    await page.fill("#zsa-fpd-drop-nacl", String(-TR("nacl").freezingPoint));
    await key(page, "particles:cacl2:2").check();
    await page.fill("#zsa-fpd-ratio-nacl", String(model.ratioOf(DROP("sucrose"), DROP("nacl"))));
    await key(page, "check-drops").click();
    await expect(page.locator("#zsa-fpd-dropfb-sucrose")).toContainText(es ? "número positivo" : "positive number");
    await expect(page.locator("#zsa-fpd-dropfb-nacl")).toContainText(es ? "no de 0 °C" : "not from 0 °C");
    await expect(page.locator("#zsa-fpd-partfb-cacl2")).toContainText(es ? "dos iones cloruro" : "two chloride ions");
    await expect(page.locator("#zsa-fpd-ratiofb-nacl")).toContainText(es ? "Divide al revés" : "Divide the other way");
    await expect(page.locator("#zsa-fpd-drop-sucrose")).toBeFocused();
    for (const id of ["sucrose", "nacl", "cacl2"]) {
      await page.fill("#zsa-fpd-drop-" + id, String(DROP(id)));
      await key(page, "particles:" + id + ":" + TR(id).sample.particles).check();
      if (id !== "sucrose") await page.fill("#zsa-fpd-ratio-" + id, String(RATIO(id)));
    }
    await key(page, "check-drops").click();
    await expect(key(page, "next:4")).toBeFocused();
    await expect(page.locator(".zsa-fpd-equation")).toHaveCount(3);
    await expect(key(page, "check-drops")).toHaveCount(0);
    // Checked answers are locked once the check button is gone.
    await expect(page.locator("#zsa-fpd-drop-nacl")).toHaveAttribute("readonly", "");
    await expect(page.locator("#zsa-fpd-ratio-cacl2")).toHaveAttribute("readonly", "");
    await expect(key(page, "particles:cacl2:1")).toBeDisabled();
    // Step 4: a wrong conclusion uses the student's own data, then the right one.
    await key(page, "next:4").click();
    await expect(page.locator(".zsa-fpd-bars title")).toContainText("1.2");
    await key(page, "conclude:mass").check();
    await key(page, "check-conclude").click();
    await expect(page.locator("#zsa-fpd-concludefb")).toContainText("4.45 g");
    await key(page, "conclude:kind").check();
    await key(page, "check-conclude").click();
    await expect(page.locator("#zsa-fpd-concludefb")).toContainText("2.4 °C");
    await key(page, "conclude:particles").check();
    await key(page, "check-conclude").click();
    await expect(page.locator(".zsa-fpd-prediction")).toContainText(es ? "Acertaste" : "You were right");
    await expect(key(page, "conclude:mass")).toBeDisabled();
    // Step 5: write first, then compare; Copy my data.
    await key(page, "next:5").click();
    await key(page, "show:0").click();
    await expect(page.locator("#zsa-fpd-live")).toHaveText(es ? "Primero escribe tu propia respuesta. Luego compara." : "Write your own answer first. Then compare.");
    await expect(page.locator("#zsa-fpd-a0")).toBeFocused();
    for (let i = 0; i < 4; i++) { await page.fill("#zsa-fpd-a" + i, "An answer that is long enough to compare."); await key(page, "show:" + i).click(); }
    await expect(page.locator("#zsa-fpd-m3")).toContainText("4.8 °C");
    await page.fill("#zsa-fpd-a1", "My revised answer: the number of particles decides the drop.");
    await expect(page.locator("#zsa-fpd-datatable")).toContainText("My revised answer: the number of particles decides the drop.");
    await key(page, "copy").click();
    await expect(page.locator("#zsa-fpd-copystatus")).toHaveText(es ? "Copiado. Pégalo en tu hoja de trabajo o documento." : "Copied. Paste it into your worksheet or document.");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("2222");
    expect(copied).toContain("−2.2 °C");
    expect(copied).toContain("2.4 °C, 2, 2.0");
    expect(copied).toContain("My revised answer: the number of particles decides the drop.");
    expect(copied).toContain("freezing-point-lab/?seed=2222" + (es ? "&lang=es" : ""));
    await expect(page.locator("#zsa-fpd-track [aria-disabled]")).toHaveCount(0);
    await finish(page);
  });
}

test("keyboard: tubes, cooling, typing and checking work without a mouse; focus stays put while a tube cools", async ({page}) => {
  await open(page, "?seed=" + SEED);
  await key(page, "predict:water").focus();
  await page.keyboard.press("Space");
  await expect(key(page, "next:2")).toBeVisible();
  await key(page, "next:2").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-fpd-task-title")).toBeFocused();
  await key(page, "tube:nacl").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "tube:nacl")).toHaveAttribute("aria-pressed", "true");
  await expect(key(page, "tube:nacl")).toBeFocused();
  await key(page, "start").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "skip")).toBeFocused();
  // While it cools, focus on another control is not taken away by the redraws.
  await key(page, "zoom").focus();
  await page.waitForTimeout(400);
  await expect(key(page, "zoom")).toBeFocused();
  await key(page, "skip").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "start")).toBeFocused();
  await page.locator("#zsa-fpd-fp-nacl").focus();
  await page.keyboard.type(minus(TR("nacl").freezingPoint));
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-fpd-fpfb-nacl")).toHaveClass(/good/);
  await finish(page);
});

test("the language switches in place and keeps the run and the work", async ({page}) => {
  await open(page, "?seed=" + SEED);
  await stepTwo(page);
  // Feedback is drawn again in the new language.
  await expect(page.locator("#zsa-fpd-fpfb-cacl2")).toHaveText(/Right\./);
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("#zsa-fpd-task-title")).toHaveText("Enfría los tubos");
  await expect(page.locator("#zsa-fpd-fpfb-cacl2")).toContainText("Correcto.");
  await expect(page.locator("#zsa-fpd-fpfb-cacl2")).not.toContainText("Right.");
  expect(new URL(page.url()).searchParams.get("seed")).toBe(String(SEED));
  await expect(page.locator("#zsa-fpd-fpfb-cacl2")).toHaveClass(/good/);
  await expect(page.locator("#zsa-fpd-back")).toHaveAttribute("href", "https://zornscience.org/es/science/chemistry/unit-7-solutions/characteristics-of-solutions/");
  await expect(page.locator("h1")).toHaveText("Laboratorio de descenso del punto de congelación");
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator("#zsa-fpd-task-title")).toHaveText("Cool the tubes");
  await finish(page);
});

test("the hint after two tries follows the language toggle", async ({page}) => {
  await open(page, "?seed=" + SEED, {reduced: true});
  await key(page, "predict:nacl").click();
  await key(page, "next:2").click();
  await cool(page, "water");
  for (let i = 0; i < 2; i++) { await page.fill("#zsa-fpd-fp-water", "5"); await key(page, "check-fp:water").click(); }
  await expect(page.locator("#zsa-fpd-fpfb-water")).toContainText("right after the dip");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("#zsa-fpd-fpfb-water")).toContainText("justo después de la bajada");
  await expect(page.locator("#zsa-fpd-fpfb-water")).not.toContainText("right after the dip");
  await finish(page);
});

test("new run asks first once there is work, and the copy fallback selects the table", async ({page}) => {
  await open(page, "?seed=" + SEED, {noClipboard: true, reduced: true});
  const first = new URL(page.url()).searchParams.get("seed");
  await key(page, "new").click();
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(first);
  const second = new URL(page.url()).searchParams.get("seed");
  await key(page, "predict:water").click();
  await key(page, "new").click();
  await expect(page.locator("#zsa-fpd-confirm")).toBeVisible();
  await key(page, "new-no").click();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(second);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(second);
  await page.goto("/freezing-point-lab/?seed=" + SEED);
  await stepTwo(page);
  await stepThree(page);
  await key(page, "next:4").click();
  await key(page, "conclude:particles").check();
  await key(page, "check-conclude").click();
  await key(page, "next:5").click();
  await key(page, "copy").click();
  await expect(page.locator("#zsa-fpd-copystatus")).toContainText("The data is selected.");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Freezing Point Depression Lab");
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
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("#zsa-fpd-bench button, #zsa-fpd-task button, #zsa-fpd-task input[type=text], #zsa-fpd-task label.zsa-fpd-choice, #zsa-fpd-runbar button, #zsa-fpd-track button, #zsa-fpd-bench summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.getAttribute("data-zsa-key") || b.textContent.trim(), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, label);
      };
      await check("predict");
      await key(page, "predict:sucrose").click();
      await key(page, "next:2").click();
      await check("cool, nothing cooled");
      await cool(page, "water");
      await page.fill("#zsa-fpd-fp-water", "0");
      await key(page, "check-fp:water").click();
      await check("cool with a hint");
      for (const id of IDS) { await cool(page, id); await page.fill("#zsa-fpd-fp-" + id, String(TR(id).freezingPoint)); await key(page, "check-fp:" + id).click(); }
      await key(page, "zoom").click();
      await check("cool, all done, zoomed");
      await key(page, "next:3").click();
      await key(page, "check-drops").click();
      await check("drop with hints");
      for (const id of ["sucrose", "nacl", "cacl2"]) {
        await page.fill("#zsa-fpd-drop-" + id, String(DROP(id)));
        await key(page, "particles:" + id + ":" + TR(id).sample.particles).check();
        if (id !== "sucrose") await page.fill("#zsa-fpd-ratio-" + id, String(RATIO(id)));
      }
      await key(page, "check-drops").click();
      await check("drop done");
      await key(page, "next:4").click();
      await key(page, "conclude:ions-only").check();
      await key(page, "check-conclude").click();
      await check("conclude with a hint");
      await key(page, "conclude:particles").check();
      await key(page, "check-conclude").click();
      await key(page, "next:5").click();
      for (let i = 0; i < 4; i++) { await page.fill("#zsa-fpd-a" + i, "An answer that is long enough to compare."); await key(page, "show:" + i).click(); }
      await check("reflect");
      await finish(page);
    });
  }
}

test("reduced motion cools at once; normal motion animates with Skip to the end", async ({page}) => {
  await open(page, "?seed=" + SEED, {reduced: true});
  await key(page, "start").click();
  await expect(key(page, "reading")).toHaveText(minus(TR("water").endReading.toFixed(1)));
  await expect(key(page, "skip")).toHaveCount(0);
  const p2 = await page.context().newPage();
  await p2.goto("/freezing-point-lab/?seed=" + SEED);
  await p2.locator('[data-zsa-key="start"]').click();
  await expect(p2.locator('[data-zsa-key="skip"]')).toBeVisible();
  await expect(p2.locator(".zsa-fpd-apparatus title")).toContainText("has not frozen yet");
  await p2.locator('[data-zsa-key="skip"]').click();
  await expect(p2.locator(".zsa-fpd-apparatus title")).toContainText("Ice crystals are forming");
  await expect(p2.locator('[data-zsa-key="start"]')).toHaveText("Cool it again");
  await finish(page);
});

test("links: back to the lesson, safe from=, clean share link, local requests only, embed", async ({page}) => {
  const requests = [];
  page.on("request", req => requests.push(req.url()));
  const lesson = "https://zornscience.org/science/chemistry/unit-7-solutions/characteristics-of-solutions/";
  await open(page, "?seed=" + SEED + "&from=" + encodeURIComponent(lesson + "#practice"));
  await expect(page.locator("#zsa-fpd-back")).toHaveAttribute("href", lesson + "#practice");
  await page.goto("/freezing-point-lab/?from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-fpd-back")).toHaveAttribute("href", lesson);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/freezing-point-lab/");
  expect(requests.filter(u => !u.startsWith("http://127.0.0.1"))).toEqual([]);
  await page.goto("/freezing-point-lab/?embed=1&seed=" + SEED);
  await expect(page.locator(".zsa-about")).toBeHidden();
  await expect(page.locator("#zsa-fpd-back")).toBeHidden();
  await finish(page);
});
