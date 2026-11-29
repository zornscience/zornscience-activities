"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const m = require(path.join(__dirname, "..", "..", "nuclear-stability", "model.js"));

// Independent reference: the stable nuclides of Z = 1 to 20, written as element symbol and mass number.
const STABLE = "H-1 H-2 He-3 He-4 Li-6 Li-7 Be-9 B-10 B-11 C-12 C-13 N-14 N-15 O-16 O-17 O-18 F-19 Ne-20 Ne-21 Ne-22 Na-23 " +
  "Mg-24 Mg-25 Mg-26 Al-27 Si-28 Si-29 Si-30 P-31 S-32 S-33 S-34 S-36 Cl-35 Cl-37 Ar-36 Ar-38 Ar-40 K-39 K-41 " +
  "Ca-40 Ca-42 Ca-43 Ca-44 Ca-46";

test("nuclear stability: exactly the 45 stable nuclides of the first 20 elements are stable", () => {
  const expected = new Set(STABLE.split(" "));
  const found = new Set();
  for (let z = 1; z <= m.MAX_Z; z++) {
    for (let n = 0; n <= m.MAX_N; n++) {
      if (m.classify(z, n).status === "stable") found.add(m.element(z).symbol + "-" + (z + n));
    }
  }
  assert.equal(expected.size, 45);
  assert.deepEqual([...found].sort(), [...expected].sort());
  assert.equal(m.stableList().length, 45);
});

test("nuclear stability: well-known radioactive isotopes and the reasons given", () => {
  assert.deepEqual(m.classify(6, 8), {status: "radioactive", reason: "many"});   // carbon-14
  assert.deepEqual(m.classify(1, 2), {status: "radioactive", reason: "many"});   // tritium
  assert.deepEqual(m.classify(7, 6), {status: "radioactive", reason: "few"});    // nitrogen-13
  assert.deepEqual(m.classify(4, 4), {status: "radioactive", reason: "few"});    // beryllium-8
  assert.deepEqual(m.classify(19, 21), {status: "radioactive", reason: "gap"});  // potassium-40
  assert.deepEqual(m.classify(20, 28), {status: "radioactive", reason: "many"}); // calcium-48
  assert.deepEqual(m.classify(0, 3), {status: "none", reason: null});
});

test("nuclear stability: element names in English and Spanish", () => {
  assert.equal(m.element(9).en, "fluorine");
  assert.equal(m.element(9).es, "flúor");
  assert.equal(m.element(19).symbol, "K");
  assert.equal(m.element(20).es, "calcio");
  assert.equal(m.element(0), null);
  assert.equal(m.element(21), null);
});

test("nuclear stability: every challenge target is in range and matches its explanation", () => {
  // The challenge data lives in data.js; read it as text and check the targets against the reference.
  const src = require("node:fs").readFileSync(path.join(__dirname, "..", "..", "nuclear-stability", "data.js"), "utf8");
  const targets = [...src.matchAll(/\{z: (\d+), n: \[([\d, ]+)\]/g)].map(r => ({z: Number(r[1]), n: r[2].split(",").map(Number)}));
  assert.equal(targets.length, 6);
  const expectStatus = ["stable", "radioactive", "radioactive", "stable", "stable", "stable"];
  targets.forEach((tg, i) => tg.n.forEach(n => assert.equal(m.classify(tg.z, n).status, expectStatus[i], "challenge " + (i + 1))));
  // Challenge 2: carbon-14 is the first radioactive carbon above carbon-12.
  assert.equal(m.classify(6, 7).status, "stable");
  // Challenge 5: fluorine-19 is the only stable fluorine.
  assert.deepEqual(m.stableNeutrons(9), [10]);
  // Challenge 6: argon-40 is the heaviest stable argon.
  assert.equal(Math.max(...m.stableNeutrons(18)), 22);
});
