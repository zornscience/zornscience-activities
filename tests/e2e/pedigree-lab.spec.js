"use strict";
// Pedigree Detective in the browser. Every test fails on console errors or warnings, page errors, CSP violations and
// (with the i18n instrument) any text that has no Mexican Spanish. Cases come from the same model the page uses, so
// the tests know each answer: the model's generator and solver are tested on their own in tests/unit/pedigree-lab.test.js.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../pedigree-lab/model.js");
const data = require("../../pedigree-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

// The first seed whose case has the pattern wanted at the level wanted.
function seedFor(level, pattern, extra) {
  for (let seed = 1; seed < 5000; seed++) {
    const c = model.generate(seed, level);
    if (c.pattern === pattern && (!extra || extra(c))) return seed;
  }
  throw new Error("no seed");
}
async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__pdMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  if (opts.noClipboard) await page.addInitScript((noCopy) => { Object.defineProperty(navigator, "clipboard", {value: undefined}); if (noCopy) document.execCommand = () => false; }, opts.noCopyCommand !== false);
  // Record any text the page asks to translate that has no Spanish. The About section passes through once on load but
  // has its own Spanish in the page (tools/build-about.js), so its English is skipped here.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Read a family tree like a detective|Pedigrees$|Biology$)/.test(text)) window.__pdMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/pedigree-lab/" + query);
  await expect(page.locator("#zsa-pd-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__pdMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const person = (page, id) => page.locator('[data-person="' + id + '"]');
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const task = page => page.locator("#zsa-pd-task");
// A valid evidence and reasoning pair that rules out a wrong pattern, found with the model's own judge.
function evidenceFor(c, wrong) {
  for (const id of c.clues[wrong]) for (const obs of model.observations(c, id)) for (const rule of model.RULES) {
    if (model.judgeEvidence(c, id, obs, wrong, rule).ok) return {id, obs, rule};
  }
  throw new Error("no evidence");
}
// One clue per wrong pattern, the first the model lists.
function pinsFor(c) { return Array.from(new Set(model.PATTERNS.filter(p => p !== c.pattern).map(p => c.clues[p][0]))); }

async function stepOne(page, c, es) {
  const wrong = model.PATTERNS.find(p => p !== c.pattern);
  // Check with nothing pinned.
  await key(page, "check1").click();
  await expect(task(page)).toContainText(es ? "Primero fija al menos una pista" : "Pin at least one clue first");
  for (const id of pinsFor(c)) {
    await person(page, id).click();
    await expect(person(page, id)).toHaveAttribute("aria-pressed", "true");
  }
  await expect(task(page).locator(".zsa-pd-pins")).toContainText(pinsFor(c).join(", "));
  // A wrong pattern twice: a specific hint, the rule-out helper, then a highlighted family.
  await key(page, "pattern:" + wrong).check();
  await key(page, "check1").click();
  await expect(task(page).locator(".zsa-pd-feedback--retry")).toBeVisible();
  await expect(task(page).locator(".zsa-pd-helper")).toBeVisible();
  // The helper states general rules, never that this tree needs a carrier.
  await expect(task(page).locator(".zsa-pd-helper")).not.toContainText(es ? "necesitaría que un portador" : "would also need a carrier");
  await key(page, "check1").click();
  const a = c.clues[wrong][0];
  await expect(person(page, a).locator(".zsa-pd-look")).toHaveCount(1);
  // Cross out the wrong pattern with the helper, and undo it.
  await key(page, "cross:" + wrong).click();
  await expect(task(page).locator(".zsa-pd-choice--crossed")).toHaveCount(1);
  await key(page, "cross:" + wrong).click();
  await expect(task(page).locator(".zsa-pd-choice--crossed")).toHaveCount(0);
  await key(page, "pattern:" + c.pattern).check();
  await key(page, "check1").click();
  await expect(task(page).locator(".zsa-pd-feedback--good")).toBeVisible();
  await key(page, "next1").click();
}
async function stepTwo(page, c, es) {
  // A family member who is not on the list.
  const other = c.people.find(p => c.targets.indexOf(p.id) < 0);
  if (other) {
    await person(page, other.id).click();
    await expect(task(page)).toContainText(es ? "no está en tu lista" : "is not on your list");
  }
  for (const [i, id] of c.targets.entries()) {
    await person(page, id).click();
    await expect(task(page).locator(".zsa-pd-picker h3")).toContainText(id);
    if (i === 0) {
      // One wrong answer, then the clue hint.
      const wrong = model.genotypeChoices(c.pattern, c.people.find(p => p.id === id).sex).find(g => g !== c.answers[id]);
      await key(page, "geno:" + wrong).click();
      await expect(task(page).locator(".zsa-pd-feedback--retry")).toBeVisible();
      await key(page, "hint2").click();
      await expect(task(page).locator(".zsa-pd-feedback--info")).toBeVisible();
      for (const look of c.reasons[id].look) await expect(person(page, look).locator(".zsa-pd-look")).toHaveCount(1);
    }
    await key(page, "geno:" + c.answers[id]).click();
    await expect(task(page).locator(".zsa-pd-feedback--good")).toBeVisible();
    await expect(key(page, "target:" + id)).toContainText(id);
    await expect(person(page, id).locator(".zsa-pd-genolabel")).toHaveCount(1);
  }
  await expect(task(page)).toContainText(c.targets.length + (es ? " de " : " of ") + c.targets.length);
  await key(page, "next2").click();
}
async function stepThree(page, c, es) {
  const pr = c.prediction, keys = c.pattern === "XR" ? ["boy", "girl"] : ["any"];
  // A wrong answer first, then the right one.
  for (const k of keys) await key(page, "chance:" + k + ":" + (pr.chance[k] === 100 ? 0 : 100)).check();
  await key(page, "check3").click();
  await expect(task(page).locator(".zsa-pd-feedback--retry")).toContainText(es ? "Empieza con los progenitores" : "Start with the parents");
  await expect(task(page).locator(".zsa-pd-punnett")).toHaveCount(0);
  for (const k of keys) await key(page, "chance:" + k + ":" + pr.chance[k]).check();
  await key(page, "check3").click();
  await expect(task(page).locator(".zsa-pd-feedback--good")).toBeVisible();
  // The Punnett square is a reveal: four boxes, with the trait boxes marked in words.
  await expect(task(page).locator(".zsa-pd-square tbody td")).toHaveCount(4);
  await expect(task(page).locator(".zsa-pd-cell--trait")).toHaveCount(pr.square.boxes.filter(b => b.affected).length);
  await key(page, "next3").click();
}
async function stepFour(page, c, es) {
  const wrong = model.PATTERNS.filter(p => p !== c.pattern);
  const e1 = evidenceFor(c, wrong[0]);
  await page.locator('input[name="zsa-pd-claim"][value="' + c.pattern + '"]').check();
  await page.locator('input[name="zsa-pd-person1"][value="' + e1.id + '"]').check();
  await page.locator('input[name="zsa-pd-obs1"][value="' + e1.obs + '"]').check();
  // A true fact with the wrong pattern first: the check says which part to change.
  await page.locator('input[name="zsa-pd-out1"][value="' + c.pattern + '"]').check();
  await page.locator('input[name="zsa-pd-rule1"][value="' + e1.rule + '"]').check();
  await key(page, "check4").click();
  await expect(task(page).locator(".zsa-pd-feedback--retry")).toBeVisible();
  await expect(task(page).locator(".zsa-pd-cer-note")).toContainText(es ? "No puedes descartar el patrón" : "You cannot rule out the pattern");
  await page.locator('input[name="zsa-pd-out1"][value="' + wrong[0] + '"]').check();
  const e2 = evidenceFor(c, wrong[1]);
  await page.locator('input[name="zsa-pd-person2"][value="' + e2.id + '"]').check();
  await page.locator('input[name="zsa-pd-obs2"][value="' + e2.obs + '"]').check();
  await page.locator('input[name="zsa-pd-out2"][value="' + wrong[1] + '"]').check();
  await page.locator('input[name="zsa-pd-rule2"][value="' + e2.rule + '"]').check();
  await key(page, "check4").click();
  await expect(task(page).locator(".zsa-pd-feedback--good")).toBeVisible();
  await expect(task(page).locator(".zsa-pd-cer-mark--good")).toHaveCount(5);
  await key(page, "finish").click();
  return {e1, e2};
}

for (const lang of ["en", "es"]) {
  for (const [level, pattern] of [[1, "AR"], [2, "AD"], [3, "XR"]]) {
    test(`pedigree-lab ${lang}: a whole level ${level} ${pattern} case, with misses, hints and Copy my data`, async ({page, context}) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      const seed = seedFor(level, pattern), c = model.generate(seed, level), es = lang === "es";
      await open(page, "?seed=" + seed + "&level=" + level + (es ? "&lang=es" : ""));
      await expect(page.locator("html")).toHaveAttribute("lang", es ? "es-MX" : "en");
      await expect(page).toHaveTitle((es ? "Detective de árboles genealógicos" : "Pedigree Detective") + " | ZornScience");
      await expect(page.locator(".zsa-pd-seed")).toHaveText((es ? "Caso número " : "Case number ") + seed);
      await expect(page.locator("[data-person]")).toHaveCount(c.people.length);
      // Every family member is a named control.
      const first = c.people.find(p => p.father);
      await expect(person(page, first.id)).toHaveAttribute("aria-label", new RegExp("^" + first.id + (es ? ": generación " : ": generation ") + first.gen));
      await stepOne(page, c, es);
      // Changing step moves focus to the new step's heading.
      await expect(page.locator("#zsa-pd-task-title")).toBeFocused();
      await stepTwo(page, c, es);
      await stepThree(page, c, es);
      await stepFour(page, c, es);
      await expect(page.locator("#zsa-pd-task-title")).toHaveText(es ? "Caso cerrado" : "Case closed");
      await key(page, "copy").click();
      await expect(page.locator("#zsa-pd-copystatus")).toContainText(es ? "Copiado" : "Copied");
      const text = await page.evaluate(() => navigator.clipboard.readText());
      const rows = await page.locator("#zsa-pd-datatable tr").evaluateAll(list => list.map(r => Array.from(r.children).map(x => x.textContent).join("\t")));
      expect(text).toBe(rows.join("\n"));
      expect(text).toContain(String(seed));
      for (const id of c.targets) expect(text).toContain(id + " ");
      for (const id of pinsFor(c)) expect(text).toContain(id);
      expect(text).toMatch(es ? /Patrón\t/ : /Pattern\t/);
      expect(text).toContain(es ? "El rasgo es " : "The trait is ");
      expect(text).toContain("https://activities.zornscience.org/pedigree-lab/?seed=" + seed + "&level=" + level + (es ? "&lang=es" : ""));
      expect(text).not.toMatch(/[–—]/);
      await finish(page);
    });
  }
}

test("pedigree-lab: the language switches in place and keeps the case and the progress", async ({page}) => {
  const seed = seedFor(1, "AD"), c = model.generate(seed, 1);
  await open(page, "?seed=" + seed + "&level=1");
  await stepOne(page, c, false);
  const id = c.targets[0];
  await person(page, id).click();
  await key(page, "geno:" + c.answers[id]).click();
  await expect(task(page).locator(".zsa-pd-feedback--good")).toContainText(/^✓Right\. .*(Next up|All genotypes)/);
  await page.getByRole("link", {name: "ES Español", exact: true}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  // Feedback already on screen is rewritten in the new language.
  await expect(task(page).locator(".zsa-pd-feedback--good")).toContainText(/^✓Correcto\. .*(Sigue|Resolviste)/);
  await expect(page).toHaveURL(new RegExp("seed=" + seed + ".*lang=es|lang=es.*seed=" + seed));
  await expect(page.locator("#zsa-pd-task-title")).toHaveText("Paso 2. Deduce los genotipos");
  await expect(page.locator("h1")).toHaveText("Detective de árboles genealógicos");
  await expect(page.locator("#zsa-pd-back")).toHaveAttribute("href", "https://zornscience.org/es/science/biology/unit-10-heredity/pedigrees/");
  await expect(page.locator(".zsa-pd-key summary")).toHaveText("Simbología");
  await expect(person(page, id).locator(".zsa-pd-genolabel")).toHaveCount(1);
  await expect(person(page, id)).toHaveAttribute("aria-label", /Genotipo: /);
  await expect(page.locator("[data-zsa-about-heading]")).toHaveText("Acerca de esta actividad");
  await page.getByRole("link", {name: "EN English", exact: true}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#zsa-pd-task-title")).toHaveText("Step 2. Work out genotypes");
  await expect(task(page).locator(".zsa-pd-feedback--good")).toContainText(/^✓Right\. .*(Next up|All genotypes)/);
  await expect(page.locator(".zsa-pd-key summary")).toHaveText("Key");
  await expect(page.locator("#zsa-pd-back")).toHaveAttribute("href", "https://zornscience.org/science/biology/unit-10-heredity/pedigrees/");
  expect(new URL(page.url()).searchParams.get("lang")).toBeNull();
  await finish(page);
});

test("pedigree-lab: keyboard only, from the first pin to Copy my data", async ({page, context}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const seed = seedFor(1, "AR"), c = model.generate(seed, 1);
  await open(page, "?seed=" + seed + "&level=1", {reduced: true});
  const focusOn = async (loc, max = 120) => {
    for (let i = 0; i < max; i++) {
      if (await loc.evaluate(e => e === document.activeElement)) return;
      await page.keyboard.press("Tab");
    }
    throw new Error("could not reach " + loc);
  };
  // Tab into the tree, then move with the arrow keys and pin with Enter and Space.
  const founder = c.people[0];
  await focusOn(person(page, founder.id));
  const pins = pinsFor(c);
  for (const [i, id] of pins.entries()) {
    const target = c.people.find(p => p.id === id);
    // Walk down to the clue's generation, then across.
    let here = await page.evaluate(() => document.activeElement.getAttribute("data-person"));
    for (let n = 0; n < 12 && here !== id; n++) {
      const now = c.people.find(p => p.id === here);
      await page.keyboard.press(now.gen < target.gen ? "ArrowDown" : now.x < target.x ? "ArrowRight" : "ArrowLeft");
      here = await page.evaluate(() => document.activeElement.getAttribute("data-person"));
    }
    expect(here).toBe(id);
    await page.keyboard.press(i % 2 ? "Space" : "Enter");
    await expect(person(page, id)).toHaveAttribute("aria-pressed", "true");
    await expect(person(page, id)).toBeFocused();
    await expect(page.locator("#zsa-pd-live")).toContainText("pinned as a clue");
  }
  const radio = key(page, "pattern:AD");
  await focusOn(radio);
  await page.keyboard.press("Space");
  // Arrow keys move through the native radio group.
  const order = model.PATTERNS;
  for (let i = 0; i < order.indexOf(c.pattern); i++) await page.keyboard.press("ArrowDown");
  await expect(key(page, "pattern:" + c.pattern)).toBeChecked();
  await focusOn(key(page, "check1"));
  await page.keyboard.press("Enter");
  await expect(task(page).locator(".zsa-pd-feedback--good")).toBeVisible();
  await focusOn(key(page, "next1"));
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-pd-task-title")).toBeFocused();
  for (const id of c.targets) {
    await focusOn(key(page, "target:" + id));
    await page.keyboard.press("Enter");
    await focusOn(key(page, "geno:" + c.answers[id]));
    await page.keyboard.press("Enter");
    await expect(person(page, id).locator(".zsa-pd-genolabel")).toHaveCount(1);
  }
  await focusOn(key(page, "next2"));
  await page.keyboard.press("Enter");
  const want = c.prediction.chance.any;
  await focusOn(key(page, "chance:any:0"));
  await page.keyboard.press("Space");
  for (let i = 0; i < model.PERCENTS.indexOf(want); i++) await page.keyboard.press("ArrowRight");
  await expect(key(page, "chance:any:" + want)).toBeChecked();
  await focusOn(key(page, "check3"));
  await page.keyboard.press("Enter");
  await expect(task(page).locator(".zsa-pd-punnett")).toBeVisible();
  await focusOn(key(page, "next3"));
  await page.keyboard.press("Enter");
  // The CER word banks are native radio groups: Tab in, arrows to choose.
  const pick = async (name, value) => {
    const values = await page.locator('input[name="' + name + '"]').evaluateAll(list => list.map(i => i.value));
    await focusOn(page.locator('input[name="' + name + '"]').first(), 200);
    // Tab lands on the first radio without checking it; Space checks it, then the arrows move.
    await page.keyboard.press("Space");
    for (let i = 0; i < values.indexOf(value); i++) await page.keyboard.press("ArrowRight");
    await expect(page.locator('input[name="' + name + '"][value="' + value + '"]')).toBeChecked();
  };
  const wrong = model.PATTERNS.find(p => p !== c.pattern), e1 = evidenceFor(c, wrong);
  await pick("zsa-pd-claim", c.pattern);
  await pick("zsa-pd-person1", e1.id);
  await pick("zsa-pd-obs1", e1.obs);
  await pick("zsa-pd-out1", wrong);
  await pick("zsa-pd-rule1", e1.rule);
  await focusOn(key(page, "check4"), 200);
  await page.keyboard.press("Enter");
  await expect(task(page).locator(".zsa-pd-feedback--good")).toBeVisible();
  await focusOn(key(page, "finish"));
  await page.keyboard.press("Enter");
  await focusOn(key(page, "copy"));
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-pd-copystatus")).toContainText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Case number (seed)\t" + seed);
  // Try another case starts a new seed at the same level, and Change level moves focus to the level choice.
  await focusOn(key(page, "changelevel"));
  await page.keyboard.press("Enter");
  await expect(key(page, "level:1")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#zsa-pd-live")).toContainText("New case at level 2");
  expect(new URL(page.url()).searchParams.get("level")).toBe("2");
  await finish(page);
});

test("pedigree-lab: copy fallback selects the data, and the case resets with Try another case", async ({page}) => {
  const seed = seedFor(1, "AD"), c = model.generate(seed, 1);
  await open(page, "?seed=" + seed + "&level=1", {noClipboard: true});
  await stepOne(page, c, false);
  await stepTwo(page, c, false);
  await stepThree(page, c, false);
  await stepFour(page, c, false);
  await expect(task(page).locator(".zsa-pd-summary")).toContainText("Claim, evidence and reasoning: all supported");
  // Editing the CER after a check: the results no longer claim it is supported.
  await key(page, "track:4").click();
  await page.locator('input[name="zsa-pd-claim"][value="' + model.PATTERNS.find(p => p !== c.pattern) + '"]').check();
  await key(page, "track:5").click();
  await expect(task(page).locator(".zsa-pd-summary")).toContainText("changed since the last check");
  await key(page, "copy").click();
  await expect(page.locator("#zsa-pd-copystatus")).toContainText("The data is selected");
  const selected = await page.evaluate(() => getSelection().toString());
  expect(selected).toContain(String(seed));
  await key(page, "another").click();
  await expect(page.locator("#zsa-pd-task-title")).toHaveText("Step 1. Find the pattern");
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(String(seed));
  await finish(page);
});

test("pedigree-lab: steps unlock in order, and the predict step reveals the answer after two misses", async ({page}) => {
  const seed = seedFor(3, "XR"), c = model.generate(seed, 3);
  await open(page, "?seed=" + seed + "&level=3");
  // A locked step is aria-disabled, so Playwright needs force to press it.
  await key(page, "track:3").click({force: true});
  await expect(page.locator("#zsa-pd-live")).toContainText("Finish the step before it first.");
  await expect(page.locator("#zsa-pd-task-title")).toHaveText("Step 1. Find the pattern");
  await stepOne(page, c, false);
  await stepTwo(page, c, false);
  for (let round = 0; round < 2; round++) {
    for (const k of ["boy", "girl"]) await key(page, "chance:" + k + ":" + (c.prediction.chance[k] === 100 ? 0 : 100)).check();
    await key(page, "check3").click();
  }
  await expect(task(page).locator(".zsa-pd-punnett")).toBeVisible();
  await expect(task(page).locator(".zsa-pd-explain")).toContainText("Sons: ");
  // Going back keeps the work: step 1 stays solved.
  await key(page, "track:1").click();
  await expect(task(page).locator(".zsa-pd-feedback--good")).toBeVisible();
  await expect(key(page, "pattern:" + c.pattern)).toBeDisabled();
  await finish(page);
});

test("pedigree-lab: phone and laptop sizes, 48 px targets, no sideways scrolling, and axe on every step", async ({page, context}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  // The widest trees the generator allows, at level 3. The shared header's 44 px buttons are checked with every activity.
  const seed = seedFor(3, "XR", c => c.width >= 6.5), c = model.generate(seed, 3);
  for (const lang of ["en", "es"]) {
    await open(page, "?seed=" + seed + "&level=3" + (lang === "es" ? "&lang=es" : ""), {reduced: true});
    const check = async label => {
      for (const [w, h] of [[360, 640], [390, 844], [1366, 768]]) {
        await page.setViewportSize({width: w, height: h});
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " at " + w).toBe(true);
        const small = await page.evaluate(() => {
          const out = [];
          document.querySelectorAll("main button, main summary, main input, [data-person][tabindex], .zsa-pd-choice, .zsa-pd-chip, .zsa-pd-level").forEach(e => {
            const r = e.getBoundingClientRect();
            if (!r.width || e.type === "radio" || e.closest("[hidden]") || e.closest("[data-zsa-about]") || e.closest(".zsa-header-dialog") || e.closest("[data-zsa-header]")) return;
            if (r.height < 47.5 || (e.hasAttribute("data-person") && r.width < 47.5)) out.push((e.getAttribute("data-zsa-key") || e.textContent.slice(0, 30)) + " " + Math.round(r.width) + "x" + Math.round(r.height));
          });
          return out;
        });
        expect(small, label + " at " + w).toEqual([]);
        if (w !== 390) await axe(page, label + " " + lang + " " + w);
      }
      await page.setViewportSize({width: 1366, height: 768});
    };
    await check("step 1");
    await stepOne(page, c, lang === "es");
    await check("step 1 solved");
    await page.locator("#zsa-pd-carriers").click();
    await stepTwo(page, c, lang === "es");
    await check("step 2 done");
    await stepThree(page, c, lang === "es");
    await check("step 3");
    await stepFour(page, c, lang === "es");
    await check("results");
    await page.locator(".zsa-pd-list summary").click();
    await check("family list");
  }
  await finish(page);
});

test("pedigree-lab: reduced motion skips the tree reveal; normal motion animates it", async ({page}) => {
  await open(page, "?seed=5&level=1", {reduced: true});
  expect(await page.locator(".zsa-pd-svg").evaluate(e => getComputedStyle(e.querySelector(".zsa-pd-gen-3")).animationName)).toBe("none");
  const other = await page.context().newPage();
  await other.goto("/pedigree-lab/?seed=5&level=1");
  await expect(other.locator(".zsa-pd-svg.zsa-pd-reveal")).toHaveCount(1);
  expect(await other.locator(".zsa-pd-gen-3").first().evaluate(e => getComputedStyle(e).animationName)).toBe("zsa-pd-in");
  await other.close();
  await finish(page);
});

test("pedigree-lab: back link, ?from=, embed mode, the clean share link and only local requests", async ({page}) => {
  const requests = [];
  page.on("request", r => requests.push(r.url()));
  await open(page, "?seed=9&level=2&from=" + encodeURIComponent("https://zornscience.org/science/biology/unit-10-heredity/"));
  await expect(page.locator("#zsa-pd-back")).toHaveAttribute("href", "https://zornscience.org/science/biology/unit-10-heredity/");
  await page.locator('[data-zsa-dialog-open="zsa-header-share"]').click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/pedigree-lab/");
  await page.keyboard.press("Escape");
  expect(requests.every(u => u.startsWith("http://127.0.0.1:"))).toBe(true);
  for (const bad of ["https://evil.example/", "http://zornscience.org/x/", "https://zornscience.org:8443/x/"]) {
    await page.goto("/pedigree-lab/?from=" + encodeURIComponent(bad) + "&lang=es");
    await expect(page.locator("#zsa-pd-back")).toHaveAttribute("href", "https://zornscience.org/es/science/biology/unit-10-heredity/pedigrees/");
  }
  await page.locator('[data-zsa-dialog-open="zsa-header-share"]').click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/pedigree-lab/?lang=es");
  await page.keyboard.press("Escape");
  await page.goto("/pedigree-lab/?embed=1&seed=3");
  await expect(page.locator("#zsa-pd-back")).toBeHidden();
  await expect(page.locator(".zsa-footer")).toBeHidden();
  await expect(page.locator("[data-person]").first()).toBeVisible();
  await finish(page);
});

test("pedigree-lab: every person's name, the family list and the strings in data.js agree", async ({page}) => {
  const seed = seedFor(2, "AR"), c = model.generate(seed, 2);
  await open(page, "?seed=" + seed + "&level=2&lang=es");
  await page.locator(".zsa-pd-list summary").click();
  await expect(page.locator("#zsa-pd-list-body tr")).toHaveCount(c.people.length);
  for (const p of c.people) {
    const name = await person(page, p.id).getAttribute("aria-label");
    expect(name).toContain(p.sex === "M" ? "macho" : "hembra");
    expect(name).toContain(p.affected ? "afectad" : "no afectad");
    if (p.father) expect(name).toMatch(new RegExp("Progenitores: " + p.father + " (y|e) " + p.mother));
    if (p.father && /^I-/.test(p.mother)) expect(name).toContain(" e " + p.mother);
  }
  // Nothing in the page is left in English.
  const text = await page.locator("main").evaluate(m => m.innerText);
  expect(text).not.toMatch(/\b(the|Step|Pattern|Check|Family|Trait|clue)\b/);
  expect(Object.keys(data.copy.es).length).toBeGreaterThan(200);
  await finish(page);
});
