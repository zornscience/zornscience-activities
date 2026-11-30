// The start screen's skill cards on the 24 question-set practice pages: written into each page's HTML (English) by
// tools/build-practice.js from the page's data.js and shared/zsa-practice.js, so they are there at first paint.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {spawnSync} = require("node:child_process");
const M = require("../../shared/zsa-practice-model.js");
const engine = require("../../shared/zsa-practice.js");
const tool = require("../../tools/build-practice.js");

const ROOT = path.join(__dirname, "../..");
const read = slug => fs.readFileSync(path.join(ROOT, slug, "index.html"), "utf8");
const PAGES = fs.readdirSync(ROOT).filter(d => /^(qs-.+-practice|apchem-unit\d-practice)$/.test(d)).sort();
function bankOf(slug) {
  const bank = require(path.join(ROOT, slug, "data.js"));
  return typeof bank === "function" ? bank(M) : bank;
}

test("every practice page has the cards tools/build-practice.js writes (node tools/build-practice.js --check)", () => {
  const run = spawnSync(process.execPath, [path.join(ROOT, "tools/build-practice.js"), "--check"], {cwd:ROOT, encoding:"utf8"});
  assert.equal(run.status, 0, run.stderr + " (run node tools/build-practice.js)");
  assert.deepEqual(tool.pages(), PAGES);
  assert.equal(PAGES.length, 24);
  for (const slug of PAGES) assert.equal(tool.build(read(slug), slug), read(slug), slug + " (run node tools/build-practice.js)");
});

test("a page whose cards are missing or stale is out of date", () => {
  const slug = "qs-percents-practice", html = read(slug);
  const empty = html.replace(/<!-- zsa-practice-cards -->[\s\S]*<!-- \/zsa-practice-cards -->/, "<legend>Choose a skill to practice</legend>");
  assert.notEqual(empty, html);
  assert.equal(tool.build(empty, slug), html, "the build writes the cards into an empty fieldset");
  assert.notEqual(tool.build(html.replace("12 questions", "11 questions"), slug), html.replace("12 questions", "11 questions"));
});

test("each page's cards: Mixed review, then one card per topic in order, the first topic chosen, inside the topic fieldset", () => {
  for (const slug of PAGES) {
    const html = read(slug), bank = bankOf(slug), prefix = html.match(/data-zsa-practice="([^"]+)"/)[1];
    const generated = typeof bank.generate === "function";
    const block = html.match(new RegExp('<fieldset id="' + prefix + '-topic" class="zsa-practice-skills"><!-- zsa-practice-cards -->([\\s\\S]*?)<!-- /zsa-practice-cards --></fieldset>'));
    assert.ok(block, slug + ": cards inside the fieldset");
    const values = [...block[1].matchAll(/<input type="radio" name="([^"]+)" value="([^"]+)"/g)];
    assert.deepEqual(values.map(m => m[2]), ["mixed"].concat(bank.topics.map(t => t.id)), slug);
    assert.ok(values.every(m => m[1] === prefix + "-topic"), slug + ": one radio group");
    assert.deepEqual([...block[1].matchAll(/value="([^"]+)"[^>]*\schecked>/g)].map(m => m[1]), [bank.topics[0].id], slug + ": first topic chosen");
    assert.match(block[1], new RegExp("<legend class=\"zsa-practice-legend\">" + (generated ? "Choose a skill to practice" : "Choose a topic to practice") + "</legend>"));
    // A generated skill without an authored summary carries the kinds of question it asks, so the page never samples.
    const kinds = [...block[1].matchAll(/<label class="zsa-practice-skill" data-zsa-kinds="([^"]*)"><input type="radio" name="[^"]+" value="([^"]+)"/g)];
    assert.deepEqual(kinds.map(m => m[2]), generated ? bank.topics.filter(t => !t.summary).map(t => t.id) : [], slug + ": kinds");
    for (const [, found, id] of kinds) {
      assert.match(found, /^(?=\w)(?:numeric(?: units)?)?(?: ?formula)?(?: ?mc)?$/, slug + " " + id);
      assert.equal(found, engine.sampleKinds(bank, id));
    }
  }
});

test("the English and Spanish words of every card, each language's markup holding only its own words", () => {
  for (const slug of PAGES) {
    const bank = bankOf(slug), kindsOf = topic => engine.sampleKinds(bank, topic.id);
    const en = engine.startWords(bank, M, "en", kindsOf), es = engine.startWords(bank, M, "es", kindsOf);
    assert.equal(en.cards.length, bank.topics.length + 1);
    for (const words of [en, es]) for (const card of words.cards) {
      assert.ok(card.name && card.count, slug + " " + card.value);
      if (card.value !== "mixed" && bankOf(slug).topics.find(t => t.id === card.value).summary) assert.ok(card.about);
    }
    // Spanish reads as Spanish: no English interface words left on any card.
    for (const card of es.cards) assert.doesNotMatch(card.about + " " + card.count, /\b(?:questions?|typed|answers?|multiple choice|every|with units)\b/i, slug + " " + card.value);
    const html = engine.startMarkup("p", bank, M, "en", kindsOf, bank.topics[0].id);
    for (const card of en.cards) assert.ok(html.includes(">" + card.count + "<"), slug + ": English count for " + card.value);
    assert.doesNotMatch(html, /data-zsa-alt|zsa-practice-sizer/, slug + ": no hidden Spanish in the English cards");
    const spanish = engine.startMarkup("p", bank, M, "es", kindsOf, bank.topics[0].id);
    for (const card of es.cards) assert.ok(spanish.includes(">" + card.count + "<"), slug + ": Spanish count for " + card.value);
  }
});
