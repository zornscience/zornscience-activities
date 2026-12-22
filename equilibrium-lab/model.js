(function () {
  "use strict";
const K = t => 0.15 * Math.exp(-57200 / 8.314 * (1/t - 1/298));
function equilibrium(a,b,v,t){ // amounts in mol: N2O4 -> 2 NO2
 let lo=-b/2, hi=a;
 for(let i=0;i<80;i++){let x=(lo+hi)/2; if((b+2*x)**2/(v*Math.max(1e-30,a-x))>K(t))hi=x;else lo=x;}
 let x=(lo+hi)/2; return {a:a-x,b:b+2*x};
}
// Illustrative reversible elementary step: first-order dissociation, second-order association.
// Adaptive substeps preserve nonnegative amounts and N/O atom conservation.
function rates(s){return {forward:.25*K(s.t)*s.a/s.v,reverse:.25*(s.b/s.v)**2};}
function advance(s,dt){
 const out={...s};const n=Math.max(1,Math.ceil(dt*.25*(K(s.t)+4*s.b/s.v)*8));
 for(let i=0;i<n;i++){const r=rates(out),h=dt/n;const f=Math.min(out.a,r.forward*out.v*h),b=Math.min(out.b/2,r.reverse*out.v*h),x=f-b;out.a-=x;out.b+=2*x;}
 return out;
}
// The ion system: Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq), amounts in mol in v liters. Kc = 140 at 298 K and ΔH° = −6 kJ/mol
// are rounded from published values. Ag⁺ + SCN⁻ → AgSCN(s) goes to completion (Ksp is about 1 × 10⁻¹²), so free Ag⁺ and
// free SCN⁻ are never both present. solid is the AgSCN formed.
const ions=(()=>{
 const K=t=>140*Math.exp(6000/8.314*(1/t-1/298)),SPEED=.25;
 function precipitate(s){const x=Math.min(s.ag,s.scn);return x>0?{...s,ag:s.ag-x,scn:s.scn-x,solid:s.solid+x}:s;}
 // The start: 100 mL that is 0.0020 M in Fe³⁺ and 0.0015 M in SCN⁻ before any FeSCN²⁺ forms.
 function start(){
  const v=.1,t=298,fe=2e-4,scn=1.5e-4;let lo=0,hi=scn;
  for(let i=0;i<80;i++){const x=(lo+hi)/2;if(x*v/((fe-x)*(scn-x))>K(t))hi=x;else lo=x;}
  return {fe:fe-lo,scn:scn-lo,complex:lo,ag:0,solid:0,v,t};
 }
 const quotient=s=>s.scn>0&&s.fe>0?s.complex*s.v/(s.fe*s.scn):s.complex>0?Infinity:0;
 // One illustrative reversible step: second order forward, first order in reverse.
 const rates=s=>({forward:SPEED*K(s.t)*s.fe*s.scn/s.v/s.v,reverse:SPEED*s.complex/s.v});
 function advance(s,dt){
  let out={...s};const n=Math.max(1,Math.ceil(dt*SPEED*(1+K(s.t)*(s.fe+s.scn+2*s.complex)/s.v)*8)),h=dt/n;
  for(let i=0;i<n;i++){const r=rates(out),x=Math.min(out.fe,out.scn,r.forward*out.v*h)-Math.min(out.complex,r.reverse*out.v*h);out=precipitate({...out,fe:out.fe-x,scn:out.scn-x,complex:out.complex+x});}
  return out;
 }
 // salt: fe, scn, ag or none (KNO₃, whose ions take no part). A solid salt, so the volume stays the same.
 function add(s,salt,mol){return salt==='none'?{...s}:precipitate({...s,[salt]:s[salt]+mol});}
 return {K,start,quotient,rates,advance,add};
})();
const api={K,equilibrium,rates,advance,ions};
if(typeof module==='object' && module.exports)module.exports=api;
if(typeof document!=='undefined')document.querySelector('.thermo').addEventListener('equilibrium-lab-model',event=>event.detail.receive(api));
}());
