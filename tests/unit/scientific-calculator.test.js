"use strict";
const test = require('node:test');
const assert = require('node:assert/strict');
const {evaluate, fraction} = require('../../scientific-calculator/engine.js');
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
test('the x² and x⁻¹ keys are postfix operations applied in the order pressed, and exponents keep their precedence', () => {
  // 3, x², then ! once gave 3^(2!) = 9: the square was rewritten as ^2, so the factorial bound to the exponent.
  for (const [expression, expected] of [['3²!', 362880], ['(3²)!', 362880], ['3!²', 36], ['3²', 9], ['−3²', -9], ['2²^3', 64], ['2^3²', 512],
    ['2^3^2', 512], ['−2^2', -4], ['4⁻¹', 0.25], ['2²⁻¹', 0.25], ['4⁻¹²', 0.0625], ['2(3)²', 18], ['(1+2)²', 9], ['sin(30)²', 0.25], ['√9²', 9],
    ['2×3²', 18], ['5nCr2²', 5], ['50%²', 0.25], ['Ans²', 49]]) {
    assert.ok(Math.abs(evaluate(expression, {ans: 7}) - expected) < 1e-10, expression);
  }
  assert.throws(() => evaluate('0⁻¹'), /DIVIDE BY 0/);
});
test('nCr and nPr stay exact for classroom sizes and stop at once on results too large to show', () => {
  for (const [expression, expected] of [['52nCr5', 2598960], ['10nPr3', 720], ['20nCr10', 184756], ['100nCr50', 1.0089134454556419e29], ['170nPr170', 7.257415615307994e306],
    ['1000nCr3', 166167000], ['0nCr0', 1], ['7nPr0', 1], ['1E10nCr1', 1e10]]) {
    assert.ok(Math.abs(evaluate(expression) - expected) <= 1e-12 * expected, expression);
  }
  // 1E10 nCr 5E9 once looped through 5 billion steps (seconds with the page frozen) before saying it overflowed.
  for (const expression of ['1E10nCr5E9', '1E10nPr5E9', '1E15nCr4E14', '2000nCr1000', '171nPr171']) {
    const start = process.hrtime.bigint();
    assert.throws(() => evaluate(expression), /OVERFLOW/, expression);
    assert.ok(Number(process.hrtime.bigint() - start) / 1e6 < 50, expression + ' is quick');
  }
  // Whole numbers past 2^53 cannot be counted exactly.
  for (const expression of ['1E17nCr2', '2.5nCr1', '5nCr(−1)']) assert.throws(() => evaluate(expression), /DOMAIN/, expression);
});
