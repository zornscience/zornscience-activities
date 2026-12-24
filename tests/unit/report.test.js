"use strict";
// shared/zsa-report.js: the bug button's address carries the activity, version, language and window, and nothing a student did.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const src = fs.readFileSync(path.join(__dirname, "..", "..", "shared", "zsa-report.js"), "utf8");

function page(options) {
  const html = {lang: options.lang || "en"}, appended = [], listeners = {}, opened = [];
  const link = {appendChild() {}, setAttribute(k, v) { this[k] = v; }, getAttribute(k) { return this[k]; }, addEventListener(type, fn) { listeners[type] = fn; }};
  const document = {
    documentElement: html, referrer: options.referrer || "", head: {appendChild() {}}, body: {},
    querySelector(sel) {
      if (sel === "[data-zsa-activity]") return options.noRoot ? null : {getAttribute() { return "pendulum-lab"; }, appendChild(node) { appended.push(node); }};
      if (sel === '[name="zsa-version"]' || sel === 'meta[name="zsa-version"]') return {getAttribute() { return "1.2.3"; }};
      return null;
    },
    createElement(tag) { return tag === "button" ? link : {}; },
    createElementNS() { return {setAttribute() {}, appendChild() {}}; }
  };
  const window = {open(url, target, features) { opened.push([url, target, features]); }, location: {search: options.search || ""}, innerWidth: 1366, innerHeight: 657};
  vm.runInNewContext(src, {document, window, navigator: {userAgent: "TestBrowser/1"}, URLSearchParams, String});
  return {link, appended, html, listeners, opened};
}

test("builds the English report address with the activity, version, language and window", () => {
  const p = page({});
  assert.equal(p.appended.length, 1);
  const url = new URL(p.link['data-zsa-report-url']);
  assert.equal(url.origin + url.pathname, "https://zornscience.org/report-a-problem/");
  assert.equal(url.searchParams.get("activity"), "pendulum-lab");
  assert.equal(url.searchParams.get("version"), "1.2.3");
  assert.equal(url.searchParams.get("lang"), "en");
  assert.equal(url.searchParams.get("window"), "1366x657");
  assert.equal(url.searchParams.get("browser"), "TestBrowser/1");
  assert.equal(url.searchParams.get("lesson"), null);
  assert.deepEqual([...url.searchParams.keys()].sort(), ["activity", "browser", "lang", "version", "window"]);
});

test("Spanish uses the Spanish page and label, and follows an in-place language switch", () => {
  const p = page({lang: "es-MX"});
  assert.match(p.link['data-zsa-report-url'], /^https:\/\/zornscience\.org\/es\/reportar-un-problema\/\?/);
  assert.match(p.link["aria-label"], /^Reportar un problema/);
  p.html.lang = "en"; p.listeners.click();
  assert.match(p.link['data-zsa-report-url'], /^https:\/\/zornscience\.org\/report-a-problem\//);
});

test("an embedded activity passes the zornscience.org lesson page, without its query string", () => {
  const p = page({search: "?embed=1", referrer: "https://zornscience.org/lessons/pendulum/?x=1#top"});
  assert.equal(new URL(p.link['data-zsa-report-url']).searchParams.get("lesson"), "https://zornscience.org/lessons/pendulum/");
  const q = page({search: "?embed=1", referrer: "https://example.com/page"});
  assert.equal(new URL(q.link['data-zsa-report-url']).searchParams.get("lesson"), null);
});

test("a click opens the report in a new tab, without opener access", () => {
  const p = page({});
  p.listeners.click();
  assert.equal(p.opened.length, 1);
  assert.match(p.opened[0][0], /^https:\/\/zornscience\.org\/report-a-problem\/\?activity=pendulum-lab/);
  assert.equal(p.opened[0][1], "_blank");
  assert.equal(p.opened[0][2], "noopener");
});

test("pages without an activity get no button", () => {
  assert.equal(page({noRoot: true}).appended.length, 0);
});
