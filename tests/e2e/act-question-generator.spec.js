'use strict';
const {test, expect} = require('@playwright/test');
const bank = require('../../act-question-generator/tools/bank.js');
test('select subjects, reveal without answering, check choices, and reset feedback', async ({page}) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/act-question-generator/');
  await expect(page.locator('#welcome')).toBeVisible();
  for (const subject of ['english', 'math', 'science']) {
    await page.locator(`[data-subject="${subject}"]`).click();
    await expect(page.locator('#progress')).toHaveText('1 of 400 seen');
    await expect(page.locator('#answer')).toBeHidden();
    await expect(page.locator('#check')).toBeDisabled();
    await expect(page.getByRole('radio')).toHaveCount(4);
    await page.getByRole('button', {name: 'Show answer', exact: true}).click();
    await expect(page.locator('#answer')).toBeVisible();
    await expect(page.locator('#answer')).toContainText('Answer');
    await expect(page.locator('#reveal')).toHaveAttribute('aria-expanded', 'true');
    await page.locator('#next').click();
    await expect(page.locator('#answer')).toBeHidden();
    await expect(page.locator('#progress')).toHaveText('2 of 400 seen');
    const id = (await page.locator('#question-id').textContent()).toLowerCase();
    const correct = bank[subject].find(q => q.id === id).answer;
    await page.getByRole('radio').nth((correct+1)%4).check();
    await page.locator('#check').click();
    await expect(page.locator('#answer')).toContainText('Keep going');
    await expect(page.locator('.choice.incorrect')).toHaveCount(1);
    await expect(page.locator('.choice.correct')).toHaveCount(1);
    await page.locator('#next').click();
    const nextId = (await page.locator('#question-id').textContent()).toLowerCase();
    const nextCorrect = bank[subject].find(q => q.id === nextId).answer;
    await page.getByRole('radio').nth(nextCorrect).check();
    await page.locator('#check').click();
    await expect(page.locator('#answer')).toContainText('Correct');
  }
  await page.locator('[data-subject="english"]').click();
  await expect(page.locator('#progress')).toHaveText('4 of 400 seen');
  await expect(page.locator('#answer')).toBeHidden();
  expect(errors).toEqual([]);
});
test('keyboard, mobile layout, iframe mode, and accessibility', async ({page}) => {
  await page.setViewportSize({width: 375, height: 812});
  await page.goto('/act-question-generator/?embed=1');
  await expect(page.locator('.zsa-th-brand')).toBeHidden();
  await expect(page.getByRole('button', {name: 'Instructions', exact: true})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Share activity'})).toBeHidden();
  await page.locator('[data-subject="science"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#question-title')).toBeFocused();
  await page.getByRole('radio').first().focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#check')).toBeEnabled();
  await page.locator('#reveal').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#answer')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.addScriptTag({url: '/node_modules/axe-core/axe.min.js'});
  const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('main'), {runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v => ({id: v.id, nodes: v.nodes.map(n => n.target)})));
  expect(violations).toEqual([]);
});
test('branded instructions and sharing work by keyboard without losing practice', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {configurable:true, value:{writeText: async text => {window.copiedActivityLink=text;}}});
    Object.defineProperty(navigator, 'share', {configurable:true, value:async data => {window.sharedActivity=data;}});
  });
  await page.setViewportSize({width:375,height:812});
  await page.goto('/act-question-generator/?unrelated=discard');
  await expect(page.locator('.zsa-th-brand img')).toBeVisible();
  await page.locator('[data-subject="math"]').click();
  await expect(page.locator('#progress')).toHaveText('1 of 400 seen');
  const question = await page.locator('#question-id').textContent();
  const instructions = page.getByRole('button', {name:'Instructions',exact:true});
  await instructions.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('Show answer');
  await expect(page.getByRole('button',{name:'Close instructions',exact:true})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(instructions).toBeFocused();
  await expect(page.locator('#question-id')).toHaveText(question);
  const share=page.getByRole('button',{name:'Share activity'});
  await share.click();
  await expect(share).toHaveAttribute('aria-expanded','true');
  const url='https://activities.zornscience.org/act-question-generator/';
  await expect(page.getByRole('textbox',{name:'Share link'})).toHaveValue(url);
  await page.getByRole('button',{name:'Copy link',exact:true}).click();
  expect(await page.evaluate(()=>window.copiedActivityLink)).toBe(url);
  await expect(page.locator('#zsa-th-share-status')).toHaveText('Link copied.');
  await expect(page.getByRole('link',{name:'Email',exact:true})).toHaveAttribute('href',/mailto:.*act-question-generator/);
  await page.getByRole('button',{name:'More share options'}).click();
  expect(await page.evaluate(()=>window.sharedActivity.url)).toBe(url);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.addScriptTag({url:'/node_modules/axe-core/axe.min.js'});
  const violations = await page.evaluate(async ()=>(await axe.run(document.querySelector('main'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id));
  expect(violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(share).toBeFocused();
  await expect(share).toHaveAttribute('aria-expanded','false');
  await instructions.click();
  const dialogViolations = await page.evaluate(async ()=>(await axe.run(document.querySelector('dialog'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id));
  expect(dialogViolations).toEqual([]);
  await page.getByRole('button',{name:'Close instructions',exact:true}).click();
});
test('sharing provides a manual copy fallback when clipboard access is blocked', async ({page}) => {
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('Permission denied');}}}));
  await page.goto('/act-question-generator/');
  await page.getByRole('button',{name:'Share activity'}).click();
  await page.getByRole('button',{name:'Copy link',exact:true}).click();
  await expect(page.getByRole('textbox',{name:'Share link'})).toBeFocused();
  await expect(page.locator('#zsa-th-share-status')).toContainText('Link selected');
});

test('compact layout omits intro, subtitle, and steps at narrow mobile widths', async ({page}) => {
  for (const width of [320,375,768]) {
    await page.setViewportSize({width,height:812});
    await page.goto('/act-question-generator/');
    await expect(page.locator('.intro, .intro-meta, .steps, .activity-subtitle')).toHaveCount(0);
    await expect(page.getByRole('heading',{name:'ACT Question Generator',exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Instructions',exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Share activity'})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.locator('[data-subject="english"]').click();
    await page.locator('#reveal').click();
    await expect(page.locator('#answer')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
test('new challenge questions render and reveal correctly on a narrow screen', async ({page}) => {
  const samples=Object.fromEntries(Object.entries(bank).map(([s,qs])=>[s,[qs.find(q=>q.difficulty==='hard')]]));
  // Each subject's file (bank-english.js and so on) is served with only its sample question.
  await page.route('**/act-question-generator/bank-*.js*',route=>{
    const s=new URL(route.request().url()).pathname.match(/bank-(\w+)\.js$/)[1];
    return route.fulfill({contentType:'application/javascript',body:`(function(){var b=${JSON.stringify(samples[s])};document.querySelector('[data-zsa-activity="act-question-generator"]').addEventListener('zsa-generator-bank',e=>e.detail.receive(${JSON.stringify(s)},b),{once:true});})();`});
  });
  await page.setViewportSize({width:320,height:812});
  await page.goto('/act-question-generator/');
  for(const subject of Object.keys(samples)) {
    await page.locator(`[data-subject="${subject}"]`).click();
    await expect(page.locator('#skill')).toContainText('Challenge');
    await page.locator('#reveal').click();
    await expect(page.locator('#answer')).toContainText(samples[subject][0].explanation);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
test('each subject loads its own questions the first time it is chosen, and a failed load can be retried', async ({page}) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  const banks = [];
  page.on('request', r => { const m = r.url().match(/\/act-question-generator\/(bank[^/?]*\.js)/); if (m) banks.push(m[1]); });
  let fail = true;
  await page.route('**/act-question-generator/bank-science.js*', route => fail ? route.abort() : route.continue());
  await page.goto('/act-question-generator/');
  await expect(page.locator('#welcome')).toBeVisible();
  expect(banks).toEqual([]);
  await page.locator('[data-subject="math"]').click();
  await expect(page.locator('#progress')).toHaveText('1 of 400 seen');
  await expect(page.locator('#question-title')).toBeFocused();
  expect(banks).toEqual(['bank-math.js']);
  await page.locator('[data-subject="science"]').click();
  await expect(page.locator('#session-status')).toHaveText('The Science questions could not load. Check your connection and choose Science again.');
  await expect(page.locator('[data-subject="math"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-subject="science"]')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#subject-label')).toHaveText('Math');
  fail = false;
  await page.locator('[data-subject="science"]').click();
  await expect(page.locator('#subject-label')).toHaveText('Science');
  await expect(page.locator('#progress')).toHaveText('1 of 400 seen');
  // Coming back to Math keeps its place without loading it again.
  await page.locator('[data-subject="math"]').click();
  await expect(page.locator('#progress')).toHaveText('2 of 400 seen');
  expect(banks).toEqual(['bank-math.js', 'bank-science.js', 'bank-science.js']);
  expect(errors).toEqual([]);
});

// From 1.2.6 the retry after a bank times out uses its own address (&try=2): with the same address Chromium held it
// behind the stalled request, so choosing Math again stayed on "Loading". The page clock is moved on instead of waiting.
test('a subject whose questions never arrive gives up after 20 seconds, can be chosen again, and a late answer is ignored', async ({page}) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  const banks = [], tries = [];
  page.on('request', r => { const m = r.url().match(/\/act-question-generator\/(bank[^/?]*\.js)/); if (m) { banks.push(m[1]); tries.push(new URL(r.url()).searchParams.get('try')); } });
  let release, held = new Promise(r => { release = r; }), first = true;
  await page.route('**/act-question-generator/bank-math.js*', async route => {
    if (first) { first = false; await held; try { await route.abort(); } catch (e) { /* the page stopped waiting */ } return; }
    await route.continue();
  });
  await page.clock.install();
  await page.goto('/act-question-generator/');
  await page.locator('[data-subject="math"]').click();
  await expect(page.locator('#session-status')).toHaveText('Loading Math questions…');
  await page.clock.runFor(10000);
  await expect(page.locator('#session-status')).toHaveText('Loading Math questions…');
  await page.clock.runFor(15000);
  await expect(page.locator('#session-status')).toHaveText('The Math questions could not load. Check your connection and choose Math again.');
  await expect(page.locator('[data-subject="math"]')).toHaveAttribute('aria-pressed', 'false');
  // Chosen again: a new request, which works.
  await page.locator('[data-subject="math"]').click();
  await expect(page.locator('#subject-label')).toHaveText('Math');
  await expect(page.locator('#progress')).toHaveText('1 of 400 seen');
  expect(banks).toEqual(['bank-math.js', 'bank-math.js']);
  expect(tries).toEqual([null, '2']);
  // The stalled request finally fails: nothing changes.
  release();
  await page.clock.runFor(1000);
  await expect(page.locator('#progress')).toHaveText('1 of 400 seen');
  await expect(page.locator('#subject-label')).toHaveText('Math');
  expect(errors).toEqual([]);
});
