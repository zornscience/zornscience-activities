"use strict";
// Fluid Flow Lab in the browser: all four parts start to finish in English and Spanish with mistakes, the moving dye
// and the light gates with motion on, the scene titles, a new run, the language switch, links, and layout and axe at
// phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any text
// the page asks zsa-i18n.js to translate that has no Mexican Spanish. Pipe X and the readings come from the model for
// seed 1234: Pipe X is 1.8 cm across.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../fluid-flow-lab/model.js");
const data = require("../../fluid-flow-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/physics-1/unit-8-fluids/8-4-fluids-and-conservation-laws/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__ffMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Pump water through|8\\.4 Fluids and Conservation Laws$|8\\.2 Pressure$|Physics 1$|AP® Physics 1)/.test(text)) window.__ffMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/fluid-flow-lab/" + query);
  await expect(page.locator("#zsa-ff-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__ffMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tr = (es, text) => es ? ES[text] : text;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k] === undefined ? m : values[k]);
const t = (es, text, values) => fill(tr(es, text), values || {});
async function check(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
// Set the pump, release the dye (it finishes at once with reduced motion) and record the trial.
async function trial(page, presetKey) {
  await key(page, presetKey).click();
  await key(page, "dye-task").click();
  await key(page, "record").click();
}

for (const lang of ["en", "es"]) {
  test("all four parts start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.x, RUN.cq, RUN.pq, RUN.eh]).toEqual([1.8, 0.5, 0.6, 70]);
    await expect(page.locator("#zsa-ff-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: record before the dye, a repeated trial, then three trials unlock the questions.
    await key(page, "record").click();
    await expect(page.locator("#zsa-ff-note")).toHaveText(tr(es, "Release the dye first, so the gates can time it."));
    await key(page, "preset:a").click();
    await expect(page.locator("#zsa-ff-read-times")).toHaveText(tr(es, "Gate times: release the dye to time it."));
    await key(page, "dye-task").click();
    await expect(page.locator("#zsa-ff-note")).toHaveText(t(es, "The dye passed both pairs of gates: t₁ = {t1} s in the wide pipe, t₂ = {t2} s in the narrow section.", {t1: "0.628", t2: "0.628"}));
    await key(page, "record").click();
    await expect(page.locator("#zsa-ff-note")).toHaveText(t(es, "Trial {n} recorded.", {n: 1}));
    await key(page, "record").click();
    await expect(page.locator("#zsa-ff-note")).toHaveText(t(es, "That trial is already in the table (trial {n}).", {n: 1}));
    await expect(key(page, "check-halve")).toHaveCount(0);
    await trial(page, "preset:b");
    await expect(page.locator("#zsa-ff-read-speeds")).toHaveText(t(es, "Speeds, v = 0.200 m ÷ t: v₁ = {v1}, v₂ = {v2}.", {v1: "0.318 m/s", v2: "1.27 m/s"}));
    await expect(page.locator("#zsa-ff-read-stand")).toHaveText(t(es, "Standpipes: h₁ = {h1} cm over the wide pipe, h₂ = {h2} cm over the narrow section.", {h1: "40.0", h2: "32.2"}));
    await trial(page, "preset:c");
    const pipes = page.locator("#zsa-ff-bench table").first();
    await expect(pipes.locator("tbody tr")).toHaveCount(3);
    await expect(pipes.locator("tbody tr").nth(2)).toContainText("1.26");
    await check(page, "halve", "two");
    await expect(page.locator("#zsa-ff-fb-halve")).toContainText(tr(es, "The area depends on the diameter squared. Half the diameter gives one fourth of the area, not one half."));
    await check(page, "halve", "four");
    await check(page, "double", "both");
    await expect(key(page, "preset:x")).toBeFocused();
    // Pipe X at 0.40 L/s: the speeds stay hidden until the student works them out.
    await key(page, "preset:x").click();
    await key(page, "q:0.40").click();
    await expect(page.locator("#zsa-ff-read-flow")).toHaveText(t(es, "Flow rate: {q}. Narrow section: {section}.", {q: "0.40 L/s", section: tr(es, "Pipe X")}));
    await key(page, "dye").click();
    await expect(page.locator("#zsa-ff-read-speeds")).toHaveText(tr(es, "Speeds: work them out from the gate times, v = 0.200 m ÷ t."));
    await expect(page.locator(".zsa-ff-known")).toContainText("t₂ = 0.127 s");
    await check(page, "xv1", "cm");
    await expect(page.locator("#zsa-ff-fb-xv1")).toContainText(tr(es, "That used 20.0 cm, not 0.200 m. Change the gate distance to meters first."));
    await check(page, "xv1", "right");
    await expect(page.locator("#zsa-ff-fb-xv1")).toContainText(t(es, "Right. v = distance ÷ time = 0.200 m ÷ {t} s = {value}.", {t: "0.628", value: "0.318 m/s"}));
    await check(page, "xv2", "right");
    await expect(page.locator("#zsa-ff-read-speeds")).toContainText("1.57 m/s");
    await check(page, "xd", "noroot");
    await expect(page.locator("#zsa-ff-fb-xd")).toContainText(tr(es, "v₁ ÷ v₂ gives the ratio of the areas, A₂ ÷ A₁. The area goes with d², so take the square root to get the diameter."));
    await check(page, "xd", "right");
    await expect(page.locator("#zsa-ff-fb-xd")).toContainText(t(es, "Right. A₂ = A₁(v₁ ÷ v₂), and A depends on d², so d₂ = d₁√(v₁ ÷ v₂) = 4.0 cm × √({v1} ÷ {v2}) = {value}.", {v1: "0.318", v2: "1.57", value: "1.8 cm"}));
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: the standpipes at 0.50 L/s with the 2.0 cm section.
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await key(page, "preset:p").click();
    await expect(page.locator("#zsa-ff-read-stand")).toHaveText(t(es, "Standpipes: h₁ = {h1} cm over the wide pipe, h₂ = {h2} cm over the narrow section.", {h1: "40.0", h2: "27.9"}));
    await check(page, "lower", "squeeze");
    await expect(page.locator("#zsa-ff-fb-lower")).toContainText(tr(es, "Look at the standpipes: the one over the narrow section is lower. Squeezing the flow makes the water faster, and faster water has lower pressure."));
    await check(page, "lower", "right");
    await check(page, "dp", "cm");
    await expect(page.locator("#zsa-ff-fb-dp")).toContainText(t(es, "Δh must be in meters: {dh} = {dhm} m.", {dh: "12.1 cm", dhm: "0.121"}));
    await check(page, "dp", "right");
    await expect(page.locator("#zsa-ff-fb-dp")).toContainText("1.19 × 10³ Pa");
    await check(page, "bern", "diffsq");
    await expect(page.locator("#zsa-ff-fb-bern")).toContainText(tr(es, "Square each speed first, then subtract: v₂² − v₁², not (v₂ − v₁)²."));
    await check(page, "bern", "right");
    await expect(page.locator("#zsa-ff-fb-bern")).toContainText("1.18 × 10³ Pa");
    await check(page, "factor", "two");
    await check(page, "factor", "four");
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: the tank. Record with the hole closed, five depths, a repeated depth, then the graphs.
    await expect(page.locator(".zsa-ff-bench h2")).toHaveText(tr(es, "Tank bench"));
    await key(page, "record-tank").click();
    await expect(page.locator("#zsa-ff-tanknote")).toHaveText(tr(es, "Open the hole first, so the speed gate can read the jet."));
    await key(page, "hole").click();
    await expect(key(page, "hole")).toBeFocused();
    const depths = [10, 20, 30, 40, 50];
    for (const h of depths) {
      await key(page, "h:" + h).click();
      await key(page, "record-tank").click();
      await expect(page.locator("#zsa-ff-tanknote")).toHaveText(t(es, "Depth {h} cm recorded: v = {v}.", {h, v: model.ms(model.tank(RUN, h).v)}));
    }
    await key(page, "record-tank").click();
    await expect(page.locator("#zsa-ff-tanknote")).toHaveText(tr(es, "That depth is already in the table."));
    await expect(page.locator("#zsa-ff-read-exit")).toHaveText(t(es, "Speed gate: v = {v}. The jet lands {x} m from the tank.", {v: "3.16 m/s", x: "1.01"}));
    await expect(page.locator("#zsa-ff-plot-note")).toContainText(t(es, "{n} points of v against h. They rise steeply at first, then less steeply: a curve.", {n: 5}));
    await key(page, "graph:v2").click();
    await expect(page.locator("#zsa-ff-plot-note")).toContainText("v² = ");
    await check(page, "linear", "v");
    await check(page, "linear", "v2");
    const fit = model.fit(depths.map(h => { const r = model.tank(RUN, h); return [h / 100, r.v2]; }));
    const G = model.gravity(fit.slope);
    await check(page, "g", "slope");
    await expect(page.locator("#zsa-ff-fb-g")).toContainText(tr(es, "The slope of v² against h is 2g, not g. Divide it by 2."));
    await check(page, "g", "right");
    await expect(page.locator("#zsa-ff-fb-g")).toContainText(G.right);
    expect(Math.abs(G.value - 9.8) / 9.8).toBeLessThan(0.031);
    await check(page, "four", "two");
    await check(page, "oil", "faster");
    await check(page, "oil", "same");
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: the builder. A wrong reasoning blank first, then all right.
    await expect(page.locator(".zsa-ff-bench h2")).toHaveText(tr(es, "Your results"));
    const pick = (name, value) => key(page, "zsa-ff-cer-" + name + ":" + value).check();
    await pick("result", "lower"); await pick("v2", "fast"); await pick("dh", "right");
    await pick("speed", "faster"); await pick("push", "lower"); await pick("less", "less");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-ff-cer-note")).toHaveText(tr(es, "Water speeds up only if the force from behind is bigger than the force in front: the pressure behind it must be higher."));
    await pick("push", "higher");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-ff-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-ff-datatable");
    await expect(table).toContainText("1.8 cm");
    await expect(table).toContainText("1.19 × 10³ Pa");
    await expect(table).toContainText(G.right);
    await expect(table).toContainText("fluid-flow-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-ff-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("t₂ = 0.157 s");
    expect(copied).toContain("1.8 cm");
    expect(copied).toContain(tr(es, "Fluid Flow Lab"));
    await finish(page);
  });
}

test("with motion on, the dye crosses the gates, the timers count and the readouts fill in", async ({page}) => {
  await open(page, "?seed=1234", true);
  await key(page, "q:0.60").click();
  await key(page, "d:2.0").click();
  await key(page, "dye").click();
  await expect(key(page, "dye")).toBeDisabled();
  await expect(key(page, "dye")).toHaveText("Dye on its way");
  await expect(page.locator("#zsa-ff-live")).toHaveText("Dye released. Watch the light gates time it.");
  // The tracer specks move: a speck's position changes between two looks.
  const speck = page.locator(".zsa-ff-specks circle").first();
  const x0 = Number(await speck.getAttribute("cx"));
  await expect.poll(async () => Number(await speck.getAttribute("cx"))).not.toBe(x0);
  const r = model.pipe(0.6, 2.0);
  await expect(page.locator("#zsa-ff-read-times")).toHaveText("Gate times: t₁ = " + model.fix(r.t1, 3) + " s (wide pipe), t₂ = " + model.fix(r.t2, 3) + " s (narrow section).", {timeout: 30000});
  await expect(key(page, "dye")).toBeEnabled();
  await expect(page.locator(".zsa-ff-scene title")).toContainText("The dye took " + model.fix(r.t1, 3) + " s");
  // The tank's jet moves too.
  await key(page, "part:3").click();
  await key(page, "hole").click();
  await expect(page.locator(".zsa-ff-scene title")).toContainText("Water shoots out of the hole at 2.82 m/s and lands 0.90 m from the tank.");
  await finish(page);
});

test("the scene titles describe the pipe, Pipe X and the tank", async ({page}) => {
  await open(page, "?seed=1234");
  const title = page.locator(".zsa-ff-scene title");
  await expect(title).toHaveText("A pump pushes water at 0.40 L/s through a clear pipe 4.0 cm across. Its narrow section is 4.0 cm across. Tracer specks move faster in the narrow section. The standpipe over the wide pipe holds water 40.0 cm high, and the one over the narrow section holds water 40.0 cm high.");
  await key(page, "d:x").click();
  await expect(key(page, "d:x")).toHaveAttribute("aria-pressed", "true");
  await expect(key(page, "d:x")).toBeFocused();
  await expect(title).toContainText("Its narrow section is Pipe X, of unknown size.");
  await expect(title).toContainText("holds water 27.9 cm high");
  await key(page, "part:3").click();
  await expect(title).toHaveText("An open tank has a small hole in its side, 0.50 m above the floor. The water is 40 cm deep above the hole. The hole is closed.");
  await key(page, "h:80").click();
  await expect(page.locator("#zsa-ff-read-depth")).toHaveText("Depth of water above the hole: h = 80 cm = 0.80 m.");
  // Changing parts closes the hole.
  await key(page, "hole").click();
  await expect(page.locator("#zsa-ff-read-exit")).toContainText("Speed gate: v = ");
  await key(page, "part:2").click();
  await key(page, "part:3").click();
  await expect(page.locator("#zsa-ff-read-exit")).toHaveText("The hole is closed.");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the trials", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  await trial(page, "preset:b");
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-ff-task-title")).toHaveText(ES["Flow and pipe size"]);
  await expect(page.locator("#zsa-ff-bench table").first().locator("tbody tr")).toHaveCount(1);
  await expect(page.locator(".zsa-ff-scene title")).toContainText(ES["Tracer specks move faster in the narrow section."]);
  await expect(page.locator("#zsa-ff-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-ff-live")).toHaveText(ES["New run. Pipe X is new, and your trials and answers are cleared."]);
  await expect(page.locator("#zsa-ff-bench table").first()).toContainText(ES["No trials yet."]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-ff-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/physics-1/unit-8-fluids/8-2-pressure/"));
  await expect(page.locator("#zsa-ff-back")).toHaveAttribute("href", /8-2-pressure/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-ff-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      // Enough work that every part shows its questions.
      for (const p of ["preset:a", "preset:b", "preset:c"]) await trial(page, p);
      for (const n of [1, 2, 3, 4]) {
        await key(page, "part:" + n).click();
        if (n === 3) {
          await key(page, "hole").click();
          for (const h of [10, 20, 40, 60, 80]) { await key(page, "h:" + h).click(); await key(page, "record-tank").click(); }
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-ff button, .zsa-ff-choice, .zsa-ff-chip, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
