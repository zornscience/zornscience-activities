// Independent real-number expression engine. No code evaluation.
(function () {
  "use strict";
function factorial(n){if(!Number.isInteger(n)||n<0||n>170)throw Error('DOMAIN');let v=1;for(let i=2;i<=n;i++)v*=i;return v}
// nPr and nCr: whole numbers up to 2^53 only. Every partial product is at most the result, so the loop stops at the
// first one past the largest number the calculator shows: 1E10 nCr 5E9 says OVERFLOW at once instead of running
// billions of steps (any count above about 1,100 overflows).
function choose(n,r,perm=false){if(!Number.isSafeInteger(n)||!Number.isSafeInteger(r)||r<0||n<r)throw Error('DOMAIN');let v=1;for(let i=0,k=perm?r:Math.min(r,n-r);i<k;i++){v*=(n-i)/(perm?1:i+1);if(!Number.isFinite(v))throw Error('DOMAIN / OVERFLOW')}return v}
function evaluate(source,{mode='DEG',ans=0,vars={}}={}){
source=source.replace(/(\d+(?:\.\d+)?)°(?:(\d+(?:\.\d+)?)′)?(?:(\d+(?:\.\d+)?)″)?/g,(_,d,m,sec)=>'('+ (+d+(+m||0)/60+(+sec||0)/3600)+')°');
const normalized=source.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/√/g,'sqrt').replace(/π/g,'pi').replace(/ᵀ/g,'');
let tokens=[],at=0;const pattern=/\s*(\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?|asinh|acosh|atanh|asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|log|ln|exp|abs|root|nPr|nCr|Ans|pi|[A-E]|⁻¹|[+\-*/^!%(),°rg²]|_)/gy;
while(at<normalized.length){pattern.lastIndex=at;let m=pattern.exec(normalized);if(!m)throw Error('SYNTAX');tokens.push(m[1]);at=pattern.lastIndex}let i=0;
const scale=mode==='DEG'?Math.PI/180:mode==='GRAD'?Math.PI/200:1;
// A sum or difference that cancels to within floating-point error of its terms is 0: 0.1+0.2-0.3 leaves 5.6e-17.
const sum=(a,b)=>{const r=a+b;return Math.abs(r)<=4e-16*Math.max(Math.abs(a),Math.abs(b))?0:r};
// sin, cos and tan are exactly 0 at whole multiples of 180 degrees (cos at 90 plus those), where floating point leaves
// about 1e-16; onPi reports such an angle (not one near 0, where Math.sin and Math.tan are already exact). Nothing else is rounded to zero, so 1E-15 or 6.626E-34 stay what they are.
const onPi=(x,shift)=>{const k=x*scale/Math.PI-shift,m=Math.round(k);return (m!==0||shift!==0)&&Math.abs(k-m)<1e-12*Math.max(1,Math.abs(m))};
const funcs={sin:x=>onPi(x,0)?0:Math.sin(x*scale),cos:x=>onPi(x,.5)?0:Math.cos(x*scale),tan:x=>{if(onPi(x,.5))throw Error('DOMAIN');return onPi(x,0)?0:Math.tan(x*scale)},asin:x=>Math.asin(x)/scale,acos:x=>Math.acos(x)/scale,atan:x=>Math.atan(x)/scale,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,asinh:Math.asinh,acosh:Math.acosh,atanh:Math.atanh,sqrt:Math.sqrt,ln:Math.log,log:Math.log10,exp:Math.exp,abs:Math.abs};
function atom(){let t=tokens[i++],v;if(t===undefined)throw Error('SYNTAX');if(t==='-'||t==='+')return (t==='-'?-1:1)*expr(35);if(t==='('){v=expr(0);if(tokens[i]===')')i++;else if(i<tokens.length)throw Error('SYNTAX')}
else if(funcs[t]){if(tokens[i]==='('){i++;v=expr(0);if(tokens[i]===')')i++;else if(i<tokens.length)throw Error('SYNTAX')}else v=expr(35);v=funcs[t](v)}else if(t==='pi')v=Math.PI;else if(t==='Ans')v=ans;else if(/^[A-E]$/.test(t))v=vars[t]||0;else if(/^(\d|\.)/.test(t)){v=Number(t);if(tokens[i]==='_'){i++;let a=Number(tokens[i++]);if(!Number.isFinite(a))throw Error('SYNTAX');if(tokens[i]==='_'){i++;let b=Number(tokens[i++]);if(!b)throw Error('DIVIDE BY 0');v+=a/b}else{if(!a)throw Error('DIVIDE BY 0');v/=a}}}else throw Error('SYNTAX');return v}
// Postfix keys (x², x⁻¹, !, %, °, r, g) apply in the order pressed, to everything before them that binds tighter
// (a number, parentheses, a function call or an earlier postfix): 3²! is (3²)! = 362,880, 2²^3 is 64, and -3² is -9.
function expr(min){let a=atom();while(i<tokens.length){let op=tokens[i];if(['!','%','°','r','g','²','⁻¹'].includes(op)){if(50<min)break;i++;if(op==='⁻¹'&&a===0)throw Error('DIVIDE BY 0');a=op==='²'?a*a:op==='⁻¹'?1/a:op==='!'?factorial(a):op==='%'?a/100:op==='°'?a*Math.PI/180/scale:op==='r'?a/scale:a*Math.PI/200/scale;continue}let precedence={'+':10,'-':10,'*':20,'/':20,nPr:30,nCr:30,'^':40,root:40}[op];let implicit=false;if(precedence===undefined&&op!==')'&&op!==','){if(op==='('||funcs[op]||op==='pi'||op==='Ans'||/^[A-E]$/.test(op)){precedence=20;op='*';implicit=true}else break}if(precedence===undefined||precedence<min)break;if(!implicit)i++;let b=expr(precedence+(op==='^'||op==='root'?0:1));if(op==='+')a=sum(a,b);else if(op==='-')a=sum(a,-b);else if(op==='*')a*=b;else if(op==='/'){if(b===0)throw Error('DIVIDE BY 0');a/=b}else if(op==='^')a=Math.pow(a,b);else if(op==='root'){if(!a)throw Error('DOMAIN');a=b<0&&Number.isInteger(a)&&a%2? -Math.pow(-b,1/a):Math.pow(b,1/a)}else a=choose(a,b,op==='nPr') }return a}
let result=expr(0);if(i!==tokens.length)throw Error('SYNTAX');if(!Number.isFinite(result))throw Error('DOMAIN / OVERFLOW');return result;
}
function fraction(value,mixed=true){if(!Number.isFinite(value))return String(value);let sign=value<0?'-':'';value=Math.abs(value);let bestN=Math.round(value),bestD=1,found=false;for(let d=1;d<=10000;d++){let n=Math.round(value*d);if(Math.abs(n/d-value)<=1e-10*value){bestN=n;bestD=d;found=true;break}}if(!found)return sign+String(+value.toPrecision(10));if(bestD===1)return sign+bestN;const whole=Math.floor(bestN/bestD),rem=bestN%bestD;return sign+(mixed&&whole?whole+' '+rem:bestN)+'/'+bestD}
var api={evaluate,fraction,factorial,choose};
if(typeof document!=="undefined") {var root=document.querySelector('[data-zsa-activity="scientific-calculator"]');if(root)root.addEventListener('zsa-calculator:request-engine',function(event){event.detail.receive(api);});}
if(typeof module==='object'&&module.exports)module.exports=api;
}());
