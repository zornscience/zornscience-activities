(function () {
  "use strict";
function metal(m,cm,tm,w,tw){return (m*cm*tm+w*4.184*tw)/(m*cm+w*4.184);}
function neutral(av,ac,bv,bc,t){let n=Math.min(av*ac,bv*bc)/1000,q=n*57300;return {n,q,final:t+q/((av+bv)*4.184)};}
// The calorimeter the student builds. heat: the cup's heat capacity in J/°C. side and the top: how fast heat passes to
// the room, in W/°C. These are round estimates for a cup holding 100 to 200 g of water, not measurements; they keep the
// order that cup materials and lids have in a real lab. The ideal calorimeter takes no heat and lets none through.
const CUPS={ideal:{heat:0,side:0},foam2:{heat:6,side:.08},foam1:{heat:3,side:.12},paper:{heat:10,side:.2},glass:{heat:75,side:.22}};
const TOP={lid:.04,open:.12};
// The room in °C, and the time in the cup, in s, that the 40 simulated seconds of a run stand for (5 minutes).
const ROOM=22,END=40,REAL_TIME=300;
// contents: the heat capacity of what is in the cup (J/°C). insulated: its final temperature with no cup or room.
// initial: the starting temperature of the water or solution, and of the cup. Returns the temperature after sharing
// heat with the cup (mixed), the final reading, the heat gained by the cup and by the room (J), and temp(time), the
// trace: mixing (5 s time constant) with cooling toward the room (Newton's law of cooling).
function calorimeter(contents,insulated,initial,cup,lid){
 const design=CUPS[cup],total=contents+design.heat;
 const mixed=cup==='ideal'?insulated:(contents*insulated+design.heat*initial)/total;
 const rate=cup==='ideal'?0:(design.side+(lid?TOP.lid:TOP.open))*REAL_TIME/END/total;
 const cool=(value,time)=>rate?ROOM+(value-ROOM)*Math.exp(-rate*time):value;
 const final=cool(mixed,END);
 return {insulated,mixed,final,cupHeat:design.heat*(final-initial),roomHeat:total*(mixed-final),
  temp:time=>time>=END?final:cool(initial+(mixed-initial)*(1-Math.exp(-time/5)),time)};
}
const api={metal,neutral,calorimeter,CUPS,ROOM};
if(typeof module==='object' && module.exports)module.exports=api;
if(typeof document!=='undefined')document.querySelector('.thermo').addEventListener('calorimetry-lab-model',event=>event.detail.receive(api));
}());
