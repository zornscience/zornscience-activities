(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="ion-charge-trainer"]');
  if (!root) return;
  var data, zsa, track;
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail:{receive:function (value) {data = value;}}}));
  root.dispatchEvent(new CustomEvent("zsa:request-engine", {detail:{receive:function (value) {zsa = value;}}}));
  root.dispatchEvent(new CustomEvent("zsa:request-track", {detail:{receive:function (value) {track = value;}}}));
  if (!data || !zsa || !track) return;
  var ui = data.ui, node = zsa.node, cap = zsa.cap, words = ui.visual, svg = track.svg;
  var namingBox = root.querySelector("#zsa-ict-naming");
  var select = root.querySelector("#zsa-ict-select");
  function isMetal(e) {return e.charge > 0;}
  function fill(template, values) {return template.replace(/\{(\w+)\}/g, function (m, k) {return values[k];});}

  // Which feedback applies to an answer (README "Misconception map and precedence"). A correct answer is always
  // checked first. Returns null when right, otherwise the feedback keys and the parts to clear.
  function classify(entry, s, picks) {
    var e = entry.item, key;
    if (s === 0) {
      var a = picks.valence;
      if (a === e.valence) return null;
      key = a === e.period && a === 8 - e.valence ? "combined" : a === e.period ? "period" : a === e.z ? "atomic" : a === 8 - e.valence ? "complement" : "general";
      return {keys:[key], wrong:["valence"]};
    }
    if (s === 1) {
      var d = picks.direction, n = picks.count;
      if (d === e.direction && n === e.moved) return null;
      if (d !== e.direction && n === 8 - e.moved) key = "long";
      else if (d !== e.direction && n === e.moved) key = "direction";
      else if (d === e.direction) key = "number";
      else key = "general";
      return {keys:[key], wrong:key === "direction" ? ["direction"] : key === "number" ? ["count"] : ["direction", "count"]};
    }
    if (s === 2) {
      var c = picks.charge;
      if (c === e.charge) return null;
      // A sign reversal takes precedence when the valence count equals magnitude.
      key = c === -e.charge ? "sign" : Math.abs(c) === e.valence ? "valence" : "size";
      return {keys:[key], wrong:["charge"]};
    }
    // Step 4: a key for each wrong part; both messages show together.
    var keys = [];
    if (picks.name !== e.ion) keys.push("nameRule");
    if (picks.gas !== e.gas) keys.push(picks.gas === e.trapGas ? "trapGas" : "gasCount");
    if (!keys.length) return null;
    return {keys:keys, wrong:(keys.indexOf("nameRule") >= 0 ? ["name"] : []).concat(keys.some(function (k) {return k !== "nameRule";}) ? ["gas"] : [])};
  }
  function numbers(list) {return list.map(function (n) {return [n, n];});}
  function step(entry, s) {
    var e = entry.item, q = ui.questions[s];
    if (s === 0) return {question:q, parts:[{name:"valence", values:numbers([1,2,3,4,5,6,7,8]), modifier:"n8"}], hintGroups:[e.group]};
    if (s === 1) return {question:q, parts:[
      {name:"direction", values:[["loses", ui.lose], ["gains", ui.gain]], modifier:"direction"},
      {name:"count", values:numbers([1,2,3,4,5,6,7]), modifier:"n7", legend:ui.count}
    ]};
    if (s === 2) {
      // The six common charges, plus the valence count as a charge when it is not one of them.
      var charges = [3,2,1,-1,-2,-3], distractor = e.charge < 0 ? -e.valence : e.valence;
      if (charges.indexOf(distractor) < 0) charges.push(distractor);
      return {question:q, parts:[{name:"charge", values:charges.map(function (n) {return [n, zsa.chargeLabel(n)];}), modifier:"n" + charges.length}]};
    }
    return {question:q, parts:[
      {name:"name", values:zsa.shuffle([e.ion, e.nameWrong]).map(function (n) {return [n, n];}), modifier:"direction", legend:ui.nameLegend},
      {name:"gas", values:data.gases.map(function (g) {return [g, cap(g)];}), modifier:"gas", legend:ui.gasLegend}
    ]};
  }
  function trail(entry, s) {
    var e = entry.item;
    // Full templates, so each language can order the words naturally.
    if (s === 0) return fill(e.valence === 1 ? ui.valenceOne : ui.valenceMany, {count:e.valence});
    if (s === 1) return fill(e.direction === "loses" ? ui.loses : ui.gains, {count:e.moved});
    if (s === 2) return fill(ui.chargeWord, {charge:e.chargeLabel});
    return fill(ui.likeWord, {ion:cap(e.ion), gas:e.gas});
  }
  // ---------- The element card and its Bohr model ----------
  // The card shows the element; the stage beside or under it draws the atom's energy levels. The outer level fills in
  // when step 1 is answered, electrons leave or join after step 2, the ion's charge appears after step 3, and the
  // noble gas it matches when the element is complete. Every state is drawn as it is, so reduced motion loses nothing.
  var progressTrack = track.progress({id:"zsa-ict-progress", template:ui.progress});
  var model = null; // {e, stage, svg, stage element, words}: the element on screen

  // Electrons in each energy level (Bohr shells by principal level), filled in the usual order. These 19 elements
  // follow it with no exceptions.
  var ORDER = [[1, 2], [2, 2], [2, 6], [3, 2], [3, 6], [4, 2], [3, 10], [4, 6], [5, 2], [4, 10], [5, 6], [6, 2], [4, 14], [5, 10], [6, 6]];
  function levels(z) {
    var out = [], left = z;
    ORDER.forEach(function (o) {
      if (left <= 0) return;
      var n = Math.min(o[1], left); left -= n;
      while (out.length < o[0]) out.push(0);
      out[o[0] - 1] += n;
    });
    return out;
  }
  // The ion's levels: a metal's outer level is emptied; a nonmetal's is filled to 8.
  function ionLevels(e) {
    var l = levels(e.z).slice();
    if (e.direction === "loses") l.pop(); else l[l.length - 1] += e.moved;
    return l;
  }
  // Ring radii in a 200 by 200 drawing centered on (100, 100): 34 for the first level and 88 for the outer level,
  // with the levels between them evenly spaced.
  function radii(n) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(34 + i * 54 / (n - 1));
    return out;
  }
  // Places for n electrons on a ring, in degrees: one at the top, right, bottom and left first, then a second beside
  // each, as in a Lewis dot diagram, so electrons that join fill the gaps without moving the others. A first level of
  // 2 sits at the top and bottom.
  function spots(n, r, first) {
    if (first) return [-90, 90].slice(0, n);
    var sites = [-90, 0, 90, 180], half = 8.5 / r * 180 / Math.PI, out = [];
    for (var i = 0; i < n && i < 8; i++) out.push(sites[i % 4] + (i < 4 ? -half : half));
    return out;
  }
  // One electron at an angle on a ring. data-zsa-e names its kind for the tests: valence, gained, lost, leaving, full.
  function electron(angle, r, cls, delay) {
    var g = svg("g", {transform:"rotate(" + angle.toFixed(2) + " 100 100)"});
    var dot = svg("circle", {cx:(100 + r).toFixed(2), cy:100, r:7}, "zsa-ict-e " + cls + (delay ? " zsa-ict-d" + Math.min(delay, 8) : ""));
    dot.setAttribute("data-zsa-e", cls.split(" ")[0].replace("is-", ""));
    g.appendChild(dot);
    return g;
  }
  function stateWords(e, stage, done) {
    var v = words, w = {pill:v.neutral, good:false, electrons:e.z, levels:null, key:null};
    if (stage >= 1) { w.pill = fill(e.valence === 1 ? ui.valenceOne : ui.valenceMany, {count:e.valence}); w.levels = levels(e.z); }
    if (stage >= 2) { w.pill = fill(e.direction === "loses" ? ui.loses : ui.gains, {count:e.moved}); w.electrons = e.electrons; w.levels = ionLevels(e); w.key = e.direction === "loses" ? v.lostKey : v.gainedKey; }
    if (stage >= 3) w.pill = fill(ui.chargeWord, {charge:e.chargeLabel});
    if (done) { w.pill = fill(v.like, {gas:e.gas}); w.good = true; }
    return w;
  }
  // Draws the model for a stage (0: neutral atom, outer level not shown; 1: valence electrons; 2: after the transfer;
  // 3: the charge). done adds the noble gas. animate plays the change from the stage before.
  function drawModel(stage, done, animate) {
    var e = model.e, pic = model.svg, l = levels(e.z), r = radii(l.length), outer = r[r.length - 1];
    pic.replaceChildren();
    var rings = svg("g", {}, "zsa-ict-rings");
    r.forEach(function (radius, i) {
      var isOuter = i === r.length - 1, cls = "zsa-ict-ring";
      if (isOuter) cls += stage === 0 ? " is-unknown" : stage >= 2 && e.direction === "loses" ? " is-emptied" : " is-outer";
      if (stage >= 2 && e.direction === "loses" && i === r.length - 2) cls += " is-outer";
      rings.appendChild(svg("circle", {cx:100, cy:100, r:radius.toFixed(2)}, cls));
    });
    pic.appendChild(rings);
    var dots = svg("g", {}, "zsa-ict-dots");
    if (stage === 0) {
      dots.appendChild(track.label({x:100 + outer * 0.7071, y:100 - outer * 0.7071, "text-anchor":"middle", "dominant-baseline":"central"}, "?", "zsa-ict-ask"));
    } else if (stage === 1 || e.direction === "gains") {
      var n = stage >= 2 ? 8 : e.valence, at = spots(n, outer, false);
      at.forEach(function (a, i) {
        var joined = stage >= 2 && i >= e.valence;
        var cls = joined ? "is-gained" + (animate === 2 ? " is-join" : "") : "is-valence" + (animate === 1 ? " is-in" : "");
        dots.appendChild(electron(a, outer, cls, animate === 1 ? i + 1 : animate === 2 && joined ? i - e.valence + 1 : 0));
      });
      if (stage >= 2 && animate === 2) replayIonRing(dots, outer);
    } else {
      // A metal after step 2: the outer electrons have left (dashed circles mark where they were) and the level
      // inside is now the outer level, full.
      spots(e.valence, outer, false).forEach(function (a, i) {
        dots.appendChild(electron(a, outer, "is-lost", 0));
        if (animate === 2) dots.appendChild(electron(a, outer, "is-leaving", i + 1));
      });
      var inner = r[r.length - 2], full = l[l.length - 2];
      spots(full, inner, l.length - 1 === 1).forEach(function (a, i) {
        dots.appendChild(electron(a, inner, "is-full" + (animate === 2 ? " is-in" : ""), animate === 2 ? i + 3 : 0));
      });
    }
    pic.appendChild(dots);
    var nucleus = svg("g", {}, "zsa-ict-nucleus");
    nucleus.appendChild(svg("circle", {cx:100, cy:100, r:17}));
    nucleus.appendChild(track.label({x:100, y:100.5, "text-anchor":"middle", "dominant-baseline":"central"}, e.symbol, "zsa-ict-nucleus-symbol"));
    pic.appendChild(nucleus);
    if (stage >= 3) {
      // Square brackets and the charge, as an ion is written in a Lewis diagram.
      var ion = svg("g", {}, "zsa-ict-ion-mark" + (animate === 3 ? " is-in" : ""));
      ion.appendChild(svg("path", {d:"M14 6 H4 V194 H14 M186 6 H196 V194 H186"}, "zsa-ict-bracket"));
      ion.appendChild(track.label({x:199, y:0, "text-anchor":"start", "dominant-baseline":"central"}, e.chargeLabel, "zsa-ict-charge"));
      pic.appendChild(ion);
    }
    var w = stateWords(e, stage, done);
    model.pill.textContent = w.pill;
    model.pill.className = "zsa-stage-pill" + (w.good ? " is-good" : "");
    model.counts.textContent = fill(words.counts, {protons:e.z, electrons:w.electrons});
    model.levels.textContent = w.levels ? fill(words.levels, {list:w.levels.join(", ")}) : words.outerUnknown;
    model.key.textContent = w.key || "";
    model.key.hidden = !w.key;
    var said = [fill(words.model, {name:e.name, levels:l.length}), w.pill + ".", model.counts.textContent + ".", model.levels.textContent + (w.levels ? "." : "")];
    if (w.key) said.push(w.key + ".");
    model.stage.setAttribute("aria-label", said.join(" "));
  }
  // The ring that is now the outer level of a nonmetal ion lights up once as it fills.
  function replayIonRing(dots, outer) {
    dots.insertBefore(svg("circle", {cx:100, cy:100, r:outer.toFixed(2)}, "zsa-ict-ring-flash"), dots.firstChild);
  }
  function renderStrip(entry, strip) {
    // Once the trainer has drawn its first element, trainer.css stops holding space for the empty card, table and
    // question area (they are empty again at the end of a round, and must not keep that space then).
    if (root) root.setAttribute("data-zsa-ict-started", "");
    var e = entry.item;
    var card = node("div", "zsa-ict-card");
    var tile = node("div", "zsa-ict-element-tile"); tile.setAttribute("aria-hidden", "true");
    tile.appendChild(node("span", "zsa-ict-atomic", e.z));
    tile.appendChild(node("span", "zsa-ict-symbol", e.symbol));
    tile.appendChild(node("span", "zsa-ict-tile-name", cap(e.name)));
    var text = node("div", "zsa-ict-element-text"), line = node("div", "zsa-ict-element-line");
    var heading = node("h2", "zsa-ict-element-title", cap(e.name));
    heading.id = "zsa-ict-element-heading"; heading.tabIndex = -1; line.appendChild(heading);
    line.appendChild(node("p", "zsa-ict-caption", data.atomicLabel + " " + e.z)); text.appendChild(line);
    progressTrack.load(); text.appendChild(progressTrack.node);
    card.appendChild(tile); card.appendChild(text);
    // The stage is one picture for screen readers, named with everything it shows.
    var stage = node("div", "zsa-stage zsa-ict-stage"); stage.setAttribute("role", "img");
    var pic = svg("svg", {viewBox:"-26 -20 252 240", "aria-hidden":"true", focusable:"false"}, "zsa-ict-model");
    var info = node("div", "zsa-ict-info"); info.setAttribute("aria-hidden", "true");
    var eyebrow = node("p", "zsa-stage-eyebrow", words.eyebrow), pill = node("p", "zsa-stage-pill");
    var counts = node("p", "zsa-stage-line"), lv = node("p", "zsa-stage-line"), key = node("p", "zsa-stage-line zsa-ict-key");
    info.appendChild(eyebrow); info.appendChild(pill); info.appendChild(counts); info.appendChild(lv); info.appendChild(key);
    stage.appendChild(pic); stage.appendChild(info);
    strip.appendChild(card); strip.appendChild(stage);
    model = {e:e, svg:pic, stage:stage, pill:pill, counts:counts, levels:lv, key:key, shown:0, done:false};
    lastRight = -1;
    drawModel(0, false, 0);
    return {heading:heading, progress:progressTrack.sink};
  }
  // The engine redraws the table after each finished step, with the number of steps done: the model follows it.
  var steps = 4, lastRight = -1;
  function showProgress(entry, done) {
    if (!model || model.e !== entry.item) return;
    var stage = Math.min(done, 3), complete = done >= steps;
    if (stage === model.shown && complete === model.done) return;
    var grew = stage > model.shown || complete && !model.done;
    // A step finished without a right answer was shown (Show me): no celebration, and the pip turns amber.
    if (grew && lastRight !== done - 1) progressTrack.miss();
    drawModel(stage, complete, grew && !track.reduced() ? (stage > model.shown ? stage : 0) : 0);
    if (grew && lastRight === done - 1) track.replay(model.stage, "is-cheer");
    model.shown = stage; model.done = complete;
  }
  // The ion as a symbol with its charge; the visual is hidden from screen readers, which get the spoken label.
  function ion(e) {
    var wrap = node("p", "zsa-ict-ion"), visual = node("span", "", e.symbol); visual.setAttribute("aria-hidden", "true");
    visual.appendChild(node("sup", "", (e.moved === 1 ? "" : e.moved) + (e.charge > 0 ? "+" : "−")));
    wrap.appendChild(visual); wrap.appendChild(node("span", "zsa-sr-only", e.spoken)); return wrap;
  }
  function summary(entry) {
    progressTrack.complete();
    var e = entry.item, row = node("div", "zsa-summary-row");
    row.appendChild(ion(e)); row.appendChild(node("p", "", e.summary));
    return e.symbol === "Li" ? [row, node("p", "", e.reminder)] : [row];
  }
  // Practice my misses: every missed element, then same-group elements not missed, up to 10 in all.
  function missesRound(missed) {
    var symbols = new Set(missed.map(function (e) {return e.symbol;}));
    var groups = new Set(missed.map(function (e) {return e.group;}));
    var others = zsa.shuffle(data.elements.filter(function (e) {return groups.has(e.group) && !symbols.has(e.symbol);}));
    return zsa.shuffle(missed.concat(others.slice(0, Math.max(0, 10 - missed.length)))).map(function (e) {return {item:e};});
  }

  var activity = zsa.create(root, {
    prefix:"zsa-ict", strip:"zsa-ict-element",
    labels:{
      hint:ui.hint, hint2:ui.hint2, hintsDone:ui.hintsDone, show:ui.show, hintPrefix:ui.hintPrefix, correct:ui.correct,
      wrong:ui.wrong, revealed:ui.revealed, next:ui.next, finish:data.finishLabel, complete:ui.complete,
      roundComplete:ui.roundComplete, singleDone:ui.singleDone, firstTry:ui.firstTry, review:ui.review, none:ui.none,
      again:ui.again, misses:ui.misses, repeatNote:ui.repeatNote, itemLabel:ui.elementLabel, reviewLabel:ui.reviewLabel,
      singleLabel:ui.singleLabel, progress:progressTrack.template, trailLabel:ui.trailLabel, correctMark:ui.correctMark,
      shownMark:ui.shownMark, triedMark:ui.triedMark, currentMark:ui.currentMark, hintMark:ui.hintMark,
      tableCaption:data.tableCaption, periodLabel:data.periodLabel,
      general:ui.general, chargeMark:ui.chargeMark, codeLabel:ui.codeLabel, copyCode:ui.copyCode,
      codeCopied:ui.codeCopied, codeReady:ui.codeReady, codeSelected:ui.codeSelected, codeNote:ui.codeNote
    },
    pool:data.elements, key:function (e) {return e.symbol;},
    // 10 different elements: at least 3 metals and 3 nonmetals.
    round:{quotas:[{test:isMetal, min:3}, {test:function (e) {return !isMetal(e);}, min:3}], size:10},
    table:{groups:data.groups, rows:data.table},
    marks:function (entry, done) {showProgress(entry, done); return {marked:[entry.item.symbol]};},
    renderStrip:renderStrip,
    // Step 4 (name the ion and match its noble gas) is on unless the setting is cleared; read once per element.
    stepCount:function () {steps = namingBox && !namingBox.checked ? 3 : 4; return steps;},
    step:step,
    // The rules decide; the picture reacts: a right answer is remembered for the model's next stage, a miss nudges it.
    classify:function (entry, s, picks) {
      var result = classify(entry, s, picks);
      if (!result) lastRight = s;
      else {
        progressTrack.miss();
        if (model) track.replay(model.stage, "is-nudge");
        track.later(function () { track.replay(root.querySelector("#zsa-ict-work .zsa-feedback--wrong"), "is-again"); });
      }
      return result;
    },
    message:function (entry, key) {return entry.item.feedback[key];},
    hint:function (entry, s, level) {return entry.item.hints[s][level];},
    trail:trail, explain:function (entry, s) {return entry.item.correct[s];},
    summary:summary,
    stats:ui.stepNames.map(function (label, i) {return [String(i), label];}),
    reminder:function (e) {return e.reminder;},
    missesRound:missesRound
  });
  data.elements.forEach(function (e) {var opt = node("option", "", cap(e.name) + " (" + e.symbol + ")"); opt.value = e.symbol; select.appendChild(opt);});
  root.querySelector("#zsa-ict-new").addEventListener("click", function () {activity.start(activity.mixed(), "mixed");});
  root.querySelector("#zsa-ict-pick").addEventListener("click", function () {
    activity.start([{item:data.elements.find(function (e) {return e.symbol === select.value;})}], "single");
  });

  // ---------- Explore: build an ion ----------
  // Free play before the challenges. The student picks an element and drags electrons off or onto its Bohr model; the
  // protons stay put, so every change shows the charge coming from the two counts. The challenges below are unchanged.
  var ex = ui.explore, exRoot = root.querySelector("#zsa-ict-explore"), exLive = root.querySelector("#zsa-ict-xlive");
  var exElements = data.elements.slice().sort(function (a, b) {return a.z - b.z;});
  var NOBLE = [2, 10, 18, 36, 54];
  var exState = {e:exElements.filter(function (e) {return e.symbol === "Na";})[0] || exElements[0], n:0}, exParts = {}, exStart = Date.now();
  exState.n = exState.e.z;
  function plural(one, many, n) {return fill(n === 1 ? ex[one] : ex[many], {n:n});}
  function signed(c) {return c === 0 ? "" : (Math.abs(c) === 1 ? "" : Math.abs(c)) + (c > 0 ? "+" : "−");}
  function maxElectrons(e) {return e.direction === "gains" ? e.z + e.moved : e.z;}
  function noble(n) {var i = NOBLE.indexOf(n); return i >= 0 && n > 0 ? data.gases[i] : null;}
  // Places on a ring for n electrons: Lewis order on an 8-place ring (top, bottom... filling in pairs), even spacing otherwise.
  function ringAngles(count, level) {
    var places = level === 0 ? 2 : Math.max(8, count), order = [], i;
    if (places === 8) order = [0, 4, 2, 6, 1, 5, 3, 7]; else for (i = 0; i < places; i++) order.push(i);
    var out = [];
    for (i = 0; i < count; i++) out.push(-90 + order[i] * 360 / places);
    return out;
  }
  function exBuild() {
    var stage = node("div", "zsa-ict-ex-stage");
    var head = node("div", "zsa-ict-ex-head");
    head.appendChild(node("p", "zsa-stage-eyebrow", ex.title));
    head.appendChild(node("p", "zsa-ict-ex-tip", ex.tip));
    stage.appendChild(head);
    exParts.view = node("div", "zsa-ict-ex-view"); exParts.view.setAttribute("role", "img");
    exParts.atom = svg("svg", {viewBox:"0 0 200 200", "aria-hidden":"true", focusable:"false"}, "zsa-ict-ex-atom");
    exParts.view.appendChild(exParts.atom);
    exParts.badge = node("p", "zsa-ict-ex-badge"); exParts.badge.setAttribute("aria-hidden", "true");
    exParts.view.appendChild(exParts.badge);
    stage.appendChild(exParts.view);
    var bar = node("div", "zsa-ict-ex-bar");
    exParts.minus = node("button", "zsa-btn zsa-ict-ex-step", "−"); exParts.minus.type = "button"; exParts.minus.setAttribute("aria-label", ex.remove);
    exParts.plus = node("button", "zsa-btn zsa-ict-ex-step", "+"); exParts.plus.type = "button"; exParts.plus.setAttribute("aria-label", ex.add);
    exParts.tray = node("button", "zsa-ict-ball", "−"); exParts.tray.type = "button"; exParts.tray.setAttribute("aria-label", ex.add);
    var trayWrap = node("div", "zsa-ict-ex-tray"); trayWrap.appendChild(exParts.tray); trayWrap.appendChild(node("span", "zsa-ict-ex-traytext", ex.tray));
    bar.appendChild(exParts.minus); bar.appendChild(trayWrap); bar.appendChild(exParts.plus);
    stage.appendChild(bar);
    var side = node("div", "zsa-ict-ex-side");
    var ionRow = node("div", "zsa-ict-ex-ionrow");
    exParts.ion = node("p", "zsa-ict-ex-ion"); exParts.ion.setAttribute("aria-hidden", "true");
    var ionText = node("div", "zsa-ict-ex-iontext");
    exParts.name = node("h2", "zsa-ict-ex-name"); exParts.kind = node("p", "zsa-ict-ex-kind");
    ionText.appendChild(exParts.name); ionText.appendChild(exParts.kind);
    ionRow.appendChild(exParts.ion); ionRow.appendChild(ionText); side.appendChild(ionRow);
    var tiles = node("div", "zsa-ict-ex-tiles");
    [["p", ex.protons], ["e", ex.electrons], ["c", ex.charge]].forEach(function (t) {
      var tile = node("div", "zsa-ict-ex-tile zsa-ict-ex-tile--" + t[0]);
      tile.appendChild(node("p", "zsa-ict-ex-tilelabel", t[1]));
      exParts[t[0]] = node("p", "zsa-ict-ex-tilevalue"); tile.appendChild(exParts[t[0]]); tiles.appendChild(tile);
    });
    side.appendChild(tiles);
    var bal = node("div", "zsa-ict-ex-balance");
    bal.appendChild(node("p", "zsa-ict-ex-ballabel", ex.pairs));
    exParts.pairs = node("div", "zsa-ict-ex-pairs"); exParts.pairs.setAttribute("aria-hidden", "true");
    bal.appendChild(exParts.pairs); bal.appendChild(node("p", "zsa-ict-ex-balnote", ex.pairsNote));
    side.appendChild(bal);
    exParts.msg = node("p", "zsa-ict-ex-msg"); exParts.hint = node("p", "zsa-ict-ex-hint");
    side.appendChild(exParts.msg); side.appendChild(exParts.hint);
    var pick = node("div", "zsa-ict-ex-pick");
    pick.appendChild(node("p", "zsa-ict-ex-picklabel", ex.pick));
    var grid = node("div", "zsa-ict-ex-grid"); grid.setAttribute("role", "group"); grid.setAttribute("aria-label", ex.tableLabel);
    data.groups.forEach(function (g) {grid.appendChild(node("span", "zsa-ict-ex-gh", String(g)));});
    exParts.cells = {};
    data.table.forEach(function (row) {
      row.forEach(function (sym) {
        if (!sym) {grid.appendChild(node("span", "zsa-ict-ex-gap")); return;}
        var el = exElements.filter(function (x) {return x.symbol === sym;})[0], c;
        if (!el) {c = node("span", "zsa-ict-ex-cell is-off", sym); c.setAttribute("aria-hidden", "true");}
        else {
          c = node("button", "zsa-ict-ex-cell", sym); c.type = "button";
          c.setAttribute("aria-label", sym + ", " + cap(el.name)); c.setAttribute("data-symbol", sym); c.setAttribute("aria-pressed", "false");
          c.addEventListener("click", function () {exPick(el);});
          exParts.cells[sym] = c;
        }
        grid.appendChild(c);
      });
    });
    pick.appendChild(grid); side.appendChild(pick);
    var go = node("div", "zsa-ict-ex-go");
    go.appendChild(node("p", "zsa-ict-ex-gohead", ex.challengeHead));
    go.appendChild(node("p", "zsa-ict-ex-gonote", ex.challengeNote));
    var gobtn = node("button", "zsa-btn zsa-btn--primary", ex.challengeGo); gobtn.type = "button";
    gobtn.addEventListener("click", function () {setMode("challenges", true);});
    go.appendChild(gobtn); side.appendChild(go);
    exRoot.appendChild(stage); exRoot.appendChild(side);
    exParts.stage = stage;
  }
  function ringGeometry(rings) {
    var out = [], i;
    for (i = 0; i < rings; i++) out.push(rings === 1 ? 60 : 26 + i * 62 / (rings - 1));
    return out;
  }
  function exDraw(animateOne) {
    var e = exState.e, n = exState.n, z = e.z, charge = z - n, lv = levels(n);
    var rings = Math.max(levels(z).length, lv.length, 2), radius = ringGeometry(rings), dot = rings >= 5 ? 4.6 : 6.6;
    var outerIndex = lv.length - 1, pic = exParts.atom;
    pic.replaceChildren();
    var glow = svg("circle", {cx:100, cy:100, r:radius[rings - 1] + 9}, "zsa-ict-ex-halo" + (charge > 0 ? " is-pos" : charge < 0 ? " is-neg" : ""));
    pic.appendChild(glow);
    radius.forEach(function (r, i) {pic.appendChild(svg("circle", {cx:100, cy:100, r:r.toFixed(1)}, "zsa-ict-ex-ring" + (i === outerIndex ? " is-outer" : "") + (i >= lv.length ? " is-empty" : "")));});
    var delay = (Date.now() - exStart) / 1000;
    radius.forEach(function (r, i) {
      var count = lv[i] || 0;
      if (!count) return;
      var orbit = svg("g", {}, "zsa-ict-ex-orbit zsa-ict-ex-orbit--" + (i % 6));
      orbit.style.setProperty("--zsa-delay", "-" + delay.toFixed(2) + "s");
      ringAngles(count, i).forEach(function (a, k) {
        var g = svg("g", {transform:"rotate(" + a.toFixed(1) + " 100 100)"});
        var isOuter = i === outerIndex;
        var hit = svg("circle", {cx:(100 + r).toFixed(1), cy:100, r:Math.max(dot + 4, 9)}, "zsa-ict-ex-hit");
        var el = svg("circle", {cx:(100 + r).toFixed(1), cy:100, r:dot}, "zsa-ict-ex-e" + (isOuter ? " is-outer" : "") + (animateOne === "add" && isOuter && k === count - 1 ? " is-new" : ""));
        g.appendChild(hit); g.appendChild(el);
        g.addEventListener("pointerdown", function (ev) {exTake(isOuter, ev);});
        if (isOuter) g.setAttribute("class", "is-outer");
        orbit.appendChild(g);
      });
      pic.appendChild(orbit);
    });
    var nuc = svg("g", {}, "zsa-ict-ex-nucleus");
    nuc.appendChild(svg("circle", {cx:100, cy:100, r:18}));
    nuc.appendChild(track.label({x:100, y:96, "text-anchor":"middle", "dominant-baseline":"central"}, e.symbol, "zsa-ict-ex-nsym"));
    nuc.appendChild(track.label({x:100, y:109, "text-anchor":"middle", "dominant-baseline":"central"}, z + "+", "zsa-ict-ex-ncount"));
    pic.appendChild(nuc);
    // The words
    var kindKey = charge === 0 ? "neutral" : charge > 0 ? "cation" : "anion";
    var common = n === e.electrons && charge !== 0;
    exParts.ion.replaceChildren(document.createTextNode(e.symbol));
    if (charge !== 0) exParts.ion.appendChild(node("sup", "", signed(charge)));
    exParts.name.textContent = cap(common ? e.ion : e.name);
    exParts.kind.textContent = ex[kindKey];
    exParts.p.textContent = String(z);
    exParts.e.textContent = String(n);
    exParts.c.textContent = charge === 0 ? "0" : (charge > 0 ? "+" : "−") + Math.abs(charge);
    exParts.c.className = "zsa-ict-ex-tilevalue" + (charge > 0 ? " is-pos" : charge < 0 ? " is-neg" : "");
    exParts.stage.setAttribute("data-charge", charge === 0 ? "0" : charge > 0 ? "pos" : "neg");
    var pw = plural("proton", "protonsN", z), ew = plural("electron", "electronsN", n);
    var msg = charge === 0 ? fill(ex.msgNeutral, {p:pw, e:ew}) : charge > 0 ? fill(ex.msgPos, {p:pw, e:ew, d:Math.abs(charge), c:zsa.chargeLabel(charge)}) : fill(ex.msgNeg, {p:pw, e:ew, d:Math.abs(charge), c:zsa.chargeLabel(charge)});
    exParts.msg.textContent = msg;
    var tip = "", k = plural("electron", "electronsN", e.moved);
    if (common) tip = fill(ex.common, {name:e.name, ion:e.ion});
    else if (charge === 0) tip = fill(e.direction === "loses" ? ex.tipLoses : ex.tipGains, {name:e.name, k:k});
    else if (e.direction === "loses") tip = n < e.electrons ? ex.rareLoses : fill(ex.tipLoses, {name:e.name, k:k});
    else tip = charge > 0 ? ex.rareLoses : fill(ex.tipGains, {name:e.name, k:k});
    exParts.hint.textContent = tip;
    exParts.hint.className = "zsa-ict-ex-hint" + (common ? " is-good" : "");
    var gas = noble(n);
    exParts.badge.textContent = gas ? fill(ex.full, {gas:gas}) : "";
    exParts.badge.hidden = !gas;
    exParts.stage.classList.toggle("is-full", !!gas);
    // Particle balance: a proton above an electron makes a cancelled pair; the extras are lit and make the charge.
    var cells = Math.max(z, n), size = cells > 40 ? "s" : cells > 20 ? "m" : "l";
    exParts.pairs.setAttribute("data-size", size);
    exParts.pairs.replaceChildren();
    for (var i = 0; i < cells; i++) {
      var col = node("span", "zsa-ict-ex-pair" + (i >= z || i >= n ? " is-extra" : ""));
      col.appendChild(node("span", "zsa-ict-ex-pp" + (i < z ? "" : " is-none") + (i < z && i >= n ? " is-lit" : "")));
      col.appendChild(node("span", "zsa-ict-ex-ep" + (i < n ? "" : " is-none") + (i < n && i >= z ? " is-lit" : "")));
      exParts.pairs.appendChild(col);
    }
    Object.keys(exParts.cells).forEach(function (sym) {exParts.cells[sym].setAttribute("aria-pressed", String(sym === e.symbol));});
    var state = ex[kindKey] + (common ? ". " + tip : "");
    exParts.view.setAttribute("aria-label", fill(ex.picture, {name:cap(e.name), p:pw, e:ew, state:state}));
    exLive.textContent = cap(e.name) + ": " + msg + (gas ? " " + fill(ex.full, {gas:gas}) + "." : "");
    return common;
  }
  function exSet(n, how) {
    var e = exState.e, before = exState.n;
    n = Math.max(0, Math.min(maxElectrons(e), n));
    if (n === before) return;
    exState.n = n;
    var common = exDraw(how);
    if (common && !track.reduced()) track.replay(exParts.stage, "is-cheer");
  }
  function exPick(e) {
    exState.e = e; exState.n = e.z; exStart = Date.now();
    exDraw();
  }
  function exSay(text) {exParts.hint.textContent = text; exParts.hint.className = "zsa-ict-ex-hint is-warn"; exLive.textContent = text; if (!track.reduced()) track.replay(exParts.stage, "is-nudge");}
  function exRemove() {if (exState.n > 0) exSet(exState.n - 1, "remove"); else exSay(ex.minNone);}
  function exAdd() {
    var e = exState.e;
    if (exState.n < maxElectrons(e)) exSet(exState.n + 1, "add");
    else exSay(e.direction === "gains" ? ex.maxGain : ex.maxMetal);
  }
  // Dragging: an outer electron dragged away from the atom leaves it; the tray electron dragged onto the atom joins it.
  // A tap does the same. The − and + buttons are the keyboard route.
  function exDrag(kind, ev) {
    if (ev.button > 0) return;
    ev.preventDefault();
    var ghost = node("div", "zsa-ict-ghost", "−"); ghost.setAttribute("aria-hidden", "true"); root.appendChild(ghost);
    var sx = ev.clientX, sy = ev.clientY, pid = ev.pointerId, moved = false, atom = exParts.atom;
    function box() {return atom.getBoundingClientRect();}
    function over(e2) {
      var r = box(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, reach = r.width / 2 * 0.98;
      return Math.hypot(e2.clientX - cx, e2.clientY - cy) <= reach;
    }
    function place(e2) {
      ghost.style.setProperty("--zsa-x", e2.clientX + "px"); ghost.style.setProperty("--zsa-y", e2.clientY + "px");
      var inside = over(e2);
      exParts.stage.classList.toggle("is-target", kind === "add" && inside);
      exParts.stage.classList.toggle("is-leaving", kind === "remove" && moved && !inside);
    }
    function finish(e2, commit) {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", cancel);
      ghost.remove(); exParts.stage.classList.remove("is-target", "is-leaving");
      if (!commit) return;
      var inside = over(e2);
      if (kind === "add" && (!moved || inside)) exAdd();
      else if (kind === "remove" && (!moved || !inside)) exRemove();
    }
    function move(e2) {if (e2.pointerId !== pid) return; if (Math.abs(e2.clientX - sx) + Math.abs(e2.clientY - sy) > 6) moved = true; place(e2);}
    function up(e2) {if (e2.pointerId === pid) finish(e2, true);}
    function cancel(e2) {if (e2.pointerId === pid) finish(e2, false);}
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", cancel);
    place(ev);
  }
  function exTake(isOuter, ev) {
    if (!isOuter) {ev.preventDefault(); exSay(ex.held); return;}
    exDrag("remove", ev);
  }
  function setMode(mode, focus) {
    var challenges = mode === "challenges";
    exRoot.hidden = challenges;
    // In Challenges the mode buttons step aside (the step must fit on screen); Practice options has the way back.
    root.querySelector(".zsa-ict-modes").hidden = challenges;
    root.querySelector(".zsa-layout").hidden = !challenges;
    root.querySelector("#zsa-ict-options").hidden = !challenges;
    root.setAttribute("data-zsa-ict-mode", challenges ? "challenges" : "explore");
    // Keep the address in step, so a language switch or a reload stays on the screen the student chose.
    try {
      var here = new URL(location.href);
      if (challenges) here.searchParams.set("mode", "challenges"); else here.searchParams.delete("mode");
      if (here.href !== location.href) history.replaceState(history.state, "", here.href);
    } catch (e) {}
    root.querySelector("#zsa-ict-mode-explore").setAttribute("aria-pressed", String(!challenges));
    root.querySelector("#zsa-ict-mode-challenges").setAttribute("aria-pressed", String(challenges));
    if (challenges && focus) {var h = root.querySelector("#zsa-ict-element-heading"); if (h) h.focus({preventScroll:false});}
  }
  exBuild();
  exParts.minus.addEventListener("click", exRemove);
  exParts.plus.addEventListener("click", exAdd);
  exParts.tray.addEventListener("pointerdown", function (ev) {exDrag("add", ev);});
  exParts.tray.addEventListener("click", function (ev) {
    // A drag or tap is handled on pointerdown; a click with no pointer (Enter or Space) adds one here.
    if (ev.detail === 0) exAdd();
  });
  exDraw();
  root.querySelector("#zsa-ict-mode-explore").addEventListener("click", function () {setMode("explore");});
  root.querySelector("#zsa-ict-mode-challenges").addEventListener("click", function () {setMode("challenges", true);});
  root.querySelector("#zsa-ict-to-explore").addEventListener("click", function () {setMode("explore"); root.querySelector("#zsa-ict-mode-explore").focus();});
  if (new URLSearchParams(location.search).get("mode") === "challenges") setMode("challenges");

  activity.start(activity.mixed(), "mixed", true);
}());
