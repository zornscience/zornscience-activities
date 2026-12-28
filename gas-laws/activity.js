(function () {
  "use strict";
// Full-precision state is authoritative. Rounded strings never feed calculations.
function markup(el, text, svg=false){const doc=new DOMParser().parseFromString(svg?'<svg xmlns="http://www.w3.org/2000/svg">'+text+'</svg>':text,svg?'image/svg+xml':'text/html');el.replaceChildren(...(svg?doc.documentElement:doc.body).childNodes);}
const LIMITS={P:[0.1,10],V:[2,80],T:[1,1200],n:[0.1,4]};
const UNITS={P:'atm',V:'L',T:'K',n:'mol'};
const MODES={boyle:{free:['V','P'],locked:['T','n'],relation:'PV = constant'},charles:{free:['T','V'],locked:['P','n'],relation:'V/T = constant'},gay:{free:['T','P'],locked:['V','n'],relation:'P/T = constant'},avogadro:{free:['n','V'],locked:['P','T'],relation:'V/n = constant'}};
let COPY, i18n;
const root = document.querySelector('[data-zsa-activity="gas-laws"]');
// The PV = nRT model (model.js), shared with the Lab check.
let MODEL;root.dispatchEvent(new CustomEvent("gas-laws-model", {detail:{receive:value=>{MODEL=value;}}}));
const {R,STANDARD,solve}=MODEL;
root.dispatchEvent(new CustomEvent("zsa:request-data", {detail:{receive:value=>{COPY=value;}}}));
root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:value=>{i18n=value;}}}));
let state={...STANDARD},mode='boyle',lang=i18n.lang,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id),tr=()=>COPY[lang],fmt=v=>Number(v).toPrecision(3);
function other(k){return MODES[mode].free.find(v=>v!==k);}
function bounds(k){const partner=other(k);if(!partner)return LIMITS[k];const a=solve({...state,[partner]:LIMITS[partner][0]},k),b=solve({...state,[partner]:LIMITS[partner][1]},k);return [Math.max(LIMITS[k][0],Math.min(a,b)),Math.min(LIMITS[k][1],Math.max(a,b))];}
function change(k,value){if(!MODES[mode].free.includes(k)||!Number.isFinite(value)||value<=0)return false;const [lo,hi]=bounds(k);if(value<lo-1e-10||value>hi+1e-10)return false;const next={...state,[k]:Math.max(lo,Math.min(hi,value))};next[other(k)]=solve(next,other(k));if(!Object.values(next).every(v=>Number.isFinite(v)&&v>0))return false;state=next;return true;}
function setMode(value){if(!MODES[value])return;mode=value;$('law').value=value;$('error').textContent='';render();}
function reset(){state={...STANDARD};mode='boyle';$('law').value=mode;dots=[];flashes=[];$('error').textContent='';render();$('status').textContent=tr().resetDone;}
function makeControls(){for(const k of ['P','V','T','n']){const div=document.createElement('div');div.className='control';markup(div,`<div class="control-top"><label id="label-${k}" for="number-${k}"></label><span id="badge-${k}" class="badge"></span></div><div class="control-row"><input type="range" id="range-${k}" step="any" aria-labelledby="label-${k}" aria-describedby="hint-${k}"><input type="number" id="number-${k}" step="any" inputmode="decimal" aria-labelledby="label-${k}" aria-describedby="hint-${k}"></div><p class="small" id="hint-${k}"></p>`);$('controls').append(div);$('range-'+k).addEventListener('input',e=>{if(change(k,+e.target.value)){$('error').textContent='';render();}});$('number-'+k).addEventListener('change',e=>{if(e.target.value.trim()===''||!change(k,Number(e.target.value))){$('error').textContent=tr().bad;e.target.setAttribute('aria-invalid','true');}else{$('error').textContent='';e.target.removeAttribute('aria-invalid');render();}});$('number-'+k).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.dispatchEvent(new Event('change'));}});}}
function render(){const c=tr();document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=c[el.dataset.i18n]);for(const [key,m]of Object.entries(MODES))$('law').querySelector(`[value="${key}"]`).textContent=`${c.lawNames[key]} · ${c.lock} ${m.locked.join(' '+c.and+' ')}`;$('pause').textContent=paused?c.resume:c.pause;$('pause').setAttribute('aria-pressed',String(paused));$('particles').setAttribute('aria-label',c.canvas);$('particle-note').textContent=`${Math.round(state.n*80)} ${c.dots} · ${c.speed}: ${fmt(Math.sqrt(state.T/273))}×. ${c.modelNote}`;
for(const k of ['P','V','T','n']){const locked=MODES[mode].locked.includes(k),[lo,hi]=locked?LIMITS[k]:bounds(k);$('label-'+k).textContent=`${c.names[k]} ${k} (${UNITS[k]})`;$('badge-'+k).textContent=locked?c.locked:c.unlocked;for(const prefix of ['range-','number-']){const el=$(prefix+k);el.disabled=locked;el.min=lo;el.max=hi;el.value=prefix==='number-'?Number(state[k].toPrecision(8)):state[k];el.removeAttribute('aria-invalid');} // Keep precise editable values; concise readouts below show significant figures.
$('range-'+k).setAttribute('aria-valuetext',`${fmt(state[k])} ${UNITS[k]}`);$('hint-'+k).textContent=(k==='T'?`${(state.T-273.15).toFixed(2)} °C · `:'')+(locked?c.locked:`${c.range}: ${Number(lo.toPrecision(6))} - ${Number(hi.toPrecision(6))} ${UNITS[k]}`);}
markup($('readouts'),['P','V','T','n'].map(k=>`<div class="reading"><dt>${k} (${UNITS[k]})</dt><dd>${fmt(state[k])}</dd></div>`).join(''));$('law-heading').textContent=c.lawNames[mode];$('relation').textContent=MODES[mode].relation.replace('constant',c.constant);$('explanation').textContent=c.explain[mode];$('balance').textContent=`PV = ${fmt(state.P*state.V)} L·atm | nRT = ${fmt(state.n*R*state.T)} L·atm`;syncDots();drawGraph();drawParticles(0);}
function drawGraph(){const c=tr(),[x,y]=MODES[mode].free,[lo,hi]=bounds(x);let points=[];for(let i=0;i<=100;i++){const v=lo+(hi-lo)*i/100;points.push([v,solve({...state,[x]:v},y)]);}const xmax=hi*1.06,ymax=Math.max(...points.map(p=>p[1]))*1.08;const X=v=>64+v/xmax*414,Y=v=>224-v/ymax*193;let grid='';for(let i=0;i<=4;i++){const xv=xmax*i/4,yv=ymax*i/4;grid+=`<path d="M${X(xv)} 31V224 M64 ${Y(yv)}H478" stroke="#e1e8f2"/><text x="${X(xv)}" y="244" text-anchor="middle">${Number(xv.toPrecision(3))}</text><text x="57" y="${Y(yv)+4}" text-anchor="end">${Number(yv.toPrecision(3))}</text>`;}const labelX=`${x} (${UNITS[x]})`,labelY=`${y} (${UNITS[y]})`;markup($('graph'),`<title id="graph-title">${c.graph}: ${labelY}, ${labelX}</title><desc id="graph-desc">${c.x}: ${labelX}. ${c.y}: ${labelY}. ${c.explain[mode]}</desc>${grid}<path d="M64 31V224H478" stroke="#61738b" fill="none"/><path d="${points.map((p,i)=>(i?'L':'M')+X(p[0])+','+Y(p[1])).join(' ')}" stroke="#94b4e5" stroke-width="3" fill="none"/><circle cx="${X(state[x])}" cy="${Y(state[y])}" r="6" fill="#1d4ed8" stroke="white" stroke-width="2"/><text x="270" y="272" text-anchor="middle">${c.names[x]} ${labelX}</text><text x="16" y="132" transform="rotate(-90 16 132)" text-anchor="middle">${c.names[y]} ${labelY}</text>`,true);$('graph-summary').textContent=`${c.point}: ${x} = ${fmt(state[x])} ${UNITS[x]}, ${y} = ${fmt(state[y])} ${UNITS[y]}.`;}
// Illustration uses a fixed-height piston chamber, with a compressed volume scale.
// Pixel speed is proportional to sqrt(T), independent of V and n.
// Every wall flash comes from a reflected particle, never P alone.
let dots=[],flashes=[],last=0,stageWidth=640,stageHeight=300,raf=0,shown=true;
function chamberWidth(){return (stageWidth-50)*(0.22+0.78*(state.V-2)/78);}
function syncDots(){const count=Math.round(80*state.n);while(dots.length<count){const angle=Math.random()*Math.PI*2;dots.push({x:Math.random(),y:Math.random(),vx:Math.cos(angle),vy:Math.sin(angle)});}dots.length=count;}
function advance(dt){let hits=0;const speed=85*Math.sqrt(state.T/273),length=chamberWidth()-8,height=stageHeight-72;for(const d of dots){d.x+=d.vx*speed*dt/length;d.y+=d.vy*speed*dt/height;while(d.x<0||d.x>1){const side=d.x<0?0:1;d.x=side===0?-d.x:2-d.x;d.vx=-d.vx;flashes.push({side,pos:Math.max(0,Math.min(1,d.y)),life:0.2});hits++;}while(d.y<0||d.y>1){const side=d.y<0?2:3;d.y=side===2?-d.y:2-d.y;d.vy=-d.vy;flashes.push({side,pos:d.x,life:0.2});hits++;}}let k=0;for(const f of flashes)if((f.life-=dt)>0)flashes[k++]=f;flashes.length=k;if(k>120)flashes.splice(0,k-120);return hits;}
function drawParticles(dt){const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}stageWidth=w;stageHeight=h;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const left=18,top=28,height=h-64,width=chamberWidth(),right=left+width;ctx.fillStyle='#112f55';ctx.fillRect(left,top,w-42,height);ctx.fillStyle='#173e69';ctx.fillRect(left,top,width,height);ctx.strokeStyle='#6d8caf';ctx.lineWidth=2;ctx.strokeRect(left,top,w-42,height);ctx.fillStyle='#b9cfea';ctx.fillRect(right-3,top-5,6,height+10);ctx.fillRect(right,top+height/2-3,w-30-right,6);if(dt)advance(dt);ctx.fillStyle='#8ed9ff';for(const d of dots){ctx.beginPath();ctx.arc(left+4+d.x*(width-8),top+4+d.y*(height-8),2.5,0,Math.PI*2);ctx.fill();}for(const f of flashes){const x=f.side===0?left:f.side===1?right:left+f.pos*width,y=f.side===2?top:f.side===3?top+height:top+f.pos*height;ctx.strokeStyle=`rgba(255,209,102,${f.life/0.2})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,5+(0.2-f.life)*25,0,Math.PI*2);ctx.stroke();}ctx.font='13px system-ui';ctx.fillStyle=captionInk;ctx.fillText(`V = ${fmt(state.V)} L`,left,h-12);ctx.textAlign='right';ctx.fillText(`T = ${fmt(state.T)} K`,w-15,17);ctx.textAlign='left';}
// The canvas and its context are looked up once.
const canvas=$('particles'),ctx=canvas.getContext('2d');
// A paused canvas also needs a repaint when the system palette changes.
const forced=matchMedia('(forced-colors: active)');
function captionColor(){return forced.matches?getComputedStyle(canvas).color:'#dbeafe';}
let captionInk=captionColor();
function repaintCaptions(){captionInk=captionColor();drawParticles(0);}
forced.addEventListener('change',repaintCaptions);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',repaintCaptions);
// One loop at most, and only while the particles move and the chamber is in view. Paused, render() draws the still
// picture (and so does a resize); fully out of view nothing is drawn until the chamber is back.
function frame(time){raf=0;const dt=last?Math.min((time-last)/1000,0.04):0;last=time;if(!document.hidden)drawParticles(paused?0:dt);if(!paused&&shown)raf=requestAnimationFrame(frame);}
function play(){if(!raf&&!paused&&shown){last=0;raf=requestAnimationFrame(frame);}}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(!raf)drawParticles(0);}).observe(canvas);
if(typeof IntersectionObserver!=='undefined')new IntersectionObserver(entries=>{shown=entries[entries.length-1].isIntersecting;play();}).observe(canvas);
$('law').addEventListener('change',e=>setMode(e.target.value));$('reset').addEventListener('click',reset);$('pause').addEventListener('click',()=>{paused=!paused;render();play();});i18n.onChange=code=>{lang=code;$('error').textContent='';if($('status').textContent)$('status').textContent=tr().resetDone;render();root.dispatchEvent(new CustomEvent('zsa-gs:language'));};makeControls();
// Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js): the model, a setup and the readout format. The setup
// s = {law: "boyle" | "charles" | "gay" | "avogadro", P, T, n} chooses the law and puts the gas in that starting state
// (V is solved from PV = nRT), which also undoes any earlier typed values. It does not touch the paused state or the
// particles, and it types nothing: the student still types the question's value in a box and presses Enter.
root.addEventListener('zsa-gs:request-lab',e=>e.detail.receive({
 model:MODEL,
 setup(s){mode=s.law;$('law').value=mode;const st={P:s.P,T:s.T,n:s.n};st.V=solve(st,'V');state=st;$('error').textContent='';render();},
 // The readouts print 3 significant figures, as fmt does.
 format:{sig3:fmt}
}));
render();play();
})();
