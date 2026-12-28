"use strict";
// Homeostasis Feedback Loop Lab in the browser: all five parts start to finish in English and Spanish with surprises,
// the loop strip, the graph and Copy my data; the key terms bar, a new run, the language switch, links, and layout and
// axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any
// text the page asks zsa-i18n.js to translate that has no Mexican Spanish. Values come from the model for seed 1234.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../homeostasis-lab/model.js");
const data = require("../../homeostasis-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "https://zornscience.org/science/biology/unit-6-cells-and-homeostasis/organ-systems/";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__hmMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Watch a volunteer's blood sugar|Organ Systems$|Stimulus and Response$|Biology$)/.test(text)) window.__hmMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/homeostasis-lab/" + query);
  await expect(page.locator("#zsa-hm-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__hmMissing)).toEqual([]);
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
const OTHER = {up: "down", down: "up", same: "up"};
const SUGAR = n => n !== 3 && n !== 5;
const TITLES = {1: "Blood sugar after a meal", 2: "Blood sugar during exercise", 3: "Body temperature", 4: "Blood sugar sensor off", 5: "Temperature sensor off"};
const MEAL = {none: "No meal", small: "Small meal", medium: "Medium meal", large: "Large meal"};
function trialName(es, n, i) {
  const tri = model.PARTS[n][i];
  const name = tri.kind === "meal" ? tr(es, MEAL[tri.meal]) : tri.kind === "exercise" ? (tri.minutes ? t(es, "{n} minutes of exercise", {n: tri.minutes}) : tr(es, "No exercise"))
    : t(es, "Room at {n} °C", {n: tri.room});
  return n < 4 ? name : t(es, tri.sensor ? "{trial}, sensor on" : "{trial}, sensor off", {trial: name});
}
// The value each part compares, as it appears in the table.
const shown = (n, i) => { const r = model.result(RUN, model.PARTS[n][i]); return model.MEASURE[n] === "temp" ? model.degrees(r.temp) : String(model.measure(n, r)); };

// Run one part: the example, then each row. wrongAt: the row (1 to 3) predicted wrong on purpose.
async function runPart(page, es, n, wrongAt) {
  await expect(key(page, "run")).toHaveCount(0);
  await key(page, "example").click();
  await expect(page.locator(".zsa-hm-example-box")).toContainText(tr(es, "Row 1: worked example"));
  for (let i = 1; i <= 3; i++) {
    await expect(key(page, "run")).toBeDisabled();
    await expect(page.locator("#zsa-hm-locked")).toHaveText(tr(es, "Tap a prediction first. Then Run unlocks."));
    const dir = model.rowDirection(RUN, n, i), said = i === wrongAt ? OTHER[dir] : dir;
    await key(page, "predict:" + said).click();
    await expect(key(page, "predict:" + said)).toHaveAttribute("aria-pressed", "true");
    await key(page, "run").click();
    const box = page.locator(".zsa-hm-observe");
    await expect(box).toContainText(t(es, "Row {n}, {trial}: {result}.", {n: i + 1, trial: trialName(es, n, i)}).split("{result}")[0]);
    if (i === wrongAt) {
      await expect(box).toHaveClass(/zsa-hm-observe--surprise/);
      await expect(box).toContainText(tr(es, "Your prediction did not match. A surprise is a chance to learn: look at the sensor and the response."));
    } else await expect(box).toContainText(tr(es, "Your prediction matched."));
    // The compared value: the first number column, or the 3-hour column in part 4.
    await expect(page.locator(".zsa-hm-table tbody tr").nth(i).locator("td").nth(n === 4 ? 4 : n === 5 ? 3 : 2)).toHaveText(shown(n, i));
  }
  // The graph's title tells every row in words; the loop strip shows the last row.
  await expect(page.locator(".zsa-hm-scene title")).toContainText(t(es, "Row {n}, {trial}: {result}.", {n: 4, trial: trialName(es, n, 3)}).split("{result}")[0]);
  await expect(page.locator(".zsa-hm-looptitle")).toHaveText(t(es, "Feedback loop, Row {n}", {n: 4}));
  expect(await page.locator(".zsa-hm-scene polyline").count()).toBe(4);
}

for (const lang of ["en", "es"]) {
  test("all five parts start to finish, with surprises (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.sugar, RUN.temp]).toEqual([85, 370]);
    await expect(page.locator("#zsa-hm-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));
    await expect(page.locator("#zsa-hm-runbar")).toContainText(t(es, "Volunteer at rest: blood sugar {sugar} mg/dL, body temperature {temp} °C.", {sugar: 85, temp: "37.0"}));
    for (const n of [1, 2, 3, 4, 5]) {
      await expect(key(page, "part:" + n)).toHaveAttribute("aria-current", "step");
      await expect(page.locator("#zsa-hm-task-title")).toHaveText(tr(es, TITLES[n]));
      // Part 3: predict that the cold room cools the body, the common idea the part is built to surprise.
      await runPart(page, es, n, n === 3 ? 1 : n === 4 ? 2 : 0);
      await expect(key(page, "part:" + n)).toContainText(tr(es, "(done)"));
      if (n === 4) {
        await expect(page.locator(".zsa-hm-loopstep--off")).toContainText(t(es, "{where}: off", {where: tr(es, "Pancreas")}));
        await expect(page.locator(".zsa-hm-loopback")).toHaveText(tr(es, "Nothing changed, so nothing needed undoing."));
        await expect(page.locator(".zsa-hm-scene polyline[stroke-dasharray]")).toHaveCount(3);
      }
      if (n === 3) await expect(page.locator(".zsa-hm-table")).toContainText(tr(es, "Strong shivering"));
      if (n < 5) await key(page, "next").click();
    }
    await expect(page.locator(".zsa-hm-loopback")).toHaveText(tr(es, "No signal, so nothing undoes the change."));
    await expect(page.locator("#zsa-hm-task")).toContainText(tr(es, "All four rows are tested. With the sensor off, the body did not shiver or sweat, so body temperature followed the room: it fell in the cold and rose in the heat. Without feedback, homeostasis fails."));

    // Copy my data: predictions pinned, results and the run link.
    const table = page.locator("#zsa-hm-datatable");
    await expect(table).toContainText(t(es, "Prediction: {arrow} {word}. Result: {result}", {arrow: "↑", word: tr(es, "Higher"),
      result: t(es, "Highest {peak} mg/dL, after 3 hours {after} mg/dL, insulin: {insulin}", {peak: 100, after: 88, insulin: tr(es, "a little")})}));
    await expect(table).toContainText(t(es, "Body temperature {temp} °C, response: {response}", {temp: "39.5", response: tr(es, "None").toLowerCase()}));
    await expect(table).toContainText("homeostasis-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-hm-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain(tr(es, "Out of the normal range."));
    await finish(page);
  });
}

test("the key terms bar opens one gloss at a time, with the other language's word tagged", async ({page}) => {
  await open(page, "?seed=1234");
  const terms = page.locator(".zsa-hm-term");
  expect(await terms.count()).toBe(6);
  await expect(page.locator("#zsa-hm-gloss")).toBeHidden();
  await key(page, "term:sensor").click();
  await expect(key(page, "term:sensor")).toHaveAttribute("aria-expanded", "true");
  await expect(key(page, "term:sensor")).toBeFocused();
  await expect(page.locator("#zsa-hm-gloss")).toContainText("Sensor (in Spanish: receptor). A body part that detects a change, like a rise in blood sugar.");
  await expect(page.locator('#zsa-hm-gloss [lang="es-MX"]')).toHaveText("receptor");
  await expect(page.locator("#zsa-hm-live")).toContainText("Sensor (in Spanish: receptor).");
  await key(page, "term:insulin").click();
  await expect(key(page, "term:sensor")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#zsa-hm-gloss")).toContainText("insulina");
  await key(page, "term:insulin").click();
  await expect(page.locator("#zsa-hm-gloss")).toBeHidden();
  await page.getByRole("link", {name: /ES/}).first().click();
  await key(page, "term:glucagon").click();
  await expect(page.locator("#zsa-hm-gloss")).toContainText("Glucagón (en inglés: glucagon).");
  await expect(page.locator('#zsa-hm-gloss [lang="en"]')).toHaveText("glucagon");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the rows run", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  await key(page, "part:3").click();
  await key(page, "example").click();
  await key(page, "predict:down").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-hm-task-title")).toHaveText("Temperatura corporal");
  await expect(key(page, "predict:down")).toHaveAttribute("aria-pressed", "true");
  await expect(key(page, "predict:down")).toContainText("Más baja");
  await expect(page.locator(".zsa-hm-table")).toContainText("Cuarto a 22 °C");
  await expect(page.locator("#zsa-hm-back")).toHaveAttribute("href", LESSON.replace("zornscience.org/", "zornscience.org/es/"));
  await key(page, "another").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-hm-live")).toHaveText(ES["New run. The volunteer is new, and your results are cleared."]);
  await expect(key(page, "example")).toBeVisible();
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-hm-back")).toHaveAttribute("href", LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/biology/unit-6-cells-and-homeostasis/stimulus-and-response/"));
  await expect(page.locator("#zsa-hm-back")).toHaveAttribute("href", /stimulus-and-response/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-hm-back")).toHaveAttribute("href", LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      await key(page, "term:feedback").click();
      for (const n of [1, 2, 3, 4, 5]) {
        await key(page, "part:" + n).click();
        await key(page, "example").click();
        await key(page, "predict:up").click(); await key(page, "run").click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-hm button, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
