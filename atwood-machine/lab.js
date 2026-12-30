(function () {
  "use strict";
const $=id=>document.getElementById(id), root=document.querySelector('[data-zsa-activity="atwood-machine"]'), P=root.AtwoodPhysics;
let i18n;
root.dispatchEvent(new CustomEvent('zsa:request-i18n',{detail:{receive:api=>{i18n=api;}}}));
// English is the fallback; data.js holds the Spanish for each full sentence template.
const t=(text,values)=>i18n?i18n.text(text,values):text.replace(/\{(\w+)\}/g,(m,k)=>values&&values[k]!==undefined?values[k]:m);
function render(id,markup){
 const parsed=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+markup+'</svg>','image/svg+xml');
 $(id).replaceChildren(...Array.from(parsed.documentElement.childNodes).map(n=>document.importNode(n,true)));
}
let time=0,running=false,ended=false,last=null,model;
// The readout formatters, shared with the lab check so its choices match the screen exactly.
const fixed3=x=>x.toFixed(3),clock=t=>t.toFixed(2);
const mass=i=>Number($('m'+i).value)/1000;
function hanger(x,y,m,label){
 const count=Math.ceil((m*1000-50)/50),discHeight=count?Math.min(8,52/count):0;
 let discs='';
 for(let i=0;i<count;i++){const dy=43-i*discHeight;discs+=`<path d="M-30 ${dy}V${dy+discHeight-1}Q0 ${dy+discHeight+7} 30 ${dy+discHeight-1}V${dy}" fill="url(#brass)" stroke="#795c34" stroke-width=".8"/><ellipse cy="${dy}" rx="30" ry="6" fill="url(#brass)" stroke="#e3c580" stroke-width=".7"/><path d="M0 ${dy-5}V${dy+2}H29" fill="none" stroke="#664b2b" stroke-width="2"/>`;}
 return `<g transform="translate(${x} ${y})"><ellipse cy="62" rx="37" ry="10" fill="#071e2d" opacity=".22"/><path d="M0 0C-13 0 -9 -15 0 -13C12 -11 3 -3 0 0V45" fill="none" stroke="url(#steel)" stroke-width="4"/><path d="M-32 44V53Q0 65 32 53V44" fill="url(#brass)" stroke="#76532c"/><ellipse cy="44" rx="32" ry="8" fill="url(#brass)" stroke="#e5c883"/>${discs}<path d="M0 -3V44" stroke="url(#steel)" stroke-width="3"/><rect x="-30" y="72" width="60" height="22" rx="5" fill="#102c3f" stroke="#527386"/><text y="87" text-anchor="middle" fill="#e0edf1" font-size="12">${label} · ${m*1000} g</text></g>`;
}
// left puts the label on the left of its arrow, clear of the brass masses.
function arrow(x,y,length,color,label,left){return `<path d="M${x} ${y}v${length}" stroke="${color==='a'?'#6be4cc':color==='g'?'#f3c46a':'#9ac7ff'}" stroke-width="3" marker-end="url(#arrow-${color})"/><text x="${x+(left?-9:9)}" y="${y+length/2}"${left?' text-anchor="end"':''} fill="${color==='a'?'#6be4cc':color==='g'?'#f3c46a':'#9ac7ff'}" font-size="13">${label}</text>`;}
// Each frame writes only what changed: a hanger is parsed again only when its mass changes and is otherwise moved, the
// arrows are parsed again only when which arrows (or their lengths) change and are otherwise moved, and every
// readout is written only when its words change. #direction is a live status, so it must not be rewritten each frame.
const drawn={};
function put(id,value){if($(id).textContent!==value)$(id).textContent=value;}
function place(id,x,y,m,label){const key=m+label;if(drawn[id]!==key){drawn[id]=key;render(id,hanger(x,y,m,label));}else $(id).firstChild.setAttribute('transform',`translate(${x} ${y})`);}
function vectors(list){const key=list.map(a=>a.slice(2).join()).join(';');
 if(drawn.vectors!==key){drawn.vectors=key;render('vectors',list.map(a=>arrow(...a)).join(''));return;}
 const nodes=$('vectors').children;list.forEach(([x,y,length,,,left],i)=>{nodes[2*i].setAttribute('d',`M${x} ${y}v${length}`);nodes[2*i+1].setAttribute('x',x+(left?-9:9));nodes[2*i+1].setAttribute('y',y+length/2);});}
function draw(){
 model=P.system(mass(1),mass(2));const q=P.position(model.a,time), y1=330-q*(500/3),y2=330+q*(500/3);
 place('left-mass',390,y1,mass(1),'m₁');place('right-mass',510,y2,mass(2),'m₂');
 $('string').setAttribute('d',`M390 ${y1-13}V151A60 60 0 0 1 510 151V${y2-13}`);
 $('spokes').setAttribute('transform',`rotate(${q*(500/3)/60*180/Math.PI} 450 151)`);
 const v=[];
 if(!ended&&$('accel').checked&&Math.abs(model.a)>1e-9){let len=Math.sign(model.a)*(18+Math.abs(model.a)*12);v.push([303,y1+24,-len,'a','a'],[575,y2+24,len,'a','a']);}
 if(!ended&&$('forces').checked){for(const [x,y,m,left] of [[353,y1,mass(1),true],[548,y2,mass(2),false]])v.push([x,y+25,m*9.81*15,'g','mg',left],[x,y+25,-model.tension*15,'t','T',left]);}
 vectors(v);
 put('m1-value',mass(1)*1000+' g');put('m2-value',mass(2)*1000+' g');
 for(const [id,value,unit] of [['a',model.a,'m/s²'],['f',model.force,'N'],['t',model.tension,'N'],['v',Math.abs(model.a*time),'m/s']]) {const target=$(id+'-value'),key=ended?'':fixed3(value)+unit;if(drawn[id]===key)continue;drawn[id]=key;target.textContent=ended?t('n/a'):fixed3(value)+' ';if(!ended){const small=document.createElement('small');small.textContent=unit;target.append(small);}}
 $('clock').textContent=clock(time)+' s';
 put('release',t(ended?'Travel complete':running?'Ⅱ Pause':time>0?'▶ Resume':'▶ Release masses'));if($('release').disabled!==ended)$('release').disabled=ended;
 put('state',t(ended?'TRAVEL LIMIT / RESET TO REPEAT':running?'IN MOTION':time>0?'PAUSED':'READY TO RELEASE'));
 put('direction',t(ended?'Travel limit reached. Reset to repeat.':model.a===0?'Balanced: no acceleration.':model.a>0?'Right side accelerates down.':'Left side accelerates down.'));
 put('insight',t(model.a===0?'Equal weights balance. Released from rest, both hangers remain stationary.':'The weight difference drives the motion; both masses contribute inertia.'));
 put('scene-desc',t('Left mass {m1} grams, right mass {m2} grams. {direction} {motion}',{m1:mass(1)*1000,m2:mass(2)*1000,direction:$('direction').textContent,motion:ended?t('Free motion ended.'):t('Acceleration {a} meters per second squared.',{a:fixed3(Math.abs(model.a))})}));
}
function reset(){time=0;running=false;ended=false;last=null;draw();}
for(const id of ['m1','m2'])$(id).addEventListener('input',reset);
$('swap').onclick=()=>{const a=$('m1').value;$('m1').value=$('m2').value;$('m2').value=a;reset();};
$('equal').onclick=()=>{$('m2').value=$('m1').value;reset();};
$('transfer').onclick=()=>{if(Number($('m1').value)>50&&Number($('m2').value)<500){$('m1').value=Number($('m1').value)-25;$('m2').value=Number($('m2').value)+25;reset();}};
// Keep limits visible to keyboard and screen-reader users.
function transferState(){$('transfer').disabled=mass(1)<=.05||mass(2)>=.5;}
for(const id of ['m1','m2'])$(id).addEventListener('input',transferState);
for(const id of ['swap','equal','transfer'])$(id).addEventListener('click',transferState);
const phone=matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
const scene=root.querySelector('.scene'), runControls=root.querySelector('.run-controls');
const firstLabel=root.querySelector('label[for="m1"]');
function placeApparatus(){
  if(phone.matches) $('swap').before(scene,runControls);
  else root.querySelector('.readouts').before(scene,runControls);
}
function showApparatus(){
  if(!phone.matches) return;
  const top=Math.min(firstLabel.getBoundingClientRect().top,scene.getBoundingClientRect().top)-6;
  const bottom=Math.max(scene.getBoundingClientRect().bottom,runControls.getBoundingClientRect().bottom)+6;
  if(top<0 || bottom>innerHeight) window.scrollBy({top,behavior:'instant'});
}
phone.addEventListener('change',placeApparatus);
placeApparatus();
for(const id of ['m1','m2','release','reset']){
  $(id).addEventListener('focus',()=>{
    if($(id).matches(':focus-visible')) showApparatus();
  });
}
for(const id of ['m1','m2']) $(id).addEventListener('change',showApparatus);
$('reset').onclick=()=>{reset();showApparatus();};
$('release').onclick=()=>{if(!ended){showApparatus();running=!running;last=null;draw();wake();}};
for(const id of ['accel','forces'])$(id).onchange=draw;
document.addEventListener('visibilitychange',()=>{last=null;});
// One animation loop at most, only while the masses move with the workspace on screen; Release and coming back into
// view start it from its first frame. At rest, paused, at the travel limit or scrolled away the page asks for no frames.
let frameId=0,onScreen=true;
function wake(){if(!frameId&&running&&onScreen){last=null;frameId=requestAnimationFrame(frame);}}
function frame(now){frameId=0;if(!running||!onScreen)return;if(!document.hidden){if(last!==null){time+=Math.min((now-last)/1000,.05)*Number($('speed').value);if(model.a!==0){const endTime=Math.sqrt(2*P.limit/Math.abs(model.a));if(time>=endTime){time=endTime;running=false;ended=true;}}draw();}last=now;}else last=null;if(running)frameId=requestAnimationFrame(frame);}
if(typeof IntersectionObserver!=='undefined')new IntersectionObserver(entries=>{onScreen=entries[entries.length-1].isIntersecting;wake();}).observe(document.querySelector('.workspace'));
render('ruler','<path d="M742 230V430" stroke="#7894a4"/>'+Array.from({length:13},(_,i)=>`<path d="M742 ${230+i*(50/3)}h${i%2?7:12}" stroke="#7894a4"/>${i%2?'':`<text x="763" y="${234+i*(50/3)}">${(i/10).toFixed(1)}</text>`}`).join('')+'<text x="739" y="215">m</text>');
reset();transferState();
// The lab check (labcheck.js) reaches the lab through this event, never a global. setup() puts both hangers at a
// question's starting masses and does what a slider change does (reset, readouts, Transfer state), with real-time
// playback, acceleration arrows on and gravity and tension arrows off. It never makes the question's change.
function setup(s){$('m1').value=s.m1;$('m2').value=s.m2;$('speed').value='1';$('accel').checked=true;$('forces').checked=false;reset();transferState();}
root.addEventListener('zsa-at:request-lab',e=>e.detail.receive({setup,physics:P,format:{fixed3,clock}}));
}());
