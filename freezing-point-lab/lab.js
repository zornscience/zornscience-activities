(function () {
  "use strict";
  // Freezing Point Depression Lab: the page. Students cool four test tubes in an ice and salt bath (pure water and the
  // same number of moles of sugar, table salt and calcium chloride in 20.0 g of water), read each freezing point from a
  // cooling curve, find how far each solute lowered it, and connect the drop to the number of dissolved particles.
  // All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Nothing is
  // stored or sent. The run lives in the URL (?seed=) so a reload, a language switch or a teacher's link keeps it.
  const root = document.querySelector('[data-zsa-activity="freezing-point-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("fpd-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("fpd-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-fpd-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/chemistry/unit-7-solutions/characteristics-of-solutions/";
  const ACTIVITY = "https://activities.zornscience.org/freezing-point-lab/";
  const IDS = model.SAMPLES.map(x => x.id);
  const SOLUTE_IDS = model.SOLUTES.map(x => x.id);
  // Each tube has its own line pattern and marker shape on the graph, so the curves never rely on color alone.
  const STYLE = {
    water: {color: "#1d4ed8", dash: null, marker: "circle"},
    sucrose: {color: "#a1440c", dash: "10 6", marker: "square"},
    nacl: {color: "#0f766e", dash: "3 5", marker: "triangle"},
    cacl2: {color: "#7e22ce", dash: "12 5 3 5", marker: "diamond"}
  };
  const SHORT = {water: "Water", sucrose: "Sugar", nacl: "Salt", cacl2: "CaCl2"};

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-fpd-runbar", "zsa-fpd-track", "zsa-fpd-bench", "zsa-fpd-task", "zsa-fpd-live"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value); });
    if (text !== undefined && text !== null) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  function svg(tag, attrs, parent, text) {
    const node = document.createElementNS(SVG, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined) node.setAttribute(key, String(value)); });
    if (text !== undefined && text !== null) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    arrow: "M5 12h13M13 6l6 6-6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    copy: "M9 9h10v11H9zM5 15V4h10",
    play: "M8 5l11 7-11 7z",
    skip: "M5 5l9 7-9 7zM17 5v14",
    snow: "M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5",
    zoom: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20M8 10.5h5M10.5 8v5",
    eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    flag: "M5 21V4h11l-2 4 2 4H5"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-fpd-icon", "aria-hidden": "true", focusable: "false"}, parent);
    svg("path", {d: ICONS[name], fill: name === "play" ? "currentColor" : "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"}, node);
    return node;
  }
  function button(label, iconName, attrs, parent, onClick) {
    const node = el("button", Object.assign({type: "button", class: "zsa-btn"}, attrs || {}), parent);
    if (iconName) icon(iconName, node);
    el("span", {}, node, label);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  // A chemical formula with true subscripts: digits after a letter or ")" become <sub>.
  function formula(parent, text, charge) {
    const span = el("span", {class: "zsa-fpd-formula"}, parent);
    text.split(/(\d+)/).forEach((part, i) => { if (!part) return; if (i % 2) el("sub", {}, span, part); else span.append(document.createTextNode(part)); });
    if (charge) el("sup", {}, span, charge);
    return span;
  }
  // A wide table inside a box that scrolls sideways on a narrow phone, so the page itself never does.
  function wideTable(parent, caption, extra) {
    const box = el("div", {class: "zsa-fpd-tablewrap", tabindex: "0", role: "region", "aria-label": caption}, parent);
    const table = el("table", {class: "zsa-fpd-table zsa-fpd-table--wide" + (extra ? " " + extra : "")}, box);
    el("caption", {}, table, caption);
    return table;
  }
  // A translated sentence whose {placeholders} may be DOM nodes (a formula with subscripts).
  function rich(parent, template, values) {
    t(template).split(/(\{\w+\})/).forEach(part => {
      const m = part.match(/^\{(\w+)\}$/);
      if (!m || values[m[1]] === undefined) { if (part) parent.append(document.createTextNode(part)); return; }
      const value = values[m[1]];
      parent.append(typeof value === "string" || typeof value === "number" ? document.createTextNode(String(value)) : value);
    });
    return parent;
  }
  // A short tube name in an SVG label. CaCl2 keeps a true subscript.
  function svgName(parent, attrs, id) {
    const node = svg("text", attrs, parent);
    if (id === "cacl2") { node.append("CaCl"); svg("tspan", {"baseline-shift": "sub", "font-size": "75%"}, node, "2"); }
    else node.textContent = shortName(id);
    return node;
  }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }
  // Temperatures use the Unicode minus sign and one decimal place.
  const deg = v => (v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
  const num1 = v => v.toFixed(1);
  const name = id => t(model.SAMPLES.find(x => x.id === id).name);
  const shortName = id => t(SHORT[id]);

  // ---- State ----
  let state, run, timer = null;
  function blankRow() { return {text: "", result: null, tries: 0}; }
  function newRun(seed) {
    stopTimer();
    run = model.generate(seed);
    state = {
      seed: run.seed, step: 1, reached: 1, prediction: null, current: "water", confirmNew: false, zoom: false, readingsOpen: true,
      shown: Object.fromEntries(IDS.map(id => [id, 0])),            // readings drawn so far for each tube
      done: Object.fromEntries(IDS.map(id => [id, false])),         // tube cooled all the way
      fp: Object.fromEntries(IDS.map(id => [id, blankRow()])),
      drop: Object.fromEntries(SOLUTE_IDS.map(id => [id, blankRow()])),
      particles: Object.fromEntries(SOLUTE_IDS.map(id => [id, {value: null, result: null}])),
      ratio: Object.fromEntries(SOLUTE_IDS.filter(id => id !== "sucrose").map(id => [id, blankRow()])),
      conclusion: null, conclusionResult: null,
      answers: ["", "", "", ""], seen: [false, false, false, false]
    };
    const url = new URL(location.href);
    url.searchParams.set("seed", String(run.seed));
    history.replaceState(null, "", url.href);
  }
  const trialOf = id => model.trial(run, id);
  const fpRight = id => !!(state.fp[id].result && state.fp[id].result.ok);
  const allFp = () => IDS.every(fpRight);
  const waterFP = () => trialOf("water").freezingPoint;
  const dropValue = id => model.dropOf(waterFP(), trialOf(id).freezingPoint);
  const step3Done = () => SOLUTE_IDS.every(id => state.drop[id].result && state.drop[id].result.ok && state.particles[id].result && state.particles[id].result.ok
    && (id === "sucrose" || (state.ratio[id].result && state.ratio[id].result.ok)));

  // ---- Cooling a tube ----
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  const lastIndex = () => run.trials[0].points.length - 1;
  function startCooling() {
    const id = state.current;
    if (timer) return;
    state.shown[id] = 0;
    state.done[id] = false;
    if (reduced) { finishCooling(id); return; }
    announce(t("Cooling the {sample} tube. The graph and the thermometer update every 10 seconds of lab time.", {sample: name(id)}));
    timer = setInterval(() => {
      state.shown[id] += 1;
      if (state.shown[id] >= lastIndex()) { finishCooling(id); return; }
      updateLive();
    }, 90);
    drawBench("skip");
  }
  // Redraw the task card without losing the student's place: focus goes back to the same control if it still exists.
  function redrawTask() {
    const active = document.activeElement, task = $("task");
    const key = active && task.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawTask();
    if (key) { const again = task.querySelector('[data-zsa-key="' + key + '"]'); if (again) again.focus(); }
  }
  function finishCooling(id) {
    stopTimer();
    state.shown[id] = lastIndex();
    state.done[id] = true;
    const inBench = $("bench").contains(document.activeElement);
    drawBench(inBench ? "start" : false); redrawTask(); drawTrack();
    announce(t("The {sample} tube cooled for 600 seconds. Look for the dip, then the place where the curve levels off. That reading is the freezing point.", {sample: name(id)}));
  }
  function pick(id) {
    if (timer) finishCooling(state.current);
    state.current = id;
    drawBench("tube:" + id);
    announce(t("{sample} is in the bath.", {sample: name(id)}));
  }

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-fpd-barinfo"}, bar);
    el("p", {class: "zsa-fpd-barlabel"}, info, t("Run number {n}", {n: run.seed}));
    el("p", {class: "zsa-fpd-barmeta"}, info, t("Each tube: {water} g of water. Each solution: {mol} mol of solute.", {water: num1(run.waterGrams), mol: run.moles.toFixed(4)}));
    const side = el("div", {class: "zsa-fpd-barside"}, bar);
    if (state.confirmNew) {
      el("p", {class: "zsa-fpd-confirm", id: "zsa-fpd-confirm"}, side, t("A new run clears your readings and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-fpd-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { state.confirmNew = false; drawBar(); bar.querySelector('[data-zsa-key="new"]').focus(); });
    } else {
      button(t("New run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const started = state.prediction || IDS.some(id => state.done[id] || state.fp[id].text);
        if (!started) { startNew(); return; }
        state.confirmNew = true; drawBar();
        bar.querySelector('[data-zsa-key="new-yes"]').focus();
      });
    }
  }
  function startNew() {
    newRun(kit.freshSeed());
    render();
    announce(t("New run: {mol} mol of each solute in {water} g of water.", {mol: run.moles.toFixed(4), water: num1(run.waterGrams)}));
    $("task-title").focus();
  }

  // ---- Progress track ----
  const STEPS = ["Predict", "Cool the tubes", "Find the drop", "Conclude", "Reflect"];
  function stepDone(n) {
    if (n === 1) return !!state.prediction;
    if (n === 2) return allFp();
    if (n === 3) return step3Done();
    if (n === 4) return !!(state.conclusionResult && state.conclusionResult.ok);
    return state.answers.every(a => a.trim().length >= 20);
  }
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    STEPS.forEach((label, i) => {
      const n = i + 1, li = el("li", {}, list);
      const locked = n > state.reached;
      const b = el("button", {type: "button", class: "zsa-fpd-trackstep", "data-zsa-key": "go:" + n, "aria-current": n === state.step ? "step" : null, "aria-disabled": locked ? "true" : null}, li);
      el("span", {class: "zsa-fpd-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(label));
      if (locked) el("span", {class: "zsa-sr-only"}, b, " " + t("(locked)"));
      if (stepDone(n)) { const mark = el("span", {class: "zsa-fpd-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => {
        if (locked) { announce(t("Finish step {n} first.", {n: state.reached})); return; }
        goTo(n);
      });
    });
  }
  function unlock(n) { if (state.reached < n) state.reached = n; drawTrack(); }
  function goTo(n, opts) {
    state.step = n;
    layoutOrder();
    drawTrack(); drawTask();
    if (!(opts && opts.keepFocus)) $("task-title").focus();
    if (!(opts && opts.keepFocus)) $("task").scrollIntoView({block: "nearest", behavior: reduced ? "auto" : "smooth"});
  }

  // ---- The bench: tube picker, apparatus, thermometer, cooling curve and readings ----
  function drawBench(focusKey) {
    const bench = $("bench");
    bench.replaceChildren();
    el("h2", {class: "zsa-fpd-benchtitle"}, bench, t("Lab bench"));
    // Tube picker
    const picker = el("div", {class: "zsa-fpd-picker", role: "group", "aria-label": t("Choose a tube")}, bench);
    IDS.forEach(id => {
      const tr = trialOf(id);
      const b = el("button", {type: "button", class: "zsa-fpd-tube", "data-zsa-key": "tube:" + id, "aria-pressed": state.current === id ? "true" : "false"}, picker);
      const top = el("span", {class: "zsa-fpd-tubename"}, b);
      marker(top, id);
      el("span", {}, top, name(id));
      const sub = el("span", {class: "zsa-fpd-tubesub"}, b);
      if (id === "water") el("span", {}, sub, t("no solute"));
      else rich(sub, "{formula}, {grams} g", {formula: formula(null, model.SAMPLES.find(x => x.id === id).formula), grams: tr.grams.toFixed(2)});
      if (state.done[id]) { const d = el("span", {class: "zsa-fpd-tubedone"}, b); icon("check", d); el("span", {}, d, t("cooled")); }
      b.addEventListener("click", () => pick(id));
    });
    // Apparatus and thermometer
    const station = el("div", {class: "zsa-fpd-station"}, bench);
    el("div", {class: "zsa-fpd-appbox", id: "zsa-fpd-appbox"}, station);
    const controls = el("div", {class: "zsa-fpd-controls"}, station);
    el("div", {class: "zsa-fpd-meter", id: "zsa-fpd-meter"}, controls);
    const row = el("div", {class: "zsa-fpd-row"}, controls);
    if (timer) {
      button(t("Skip to the end"), "skip", {"data-zsa-key": "skip"}, row, () => finishCooling(state.current));
    } else {
      button(t(state.done[state.current] ? "Cool it again" : "Start cooling"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "start"}, row, startCooling);
    }
    el("p", {class: "zsa-fpd-small zsa-fpd-benchnote"}, controls, t("The bath is ice, water and salt at {bath} °C. One second on the page is about 110 seconds in the lab.", {bath: deg(model.BATH)}));
    // Graph
    const graphBox = el("div", {class: "zsa-fpd-graphbox"}, bench);
    const head = el("div", {class: "zsa-fpd-graphhead"}, graphBox);
    el("h3", {id: "zsa-fpd-graph-title"}, head, t("Cooling curves"));
    button(t(state.zoom ? "Show the whole run" : "Zoom in near freezing"), "zoom", {"data-zsa-key": "zoom"}, head, () => { state.zoom = !state.zoom; drawBench("zoom"); });
    el("div", {class: "zsa-fpd-graphwrap", id: "zsa-fpd-graphwrap"}, graphBox);
    legend(graphBox);
    // Readings table for the tube in the bath
    const det = el("details", {class: "zsa-fpd-readings", id: "zsa-fpd-readings"}, bench);
    det.open = state.readingsOpen;
    det.addEventListener("toggle", () => { state.readingsOpen = det.open; });
    el("summary", {}, det, t("Readings for {sample} (every 10 s)", {sample: name(state.current)}));
    el("div", {id: "zsa-fpd-readingbox"}, det);
    updateLive();
    if (focusKey) { const f = bench.querySelector('[data-zsa-key="' + focusKey + '"]'); if (f) f.focus(); }
  }
  // The parts of the bench that change while a tube cools: the apparatus, the thermometer, the graph and the readings.
  function updateLive() {
    const tr = trialOf(state.current), shown = state.shown[state.current], p = tr.points[shown];
    const app = $("appbox"); app.replaceChildren(); apparatus(app);
    const meter = $("meter"); meter.replaceChildren();
    el("p", {class: "zsa-fpd-meterlabel", id: "zsa-fpd-meterlabel"}, meter, t("Digital thermometer"));
    const display = el("p", {class: "zsa-fpd-display", id: "zsa-fpd-display"}, meter);
    el("span", {"data-zsa-key": "reading"}, display, deg(p.temp));
    el("span", {class: "zsa-fpd-unit"}, display, " °C");
    el("p", {class: "zsa-fpd-clock"}, meter, t("Time: {s} s", {s: p.t}));
    const wrap = $("graphwrap"); wrap.replaceChildren(); graph(wrap);
    const box = $("readingbox"); box.replaceChildren();
    if (!shown) { el("p", {class: "zsa-fpd-small"}, box, t("Cool this tube to see its readings.")); return; }
    const scroll = el("div", {class: "zsa-fpd-tablebox", tabindex: "0", role: "region", "aria-label": t("Readings for {sample} (every 10 s)", {sample: name(state.current)})}, box);
    const table = el("table", {class: "zsa-fpd-table"}, scroll);
    const hr = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, hr, t("Time (s)"));
    el("th", {scope: "col"}, hr, t("Temperature (°C)"));
    const body = el("tbody", {}, table);
    tr.points.slice(0, shown + 1).forEach(pt => { const r = el("tr", {}, body); el("td", {}, r, String(pt.t)); el("td", {}, r, deg(pt.temp)); });
  }
  // A small legend marker that matches the graph line: its shape, its pattern and its color.
  function marker(parent, id) {
    const s = svg("svg", {viewBox: "0 0 30 14", class: "zsa-fpd-marker", "aria-hidden": "true", focusable: "false"}, parent);
    const st = STYLE[id];
    svg("line", {x1: 1, y1: 7, x2: 29, y2: 7, stroke: st.color, "stroke-width": 3, "stroke-dasharray": st.dash}, s);
    shape(s, st.marker, 15, 7, 4.5, st.color);
    return s;
  }
  function shape(parent, kind, x, y, r, color) {
    if (kind === "circle") return svg("circle", {cx: x, cy: y, r, fill: "white", stroke: color, "stroke-width": 2}, parent);
    if (kind === "square") return svg("rect", {x: x - r, y: y - r, width: 2 * r, height: 2 * r, fill: "white", stroke: color, "stroke-width": 2}, parent);
    if (kind === "triangle") return svg("path", {d: `M${x} ${y - r - 1}L${x + r + 1} ${y + r}L${x - r - 1} ${y + r}Z`, fill: "white", stroke: color, "stroke-width": 2}, parent);
    return svg("path", {d: `M${x} ${y - r - 1}L${x + r + 1} ${y}L${x} ${y + r + 1}L${x - r - 1} ${y}Z`, fill: "white", stroke: color, "stroke-width": 2}, parent);
  }
  function legend(parent) {
    const list = el("ul", {class: "zsa-fpd-legend"}, parent);
    IDS.forEach(id => { const li = el("li", {}, list); marker(li, id); el("span", {}, li, name(id)); });
  }
  // The apparatus: a beaker of ice, water and salt with a test tube and a thermometer probe. Ice crystals grow in the
  // tube once it starts to freeze.
  function apparatus(parent) {
    const id = state.current, tr = trialOf(id), shown = state.shown[id];
    const p = tr.points[shown];
    const frozen = tr.freezeTime !== null && p.t >= tr.freezeTime ? Math.min(1, (p.t - tr.freezeTime) / (model.RUN_S - tr.freezeTime)) : 0;
    const s = svg("svg", {viewBox: "0 0 220 250", class: "zsa-fpd-apparatus", role: "img", "aria-labelledby": "zsa-fpd-app-title"}, parent);
    svg("title", {id: "zsa-fpd-app-title"}, s, t(frozen > 0 ? "The {sample} tube in the ice and salt bath. Ice crystals are forming in the tube." : "The {sample} tube in the ice and salt bath. The liquid in the tube has not frozen yet.", {sample: name(id)}));
    // Beaker
    svg("path", {d: "M30 90 L30 232 Q30 242 40 242 L180 242 Q190 242 190 232 L190 90", fill: "#e0f2fe", stroke: "#94a3b8", "stroke-width": 3}, s);
    svg("rect", {x: 32, y: 112, width: 156, height: 128, fill: "#bfdbfe", opacity: 0.8}, s);
    // Ice cubes and salt grains in the bath
    [[42, 150], [72, 196], [150, 140], [160, 200], [48, 212], [138, 222], [64, 124], [168, 116]].forEach(([x, y], k) => {
      svg("rect", {x, y, width: 22, height: 20, rx: 4, fill: "#f8fafc", stroke: "#7dd3fc", "stroke-width": 2, transform: `rotate(${(k * 23) % 40 - 20} ${x + 11} ${y + 10})`}, s);
    });
    [[60, 172], [90, 230], [128, 180], [178, 168], [40, 190], [120, 128]].forEach(([x, y]) => svg("circle", {cx: x, cy: y, r: 2.2, fill: "#64748b"}, s));
    // Test tube
    svg("path", {d: "M92 40 L92 210 Q92 228 110 228 Q128 228 128 210 L128 40", fill: "#ffffffcc", stroke: "#475569", "stroke-width": 3}, s);
    svg("path", {d: "M94 120 L94 210 Q94 226 110 226 Q126 226 126 210 L126 120 Z", fill: id === "water" ? "#dbeafe" : "#e0e7ff"}, s);
    // Ice crystals in the tube
    const crystals = Math.round(frozen * 9);
    [[104, 214], [116, 206], [102, 196], [118, 186], [106, 176], [114, 166], [103, 154], [117, 144], [109, 132]].slice(0, crystals).forEach(([x, y]) => {
      const g = svg("g", {stroke: "#0369a1", "stroke-width": 1.6, "stroke-linecap": "round"}, s);
      svg("path", {d: `M${x - 5} ${y}h10M${x - 2.5} ${y - 4.3}l5 8.6M${x - 2.5} ${y + 4.3}l5 -8.6`}, g);
    });
    // Thermometer probe and cable
    svg("rect", {x: 106, y: 10, width: 8, height: 196, rx: 4, fill: "#cbd5e1", stroke: "#334155", "stroke-width": 2}, s);
    svg("path", {d: "M110 10 Q110 0 130 2 L200 2", fill: "none", stroke: "#334155", "stroke-width": 3}, s);
    // Label on the tube
    svg("rect", {x: 132, y: 52, width: 82, height: 26, rx: 6, fill: "white", stroke: "#94a3b8"}, s);
    svgName(s, {x: 173, y: 70, "text-anchor": "middle", class: "zsa-fpd-svgtext", "aria-hidden": "true"}, id);
  }
  // The graph: temperature against time for every tube cooled so far. The tube in the bath is drawn on top.
  function graph(parent) {
    const W = 640, H = 340, L = 58, R = 92, T = 14, B = 46;
    const x0 = state.zoom ? 120 : 0, x1 = model.RUN_S;
    const y0 = state.zoom ? -6 : -8, y1 = state.zoom ? 2 : 24, yStep = state.zoom ? 1 : 4;
    const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => T + (y1 - v) / (y1 - y0) * (H - T - B);
    const s = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-fpd-graph", role: "img", "aria-labelledby": "zsa-fpd-graph-title zsa-fpd-graph-desc"}, parent);
    const drawn = IDS.filter(id => state.shown[id] > 0);
    svg("desc", {id: "zsa-fpd-graph-desc"}, s, drawn.length
      ? t("Temperature from {y0} to {y1} °C against time from {x0} to {x1} s. Tubes on the graph: {list}. The readings are in the table below the graph.", {y0: deg(y0), y1: deg(y1), x0, x1, list: drawn.map(name).join(", ")})
      : t("Empty graph. Cool a tube to draw its cooling curve."));
    const clip = svg("clipPath", {id: "zsa-fpd-clip"}, svg("defs", {}, s));
    svg("rect", {x: L, y: T, width: W - L - R, height: H - T - B}, clip);
    // Grid and axes
    for (let v = y0; v <= y1 + 1e-9; v += yStep) {
      svg("line", {x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: v === 0 ? "#64748b" : "#e2e8f0", "stroke-width": v === 0 ? 1.5 : 1}, s);
      svg("text", {x: L - 8, y: Y(v) + 5, "text-anchor": "end", class: "zsa-fpd-tick", "aria-hidden": "true"}, s, deg(v).replace(".0", ""));
    }
    for (let v = x0; v <= x1; v += state.zoom ? 60 : 100) {
      svg("line", {x1: X(v), x2: X(v), y1: T, y2: H - B, stroke: "#e2e8f0"}, s);
      svg("text", {x: X(v), y: H - B + 18, "text-anchor": "middle", class: "zsa-fpd-tick", "aria-hidden": "true"}, s, String(v));
    }
    svg("rect", {x: L, y: T, width: W - L - R, height: H - T - B, fill: "none", stroke: "#94a3b8"}, s);
    svg("text", {x: (L + W - R) / 2, y: H - 6, "text-anchor": "middle", class: "zsa-fpd-axis", "aria-hidden": "true"}, s, t("Time (s)"));
    svg("text", {x: 14, y: (T + H - B) / 2, "text-anchor": "middle", class: "zsa-fpd-axis", transform: `rotate(-90 14 ${(T + H - B) / 2})`, "aria-hidden": "true"}, s, t("Temperature (°C)"));
    const order = drawn.filter(id => id !== state.current).concat(drawn.includes(state.current) ? [state.current] : []);
    const plot = svg("g", {"clip-path": "url(#zsa-fpd-clip)"}, s);
    order.forEach(id => {
      const pts = trialOf(id).points.slice(0, state.shown[id] + 1).filter(p => p.t >= x0);
      if (!pts.length) return;
      const st = STYLE[id];
      svg("polyline", {points: pts.map(p => X(p.t).toFixed(1) + "," + Y(p.temp).toFixed(1)).join(" "), fill: "none", stroke: st.color,
        "stroke-width": id === state.current ? 3.2 : 2.4, "stroke-dasharray": st.dash, "stroke-linejoin": "round"}, plot);
      const last = pts[pts.length - 1];
      shape(plot, st.marker, X(last.t), Y(last.temp), 4.5, st.color);
    });
    // End labels to the right of the plot, nudged apart so they never overlap.
    const labels = order.filter(id => state.shown[id] >= trialOf(id).points.length - 1)
      .map(id => ({id, y: Math.max(T + 8, Math.min(H - B, Y(trialOf(id).endReading)))})).sort((a, b) => a.y - b.y);
    for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 15) labels[i].y = labels[i - 1].y + 15;
    labels.forEach(lb => svgName(s, {x: W - R + 8, y: lb.y + 4, class: "zsa-fpd-endlabel", fill: STYLE[lb.id].color, "aria-hidden": "true"}, lb.id));
  }

  // ---- The task card ----
  function drawTask() {
    const task = $("task");
    task.replaceChildren();
    el("p", {class: "zsa-fpd-eyebrow"}, task, t("Step {n} of 5", {n: state.step}));
    el("h2", {id: "zsa-fpd-task-title", tabindex: "-1"}, task, t(STEPS[state.step - 1]));
    [stepPredict, stepCool, stepDrop, stepConclude, stepReflect][state.step - 1](task);
  }
  function nextButton(parent, n, label) {
    const row = el("div", {class: "zsa-fpd-row"}, parent);
    button(t(label), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next:" + n}, row, () => goTo(n));
  }
  function feedback(parent, result, id) {
    const p = el("p", {class: "zsa-fpd-feedback zsa-fpd-feedback--" + (result.ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-fpd-mark", "aria-hidden": "true"}, p, result.ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(result.ok ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, result.text);
    return p;
  }
  const MSG = data.messages;
  // Feedback keeps its message key and a function for its values, and is translated each time it is read, so it
  // follows the language toggle. extra adds a second message (the freezing-point hint after two tries).
  function message(result, values) {
    return {ok: result.ok, extra: null, get text() {
      const v = values ? values() : {};
      return t(MSG[result.key], v) + (this.extra ? " " + t(MSG[this.extra], v) : "");
    }};
  }

  // Step 1: what is in each tube, a short background and the prediction.
  function stepPredict(task) {
    el("p", {}, task, t("You will cool four test tubes in an ice and salt bath and record each one's temperature. Each tube holds {water} g of water. Three of them also hold the same number of moles of a solute: {mol} mol.", {water: num1(run.waterGrams), mol: run.moles.toFixed(4)}));
    const table = wideTable(task, t("What is in each tube"));
    const hr = el("tr", {}, el("thead", {}, table));
    ["Tube", "Solute", "Moles of solute", "Mass of solute"].forEach(h => el("th", {scope: "col"}, hr, t(h)));
    const body = el("tbody", {}, table);
    IDS.forEach(id => {
      const tr = trialOf(id), sample = model.SAMPLES.find(x => x.id === id), r = el("tr", {}, body);
      el("th", {scope: "row"}, r, name(id));
      const c = el("td", {}, r);
      if (sample.particles) formula(c, sample.formula); else c.textContent = t("none");
      el("td", {}, r, sample.particles ? tr.moles.toFixed(4) + " mol" : "0");
      el("td", {}, r, sample.particles ? tr.grams.toFixed(2) + " g" : "0");
    });
    const bg = el("section", {class: "zsa-fpd-background", "aria-labelledby": "zsa-fpd-bg-title"}, task);
    el("h3", {id: "zsa-fpd-bg-title"}, bg, t("Background"));
    el("p", {}, bg, t("Water freezes when its molecules slow down and lock into the ordered pattern of ice. Dissolved particles get in the way, so the water has to get colder before it can freeze. This is called freezing point depression: a solution freezes at a lower temperature than the pure solvent."));
    el("p", {}, bg, t("Some solutes stay as whole molecules when they dissolve. Ionic compounds break apart into ions. In this lab you will find out what decides how far the freezing point drops."));
    const set = el("fieldset", {class: "zsa-fpd-choices"}, task);
    el("legend", {}, set, t("Predict: which tube will freeze at the lowest temperature?"));
    const options = [["water", "Pure water"], ["sucrose", "Sugar (sucrose)"], ["nacl", "Table salt (sodium chloride)"], ["cacl2", "Calcium chloride"], ["same", "They will all freeze at the same temperature"]];
    options.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-fpd-choice"}, set);
      const input = el("input", {type: "radio", name: "zsa-fpd-predict", value, "data-zsa-key": "predict:" + value}, lab);
      input.checked = state.prediction === value;
      el("span", {}, lab, t(label));
      input.addEventListener("change", () => {
        state.prediction = value;
        unlock(2);
        redrawTask();
        announce(t("Prediction saved. Go on to step 2: Cool the tubes."));
      });
    });
    el("p", {class: "zsa-fpd-small"}, task, t("There is no wrong prediction. You will compare it with your results in step 4."));
    if (state.prediction) nextButton(task, 2, "Go to step 2: Cool the tubes");
  }

  // Step 2: cool each tube and read its freezing point.
  function stepCool(task) {
    el("p", {}, task, t("Choose a tube on the bench and press Start cooling. Cool all four tubes."));
    const tips = el("ul", {class: "zsa-fpd-tips"}, task);
    el("li", {}, tips, t("At first the temperature falls quickly."));
    el("li", {}, tips, t("The liquid cools a little below its freezing point before the first ice crystals form. This dip is called supercooling."));
    el("li", {}, tips, t("When ice starts to form, the temperature jumps back up and levels off. The freezing point is the reading where the curve levels off, right after the dip."));
    el("p", {class: "zsa-fpd-small"}, task, t("Read the freezing point from the readings table to 0.1 °C. Remember the minus sign for temperatures below zero."));
    el("p", {class: "zsa-fpd-small"}, task, t("Tip: press Zoom in near freezing to see the dip and the level part of each curve."));
    const table = wideTable(task, t("Freezing points"), "zsa-fpd-entry");
    const hr = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, hr, t("Tube"));
    el("th", {scope: "col"}, hr, t("Freezing point (°C)"));
    const body = el("tbody", {}, table);
    IDS.forEach(id => {
      const r = el("tr", {}, body);
      const th = el("th", {scope: "row"}, r);
      marker(th, id); el("span", {}, th, name(id));
      const cell = el("td", {}, r);
      if (!state.done[id] && !fpRight(id)) { el("span", {class: "zsa-fpd-small"}, cell, t("Cool this tube first.")); return; }
      const row = state.fp[id];
      const input = el("input", {type: "text", inputmode: "decimal", autocomplete: "off", spellcheck: "false", class: "zsa-fpd-input", id: "zsa-fpd-fp-" + id,
        "data-zsa-key": "fp:" + id, "aria-label": t("Freezing point of {sample} in °C", {sample: name(id)}), "aria-describedby": row.result ? "zsa-fpd-fpfb-" + id : null}, cell);
      input.value = row.text;
      if (fpRight(id)) input.readOnly = true;
      input.addEventListener("input", () => { row.text = input.value; });
      input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); checkFp(id); } });
      el("span", {class: "zsa-fpd-unitlabel", "aria-hidden": "true"}, cell, "°C");
      if (!fpRight(id)) button(t("Check"), "check", {"data-zsa-key": "check-fp:" + id, "aria-label": t("Check the freezing point of {sample}", {sample: name(id)})}, cell, () => checkFp(id));
      if (row.result) feedback(cell, row.result, "zsa-fpd-fpfb-" + id);
    });
    if (allFp()) nextButton(task, 3, "Go to step 3: Find the drop");
  }
  function checkFp(id) {
    const row = state.fp[id], tr = trialOf(id);
    const r = model.judgeFreezing(tr, row.text);
    if (!r.ok) row.tries += 1;
    const values = () => ({sample: name(id), dip: deg(tr.dipReading), start: deg(tr.startReading), end: deg(tr.endReading), fp: deg(tr.freezingPoint), time: tr.freezeTime});
    row.result = message(r, values);
    if (!r.ok && row.tries >= 2) row.result.extra = "freeze-show";
    if (r.ok) row.text = deg(tr.freezingPoint);
    if (state.current !== id) { state.current = id; drawBench(false); }
    drawTask();
    if (allFp()) { unlock(3); announce(row.result.text + " " + t("All four freezing points are in. Go on to step 3: Find the drop.")); }
    else announce(row.result.text);
    const back = root.querySelector('[data-zsa-key="fp:' + id + '"]');
    if (back && !r.ok) back.focus();
    else { const next = IDS.find(x => !fpRight(x) && state.done[x]); const f = next && root.querySelector('[data-zsa-key="fp:' + next + '"]'); if (f) f.focus(); else $("task-title").focus(); }
  }

  // Step 3: the drop for each solution, the particles per formula unit, and the drop compared with sugar's.
  function equation(parent, id) {
    const p = el("p", {class: "zsa-fpd-equation"}, parent);
    if (id === "sucrose") { formula(p, "C12H22O11"); p.append("(s) → "); formula(p, "C12H22O11"); p.append("(aq)"); }
    if (id === "nacl") { formula(p, "NaCl"); p.append("(s) → "); formula(p, "Na", "+"); p.append("(aq) + "); formula(p, "Cl", "−"); p.append("(aq)"); }
    if (id === "cacl2") { formula(p, "CaCl2"); p.append("(s) → "); formula(p, "Ca", "2+"); p.append("(aq) + 2 "); formula(p, "Cl", "−"); p.append("(aq)"); }
    return p;
  }
  // Four formula units of the solute, drawn after they dissolve: whole sugar molecules, or separate ions.
  function particlePicture(parent, id) {
    const s = svg("svg", {viewBox: "0 0 300 70", class: "zsa-fpd-particles", role: "img", "aria-label": t(id === "sucrose" ? "Four sugar molecules dissolved: 4 particles." : id === "nacl" ? "Four NaCl formula units dissolved: 4 sodium ions and 4 chloride ions, 8 particles." : "Four CaCl2 formula units dissolved: 4 calcium ions and 8 chloride ions, 12 particles.")}, parent);
    svg("rect", {x: 1, y: 1, width: 298, height: 68, rx: 10, fill: "#f0f9ff", stroke: "#bae6fd"}, s);
    const spots = id === "sucrose" ? [[40, 35], [110, 30], [180, 40], [250, 32]]
      : id === "nacl" ? [[30, 22], [70, 48], [105, 20], [140, 48], [175, 22], [205, 50], [245, 24], [275, 48]]
        : [[28, 22], [52, 50], [76, 22], [100, 50], [124, 22], [148, 50], [172, 22], [196, 50], [220, 22], [244, 50], [268, 22], [282, 50]].map(([x, y], k) => [26 + k * 22.5, y]);
    spots.forEach(([x, y], k) => {
      if (id === "sucrose") { svg("path", {d: `M${x - 14} ${y}l7 -12h14l7 12l-7 12h-14z`, fill: "#fde68a", stroke: "#a16207", "stroke-width": 1.5}, s); return; }
      const cation = id === "nacl" ? k % 2 === 0 : k % 3 === 0;
      svg("circle", {cx: x, cy: y, r: cation ? 9 : 12, fill: cation ? "#e9d5ff" : "#bbf7d0", stroke: cation ? "#7e22ce" : "#15803d", "stroke-width": 1.5}, s);
      svg("text", {x, y: y + 4, "text-anchor": "middle", class: "zsa-fpd-ion", "aria-hidden": "true"}, s, cation ? (id === "nacl" ? "+" : "2+") : "−");
    });
    return s;
  }
  function stepDrop(task) {
    const w = waterFP();
    el("p", {}, task, t("The drop is how far the freezing point fell below pure water's. Use your own water reading, {w} °C.", {w: deg(w)}));
    el("p", {class: "zsa-fpd-formulaline"}, task, t("drop = freezing point of water − freezing point of the solution"));
    SOLUTE_IDS.forEach(id => {
      const tr = trialOf(id);
      const sec = el("section", {class: "zsa-fpd-solcard", "aria-labelledby": "zsa-fpd-sol-" + id}, task);
      const h = el("h3", {id: "zsa-fpd-sol-" + id}, sec);
      marker(h, id); el("span", {}, h, name(id));
      el("p", {class: "zsa-fpd-small"}, sec, t("Freezing point: {fp} °C", {fp: deg(tr.freezingPoint)}));
      // The drop
      const d = state.drop[id];
      const dl = el("div", {class: "zsa-fpd-field"}, sec);
      el("label", {for: "zsa-fpd-drop-" + id}, dl, t("Drop (°C)"));
      const di = el("input", {type: "text", inputmode: "decimal", autocomplete: "off", spellcheck: "false", class: "zsa-fpd-input", id: "zsa-fpd-drop-" + id, "data-zsa-key": "drop:" + id,
        "aria-describedby": d.result ? "zsa-fpd-dropfb-" + id : null}, dl);
      di.value = d.text;
      if (d.result && d.result.ok) di.readOnly = true;
      di.addEventListener("input", () => { d.text = di.value; });
      if (d.result) feedback(sec, d.result, "zsa-fpd-dropfb-" + id);
      // Particles per formula unit
      const pr = state.particles[id];
      const set = el("fieldset", {class: "zsa-fpd-choices zsa-fpd-choices--row"}, sec);
      const lg = el("legend", {}, set);
      rich(lg, "How many dissolved particles does one formula unit of {formula} make?", {formula: formula(null, model.SAMPLES.find(x => x.id === id).formula)});
      [1, 2, 3, 4].forEach(n => {
        const lab = el("label", {class: "zsa-fpd-choice zsa-fpd-choice--small"}, set);
        const input = el("input", {type: "radio", name: "zsa-fpd-part-" + id, value: String(n), "data-zsa-key": "particles:" + id + ":" + n}, lab);
        input.checked = pr.value === n;
        if (pr.result && pr.result.ok) input.disabled = true;
        input.addEventListener("change", () => { pr.value = n; });
        el("span", {}, lab, String(n));
      });
      if (pr.result) feedback(sec, pr.result, "zsa-fpd-partfb-" + id);
      if (pr.result && pr.result.ok) { equation(sec, id); particlePicture(sec, id); }
      // Compared with sugar
      if (id === "sucrose") el("p", {class: "zsa-fpd-small"}, sec, t("Sugar is the comparison: its drop ÷ its own drop = 1.0."));
      else {
        const ra = state.ratio[id];
        const rl = el("div", {class: "zsa-fpd-field"}, sec);
        el("label", {for: "zsa-fpd-ratio-" + id}, rl, t("Drop ÷ sugar's drop (to 1 decimal place)"));
        const ri = el("input", {type: "text", inputmode: "decimal", autocomplete: "off", spellcheck: "false", class: "zsa-fpd-input", id: "zsa-fpd-ratio-" + id, "data-zsa-key": "ratio:" + id,
          "aria-describedby": ra.result ? "zsa-fpd-ratiofb-" + id : null}, rl);
        ri.value = ra.text;
        if (ra.result && ra.result.ok) ri.readOnly = true;
        ri.addEventListener("input", () => { ra.text = ri.value; });
        if (ra.result) feedback(sec, ra.result, "zsa-fpd-ratiofb-" + id);
      }
    });
    if (step3Done()) nextButton(task, 4, "Go to step 4: Conclude");
    else { const row = el("div", {class: "zsa-fpd-row"}, task); button(t("Check my work"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-drops"}, row, checkDrops); }
  }
  function checkDrops() {
    const w = waterFP(), sugar = dropValue("sucrose");
    let wrong = 0, firstWrong = null;
    SOLUTE_IDS.forEach(id => {
      const tr = trialOf(id), drop = dropValue(id);
      const values = () => ({sample: name(id), w: deg(w), fp: deg(tr.freezingPoint), drop: num1(drop), sugar: num1(sugar), ratio: num1(model.ratioOf(drop, sugar) || 0)});
      const d = model.judgeDrop(w, tr.freezingPoint, state.drop[id].text);
      state.drop[id].result = message(d, values);
      if (!d.ok) { wrong += 1; firstWrong = firstWrong || "drop:" + id; }
      const pr = model.judgeParticles(id, state.particles[id].value);
      state.particles[id].result = message(pr, values);
      if (!pr.ok) { wrong += 1; firstWrong = firstWrong || "particles:" + id + ":1"; }
      if (id !== "sucrose") {
        const ra = model.judgeRatio(drop, sugar, state.ratio[id].text);
        state.ratio[id].result = message(ra, values);
        if (!ra.ok) { wrong += 1; firstWrong = firstWrong || "ratio:" + id; }
      }
    });
    drawTask();
    if (!wrong) {
      unlock(4);
      announce(t("All correct. Go on to step 4: Conclude."));
      const n = root.querySelector('[data-zsa-key="next:4"]'); if (n) n.focus();
    } else {
      announce(t(wrong === 1 ? "1 answer needs another look. Read the note under it." : "{n} answers need another look. Read the note under each one.", {n: wrong}));
      const f = root.querySelector('[data-zsa-key="' + firstWrong + '"]'); if (f) f.focus();
    }
    drawTrack();
  }

  // Step 4: a bar chart of the drops and the conclusion.
  function barChart(parent) {
    const W = 520, H = 250, L = 52, R = 16, T = 18, B = 58;
    const drops = SOLUTE_IDS.map(dropValue);
    const top = Math.ceil(Math.max.apply(null, drops) + 0.5);
    const Y = v => T + (top - v) / top * (H - T - B);
    const s = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-fpd-bars", role: "img", "aria-labelledby": "zsa-fpd-bars-title"}, parent);
    svg("title", {id: "zsa-fpd-bars-title"}, s, t("Bar graph of the freezing point drop: sugar {a} °C (1 particle), salt {b} °C (2 particles), calcium chloride {c} °C (3 particles).", {a: num1(drops[0]), b: num1(drops[1]), c: num1(drops[2])}));
    for (let v = 0; v <= top; v += 1) {
      svg("line", {x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: "#e2e8f0"}, s);
      svg("text", {x: L - 8, y: Y(v) + 5, "text-anchor": "end", class: "zsa-fpd-tick", "aria-hidden": "true"}, s, String(v));
    }
    svg("text", {x: 14, y: (T + H - B) / 2, "text-anchor": "middle", class: "zsa-fpd-axis", transform: `rotate(-90 14 ${(T + H - B) / 2})`, "aria-hidden": "true"}, s, t("Drop (°C)"));
    const slot = (W - L - R) / 3;
    SOLUTE_IDS.forEach((id, i) => {
      const x = L + slot * i + slot * 0.22, w = slot * 0.56, st = STYLE[id];
      const pattern = svg("pattern", {id: "zsa-fpd-hatch-" + id, width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: `rotate(${i * 45})`}, svg("defs", {}, s));
      svg("rect", {width: 8, height: 8, fill: "white"}, pattern);
      svg("line", {x1: 0, y1: 0, x2: 0, y2: 8, stroke: st.color, "stroke-width": 3 + i}, pattern);
      svg("rect", {x, y: Y(drops[i]), width: w, height: Y(0) - Y(drops[i]), fill: `url(#zsa-fpd-hatch-${id})`, stroke: st.color, "stroke-width": 2}, s);
      svg("text", {x: x + w / 2, y: Y(drops[i]) - 6, "text-anchor": "middle", class: "zsa-fpd-barvalue", "aria-hidden": "true"}, s, num1(drops[i]) + " °C");
      svgName(s, {x: x + w / 2, y: H - B + 20, "text-anchor": "middle", class: "zsa-fpd-tick", "aria-hidden": "true"}, id);
      svg("text", {x: x + w / 2, y: H - B + 40, "text-anchor": "middle", class: "zsa-fpd-tick", "aria-hidden": "true"}, s, t(id === "sucrose" ? "1 particle" : "{n} particles", {n: model.SAMPLES.find(x2 => x2.id === id).particles}));
    });
    svg("line", {x1: L, x2: W - R, y1: Y(0), y2: Y(0), stroke: "#475569", "stroke-width": 1.5}, s);
  }
  function stepConclude(task) {
    el("p", {}, task, t("Every solution had the same number of moles of solute in the same mass of water. Compare the drops."));
    barChart(task);
    const table = wideTable(task, t("Your results"));
    const hr = el("tr", {}, el("thead", {}, table));
    ["Solute", "Mass of solute", "Particles per formula unit", "Drop (°C)", "Drop ÷ sugar's drop"].forEach(h => el("th", {scope: "col"}, hr, t(h)));
    const body = el("tbody", {}, table);
    const sugar = dropValue("sucrose");
    SOLUTE_IDS.forEach(id => {
      const r = el("tr", {}, body), tr = trialOf(id), drop = dropValue(id);
      el("th", {scope: "row"}, r, name(id));
      el("td", {}, r, tr.grams.toFixed(2) + " g");
      el("td", {}, r, String(tr.sample.particles));
      el("td", {}, r, num1(drop));
      el("td", {}, r, num1(model.ratioOf(drop, sugar)));
    });
    const set = el("fieldset", {class: "zsa-fpd-choices"}, task);
    el("legend", {}, set, t("Conclusion: what decides how far the freezing point drops?"));
    const options = [["particles", "The number of dissolved particles. More particles in the water means a bigger drop."],
      ["mass", "The mass of solute. More grams of solute means a bigger drop."],
      ["ions-only", "Only ions lower the freezing point. Sugar does not change it."],
      ["kind", "The kind of element in the solute. Chlorine lowers the freezing point the most."]];
    const locked = !!(state.conclusionResult && state.conclusionResult.ok);
    options.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-fpd-choice"}, set);
      const input = el("input", {type: "radio", name: "zsa-fpd-conclude", value, "data-zsa-key": "conclude:" + value}, lab);
      input.checked = state.conclusion === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { state.conclusion = value; });
      el("span", {}, lab, t(label));
    });
    const concluded = !!(state.conclusionResult && state.conclusionResult.ok);
    const row = el("div", {class: "zsa-fpd-row", hidden: concluded}, task);
    button(t("Check my conclusion"), "check", {"data-zsa-key": "check-conclude", class: "zsa-btn zsa-btn--primary"}, row, () => {
      const tr = trialOf("sucrose");
      const r = model.judgeConclusion(state.conclusion);
      state.conclusionResult = message(r, () => ({grams: tr.grams.toFixed(2), sugar: num1(dropValue("sucrose")), salt: num1(dropValue("nacl")), cacl2: num1(dropValue("cacl2"))}));
      if (r.ok) unlock(5);
      drawTask(); drawTrack();
      announce(state.conclusionResult.text);
      const f = root.querySelector(r.ok ? '[data-zsa-key="next:5"]' : '[data-zsa-key="check-conclude"]'); if (f) f.focus();
    });
    if (state.conclusionResult) feedback(task, state.conclusionResult, "zsa-fpd-concludefb");
    if (state.conclusionResult && state.conclusionResult.ok) {
      const pred = state.prediction;
      el("p", {class: "zsa-fpd-prediction"}, task, pred === "cacl2"
        ? t("Your prediction: calcium chloride. You were right. It makes the most particles, 3 per formula unit.")
        : t("Your prediction: {pred}. The lowest freezing point was calcium chloride, because it makes the most particles, 3 per formula unit.", {pred: pred === "same" ? t("they would all freeze at the same temperature") : name(pred)}));
      nextButton(task, 5, "Go to step 5: Reflect");
    }
  }

  // Step 5: reflection questions with sample answers, Copy my data and a new run.
  function qValues() {
    const mol = run.moles.toFixed(4);
    return {mol, water: num1(run.waterGrams), sugar: num1(dropValue("sucrose")), salt: num1(dropValue("nacl")), cacl2: num1(dropValue("cacl2")),
      grams: trialOf("sucrose").grams.toFixed(2), saltGrams: trialOf("nacl").grams.toFixed(2), al: num1(4 * dropValue("sucrose")), alModel: num1(model.predictedDrop(run, 4))};
  }
  function stepReflect(task) {
    el("p", {}, task, t("Answer in full sentences. Write your own answer first, then compare it with a sample answer."));
    const v = qValues();
    data.questions.forEach((q, i) => {
      const sec = el("section", {class: "zsa-fpd-question", "aria-labelledby": "zsa-fpd-q" + i}, task);
      const h = el("h3", {id: "zsa-fpd-q" + i}, sec);
      el("span", {class: "zsa-fpd-qnum"}, h, (i + 1) + ". ");
      el("span", {}, h, t(q.q, v));
      el("label", {for: "zsa-fpd-a" + i, class: "zsa-fpd-small"}, sec, t("Sentence starter: {starter}", {starter: t(q.starter, v)}));
      const area = el("textarea", {id: "zsa-fpd-a" + i, rows: "4", class: "zsa-fpd-area", "data-zsa-key": "answer:" + i}, sec);
      area.value = state.answers[i];
      area.addEventListener("input", () => { state.answers[i] = area.value; drawData(); });
      const row = el("div", {class: "zsa-fpd-row"}, sec);
      button(t(state.seen[i] ? "Hide the sample answer" : "Compare with a sample answer"), "eye", {"data-zsa-key": "show:" + i, "aria-expanded": state.seen[i] ? "true" : "false", "aria-controls": "zsa-fpd-m" + i}, row, () => {
        if (!state.seen[i] && state.answers[i].trim().length < 20) { announce(t("Write your own answer first. Then compare.")); area.focus(); return; }
        state.seen[i] = !state.seen[i];
        drawTask(); drawTrack();
        const again = root.querySelector('[data-zsa-key="show:' + i + '"]'); if (again) again.focus();
      });
      const m = el("div", {class: "zsa-fpd-modelans", id: "zsa-fpd-m" + i}, sec);
      if (state.seen[i]) { el("p", {class: "zsa-fpd-modeltag"}, m, t("Sample answer")); el("p", {}, m, t(q.model, v)); }
    });
    // Rebuilt as the reflection answers change, so Copy my data and its table always match the boxes.
    const dataHost = el("div", {}, task);
    function drawData() { dataHost.replaceChildren(); kit.dataPanel(dataHost, {prefix: "zsa-fpd", t, rows: dataRows(), button}); }
    drawData();
    const more = el("div", {class: "zsa-fpd-row"}, task);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => {
      startNew();
      $("bench").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
  }
  function dataRows() {
    const blank = kit.blank;
    const rows = [
      [t("Activity"), t("Freezing Point Depression Lab")],
      [t("Run number (seed)"), String(run.seed)],
      [t("Each tube"), t("{water} g of water", {water: num1(run.waterGrams)})],
      [t("Each solution"), t("{mol} mol of solute", {mol: run.moles.toFixed(4)})],
      [t("My prediction"), state.prediction ? (state.prediction === "same" ? t("they would all freeze at the same temperature") : name(state.prediction)) : kit.BLANK]
    ];
    IDS.forEach(id => {
      const tr = trialOf(id);
      const fp = fpRight(id) ? deg(tr.freezingPoint) + " °C" : blank(state.fp[id].text.trim());
      const label = id === "water" ? t("{sample}: freezing point", {sample: name(id)}) : t("{sample}, {grams} g: freezing point", {sample: name(id), grams: tr.grams.toFixed(2)});
      rows.push([label, fp]);
    });
    SOLUTE_IDS.forEach(id => {
      const ok = state.drop[id].result && state.drop[id].result.ok;
      const parts = state.particles[id].result && state.particles[id].result.ok ? String(trialOf(id).sample.particles) : blank(state.particles[id].value);
      const ratio = id === "sucrose" ? "1.0" : (state.ratio[id].result && state.ratio[id].result.ok ? num1(model.ratioOf(dropValue(id), dropValue("sucrose"))) : blank(state.ratio[id].text.trim()));
      rows.push([t("{sample}: drop, particles, drop ÷ sugar's drop", {sample: name(id)}), t("{drop} °C, {parts}, {ratio}", {drop: ok ? num1(dropValue(id)) : blank(state.drop[id].text.trim()), parts, ratio})]);
    });
    data.questions.forEach((q, i) => rows.push([(i + 1) + ". " + t(q.q, qValues()), blank(state.answers[i].trim())]));
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + run.seed)]);
    return rows;
  }

  // ---- Whole page ----
  // On a phone, steps 3 to 5 put the task above the bench (the bench is needed to cool the tubes).
  function layoutOrder() { root.querySelector(".zsa-fpd-layout").classList.toggle("zsa-fpd-layout--task-first", state.step > 2); }
  function render() { layoutOrder(); drawBar(); drawTrack(); drawBench(false); drawTask(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-fpd-back"]);
  };

  const pinned = model.normalizeSeed(params.get("seed"));
  newRun(pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does. Near the screen edge the page scrolls.
  (function () {
    var PAIRS = [{"from": ".zsa-fpd-row .zsa-btn, .zsa-fpd-tube", "to": ".zsa-fpd-apparatus"}];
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
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.ghost) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        var g = document.createElement("div"); g.className = "zsa-dd-ghost"; g.textContent = drag.b.textContent.trim(); document.body.appendChild(g);
        drag.ghost = g; drag.zone.classList.add("zsa-dd-drop");
      }
      drag.ghost.style.setProperty("--gx", e.clientX + "px"); drag.ghost.style.setProperty("--gy", e.clientY + "px");
      drag.zone.classList.toggle("zsa-dd-hot", inside(drag.zone, e)); edge(e.clientY);
    }
    function up(e) {
      // Another finger's move or up must not steer or end this drag (a window blur has no pointerId and still ends it).
      if (drag && e.pointerId !== undefined && e.pointerId !== drag.id) return;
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
          tip(zone); drag = {b: b, zone: zone, x: e.clientX, y: e.clientY, ghost: null, id: e.pointerId};
          document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); window.addEventListener("blur", up);
          return;
        }
      }
    });
    PAIRS.forEach(function (p) { var z = document.querySelector(p.to); if (z) tip(z); });
  }());
  render();
}());
