(function () {
  "use strict";
  // Water Potential and Transpiration Lab: the page. Four benches, each an animated scene:
  //   Dialysis bags: four bags of tubing in four beakers, each on a balance. Soaking runs a 30-minute clock while water
  //   crosses the tubing and the bags swell or shrink. A close-up shows the particles on each side of the tubing.
  //   Onion cells: a microscope view of 50 red onion cells on a slide of NaCl. Counting sweeps the field column by column
  //   and marks every plasmolyzed cell.
  //   Potometer: a leafy shoot sealed to a 1.0 mL pipette. Running a condition (room air, a fan, a lamp, a plastic bag,
  //   petroleum jelly on the lower or upper leaf surfaces) moves the bubble for 30 minutes while vapor leaves the leaves.
  //   Leaf peel: a microscope view of a nail polish peel of the lower or upper surface. Counting sweeps the field and
  //   rings every stoma.
  // Five parts:
  //   Part 1, Bags: ΨS = −iCRT for sucrose and NaCl, and water moving toward the lower Ψ, even against molarity.
  //   Part 2, Cells: incipient plasmolysis gives the cells' ΨS, and turgor pressure ΨP = −ΨS in distilled water.
  //   Part 3, Transpiration: rate per leaf area, and what wind, light, humid air and blocked stomata do to it.
  //   Part 4, Stomata: stomatal density on each surface.
  //   Part 5, Explain it: a claim, evidence and reasoning builder (word banks) on the fan.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same bags, cells, shoot and leaf.
  // The animation only shows what the numbers say: every value is also in the readouts and the tables, and with
  // reduced motion a soak, a count or a run ends at once. Colors are never the only cue: solutions, cells and lines
  // are labeled in words, shapes and dash patterns.
  const root = document.querySelector('[data-zsa-activity="water-potential-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-wp:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-wp:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-wp-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/college-biology/unit-2-cells/2-7-tonicity-and-osmoregulation/";
  const ACTIVITY = "https://activities.zornscience.org/water-potential-lab/";
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const f0 = model.f0, f1 = model.f1, f2 = model.f2, f3 = model.f3;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-wp-runbar", "zsa-wp-track", "zsa-wp-bench", "zsa-wp-task", "zsa-wp-live", "zsa-wp-check"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  // Water potential is written Ψ, ΨP and ΨS (plain characters, no subscript markup), so every string goes in as it is.
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value); });
    if (text !== undefined && text !== null) node.textContent = String(text);
    if (parent) parent.append(node);
    return node;
  }
  function svg(tag, attrs, parent, text) {
    const node = document.createElementNS(SVG, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined) node.setAttribute(key, String(value)); });
    if (text !== undefined && text !== null) node.textContent = String(text);
    if (parent) parent.append(node);
    return node;
  }
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    arrow: "M5 12h13M13 6l6 6-6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    count: "M4 6h16M4 12h16M4 18h10",
    play: "M7 5l12 7-12 7Z",
    drop: "M12 3C9 8 6 11 6 14.5a6 6 0 0 0 12 0C18 11 15 8 12 3Z",
    slow: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-wp-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = String(text); }); }
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch.
  const say = note => note ? t(note[0], note[1] || {}) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-wp-feedback zsa-wp-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-wp-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }

  // Solutions: distilled water, sucrose and NaCl. Each has a color, and every label names it in words too.
  const FILL = {water: "#dbeafe", sucrose: "#fde68a", nacl: "#ddd6fe"};
  const DEEP = {water: "#93c5fd", sucrose: "#f59e0b", nacl: "#8b5cf6"};
  function solText(side) {
    if (side.solute === "water") return t("distilled water");
    return side.solute === "nacl" ? t("{c} M NaCl", {c: f2(side.c)}) : t("{c} M sucrose", {c: f2(side.c)});
  }
  const CONDITION_NAMES = {room: w("Room air"), fan: w("Fan"), lamp: w("Lamp"), humid: w("Plastic bag"),
    jellyLow: w("Jelly on lower surfaces"), jellyUp: w("Jelly on upper surfaces")};
  const SURFACE_NAMES = {lower: w("Lower surface"), upper: w("Upper surface")};
  const BAG_NAMES = {A: w("Bag A"), B: w("Bag B"), C: w("Bag C"), D: w("Bag D")};

  // ---- State ----
  // soaked: the bags have soaked; soaking: the soak going on; bagName: the bag in the close-up.
  // slide: the slide on the stage (index into model.SLIDES); countedSlides: slides counted; cellTally: the count going on.
  // condition: the potometer's condition; ran: conditions run; going: the run going on.
  // surface: the peel on the stage; countedPeels: peels counted; peelTally: the count going on.
  // checks: every multiple-choice answer; cer: part 5's word banks; slow: slow motion.
  let seed, run, part = 1, confirmNew = false, slow = false;
  let soaked, soaking, bagName = "A", slide = 0, countedSlides, cellTally, condition = "room", ran, going;
  let surface = "lower", countedPeels, peelTally, checks, cer, note, cellCache;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    soaked = false; soaking = null; countedSlides = {}; cellTally = null; ran = {}; going = null; countedPeels = {}; peelTally = null;
    checks = {outA: blankAnswer(), inD: blankAnswer(), dirD: blankAnswer(), eqC: blankAnswer(),
      c50: blankAnswer(), psiCell: blankAnswer(), turgor: blankAnswer(),
      rate: blankAnswer(), most: blankAnswer(), humid: blankAnswer(), jelly: blankAnswer(),
      dens: blankAnswer(), densUp: blankAnswer(), why: blankAnswer()};
    cer = {picks: {}, result: null};
    note = null; bagName = "A"; slide = 0; condition = "room"; surface = "lower";
  }
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    cellCache = model.cells(run);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const ok = a => !!(a && a.result && a.result.ok);
  const PART_KEYS = {1: ["outA", "inD", "dirD", "eqC"], 2: ["c50", "psiCell", "turgor"], 3: ["rate", "most", "humid", "jelly"], 4: ["dens", "densUp", "why"]};
  const partDone = n => n === 5 ? !!(cer.result && cer.result.all) : PART_KEYS[n].every(k => ok(checks[k]));
  const K = () => model.kelvin(run.temp);

  // ---- Run bar ----
  function busy() { return !!(soaking || cellTally || going || peelTally); }
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-wp-barinfo"}, bar);
    el("p", {class: "zsa-wp-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-wp-barmeta"}, info, t("Every run has its own bags, onion, shoot and leaf. Room temperature: {T} °C.", {T: run.temp}));
    const side = el("div", {class: "zsa-wp-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-wp-confirm", id: "zsa-wp-confirm"}, side, t("A new run gives new bags, cells, shoot and leaf, and clears your results and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-wp-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Slow motion"), "slow", {class: "zsa-btn zsa-wp-slow", "aria-pressed": slow ? "true" : "false", "data-zsa-key": "slow"}, side, () => {
        slow = !slow; drawBar(); focusKey("slow");
        announce(slow ? t("Slow motion is on: soaks, counts and runs play at one fifth of their speed.") : t("Slow motion is off."));
      });
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const work = soaked || Object.keys(countedSlides).length || Object.keys(ran).length || Object.keys(countedPeels).length ||
          Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length;
        if (!work) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The bags, cells, shoot and leaf are new, and your results and answers are cleared."));
    $("task-title").focus();
  }
  const pace = () => slow ? 0.2 : 1;

  // ---- Progress track: five parts, each a button ----
  const PARTS = {1: w("Bags"), 2: w("Cells"), 3: w("Transpiration"), 4: w("Stomata"), 5: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4, 5].forEach(n => {
      const li = el("li", {class: "zsa-wp-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-wp-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-wp-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-wp-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    note = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 5", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Animation ----
  // One loop moves whatever the scene on the page has. The scene keeps its moving parts in `anim`; drawing a new scene
  // replaces them. A scene with nothing left to move sleeps.
  let anim = null, frame = 0, last = 0;
  function loop(now) {
    frame = 0;
    if (!anim || !anim.node.isConnected) { anim = null; return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    const more = anim.step(dt);
    if (frame || more === false) return;
    frame = requestAnimationFrame(loop);
  }
  function startLoop() { if (!frame && anim && !reduced()) { last = 0; frame = requestAnimationFrame(loop); } }
  function gradient(defs, id, stops, x2, y2) {
    const g = svg("linearGradient", {id, x1: 0, y1: 0, x2: x2 || 0, y2: y2 === undefined ? 1 : y2}, defs);
    stops.forEach(([o, c, a]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": a === undefined ? 1 : a}, g));
  }
  const label = (pic, x, y, text, attrs) => svg("text", Object.assign({x, y, class: "zsa-wp-svgtiny", fill: "#1f2937", "aria-hidden": "true"}, attrs || {}), pic, text);
  // A caption wrapped to lines of at most `max` characters (the scene's words grow on a phone, so keep lines short).
  function caption(pic, x, y, text, attrs, max) {
    const words = String(text).split(" "), rows = [];
    words.forEach(word => {
      const lastRow = rows.length - 1;
      if (lastRow >= 0 && (rows[lastRow] + " " + word).length <= (max || 24)) rows[lastRow] += " " + word; else rows.push(word);
    });
    const node = label(pic, x, y, "", Object.assign({"text-anchor": "middle"}, attrs || {}));
    rows.forEach((row, i) => svg("tspan", {x, dy: i ? "1.2em" : "0"}, node, row));
    return node;
  }
  function hashText(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const rng = tag => model.random((seed ^ hashText(tag)) >>> 0);
  // A dark display with a label above a big number.
  function lcd(pic, x, y, wd, title, value) {
    svg("rect", {x, y, width: wd, height: 62, rx: 10, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 1.5}, pic);
    svg("text", {x: x + 12, y: y + 22, class: "zsa-wp-svgtiny", fill: "#334155", "aria-hidden": "true"}, pic, title);
    return svg("text", {x: x + wd - 12, y: y + 52, "text-anchor": "end", class: "zsa-wp-lcd", fill: "#0f172a", "aria-hidden": "true"}, pic, value);
  }

  // ---- Bench 1: dialysis bags ----
  // Drawn 760 by 470. Four beakers on balances on the left, each with a bag hanging from a glass rod, and a close-up of
  // one bag's tubing on the right. The soak runs a 30-minute clock in 4 s; the bags swell or shrink (the change in width
  // is exaggerated 4 times so it shows) and water dots cross the tubing.
  const bagNow = name => model.bag(run, name);
  function bagsTitle() {
    const parts = [t("Four bags of dialysis tubing in four beakers, each on a balance.")];
    model.BAGS.forEach(n => {
      const b = bagNow(n);
      parts.push(t("{bag}: {inside} inside, {outside} in the beaker, {mass} g.", {bag: t(BAG_NAMES[n]), inside: solText(b.inside), outside: solText(b.outside), mass: soaked ? b.m1.toFixed(2) : b.m0.toFixed(2)}));
    });
    parts.push(soaked ? t("After 30 minutes.") : t("Before soaking."));
    return parts.join(" ");
  }
  // The close-up's key, in words under the scene, with each particle's shape.
  function particleKey(parent) {
    const list = el("ul", {class: "zsa-wp-pkey"}, parent);
    [["water", w("Water")], ["sucrose", w("Sucrose")], ["na", "Na⁺"], ["cl", "Cl⁻"]].forEach(([kind, text]) => {
      const li = el("li", {}, list);
      const pic = svg("svg", {viewBox: "-8 -8 16 16", width: 18, height: 18, "aria-hidden": "true", focusable: "false"}, li);
      particle(pic, kind, 0, 0);
      el("span", {}, li, kind === "na" || kind === "cl" ? text : t(text));
    });
  }
  function particle(pic, kind, x, y) {
    if (kind === "water") return svg("circle", {cx: x, cy: y, r: 3.2, fill: "#2563eb", stroke: "#1e3a8a", "stroke-width": 0.6}, pic);
    if (kind === "sucrose") {
      const pts = [0, 1, 2, 3, 4, 5].map(k => { const a = k * Math.PI / 3; return (x + 6 * Math.cos(a)).toFixed(1) + "," + (y + 6 * Math.sin(a)).toFixed(1); }).join(" ");
      return svg("polygon", {points: pts, fill: "#f59e0b", stroke: "#92400e", "stroke-width": 1}, pic);
    }
    const g = svg("g", {}, pic);
    svg("circle", {cx: x, cy: y, r: 5.5, fill: kind === "na" ? "#8b5cf6" : "#10b981", stroke: kind === "na" ? "#4c1d95" : "#064e3b", "stroke-width": 1}, g);
    svg("path", {d: kind === "na" ? `M${x - 3} ${y}h6M${x} ${y - 3}v6` : `M${x - 3} ${y}h6`, stroke: "#ffffff", "stroke-width": 1.6}, g);
    return g;
  }
  // Solute particles for one side of the close-up: 50 particles for each 1 M of particles (i × C).
  function soluteList(side) {
    const n = Math.round(side.i * side.c * 50);
    if (side.solute === "nacl") { const out = []; for (let k = 0; k < n; k++) out.push(k % 2 ? "cl" : "na"); return out; }
    return side.solute === "sucrose" ? new Array(n).fill("sucrose") : [];
  }
  function drawBagsScene(box) {
    const prefix = "zsa-wp-b";
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-wp-scene", role: "img", "aria-labelledby": "zsa-wp-scene-title"}, box);
    svg("title", {id: "zsa-wp-scene-title"}, pic, bagsTitle());
    const defs = svg("defs", {}, pic);
    gradient(defs, prefix + "-wall", [[0, "#f8fafc"], [1, "#e2e8f0"]]);
    gradient(defs, prefix + "-glass", [[0, "#ffffff", 0.7], [0.5, "#e0f2fe", 0.25], [1, "#ffffff", 0.6]], 1, 0);
    gradient(defs, prefix + "-bench", [[0, "#a16207"], [1, "#713f12"]]);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#" + prefix + "-wall)"}, pic);
    svg("rect", {x: 0, y: 392, width: 590, height: 78, fill: "url(#" + prefix + "-bench)"}, pic);
    // The clock
    svg("rect", {x: 210, y: 8, width: 170, height: 40, rx: 10, fill: "#0f172a"}, pic);
    const clock = svg("text", {x: 295, y: 36, "text-anchor": "middle", class: "zsa-wp-lcd", fill: "#5eead4", "aria-hidden": "true"}, pic, (soaked ? 30 : 0) + " min");
    const doing = !!soaking;
    const bags = [], masses = [], shapes = [];
    model.BAGS.forEach((n, i) => {
      const b = bagNow(n), bx = 18 + i * 142, cx = bx + 62;
      label(pic, cx, 72, t(BAG_NAMES[n]), {"text-anchor": "middle", class: "zsa-wp-svgsmall", fill: "#0f172a"});
      // Beaker and its solution
      svg("rect", {x: bx + 4, y: 150, width: 116, height: 178, fill: FILL[b.outside.solute], opacity: 0.9}, pic);
      svg("path", {d: `M${bx} 98V320Q${bx} 332 ${bx + 12} 332H${bx + 112}Q${bx + 124} 332 ${bx + 124} 320V98`, fill: "url(#" + prefix + "-glass)", stroke: "#475569", "stroke-width": 2.5}, pic);
      for (let k = 0; k < 4; k++) svg("path", {d: `M${bx + 6} ${310 - k * 40}h12`, stroke: "#64748b", "stroke-width": 1.2}, pic);
      // Glass rod and string
      svg("rect", {x: bx - 6, y: 92, width: 136, height: 7, rx: 3.5, fill: "#e2e8f0", stroke: "#64748b"}, pic);
      svg("path", {d: `M${cx} 99V170`, stroke: "#78350f", "stroke-width": 2}, pic);
      // The bag: a tube of tubing, tied at the top
      const scale = soaked ? Math.max(0.6, Math.min(1.45, 1 + 4 * b.dm / b.m0)) : 1;
      const shape = svg("rect", {x: cx - 26 * scale, y: 172, width: 52 * scale, height: 132, rx: 22 * scale, fill: FILL[b.inside.solute], stroke: "#57534e", "stroke-width": 2.2, "stroke-dasharray": "1 0"}, pic);
      svg("path", {d: `M${cx - 9} 168h18M${cx - 6} 163l12 10M${cx + 6} 163l-12 10`, stroke: "#78350f", "stroke-width": 2}, pic);
      shapes.push({node: shape, cx, b});
      // Balance and mass
      svg("rect", {x: bx - 2, y: 338, width: 128, height: 46, rx: 8, fill: "#1f2937", stroke: "#0f172a"}, pic);
      svg("rect", {x: bx + 8, y: 345, width: 108, height: 32, rx: 5, fill: "#ecfccb"}, pic);
      masses.push(svg("text", {x: bx + 110, y: 369, "text-anchor": "end", class: "zsa-wp-lcdsmall", fill: "#14532d", "aria-hidden": "true"}, pic, (soaked ? b.m1 : b.m0).toFixed(2) + " g"));
      bags.push(b);
      if (n === bagName) svg("rect", {x: bx - 8, y: 52, width: 140, height: 338, rx: 12, fill: "none", stroke: "#0f766e", "stroke-width": 3, "stroke-dasharray": "8 5"}, pic);
    });
    // The close-up of the selected bag's tubing
    const b = bagNow(bagName), PX = 598, PY = 14, PW = 150, PH = 442;
    svg("rect", {x: PX, y: PY, width: PW, height: PH, rx: 12, fill: "#ffffff", stroke: "#0f766e", "stroke-width": 2}, pic);
    caption(pic, PX + PW / 2, PY + 22, t("Close-up: {bag}", {bag: t(BAG_NAMES[bagName])}), {class: "zsa-wp-svgtiny", fill: "#0f172a"}, 14);
    const top = PY + 66, h = 184, mid = PX + PW / 2;
    svg("rect", {x: PX + 6, y: top, width: PW / 2 - 6, height: h, fill: FILL[b.inside.solute]}, pic);
    svg("rect", {x: mid, y: top, width: PW / 2 - 6, height: h, fill: FILL[b.outside.solute]}, pic);
    svg("path", {d: `M${mid} ${top}V${top + h}`, stroke: "#57534e", "stroke-width": 3, "stroke-dasharray": "6 4"}, pic);
    label(pic, PX + 38, top + h + 18, t("Inside"), {"text-anchor": "middle", fill: "#334155"});
    label(pic, PX + PW - 38, top + h + 18, t("Outside"), {"text-anchor": "middle", fill: "#334155"});
    const place = (list, x0, tag) => {
      const r = rng(tag);
      list.forEach(kind => particle(pic, kind, x0 + 8 + r() * (PW / 2 - 26), top + 10 + r() * (h - 20)));
    };
    place(soluteList(b.inside), PX + 6, "in:" + bagName);
    place(soluteList(b.outside), mid + 2, "out:" + bagName);
    // Water molecules, the same number on each side, some crossing
    const waters = [], wr = rng("water:" + bagName);
    for (let k = 0; k < 26; k++) {
      const side = k % 2, x = side ? mid + 8 + wr() * (PW / 2 - 22) : PX + 12 + wr() * (PW / 2 - 22), y = top + 8 + wr() * (h - 16);
      waters.push({node: particle(pic, "water", x, y), x, y, side});
    }
    // The net arrow, after soaking (or while soaking)
    const dir = Math.abs(b.gradient) < 0.05 ? 0 : b.gradient > 0 ? -1 : 1;    // -1: water moves into the bag (leftward)
    if (soaked || doing) {
      const ay = top + h + 44;
      if (dir === 0) {
        svg("path", {d: `M${mid - 40} ${ay}h80`, stroke: "#334155", "stroke-width": 3, "marker-start": "url(#" + prefix + "-tip)", "marker-end": "url(#" + prefix + "-tip)"}, pic);
        caption(pic, mid, ay + 26, t("No net movement"), {fill: "#0f172a"}, 13);
      } else {
        svg("path", {d: dir < 0 ? `M${mid + 44} ${ay}H${mid - 40}` : `M${mid - 44} ${ay}H${mid + 40}`, stroke: "#1d4ed8", "stroke-width": 4, "marker-end": "url(#" + prefix + "-tip)"}, pic);
        caption(pic, mid, ay + 26, dir < 0 ? t("Water moves in") : t("Water moves out"), {fill: "#0f172a"}, 13);
      }
    } else caption(pic, mid, top + h + 50, t("Soak the bags to see where the water goes."), {fill: "#334155"}, 13);
    const tip = svg("marker", {id: prefix + "-tip", viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto-start-reverse"}, defs);
    svg("path", {d: "M0 0L10 5L0 10Z", fill: "#1d4ed8"}, tip);
    anim = {node: pic, step(dt) {
      if (!doing || soaking.done) return false;
      soaking.el += dt * pace();
      const f = Math.min(1, soaking.el / 4);
      clock.textContent = Math.round(f * 30) + " min";
      shapes.forEach(({node, cx, b: bb}) => {
        const s = 1 + 4 * bb.dm / bb.m0 * f, sc = Math.max(0.6, Math.min(1.45, s));
        node.setAttribute("x", (cx - 26 * sc).toFixed(1)); node.setAttribute("width", (52 * sc).toFixed(1)); node.setAttribute("rx", (22 * sc).toFixed(1));
      });
      masses.forEach((node, i) => { node.textContent = (bags[i].m0 + (bags[i].m1 - bags[i].m0) * f).toFixed(2) + " g"; });
      waters.forEach((wa, k) => {
        // Water crosses both ways; more crosses toward the lower Ψ.
        const phase = (soaking.el * 0.6 + k * 0.137) % 1;
        const crossing = dir === 0 ? (k % 6 === 0) : (k % 3 === 0 && (wa.side === (dir < 0 ? 1 : 0))) || k % 9 === 0;
        if (!crossing) return;
        const from = wa.x, to = wa.side ? mid - 14 - (k % 4) * 8 : mid + 14 + (k % 4) * 8;
        wa.node.setAttribute("cx", (from + (to - from) * phase).toFixed(1));
      });
      if (f >= 1) { finishSoak(); return false; }
      return true;
    }};
    startLoop();
  }
  function startSoak() {
    if (soaking || soaked) return;
    soaking = {el: 0, done: false};
    note = [w("Soaking. Water crosses the tubing for 30 minutes."), {}];
    if (reduced()) { finishSoak(true); return; }
    drawBench("soak"); drawTask("soak");
    announce(t("Soaking. Water crosses the tubing for 30 minutes."));
  }
  function finishSoak(quiet) {
    if (!soaking) return;
    soaking = null;
    soaked = true;
    note = [w("After 30 minutes the bags were blotted and weighed again. The table shows each change in mass."), {}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "soak" : null)); drawTask(key || (quiet ? "soak" : null)); drawTrack(); drawBar();
    announce(t(note[0]));
  }
  function setBag(name, key) {
    if (busy()) return;
    bagName = name; note = null;
    drawBench(key); drawTask(key);
    announce(t("Close-up: {bag}", {bag: t(BAG_NAMES[name])}));
  }
  // The controls are rebuilt as the clock starts and stops. Keep the
  // selected mass and balances visible when focus returns to the button.
  const phone = matchMedia('screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)');
  function showBags() {
    if (!phone.matches) return;
    const scene = $("scenebox").getBoundingClientRect();
    const controls = root.querySelector(".zsa-wp-controls").getBoundingClientRect();
    const top = scene.top - 8;
    const bottom = Math.max(scene.bottom, controls.bottom) + 8;
    if (bottom - top <= innerHeight && (top < 0 || bottom > innerHeight)) {
      window.scrollBy({top, behavior: "instant"});
    }
  }
  function bagControls(parent) {
    const box = el("div", {class: "zsa-wp-controls"}, parent);
    const g1 = el("div", {class: "zsa-wp-toggle", role: "group", "aria-labelledby": "zsa-wp-baglabel"}, box);
    el("p", {class: "zsa-wp-legend", id: "zsa-wp-baglabel"}, g1, t("Close-up"));
    model.BAGS.forEach(n => button(t(BAG_NAMES[n]), null, {"aria-pressed": bagName === n ? "true" : "false", class: "zsa-btn zsa-wp-togglebtn",
      "data-zsa-key": "bag:" + n, disabled: busy() ? true : null}, g1, () => setBag(n, "bag:" + n)));
    const row = el("div", {class: "zsa-wp-row"}, box);
    box.addEventListener("focusin", event => { if (event.target.matches(":focus-visible")) showBags(); });
    button(soaking ? t("Soaking") : soaked ? t("Soaked") : t("Soak the bags for 30 minutes"), "drop", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "soak",
      "aria-disabled": soaking || soaked ? "true" : null}, row, startSoak);
  }
  function bagReadouts(parent) {
    const box = el("div", {class: "zsa-wp-readouts"}, parent);
    const readout = el("p", {class: "zsa-wp-readout", id: "zsa-wp-read-bag"}, box);
    const list = el("ul", {class: "zsa-wp-baglist"}, box);
    model.BAGS.forEach(n => {
      const c = model.bagContents(run, n), li = el("li", {}, list);
      el("strong", {}, li, t(BAG_NAMES[n]));
      const keep = text => text.replace(/ M\b/g, "\u00a0M");      // keep "0.18 M" on one line
      el("span", {}, li, t("In: {s}", {s: keep(solText(c.inside))}));
      el("span", {}, li, t("Out: {s}", {s: keep(solText(c.outside))}));
    });
    particleKey(box);
    const b = bagNow(bagName);
    readout.textContent = (soaked
      ? t("{bag}: {m0} g before, {m1} g after 30 minutes ({pct}%).", {bag: t(BAG_NAMES[bagName]), m0: b.m0.toFixed(2), m1: b.m1.toFixed(2), pct: (b.pct > 0 ? "+" : "") + f1(b.pct)})
      : t("{bag}: {m0} g before soaking.", {bag: t(BAG_NAMES[bagName]), m0: b.m0.toFixed(2)}));
  }
  function bagTable(parent) {
    const wrap = el("div", {class: "zsa-wp-tablewrap", tabindex: "0", role: "region", "aria-labelledby": "zsa-wp-cap-bags"}, parent);
    const table = el("table", {class: "zsa-wp-table"}, wrap);
    el("caption", {id: "zsa-wp-cap-bags"}, table, t("Dialysis bags, 30 minutes at {T} °C", {T: run.temp}));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Bag"), t("Inside the bag"), t("In the beaker"), t("Start mass (g)"), t("End mass (g)"), t("Change (%)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    model.BAGS.forEach(n => {
      const b = bagNow(n), row = el("tr", {}, body);
      el("th", {scope: "row"}, row, t(BAG_NAMES[n]));
      el("td", {}, row, solText(b.inside));
      el("td", {}, row, solText(b.outside));
      el("td", {class: "zsa-wp-num"}, row, b.m0.toFixed(2));
      el("td", {class: "zsa-wp-num"}, row, soaked ? b.m1.toFixed(2) : "?");
      el("td", {class: "zsa-wp-num"}, row, soaked ? (b.pct > 0 ? "+" : "") + f1(b.pct) : "?");
    });
  }
  // Bars of percent change, up for a gain and down for a loss.
  function bagGraph(parent) {
    const box = el("section", {class: "zsa-wp-graph", "aria-labelledby": "zsa-wp-graph-title"}, parent);
    el("h3", {id: "zsa-wp-graph-title"}, box, t("Graph: change in mass of each bag"));
    const list = model.BAGS.map(bagNow);
    const desc = !soaked ? t("No bars yet. Soak the bags to draw them.")
      : t("Change in mass after 30 minutes: {list}.", {list: list.map(b => t(BAG_NAMES[b.name]) + " " + (b.pct > 0 ? "+" : "") + f1(b.pct) + "%").join(", ")});
    const W = 540, H = 300, L = 60, Bm = 40, R = 20, TOP = 16, MAX = 12;
    const Y = v => TOP + (H - Bm - TOP) / 2 - v / MAX * (H - Bm - TOP) / 2;
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-wp-plot", role: "img", "aria-labelledby": "zsa-wp-plot-title"}, box);
    svg("title", {id: "zsa-wp-plot-title"}, pic, desc);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    for (let v = -MAX; v <= MAX; v += 4) {
      svg("path", {d: `M${L} ${Y(v)}H${W - R}`, stroke: v === 0 ? "#334155" : "#e2e8f0", "stroke-width": v === 0 ? 2 : 1}, pic);
      svg("text", {x: L - 8, y: Y(v) + 5, "text-anchor": "end", class: "zsa-wp-axis", "aria-hidden": "true"}, pic, (v > 0 ? "+" : "") + f0(v));
    }
    svg("path", {d: `M${L} ${TOP}V${H - Bm}`, stroke: "#334155", "stroke-width": 2}, pic);
    const gw = (W - L - R) / 4;
    list.forEach((b, i) => {
      const x0 = L + i * gw + gw / 2;
      if (soaked) {
        const v = Math.max(-MAX, Math.min(MAX, b.pct));
        svg("rect", {x: x0 - 26, y: Math.min(Y(0), Y(v)), width: 52, height: Math.max(1.5, Math.abs(Y(v) - Y(0))), fill: v >= 0 ? "#2563eb" : "#f59e0b", stroke: "#0f172a", "stroke-width": 1.2}, pic);
        svg("text", {x: x0, y: v >= 0 ? Y(v) - 6 : Y(v) + 18, "text-anchor": "middle", class: "zsa-wp-axis " + (v < 0 ? "zsa-wp-loss" : "zsa-wp-gain"), "aria-hidden": "true"}, pic, (b.pct > 0 ? "+" : "") + f1(b.pct));
      }
      svg("text", {x: x0, y: H - Bm + 24, "text-anchor": "middle", class: "zsa-wp-axislabel", "aria-hidden": "true"}, pic, t(BAG_NAMES[b.name]));
    });
    svg("text", {x: 16, y: (TOP + H - Bm) / 2, "text-anchor": "middle", class: "zsa-wp-axislabel", transform: `rotate(-90 16 ${(TOP + H - Bm) / 2})`, "aria-hidden": "true"}, pic, t("Change in mass (%)"));
    el("p", {class: "zsa-wp-small", id: "zsa-wp-plot-note"}, box, desc);
  }

  // ---- Bench 2: onion cells ----
  // Drawn 760 by 470. A microscope view of 50 cells (10 columns of 5) on the left and the slide, the tallies and a key
  // on the right. A cell that has plasmolyzed has its red protoplast pulled away from the wall. Counting sweeps one
  // column at a time (0.15 s a column) and rings every plasmolyzed cell.
  const slideNow = () => cellCache.slides[slide];
  const slideName = k => t("{c} M NaCl", {c: f2(model.SLIDES[k])});
  function cellsTitle() {
    const s = slideNow(), parts = [t("Red onion cells on a slide of {c} M NaCl, seen through the microscope: 50 cells in 10 columns of 5.", {c: f2(s.c)})];
    if (countedSlides[slide]) parts.push(t("Counted: {n} of 50 cells plasmolyzed ({pct}%).", {n: s.count, pct: f0(s.pct)}));
    return parts.join(" ");
  }
  function drawCellsScene(box) {
    const prefix = "zsa-wp-c", s = slideNow();
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-wp-scene", role: "img", "aria-labelledby": "zsa-wp-scene-title"}, box);
    svg("title", {id: "zsa-wp-scene-title"}, pic, cellsTitle());
    const defs = svg("defs", {}, pic);
    gradient(defs, prefix + "-red", [[0, "#e11d48"], [1, "#9f1239"]], 1, 1);
    const vig = svg("radialGradient", {id: prefix + "-vig", cx: 0.5, cy: 0.5, r: 0.7}, defs);
    svg("stop", {offset: 0.75, "stop-color": "#000000", "stop-opacity": 0}, vig);
    svg("stop", {offset: 1, "stop-color": "#000000", "stop-opacity": 0.35}, vig);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "#0f172a"}, pic);
    // The field
    const FX = 14, FY = 14, FW = 484, FH = 442, CW = 46.4, CH = 86;
    svg("rect", {x: FX, y: FY, width: FW, height: FH, rx: 18, fill: "#fdf4ff"}, pic);
    const cellsNodes = [];
    s.sap.forEach((sap, k) => {
      const col = Math.floor(k / 5), r = k % 5, x = FX + 10 + col * CW, y = FY + 6 + r * CH;
      const jit = rng("cell:" + k)() * 6 - 3;
      const plas = s.plasmo[k];
      svg("rect", {x, y: y + jit * 0.3, width: CW - 2, height: CH - 2, rx: 3, fill: plas ? "#ede9fe" : "#f8fafc", stroke: "#a8a29e", "stroke-width": 2}, pic);
      if (!plas) svg("rect", {x: x + 3, y: y + 3 + jit * 0.3, width: CW - 8, height: CH - 8, rx: 4, fill: "url(#" + prefix + "-red)", opacity: 0.88}, pic);
      else {
        const shrink = Math.max(0.42, 0.86 - (s.c - sap) * 3.2);
        const rw = (CW - 10) * shrink / 2, rh = (CH - 10) * shrink / 2, ox = (rng("off:" + k)() - 0.5) * 6, oy = (rng("offy:" + k)() - 0.5) * 18;
        svg("ellipse", {cx: x + CW / 2 - 1 + ox, cy: y + CH / 2 - 1 + oy, rx: rw, ry: rh, fill: "url(#" + prefix + "-red)", opacity: 0.9}, pic);
      }
      svg("circle", {cx: x + CW / 2 + (plas ? 2 : 8), cy: y + CH / 2 - (plas ? 4 : 18), r: 4, fill: "#fecdd3", stroke: "#881337", "stroke-width": 0.8, opacity: 0.85}, pic);
      const ring = svg("rect", {x: x + 2.5, y: y + 2.5, width: CW - 7, height: CH - 7, rx: 5, fill: "none", stroke: "#ca8a04", "stroke-width": 3, "stroke-dasharray": "7 3", opacity: 0}, pic);
      cellsNodes.push({ring, plas, col});
    });
    svg("rect", {x: FX, y: FY, width: FW, height: FH, rx: 18, fill: "url(#" + prefix + "-vig)", "pointer-events": "none"}, pic);
    const sweep = svg("rect", {x: FX + 8, y: FY + 4, width: CW, height: FH - 8, fill: "#fde047", opacity: 0}, pic);
    // The side panel: the slide, tallies and a key
    const PX = 512;
    svg("rect", {x: PX, y: 14, width: 236, height: 100, rx: 10, fill: "#e0f2fe", stroke: "#38bdf8"}, pic);
    svg("rect", {x: PX + 16, y: 24, width: 204, height: 32, rx: 3, fill: "#f0f9ff", stroke: "#7dd3fc"}, pic);
    svg("ellipse", {cx: PX + 118, cy: 40, rx: 30, ry: 10, fill: FILL.nacl, stroke: "#8b5cf6", opacity: s.c ? 1 : 0.4}, pic);
    caption(pic, PX + 118, 78, t("Slide: {s}", {s: slideName(slide)}), {class: "zsa-wp-svgtiny", fill: "#0c4a6e"}, 16);
    const done = !!countedSlides[slide];
    const tPl = lcd(pic, PX, 124, 236, t("Plasmolyzed"), done ? String(s.count) : "0");
    const tOk = lcd(pic, PX, 194, 236, t("Not plasmolyzed"), done ? String(50 - s.count) : "0");
    // Key: a firm cell and a plasmolyzed cell
    svg("rect", {x: PX, y: 266, width: 236, height: 190, rx: 10, fill: "#ffffff", stroke: "#cbd5e1"}, pic);
    svg("rect", {x: PX + 18, y: 282, width: 36, height: 64, rx: 3, fill: "#f8fafc", stroke: "#a8a29e", "stroke-width": 2}, pic);
    svg("rect", {x: PX + 21, y: 285, width: 30, height: 58, rx: 4, fill: "url(#" + prefix + "-red)"}, pic);
    caption(pic, PX + 144, 298, t("Firm: the cell fills its wall"), {fill: "#334155", "text-anchor": "middle"}, 15);
    svg("rect", {x: PX + 18, y: 364, width: 36, height: 64, rx: 3, fill: "#ede9fe", stroke: "#a8a29e", "stroke-width": 2}, pic);
    svg("ellipse", {cx: PX + 36, cy: 396, rx: 11, ry: 18, fill: "url(#" + prefix + "-red)"}, pic);
    svg("rect", {x: PX + 20.5, y: 366.5, width: 31, height: 59, rx: 5, fill: "none", stroke: "#ca8a04", "stroke-width": 3, "stroke-dasharray": "7 3"}, pic);
    caption(pic, PX + 144, 374, t("Plasmolyzed: the membrane has pulled away from the wall"), {fill: "#334155", "text-anchor": "middle"}, 15);
    const doing = cellTally && cellTally.slide === slide;
    if (done) cellsNodes.forEach(c => { if (c.plas) c.ring.setAttribute("opacity", 1); });
    anim = {node: pic, step(dt) {
      if (!doing || cellTally.done) return false;
      cellTally.el += dt * pace();
      const cols = Math.min(10, Math.floor(cellTally.el / 0.15));
      let n = 0;
      cellsNodes.forEach(c => { if (c.col < cols && c.plas) { c.ring.setAttribute("opacity", 1); n += 1; } });
      sweep.setAttribute("opacity", cols < 10 ? 0.3 : 0);
      sweep.setAttribute("x", (FX + 8 + Math.min(9, cols) * CW).toFixed(1));
      const seen = cellsNodes.filter(c => c.col < cols).length;
      tPl.textContent = String(n); tOk.textContent = String(seen - n);
      if (cols >= 10) { finishCells(); return false; }
      return true;
    }};
    startLoop();
  }
  function startCells() {
    cellTally = {slide, el: 0, done: false};
    note = [w("Counting. Each plasmolyzed cell gets a yellow ring."), {}];
    if (reduced()) { finishCells(true); return; }
    drawBench("countcells"); drawTask("countcells");
    announce(t("Counting. Each plasmolyzed cell gets a yellow ring."));
  }
  function finishCells(quiet) {
    if (!cellTally) return;
    const s = cellCache.slides[cellTally.slide];
    countedSlides[cellTally.slide] = true;
    note = [w("Counted the {c} M slide: {n} of 50 cells plasmolyzed ({pct}%)."), {c: f2(s.c), n: s.count, pct: f0(s.pct)}];
    cellTally = null;
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "countcells" : null)); drawTask(key || (quiet ? "countcells" : null)); drawTrack(); drawBar();
    announce(noteText());
  }
  function setSlide(k, key) {
    if (busy()) return;
    slide = k; note = null;
    drawBench(key); drawTask(key);
    announce(t("Slide: {s}", {s: slideName(k)}));
  }
  function cellControls(parent) {
    const box = el("div", {class: "zsa-wp-controls"}, parent);
    const g1 = el("div", {class: "zsa-wp-toggle", role: "group", "aria-labelledby": "zsa-wp-slidelabel"}, box);
    el("p", {class: "zsa-wp-legend", id: "zsa-wp-slidelabel"}, g1, t("Slide (M NaCl)"));
    model.SLIDES.forEach((c, k) => button(f2(c), null, {"aria-pressed": slide === k ? "true" : "false", class: "zsa-btn zsa-wp-togglebtn",
      "data-zsa-key": "slide:" + k, "aria-label": slideName(k), disabled: busy() ? true : null}, g1, () => setSlide(k, "slide:" + k)));
    const row = el("div", {class: "zsa-wp-row"}, box);
    const done = !!countedSlides[slide];
    button(cellTally ? t("Counting") : done ? t("Counted") : t("Count plasmolyzed cells"), "count", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "countcells",
      disabled: cellTally || done ? true : null}, row, startCells);
  }
  function cellReadouts(parent) {
    const box = el("div", {class: "zsa-wp-readouts"}, parent);
    const s = slideNow();
    el("p", {class: "zsa-wp-readout", id: "zsa-wp-read-cells"}, box, countedSlides[slide]
      ? t("Counted: {n} of 50 cells plasmolyzed ({pct}%).", {n: s.count, pct: f0(s.pct)})
      : t("Not counted yet. Count this slide to fill the tallies."));
  }
  function cellTable(parent) {
    const wrap = el("div", {class: "zsa-wp-tablewrap", tabindex: "0", role: "region", "aria-labelledby": "zsa-wp-cap-cells"}, parent);
    const table = el("table", {class: "zsa-wp-table"}, wrap);
    el("caption", {id: "zsa-wp-cap-cells"}, table, t("Plasmolyzed cells on each slide (50 cells each)"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("NaCl (M)"), t("Plasmolyzed"), t("Not plasmolyzed"), t("Plasmolyzed (%)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    model.SLIDES.forEach((c, k) => {
      const s = cellCache.slides[k], done = !!countedSlides[k], row = el("tr", {}, body);
      el("th", {scope: "row"}, row, f2(c));
      el("td", {class: "zsa-wp-num"}, row, done ? String(s.count) : "?");
      el("td", {class: "zsa-wp-num"}, row, done ? String(50 - s.count) : "?");
      el("td", {class: "zsa-wp-num"}, row, done ? f0(s.pct) : "?");
    });
  }
  function cellGraph(parent) {
    const box = el("section", {class: "zsa-wp-graph", "aria-labelledby": "zsa-wp-graph-title"}, parent);
    el("h3", {id: "zsa-wp-graph-title"}, box, t("Graph: plasmolyzed cells against NaCl concentration"));
    const pts = model.SLIDES.map((c, k) => countedSlides[k] ? [c, cellCache.slides[k].pct] : null).filter(Boolean);
    const show50 = ok(checks.c50);
    const desc = !pts.length ? t("No points yet. Count slides to plot them.")
      : t("Points for {n} of 7 slides. The share of plasmolyzed cells rises with the salt.", {n: pts.length}) + (show50 ? " " + t("It passes 50% at about {c} M NaCl.", {c: f3(cellCache.c50)}) : "");
    const W = 540, H = 300, L = 60, Bm = 48, R = 20, TOP = 16;
    const X = c => L + c / 0.30 * (W - L - R), Y = v => H - Bm - v / 100 * (H - Bm - TOP);
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-wp-plot", role: "img", "aria-labelledby": "zsa-wp-plot-title"}, box);
    svg("title", {id: "zsa-wp-plot-title"}, pic, desc);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    for (let v = 0; v <= 100; v += 25) {
      svg("path", {d: `M${L} ${Y(v)}H${W - R}`, stroke: v === 50 ? "#94a3b8" : "#e2e8f0", "stroke-dasharray": v === 50 ? "6 4" : ""}, pic);
      svg("text", {x: L - 8, y: Y(v) + 5, "text-anchor": "end", class: "zsa-wp-axis", "aria-hidden": "true"}, pic, String(v));
    }
    model.SLIDES.forEach(c => svg("text", {x: X(c), y: H - Bm + 22, "text-anchor": "middle", class: "zsa-wp-axis", "aria-hidden": "true"}, pic, f2(c)));
    svg("path", {d: `M${L} ${TOP}V${H - Bm}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    if (pts.length > 1) svg("path", {d: pts.map(([c, v], i) => (i ? "L" : "M") + X(c).toFixed(1) + " " + Y(v).toFixed(1)).join(""), stroke: "#be123c", "stroke-width": 2.5, fill: "none"}, pic);
    pts.forEach(([c, v]) => svg("circle", {cx: X(c), cy: Y(v), r: 6, fill: "#be123c", stroke: "#ffffff", "stroke-width": 2}, pic));
    if (show50) {
      const x = X(cellCache.c50);
      svg("path", {d: `M${x} ${Y(50)}V${H - Bm}`, stroke: "#0f766e", "stroke-width": 2.5, "stroke-dasharray": "5 4"}, pic);
      svg("path", {d: `M${x - 7} ${Y(50)}L${x} ${Y(50) - 7}L${x + 7} ${Y(50)}L${x} ${Y(50) + 7}Z`, fill: "#facc15", stroke: "#0f172a", "stroke-width": 1.5}, pic);
    }
    svg("text", {x: (L + W - R) / 2, y: H - 8, "text-anchor": "middle", class: "zsa-wp-axislabel", "aria-hidden": "true"}, pic, t("NaCl (M)"));
    svg("text", {x: 16, y: (TOP + H - Bm) / 2, "text-anchor": "middle", class: "zsa-wp-axislabel", transform: `rotate(-90 16 ${(TOP + H - Bm) / 2})`, "aria-hidden": "true"}, pic, t("Plasmolyzed (%)"));
    el("p", {class: "zsa-wp-small", id: "zsa-wp-plot-note"}, box, desc);
  }

  // ---- Bench 3: the potometer ----
  // Drawn 760 by 470. A leafy shoot in a stand, sealed by tubing to a 1.0 mL pipette along the bench, with the
  // condition's fan, lamp, plastic bag or jelly, and a timer, the pipette reading and the leaf area on the right. A run
  // plays 30 minutes in 6 s; the bubble moves toward the shoot and vapor rises from the leaves.
  const transNow = c => model.transpiration(run, c || condition);
  const LINE_STYLES = {room: ["#0f766e", ""], fan: ["#1d4ed8", "10 4"], lamp: ["#c2410c", "2 4"], humid: ["#7c3aed", "12 4 2 4"],
    jellyLow: ["#be123c", "4 4"], jellyUp: ["#4d7c0f", "16 6"]};
  function potometerTitle() {
    const s = transNow(), parts = [t("A leafy shoot in a potometer, joined to a 1.0 mL pipette. Condition: {condition}. Leaf area {n} cm².", {condition: t(CONDITION_NAMES[condition]), n: run.squares})];
    if (ran[condition]) parts.push(t("In 30 minutes the shoot took up {v} mL of water.", {v: s.v30.toFixed(2)}));
    return parts.join(" ");
  }
  function leaf(pic, x, y, angle, len, jelly) {
    const g = svg("g", {transform: `translate(${x} ${y}) rotate(${angle})`}, pic);
    svg("path", {d: `M0 0Q${len * 0.45} ${-len * 0.32} ${len} 0Q${len * 0.45} ${len * 0.32} 0 0Z`, fill: "#16a34a", stroke: "#14532d", "stroke-width": 1.5}, g);
    svg("path", {d: `M0 0H${len * 0.92}`, stroke: "#bbf7d0", "stroke-width": 1.2}, g);
    if (jelly) svg("path", {d: jelly === "low" ? `M${len * 0.08} 2Q${len * 0.45} ${len * 0.26} ${len * 0.92} 2` : `M${len * 0.08} -2Q${len * 0.45} ${-len * 0.26} ${len * 0.92} -2`,
      stroke: "#f8fafc", "stroke-width": 5, "stroke-linecap": "round", fill: "none", opacity: 0.85}, g);
    return g;
  }
  function drawPotometerScene(box) {
    const prefix = "zsa-wp-p", s = transNow();
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-wp-scene", role: "img", "aria-labelledby": "zsa-wp-scene-title"}, box);
    svg("title", {id: "zsa-wp-scene-title"}, pic, potometerTitle());
    const defs = svg("defs", {}, pic);
    gradient(defs, prefix + "-wall", [[0, "#f0fdfa"], [1, "#ccfbf1"]]);
    gradient(defs, prefix + "-bench", [[0, "#a16207"], [1, "#713f12"]]);
    const glow = svg("radialGradient", {id: prefix + "-glow", cx: 0.5, cy: 0, r: 0.9}, defs);
    svg("stop", {offset: 0, "stop-color": "#fde047", "stop-opacity": 0.75}, glow);
    svg("stop", {offset: 1, "stop-color": "#fde047", "stop-opacity": 0}, glow);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#" + prefix + "-wall)"}, pic);
    svg("rect", {x: 0, y: 400, width: 760, height: 70, fill: "url(#" + prefix + "-bench)"}, pic);
    const SX = 300;                                                     // the stem's x
    // The lamp
    if (condition === "lamp") {
      svg("path", {d: `M${SX - 150} 70L${SX - 60} 30H${SX + 60}L${SX + 150} 70Z`, fill: "url(#" + prefix + "-glow)"}, pic);
      svg("path", {d: `M${SX - 150} 70L${SX + 150} 70L${SX + 110} 330H${SX - 110}Z`, fill: "url(#" + prefix + "-glow)", opacity: 0.6}, pic);
      svg("path", {d: `M${SX - 60} 30Q${SX} -6 ${SX + 60} 30Z`, fill: "#334155"}, pic);
      svg("ellipse", {cx: SX, cy: 31, rx: 26, ry: 8, fill: "#fef08a", stroke: "#ca8a04"}, pic);
    }
    // Ring stand and clamp
    svg("rect", {x: SX + 120, y: 60, width: 8, height: 336, fill: "#64748b"}, pic);
    svg("rect", {x: SX + 80, y: 392, width: 90, height: 8, rx: 3, fill: "#475569"}, pic);
    svg("path", {d: `M${SX + 120} 260H${SX + 6}`, stroke: "#64748b", "stroke-width": 6}, pic);
    // Stem and leaves
    svg("path", {d: `M${SX} 300Q${SX - 4} 200 ${SX + 2} 96`, stroke: "#166534", "stroke-width": 7, fill: "none", "stroke-linecap": "round"}, pic);
    const jelly = condition === "jellyLow" ? "low" : condition === "jellyUp" ? "up" : null;
    const LEAVES = [[SX, 110, -150, 74], [SX, 116, -30, 78], [SX - 2, 160, -165, 88], [SX, 168, -14, 90], [SX - 2, 214, -176, 96], [SX - 1, 222, -4, 96]];
    LEAVES.forEach(([x, y, a, l]) => leaf(pic, x, y, a, l, jelly));
    // The plastic bag
    if (condition === "humid") {
      svg("path", {d: `M${SX - 112} 250Q${SX - 140} 120 ${SX - 60} 70Q${SX} 40 ${SX + 60} 70Q${SX + 140} 120 ${SX + 112} 250Q${SX} 272 ${SX - 112} 250Z`,
        fill: "#e0f2fe", "fill-opacity": 0.35, stroke: "#64748b", "stroke-width": 2, "stroke-dasharray": "3 3"}, pic);
      const r = rng("droplets");
      for (let k = 0; k < 34; k++) { const a = r() * Math.PI * 2, rr = 0.75 + r() * 0.25; svg("circle", {cx: SX + Math.cos(a) * 112 * rr, cy: 160 + Math.sin(a) * 84 * rr, r: 2 + r() * 1.8, fill: "#bae6fd", stroke: "#0369a1", "stroke-width": 0.6}, pic); }
    }
    // The fan
    let blades = null;
    if (condition === "fan") {
      svg("rect", {x: 75, y: 230, width: 10, height: 170, fill: "#475569"}, pic);
      svg("rect", {x: 50, y: 392, width: 60, height: 12, rx: 4, fill: "#334155"}, pic);
      svg("circle", {cx: 80, cy: 170, r: 58, fill: "#e2e8f0", stroke: "#334155", "stroke-width": 3}, pic);
      blades = svg("g", {transform: "translate(80 170)"}, pic);
      [0, 120, 240].forEach(a => svg("path", {d: "M0 0Q16 -44 4 -52Q-11 -41 0 0Z", fill: "#60a5fa", stroke: "#1e3a8a", "stroke-width": 1.2, transform: `rotate(${a})`}, blades));
      svg("circle", {cx: 80, cy: 170, r: 8, fill: "#334155"}, pic);
      [126, 166, 206].forEach(y => svg("path", {d: `M146 ${y}q14 -8 28 0t28 0`, stroke: "#64748b", "stroke-width": 2.5, fill: "none", "stroke-dasharray": "6 6"}, pic));
    }
    if (jelly) caption(pic, SX, 52, jelly === "low" ? t("Petroleum jelly on the lower surfaces") : t("Petroleum jelly on the upper surfaces"), {class: "zsa-wp-svgtiny", fill: "#0f172a"}, 30);
    // Vapor wisps from the leaves
    const vr = rng("vapor:" + condition), wisps = [];
    const nW = Math.max(2, Math.round(s.perArea * 7));
    for (let k = 0; k < nW; k++) {
      const [x, y, a, l] = LEAVES[k % LEAVES.length], f = 0.4 + vr() * 0.5, rad = a * Math.PI / 180;
      const px = x + Math.cos(rad) * l * f, py = y + Math.sin(rad) * l * f;
      wisps.push({node: svg("path", {d: `M${px.toFixed(1)} ${py.toFixed(1)}q-5 -10 0 -20t0 -20`, stroke: "#38bdf8", "stroke-width": 2.2, fill: "none", "stroke-linecap": "round", opacity: 0}, pic), px, py, phase: vr()});
    }
    // Tubing and the pipette. The pipette lies along the bench to the right of the shoot; its 0 mark is at the far end
    // and the bubble moves toward the shoot as the shoot takes up water.
    const P0 = 330, P1 = 535, PY = 413;
    const pipX = v => P1 - v / model.PIPETTE * (P1 - P0);
    svg("path", {d: `M${SX} 296V${PY - 22}Q${SX} ${PY} ${SX + 22} ${PY}H${P0 - 4}`, stroke: "#0f766e", "stroke-width": 14, fill: "none", opacity: 0.55}, pic);
    svg("rect", {x: SX - 9, y: 286, width: 18, height: 26, rx: 4, fill: "#1f2937"}, pic);
    svg("rect", {x: P0 - 8, y: PY - 9, width: P1 - P0 + 20, height: 18, rx: 9, fill: "#e0f2fe", stroke: "#0369a1", "stroke-width": 2}, pic);
    for (let k = 0; k <= 10; k++) {
      const x = pipX(k / 10);
      svg("path", {d: `M${x} ${PY - 9}v${k % 5 ? 7 : 12}`, stroke: "#0c4a6e", "stroke-width": 1.4}, pic);
      if (k % 2 === 0) label(pic, x, PY + 27, f1(k / 10), {"text-anchor": "middle", fill: "#fefce8"});
    }
    label(pic, P1 + 30, PY + 27, "mL", {fill: "#fefce8"});
    const reading0 = ran[condition] ? s.v30 : 0;
    const bubble = svg("ellipse", {cx: pipX(reading0), cy: PY, rx: 7, ry: 6, fill: "#ffffff", stroke: "#0f172a", "stroke-width": 2}, pic);
    svg("path", {d: `M${P1 - 40} ${PY + 42}h-60`, stroke: "#fefce8", "stroke-width": 2.5, "marker-end": "url(#" + prefix + "-tip)"}, pic);
    const tip = svg("marker", {id: prefix + "-tip", viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto"}, defs);
    svg("path", {d: "M0 0L10 5L0 10Z", fill: "#fefce8"}, tip);
    label(pic, P1 - 32, PY + 46, t("Water flow"), {fill: "#fefce8"});
    // The side panel
    const PX = 560;
    const tTime = lcd(pic, PX, 14, 188, t("Time"), (ran[condition] ? 30 : 0) + " min");
    const tRead = lcd(pic, PX, 86, 188, t("Pipette reading"), reading0.toFixed(2) + " mL");
    svg("rect", {x: PX, y: 158, width: 188, height: 190, rx: 10, fill: "#ffffff", stroke: "#cbd5e1"}, pic);
    label(pic, PX + 12, 180, t("Leaf tracing"), {fill: "#334155"});
    for (let k = 0; k <= 8; k++) { svg("path", {d: `M${PX + 14 + k * 16} 190v96`, stroke: "#cbd5e1"}, pic); }
    for (let k = 0; k <= 6; k++) { svg("path", {d: `M${PX + 14} ${190 + k * 16}h128`, stroke: "#cbd5e1"}, pic); }
    svg("path", {d: `M${PX + 24} 238Q${PX + 78} 186 ${PX + 134} 238Q${PX + 78} 290 ${PX + 24} 238Z`, fill: "#86efac", "fill-opacity": 0.6, stroke: "#15803d", "stroke-width": 2}, pic);
    caption(pic, PX + 94, 316, t("Leaf area: {n} cm²", {n: run.squares}), {fill: "#0f172a"}, 14);
    const doing = going && going.condition === condition;
    if (blades && !doing) blades.setAttribute("transform", "translate(80 170) rotate(20)");
    anim = {node: pic, step(dt) {
      if (!doing || going.done) return false;
      going.el += dt * pace();
      const min = Math.min(30, going.el / 0.2);
      const k = Math.floor(min / 3), f = (min % 3) / 3, r = s.readings;
      const v = k >= 10 ? r[10] : r[k] + (r[k + 1] - r[k]) * f;
      bubble.setAttribute("cx", pipX(v).toFixed(1));
      tTime.textContent = Math.floor(min) + " min";
      tRead.textContent = r[Math.min(10, k)].toFixed(2) + " mL";
      if (blades) blades.setAttribute("transform", `translate(80 170) rotate(${(going.el * 720) % 360})`);
      wisps.forEach(wi => {
        const ph = (going.el * 0.7 + wi.phase) % 1;
        wi.node.setAttribute("opacity", (Math.sin(ph * Math.PI) * 0.9).toFixed(2));
        wi.node.setAttribute("transform", `translate(0 ${(-ph * 30).toFixed(1)})`);
      });
      if (min >= 30) { finishRun(); return false; }
      return true;
    }};
    startLoop();
  }
  function startRun() {
    going = {condition, el: 0, done: false};
    note = [w("Running 30 minutes. Watch the bubble move toward the shoot."), {}];
    if (reduced()) { finishRun(true); return; }
    drawBench("runpot"); drawTask("runpot");
    announce(t("Running 30 minutes. Watch the bubble move toward the shoot."));
  }
  function finishRun(quiet) {
    if (!going) return;
    const s = transNow(going.condition);
    ran[going.condition] = true;
    note = [w("{condition}: the shoot took up {v} mL of water in 30 minutes."), {condition: CONDITION_NAMES[going.condition], v: s.v30.toFixed(2)}];
    going = null;
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "runpot" : null)); drawTask(key || (quiet ? "runpot" : null)); drawTrack(); drawBar();
    announce(noteText());
  }
  // A note's condition and surface names are English keys, translated when the note is drawn.
  function noteText() {
    if (!note) return "";
    const v = Object.assign({}, note[1] || {});
    if (v.condition) v.condition = t(v.condition);
    if (v.surface) v.surface = t(v.surface).toLowerCase();
    return t(note[0], v);
  }
  function setCondition(c, key) {
    if (busy()) return;
    condition = c; note = null;
    drawBench(key); drawTask(key);
    announce(t("Condition: {c}", {c: t(CONDITION_NAMES[c])}));
  }
  function potControls(parent) {
    const box = el("div", {class: "zsa-wp-controls"}, parent);
    const g1 = el("div", {class: "zsa-wp-toggle", role: "group", "aria-labelledby": "zsa-wp-condlabel"}, box);
    el("p", {class: "zsa-wp-legend", id: "zsa-wp-condlabel"}, g1, t("Condition"));
    model.CONDITIONS.forEach(c => button(t(CONDITION_NAMES[c]), null, {"aria-pressed": condition === c ? "true" : "false", class: "zsa-btn zsa-wp-togglebtn",
      "data-zsa-key": "cond:" + c, disabled: busy() ? true : null}, g1, () => setCondition(c, "cond:" + c)));
    const row = el("div", {class: "zsa-wp-row"}, box);
    const done = !!ran[condition];
    button(going ? t("Running") : done ? t("Run again") : t("Run 30 minutes"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "runpot",
      disabled: going ? true : null}, row, startRun);
  }
  function potReadouts(parent) {
    const box = el("div", {class: "zsa-wp-readouts"}, parent);
    const s = transNow();
    el("p", {class: "zsa-wp-readout", id: "zsa-wp-read-pot"}, box, ran[condition]
      ? t("{condition}: {v} mL taken up in 30 minutes. Readings every 3 minutes: {list} mL.", {condition: t(CONDITION_NAMES[condition]), v: s.v30.toFixed(2), list: s.readings.map(x => x.toFixed(2)).join(", ")})
      : t("{condition}: not run yet. Run 30 minutes to read the pipette.", {condition: t(CONDITION_NAMES[condition])}));
  }
  function potTable(parent) {
    const wrap = el("div", {class: "zsa-wp-tablewrap", tabindex: "0", role: "region", "aria-labelledby": "zsa-wp-cap-pot"}, parent);
    const table = el("table", {class: "zsa-wp-table"}, wrap);
    el("caption", {id: "zsa-wp-cap-pot"}, table, t("Transpiration in 30 minutes (leaf area {n} cm² = {a} m²)", {n: run.squares, a: (run.squares / 10000).toFixed(4)}));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Condition"), t("Water taken up (mL)"), t("Rate (mL/(min·m²))")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    const list = model.CONDITIONS.filter(c => ran[c]);
    if (!list.length) { el("td", {colspan: 3}, el("tr", {}, body), t("No runs yet.")); return; }
    list.forEach(c => {
      const s = transNow(c), row = el("tr", {}, body);
      el("th", {scope: "row"}, row, t(CONDITION_NAMES[c]));
      el("td", {class: "zsa-wp-num"}, row, s.v30.toFixed(2));
      el("td", {class: "zsa-wp-num"}, row, ok(checks.rate) ? f2(s.perArea) : "?");
    });
    if (!ok(checks.rate)) el("p", {class: "zsa-wp-small zsa-wp-tablenote"}, wrap, t("The rate column fills in when step 1 of part 3 is right."));
  }
  function potGraph(parent) {
    const box = el("section", {class: "zsa-wp-graph", "aria-labelledby": "zsa-wp-graph-title"}, parent);
    el("h3", {id: "zsa-wp-graph-title"}, box, t("Graph: water taken up against time"));
    const list = model.CONDITIONS.filter(c => ran[c]);
    const desc = !list.length ? t("No lines yet. Run a condition to draw it.")
      : t("Water taken up over 30 minutes: {list}.", {list: list.map(c => t(CONDITION_NAMES[c]) + " " + transNow(c).v30.toFixed(2) + " mL").join(", ")});
    const W = 540, H = 300, L = 60, Bm = 48, R = 20, TOP = 16;
    const X = m => L + m / 30 * (W - L - R), Y = v => H - Bm - v / model.PIPETTE * (H - Bm - TOP);
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-wp-plot", role: "img", "aria-labelledby": "zsa-wp-plot-title"}, box);
    svg("title", {id: "zsa-wp-plot-title"}, pic, desc);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    for (let k = 0; k <= 4; k++) {
      svg("path", {d: `M${L} ${Y(k / 4)}H${W - R}`, stroke: "#e2e8f0"}, pic);
      svg("text", {x: L - 8, y: Y(k / 4) + 5, "text-anchor": "end", class: "zsa-wp-axis", "aria-hidden": "true"}, pic, f2(k / 4));
    }
    for (let m = 0; m <= 30; m += 6) svg("text", {x: X(m), y: H - Bm + 22, "text-anchor": "middle", class: "zsa-wp-axis", "aria-hidden": "true"}, pic, String(m));
    svg("path", {d: `M${L} ${TOP}V${H - Bm}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    list.forEach(c => {
      const s = transNow(c), [color, dash] = LINE_STYLES[c];
      svg("path", {d: s.readings.map((v, i) => (i ? "L" : "M") + X(model.TIMES[i]).toFixed(1) + " " + Y(v).toFixed(1)).join(""), stroke: color, "stroke-width": 3, "stroke-dasharray": dash, fill: "none"}, pic);
    });
    svg("text", {x: (L + W - R) / 2, y: H - 8, "text-anchor": "middle", class: "zsa-wp-axislabel", "aria-hidden": "true"}, pic, t("Time (min)"));
    svg("text", {x: 16, y: (TOP + H - Bm) / 2, "text-anchor": "middle", class: "zsa-wp-axislabel", transform: `rotate(-90 16 ${(TOP + H - Bm) / 2})`, "aria-hidden": "true"}, pic, t("Water taken up (mL)"));
    if (list.length) {
      const legend = el("ul", {class: "zsa-wp-legendlist"}, box);
      list.forEach(c => {
        const li = el("li", {}, legend), [color, dash] = LINE_STYLES[c];
        const k = svg("svg", {viewBox: "0 0 30 12", width: 30, height: 12, "aria-hidden": "true"}, li);
        svg("path", {d: "M1 6H29", stroke: color, "stroke-width": 3, "stroke-dasharray": dash}, k);
        el("span", {}, li, t(CONDITION_NAMES[c]));
      });
    }
    el("p", {class: "zsa-wp-small", id: "zsa-wp-plot-note"}, box, desc);
  }

  // ---- Bench 4: the leaf peel ----
  // Drawn 760 by 470. A round microscope field of a nail polish peel on the left (wavy epidermal cells and stomata, each
  // a pore between two guard cells) and the surface, the tally and the field's size on the right. Counting sweeps the
  // field left to right in 3 s and rings every stoma it passes.
  const peelNow = sf => model.peel(run, sf || surface);
  function peelTitle() {
    const s = peelNow(), parts = [t("A nail polish peel of the {surface}, seen through the microscope at 40×: a round field of view of 0.16 mm².", {surface: t(SURFACE_NAMES[surface]).toLowerCase()})];
    if (countedPeels[surface]) parts.push(t("Counted: {n} stomata.", {n: s.count}));
    return parts.join(" ");
  }
  function drawPeelScene(box) {
    const prefix = "zsa-wp-l", s = peelNow();
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-wp-scene", role: "img", "aria-labelledby": "zsa-wp-scene-title"}, box);
    svg("title", {id: "zsa-wp-scene-title"}, pic, peelTitle());
    const defs = svg("defs", {}, pic);
    const clip = svg("clipPath", {id: prefix + "-clip"}, defs);
    const CX = 240, CY = 235, RAD = 215;
    svg("circle", {cx: CX, cy: CY, r: RAD}, clip);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "#0f172a"}, pic);
    const g = svg("g", {"clip-path": "url(#" + prefix + "-clip)"}, pic);
    svg("rect", {x: CX - RAD, y: CY - RAD, width: 2 * RAD, height: 2 * RAD, fill: "#f7fee7"}, g);
    // Wavy cell walls: puzzle-piece epidermal cells
    const r = rng("walls:" + surface);
    for (let k = 0; k <= 12; k++) {
      const y = CY - RAD + k * 36 + r() * 6, ph = r() * 6;
      let d = `M${CX - RAD} ${y}`;
      for (let x = CX - RAD; x <= CX + RAD; x += 12) d += `L${x} ${(y + Math.sin(x / 9 + ph) * 5).toFixed(1)}`;
      svg("path", {d, stroke: "#a3a3a3", "stroke-width": 1.6, fill: "none"}, g);
    }
    for (let k = 0; k <= 9; k++) {
      const x = CX - RAD + k * 48 + r() * 8, ph = r() * 6;
      let d = `M${x} ${CY - RAD}`;
      for (let y = CY - RAD; y <= CY + RAD; y += 12) d += `L${(x + Math.sin(y / 8 + ph) * 6).toFixed(1)} ${y}`;
      svg("path", {d, stroke: "#a3a3a3", "stroke-width": 1.6, fill: "none"}, g);
    }
    const rings = [];
    s.spots.forEach(([u, v, a]) => {
      const x = CX + u * RAD, y = CY + v * RAD;
      const st = svg("g", {transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})`}, g);
      svg("ellipse", {cx: -6, cy: 0, rx: 7, ry: 15, fill: "#86efac", stroke: "#166534", "stroke-width": 1.4}, st);
      svg("ellipse", {cx: 6, cy: 0, rx: 7, ry: 15, fill: "#86efac", stroke: "#166534", "stroke-width": 1.4}, st);
      svg("ellipse", {cx: 0, cy: 0, rx: 2.2, ry: 9, fill: "#14532d"}, st);
      [[-7, -6], [-6, 5], [7, -4], [6, 7]].forEach(([px, py]) => svg("circle", {cx: px, cy: py, r: 1.8, fill: "#15803d"}, st));
      rings.push({node: svg("circle", {cx: x, cy: y, r: 21, fill: "none", stroke: "#ca8a04", "stroke-width": 3, opacity: 0}, g), x});
    });
    const sweep = svg("rect", {x: CX - RAD, y: CY - RAD, width: 22, height: 2 * RAD, fill: "#fde047", opacity: 0}, g);
    svg("circle", {cx: CX, cy: CY, r: RAD, fill: "none", stroke: "#1e293b", "stroke-width": 8}, pic);
    // The side panel
    const PX = 486;
    svg("rect", {x: PX, y: 14, width: 262, height: 98, rx: 10, fill: "#ffffff", stroke: "#cbd5e1"}, pic);
    leaf(pic, PX + 18, 64, -12, 84);
    caption(pic, PX + 178, 52, t(SURFACE_NAMES[surface]), {class: "zsa-wp-svgsmall", fill: "#0f172a"}, 11);
    const done = !!countedPeels[surface];
    const tally = lcd(pic, PX, 126, 262, t("Stomata counted"), done ? String(s.count) : "0");
    svg("rect", {x: PX, y: 202, width: 262, height: 254, rx: 10, fill: "#ffffff", stroke: "#cbd5e1"}, pic);
    caption(pic, PX + 131, 228, t("Field of view at 40×"), {class: "zsa-wp-svgtiny", fill: "#0f172a"}, 26);
    svg("circle", {cx: PX + 70, cy: 300, r: 46, fill: "#f7fee7", stroke: "#1e293b", "stroke-width": 3}, pic);
    svg("path", {d: `M${PX + 24} 300H${PX + 116}`, stroke: "#0f766e", "stroke-width": 2, "marker-start": "url(#" + prefix + "-tip)", "marker-end": "url(#" + prefix + "-tip)"}, pic);
    const tip = svg("marker", {id: prefix + "-tip", viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto-start-reverse"}, defs);
    svg("path", {d: "M0 0L10 5L0 10Z", fill: "#0f766e"}, tip);
    label(pic, PX + 190, 290, "d = 0.45 mm", {"text-anchor": "middle", fill: "#0f172a"});
    label(pic, PX + 190, 316, "A = 0.16 mm²", {"text-anchor": "middle", fill: "#0f172a"});
    // A stoma, labeled
    const st = svg("g", {transform: `translate(${PX + 70} 400)`}, pic);
    svg("ellipse", {cx: -9, cy: 0, rx: 10, ry: 22, fill: "#86efac", stroke: "#166534", "stroke-width": 1.6}, st);
    svg("ellipse", {cx: 9, cy: 0, rx: 10, ry: 22, fill: "#86efac", stroke: "#166534", "stroke-width": 1.6}, st);
    svg("ellipse", {cx: 0, cy: 0, rx: 3, ry: 13, fill: "#14532d"}, st);
    caption(pic, PX + 176, 372, t("A stoma: a pore between two guard cells"), {fill: "#334155"}, 13);
    const doing = peelTally && peelTally.surface === surface;
    if (done) rings.forEach(x => x.node.setAttribute("opacity", 1));
    anim = {node: pic, step(dt) {
      if (!doing || peelTally.done) return false;
      peelTally.el += dt * pace();
      const f = Math.min(1, peelTally.el / 3), xs = CX - RAD + f * 2 * RAD;
      let n = 0;
      rings.forEach(x => { if (x.x <= xs) { x.node.setAttribute("opacity", 1); n += 1; } });
      sweep.setAttribute("x", (xs - 11).toFixed(1)); sweep.setAttribute("opacity", f < 1 ? 0.35 : 0);
      tally.textContent = String(n);
      if (f >= 1) { finishPeel(); return false; }
      return true;
    }};
    startLoop();
  }
  function startPeel() {
    peelTally = {surface, el: 0, done: false};
    note = [w("Counting. Each stoma gets a ring as the line passes it."), {}];
    if (reduced()) { finishPeel(true); return; }
    drawBench("countpeel"); drawTask("countpeel");
    announce(t("Counting. Each stoma gets a ring as the line passes it."));
  }
  function finishPeel(quiet) {
    if (!peelTally) return;
    const s = peelNow(peelTally.surface);
    countedPeels[peelTally.surface] = true;
    note = [w("Counted the {surface}: {n} stomata in the field of view."), {surface: SURFACE_NAMES[s.surface], n: s.count}];
    peelTally = null;
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "countpeel" : null)); drawTask(key || (quiet ? "countpeel" : null)); drawTrack(); drawBar();
    announce(noteText());
  }
  function setSurface(sf, key) {
    if (busy()) return;
    surface = sf; note = null;
    drawBench(key); drawTask(key);
    announce(t("{surface} on the stage.", {surface: t(SURFACE_NAMES[sf])}));
  }
  function peelControls(parent) {
    const box = el("div", {class: "zsa-wp-controls"}, parent);
    const g1 = el("div", {class: "zsa-wp-toggle", role: "group", "aria-labelledby": "zsa-wp-surflabel"}, box);
    el("p", {class: "zsa-wp-legend", id: "zsa-wp-surflabel"}, g1, t("Leaf surface"));
    model.SURFACES.forEach(sf => button(t(SURFACE_NAMES[sf]), null, {"aria-pressed": surface === sf ? "true" : "false", class: "zsa-btn zsa-wp-togglebtn",
      "data-zsa-key": "surface:" + sf, disabled: busy() ? true : null}, g1, () => setSurface(sf, "surface:" + sf)));
    const row = el("div", {class: "zsa-wp-row"}, box);
    const done = !!countedPeels[surface];
    button(peelTally ? t("Counting") : done ? t("Counted") : t("Count stomata"), "count", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "countpeel",
      disabled: peelTally || done ? true : null}, row, startPeel);
  }
  function peelReadouts(parent) {
    const box = el("div", {class: "zsa-wp-readouts"}, parent);
    el("p", {class: "zsa-wp-readout", id: "zsa-wp-read-peel"}, box, countedPeels[surface]
      ? t("{surface}: {n} stomata in a field of view of 0.16 mm².", {surface: t(SURFACE_NAMES[surface]), n: peelNow().count})
      : t("{surface}: not counted yet.", {surface: t(SURFACE_NAMES[surface])}));
  }
  function peelTable(parent) {
    const wrap = el("div", {class: "zsa-wp-tablewrap", tabindex: "0", role: "region", "aria-labelledby": "zsa-wp-cap-peel"}, parent);
    const table = el("table", {class: "zsa-wp-table"}, wrap);
    el("caption", {id: "zsa-wp-cap-peel"}, table, t("Stomata in one field of view (0.16 mm²)"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Surface"), t("Stomata counted"), t("Density (per mm²)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    model.SURFACES.forEach(sf => {
      const s = peelNow(sf), row = el("tr", {}, body), done = !!countedPeels[sf];
      const shown = sf === "lower" ? ok(checks.dens) : ok(checks.densUp);
      el("th", {scope: "row"}, row, t(SURFACE_NAMES[sf]));
      el("td", {class: "zsa-wp-num"}, row, done ? String(s.count) : "?");
      el("td", {class: "zsa-wp-num"}, row, done && shown ? f0(s.density) : "?");
    });
    if (!(ok(checks.dens) && ok(checks.densUp))) el("p", {class: "zsa-wp-small zsa-wp-tablenote"}, wrap, t("Each density fills in when its step is right."));
  }

  // ---- Part 5's bench: the path of water ----
  // Typical values in bars, from soil to air: water moves down the staircase.
  const PATH = [[w("Soil"), -3], [w("Root"), -6], [w("Stem (xylem)"), -8], [w("Leaf"), -12], [w("Air (50% humidity)"), -950]];
  function pathFigure(parent) {
    const box = el("section", {class: "zsa-wp-graph", "aria-labelledby": "zsa-wp-path-title"}, parent);
    el("h3", {id: "zsa-wp-path-title"}, box, t("The path of water through a plant"));
    const desc = t("Typical water potentials: soil {a}, root {b}, stem {c}, leaf {d} and air at 50% humidity about {e} bars. Water moves from higher Ψ to lower Ψ, from the soil to the air.",
      {a: f0(-3), b: f0(-6), c: f0(-8), d: f0(-12), e: f0(-950)});
    const pic = svg("svg", {viewBox: "0 0 540 330", class: "zsa-wp-plot", role: "img", "aria-labelledby": "zsa-wp-path-desc"}, box);
    svg("title", {id: "zsa-wp-path-desc"}, pic, desc);
    svg("rect", {x: 0, y: 0, width: 540, height: 330, fill: "#f0fdfa"}, pic);
    svg("rect", {x: 0, y: 250, width: 540, height: 80, fill: "#a16207"}, pic);
    // A plant
    svg("path", {d: "M150 250V80", stroke: "#166534", "stroke-width": 8}, pic);
    [[150, 100, -150], [150, 110, -30], [150, 150, -160], [150, 158, -20]].forEach(([x, y, a]) => leaf(pic, x, y, a, 70));
    svg("path", {d: "M150 250l-30 40M150 250l0 50M150 250l30 38M135 272l-14 4M165 270l14 6", stroke: "#fef3c7", "stroke-width": 3}, pic);
    const boxes = [[220, 280], [220, 230], [220, 170], [220, 108], [220, 34]];
    PATH.forEach(([name, v], k) => {
      const [x, y] = boxes[k];
      svg("rect", {x, y: y - 20, width: 300, height: 40, rx: 8, fill: "#ffffff", stroke: "#0f766e", "stroke-width": 1.5}, pic);
      svg("text", {x: x + 12, y: y + 6, class: "zsa-wp-axislabel", fill: "#0f172a", "aria-hidden": "true"}, pic, t(name));
      svg("text", {x: x + 288, y: y + 6, "text-anchor": "end", class: "zsa-wp-axislabel", fill: "#0f172a", "aria-hidden": "true"}, pic, "Ψ ≈ " + f0(v) + " bar");
      if (k) svg("path", {d: `M${x - 18} ${boxes[k - 1][1] - 6}V${y + 8}`, stroke: "#1d4ed8", "stroke-width": 3, "marker-end": "url(#zsa-wp-pathtip)"}, pic);
    });
    const defs = svg("defs", {}, pic);
    const tip = svg("marker", {id: "zsa-wp-pathtip", viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto"}, defs);
    svg("path", {d: "M0 0L10 5L0 10Z", fill: "#1d4ed8"}, tip);
    el("p", {class: "zsa-wp-small", id: "zsa-wp-path-note"}, box, desc);
  }

  // ---- The bench ----
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    anim = null;
    el("h2", {class: "zsa-wp-benchtitle"}, bench, part === 5 ? t("Your results") : part === 4 ? t("Microscope: leaf peel") : part === 3 ? t("Potometer") : part === 2 ? t("Microscope: onion cells") : t("Dialysis bags"));
    const box = part < 5 ? el("div", {class: "zsa-wp-scenebox"}, bench) : null;
    if (part === 1) {
      drawBagsScene(el("div", {id: "zsa-wp-scenebox"}, box));
      bagReadouts(el("div", {id: "zsa-wp-reads"}, box));
      bagControls(box);
      bagTable(bench);
      bagGraph(bench);
    } else if (part === 2) {
      drawCellsScene(el("div", {id: "zsa-wp-scenebox"}, box));
      cellReadouts(el("div", {id: "zsa-wp-reads"}, box));
      cellControls(box);
      cellTable(bench);
      cellGraph(bench);
    } else if (part === 3) {
      drawPotometerScene(el("div", {id: "zsa-wp-scenebox"}, box));
      potReadouts(el("div", {id: "zsa-wp-reads"}, box));
      potControls(box);
      potTable(bench);
      potGraph(bench);
    } else if (part === 4) {
      drawPeelScene(el("div", {id: "zsa-wp-scenebox"}, box));
      peelReadouts(el("div", {id: "zsa-wp-reads"}, box));
      peelControls(box);
      peelTable(bench);
    } else {
      pathFigure(bench);
      potTable(bench);
    }
    if (keep) focusKey(keep);
    if (part === 1 && key === "soak") showBags();
  }

  // ---- The task card ----
  function drawTask(key) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-wp-eyebrow"}, task, t("Part {n} of 5", {n: part}));
    el("h2", {id: "zsa-wp-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepBags(task);
    else if (part === 2) stepCells(task);
    else if (part === 3) stepTrans(task);
    else if (part === 4) stepStomata(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-wp-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-wp-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-wp-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, text]) => {
      const lab = el("label", {class: "zsa-wp-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-wp-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, text);
    });
    const row = el("div", {class: "zsa-wp-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-wp-fb-" + o.id);
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  // A numeric choice: the labels are the values with a unit after them.
  const valued = (parent, id, legend, src, keys, notes, values, salt, after, unit) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, unit ? t(unit, {v: src[k]}) : src[k]]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values]})});
  const simple = (parent, id, legend, keys, labels, notes, salt, after, values) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, t(labels[k], values || {})]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values || {}]})});
  function known(parent, items) { const ul = el("ul", {class: "zsa-wp-known"}, parent); items.forEach(x => el("li", {}, ul, x)); }
  function stepNote(task) { if (note) el("p", {class: "zsa-wp-note", id: "zsa-wp-note"}, task, noteText()); }
  const BARS = w("{v} bars"), MOLAR = w("{v} M"), RATE = w("{v} mL/(min·m²)"), DENSITY = w("{v} stomata per mm²");

  // ---- Part 1: dialysis bags ----
  const PSI_NOTES = {
    celsius: w("Use the temperature in kelvin: {T} + 273 = {K} K."),
    positive: w("Keep the minus sign: dissolved solute lowers the water potential below that of pure water (0)."),
    ionSucrose: w("Sucrose does not split apart in water, so i = 1."),
    ionSalt: w("NaCl splits into two ions, Na⁺ and Cl⁻, so i = 2.")
  };
  const psiNotes = (right, salt) => ({right, celsius: PSI_NOTES.celsius, positive: PSI_NOTES.positive, ion: salt ? PSI_NOTES.ionSalt : PSI_NOTES.ionSucrose});
  const DIR_NOTES = {
    into: w("Right. Bag D gained {dm} g. Its {ci} M NaCl makes {cp} M of particles, more than the beaker's {co} M sucrose, so the bag has the lower Ψ and water moved in."),
    molar: w("Look at the mass: Bag D gained {dm} g. Compare water potential, not molarity: NaCl makes two particles for each formula unit."),
    none: w("The tubing keeps the salt in, but water still crosses. Bag D's mass changed by {dm} g."),
    lowhigh: w("Water moves from higher Ψ to lower Ψ, not the other way. And Bag D gained mass, so water moved in.")
  };
  const EQ_NOTES = {
    equal: w("Right. {ci} M NaCl makes {cp} M of particles, the same as the {co} M sucrose outside. The two sides have the same Ψ, so water crosses both ways equally: no net movement."),
    blocked: w("Water crosses the tubing in every bag. In Bag C it crosses both ways at the same rate."),
    react: w("Salt and sugar do not react. Compare the particles on each side: {cp} M inside and {co} M outside."),
    short: w("Bags A, B and D changed in the same 30 minutes. Bag C did not, because both sides have the same Ψ.")
  };
  function stepBags(task) {
    el("p", {}, task, t("Each bag is a tube of dialysis tubing, tied at both ends. Water crosses the tubing, but sucrose and salt do not. Each bag was weighed, then put in a beaker for 30 minutes."));
    el("p", {class: "zsa-wp-small"}, task, t("Ψ = ΨP + ΨS and ΨS = −iCRT, with R = 0.0831 L·bar/(mol·K) and T in kelvin. The bags are loose and the beakers are open, so ΨP = 0 and Ψ = ΨS. Room temperature: {T} °C.", {T: run.temp}));
    const A = model.bagContents(run, "A"), D = model.bagContents(run, "D"), st = model.bagSteps(run);
    const vals = {T: run.temp, K: K()};
    stepNote(task);
    valued(task, "outA", t("Step 1. Bag A's beaker holds {c} M sucrose. What is its solute potential at {T} °C?", {c: f2(A.outside.c), T: run.temp}), st.outA, ["right", "celsius", "positive", "ion"],
      psiNotes(w("Right. ΨS = −iCRT = −(1)({c})(0.0831)({K}) = {value} bars. Sucrose does not ionize, so i = 1."), false), Object.assign({c: f2(A.outside.c), value: st.outA.right}, vals), 11, "check-inD", BARS);
    if (!ok(checks.outA)) { el("p", {class: "zsa-wp-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "inD", t("Step 2. Bag D holds {c} M NaCl. What is the solute potential inside it?", {c: f2(D.inside.c)}), st.inD, ["right", "celsius", "positive", "ion"],
      psiNotes(w("Right. NaCl splits into Na⁺ and Cl⁻, so i = 2: ΨS = −(2)({c})(0.0831)({K}) = {value} bars."), true), Object.assign({c: f2(D.inside.c), value: st.inD.right}, vals), 12, "check-dirD", BARS);
    if (!ok(checks.inD)) return;
    if (!soaked) { el("p", {class: "zsa-wp-note"}, task, t("Soak the bags to open steps 3 and 4.")); return; }
    const bD = bagNow("D"), bC = bagNow("C");
    const dv = {dm: bD.dm.toFixed(2), ci: f2(D.inside.c), cp: f2(2 * D.inside.c), co: f2(D.outside.c)};
    simple(task, "dirD", t("Step 3. Bag D's beaker has {co} M sucrose, a higher molarity than the bag's {ci} M NaCl. Which way did water move, and why?", dv), ["into", "molar", "none", "lowhigh"],
      {into: w("Into the bag: NaCl makes two particles, so the bag has the lower water potential"), molar: w("Out of the bag: the beaker has the higher molarity"),
        none: w("Neither way: the tubing keeps the salt in"), lowhigh: w("Out of the bag: water moves from lower Ψ to higher Ψ")}, DIR_NOTES, 13, "check-eqC", dv);
    if (!ok(checks.dirD)) return;
    const C = model.bagContents(run, "C");
    const cv = {dm: (bC.dm > 0 ? "+" : "") + bC.dm.toFixed(2), ci: f2(C.inside.c), cp: f2(2 * C.inside.c), co: f2(C.outside.c)};
    simple(task, "eqC", t("Step 4. Bag C's mass hardly changed ({dm} g). Why?", cv), ["equal", "blocked", "react", "short"],
      {equal: w("Both sides have the same water potential: the NaCl makes as many particles as the sucrose"), blocked: w("Water cannot cross the tubing when salt is inside"),
        react: w("The salt and the sugar react and cancel out"), short: w("30 minutes is too short for water to move")}, EQ_NOTES, 14, "next", cv);
    if (partDone(1)) nextPart(task, 2, t("Water moves toward the lower water potential, and Ψ depends on the number of dissolved particles, not only on molarity. Next, find the water potential of real cells."));
  }

  // ---- Part 2: onion cells ----
  const C50_NOTES = {
    right: w("Right. 50% falls between {lo} M ({plo}%) and {hi} M ({phi}%), so the 50% point is about {value} M NaCl."),
    lower: w("At {lo} M only {plo}% of the cells had plasmolyzed. Estimate between the two slides where the share passes 50%."),
    upper: w("At {hi} M already {phi}% had plasmolyzed, more than half. The 50% point is between {lo} M and {hi} M."),
    half: w("Do not halve the concentration here. Read the NaCl concentration at 50%; i = 2 goes in the next step.")
  };
  const TURGOR_NOTES = {
    right: w("Right. Ψ = ΨP + ΨS = 0, so ΨP = −ΨS = {value} bars. This pressure keeps the cells firm, and the wall keeps them from bursting."),
    zero: w("ΨP is 0 only in a limp cell. In distilled water the cells are firm: Ψ = ΨP + ΨS = 0, so ΨP = −ΨS."),
    neg: w("Pressure potential in a firm plant cell is positive: the wall pushes back on the cell."),
    double: w("Ψ = ΨP + ΨS = 0, so ΨP is the same size as ΨS, not twice it.")
  };
  function stepCells(task) {
    el("p", {}, task, t("Red onion epidermis, one cell thick, sits on seven slides of NaCl solution. The red pigment is in each cell's vacuole, so you can see the cell shrink. A cell has plasmolyzed when it has lost so much water that its membrane pulls away from the cell wall."));
    el("p", {class: "zsa-wp-small"}, task, t("Count the plasmolyzed cells on every slide. When half of the cells have plasmolyzed, the solution's Ψ equals the cells' ΨS, with ΨP = 0."));
    const row = el("div", {class: "zsa-wp-row"}, task);
    button(t("Show the 0 M slide"), null, {"data-zsa-key": "preset:c", class: "zsa-btn zsa-wp-preset"}, row, () => setSlide(0, "preset:c"));
    stepNote(task);
    const n = model.SLIDES.filter((c, k) => countedSlides[k]).length;
    el("p", {class: "zsa-wp-small"}, task, t("Slides counted: {n} of 7.", {n}));
    if (n < 7) { el("p", {class: "zsa-wp-note"}, task, t("Count all seven slides to open steps 1 to 3.")); return; }
    const cs = model.cellSteps(run), c = cellCache, lo = model.SLIDES.indexOf(c.lo), hi = model.SLIDES.indexOf(c.hi);
    const v = {lo: f2(c.lo), hi: f2(c.hi), plo: f0(c.slides[lo].pct), phi: f0(c.slides[hi].pct), value: cs.c50.right};
    valued(task, "c50", t("Step 1. At about what NaCl concentration have half of the cells plasmolyzed?"), cs.c50, ["right", "lower", "upper", "half"], C50_NOTES, v, 21, "check-psiCell", MOLAR);
    if (!ok(checks.c50)) { el("p", {class: "zsa-wp-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "psiCell", t("Step 2. At that concentration, the cells' Ψ equals the solution's Ψ and ΨP = 0. What is the cells' solute potential, ΨS, at {T} °C?", {T: run.temp}), cs.psi,
      ["right", "celsius", "positive", "ion"], psiNotes(w("Right. ΨS = −iCRT = −(2)({c})(0.0831)({K}) = {value} bars, so the cells' sap has about the same solute potential as {c} M NaCl."), true),
      {c: cs.c50.right, value: cs.psi.right, T: run.temp, K: K()}, 22, "check-turgor", BARS);
    if (!ok(checks.psiCell)) return;
    valued(task, "turgor", t("Step 3. On the 0 M slide (distilled water) the cells take up water until their Ψ = 0. What is their pressure potential, ΨP?"), cs.turgor, ["right", "zero", "neg", "double"],
      TURGOR_NOTES, {value: cs.turgor.right}, 23, "next", BARS);
    if (partDone(2)) nextPart(task, 3, t("Plant cells pull in water by their solute potential and are kept firm by their pressure potential. Next, follow water out through the leaves of a whole plant."));
  }

  // ---- Part 3: transpiration ----
  const RATE_NOTES = {
    right: w("Right. Rate = {v} mL ÷ 30 min ÷ {a} m² = {value} mL/(min·m²). Dividing by leaf area lets you compare plants of different sizes."),
    notime: w("Divide by the time too: the rate is per minute."),
    noarea: w("That is mL per minute for the whole shoot. Divide by the leaf area, {a} m², too."),
    hours: w("Use the time in minutes, 30 min, not hours.")
  };
  const MOST_NOTES = {
    fan: w("Right. The fan raised the rate from {room} to {fan} mL/(min·m²). Moving air carries away the humid air next to the leaves, so the air at the leaf surface stays dry and its Ψ stays very low."),
    lamp: w("The lamp raised the rate to {lamp} mL/(min·m²), but the fan raised it more, to {fan}."),
    bag: w("The plastic bag lowered the rate, to {humid} mL/(min·m²)."),
    push: w("The fan did raise the rate the most, to {fan} mL/(min·m²), but not by pushing water into the stem. It dries the air at the leaf surface.")
  };
  const HUMID_NOTES = {
    moist: w("Right. Water vapor builds up in the bag, so the air around the leaves has a higher (less negative) Ψ. The gradient from leaf to air is smaller, so less water leaves."),
    dark: w("The bag is clear, so light still reaches the leaves. Look at the air inside the bag: it is humid."),
    closed: w("The rate did not fall to 0, so water still left the leaves. The air in the bag is humid."),
    cold: w("The bag does not cool the leaves. It traps water vapor, so the air around the leaves is humid.")
  };
  const JELLY_NOTES = {
    lower: w("Right. Jelly on the lower surfaces cut the rate to {low}, but jelly on the upper surfaces only to {up} mL/(min·m²). Most of the water leaves through the lower surface, so most stomata must be there."),
    upper: w("Jelly on the upper surfaces hardly changed the rate. Blocking the lower surfaces cut it much more."),
    soak: w("Petroleum jelly does not soak up water. It seals the surface it covers, so water vapor cannot leave through those stomata."),
    same: w("Compare the two rates: {low} and {up} mL/(min·m²). Blocking the lower surfaces cut the rate much more.")
  };
  function stepTrans(task) {
    el("p", {}, task, t("A leafy shoot is sealed into a potometer: a tube of water joined to a 1.0 mL pipette. As the leaves lose water vapor through their stomata (transpiration), the shoot pulls up water and the bubble in the pipette moves. The pipette is read every 3 minutes for 30 minutes."));
    const a = (run.squares / 10000).toFixed(4);
    el("p", {class: "zsa-wp-small"}, task, t("Leaf area: {n} squares of 1 cm² = {a} m². Room air is the control.", {n: run.squares, a}));
    const row = el("div", {class: "zsa-wp-row"}, task);
    button(t("Show room air"), null, {"data-zsa-key": "preset:r", class: "zsa-btn zsa-wp-preset"}, row, () => setCondition("room", "preset:r"));
    stepNote(task);
    if (!ran.room) { el("p", {class: "zsa-wp-note"}, task, t("Run room air to open step 1.")); return; }
    const room = transNow("room"), st = model.transSteps(room);
    known(task, [t("Water taken up: {v} mL", {v: room.v30.toFixed(2)}), t("Time: 30 min"), t("Leaf area: {a} m²", {a})]);
    valued(task, "rate", t("Step 1. What is the rate of transpiration in room air, in mL/(min·m²)?"), st, ["right", "notime", "noarea", "hours"], RATE_NOTES,
      {v: room.v30.toFixed(2), a, value: st.right}, 31, "check-most", RATE);
    if (!ok(checks.rate)) { el("p", {class: "zsa-wp-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    const sec = el("section", {class: "zsa-wp-xcard", "aria-labelledby": "zsa-wp-cond-title"}, task);
    el("h3", {id: "zsa-wp-cond-title"}, sec, t("Change one condition at a time"));
    el("p", {}, sec, t("Run the fan, the lamp and the plastic bag. Then run petroleum jelly on the lower surfaces and on the upper surfaces."));
    const need = ["fan", "lamp", "humid"];
    el("p", {class: "zsa-wp-small"}, sec, t("Conditions run: {n} of 6.", {n: model.CONDITIONS.filter(c => ran[c]).length}));
    if (!need.every(c => ran[c])) { el("p", {class: "zsa-wp-note"}, sec, t("Run the fan, the lamp and the plastic bag to open steps 2 and 3.")); return; }
    const r2 = c => f2(transNow(c).perArea);
    const v = {room: r2("room"), fan: r2("fan"), lamp: r2("lamp"), humid: r2("humid"), low: r2("jellyLow"), up: r2("jellyUp")};
    simple(sec, "most", t("Step 2. Which condition raised the rate the most, and why?"), ["fan", "lamp", "bag", "push"],
      {fan: w("The fan: moving air carries away the humid air next to the leaves"), lamp: w("The lamp: light always speeds up transpiration the most"),
        bag: w("The plastic bag: it keeps the leaves warm"), push: w("The fan: the wind pushes water into the stem")}, MOST_NOTES, 32, "check-humid", v);
    if (!ok(checks.most)) return;
    simple(sec, "humid", t("Step 3. In the plastic bag the rate fell to {humid} mL/(min·m²). Why?", v), ["moist", "dark", "closed", "cold"],
      {moist: w("The air in the bag is humid, so the gradient in Ψ from leaf to air is smaller"), dark: w("The bag blocks the light"),
        closed: w("All of the stomata close, so no water leaves"), cold: w("The bag cools the leaves")}, HUMID_NOTES, 33, "check-jelly", v);
    if (!ok(checks.humid)) return;
    if (!(ran.jellyLow && ran.jellyUp)) { el("p", {class: "zsa-wp-note"}, sec, t("Run both petroleum jelly conditions to open step 4.")); return; }
    simple(sec, "jelly", t("Step 4. Jelly on the lower surfaces cut the rate to {low} mL/(min·m²); jelly on the upper surfaces, to {up}. What does that tell you?", v), ["lower", "upper", "soak", "same"],
      {lower: w("Most of the water leaves through the lower surface, where most stomata are"), upper: w("Most stomata are on the upper surface"),
        soak: w("The jelly soaks up water from the leaves"), same: w("Both surfaces lose about the same amount of water")}, JELLY_NOTES, 34, "next", v);
    if (partDone(3)) nextPart(task, 4, t("Transpiration pulls water up from the roots. Moving air and light speed it up, humid air slows it, and sealing the stomata stops most of it. Next, count the stomata on each surface."));
  }

  // ---- Part 4: stomata ----
  const DENS_NOTES = {
    right: w("Right. Density = {n} ÷ 0.16 mm² = {value} stomata per mm²."),
    times: w("Divide by the area of the field, do not multiply: density is stomata per mm²."),
    diam: w("Use the field's area, 0.16 mm², not its diameter."),
    raw: w("That is the count in one field. Divide by the field's area, 0.16 mm², to get stomata per mm².")
  };
  const WHY_NOTES = {
    shade: w("Right. The lower surface is shaded and cooler, so open stomata there lose less water while still letting in CO₂."),
    gravity: w("Water vapor leaves by diffusion, not by gravity."),
    co2: w("CO₂ can enter through stomata on either surface. The lower surface is shaded and cooler, so it loses less water."),
    light: w("Stomata do not block light from the cells below. The lower surface is shaded and cooler, so it loses less water.")
  };
  function stepStomata(task) {
    el("p", {}, task, t("Clear nail polish painted on a leaf dries into a peel that keeps the shape of the leaf's surface. Under the microscope each stoma is a pore between two guard cells."));
    el("p", {class: "zsa-wp-small"}, task, t("The field of view at 40× is a circle 0.45 mm across, with an area of 0.16 mm². Count both surfaces."));
    const row = el("div", {class: "zsa-wp-row"}, task);
    button(t("Show the lower surface"), null, {"data-zsa-key": "preset:l", class: "zsa-btn zsa-wp-preset"}, row, () => setSurface("lower", "preset:l"));
    stepNote(task);
    if (!countedPeels.lower) { el("p", {class: "zsa-wp-note"}, task, t("Count the lower surface to open step 1.")); return; }
    const lo = peelNow("lower"), sl = model.peelSteps(lo);
    valued(task, "dens", t("Step 1. You counted {n} stomata on the lower surface. What is the stomatal density, in stomata per mm²?", {n: lo.count}), sl, ["right", "times", "diam", "raw"], DENS_NOTES,
      {n: lo.count, value: sl.right}, 41, "check-densUp", DENSITY);
    if (!ok(checks.dens)) { el("p", {class: "zsa-wp-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    if (!countedPeels.upper) { el("p", {class: "zsa-wp-note"}, task, t("Count the upper surface to open step 2.")); return; }
    const up = peelNow("upper"), su = model.peelSteps(up);
    valued(task, "densUp", t("Step 2. You counted {n} stomata on the upper surface. What is its stomatal density, in stomata per mm²?", {n: up.count}), su, ["right", "times", "diam", "raw"], DENS_NOTES,
      {n: up.count, value: su.right}, 42, "check-why", DENSITY);
    if (!ok(checks.densUp)) return;
    simple(task, "why", t("Step 3. This leaf, like most leaves, has far more stomata on its lower surface. Why is that a good place for them?"), ["shade", "gravity", "co2", "light"],
      {shade: w("The lower surface is shaded and cooler, so less water is lost"), gravity: w("Gravity pulls water vapor down and out of the leaf"),
        co2: w("CO₂ can only enter from below"), light: w("Stomata on top would block the light")}, WHY_NOTES, 43, "next");
    if (partDone(4)) nextPart(task, 5, t("Stomata let CO₂ in and water vapor out. Most are on the shaded lower surface, where less water is lost. Next, explain what the fan did."));
  }

  // ---- Part 5: claim, evidence and reasoning ----
  function spec() {
    const r2 = c => f2(transNow(c).perArea);
    return {
      claim: {text: w("The fan {effect} the rate of transpiration."), fixed: {},
        blanks: {effect: [["raised", w("raised")], ["lowered", w("lowered")], ["same", w("did not change")]]}},
      evidence: {text: w("With the fan the shoot took up water at {fan} mL/(min·m²), compared with {room} mL/(min·m²) in room air."),
        fixed: {room: r2("room")},
        blanks: {fan: [["right", r2("fan")], ["lamp", r2("lamp")], ["humid", r2("humid")]]}},
      reasoning: {text: w("Water moves from {dir}. Moving air carries away the {what} next to the leaf, so the air at the leaf surface keeps a {air} water potential. The gradient from leaf to air stays {grad}, so water vapor diffuses out through the {exit} faster."),
        fixed: {},
        blanks: {dir: [["down", w("higher to lower water potential")], ["up", w("lower to higher water potential")], ["press", w("lower to higher pressure")]],
          what: [["humid", w("humid air")], ["cold", w("cold air")], ["co2", w("carbon dioxide")]],
          air: [["low", w("very low (very negative)")], ["high", w("high (close to 0)")], ["zero", w("zero")]],
          grad: [["steep", w("steep")], ["small", w("small")], ["flat", w("flat")]],
          exit: [["stomata", w("stomata")], ["roots", w("roots")], ["cuticle", w("cuticle")]]},
        right: {dir: "down", what: "humid", air: "low", grad: "steep", exit: "stomata"}}
    };
  }
  const BLANK_NAMES = {effect: w("Word bank: what the fan did"), fan: w("Word bank: the fan's rate"), dir: w("Word bank: which way water moves"),
    what: w("Word bank: what the moving air carries away"), air: w("Word bank: the air's water potential"), grad: w("Word bank: the gradient"), exit: w("Word bank: where water vapor leaves")};
  const isNumber = text => /^[0-9]/.test(text);
  function word(section, name, value) {
    const o = value ? section.blanks[name].find(x => x[0] === value) : null;
    if (!o) return kit.BLANK;
    return isNumber(o[1]) ? o[1] : t(o[1]);
  }
  function sentence(s, section) {
    const values = Object.assign({}, s[section].fixed);
    Object.keys(s[section].blanks).forEach(name => { values[name] = word(s[section], name, cer.picks[name]); });
    return t(s[section].text, values);
  }
  const REASON_NOTES = {dir: w("Water always moves from higher Ψ to lower Ψ: from the soil, up through the plant, to the air."),
    what: w("Water vapor builds up in still air next to the leaf. Moving air carries that humid air away."),
    air: w("Dry air has a very negative water potential, far below the leaf's."),
    grad: w("A big difference in Ψ between leaf and air is a steep gradient, and a steep gradient moves water faster."),
    exit: w("Water vapor leaves the leaf through its stomata; the cuticle is waxy and holds water in.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["effect"])) res.claim = {ok: false, text: w("Choose what the fan did.")};
    else res.claim = p.effect === "raised" ? {ok: true} : {ok: false, text: w("Compare the fan's rate with room air's in part 3.")};
    if (missing(["fan"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else res.evidence = p.fan === "right" ? {ok: true} : {ok: false, text: w("Use the fan's rate from your part 3 table.")};
    const rnames = Object.keys(s.reasoning.blanks);
    if (missing(rnames)) res.reasoning = {ok: false, text: w("Fill every blank in the reasoning.")};
    else {
      const off = rnames.find(n => p[n] !== s.reasoning.right[n]);
      res.reasoning = off ? {ok: false, text: REASON_NOTES[off]} : {ok: true};
    }
    res.all = res.claim.ok && res.evidence.ok && res.reasoning.ok;
    return res;
  }
  function builder(parent) {
    const s = spec(), res = cer.result || {};
    const box = el("section", {class: "zsa-wp-builder", "aria-labelledby": "zsa-wp-cer-title"}, parent);
    el("h3", {id: "zsa-wp-cer-title"}, box, t("How does a fan change the rate of transpiration, and why?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-wp-cer"}, box);
      const h = el("p", {class: "zsa-wp-cer-head"}, sec);
      el("span", {class: "zsa-wp-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-wp-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-wp-cer-mark zsa-wp-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-wp-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, isNumber(text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-wp", legend: t(BLANK_NAMES[name]), name: "zsa-wp-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-wp-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-wp-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your part 3 results and the path of water on the bench."));
    if (!(ran.room && ran.fan)) el("p", {class: "zsa-wp-note"}, task, t("Run room air and the fan in part 3 first, so the bench shows their results."));
    builder(task);
    if (!partDone(5)) return;
    const box = el("div", {class: "zsa-wp-done"}, task);
    el("p", {}, box, t("Water moves from higher to lower water potential: from a solution into a cell, from the soil into a root, and from a leaf into the air. Anything that changes Ψ on one side changes how fast water moves."));
    el("p", {class: "zsa-wp-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-wp", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-wp-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Water Potential and Transpiration Lab")], [t("Run number (seed)"), String(seed)], [t("Room temperature"), run.temp + " °C"]];
    model.BAGS.forEach(n => {
      const b = bagNow(n);
      rows.push([t(BAG_NAMES[n]), solText(b.inside) + " / " + solText(b.outside) + ": " + b.m0.toFixed(2) + " g" + (soaked ? " → " + b.m1.toFixed(2) + " g (" + (b.pct > 0 ? "+" : "") + f1(b.pct) + "%)" : "")]);
    });
    model.SLIDES.forEach((c, k) => { if (countedSlides[k]) rows.push([slideName(k), t("{n} of 50 plasmolyzed", {n: cellCache.slides[k].count})]); });
    if (ok(checks.c50)) rows.push([t("50% plasmolysis"), f3(cellCache.c50) + " M NaCl"]);
    if (ok(checks.psiCell)) rows.push([t("Cells' ΨS"), model.cellSteps(run).psi.right + " bar"]);
    model.CONDITIONS.forEach(c => {
      if (!ran[c]) return;
      const s = transNow(c);
      rows.push([t(CONDITION_NAMES[c]), s.v30.toFixed(2) + " mL" + (ok(checks.rate) ? "; " + f2(s.perArea) + " mL/(min·m²)" : "")]);
    });
    model.SURFACES.forEach(sf => {
      if (!countedPeels[sf]) return;
      const s = peelNow(sf), shown = sf === "lower" ? ok(checks.dens) : ok(checks.densUp);
      rows.push([t(SURFACE_NAMES[sf]), t("{n} stomata", {n: s.count}) + (shown ? "; " + f0(s.density) + " / mm²" : "")]);
    });
    const s = spec(), done = cer.result && cer.result.all;
    rows.push([t("Claim"), done ? sentence(s, "claim") : kit.BLANK]);
    rows.push([t("Evidence"), done ? sentence(s, "evidence") : kit.BLANK]);
    rows.push([t("Reasoning"), done ? sentence(s, "reasoning") : kit.BLANK]);
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + seed)]);
    return rows;
  }

  // ---- Whole page ----
  function render() { drawBar(); drawTrack(); drawBench(); drawTask(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-wp-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-wp:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away. The Lab check asks about Bag D's beaker,
  // the 0.25 M slide, the fan's rate, the ratio of the two surfaces and the lamp, none of which the page's steps check.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing, opens the question's part and puts
  // the question's bag, slide, condition or surface on the bench. Results and answers already made in that run are
  // kept. Nothing is soaked, counted or run, and no answer is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    soaking = null; cellTally = null; going = null; peelTally = null;
    if (s.bag) bagName = s.bag;
    if (s.slide !== undefined) slide = s.slide;
    if (s.condition) condition = s.condition;
    if (s.surface) surface = s.surface;
    note = null;
    render();
  }
  root.addEventListener("zsa-wp:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
