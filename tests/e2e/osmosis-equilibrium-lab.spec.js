"use strict";
// Osmosis at Equilibrium Lab in the browser. Every test fails on console errors or warnings, page errors, CSP
// violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. Runs come from the same
// model the page uses, so each test knows the counts: the model is tested on its own in
// tests/unit/osmosis-equilibrium-lab.test.js.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../osmosis-equilibrium-lab/model.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const SEED = 2222;
const RUN = model.generate(SEED);
const TOTAL = id => model.totals(RUN.runs[id]);
const [A, B] = RUN.pair.map(n => RUN.runs.equal[n - 1]);

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__oeMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  if (opts.noClipboard) await page.addInitScript(() => { Object.defineProperty(navigator, "clipboard", {value: undefined}); document.execCommand = () => false; });
  // Record any text the page asks to translate that has no Spanish. The About section has its own Spanish in
  // the page (tools/build-about.js), so its English is skipped here.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Count the water molecules that cross a cell membrane in six|Passive Transport$|Biology$)/.test(text)) window.__oeMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.goto("/osmosis-equilibrium-lab/" + query);
  await expect(page.locator("#zsa-oe-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__oeMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const live = page => page.locator("#zsa-oe-live");

// Observe one solution: choose it, predict, show every window.
async function observe(page, id, prediction) {
  await key(page, "solution:" + id).click();
  await key(page, "predict:" + prediction).check();
  await key(page, "all-windows").click();
  await expect(page.locator("#zsa-oe-compare-title")).toBeFocused();
}
async function stepOne(page) {
  await observe(page, "lower", "swell");
  await observe(page, "equal", "same");
  await observe(page, "higher", "shrink");
}
async function stepTwo(page) {
  await key(page, "go:2").click();
  await key(page, "explain:both").check();
  await key(page, "check-explain").click();
  await expect(key(page, "next:3")).toBeFocused();
}
const RIGHT = ["crossing:both", "net:none", "totals:equal", "volume:start", "rate:same", "cancel:cancel"];
const cer = (page, pick) => key(page, "zsa-oe-cer-" + pick);

for (const lang of ["en", "es"]) {
  test("whole lab with mistakes and feedback (" + lang + ")", async ({page, context}) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const es = lang === "es";
    await open(page, "?seed=" + SEED + (es ? "&lang=es" : ""));
    await expect(page.locator("h1")).toHaveText(es ? "Laboratorio de ósmosis en equilibrio" : "Osmosis at Equilibrium Lab");
    // Nothing takes focus on first load.
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    // Step 2 is locked until all three solutions are observed.
    await key(page, "go:2").click({force: true});
    await expect(live(page)).toHaveText(es ? "Primero termina el paso 1." : "Finish step 1 first.");
    // Next window does nothing before a prediction, and says why.
    await key(page, "next-window").click({force: true}); // aria-disabled, but still answers a click
    await expect(live(page)).toHaveText(es ? "Primero haz tu predicción." : "Make your prediction first.");
    await expect(page.locator("#zsa-oe-readout")).toContainText(es ? "Intervalo 0 de 6" : "Window 0 of 6");
    // Less sugar outside, one window at a time: the readout, table and drawing agree.
    await key(page, "predict:shrink").check();
    const first = RUN.runs.lower[0];
    await key(page, "next-window").click();
    await expect(key(page, "next-window")).toBeFocused();
    await expect(page.locator("#zsa-oe-readout")).toHaveText(es
      ? "Intervalo 1 de 6: " + first.in + " moléculas de agua entraron a la célula y " + first.out + " salieron. Neto: +" + first.net + ". Volumen de la célula: " + first.volume + " unidades."
      : "Window 1 of 6: " + first.in + " water molecules crossed into the cell and " + first.out + " crossed out. Net: +" + first.net + ". Cell volume: " + first.volume + " units.");
    await expect(page.locator(".zsa-oe-scene [role=img]")).toHaveAttribute("aria-label", new RegExp(String(first.volume)));
    // The prediction locks once counting starts.
    await expect(key(page, "predict:swell")).toBeDisabled();
    for (let i = 2; i <= 6; i++) await key(page, "next-window").click();
    await expect(page.locator("#zsa-oe-compare-title")).toBeFocused();
    const low = TOTAL("lower");
    await expect(page.locator(".zsa-oe-total")).toContainText(String(low.in));
    await expect(page.locator(".zsa-oe-compare")).toContainText(es ? "Predijiste que la célula iba a encogerse." : "You predicted the cell would shrink.");
    await expect(page.locator(".zsa-oe-compare")).toContainText(String(low.volume));
    // The equal and higher solutions through the bench's own next button.
    await key(page, "try:equal").click();
    await expect(key(page, "solution:equal")).toHaveAttribute("aria-pressed", "true");
    await key(page, "predict:same").check();
    await key(page, "all-windows").click();
    await expect(page.locator(".zsa-oe-compare")).toContainText(es ? "Tu predicción acertó." : "Your prediction matched.");
    await expect(page.locator(".zsa-oe-compare")).toContainText(es ? "No hubo movimiento neto de agua." : "There was no net movement of water.");
    await key(page, "try:higher").click();
    await key(page, "predict:shrink").check();
    await key(page, "all-windows").click();
    await expect(page.locator(".zsa-oe-compare")).toContainText(String(TOTAL("higher").volume));
    await expect(page.locator("#zsa-oe-progress")).toContainText(es ? "3 de 3" : "3 of 3");
    // Step 2: two windows side by side, then the misconceptions answered with the counts.
    await key(page, "bench-next:2").click();
    await expect(page.locator("#zsa-oe-task-title")).toBeFocused();
    await expect(page.locator(".zsa-oe-window")).toHaveCount(2);
    await expect(page.locator(".zsa-oe-window").first()).toContainText((es ? "Entran a la célula: " : "Into the cell: ") + A.in);
    await expect(page.locator(".zsa-oe-window").nth(1)).toContainText((es ? "Salen de la célula: " : "Out of the cell: ") + B.out);
    await expect(page.locator(".zsa-oe-equilibrium")).toContainText(es ? "Equilibrio dinámico" : "Dynamic equilibrium");
    await key(page, "check-explain").click();
    await expect(page.locator("#zsa-oe-explainfb")).toContainText(es ? "Primero elige una explicación." : "Choose an explanation first.");
    await key(page, "explain:stopped").check();
    await key(page, "check-explain").click();
    await expect(page.locator("#zsa-oe-explainfb")).toContainText(String(A.in));
    await expect(page.locator("#zsa-oe-explainfb")).toHaveClass(/retry/);
    await key(page, "explain:slowing").check();
    await key(page, "check-explain").click();
    await expect(page.locator("#zsa-oe-explainfb")).toContainText(es ? "por azar" : "by chance");
    await key(page, "explain:both").check();
    await key(page, "check-explain").click();
    await expect(page.locator("#zsa-oe-explainfb")).toHaveClass(/good/);
    await expect(key(page, "next:3")).toBeFocused();
    await expect(key(page, "explain:stopped")).toBeDisabled();
    // Step 3: blanks, one wrong evidence pick answered with the student's numbers, then all right.
    await key(page, "next:3").click();
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-oe-cer-note").first()).toContainText(es ? "Llena los dos espacios" : "Fill both blanks");
    for (const pick of RIGHT) await cer(page, pick === "totals:equal" ? "totals:lower" : pick).check();
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-oe-cer-note")).toHaveCount(1);
    await expect(page.locator(".zsa-oe-cer-note")).toContainText(String(TOTAL("equal").in));
    await cer(page, "totals:equal").check();
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-oe-cerfb")).toHaveClass(/good/);
    await expect(page.locator("#zsa-oe-potato")).toHaveAttribute("href", new RegExp("/osmosis-lab/" + (es ? "\\?lang=es" : "$")));
    await key(page, "copy").click();
    await expect(page.locator("#zsa-oe-copystatus")).toHaveText(es ? "Copiado. Pégalo en tu hoja de trabajo o documento." : "Copied. Paste it into your worksheet or document.");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("2222");
    expect(copied).toContain(es ? low.in + " entraron, " + low.out + " salieron, neto +" + low.net : low.in + " in, " + low.out + " out, net +" + low.net);
    expect(copied).toContain("−" + Math.abs(TOTAL("higher").net));
    expect(copied).toContain("osmosis-equilibrium-lab/?seed=2222" + (es ? "&lang=es" : ""));
    await expect(page.locator("#zsa-oe-track [aria-disabled]")).toHaveCount(0);
    await finish(page);
  });
}

test("keyboard: solutions, prediction and windows work without a mouse", async ({page}) => {
  await open(page, "?seed=" + SEED);
  await key(page, "solution:higher").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "solution:higher")).toHaveAttribute("aria-pressed", "true");
  await expect(key(page, "solution:higher")).toBeFocused();
  await key(page, "predict:swell").focus();
  await page.keyboard.press("ArrowDown");
  await expect(key(page, "predict:shrink")).toBeChecked();
  await key(page, "next-window").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "next-window")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.locator("#zsa-oe-readout")).toContainText("Window 2 of 6");
  await key(page, "all-windows").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-oe-compare-title")).toBeFocused();
  await finish(page);
});

test("the language switches in place and keeps the run and the work", async ({page}) => {
  await open(page, "?seed=" + SEED);
  await stepOne(page);
  await key(page, "go:2").click();
  await key(page, "explain:sugar").check();
  await key(page, "check-explain").click();
  await expect(page.locator("#zsa-oe-explainfb")).toContainText("does not let sugar through");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("#zsa-oe-task-title")).toHaveText("Compara dos intervalos");
  await expect(page.locator("#zsa-oe-explainfb")).toContainText("no deja pasar el azúcar");
  await expect(key(page, "explain:sugar")).toBeChecked();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(String(SEED));
  await expect(page.locator("#zsa-oe-back")).toHaveAttribute("href", "https://zornscience.org/es/science/biology/unit-6-cells-and-homeostasis/passive-transport/");
  await expect(page.locator("h1")).toHaveText("Laboratorio de ósmosis en equilibrio");
  await expect(page.locator(".zsa-oe-total").first()).toContainText("Total");
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator("#zsa-oe-task-title")).toHaveText("Compare two windows");
  await finish(page);
});

test("new run asks first once there is work, and the copy fallback selects the table", async ({page}) => {
  await open(page, "?seed=" + SEED, {noClipboard: true});
  const first = new URL(page.url()).searchParams.get("seed");
  await key(page, "new").click();
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(first);
  const second = new URL(page.url()).searchParams.get("seed");
  await key(page, "predict:swell").check();
  await key(page, "new").click();
  await expect(page.locator("#zsa-oe-confirm")).toBeVisible();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(second);
  await expect(key(page, "predict:swell")).toBeChecked();
  await key(page, "new").click();
  await key(page, "new-yes").click();
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(second);
  await expect(key(page, "predict:swell")).not.toBeChecked();
  await page.goto("/osmosis-equilibrium-lab/?seed=" + SEED);
  await stepOne(page);
  await stepTwo(page);
  await key(page, "next:3").click();
  for (const pick of RIGHT) await cer(page, pick).check();
  await key(page, "check-cer").click();
  await key(page, "copy").click();
  await expect(page.locator("#zsa-oe-copystatus")).toContainText("The data is selected.");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Osmosis at Equilibrium Lab");
  await finish(page);
});

// Every step at phone and laptop sizes in both languages: no sideways scrolling, 44 px targets, and axe.
for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      await open(page, "?seed=" + SEED + (lang === "es" ? "&lang=es" : ""));
      const check = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " sideways").toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("#zsa-oe-bench button, #zsa-oe-task button, #zsa-oe-bench label.zsa-oe-choice, #zsa-oe-task label.zsa-oe-choice, #zsa-oe-task label.zsa-oe-chip, #zsa-oe-runbar button, #zsa-oe-track button, .zsa-oe-model summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.getAttribute("data-zsa-key") || b.textContent.trim(), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, label);
      };
      await check("start");
      await key(page, "predict:swell").check();
      await key(page, "next-window").click();
      await check("one window");
      await key(page, "all-windows").click();
      await check("lower done");
      await observe(page, "equal", "swell");
      await observe(page, "higher", "shrink");
      await check("all observed");
      await key(page, "bench-next:2").click();
      await key(page, "explain:slowing").check();
      await key(page, "check-explain").click();
      await check("compare with feedback");
      await key(page, "explain:both").check();
      await key(page, "check-explain").click();
      await key(page, "next:3").click();
      await key(page, "check-cer").click();
      await check("explain with notes");
      for (const pick of RIGHT) await cer(page, pick).check();
      await key(page, "check-cer").click();
      await page.locator(".zsa-oe-model summary").click();
      await check("done");
      await finish(page);
    });
  }
}

test("links: back to the lesson, safe from=, clean share link, local requests only, embed", async ({page}) => {
  const requests = [];
  page.on("request", req => requests.push(req.url()));
  const lesson = "https://zornscience.org/science/biology/unit-6-cells-and-homeostasis/passive-transport/";
  await open(page, "?seed=" + SEED + "&from=" + encodeURIComponent(lesson + "#practice"));
  await expect(page.locator("#zsa-oe-back")).toHaveAttribute("href", lesson + "#practice");
  await page.goto("/osmosis-equilibrium-lab/?from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-oe-back")).toHaveAttribute("href", lesson);
  // Without a seed the page picks one and writes it into the address.
  expect(new URL(page.url()).searchParams.get("seed")).toMatch(/^\d+$/);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/osmosis-equilibrium-lab/");
  expect(requests.filter(u => !u.startsWith("http://127.0.0.1"))).toEqual([]);
  await page.goto("/osmosis-equilibrium-lab/?embed=1&seed=" + SEED);
  await expect(page.locator(".zsa-about")).toBeHidden();
  await expect(page.locator("#zsa-oe-back")).toBeHidden();
  await finish(page);
});
