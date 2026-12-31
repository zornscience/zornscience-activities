"use strict";
const test = require('node:test');
const assert = require('node:assert/strict');
const {evaluate, fraction, fixed, joiner} = require('../../scientific-calculator/engine.js');
const open = require('../support/calculator-page.js');
const after = (...keys) => { const c = open(); c.press(...keys); return c; };
test('calculator respects precedence, implicit multiplication, mixed fractions and scientific notation', () => {
  for (const [expression, expected] of [['2+3*4',14], ['6×(4+3)',42], ['1_2+3_4',1.25], ['2_1_3',7/3], ['−2^2',-4], ['2^3^2',512], ['2(3+4)',14], ['1E−3',.001], ['3root(-8)',-2], ['5nCr2',10], ['8nPr3',336], ['4!',24], ['log(1000)',3]]) {
    assert.ok(Math.abs(evaluate(expression)-expected)<1e-10, expression);
  }
});
test('calculator uses explicit angle modes, inverse trig and DMS', () => {
  assert.ok(Math.abs(evaluate('sin(30)')-.5)<1e-12);
  assert.equal(evaluate('sin(π/2)',{mode:'RAD'}),1);
  assert.equal(evaluate('sin(100)',{mode:'GRAD'}),1);
  assert.ok(Math.abs(evaluate('asin(.5)')-30)<1e-10);
  assert.ok(Math.abs(evaluate('30°15′30″')-30.258333333333333)<1e-10);
  assert.equal(evaluate('asinh(1)'),Math.asinh(1));
  assert.equal(evaluate('A+Ans',{vars:{A:4},ans:2}),6);
});
test('calculator rejects invalid real-number operations and code input', () => {
  for(const input of ['1/0','sqrt(-1)','tan(90)','5nCr9','2+','alert(1)','1;2','(-2)!']) assert.throws(()=>evaluate(input),undefined,input);
});
test('fraction display preserves mixed and improper results without rounding irrational values to integers', () => {
  assert.equal(fraction(1.25),'1 1/4');
  assert.equal(fraction(1.25,false),'5/4');
  assert.equal(fraction(-.5),'-1/2');
  assert.equal(fraction(Math.PI),'3.141592654');
});
test('small results stay what they are; only floating-point leftovers become 0', () => {
  // The engine once rounded every result under 1e-14 to 0, so 1E-15, Planck's constant and an electron's charge were 0.
  assert.equal(evaluate('1E-15'), 1e-15);
  assert.equal(evaluate('1E-15*2'), 2e-15);
  assert.equal(evaluate('6.626E-34'), 6.626e-34);
  assert.equal(evaluate('1.602E-19*2'), 3.204e-19);
  assert.ok(Math.abs(evaluate('Ans*10', {ans: 1e-15}) - 1e-14) < 1e-28, 'Ans keeps a small answer');
  assert.equal(evaluate('A/2', {vars: {A: 3e-20}}), 1.5e-20);
  assert.ok(Math.abs(evaluate('sin(1E-10)') - 1.7453292519943296e-12) < 1e-24, 'a tiny angle keeps its sine');
  // Cancellation and the zeros of sin, cos and tan are exact.
  for (const [input, options] of [['0.1+0.2-0.3'], ['1-1'], ['2^0.5*2^0.5-2'], ['sin(180)'], ['sin(-360)'], ['cos(90)'], ['cos(270)'], ['tan(180)'],
    ['sin(π)', {mode: 'RAD'}], ['cos(π/2)', {mode: 'RAD'}], ['sin(200)', {mode: 'GRAD'}], ['cos(100)', {mode: 'GRAD'}]]) {
    assert.equal(evaluate(input, options || {}), 0, input);
  }
  assert.throws(() => evaluate('tan(270)'), undefined, 'tan(270) is undefined');
  // The fraction display only turns a value into a fraction that is equal to it.
  assert.equal(fraction(1e-15), '1e-15');
  assert.equal(fraction(0), '0');
  assert.equal(fraction(-0.75), '-3/4');
  assert.equal(fraction(2.5), '2 1/2');
});

test('square and reciprocal keys are postfix, so chained keys apply in order', () => {
  assert.equal(evaluate('3²!'), 362880, '3² then ! is 9!');
  assert.equal(evaluate('(3²)!'), 362880);
  assert.equal(evaluate('3!²'), 36);
  assert.equal(evaluate('2^3²'), 512, 'an exponent still binds right to left');
  assert.equal(evaluate('−2²'), -4);
  assert.equal(evaluate('4⁻¹'), 0.25);
  assert.throws(() => evaluate('0⁻¹'), undefined, '0⁻¹ overflows');
});

test('huge combinations and permutations stop at overflow instead of looping', () => {
  const started = Date.now();
  for (const input of ['1e10nCr5e9', '1e10nPr5e9', '9e15nCr4e15']) assert.throws(() => evaluate(input), undefined, input);
  assert.ok(Date.now() - started < 500, 'oversized input returns promptly');
  assert.equal(evaluate('50nCr25'), 126410606437752);
  assert.equal(evaluate('1e15nCr1'), 1e15);
});

test('calculator loads the current keypad stylesheet and documents the same version', () => {
  const read = file => require('node:fs').readFileSync(file,'utf8');
  const html = read('scientific-calculator/index.html');
  assert.match(html, /name="zsa-version" content="1\.2\.13"/);
  assert.match(html, /href="style\.css\?v=1\.2\.13"/);
  assert.match(read('SPANISH_TERMS.md'), /scientific-calculator 1\.2\.13/);
});

// The four results below were not what a TI-30X IIS gives (its key arrangement is the one this page follows).
test('10ˣ and the variable E stay apart from the number typed before them', () => {
  const ten = ['2nd', 'LOG'], E = ['MEMVAR', 'right', 'right', 'right', 'right', 'ENTER'], storeE = ['5', 'STO►', 'right', 'right', 'right', 'right', 'ENTER'];
  let c = after('5', ...ten, '2', ')', 'ENTER');
  assert.equal(c.answer, '500'); assert.equal(c.expression, '5×10^(2)');
  assert.equal(after('2', '.', '5', ...ten, '(−)', '3', ')', 'ENTER').answer, '0.0025');
  assert.equal(after('(', '1', '+', '1', ')', ...ten, '3', ')', 'ENTER').answer, '2000');
  assert.equal(after('3', 'x²', ...ten, '1', ')', 'ENTER').answer, '90');
  assert.equal(after('8', '÷', '2', ...ten, '1', ')', 'ENTER').answer, '40', '× and ÷ go left to right, as implied multiplication does');
  // No × where nothing is multiplied, and a typed 510^2 is still 510².
  for (const [keys, expression, answer] of [[[...ten, '2', ')', 'ENTER'], '10^(2)', '100'], [['3', '+', ...ten, '2', ')', 'ENTER'], '3+10^(2)', '103'],
    [['5', '+', '3', 'ENTER', ...ten, '2', ')', 'ENTER'], '10^(2)', '100'], [['5', '1', '0', '^', '2', 'ENTER'], '510^2', '260100']]) {
    c = after(...keys); assert.equal(c.expression, expression); assert.equal(c.answer, answer);
  }
  assert.equal(after('5', 'PRB', 'right', 'ENTER', ...ten, '0', ')', 'ENTER').answer, '5', '5 nCr 10^(0) is 5 nCr 1');
  c = after(...storeE, '3', ...E, '+', '2', 'ENTER');
  assert.equal(c.answer, '17'); assert.equal(c.expression, '3×E+2');
  assert.equal(after(...storeE, ...E, 'x²', 'ENTER').answer, '25');
  assert.equal(after('3', '2nd', 'x⁻¹', '2', 'ENTER').answer, '300', 'the EE key is still times ten to a power');
  assert.equal(after('3', '2nd', 'x⁻¹', '(−)', '2', 'ENTER').answer, '0.03');
  assert.equal(joiner('5nCr', '10^('), ''); assert.equal(joiner('3E', '10^('), ''); assert.equal(joiner('2×E', '10^('), '×'); assert.equal(joiner('4', 'A'), '');
});
test('typing 10ˣ in the middle of an entry replaces no extra character', () => {
  const c = after('5', '+', '6', '7', '8', '9', '1', 'left', 'left', 'left', 'left', '2nd', 'LOG');
  assert.equal(c.expression, '5+6×10^(', 'the × is put in, and 10^( replaces 7891 as any key text does');
});
test('(−) after a result starts a new entry, and only the − key continues from Ans', () => {
  for (const [keys, expression, answer] of [[['(−)', '4', 'ENTER'], '−4', '-4'], [['(−)', '4', '×', '2', 'ENTER'], '−4×2', '-8'], [['−', '4', 'ENTER'], 'Ans−4', '4'],
    [['×', '(−)', '2', 'ENTER'], 'Ans×−2', '-16'], [['2nd', '(−)', '+', '1', 'ENTER'], 'Ans+1', '9'], [['x²', 'ENTER'], 'Ans²', '64']]) {
    const c = after('5', '+', '3', 'ENTER', ...keys);
    assert.equal(c.expression, expression); assert.equal(c.answer, answer, expression);
  }
  assert.equal(after('5', '×', '(−)', '3', 'ENTER').answer, '-15');
});
test('STO after a result stores the number shown', () => {
  const A = ['MEMVAR', 'ENTER', 'ENTER'];
  let c = after('2', 'ENTER', '+', '1', 'ENTER', 'STO►', 'ENTER');
  assert.equal(c.answer, '3'); c.press(...A); assert.equal(c.answer, '3', 'Ans+1 is not worked out a second time');
  c = after('7', 'ENTER', '×', '2', 'ENTER', 'STO►', 'ENTER', 'STO►', 'right', 'ENTER', 'MEMVAR', 'right', 'ENTER', 'ENTER');
  assert.equal(c.answer, '14', 'the same result into a second variable');
  c = after('6', '×', '7', 'STO►', 'ENTER'); // no ENTER first: the entry is worked out and stored
  assert.equal(c.answer, '42'); c.press(...A); assert.equal(c.answer, '42');
  assert.equal(after('1', '÷', '0', 'STO►', 'ENTER').answer, 'DIVIDE BY 0');
});
test('FIX rounds the decimal number, so a 5 after the last place goes up', () => {
  // 4.39865 to 4 places, 12.345 and 0.147 are the examples in the TI-30X II teacher guide.
  for (const [n, places, want] of [[4.39865, 4, '4.3987'], [12.345, 2, '12.35'], [12.345, 1, '12.3'], [0.147, 2, '0.15'], [0.147, 5, '0.14700'], [1.005, 2, '1.01'], [2.675, 2, '2.68'], [1.45, 1, '1.5'],
    [-1.005, 2, '-1.01'], [1.15 * 3, 1, '3.5'], [9.995, 2, '10.00'], [0.5, 0, '1'], [5e-7, 6, '0.000001'], [0, 2, '0.00'], [1.0049, 2, '1.00'], [2 / 3, 4, '0.6667'], [Math.PI, 2, '3.14']]) assert.equal(fixed(n, places), want, n + ' to ' + places);
  assert.equal(after('2nd', '.', 'right', 'right', 'right', 'ENTER', '1', '.', '0', '0', '5', 'ENTER').answer, '1.01');
  // Every typed decimal up to three places, against whole-number rounding.
  for (let i = 0; i < 20000; i++) for (const places of [0, 1, 2]) {
    const unit = 10 ** (3 - places), up = Math.floor((i + unit / 2) / unit), s = String(up).padStart(places + 1, '0');
    assert.equal(fixed(i / 1000, places), places ? s.slice(0, -places) + '.' + s.slice(-places) : s, i / 1000 + ' to ' + places);
  }
});
test('ordinary sums, typed fresh or carried on from a result, are the same as arithmetic', () => {
  let seed = 11; const random = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % 65536 % n;
  const ops = {'+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b}, names = Object.keys(ops);
  // × and ÷ first, left to right, then + and −.
  const work = (terms, signs) => {
    const t = terms.slice(), s = signs.slice();
    for (let i = 0; i < s.length;) if (s[i] === '×' || s[i] === '÷') { t.splice(i, 2, ops[s[i]](t[i], t[i + 1])); s.splice(i, 1); } else i++;
    return s.reduce((sum, sign, i) => ops[sign](sum, t[i + 1]), t[0]);
  };
  const number = () => { const n = 1 + random(9999), d = random(3); return String(n / 10 ** d); };
  const same = (shown, want, what) => assert.ok(Math.abs(Number(shown) - want) <= 1e-9 * Math.max(1, Math.abs(want)), what + ' shows ' + shown + ', not ' + want);
  const c = open();
  for (let round = 0; round < 300; round++) {
    const terms = [number()], signs = [];
    for (let i = random(3) + 1; i > 0; i--) { signs.push(names[random(4)]); terms.push(number()); }
    c.press('CLEAR', 'CLEAR', ...terms.flatMap((t, i) => [...(i ? [signs[i - 1]] : []), ...t]), 'ENTER');
    const first = work(terms.map(Number), signs), sign = names[random(4)], next = number();
    same(c.answer, first, c.expression);
    c.press(sign, ...next, 'ENTER');
    assert.equal(c.expression, 'Ans' + sign + next);
    same(c.answer, ops[sign](first, Number(next)), c.expression);
  }
});
