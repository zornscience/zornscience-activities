"use strict";
// Kinetics and Collision Theory Sandbox Lab check (?check=1) in the browser: the whole check answered with the lab's
// own controls (the slider labels with End, Home and the Right arrow, and Add a catalyst), in English and Spanish; every
// setup repeated 20 times after the box has run for different lengths of time, with identical results; Show me, Start
// over and the teacher checker; the lab without ?check=1; and layout and axe at phone and laptop sizes. Every test fails
// on console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that
// has no Mexican Spanish. The numbers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../kinetics-lab/sim.js");
const data = require("../../kinetics-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
// The right answers as the energy text prints them, worked from the model for each final state.
const share = (T, ea, cat) => M.percent(M.fractionAbove(M.effectiveEa(ea, cat), T));
const RIGHT = {temp: share(600, 8), ea: share(300, 2), catalyst: share(300, 12, true), rt: M.fmt(M.RT(400), 2) + " kJ/mol", both: share(400, 12, true)};

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__knMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js).
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience$|CC BY-NC-SA 4\\.0$|About this activity$|Related lessons$|Watch reactant particles |Factors Affecting Reaction Rate$|5\\.5 Collision Model$|5\\.11 Catalysis$|Chemistry$|AP Chemistry$)/.test(text)) window.__knMissing.push(text);
      return originalText(text, values);
    };`;
    expect(source).toContain("strings = copy.es || {};");
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/kinetics-lab/" + query);
  await expect(page.locator("#zsa-kn-energy-text")).not.toBeEmpty();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__knMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  play: "Reproducir", pause: "Pausar", catalyst: "Agregar un catalizador", none: "ninguna aún", paused: "En pausa.",
  pct: p => "predice que el " + p + " de las colisiones A-B", rt: v => "(RT) es " + v + ".", chart: p => "Ea: reacciona el " + p,
  score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    play: "Play", pause: "Pause", catalyst: "Add a catalyst", none: "none yet", paused: "Paused.",
    pct: p => "predicts that " + p + " of A-B collisions", rt: v => "(RT) is " + v + ".", chart: p => "Ea: " + p + " react",
    score: n => n + " of 5 right on the first try."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
const energy = page => page.locator("#zsa-kn-energy-text");
const chart = page => page.locator("#zsa-kn-dist text.zsa-kn-chart-strong");
// The lab's own controls, the way the questions say: click a slider's label (focus without moving it), then keys.
async function keys(page, slider, key, times = 1) {
  await page.locator('label[for="zsa-kn-' + slider + '"]').click();
  await expect(page.locator("#zsa-kn-" + slider)).toBeFocused();
  for (let i = 0; i < times; i++) await page.keyboard.press(key);
}
async function catalyst(page, es) {
  await page.getByRole("button", {name: T(es).catalyst, exact: true}).click();
  await expect(page.locator("#zsa-kn-catalyst")).toHaveAttribute("aria-pressed", "true");
}
// What Set up the lab must leave: paused at time 0 with nothing measured.
async function startState(page, es, s) {
  const t = T(es);
  await expect(page.locator("#zsa-kn-play")).toHaveText(t.play);
  await expect(page.locator("#zsa-kn-time-value")).toHaveText("0.0 s");
  await expect(page.locator("#zsa-kn-a-value")).toHaveText("0.50 M");
  await expect(page.locator("#zsa-kn-pct-value")).toHaveText(t.none);
  await expect(page.locator("#zsa-kn-temp-out")).toHaveText(s.T + " K");
  await expect(page.locator("#zsa-kn-ea-out")).toHaveText(M.fmt(s.ea, 1) + " kJ/mol");
  await expect(page.locator("#zsa-kn-catalyst")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#zsa-kn-earlier")).toBeHidden();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered with the lab's own controls (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), Q = id => data.check.questions.find(x => x.id === id).setup;
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    // The lab runs on its own until the setup pauses it.
    await expect(page.locator("#zsa-kn-play")).toHaveText(t.pause);
    const setup = async id => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
      await startState(page, es, Q(id));
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Temperature to 600 K with End. One wrong try first, the share at 300 K.
    await page.waitForTimeout(400);
    await setup("temp");
    await keys(page, "temp", "End");
    await expect(page.locator("#zsa-kn-temp-out")).toHaveText("600 K");
    await expect(energy(page)).toContainText(t.pct(RIGHT.temp));
    await expect(chart(page)).toHaveText(t.chart(RIGHT.temp));
    expect(RIGHT.temp).toBe("20%");
    await answer(page, es, "4.0%", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "Esa es la fracción a 300 K." : "That is the share at 300 K.");
    await answer(page, es, RIGHT.temp, true);

    // 2. Ea to 2.0 kJ/mol with Home.
    await next(); await setup("ea");
    await keys(page, "ea", "Home");
    await expect(page.locator("#zsa-kn-ea-out")).toHaveText("2.0 kJ/mol");
    await expect(energy(page)).toContainText(t.pct(RIGHT.ea));
    await expect(chart(page)).toHaveText(t.chart(RIGHT.ea));
    expect(RIGHT.ea).toBe("45%");
    await answer(page, es, RIGHT.ea, true);

    // 3. Add a catalyst. Two wrong tries, then Show me.
    await next(); await setup("catalyst");
    await expect(energy(page)).toContainText(t.pct("0.81%"));
    await catalyst(page, es);
    await expect(page.locator("#zsa-kn-catalyst-text")).toHaveText(es ? "Hay un catalizador en la caja: la Ea baja de 12.0 a 6.0 kJ/mol." : "Catalyst in the box: Ea is lowered from 12.0 to 6.0 kJ/mol.");
    await expect(energy(page)).toContainText(t.pct(RIGHT.catalyst));
    await expect(chart(page)).toHaveText(t.chart(RIGHT.catalyst));
    expect(RIGHT.catalyst).toBe("9.0%");
    await answer(page, es, "100%", false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, "1.6%", false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. Temperature to 400 K with 10 Right arrows: the average collision energy. The setup turns the catalyst off.
    await next(); await setup("rt");
    await keys(page, "temp", "ArrowRight", 10);
    await expect(page.locator("#zsa-kn-temp-out")).toHaveText("400 K");
    await expect(energy(page)).toContainText(t.rt(RIGHT.rt.replace(" kJ/mol", " kJ/mol")));
    expect(RIGHT.rt).toBe("3.33 kJ/mol");
    await answer(page, es, RIGHT.rt, true);

    // 5. Both changes, after pressing Play for a moment: the setup starts over from time 0.
    await page.locator("#zsa-kn-play").click();
    await expect(page.locator("#zsa-kn-play")).toHaveText(t.pause);
    await page.waitForTimeout(300);
    await next(); await setup("both");
    await catalyst(page, es);
    await keys(page, "temp", "ArrowRight", 10);
    await expect(page.locator("#zsa-kn-temp-out")).toHaveText("400 K");
    await expect(energy(page)).toContainText(t.pct(RIGHT.both));
    await expect(chart(page)).toHaveText(t.chart(RIGHT.both));
    expect(RIGHT.both).toBe("16%");
    await answer(page, es, RIGHT.both, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^KLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.id).toBe(35);
    expect(d.activity.name).toBe("Kinetics and Collision Theory Sandbox");
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({temp: 0, ea: 1, catalyst: 0, rt: 1, both: 1});
    expect(d.show).toBe(1);
    // The lab's own questions still work after the Lab check.
    await page.locator("#zsa-kn-questions input").first().check();
    await page.locator("#zsa-kn-check").click();
    await expect(page.locator("#zsa-kn-feedback")).toBeVisible();
    await expect(page.locator("#zsa-kn-feedback h3")).toHaveText(es ? ES["Your answers"] : "Your answers");
    await finish(page);
  });
}

// The box is random and runs on the clock; the setup pauses it at time 0 with a fixed seed, so after any length of
// running every text, output and readout is the same.
test("every setup gives the same lab 20 times, whatever the box did before", async ({page}) => {
  test.setTimeout(120000);
  await open(page, "?check=1");
  const setups = data.check.questions.map(x => x.setup);
  const states = await page.evaluate(async setups => {
    const root = document.querySelector('[data-zsa-activity="kinetics-lab"]');
    let lab;
    root.dispatchEvent(new CustomEvent("zsa-kt:request-lab", {detail: {receive: api => { lab = api; }}}));
    const $ = id => root.querySelector("#zsa-kn-" + id);
    const read = () => ({energy: $("energy-text").textContent, chart: $("dist").querySelector("text.zsa-kn-chart-strong").textContent,
      temp: $("temp-out").textContent, conc: $("conc-out").textContent, ea: $("ea-out").textContent, catalyst: $("catalyst-text").textContent,
      pressed: $("catalyst").getAttribute("aria-pressed"), play: $("play").textContent, status: $("status").textContent,
      time: $("time-value").textContent, a: $("a-value").textContent, hits: $("hits-value").textContent, wins: $("wins-value").textContent,
      pct: $("pct-value").textContent, rate: $("rate-value").textContent, box: $("canvas").getAttribute("aria-label"),
      graph: $("graph-desc").textContent, runs: $("earlier").hidden});
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const out = [];
    for (let i = 0; i < 20; i++) {
      for (let k = 0; k < setups.length; k++) {
        // Let the box run (Play if paused) for a different time each round, sometimes with a new run started.
        if ($("play").textContent === "Play") $("play").click();
        if ((i + k) % 7 === 3) $("new").click();
        await wait(20 + ((i * 5 + k) * 37) % 240);
        lab.setup(setups[k]);
        out.push([k, read()]);
      }
    }
    return out;
  }, setups);
  expect(states.length).toBe(100);
  const first = {};
  for (const [k, s] of states) {
    first[k] = first[k] || s;
    expect(s).toEqual(first[k]);
  }
  for (const [k, s] of Object.entries(first)) {
    const x = setups[k];
    expect(s.play).toBe("Play"); expect(s.status).toBe("Paused.");
    expect(s.time).toBe("0.0 s"); expect(s.a).toBe("0.50 M"); expect(s.pct).toBe("none yet");
    expect(s.hits).toBe("0 /s"); expect(s.wins).toBe("0.0 /s"); expect(s.rate).toBe("0.000 M/s"); expect(s.runs).toBe(true);
    expect(s.temp).toBe("300 K"); expect(s.conc).toBe("0.50 M"); expect(s.pressed).toBe("false");
    expect(s.energy).toBe("At 300 K, the average collision energy (RT) is 2.49 kJ/mol. Collision theory predicts that " + share(300, x.ea) + " of A-B collisions have at least Ea = " + M.fmt(x.ea, 1) + " kJ/mol.");
    expect(s.chart).toBe("Ea: " + share(300, x.ea) + " react");
  }
  // The page is still paused and nothing moves after the last setup.
  const before = await page.locator("#zsa-kn-canvas").getAttribute("aria-label");
  await page.waitForTimeout(500);
  await expect(page.locator("#zsa-kn-time-value")).toHaveText("0.0 s");
  expect(await page.locator("#zsa-kn-canvas").getAttribute("aria-label")).toBe(before);
  await finish(page);
});

test("each wrong choice has its own feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  const wrong = {
    temp: {"4.0%": "That is the share at 300 K.", "8.1%": "only doubles the starting share", "0.81%": "a lower temperature"},
    ea: {"4.0%": "That is the share with Ea = 8.0.", "16%": "proportional to Ea", "0.16%": "a very high barrier"},
    catalyst: {"0.81%": "before the catalyst", "1.6%": "Ea is halved", "100%": "It does not remove it"},
    rt: {"2.49 kJ/mol": "That is RT at 300 K.", "3326 kJ/mol": "joules per mole", "8.0 kJ/mol": "the activation energy"},
    both: {"2.7%": "higher temperature only", "9.0%": "catalyst only", "0.81%": "the starting share"}
  };
  const ids = Object.keys(wrong);
  for (const [i, id] of ids.entries()) {
    for (const [label, words] of Object.entries(wrong[id])) {
      await answer(page, false, label, false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
    }
    if (i < ids.length - 1) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  for (const id of ids.slice(0, 4)) { await answer(page, false, RIGHT[id], true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, RIGHT.both, true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Kinetics and Collision Theory Sandbox (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("A catalyst and a higher temperature: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-kt-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The defaults, running as before, and the lab's own controls and questions.
    await expect(page.locator("#zsa-kn-play")).toHaveText(t.pause);
    await expect(page.locator("#zsa-kn-temp-out")).toHaveText("300 K");
    await expect(page.locator("#zsa-kn-ea-out")).toHaveText("8.0 kJ/mol");
    await expect(energy(page)).toContainText(t.pct("4.0%"));
    await expect.poll(async () => parseFloat(await page.locator("#zsa-kn-time-value").textContent())).toBeGreaterThan(0);
    await page.locator("#zsa-kn-play").click();
    await expect(page.locator("#zsa-kn-play")).toHaveText(t.play);
    await catalyst(page, es);
    await expect(energy(page)).toContainText(t.pct(share(300, 8, true)));
    await page.locator("#zsa-kn-questions input").nth(1).check();
    await page.locator("#zsa-kn-check").click();
    await expect(page.locator("#zsa-kn-feedback")).toBeVisible();
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "La temperatura y la fracción que reacciona" : "Temperature and the share that react");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await lc(page).getByRole("button", {name: T(es).setup, exact: true}).click();
      await answer(page, es, "8.1%", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const tries = [["4.0%", "8.1%"], ["4.0%", "16%"], ["0.81%", "100%"], ["2.49 kJ/mol", "8.0 kJ/mol"], ["2.7%", "9.0%"]];
      for (let i = 0; i < 5; i++) {
        if (i) { await lc(page).getByRole("button", {name: T(es).next, exact: true}).click(); await answer(page, es, tries[i][1], false); }
        await answer(page, es, tries[i][0], false);
        await lc(page).getByRole("button", {name: T(es).show, exact: true}).click();
      }
      await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(T(es).score(0));
      const box = await lc(page).locator(".zsa-labcheck-code").boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways with the code").toBe(true);
      await axe(page, width + " " + lang + " code");
      await finish(page);
    });
  }
}
