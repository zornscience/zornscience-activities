"use strict";
// shared/zsa-labkit.js: the pieces Pedigree Detective and the Codon Translator and Mutation Lab share. The DOM parts
// (word banks, sentence cards, Copy my data, the language switch) are covered by both labs' browser specs.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const kit = require("../../shared/zsa-labkit.js");
const ROOT = path.join(__dirname, "..", "..");

const USERS = fs.readdirSync(ROOT).filter(d => fs.existsSync(path.join(ROOT, d, "index.html")) && /zsa-labkit\.js/.test(fs.readFileSync(path.join(ROOT, d, "index.html"), "utf8")));
test("labkit: the labs that load it", () => {
  assert.deepEqual(USERS.sort(), ["angular-momentum-lab", "biomolecules-lab", "building-elements-lab", "chi-square-genetics-lab", "circular-gravity-lab", "codon-lab", "crucible-oxide-lab", "elevator-lab", "energy-pyramid-lab", "fluid-flow-lab", "freezing-point-lab", "gas-discharge-lab", "gel-electrophoresis-lab", "hardy-weinberg-lab", "homeostasis-lab", "initial-rates-lab", "ion-ratio-lab", "isotope-lab", "liquid-properties-lab", "meiosis-lab", "metals-reactivity-lab", "microscope-lab", "mission-planner", "mixture-sorting-lab", "molar-volume-lab", "osmosis-equilibrium-lab", "pedigree-lab", "photoelectric-lab", "population-growth-lab", "series-plating-lab", "stoichiometry-yield-lab", "torque-rotation-lab", "water-potential-lab", "water-safe-lab", "work-energy-lab"]);
});
test("labkit: every lab that loads it has Mexican Spanish for each of its strings", () => {
  for (const lab of USERS) {
    const data = require(path.join(ROOT, lab, "data.js"));
    for (const s of kit.STRINGS) assert.ok(Object.hasOwn(data.copy.es, s), lab + ": " + s);
  }
});
test("labkit: the data text is two tab separated columns, one row per line", () => {
  assert.equal(kit.dataText([["Gene", "ATG GCT"], ["Claim", "It\tworks\nwell"]]), "Gene\tATG GCT\nClaim\tIt works well");
});
test("labkit: blanks", () => {
  assert.equal(kit.blank(undefined), "____");
  assert.equal(kit.blank(null), "____");
  assert.equal(kit.blank(""), "____");
  assert.equal(kit.blank("0"), "0");
});
test("labkit: the back link is the lesson, its /es/ twin, or a safe from= on zornscience.org", () => {
  const lesson = "https://zornscience.org/science/biology/unit-9-dna-and-gene-expression/mutations/";
  assert.equal(kit.backLink(lesson, "en", null), lesson);
  assert.equal(kit.backLink(lesson, "es", null), "https://zornscience.org/es/science/biology/unit-9-dna-and-gene-expression/mutations/");
  assert.equal(kit.backLink(lesson, "en", "https://zornscience.org/science/biology/x/"), "https://zornscience.org/science/biology/x/");
  for (const bad of ["https://evil.example/", "http://zornscience.org/x/", "https://zornscience.org:8443/x/", "https://a:b@zornscience.org/", "javascript:alert(1)", "not a url", "https://zornscience.org.evil.example/"]) {
    assert.equal(kit.backLink(lesson, "en", bad), lesson, bad);
  }
});
