(function () {
  "use strict";
  // Circular Motion and Gravity Lab: the page. Three benches, each an animated scene:
  //   The whirl bench: Puck X glides around a circle on an air table. Its string runs through a hole in the middle to a
  //   hanging mass, and a light gate times one revolution. Arrows on the puck show its velocity (along the circle) and
  //   the net force (toward the center).
  //   The loop bench: Cart X rolls down a ramp and around a vertical loop. A speed gate and a force sensor at the top
  //   read v and N. Arrows on the cart show its weight and the normal force, which changes all the way around. Let go
  //   too low and the cart leaves the track before the top.
  //   The orbit bench: a satellite circles Planet X, and a time-lapse timer reads one orbit in hours.
  // Five parts:
  //   Part 1, Whirl: v = 2πr ÷ T, a_c = v² ÷ r, Puck X's mass from m_h g = Ma_c, and from a graph of m_h g against a_c.
  //   Part 2, Loop: the speed at the top from energy, Cart X's mass from N + mg = mv² ÷ R, the lowest release height,
  //   and Cart X's mass from a graph of N against v².
  //   Part 3, Orbit: v from the period, Planet X's mass from GMm ÷ r² = mv² ÷ r, the satellite's mass cancels, Kepler's
  //   third law, and Planet X's mass from a graph of T² against r³.
  //   Part 4, Forces: four pictures (the string breaks, the top and bottom of the loop, the orbit).
  //   Part 5, Explain it: a claim, evidence and reasoning builder (word banks) on why the period does not depend on the
  //   satellite's mass.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same Puck X, Cart X and Planet X.
  // The animation only shows what the numbers say: every reading is also in the readouts and the tables, and with
  // reduced motion a whirl, a loop run or an orbit ends at once.
  const root = document.querySelector('[data-zsa-activity="circular-gravity-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-cg:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-cg:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-cg-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/physics-1/unit-2-force-and-translational-dynamics/2-9-circular-motion/";
  const ACTIVITY = "https://activities.zornscience.org/circular-gravity-lab/";
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const G = model.G;
  const TAU = 2 * Math.PI;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-cg-runbar", "zsa-cg-track", "zsa-cg-bench", "zsa-cg-task", "zsa-cg-live", "zsa-cg-check"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  // Symbols are written m_h, a_c, F_net and F_g in the text. On the page the part after the underscore is a subscript
  // (<sub> in HTML, a lowered tspan in SVG). Titles, labels, announcements and copied data drop the underscore (mh, ac),
  // since they are read or pasted as plain text.
  const SUBS = /([A-Za-z]+)_([A-Za-z]+)/g;
  const plain = text => String(text).replace(SUBS, "$1$2");
  function rich(node, text, inSvg) {
    const s = String(text);
    if (!s.includes("_")) { node.textContent = s; return; }
    node.textContent = "";
    let at = 0;
    for (const m of s.matchAll(SUBS)) {
      node.append(s.slice(at, m.index) + m[1]);
      if (inSvg) {
        node.append(svg("tspan", {"baseline-shift": "sub", "font-size": "75%"}, null, m[2]));
      } else node.append(el("sub", {}, null, m[2]));
      at = m.index + m[0].length;
    }
    node.append(s.slice(at));
  }
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : key.startsWith("aria-") ? plain(value) : value); });
    if (text !== undefined && text !== null) rich(node, text, false);
    if (parent) parent.append(node);
    return node;
  }
  function svg(tag, attrs, parent, text) {
    const node = document.createElementNS(SVG, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined) node.setAttribute(key, String(value)); });
    if (text !== undefined && text !== null) { if (tag === "title") node.textContent = plain(text); else rich(node, text, true); }
    if (parent) parent.append(node);
    return node;
  }
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    arrow: "M5 12h13M13 6l6 6-6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    pin: "M12 4v16M7 9l5-5 5 5",
    play: "M7 5l12 7-12 7Z",
    spin: "M20 12a8 8 0 1 1-3-6.2M20 4v5h-5",
    copy: "M9 9h10v11H9zM5 15V4h10",
    slow: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-cg-icon", "aria-hidden": "true", focusable: "false"}, parent);
    svg("path", {d: ICONS[name], fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"}, node);
    return node;
  }
  // Keep the initiating button programmatically focusable across redraws.
  // While unavailable it has no click handler and is skipped by Tab.
  function runButton(label, iconName, attrs, parent, onClick) {
    if (attrs.disabled) {
      delete attrs.disabled;
      attrs["aria-disabled"] = "true";
      attrs.tabindex = "-1";
      onClick = null;
    }
    return button(label, iconName, attrs, parent, onClick);
  }
  function button(label, iconName, attrs, parent, onClick) {
    const node = el("button", Object.assign({type: "button", class: "zsa-btn"}, attrs || {}), parent);
    if (iconName) icon(iconName, node);
    el("span", {}, node, label);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = plain(text); }); }
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch.
  const say = note => note ? t(note[0], note[1] || {}) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-cg-feedback zsa-cg-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-cg-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }
  const fx = (x, n) => model.fix(x, n || 3);
  // Orbit radii are written 2.0 × 10⁷ m (two figures, as set on the bench); computed values use model.sci (three).
  const r7 = r => r.toFixed(1) + " × 10⁷ m";
  const kgText = g => (g / 1000).toFixed(3) + " kg";

  // ---- State ----
  // whirlSet: the hanging mass and the radius; spin: the last whirl; whirls: part 1's recorded trials.
  // loopSet: the release height; drop: the last loop run; loops: part 2's recorded trials.
  // orbitSet: the orbit radius and the satellite; trip: the last orbit; orbits: part 3's recorded trials.
  // situation: part 4's picture; checks: every multiple-choice answer; cer: part 5's word banks; slow: slow motion.
  let seed, run, part = 1, confirmNew = false, slow = false;
  const whirlSet = {m: 100, r: 40}, loopSet = {h: 100}, orbitSet = {r: 2.0, sat: 100};
  let whirls, whirlNote, spin, loops, loopNote, drop, orbits, orbitNote, trip, checks, cer, situation;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    whirls = []; loops = []; orbits = [];
    checks = {v: blankAnswer(), a: blankAnswer(), M: blankAnswer(), radius: blankAnswer(), puck: blankAnswer(),
      vtop: blankAnswer(), mass: blankAnswer(), lowest: blankAnswer(), cart: blankAnswer(),
      ov: blankAnswer(), planetM: blankAnswer(), sat: blankAnswer(), kepler: blankAnswer(), planet: blankAnswer(),
      fA: blankAnswer(), fB: blankAnswer(), fC: blankAnswer(), fD: blankAnswer()};
    cer = {picks: {}, result: null};
    whirlNote = null; loopNote = null; orbitNote = null; spin = null; drop = null; trip = null;
    situation = "A";
  }
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const ok = a => !!(a && a.result && a.result.ok);
  const partDone = n => n === 1 ? ["v", "a", "M", "radius", "puck"].every(k => ok(checks[k]))
    : n === 2 ? ["vtop", "mass", "lowest", "cart"].every(k => ok(checks[k]))
      : n === 3 ? ["ov", "planetM", "sat", "kepler", "planet"].every(k => ok(checks[k]))
        : n === 4 ? ["fA", "fB", "fC", "fD"].every(k => ok(checks[k]))
          : !!(cer.result && cer.result.all);

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-cg-barinfo"}, bar);
    el("p", {class: "zsa-cg-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-cg-barmeta"}, info, t("Every run has its own Puck X, Cart X and Planet X."));
    const side = el("div", {class: "zsa-cg-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-cg-confirm", id: "zsa-cg-confirm"}, side, t("A new run gives a new Puck X, Cart X and Planet X, and clears your trials and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-cg-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Slow motion"), "slow", {class: "zsa-btn zsa-cg-slow", "aria-pressed": slow ? "true" : "false", "data-zsa-key": "slow"}, side, () => {
        slow = !slow; drawBar();
        if (part === 3) drawBench(); // the orbit's time-lapse note
        focusKey("slow");
        announce(slow ? t("Slow motion is on: whirls, loop runs and orbits play at one fifth of their speed.") : t("Slow motion is off."));
      });
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const work = whirls.length || loops.length || orbits.length || Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length;
        if (!work) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. Puck X, Cart X and Planet X are new, and your trials and answers are cleared."));
    $("task-title").focus();
  }
  const pace = () => slow ? 0.2 : 1;

  // ---- Progress track: five parts, each a button ----
  const PARTS = {1: w("Whirl"), 2: w("Loop"), 3: w("Orbit"), 4: w("Forces"), 5: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4, 5].forEach(n => {
      const li = el("li", {class: "zsa-cg-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-cg-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-cg-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-cg-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    whirlNote = null; loopNote = null; orbitNote = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 5", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Animation ----
  // One loop moves whatever the scene on the page has: the puck, the cart or the satellite. The scene keeps its moving
  // parts in `anim`; drawing a new scene replaces them. A scene with nothing left to move sleeps.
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
  function radial(defs, id, stops, cx, cy) {
    const g = svg("radialGradient", {id, cx: cx === undefined ? 0.5 : cx, cy: cy === undefined ? 0.5 : cy, r: 0.6}, defs);
    stops.forEach(([o, c, a]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": a === undefined ? 1 : a}, g));
  }
  function backdrop(pic, W, H, floor, prefix) {
    const defs = svg("defs", {}, pic);
    gradient(defs, prefix + "-wall", [[0, "#1f2a52"], [1, "#0f1530"]]);
    gradient(defs, prefix + "-bench", [[0, "#5a4330"], [1, "#33251a"]]);
    gradient(defs, prefix + "-steel", [[0, "#e2e8f0"], [0.5, "#94a3b8"], [1, "#475569"]], 1, 0);
    gradient(defs, prefix + "-brass", [[0, "#fde68a"], [0.5, "#d4a72c"], [1, "#8a6512"]]);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "url(#" + prefix + "-wall)"}, pic);
    for (let x = 0; x < W; x += 40) svg("path", {d: "M" + x + " 0V" + floor, stroke: "#ffffff", "stroke-opacity": 0.035}, pic);
    svg("rect", {x: 0, y: floor, width: W, height: H - floor, fill: "url(#" + prefix + "-bench)"}, pic);
    svg("rect", {x: 0, y: floor, width: W, height: 4, fill: "#7a5c40"}, pic);
    return defs;
  }
  const label = (pic, x, y, text, attrs) => svg("text", Object.assign({x, y, class: "zsa-cg-svgtiny", fill: "#e0e7ff", "aria-hidden": "true"}, attrs || {}), pic, text);
  // An arrow from (x1, y1) to (x2, y2): a shaft and a filled head, in one path.
  function arrowPath(x1, y1, x2, y2, head) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 2) return "";
    const ux = dx / L, uy = dy / L, h = Math.min(head || 11, L * 0.6), bx = x2 - ux * h, by = y2 - uy * h, s = h * 0.55;
    const f = n => n.toFixed(1);
    return `M${f(x1)} ${f(y1)}L${f(bx)} ${f(by)}M${f(x2)} ${f(y2)}L${f(bx - uy * s)} ${f(by + ux * s)}L${f(bx + uy * s)} ${f(by - ux * s)}Z`;
  }
  const arrow = (pic, color, attrs) => svg("path", Object.assign({d: "", stroke: color, fill: color, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round"}, attrs || {}), pic);
  // Arrow colors: velocity cyan, the net force or gravity pink, the normal force orange, weight green. Each arrow has
  // its symbol beside it, so color is never the only cue.
  const C_V = "#22d3ee", C_F = "#f472b6", C_N = "#fb923c", C_W = "#4ade80";
  // Live energy bars inside a scene (the loop bench). Values are fractions of the full height.
  const E_COLORS = {K: "#60a5fa", Ug: "#4ade80"};
  function energyPanel(pic, x, y, title) {
    const g = svg("g", {"aria-hidden": "true"}, pic);
    const W = 122, H = 150;
    svg("rect", {x, y, width: W, height: H + 54, rx: 10, fill: "#0b1023", stroke: "#4c5fa8", opacity: 0.94}, g);
    svg("text", {x: x + W / 2, y: y + 18, "text-anchor": "middle", class: "zsa-cg-svgtiny", fill: "#c7d2fe"}, g, title);
    const base = y + 28 + H - 10, top = y + 30;
    svg("path", {d: `M${x + 10} ${base}H${x + W - 10}`, stroke: "#94a3b8", "stroke-width": 1.5}, g);
    svg("path", {d: `M${x + 10} ${top}H${x + W - 10}`, stroke: "#fde68a", "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0.7}, g);
    const bars = {};
    [["Ug", "U_g"], ["K", "K"]].forEach(([k, sym], i) => {
      const bx = x + 18 + i * 46;
      bars[k] = svg("rect", {x: bx, y: base, width: 30, height: 0, rx: 3, fill: E_COLORS[k]}, g);
      svg("text", {x: bx + 15, y: base + 20, "text-anchor": "middle", class: "zsa-cg-svgsym", fill: E_COLORS[k]}, g, sym);
    });
    return {set(values) {
      Object.keys(bars).forEach(k => {
        const v = Math.max(0, Math.min(1, values[k] || 0)), h = v * (base - top);
        bars[k].setAttribute("y", (base - h).toFixed(1)); bars[k].setAttribute("height", h.toFixed(1));
      });
    }};
  }
  // An instrument display: a dark box with a label and a reading.
  function lcdBox(pic, x, y, wdt, name) {
    svg("rect", {x, y, width: wdt, height: 62, rx: 9, fill: "#060a18", stroke: "#4c5fa8"}, pic);
    label(pic, x + 14, y + 20, name, {fill: "#a5b4fc"});
    return svg("text", {x: x + wdt - 12, y: y + 50, "text-anchor": "end", class: "zsa-cg-lcd", fill: "#5eead4", "aria-hidden": "true"}, pic, "");
  }

  // ---- The whirl bench ----
  // Drawn 760 by 470. The air table is seen from the front and above: its top is an ellipse squashed to 0.4 of its
  // width. 3.2 px per cm along the table. The puck goes around counterclockwise (seen from above) at the true speed,
  // starting at the light gate at the front of its circle. The gate times the first revolution; the puck goes around a
  // second time and is caught at the gate.
  const WP = {cx: 300, cy: 196, ppc: 3.2, squash: 0.4, floor: 440, tableR: 250};
  const whirlNow = () => model.whirl(run, whirlSet.m, whirlSet.r);
  const whirled = () => !!(spin && spin.done && spin.m === whirlSet.m && spin.r === whirlSet.r);
  function whirlTitle() {
    const parts = [t("Puck X glides around a circle of radius {r} cm on an air table. Its string runs through a hole in the middle of the table to a {m} g hanging mass. A light gate at the front of the circle times one revolution.", {r: whirlSet.r, m: whirlSet.m})];
    if (whirled()) parts.push(t("The light gate read T = {T} s.", {T: fx(whirlNow().T)}));
    return parts.join(" ");
  }
  function drawWhirlScene(box) {
    const s = whirlNow(), rp = whirlSet.r * WP.ppc, cx = WP.cx, cy = WP.cy, sq = WP.squash;
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-cg-scene", role: "img", "aria-labelledby": "zsa-cg-scene-title"}, box);
    svg("title", {id: "zsa-cg-scene-title"}, pic, whirlTitle());
    const defs = backdrop(pic, 760, 470, WP.floor, "zsa-cg-w");
    gradient(defs, "zsa-cg-w-top", [[0, "#dbeafe"], [1, "#93c5fd"]]);
    gradient(defs, "zsa-cg-w-edge", [[0, "#475569"], [1, "#1e293b"]]);
    gradient(defs, "zsa-cg-w-puck", [[0, "#fca5a5"], [0.5, "#dc2626"], [1, "#7f1d1d"]]);
    const R = WP.tableR, ry = R * sq;
    // Legs, the hanging mass under the table, then the table itself
    [[cx - R + 40, 0], [cx + R - 40, 0], [cx - 120, -1], [cx + 120, -1]].forEach(([x, back]) => {
      svg("rect", {x: x - 8, y: cy + (back ? ry * 0.5 : ry * 0.6), width: 16, height: WP.floor - cy - (back ? ry * 0.5 : ry * 0.6), fill: back ? "#2b3446" : "#3f4a5f"}, pic);
    });
    const n = whirlSet.m / 50, hangTop = cy + 18 + 96;
    svg("path", {d: `M${cx} ${cy + 18}V${hangTop}`, stroke: "#f1f5f9", "stroke-width": 1.6}, pic);
    svg("path", {d: `M${cx} ${hangTop}v12`, stroke: "#cbd5e1", "stroke-width": 2.5}, pic);
    for (let k = 0; k < n; k++) svg("rect", {x: cx - 22, y: hangTop + 12 + k * 10, width: 44, height: 9, rx: 2.5, fill: "url(#zsa-cg-w-brass)", stroke: "#3b2a07", "stroke-width": 0.8}, pic);
    svg("rect", {x: cx - 24, y: hangTop + 12 + n * 10, width: 48, height: 8, rx: 2, fill: "#64748b"}, pic);
    svg("text", {x: cx + 32, y: hangTop + 22 + n * 5, class: "zsa-cg-svgsmall", fill: "#fde68a", "aria-hidden": "true"}, pic, whirlSet.m + " g");
    label(pic, cx - 32, hangTop + 22 + n * 5, t("Hanging mass"), {"text-anchor": "end", fill: "#fcd34d"});
    // The table: its edge, its top with air holes, and the hole in the middle
    svg("path", {d: `M${cx - R} ${cy}v16a${R} ${ry} 0 0 0 ${2 * R} 0v-16Z`, fill: "url(#zsa-cg-w-edge)"}, pic);
    svg("ellipse", {cx, cy, rx: R, ry, fill: "url(#zsa-cg-w-top)", stroke: "#e0f2fe", "stroke-width": 2}, pic);
    for (let i = -5; i <= 5; i++) for (let j = -2; j <= 2; j++) {
      const x = cx + i * 40 + (j % 2 ? 20 : 0), y = cy + j * 32 * sq * 2.2;
      if (((x - cx) / R) ** 2 + ((y - cy) / ry) ** 2 < 0.86) svg("circle", {cx: x, cy: y, r: 1.6, fill: "#1e3a8a", opacity: 0.35}, pic);
    }
    label(pic, cx - R + 20, cy - ry - 14, t("Air table"), {fill: "#bfdbfe"});
    // A fixed key for the puck, so no label has to follow it around the table.
    svg("ellipse", {cx: cx - R + 28, cy: cy - ry + 6, rx: 14, ry: 5.5, fill: "url(#zsa-cg-w-puck)", stroke: "#450a0a", "aria-hidden": "true"}, pic);
    label(pic, cx - R + 48, cy - ry + 10, t("Puck X"), {fill: "#bfdbfe"});
    // The radius ruler along the table, 0 at the hole
    svg("rect", {x: cx, y: cy - 7, width: 60 * WP.ppc + 10, height: 14, rx: 2, fill: "#f6e7b8", stroke: "#b8a26a", opacity: 0.95}, pic);
    for (let c = 0; c <= 60; c += 5) {
      const x = cx + c * WP.ppc;
      svg("path", {d: `M${x} ${cy - 7}v${c % 10 === 0 ? 5 : 3}`, stroke: "#5a4a20", "stroke-width": c % 10 === 0 ? 1.3 : 0.8}, pic);
      if (c % 20 === 0 && c) svg("text", {x, y: cy + 6, "text-anchor": "middle", class: "zsa-cg-svgruler", fill: "#3d3110", "aria-hidden": "true"}, pic, String(c));
    }
    label(pic, cx + 60 * WP.ppc + 16, cy + 5, "cm", {fill: "#1e3a8a"});
    // The puck's circle and the hole
    svg("ellipse", {cx, cy, rx: rp, ry: rp * sq, fill: "none", stroke: "#1e3a8a", "stroke-width": 1.5, "stroke-dasharray": "6 5", opacity: 0.55}, pic);
    svg("ellipse", {cx, cy, rx: 7, ry: 3, fill: "#0f172a"}, pic);
    // The light gate at the front of the circle: two posts and a beam across the puck's path
    const gx = cx, gy = cy + rp * sq;
    svg("rect", {x: gx - 4, y: gy - 30, width: 8, height: 18, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
    svg("rect", {x: gx - 4, y: gy + 12, width: 8, height: 18, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
    const beam = svg("path", {d: `M${gx} ${gy - 12}V${gy + 12}`, stroke: "#ff4d4d", "stroke-width": 1.5, "stroke-dasharray": "3 3"}, pic);
    const led = svg("circle", {cx: gx + 12, cy: gy + 26, r: 4, fill: "#7f1d1d", stroke: "#fca5a5"}, pic);
    // The string, the puck and its arrows
    const string = svg("path", {d: "", stroke: "#0f172a", "stroke-width": 1.8}, pic);
    const puck = svg("g", {"aria-hidden": "true"}, pic);
    svg("path", {d: "M-18 -6v8a18 7 0 0 0 36 0v-8Z", fill: "#7f1d1d"}, puck);
    svg("ellipse", {cx: 0, cy: -6, rx: 18, ry: 7, fill: "url(#zsa-cg-w-puck)", stroke: "#450a0a"}, puck);
    svg("ellipse", {cx: 0, cy: -6, rx: 4, ry: 1.8, fill: "#fde68a"}, puck);
    const vArrow = arrow(pic, C_V), fArrow = arrow(pic, C_F);
    // The dark outline keeps the two symbols readable on the pale table.
    const outline = {stroke: "#0f172a", "stroke-width": 2.5, "stroke-linejoin": "round", "paint-order": "stroke"};
    const vText = svg("text", Object.assign({class: "zsa-cg-svgsym", fill: C_V, "aria-hidden": "true"}, outline), pic, "v");
    const fText = svg("text", Object.assign({class: "zsa-cg-svgsym", fill: C_F, "aria-hidden": "true"}, outline), pic, "F_net");
    // The light gate's display
    const lcd = lcdBox(pic, 520, 16, 220, t("Period"));
    lcd.textContent = whirled() ? fx(s.T) + " s" : "--- s";
    svg("text", {x: 530, y: 102, class: "zsa-cg-svgtiny", fill: "#c7d2fe", "aria-hidden": "true"}, pic, t("Light gate"));
    function place(theta) {
      const x = cx + rp * Math.cos(theta), y = cy + rp * sq * Math.sin(theta);
      puck.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      string.setAttribute("d", `M${cx} ${cy}L${x.toFixed(1)} ${(y - 4).toFixed(1)}`);
      // Counterclockwise seen from above is the direction of decreasing theta on the page (y points down).
      // The velocity's length on the page shrinks where it points toward or away from the viewer (no less than 55%).
      const vx = Math.sin(theta), vy = -Math.cos(theta) * sq, vl = Math.hypot(vx, vy) || 1;
      const L = 58 * Math.max(0.55, vl), ux = vx / vl, uy = vy / vl;
      vArrow.setAttribute("d", arrowPath(x, y - 6, x + ux * L, y - 6 + uy * L));
      vText.setAttribute("x", (x + ux * (L + 12) - 5).toFixed(1)); vText.setAttribute("y", (y - 6 + uy * (L + 12) + 5).toFixed(1));
      // F_net stops short of the radius ruler in the middle of the table.
      const fx_ = -Math.cos(theta), fy_ = -Math.sin(theta) * sq, fl = Math.hypot(fx_, fy_) || 1, FL = Math.min(44, rp * 0.5, Math.max(16, rp * fl - 20));
      fArrow.setAttribute("d", arrowPath(x, y - 6, x + fx_ / fl * FL, y - 6 + fy_ / fl * FL));
      // The F_net label sits at the arrow's tip, off the string, on the side away from the velocity arrow.
      const fnx = fx_ / fl, fny = fy_ / fl, tipX = x + fnx * FL + fnx * 6, tipY = y - 6 + fny * FL + fny * 6;
      const ox = -ux * 15, oy = -uy * 15;
      fText.setAttribute("text-anchor", ox > 6 ? "start" : ox < -6 ? "end" : "middle");
      fText.setAttribute("x", (tipX + ox).toFixed(1)); fText.setAttribute("y", (tipY + oy + 5).toFixed(1));
    }
    const going = spin && !spin.done && spin.m === whirlSet.m && spin.r === whirlSet.r;
    const start = Math.PI / 2;
    // theta goes down as time goes on (counterclockwise from above); one revolution takes the true period.
    const at = el => start - TAU * el / s.ideal;
    place(going ? at(spin.el) : start);
    if (whirled()) led.setAttribute("fill", "#22c55e");
    anim = {node: pic, step(dt) {
      if (!going || spin.done) return false;
      spin.el += dt * pace();
      const el_ = Math.min(spin.el, 2 * s.ideal);
      place(at(el_));
      if (spin.el < s.ideal) lcd.textContent = spin.el.toFixed(2) + " s";
      else { lcd.textContent = fx(s.T) + " s"; led.setAttribute("fill", "#22c55e"); beam.setAttribute("stroke", "#22c55e"); }
      if (spin.el >= 2 * s.ideal) { finishWhirl(); return false; }
      return true;
    }};
    startLoop();
  }
  function startWhirl() {
    spin = {m: whirlSet.m, r: whirlSet.r, el: 0, done: false};
    whirlNote = [w("Puck X is moving. Watch the arrows: the velocity is along the circle, the net force points to the center."), {}];
    if (reduced()) { finishWhirl(true); return; }
    drawBench(); drawTask();
    announce(t("Puck X is moving. Watch the arrows: the velocity is along the circle, the net force points to the center."));
  }
  function finishWhirl(quiet) {
    if (!spin) return;
    spin.done = true;
    whirlNote = [w("The light gate read T = {T} s for one revolution."), {T: fx(whirlNow().T)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "spin" : null)); drawTask(key || (quiet ? "spin" : null)); drawTrack();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(say(whirlNote));
  }
  function whirlReadouts(parent) {
    const box = el("div", {class: "zsa-cg-readouts"}, parent);
    el("p", {class: "zsa-cg-readout", id: "zsa-cg-read-set"}, box, t("Hanging mass: m_h = {m} g. Radius: r = {r} cm.", {m: whirlSet.m, r: whirlSet.r}));
    el("p", {class: "zsa-cg-readout", id: "zsa-cg-read-T"}, box, whirled() ? t("Light gate: T = {T} s for one revolution.", {T: fx(whirlNow().T)}) : t("Light gate: start the puck to time one revolution."));
  }
  function setWhirl(m, r, key) {
    if (m !== null) whirlSet.m = m;
    if (r !== null) whirlSet.r = r;
    whirlNote = null;
    if (spin && !spin.done) spin = null;
    drawBench(key); drawTask(key);
    announce(t("Hanging mass: m_h = {m} g. Radius: r = {r} cm.", {m: whirlSet.m, r: whirlSet.r}));
  }
  function whirlControls(parent) {
    const box = el("div", {class: "zsa-cg-controls"}, parent);
    const busy = !!(spin && !spin.done);
    const g1 = el("div", {class: "zsa-cg-toggle", role: "group", "aria-labelledby": "zsa-cg-mlabel"}, box);
    el("p", {class: "zsa-cg-legend", id: "zsa-cg-mlabel"}, g1, t("Hanging mass, m_h (g)"));
    model.HANGS.forEach(m => button(String(m), null, {"aria-pressed": whirlSet.m === m ? "true" : "false", class: "zsa-btn zsa-cg-togglebtn", "data-zsa-key": "hang:" + m,
      "aria-label": t("Hanging mass {m} g", {m}), disabled: busy ? true : null}, g1, () => setWhirl(m, null, "hang:" + m)));
    const g2 = el("div", {class: "zsa-cg-toggle", role: "group", "aria-labelledby": "zsa-cg-rlabel"}, box);
    el("p", {class: "zsa-cg-legend", id: "zsa-cg-rlabel"}, g2, t("Radius, r (cm)"));
    model.RADII.forEach(r => button(String(r), null, {"aria-pressed": whirlSet.r === r ? "true" : "false", class: "zsa-btn zsa-cg-togglebtn", "data-zsa-key": "r:" + r,
      "aria-label": t("Radius {r} cm", {r}), disabled: busy ? true : null}, g2, () => setWhirl(null, r, "r:" + r)));
    const row = el("div", {class: "zsa-cg-row"}, box);
    runButton(busy ? t("Moving") : t("Start the puck"), "spin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "spin", disabled: busy ? true : null}, row, startWhirl);
  }
  function whirlTable(parent) {
    const wrap = el("div", {class: "zsa-cg-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-whirl-trials", "aria-label": t("Whirl trials")}, parent);
    const table = el("table", {class: "zsa-cg-table"}, wrap);
    el("caption", {}, table, t("Whirl trials"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), "m_h (g)", "r (cm)", "T (s)", "v (m/s)", "a_c (m/s²)", "m_h g (N)"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!whirls.length) { const row = el("tr", {}, body); el("td", {colspan: 7}, row, t("No trials yet.")); return; }
    const sv = ok(checks.v), sa = ok(checks.a);
    whirls.forEach((s, i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      [String(s.m), String(s.r), fx(s.T), sv ? fx(s.v) : "?", sa ? fx(s.a) : "?", fx(s.F)].forEach(v => el("td", {class: "zsa-cg-num"}, row, v));
    });
    if (!sa) el("p", {class: "zsa-cg-small zsa-cg-tablenote"}, wrap, t("The v column fills in when step 1 of part 1 is right, and the a_c column when step 2 is right."));
  }
  function recordWhirl() {
    if (!whirled()) whirlNote = [w("Start the puck first, so the light gate can time it."), {}];
    else {
      const s = whirlNow();
      const same = whirls.findIndex(x => x.m === s.m && x.r === s.r);
      if (same >= 0) whirlNote = [w("That trial is already in the table (trial {n})."), {n: same + 1}];
      else if (whirls.length >= 25) whirlNote = [w("The table is full. Start a new run to clear it."), {}];
      else { whirls.push(s); whirlNote = [w("Trial {n} recorded."), {n: whirls.length}]; }
    }
    drawBench("record-whirl"); drawTask("record-whirl"); drawTrack();
    announce(say(whirlNote));
  }
  const whirlFit = () => whirls.length >= 2 ? model.fit(whirls.map(s => [s.a, s.F])) : null;

  // ---- The loop bench ----
  // Drawn 760 by 470, 2.4 px per cm, x = 0 under the middle of the loop. A 45° ramp runs down to a level track 30 cm
  // before the loop (radius R = 30 cm) and on past it. The cart is let go from rest at height h on the ramp and speeds
  // up at g sin 45°; after that its speed comes from energy, v² = 2g(h − y), since the track is smooth. In the loop it
  // rides on the inside of the track. If it was let go from below 2.5R it leaves the track where N falls to 0 and flies
  // as a projectile until it meets the track again.
  const LP = {ppc: 2.4, x0: 430, base: 430, R: 30, pre: 30, exit: 124};
  const LX = x => LP.x0 + x * LP.ppc, LY = y => LP.base - y * LP.ppc;
  const loopNow = () => model.loop(run, loopSet.h);
  const dropped = () => !!(drop && drop.done && drop.h === loopSet.h);
  function loopTitle() {
    const parts = [t("Cart X is let go from rest {h} cm above the floor on a smooth ramp that leads into a vertical loop of radius 30 cm. A speed gate and a force sensor sit at the top of the loop.", {h: loopSet.h})];
    if (dropped()) {
      const s = loopNow();
      parts.push(s.over ? t("At the top the speed gate read {v} m/s and the force sensor read N = {N} N.", {v: fx(s.v), N: fx(s.N)})
        : t("Cart X left the track {a}° before the top of the loop.", {a: Math.round(s.leave)}));
    }
    return parts.join(" ");
  }
  // The track in cm: position, height and direction of travel (degrees, counterclockwise from +x) at path length s.
  function loopPoint(h, s) {
    const R = LP.R, inc = h * Math.SQRT2, ring = TAU * R;
    if (s <= inc) return {x: -LP.pre - h + s / Math.SQRT2, y: h - s / Math.SQRT2, ang: -45, phi: null};
    if (s <= inc + LP.pre) return {x: -LP.pre + (s - inc), y: 0, ang: 0, phi: null};
    if (s <= inc + LP.pre + ring) { const phi = (s - inc - LP.pre) / R; return {x: R * Math.sin(phi), y: R - R * Math.cos(phi), ang: phi * 180 / Math.PI, phi}; }
    return {x: s - inc - LP.pre - ring, y: 0, ang: 0, phi: null};
  }
  // The whole run as frames [time, x, y, ang, v, phi], in cm and s, every 4 ms. topTime: when it passes the top.
  function simulateLoop(h, over, leave) {
    const g = G * 100, R = LP.R, inc = h * Math.SQRT2, end = inc + LP.pre + TAU * R + LP.exit;
    const a = g / Math.SQRT2, tInc = Math.sqrt(2 * inc / a);
    const frames = [];
    let time = 0, topTime = null, landed = null;
    for (; time < tInc; time += 0.004) { const s = 0.5 * a * time * time, p = loopPoint(h, s); frames.push([time, p.x, p.y, p.ang, a * time, null]); }
    let s = inc, phiLeave = over ? Infinity : Math.PI - leave * Math.PI / 180;
    const dt = 0.0005;
    for (let i = 0; i < 40000 && s < end; i++) {
      const p = loopPoint(h, s), v = Math.sqrt(Math.max(0, 2 * g * (h - p.y)));
      if (p.phi !== null && p.phi >= phiLeave) break;
      if (topTime === null && p.phi !== null && p.phi >= Math.PI) topTime = time;
      s += Math.max(v, 1) * dt; time += dt;
      if (i % 8 === 0) frames.push([time, p.x, p.y, p.ang, v, p.phi]);
    }
    if (!over) {
      // A projectile from the point where N = 0, until it meets the loop again or the floor.
      const p = loopPoint(h, s), v = Math.sqrt(2 * g * (h - p.y)), rad = p.ang * Math.PI / 180;
      let x = p.x, y = p.y, vx = v * Math.cos(rad), vy = v * Math.sin(rad), ang = p.ang;
      landed = {x, y};
      for (let i = 0; i < 4000; i++) {
        vy -= g * dt; x += vx * dt; y += vy * dt; time += dt;
        ang += 0.15;
        if (i % 8 === 0) frames.push([time, x, y, ang, Math.hypot(vx, vy), null]);
        if ((i > 40 && Math.hypot(x, y - R) >= R) || y <= 0) break;
      }
      frames.push([time, x, Math.max(0, y), ang, 0, null]);
      return {frames, end: time, topTime: null, leaveAt: landed};
    }
    return {frames, end: time, topTime, leaveAt: null};
  }
  function cartShape(g) {
    // Cart X: a small orange body on two wheels; the wheels touch the track at y = 0.
    svg("rect", {x: -16, y: -19, width: 32, height: 13, rx: 4, fill: "url(#zsa-cg-l-cart)", stroke: "#431407", "stroke-width": 1.2}, g);
    svg("rect", {x: -12, y: -17, width: 24, height: 3, rx: 1.5, fill: "#ffffff", opacity: 0.4}, g);
    [-9, 9].forEach(cx => { svg("circle", {cx, cy: -4, r: 4, fill: "#1f2937", stroke: "#cbd5e1", "stroke-width": 1.4}, g); });
    svg("text", {x: 0, y: -9, "text-anchor": "middle", class: "zsa-cg-svgtinyb", fill: "#ffffff"}, g, "X");
  }
  function drawLoopScene(box) {
    const s = loopNow(), h = loopSet.h, R = LP.R;
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-cg-scene", role: "img", "aria-labelledby": "zsa-cg-scene-title"}, box);
    svg("title", {id: "zsa-cg-scene-title"}, pic, loopTitle());
    const defs = backdrop(pic, 760, 470, LP.base + 4, "zsa-cg-l");
    gradient(defs, "zsa-cg-l-cart", [[0, "#fdba74"], [0.5, "#ea580c"], [1, "#7c2d12"]]);
    gradient(defs, "zsa-cg-l-ramp", [[0, "#c4b5fd"], [1, "#5b21b6"]]);
    // The ramp's support, the ramp, the level track and the loop
    const top = 125;
    svg("path", {d: `M${LX(-LP.pre - top)} ${LY(top)}L${LX(-LP.pre)} ${LY(0)}H${LX(-LP.pre - top)}Z`, fill: "#2e1f5e", stroke: "#1e1b4b"}, pic);
    svg("path", {d: `M${LX(-LP.pre - top)} ${LY(top)}L${LX(-LP.pre)} ${LY(0)}H${LX(LP.exit + 4)}`, stroke: "url(#zsa-cg-l-ramp)", "stroke-width": 6, fill: "none", "stroke-linejoin": "round"}, pic);
    svg("circle", {cx: LX(0), cy: LY(R), r: R * LP.ppc + 3, fill: "none", stroke: "#a78bfa", "stroke-width": 6}, pic);
    svg("path", {d: `M${LX(0)} ${LY(2 * R) - 3}V${LY(2 * R) - 40}`, stroke: "#475569", "stroke-width": 5}, pic);
    svg("path", {d: `M${LX(-R) - 4} ${LY(R)}H${LX(-R) - 30}V${LY(0)}M${LX(R) + 4} ${LY(R)}H${LX(R) + 30}V${LY(0)}`, stroke: "#475569", "stroke-width": 4, fill: "none"}, pic);
    // The sensors at the top: a gate across the track and the force sensor in it
    svg("rect", {x: LX(0) - 16, y: LY(2 * R) - 12, width: 32, height: 9, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
    const led = svg("circle", {cx: LX(0) + 24, cy: LY(2 * R) - 18, r: 4.5, fill: "#7f1d1d", stroke: "#fca5a5"}, pic);
    label(pic, LX(0) + 34, LY(2 * R) - 34, t("Sensors"), {fill: "#fcd34d"});
    // The height ruler, the release mark and the floor's zero
    const rx = 24;
    svg("rect", {x: rx - 4, y: LY(120) - 6, width: 36, height: 120 * LP.ppc + 12, rx: 3, fill: "#f6e7b8", stroke: "#b8a26a"}, pic);
    for (let c = 0; c <= 120; c += 10) {
      const y = LY(c);
      svg("path", {d: `M${rx - 4} ${y}h${c % 20 === 0 ? 8 : 5}`, stroke: "#5a4a20", "stroke-width": c % 20 === 0 ? 1.4 : 0.8}, pic);
      if (c % 20 === 0) svg("text", {x: rx + 30, y: y + 4, "text-anchor": "end", class: "zsa-cg-svgruler", fill: "#3d3110", "aria-hidden": "true"}, pic, String(c));
    }
    label(pic, rx + 14, LY(120) - 12, "cm", {"text-anchor": "middle"});
    const p0 = loopPoint(h, 0);
    svg("path", {d: `M${rx + 32} ${LY(h)}H${LX(p0.x) - 14}`, stroke: "#fbbf24", "stroke-width": 2, "stroke-dasharray": "5 3"}, pic);
    svg("text", {x: LX(p0.x) + 34, y: LY(h) - 32, "text-anchor": "start", class: "zsa-cg-svglabel", fill: "#fbbf24", "aria-hidden": "true"}, pic, "h = " + h + " cm");
    // The leave mark: hidden until the cart leaves the track
    const sim = simulateLoop(h, s.over, s.leave);
    const leaveMark = svg("g", {visibility: "hidden", "aria-hidden": "true"}, pic);
    if (sim.leaveAt) {
      const lx = LX(sim.leaveAt.x), ly = LY(sim.leaveAt.y);
      svg("path", {d: `M${lx - 7} ${ly - 7}l14 14M${lx + 7} ${ly - 7}l-14 14`, stroke: "#f87171", "stroke-width": 3.5}, leaveMark);
      // Wide enough for the words at the phone's larger type (about 10 px a letter).
      const words = t("Left the track"), bw = 24 + words.length * 10;
      svg("rect", {x: lx + 12, y: ly - 32, width: bw, height: 28, rx: 6, fill: "#0f172a", stroke: "#f87171", opacity: 0.94}, leaveMark);
      svg("text", {x: lx + 12 + bw / 2, y: ly - 12, "text-anchor": "middle", class: "zsa-cg-svgtiny", fill: "#fecaca"}, leaveMark, words);
    }
    // The cart, its weight and the normal force
    const nArrow = arrow(pic, C_N), wArrow = arrow(pic, C_W);
    const nText = svg("text", {class: "zsa-cg-svgsym", fill: C_N, "aria-hidden": "true"}, pic, "N");
    const wText = svg("text", {class: "zsa-cg-svgsym", fill: C_W, "aria-hidden": "true"}, pic, "mg");
    const cart = svg("g", {"aria-hidden": "true"}, pic);
    cartShape(cart);
    // The sensors' displays and the energy bars
    const lv = lcdBox(pic, 408, 14, 214, t("Speed gate")), ln = lcdBox(pic, 408, 84, 214, t("Force sensor"));
    const panel = energyPanel(pic, 630, 14, t("Energy"));
    const show = () => { if (s.over) { lv.textContent = fx(s.v) + " m/s"; ln.textContent = fx(s.N) + " N"; led.setAttribute("fill", "#22c55e"); } else { lv.textContent = "--- m/s"; ln.textContent = "--- N"; } };
    lv.textContent = "--- m/s"; ln.textContent = "--- N";
    const SCALE = 20; // px per mg
    function place(f, flying) {
      const [, x, y, ang, v, phi] = f, X = LX(x), Y = LY(y), rad = ang * Math.PI / 180;
      cart.setAttribute("transform", `translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${(-ang).toFixed(1)})`);
      // The cart's middle, 10 px off the track toward the inside.
      const mx = X - 10 * Math.sin(rad), my = Y - 10 * Math.cos(rad);
      wArrow.setAttribute("d", arrowPath(mx, my, mx, my + SCALE * 1.6));
      wText.setAttribute("text-anchor", "end"); wText.setAttribute("x", (mx - 8).toFixed(1)); wText.setAttribute("y", (my + SCALE * 1.6 + 2).toFixed(1));
      if (phi !== null && !flying) {
        // In the loop the track pushes toward the center: N = mv² ÷ R + mg cos φ (φ from the bottom), in units of mg.
        const nmg = (v / 100) * (v / 100) / (G * R / 100) + Math.cos(phi);
        const L = Math.min(140, Math.max(0, nmg) * SCALE * 1.6), cx = LX(0), cy = LY(R), d = Math.hypot(cx - mx, cy - my) || 1;
        nArrow.setAttribute("d", arrowPath(mx, my, mx + (cx - mx) / d * L, my + (cy - my) / d * L));
        nText.setAttribute("x", (mx + (cx - mx) / d * (L + 14) - 5).toFixed(1)); nText.setAttribute("y", (my + (cy - my) / d * (L + 14) + 5).toFixed(1));
      } else { nArrow.setAttribute("d", ""); nText.setAttribute("x", -50); nText.setAttribute("y", -50); }
      panel.set({Ug: y / h, K: 1 - Math.max(0, y) / h});
    }
    function frameAt(time) {
      const f = sim.frames;
      let lo = 0, hi = f.length - 1;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (f[mid][0] <= time) lo = mid; else hi = mid; }
      return f[lo];
    }
    const going = drop && !drop.done && drop.h === h;
    if (dropped()) {
      const f = sim.frames[sim.frames.length - 1];
      place(f, !s.over); show();
      if (!s.over) leaveMark.setAttribute("visibility", "visible");
      if (s.over) { nArrow.setAttribute("d", ""); nText.setAttribute("x", -50); }
    } else if (going) place(frameAt(drop.el), false);
    else place(sim.frames[0], false);
    let left = false;
    anim = {node: pic, step(dt) {
      if (!going || drop.done) return false;
      drop.el += dt * pace();
      const f = frameAt(Math.min(drop.el, sim.end));
      if (!s.over && !left && f[5] === null && f[0] > 0.05 && f[2] > 1 && Math.hypot(f[1], f[2] - R) < R + 1) { left = true; leaveMark.setAttribute("visibility", "visible"); }
      place(f, left);
      if (s.over && sim.topTime !== null && drop.el >= sim.topTime) show();
      if (drop.el >= sim.end) { finishLoop(); return false; }
      return true;
    }};
    startLoop();
  }
  function startLoopRun() {
    drop = {h: loopSet.h, el: 0, done: false};
    loopNote = [w("Cart X is rolling. Watch the normal force, N, change around the loop."), {}];
    if (reduced()) { finishLoop(true); return; }
    drawBench(); drawTask();
    announce(t("Cart X is rolling. Watch the normal force, N, change around the loop."));
  }
  function finishLoop(quiet) {
    if (!drop) return;
    drop.done = true;
    const s = loopNow();
    loopNote = s.over ? [w("At the top the speed gate read {v} m/s and the force sensor read N = {N} N."), {v: fx(s.v), N: fx(s.N)}]
      : [w("Cart X left the track {a}° before the top of the loop. Nothing reached the sensors."), {a: Math.round(s.leave)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "drop" : null)); drawTask(key || (quiet ? "drop" : null)); drawTrack();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(say(loopNote));
  }
  function loopReadouts(parent) {
    const box = el("div", {class: "zsa-cg-readouts"}, parent);
    const s = loopNow();
    el("p", {class: "zsa-cg-readout", id: "zsa-cg-read-set"}, box, t("Release height: h = {h} cm. Loop radius: R = 30 cm.", {h: loopSet.h}));
    el("p", {class: "zsa-cg-readout", id: "zsa-cg-read-top"}, box, !dropped() ? t("Sensors: let Cart X go to read the top of the loop.")
      : s.over ? t("Top of the loop: v = {v} m/s, N = {N} N.", {v: fx(s.v), N: fx(s.N)}) : t("Cart X left the track {a}° before the top of the loop.", {a: Math.round(s.leave)}));
  }
  function setLoop(h, key) {
    loopSet.h = h; loopNote = null;
    if (drop && !drop.done) drop = null;
    drawBench(key); drawTask(key);
    announce(t("Release height: h = {h} cm. Loop radius: R = 30 cm.", {h}));
  }
  function loopControls(parent) {
    const box = el("div", {class: "zsa-cg-controls"}, parent);
    const busy = !!(drop && !drop.done);
    const g1 = el("div", {class: "zsa-cg-toggle", role: "group", "aria-labelledby": "zsa-cg-hlabel"}, box);
    el("p", {class: "zsa-cg-legend", id: "zsa-cg-hlabel"}, g1, t("Release height, h (cm)"));
    model.HEIGHTS.forEach(h => button(String(h), null, {"aria-pressed": loopSet.h === h ? "true" : "false", class: "zsa-btn zsa-cg-togglebtn", "data-zsa-key": "h:" + h,
      "aria-label": t("Release height {h} cm", {h}), disabled: busy ? true : null}, g1, () => setLoop(h, "h:" + h)));
    const row = el("div", {class: "zsa-cg-row"}, box);
    runButton(busy ? t("Rolling") : t("Let Cart X go"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "drop", disabled: busy ? true : null}, row, startLoopRun);
  }
  function loopTable(parent) {
    const wrap = el("div", {class: "zsa-cg-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-loop-trials", "aria-label": t("Loop trials")}, parent);
    const table = el("table", {class: "zsa-cg-table"}, wrap);
    el("caption", {}, table, t("Loop trials"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), "h (cm)", "v (m/s)", "v² (m²/s²)", "N (N)"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!loops.length) { const row = el("tr", {}, body); el("td", {colspan: 5}, row, t("No trials yet.")); return; }
    loops.forEach((s, i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      [String(s.h), fx(s.v), fx(s.v2), fx(s.N)].forEach(v => el("td", {class: "zsa-cg-num"}, row, v));
    });
  }
  function recordLoop() {
    const s = loopNow();
    if (!dropped()) loopNote = [w("Let Cart X go first, so the sensors can read the top of the loop."), {}];
    else if (!s.over) loopNote = [w("Cart X never reached the top, so there is no reading to record. Try a greater height."), {}];
    else {
      const same = loops.findIndex(x => x.h === s.h);
      if (same >= 0) loopNote = [w("That trial is already in the table (trial {n})."), {n: same + 1}];
      else { loops.push(s); loopNote = [w("Trial {n} recorded."), {n: loops.length}]; }
    }
    drawBench("record-loop"); drawTask("record-loop"); drawTrack();
    announce(say(loopNote));
  }
  const loopFit = () => loops.length >= 2 ? model.fit(loops.map(s => [s.v2, s.N])) : null;

  // ---- The orbit bench ----
  // Drawn 760 by 470. 50 px per 10⁷ m, so Planet X (radius 6.0 × 10⁶ m) is drawn 30 px across its radius. The
  // satellite starts on the start line to the right of the planet and goes once around counterclockwise. The timer is a
  // time-lapse: one hour of orbit plays in a quarter of a second (1 s = 4 h; in slow motion 1 s = 0.8 h), and it reads
  // the period in hours.
  const OP = {cx: 300, cy: 228, ppu: 50, lapse: 0.25};
  const orbitNow = () => model.orbit(run, orbitSet.r, orbitSet.sat);
  const orbited = () => !!(trip && trip.done && trip.r === orbitSet.r && trip.sat === orbitSet.sat);
  function orbitTitle() {
    const parts = [t("A {m} kg satellite circles Planet X at an orbit radius of {r}. A time-lapse timer times one orbit.", {m: orbitSet.sat, r: r7(orbitSet.r)})];
    if (orbited()) parts.push(t("The timer read T = {T} h.", {T: fx(orbitNow().Th)}));
    return parts.join(" ");
  }
  function satShape(g, big) {
    const k = big ? 1.35 : 1;
    svg("rect", {x: -30 * k, y: -5 * k, width: 20 * k, height: 10 * k, fill: "#1d4ed8", stroke: "#93c5fd", "stroke-width": 1}, g);
    svg("rect", {x: 10 * k, y: -5 * k, width: 20 * k, height: 10 * k, fill: "#1d4ed8", stroke: "#93c5fd", "stroke-width": 1}, g);
    svg("path", {d: `M${-10 * k} 0H${10 * k}`, stroke: "#cbd5e1", "stroke-width": 2}, g);
    svg("rect", {x: -8 * k, y: -8 * k, width: 16 * k, height: 16 * k, rx: 2, fill: "url(#zsa-cg-o-gold)", stroke: "#713f12"}, g);
  }
  function drawOrbitScene(box) {
    const s = orbitNow(), rp = orbitSet.r * OP.ppu, cx = OP.cx, cy = OP.cy;
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-cg-scene", role: "img", "aria-labelledby": "zsa-cg-scene-title"}, box);
    svg("title", {id: "zsa-cg-scene-title"}, pic, orbitTitle());
    const defs = svg("defs", {}, pic);
    gradient(defs, "zsa-cg-o-sky", [[0, "#020617"], [1, "#0b1440"]]);
    radial(defs, "zsa-cg-o-planet", [[0, "#a7f3d0"], [0.45, "#0d9488"], [1, "#134e4a"]], 0.35, 0.35);
    radial(defs, "zsa-cg-o-glow", [[0.55, "#5eead4", 0.35], [1, "#5eead4", 0]]);
    gradient(defs, "zsa-cg-o-gold", [[0, "#fde68a"], [0.5, "#d97706"], [1, "#78350f"]]);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#zsa-cg-o-sky)"}, pic);
    // Stars: the same sky every time
    const sky = model.random(20261221);
    for (let i = 0; i < 90; i++) svg("circle", {cx: (sky() * 760).toFixed(1), cy: (sky() * 470).toFixed(1), r: (0.5 + sky() * 1.3).toFixed(2), fill: "#ffffff", opacity: (0.3 + sky() * 0.6).toFixed(2)}, pic);
    // The other orbits, faint, and this one
    model.ORBITS.forEach(r => svg("circle", {cx, cy, r: r * OP.ppu, fill: "none", stroke: "#334155", "stroke-width": 1, opacity: 0.6}, pic));
    svg("circle", {cx, cy, r: rp, fill: "none", stroke: "#93c5fd", "stroke-width": 1.8, "stroke-dasharray": "6 6", opacity: 0.9}, pic);
    // Planet X
    svg("circle", {cx, cy, r: 46, fill: "url(#zsa-cg-o-glow)"}, pic);
    svg("circle", {cx, cy, r: 0.6 * OP.ppu, fill: "url(#zsa-cg-o-planet)", stroke: "#99f6e4", "stroke-width": 1}, pic);
    svg("path", {d: `M${cx - 26} ${cy - 6}q14 6 28 -2t24 4M${cx - 24} ${cy + 10}q16 -5 30 2t18 -2`, stroke: "#ccfbf1", "stroke-width": 1.4, fill: "none", opacity: 0.5}, pic);
    label(pic, cx, cy + 50, t("Planet X"), {"text-anchor": "middle", fill: "#99f6e4"});
    // The start line and the scale
    svg("path", {d: `M${cx + 32} ${cy}H${cx + 4.2 * OP.ppu}`, stroke: "#fbbf24", "stroke-width": 1.2, "stroke-dasharray": "2 5", opacity: 0.8}, pic);
    const sy = 450;
    svg("path", {d: `M${cx} ${sy}H${cx + 4 * OP.ppu}`, stroke: "#cbd5e1", "stroke-width": 2}, pic);
    for (let k = 0; k <= 4; k++) {
      svg("path", {d: `M${cx + k * OP.ppu} ${sy - 6}v12`, stroke: "#cbd5e1", "stroke-width": 1.5}, pic);
      svg("text", {x: cx + k * OP.ppu, y: sy - 10, "text-anchor": "middle", class: "zsa-cg-svgruler", fill: "#e2e8f0", "aria-hidden": "true"}, pic, String(k));
    }
    label(pic, cx + 4 * OP.ppu + 14, sy + 5, "× 10⁷ m");
    // The satellite and its arrows
    // The satellite is drawn first so its arrows stay on top of its solar panels.
    const sat = svg("g", {"aria-hidden": "true"}, pic);
    satShape(sat, orbitSet.sat > 100);
    const vArrow = arrow(pic, C_V), fArrow = arrow(pic, C_F);
    const vText = svg("text", {class: "zsa-cg-svgsym", fill: C_V, "aria-hidden": "true"}, pic, "v");
    const fText = svg("text", {class: "zsa-cg-svgsym", fill: C_F, "aria-hidden": "true"}, pic, "F_g");
    const tag = svg("text", {class: "zsa-cg-svgtiny", fill: "#e0e7ff", "text-anchor": "middle", "aria-hidden": "true"}, pic, orbitSet.sat + " kg");
    // The timer and the time-lapse note
    const lcd = lcdBox(pic, 540, 16, 200, t("Timer"));
    lcd.textContent = orbited() ? fx(s.Th) + " h" : "0.00 h";
    label(pic, 548, 104, slow ? t("Time-lapse: 1 s = 0.8 h") : t("Time-lapse: 1 s = 4 h"), {fill: "#c7d2fe"});
    function place(theta) {
      const x = cx + rp * Math.cos(theta), y = cy - rp * Math.sin(theta);
      const ux = -Math.sin(theta), uy = -Math.cos(theta), L = 54;
      // The solar panels lie along the path, so they never cover the pull toward Planet X.
      sat.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.atan2(uy, ux) * 180 / Math.PI).toFixed(1)})`);
      vArrow.setAttribute("d", arrowPath(x, y, x + ux * L, y + uy * L));
      vText.setAttribute("x", (x + ux * (L + 13) - 4).toFixed(1)); vText.setAttribute("y", (y + uy * (L + 13) + 5).toFixed(1));
      const FL = Math.min(50, rp - 34), fx_ = -Math.cos(theta), fy_ = Math.sin(theta);
      fArrow.setAttribute("d", arrowPath(x, y, x + fx_ * FL, y + fy_ * FL));
      // F_g's label sits beside the middle of its arrow, on the side the satellite has come from.
      fText.setAttribute("x", (x + fx_ * FL * 0.55 - ux * 16 - 8).toFixed(1));
      fText.setAttribute("y", (y + fy_ * FL * 0.55 - uy * 16 + 5).toFixed(1));
      tag.setAttribute("x", (x - fx_ * 46).toFixed(1)); tag.setAttribute("y", (y - fy_ * 46 - 8).toFixed(1));
    }
    const dur = Math.max(0.9, s.Th * OP.lapse);
    const going = trip && !trip.done && trip.r === orbitSet.r && trip.sat === orbitSet.sat;
    place(going ? TAU * Math.min(1, trip.el / dur) : 0);
    anim = {node: pic, step(dt) {
      if (!going || trip.done) return false;
      trip.el += dt * pace();
      const f = Math.min(1, trip.el / dur);
      place(TAU * f);
      lcd.textContent = f < 1 ? (s.Th * f).toFixed(2) + " h" : fx(s.Th) + " h";
      if (f >= 1) { finishOrbit(); return false; }
      return true;
    }};
    startLoop();
  }
  function startOrbit() {
    trip = {r: orbitSet.r, sat: orbitSet.sat, el: 0, done: false};
    orbitNote = [w("The satellite is orbiting. The gravitational force, F_g, always points to the center of Planet X."), {}];
    if (reduced()) { finishOrbit(true); return; }
    drawBench(); drawTask();
    announce(t("The satellite is orbiting. The gravitational force, F_g, always points to the center of Planet X."));
  }
  function finishOrbit(quiet) {
    if (!trip) return;
    trip.done = true;
    orbitNote = [w("The timer read T = {T} h for one orbit."), {T: fx(orbitNow().Th)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "go" : null)); drawTask(key || (quiet ? "go" : null)); drawTrack();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(say(orbitNote));
  }
  function orbitReadouts(parent) {
    const box = el("div", {class: "zsa-cg-readouts"}, parent);
    el("p", {class: "zsa-cg-readout", id: "zsa-cg-read-set"}, box, t("Satellite: {m} kg. Orbit radius: r = {r}.", {m: orbitSet.sat, r: r7(orbitSet.r)}));
    el("p", {class: "zsa-cg-readout", id: "zsa-cg-read-Th"}, box, orbited() ? t("Timer: T = {T} h for one orbit.", {T: fx(orbitNow().Th)}) : t("Timer: put the satellite in orbit to time it."));
  }
  function setOrbit(r, sat, key) {
    if (r !== null) orbitSet.r = r;
    if (sat !== null) orbitSet.sat = sat;
    orbitNote = null;
    if (trip && !trip.done) trip = null;
    drawBench(key); drawTask(key);
    announce(t("Satellite: {m} kg. Orbit radius: r = {r}.", {m: orbitSet.sat, r: r7(orbitSet.r)}));
  }
  function orbitControls(parent) {
    const box = el("div", {class: "zsa-cg-controls"}, parent);
    const busy = !!(trip && !trip.done);
    const g1 = el("div", {class: "zsa-cg-toggle", role: "group", "aria-labelledby": "zsa-cg-olabel"}, box);
    el("p", {class: "zsa-cg-legend", id: "zsa-cg-olabel"}, g1, t("Orbit radius, r (× 10⁷ m)"));
    model.ORBITS.forEach(r => button(r.toFixed(1), null, {"aria-pressed": orbitSet.r === r ? "true" : "false", class: "zsa-btn zsa-cg-togglebtn", "data-zsa-key": "orbit:" + r,
      "aria-label": t("Orbit radius {r}", {r: r7(r)}), disabled: busy ? true : null}, g1, () => setOrbit(r, null, "orbit:" + r)));
    const g2 = el("div", {class: "zsa-cg-toggle", role: "group", "aria-labelledby": "zsa-cg-slabel"}, box);
    el("p", {class: "zsa-cg-legend", id: "zsa-cg-slabel"}, g2, t("Satellite mass, m (kg)"));
    model.SATS.forEach(m => button(String(m), null, {"aria-pressed": orbitSet.sat === m ? "true" : "false", class: "zsa-btn zsa-cg-togglebtn", "data-zsa-key": "sat:" + m,
      "aria-label": t("Satellite mass {m} kg", {m: String(m)}), disabled: busy ? true : null}, g2, () => setOrbit(null, m, "sat:" + m)));
    const row = el("div", {class: "zsa-cg-row"}, box);
    runButton(busy ? t("Orbiting") : t("Put it in orbit"), "spin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "go", disabled: busy ? true : null}, row, startOrbit);
  }
  function orbitTable(parent) {
    const wrap = el("div", {class: "zsa-cg-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-orbit-trials", "aria-label": t("Orbit trials")}, parent);
    const table = el("table", {class: "zsa-cg-table"}, wrap);
    el("caption", {}, table, t("Orbit trials"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), "m (kg)", "r (m)", "T (h)", "T (s)", "r³ (m³)", "T² (s²)"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!orbits.length) { const row = el("tr", {}, body); el("td", {colspan: 7}, row, t("No trials yet.")); return; }
    orbits.forEach((s, i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      [String(s.sat), model.sci(s.r * 1e7, 2), fx(s.Th), model.sci(s.T, 3), model.sci(s.r3, 3), model.sci(s.T2, 3)].forEach(v => el("td", {class: "zsa-cg-num"}, row, v));
    });
  }
  function recordOrbit() {
    if (!orbited()) orbitNote = [w("Put the satellite in orbit first, so the timer can time it."), {}];
    else {
      const s = orbitNow();
      const same = orbits.findIndex(x => x.r === s.r && x.sat === s.sat);
      if (same >= 0) orbitNote = [w("That trial is already in the table (trial {n})."), {n: same + 1}];
      else { orbits.push(s); orbitNote = [w("Trial {n} recorded."), {n: orbits.length}]; }
    }
    drawBench("record-orbit"); drawTask("record-orbit"); drawTrack();
    announce(say(orbitNote));
  }
  const radiiIn = () => new Set(orbits.map(s => s.r)).size;
  const orbitFit = () => radiiIn() >= 2 ? model.fit(orbits.map(s => [s.r3, s.T2])) : null;

  // ---- Graphs ----
  // A scatter plot with a best-fit line for each series. Series are told apart by marker shape as well as color.
  const MARKERS = {
    circle: (g, x, y, c) => svg("circle", {cx: x, cy: y, r: 6, fill: c, stroke: "#ffffff", "stroke-width": 2}, g),
    square: (g, x, y, c) => svg("rect", {x: x - 6, y: y - 6, width: 12, height: 12, fill: c, stroke: "#ffffff", "stroke-width": 2}, g),
    triangle: (g, x, y, c) => svg("path", {d: `M${x} ${y - 8}L${x + 7} ${y + 5}H${x - 7}Z`, fill: c, stroke: "#ffffff", "stroke-width": 2}, g),
    diamond: (g, x, y, c) => svg("path", {d: `M${x} ${y - 8}L${x + 8} ${y}L${x} ${y + 8}L${x - 8} ${y}Z`, fill: c, stroke: "#ffffff", "stroke-width": 2}, g)
  };
  function nice(max) { for (const v of [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 30, 32, 40, 60, 80, 100, 120, 160, 200]) if (max <= v) return v; return Math.ceil(max / 50) * 50; }
  function plot(parent, o) {
    const box = el("section", {class: "zsa-cg-graph", "aria-labelledby": "zsa-cg-graph-title"}, parent);
    el("h3", {id: "zsa-cg-graph-title"}, box, o.title);
    const W = 540, H = 320, L = 70, Bm = 52, R = 32, TOP = 16;
    const X = x => L + x / o.xmax * (W - L - R), Y = y => H - Bm - y / o.ymax * (H - Bm - TOP);
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-cg-plot", role: "img", "aria-labelledby": "zsa-cg-plot-title"}, box);
    svg("title", {id: "zsa-cg-plot-title"}, pic, o.desc);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    for (let k = 0; k <= 4; k++) {
      const y = o.ymax * k / 4, x = o.xmax * k / 4;
      svg("path", {d: `M${L} ${Y(y)}H${W - R}`, stroke: "#e0e7ff"}, pic);
      svg("text", {x: L - 8, y: Y(y) + 5, "text-anchor": "end", class: "zsa-cg-axis", "aria-hidden": "true"}, pic, o.yfmt(y));
      svg("path", {d: `M${X(x)} ${TOP}V${H - Bm}`, stroke: "#e0e7ff"}, pic);
      svg("text", {x: X(x), y: H - Bm + 20, "text-anchor": "middle", class: "zsa-cg-axis", "aria-hidden": "true"}, pic, o.xfmt(x));
    }
    svg("path", {d: `M${L} ${TOP}V${H - Bm}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    svg("text", {x: (L + W - R) / 2, y: H - 10, "text-anchor": "middle", class: "zsa-cg-axislabel", "aria-hidden": "true"}, pic, o.xlabel);
    svg("text", {x: 16, y: (TOP + H - Bm) / 2, "text-anchor": "middle", class: "zsa-cg-axislabel", transform: `rotate(-90 16 ${(TOP + H - Bm) / 2})`, "aria-hidden": "true"}, pic, o.ylabel);
    o.series.forEach(s => {
      if (s.fit) {
        // The line across the plot, clipped to the axes.
        const xa = Math.max(0, s.fit.intercept < 0 ? -s.fit.intercept / s.fit.slope : 0), xb = o.xmax * 0.98;
        let x1 = xb, y1 = s.fit.slope * xb + s.fit.intercept;
        if (y1 > o.ymax) { x1 = (o.ymax - s.fit.intercept) / s.fit.slope; y1 = o.ymax; }
        if (y1 < 0) { x1 = -s.fit.intercept / s.fit.slope; y1 = 0; }
        svg("path", {d: `M${X(xa)} ${Y(Math.max(0, s.fit.slope * xa + s.fit.intercept))}L${X(x1)} ${Y(y1)}`, stroke: s.color, "stroke-width": 2, "stroke-dasharray": "7 5", opacity: 0.85}, pic);
      }
      s.points.forEach(([x, y]) => MARKERS[s.marker](pic, X(x), Y(y), s.color));
    });
    if (o.series.some(s => s.points.length)) {
      const legend = el("ul", {class: "zsa-cg-legendlist"}, box);
      o.series.filter(s => s.points.length).forEach(s => {
        const li = el("li", {}, legend);
        const k = svg("svg", {viewBox: "0 0 20 20", width: 20, height: 20, "aria-hidden": "true"}, li);
        MARKERS[s.marker](k, 10, 10, s.color);
        el("span", {}, li, s.name + (s.fit && o.slopetext ? " · " + t("slope {s}", {s: o.slopetext}) : ""));
      });
    }
    el("p", {class: "zsa-cg-small", id: "zsa-cg-plot-note"}, box, o.desc);
  }
  const whirlSlope = f => fx(f.slope) + " N·s²/m";
  function whirlGraph(parent) {
    const show = ok(checks.a), pts = show ? whirls : [];
    const f = show ? whirlFit() : null;
    const xmax = nice(Math.max(4, ...pts.map(s => s.a)) * 1.05), ymax = 3;
    const series = [{name: t("Puck X"), marker: "circle", color: "#b91c1c", points: pts.map(s => [s.a, s.F]), fit: f}];
    const desc = !whirls.length ? t("No points yet. Record whirls to plot them.")
      : !show ? t("The points appear when step 2 of part 1 is right.")
        : t("{n} points of m_h g against a_c. They lie on a straight line through the origin: the net force is Puck X's mass times its acceleration.", {n: whirls.length}) +
          (f ? " " + t("The best-fit line has slope {s}.", {s: whirlSlope(f)}) : "");
    plot(parent, {title: t("Graph: m_h g against a_c"), xmax, ymax, xfmt: x => String(Math.round(x * 100) / 100), yfmt: y => y.toFixed(2),
      xlabel: t("Centripetal acceleration, a_c (m/s²)"), ylabel: t("Tension, m_h g (N)"), series, desc, slopetext: f ? whirlSlope(f) : ""});
  }
  const loopSlope = f => fx(f.slope) + " kg/m";
  function loopGraph(parent) {
    const f = loopFit();
    const ymax = nice(Math.max(4, ...loops.map(s => s.N)) * 1.05);
    const series = [{name: t("Cart X"), marker: "square", color: "#c2410c", points: loops.map(s => [s.v2, s.N]), fit: f}];
    const desc = !loops.length ? t("No points yet. Record loop runs to plot them.")
      : t("{n} points of N against v². They lie on a straight line that meets N = 0 at v² = gR, about 2.9 m²/s², the slowest the cart can go at the top.", {n: loops.length}) +
        (f ? " " + t("The best-fit line has slope {s}.", {s: loopSlope(f)}) : "");
    plot(parent, {title: t("Graph: N against v²"), xmax: 12, ymax, xfmt: x => String(x), yfmt: y => String(Math.round(y * 100) / 100),
      xlabel: t("Speed at the top squared, v² (m²/s²)"), ylabel: t("Normal force at the top, N (N)"), series, desc, slopetext: f ? loopSlope(f) : ""});
  }
  // T² against r³ is drawn in units of 10⁹ s² and 10²¹ m³; the fit (and its slope) is in s² and m³.
  const orbitSlope = f => model.sci(f.slope, 3) + " s²/m³";
  const SAT_STYLE = {100: ["circle", "#0f766e"], 1000: ["diamond", "#6d28d9"]};
  function orbitGraph(parent) {
    const f = orbitFit();
    const scaled = f ? {slope: f.slope * 1e21 / 1e9, intercept: f.intercept / 1e9} : null;
    const ymax = nice(Math.max(4, ...orbits.map(s => s.T2 / 1e9)) * 1.05);
    const series = model.SATS.map(m => ({name: t("{m} kg satellite", {m: String(m)}), marker: SAT_STYLE[m][0], color: SAT_STYLE[m][1],
      points: orbits.filter(s => s.sat === m).map(s => [s.r3 / 1e21, s.T2 / 1e9]), fit: m === 100 ? scaled : null}));
    const desc = !orbits.length ? t("No points yet. Record orbits to plot them.")
      : t("{n} points of T² against r³. They lie on one straight line through the origin, whatever the satellite's mass: Kepler's third law.", {n: orbits.length}) +
        (f ? " " + t("The best-fit line has slope {s}.", {s: orbitSlope(f)}) : "");
    plot(parent, {title: t("Graph: T² against r³"), xmax: 64, ymax, xfmt: x => String(x), yfmt: y => String(Math.round(y * 100) / 100),
      xlabel: t("Orbit radius cubed, r³ (× 10²¹ m³)"), ylabel: t("Period squared, T² (× 10⁹ s²)"), series, desc, slopetext: f ? orbitSlope(f) : ""});
  }

  // ---- Part 4: forces ----
  // Four pictures, each with one question. The arrows appear when the answer is right.
  const SITUATIONS = {
    A: {title: w("Picture A: the string breaks"), check: "fA",
      text: w("Seen from above, Puck X is going counterclockwise around the hole. The string breaks at the instant shown. The table has no friction.")},
    B: {title: w("Picture B: the top of the loop"), check: "fB",
      text: w("Cart X is upside down at the top of the loop, moving to the left. It stays on the track.")},
    C: {title: w("Picture C: the bottom of the loop"), check: "fC",
      text: w("Cart X is at the bottom of the loop, moving to the right at speed v.")},
    D: {title: w("Picture D: the satellite"), check: "fD",
      text: w("The satellite is in a circular orbit around Planet X. Its velocity is along the orbit.")}
  };
  const SITU_IDS = ["A", "B", "C", "D"];
  function drawForceScene(box) {
    const id = situation, done = ok(checks[SITUATIONS[id].check]);
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-cg-scene", role: "img", "aria-labelledby": "zsa-cg-scene-title"}, box);
    const defs = svg("defs", {}, pic);
    gradient(defs, "zsa-cg-f-bg", [[0, "#1f2a52"], [1, "#0f1530"]]);
    gradient(defs, "zsa-cg-f-puck", [[0, "#fca5a5"], [0.5, "#dc2626"], [1, "#7f1d1d"]]);
    gradient(defs, "zsa-cg-l-cart", [[0, "#fdba74"], [0.5, "#ea580c"], [1, "#7c2d12"]]);
    gradient(defs, "zsa-cg-o-gold", [[0, "#fde68a"], [0.5, "#d97706"], [1, "#78350f"]]);
    radial(defs, "zsa-cg-o-planet", [[0, "#a7f3d0"], [0.45, "#0d9488"], [1, "#134e4a"]], 0.35, 0.35);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#zsa-cg-f-bg)"}, pic);
    svg("text", {x: 380, y: 34, "text-anchor": "middle", class: "zsa-cg-svglabel", fill: "#e0e7ff", "aria-hidden": "true"}, pic, t(SITUATIONS[id].title));
    const words = [t(SITUATIONS[id].title)];
    const tip = (x, y, text, color, anchor) => svg("text", {x, y, "text-anchor": anchor || "start", class: "zsa-cg-svgsmall", fill: color, "aria-hidden": "true"}, pic, text);
    if (id === "A") {
      const cx = 380, cy = 250, r = 150;
      svg("circle", {cx, cy, r: 205, fill: "#bfdbfe", opacity: 0.18}, pic);
      svg("circle", {cx, cy, r, fill: "none", stroke: "#93c5fd", "stroke-width": 2, "stroke-dasharray": "7 6"}, pic);
      svg("circle", {cx, cy, r: 6, fill: "#0f172a", stroke: "#93c5fd"}, pic);
      const px = cx + r, py = cy;
      svg("path", {d: `M${cx} ${cy}L${px - 40} ${py}M${px - 26} ${py}L${px - 16} ${py}`, stroke: "#e2e8f0", "stroke-width": 2}, pic);
      svg("path", {d: `M${px - 36} ${py - 8}l8 16M${px - 28} ${py - 8}l8 16`, stroke: "#fbbf24", "stroke-width": 2.5}, pic);
      // The four paths: 1 straight out, 2 the circle, 3 the tangent, 4 a spiral in
      const paths = {1: `M${px} ${py}H${px + 170}`, 2: `M${px} ${py}A${r} ${r} 0 0 0 ${cx} ${cy - r}`, 3: `M${px} ${py}V${py - 200}`,
        4: `M${px} ${py}C${px} ${py - 80} ${cx + 40} ${cy - 70} ${cx + 30} ${cy - 20}`};
      const ends = {1: [px + 178, py + 6], 2: [cx - 16, cy - r - 8], 3: [px + 10, py - 196], 4: [cx + 44, cy - 16]};
      Object.keys(paths).forEach(k => {
        const right = k === "3";
        svg("path", {d: paths[k], stroke: done && right ? C_V : "#cbd5e1", "stroke-width": done && right ? 4 : 2, fill: "none", "stroke-dasharray": done && right ? null : "5 6", opacity: done && !right ? 0.35 : 0.95}, pic);
        tip(ends[k][0], ends[k][1], k, done && right ? C_V : "#e2e8f0");
      });
      const puck = svg("g", {transform: `translate(${px} ${py})`}, pic);
      svg("circle", {r: 15, fill: "url(#zsa-cg-f-puck)", stroke: "#450a0a"}, puck);
      tip(px + 22, py + 30, t("Puck X"), "#fecaca");
      if (done) { arrow(pic, C_V).setAttribute("d", arrowPath(px, py, px, py - 80)); tip(px + 12, py - 66, "v", C_V); }
      words.push(done ? t("Path 3: the puck goes straight along the tangent, in the direction of its velocity.") : t("Four paths are drawn from the puck, numbered 1 to 4."));
    } else if (id === "B" || id === "C") {
      const cx = 380, cy = id === "B" ? 290 : 150, r = 170, topSide = id === "B";
      svg("circle", {cx, cy, r: r + 4, fill: "none", stroke: "#a78bfa", "stroke-width": 8}, pic);
      svg("circle", {cx, cy, r: 5, fill: "#e2e8f0"}, pic);
      tip(cx + 10, cy + 5, t("center"), "#e2e8f0");
      const y = topSide ? cy - r : cy + r;
      const cart = svg("g", {transform: `translate(${cx} ${y}) ${topSide ? "rotate(180)" : ""} scale(2.2)`}, pic);
      cartShape(cart);
      const mid = topSide ? y + 22 : y - 22;
      const moveDir = topSide ? -1 : 1;
      arrow(pic, C_V, {"stroke-width": 3, opacity: 0.8}).setAttribute("d", arrowPath(cx + moveDir * 46, topSide ? y + 22 : y - 22, cx + moveDir * 110, topSide ? y + 22 : y - 22));
      tip(cx + moveDir * 118, (topSide ? y + 22 : y - 22) + 6, "v", C_V, moveDir < 0 ? "end" : "start");
      if (done) {
        if (topSide) {
          arrow(pic, C_N).setAttribute("d", arrowPath(cx - 12, mid, cx - 12, mid + 70)); tip(cx - 22, mid + 62, "N", C_N, "end");
          arrow(pic, C_W).setAttribute("d", arrowPath(cx + 12, mid, cx + 12, mid + 56)); tip(cx + 22, mid + 52, "mg", C_W);
          tip(cx, mid + 112, t("Both point toward the center."), "#e2e8f0", "middle");
        } else {
          arrow(pic, C_N).setAttribute("d", arrowPath(cx - 12, mid, cx - 12, mid - 120)); tip(cx - 22, mid - 100, "N", C_N, "end");
          arrow(pic, C_W).setAttribute("d", arrowPath(cx + 12, mid, cx + 12, mid + 46)); tip(cx + 22, mid + 40, "mg", C_W);
          tip(cx, mid - 150, t("N > mg: the net force points up, toward the center."), "#e2e8f0", "middle");
        }
      }
      words.push(done ? (topSide ? t("At the top, the normal force N and the weight mg both point down, toward the center.") : t("At the bottom, the normal force N points up and is longer than the weight mg, which points down."))
        : t("The forces are drawn when your answer is right."));
    } else {
      const cx = 300, cy = 250, r = 170;
      const sky = model.random(4242);
      for (let i = 0; i < 70; i++) svg("circle", {cx: (sky() * 760).toFixed(1), cy: (sky() * 470).toFixed(1), r: (0.5 + sky()).toFixed(2), fill: "#ffffff", opacity: 0.6}, pic);
      svg("circle", {cx, cy, r, fill: "none", stroke: "#93c5fd", "stroke-width": 2, "stroke-dasharray": "7 6"}, pic);
      svg("circle", {cx, cy, r: 48, fill: "url(#zsa-cg-o-planet)", stroke: "#99f6e4"}, pic);
      tip(cx, cy + 70, t("Planet X"), "#99f6e4", "middle");
      const a = Math.PI / 4, sx = cx + r * Math.cos(a), sy = cy - r * Math.sin(a);
      const sat = svg("g", {transform: `translate(${sx} ${sy}) scale(1.4)`}, pic);
      satShape(sat, false);
      arrow(pic, C_V).setAttribute("d", arrowPath(sx, sy, sx - 80 * Math.sin(a), sy - 80 * Math.cos(a)));
      tip(sx - 94 * Math.sin(a) - 4, sy - 94 * Math.cos(a), "v", C_V, "end");
      if (done) {
        arrow(pic, C_F).setAttribute("d", arrowPath(sx, sy, sx - 70 * Math.cos(a), sy + 70 * Math.sin(a)));
        tip(sx - 70 * Math.cos(a) + 8, sy + 70 * Math.sin(a) + 22, "F_g", C_F);
        svg("path", {d: `M${sx - 14 * Math.cos(a) - 14 * Math.sin(a)} ${sy + 14 * Math.sin(a) - 14 * Math.cos(a)}l${14 * Math.cos(a)} ${-14 * Math.sin(a)}`, stroke: "#e2e8f0", "stroke-width": 1.5, fill: "none"}, pic);
        tip(560, 420, t("F_g is at right angles to v."), "#e2e8f0", "middle");
      }
      words.push(done ? t("Gravity on the satellite points to the center of Planet X, at right angles to its velocity.") : t("The velocity arrow is drawn. The force is drawn when your answer is right."));
    }
    svg("title", {id: "zsa-cg-scene-title"}, pic, words.join(" "));
    pic.prepend(pic.lastChild);
  }
  const FA_NOTES = {
    tangent: w("Right. With no string there is no net force, so the puck keeps its velocity (Newton's first law): it goes straight along the tangent, path 3."),
    outward: w("Nothing pushes the puck outward. Once the string breaks there is no force at all, so it keeps the velocity it had, along the tangent."),
    circle: w("Going around a circle needs a net force toward the center. Without the string there is none, so the puck goes straight."),
    inward: w("The string pulled the puck inward, but once it breaks nothing pulls at all. The puck goes straight along the tangent.")
  };
  const FB_NOTES = {
    both: w("Right. At the top the track is above the cart and pushes it down, and gravity pulls it down. Both point toward the center: N + mg = mv² ÷ R."),
    normal: w("Gravity points down too, and at the top down is toward the center. Both forces point toward the center."),
    weight: w("The track is above the cart at the top, so it pushes down on it, toward the center. The force sensor reads it."),
    outward: w("There is no outward force on the cart. The net force toward the center, mv² ÷ R, comes from N and mg together.")
  };
  const FC_NOTES = {
    more: w("Right. The cart is moving in a circle, so the net force points up, toward the center: N − mg = mv² ÷ R. So N is bigger than mg."),
    equal: w("If N equaled mg, the net force would be zero and the cart would go straight. It curves up, so the net force points up: N > mg."),
    less: w("The center is above the cart, so the net force must point up: N − mg = mv² ÷ R. N is bigger than mg."),
    zero: w("The track holds the cart up and also curves it upward: N − mg = mv² ÷ R, so N is bigger than mg.")
  };
  const FD_NOTES = {
    direction: w("Right. Gravity is at right angles to the velocity, so it does no work and the speed stays the same. It only turns the velocity: it is the centripetal force."),
    slow: w("Gravity is at right angles to the velocity, so it does no work on the satellite. Its speed does not change in a circular orbit."),
    speed: w("Gravity is at right angles to the velocity, so it does no work on the satellite. Its speed does not change in a circular orbit."),
    none: w("The satellite is not weightless: Planet X's gravity pulls on it all the time. That pull is what keeps turning it around the planet.")
  };
  function stepForces(task) {
    el("p", {}, task, t("In every kind of circular motion, something must pull or push toward the center. Answer a question for each picture; its arrows appear on the bench when you are right."));
    const list = el("div", {class: "zsa-cg-chartpick", role: "group", "aria-label": t("Choose a picture")}, task);
    SITU_IDS.forEach(id => {
      const done = ok(checks[SITUATIONS[id].check]);
      const b = button(t("Picture {id}", {id}) + (done ? " ✓" : ""), null, {class: "zsa-btn zsa-cg-togglebtn zsa-cg-pickbtn", "aria-pressed": situation === id ? "true" : "false", "data-zsa-key": "situation:" + id}, list, () => {
        situation = id; drawBench(); drawTask("situation:" + id); announce(t(SITUATIONS[id].title));
      });
      if (done) el("span", {class: "zsa-sr-only"}, b, " " + t("(done)"));
    });
    const c = SITUATIONS[situation], box = el("section", {class: "zsa-cg-xcard", "aria-labelledby": "zsa-cg-situ-title"}, task);
    el("h3", {id: "zsa-cg-situ-title"}, box, t(c.title));
    el("p", {}, box, t(c.text));
    const nextId = SITU_IDS.find(id => !ok(checks[SITUATIONS[id].check]));
    const after = nextId && nextId !== situation ? "next-situation" : "next";
    if (situation === "A") simple(box, "fA", t("Which path does the puck take after the string breaks?"), ["tangent", "outward", "circle", "inward"],
      {tangent: w("Path 3: straight ahead, along the tangent"), outward: w("Path 1: straight out, away from the hole"), circle: w("Path 2: on around the circle"), inward: w("Path 4: a spiral in toward the hole")}, FA_NOTES, 41, after);
    else if (situation === "B") simple(box, "fB", t("Which forces on the cart point toward the center of the loop?"), ["both", "normal", "weight", "outward"],
      {both: w("The normal force and the weight"), normal: w("Only the normal force"), weight: w("Only the weight"), outward: w("Neither: a force pushes it outward")}, FB_NOTES, 42, after);
    else if (situation === "C") simple(box, "fC", t("How does the normal force, N, compare with the cart's weight, mg?"), ["more", "equal", "less", "zero"],
      {more: w("N is bigger than mg"), equal: w("N equals mg"), less: w("N is smaller than mg"), zero: w("N is zero")}, FC_NOTES, 43, after);
    else simple(box, "fD", t("What does Planet X's gravity do to the satellite?"), ["direction", "slow", "speed", "none"],
      {direction: w("It changes only the direction of its velocity"), slow: w("It slows the satellite down"), speed: w("It speeds the satellite up"), none: w("Nothing: in orbit the satellite is weightless")}, FD_NOTES, 44, after);
    if (ok(checks[c.check]) && nextId && nextId !== situation) {
      button(t("Go on to picture {id}", {id: nextId}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next-situation"}, el("div", {class: "zsa-cg-row"}, box), () => {
        situation = nextId; drawBench(); drawTask("situation:" + nextId); announce(t(SITUATIONS[nextId].title));
      });
    }
    if (partDone(4)) nextPart(task, 5, t("A string, a track or gravity can supply the force toward the center. Now explain why the satellite's mass does not matter."));
  }

  // ---- The bench ----
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    anim = null;
    el("h2", {class: "zsa-cg-benchtitle"}, bench, part === 5 ? t("Your results") : part === 4 ? t("Force pictures") : part === 3 ? t("Orbit bench") : part === 2 ? t("Loop bench") : t("Whirl bench"));
    if (part === 1) {
      const box = el("div", {class: "zsa-cg-scenebox"}, bench);
      drawWhirlScene(el("div", {id: "zsa-cg-scenebox"}, box));
      whirlReadouts(el("div", {id: "zsa-cg-reads"}, box));
      whirlControls(box);
      whirlTable(bench);
      whirlGraph(bench);
    } else if (part === 2) {
      const box = el("div", {class: "zsa-cg-scenebox"}, bench);
      drawLoopScene(el("div", {id: "zsa-cg-scenebox"}, box));
      loopReadouts(el("div", {id: "zsa-cg-reads"}, box));
      loopControls(box);
      loopTable(bench);
      loopGraph(bench);
    } else if (part === 3) {
      const box = el("div", {class: "zsa-cg-scenebox"}, bench);
      drawOrbitScene(el("div", {id: "zsa-cg-scenebox"}, box));
      orbitReadouts(el("div", {id: "zsa-cg-reads"}, box));
      orbitControls(box);
      orbitTable(bench);
      orbitGraph(bench);
    } else if (part === 4) {
      const box = el("div", {class: "zsa-cg-scenebox"}, bench);
      drawForceScene(el("div", {id: "zsa-cg-scenebox"}, box));
    } else {
      whirlTable(bench);
      loopTable(bench);
      orbitTable(bench);
      orbitGraph(bench);
    }
    if (keep) focusKey(keep);
  }

  // ---- The task card ----
  function drawTask(key) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-cg-eyebrow"}, task, t("Part {n} of 5", {n: part}));
    el("h2", {id: "zsa-cg-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepWhirl(task);
    else if (part === 2) stepLoop(task);
    else if (part === 3) stepOrbit(task);
    else if (part === 4) stepForces(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-cg-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-cg-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-cg-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, text]) => {
      const lab = el("label", {class: "zsa-cg-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-cg-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, text);
    });
    const row = el("div", {class: "zsa-cg-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-cg-fb-" + o.id);
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  const valued = (parent, id, legend, src, keys, notes, values, salt, after) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, src[k]]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values]})});
  const simple = (parent, id, legend, keys, labels, notes, salt, after, values) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, t(labels[k])]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values || {}]})});
  function known(parent, items) { const ul = el("ul", {class: "zsa-cg-known"}, parent); items.forEach(x => el("li", {}, ul, x)); }

  // ---- Part 1: whirl ----
  const V_NOTES = {
    right: w("Right. In one period the puck goes once around the circle: v = 2πr ÷ T = 2π(0.400 m) ÷ {T} s = {value}."),
    nopi: w("In one period the puck goes around the whole circle, a distance of 2πr, not r."),
    half: w("The distance around a circle is 2πr, not πr."),
    times: w("Speed is distance ÷ time: divide 2πr by T.")
  };
  const A_NOTES = {
    right: w("Right. a_c = v² ÷ r = ({v} m/s)² ÷ 0.400 m = {value}. It points toward the center of the circle."),
    nosq: w("Square the speed: a_c = v² ÷ r."),
    times: w("Divide by the radius, do not multiply: a_c = v² ÷ r."),
    nor: w("Divide v² by the radius: a_c = v² ÷ r.")
  };
  const M_NOTES = {
    right: w("Right. F_net = Ma_c, so M = m_h g ÷ a_c = (0.100 kg)(9.8 m/s²) ÷ {a} = {value}."),
    nog: w("The tension is the hanging mass's weight, m_h g. Multiply by g = 9.8 m/s² too."),
    times: w("F_net = Ma_c, so M = F_net ÷ a_c. Divide, do not multiply."),
    grams: w("Change the hanging mass to kilograms first: 100 g = 0.100 kg.")
  };
  const RADIUS_NOTES = {
    root: w("Right. T = 2π√(Mr ÷ m_h g), so the period grows with √r: twice the radius, √2 times the period. Check it on the bench with 20 cm and 40 cm."),
    double: w("The puck goes twice as far around, but it also goes faster, since v² = m_h g r ÷ M. T = 2π√(Mr ÷ m_h g) grows with √r."),
    same: w("The same force on a bigger circle gives a different speed and period: T = 2π√(Mr ÷ m_h g) grows with √r."),
    half: w("A bigger circle takes longer to go around, not less: T = 2π√(Mr ÷ m_h g) grows with √r.")
  };
  const PUCK_NOTES = {
    right: w("Right. m_h g = Ma_c, so the slope of m_h g against a_c is Puck X's mass: M = {value}."),
    inv: w("The tension is on the y-axis: m_h g = Ma_c. The slope is M itself, not 1 ÷ M."),
    g: w("The g is already in the tension, m_h g. The slope is M itself; do not multiply by g."),
    div: w("The g is already in the tension, m_h g. The slope is M itself; do not divide by g.")
  };
  function stepWhirl(task) {
    el("p", {}, task, t("Start Puck X and let the light gate time one revolution. The hanging mass stays still, so the string pulls on the puck with a tension equal to the hanging weight, m_h g. That tension is the net force that keeps the puck on its circle."));
    el("p", {class: "zsa-cg-small"}, task, t("Record the 100 g, 40 cm whirl for steps 1 to 3. Then record at least three whirls with other hanging masses or radii for the graph."));
    const row = el("div", {class: "zsa-cg-row"}, task);
    button(t("Set 100 g and 40 cm"), null, {"data-zsa-key": "preset:w", class: "zsa-btn zsa-cg-preset"}, row, () => setWhirl(model.PRESET.hang, model.PRESET.r, "preset:w"));
    const rec = el("div", {class: "zsa-cg-row"}, task);
    runButton(t("Start the puck"), "spin", {class: "zsa-btn", "data-zsa-key": "spin-task", disabled: spin && !spin.done ? true : null}, rec, startWhirl);
    button(t("Record this trial"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-whirl"}, rec, recordWhirl);
    el("p", {class: "zsa-cg-note", id: "zsa-cg-note"}, task, say(whirlNote));
    el("p", {class: "zsa-cg-small"}, task, t("Trials recorded: {n}.", {n: whirls.length}));
    const s0 = model.whirl(run, model.PRESET.hang, model.PRESET.r), st = model.whirlSteps(s0);
    if (!whirls.some(s => s.m === s0.m && s.r === s0.r)) { el("p", {class: "zsa-cg-note"}, task, t("Record the 100 g, 40 cm whirl to open steps 1 to 3.")); return; }
    known(task, ["m_h = 0.100 kg", "r = 0.400 m", "T = " + fx(s0.T) + " s", "g = 9.8 m/s²"]);
    valued(task, "v", t("Step 1. The light gate read T = {T} s for one revolution. What is Puck X's speed?", {T: fx(s0.T)}),
      st.v, ["right", "nopi", "half", "times"], V_NOTES, {T: fx(s0.T), value: st.v.right}, 11, "check-a");
    if (!ok(checks.v)) { el("p", {class: "zsa-cg-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "a", t("Step 2. What is Puck X's centripetal acceleration?"),
      st.a, ["right", "nosq", "times", "nor"], A_NOTES, {v: fx(s0.v), value: st.a.right}, 12, "check-M");
    if (!ok(checks.a)) { el("p", {class: "zsa-cg-note"}, task, t("Step 3 opens when step 2 is right.")); return; }
    valued(task, "M", t("Step 3. The string's tension, m_h g, is the net force on the puck. What is Puck X's mass?"),
      st.M, ["right", "nog", "times", "grams"], M_NOTES, {a: st.a.right, value: st.M.right}, 13, "check-radius");
    if (!ok(checks.M)) return;
    simple(task, "radius", t("Predict: keep the 100 g hanging mass and move the puck out to twice the radius. The period is:"),
      ["root", "double", "same", "half"], {root: w("√2 times as long"), double: w("twice as long"), same: w("the same"), half: w("half as long")}, RADIUS_NOTES, 14, "check-puck");
    const gbox = el("section", {class: "zsa-cg-xcard", "aria-labelledby": "zsa-cg-puck-title"}, task);
    el("h3", {id: "zsa-cg-puck-title"}, gbox, t("Find Puck X's mass from a graph"));
    el("p", {}, gbox, t("Newton's second law, F_net = Ma_c, says a graph of the tension, m_h g, against a_c is a straight line through the origin with slope M. Record at least three whirls with different settings."));
    el("p", {class: "zsa-cg-small"}, gbox, t("Whirls recorded: {n}.", {n: whirls.length}));
    if (whirls.length < 3) return;
    const f = whirlFit(), SP = model.slopePuck(f.slope), slope = whirlSlope(f);
    valued(gbox, "puck", t("Your best-fit line of m_h g against a_c has slope {s}. What is Puck X's mass?", {s: slope}),
      SP, ["right", "inv", "g", "div"], PUCK_NOTES, {value: SP.right}, 15, "next");
    if (partDone(1)) nextPart(task, 2, t("A net force toward the center keeps an object on a circle: F_net = mv² ÷ r. Next, see what the track does at the top of a loop."));
  }

  // ---- Part 2: loop ----
  const VTOP_NOTES = {
    right: w("Right. mgh = mg(2R) + ½mv², so v = √(2g(h − 2R)) = √(2(9.8 m/s²)(0.400 m)) = {value}. The speed gate read {v} m/s."),
    full: w("That is the speed at the bottom, √(2gh). At the top the cart is 2R = 0.600 m above the floor."),
    oneR: w("The top of the loop is 2R above the floor, not R."),
    nohalf: w("mgΔh = ½mv², so v² = 2gΔh. Keep the 2.")
  };
  const MASS_NOTES = {
    right: w("Right. At the top N and mg both point down, toward the center: N + mg = mv² ÷ R. So m = N ÷ (v² ÷ R − g) = {N} N ÷ (({v} m/s)² ÷ 0.300 m − 9.8 m/s²) = {value}."),
    plus: w("Both forces point toward the center: N + mg = mv² ÷ R, so m = N ÷ (v² ÷ R − g). Subtract g."),
    nog: w("Gravity also pulls toward the center at the top: N + mg = mv² ÷ R. Do not leave out mg."),
    weight: w("N is not the weight. At the top N + mg = mv² ÷ R.")
  };
  const LOWEST_NOTES = {
    h75: w("Right. To stay on the track at the top, N ≥ 0, so mv² ÷ R ≥ mg and v² ≥ gR. Energy gives 2g(h − 2R) ≥ gR, so h ≥ 2.5R = 75 cm. Try 70 cm and 80 cm on the bench."),
    h60: w("From 60 cm the cart would reach the top of the loop with no speed at all. It needs v² ≥ gR at the top to stay on the track."),
    h90: w("3R is more than it needs. Set N = 0 at the top: mv² ÷ R = mg. Energy then gives h = 2.5R."),
    h30: w("From 30 cm the cart only reaches the side of the loop. At the top it needs v² ≥ gR.")
  };
  const CART_NOTES = {
    right: w("Right. The slope is m ÷ R, so m = R × slope = (0.300 m)({slope}) = {value}. Where the line meets N = 0, v² = gR: the slowest speed that stays on the track."),
    slope: w("The slope is m ÷ R, not m. Multiply it by R = 0.300 m."),
    div: w("The slope is m ÷ R, so m = R × slope. Multiply, do not divide."),
    g: w("g is in the intercept, −mg, not in the slope. m = R × slope.")
  };
  function stepLoop(task) {
    el("p", {}, task, t("Let Cart X go from rest. The track is smooth, so the cart's U_g turns into K. At the top of the loop a speed gate reads its speed, and a force sensor reads the normal force, N, from the track."));
    el("p", {class: "zsa-cg-small"}, task, t("Record the 100 cm run for steps 1 and 2. Then record at least three heights that make it over the top for the graph."));
    const row = el("div", {class: "zsa-cg-row"}, task);
    button(t("Set h = 100 cm"), null, {"data-zsa-key": "preset:l", class: "zsa-btn zsa-cg-preset"}, row, () => setLoop(model.PRESET.h, "preset:l"));
    const rec = el("div", {class: "zsa-cg-row"}, task);
    runButton(t("Let Cart X go"), "play", {class: "zsa-btn", "data-zsa-key": "drop-task", disabled: drop && !drop.done ? true : null}, rec, startLoopRun);
    button(t("Record this trial"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-loop"}, rec, recordLoop);
    el("p", {class: "zsa-cg-note", id: "zsa-cg-note"}, task, say(loopNote));
    el("p", {class: "zsa-cg-small"}, task, t("Trials recorded: {n}.", {n: loops.length}));
    const s0 = model.loop(run, model.PRESET.h), st = model.loopSteps(s0);
    if (!loops.some(s => s.h === s0.h)) { el("p", {class: "zsa-cg-note"}, task, t("Record the 100 cm run to open steps 1 and 2.")); return; }
    known(task, ["h = 1.000 m", "R = 0.300 m", "v = " + fx(s0.v) + " m/s", "N = " + fx(s0.N) + " N", "g = 9.8 m/s²"]);
    valued(task, "vtop", t("Step 1. Use energy: what is Cart X's speed at the top of the loop, 2R = 0.600 m above the floor?"),
      st.v, ["right", "full", "oneR", "nohalf"], VTOP_NOTES, {v: fx(s0.v), value: st.v.right}, 21, "check-mass");
    if (!ok(checks.vtop)) { el("p", {class: "zsa-cg-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "mass", t("Step 2. At the top the speed gate read {v} m/s and the force sensor read N = {N} N. What is Cart X's mass?", {v: fx(s0.v), N: fx(s0.N)}),
      st.m, ["right", "plus", "nog", "weight"], MASS_NOTES, {v: fx(s0.v), N: fx(s0.N), value: st.m.right}, 22, "check-lowest");
    if (!ok(checks.mass)) return;
    simple(task, "lowest", t("Predict: what is the lowest release height that keeps Cart X on the track at the top of the loop? (R = 30 cm)"),
      ["h75", "h60", "h90", "h30"], {h75: w("75 cm (2.5R)"), h60: w("60 cm (2R, the top of the loop)"), h90: w("90 cm (3R)"), h30: w("30 cm (R)")}, LOWEST_NOTES, 23, "check-cart");
    const pts = loops.length;
    const gbox = el("section", {class: "zsa-cg-xcard", "aria-labelledby": "zsa-cg-cart-title"}, task);
    el("h3", {id: "zsa-cg-cart-title"}, gbox, t("Find Cart X's mass from a graph"));
    el("p", {}, gbox, t("N + mg = mv² ÷ R gives N = (m ÷ R)v² − mg. A graph of N against v² is a straight line with slope m ÷ R. Record at least three heights that make it over the top."));
    el("p", {class: "zsa-cg-small"}, gbox, t("Heights recorded: {n}.", {n: pts}));
    if (pts < 3) return;
    const f = loopFit(), SC = model.slopeCart(f.slope), slope = loopSlope(f);
    valued(gbox, "cart", t("Your best-fit line of N against v² has slope {s}. What is Cart X's mass?", {s: slope}),
      SC, ["right", "slope", "div", "g"], CART_NOTES, {slope, value: SC.right}, 24, "next");
    if (partDone(2)) nextPart(task, 3, t("At the top of the loop gravity and the track both push toward the center. Next, let gravity do the job alone: a satellite in orbit."));
  }

  // ---- Part 3: orbit ----
  const OV_NOTES = {
    right: w("Right. Change the period to seconds first: {Th} h × 3600 s/h = {Ts}. Then v = 2πr ÷ T = 2π(2.0 × 10⁷ m) ÷ ({Ts}) = {value}."),
    hours: w("The period is in hours. Change it to seconds first: 1 h = 3600 s."),
    nopi: w("In one period the satellite goes around the whole circle, a distance of 2πr."),
    twice: w("The distance around a circle is 2πr, not 4πr.")
  };
  const PM_NOTES = {
    right: w("Right. GMm ÷ r² = mv² ÷ r gives M = v²r ÷ G = ({v})²(2.0 × 10⁷ m) ÷ (6.67 × 10⁻¹¹ N·m²/kg²) = {value}."),
    vr: w("Square the speed: GMm ÷ r² = mv² ÷ r gives M = v²r ÷ G."),
    r2: w("One r cancels: GMm ÷ r² = mv² ÷ r gives M = v²r ÷ G."),
    div: w("Multiply by r, do not divide: M = v²r ÷ G.")
  };
  const SAT_NOTES = {
    same: w("Right. The satellite's mass cancels: GMm ÷ r² = mv² ÷ r gives v² = GM ÷ r. Every satellite at this radius has the same speed and period. Try it on the bench."),
    longer: w("A heavier satellite feels more gravity, but it also needs more force to turn. The mass cancels, so the period is the same."),
    shorter: w("Gravity pulls harder on the heavier satellite, but it has more inertia too. The mass cancels, so the period is the same."),
    root: w("The satellite's mass cancels: v² = GM ÷ r. The period does not change at all.")
  };
  const KEPLER_NOTES = {
    eight: w("Right. T = 2π√(r³ ÷ GM), so T² grows with r³. Four times the radius gives 4³ = 64 times T², so 8 times T. Compare 1.0 and 4.0 × 10⁷ m on the bench."),
    four: w("The satellite goes farther around, and more slowly too: T² grows with r³, so T grows faster than r."),
    sixteen: w("T² grows with r³, not T with r²: 4³ = 64 times T², so 8 times T."),
    two: w("T grows faster than r, not more slowly: T² grows with r³.")
  };
  const PLANET_NOTES = {
    right: w("Right. The slope is 4π² ÷ GM, so M = 4π² ÷ (G × slope) = 4π² ÷ ((6.67 × 10⁻¹¹)({slope})) = {value}."),
    nopi: w("The slope is 4π² ÷ GM. Keep the 4π²: M = 4π² ÷ (G × slope)."),
    nog: w("The slope is 4π² ÷ GM. Divide by G too: M = 4π² ÷ (G × slope)."),
    flip: w("The slope is 4π² ÷ GM, so M = 4π² ÷ (G × slope), not G × slope ÷ 4π².")
  };
  function stepOrbit(task) {
    el("p", {}, task, t("Put a satellite in a circular orbit around Planet X and time one orbit. Gravity is the only force on the satellite, so gravity is the centripetal force: GMm ÷ r² = mv² ÷ r."));
    el("p", {class: "zsa-cg-small"}, task, t("Record the 100 kg satellite at 2.0 × 10⁷ m for steps 1 and 2. Then record at least three orbit radii for the graph."));
    const row = el("div", {class: "zsa-cg-row"}, task);
    button(t("Set 100 kg and 2.0 × 10⁷ m"), null, {"data-zsa-key": "preset:o", class: "zsa-btn zsa-cg-preset"}, row, () => setOrbit(model.PRESET.orbit, model.PRESET.sat, "preset:o"));
    const rec = el("div", {class: "zsa-cg-row"}, task);
    runButton(t("Put it in orbit"), "spin", {class: "zsa-btn", "data-zsa-key": "go-task", disabled: trip && !trip.done ? true : null}, rec, startOrbit);
    button(t("Record this trial"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-orbit"}, rec, recordOrbit);
    el("p", {class: "zsa-cg-note", id: "zsa-cg-note"}, task, say(orbitNote));
    el("p", {class: "zsa-cg-small"}, task, t("Trials recorded: {n}.", {n: orbits.length}));
    const s0 = model.orbit(run, model.PRESET.orbit, model.PRESET.sat), st = model.orbitSteps(s0);
    if (!orbits.some(s => s.r === s0.r && s.sat === s0.sat)) { el("p", {class: "zsa-cg-note"}, task, t("Record the 100 kg satellite at 2.0 × 10⁷ m to open steps 1 and 2.")); return; }
    const Ts = model.sci(s0.T, 3) + " s";
    known(task, ["r = 2.0 × 10⁷ m", "T = " + fx(s0.Th) + " h", "G = 6.67 × 10⁻¹¹ N·m²/kg²"]);
    valued(task, "ov", t("Step 1. The timer read T = {Th} h for one orbit. What is the satellite's speed?", {Th: fx(s0.Th)}),
      st.v, ["right", "hours", "nopi", "twice"], OV_NOTES, {Th: fx(s0.Th), Ts, value: st.v.right}, 31, "check-planetM");
    if (!ok(checks.ov)) { el("p", {class: "zsa-cg-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "planetM", t("Step 2. Gravity is the centripetal force on the satellite. What is Planet X's mass?"),
      st.M, ["right", "vr", "r2", "div"], PM_NOTES, {v: st.v.right, value: st.M.right}, 32, "check-sat");
    if (!ok(checks.planetM)) return;
    simple(task, "sat", t("The 1000 kg satellite is put in the same 2.0 × 10⁷ m orbit. Its period is:"),
      ["same", "longer", "shorter", "root"], {same: w("the same"), longer: w("10 times as long"), shorter: w("one tenth as long"), root: w("√10 times as long")}, SAT_NOTES, 33, "check-kepler");
    simple(task, "kepler", t("Predict: a satellite circles Planet X at 4 times the radius. Its period is:"),
      ["eight", "four", "sixteen", "two"], {eight: w("8 times as long"), four: w("4 times as long"), sixteen: w("16 times as long"), two: w("2 times as long")}, KEPLER_NOTES, 34, "check-planet");
    const gbox = el("section", {class: "zsa-cg-xcard", "aria-labelledby": "zsa-cg-planet-title"}, task);
    el("h3", {id: "zsa-cg-planet-title"}, gbox, t("Find Planet X's mass from a graph"));
    el("p", {}, gbox, t("GMm ÷ r² = mv² ÷ r with v = 2πr ÷ T gives T² = (4π² ÷ GM)r³. A graph of T² against r³ is a straight line through the origin with slope 4π² ÷ GM. Record at least three orbit radii."));
    el("p", {class: "zsa-cg-small"}, gbox, t("Orbit radii recorded: {n}.", {n: radiiIn()}));
    if (radiiIn() < 3) return;
    const f = orbitFit(), SP = model.slopePlanet(f.slope), slope = orbitSlope(f);
    valued(gbox, "planet", t("Your best-fit line of T² against r³ has slope {s}. What is Planet X's mass?", {s: slope}),
      SP, ["right", "nopi", "nog", "flip"], PLANET_NOTES, {slope, value: SP.right}, 35, "next");
    if (partDone(3)) nextPart(task, 4, t("Gravity is the centripetal force for an orbit, and the satellite's mass cancels. Next, look at the forces in each kind of circular motion."));
  }

  // ---- Part 5: claim, evidence and reasoning ----
  function spec() {
    const T = model.orbit(run, model.PRESET.orbit, 100).Th;
    const h = x => fx(x) + " h";
    return {
      claim: {text: w("A satellite's period {result} its mass."), fixed: {},
        blanks: {result: [["no", w("does not depend on")], ["more", w("gets longer with")], ["less", w("gets shorter with")]]}},
      evidence: {text: w("At r = 2.0 × 10⁷ m the timer read {t100} for the 100 kg satellite and {t1000} for the 1000 kg satellite, and on the graph of T² against r³ both satellites' points fall on {line}."),
        fixed: {t100: h(T)},
        blanks: {t1000: [["right", h(T)], ["ten", h(T * 10)], ["tenth", h(T / 10)]],
          line: [["one", w("one line")], ["two", w("two different lines")], ["none", w("no line at all")]]}},
      reasoning: {text: w("Gravity is the only force on the satellite, so it is the {force}: GMm ÷ r² = mv² ÷ r. The satellite's mass, m, is on {sides} of this equation, so it {cancel}. The speed, from v² = GM ÷ r, and the period depend only on {only}."),
        fixed: {},
        blanks: {force: [["cent", w("centripetal force")], ["out", w("force that pushes it outward")], ["bal", w("force balanced by a centrifugal force")]],
          sides: [["both", w("both sides")], ["left", w("only the left side")], ["right", w("only the right side")]],
          cancel: [["cancels", w("cancels")], ["doubles", w("counts twice")], ["stays", w("stays in the answer")]],
          only: [["planet", w("Planet X's mass and the orbit radius")], ["sat", w("the satellite's mass")], ["speed", w("how fast the satellite was launched")]]},
        right: {force: "cent", sides: "both", cancel: "cancels", only: "planet"}}
    };
  }
  const BLANK_NAMES = {result: w("Word bank: how the period depends on the mass"), t1000: w("Word bank: the 1000 kg satellite's period"), line: w("Word bank: the graph"),
    force: w("Word bank: what gravity is here"), sides: w("Word bank: where m appears"), cancel: w("Word bank: what happens to m"), only: w("Word bank: what the period depends on")};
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
  const REASON_NOTES = {force: w("Gravity is the only force, and it points to the center, so it is the centripetal force. Nothing pushes the satellite outward."),
    sides: w("m is in GMm ÷ r² and in mv² ÷ r: it is on both sides."),
    cancel: w("A factor on both sides of an equation cancels."),
    only: w("v² = GM ÷ r has no m in it: only Planet X's mass and the radius are left.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["result"])) res.claim = {ok: false, text: w("Choose how the period depends on the satellite's mass.")};
    else res.claim = p.result === "no" ? {ok: true} : {ok: false, text: w("Compare your 100 kg and 1000 kg orbits at the same radius.")};
    if (missing(["t1000", "line"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else if (p.t1000 !== "right") res.evidence = {ok: false, text: w("Use the timer's reading for the 1000 kg satellite at 2.0 × 10⁷ m.")};
    else res.evidence = p.line === "one" ? {ok: true} : {ok: false, text: w("Look at the graph of T² against r³ in part 3: do the two satellites' points fall on one line?")};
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
    const box = el("section", {class: "zsa-cg-builder", "aria-labelledby": "zsa-cg-cer-title"}, parent);
    el("h3", {id: "zsa-cg-cer-title"}, box, t("Why doesn't a satellite's period depend on its mass?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-cg-cer"}, box);
      const h = el("p", {class: "zsa-cg-cer-head"}, sec);
      el("span", {class: "zsa-cg-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-cg-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-cg-cer-mark zsa-cg-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-cg-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, isNumber(text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-cg", legend: plain(t(BLANK_NAMES[name])), name: "zsa-cg-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-cg-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-cg-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your orbit results on the bench."));
    builder(task);
    if (!partDone(5)) return;
    const box = el("div", {class: "zsa-cg-done"}, task);
    el("p", {}, box, t("Circular motion needs a net force toward the center, F_net = mv² ÷ r. A string, a track or gravity can supply it, and for an orbit the satellite's mass cancels."));
    el("p", {class: "zsa-cg-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-cg", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-cg-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  const PICTURE_ANSWERS = {fA: w("Path 3: straight ahead, along the tangent"), fB: w("The normal force and the weight"), fC: w("N is bigger than mg"), fD: w("It changes only the direction of its velocity")};
  function dataRows() {
    const rows = [[t("Activity"), t("Circular Motion and Gravity Lab")], [t("Run number (seed)"), String(seed)]];
    whirls.forEach((s, i) => rows.push([t("Whirl {n}", {n: i + 1}), "mh = " + s.m + " g, r = " + s.r + " cm, T = " + fx(s.T) + " s"]));
    const fw = whirlFit();
    rows.push([t("Puck X's mass from the slope"), ok(checks.puck) && fw ? model.slopePuck(fw.slope).right : kit.BLANK]);
    loops.forEach((s, i) => rows.push([t("Loop run {n}", {n: i + 1}), "h = " + s.h + " cm, v = " + fx(s.v) + " m/s, N = " + fx(s.N) + " N"]));
    const fl = loopFit();
    rows.push([t("Cart X's mass from the slope"), ok(checks.cart) && fl ? model.slopeCart(fl.slope).right : kit.BLANK]);
    orbits.forEach((s, i) => rows.push([t("Orbit {n}", {n: i + 1}), "m = " + s.sat + " kg, r = " + r7(s.r) + ", T = " + fx(s.Th) + " h"]));
    const fo = orbitFit();
    rows.push([t("Planet X's mass from the slope"), ok(checks.planet) && fo ? model.slopePlanet(fo.slope).right : kit.BLANK]);
    SITU_IDS.forEach(id => { const k = SITUATIONS[id].check; rows.push([t("Picture {id}", {id}), ok(checks[k]) ? t(PICTURE_ANSWERS[k]) : kit.BLANK]); });
    const s = spec(), done = cer.result && cer.result.all;
    rows.push([t("Claim"), done ? plain(sentence(s, "claim")) : kit.BLANK]);
    rows.push([t("Evidence"), done ? plain(sentence(s, "evidence")) : kit.BLANK]);
    rows.push([t("Reasoning"), done ? plain(sentence(s, "reasoning")) : kit.BLANK]);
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
    kit.relink(root, i18n, ["zsa-cg-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-cg:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing, opens the question's part and sets
  // the hanging mass and radius, the release height or the orbit to the question's settings. Trials and answers
  // already made in that run are kept. Nothing is started, let go or put in orbit, nothing is recorded and no answer is
  // filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    if (s.hang) whirlSet.m = s.hang === "ch" ? run.ch : s.hang;
    if (s.r) whirlSet.r = s.r === "cr" ? run.cr : s.r;
    if (s.h) loopSet.h = s.h === "chh" ? run.chh : s.h;
    if (s.orbit) orbitSet.r = s.orbit === "co" ? run.co : s.orbit;
    if (s.sat) orbitSet.sat = s.sat;
    if (spin && !spin.done) spin = null;
    if (drop && !drop.done) drop = null;
    if (trip && !trip.done) trip = null;
    whirlNote = null; loopNote = null; orbitNote = null;
    render();
  }
  root.addEventListener("zsa-cg:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
