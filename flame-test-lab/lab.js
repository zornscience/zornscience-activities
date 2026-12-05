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
function test(id){if(id!=='unknown'&&!salts.some(s=>s.id===id))return;const s=id==='unknown'?unknown:salts.find(s=>s.id===id);observed.add(id);$('dropzone').dataset.flame=s.id;$('dropzone').classList.add('testing');$('sample-label').textContent=id==='unknown'?t('UNKNOWN SAMPLE · OBSERVING'):t(`${s.name.toUpperCase()} CHLORIDE · {formula}`,{formula:s.formula});$('observation').textContent=t(s.observation+' flame');$('color-chip').dataset.flame=s.id;document.querySelectorAll('.sample').forEach(b=>{b.classList.toggle('selected',b.dataset.sample===id);b.classList.toggle('tested',observed.has(b.dataset.sample))});$('progress').textContent=t('{count} / 8 tested',{count:[...observed.keys()].filter(k=>k!=='unknown').length})}
function clearFlame(){delete $('dropzone').dataset.flame;$('dropzone').classList.remove('testing');$('sample-label').textContent=t('BUNSEN BURNER · READY');$('observation').textContent=t('A clean blue flame. Ready to explore?');delete $('color-chip').dataset.flame;document.querySelectorAll('.sample').forEach(b=>b.classList.remove('selected'))}
function reset(){unknown=salts[Math.floor(Math.random()*salts.length)];observed.clear();$('progress').textContent=t('{count} / 8 tested',{count:0});document.querySelectorAll('.sample').forEach(b=>b.classList.remove('tested'));clearFlame()}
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
