'use strict';
// Calorimetry & Enthalpy Lab 1.5.0: the hot and cold water experiment and the calorimeter the student builds.
const {test} = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const M = require('../../calorimetry-lab/model.js');
const ES = require('../../calorimetry-lab/data.js').copy.es;
const read = file => fs.readFileSync(path.join(__dirname, '../../calorimetry-lab', file), 'utf8');
const REAL = Object.keys(M.CUPS).filter(cup => cup !== 'ideal');
const close = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance, a + ' is not ' + b);

// Each experiment: the contents' heat capacity, the ideal final temperature, the start, and the heat given off for a final reading.
const mix = (hot, th, cold, tc) => ({contents: (hot + cold) * 4.184, ideal: M.metal(hot, 4.184, th, cold, tc), start: tc, given: final => hot * 4.184 * (final - th), solution: cold * 4.184});
const metal = (m, c, tm, w, tw) => ({contents: m * c + w * 4.184, ideal: M.metal(m, c, tm, w, tw), start: tw, given: final => m * c * (final - tm), solution: w * 4.184});
const acid = (av, ac, bv, bc, t) => { const s = M.neutral(av, ac, bv, bc, t); return {contents: (av + bv) * 4.184, ideal: s.final, start: t, given: () => -s.q, solution: (av + bv) * 4.184}; };
const RUNS = [mix(100, 70, 100, 22), mix(25, 40, 200, 5), mix(200, 95, 25, 35), metal(50, .385, 90, 100, 22), metal(200, .897, 5, 25, 35), acid(50, 1, 50, 1, 22), acid(10, .1, 200, 2, 35)];
const run = (r, cup, lid) => M.calorimeter(r.contents, r.ideal, r.start, cup, lid);

test('equal masses of hot and cold water end halfway between their temperatures', () => {
  close(M.metal(100, 4.184, 70, 100, 22), 46);
  close(M.metal(100, 4.184, 80, 300, 20), 35);
});

test('perfect insulation keeps the final temperature and the trace the lab had before', () => {
  for (const r of RUNS) for (const lid of [true, false]) {
    const c = run(r, 'ideal', lid);
    assert.equal(c.final, r.ideal); close(c.cupHeat, 0); close(c.roomHeat, 0);
    for (const time of [0, .2, 5, 20, 39.8]) close(c.temp(time), r.start + (r.ideal - r.start) * (1 - Math.exp(-time / 5)), 1e-9);
    assert.equal(c.temp(40), r.ideal);
  }
});

test('the heat given off, gained, taken by the cup and passed to the room adds up to 0', () => {
  for (const r of RUNS) for (const cup of Object.keys(M.CUPS)) for (const lid of [true, false]) {
    const c = run(r, cup, lid);
    close(r.given(c.final) + r.solution * (c.final - r.start) + c.cupHeat + c.roomHeat, 0);
  }
});

test('a lid helps every cup, and foam beats paper and paper beats glass', () => {
  for (const r of [RUNS[0], RUNS[3], RUNS[5]]) {
    const loss = (cup, lid) => r.ideal - run(r, cup, lid).final;
    for (const cup of REAL) { assert.ok(loss(cup, true) > 0); assert.ok(loss(cup, false) > loss(cup, true), cup); }
    for (const lid of [true, false]) {
      const order = ['foam2', 'foam1', 'paper', 'glass'].map(cup => loss(cup, lid));
      assert.deepEqual(order, order.slice().sort((a, b) => a - b));
    }
  }
});

test('nothing changes when everything starts at room temperature, and a cold cup warms toward the room', () => {
  for (const cup of REAL) {
    close(M.calorimeter(836.8, M.ROOM, M.ROOM, cup, false).final, M.ROOM);
    const cold = M.calorimeter(836.8, 10, 10, cup, false);
    assert.ok(cold.final > 10 && cold.final < M.ROOM); assert.ok(cold.roomHeat < 0);
  }
});

test('the trace starts at the initial reading and ends at the final one', () => {
  for (const r of RUNS) for (const cup of REAL) {
    const c = run(r, cup, true);
    // A cup away from room temperature starts to change at once, so only the first instant is fixed.
    close(c.temp(0), r.start); assert.equal(c.temp(40), c.final); close(c.temp(39.999), c.final, .05);
  }
});

test('every cup in the menu is in the model and has both names, and the new text has Spanish with the same slots', () => {
  const html = read('index.html'), lab = read('lab.js');
  const menu = html.match(/<select id="cup"[^>]*>(.*?)<\/select>/)[1];
  assert.deepEqual([...menu.matchAll(/value="(\w+)"/g)].map(x => x[1]), ['ideal', 'foam2', 'foam1', 'paper', 'glass']);
  assert.deepEqual(Object.keys(M.CUPS).sort(), ['foam1', 'foam2', 'glass', 'ideal', 'paper']);
  const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
  const strings = [...lab.matchAll(/'((?:[^'\\\n]|\\.){12,})'/g)].map(x => x[1]).filter(s => /^[A-Z][a-z]+ .*[a-z]/.test(s));
  assert.ok(strings.length > 50, String(strings.length));
  for (const s of strings) { assert.ok(Object.hasOwn(ES, s), 'Spanish for: ' + s); assert.equal(slots(ES[s]), slots(s), s); assert.doesNotMatch(ES[s], /\d,\d|[–—]/, s); }
});
