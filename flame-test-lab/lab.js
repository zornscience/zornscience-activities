(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="flame-test-lab"]');
  var i18n;
  if (root) root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  // Every visible string is one full template from data.js, filled with values. English is the fallback.
  function t(text, values) {
    values = values || {};
    if (i18n) return i18n.text(text, values);
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k] === undefined ? m : values[k]; });
  }
// The eight known salts come from model.js, the only copy.
let model;if(root)root.dispatchEvent(new CustomEvent('flame-test-model',{detail:{receive:api=>{model=api;}}}));
if(!model)return;
const salts=model.salts;
const $=id=>document.getElementById(id);let unknown;const observed=new Set();
function bottle(s,id=s.id){const b=document.createElement('button');b.className='sample';b.dataset.sample=id;b.setAttribute('aria-label',t('Test')+' '+t(s.name)+' '+(id==='unknown'?t(s.formula):s.formula));const glass=document.createElement('span');glass.className='bottle';glass.setAttribute('aria-hidden','true');const symbol=document.createElement('span');symbol.dataset.symbol=s.symbol;glass.append(symbol);const text=document.createElement('span');const name=document.createElement('span');name.className='sample-name';name.textContent=t(s.name);const formula=document.createElement('span');formula.className='formula';formula.textContent=id==='unknown'?t(s.formula):s.formula;text.append(name,' ',formula);b.append(glass,text);b.addEventListener('click',()=>test(id));return b}
salts.forEach(s=>$('samples').append(bottle(s)));$('unknown-row').append(bottle({id:'unknown',name:'Unknown sample',symbol:'?',formula:'One of the eight known salts'},'unknown'));
var test=function(id){if(id!=='unknown'&&!salts.some(s=>s.id===id))return;const s=id==='unknown'?unknown:salts.find(s=>s.id===id);observed.add(id);$('dropzone').dataset.flame=s.id;$('dropzone').classList.add('testing');$('sample-label').textContent=id==='unknown'?t('UNKNOWN SAMPLE · OBSERVING'):t(`${s.name.toUpperCase()} CHLORIDE · {formula}`,{formula:s.formula});$('observation').textContent=t(s.observation+' flame');$('color-chip').dataset.flame=s.id;document.querySelectorAll('.sample').forEach(b=>{b.classList.toggle('selected',b.dataset.sample===id);b.classList.toggle('tested',observed.has(b.dataset.sample))});$('progress').textContent=t('{count} / 8 tested',{count:[...observed.keys()].filter(k=>k!=='unknown').length})}
function clearFlame(){delete $('dropzone').dataset.flame;$('dropzone').classList.remove('testing');$('sample-label').textContent=t('BUNSEN BURNER · READY');$('observation').textContent=t('A clean blue flame. Ready to explore?');delete $('color-chip').dataset.flame;document.querySelectorAll('.sample').forEach(b=>b.classList.remove('selected'))}
function reset(){unknown=salts[Math.floor(Math.random()*salts.length)];observed.clear();$('progress').textContent=t('{count} / 8 tested',{count:0});document.querySelectorAll('.sample').forEach(b=>b.classList.remove('tested'));clearFlame()}
// Drag a bottle into the flame (or click it). A floating copy follows the pointer, the chamber lights up when it is over
// the burner, and dropping it there tests the sample. Touch needs a short hold so the tray still scrolls.
const scene=$('dropzone'),sw=$('swatches');
salts.forEach(s=>{const c=document.createElement('span');c.className='swatch';c.dataset.sw=s.id;const l=document.createElement('b');l.textContent=s.symbol;c.append(l);sw.append(c)});
const burst=document.createElement('div');burst.className='sparks';burst.setAttribute('aria-hidden','true');for(let i=0;i<12;i++)burst.append(document.createElement('i'));scene.append(burst);
function pop(){scene.classList.remove('dip');void scene.offsetWidth;scene.classList.add('dip')}
// The lifted chip follows the bottle in the flame, not the flame color, so testing the unknown never points at its salt.
function markSwatches(){const known=document.querySelector('#samples .sample.selected');document.querySelectorAll('.swatch').forEach(c=>{c.classList.toggle('got',observed.has(c.dataset.sw));c.classList.toggle('now',!!known&&known.dataset.sample===c.dataset.sw)})}
const baseTest=test,baseClear=clearFlame,baseReset=reset;
// Describe the image with the same translated color the live readout shows, only after a test.
test=function(id){baseTest(id);scene.setAttribute('aria-describedby','observation');pop();markSwatches()};
clearFlame=function(){baseClear();scene.removeAttribute('aria-describedby');markSwatches()};
reset=function(){baseReset();markSwatches()};
let drag=null,suppress=false;
function over(x,y){const r=scene.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
function endDrag(drop,x,y){if(!drag)return;const d=drag;drag=null;if(d.ghost)d.ghost.remove();scene.classList.remove('hot');d.btn.classList.remove('dragging');document.removeEventListener('touchmove',blockTouch);if(drop&&over(x,y))test(d.id)}
function blockTouch(e){if(drag&&drag.on)e.preventDefault()}
function moveGhost(g,x,y){g.style.setProperty('--gx',x+'px');g.style.setProperty('--gy',y+'px')}
document.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;if(!drag.on){if(drag.touch)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;begin(e.clientX,e.clientY)}moveGhost(drag.ghost,e.clientX,e.clientY);scene.classList.toggle('hot',over(e.clientX,e.clientY))});
document.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.pid)return;if(drag.on){suppress=true;setTimeout(()=>{suppress=false},0)}clearTimeout(drag.timer);endDrag(drag.on,e.clientX,e.clientY)});
document.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.pid){clearTimeout(drag.timer);endDrag(false)}});
function begin(x,y){if(!drag||drag.on)return;drag.on=true;drag.btn.classList.add('dragging');const g=drag.btn.querySelector('.bottle').cloneNode(true);g.classList.add('ghost');g.setAttribute('aria-hidden','true');document.body.append(g);drag.ghost=g;moveGhost(g,x,y);document.addEventListener('touchmove',blockTouch,{passive:false});scene.classList.toggle('hot',over(x,y))}
document.querySelectorAll('.sample').forEach(b=>{b.addEventListener('click',e=>{if(suppress){e.stopImmediatePropagation();e.preventDefault()}},true);b.addEventListener('pointerdown',e=>{if(e.button>0)return;drag={btn:b,id:b.dataset.sample,pid:e.pointerId,x:e.clientX,y:e.clientY,on:false,touch:e.pointerType==='touch',ghost:null,timer:0};if(drag.touch){const d=drag;d.timer=setTimeout(()=>{if(drag===d)begin(d.x,d.y)},260)}});b.addEventListener('dragstart',e=>e.preventDefault())});
// Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js): the model, a setup and the readouts as the page
// prints them. s = {unknown: "li" | "na" | "k" | "ca" | "sr" | "ba" | "cu" | "cs"}: setup starts a fresh investigation
// (reset(): no tested marks, the clean blue flame), then fixes the mystery sample so every student has the same one.
// New investigation still picks a random unknown. The student then clicks the bottles. Focus stays where it is.
root.addEventListener('zsa-ft:request-lab',e=>e.detail.receive({
 model,
 setup(s){reset();unknown=model.byId(s.unknown);},
 // The page language's text: #observation, the bottle text (name and formula) and #progress.
 format:{
  flame:id=>t(model.byId(id).observation+' flame'),
  sample:id=>{const x=model.byId(id);return t(x.name)+' '+x.formula;},
  progress:n=>t('{count} / 8 tested',{count:n})
 }
}));
$('clear').onclick=clearFlame;
$('new').onclick=reset;
reset();
})();
