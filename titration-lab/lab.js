// Virtual Titration Simulator: the page. The setup, the burette, stopcock, flask and pH meter, the live pH curve,
// the endpoint, the analysis questions and key points, the reflection, printing, CSV export, deep links, the live
// region and the setup the Lab check uses (the zsa-ti:request-lab event). The chemistry and the feedback text are in chem.js, reached through a "zsa-ti:request-model" event on the
// root (no globals).
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="titration-lab"]');
  if (!root) return;
  var M;
  root.dispatchEvent(new CustomEvent("zsa-ti:request-model", {detail: {receive: function (value) { M = value; }}}));
  if (!M) return;
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  // Every sentence is one full template from data.js, filled with values, so each language keeps its word order.
  function t(text, values) {
    values = values || {};
    if (i18n) return i18n.text(text, values);
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k] === undefined ? m : values[k]; });
  }

  var SVG = "http://www.w3.org/2000/svg";
  function $(id) { return root.querySelector("#zsa-ti-" + id); }
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function svg(tag, attrs, text) {
    var el = document.createElementNS(SVG, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function clear(el, keep) { while (el.childNodes.length > (keep || 0)) el.removeChild(el.lastChild); }
  function option(select, value, label) {
    var o = node("option", "", label);
    o.value = value;
    select.appendChild(o);
  }
  function announce(text) {
    var live = $("live");
    live.textContent = "";
    // A fresh node after a tick, so the same words twice are still read.
    window.setTimeout(function () { live.textContent = text; }, 50);
  }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- State ----------
  // setup: the choices. unknown: the analyte concentration is hidden and drawn at random (setup.ca holds it).
  var setup = {analyte: "acetic", ca: 0.1, va: 25, titrant: "naoh", ct: 0.1, indicator: "phenolphthalein"}, unknown = false;
  // mode: "acidbase" (the pH curve, the original lab) or "redox" (iron(II) with permanganate, no pH). Each mode keeps its own
  // setup, so switching back finds the other one as it was left. redox is true in the redox mode. swirling: the flask is
  // being swirled. flash: how much of the purple of the drops just added is still showing (1 = fresh, 0 = faded).
  var mode = "acidbase", redox = false, swirling = false, flash = 0;
  var kept = {redox: {setup: {analyte: "fe2", ca: 0.1, va: 25, titrant: "mno4", ct: 0.02, indicator: "none"}, unknown: true, fresh: true}};
  // added: titrant delivered in total (mL); refilled: the part of it from earlier fills, so the burette reading is
  // added − refilled. points: the logged [mL, pH] data. endpoint: {v, pH, name} or null.
  var added = 0, refilled = 0, flow = "closed", points = [], lastLog = 0, endpoint = null, shown = false, colorName = "";
  function reading() { return Math.round((added - refilled) * 1e6) / 1e6; }
  function pHnow() { return redox ? NaN : M.pH(setup, added); }
  // The flask's color now: {color, name, baseName}. baseName leaves out the purple of a drop that is still fading.
  function colorNow() {
    if (redox) return M.redoxColor(setup, added, flash);
    var c = M.color(setup.indicator, pHnow());
    c.baseName = c.name;
    return c;
  }

  // ---------- Setup ----------
  function speciesLabel(s) {
    var kind = s.type === "acid" ? (s.strong ? "{name}, {formula} (strong acid)" : "{name}, {formula} (weak acid)") : (s.strong ? "{name}, {formula} (strong base)" : "{name}, {formula} (weak base)");
    return t(kind, {name: s.name, formula: s.formula});
  }
  // The analyte, concentration and volume menus follow the mode.
  function redoxLabel(s) { return t(s.id === "fe2" ? "{name}, {formula} (acidified)" : "{name}, {formula}", {name: s.name, formula: s.formula}); }
  function fillSetup() {
    ["analyte", "ca", "ct", "va"].forEach(function (id) { clear($(id)); });
    if (redox) {
      option($("analyte"), M.REDOX.ANALYTE.id, redoxLabel(M.REDOX.ANALYTE));
      M.REDOX.CONCENTRATIONS.forEach(function (c) { option($("ca"), String(c), M.fmt(c, 3) + " M"); });
      M.REDOX.TITRANT_CONCENTRATIONS.forEach(function (c) { option($("ct"), String(c), M.fmt(c, 4) + " M"); });
      M.REDOX.VOLUMES.forEach(function (v) { option($("va"), String(v), M.fmt(v) + " mL"); });
    } else {
      M.ANALYTES.forEach(function (id) { option($("analyte"), id, speciesLabel(M.species(id))); });
      M.CONCENTRATIONS.forEach(function (c) { option($("ca"), String(c), M.fmt(c, 3) + " M"); option($("ct"), String(c), M.fmt(c, 3) + " M"); });
      M.VOLUMES.forEach(function (v) { option($("va"), String(v), M.fmt(v) + " mL"); });
    }
    option($("ca"), "unknown", t("Unknown (find it)"));
  }
  // An indicator as the Indicator menu shows it: its name and color change range.
  function indicatorLabel(id) {
    var ind = M.indicator(id);
    return ind.range ? t("{name} (pH {low} to {high})", {name: ind.name, low: M.fmt(ind.range[0], 1), high: M.fmt(ind.range[1], 1)}) : ind.name;
  }
  M.INDICATORS.forEach(function (ind) { option($("indicator"), ind.id, indicatorLabel(ind.id)); });
  function titrantOptions() {
    clear($("titrant"));
    if (redox) { option($("titrant"), M.REDOX.TITRANT.id, redoxLabel(M.REDOX.TITRANT)); setup.titrant = M.REDOX.TITRANT.id; return; }
    var list = M.TITRANTS[M.species(setup.analyte).type];
    list.forEach(function (id) { option($("titrant"), id, speciesLabel(M.species(id))); });
    if (list.indexOf(setup.titrant) < 0) setup.titrant = list[0];
  }
  function drawUnknown() {
    var range = redox ? M.REDOX.UNKNOWN : M.UNKNOWN;
    setup.ca = Math.round((range.min + Math.random() * (range.max - range.min)) * 1000) / 1000;
  }
  function showSetup() {
    titrantOptions();
    $("setup-now").textContent = setupText();
    $("analyte").value = setup.analyte;
    $("ca").value = unknown ? "unknown" : String(setup.ca);
    $("va").value = String(setup.va);
    $("titrant").value = setup.titrant;
    $("ct").value = String(setup.ct);
    if (redox) {
      $("indicator-text").textContent = t("No indicator is needed. Permanganate is its own indicator: MnO₄⁻ is purple and Mn²⁺ is nearly colorless.");
      $("reaction").textContent = t("Reaction: {equation}", {equation: M.redoxReaction()});
      return;
    }
    $("indicator").value = setup.indicator;
    $("indicator-text").textContent = M.indicatorText(setup.indicator);
    $("reaction").textContent = t("Reaction: {equation}", {equation: M.reaction(setup)});
  }
  function setupText() {
    if (redox) return t(unknown ? "{va} mL of an unknown concentration of acidified iron(II) sulfate with {ct} M potassium permanganate" : "{va} mL of {ca} M acidified iron(II) sulfate with {ct} M potassium permanganate", {va: M.fmt(setup.va), ca: M.fmt(setup.ca, 3), ct: M.fmt(setup.ct, 4)});
    var a = M.species(setup.analyte), b = M.species(setup.titrant);
    var values = {va: M.fmt(setup.va), ca: M.fmt(setup.ca, 3), analyte: a.lower, ct: M.fmt(setup.ct, 3), titrant: b.lower, indicator: M.indicator(setup.indicator).lower};
    return t(unknown ? "{va} mL of an unknown concentration of {analyte} with {ct} M {titrant}, {indicator}" : "{va} mL of {ca} M {analyte} with {ct} M {titrant}, {indicator}", values);
  }
  // True once the student has changed any setup control: a language link reloads the page and the setup is not carried over,
  // so the EN / ES links ask first even when nothing has been added yet.
  var setupEdited = false;
  ["analyte", "ca", "va", "titrant", "ct", "indicator"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      setupEdited = true;
      var value = $(id).value;
      if (id === "analyte" || id === "titrant" || id === "indicator") setup[id] = value;
      else if (id === "ca") { unknown = value === "unknown"; if (unknown) drawUnknown(); else setup.ca = Number(value); }
      else setup[id] = Number(value);
      if (id === "analyte" && unknown) drawUnknown();
      showSetup();
      if (id === "indicator") {
        var cleared = endpoint !== null && endpoint.indicator !== setup.indicator;
        // An endpoint was observed with one indicator, so it is not carried over to another.
        if (cleared) { endpoint = null; $("endpoint-text").textContent = t("Endpoint cleared because the indicator changed. Record it again with this indicator."); }
        colorName = M.color(setup.indicator, pHnow()).name; redraw();
        announce(M.indicatorText(setup.indicator) + (cleared ? " " + $("endpoint-text").textContent : ""));
        return;
      }
      restart();
      announce(t("New titration: {setup}. The burette is full and nothing has been added.", {setup: setupText()}));
    });
  });

  // ---------- The apparatus ----------
  // Burette from 0 mL at y 30 to 50 mL at y 230 (4 units per mL), stopcock at y 248, tip at 276. Flask base at 366.
  var BX = 120, ZERO = 30, PER_ML = 4, app = {};
  function buildApparatus() {
    var el = $("apparatus");
    clear(el, 1);
    var g = svg("g", {"aria-hidden": "true"});
    // Gradients and the soft glow filter used by the drawing below.
    var defs = svg("defs");
    function grad(id, x2, y2, stops) {
      var gr = svg("linearGradient", {id: id, x1: 0, y1: 0, x2: x2, y2: y2});
      stops.forEach(function (st) { gr.appendChild(svg("stop", {offset: st[0], "stop-color": st[1], "stop-opacity": st.length > 2 ? st[2] : 1})); });
      defs.appendChild(gr);
    }
    grad("zsa-ti-g-metal", 1, 0, [[0, "#5b6b8c"], [0.35, "#cdd8ee"], [0.6, "#8d9cbc"], [1, "#4a5878"]]);
    grad("zsa-ti-g-brass", 1, 0, [[0, "#9a6a1e"], [0.4, "#f6d27a"], [0.7, "#c8923a"], [1, "#7c5314"]]);
    grad("zsa-ti-g-titrant", 1, 0, [[0, "#5aa7ff"], [0.45, "#b9dcff"], [1, "#4b8fe8"]]);
    grad("zsa-ti-g-redox", 1, 0, [[0, "#9b3fc0"], [0.45, "#e0a6f2"], [1, "#8431a6"]]);
    grad("zsa-ti-g-sheen", 0, 1, [[0, "#ffffff", 0.38], [0.5, "#ffffff", 0.05], [1, "#000000", 0.28]]);
    grad("zsa-ti-g-glass", 1, 0, [[0, "#ffffff", 0.05], [0.18, "#ffffff", 0.34], [0.32, "#ffffff", 0.06], [1, "#ffffff", 0.14]]);
    var blur = svg("filter", {id: "zsa-ti-blur", x: "-50%", y: "-50%", width: "200%", height: "200%"});
    blur.appendChild(svg("feGaussianBlur", {stdDeviation: 9}));
    defs.appendChild(blur);
    g.appendChild(defs);
    // Stand: a weighted base plate, a polished rod and a brass clamp that grips the burette.
    app.glow = svg("ellipse", {cx: 120, cy: 362, rx: 84, ry: 13, class: "zsa-ti-glow", filter: "url(#zsa-ti-blur)"});
    g.appendChild(app.glow);
    g.appendChild(svg("rect", {x: 14, y: 362, width: 212, height: 12, rx: 5, class: "zsa-ti-base"}));
    g.appendChild(svg("rect", {x: 18, y: 363, width: 204, height: 2, rx: 1, class: "zsa-ti-base-shine"}));
    g.appendChild(svg("rect", {x: 29, y: 8, width: 8, height: 358, rx: 3, class: "zsa-ti-stand"}));
    g.appendChild(svg("rect", {x: 36, y: 118, width: 74, height: 9, rx: 3, class: "zsa-ti-stand"}));
    g.appendChild(svg("rect", {x: BX - 15, y: 110, width: 30, height: 24, rx: 6, class: "zsa-ti-clamp"}));
    g.appendChild(svg("circle", {cx: 41, cy: 122, r: 7, class: "zsa-ti-clamp"}));
    g.appendChild(svg("circle", {cx: 41, cy: 122, r: 2.5, class: "zsa-ti-screw"}));
    // Burette: the titrant column with a curved surface, glass with a bright edge, and a millilitre scale.
    app.titrant = svg("rect", {x: BX - 11, y: ZERO, width: 22, height: 210, class: "zsa-ti-titrant"});
    g.appendChild(app.titrant);
    app.meniscus = svg("ellipse", {cx: BX, cy: ZERO, rx: 11, ry: 2.2, class: "zsa-ti-meniscus"});
    g.appendChild(app.meniscus);
    g.appendChild(svg("rect", {x: BX - 12, y: 14, width: 24, height: 228, rx: 4, class: "zsa-ti-glass"}));
    g.appendChild(svg("rect", {x: BX - 9, y: 18, width: 4, height: 218, rx: 2, class: "zsa-ti-shine"}));
    for (var m = 0; m <= M.BURETTE; m++) {
      var y = ZERO + m * PER_ML, len = m % 10 === 0 ? 12 : m % 5 === 0 ? 8 : 4;
      g.appendChild(svg("line", {x1: BX + 12 - len, y1: y, x2: BX + 12, y2: y, class: "zsa-ti-grad"}));
      if (m % 10 === 0) g.appendChild(svg("text", {x: BX + 18, y: y + 4, class: "zsa-ti-grad-label"}, String(m)));
    }
    g.appendChild(svg("text", {x: BX + 18, y: 12, class: "zsa-ti-grad-label"}, "mL"));
    g.appendChild(svg("rect", {x: BX - 4, y: 242, width: 8, height: 14, class: "zsa-ti-glass"}));
    app.handle = svg("rect", {x: BX - 16, y: 245, width: 32, height: 6, rx: 3, class: "zsa-ti-handle"});
    g.appendChild(svg("circle", {cx: BX, cy: 248, r: 7.5, class: "zsa-ti-valve"}));
    g.appendChild(app.handle);
    g.appendChild(svg("path", {d: "M" + (BX - 3) + " 256L" + (BX - 1) + " 276H" + (BX + 1) + "L" + (BX + 3) + " 256Z", class: "zsa-ti-glass"}));
    app.stream = svg("line", {x1: BX, y1: 277, x2: BX, y2: 277, class: "zsa-ti-stream"});
    app.drop = svg("ellipse", {cx: BX, cy: 280, rx: 2.8, ry: 3.8, class: "zsa-ti-dropshape"});
    app.drop.setAttribute("visibility", "hidden");
    g.appendChild(app.stream);
    g.appendChild(app.drop);
    // The flask is one group, so swirling can move it (the redox mode); its stir bar and the pH probe and meter
    // belong to the acid-base mode and are hidden in the redox mode.
    app.flask = svg("g");
    g.appendChild(app.flask);
    app.liquid = svg("polygon", {points: "", class: "zsa-ti-liquid"});
    app.flask.appendChild(app.liquid);
    app.sheen = svg("polygon", {points: "", class: "zsa-ti-sheen"});
    app.flask.appendChild(app.sheen);
    app.surface = svg("ellipse", {cx: 120, cy: 330, rx: 30, ry: 3.4, class: "zsa-ti-surface"});
    app.flask.appendChild(app.surface);
    app.ripple = svg("ellipse", {cx: 120, cy: 330, rx: 6, ry: 1.6, class: "zsa-ti-ripple"});
    app.flask.appendChild(app.ripple);
    app.flask.appendChild(svg("path", {d: "M104 284V306L62 360Q59 368 68 368H172Q181 368 178 360L136 306V284Z", class: "zsa-ti-flask-glass"}));
    app.flask.appendChild(svg("path", {d: "M104 284V306L62 360Q59 368 68 368H172Q181 368 178 360L136 306V284", class: "zsa-ti-flask"}));
    app.flask.appendChild(svg("path", {d: "M100 312L76 350", class: "zsa-ti-flask-shine"}));
    app.flask.appendChild(svg("rect", {x: 100, y: 280, width: 40, height: 5, rx: 2.5, class: "zsa-ti-flask-lip"}));
    app.stirbar = svg("rect", {x: 108, y: 358, width: 24, height: 5, rx: 2.5, class: "zsa-ti-stirbar"});
    app.flask.appendChild(app.stirbar);
    // The pH probe enters the neck beside the tip, and its cable runs to the meter label.
    app.phParts = svg("g");
    g.appendChild(app.phParts);
    app.phParts.appendChild(svg("path", {d: "M131 350V200Q131 180 160 180H176", class: "zsa-ti-cable"}));
    app.phParts.appendChild(svg("rect", {x: 128, y: 300, width: 6, height: 52, rx: 3, class: "zsa-ti-probe"}));
    app.phParts.appendChild(svg("circle", {cx: 131, cy: 352, r: 3, class: "zsa-ti-probe-tip"}));
    app.phParts.appendChild(svg("rect", {x: 176, y: 160, width: 60, height: 40, rx: 8, class: "zsa-ti-meter"}));
    app.phParts.appendChild(svg("rect", {x: 181, y: 165, width: 50, height: 30, rx: 5, class: "zsa-ti-meter-screen"}));
    app.meter = svg("text", {x: 206, y: 187, "text-anchor": "middle", class: "zsa-ti-meter-text"}, "");
    app.phParts.appendChild(app.meter);
    app.phParts.appendChild(svg("text", {x: 206, y: 214, "text-anchor": "middle", class: "zsa-ti-grad-label"}, t("pH meter")));
    // Pointer-only grab areas (the buttons and keys do the same): the stopcock lever and the flask.
    g.appendChild(svg("circle", {cx: BX, cy: 248, r: 22, class: "zsa-ti-grab zsa-ti-grab-valve", "data-grab": "valve"}));
    g.appendChild(svg("rect", {x: 56, y: 296, width: 128, height: 76, rx: 18, class: "zsa-ti-grab zsa-ti-grab-flask", "data-grab": "flask"}));
    el.appendChild(g);
  }
  // Drag the stopcock lever to turn it (it snaps to closed, drop by drop, slow or fast); drag the flask side to side to swirl it.
  (function () {
    var el = $("apparatus"), active = null;
    var LEVELS = [["closed", 0], ["drops", 30], ["slow", 60], ["fast", 90]];
    function point(e) {
      var m = el.getScreenCTM(); if (!m) return null;
      var pt = el.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(m.inverse());
    }
    el.addEventListener("pointerdown", function (e) {
      var target = e.target && e.target.getAttribute && e.target.getAttribute("data-grab");
      if (!target || e.button > 0) return;
      active = {id: e.pointerId, kind: target, x: e.clientX, y: e.clientY, moved: false, node: e.target};
      if (e.target.setPointerCapture) { try { e.target.setPointerCapture(e.pointerId); } catch (err) { /* the drag still works without capture */ } }
      el.classList.add("zsa-ti-grabbing");
    });
    el.addEventListener("pointermove", function (e) {
      if (!active || e.pointerId !== active.id) return;
      if (active.kind === "valve") {
        var p = point(e); if (!p) return;
        var dx = p.x - BX, dy = p.y - 248;
        if (Math.abs(dx) + Math.abs(dy) < 6) return;
        var rot = ((Math.atan2(dy, dx) * 180 / Math.PI) % 180 + 180) % 180;
        if (rot > 90) rot = 180 - rot;
        var best = LEVELS[0];
        LEVELS.forEach(function (l) { if (Math.abs(l[1] - rot) < Math.abs(best[1] - rot)) best = l; });
        if (best[0] !== flow) setFlow(best[0]);
      } else {
        if (!active.moved && Math.abs(e.clientX - active.x) + Math.abs(e.clientY - active.y) < 8) return;
        active.moved = true;
        if (!swirling) setSwirl(true, true);
      }
    });
    function stop(e) {
      if (!active || (e && e.pointerId !== active.id)) return;
      if (active.kind === "flask" && swirling) setSwirl(false, true);
      active = null; el.classList.remove("zsa-ti-grabbing");
    }
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
    // A finger on the lever or the flask turns or swirls; it does not scroll the page.
    ["touchstart", "touchmove"].forEach(function (type) {
      el.addEventListener(type, function (e) { var n = e.target && e.target.getAttribute && e.target.getAttribute("data-grab"); if (n && e.cancelable) e.preventDefault(); }, {passive: false});
    });
  }());
  // The liquid in the flask: its level rises with the total volume, inside the flask's sloping sides.
  function liquidLevel() { return 362 - (14 + 34 * Math.min(1, (setup.va + added) / 150)); }
  function flaskX(y, side) {
    if (y <= 306) return side < 0 ? 105 : 135;
    var x = 105 - (y - 306) / 54 * 41;
    return side < 0 ? x : 240 - x;
  }
  var drop = null; // a falling drop: {start} in ms, or null
  function showApparatus(now) {
    var r = reading(), c = colorNow(), level = liquidLevel();
    app.phParts.setAttribute("visibility", redox ? "hidden" : "visible");
    app.stirbar.setAttribute("visibility", redox ? "hidden" : "visible");
    // A swirled flask moves from side to side (not with reduced motion, which keeps it still).
    app.flask.setAttribute("transform", swirling && !reduceMotion && now !== undefined ? "translate(" + (Math.sin(now / 70) * 3).toFixed(2) + " 0)" : "");
    app.titrant.setAttribute("y", String(ZERO + r * PER_ML));
    app.titrant.setAttribute("height", String(Math.max(0, 240 - ZERO - r * PER_ML)));
    app.meniscus.setAttribute("cy", String(ZERO + r * PER_ML));
    app.meniscus.setAttribute("visibility", r < M.BURETTE ? "visible" : "hidden");
    var pts = [[flaskX(level, -1), level], [flaskX(level, 1), level], [176, 360], [173, 365], [67, 365], [64, 360]];
    app.liquid.setAttribute("points", pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "));
    app.liquid.setAttribute("fill", c.color);
    app.sheen.setAttribute("points", app.liquid.getAttribute("points"));
    app.surface.setAttribute("cy", level.toFixed(1));
    app.surface.setAttribute("rx", ((flaskX(level, 1) - flaskX(level, -1)) / 2).toFixed(1));
    app.surface.setAttribute("fill", c.color);
    app.glow.setAttribute("fill", c.color);
    var rate = M.FLOWS.filter(function (f) { return f.id === flow; })[0].rate;
    app.handle.setAttribute("transform", "rotate(" + (flow === "closed" ? 0 : flow === "drops" ? 30 : flow === "slow" ? 60 : 90) + " " + BX + " 248)");
    var streaming = rate > M.DROP * 4;
    app.stream.setAttribute("y2", String(streaming ? level : 277));
    app.stream.setAttribute("class", "zsa-ti-stream" + (flow === "fast" ? " zsa-ti-stream-fast" : ""));
    if (drop && !reduceMotion && now !== undefined) {
      var f = Math.min(1, (now - drop.start) / 260);
      app.drop.setAttribute("cy", String(280 + f * (level - 284)));
      app.drop.setAttribute("visibility", f < 1 ? "visible" : "hidden");
      if (f >= 1) {
        drop = null;
        // A ring spreads where the drop lands.
        if (app.ripple.animate) {
          app.ripple.setAttribute("cy", level.toFixed(1));
          app.ripple.animate([{opacity: 0.9, transform: "scaleX(1)"}, {opacity: 0, transform: "scaleX(6)"}], {duration: 520, easing: "ease-out"});
        }
      }
    } else {
      app.drop.setAttribute("visibility", "hidden");
      // With reduced motion no drop is drawn, so none is left pending to keep the animation loop running.
      if (reduceMotion) drop = null;
    }
    if (redox) {
      $("apparatus-desc").textContent = t(swirling ? "Burette reading {r} mL, stopcock {flow}. The flask holds {v} mL of {color} solution and is being swirled." : "Burette reading {r} mL, stopcock {flow}. The flask holds {v} mL of {color} solution.",
        {r: M.fmt(r), flow: flowName(), v: M.fmt(setup.va + added), color: c.name});
      return;
    }
    app.meter.textContent = M.fmt(pHnow());
    $("apparatus-desc").textContent = t("Burette reading {r} mL, stopcock {flow}. The flask holds {v} mL of {color} solution. The pH meter reads {pH}.",
      {r: M.fmt(r), flow: flowName(), v: M.fmt(setup.va + added), color: c.name, pH: M.fmt(pHnow())});
  }
  // The stopcock setting in lowercase, for use inside a sentence.
  function flowName() { return M.FLOWS.filter(function (f) { return f.id === flow; })[0].lower; }

  // ---------- The graph ----------
  // Drawn at its own width (340 units tall), so its labels keep their real size on phones; redrawn when it changes.
  var G = {};
  function axisMax() {
    var top = Math.max(M.BURETTE, Math.ceil((added + 1e-9) / M.BURETTE) * M.BURETTE);
    if (shown) top = Math.max(top, Math.ceil(M.equivalence(setup) * 1.2 / M.BURETTE) * M.BURETTE);
    if (endpoint) top = Math.max(top, Math.ceil(endpoint.v / M.BURETTE) * M.BURETTE);
    return top;
  }
  function drawGraph() {
    var el = $("graph"), W = Math.round(Math.max(300, Math.min(900, el.clientWidth || 640))), H = 340;
    el.setAttribute("viewBox", "0 0 " + W + " " + H);
    G.width = el.clientWidth;
    var L = 44, R = W - 14, T = 14, B = H - 46, xmax = axisMax();
    var X = function (v) { return L + v / xmax * (R - L); }, Y = function (p) { return B - Math.max(0, Math.min(14, p)) / 14 * (B - T); };
    clear(el, 1);
    var axes = svg("g", {"aria-hidden": "true"});
    var ind = M.indicator(setup.indicator);
    if (ind.range) {
      axes.appendChild(svg("rect", {x: L, y: Y(ind.range[1]), width: R - L, height: Y(ind.range[0]) - Y(ind.range[1]), fill: M.color(ind.id, (ind.range[0] + ind.range[1]) / 2).color, class: "zsa-ti-band"}));
      axes.appendChild(svg("text", {x: L + 6, y: Y(ind.range[1]) + 14, class: "zsa-ti-band-label"}, ind.name));
    }
    for (var p = 0; p <= 14; p++) {
      axes.appendChild(svg("line", {x1: L, y1: Y(p), x2: R, y2: Y(p), class: p === 7 ? "zsa-ti-seven" : "zsa-ti-gridline"}));
      if (p % 2 === 0) axes.appendChild(svg("text", {x: L - 6, y: Y(p) + 4, "text-anchor": "end", class: "zsa-ti-tick"}, String(p)));
    }
    var step = xmax <= 50 ? 5 : xmax <= 100 ? 10 : 25, every = (R - L) / (xmax / step) < 36 ? 2 : 1;
    for (var v = 0, k = 0; v <= xmax + 1e-9; v += step, k++) {
      axes.appendChild(svg("line", {x1: X(v), y1: T, x2: X(v), y2: B, class: "zsa-ti-gridline"}));
      if (k % every === 0) axes.appendChild(svg("text", {x: X(v), y: B + 18, "text-anchor": "middle", class: "zsa-ti-tick"}, String(v)));
    }
    axes.appendChild(svg("line", {x1: L, y1: T, x2: L, y2: B, class: "zsa-ti-axis"}));
    axes.appendChild(svg("line", {x1: L, y1: B, x2: R, y2: B, class: "zsa-ti-axis"}));
    axes.appendChild(svg("text", {x: (L + R) / 2, y: H - 6, "text-anchor": "middle", class: "zsa-ti-axis-label"}, t("Volume of {formula} added (mL)", {formula: M.species(setup.titrant).formula})));
    axes.appendChild(svg("text", {x: 12, y: (T + B) / 2, "text-anchor": "middle", transform: "rotate(-90 12 " + (T + B) / 2 + ")", class: "zsa-ti-axis-label"}, "pH"));
    el.appendChild(axes);

    var marks = svg("g", {"aria-hidden": "true"});
    // A label beside a point: on the preferred side (1 right, −1 left) unless it would run past the plot, roughly
    // 7.2 units per character at 13 px. Narrow graphs get the short text.
    var narrow = W < 520;
    function label(x, y, long, short, side, cls) {
      var text = narrow ? short : long, width = text.length * 7.2;
      if (side > 0 && x + 8 + width > R) side = -1;
      else if (side < 0 && x - 8 - width < L) side = 1;
      var tx = side > 0 ? Math.min(x + 8, R - width) : Math.max(x - 8, L + width);
      marks.appendChild(svg("text", {x: tx, y: Math.max(T + 12, Math.min(B - 4, y)), "text-anchor": side > 0 ? "start" : "end", class: cls}, text));
    }
    if (shown) {
      // The curve rises for an acid in the flask and falls for a base, so labels go where it is not: above left of
      // the equivalence point and below right of the half-equivalence point when it rises, mirrored when it falls.
      var kp = M.keyPoints(setup), up = M.species(setup.analyte).type === "acid";
      marks.appendChild(svg("line", {x1: X(kp.veq), y1: T, x2: X(kp.veq), y2: B, class: "zsa-ti-key-line"}));
      marks.appendChild(svg("circle", {cx: X(kp.veq), cy: Y(kp.pHeq), r: 6, class: "zsa-ti-key-point"}));
      label(X(kp.veq), Y(kp.pHeq) + (up ? -10 : 20), t("Equivalence: {v} mL, pH {pH}", {v: M.fmt(kp.veq), pH: M.fmt(kp.pHeq)}), t("Equivalence, pH {pH}", {pH: M.fmt(kp.pHeq)}), -1, "zsa-ti-key-label");
      if (kp.weak) {
        marks.appendChild(svg("line", {x1: L, y1: Y(kp.pHhalf), x2: X(kp.half), y2: Y(kp.pHhalf), class: "zsa-ti-key-line"}));
        marks.appendChild(svg("line", {x1: X(kp.half), y1: Y(kp.pHhalf), x2: X(kp.half), y2: B, class: "zsa-ti-key-line"}));
        marks.appendChild(svg("rect", {x: X(kp.half) - 5, y: Y(kp.pHhalf) - 5, width: 10, height: 10, class: "zsa-ti-key-point"}));
        // For a weak base the pKa that pH equals belongs to its conjugate acid, so the label names it.
        var baseIon = up ? "" : M.species(setup.analyte).ion;
        label(X(kp.half), Y(kp.pHhalf) + (up ? 22 : -12), up ? t("Half-equivalence: pH = pKa = {pH}", {pH: M.fmt(kp.pHhalf)}) : t("Half-equivalence: pH = pKa of {ion} = {pH}", {ion: baseIon, pH: M.fmt(kp.pHhalf)}), up ? "pH = pKa = " + M.fmt(kp.pHhalf) : "pH = pKa of " + baseIon + " = " + M.fmt(kp.pHhalf), 1, "zsa-ti-key-label");
      }
    }
    var up0 = M.species(setup.analyte).type === "acid";
    if (endpoint) {
      marks.appendChild(svg("line", {x1: X(endpoint.v), y1: T, x2: X(endpoint.v), y2: B, class: "zsa-ti-endline"}));
      label(X(endpoint.v), T + 14, t("Endpoint {v} mL", {v: M.fmt(endpoint.v)}), t("Endpoint"), up0 ? -1 : 1, "zsa-ti-end-label");
    }
    if (points.length) {
      var line = points.map(function (q) { return X(q[0]).toFixed(1) + "," + Y(q[1]).toFixed(1); });
      line.push(X(added).toFixed(1) + "," + Y(pHnow()).toFixed(1));
      marks.appendChild(svg("polyline", {points: line.join(" "), class: "zsa-ti-data"}));
      points.forEach(function (q, i) {
        // Dots show where readings were logged; spread out ones show a fast stream skipped detail.
        if (points.length <= 400 || i % 2 === 0) marks.appendChild(svg("circle", {cx: X(q[0]).toFixed(1), cy: Y(q[1]).toFixed(1), r: 2, class: "zsa-ti-data-dot"}));
      });
      marks.appendChild(svg("circle", {cx: X(added).toFixed(1), cy: Y(pHnow()).toFixed(1), r: 5.5, class: "zsa-ti-now"}));
    }
    el.appendChild(marks);
    $("graph-desc").textContent = M.describe(setup, points, xmax, shown);
  }
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(function () {
      if (redox || $("graph").clientWidth === G.width) return;
      drawGraph();
    }).observe($("graph"));
  }

  // ---------- Showing the state ----------
  function show(now) {
    var p = pHnow(), c = colorNow();
    if (!redox) $("ph-value").textContent = M.fmt(p);
    $("v-value").textContent = M.fmt(added) + " mL";
    $("reading-value").textContent = M.fmt(reading()) + " mL";
    $("color-value").textContent = !redox && setup.indicator === "none" ? t("colorless (no indicator)") : c.name;
    root.querySelectorAll("[data-flow]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.flow === flow)); });
    $("refill").disabled = reading() === 0;
    var empty = reading() >= M.BURETTE - 1e-9;
    $("status").textContent = empty ? t("The burette is empty. Refill it to keep going.") : flow === "closed" ? t("Stopcock closed.") : t("Stopcock open: {flow}.", {flow: flowName()});
    showApparatus(now);
    if (!redox) drawGraph();
  }
  // redraw() after a change that affects the analysis too.
  function redraw() {
    show();
    if (shown) showKeyPoints();
    printSummary();
  }

  // ---------- Adding titrant ----------
  function log() {
    if (!redox) points.push([added, pHnow()]);
    lastLog = added;
  }
  // Adds dv mL (or what is left in the burette), logs a point when due, and reports a color change.
  function deliver(dv, isDrop) {
    var room = M.BURETTE - reading();
    if (room <= 1e-9) return false;
    added = Math.round((added + Math.min(dv, room)) * 1e6) / 1e6;
    // Each drop is a flash of purple that fades, or, once the iron(II) is gone, stays as a pale pink.
    if (redox) flash = Math.min(1, flash + Math.min(dv, room) / M.DROP);
    if (isDrop || added - lastLog >= M.LOG_STEP - 1e-9) log();
    var name = colorNow().baseName;
    if (name !== colorName && (redox || setup.indicator !== "none")) {
      colorName = name;
      if (flow !== "closed") announce(t("The solution turned {color} at {v} mL.", {color: name, v: M.fmt(added)}));
    }
    if (reading() >= M.BURETTE - 1e-9) {
      setFlow("closed", true);
      announce(t("The burette is empty at {v} mL added. Refill it to keep going.", {v: M.fmt(added)}));
    }
    return true;
  }
  function stateValues() { return {v: M.fmt(added), pH: M.fmt(pHnow()), color: colorNow().name}; }
  function noColor() { return !redox && setup.indicator === "none"; }
  // The words after "{v} mL added": the pH too in the acid-base mode, the color alone in the redox mode.
  function closedText() {
    if (redox) return t("Stopcock closed at {v} mL added, {color}.", stateValues());
    return t(noColor() ? "Stopcock closed at {v} mL added, pH {pH}." : "Stopcock closed at {v} mL added, pH {pH}, {color}.", stateValues());
  }

  // One animation loop at most: frameId is the pending frame, cancelled whenever the loop is not needed, and a new
  // frame is only requested when none is pending.
  var frameId = 0, last = 0, dropClock = 0;
  function rate() { return M.FLOWS.filter(function (f) { return f.id === flow; })[0].rate; }
  function loop() { if (!frameId) { last = 0; frameId = window.requestAnimationFrame(tick); } }
  function tick(now) {
    frameId = 0;
    // Real time, but at most 0.1 s per frame, so a stalled tab does not jump ahead.
    var dt = last ? Math.min(now - last, 100) / 1000 : 0;
    last = now;
    if (flow === "drops") {
      dropClock += dt;
      var every = M.DROP / rate();
      while (dropClock >= every && flow === "drops") { dropClock -= every; deliver(M.DROP, true); drop = {start: now}; }
    } else if (flow !== "closed") deliver(rate() * dt, false);
    if (redox && flash > 0) {
      var before = flash;
      flash = M.redoxFade(setup, added, swirling, flash, dt);
      // Said once, when the purple of the last drops is gone with the stopcock closed.
      if (before >= 0.1 && flash < 0.1 && flow === "closed") {
        var now2 = colorNow();
        announce(t(now2.pink ? "The color stays. The solution is {color}." : "The purple faded. The solution is {color}.", {color: now2.baseName}));
      }
    }
    show(now);
    if (flow !== "closed" || drop || flash > 0 || (swirling && !reduceMotion)) frameId = window.requestAnimationFrame(tick);
  }
  function setFlow(id, quiet) {
    if (id !== "closed" && reading() >= M.BURETTE - 1e-9) { announce(t("The burette is empty. Refill it first.")); return; }
    var was = flow;
    flow = id;
    dropClock = 0;
    if (id === "closed" && was !== "closed") {
      if (added > lastLog) log();
      if (!quiet) announce(closedText());
      printSummary();
    } else if (id !== "closed" && !quiet) announce(t("Stopcock open: {flow}.", {flow: flowName()}));
    if (id !== "closed") loop();
    show();
  }
  M.FLOWS.forEach(function (f) {
    var b = node("button", "zsa-ti-flow", f.label);
    b.type = "button";
    b.dataset.flow = f.id;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () { setFlow(f.id); });
    $("flows").appendChild(b);
  });
  $("drop").addEventListener("click", function () {
    if (!deliver(M.DROP, true)) { announce(t("The burette is empty. Refill it first.")); return; }
    drop = {start: window.performance.now()};
    loop();
    show();
    printSummary();
    announce(redox ? t("One drop. {v} mL added, {color}.", stateValues()) : t(noColor() ? "One drop. {v} mL added, pH {pH}." : "One drop. {v} mL added, pH {pH}, {color}.", stateValues()));
  });
  $("refill").addEventListener("click", function () {
    setFlow("closed", true);
    refilled = added;
    show();
    announce(t("Burette refilled to 0.00 mL. {v} mL added so far.", {v: M.fmt(added)}));
  });
  // Swirling mixes each drop in at once, so its purple fades sooner; a flask left alone is slow to mix.
  function setSwirl(on, quiet) {
    swirling = on;
    $("swirl").setAttribute("aria-pressed", String(on));
    if (!quiet) announce(t(on ? "Swirling the flask." : "Stopped swirling."));
    loop();
    show();
  }
  $("swirl").addEventListener("click", function () { setSwirl(!swirling); });
  document.addEventListener("visibilitychange", function () { last = 0; });

  // ---------- The mode ----------
  // The texts that change with the mode, as the page was written (the acid-base wording, in the page language) and
  // the redox wording. Everything else on the page is shared.
  var TEXT = {
    "toolbar-note": "25 °C. Acidified iron(II) sulfate and potassium permanganate. One drop is 0.05 mL.",
    "endpoint-help": "When the first pale pink stays after swirling, record the endpoint.",
    "questions-title": "From your data",
    "analysis-eyebrow": "3. Analyze",
    "reflect-eyebrow": "4. Make sense of it",
    "reflect-title": "What does the color tell you?",
    "reflect-prompt": "Add drops and watch how long each purple lasts. Swirl, then leave the flask still, and compare.",
    "reflection-help": "Why does each drop's purple fade at first? Why does a pale pink that lasts mark the endpoint? Why is no indicator needed? How does the 5 to 1 ratio change your calculation?",
    "reflection-label": "Explain using evidence from your data."
  };
  var original = {};
  Object.keys(TEXT).forEach(function (id) { original[id] = $(id).textContent; });
  var originalPlaceholder = $("reflection").placeholder;
  option($("mode"), "acidbase", t("Acid-base titration"));
  option($("mode"), "redox", t("Redox titration (iron(II) with permanganate)"));
  // Changes the mode's state only: each mode keeps its own setup, hidden unknown and reflection. A mode's unknown is drawn
  // the first time it is entered; a round trip restores the same sample (a Lab check question may have fixed it).
  function enterMode(id) {
    kept[mode] = {setup: setup, unknown: unknown, reflection: $("reflection").value};
    mode = id;
    redox = id === "redox";
    setup = kept[id].setup;
    unknown = kept[id].unknown;
    if (unknown && kept[id].fresh) { drawUnknown(); kept[id].fresh = false; }
    $("reflection").value = kept[id].reflection || "";
    mirrorReflection();
    // Keep the mode in the address so a language link opens the same experiment (nothing the student entered is added).
    try {
      var u = new URL(window.location.href);
      if (redox) u.searchParams.set("mode", "redox"); else u.searchParams.delete("mode");
      window.history.replaceState(null, "", u.href);
    } catch (err) { /* keep the address as it is */ }
  }
  // Shows the mode: what is hidden, the words that differ and the Lab check for it.
  function applyModeUI() {
    root.classList.toggle("zsa-ti-redox", redox);
    $("mode").value = mode;
    ["indicator", "indicator-label", "ph-item", "graphcard", "csv"].forEach(function (id) { $(id).hidden = redox; });
    $("indicator-text").hidden = false;
    $("acid-note").hidden = !redox;
    $("swirl").hidden = !redox;
    $("acid-note").textContent = redox ? t("The iron(II) sulfate solution is acidified with dilute sulfuric acid, H₂SO₄.") : "";
    root.querySelector("#zsa-tlc-check").hidden = redox;
    root.querySelector("#zsa-trlc-check").hidden = !redox;
    Object.keys(TEXT).forEach(function (id) { $(id).textContent = redox ? t(TEXT[id]) : original[id]; });
    $("reflection").placeholder = redox ? t("I notice... The color shows... This means...") : originalPlaceholder;
  }
  $("mode").addEventListener("change", function () {
    enterMode($("mode").value);
    fillSetup();
    applyModeUI();
    showSetup();
    restart();
    announce(t("Mode changed. New titration: {setup}. The burette is full and nothing has been added.", {setup: setupText()}));
  });

  // ---------- Starting over ----------
  function restart() {
    flow = "closed";
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    drop = null;
    added = 0; refilled = 0; points = []; lastLog = 0; endpoint = null; shown = false; flash = 0;
    swirling = false;
    $("swirl").setAttribute("aria-pressed", "false");
    log();
    colorName = colorNow().baseName;
    $("endpoint-text").textContent = t("No endpoint recorded yet.");
    $("feedback").hidden = true;
    $("keypoints").hidden = true;
    $("show").setAttribute("aria-pressed", "false");
    $("show").textContent = t("Show key points");
    buildQuestions();
    redraw();
  }
  $("restart").addEventListener("click", function () {
    restart();
    announce(t("Started over with the same solutions. The burette is full and nothing has been added."));
  });

  // ---------- Analysis ----------
  $("endpoint").addEventListener("click", function () {
    if (added === 0) { announce(t("Add titrant before you record an endpoint.")); $("endpoint-text").textContent = t("Add titrant before you record an endpoint."); return; }
    var p = pHnow(), c = colorNow();
    endpoint = {v: added, pH: p, name: c.name, indicator: setup.indicator};
    var text = t(noColor() ? "Endpoint recorded at {v} mL (pH {pH})." : "Endpoint recorded at {v} mL (pH {pH}, {color}).", {v: M.fmt(added), pH: M.fmt(p), color: endpoint.name});
    // Redox: the reading is kept, with a different note for a drop still fading, no lasting pink yet, a pale pink that
    // lasts (the endpoint) and a settled pink or purple (past it) (2A-03).
    if (redox) text = t(c.fresh ? "Endpoint recorded at {v} mL ({color}). A drop is still fading, so wait for the color to settle and check it again." :
      !c.pink ? "Endpoint recorded at {v} mL ({color}). The endpoint is the first pale pink that lasts, so check the color again." :
      c.over ? "Endpoint recorded at {v} mL ({color}). That is past the endpoint: the first pale pink that lasts came earlier. Start over and go one drop at a time near the end." :
      "Endpoint recorded at {v} mL ({color}).", {v: M.fmt(added), color: c.name});
    $("endpoint-text").textContent = text;
    redraw();
    announce(text);
  });
  function buildQuestions() {
    var box = $("questions");
    clear(box);
    (redox ? M.redoxQuestions : M.questions)(setup, unknown).forEach(function (q) {
      var lab = node("label", "zsa-ti-question");
      lab.appendChild(node("span", "", q.unit ? t("{label} ({unit})", {label: q.label, unit: q.unit}) : q.label));
      var input = node("input", "zsa-ti-input");
      input.type = "number";
      input.step = "any";
      input.dataset.question = q.id;
      lab.appendChild(input);
      box.appendChild(lab);
    });
  }
  $("check").addEventListener("click", function () {
    var answers = {};
    root.querySelectorAll("[data-question]").forEach(function (input) {
      var raw = input.value.trim();
      answers[input.dataset.question] = raw === "" ? null : Number(raw);
    });
    var results = (redox ? M.redoxCheck : M.check)(setup, unknown, answers), box = $("feedback");
    clear(box);
    box.appendChild(node("h3", "", t("Your answers")));
    results.forEach(function (r) { box.appendChild(node("p", r.ok ? "zsa-ti-ok" : "zsa-ti-notyet", r.text)); });
    box.hidden = false;
    var right = results.filter(function (r) { return r.ok; }).length;
    announce(t("{right} of {total} correct.", {right: right, total: results.length}) + " " + results.map(function (r) { return r.text; }).join(" "));
  });
  // Key points in the redox mode: the balanced equation, the equivalence volume, the moles on each side and the
  // concentration, and where the student's endpoint fell.
  function showRedoxKeyPoints() {
    var box = $("keypoints"), kp = M.redoxKeyPoints(setup);
    clear(box);
    box.appendChild(node("h3", "", t("Key points")));
    var dl = node("dl", "zsa-ti-keylist");
    function row(term, value) { dl.appendChild(node("dt", "", term)); dl.appendChild(node("dd", "", value)); }
    row(t("Balanced equation"), M.redoxReaction());
    row(t("Equivalence point"), M.fmt(kp.veq) + " mL");
    row(t("MnO₄⁻ added at equivalence"), M.fmt(kp.nMn, 3) + " mmol");
    row(t("Fe²⁺ in the flask"), t("{n} mmol (5 × {mn} mmol)", {n: M.fmt(kp.nFe, 3), mn: M.fmt(kp.nMn, 3)}));
    if (unknown) row(t("Analyte concentration"), M.fmt(setup.ca, 3) + " M");
    if (endpoint) {
      var diff = endpoint.v - kp.veq, endValues = {v: M.fmt(endpoint.v), diff: M.fmt(Math.abs(diff))};
      row(t("Your endpoint"), t(Math.abs(diff) < 0.005 ? "{v} mL, at the equivalence point" : diff < 0 ? "{v} mL, {diff} mL before the equivalence point" : "{v} mL, {diff} mL after the equivalence point", endValues));
    }
    box.appendChild(dl);
    box.appendChild(node("p", "", M.redoxInsight(setup)));
    box.hidden = false;
  }
  function showKeyPoints() {
    if (redox) { showRedoxKeyPoints(); return; }
    var box = $("keypoints"), kp = M.keyPoints(setup), a = M.species(setup.analyte);
    clear(box);
    box.appendChild(node("h3", "", t("Key points")));
    var dl = node("dl", "zsa-ti-keylist");
    function row(term, value) { dl.appendChild(node("dt", "", term)); dl.appendChild(node("dd", "", value)); }
    row(t("Equivalence point"), M.fmt(kp.veq) + " mL, pH " + M.fmt(kp.pHeq));
    if (kp.weak) {
      var halfValues = {v: M.fmt(kp.half), pH: M.fmt(kp.pHhalf), ion: a.ion, pKa: M.fmt(kp.pKa)};
      row(t("Half-equivalence point"), t(a.type === "base" ? "{v} mL, pH {pH} (pKa of {ion} = {pKa})" : "{v} mL, pH {pH} (pKa = {pKa})", halfValues));
    }
    row(t("Starting pH"), M.fmt(kp.start));
    if (unknown) row(t("Analyte concentration"), M.fmt(setup.ca, 3) + " M");
    if (endpoint) {
      var diff = endpoint.v - kp.veq, endValues = {v: M.fmt(endpoint.v), diff: M.fmt(Math.abs(diff))};
      row(t("Your endpoint"), t(Math.abs(diff) < 0.005 ? "{v} mL, at the equivalence point" : diff < 0 ? "{v} mL, {diff} mL before the equivalence point" : "{v} mL, {diff} mL after the equivalence point", endValues));
    }
    box.appendChild(dl);
    box.appendChild(node("p", "", M.judgeIndicator(setup, setup.indicator).text));
    box.appendChild(node("p", "", M.insight(setup)));
    box.hidden = false;
  }
  $("show").addEventListener("click", function () {
    shown = !shown;
    $("show").setAttribute("aria-pressed", String(shown));
    $("show").textContent = shown ? t("Hide key points") : t("Show key points");
    if (!shown) $("keypoints").hidden = true;
    redraw();
    if (shown && redox) announce(t("Key points shown. Equivalence at {v} mL.", {v: M.fmt(M.redoxEquivalence(setup))}));
    else if (shown) {
      var kp = M.keyPoints(setup);
      var keyValues = {v: M.fmt(kp.veq), pH: M.fmt(kp.pHeq), half: M.fmt(kp.half), halfPH: M.fmt(kp.pHhalf)};
      announce(t(kp.weak ? "Key points shown. Equivalence at {v} mL, pH {pH}. Half-equivalence at {half} mL, pH {halfPH}." : "Key points shown. Equivalence at {v} mL, pH {pH}.", keyValues));
    } else announce(t("Key points hidden."));
  });

  // ---------- Reflection, printing and data ----------
  function printSummary() {
    var values = {setup: setupText(), v: M.fmt(added), pH: M.fmt(pHnow()), end: endpoint ? M.fmt(endpoint.v) : ""};
    if (redox) { $("print-summary").textContent = t(endpoint ? "Titration: {setup}. Titrant added: {v} mL. Endpoint: {end} mL." : "Titration: {setup}. Titrant added: {v} mL.", values); return; }
    $("print-summary").textContent = t(endpoint ? "Titration: {setup}. Titrant added: {v} mL, pH {pH}. Endpoint: {end} mL." : "Titration: {setup}. Titrant added: {v} mL, pH {pH}.", values);
  }
  // A print copy of the reflection: a text area prints only its visible lines, a paragraph prints all of it.
  function mirrorReflection() { $("print-reflection").textContent = $("reflection").value; }
  $("reflection").addEventListener("input", mirrorReflection);
  // The run lives only in memory, so the EN / ES links ask before a reload once there is work to lose.
  if (i18n && i18n.guard) i18n.guard(function () {
    var answered = Array.prototype.some.call(root.querySelectorAll("[data-question]"), function (input) { return input.value !== ""; });
    var other = kept[redox ? "acidbase" : "redox"];
    return setupEdited || added > 0 || !!endpoint || answered || $("reflection").value.trim() !== "" || !!(other && other.reflection && other.reflection.trim() !== "");
  });
  window.addEventListener("beforeprint", function () { printSummary(); mirrorReflection(); });
  $("print").addEventListener("click", function () { printSummary(); mirrorReflection(); window.print(); });

  $("csv").addEventListener("click", function () {
    var data = points.slice();
    if (added > lastLog) data.push([added, pHnow()]);
    var url = URL.createObjectURL(new Blob([M.csv(data)], {type: "text/csv"}));
    var link = node("a");
    link.href = url;
    link.download = "zornscience-titration-data.csv";
    link.hidden = true;
    root.appendChild(link);
    link.click();
    root.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    announce(data.length === 1 ? t("Titration data downloaded as zornscience-titration-data.csv: {one} reading of volume and pH.", {one: data.length}) : t("Titration data downloaded as zornscience-titration-data.csv: {n} readings of volume and pH.", {n: data.length}));
  });

  // ---------- The Lab check ----------
  // labcheck.js sets the lab up for each question through this event and fills its numbers from the same model.
  root.addEventListener("zsa-ti:request-lab", function (event) {
    event.detail.receive({
      model: M,
      // s = {mode, analyte, ca, va, titrant, ct, indicator, unknown}; mode is "redox" or left out for the acid-base mode. ca is the analyte concentration in M; with unknown: true
      // the menu shows Unknown (find it) and ca is the hidden value, so the Lab check's unknown is fixed. The flask then
      // starts over as a new setup does: stopcock closed, nothing added, no endpoint, answers and key points cleared.
      setup: function (s) {
        var want = s.mode === "redox" ? "redox" : "acidbase";
        if (want !== mode) { enterMode(want); fillSetup(); applyModeUI(); }
        ["analyte", "titrant", "indicator"].forEach(function (k) { setup[k] = s[k]; });
        ["ca", "va", "ct"].forEach(function (k) { setup[k] = Number(s[k]); });
        unknown = !!s.unknown;
        showSetup();
        restart();
      },
      // The lab's number format (two decimals unless asked, a true minus sign) and an indicator's menu label.
      format: {fmt: M.fmt},
      indicatorLabel: indicatorLabel
    });
  });

  // ---------- Deep links and the back link ----------
  var params = new URLSearchParams(window.location.search);
  (function () {
    var raw = params.get("from");
    if (!raw) return;
    try {
      var u = new URL(raw);
      if (u.protocol !== "https:" || u.hostname !== "zornscience.org" || u.port || u.username || u.password) return;
      $("back").href = u.href;
    } catch (err) { /* not a URL: keep the default link */ }
  }());
  if (params.get("mode") === "redox") enterMode("redox");
  (function () {
    if (redox) {
      var rca = params.get("ca"), rct = Number(params.get("ct")), rva = Number(params.get("va"));
      if (rca === "unknown") unknown = true;
      else if (M.REDOX.CONCENTRATIONS.indexOf(Number(rca)) >= 0) { setup.ca = Number(rca); unknown = false; }
      if (M.REDOX.TITRANT_CONCENTRATIONS.indexOf(rct) >= 0) setup.ct = rct;
      if (M.REDOX.VOLUMES.indexOf(rva) >= 0) setup.va = rva;
      if (unknown) drawUnknown();
      return;
    }
    var an = params.get("analyte");
    if (M.ANALYTES.indexOf(an) >= 0) setup.analyte = an;
    var list = M.TITRANTS[M.species(setup.analyte).type], ti = params.get("titrant");
    setup.titrant = list.indexOf(ti) >= 0 ? ti : list[0];
    var ca = params.get("ca"), ct = Number(params.get("ct")), va = Number(params.get("va")), ind = params.get("indicator");
    if (ca === "unknown") unknown = true;
    else if (M.CONCENTRATIONS.indexOf(Number(ca)) >= 0) setup.ca = Number(ca);
    if (M.CONCENTRATIONS.indexOf(ct) >= 0) setup.ct = ct;
    if (M.VOLUMES.indexOf(va) >= 0) setup.va = va;
    if (M.indicator(ind)) setup.indicator = ind;
    if (unknown) drawUnknown();
  }());
  fillSetup();
  buildApparatus();
  applyModeUI();
  showSetup();
  // On a phone the setup is folded under one line that says what it is, so the bench is the first thing on screen; from
  // 760 px it is always open. Opening it by hand stays open until the screen size crosses that line.
  (function () {
    var fold = $("fold"), small = window.matchMedia ? window.matchMedia("(max-width: 759px)") : null;
    if (!fold || !small) return;
    function sync() { fold.open = !small.matches; }
    sync();
    if (small.addEventListener) small.addEventListener("change", sync);
  }());
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does. Near the screen edge the page scrolls.
  (function () {
    var PAIRS = [{"from": "#zsa-ti-drop, #zsa-ti-swirl, #zsa-ti-refill", "to": "#zsa-ti-apparatus"}];
    if (!document.addEventListener) return;
    var drag = null, edgeY = 0, edgeRaf = 0;
    function lang() { return /^es/i.test(document.documentElement.lang || ""); }
    function tip(el) { el.setAttribute("data-zsa-dd-hint", lang() ? "Arrastra el botón al equipo" : "Drag the button onto the equipment"); }
    function edgeStep() { edgeRaf = 0; if (!edgeY) return; window.scrollBy(0, edgeY); edgeRaf = requestAnimationFrame(edgeStep); }
    function edge(y) { if (y === null) { edgeY = 0; return; } edgeY = y < 80 ? -18 : (y > window.innerHeight - 80 ? 18 : 0); if (edgeY && !edgeRaf) edgeRaf = requestAnimationFrame(edgeStep); }
    function inside(el, e) { var r = el.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }
    function end() {
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); window.removeEventListener("blur", up);
      edge(null);
      if (drag) { if (drag.ghost) drag.ghost.remove(); drag.zone.classList.remove("zsa-dd-drop", "zsa-dd-hot"); }
      var d = drag; drag = null; return d;
    }
    function move(e) {
      if (!drag) return;
      if (!drag.ghost) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        var g = document.createElement("div"); g.className = "zsa-dd-ghost"; g.textContent = drag.b.textContent.trim(); document.body.appendChild(g);
        drag.ghost = g; drag.zone.classList.add("zsa-dd-drop");
      }
      drag.ghost.style.setProperty("--gx", e.clientX + "px"); drag.ghost.style.setProperty("--gy", e.clientY + "px");
      drag.zone.classList.toggle("zsa-dd-hot", inside(drag.zone, e)); edge(e.clientY);
    }
    function up(e) {
      var d = drag, hit = d && d.ghost && e.type === "pointerup" && inside(d.zone, e); end();
      if (hit && !d.b.disabled && d.b.isConnected !== false) d.b.click();
      // After a real drag the browser still sends its own click to the button: swallow it so a drop does the step once
      // and a drag released over the button's old place does nothing.
      if (d && d.ghost) {
        var swallow = function (ev) { ev.preventDefault(); ev.stopImmediatePropagation(); window.removeEventListener("click", swallow, true); };
        window.addEventListener("click", swallow, true);
        setTimeout(function () { window.removeEventListener("click", swallow, true); }, 120);
      }
    }
    document.addEventListener("pointerdown", function (e) {
      if (drag || e.button > 0 || !e.target || !e.target.closest) return;
      for (var i = 0; i < PAIRS.length; i++) {
        var b = e.target.closest(PAIRS[i].from), zone = b && document.querySelector(PAIRS[i].to);
        if (b && zone && !b.disabled) {
          tip(zone); drag = {b: b, zone: zone, x: e.clientX, y: e.clientY, ghost: null};
          document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); window.addEventListener("blur", up);
          return;
        }
      }
    });
    PAIRS.forEach(function (p) { var z = document.querySelector(p.to); if (z) tip(z); });
  }());
  restart();
}());
