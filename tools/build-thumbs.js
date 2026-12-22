// Takes the picture on each landing page card: <folder>/thumb.webp, a 480 x 300 WebP of the activity as it first
// opens in a 1280 x 800 window (English, no service worker), cropped from the top. tools/build-home.js writes the
// <img> tags into index.html; this tool only makes the pictures. Run it again after an activity's first screen
// changes a lot, then commit the pictures that changed.
// Run from the repository root:   node tools/build-thumbs.js            (every card)
//                                 node tools/build-thumbs.js gas-lab    (only the folders named)
// Needs the dev dependencies (npm ci). ZSA_CHROMIUM_PATH uses an installed Chrome or Chromium, as in the tests.
"use strict";
var fs = require("fs");
var path = require("path");
var server = require("../tests/support/server.js");
var home = require("./build-home.js");

var ROOT = path.join(__dirname, "..");
var PORT = 8731;
var WIDTH = 480, HEIGHT = 300, QUALITY = 0.6;

async function main() {
  var chromium = require("@playwright/test").chromium;
  var only = process.argv.slice(2);
  var folders = home.folders(fs.readFileSync(path.join(ROOT, "index.html"), "utf8"))
    .filter(function (f) { return !only.length || only.indexOf(f) >= 0; });
  var web = await server.serve(ROOT, PORT);
  var browser = await chromium.launch(process.env.ZSA_CHROMIUM_PATH ? {executablePath: process.env.ZSA_CHROMIUM_PATH, args: ["--no-sandbox"]} : {});
  var context = await browser.newContext({viewport: {width: 1280, height: 800}, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: "reduce"});
  var total = 0;
  try {
    for (var i = 0; i < folders.length; i++) {
      var folder = folders[i], page = await context.newPage();
      await page.goto("http://127.0.0.1:" + PORT + "/" + folder + "/", {waitUntil: "load"});
      await page.waitForTimeout(900);
      var shot = (await page.screenshot({type: "png"})).toString("base64");
      // Scale the 1280 x 800 window to 480 x 300 (the same 16:10 shape) and encode it as WebP in the browser.
      var data = await page.evaluate(async function (args) {
        var img = new Image();
        img.src = "data:image/png;base64," + args.shot;
        await img.decode();
        var canvas = document.createElement("canvas");
        canvas.width = args.w; canvas.height = args.h;
        var ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, img.width, img.width * args.h / args.w, 0, 0, args.w, args.h);
        return canvas.toDataURL("image/webp", args.q);
      }, {shot: shot, w: WIDTH, h: HEIGHT, q: QUALITY});
      if (data.indexOf("data:image/webp;base64,") !== 0) throw new Error(folder + ": this browser cannot write WebP");
      var bytes = Buffer.from(data.split(",")[1], "base64");
      fs.writeFileSync(path.join(ROOT, folder, "thumb.webp"), bytes);
      total += bytes.length;
      console.log(folder + "/thumb.webp " + (bytes.length / 1024).toFixed(1) + " KB");
      await page.close();
    }
  } finally {
    await browser.close();
    web.close();
  }
  console.log(folders.length + " pictures, " + (total / 1024).toFixed(0) + " KB in all.");
}

main().catch(function (err) { console.error(err); process.exit(1); });
