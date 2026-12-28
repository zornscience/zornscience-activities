(function () {
  "use strict";
const $=id=>document.getElementById(id);
let M;document.querySelector('.thermo').dispatchEvent(new CustomEvent('calorimetry-lab-model',{detail:{receive:api=>{M=api;}}}));
// Student text goes through t(): full templates from data.js, with English as the fallback.
let i18n;document.querySelector('.thermo').dispatchEvent(new CustomEvent('zsa:request-i18n',{detail:{receive:api=>{i18n=api;}}}));
const t=(text,values)=>i18n?i18n.text(text,values):text.replace(/\{(\w+)\}/g,(m,k)=>values&&values[k]!==undefined?values[k]:m);
// All markup is generated from fixed templates and numeric model values.
function put(el,markup){const svg=el.namespaceURI==='http://www.w3.org/2000/svg',tbody=el.tagName==='TBODY';const wrapped=svg?'<svg xmlns="http://www.w3.org/2000/svg">'+markup+'</svg>':tbody?'<table><tbody>'+markup+'</tbody></table>':'<body>'+markup+'</body>';const doc=new DOMParser().parseFromString(wrapped,'text/html'),source=svg?doc.querySelector('svg'):tbody?doc.querySelector('tbody'):doc.body;el.replaceChildren(...Array.from(source.childNodes).map(n=>document.importNode(n,true)));}
function metric(value,label){return '<div><strong>'+value+'</strong><span>'+label+'</span></div>';}
function graph(id,rows,keys,labels){
 const svg=$(id), W=640,H=260,L=62,R=18,T=20,B=42;
 let maxX=Math.max(30,...rows.map(r=>r[0])), vals=rows.flatMap(r=>keys.map(k=>r[k]));
 let lo=id==='cal-graph'?Math.floor(Math.min(...vals,22)-1):0,hi=id==='cal-graph'?Math.ceil(Math.max(...vals,23)+1):Math.max(.3,...vals)*1.15;
 const x=v=>L+v/maxX*(W-L-R),y=v=>H-B-(v-lo)/(hi-lo)*(H-T-B);
 let out='';for(let i=0;i<=4;i++){let v=lo+(hi-lo)*i/4,yy=y(v);out+='<path d="M'+L+' '+yy+'H'+(W-R)+'" stroke="#e2e8f0"/><text x="'+(L-8)+'" y="'+(yy+4)+'" text-anchor="end" font-size="12" fill="#334155">'+v.toFixed(2)+'</text>';}
 for(let i=0;i<=4;i++){let v=maxX*i/4;out+='<text x="'+x(v)+'" y="238" text-anchor="middle" font-size="12" fill="#334155">'+Math.round(v*100)/100+'</text>';}
 keys.forEach((k,i)=>{out+='<path fill="none" stroke="'+(i?'#964a20':'#1d4ed8')+'" stroke-width="3" '+(i?'stroke-dasharray="8 4"':'')+' d="'+rows.map((r,j)=>(j?'L':'M')+x(r[0]).toFixed(2)+' '+y(r[k]).toFixed(2)).join(' ')+'"/>';});
 put(svg,'<title>'+labels+'</title>'+out+'<text x="350" y="274" text-anchor="middle" font-size="12" fill="#334155">'+t('Simulated time (s)')+'</text>');
}
let c=null,ch=[],calPlaying=true,trials=[],solution="";
// What each experiment calls its button, and the calorimeter's parts in the page language.
const START={metal:'Place metal & start',acid:'Mix solutions & start',mix:'Pour hot water & start'};
const CUP_NAMES={foam2:['Two foam cups with a lid','Two foam cups, no lid'],foam1:['One foam cup with a lid','One foam cup, no lid'],paper:['Paper cup with a lid','Paper cup, no lid'],glass:['Glass beaker with a lid','Glass beaker, no lid']};
const cupText=()=>{const names=CUP_NAMES[$('cup').value];return names?t(names[$('lid').checked?0:1]):'';};
function renderApparatus(){
 const type=$('experiment').value,metal=type==='metal',cup=$('cup').value,ideal=cup==='ideal',lid=!ideal&&$('lid').checked,raw=c?c.temp:$('initial').valueAsNumber,temp=Number.isFinite(raw)?raw:22;
 const level=Math.max(0,Math.min(1,(temp-5)/95)),h=15+level*108;
 let out='<defs><linearGradient id="cup-shell"><stop stop-color="#a2b5c3"/><stop offset=".2" stop-color="#edf4f7"/><stop offset=".75" stop-color="#c7d7e1"/><stop offset="1" stop-color="#8da7b7"/></linearGradient><linearGradient id="water-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#75c5dd" stop-opacity=".85"/><stop offset="1" stop-color="#3d7ea3" stop-opacity=".8"/></linearGradient><linearGradient id="sample-fill"><stop stop-color="#ffca91"/><stop offset=".5" stop-color="#c77d51"/><stop offset="1" stop-color="#8d543b"/></linearGradient></defs>';
 out+='<ellipse cx="310" cy="216" rx="133" ry="10" fill="#081e2e" opacity=".6"/>'+(cup==='foam2'?'<path d="M192 92L210 205Q213 219 230 219H391Q408 219 411 205L429 92Z" fill="#b9cbd6" stroke="#8da7b7" stroke-width="2"/>':'')+'<path d="M201 70L218 199Q220 212 237 212H384Q400 212 403 199L420 70Z" fill="'+(cup==='glass'?'#cfe6ee" fill-opacity=".35" stroke="#a9c6d3" stroke-width="2':cup==='paper'?'#d8c3a0':'url(#cup-shell)')+'"/><path d="M215 78L231 194Q232 199 241 199H380Q388 199 389 193L404 78Z" fill="#dcebf1"/><path d="M223 119L233 191Q235 196 243 196H377Q385 196 386 190L396 119Z" fill="url(#water-fill)"/><path d="M223 119Q250 112 277 119T333 119T396 119" stroke="#b8eff7" fill="none" stroke-width="2"/><path d="M229 81L242 184" stroke="#fff" stroke-width="4" opacity=".5"/><ellipse cx="310" cy="70" rx="112" ry="15" fill="#e7f0f4" stroke="#adbfcc" stroke-width="2"/><ellipse cx="310" cy="70" rx="92" ry="7" fill="#8ca9ba"/>';
 if(lid)out+='<path d="M196 52H424Q430 52 430 58V72Q430 78 424 78H196Q190 78 190 72V58Q190 52 196 52Z" fill="#f4f8fa" stroke="#8da7b7" stroke-width="2"/>';
 if(metal){let x=c?278:125,y=c?147:80;out+='<path d="M'+(x+15)+' '+y+'V48" stroke="#a8bdca" stroke-width="2" stroke-dasharray="4 3"/><rect'+(c?'':' class="pickup"')+' x="'+x+'" y="'+y+'" width="31" height="35" rx="4" fill="url(#sample-fill)" stroke="#f5cd9e"/><path d="M'+(x+4)+' '+(y+5)+'h22" stroke="#ffe3bd" stroke-opacity=".7"/><text class="sample-label" x="105" y="142" text-anchor="middle" fill="#d0e3ec" font-size="11">'+t('METAL SAMPLE')+'</text><path d="M145 138L'+(x+10)+' '+(y+27)+'" fill="none" stroke="#7f9dab" stroke-width="1"/>';}
 else if(type==='mix'){out+=c?'':'<path class="pickup" d="M72 74H138L132 124Q131 130 125 130H85Q79 130 78 124Z" fill="#e7a08f" fill-opacity=".75" stroke="#f3cfc6" stroke-width="2"/>';out+='<text x="105" y="152" text-anchor="middle" fill="#f3cfc6" font-size="11">'+t(c?'HOT WATER ADDED':'HOT WATER')+'</text><path d="M'+(c?'166 149L234 158':'145 96L222 66')+'" fill="none" stroke="#d99a8c" stroke-dasharray="4 4"/>';}
 else out+=(c?'':'<path class="pickup" d="M72 74H138L132 124Q131 130 125 130H85Q79 130 78 124Z" fill="#8fc7e7" fill-opacity=".75" stroke="#cfe9f7" stroke-width="2"/>')+'<text x="101" y="152" text-anchor="middle" fill="#bce5e3" font-size="14">H⁺ + OH⁻</text><text x="101" y="170" text-anchor="middle" fill="#a7c5d6" font-size="11">'+t('→ H₂O + heat')+'</text><path d="'+(c?'M130 133L234 150':'M145 96L222 66')+'" stroke="#80adaf" stroke-dasharray="4 4"/>';
 out+='<rect x="348" y="21" width="13" height="155" rx="6" fill="#d9e8ec" stroke="#94adb9"/><rect class="probe-channel" x="353" y="30" width="3" height="138" rx="1.5" fill="#b9cbd0"/><rect class="mercury" x="353" y="'+(168-h)+'" width="3" height="'+h+'" rx="1.5" fill="#d36251"/><circle class="mercury" cx="354.5" cy="174" r="7" fill="#d36251" stroke="#dbe7e9" stroke-width="3"/>';
 for(let i=0;i<6;i++)out+='<path class="probe-tick" d="M361 '+(35+i*22)+'h6" stroke="#bdcfd8"/>';
 out+='<path d="M370 37H454" stroke="#7f9dab"/><text x="466" y="41" fill="#bed5e1" font-size="10">'+t('PROBE')+'</text><path d="M399 178H453" stroke="#7f9dab"/><text x="465" y="181" fill="#bed5e1" font-size="10">'+t(cup==='paper'?'PAPER':cup==='glass'?'GLASS':'INSULATION')+'</text><text class="liquid-label" x="310" y="150" fill="#e6f7fc" text-anchor="middle" font-size="11">'+t(type==='acid'?'SOLUTION':'WATER')+'</text>';
 put($('cal-apparatus'),out);if(c)$('cal-apparatus').removeAttribute('tabindex');else $('cal-apparatus').setAttribute('tabindex','0');
 $('cal-apparatus').setAttribute('aria-label',t(ideal?{metal:'Heated metal and water in an insulated calorimeter with a temperature probe reading {temp} degrees Celsius.',acid:'Acid-base solution in an insulated calorimeter with a temperature probe reading {temp} degrees Celsius.',mix:'Hot and cold water in an insulated calorimeter with a temperature probe reading {temp} degrees Celsius.'}[type]:{metal:'Heated metal and water in a cup calorimeter with a temperature probe reading {temp} degrees Celsius. Calorimeter: {cup}.',acid:'Acid-base solution in a cup calorimeter with a temperature probe reading {temp} degrees Celsius. Calorimeter: {cup}.',mix:'Hot and cold water in a cup calorimeter with a temperature probe reading {temp} degrees Celsius. Calorimeter: {cup}.'}[type],{temp:temp.toFixed(2),cup:cupText()}));
 $('bench-title').textContent=ideal?t('INSULATED COFFEE-CUP CALORIMETER'):cupText();
 const caption=t(type==='mix'?(c?'The hot water cools as the cold water warms, until both reach one temperature.':'Start the experiment to pour the hot water into the cold water. Heat flows from warmer to cooler.'):metal?(c?(Math.abs(c.final-c.initial)<1e-9?'The starting temperatures match: there is no net heat transfer.':c.tm>c.initial?'The warmer metal cools as the water warms. Total energy is conserved.':'The warmer water cools as the metal warms. Total energy is conserved.'):'Start the experiment to place the metal into the water. Heat flows from warmer to cooler.'):'Neutralization releases heat into the surrounding solution.');
 $('apparatus-caption').textContent=ideal?caption:caption+' '+t('The cup and the room trade heat with it too.');
}
function setupLocked(locked){$('cal').querySelector('aside').querySelectorAll('input,select').forEach(el=>{el.disabled=locked;});$('cal-pause').disabled=!locked;$('cal-finish').disabled=!locked;}
function resetCal(){c=null;ch=[];solution='';calPlaying=true;setupLocked(false);renderApparatus();const value=$('initial').valueAsNumber,safe=Number.isFinite(value)?value:22;$('thermometer').textContent=Number.isFinite(value)?value.toFixed(2)+' °C':t('Enter temperature');$('cal-result').hidden=false;$('cal-result').textContent=t('Complete a run, use the measured temperatures, then check your calculation.');$('cal-measurements').textContent='';$('cal-practice').hidden=true;$('cal-prediction-feedback').hidden=true;$('cal-answer').value='';$('answer-feedback').textContent='';$('cal-status').textContent=t('Set up an experiment, then start the run.');$('cal-time').textContent=t('{time} simulated s',{time:'0.0'});$('cal-pause').textContent=t('Pause');$('start-cal').disabled=false;$('cal-error').textContent='';graph('cal-graph',[[0,safe]],[1],t('Temperature (°C) versus time.'));}
$('experiment').onchange=()=>{const type=$('experiment').value;for(const name of ['metal','acid','mix'])$(name+'-fields').hidden=type!==name;$('initial-label').textContent=t(type==='mix'?'Initial cold water temperature (°C)':'Initial water / solution temperature (°C)');$('start-cal').textContent=t(START[type]);resetCal();};
// Perfect insulation has no lid to choose. This runs before the reset that every setting has.
$('cup').addEventListener('change',()=>{$('lid-field').hidden=$('cup').value==='ideal';});
$('cal').querySelector('aside').querySelectorAll('input,select').forEach(el=>{if(el.id!=='experiment')el.addEventListener(el.tagName==='SELECT'||el.type==='checkbox'?'change':'input',resetCal);});
$('start-cal').onclick=()=>{
 const ids=['initial',...{metal:['mass','hot','water'],acid:['av','ac','bv','bc'],mix:['hot-mass','hot-temp','cold-mass']}[$('experiment').value]];
 const invalid=ids.find(id=>!$(id).checkValidity()||$(id).value==='');
 if(invalid){$('cal-error').textContent=t('Enter valid values within the indicated input limits.');$(invalid).reportValidity();return;}
 resetCal();let tw=+$('initial').value;c={time:0,initial:tw,temp:tw,type:$('experiment').value,recorded:false,prediction:$('cal-prediction').value,cup:$('cup').value,cupName:cupText()};
 if(c.type==='metal'){Object.assign(c,{m:+$('mass').value,cm:+$('metal').value,tm:+$('hot').value,w:+$('water').value,material:$('metal').selectedOptions[0].textContent});c.contents=c.m*c.cm+c.w*4.184;c.insulated=M.metal(c.m,c.cm,c.tm,c.w,tw);}
 else if(c.type==='mix'){Object.assign(c,{m:+$('hot-mass').value,cm:4.184,tm:+$('hot-temp').value,w:+$('cold-mass').value});c.contents=(c.m+c.w)*4.184;c.insulated=M.metal(c.m,4.184,c.tm,c.w,tw);}
 else{Object.assign(c,{av:+$('av').value,ac:+$('ac').value,bv:+$('bv').value,bc:+$('bc').value});const made=M.neutral(c.av,c.ac,c.bv,c.bc,tw);c.n=made.n;c.q=made.q;c.w=c.av+c.bv;c.contents=c.w*4.184;c.insulated=made.final;}
 c.run=M.calorimeter(c.contents,c.insulated,tw,c.cup,$('lid').checked);c.final=c.run.final;
 ch=[[0,tw]];setupLocked(true);$('start-cal').disabled=true;$('cal-result').textContent=t('Collecting temperature data. Settings are held constant during this run; Reset stops it.');$('cal-status').textContent=t('Run started. Watch the temperature change; pause or go directly to the final reading.');renderApparatus();
};
$('reset-cal').onclick=resetCal;
function compareTrials(){put($('comparison-body'),trials.length?trials.map((r,i)=>'<tr><th scope="row">'+(i+1)+'. '+r.setup+'</th><td>'+r.initial.toFixed(2)+'</td><td>'+r.final.toFixed(2)+'</td><td>'+r.delta.toFixed(3)+'</td><td>'+r.loss.toFixed(2)+'</td></tr>').join(''):'<tr><td colspan="5">'+t('Complete a trial to collect evidence.')+'</td></tr>');}
// The value this run's data give: the metal's specific heat, ΔH of neutralization in kJ/mol, or the cold water's q in J.
function fromData(){const q=c.w*4.184*(c.final-c.initial);return c.type==='metal'?q/(c.m*(c.tm-c.final)):c.type==='mix'?q:-q/c.n/1000;}
const signed=(v,d)=>(v<0?'−':v>0?'+':'')+Math.abs(v).toFixed(d);
// Where the energy went, one q per part, adding up to 0. The heat given off is the true one, not the one from the data.
function ledger(q){
 const given=c.type==='acid'?-c.q:c.m*c.cm*(c.final-c.tm),row=(name,v)=>'<tr><th scope="row">'+t(name)+'</th><td>'+signed(Math.abs(v)<.05?0:v,1)+'</td></tr>';
 return '<table><caption>'+t('Where the heat went · q in J')+'</caption><thead><tr><th scope="col">'+t('Part')+'</th><th scope="col">q</th></tr></thead><tbody>'+row({metal:'Metal',acid:'Reaction',mix:'Hot water'}[c.type],given)+row({metal:'Water',acid:'Solution',mix:'Cold water'}[c.type],q)+row('Cup',c.run.cupHeat)+row('Room',c.run.roomHeat)+row('Total',given+q+c.run.cupHeat+c.run.roomHeat)+'</tbody></table>';
}
function finishCalculation(){
 const delta=c.final-c.initial,q=c.w*4.184*delta,metal=c.type==='metal',mix=c.type==='mix',ideal=c.cup==='ideal',same=Math.abs(delta)<1e-9;
 // A real cup can lose or gain so much that the water changes the wrong way for the calculation, or hardly at all.
 const swamped=!ideal&&!same&&(Math.abs(delta)<.05||(metal?delta*(c.tm-c.final)<=0:delta<0)),informative=!swamped&&(c.type==='acid'||!same);
 const observed=same?'same':delta>0?'rise':'fall';
 const observation=same?'No temperature change: the two materials began at the same temperature.':swamped?(delta>0?'The water / solution warmed because the room was warmer than the cup.':'The water / solution cooled because the cup lost heat to the room.'):mix?'The cold water warmed as it gained energy from the hot water.':observed==='rise'?'The water / solution warmed as it gained energy.':'The water cooled as it transferred energy to the cooler metal.';
 $('cal-prediction-feedback').hidden=false;$('cal-prediction-feedback').textContent=t(c.prediction?(c.prediction===observed?'Your prediction is supported. {observation}':'Revise your prediction using the measurements. {observation}'):'Observed: {observation}',{observation:t(observation)});
 let setup=metal?t('{material}, {m} g metal at {tm} °C; {w} g water',{material:c.material,m:c.m,tm:c.tm,w:c.w}):mix?t('{m} g hot water at {tm} °C; {w} g cold water',{m:c.m,tm:c.tm,w:c.w}):c.av+' mL '+c.ac+' M HCl + '+c.bv+' mL '+c.bc+' M NaOH';
 if(!ideal)setup=t('{setup}. {cup}',{setup,cup:c.cupName});
 const loss=c.final-c.insulated;
 trials.push({setup,initial:c.initial,final:c.final,delta,loss:Math.abs(loss)<.005?0:loss});if(trials.length>4)trials.shift();compareTrials();
 put($('cal-measurements'),'<table><caption>'+t('Measured temperatures · °C')+'</caption><thead><tr><th scope="col">'+t('Material')+'</th><th scope="col">'+t('Initial')+'</th><th scope="col">'+t('Final')+'</th><th scope="col">ΔT</th></tr></thead><tbody><tr><th scope="row">'+t(metal?'Water':mix?'Cold water':'Solution')+'</th><td>'+c.initial.toFixed(3)+'</td><td>'+c.final.toFixed(3)+'</td><td>'+delta.toFixed(3)+'</td></tr>'+(metal||mix?'<tr><th scope="row">'+t(mix?'Hot water':'Metal')+'</th><td>'+c.tm.toFixed(3)+'</td><td>'+c.final.toFixed(3)+'</td><td>'+(c.final-c.tm).toFixed(3)+'</td></tr>':'')+'</tbody></table>');
 if(!informative){$('cal-result').hidden=false;$('cal-result').textContent=t(swamped?'The heat that moved between the cup and the room was larger than the heat you wanted to measure, so these data cannot give a good answer. Use a better calorimeter, more material or a larger temperature difference, and run again.':'The initial temperatures are equal: ΔT = 0 and q = 0 for both materials. These data cannot determine specific heat (the calculation would divide 0 by 0). Choose different starting temperatures and run again.');$('cal-practice').hidden=true;return;}
 $('cal-practice').hidden=false;$('cal-result').hidden=true;$('cal-answer-label').textContent=t(metal?'Your calculated specific heat, J/(g·°C)':mix?'Your calculated heat gained by the cold water, J':'Your calculated ΔH of neutralization, kJ/mol H₂O');
 $('answer-feedback').textContent=t(metal?'Use qwater = −qmetal. You can open the worked solution whenever you need it.':mix?'Use q = mcΔT with the cold water’s mass and its own temperature change.':'Use the limiting reactant to find mol H₂O, and convert J to kJ. Include the reaction’s heat sign.');
 const value=fromData();
 if(mix){
  const hot=c.m*4.184*(c.final-c.tm);
  solution='<p>'+t('Cold water: {w} × 4.184 × {delta} = {q} J',{w:c.w,delta:delta.toFixed(3),q:q.toFixed(1)})+'</p><p>'+t('Hot water: {m} × 4.184 × ({delta}) = {q} J',{m:c.m,delta:signed(c.final-c.tm,3),q:signed(hot,1)})+'</p><strong>'+t('The cold water gained {pct}% of the heat the hot water lost.',{pct:(-q/hot*100).toFixed(1)})+'</strong><p>'+t(ideal?'With perfect insulation, heat lost = heat gained.':-q>hot?'Energy is still conserved: the rest is in the cup and the room.':'Energy is still conserved: the extra heat came in from the warmer room.')+'</p>'+ledger(q);
  return;
 }
 solution='<p>'+t(metal?'ΔT = {delta} °C · qwater = {q} J':'ΔT = {delta} °C · qsolution = {q} J',{delta:delta.toFixed(3),q:q.toFixed(1)})+'</p>'+(metal?'<p>cmetal = '+c.w+' × 4.184 × '+delta.toFixed(3)+' / ['+c.m+' × ('+c.tm+' − '+c.final.toFixed(3)+')]</p><strong>'+t('Specific heat = {c} J/(g·°C)',{c:value.toFixed(3)})+'</strong>'+(ideal?'<p>'+t('qmetal = {q} J; qmetal + qwater = 0. Specific heat is positive even when the water cools.',{q:(-q).toFixed(1)})+'</p>':''):'<p>'+t('H₂O formed = {n} mol (limiting reactant).',{n:c.n.toFixed(4)})+'</p><strong>ΔH = −'+q.toFixed(1)+' / '+c.n.toFixed(4)+' = '+(ideal?'−57.3':signed(value,1))+' kJ/mol</strong><p>'+t('The solution gains heat; the reaction loses heat. ΔHreaction is negative.')+'</p>');
 if(!ideal){
  const accepted=metal?c.cm:-57.3,error=(Math.abs(value)-Math.abs(accepted))/Math.abs(accepted)*100;
  solution+='<p>'+t(metal?'Accepted value: {accepted} J/(g·°C). Percent error: {error}%. The calculation left out the cup and the room.':'Accepted value: {accepted} kJ/mol. Percent error in the size of ΔH: {error}%. The calculation left out the cup and the room.',{accepted:metal?accepted.toFixed(3):'−57.3',error:signed(error,1)})+'</p>'+ledger(q);
 }
}
function renderCal(){let done=c.time>=40;c.temp=c.run.temp(c.time);ch.push([c.time,c.temp]);renderApparatus();$('thermometer').textContent=c.temp.toFixed(2)+' °C';$('cal-time').textContent=t('{time} simulated s',{time:c.time.toFixed(1)});graph('cal-graph',ch,[1],t('Temperature (°C) versus time.'));if(done&&!c.recorded){c.recorded=true;setupLocked(false);$('cal-status').textContent=t(c.cup==='ideal'?'Thermal equilibrium reached. Use the measured values to calculate, then compare another trial.':'Final reading taken after 5 minutes in the cup. Use the measured values to calculate, then change the calorimeter and compare.');$('start-cal').disabled=false;finishCalculation();}}
$('cal-pause').onclick=()=>{if(!c)return;calPlaying=!calPlaying;$('cal-pause').textContent=t(calPlaying?'Pause':'Resume');$('cal-status').textContent=t(calPlaying?'Run resumed.':'Run paused. Inspect the temperature, resume, or go to the final reading.');};
$('cal-finish').onclick=()=>{if(!c)return;for(let time=c.time+.25;time<40;time+=.25){ch.push([time,c.run.temp(time)]);}c.time=40;renderCal();};
$('show-solution').onclick=()=>{if(!solution)return;put($('cal-result'),solution);$('cal-result').hidden=false;};
$('check-answer').onclick=()=>{
 if(!c||!c.recorded)return;const value=$('cal-answer').valueAsNumber,metal=c.type==='metal',mix=c.type==='mix',ideal=c.cup==='ideal',expected=!ideal||mix?fromData():metal?c.cm:-57.3,accepted=metal?c.cm:-57.3;
 if(!Number.isFinite(value)){$('answer-feedback').textContent=t('Enter a numerical answer first.');$('cal-answer').focus();return;}
 if(Math.abs(value-expected)<=Math.abs(expected)*.02){$('answer-feedback').textContent=t(mix?'Your calculation matches your data (within 2% for rounding). Compare it with the heat the hot water lost.':ideal?'Your calculation matches the energy balance (within 2% for rounding). Explain the sign and compare the two materials’ temperature changes.':'Your calculation matches your data (within 2% for rounding). Compare it with the accepted value below.');put($('cal-result'),solution);$('cal-result').hidden=false;}
 else if(!ideal&&!mix&&Math.abs(value-accepted)<=Math.abs(accepted)*.02){$('answer-feedback').textContent=t('That is the accepted value. Here the cup and the room traded heat too, so your data give a different one. Calculate it from your measurements.');}
 else if(mix&&value<0){$('answer-feedback').textContent=t('The cold water warmed, so its ΔT and its q are positive.');}
 else if(mix&&Math.abs(value*1000-expected)<=expected*.02){$('answer-feedback').textContent=t('That is in kilojoules. Give your answer in joules (J).');}
 else if(metal&&value<0){$('answer-feedback').textContent=t('Specific heat is positive. The water and metal have opposite heat changes: qwater = −qmetal. Use each material’s own initial temperature.');}
 else if(!metal&&!mix&&value>0){$('answer-feedback').textContent=t('Check the sign: the solution gains heat, so the reaction releases heat. ΔHreaction must be negative.');}
 else if(!mix&&Math.abs(value-expected*1000)<Math.abs(expected)*20){$('answer-feedback').textContent=t('Check your units: specific heat uses J/(g·°C); molar enthalpy uses kJ/mol. A factor of 1000 may be missing.');}
 else{$('answer-feedback').textContent=t(mix?'Use the cold water’s mass, 4.184 and the cold water’s own ΔT (final − initial). Do not add the two masses.':metal?'Use the water mass and 4.184 to find qwater, then divide by mmetal × (Tmetal,initial − Tfinal). Keep extra digits until the last step.':'Use qsolution = total solution mass × 4.184 × ΔT. Divide −q by the smaller number of moles of HCl or NaOH, then convert J to kJ.');}
};
$('clear-trials').onclick=()=>{trials=[];compareTrials();};
$('csv').onclick=()=>{let rows=ch;if(!rows.length){$('cal-error').textContent=t('Run an experiment before downloading data.');return;}let text=t('time_s,temperature_C')+'\n'+rows.map(r=>r.map(v=>Number(v.toFixed(3))).join(',')).join('\n');let url=URL.createObjectURL(new Blob([text],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='calorimetry-lab.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('print').onclick=()=>window.print();
// Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js): the lab's model, a setup that only sets the controls,
// and the two number formats on the screen. s = {experiment: "metal" | "acid", metal: the Metal option value ("0.385"
// copper, "0.897" aluminum, "0.449" iron), mass, hot, water (metal runs), av, ac, bv, bc (acid runs), initial}, always in the
// ideal calorimeter. The input events reset the run, so the student still presses start and Go to final reading. Focus stays where it is.
document.querySelector('.thermo').addEventListener('zsa-cal:request-lab',e=>e.detail.receive({
 model:M,
 setup(s){
  $('experiment').value=s.experiment;$('experiment').onchange();
  const set=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}));};
  if(s.experiment==='metal'){$('metal').value=s.metal;$('metal').dispatchEvent(new Event('change',{bubbles:true}));set('mass',s.mass);set('hot',s.hot);set('water',s.water);}
  else for(const k of ['av','ac','bv','bc'])set(k,s[k]);
  $('cup').value='ideal';$('cup').dispatchEvent(new Event('change',{bubbles:true}));
  set('initial',s.initial);
 },
 // The thermometer shows two decimals; the Measured temperatures table shows three.
 format:{t2:v=>v.toFixed(2),t3:v=>v.toFixed(3)}
}));
// Direct manipulation: drag the metal, the hot water or the acid beaker into the cup to start the run. The start button and the
// Enter and Space keys on the apparatus do the same thing.
(()=>{
 const svg=$('cal-apparatus'),NS='http://www.w3.org/2000/svg';let drag=null;
 const spot=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());};
 const overCup=p=>p.x>175&&p.x<445&&p.y>30&&p.y<230;
 const el=(name,attrs)=>{const n=document.createElementNS(NS,name);for(const k in attrs)n.setAttribute(k,attrs[k]);return n;};
 function end(){if(!drag)return;if(drag.ghost)drag.ghost.remove();if(drag.ring)drag.ring.remove();svg.classList.remove('dragging');drag=null;}
 svg.onpointerdown=e=>{
  if(c||!svg.createSVGPoint)return;const p=spot(e);if(p.x<60||p.x>170||p.y<62||p.y>145)return;
  const type=$('experiment').value;
  const ghost=type==='metal'?el('rect',{width:31,height:35,rx:4,fill:'url(#sample-fill)',stroke:'#f5cd9e'}):el('path',{d:'M-33 -28H33L27 22Q26 28 20 28H-20Q-26 28 -27 22Z',fill:type==='mix'?'#e7a08f':'#8fc7e7','fill-opacity':'.85',stroke:'#fff','stroke-width':2});
  ghost.setAttribute('pointer-events','none');ghost.setAttribute('class','ghost');
  const ring=el('ellipse',{cx:310,cy:66,rx:130,ry:20,fill:'none','stroke-width':3,class:'drop-ring','pointer-events':'none'});
  svg.append(ring,ghost);drag={ghost,ring,type};svg.classList.add('dragging');
  try{svg.setPointerCapture(e.pointerId);}catch(x){}
  svg.onpointermove(e);
 };
 svg.onpointermove=e=>{
  if(!drag)return;const p=spot(e);
  drag.ghost.setAttribute('transform','translate('+(p.x-(drag.type==='metal'?15:0))+' '+(p.y-(drag.type==='metal'?17:0))+')');
  drag.ring.classList.toggle('hot',overCup(p));
 };
 svg.onpointerup=e=>{if(!drag)return;const hit=overCup(spot(e));end();if(hit)$('start-cal').click();};
 svg.onpointercancel=end;
 svg.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!c){e.preventDefault();$('start-cal').click();}};
})();
// Deep links: ?experiment=metal|acid|mix, ?cup=ideal|foam2|foam1|paper|glass and ?lid=0. Anything else is ignored.
(()=>{const params=new URLSearchParams(location.search),pick=(id,name)=>{if(Array.from($(id).options).some(o=>o.value===params.get(name))){$(id).value=params.get(name);$(id).dispatchEvent(new Event('change'));}};pick('experiment','experiment');pick('cup','cup');if(params.get('lid')==='0')$('lid').checked=false;})();
resetCal();setInterval(()=>{if(document.hidden||!calPlaying||!c||c.time>=40)return;c.time+=.25;renderCal();},250);
}());
