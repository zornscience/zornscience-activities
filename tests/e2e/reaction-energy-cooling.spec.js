"use strict";
// Reaction Energy Lab, Cooling curve mode (1.3.0) in the browser, in English and Mexican Spanish: the run plays to the end,
// segments are labeled by tapping the graph and the buttons, Check marks each one, the Data table and Copy data hold the
// readings and labels, supercooling draws the dip, settings survive a reload, the page fits a phone with no axe violations,
// and the Cooling curve Lab check (CCLC) is answered by using the mode and gives a code the teacher checker reads as valid.
// Every test fails on console errors or warnings, page errors, CSP violations and any text with no Mexican Spanish.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../reaction-energy-lab/chem.js");
const data = require("../../reaction-energy-lab/data.js");
const lcModel = require("../../reaction-energy-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const exact = n => n.toFixed(1).replace(/^-/, "−");
const FORMAT = {sig: (n, d) => M.format(n, d || 3), kJ: n => M.format(n / 1000), one: exact};
const tr = lang => lang === "es" ? s => Object.hasOwn(ES, s) ? ES[s] : s : s => s;
const Q = {};
for (const lang of ["en", "es"]) {
  const text = tr(lang);
  Q[lang] = Object.fromEntries(data.coolCheck.questions.map(q => {
    const r = lcModel.resolve(q, M, FORMAT, s => lcModel.words(s) ? text(s) : s);
    return [q.id, {choices: Object.fromEntries(r.choices.map(c => [c[0], c[1]])), feedback: r.feedback}];
  }));
}
const base = "/reaction-energy-lab/";
const HTML = fs.readFileSync(path.join(ROOT, "reaction-energy-lab/index.html"), "utf8");

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__reMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every string the page asks zsa-i18n.js to translate is recorded when Spanish has no entry for it.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text)) window.__reMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: opts.motion ? "no-preference" : "reduce"});
  await page.goto(base + query);
  await expect(page.locator("#panel-cooling")).toBeVisible();
  page.__problems = problems;
}
async function finish(page, lang) {
  expect(page.__problems).toEqual([]);
  // Strings written in index.html are translated by their data-zsa-es attributes, not the lab's dictionary.
  if (lang === "es") expect((await page.evaluate(() => window.__reMissing)).filter(x => !HTML.includes(x))).toEqual([]);
  expect(await page.locator("main").innerText()).not.toMatch(/[–—]/);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const W = lang => {
  const t = tr(lang);
  return {
    tab: t("Cooling curve"), check: t("Check"), play: t("Play"), pause: t("Pause"), seg: k => t("Segment") + " " + k + ": ",
    none: t("Not labeled"), ke: t("Kinetic energy changing"), pe: t("Potential energy changing"),
    all: t("Correct. The sloped segments show kinetic energy changing. The flat segment shows potential energy changing."),
    first: t("Label all three segments first."), right: t("Right."), notYet: t("Not yet."),
    held: (fp, flat) => t("The temperature held at {fp} °C for about {flat} s.").replace("{fp}", fp).replace("{flat}", flat),
    readout: (time, temp) => t("Time: {time} s. Temperature: {temp} °C.").replace("{time}", time).replace("{temp}", temp),
    headers: ["Time (s)", "Temperature (°C)", "Segment", "Your label"].map(t)
  };
};
// Tap a segment on the graph: the middle of its invisible hit stroke.
async function tapGraph(page, k) {
  await page.locator("#panel-cooling .zsa-re-cooling-graph").scrollIntoViewIfNeeded();
  const box = await page.evaluate(id => {
    const hit = document.querySelector('#panel-cooling .zsa-re-hit[data-segment="' + id + '"]');
    const len = hit.getTotalLength(), p = hit.getPointAtLength(len / 2), m = hit.getScreenCTM();
    return {x: p.x * m.a + m.e, y: p.y * m.d + m.f};
  }, k);
  await page.mouse.click(box.x, box.y);
}

for (const lang of ["en", "es"]) {
  test("cooling curve: play, tap to label on the graph and the buttons, Check, data and export (" + lang + ")", async ({page, context}) => {
    const w = W(lang), c = M.cooling("water", 10, false);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "?mode=cooling" + (lang === "es" ? "&lang=es" : ""));
    await expect(page.locator("#tab-cooling")).toHaveText(w.tab);
    await expect(page.locator("#tab-cooling")).toHaveAttribute("aria-selected", "true");
    // The Heating curve tab sits right before it.
    expect(await page.locator("[role=tab]").evaluateAll(n => n.map(x => x.id))).toEqual(["tab-diagram", "tab-process", "tab-heating", "tab-cooling", "tab-stoich", "tab-bonds", "tab-formation", "tab-hess"]);
    // No typed boxes in the mode: only two selects, a checkbox, a range and buttons.
    expect(await page.locator("#panel-cooling input:not([type=checkbox]):not([type=range]), #panel-cooling textarea").count()).toBe(0);
    // Before Play: the first reading only, the segment buttons disabled, no summary.
    await expect(page.locator("#cool-readout")).toHaveText(w.readout("0", "20.0"));
    for (const k of ["A", "B", "C"]) await expect(page.locator("#cool-seg-" + k)).toBeDisabled();
    await expect(page.locator("#cool-summary")).toBeHidden();
    await expect(page.locator("#data-table tbody tr")).toHaveCount(1);
    // With reduced motion, Play shows the whole run.
    await page.locator("#cool-play").click();
    await expect(page.locator("#cool-readout")).toHaveText(w.readout(String(c.end), exact(c.endReading)));
    await expect(page.locator("#cool-summary")).toHaveText(w.held("0.0", "600"));
    await expect(page.locator("#data-table tbody tr")).toHaveCount(c.points.length);
    await expect(page.locator("#data-table thead th")).toHaveText(w.headers);
    // Check before labeling everything.
    await page.locator("#check-cooling").click();
    await expect(page.locator("#cooling-feedback")).toHaveText(w.first);
    // Tap on the graph: A once (KE), B twice (PE); a third tap on B wraps to no label and a fourth back to KE.
    await tapGraph(page, "A");
    await expect(page.locator("#cool-seg-A")).toHaveText(w.seg("A") + w.ke);
    await expect(page.locator("#cool-seg-A")).toHaveAttribute("aria-pressed", "true");
    await tapGraph(page, "B"); await tapGraph(page, "B");
    await expect(page.locator("#cool-seg-B")).toHaveText(w.seg("B") + w.pe);
    await tapGraph(page, "B");
    await expect(page.locator("#cool-seg-B")).toHaveText(w.seg("B") + w.none);
    await expect(page.locator("#cool-seg-B")).toHaveAttribute("aria-pressed", "false");
    // The buttons do the same: B to KE (wrong), C to KE.
    await page.locator("#cool-seg-B").click();
    await page.locator("#cool-seg-C").press("Enter");
    await expect(page.locator("#cool-seg-C")).toHaveText(w.seg("C") + w.ke);
    await page.locator("#check-cooling").click();
    await expect(page.locator("#cooling-rows p")).toHaveText([w.seg("A") + w.right, w.seg("B") + w.notYet, w.seg("C") + w.right]);
    await expect(page.locator("#cooling-feedback")).toContainText(lang === "es" ? "2 de 3" : "2 of 3");
    // Fixing B clears the old marks, then Check accepts all three.
    await page.locator("#cool-seg-B").click();
    await expect(page.locator("#cooling-rows p")).toHaveCount(0);
    await expect(page.locator("#cooling-feedback")).toHaveText("");
    await page.locator("#check-cooling").click();
    await expect(page.locator("#cooling-feedback")).toHaveText(w.all);
    // The labels are drawn on the graph and in the Data table, and Copy data carries them.
    await expect(page.locator("#panel-cooling svg text").filter({hasText: /^B: /})).toHaveText("B: " + tr(lang)("PE"));
    const flat = c.points.filter(p => p.segment === "B");
    const row = page.locator("#data-table tbody tr").nth(c.points.indexOf(flat[0]));
    await expect(row.locator("th, td")).toHaveText([String(flat[0].t), "0.0", "B", w.pe]);
    await page.locator("#copy-data").click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    const lines = copied.split("\n");
    expect(lines[0]).toBe(w.headers.join("\t"));
    expect(lines).toHaveLength(c.points.length + 1);
    expect(lines[1]).toBe(["0", "20", "A", w.ke].join("\t"));
    // Download CSV names the mode.
    const pending = page.waitForEvent("download");
    await page.locator("#download-data").click();
    expect((await pending).suggestedFilename()).toBe("reaction-energy-cooling.csv");
    // Reset goes back to the first reading and keeps the labels.
    await page.locator("#cool-reset").click();
    await expect(page.locator("#cool-readout")).toHaveText(w.readout("0", "20.0"));
    await expect(page.locator("#cool-seg-B")).toBeDisabled();
    await finish(page, lang);
  });

  test("cooling curve: lauric acid with supercooling, settings in the link, phone layout and axe (" + lang + ")", async ({page}) => {
    const w = W(lang), t = tr(lang);
    await open(page, "?mode=cooling&substance=lauric&coolMass=20&supercool=1" + (lang === "es" ? "&lang=es" : ""));
    await expect(page.locator("#cool-substance")).toHaveValue("lauric");
    await expect(page.locator("#cool-mass")).toHaveValue("20");
    await expect(page.locator("#cool-supercool")).toBeChecked();
    await expect(page.locator("#panel-cooling")).toContainText(t("The dip is supercooling. The liquid cools below its freezing point, then warms back up when the first crystals form. The dip is not one of the labeled segments."));
    await page.locator("#cool-skip").click();
    const c = M.cooling("lauric", 20, true);
    await expect(page.locator("#cool-summary")).toHaveText(w.held("43.8", String(Math.round(c.flat / 10) * 10)));
    await expect(page.locator("#panel-cooling svg text").filter({hasText: t("Supercooling")})).toHaveCount(1);
    // The dip reading and the freezing point right after it are in the Data table.
    const at = c.points.findIndex(p => p.t === c.dip.t);
    await expect(page.locator("#data-table tbody tr").nth(at).locator("td").first()).toHaveText("42.3");
    await expect(page.locator("#data-table tbody tr").nth(at + 1).locator("td").first()).toHaveText("43.8");
    // The slider moves through the run; halfway shows the flat segment.
    await page.locator("#cool-progress").fill("40");
    await expect(page.locator("#cool-readout")).toContainText("43.8 °C");
    await expect(page.locator("#cool-summary")).toBeHidden();
    // Changing a setting starts the run over with no labels, and the link keeps the settings.
    await page.locator("#cool-skip").click();
    await page.locator("#cool-seg-A").click();
    await page.locator("#cool-substance").selectOption("water");
    await expect(page.locator("#cool-readout")).toHaveText(w.readout("0", "20.0"));
    await expect(page.locator("#cool-seg-A")).toHaveText(w.seg("A") + w.none);
    const url = new URL(page.url());
    expect([url.searchParams.get("mode"), url.searchParams.get("substance"), url.searchParams.get("coolMass"), url.searchParams.get("supercool")]).toEqual(["cooling", "water", "20", "1"]);
    // Phone: no sideways scroll, 44 px segment buttons, no axe violations, and the RLC Lab check hidden in this mode.
    await page.locator("#cool-skip").click();
    await page.setViewportSize({width: 360, height: 800});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    for (const k of ["A", "B", "C"]) expect((await page.locator("#cool-seg-" + k).boundingBox()).height).toBeGreaterThanOrEqual(44);
    await expect(page.locator("#zsa-re-check")).toBeHidden();
    await expect(page.locator("#zsa-re-cool-check")).toBeVisible();
    await axe(page, "360 " + lang);
    await page.setViewportSize({width: 1366, height: 900});
    await axe(page, "1366 " + lang);
    await finish(page, lang);
    // Leaving the mode shows the RLC Lab check again.
    await page.locator("#tab-heating").click();
    await expect(page.locator("#zsa-re-check")).toBeVisible();
    await expect(page.locator("#zsa-re-cool-check")).toBeHidden();
    expect(page.__problems).toEqual([]);
  });

  test("with motion, Play draws the curve over time and Pause stops it (" + lang + ")", async ({page}) => {
    const w = W(lang);
    await open(page, "?mode=cooling" + (lang === "es" ? "&lang=es" : ""), {motion: true});
    await page.locator("#cool-play").click();
    await expect(page.locator("#cool-play")).toHaveText(w.pause);
    await page.waitForTimeout(1500);
    await page.locator("#cool-play").click();
    await expect(page.locator("#cool-play")).toHaveText(w.play);
    const progress = Number(await page.locator("#cool-progress").inputValue());
    expect(progress).toBeGreaterThan(3);
    expect(progress).toBeLessThan(60);
    await page.waitForTimeout(500);
    expect(Number(await page.locator("#cool-progress").inputValue())).toBe(progress);
    await expect(page.locator("#cool-summary")).toBeHidden();
    await finish(page, lang);
  });

  test("the whole Cooling curve Lab check, answered by using the mode (" + lang + ")", async ({page}) => {
    const es = lang === "es", w = W(lang), C = id => Q[lang][id].choices;
    const L = es ? {setup: "Preparar el laboratorio", check: "Comprobar", next: "Siguiente", show: "Muéstrame", correct: "Correcto.", retry: "Inténtalo de nuevo.", score: n => n + " de 5 correctas al primer intento."}
      : {setup: "Set up the lab", check: "Check", next: "Next", show: "Show me", correct: "Correct.", retry: "Try again.", score: n => n + " of 5 right on the first try."};
    await open(page, "?mode=cooling&check=1" + (es ? "&lang=es" : ""));
    const lc = page.locator("#zsa-re-cool-check .zsa-labcheck");
    await expect(lc).toHaveAttribute("open", "");
    await expect(page.locator("#zsa-re-check")).toBeHidden();
    const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const answer = async (label, ok) => {
      await lc.locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
      await lc.getByRole("button", {name: L.check, exact: true}).click();
      await expect(lc.locator(".zsa-labcheck-feedback")).toContainText(ok ? L.correct : L.retry);
    };
    const setup = () => lc.getByRole("button", {name: L.setup, exact: true}).click();
    const next = () => lc.getByRole("button", {name: L.next, exact: true}).click();

    // 1. Lauric acid: play the run and read the flat segment. One wrong try first, the starting temperature.
    await setup();
    await expect(page.locator("#cool-substance")).toHaveValue("lauric");
    await expect(page.locator("#cool-mass")).toHaveValue("10");
    await expect(page.locator("#cool-supercool")).not.toBeChecked();
    await page.locator("#cool-play").click();
    await expect(page.locator("#cool-summary")).toHaveText(w.held("43.8", "600"));
    expect(C("lauric").right).toBe("43.8 °C");
    await answer(C("lauric").start, false);
    await expect(lc.locator(".zsa-labcheck-feedback")).toContainText(Q[lang].lauric.feedback.start);
    await answer(C("lauric").right, true);

    // 2. Water: label the segments in the lab, Check, then answer.
    await next(); await setup();
    await expect(page.locator("#cool-substance")).toHaveValue("water");
    await expect(page.locator("#cool-seg-A")).toBeDisabled();
    await page.locator("#cool-skip").click();
    await page.locator("#cool-seg-A").click(); await page.locator("#cool-seg-B").click(); await page.locator("#cool-seg-B").click(); await page.locator("#cool-seg-C").click();
    await page.locator("#check-cooling").click();
    await expect(page.locator("#cooling-feedback")).toHaveText(w.all);
    await answer(C("labels").right, true);

    // 3. Energy on the flat segment. Two wrong tries, then Show me.
    await next(); await setup();
    await page.locator("#cool-skip").click();
    await answer(C("plateau").slow, false);
    await answer(C("plateau").apart, false);
    await lc.getByRole("button", {name: L.show, exact: true}).click();

    // 4. Supercooling: the dip and the flat reading are both on screen.
    await next(); await setup();
    await expect(page.locator("#cool-supercool")).toBeChecked();
    await page.locator("#cool-skip").click();
    await expect(page.locator("#cool-summary")).toContainText("0.0 °C");
    await expect(page.locator("#data-table")).toContainText(C("dip").dip.replace(" °C", ""));
    await answer(C("dip").right, true);

    // 5. Twice the mass: 10 g, then 20 g.
    await next(); await setup();
    await page.locator("#cool-skip").click();
    await expect(page.locator("#cool-summary")).toHaveText(w.held("43.8", "600"));
    await page.locator("#cool-mass").selectOption("20");
    await page.locator("#cool-skip").click();
    await expect(page.locator("#cool-summary")).toHaveText(w.held("43.8", "1200"));
    await answer(C("mass").right, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc.locator(".zsa-labcheck-completion")).toContainText(L.score(3));
    const code = await lc.locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^CCLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.id).toBe(46);
    expect(d.activity.name).toBe("Reaction Energy");
    expect(d.version).toBe("1.3");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({lauric: 0, labels: 1, plateau: 0, dip: 1, mass: 1});
    expect(d.show).toBe(1);
    // The teacher checker reads it.
    await page.goto("/check/");
    await page.locator("#zsa-chk-input").fill("Student\t" + code);
    await page.locator("#zsa-chk-check").click();
    await expect(page.locator("#zsa-chk-results")).toBeVisible();
    await expect(page.locator("#zsa-chk-body")).toContainText("Cooling curve Lab check");
    expect(page.__problems).toEqual([]);
    if (es) expect(await page.evaluate(() => window.__reMissing || [])).toEqual([]);
  });
}

test("each wrong choice in the Cooling curve Lab check has its own feedback", async ({page}) => {
  await open(page, "?mode=cooling&check=1");
  const lc = page.locator("#zsa-re-cool-check .zsa-labcheck"), ids = data.coolCheck.questions.map(x => x.id);
  const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const [i, id] of ids.entries()) {
    if (i) await lc.getByRole("button", {name: "Next", exact: true}).click();
    for (const key of Object.keys(Q.en[id].feedback)) {
      await lc.locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(Q.en[id].choices[key]) + "$")})}).locator("input").check();
      await lc.getByRole("button", {name: "Check", exact: true}).click();
      await expect(lc.locator(".zsa-labcheck-feedback")).toHaveText(Q.en[id].feedback[key] + " Try again.");
    }
  }
  // ?check=1 on a page that does not open in the Cooling curve mode opens the RLC check, not this one.
  await page.goto(base + "?check=1");
  await expect(page.locator("#zsa-re-check .zsa-labcheck")).toHaveAttribute("open", "");
  await expect(page.locator("#zsa-re-cool-check")).toBeHidden();
  await finish(page, "en");
});

test("a cooling setting keeps keyboard focus, and Copy data holds the readings shown while playing", async ({page}) => {
  await open(page, "?mode=cooling", {motion: true});
  await page.locator("#cool-substance").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#cool-substance")).toHaveValue("lauric");
  await expect(page.locator("#cool-substance")).toBeFocused();
  await page.locator("#cool-mass").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#cool-mass")).toBeFocused();
  await page.locator("#cool-supercool").focus();
  await page.keyboard.press("Space");
  await expect(page.locator("#cool-supercool")).toBeChecked();
  await expect(page.locator("#cool-supercool")).toBeFocused();
  // Mid-run, the export holds every reading up to the time on the readout (not just the last full refresh).
  await page.locator("#cool-play").click();
  await page.waitForTimeout(1500);
  await page.locator("#download-data").focus();
  const readout = await page.locator("#cool-readout").textContent();
  const time = Number(/Time: (\d+)/.exec(readout)[1]);
  expect(time).toBeGreaterThan(0);
  const pending = page.waitForEvent("download");
  await page.locator("#download-data").click();
  const file = await (await pending).createReadStream();
  let text = ""; for await (const chunk of file) text += chunk;
  const rows = text.replace(/^﻿/, "").trim().split("\r\n");
  const lastRow = rows[rows.length - 1].split(",")[0].replace(/"/g, "");
  expect(Number(lastRow)).toBeGreaterThanOrEqual(time - 10);
  expect(rows.length).toBeGreaterThan(2);
});
