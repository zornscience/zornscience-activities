// Independent real-number expression engine. No code evaluation.
(function () {
  "use strict";
function factorial(n){if(!Number.isInteger(n)||n<0||n>170)throw Error('DOMAIN');let v=1;for(let i=2;i<=n;i++)v*=i;return v}
function choose(n,r,perm=false){if(!Number.isSafeInteger(n)||!Number.isSafeInteger(r)||r<0||n<r)throw Error('DOMAIN');let v=1;const k=perm?r:Math.min(r,n-r);/* Every factor is at least 1, so v only grows: stop as soon as it overflows instead of looping up to 5e15 times. */for(let i=0;i<k;i++){v*=(n-i)/(perm?1:i+1);if(!Number.isFinite(v))break}return v}
function evaluate(source,{mode='DEG',ans=0,vars={}}={}){
source=source.replace(/(\d+(?:\.\d+)?)°(?:(\d+(?:\.\d+)?)′)?(?:(\d+(?:\.\d+)?)″)?/g,(_,d,m,sec)=>'('+ (+d+(+m||0)/60+(+sec||0)/3600)+')°');
const normalized=source.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/√/g,'sqrt').replace(/π/g,'pi').replace(/ᵀ/g,'');
let tokens=[],at=0;const pattern=/\s*(\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?|asinh|acosh|atanh|asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|log|ln|exp|abs|root|nPr|nCr|Ans|pi|[A-E]|⁻¹|²|[+\-*/^!%(),°rg]|_)/gy;
while(at<normalized.length){pattern.lastIndex=at;let m=pattern.exec(normalized);if(!m)throw Error('SYNTAX');tokens.push(m[1]);at=pattern.lastIndex}let i=0;
const scale=mode==='DEG'?Math.PI/180:mode==='GRAD'?Math.PI/200:1;
// A sum or difference that cancels to within floating-point error of its terms is 0: 0.1+0.2-0.3 leaves 5.6e-17.
// An overflow (10^400+1) is not a cancellation: it stays infinite, so the result reads DOMAIN / OVERFLOW instead of 0.
const sum=(a,b)=>{const r=a+b;if(!Number.isFinite(r))return r;return Math.abs(r)<=4e-16*Math.max(Math.abs(a),Math.abs(b))?0:r};
// sin, cos and tan are exactly 0 at whole multiples of 180 degrees (cos at 90 plus those), where floating point leaves
// about 1e-16; onPi reports such an angle (to within that rounding only, so 89.9999999999° is a steep angle, not 90°) (not one near 0, where Math.sin and Math.tan are already exact). Nothing else is rounded to zero, so 1E-15 or 6.626E-34 stay what they are.
const onPi=(x,shift)=>{const k=x*scale/Math.PI-shift,m=Math.round(k);return (m!==0||shift!==0)&&Math.abs(k-m)<1e-14*Math.max(1,Math.abs(m))};
const funcs={sin:x=>onPi(x,0)?0:Math.sin(x*scale),cos:x=>onPi(x,.5)?0:Math.cos(x*scale),tan:x=>{if(onPi(x,.5))throw Error('DOMAIN');return onPi(x,0)?0:Math.tan(x*scale)},asin:x=>Math.asin(x)/scale,acos:x=>Math.acos(x)/scale,atan:x=>Math.atan(x)/scale,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,asinh:Math.asinh,acosh:Math.acosh,atanh:Math.atanh,sqrt:Math.sqrt,ln:Math.log,log:Math.log10,exp:Math.exp,abs:Math.abs};
function atom(){let t=tokens[i++],v;if(t===undefined)throw Error('SYNTAX');if(t==='-'||t==='+')return (t==='-'?-1:1)*expr(35);if(t==='('){v=expr(0);if(tokens[i]===')')i++;else if(i<tokens.length)throw Error('SYNTAX')}
else if(funcs[t]){if(tokens[i]==='('){i++;v=expr(0);if(tokens[i]===')')i++;else if(i<tokens.length)throw Error('SYNTAX')}else v=expr(35);v=funcs[t](v)}else if(t==='pi')v=Math.PI;else if(t==='Ans')v=ans;else if(/^[A-E]$/.test(t))v=vars[t]||0;else if(/^(\d|\.)/.test(t)){v=Number(t);if(tokens[i]==='_'){i++;let a=Number(tokens[i++]);if(!Number.isFinite(a))throw Error('SYNTAX');if(tokens[i]==='_'){i++;let b=Number(tokens[i++]);if(!b)throw Error('DIVIDE BY 0');v+=a/b}else{if(!a)throw Error('DIVIDE BY 0');v/=a}}}else throw Error('SYNTAX');return v}
function expr(min){let a=atom();while(i<tokens.length){let op=tokens[i];if(['!','%','°','r','g','²','⁻¹'].includes(op)){if(50<min)break;i++;a=op==='!'?factorial(a):op==='²'?a*a:op==='⁻¹'?Math.pow(a,-1):op==='%'?a/100:op==='°'?a*Math.PI/180/scale:op==='r'?a/scale:a*Math.PI/200/scale;continue}let precedence={'+':10,'-':10,'*':20,'/':20,nPr:30,nCr:30,'^':40,root:40}[op];let implicit=false;if(precedence===undefined&&op!==')'&&op!==','){if(op==='('||funcs[op]||op==='pi'||op==='Ans'||/^[A-E]$/.test(op)){precedence=20;op='*';implicit=true}else break}if(precedence===undefined||precedence<min)break;if(!implicit)i++;let b=expr(precedence+(op==='^'||op==='root'?0:1));if(op==='+')a=sum(a,b);else if(op==='-')a=sum(a,-b);else if(op==='*')a*=b;else if(op==='/'){if(b===0)throw Error('DIVIDE BY 0');a/=b}else if(op==='^')a=Math.pow(a,b);else if(op==='root'){if(!a)throw Error('DOMAIN');a=b<0&&Number.isInteger(a)&&a%2? -Math.pow(-b,1/a):Math.pow(b,1/a)}else a=choose(a,b,op==='nPr') }return a}
let result=expr(0);if(i!==tokens.length)throw Error('SYNTAX');if(!Number.isFinite(result))throw Error('DOMAIN / OVERFLOW');return result;
}
function fraction(value,mixed=true){if(!Number.isFinite(value))return String(value);let sign=value<0?'-':'';value=Math.abs(value);let bestN=Math.round(value),bestD=1,found=false;for(let d=1;d<=10000;d++){let n=Math.round(value*d);if(Math.abs(n/d-value)<=1e-10*value){bestN=n;bestD=d;found=true;break}}if(!found)return sign+String(+value.toPrecision(10));if(bestD===1)return sign+bestN;const whole=Math.floor(bestN/bestD),rem=bestN%bestD;return sign+(mixed&&whole?whole+' '+rem:bestN)+'/'+bestD}
// A number with d decimal places, as FIX shows it. A calculator works in decimals, so a 5 right after the last place rounds
// away from zero: 1.005 to 2 places is 1.01. toFixed alone sees the binary number just under 1.005 and gives 1.00. Only such
// ties change: a number that is within rounding error of 12 significant digits or fewer. Every other number is toFixed's own.
function fixed(n,d){const [m,x]=Math.abs(n).toExponential(13).split('e'),digits=m.replace(/\.?0+$/,''),places=(digits.split('.')[1]||'').length-Number(x);if(places!==d+1||!digits.endsWith('5')||digits.length>13)return n.toFixed(d);return (n<0?'-':'')+Number(digits.slice(0,-1)+'9e'+x).toFixed(d)}
// The × to put before a key's text, or nothing. 10^( and the variable E would join a number typed just before them: 5, 10^( would
// read 510^( and 3, E would read 3E (times ten to a power). The real calculator keeps them apart and multiplies.
function joiner(before,text){if(text==='10^(')return /[\d.)πA-E²¹!%°′″rgs]$/.test(before)&&!/(n[CP]r|[\d.]E)$/.test(before)?'×':'';return text==='E'&&/[\d.]$/.test(before)?'×':''}
var api={evaluate,fraction,fixed,joiner,factorial,choose};
if(typeof document!=="undefined") {var root=document.querySelector('[data-zsa-activity="scientific-calculator"]');if(root)root.addEventListener('zsa-calculator:request-engine',function(event){event.detail.receive(api);});}
if(typeof module==='object'&&module.exports)module.exports=api;
}());
