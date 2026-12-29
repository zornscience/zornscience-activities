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
  // opts: {id, row (a window or null), before (volume at the start of the window), label}. The text in the picture is
  // also in its title, the readout and the table, so nothing depends on the drawing alone.
  function hexagon(parent, x, y) {
    const r = 9, pts = [];
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; pts.push((x + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1)); }
    svg("polygon", {points: pts.join(" "), class: "zsa-oe-sugar"}, parent);
  }
  const SUGAR_IN = [[50, 66], [140, 62], [64, 150], [150, 150], [40, 246], [158, 246]];
  const SUGAR_POS = [[300, 60], [252, 240], [348, 148], [256, 148], [352, 240], [302, 180], [250, 64], [352, 66], [302, 140], [378, 184]];
  function diagram(parent, opts) {
    const row = opts.row, id = opts.id;
    const volume = row ? row.volume : model.START_VOLUME;
    const label = row
      ? t("Model cell, {solution}. Window {n} of 6: {in} water molecules crossed into the cell and {out} crossed out. Net: {net}. Cell volume: {volume} units, starting size 100 units.", {solution: name(id).toLowerCase(), n: row.window, in: row.in, out: row.out, net: signed(row.net), volume})
      : t("Model cell, {solution}, before the first window. Cell volume: 100 units.", {solution: name(id).toLowerCase()});
    // One image made of two drawings, so on a phone the whole cell wraps below the close-up and the text stays large.
    const figure = el("div", {class: "zsa-oe-figure" + (opts.small ? " zsa-oe-figure--small" : ""), role: "img", "aria-label": label}, parent);
    // Close-up: inside the cell, the membrane, the outside solution.
    const box = svg("svg", {viewBox: "0 0 406 300", class: "zsa-oe-closeup", "aria-hidden": "true", focusable: "false"}, figure);
    svg("text", {x: 100, y: 26, class: "zsa-oe-svglabel", "text-anchor": "middle"}, box, t("Inside the cell"));
    svg("text", {x: 304, y: 26, class: "zsa-oe-svglabel", "text-anchor": "middle"}, box, t("Outside"));
    svg("rect", {x: 10, y: 40, width: 182, height: 240, rx: 10, class: "zsa-oe-inside"}, box);
    svg("rect", {x: 212, y: 40, width: 184, height: 240, rx: 10, class: "zsa-oe-outside"}, box);
    // The membrane: two rows of beads, with open channels where the water crosses.
    for (let y = 46; y <= 274; y += 12) {
      if (Math.abs(y - 112) < 12 || Math.abs(y - 208) < 12) continue;
      svg("circle", {cx: 197, cy: y, r: 5.5, class: "zsa-oe-bead"}, box);
      svg("circle", {cx: 207, cy: y, r: 5.5, class: "zsa-oe-bead"}, box);
    }
    SUGAR_IN.forEach(([x, y]) => hexagon(box, x, y));
    SUGAR_POS.slice(0, SUGAR_OUT[id]).forEach(([x, y]) => hexagon(box, x, y));
    svg("text", {x: 100, y: 272, class: "zsa-oe-svgsmall", "text-anchor": "middle"}, box, t("{c} M sugar", {c: model.INSIDE.toFixed(1)}));
    svg("text", {x: 304, y: 272, class: "zsa-oe-svgsmall", "text-anchor": "middle"}, box, t("{c} M sugar", {c: conc(id)}));
    if (row) {
      // In: a solid arrow from outside into the cell. Out: a dashed arrow from the cell to the outside. Thickness
      // follows the count; the numbers are written next to each arrow.
      const width = n => (2 + n / 5).toFixed(1);
      svg("path", {d: "M380 112H40", class: "zsa-oe-arrow zsa-oe-arrow--in", "stroke-width": width(row.in)}, box);
      svg("path", {d: "M52 100L30 112L52 124", class: "zsa-oe-arrow zsa-oe-arrow--in", "stroke-width": width(row.in)}, box);
      svg("circle", {cx: 380, cy: 112, r: 7, class: "zsa-oe-water"}, box);
      svg("path", {d: "M24 208H364", class: "zsa-oe-arrow zsa-oe-arrow--out", "stroke-width": width(row.out)}, box);
      svg("path", {d: "M352 196L374 208L352 220", class: "zsa-oe-arrow zsa-oe-arrow--outhead", "stroke-width": width(row.out)}, box);
      svg("circle", {cx: 24, cy: 208, r: 7, class: "zsa-oe-water"}, box);
      svg("text", {x: 300, y: 98, class: "zsa-oe-svgcount", "text-anchor": "middle"}, box, t("In: {n}", {n: row.in}));
      svg("text", {x: 100, y: 194, class: "zsa-oe-svgcount", "text-anchor": "middle"}, box, t("Out: {n}", {n: row.out}));
    }
    // The whole cell: the dashed ring is the starting size; the solid outline follows the volume (not to scale).
    const whole = svg("svg", {viewBox: "0 0 220 300", class: "zsa-oe-wholecell", "aria-hidden": "true", focusable: "false"}, figure);
    svg("text", {x: 110, y: 26, class: "zsa-oe-svglabel", "text-anchor": "middle"}, whole, t("Whole cell"));
    svg("circle", {cx: 110, cy: 150, r: 70, class: "zsa-oe-startring"}, whole);
    svg("circle", {cx: 110, cy: 150, r: (70 * volume / model.START_VOLUME).toFixed(1), class: "zsa-oe-cell"}, whole);
    svg("text", {x: 110, y: 266, class: "zsa-oe-svgcount", "text-anchor": "middle"}, whole, t("{v} units", {v: volume}));
    if (row) svg("text", {x: 110, y: 290, class: "zsa-oe-svgsmall", "text-anchor": "middle"}, whole, t("Net: {net}", {net: signed(row.net)}));
    return figure;
  }
  function key(parent) {
    const list = el("ul", {class: "zsa-oe-key", "aria-label": t("Key")}, parent);
    [["water", w("Small blue circle: water molecule")], ["sugar", w("Orange hexagon: dissolved sugar (cannot cross)")],
      ["bead", w("Pink beads with channels: cell membrane")], ["in", w("Solid arrow: water moving into the cell")],
      ["out", w("Dashed arrow: water moving out of the cell")], ["ring", w("Dashed circle: starting size of the cell")]].forEach(([kind, text]) => {
      const li = el("li", {}, list);
      const s = svg("svg", {viewBox: "0 0 30 20", class: "zsa-oe-keyicon", "aria-hidden": "true", focusable: "false"}, li);
      if (kind === "water") svg("circle", {cx: 15, cy: 10, r: 6, class: "zsa-oe-water"}, s);
      else if (kind === "sugar") hexagon(s, 15, 10);
      else if (kind === "bead") { svg("circle", {cx: 10, cy: 10, r: 5, class: "zsa-oe-bead"}, s); svg("circle", {cx: 20, cy: 10, r: 5, class: "zsa-oe-bead"}, s); }
      else if (kind === "ring") svg("circle", {cx: 15, cy: 10, r: 8, class: "zsa-oe-startring"}, s);
      else svg("path", {d: "M2 10H28", class: "zsa-oe-arrow zsa-oe-arrow--" + kind, "stroke-width": 4}, s);
      el("span", {}, li, t(text));
    });
  }

  // ---- The bench: solution picker, prediction, drawing, window controls, counter table and the comparison ----
  // Keep the key and data table available below the active window on phones.
  const phone = matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
  function placeWindow() {
    const bench = $("bench"), scene = bench.querySelector(".zsa-oe-scene");
    const key = bench.querySelector(".zsa-oe-key"), table = bench.querySelector(".zsa-oe-tablewrap");
    const compare = bench.querySelector(".zsa-oe-compare");
    if (phone.matches) {
      table.before(key);
      if (compare) key.before(compare);
    } else {
      scene.append(key);
      if (compare) table.after(compare);
    }
  }
  function showWindow() {
    const active = document.activeElement;
    if (!phone.matches || !active.matches('[data-zsa-key="next-window"], [data-zsa-key="all-windows"], #zsa-oe-compare-title')) return;
    const scene = $("bench").querySelector(".zsa-oe-figure").getBoundingClientRect();
    const end = active.closest(".zsa-oe-row") || active;
    const top = Math.min(scene.top, end.getBoundingClientRect().top) - 8;
    const bottom = Math.max(scene.bottom, end.getBoundingClientRect().bottom, $("readout").getBoundingClientRect().bottom) + 8;
    if (bottom - top <= innerHeight && (top < 0 || bottom > innerHeight)) {
      window.scrollBy({top: top < 0 ? top : bottom - innerHeight, behavior: "instant"});
    }
  }
  phone.addEventListener("change", () => { placeWindow(); showWindow(); });
  matchMedia("(orientation: landscape)").addEventListener("change", showWindow);
  $("bench").addEventListener("focusin", e => {
    if (e.target.matches(":focus-visible")) showWindow();
  });

  function drawBench(focus) {
    const bench = $("bench");
    bench.replaceChildren();
    el("h2", {class: "zsa-oe-benchtitle"}, bench, t("Model cell"));
    const picker = el("div", {class: "zsa-oe-picker", role: "group", "aria-label": t("Choose an outside solution")}, bench);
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
    const id = state.current, shown = state.shown[id], row = shown ? rows(id)[shown - 1] : null;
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
    // Drawing, key and readout.
    const scene = el("div", {class: "zsa-oe-scene"}, bench);
    diagram(scene, {id, row});
    key(scene);
    el("p", {class: "zsa-oe-readout", id: "zsa-oe-readout"}, bench, readout(id));
    // Window controls. Before the prediction they say why they do nothing yet.
    if (!done(id)) {
      const controls = el("div", {class: "zsa-oe-row"}, bench);
      const waiting = !state.pred[id];
      button(t("Next window"), "step", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next-window", "aria-disabled": waiting ? "true" : null, "aria-describedby": waiting ? "zsa-oe-needpred" : null}, controls, () => step(1));
      button(t("Show all windows"), "skip", {"data-zsa-key": "all-windows", "aria-disabled": waiting ? "true" : null, "aria-describedby": waiting ? "zsa-oe-needpred" : null}, controls, () => step(model.WINDOWS));
      if (waiting) el("p", {class: "zsa-oe-small", id: "zsa-oe-needpred"}, controls, t("Make your prediction first."));
    }
    counterTable(bench, id);
    if (done(id)) comparison(bench, id);
    if (phone.matches) placeWindow();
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
