(function () {
  "use strict";
const $=id=>document.getElementById(id);
let M;document.querySelector('.thermo').dispatchEvent(new CustomEvent('equilibrium-lab-model',{detail:{receive:api=>{M=api;}}}));
// Every sentence is one full template from data.js, filled with values. English is the fallback.
let i18n;document.querySelector('.thermo').dispatchEvent(new CustomEvent('zsa:request-i18n',{detail:{receive:api=>{i18n=api;}}}));
const t=(text,values={})=>i18n?i18n.text(text,values):text.replace(/\{(\w+)\}/g,(m,k)=>values[k]===undefined?m:values[k]);
// All markup is generated from fixed templates and numeric model values.
function put(el,markup){const svg=el.namespaceURI==='http://www.w3.org/2000/svg',tbody=el.tagName==='TBODY';const wrapped=svg?'<svg xmlns="http://www.w3.org/2000/svg">'+markup+'</svg>':tbody?'<table><tbody>'+markup+'</tbody></table>':'<body>'+markup+'</body>';const doc=new DOMParser().parseFromString(wrapped,'text/html'),source=svg?doc.querySelector('svg'):tbody?doc.querySelector('tbody'):doc.body;el.replaceChildren(...Array.from(source.childNodes).map(n=>document.importNode(n,true)));}
// The four tiles: made once, then only text that changed is written.
function tiles(list){const box=$('eq-metrics');if(box.children.length!==list.length){box.replaceChildren(...list.map(()=>{const d=document.createElement('div');d.append(document.createElement('strong'),document.createElement('span'));return d;}));}
 list.forEach((v,i)=>{const d=box.children[i];text(d.firstChild,v[0]);text(d.lastChild,v[1]);});}
function text(el,value){if(el.textContent!==value)el.textContent=value;}
// The graph of [N₂O₄] and [NO₂] (blue, dashed brown) against time. Its parts are made once and changed in place, and
// each point's x and y are kept as text: x is worked out again only when the time axis grows, y when the
// concentration axis does, and new points are added to the end of each line. The drawing is the same as making the
// whole graph again every tick.
const SVG='http://www.w3.org/2000/svg',GR={};
function make(tag,attrs,parent,before){const n=document.createElementNS(SVG,tag);Object.keys(attrs).forEach(k=>n.setAttribute(k,attrs[k]));parent.insertBefore(n,before||null);return n;}
function attr(n,k,v){v=String(v);if(n.getAttribute(k)!==v)n.setAttribute(k,v);}
function graph(id,rows,keys,labels){
 const svg=$(id),W=640,H=260,L=62,R=18,T=20,B=42;
 if(GR.svg!==svg||svg.firstChild!==GR.title){
  svg.replaceChildren();GR.svg=svg;GR.title=make('title',{},svg);GR.grid=[];GR.ticks=[];GR.marks=[];GR.rows=null;
  for(let i=0;i<=4;i++)GR.grid.push([make('path',{stroke:'#e2e8f0'},svg),make('text',{'text-anchor':'end','font-size':12,fill:'#334155'},svg)]);
  for(let i=0;i<=4;i++)GR.ticks.push(make('text',{y:238,'text-anchor':'middle','font-size':12,fill:'#334155'},svg));
  GR.lines=keys.map((k,i)=>make('path',i?{fill:'none',stroke:'#964a20','stroke-width':3,'stroke-dasharray':'8 4'}:{fill:'none',stroke:'#1d4ed8','stroke-width':3},svg));
  GR.axis=make('text',{x:350,y:274,'text-anchor':'middle','font-size':12,fill:'#334155'},svg);
 }
 // The largest time and concentration so far (the history only grows, until a reset starts a new one).
 if(GR.rows!==rows||GR.n>rows.length){GR.rows=rows;GR.n=0;GR.maxT=-Infinity;GR.maxV=-Infinity;GR.xs=[];GR.ys=keys.map(()=>[]);GR.d=keys.map(()=>'');GR.xMax=GR.yHi=null;}
 const seen=GR.n;
 for(let j=seen;j<rows.length;j++){GR.maxT=Math.max(GR.maxT,rows[j][0]);keys.forEach(k=>{GR.maxV=Math.max(GR.maxV,rows[j][k]);});}
 GR.n=rows.length;
 const maxX=Math.max(30,GR.maxT),lo=0,hi=Math.max(.3,GR.maxV)*1.15;
 const x=v=>L+v/maxX*(W-L-R),y=v=>H-B-(v-lo)/(hi-lo)*(H-T-B);
 const xNew=GR.xMax!==maxX,yNew=GR.yHi!==hi;
 if(xNew){GR.xMax=maxX;GR.xs=rows.map(r=>x(r[0]).toFixed(2));}else for(let j=seen;j<rows.length;j++)GR.xs.push(x(rows[j][0]).toFixed(2));
 keys.forEach((k,i)=>{const ys=GR.ys[i];if(yNew){ys.length=0;rows.forEach(r=>ys.push(y(r[k]).toFixed(2)));}else for(let j=seen;j<rows.length;j++)ys.push(y(rows[j][k]).toFixed(2));
  if(xNew||yNew)GR.d[i]=GR.xs.map((xv,j)=>(j?'L':'M')+xv+' '+ys[j]).join(' ');
  else for(let j=seen;j<rows.length;j++)GR.d[i]+=(j?' L':'M')+GR.xs[j]+' '+ys[j];
  attr(GR.lines[i],'d',GR.d[i]);});
 GR.yHi=hi;
 text(GR.title,labels);
 GR.grid.forEach((g,i)=>{const v=lo+(hi-lo)*i/4,yy=y(v);attr(g[0],'d','M'+L+' '+yy+'H'+(W-R));attr(g[1],'x',L-8);attr(g[1],'y',yy+4);text(g[1],v.toFixed(2));});
 GR.ticks.forEach((n,i)=>{const v=maxX*i/4;attr(n,'x',x(v));text(n,String(Math.round(v*100)/100));});
 while(GR.marks.length>marks.length)GR.marks.pop().remove();
 while(GR.marks.length<marks.length)GR.marks.push(make('path',{stroke:'#94a3b8','stroke-dasharray':'3 4'},svg,GR.lines[0]));
 marks.forEach((m,i)=>attr(GR.marks[i],'d','M'+x(m)+' 20V218'));
 text(GR.axis,t('Simulated time (s)'));
}
// The starting equilibrium (mol N₂O₄, mol NO₂, L, K), the + / − 0.10 mol step, the gas constant in the pressure tile and
// the number formats every readout uses. The Lab check (labcheck.js) reads the same ones through zsa-eq2:request-lab.
const START={a:2,b:.2,v:5,t:298},DOSE=.1,R=.082057;
const F={conc:v=>v.toFixed(3),q:v=>v.toFixed(3),k:v=>v.toFixed(3),p:v=>v.toFixed(2),rate:v=>(v>0&&v<.00001?v.toExponential(2):v.toFixed(5))};
const pressure=s=>(s.a+s.b)*R*s.t/s.v;
const reduceMotion=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
let e,eh,marks=[],playing=!reduceMotion,vesselKey='',stale=false,reactorIn=true,graphIn=true;
function record(){const a=e.a/e.v,b=e.b/e.v,r=M.rates(e);eh.push([e.time,a,b,e.t,e.v,M.K(e.t),a>1e-12?b*b/a:'',r.forward,r.reverse]);}
function renderEq(){
 stale=false;
 text($('temp-out'),e.t+' K');text($('volume-out'),e.v.toFixed(1)+' L');
 let a=e.a/e.v,b=e.b/e.v,q=b*b/Math.max(a,1e-20),k=M.K(e.t),balanced=Math.abs(q/k-1)<.005,empty=e.a+e.b<1e-12;
 text($('state'),t(empty?'Empty vessel':balanced?'At equilibrium':q<k?'Shifting right →':'← Shifting left'));
 tiles([[F.conc(a)+' M','[N₂O₄]'],[F.conc(b)+' M','[NO₂]'],[F.k(k),t('Kc · Qc = {q}',{q:empty?t('undefined'):e.a<1e-12?'∞':F.q(q)})],[F.p(pressure(e))+' atm',t('Pressure')]]);
 // The vessel is drawn again only when the volume or the number of molecules shown changes.
 let width=220+e.v*30,left=(600-width)/2,na=Math.max(0,Math.round(e.a*22)),nb=Math.max(0,Math.round(e.b*22)),key=e.v+' '+na+' '+nb;
 if(key!==vesselKey){vesselKey=key;
 let out='<defs><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8ab7c7" stop-opacity=".12"/><stop offset="1" stop-color="#081f32" stop-opacity=".3"/></linearGradient><linearGradient id="steel"><stop stop-color="#a5bac6"/><stop offset=".5" stop-color="#e1eaf0"/><stop offset="1" stop-color="#6e8c9e"/></linearGradient></defs><path d="M'+(left+15)+' 151h'+(width-30)+'" stroke="#081c2d" stroke-width="7" stroke-linecap="round"/><rect x="'+left+'" y="23" width="'+width+'" height="122" rx="20" fill="url(#glass)" stroke="#91b6c7" stroke-width="2"/><path d="M'+(left+22)+' 32h'+(width-44)+'" stroke="#e7f7ff" stroke-opacity=".5" stroke-width="2"/><rect x="'+(left-7)+'" y="41" width="14" height="87" rx="4" fill="url(#steel)"/><rect x="'+(left+width-7)+'" y="41" width="14" height="87" rx="4" fill="url(#steel)"/>';
 for(let i=0;i<Math.min(120,na+nb);i++){
  let px=left+25+((i*.61803398875)%1)*(width-50),py=44+((i*.41421356237)%1)*79;
  out+='<g class="molecule"><g transform="translate('+px+' '+py+') rotate('+((i*47)%180)+')">';
  if(i<na){out+='<path d="M-4 0H4M-4 0L-9 -6M-4 0L-9 6M4 0L9 -6M4 0L9 6" stroke="#bddcff" stroke-width="1.5"/><circle cx="-4" r="4" fill="#84b8ff"/><circle cx="4" r="4" fill="#84b8ff"/>';for(let x of [-9,9])for(let y of [-6,6])out+='<circle cx="'+x+'" cy="'+y+'" r="2.8" fill="#ffc48b"/>';}
  else out+='<path d="M-6 5L0 0L6 5" stroke="#edd4b7" stroke-width="1.5"/><circle r="4" fill="#84b8ff"/><circle cx="-6" cy="5" r="3" fill="#f2a665"/><circle cx="6" cy="5" r="3" fill="#f2a665"/>';
  out+='</g></g>';
 }
 put($('vessel'),out);}
 const rates=M.rates(e),scale=Math.max(rates.forward,rates.reverse,1e-12);
 $('forward-rate').value=rates.forward/scale;$('reverse-rate').value=rates.reverse/scale;
 text($('forward-value'),F.rate(rates.forward));text($('reverse-value'),F.rate(rates.reverse));
 text($('rate-note'),t(empty?'No molecules: neither reaction can occur. Add substance to begin.':balanced?'Nearly equal, nonzero rates: both reactions continue while concentrations are stable. Equilibrium is detected when Qc is within 0.5% of Kc. Values are illustrative mol/(L·simulated s), not experimental kinetics.':'The faster direction changes the composition. Rate indicators are illustrative mol/(L·simulated s); compare their sizes.'));
 graph('eq-graph',eh,[1,2],t('Concentration (mol/L) versus time; blue N2O4, dashed brown NO2.'));
}
// Direct manipulation: drag either end of the vessel to change its volume, or drag the add and remove buttons onto the vessel.
// The sliders and buttons work as before.
(()=>{
 const svg=$('vessel'),min=+$('volume').min,max=+$('volume').max;let grab=false;
 const spot=ev=>{const p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());};
 const setVolume=v=>{v=Math.max(min,Math.min(max,Math.round(v*10)/10));if(v===+$('volume').value)return;$('volume').value=v;$('volume').dispatchEvent(new Event('input',{bubbles:true}));};
 const fromX=x=>(2*Math.abs(x-300)-220)/30;
 svg.setAttribute('tabindex','0');
 svg.onpointerdown=ev=>{if(!svg.createSVGPoint)return;const p=spot(ev),half=(220+e.v*30)/2;if(Math.abs(Math.abs(p.x-300)-half)>34||p.y<20||p.y>155)return;grab=true;try{svg.setPointerCapture(ev.pointerId);}catch(x){}};
 svg.onpointermove=ev=>{if(grab)setVolume(fromX(spot(ev).x));};
 svg.onpointerup=svg.onpointercancel=()=>{grab=false;};
 svg.onkeydown=ev=>{const d=ev.key==='ArrowRight'||ev.key==='ArrowUp'?.1:ev.key==='ArrowLeft'||ev.key==='ArrowDown'?-.1:0;if(!d)return;ev.preventDefault();setVolume(+$('volume').value+d);};
 const TARGET={add:'vessel',remove:'vessel','ion-add':'ion-view'};let drag=null;
 const inside=(el,ev)=>{const r=el.getBoundingClientRect();return ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom;};
 var edgeY=0,edgeRaf=0;
 function edgeStep(){edgeRaf=0;if(!edgeY)return;window.scrollBy(0,edgeY);edgeRaf=requestAnimationFrame(edgeStep);}
 // While a drag is near the top or bottom of the screen the page scrolls, so a far-away target can be reached on a phone.
 function edgeScroll(y){if(y===null){edgeY=0;return;}edgeY=y<80?-18:(y>window.innerHeight-80?18:0);if(edgeY&&!edgeRaf)edgeRaf=requestAnimationFrame(edgeStep);}
 function move(ev){
  if(!drag)return;if(!drag.moved&&Math.abs(ev.clientX-drag.x)+Math.abs(ev.clientY-drag.y)<8)return;drag.moved=true;
  if(!drag.ghost){const g=document.createElement('div');g.className='eq-ghost';g.textContent=drag.b.textContent;document.body.appendChild(g);drag.ghost=g;drag.zone.classList.add('eq-drop');}
  drag.ghost.style.setProperty('--gx',ev.clientX+'px');drag.ghost.style.setProperty('--gy',ev.clientY+'px');drag.zone.classList.toggle('eq-hot',inside(drag.zone,ev));edgeScroll(ev.clientY);
 }
 function up(ev){
  const d=drag;drag=null;edgeScroll(null);document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);
  if(!d||!d.moved)return;if(d.ghost)d.ghost.remove();d.zone.classList.remove('eq-drop','eq-hot');
  if(ev.type==='pointerup'&&inside(d.zone,ev)&&!d.b.disabled)d.b.click();
 }
 for(const id of Object.keys(TARGET)){const b=$(id),zone=$(TARGET[id]);if(!b||!zone)continue;
  b.addEventListener('pointerdown',ev=>{if(ev.button>0||b.disabled||drag)return;drag={b,zone,x:ev.clientX,y:ev.clientY,moved:false,ghost:null};document.addEventListener('pointermove',move);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);});}
})();
// The two reaction systems. The gas clock stops while the ion system (ions.js) is on screen.
let system='gas',ions;document.querySelector('.thermo').dispatchEvent(new CustomEvent('equilibrium-lab-ions',{detail:{receive:api=>{ions=api;}}}));
function showSystem(name){system=name;const gas=name==='gas';$('system').value=name;document.querySelectorAll('[data-system]').forEach(el=>{el.hidden=el.dataset.system!==name;});$('explanation').hidden=!gas;document.querySelector('#zsa-eqs-check+details').hidden=!gas;ions.show(!gas);if(gas&&e)renderEq();}
$('system').onchange=()=>showSystem($('system').value);
function resetEq(){if(system!=='gas')showSystem('gas');e={...M.equilibrium(START.a,START.b,START.v,START.t),v:START.v,t:START.t,time:0};eh=[];marks=[];record();$('temp').value=START.t;$('volume').value=START.v;playing=!reduceMotion;document.querySelector('.thermo').classList.toggle('is-paused',!playing);$('pause').textContent=t(playing?'Pause':'Play');$('explanation').textContent=t(reduceMotion?'Paused because your device asks for less motion. Press Play to run, or Advance 1 s to step.':'Start at equilibrium. Make one change and compare Qc with Kc as the system responds.');renderEq();}
function disturb(text,values){marks.push(e.time);record();$('explanation').textContent=t(text,values);renderEq();}
$('temp').oninput=()=>{let t=+$('temp').value,up=t>e.t;if(t===e.t)return;e.t=t;disturb(up?'Heating favors the endothermic forward reaction. Kc increases; the system produces more NO₂.':'Cooling favors the exothermic reverse reaction. Kc decreases; the system produces more N₂O₄.');};
$('volume').oninput=()=>{let v=+$('volume').value,compress=v<e.v;if(v===e.v)return;e.v=v;disturb(compress?'Compression instantly raises both concentrations. The reaction then shifts left toward fewer gas molecules. Kc stays constant.':'Expansion instantly lowers both concentrations. The reaction then shifts right toward more gas molecules. Kc stays constant.');};
function substance(sign){let key=$('species').value,before=e[key];e[key]=Math.max(0,e[key]+sign*DOSE);if(before===e[key])return;let right=(key==='a')===(sign>0);disturb(sign>0?(right?'Added {amount} mol {species}. The reaction shifts right toward products. Kc stays constant.':'Added {amount} mol {species}. The reaction shifts left toward reactants. Kc stays constant.'):(right?'Removed {amount} mol {species}. The reaction shifts right toward products. Kc stays constant.':'Removed {amount} mol {species}. The reaction shifts left toward reactants. Kc stays constant.'),{amount:(Math.abs(e[key]-before)).toFixed(2),species:key==='a'?'N₂O₄':'NO₂'});}
$('add').onclick=()=>substance(1);$('remove').onclick=()=>substance(-1);$('reset-eq').onclick=()=>{if(system==='gas')resetEq();else ions.reset();};$('pause').onclick=()=>{playing=!playing;document.querySelector('.thermo').classList.toggle('is-paused',!playing);$('pause').textContent=t(playing?'Pause':'Resume');};
$('csv').onclick=()=>{let rows=eh;let text=system==='ions'?ions.csv():t('time_s,N2O4_M,NO2_M,temperature_K,volume_L,Kc,Qc,forward_rate_M_per_sim_s,reverse_rate_M_per_sim_s')+'\n'+rows.map(r=>r.map(v=>Number(v.toPrecision(6))).join(',')).join('\n');let url=URL.createObjectURL(new Blob([text],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download=system==='ions'?'equilibrium-lab-ions.csv':'equilibrium-lab.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('print').onclick=()=>window.print();
// quiet: the clock's tick while the reactor and the graph are out of view; the drawing waits until one is back.
function tick(dt,quiet){e={...M.advance(e,dt),time:e.time+dt};record();if(quiet)stale=true;else renderEq();if(eh.length>=3600){playing=false;$('pause').textContent=t('Resume');$('explanation').textContent=t('This run has reached its recording limit. Reset experiment to start a new graph.');}}
$('eq-step').onclick=()=>{playing=false;document.querySelector('.thermo').classList.add('is-paused');$('pause').textContent=t('Resume');if(eh.length<3600)tick(1);};
// Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js): the model, the starting state, the step of the
// substance buttons, the slider limits, the pressure tile's formula and the readout formats, so every number in a
// question is the one the screen shows. setup() is the default start (Reset experiment), N₂O₄ in the substance menu
// (resetEq() leaves the menu alone, and NO₂ there would change question 1's answer) and paused, so nothing drifts.
document.querySelector('.thermo').addEventListener('zsa-eq2:request-lab',ev=>ev.detail.receive({
 model:M,start:{...START},dose:DOSE,pressure,format:F,
 limits:{v:[+$('volume').min,+$('volume').max],t:[+$('temp').min,+$('temp').max]},
 setup(){resetEq();$('species').value='a';if(playing)$('pause').click();}
}));
if(typeof IntersectionObserver!=='undefined'){const reactor=document.querySelector('.thermo .reactor'),seen=new IntersectionObserver(list=>{list.forEach(x=>{if(x.target===reactor)reactorIn=x.isIntersecting;else graphIn=x.isIntersecting;});document.querySelector('.thermo').classList.toggle('is-away',!reactorIn);if((reactorIn||graphIn)&&stale)renderEq();});seen.observe(reactor);seen.observe(document.querySelector('.thermo .graph-card'));}
// Keep the original observed reactor mounted. Only the detailed readings
// move past the controls on phones, so the reaction stays in view.
const phone = matchMedia('screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)');
document.querySelectorAll('#eq > .layout').forEach(layout => {
 const reactor = layout.querySelector('.reactor');
 const controls = layout.querySelector('aside');
 const readings = document.createElement('div');
 readings.className = 'zsa-card phone-readings';
 const metrics = reactor.querySelector('.metrics');
 const rates = reactor.querySelector('.rate-panel');
 const chart = layout.querySelector('.graph-card svg');
 function arrange() {
  if (phone.matches) {
   reactor.after(readings);
   readings.append(metrics, rates);
  } else {
   if (!readings.isConnected) return;
   reactor.append(metrics, rates);
   readings.remove();
  }
  chart.setAttribute('viewBox', phone.matches ? '-60 -20 760 350' : '0 0 640 280');
 }
 function reveal(event) {
  if (!phone.matches || !event.target.matches('button,input,select')) return;
  if (event.type === 'focusin' && !event.target.matches(':focus-visible')) return;
  const vessel = reactor.querySelector('svg').getBoundingClientRect();
  const state = reactor.querySelector('.pill').getBoundingClientRect();
  const action = event.target.getBoundingClientRect();
  const top = Math.min(state.top, vessel.top, action.top) - 8;
  const bottom = Math.max(vessel.bottom, state.bottom, action.bottom) + 8;
  if (bottom - top <= innerHeight && (top < 0 || bottom > innerHeight)) {
   window.scrollBy({top,behavior:'instant'});
  }
 }
 phone.addEventListener('change', arrange);
 arrange();
 for (const event of ['focusin','click','input']) controls.addEventListener(event, reveal);
});
resetEq();setInterval(()=>{if(system!=='gas'||document.hidden||!playing||eh.length>=3600)return;tick(.25,!reactorIn&&!graphIn);},250);
// Deep link: ?system=ions opens the ion system.
if(new URLSearchParams(location.search).get('system')==='ions')showSystem('ions');
}());
