// Offline use, in a real browser at Chromebook size (1366 x 768). Each test serves the site exactly as published
// (tools/build-site.js, so sw.js carries its bundle table) from its own server, opens a page online once, waits
// until its bundle is stored, then shuts that server down and turns the browser offline, so anything not stored
// fails. Offline, nothing may fail and every response must come from the service worker. (Elsewhere the browser
// tests serve the repository, whose sw.js has no table and no fetch listener, so it never touches a request.) Covered: the Lab check completion code in English and Spanish and the teacher checker,
// the language switch, and every published page in both languages.
"use strict";
var fs = require("node:fs");
var os = require("node:os");
var path = require("node:path");
var {test, expect} = require("./fixtures");
var site = require("../../tools/build-site.js");
var offline = require("../../tools/build-offline.js");
var locales = require("../../shared/zsa-locales.js");
var {serve} = require("../support/server.js");
var codes = require("../../shared/zsa-codes.js");

var table = offline.bundles();
var dir, server, origin;
test.use({serviceWorkers: "allow", viewport: {width: 1366, height: 768}});
test.beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "zsa-offline-"));
  site.build(path.join(dir, "site"));
});
// Each test gets its own server (and so its own origin, with nothing stored yet).
test.beforeEach(async () => {
  server = await serve(path.join(dir, "site"), 0);
  origin = "http://127.0.0.1:" + server.address().port + "/";
});
function stop() {
  if (!server || !server.listening) return Promise.resolve();
  server.closeAllConnections();
  return new Promise((resolve) => server.close(resolve));
}
test.afterEach(stop);
test.afterAll(() => { if (dir) fs.rmSync(dir, {recursive: true, force: true}); });

// Waits until these bundles are whole in this browser's caches (each ends with its marker entry).
// Waits until these bundles (and always shared and home, which every visit stores) are whole in this browser's
// caches, and the worker is active: until then a navigation is not answered from the cache.
async function stored(page, names) {
  var caches = Array.from(new Set(["shared", "home"].concat(names))).map((n) => "zsa-offline-" + n + "-" + table[n].hash);
  await expect.poll(() => page.evaluate((list) => Promise.all(list.map((name) => caches.has(name).then((has) =>
    has && caches.open(name).then((c) => c.match(new URL("zsa-offline-complete", location.origin + "/"))).then(Boolean)
  ))).then((all) => all.every(Boolean) && !!navigator.serviceWorker.controller && navigator.serviceWorker.controller.state === "activated"), caches),
  {timeout: 30000}).toBe(true);
}
// Opens a page online and waits until it works offline.
async function prepare(page, address, bundle) {
  await page.goto(origin + address);
  await stored(page, ["shared", bundle]);
}
// Shuts the server down and turns the browser offline, then records anything that failed or did not come from the
// worker, on every page of the test.
async function goOffline(page) {
  var misses = [];
  function watch(p) {
    // A request the page itself abandons (ERR_ABORTED, as when a retired address redirects) is not an offline failure.
    p.on("requestfailed", (r) => { if ((r.failure() || {}).errorText !== "net::ERR_ABORTED") misses.push("failed: " + r.url() + " " + (r.failure() || {}).errorText); });
    p.on("response", (r) => { if (r.url().indexOf(origin) === 0 && !r.fromServiceWorker()) misses.push("from the network: " + r.url()); });
  }
  page.context().pages().forEach(watch);
  page.context().on("page", watch);
  await stop();
  await page.context().setOffline(true);
  return misses;
}

function check(page) { return page.locator("#zsa-pl-check"); }
async function answer(page, labels, checkWord, nextWord) {
  for (var i = 0; i < labels.length; i++) {
    var opts = typeof labels[i] === "string" ? {name: labels[i], exact: true} : {name: labels[i]};
    await check(page).getByRole("radio", opts).check();
    await check(page).getByRole("button", {name: checkWord, exact: true}).click();
    if (i < labels.length - 1) await check(page).getByRole("button", {name: nextWord, exact: true}).click();
  }
}

test("offline Lab check: the Pendulum Lab gives a valid completion code in English and Spanish, and the teacher checker reads it offline", async ({page, problems}) => {
  void problems;
  await prepare(page, "pendulum-lab/?check=1", "pendulum-lab");
  await stored(page, ["home"]);
  var teacher = await page.context().newPage();
  await teacher.goto(origin + "check/");
  await stored(teacher, ["check"]);
  var misses = await goOffline(page);

  // English.
  await page.goto(origin + "pendulum-lab/?check=1");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await answer(page, ["2.378 s", /^The model period stays 1\.808 s, and the total energy grows/, "3.495 s", "About 5.0% longer", "2.032 m/s"], "Check", "Next");
  await expect(check(page).getByText("5 of 5 right on the first try.", {exact: true})).toBeVisible();
  var code = await check(page).getByRole("textbox", {name: "Completion code"}).inputValue();
  expect(code).toMatch(/^PLC-/);
  var decoded = codes.decode(code, codes.dayNumber(new Date()));
  expect(decoded.status).toBe("valid"); expect(decoded.stats.map((s) => s.correct)).toEqual([1, 1, 1, 1, 1]);
  await check(page).getByRole("button", {name: "Copy code", exact: true}).click();
  await expect(check(page).locator(".zsa-labcheck-code-status")).toHaveText(/^(Code copied\.|The code is selected\.)/);

  // Spanish, from the same stored files.
  await page.goto(origin + "pendulum-lab/?check=1&lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(check(page).locator("summary")).toContainText("Pregunta 1 de 5");
  await answer(page, ["2.378 s", /^El periodo del modelo se mantiene en 1\.808 s, y la energía total aumenta/, "3.495 s", "Aproximadamente 5.0% más largo", "2.032 m/s"], "Comprobar", "Siguiente");
  await expect(check(page).getByText("5 de 5 correctas al primer intento.", {exact: true})).toBeVisible();
  var codeEs = await check(page).getByRole("textbox", {name: "Código de finalización"}).inputValue();
  expect(codes.decode(codeEs, codes.dayNumber(new Date())).status).toBe("valid");

  // The installed app starts on the landing page (both manifests): it launches offline from a lab-only visit.
  for (var start of ["", "?lang=es"]) {
    await page.goto(origin + start);
    await expect(page.locator("html")).toHaveAttribute("lang", start ? "es-MX" : "en");
    await expect(page.locator("h1").first()).toBeVisible();
  }

  // The teacher checker, offline, reads both codes.
  await teacher.reload();
  await teacher.locator("#zsa-chk-input").fill(code + "\n" + codeEs);
  await teacher.locator("#zsa-chk-check").click();
  await expect(teacher.locator("#zsa-chk-body")).toContainText("The Simple Pendulum (Lab check)");
  await expect(teacher.locator("#zsa-chk-body")).toContainText("5 of 5 right on the first try.");
  await teacher.close();
  expect(misses).toEqual([]);
});

// A page that loaded fine online but whose offline copy failed to save says so, with Try again, and says "Ready
// offline" only once its bundle and shared are stored whole. Only the worker's background download fails here: the page
// itself loads normally.
test("offline status: a failed background save says so with Try again, and Ready offline shows only once the page is stored", async ({page, problems}) => {
  void problems;
  // One of its files changes on the server after the table was made (as mid-deploy): the page still runs, but the
  // worker's copy does not match this version, so nothing of the lab is stored.
  var failing = path.join(dir, "site", Object.keys(table["gas-lab"].files).filter((f) => /\.js$/.test(f))[0]);
  var original = fs.readFileSync(failing);
  var status = page.getByRole("status").filter({hasText: "This page could not be saved for offline use."});
  fs.writeFileSync(failing, Buffer.concat([original, Buffer.from("\n// changed on the server\n")]));
  try {
    await page.goto(origin + "gas-lab/");
    await expect(status).toBeVisible({timeout: 30000});
    await expect(page.getByText(/^Ready offline/)).toHaveCount(0);
    expect(await page.evaluate(() => caches.keys())).not.toContain("zsa-offline-gas-lab-" + table["gas-lab"].hash);
  } finally { fs.writeFileSync(failing, original); }
  await status.getByRole("button", {name: "Try again"}).click();
  await expect(page.getByRole("status").filter({hasText: "Ready offline: this page opens without internet on this device."})).toBeVisible({timeout: 30000});
  await stored(page, ["gas-lab"]);
  // The line follows the page language, and works offline.
  var misses = await goOffline(page);
  await page.goto(origin + "gas-lab/?lang=es");
  await expect(page.getByRole("status").filter({hasText: "Lista sin conexión: esta página se abre sin internet en este dispositivo."})).toBeVisible();
  expect(misses).toEqual([]);
});

test("offline language switch: EN and ES links on a stored lab and on the landing page", async ({page, problems}) => {
  void problems;
  await prepare(page, "hookes-law-lab/", "hookes-law-lab");
  await page.goto(origin);
  await stored(page, ["home"]);
  var misses = await goOffline(page);
  await page.goto(origin + "hookes-law-lab/");
  await page.locator(".zsa-languages").getByRole("link", {name: "ES"}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("h1")).not.toHaveText("Hooke’s Law & Harmonic Motion");
  await page.locator(".zsa-languages").getByRole("link", {name: "EN"}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.goto(origin + "?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("main")).toContainText("Actividades de práctica");
  await page.goto(origin);
  await expect(page.locator("main")).toContainText("Practice Activities");
  // The manifest link follows the language showing.
  expect(await page.locator('link[rel="manifest"]').evaluate((l) => l.href)).toBe(origin + "manifest.json");
  await page.goto(origin + "?lang=es");
  await expect.poll(() => page.locator('link[rel="manifest"]').evaluate((l) => l.href)).toBe(origin + "manifest-es.json");
  expect(misses).toEqual([]);
});

test("a lab never opened online fails offline as it would without the worker, and the stored ones keep working", async ({page}) => {
  await prepare(page, "pendulum-lab/", "pendulum-lab");
  var misses = await goOffline(page);
  var failed = await page.goto(origin + "titration-lab/").then(() => false, () => true);
  expect(failed).toBe(true);
  expect(misses.length).toBeGreaterThan(0);
  misses.length = 0;
  page = await page.context().newPage();
  await page.goto(origin + "pendulum-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("h1")).toBeVisible();
  expect(misses).toEqual([]);
});

// Every published page, in English and (where it has Spanish) in Spanish. The two retired addresses only redirect to
// another activity: the first visit leaves before the worker starts, so it stores only the activity it lands on, and
// the second visit (now through the worker) stores the retired address too.
var REDIRECTS = {"act-science/index.html": "act", "ionic-formula-builder/index.html": "ionic-reactions"};
offline.pages().forEach((file) => {
  var address = file.replace(/index\.html$/, ""), bundle = offline.bundleOf(file);
  var slug = address.replace(/\/$/, "");
  var spanish = file === "index.html" || (!REDIRECTS[file] && slug !== "check" && locales.status(slug) === "es");
  test("offline: " + (address || "the landing page") + " opens in English" + (spanish ? " and Spanish" : ""), async ({page, problems}) => {
    void problems;
    await page.goto(origin + address);
    if (REDIRECTS[file]) {
      await expect(page).toHaveURL(new RegExp("/" + REDIRECTS[file] + "/"));
      await stored(page, ["shared", REDIRECTS[file]]);
      await page.goto(origin + address);
      await expect(page).toHaveURL(new RegExp("/" + REDIRECTS[file] + "/"));
    }
    await stored(page, REDIRECTS[file] ? ["shared", bundle, REDIRECTS[file]] : ["shared", bundle]);
    var misses = await goOffline(page);
    await page.goto(origin + address);
    await page.waitForLoadState("load");
    if (REDIRECTS[file]) await expect(page).toHaveURL(new RegExp("/" + REDIRECTS[file] + "/"));
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    if (spanish) {
      await page.goto(origin + address + "?lang=es");
      await page.waitForLoadState("load");
      await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
      await expect(page.locator("h1").first()).toBeVisible();
    }
    expect(misses).toEqual([]);
  });
});
