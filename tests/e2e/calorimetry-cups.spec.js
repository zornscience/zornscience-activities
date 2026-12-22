// Calorimetry & Enthalpy Lab 1.5.0: hot water in cold water, and the calorimeter the student builds.
const {test, expect} = require('@playwright/test');
const AXE = require('node:fs').readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const number = async (page, row, cell) => Number(await page.locator('#cal-measurements tbody tr').nth(row).locator('td').nth(cell).textContent());
async function finish(page) { await page.locator('#start-cal').click(); await page.locator('#cal-finish').click(); }
async function check(page, value) { await page.locator('#cal-answer').fill(String(value)); await page.locator('#check-answer').click(); }
function watch(page) { const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); return errors; }

test('hot water in cold water: heat lost equals heat gained with perfect insulation, and wrong answers get their own feedback', async ({page}) => {
  const errors = watch(page);
  await page.goto('/calorimetry-lab/');
  await expect(page.locator('#mix-fields')).toBeHidden();
  await page.locator('#experiment').selectOption('mix');
  await expect(page.locator('#metal-fields')).toBeHidden(); await expect(page.locator('#mix-fields')).toBeVisible();
  await expect(page.locator('#initial-label')).toHaveText('Initial cold water temperature (°C)');
  await expect(page.locator('#start-cal')).toHaveText('Pour hot water & start');
  await expect(page.locator('#lid-field')).toBeHidden();
  await page.locator('#cal-prediction').selectOption('rise');
  await finish(page);
  await expect(page.locator('#thermometer')).toHaveText('46.00 °C');
  await expect(page.locator('#cal-prediction-feedback')).toContainText('gained energy from the hot water');
  await expect(page.locator('#cal-answer-label')).toHaveText('Your calculated heat gained by the cold water, J');
  await check(page, -10041.6); await expect(page.locator('#answer-feedback')).toContainText('are positive');
  await check(page, 10.0416); await expect(page.locator('#answer-feedback')).toContainText('in kilojoules');
  await check(page, 20083.2); await expect(page.locator('#answer-feedback')).toContainText('Do not add the two masses');
  await check(page, 10042); await expect(page.locator('#answer-feedback')).toContainText('matches your data');
  await expect(page.locator('#cal-result')).toContainText('Hot water: 100 × 4.184 × (−24.000) = −10041.6 J');
  await expect(page.locator('#cal-result')).toContainText('The cold water gained 100.0% of the heat the hot water lost.');
  await expect(page.locator('#comparison-body th')).toHaveText('1. 100 g hot water at 70 °C; 100 g cold water');
  await page.locator('#hot-temp').fill('20'); await page.locator('#start-cal').click();
  await expect(page.locator('#cal-error')).toContainText('Enter valid values');
  expect(errors).toEqual([]);
});

test('a real cup changes the data: the student\'s own value is accepted and the heat table adds up to 0', async ({page}) => {
  const errors = watch(page);
  await page.goto('/calorimetry-lab/');
  await page.locator('#cup').selectOption('foam1'); await expect(page.locator('#lid')).toBeChecked();
  await expect(page.locator('#bench-title')).toHaveText('One foam cup with a lid');
  await finish(page);
  await expect(page.locator('#cal-status')).toContainText('after 5 minutes in the cup');
  const delta = await number(page, 0, 2), final = await number(page, 0, 1), own = 100 * 4.184 * delta / (50 * (90 - final));
  expect(own).toBeLessThan(.36);
  await check(page, .385); await expect(page.locator('#answer-feedback')).toContainText('That is the accepted value');
  await check(page, own.toFixed(3)); await expect(page.locator('#answer-feedback')).toContainText('Compare it with the accepted value');
  await expect(page.locator('#cal-result')).toContainText(/Accepted value: 0\.385 J\/\(g·°C\)\. Percent error: −\d+\.\d%/);
  const rows = page.locator('#cal-result tbody tr'); await expect(rows).toHaveCount(5);
  await expect(rows.last()).toHaveText('Total0.0');
  // The same run without a lid, then in glass: farther from perfect insulation each time.
  await page.locator('#lid').uncheck(); await finish(page);
  await page.locator('#cup').selectOption('glass'); await finish(page);
  const losses = (await page.locator('#comparison-body tr td:last-child').allTextContents()).map(Number);
  expect(losses.length).toBe(3); expect(losses[0]).toBeLessThan(0); expect(losses[1]).toBeLessThan(losses[0]); expect(losses[2]).toBeLessThan(losses[1]);
  await expect(page.locator('#comparison-body th').last()).toHaveText('3. Copper, 50 g metal at 90 °C; 100 g water. Glass beaker, no lid');
  // Acid and base in the same beaker.
  await page.locator('#experiment').selectOption('acid'); await finish(page); await page.locator('#show-solution').click();
  await expect(page.locator('#cal-result')).toContainText(/Accepted value: −57\.3 kJ\/mol\. Percent error in the size of ΔH: −\d+\.\d%/);
  await expect(page.locator('#cal-result tbody tr').last()).toHaveText('Total0.0');
  expect(errors).toEqual([]);
});

test('when the room moves more heat than the experiment, the lab says so instead of asking for a calculation', async ({page}) => {
  await page.goto('/calorimetry-lab/?cup=glass&lid=0');
  await page.locator('#mass').fill('10'); await page.locator('#hot').fill('40'); await page.locator('#initial').fill('35');
  await finish(page);
  await expect(page.locator('#cal-prediction-feedback')).toContainText('cooled because the cup lost heat to the room');
  await expect(page.locator('#cal-result')).toContainText('cannot give a good answer'); await expect(page.locator('#cal-practice')).toBeHidden();
});

test('deep links open an experiment and a calorimeter, and the Lab check goes back to perfect insulation', async ({page}) => {
  await page.goto('/calorimetry-lab/?experiment=mix&cup=paper&lid=0');
  await expect(page.locator('#mix-fields')).toBeVisible(); await expect(page.locator('#bench-title')).toHaveText('Paper cup, no lid');
  await page.goto('/calorimetry-lab/?experiment=nope&cup=gold&lid=2');
  await expect(page.locator('#experiment')).toHaveValue('metal'); await expect(page.locator('#cup')).toHaveValue('ideal');
  await page.goto('/calorimetry-lab/?check=1&experiment=mix&cup=glass');
  await page.locator('#zsa-cal-check').getByRole('button', {name: 'Set up the lab'}).first().click();
  await expect(page.locator('#experiment')).toHaveValue('metal'); await expect(page.locator('#cup')).toHaveValue('ideal'); await expect(page.locator('#lid-field')).toBeHidden();
  await finish(page); await expect(page.locator('#thermometer')).toHaveText('24.99 °C');
});

for (const lang of ['en', 'es']) for (const width of [360, 1366]) test(`mixing in a real cup has no axe problems, sideways scroll or missing Spanish (${lang}, ${width} px)`, async ({page}) => {
  const errors = watch(page), missing = [];
  page.on('console', m => { if (/missing|translation/i.test(m.text())) missing.push(m.text()); });
  await page.setViewportSize({width, height: 900});
  await page.goto('/calorimetry-lab/?experiment=mix&cup=foam2&lang=' + lang);
  await finish(page); await page.locator('#show-solution').click();
  if (lang === 'es') {
    await expect(page.locator('#bench-title')).toHaveText('Dos vasos de espuma con tapa');
    await expect(page.locator('#cal-result')).toContainText('El agua fría ganó el');
    await expect(page.locator('#comparison-body th')).toHaveText('1. 100 g de agua caliente a 70 °C; 100 g de agua fría. Dos vasos de espuma con tapa');
    expect(await page.locator('#cal').innerText()).not.toMatch(/\b(the|water|cup|heat|room|with|and)\b/i);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  const box = await page.locator('.check-row').boundingBox(); expect(box.height).toBeGreaterThanOrEqual(44);
  await page.evaluate(AXE);
  expect(await page.evaluate(async () => (await window.axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']}})).violations.map(v => v.id + ' ' + v.nodes[0].target))).toEqual([]);
  expect(errors).toEqual([]); expect(missing).toEqual([]);
});
