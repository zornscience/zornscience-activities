(function () {
  "use strict";
  // Series Plating Lab: the page. One DC power supply drives two idealized electrolytic cells in series: cell 1 plates
  // copper from Cu²⁺(aq) and cell 2 plates silver from Ag⁺(aq). The student picks one current and one time.
  //   1. Predict: does the same charge pass through both cells, and which cathode gains more mass?
  //   2. Compare the cells: run both cells, then walk the step-by-step table (charge, moles of electrons, electrons per
  //      metal ion, moles of metal, molar mass, mass), one row at a time. The half-reactions appear at the row where the
  //      two cells first differ, and that row is marked in words as well as by its style. Then the predictions are
  //      checked, with a chance to revise one that was off.
  //   3. Same charge, another way: save two runs with the same charge from a different current and time, and compare
  //      the masses.
  //   4. Explain: three tap-to-answer questions, then Copy my data.
  // All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Answers
  // are chosen, never typed. Nothing is stored or sent, and nothing moves on its own.
  const root = document.querySelector('[data-zsa-activity="series-plating-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-sp:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-sp:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-sp-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/ap-chemistry/unit-9-thermodynamics-and-electrochemistry/9-11-electrolysis-and-faradays-law/";
  const F_TEXT = "96,485";
  const MAX_SAVED = 6;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-sp-bench", "zsa-sp-task", "zsa-sp-live"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  // Text is written with real <sub> and <sup> elements: Cu²⁺, e⁻ and 10³ come out as superscripts.
  const SUBS = "₀₁₂₃₄₅₆₇₈₉", SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻";
  const plainSup = part => part.split("").map(c => "0123456789+−"[SUPS.indexOf(c)]).join("");
  function rich(node, text) {
    String(text).split(/([₀-₉]+|[⁰¹²³⁴-⁹⁺⁻]+)/).forEach(part => {
      if (!part) return;
      if (SUBS.indexOf(part[0]) >= 0) { const s = document.createElement("sub"); s.textContent = part.split("").map(c => SUBS.indexOf(c)).join(""); node.append(s); }
      else if (SUPS.indexOf(part[0]) >= 0) { const s = document.createElement("sup"); s.textContent = plainSup(part); node.append(s); }
      else node.append(part);
    });
    return node;
  }
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value); });
    if (text !== undefined && text !== null) rich(node, text);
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
  // SVG text with raised superscripts (tspan), for the ion labels in the drawing.
  function svgText(attrs, parent, text) {
    const node = svg("text", attrs, parent);
    let raised = false;
    String(text).split(/([⁰¹²³⁴-⁹⁺⁻]+)/).forEach(part => {
      if (!part) return;
      if (SUPS.indexOf(part[0]) >= 0) { svg("tspan", {dy: -8, "font-size": "0.7em"}, node, plainSup(part)); raised = true; }
      else { svg("tspan", raised ? {dy: 8} : {}, node, part); raised = false; }
    });
    return node;
  }
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    play: "M8 5v14l11-7z",
    next: "M5 12h13M13 6l6 6-6 6",
    all: "M4 6h16M4 12h16M4 18h16",
    save: "M5 4h11l3 3v13H5zM8 4v5h8V4M8 20v-6h8v6",
    clear: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13",
    copy: "M9 9h10v11H9zM5 15V4h10"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-sp-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-sp-feedback zsa-sp-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-sp-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }

  // ---- State ----
  // setting: the power supply's current and time. last: the latest run (null before the first). shown: how many rows of
  // the comparison table are showing (all of them once the student has walked through it once). The rest are answers.
  const setting = {current: model.START.current, time: model.START.time};
  let last = null, shown = 0, runNote = null;
  const pred = {charge: null, mass: null};
  const blank = () => ({value: null, result: null});
  const revise = {charge: blank(), mass: blank()};
  const saved = [];
  let saveNote = null;
  const answers = {compare: blank(), series: blank(), moles: blank(), factor: blank()};
  const ROWCOUNT = model.ROWS.length;
  const walked = () => shown >= ROWCOUNT;
  const ok = a => !!(a && a.result && a.result.ok);

  // ---- Words ----
  const settingText = (current, time) => t("{current} A for {time} min", {current, time});
  const ROW_NAMES = {current: w("Current, I"), time: w("Time, t"), charge: w("Charge, q = I × t"), electrons: w("Moles of electrons, q ÷ F"),
    perIon: w("Electrons per metal ion"), metal: w("Moles of metal deposited"), molarMass: w("Molar mass"), mass: w("Mass deposited at the cathode")};
  const ROW_NOTES = {
    current: w("The cells are in series, so one current flows through both."),
    time: w("Both cells run for the same time. Change minutes to seconds: 1 min = 60 s."),
    charge: w("q = I × t. The same charge passes through both cells."),
    electrons: w("mol e⁻ = q ÷ F, with Faraday's constant F = {F} C/mol e⁻. Both cathodes receive the same moles of electrons."),
    perIon: w("This is the first row that differs. Each Cu²⁺ ion takes 2 electrons, but each Ag⁺ ion takes only 1. Read the half-reactions above the table."),
    metal: w("mol metal = mol e⁻ ÷ electrons per ion. The same electrons deposit twice as many moles of silver as copper."),
    molarMass: w("Silver atoms are also heavier: 107.87 g/mol against 63.55 g/mol."),
    mass: w("mass = mol × molar mass. Both differences push the same way, so the silver cathode gains about 3.39 times the mass of the copper cathode.")
  };
  const CHARGE_CHOICES = [["same", w("The same charge passes through both cells.")], ["cu", w("More charge passes through the copper cell.")],
    ["ag", w("More charge passes through the silver cell.")]];
  const MASS_CHOICES = [["ag", w("The silver cathode gains more mass.")], ["cu", w("The copper cathode gains more mass.")],
    ["same", w("Both cathodes gain the same mass.")]];
  const labelOf = (list, value) => { const c = list.find(x => x[0] === value); return c ? t(c[1]) : kit.BLANK; };
  const massOf = (r, id) => model.cellText(r, id, "mass");
  const chargeOf = r => model.cellText(r, "cu", "charge");

  // ---- The bench: the circuit, what it shows in words, and the power supply ----
  function sceneText() {
    const parts = [t("One DC power supply drives two electrolytic cells in series. Electrons leave the negative terminal, enter the silver cathode in cell 2, leave cell 2 at its silver anode, enter the copper cathode in cell 1, and return to the positive terminal from the copper anode. Cell 1 holds Cu²⁺(aq) and cell 2 holds Ag⁺(aq)."),
      t("Setting: {setting}.", {setting: settingText(setting.current, setting.time)})];
    if (last) parts.push(t("After the last run ({setting}), the copper cathode gained {cu} and the silver cathode gained {ag}.",
      {setting: settingText(last.current, last.time), cu: massOf(last, "cu"), ag: massOf(last, "ag")}));
    else parts.push(t("The cells have not run yet."));
    return parts.join(" ");
  }
  // Helpers first. All sizes are drawing units; nothing here feeds the results.
  const paint = name => "url(#zsa-sp-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  const caption = (p, x, y, cls, text, anchor) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls, "aria-hidden": "true"}, p, text);
  // detail: shading that high contrast mode leaves out. wet: every liquid.
  const detail = {class: "zsa-sp-detail"}, wet = {class: "zsa-sp-liquid"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-sp-" + name, ...direction}, defs);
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
    gradient("dark", "3c4a57 1f2b35 0f1821", down);
    gradient("steel", "f4f8fa b9c7d1 72838f", down);
    gradient("case", "46576a 27374a 162230", down);
    gradient("cu", "a9dcf8 6dbbe8 4aa3dc", down);
    gradient("ag", "f3f8fc dbe6ef c3d2de", down);
    gradient("shine", "ffffff/0 ffffff/.55 ffffff/0 000000/.25");
    gradient("bar", "8f9caa f2f5f8 a9b4bf 6d7986");
    return defs;
  }
  // The wall and the table run past the picture on every side, so a wide or short card has no empty edges.
  function room(pic, table, width) {
    rect(pic, -1500, -500, 4000, 1400, 0, paint("wall"));
    oval(pic, width / 2, table * .5, width * .56, table * .66, paint("glow"), detail);
    rect(pic, -1500, table, 4000, 800, 0, paint("table"));
    line(pic, `M-1500 ${table}H2500`, "#8ea0ae", 2.5, detail);
  }
  // Metal that has plated onto a cathode: a rough coat, thicker for more mass, on the part that is in the solution.
  function deposit(parent, x, grow, fill) {
    let right = "", left = "";
    for (let i = 0; i < 8; i++) {
      const out = grow + (i % 3 - 1) * grow * .22;
      right += `q${(out * .9).toFixed(1)} 5.5 0 11`;
      left += `q${(-out * .9).toFixed(1)} -5.5 0 -11`;
    }
    const edge = grow * .55, d = `M${x - edge} 176H${x + 20 + edge}${right}Q${x + 10} ${268 + grow} ${x - edge} 264${left}Z`;
    path(parent, d, fill, {stroke: "#1e293b", "stroke-width": 1.5, class: "zsa-sp-plated"});
    path(parent, d, paint("shine"), detail);
  }
  // An alligator clip at the top of an electrode, in the color of its wire.
  function clip(parent, x, color) {
    path(parent, `M${x - 9} 104H${x + 9}L${x + 7} 134H${x + 3}L${x} 128L${x - 3} 134H${x - 7}Z`, color, {stroke: "#0b1626", "stroke-width": 1.5});
    line(parent, `M${x - 5} 108V124`, "#ffffff", 2, {opacity: .5, ...detail});
  }
  function drawScene(box) {
    const pic = svg("svg", {viewBox: "0 0 640 350", class: "zsa-sp-scene", role: "img", "aria-labelledby": "zsa-sp-scene-title"}, box);
    svg("title", {id: "zsa-sp-scene-title"}, pic, sceneText());
    const defs = svg("defs", {}, pic);
    // Patterns, so the two deposits differ by more than color: copper is hatched, silver is dotted.
    const hatch = svg("pattern", {id: "zsa-sp-hatch", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)"}, defs);
    svg("rect", {width: 6, height: 6, fill: "#c2662d"}, hatch);
    svg("path", {d: "M0 0V6", stroke: "#6b2d0c", "stroke-width": 2.5}, hatch);
    const dots = svg("pattern", {id: "zsa-sp-dots", width: 6, height: 6, patternUnits: "userSpaceOnUse"}, defs);
    svg("rect", {width: 6, height: 6, fill: "#d7dee8"}, dots);
    svg("circle", {cx: 3, cy: 3, r: 1.4, fill: "#334155"}, dots);
    materials(pic);
    room(pic, 288, 640);
    // The wires: one path through both cells, red from the positive terminal and dark blue to the negative one
    [["M193 45H116Q90 45 90 72V112", "#d23b32"], ["M230 112Q230 102 244 102H396Q410 102 410 112", "#e0a526"], ["M447 45H524Q550 45 550 72V112", "#2f6fc4"]].forEach(([d2, color]) => {
      line(pic, d2, "#0b1626", 7, {class: "zsa-sp-wire"});
      line(pic, d2, color, 4.5, detail);
    });
    // The power supply: positive terminal on the left, negative on the right
    rect(pic, 224, 78, 22, 8, 3, "#0b1626"); rect(pic, 394, 78, 22, 8, 3, "#0b1626");
    rect(pic, 204, 8, 232, 72, 9, paint("case"), {stroke: "#8fa3b4", "stroke-width": 2});
    svg("text", {x: 320, y: 29, "text-anchor": "middle", class: "zsa-sp-svgsmall zsa-sp-light", "aria-hidden": "true"}, pic, t("DC power supply"));
    rect(pic, 262, 37, 116, 34, 5, "#04130f", {stroke: "#5c7186", "stroke-width": 2});
    svg("text", {x: 320, y: 62, "text-anchor": "middle", class: "zsa-sp-digits", "aria-hidden": "true"}, pic, setting.current + " A");
    oval(pic, 408, 54, 11, 11, paint("steel"), {stroke: "#0b1626", "stroke-width": 1.5, ...detail});
    line(pic, "M408 54L414 46", "#0b1626", 3, detail);
    oval(pic, 238, 54, 6, 6, last ? "#4ade80" : "#33475a", {stroke: "#0b1626", "stroke-width": 1.5, ...detail});
    svg("circle", {cx: 204, cy: 45, r: 12, class: "zsa-sp-post zsa-sp-post--plus"}, pic);
    svg("text", {x: 204, y: 52, "text-anchor": "middle", class: "zsa-sp-svglabel zsa-sp-light", "aria-hidden": "true"}, pic, "+");
    svg("circle", {cx: 436, cy: 45, r: 12, class: "zsa-sp-post"}, pic);
    svg("text", {x: 436, y: 52, "text-anchor": "middle", class: "zsa-sp-svglabel zsa-sp-light", "aria-hidden": "true"}, pic, "−");
    // Electron flow arrows, each with e⁻
    [[146, 45, 1], [320, 102, -1], [494, 45, 1]].forEach(([x, y, dir]) => {
      path(pic, `M${x - 11 * dir} ${y - 9}L${x + 11 * dir} ${y}L${x - 11 * dir} ${y + 9}Z`, "#96fdd7", {stroke: "#0b1626", "stroke-width": 1.5, class: "zsa-sp-solid"});
    });
    [[146, 30], [350, 126], [494, 30]].forEach(([x, y]) => svgText({x, y, "text-anchor": "middle", class: "zsa-sp-svgsmall zsa-sp-electron", "aria-hidden": "true"}, pic, "e⁻"));
    // The two cells
    [["cu", 40, "Cu²⁺(aq)", w("Cell 1: copper")], ["ag", 360, "Ag⁺(aq)", w("Cell 2: silver")]].forEach(([id, x0, ion, name]) => {
      const anode = x0 + 40, cathode = x0 + 180, metal = id === "cu" ? "url(#zsa-sp-hatch)" : "url(#zsa-sp-dots)";
      oval(pic, x0 + 120, 303, 126, 8, "#0b1626", {opacity: .45, ...detail});
      rect(pic, x0 + 4, 142, 232, 150, 14, "#dff1fb", {opacity: .16, ...detail});
      path(pic, `M${x0 + 3} 170H${x0 + 237}V284Q${x0 + 237} 298 ${x0 + 223} 298H${x0 + 17}Q${x0 + 3} 298 ${x0 + 3} 284Z`, paint(id), wet);
      oval(pic, x0 + 120, 170, 117, 5, "#ffffff", {opacity: .55, ...detail});
      // The bars: an anode of the cell's own metal, and a steel cathode that the metal plates onto
      rect(pic, anode, 122, 20, 142, 2, metal, {stroke: "#1e293b", "stroke-width": 1.5, class: "zsa-sp-plated"});
      rect(pic, anode, 122, 20, 142, 2, paint("shine"), detail);
      rect(pic, cathode, 122, 20, 142, 2, paint("bar"), {stroke: "#1e293b", "stroke-width": 1.5});
      if (last) deposit(pic, cathode, 3 + 9 * Math.sqrt(last.cells[id].mass / 8.05), metal);
      path(pic, `M${anode - 3} 171H${anode + 23}V264H${anode - 3}Z`, paint(id), {opacity: .22, ...detail});
      clip(pic, anode + 10, id === "cu" ? "#d23b32" : "#e0a526");
      clip(pic, cathode + 10, id === "cu" ? "#e0a526" : "#2f6fc4");
      // The glass, with its lip, its marks and a line of light
      path(pic, `M${x0 - 5} 140Q${x0 + 2} 141 ${x0 + 2} 150V284Q${x0 + 2} 300 ${x0 + 18} 300H${x0 + 222}Q${x0 + 238} 300 ${x0 + 238} 284V150Q${x0 + 238} 141 ${x0 + 245} 140`, "none", {stroke: "#e4f1f8", "stroke-width": 4, "stroke-linecap": "round"});
      line(pic, `M${x0 + 11} 158V276`, "#ffffff", 5, {opacity: .55, ...detail});
      line(pic, `M${x0 + 226} 196H${x0 + 234}M${x0 + 220} 220H${x0 + 234}M${x0 + 226} 244H${x0 + 234}M${x0 + 220} 268H${x0 + 234}`, "#ffffff", 2, detail);
      svgText({x: x0 + 120, y: 226, "text-anchor": "middle", class: "zsa-sp-svglabel zsa-sp-dark", "aria-hidden": "true"}, pic, ion);
      svg("text", {x: anode + 10, y: 287, "text-anchor": "middle", class: "zsa-sp-svgsmall zsa-sp-dark", "aria-hidden": "true"}, pic, t("anode"));
      svg("text", {x: cathode + 10, y: 287, "text-anchor": "middle", class: "zsa-sp-svgsmall zsa-sp-dark", "aria-hidden": "true"}, pic, t("cathode"));
      svg("text", {x: x0 + 120, y: 323, "text-anchor": "middle", class: "zsa-sp-svglabel zsa-sp-light", "aria-hidden": "true"}, pic, t(name));
      svg("text", {x: x0 + 120, y: 344, "text-anchor": "middle", class: "zsa-sp-svgsmall zsa-sp-gain", "aria-hidden": "true"}, pic,
        last ? t("Cathode gained {mass}", {mass: massOf(last, id)}) : t("Not run yet"));
    });
  }
  function drawReadouts(parent) {
    const box = el("div", {class: "zsa-sp-readouts"}, parent);
    el("p", {class: "zsa-sp-readout", id: "zsa-sp-setread"}, box, t("Setting: {setting}.", {setting: settingText(setting.current, setting.time)}));
    if (!last) { el("p", {class: "zsa-sp-readout", id: "zsa-sp-result"}, box, t("The cells have not run yet.")); return; }
    el("p", {class: "zsa-sp-readout", id: "zsa-sp-result"}, box, t("Last run, {setting}: {q} through each cell. Copper cathode (cell 1) gained {cu}. Silver cathode (cell 2) gained {ag}.",
      {setting: settingText(last.current, last.time), q: chargeOf(last), cu: massOf(last, "cu"), ag: massOf(last, "ag")}));
  }
  function toggleGroup(parent, id, legend, options, value, onPick) {
    const g = el("div", {class: "zsa-sp-group", role: "group", "aria-labelledby": "zsa-sp-" + id + "-label"}, parent);
    el("p", {class: "zsa-sp-legend", id: "zsa-sp-" + id + "-label"}, g, legend);
    const row = el("div", {class: "zsa-sp-toggle"}, g);
    options.forEach(([v, label]) => button(label, null, {class: "zsa-btn zsa-sp-togglebtn", "aria-pressed": v === value ? "true" : "false", "data-zsa-key": id + ":" + v}, row, () => onPick(v)));
  }
  function controls(parent) {
    const box = el("div", {class: "zsa-sp-controls"}, parent);
    toggleGroup(box, "current", t("Current (A)"), model.CURRENTS.map(c => [c.text, c.text + " A"]), setting.current, v => change("current", v));
    toggleGroup(box, "time", t("Time (min)"), model.TIMES.map(c => [c.text, c.text + " min"]), setting.time, v => change("time", v));
    const row = el("div", {class: "zsa-sp-row"}, box);
    button(t("Run both cells"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "run", "aria-describedby": runNote ? "zsa-sp-runnote" : null}, row, runCells);
    if (runNote) el("p", {class: "zsa-sp-note", id: "zsa-sp-runnote"}, box, t(runNote));
  }
  function change(kind, value) {
    setting[kind] = value; runNote = null;
    render(); showCells();
    announce(t("Setting: {setting}.", {setting: settingText(setting.current, setting.time)}));
  }
  function runCells() {
    if (!last && (!pred.charge || !pred.mass)) {
      runNote = w("Make both predictions first. They are in part 1.");
      render(); showCells();
      announce(t(runNote));
      return;
    }
    runNote = null; saveNote = null;
    last = model.run(setting.current, setting.time);
    if (!shown) shown = 1;
    render(); showCells();
    announce(t("Run done, {setting}. {q} passed through each cell. The copper cathode gained {cu} and the silver cathode gained {ag}.",
      {setting: settingText(last.current, last.time), q: chargeOf(last), cu: massOf(last, "cu"), ag: massOf(last, "ag")}));
  }
  function drawBench() {
    const bench = $("bench");
    bench.replaceChildren();
    el("h2", {class: "zsa-sp-benchtitle"}, bench, t("Lab bench"));
    const box = el("div", {class: "zsa-sp-scenebox"}, bench);
    drawScene(box);
    drawReadouts(box);
    controls(box);
  }

  // ---- The task: four parts, each shown when the one before it is ready ----
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-sp-choices"}, parent);
    el("legend", {}, fs, o.legend);
    o.choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-sp-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-sp-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.value === value;
      if (o.locked) input.disabled = true;
      input.addEventListener("change", () => o.onPick(value));
      el("span", {}, lab, t(label));
    });
    return fs;
  }
  // A question with a Check button. judge(value) gives {ok, note}; the note is English, translated when drawn.
  function question(parent, o) {
    const a = o.answer, locked = ok(a);
    choiceSet(parent, {id: o.id, legend: o.legend, choices: o.choices, value: a.value, locked, onPick: v => { a.value = v; }});
    const row = el("div", {class: "zsa-sp-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      a.result = a.value ? o.judge(a.value) : {ok: false, note: w("Pick one answer.")};
      render(a.result.ok ? null : "check-" + o.id);
      announce(t(a.result.note, o.values || {}));
      if (a.result.ok && !focusKey(o.after)) focusKey("fb-" + o.id);
    });
    if (a.result) {
      const fb = feedback(parent, a.result.ok, t(a.result.note, o.values || {}), "zsa-sp-fb-" + o.id);
      fb.setAttribute("tabindex", "-1"); fb.setAttribute("data-zsa-key", "fb-" + o.id);
    }
  }
  function section(parent, n, title) {
    const box = el("section", {class: "zsa-sp-part", "aria-labelledby": "zsa-sp-part" + n + "-title"}, parent);
    el("p", {class: "zsa-sp-eyebrow"}, box, t("Part {n} of 4", {n}));
    el("h2", {id: "zsa-sp-part" + n + "-title", tabindex: "-1", "data-zsa-key": "part" + n}, box, t(title));
    return box;
  }

  // Part 1: predict
  function partPredict(task) {
    const box = section(task, 1, w("Predict"));
    el("p", {}, box, t("The two cells are joined in series to one power supply. Before you run them, make two predictions."));
    const locked = !!last;
    choiceSet(box, {id: "pcharge", legend: t("Prediction 1: How does the charge through the copper cell compare with the charge through the silver cell?"),
      choices: CHARGE_CHOICES, value: pred.charge, locked, onPick: v => { pred.charge = v; if (runNote) { runNote = null; drawBench(); } }});
    choiceSet(box, {id: "pmass", legend: t("Prediction 2: Which cathode gains more mass?"),
      choices: MASS_CHOICES, value: pred.mass, locked, onPick: v => { pred.mass = v; if (runNote) { runNote = null; drawBench(); } }});
    el("p", {class: "zsa-sp-small"}, box, locked ? t("Your predictions are locked in. You can check them, and revise them, in part 2.")
      : t("Then choose a current and a time on the lab bench and run both cells."));
  }

  // Part 2: the step-by-step comparison, then the predictions checked
  function compareTable(parent) {
    const wrap = el("div", {class: "zsa-sp-tablewrap", tabindex: "0", role: "region", "aria-labelledby": "zsa-sp-compare-caption"}, parent);
    const table = el("table", {class: "zsa-sp-table", id: "zsa-sp-compare"}, wrap);
    el("caption", {id: "zsa-sp-compare-caption"}, table, t("Step-by-step comparison, {setting}", {setting: settingText(last.current, last.time)}));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Step"), t("Cell 1: copper"), t("Cell 2: silver"), t("Same or different?")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    const rows = model.rows(last), first = model.firstDifference(last);
    rows.slice(0, shown).forEach((row, i) => {
      const tr = el("tr", {class: i === first ? "zsa-sp-firstdiff" : (row.same ? "" : "zsa-sp-diff"), "data-row": row.id}, body);
      el("th", {scope: "row"}, tr, t(ROW_NAMES[row.id]));
      el("td", {class: "zsa-sp-num"}, tr, row.cu);
      el("td", {class: "zsa-sp-num"}, tr, row.ag);
      const verdict = el("td", {class: "zsa-sp-verdict"}, tr);
      if (i === first) { el("span", {class: "zsa-sp-flag", "aria-hidden": "true"}, verdict, "▶ "); el("strong", {}, verdict, t("Different: the first row that differs")); }
      else el("span", {}, verdict, row.same ? t("Same") : t("Different"));
    });
  }
  const HALF_NAMES = {cu: w("Cell 1 (copper):"), ag: w("Cell 2 (silver):")};
  function halfReactions(parent) {
    const box = el("div", {class: "zsa-sp-half", id: "zsa-sp-half"}, parent);
    el("h3", {}, box, t("Reduction half-reactions at the cathodes"));
    const list = el("ul", {}, box);
    model.ORDER.forEach(id => {
      const li = el("li", {}, list);
      el("span", {class: "zsa-sp-halfname"}, li, t(HALF_NAMES[id]) + " ");
      el("span", {class: "zsa-sp-equation"}, li, model.METALS[id].half);
    });
  }
  const PRED_NOTES = {
    charge: {right: w("You predicted the same charge. Right: the charge row shows {q} in both cells, because the cells are in series."),
      wrong: w("You predicted more charge through one cell. The charge row shows {q} in both cells. In series there is one path, so every electron passes through both cells.")},
    mass: {right: w("You predicted the silver cathode gains more. Right: it gained {ag}, against {cu} of copper."),
      cu: w("You predicted the copper cathode gains more. The silver cathode gained {ag} and the copper cathode gained {cu}."),
      same: w("You predicted the same mass. The same charge does not give the same mass: the silver cathode gained {ag} and the copper cathode gained {cu}.")}
  };
  function predictionCheck(box) {
    const results = el("div", {class: "zsa-sp-done"}, box);
    el("h3", {id: "zsa-sp-results", tabindex: "-1", "data-zsa-key": "results"}, results, t("Check your predictions"));
    const values = {q: chargeOf(last), cu: massOf(last, "cu"), ag: massOf(last, "ag")};
    const chargeRight = model.judge("charge", pred.charge), massRight = model.judge("mass", pred.mass);
    feedback(results, chargeRight, t(chargeRight ? PRED_NOTES.charge.right : PRED_NOTES.charge.wrong, values), "zsa-sp-pfb-charge");
    if (!chargeRight) question(results, {id: "rcharge", answer: revise.charge, values, legend: t("Revise prediction 1: How does the charge through the two cells compare?"),
      choices: CHARGE_CHOICES, judge: v => model.judge("charge", v) ? {ok: true, note: w("Right. The cells are in series, so the same charge, {q}, passes through both.")}
        : {ok: false, note: w("Look at the charge row of the table again.")}});
    feedback(results, massRight, t(massRight ? PRED_NOTES.mass.right : PRED_NOTES.mass[pred.mass], values), "zsa-sp-pfb-mass");
    if (!massRight) question(results, {id: "rmass", answer: revise.mass, values, legend: t("Revise prediction 2: Which cathode gains more mass?"),
      choices: MASS_CHOICES, judge: v => model.judge("mass", v) ? {ok: true, note: w("Right. The silver cathode gained {ag}, the copper cathode {cu}.")}
        : {ok: false, note: w("Look at the last row of the table again.")}});
  }
  function partCompare(task) {
    const box = section(task, 2, w("Compare the cells"));
    el("p", {}, box, t("Work through the run one step at a time. Each row uses the row above it."));
    if (shown > model.ROWS.indexOf("perIon")) halfReactions(box);
    compareTable(box);
    const latest = model.ROWS[shown - 1];
    el("p", {class: "zsa-sp-stepnote", id: "zsa-sp-stepnote"}, box, t("Step {n} of {total}:", {n: shown, total: ROWCOUNT}) + " " + t(ROW_NOTES[latest], {F: F_TEXT}));
    if (!walked()) {
      const row = el("div", {class: "zsa-sp-row"}, box);
      button(t("Show the next step"), "next", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "step"}, row, () => showSteps(shown + 1));
      button(t("Show all steps"), "all", {"data-zsa-key": "all"}, row, () => showSteps(ROWCOUNT));
      return;
    }
    predictionCheck(box);
  }
  function showSteps(n) {
    shown = Math.min(ROWCOUNT, n);
    const row = model.rows(last)[shown - 1];
    render(walked() ? null : "step");
    if (walked()) focusKey("results");
    announce(t("Step {n} of {total}:", {n: shown, total: ROWCOUNT}) + " " + t(ROW_NAMES[row.id]) + ". " + t("Cell 1: copper") + ": " + row.cu + ". " +
      t("Cell 2: silver") + ": " + row.ag + ". " + t(ROW_NOTES[row.id], {F: F_TEXT}));
  }

  // Part 3: two saved runs with the same charge
  function pair() {
    for (let i = 0; i < saved.length; i++) {
      for (let j = i + 1; j < saved.length; j++) if (model.sameCharge(saved[i], saved[j]) && !model.sameSetting(saved[i], saved[j])) return [i, j];
    }
    return null;
  }
  // True when no other setting on the power supply passes the same charge as run r.
  const alone = r => !model.pairs().some(([a, b]) => model.sameSetting(a, r) || model.sameSetting(b, r));
  function savedTable(parent) {
    const wrap = el("div", {class: "zsa-sp-tablewrap", tabindex: "0", role: "region", "aria-labelledby": "zsa-sp-saved-caption"}, parent);
    const table = el("table", {class: "zsa-sp-table", id: "zsa-sp-saved"}, wrap);
    el("caption", {id: "zsa-sp-saved-caption"}, table, t("Saved runs"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Run"), t("Current, I"), t("Time, t"), t("Charge, q"), t("Copper deposited"), t("Silver deposited")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!saved.length) { el("td", {colspan: 6}, el("tr", {}, body), t("No saved runs yet.")); return; }
    const match = pair();
    saved.forEach((r, i) => {
      const tr = el("tr", {class: match && match.includes(i) ? "zsa-sp-match" : null}, body);
      const th = el("th", {scope: "row"}, tr, String(i + 1));
      if (match && match.includes(i)) { el("span", {class: "zsa-sp-flag", "aria-hidden": "true"}, th, " ●"); el("span", {class: "zsa-sr-only"}, th, " " + t("(same charge)")); }
      [r.current + " A", r.time + " min", chargeOf(r), massOf(r, "cu"), massOf(r, "ag")].forEach(v => el("td", {class: "zsa-sp-num"}, tr, v));
    });
  }
  function saveRun() {
    if (saved.some(r => model.sameSetting(r, last))) saveNote = w("This setting is already saved. Pick another current and time, run the cells, then save.");
    else if (saved.length >= MAX_SAVED) saveNote = w("You have 6 saved runs. Clear them to save more.");
    else { saved.push(last); saveNote = null; }
    render("save");
    announce(saveNote ? t(saveNote) : t("Saved run {n}: {setting}, {q}.", {n: saved.length, setting: settingText(last.current, last.time), q: chargeOf(last)}));
  }
  function partSameCharge(task) {
    const box = section(task, 3, w("Same charge, another way"));
    el("p", {}, box, t("Save this run. Then pick a different current and time that passes the same charge, run the cells, and save that run too."));
    const row = el("div", {class: "zsa-sp-row"}, box);
    button(t("Save this run"), "save", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "save", "aria-describedby": saveNote ? "zsa-sp-savenote" : null}, row, saveRun);
    if (saved.length) button(t("Clear saved runs"), "clear", {"data-zsa-key": "clear"}, row, () => {
      saved.length = 0; saveNote = null; answers.compare = blank();
      render("save");
      announce(t("Saved runs cleared."));
    });
    if (saveNote) el("p", {class: "zsa-sp-note", id: "zsa-sp-savenote"}, box, t(saveNote));
    savedTable(box);
    const match = pair();
    if (!match) {
      // 0.500 A for 15.0 min and 2.00 A for 60.0 min have no partner: no other setting passes the same charge.
      if (saved.length && saved.every(alone)) {
        const r = saved[saved.length - 1];
        el("p", {class: "zsa-sp-hint", id: "zsa-sp-alone"}, box, t("No other current and time passes {q}, the charge of {setting}. Clear the saved runs and start again from another setting, such as 1.00 A for 30.0 min.",
          {q: chargeOf(r), setting: settingText(r.current, r.time)}));
      } else if (saved.length) el("p", {class: "zsa-sp-hint"}, box, t("Hint: double the current and halve the time, or halve the current and double the time."));
      return;
    }
    const [a, b] = match.map(i => saved[i]);
    const values = {a: match[0] + 1, b: match[1] + 1, q: chargeOf(a), one: settingText(a.current, a.time), two: settingText(b.current, b.time)};
    el("p", {}, box, t("Runs {a} and {b} both passed {q}: {one}, and {two}.", values));
    question(box, {id: "compare", answer: answers.compare, values, after: "part4",
      legend: t("How do the masses in runs {a} and {b} compare?", values),
      choices: [["current", w("The run with the larger current deposits more of each metal.")], ["same", w("Each metal gains the same mass in both runs.")],
        ["time", w("The run with the longer time deposits more of each metal.")]],
      judge: v => v === "same" ? {ok: true, note: w("Right. The mass depends only on the charge, q = I × t. A larger current for a shorter time can pass the same charge, {q}.")}
        : v === "current" ? {ok: false, note: w("Look at the saved runs table: the masses match. The larger current ran for a shorter time.")}
          : {ok: false, note: w("Look at the saved runs table: the masses match. The longer run had a smaller current.")}});
  }

  // Part 4: explain, then Copy my data
  const EXPLAIN = [
    {id: "series", legend: w("Why does the same charge pass through both cells?"),
      choices: [["ions", w("Both cells hold the same metal ions.")], ["series", w("The cells are in series, so the electrons follow one path through both.")],
        ["supply", w("Each cell has its own power supply set to the same current.")]],
      notes: {series: w("Right. In a series circuit, every electron that leaves the power supply passes through both cells."),
        ions: w("The ions are different: Cu²⁺ in cell 1 and Ag⁺ in cell 2. Look at the circuit: the current has only one path."),
        supply: w("Look at the circuit: one power supply drives both cells, one after the other.")}},
    {id: "moles", legend: w("Both cathodes receive the same moles of electrons. Why are more moles of silver deposited than copper?"),
      choices: [["molar", w("Silver has a larger molar mass.")], ["charge", w("More charge passes through the silver cell.")],
        ["moles", w("Each Ag⁺ ion takes 1 electron, but each Cu²⁺ ion takes 2.")]],
      notes: {moles: w("Right. The same moles of electrons reduce twice as many Ag⁺ ions as Cu²⁺ ions."),
        molar: w("Molar mass turns moles into grams. It does not change the moles. Look at the row Electrons per metal ion."),
        charge: w("Both cells pass the same charge. Look at the charge row.")}},
    {id: "factor", legend: w("The silver cathode gains about 3.39 times the mass of the copper cathode. What explains the whole factor?"),
      choices: [["perion", w("Only the electrons per ion: Ag⁺ takes 1 electron and Cu²⁺ takes 2.")],
        ["factor", w("Both: twice as many moles of silver, and each mole of silver is heavier (2 × 107.87 ÷ 63.55 = 3.39).")],
        ["molar", w("Only the molar masses: 107.87 g/mol against 63.55 g/mol.")]],
      notes: {factor: w("Right. Divide each molar mass by the electrons per ion: 107.87 ÷ 1 against 63.55 ÷ 2. That is the mass deposited per mole of electrons."),
        perion: w("That gives twice the moles of silver, a factor of 2. The heavier silver atoms add the rest."),
        molar: w("The molar masses give a factor of about 1.70. The electrons per ion double the moles of silver as well.")}}
  ];
  function partExplain(task) {
    const box = section(task, 4, w("Explain"));
    el("p", {}, box, t("Use your table and your saved runs to answer."));
    EXPLAIN.forEach((q, i) => {
      if (i > 0 && !ok(answers[EXPLAIN[i - 1].id])) return;
      question(box, {id: q.id, answer: answers[q.id], legend: t(q.legend), choices: q.choices, after: i < EXPLAIN.length - 1 ? EXPLAIN[i + 1].id + ":" + EXPLAIN[i + 1].choices[0][0] : "fb-" + q.id,
        judge: v => ({ok: v === q.id, note: q.notes[v]})});
    });
    if (EXPLAIN.every(q => ok(answers[q.id]))) {
      const done = el("div", {class: "zsa-sp-done"}, box);
      el("p", {}, done, t("Cells in series pass the same charge. The mass each cathode gains depends on the electrons per metal ion and on the metal's molar mass."));
    }
    kit.dataPanel(box, {prefix: "zsa-sp", t, rows: dataRows(), button});
  }
  function dataRows() {
    const B = kit.BLANK;
    const rows = [[t("Activity"), t("Series Plating Lab")],
      [t("Prediction 1 (charge)"), labelOf(CHARGE_CHOICES, pred.charge)], [t("Prediction 2 (mass)"), labelOf(MASS_CHOICES, pred.mass)],
      [t("Last run"), last ? settingText(last.current, last.time) : B],
      [t("Charge through each cell"), last ? chargeOf(last) : B],
      [t("Moles of electrons"), last ? model.cellText(last, "cu", "electrons") : B],
      [t("Copper deposited"), last ? model.cellText(last, "cu", "metal") + ", " + massOf(last, "cu") : B],
      [t("Silver deposited"), last ? model.cellText(last, "ag", "metal") + ", " + massOf(last, "ag") : B]];
    saved.forEach((r, i) => rows.push([t("Saved run {n}", {n: i + 1}), settingText(r.current, r.time) + ": " + chargeOf(r) + ", " + massOf(r, "cu") + ", " + massOf(r, "ag")]));
    const match = pair();
    rows.push([t("Same charge, different settings"), match && ok(answers.compare) ? t("Runs {a} and {b}: the same masses", {a: match[0] + 1, b: match[1] + 1}) : B]);
    return rows;
  }

  function drawTask() {
    const task = $("task");
    task.replaceChildren();
    partPredict(task);
    if (!last) return;
    partCompare(task);
    if (!walked()) return;
    partSameCharge(task);
    partExplain(task);
  }

  // Bring the drawing back with the settings, including after a touch
  // redraw when the focused button may already be within the viewport.
  const phone = matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
  function showCells() {
    if (!phone.matches) return;
    const box = $("bench").querySelector(".zsa-sp-scenebox");
    if (box.getBoundingClientRect().height + 12 <= innerHeight) {
      box.scrollIntoView({block: "nearest", behavior: "instant"});
    }
  }
  $("bench").addEventListener("focusin", e => {
    if (e.target.matches(":focus-visible")) showCells();
  });
  matchMedia("(orientation: landscape)").addEventListener("change", () => {
    if (document.activeElement.closest(".zsa-sp-controls")) showCells();
  });

  // ---- Whole page ----
  // A redraw keeps focus on the same control (by its data-zsa-key), or on the one named.
  function render(key) {
    const active = document.activeElement;
    const inside = !!(active && root.contains(active));
    const keep = key || (inside ? active.getAttribute("data-zsa-key") : null);
    drawBench();
    drawTask();
    if (keep && (inside || key)) focusKey(keep);
  }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-sp-back"]);
  };
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does. Near the screen edge the page scrolls.
  (function () {
    var PAIRS = [{"from": ".zsa-sp-row .zsa-btn, .zsa-sp-toggle .zsa-btn", "to": ".zsa-sp-scene"}];
    if (!document.addEventListener) return;
    var drag = null, edgeY = 0, edgeRaf = 0;
    function lang() { return /^es/i.test(document.documentElement.lang || ""); }
    function tip(el) { el.setAttribute("data-zsa-sp-dd-hint", lang() ? "Arrastra el botón al equipo" : "Drag the button onto the equipment"); }
    function edgeStep() { edgeRaf = 0; if (!edgeY) return; window.scrollBy(0, edgeY); edgeRaf = requestAnimationFrame(edgeStep); }
    function edge(y) { if (y === null) { edgeY = 0; return; } edgeY = y < 80 ? -18 : (y > window.innerHeight - 80 ? 18 : 0); if (edgeY && !edgeRaf) edgeRaf = requestAnimationFrame(edgeStep); }
    function inside(el, e) { var r = el.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }
    function end() {
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); window.removeEventListener("blur", up);
      edge(null);
      if (drag) { if (drag.ghost) drag.ghost.remove(); drag.zone.classList.remove("zsa-sp-dd-drop", "zsa-sp-dd-hot"); }
      var d = drag; drag = null; return d;
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.ghost) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        var g = document.createElement("div"); g.className = "zsa-sp-dd-ghost"; g.textContent = drag.b.textContent.trim(); document.body.appendChild(g);
        drag.ghost = g; drag.zone.classList.add("zsa-sp-dd-drop");
      }
      drag.ghost.style.setProperty("--gx", e.clientX + "px"); drag.ghost.style.setProperty("--gy", e.clientY + "px");
      drag.zone.classList.toggle("zsa-sp-dd-hot", inside(drag.zone, e)); edge(e.clientY);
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
