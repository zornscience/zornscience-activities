// A short browser check of the built site, run before it is published: node tools/smoke-site.js [folder]  (default _site)
// tools/build-site.js proves that every file a page refers to is published. It cannot tell that the catalog works,
// that a lesson's frame behaves, or that a bank loaded on demand arrives. This serves the folder the way GitHub Pages
// does and checks those three things in Chromium, failing on a console error, a page error or a failed local request.
"use strict";
var path = require("path");
var {chromium} = require("@playwright/test");
var {serve} = require("../tests/support/server");

var folder = path.resolve(process.argv[2] || "_site");

async function main() {
  var server = await serve(folder, 0);
  var base = "http://127.0.0.1:" + server.address().port;
  var browser = await chromium.launch(process.env.ZSA_CHROMIUM_PATH ? {executablePath: process.env.ZSA_CHROMIUM_PATH, args: ["--no-sandbox"]} : {});
  var failures = [];
  function check(ok, message) { if (!ok) failures.push(message); }
  try {
    var context = await browser.newContext({viewport: {width: 390, height: 844}});
    var page = await context.newPage();
    page.on("pageerror", function (e) { failures.push("page error: " + e.message + " (" + page.url() + ")"); });
    page.on("console", function (m) { if (m.type() === "error") failures.push("console error: " + m.text() + " (" + page.url() + ")"); });
    page.on("response", function (r) { if (r.url().indexOf(base) === 0 && r.status() >= 400) failures.push(r.status() + " " + r.url()); });

    // 1. The catalog: it lists the activities, and every link in it opens.
    await page.goto(base + "/");
    await page.waitForSelector(".zsa-home-card h3 a");
    var links = await page.$$eval(".zsa-home-card h3 a", function (as) { return as.map(function (a) { return a.href; }); });
    check(links.length >= 50, "the catalog lists only " + links.length + " activities");
    for (var href of links) {
      var res = await context.request.get(href);
      check(res.ok(), "catalog link " + href + " answered " + res.status());
    }

    // 2. A lesson frame: an in-page link inside an embedded activity scrolls the frame and leaves the lesson alone.
    await page.goto(base + "/");
    var lesson = page.url();
    await page.setContent('<iframe title="Lesson" width="390" height="700" src="/snells-law-lab/?embed=1"></iframe>');
    var frame = await (await page.waitForSelector("iframe")).contentFrame();
    await frame.waitForSelector(".zsa--embedded");
    await frame.click("a.mobile-settings");
    await page.waitForTimeout(300);
    check(page.url() === lesson, "a link inside the lesson frame moved the lesson to " + page.url());
    check(frame.url().indexOf("#material-settings") >= 0, "the in-page link did not stay in the frame (" + frame.url() + ")");

    // 3. A bank loaded on demand: ACT Practice asks for the Science bank and lists what is in it.
    var bank = page.waitForResponse(function (r) { return /\/act\/bank-science\.js/.test(r.url()); });
    await page.goto(base + "/act/?codes=0#science");
    var answered = await bank;
    check(answered.status() === 200, "the ACT Science bank answered " + answered.status());
    await page.getByRole("button", {name: /^One passage/}).waitFor({timeout: 15000}).catch(function () { failures.push("ACT Practice did not list its Science passages"); });
  } finally {
    await browser.close();
    server.close();
  }
  if (failures.length) {
    console.error("The built site failed its smoke check:\n- " + failures.filter(function (f, i) { return failures.indexOf(f) === i; }).join("\n- "));
    process.exit(1);
  }
  console.log("The built site passed its smoke check.");
}
main().catch(function (e) { console.error(e); process.exit(1); });
