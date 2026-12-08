// Video Analysis Lab in the browser: calibrating with the ruler, marking a practice clip by pointer and by keyboard,
// the fits that come back (g and the rolling speed), undo, remove, clear, the copied data, Spanish, the back link,
// embedding and the student's own video. The ball positions come from clips/truth.json (written by make_clips.py),
// not from the page.
"use strict";
const {test, expect} = require("@playwright/test");
const data = require("../../video-analysis-lab/data.js");
const T = require("../../video-analysis-lab/clips/truth.json");
const es = data.copy.es;

async function open(page, query) {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.setViewportSize({width: 1366, height: 900});
  await page.goto("/video-analysis-lab/" + (query || ""));
  await page.waitForFunction(() => {
    const c = document.querySelector("#zsa-va-canvas");
    return c && c.getContext("2d").getImageData(c.width / 2, 2, 1, 1).data[3] === 255;
  });
  return errors;
}
// Frame pixels to page coordinates, through the marking layer's own transform.
function toScreen(page, x, y) {
  return page.evaluate(([x, y]) => {
    const s = document.querySelector("#zsa-va-overlay"), pt = s.createSVGPoint();
    pt.x = x; pt.y = y;
    const q = pt.matrixTransform(s.getScreenCTM());
    return [q.x, q.y];
  }, [x, y]);
}
async function dragHandle(page, key, to) {
  const box = await page.locator('[data-zsa-va-handle="' + key + '"] .zsa-va-dot, [data-zsa-va-handle="' + key + '"] .zsa-va-odot').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const s = await toScreen(page, to[0], to[1]);
  await page.mouse.move(s[0], s[1], {steps: 6});
  await page.mouse.up();
}
async function setFrame(page, f) {
  await page.evaluate(f => { const el = document.querySelector("#zsa-va-slider"); el.value = String(f); el.dispatchEvent(new Event("input")); }, f);
}
// The frames with the ball in the air (after release, before it touches the floor).
function airFrames(id) {
  const t = T[id];
  const from = id === "drop" ? Math.ceil(t.release * t.fps) + 1 : Math.ceil(t.leaveTable * t.fps);
  const to = id === "drop" ? Math.floor(t.impact * t.fps) : Math.floor(t.land * t.fps);
  const out = [];
  for (let f = from; f <= to; f++) out.push(f);
  return out;
}
async function markAll(page, id, step) {
  await page.locator("#zsa-va-advance").selectOption(String(step || 1));
  await page.locator("#zsa-va-stage").scrollIntoViewIfNeeded();
  const frames = airFrames(id).filter((f, i) => i % (step || 1) === 0);
  await setFrame(page, frames[0]);
  for (const f of frames) {
    await expect(page.locator("#zsa-va-slider")).toHaveValue(String(f));
    const s = await toScreen(page, T[id].truth[f][0], T[id].truth[f][1]);
    await page.mouse.click(s[0], s[1]);
  }
  return frames;
}

test("falling ball: line up the ruler, mark the fall, and the parabola fit gives g", async ({page}) => {
  const errors = await open(page);
  await expect(page.locator("#zsa-va-frame-read")).toHaveText("Frame 0 of 42, t = 0.000 s, not marked");
  // The ruler starts away from the meter stick, and the page says so once marks begin.
  await dragHandle(page, "a", T.drop.stick[0]);
  await dragHandle(page, "b", T.drop.stick[1]);
  await expect(page.locator("#zsa-va-scale-read")).toHaveText("Scale: 1 m = 220.0 pixels.");
  const frames = await markAll(page, "drop", 1);
  await expect(page.locator("#zsa-va-tbody tr")).toHaveCount(frames.length);
  await expect(page.locator("#zsa-va-warn")).toHaveText("");
  await expect(page.locator("#zsa-va-fitresult-y")).toContainText("Acceleration in y = 2A = −9.80 m/s².");
  await expect(page.locator("#zsa-va-fitresult-x")).toHaveText("Choose a fit to find a velocity or an acceleration.");
  // Time comes from the frame number at 60 frames per second.
  const first = page.locator("#zsa-va-tbody tr").first();
  await expect(first.locator("th")).toHaveText(String(frames[0]));
  await expect(first.locator("td").first()).toHaveText((frames[0] / 60).toFixed(3));
  expect(errors).toEqual([]);
});

test("ball rolling off a table: the straight line gives 1.40 m/s and the parabola gives g", async ({page}) => {
  await open(page);
  await page.getByLabel(/Ball rolling off a table/).check();
  await expect(page.locator("#zsa-va-frame-read")).toHaveText("Frame 0 of 37, t = 0.000 s, not marked");
  await dragHandle(page, "a", T.projectile.stick[0]);
  await dragHandle(page, "b", T.projectile.stick[1]);
  await markAll(page, "projectile", 2);
  await expect(page.locator("#zsa-va-fitresult-x")).toContainText("Slope = velocity in x: 1.400 m/s.");
  await expect(page.locator("#zsa-va-fitresult-y")).toContainText("2A = −9.80 m/s²");
  // Each clip keeps its own marks.
  await page.getByLabel(/Falling ball/).check();
  await expect(page.locator("#zsa-va-none")).toBeVisible();
  await page.getByLabel(/Ball rolling off a table/).check();
  await expect(page.locator("#zsa-va-tbody tr")).toHaveCount(13);
});

test("an uncalibrated ruler is flagged, and undo, remove and clear take marks away", async ({page}) => {
  await open(page);
  await setFrame(page, 10);
  const s = await toScreen(page, T.drop.truth[10][0], T.drop.truth[10][1]);
  await page.mouse.click(s[0], s[1]);
  await expect(page.locator("#zsa-va-warn")).toHaveText("The ruler has not been moved yet. Line it up with the meter stick, or your distances will be wrong.");
  await expect(page.locator("#zsa-va-slider")).toHaveValue("12");
  await expect(page.locator("#zsa-va-live")).toContainText("Marked frame 10");
  const s2 = await toScreen(page, T.drop.truth[12][0], T.drop.truth[12][1]);
  await page.mouse.click(s2[0], s2[1]);
  await expect(page.locator("#zsa-va-tbody tr")).toHaveCount(2);
  await page.getByRole("button", {name: "Undo last mark"}).click();
  await expect(page.locator("#zsa-va-tbody tr")).toHaveCount(1);
  await expect(page.locator("#zsa-va-slider")).toHaveValue("12");
  await page.getByRole("button", {name: "Remove the mark on frame 10"}).click();
  await expect(page.locator("#zsa-va-none")).toBeVisible();
  await page.mouse.click(s2[0], s2[1]);
  await page.getByRole("button", {name: "Clear all marks"}).click();
  await expect(page.locator("#zsa-va-none")).toBeVisible();
  await expect(page.locator("#zsa-va-live")).toHaveText("All marks cleared.");
});

test("keyboard: move the ruler and origin with arrows, mark with the crosshair, change frames with Page Down", async ({page}) => {
  await open(page);
  const end = page.locator('[data-zsa-va-handle="a"]');
  await end.focus();
  await expect(end).toHaveAttribute("aria-label", "Ruler end 1, at 150, 300 pixels. Move it with the arrow keys.");
  await page.keyboard.press("Shift+ArrowLeft");
  await page.keyboard.press("ArrowUp");
  await expect(end).toHaveAttribute("aria-label", "Ruler end 1, at 140, 299 pixels. Move it with the arrow keys.");
  const overlay = page.locator("#zsa-va-overlay");
  await overlay.focus();
  await page.keyboard.press("PageDown");
  await expect(page.locator("#zsa-va-slider")).toHaveValue("1");
  await page.keyboard.press("Shift+ArrowRight");
  await expect(page.locator("#zsa-va-live")).toHaveText("Crosshair at 160, 200 pixels.");
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-va-tbody tr")).toHaveCount(1);
  await expect(page.locator("#zsa-va-tbody th")).toHaveText("1");
  await expect(page.locator("#zsa-va-slider")).toHaveValue("3");
});

test("Copy data gives tab-separated rows a spreadsheet reads as numbers", async ({page, context}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await page.getByRole("button", {name: "Copy data"}).click();
  await expect(page.locator("#zsa-va-copy-status")).toHaveText("Mark the ball first. There is no data to copy yet.");
  await dragHandle(page, "a", T.drop.stick[0]);
  await dragHandle(page, "b", T.drop.stick[1]);
  await markAll(page, "drop", 5);
  await page.getByRole("button", {name: "Copy data"}).click();
  await expect(page.locator("#zsa-va-copy-status")).toHaveText("Data copied. Paste it into your worksheet or a spreadsheet.");
  const text = await page.evaluate(() => navigator.clipboard.readText());
  const lines = text.trim().split("\n");
  expect(lines[0]).toBe("Frame\tt (s)\tx (m)\ty (m)");
  expect(lines[1]).toMatch(/^7\t0\.1167\t0\.\d{3}\t1\.\d{3}$/);
  expect(text).not.toMatch(/−/);
});

test("Spanish: the page, the fits and the live words are in Mexican Spanish, and the back link goes to the /es/ lesson", async ({page}) => {
  await open(page, "?lang=es");
  await expect(page).toHaveTitle("Laboratorio de análisis de video | ZornScience");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("#zsa-va-back")).toHaveAttribute("href", "https://zornscience.org/es/science/physics/unit-1-linear-motion/kinematic-equations/");
  await expect(page.locator("#zsa-va-frame-read")).toHaveText("Cuadro 0 de 42, t = 0.000 s, sin marcar");
  await dragHandle(page, "a", T.drop.stick[0]);
  await dragHandle(page, "b", T.drop.stick[1]);
  await markAll(page, "drop", 3);
  await expect(page.locator("#zsa-va-fitresult-y")).toContainText("Aceleración en y = 2A = ");
  await expect(page.locator("#zsa-va-scale-read")).toHaveText("Escala: 1 m = 220.0 píxeles.");
  await expect(page.locator("#zsa-va-fps option").first()).toHaveText("24 cuadros por segundo");
  // Every visible text node that has an English key in data.js was translated.
  const leftovers = await page.locator("main").evaluate((main, keys) => {
    const out = [], walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent.trim();
      if (text && keys.includes(text) && !walker.currentNode.parentElement.closest("[hidden], dialog, noscript")) out.push(text);
    }
    return out;
  }, Object.keys(es).filter(k => es[k] !== k));
  expect(leftovers).toEqual([]);
});

test("?from= sets the back link only for zornscience.org, and embed mode hides the page chrome", async ({page}) => {
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/physics/unit-3-2d-dynamics/horizontal-projectiles/"));
  await expect(page.locator("#zsa-va-back")).toHaveAttribute("href", "https://zornscience.org/science/physics/unit-3-2d-dynamics/horizontal-projectiles/");
  await open(page, "?from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-va-back")).toHaveAttribute("href", "https://zornscience.org/science/physics/unit-1-linear-motion/kinematic-equations/");
  await open(page, "?embed=1");
  await expect(page.locator("#zsa-va-back")).toBeHidden();
});

test("your own video: a WebM opened from the device steps frame by frame at the chosen frame rate and slow motion", async ({page}) => {
  await open(page);
  await page.getByLabel(/Your own video/).check();
  await expect(page.locator("#zsa-va-empty")).toBeVisible();
  // A one-second test video made in the page with MediaRecorder (a moving square), so no file ships with the tests.
  const bytes = await page.evaluate(async () => {
    const c = document.createElement("canvas"); c.width = 320; c.height = 240;
    const g = c.getContext("2d"), stream = c.captureStream(30), rec = new MediaRecorder(stream, {mimeType: "video/webm"});
    const parts = [];
    rec.ondataavailable = e => parts.push(e.data);
    rec.start();
    const t0 = performance.now();
    await new Promise(done => {
      (function frame() {
        const k = (performance.now() - t0) / 1000;
        g.fillStyle = "#fff"; g.fillRect(0, 0, 320, 240); g.fillStyle = "#c00"; g.fillRect(20 + k * 200, 100, 30, 30);
        if (k < 1.2) requestAnimationFrame(frame); else done();
      }());
    });
    rec.stop();
    await new Promise(done => { rec.onstop = done; });
    return Array.from(new Uint8Array(await new Blob(parts).arrayBuffer()));
  });
  await page.locator("#zsa-va-file").setInputFiles({name: "my-drop.webm", mimeType: "video/webm", buffer: Buffer.from(bytes)});
  await expect(page.locator("#zsa-va-empty")).toBeHidden();
  await expect(page.locator("#zsa-va-live")).toContainText("Your video is ready:");
  await page.locator("#zsa-va-slow").selectOption("4");
  await setFrame(page, 6);
  await expect(page.locator("#zsa-va-frame-read")).toContainText("Frame 6 of");
  // 6 frames at 30 per second, 4 times slower: 0.050 s of real time.
  await expect(page.locator("#zsa-va-frame-read")).toContainText("t = 0.050 s");
  const s = await toScreen(page, 160, 120);
  await page.mouse.click(s[0], s[1]);
  await expect(page.locator("#zsa-va-tbody tr")).toHaveCount(1);
});
