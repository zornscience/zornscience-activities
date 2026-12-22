// Equilibrium Sandbox 1.5.0: the ion system, Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺.
const {test, expect} = require('@playwright/test');
const fs = require('node:fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
function watch(page) { const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); }); return errors; }
const add = async (page, salt, times = 1) => { await page.locator('#ion-salt').selectOption(salt); for (let i = 0; i < times; i++) await page.locator('#ion-add').click(); };
const said = page => page.locator('#ion-explanation');
const tube = page => page.locator('#ion-view path').evaluateAll(all => all.map(p => p.getAttribute('fill')).filter(f => f.startsWith('rgb')));

test('switching systems shows one at a time, stops the gas clock and goes back', async ({page}) => {
  const errors = watch(page); await page.clock.install(); await page.goto('/equilibrium-lab/');
  await expect(page.locator('#vessel')).toBeVisible(); await expect(page.locator('#ion-view')).toBeHidden(); await expect(said(page)).toBeHidden();
  await page.locator('#add').click(); const before = await page.locator('#eq-metrics').textContent();
  await page.locator('#system').selectOption('ions');
  await expect(page.locator('#vessel')).toBeHidden(); await expect(page.locator('#explanation')).toBeHidden(); await expect(page.locator('#ion-state')).toHaveText('At equilibrium');
  await expect(page.locator('summary').filter({hasText: 'About the'})).toHaveText(['About the model', 'About the ion model']);
  await expect(page.getByText('About the model', {exact: true})).toBeHidden();
  await page.clock.runFor(5000);
  await page.locator('#system').selectOption('gas');
  await expect(page.locator('#eq-metrics')).toHaveText(before);
  expect(errors).toEqual([]);
});

test('each salt and both temperature changes shift the color, Qc and the message the right way', async ({page}) => {
  const errors = watch(page); await page.clock.install(); await page.goto('/equilibrium-lab/?system=ions');
  await expect(page.locator('#ion-k')).toHaveText('140'); await expect(page.locator('#ion-q')).toHaveText('Kc · Qc = 140');
  await expect(page.locator('#ion-complex')).toHaveText('0.000290 M');
  for (const [salt, message, state, color] of [
    ['fe', 'More Fe³⁺ makes Qc less than Kc', 'Shifting right →', 'darker red'], ['scn', 'a common ion', 'Shifting right →', 'darker red'],
    ['ag', 'white solid, AgSCN', '← Shifting left', 'lighter red'], ['none', 'there is no shift', 'At equilibrium', 'the same red']]) {
    await page.locator('#reset-eq').click(); await add(page, salt);
    await expect(said(page)).toContainText(message); await expect(page.locator('#ion-state')).toHaveText(state);
    await page.clock.runFor(40000);
    await expect(page.locator('#ion-state')).toHaveText('At equilibrium'); await expect(page.locator('#ion-color')).toContainText(color); await expect(page.locator('#ion-k')).toHaveText('140');
    const [start, now] = await tube(page); expect(start === now).toBe(salt === 'none');
    await expect(page.locator('#ion-solid')).toHaveText(salt === 'ag' ? 'White solid AgSCN formed: 0.050 mmol.' : '');
  }
  for (const [key, message, k, color] of [['End', 'Heating favors the endothermic reverse', '99', 'lighter red'], ['Home', 'Cooling favors the exothermic forward', '167', 'darker red']]) {
    await page.locator('#reset-eq').click(); await page.locator('#ion-temp').press(key);
    await expect(said(page)).toContainText(message); await page.clock.runFor(40000);
    await expect(page.locator('#ion-k')).toHaveText(k); await expect(page.locator('#ion-color')).toContainText(color);
  }
  expect(errors).toEqual([]);
});

test('extra Ag+ removes all the SCN-, salts have a limit, and pause, step, CSV and reset work', async ({page}) => {
  const errors = watch(page); await page.clock.install(); await page.goto('/equilibrium-lab/?system=ions');
  await page.locator('#ion-pause').click(); await expect(page.locator('#ion-pause')).toHaveText('Play');
  await add(page, 'ag', 4); for (let i = 0; i < 60; i++) await page.locator('#ion-step').click();
  await expect(page.locator('#ion-state')).toHaveText('No SCN⁻ left in solution'); await expect(page.locator('#ion-color')).toContainText('pale yellow'); await expect(page.locator('#ion-q')).toHaveText('Kc · Qc = undefined');
  await add(page, 'fe'); await expect(said(page)).toContainText('no red FeSCN²⁺ can form');
  await add(page, 'scn'); await expect(said(page)).toContainText('leftover Ag⁺');
  await add(page, 'ag', 7); await expect(said(page)).toContainText('as much of this salt as the model covers');
  const download = page.waitForEvent('download'); await page.locator('#csv').click(); const file = await download;
  expect(file.suggestedFilename()).toBe('equilibrium-lab-ions.csv');
  const lines = fs.readFileSync(await file.path(), 'utf8').split('\n');
  expect(lines[0]).toBe('time_s,Fe3+_M,SCN-_M,FeSCN2+_M,AgSCN_solid_mol,temperature_K,Kc,Qc'); expect(lines.length).toBeGreaterThan(60); expect(lines.join()).not.toMatch(/NaN|Infinity/);
  await page.locator('#reset-eq').click(); await expect(page.locator('#ion-complex')).toHaveText('0.000290 M'); await expect(page.locator('#ion-solid')).toHaveText('');
  expect(errors).toEqual([]);
});

test('reduced motion starts the ion system paused, and the Lab check setup goes back to the gas system', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'}); await page.goto('/equilibrium-lab/?system=ions&check=1');
  await expect(page.locator('#ion-pause')).toHaveText('Play'); await expect(said(page)).toContainText('less motion');
  await page.locator('#zsa-eqs-check').getByRole('button', {name: 'Set up the lab'}).first().click();
  await expect(page.locator('#system')).toHaveValue('gas'); await expect(page.locator('#vessel')).toBeVisible(); await expect(page.locator('#ion-view')).toBeHidden();
});

for (const lang of ['en', 'es']) for (const width of [360, 1366]) test(`the ion system has no axe problems, sideways scroll or missing Spanish (${lang}, ${width} px)`, async ({page}) => {
  const errors = watch(page); await page.setViewportSize({width, height: 900}); await page.goto('/equilibrium-lab/?system=ions&lang=' + lang);
  await add(page, 'ag', 2); await page.locator('#ion-step').click(); await page.locator('summary').last().click();
  if (lang === 'es') {
    await expect(said(page)).toContainText('El Ag⁺ se une con el SCN⁻'); await expect(page.locator('#ion-color')).toHaveText('Color ahora: rojo más claro que al inicio.');
    expect(await page.locator('#eq').innerText()).not.toMatch(/\b(the|with|and|start|now|adds|solid)\b/i);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  await page.evaluate(AXE);
  expect(await page.evaluate(async () => (await window.axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']}})).violations.map(v => v.id + ' ' + v.nodes[0].target))).toEqual([]);
  expect(errors).toEqual([]);
});
