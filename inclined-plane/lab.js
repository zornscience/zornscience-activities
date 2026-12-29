(function () {
  "use strict";
const $=id=>document.getElementById(id), ns='http://www.w3.org/2000/svg';
const root=document.querySelector('[data-zsa-activity="inclined-plane"]');let i18n;
if(root)root.dispatchEvent(new CustomEvent('zsa:request-i18n',{detail:{receive:api=>{i18n=api;}}}));
// English is the fallback; data.js holds the Spanish for each full sentence template.
const tr=(text,values)=>i18n?i18n.text(text,values):text.replace(/\{(\w+)\}/g,(m,k)=>values&&values[k]!==undefined?values[k]:m);
const surfaces={wood:[.45,.30],felt:[.65,.48],plastic:[.25,.16]},G=9.81;
// The readout formatters: forces in N, accelerations in m/s² and speeds in m/s show two decimals, the angle one.
const fixed2=x=>x.toFixed(2),fixed1=x=>x.toFixed(1);
let theta=20,mass=.5,s=0,v=0,t=0,moving=false,ended=false,paused=false,massResumes=false,last=0;
// Writes text only when it changes: the readouts are redrawn every frame while the block slides, and #explanation
// is a live region, so rewriting it each frame made screen readers announce it over and over.
const put=(id,text)=>{const n=$(id);if(n.textContent!==text)n.textContent=text;};
function svg(tag,attrs,text){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,x])=>n.setAttribute(k,x));if(text)n.textContent=text;return n;}
for(let i=0;i<=120;i+=2){const x=-700+i/120*650;$('ruler').append(svg('path',{d:`M${x} 0v${i%10===0?-10:-5}`,stroke:'#54412e','stroke-width':1}));if(i%20===0)$('ruler').append(svg('text',{x,y:12,fill:'#3d3023','font-size':8,'text-anchor':'middle'},String(i)));}
for(let a=0;a<=50;a+=5){let r=a*Math.PI/180;$('protractor').append(svg('path',{d:`M${870-82*Math.cos(r)} ${470-82*Math.sin(r)}L${870-(a%10===0?72:77)*Math.cos(r)} ${470-(a%10===0?72:77)*Math.sin(r)}`,stroke:'#c4d7df','stroke-width':1}));}
function setup(){theta=Number($('angle').value);mass=Number($('mass').value);s=v=t=0;moving=ended=false;draw();wake();}
function arrow(x,y,dx,dy,color,label,role,dashed,left=dx<0){let len=Math.hypot(dx,dy);if(len<2)return;const ex=x+dx,ey=y+dy,ux=dx/len,uy=dy/len,head=Math.min(11,len*.6),half=head*5/11;const g=svg('g',{});g.append(svg('path',{d:`M${x} ${y}L${ex} ${ey}`,stroke:color,'stroke-width':dashed?2:4,'stroke-dasharray':dashed?'6 5':'none'}));g.append(svg('path',{d:`M${ex} ${ey}L${ex-ux*head-uy*half} ${ey-uy*head+ux*half}L${ex-ux*head+uy*half} ${ey-uy*head-ux*half}Z`,fill:color}));let tx=ex+(left?-8:8),ty=ey+(dy>0?20:-9);
if(phone.matches){
  // Leave room for the two components between the upper forces and weight.
  // Keep text inside the viewBox as the block travels toward the stop.
  switch(role){
    case 'normal': tx=Math.min(790,Math.max(x+42,ex+14));ty=Math.max(-155,Math.min(y-50,ey-10));break;
    case 'friction': tx=Math.max(190,ex-18);ty=Math.min(y-46,ey-10);break;
    case 'parallel': tx=Math.min(820,Math.max(x+50,ex+12));ty=Math.min(470,ey+10);break;
    case 'perpendicular': tx=Math.max(177,ex-18);ty=Math.min(487,ey+35);break;
    case 'weight': tx=Math.min(770,x+24);ty=Math.min(550,Math.max(y+82,ey+40));break;
  }
}
g.append(svg('text',{x:tx,y:ty,fill:color,'font-size':14,'font-weight':600,'text-anchor':left?'end':'start','paint-order':'stroke',stroke:'#173143','stroke-width':4,'stroke-linejoin':'round'},label));$('vectors').append(g);}
function draw(){const r=theta*Math.PI/180,c=Math.cos(r),sn=Math.sin(r),[mus,muk]=surfaces[$('surface').value],weight=mass*G,N=weight*c,down=weight*sn,f=moving?muk*N:down,a=moving&&!ended?G*(sn-muk*c):0;
put('angle-value',fixed1(theta)+'°');put('mass-value',fixed2(mass)+' kg');put('scale-angle',fixed1(theta)+'°');$('ramp').setAttribute('transform',`translate(870 470) rotate(${theta})`);const pos=-700+s/1.2*650;$('block').setAttribute('transform',`translate(${pos} -5)`);$('weights').removeAttribute('hidden');$('weights').setAttribute('visibility',mass>.5?'visible':'hidden');$('support').setAttribute('d',`M${870-650*c} 480V${470-650*sn+12}`);
put('state',tr(ended?'END STOP':moving?'KINETIC / SLIDING':'STATIC / AT REST'));put('explanation',tr(ended?'Return the block to the top to repeat.':moving?'Gravity overcomes kinetic friction. The block accelerates downhill.':'Static friction balances downhill gravity.'));
put('accel',fixed2(ended?0:a)+' m/s²');put('speed',fixed2(v)+' m/s');put('distance',fixed2(s)+' m');put('clock',fixed2(t)+' s');put('coefficients',tr('{surface}: μₛ = {mus}, μₖ = {muk}. Critical angle: {angle}°. g = 9.81 m/s².',{surface:$('surface').selectedOptions[0].text,mus:fixed2(mus),muk:fixed2(muk),angle:fixed1(Math.atan(mus)*180/Math.PI)}));
$('vectors').replaceChildren();if(!$('forces').checked||ended)return;const x=870+pos*c+30*sn,y=470+pos*sn-30*c,scale=7;
arrow(x,y,N*sn*scale,-N*c*scale,'#74e5e6',`N ${fixed2(N)} N`,'normal');arrow(x,y,0,weight*scale,'#ff9aa5',`mg ${fixed2(weight)} N`,'weight');arrow(x,y,-f*c*scale,-f*sn*scale,'#ffd081',`${moving?'fₖ':'fₛ'} ${fixed2(f)} N`,'friction');
if($('components').checked){arrow(x,y,down*c*scale,down*sn*scale,'#bac5ff',tr('mg sin θ'),'parallel',true);arrow(x,y,-N*sn*scale,N*c*scale,'#bac5ff','mg cos θ','perpendicular',true,true);}}
// The frame loop runs only while the block slides. wake() (from setup() and Resume) asks for one frame, which starts
// the block if gravity beats static friction; at rest, paused or at the end stop no frame is asked for, so an idle lab
// costs nothing. setup() and the controls redraw everything else.
let frameId=0;
function wake(){if(!frameId&&!paused&&!ended){last=performance.now();frameId=requestAnimationFrame(tick);}}
function tick(now){frameId=0;const dt=Math.max(0,Math.min((now-last)/1000,.04))*($('slow').checked?.25:1);last=now;let changed=false;if(!paused&&!ended){const r=theta*Math.PI/180,[mus,muk]=surfaces[$('surface').value];if(!moving&&Math.sin(r)>mus*Math.cos(r)+1e-10)moving=true;if(moving){changed=true;const a=G*(Math.sin(r)-muk*Math.cos(r));s+=v*dt+.5*a*dt*dt;v+=a*dt;t+=dt;if(s>=1.2){s=1.2;v=0;ended=true;}}}if(changed)draw();if(moving&&!paused&&!ended)frameId=requestAnimationFrame(tick);}
function setPaused(p){paused=p;$('pause').textContent=tr(paused?'Resume':'Pause');$('pause').setAttribute('aria-pressed',String(paused));wake();}
// Only after the lab check's question 4 setup does the mass slider clear a Pause, so the heavier block slides again.
$('mass').addEventListener('input',()=>{if(massResumes&&paused)setPaused(false);});
['angle','mass','surface'].forEach(id=>$(id).addEventListener('input',setup));['forces','components','slow'].forEach(id=>$(id).addEventListener('change',draw));$('reset').addEventListener('click',setup);$('pause').addEventListener('click',()=>setPaused(!paused));// The lab check (labcheck.js) reaches the lab through this one-use event, never a global. setup() puts the controls in a
// question's starting state: the Ramp angle slider (degrees), the Contact surface select, the Block + added mass slider
// (kg) and Slow motion. It also leaves Show force arrows and Resolve gravity on and clears a Pause the student left on,
// then calls the lab's own setup(), exactly what a slider input does: the block returns to the top and the readouts,
// arrows and clock reset. It never makes the change the question asks for. massResumes (question 4 only) lets the mass
// slider clear a Pause until the next setup. surfaces is the lab's own [static, kinetic]
// table, g its 9.81 m/s², and format its readout formatters.
function labSetup(q){$('angle').value=String(q.angle);$('surface').value=q.surface;$('mass').value=String(q.mass);$('slow').checked=!!q.slow;$('forces').checked=true;$('components').checked=true;massResumes=!!q.massResumes;paused=false;$('pause').textContent=tr('Pause');$('pause').setAttribute('aria-pressed','false');setup();}
if(root)root.addEventListener('zsa-ip:request-lab',e=>e.detail.receive({setup:labSetup,surfaces,g:G,format:{fixed2,fixed1}}));
// Put the existing ramp under the angle slider in portrait. In landscape
// the same two cards fit side by side, with the ramp at the top.
const phone=matchMedia('screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)');
const narrow=matchMedia('screen and (max-width:600px)');
const bench=root.querySelector('.bench-card');
function showRamp(){
  if(!phone.matches || document.activeElement!==$('angle'))return;
  const scene=bench.querySelector('.scene').getBoundingClientRect();
  const top=Math.min(scene.top,$('angle-value').getBoundingClientRect().top)-8;
  const bottom=Math.max(scene.bottom,$('angle').getBoundingClientRect().bottom)+8;
  if(bottom-top<=innerHeight && (top<0 || bottom>innerHeight)){
    window.scrollBy({top:top<0 ? top : bottom-innerHeight,behavior:'instant'});
  }
}
function placeRamp(){
  if(narrow.matches)root.querySelector('.range-ends').after(bench);
  else root.querySelector('.controls').after(bench);
  showRamp();
}
if(narrow.matches)placeRamp();
narrow.addEventListener('change',placeRamp);
phone.addEventListener('change',showRamp);
phone.addEventListener('change',draw);
$('angle').addEventListener('focus',()=>{if($('angle').matches(':focus-visible'))showRamp();});
$('angle').addEventListener('input',showRamp);
document.addEventListener('visibilitychange',()=>{last=performance.now();});setup();
}());
