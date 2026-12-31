"use strict";
// Wording fixes of December 31, 2026 in the AP Chemistry sets, the ACT question generator and ACT Reading.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const M = require("../../shared/zsa-practice-model.js");
const root = path.join(__dirname, "../..");
const banks = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((u) => require("../../apchem-unit" + u + "-practice/data.js"));
const find = (id) => banks[Number(id[0]) - 1].questions.find((q) => q.id === id);
const label = (q, lang) => banks[Number(q.id[0]) - 1].units.find((u) => u.id === q.unit).label[lang];

test("a question whose unit list offers another fair unit names the one it wants, in both languages", () => {
  // [question, unit, the same amount in another unit of the list]
  const named = [["6.1-5", "J", "0.850", "kJ"], ["6.1-6", "kJ", "-1250", "J"], ["6.3-6", "J", "-1.05", "kJ"], ["6.4-6", "J", "-1.25", "kJ"],
    ["6.5-5", "kJ", "1500", "J"], ["6.5-6", "kJ", "-4070", "J"], ["6.6-5", "kJ", "-13800", "J"], ["3.1-6", "kJ", "10200", "J"],
    ["3.5-5", "J/mol", "3.74", "kJ/mol"], ["3.4-2", "atm", "258", "kPa"]];
  for (const [id, unit, other, otherUnit] of named) {
    const q = find(id);
    assert.equal(q.unit, unit, id);
    assert.match(q.prompt.en, new RegExp("\\bin " + unit.replace("/", "\\/") + "(,|\\b)"), id);
    assert.match(q.prompt.es, new RegExp("\\ben " + unit.replace("/", "\\/") + "(,|\\b)"), id);
    assert.equal(M.inspect(q, q.display, unit).correct, true, id);
    // The checker does not convert units. That is why the prompt has to say which one.
    assert.equal(M.inspect(q, other, otherUnit).correct, false, id);
  }
  for (const id of ["1.1-3", "5.7-6"]) {
    const q = find(id);
    assert.ok(q.prompt.en.endsWith("Choose " + label(q, "en") + " as the unit."), id);
    assert.ok(q.prompt.es.endsWith("Elige " + label(q, "es") + " como unidad."), id);
    assert.equal(M.inspect(q, q.display, q.unit).correct, true, id);
  }
  // 0.08206, not 0.0821, gives the keyed 2.54 atm.
  assert.match(find("3.4-2").prompt.en, /Use R = 0\.08206 L·atm\/\(mol·K\)\.$/);
  assert.equal((0.2 * 0.08206 * 310 / 2).toFixed(2), "2.54");
});

test("no step of a worked solution starts in the middle of a number and its unit", () => {
  // The splitter of shared/zsa-practice.js, read from the file so the two cannot drift apart.
  const source = fs.readFileSync(path.join(root, "shared/zsa-practice.js"), "utf8").match(/function sentencesOf\(text\) \{[\s\S]*?\n    \}/)[0];
  const sentencesOf = new Function(source + "; return sentencesOf;")();
  assert.equal(sentencesOf("I = 600. C / 300. s = 2.00 A.").length, 2, "the check can see the fault");
  for (const bank of banks) for (const q of bank.questions) for (const lang of ["en", "es"]) {
    const steps = sentencesOf(q.explanation[lang]);
    steps.forEach((step, i) => {
      if (i && /\d\.$/.test(steps[i - 1])) assert.doesNotMatch(step, /^(?:[ACJKLMNV]|Pa|Hz)(?:$|[.,;/·)]| [/=×])/, q.id + " " + lang + ": " + steps[i - 1] + " | " + step);
    });
  }
});

test("Spanish says sin unidades the way a teacher would", () => {
  for (const bank of banks) for (const q of bank.questions) for (const text of [q.prompt.es, q.explanation.es]) assert.doesNotMatch(text, /us(?:a|ando) sin unidades/i, q.id);
});

test("a number that is copied from the question carries three significant figures", () => {
  for (const id of ["2.2-1", "2.2-2", "2.2-3"]) for (const lang of ["en", "es"]) assert.match(find(id).prompt[lang], /−350\. kJ\/mol/, id);
  for (const lang of ["en", "es"]) assert.match(find("6.1-5").prompt[lang], /\b850\. J\b/);
  assert.equal(M.inspect(find("2.2-2"), "350.", "kJ/mol").precisionOK, true);
  assert.equal(M.inspect(find("6.1-5"), "850.", "J").precisionOK, true);
});

test("ACT question generator: each corrected family makes sense", () => {
  const bank = require("../../act-question-generator/tools/bank.js");
  const family = (subject, skill) => bank[subject].filter((q) => q.skill === skill);
  const pronoun = family("english", "Pronoun clarity");
  assert.equal(pronoun.length, 10);
  for (const q of pronoun) {
    assert.ok(q.context.endsWith("They asked whether it could be enlarged."), q.id);
    assert.ok(!q.choices.some((c) => q.context.includes(c)), q.id + ": the answer must not already stand in the question");
  }
  const clauses = family("english", "Restrictive clauses");
  assert.equal(clauses.length, 10);
  for (const q of clauses) {
    const items = q.context.match(/^Only some (.+) were damaged\./)[1];
    assert.ok(!["broken lamps", "storm drains", "observations", "interviews"].includes(items), q.id);
    assert.equal(q.choices[q.answer], items + " that");
  }
  const all = JSON.stringify(bank);
  assert.doesNotMatch(all, /dry film mass|3\/5 = 3\/5/);
  for (const q of bank.science) if (/^(Surface coating|Sound barrier|Solar collector|Electrode trial|Adhesive study)\./.test(q.context)) {
    assert.doesNotMatch(q.context + q.prompt + q.choices.join() + q.explanation, /starting sample|sample amount/, q.id);
    if (q.skill === "Fair comparisons") assert.equal(q.choices[q.answer], "To prevent other conditions from confounding treatment comparisons.");
  }
});

test("ACT Reading states the overtime law and the eye's cells correctly", () => {
  const text = fs.readFileSync(path.join(root, "act/bank-reading.js"), "utf8");
  assert.match(text, /which required many employers to pay overtime after forty-four hours a week/);
  assert.match(text, /"It eventually required overtime pay for many workers after forty hours a week\."\], answer: 3,/);
  assert.match(text, /human eyes have three types of cone cells, the cells that sense color\. With three types,/);
  assert.doesNotMatch(text, /three types of light-sensitive cell/);
});
