"use strict";
// shared/zsa-embed.js in a framed lesson page: the height reports it sends the zornscience.org parent.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const src = fs.readFileSync(path.join(__dirname, "..", "..", "shared", "zsa-embed.js"), "utf8");

function frame(options) {
  let height = 500;
  const posted = [], listeners = {}, observers = [];
  const root = {classList:{add() {}}, querySelectorAll() { return []; }, getAttribute() { return "pendulum-lab"; },
    getBoundingClientRect() { return {height}; }};
  const win = {location:{search:"?embed=1"}, addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    parent:{postMessage(message, origin) { posted.push([message.height, origin]); }}};
  const ctx = {window:win, document:{querySelector() { return root; }, querySelectorAll() { return []; }, documentElement:{lang:"en"}}, URLSearchParams, setTimeout, clearTimeout};
  if (options.resizeObserver) ctx.ResizeObserver = function (fn) { this.observe = function () { observers.push(fn); }; };
  // The Spanish link observer watches <html>; only the height observer on the activity counts here.
  ctx.MutationObserver = function (fn) { this.observe = function (node, opts) { if (node !== root) return; observers.push(fn); assert.ok(opts.subtree && opts.childList && opts.attributes); }; };
  vm.runInNewContext(src, ctx);
  return {posted, listeners, observers, grow(h) { height = h; }};
}
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// Audit finding I-02: without ResizeObserver the script reported only on load, so a lab check opening later was clipped.
test("without ResizeObserver, a change inside the activity or a window resize reports the new height, at most every 100 ms", async () => {
  const f = frame({resizeObserver:false});
  assert.deepEqual(f.posted, [[502, "https://zornscience.org"]]);
  assert.equal(f.observers.length, 1, "a MutationObserver watches the activity");
  f.grow(900);
  f.observers[0](); f.observers[0](); f.observers[0]();
  assert.equal(f.posted.length, 1, "not measured on every change");
  await wait(150);
  assert.deepEqual(f.posted, [[502, "https://zornscience.org"], [902, "https://zornscience.org"]]);
  f.grow(700); f.listeners.resize.forEach(fn => fn());
  await wait(150);
  assert.deepEqual(f.posted.at(-1), [702, "https://zornscience.org"]);
  f.listeners.resize.forEach(fn => fn()); await wait(150);
  assert.equal(f.posted.length, 3, "an unchanged height is not sent again");
});

test("with ResizeObserver, only it is used", () => {
  const f = frame({resizeObserver:true});
  assert.equal(f.observers.length, 1);
  assert.equal(f.listeners.resize, undefined);
});
