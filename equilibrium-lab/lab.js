(function () {
  "use strict";
const $=id=>document.getElementById(id);
let M;document.querySelector('.thermo').dispatchEvent(new CustomEvent('equilibrium-lab-model',{detail:{receive:api=>{M=api;}}}));
// Every sentence is one full template from data.js, filled with values. English is the fallback.
let i18n;document.querySelector('.thermo').dispatchEvent(new CustomEvent('zsa:request-i18n',{detail:{receive:api=>{i18n=api;}}}));
const t=(text,values={})=>i18n?i18n.text(text,values):text.replace(/\{(\w+)\}/g,(m,k)=>values[k]===undefined?m:values[k]);
// All markup is generated from fixed templates and numeric model values.
function put(el,markup){const svg=el.namespaceURI==='http://www.w3.org/2000/svg',tbody=el.tagName==='TBODY';const wrapped=svg?'<svg xmlns="http://www.w3.org/2000/svg">'+markup+'</svg>':tbody?'<table><tbody>'+markup+'</tbody></table>':'<body>'+markup+'</body>';const doc=new DOMParser().parseFromString(wrapped,'text/html'),source=svg?doc.querySelector('svg'):tbody?doc.querySelector('tbody'):doc.body;el.replaceChildren(...Array.from(source.childNodes).map(n=>document.importNode(n,true)));}
function metric(value,label){return '<div><strong>'+value+'</strong><span>'+label+'</span></div>';}
function graph(id,rows,keys,labels){
 const svg=$(id), W=640,H=260,L=62,R=18,T=20,B=42;
 let maxX=Math.max(30,...rows.map(r=>r[0])), vals=rows.flatMap(r=>keys.map(k=>r[k]));
 let lo=id==='cal-graph'?Math.floor(Math.min(...vals,22)-1):0,hi=id==='cal-graph'?Math.ceil(Math.max(...vals,23)+1):Math.max(.3,...vals)*1.15;
 const x=v=>L+v/maxX*(W-L-R),y=v=>H-B-(v-lo)/(hi-lo)*(H-T-B);
 let out='';for(let i=0;i<=4;i++){let v=lo+(hi-lo)*i/4,yy=y(v);out+='<path d="M'+L+' '+yy+'H'+(W-R)+'" stroke="#e2e8f0"/><text x="'+(L-8)+'" y="'+(yy+4)+'" text-anchor="end" font-size="12" fill="#334155">'+v.toFixed(2)+'</text>';}
 for(let i=0;i<=4;i++){let v=maxX*i/4;out+='<text x="'+x(v)+'" y="238" text-anchor="middle" font-size="12" fill="#334155">'+v.toFixed(0)+'</text>';}
 if(id==='eq-graph') marks.forEach(t=>{out+='<path d="M'+x(t)+' 20V218" stroke="#94a3b8" stroke-dasharray="3 4"/>';});
 keys.forEach((k,i)=>{out+='<path fill="none" stroke="'+(i?'#964a20':'#1d4ed8')+'" stroke-width="3" '+(i?'stroke-dasharray="8 4"':'')+' d="'+rows.map((r,j)=>(j?'L':'M')+x(r[0]).toFixed(2)+' '+y(r[k]).toFixed(2)).join(' ')+'"/>';});
 put(svg,'<title>'+labels+'</title>'+out+'<text x="350" y="274" text-anchor="middle" font-size="12" fill="#334155">'+t('Simulated time (s)')+'</text>');
}
// The starting equilibrium (mol N₂O₄, mol NO₂, L, K), the + / − 0.10 mol step, the gas constant in the pressure tile and
// the number formats every readout uses. The Lab check (labcheck.js) reads the same ones through zsa-eq2:request-lab.
const START={a:2,b:.2,v:5,t:298},DOSE=.1,R=.082057;
const F={conc:v=>v.toFixed(3),q:v=>v.toFixed(3),k:v=>v.toFixed(3),p:v=>v.toFixed(2),rate:v=>(v>0&&v<.00001?v.toExponential(2):v.toFixed(5))};
const pressure=s=>(s.a+s.b)*R*s.t/s.v;
const reduceMotion=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
let e,eh,marks=[],playing=!reduceMotion;
function record(){const a=e.a/e.v,b=e.b/e.v,r=M.rates(e);eh.push([e.time,a,b,e.t,e.v,M.K(e.t),a>1e-12?b*b/a:'',r.forward,r.reverse]);}
function renderEq(){
 $('temp-out').textContent=e.t+' K';$('volume-out').textContent=e.v.toFixed(1)+' L';
 let a=e.a/e.v,b=e.b/e.v,q=b*b/Math.max(a,1e-20),k=M.K(e.t),balanced=Math.abs(q/k-1)<.005,empty=e.a+e.b<1e-12;
 $('state').textContent=t(empty?'Empty vessel':balanced?'At equilibrium':q<k?'Shifting right →':'← Shifting left');
 put($('eq-metrics'),metric(F.conc(a)+' M','[N₂O₄]')+metric(F.conc(b)+' M','[NO₂]')+metric(F.k(k),t('Kc · Qc = {q}',{q:empty?t('undefined'):e.a<1e-12?'∞':F.q(q)}))+metric(F.p(pressure(e))+' atm',t('Pressure'))); 
 let width=220+e.v*30,left=(600-width)/2;
 let out='<defs><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8ab7c7" stop-opacity=".12"/><stop offset="1" stop-color="#081f32" stop-opacity=".3"/></linearGradient><linearGradient id="steel"><stop stop-color="#a5bac6"/><stop offset=".5" stop-color="#e1eaf0"/><stop offset="1" stop-color="#6e8c9e"/></linearGradient></defs><path d="M'+(left+15)+' 151h'+(width-30)+'" stroke="#081c2d" stroke-width="7" stroke-linecap="round"/><rect x="'+left+'" y="23" width="'+width+'" height="122" rx="20" fill="url(#glass)" stroke="#91b6c7" stroke-width="2"/><path d="M'+(left+22)+' 32h'+(width-44)+'" stroke="#e7f7ff" stroke-opacity=".5" stroke-width="2"/><rect x="'+(left-7)+'" y="41" width="14" height="87" rx="4" fill="url(#steel)"/><rect x="'+(left+width-7)+'" y="41" width="14" height="87" rx="4" fill="url(#steel)"/>';
 let na=Math.max(0,Math.round(e.a*22)),nb=Math.max(0,Math.round(e.b*22));
 for(let i=0;i<Math.min(120,na+nb);i++){
  let px=left+25+((i*.61803398875)%1)*(width-50),py=44+((i*.41421356237)%1)*79;
  out+='<g class="molecule"><g transform="translate('+px+' '+py+') rotate('+((i*47)%180)+')">';
  if(i<na){out+='<path d="M-4 0H4M-4 0L-9 -6M-4 0L-9 6M4 0L9 -6M4 0L9 6" stroke="#bddcff" stroke-width="1.5"/><circle cx="-4" r="4" fill="#84b8ff"/><circle cx="4" r="4" fill="#84b8ff"/>';for(let x of [-9,9])for(let y of [-6,6])out+='<circle cx="'+x+'" cy="'+y+'" r="2.8" fill="#ffc48b"/>';}
  else out+='<path d="M-6 5L0 0L6 5" stroke="#edd4b7" stroke-width="1.5"/><circle r="4" fill="#84b8ff"/><circle cx="-6" cy="5" r="3" fill="#f2a665"/><circle cx="6" cy="5" r="3" fill="#f2a665"/>';
  out+='</g></g>';
 }
 const rates=M.rates(e),scale=Math.max(rates.forward,rates.reverse,1e-12);
 $('forward-rate').value=rates.forward/scale;$('reverse-rate').value=rates.reverse/scale;
 $('forward-value').textContent=F.rate(rates.forward);$('reverse-value').textContent=F.rate(rates.reverse);
 $('rate-note').textContent=t(empty?'No molecules: neither reaction can occur. Add substance to begin.':balanced?'Nearly equal, nonzero rates: both reactions continue while concentrations are stable. Equilibrium is detected when Qc is within 0.5% of Kc. Values are illustrative mol/(L·simulated s), not experimental kinetics.':'The faster direction changes the composition. Rate indicators are illustrative mol/(L·simulated s); compare their sizes.');
 put($('vessel'),out);graph('eq-graph',eh,[1,2],t('Concentration (mol/L) versus time; blue N2O4, dashed brown NO2.'));
}
function resetEq(){e={...M.equilibrium(START.a,START.b,START.v,START.t),v:START.v,t:START.t,time:0};eh=[];marks=[];record();$('temp').value=START.t;$('volume').value=START.v;playing=!reduceMotion;document.querySelector('.thermo').classList.toggle('is-paused',!playing);$('pause').textContent=t(playing?'Pause':'Play');$('explanation').textContent=t(reduceMotion?'Paused because your device asks for less motion. Press Play to run, or Advance 1 s to step.':'Start at equilibrium. Make one change and compare Qc with Kc as the system responds.');renderEq();}
function disturb(text,values){marks.push(e.time);record();$('explanation').textContent=t(text,values);renderEq();}
$('temp').oninput=()=>{let t=+$('temp').value,up=t>e.t;if(t===e.t)return;e.t=t;disturb(up?'Heating favors the endothermic forward reaction. Kc increases; the system produces more NO₂.':'Cooling favors the exothermic reverse reaction. Kc decreases; the system produces more N₂O₄.');};
$('volume').oninput=()=>{let v=+$('volume').value,compress=v<e.v;if(v===e.v)return;e.v=v;disturb(compress?'Compression instantly raises both concentrations. The reaction then shifts left toward fewer gas molecules. Kc stays constant.':'Expansion instantly lowers both concentrations. The reaction then shifts right toward more gas molecules. Kc stays constant.');};
function substance(sign){let key=$('species').value,before=e[key];e[key]=Math.max(0,e[key]+sign*DOSE);if(before===e[key])return;let right=(key==='a')===(sign>0);disturb(sign>0?(right?'Added {amount} mol {species}. The reaction shifts right toward products. Kc stays constant.':'Added {amount} mol {species}. The reaction shifts left toward reactants. Kc stays constant.'):(right?'Removed {amount} mol {species}. The reaction shifts right toward products. Kc stays constant.':'Removed {amount} mol {species}. The reaction shifts left toward reactants. Kc stays constant.'),{amount:(Math.abs(e[key]-before)).toFixed(2),species:key==='a'?'N₂O₄':'NO₂'});}
$('add').onclick=()=>substance(1);$('remove').onclick=()=>substance(-1);$('reset-eq').onclick=resetEq;$('pause').onclick=()=>{playing=!playing;document.querySelector('.thermo').classList.toggle('is-paused',!playing);$('pause').textContent=t(playing?'Pause':'Resume');};
$('csv').onclick=()=>{let rows=eh;let text=t('time_s,N2O4_M,NO2_M,temperature_K,volume_L,Kc,Qc,forward_rate_M_per_sim_s,reverse_rate_M_per_sim_s')+'\n'+rows.map(r=>r.join(',')).join('\n');let url=URL.createObjectURL(new Blob([text],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='equilibrium-lab.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('print').onclick=()=>window.print();
function tick(dt){e={...M.advance(e,dt),time:e.time+dt};record();renderEq();if(eh.length>=3600){playing=false;$('pause').textContent=t('Resume');$('explanation').textContent=t('This run has reached its recording limit. Reset experiment to start a new graph.');}}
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
resetEq();setInterval(()=>{if(document.hidden||!playing||eh.length>=3600)return;tick(.25);},250);
}());
