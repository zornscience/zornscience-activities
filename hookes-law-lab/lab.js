(function () {
  "use strict";
const $ = id => document.getElementById(id), ns = 'http://www.w3.org/2000/svg';
const root = document.querySelector('[data-zsa-activity="hookes-law-lab"]');
let i18n;
if (root) root.dispatchEvent(new CustomEvent('zsa:request-i18n', {detail:{receive:api => { i18n = api; }}}));
// English is the fallback; data.js holds the Spanish for each full sentence template.
const tr = (text, values) => i18n ? i18n.text(text, values) : text.replace(/\{(\w+)\}/g, (m, k) => values && values[k] !== undefined ? values[k] : m);
// Reduced motion: nothing plays by itself. A release goes straight to four cycles on the graph, paused, with the
// measured period, and Step moves on from there. Show the motion anyway turns the animated oscillation back on.
const less=matchMedia('(prefers-reduced-motion: reduce)');
function still(){return less.matches&&!$('show-motion').checked;}
let m=.2,k=20,b=0,y=0,v=0,t=0,running=false,dragId=null,points=[[0,0]],last=0,sample=0;
const scale=350,zero=190;
// The readout formatters, shared with the lab check so its choices match the screen exactly.
const fixed2=x=>x.toFixed(2),fixed3=x=>x.toFixed(3);
// Extension in meters, built from the rounded centimeter value so the cm and m readouts always agree.
const meters=x=>(Number(fixed2(x*100))/100).toFixed(4);
let plot='static',peaks=[],lastPeak=null,grabOffset=0;
const tasks={
 spring:['Keep the same spring. Add 50 g at a time. What happens to extension when the total weight doubles?', 'At rest, spring force equals weight. Find k = weight / extension in meters, or use the slope of the force-extension graph. A steeper line means a stiffer spring.'],
 mass:['Predict first: does a heavier mass oscillate faster or slower? Keep spring and release displacement fixed, then change only the mass.', 'Release each setup and wait for the measured period. Period is one full cycle, from a peak to the next peak. Compare total mass, including the hanger.'],
 amplitude:['Predict first: will a larger pull change the period? Keep spring and mass fixed. Compare releases from 2 cm and 4 cm with no damping.', 'A larger displacement makes a taller wave. For this ideal spring, the period stays the same. Changing amplitude changes the maximum speed, not the cycle time.'],
 damping:['Keep mass, spring and release displacement fixed. Compare no damping with light or strong damping.', 'Damping removes mechanical energy. The peaks shrink toward equilibrium. Use no damping when testing the ideal period formula.']
};
function message(id,value){if($(id).textContent!==value)$(id).textContent=value;}
function task(){const a=tasks[$('investigation').value];$('prompt').textContent=tr(a[0]);$('hint').textContent=tr(a[1]);}
function selectPlot(value){plot=value;$('plot-static').setAttribute('aria-pressed',String(plot==='static'));$('plot-motion').setAttribute('aria-pressed',String(plot==='motion'));graph();}
$('investigation').onchange=task;
$('plot-static').onclick=()=>selectPlot('static');$('plot-motion').onclick=()=>selectPlot('motion');
$('show-forces').onchange=()=>render();

function svg(tag,attrs,parent,text){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([a,z])=>n.setAttribute(a,z));if(text!==undefined)n.textContent=text;parent.append(n);return n;}
for(let i=0;i<=60;i++){let yy=zero+i*3.5;svg('path',{d:`M568 ${yy}h${i%10===0?23:i%5===0?16:8}`,stroke:'#615c48','stroke-width':i%10===0?1.5:.7},$('ticks'));if(i%10===0)svg('text',{x:598,y:yy+4,'font-size':10,fill:'#534f40','text-anchor':'middle'},$('ticks'),i);}
// The axes, tick labels and captions change only with the plot or the setup, so axes() builds them then. Each frame
// moves only the trace, the dot, the time labels and the period bracket, and writes nothing that has not changed.
function attr(el,name,value){value=String(value);if(el.getAttribute(name)!==value)el.setAttribute(name,value);}
function setText(el,value){if(el.textContent!==value)el.textContent=value;}
let axesKey='',timeLabels=[],bracket=null,arrows=null;
function axes(motion,span){
const grid=$('grid');grid.replaceChildren();hideBracket();timeLabels=[];
$('plot-title').textContent=tr(motion?'Position vs. time':'Force vs. extension');
$('plot-scale').textContent=tr(motion?'About four cycles':'At equilibrium');
$('graph-title').textContent=tr(motion?'Displacement from equilibrium versus time':'Equilibrium force versus extension');
$('graph-desc').textContent=tr(motion?'Positive displacement is downward. Brackets mark time between measured peaks.':'A straight line through the origin represents Hooke’s law. The dot marks the selected mass at rest.');
$('plot-note').textContent=tr(motion?'Zero is the equilibrium position. Positive displacement is downward on the apparatus and above zero on this graph. Pause freezes both views.':'The line shows the ideal equilibrium relationship, F = kΔL. The dot marks this load at rest, even while the mass oscillates. Slope = force / extension in meters.');
if(!motion){
 for(let i=0;i<=6;i++){const yy=174-i*24;svg('path',{d:`M70 ${yy}H765`,stroke:'#e2eaf0'},grid);svg('text',{x:55,y:yy+4,'text-anchor':'end',fill:'#405b70','font-size':13},grid,i);const xx=70+i/6*695;svg('text',{x:xx,y:196,'text-anchor':'middle',fill:'#405b70','font-size':13},grid,(i/10).toFixed(1));}
 svg('text',{x:70,y:16,fill:'#405b70','font-size':14},grid,tr('Force (N)'));svg('text',{x:765,y:215,'text-anchor':'end',fill:'#405b70','font-size':14},grid,tr('Extension (m)'));
 const limit=Math.min(.6,6/k);$('trace').setAttribute('d',`M70 174L${70+limit/.6*695} ${174-k*limit*24}`);
 $('graph-dot').setAttribute('cx',70+(m*9.81/k)/.6*695);$('graph-dot').setAttribute('cy',174-m*9.81*24);
 message('period-read',tr('This load: {f} N at {x} m extension.',{f:(m*9.81).toFixed(3),x:meters(m*9.81/k)}));return;
}
for(let i=-6;i<=6;i+=2){const yy=104-i*12;svg('path',{d:`M70 ${yy}H765`,stroke:i===0?'#a6b9c7':'#e5edf1'},grid);svg('text',{x:55,y:yy+4,'text-anchor':'end',fill:'#405b70','font-size':13},grid,i);}
for(let i=0;i<=4;i++){const xx=70+i/4*695;timeLabels.push(svg('text',{x:xx,y:200,'text-anchor':'middle',fill:'#405b70','font-size':13},grid,''));}
svg('text',{x:70,y:16,fill:'#405b70','font-size':14},grid,tr('Displacement (cm), + downward'));svg('text',{x:765,y:215,'text-anchor':'end',fill:'#405b70','font-size':14},grid,tr('Time (s)'));
}
function hideBracket(){const markers=$('period-markers');if(markers.firstChild)markers.replaceChildren();}
function showBracket(x1,x2,label){const markers=$('period-markers');
if(!bracket)bracket=[svg('path',{fill:'none',stroke:'#80561c','stroke-width':2},markers),svg('text',{y:52,'text-anchor':'middle',fill:'#80561c','font-size':13},markers,'')];else if(!bracket[0].isConnected)markers.append(...bracket);
attr(bracket[0],'d',`M${x1} 26V34H${x2}V26`);attr(bracket[1],'x',(x1+x2)/2);setText(bracket[1],label);}
function graph(){
const motion=plot==='motion',span=4*2*Math.PI*Math.sqrt(m/k),start=Math.max(0,t-span),key=plot+' '+m+' '+k;
if(key!==axesKey){axesKey=key;axes(motion,span);}
if(!motion)return;
for(let i=0;i<=4;i++)setText(timeLabels[i],(start+i/4*span).toFixed(2));
attr($('trace'),'d',points.filter(p=>p[0]>=start).map((p,i)=>`${i?'L':'M'}${70+(p[0]-start)/span*695} ${104-p[1]*1200}`).join(' '));
attr($('graph-dot'),'cx',70+(t-start)/span*695);attr($('graph-dot'),'cy',104-y*1200);
if(peaks.length>=2){const a=peaks[peaks.length-2],c=peaks[peaks.length-1];if(a>=start)showBracket(70+(a-start)/span*695,70+(c-start)/span*695,`T = ${fixed3(c-a)} s`);else hideBracket();
message('period-read',tr('Measured period: {period} s (successive positive peaks).',{period:fixed3(c-a)}));
}else{hideBracket();message('period-read',tr(t>0?'Watch for two positive peaks to measure one full cycle.':'Pull and release to see the wave and measure its period.'));}
}
// The two arrows are built once while Show forces is on, then only moved.
function forces(end){
const g=$('force-arrows'),show=$('show-forces').checked;if($('force-description').hidden===show)$('force-description').hidden=!show;if(!show){if(g.firstChild)g.replaceChildren();return;}
if(!g.firstChild)arrows=[['#f5d081','mg'],['#aadff8',tr('Spring')]].map(([color,label])=>({path:svg('path',{fill:'none',stroke:color,'stroke-width':3},g),label:svg('text',{fill:color,'font-size':13},g,label)}));
const weight=m*9.81,spring=k*(m*9.81/k+y),net=-k*y-b*v;
const arrow=(a,x,value)=>{const length=Math.abs(value)*15,dir=Math.sign(value),bottom=end+45,tip=bottom+dir*length;attr(a.path,'d',`M${x} ${bottom}V${tip}m-5 ${-dir*8} 5 ${dir*8} 5 ${-dir*8}`);attr(a.label,'x',x+10);attr(a.label,'y',tip+4);};
arrow(arrows[0],690,weight);arrow(arrows[1],690,-spring);
// Three whole sentences, one template each.
const netText=Math.abs(net)<.0005?(b>0?'Net force: {n} N (balanced) (includes damping).':'Net force: {n} N (balanced).'):net>0?(b>0?'Net force: {n} N down (includes damping).':'Net force: {n} N down.'):(b>0?'Net force: {n} N up (includes damping).':'Net force: {n} N up.');
message('force-description',[tr('Weight: {w} N down.',{w:fixed3(weight)}),tr(spring>=0?'Spring force: {s} N up.':'Spring force: {s} N down.',{s:fixed3(Math.abs(spring))}),tr(netText,{n:fixed3(Math.abs(net))})].join(' '));
}
// The four cycles a release shows at once with reduced motion (just under four, so the trace keeps its first point).
function skipAhead(){
  if(!still()||!running)return;
  running=false;
  if(Math.abs(y)<.00001)return;
  advance(4*2*Math.PI*Math.sqrt(m/k)-1e-6);
  $('status').textContent=tr('Released. The graph shows four cycles. Compare the peaks, or step forward to inspect the spring.');
}
function render(){const eq=zero+m*9.81/k*scale,end=eq+y*scale;let d='M465 120L465 128';for(let i=0;i<=96;i++){const f=i/96;d+=`L${465+18*Math.sin(f*12*Math.PI)} ${128+(end-138)*f}`;}d+=`L465 ${end}`;attr($('coil'),'d',d);attr($('hanger'),'transform',`translate(0 ${end})`);attr($('hanger'),'aria-valuenow',(y*100).toFixed(1));attr($('hanger'),'aria-valuetext',tr('{cm} centimeters from equilibrium, positive downward',{cm:(y*100).toFixed(1)}));attr($('equilibrium'),'d',`M400 ${eq}H625`);attr($('eq-label'),'y',eq+4);message('clock',t.toFixed(2));message('position',(y*100).toFixed(2)+' cm');message('state',tr(dragId!==null?'HELD':running?'OSCILLATING':Math.abs(y)<.00001&&Math.abs(v)<.00001?'AT EQUILIBRIUM':'PAUSED'));message('pause',tr(running?'Ⅱ Pause':'▶ Resume'));attr($('pause'),'aria-pressed',!running);if($('pause').disabled!==still())$('pause').disabled=still();if($('step').disabled!==(running||dragId!==null))$('step').disabled=running||dragId!==null;forces(end);graph();wake();}
function weights(){const g=$('weights');g.replaceChildren();const count=Math.round((m-.05)/.05);for(let i=0;i<count;i++){const yy=68-i*4;svg('path',{d:`M436 ${yy}Q465 ${yy-10} 494 ${yy}V${yy+4}Q465 ${yy+14} 436 ${yy+4}Z`,fill:'url(#brass)',stroke:'#bca56b','stroke-width':.6},g);svg('path',{d:`M466 ${yy-5}L476 ${yy-3}`,stroke:'#453c29','stroke-width':2},g);}svg('text',{x:465,y:64-count*4,'text-anchor':'middle',fill:'#e2c78a','font-size':10},g,tr('{g} g total',{g:Math.round(m*1000)}));}
function fresh(){t=0;sample=0;points=[[0,y]];peaks=[];lastPeak=null;}
function configure(){dragId=null;m=(Number($('mass').value)+50)/1000;k=Number($('spring').value);b=Number($('damping').value);y=0;v=0;running=false;fresh();$('mass-label').textContent=$('mass').value+' g';$('total').textContent=tr('{g} g total suspended mass',{g:Math.round(m*1000)});$('mass-read').textContent=Math.round(m*1000)+' g';$('extension').textContent=fixed2(m*9.81/k*100)+' cm';$('extension-m').textContent=meters(m*9.81/k)+' m';$('force').textContent=fixed3(m*9.81)+' N';$('constant').textContent=tr('k = {f} N / {x} m = {k} N/m. Ideal T = {period} s (no damping).',{f:(m*9.81).toFixed(3),x:meters(m*9.81/k),k:k,period:fixed3(2*Math.PI*Math.sqrt(m/k))});$('remove').disabled=+$('mass').value===0;$('add').disabled=+$('mass').value===500;selectPlot('static');weights();render();}
function advance(dt){let remaining=dt;while(remaining>1e-9){const h=Math.min(.001,remaining); // Velocity Verlet with symmetric damping; stable across all supported masses.
const oldV=v,oldT=t;const decay=Math.exp(-b*h/(2*m));v*=decay;v-=k/m*y*h/2;y+=v*h;v-=k/m*y*h/2;v*=decay;t+=h;
if(oldV>0&&v<=0&&y>.0001){const peak=oldT+h*oldV/(oldV-v);if(lastPeak===null||peak-lastPeak>.1){peaks.push(peak);lastPeak=peak;peaks=peaks.slice(-4);}}
sample+=h;remaining-=h;if(sample>=.01){points.push([t,y]);sample=0;}}
if(points.length&&points[0][0]<t-8.1)points=points.filter(p=>p[0]>=t-8.1);render();}
['mass','spring','damping'].forEach(id=>$(id).addEventListener('input',()=>{configure();$('status').textContent=tr('New setup at equilibrium. Pull and release to compare its motion.');}));
$('add').onclick=()=>{$('mass').value=Math.min(500,+$('mass').value+50);configure();};$('remove').onclick=()=>{$('mass').value=Math.max(0,+$('mass').value-50);configure();};
function amp(){ $('amp-label').textContent=(+$('amplitude').value).toFixed(1)+' cm';} $('amplitude').oninput=amp;
function release(){if(dragId===null)y=+$('amplitude').value/100;v=0;dragId=null;fresh();selectPlot('motion');running=Math.abs(y)>.00001;$('status').textContent=tr(running?'Released. Compare peaks in the graph, or pause to inspect the spring.':'Zero displacement: the mass stays at equilibrium. Choose a nonzero pull to start oscillating.');skipAhead();render();}
$('release').onclick=release;$('settle').onclick=()=>{y=0;v=0;running=false;fresh();render();$('status').textContent=tr('At equilibrium: spring force equals weight. Use k = mg / extension (in meters).');};$('pause').onclick=()=>{if(Math.abs(y)<.00001&&Math.abs(v)<.00001){$('status').textContent=tr('The mass is at rest. Use Pull & release to start an oscillation.');return;}running=!running;selectPlot('motion');render();};$('step').onclick=()=>advance(.02);$('reveal').onchange=()=>{$('constant').hidden=!$('reveal').checked;};$('reset').onclick=()=>{$('mass').value=150;$('spring').value=20;$('damping').value=0;$('speed').value=1;$('amplitude').value=4;$('reveal').checked=false;$('constant').hidden=true;$('show-forces').checked=false;$('investigation').value='spring';task();amp();configure();$('status').textContent=tr('Fresh lab. Add mass or pull and release to begin.');};
const hanger=$('hanger'),apparatus=$('apparatus');function pointerY(e){const p=apparatus.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(apparatus.getScreenCTM().inverse());return q.y;}
function move(e){y=Math.max(-.05,Math.min(.05,(pointerY(e)-grabOffset-zero-m*9.81/k*scale)/scale));v=0;render();}
// Chromium can pan from an SVG group despite its touch-action. Only a grab owns the gesture.
hanger.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
hanger.addEventListener('pointerdown',e=>{
  if(dragId!==null || (e.pointerType==='touch' && !e.isPrimary))return;
  grabOffset=pointerY(e)-(zero+m*9.81/k*scale+y*scale);
  dragId=e.pointerId;running=false;hanger.setPointerCapture(e.pointerId);selectPlot('motion');render();
});
hanger.addEventListener('pointermove',e=>{if(e.pointerId===dragId)move(e);});
function endGrab(e){
  if(e.pointerId!==dragId)return;
  dragId=null;v=0;fresh();selectPlot('motion');
  running=e.type==='pointerup'; // An interrupted grab leaves the mass paused at its last displacement.
  skipAhead();
  render();
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])hanger.addEventListener(type,endGrab);
hanger.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();running=false;y=Math.max(-.05,Math.min(.05,y+(e.key==='ArrowDown'?.005:-.005)));v=0;fresh();render();}if(e.key==='Enter'||e.key===' '){e.preventDefault();v=0;fresh();selectPlot('motion');running=true;skipAhead();render();}});
// One animation loop at most, only while the mass oscillates with the workspace on screen. render() calls wake(), so
// every release, resume or drop starts the loop again from its first frame (as after a hidden tab); at rest, paused,
// held or scrolled away the page asks for no frames.
let frameId=0,onScreen=true;
function wake(){if(!frameId&&running&&dragId===null&&onScreen){last=0;frameId=requestAnimationFrame(frame);}}
function frame(now){frameId=0;if(!running||dragId!==null||!onScreen)return;frameId=requestAnimationFrame(frame);if(last)advance(Math.min(.05,(now-last)/1000)*Number($('speed').value));last=now;}
document.addEventListener('visibilitychange',()=>{last=0;});
if(typeof IntersectionObserver!=='undefined')new IntersectionObserver(entries=>{onScreen=entries[entries.length-1].isIntersecting;wake();}).observe(document.querySelector('.spring-workspace'));
// Follows the device setting and the checkbox. An oscillation under way when motion is turned off pauses where it is.
function syncMotion(){$('motion-note').hidden=!less.matches;$('speed').disabled=still();if(still())running=false;render();}
less.addEventListener('change',syncMotion);
$('show-motion').onchange=syncMotion;
task();amp();configure();syncMotion();
// The lab check (labcheck.js) reaches the lab through this event, never a global. setup() sets the Spring, Slotted
// masses, Release displacement and Damping controls to a question's starting state (added mass in grams, amplitude in
// cm), real-time playback, Show forces as asked (off by default), and Show spring constant unchecked and hidden. Then
// configure() and amp() reset the readouts, graph and status exactly as a control change does: the mass at rest at
// equilibrium. It never makes the question's change.
function labSetup(q){$('spring').value=String(q.k);$('mass').value=String(q.added);$('amplitude').value=String(q.amplitude);$('damping').value=String(q.damping||0);$('speed').value='1';$('show-forces').checked=!!q.forces;$('reveal').checked=false;$('constant').hidden=true;configure();amp();$('status').textContent=tr('New setup at equilibrium. Pull and release to compare its motion.');}
if(root)root.addEventListener('zsa-hl:request-lab',e=>e.detail.receive({setup:labSetup,format:{fixed2,fixed3}}));
}());
