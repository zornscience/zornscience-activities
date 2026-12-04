"use strict";
// Codon Translator and Mutation Lab in the browser. Every test fails on console errors or warnings, page errors, CSP
// violations and (with the i18n instrument) any text that has no Mexican Spanish. Genes come from the same model the
// page uses, so each test knows the answers: the model itself is tested in tests/unit/codon-lab.test.js.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../codon-lab/model.js");
const data = require("../../codon-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const SHOTS = process.env.ZSA_SHOTS;

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__clMissing = [];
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
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Follow one gene from DNA|Mutations$|Translation$|Transcription$|Biology$)/.test(text)) window.__clMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/codon-lab/" + query);
  await expect(page.locator("#zsa-cl-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__clMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
async function shot(page, name) {
  if (!SHOTS) return;
  await page.waitForTimeout(300);
  await page.screenshot({path: path.join(SHOTS, name + ".png"), fullPage: true});
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const task = page => page.locator("#zsa-cl-task");
const live = page => page.locator("#zsa-cl-live");
const PARTNER = {A: "U", T: "A", G: "C", C: "G"};
const T = (text, es, values) => {
  let s = es ? data.copy.es[text] : text;
  if (s === undefined) throw new Error("No Spanish for " + text);
  Object.entries(values || {}).forEach(([k, v]) => { s = s.split("{" + k + "}").join(v); });
  return s;
};

// Station 1: one wrong base (and a T) at position 1, then every base right.
async function transcribe(page, g, es, opts = {}) {
  const first = PARTNER[g.template[0]], wrong = ["A", "U", "G", "C"].find(b => b !== first);
  if (opts.mistakes !== false) {
    await key(page, "rna:" + wrong).click();
    await expect(task(page).locator(".zsa-cl-feedback--retry")).toContainText(T("Not yet. {base} does not pair with template {t}. Check the pairing rules: A with U, T with A, G with C, C with G.", es, {base: wrong, t: g.template[0]}));
    await key(page, "rna:" + wrong).click();
    await expect(task(page).locator(".zsa-cl-feedback--retry")).toContainText(T({A: "Template A pairs with U. RNA has U instead of T.", T: "Template T pairs with A.", G: "Template G pairs with C.", C: "Template C pairs with G."}[g.template[0]], es));
    await expect(page.locator('[data-zsa-key="tile:2:0"]')).toHaveAttribute("aria-label", T("Position {n}, {strand}, empty", es, {n: 1, strand: T("mRNA", es)}) + " " + T("(RNA polymerase is here)", es));
  }
  for (let i = 0; i < g.template.length; i++) await key(page, "rna:" + PARTNER[g.template[i]]).click();
  await expect(task(page)).toContainText(g.mrna.match(/.{3}/g).join(" "));
  await expect(page.locator('[data-zsa-key="tile:2:17"]')).toHaveAttribute("aria-label", T("Position {n}, base {base}, {strand}", es, {n: 18, base: g.mrna[17], strand: T("mRNA", es)}));
  await key(page, "next1").click();
}
// Station 2: two wrong amino acids at codon 2 (the finder fills in), then every codon right.
async function translate(page, g, es, opts = {}) {
  for (let k = 0; k < 6; k++) {
    const codon = g.mrna.substr(k * 3, 3), right = model.CODE[codon];
    await expect(page.locator('[data-zsa-key="codon:' + k + '"]')).toHaveAttribute("aria-label", new RegExp(T("The ribosome is reading it.", es).replace(".", "\\.")));
    if (k === 1 && opts.mistakes !== false) {
      const wrong = g.options[k].filter(aa => aa !== right);
      await key(page, "aa:" + wrong[0]).click();
      await expect(task(page).locator(".zsa-cl-feedback--retry")).toContainText(codon);
      await expect(key(page, "aa:" + wrong[0])).toHaveAttribute("aria-disabled", "true");
      await key(page, "aa:" + wrong[1]).click();
      await expect(page.locator("#zsa-cl-finder-result")).toContainText(codon);
      await expect(page.locator(".zsa-cl-codeline--hit")).toHaveCount(1);
      await expect(page.locator(".zsa-cl-codeline--hit")).toContainText(codon);
    }
    await key(page, "aa:" + right).click();
  }
  await expect(task(page)).toContainText(g.chain.join("-"));
  await expect(page.locator(".zsa-cl-finished .zsa-cl-bead")).toHaveCount(g.chain.length);
  await key(page, "next2").click();
}
// Station 3: set up a mutation in the controls, make it, predict and reveal.
async function mutate(page, g, m, predict) {
  await key(page, "type:" + m.type).check();
  if (m.type !== "sub") await key(page, "size:" + model.size(m)).check();
  const col = m.type === "ins" ? m.at - 1 : m.at;
  await key(page, "tile:0:" + col).click();
  await expect(key(page, "tile:0:" + col)).toHaveAttribute("aria-pressed", "true");
  if (m.type === "sub") await key(page, "dna:" + m.base).click();
  if (m.type === "ins") for (const b of m.bases) await key(page, "dna:" + b).click();
  await key(page, "make").click();
  await expect(page.locator("#zsa-cl-predict-title")).toBeFocused();
  const a = model.analyze(g, m);
  await expect(task(page)).toContainText(a.mrna.match(/.{1,3}/g).join(" "));
  const p = predict || {type: a.type, count: a.bucket};
  await key(page, "class:" + p.type).check();
  await key(page, "count:" + p.count).check();
  await key(page, "reveal").click();
  await expect(page.locator("#zsa-cl-reveal-title")).toBeFocused();
  await expect(page.locator(".zsa-cl-comparetable tbody tr")).toHaveCount(a.slots.length);
  await expect(page.locator(".zsa-cl-critter--" + a.trait)).toBeVisible();
  return a;
}
// The word banks, all right.
async function cer(page, a) {
  await key(page, "zsa-cl-cer-type:" + a.type).check();
  await key(page, "zsa-cl-cer-effect:" + a.trait).check();
  await key(page, "zsa-cl-cer-count:" + a.bucket).check();
  await key(page, "zsa-cl-cer-glow:" + a.trait).check();
  await key(page, "zsa-cl-cer-reason:" + a.type).check();
  await key(page, "zsa-cl-cer-link:" + a.trait).check();
  await key(page, "check4").click();
  await expect(task(page).locator(".zsa-cl-feedback--good")).toBeVisible();
  await expect(task(page).locator(".zsa-cl-cer-mark--good")).toHaveCount(4);
}
// A gene with a silent and a nonsense substitution where they are easy to find, at level 1.
function firstOf(g, level, test) { return model.allMutations(g.coding, level).find(m => test(model.analyze(g, m))); }

for (const lang of ["en", "es"]) {
  test("codon-lab (" + lang + "): the whole flow at level 1, from transcription to Copy my data", async ({page, context}) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const es = lang === "es", seed = 21, g = model.generate(seed, 1);
    await open(page, "?seed=" + seed + "&level=1" + (es ? "&lang=es" : ""));
    await expect(page.locator(".zsa-cl-seed")).toHaveText(T("Gene number {seed}", es, {seed}));
    // The codon chart is always shown at level 1, with all 64 codons.
    await expect(page.locator(".zsa-cl-codeline")).toHaveCount(64);
    await shot(page, "codon-lab-station1-" + lang);
    await transcribe(page, g, es);
    await expect(page.locator("#zsa-cl-task-title")).toBeFocused();
    await translate(page, g, es);
    // Station 3: a nonsense substitution predicted as missense (wrong kind, right count), then a silent one.
    const nonsense = firstOf(g, 1, a => a.type === "nonsense");
    let a = await mutate(page, g, nonsense, {type: "missense", count: Math.min(model.analyze(g, nonsense).bucket, 4)});
    await expect(task(page).locator(".zsa-cl-feedback--retry").first()).toContainText(T("Kind of mutation: {type}. Your prediction: {guess}.", es, {type: T("Nonsense", es), guess: T("Missense", es)}));
    await expect(task(page)).toContainText(T("A new stop codon ends the chain early.", es));
    await expect(page.locator(".zsa-cl-critter--none")).toBeVisible();
    await expect(live(page)).toContainText(T("Kind of mutation: {type}. Your prediction: {guess}.", es, {type: T("Nonsense", es), guess: T("Missense", es)}));
    await key(page, "again").click();
    const silent = firstOf(g, 1, x => x.type === "silent");
    a = await mutate(page, g, silent);
    await expect(task(page).locator(".zsa-cl-feedback--good").first()).toContainText(T("Your prediction was right: {type}.", es, {type: T("Silent", es)}));
    await expect(page.locator(".zsa-cl-critter--bright")).toBeVisible();
    await expect(page.locator("#zsa-cl-history li")).toHaveCount(2);
    await shot(page, "codon-lab-reveal-" + lang);
    await key(page, "next3").click();
    // CER: one wrong claim, then all right.
    await key(page, "zsa-cl-cer-type:missense").check();
    await key(page, "zsa-cl-cer-effect:none").check();
    await key(page, "check4").click();
    await expect(task(page).locator(".zsa-cl-cer-note").first()).toContainText(T("Check the kind of mutation. Look at what you found in station 3.", es));
    await cer(page, a);
    await shot(page, "codon-lab-cer-" + lang);
    await key(page, "finish").click();
    // Copy my data: the table is what is copied, and it holds the gene, the mutation, the chains and the CER.
    await key(page, "copy").click();
    await expect(page.locator("#zsa-cl-copystatus")).toHaveText(T("Copied. Paste it into your worksheet or document.", es));
    const text = await page.evaluate(() => navigator.clipboard.readText());
    const rows = await page.locator("#zsa-cl-datatable tr").evaluateAll(trs => trs.map(tr => tr.querySelector("th").textContent + "\t" + tr.querySelector("td").textContent).join("\n"));
    expect(text).toBe(rows);
    for (const part of [T("Gene number (seed)", es) + "\t" + seed, g.coding.match(/.{3}/g).join(" "), g.mrna.match(/.{3}/g).join(" "), g.chain.join("-"),
      a.result.chain.join("-"), T("Silent", es), T("The {type} mutation made the glow protein {effect}.", es, {type: T("silent", es), effect: T("work the same", es)}),
      "seed=" + seed + "&level=1"]) expect(text).toContain(part);
    expect(text).not.toMatch(/[\u2013\u2014]/);
    if (es) expect(text).toContain("lang=es");
    await shot(page, "codon-lab-results-" + lang);
    await finish(page);
  });

  test("codon-lab (" + lang + "): level 2 frameshift highlights every changed codon, and in-frame changes of 3 bases", async ({page}) => {
    const es = lang === "es", seed = 8, g = model.generate(seed, 2);
    await open(page, "?seed=" + seed + "&level=2" + (es ? "&lang=es" : ""), {reduced: true});
    // The chart is folded away at levels 2 and 3.
    await expect(page.locator("details#zsa-cl-chart")).toHaveCount(0);
    await transcribe(page, g, es, {mistakes: false});
    await expect(page.locator("details#zsa-cl-chart")).not.toHaveAttribute("open", "");
    await translate(page, g, es, {mistakes: false});
    // Insertion positions stop before the stop codon.
    await key(page, "type:ins").check();
    await expect(key(page, "tile:0:15")).toHaveAttribute("aria-disabled", "true");
    await expect(key(page, "tile:0:14")).not.toHaveAttribute("aria-disabled", "true");
    const shift = firstOf(g, 2, x => x.type === "frameshift" && x.notes.includes("earlyStop") && x.mutation.type === "ins");
    let a = await mutate(page, g, shift);
    await expect(page.locator(".zsa-cl-codon--changed")).toHaveCount(a.changedCodons.length);
    expect(a.changedCodons.length).toBeGreaterThan(1);
    await expect(page.locator(".zsa-cl-stagenote--shift")).toBeVisible();
    await expect(task(page)).toContainText(T("Adding or removing one base shifts the reading frame. Every codon after the change is read in new groups of three.", es));
    await shot(page, "codon-lab-frameshift-" + lang);
    await key(page, "again").click();
    // An in-frame insertion of 3 bases is not a frameshift.
    const inFrame = firstOf(g, 2, x => x.type === "inFrame" && x.mutation.type === "ins" && x.mutation.at % 3 === 0 && x.result.chain.length === 6);
    a = await mutate(page, g, inFrame);
    await expect(task(page).locator(".zsa-cl-feedback--good").first()).toContainText(T("In-frame insertion or deletion", es));
    await expect(page.locator(".zsa-cl-slot--added")).toHaveCount(1);
    await key(page, "again").click();
    // An in-frame deletion of 3 bases.
    a = await mutate(page, g, {type: "del", at: 3, size: 3});
    expect(a.type).toBe("inFrame");
    await expect(page.locator(".zsa-cl-slot--missing")).toHaveCount(1);
    await expect(page.locator(".zsa-cl-col--cut")).toHaveCount(1);
    await expect(page.locator("#zsa-cl-history li")).toHaveCount(3);
    await finish(page);
  });
}

test("codon-lab: level 3 challenge cards must be met; hints after two misses, skip after three", async ({page}) => {
  const seed = 31, g = model.generate(seed, 3);
  await open(page, "?seed=" + seed + "&level=3", {reduced: true});
  await transcribe(page, g, false, {mistakes: false});
  await translate(page, g, false, {mistakes: false});
  const cardText = {silent: "Make a silent mutation.", missense: "Make a missense mutation.", nonsense: "Cause a nonsense mutation.", longer: "Make the chain longer.",
    noProtein: "Stop the protein from being made at all.", addOne: "Add one amino acid without shifting the reading frame.", dim: "Make the critter glow dimly.",
    shiftKeep3: "Shift the reading frame but keep the first three amino acids.", shiftEarlyStop: "Shift the reading frame so the chain ends early."};
  for (let i = 0; i < 3; i++) {
    const card = g.cards[i];
    await expect(page.locator(".zsa-cl-card-text")).toHaveText(cardText[card]);
    await expect(page.locator("#zsa-cl-card-title")).toContainText("Challenge card " + (i + 1) + " of 3");
    if (i === 0) {
      // Two changes that miss, then the hint; a third miss offers Skip.
      const misses = model.allMutations(g.coding, 3).filter(m => !model.meets(g, card, model.analyze(g, m)) && m.type === "sub").slice(0, 3);
      for (let n = 0; n < 3; n++) {
        await mutate(page, g, misses[n]);
        await expect(task(page)).toContainText("This change does not meet the challenge.");
        if (n === 1) await expect(task(page)).toContainText("Hint:");
        if (n < 2) { await expect(key(page, "skip")).toHaveCount(0); await key(page, "again").click(); }
      }
      await expect(key(page, "skip")).toBeVisible();
      await key(page, "again").click();
    }
    const solution = model.solutions(g, card, 3).find(m => m.type !== "ins" || m.bases.length === 1) || model.solutions(g, card, 3)[0];
    await mutate(page, g, solution);
    await expect(task(page)).toContainText("Challenge met!");
    // The box still shows the card that was just met.
    await expect(page.locator(".zsa-cl-card-text")).toHaveText(cardText[card]);
    await expect(page.locator("#zsa-cl-card-title")).toContainText("Challenge card " + (i + 1) + " of 3");
    if (i < 2) await key(page, "nextcard").click();
  }
  await expect(page.locator(".zsa-cl-cardlist--met")).toHaveCount(3);
  await shot(page, "codon-lab-cards-en");
  await key(page, "next3").click();
  await expect(page.locator("#zsa-cl-task-title")).toHaveText("Claim, evidence and reasoning");
  await finish(page);
});

test("codon-lab: the language switches in place and keeps the gene and progress", async ({page}) => {
  const seed = 44, g = model.generate(seed, 2);
  await open(page, "?seed=" + seed + "&level=2");
  await transcribe(page, g, false, {mistakes: false});
  await key(page, "aa:Met").click();
  await page.locator('.zsa-languages a[lang="es-MX"]').click();
  await expect(page).toHaveURL(/lang=es/);
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-cl-task-title")).toHaveText("Estación 2. Traduce el ARNm");
  await expect(page.locator(".zsa-cl-chain .zsa-cl-bead")).toHaveCount(1);
  await expect(page.locator("#zsa-cl-back")).toHaveAttribute("href", "https://zornscience.org/es/science/biology/unit-9-dna-and-gene-expression/mutations/");
  await expect(page.locator("h1")).toHaveText("Laboratorio de traducción de codones y mutaciones");
  await expect(page.locator(".zsa-cl-model summary")).toHaveText("Acerca de este modelo");
  await expect(page.locator("[data-zsa-about-heading]")).not.toHaveText("About this activity");
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("es-MX");
  await page.locator('.zsa-languages a[lang="en"]').click();
  await expect(page.locator("#zsa-cl-task-title")).toHaveText("Station 2. Translate the mRNA");
  await expect(page).not.toHaveURL(/lang=es/);
  await finish(page);
});

test("codon-lab: keyboard only, through every station", async ({page}) => {
  const seed = 52, g = model.generate(seed, 2);
  await open(page, "?seed=" + seed + "&level=2", {reduced: true});
  // Tab into the strands: one stop, then arrows; typing a letter adds a base.
  await page.locator("#zsa-cl-newgene").focus();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(() => !!document.activeElement.closest("#zsa-cl-strands"))) break;
  }
  expect(await page.evaluate(() => document.activeElement.getAttribute("data-zsa-key"))).toBe("tile:1:0");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowUp");
  expect(await page.evaluate(() => document.activeElement.getAttribute("aria-label"))).toBe("Position 2, base " + g.coding[1] + ", coding strand");
  await page.keyboard.press("ArrowDown");
  for (let i = 0; i < 18; i++) await page.keyboard.press(PARTNER[g.template[i]].toLowerCase());
  await expect(key(page, "next1")).toBeFocused();
  await page.keyboard.press("Enter");
  // Station 2: Tab to an amino acid, Enter.
  for (let k = 0; k < 6; k++) {
    const right = model.CODE[g.mrna.substr(k * 3, 3)];
    await key(page, "aa:" + right).focus();
    await page.keyboard.press("Enter");
  }
  await expect(key(page, "next2")).toBeFocused();
  await page.keyboard.press("Enter");
  // Station 3: radios with arrows, a tile with Enter, a key with Space.
  await key(page, "type:sub").focus();
  await page.keyboard.press("ArrowDown");
  await expect(key(page, "type:ins")).toBeChecked();
  await page.keyboard.press("ArrowUp");
  await expect(key(page, "type:sub")).toBeChecked();
  const m = firstOf(g, 1, a => a.type === "missense" && a.mutation.at > 2 && a.mutation.at < 15);
  await key(page, "tile:0:0").focus();
  for (let i = 0; i < m.at; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(key(page, "tile:0:" + m.at)).toHaveAttribute("aria-pressed", "true");
  await key(page, "dna:" + m.base).focus();
  await page.keyboard.press(" ");
  await key(page, "make").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-cl-predict-title")).toBeFocused();
  await key(page, "class:silent").focus();
  await page.keyboard.press("ArrowDown");
  await expect(key(page, "class:missense")).toBeChecked();
  await key(page, "count:0").focus();
  await page.keyboard.press("ArrowRight");
  await expect(key(page, "count:1")).toBeChecked();
  await key(page, "reveal").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-cl-reveal-title")).toBeFocused();
  await expect(task(page).locator(".zsa-cl-feedback--good")).toHaveCount(2);
  await key(page, "next3").focus();
  await page.keyboard.press("Enter");
  const a = model.analyze(g, m);
  for (const [name, value] of [["type", a.type], ["effect", a.trait], ["count", a.bucket], ["glow", a.trait], ["reason", a.type], ["link", a.trait]]) {
    await key(page, "zsa-cl-cer-" + name + ":" + value).focus();
    await page.keyboard.press(" ");
    await expect(key(page, "zsa-cl-cer-" + name + ":" + value)).toBeChecked();
  }
  await key(page, "check4").focus();
  await page.keyboard.press("Enter");
  await key(page, "finish").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-cl-task-title")).toBeFocused();
  await key(page, "changelevel").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "level:2")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/level=3/);
  await expect(page.locator(".zsa-cl-seed")).not.toHaveText("Gene number " + seed);
  await finish(page);
});

test("codon-lab: copy fallback selects the data, and Try another gene starts a new seed", async ({page}) => {
  const seed = 63, g = model.generate(seed, 1);
  await open(page, "?seed=" + seed + "&level=1", {noClipboard: true, reduced: true});
  await transcribe(page, g, false, {mistakes: false});
  await translate(page, g, false, {mistakes: false});
  const m = firstOf(g, 1, a => a.notes.includes("stopLost"));
  const a = await mutate(page, g, m);
  await expect(task(page)).toContainText("The stop codon is gone. The ribosome keeps reading until the message ends.");
  await key(page, "next3").click();
  await cer(page, Object.assign({}, a, {type: a.type}));
  await key(page, "finish").click();
  await key(page, "copy").click();
  await expect(page.locator("#zsa-cl-copystatus")).toHaveText("The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Gene number (seed)");
  await key(page, "another").click();
  await expect(page.locator(".zsa-cl-seed")).not.toHaveText("Gene number " + seed);
  await expect(page.locator("#zsa-cl-task-title")).toHaveText("Station 1. Transcribe the gene");
  await finish(page);
});

test("codon-lab: a start codon change makes no protein, and steps unlock in order", async ({page}) => {
  const seed = 70, g = model.generate(seed, 1);
  await open(page, "?seed=" + seed + "&level=1", {reduced: true});
  await key(page, "track:3").click({force: true});
  await expect(live(page)).toHaveText("Finish the step before it first.");
  await expect(page.locator("#zsa-cl-task-title")).toHaveText("Station 1. Transcribe the gene");
  await transcribe(page, g, false, {mistakes: false});
  await translate(page, g, false, {mistakes: false});
  await mutate(page, g, {type: "sub", at: 1, base: "C"});
  await expect(task(page)).toContainText("The start codon is gone, so the ribosome cannot start. No protein is made.");
  await expect(page.locator(".zsa-cl-slot--missing")).toHaveCount(5);
  // Going back keeps the work.
  await key(page, "track:1").click();
  await expect(task(page)).toContainText(g.mrna.match(/.{3}/g).join(" "));
  await key(page, "track:3").click();
  await expect(page.locator("#zsa-cl-reveal-title")).toBeVisible();
  await finish(page);
});

test("codon-lab: phone and laptop sizes, 48 px targets, no sideways scrolling, and axe on every step", async ({page, context}) => {
  test.setTimeout(240000);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const lang of ["en", "es"]) {
    const seed = 15, g = model.generate(seed, 3), es = lang === "es";
    await open(page, "?seed=" + seed + "&level=3" + (es ? "&lang=es" : ""), {reduced: true});
    const check = async label => {
      for (const [w, h] of [[360, 640], [390, 844], [1366, 768]]) {
        await page.setViewportSize({width: w, height: h});
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " at " + w).toBe(true);
        const small = await page.evaluate(() => {
          const out = [];
          document.querySelectorAll("main button, main summary, main input, #zsa-cl-strands [tabindex], .zsa-cl-choice, .zsa-cl-chip, .zsa-cl-level, .zsa-cl-finder-chip").forEach(e => {
            const r = e.getBoundingClientRect();
            if (!r.width || e.type === "radio" || e.closest("[hidden]") || e.closest("[data-zsa-about]") || e.closest(".zsa-header-dialog") || e.closest("[data-zsa-header]")) return;
            if (r.height < 47.5 || (e.closest("#zsa-cl-strands") && r.width < 47.5) || (e.classList.contains("zsa-cl-finder-chip") && r.width < 47.5)) out.push((e.getAttribute("data-zsa-key") || e.textContent.slice(0, 30)) + " " + Math.round(r.width) + "x" + Math.round(r.height));
          });
          return out;
        });
        expect(small, label + " at " + w).toEqual([]);
        if (w !== 390) await axe(page, label + " " + lang + " " + w);
        if (w === 390) await shot(page, "codon-lab-" + label.replace(/ /g, "-") + "-" + lang + "-390");
      }
      await page.setViewportSize({width: 1366, height: 768});
      await shot(page, "codon-lab-" + label.replace(/ /g, "-") + "-" + lang + "-1366");
    };
    await check("station1");
    await transcribe(page, g, es, {mistakes: false});
    await key(page, "aa:Met").click();
    await page.locator("details#zsa-cl-chart summary").click();
    await check("station2");
    for (let k = 1; k < 6; k++) await key(page, "aa:" + model.CODE[g.mrna.substr(k * 3, 3)]).click();
    await key(page, "next2").click();
    await key(page, "type:del").check();
    await key(page, "size:3").check();
    await check("station3");
    let a;
    for (let i = 0; i < 3; i++) {
      a = await mutate(page, g, model.solutions(g, g.cards[i], 3).find(m => m.type !== "ins" || m.bases.length === 1) || model.solutions(g, g.cards[i], 3)[0]);
      if (i === 0) await check("reveal");
      if (i < 2) await key(page, "nextcard").click();
    }
    await key(page, "next3").click();
    await cer(page, a);
    await check("cer");
    await key(page, "finish").click();
    await check("results");
  }
  await finish(page);
});

test("codon-lab: reduced motion stops the movers and beads; normal motion animates them", async ({page}) => {
  await open(page, "?seed=5&level=1", {reduced: true});
  await key(page, "rna:" + PARTNER[model.generate(5, 1).template[0]]).click();
  expect(await page.locator(".zsa-cl-polymerase").evaluate(e => getComputedStyle(e).transitionDuration)).toBe("0s");
  const other = await page.context().newPage();
  await other.goto("/codon-lab/?seed=5&level=1");
  await other.locator('[data-zsa-key="rna:' + PARTNER[model.generate(5, 1).template[0]] + '"]').click();
  expect(await other.locator(".zsa-cl-polymerase").evaluate(e => getComputedStyle(e).transitionDuration)).toBe("0.45s");
  await other.close();
  await finish(page);
});

test("codon-lab: back link, ?from=, embed mode, the clean share link and only local requests", async ({page}) => {
  const requests = [];
  page.on("request", r => requests.push(r.url()));
  await open(page, "?seed=9&level=2&from=" + encodeURIComponent("https://zornscience.org/science/biology/unit-9-dna-and-gene-expression/translation/"));
  await expect(page.locator("#zsa-cl-back")).toHaveAttribute("href", "https://zornscience.org/science/biology/unit-9-dna-and-gene-expression/translation/");
  await page.locator('[data-zsa-dialog-open="zsa-header-share"]').click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/codon-lab/");
  await page.keyboard.press("Escape");
  expect(requests.every(u => u.startsWith("http://127.0.0.1:"))).toBe(true);
  for (const bad of ["https://evil.example/", "http://zornscience.org/x/", "https://zornscience.org:8443/x/", "javascript:alert(1)"]) {
    await page.goto("/codon-lab/?from=" + encodeURIComponent(bad) + "&lang=es");
    await expect(page.locator("#zsa-cl-back")).toHaveAttribute("href", "https://zornscience.org/es/science/biology/unit-9-dna-and-gene-expression/mutations/");
  }
  await page.locator('[data-zsa-dialog-open="zsa-header-share"]').click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/codon-lab/?lang=es");
  await page.keyboard.press("Escape");
  await page.goto("/codon-lab/?embed=1&seed=3");
  await expect(page.locator("#zsa-cl-back")).toBeHidden();
  await expect(page.locator(".zsa-footer")).toBeHidden();
  await expect(page.locator("#zsa-cl-strands")).toBeVisible();
  await finish(page);
});
