// ZornScience Tutor WordPress plugin (wordpress/zornscience-tutor/): the widget's real markup (printed by
// tests/php/tutor-markup.php) and chat.js on a stand-in page, with every tutor reply mocked, so no key or WordPress
// is needed. Checks the full screen dialog (name, modal, focus order, Escape, Close and Back return focus), focus ring
// contrast, requests (focus while one is pending, localized status, delayed success, rate limit, server error, offline
// and retry, the draft kept; from 1.8.2 a deadline on requests that never settle and a Cancel button, checked by
// moving the page clock), a language on each message (switching before, during and after a reply, old stored
// history, reload), the transcript's name and keyboard scrolling, visible language names, and axe-core in both
// languages, and read aloud (from 1.9.7 only voices on the device, never a remote voice). Selects by role, label and text. From 1.8.0 the chat sits behind an age screen: openTutor keeps a valid
// pass in the browser unless a test asks for the screen (age: null), and the age screen tests are at the end.
"use strict";
var fs = require("fs");
var path = require("path");
var {execFileSync} = require("child_process");
var {test, expect} = require("./fixtures");

var ROOT = path.join(__dirname, "..", "..");
var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
var PORT = Number(process.env.ZSA_PORT || 4173);
var ORIGIN = "http://127.0.0.1:" + PORT;
var MARKUP = execFileSync("php", [path.join(ROOT, "tests", "php", "tutor-markup.php"), ORIGIN], {encoding: "utf8"});
// The same widget as [zornscience_tutor lang="es"] prints it, for the Spanish tutor page.
var MARKUP_ES = execFileSync("php", [path.join(ROOT, "tests", "php", "tutor-markup.php"), ORIGIN, "es"], {encoding: "utf8"});
// The widget with "Require age screen" turned off in Settings.
var MARKUP_NOGATE = execFileSync("php", [path.join(ROOT, "tests", "php", "tutor-markup.php"), ORIGIN, "-", "nogate"], {encoding: "utf8"});

function pageHtml(markup) {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tutor | ZornScience</title>' +
    '<link rel="stylesheet" href="/wordpress/zornscience-tutor/assets/chat.css"><style>body{margin:0;font-family:sans-serif;background:#fff;color:#14213d}header,footer,main{padding:12px 16px}nav a,footer a{margin-right:16px;color:#0b3d91}</style></head><body>' +
    '<header><nav aria-label="Main"><a href="/">Home</a><a href="/science/">Science</a><a href="/es/students/">Estudiantes</a></nav></header>' +
    '<main id="main"><h1>Tutor</h1><p>Ask the tutor a question.</p>' + (markup || MARKUP) + '<p><a href="/after/">After the tutor</a></p></main>' +
    '<footer><a href="/privacy/">Privacy</a><a href="/contact/">Contact</a></footer>' +
    '<script src="/wordpress/zornscience-tutor/assets/chat.js"></script></body></html>';
}

var seeds = 0;
var REPLIES = {
  en: "Start with the mole ratio. See [the lesson](" + ORIGIN + "/science/chemistry/) for a worked example.",
  es: "Empieza con la razón molar. Mira [la lección](" + ORIGIN + "/es/science/chemistry/) para ver un ejemplo."
};
// The default tutor: answers in the language the page asked for.
async function reply(route, body) {
  await route.fulfill({status: 200, contentType: "application/json", body: JSON.stringify({reply: REPLIES[body.lang] || REPLIES.en, sig: "test"})});
}
function json(status, data) {
  return async (route) => { await route.fulfill({status: status, contentType: "application/json", body: JSON.stringify(data)}); };
}
// A reply held until the test lets it go.
function gate() {
  var release, promise = new Promise((r) => { release = r; });
  return {promise: promise, release: release};
}

// A pass shaped like the server's ("1.<expiry>.<random>.<signature>"). The browser only reads its expiry; the
// signature is checked on the server (tests/php/tutor-age-test.php).
var passes = 0;
function pass(secondsLeft) {
  return "1." + (Math.floor(Date.now() / 1000) + (secondsLeft === undefined ? 86400 : secondsLeft)) + "." + (++passes).toString(16).padStart(16, "0") + "." + "ab".repeat(32);
}
// The stand-in age endpoint: a pass for 13 to 17 and 18 or older, none otherwise.
async function ageReply(route, body) {
  var open = body.answer === "13-17" || body.answer === "18-plus";
  await route.fulfill({status: 200, contentType: "application/json", body: JSON.stringify(open ? {chat: true, token: pass(), expires: 0} : {chat: false})});
}

// Opens the stand-in page. opts: handler(route, body, n), lang (stored choice), history (sessionStorage, first load only),
// age (what the browser has kept from the age screen, first load only: a pass by default, null for nothing),
// ageHandler(route, body, n). calls.age lists what the age endpoint was sent.
async function openTutor(page, opts) {
  opts = opts || {};
  var calls = [];
  calls.age = [];
  await page.route(ORIGIN + "/tutor/", (r) => r.fulfill({status: 200, contentType: "text/html; charset=utf-8", body: pageHtml(opts.markup || (opts.es ? MARKUP_ES : MARKUP))}));
  await page.route("**/wp-json/zst/v1/chat", async (route) => {
    var body = route.request().postDataJSON();
    calls.push(body);
    await (opts.handler || reply)(route, body, calls.length);
  });
  await page.route("**/wp-json/zst/v1/age", async (route) => {
    var body = route.request().postDataJSON();
    calls.age.push(body);
    await (opts.ageHandler || ageReply)(route, body, calls.age.length);
  });
  await page.addInitScript((o) => {
    try {
      // Seeds the stored choices once per call of openTutor, so a reload keeps whatever the page saved since.
      if (sessionStorage.getItem(o.mark)) return;
      sessionStorage.setItem(o.mark, "1");
      if (o.lang) localStorage.setItem("zst_lang_v1", o.lang);
      if (o.history) sessionStorage.setItem("zst_chat_v1", JSON.stringify(o.history));
      if (o.age) localStorage.setItem("zst_age_v1", JSON.stringify(o.age));
    } catch (e) { /* no storage */ }
  }, {lang: opts.lang === null ? null : (opts.lang || "en"), history: opts.history || null, mark: "seed" + (++seeds),
    age: opts.age === null ? null : (opts.age || {t: pass()})});
  await page.goto(ORIGIN + "/tutor/");
  await expect(page.getByRole("heading", {level: 1, name: "Tutor"})).toBeVisible();
  return calls;
}
function T(lang) {
  return lang === "es" ?
    {fs: "Pantalla completa", exitFs: "Salir de pantalla completa", dialog: "Tutor de ZornScience, pantalla completa", log: "Conversación con el tutor", send: "Enviar", sending: /^Enviando tu pregunta/, question: "Tu pregunta", privacy: "Lee el aviso de privacidad."} :
    {fs: "Full screen", exitFs: "Exit full screen", dialog: "ZornScience tutor, full screen", log: "Conversation with the tutor", send: "Send", sending: /^Sending your question/, question: "Your question", privacy: "Read the privacy policy."};
}
function input(page, lang) { return page.getByRole("textbox", {name: T(lang || "en").question}); }
function widget(page) { return page.locator("[data-zst-chat]"); }
function bubbleWith(page, text) { return page.locator(".zst-bubble").filter({hasText: text}); }
async function ask(page, text, lang) {
  await input(page, lang).fill(text);
  await input(page, lang).press("Enter");
}
async function audit(page, label) {
  await page.evaluate(AXE);
  var r = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(r.violations.map((v) => label + ": " + v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
}
// True when the focused element is inside the widget.
// The browser itself logs a failed request (a 429, a 500, a dropped connection) as a console error; the mocked failures
// are the point of those tests, so those lines are not counted. Anything else still fails the test.
function expectedFailures(problems) {
  for (var i = problems.length - 1; i >= 0; i--) if (/Failed to load resource/.test(problems[i])) problems.splice(i, 1);
}
function focusInside(page) { return page.evaluate(() => !!document.activeElement && !!document.activeElement.closest("[data-zst-chat]")); }

for (var lang of ["en", "es"]) {
  (function (lang) {
    var t = T(lang);
    test("full screen (" + lang + "): a named modal dialog, the page behind it out of the Tab order, and Escape, Close and Back give focus back to the opener", async ({page, problems}) => {
      void problems;
      await openTutor(page, {lang: lang});
      var opener = page.getByRole("button", {name: t.fs});
      await opener.click();
      var dialog = page.getByRole("dialog", {name: t.dialog});
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAttribute("aria-modal", "true");
      // The page behind it cannot be reached: Tab and Shift+Tab stay inside, for more stops than the dialog has.
      for (var i = 0; i < 30; i++) { await page.keyboard.press("Tab"); expect(await focusInside(page), "Tab " + i).toBe(true); }
      for (var j = 0; j < 30; j++) { await page.keyboard.press("Shift+Tab"); expect(await focusInside(page), "Shift+Tab " + j).toBe(true); }
      expect(await page.locator("footer a, nav a, main > p a").evaluateAll((els) => els.filter((e) => !e.closest("[inert]")).length)).toBe(0);
      // Escape.
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(opener).toBeFocused();
      // The Exit button (the same control, now named for what it does).
      await opener.click();
      await expect(page.getByRole("dialog", {name: t.dialog})).toBeVisible();
      await page.getByRole("button", {name: t.exitFs}).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(opener).toBeFocused();
      // The browser's Back button leaves the page where it is and closes the dialog.
      await opener.click();
      await expect(page.getByRole("dialog", {name: t.dialog})).toBeVisible();
      await page.goBack();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      expect(page.url()).toBe(ORIGIN + "/tutor/");
      await expect(opener).toBeFocused();
      expect(await page.locator("[inert]").count()).toBe(0);
    });
  }(lang));
}

test("focus indicators: every control's ring is at least 3:1 against the surface around it", async ({page, problems}) => {
  void problems;
  for (var lang of ["en", "es"]) {
    await page.goto("about:blank");
    await openTutor(page, {lang: lang});
    // One reply so the transcript has a link; the chips go away with the first question.
    var rings = [];
    var count = await page.locator("[data-zst-chat] button:visible, [data-zst-chat] textarea:visible, [data-zst-chat] a:visible, [data-zst-chat] [tabindex='0']:visible").count();
    await page.locator("[data-zst-chat]").getByRole("button").first().focus();
    for (var i = 0; i < count + 2; i++) {
      rings.push(await page.evaluate(() => {
        function rgb(s) { var m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; var p = m[1].split(/[ ,\/]+/).map(Number); return {r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1}; }
        function surfaces(el) {
          for (var n = el.parentElement; n; n = n.parentElement) {
            var cs = getComputedStyle(n), c = rgb(cs.backgroundColor);
            var gradient = (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(rgb);
            if (gradient.length) return gradient;
            if (c && c.a > 0.99) return [c];
          }
          return [{r: 255, g: 255, b: 255, a: 1}];
        }
        var el = document.activeElement, cs = getComputedStyle(el);
        var visible = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
        var color = visible ? rgb(cs.outlineColor) : rgb(cs.borderTopColor);
        return {name: (el.getAttribute("aria-label") || el.textContent || el.id || el.tagName).trim().slice(0, 30), tag: el.tagName, ring: visible ? "outline" : "border", color: color, offset: parseFloat(cs.outlineOffset) || 0, surfaces: surfaces(el), own: rgb(cs.backgroundColor), inside: !!el.closest("[data-zst-chat]")};
      }));
      await page.keyboard.press("Tab");
    }
    function lum(c) { var f = [c.r, c.g, c.b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; }
    function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    var seen = rings.filter((r) => r.inside);
    expect(seen.length, lang).toBeGreaterThan(6);
    for (var r of seen) {
      for (var s of r.surfaces) expect(contrast(r.color, s), lang + " " + r.tag + " " + r.name + " ring against its surface").toBeGreaterThanOrEqual(3);
      if (r.offset <= 0 && r.own && r.own.a > 0.99 && r.ring === "outline") expect(contrast(r.color, r.own), lang + " " + r.name + " ring against the control").toBeGreaterThanOrEqual(3);
    }
  }
});

for (var lang of ["en", "es"]) {
  (function (lang) {
    var t = T(lang);
    test("requests (" + lang + "): focus stays put while one is pending, a localized status, delayed success, and completion never takes focus from where the student went", async ({page, problems}) => {
      void problems;
      var g = gate();
      await openTutor(page, {lang: lang, handler: async (route, body) => { await g.promise; await reply(route, body); }});
      await ask(page, "What is a mole?", lang);
      // Pending: focus is still in the box, which accepts no new question; a status says what is happening.
      await expect(input(page, lang)).toBeFocused();
      await expect(page.getByRole("status").filter({hasText: t.sending})).toBeVisible();
      await expect(page.locator(".zst-typing")).toBeVisible();
      await page.keyboard.press("Enter");
      await expect(input(page, lang)).toBeFocused();
      // The student goes on to the page: the reply must not pull focus back.
      await page.locator("footer a").last().focus();
      g.release();
      await expect(bubbleWith(page, REPLIES[lang].slice(0, 20))).toBeVisible();
      await expect(page.locator("footer a").last()).toBeFocused();
      await expect(page.getByRole("status").filter({hasText: t.sending})).toHaveCount(0);
      // The same through the Send button with the mouse: focus stays on it while it waits.
      var g2 = gate();
      await page.unroute("**/wp-json/zst/v1/chat");
      await page.route("**/wp-json/zst/v1/chat", async (route, ) => { await g2.promise; await reply(route, route.request().postDataJSON()); });
      await input(page, lang).fill("And a molecule?");
      await page.getByRole("button", {name: t.send}).click();
      await expect(page.getByRole("button", {name: t.send})).toBeFocused();
      g2.release();
      await expect(page.locator(".zst-bubble").filter({hasText: REPLIES[lang].slice(0, 20)})).toHaveCount(2);
      // Focus was on Send when the reply came, so it moves to the box for the next question.
      await expect(input(page, lang)).toBeFocused();
    });
  }(lang));
}

for (var lang of ["en", "es"]) {
  (function (lang) {
  test("requests (" + lang + "): a rate limit, a server error and a lost connection keep the draft and say so; the retry works", async ({page, problems}) => {
    var n = 0, t = T(lang);
    await openTutor(page, {lang: lang, handler: async (route, body) => {
      n++;
      if (n === 1) await json(429, {error: lang === "es" ? "Has hecho muchas preguntas. Espera un poco." : "That is a lot of questions. Please wait a bit.", limited: true})(route);
      else if (n === 2) await json(500, {error: lang === "es" ? "El tutor no está disponible." : "The tutor is unavailable."})(route);
      else if (n === 3) await route.abort("internetdisconnected");
      else await reply(route, body);
    }});
    var draft = lang === "es" ? "¿Cuántos moles hay en 18 g de agua?" : "How many moles are in 18 g of water?";
    for (var expected of [lang === "es" ? "Has hecho muchas preguntas" : "That is a lot of questions", lang === "es" ? "El tutor no está disponible" : "The tutor is unavailable", lang === "es" ? "No me pude conectar" : "I couldn't connect"]) {
      if (!(await input(page, lang).inputValue())) await input(page, lang).fill(draft);
      await input(page, lang).press("Enter");
      await expect(page.locator(".zst-error .zst-bubble").last()).toContainText(expected);
      // The message is in the status too, and the question is still in the box, ready to send again.
      await expect(page.getByRole("status").filter({hasText: expected})).toBeVisible();
      await expect(input(page, lang)).toHaveValue(draft);
      await expect(input(page, lang)).toBeFocused();
      await expect(page.locator(".zst-user .zst-bubble")).toHaveCount(0);
    }
    await input(page, lang).press("Enter");
    await expect(bubbleWith(page, REPLIES[lang].slice(0, 20))).toBeVisible();
    await expect(input(page, lang)).toHaveValue("");
    await expect(page.locator(".zst-user .zst-bubble")).toHaveCount(1);
    await expect(page.getByRole("status").filter({hasText: t.sending})).toHaveCount(0);
    expectedFailures(problems);
  });
  }(lang));
}

// A small PNG for the photo button (the browser shrinks it and keeps it as a JPEG data URL).
var PHOTO = {name: "work.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGOQizqBFTEMLQkAGBlQATpZBa0AAAAASUVORK5CYII=", "base64")};
var STOPPED = {
  en: {timeout: "That took too long, so I stopped waiting. Please try again.", cancel: "Cancel", cancelled: "Stopped. You can send your question again."},
  es: {timeout: "Eso tardó demasiado, así que dejé de esperar. Inténtalo de nuevo.", cancel: "Cancelar", cancelled: "Detenido. Puedes enviar tu pregunta otra vez."}
};
async function attachPhoto(page, lang) {
  await page.locator("[data-zst-file]").setInputFiles(PHOTO);
  var thumb = page.getByRole("img", {name: lang === "es" ? "Foto lista para enviar" : "Photo ready to send"});
  await expect(thumb).toBeVisible();
  return thumb.getAttribute("src");
}

// A photo is decoded asynchronously. One that finishes after New chat must not come back and go out with the next question.
test("photo: a decode that finishes after New chat is dropped, and a newer selection wins over an older one", async ({page, problems}) => {
  void problems;
  // Hold every image decode until the test releases it, in the order the test chooses.
  await page.addInitScript(() => {
    var held = [];
    var real = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      configurable: true,
      get() { return real.get.call(this); },
      set(value) { if (window.__holdDecode) held.push(() => real.set.call(this, value)); else real.set.call(this, value); }
    });
    window.__held = () => held.length;
    window.__release = (i) => held.splice(i, 1)[0]();
  });
  var calls = await openTutor(page, {lang: "en", handler: async (route, body) => { await reply(route, body); }});
  await page.evaluate(() => { window.__holdDecode = true; });
  await page.locator("[data-zst-file]").setInputFiles(PHOTO);
  await expect.poll(() => page.evaluate(() => window.__held())).toBe(1);
  // New chat before the preview appeared, then the decode finishes.
  await page.getByRole("button", {name: "New chat"}).click();
  await page.evaluate(() => window.__release(0));
  await page.waitForTimeout(300);
  await expect(page.getByRole("img", {name: "Photo ready to send"})).toHaveCount(0);
  await ask(page, "What is a mole?", "en");
  await expect(bubbleWith(page, REPLIES.en.slice(0, 20))).toBeVisible();
  expect(calls[0].image || null).toBeNull();
  // Two selections finishing out of order: the second is the one attached.
  await page.locator("[data-zst-file]").setInputFiles(PHOTO);
  await page.locator("[data-zst-file]").setInputFiles(Object.assign({}, PHOTO, {name: "second.png"}));
  await expect.poll(() => page.evaluate(() => window.__held())).toBe(2);
  // A send while a photo is still being prepared says so and sends nothing.
  await input(page, "en").fill("Is this right?");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Your photo is still being prepared").first()).toBeVisible();
  expect(calls.length).toBe(1);
  await page.evaluate(() => window.__release(1));
  await expect(page.getByRole("img", {name: "Photo ready to send"})).toBeVisible();
  await page.evaluate(() => window.__release(0));
  await page.waitForTimeout(300);
  await expect(page.getByRole("img", {name: "Photo ready to send"})).toHaveCount(1);
});

// From 1.9.2 a photo being prepared shows in the preview ("Preparing photo…", in both languages) with a remove button,
// so the student can see it is on its way and take it back; removed, it does not come back when it finishes.
for (var plang of ["en", "es"]) {
  (function (lang) {
    test("photo (" + lang + "): one being prepared shows in the preview, and removing it then keeps it out", async ({page, problems}) => {
      void problems;
      await page.addInitScript(() => {
        var held = [];
        var real = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
        Object.defineProperty(HTMLImageElement.prototype, "src", {configurable: true, get() { return real.get.call(this); },
          set(value) { if (/^blob:/.test(value)) held.push(() => real.set.call(this, value)); else real.set.call(this, value); }});
        window.__held = () => held.length;
        window.__release = (i) => held[i]();
      });
      var calls = await openTutor(page, {lang: lang});
      var preview = page.locator("[data-zst-preview]");
      await page.locator("[data-zst-file]").setInputFiles(PHOTO);
      await expect(preview).toBeVisible();
      await expect(preview).toContainText(lang === "es" ? "Preparando la foto…" : "Preparing photo…");
      await preview.getByRole("button", {name: lang === "es" ? "Quitar foto" : "Remove photo"}).click();
      await expect(preview).toBeHidden();
      await page.evaluate(() => window.__release(0));
      await page.waitForTimeout(300);
      await expect(preview).toBeHidden();
      await ask(page, lang === "es" ? "¿Qué es un mol?" : "What is a mole?", lang);
      await expect(bubbleWith(page, REPLIES[lang].slice(0, 20))).toBeVisible();
      expect(calls[0].image || null).toBeNull();
    });
  }(plang));
}

// From 1.8.2 a question that gets no answer ends after 75 seconds (the server gives the model 60). Before, a request
// that never settled (a stalled network or proxy) left the box read-only for good. The page clock is moved on instead
// of waiting.
for (var lang of ["en", "es"]) {
  (function (lang) {
    var t = T(lang), s = STOPPED[lang];
    test("requests (" + lang + "): a question with no answer gives up after 75 seconds, the question and photo come back with a message, a late answer is ignored, and the retry works", async ({page, problems}) => {
      await page.clock.install();
      var held = gate(), late = gate();
      var calls = await openTutor(page, {lang: lang, handler: async (route, body, n) => {
        if (n === 1) {
          await held.promise;
          // The browser stopped waiting long ago; the answer that comes now must not show up.
          try { await reply(route, body); } catch (e) { /* the request was already ended */ }
          late.release();
          return;
        }
        await reply(route, body);
      }});
      var draft = lang === "es" ? "¿Cuántos moles hay en 18 g de agua?" : "How many moles are in 18 g of water?";
      var src = await attachPhoto(page, lang);
      await ask(page, draft, lang);
      await expect(page.getByRole("status").filter({hasText: t.sending})).toBeVisible();
      await expect(input(page, lang)).toHaveJSProperty("readOnly", true);
      await expect(page.locator("[data-zst-preview]")).toBeHidden();
      // A minute on (as long as the server gives the model): still waiting. The page clock also moves with real time,
      // so the checks keep a wide margin either side of the deadline.
      await page.clock.runFor(60 * 1000);
      await expect(input(page, lang)).toHaveJSProperty("readOnly", true);
      await expect(page.locator(".zst-typing")).toBeVisible();
      // Past 75 seconds: no longer busy, the question and the same photo are back, and the message is shown and announced.
      await page.clock.runFor(20 * 1000);
      await expect(page.locator(".zst-error .zst-bubble").last()).toHaveText(s.timeout);
      await expect(page.getByRole("status").filter({hasText: s.timeout})).toBeVisible();
      await expect(input(page, lang)).toHaveJSProperty("readOnly", false);
      await expect(input(page, lang)).toHaveValue(draft);
      await expect(input(page, lang)).toBeFocused();
      await expect(page.getByRole("img", {name: lang === "es" ? "Foto lista para enviar" : "Photo ready to send"})).toHaveAttribute("src", src);
      await expect(page.locator(".zst-typing")).toHaveCount(0);
      await expect(page.locator(".zst-user")).toHaveCount(0);
      await expect(page.getByRole("button", {name: t.send})).not.toHaveAttribute("aria-disabled", "true");
      await expect(page.getByRole("button", {name: s.cancel})).toBeHidden();
      expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem("zst_chat_v1") || "[]").length)).toBe(0);
      // The first answer finally arrives: nothing changes.
      held.release();
      await late.promise;
      await page.clock.runFor(1000);
      await expect(bubbleWith(page, REPLIES[lang].slice(0, 20))).toHaveCount(0);
      await expect(input(page, lang)).toHaveValue(draft);
      // The retry sends the same question with the photo and gets its answer.
      await input(page, lang).press("Enter");
      await expect(bubbleWith(page, REPLIES[lang].slice(0, 20))).toHaveCount(1);
      await expect(page.locator(".zst-user .zst-photo")).toHaveAttribute("src", src);
      await expect(input(page, lang)).toHaveValue("");
      await expect(page.locator("[data-zst-preview]")).toBeHidden();
      expect(calls.length).toBe(2);
      expect(calls[1].messages[calls[1].messages.length - 1].content).toBe(draft);
      expect(calls[1].image.media_type).toBe("image/jpeg");
      expect(calls[1].image.data).toBe(calls[0].image.data);
      void problems;
    });

    test("requests (" + lang + "): Cancel, shown only while a question is on its way, stops waiting and puts the question and photo back without adding to the conversation", async ({page, problems}) => {
      var held = gate();
      var calls = await openTutor(page, {lang: lang, handler: async (route, body, n) => {
        if (n === 1) { await held.promise; try { await reply(route, body); } catch (e) { /* ended by Cancel */ } return; }
        await reply(route, body);
      }});
      var cancel = page.getByRole("button", {name: s.cancel, exact: true});
      await expect(cancel).toBeHidden();
      var draft = lang === "es" ? "¿Qué es un mol?" : "What is a mole?";
      var src = await attachPhoto(page, lang);
      await ask(page, draft, lang);
      await expect(cancel).toBeVisible();
      await expect(cancel).toHaveAttribute("title", s.cancel);
      await audit(page, lang + " waiting, with Cancel");
      // A phone: Cancel is an icon with the same name, and nothing scrolls sideways.
      await page.setViewportSize({width: 320, height: 568});
      await expect(cancel).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      expect((await cancel.boundingBox()).height).toBeGreaterThanOrEqual(24);
      await page.setViewportSize({width: 1366, height: 657});
      // Keyboard: Tab from the question box reaches Cancel; Enter on it stops the wait.
      await expect(input(page, lang)).toBeFocused();
      for (var i = 0; i < 4 && !(await cancel.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
      await expect(cancel).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(cancel).toBeHidden();
      await expect(input(page, lang)).toBeFocused();
      await expect(input(page, lang)).toHaveJSProperty("readOnly", false);
      await expect(input(page, lang)).toHaveValue(draft);
      await expect(page.getByRole("img", {name: lang === "es" ? "Foto lista para enviar" : "Photo ready to send"})).toHaveAttribute("src", src);
      await expect(page.getByRole("status").filter({hasText: s.cancelled})).toBeVisible();
      // Nothing is added to the conversation: no question, no error, no waiting indicator.
      await expect(page.locator(".zst-user")).toHaveCount(0);
      await expect(page.locator(".zst-error")).toHaveCount(0);
      await expect(page.locator(".zst-typing")).toHaveCount(0);
      held.release();
      // The retry works and Cancel goes away when the answer arrives.
      await input(page, lang).press("Enter");
      await expect(bubbleWith(page, REPLIES[lang].slice(0, 20))).toHaveCount(1);
      await expect(page.locator(".zst-user .zst-photo")).toHaveAttribute("src", src);
      await expect(cancel).toBeHidden();
      expect(calls.length).toBe(2);
      expect(calls[1].messages.length).toBe(1);
      void problems;
    });
  }(lang));
}

test("requests: when an answer arrives while Cancel has focus, focus moves to the question box instead of the page", async ({page, problems}) => {
  void problems;
  var held = gate();
  await openTutor(page, {handler: async (route, body) => { await held.promise; await reply(route, body); }});
  await ask(page, "What is a mole?");
  var cancel = page.getByRole("button", {name: "Cancel", exact: true});
  await cancel.focus();
  held.release();
  await expect(bubbleWith(page, REPLIES.en.slice(0, 20))).toBeVisible();
  await expect(cancel).toBeHidden();
  await expect(input(page)).toBeFocused();
});

test("language on each message: an English reply stays English after Español, also when the switch comes while it is pending; reload keeps both", async ({page, problems}) => {
  void problems;
  var g = gate();
  await openTutor(page, {handler: async (route, body, n) => { if (n === 2) await g.promise; await reply(route, body); }});
  await ask(page, "What is a mole?");
  var first = bubbleWith(page, REPLIES.en.slice(0, 20));
  await expect(first).toBeVisible();
  await expect(first).toHaveAttribute("lang", "en");
  await page.getByRole("button", {name: "Español", exact: true}).click();
  await expect(widget(page)).toHaveAttribute("lang", "es");
  await expect(bubbleWith(page, REPLIES.en.slice(0, 20))).toHaveAttribute("lang", "en");
  await expect(bubbleWith(page, "What is a mole?")).toHaveAttribute("lang", "en");
  await expect(page.locator(".zst-bot .zst-bubble").first()).toHaveAttribute("lang", "es");
  // A question in Spanish, then the language is switched back while the reply is pending.
  await ask(page, "¿Qué es un mol?", "es");
  await expect(page.getByRole("status").filter({hasText: /^Enviando tu pregunta/})).toBeVisible();
  await page.getByRole("button", {name: "English", exact: true}).click();
  await expect(widget(page)).toHaveAttribute("lang", "en");
  // The request is still shown as pending, in English now, and the history has not changed.
  await expect(page.locator(".zst-typing")).toBeVisible();
  await expect(page.getByRole("status").filter({hasText: /^Sending your question/})).toBeVisible();
  await expect(bubbleWith(page, "¿Qué es un mol?")).toHaveAttribute("lang", "es");
  g.release();
  var second = bubbleWith(page, REPLIES.es.slice(0, 20));
  await expect(second).toBeVisible();
  await expect(second).toHaveAttribute("lang", "es");
  await expect(widget(page)).toHaveAttribute("lang", "en");
  // Reload: every message keeps its own language.
  await page.reload();
  await expect(widget(page)).toHaveAttribute("lang", "en");
  await expect(bubbleWith(page, REPLIES.en.slice(0, 20))).toHaveAttribute("lang", "en");
  await expect(bubbleWith(page, "What is a mole?")).toHaveAttribute("lang", "en");
  await expect(bubbleWith(page, "¿Qué es un mol?")).toHaveAttribute("lang", "es");
  await expect(bubbleWith(page, REPLIES.es.slice(0, 20))).toHaveAttribute("lang", "es");
  // What the server is sent is unchanged: roles, text and the reply's signature, and the page's language.
});

test("language on each message: a conversation stored before messages had a language is still readable, and each message gets its own", async ({page, problems}) => {
  void problems;
  var calls = await openTutor(page, {history: [
    {role: "user", content: "What is a mole?"},
    {role: "assistant", content: "A mole is 6.022 × 10^23 particles. Try the mass of one mole of water.", sig: "a"},
    {role: "user", content: "¿Y cuántos gramos tiene un mol de agua?"},
    {role: "assistant", content: "Un mol de agua tiene aproximadamente 18 gramos. ¿Cómo lo calculaste?", sig: "b"},
    {role: "user", content: "18 g", lang: "en"}
  ]});
  await expect(bubbleWith(page, "What is a mole?")).toHaveAttribute("lang", "en");
  await expect(bubbleWith(page, "A mole is 6.022")).toHaveAttribute("lang", "en");
  await expect(bubbleWith(page, "¿Y cuántos gramos")).toHaveAttribute("lang", "es");
  await expect(bubbleWith(page, "Un mol de agua tiene")).toHaveAttribute("lang", "es");
  await expect(page.locator(".zst-bubble").filter({hasText: /^18 g$/})).toHaveAttribute("lang", "en");
  await page.getByRole("button", {name: "Español", exact: true}).click();
  await expect(bubbleWith(page, "A mole is 6.022")).toHaveAttribute("lang", "en");
  await expect(bubbleWith(page, "Un mol de agua tiene")).toHaveAttribute("lang", "es");
  await ask(page, "Gracias", "es");
  await expect(bubbleWith(page, REPLIES.es.slice(0, 20))).toBeVisible();
  // The request carries the older messages as before (role, content, the reply's signature), and no new fields.
  expect(calls[0].lang).toBe("es");
  // The age pass the browser kept goes with the request.
  expect(calls[0].eligibility).toBe(await page.evaluate(() => JSON.parse(localStorage.getItem("zst_age_v1")).t));
  expect(calls[0].messages.length).toBe(6);
  expect(calls[0].messages.map((m) => Object.keys(m).sort().join())).toEqual(["content,role", "content,role,sig", "content,role", "content,role,sig", "content,role", "content,role"]);
  // The saved conversation now has a language on every message, so the next reload does not guess.
  var saved = await page.evaluate(() => JSON.parse(sessionStorage.getItem("zst_chat_v1")));
  expect(saved.map((m) => m.lang)).toEqual(["en", "en", "es", "es", "en", "es", "es"]);
});

for (var lang of ["en", "es"]) {
  (function (lang) {
    var t = T(lang);
    test("transcript and language buttons (" + lang + "): a localized name, keyboard scrolling with and without links, visible language names and the selected one", async ({page, problems}) => {
      void problems;
      var long = Array.from({length: 40}, (_, i) => "Line " + (i + 1) + " of a long worked example.").join("\n\n");
      await openTutor(page, {lang: lang, handler: async (route, body, n) => {
        await route.fulfill({status: 200, contentType: "application/json", body: JSON.stringify({reply: n === 1 ? long : long + "\n\n" + REPLIES[body.lang], sig: "t"})});
      }});
      var log = page.getByRole("log", {name: t.log});
      await expect(log).toBeVisible();
      await ask(page, "Show me", lang);
      await expect(bubbleWith(page, "Line 1 of")).toBeVisible();
      // No links in the reply: the transcript itself takes focus and the arrow keys scroll it.
      await log.focus();
      await page.keyboard.press("Home");
      await expect.poll(() => log.evaluate((el) => el.scrollTop)).toBe(0);
      await page.keyboard.press("PageDown");
      await expect.poll(() => log.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
      expect(await log.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
      // With a link in the reply it is still one Tab stop, and the link is reachable after it.
      await ask(page, "Again", lang);
      await expect(page.locator(".zst-link")).toHaveCount(1);
      await log.focus();
      await page.keyboard.press("Tab");
      await expect(page.locator(".zst-link")).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(log).toBeFocused();
      await page.keyboard.press("PageUp");
      // The language buttons: visible names that are also their accessible names, and the selected one marked.
      var en = page.getByRole("button", {name: "English", exact: true}), es = page.getByRole("button", {name: "Español", exact: true});
      await expect(en).toHaveText("English");
      await expect(es).toHaveText("Español");
      await expect(lang === "en" ? en : es).toHaveAttribute("aria-pressed", "true");
      await expect(lang === "en" ? es : en).toHaveAttribute("aria-pressed", "false");
      await expect(en).toHaveAttribute("lang", "en");
      await expect(es).toHaveAttribute("lang", "es");
      expect(await page.locator("[data-zst-lang] svg").count()).toBe(0);
      expect(await en.boundingBox().then((b) => Math.min(b.width, b.height))).toBeGreaterThanOrEqual(24);
      // The privacy link follows the language, and the choice survives a reload.
      await expect(page.getByRole("link", {name: t.privacy})).toHaveAttribute("href", ORIGIN + (lang === "es" ? "/es/privacy/#privacidad-estudiantil" : "/privacy/#student-privacy"));
      var other = lang === "en" ? "es" : "en";
      await (lang === "en" ? es : en).click();
      await expect(page.getByRole("link", {name: T(other).privacy})).toHaveAttribute("href", ORIGIN + (other === "es" ? "/es/privacy/#privacidad-estudiantil" : "/privacy/#student-privacy"));
      await expect(page.getByRole("log", {name: T(other).log})).toBeVisible();
      await page.reload();
      await expect((other === "en" ? en : es)).toHaveAttribute("aria-pressed", "true");
    });
  }(lang));
}

for (var lang of ["en", "es"]) {
  (function (lang) {
  test("axe-core (" + lang + "): the start, a reply, an error, full screen, at 320 px and in a short window", async ({page, problems}) => {
    var n = 0;
    await page.setViewportSize({width: 1366, height: 800});
    await openTutor(page, {lang: lang, handler: async (route, body) => { n++; if (n === 2) await json(500, {error: "No."})(route); else await reply(route, body); }});
    await audit(page, lang + " start");
    await ask(page, "What is a mole?", lang);
    await expect(page.locator(".zst-link")).toHaveCount(1);
    await audit(page, lang + " reply");
    await ask(page, "Again", lang);
    await expect(page.locator(".zst-error")).toHaveCount(1);
    await audit(page, lang + " error");
    await page.getByRole("button", {name: T(lang).fs}).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await audit(page, lang + " full screen");
    for (var [w, h] of [[320, 568], [683, 329]]) {
      await page.setViewportSize({width: w, height: h});
      expect(await page.evaluate(() => document.documentElement.scrollWidth), lang + " " + w + " px").toBeLessThanOrEqual(w);
      await audit(page, lang + " full screen " + w);
      var box = await widget(page).boundingBox();
      expect(box.width, lang + " " + w).toBeLessThanOrEqual(w + 0.5);
    }
    expectedFailures(problems);
  });
  }(lang));
}

test("a tutor page set to Spanish starts in Spanish, and the student's own choice still wins", async ({page, problems}) => {
  void problems;
  await openTutor(page, {es: true, lang: null});
  await expect(widget(page)).toHaveAttribute("lang", "es");
  await expect(page.getByRole("button", {name: "Español", exact: true})).toHaveAttribute("aria-pressed", "true");
  await expect(input(page, "es")).toBeVisible();
  await expect(page.getByRole("link", {name: T("es").privacy})).toHaveAttribute("href", ORIGIN + "/es/privacy/#privacidad-estudiantil");
  await expect(bubbleWith(page, "Hola")).toHaveAttribute("lang", "es");
  // Choosing English is remembered, even on this Spanish page.
  await page.getByRole("button", {name: "English", exact: true}).click();
  await page.reload();
  await expect(widget(page)).toHaveAttribute("lang", "en");
});

/* ---------- Age screen (1.8.0) ---------- */

var AGE = {
  en: {question: "How old are you?", help: "Choose the range that fits you. Your answer is not saved on our server and is not sent to Anthropic.",
    options: ["Under 13", "13 to 17", "18 or older", "Prefer not to answer"], go: "Continue", choose: "Please choose one of the options.",
    ready: "The chat is open. Type your question below.", newChat: "New chat",
    lessons: "Thanks for answering. The tutor chat is not available here, but all the lessons and practice activities on ZornScience.org are open to you.",
    lessonsLink: "Go to the lessons", lessonsUrl: ORIGIN + "/science/",
    note: "The ZornScience tutor is an AI program, not a person."},
  es: {question: "¿Cuántos años tienes?", help: "Elige el rango que te corresponde. Tu respuesta no se guarda en nuestro servidor y no se envía a Anthropic.",
    options: ["Menos de 13", "De 13 a 17", "18 o más", "Prefiero no responder"], go: "Continuar", choose: "Elige una de las opciones, por favor.",
    ready: "El chat está abierto. Escribe tu pregunta abajo.", newChat: "Nuevo chat",
    lessons: "Gracias por responder. El chat con el tutor no está disponible aquí, pero todas las lecciones y actividades de práctica de ZornScience.org están abiertas para ti.",
    lessonsLink: "Ir a las lecciones", lessonsUrl: ORIGIN + "/es/students/",
    note: "El tutor de ZornScience es un programa de inteligencia artificial (IA), no una persona."}
};
var VALUES = ["under-13", "13-17", "18-plus", "no-answer"];
function ageGroup(page, lang) { return page.getByRole("group", {name: AGE[lang].question}); }
function option(page, lang, i) { return page.getByRole("radio", {name: AGE[lang].options[i], exact: true}); }
async function kept(page) { return page.evaluate(() => JSON.parse(localStorage.getItem("zst_age_v1") || "null")); }
// The chat itself (transcript, question box, suggestions, New chat) is not shown and not reachable.
async function expectChatClosed(page, lang) {
  await expect(page.getByRole("log")).toHaveCount(0);
  await expect(input(page, lang)).toBeHidden();
  await expect(page.locator("[data-zst-chips]")).toBeHidden();
  await expect(page.getByRole("button", {name: AGE[lang].newChat})).toHaveCount(0);
}

for (var lang of ["en", "es"]) {
  (function (lang) {
    var a = AGE[lang];
    test("age screen (" + lang + "): a neutral question with no answer chosen, Continue with nothing chosen says so, and 13 to 17 by keyboard opens the chat with the pass on every request", async ({page, problems}) => {
      void problems;
      var calls = await openTutor(page, {lang: lang, age: null});
      var group = ageGroup(page, lang);
      await expect(group).toBeVisible();
      // The four ranges in order, none chosen, and nothing on the screen says which one opens the chat.
      expect(await group.getByRole("radio").evaluateAll((els) => els.map((e) => e.labels[0].textContent.trim()))).toEqual(a.options);
      expect(await group.getByRole("radio").evaluateAll((els) => els.map((e) => e.value))).toEqual(VALUES);
      expect(await group.getByRole("radio").evaluateAll((els) => els.filter((e) => e.checked).length)).toBe(0);
      var screen = await page.locator("[data-zst-gate]").innerText();
      expect(screen.replace(/\s+/g, " ").trim()).toBe([a.question, a.help].concat(a.options, [a.go]).join(" "));
      expect(screen).not.toMatch(/must|only|allowed|old enough|required|debes|solo|permitid|necesitas/i);
      await expect(widget(page)).toHaveAttribute("lang", lang);
      await expectChatClosed(page, lang);
      // The note under the chat is unchanged.
      await expect(page.locator("[data-zst-note]")).toContainText(a.note);
      // Continue with nothing chosen: a message in the status and next to the question, and focus on the first range.
      await page.getByRole("button", {name: a.go}).click();
      await expect(page.locator("[data-zst-gate-error]")).toHaveText(a.choose);
      await expect(page.getByRole("status").filter({hasText: a.choose})).toBeVisible();
      await expect(option(page, lang, 0)).toBeFocused();
      await expect(group).toHaveAccessibleDescription(a.help + " " + a.choose);
      expect(calls.age.length).toBe(0);
      // Keyboard only: the arrow key picks 13 to 17, Tab reaches Continue, Space sends it.
      await page.keyboard.press("ArrowDown");
      await expect(option(page, lang, 1)).toBeChecked();
      await expect(page.locator("[data-zst-gate-error]")).toBeHidden();
      await page.keyboard.press("Tab");
      await expect(page.getByRole("button", {name: a.go})).toBeFocused();
      await page.keyboard.press("Space");
      await expect(input(page, lang)).toBeFocused();
      await expect(page.getByRole("status").filter({hasText: a.ready})).toBeVisible();
      await expect(page.locator("[data-zst-gate]")).toBeHidden();
      expect(calls.age).toEqual([{answer: "13-17", lang: lang}]);
      var token = (await kept(page)).t;
      expect(token).toMatch(/^1\.\d+\.[0-9a-f]{16}\.[0-9a-f]{64}$/);
      // Only the pass is kept, not the answer.
      expect(JSON.stringify(await page.evaluate(() => ({l: Object.assign({}, localStorage), s: Object.assign({}, sessionStorage)})))).not.toMatch(/13-17|under-13|18-plus|no-answer/);
      await ask(page, lang === "es" ? "¿Qué es un mol?" : "What is a mole?", lang);
      await expect(bubbleWith(page, REPLIES[lang].slice(0, 20))).toBeVisible();
      expect(calls[0].eligibility).toBe(token);
      // A reload keeps the pass. New chat clears the conversation, keeps the pass and does not ask again.
      await page.reload();
      await expect(bubbleWith(page, REPLIES[lang].slice(0, 20))).toBeVisible();
      await expect(page.locator("[data-zst-gate]")).toBeHidden();
      await page.getByRole("button", {name: a.newChat}).click();
      await expect(page.locator(".zst-user")).toHaveCount(0);
      await expect(input(page, lang)).toBeFocused();
      await expect(page.locator("[data-zst-gate]")).toBeHidden();
      await ask(page, "Again", lang);
      await expect(page.locator(".zst-user")).toHaveCount(1);
      expect(calls[1].eligibility).toBe(token);
      expect(calls.age.length).toBe(1);
    });
  }(lang));
}

for (var [lang, answer] of [["en", 0], ["en", 3], ["es", 0], ["es", 3]]) {
  (function (lang, answer) {
    var a = AGE[lang], other = lang === "en" ? "es" : "en";
    test("age screen (" + lang + ", " + a.options[answer] + "): no pass, the lessons message, and no way back to the question by reloading, New chat or switching language", async ({page, problems}) => {
      void problems;
      var calls = await openTutor(page, {lang: lang, age: null});
      await option(page, lang, answer).check();
      await page.getByRole("button", {name: a.go}).click();
      var box = page.locator("[data-zst-lessons]");
      await expect(box.locator("p")).toHaveText(a.lessons);
      await expect(box).toBeFocused();
      await expect(page.getByRole("link", {name: a.lessonsLink})).toHaveAttribute("href", a.lessonsUrl);
      await expect(ageGroup(page, lang)).toHaveCount(0);
      await expectChatClosed(page, lang);
      expect(calls.age).toEqual([{answer: VALUES[answer], lang: lang}]);
      // The browser keeps no pass, only when the message ends (about 24 hours from now), and not the answer.
      var k = await kept(page);
      expect(Object.keys(k)).toEqual(["lessons"]);
      expect(k.lessons - Date.now()).toBeGreaterThan(23.9 * 3600 * 1000);
      expect(k.lessons - Date.now()).toBeLessThanOrEqual(24 * 3600 * 1000);
      // Reload: still the message, no question to answer again.
      await page.reload();
      await expect(box).toBeVisible();
      await expect(page.getByRole("radio")).toHaveCount(0);
      await expectChatClosed(page, lang);
      // The other language: the same message in it, with its own link.
      await page.getByRole("button", {name: other === "es" ? "Español" : "English", exact: true}).click();
      await expect(box.locator("p")).toHaveText(AGE[other].lessons);
      await expect(page.getByRole("link", {name: AGE[other].lessonsLink})).toHaveAttribute("href", AGE[other].lessonsUrl);
      await expect(page.getByRole("radio")).toHaveCount(0);
      // Enter in the hidden box or a click on the hidden New chat does nothing.
      await page.evaluate(() => { document.querySelector("[data-zst-input]").value = "hi"; document.querySelector("[data-zst-form]").requestSubmit(); document.querySelector("[data-zst-new]").click(); });
      await expect(box).toBeVisible();
      expect(calls.length).toBe(0);
      expect(calls.age.length).toBe(1);
    });
  }(lang, answer));
}

for (var lang of ["en", "es"]) {
  (function (lang) {
    var a = AGE[lang], t = T(lang);
    test("age screen (" + lang + ") in full screen and on a phone: a modal dialog with focus on the question, Tab stays inside, large targets, no sideways scrolling; axe-core on the question, its error and the lessons message", async ({page, problems}) => {
      void problems;
      await page.setViewportSize({width: 1366, height: 800});
      await openTutor(page, {lang: lang, age: null});
      await audit(page, lang + " age question");
      var opener = page.getByRole("button", {name: t.fs});
      await opener.click();
      var dialog = page.getByRole("dialog", {name: t.dialog});
      await expect(dialog).toBeVisible();
      await expect(option(page, lang, 0)).toBeFocused();
      for (var i = 0; i < 20; i++) { await page.keyboard.press("Tab"); expect(await focusInside(page), "Tab " + i).toBe(true); }
      for (var j = 0; j < 20; j++) { await page.keyboard.press("Shift+Tab"); expect(await focusInside(page), "Shift+Tab " + j).toBe(true); }
      await page.getByRole("button", {name: a.go}).click();
      await expect(page.locator("[data-zst-gate-error]")).toBeVisible();
      await audit(page, lang + " age error, full screen");
      for (var [w, h] of [[320, 568], [683, 329]]) {
        await page.setViewportSize({width: w, height: h});
        expect(await page.evaluate(() => document.documentElement.scrollWidth), lang + " " + w + " px").toBeLessThanOrEqual(w);
        // Every range and Continue can be reached by scrolling the screen, and each is a large target.
        for (var k = 0; k < 4; k++) {
          var label = page.locator(".zst-gate-options label").nth(k);
          await label.scrollIntoViewIfNeeded();
          var b = await label.boundingBox();
          expect(b.height, lang + " " + w + " option " + k).toBeGreaterThanOrEqual(44);
          expect(b.x + b.width, lang + " " + w + " option " + k).toBeLessThanOrEqual(w);
        }
        var go = page.getByRole("button", {name: a.go});
        await go.scrollIntoViewIfNeeded();
        expect((await go.boundingBox()).height).toBeGreaterThanOrEqual(44);
        await audit(page, lang + " age question " + w);
      }
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(opener).toBeFocused();
      // On a phone, in full screen, the lessons message.
      await page.setViewportSize({width: 375, height: 667});
      await option(page, lang, 3).check();
      await page.getByRole("button", {name: a.go}).click();
      await expect(page.locator("[data-zst-lessons]")).toBeFocused();
      await opener.click();
      await expect(page.getByRole("dialog", {name: t.dialog})).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
      await audit(page, lang + " lessons message, phone, full screen");
      await page.keyboard.press("Escape");
      await expect(opener).toBeFocused();
    });
  }(lang));
}

test("age screen: when the server refuses the pass mid-chat, the question comes back, the draft is kept, and answering again sends it with the new pass", async ({page, problems}) => {
  var refused = "Please answer the age question to use the chat.";
  var calls = await openTutor(page, {handler: async (route, body, n) => {
    if (n === 1) await json(403, {error: refused, needsAge: true})(route);
    else await reply(route, body);
  }});
  var old = (await kept(page)).t;
  // The browser logs the refused request; wait for that line so it is not counted as a problem.
  var logged = page.waitForEvent("console", (m) => /Failed to load resource/.test(m.text()));
  await ask(page, "How many moles are in 18 g of water?");
  await expect(ageGroup(page, "en")).toBeVisible();
  await expect(option(page, "en", 0)).toBeFocused();
  await expect(page.getByRole("status").filter({hasText: refused})).toBeVisible();
  expect(await kept(page)).toBe(null);
  expect(await page.getByRole("radio").evaluateAll((els) => els.filter((e) => e.checked).length)).toBe(0);
  await option(page, "en", 2).check();
  await page.getByRole("button", {name: "Continue"}).click();
  await expect(input(page)).toHaveValue("How many moles are in 18 g of water?");
  await expect(input(page)).toBeFocused();
  await input(page).press("Enter");
  await expect(bubbleWith(page, REPLIES.en.slice(0, 20))).toBeVisible();
  expect(calls[0].eligibility).toBe(old);
  expect(calls[1].eligibility).toBe((await kept(page)).t);
  expect(calls[1].eligibility).not.toBe(old);
  expect(calls.age).toEqual([{answer: "18-plus", lang: "en"}]);
  await logged;
  expectedFailures(problems);
});

test("age screen: a pass or a lessons message that has run out brings the question back, and nothing is sent until it is answered", async ({page, problems}) => {
  void problems;
  var calls = await openTutor(page, {age: {t: pass(-5)}});
  await expect(ageGroup(page, "en")).toBeVisible();
  await expectChatClosed(page, "en");
  expect(await kept(page)).toBe(null);
  // The pass runs out while the page is open: the next question brings the screen back and stays in the box.
  // pass(1) ran out at the next whole second, which could be only milliseconds away, so on a slow runner it sometimes
  // ran out before the reload finished. This pass has 3 to 4 seconds, and the test waits until it has run out.
  var soon = pass(3), outAt = Number(soon.split(".")[1]) * 1000;
  await page.evaluate((t) => localStorage.setItem("zst_age_v1", JSON.stringify({t: t})), soon);
  await page.reload();
  await expect(input(page)).toBeVisible();
  await page.waitForTimeout(Math.max(0, outAt - Date.now()) + 100);
  await ask(page, "What is a mole?");
  await expect(ageGroup(page, "en")).toBeVisible();
  await expect(option(page, "en", 0)).toBeFocused();
  expect(calls.length).toBe(0);
  await option(page, "en", 1).check();
  await page.getByRole("button", {name: "Continue"}).click();
  await expect(input(page)).toHaveValue("What is a mole?");
  // An old lessons message.
  await page.evaluate(() => localStorage.setItem("zst_age_v1", JSON.stringify({lessons: Date.now() - 1000})));
  await page.reload();
  await expect(ageGroup(page, "en")).toBeVisible();
  // A lessons message that claims to last longer than a day is not trusted either.
  await page.evaluate(() => localStorage.setItem("zst_age_v1", JSON.stringify({lessons: Date.now() + 3 * 86400000})));
  await page.reload();
  await expect(ageGroup(page, "en")).toBeVisible();
});

test("age screen: the server's own message (a limit, an outage) and a lost connection are shown on the screen, and no pass is kept", async ({page, problems}) => {
  var calls = await openTutor(page, {lang: "es", age: null, ageHandler: async (route, body, n) => {
    if (n === 1) await json(429, {error: "Demasiados intentos por ahora. Espera un rato e inténtalo de nuevo.", limited: true})(route);
    else if (n === 2) await route.abort("internetdisconnected");
    else await ageReply(route, body);
  }});
  var logged = 0;
  page.on("console", (m) => { if (/Failed to load resource/.test(m.text())) logged++; });
  await option(page, "es", 1).check();
  await page.getByRole("button", {name: "Continuar"}).click();
  await expect(page.locator("[data-zst-gate-error]")).toHaveText("Demasiados intentos por ahora. Espera un rato e inténtalo de nuevo.");
  expect(await kept(page)).toBe(null);
  await page.getByRole("button", {name: "Continuar"}).click();
  await expect(page.locator("[data-zst-gate-error]")).toHaveText(/^No me pude conectar/);
  await page.getByRole("button", {name: "English", exact: true}).click();
  await expect(page.locator("[data-zst-gate-error]")).toHaveText(/^I couldn't connect/);
  await page.getByRole("button", {name: "Continue"}).click();
  await expect(input(page)).toBeFocused();
  expect(calls.age.length).toBe(3);
  await expect.poll(() => logged).toBe(2);
  expectedFailures(problems);
});

// From 1.8.2 the age step stops waiting after 20 seconds. Before, an answer that never came left Continue busy for good.
test("age screen: an answer that does not come in 20 seconds ends the wait with a message in both languages, keeps the choice, and Continue works again", async ({page, problems}) => {
  await page.clock.install();
  var held = gate(), late = gate();
  var calls = await openTutor(page, {lang: "es", age: null, ageHandler: async (route, body, n) => {
    if (n === 1) { await held.promise; try { await ageReply(route, body); } catch (e) { /* the browser stopped waiting */ } late.release(); return; }
    await ageReply(route, body);
  }});
  await option(page, "es", 1).check();
  var go = page.getByRole("button", {name: "Continuar"});
  await go.click();
  await expect(go).toHaveAttribute("aria-disabled", "true");
  // Half way: still waiting, and a second press sends nothing. (The page clock also moves with real time, so the
  // checks keep a wide margin either side of the deadline.)
  await page.clock.runFor(10 * 1000);
  // force: Playwright would otherwise wait for aria-disabled to go away before clicking.
  await go.click({force: true});
  await expect(go).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator("[data-zst-gate-error]")).toBeHidden();
  expect(calls.age.length).toBe(1);
  await page.clock.runFor(15 * 1000);
  await expect(page.locator("[data-zst-gate-error]")).toHaveText(STOPPED.es.timeout);
  await expect(page.getByRole("status").filter({hasText: STOPPED.es.timeout})).toBeVisible();
  await expect(go).not.toHaveAttribute("aria-disabled", "true");
  await expect(option(page, "es", 1)).toBeChecked();
  await expect(ageGroup(page, "es")).toHaveAccessibleDescription(AGE.es.help + " " + STOPPED.es.timeout);
  expect(await kept(page)).toBe(null);
  // The message follows the language.
  await page.getByRole("button", {name: "English", exact: true}).click();
  await expect(page.locator("[data-zst-gate-error]")).toHaveText(STOPPED.en.timeout);
  // The late answer is ignored: no pass is kept and the screen stays.
  held.release();
  await late.promise;
  await page.clock.runFor(1000);
  expect(await kept(page)).toBe(null);
  await expect(ageGroup(page, "en")).toBeVisible();
  // Continue again: the chat opens.
  await page.getByRole("button", {name: "Continue"}).click();
  await expect(input(page)).toBeFocused();
  expect(calls.age).toEqual([{answer: "13-17", lang: "es"}, {answer: "13-17", lang: "en"}]);
  expect((await kept(page)).t).toMatch(/^1\./);
  void problems;
});

test("age screen turned off in Settings: no question, and chat requests carry no pass", async ({page, problems}) => {
  void problems;
  var calls = await openTutor(page, {markup: MARKUP_NOGATE, age: null});
  await expect(page.locator("[data-zst-gate]")).toHaveCount(0);
  await expect(input(page)).toBeVisible();
  await ask(page, "What is a mole?");
  await expect(bubbleWith(page, REPLIES.en.slice(0, 20))).toBeVisible();
  expect("eligibility" in calls[0]).toBe(false);
  expect(calls.age.length).toBe(0);
});

test("tutor name: the Spanish tutor page prints and keeps the Spanish name, the English page the English one, and the language buttons switch it", async ({page, problems}) => {
  void problems;
  // First paint: the server prints the name for the starting language, before chat.js runs.
  expect(MARKUP_ES).toContain('<strong class="zst-name" data-zst-name>Tutor de ZornScience</strong>');
  expect(MARKUP).toContain('<strong class="zst-name" data-zst-name>ZornScience Tutor</strong>');
  var name = page.locator("[data-zst-name]");
  await openTutor(page, {es: true, lang: null});
  await expect(name).toHaveText("Tutor de ZornScience");
  await page.getByRole("button", {name: "English", exact: true}).click();
  await expect(name).toHaveText("ZornScience Tutor");
  await page.getByRole("button", {name: "Español", exact: true}).click();
  await expect(name).toHaveText("Tutor de ZornScience");
});

test("tutor name: the English page starts with the English name and Español switches it", async ({page, problems}) => {
  void problems;
  var name = page.locator("[data-zst-name]");
  await openTutor(page, {lang: "en"});
  await expect(name).toHaveText("ZornScience Tutor");
  await page.getByRole("button", {name: "Español", exact: true}).click();
  await expect(name).toHaveText("Tutor de ZornScience");
});

// Prototype (define( 'ZST_PROTOTYPE', true ); in wp-config.php, tests/php/tutor-prototype-test.php for the server): a
// lesson page links to the tutor as /tutor/?lesson=/its/path/ and each question carries that path. Only a plain
// lowercase site path is passed on, and without the prototype the same link sends nothing extra.
var MARKUP_PROTO = execFileSync("php", [path.join(ROOT, "tests", "php", "tutor-markup.php"), ORIGIN, "-", "-", "proto"], {encoding: "utf8"});
// The Lesson context setting switched off (1.9.9 turns it on by default, with or without the prototype).
var MARKUP_NOLESSON = execFileSync("php", [path.join(ROOT, "tests", "php", "tutor-markup.php"), ORIGIN, "-", "-", "-", "nolesson"], {encoding: "utf8"});
async function openWithQuery(page, markup, query) {
  await page.route((u) => u.pathname === "/tutor/" && u.search !== "", (r) => r.fulfill({status: 200, contentType: "text/html; charset=utf-8", body: pageHtml(markup)}));
  await page.goto(ORIGIN + "/tutor/" + query);
  await expect(input(page)).toBeVisible();
}
test("lesson context: the ?lesson= path from a lesson link goes with each question, only a plain path, and only with the setting or prototype on", async ({page, problems}) => {
  void problems;
  var calls = await openTutor(page, {markup: MARKUP_PROTO});
  await openWithQuery(page, MARKUP_PROTO, "?lesson=/science/chemistry/unit-3/stoichiometry/");
  await ask(page, "I am stuck on the second step.");
  await expect.poll(() => calls.length).toBe(1);
  expect(calls[0].lesson).toBe("/science/chemistry/unit-3/stoichiometry/");
  await expect(bubbleWith(page, REPLIES.en.slice(0, 20))).toBeVisible();
  await ask(page, "What next?");
  await expect.poll(() => calls.length).toBe(2);
  expect(calls[1].lesson).toBe("/science/chemistry/unit-3/stoichiometry/");
  for (var bad of ["?lesson=javascript:alert(1)", "?lesson=https://example.com/", "?lesson=/Science/Chemistry/", "?lesson=/science/%20ignore%20rules", "?other=/science/"]) {
    await page.evaluate(() => sessionStorage.removeItem("zst_chat_v1"));
    await openWithQuery(page, MARKUP_PROTO, bad);
    var before = calls.length;
    await ask(page, "Help " + bad);
    await expect.poll(() => calls.length).toBe(before + 1);
    expect("lesson" in calls[before], bad).toBe(false);
  }
  // The default widget (Lesson context setting on, no prototype) sends the path too.
  await page.evaluate(() => sessionStorage.removeItem("zst_chat_v1"));
  await openWithQuery(page, MARKUP, "?lesson=/science/chemistry/unit-3/stoichiometry/");
  var d = calls.length;
  await ask(page, "Help with the setting on");
  await expect.poll(() => calls.length).toBe(d + 1);
  expect(calls[d].lesson).toBe("/science/chemistry/unit-3/stoichiometry/");
  // With the setting off (and no prototype), the same link adds nothing to the request.
  await page.evaluate(() => sessionStorage.removeItem("zst_chat_v1"));
  await openWithQuery(page, MARKUP_NOLESSON, "?lesson=/science/chemistry/unit-3/stoichiometry/");
  var n = calls.length;
  await ask(page, "Help without the setting");
  await expect.poll(() => calls.length).toBe(n + 1);
  expect(Object.keys(calls[n]).sort()).toEqual(["eligibility", "lang", "messages"]);
});

// A stand-in for the browser's speech synthesis. voices: what getVoices returns before window.__voicesChanged() runs;
// later: what it returns after. window.__spoken lists {text, voice} for each utterance.
async function fakeVoices(page, voices, later) {
  await page.addInitScript((o) => {
    window.__spoken = [];
    var listeners = [], list = o.voices;
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    Object.defineProperty(window, "speechSynthesis", {configurable: true, value: {
      getVoices: () => list,
      speak: (u) => { window.__spoken.push({text: u.text, voice: u.voice ? u.voice.name : null}); },
      cancel: () => {},
      addEventListener: (type, fn) => { if (type === "voiceschanged") listeners.push(fn); }
    }});
    window.__voicesChanged = () => { list = o.later || list; listeners.slice().forEach((fn) => fn()); };
  }, {voices: voices, later: later || null});
}
function voice(name, lang, local) { return {name: name, lang: lang, localService: local, default: false}; }

test("read aloud: turning it off before the voices load keeps the deferred reply silent", async ({page, problems}) => {
  void problems;
  await fakeVoices(page, [], [voice("Samantha", "en-US", true)]);
  await openTutor(page, {});
  var speak = page.locator("[data-zst-speak]");
  await expect(speak).toBeVisible();
  await speak.click();
  await expect(speak).toHaveAttribute("aria-pressed", "true");
  await speak.click();
  await expect(speak).toHaveAttribute("aria-pressed", "false");
  await page.evaluate(() => window.__voicesChanged());
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.__spoken.length)).toBe(0);
  // Turned back on, it can speak again.
  await speak.click();
  await expect.poll(() => page.evaluate(() => window.__spoken.length), {timeout: 4000}).toBeGreaterThan(0);
});

test("read aloud: only voices on the device are listed and used, never a remote (cloud) voice, in both languages", async ({page, problems}) => {
  void problems;
  // The remote voices would rank first by name (Natural, Google) if they were allowed.
  await fakeVoices(page, [
    voice("Microsoft Aria Online (Natural) - English (United States)", "en-US", false),
    voice("Google US English", "en-US", false),
    voice("Samantha", "en-US", true),
    voice("Daniel", "en-GB", true),
    voice("Google español de Estados Unidos", "es-US", false),
    voice("Paulina", "es-MX", true),
    voice("Jorge", "es-ES", true),
    voice("Unmarked", "en-US", undefined)
  ]);
  await openTutor(page, {});
  await expect(page.locator("[data-zst-note]")).toContainText("Read aloud uses only voices built into this device, so replies are not sent anywhere to be spoken.");
  var speak = page.locator("[data-zst-speak]");
  await speak.click();
  var menu = page.getByRole("combobox", {name: "Voice on this device"});
  await expect(menu).toBeVisible();
  expect(await menu.locator("option").allTextContents()).toEqual(["Samantha (best on this device)", "Daniel"]);
  await expect.poll(() => page.evaluate(() => window.__spoken.length)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.__spoken.every((u) => u.voice === "Samantha"))).toBe(true);
  // A voice chosen in the menu is used, and it is still a local one.
  await menu.selectOption({label: "Daniel"});
  await expect.poll(() => page.evaluate(() => window.__spoken.some((u) => u.voice === "Daniel"))).toBe(true);
  // Spanish: the same rule, with the Spanish label and note.
  await page.evaluate(() => { window.__spoken = []; });
  await page.getByRole("button", {name: "Español", exact: true}).click();
  await expect(page.locator("[data-zst-note]")).toContainText("Leer en voz alta usa solo voces que ya están en este dispositivo, así que las respuestas no se envían a ningún lugar para leerlas.");
  var menuEs = page.getByRole("combobox", {name: "Voz de este dispositivo"});
  await expect(menuEs).toBeVisible();
  expect(await menuEs.locator("option").allTextContents()).toEqual(["Paulina (la mejor en este dispositivo)", "Jorge"]);
  await ask(page, "Hola", "es");
  await expect.poll(() => page.evaluate(() => window.__spoken.length)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.__spoken.every((u) => u.voice === "Paulina"))).toBe(true);
});

test("read aloud: a device with only remote voices speaks nothing and says why", async ({page, problems}) => {
  void problems;
  await fakeVoices(page, [voice("Google US English", "en-US", false), voice("Microsoft Guy Online (Natural)", "en-US", false)]);
  await openTutor(page, {});
  var speak = page.locator("[data-zst-speak]");
  await speak.click();
  await expect(speak).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status").filter({hasText: "This device has no built-in voice for read aloud, so replies stay on the screen."})).toBeVisible();
  await expect(page.locator("[data-zst-voicebar]")).toBeHidden();
  await ask(page, "What is a mole?");
  await expect(bubbleWith(page, "Start with the mole ratio")).toBeVisible();
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.__spoken.length)).toBe(0);
});
