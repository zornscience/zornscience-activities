"use strict";
// Isotope Sorting Lab in the browser. Every test fails on console errors or warnings, page errors, CSP violations and
// any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. Samples come from the same model the
// page uses, so each test knows the answers: the model is tested on its own in tests/unit/isotope-lab.test.js.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../isotope-lab/model.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const SEED = 1234;
const S = model.generate(SEED);

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__isoMissing = [];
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
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Weigh about 100 atoms|Average Atomic Mass$|Mass Spectroscopy$|Chemistry$)/.test(text)) window.__isoMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/isotope-lab/" + query);
  await expect(page.locator("#zsa-iso-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__isoMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const task = page => page.locator("#zsa-iso-task");
const firstTrayAtom = page => page.locator(".zsa-iso-traygrid .zsa-iso-atom").first();
async function atomId(locator) { return Number((await locator.getAttribute("data-zsa-key")).split(":")[1]); }
// Weigh the first atom in the tray, read the balance and sort it into the bin whose mass matches the reading.
async function sortOneByReading(page, wrongOnPurpose) {
  const atom = firstTrayAtom(page);
  const k = await atomId(atom);
  await atom.click();
  await expect(page.locator("#zsa-iso-reading")).toHaveAttribute("data-settled", "true");
  const reading = await page.locator("#zsa-iso-reading").textContent();
  const bin = S.isotopes.findIndex(iso => iso.mass.toFixed(3) === reading);
  expect(bin, "the reading is one of the isotope masses").toBe(S.atoms[k]);
  await key(page, "bin:" + (wrongOnPurpose ? (bin + 1) % 3 : bin)).click();
  return k;
}
const r = (v, p) => Number(v.toFixed(p));
const PCT = S.counts.map(c => r(c / S.size * 100, 2));
const DEC = PCT.map(p => r(p / 100, 4));
const PROD = S.isotopes.map((iso, i) => r(iso.mass * DEC[i], 4));
const SUM = PROD.reduce((a, b) => a + b, 0);

async function runSortStep(page, es) {
  // Check with nothing on the balance, then sort 30 by hand with one deliberate mistake.
  await key(page, "bin:0").click();
  await expect(page.locator("#zsa-iso-live")).toHaveText(es ? "Primero pon un átomo en la balanza." : "Put an atom on the balance first.");
  let wrong;
  for (let i = 0; i < model.HAND_SORTS; i++) {
    const k = await sortOneByReading(page, i === 2);
    if (i === 2) wrong = k;
    if (i === 0) {
      await key(page, "undo").click();
      await expect(task(page)).toContainText(es ? "0 de " + S.size + " átomos clasificados" : "0 of " + S.size + " atoms sorted");
      await expect(page.locator("#zsa-iso-reading")).toHaveText(S.isotopes[S.atoms[k]].mass.toFixed(3));
      await key(page, "bin:" + S.atoms[k]).click();
    }
  }
  await expect(task(page)).toContainText(es ? "30 de " : "30 of ");
  // Check my sorting finds the wrong atom; Look inside lists it with "!" and it can be weighed and moved.
  await key(page, "check-sort").click();
  await expect(task(page)).toContainText(es ? "1 átomo está en el recipiente equivocado" : "1 atom is in the wrong bin");
  const wrongBin = (S.atoms[wrong] + 1) % 3;
  await key(page, "look:" + wrongBin).click();
  await expect(key(page, "look:" + wrongBin)).toHaveAttribute("aria-expanded", "true");
  const flagged = key(page, "inbin:" + wrong);
  await expect(flagged).toHaveClass(/zsa-iso-inbin--wrong/);
  await expect(flagged).toContainText(es ? "(en el recipiente equivocado)" : "(in the wrong bin)");
  await flagged.click();
  await expect(page.locator("#zsa-iso-reading")).toHaveText(S.isotopes[S.atoms[wrong]].mass.toFixed(3));
  await key(page, "bin:" + S.atoms[wrong]).click();
  await key(page, "check-sort").click();
  await expect(task(page)).toContainText(es ? "Los 30 átomos clasificados están en el recipiente correcto." : "All 30 sorted atoms are in the right bin.");
  // The step 2 tab is locked until the tray is empty.
  // aria-disabled (not disabled), so it stays focusable and says why when pressed.
  await key(page, "step:2").click({force: true});
  await expect(page.locator("#zsa-iso-live")).toHaveText(es ? "Primero termina el paso 1." : "Finish step 1 first.");
  await expect(page.locator("#zsa-iso-task-title")).toContainText(es ? "Paso 1" : "Step 1");
  await key(page, "sort-rest").click();
  await expect(page.locator(".zsa-iso-traygrid")).toHaveCount(0);
  await key(page, "next:2").click();
  await expect(page.locator("#zsa-iso-task-title")).toBeFocused();
}
async function runCountStep(page, es) {
  await key(page, "check-counts").click();
  await expect(task(page)).toContainText(es ? "Escribe un número entero." : "Type a whole number.");
  for (let i = 0; i < 3; i++) await page.fill("#zsa-iso-count-" + i, String(S.counts[i] + (i === 1 ? 2 : 0)));
  await page.fill("#zsa-iso-total", String(S.size + 2));
  await key(page, "check-counts").click();
  await expect(page.locator("#zsa-iso-count-1-fb")).toContainText(es ? "Casi. Vuelve a contar el recipiente de Zo-84" : "Close. Recount the Zo-84 bin");
  await expect(page.locator("#zsa-iso-total-fb")).toContainText(es ? "Corrige tus conteos" : "Fix your counts");
  await expect(page.locator("#zsa-iso-count-1")).toBeFocused();
  await page.fill("#zsa-iso-count-1", String(S.counts[1]));
  await page.fill("#zsa-iso-total", String(S.size + 1));
  await key(page, "check-counts").click();
  await expect(page.locator("#zsa-iso-total-fb")).toContainText(es ? "Suma tus tres conteos" : "Add your three counts");
  await page.fill("#zsa-iso-total", String(S.size));
  await page.locator("#zsa-iso-total").press("Enter");
  await expect(task(page)).toContainText(es ? "Tus conteos son correctos." : "Your counts are right.");
  await key(page, "next:3").click();
}
async function runPercentStep(page, es) {
  await page.fill("#zsa-iso-pct-0", (S.counts[0] / S.size).toFixed(4));
  await page.fill("#zsa-iso-pct-1", String(S.counts[1]));
  await page.fill("#zsa-iso-pct-2", PCT[0].toFixed(2));
  await key(page, "check-percents").click();
  await expect(page.locator("#zsa-iso-pct-0-fb")).toContainText(es ? "Eso es un decimal." : "That is a decimal.");
  await expect(page.locator("#zsa-iso-pct-1-fb")).toContainText(es ? "Ese es el conteo." : "That is the count.");
  await expect(page.locator("#zsa-iso-pct-2-fb")).toContainText(es ? "Ese es el porcentaje de otro isótopo." : "That is the percent for another isotope.");
  for (let i = 0; i < 3; i++) await page.fill("#zsa-iso-pct-" + i, PCT[i].toFixed(2));
  await key(page, "check-percents").click();
  // Seed 1234's rounded percents add up to 100.01%.
  await expect(task(page)).toContainText(es ? "Tus porcentajes suman 100.01%" : "Your percents add up to 100.01%");
  await key(page, "next:4").click();
}
async function runAverageStep(page, es) {
  await expect(task(page).locator(".zsa-iso-formula sub")).toHaveCount(6);
  for (let i = 0; i < 3; i++) await page.fill("#zsa-iso-dec-" + i, i === 0 ? PCT[0].toFixed(2) : DEC[i].toFixed(4));
  await page.fill("#zsa-iso-prod-0", r(S.isotopes[0].massNumber * DEC[0], 4).toFixed(4));
  await page.fill("#zsa-iso-prod-1", r(S.isotopes[1].mass * PCT[1], 2).toFixed(2));
  await page.fill("#zsa-iso-prod-2", PROD[2].toFixed(4));
  await page.fill("#zsa-iso-sum", ((S.isotopes[0].mass + S.isotopes[1].mass + S.isotopes[2].mass) / 3).toFixed(2));
  await key(page, "check-average").click();
  await expect(page.locator("#zsa-iso-dec-0-fb")).toContainText(es ? "sigue siendo un porcentaje" : "still a percent");
  await expect(page.locator("#zsa-iso-prod-0-fb")).toContainText(es ? "no su número de masa (82)" : "not its mass number (82)");
  await expect(page.locator("#zsa-iso-prod-1-fb")).toContainText(es ? "no el porcentaje" : "not the percent");
  await expect(page.locator("#zsa-iso-sum-fb")).toContainText(es ? "promedio simple" : "simple average");
  await expect(task(page).locator(".zsa-iso-work")).toContainText("(81.935 × ____)");
  for (let i = 0; i < 3; i++) { await page.fill("#zsa-iso-dec-" + i, DEC[i].toFixed(4)); await page.fill("#zsa-iso-prod-" + i, PROD[i].toFixed(4)); }
  await page.fill("#zsa-iso-sum", SUM.toFixed(1));
  await key(page, "check-average").click();
  await expect(page.locator("#zsa-iso-sum-fb")).toContainText(es ? "conserva 2 decimales" : "keep 2 decimal places");
  await expect(task(page).locator(".zsa-iso-work")).toContainText("(81.935 × 0.2130) + (83.933 × 0.5278) + (84.926 × 0.2593)");
  await page.fill("#zsa-iso-sum", SUM.toFixed(2));
  await key(page, "check-average").click();
  await expect(task(page)).toContainText(es ? "Tu masa atómica promedio es 83.77 amu." : "Your average atomic mass is 83.77 amu.");
  await key(page, "next:5").click();
}
async function runCompareStep(page, es) {
  await expect(task(page).locator(".zsa-iso-compare")).toContainText("83.77 amu");
  await expect(task(page).locator(".zsa-iso-compare")).toContainText(S.sampleAverage.toFixed(4) + " amu");
  await expect(task(page)).toContainText(es ? "Tu respuesta coincide con el valor real." : "Your answer matches the true value.");
  await expect(task(page)).toContainText(S.periodicValue.toFixed(2) + " amu");
  await expect(task(page).locator(".zsa-iso-numberline")).toHaveAttribute("role", "img");
  await key(page, "big:1000").click();
  await key(page, "big:10000").click();
  await expect(key(page, "big:10000")).toHaveAttribute("aria-disabled", "true");
  const rows = task(page).locator(".zsa-iso-table tbody tr");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(2)).toContainText(model.bigSample(S, 10000).average.toFixed(2));
  await key(page, "next:6").click();
}
async function runReflectStep(page, es) {
  await key(page, "show:0").click();
  await expect(page.locator("#zsa-iso-live")).toHaveText(es ? "Primero escribe tu propia respuesta. Luego compara." : "Write your own answer first. Then compare.");
  await expect(page.locator("#zsa-iso-a0")).toBeFocused();
  for (let i = 0; i < 4; i++) {
    await page.fill("#zsa-iso-a" + i, "My own answer number " + (i + 1) + " in a full sentence.");
    await key(page, "show:" + i).click();
    await expect(page.locator("#zsa-iso-m" + i)).toContainText(es ? "Respuesta de ejemplo" : "Sample answer");
  }
  await expect(page.locator("#zsa-iso-m1")).toContainText("Zo-84");
  // Copy my data equals the table and has the work, the answers and the sample link.
  await key(page, "copy").click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const table = await page.locator("#zsa-iso-datatable").evaluate(t => Array.from(t.rows).map(row => Array.from(row.cells).map(c => c.textContent).join("\t")).join("\n"));
  expect(copied).toBe(table);
  for (const s of [String(SEED), "Zo-82 (81.935 amu)", PCT[1].toFixed(2), "83.77 amu", S.sampleAverage.toFixed(4) + " amu", "My own answer number 4", "isotope-lab/?seed=" + SEED]) expect(copied).toContain(s);
  if (es) expect(copied).toContain("lang=es");
  expect(copied).not.toMatch(/[—–]/);
}

for (const lang of ["en", "es"]) {
  test("whole lab with mistakes and hints (" + lang + ")", async ({page, context}) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const es = lang === "es";
    await open(page, "?seed=" + SEED + (es ? "&lang=es" : ""));
    await expect(page.locator("html")).toHaveAttribute("lang", es ? "es-MX" : "en");
    await expect(page.locator("#zsa-iso-element")).toHaveText(es ? "Zornio (Zo)" : "Zornium (Zo)");
    await expect(page.locator("#zsa-iso-samplebar")).toContainText(String(S.size));
    await runSortStep(page, es);
    await runCountStep(page, es);
    await runPercentStep(page, es);
    await runAverageStep(page, es);
    await runCompareStep(page, es);
    await runReflectStep(page, es);
    await finish(page);
  });
}

test("keyboard only: arrows in the tray, Enter to weigh, 1 2 3 to sort, Tab to the rest", async ({page}) => {
  await open(page, "?seed=" + SEED, {reduced: true});
  // One tab stop in the tray.
  await expect(page.locator('.zsa-iso-traygrid [tabindex="0"]')).toHaveCount(1);
  await page.locator('.zsa-iso-traygrid [tabindex="0"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(key(page, "atom:1")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  const below = await page.evaluate(() => document.activeElement.getAttribute("data-zsa-key"));
  expect(Number(below.split(":")[1])).toBeGreaterThan(2);
  await page.keyboard.press("Home");
  await expect(key(page, "atom:0")).toBeFocused();
  for (let i = 0; i < 6; i++) {
    const k = await atomId(page.locator(":focus"));
    await page.keyboard.press("Enter");
    await expect(page.locator("#zsa-iso-reading")).toHaveText(S.isotopes[S.atoms[k]].mass.toFixed(3));
    // Focus moves to the next atom in the tray, so Enter, a number and Enter keep going.
    await expect(page.locator(".zsa-iso-traygrid .zsa-iso-atom:focus")).toHaveCount(1);
    await page.keyboard.press(String(S.atoms[k] + 1));
    await expect(page.locator("#zsa-iso-live")).toContainText("Atom " + (k + 1) + " (");
  }
  await expect(task(page)).toContainText("6 of " + S.size + " atoms sorted");
  // Number keys do nothing while typing, and with nothing on the balance they do nothing.
  await page.keyboard.press("2");
  await expect(task(page)).toContainText("6 of " + S.size);
  await finish(page);
});

test("drag an atom to the balance, then to a bin; dragging straight to a bin weighs it first", async ({page}) => {
  await page.setViewportSize({width: 1366, height: 1000});
  await open(page, "?seed=" + SEED);
  const a = firstTrayAtom(page), k = await atomId(a);
  const drag = async (from, to) => {
    const f = await from.boundingBox(), tb = await to.boundingBox();
    await page.mouse.move(f.x + f.width / 2, f.y + f.height / 2);
    await page.mouse.down();
    await page.mouse.move(f.x + f.width / 2 + 20, f.y + f.height / 2 + 20, {steps: 4});
    await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2, {steps: 8});
    await page.mouse.up();
  };
  await drag(a, page.locator("#zsa-iso-scale"));
  await expect(key(page, "pan")).toBeVisible();
  await expect(page.locator("#zsa-iso-reading")).toHaveText(S.isotopes[S.atoms[k]].mass.toFixed(3));
  await drag(key(page, "pan"), key(page, "bin:" + S.atoms[k]));
  await expect(page.locator("#zsa-iso-live")).toContainText("Atom " + (k + 1));
  await expect(task(page)).toContainText("1 of " + S.size);
  const b = firstTrayAtom(page), kb = await atomId(b);
  await drag(b, key(page, "bin:0"));
  await expect(page.locator("#zsa-iso-live")).toContainText("Weigh each atom first.");
  await expect(page.locator("#zsa-iso-reading")).toHaveText(S.isotopes[S.atoms[kb]].mass.toFixed(3));
  await finish(page);
});

test("the language switches in place and keeps the sample and the work", async ({page}) => {
  await open(page, "?seed=" + SEED);
  for (let i = 0; i < 3; i++) await sortOneByReading(page);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=1234/);
  await expect(page).toHaveURL(/lang=es/);
  await expect(task(page)).toContainText("3 de " + S.size + " átomos clasificados");
  await expect(page.locator("#zsa-iso-back")).toHaveAttribute("href", "https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/average-atomic-mass/");
  await expect(page.locator(".zsa-about")).toContainText("Masa atómica promedio");
  await expect(page.locator("h1")).toHaveText("Laboratorio de clasificación de isótopos");
  await finish(page);
});

test("new sample asks first once there is work, and the copy fallback selects the table", async ({page}) => {
  await open(page, "", {noClipboard: true});
  const first = new URL(page.url()).searchParams.get("seed");
  expect(first).toMatch(/^\d+$/);
  await firstTrayAtom(page).click();
  await expect(page.locator("#zsa-iso-reading")).toHaveAttribute("data-settled", "true");
  const s = model.generate(Number(first));
  const reading = await page.locator("#zsa-iso-reading").textContent();
  await key(page, "bin:" + s.isotopes.findIndex(iso => iso.mass.toFixed(3) === reading)).click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(task(page)).toContainText("1 of " + s.size);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  const second = new URL(page.url()).searchParams.get("seed");
  expect(second).not.toBe(first);
  await expect(task(page)).toContainText("0 of ");
  // Reach Copy my data quickly with a pinned sample and check the fallback.
  await page.goto("/isotope-lab/?seed=" + SEED);
  for (let i = 0; i < model.HAND_SORTS; i++) await sortOneByReading(page);
  await key(page, "sort-rest").click();
  await key(page, "next:2").click();
  for (let i = 0; i < 3; i++) await page.fill("#zsa-iso-count-" + i, String(S.counts[i]));
  await page.fill("#zsa-iso-total", String(S.size));
  await key(page, "check-counts").click();
  await key(page, "next:3").click();
  for (let i = 0; i < 3; i++) await page.fill("#zsa-iso-pct-" + i, PCT[i].toFixed(2));
  await key(page, "check-percents").click();
  await key(page, "next:4").click();
  for (let i = 0; i < 3; i++) { await page.fill("#zsa-iso-dec-" + i, DEC[i].toFixed(4)); await page.fill("#zsa-iso-prod-" + i, PROD[i].toFixed(4)); }
  await page.fill("#zsa-iso-sum", SUM.toFixed(2));
  await key(page, "check-average").click();
  await key(page, "next:5").click();
  await key(page, "next:6").click();
  await key(page, "copy").click();
  await expect(page.locator("#zsa-iso-copystatus")).toContainText("The data is selected.");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Isotope Sorting Lab");
  // Data says the lab sorted part of the tray.
  await expect(page.locator("#zsa-iso-datatable")).toContainText("Sorted 30 atoms by hand, then the lab sorted the rest");
  await finish(page);
});

// Every step at phone and laptop sizes in both languages: no sideways scrolling, 44 px targets, and axe.
for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page, context}) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.setViewportSize({width, height});
      await open(page, "?seed=" + SEED + (lang === "es" ? "&lang=es" : ""), {reduced: true});
      const check = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " sideways").toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("#zsa-iso-bench button, #zsa-iso-task button, #zsa-iso-task input, #zsa-iso-samplebar button, #zsa-iso-track button"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.getAttribute("data-zsa-key") || b.textContent.trim(), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, label);
      };
      await check("sort");
      for (let i = 0; i < 2; i++) await sortOneByReading(page, i === 1);
      await key(page, "check-sort").click();
      await key(page, "look:0").click();
      await check("sort with a bin open");
      await key(page, "look:0").click();
      for (let i = 0; i < model.HAND_SORTS; i++) await sortOneByReading(page);
      await key(page, "sort-rest").click();
      await key(page, "next:2").click();
      await key(page, "check-counts").click();
      await check("count with hints");
      for (let i = 0; i < 3; i++) await page.fill("#zsa-iso-count-" + i, String(S.counts[i] + (i === 0 ? 1 : 0)));
      await page.fill("#zsa-iso-total", String(S.size));
      await key(page, "check-counts").click();
      // One atom was put in a wrong bin on purpose and never fixed: the count hint sends the student back to step 1.
      await expect(task(page)).toContainText(lang === "es" ? "Regresa al paso 1" : "Go back to step 1");
      await key(page, "step:1").click();
      await key(page, "check-sort").click();
      const flagged = page.locator(".zsa-iso-dot--wrong");
      await expect(flagged).toHaveCount(1);
      for (let b = 0; b < 3; b++) {
        await key(page, "look:" + b).click();
        const w = page.locator(".zsa-iso-inbin--wrong");
        if (await w.count()) { const k = await atomId(w); await w.click(); await key(page, "bin:" + S.atoms[k]).click(); break; }
      }
      await key(page, "step:2").click();
      for (let i = 0; i < 3; i++) await page.fill("#zsa-iso-count-" + i, String(S.counts[i]));
      await key(page, "check-counts").click();
      await key(page, "next:3").click();
      await key(page, "check-percents").click();
      await check("percent with hints");
      for (let i = 0; i < 3; i++) await page.fill("#zsa-iso-pct-" + i, PCT[i].toFixed(2));
      await key(page, "check-percents").click();
      await key(page, "next:4").click();
      await key(page, "check-average").click();
      await check("average with hints");
      for (let i = 0; i < 3; i++) { await page.fill("#zsa-iso-dec-" + i, DEC[i].toFixed(4)); await page.fill("#zsa-iso-prod-" + i, PROD[i].toFixed(4)); }
      await page.fill("#zsa-iso-sum", SUM.toFixed(2));
      await key(page, "check-average").click();
      await key(page, "next:5").click();
      await key(page, "big:1000").click();
      await key(page, "big:10000").click();
      await check("compare");
      await key(page, "next:6").click();
      for (let i = 0; i < 4; i++) { await page.fill("#zsa-iso-a" + i, "An answer that is long enough to compare."); await key(page, "show:" + i).click(); }
      await check("reflect");
      await finish(page);
    });
  }
}

test("reduced motion reads the balance at once; normal motion settles", async ({page}) => {
  await open(page, "?seed=" + SEED, {reduced: true});
  await firstTrayAtom(page).click();
  await expect(page.locator("#zsa-iso-reading")).toHaveAttribute("data-settled", "true");
  const p2 = await page.context().newPage();
  await p2.goto("/isotope-lab/?seed=" + SEED);
  await p2.locator(".zsa-iso-traygrid .zsa-iso-atom").first().click();
  await expect(p2.locator("#zsa-iso-reading")).toHaveText("-.---");
  await expect(p2.locator("#zsa-iso-reading")).toHaveAttribute("data-settled", "true");
  await finish(page);
});

test("links: back to the lesson, safe from=, clean share link, local requests only, embed", async ({page}) => {
  const requests = [];
  page.on("request", req => requests.push(req.url()));
  await open(page, "?seed=" + SEED + "&from=" + encodeURIComponent("https://zornscience.org/science/chemistry/unit-1-atomic-structure/average-atomic-mass/#practice"));
  await expect(page.locator("#zsa-iso-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-1-atomic-structure/average-atomic-mass/#practice");
  await page.goto("/isotope-lab/?from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-iso-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-1-atomic-structure/average-atomic-mass/");
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/isotope-lab/");
  expect(requests.filter(u => !u.startsWith("http://127.0.0.1"))).toEqual([]);
  await page.goto("/isotope-lab/?embed=1&seed=" + SEED);
  await expect(page.locator(".zsa-about")).toBeHidden();
  await expect(page.locator("#zsa-iso-back")).toBeHidden();
  await finish(page);
});
