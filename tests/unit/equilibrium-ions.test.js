'use strict';
// Equilibrium Sandbox 1.5.0: the ion system, Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ (equilibrium-lab/model.js ions, equilibrium-lab/ions.js).
const {test} = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const M = require('../../equilibrium-lab/model.js').ions;
const ES = require('../../equilibrium-lab/data.js').copy.es;
const read = file => fs.readFileSync(path.join(__dirname, '../../equilibrium-lab', file), 'utf8');
const close = (a, b, tolerance) => assert.ok(Math.abs(a - b) < tolerance, a + ' is not ' + b);
const settle = (s, seconds = 60) => { for (let i = 0; i < seconds * 4; i++) { s = M.advance(s, .25); for (const k of ['fe', 'scn', 'complex', 'ag', 'solid']) assert.ok(s[k] >= 0, k); } return s; };

test('the start is at equilibrium: Qc = Kc = 140 and equal rates', () => {
  const s = M.start(), r = M.rates(s);
  close(M.quotient(s), 140, 1e-6); close(M.K(298), 140, 1e-9); close(r.forward, r.reverse, 1e-12);
  close(settle(s).complex, s.complex, 1e-12);
  // Worked here: x / ((0.0020 - x)(0.0015 - x)) = 140 gives x = 0.000290 mol/L.
  close(s.complex / s.v, .00029, 1e-6);
});

test('iron, thiocyanate and silver are conserved, and the system returns to Kc', () => {
  for (const salt of ['fe', 'scn', 'ag', 'none']) for (const t of [278, 298, 348]) {
    let s = {...M.add(M.start(), salt, 5e-5), t};
    s = settle(s);
    close(s.fe + s.complex, 2e-4 + (salt === 'fe' ? 5e-5 : 0), 1e-12);
    close(s.scn + s.complex + s.solid, 1.5e-4 + (salt === 'scn' ? 5e-5 : 0), 1e-12);
    close(s.ag + s.solid, salt === 'ag' ? 5e-5 : 0, 1e-12);
    close(M.quotient(s) / M.K(t), 1, 1e-3);
  }
});

test('each salt moves Qc and the red product the right way, and KNO3 does nothing', () => {
  const s = M.start(), after = salt => { const x = M.add(s, salt, 5e-5); return [Math.sign(Number((M.quotient(x) - 140).toFixed(6))), settle(x).complex - s.complex]; };
  for (const [salt, q, shift] of [['fe', -1, 1], ['scn', -1, 1], ['ag', 1, -1]]) { const [sign, change] = after(salt); assert.equal(sign, q, salt); assert.ok(change * shift > 0, salt); }
  const [sign, change] = after('none'); assert.equal(sign, 0); close(change, 0, 1e-12);
});

test('the forward reaction is exothermic: heating lowers Kc and the red, cooling raises both', () => {
  assert.ok(M.K(278) > M.K(298) && M.K(298) > M.K(348));
  const s = M.start();
  assert.ok(settle({...s, t: 348}).complex < s.complex); assert.ok(settle({...s, t: 278}).complex > s.complex);
});

test('more Ag+ than SCN- takes all of it, and new SCN- then goes into the solid', () => {
  let s = M.start();
  for (let i = 0; i < 4; i++) s = M.add(s, 'ag', 5e-5);
  s = settle(s, 120);
  close(s.solid, 1.5e-4, 1e-10); close(s.complex, 0, 1e-10); assert.equal(s.scn, 0); close(s.ag, 5e-5, 1e-10);
  assert.equal(M.add(s, 'scn', 2e-5).scn, 0);
});

test('every sentence of the ion system has Spanish with the same slots and no decimal commas', () => {
  const lab = read('ions.js'), html = read('index.html');
  const strings = [...lab.matchAll(/"((?:[^"\\\n]){3,})"/g)].map(x => x[1]).filter(s => /^[A-Z][A-Za-z³⁺⁻₃()]* .*[a-z]/.test(s) || /^(START|NOW|time_s.*)$/.test(s));
  assert.ok(strings.length > 20, String(strings.length));
  const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings) { assert.ok(Object.hasOwn(ES, s), 'Spanish for: ' + s); assert.equal(slots(ES[s]), slots(s), s); assert.doesNotMatch(ES[s], /\d,\d|[–—]/, s); }
  assert.deepEqual([...html.match(/<select id="ion-salt">(.*?)<\/select>/)[1].matchAll(/value="(\w+)"/g)].map(x => x[1]), ['fe', 'scn', 'ag', 'none']);
  assert.doesNotMatch(lab, /innerHTML|\bwindow\.\w+\s*=[^=]|globalThis/);
});
