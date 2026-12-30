(function () {
  "use strict";
let i18n;
const labRoot=document.querySelector('[data-zsa-activity="equipotential-lab"]');
if(labRoot)labRoot.dispatchEvent(new CustomEvent('zsa:request-i18n',{detail:{receive:api=>{i18n=api;}}}));
// Every sentence is one full template from data.js, filled with values, so each language keeps its word order.
const tr=(text,values)=>i18n?i18n.text(text,values):text.replace(/\{(\w+)\}/g,(m,k)=>values&&values[k]!==undefined?values[k]:m);
const $=id=>document.getElementById(id),board=$('board'),canvas=$('map'),ctx=canvas.getContext('2d'),W=900,H=600;
let charges=[],nextId=1,selected=null,probe={x:30,y:20},drag=null,frame=0,mapDirty=true;
const mapCache=document.createElement('canvas');mapCache.width=W;mapCache.height=H;const cacheCtx=mapCache.getContext('2d');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const sample=(x,y)=>FieldModel.sample(charges,x,y);
function announce(s){$('status').textContent=s;}
function coords(e){const r=canvas.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width*60,1,59),y:clamp((e.clientY-r.top)/r.height*40,1,39)};}
function choose(id){selected=id;const c=charges.find(c=>c.id===id);$('strength').disabled=!c;$('remove').disabled=!c;$('charge-value').textContent=c?(c.q>0?'+':'−')+Math.abs(c.q).toFixed(2)+' nC':tr('None');if(c)$('strength').value=Math.abs(c.q);for(const b of $('charges').children)b.setAttribute('aria-pressed',String(Number(b.dataset.id)===id));}
function updatePositions(){for(const c of charges){const b=$('charges').querySelector('[data-id="'+c.id+'"]');b.style.setProperty('left',c.x/60*100+'%');b.style.setProperty('top',c.y/40*100+'%');b.textContent=c.q>0?'+':'−';b.classList.toggle('neg',c.q<0);b.setAttribute('aria-label',tr(c.q>0?'Positive charge {q} nanocoulombs at {x}, {y} centimeters. Use arrow keys to move.':'Negative charge {q} nanocoulombs at {x}, {y} centimeters. Use arrow keys to move.',{q:Math.abs(c.q).toFixed(2),x:c.x.toFixed(1),y:(40-c.y).toFixed(1)}));}
$('probe').style.setProperty('left',probe.x/60*100+'%');$('probe').style.setProperty('top',probe.y/40*100+'%');const f=sample(probe.x,probe.y);$('voltage').value=f.near?'OL':FieldModel.format.voltage(f.v);$('position').textContent='x: '+probe.x.toFixed(1)+' cm · y: '+(40-probe.y).toFixed(1)+' cm';$('field-value').textContent=f.near?tr('Too close to a point charge'):tr('Electric field: {e} V/m',{e:FieldModel.format.field(f.ex,f.ey)});$('probe-insight').textContent=tr($('investigation').value!=='free'&&$('explanation').hidden?'Compare both readouts, then reveal the explanation.':f.near?'Too close: move the probe away to measure.':Math.abs(f.v)<.005&&Math.hypot(f.ex,f.ey)>.1?'Near-zero voltage can still have a nonzero electric field.':Math.hypot(f.ex,f.ey)<.01&&Math.abs(f.v)>.005?'Zero field here, but the electric potential is not zero.':'');$('probe').setAttribute('aria-label',f.near?tr('Voltage probe, too close to a charge. Use arrow keys to move.'):tr('Voltage probe, {v} volts. Use arrow keys to move.',{v:f.v.toFixed(2)}));}
function schedule(changed=true){mapDirty=mapDirty||changed;updatePositions();wire();if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw();});}
function wire(){const surface=document.querySelector('.lab-surface'),r=surface.getBoundingClientRect(),tip=$('probe').getBoundingClientRect(),red=document.querySelector('.socket.red').getBoundingClientRect(),black=document.querySelector('.socket.black').getBoundingClientRect(),ref=document.querySelector('.reference-terminal').getBoundingClientRect();const mobile=innerWidth<=720,tx=tip.left+tip.width/2-r.left+(mobile?25:34),ty=tip.top+tip.height/2-r.top-(mobile?54:75),rx=red.left+red.width/2-r.left,ry=red.bottom-r.top,bx=black.left+black.width/2-r.left,by=black.bottom-r.top,fx=ref.right-r.left,fy=ref.top+ref.height/2-r.top,edge=r.width-7;if(phone.matches){
  // Keep the lead in the gutter between the board and meter, clear of the readings.
  const side = board.getBoundingClientRect().right-r.left+7;
  const gap = document.querySelector('.meter').getBoundingClientRect().bottom-r.top+8;
  const cable = `M${tx} ${ty} Q${side} ${Math.max(ty-30,35)} ${side} ${ty+25} V${gap} H${rx} V${ry}`;
  for(const id of ['red-wire','red-wire-shadow']) $(id).setAttribute('d',cable);
  $('black-wire').setAttribute('d',`M${bx} ${by} V${gap+8} H${fx-12} V${fy}`);
  return;
}
const d=`M${tx} ${ty} C${tx+70} ${ty-30} ${edge} ${ty+50} ${edge} ${ty+110} L${edge} ${ry-15} C${edge} ${ry+35} ${rx} ${ry+35} ${rx} ${ry}`;$('red-wire').setAttribute('d',d);$('red-wire-shadow').setAttribute('d',d);$('black-wire').setAttribute('d',`M${bx} ${by} C${bx} ${by+45} ${fx+25} ${by+35} ${fx+25} ${fy} L${fx} ${fy}`);}
new ResizeObserver(wire).observe(document.querySelector('.lab-surface'));
function renderCharges(){
  // Adding a charge replaces the buttons but keeps the original charge alive.
  if(drag?.kind==='charge'&&!charges.some(c=>c.id===drag.id)){
    const pointerId=drag.pointerId;
    drag=null;
    if(board.hasPointerCapture(pointerId))board.releasePointerCapture(pointerId);
  }
  const focusId=document.activeElement.dataset?.id;$('charges').replaceChildren();for(const c of charges){const b=document.createElement('button');b.className='field-charge';b.dataset.id=c.id;b.type='button';b.addEventListener('pointerdown',e=>{if(drag||e.button!==0||!e.isPrimary)return;e.stopPropagation();choose(c.id);drag={pointerId:e.pointerId,kind:'charge',id:c.id};board.setPointerCapture(e.pointerId);});b.addEventListener('focus',()=>choose(c.id));b.addEventListener('click',()=>choose(c.id));b.addEventListener('keydown',e=>keyMove(e,c));$('charges').append(b);}choose(selected);schedule();if(focusId)$('charges').querySelector('[data-id="'+focusId+'"]')?.focus();}
function add(sign,p){freeInquiry();if(charges.length>=12){announce(tr('The grid holds up to 12 charges. Remove one to add another.'));return;}const c={id:nextId++,x:p?.x??30+(charges.length%3-1)*5,y:p?.y??12,q:sign*.1};charges.push(c);selected=c.id;renderCharges();announce(tr(sign>0?'Positive charge added. Drag it to arrange your field.':'Negative charge added. Drag it to arrange your field.'));}
function remove(){freeInquiry();if(selected===null)return;charges=charges.filter(c=>c.id!==selected);selected=charges[0]?.id??null;renderCharges();announce(tr('Charge removed.'));$('remove').disabled?$('add-positive').focus():$('remove').focus();}
function load(name){charges=FieldModel.preset(name).map(c=>({...c,id:nextId++}));selected=charges[0]?.id??null;renderCharges();}
function move(e){if(!drag||drag.pointerId!==e.pointerId)return;const p=coords(e);if(drag.kind==='probe')probe=p;else{const c=charges.find(c=>c.id===drag.id);if(c)Object.assign(c,p);freeInquiry();}schedule(drag.kind!=='probe');}
function end(e){if(!drag||drag.pointerId!==e.pointerId)return;drag=null;showMapping();const f=sample(probe.x,probe.y);announce(f.near?tr('Move the probe away from the charge to read voltage.'):tr('Probe reads {v} V.',{v:f.v.toFixed(2)}));}
function keyMove(e,c){if(c!==probe&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();choose(c.id);remove();return;}const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();const step=e.shiftKey?2:.5;c.x=clamp(c.x+d[0]*step,1,59);c.y=clamp(c.y+d[1]*step,1,39);if(c!==probe)freeInquiry();schedule(c!==probe);}
// The board keeps pointer capture even when renderCharges replaces every button.
board.addEventListener('pointermove',move);
board.addEventListener('pointerup',end);
board.addEventListener('pointercancel',end);
board.addEventListener('lostpointercapture',end);
$('probe').addEventListener('pointerdown',e=>{if(drag||e.button!==0||!e.isPrimary)return;e.stopPropagation();drag={pointerId:e.pointerId,kind:'probe'};$('probe').setPointerCapture(e.pointerId);});$('probe').addEventListener('keydown',e=>keyMove(e,probe));board.addEventListener('pointerdown',e=>{if(drag||e.button!==0||!e.isPrimary||e.target.closest('button'))return;probe=coords(e);schedule(false);});
for(const [id,sign] of [['add-positive',1],['add-negative',-1]]){$(id).addEventListener('click',()=>add(sign));$(id).addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',String(sign));e.dataTransfer.effectAllowed='copy';});}
board.addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';});board.addEventListener('drop',e=>{e.preventDefault();const sign=Number(e.dataTransfer.getData('text/plain'));if(sign===1||sign===-1)add(sign,coords(e));});
$('strength').addEventListener('input',()=>{const c=charges.find(c=>c.id===selected);if(c){freeInquiry();c.q=Math.sign(c.q)*Number($('strength').value);choose(c.id);schedule();}});$('remove').addEventListener('click',remove);$('preset').addEventListener('change',()=>{freeInquiry();load($('preset').value);announce(tr('Configuration changed.'));});for(const id of ['contours','vectors','heat','spacing','local-vector','probe-contour'])$(id).addEventListener('input',()=>{$('spacing-value').value=$('spacing').value+' V';schedule();});$('reset').addEventListener('click',()=>{freeInquiry();$('local-vector').checked=true;$('probe-contour').checked=false;probe={x:30,y:20};$('preset').value='dipole';$('contours').checked=true;$('vectors').checked=false;$('heat').checked=false;$('spacing').value=2;$('spacing-value').value='2 V';load('dipole');announce(tr('Lab reset to a dipole.'));});
function draw(){
if(!mapDirty){ctx.drawImage(mapCache,0,0);drawProbeOverlay();return;}
ctx.fillStyle='#1c303c';ctx.fillRect(0,0,W,H);
if($('heat').checked){const S=6;for(let y=0;y<H;y+=S)for(let x=0;x<W;x+=S){const f=sample(x/15,y/15),v=f.v,a=Math.min(.56,Math.abs(v)/16);ctx.fillStyle=v>0?'rgba(221,78,84,'+a+')':'rgba(66,151,218,'+a+')';ctx.fillRect(x,y,S,S);}}
ctx.lineWidth=1;ctx.strokeStyle='#b8d4da22';ctx.beginPath();for(let x=0;x<=W;x+=75){ctx.moveTo(x,0);ctx.lineTo(x,H);}for(let y=0;y<=H;y+=75){ctx.moveTo(0,y);ctx.lineTo(W,y);}ctx.stroke();ctx.font='11px Arial';ctx.fillStyle='#b7cdd8';for(let x=75;x<W;x+=75)ctx.fillText(x/15,x+4,H-6);for(let y=75;y<H;y+=75)ctx.fillText((H-y)/15,5,y-5);
if($('contours').checked&&charges.length)contours();
if($('vectors').checked)arrows();
// Metallic corner thumbtacks keep the paper on the bench.
for(const [x,y] of [[14,14],[W-14,14],[14,H-14],[W-14,H-14]]){const g=ctx.createRadialGradient(x-2,y-3,0,x,y,9);g.addColorStop(0,'#edf5f6');g.addColorStop(.4,'#9aaab3');g.addColorStop(.7,'#455b69');g.addColorStop(1,'#c4d1d5');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fill();}
cacheCtx.drawImage(canvas,0,0);mapDirty=false;drawProbeOverlay();
}
function contours(probeLevel){
const s=6,nx=W/s,ny=H/s,values=new Float64Array((nx+1)*(ny+1));for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const f=sample(i*s/15,j*s/15);values[j*(nx+1)+i]=f.near?NaN:f.v;}
const spacing=Number($('spacing').value);
const levels=probeLevel===undefined?[0]:[probeLevel];if(probeLevel===undefined)for(let l=spacing;l<=40;l+=spacing)levels.push(l,-l);
for(const l of levels){let label=null;ctx.strokeStyle=l===0?'#e4eeedbb':l>0?'#f1a0a0b0':'#8cc8f0b0';ctx.lineWidth=probeLevel===undefined?(l===0?1.6:1.1):2;ctx.setLineDash(probeLevel===undefined?[]:[2,4]);if(probeLevel!==undefined)ctx.strokeStyle='#fff5ba';ctx.beginPath();for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
const a=[i*s,j*s,values[j*(nx+1)+i]],b=[(i+1)*s,j*s,values[j*(nx+1)+i+1]],c=[(i+1)*s,(j+1)*s,values[(j+1)*(nx+1)+i+1]],d=[i*s,(j+1)*s,values[(j+1)*(nx+1)+i]];triangle(a,b,c,l);triangle(a,c,d,l);if(!label&&j===Math.floor(ny/2)&&i>3&&i<nx-4&&(a[2]<l)!==(b[2]<l)){const t=(l-a[2])/(b[2]-a[2]);label=[a[0]+t*s,a[1]];}
}ctx.stroke();if(probeLevel===undefined&&label&&(l===0||(Math.abs(l)%(spacing*3)===0&&Math.abs(l)<=spacing*6))){const text=l+' V';ctx.font='12px Arial';const w=ctx.measureText(text).width;ctx.fillStyle='#1c303c';ctx.fillRect(label[0]-w/2-3,label[1]+17,w+6,16);ctx.fillStyle=l===0?'#e4eeed':l>0?'#f1a0a0':'#8cc8f0';ctx.fillText(text,label[0]-w/2,label[1]+29);}}
ctx.setLineDash([]);
}
function triangle(a,b,c,l){if(!Number.isFinite(a[2]+b[2]+c[2]))return;const points=[];for(const [p,q]of [[a,b],[b,c],[c,a]]){if((p[2]<l)!==(q[2]<l)){const t=(l-p[2])/(q[2]-p[2]);points.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}if(points.length===2){ctx.moveTo(...points[0]);ctx.lineTo(...points[1]);}}
function arrows(){ctx.strokeStyle='#eee0a9cc';ctx.lineWidth=1.5;for(let y=30;y<H;y+=45)for(let x=30;x<W;x+=45){const f=sample(x/15,y/15),m=Math.hypot(f.ex,f.ey);if(f.near||m<.01)continue;const len=clamp(6+Math.log1p(m)*3,6,27),dx=f.ex/m,dy=f.ey/m;ctx.beginPath();ctx.moveTo(x-dx*len/2,y-dy*len/2);const tx=x+dx*len/2,ty=y+dy*len/2;ctx.lineTo(tx,ty);ctx.moveTo(tx-dx*5-dy*3,ty-dy*5+dx*3);ctx.lineTo(tx,ty);ctx.lineTo(tx-dx*5+dy*3,ty-dy*5-dx*3);ctx.stroke();}}
const inquiries={
 distance:{preset:'single',probe:{x:45,y:20},question:'Predict: what happens to voltage and field strength as you move closer to a positive charge?',task:'Move the probe toward and away from the charge. Compare V and V/m before revealing the map.',explain:'For one point charge, V varies as 1/r and field strength as 1/r². Halving distance doubles voltage and quadruples field strength. With equal voltage steps, contours get closer together where the field is stronger.'},
 along:{preset:'single',probe:{x:45,y:20},question:'Predict: does the voltage change when you move around a charge at a constant distance?',task:'Select Reveal, then move around the charge while keeping about 15 cm away. Keep the dashed contour at the same radius.',explain:'An equipotential joins equal voltages. The field crosses it at right angles, toward lower V. Moving a test charge along an equipotential changes no electric potential energy: ΔU = qΔV = 0.'},
 dipole:{preset:'dipole',probe:{x:30,y:20},question:'Predict: if the voltmeter reads zero between opposite charges, must the electric field also be zero?',task:'Read the meter at the midpoint. Reveal the arrows, then move the probe up and down the center line.',explain:'Equal and opposite potentials cancel on the center line. Their electric fields do not: horizontal components reinforce from + toward −. V = 0 does not imply E = 0.'},
 like:{preset:'like',probe:{x:30,y:20},question:'Predict: what are the voltage and electric field halfway between two equal positive charges?',task:'Compare the midpoint with points slightly to its left and right. Reveal the field, then return to the midpoint.',explain:'At the midpoint the electric fields cancel, so there is no field arrow. The positive potentials add. E = 0 does not imply V = 0.'}
};
function freeInquiry(){if(!$('investigation'))return;$('investigation').value='free';$('inquiry-content').hidden=true;}
$('investigation').addEventListener('change',()=>{const mode=inquiries[$('investigation').value];$('inquiry-content').hidden=!mode;if(!mode)return;$('question').textContent=tr(mode.question);$('try-it').textContent=tr(mode.task);$('explanation').hidden=true;$('explanation').textContent=tr(mode.explain);$('reveal').hidden=false;$('preset').value=mode.preset;probe={...mode.probe};$('contours').checked=false;$('vectors').checked=false;$('local-vector').checked=false;$('probe-contour').checked=false;$('heat').checked=false;$('spacing').value=2;$('spacing-value').value='2 V';load(mode.preset);announce(tr('Predict first, explore with the probe, then reveal the explanation.'));});
$('reveal').addEventListener('click',()=>{$('explanation').hidden=false;$('explanation').tabIndex=-1;$('reveal').hidden=true;$('explanation').focus({preventScroll:true});$('contours').checked=true;$('local-vector').checked=true;$('vectors').checked=true;$('probe-contour').checked=$('investigation').value==='along';schedule();announce(tr('Map revealed. Keep moving the probe to test the explanation.'));});
function drawProbeOverlay(){const f=sample(probe.x,probe.y),m=Math.hypot(f.ex,f.ey);if(f.near)return;if($('probe-contour').checked&&charges.length)contours(f.v);if(!$('local-vector').checked||m<.01)return;const x=probe.x*15,y=probe.y*15,dx=f.ex/m,dy=f.ey/m,len=46,tx=x+dx*len,ty=y+dy*len;ctx.strokeStyle='#ffe39a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.moveTo(tx-dx*10-dy*6,ty-dy*10+dx*6);ctx.lineTo(tx,ty);ctx.lineTo(tx-dx*10+dy*6,ty-dy*10-dx*6);ctx.stroke();}
const phone = matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
const strengthLabel = document.querySelector('label[for="strength"]');
const surface = document.querySelector('.lab-surface');
function placeStrength(){
  if(phone.matches) surface.before(strengthLabel,$('strength'));
  else $('remove').before(strengthLabel,$('strength'));
  wire();
}
function showMapping(){
  if(!phone.matches || drag) return;
  const top = strengthLabel.getBoundingClientRect().top;
  const bottom = Math.max(board.getBoundingClientRect().bottom,document.querySelector('.probe-info').getBoundingClientRect().bottom);
  if(top < 6 || bottom > innerHeight-20) window.scrollBy({top:top-8,behavior:'instant'});
}
phone.addEventListener('change',placeStrength);
placeStrength();
for(const id of ['probe','strength']){
  $(id).addEventListener('focus',e=>{if(e.target.matches(':focus-visible'))showMapping();});
}
$('strength').addEventListener('change',showMapping);
$('probe').addEventListener('keydown',showMapping);
board.addEventListener('pointerup',e=>{if(e.target===canvas && e.isPrimary)showMapping();});
load('dipole');
// The Lab check's Set up the lab button (labcheck.js) loads a starting setup as the menu does and puts the probe where a
// question starts. s = {preset, probe: {x, y}} with x and y as the position readout shows them (y up from the bottom;
// the lab stores y downward). It answers nothing: the student moves the probe with the arrow keys.
function labSetup(s){freeInquiry();$('preset').value=s.preset;load(s.preset);probe={x:s.probe.x,y:40-s.probe.y};schedule(true);}
if(labRoot)labRoot.addEventListener('zsa-eq:request-lab',e=>e.detail.receive({setup:labSetup}));
}());
