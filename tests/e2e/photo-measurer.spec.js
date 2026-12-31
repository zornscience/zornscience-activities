// Photo Measurer in the browser: both modes by tap, drag and keyboard, the student's own photo (large, turned by its
// EXIF tag, or not a photo at all), copy and downloads, layout at phone to laptop sizes, Spanish, embed and the back
// link. Where things are in the sample photos comes from photos/truth.json (written by make_photos.py), not the page.
"use strict";
const {test, expect} = require("@playwright/test");
const T = require("../../photo-measurer/photos/truth.json");
const es = require("../../photo-measurer/data.js").copy.es;

const SIZE = {strips: [1200, 904], marker: [1400, 1050], copper: [1400, 850], drink: [1400, 850]};
let errors = [];
test.beforeEach(async ({page}) => {
  errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
});
test.afterEach(() => { expect(errors).toEqual([]); });

async function ready(page) { await expect(page.locator("#zsa-pm-loading")).toBeHidden(); }
async function open(page, query, size) {
  await page.setViewportSize(size || {width: 1366, height: 900});
  await page.goto("/photo-measurer/" + (query || ""));
  await ready(page);
}
// Photo pixels to page coordinates, when the whole photo is showing.
async function at(page, size, p) {
  await page.locator("#zsa-pm-view").scrollIntoViewIfNeeded();
  return page.evaluate(([w, h, x, y]) => {
    const v = document.querySelector("#zsa-pm-view"), r = v.getBoundingClientRect(), k = Math.min(v.clientWidth / w, v.clientHeight / h);
    return [r.left + (v.clientWidth - w * k) / 2 + x * k, r.top + (v.clientHeight - h * k) / 2 + y * k];
  }, [...size, ...p]);
}
async function tap(page, size, p) { const q = await at(page, size, p); await page.mouse.click(q[0], q[1]); }
async function drag(page, size, from, to) {
  const a = await at(page, size, from), b = await at(page, size, to);
  await page.mouse.move(a[0], a[1]); await page.mouse.down(); await page.mouse.move(b[0], b[1], {steps: 6}); await page.mouse.up();
}
const big = page => page.locator("#zsa-pm-side .zsa-pm-value strong").first();
const rows = page => page.locator("#zsa-pm-tablewrap tbody tr");
async function markInk(page) {
  await page.locator("#zsa-pm-photo-marker").click(); await ready(page);
  for (const p of [T.marker.start, T.marker.front]) await tap(page, SIZE.marker, p);
}

test("Rf mode opens on a real photo with one strip marked, and a new strip takes a start, a front and spots", async ({page}) => {
  await open(page);
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).first()).toContainText("0.54");
  await markInk(page);
  for (const s of T.marker.spots) {
    await tap(page, SIZE.marker, [s.x, s.y]);
    await expect.poll(async () => Math.abs(Number(await big(page).textContent()) - s.rf)).toBeLessThan(0.011);
    await expect(page.locator(".zsa-pm-bigname")).toContainText(s.color);
  }
  await expect(rows(page)).toHaveCount(4);
  await page.locator("#zsa-pm-answers").click();
  await expect(page.locator(".zsa-pm-answers")).toContainText("0.83, 0.56, 0.37, 0.14");
  // Going back to the first photo finds its marks as they were.
  await page.locator("#zsa-pm-photo-strips").click();
  await expect(rows(page)).toHaveCount(2);
});

test("a mark can be dragged, a drag undone, a spot removed and everything cleared and brought back", async ({page}) => {
  await open(page); await markInk(page);
  const s = T.marker.spots[1];
  await tap(page, SIZE.marker, [s.x, s.y + 60]);
  const before = await big(page).textContent();
  await drag(page, SIZE.marker, [s.x, s.y + 60], [s.x, s.y]);
  await expect(rows(page)).toHaveCount(1);
  await expect.poll(async () => Math.abs(Number(await big(page).textContent()) - s.rf)).toBeLessThan(0.011);
  await page.getByRole("button", {name: "Undo", exact: true}).click();
  await expect(big(page)).toHaveText(before);
  await page.getByRole("button", {name: "Remove spot"}).click();
  await expect(rows(page)).toHaveCount(0);
  await page.getByRole("button", {name: "Undo", exact: true}).click();
  await expect(rows(page)).toHaveCount(1);
  await page.getByRole("button", {name: "Clear", exact: true}).click();
  await expect(page.locator("#zsa-pm-say")).toHaveText("Tap the start line, right where the spot began.");
  await page.getByRole("button", {name: "Undo", exact: true}).click();
  await expect(rows(page)).toHaveCount(1);
  // A second tap on the start line is not taken as the solvent front.
  await page.getByRole("button", {name: "Clear", exact: true}).click();
  await tap(page, SIZE.marker, T.marker.start);
  await expect(page.locator("#zsa-pm-say")).toHaveText("Tap the solvent front, straight up from the start.");
});

test("the ruler gives centimeters, its length can be changed, and turning it off leaves Rf alone", async ({page}) => {
  await open(page);
  await expect(page.locator("#zsa-pm-tablewrap thead")).toContainText("Spot distance (cm)");
  const cells = async () => (await rows(page).first().locator("td, th").allTextContents());
  const one = await cells();
  await page.locator("#zsa-pm-length").fill("7");
  const half = await cells();
  expect(Number(half[3])).toBeCloseTo(Number(one[3]) / 2, 1); expect(half[5]).toBe(one[5]);
  await page.locator("#zsa-pm-useruler").uncheck();
  await expect(page.locator("#zsa-pm-tablewrap thead")).not.toContainText("cm");
  await expect(rows(page).first()).toContainText(one[5]);
});

for (const id of ["copper", "drink"]) {
  test("color mode: the " + id + " picture gives back its concentration within 6 percent, with every photo check passed", async ({page}) => {
    await open(page, "?mode=color");
    if (id === "drink") { await page.locator("#zsa-pm-photo-drink").click(); await ready(page); }
    for (const v of T[id].vials.slice(2)) await tap(page, SIZE[id], [v.x + 8, v.y]);
    await expect(page.locator("#zsa-pm-say")).toHaveText("All marked. Compare with the answer.");
    const x = Number(await big(page).textContent());
    expect(Math.abs(x - T[id].unknown) / T[id].unknown).toBeLessThan(0.06);
    await expect(page.locator(".zsa-pm-estimate")).toHaveText("An estimate from a photo, not an absorbance reading.");
    await expect(page.locator(".zsa-pm-checkitem--fix")).toHaveCount(0);
    if (id === "drink") await expect(page.locator(".zsa-pm-checks")).toContainText(/Light changes \d+% across the photo/);
    await page.locator("#zsa-pm-answers").click();
    await expect(page.locator(".zsa-pm-answers")).toContainText("X = " + T[id].unknown);
    // A wrong concentration bends the line, and the answer is held back.
    await page.locator("#zsa-pm-tablewrap input").nth(4).fill("0.01");
    await expect(page.locator(".zsa-pm-bigname")).toHaveText("No answer yet.");
    await expect(page.locator("#zsa-pm-tablewrap input").nth(4)).toBeFocused();
    await expect(page.locator(".zsa-pm-checkitem--fix").first()).toBeVisible();
  });
}

test("a circle on a reflection or half off the solution is named in the photo check", async ({page}) => {
  await open(page, "?mode=color");
  const v = T.copper.vials[2];
  await tap(page, SIZE.copper, [v.x - 54, v.y]);
  await expect(page.locator(".zsa-pm-checkitem--fix").first()).toContainText("An edge or a shadow is inside the circle: 0.2");
});

test("everything works from the keyboard, and focus stays on the mark being moved", async ({page}) => {
  await open(page); await page.locator("#zsa-pm-photo-marker").click(); await ready(page);
  const view = page.locator("#zsa-pm-view");
  await page.locator("#zsa-pm-photo-marker").focus();
  for (let i = 0; i < 4 && !(await view.evaluate(el => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(view).toBeFocused();
  for (let i = 0; i < 9; i++) await page.keyboard.press("Shift+ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-pm-live")).toContainText("Start line placed on strip 1.");
  for (let i = 0; i < 18; i++) await page.keyboard.press("Shift+ArrowUp");
  await page.keyboard.press("Enter");
  for (let i = 0; i < 9; i++) await page.keyboard.press("Shift+ArrowDown");
  await page.keyboard.press("Enter");
  await expect(big(page)).toHaveText("0.50");
  const spot = page.locator('[data-zsa-pm-handle^="p:"]');
  await spot.focus(); await page.keyboard.press("ArrowUp"); await page.keyboard.press("Shift+ArrowUp");
  await expect(spot).toBeFocused();
  await expect(big(page)).not.toHaveText("0.50");
  await expect(page.locator("#zsa-pm-live")).toContainText(/Spot 1, strip 1, Rf 0\.5\d/);
  await page.keyboard.press("Control+z");
  await expect(big(page)).toHaveText("0.50");
  await spot.focus(); await page.keyboard.press("Delete");
  await expect(rows(page)).toHaveCount(0); await expect(view).toBeFocused();
  await page.keyboard.press("+"); await expect(view).toHaveClass(/zsa-pm-view--zoomed/);
  await page.keyboard.press("-"); await expect(view).not.toHaveClass(/zsa-pm-view--zoomed/);
});

test("zooming in and dragging the photo keeps the marks on their spots", async ({page}) => {
  await open(page);
  const value = await rows(page).first().textContent();
  await page.getByRole("button", {name: "Zoom in"}).click(); await page.getByRole("button", {name: "Zoom in"}).click();
  const v = await page.locator("#zsa-pm-view").boundingBox();
  await page.mouse.move(v.x + 60, v.y + 60); await page.mouse.down(); await page.mouse.move(v.x + 200, v.y + 160, {steps: 5}); await page.mouse.up();
  await expect(rows(page)).toHaveCount(2); expect(await rows(page).first().textContent()).toBe(value);
  await page.getByRole("button", {name: "Show the whole photo"}).click();
  await expect(page.locator("#zsa-pm-view")).not.toHaveClass(/zoomed/);
});

// A picture made in the page: gray, with a red dot at (rx, ry) of its width and height.
function picture(page, w, h, rx, ry, type) {
  return page.evaluate(async ([w, h, rx, ry, type]) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); g.fillStyle = "#c8c8c8"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#d02020"; g.beginPath(); g.arc(w * rx, h * ry, Math.min(w, h) * 0.08, 0, 7); g.fill();
    const b = new Uint8Array(await (await new Promise(r => c.toBlob(r, type, 0.9))).arrayBuffer());
    let s = ""; for (let i = 0; i < b.length; i += 9000) s += String.fromCharCode(...b.subarray(i, i + 9000));
    return btoa(s);
  }, [w, h, rx, ry, type]).then(s => Buffer.from(s, "base64"));
}
// The same JPEG with an EXIF tag that says the phone was held upright (orientation 6: turn it a quarter to the right).
function turned(jpeg) {
  const exif = Buffer.from("ffe1002245786966000049492a0008000000010012010300010000000600000000000000", "hex");
  return Buffer.concat([jpeg.subarray(0, 2), exif, jpeg.subarray(2)]);
}
async function own(page, name, mimeType, buffer) { await page.locator("#zsa-pm-file").setInputFiles({name, mimeType, buffer}); }
async function dot(page, size, p) {
  // Marks the dot as a spot on a new strip and reads the color name.
  for (const q of [[p[0], Math.min(size[1] - 4, p[1] + size[1] * 0.2)], [p[0], Math.max(4, p[1] - size[1] * 0.2)], p]) await tap(page, size, q);
  await expect(page.locator(".zsa-pm-bigname")).toHaveText("Strip 1, spot 1 (red)");
  await expect(big(page)).toHaveText("0.50");
}

test("the student's own photo opens from the file picker: a PNG, a 48 megapixel JPEG and one turned by EXIF", async ({page}) => {
  test.setTimeout(90000);
  await open(page);
  await own(page, "a.png", "image/png", await picture(page, 900, 600, 0.3, 0.5, "image/png"));
  await expect(page.locator("#zsa-pm-photo-own-rf")).toHaveAttribute("aria-pressed", "true");
  await ready(page); await dot(page, [900, 600], [270, 300]);
  await own(page, "b.jpg", "image/jpeg", await picture(page, 8000, 6000, 0.7, 0.5, "image/jpeg"));
  await expect(rows(page)).toHaveCount(0, {timeout: 30000});
  await ready(page); await dot(page, [2400, 1800], [1680, 900]);
  // Stored on its side with the dot at (0.5, 0.25); turned a quarter to the right the dot is at (0.75, 0.5) of an upright photo.
  await own(page, "c.jpg", "image/jpeg", turned(await picture(page, 1200, 800, 0.5, 0.25, "image/jpeg")));
  await expect(rows(page)).toHaveCount(0);
  await ready(page); await dot(page, [800, 1200], [600, 600]);
});

test("a file that is not a photo is refused in words and leaves the photo on the stage alone", async ({page}) => {
  await open(page);
  await own(page, "notes.txt", "text/plain", Buffer.from("hello"));
  await expect(page.locator("#zsa-pm-error")).toHaveText("That file is not a photo.");
  await own(page, "IMG_1.HEIC", "image/heic", Buffer.from("not really"));
  await expect(page.locator("#zsa-pm-error")).toContainText("This browser can't open HEIC photos.");
  await own(page, "broken.jpg", "image/jpeg", Buffer.from("not really"));
  await expect(page.locator("#zsa-pm-error")).toContainText("Try a JPG or PNG.");
  await expect(rows(page)).toHaveCount(2); await expect(page.locator("#zsa-pm-photo-strips")).toHaveAttribute("aria-pressed", "true");
});

// The copper picture as a student's own photo. With black, the liquid at that place is painted black.
function vials(page, black) {
  return page.evaluate(async ([src, black]) => {
    const i = new Image(); i.src = src; await i.decode();
    const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight;
    const g = c.getContext("2d"); g.drawImage(i, 0, 0);
    if (black) { g.fillStyle = "#000"; g.fillRect(black[0] - 36, black[1] - 36, 72, 72); }
    return c.toDataURL("image/png").split(",")[1];
  }, ["photos/copper.webp", black || null]).then(s => Buffer.from(s, "base64"));
}
test("in the student's own photo, color mode asks for each kind and each concentration", async ({page}) => {
  await open(page, "?mode=color");
  await own(page, "vials.png", "image/png", await vials(page));
  await expect(page.locator("#zsa-pm-photo-own-color")).toHaveAttribute("aria-pressed", "true"); await ready(page);
  await expect(page.locator("#zsa-pm-say")).toHaveText("Tap the blank, the container with plain water.");
  expect(await page.locator("#zsa-pm-side .zsa-pm-chart").evaluate(el => el.outerHTML)).not.toContain("NaN");
  await tap(page, SIZE.copper, [T.copper.vials[0].x + 8, 480]);
  for (const v of T.copper.vials.slice(1, 6)) {
    await tap(page, SIZE.copper, [v.x + 8, 480]);
    await expect(page.locator("#zsa-pm-say")).toHaveText("Type the concentration of this known solution.");
    await page.locator("#zsa-pm-conc").fill(String(v.conc).replace(".", v.conc === 0.2 ? "," : "."));
  }
  await page.locator("#zsa-pm-kind-unknown").click();
  await tap(page, SIZE.copper, [T.copper.vials[6].x + 8, 480]);
  await expect(page.locator("#zsa-pm-say")).toHaveText("All marked. Read the photo check, then copy your data.");
  const x = Number(await big(page).textContent());
  expect(Math.abs(x - 0.34) / 0.34).toBeLessThan(0.08);
  await expect(page.locator("#zsa-pm-answers")).toHaveCount(0);
});

test("with two unknowns, one too dark for the camera gets no number and the other keeps its answer", async ({page}) => {
  await open(page, "?mode=color");
  const dark = [T.copper.vials[5].x + 8, 480];
  await own(page, "vials.png", "image/png", await vials(page, dark));
  await expect(page.locator("#zsa-pm-photo-own-color")).toHaveAttribute("aria-pressed", "true"); await ready(page);
  await tap(page, SIZE.copper, [T.copper.vials[0].x + 8, 480]);
  for (const v of T.copper.vials.slice(1, 5)) {
    await tap(page, SIZE.copper, [v.x + 8, 480]);
    await page.locator("#zsa-pm-conc").fill(String(v.conc));
  }
  await page.locator("#zsa-pm-kind-unknown").click();
  await tap(page, SIZE.copper, dark);
  await expect(page.locator("#zsa-pm-side .zsa-pm-how").first()).toHaveText("The unknown is too dark for the camera. Dilute it and take a new photo.");
  await expect(big(page)).toHaveCount(0);
  await page.locator("#zsa-pm-kind-unknown").click();
  await tap(page, SIZE.copper, [T.copper.vials[6].x + 8, 480]);
  await expect(page.locator("#zsa-pm-side .zsa-pm-value strong")).toHaveCount(1);
  expect(Math.abs(Number(await big(page).textContent()) - 0.34) / 0.34).toBeLessThan(0.1);
  await expect(page.locator("#zsa-pm-side .zsa-pm-how").first()).toContainText("is too dark for the camera. Dilute it and take a new photo.");
});

test("copy, CSV and the marked photo carry what the table shows", async ({page, context, browserName}) => {
  await open(page);
  await page.evaluate(() => { window.__copied = ""; Object.defineProperty(navigator, "clipboard", {configurable: true, value: {writeText: t => { window.__copied = t; return Promise.resolve(); }}}); });
  await page.locator("#zsa-pm-copy").click();
  await expect(page.locator("#zsa-pm-copied")).toContainText("Copied.");
  const text = await page.evaluate(() => window.__copied);
  expect(text.split("\n")[0]).toBe(["Strip", "Spot", "Color", "Spot distance (cm)", "Solvent distance (cm)", "Rf"].join("\t"));
  expect(text.split("\n")[1]).toMatch(/^B\t1\tblue\t\d\.\d\d\t\d\.\d\d\t0\.54$/);
  let [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", {name: "Download CSV"}).click()]);
  expect(file.suggestedFilename()).toBe("photo-measurements.csv");
  expect(require("fs").readFileSync(await file.path(), "utf8")).toContain("B,1,blue,");
  [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", {name: "Download marked photo"}).click()]);
  expect(file.suggestedFilename()).toBe("marked-photo.jpg");
  expect(require("fs").statSync(await file.path()).size).toBeGreaterThan(20000);
  await page.getByRole("button", {name: "Clear", exact: true}).click(); await page.locator("#zsa-pm-copy").click();
  await expect(page.locator("#zsa-pm-copied")).toContainText("There is nothing to copy yet.");
});

for (const lang of ["", "lang=es"]) for (const mode of ["", "mode=color"]) {
  test("no sideways scrolling and no small targets from phone to laptop: " + (mode || "rf") + " " + (lang || "en"), async ({page}) => {
    for (const size of [[320, 640], [390, 844], [844, 390], [768, 1024], [1024, 768], [1366, 650], [1440, 900]]) {
      await open(page, "?" + [mode, lang].filter(Boolean).join("&"), {width: size[0], height: size[1]});
      const found = await page.evaluate(() => {
        const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        const small = [...document.querySelectorAll(".zsa-pm button, .zsa-pm select, .zsa-pm input:not([type=checkbox]):not([type=file]), .zsa-pm-openlabel, .zsa-pm-check")]
          .filter(el => !el.classList.contains("zsa-pm-handle") && el.offsetParent && !el.closest("dialog"))
          .map(el => [el.getBoundingClientRect(), el.textContent || el.id]).filter(([r]) => r.height < 43.5 || r.width < 43.5).map(([r, t]) => t + " " + r.width + "x" + r.height);
        const view = document.querySelector("#zsa-pm-view").getBoundingClientRect();
        return {wide, small, view: [view.width, view.height]};
      });
      expect(found.wide, size.join("x")).toBeLessThanOrEqual(0);
      expect(found.small, size.join("x")).toEqual([]);
      // The photo fills the stage on the narrowest phone (280 of 320 pixels).
      expect(found.view[0], size.join("x")).toBeGreaterThanOrEqual(280); expect(found.view[1], size.join("x")).toBeGreaterThanOrEqual(190);
    }
  });
}

test("the marks follow the photo when only the stage changes width", async ({page}) => {
  await open(page, "", {width: 900, height: 900});
  await page.evaluate(() => { document.querySelector("main").style.setProperty("max-width", "600px"); });
  await expect.poll(() => page.evaluate(() => {
    const v = document.querySelector("#zsa-pm-view");
    return document.querySelector("#zsa-pm-marks").getAttribute("viewBox") === "0 0 " + v.clientWidth + " " + v.clientHeight;
  })).toBe(true);
});

test("Spanish: the page, the marks and the announcements are in Mexican Spanish, and changed marks are not lost by surprise", async ({page}) => {
  await open(page, "?lang=es");
  await expect(page.locator("h1")).toHaveText("Medidor de fotos");
  await expect(page.locator("#zsa-pm-back")).toHaveAttribute("href", /zornscience\.org\/es\//);
  await markInk(page);
  await tap(page, SIZE.marker, [T.marker.spots[1].x, T.marker.spots[1].y]);
  await expect(page.locator("#zsa-pm-live")).toContainText("Mancha 1 marcada. Rf = 0.5");
  await expect(page.locator(".zsa-pm-bigname")).toHaveText("Tira 1, mancha 1 (rosa)");
  const left = await page.locator("main").evaluate((el, english) => {
    const out = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { const t = walk.currentNode.textContent.trim(); if (english.includes(t)) out.push(t); }
    return out;
  }, Object.keys(es).filter(k => es[k] !== k && !/^\W*$/.test(k)));
  expect(left).toEqual([]);
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator(".zsa-language-dialog")).toBeVisible();
});

test("?from= sets the back link only for zornscience.org, and embed mode hides the page chrome", async ({page}) => {
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/labs/"));
  await expect(page.locator("#zsa-pm-back")).toHaveAttribute("href", "https://zornscience.org/labs/");
  await open(page, "?from=" + encodeURIComponent("https://example.com/"));
  await expect(page.locator("#zsa-pm-back")).toHaveAttribute("href", /3-9-separation/);
  await open(page, "?embed=1");
  await expect(page.locator("#zsa-pm-back")).toBeHidden(); await expect(page.locator("#zsa-pm-view")).toBeVisible();
});
