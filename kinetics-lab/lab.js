// Kinetics and Collision Theory Sandbox: the page. The conditions, the particle box on a canvas, the readouts, the
// live concentration graph with earlier runs, the energy profile and collision energy charts, the questions, the
// reflection, printing, CSV export, deep links and the live region. The model and the text are in sim.js, reached
// through a "zsa-kn:request-model" event on the root (no globals).
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="kinetics-lab"]');
  if (!root) return;
  var M;
  root.dispatchEvent(new CustomEvent("zsa-kn:request-model", {detail: {receive: function (value) { M = value; }}}));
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
  function $(id) { return root.querySelector("#zsa-kn-" + id); }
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
  function announce(text) {
    var live = $("live");
    live.textContent = "";
    // A fresh node after a tick, so the same words twice are still read.
    window.setTimeout(function () { live.textContent = text; }, 50);
  }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fmt = M.fmt;

  // ---------- State ----------
  // settings: the conditions for the current run and the next. run: the model's run. earlier: up to 3 finished runs
  // kept on the graph, oldest first, each with its number. flashes: collisions still being drawn, in run time.
  var settings = {conc: M.CONC.value, T: M.TEMP.value, ea: M.EA.value, catalyst: false, volume: M.VOLUME.value, form: "mixed"};
  var run = null, runNumber = 0, earlier = [], playing = !reduceMotion, flashes = [], halfTold = false;

  // ---------- Conditions ----------
  var SLIDERS = {
    temp: {spec: M.TEMP, key: "T", text: function (v) { return fmt(v, 0) + " K"; }, spoken: function (v) { return t("{v} kelvin", {v: fmt(v, 0)}); }},
    conc: {spec: M.CONC, key: "conc", text: function (v) { return fmt(v, 2) + " M"; }, spoken: function (v) { return t("{v} molar, {n} particles each of A and B", {v: fmt(v, 2), n: M.particles(v)}); }},
    ea: {spec: M.EA, key: "ea", text: function (v) { return fmt(v, 1) + " kJ/mol"; }, spoken: function (v) { return t("{v} kilojoules per mole", {v: fmt(v, 1)}); }},
    volume: {spec: M.VOLUME, key: "volume", text: function (v) { return fmt(v, 2) + " L"; }, spoken: function (v) { return t("{v} liters, {p} times the pressure of the full box", {v: fmt(v, 2), p: fmt(M.pressureRatio(v), 2)}); }}
  };
  Object.keys(SLIDERS).forEach(function (id) {
    var s = SLIDERS[id], input = $(id);
    input.min = String(s.spec.min);
    input.max = String(s.spec.max);
    input.step = String(s.spec.step);
  });
  function showSettings() {
    Object.keys(SLIDERS).forEach(function (id) {
      var s = SLIDERS[id], v = settings[s.key];
      $(id).value = String(v);
      $(id + "-out").textContent = s.text(v);
      $(id).setAttribute("aria-valuetext", s.spoken(v));
    });
    var cat = $("catalyst");
    cat.setAttribute("aria-pressed", String(settings.catalyst));
    cat.textContent = settings.catalyst ? t("Remove the catalyst") : t("Add a catalyst");
    $("catalyst-text").textContent = settings.catalyst
      ? t("Catalyst in the box: Ea is lowered from {from} to {to} kJ/mol.", {from: fmt(settings.ea, 1), to: fmt(M.effectiveEa(settings.ea, true), 1)})
      : t("A catalyst offers a pathway with half the activation energy.");
    $("form").value = settings.form;
    $("form-text").textContent = M.formText(settings);
    $("volume-text").textContent = M.volumeText(settings);
  }
  function sliderValue(id) {
    var s = SLIDERS[id].spec, v = Number($(id).value);
    return Math.round(v / s.step) * s.step;
  }
  $("temp").addEventListener("input", function () {
    settings.T = Math.round(sliderValue("temp"));
    showSettings();
    if (!run.doneAt) M.setTemperature(run, settings.T);
    changed();
  });
  $("ea").addEventListener("input", function () {
    settings.ea = Math.round(sliderValue("ea") * 10) / 10;
    showSettings();
    if (!run.doneAt) M.setBarrier(run, settings.ea, settings.catalyst);
    changed();
  });
  // Concentration sets the number of particles, so a new value starts a new run, once the slider is let go and the
  // value has settled (arrow keys change it a step at a time).
  // The volume and how A starts work the same way.
  var concTimer = 0;
  function startSettled() {
    window.clearTimeout(concTimer);
    concTimer = window.setTimeout(function () {
      if (settings.conc === run.start.conc && settings.volume === run.start.volume && settings.form === run.start.form && run.t === 0) return;
      newRun();
    }, 300);
  }
  ["conc", "volume"].forEach(function (id) {
    $(id).addEventListener("input", function () {
      settings[id] = Math.round(sliderValue(id) * 100) / 100;
      showSettings();
    });
    $(id).addEventListener("change", startSettled);
  });
  $("form").addEventListener("change", function () {
    settings.form = $("form").value;
    showSettings();
    startSettled();
  });
  $("catalyst").addEventListener("click", function () {
    settings.catalyst = !settings.catalyst;
    showSettings();
    if (!run.doneAt) M.setBarrier(run, settings.ea, settings.catalyst);
    changed();
    var ea = M.effectiveEa(settings.ea, settings.catalyst);
    var v = {ea: fmt(ea, 1), pct: M.percent(M.fractionAbove(ea, settings.T))};
    announce(settings.catalyst ? t("Catalyst added. Ea is now {ea} kJ/mol, so {pct} of collisions have enough energy.", v) : t("Catalyst removed. Ea is back to {ea} kJ/mol, so {pct} of collisions have enough energy.", v));
  });
  // Announcements for the sliders wait until the value settles, so dragging is not read out step by step.
  var settleTimer = 0;
  ["temp", "ea"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(function () {
        var ea = M.effectiveEa(settings.ea, settings.catalyst);
        var v = {T: fmt(settings.T, 0), ea: fmt(settings.ea, 1), cat: fmt(ea, 1)};
        announce((id === "temp" ? t("Temperature {T} K.", v) : settings.catalyst ? t("Activation energy {ea} kJ/mol, {cat} with the catalyst.", v) : t("Activation energy {ea} kJ/mol.", v)) +
          " " + t("{pct} of collisions have enough energy to react.", {pct: M.percent(M.fractionAbove(ea, settings.T))}));
      }, 400);
    });
  });
  // After a change of temperature, Ea or the catalyst: the box, the energy charts and the graph's marks.
  function changed() {
    drawBox();
    drawEnergy();
    drawGraph();
    showReadouts();
    printSummary();
  }

  // ---------- Runs ----------
  function seed() { return Math.floor(Math.random() * 4294967296); }
  function newRun(quiet) {
    var kept = false;
    if (run && run.t >= 1) {
      run.number = runNumber;
      earlier.push(run);
      if (earlier.length > 3) earlier.shift();
      kept = true;
    }
    runNumber++;
    run = M.createRun(settings, seed());
    flashes = [];
    halfTold = false;
    showEarlier();
    if (playing) loop();
    show();
    if (!quiet) announce(t("New run {n}: {settings}, {count} A and {count} B particles.", {n: runNumber, settings: M.settingsText(settings), count: run.n0}) +
      (kept ? " " + t("Run {n} is kept on the graph.", {n: runNumber - 1}) : "") + (playing ? "" : " " + t("Press Play to start.")));
  }
  $("new").addEventListener("click", function () { newRun(); });
  $("play").addEventListener("click", function () {
    if (run.doneAt !== null) { playing = true; newRun(); return; }
    playing = !playing;
    if (playing) { loop(); announce(t("Running.")); }
    else announce(t("Paused at {t} s.", {t: fmt(run.t, 1)}) + " " + summary());
    show();
  });
  function summary() {
    var r = M.rates(run);
    var a = {a: fmt(M.conc(run.nA, run), 2)};
    return (M.isSolid(run.settings) ? t("[B] is {a} M.", a) : t("[A] is {a} M.", a)) + " " + t("{wins} of {hits} A-B collisions have been successful.", {wins: run.successes, hits: run.collisions}) + " " +
      t("Recently {hits} collisions and {wins} successful collisions per second.", {hits: fmt(r.collisions, 0), wins: fmt(r.successes, 1)});
  }

  // One animation loop at most: frameId is the pending frame, and a new frame is only requested when none is pending.
  // It runs only while the box and graph or the energy charts are in view: scrolled fully out of view, the run waits
  // (still playing) and goes on from the same moment when they are back.
  var frameId = 0, last = 0, lastLogLength = 0, lastSlow = -1, labIn = true, energyIn = true;
  function shown() { return labIn || energyIn || boxIn; }
  function loop() { if (!frameId && shown()) { last = 0; frameId = window.requestAnimationFrame(tick); } }
  function tick(now) {
    frameId = 0;
    if (!playing || !shown()) return;
    // Real time, but at most 0.1 s per frame, so a stalled tab does not jump ahead.
    var dt = last ? Math.min(now - last, 100) / 1000 : 0;
    last = now;
    var events = M.step(run, dt);
    events.forEach(function (e) { flashes.push({x: e.x, y: e.y, ok: e.ok, t: run.t}); });
    if (run.halfAt !== null && !halfTold) {
      halfTold = true;
      announce(t("Half of A has reacted at {t} s.", {t: fmt(run.halfAt, 1)}));
      showStatus();
    }
    if (run.doneAt !== null) {
      playing = false;
      announce(run.nA === 0 ? t("All of A has reacted at {t} s.", {t: fmt(run.doneAt, 1)}) : t("The run stopped at 10 minutes.") + " " + summary());
      show();
      return;
    }
    drawBox();
    showReadouts();
    if (run.log.length !== lastLogLength) drawGraph();
    // The energy bars, the box's description and the print line twice a second at most.
    if (Math.floor(run.t * 2) !== lastSlow) { lastSlow = Math.floor(run.t * 2); drawEnergy(); describeBox(); printSummary(); }
    frameId = window.requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", function () { last = 0; });

  // ---------- The box ----------
  var boxIn = false;
  var canvas = $("canvas"), ctx = canvas.getContext("2d"), view = {w: 0, h: 0, dpr: 1};
  function resize() {
    var rect = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!rect.width || !rect.height) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    view = {w: rect.width, h: rect.height, dpr: dpr};
    drawBox();
  }
  var COLORS = {a: ["#cfe4ff", "#4c97ff", "#1748b5"], b: ["#ffd9b8", "#fb8a3c", "#b4470c"], p: ["#c4ffe4", "#2fcf94", "#04724c"],
    hit: "#a9bbd1", win: "#ffb020", glow: "#fff0b3", gold: "#e8c25a"};
  // One picture of each kind of particle, drawn once at the box's size and stamped wherever a particle is: a shaded
  // ball for A and C, a ring with a pale middle for B and D, so the kinds differ in shape as well as color.
  var stamps = [], stampSize = 0;
  function makeStamps(r) {
    stampSize = r;
    stamps = [["a", true], ["b", false], ["p", true], ["p", false]].map(function (k) {
      var size = Math.ceil((r + 1) * 2 * view.dpr), el = document.createElement("canvas"), g = el.getContext("2d"), m = r + 1, tones = COLORS[k[0]];
      el.width = el.height = size;
      g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      var shade = g.createRadialGradient(m - r * 0.35, m - r * 0.4, r * 0.1, m, m, r);
      shade.addColorStop(0, tones[0]);
      shade.addColorStop(0.45, tones[1]);
      shade.addColorStop(1, k[1] ? tones[2] : tones[1]);
      g.beginPath();
      g.arc(m, m, r, 0, 2 * Math.PI);
      g.fillStyle = shade;
      g.fill();
      if (!k[1]) {
        g.beginPath();
        g.arc(m, m, r * 0.5, 0, 2 * Math.PI);
        g.fillStyle = "#ffffff";
        g.fill();
      }
      return el;
    });
  }
  function drawBox() {
    if (!view.w || !run) return;
    var c = ctx, s = view.w / M.BOX.w, r = M.RADIUS * s, i;
    if (stampSize !== r) makeStamps(r);
    c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    c.clearRect(0, 0, view.w, view.h);
    // A catalyst: fine gold grains that stay where they are.
    if (settings.catalyst) {
      c.fillStyle = COLORS.gold;
      for (i = 0; i < 46; i++) {
        var gx = 8 + (i * 0.7549) % 1 * (M.BOX.w - 20), gy = 8 + (i * 0.5698) % 1 * (M.BOX.h - 20);
        if (gx > run.width - 8) continue;
        c.fillRect(gx * s, gy * s, 3.4 * s, 3.4 * s);
      }
    }
    // A smaller volume: the steel piston fills the box from the right, with a thick head where it meets the particles.
    if (run.width < M.BOX.w) {
      var edge = run.width * s, steel = function (y, tall, tones) {
        var g = c.createLinearGradient(0, y, 0, y + tall);
        tones.forEach(function (color, k) { g.addColorStop(k / (tones.length - 1), color); });
        return g;
      };
      c.fillStyle = "#1b2430";
      c.fillRect(edge, 0, view.w - edge, view.h);
      c.fillStyle = steel(view.h / 2 - 17 * s, 34 * s, ["#7d8794", "#f1f3f6", "#8b95a2", "#4d5661"]);
      c.fillRect(edge, view.h / 2 - 17 * s, view.w - edge, 34 * s);
      c.fillStyle = steel(0, view.h, ["#78828f", "#e4e8ed", "#a5aeb9", "#5a636f"]);
      c.fillRect(edge, 0, 26 * s, view.h);
      c.fillStyle = "#2a323d";
      c.fillRect(edge + 8 * s, 0, 3 * s, view.h);
      c.fillRect(edge + 15 * s, 0, 3 * s, view.h);
    }
    // Collisions first, under the particles: a gray ring for a bounce (0.25 s), an amber burst for a reaction (0.6 s).
    flashes = flashes.filter(function (f) { return run.t - f.t < (f.ok ? 0.6 : 0.25); });
    flashes.forEach(function (f) {
      var k = (run.t - f.t) / (f.ok ? 0.6 : 0.25), x = f.x * s, y = f.y * s;
      c.globalAlpha = 1 - k;
      c.beginPath();
      if (f.ok) {
        c.arc(x, y, r * (1.3 + 2 * k), 0, 2 * Math.PI);
        c.fillStyle = COLORS.glow;
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = COLORS.win;
      } else {
        c.arc(x, y, r * (0.8 + 0.9 * k), 0, 2 * Math.PI);
        c.lineWidth = 2;
        c.strokeStyle = COLORS.hit;
      }
      c.stroke();
    });
    c.globalAlpha = 1;
    var side = (r + 1) * 2;
    for (i = 0; i < run.n; i++) c.drawImage(stamps[run.kind[i]], run.x[i] * s - r - 1, run.y[i] * s - r - 1, side, side);
    showFrame();
  }
  // The apparatus around the box: a glass cylinder between steel ends, the piston's rod and handle on the right, a
  // thermometer on the left and a heating plate below. Only what a setting moves is written again.
  var frame = {};
  function shape(g, tag, attrs, cls) {
    attrs.class = cls;
    var el = svg(tag, attrs);
    g.appendChild(el);
    return el;
  }
  function buildFrame() {
    var el = $("frame"), defs = svg("defs"), i;
    [["steel", ["#68727f", "#eef1f4", "#9aa4b0", "#4a535e"]], ["plate", ["#3a4656", "#1d2733"]], ["room", ["#17304f", "#0c1a2e"]]].forEach(function (c) {
      var g = svg("linearGradient", {id: "zsa-kn-" + c[0], x1: 0, y1: 0, x2: 0, y2: 1});
      c[1].forEach(function (color, k) { g.appendChild(svg("stop", {offset: k / (c[1].length - 1), "stop-color": color})); });
      defs.appendChild(g);
    });
    el.appendChild(defs);
    // The heating plate and its coil.
    shape(el, "rect", {x: 104, y: 434, width: 632, height: 26, rx: 6}, "zsa-kn-plate");
    frame.glow = shape(el, "rect", {x: 112, y: 427, width: 616, height: 12, rx: 6}, "zsa-kn-heat");
    frame.coil = shape(el, "path", {d: "M124 447" + new Array(20).join("q8 -9 16 0t16 0") + ""}, "zsa-kn-coil");
    // The piston's rod and handle.
    frame.rod = svg("g");
    shape(frame.rod, "rect", {x: -120, y: 201, width: 132, height: 34}, "zsa-kn-steel");
    shape(frame.rod, "rect", {x: 8, y: 172, width: 20, height: 92, rx: 8}, "zsa-kn-grip");
    el.appendChild(frame.rod);
    // The glass cylinder and its steel ends.
    shape(el, "rect", {x: 112, y: 10, width: 616, height: 416, rx: 10}, "zsa-kn-glass");
    shape(el, "rect", {x: 98, y: 2, width: 22, height: 432, rx: 5}, "zsa-kn-steel");
    shape(el, "rect", {x: 720, y: 2, width: 22, height: 432, rx: 5}, "zsa-kn-steel");
    shape(el, "rect", {x: 738, y: 190, width: 14, height: 56, rx: 3}, "zsa-kn-steel");
    [22, 412].forEach(function (y) { [109, 731].forEach(function (x) { shape(el, "circle", {cx: x, cy: y, r: 4.5}, "zsa-kn-bolt"); }); });
    // The thermometer, from 200 K to 600 K.
    shape(el, "rect", {x: 40, y: 26, width: 20, height: 340, rx: 10}, "zsa-kn-tube");
    shape(el, "circle", {cx: 50, cy: 378, r: 21}, "zsa-kn-tube");
    shape(el, "circle", {cx: 50, cy: 378, r: 15}, "zsa-kn-fill");
    frame.fill = shape(el, "rect", {x: 45, width: 10}, "zsa-kn-fill");
    for (i = 0; i <= 4; i++) {
      var y = 340 - i * 72;
      shape(el, "line", {x1: 62, y1: y, x2: 72, y2: y}, "zsa-kn-notch");
      if (i % 2 === 0) el.appendChild(svg("text", {x: 36, y: y + 5, "text-anchor": "end", class: "zsa-kn-notch-label"}, String(M.TEMP.min + i * (M.TEMP.max - M.TEMP.min) / 4)));
    }
    el.appendChild(svg("text", {x: 50, y: 422, "text-anchor": "middle", class: "zsa-kn-notch-label"}, "K"));
  }
  function showFrame() {
    if (!frame.fill) buildFrame();
    var warm = (settings.T - M.TEMP.min) / (M.TEMP.max - M.TEMP.min), key = settings.T + " " + run.width;
    if (key === frame.key) return;
    frame.key = key;
    var top = 340 - 288 * warm;
    frame.fill.setAttribute("y", top.toFixed(1));
    frame.fill.setAttribute("height", (368 - top).toFixed(1));
    frame.glow.setAttribute("opacity", (0.15 + 0.85 * warm).toFixed(2));
    frame.coil.setAttribute("stroke", "hsl(" + Math.round(8 + 32 * warm) + " " + Math.round(35 + 65 * warm) + "% " + Math.round(34 + 28 * warm) + "%)");
    frame.rod.setAttribute("transform", "translate(" + Math.round(770 + 76 * (2 * run.width / M.BOX.w - 1)) + " 0)");
  }
  function describeBox() { canvas.setAttribute("aria-label", M.describeBox(run)); }
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(resize).observe(canvas);

  // On phones the box comes first in the conditions card, with the temperature slider and the play controls under it.
  // A separate observer entry keeps the simulation running here, above the graph.
  var phone = matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
  var chamber = $("chamber"), actions = root.querySelector(".zsa-kn-actions");
  var slider = $("temp").parentElement;
  function placeBox() {
    var active = document.activeElement;
    if (phone.matches) { $("setup-title").after(chamber); slider.after(actions); }
    else root.querySelector(".zsa-kn-bar").after(chamber, actions);
    // The thermometer and the piston's handle need a wide screen: a phone shows the cylinder and the heating plate.
    $("frame").setAttribute("viewBox", phone.matches ? "94 0 652 466" : "0 0 880 466");
    chamber.classList.toggle("zsa-kn-narrow", phone.matches);
    resize();
    if (actions.contains(active)) active.focus();
    showBox();
  }
  function showBox() {
    if (!phone.matches) return;
    var playback = actions.contains(document.activeElement);
    if (!playback && document.activeElement !== $("temp")) return;
    var top = canvas.getBoundingClientRect().top - 8;
    var bottom = Math.max(canvas.getBoundingClientRect().bottom, (playback ? actions : slider).getBoundingClientRect().bottom) + 8;
    if (bottom - top > innerHeight) {
      document.activeElement.scrollIntoView({block: "nearest", behavior: "instant"});
      return;
    }
    if (top < 0 || bottom > innerHeight) {
      window.scrollBy({top: top < 0 ? top : bottom - innerHeight, behavior: "instant"});
    }
  }
  phone.addEventListener("change", placeBox);
  matchMedia("(orientation: landscape)").addEventListener("change", showBox);
  root.addEventListener("focusin", function (event) {
    if (event.target.matches(":focus-visible")) showBox();
  });
  $("temp").addEventListener("input", showBox);
  actions.addEventListener("click", showBox);
  if (phone.matches) placeBox();

  // ---------- Readouts ----------
  // Each readout is written only when its text changes.
  function put(id, text) { var el = $(id); if (el.textContent !== text) el.textContent = text; }
  function showReadouts() {
    var r = M.rates(run);
    put("time-value", fmt(run.t, 1) + " s");
    put("a-value", fmt(M.conc(run.nA, run), 2) + " M");
    put("hits-value", fmt(r.collisions, 0) + " /s");
    put("wins-value", fmt(r.successes, 1) + " /s");
    put("pct-value", r.collisions ? M.percent(r.successes / r.collisions) : t("none yet"));
    put("rate-value", fmt(r.rate, 3) + " M/s");
  }
  // The line under the buttons. It keeps the time when half of A had reacted, running or paused, because the
  // worksheet asks for it.
  function showStatus() {
    var status;
    if (run.doneAt !== null) status = run.nA === 0 ? t("All of A has reacted at {t} s. Press Play for a new run.", {t: fmt(run.doneAt, 1)}) : t("The run stopped at 10 minutes. Press Play for a new run.");
    else if (playing) status = run.halfAt !== null ? t("Running. Half of A had reacted at {t} s.", {t: fmt(run.halfAt, 1)}) : t("Running.");
    else if (reduceMotion && run.t === 0) status = t("Paused because your device asks for less motion. Press Play to run.");
    else status = t("Paused.") + (run.halfAt !== null ? " " + t("Half of A had reacted at {t} s.", {t: fmt(run.halfAt, 1)}) : "");
    $("status").textContent = status;
  }
  // A solid has no concentration, so with a solid the page names [B] alone.
  function showNames() {
    var solid = M.isSolid(run.settings);
    put("a-name", solid ? "[B]" : "[A] = [B]");
    put("a-key", solid ? "[B]" : "[A] = [B]");
    // The [B] line takes the color of the B particles.
    root.querySelector(".zsa-kn-graphcard").classList.toggle("zsa-kn-solid", solid);
    put("earlier-title", solid || earlier.some(function (r) { return M.isSolid(r.settings); }) ? t("Earlier runs ([B] only)") : t("Earlier runs ([A] only)"));
  }
  function show() {
    showNames();
    $("play").textContent = playing ? t("Pause") : t("Play");
    showStatus();
    drawBox();
    describeBox();
    showReadouts();
    drawGraph();
    drawEnergy();
    printSummary();
  }

  // ---------- The graph ----------
  // Drawn at its own width (320 units tall), so its labels keep their real size on phones; redrawn when it changes.
  // The width is read once and then kept up to date by the ResizeObserver below, since reading it right after the
  // readouts change would make the browser lay out the page again in every frame.
  var G = {};
  function lastTime(r) { return r.log[r.log.length - 1][0]; }
  function drawGraph() {
    var el = $("graph");
    if (G.width === undefined) G.width = el.clientWidth;
    var W = Math.round(Math.max(280, Math.min(900, G.width || 640))), H = 320;
    el.setAttribute("viewBox", "0 0 " + W + " " + H);
    lastLogLength = run.log.length;
    var all = earlier.concat([run]);
    var tmax = Math.max.apply(null, all.map(function (r) { return Math.max(lastTime(r), r.t); }));
    var xmax = Math.max(30, Math.ceil((tmax + 1e-9) / 30) * 30);
    var ymax = Math.max(0.2, Math.ceil(Math.max.apply(null, all.map(function (r) { return M.conc(r.n0, r); })) * 5 - 1e-9) / 5);
    var L = 48, R = W - 14, T = 14, B = H - 46;
    var X = function (t) { return L + t / xmax * (R - L); }, Y = function (c) { return B - c / ymax * (B - T); };
    clear(el, 1);
    var axes = svg("g", {"aria-hidden": "true"});
    for (var c = 0; c <= ymax + 1e-9; c += 0.1) {
      var major = Math.round(c * 10) % (ymax > 0.6 ? 2 : 1) === 0;
      axes.appendChild(svg("line", {x1: L, y1: Y(c), x2: R, y2: Y(c), class: "zsa-kn-gridline"}));
      if (major) axes.appendChild(svg("text", {x: L - 6, y: Y(c) + 4, "text-anchor": "end", class: "zsa-kn-tick"}, fmt(c, 1)));
    }
    var step = xmax <= 60 ? 10 : xmax <= 180 ? 30 : xmax <= 360 ? 60 : 120, every = (R - L) / (xmax / step) < 36 ? 2 : 1;
    for (var tt = 0, k = 0; tt <= xmax + 1e-9; tt += step, k++) {
      axes.appendChild(svg("line", {x1: X(tt), y1: T, x2: X(tt), y2: B, class: "zsa-kn-gridline"}));
      if (k % every === 0) axes.appendChild(svg("text", {x: X(tt), y: B + 18, "text-anchor": "middle", class: "zsa-kn-tick"}, String(tt)));
    }
    axes.appendChild(svg("line", {x1: L, y1: T, x2: L, y2: B, class: "zsa-kn-axis"}));
    axes.appendChild(svg("line", {x1: L, y1: B, x2: R, y2: B, class: "zsa-kn-axis"}));
    axes.appendChild(svg("text", {x: (L + R) / 2, y: H - 6, "text-anchor": "middle", class: "zsa-kn-axis-label"}, t("Time (s)")));
    axes.appendChild(svg("text", {x: 12, y: (T + B) / 2, "text-anchor": "middle", transform: "rotate(-90 12 " + (T + B) / 2 + ")", class: "zsa-kn-axis-label"}, t("Concentration (M)")));
    el.appendChild(axes);

    var marks = svg("g", {"aria-hidden": "true"});
    // A line through logged entries (at most about 1000 drawn), plus the current moment for the current run.
    function line(r, col, current) {
      var every = Math.max(1, Math.ceil(r.log.length / 1000)), pts = [];
      r.log.forEach(function (e, i) { if (i % every === 0 || i === r.log.length - 1) pts.push(X(e[0]).toFixed(1) + "," + Y(M.conc(e[col], r)).toFixed(1)); });
      if (current && r.t > lastTime(r)) pts.push(X(r.t).toFixed(1) + "," + Y(M.conc(col === 1 ? r.nA : r.n0 - r.nA, r)).toFixed(1));
      return pts.join(" ");
    }
    earlier.forEach(function (r, i) {
      marks.appendChild(svg("polyline", {points: line(r, 1, false), class: "zsa-kn-old zsa-kn-old-" + (i + 1)}));
      var e = r.log[r.log.length - 1];
      marks.appendChild(svg("text", {x: Math.min(R - 4, X(e[0]) + 4), y: Math.max(T + 12, Y(M.conc(e[1], r)) - 6), "text-anchor": X(e[0]) + 40 > R ? "end" : "start", class: "zsa-kn-old-label"}, t("Run {n}", {n: r.number})));
    });
    run.marks.forEach(function (m, i) {
      marks.appendChild(svg("line", {x1: X(m.t), y1: T, x2: X(m.t), y2: B, class: "zsa-kn-markline"}));
      var wide = X(m.t) + 6 + m.text.length * 6.8 > R;
      marks.appendChild(svg("text", {x: X(m.t) + (wide ? -4 : 4), y: T + 12 + (i % 3) * 15, "text-anchor": wide ? "end" : "start", class: "zsa-kn-mark-label"}, m.text));
    });
    marks.appendChild(svg("polyline", {points: line(run, 2, true), class: "zsa-kn-line-c"}));
    marks.appendChild(svg("polyline", {points: line(run, 1, true), class: "zsa-kn-line-a"}));
    marks.appendChild(svg("circle", {cx: X(run.t).toFixed(1), cy: Y(M.conc(run.nA, run)).toFixed(1), r: 5, class: "zsa-kn-now"}));
    el.appendChild(marks);
    $("graph-desc").textContent = M.describeGraph(run, xmax, ymax, earlier);
  }
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(function () {
      var w = $("graph").clientWidth;
      if (w === G.width) return;
      G.width = w;
      if (run) drawGraph();
    }).observe($("graph"));
  }
  if (typeof IntersectionObserver !== "undefined") {
    var labCards = root.querySelector(".zsa-kn-lab"), seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.target === canvas) boxIn = e.isIntersecting;
        else if (e.target === labCards) labIn = e.isIntersecting;
        else energyIn = e.isIntersecting;
      });
      if (playing) loop();
    });
    seen.observe(labCards);
    seen.observe(canvas);
    seen.observe(root.querySelector(".zsa-kn-energy"));
  }
  function showEarlier() {
    var list = $("runs");
    clear(list);
    earlier.forEach(function (r, i) {
      var li = node("li");
      var key = svg("svg", {width: 28, height: 10, "aria-hidden": "true", focusable: "false"});
      key.appendChild(svg("line", {x1: 1, y1: 5, x2: 27, y2: 5, class: "zsa-kn-old zsa-kn-old-" + (i + 1)}));
      li.appendChild(key);
      var v = {n: r.number, run: M.runText(r), half: r.halfAt === null ? "" : fmt(r.halfAt, 1), t: fmt(lastTime(r), 1)};
      li.appendChild(document.createTextNode(r.halfAt !== null ? t("Run {n}: {run}. Half of A used up at {half} s.", v) : t("Run {n}: {run}. Less than half of A used up in {t} s.", v)));
      list.appendChild(li);
    });
    $("earlier").hidden = earlier.length === 0;
  }
  $("clear").addEventListener("click", function () {
    earlier = [];
    showEarlier();
    showNames();
    drawGraph();
    announce(t("Earlier runs cleared from the graph."));
    $("new").focus();
  });

  // ---------- Energy charts ----------
  function drawEnergy() {
    var s = settings, ea = M.effectiveEa(s.ea, s.catalyst), f = M.fractionAbove(ea, s.T);
    // The energy profile: reactants at 0, products at ΔH, the barrier at Ea (dashed lower path with a catalyst).
    var el = $("profile");
    clear(el, 1);
    var lo = M.DH - 4, hi = M.EA.max + 8, L = 30, R = 312, T = 14, B = 186;
    var Y = function (e) { return B - (e - lo) / (hi - lo) * (B - T); };
    var g = svg("g", {"aria-hidden": "true"});
    function path(peak) {
      return "M44 " + Y(0) + "H96C134 " + Y(0) + " 142 " + Y(peak) + " 170 " + Y(peak) + "C198 " + Y(peak) + " 208 " + Y(M.DH) + " 246 " + Y(M.DH) + "H300";
    }
    g.appendChild(svg("line", {x1: L, y1: T, x2: L, y2: B, class: "zsa-kn-axis"}));
    g.appendChild(svg("line", {x1: L, y1: B, x2: R, y2: B, class: "zsa-kn-axis"}));
    g.appendChild(svg("text", {x: 12, y: (T + B) / 2, "text-anchor": "middle", transform: "rotate(-90 12 " + (T + B) / 2 + ")", class: "zsa-kn-axis-label"}, t("Energy")));
    g.appendChild(svg("text", {x: (L + R) / 2, y: B + 20, "text-anchor": "middle", class: "zsa-kn-axis-label"}, t("Reaction progress")));
    g.appendChild(svg("line", {x1: 44, y1: Y(0), x2: 300, y2: Y(0), class: "zsa-kn-level"}));
    g.appendChild(svg("path", {d: path(s.ea), class: "zsa-kn-curve"}));
    if (s.catalyst) g.appendChild(svg("path", {d: path(ea), class: "zsa-kn-curve-cat"}));
    g.appendChild(svg("text", {x: 46, y: Y(0) - 8, class: "zsa-kn-chart-label"}, "A + B"));
    g.appendChild(svg("text", {x: 298, y: Y(M.DH) - 8, "text-anchor": "end", class: "zsa-kn-chart-label"}, "C + D"));
    g.appendChild(svg("text", {x: 298, y: Y(M.DH) + 16, "text-anchor": "end", class: "zsa-kn-chart-label"}, "ΔH = " + fmt(M.DH, 0) + " kJ/mol"));
    g.appendChild(svg("line", {x1: 170, y1: Y(0) - 2, x2: 170, y2: Y(ea) + 7, class: "zsa-kn-arrow"}));
    g.appendChild(svg("path", {d: "M164 " + (Y(ea) + 8) + "L170 " + Y(ea) + "L176 " + (Y(ea) + 8) + "Z", class: "zsa-kn-arrowhead"}));
    g.appendChild(svg("text", {x: 40, y: T + 10, class: "zsa-kn-chart-strong"}, s.catalyst ? t("Ea = {ea} kJ/mol with the catalyst", {ea: fmt(ea, 1)}) : "Ea = " + fmt(ea, 1) + " kJ/mol"));
    if (s.catalyst) g.appendChild(svg("text", {x: 40, y: T + 26, class: "zsa-kn-cat-label"}, t("Without it: {ea} kJ/mol", {ea: fmt(s.ea, 1)})));
    el.appendChild(g);
    var pv = {ea: fmt(s.ea, 1), cat: fmt(ea, 1), dh: fmt(-M.DH, 0)};
    $("profile-desc").textContent = s.catalyst
      ? t("Energy profile. The reactants A + B climb a barrier of {ea} kJ/mol, or {cat} kJ/mol by the catalyst's pathway, and end as C + D, {dh} kJ/mol lower.", pv)
      : t("Energy profile. The reactants A + B climb a barrier of {ea} kJ/mol and end as C + D, {dh} kJ/mol lower.", pv);

    // Collision energies: e^(−E/RT)/RT from 0 to 20 kJ/mol, the share at or above Ea shaded, and this run's bars.
    el = $("dist");
    clear(el, 1);
    L = 30; R = 312; T = 14; B = 186;
    var emax = M.BINS, ymax = 1 / M.RT(M.TEMP.min), rt = M.RT(s.T);
    var X = function (e) { return L + e / emax * (R - L); };
    Y = function (p) { return B - Math.min(1, p / ymax) * (B - T); };
    g = svg("g", {"aria-hidden": "true"});
    var total = run.bins.reduce(function (a, b) { return a + b; }, 0);
    if (total) {
      run.bins.forEach(function (n, i) {
        if (!n) return;
        var h = B - Y(n / total);
        g.appendChild(svg("rect", {x: X(i) + 1, y: B - h, width: X(1) - X(0) - 2, height: h, class: i >= ea ? "zsa-kn-bar zsa-kn-bar-win" : "zsa-kn-bar"}));
      });
    }
    var tail = ["M" + X(ea).toFixed(1) + " " + B], curve = [];
    for (var e = 0; e <= emax + 1e-9; e += 0.25) {
      var p = Math.exp(-e / rt) / rt;
      curve.push((e === 0 ? "M" : "L") + X(e).toFixed(1) + " " + Y(p).toFixed(1));
      if (e >= ea) tail.push("L" + X(e).toFixed(1) + " " + Y(p).toFixed(1));
    }
    tail.splice(1, 0, "L" + X(ea).toFixed(1) + " " + Y(Math.exp(-ea / rt) / rt).toFixed(1));
    tail.push("L" + X(emax).toFixed(1) + " " + B + "Z");
    g.appendChild(svg("path", {d: tail.join(""), class: "zsa-kn-tail"}));
    g.appendChild(svg("path", {d: curve.join(""), class: "zsa-kn-curve"}));
    for (var tk = 0; tk <= emax; tk += 5) g.appendChild(svg("text", {x: X(tk), y: B + 16, "text-anchor": "middle", class: "zsa-kn-tick"}, String(tk)));
    g.appendChild(svg("line", {x1: L, y1: T, x2: L, y2: B, class: "zsa-kn-axis"}));
    g.appendChild(svg("line", {x1: L, y1: B, x2: R, y2: B, class: "zsa-kn-axis"}));
    g.appendChild(svg("text", {x: 12, y: (T + B) / 2, "text-anchor": "middle", transform: "rotate(-90 12 " + (T + B) / 2 + ")", class: "zsa-kn-axis-label"}, t("Share of collisions")));
    g.appendChild(svg("text", {x: (L + R) / 2, y: B + 32, "text-anchor": "middle", class: "zsa-kn-axis-label"}, t("Collision energy (kJ/mol)")));
    if (s.catalyst) g.appendChild(svg("line", {x1: X(s.ea), y1: T + 18, x2: X(s.ea), y2: B, class: "zsa-kn-ealine-old"}));
    g.appendChild(svg("line", {x1: X(ea), y1: T, x2: X(ea), y2: B, class: "zsa-kn-ealine"}));
    var right = X(ea) + 110 < R;
    g.appendChild(svg("text", {x: X(ea) + (right ? 6 : -6), y: T + 12, "text-anchor": right ? "start" : "end", class: "zsa-kn-chart-strong"}, t("Ea: {pct} react", {pct: M.percent(f)})));
    el.appendChild(g);
    $("dist-desc").textContent = t("Collision energies at {T} K: most collisions are gentle and few are hard, falling off from 0 with an average of {rt} kJ/mol.", {T: fmt(s.T, 0), rt: fmt(rt, 2)}) + " " +
      t("The share at or above Ea = {ea} kJ/mol is shaded: {pct}.", {ea: fmt(ea, 1), pct: M.percent(f)}) + " " + t("Bars: {total} A-B collisions measured this run.", {total: total});
    $("energy-text").textContent = M.energyText(run, settings);
  }

  // ---------- Check your thinking ----------
  M.QUESTIONS.forEach(function (q, i) {
    var fs = node("fieldset", "zsa-kn-question");
    fs.appendChild(node("legend", "", t("{n}. {question}...", {n: i + 1, question: q.text})));
    q.choices.forEach(function (ch) {
      var lab = node("label", "zsa-kn-choice"), input = node("input");
      input.type = "radio";
      input.name = "zsa-kn-q-" + q.id;
      input.value = ch.id;
      input.dataset.question = q.id;
      lab.appendChild(input);
      lab.appendChild(node("span", "", ch.text));
      fs.appendChild(lab);
    });
    $("questions").appendChild(fs);
  });
  $("check").addEventListener("click", function () {
    var answers = {};
    root.querySelectorAll("[data-question]:checked").forEach(function (input) { answers[input.dataset.question] = input.value; });
    var results = M.check(answers), box = $("feedback");
    clear(box);
    box.appendChild(node("h3", "", t("Your answers")));
    results.forEach(function (r, i) { box.appendChild(node("p", r.ok ? "zsa-kn-ok" : "zsa-kn-notyet", (i + 1) + ". " + (r.ok ? "✓ " : "") + r.text)); });
    box.hidden = false;
    var right = results.filter(function (r) { return r.ok; }).length;
    announce(t("{right} of {total} correct.", {right: right, total: results.length}) + " " + results.map(function (r, i) { return (i + 1) + ". " + r.text; }).join(" "));
  });

  // ---------- Reflection, printing and data ----------
  function printSummary() {
    if (!run) return;
    var v = {n: runNumber, run: M.runText(run), t: fmt(run.t, 1), a: fmt(M.conc(run.nA, run), 2), wins: run.successes, hits: run.collisions};
    $("print-summary").textContent = (M.isSolid(run.settings) ? t("Run {n}: {run}. After {t} s, [B] = {a} M; {wins} of {hits} A-B collisions were successful.", v) : t("Run {n}: {run}. After {t} s, [A] = {a} M; {wins} of {hits} A-B collisions were successful.", v)) +
      (run.halfAt !== null ? " " + t("Half of A had reacted at {t} s.", {t: fmt(run.halfAt, 1)}) : "");
  }
  // A print copy of the reflection: a text area prints only its visible lines, a paragraph prints all of it.
  function mirrorReflection() { $("print-reflection").textContent = $("reflection").value; }
  $("reflection").addEventListener("input", mirrorReflection);
  window.addEventListener("beforeprint", function () { printSummary(); mirrorReflection(); });
  $("print").addEventListener("click", function () { printSummary(); mirrorReflection(); window.print(); });

  $("csv").addEventListener("click", function () {
    var data = run.log.slice();
    if (run.t > lastTime(run)) data.push([run.t, run.nA, run.n0 - run.nA, run.collisions, run.successes]);
    var url = URL.createObjectURL(new Blob([M.csv(data, run)], {type: "text/csv"}));
    var link = node("a");
    link.href = url;
    link.download = "zornscience-kinetics-data.csv";
    link.hidden = true;
    root.appendChild(link);
    link.click();
    root.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    announce(t("Run data downloaded as zornscience-kinetics-data.csv: {rows} rows of time, concentrations and collisions.", {rows: data.length}));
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
  (function () {
    // A value is used only if it is on the slider: in range and on a step.
    function pick(name, spec) {
      var raw = params.get(name);
      if (raw === null || raw.trim() === "") return null;
      var v = Number(raw), k = (v - spec.min) / spec.step;
      return isFinite(v) && v >= spec.min - 1e-9 && v <= spec.max + 1e-9 && Math.abs(k - Math.round(k)) < 1e-6 ? v : null;
    }
    var T = pick("temp", M.TEMP), c = pick("conc", M.CONC), ea = pick("ea", M.EA), volume = pick("volume", M.VOLUME), solid = params.get("solid");
    if (T !== null) settings.T = T;
    if (c !== null) settings.conc = c;
    if (ea !== null) settings.ea = ea;
    if (volume !== null) settings.volume = volume;
    if (solid !== "mixed" && M.FORMS.indexOf(solid) > 0) settings.form = solid;
    if (params.get("catalyst") === "1") settings.catalyst = true;
  }());
  // Lab check setup (labcheck.js): the same conditions every time, paused at time 0 with a fixed seed, so every readout
  // is the same. It also undoes earlier slider changes and clears the earlier runs.
  root.addEventListener("zsa-kt:request-lab", function (event) {
    event.detail.receive({
      // s = {T, conc, ea, catalyst}: T in K (200 to 600, steps of 10), conc in M, ea in kJ/mol, catalyst true or false.
      // The box is always full size with A mixed with B: the questions do not use the volume or the solid.
      setup: function (s) {
        window.clearTimeout(concTimer);
        window.clearTimeout(settleTimer);
        settings = {conc: s.conc, T: s.T, ea: s.ea, catalyst: !!s.catalyst, volume: M.VOLUME.value, form: "mixed"};
        earlier = [];
        runNumber = 1;
        playing = false;
        flashes = [];
        halfTold = false;
        run = M.createRun(settings, 1);
        showSettings();
        showEarlier();
        show();
      },
      // The numbers as the page prints them: the share of collisions, and energies in kJ/mol with 1 or 2 decimals.
      format: {percent: M.percent, kj1: function (v) { return fmt(v, 1); }, kj2: function (v) { return fmt(v, 2); }}
    });
  });
  showSettings();
  newRun(true);
  resize();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does (the code is shared/zsa-dragdrop.js).
  (function () {
    var PAIRS = [{"from": "#zsa-kn-catalyst", "to": "#zsa-kn-canvas"}];
    var root = document.querySelector("[data-zsa-activity]");
    if (root) root.dispatchEvent(new CustomEvent("zsa:request-dragdrop", {detail: {receive: function (dd) { dd.init(PAIRS); }}}));
  }());
}());
