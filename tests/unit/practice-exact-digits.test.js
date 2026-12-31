// Questions that only move the decimal point (scientific notation, metric prefixes, percent to decimal): every digit of a
// typed answer must match. They used to accept one more digit that was one off, such as 1.1 x 10^8 for 1 x 10^8. And the
// article before a number: "An 11 kg cart".
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const M = require("../../shared/zsa-practice-model.js");
const {rng} = require("../support/qs-checks.js");
const root = path.join(__dirname, "../..");
const sets = fs.readdirSync(root).filter(d => /^qs-.*-practice$/.test(d));
const bank = name => require(path.join(root, name, "data.js"))(M);
const MOVES = {"qs-scientific-notation-practice": ["sb", "ss", "pb", "ps"], "qs-metric-prefixes-practice": ["dn", "up", "sc"], "qs-percents-practice": ["cd", "cp"]};

for (const [name, keys] of Object.entries(MOVES)) test(name + ": every digit must match where only the decimal point moves", () => {
  const b = bank(name);
  for (const key of keys) {
    const g = b.generators.find(x => x.key === key), random = rng(3);
    for (let i = 0; i < 200; i++) {
      const q = b.rebuild([key].concat(g.make(random)).join("|"));
      const typed = q.display.match(/^([\d.]+)(.*)$/), digits = typed[1], tail = typed[2];
      assert.ok(M.judge(q, q.display).correct, q.id + " " + q.display);
      for (const last of ["1", "9"]) {
        const wrong = (digits.includes(".") ? digits + last : digits + "." + last) + tail;
        assert.equal(M.judge(q, wrong).correct, false, q.id + " " + wrong);
      }
      // More zeros are the same number.
      const zero = (digits.includes(".") ? digits + "0" : digits + ".0") + tail;
      assert.ok(M.judge(q, zero).correct, q.id + " " + zero);
    }
  }
});

test("the answers named in the check: 1.1 x 10^8, 1100 and 0.0011", () => {
  const b = bank("qs-scientific-notation-practice");
  const ask = (id, right, wrong) => { const q = b.rebuild(id); assert.ok(M.judge(q, right).correct, right); assert.equal(M.judge(q, wrong).correct, false, wrong); };
  ask("pb|1|3|", "1000", "1100"); ask("ps|1|-3|", "0.001", "0.0011"); ask("sb|100000000|", "1 x 10^8", "1.1 x 10^8");
});

test("a calculated answer still takes a cut-off calculator value", () => {
  // 254.79 to 2 figures: 260 is wrong, 250 right, and longer values that round there are right.
  const q = {type: "numeric", answer: "254.79", precision: {sf: 3}, unit: null, accept: [], check: {sf: "advice"}};
  for (const typed of ["255", "254.8", "254.79", "254.7"]) assert.ok(M.judge(q, typed).correct, typed);
  assert.equal(M.judge(q, "253").correct, false);
});

test("a or an before a number is the word a reader says", () => {
  for (const [text, want] of [["A 11 kg cart", "An 11 kg cart"], ["A 8.91 g key", "An 8.91 g key"], ["A 18.3 L tank", "An 18.3 L tank"], ["A 854 g cart", "An 854 g cart"], ["Look. A 11,000 kg truck", "Look. An 11,000 kg truck"], ["pushes a 80 N box", "pushes an 80 N box"],
    ["A 110 g cart", "A 110 g cart"], ["A 1.8 kg cart", "A 1.8 kg cart"], ["A 180 g cart", "A 180 g cart"], ["A 0.8 m bar", "A 0.8 m bar"], ["A 7 kg cart", "A 7 kg cart"], ["At 5 A 8 volts", "At 5 A 8 volts"]]) assert.equal(M.article(text), want);
  let changed = 0;
  for (const name of sets) {
    const b = bank(name);
    for (const g of b.generators) {
      const random = rng(5);
      for (let i = 0; i < 100; i++) {
        const params = g.make(random), q = b.rebuild([g.key].concat(params).join("|")), plain = g.build(params.map(String));
        for (const t of [q.prompt.en, q.explanation.en, ...(q.choices || []).flatMap(c => [c.text.en, c.why.en])]) assert.doesNotMatch(t, /\b[Aa] (8|1[18](?!\d))/, q.id);
        if (q.prompt.en !== plain.prompt.en) { changed++; assert.equal(q.prompt.en.replace(/\b([Aa])n (?=\d)/g, "$1 "), plain.prompt.en, "only the article changes"); }
        assert.equal(q.prompt.es, plain.prompt.es, "Spanish stays as written");
      }
    }
  }
  assert.ok(changed > 20, "the sets do ask such questions: " + changed);
});
