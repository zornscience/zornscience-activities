(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="virtual-lab-graphing"]');
  if (!root) return;
  var model;
  root.dispatchEvent(new CustomEvent("zsa-vlg:request-model", {detail:{receive:function (api) {model = api;}}}));
  if (!model) return;
  // Words come from data.js through the shared language module. Every sentence is one full template, so Spanish keeps
  // its own word order. Templates whose count is filled as {one} read the same as {count} in English; they let
  // Spanish use the singular for one point without changing the English text.
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) {i18n = api;}}}));
  var spanish = !!i18n && i18n.lang === "es";
  function say(text, values) {
    values = values || {};
    if (i18n) return i18n.text(text, values);
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k] === undefined ? m : values[k]; });
  }
  function counted(many, one, count) {return count === 1 ? say(one, {one:count}) : say(many, {count:count});}
  function el(id) {return document.getElementById("zsa-vlg-" + id);}
  var tbody = el("rows"), points = [], result = null, drawnWidth = 0, timer;
  var fields = ["title", "xname", "xunit", "yname", "yunit"];
  var examples = {
    water:{title:"Temperature of water over time",xname:"Time",xunit:"min",yname:"Temperature",yunit:"°C",rows:[[0,20],[1,35],[2,50],[3,65],[4,80],[5,95]]},
    candle:{title:"Candle height over time",xname:"Time",xunit:"h",yname:"Candle height",yunit:"cm",rows:[[0,20],[1,17.5],[2,15],[3,12.5],[4,10],[6,5],[8,0]]},
    gas:{title:"Hydrogen gas produced over time",xname:"Time",xunit:"s",yname:"Gas volume",yunit:"mL",rows:[[0,0],[20,30],[40,45],[60,53],[100,59],[140,60],[180,60]]}
  };
  Object.keys(examples).forEach(function (key) {["title","xname","yname"].forEach(function (f) {examples[key][f] = say(examples[key][f]);});});
  function speak(text) {el("live").textContent = text;}
  function value(name) {return el(name).value.trim();}
  function label(axis) {var name = value(axis+"name") || axis; var unit = value(axis+"unit"); return name + (unit ? " ("+unit+")" : "");}
  function rows() {return Array.from(tbody.rows).map(function (tr) {return Array.from(tr.querySelectorAll("input")).map(function (input) {return input.value;});});}
  function renumber() {
    Array.from(tbody.rows).forEach(function (tr, i) {
      tr.cells[0].textContent = i+1;
      tr.querySelectorAll("input").forEach(function (input, j) {input.setAttribute("aria-label", say(j ? "y value, row {row}" : "x value, row {row}", {row:i+1}));});
      tr.querySelector("button").setAttribute("aria-label", say("Remove row {row}", {row:i+1}));
    });
    el("add").disabled = tbody.rows.length >= model.limit;
  }
  // One row of the table, not yet in it: numbering and the labels that name its fields come from renumber().
  function buildRow(pair) {
    var tr = document.createElement("tr");
    for (var i = 0; i < 4; i++) tr.appendChild(document.createElement("td"));
    [0,1].forEach(function (j) {
      var input = document.createElement("input"); input.type = "text"; input.inputMode = "decimal"; input.maxLength = 40;
      input.value = pair ? String(pair[j]) : ""; input.setAttribute("aria-describedby", "zsa-vlg-number-help zsa-vlg-data-error");
      input.addEventListener("input", update); tr.cells[j+1].appendChild(input);
    });
    var remove = document.createElement("button"); remove.type = "button"; remove.className = "zsa-vlg-remove"; remove.textContent = "×";
    remove.addEventListener("click", function () {
      var index = tr.sectionRowIndex; tr.remove(); if (!tbody.rows.length) addRow(); renumber(); update();
      tbody.rows[Math.min(index,tbody.rows.length-1)].querySelector("input").focus();
    });
    tr.cells[3].appendChild(remove);
    return tr;
  }
  function addRow(pair) {
    if (tbody.rows.length >= model.limit) return;
    tbody.appendChild(buildRow(pair)); renumber();
  }
  // All the rows at once: built away from the page, attached in one step and numbered once. Numbering each row as it
  // was added renumbered every row before it, so a 500-point import took seconds with the page blocked.
  function replaceRows(data) {
    var fragment = document.createDocumentFragment();
    data.slice(0, model.limit).forEach(function (pair) {fragment.appendChild(buildRow(pair));});
    if (!data.length) for (var i=0;i<5;i++) fragment.appendChild(buildRow());
    tbody.replaceChildren(fragment); renumber();
  }
  function hasData() {return rows().some(function (r) {return r.some(function (s) {return s.trim();});});}
  function replaceOK() {return !hasData() || window.confirm(say("Replace the current data table? Download CSV first if you want to keep it."));}
  function node(tag, attrs, text) {
    var n = document.createElementNS("http://www.w3.org/2000/svg",tag);
    Object.keys(attrs || {}).forEach(function (key) {n.setAttribute(key,attrs[key]);});
    if (text !== undefined) n.textContent = text;
    return n;
  }
  // Phones get their own drawing at the size it is shown, so 13 px numbers are 13 px on the screen. Downloads and
  // print keep the 800 x 560 drawing below.
  function smallShape(xa, ya, fitShown) {
    var w = Math.max(260, el("chart").clientWidth || 300), sideways = innerWidth > 600, wide = w >= 400;
    function longest(axis) {return Math.max.apply(null,axis.ticks.map(function (n) {return model.tickFormat(n,axis.step).length*7.3;}));}
    var yWide = Math.min(longest(ya), w*.3), xWide = Math.min(longest(xa), w*.4);
    var shape = {w:w, h:sideways ? 240 : Math.min(Math.round(w*.9), 360), left:Math.round(34+yWide), top:fitShown&&!wide ? 52 : 30, wide:wide, yWide:yWide, xWide:xWide};
    shape.reminder = points.length>0 && (!value("xname") || !value("yname"));
    shape.width = w-shape.left-Math.max(14,Math.round(xWide/2)+4);
    shape.height = shape.h-shape.top-(shape.reminder&&!wide ? 78 : 62);
    // Every line stays; when the numbers are long, only every second or third line is numbered, counted from zero.
    shape.every = Math.min(xa.ticks.length-1, Math.max(1, Math.ceil((xWide+8)/(shape.width/(xa.ticks.length-1)))));
    shape.from = Math.max(0, xa.ticks.indexOf(0));
    return shape;
  }
  function build(small) {
    var title = value("title") || say("Your lab data"), xLabel = label("x"), yLabel = label("y");
    var xa = model.axis(points.map(function (p) {return p.x;}),el("zero").checked);
    var ya = model.axis(points.map(function (p) {return p.y;}),el("zero").checked);
    var fitShown = result&&!result.error&&el("fit").checked, one = points.length === 1;
    var shape = small ? smallShape(xa,ya,fitShown) : {w:800, h:560, left:110, top:82, width:610, height:362};
    var left = shape.left, top = shape.top, width = shape.width, height = shape.height, fitted = [];
    function px(x) {return left + (x-xa.min)/(xa.max-xa.min)*width;}
    function py(y) {return top + height - (y-ya.min)/(ya.max-ya.min)*height;}
    var svg = node("svg",{viewBox:"0 0 "+shape.w+" "+shape.h,width:shape.w,height:shape.h,role:"img","aria-labelledby":"zsa-vlg-svg-title zsa-vlg-svg-desc"});
    svg.appendChild(node("title",{id:"zsa-vlg-svg-title"},title));
    var described = {y:yLabel, x:xLabel, count:points.length, one:points.length, equation:result&&!result.error ? equation() : "", r2:result&&!result.error&&result.r2!==null ? model.format(result.r2) : ""};
    svg.appendChild(node("desc",{id:"zsa-vlg-svg-desc"},say(!fitShown ?
      (one ? "Scatter plot of {y} versus {x}. {one} data points. No fitted line shown. The measurements are available in the data table." : "Scatter plot of {y} versus {x}. {count} data points. No fitted line shown. The measurements are available in the data table.") :
      result.r2===null ? "Scatter plot of {y} versus {x}. {count} data points. Linear best fit: {equation}. R squared undefined for constant y. The measurements are available in the data table." :
        "Scatter plot of {y} versus {x}. {count} data points. Linear best fit: {equation}. R squared {r2}. The measurements are available in the data table.", described)));
    svg.appendChild(node("rect",{width:shape.w,height:shape.h,fill:"white"}));
    function text(x,y,content,attrs) {var t=node("text",Object.assign({x:x,y:y,fill:"#334155","font-family":"Arial, sans-serif","font-size":14},attrs||{}),content);svg.appendChild(t);return t;}
    function line(x1,y1,x2,y2,attrs) {svg.appendChild(node("line",Object.assign({x1:x1,y1:y1,x2:x2,y2:y2,stroke:"#e1e8f2","stroke-width":1},attrs||{})));}
    // Text on the phone drawing keeps its natural width unless it would run past the room it has.
    function fit(x,y,content,room,attrs) {var t=text(x,y,content,Object.assign({"font-size":13},attrs||{}));fitted.push([t,room]);return t;}
    function wrap(x,y,content,size,attrs) {
      var t=text(x,y,"",Object.assign({"text-anchor":"middle","font-size":size},attrs||{})),lines=[""];
      content.split(" ").forEach(function (word) {var last=lines.length-1;if (lines[last]&&(lines[last]+word).length*size*.54>width-8) lines.push(word+" ");else lines[last]+=word+" ";});
      lines.forEach(function (words,i) {t.appendChild(node("tspan",{x:x,dy:i?size*1.35:0},words));});
      return y+lines.length*size*1.35;
    }
    var heading=text(shape.w/2,34,title,{"text-anchor":"middle","font-size":20,"font-weight":600,fill:"#0b2a5b"});
    heading.setAttribute("textLength", Math.min(title.length*10,690));heading.setAttribute("lengthAdjust","spacingAndGlyphs");
    xa.ticks.forEach(function (x,i) {
      line(px(x),top,px(x),top+height);
      if (!small) text(px(x),top+height+25,model.tickFormat(x,xa.step),{"text-anchor":"middle","font-size":13});
      else if ((i-shape.from)%shape.every===0) fit(px(x),top+height+20,model.tickFormat(x,xa.step),shape.xWide,{"text-anchor":"middle"});
    });
    ya.ticks.forEach(function (y) {
      line(left,py(y),left+width,py(y));
      if (!small) text(left-12,py(y)+5,model.tickFormat(y,ya.step),{"text-anchor":"end","font-size":13});
      else fit(left-6,py(y)+4.5,model.tickFormat(y,ya.step),shape.yWide,{"text-anchor":"end"});
    });
    line(left,top,left,top+height,{stroke:"#53657e","stroke-width":1.5});
    line(left,top+height,left+width,top+height,{stroke:"#53657e","stroke-width":1.5});
    if (xa.min<0&&xa.max>0) line(px(0),top,px(0),top+height,{stroke:"#9baac0"});
    if (ya.min<0&&ya.max>0) line(left,py(0),left+width,py(0),{stroke:"#9baac0"});
    var defs=node("defs"),clip=node("clipPath",{id:"zsa-vlg-plotclip"});clip.appendChild(node("rect",{x:left,y:top,width:width,height:height}));defs.appendChild(clip);svg.appendChild(defs);
    var plot=node("g",{"clip-path":"url(#zsa-vlg-plotclip)"});svg.appendChild(plot);
    if (result && !result.error && el("fit").checked) {
      var xMin=Math.min.apply(null,points.map(function(p){return p.x;})),xMax=Math.max.apply(null,points.map(function(p){return p.x;}));
      plot.appendChild(node("line",{x1:px(xMin),y1:py(result.predict(xMin)),x2:px(xMax),y2:py(result.predict(xMax)),stroke:"#bf5b16","stroke-width":2.5,"stroke-dasharray":"8 5"}));
    }
    points.forEach(function (p) {var circle=node("circle",{cx:px(p.x),cy:py(p.y),r:4.5,fill:"#1d4ed8",stroke:"white","stroke-width":1.5});circle.appendChild(node("title",{},say("Row {row}: {x} = {xValue}, {y} = {yValue}",{row:p.row,x:xLabel,xValue:p.x,y:yLabel,yValue:p.y})));plot.appendChild(circle);});
    if (!small) {
      text(415,503,xLabel,{"text-anchor":"middle","font-size":16,fill:"#0b2a5b",textLength:Math.min(xLabel.length*8,610),lengthAdjust:"spacingAndGlyphs"});
      text(28,265,yLabel,{"text-anchor":"middle","font-size":16,fill:"#0b2a5b",transform:"rotate(-90 28 265)",textLength:Math.min(yLabel.length*8,362),lengthAdjust:"spacingAndGlyphs"});
      svg.appendChild(node("circle",{cx:110,cy:62,r:4,fill:"#1d4ed8"}));text(122,67,say("Measurements"),{"font-size":12});
      if (result&&!result.error&&el("fit").checked) {line(245,62,270,62,{stroke:"#bf5b16","stroke-width":2,"stroke-dasharray":"6 4"});text(279,67,equation()+"; R² = "+(result.r2===null?say("undefined"):model.format(result.r2)),{"font-size":12});}
      if (!points.length) {text(415,235,say("Start with your measurements"),{"text-anchor":"middle","font-size":21,fill:"#0b2a5b"});text(415,267,say("Enter x and y pairs, or load a lesson example."),{"text-anchor":"middle","font-size":14});}
      text(110,540,counted("ZornScience · {count} points","ZornScience · {one} points",points.length),{"font-size":11,fill:"#526178"});
      if (points.length && (!value("xname") || !value("yname"))) text(720,540,say("Remember to name both axes"),{"text-anchor":"end","font-size":11,fill:"#526178"});
    } else {
      var navy={"text-anchor":"middle","font-size":14,fill:"#0b2a5b"},middle=top+height/2,below=top+height+40;
      fit(left+width/2,below,xLabel,Math.min(width+20,2*(shape.w-left-width/2)-8),navy);
      fit(15,middle,yLabel,height+(shape.top-6),Object.assign({transform:"rotate(-90 15 "+middle+")"},navy));
      var key=shape.wide ? left : 12;
      svg.appendChild(node("circle",{cx:key+11,cy:14,r:4,fill:"#1d4ed8"}));fit(key+28,18.5,say("Measurements"),120);
      if (fitShown) {
        var at=shape.wide ? key+140 : key, row=shape.wide ? 14 : 33;
        line(at,row,at+22,row,{stroke:"#bf5b16","stroke-width":2,"stroke-dasharray":"6 4"});
        fit(at+28,row+4.5,equation()+"; R² = "+(result.r2===null?say("undefined"):model.format(result.r2)),shape.w-at-34);
      }
      if (!points.length) wrap(left+width/2,wrap(left+width/2,top+height*.32,say("Start with your measurements"),16,{fill:"#0b2a5b"})+4,say("Enter x and y pairs, or load a lesson example."),13);
      fit(12,shape.h-7,counted("ZornScience · {count} points","ZornScience · {one} points",points.length),shape.w-24,{"font-size":12,fill:"#526178"});
      if (shape.reminder) fit(shape.wide ? shape.w-12 : 12,shape.wide ? shape.h-7 : shape.h-23,say("Remember to name both axes"),shape.w-24,{"text-anchor":shape.wide ? "end" : "start","font-size":12,fill:"#526178"});
    }
    return {svg:svg, fitted:fitted, title:title};
  }
  function draw() {
    var made = build(phone.matches);
    drawnWidth = el("chart").clientWidth;
    // The phone title wraps outside the plot. Keep the original SVG for exports.
    el("chart").setAttribute("data-zsa-title", made.title);
    el("chart").replaceChildren(made.svg);
    made.fitted.forEach(function (pair) {if (pair[0].getComputedTextLength()>pair[1]) {pair[0].setAttribute("textLength",pair[1]);pair[0].setAttribute("lengthAdjust","spacingAndGlyphs");}});
  }
  function equation() {return "y = "+model.format(result.slope)+"x "+(result.intercept<0?"− ":"+ ")+model.format(Math.abs(result.intercept));}
  function predict() {
    var output=el("prediction"),x=model.number(value("predict-x")); output.textContent="";
    if (!value("predict-x")||!result||result.error||!el("fit").checked) return;
    if (x===null) {output.textContent=say("Enter a valid number for x.");return;}
    var y=result.predict(x);
    if (!Number.isFinite(y)) {output.textContent=say("This prediction is outside the supported numeric range.");return;}
    var min=Math.min.apply(null,points.map(function(p){return p.x;})),max=Math.max.apply(null,points.map(function(p){return p.x;}));
    output.textContent=say(x<min||x>max?"{y} ≈ {yValue} at {x} = {xValue}. Extrapolation: outside your measured range; use caution.":"{y} ≈ {yValue} at {x} = {xValue}. Estimate from the fitted line, not an exact measurement.",{y:label("y"),yValue:model.format(y),x:label("x"),xValue:model.format(x)});
  }
  function update() {
    var data=model.pairs(rows()); points=data.points; result=model.fit(points);
    el("pointcount").textContent=points.length===1?say("{count} point",{count:1}):say("{count} points",{count:points.length});
    el("xheading").textContent=label("x");el("yheading").textContent=label("y");
    Array.from(tbody.rows).forEach(function(tr,i){tr.querySelectorAll("input").forEach(function(input,j){input.setAttribute("aria-invalid",data.cells.some(function(c){return c.row===i+1&&c.column===(j?"y":"x");})?"true":"false");});});
    // Only the cells at fault are named ("row 1, x value"), with what a good entry looks like.
    el("data-error").textContent=data.cells.length?say("Not plotted: {cells}. Enter a number, with a decimal point as in 1.5 (not 1,5).",{cells:data.cells.map(function(c){return say("row {row}, {column} value",{row:c.row,column:c.column});}).join("; ")}):"";
    ["png","svg","csv","print"].forEach(function(id){el(id).disabled=!points.length;});
    var show=el("fit").checked&&!result.error;el("stats").hidden=!show;
    el("fit-message").textContent=!el("fit").checked?say("Best-fit line is off. The scatter plot shows your measurements only."):result.error||say("Least-squares linear regression, calculated from all complete data pairs.");
    if (show) {
      var yu=value("yunit"),xu=value("xunit"),units=yu&&xu?yu+" / "+xu:say("y-units / x-unit");
      el("equation").textContent=equation();el("slope").textContent=model.format(result.slope)+" "+units;
      el("intercept").textContent=model.format(result.intercept)+(yu?" "+yu:"");
      el("r2").textContent=result.r2===null?say("Undefined (constant y)"):model.format(result.r2);
      el("trend").textContent=say(result.slope>0?"As {x} increases, the fitted line for {y} increases. Slope tells you the change in y per unit of x.":result.slope<0?"As {x} increases, the fitted line for {y} decreases. Slope tells you the change in y per unit of x.":"As {x} increases, the fitted line for {y} stays constant. Slope tells you the change in y per unit of x.",{x:value("xname")||"x",y:value("yname")||"y"});
    }
    var NOTES = data.errors.length ?
      (show ? ["{count} measurements plotted. Incomplete or invalid rows are excluded. Dashed line: linear best fit over your measured x range.", "{one} measurements plotted. Incomplete or invalid rows are excluded. Dashed line: linear best fit over your measured x range."] :
        ["{count} measurements plotted. Incomplete or invalid rows are excluded. Blue points: your measurements.", "{one} measurements plotted. Incomplete or invalid rows are excluded. Blue points: your measurements."]) :
      (show ? ["{count} measurements plotted. Dashed line: linear best fit over your measured x range.", "{one} measurements plotted. Dashed line: linear best fit over your measured x range."] :
        ["{count} measurements plotted. Blue points: your measurements.", "{one} measurements plotted. Blue points: your measurements."]);
    el("chartnote").textContent=points.length ? counted(NOTES[0],NOTES[1],points.length) : say("Add at least two complete points to explore a line of best fit.");
    draw();predict();clearTimeout(timer);timer=setTimeout(function(){speak(data.errors.length?counted("{count} points plotted. Some rows need attention.","{one} points plotted. Some rows need attention.",points.length):counted("{count} points plotted. ","{one} points plotted. ",points.length));},650);
  }
  fields.forEach(function(id){el(id).addEventListener("input",update);});
  ["fit","zero"].forEach(function(id){el(id).addEventListener("change",update);});
  el("predict-x").addEventListener("input",predict);
  el("add").addEventListener("click",function(){addRow();tbody.lastElementChild.querySelector("input").focus();});
  el("clear").addEventListener("click",function(){if(!replaceOK())return;replaceRows([]);el("predict-x").value="";update();speak(say("Data cleared. Axis labels kept."));});
  el("load").addEventListener("click",function(){if(!replaceOK())return;var example=examples[value("example")];fields.forEach(function(id){el(id).value=example[id];});replaceRows(example.rows);el("predict-x").value="";el("fit").checked=value("example")!=="gas";importProblem("");update();speak(say(value("example")==="gas"?"Lesson example loaded. This pattern curves and levels off; a straight line is not a good description.":"Lesson example loaded. "));});
  function importProblem(message) {
    el("import-error").textContent=message;
    // The message belongs to the paste box (and, for a chosen file, to the file button), so a screen reader reads it with them.
    [el("paste"),el("file")].forEach(function(field){field.setAttribute("aria-invalid",message?"true":"false");});
  }
  function importText(text) {
    importProblem("");
    try {var parsed=model.parse(text);if(!replaceOK())return;
      if(parsed.labels) parsed.labels.forEach(function(s,i){var l=model.splitLabel(s),a=i?"y":"x";el(a+"name").value=l.name;el(a+"unit").value=l.unit;});
      replaceRows(parsed.rows);update();speak(parsed.rows.length===1?say("Imported {one} points.",{one:1}):say("Imported {count} points.",{count:parsed.rows.length}));
    } catch(error) {importProblem(error.message);}
  }
  el("import").addEventListener("click",function(){importText(el("paste").value);});
  el("file").addEventListener("change",function(){var file=this.files[0];if(!file)return;if(file.size>1000000){importProblem(say("Choose a file smaller than 1 MB."));this.value="";return;}var reader=new FileReader();reader.onload=function(){importText(String(reader.result));};reader.onerror=function(){importProblem(say("This file could not be read. Try pasting the data instead."));};reader.readAsText(file);this.value="";});
  function download(href,extension) {var a=document.createElement("a");a.href=href;var name=value("title");if(spanish)name=name.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    a.download=(name.replace(/[^a-z0-9_-]+/gi,"-").slice(0,70)||say("zornscience-graph"))+"."+extension;root.appendChild(a);a.click();a.remove();speak(say("{format} download ready.",{format:extension.toUpperCase()}));}
  function svgSource() {return new XMLSerializer().serializeToString(build(false).svg);}
  el("svg").addEventListener("click",function(){download("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svgSource()),"svg");});
  el("csv").addEventListener("click",function(){download("data:text/csv;charset=utf-8,"+encodeURIComponent(model.csv(points,[label("x"),label("y")])),"csv");});
  el("png").addEventListener("click",function(){
    var image=new Image(),button=el("png");button.disabled=true;
    image.onload=function(){try{var canvas=document.createElement("canvas");canvas.width=2400;canvas.height=1680;var ctx=canvas.getContext("2d");ctx.drawImage(image,0,0,2400,1680);download(canvas.toDataURL("image/png"),"png");}catch(error){speak(say("PNG could not be created. Try downloading SVG or printing the graph."));}button.disabled=!points.length;};
    image.onerror=function(){button.disabled=!points.length;speak(say("PNG could not be created. Try downloading SVG or printing the graph."));};
    image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svgSource());
  });
  el("print").addEventListener("click",function(){window.print();});
  var dialog=el("dialog"), opener=null;
  function openDialog(kind,button) {
    opener=button;el("dialog-title").textContent=say(kind==="share"?"Share this activity":"Instructions");
    el("instructions-content").hidden=kind!=="instructions";el("share-content").hidden=kind!=="share";el("share-status").textContent="";
    dialog.showModal();
  }
  el("instructions").addEventListener("click",function(){openDialog("instructions",this);});
  el("share").addEventListener("click",function(){openDialog("share",this);});
  el("close-dialog").addEventListener("click",function(){dialog.close();});
  dialog.addEventListener("close",function(){if(opener)opener.focus();});
  el("copy-link").addEventListener("click",async function(){
    var input=el("share-url");
    try {if(!navigator.clipboard||!navigator.clipboard.writeText)throw Error("Clipboard unavailable");await navigator.clipboard.writeText(input.value);el("share-status").textContent=say("Link copied.");}
    catch(error){input.focus();input.select();el("share-status").textContent=say("The link is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.");}
  });
  if (i18n) el("share-url").value=i18n.url(el("share-url").value);
  // The data lives only in this tab, so the EN / ES links ask before reloading once anything has been typed, pasted or
  // loaded: a value in the table, a label, or text in the paste box (zsa-i18n.js).
  if (i18n && i18n.guard) i18n.guard(function(){
    var typed=rows().some(function(pair){return pair.some(function(v){return v.trim()!=="";});})||fields.some(function(id){return value(id)!=="";})||value("paste")!=="";
    return typed?"data":false;
  });
  const phone = matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
  const exampleBox = root.querySelector(".zsa-vlg-example");
  function placeExample() {
    if (phone.matches) el("chart").before(exampleBox);
    else root.querySelector(".zsa-vlg-privacy").before(exampleBox);
  }
  function showExample() {
    if (!phone.matches) return;
    const controls = exampleBox.getBoundingClientRect();
    const chart = el("chart").getBoundingClientRect();
    const note = el("chartnote").getBoundingClientRect();
    const top = Math.min(chart.top, controls.top) - 10;
    const bottom = (note.bottom - top <= innerHeight - 10 ? note.bottom : chart.bottom) + 10;
    if (top < 0 || bottom > innerHeight) window.scrollBy({top, behavior:"instant"});
  }
  phone.addEventListener("change", () => { placeExample(); draw(); });
  new ResizeObserver(() => { if (phone.matches && el("chart").clientWidth !== drawnWidth) draw(); }).observe(el("chart"));
  placeExample();
  el("load").addEventListener("click", showExample);
  exampleBox.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) showExample(); });
  replaceRows([]);update();
}());
