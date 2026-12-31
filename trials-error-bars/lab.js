// Trials and Error Bars: the page. Reads the trials table, and redraws the graph, the averages, the comparison, the
// straightened graph and the lab report caption as the student types. Math is in model.js, drawing in chart.js, words
// and examples in data.js. Everything stays in this tab: nothing is stored or sent.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="trials-error-bars"]');
  if (!root) return;
  var M, C, D, i18n;
  function ask(name, set) { root.dispatchEvent(new CustomEvent(name, {detail: {receive: set}})); }
  ask("zsa:request-model", function (v) { M = v; });
  ask("zsa:request-chart", function (v) { C = v; });
  ask("zsa:request-data", function (v) { D = v; });
  ask("zsa:request-i18n", function (v) { i18n = v; });
  if (!M || !C || !D || !i18n) return;
  function t(text, values) { return i18n.text(text, values); }
  function $(id) { return document.getElementById("zsa-teb-" + id); }
  function el(tag, attrs, parent, text) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] !== undefined && attrs[k] !== null && attrs[k] !== false) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]); });
    if (text !== undefined) n.textContent = text;
    if (parent) parent.append(n);
    return n;
  }
  function svg(tag, attrs, parent) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (parent) parent.append(n);
    return n;
  }
  var MAX_ROWS = 20, MAX_TRIALS = 30, FIELDS = ["xname", "xunit", "yname", "yunit"];
  var state = {rows: [], cols: 3, example: null, view: "averages", bars: "2se", y: "same", x: "same", pair: [0, 1], math: 0, shape: ""};
  var before = null, now = null, spec = null, shown = null, shownKey = "", frame = 0, speakTimer = 0, lastCell = null;
  var still = matchMedia("(prefers-reduced-motion: reduce)"), touch = matchMedia("(pointer: coarse)"), roomy = matchMedia("(min-width: 1000px)");

  /* ---------- Words made from what the student typed ---------- */
  function val(id) { return $(id).value.trim(); }
  function name(axis) { return val(axis + "name") || axis; }
  function withUnit(label, unit) { return unit ? label + " (" + unit + ")" : label; }
  // "Plant height" reads "plant height" inside a sentence; pH, DNA and [A] keep their case.
  function low(text) { return /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text; }
  function changed(id, label) {
    var bare = /^([^\s()+\-/*]+|\[.*\])$/.test(label), wrap = bare ? label : "(" + label + ")";
    return id === "sq" ? wrap + "²" : id === "sqrt" ? "√" + wrap : id === "inv" ? "1/" + wrap : id === "inv2" ? "1/" + wrap + "²" : id === "ln" ? (/^\[.*\]$/.test(label) ? "ln" + label : "ln(" + label + ")") : label;
  }
  function unitOf(axis, id) {
    var typed = val(axis + "unit");
    return !typed || id === "ln" ? "" : id === "same" ? typed : M.writeUnit(M.raise(M.unit(typed), M.CHANGE[id].pow));
  }
  function barText() { return state.bars === "2se" ? t("±2 SE") : state.bars === "se" ? t("±1 SE") : t("±1 s"); }
  function rowName(row, i) { return row.x.trim() || t("Row {n}", {n: i + 1}); }
  function longName(d) { return now.numeric && val("xunit") && d.x !== null ? d.name + " " + val("xunit") : d.name; }
  function between(a, b) { return t("{low} to {high}", {low: a, high: b}); }

  /* ---------- Reading the table ---------- */
  function read() {
    var issues = [], data = [];
    state.rows.forEach(function (row, i) {
      var values = [], typed = 0;
      row.trials.slice(0, state.cols).forEach(function (raw, j) {
        var bad = M.problem(raw);
        if (bad) { issues.push({row: i, col: j, kind: bad, raw: raw.trim()}); return; }
        var v = M.number(raw);
        if (v !== null) { values.push(v); typed = Math.max(typed, M.places(raw)); }
      });
      if (values.length) data.push({row: i, name: rowName(row, i), text: row.x.trim(), x: M.number(row.x), values: values, typed: Math.min(typed, 12), st: M.stats(values)});
    });
    var named = data.filter(function (d) { return d.text; }), numeric = named.length > 0 && named.every(function (d) { return d.x !== null; });
    return {issues: issues, data: data, numeric: numeric, points: numeric ? data.filter(function (d) { return d.x !== null; }) : [], nameless: numeric ? data.filter(function (d) { return !d.text; }) : []};
  }
  function asBars() { return !now.numeric || state.shape === "bars"; }
  function hueOf(d) { return now.numeric ? 0 : Math.max(0, now.data.indexOf(d)) < 8 ? Math.max(0, now.data.indexOf(d)) : 0; }
  function mean(d) { return M.level(d.st.mean, d.st, d.typed); }
  function ends(d) { var e = M.reach(d.st, "2se"); return e === null ? null : [M.level(d.st.mean - e, d.st, d.typed), M.level(d.st.mean + e, d.st, d.typed)]; }

  /* ---------- The trials table ---------- */
  function snapshot() {
    var s = {rows: state.rows.map(function (r) { return {x: r.x, trials: r.trials.slice()}; }), cols: state.cols, example: state.example};
    FIELDS.forEach(function (f) { s[f] = $(f).value; });
    return s;
  }
  function restore(s) {
    state.rows = s.rows; state.cols = s.cols; state.example = s.example;
    FIELDS.forEach(function (f) { $(f).value = s[f]; });
    drawRows(); update();
  }
  function blank(cols) { return {x: "", trials: Array.from({length: cols}, function () { return ""; })}; }
  function used() { return state.rows.some(function (r) { return r.x.trim() || r.trials.some(function (v) { return v.trim(); }); }); }
  // Anything that replaces or removes data can be undone once.
  function undoable(message, act, top) {
    before = snapshot(); act();
    // The bar shows up next to what was pressed: under the examples, or under the table.
    if (top) root.querySelector(".zsa-teb-start").after($("undo-bar")); else $("paste").before($("undo-bar"));
    $("undo-text").textContent = message; $("undo-bar").hidden = false;
  }
  function forget() { before = null; $("undo-bar").hidden = true; }
  function cell(i, j) { return $("rows").querySelector('[data-row="' + i + '"][data-col="' + j + '"]'); }
  // More than three trials, or a long name, give a row two lines. This runs when focus moves to another cell, so nothing
  // jumps while a name is being typed or a button is being pressed.
  function layRows() { $("rows").classList.toggle("zsa-teb-rows--two", state.cols > 3 || state.rows.some(function (r) { return r.x.trim().length > 9; })); }
  function drawRows() {
    var host = $("rows"); host.replaceChildren(); lastCell = null; layRows();
    state.rows.forEach(function (row, i) {
      var group = el("div", {class: "zsa-teb-row", role: "group"}, host), dot = svg("svg", {class: "zsa-teb-dot", viewBox: "0 0 14 14", width: 14, height: 14, "aria-hidden": "true"}, group);
      svg("circle", {cx: 7, cy: 7, r: 6}, dot);
      var x = el("input", {class: "zsa-teb-x", type: "text", "data-row": i, "data-col": -1, maxlength: 60, autocomplete: "off", spellcheck: "false"}, group);
      x.value = row.x;
      var cells = el("div", {class: "zsa-teb-cells"}, group);
      for (var j = 0; j < state.cols; j++) {
        var c = el("input", {class: "zsa-teb-cell", type: "text", inputmode: "decimal", "data-row": i, "data-col": j, maxlength: 30, autocomplete: "off", spellcheck: "false", "aria-describedby": "zsa-teb-problems"}, cells);
        c.value = row.trials[j] || "";
      }
      el("span", {class: "zsa-teb-mean"}, group);
      var kill = el("button", {class: "zsa-teb-kill", type: "button", "data-kill": i}, group);
      var cross = svg("svg", {viewBox: "0 0 24 24", width: 18, height: 18, "aria-hidden": "true", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round"}, kill);
      svg("path", {d: "M6 6l12 12M18 6L6 18"}, cross);
    });
    nameCells();
  }
  // Names and placeholders follow the language and the typed row names.
  function nameCells() {
    Array.from($("rows").children).forEach(function (group, i) {
      var row = rowName(state.rows[i], i), x = group.querySelector(".zsa-teb-x");
      group.setAttribute("aria-label", row);
      x.setAttribute("aria-label", t("{x}, row {n}", {x: withUnit(val("xname") || t("What you changed"), val("xunit")), n: i + 1}));
      x.placeholder = t("x or group");
      group.querySelectorAll(".zsa-teb-cell").forEach(function (c, j) { c.setAttribute("aria-label", t("{row}, trial {n}", {row: row, n: j + 1})); c.placeholder = state.cols > 3 ? "#" + (j + 1) : t("trial {n}", {n: j + 1}); });
      group.querySelector(".zsa-teb-kill").setAttribute("aria-label", t("Remove {row}", {row: row}));
      group.querySelector(".zsa-teb-kill").disabled = state.rows.length < 2;
    });
  }
  function touchCells() {
    Array.from($("rows").children).forEach(function (group, i) {
      var d = now.data.filter(function (k) { return k.row === i; })[0], out = group.querySelector(".zsa-teb-mean"), dot = group.querySelector("circle");
      out.textContent = d ? "x̄ = " + mean(d) : "";
      dot.setAttribute("fill", d ? C.hue(hueOf(d), "light") : "#cbd5e1");
      group.querySelectorAll(".zsa-teb-cell").forEach(function (c, j) {
        var bad = now.issues.some(function (k) { return k.row === i && k.col === j; });
        if (bad) c.setAttribute("aria-invalid", "true"); else c.removeAttribute("aria-invalid");
      });
    });
  }
  function grow(rows, cols) {
    state.cols = Math.min(MAX_TRIALS, Math.max(state.cols, cols));
    while (state.rows.length < Math.min(MAX_ROWS, rows)) state.rows.push(blank(state.cols));
    state.rows.forEach(function (r) { while (r.trials.length < state.cols) r.trials.push(""); });
  }
  function put(rows, cols) { state.rows = rows; state.cols = cols; grow(rows.length, cols); }
  function load(id) {
    var ex = D.examples[id];
    put(ex.rows.map(function (r) { return {x: t(r[0]), trials: r.slice(1)}; }), ex.rows[0].length - 1);
    FIELDS.forEach(function (f) { $(f).value = ex[f] ? t(ex[f]) : ""; });
    state.example = id; state.pair = [0, 1]; state.math = 0; state.shape = "";
  }

  /* ---------- The graph ---------- */
  function sizeOf() {
    var w = Math.max(280, Math.round($("chart").clientWidth || 640));
    return {w: w, h: Math.round(w < 520 ? Math.max(330, w * 1.02) : Math.min(470, Math.max(360, w * 0.6)))};
  }
  function tipFor(d, value, kind) {
    var u = val("yunit"), lines = [longName(d), "x̄ = " + value + (u ? " " + u : "")], e = M.reach(d.st, kind);
    if (e !== null) lines.push(barText() + ": " + between(M.level(d.st.mean - e, d.st, d.typed), M.level(d.st.mean + e, d.st, d.typed)));
    lines.push("n = " + d.st.n);
    return lines;
  }
  function transformed(yId, xId) {
    return M.straighten(now.points.map(function (d) { return {row: d.row, x: d.x, mean: d.st.mean, e: M.reach(d.st, state.bars), trials: d.values}; }), yId, xId);
  }
  function autoTitle() {
    if (state.view === "straighten" && ready()) return t("{y} vs. {x}", {y: changed(state.y, name("y")), x: changed(state.x, low(name("x")))});
    return asBars() ? t("{y} by {x}", {y: name("y"), x: low(name("x"))}) : t("{y} vs. {x}", {y: name("y"), x: low(name("x"))});
  }
  function ready() { return now.numeric && now.points.length > 2 && new Set(now.points.map(function (d) { return d.x; })).size > 2; }
  function makeSpec() {
    var trials = $("trials").checked, anyBar = false, out = {title: val("title") || autoTitle(), note: state.example ? t("Made-up practice data") : "", key: []};
    if (state.view === "averages") {
      var bars = asBars(), use = bars ? now.data : now.points;
      out.kind = bars ? "bars" : "points";
      out.xLabel = withUnit(name("x"), val("xunit")); out.yLabel = withUnit(name("y"), val("yunit"));
      out.zeroX = out.zeroY = $("zero").checked;
      out.marks = use.map(function (d) {
        var e = M.reach(d.st, state.bars); if (e !== null) anyBar = true;
        return {name: d.name, x: d.x, mean: d.st.mean, lo: e === null ? null : d.st.mean - e, hi: e === null ? null : d.st.mean + e, trials: trials ? d.values : [], hue: hueOf(d), label: mean(d), tip: tipFor(d, mean(d), state.bars)};
      });
      out.key.push([bars ? "bar" : "mean", t("Mean")]);
    } else {
      var made = transformed(state.y, state.x);
      out.kind = "points"; out.made = made;
      out.xLabel = withUnit(changed(state.x, name("x")), unitOf("x", state.x)); out.yLabel = withUnit(changed(state.y, name("y")), unitOf("y", state.y));
      out.zeroX = $("zero").checked && state.x !== "ln"; out.zeroY = $("zero").checked && state.y !== "ln";
      out.marks = made.points.map(function (p) {
        var d = now.points.filter(function (k) { return k.row === p.row; })[0]; if (p.bar) anyBar = true;
        return {name: d.name, x: p.x, mean: p.y, lo: p.bar && p.bar.lo, hi: p.bar && p.bar.hi, openLo: p.bar && p.bar.openLo, openHi: p.bar && p.bar.openHi, trials: trials ? p.trials : [], hue: 0,
          tip: [longName(d), changed(state.x, name("x")) + " = " + M.sig(p.x, 3), changed(state.y, name("y")) + " = " + M.sig(p.y, 3)]};
      });
      out.fit = $("line").checked ? M.fit(made.points) : null;
      out.triangle = function (v, axis) { var u = unitOf(axis, state[axis]); return v + (u ? " " + u : ""); };
      out.key.push(["mean", t("Mean")]);
    }
    if (!out.marks.length) { out.key = []; out.empty = t("Your graph appears here as you type."); if (!val("title") && !val("xname") && !val("yname")) out.title = ""; return out; }
    if (anyBar) out.key.push(["error", barText()]);
    if (trials && out.marks.length) out.key.push(["trial", t("Each trial")]);
    if (out.fit) out.key.push(["fit", t("Best fit")]);
    return out;
  }
  function describe() {
    if (!spec.marks.length) return t("Empty graph. Type your trials to see it.");
    var list = spec.marks.map(function (m) { return m.tip.join(", "); }).join("; ");
    return spec.title + ". " + spec.xLabel + "; " + spec.yLabel + ". " + list + ".";
  }
  function paint(g) { $("chart").replaceChildren(C.draw(g, "dark", describe())); }
  function drawChart(animate) {
    var s = sizeOf(), next = C.build(spec, s.w, s.h), from = shown;
    cancelAnimationFrame(frame);
    if (!animate || still.matches || document.hidden || !from || C.mix(from, next, 0) === next) { shown = next; paint(next); return; }
    var start = null;
    (function step(time) {
      if (start === null && time) start = time;
      var k = start === null ? 0 : Math.min(1, (time - start) / 650), ease = 1 - Math.pow(1 - k, 3);
      shown = C.mix(from, next, ease); paint(shown);
      if (k < 1) frame = requestAnimationFrame(step);
    }());
  }
  function hover(event) {
    var chart = $("chart"), old = chart.querySelector("[data-zsa-tip]");
    if (old) old.remove();
    if (!event || !shown || shown.moving || !shown.marks.length) return;
    var box = chart.firstElementChild.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top, best = null, near = 1e9;
    shown.marks.forEach(function (m) {
      var inBar = shown.kind === "bars" && Math.abs(x - m.x) < m.bw / 2 + 8 && y > shown.plot.y, d = inBar ? 0 : Math.hypot(x - m.x, y - m.y);
      if (d < near) { near = d; best = m; }
    });
    if (!best || near > 44) return;
    var tip = C.tip(shown, best); tip.setAttribute("data-zsa-tip", ""); chart.firstElementChild.append(tip);
  }

  /* ---------- Averages ---------- */
  function drawAverages() {
    var body = $("table-body"); body.replaceChildren();
    $("table-x").textContent = withUnit(val("xname") || t("Group"), val("xunit"));
    now.data.forEach(function (d) {
      var tr = el("tr", {}, body), th = el("th", {scope: "row"}, tr), e = ends(d);
      var dot = svg("svg", {class: "zsa-teb-dot", viewBox: "0 0 14 14", width: 12, height: 12, "aria-hidden": "true"}, th);
      svg("circle", {cx: 7, cy: 7, r: 6, fill: C.hue(hueOf(d), "light")}, dot);
      th.append(d.name);
      [String(d.st.n), mean(d), d.st.sd === null ? "·" : M.sig(d.st.sd, 2), d.st.se === null ? "·" : M.sig(d.st.se, 2), e ? between(e[0], e[1]) : "·"].forEach(function (v, i) {
        var td = el("td", {class: i === 1 ? "zsa-teb-strong" : null}, tr);
        if (v === "·") { el("span", {"aria-hidden": "true"}, td, "·"); el("span", {class: "zsa-sr-only"}, td, t("needs 2 trials")); } else td.textContent = v;
      });
    });
    $("table-card").hidden = !now.data.length;
    var one = now.data.filter(function (d) { return d.st.n === 1; }), few = now.data.some(function (d) { return d.st.n > 1 && d.st.n < 5; });
    $("few").textContent = one.length ? t("One trial has no spread, so {name} gets no error bar. Add another trial.", {name: longName(one[0])}) : few ? t("With fewer than 5 trials, ±2 SE is only a rough guide. More trials make it more trustworthy.") : "";
    var u = val("yunit");
    $("reading").textContent = !now.data.length ? t("Type at least two trials in a row to see its error bar.") : state.bars === "2se" ? t("Each bar runs 2 SE above and below the mean. We are about 95% confident the true mean is inside it.") :
      state.bars === "se" ? t("Each bar runs 1 SE above and below the mean. It shows how much the mean would shift from sample to sample.") : t("Each bar runs 1 standard deviation above and below the mean. It shows how spread out the trials are.");
    drawCompare(u); drawMath(u);
  }
  function options(select, chosen) {
    select.replaceChildren();
    now.data.forEach(function (d, i) { el("option", {value: i, selected: i === chosen}, select, longName(d)); });
    select.value = String(chosen);
  }
  function drawCompare(u) {
    var many = now.data.length > 1, max = now.data.length - 1;
    $("compare").hidden = !many;
    if (!many) return;
    state.pair = [Math.min(state.pair[0], max), Math.min(state.pair[1], max)];
    if (state.pair[0] === state.pair[1]) state.pair[1] = state.pair[0] ? 0 : 1;
    options($("pair-a"), state.pair[0]); options($("pair-b"), state.pair[1]);
    var a = now.data[state.pair[0]], b = now.data[state.pair[1]], c = M.compare(a.st, b.st), box = $("verdict"), host = $("ranges");
    host.replaceChildren();
    box.setAttribute("data-kind", c === null ? "wait" : c.overlap ? "overlap" : "apart");
    if (c === null) { $("verdict-title").textContent = t("Not enough trials yet"); $("verdict-text").textContent = t("Each group needs at least 2 trials."); return; }
    $("verdict-title").textContent = c.overlap ? t("The bars overlap") : t("The bars do not overlap");
    $("verdict-text").textContent = c.overlap ? t("The data do not support a real difference. Chance alone could explain the gap.") : t("The difference between the means is likely real.");
    // The two intervals on one number line, with the part they share shaded.
    var w = Math.max(240, Math.min(560, Math.round(host.clientWidth || 420))), h = 108, all = c.a.concat(c.b), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), span = hi - lo || Math.abs(hi) || 1;
    function px(v) { return Math.round((46 + (v - lo) / span * (w - 92)) * 10) / 10; }
    var pic = svg("svg", {viewBox: "0 0 " + w + " " + h, width: w, height: h, role: "img", "aria-label": [a, b].map(function (d) { var e = ends(d); return longName(d) + ": " + between(e[0], e[1]) + (u ? " " + u : ""); }).join("; ")}, host);
    if (c.shared) svg("rect", {x: px(c.shared[0]), y: 4, width: Math.max(2, px(c.shared[1]) - px(c.shared[0])), height: h - 8, rx: 4, fill: "#f59e0b", "fill-opacity": 0.22}, pic);
    [[a, c.a, 34], [b, c.b, 84]].forEach(function (k, i) {
      var y = k[2], hue = C.hue(now.numeric ? i : hueOf(k[0]), "light"), e = ends(k[0]);
      svg("path", {d: "M" + px(k[1][0]) + " " + y + "H" + px(k[1][1]) + "M" + px(k[1][0]) + " " + (y - 8) + "v16M" + px(k[1][1]) + " " + (y - 8) + "v16", stroke: hue, "stroke-width": 4, "stroke-linecap": "round", fill: "none"}, pic);
      svg("circle", {cx: px(k[0].st.mean), cy: y, r: 7, fill: hue, stroke: "#ffffff", "stroke-width": 2}, pic);
      [[k[1][0], e[0], "end", -10], [k[1][1], e[1], "start", 10]].forEach(function (q) { var n = svg("text", {x: px(q[0]) + q[3], y: y + 5, "text-anchor": q[2], "font-size": 14, "font-weight": 600, fill: "#0f1f3a"}, pic); n.textContent = q[1]; });
      var label = svg("text", {x: px(k[0].st.mean), y: y - 14, "text-anchor": "middle", "font-size": 13, fill: "#334155"}, pic);
      label.textContent = C.wrap(longName(k[0]), 150, 13, 1)[0];
    });
  }
  function drawMath(u) {
    var usable = now.data.filter(function (d) { return d.st.n > 1; });
    $("math").hidden = !usable.length;
    if (!usable.length) return;
    if (!now.data[state.math] || now.data[state.math].st.n < 2) state.math = now.data.indexOf(usable[0]);
    options($("math-pick"), state.math);
    var d = now.data[state.math], s = d.st, body = $("math-body"), steps = $("math-steps"), unit = u ? " " + u : "";
    var more = Math.min(12, d.typed + 2), short = function (v) { return M.sig(v, 4); };
    body.replaceChildren(); steps.replaceChildren();
    d.values.forEach(function (v) {
      var tr = el("tr", {}, body);
      el("td", {}, tr, M.fixed(v, d.typed)); el("td", {}, tr, Math.abs(v) >= 1e6 ? M.sig(v - s.mean, 4) : M.fixed(v - s.mean, more)); el("td", {}, tr, M.sig((v - s.mean) * (v - s.mean), 4));
    });
    var e = ends(d);
    [[t("Mean"), "x̄ = Σx ÷ n = " + M.fixed(s.sum, d.typed) + " ÷ " + s.n + " = " + mean(d) + unit],
      [t("Range"), M.fixed(s.max, d.typed) + " − " + M.fixed(s.min, d.typed).replace(/^−(.*)$/, "(−$1)") + " = " + M.fixed(s.range, d.typed) + unit],
      [t("Standard deviation"), "s = √[ Σ(x − x̄)² ÷ (n − 1) ] = √(" + short(s.ss) + " ÷ " + (s.n - 1) + ") = " + short(s.sd) + " ≈ " + M.sig(s.sd, 2) + unit],
      [t("Standard error"), t("SE = s ÷ √n") + " = " + short(s.sd) + " ÷ √" + s.n + " = " + short(s.se) + " ≈ " + M.sig(s.se, 2) + unit],
      [t("Error bar"), "x̄ ± 2 " + t("SE") + " = " + mean(d) + " ± " + M.sig(2 * s.se, 2) + ": " + between(e[0], e[1]) + unit]
    ].forEach(function (k) { el("dt", {}, steps, k[0]); el("dd", {}, steps, k[1]); });
  }

  /* ---------- Straighten a curve ---------- */
  function tileName(y, x) {
    var ys = {same: "y", sq: "y²", sqrt: "√y", inv: "1/y", ln: "ln y"}, xs = {same: "x", sq: "x²", sqrt: "√x", inv: "1/x", inv2: "1/x²", ln: "ln x"};
    return t("{y} vs. {x}", {y: ys[y], x: xs[x]});
  }
  function drawGallery() {
    var host = $("gallery"), focus = document.activeElement && document.activeElement.getAttribute("data-tile"); host.replaceChildren();
    M.GALLERY.forEach(function (k, i) {
      var on = state.y === k[0] && state.x === k[1], b = el("button", {class: "zsa-teb-tile", type: "button", "aria-pressed": on ? "true" : "false", "data-tile": i}, host);
      b.append(C.mini(transformed(k[0], k[1]).points, 104, 66));
      el("span", {}, b, tileName(k[0], k[1]));
    });
    if (focus !== null && focus !== undefined) { var again = host.querySelector('[data-tile="' + focus + '"]'); if (again) again.focus(); }
  }
  function drawSlope() {
    var ok = ready(), fit = ok ? M.fit(spec.made.points) : null, yl = changed(state.y, name("y")), xl = changed(state.x, name("x")), yu = unitOf("y", state.y), xu = unitOf("x", state.x);
    $("need").hidden = ok; $("gallery-box").hidden = !ok; $("slope-box").hidden = !ok; $("slope-card").hidden = !ok; $("chart").hidden = state.view === "straighten" && !ok;
    if (!ok) { $("need-text").textContent = now.numeric ? t("Straightening needs at least 3 different x values.") : t("Straightening needs a number for x in every row."); return; }
    $("pick-y").value = state.y; $("pick-x").value = state.x;
    var notes = [], hot = /°\s*[CF]|^[CF]$|celsius|fahrenheit/i;
    if (spec.made.skipped.length) notes.push(t("Left out, because this math has no answer there: {list}.", {list: spec.made.skipped.map(function (k) { return (k.axis === "x" ? name("x") : name("y")) + " = " + M.sig(k.value, 3); }).join(", ")}));
    if ((/^inv|ln/.test(state.x) && hot.test(val("xunit"))) || (/^inv|ln/.test(state.y) && hot.test(val("yunit")))) notes.push(t("Change temperatures to kelvins first. This math needs a scale that starts at absolute zero."));
    $("straight-note").textContent = notes.join(" ");
    $("fit-ok").hidden = !fit;
    var hint = D.hints[state.y + "|" + state.x];
    $("hint").textContent = hint ? t(hint) : t("Your own mix. If the points line up, the slope tells you how the two axes are linked.");
    if (!fit) { $("slope").textContent = t("Not enough points"); return; }
    var map = state.y === "ln" ? {} : M.raise(M.unit(val("yunit")), M.CHANGE[state.y].pow), under = state.x === "ln" ? {} : M.raise(M.unit(val("xunit")), M.CHANGE[state.x].pow);
    var unit = M.writeUnit(M.over(map, under)), missing = (state.y !== "ln" && !val("yunit")) || (state.x !== "ln" && !val("xunit"));
    $("slope").textContent = M.sig(fit.slope, 3) + (unit && !missing ? " " + unit : "");
    $("slope-unit").textContent = missing ? t("Type both units to see the units of the slope.") : unit ? "" : t("This slope has no units.");
    $("intercept").textContent = M.sig(fit.intercept, 3) + (yu ? " " + yu : "");
    $("r2").textContent = fit.r2 === null ? t("none (flat line)") : M.r2(fit.r2);
    $("equation").textContent = yl + " = " + M.sig(fit.slope, 3) + " × " + xl + (fit.intercept < 0 ? " − " : " + ") + M.sig(Math.abs(fit.intercept), 3);
    $("slope-words").textContent = t(fit.slope > 0 ? "When {x} goes up by 1{xu}, {y} goes up by {m}{yu}." : fit.slope < 0 ? "When {x} goes up by 1{xu}, {y} goes down by {m}{yu}." : "{y} stays the same as {x} changes.", {x: changed(state.x, low(name("x"))), y: changed(state.y, low(name("y"))), xu: xu ? " " + xu : "", yu: yu ? " " + yu : "", m: M.sig(Math.abs(fit.slope), 3)});
  }

  /* ---------- For the lab report ---------- */
  function trialsText() {
    // Only the points on the graph count: straightening can leave one out, like 1/x at x = 0.
    var on = state.view !== "straighten" ? null : spec.marks.length ? spec.made.points.map(function (p) { return p.row; }) : [];
    var list = (on ? now.points.filter(function (d) { return on.indexOf(d.row) >= 0; }) : asBars() ? now.data : now.points).map(function (d) { return d.st.n; });
    if (!list.length) return "";
    var a = Math.min.apply(null, list), b = Math.max.apply(null, list);
    return a === b ? (a === 1 ? t("1 trial") : t("{n} trials", {n: a})) : t("{a} to {b} trials", {a: a, b: b});
  }
  function caption() {
    if (!spec.marks.length) return t("Your figure caption will appear here.");
    var values = {y: low(name("y")), x: low(name("x")), n: trialsText(), bars: barText()}, some = spec.marks.some(function (m) { return m.lo !== null && m.lo !== undefined || m.openLo || m.openHi; });
    var text = state.view === "straighten" ? t("Figure 1. {y} vs. {x}.", {y: changed(state.y, name("y")), x: changed(state.x, low(name("x")))}) : asBars() ? t("Figure 1. Mean {y} by {x}.", values) : t("Figure 1. Mean {y} vs. {x}.", values);
    text += " " + (some ? t("Each mean is from {n}, and error bars show {bars}.", values) : t("Each mean is from {n}.", values));
    var fit = spec.fit;
    if (fit) text += " " + t("The line of best fit has a slope of {m} and R² = {r}.", {m: $("slope").textContent, r: fit.r2 === null ? "0" : M.r2(fit.r2)});
    if (state.example) text += " " + t("Made-up practice data.");
    return text;
  }
  function tableRows(full) {
    var straight = state.view === "straighten" && ready(), head = [withUnit(name("x"), val("xunit"))];
    for (var j = 0; j < state.cols; j++) head.push(t("Trial {n}", {n: j + 1}));
    head.push(withUnit(t("Mean"), val("yunit")), "s", t("SE"), "2 " + t("SE"));
    if (straight) head.push(withUnit(changed(state.x, name("x")), unitOf("x", state.x)), withUnit(changed(state.y, name("y")), unitOf("y", state.y)));
    return [head].concat(now.data.map(function (d) {
      var row = [d.name], st = d.st, num = function (v, short) { return v === null ? "" : full ? String(Number(v.toPrecision(12))) : short; };
      for (var j = 0; j < state.cols; j++) { var v = M.number(state.rows[d.row].trials[j]); row.push(v === null ? "" : full ? String(v) : M.tidy(state.rows[d.row].trials[j]).replace("-", "−")); }
      row.push(num(st.mean, mean(d)), num(st.sd, st.sd === null ? "" : M.sig(st.sd, 2)), num(st.se, st.se === null ? "" : M.sig(st.se, 2)), st.se === null ? "" : num(2 * st.se, M.sig(2 * st.se, 2)));
      if (straight) { var p = spec.made.points.filter(function (k) { return k.row === d.row; })[0]; row.push(p ? num(p.x, M.sig(p.x, 3)) : "", p ? num(p.y, M.sig(p.y, 3)) : ""); }
      return row;
    }));
  }
  function done(text) { $("report-status").textContent = text; }
  function fileName(end) { return ((val("title") || autoTitle()).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/²/g, "2").replace(/√/g, "sqrt-").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 60) || "zornscience-graph") + "." + end; }
  function save(href, end) { var a = el("a", {href: href, download: fileName(end)}, root); a.click(); a.remove(); }
  // The picture is drawn again on white at a fixed size, so it is the same from a phone and a laptop.
  function picture(use, fail) {
    var source = new XMLSerializer().serializeToString(C.draw(C.build(spec, 960, 620), "light", describe())), image = new Image();
    image.onload = function () {
      try { var canvas = document.createElement("canvas"); canvas.width = 1920; canvas.height = 1240; canvas.getContext("2d").drawImage(image, 0, 0, 1920, 1240); use(canvas); } catch (error) { fail(); }
    };
    image.onerror = fail;
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  }
  function sorry() { done(t("That did not work in this browser. Try Download graph.")); }
  function copyText(text, message, node) {
    function select() {
      var range = document.createRange(), pick = getSelection(); range.selectNodeContents(node); pick.removeAllRanges(); pick.addRange(range);
      done(t("Selected. Press Ctrl+C, or Command+C on a Mac, to copy it."));
    }
    if (!navigator.clipboard || !navigator.clipboard.writeText) { select(); return; }
    navigator.clipboard.writeText(text).then(function () { done(message); }, select);
  }

  // Without clipboard access, show the text itself, already selected.
  function plain(text, good) { $("plain").textContent = text; $("plain").hidden = false; copyText(text, good, $("plain")); }

  /* ---------- Everything together ---------- */
  function problems() {
    var list = now.issues.slice(0, 3).map(function (k) { return t("{row}, trial {n}: “{raw}”", {row: rowName(state.rows[k.row], k.row), n: k.col + 1, raw: k.raw.slice(0, 16)}); }).join("; ");
    var text = !now.issues.length ? "" : now.issues.every(function (k) { return k.kind === "comma"; }) ? t("Write decimals with a point, like 1.5. Left out for now: {list}", {list: list}) :
      now.issues.some(function (k) { return k.kind === "range"; }) ? t("Too large or too small to graph. Left out for now: {list}", {list: list}) : t("Not a number, so left out for now: {list}", {list: list});
    if (now.issues.length > 3) text += " +" + (now.issues.length - 3);
    if (now.nameless.length) text = (text ? text + " " : "") + t("{row} needs a number for {x}.", {row: t("Row {n}", {n: now.nameless[0].row + 1}), x: name("x")});
    if ($("problems").textContent !== text) $("problems").textContent = text;
    $("problems").hidden = !text;
  }
  // On a laptop the table sits beside the graph. On a phone the graph comes first. Straightening is about the graphs, so
  // there the table waits below the slope. The table really moves, so Tab follows what the eye sees.
  function placeTable(straight) {
    var card = $("data"), after = straight ? $("slope-card") : roomy.matches ? null : $("stage"), held = card.contains(document.activeElement) ? document.activeElement : null;
    if (after ? card.previousElementSibling === after : card === $("work").firstElementChild) return;
    if (after) after.after(card); else $("work").prepend(card);
    if (held) held.focus();
  }
  function update(animate) {
    now = read();
    touchCells(); problems();
    var straight = state.view === "straighten";
    root.classList.toggle("zsa-teb--straight", straight);
    placeTable(straight);
    $("view-averages").setAttribute("aria-pressed", String(!straight)); $("view-straighten").setAttribute("aria-pressed", String(straight));
    $("averages").hidden = straight; $("details").hidden = straight; $("straighten").hidden = !straight; if (!straight) ["slope-box", "slope-card", "need"].forEach(function (id) { $(id).hidden = true; });
    $("shape-box").hidden = straight || !now.numeric; $("shape").checked = state.shape === "bars";
    $("zero-box").hidden = straight ? !ready() : asBars(); $("line-box").hidden = !straight || !ready(); $("trials-box").hidden = straight && !ready();
    spec = straight && !ready() ? {kind: "points", title: "", xLabel: "", yLabel: "", marks: [], key: []} : makeSpec();
    if (straight) { drawSlope(); if (ready()) drawGallery(); } else { $("chart").hidden = false; drawAverages(); }
    // Only a change of view, axes or error bars slides; typing redraws at once.
    var key = [state.view, state.y, state.x, state.bars].join();
    drawChart(animate && key !== shownKey); shownKey = key;
    $("title").placeholder = autoTitle();
    $("caption").textContent = caption();
    ["png", "copy", "table", "csv", "copy-caption"].forEach(function (id) { $(id).disabled = !spec.marks.length; });
    root.querySelectorAll("[data-example]").forEach(function (b) { b.setAttribute("aria-pressed", String(state.example === b.getAttribute("data-example"))); });
    clearTimeout(speakTimer);
    speakTimer = setTimeout(function () {
      var words = straight ? (ready() ? t("Slope: {m}. R²: {r}.", {m: $("slope").textContent, r: $("r2").textContent}) : "") : now.data.map(function (d) { return longName(d) + ": " + mean(d); }).slice(0, 6).join("; ");
      if ($("live").textContent !== words) $("live").textContent = words;
    }, 900);
  }
  function edited() { state.example = null; forget(); done(""); }

  $("rows").addEventListener("input", function (event) {
    var i = Number(event.target.getAttribute("data-row")), j = Number(event.target.getAttribute("data-col"));
    if (j < 0) { state.rows[i].x = event.target.value; nameCells(); } else state.rows[i].trials[j] = event.target.value;
    edited(); update();
  });
  $("rows").addEventListener("focusin", function (event) { if (event.target.classList.contains("zsa-teb-cell")) lastCell = event.target; layRows(); });
  $("rows").addEventListener("keydown", function (event) {
    var c = event.target;
    if (!c.hasAttribute("data-col") || event.ctrlKey || event.metaKey || event.altKey) return;
    var i = Number(c.getAttribute("data-row")), j = Number(c.getAttribute("data-col")), step = event.key === "ArrowUp" || (event.key === "Enter" && event.shiftKey) ? -1 : event.key === "ArrowDown" || event.key === "Enter" ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    // Enter on the last row starts a new one, as in a spreadsheet.
    if (event.key === "Enter" && step > 0 && i === state.rows.length - 1 && c.value.trim() && state.rows.length < MAX_ROWS) addRow();
    var next = cell(i + step, j);
    if (next) { next.focus(); next.select(); }
  });
  $("rows").addEventListener("click", function (event) {
    var b = event.target.closest("[data-kill]");
    if (!b) return;
    var i = Number(b.getAttribute("data-kill")), gone = rowName(state.rows[i], i);
    undoable(t("{row} removed.", {row: gone}), function () { state.rows.splice(i, 1); state.example = null; drawRows(); update(); });
    var next = cell(Math.min(i, state.rows.length - 1), -1); if (next) next.focus();
  });
  // Cells copied from Sheets or Excel fill the table from the cell they are pasted into.
  $("rows").addEventListener("paste", function (event) {
    var text = event.clipboardData && event.clipboardData.getData("text/plain"), c = event.target;
    if (!text || !/[\t\n]/.test(text.replace(/\s+$/, "")) || !c.hasAttribute("data-col")) return;
    event.preventDefault();
    var i = Number(c.getAttribute("data-row")), j = Number(c.getAttribute("data-col"));
    var whole = i === 0 && j < 0 ? M.table(text) : null;
    if (whole && whole.head) { useTable(whole); return; }
    var g = M.grid(text);
    undoable(t("Pasted."), function () {
      grow(i + g.length, Math.max.apply(null, g.map(function (r) { return r.length; })) + j);
      g.forEach(function (r, di) { r.forEach(function (v, dj) { var row = state.rows[i + di], col = j + dj; if (!row || col >= state.cols) return; if (col < 0) row.x = v; else row.trials[col] = v; }); });
      state.example = null; drawRows(); update();
    });
    var again = cell(i, j); if (again) again.focus();
  });
  function useTable(tab) {
    undoable(t("Pasted."), function () {
      put(tab.rows.slice(0, MAX_ROWS).map(function (r) { return {x: r.x, trials: r.trials.slice(0, MAX_TRIALS)}; }), Math.min(MAX_TRIALS, tab.trials));
      if (tab.head) { $("xname").value = tab.head.name; $("xunit").value = tab.head.unit; }
      state.example = null; drawRows(); update();
    });
  }
  function addRow() { state.rows.push(blank(state.cols)); drawRows(); update(); }
  $("add-row").addEventListener("click", function () { if (state.rows.length >= MAX_ROWS) return; addRow(); cell(state.rows.length - 1, -1).focus(); });
  $("add-trial").addEventListener("click", function () { if (state.cols >= MAX_TRIALS) return; grow(state.rows.length, state.cols + 1); drawRows(); update(); cell(0, state.cols - 1).focus(); });
  // Phone number pads often have no minus sign.
  $("sign").addEventListener("click", function () {
    var c = lastCell && lastCell.isConnected ? lastCell : cell(0, 0), v = c.value.trim();
    c.value = /^[-−]/.test(v) ? v.slice(1) : "-" + v;
    c.dispatchEvent(new Event("input", {bubbles: true})); c.focus();
  });
  $("paste-use").addEventListener("click", function () {
    var tab = M.table($("paste-text").value);
    if (!tab) { $("paste-error").textContent = t("Paste at least two columns: the first names each row, the rest are trials."); $("paste-text").setAttribute("aria-invalid", "true"); $("paste-text").focus(); return; }
    $("paste-error").textContent = ""; $("paste-text").removeAttribute("aria-invalid"); $("paste-text").value = ""; $("paste").open = false;
    useTable(tab); cell(0, 0).focus();
  });
  $("undo").addEventListener("click", function () { if (!before) return; var s = before; forget(); restore(s); cell(0, -1).focus(); });
  root.querySelectorAll("[data-example]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-example"), mine = !state.example && used();
      function go() { load(id); state.y = "same"; state.x = "same"; $("title").value = ""; drawRows(); update(true); }
      if (mine) undoable(t("Your data was replaced by an example."), go, true); else { forget(); go(); }
      if (b.id === "zsa-teb-need-go") $("view-straighten").focus();
    });
  });
  $("mine").addEventListener("click", function () {
    var had = used() && !state.example;
    function go() { put([blank(3), blank(3), blank(3)], 3); FIELDS.forEach(function (f) { $(f).value = ""; }); $("title").value = ""; state.example = null; state.view = "averages"; state.y = state.x = "same"; state.shape = ""; drawRows(); update(); }
    if (had) undoable(t("Table cleared."), go, true); else { forget(); go(); }
    $("xname").focus();
  });
  FIELDS.forEach(function (f) { $(f).addEventListener("input", function () { edited(); nameCells(); update(); }); });
  $("title").addEventListener("input", function () { update(); });
  ["averages", "straighten"].forEach(function (v) { $("view-" + v).addEventListener("click", function () { if (state.view === v) return; state.view = v; update(true); }); });
  root.querySelectorAll('[name="zsa-teb-bars"]').forEach(function (r) { r.addEventListener("change", function () { state.bars = r.value; update(true); }); });
  ["trials", "zero", "line"].forEach(function (id) { $(id).addEventListener("change", function () { update(); }); });
  $("shape").addEventListener("change", function () { state.shape = $("shape").checked ? "bars" : ""; update(); });
  $("gallery").addEventListener("click", function (event) {
    var b = event.target.closest("[data-tile]");
    if (!b) return;
    var k = M.GALLERY[Number(b.getAttribute("data-tile"))]; b.focus(); state.y = k[0]; state.x = k[1]; update(true);
  });
  $("pick-y").addEventListener("change", function () { state.y = this.value; update(true); });
  $("pick-x").addEventListener("change", function () { state.x = this.value; update(true); });
  $("pair-a").addEventListener("change", function () { var v = Number(this.value); if (v === state.pair[1]) state.pair[1] = state.pair[0]; state.pair[0] = v; update(); });
  $("pair-b").addEventListener("change", function () { var v = Number(this.value); if (v === state.pair[0]) state.pair[0] = state.pair[1]; state.pair[1] = v; update(); });
  $("math-pick").addEventListener("change", function () { state.math = Number(this.value); update(); });
  $("math").addEventListener("toggle", function () { if ($("math").open && now) drawMath(val("yunit")); });
  $("chart").addEventListener("pointermove", hover);
  $("chart").addEventListener("pointerdown", hover);
  $("chart").addEventListener("pointerleave", function (event) { if (event.pointerType !== "touch") hover(null); });

  $("png").addEventListener("click", function () { picture(function (canvas) { save(canvas.toDataURL("image/png"), "png"); done(t("Graph downloaded.")); }, sorry); });
  $("copy").addEventListener("click", function () {
    // The clipboard takes a promise, so the copy still counts as part of this click while the picture is drawn.
    var blob = new Promise(function (yes, no) { picture(function (canvas) { canvas.toBlob(function (b) { if (b) yes(b); else no(new Error("no picture")); }, "image/png"); }, function () { no(new Error("no picture")); }); });
    navigator.clipboard.write([new ClipboardItem({"image/png": blob})]).then(function () { done(t("Graph copied. Paste it into your report.")); }, sorry);
  });
  $("copy").hidden = !(navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== "undefined");
  $("table").addEventListener("click", function () {
    var rows = tableRows(false), text = rows.map(function (r) { return r.join("\t"); }).join("\n"), good = t("Table copied. Paste it into your report or a spreadsheet.");
    if (typeof ClipboardItem === "undefined" || !navigator.clipboard || !navigator.clipboard.write) { plain(text, good); return; }
    // As a real table for Docs and Word, and as tabs for Sheets and Excel.
    var table = document.createElement("table");
    rows.forEach(function (r, i) { var tr = el("tr", {}, table); r.forEach(function (v) { el(i ? "td" : "th", {}, tr, v); }); });
    var html = new XMLSerializer().serializeToString(table);
    navigator.clipboard.write([new ClipboardItem({"text/plain": new Blob([text], {type: "text/plain"}), "text/html": new Blob([html], {type: "text/html"})})]).then(function () { done(good); }, function () { plain(text, good); });
  });
  $("csv").addEventListener("click", function () { save("data:text/csv;charset=utf-8," + encodeURIComponent(M.csv(tableRows(true))), "csv"); done(t("Data downloaded.")); });
  $("copy-caption").addEventListener("click", function () { copyText($("caption").textContent, t("Caption copied."), $("caption")); });

  /* ---------- Language ---------- */
  // EN / ES switches in place, so nothing typed is lost. The page's own English is remembered before it is translated.
  var words = [], labels = [];
  (function remember() {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) { var n = walker.currentNode; if (n.textContent.trim() && !n.parentElement.closest("[data-zsa-about], script, style, noscript, .zsa-languages")) words.push([n, n.textContent]); }
    root.querySelectorAll("[aria-label], [placeholder]").forEach(function (n) { if (!n.closest("[data-zsa-about]")) ["aria-label", "placeholder"].forEach(function (a) { if (n.hasAttribute(a)) labels.push([n, a, n.getAttribute(a)]); }); });
  }());
  i18n.configure({title: D.title, es: D.es});
  i18n.onChange = function () {
    words.forEach(function (w) { w[0].textContent = w[1].replace(w[1].trim(), t(w[1].trim())); });
    labels.forEach(function (l) { l[0].setAttribute(l[1], t(l[2])); });
    root.querySelectorAll("a[href]").forEach(function (a) { if (!a.closest(".zsa-languages, [data-zsa-about]") && !/^(#|mailto:|data:)/.test(a.getAttribute("href"))) a.href = i18n.url(a.href); });
    if (state.example) load(state.example);
    drawRows(); update();
  };
  $("sign").hidden = !touch.matches;
  load("plants"); drawRows(); update();
  roomy.addEventListener("change", function () { update(); });
  var width = 0;
  new ResizeObserver(function () { var w = $("chart").clientWidth; if (!w || w === width) return; width = w; drawChart(false); if (state.view === "averages") drawCompare(val("yunit")); }).observe($("chart"));
}());
