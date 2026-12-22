'use strict';
const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
async function slide(page,id,value){await page.locator('#'+id).evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}));},value);}
test('URL presets, safe lesson links, dilute acid, weak solutes and direct method',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/ph-buffer-lab/?mode=explore&solute=hcl&concentration=0.0000001&method=1&from='+encodeURIComponent('https://zornscience.org/science/chemistry/ph/'));
 await expect(page.locator('#explore-ph')).toHaveText('6.79');await expect(page.locator('#method')).toContainText('Water autoionization');
 await expect(page.locator('.zsa-back')).toHaveAttribute('href','https://zornscience.org/science/chemistry/ph/');
 await page.locator('#solute').selectOption('baoh2');await slide(page,'concentration',-2);await expect(page.locator('#explore-ph')).toHaveText('12.30');
 await expect(page.locator('#method')).toContainText('2 × C');await page.locator('#solute').selectOption('acetic');await expect(page.locator('#method')).toContainText('x/C × 100');
 await expect(page.locator('#ionized')).not.toHaveText('Ionized: 100.00%');
 for(const bad of ['javascript:alert(1)','https://example.org/','https://zornscience.org.evil.test/','https://a@zornscience.org/','https://zornscience.org:444/']){
  await page.goto('/ph-buffer-lab/?from='+encodeURIComponent(bad));await expect(page.locator('.zsa-back')).toHaveAttribute('href','https://zornscience.org/science/ap-chemistry/');
 }
 await page.goto('/ph-buffer-lab/?mode=invalid&pair=constructor&solute=__proto__&capacity=NaN&concentration=Infinity');await expect(page.locator('#explore-ph')).toHaveText('1.00');await page.locator('#tab-stress').click();await expect(page.locator('#stress-pair')).toHaveValue('acetate');
 expect(errors).toEqual([]);
});
test('a 1 M strong acid or base reads 0.00, never -0.00',async({page})=>{
 await page.goto('/ph-buffer-lab/?mode=explore&solute=hcl&concentration=1');await expect(page.locator('#explore-ph')).toHaveText('0.00');await expect(page.locator('#explore-scale svg')).toHaveAttribute('aria-label','pH scale. Current pH 0.00.');
 await expect(page.locator('#panel-explore')).not.toContainText('-0.00');
 await page.locator('#solute').selectOption('naoh');await expect(page.locator('#explore-poh')).toHaveText('0.00');
});
test('builder has HH fraction, effective range and nonbuffer explanations',async({page})=>{
 await page.goto('/ph-buffer-lab/?mode=buffer&pair=phosphate');await expect(page.locator('#builder-pair')).toHaveValue('phosphate');
 await expect(page.locator('#builder-hh')).toHaveText('7.21');await slide(page,'a',-2);await expect(page.locator('#builder-hh')).toHaveText('6.21');
 await expect(page.locator('.zsa-pb-fraction span').first()).toHaveText('[A⁻]');await expect(page.locator('#buffer-range')).toContainText('6.21 to 8.21');
 await page.locator('#nonbuffer').selectOption('naoh');await expect(page.locator('#nonbuffer-why')).toContainText('no weak conjugate acid');
 await page.locator('#use-stress').click();await expect(page.locator('#panel-stress')).toBeVisible();await expect(page.locator('#stress-pair')).toHaveValue('phosphate');
});
test('stress reference, stoichiometry, depletion, reversal, data and reset',async({page})=>{
 await page.goto('/ph-buffer-lab/?mode=stress&pair=acetate&capacity=0.20');await expect(page.locator('#buffer-ph')).toHaveText('pH 4.74');await page.locator('#acid-large').click();
 await expect(page.locator('#water-ph')).toHaveText('pH 3.00');await expect(page.locator('#buffer-ph')).toHaveText('pH 4.73');await expect(page.locator('#stress-reaction')).toContainText('A⁻ + H₃O⁺ → HA + H₂O');
 await slide(page,'capacity',-2);await expect(page.locator('#data-body tr')).toHaveCount(1);
 await page.locator('#acid-large').evaluate(el=>{for(let i=0;i<8;i++)el.click();});await expect(page.locator('#stress-status')).toContainText('nearly exhausted');
 expect(Number((await page.locator('#buffer-ph').innerText()).slice(3))).toBeLessThan(3);
 await page.locator('#base-small').click();await expect(page.locator('#stress-reaction')).toContainText('Excess strong reagent reacts first');
 await page.locator('#base-large').evaluate(el=>{for(let i=0;i<8;i++)el.click();});await expect(page.locator('#stress-reaction')).toContainText('HA + OH⁻');
 await expect(page.locator('#data-body tr')).toHaveCount(18);
 const download=page.waitForEvent('download');await page.locator('#download-data').click();const file=await download;
 expect(file.suggestedFilename()).toBe('zornscience-ph-buffer-data.csv');const csv=fs.readFileSync(await file.path(),'utf8');expect(csv).toContain('Volume added (mL),HCl total (mL)');expect(csv.trim().split('\n')).toHaveLength(19);
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true}));await page.locator('#copy-data').click();await expect(page.locator('#copy-fallback')).toBeVisible();await expect(page.locator('#copy-fallback')).toBeFocused();
 await page.locator('#stress-reset').click();await expect(page.locator('#data-body tr')).toHaveCount(1);await expect(page.locator('#water-ph')).toHaveText('pH 7.00');
});
test('all challenges give immediate explanatory feedback',async({page})=>{
 await page.goto('/ph-buffer-lab/?mode=challenge');await page.locator('#challenge-ratio').fill('0.57544');await page.locator('#check-design').click();await expect(page.locator('#design-feedback')).toContainText('Correct.');
 await page.locator('#challenge-pair').selectOption('ammonium');await expect(page.locator('#design-feedback')).toContainText('within 1');
 await slide(page,'blood-ratio',11.2);await expect(page.locator('#blood-feedback')).toContainText('In range: pH 7.40');
 await page.locator('#indicator').selectOption('phenolphthalein');await expect(page.locator('#indicator-feedback')).toContainText('Correct.');await expect(page.locator('#indicator-feedback')).toContainText('colorless to pink');
});
for(const lang of ['en','es'])test(lang+' mobile modes, keyboard tabs, offline operation and accessibility',async({page,context})=>{
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1'))external.push(r.url());});
 await page.goto('/ph-buffer-lab/?mode=stress&pair=acetate'+(lang==='es'?'&lang=es':''));await page.evaluate(()=>document.fonts.ready);
 await context.setOffline(true);await page.locator('#acid-large').click();await expect(page.locator('#water-ph')).toHaveText('pH 3.00');
 for(const width of [1366,390,320]){await page.setViewportSize({width,height:844});for(const mode of ['explore','buffer','stress','challenge']){
  await page.locator('#tab-'+mode).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  for(const n of await page.locator('[role="tabpanel"]:visible button').all()){const box=await n.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(width+1);}
 }}
 await page.locator('#tab-explore').focus();await page.keyboard.press('ArrowRight');await expect(page.locator('#tab-buffer')).toBeFocused();await expect(page.locator('#panel-buffer')).toBeVisible();
 if(lang==='es'){await expect(page.locator('html')).toHaveAttribute('lang','es-MX');await expect(page.locator('h1')).toHaveText('Laboratorio de pH y soluciones amortiguadoras');await expect(page.locator('#nonbuffer-why')).toContainText('no forma una solución amortiguadora');}
 await page.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8'));
 for(const mode of ['explore','buffer','stress','challenge']){await page.locator('#tab-'+mode).click();const violations=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return r.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)}));});expect(violations).toEqual([]);}
 expect(errors).toEqual([]);expect(external).toEqual([]);
});
test('Spanish dynamic feedback, CSV, share dialog, embed mode and index card',async({page})=>{
 await page.goto('/ph-buffer-lab/?lang=es&mode=challenge');await page.locator('#challenge-ratio').fill('0.57544');await page.locator('#check-design').click();await expect(page.locator('#design-feedback')).toContainText('Correcto.');
 await page.locator('#indicator').selectOption('phenolphthalein');await expect(page.locator('#indicator-feedback')).toContainText('incoloro a rosa');
 await page.locator('#tab-stress').click();await page.locator('#acid-large').click();await expect(page.locator('#stress-reaction')).toContainText('Reacción de la solución amortiguadora');
 const download=page.waitForEvent('download');await page.locator('#download-data').click();expect(fs.readFileSync(await(await download).path(),'utf8')).toContain('pH del agua');
 await page.getByRole('button',{name:'Compartir actividad'}).click();await expect(page.locator('#zsa-header-share-url')).toHaveValue('https://activities.zornscience.org/ph-buffer-lab/?lang=es');await page.keyboard.press('Escape');
 await page.goto('/ph-buffer-lab/?embed=1');await expect(page.locator('.zsa-back')).toBeHidden();await expect(page.locator('footer')).toBeHidden();
 await page.goto('/?lang=es');await expect(page.getByRole('link',{name:'Laboratorio de pH y soluciones amortiguadoras'})).toHaveAttribute('href',/ph-buffer-lab\/\?lang=es/);
});
test('shortcut accepts the acetic acid lesson and the 5 percent boundary in both languages',async({page})=>{
 for(const lang of ['en','es']){
  for(const [c,percent,accepted]of [['0.10','1.34',true],['0.0072','5.00',true],['0.0069','5.11',false]]){
   await page.goto('/ph-buffer-lab/?mode=explore&solute=acetic&concentration='+c+'&method=1&lang='+lang);
   await expect(page.locator('#method-content')).toContainText(percent+'%');
   await expect(page.locator('#method-content')).toContainText(lang==='en'?(accepted?'Yes, close enough. The shortcut and the exact pH agree within about 0.01.':'No. The shortcut is unreliable here. Use the exact equilibrium result.'):(accepted?'Sí, es suficientemente cercano.':'No. La aproximación no es confiable aquí.'));
   if(c==='0.10')await expect(page.locator('#method-content')).toContainText(lang==='en'?'Student pH = 2.87; exact pH = 2.88.':'2.87');
   await expect(page.locator('#explore-ph')).toHaveText(/\d+\.\d{2}/);
  }
 }
});
test('default 0.020 M buffer exhausts at 10 mL, with six addition buttons and integer graph ticks',async({page})=>{
 for(const lang of ['en','es']){
  await page.goto('/ph-buffer-lab/?mode=stress&pair=acetate&lang='+lang);
  await expect(page.locator('#capacity-value')).toHaveText('2.0 × 10⁻² M');
  await expect(page.locator('#capacity-note')).toContainText('10.00 mL');
  await expect(page.locator('.zsa-pb-additions button')).toHaveCount(6);
  await expect(page.locator('#acid-bulk')).toHaveText(lang==='en'?'Add 5.0 mL HCl':'Agregar 5.0 mL de HCl');
  await expect(page.locator('#base-bulk')).toHaveText(lang==='en'?'Add 5.0 mL NaOH':'Agregar 5.0 mL de NaOH');
  for(const direction of ['acid','base']){
   await page.locator('#stress-reset').click();
   await page.locator('#'+direction+'-bulk').click();await page.locator('#'+direction+'-bulk').click();
   await expect(page.locator('#data-body tr').last().locator('td').nth(1)).toHaveText('10.00');
   await expect(page.locator('#stress-status')).toContainText(lang==='en'?'nearly exhausted':'casi agotado');
   await page.locator('#'+direction+'-bulk').click();
   await expect(page.locator('#data-body tr').last().locator('td').nth(1)).toHaveText('15.00');
   const labels=await page.locator('#stress-graph text[y="288"]').allTextContents();
   expect(labels).toEqual(['0','5','10','15']);
  }
 }
});
for(const lang of ['en','es']){
 test('singular reading, capacity note and buffer terminology in '+lang,async({page})=>{
  await page.goto('/ph-buffer-lab/?mode=stress&pair=acetate&capacity=0.20'+(lang==='es'?'&lang=es':''));
  const desc=await page.locator('#graph-desc').textContent();
  const note=await page.locator('#capacity-note').textContent();
  if(lang==='en'){
   expect(desc).toMatch(/1 reading\./);expect(desc).not.toMatch(/1 readings/);
   expect(note).toMatch(/would consume all of the conjugate base \(A⁻\), and .* would consume all of the weak acid \(HA\)\. More total buffer means more capacity\./);
  }else{
   expect(desc).toMatch(/1 lectura\./);expect(desc).not.toMatch(/1 lecturas/);
   expect(note).toMatch(/consumirían toda la base conjugada \(A⁻\).*consumirían todo el ácido débil \(HA\)/);
   const text=await page.locator('body').innerText();
   expect(text).not.toMatch(/\b(el|un|del) amortiguador\b/i);
  }
  await page.locator('#acid-large').click();
  const desc2=await page.locator('#graph-desc').textContent();
  expect(desc2).toMatch(lang==='en'?/2 readings\./:/2 lecturas\./);
 });
}
// Lab bench (1.1.0). Reduced motion is set with page.emulateMedia.
test('explorer beaker: indicator color follows pH and ions follow concentration',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/ph-buffer-lab/?mode=explore&solute=hcl&concentration=0.10');
 const beaker=page.locator('#explore-beaker'),liquid=beaker.locator('path').first(),ions=(shape)=>beaker.locator('g g '+shape);
 await expect(beaker).toHaveAttribute('aria-label','Beaker of Hydrochloric acid at pH 1.00. Universal indicator is red. 28 H₃O⁺ and 0 OH⁻ drawn on a log scale.');
 await expect(page.locator('#explore-bench-status')).toHaveText('Indicator color: red. pH meter: 1.00.');
 await expect(beaker).toContainText('1.00');await expect(ions('circle')).toHaveCount(28);await expect(ions('rect')).toHaveCount(0);
 const red=await liquid.getAttribute('fill');
 // Ten times more dilute: 4 fewer H₃O⁺ drawn, and the color moves toward orange.
 await slide(page,'concentration',-2);await expect(ions('circle')).toHaveCount(24);expect(await liquid.getAttribute('fill')).not.toBe(red);
 await page.locator('#solute').selectOption('naoh');await expect(beaker).toHaveAttribute('aria-label',/at pH 12\.00\. Universal indicator is violet\. 0 H₃O⁺ and 24 OH⁻/);await expect(ions('rect')).toHaveCount(24);
 // The log scale holds up to 1 M: 32 ions, 4 more than at 0.10 M.
 await slide(page,'concentration',0);await expect(ions('rect')).toHaveCount(32);
 await page.locator('#solute').selectOption('nh3');await slide(page,'concentration',-3);await expect(beaker).toHaveAttribute('aria-label',/at pH 10\.\d\d\. Universal indicator is blue\./);
 // Pure water region: both ions at 1 × 10⁻⁷ M give 4 of each.
 await page.locator('#solute').selectOption('hcl');await slide(page,'concentration',-7);await expect(page.locator('#explore-ph')).toHaveText('6.79');await expect(beaker).toHaveAttribute('aria-label',/green/);
 await expect(page.locator('#explore-motion')).toBeHidden();
});
test('explorer ions are still at load and move after a change, with Pause motion',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/ph-buffer-lab/');
 const first=page.locator('#explore-beaker g g').first(),before=await first.getAttribute('transform');await page.waitForTimeout(400);
 expect(await first.getAttribute('transform'),'still at load').toBe(before);
 await slide(page,'concentration',-1.5);await page.waitForTimeout(300);const moved=page.locator('#explore-beaker g g').first();
 expect(await moved.getAttribute('transform')).not.toBe(before);
 await page.locator('#explore-motion').click();await expect(page.locator('#explore-motion')).toHaveAttribute('aria-pressed','true');await expect(page.locator('#explore-motion')).toHaveText('Play motion');
 await page.waitForTimeout(100);const paused=await moved.getAttribute('transform');await page.waitForTimeout(300);expect(await moved.getAttribute('transform')).toBe(paused);
 expect(errors).toEqual([]);
});
test('stress beakers take the same drops, and the pH marker and color move drop by drop',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/ph-buffer-lab/?mode=stress&pair=acetate&capacity=0.020');
 const water=page.locator('#water-beaker'),buffer=page.locator('#buffer-beaker');
 await expect(page.locator('#water-desc')).toHaveText('Volume 100.0 mL, pH 7.00. Universal indicator is green.');
 const marker=el=>el.locator('g path').last().getAttribute('d'),x=d=>Number(d.match(/L ([\d.]+) [\d.]+ Z/)[1]);
 const start=x(await marker(water)),bufferStart=x(await marker(buffer));
 await page.locator('#acid-large').click();
 await expect(water).toContainText('+20 drops');await expect(water).toContainText('HCl');await expect(buffer).toContainText('+20 drops');
 // Mid-animation the water marker is between pH 7.00 and 3.00; at the end it sits at 3.00 and the text agrees.
 await page.waitForTimeout(500);const mid=x(await marker(water));
 await expect(page.locator('#water-desc')).toHaveText('Volume 101.0 mL, pH 3.00. Universal indicator is orange.');
 await page.waitForTimeout(2500);const end=x(await marker(water));expect(end).toBeLessThan(start);expect(mid).toBeLessThanOrEqual(start);expect(mid).toBeGreaterThanOrEqual(end);
 expect(end).toBeCloseTo(20+3/14*190,0);
 // The buffer marker moves much less than the water marker.
 const bufferEnd=x(await marker(buffer));expect(bufferStart-bufferEnd).toBeGreaterThan(0);expect(bufferStart-bufferEnd).toBeLessThan((start-end)/5);
 await expect(page.locator('#data-body tr')).toHaveCount(2);
 expect(errors).toEqual([]);
});
test('stress beakers with reduced motion and in Mexican Spanish',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/ph-buffer-lab/?mode=stress&pair=acetate&capacity=0.020&lang=es');
 await page.locator('#base-small').click();await expect(page.locator('#water-beaker')).toContainText('+2 gotas');await expect(page.locator('#water-beaker')).toContainText('NaOH');
 await expect(page.locator('#water-desc')).toHaveText(/^Volumen 100\.1 mL, pH \d+\.\d\d\. El indicador universal está (azul|violeta|verde azulado)\.$/);
 await page.locator('#tab-explore').click();await expect(page.locator('#explore-bench-status')).toHaveText('Color del indicador: rojo. Medidor de pH: 1.00.');
 await expect(page.locator('.zsa-pb-bench')).not.toContainText(/Beaker|Circles|Indicator|drawn|drops/);
});
test('every falling drop reaches the liquid, and 5.0 mL animates all 100 drops',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/ph-buffer-lab/?mode=stress&pair=acetate&capacity=0.020');
 // Watch the drops on every frame: the lowest point any drop reaches, and the most drops in the air at once.
 const watch=()=>page.evaluate(()=>new Promise(done=>{const g=document.querySelector('#water-beaker');let low=0,most=0,frames=0;
  (function frame(){const ys=[...g.querySelectorAll('path[fill="#e7f1f6"]')].map(p=>Number(p.getAttribute('d').split(' ')[2]));if(ys.length)low=Math.max(low,...ys);most=Math.max(most,ys.length);
   if(++frames<240)requestAnimationFrame(frame);else done({low,most});})();}));
 // The water surface starts at y = 111 (100.0 mL); a drop is drawn from y = 58 until just above it.
 let p=watch();await page.locator('#acid-large').click();let r=await p;expect(r.low).toBeGreaterThan(100);
 // 100 drops about 18 ms apart, each falling for 260 ms: more than 8 are in the air at once (25 drops would give at most 4).
 p=watch();await page.locator('#acid-bulk').click();r=await p;expect(r.low).toBeGreaterThan(95);expect(r.most).toBeGreaterThan(8);
 await expect(page.locator('#water-desc')).toHaveText(/^Volume 106\.0 mL, pH /);
});
