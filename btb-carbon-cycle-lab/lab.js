(function () {
  "use strict";
  const root = document.querySelector('[data-zsa-activity="btb-carbon-cycle-lab"]');
  const $ = id => root.querySelector("#zsa-bt-" + id);
  let model, i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("btb-model", {detail: {receive: api => { model = api; }}}));
  const t = (text, values = {}) => i18n.text(text, values);
  const params = new URLSearchParams(location.search);
  const seedText = params.get("seed");
  const pinnedSeed = seedText !== null && seedText.trim() !== "" && Number.isFinite(Number(seedText)) ? Number(seedText) : null;
  const seed = pinnedSeed !== null ? pinnedSeed : crypto.getRandomValues(new Uint32Array(1))[0];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SVGNS = "http://www.w3.org/2000/svg";
  const TUBES = 3, STEPS = 5;
  const colorIds = ["yellow", "yellow-green", "green", "blue-green", "blue"];
  const colorLabels = {yellow: "Yellow", "yellow-green": "Yellow-green", green: "Green", "blue-green": "Blue-green", blue: "Blue"};
  const anchors = [[5.9, [242, 210, 27]], [6.5, [200, 207, 42]], [7.0, [95, 174, 74]], [7.4, [47, 160, 152]], [7.9, [42, 92, 192]]];
  const patternTiles = {
    yellow: "M2 2h1M6 6h1",
    "yellow-green": "M0 8L8 0",
    green: "M0 4H8",
    "blue-green": "M0 4H8M4 0V8",
    blue: "M1 1h2v2H1zM5 5h2v2H5z"
  };
  const questions = [
    {prompt: "Why did the tube wrapped in foil turn yellow?", answer: 0, choices: [
      "The spinach respired and added CO2, which made the water more acidic.",
      "The spinach made oxygen, which made the water more acidic.",
      "The foil released an acid.",
      "The BTB wore out over time."],
      why: "With no light, there was no photosynthesis, but the spinach kept respiring. Respiration added CO2, and CO2 makes water more acidic."},
    {prompt: "Why is the tube with no spinach useful?", answer: 0, choices: [
      "It shows what happens to the BTB with no plant. Then you know the spinach caused the changes.",
      "It adds more CO2 to the other tubes.",
      "It tests whether the light is too bright.",
      "It is needed to keep the spinach alive."],
      why: "A control tube changes only one thing: the spinach. If the BTB stays the same, the changes in the other tubes came from the spinach."},
    {prompt: "The tube with spinach in the light turned blue. What does that mean?", answer: 1, choices: [
      "The spinach stopped respiring in the light.",
      "Photosynthesis used more CO2 than respiration made.",
      "The spinach added CO2 to the water.",
      "The light changed the BTB by itself."],
      why: "Spinach always respires. In the light, photosynthesis used more CO2 than respiration made, so CO2 dropped and the water became less acidic."},
    {prompt: "What does BTB actually measure in this lab?", answer: 2, choices: [
      "Dissolved oxygen",
      "Water temperature",
      "Changes in CO2, through acidity",
      "The amount of light"],
      why: "BTB changes color with acidity. Here, CO2 changes the acidity, so the color shows changes in CO2."}
  ];
  const state = {
    step: 0, breaths: 0, startDIC: model.blown(0), result: null, hour: 0, playing: false, last: 0, frame: 0,
    setup: [{spinach: 1, light: true, capped: true}, {spinach: 1, light: false, capped: true}, {spinach: 0, light: true, capped: true}],
    prediction: [null, null, null], pattern: false
  };
  const nodes = {};
  function el(tag, text, parent, attrs = {}) {
    const node = document.createElement(tag);
    if (text !== null && text !== undefined) node.textContent = text;
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (parent) parent.append(node);
    return node;
  }
  function svg(tag, attrs, parent, text) {
    const node = document.createElementNS(SVGNS, tag);
    Object.entries(attrs).forEach(([key, value]) => { if (value !== null && value !== undefined) node.setAttribute(key, value); });
    if (text !== undefined) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  function fmtHour(h) { return String(Number(h.toFixed(1))); }
  function hex(rgb) { return "#" + rgb.map(v => Math.round(v).toString(16).padStart(2, "0")).join(""); }
  function liquidColor(pH) {
    if (pH <= anchors[0][0]) return hex(anchors[0][1]);
    for (let i = 1; i < anchors.length; i++) {
      if (pH <= anchors[i][0]) {
        const f = (pH - anchors[i - 1][0]) / (anchors[i][0] - anchors[i - 1][0]);
        return hex(anchors[i - 1][1].map((v, k) => v + (anchors[i][1][k] - v) * f));
      }
    }
    return hex(anchors[anchors.length - 1][1]);
  }
  function setupText(c) {
    return [t(c.spinach ? "2 spinach strips" : "No spinach"), t(c.light ? "In the light" : "Wrapped in foil (dark)"), t(c.capped ? "Capped" : "Open")].join(", ");
  }
  function colorName(id) { return t(id); }
  function tableColor(id) { return t(colorLabels[id]); }
  function startColorId() { return model.colorClass(model.ph(state.startDIC)); }
  // Helpers first. All sizes are drawing units; nothing here feeds the results.
  const paint = name => "url(#zsa-bt-paint-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  const caption = (p, x, y, cls, text, anchor) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls, "aria-hidden": "true"}, p, text);
  // detail: shading that high contrast mode leaves out.
  const detail = {class: "zsa-bt-detail"}, wet = {class: "zsa-bt-liquid"}; // The liquids keep their colors: they are the data.
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-bt-paint-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [color, opacity] = spec.split("/");
        svg("stop", {offset: i / (stops.length - 1), "stop-color": "#" + color, "stop-opacity": opacity}, g);
      });
    }
    const down = {x2: 0, y2: 1};
    gradient("wall", "14253a 22405b 1b334a", down);
    gradient("table", "5b6c7b 34434f 1f2b36", down);
    gradient("glow", "bfe6ff/.32 bfe6ff/.1 bfe6ff/0", {}, true);
    gradient("glass", "ffffff/.65 ffffff/.1 ffffff/0 8fb3c9/.35");
    gradient("wood", "c58b52 9a6532 6d441d", down);
    gradient("rubber", "7d1f1a d8564d a5312a 6a1814");
    gradient("foil", "eef2f4 aab4bb f7fafb 8f9aa2 dfe5e8 a3adb4");
    gradient("shade", "f6c945 c98a10", down);
    gradient("ray", "fff2a6/.75 fff2a6/.05", down);
    gradient("leaf", "6fbf5f 2f7d38 1b5a28", {x2: 1, y2: 1});
    return defs;
  }
  // The wall and the table run past the picture on every side, so a wide or short card has no empty edges.
  function room(pic, table, width) {
    rect(pic, -1500, -500, 4000, 1400, 0, paint("wall"));
    oval(pic, width / 2, table * .5, width * .56, table * .66, paint("glow"), detail);
    rect(pic, -1500, table, 4000, 800, 0, paint("table"));
    line(pic, `M-1500 ${table}H2500`, "#8ea0ae", 2.5, detail);
  }
  // The bench drawing. Colors are SVG attributes, never inline styles.
  let flaskLiquid, flaskPattern, tubeParts = [], defsNode, bubbles;
  function buildScene() {
    const host = $("scene");
    host.replaceChildren();
    const scene = svg("svg", {viewBox: "0 0 720 430", role: "img", class: "zsa-bt-drawing", "aria-label": t("A flask of BTB, a straw, and three test tubes on a rack")}, host);
    svg("title", {}, scene, t("A flask of BTB, a straw, and three test tubes on a rack"));
    defsNode = materials(scene);
    colorIds.forEach(id => {
      const p = svg("pattern", {id: "zsa-bt-pat-" + id, width: 14, height: 14, patternUnits: "userSpaceOnUse", patternTransform: "scale(1.75)", viewBox: "0 0 8 8"}, defsNode);
      svg("path", {d: patternTiles[id], fill: id === "blue" || id === "yellow" ? "#101d2b" : "none", stroke: "#101d2b", "stroke-width": 1.2, "stroke-opacity": .8, class: "zsa-bt-liquid"}, p);
    });
    room(scene, 356, 720);
    // The flask, with a bent straw in it. The liquid's top is at the same height as in a filled 250 mL flask.
    const flask = "M90 112V166L26 338Q16 372 52 372H184Q220 372 210 338L146 166V112Z";
    const clip = (id, d) => path(svg("clipPath", {id}, defsNode), d, "white");
    clip("zsa-bt-flask-clip", flask);
    oval(scene, 118, 376, 112, 9, "#07101a", {opacity: .4, ...detail});
    path(scene, flask, "#dff1fb", {"fill-opacity": .16, ...detail});
    const inFlask = {x: 10, y: 232, width: 216, height: 146, "clip-path": "url(#zsa-bt-flask-clip)", ...wet};
    flaskLiquid = svg("rect", {...inFlask, fill: "#2a5cc0"}, scene);
    flaskPattern = svg("rect", {...inFlask, fill: "none"}, scene);
    line(scene, "M68 232H168", "#ffffff", 3, {opacity: .7, ...detail});
    line(scene, "M112 338L128 92Q132 66 158 58L200 46", "#f7fbfd", 13);
    line(scene, "M112 338L128 92Q132 66 158 58L200 46", "#e3544a", 13, {"stroke-dasharray": "12 14", "stroke-linecap": "butt", ...detail});
    bubbles = group(scene, {class: "zsa-bt-bubbles"});
    [[104, 336, 8], [122, 344, 6], [134, 330, 10], [94, 346, 6], [116, 326, 7]].forEach(([cx, cy, r]) => svg("circle", {cx, cy, r, fill: "#ffffff", "fill-opacity": .75, stroke: "#ffffff", "stroke-width": 2, opacity: 0}, bubbles));
    path(scene, flask, paint("glass"), {"fill-opacity": .5, stroke: "#e4f1f8", "stroke-width": 4});
    rect(scene, 82, 104, 72, 12, 6, "#eef6fb", {stroke: "#6d8494", "stroke-width": 2});
    line(scene, "M46 334L92 206", "#ffffff", 7, {opacity: .55, ...detail});
    caption(scene, 118, 410, "zsa-bt-svglabel", t("Flask"));
    caption(scene, 166, 96, "zsa-bt-svglabel", t("Straw"), "start");
    // The rack with three tubes
    rect(scene, 262, 356, 446, 18, 4, paint("wood"), {stroke: "#4c2f12", "stroke-width": 2.5});
    rect(scene, 268, 216, 16, 144, 3, paint("wood"), {stroke: "#4c2f12", "stroke-width": 2.5});
    rect(scene, 686, 216, 16, 144, 3, paint("wood"), {stroke: "#4c2f12", "stroke-width": 2.5});
    tubeParts = [];
    for (let i = 0; i < TUBES; i++) {
      const x = 344 + i * 141, g = group(scene, {}), body = `M${x - 36} 92V318a36 36 0 0 0 72 0V92Z`;
      clip("zsa-bt-clip-" + i, body);
      // A lamp over each tube that stands in the light
      const lamp = group(g, {});
      path(lamp, `M${x - 22} 44H${x + 22}L${x + 58} 356H${x - 58}Z`, paint("ray"), detail);
      line(lamp, `M${x} -20V14`, "#0c141c", 5);
      path(lamp, `M${x - 13} 12H${x + 13}L${x + 34} 44H${x - 34}Z`, paint("shade"), {stroke: "#7a5406", "stroke-width": 2.5});
      path(lamp, `M${x - 17} 44a17 13 0 0 0 34 0Z`, "#fffbe0", {stroke: "#c99a1a", "stroke-width": 2});
      path(g, body, "#dff1fb", {"fill-opacity": .14, ...detail});
      const inTube = {x: x - 38, y: 150, width: 76, height: 206, "clip-path": "url(#zsa-bt-clip-" + i + ")", ...wet};
      const liquid = svg("rect", {...inTube, fill: "#2a5cc0", opacity: 0}, g);
      const pattern = svg("rect", {...inTube, fill: "none"}, g);
      const strips = group(g, {});
      [[x - 7, 288, -24], [x + 8, 322, 16]].forEach(([cx, cy, turn]) => {
        const leaf = group(strips, {transform: `translate(${cx} ${cy}) rotate(${turn})`});
        path(leaf, "M25 0Q16 14 -2 13T-25 0Q-14 -15 4 -13T25 0Z", paint("leaf"), {stroke: "#0f3d1a", "stroke-width": 2});
        line(leaf, "M20 0H-22M-10 0L-3 -8M0 0L8 -8M-8 0L-1 8M3 0L10 7", "#c9efbd", 1.8, detail);
      });
      path(g, body, paint("glass"), {"fill-opacity": .5, stroke: "#e4f1f8", "stroke-width": 4});
      line(g, `M${x - 24} 112V306`, "#ffffff", 6, {opacity: .45, ...detail});
      rect(g, x - 42, 86, 84, 9, 4.5, "#eef6fb", {stroke: "#6d8494", "stroke-width": 2});
      const cap = group(g, {});
      path(cap, `M${x - 40} 66H${x + 40}L${x + 33} 108H${x - 33}Z`, paint("rubber"), {stroke: "#4a0f0c", "stroke-width": 2.5});
      const foil = group(g, {});
      path(foil, `M${x - 42} 116L${x - 20} 111L${x + 4} 117L${x + 24} 111L${x + 42} 116V262L${x + 26} 268L${x + 6} 262L${x - 16} 269L${x - 42} 262Z`, paint("foil"), {stroke: "#67737c", "stroke-width": 2.5});
      line(foil, `M${x - 30} 126L${x - 12} 168L${x - 34} 206L${x - 8} 254M${x + 8} 122L${x + 30} 160L${x + 10} 200L${x + 32} 246M${x - 12} 168L${x + 10} 200`, "#ffffff", 3, {opacity: .8, ...detail});
      line(foil, `M${x - 26} 130L${x - 7} 170L${x - 29} 208M${x + 13} 126L${x + 34} 162`, "#7d8992", 2, {opacity: .7, ...detail});
      caption(g, x, 410, "zsa-bt-svglabel", t("Tube {n}", {n: i + 1}));
      tubeParts.push({liquid, pattern, strips, cap, foil, sun: lamp});
    }
    // The front bar of the rack holds the tubes.
    rect(scene, 262, 206, 446, 20, 4, paint("wood"), {stroke: "#4c2f12", "stroke-width": 2.5});
  }
  // Painted in every frame while playing: each attribute is written only when it changes.
  function paintLiquid(node, patternNode, pH, visible) {
    setIf(node, "fill", liquidColor(pH));
    setIf(node, "opacity", visible ? "1" : "0");
    setIf(patternNode, "fill", state.pattern && visible ? "url(#zsa-bt-pat-" + model.colorClass(pH) + ")" : "none");
  }
  function paintScene() {
    const flaskPH = model.ph(state.startDIC);
    paintLiquid(flaskLiquid, flaskPattern, flaskPH, true);
    state.setup.forEach((c, i) => {
      const parts = tubeParts[i], filled = state.step >= 1;
      const pH = state.result && state.step >= 3 ? model.at(state.result[i], state.hour).pH : flaskPH;
      paintLiquid(parts.liquid, parts.pattern, pH, filled);
      setIf(parts.strips, "opacity", filled && c.spinach ? "1" : "0");
      setIf(parts.cap, "opacity", c.capped && filled ? "1" : "0");
      setIf(parts.foil, "opacity", !c.light && filled ? "1" : "0");
      setIf(parts.sun, "opacity", c.light && filled ? "1" : "0");
    });
  }
  // A color key with swatches, shown beside the bench and in the prediction step.
  function buildKey(parent) {
    const box = el("div", null, parent, {class: "zsa-bt-key"});
    el("h3", t("BTB color key"), box);
    const list = el("ul", null, box);
    [["yellow", "Yellow: a lot of CO2. The water is more acidic."], ["green", "Green: a medium amount of CO2."], ["blue", "Blue: very little CO2. The water is less acidic."]].forEach(([id, text]) => {
      const li = el("li", null, list);
      const mark = svg("svg", {viewBox: "0 0 24 24", width: 24, height: 24, "aria-hidden": "true", focusable: "false", class: "zsa-bt-swatch"}, li);
      svg("circle", {cx: 12, cy: 12, r: 10, fill: liquidColor(id === "yellow" ? 5.9 : id === "green" ? 7.0 : 7.9), stroke: "#37524a", "stroke-width": 1.5}, mark);
      el("span", t(text), li);
    });
    el("p", t("Yellow-green and blue-green are in between."), box, {class: "zsa-bt-hint"});
    return box;
  }
  // Panels are built once and shown or hidden by step.
  function select(parent, id, label, options, value, onChange) {
    const wrap = el("div", null, parent, {class: "zsa-bt-field"});
    el("label", label, wrap, {for: "zsa-bt-" + id});
    const node = el("select", null, wrap, {id: "zsa-bt-" + id});
    options.forEach(([val, text]) => el("option", text, node, {value: val}));
    node.value = value;
    node.addEventListener("change", () => onChange(node.value));
    return node;
  }
  function announce(text) { $("status").textContent = text; }
  function buildPanels() {
    const host = $("panels");
    host.replaceChildren();
    const panels = [0, 1, 2, 3, 4].map(() => el("section", null, host, {class: "zsa-bt-panel", hidden: ""}));
    nodes.panels = panels;
    // Step 1: prepare the indicator.
    el("p", t("Bromothymol blue (BTB) changes color with carbon dioxide (CO2). Blow through the straw until the BTB turns green."), panels[0]);
    const row = el("div", null, panels[0], {class: "zsa-bt-actions"});
    nodes.blow = el("button", t("Blow one breath"), row, {class: "zsa-btn zsa-btn--primary", type: "button", id: "zsa-bt-blow"});
    nodes.fresh = el("button", t("Start over with fresh BTB"), row, {class: "zsa-btn", type: "button", id: "zsa-bt-fresh"});
    nodes.breaths = el("p", "", panels[0], {class: "zsa-bt-readout"});
    nodes.flaskNote = el("p", "", panels[0], {class: "zsa-bt-note"});
    el("p", t("Green leaves room to see the color go both ways. Yellow hides the CO2 that spinach adds. Blue hides the CO2 that spinach removes."), panels[0], {class: "zsa-bt-hint"});
    nodes.blow.addEventListener("click", () => {
      if (state.breaths >= model.MAX_BREATHS) return;
      state.breaths += 1;
      state.startDIC = model.blown(state.breaths);
      bubbles.classList.remove("is-blowing");
      bubbles.getBoundingClientRect();
      bubbles.classList.add("is-blowing");
      updateFlask(true);
    });
    nodes.fresh.addEventListener("click", () => {
      state.breaths = 0;
      state.startDIC = model.blown(0);
      updateFlask(true);
    });
    // Step 2: three tubes, fixed to match the paper lab.
    el("p", t("Each tube holds 10 mL of your BTB. These three setups are the same as the paper lab."), panels[1]);
    const setupList = el("ul", null, panels[1], {class: "zsa-bt-setup", id: "zsa-bt-setup"});
    state.setup.forEach((c, i) => el("li", t("Tube {n}", {n: i + 1}) + ": " + setupText(c), setupList));
    el("p", t("Tube 2 is wrapped in foil, so it stays dark. Tube 3 has no spinach. It is the control."), panels[1], {class: "zsa-bt-hint"});
    // Step 3: predictions, with the clues students need.
    el("p", t("Predict the color of each tube after 24 hours. Use the color key and the clues. Your predictions lock when the 24 hours begin."), panels[2]);
    buildKey(panels[2]);
    el("h3", t("Think it through"), panels[2]);
    const clues = el("ul", null, panels[2], {class: "zsa-bt-clues"});
    ["Spinach respires all the time, in the light and in the dark. Respiration adds CO2 to the water.", "In the light, spinach also does photosynthesis. Photosynthesis uses CO2.", "With no spinach, nothing adds or removes CO2.", "For each tube, ask: does the CO2 go up, go down, or stay the same?"].forEach(text => el("li", t(text), clues));
    nodes.predictSelects = [];
    state.setup.forEach((c, i) => {
      const box = el("fieldset", null, panels[2]);
      el("legend", t("Tube {n}", {n: i + 1}) + ": " + setupText(c), box);
      const options = [["", "-"]].concat(colorIds.map(id => [id, t(colorLabels[id])]));
      const node = select(box, "predict-" + i, t("Color of Tube {n} after 24 hours", {n: i + 1}), options, "", v => { state.prediction[i] = v || null; });
      nodes.predictSelects.push(node);
    });
    nodes.start = el("button", t("Start the 24 hours"), panels[2], {class: "zsa-btn zsa-btn--primary", type: "button", id: "zsa-bt-start"});
    nodes.start.addEventListener("click", startTrial);
    nodes.locked = el("p", t("Predictions are locked."), panels[2], {class: "zsa-bt-note", hidden: ""});
    // Step 4: watch.
    el("p", t("The 24 hours play by themselves. You can also drag the time slider. The CO2 bar shows relative CO2, not an exact amount."), panels[3]);
    const timeRow = el("div", null, panels[3], {class: "zsa-bt-time"});
    el("label", t("Time (hours)"), timeRow, {for: "zsa-bt-time"});
    nodes.time = el("input", null, timeRow, {id: "zsa-bt-time", type: "range", min: 0, max: 24, step: 0.5, value: 0});
    nodes.clock = el("output", "", timeRow, {for: "zsa-bt-time", id: "zsa-bt-clock"});
    const actions = el("div", null, panels[3], {class: "zsa-bt-actions"});
    nodes.play = el("button", t("Play"), actions, {class: "zsa-btn", type: "button", id: "zsa-bt-play"});
    nodes.jump = el("button", t("Jump to 24 hours"), actions, {class: "zsa-btn", type: "button", id: "zsa-bt-jump"});
    const patternLabel = el("label", null, actions, {class: "zsa-bt-check", for: "zsa-bt-pattern"});
    nodes.pattern = el("input", null, patternLabel, {type: "checkbox", id: "zsa-bt-pattern"});
    el("span", t("Pattern aid for colors"), patternLabel);
    nodes.readouts = el("ul", null, panels[3], {class: "zsa-bt-readouts", id: "zsa-bt-readouts"});
    nodes.results = el("div", null, panels[3], {class: "zsa-bt-results", id: "zsa-bt-results", hidden: ""});
    nodes.time.addEventListener("input", () => { stopPlay(); setHour(Number(nodes.time.value)); });
    nodes.jump.addEventListener("click", () => { stopPlay(); setHour(24); });
    nodes.pattern.addEventListener("change", () => { state.pattern = nodes.pattern.checked; paintScene(); });
    if (reduced) nodes.play.hidden = true;
    nodes.play.addEventListener("click", () => { if (state.playing) { stopPlay(); } else { if (state.hour >= 24) setHour(0); startPlay(); } });
    // Step 5: check understanding.
    el("p", t("Choose an answer. You get feedback right away."), panels[4]);
    const rnd = model.random(seed ^ 0x5bd1e995);
    const orders = questions.map(q => {
      const order = q.choices.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      return order;
    });
    const quiz = {results: questions.map(() => null), first: null, queue: [], pos: 0};
    nodes.quiz = el("div", null, panels[4], {id: "zsa-bt-quiz"});
    function startRound(list) { quiz.queue = list; quiz.pos = 0; showQuestion(); }
    function showQuestion() {
      const qi = quiz.queue[quiz.pos], q = questions[qi];
      nodes.quiz.replaceChildren();
      const box = el("fieldset", null, nodes.quiz);
      el("legend", t("Question {n} of {total}", {n: quiz.pos + 1, total: quiz.queue.length}) + ": " + t(q.prompt), box);
      const labels = [];
      orders[qi].forEach((ci, k) => {
        const label = el("label", null, box, {class: "zsa-bt-choice", for: "zsa-bt-q" + qi + "-" + k});
        const input = el("input", null, label, {type: "radio", name: "zsa-bt-q" + qi, id: "zsa-bt-q" + qi + "-" + k, value: String(ci)});
        el("span", t(q.choices[ci]), label);
        labels.push({label, ci});
        input.addEventListener("change", () => answer(qi, ci, box, labels));
      });
    }
    function answer(qi, ci, box, labels) {
      const q = questions[qi], correct = ci === q.answer;
      quiz.results[qi] = correct;
      box.querySelectorAll("input").forEach(input => { input.disabled = true; });
      labels.forEach(item => {
        if (item.ci === q.answer) { item.label.classList.add("is-correct"); el("strong", t("Correct answer"), item.label, {class: "zsa-bt-tag"}); }
        else if (item.ci === ci) { item.label.classList.add("is-wrong"); el("strong", t("Your answer"), item.label, {class: "zsa-bt-tag"}); }
      });
      const callout = el("div", null, nodes.quiz, {class: "zsa-bt-callout " + (correct ? "is-correct" : "is-wrong"), role: "status"});
      el("h3", correct ? t("Correct!") : t("Not quite."), callout, {tabindex: "-1", id: "zsa-bt-callout-title"});
      el("p", t(q.why), callout, {class: "zsa-bt-feedback"});
      const last = quiz.pos === quiz.queue.length - 1;
      const next = el("button", last ? t("See results") : t("Next question"), callout, {class: "zsa-btn zsa-btn--primary", type: "button", id: "zsa-bt-next-question"});
      next.addEventListener("click", () => {
        if (last) { showSummary(); return; }
        quiz.pos += 1;
        showQuestion();
        nodes.quiz.querySelector("input").focus();
      });
      $("callout-title").focus();
    }
    function showSummary() {
      const total = questions.length, score = quiz.results.filter(Boolean).length;
      const missed = quiz.results.map((r, i) => r ? -1 : i).filter(i => i >= 0);
      if (quiz.first === null) quiz.first = score;
      nodes.quiz.replaceChildren();
      const box = el("div", null, nodes.quiz, {class: "zsa-bt-summary", id: "zsa-bt-summary"});
      el("h3", t("Your results"), box, {tabindex: "-1", id: "zsa-bt-summary-title"});
      el("p", t("You got {score} of {total} correct.", {score, total}), box, {class: "zsa-bt-score"});
      if (quiz.first !== score) el("p", t("On your first try: {score} of {total}.", {score: quiz.first, total}), box, {class: "zsa-bt-hint"});
      if (missed.length === 0) {
        el("p", t("You answered every question correctly."), box, {class: "zsa-bt-note"});
      } else {
        el("h3", t("Questions to review"), box);
        const list = el("ul", null, box);
        missed.forEach(i => el("li", t(questions[i].prompt), list));
        const retry = el("button", t("Try the missed questions again"), box, {class: "zsa-btn zsa-btn--primary", type: "button", id: "zsa-bt-retry"});
        retry.addEventListener("click", () => { startRound(missed); nodes.quiz.querySelector("input").focus(); });
      }
      $("summary-title").focus();
    }
    startRound(questions.map((_, i) => i));
  }
  // On phones step 1 has the drawing right above its button, and in step 4 the bench stays at the top of the screen while
  // the hours pass. In both, the color key goes to the end of the step.
  const phone = matchMedia("screen and (max-width:600px)");
  function placeFlask() {
    if (phone.matches && state.step === 0) nodes.blow.parentElement.before($("scene"));
    else $("status").before($("scene"));
    root.querySelector(".zsa-bt-layout").classList.toggle("zsa-bt-layout--watch", state.step === 3);
    const bench = root.querySelector(".zsa-bt-bench"), home = phone.matches && (state.step === 0 || state.step === 3) ? nodes.panels[state.step] : bench;
    if (nodes.benchKey.parentElement !== home) home.append(nodes.benchKey);
  }
  function showFlask() {
    if (state.step !== 0) return;
    const scene = $("scene").getBoundingClientRect(), blow = nodes.blow.getBoundingClientRect(), note = nodes.flaskNote.getBoundingClientRect();
    const top = Math.min(scene.top, blow.top) - 8, bottom = Math.max(scene.bottom, note.bottom) + 8;
    if (bottom - top <= innerHeight && (top < 0 || bottom > innerHeight)) {
      window.scrollBy({top: top < 0 ? top : bottom - innerHeight, behavior: "instant"});
    }
  }
  function updateFlask(speak) {
    const id = startColorId(), n = state.breaths;
    nodes.breaths.textContent = t("Breaths: {n}", {n});
    const notes = {blue: "The flask is blue. It has very little CO2.", "blue-green": "The flask is blue-green.", green: "The flask is green. This is the best color to start with.", "yellow-green": "The flask is yellow-green. It has a lot of CO2.", yellow: "The flask is yellow. It has a lot of CO2."};
    nodes.flaskNote.textContent = t(notes[id]);
    nodes.blow.disabled = n >= model.MAX_BREATHS;
    paintScene();
    refreshNav();
    if (speak) { showFlask(); announce(t(notes[id])); }
  }
  function startTrial() {
    if (state.prediction.some(p => !p)) {
      announce(t("Choose a color for each tube after 24 hours. Think about CO2. Your predictions lock when the 24 hours begin."));
      return;
    }
    state.result = model.trial(state.setup, state.startDIC, seed);
    nodes.predictSelects.concat([nodes.start, nodes.blow, nodes.fresh]).forEach(node => { node.disabled = true; });
    nodes.locked.hidden = false;
    renderResults();
    goTo(3, true);
    setHour(0);
    announce(t("Predictions are locked."));
    if (reduced) setHour(24); else startPlay();
  }
  function renderResults() {
    const box = nodes.results;
    box.replaceChildren();
    const day1 = state.result.map(r => model.at(r, 0)), day2 = state.result.map(r => model.at(r, 24));
    el("h3", t("Day 1 and Day 2 results"), box);
    const wrap = el("div", null, box, {class: "zsa-bt-table-wrap", id: "zsa-bt-table"});
    const table = el("table", null, wrap);
    el("caption", t("Day 1 and Day 2"), table);
    const head = el("tr", null, el("thead", null, table));
    ["Tube", "Setup", "Day 1 (hour 0)", "Day 2 (hour 24)", "Your prediction"].forEach(h => el("th", t(h), head, {scope: "col"}));
    const body = el("tbody", null, table);
    state.setup.forEach((c, i) => {
      const tr = el("tr", null, body);
      el("th", String(i + 1), tr, {scope: "row", "data-label": t("Tube")});
      el("td", setupText(c), tr, {"data-label": t("Setup")});
      el("td", tableColor(day1[i].color), tr, {"data-label": t("Day 1 (hour 0)")});
      el("td", tableColor(day2[i].color), tr, {"data-label": t("Day 2 (hour 24)")});
      el("td", tableColor(state.prediction[i]) + ": " + (state.prediction[i] === day2[i].color ? t("Matches") : t("Did not match")), tr, {"data-label": t("Your prediction")});
    });
    el("h3", t("What to notice"), box);
    const notes = new Set();
    state.setup.forEach((c, i) => {
      const delta = state.result[i].ph[state.result[i].ph.length - 1] - state.result[i].ph[0];
      if (!c.capped) notes.add("The open tube traded CO2 with the air, so its color drifted.");
      else if (!c.spinach) notes.add("With no spinach, there was nothing to add or remove CO2. The color stayed the same.");
      else if (delta > 0.5) notes.add("Spinach in the light used more CO2 than it made. The BTB turned bluer.");
      else if (delta < -0.5) notes.add("Spinach in the dark only made CO2. The BTB turned yellower.");
      else notes.add("The color barely changed in this tube.");
    });
    notes.add("Plants respire in the light and in the dark. In the light, photosynthesis can use more CO2 than respiration makes.");
    const ul = el("ul", null, box);
    notes.forEach(text => el("li", t(text), ul));
    const startId = startColorId();
    if (startId === "yellow" || startId === "yellow-green" || startId === "blue") {
      el("h3", t("Check your setup"), box);
      el("p", t("The BTB started {color}. Color changes are harder to read from there.", {color: colorName(startId)}), box);
    }
    el("p", t("BTB shows CO2 through acidity. It does not measure oxygen. This is a teaching model, so real tubes will differ."), box, {class: "zsa-bt-hint"});
  }
  function setHour(h) {
    state.hour = Math.max(0, Math.min(24, h));
    nodes.time.value = String(state.hour);
    const hour = t("Hour {hour}", {hour: fmtHour(state.hour)});
    setIf(nodes.time, "aria-valuetext", hour);
    if (nodes.clock.textContent !== hour) nodes.clock.textContent = hour;
    nodes.results.hidden = state.hour < 24;
    // One row per tube, made once and then changed in place (setHour runs in every frame while playing).
    if (!nodes.readoutRows || nodes.readoutRows.length !== state.result.length) {
      nodes.readouts.replaceChildren();
      nodes.readoutRows = state.result.map(() => {
        const li = el("li", null, nodes.readouts);
        return {text: el("span", null, li), meter: el("meter", "", li, {min: 0, max: 1})};
      });
    }
    state.result.forEach((r, i) => {
      const a = model.at(r, state.hour), row = nodes.readoutRows[i];
      const text = t("Tube {n}", {n: i + 1}) + ": " + colorName(a.color) + ". " + t("CO2: {level}", {level: t(a.level)});
      if (row.text.textContent !== text) row.text.textContent = text;
      setIf(row.meter, "value", Math.min(1, Math.sqrt(a.co2 / 4e-4)).toFixed(3));
      setIf(row.meter, "aria-label", t("CO2: {level}", {level: t(a.level)}) + ", " + t("Tube {n}", {n: i + 1}));
    });
    paintScene();
  }
  function setIf(node, name, value) { if (node.getAttribute(name) !== value) node.setAttribute(name, value); }
  function tick(now) {
    if (!state.playing) return;
    // A frame's timestamp can come before the performance.now() taken when Play was pressed.
    const dt = Math.max(0, Math.min(100, now - state.last));
    state.last = now;
    setHour(state.hour + dt * 24 / 10000);
    if (state.hour >= 24) { stopPlay(); return; }
    state.frame = requestAnimationFrame(tick);
  }
  function startPlay() { state.playing = true; nodes.play.textContent = t("Pause"); state.last = performance.now(); state.frame = requestAnimationFrame(tick); }
  function stopPlay() { state.playing = false; cancelAnimationFrame(state.frame); nodes.play.textContent = t("Play"); }
  // Step navigation.
  const stepTitles = ["1. Prepare the indicator", "2. Set up three tubes", "3. Predict", "4. Watch 24 hours", "5. Check your understanding"];
  function goTo(n, focus) {
    state.step = Math.max(0, Math.min(STEPS - 1, n));
    nodes.panels.forEach((p, i) => { p.hidden = i !== state.step; });
    $("step-title").textContent = t(stepTitles[state.step]);
    $("step-count").textContent = t("Step {n} of 5", {n: state.step + 1});
    $("progress").value = state.step + 1;
    nodes.benchKey.hidden = state.step === 2;
    placeFlask();
    if (state.step === 3 && state.result) setHour(state.hour);
    if (state.step !== 3) stopPlay();
    paintScene();
    refreshNav();
    if (focus) { $("step-title").focus(); }
  }
  function refreshNav() {
    $("prev").disabled = state.step === 0;
    const blocked = (state.step === 0 && state.breaths === 0) || (state.step === 2 && !state.result) || state.step === STEPS - 1 || (state.step === 3 && !state.result);
    $("next").disabled = blocked;
  }
  function init() {
    buildScene();
    nodes.benchKey = buildKey($("scene").parentNode);
    buildPanels();
    const restoreFlask = () => {
      if (nodes.blow.parentElement.contains(document.activeElement)) showFlask();
    };
    phone.addEventListener("change", () => { placeFlask(); restoreFlask(); });
    matchMedia("(orientation: landscape)").addEventListener("change", restoreFlask);
    nodes.blow.parentElement.addEventListener("focusin", e => {
      if (e.target.matches(":focus-visible")) showFlask();
    });
    $("prev").addEventListener("click", () => goTo(state.step - 1, true));
    $("next").addEventListener("click", () => goTo(state.step + 1, true));
    $("reset").addEventListener("click", () => { location.reload(); });
    root.querySelector("#zsa-th-instructions-open").addEventListener("click", () => root.querySelector("#instructions").showModal());
    root.querySelector("#close-instructions").addEventListener("click", () => root.querySelector("#instructions").close());
    const from = params.get("from");
    if (from) {
      try {
        const url = new URL(from);
        if (url.protocol === "https:" && url.hostname === "zornscience.org" && !url.port && !url.username && !url.password) $("back").href = url.href;
      } catch (error) { /* Keep the default lesson link. */ }
    } else if (i18n.lang === "es") {
      $("back").href = $("back").href.replace("zornscience.org/", "zornscience.org/es/");
    }
    updateFlask(false);
    goTo(0, false);
  }
  init();
}());
