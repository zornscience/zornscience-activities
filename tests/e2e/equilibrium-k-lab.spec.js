'use strict';
const {test,expect}=require('@playwright/test');const fs=require('node:fs');const path=require('node:path');
const modes=['explore','qk','ice','rules','ksp'];
test.use({reducedMotion:'reduce'});
test('explore exact endpoint, particles, K magnitude, CSV and clipboard fallback',async({page})=>{
 await page.goto('/equilibrium-k-lab/?rxn=hi&c0=0.2&c1=0.2&c2=0');await page.locator('#run').click();await expect(page.locator('#data-table tbody tr')).toHaveCount(81,{timeout:20000});await expect(page.locator('#data-table tbody tr').last()).toContainText('0.311');
 const dl=page.waitForEvent('download');await page.locator('#download-data').click();const file=await dl;expect(fs.readFileSync(await file.path(),'utf8')).toContain('Forward rate');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true}));await page.locator('#copy-data').click();await expect(page.locator('#copy-fallback')).toBeFocused();
 await page.goto('/equilibrium-k-lab/?rxn=ab&view=particles');await page.locator('#run').click();await expect(page.locator('#data-table tbody tr')).toHaveCount(81,{timeout:20000});await expect(page.locator('#particles svg')).toHaveAttribute('aria-label',/A: 4 particles; B: 16 particles/);await expect(page.locator('#particles')).toContainText('Each particle represents 0.05 M, the same scale as the vessel.');await expect(page.locator('#bench-vessel')).toHaveAttribute('aria-label',/A: 4 particles; B: 16 particles\. 1 particle = 0\.05 M\.$/);
 await page.locator('#view').selectOption('k');await page.locator('#k-slider').fill('-4');await expect(page.locator('#readout')).toContainText('reactants favored');await expect(page.locator('#readout')).toContainText('nonzero');
});
test('Q prediction, volume stress, current mixture stress and temperature',async({page})=>{
 await page.goto('/equilibrium-k-lab/?mode=qk&rxn=n2o4&k=0.008&c0=0.2&c1=0.04');await page.locator('#prediction').selectOption('left');await page.getByRole('button',{name:'Halve volume',exact:true}).click();await expect(page.locator('#readout')).toContainText('Q = 0.016');await page.locator('#reveal').click();await expect(page.locator('#readout')).toContainText('Q > K: shift left.');
 await page.getByRole('button',{name:'Heat +25 K',exact:true}).click();await expect(page.locator('#readout')).toContainText('Q = 0.016');expect(Number(await page.locator('#k-value').inputValue())).toBeGreaterThan(.008);
 await page.locator('#run').click();await expect(page.locator('#data-table tbody tr')).toHaveCount(81,{timeout:20000});const equilibrium=Number(await page.locator('#data-table tbody tr').last().locator('td').first().innerText());await page.getByRole('button',{name:'Add 0.050 M',exact:true}).click();expect(Number(await page.locator('#initial-0').inputValue())).toBeCloseTo(equilibrium+.05,2);
});
async function completeICE(page,values){for(let j=0;j<3;j++){for(let i=0;i<values[j].length;i++)await page.locator('#ice-'+j+'-'+i).fill(String(values[j][i]));await page.locator('#check-row').click();}}
async function solveX(page,value){await page.locator('#solve-x').fill(value);await page.locator('#check-x').click();await expect(page.locator('#numeric-step')).toBeVisible();}
test('guided algebra, requested hints, solve step, shortcuts and molarity warning',async({page})=>{
 await page.goto('/equilibrium-k-lab/?mode=ice&rxn=n2o4&course=chem');await expect(page.locator('#panel-ice h2').first()).toHaveText('RICE table');await expect(page.locator('#ice-1-0')).toBeDisabled();await expect(page.locator('#panel-ice')).not.toContainText('x = 0.0200');await page.locator('#hint').click();await expect(page.locator('#panel-ice')).toContainText('x = 0.0200');
 await completeICE(page,[[.1,0],['-x','+2x'],['0.100 - x','2x']]);await expect(page.locator('#solve-step')).toBeVisible();await expect(page.locator('#numeric-step')).toBeHidden();await solveX(page,'.0200');await page.locator('#ice-answer').fill('.0200');await page.locator('#check-answer').click();await expect(page.locator('#ice-feedback')).toHaveText('Correct answer.');await expect(page.locator('#numeric-step')).toContainText('0.0800');
 await page.locator('#problem').selectOption('small');await completeICE(page,[[.8,.2,0],['-x','-x','+2x'],['0.800 - x','0.200 - x','2x']]);await expect(page.locator('#solve-step')).toContainText('|coefficient × x|');await expect(page.locator('#solve-step')).toContainText('5% check = 0.32%');await solveX(page,'.000631');await page.locator('#check-answer').click();await expect(page.locator('#ice-feedback')).toHaveText('Correct answer.');
 await page.locator('#problem').selectOption('fail');await completeICE(page,[[.1,0],[-.02,.04],[.08,.04]]);await expect(page.locator('#solve-step')).toContainText('5% check = 22%');await expect(page.locator('#solve-step')).toContainText('The shortcut fails.');await solveX(page,'.02');
 await page.locator('#problem').selectOption('square');await completeICE(page,[[.2,.2,0],['-x','-x','+2x'],['.200-x','.200-x','2x']]);await expect(page.locator('#solve-step')).toContainText('√49.0 = 7.00');await solveX(page,'.156');await expect(page.locator('#numeric-step')).toContainText('0.311');
 await page.locator('#problem').selectOption('moles');await page.locator('#convert-0').fill('.6');await page.locator('#convert-1').fill('0');await page.locator('#convert-2').fill('0');await page.locator('#check-conversion').click();await expect(page.locator('#ice-feedback')).toContainText('Moles cannot');await page.locator('#convert-0').fill('.3');await page.locator('#check-conversion').click();await expect(page.locator('#ice-0-0')).toBeEnabled();
});
test('rule builder cancellation and common-ion side by side comparison',async({page})=>{
 await page.goto('/equilibrium-k-lab/?mode=rules');await page.locator('#step-0').selectOption('2');await page.locator('#step-1').selectOption('-1');await page.locator('#combined-answer').fill('.12');await page.locator('#check-target').click();await expect(page.locator('#panel-rules')).toContainText('Target reaction matches.');await expect(page.locator('#panel-rules')).toContainText('Correct combined K.');
 await page.goto('/equilibrium-k-lab/?mode=ksp&salt=agcl&ion=nacl&ionc=.10');await expect(page.locator('#panel-ksp')).toContainText('1.8 × 10⁻⁹ M');await page.locator('#compare').check();await expect(page.locator('#panel-ksp')).toContainText('compare s, not Ksp');await expect(page.locator('#data-table tbody tr')).toHaveCount(2);
});
for(const lang of ['en','es'])test(lang+' all modes at desktop and 360px, offline, keyboard, accessibility and screenshots',async({page,context},testInfo)=>{
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1'))external.push(r.url());});
 await page.goto('/equilibrium-k-lab/?lang='+lang);await page.evaluate(()=>document.fonts.ready);await context.setOffline(true);
 await page.locator('#tab-explore').focus();await page.keyboard.press('ArrowRight');await expect(page.locator('#tab-qk')).toBeFocused();
 await page.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8'));
 for(const width of [1366,360]){await page.setViewportSize({width,height:900});for(const mode of modes){await page.locator('#tab-'+mode).click();if(lang==='es'&&mode==='explore'){await expect(page.locator('#tab-explore')).toHaveText('Exploración de K');await expect(page.locator('#rates')).toContainText('Velocidad de reacción directa');await expect(page.locator('#rates')).not.toContainText('Rapidez');}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();const violations=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return r.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)}));});expect(violations).toEqual([]);if(width===1366){if(mode==='explore'){await page.locator('#run').click();await expect(page.locator('#data-table tbody tr')).toHaveCount(81,{timeout:20000});}if(mode==='qk'){await page.locator('#prediction').selectOption('right');await page.locator('#reveal').click();}await page.screenshot({path:testInfo.outputPath(mode+'-'+lang+'.png'),fullPage:true});}}}
 if(lang==='es'){await expect(page.locator('h1')).toHaveText('Laboratorio virtual de la constante de equilibrio');await expect(page.locator('html')).toHaveAttribute('lang','es-MX');}
 expect(errors).toEqual([]);expect(external).toEqual([]);
});
test('invalid parameters, safe lesson URLs, language restart, shared dialogs and embed',async({page})=>{
 await page.goto('/equilibrium-k-lab/?mode=bad&rxn=constructor&salt=__proto__&k=NaN&c0=Infinity&ionc=-1');await expect(page.locator('#reaction')).toHaveValue('hi');await expect(page.locator('#k-value')).toHaveValue('49.0');
 for(const bad of ['javascript:alert(1)','https://zornscience.org.evil.test/','https://user@zornscience.org/','https://zornscience.org:444/','http://zornscience.org/']){await page.goto('/equilibrium-k-lab/?from='+encodeURIComponent(bad));await expect(page.locator('#back')).toHaveAttribute('href','https://zornscience.org/science/ap-chemistry/');}
 await page.goto('/equilibrium-k-lab/?rxn=ab&k=4&c0=1&from='+encodeURIComponent('https://zornscience.org/science/chemistry/equilibrium/'));await expect(page.locator('#back')).toHaveAttribute('href','https://zornscience.org/science/chemistry/equilibrium/');await page.locator('#run').click();await page.getByRole('link',{name:'ES Español'}).click();await expect(page.locator('#data-table tbody tr')).toHaveCount(1);await expect(page.locator('#reaction')).toHaveValue('ab');await expect(page.locator('#k-value')).toHaveValue('4.00');
 await expect(page.locator('#back')).toHaveAttribute('href','https://zornscience.org/es/science/chemistry/equilibrium/');expect(new URL(page.url()).searchParams.get('from')).toBe('https://zornscience.org/es/science/chemistry/equilibrium/');await expect(page.locator('[data-zsa-header-brand]')).toHaveAttribute('href','https://zornscience.org/es/');await page.getByRole('button',{name:'Compartir actividad'}).click();await expect(page.locator('#zsa-header-share-url')).toHaveValue('https://activities.zornscience.org/equilibrium-k-lab/?lang=es');await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Compartir actividad'})).toBeFocused();
 await page.goto('/equilibrium-k-lab/?lang=es&course=chem');await expect(page.locator('#back')).toHaveAttribute('href','https://zornscience.org/es/science/chemistry/');await page.goto('/equilibrium-k-lab/?lang=es&from='+encodeURIComponent('https://zornscience.org/es/science/chemistry/equilibrium/?unit=7#practice'));await expect(page.locator('#back')).toHaveAttribute('href','https://zornscience.org/es/science/chemistry/equilibrium/?unit=7#practice');await page.getByRole('link',{name:'EN English'}).click();await expect(page.locator('#back')).toHaveAttribute('href','https://zornscience.org/science/chemistry/equilibrium/?unit=7#practice');await page.goto('/equilibrium-k-lab/?lang=es&from='+encodeURIComponent('https://zornscience.org.evil.test/'));await expect(page.locator('#back')).toHaveAttribute('href','https://zornscience.org/es/science/ap-chemistry/');await page.goto('/equilibrium-k-lab/?embed=1');await expect(page.locator('footer')).toBeHidden();await expect(page.locator('.zsa-languages')).toBeHidden();
});
for(const lang of ['en','es'])test(lang+' algebra validation, scientific notation, symbolic Ksp and requested screenshots',async({page},testInfo)=>{
 await page.goto('/equilibrium-k-lab/?mode=ice&rxn=n2o4&course=chem&lang='+lang);
 await expect(page.locator('#ice-1-0')).toHaveAttribute('type','text');
 await page.locator('#ice-0-0').fill('0.100');await page.locator('#ice-0-1').fill('0');await page.locator('#check-row').click();
 await page.locator('#ice-1-0').fill('-2x');await page.locator('#ice-1-1').fill('+2x');await page.locator('#check-row').click();await expect(page.locator('#ice-2-0')).toBeDisabled();
 await page.locator('#ice-1-0').fill('−x');await page.locator('#check-row').click();await expect(page.locator('#ice-2-0')).toBeEnabled();
 await page.locator('#ice-2-0').fill('0.120 - 2x');await page.locator('#ice-2-1').fill('2x');await page.locator('#check-row').click();await expect(page.locator('#solve-step')).toBeHidden();
 await page.locator('#ice-2-0').fill('0.100 - x');await page.locator('#check-row').click();await expect(page.locator('#solve-step')).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('ice-mid-problem-'+lang+'.png'),fullPage:true});
 await solveX(page,'0.0200');await page.locator('#ice-answer').fill('0.0200');await page.locator('#check-answer').click();await expect(page.locator('.zsa-ek-final-answer')).toHaveText('x = 0.0200; K = 0.0200');await page.setViewportSize({width:360,height:900});await page.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8'));expect(await page.evaluate(async()=>{const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return result.violations.map(v=>v.id);})).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();await page.setViewportSize({width:1366,height:900});
 await page.goto('/equilibrium-k-lab/?mode=ksp&salt=caf2&ion=ca_no3_2&ionc=0.020&lang='+lang);
 await expect(page.locator('#ionc')).toHaveValue('0.020');await expect(page.locator('#panel-ksp')).toContainText('Ksp = [Ca²⁺][F⁻]²');await expect(page.locator('.zsa-ek-shortcut')).toContainText('2.2 × 10⁻⁵ M (0.020 + s ≈ 0.020)');await expect(page.locator('.zsa-ek-shortcut')).toContainText('2.1 × 10⁻⁵ M');
 await expect(page.locator('#panel-ksp')).toContainText('+2s');await expect(page.locator('.zsa-ek-cell-expression').first()).toHaveText('0.020 + s');await page.screenshot({path:testInfo.outputPath('ksp-common-ion-'+lang+'.png'),fullPage:true});
 const downloadPromise=page.waitForEvent('download');await page.locator('#download-data').click();const csv=fs.readFileSync(await(await downloadPromise).path(),'utf8');expect(csv).toContain('0.000021494266');expect(csv).not.toContain('2.1 × 10⁻⁵');
 await page.locator('#salt').selectOption('pbi2');await page.locator('#ion').selectOption('nai');await page.locator('#ionc').fill('0.050');await page.locator('#ionc').press('Tab');await expect(page.locator('.zsa-ek-cell-expression').last()).toHaveText('0.050 + 2s');
 await page.locator('#salt').selectOption('agcl');await page.locator('#ion').selectOption('nacl');await page.locator('#ionc').fill('1e-7');await page.locator('#ionc').press('Tab');expect(Number(new URL(page.url()).searchParams.get('ionc'))).toBe(1e-7);await expect(page.locator('.zsa-ek-shortcut')).toContainText(lang==='es'?'La aproximación no cumple.':'The shortcut fails.');expect(await page.locator('main').innerText()).not.toMatch(/\b\d+(?:\.\d+)?e[+-]\d+/i);
});
test('lesson notation, round ticks and color swatches are rendered without a false solid state label',async({page})=>{
 await page.goto('/equilibrium-k-lab/?rxn=hi');await expect(page.locator('#panel-explore .zsa-ek-equation').last()).toHaveText('Kc = [HI]² / [H₂][I₂]');await expect(page.locator('.zsa-ek-legend')).toContainText('solid line');await expect(page.locator('.zsa-ek-swatch')).toHaveCount(3);await page.locator('#run').click();await expect(page.locator('#data-table tbody tr')).toHaveCount(81,{timeout:20000});
 const ticks=await page.locator('#graph text[x="5"]').allTextContents();expect(ticks).toEqual(['0','0.1','0.2','0.3','0.4']);
 await page.locator('#reaction').selectOption('nh3');await expect(page.locator('#panel-explore .zsa-ek-equation').last()).toHaveText('Kc = [NH₃]² / [N₂][H₂]³');await page.locator('#reaction').selectOption('ab');await expect(page.locator('#panel-explore .zsa-ek-equation').last()).toHaveText('Kc = [B] / [A]');
 await page.locator('#reaction').selectOption('caco3');const expression=page.locator('#panel-explore .zsa-ek-equation').last();await expect(expression).toHaveText('Kp = PCO₂');await expect(expression.locator('sub')).toHaveText('CO₂');await expect(expression).not.toContainText('/');
});
// Lab bench (1.1.0): the reaction vessel follows the displayed mixture, and the Q vs K balance tips toward the shift.
test('bench vessel counts follow the run and the balance levels at equilibrium',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/equilibrium-k-lab/?rxn=hi&c0=0.2&c1=0.2&c2=0');
 const vessel=page.locator('#bench-vessel'),balance=page.locator('#bench-balance');
 await expect(vessel).toHaveAttribute('aria-label','Reaction vessel: H₂: 20 particles; I₂: 20 particles; HI: 0 particles. 1 particle = 0.01 M.');
 await expect(balance).toHaveAttribute('aria-label','Q vs K balance: Q = 0; Kc = 49.0. Q < K: shift right.');
 await expect(page.locator('.zsa-ek-bench-status')).toHaveText('Ready. Press Run.');
 expect(await page.locator('#bench-balance g').first().getAttribute('transform')).toMatch(/^rotate\(16\.00 /);
 await expect(page.locator('#bench-motion')).toBeHidden();
 await page.locator('#run').click();await expect(page.locator('#data-table tbody tr')).toHaveCount(81,{timeout:20000});
 // 0.0444 M and 0.311 M at 0.01 M per particle.
 await expect(vessel).toHaveAttribute('aria-label','Reaction vessel: H₂: 4 particles; I₂: 4 particles; HI: 31 particles. 1 particle = 0.01 M.');
 await expect(page.locator('#bench-vessel g g')).toHaveCount(39);
 await expect(page.locator('.zsa-ek-bench-verdict')).toHaveText('Q = K: at equilibrium.');
 await expect(page.locator('.zsa-ek-bench-status')).toHaveText('Equilibrium reached. Forward and reverse reactions continue at equal rates.');
 expect(await page.locator('#bench-balance g').first().getAttribute('transform')).toMatch(/^rotate\(0\.00 /);
 // Solids sit in the vessel as an excess phase and are not counted as particles.
 await page.locator('#reaction').selectOption('caco3');await expect(vessel).toHaveAttribute('aria-label',/^Reaction vessel: CO₂: 0 particles\. 1 particle = 0\.005 atm\.$/);await expect(page.locator('#bench-vessel')).toContainText('CaCO₃(s) + CaO(s): excess solid');
 // A tiny amount still says it is there.
 await page.goto('/equilibrium-k-lab/?rxn=ab&k=0.0001&c0=1&c1=0');await page.locator('#run').click();await expect(page.locator('#data-table tbody tr')).toHaveCount(81,{timeout:20000});await expect(vessel).toHaveAttribute('aria-label',/B: fewer than 1 particle/);
});
test('bench balance stays level until the shift is revealed, then tips toward it',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/equilibrium-k-lab/?mode=qk&rxn=n2o4&k=0.008&c0=0.2&c1=0.04');
 const beam=page.locator('#bench-balance g').first();
 await expect(page.locator('.zsa-ek-bench-verdict')).toHaveText('Predict the shift, then reveal it.');expect(await beam.getAttribute('transform')).toMatch(/^rotate\(0\.00 /);
 await page.getByRole('button',{name:'Halve volume',exact:true}).click();await page.locator('#reveal').click();
 await expect(page.locator('.zsa-ek-bench-verdict')).toHaveText('Q > K: shift left.');expect(Number((await beam.getAttribute('transform')).match(/rotate\(([-\d.]+)/)[1])).toBeLessThan(-1);
 await expect(page.locator('#bench-balance')).toHaveAttribute('aria-label','Q vs K balance: Q = 0.0160; Kc = 0.00800. Q > K: shift left.');
 for(const tab of ['ice','rules','ksp']){await page.locator('#tab-'+tab).click();await expect(page.locator('.zsa-ek-bench')).toHaveCount(0);}
});
test.describe('with motion',()=>{
 test('particles animate with the run, motion can be paused, and the counts match the curves',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/equilibrium-k-lab/?rxn=hi&c0=0.2&c1=0.2&c2=0');
  const motion=page.locator('#bench-motion');await expect(motion).toHaveText('Pause motion');await expect(motion).toHaveAttribute('aria-pressed','false');
  const first=await page.locator('#bench-vessel g g').first().getAttribute('transform');await page.waitForTimeout(300);
  expect(await page.locator('#bench-vessel g g').first().getAttribute('transform'),'still before Run').toBe(first);
  await page.locator('#run').click();await expect(page.locator('.zsa-ek-bench-status')).toHaveText(/^Step \d+ of 80$/);
  const moving=await page.locator('#bench-vessel g g').first().getAttribute('transform');await page.waitForTimeout(200);
  expect(await page.locator('#bench-vessel g g').first().getAttribute('transform'),'moving during the run').not.toBe(moving);
  await expect(page.locator('#data-table tbody tr')).toHaveCount(81,{timeout:20000});
  const last=(await page.locator('#data-table tbody tr').last().locator('td').allInnerTexts()).slice(0,3).map(Number);
  await expect(page.locator('#bench-vessel')).toHaveAttribute('aria-label','Reaction vessel: H₂: '+Math.round(last[0]/.01)+' particles; I₂: '+Math.round(last[1]/.01)+' particles; HI: '+Math.round(last[2]/.01)+' particles. 1 particle = 0.01 M.');
  await motion.click();await expect(motion).toHaveText('Play motion');await expect(motion).toHaveAttribute('aria-pressed','true');
  await page.waitForTimeout(100);const paused=await page.locator('#bench-vessel g g').first().getAttribute('transform');await page.waitForTimeout(300);
  expect(await page.locator('#bench-vessel g g').first().getAttribute('transform'),'still while paused').toBe(paused);
  await motion.click();await expect(motion).toHaveText('Pause motion');
  expect(errors).toEqual([]);
 });
});
test('bench text in Mexican Spanish',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/equilibrium-k-lab/?rxn=hi&lang=es');
 await expect(page.locator('.zsa-ek-bench-caption')).toHaveText('Recipiente de reacción sellado');
 await expect(page.locator('#bench-vessel')).toHaveAttribute('aria-label','Recipiente de reacción: H₂: 20 partículas; I₂: 20 partículas; HI: 0 partículas. 1 partícula = 0.01 M.');
 await expect(page.locator('#bench-balance')).toHaveAttribute('aria-label','Balanza Q contra K: Q = 0; Kc = 49.0. Q < K: desplazamiento a la derecha.');
 await expect(page.locator('.zsa-ek-bench')).not.toContainText(/Reactants|Products|particle|Press Run|balance/);
 await page.locator('#run').click();await expect(page.locator('#data-table tbody tr')).toHaveCount(81,{timeout:20000});
 await expect(page.locator('.zsa-ek-bench-status')).toHaveText('Se alcanzó el equilibrio. Las reacciones directa e inversa continúan con la misma velocidad.');
});
