(function () {
  "use strict";
  // Osmosis at Equilibrium Lab: the page. A model cell with 0.3 M sugar inside sits in an outside solution with less,
  // the same or more sugar. Students predict what the cell will do, step through six equal time windows and count the
  // water molecules that cross in and out, then compare two windows at equal concentrations and explain why the cell
  // stays the same size even though water keeps crossing (dynamic equilibrium).
  // All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Nothing is
  // stored or sent. The run lives in the URL (?seed=) so a reload, a language switch or a teacher's link keeps it.
  const root = document.querySelector('[data-zsa-activity="osmosis-equilibrium-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("oe-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("oe-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-oe-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English text that is translated later with t() (the unit test reads both).
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/biology/unit-6-cells-and-homeostasis/passive-transport/";
  const ACTIVITY = "https://activities.zornscience.org/osmosis-equilibrium-lab/";
  const IDS = model.IDS;
  const STEPS = [w("Predict and observe"), w("Compare two windows"), w("Explain")];
  const NAME = {lower: w("Less sugar outside"), equal: w("Same sugar outside"), higher: w("More sugar outside")};
  const TONE = {hypotonic: w("hypotonic"), isotonic: w("isotonic"), hypertonic: w("hypertonic")};
  const PRED = {swell: w("Swell (get bigger)"), shrink: w("Shrink (get smaller)"), same: w("Stay the same size")};
  const PRED_SHORT = {swell: w("swell"), shrink: w("shrink"), same: w("stay the same size")};
  const RESULT = {swell: w("swelled"), shrink: w("shrank"), same: w("stayed the same size")};
  // Sugar in the drawing: 6 inside the cell, and 2, 6 or 10 outside, so the same count means the same concentration.
  const SUGAR_OUT = {lower: 2, equal: 6, higher: 10};

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-oe-runbar", "zsa-oe-track", "zsa-oe-bench", "zsa-oe-task", "zsa-oe-live"]);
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
    step: "M6 5l8 7-8 7zM16 5v14",
    skip: "M4 5l7 7-7 7zM12 5l7 7-7 7"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-oe-icon", "aria-hidden": "true", focusable: "false"}, parent);
    svg("path", {d: ICONS[name], fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"}, node);
    return node;
  }
  function button(label, iconName, attrs, parent, onClick) {
    const node = el("button", Object.assign({type: "button", class: "zsa-btn"}, attrs || {}), parent);
    if (iconName) icon(iconName, node);
    el("span", {}, node, label);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }
  function focusKey(key) { const f = root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); }
  const conc = id => model.solution(id).outside.toFixed(1);
  const name = id => t(NAME[id]);
  const signed = model.signed;

  // ---- State ----
  let state, run;
  function newRun(seed) {
    run = model.generate(seed);
    state = {
      seed: run.seed, step: 1, reached: 1, current: "lower", confirmNew: false,
      pred: {lower: null, equal: null, higher: null},
      shown: {lower: 0, equal: 0, higher: 0},          // windows stepped through so far (0 to 6)
      explain: null, explainResult: null,
      cer: {picks: {}, result: null}
    };
    const url = new URL(location.href);
    url.searchParams.set("seed", String(run.seed));
    history.replaceState(null, "", url.href);
  }
  const rows = id => run.runs[id];
  const total = id => model.totals(rows(id));
  const done = id => state.shown[id] >= model.WINDOWS;
  const allDone = () => IDS.every(done);
  const explained = () => !!(state.explainResult && state.explainResult.ok);
  const cerDone = () => !!(state.cer.result && state.cer.result.all);
  // The volume at the start of window n (1 to 6), so window 1 starts at 100 units.
  const volumeBefore = (id, n) => n <= 1 ? model.START_VOLUME : rows(id)[n - 2].volume;

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-oe-barinfo"}, bar);
    el("p", {class: "zsa-oe-barlabel"}, info, t("Run number {n}", {n: run.seed}));
    el("p", {class: "zsa-oe-barmeta"}, info, t("Inside the cell: {c} M sugar. Six equal time windows for each outside solution.", {c: model.INSIDE.toFixed(1)}));
    const side = el("div", {class: "zsa-oe-barside"}, bar);
    if (state.confirmNew) {
      el("p", {class: "zsa-oe-confirm", id: "zsa-oe-confirm"}, side, t("A new run clears your predictions, counts and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-oe-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { state.confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("New run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const started = IDS.some(id => state.pred[id] || state.shown[id]);
        if (!started) { startNew(); return; }
        state.confirmNew = true; drawBar();
        focusKey("new-yes");
      });
    }
  }
  function startNew() {
    newRun(kit.freshSeed());
    render();
    announce(t("New run. The cell and the rules are the same, and the counts are new."));
    $("task-title").focus();
  }

  // ---- Progress track ----
  function stepDone(n) { return n === 1 ? allDone() : n === 2 ? explained() : cerDone(); }
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    STEPS.forEach((label, i) => {
      const n = i + 1, li = el("li", {}, list);
      const locked = n > state.reached;
      const b = el("button", {type: "button", class: "zsa-oe-trackstep", "data-zsa-key": "go:" + n, "aria-current": n === state.step ? "step" : null, "aria-disabled": locked ? "true" : null}, li);
      el("span", {class: "zsa-oe-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(label));
      if (locked) el("span", {class: "zsa-sr-only"}, b, " " + t("(locked)"));
      if (stepDone(n)) { const mark = el("span", {class: "zsa-oe-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => {
        if (locked) { announce(t("Finish step {n} first.", {n: state.reached})); return; }
        goTo(n);
      });
    });
  }
  function unlock(n) { if (state.reached < n) state.reached = n; drawTrack(); }
  function goTo(n) {
    state.step = n;
    layoutOrder();
    drawTrack(); drawTask();
    $("task-title").focus();
    $("task").scrollIntoView({block: "nearest", behavior: reduced ? "auto" : "smooth"});
  }

  // ---- The drawing: a close-up of the membrane and the whole cell ----
  // opts: {id, row (a window or null), small}. The text in the picture is also in its title, the readout and the table,
  // so nothing depends on the drawing alone.
  // Helpers first. All sizes are drawing units; nothing here feeds the results.
  const paint = name => "url(#zsa-oe-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  // detail: shading that high contrast mode leaves out.
  const detail = {class: "zsa-oe-detail"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-oe-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [color, opacity] = spec.split("/");
        svg("stop", {offset: i / (stops.length - 1), "stop-color": "#" + color, "stop-opacity": opacity}, g);
      });
    }
    const down = {x2: 0, y2: 1};
    gradient("inner", "2a6a5c 1a4a45 113432", down);
    gradient("outer", "1d6aa0 12486f 0c3049", down);
    gradient("drop", "ffffff cfeaff 5fb4f5 1b6fc0", {cx: .36, cy: .3, r: .75}, true);
    gradient("candy", "ffd9a3 ff9d3c c45a12", down);
    gradient("bead", "ffe3ef f58bbd b23a78", {cx: .36, cy: .3, r: .75}, true);
    gradient("cell", "7fe0c0 39a688 1c6b59", {cx: .38, cy: .32, r: .8}, true);
    gradient("core", "cdb6f5 8d6bd0 54378f", {cx: .36, cy: .3, r: .8}, true);
    return defs;
  }
  // One set of shading for every copy of the drawing.
  materials(svg("svg", {class: "zsa-oe-shades", width: 0, height: 0, "aria-hidden": "true", focusable: "false"}, root));
  let fresh = false;
  const caption = (p, x, y, cls, text) => svg("text", {x, y, "text-anchor": "middle", class: cls}, p, text);
  const drop = (p, x, y, r) => oval(p, x, y, r, r, paint("drop"), {stroke: "#0b3a68", "stroke-width": 1, class: "zsa-oe-water"});
  function hexagon(parent, x, y, r = 12) {
    const pts = Array.from({length: 6}, (_, k) => { const a = Math.PI / 6 + k * Math.PI / 3; return (x + r * Math.cos(a)).toFixed(1) + " " + (y + r * Math.sin(a)).toFixed(1); });
    path(parent, "M" + pts.join("L") + "Z", paint("candy"), {stroke: "#7c2d12", "stroke-width": 1.5, class: "zsa-oe-sugar"});
  }
  const SUGAR_IN = [[30, 50], [88, 50], [146, 50], [40, 228], [98, 228], [156, 228]];
  const SUGAR_POS = [[284, 138], [340, 228], [252, 50], [396, 138], [360, 138], [264, 228], [396, 50], [250, 138], [322, 138], [396, 222]];
  // One lane of water: an arrow as wide as the channel with one drop in it for each molecule counted.
  function lane(box, y, count, into) {
    const d = into ? `M398 ${y - 20}H40L12 ${y}L40 ${y + 20}H398` : `M22 ${y - 20}H380L408 ${y}L380 ${y + 20}H22`;
    path(box, d, into ? "#5fb4f5" : "#ffb066", {"fill-opacity": .2, stroke: "none", class: "zsa-oe-detail"});
    line(box, d, into ? "#8fd0ff" : "#ffbf80", 3, {class: "zsa-oe-lane", "stroke-dasharray": into ? null : "9 7"});
    const flow = group(box, {class: "zsa-oe-flow zsa-oe-flow--" + (into ? "in" : "out") + (fresh ? " zsa-oe-fresh" : "")}), columns = Math.ceil(count / 2);
    for (let i = 0; i < count; i++) {
      const x = 46 + (Math.floor(i / 2) + .5) * 328 / columns;
      drop(flow, into ? 420 - x : x, y + (i % 2 ? 8.5 : -8.5), 7);
    }
  }
  function diagram(parent, opts) {
    const row = opts.row, id = opts.id;
    const volume = row ? row.volume : model.START_VOLUME;
    const label = row
      ? t("Model cell, {solution}. Window {n} of 6: {in} water molecules crossed into the cell and {out} crossed out. Net: {net}. Cell volume: {volume} units, starting size 100 units.", {solution: name(id).toLowerCase(), n: row.window, in: row.in, out: row.out, net: signed(row.net), volume})
      : t("Model cell, {solution}, before the first window. Cell volume: 100 units.", {solution: name(id).toLowerCase()});
    // One image made of two drawings, so on a phone the whole cell goes below the close-up and the text stays large.
    const figure = el("div", {class: "zsa-oe-figure" + (opts.small ? " zsa-oe-figure--small" : ""), role: "img", "aria-label": label}, parent);
    // Close-up: inside the cell, the membrane, the outside solution.
    const box = svg("svg", {viewBox: "0 0 420 274", class: "zsa-oe-closeup", "aria-hidden": "true", focusable: "false"}, figure);
    rect(box, 0, 0, 212, 274, 0, paint("inner")); rect(box, 208, 0, 212, 274, 0, paint("outer"));
    [[20, 140, 9], [60, 160, 5], [120, 136, 7], [176, 144, 5], [70, 262, 6], [300, 40, 6], [226, 246, 5], [376, 250, 8], [410, 176, 5]].forEach(([x, y, r]) => oval(box, x, y, r, r, "#ffffff", {opacity: .08, ...detail}));
    // The membrane: two rows of beads with their tails, and open channels where the water crosses.
    for (let y = 6; y <= 274; y += 13) {
      if (Math.abs(y - 92) < 25 || Math.abs(y - 184) < 25) continue;
      line(box, `M194 ${y}H226`, "#f7b7d3", 3, detail);
      [190, 230].forEach(x => oval(box, x, y, 7.5, 6.5, paint("bead"), {stroke: "#7d1f4f", "stroke-width": 1, class: "zsa-oe-bead"}));
    }
    SUGAR_IN.forEach(([x, y]) => hexagon(box, x, y));
    SUGAR_POS.slice(0, SUGAR_OUT[id]).forEach(([x, y]) => hexagon(box, x, y));
    caption(box, 92, 25, "zsa-oe-svglabel", t("Inside the cell"));
    caption(box, 328, 25, "zsa-oe-svglabel", t("Outside"));
    caption(box, 92, 265, "zsa-oe-svgsmall", t("{c} M sugar", {c: model.INSIDE.toFixed(1)}));
    caption(box, 328, 265, "zsa-oe-svgsmall", t("{c} M sugar", {c: conc(id)}));
    if (row) {
      lane(box, 92, row.in, true); lane(box, 184, row.out, false);
      caption(box, 318, 62, "zsa-oe-svgcount", t("In: {n}", {n: row.in}));
      caption(box, 92, 154, "zsa-oe-svgcount", t("Out: {n}", {n: row.out}));
    } else {
      // Before the first window the channels are open and nothing has been counted yet.
      [92, 184].forEach(y => line(box, `M178 ${y - 20}H242M178 ${y + 20}H242`, "#f7b7d3", 4));
    }
    // The whole cell: the dashed ring is the starting size; the solid outline follows the volume (not to scale).
    const whole = svg("svg", {viewBox: "0 0 210 274", class: "zsa-oe-wholecell", "aria-hidden": "true", focusable: "false"}, figure);
    rect(whole, 0, 0, 210, 274, 0, paint("outer"));
    caption(whole, 105, 25, "zsa-oe-svglabel", t("Whole cell"));
    const cell = group(group(whole, {transform: "translate(105 124)"}), {}), r = 68 * volume / model.START_VOLUME;
    oval(cell, 0, 0, r, r, paint("cell"), {stroke: "#ffc2dc", "stroke-width": 5, class: "zsa-oe-cell"});
    oval(cell, r * .12, -r * .08, r * .36, r * .34, paint("core"), {stroke: "#e2d4ff", "stroke-width": 2}); oval(cell, r * .18, -r * .1, r * .12, r * .11, "#40246f", detail);
    [[-.5, .3, 25], [.42, .52, -30], [-.42, -.5, -40]].forEach(([x, y, a]) => oval(cell, x * r, y * r, r * .19, r * .1, "#ffcf7a", {stroke: "#8a5200", "stroke-width": 1.5, transform: `rotate(${a} ${(x * r).toFixed(1)} ${(y * r).toFixed(1)})`, ...detail}));
    oval(whole, 105, 124, 68, 68, "none", {stroke: "#ffffff", "stroke-width": 2.5, "stroke-dasharray": "7 6", class: "zsa-oe-startring"});
    if (fresh && row && !reduced) cell.animate([{transform: "scale(" + (volume - row.net) / volume + ")"}, {transform: "scale(1)"}], {duration: 700, delay: 500, easing: "ease-out", fill: "backwards"});
    caption(whole, 105, 240, "zsa-oe-svgcount", t("{v} units", {v: volume}));
    if (row) caption(whole, 105, 265, "zsa-oe-svgsmall", t("Net: {net}", {net: signed(row.net)}));
    return figure;
  }
  function key(parent) {
    const list = el("ul", {class: "zsa-oe-key", "aria-label": t("Key")}, parent);
    [["water", w("Small blue circle: water molecule")], ["sugar", w("Orange hexagon: dissolved sugar (cannot cross)")],
      ["bead", w("Pink beads with channels: cell membrane")], ["in", w("Solid arrow: water moving into the cell")],
      ["out", w("Dashed arrow: water moving out of the cell")], ["ring", w("Dashed circle: starting size of the cell")]].forEach(([kind, text]) => {
      const li = el("li", {}, list);
      const s = svg("svg", {viewBox: "0 0 30 20", class: "zsa-oe-keyicon", "aria-hidden": "true", focusable: "false"}, li);
      if (kind === "water") drop(s, 15, 10, 7);
      else if (kind === "sugar") hexagon(s, 15, 10, 9);
      else if (kind === "bead") [8, 22].forEach(x => oval(s, x, 10, 6.5, 6, paint("bead"), {stroke: "#7d1f4f", "stroke-width": 1}));
      else if (kind === "ring") oval(s, 15, 10, 8, 8, "none", {stroke: "#475569", "stroke-width": 2, "stroke-dasharray": "5 4"});
      else line(s, kind === "in" ? "M28 4H11L3 10L11 16H28" : "M2 4H19L27 10L19 16H2", kind === "in" ? "#1d4ed8" : "#9a3412", 2.5, {"stroke-dasharray": kind === "in" ? null : "5 4"});
      el("span", {}, li, t(text));
    });
  }

  // ---- The bench: solution picker, prediction, drawing, window controls, counter table and the comparison ----
  const phone = matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
  function showWindow() {
    const active = document.activeElement;
    if (!phone.matches || !active.matches('[data-zsa-key="next-window"], [data-zsa-key="all-windows"], #zsa-oe-compare-title')) return;
    const scene = $("bench").querySelector(".zsa-oe-scene").getBoundingClientRect();
    const end = active.closest(".zsa-oe-row") || active;
    const top = Math.min(scene.top, end.getBoundingClientRect().top) - 8;
    const bottom = Math.max(scene.bottom, end.getBoundingClientRect().bottom, $("readout").getBoundingClientRect().bottom) + 8;
    if (bottom - top <= innerHeight && (top < 0 || bottom > innerHeight)) {
      window.scrollBy({top: top < 0 ? top : bottom - innerHeight, behavior: "instant"});
    }
  }
  phone.addEventListener("change", showWindow);
  matchMedia("(orientation: landscape)").addEventListener("change", showWindow);
  $("bench").addEventListener("focusin", e => {
    if (e.target.matches(":focus-visible")) showWindow();
  });

  function drawBench(focus) {
    const bench = $("bench");
    bench.replaceChildren();
    const id = state.current, shown = state.shown[id], row = shown ? rows(id)[shown - 1] : null;
    const station = el("div", {class: "zsa-oe-scenebox"}, bench);
    const title = el("h2", {class: "zsa-oe-benchtitle"}, station, t("Model cell") + " ");
    el("span", {}, title, name(id));
    const picker = el("div", {class: "zsa-oe-picker", role: "group", "aria-label": t("Choose an outside solution")}, station);
    IDS.forEach(id => {
      const b = el("button", {type: "button", class: "zsa-oe-solution", "data-zsa-key": "solution:" + id, "aria-pressed": state.current === id ? "true" : "false"}, picker);
      el("span", {class: "zsa-oe-solname"}, b, name(id));
      el("span", {class: "zsa-oe-solsub"}, b, t("{c} M sugar, {tone}", {c: conc(id), tone: t(TONE[model.solution(id).tonicity])}));
      if (done(id)) { const d = el("span", {class: "zsa-oe-soldone"}, b); icon("check", d); el("span", {}, d, t("observed")); }
      b.addEventListener("click", () => {
        state.current = id;
        drawBench("solution:" + id);
        announce(t("{solution} ({c} M sugar). The cell has {inside} M sugar inside.", {solution: name(id), c: conc(id), inside: model.INSIDE.toFixed(1)}));
      });
    });
    // Drawing and readout.
    const scene = el("div", {class: "zsa-oe-scene"}, station);
    diagram(scene, {id, row});
    fresh = false;
    el("p", {class: "zsa-oe-readout", id: "zsa-oe-readout"}, scene, readout(id));
    // Prediction: one tap before the first window; locked once the windows start.
    const set = el("fieldset", {class: "zsa-oe-choices zsa-oe-predict"}, bench);
    el("legend", {}, set, t("Predict: in this solution, the cell will..."));
    Object.keys(PRED).forEach(value => {
      const lab = el("label", {class: "zsa-oe-choice"}, set);
      const input = el("input", {type: "radio", name: "zsa-oe-predict-" + id, value, "data-zsa-key": "predict:" + value}, lab);
      input.checked = state.pred[id] === value;
      if (shown) input.disabled = true;
      el("span", {}, lab, t(PRED[value]));
      input.addEventListener("change", () => {
        state.pred[id] = value;
        drawBench("predict:" + value); drawTask();
        announce(t("Prediction saved. Press Next window to start counting."));
      });
    });
    el("p", {class: "zsa-oe-small"}, set, shown ? t("Your prediction is locked in. Compare it with the result after window 6.") : t("There is no wrong prediction. You will compare it with the result after window 6."));
    // Window controls. Before the prediction they say why they do nothing yet.
    if (!done(id)) {
      const controls = el("div", {class: "zsa-oe-row"}, bench);
      const waiting = !state.pred[id];
      button(t("Next window"), "step", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next-window", "aria-disabled": waiting ? "true" : null, "aria-describedby": waiting ? "zsa-oe-needpred" : null}, controls, () => step(1));
      button(t("Show all windows"), "skip", {"data-zsa-key": "all-windows", "aria-disabled": waiting ? "true" : null, "aria-describedby": waiting ? "zsa-oe-needpred" : null}, controls, () => step(model.WINDOWS));
      if (waiting) el("p", {class: "zsa-oe-small", id: "zsa-oe-needpred"}, controls, t("Make your prediction first."));
    }
    if (done(id)) comparison(bench, id);
    key(bench);
    counterTable(bench, id);
    if (focus) focusKey(focus);
  }
  function readout(id) {
    const shown = state.shown[id];
    if (!shown) return state.pred[id] ? t("Window 0 of 6. Press Next window to count the water molecules that cross the membrane.") : t("Window 0 of 6. Make your prediction, then press Next window.");
    const r = rows(id)[shown - 1];
    return t("Window {n} of 6: {in} water molecules crossed into the cell and {out} crossed out. Net: {net}. Cell volume: {volume} units.", {n: r.window, in: r.in, out: r.out, net: signed(r.net), volume: r.volume});
  }
  // Step through windows: one at a time, or all the rest. Focus stays on Next window until the last window, then moves
  // to the comparison with the prediction.
  function step(count) {
    const id = state.current;
    if (!state.pred[id]) { announce(t("Make your prediction first.")); showWindow(); return; }
    state.shown[id] = Math.min(model.WINDOWS, state.shown[id] + count);
    const finished = done(id);
    if (finished && allDone()) unlock(2);
    fresh = true;
    drawBench(finished ? null : "next-window");
    drawTask(); drawTrack();
    if (finished) { $("compare-title").focus(); announce(readout(id) + " " + compareText(id)); }
    else announce(readout(id));
    showWindow();
  }
  function counterTable(parent, id) {
    const shown = state.shown[id];
    const box = el("div", {class: "zsa-oe-tablewrap", tabindex: "0", role: "region", "aria-label": t("Water crossings: {solution}", {solution: name(id)})}, parent);
    const table = el("table", {class: "zsa-oe-table"}, box);
    el("caption", {}, table, t("Water crossings: {solution}", {solution: name(id)}));
    const hr = el("tr", {}, el("thead", {}, table));
    [w("Time window"), w("In (into the cell)"), w("Out (of the cell)"), w("Net (in − out)"), w("Cell volume (units)")].forEach(h => el("th", {scope: "col"}, hr, t(h)));
    const body = el("tbody", {}, table);
    const start = el("tr", {}, body);
    el("th", {scope: "row"}, start, t("Start"));
    ["", "", ""].forEach(x => el("td", {}, start, x));
    el("td", {class: "zsa-oe-num"}, start, String(model.START_VOLUME));
    rows(id).forEach((r, i) => {
      const tr = el("tr", {class: i < shown ? null : "zsa-oe-notyet"}, body);
      el("th", {scope: "row"}, tr, String(r.window));
      if (i < shown) [r.in, r.out, signed(r.net), r.volume].forEach(v => el("td", {class: "zsa-oe-num"}, tr, String(v)));
      else { el("td", {colspan: "4"}, tr, t("not yet")); }
    });
    if (done(id)) {
      const tot = total(id), tr = el("tr", {class: "zsa-oe-total"}, el("tfoot", {}, table));
      el("th", {scope: "row"}, tr, t("Total"));
      [tot.in, tot.out, signed(tot.net), tot.volume].forEach(v => el("td", {class: "zsa-oe-num"}, tr, String(v)));
    }
  }
  // After window 6: the prediction next to the result, and why.
  function compareText(id) {
    const tot = total(id), judged = model.judgePrediction(run, id, state.pred[id]);
    return t(data.messages[judged.key], {in: tot.in, out: tot.out, volume: tot.volume, pred: t(PRED_SHORT[state.pred[id]])});
  }
  function comparison(parent, id) {
    const tot = total(id), result = model.outcome(tot.volume), ok = model.judgePrediction(run, id, state.pred[id]).ok;
    const box = el("section", {class: "zsa-oe-compare", "aria-labelledby": "zsa-oe-compare-title"}, parent);
    el("h3", {id: "zsa-oe-compare-title", tabindex: "-1"}, box, t("Compare with your prediction"));
    el("p", {}, box, t("Result: the cell {result}. Volume: 100 units at the start, {volume} units at the end.", {result: t(RESULT[result]), volume: tot.volume}));
    const p = el("p", {class: "zsa-oe-feedback zsa-oe-feedback--" + (ok ? "good" : "retry")}, box);
    el("span", {class: "zsa-oe-mark", "aria-hidden": "true"}, p, ok ? "✓ " : "↻ ");
    el("span", {}, p, compareText(id));
    const left = IDS.filter(x => !done(x));
    if (!left.length) {
      el("p", {}, box, t("You have observed all three solutions."));
      const row = el("div", {class: "zsa-oe-row"}, box);
      button(t("Go to step 2: Compare two windows"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "bench-next:2"}, row, () => goTo(2));
    } else {
      const row = el("div", {class: "zsa-oe-row"}, box);
      const next = left[0];
      button(t("Try the next solution: {solution}", {solution: name(next)}), "arrow", {"data-zsa-key": "try:" + next}, row, () => {
        state.current = next;
        drawBench("predict:swell");
        announce(t("{solution} ({c} M sugar). The cell has {inside} M sugar inside.", {solution: name(next), c: conc(next), inside: model.INSIDE.toFixed(1)}));
      });
    }
  }

  // ---- The task card ----
  function drawTask() {
    const task = $("task");
    task.replaceChildren();
    el("p", {class: "zsa-oe-eyebrow"}, task, t("Step {n} of 3", {n: state.step}));
    el("h2", {id: "zsa-oe-task-title", tabindex: "-1"}, task, t(STEPS[state.step - 1]));
    [stepObserve, stepCompare, stepExplain][state.step - 1](task);
  }
  function nextButton(parent, n, label) {
    const row = el("div", {class: "zsa-oe-row"}, parent);
    button(t(label), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next:" + n}, row, () => goTo(n));
  }
  function feedback(parent, ok, text, id) {
    const p = el("p", {class: "zsa-oe-feedback zsa-oe-feedback--" + (ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-oe-mark", "aria-hidden": "true"}, p, ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(ok ? w("Correct.") : w("Not yet.")) + " ");
    el("span", {}, p, text);
    return p;
  }
  function resultsTable(parent) {
    const box = el("div", {class: "zsa-oe-tablewrap", tabindex: "0", role: "region", "aria-label": t("Your results")}, parent);
    const table = el("table", {class: "zsa-oe-table"}, box);
    el("caption", {}, table, t("Your results"));
    const hr = el("tr", {}, el("thead", {}, table));
    [w("Outside solution"), w("Your prediction"), w("Total in"), w("Total out"), w("Net"), w("Final volume (units)")].forEach(h => el("th", {scope: "col"}, hr, t(h)));
    const body = el("tbody", {}, table);
    IDS.forEach(id => {
      const tr = el("tr", {}, body), tot = total(id);
      el("th", {scope: "row"}, tr, t("{solution} ({c} M)", {solution: name(id), c: conc(id)}));
      el("td", {}, tr, state.pred[id] ? t(PRED_SHORT[state.pred[id]]) : kit.BLANK);
      if (done(id)) [tot.in, tot.out, signed(tot.net), tot.volume].forEach(v => el("td", {class: "zsa-oe-num"}, tr, String(v)));
      else el("td", {colspan: "4"}, tr, t("not yet"));
    });
  }

  // Step 1: what the model is, then the three solutions on the bench.
  function stepObserve(task) {
    el("p", {}, task, t("This model cell has {c} M sugar inside. Its membrane lets water molecules through, but sugar is too big to cross. You will put the cell in three outside solutions and count the water molecules that cross the membrane in six equal time windows.", {c: model.INSIDE.toFixed(1)}));
    const list = el("ol", {class: "zsa-oe-how"}, task);
    [w("Choose an outside solution on the bench."), w("Predict what the cell will do."), w("Step through the six windows and watch the counts and the cell volume."), w("Compare the result with your prediction, then try the next solution.")].forEach(x => el("li", {}, list, t(x)));
    resultsTable(task);
    const count = IDS.filter(done).length;
    el("p", {class: "zsa-oe-small", id: "zsa-oe-progress"}, task, t("Solutions observed: {n} of 3", {n: count}));
    if (allDone()) {
      el("p", {}, task, t("Water crossed the membrane in both directions in every window of every solution. What changed from one solution to the next was the net movement of water."));
      nextButton(task, 2, w("Go to step 2: Compare two windows"));
    }
  }

  // Step 2: two windows at equal concentrations, side by side, and a chance to revise the explanation.
  function pairValues() {
    const [a, b] = run.pair.map(n => rows("equal")[n - 1]);
    return {a: a.window, b: b.window, ina: a.in, outa: a.out, inb: b.in, outb: b.out};
  }
  function windowCard(parent, n) {
    const r = rows("equal")[n - 1], before = volumeBefore("equal", n);
    const card = el("section", {class: "zsa-oe-window", "aria-labelledby": "zsa-oe-win-" + n}, parent);
    el("h3", {id: "zsa-oe-win-" + n}, card, t("Window {n}", {n}));
    diagram(card, {id: "equal", row: r, small: true});
    const list = el("ul", {class: "zsa-oe-counts"}, card);
    el("li", {}, list, t("Into the cell: {n}", {n: r.in}));
    el("li", {}, list, t("Out of the cell: {n}", {n: r.out}));
    el("li", {}, list, t("Net (in − out): {n}", {n: signed(r.net)}));
    el("li", {}, list, t("Cell volume: {a} units at the start, {b} units at the end", {a: before, b: r.volume}));
  }
  function stepCompare(task) {
    const v = pairValues(), pred = state.pred.equal;
    el("p", {}, task, t("Your prediction for the same sugar outside: the cell would {pred}. Here are two of its windows, side by side.", {pred: t(PRED_SHORT[pred])}));
    const pair = el("div", {class: "zsa-oe-pair"}, task);
    run.pair.forEach(n => windowCard(pair, n));
    const eq = el("aside", {class: "zsa-oe-equilibrium", "aria-labelledby": "zsa-oe-eq-title"}, task);
    el("h3", {id: "zsa-oe-eq-title"}, eq, t("Dynamic equilibrium"));
    el("p", {}, eq, t("Dynamic means moving. Equilibrium means balanced. Water molecules keep crossing the membrane in both directions, but just as many go in as come out. The net movement of water is 0, so the cell stays the same size."));
    const locked = explained();
    const set = el("fieldset", {class: "zsa-oe-choices"}, task);
    el("legend", {}, set, t("The cell did not change size in window {a} or window {b}. Which explanation fits the counts?", v));
    [["stopped", w("Water stopped crossing the membrane, so the cell stayed the same size.")],
      ["both", w("Water kept crossing both ways. The same number went in as came out, so there was no net movement of water.")],
      ["slowing", w("Fewer molecules crossed in window {b} than in window {a}, so osmosis was slowing down and about to stop.")],
      ["sugar", w("Sugar crossed the membrane and balanced the water.")]].forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-oe-choice"}, set);
      const input = el("input", {type: "radio", name: "zsa-oe-explain", value, "data-zsa-key": "explain:" + value}, lab);
      input.checked = state.explain === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { state.explain = value; });
      el("span", {}, lab, t(label, v));
    });
    const row = el("div", {class: "zsa-oe-row", hidden: locked}, task);
    button(t("Check my explanation"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-explain"}, row, () => {
      state.explainResult = model.judgeExplanation(state.explain);
      if (state.explainResult.ok) unlock(3);
      drawTask(); drawTrack();
      announce(t(data.messages[state.explainResult.key], pairValues()));
      focusKey(state.explainResult.ok ? "next:3" : "check-explain");
    });
    if (state.explainResult) feedback(task, state.explainResult.ok, t(data.messages[state.explainResult.key], v), "zsa-oe-explainfb");
    if (locked) nextButton(task, 3, w("Go to step 3: Explain"));
  }

  // Step 3: claim, evidence and reasoning from word banks (shared/zsa-labkit.js), then Copy my data.
  function cerValues() {
    const eq = total("equal"), low = total("lower");
    return {tin: eq.in, tout: eq.out, lin: low.in, lout: low.out, v0: model.START_VOLUME, vl: low.volume, vh: total("higher").volume};
  }
  const CER_TEXT = {
    claim: {tag: w("Claim"), text: w("When the sugar concentration is the same inside and outside the cell, water {crossing}, and there is {net}.")},
    evidence: {tag: w("Evidence"), text: w("With the same sugar outside, {totals} over the six windows, and the cell volume ended at {volume} units.")},
    reasoning: {tag: w("Reasoning"), text: w("The membrane lets water through but not sugar. With the same concentration on both sides, water crosses {rate}, so the crossings {cancel}.")}
  };
  const WORDS = {
    crossing: {both: w("keeps crossing the membrane both ways"), stops: w("stops crossing the membrane"), in: w("only moves into the cell")},
    net: {none: w("no net movement of water"), in: w("a net movement of water into the cell"), out: w("a net movement of water out of the cell")},
    totals: {equal: w("{tin} water molecules crossed in and {tout} crossed out"), zero: w("no water molecules crossed"), lower: w("{lin} water molecules crossed in and {lout} crossed out")},
    volume: {start: "v0", lower: "vl", higher: "vh"}, // plain numbers, so word() reads them from cerValues() untranslated
    rate: {same: w("in and out at the same rate"), "faster-in": w("in faster than out"), one: w("in only one direction")},
    cancel: {cancel: w("cancel out"), stop: w("stop"), add: w("add up inside the cell")}
  };
  const BANK = {crossing: w("Word bank: what the water does"), net: w("Word bank: the net movement"), totals: w("Word bank: your counts"),
    volume: w("Word bank: the final volume"), rate: w("Word bank: how water crosses"), cancel: w("Word bank: what the crossings do")};
  function word(name, value) {
    if (!value) return kit.BLANK;
    if (name === "volume") return String(cerValues()[WORDS.volume[value]]);
    return t(WORDS[name][value], cerValues());
  }
  function sentence(section) {
    const values = {};
    Object.keys(model.CER[section]).forEach(n => { values[n] = word(n, state.cer.picks[n]); });
    return t(CER_TEXT[section].text, values);
  }
  function builder(parent) {
    const res = state.cer.result || {};
    const box = el("section", {class: "zsa-oe-builder", "aria-labelledby": "zsa-oe-cer-title"}, parent);
    el("h3", {id: "zsa-oe-cer-title"}, box, t("Why does the cell stay the same size when water keeps crossing?"));
    const choose = (n, v) => { state.cer.picks[n] = v; state.cer.result = null; drawTask(); drawTrack(); focusKey("zsa-oe-cer-" + n + ":" + v); };
    Object.keys(model.CER).forEach(section => {
      const sec = el("div", {class: "zsa-oe-cer"}, box);
      const h = el("p", {class: "zsa-oe-cer-head"}, sec);
      el("span", {class: "zsa-oe-cer-tag"}, h, t(CER_TEXT[section].tag));
      const p = el("p", {class: "zsa-oe-sentence"}, sec, sentence(section));
      if (res[section]) {
        el("span", {class: "zsa-oe-cer-mark zsa-oe-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? w("(correct)") : w("(try again)")));
        if (!res[section].ok) el("p", {class: "zsa-oe-cer-note"}, sec, t(data.messages[res[section].key], cerValues()));
      }
      Object.keys(model.CER[section]).forEach(n => {
        const options = model.CER[section][n].map(v => [v, word(n, v)]);
        kit.wordBank(sec, {prefix: "zsa-oe", legend: t(BANK[n]), name: "zsa-oe-cer-" + n, options, value: state.cer.picks[n], onPick: v => choose(n, v)});
      });
    });
    const row = el("div", {class: "zsa-oe-row"}, box);
    const msg = () => state.cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      state.cer.result = model.judgeCer(state.cer.picks);
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (state.cer.result) feedback(box, state.cer.result.all, msg(), "zsa-oe-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your counts from the bench."));
    builder(task);
    if (!cerDone()) return;
    const box = el("div", {class: "zsa-oe-done"}, task);
    el("p", {}, box, t("Osmosis is the net movement of water across a membrane. Water molecules never stop crossing. When the concentrations are equal, the crossings balance, so there is no net movement of water."));
    el("p", {class: "zsa-oe-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-oe", t, rows: dataRows(), button});
    const next = el("section", {class: "zsa-oe-followup", "aria-labelledby": "zsa-oe-followup-title"}, box);
    el("h3", {id: "zsa-oe-followup-title"}, next, t("Next: try it with potato cores"));
    el("p", {}, next, t("In the potato osmosis lab, you soak potato cores in sucrose solutions and find the concentration where there is no net movement of water."));
    el("a", {class: "zsa-oe-link", href: i18n.url("../osmosis-lab/"), id: "zsa-oe-potato"}, next, t("Open Osmosis: Potato Cores in Sucrose Solutions"));
    const more = el("div", {class: "zsa-oe-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => {
      startNew();
      $("bench").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
  }
  function dataRows() {
    const out = [[t("Activity"), t("Osmosis at Equilibrium Lab")], [t("Run number (seed)"), String(run.seed)],
      [t("Inside the cell"), t("{c} M sugar", {c: model.INSIDE.toFixed(1)})]];
    IDS.forEach(id => {
      const tot = total(id);
      const pred = state.pred[id] ? t(PRED_SHORT[state.pred[id]]) : kit.BLANK;
      out.push([t("{solution} ({c} M): my prediction", {solution: name(id), c: conc(id)}), pred]);
      out.push([t("{solution} ({c} M): in, out, net, final volume", {solution: name(id), c: conc(id)}),
        done(id) ? t("{in} in, {out} out, net {net}, {volume} units", {in: tot.in, out: tot.out, net: signed(tot.net), volume: tot.volume}) : kit.BLANK]);
    });
    if (allDone()) run.pair.forEach(n => {
      const r = rows("equal")[n - 1];
      out.push([t("Same sugar outside, window {n}", {n}), t("{in} in, {out} out, net {net}", {in: r.in, out: r.out, net: signed(r.net)})]);
    });
    Object.keys(model.CER).forEach(section => out.push([t(CER_TEXT[section].tag), cerDone() ? sentence(section) : kit.BLANK]));
    out.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + run.seed)]);
    return out;
  }

  // ---- Whole page ----
  // On a phone, steps 2 and 3 put the task above the bench (the bench is needed to observe the three solutions).
  function layoutOrder() { root.querySelector(".zsa-oe-layout").classList.toggle("zsa-oe-layout--task-first", state.step > 1); }
  function render() { layoutOrder(); drawBar(); drawTrack(); drawBench(null); drawTask(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-oe-back"]);
  };

  const pinned = model.normalizeSeed(params.get("seed"));
  newRun(pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
