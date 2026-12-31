(function(){
 var d=new URLSearchParams(location.search).get("demo"); if(!d) return;
 var v=document.querySelector("#zsa-pm-view"), size=/color|copper|drink|marker/.test(d)?/marker/.test(d)?[1400,1050]:[1400,850]:[1200,904];
 function tap(x,y){var r=v.getBoundingClientRect(),k=Math.min(v.clientWidth/size[0],v.clientHeight/size[1]),X=r.left+(v.clientWidth-size[0]*k)/2+x*k,Y=r.top+(v.clientHeight-size[1]*k)/2+y*k;
  ["pointerdown","pointerup"].forEach(function(t){v.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,pointerType:"mouse",clientX:X,clientY:Y,button:0}));});}
 function next(){document.querySelector("#zsa-pm-another").click();}
 function go(){
  if(d==="strips"){next();[[463,701],[457,431],[457,481]].forEach(function(p){tap(p[0],p[1]);});next();[[832,692],[832,363],[827,445],[832,633]].forEach(function(p){tap(p[0],p[1]);});}
  if(d==="copper"||d==="drink"){if(d==="drink")document.querySelector("#zsa-pm-photo-drink").click();}
  setTimeout(function(){
   if(d==="copper"||d==="drink")[525,708,891,1074,1257].forEach(function(x){tap(x,482);});
   if(d==="marker"){document.querySelector("#zsa-pm-photo-marker").click();setTimeout(function(){[[575,905],[776,203]].concat([.83,.56,.37,.14].map(function(r){return[575+201.2*r,905-701.7*r];})).forEach(function(p){tap(p[0],p[1]);});},900);}
   if(new URLSearchParams(location.search).get("answers"))setTimeout(function(){document.querySelector("#zsa-pm-answers").click();},1500);
   window.scrollTo(0,0);
  },700);
 }
 setTimeout(go,1200);
}());
