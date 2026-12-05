'use strict';
const {test,expect}=require('@playwright/test');
test('refraction, total internal reflection, critical angle and matching indices',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/snells-law-lab/');
 await expect(page.locator('#refraction')).toHaveText('28.1°');
 await page.locator('#tir-mode').click();
 await expect(page.locator('#refraction')).toHaveText('No transmitted ray');
 await expect(page.locator('#scene-state')).toHaveText('TOTAL INTERNAL REFLECTION');
 await page.locator('#critical').click();
 await expect(page.locator('#refraction')).toHaveText('90.0°');
 await page.locator('#surrounding').selectOption('glass');
 await expect(page.locator('#critical')).toBeDisabled();
 await expect(page.locator('#explanation')).toContainText('Matching indices');
 await page.locator('#block').selectOption('custom');
 await page.locator('#block-index').fill('2.5');await page.locator('#block-index').press('Tab');
 await expect(page.locator('#block-n')).toHaveText('n = 2.500');
 await page.locator('#laser-power').click();await expect(page.locator('#beams path')).toHaveCount(0);
 await page.locator('#reset').click();await expect(page.locator('#refraction')).toHaveText('28.1°');
 expect(errors).toEqual([]);
});
test('snapping, dragging, keyboard controls, dialog, share and mobile fit',async({page})=>{
 await page.goto('/snells-law-lab/');
 await page.locator('#snap').click();await expect(page.locator('#protractor')).toHaveAttribute('transform','translate(480 300)');
 await page.locator('#show-protractor').uncheck();await expect(page.locator('#protractor')).toBeHidden();
 await page.locator('#show-normal').uncheck();await expect(page.locator('#normal-lines')).toBeHidden();
 await page.locator('#laser').focus();await page.keyboard.press('Home');await expect(page.locator('#incidence')).toHaveText('0.0°');
 await page.keyboard.press('ArrowRight');await expect(page.locator('#incidence')).toHaveText('1.0°');
 await page.locator('#reset').click();
 await page.locator('#laser').scrollIntoViewIfNeeded();
 const svg=await page.locator('#bench').boundingBox();
 const point=(x,y)=>({x:svg.x+x*svg.width/960,y:svg.y+y*svg.height/620});
 let p=point(285,105);await page.mouse.move(p.x,p.y);await page.mouse.down();p=point(276,182);await page.mouse.move(p.x,p.y,{steps:5});await page.mouse.up();
 expect(parseFloat(await page.locator('#incidence').textContent())).toBeGreaterThan(50);
 await page.locator('#zsa-th-instructions-open').click();await expect(page.locator('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('#zsa-th-instructions-open')).toBeFocused();
 await page.locator('#zsa-th-share-toggle').click();await expect(page.locator('#zsa-th-share-url')).toHaveValue('https://activities.zornscience.org/snells-law-lab/');await page.keyboard.press('Escape');
 for(const width of [390,320]){await page.setViewportSize({width,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
});
test('protractor drag snaps and accessibility scan has no serious violations',async({page})=>{
 await page.goto('/snells-law-lab/');
 const box=await page.locator('#bench').boundingBox();const xy=(x,y)=>[box.x+x*box.width/960,box.y+y*box.height/620];
 await page.mouse.move(...xy(770,155));await page.mouse.down();await page.mouse.move(...xy(480,300),{steps:10});await page.mouse.up();
 await expect(page.locator('#protractor')).toHaveAttribute('transform','translate(480 300)');
 await page.addScriptTag({url:'/node_modules/axe-core/axe.min.js'});
 const issues=await page.evaluate(async()=> (await axe.run()).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
 expect(issues).toEqual([]);
});
test('investigations scaffold measurement, controlled comparisons and the critical threshold',async({page})=>{
 await page.goto('/snells-law-lab/');
 await page.locator('.investigation summary').click();
 await page.locator('#investigate-measure').click();
 await expect(page.locator('#refraction')).toHaveText('Measure θ₂');
 await expect(page.locator('#scene-desc')).not.toContainText('28.1');
 await expect(page.locator('#protractor')).toHaveAttribute('transform','translate(480 300)');
 await expect(page.locator('#critical')).toBeHidden();
 await page.locator('.equation summary').click();
 await expect(page.locator('#equation-values')).not.toContainText('28.1');
 await page.locator('#show-values').check();
 await expect(page.locator('#refraction')).toHaveText('28.1°');
 await expect(page.locator('#equation-values')).toContainText('0.7071');
 await page.locator('#investigate-materials').click();
 await page.locator('#block').selectOption('diamond');
 await expect(page.locator('#incidence')).toHaveText('45.0°');
 expect(parseFloat(await page.locator('#refraction').textContent())).toBeLessThan(28.1);
 await page.locator('#investigate-tir').click();
 await expect(page.locator('#ray-direction')).toHaveText('Glass → Air');
 await expect(page.locator('#index-key')).toContainText('n₁ = 1.500');
 await expect(page.locator('#critical-reading')).toHaveText('Find θc');
 await page.locator('#show-values').check();
 await page.locator('#below-critical').click();
 await expect(page.locator('#scene-state')).toHaveText('REFRACTION');
 await page.locator('#above-critical').click();
 await expect(page.locator('#scene-state')).toHaveText('TOTAL INTERNAL REFLECTION');
 await expect(page.locator('#equation-values')).toContainText('> 1');
 await page.locator('#laser-power').click();await expect(page.locator('#angle-arcs path')).toHaveCount(0);
 await page.locator('#reset').click();
 await expect(page.locator('#show-values')).toBeChecked();
 await expect(page.locator('#ray-direction')).toHaveText('Air → Glass');
 await page.setViewportSize({width:390,height:844});
 const bench=await page.locator('.bench-card').boundingBox(),settings=await page.locator('#material-settings').boundingBox();
 expect(bench.y).toBeLessThan(settings.y);
 await page.locator('.mobile-settings').click();await expect(page.locator('#material-settings')).toBeFocused();
});

test('touch measurement zoom stays readable and resets to the full apparatus',async({browser,baseURL})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});const page=await context.newPage();
 await page.goto(new URL('/snells-law-lab/',baseURL).href);
 await page.locator('#zoom').tap();await expect(page.locator('#bench')).toHaveAttribute('viewBox','315 135 330 330');
 await expect(page.locator('#protractor')).toHaveAttribute('transform','translate(480 300)');
 await page.locator('#show-values').uncheck();await expect(page.locator('#critical-note')).toContainText('No critical angle');
 await page.locator('#zoom').tap();await expect(page.locator('#bench')).toHaveAttribute('viewBox','0 0 960 620');
 await page.locator('#reset').tap();await expect(page.locator('#show-values')).toBeChecked();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await context.close();
});

test('in a lesson frame at phone width, Change materials scrolls the frame and leaves the lesson where it is',async({page,baseURL})=>{
 // The shared embed script sent every link to the top window, in-page links included, so the lesson navigated to the activity.
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 const lesson=page.url();
 await page.setContent('<iframe title="Snell lab" width="390" height="700" src="/snells-law-lab/?embed=1"></iframe>');
 const frame=await (await page.locator('iframe').elementHandle()).contentFrame();
 const link=frame.getByRole('link',{name:/Change materials/});
 await expect(link).toBeVisible();
 await expect(link).not.toHaveAttribute('target','_top');
 await link.click();
 await expect.poll(()=>frame.url()).toContain('#material-settings');
 expect(page.url()).toBe(lesson);
 await expect(frame.locator('#material-settings')).toBeInViewport();
 // A link that leaves the activity still opens in the lesson's window.
 expect(await frame.locator('a[href]:not([href^="#"])').evaluateAll(a=>a.filter(n=>n.offsetParent!==null&&n.getAttribute('href')!=='#').every(n=>n.target==='_top'))).toBe(true);
});
