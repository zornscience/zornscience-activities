"use strict";
// A small stand-in page that runs the Scientific Calculator's own app.js and engine.js in node, so unit tests can press its keys.
// open() returns {press(...keys), answer, expression}. Key names are the labels on the keys. Layout is not here: that is e2e.
const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=function open(dir=path.join(__dirname,'../../scientific-calculator')){
 const byId={},keys={};
 function el(id){const e={id,dataset:{},children:[],style:{},hidden:false,textContent:'',value:'',attrs:{},
  classList:{s:new Set(),add(...a){a.forEach(x=>this.s.add(x))},remove(...a){a.forEach(x=>this.s.delete(x))},toggle(x,v){v?this.s.add(x):this.s.delete(x)}},
  append(...c){this.children.push(...c)},appendChild(c){this.children.push(c)},replaceChildren(...c){this.children=c},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},
  focus(){},close(){},showModal(){},scrollIntoView(){},closest(){return e},addEventListener(){},content:{cloneNode(){return el('clone')}}};return e}
 const get=id=>byId[id]||(byId[id]=el(id));
 const engineMod={exports:{}};
 vm.runInNewContext(fs.readFileSync(path.join(dir,'engine.js'),'utf8'),{module:engineMod,Math,Number,Error});
 const doc={getElementById:get,activeElement:null,body:Object.assign(el('body'),{dispatchEvent(ev){if(ev.type==='zsa-calculator:request-engine')ev.detail.receive(engineMod.exports)}}),
  createElement(t){const e=el();e.tag=t;if(t==='button')all.push(e);return e},querySelector(s){const m=/data-key="(.+?)"/.exec(s);return m?key(m[1]):get(s)},querySelectorAll(){return []},addEventListener(){}};
 const all=[];const key=k=>all.find(b=>b.dataset.key===k);
 vm.runInNewContext(fs.readFileSync(path.join(dir,'app.js'),'utf8'),{document:doc,CustomEvent:class{constructor(type,o){this.type=type;this.detail=o.detail}},matchMedia:()=>({matches:false}),setTimeout:()=>{},Math,Number,Error,String,Object,Array});
 return {press(...ks){ks.forEach(k=>key(k).onclick())},get answer(){return get('answer').textContent},get expression(){return get('expression').textContent.replace('▏','')}};
};
