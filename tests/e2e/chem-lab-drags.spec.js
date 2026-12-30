"use strict";
// The drag controls added to the redesigned chemistry labs (Flame Test, Chemical Bonding, Calorimetry, Solutions,
// Equilibrium Sandbox, Beer's Law, Initial Rates, Net Ionic): each drag does what the lab's own button does, with a
// mouse on every engine (this file also runs on WebKit, Safari's engine, in .github/workflows/webkit.yml). On Chromium
// a second group drives the same drags with real touch events, which is how a phone sends them.
const {test, expect} = require("@playwright/test");

const bodyText = page => page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
const center = async (page, selector) => {
  const box = await page.locator(selector).first().boundingBox();
  return {x: box.x + box.width / 2, y: box.y + box.height / 2};
};
const svgPoint = (page, selector, fx, fy) => page.evaluate(([s, x, y]) => {
  const r = document.querySelector(s).getBoundingClientRect();
  return {x: r.left + r.width * x, y: r.top + r.height * y};
}, [selector, fx, fy]);
// The left reagent bottle in the apparatus drawing (viewBox coordinates 233, 229), in screen pixels.
const bottlePoint = page => page.evaluate(() => {
  const svg = document.getElementById("apparatus"), p = svg.createSVGPoint();
  p.x = 233; p.y = 229;
  const s = p.matrixTransform(svg.getScreenCTM());
  return {x: s.x, y: s.y};
});
async function drag(page, a, b, hold) {
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  if (hold) await page.waitForTimeout(hold);
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, {steps: 5});
  await page.mouse.move(b.x, b.y, {steps: 8});
  await page.mouse.up();
}
async function touchDrag(page, a, b) {
  const cdp = await page.context().newCDPSession(page);
  const at = (p) => [{x: p.x, y: p.y, id: 1}];
  await cdp.send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: at(a)});
  for (let i = 1; i <= 10; i++) {
    await cdp.send("Input.dispatchTouchEvent", {type: "touchMove", touchPoints: at({x: a.x + (b.x - a.x) * i / 10, y: a.y + (b.y - a.y) * i / 10})});
    await page.waitForTimeout(16);
  }
  await cdp.send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
}
async function load(page, url) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  await page.goto(url);
  await page.waitForTimeout(500);
  return problems;
}
const url = lab => "/" + lab + "/";

test.describe("mouse drags", () => {
  test.use({viewport: {width: 1280, height: 900}});

  test("Net Ionic: dragging a bottle into the beaker mixes", async ({page}) => {
    const problems = await load(page, url("net-ionic-lab"));
    const from = await bottlePoint(page);
    await drag(page, from, await center(page, "#zsa-ni-drop"));
    await expect(page.locator("#phase")).not.toHaveText("Ready to mix");
    expect(problems).toEqual([]);
  });

  test("Initial Rates: dragging Run onto the flask runs the trial", async ({page}) => {
    const problems = await load(page, url("initial-rates-lab") + "?seed=7");
    for (const [key, step] of [["fits:both", "check-fits"]]) { await page.locator('[data-zsa-key="' + key + '"]').check(); await page.locator('[data-zsa-key="' + step + '"]').click(); }
    await page.locator('[data-zsa-key="plan:a2"]').check();
    await page.locator('[data-zsa-key="p1:40"]').check();
    await page.locator('[data-zsa-key="p2:20"]').check();
    await page.locator('[data-zsa-key="check-plan"]').click();
    await drag(page, await center(page, '[data-zsa-key="run1"]'), await center(page, ".zsa-ir-stage"));
    await expect(page.locator('[data-zsa-key="compare-title"]')).toBeVisible();
    expect(problems).toEqual([]);
  });

  test("Beer's Law: the knob turns and the blank button drags into the instrument", async ({page}) => {
    const problems = await load(page, url("beers-law-lab"));
    const before = await page.inputValue("#zsa-bl-wavelength");
    const knob = await svgPoint(page, "#zsa-bl-instrument", 48 / 360, 82 / 250);
    await drag(page, knob, {x: knob.x + 40, y: knob.y - 20});
    expect(await page.inputValue("#zsa-bl-wavelength")).not.toBe(before);
    await drag(page, await center(page, "#zsa-bl-zero"), await center(page, "#zsa-bl-instrument"));
    await expect(page.locator("#zsa-bl-zero")).toContainText(/again|otra vez/i);
    expect(problems).toEqual([]);
  });

  test("Equilibrium: the vessel end drags and Add drags onto the vessel", async ({page}) => {
    const problems = await load(page, url("equilibrium-lab"));
    const before = await page.inputValue("#volume");
    const end = await page.evaluate(() => {
      const s = document.getElementById("vessel"), r = s.getBoundingClientRect(), vb = s.viewBox.baseVal;
      const half = (220 + Number(document.getElementById("volume").value) * 30) / 2;
      return {x: r.left + r.width * (300 + half) / vb.width, y: r.top + r.height * 90 / vb.height};
    });
    await drag(page, end, {x: end.x - 30, y: end.y});
    expect(await page.inputValue("#volume")).not.toBe(before);
    const text = await bodyText(page);
    await page.locator("#add").scrollIntoViewIfNeeded();
    await drag(page, await center(page, "#add"), await center(page, "#vessel"));
    expect(await bodyText(page)).not.toBe(text);
    expect(problems).toEqual([]);
  });

  test("Solutions: dragging a step onto the balance does the step", async ({page}) => {
    const problems = await load(page, url("solutions-lab"));
    await page.locator("#tare").evaluate(el => el.scrollIntoView({block: "center"}));
    const text = await bodyText(page);
    await drag(page, await center(page, "#tare"), await center(page, "#balance"));
    expect(await bodyText(page)).not.toBe(text);
    expect(problems).toEqual([]);
  });

  test("Calorimetry: dragging the metal into the cup starts the step", async ({page}) => {
    const problems = await load(page, url("calorimetry-lab"));
    const text = await bodyText(page);
    const from = await page.evaluate(() => { const r = document.querySelector("#cal-apparatus .pickup").getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; });
    await drag(page, from, await svgPoint(page, "#cal-apparatus", 0.5, 0.6));
    expect(await bodyText(page)).not.toBe(text);
    expect(problems).toEqual([]);
  });

  test("Chemical Bonding: the light drags and the glowing equipment can be tapped", async ({page}) => {
    const problems = await load(page, url("chemical-bonding-lab"));
    const slider = page.locator("#equipment-control");
    const before = await slider.inputValue();
    const from = await svgPoint(page, "#apparatus", 0.5, 0.4);
    await drag(page, from, {x: from.x - 80, y: from.y});
    expect(await slider.inputValue()).not.toBe(before);
    await page.locator('[data-station="melting"]').click();
    const text = await bodyText(page);
    await page.locator("#apparatus").click({position: await page.evaluate(() => {
      const ring = document.getElementById("target-ring").getBoundingClientRect(), svg = document.getElementById("apparatus").getBoundingClientRect();
      return {x: ring.left + ring.width / 2 - svg.left, y: ring.top + ring.height / 2 - svg.top};
    })});
    expect(await bodyText(page)).not.toBe(text);
    expect(problems).toEqual([]);
  });

  test("Flame Test: dragging a bottle into the flame tests the sample", async ({page}) => {
    const problems = await load(page, url("flame-test-lab"));
    const text = await bodyText(page);
    await drag(page, await center(page, ".sample"), await center(page, "#dropzone"), 400);
    await page.waitForTimeout(400);
    expect(await bodyText(page)).not.toBe(text);
    expect(problems).toEqual([]);
  });
});

test.describe("touch drags (Chromium only)", () => {
  test.skip(({browserName}) => browserName !== "chromium", "real touch events need Chromium's CDP");
  test.use({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});

  test("Net Ionic: a finger drags a bottle into the beaker", async ({page}) => {
    await load(page, url("net-ionic-lab"));
    const from = await bottlePoint(page);
    await touchDrag(page, from, await center(page, "#zsa-ni-drop"));
    await expect(page.locator("#phase")).not.toHaveText("Ready to mix");
  });

  test("Initial Rates: a finger drags Run onto the flask", async ({page}) => {
    await load(page, url("initial-rates-lab") + "?seed=7");
    await page.locator('[data-zsa-key="fits:both"]').check();
    await page.locator('[data-zsa-key="check-fits"]').click();
    await page.locator('[data-zsa-key="plan:a2"]').check();
    await page.locator('[data-zsa-key="p1:40"]').check();
    await page.locator('[data-zsa-key="p2:20"]').check();
    await page.locator('[data-zsa-key="check-plan"]').click();
    await page.locator('[data-zsa-key="run1"]').scrollIntoViewIfNeeded();
    await touchDrag(page, await center(page, '[data-zsa-key="run1"]'), await center(page, ".zsa-ir-stage"));
    await expect(page.locator('[data-zsa-key="compare-title"]')).toBeVisible();
  });

  test("Beer's Law: a finger turns the knob", async ({page}) => {
    await load(page, url("beers-law-lab"));
    await page.locator("#zsa-bl-instrument").scrollIntoViewIfNeeded();
    const before = await page.inputValue("#zsa-bl-wavelength");
    const knob = await svgPoint(page, "#zsa-bl-instrument", 48 / 360, 82 / 250);
    await touchDrag(page, knob, {x: knob.x + 40, y: knob.y - 20});
    expect(await page.inputValue("#zsa-bl-wavelength")).not.toBe(before);
  });

  test("Equilibrium: dragging Add near the screen edge scrolls to the vessel", async ({page}) => {
    await load(page, url("equilibrium-lab"));
    await page.locator("#add").scrollIntoViewIfNeeded();
    const text = await bodyText(page);
    const cdp = await page.context().newCDPSession(page);
    const at = (x, y) => [{x, y, id: 1}];
    const a = await center(page, "#add");
    await cdp.send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: at(a.x, a.y)});
    for (let i = 1; i <= 8; i++) { await cdp.send("Input.dispatchTouchEvent", {type: "touchMove", touchPoints: at(a.x, a.y - i * 40)}); await page.waitForTimeout(16); }
    let landed = false;
    for (let i = 0; i < 120 && !landed; i++) {
      await cdp.send("Input.dispatchTouchEvent", {type: "touchMove", touchPoints: at(a.x, 40 + (i % 2))});
      await page.waitForTimeout(16);
      landed = await page.evaluate(() => { const r = document.getElementById("vessel").getBoundingClientRect(); return r.top > 150 && r.bottom < 600; });
    }
    expect(landed, "the page scrolled until the vessel was on screen").toBe(true);
    // The page keeps scrolling while the finger is near the edge. Move it to the middle of the screen, as a person would,
    // and measure the vessel only once the page has stopped, or a slow machine drops where the vessel used to be.
    await cdp.send("Input.dispatchTouchEvent", {type: "touchMove", touchPoints: at(a.x, 422)});
    await page.waitForFunction(() => new Promise(done => {
      const y = window.scrollY;
      requestAnimationFrame(() => requestAnimationFrame(() => done(window.scrollY === y)));
    }));
    const v = await center(page, "#vessel");
    for (let j = 0; j < 5; j++) { await cdp.send("Input.dispatchTouchEvent", {type: "touchMove", touchPoints: at(v.x + j, v.y)}); await page.waitForTimeout(16); }
    await cdp.send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
    await page.waitForTimeout(300);
    expect(await bodyText(page)).not.toBe(text);
  });
});

// The generic "drag the action button onto the equipment" drags added to the other virtual labs. For each lab: a drop on
// the equipment does the step, and a drag that is let go back over the button does nothing (the browser's own click
// after a drag is swallowed).
const generic = [
  ["titration-lab", "#zsa-ti-drop", "#zsa-ti-apparatus"],
  ["iodine-clock-lab", "#action", "#bench"],
  ["metals-lab", "#add-acid", "#apparatus", async page => { await page.locator("button", {hasText: "Reaction with HCl"}).first().click(); }],
  ["ph-buffer-lab", "#acid-small", ".zsa-pb-beakers", async page => { await page.click("#tab-stress"); }],
  ["kinetics-lab", "#zsa-kn-catalyst", "#zsa-kn-canvas", null, true],
  ["electrochemistry-lab", "#run", "#cell-scene"],
  ["gas-lab", "#zsa-gl-record", "#zsa-gl-canvas", null, true],
  ["liquid-properties-lab", ".zsa-lq-row .zsa-btn", ".zsa-lq-scene"],
  ["metals-reactivity-lab", ".zsa-mr-row .zsa-btn", ".zsa-mr-scene"],
  ["molar-volume-lab", ".zsa-mv-row .zsa-btn", ".zsa-mv-scene"],
  ["photoelectric-lab", ".zsa-pe-row .zsa-btn", ".zsa-pe-scene"],
  ["series-plating-lab", ".zsa-sp-row .zsa-btn", ".zsa-sp-scene"],
  ["stoichiometry-yield-lab", ".zsa-sy-row .zsa-btn", ".zsa-sy-scene"],
  ["water-safe-lab", ".zsa-ws-row .zsa-btn", ".zsa-ws-scene"],
  ["crucible-oxide-lab", ".zsa-cox-row .zsa-btn", ".zsa-cox-scene"],
  ["gas-discharge-lab", ".zsa-gd-row .zsa-btn", ".zsa-gd-scene"],
  ["freezing-point-lab", ".zsa-fpd-row .zsa-btn", ".zsa-fpd-apparatus"],
  ["equilibrium-k-lab", "#run", ".zsa-ek-bench-vessel"],
  ["mixture-sorting-lab", ".zsa-msl-testrow .zsa-btn", "#zsa-msl-picture", async page => { await page.locator(".zsa-msl-pick").first().click(); }]
];
const snapshot = page => page.evaluate(() => document.body.innerText.replace(/\s+/g, " ") + "|" + document.querySelectorAll("svg *").length);
// A live simulation (Gas Lab, Kinetics) changes on its own, so its "released back over the button" check is skipped.
for (const [lab, from, to, setup, live] of generic) {
  test(lab + ": drag the action button onto the equipment", async ({page}) => {
    const problems = await load(page, url(lab));
    if (setup) { await setup(page); await page.waitForTimeout(300); }
    const button = page.locator(from).first();
    await button.evaluate(e => e.scrollIntoView({block: "center"}));
    const a = await center(page, from);
    const before = await snapshot(page);
    // Released back over the button: nothing happens.
    await drag(page, a, {x: a.x + 30, y: a.y}, 0);
    await page.waitForTimeout(400);
    await page.mouse.move(a.x + 30, a.y);
    if (!live) expect(await snapshot(page)).toBe(before);
    // Dropped on the equipment: the step happens.
    // The page may scroll the equipment into view as the drag starts, so find it again once the drag is under way.
    await button.evaluate(e => e.scrollIntoView({block: "center"}));
    const a2 = await center(page, from);
    await page.mouse.move(a2.x, a2.y);
    await page.mouse.down();
    await page.mouse.move(a2.x + 20, a2.y + 20, {steps: 4});
    await page.waitForTimeout(900);
    const b = await center(page, to);
    await page.mouse.move(b.x, Math.min(Math.max(b.y, 10), 780), {steps: 8});
    await page.mouse.up();
    await page.waitForTimeout(600);
    expect(await snapshot(page)).not.toBe(before);
    expect(problems).toEqual([]);
  });
}

// A second finger must not steer or end a drag that another pointer started: while the mouse holds the button, a move and an
// up from another pointer id over the equipment neither raise the drag ghost nor do the step.
// (Titration, Metals Lab and Stoichiometry Yield have their own tests for this, because their buttons also have object drags.)
const foreign = [...generic.filter(g => !["titration-lab", "metals-lab", "stoichiometry-yield-lab"].includes(g[0])),
  ["ion-ratio-lab", ".zsa-ir-atombtn--metal", ".zsa-ir-atombtn--nonmetal"],
  ["solutions-lab", "#tare", "#balance"],
  ["initial-rates-lab?seed=7", '[data-zsa-key="run1"]', ".zsa-ir-stage", async page => {
    await page.locator('[data-zsa-key="fits:both"]').check(); await page.locator('[data-zsa-key="check-fits"]').click();
    await page.locator('[data-zsa-key="plan:a2"]').check(); await page.locator('[data-zsa-key="p1:40"]').check(); await page.locator('[data-zsa-key="p2:20"]').check();
    await page.locator('[data-zsa-key="check-plan"]').click();
  }],
  ["net-ionic-lab", "#mix", "#zsa-ni-drop"]];
const GHOST = '[class$="dd-ghost"], .zsa-ir-ghost, .zsa-ni-ghost, .zsa-sl-ghost';
for (const [lab, from, to, setup] of foreign) {
  test(lab + ": another pointer cannot steer the drag", async ({page}) => {
    const problems = await load(page, "/" + lab.replace(/\?|$/, "/$&"));
    if (setup) { await setup(page); await page.waitForTimeout(300); }
    await page.locator(from).first().evaluate(e => e.scrollIntoView({block: "center"}));
    const a = await center(page, from);
    const b = await center(page, to);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    const seen = await page.evaluate(([x, y]) => {
      const fire = (type) => document.dispatchEvent(new PointerEvent(type, {pointerId: 77, pointerType: "touch", clientX: x, clientY: y, bubbles: true}));
      fire("pointermove"); fire("pointermove");
      const n = document.querySelectorAll('[class$="dd-ghost"], .zsa-ir-ghost, .zsa-ni-ghost, .zsa-sl-ghost').length;
      fire("pointerup");
      return n;
    }, [b.x, b.y]);
    expect(seen, "no ghost from another pointer").toBe(0);
    // The mouse's own drag still works afterwards.
    await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, {steps: 5});
    await page.mouse.move(b.x, Math.min(Math.max(b.y, 10), 780), {steps: 8});
    expect(await page.locator(GHOST).count(), "the real pointer still drags").toBe(1);
    await page.mouse.up();
    expect(problems).toEqual([]);
  });
}

// When most of the equipment is off screen as the drag starts, the page scrolls it into view (shared/zsa-dragdrop.js).
const reveal = [["gas-discharge-lab", ".zsa-gd-row .zsa-btn", ".zsa-gd-scene"], ["water-safe-lab", ".zsa-ws-row .zsa-btn", ".zsa-ws-scene"]];
for (const [lab, from, to] of reveal) {
  test(lab + ": the equipment scrolls into view when a drag starts", async ({page}) => {
    await page.setViewportSize({width: 1366, height: 480});
    const problems = await load(page, "/" + lab + "/");
    await page.locator(from).first().evaluate(e => e.scrollIntoView({block: "center"}));
    const share = () => page.locator(to).first().evaluate(e => {
      const r = e.getBoundingClientRect();
      return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height;
    });
    const a = await center(page, from);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(a.x + 20, a.y + 20, {steps: 4});
    await expect.poll(share, {timeout: 4000}).toBeGreaterThanOrEqual(0.5);
    await page.mouse.up();
    expect(problems).toEqual([]);
  });
}

// Free Energy Lab: dragging the thermometer sets the chamber temperature, the same as the slider.
test("free-energy-lab: drag the thermometer to set the temperature", async ({page}) => {
  const problems = await load(page, url("free-energy-lab"));
  const temp = () => page.locator("#phase-temperature").inputValue().then(Number);
  const start = await temp();
  const a = await center(page, ".zsa-fe-knob");
  const box = await page.locator("#phase-chamber").boundingBox();
  await drag(page, a, {x: a.x, y: box.y + box.height * 0.1}, 0);
  await page.waitForTimeout(300);
  const hot = await temp();
  expect(hot).toBeGreaterThan(start + 40);
  const b = await center(page, ".zsa-fe-knob");
  await drag(page, b, {x: b.x, y: box.y + box.height * 0.8}, 0);
  await page.waitForTimeout(300);
  expect(await temp()).toBeLessThan(hot - 40);
  expect(problems).toEqual([]);
});

test.describe("free-energy-lab: thermometer with a finger", () => {
  test.use({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});
  test("a touch drag on the thermometer sets the temperature and does not scroll the page", async ({page}) => {
    const problems = await load(page, url("free-energy-lab"));
    await page.locator("#phase-chamber").evaluate(e => e.scrollIntoView({block: "center"}));
    const start = Number(await page.locator("#phase-temperature").inputValue());
    const y0 = await page.evaluate(() => window.scrollY);
    const a = await center(page, ".zsa-fe-knob");
    const box = await page.locator("#phase-chamber").boundingBox();
    await touchDrag(page, a, {x: a.x, y: box.y + box.height * 0.1});
    await page.waitForTimeout(300);
    expect(Number(await page.locator("#phase-temperature").inputValue())).toBeGreaterThan(start + 40);
    expect(await page.evaluate(() => window.scrollY)).toBe(y0);
    expect(problems).toEqual([]);
  });
});
// Ion Ratio Lab: dragging a metal atom onto a nonmetal atom moves one electron, as tapping the two atoms in turn does.
test("ion-ratio-lab: drag a metal atom onto a nonmetal atom", async ({page}) => {
  const problems = await load(page, url("ion-ratio-lab"));
  const lost = () => page.locator('[data-zsa-key="lost"]').innerText();
  const a = await center(page, '[data-zsa-key="metal:0"]');
  // Released beside the atoms: nothing moves.
  await drag(page, a, {x: a.x + 12, y: a.y + 160}, 0);
  await page.waitForTimeout(300);
  expect(await lost()).toBe("0");
  const b = await center(page, '[data-zsa-key="nonmetal:0"]');
  await drag(page, a, b, 0);
  await page.waitForTimeout(300);
  expect(await lost()).toBe("1");
  expect(problems).toEqual([]);
});

// Mixture Sorting Lab: a drag that is under way keeps working when a standing mixture finishes and the bench is redrawn.
test("mixture-sorting-lab: a drag survives the bench being redrawn", async ({page}) => {
  const problems = await load(page, url("mixture-sorting-lab"));
  await page.locator(".zsa-msl-pick").first().click();
  await page.locator('[data-zsa-key="test:settles"]').click();
  const from = '[data-zsa-key="test:filter"]';
  const a = await center(page, from);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + 20, a.y + 20, {steps: 4});
  await page.evaluate(() => document.querySelector('[data-zsa-key="skip"]').click());
  await page.waitForTimeout(200);
  const b = await center(page, "#zsa-msl-picture");
  await page.mouse.move(b.x, b.y, {steps: 8});
  await page.mouse.up();
  await page.waitForTimeout(400);
  await expect(page.locator(from)).toHaveClass(/zsa-btn--primary/);
  expect(problems).toEqual([]);
});

// Reaction Energy Lab: dragging the ball along the curve sets the reaction progress, the same as the slider.
test("reaction-energy-lab: drag the ball along the energy curve", async ({page}) => {
  const problems = await load(page, url("reaction-energy-lab"));
  const progress = () => page.locator("#reaction-progress").inputValue().then(Number);
  await page.locator(".zsa-re-ball").scrollIntoViewIfNeeded();
  expect(await progress()).toBe(0);
  const a = await center(page, ".zsa-re-ball");
  const box = await page.locator(".zsa-re-bench-drawing").boundingBox();
  await drag(page, a, {x: box.x + box.width * 0.6, y: a.y}, 0);
  await page.waitForTimeout(300);
  const mid = await progress();
  expect(mid).toBeGreaterThan(30);
  expect(mid).toBeLessThan(90);
  const b = await center(page, ".zsa-re-ball");
  await drag(page, b, {x: box.x + box.width * 0.99, y: b.y}, 0);
  await page.waitForTimeout(300);
  expect(await progress()).toBeGreaterThan(mid);
  expect(problems).toEqual([]);
});

// Titration: drag the stopcock lever to turn it, and drag the flask side to side to swirl it.
test("titration-lab: turn the stopcock lever and swirl the flask by dragging", async ({page}) => {
  const problems = await load(page, url("titration-lab"));
  const pressed = id => page.locator('[data-flow="' + id + '"]').getAttribute("aria-pressed");
  // The bench sits under the setup on a short window: bring the lever and the flask into view first.
  await page.locator("#zsa-ti-apparatus").evaluate(e => e.scrollIntoView({block: "center"}));
  const v = await center(page, ".zsa-ti-grab-valve");
  await page.mouse.move(v.x, v.y);
  await page.mouse.down();
  await page.mouse.move(v.x, v.y + 40, {steps: 6});
  await page.mouse.up();
  expect(await pressed("fast")).toBe("true");
  await page.mouse.move(v.x, v.y);
  await page.mouse.down();
  await page.mouse.move(v.x + 40, v.y, {steps: 6});
  await page.mouse.up();
  expect(await pressed("closed")).toBe("true");
  // Dragging the flask swirls it only while the pointer is down.
  const f = await center(page, ".zsa-ti-grab-flask");
  await page.mouse.move(f.x, f.y);
  await page.mouse.down();
  await page.mouse.move(f.x + 30, f.y, {steps: 4});
  expect(await page.locator("#zsa-ti-swirl").getAttribute("aria-pressed")).toBe("true");
  await page.mouse.up();
  expect(await page.locator("#zsa-ti-swirl").getAttribute("aria-pressed")).toBe("false");
  expect(problems).toEqual([]);
});

test.describe("titration-lab: the lever with a finger", () => {
  test.use({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});
  test("a touch drag on the lever turns it and does not scroll the page", async ({page}) => {
    const problems = await load(page, url("titration-lab"));
    await page.locator(".zsa-ti-grab-valve").evaluate(e => e.scrollIntoView({block: "center"}));
    const y0 = await page.evaluate(() => window.scrollY);
    const v = await center(page, ".zsa-ti-grab-valve");
    await touchDrag(page, v, {x: v.x, y: v.y + 40});
    await page.waitForTimeout(200);
    expect(await page.locator('[data-flow="fast"]').getAttribute("aria-pressed")).toBe("true");
    expect(await page.evaluate(() => window.scrollY)).toBe(y0);
    expect(problems).toEqual([]);
  });
});

// Stoichiometry Yield Lab: drag the dish onto the glowing station to do the next step; a wrong station does nothing.
test("stoichiometry-yield-lab: drag the dish onto the glowing station", async ({page}) => {
  const problems = await load(page, url("stoichiometry-yield-lab"));
  const display = () => page.locator(".zsa-sy-display").innerText();
  const before = await display();
  await page.locator(".zsa-sy-scene").evaluate(e => e.scrollIntoView({block: "center"}));
  const a = await center(page, ".zsa-sy-dish-body");
  const wrong = await center(page, '.zsa-sy-station:not(.zsa-sy-station-next)');
  await drag(page, a, wrong, 0);
  await page.waitForTimeout(300);
  expect(await display()).toBe(before);
  const b = await center(page, ".zsa-sy-station-next");
  await drag(page, a, b, 0);
  await page.waitForTimeout(500);
  expect(await display()).not.toBe(before);
  expect(problems).toEqual([]);
});

// Metals Lab: the drawn equipment can be grabbed. Slide the lamp, pull the pestle down, lower the probes, lower the pipette.
test("metals-lab: grab the lamp, pestle, probes and pipette", async ({page}) => {
  const problems = await load(page, url("metals-lab"));
  const station = async name => { await page.locator('[data-station="' + name + '"]').click(); await page.locator("#apparatus").evaluate(e => e.scrollIntoView({block: "center"})); };
  await page.locator("#apparatus").evaluate(e => e.scrollIntoView({block: "center"}));
  // Lamp: sliding it moves the light slider.
  const a = await center(page, "#lamp");
  await drag(page, a, {x: a.x + 60, y: a.y}, 0);
  expect(Number(await page.locator("#light-angle").inputValue())).toBeGreaterThan(60);
  // Pestle: pulling it down presses the sample.
  await station("malleability");
  const p = await center(page, "#pestle");
  await drag(page, p, {x: p.x, y: p.y + 55}, 0);
  await expect(page.locator("#press")).toBeDisabled();
  // Probes: lowering them touches the solid; lifting them breaks the circuit.
  await station("conductivity");
  const q = await center(page, "#probe-left");
  await drag(page, q, {x: q.x, y: q.y + 50}, 0);
  await expect(page.locator("#contact")).toHaveText(/Lift/);
  const q2 = await center(page, "#probe-left");
  await drag(page, q2, {x: q2.x, y: q2.y - 50}, 0);
  await expect(page.locator("#contact")).toHaveText(/Touch/);
  // Pipette: lowering it adds the acid.
  await station("acid");
  const w = await center(page, "#pipette");
  await drag(page, w, {x: w.x, y: w.y + 65}, 0);
  await expect(page.locator("#add-acid")).toBeDisabled();
  expect(problems).toEqual([]);
});

// Metals Lab: after the five simulated minutes, carrying the tube to the waste beaker pours it out.
test("metals-lab: carry the tube to the waste beaker", async ({page}) => {
  test.setTimeout(90000);
  const problems = await load(page, url("metals-lab"));
  await page.locator('[data-station="acid"]').click();
  await page.locator("#add-acid").click();
  await expect(page.locator("#add-solid")).toBeEnabled();
  await page.locator("#add-solid").click();
  await expect(page.locator("#dispose")).toBeEnabled({timeout: 40000});
  await page.locator("#apparatus").evaluate(e => e.scrollIntoView({block: "center"}));
  const t = await center(page, "#tube");
  await drag(page, t, {x: t.x + 170, y: t.y}, 0);
  await expect(page.locator("#dispose")).toBeDisabled();
  expect(problems).toEqual([]);
});
