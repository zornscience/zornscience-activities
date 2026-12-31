"use strict";
const {test,expect}=require('@playwright/test');
const sequences=[
['1','A b/c','2','+','3','A b/c','4','ENTER'],
['2nd','x²','1','4','4',')','ENTER'],
['SIN','3','0',')','ENTER'],
['6','×','(','4','+','3',')','ENTER'],
['5','PRB','right','ENTER','2','ENTER'],
['LOG','1','0','0','0',')','ENTER']
];
async function key(page,k){await page.locator('[data-key]').evaluateAll((elements,k)=>elements.find(e=>e.dataset.key===k).click(),k);}
test('calculator supports all guided exercises under the site CSP',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/scientific-calculator/');
 for(let i=0;i<sequences.length;i++){
   await page.locator('.lesson').nth(i).click();
   for(const k of sequences[i])await key(page,k);
   await expect(page.locator('#lesson-detail')).toContainText('Nice work');
 }
 await expect(page.locator('#history-list button')).toHaveCount(6);
 expect(errors).toEqual([]);
});
test('calculator supports memory, statistics, keyboard input and mobile navigation',async({page})=>{
 await page.goto('/scientific-calculator/');
 await page.locator('#expression').click(); // the keyboard works once the calculator has focus
 await page.keyboard.type('2+3*4');await page.keyboard.press('Enter');
 await expect(page.locator('#answer')).toHaveText('14');
 for(const k of ['STO►','ENTER','CLEAR','MEMVAR','ENTER','x²','ENTER'])await key(page,k);
 await expect(page.locator('#answer')).toHaveText('196');
 await page.locator('#reset').click();
 for(const k of ['2nd','DATA','ENTER','DATA'])await key(page,k);
 await page.locator('#dataset').fill('2\n4\n6');await page.locator('#save-data').click();
 for(const k of ['STATVAR','right','ENTER'])await key(page,k);
 await expect(page.locator('#answer')).toHaveText('4');
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('button',{name:'Instructions'}).click();
 await expect(page.locator('#modal')).toBeVisible();
 await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.goto('/');await page.getByRole('link',{name:'Scientific Calculator Practice',exact:true}).click();
 await expect(page).toHaveURL(/scientific-calculator\/$/);
});

// Audit finding F-01 (WCAG 2.1.4): the shortcuts listened on the whole page, so ArrowDown outside the calculator edited
// it instead of scrolling, and typed digits changed the expression from anywhere on the page.
for(const size of [{width:1366,height:657},{width:320,height:640}]){
 test('keyboard shortcuts work only while the calculator has focus at '+size.width+' px',async({page})=>{
   await page.setViewportSize(size);
   await page.goto('/scientific-calculator/');
   await page.getByRole('heading',{level:1}).click();
   await page.evaluate(()=>scrollTo(0,0));
   await page.keyboard.press('ArrowDown');
   await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(0);
   await page.keyboard.type('123');
   await expect(page.locator('#expression')).toHaveText(/^\D*$/);
   // Tab to a control outside the calculator: still nothing.
   await page.getByRole('button',{name:'Instructions'}).focus();
   await page.keyboard.type('45');
   await expect(page.locator('#expression')).toHaveText(/^\D*$/);
   // A click on the calculator turns the shortcuts on: typing, Enter, arrows and a menu.
   await page.locator('#expression').click();
   await page.keyboard.type('2+2');await page.keyboard.press('Enter');
   await expect(page.locator('#answer')).toHaveText('4');
   await page.keyboard.press('ArrowUp');
   await expect(page.locator('#expression')).toContainText('2+2');
   await page.keyboard.press('Escape');
   await key(page,'PRB');await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
   await expect(page.locator('#expression')).toContainText('nCr');
   // So does a tap on a key, and Enter after it still evaluates.
   await page.locator('#reset').click();await page.getByRole('heading',{level:1}).click();
   await page.locator('[data-key="7"]').click();await page.keyboard.type('*6');await page.keyboard.press('Enter');
   await expect(page.locator('#answer')).toHaveText('42');
 });
}

// Audit finding F-03: starting a guided exercise always asked for a smooth scroll, even with reduced motion on.
for(const motion of ['reduce','no-preference']){
 test('starting a guided exercise scrolls '+(motion==='reduce'?'without animation when motion is reduced':'smoothly otherwise'),async({page})=>{
   await page.emulateMedia({reducedMotion:motion});
   await page.setViewportSize({width:320,height:640});
   await page.addInitScript(()=>{const real=Element.prototype.scrollIntoView;window.__scrolls=[];Element.prototype.scrollIntoView=function(o){window.__scrolls.push(o&&o.behavior);return real.call(this,o)};});
   await page.goto('/scientific-calculator/');
   const count=await page.locator('.lesson').count();
   for(let i=0;i<count;i++){
     await page.locator('.lesson').nth(i).click();
     await expect(page.locator('#lesson-detail')).toBeInViewport();
   }
   const behaviors=await page.evaluate(()=>window.__scrolls);
   expect(behaviors).toHaveLength(count);
   expect(new Set(behaviors)).toEqual(new Set([motion==='reduce'?'auto':'smooth']));
 });
}
// Audit finding G-04: the empty history message was CSS content, so Spanish pages showed it in English.
for(const [lang,text,tab] of [['en','Your work will appear here. Try your first calculation.','History'],['es','Tu trabajo aparecerá aquí. Haz tu primer cálculo.','Historial']]){
 test('the empty history message is page text in the page language ('+lang+')',async({page})=>{
   await page.goto('/scientific-calculator/'+(lang==='es'?'?lang=es':''));
   await page.locator('[data-tab="history"]').click();
   await expect(page.locator('[data-tab="history"]')).toContainText(tab);
   await expect(page.locator('#history-empty')).toBeVisible();
   await expect(page.locator('#history-empty')).toHaveText(text);
   expect(await page.locator('#history-list').evaluate(e=>getComputedStyle(e,'::after').content)).toBe('none');
   for(const k of ['2','+','2','ENTER'])await key(page,k);
   await expect(page.locator('#history-list button')).toHaveCount(1);
   await expect(page.locator('#history-empty')).toBeHidden();
   await page.locator('#clear-history').click();
   await expect(page.locator('#history-list button')).toHaveCount(0);
   await expect(page.locator('#history-empty')).toBeVisible();
   await expect(page.locator('#history-empty')).toHaveText(text);
 });
}
// Audit finding A-01: an empty bound was read as 0, so Generate with both fields empty closed the dialog and inserted 0.
test('randint refuses an empty bound and keeps the dialog open, and 0 to 0 still gives 0',async({page})=>{
 await page.goto('/scientific-calculator/');
 const open=async()=>{for(const k of ['PRB','right','right','right','right','ENTER'])await key(page,k);await expect(page.locator('#modal')).toBeVisible();};
 for(const [min,max] of [['','6'],['1',''],['','']]){
   await open();
   await page.locator('#rmin').fill(min);await page.locator('#rmax').fill(max);
   await page.locator('#roll').click();
   await expect(page.locator('#modal')).toBeVisible();
   await expect(page.locator('#random-error')).toHaveText('Use whole numbers with maximum ≥ minimum.');
   await page.keyboard.press('Escape');await expect(page.locator('#modal')).toBeHidden();
   await expect(page.locator('#expression')).toHaveText(/^\D*$/);
 }
 await open();
 await page.locator('#rmin').fill('0');await page.locator('#rmax').fill('0');
 await page.locator('#roll').click();
 await expect(page.locator('#modal')).toBeHidden();
 await key(page,'ENTER');
 await expect(page.locator('#answer')).toHaveText('0');
 await page.locator('#reset').click();
 await open();await page.locator('#roll').click();await key(page,'ENTER');
 expect(['1','2','3','4','5','6']).toContain(await page.locator('#answer').textContent());
});

test('ZornScience branding and sharing match the activity shell',async({page})=>{
 await page.goto('/scientific-calculator/');
 await expect(page.getByRole('heading',{level:1})).toHaveText('Scientific Calculator Practice');
 await expect(page.getByRole('link',{name:'ZornScience home'}).locator('img')).toHaveAttribute('src','../favicon.png');
 await expect(page.locator('.calc-top')).toContainText('ZornScience');
 await page.getByRole('button',{name:'Share',exact:true}).click();
 await expect(page.locator('#share-url')).toHaveValue('https://activities.zornscience.org/scientific-calculator/');
});
for(const size of [{width:390,height:844},{width:360,height:640},{width:844,height:390}]){
 test('fullscreen fits all keys and preserves the calculation at '+size.width+'x'+size.height,async({page})=>{
  await page.setViewportSize(size);
  await page.goto('/scientific-calculator/');
  await page.locator('#expression').click();
  await page.keyboard.type('7*8');await page.keyboard.press('Enter');
  await page.getByRole('button',{name:'Fullscreen',exact:true}).click();
  await expect(page.locator('body')).toHaveClass(/calculator-fullscreen/);
  await expect(page.locator('.right')).toBeHidden();
  await expect(page.locator('#answer')).toHaveText('56');
  const bounds=await page.locator('[data-key],#exit-fullscreen,.lcd').evaluateAll(elements=>elements.map(el=>{const r=el.getBoundingClientRect();return {key:el.dataset.key||el.id||'lcd',x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};}));
  for(const r of bounds){expect(r.x,r.key).toBeGreaterThanOrEqual(0);expect(r.y,r.key).toBeGreaterThanOrEqual(0);expect(r.right,r.key).toBeLessThanOrEqual(size.width+1);expect(r.bottom,r.key).toBeLessThanOrEqual(size.height+1);expect(r.height,r.key).toBeGreaterThan(8);}
  for(const k of ['+','1','ENTER'])await key(page,k);
  await expect(page.locator('#answer')).toHaveText('57');
  await page.getByRole('button',{name:'Exit fullscreen calculator'}).click();
  await expect(page.locator('body')).not.toHaveClass(/calculator-fullscreen/);
  await expect(page.locator('.right')).toBeVisible();
  await expect(page.locator('#answer')).toHaveText('57');
 });
}
test('fullscreen fallback works when the native API is unavailable',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(document.documentElement,'requestFullscreen',{value:undefined,configurable:true});});
 await page.setViewportSize({width:390,height:664});
 await page.goto('/scientific-calculator/');
 await page.getByRole('button',{name:'Fullscreen',exact:true}).click();
 await expect(page.locator('body')).toHaveClass(/calculator-fullscreen/);
 await page.keyboard.type('12+3');await page.keyboard.press('Enter');
 await expect(page.locator('#answer')).toHaveText('15');
 await page.keyboard.press('Escape');
 await expect(page.locator('body')).not.toHaveClass(/calculator-fullscreen/);
 await expect(page.locator('#answer')).toHaveText('15');
});

test('native fullscreen exit and denied fullscreen both restore usable controls',async({page})=>{
 await page.goto('/scientific-calculator/');
 await page.getByRole('button',{name:'Fullscreen',exact:true}).focus();
 await page.keyboard.press('Enter');
 await expect(page.locator('body')).toHaveClass(/calculator-fullscreen/);
 const native=await page.evaluate(()=>Boolean(document.fullscreenElement));
 if(native){await page.evaluate(()=>document.exitFullscreen());await expect(page.locator('body')).not.toHaveClass(/calculator-fullscreen/);}
 else await page.getByRole('button',{name:'Exit fullscreen calculator'}).click();
 await page.evaluate(()=>{Object.defineProperty(document.documentElement,'requestFullscreen',{value:()=>Promise.reject(new Error('Not allowed')),configurable:true});});
 await page.getByRole('button',{name:'Fullscreen',exact:true}).click();
 await expect(page.locator('body')).toHaveClass(/calculator-fullscreen/);
 await page.keyboard.type('9*9');await page.keyboard.press('Enter');
 await expect(page.locator('#answer')).toHaveText('81');
 await page.keyboard.press('Escape');
 await expect(page.locator('body')).not.toHaveClass(/calculator-fullscreen/);
});

test('small results keep their value through the keys, Ans and history',async({page})=>{
 // 1E-15 once evaluated to 0, and the 0 became Ans and the history entry.
 await page.goto('/scientific-calculator/');
 for(const k of ['1','2nd','x⁻¹','(−)','1','5','ENTER'])await key(page,k); // 2nd x⁻¹ is EE
 await expect(page.locator('#answer')).toHaveText('1e-15');
 for(const k of ['2nd','(−)','×','2','ENTER'])await key(page,k); // 2nd (−) is ANS
 await expect(page.locator('#answer')).toHaveText('2e-15');
 await expect(page.locator('#history-list button').filter({hasText:'2e-15'})).toHaveCount(1);
 await expect(page.locator('#history-list button').filter({hasText:/1e-15$/})).toHaveCount(1);
 await page.keyboard.type('0.1+0.2-0.3');await page.keyboard.press('Enter');
 await expect(page.locator('#answer')).toHaveText('0');
});

test('Enter on a key reached with the keyboard presses that key; Enter elsewhere evaluates',async({page})=>{
 await page.goto('/scientific-calculator/');
 const k=label=>page.locator(`[data-key="${label}"]`);
 // Enter and Space on a focused digit enter it, as on any button (Enter once evaluated the expression instead).
 await k('7').focus();await page.keyboard.press('Enter');
 await expect(page.locator('#expression')).toHaveText(/^7▏?$/);
 await page.keyboard.press(' ');
 await expect(page.locator('#expression')).toHaveText(/^77▏?$/);
 // A key with no keyboard shortcut of its own works the same way.
 await k('x²').focus();await page.keyboard.press('Enter');
 await expect(page.locator('#expression')).toHaveText(/^77²▏?$/);
 await expect(page.locator('#answer')).toHaveText('0'); // nothing was evaluated (77² would be 5929)
 // A mouse press does not leave focus on the key, so Enter on the keyboard still evaluates.
 await k('CLEAR').click();await k('2').click();await k('+').click();await k('3').click();
 await expect(k('3')).not.toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page.locator('#answer')).toHaveText('5');
});

test('statistics data: blank or space-only lines are skipped, and an empty cell is an error, not a zero',async({page})=>{
 // "4", a line holding only a space, "6" once gave a mean of 3.33 (the space became a zero). Same for a missing y.
 await page.goto('/scientific-calculator/');
 for(const k of ['2nd','DATA','ENTER','DATA'])await key(page,k);
 await page.locator('#dataset').fill('4\n \n\t\n6\n\n');await page.locator('#save-data').click();
 await expect(page.locator('#modal')).toBeHidden();
 for(const k of ['STATVAR','ENTER'])await key(page,k);
 await expect(page.locator('#answer')).toHaveText('2');
 for(const k of ['STATVAR','right','ENTER'])await key(page,k);
 await expect(page.locator('#answer')).toHaveText('5');
 // A cell that is not a number is refused, the table is left as it was, and the dialog stays open with the message.
 for(const k of ['DATA'])await key(page,k);
 for(const bad of ['4\n5,','4\n,5','4\n5 6','4\nabc','4\n0x10','4\n1e','4\nInfinity']){
  await page.locator('#dataset').fill(bad);await page.locator('#save-data').click();
  await expect(page.locator('#data-error'),bad).toHaveText('Check the values. Use one number or one x, y pair per line.');
  await expect(page.locator('#modal')).toBeVisible();
 }
 await page.locator('#dataset').fill('4\n-2.5\n.5\n1e2\n+3');await page.locator('#save-data').click();
 await expect(page.locator('#modal')).toBeHidden();
 // Two-variable data: a pair missing its y is an error, not (x, 0); blank lines between pairs are skipped.
 for(const k of ['2nd','DATA','right','ENTER','DATA'])await key(page,k);
 for(const bad of ['1, 2\n3,','1, 2\n3, ','1, 2\n3']){
  await page.locator('#dataset').fill(bad);await page.locator('#save-data').click();
  await expect(page.locator('#data-error'),bad).toHaveText('Check the values. Use one number or one x, y pair per line.');
 }
 await page.locator('#dataset').fill('1, 2\n \n3, 4');await page.locator('#save-data').click();
 await expect(page.locator('#modal')).toBeHidden();
 for(const k of ['STATVAR','ENTER'])await key(page,k);
 await expect(page.locator('#answer')).toHaveText('2');
});

// Results that were not what the real calculator gives, pressed on the page itself.
const FIXED=[
 [['5','2nd','LOG','2',')','ENTER'],'5×10^(2)','500'],
 [['5','+','3','ENTER','(−)','4','ENTER'],'−4','-4'],
 [['5','+','3','ENTER','−','4','ENTER'],'Ans−4','4'],
 [['2','ENTER','+','1','ENTER','STO►','ENTER','MEMVAR','ENTER','ENTER'],'A','3'],
 [['2nd','.','right','right','right','ENTER','1','.','0','0','5','ENTER'],'1.005','1.01'],
];
for(const [lang,width,height] of [['en',1366,768],['es',1366,768],['en',360,640],['es',360,640]]){
 test('10ˣ after a number, (−) and STO after a result, and FIX ('+lang+', '+width+' px)',async({page})=>{
   await page.setViewportSize({width,height});
   await page.goto('/scientific-calculator/'+(lang==='es'?'?lang=es':''));
   for(const [keys,expression,answer] of FIXED){
     await page.locator('#reset').click();
     for(const k of keys)await page.locator('[data-key="'+k+'"]').click();
     await expect(page.locator('#expression')).toHaveText(expression);
     await expect(page.locator('#answer')).toHaveText(answer);
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
}
