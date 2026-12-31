(function () {
  "use strict";
  const root = document.querySelector('[data-zsa-activity="population-sampling-lab"]');
  if (!root) return;
  let model, i18n, content;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("population-sampling-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("population-sampling-content", {detail: {receive: api => { content = api; }}}));
  const t = (text, values) => i18n.text(text, values);
  const $ = id => root.querySelector("#zsa-ps-" + id);
  const params = new URLSearchParams(location.search);
  // ?check=1 opens the Lab check (labcheck.js). The whole visit then uses the Lab check run number, so the meadow, the
  // random squares and every catch are the ones the questions quote.
  const checking = params.get("check") === "1";
  let checkData;
  root.dispatchEvent(new CustomEvent("population-sampling-check", {detail: {receive: api => { checkData = api; }}}));
  const CHECK_SEED = checkData.check.seed;
  const value = model.seed(params.get("seed"));
  const seed = checking ? CHECK_SEED : value === null ? crypto.getRandomValues(new Uint32Array(1))[0] : value;
  const meadow = model.meadow(seed), N = model.pond(seed);
  const quad = Object.fromEntries(["chosen", "random"].map(key => [key, {samples: [], estimates: [], stage: 0}]));
  const catches = Object.fromEntries(["small", "large", "wear-off", "wear-on", "avoid-off", "avoid-on"].map(key => [key, {records: [], phase: 0, pending: null, M: key === "small" ? 20 : key === "large" ? 40 : 30, C: key === "small" ? 20 : key === "large" ? 40 : 30, best: null, prediction: null}]));
  let mode = "quadrat", method = "chosen", series = "small", problem = "wear", enabled = false, cellFocus = 0;
  const labels = content.titles;
  function el(tag, text, parent, attrs = {}) {
    const node = document.createElement(tag);
    if (text !== null) node.textContent = text;
    Object.entries(attrs).forEach(([key, val]) => node.setAttribute(key, val));
    if (parent) parent.append(node);
    return node;
  }
  function button(text, parent, action, attrs = {}) {
    const node = el("button", t(text), parent, Object.assign({type: "button", class: "zsa-btn"}, attrs));
    node.addEventListener("click", action); return node;
  }
  function card(parent, title, id) {
    const node = el("section", null, parent, {class: "zsa-ps-card", "aria-labelledby": "zsa-ps-" + id});
    el("h2", t(title), node, {id: "zsa-ps-" + id}); return node;
  }
  function idea(parent, lines) {
    const box = el("div", null, parent, {class: "zsa-ps-idea"});
    el("h3", t("The big idea"), box);
    lines.forEach(line => el("p", t(line), box));
  }
  function select(parent, title, id, options, selected, change) {
    const label = el("label", t(title), parent, {for: "zsa-ps-" + id});
    const node = el("select", null, parent, {id: "zsa-ps-" + id});
    options.forEach(([key, text]) => el("option", t(text), node, {value: key}));
    node.value = String(selected); node.addEventListener("change", () => change(node.value));
    return node;
  }
  function table(parent, caption, headers, rows) {
    const node = el("table", null, parent, {class: "zsa-ps-table"});
    el("caption", t(caption), node);
    const tr = el("tr", null, el("thead", null, node));
    headers.forEach(text => el("th", t(text), tr, {scope: "col"}));
    const body = el("tbody", null, node);
    rows.forEach(row => { const line = el("tr", null, body); row.forEach(value => el("td", String(value), line)); });
    return node;
  }
  function svg(tag, attrs, parent, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([key, val]) => node.setAttribute(key, val));
    if (text !== undefined) node.textContent = text;
    parent.append(node); return node;
  }
  function drawing(parent, title, width, height) {
    const node = svg("svg", {viewBox: "0 0 " + width + " " + height, role: "img", "aria-label": t(title)}, parent);
    svg("title", {}, node, t(title)); return node;
  }
  // The dark station that holds a drawing.
  function station(node) { node.classList.add("zsa-ps-station"); return node; }
  // Shading, once per drawing. Each name is a list of colors from the first edge to the last.
  function shades(image, name, colors, round) {
    const node = svg(round ? "radialGradient" : "linearGradient", Object.assign({id: "zsa-ps-" + name}, round ? {} : {x2: 0, y2: 1}), svg("defs", {}, image));
    colors.split(" ").forEach((color, i, all) => svg("stop", {offset: i / (all.length - 1), "stop-color": "#" + color}, node));
    return "url(#zsa-ps-" + name + ")";
  }
  // A strip of meadow with a counting frame. Phones show it above the controls, because the squares come after them.
  function banner(parent) {
    const image = svg("svg", {viewBox: "0 0 360 84", class: "zsa-ps-banner", "aria-hidden": "true", focusable: "false", preserveAspectRatio: "xMidYMax slice"}, parent);
    parent.prepend(image);
    svg("rect", {width: 360, height: 84, fill: shades(image, "sky", "8fd0f0 dff3fb")}, image);
    svg("circle", {cx: 318, cy: 20, r: 11, fill: "#ffd34d"}, image);
    svg("path", {d: "M0 48Q70 18 150 40T360 30V84H0Z", fill: "#7fb95a"}, image);
    svg("path", {d: "M0 60Q110 34 210 54T360 50V84H0Z", fill: shades(image, "field", "6aa844 3f7d2f")}, image);
    for (let i = 0; i < 34; i++) {
      const x = 8 + i * 47 % 350, y = 58 + i * 29 % 20;
      svg("path", {d: `M${x} ${y}v7m0 0q-4 0 -4 -3m4 3q4 0 4 -3`, fill: "none", stroke: "#1f5a26", "stroke-width": 1.4}, image);
      svg("circle", {cx: x, cy: y, r: 2.3, fill: ["#ffd23f", "#ff7fa8", "#ffffff"][i % 3]}, image);
    }
    svg("path", {d: "M150 50H214L226 78H138Z", fill: "#ffffff", "fill-opacity": .25, stroke: "#ffffff", "stroke-width": 5, "stroke-linejoin": "round"}, image);
  }
  function announce(text) { $("live").textContent = text; }
  function chooser(parent, title, name, options, selected, change) {
    const field = el("fieldset", null, parent); el("legend", t(title), field);
    options.forEach(([key, text]) => {
      const label = el("label", null, field);
      const input = el("input", null, label, {type: "radio", name, value: key});
      input.checked = key === selected;
      el("span", t(text), label);
      input.addEventListener("change", () => change(key));
    });
    return field;
  }
  function numberEntry(parent, id, title, reveal, initial = "") {
    el("label", t(title), parent, {for: "zsa-ps-" + id});
    const group = el("div", null, parent, {class: "zsa-ps-stepper"});
    let input;
    const adjust = delta => { input.value = String(Math.max(0, Math.min(100000, (Number(input.value) || 0) + delta))); };
    button("−", group, () => adjust(-10), {"aria-label": t("Decrease estimate by 10")});
    input = el("input", null, group, {type: "number", id: "zsa-ps-" + id, min: 0, max: 100000, step: 1, value: initial, required: "", inputmode: "numeric"});
    button("+", group, () => adjust(10), {"aria-label": t("Increase estimate by 10")});
    button("Check my answer", group, () => {
      if (input.value.trim() === "" || !input.checkValidity()) { input.reportValidity(); return; }
      reveal(Number(input.value));
    }, {id: "zsa-ps-reveal"});
  }
  function methodName(key) { return t(key === "chosen" ? "I choose" : "Random"); }
  function cellName(index) { return String.fromCharCode(65 + Math.floor(index / 10)) + (index % 10 + 1); }
  function quadRows(state) { return state.samples.map((sample, i) => [i + 1, cellName(sample.cell), methodName(sample.method), sample.count]); }
  const quadHeaders = ["#", "Square", "Method", "Plants"];
  const estimateHeaders = ["Method", "Squares counted", "Your estimate", "Real total", "Off by"];
  const catchHeaders = ["Trial", "Tagged (M)", "2nd catch (C)", "Recaptured (R)", "Estimate", "Off by"];
  function resultEstimate(value) { return value === null ? t("No estimate") : value; }
  function catchRows(state) { return state.records.map((r, i) => [i + 1, r.M, r.C, r.R, resultEstimate(r.estimate), state.best === null ? t("Hidden") : model.percentError(r.estimate, N) === null ? t("No estimate") : model.percentError(r.estimate, N) + "%"]); }
  function estimateRows() {
    return ["chosen", "random"].flatMap(key => quad[key].estimates.map(r => [methodName(key), r.size, r.guess, meadow.total, model.percentError(r.guess, meadow.total) + "%"]));
  }
  const narrow = matchMedia("(max-width:959px)");
  function renderQuadrat() {
    // In one column the meadow comes right after its controls, so the explanation goes below it.
    const bigIdea = parent => idea(parent, ["You can't count every plant in a big meadow. Scientists count a few small squares, find the average, and scale up. This meadow has 100 squares. (Scientists call these squares quadrats.)", "Your job: count plants in some squares, estimate the whole meadow, then check how close you got."]);
    const work = $("work"); work.replaceChildren();
    const setup = card(work, labels.quadrat, "mode-title");
    banner(setup);
    const state = quad[method], target = [3, 10, 20][state.stage];
    el("p", t("Count {target} squares. Then estimate the whole meadow and check your answer.", {target}), setup);
    select(setup, "How to pick squares", "method", [["chosen", "I choose"], ["random", "Random"]], method, key => { method = key; renderQuadrat(); $("method").focus(); });
    el("p", t("I choose: you click squares yourself. Random: the computer picks for you. Try both and compare."), setup);
    const ready = state.samples.length >= target, revealed = state.estimates.some(r => r.size === target);
    const mean = state.samples.length ? state.samples.reduce((sum, r) => sum + r.count, 0) / state.samples.length : 0;
    el("p", t("{count} of {target} squares counted. Average so far: {mean} plants per square.", {count: state.samples.length, target, mean: mean.toFixed(2)}), setup, {id: "zsa-ps-progress"});
    const random = button("Pick a random square", setup, () => place(model.randomQuadrat(seed, state.samples.map(r => r.cell), state.samples.length), "random"), {id: "zsa-ps-random"});
    random.disabled = ready || method !== "random";
    if (ready && !revealed) {
      const auto = Math.round(mean * 100);
      el("p", t("Average {mean} × 100 = {estimate}. We filled this in for you. Change it if you like, then check.", {mean: mean.toFixed(2), estimate: auto}), setup);
      numberEntry(setup, "estimate", "Your estimate for the whole meadow", guess => {
        state.estimates.push({size: target, guess}); renderQuadrat(); announce(t("The real total is {truth}. You were off by {error}%.", {truth: meadow.total, error: model.percentError(guess, meadow.total)})); $("quad-result").focus();
      }, auto);
    }
    if (revealed) {
      const last = state.estimates[state.estimates.length - 1];
      el("p", t("You guessed {guess}. The real total is {truth}. You were off by {error}%.", {guess: last.guess, truth: meadow.total, error: model.percentError(last.guess, meadow.total)}), setup, {id: "zsa-ps-quad-result", tabindex: "-1", class: "zsa-ps-result"});
      if (state.stage < 2) button("Next: count more squares", setup, () => { state.stage++; renderQuadrat(); $(method === "random" ? "random" : "grid").focus(); }, {id: "zsa-ps-next-size"});
      else el("p", t("Done with this method! Switch how you pick squares to compare, then record your results on your worksheet."), setup);
    }
    el("p", t("The meadow is 20 m by 20 m, split into 100 squares. Each square is 2 m by 2 m. You can only see plants in squares you count."), setup);
    el("p", t("Estimate = average plants per square × 100 squares"), setup);
    if (!narrow.matches) bigIdea(setup);
    const field = station(card(work, "The meadow", "meadow-title"));
    const grid = el("div", null, field, {class: "zsa-ps-grid", role: "grid", "aria-label": t("Meadow squares"), id: "zsa-ps-grid", tabindex: "-1", "aria-rowcount": 10, "aria-colcount": 10});
    const cells = [];
    for (let row = 0; row < 10; row++) {
      const rowNode = el("div", null, grid, {role: "row", class: "zsa-ps-row", "aria-rowindex": row + 1});
      for (let col = 0; col < 10; col++) {
        const index = row * 10 + col, sample = state.samples.find(r => r.cell === index);
        const habitat = meadow.clusters.some(c => Math.hypot(col * 2 + 1 - c.x, row * 2 + 1 - c.y) < c.spread * 1.5);
        const wrapper = el("div", null, rowNode, {role: "gridcell", "aria-colindex": col + 1});
        const name = sample ? t("{cell}: {count} plants, {method}", {cell: cellName(index), count: sample.count, method: methodName(sample.method)}) : t("{cell}: not sampled", {cell: cellName(index)});
        const node = button("", wrapper, () => { if (method === "chosen") place(index, "chosen"); }, {class: "zsa-ps-cell" + (habitat ? " zsa-ps-habitat" : "") + (sample ? " zsa-ps-sampled" : ""), tabindex: index === cellFocus ? "0" : "-1", "aria-label": name, "aria-disabled": Boolean(sample) || ready || method !== "chosen", "data-cell": index});
        el("span", cellName(index) + (sample ? ": " + sample.count : ""), node);
        const image = svg("svg", {viewBox: "0 0 60 40", "aria-hidden": "true"}, node);
        if (sample) meadow.plants.filter(p => p.cell === index).forEach(p => {
          // One plant where it grows in the square: two leaves, a stem and a flower.
          const x = (p.x % 2) * 24 + 6, y = (p.y % 2) * 13 + 7;
          svg("path", {d: `M${x} ${y}V${y + 8}M${x} ${y + 8}q-5 0 -5 -4q4 0 5 4q1 -4 5 -4q0 4 -5 4`, fill: "#2f8f3c", stroke: "#1d5f2a", "stroke-width": 1.2}, image);
          svg("circle", {cx: x, cy: y, r: 2.7, fill: ["#ffd23f", "#ff7fa8", "#ffffff"][Math.floor(p.x * 7) % 3], stroke: "#7a3d12", "stroke-width": .8}, image);
        });
        node.addEventListener("focus", () => { cellFocus = index; cells.forEach((n, i) => { n.tabIndex = i === index ? 0 : -1; }); });
        node.addEventListener("keydown", event => {
          const moves = {ArrowRight: col < 9 ? index + 1 : index, ArrowLeft: col > 0 ? index - 1 : index, ArrowDown: row < 9 ? index + 10 : index, ArrowUp: row > 0 ? index - 10 : index, Home: row * 10, End: row * 10 + 9};
          if (Object.prototype.hasOwnProperty.call(moves, event.key)) { event.preventDefault(); cells[moves[event.key]].focus(); }
        });
        cells.push(node);
      }
    }
    el("p", t("Striped squares look like good plant habitat, but you cannot see how many plants are there. Click a square to count it. Keyboard: arrow keys and Enter."), field, {class: "zsa-ps-caption"});
    const notes = el("div", null, work, {class: "zsa-ps-card zsa-ps-notes"});
    if (narrow.matches) bigIdea(notes);
    table(notes, "Squares you counted", quadHeaders, quadRows(state));
    if (estimateRows().length) table(notes, "Estimates and true values", estimateHeaders, estimateRows());
    function place(index, usedMethod) {
      if (ready || state.samples.some(r => r.cell === index)) { announce(t("Pick a square you have not counted yet.")); return; }
      cellFocus = index;
      state.samples.push({cell: index, count: meadow.counts[index], method: usedMethod});
      renderQuadrat();
      if (state.samples.length >= target) $("estimate").focus();
      else if (usedMethod === "chosen") $("grid").querySelector('[data-cell="' + index + '"]').focus();
      else $("random").focus();
      announce(t("{cell}: {count} plants, {method}", {cell: cellName(index), count: meadow.counts[index], method: methodName(usedMethod)}));
    }
  }
  function keyForPond() { return mode === "recapture" ? series : problem + (enabled ? "-on" : "-off"); }
  function pondDrawing(parent, state) {
    const node = el("div", null, parent, {class: "zsa-ps-pond"});
    const image = drawing(node, "The pond. Only fish in your net are shown. All other fish are hidden.", 640, 300);
    const scale = shades(image, "scale", "ffd08a f28a3c b9501c");
    svg("rect", {width: 640, height: 300, fill: shades(image, "bank", "8dbd62 5c9242"), class: "zsa-ps-detail"}, image);
    svg("path", {d: "M40 40Q120 6 300 12T600 34Q640 90 624 180T560 280Q400 300 220 290T30 250Q4 200 12 130T40 40Z", fill: shades(image, "water", "4fb6d8 2585b4 125a86", true), stroke: "#d9c38c", "stroke-width": 7, class: "zsa-ps-water"}, image);
    [[70, 70, 60], [250, 40, 90], [480, 268, 70], [90, 226, 60], [330, 276, 70], [560, 60, 40]].forEach(([x, y, w]) => svg("path", {d: `M${x} ${y}q${w / 4} -7 ${w / 2} 0t${w / 2} 0`, fill: "none", stroke: "#ffffff", "stroke-opacity": .45, "stroke-width": 2.5, "stroke-linecap": "round", class: "zsa-ps-detail"}, image));
    // Reeds and lily pads at the edge.
    [[20, 118], [30, 108], [42, 122], [604, 262], [616, 250], [592, 268]].forEach(([x, y], i) => {
      svg("path", {d: `M${x} ${y + 26}Q${x + 2} ${y} ${x + (i % 2 ? 4 : -3)} ${y - 22}`, fill: "none", stroke: "#2d6b2f", "stroke-width": 3.5, "stroke-linecap": "round", class: "zsa-ps-detail"}, image);
      svg("rect", {x: x + (i % 2 ? 1 : -6), y: y - 30, width: 6, height: 17, rx: 3, fill: "#6d4322", class: "zsa-ps-detail"}, image);
    });
    [[78, 262, 17], [108, 274, 12], [52, 58, 14]].forEach(([x, y, r]) => svg("path", {d: `M${x} ${y}L${x + r} ${y - r * .3}A${r} ${r * .62} 0 1 1 ${x + r * .9} ${y + r * .32}Z`, fill: "#4fa84e", stroke: "#23622a", "stroke-width": 1.5, class: "zsa-ps-detail"}, image));
    let ids = [], marks = [];
    if (state.phase === 1 || state.phase === 3) { ids = state.pending.first; marks = state.phase === 3 ? ids : []; }
    else if (state.phase === 4) { const last = state.records[state.records.length - 1]; ids = last.second; marks = last.marked; }
    if (ids.length) {
      const netted = state.phase !== 3, rows = Math.ceil(ids.length / 10), top = 150 - rows * 25;
      if (netted) {
        // The net: a handle, the dashed frame and its mesh.
        svg("path", {d: `M2 ${top + rows * 50 + 18}L118 150`, fill: "none", stroke: "#8a5a2b", "stroke-width": 9, "stroke-linecap": "round", class: "zsa-ps-net"}, image);
        svg("rect", {x: 116, y: top - 12, width: 494, height: rows * 50 + 24, rx: 16, fill: "#0b2f4a", "fill-opacity": .55, stroke: "#ffffff", "stroke-dasharray": "11 7", "stroke-width": 4, class: "zsa-ps-net"}, image);
        let mesh = "";
        for (let x = 141; x < 610; x += 24) mesh += `M${x} ${top - 10}V${top + rows * 50 + 10}`;
        for (let y = top + 12; y < top + rows * 50 + 10; y += 24) mesh += `M118 ${y}H608`;
        svg("path", {d: mesh, fill: "none", stroke: "#ffffff", "stroke-opacity": .16, "stroke-width": 1.5, class: "zsa-ps-detail"}, image);
      }
      ids.forEach((id, i) => {
        // In the net the fish are in rows of ten. Released fish are spread over the pond.
        const angle = i * 2.39996, reach = Math.sqrt((i + .5) / ids.length);
        const x = netted ? 146 + i % 10 * 48 : 318 + Math.cos(angle) * reach * 262, y = netted ? top + 25 + Math.floor(i / 10) * 50 : 150 + Math.sin(angle) * reach * 108;
        const fish = svg("g", {transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` + (netted ? "" : ` rotate(${id * 47 % 50 - 25}) scale(${id % 2 ? -.85 : .85} .85)`), class: "zsa-ps-fish"}, image);
        if (marks.includes(id)) svg("circle", {cx: 0, cy: 0, r: 21, fill: "#ffffff", "fill-opacity": .25, stroke: "#ffe14d", "stroke-width": 4.5, class: "zsa-ps-ring"}, fish);
        svg("path", {d: "M-9 0L-20 -9Q-16 0 -20 9Z", fill: "#d96a26", stroke: "#5b2408", "stroke-width": 1.4}, fish);
        svg("path", {d: "M-12 0Q-1 -13 16 0Q-1 13 -12 0Z", fill: scale, stroke: "#5b2408", "stroke-width": 1.6}, fish);
        svg("path", {d: "M-2 -4q4 4 0 8M3 -4.5q3 4.5 0 9", fill: "none", stroke: "#ffffff", "stroke-opacity": .6, "stroke-width": 1.3, class: "zsa-ps-detail"}, fish);
        svg("circle", {cx: 9.5, cy: -2, r: 1.8, fill: "#1c0d04"}, fish);
      });
    }
    const description = ["A fresh pond with no tagged fish. You cannot see how many fish are in it.", "Your first catch is in the net. None are tagged yet.", "", "Your tagged fish (rings) were released and mixed back in. The untagged fish stay hidden.", "Your second catch is in the net. Fish with a ring were tagged earlier."][state.phase];
    el("p", t(description), parent, {class: "zsa-ps-caption"});
    el("p", t("Fish with a ring around them are tagged. The dashed box is your net."), parent, {class: "zsa-ps-caption zsa-ps-caption--small"});
  }
  function plot(parent, state, sharedMax) {
    if (!state.records.length) return;
    // A narrower drawing on phones, so its writing stays large enough to read.
    const host = el("div", null, parent, {class: "zsa-ps-plot"}), W = matchMedia("(max-width:600px)").matches ? 370 : 600;
    const image = drawing(host, "Trial estimates. Each dot is labeled by trial number and estimate.", W, 80 + state.records.length * 30);
    const max = sharedMax;
    const scale = val => 80 + val / max * (W - 150);
    svg("path", {d: "M80 30V" + (45 + state.records.length * 30) + "H" + (W - 50), stroke: "var(--zsa-navy)", fill: "none", "stroke-width": 2}, image);
    if (state.best !== null) {
      svg("line", {x1: scale(N), x2: scale(N), y1: 24, y2: 45 + state.records.length * 30, stroke: "var(--zsa-navy)", "stroke-dasharray": "6 3", "stroke-width": 3}, image);
      svg("text", {x: scale(N), y: 16, "text-anchor": "middle", "font-size": 15}, image, t("Real total: {truth}", {truth: N}));
    }
    state.records.forEach((record, i) => {
      const y = 47 + i * 30;
      svg("text", {x: 5, y: y + 4, "font-size": 15}, image, t("Trial {number}", {number: i + 1}));
      if (record.estimate !== null) svg("circle", {cx: scale(record.estimate), cy: y, r: 7, fill: "#e2762f", stroke: "#5b2408", "stroke-width": 1.5}, image);
      svg("text", {x: record.estimate === null ? 90 : Math.min(W - 60, scale(record.estimate) + 11), y: y + 4, "font-size": 15}, image, String(resultEstimate(record.estimate)));
    });
    svg("text", {x: 80, y: 67 + state.records.length * 30, "font-size": 15}, image, "0");
    svg("text", {x: W - 70, y: 67 + state.records.length * 30, "font-size": 15}, image, String(Math.round(max)));
  }
  function renderPond() {
    const work = $("work"); work.replaceChildren();
    const key = keyForPond(), state = catches[key], wrong = mode === "problems";
    const observation = station(card(work, "What you see in the pond", "pond-title"));
    const setup = card(work, labels[mode], "mode-title");
    if (!wrong) {
      el("p", t("Do 5 trials with small catches (20 fish) and 5 with large catches (40 fish). Which group of estimates is closer together?"), setup);
      select(setup, "Catch size", "series", [["small", "Small catches (20 fish)"], ["large", "Large catches (40 fish)"]], series, val => { series = val; renderPond(); $("series").focus(); });
    } else {
      el("p", t("For each problem, run 5 trials with the problem off, then 5 with it on. Every trial tags 30 fish and then catches 30 more from a fresh pond of the same size."), setup);
      select(setup, "Which problem?", "problem", [["wear", "Tags fall off"], ["avoid", "Tagged fish dodge the net"]], problem, val => { problem = val; renderPond(); $("problem").focus(); });
      select(setup, "Is the problem happening?", "setting", [["off", "No (normal pond)"], ["on", "Yes (problem on)"]], enabled ? "on" : "off", val => { enabled = val === "on"; renderPond(); $("setting").focus(); });
      el("p", t(problem === "wear" ? "Problem on: each tag has a 25% chance of falling off before the second catch." : "Problem on: tagged fish are half as likely to swim into the net as untagged fish."), setup);
      const field = chooser(setup, "Predict first: when the problem is on, will estimates usually be too high, too low, or about right?", "prediction", [["higher", "Too high"], ["lower", "Too low"], ["same", "About right"]], state.prediction, val => { state.prediction = val; $("net").disabled = false; });
      if (state.records.length || state.phase) field.querySelectorAll("input").forEach(n => { n.disabled = true; });
    }
    if (!wrong) el("p", t("Each catch is {size} fish.", {size: state.M}), setup);
    const actions = el("div", null, setup, {class: "zsa-ps-actions"});
    const texts = ["1. Catch the first batch", "2. Tag and release them", "", "3. Catch the second batch", "Next trial"];
    const run = button(texts[state.phase], actions, () => {
      if (state.best !== null || state.records.length >= 8) return;
      if (state.phase === 4) { state.phase = 0; state.pending = null; }
      else {
        const options = {M: state.M, C: state.C, trial: state.records.length, condition: wrong && enabled ? problem : "off", stream: wrong ? 100 : 0};
        if (state.phase === 0) state.pending = model.capture(seed, options);
        if (state.phase === 3) { state.pending = model.capture(seed, options); state.records.push(state.pending); }
        state.phase = state.phase === 1 ? 3 : state.phase + 1;
      }
      renderPond();
      if (state.phase === 4) $("pond-result").focus(); else $("net").focus();
    }, {id: "zsa-ps-net", class: "zsa-btn zsa-btn--primary"});
    run.disabled = state.best !== null || state.records.length >= 8 || wrong && state.prediction === null;
    if (state.phase === 4) {
      const last = state.records[state.records.length - 1];
      el("p", last.R === 0 ? t("You tagged {M} fish. Your second catch had {C} fish, but none were tagged, so there is no estimate.", {M: last.M, C: last.C}) : t("You tagged {M} fish. Your second catch had {C} fish and {R} were tagged. Estimate: {M} × {C} ÷ {R} = {estimate}.", {M: last.M, C: last.C, R: last.R, estimate: last.estimate}), setup, {id: "zsa-ps-pond-result", tabindex: "-1", class: "zsa-ps-result"});
      if (last.R === 0) el("p", t("This happens by chance. You cannot divide by zero, so just run another trial."), setup);
    }
    el("p", t("{count} of 5 trials done. You can do up to 8.", {count: state.records.length}), setup);
    const finite = state.records.filter(r => r.estimate !== null).map(r => r.estimate);
    if (state.records.length >= 5 && (state.phase === 4 || state.phase === 0) && state.best === null) {
      const auto = finite.length ? Math.round(finite.reduce((a, b) => a + b, 0) / finite.length) : "";
      el("p", t("Now pick one number for the whole pond. We filled in the average of your trials. Change it if you like."), setup);
      numberEntry(setup, "best", "Your best estimate for the pond", guess => { state.best = guess; renderPond(); $("true-result").focus(); }, auto);
    }
    if (state.best !== null) el("p", t("You guessed {guess}. The real total is {truth}. You were off by {error}%.", {guess: state.best, truth: N, error: model.percentError(state.best, N)}), setup, {id: "zsa-ps-true-result", tabindex: "-1", class: "zsa-ps-result"});
    el("p", t("Estimate = M × C ÷ R. M = fish tagged. C = size of the second catch. R = tagged fish in the second catch."), setup);
    el("p", t("With few recaptures, one more or one fewer tagged fish can change the estimate a lot. With no recaptures, the formula gives no estimate."), setup);
    if (wrong) idea(setup, ["Mark and recapture only works if tagged fish act just like the other fish. What if they do not? Test two problems and see what happens to your estimates."]);
    else idea(setup, ["You can't count every fish in a pond. Instead, catch some fish, tag them, and let them go. Later, catch a second batch. The share of tagged fish in that batch tells you how big the pond is.", "Example: tag 20 fish. Your next catch is 20 fish and 5 are tagged. That is 5 out of 20, or 1/4. So the 20 tagged fish are about 1/4 of the pond, and the pond holds about 80 fish. Math: 20 × 20 ÷ 5 = 80."]);
    pondDrawing(observation, state);
    const compareKeys = wrong ? ["wear-off", "wear-on", "avoid-off", "avoid-on"] : ["small", "large"];
    const sharedMax = Math.max(500, ...compareKeys.flatMap(k => catches[k].records.map(r => r.estimate || 0))) * 1.1;
    const notes = el("div", null, work, {class: "zsa-ps-card zsa-ps-notes"});
    el("h3", t(content.series[key]), notes);
    plot(notes, state, sharedMax);
    table(notes, "Catch trials", catchHeaders, catchRows(state));
    const others = compareKeys.filter(k => k !== key && catches[k].records.length);
    if (others.length) {
      const comparison = card(work, "Compare your results", "comparison-title"); comparison.classList.add("zsa-ps-comparison");
      el("p", t("Every graph uses the same scale, so you can compare how spread out the dots are. The tables show exact numbers."), comparison);
      others.forEach(k => { el("h3", t(content.series[k]), comparison); plot(comparison, catches[k], sharedMax); });
    }
  }
  function render() {
    root.querySelectorAll("[data-ps-mode]").forEach(node => node.setAttribute("aria-pressed", node.dataset.psMode === mode));
    $("work").classList.toggle("zsa-ps-ponds", mode !== "quadrat");
    if (mode === "quadrat") renderQuadrat(); else renderPond();
  }
  function renderModes() {
    $("tabs").replaceChildren();
    Object.entries(labels).forEach(([key, text]) => button(text, $("tabs"), () => {
      mode = key; render();
      $("mode-title").setAttribute("tabindex", "-1"); $("mode-title").focus({preventScroll: true});
    }, {"data-ps-mode": key, "aria-pressed": key === mode}));
    render();
  }
  const dialog = root.querySelector("#instructions");
  $("instructions-open").addEventListener("click", () => {
    $("share-panel").hidden = true;
    $("share-open").setAttribute("aria-expanded", "false");
    dialog.showModal();
  });
  $("instructions-close").addEventListener("click", () => dialog.close());

  const from = params.get("from");
  const lesson = $("back").href;
  function updateLinks() {
    $("back").href = from || i18n.lang !== "es" ? lesson : lesson.replace("zornscience.org/", "zornscience.org/es/");
    if (from) {
      try {
        const url = new URL(from);
        if (url.protocol === "https:" && url.hostname === "zornscience.org" && !url.port && !url.username && !url.password) $("back").href = url.href;
      } catch (error) { /* Keep the default lesson. */ }
    }
    const footer = root.querySelector("footer a");
    footer.href = i18n.url(footer.href);
    root.querySelectorAll(".zsa-languages a").forEach(link => {
      link.href = i18n.link(location.href, location.href, link.lang === "es-MX" ? "es" : "en");
    });
  }

  const tabNames = ["population", "ladybug"];
  const tablist = $("tab-population").parentElement;
  const fragment = "#ladybug-quadrat";
  function requestedTab() { return location.hash === fragment ? "ladybug" : "population"; }
  let activeTab, ladybug, loading;
  const ladybugScripts = new Map();
  // Reuse the page's cache-busting version so a release bump covers these scripts too.
  const version = document.querySelector('meta[name="zsa-version"]')?.content;
  function loadLadybugScript(file) {
    if (!ladybugScripts.has(file)) {
      const script = document.createElement("script");
      script.src = version ? file + "?v=" + encodeURIComponent(version) : file;
      const loaded = new Promise((resolve, reject) => {
        script.addEventListener("load", resolve, {once: true});
        script.addEventListener("error", reject, {once: true});
        document.head.append(script);
      }).catch(error => {
        script.remove();
        ladybugScripts.delete(file);
        throw error;
      });
      ladybugScripts.set(file, loaded);
    }
    return ladybugScripts.get(file);
  }
  function requestLadybugPart(part) {
    let api;
    root.dispatchEvent(new CustomEvent("population-sampling-ladybug-" + part, {detail: {receive: value => { api = value; }}}));
    return api;
  }
  function loadLadybug() {
    if (loading || ladybug) return;
    const panel = $("panel-ladybug");
    panel.replaceChildren();
    el("p", t("Loading the ladybug lab…"), panel, {role: "status"});
    const scripts = ["ladybug-model.js", "ladybug-art.js", "ladybug.js"];
    loading = Promise.all(scripts.map(loadLadybugScript)).then(() => {
      const apparatus = requestLadybugPart("model");
      const createArt = requestLadybugPart("art");
      const createLab = requestLadybugPart("lab");
      ladybug = createLab(panel, apparatus, createArt(apparatus), t, announce);
    }).catch(() => {
      panel.replaceChildren();
      el("p", t("The ladybug lab couldn’t load."), panel, {role: "status"});
      button("Try again", panel, loadLadybug);
    }).finally(() => { loading = null; });
  }
  function selectTab(key, viaHistory = false) {
    if (key === activeTab) return;
    const oldPanel = activeTab && $("panel-" + activeTab);
    const moveFocus = viaHistory && (oldPanel?.contains(document.activeElement) || tablist.contains(document.activeElement));
    activeTab = key;
    for (const name of tabNames) {
      const selected = name === key, tab = $("tab-" + name);
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute("aria-selected", String(selected));
      $("panel-" + name).hidden = !selected;
      $("instructions-" + name).hidden = !selected;
    }
    announce("");
    if (key === "ladybug") loadLadybug();
    updateLinks();
    root.dispatchEvent(new Event("population-sampling-share"));
    if (moveFocus) $("tab-" + key).focus({preventScroll: true});
  }
  for (const [index, name] of tabNames.entries()) {
    const tab = $("tab-" + name);
    tab.addEventListener("click", () => {
      if (name !== activeTab) {
        const url = new URL(location.href);
        url.hash = name === "ladybug" ? fragment : "";
        history.pushState(null, "", url);
        selectTab(name);
      }
    });
    tab.addEventListener("keydown", event => {
      const count = tabNames.length;
      const next = {ArrowLeft: (index + count - 1) % count, ArrowRight: (index + 1) % count, Home: 0, End: count - 1};
      if (!Object.prototype.hasOwnProperty.call(next, event.key)) return;
      event.preventDefault();
      tab.tabIndex = -1;
      const target = $("tab-" + tabNames[next[event.key]]);
      target.tabIndex = 0;
      target.focus();
    });
  }
  tablist.addEventListener("focusout", event => {
    if (tablist.contains(event.relatedTarget)) return;
    for (const name of tabNames) $("tab-" + name).tabIndex = name === activeTab ? 0 : -1;
  });
  function fromHistory() {
    if (i18n.onChange && i18n.language(location.search) !== i18n.lang) {
      history.replaceState(null, "", i18n.url(location.href));
    }
    selectTab(requestedTab(), true);
  }
  // Registered at startup so a language switch behaves the same on either tab and from any visit order.
  i18n.onChange = () => {
    content.translateStatic();
    renderModes();
    ladybug?.render();
    updateLinks();
    root.dispatchEvent(new Event("population-sampling-share"));
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new Event("population-sampling-labcheck-language"));
  };
  // The Lab check's Set up the lab button opens the investigation (and series) a question needs. Samples, catches and
  // answers already given are kept. No sample, catch, prediction or estimate is filled in.
  function labSetup(setup) {
    mode = setup.mode;
    if (setup.method) method = setup.method;
    if (setup.series) series = setup.series;
    if (setup.problem) problem = setup.problem;
    renderModes();
  }
  root.addEventListener("population-sampling-labcheck-lab", event => event.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));
  window.addEventListener("popstate", fromHistory);
  window.addEventListener("hashchange", fromHistory);
  renderModes();
  selectTab(requestedTab());
}());
