"use strict";
// Angular Momentum Lab in the browser: all four parts start to finish in English and Spanish with mistakes, the pull,
// the masses moving in and the ring drop with motion on, the scene titles, a new run, the language switch, links, and
// layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations
// and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The readings come from the model for
// seed 1234: Wheel X is 0.0200 kg·m² and Ring X 0.0240 kg·m².
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../angular-momentum-lab/model.js");
const data = require("../../angular-momentum-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/6-4-conservation-of-angular-momentum/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__amMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Pull a string on a spinning wheel|6\\.[134] |Physics 1$|AP® Physics 1)/.test(text)) window.__amMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/angular-momentum-lab/" + query);
  await expect(page.locator("#zsa-am-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__amMissing)).toEqual([]);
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
const fb = (page, id) => page.locator("#zsa-am-fb-" + id);
async function pullAndRecord(page, k) {
  await key(page, "pull:" + k).click();
  await key(page, "pull").click();
  await key(page, "record-pull").click();
}

for (const lang of ["en", "es"]) {
  test("all four parts start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.wheel, RUN.ringx]).toEqual([0.02, 0.024]);
    await expect(page.locator("#zsa-am-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: record before a pull, the medium pull twice, the three steps with mistakes, the prediction, then the graph.
    await key(page, "record-pull").click();
    await expect(page.locator("#zsa-am-note")).toHaveText(tr(es, "Pull the string first, so the tachometer can read the wheel."));
    await key(page, "preset:w").click();
    await key(page, "pull-task").click();
    await expect(page.locator("#zsa-am-read-omega")).toHaveText(t(es, "After the pull: ω = {w} rad/s, from rest.", {w: "6.06"}));
    await key(page, "record-pull").click();
    await expect(page.locator("#zsa-am-note")).toHaveText(t(es, "Pull recorded. Pulls in the table: {n}.", {n: 1}));
    await key(page, "record-pull").click();
    await expect(page.locator("#zsa-am-note")).toHaveText(tr(es, "That pull is already in the table."));
    await check(page, "area", "half");
    await expect(fb(page, "area")).toContainText(tr(es, "That is ½ × base × height, the area of a triangle. This graph is a trapezoid with a flat top."));
    await check(page, "area", "right");
    await expect(fb(page, "area")).toContainText("2.40 N·s");
    await check(page, "J", "diam");
    await expect(fb(page, "J")).toContainText(tr(es, "Use the spool's radius, 0.050 m, not its diameter."));
    await check(page, "J", "right");
    await expect(fb(page, "J")).toContainText("0.120 N·m·s");
    await check(page, "inertia", "sq");
    await expect(fb(page, "inertia")).toContainText(tr(es, "That divides by ω². Angular momentum is Iω, not Iω²: divide by ω once."));
    await check(page, "inertia", "right");
    await expect(fb(page, "inertia")).toContainText("0.0198 kg·m²");
    await check(page, "predict", "hard");
    await expect(fb(page, "predict")).toContainText(tr(es, "A bigger force for a shorter time can give the same angular impulse. Compare the areas: 8.0 N × 0.50 s and 4.0 N × 1.00 s."));
    await check(page, "predict", "same");
    for (const k of ["gentle", "hard", "long"]) await pullAndRecord(page, k);
    const pulls = page.locator("#zsa-am-bench table").first();
    await expect(pulls.locator("tbody tr")).toHaveCount(4);
    await expect(pulls).toContainText("10.1");
    await expect(pulls).toContainText("10.0");
    await check(page, "slope", "slope");
    await expect(fb(page, "slope")).toContainText(tr(es, "That is the slope itself. The slope of ω against angular impulse is 1 ÷ I, so I = 1 ÷ slope."));
    await check(page, "slope", "right");
    await expect(fb(page, "slope")).toContainText("0.0199 kg·m²");
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: record before the masses move, the 3.00 rad/s, 25 cm to 5 cm trial twice, then the four steps.
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await key(page, "record-trial").click();
    await expect(page.locator("#zsa-am-note")).toHaveText(tr(es, "Spin the turntable up and move the masses first."));
    await key(page, "preset:t").click();
    await key(page, "move-task").click();
    await expect(page.locator("#zsa-am-read-omega")).toHaveText(t(es, "After the masses moved: ω = {w} rad/s.", {w: "5.35"}));
    await key(page, "record-trial").click();
    await expect(page.locator("#zsa-am-note")).toHaveText(t(es, "Trial {n} recorded.", {n: 1}));
    await key(page, "record-trial").click();
    await expect(page.locator("#zsa-am-note")).toHaveText(t(es, "That trial is already in the table (trial {n}).", {n: 1}));
    await check(page, "ii", "masses");
    await expect(fb(page, "ii")).toContainText(tr(es, "That is only the two masses, 2mR². Add the turntable's own 0.0300 kg·m²."));
    await check(page, "ii", "right");
    await expect(fb(page, "ii")).toContainText("0.0550 kg·m²");
    await check(page, "wf", "radius");
    await expect(fb(page, "wf")).toContainText(tr(es, "ω does not follow R. Iω stays the same, and I includes the turntable, which does not change."));
    await check(page, "wf", "right");
    await expect(fb(page, "wf")).toContainText("5.32 rad/s");
    await check(page, "kin", "same");
    await check(page, "kin", "right");
    await expect(fb(page, "kin")).toContainText("0.439 J");
    await check(page, "work", "L");
    await expect(fb(page, "work")).toContainText(tr(es, "Angular momentum and energy are different quantities, and Iω did not change. Something did work on the masses."));
    await check(page, "work", "hand");
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: record before a drop, Ring A at 6.00 rad/s twice, three steps, then Ring X.
    await key(page, "record-drop").click();
    await expect(page.locator("#zsa-am-note")).toHaveText(tr(es, "Spin the turntable up and drop the ring first."));
    await key(page, "preset:a").click();
    await key(page, "drop-task").click();
    await expect(page.locator("#zsa-am-read-omega")).toHaveText(t(es, "After the ring landed: ω = {w} rad/s for both.", {w: "4.01"}));
    await key(page, "record-drop").click();
    await expect(page.locator("#zsa-am-note")).toHaveText(t(es, "Drop recorded. Drops in the table: {n}.", {n: 1}));
    await key(page, "record-drop").click();
    await expect(page.locator("#zsa-am-note")).toHaveText(tr(es, "That drop is already in the table."));
    await check(page, "L", "energy");
    await expect(fb(page, "L")).toContainText(tr(es, "That is ½Iω², the kinetic energy, in joules. Angular momentum is Iω."));
    await check(page, "L", "right");
    await expect(fb(page, "L")).toContainText("0.180 kg·m²/s");
    await check(page, "wa", "right");
    await expect(fb(page, "wa")).toContainText("4.00 rad/s");
    await check(page, "lost", "none");
    await expect(fb(page, "lost")).toContainText(tr(es, "Angular momentum is conserved here, but kinetic energy is not: while the ring slides, friction turns some of it into thermal energy. Work out ½Iω² before and after."));
    await check(page, "lost", "lost");
    await expect(fb(page, "lost")).toContainText("0.180");
    await key(page, "preset:x").click();
    await key(page, "drop-task").click();
    await expect(page.locator("#zsa-am-read-omega")).toHaveText(t(es, "After the ring landed: ω = {w} rad/s for both.", {w: "3.32"}));
    await key(page, "record-drop").click();
    await check(page, "ringx", "total");
    await expect(fb(page, "ringx")).toContainText(tr(es, "That is the turntable and the ring together. Subtract the turntable's 0.0300 kg·m²."));
    await check(page, "ringx", "right");
    await expect(fb(page, "ringx")).toContainText("0.0242 kg·m²");
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: the builder. A wrong reasoning blank first, then all right.
    const pick = (name, value) => key(page, "zsa-am-cer-" + name + ":" + value).check();
    await pick("L", "same"); await pick("K", "up"); await pick("Lf", "right"); await pick("Kf", "right");
    await pick("torque", "spin"); await pick("I", "smaller"); await pick("w", "up"); await pick("work", "positive");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-am-cer-note")).toHaveText(tr(es, "A force that points straight at the axle has no lever arm, so its torque about the axle is zero."));
    await pick("torque", "none");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-am-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-am-datatable");
    await expect(table).toContainText("0.0198 kg·m²");
    await expect(table).toContainText("0.0242 kg·m²");
    await expect(table).toContainText("angular-momentum-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-am-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("ω = 6.06 rad/s");
    expect(copied).toContain(tr(es, "Angular Momentum Lab"));
    await finish(page);
  });
}

test("with motion on, the force graph draws during the pull, the masses move in and the ring drops", async ({page}) => {
  await open(page, "?seed=1234", true);
  await key(page, "pull:medium").click();
  await key(page, "pull").click();
  await expect(key(page, "pull")).toBeDisabled();
  await expect(key(page, "pull")).toHaveText("Pulling");
  await expect(page.locator("#zsa-am-live")).toHaveText("Pulling. The force graph is drawn as the string is pulled.");
  await expect(page.locator("#zsa-am-read-omega")).toHaveText("After the pull: ω = 6.06 rad/s, from rest.", {timeout: 15000});
  await expect(key(page, "pull")).toBeEnabled();
  await expect(page.locator("#zsa-am-scene-title")).toContainText("After the pull the tachometer reads ω = 6.06 rad/s.");
  await key(page, "part:2").click();
  await key(page, "spin-up").click();
  await key(page, "move").click();
  await expect(key(page, "move")).toHaveText("Moving");
  await expect(page.locator("#zsa-am-read-omega")).toHaveText("After the masses moved: ω = 5.35 rad/s.", {timeout: 15000});
  await key(page, "part:3").click();
  await key(page, "spin-up").click();
  await key(page, "drop").click();
  await expect(key(page, "drop")).toHaveText("Dropping");
  await expect(page.locator("#zsa-am-read-omega")).toHaveText("After the ring landed: ω = 4.01 rad/s for both.", {timeout: 15000});
  await finish(page);
});

test("the scene titles describe the wheel, the turntable and the ring", async ({page}) => {
  await open(page, "?seed=1234");
  const title = page.locator("#zsa-am-scene-title");
  await expect(title).toHaveText("Wheel X turns on an axle with no friction. A string wound on its 5.0 cm spool runs to a force sensor. Medium pull: 6.0 N held for 0.30 s.");
  await key(page, "pull:hard").click();
  await expect(key(page, "pull:hard")).toBeFocused();
  await expect(page.locator("#zsa-am-read-pull")).toContainText("Hard pull: 8.0 N held for 0.40 s.");
  await key(page, "part:2").click();
  await key(page, "to:10").click();
  await expect(key(page, "to:10")).toBeFocused();
  await expect(page.locator("#zsa-am-read-set")).toHaveText("Spin-up 3.00 rad/s. Masses start at 25 cm and move to 10 cm. The turntable turns at real speed.");
  await key(page, "part:3").click();
  await expect(title).toContainText("A turntable with I = 0.0300 kg·m² turns on its axle with nothing on it.");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the pulls", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  const run = model.generate(seed);
  await key(page, "pull").click();
  await key(page, "record-pull").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  const pulls = page.locator("#zsa-am-bench table").first();
  await expect(pulls.locator("tbody tr")).toHaveCount(1);
  await expect(pulls).toContainText(model.fix(model.pull(run, "medium").w, 3));
  await expect(page.locator("#zsa-am-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-am-live")).toHaveText(ES["New run. Wheel X and Ring X are new, and your trials and answers are cleared."]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-am-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/6-3-angular-momentum-and-angular-impulse/"));
  await expect(page.locator("#zsa-am-back")).toHaveAttribute("href", /6-3-angular-momentum/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-am-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      // Enough work that every part shows its questions.
      for (const n of [1, 2, 3, 4]) {
        await key(page, "part:" + n).click();
        if (n === 1) { await key(page, "pull-task").click(); await key(page, "record-pull").click(); }
        if (n === 2) { await key(page, "move-task").click(); await key(page, "record-trial").click(); }
        if (n === 3) { await key(page, "drop-task").click(); await key(page, "record-drop").click(); }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-am button, .zsa-am-choice, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
