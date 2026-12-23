"use strict";
// Labels and symbols in lab drawings: quantity symbols keep their case (pH, x, v), labels do not cover each other or
// the picture, and particle pictures do not overlap. English and Spanish.
const {test, expect} = require("@playwright/test");

const set = (page, id, value) => page.locator("#" + id).evaluate((el, v) => {
  el.value = v;
  el.dispatchEvent(new Event("input", {bubbles: true}));
  el.dispatchEvent(new Event("change", {bubbles: true}));
}, String(value));
const overlap = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
const boxes = locator => locator.evaluateAll(list => list.map(el => {
  const r = el.getBoundingClientRect();
  return {text: el.textContent, left: r.left, right: r.right, top: r.top, bottom: r.bottom};
}));

for (const lang of ["en", "es"]) {
  test("titration and projectile readings write pH, x and v as symbols: " + lang, async ({page}) => {
    await page.goto("/titration-lab/?lang=" + lang);
    await expect(page.locator("#zsa-ti-ph-item dt")).toHaveText("pH");
    await expect(page.locator("#zsa-ti-ph-item dt")).toHaveCSS("text-transform", "none");
    await page.goto("/projectile-lab/?lang=" + lang);
    for (const dt of await page.locator(".zsa-pj-readouts dt").all()) await expect(dt).toHaveCSS("text-transform", "none");
  });

  test("series plating: the power supply name fits between its terminals: " + lang, async ({page}) => {
    await page.goto("/series-plating-lab/?lang=" + lang);
    const name = (await boxes(page.locator(".zsa-sp-scene text").filter({hasText: /DC power supply|Fuente de poder/})))[0];
    const [plus] = await boxes(page.locator('.zsa-sp-scene circle[cx="204"]')), [minus] = await boxes(page.locator('.zsa-sp-scene circle[cx="436"]'));
    expect(name.left).toBeGreaterThan(plus.right);
    expect(name.right).toBeLessThan(minus.left);
  });
}

test("inclined plane: no two force labels cover each other and none leaves the drawing", async ({page}) => {
  await page.goto("/inclined-plane/");
  for (const [angle, mass] of [[0, 1.5], [0, 0.25], [10, 1.5], [20, 0.5], [20, 1.5]]) {
    await set(page, "angle", angle);
    await set(page, "mass", mass);
    const labels = await boxes(page.locator("#vectors text")), [scene] = await boxes(page.locator("#apparatus"));
    expect(labels.length).toBeGreaterThanOrEqual(3);
    labels.forEach((a, i) => {
      expect(a.bottom, a.text).toBeLessThanOrEqual(scene.bottom);
      labels.slice(i + 1).forEach(b => {
        // Line boxes are taller than the letters, so only a real overprint counts: more than half a line.
        const deep = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > (a.bottom - a.top) / 2;
        expect(deep && overlap(a, b), `${angle}°, ${mass} kg: ${a.text} over ${b.text}`).toBe(false);
      });
    });
  }
});

test("Atwood machine: the arrow labels stay clear of the brass masses, at rest and moving", async ({page}) => {
  await page.goto("/atwood-machine/");
  await page.locator("#forces").check();
  await set(page, "m1", 300);
  await set(page, "m2", 150);
  const clear = async () => page.evaluate(() => {
    const box = el => el.getBoundingClientRect();
    const [left, right] = ["left-mass", "right-mass"].map(id => box(document.querySelector("#" + id + " ellipse:nth-of-type(2)")));
    return [...document.querySelectorAll("#vectors text")].filter(t => /^(T|mg)$/.test(t.textContent)).map(t => box(t)).every(r => r.right <= left.left + 1 || r.left >= right.right - 6);
  });
  expect(await clear()).toBe(true);
  await page.locator("#speed").selectOption("0.25");
  await page.getByRole("button", {name: "Release masses"}).click();
  await page.waitForTimeout(400);
  expect(await clear()).toBe(true);
});

test("free energy particle view: nothing overlaps, and the solid and liquid rest on the floor", async ({page}) => {
  await page.goto("/free-energy-lab/");
  const groups = await page.evaluate(() => {
    const chart = [...document.querySelectorAll("svg.zsa-fe-chart")].find(s => s.querySelectorAll('rect[height="130"]').length === 3);
    const dots = [...chart.querySelectorAll('circle[r="7"]')].map(c => [Number(c.getAttribute("cx")), Number(c.getAttribute("cy"))]);
    return [...chart.querySelectorAll('rect[height="130"]')].map(r => {
      const x = Number(r.getAttribute("x")), w = Number(r.getAttribute("width")), y = Number(r.getAttribute("y"));
      return dots.filter(d => d[0] > x && d[0] < x + w).map(d => [d[0], y + 130 - d[1]]);
    });
  });
  expect(groups.map(g => g.length)).toEqual([12, 12, 12]);
  const gap = g => Math.min(...g.flatMap((a, i) => g.slice(i + 1).map(b => Math.hypot(a[0] - b[0], a[1] - b[1]))));
  expect(gap(groups[0])).toBeGreaterThanOrEqual(14);
  expect(gap(groups[1])).toBeGreaterThanOrEqual(14);
  expect(gap(groups[2])).toBeGreaterThan(gap(groups[1]));
  for (const g of groups.slice(0, 2)) expect(Math.min(...g.map(d => d[1]))).toBeLessThan(12);
});

test("Spanish sine is written sen in the drawing and the formulas", async ({page}) => {
  for (const lab of ["inclined-plane", "snells-law-lab", "pendulum-lab"]) {
    await page.goto("/" + lab + "/?lang=es");
    if (lab === "inclined-plane") await expect(page.locator("#vectors")).toContainText("mg sen θ");
    expect(await page.evaluate(() => (document.body.textContent.match(/\bsin ?[(θ]/g) || []).length), lab).toBe(0);
  }
});

test("the time axis numbers match their positions in the calorimetry and equilibrium graphs", async ({page}) => {
  for (const [lab, y] of [["calorimetry-lab", 238], ["equilibrium-lab", 238]]) {
    await page.goto("/" + lab + "/");
    const ticks = await page.evaluate(y => {
      const text = [...document.querySelectorAll('svg text[y="' + y + '"][text-anchor="middle"]')].filter(t => t.getBoundingClientRect().width);
      const svg = text[0].ownerSVGElement;
      return text.filter(t => t.ownerSVGElement === svg).map(t => [Number(t.getAttribute("x")), Number(t.textContent)]);
    }, y);
    expect(ticks.length, lab).toBe(5);
    const [first, last] = [ticks[0], ticks[4]];
    for (const [x, value] of ticks) expect(value, lab).toBeCloseTo(first[1] + (last[1] - first[1]) * (x - first[0]) / (last[0] - first[0]), 1);
  }
});

test("gel lab: the electrode wire does not cross the lane labels", async ({page}) => {
  await page.goto("/gel-electrophoresis-lab/?seed=1234");
  const scene = page.locator("svg.zsa-ge-scene").first();
  await expect(scene).toBeVisible();
  const gaps = await scene.evaluate(svg => {
    const wire = Math.min(...[...svg.querySelectorAll('path[stroke-width="4"]')].map(p => p.getBBox().y));
    return [...svg.querySelectorAll("text.zsa-ge-svgsmall")].filter(t => /^[LABC]$/.test(t.textContent)).map(t => t.getBBox().y + t.getBBox().height * 0.2 - wire);
  });
  expect(gaps.length).toBe(4);
  for (const gap of gaps) expect(gap).toBeGreaterThan(2);
});
