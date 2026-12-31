// Scratch preview, never merged. ?f=width:scenario:scroll:lang,...&h=890
(function(){
var q=new URLSearchParams(location.search),root=document.querySelector("main"),KEY="zsa-test-study-planner";
function ask(n){var v;root.dispatchEvent(new CustomEvent(n,{detail:{receive:function(x){v=x;}}}));return v;}
var M=ask("zsa:request-model"),D=ask("zsa:request-data"),now=M.today(new Date());
function course(id){return D.courses.find(function(c){return c.id===id;});}
function plan(cid,units,test,week,start,shaky){var c=course(cid),t=[];c.units.forEach(function(u){if(units==="all"||units.indexOf(u.n)>=0||units.indexOf(+u.n)>=0)u.lessons.forEach(function(l){t.push({id:l[0],shaky:(shaky||[]).indexOf(t.length)>=0});});});return {course:cid,topics:t,start:start,test:test,week:week||[45,30,30,30,30,0,45],dates:{},log:[]};}
function info(p){var on={},o=[];p.topics.forEach(function(x){on[x.id]=1;});course(p.course).units.forEach(function(u){var ids=u.lessons.map(function(l){return l[0];}).filter(function(i){return on[i];});if(ids.length)o.push({id:u.id,topics:ids,kinds:ids.length*2>=u.lessons.length?[u.guide&&"g",u.practice&&"a",u.frq&&"f"].filter(Boolean):[]});});return o;}
function live(p,from,to,skip,miss){var n=0;for(var d=from;d<=to;d++){if(skip.indexOf(d-now)>=0)continue;var b=M.build(p,info(p),d),day=b.days.find(function(x){return x.day===d;});(day?day.items:[]).forEach(function(i){n++;p.log.push({d:d,k:i.kind,id:i.id,ok:n%(miss||7)!==0,m:i.minutes});});}return p;}
function put(ps,opened){localStorage.setItem(KEY,JSON.stringify({v:1,active:"p0",plans:ps.map(function(p,i){return {id:"p"+i,plan:p,opened:opened===undefined?now:opened};})}));}
var S={
 setup:function(){localStorage.removeItem(KEY);},
 plan:function(){put([plan("chem",[1,2],now+21,null,now,[2,5])]);},
 mid:function(){var p=plan("chem",[1,2],now+11,null,now-10,[2,5]);live(p,now-10,now-1,[-2,-1]);put([p,plan("phys",[3],now+18,null,now)],now-2);},
 half:function(){var p=plan("chem",[1,2],now+11,null,now-10,[2,5]);live(p,now-10,now-1,[]);var d=M.build(p,info(p),now).days.find(function(x){return x.day===now;});if(d&&d.items[0])p.log.push({d:now,k:d.items[0].kind,id:d.items[0].id,ok:true,m:d.items[0].minutes});put([p]);},
 done:function(){var p=plan("chem",[1],now+6,null,now-6,[2]);live(p,now-6,now,[]);put([p]);},
 tomorrow:function(){put([plan("cbio",[8],now+1,[45,45,45,45,45,45,45],now)]);},
 tight:function(){put([plan("apchem","all",now+14,[15,15,15,15,15,15,15],now)]);},
 long:function(){put([plan("apchem","all",M.fromIso("2027-05-06"),null,now)]);},
 testday:function(){var p=plan("bio",[4],now,null,now-6);live(p,now-6,now-1,[]);put([p]);}
};
var specs=(q.get("f")||"390:setup:0").split(","),h=q.get("h")||"890",out=document.getElementById("out"),lines=[];
function say(s){lines.push(s);out.hidden=false;out.textContent=lines.join("\n");}
function measure(name,doc,win){
 var w=doc.documentElement.scrollWidth,cw=doc.documentElement.clientWidth,small=[],wide=[];
 doc.querySelectorAll("main button,main a[href],main input,main summary,main [role=slider],main select").forEach(function(e){if(e.closest("[data-zsa-about],footer,header,dialog"))return;var r=e.getBoundingClientRect();if(!r.width)return;var box=e.type==="checkbox"&&e.closest("label")?e.closest("label").getBoundingClientRect():r;if(box.height<43.5||box.width<(e.classList.contains("zsa-tsp-cell")||e.getAttribute("role")==="slider"?24:43.5))small.push((e.className||e.tagName)+" "+Math.round(box.width)+"x"+Math.round(box.height));});
 doc.querySelectorAll("main *").forEach(function(e){if(e.closest("dialog,svg,.zsa-sr-only,[data-zsa-chrome]"))return;if(e.scrollWidth>e.clientWidth+1&&e.clientWidth&&win.getComputedStyle(e).display!=="inline"&&!e.closest(".zsa-tsp-stage")===true)wide.push(e.className+" "+e.scrollWidth+">"+e.clientWidth);});
 say(name+": page "+w+"/"+cw+(w>cw?" SIDEWAYS":" ok")+"; small targets: "+(small.slice(0,8).join(" | ")||"none")+"; clipped: "+(wide.slice(0,6).join(" | ")||"none"));
}
function next(i){
 if(i>=specs.length)return;
 var s=specs[i].split(":"),f=document.createElement("iframe");
 S[s[1]]();
 f.style.width=s[0]+"px";f.style.height=h+"px";f.src="test-study-planner/index.html"+(s[3]==="es"?"?lang=es":"");
 f.onload=function(){var win=f.contentWindow,doc=f.contentDocument;win.addEventListener("error",function(e){say("ERROR "+e.message);});
  (q.getAll("c")[i]||"").split("|").filter(Boolean).forEach(function(sel){var e=doc.querySelector(sel);if(e)e.click();else say("no "+sel);});
  setTimeout(function(){win.scrollTo(0,+s[2]||0);if(q.get("m"))measure(s.join(":"),doc,win);next(i+1);},250);};
 document.getElementById("row").appendChild(f);
}
setTimeout(function(){next(0);},+q.get("wait")||1500);
}());
