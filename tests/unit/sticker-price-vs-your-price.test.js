// Sticker Price vs Your Price: the pure model (reading amounts, sticker price, gift aid, net price, percent covered,
// the four-year estimate, lowest picks and the example) and the English and Spanish strings. Expected numbers are
// worked by hand in the comments, not taken from the model.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const model = require("../../sticker-price-vs-your-price/model.js");

const DIR = path.join(__dirname, "..", "..", "sticker-price-vs-your-price");
function loadCopy() {
  let value;
  const root = {addEventListener(name, handler) { handler({detail: {receive(v) { value = v; }}}); }};
  vm.runInNewContext(fs.readFileSync(path.join(DIR, "copy.js"), "utf8"), {document: {querySelector() { return root; }}});
  return value;
}
function college(costs, aid, other) {
  const c = model.blank("Test");
  model.COSTS.forEach((k, i) => { c.costs[k] = costs[i] || 0; });
  c.aid = aid.map(([group, amount, renewable]) => ({group, label: "", amount, renewable}));
  model.OTHER.forEach((k, i) => { c.other[k] = (other || [])[i] || 0; });
  return c;
}

test("spy: dollar amounts are read the way students type them", () => {
  const ok = [["", 0], ["  ", 0], ["0", 0], ["12500", 12500], ["12,500", 12500], ["$12,500", 12500], ["$ 12,500", 12500],
    ["12 500", 12500], ["12500.49", 12500], ["12500.5", 12501], ["1,234,567".replace("1,", ""), 234567], ["1000000", 1000000], ["7.", 7]];
  ok.forEach(([text, value]) => assert.deepEqual(model.parseMoney(text), {value, error: null}, JSON.stringify(text)));
  [["-5", "negative"], ["-$500", "negative"], ["-", "invalid"], ["$", "invalid"], ["abc", "invalid"], ["12,50", "invalid"],
    ["1,2345", "invalid"], ["12.5.0", "invalid"], ["1e5", "invalid"], ["1000001", "large"], ["2,000,000", "large"]]
    .forEach(([text, error]) => assert.deepEqual(model.parseMoney(text), {value: null, error}, JSON.stringify(text)));
});

test("spy: the yearly increase is 0 to 15 percent, with one decimal kept", () => {
  [["", 0], ["3", 3], ["3.5", 3.5], ["3.55", 3.6], ["4 %", 4], ["4%", 4], ["15", 15], ["0", 0]]
    .forEach(([text, value]) => assert.deepEqual(model.parseRate(text), {value, error: null}, text));
  [["15.1", "large"], ["20", "large"], ["-1", "invalid"], ["x", "invalid"], ["3,5", "invalid"]]
    .forEach(([text, error]) => assert.deepEqual(model.parseRate(text), {value: null, error}, text));
});

test("spy: sticker price, gift aid, net price and percent covered for one year", () => {
  // 10,000 + 2,000 + 8,000 = 20,000 sticker. Aid 5,000 + 3,000 = 8,000. Net 12,000. 8,000 / 20,000 = 40%.
  const s = model.summary(college([10000, 2000, 8000], [["federal", 5000, true], ["outside", 3000, false]]), 0);
  assert.equal(s.sticker, 20000);
  assert.equal(s.gift, 8000);
  assert.equal(s.net, 12000);
  assert.equal(s.covered, 40);
  assert.equal(s.oneTime, 3000);
  assert.deepEqual(s.groups, {federal: 5000, state: 0, institutional: 0, outside: 3000});
  // 1 / 3 covered rounds to 33%.
  assert.equal(model.summary(college([30000], [["state", 10000, true]]), 0).covered, 33);
});

test("spy: the net price never goes below $0, and percent covered stops at 100", () => {
  const s = model.summary(college([10000], [["institutional", 14000, true]]), 3);
  assert.equal(s.net, 0);
  assert.equal(s.covered, 100);
  assert.equal(s.overCovered, true);
  // Year 4 costs 10,000 × 1.03³ = 10,927.27, still under 14,000, so every year is $0.
  assert.equal(s.fourNet, 0);
});

test("spy: four-year estimate with rising costs, renewable aid every year and one-time aid in year 1 only", () => {
  // Sticker 20,000 at 5%: 20,000, 21,000, 22,050, 23,152.50 (rounds to 23,153; .5 rounds up).
  // Aid: renewable 6,000 every year, one-time 4,000 in year 1. Gift by year: 10,000, 6,000, 6,000, 6,000.
  // Net: 10,000 + 15,000 + 16,050 + 17,153 = 58,203. Sticker total 86,203. Gift total 28,000.
  const s = model.summary(college([20000], [["federal", 6000, true], ["outside", 4000, false]]), 5);
  assert.deepEqual(s.years.map(y => [y.sticker, y.gift, y.net]),
    [[20000, 10000, 10000], [21000, 6000, 15000], [22050, 6000, 16050], [23153, 6000, 17153]]);
  assert.equal(s.fourSticker, 86203);
  assert.equal(s.fourGift, 28000);
  assert.equal(s.fourNet, 58203);
  // With 0%: 4 × 20,000 − (10,000 + 3 × 6,000) = 80,000 − 28,000 = 52,000.
  assert.equal(model.summary(college([20000], [["federal", 6000, true], ["outside", 4000, false]]), 0).fourNet, 52000);
  // The rate keeps one decimal: 2.5% gives year 2 = 20,500.
  assert.equal(model.summary(college([20000], []), 2.5).years[1].sticker, 20500);
});

test("spy: loans and work-study never lower the net price; they only shrink what is left to pay", () => {
  const base = model.summary(college([30000], [["federal", 5000, true]]), 3);
  const borrowed = model.summary(college([30000], [["federal", 5000, true]], [5500, 4000, 2500]), 3);
  assert.equal(borrowed.net, base.net);
  assert.equal(borrowed.fourNet, base.fourNet);
  assert.equal(borrowed.gift, base.gift);
  // 25,000 net − 9,500 loans − 2,500 work-study = 13,000 left.
  assert.equal(borrowed.loans, 9500);
  assert.equal(borrowed.workStudy, 2500);
  assert.equal(borrowed.stillToPay, 13000);
  // More loans than the net price: nothing left, never negative.
  assert.equal(model.summary(college([10000], [], [12000, 0, 0]), 0).stillToPay, 0);
});

test("spy: the lowest net price and lowest four-year estimate, ties, and colleges with no costs", () => {
  const a = college([20000], [["federal", 5000, true]]); // net 15,000
  const b = college([20000], [["federal", 5000, true]]); // net 15,000, tie
  const c = college([30000], [["institutional", 12000, false]]); // net 18,000
  const empty = model.blank("");
  let cmp = model.compare([a, b, c, empty], 3);
  assert.deepEqual(cmp.lowestNet, [0, 1]);
  assert.deepEqual(cmp.lowestFour, [0, 1]);
  assert.equal(cmp.entered, 3);
  assert.equal(cmp.differ, false);
  assert.equal(cmp.maxSticker, 30000);
  // A college with no costs is never "lowest", even though its net price is $0.
  cmp = model.compare([empty, c], 3);
  assert.deepEqual(cmp.lowestNet, [1]);
  assert.deepEqual(model.compare([empty], 3).lowestNet, []);
  assert.equal(model.compare([empty], 3).entered, 0);
});

test("spy: the example teaches its three lessons", () => {
  const list = model.example();
  assert.equal(list.length, 3);
  list.forEach(c => assert.match(c.name, /^Example /));
  const cmp = model.compare(list, 3);
  const [state, priv, out] = cmp.results;
  // State: 12,800 + 3,400 + 7,600 + 4,800 + 1,200 + 1,400 + 2,100 = 33,300; aid 5,000 + 3,200 + 3,000 = 11,200; net 22,100.
  assert.deepEqual([state.sticker, state.gift, state.net, state.covered], [33300, 11200, 22100, 34]);
  // Private: 49,000 + 1,600 + 8,900 + 6,400 + 1,100 + 900 + 1,600 = 69,500; aid 48,700; net 20,800; 70%.
  assert.deepEqual([priv.sticker, priv.gift, priv.net, priv.covered], [69500, 48700, 20800, 70]);
  // Out of state: 51,600; aid 5,000 + 12,000 + 8,000 + 7,000 = 32,000; net 19,600; 62%; one-time 15,000.
  assert.deepEqual([out.sticker, out.gift, out.net, out.covered, out.oneTime], [51600, 32000, 19600, 62, 15000]);
  // Four years at 3%. State: 33,300, 34,299, 35,327.97 → 35,328, 36,387.81 → 36,388; minus 11,200 a year:
  // 22,100 + 23,099 + 24,128 + 25,188 = 94,515.
  assert.equal(state.fourNet, 94515);
  // Out of state: 51,600, 53,148, 54,742.44 → 54,742, 56,384.71 → 56,385; aid 32,000 then 17,000:
  // 19,600 + 36,148 + 37,742 + 39,385 = 132,875.
  assert.equal(out.fourNet, 132875);
  // Lowest first year is the out-of-state university; lowest four years is the state university.
  assert.deepEqual(cmp.lowestNet, [2]);
  assert.deepEqual(cmp.lowestFour, [0]);
  assert.equal(cmp.differ, true);
  // MAP appears only at the two Illinois colleges.
  assert.deepEqual(cmp.results.map(s => s.groups.state), [3200, 3200, 0]);
  // Loans: state 5,500, private 5,500 + 2,500 work-study, out of state 5,500 + 4,000 Parent PLUS.
  assert.deepEqual(cmp.results.map(s => [s.loans, s.workStudy, s.stillToPay]), [[5500, 0, 16600], [5500, 2500, 12800], [9500, 0, 10100]]);
});

test("spy: a college with a cost or award that could not be read is left out of the ranking until it is fixed", () => {
  // The typo "12,5OO" (letter O) is kept as text and the field counts as $0, so the college's net price is not real.
  const a = college([20000], [["federal", 5000, true]]); // net 15,000
  const b = college([30000], [["institutional", 12000, true]]); // net 18,000
  b.costs.tuition = 0; b.raw = {"cost-tuition": "12,5OO"}; // net would look like $0 without the check
  let cmp = model.compare([a, b], 3);
  assert.deepEqual(cmp.results[1].incomplete, ["cost-tuition"]);
  assert.deepEqual(cmp.incomplete, [1]);
  assert.deepEqual(cmp.lowestNet, [0]);
  assert.deepEqual(cmp.lowestFour, [0]);
  assert.equal(cmp.entered, 1);
  assert.equal(cmp.differ, false);
  assert.equal(cmp.maxSticker, 20000);
  // An award amount that could not be read does the same; fields are listed costs first, then awards.
  b.aid[0].id = 7; b.raw["aid-7"] = "abc";
  assert.deepEqual(model.invalidFields(b), ["cost-tuition", "aid-7"]);
  assert.deepEqual(model.compare([b, a], 3).lowestNet, [1]);
  // Only loans or work-study that could not be read: the net price is real, so the college is still ranked.
  b.raw = {"other-workStudy": "2,5OO"};
  b.costs.tuition = 30000;
  cmp = model.compare([a, b], 3);
  assert.deepEqual(cmp.results[1].incomplete, []);
  assert.deepEqual(cmp.results[1].otherIncomplete, ["other-workStudy"]);
  assert.deepEqual(cmp.incomplete, []);
  assert.equal(cmp.entered, 2);
  // Text that can be read (or no raw text at all) changes nothing.
  b.raw = {"cost-fees": "1,500"};
  assert.deepEqual(model.invalidFields(b), []);
  assert.deepEqual(model.invalidFields(model.blank("")), []);
  // With nothing left out, the results are the same as before.
  const list = model.example();
  list.forEach(c => { c.raw = {}; });
  assert.equal(JSON.stringify(model.compare(list, 3)), JSON.stringify(model.compare(model.example(), 3)));
});

test("spy: a yearly increase that could not be read leaves out only the four-year outputs", () => {
  const list = model.example();
  const known = model.compare(list, 3), unknown = model.compare(list, null);
  assert.deepEqual(unknown.lowestNet, known.lowestNet);
  assert.deepEqual(unknown.lowestFour, []);
  assert.equal(unknown.differ, false);
  unknown.results.forEach((s, i) => {
    const k = known.results[i];
    assert.deepEqual([s.sticker, s.gift, s.net, s.covered, s.stillToPay], [k.sticker, k.gift, k.net, k.covered, k.stillToPay]);
    assert.deepEqual([s.years, s.fourSticker, s.fourGift, s.fourNet], [[], null, null, null]);
  });
});

test("spy: money is written $21,500 in both languages", () => {
  [[0, "$0"], [5, "$5"], [999, "$999"], [1000, "$1,000"], [21500, "$21,500"], [1234567, "$1,234,567"], [1234.6, "$1,235"]]
    .forEach(([n, s]) => assert.equal(model.money(n), s));
  assert.equal(model.fieldText(0), "");
  assert.equal(model.fieldText(12500), "12,500");
});

test("spy: the model is pure (no clock, randomness, storage or network)", () => {
  const src = fs.readFileSync(path.join(DIR, "model.js"), "utf8");
  const sandbox = {module: {exports: {}}, Math: Object.create(Math), Date: class { constructor() { throw new Error("clock"); } static now() { throw new Error("clock"); } }};
  sandbox.Math.random = () => { throw new Error("Math.random"); };
  vm.runInNewContext(src, sandbox);
  const alt = sandbox.module.exports;
  assert.equal(JSON.stringify(alt.compare(alt.example(), 3)), JSON.stringify(model.compare(model.example(), 3)));
  ["sticker-price-vs-your-price.js", "model.js", "copy.js"].forEach(f => {
    const s = fs.readFileSync(path.join(DIR, f), "utf8");
    assert.doesNotMatch(s, /localStorage|sessionStorage|indexedDB|document\.cookie|fetch\s*\(|XMLHttpRequest|sendBeacon|history\.(push|replace)State/, f);
  });
});

test("spy: every string the page uses has Mexican Spanish, with the same placeholders and no dashes", () => {
  const copy = loadCopy();
  assert.equal(copy.title, "Sticker Price vs Your Price");
  const es = copy.es;
  Object.keys(es).forEach(k => {
    const ph = s => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.equal(ph(es[k]), ph(k), "placeholders: " + k);
    assert.doesNotMatch(es[k], /[–—]/, k);
    assert.ok(es[k].trim(), "empty Spanish for " + k);
  });
  // Every t("...") string in the script and model example, and every text in the page, has Spanish.
  const js = fs.readFileSync(path.join(DIR, "sticker-price-vs-your-price.js"), "utf8");
  const used = new Set();
  for (const m of js.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + m[1] + '"'));
  for (const m of js.matchAll(/:\s*"([A-Z][^"]+)"/g)) used.add(m[1]);
  for (const m of js.matchAll(/\["(?:yes|no)", "([^"]+)"\]/g)) used.add(m[1]);
  model.example().forEach(c => { used.add(c.name); c.aid.forEach(a => used.add(a.label)); });
  used.forEach(s => assert.ok(Object.hasOwn(es, s), "missing Spanish: " + s));
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8").replace(/<!-- zsa-about -->[\s\S]*<!-- \/zsa-about -->/, "")
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, "").replace(/<head>[\s\S]*<\/head>/, "");
  const texts = html.split(/<[^>]+>/).map(s => s.trim().replace(/&quot;/g, "\"")).filter(s => /[A-Za-z]{2}/.test(s));
  const skip = new Set(["ZornScience", "CC BY-NC-SA 4.0", "collegescorecard.ed.gov", "studentaid.gov"]);
  texts.forEach(s => { if (!skip.has(s)) assert.ok(Object.hasOwn(es, s), "missing Spanish for page text: " + s); });
  for (const m of html.matchAll(/aria-label="([^"]+)"/g)) assert.ok(Object.hasOwn(es, m[1]), "missing Spanish for aria-label: " + m[1]);
});

test("spy: real colleges' published costs match each college's own page, with source and date", () => {
  // Each college's published 2026-27 lines, as its own cost of attendance page shows them (checked 2026-12-11):
  // JJC: tuition and fees $4,590 (30 credit hours at $118 + $35), housing and food $5,426, books $1,800,
  //   transportation $2,070, personal $2,680, loan fees $52, total $16,618.
  // NIU: tuition $11,010, fees $3,390, living expenses $15,046, books $632, transportation $2,160, personal $1,560,
  //   loan fees $74, total $33,872.
  // UIC: tuition $11,652, fees $5,068, housing and food $17,800, books $1,400, transportation $1,526, personal $4,500,
  //   loan fees $70 (no printed total: $42,016 is the sum of its lines).
  // UIUC: tuition $13,252, fees $5,182, food and housing $15,858, books $1,200, other $2,500, total $37,992.
  const expected = {
    jjc: {sticker: 16566, total: 16618, host: "jjc.edu", tuition: 3540, fees: 1050},
    niu: {sticker: 33798, total: 33872, host: "niu.edu", tuition: 11010, fees: 3390},
    uic: {sticker: 41946, total: 42016, host: "financialaid.uic.edu", tuition: 11652, fees: 5068},
    uiuc: {sticker: 37992, total: 37992, host: "www.cost.illinois.edu", tuition: 13252, fees: 5182}
  };
  assert.deepEqual(model.PUBLISHED.map(p => p.key), ["jjc", "niu", "uic", "uiuc"]);
  assert.ok(model.PUBLISHED.length <= model.MAX_COLLEGES, "Start with real colleges fits in the college limit");
  model.PUBLISHED.forEach(p => {
    const e = expected[p.key];
    const c = model.published(p.key);
    assert.equal(model.sticker(c), e.sticker, p.key + " sticker price");
    assert.equal(model.sticker(c) + p.loanFees, p.total, p.key + " costs plus loan fees equal the college's total");
    assert.equal(p.total, e.total, p.key + " total");
    assert.equal(c.costs.tuition, e.tuition, p.key + " tuition");
    assert.equal(c.costs.fees, e.fees, p.key + " fees");
    assert.equal(c.costs.food, 0, p.key + " housing and food are one amount, under Housing");
    assert.ok(p.notes.includes("housingFood"), p.key + " says so");
    assert.equal(new URL(p.source).protocol, "https:");
    assert.equal(new URL(p.source).hostname, e.host, p.key + " source is the college's own site");
    assert.match(p.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(p.year, /^\d{4}-\d{2}$/);
    assert.ok(["district-family", "resident-campus"].includes(p.who));
    assert.equal(c.name, p.name);
    assert.equal(c.source, p.key);
    assert.deepEqual(c.aid, [], p.key + " has no aid: aid comes from the student's own offer");
    model.OTHER.forEach(k => assert.equal(c.other[k], 0));
    assert.equal(model.summary(c, 3).net, e.sticker, p.key + " net price equals the sticker price until aid is typed");
  });
  assert.equal(model.published("nope"), null);
  assert.equal(model.publishedInfo("nope"), null);
  // A fresh copy each time: changing one never changes the data.
  model.published("jjc").costs.tuition = 1;
  assert.equal(model.published("jjc").costs.tuition, 3540);
});
