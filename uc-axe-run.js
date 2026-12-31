(async()=>{
const f=document.getElementById("f"),o=document.getElementById("o"),out=t=>{const l=document.createElement("li");l.textContent=t;o.append(l);};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const widths=(new URLSearchParams(location.search).get("w")||"320,390,768,1366").split(",").map(Number),lang=new URLSearchParams(location.search).get("lang")||"en";
for(const w of widths){f.style.width=w+"px";f.style.height="780px";
 await new Promise(r=>{f.onload=r;f.src="uncertainty-calculator/index.html?lang="+lang;});await wait(300);
 const d=f.contentDocument,win=f.contentWindow,$=n=>d.getElementById("zsa-unc-"+n);
 await new Promise((r,j)=>{const s=d.createElement("script");s.src="../uc-axe-min.js";s.onload=r;s.onerror=()=>j(Error("axe"));d.head.append(s);});
 const check=async st=>{
  const e=d.documentElement,main=d.querySelector("main");
  const side=e.scrollWidth-e.clientWidth;if(side>0)out(w+" "+st+": sideways "+side);
  const small=[...main.querySelectorAll("button,select,input,summary,[role=slider]")].filter(n=>n.getClientRects().length&&win.getComputedStyle(n).visibility!=="hidden").map(n=>[n.id||n.getAttribute("aria-label")||n.textContent,n.getBoundingClientRect()]).filter(([,r])=>r.height<43.5||r.width<43.5).map(([n,r])=>n+" "+Math.round(r.width)+"x"+Math.round(r.height));
  if(small.length)out(w+" "+st+": small "+small.join("; "));
  const cut=[...main.querySelectorAll("button,label,h2,h3,.zsa-unc-answer,.zsa-unc-work,.zsa-unc-card")].filter(n=>n.getClientRects().length&&!n.closest(".zsa-unc-labs")&&n.getBoundingClientRect().right>e.clientWidth+1).map(n=>n.textContent.slice(0,40));
  if(st==="density"){f.style.height=w===405?"664px":"780px";await wait(80);win.scrollTo(0,0);const z=(await win.axe.run(d,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"]}})).violations.map(v=>v.id+": "+v.nodes.map(n=>n.target.join(" ")).join(", "));out(w+" top of page: "+(z.length?"AXE "+z.join(" | "):"ok"));f.style.height="780px";await wait(80);}
  if(cut.length)out(w+" "+st+": cut "+cut.join("; "));
  if(!d.querySelector("dialog[open]"))$("stage").scrollIntoView();
  const v=(await win.axe.run(d,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"]}})).violations.map(v=>v.id+": "+v.nodes.map(n=>n.target.join(" ")+" "+(n.any[0]||n.all[0]||n.none[0]||{}).message).join(", "));
  out(w+" "+st+": "+(v.length?"AXE "+v.join(" | "):"ok"));
 };
 const fill=(n,x)=>{n.value=x;n.dispatchEvent(new win.Event("input",{bubbles:true}));n.dispatchEvent(new win.Event("change",{bubbles:true}));};
 for(const lab of ["density","yield","gravity","heat","own"]){$("lab-"+lab).click();await wait(60);await check(lab);}
 fill($("formula"),"A+");await check("formula error");
 $("lab-density").click();[...d.querySelectorAll(".zsa-unc-find")].pop().click();await wait(100);await check("Find my");
 $("tools-close").click();fill($("V-value"),"1,6");await check("reading error");
}
document.getElementById("done").textContent="finished";
})().catch(e=>{document.getElementById("done").textContent="failed "+e.message;});
