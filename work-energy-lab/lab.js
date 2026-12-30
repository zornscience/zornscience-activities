(function () {
  "use strict";
  // Work and Energy Lab: the page. Three benches, each an animated scene with live energy bars:
  //   The launch bench: a spring launcher pushes a cart along a level track past a speed gate. The bars show the
  //   spring's energy, U_s, turning into the cart's kinetic energy, K.
  //   The hill bench: a block slides down a ramp, across a strip of sandpaper and up a second ramp, then back and forth
  //   until the sandpaper stops it. A marker on the ruler shows its first highest point. The bars show U_g, K and the
  //   thermal energy, ΔE_th, that the sandpaper makes.
  //   The lift bench: Motor X lifts a load past two light gates, and a graph of U_g against time grows as it rises.
  // Five parts:
  //   Part 1, Launch: K = ½mv² from the speed gate, k from ½kx² = ½mv², and k from a graph of v² against x².
  //   Part 2, Hills: the thermal energy, the friction force and its work, and μ from a graph of h against d.
  //   Part 3, Lift: v from the light gates, P = mgv, and Motor X's power from a graph of v against 1 ÷ m.
  //   Part 4, Bar charts: four energy bar charts (two systems for the launch, the hill run and the lift).
  //   Part 5, Explain it: a claim, evidence and reasoning builder (word banks) on why the block comes up short.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same spring, sandpaper and Motor X.
  // The animation only shows what the numbers say: every reading is also in the readouts and the tables, and with
  // reduced motion a launch, a slide or a lift ends at once.
  const root = document.querySelector('[data-zsa-activity="work-energy-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-we:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-we:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-we-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/physics-1/unit-3-work-energy-and-power/3-4-conservation-of-energy/";
  const ACTIVITY = "https://activities.zornscience.org/work-energy-lab/";
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const G = model.G;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-we-runbar", "zsa-we-track", "zsa-we-bench", "zsa-we-task", "zsa-we-live", "zsa-we-check"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  // Symbols are written U_g, K_i, W_ext and ΔE_th in the text. On the page the part after the underscore is a
  // subscript (<sub> in HTML, a lowered tspan in SVG). Titles, labels, announcements and copied data drop the
  // underscore (Ug, Ki), since they are read or pasted as plain text.
  const SUBS = /([A-Za-zΔ]+)_([A-Za-zé]+(?:,[a-zé]+)?)/g;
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
    up: "M12 20V5M6 11l6-6 6 6",
    copy: "M9 9h10v11H9zM5 15V4h10",
    slow: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-we-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = plain(text); }); }
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch.
  const say = note => note ? t(note[0], note[1] || {}) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-we-feedback zsa-we-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-we-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }
  const fx = (x, n) => model.fix(x, n || 3);
  const kg = g => (g / 1000).toFixed(3) + " kg";
  const cmText = h => model.one(h) + " cm";

  // ---- State ----
  // pad: the launcher's cart and push; shot: the last launch; launches: part 1's recorded trials.
  // hillSet: the release height and the strip; slide: the last slide; hills: part 2's recorded trials.
  // liftSet: the load; raise: the last lift; lifts: part 3's recorded trials. slow: slow motion on the benches.
  // bars: the four bar charts' values; checks: every multiple-choice answer; cer: part 5's word banks.
  let seed, run, part = 1, confirmNew = false, slow = false;
  const pad = {m: 500, x: 8}, hillSet = {H: 40, d: 30}, liftSet = {m: 400};
  let launches, launchNote, shot, hills, hillNote, slide, lifts, liftNote, raise, checks, cer, bars, chart;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    launches = []; hills = []; lifts = [];
    checks = {K: blankAnswer(), k: blankAnswer(), predict: blankAnswer(), cart: blankAnswer(), spring: blankAnswer(),
      eth: blankAnswer(), force: blankAnswer(), work: blankAnswer(), block: blankAnswer(), mu: blankAnswer(),
      v: blankAnswer(), P: blankAnswer(), load: blankAnswer(), meaning: blankAnswer(), power: blankAnswer()};
    cer = {picks: {}, result: null};
    launchNote = null; hillNote = null; liftNote = null; shot = null; slide = null; raise = null;
    chart = "A";
    bars = {};
    Object.keys(CHARTS).forEach(id => { bars[id] = {values: Object.assign(blankBars(), CHARTS[id].given), result: null}; });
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
  const partDone = n => n === 1 ? ["K", "k", "predict", "cart", "spring"].every(k => ok(checks[k]))
    : n === 2 ? ["eth", "force", "work", "block", "mu"].every(k => ok(checks[k]))
      : n === 3 ? ["v", "P", "load", "meaning", "power"].every(k => ok(checks[k]))
        : n === 4 ? Object.keys(CHARTS).every(id => bars[id].result && bars[id].result.ok)
          : !!(cer.result && cer.result.all);

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-we-barinfo"}, bar);
    el("p", {class: "zsa-we-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-we-barmeta"}, info, t("Every run has its own launcher spring, sandpaper strip and Motor X."));
    const side = el("div", {class: "zsa-we-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-we-confirm", id: "zsa-we-confirm"}, side, t("A new run gives a new spring, sandpaper strip and Motor X, and clears your trials and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-we-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Slow motion"), "slow", {class: "zsa-btn zsa-we-slow", "aria-pressed": slow ? "true" : "false", "data-zsa-key": "slow"}, side, () => {
        slow = !slow; drawBar(); focusKey("slow");
        announce(slow ? t("Slow motion is on: launches, slides and lifts play at one fifth of real speed.") : t("Slow motion is off."));
      });
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const work = launches.length || hills.length || lifts.length || Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length ||
          Object.keys(CHARTS).some(id => bars[id].result);
        if (!work) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The spring, the sandpaper and Motor X are new, and your trials and answers are cleared."));
    $("task-title").focus();
  }
  const pace = () => slow ? 0.2 : 1;

  // ---- Progress track: five parts, each a button ----
  const PARTS = {1: w("Launch"), 2: w("Hills"), 3: w("Lift"), 4: w("Bar charts"), 5: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4, 5].forEach(n => {
      const li = el("li", {class: "zsa-we-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-we-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-we-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-we-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    launchNote = null; hillNote = null; liftNote = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 5", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Animation ----
  // One loop moves whatever the scene on the page has: the cart, the block or the load. The scene keeps its moving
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
  function backdrop(pic, W, H, floor, prefix) {
    const defs = svg("defs", {}, pic);
    gradient(defs, prefix + "-wall", [[0, "#1f2a52"], [1, "#0f1530"]]);
    gradient(defs, prefix + "-bench", [[0, "#5a4330"], [1, "#33251a"]]);
    gradient(defs, prefix + "-steel", [[0, "#e2e8f0"], [0.5, "#94a3b8"], [1, "#475569"]], 1, 0);
    gradient(defs, prefix + "-brass", [[0, "#fde68a"], [0.5, "#d4a72c"], [1, "#8a6512"]]);
    gradient(defs, prefix + "-alu", [[0, "#f1f5f9"], [0.45, "#cbd5e1"], [1, "#64748b"]]);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "url(#" + prefix + "-wall)"}, pic);
    for (let x = 0; x < W; x += 40) svg("path", {d: "M" + x + " 0V" + floor, stroke: "#ffffff", "stroke-opacity": 0.035}, pic);
    svg("rect", {x: 0, y: floor, width: W, height: H - floor, fill: "url(#" + prefix + "-bench)"}, pic);
    svg("rect", {x: 0, y: floor, width: W, height: 4, fill: "#7a5c40"}, pic);
    return defs;
  }
  const label = (pic, x, y, text, attrs) => svg("text", Object.assign({x, y, class: "zsa-we-svgtiny", fill: "#e0e7ff", "aria-hidden": "true"}, attrs || {}), pic, text);

  // Live energy bars inside a scene. kinds are [key, symbol, color]; values are fractions of the full height. Each bar
  // has its symbol under it, so color is never the only cue.
  const E_COLORS = {K: "#60a5fa", Ug: "#4ade80", Us: "#d8b4fe", Eth: "#fb923c"};
  const E_SYMBOLS = {K: "K", Ug: "U_g", Us: "U_s", Eth: "ΔE_th"};
  // The thermal energy's symbol follows the language: ΔE_th in English, ΔE_tér in Spanish (as in the live lessons).
  const thermal = () => i18n.lang === "es" ? "ΔE_tér" : "ΔE_th";
  const esym = k => k === "Eth" ? thermal() : E_SYMBOLS[k];
  function energyPanel(pic, x, y, kinds, title) {
    const g = svg("g", {"aria-hidden": "true", class: "zsa-we-epanel"}, pic);
    const W = 46 * kinds.length + 30, H = 150;
    svg("rect", {x, y, width: W, height: H + 54, rx: 10, fill: "#0b1023", stroke: "#4c5fa8", opacity: 0.94}, g);
    svg("text", {x: x + W / 2, y: y + 18, "text-anchor": "middle", class: "zsa-we-svgtiny", fill: "#c7d2fe"}, g, title);
    const base = y + 28 + H - 10, top = y + 30;
    svg("path", {d: `M${x + 10} ${base}H${x + W - 10}`, stroke: "#94a3b8", "stroke-width": 1.5}, g);
    svg("path", {d: `M${x + 10} ${top}H${x + W - 10}`, stroke: "#fde68a", "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0.7}, g);
    const bars_ = {};
    kinds.forEach((k, i) => {
      const bx = x + 18 + i * 46;
      const r = svg("rect", {x: bx, y: base, width: 30, height: 0, rx: 3, fill: E_COLORS[k]}, g);
      svg("text", {x: bx + 15, y: base + 20, "text-anchor": "middle", class: "zsa-we-svgsym", fill: E_COLORS[k]}, g, esym(k));
      bars_[k] = r;
    });
    return {set(values) {
      Object.keys(bars_).forEach(k => {
        const v = Math.max(0, Math.min(1, values[k] || 0)), h = v * (base - top);
        bars_[k].setAttribute("y", (base - h).toFixed(1)); bars_[k].setAttribute("height", h.toFixed(1));
      });
    }};
  }

  // ---- The launch bench ----
  // Drawn 760 by 440. 600 px per meter along the track (6 px per cm). The spring's plate rests at x = 200 when the
  // spring is relaxed; the cart's back touches the plate. The speed gate is 0.250 m past the plate, and a soft stop
  // catches the cart at the end of the track. The spring pushes for a quarter of an oscillation, x(t) = x cos ωt with
  // ω = √(k ÷ m); then the cart coasts at v. Slow motion plays at one fifth of real speed.
  const LP = {ppm: 600, plate: 200, track: 318, floor: 404, gate: 0.25, stop: 0.62, cartW: 96};
  const launchNow = () => model.launch(run, pad.m, pad.x);
  const launched = () => !!(shot && shot.done && shot.m === pad.m && shot.x === pad.x);
  function launchTitle() {
    const parts = [t("A {m} g cart rests against a spring launcher on a level track. The spring is pushed in {x} cm. A speed gate is past the launcher.", {m: pad.m, x: pad.x})];
    if (launched()) parts.push(t("The speed gate read {v} m/s.", {v: fx(launchNow().v)}));
    return parts.join(" ");
  }
  function cartShape(g, mg, prefix) {
    // A low-friction cart: a blue body, four wheels and its 250 g bars on top.
    svg("rect", {x: 0, y: -40, width: LP.cartW, height: 30, rx: 6, fill: "url(#" + prefix + "-cart)", stroke: "#0c2a5b", "stroke-width": 1.5}, g);
    svg("rect", {x: 6, y: -36, width: LP.cartW - 12, height: 5, rx: 2, fill: "#ffffff", opacity: 0.35}, g);
    [16, LP.cartW - 16].forEach(cx => {
      svg("circle", {cx, cy: -7, r: 8, fill: "#1f2937", stroke: "#94a3b8", "stroke-width": 2}, g);
      svg("circle", {cx, cy: -7, r: 2.5, fill: "#cbd5e1"}, g);
    });
    const n = (mg - 250) / 250;
    // The mast and flag that cut the speed gate's beam, behind the brass bars.
    svg("rect", {x: LP.cartW / 2 - 1.5, y: -86, width: 3, height: 46, fill: "#e2e8f0"}, g);
    svg("path", {d: `M${LP.cartW / 2 + 1.5} -86h16l-4 6l4 6h-16z`, fill: "#f472b6", stroke: "#831843", "stroke-width": 1}, g);
    for (let k = 0; k < n; k++) svg("rect", {x: 14, y: -52 - k * 12, width: LP.cartW - 28, height: 11, rx: 2, fill: "url(#" + prefix + "-brass)", stroke: "#5b4310"}, g);
    svg("text", {x: LP.cartW / 2, y: -18, "text-anchor": "middle", class: "zsa-we-svgsmall", fill: "#ffffff"}, g, mg + " g");
  }
  function spring(g, x0, x1, y, coils) {
    // A coil spring between x0 and x1, drawn as a zigzag with a highlight.
    const len = x1 - x0, step = len / (coils * 2);
    let d = `M${x0} ${y}`;
    for (let i = 0; i < coils * 2; i++) d += `L${(x0 + step * (i + 0.5)).toFixed(1)} ${y + (i % 2 ? 12 : -12)}`;
    d += `L${x1} ${y}`;
    g.setAttribute("d", d);
  }
  function drawLaunchScene(box) {
    const s = launchNow();
    const pic = svg("svg", {viewBox: "0 0 760 440", class: "zsa-we-scene", role: "img", "aria-labelledby": "zsa-we-scene-title"}, box);
    svg("title", {id: "zsa-we-scene-title"}, pic, launchTitle());
    const defs = backdrop(pic, 760, 440, LP.floor, "zsa-we-l");
    gradient(defs, "zsa-we-l-cart", [[0, "#93c5fd"], [0.5, "#2563eb"], [1, "#1e3a8a"]]);
    // The track on two legs
    svg("rect", {x: 20, y: LP.track, width: 720, height: 14, rx: 3, fill: "url(#zsa-we-l-alu)", stroke: "#334155"}, pic);
    svg("rect", {x: 20, y: LP.track + 14, width: 720, height: 6, fill: "#475569"}, pic);
    [70, 690].forEach(x => svg("rect", {x: x - 7, y: LP.track + 20, width: 14, height: LP.floor - LP.track - 20, fill: "#3f3a52"}, pic));
    // The launcher: a block, its spring and the plate
    svg("rect", {x: 24, y: LP.track - 64, width: 46, height: 64, rx: 6, fill: "#7c3aed", stroke: "#2e1065", "stroke-width": 1.5}, pic);
    label(pic, 47, LP.track - 72, t("Launcher"), {"text-anchor": "middle"});
    const coil = svg("path", {d: "", stroke: "#e2e8f0", "stroke-width": 3, fill: "none", "stroke-linejoin": "round"}, pic);
    const plate = svg("rect", {x: 0, y: LP.track - 52, width: 8, height: 44, rx: 2, fill: "url(#zsa-we-l-steel)", stroke: "#1e293b"}, pic);
    // The push ruler over the spring: 0 at the relaxed plate, 10 cm to the left.
    const rY = LP.track - 116;
    svg("rect", {x: LP.plate - 72, y: rY - 4, width: 86, height: 22, rx: 3, fill: "#f6e7b8", stroke: "#b8a26a"}, pic);
    for (let c = 0; c <= 10; c++) {
      const x = LP.plate - c * LP.ppm / 100;
      svg("path", {d: `M${x} ${rY - 4}v${c % 5 === 0 ? 10 : 5}`, stroke: "#5a4a20", "stroke-width": c % 5 === 0 ? 1.4 : 0.8}, pic);
      if (c % 5 === 0) svg("text", {x, y: rY + 15, "text-anchor": "middle", class: "zsa-we-svgruler", fill: "#3d3110", "aria-hidden": "true"}, pic, String(c));
    }
    label(pic, LP.plate - 28, rY - 10, t("push, x (cm)"), {"text-anchor": "middle"});
    const pushTag = svg("path", {d: "", stroke: "#f472b6", "stroke-width": 3}, pic);
    // The speed gate
    const gx = LP.plate + LP.gate * LP.ppm + LP.cartW / 2;
    svg("path", {d: `M${gx - 26} ${LP.track - 2}V${LP.track - 118}H${gx + 26}V${LP.track - 2}`, stroke: "#334155", "stroke-width": 9, fill: "none", "stroke-linejoin": "round"}, pic);
    svg("path", {d: `M${gx - 26} ${LP.track - 2}V${LP.track - 118}H${gx + 26}V${LP.track - 2}`, stroke: "#64748b", "stroke-width": 5, fill: "none", "stroke-linejoin": "round"}, pic);
    const beam = svg("path", {d: `M${gx - 22} ${LP.track - 72}H${gx + 22}`, stroke: "#ff4d4d", "stroke-width": 1.5, "stroke-dasharray": "3 3"}, pic);
    const led = svg("circle", {cx: gx, cy: LP.track - 128, r: 5, fill: "#7f1d1d", stroke: "#fca5a5"}, pic);
    label(pic, gx, LP.track - 140, t("Speed gate"), {"text-anchor": "middle"});
    // The soft stop at the end
    const stopX = LP.plate + 8 + LP.stop * LP.ppm + LP.cartW;
    svg("rect", {x: stopX, y: LP.track - 40, width: 14, height: 40, rx: 4, fill: "#16a34a", stroke: "#052e16"}, pic);
    // The cart
    const cart = svg("g", {"aria-hidden": "true"}, pic);
    cartShape(cart, pad.m, "zsa-we-l");
    // The speed gate's display and the energy bars
    svg("rect", {x: 230, y: 16, width: 210, height: 62, rx: 9, fill: "#060a18", stroke: "#4c5fa8"}, pic);
    label(pic, 244, 36, t("Speed gate"), {fill: "#a5b4fc"});
    const lcd = svg("text", {x: 428, y: 66, "text-anchor": "end", class: "zsa-we-lcd", fill: "#5eead4", "aria-hidden": "true"}, pic, launched() ? fx(s.v) + " m/s" : "--- m/s");
    const panel = energyPanel(pic, 610, 14, ["Us", "K"], t("Energy"));
    const x0 = pad.x / 100, omega = Math.sqrt(run.k / (pad.m / 1000));
    // Where the plate and cart are at time el after the release (m from the relaxed plate, negative = pushed in).
    function where(el) {
      if (el < s.time) return {pos: -x0 * Math.cos(omega * el), us: Math.pow(Math.cos(omega * el), 2)};
      return {pos: (el - s.time) * s.ideal, us: 0};
    }
    function place(pos, platePos, us, frozen) {
      const cx = LP.plate + 8 + Math.min(pos, LP.stop) * LP.ppm;
      cart.setAttribute("transform", `translate(${cx.toFixed(1)} ${LP.track})`);
      const px = LP.plate + Math.min(0, platePos) * LP.ppm;
      plate.setAttribute("x", px.toFixed(1));
      spring(coil, 70, px, LP.track - 30, 7);
      pushTag.setAttribute("d", `M${px + 4} ${rY + 20}V${rY + 26}`);
      if (!frozen) panel.set({Us: us, K: 1 - us});
    }
    const going = shot && !shot.done && shot.m === pad.m && shot.x === pad.x;
    if (launched()) { place(LP.stop, 0, 0); panel.set({Us: 0, K: 1}); led.setAttribute("fill", "#22c55e"); }
    else if (going) { const p = where(shot.el); place(p.pos, Math.min(0, p.pos), p.us); }
    else { place(-x0, -x0, 1); }
    anim = {node: pic, step(dt) {
      if (!going || shot.done) return false;
      shot.el += dt * pace();
      const p = where(shot.el);
      const passed = p.pos * LP.ppm + LP.cartW / 2 >= LP.gate * LP.ppm + LP.cartW / 2 - 1;
      place(p.pos, Math.min(0, p.pos), p.us, passed && shot.el > s.time);
      if (passed && shot.el > s.time) { lcd.textContent = fx(s.v) + " m/s"; led.setAttribute("fill", "#22c55e"); beam.setAttribute("stroke", "#22c55e"); }
      if (p.pos >= LP.stop) { finishLaunch(); return false; }
      return true;
    }};
    startLoop();
  }
  // Keep the focused launch button across redraws, even while a shot is in flight.
  // An unavailable button has no handler and is outside the Tab order.
  function launchButton(label, iconName, attrs, parent) {
    const busy = shot && !shot.done;
    if (busy) {
      attrs["aria-disabled"] = "true";
      attrs.tabindex = "-1";
    }
    return button(label, iconName, attrs, parent, busy ? null : startLaunch);
  }
  function showLaunch() {
    if (!matchMedia("(max-width:600px), (min-width:640px) and (max-width:900px) and (max-height:500px)").matches) return;
    const bench = $("scenebox").parentElement;
    const box = bench.getBoundingClientRect();
    if (box.height <= innerHeight && (box.top < 8 || box.bottom > innerHeight - 8)) {
      bench.scrollIntoView({block:"center"});
    }
  }
  function startLaunch() {
    shot = {m: pad.m, x: pad.x, el: 0, done: false};
    launchNote = [w("Launched. Watch the energy bars as the spring pushes."), {}];
    if (reduced()) { finishLaunch(true); showLaunch(); return; }
    drawBench("launch"); drawTask("launch");
    showLaunch();
    announce(t("Launched. Watch the energy bars as the spring pushes."));
  }
  function finishLaunch(quiet) {
    if (!shot) return;
    shot.done = true;
    launchNote = [w("The speed gate read v = {v} m/s."), {v: fx(launchNow().v)}];
    // With reduced motion the launch ends at once. Focus goes to the bench's Launch button, as it does after an animated launch.
    const active = document.activeElement, key = quiet ? "launch" : active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key); drawTask(key); drawTrack();
    announce(say(launchNote));
  }
  function launchReadouts(parent) {
    const box = el("div", {class: "zsa-we-readouts"}, parent);
    el("p", {class: "zsa-we-readout", id: "zsa-we-read-set"}, box, t("Cart: m = {m} g. Spring pushed in x = {x} cm.", {m: pad.m, x: pad.x}));
    el("p", {class: "zsa-we-readout", id: "zsa-we-read-v"}, box, launched() ? t("Speed gate: v = {v} m/s.", {v: fx(launchNow().v)}) : t("Speed gate: launch the cart to read its speed."));
  }
  function setPad(m, x, key) {
    if (m !== null) pad.m = m;
    if (x !== null) pad.x = x;
    launchNote = null;
    if (shot && !shot.done) shot = null;
    drawBench(key); drawTask(key);
    announce(t("Cart: m = {m} g. Spring pushed in x = {x} cm.", {m: pad.m, x: pad.x}));
  }
  function launchControls(parent) {
    const box = el("div", {class: "zsa-we-controls"}, parent);
    const busy = !!(shot && !shot.done);
    const g1 = el("div", {class: "zsa-we-toggle", role: "group", "aria-labelledby": "zsa-we-mlabel"}, box);
    el("p", {class: "zsa-we-legend", id: "zsa-we-mlabel"}, g1, t("Cart mass, m (g)"));
    model.CARTS.forEach(m => button(String(m), null, {"aria-pressed": pad.m === m ? "true" : "false", class: "zsa-btn zsa-we-togglebtn", "data-zsa-key": "m:" + m,
      "aria-label": t("Cart mass {m} g", {m}), disabled: busy ? true : null}, g1, () => setPad(m, null, "m:" + m)));
    const g2 = el("div", {class: "zsa-we-toggle", role: "group", "aria-labelledby": "zsa-we-xlabel"}, box);
    el("p", {class: "zsa-we-legend", id: "zsa-we-xlabel"}, g2, t("Spring pushed in, x (cm)"));
    model.PUSHES.forEach(x => button(String(x), null, {"aria-pressed": pad.x === x ? "true" : "false", class: "zsa-btn zsa-we-togglebtn", "data-zsa-key": "x:" + x,
      "aria-label": t("Spring pushed in {x} cm", {x}), disabled: busy ? true : null}, g2, () => setPad(null, x, "x:" + x)));
    const row = el("div", {class: "zsa-we-row"}, box);
    launchButton(busy ? t("Moving") : t("Launch the cart"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "launch"}, row);
  }
  function launchTable(parent) {
    const wrap = el("div", {class: "zsa-we-tablewrap", tabindex: "0", role: "region", "aria-label": t("Launch trials")}, parent);
    const table = el("table", {class: "zsa-we-table"}, wrap);
    el("caption", {}, table, t("Launch trials"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), "m (g)", "x (cm)", "v (m/s)", "x² (m²)", "v² (m²/s²)"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!launches.length) { const row = el("tr", {}, body); el("td", {colspan: 6}, row, t("No trials yet.")); return; }
    launches.forEach((s, i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      [String(s.m), String(s.x), fx(s.v), (s.x2).toFixed(4), fx(s.v2)].forEach(v => el("td", {class: "zsa-we-num"}, row, v));
    });
  }
  function recordLaunch() {
    if (!launched()) launchNote = [w("Launch the cart first, so the speed gate can read it."), {}];
    else {
      const s = launchNow();
      const same = launches.findIndex(x => x.m === s.m && x.x === s.x);
      if (same >= 0) launchNote = [w("That trial is already in the table (trial {n})."), {n: same + 1}];
      else if (launches.length >= 15) launchNote = [w("The table is full. Start a new run to clear it."), {}];
      else { launches.push(s); launchNote = [w("Trial {n} recorded."), {n: launches.length}]; }
    }
    drawBench("record-launch"); drawTask("record-launch"); drawTrack();
    announce(say(launchNote));
  }
  const launchFit = mg => { const pts = launches.filter(s => s.m === mg).map(s => [s.x2, s.v2]); return pts.length >= 2 ? model.fit(pts) : null; };

  // ---- The hill bench ----
  // Drawn 760 by 470, 2.5 px per cm. Two smooth 30° ramps, each 110 cm along the slope (55 cm high), with a level track
  // 100 cm long between them. The sandpaper strip sits in the middle of the level track. The path runs from s = 0 (the
  // top of the first ramp) to s = 320 cm (the top of the second). On a ramp the block speeds up or slows down at
  // g sin 30° = g ÷ 2; on the sandpaper kinetic friction slows it at μg; elsewhere it coasts. The block slides back and
  // forth until it stops on the sandpaper. A marker on the second ramp's ruler shows the first highest point. After
  // that point the motion plays at 3 times speed (or plays to one round trip with no sandpaper).
  const HP = {ppc: 2.2, x0: 56, base: 380, floor: 412, ramp: 110, flat: 100};
  const hillNow = () => model.hill(run, hillSet.H, hillSet.d);
  const slid = () => !!(slide && slide.done && slide.H === hillSet.H && slide.d === hillSet.d);
  function hillTitle() {
    const parts = [t("A 0.500 kg block is let go from rest {H} cm up a smooth ramp. It slides across a level track with a strip of sandpaper {d} cm long and up a second smooth ramp.", {H: hillSet.H, d: hillSet.d})];
    if (slid()) parts.push(t("The marker shows its highest point on the second ramp: h = {h}.", {h: cmText(hillNow().h)}));
    return parts.join(" ");
  }
  // The path in cm: height and position along the floor for a path coordinate s.
  function hillPoint(s) {
    const sin = 0.5, cos = Math.sqrt(3) / 2, L = HP.ramp, F = HP.flat;
    if (s <= L) return {x: s * cos, y: (L - s) * sin, a: 30};
    if (s <= L + F) return {x: L * cos + (s - L), y: 0, a: 0};
    return {x: L * cos + F + (s - L - F) * cos, y: (s - L - F) * sin, a: -30};
  }
  // One slide, simulated in steps of 1 ms: [time, s, v] frames every 10 ms, the first highest point and where it stops.
  function simulate(H, d, mu) {
    const L = HP.ramp, F = HP.flat, a0 = L + F / 2 - d / 2, a1 = L + F / 2 + d / 2, g = G * 100; // cm/s²
    let s = L - 2 * H, v = 0, time = 0, peak = null, turns = 0, prev = 0;
    const frames = [[0, s, 0]];
    const dt = 0.001;
    for (let i = 0; i < 400000; i++) {
      let a = 0;
      if (s < L) a = g / 2; else if (s > L + F) a = -g / 2;
      const rough = s >= a0 && s <= a1 && d > 0;
      if (rough) {
        const fr = mu * g;
        if (Math.abs(v) <= fr * dt) { v = 0; frames.push([time, s, 0]); break; }
        a -= Math.sign(v) * fr;
      }
      v += a * dt; s += v * dt; time += dt;
      if (Math.sign(v) !== Math.sign(prev) && prev !== 0) {
        turns += 1;
        if (peak === null && s > L + F) peak = {time, s};
        if (d === 0 && turns >= 2) { frames.push([time, s, 0]); break; }
      }
      prev = v;
      if (i % 10 === 0) frames.push([time, s, v]);
    }
    return {frames, peak, end: frames[frames.length - 1][0]};
  }
  function drawHillScene(box) {
    const r = hillNow(), H = hillSet.H, d = hillSet.d;
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-we-scene", role: "img", "aria-labelledby": "zsa-we-scene-title"}, box);
    svg("title", {id: "zsa-we-scene-title"}, pic, hillTitle());
    const defs = backdrop(pic, 760, 470, HP.floor, "zsa-we-h");
    gradient(defs, "zsa-we-h-wood", [[0, "#f3d19c"], [0.5, "#d9a85f"], [1, "#9a6b2e"]]);
    gradient(defs, "zsa-we-h-ramp", [[0, "#c7d2fe"], [1, "#6366f1"]]);
    const pat = svg("pattern", {id: "zsa-we-h-sand", width: 6, height: 6, patternUnits: "userSpaceOnUse"}, defs);
    svg("rect", {width: 6, height: 6, fill: "#b45309"}, pat);
    svg("circle", {cx: 1.5, cy: 1.5, r: 1, fill: "#fcd34d"}, pat);
    svg("circle", {cx: 4.5, cy: 4, r: 0.9, fill: "#78350f"}, pat);
    const X = x => HP.x0 + x * HP.ppc, Y = y => HP.base - y * HP.ppc;
    const top1 = hillPoint(0), end1 = hillPoint(HP.ramp), end2 = hillPoint(HP.ramp + HP.flat), top2 = hillPoint(2 * HP.ramp + HP.flat);
    // The track: a solid profile with a highlight on its surface
    svg("path", {d: `M${X(top1.x)} ${Y(top1.y)}L${X(end1.x)} ${Y(0)}H${X(end2.x)}L${X(top2.x)} ${Y(top2.y)}V${HP.floor}H${X(top1.x)}Z`, fill: "#312e81", stroke: "#1e1b4b"}, pic);
    svg("path", {d: `M${X(top1.x)} ${Y(top1.y)}L${X(end1.x)} ${Y(0)}H${X(end2.x)}L${X(top2.x)} ${Y(top2.y)}`, stroke: "url(#zsa-we-h-ramp)", "stroke-width": 6, fill: "none", "stroke-linejoin": "round"}, pic);
    // The sandpaper strip
    if (d > 0) {
      const sx = X(end1.x + HP.flat / 2 - d / 2);
      svg("rect", {x: sx, y: Y(0) - 4, width: d * HP.ppc, height: 7, fill: "url(#zsa-we-h-sand)", stroke: "#451a03"}, pic);
      label(pic, X(end1.x + HP.flat / 2), Y(0) + 26, t("Sandpaper, d = {d} cm", {d}), {"text-anchor": "middle", fill: "#fcd34d"});
    } else label(pic, X(end1.x + HP.flat / 2), Y(0) + 26, t("No sandpaper"), {"text-anchor": "middle", fill: "#fcd34d"});
    // The rulers: one at the start for H, one at the second ramp for h, 0 at the level track.
    function ruler(x, side) {
      svg("rect", {x: x - 10, y: Y(55) - 4, width: 20, height: 55 * HP.ppc + 8, rx: 3, fill: "#f6e7b8", stroke: "#b8a26a"}, pic);
      for (let c = 0; c <= 55; c += 5) {
        const y = Y(c);
        svg("path", {d: `M${side < 0 ? x + 10 : x - 10} ${y}h${(c % 10 === 0 ? 9 : 5) * side}`, stroke: "#5a4a20", "stroke-width": c % 10 === 0 ? 1.4 : 0.8}, pic);
        if (c % 10 === 0) svg("text", {x: x + (side < 0 ? -1 : 1), y: y + 4, "text-anchor": "middle", class: "zsa-we-svgruler", fill: "#3d3110", "aria-hidden": "true"}, pic, String(c));
      }
    }
    const rx2 = X(top2.x) + 14;
    ruler(rx2, 1);
    label(pic, rx2, Y(55) - 12, "cm", {"text-anchor": "middle"});
    // The release height H on the first ramp
    const s0 = HP.ramp - 2 * H, p0 = hillPoint(s0);
    svg("path", {d: `M${X(p0.x)} ${Y(H)}H${X(p0.x) - 30}M${X(p0.x) - 24} ${Y(H)}V${Y(0)}`, stroke: "#fbbf24", "stroke-width": 2, "stroke-dasharray": "5 3"}, pic);
    svg("text", {x: X(p0.x) + 26, y: Y(H) - 16, class: "zsa-we-svglabel", fill: "#fbbf24", "aria-hidden": "true"}, pic, "H = " + H + " cm");
    // The marker: hidden until the block's first highest point
    const marker = svg("g", {visibility: "hidden", "aria-hidden": "true"}, pic);
    svg("path", {d: `M${rx2 - 34} ${Y(r.h)}H${rx2 - 10}`, stroke: "#f472b6", "stroke-width": 3}, marker);
    svg("path", {d: `M${rx2 - 10} ${Y(r.h)}l-9 -6v12Z`, fill: "#f472b6"}, marker);
    svg("rect", {x: rx2 - 128, y: Y(55) - 70, width: 112, height: 26, rx: 6, fill: "#0f172a", stroke: "#f472b6", opacity: 0.92}, marker);
    svg("text", {x: rx2 - 72, y: Y(55) - 52, "text-anchor": "middle", class: "zsa-we-svglabel", fill: "#f9a8d4"}, marker, "h = " + cmText(r.h));
    // The block
    const block = svg("g", {"aria-hidden": "true"}, pic);
    svg("rect", {x: -18, y: -24, width: 36, height: 24, rx: 3, fill: "url(#zsa-we-h-wood)", stroke: "#5b3a12", "stroke-width": 1.5}, block);
    svg("path", {d: "M-14 -17h28M-14 -10h28", stroke: "#8b5a2b", "stroke-width": 1, opacity: 0.6}, block);
    svg("text", {x: 0, y: -7, "text-anchor": "middle", class: "zsa-we-svgtinyb", fill: "#3b2207"}, block, "0.5 kg");
    const speedTag = label(pic, 18, 30, "", {fill: "#c7d2fe"});
    const panel = energyPanel(pic, 296, 14, ["Ug", "K", "Eth"], t("Energy"));
    const sim = simulate(H, d, run.mu);
    const m = model.BLOCK / 1000, total = m * G * H / 100;
    function place(s, v, after) {
      const p = hillPoint(s);
      block.setAttribute("transform", `translate(${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}) rotate(${(-p.a).toFixed(1)})`);
      const ug = m * G * p.y / 100, k = 0.5 * m * v * v / 10000;
      panel.set({Ug: ug / total, K: k / total, Eth: Math.max(0, total - ug - k) / total});
      speedTag.textContent = after ? t("Playback: 3× speed") : "";
    }
    const going = slide && !slide.done && slide.H === H && slide.d === d;
    function frameAt(time) {
      const f = sim.frames;
      let lo = 0, hi = f.length - 1;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (f[mid][0] <= time) lo = mid; else hi = mid; }
      return f[lo];
    }
    if (slid()) { const f = sim.frames[sim.frames.length - 1]; place(f[1], 0, false); marker.setAttribute("visibility", "visible"); }
    else if (going) { const f = frameAt(slide.el); place(f[1], f[2], sim.peak && slide.el > sim.peak.time); if (sim.peak && slide.el >= sim.peak.time) marker.setAttribute("visibility", "visible"); }
    else place(s0, 0, false);
    anim = {node: pic, step(dt) {
      if (!going || slide.done) return false;
      const fast = sim.peak && slide.el > sim.peak.time && d > 0;
      slide.el += dt * pace() * (fast ? 3 : 1);
      const f = frameAt(Math.min(slide.el, sim.end));
      place(f[1], f[2], fast);
      if (sim.peak && slide.el >= sim.peak.time) marker.setAttribute("visibility", "visible");
      if (slide.el >= sim.end) { finishSlide(); return false; }
      return true;
    }};
    startLoop();
  }
  function startSlide() {
    slide = {H: hillSet.H, d: hillSet.d, el: 0, done: false};
    hillNote = [w("Let go. Watch U_g turn into K, and the sandpaper turn K into thermal energy."), {}];
    if (reduced()) { finishSlide(true); return; }
    drawBench("slide"); drawTask("slide");
    announce(t("Let go. Watch U_g turn into K, and the sandpaper turn K into thermal energy."));
  }
  function finishSlide(quiet) {
    if (!slide) return;
    slide.done = true;
    hillNote = [w("The marker shows the highest point on the second ramp: h = {h}."), {h: cmText(hillNow().h)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "slide" : null)); drawTask(key || (quiet ? "slide" : null)); drawTrack();
    announce(say(hillNote));
  }
  function hillReadouts(parent) {
    const box = el("div", {class: "zsa-we-readouts"}, parent);
    el("p", {class: "zsa-we-readout", id: "zsa-we-read-set"}, box, t("Release height: H = {H} cm. Sandpaper: d = {d} cm.", {H: hillSet.H, d: hillSet.d}));
    el("p", {class: "zsa-we-readout", id: "zsa-we-read-h"}, box, slid() ? t("Highest point on the second ramp: h = {h}.", {h: cmText(hillNow().h)}) : t("Highest point: let the block go to mark it."));
  }
  function setHill(H, d, key) {
    if (H !== null) hillSet.H = H;
    if (d !== null) hillSet.d = d;
    hillNote = null;
    if (slide && !slide.done) slide = null;
    drawBench(key); drawTask(key);
    announce(t("Release height: H = {H} cm. Sandpaper: d = {d} cm.", {H: hillSet.H, d: hillSet.d}));
  }
  function hillControls(parent) {
    const box = el("div", {class: "zsa-we-controls"}, parent);
    const busy = !!(slide && !slide.done);
    const g1 = el("div", {class: "zsa-we-toggle", role: "group", "aria-labelledby": "zsa-we-Hlabel"}, box);
    el("p", {class: "zsa-we-legend", id: "zsa-we-Hlabel"}, g1, t("Release height, H (cm)"));
    model.HILLS.forEach(H => button(String(H), null, {"aria-pressed": hillSet.H === H ? "true" : "false", class: "zsa-btn zsa-we-togglebtn", "data-zsa-key": "H:" + H,
      "aria-label": t("Release height {H} cm", {H}), disabled: busy ? true : null}, g1, () => setHill(H, null, "H:" + H)));
    const g2 = el("div", {class: "zsa-we-toggle", role: "group", "aria-labelledby": "zsa-we-dlabel"}, box);
    el("p", {class: "zsa-we-legend", id: "zsa-we-dlabel"}, g2, t("Sandpaper strip, d (cm)"));
    model.STRIPS.forEach(d => button(String(d), null, {"aria-pressed": hillSet.d === d ? "true" : "false", class: "zsa-btn zsa-we-togglebtn", "data-zsa-key": "d:" + d,
      "aria-label": t("Sandpaper strip {d} cm", {d}), disabled: busy ? true : null}, g2, () => setHill(null, d, "d:" + d)));
    const row = el("div", {class: "zsa-we-row"}, box);
    button(busy ? t("Sliding") : t("Let the block go"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "slide", disabled: busy ? true : null}, row, startSlide);
  }
  function hillTable(parent) {
    const wrap = el("div", {class: "zsa-we-tablewrap", tabindex: "0", role: "region", "aria-label": t("Hill trials")}, parent);
    const table = el("table", {class: "zsa-we-table"}, wrap);
    el("caption", {}, table, t("Hill trials"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), "H (cm)", "d (cm)", "h (cm)", "H − h (cm)"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!hills.length) { const row = el("tr", {}, body); el("td", {colspan: 5}, row, t("No trials yet.")); return; }
    hills.forEach((s, i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      [String(s.H), String(s.d), model.one(s.h), model.one(s.H - s.h)].forEach(v => el("td", {class: "zsa-we-num"}, row, v));
    });
  }
  function recordHill() {
    if (!slid()) hillNote = [w("Let the block go first, so the marker can show its highest point."), {}];
    else {
      const s = hillNow();
      const same = hills.findIndex(x => x.H === s.H && x.d === s.d);
      if (same >= 0) hillNote = [w("That trial is already in the table (trial {n})."), {n: same + 1}];
      else if (hills.length >= 20) hillNote = [w("The table is full. Start a new run to clear it."), {}];
      else { hills.push(s); hillNote = [w("Trial {n} recorded."), {n: hills.length}]; }
    }
    drawBench("record-hill"); drawTask("record-hill"); drawTrack();
    announce(say(hillNote));
  }
  const hillFit = H => { const pts = hills.filter(s => s.H === H).map(s => [s.d, s.h]); return pts.length >= 2 ? model.fit(pts) : null; };

  // ---- The lift bench ----
  // Drawn 760 by 480, 200 px per meter of height. Motor X sits on top of a tower and winds the string on its spool. The
  // load starts on the floor, speeds up over its first 0.10 m and then rises at constant speed, v = P ÷ mg, until its
  // top touches a stop switch at 1.66 m. Light gates at 0.40 m and 1.20 m time the 0.800 m between them. A graph of U_g against time
  // (y = 0 at the floor) grows as the load rises; its slope is the power.
  const TP = {ppm: 200, floor: 452, tx: 560, g1: 0.40, g2: 1.20, arm: 1.95, stop: 1.66, ramp: 0.10};
  // The load's height (m): its hanger, its 200 g slotted masses and its hook. It stops when its top reaches the stop
  // switch, so its bottom stops at TP.stop minus this (always above gate 2).
  const stackM = mg => (22 + mg / 200 * 8) / TP.ppm;
  const topY = s => TP.stop - stackM(s.m);
  const liftNow = () => model.lift(run, liftSet.m);
  const lifted = () => !!(raise && raise.done && raise.m === liftSet.m);
  function liftTitle() {
    const parts = [t("Motor X sits on top of a tower and lifts a {m} kg load on a string. Two light gates on the tower are 0.800 m apart.", {m: (liftSet.m / 1000).toFixed(3)})];
    if (lifted()) parts.push(t("The timer read {t} s between the gates.", {t: fx(liftNow().t)}));
    return parts.join(" ");
  }
  // Height (m) of the load's bottom at time el: a steady speed-up over the first 0.10 m, then constant speed.
  function liftY(s, el) {
    const v = s.vTrue, tRamp = 2 * TP.ramp / v;
    if (el <= tRamp) return 0.5 * (v / tRamp) * el * el;
    return Math.min(topY(s), TP.ramp + v * (el - tRamp));
  }
  const liftEnd = s => 2 * TP.ramp / s.vTrue + (topY(s) - TP.ramp) / s.vTrue;
  function drawLiftScene(box) {
    const s = liftNow(), m = liftSet.m / 1000;
    const pic = svg("svg", {viewBox: "0 0 760 480", class: "zsa-we-scene", role: "img", "aria-labelledby": "zsa-we-scene-title"}, box);
    svg("title", {id: "zsa-we-scene-title"}, pic, liftTitle());
    const defs = backdrop(pic, 760, 480, TP.floor, "zsa-we-t");
    gradient(defs, "zsa-we-t-motor", [[0, "#a78bfa"], [1, "#4c1d95"]]);
    const Y = y => TP.floor - y * TP.ppm, tx = TP.tx;
    // The tower, its arm and Motor X
    svg("rect", {x: tx + 70, y: Y(TP.arm), width: 16, height: TP.floor - Y(TP.arm), fill: "url(#zsa-we-t-steel)", stroke: "#1e293b"}, pic);
    svg("rect", {x: tx + 30, y: TP.floor - 10, width: 96, height: 10, rx: 3, fill: "#475569"}, pic);
    svg("rect", {x: tx - 20, y: Y(TP.arm), width: 106, height: 12, rx: 3, fill: "url(#zsa-we-t-steel)", stroke: "#1e293b"}, pic);
    svg("rect", {x: tx - 30, y: Y(TP.arm) - 44, width: 70, height: 44, rx: 8, fill: "url(#zsa-we-t-motor)", stroke: "#ddd6fe", "stroke-width": 1.5}, pic);
    svg("text", {x: tx + 5, y: Y(TP.arm) - 16, "text-anchor": "middle", class: "zsa-we-svgsmall", fill: "#ffffff", "aria-hidden": "true"}, pic, t("Motor X"));
    svg("circle", {cx: tx, cy: Y(TP.arm) + 22, r: 12, fill: "#a0682f", stroke: "#3b2207", "stroke-width": 1.5}, pic);
    const spoolMark = svg("path", {d: "", stroke: "#fde68a", "stroke-width": 2.5}, pic);
    svg("circle", {cx: tx, cy: Y(TP.arm) + 22, r: 3, fill: "#3b2207"}, pic);
    // The ruler, the gates and the stop switch
    const rx = tx + 104;
    svg("rect", {x: rx - 4, y: Y(2) - 6, width: 32, height: 2 * TP.ppm + 12, rx: 3, fill: "#f6e7b8", stroke: "#b8a26a"}, pic);
    for (let c = 0; c <= 200; c += 10) {
      const y = Y(c / 100);
      svg("path", {d: `M${rx - 4} ${y}h${c % 50 === 0 ? 12 : 6}`, stroke: "#5a4a20", "stroke-width": c % 50 === 0 ? 1.4 : 0.8}, pic);
      if (c % 50 === 0) svg("text", {x: rx + 26, y: y + 4, "text-anchor": "end", class: "zsa-we-svgruler", fill: "#3d3110", "aria-hidden": "true"}, pic, (c / 100).toFixed(1));
    }
    label(pic, rx + 12, Y(2) - 12, "m", {"text-anchor": "middle"});
    const leds = [TP.g1, TP.g2].map((gy, i) => {
      const y = Y(gy);
      svg("rect", {x: tx - 44, y: y - 8, width: 10, height: 16, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
      svg("rect", {x: tx + 34, y: y - 8, width: 10, height: 16, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
      svg("path", {d: `M${tx - 34} ${y}H${tx + 34}`, stroke: "#ff4d4d", "stroke-width": 1.5, "stroke-dasharray": "3 3"}, pic);
      label(pic, tx - 50, y + 5, t("Gate {n}", {n: i + 1}), {"text-anchor": "end"});
      return svg("circle", {cx: tx + 52, cy: y - 10, r: 4, fill: "#7f1d1d", stroke: "#fca5a5"}, pic);
    });
    svg("path", {d: `M${tx - 18} ${Y(TP.stop) - 2}h36`, stroke: "#fbbf24", "stroke-width": 3}, pic);
    label(pic, tx - 24, Y(TP.stop) + 4, t("Stop switch"), {"text-anchor": "end", fill: "#fcd34d"});
    // The load and its string
    const string = svg("path", {d: "", stroke: "#f1f5f9", "stroke-width": 1.6}, pic);
    const load = svg("g", {"aria-hidden": "true"}, pic);
    const n = Math.round(liftSet.m / 200);
    svg("path", {d: `M0 ${-12 - n * 8 - 10}v10`, stroke: "#cbd5e1", "stroke-width": 2}, load);
    for (let k = 0; k < n; k++) {
      const y = -12 - (k + 1) * 8;
      svg("rect", {x: -22, y, width: 44, height: 8, rx: 2.5, fill: "url(#zsa-we-t-brass)", stroke: "#3b2a07", "stroke-width": 0.8}, load);
    }
    svg("rect", {x: -24, y: -12, width: 48, height: 12, rx: 3, fill: "#64748b"}, load);
    svg("text", {x: -30, y: -2, "text-anchor": "end", class: "zsa-we-svgsmall", fill: "#fde68a"}, load, (liftSet.m / 1000).toFixed(1) + " kg");
    const loadTop = -12 - n * 8 - 10;
    // The timer
    svg("rect", {x: 356, y: 18, width: 160, height: 62, rx: 9, fill: "#060a18", stroke: "#4c5fa8"}, pic);
    label(pic, 370, 38, t("Timer"), {fill: "#a5b4fc"});
    const lcd = svg("text", {x: 504, y: 68, "text-anchor": "end", class: "zsa-we-lcd", fill: "#5eead4", "aria-hidden": "true"}, pic, lifted() ? fx(s.t) + " s" : "0.000 s");
    // The live graph of U_g against time
    const gx = 22, gy = 100, gw = 300, gh = 220, tEnd = liftEnd(s), uMax = m * G * topY(s);
    const tTop = Math.max(0.8, Math.ceil(tEnd / 0.8) * 0.8), uTop = Math.ceil(uMax * 1.05 / 2) * 2;
    svg("rect", {x: gx - 12, y: gy - 30, width: gw + 34, height: gh + 88, rx: 10, fill: "#f8fafc", stroke: "#4c5fa8"}, pic);
    svg("text", {x: gx + gw / 2 + 20, y: gy - 14, "text-anchor": "middle", class: "zsa-we-svglabelink", fill: "#1e1b4b", "aria-hidden": "true"}, pic, t("U_g against time"));
    const GX = tt => gx + 34 + tt / tTop * (gw - 40), GY = u => gy + gh - u / uTop * gh;
    for (let k = 0; k <= 4; k++) {
      svg("path", {d: `M${GX(0)} ${GY(uTop * k / 4)}H${GX(tTop)}`, stroke: "#e0e7ff"}, pic);
      svg("text", {x: GX(0) - 10, y: GY(uTop * k / 4) + 4, "text-anchor": "end", class: "zsa-we-svgaxis", fill: "#334155", "aria-hidden": "true"}, pic, (uTop * k / 4).toFixed(1));
      svg("text", {x: GX(tTop * k / 4), y: gy + gh + 22, "text-anchor": "middle", class: "zsa-we-svgaxis", fill: "#334155", "aria-hidden": "true"}, pic, (tTop * k / 4).toFixed(1));
    }
    svg("path", {d: `M${GX(0)} ${gy}V${gy + gh}H${GX(tTop)}`, stroke: "#334155", "stroke-width": 1.5, fill: "none"}, pic);
    svg("text", {x: GX(tTop / 2), y: gy + gh + 42, "text-anchor": "middle", class: "zsa-we-svgaxis", fill: "#1e1b4b", "aria-hidden": "true"}, pic, t("time (s)"));
    svg("text", {x: gx - 2, y: gy - 16, class: "zsa-we-svgaxis", fill: "#1e1b4b", "aria-hidden": "true"}, pic, "U_g (J)");
    const curve = svg("path", {d: "", stroke: "#16a34a", "stroke-width": 3, fill: "none", "stroke-linejoin": "round"}, pic);
    const dot = svg("circle", {cx: GX(0), cy: GY(0), r: 5, fill: "#16a34a", stroke: "#ffffff", "stroke-width": 2}, pic);
    function place(el) {
      const y = liftY(s, el);
      load.setAttribute("transform", `translate(${tx} ${(Y(y)).toFixed(1)})`);
      string.setAttribute("d", `M${tx + 12} ${Y(TP.arm) + 22}V${(Y(y) + loadTop).toFixed(1)}`);
      const turn = y / 0.012;
      spoolMark.setAttribute("d", `M${tx} ${Y(TP.arm) + 22}L${(tx + 11 * Math.cos(turn)).toFixed(1)} ${(Y(TP.arm) + 22 + 11 * Math.sin(turn)).toFixed(1)}`);
      let d = "";
      const steps = 60, until = Math.min(el, tEnd);
      for (let i = 0; i <= steps; i++) { const tt = until * i / steps; d += (i ? "L" : "M") + GX(tt).toFixed(1) + " " + GY(m * G * liftY(s, tt)).toFixed(1); }
      curve.setAttribute("d", d);
      dot.setAttribute("cx", GX(until).toFixed(1)); dot.setAttribute("cy", GY(m * G * liftY(s, until)).toFixed(1));
      [TP.g1, TP.g2].forEach((gy_, i) => leds[i].setAttribute("fill", y >= gy_ ? "#22c55e" : "#7f1d1d"));
      const tg1 = 2 * TP.ramp / s.vTrue + (TP.g1 - TP.ramp) / s.vTrue;
      if (y >= TP.g2) lcd.textContent = fx(s.t) + " s";
      else if (y >= TP.g1) lcd.textContent = (el - tg1).toFixed(3) + " s";
    }
    const going = raise && !raise.done && raise.m === liftSet.m;
    place(lifted() ? tEnd : going ? raise.el : 0);
    anim = {node: pic, step(dt) {
      if (!going || raise.done) return false;
      raise.el += dt * pace();
      place(Math.min(raise.el, tEnd));
      if (raise.el >= tEnd) { finishLift(); return false; }
      return true;
    }};
    startLoop();
  }
  function startLift() {
    raise = {m: liftSet.m, el: 0, done: false};
    liftNote = [w("Motor X is on. Watch the graph of U_g against time."), {}];
    if (reduced()) { finishLift(true); return; }
    drawBench("lift"); drawTask("lift");
    announce(t("Motor X is on. Watch the graph of U_g against time."));
  }
  function finishLift(quiet) {
    if (!raise) return;
    raise.done = true;
    liftNote = [w("The timer read t = {t} s between the gates."), {t: fx(liftNow().t)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "lift" : null)); drawTask(key || (quiet ? "lift" : null)); drawTrack();
    announce(say(liftNote));
  }
  function liftReadouts(parent) {
    const box = el("div", {class: "zsa-we-readouts"}, parent);
    el("p", {class: "zsa-we-readout", id: "zsa-we-read-set"}, box, t("Load: m = {m} kg. The gates are 0.800 m apart.", {m: (liftSet.m / 1000).toFixed(3)}));
    el("p", {class: "zsa-we-readout", id: "zsa-we-read-t"}, box, lifted() ? t("Timer: t = {t} s from gate 1 to gate 2.", {t: fx(liftNow().t)}) : t("Timer: turn on Motor X to time the lift."));
  }
  function setLift(m, key) {
    liftSet.m = m; liftNote = null;
    if (raise && !raise.done) raise = null;
    drawBench(key); drawTask(key);
    announce(t("Load: m = {m} kg. The gates are 0.800 m apart.", {m: (m / 1000).toFixed(3)}));
  }
  function liftControls(parent) {
    const box = el("div", {class: "zsa-we-controls"}, parent);
    const busy = !!(raise && !raise.done);
    const g1 = el("div", {class: "zsa-we-toggle", role: "group", "aria-labelledby": "zsa-we-llabel"}, box);
    el("p", {class: "zsa-we-legend", id: "zsa-we-llabel"}, g1, t("Load, m (kg)"));
    model.LOADS.forEach(m => button((m / 1000).toFixed(1), null, {"aria-pressed": liftSet.m === m ? "true" : "false", class: "zsa-btn zsa-we-togglebtn", "data-zsa-key": "load:" + m,
      "aria-label": t("Load {m} kg", {m: (m / 1000).toFixed(1)}), disabled: busy ? true : null}, g1, () => setLift(m, "load:" + m)));
    const row = el("div", {class: "zsa-we-row"}, box);
    button(busy ? t("Lifting") : t("Turn on Motor X"), "up", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "lift", disabled: busy ? true : null}, row, startLift);
  }
  function liftTable(parent) {
    const wrap = el("div", {class: "zsa-we-tablewrap", tabindex: "0", role: "region", "aria-label": t("Lift trials")}, parent);
    const table = el("table", {class: "zsa-we-table"}, wrap);
    el("caption", {}, table, t("Lift trials"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), "m (kg)", "1/m (1/kg)", "t (s)", "v (m/s)"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!lifts.length) { const row = el("tr", {}, body); el("td", {colspan: 5}, row, t("No trials yet.")); return; }
    const show = ok(checks.v);
    lifts.forEach((s, i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      [(s.m / 1000).toFixed(3), fx(s.inv), fx(s.t), show ? fx(s.v) : "?"].forEach(v => el("td", {class: "zsa-we-num"}, row, v));
    });
    if (!show) el("p", {class: "zsa-we-small zsa-we-tablenote"}, wrap, t("The v column fills in when step 1 of part 3 is right."));
  }
  function recordLift() {
    if (!lifted()) liftNote = [w("Turn on Motor X first, so the timer can time the lift."), {}];
    else {
      const s = liftNow();
      const same = lifts.findIndex(x => x.m === s.m);
      if (same >= 0) liftNote = [w("That trial is already in the table (trial {n})."), {n: same + 1}];
      else { lifts.push(s); liftNote = [w("Trial {n} recorded."), {n: lifts.length}]; }
    }
    drawBench("record-lift"); drawTask("record-lift"); drawTrack();
    announce(say(liftNote));
  }
  const liftFit = () => lifts.length >= 2 ? model.fit(lifts.map(s => [s.inv, s.v])) : null;

  // ---- Graphs ----
  // A scatter plot with a best-fit line for each series. Series are told apart by marker shape as well as color.
  const MARKERS = {
    circle: (g, x, y, c) => svg("circle", {cx: x, cy: y, r: 6, fill: c, stroke: "#ffffff", "stroke-width": 2}, g),
    square: (g, x, y, c) => svg("rect", {x: x - 6, y: y - 6, width: 12, height: 12, fill: c, stroke: "#ffffff", "stroke-width": 2}, g),
    triangle: (g, x, y, c) => svg("path", {d: `M${x} ${y - 8}L${x + 7} ${y + 5}H${x - 7}Z`, fill: c, stroke: "#ffffff", "stroke-width": 2}, g),
    diamond: (g, x, y, c) => svg("path", {d: `M${x} ${y - 8}L${x + 8} ${y}L${x} ${y + 8}L${x - 8} ${y}Z`, fill: c, stroke: "#ffffff", "stroke-width": 2}, g)
  };
  function nice(max) { for (const v of [2, 4, 5, 8, 10, 12, 16, 20, 24, 32, 40, 60, 80]) if (max <= v) return v; return Math.ceil(max / 20) * 20; }
  function plot(parent, o) {
    const box = el("section", {class: "zsa-we-graph", "aria-labelledby": "zsa-we-graph-title"}, parent);
    el("h3", {id: "zsa-we-graph-title"}, box, o.title);
    const W = 540, H = 320, L = 70, Bm = 52, R = 32, TOP = 16;
    const X = x => L + x / o.xmax * (W - L - R), Y = y => H - Bm - y / o.ymax * (H - Bm - TOP);
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-we-plot", role: "img", "aria-labelledby": "zsa-we-plot-title"}, box);
    svg("title", {id: "zsa-we-plot-title"}, pic, o.desc);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    for (let k = 0; k <= 4; k++) {
      const y = o.ymax * k / 4, x = o.xmax * k / 4;
      svg("path", {d: `M${L} ${Y(y)}H${W - R}`, stroke: "#e0e7ff"}, pic);
      svg("text", {x: L - 8, y: Y(y) + 5, "text-anchor": "end", class: "zsa-we-axis", "aria-hidden": "true"}, pic, o.yfmt(y));
      svg("path", {d: `M${X(x)} ${TOP}V${H - Bm}`, stroke: "#e0e7ff"}, pic);
      svg("text", {x: X(x), y: H - Bm + 20, "text-anchor": "middle", class: "zsa-we-axis", "aria-hidden": "true"}, pic, o.xfmt(x));
    }
    svg("path", {d: `M${L} ${TOP}V${H - Bm}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    svg("text", {x: (L + W - R) / 2, y: H - 10, "text-anchor": "middle", class: "zsa-we-axislabel", "aria-hidden": "true"}, pic, o.xlabel);
    svg("text", {x: 16, y: (TOP + H - Bm) / 2, "text-anchor": "middle", class: "zsa-we-axislabel", transform: `rotate(-90 16 ${(TOP + H - Bm) / 2})`, "aria-hidden": "true"}, pic, o.ylabel);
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
      const legend = el("ul", {class: "zsa-we-legendlist"}, box);
      o.series.filter(s => s.points.length).forEach(s => {
        const li = el("li", {}, legend);
        const k = svg("svg", {viewBox: "0 0 20 20", width: 20, height: 20, "aria-hidden": "true"}, li);
        MARKERS[s.marker](k, 10, 10, s.color);
        el("span", {}, li, s.name + (s.fit ? " · " + t("slope {s}", {s: o.slopefmt ? o.slopefmt(s.fit.slope) : model.fix(s.fit.slope, 3)}) : ""));
      });
    }
    el("p", {class: "zsa-we-small", id: "zsa-we-plot-note"}, box, o.desc);
  }
  const CART_STYLE = {250: ["circle", "#0f766e"], 500: ["square", "#1d4ed8"], 750: ["triangle", "#be123c"]};
  function launchGraph(parent) {
    const ymax = nice(Math.max(4, ...launches.map(s => s.v2)) * 1.05);
    const series = model.CARTS.map(m => ({name: t("Cart {m} g", {m}), marker: CART_STYLE[m][0], color: CART_STYLE[m][1],
      points: launches.filter(s => s.m === m).map(s => [s.x2, s.v2]), fit: launchFit(m)}));
    const f = launchFit(model.PRESET.m);
    const desc = !launches.length ? t("No points yet. Record launches to plot them.")
      : t("{n} points of v² against x². For each cart the points lie on a straight line through the origin; the lightest cart's line is steepest.", {n: launches.length}) +
        (f ? " " + t("For the 500 g cart the best-fit line has slope {s}.", {s: model.fix(f.slope, 3) + " 1/s²"}) : "");
    plot(parent, {title: t("Graph: v² against x²"), xmax: 0.010, ymax, xfmt: x => x.toFixed(4), yfmt: y => String(Math.round(y * 100) / 100),
      xlabel: t("Push squared, x² (m²)"), ylabel: "v² (m²/s²)", series, desc, slopefmt: s => model.fix(s, 3) + " 1/s²"});
  }
  const H_STYLE = {20: ["circle", "#0f766e"], 30: ["square", "#b45309"], 40: ["triangle", "#6d28d9"], 50: ["diamond", "#be123c"]};
  function hillGraph(parent) {
    const series = model.HILLS.map(H => ({name: "H = " + H + " cm", marker: H_STYLE[H][0], color: H_STYLE[H][1],
      points: hills.filter(s => s.H === H).map(s => [s.d, s.h]), fit: hillFit(H)}));
    const f = hillFit(model.PRESET.H);
    const desc = !hills.length ? t("No points yet. Record slides to plot them.")
      : t("{n} points of h against d. For each release height the points fall on a straight line: every 10 cm of sandpaper takes away the same height.", {n: hills.length}) +
        (f ? " " + t("At H = 40 cm the best-fit line has slope {s}.", {s: model.fix(f.slope, 3)}) : "");
    plot(parent, {title: t("Graph: h against d"), xmax: 40, ymax: 60, xfmt: x => String(Math.round(x)), yfmt: y => String(Math.round(y)),
      xlabel: t("Sandpaper strip, d (cm)"), ylabel: t("Highest point, h (cm)"), series, desc});
  }
  function liftGraph(parent) {
    const show = ok(checks.v);
    const pts = show ? lifts : [];
    const ymax = nice(Math.max(2, ...pts.map(s => s.v)) * 1.05);
    const f = show ? liftFit() : null;
    const series = [{name: t("Motor X"), marker: "circle", color: "#6d28d9", points: pts.map(s => [s.inv, s.v]), fit: f}];
    const desc = !lifts.length ? t("No points yet. Record lifts to plot them.")
      : !show ? t("The points appear when step 1 of part 3 is right.")
        : t("{n} points of v against 1/m. They lie on a straight line through the origin: v = P ÷ mg.", {n: lifts.length}) +
          (f ? " " + t("The best-fit line has slope {s}.", {s: model.fix(f.slope, 3) + " kg·m/s"}) : "");
    plot(parent, {title: t("Graph: v against 1/m"), xmax: 5, ymax, xfmt: x => String(x), yfmt: y => String(Math.round(y * 100) / 100),
      xlabel: t("1 ÷ load mass, 1/m (1/kg)"), ylabel: t("Speed, v (m/s)"), series, desc, slopefmt: s => model.fix(s, 3) + " kg·m/s"});
  }

  // ---- Bar charts ----
  // Each chart has eight bars in squares: K, U_g and U_s at the start (i), the external work W_ext, and K, U_g, U_s
  // and ΔE_th at the end (f). A given bar is drawn already and cannot be changed. Energy bars run 0 to 8 squares; the
  // work bar runs −4 to 8.
  const BAR_KEYS = ["Ki", "Ugi", "Usi", "W", "Kf", "Ugf", "Usf", "Eth"];
  const BAR_SYMBOLS = {Ki: "K_i", Ugi: "U_g,i", Usi: "U_s,i", W: "W_ext", Kf: "K_f", Ugf: "U_g,f", Usf: "U_s,f", Eth: "ΔE_th"};
  const bsym = k => k === "Eth" ? thermal() : BAR_SYMBOLS[k];
  const BAR_NAMES = {Ki: w("Kinetic energy at the start"), Ugi: w("Gravitational potential energy at the start"), Usi: w("Spring potential energy at the start"),
    W: w("External work"), Kf: w("Kinetic energy at the end"), Ugf: w("Gravitational potential energy at the end"), Usf: w("Spring potential energy at the end"),
    Eth: w("Change in thermal energy")};
  const BAR_COLORS = {Ki: "K", Kf: "K", Ugi: "Ug", Ugf: "Ug", Usi: "Us", Usf: "Us", Eth: "Eth"};
  function blankBars() { const o = {}; BAR_KEYS.forEach(k => { o[k] = 0; }); return o; }
  const hillRun = () => model.hill(run, model.PRESET.H, model.PRESET.d);
  // The four charts: what they show, the system, the given bars and the right bars. right(values) returns the first
  // wrong bar's note, or null when every bar is right. Bars are checked in a fixed order.
  const CHARTS = {
    A: {title: w("Chart A: the launch, system = cart and spring"), given: {Usi: 4},
      text: w("The spring is pushed in and the cart is at rest (start). Then the cart passes the speed gate on the level track (end). The system is the cart and the spring. The spring starts with 4 squares of energy."),
      want: () => ({Ki: 0, Ugi: 0, Usi: 4, W: 0, Kf: 4, Ugf: 0, Usf: 0, Eth: 0}),
      notes: {Ki: w("The cart starts at rest, so K_i = 0."), Ugi: w("The track is level, so U_g does not change. Leave U_g at 0."), Ugf: w("The track is level, so U_g does not change. Leave U_g at 0."),
        W: w("The spring is inside the system, so its push is not external work: W_ext = 0."), Kf: w("All 4 squares of spring energy become the cart's kinetic energy: K_f = 4."),
        Usf: w("At the speed gate the spring is back to its natural length, so U_s,f = 0."), Eth: w("The track has almost no friction, so ΔE_th = 0.")}},
    B: {title: w("Chart B: the same launch, system = cart only"), given: {Kf: 4},
      text: w("The same launch, but now the system is the cart alone. The spring is outside the system. At the speed gate the cart has 4 squares of kinetic energy."),
      want: () => ({Ki: 0, Ugi: 0, Usi: 0, W: 4, Kf: 4, Ugf: 0, Usf: 0, Eth: 0}),
      notes: {Ki: w("The cart starts at rest, so K_i = 0."), Ugi: w("The track is level, so U_g does not change. Leave U_g at 0."), Ugf: w("The track is level, so U_g does not change. Leave U_g at 0."),
        Usi: w("The spring is outside this system, so the system has no spring energy. The spring's push is external work instead."),
        Usf: w("The spring is outside this system, so the system has no spring energy. The spring's push is external work instead."),
        W: w("The spring pushes the cart forward as it moves, so it does positive work on the system: W_ext = +4 squares, the cart's K_f."),
        Eth: w("The track has almost no friction, so ΔE_th = 0.")}},
    C: {title: w("Chart C: the hill run, system = block, Earth and track"), given: {Ugi: 8},
      text: w("The block is let go from H = 40 cm (start) and slides over 30 cm of sandpaper to its highest point on the second ramp (end). The system is the block, Earth and the track with its sandpaper. Put y = 0 at the level track; the start is 8 squares of U_g, one square for each 5 cm."),
      want: () => { const sq = model.hillSquares(hillRun().h); return {Ki: 0, Ugi: 8, Usi: 0, W: 0, Kf: 0, Ugf: sq.ug, Usf: 0, Eth: sq.ug.map(u => 8 - u)}; },
      notes: {Ki: w("The block starts at rest, so K_i = 0."), Kf: w("At its highest point the block stops for an instant, so K_f = 0."),
        Ugf: w("Use your run: h = {h} at H = 40 cm, d = 30 cm. U_g,f = 8 × h ÷ 40 cm, about {exact} squares."),
        Eth: w("The sandpaper turned the rest into thermal energy: ΔE_th = 8 − U_g,f."),
        W: w("Earth, the track and the sandpaper are all inside the system, so no outside force does work: W_ext = 0."),
        Usi: w("There is no spring here, so U_s = 0."), Usf: w("There is no spring here, so U_s = 0.")}},
    D: {title: w("Chart D: the lift, system = load and Earth"), given: {Ki: 1, W: 4},
      text: w("Motor X lifts the load from gate 1 (start) to gate 2 (end) at constant speed. The system is the load and Earth; Motor X is outside. Put y = 0 at gate 1. The load's kinetic energy is 1 square, and Motor X does 4 squares of work."),
      want: () => ({Ki: 1, Ugi: 0, Usi: 0, W: 4, Kf: 1, Ugf: 4, Usf: 0, Eth: 0}),
      notes: {Ugi: w("Gate 1 is y = 0, so U_g,i = 0."), Kf: w("The load rises at constant speed, so K_f = K_i = 1 square."),
        Ugf: w("Motor X's 4 squares of work all go into U_g, because K does not change: U_g,f = 4."),
        Usi: w("There is no spring here, so U_s = 0."), Usf: w("There is no spring here, so U_s = 0."),
        Eth: w("Nothing rubs or slides here, so ΔE_th = 0.")}}
  };
  const CHART_IDS = ["A", "B", "C", "D"];
  function judgeChart(id) {
    const c = CHARTS[id], v = bars[id].values, want = c.want();
    for (const k of BAR_KEYS) {
      const good = Array.isArray(want[k]) ? want[k].includes(v[k]) : v[k] === want[k];
      if (!good && Array.isArray(want.Ugf) && k === "Eth" && want.Ugf.includes(v.Ugf)) {
        if (v.Eth === 8 - v.Ugf) continue;
      }
      if (!good) {
        const h = hillRun();
        return {ok: false, key: k, note: [c.notes[k] || w("Check this bar again."), {h: cmText(h.h), exact: model.hillSquares(h.h).exact.toFixed(1)}]};
      }
    }
    // With U_g,f right, ΔE_th must make the chart balance.
    if (id === "C" && v.Eth !== 8 - v.Ugf) return {ok: false, key: "Eth", note: [CHARTS.C.notes.Eth, {}]};
    return {ok: true, note: [w("Right. The bars balance: K_i + U_g,i + U_s,i + W_ext = K_f + U_g,f + U_s,f + ΔE_th."), {}]};
  }
  const sumStart = v => v.Ki + v.Ugi + v.Usi + v.W, sumEnd = v => v.Kf + v.Ugf + v.Usf + v.Eth;
  function drawChartScene(box) {
    const id = chart, c = CHARTS[id], v = bars[id].values;
    const W = 760, H = 516, top = 76, unit = 30, zero = top + 8 * unit;
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-we-scene zsa-we-chart", role: "img", "aria-labelledby": "zsa-we-scene-title"}, box);
    svg("title", {id: "zsa-we-scene-title"}, pic, t(c.title) + ". " + BAR_KEYS.map(k => bsym(k) + " = " + v[k]).join(", ") + ".");
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#f8fafc"}, pic);
    svg("text", {x: W / 2, y: 30, "text-anchor": "middle", class: "zsa-we-svglabelink", fill: "#1e1b4b", "aria-hidden": "true"}, pic, t(c.title));
    const X = i => 92 + i * 80 + (i >= 3 ? 20 : 0) + (i >= 4 ? 20 : 0);
    // The grid: one line per square, from −4 to 8.
    for (let k = -4; k <= 8; k++) {
      const y = zero - k * unit;
      svg("path", {d: `M70 ${y}H${W - 30}`, stroke: k === 0 ? "#1e293b" : "#e2e8f0", "stroke-width": k === 0 ? 2 : 1}, pic);
      if (k % 2 === 0) svg("text", {x: 62, y: y + 5, "text-anchor": "end", class: "zsa-we-svgaxis", fill: "#334155", "aria-hidden": "true"}, pic, String(k));
    }
    // The three groups: start, work, end
    [[0, 2, w("Start (i)")], [3, 3, w("Work")], [4, 7, w("End (f)")]].forEach(([a, b, name]) => {
      svg("rect", {x: X(a) - 34, y: top - 14, width: X(b) - X(a) + 68, height: 13 * unit + 22, rx: 8, fill: "none", stroke: "#a5b4fc", "stroke-dasharray": "5 4"}, pic);
      svg("text", {x: (X(a) + X(b)) / 2, y: H - 8, "text-anchor": "middle", class: "zsa-we-svgtiny", fill: "#3730a3", "aria-hidden": "true"}, pic, t(name));
    });
    BAR_KEYS.forEach((k, i) => {
      const val = v[k], x = X(i) - 22, color = k === "W" ? "#ca8a04" : E_COLORS[BAR_COLORS[k]];
      const y = val >= 0 ? zero - val * unit : zero, h = Math.abs(val) * unit;
      const given = Object.prototype.hasOwnProperty.call(c.given, k);
      if (h) {
        svg("rect", {x, y, width: 44, height: h, rx: 3, fill: color, stroke: "#1e293b", "stroke-width": 1.2}, pic);
        for (let q = 1; q < Math.abs(val); q++) svg("path", {d: `M${x} ${(val > 0 ? zero - q * unit : zero + q * unit)}h44`, stroke: "#1e293b", "stroke-opacity": 0.35}, pic);
        if (given) svg("rect", {x, y, width: 44, height: h, rx: 3, fill: "url(#zsa-we-c-hatch)"}, pic);
      }
      svg("text", {x: X(i), y: zero + 4 * unit + 30, "text-anchor": "middle", class: "zsa-we-svgsymink", fill: "#1e1b4b", "aria-hidden": "true"}, pic, bsym(k));
      svg("text", {x: X(i), y: (val >= 0 ? zero - val * unit : zero + h) + (val >= 0 ? -6 : 18), "text-anchor": "middle", class: "zsa-we-svgsmallink", fill: "#1e1b4b", "aria-hidden": "true"}, pic, String(val) + (given ? " ★" : ""));
    });
    const defs = svg("defs", {}, pic);
    const hatch = svg("pattern", {id: "zsa-we-c-hatch", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)"}, defs);
    svg("path", {d: "M0 0V8", stroke: "#ffffff", "stroke-width": 3, opacity: 0.55}, hatch);
    // The balance line: start + work against end
    const a = sumStart(v), b = sumEnd(v);
    svg("text", {x: W - 34, y: 52, "text-anchor": "end", class: "zsa-we-svgsmallink", fill: a === b ? "#166534" : "#9a3412", "aria-hidden": "true"}, pic,
      t("Start + work = {a}, end = {b}", {a, b}) + (a === b ? " ✓" : ""));
  }
  function setBar(k, step) {
    const v = bars[chart].values, lo = k === "W" ? -4 : 0;
    v[k] = Math.max(lo, Math.min(8, v[k] + step));
    bars[chart].result = null;
    drawBench((step < 0 ? "minus:" : "plus:") + k); drawTask(); drawTrack();
    announce(t(BAR_NAMES[k]) + ", " + bsym(k) + ": " + t("{n} squares", {n: v[k]}));
  }
  function chartControls(parent) {
    const box = el("div", {class: "zsa-we-controls zsa-we-barcontrols"}, parent);
    const c = CHARTS[chart], v = bars[chart].values;
    el("p", {class: "zsa-we-legend"}, box, t("Set each bar in squares. Bars marked ★ are given."));
    const grid = el("div", {class: "zsa-we-stepgrid"}, box);
    BAR_KEYS.forEach(k => {
      const cell = el("div", {class: "zsa-we-stepper", role: "group", "aria-label": t(BAR_NAMES[k])}, grid);
      const name = el("p", {class: "zsa-we-stepname"}, cell, bsym(k));
      const given = Object.prototype.hasOwnProperty.call(c.given, k), lo = k === "W" ? -4 : 0, locked = given || (bars[chart].result && bars[chart].result.ok);
      button("−", null, {class: "zsa-btn zsa-we-stepbtn", "data-zsa-key": "minus:" + k, "aria-label": t("Lower {bar}", {bar: t(BAR_NAMES[k])}), disabled: locked || v[k] <= lo ? true : null}, cell, () => setBar(k, -1));
      if (given) el("span", {"aria-hidden": "true"}, name, " ★");
      el("span", {class: "zsa-we-stepval", "aria-hidden": "true"}, cell, String(v[k]));
      button("+", null, {class: "zsa-btn zsa-we-stepbtn", "data-zsa-key": "plus:" + k, "aria-label": t("Raise {bar}", {bar: t(BAR_NAMES[k])}), disabled: locked || v[k] >= 8 ? true : null}, cell, () => setBar(k, 1));
      el("span", {class: "zsa-sr-only"}, cell, t("{n} squares", {n: v[k]}) + (given ? " " + t("(given)") : ""));
    });
  }

  // ---- The bench ----
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    anim = null;
    el("h2", {class: "zsa-we-benchtitle"}, bench, part === 5 ? t("Your results") : part === 4 ? t("Energy bar charts") : part === 3 ? t("Lift bench") : part === 2 ? t("Hill bench") : t("Launch bench"));
    if (part === 1) {
      const box = el("div", {class: "zsa-we-scenebox"}, bench);
      box.classList.add("zsa-we-launch");
      drawLaunchScene(el("div", {id: "zsa-we-scenebox"}, box));
      launchReadouts(el("div", {id: "zsa-we-reads"}, box));
      launchControls(box);
      launchTable(bench);
      launchGraph(bench);
    } else if (part === 2) {
      const box = el("div", {class: "zsa-we-scenebox"}, bench);
      drawHillScene(el("div", {id: "zsa-we-scenebox"}, box));
      hillReadouts(el("div", {id: "zsa-we-reads"}, box));
      hillControls(box);
      hillTable(bench);
      hillGraph(bench);
    } else if (part === 3) {
      const box = el("div", {class: "zsa-we-scenebox"}, bench);
      drawLiftScene(el("div", {id: "zsa-we-scenebox"}, box));
      liftReadouts(el("div", {id: "zsa-we-reads"}, box));
      liftControls(box);
      liftTable(bench);
      liftGraph(bench);
    } else if (part === 4) {
      const box = el("div", {class: "zsa-we-scenebox zsa-we-chartbox"}, bench);
      drawChartScene(el("div", {id: "zsa-we-scenebox"}, box));
      chartControls(box);
    } else {
      launchTable(bench);
      hillTable(bench);
      hillGraph(bench);
      liftTable(bench);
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
    el("p", {class: "zsa-we-eyebrow"}, task, t("Part {n} of 5", {n: part}));
    el("h2", {id: "zsa-we-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepLaunch(task);
    else if (part === 2) stepHill(task);
    else if (part === 3) stepLift(task);
    else if (part === 4) stepCharts(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-we-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-we-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-we-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, text]) => {
      const lab = el("label", {class: "zsa-we-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-we-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, text);
    });
    const row = el("div", {class: "zsa-we-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-we-fb-" + o.id);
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
  function known(parent, items) { const ul = el("ul", {class: "zsa-we-known"}, parent); items.forEach(x => el("li", {}, ul, x)); }

  // ---- Part 1: launch ----
  const K_NOTES = {
    right: w("Right. K = ½mv² = ½(0.500 kg)({v} m/s)² = {value}."),
    nohalf: w("Kinetic energy has a ½ in it: K = ½mv²."),
    nosq: w("Square the speed: K = ½mv²."),
    grams: w("Change the mass to kilograms first: 500 g = 0.500 kg.")
  };
  const SPRINGK_NOTES = {
    right: w("Right. No friction, so all the spring's energy became K: ½kx² = {K}, and k = 2K ÷ x² = 2({K}) ÷ (0.080 m)² = {value}."),
    nohalf: w("The spring's energy is ½kx², so k = 2K ÷ x². Do not drop the 2."),
    nosq: w("The spring's energy grows with x², not x: k = 2K ÷ x²."),
    cm: w("Change x to meters first: 8 cm = 0.080 m.")
  };
  const PREDICT_NOTES = {
    double: w("Right. ½kx² = ½mv² gives v = x√(k ÷ m): the speed grows in step with x. Twice the push, twice the speed (and four times the energy)."),
    four: w("The energy is four times as big, but K grows with v², so the speed only doubles."),
    root: w("v = x√(k ÷ m): v is proportional to x itself, not to √x."),
    same: w("A bigger push stores more energy in the spring, and the cart gets all of it.")
  };
  const CART_NOTES = {
    same: w("Right. The same push stores the same energy, ½kx², whatever the cart. The heavier cart gets the same K, so it moves more slowly."),
    heavy: w("Each cart gets all of the spring's energy, ½kx². The push is the same, so the energy is the same."),
    light: w("Each cart gets all of the spring's energy, ½kx². The push is the same, so the energy is the same."),
    speed: w("The speeds differ, but K = ½mv² is the same: the heavier cart is slower.")
  };
  const SPRING_NOTES = {
    right: w("Right. v² = (k ÷ m)x², so the slope is k ÷ m and k = m × slope = (0.500 kg)({slope}) = {value}."),
    slope: w("The slope is k ÷ m, not k. Multiply it by the cart's mass."),
    div: w("The slope is k ÷ m, so k = m × slope. Multiply, do not divide."),
    half: w("The ½s cancel: ½kx² = ½mv² gives v² = (k ÷ m)x². So k = m × slope, with no ½.")
  };
  function stepLaunch(task) {
    el("p", {}, task, t("Push the spring in, let it go and read the cart's speed at the speed gate. The track is level and has almost no friction, so the spring's energy, ½kx², becomes the cart's kinetic energy, ½mv²."));
    el("p", {class: "zsa-we-small"}, task, t("Record the 500 g, 8 cm launch for steps 1 and 2. Then record at least three pushes with the 500 g cart for the graph."));
    const row = el("div", {class: "zsa-we-row"}, task);
    button(t("Set 500 g and 8 cm"), null, {"data-zsa-key": "preset:l", class: "zsa-btn zsa-we-preset"}, row, () => setPad(model.PRESET.m, model.PRESET.x, "preset:l"));
    const rec = el("div", {class: "zsa-we-row"}, task);
    launchButton(t("Launch the cart"), "play", {class: "zsa-btn", "data-zsa-key": "launch-task"}, rec);
    button(t("Record this trial"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-launch"}, rec, recordLaunch);
    el("p", {class: "zsa-we-note", id: "zsa-we-note"}, task, say(launchNote));
    el("p", {class: "zsa-we-small"}, task, t("Trials recorded: {n}.", {n: launches.length}));
    const s0 = model.launch(run, model.PRESET.m, model.PRESET.x), st = model.launchSteps(s0);
    if (!launches.some(s => s.m === s0.m && s.x === s0.x)) { el("p", {class: "zsa-we-note"}, task, t("Record the 500 g, 8 cm launch to open steps 1 and 2.")); return; }
    known(task, ["m = 0.500 kg", "x = 0.080 m", "v = " + fx(s0.v) + " m/s"]);
    valued(task, "K", t("Step 1. The speed gate read {v} m/s. What is the cart's kinetic energy?", {v: fx(s0.v)}),
      st.K, ["right", "nohalf", "nosq", "grams"], K_NOTES, {v: fx(s0.v), value: st.K.right}, 11, "check-k");
    if (!ok(checks.K)) { el("p", {class: "zsa-we-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "k", t("Step 2. All of the spring's energy became the cart's kinetic energy. What is the spring constant, k?"),
      st.k, ["right", "nohalf", "nosq", "cm"], SPRINGK_NOTES, {K: st.K.right, value: st.k.right}, 12, "check-predict");
    if (!ok(checks.k)) return;
    simple(task, "predict", t("Predict: push the spring in twice as far with the same cart. The speed at the gate is:"),
      ["double", "four", "root", "same"], {double: w("twice as big"), four: w("four times as big"), root: w("√2 times as big"), same: w("the same")}, PREDICT_NOTES, 13, "check-cart");
    simple(task, "cart", t("The 250 g and 750 g carts are launched with the same 6 cm push. At the speed gate, their kinetic energies are:"),
      ["same", "heavy", "light", "speed"], {same: w("equal"), heavy: w("bigger for the 750 g cart"), light: w("bigger for the 250 g cart"), speed: w("different, because their speeds are different")}, CART_NOTES, 14, "check-spring");
    const pts = launches.filter(s => s.m === model.PRESET.m);
    const gbox = el("section", {class: "zsa-we-xcard", "aria-labelledby": "zsa-we-k-title"}, task);
    el("h3", {id: "zsa-we-k-title"}, gbox, t("Find k from a graph"));
    el("p", {}, gbox, t("½kx² = ½mv² gives v² = (k ÷ m)x². A graph of v² against x² is a straight line with slope k ÷ m. Record at least three pushes with the 500 g cart."));
    el("p", {class: "zsa-we-small"}, gbox, t("Pushes recorded with the 500 g cart: {n}.", {n: pts.length}));
    if (pts.length < 3) return;
    const f = launchFit(model.PRESET.m), SS = model.slopeSpring(f.slope, model.PRESET.m), slope = model.fix(f.slope, 3) + " 1/s²";
    valued(gbox, "spring", t("Your best-fit line of v² against x² for the 500 g cart has slope {s}. What is the spring constant?", {s: slope}),
      SS, ["right", "slope", "div", "half"], SPRING_NOTES, {slope, value: SS.right}, 15, "next");
    if (partDone(1)) nextPart(task, 2, t("A compressed spring stores energy, ½kx², and the cart gets all of it. Next, see what friction does to energy."));
  }

  // ---- Part 2: hills ----
  const ETH_NOTES = {
    right: w("Right. The block started with U_g = mgH and stopped at height h. The missing energy is thermal: ΔE_th = mg(H − h) = (0.500)(9.8)({drop} m) = {value}."),
    all: w("That is all of the starting energy, mgH. The block still had mgh at its highest point; only the difference became thermal energy."),
    final: w("That is the energy the block still had at its highest point, mgh. The thermal energy is what went missing: mg(H − h)."),
    cm: w("Change the heights to meters first: H − h is in centimeters.")
  };
  const FORCE_NOTES = {
    right: w("Right. ΔE_th = f·d, so f = ΔE_th ÷ d = {Eth} ÷ 0.300 m = {value}."),
    times: w("ΔE_th = f·d, so divide by d: f = ΔE_th ÷ d."),
    cm: w("Change d to meters first: 30 cm = 0.300 m."),
    weight: w("That is the block's weight, mg. Friction is the force that turned {Eth} into thermal energy over 0.300 m.")
  };
  const WORK_NOTES = {
    right: w("Right. Friction points against the motion, so it does negative work on the block, W = −f·d = {value}. That is the energy the block lost to thermal energy."),
    pos: w("Friction points against the motion, so its work on the block is negative."),
    zero: w("Friction is along the track, against the motion, so it does work. (The normal force is the one that does no work.)"),
    all: w("Friction only acts on the sandpaper. It took away mg(H − h), not all of mgH.")
  };
  const BLOCK_NOTES = {
    same: w("Right. h = H − μd: the mass cancels. Twice the mass has twice the U_g, but friction, μmg, is twice as big too."),
    lower: w("A heavier block has more friction, μmg, but also more energy, mgH. They grow together, so h stays the same."),
    higher: w("A heavier block has more energy, mgH, but friction, μmg, grows with the mass too, so h stays the same."),
    half: w("The mass cancels: mgH − μmgd = mgh gives h = H − μd.")
  };
  const MU_NOTES = {
    right: w("Right. mgH − μmgd = mgh gives h = H − μd. The slope of h against d is −μ, so μ = {value}."),
    g: w("The mass and g cancel: h = H − μd. The slope is −μ itself."),
    inv: w("The slope is −μ, not −1 ÷ μ. Every centimeter of sandpaper takes μ centimeters off the height."),
    m: w("The mass cancels: h = H − μd. The slope is −μ itself.")
  };
  function stepHill(task) {
    el("p", {}, task, t("Let the block go from rest. The ramps are smooth; only the sandpaper rubs. Kinetic friction on the sandpaper turns some of the block's energy into thermal energy, so it does not climb back to H."));
    el("p", {class: "zsa-we-small"}, task, t("Record the 40 cm, 30 cm slide for steps 1 to 3. Then record at least three strips from H = 40 cm for the graph."));
    const row = el("div", {class: "zsa-we-row"}, task);
    button(t("Set H = 40 cm and d = 30 cm"), null, {"data-zsa-key": "preset:h", class: "zsa-btn zsa-we-preset"}, row, () => setHill(model.PRESET.H, model.PRESET.d, "preset:h"));
    const rec = el("div", {class: "zsa-we-row"}, task);
    button(t("Let the block go"), "play", {class: "zsa-btn", "data-zsa-key": "slide-task", disabled: slide && !slide.done ? true : null}, rec, startSlide);
    button(t("Record this trial"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-hill"}, rec, recordHill);
    el("p", {class: "zsa-we-note", id: "zsa-we-note"}, task, say(hillNote));
    el("p", {class: "zsa-we-small"}, task, t("Trials recorded: {n}.", {n: hills.length}));
    const s0 = model.hill(run, model.PRESET.H, model.PRESET.d), st = model.hillSteps(s0);
    if (!hills.some(s => s.H === s0.H && s.d === s0.d)) { el("p", {class: "zsa-we-note"}, task, t("Record the 40 cm, 30 cm slide to open steps 1 to 3.")); return; }
    known(task, ["m = 0.500 kg", "H = 0.400 m", "h = " + (s0.h / 100).toFixed(3) + " m", "d = 0.300 m", "g = 9.8 m/s²"]);
    valued(task, "eth", t("Step 1. The block went from H = 40 cm to h = {h}. How much thermal energy did the sandpaper make?", {h: cmText(s0.h)}),
      st.Eth, ["right", "all", "final", "cm"], ETH_NOTES, {drop: ((s0.H - s0.h) / 100).toFixed(3), value: st.Eth.right}, 21, "check-force");
    if (!ok(checks.eth)) { el("p", {class: "zsa-we-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "force", t("Step 2. The block slid 0.300 m on the sandpaper. What is the kinetic friction force on it?"),
      st.f, ["right", "times", "cm", "weight"], FORCE_NOTES, {Eth: st.Eth.right, value: st.f.right}, 22, "check-work");
    if (!ok(checks.force)) { el("p", {class: "zsa-we-note"}, task, t("Step 3 opens when step 2 is right.")); return; }
    valued(task, "work", t("Step 3. How much work did kinetic friction do on the block as it crossed the sandpaper?"),
      st.W, ["right", "pos", "zero", "all"], WORK_NOTES, {value: st.W.right}, 23, "check-block");
    if (!ok(checks.work)) return;
    simple(task, "block", t("A 1.00 kg block of the same wood is let go from the same H over the same sandpaper. Its highest point is:"),
      ["same", "lower", "higher", "half"], {same: w("the same height"), lower: w("lower, because friction on it is bigger"), higher: w("higher, because it has more energy"), half: w("half as high")}, BLOCK_NOTES, 24, "check-mu");
    const pts = hills.filter(s => s.H === model.PRESET.H);
    const gbox = el("section", {class: "zsa-we-xcard", "aria-labelledby": "zsa-we-mu-title"}, task);
    el("h3", {id: "zsa-we-mu-title"}, gbox, t("Find μ for the sandpaper"));
    el("p", {}, gbox, t("Energy gives mgH − μmgd = mgh, so h = H − μd. A graph of h against d at one H is a straight line with slope −μ. Keep H = 40 cm and record at least three strips."));
    el("p", {class: "zsa-we-small"}, gbox, t("Strips recorded at H = 40 cm: {n}.", {n: pts.length}));
    if (pts.length < 3) return;
    const f = hillFit(model.PRESET.H), SF = model.slopeFriction(f.slope), slope = model.fix(f.slope, 3);
    valued(gbox, "mu", t("Your best-fit line of h against d at H = 40 cm has slope {s}. What is the coefficient of kinetic friction, μ?", {s: slope}),
      SF, ["right", "g", "inv", "m"], MU_NOTES, {value: SF.right}, 25, "next");
    if (partDone(2)) nextPart(task, 3, t("Friction does negative work and turns mechanical energy into thermal energy, but the total is still conserved. Next, see how fast a motor can transfer energy."));
  }

  // ---- Part 3: lift ----
  const V_NOTES = {
    right: w("Right. Between the gates the load moves at constant speed: v = d ÷ t = 0.800 m ÷ {t} s = {value}."),
    flip: w("That is t ÷ d, upside down. Speed is distance ÷ time."),
    twice: w("The load is already moving at constant speed at gate 1, so v = d ÷ t, with no 2. (2d ÷ t is for speeding up from rest.)"),
    top: w("Use the distance between the gates, 0.800 m, not the height of gate 2.")
  };
  const P_NOTES = {
    right: w("Right. At constant speed the string pulls with F = mg, so P = Fv = mgv = (0.400 kg)(9.8 m/s²)({v} m/s) = {value}."),
    nog: w("The force is the load's weight, mg. Multiply by g = 9.8 m/s² too."),
    work: w("That is the work between the gates, mgd. Power is work per second: divide by t, or use P = mgv."),
    inv: w("Power is force times speed, P = Fv = mgv, not mg ÷ v.")
  };
  const LOAD_NOTES = {
    half: w("Right. Motor X's power is the same, P = mgv, so twice the weight means half the speed."),
    same: w("Motor X has a fixed power, P = mgv. A heavier load must rise more slowly."),
    double: w("A heavier load needs more force, so with the same power it rises more slowly: v = P ÷ mg."),
    quarter: w("v = P ÷ mg: the speed goes with 1 ÷ m, not 1 ÷ m². Twice the load, half the speed.")
  };
  const MEANING_NOTES = {
    power: w("Right. The slope of an energy-time graph is energy per second, ΔE ÷ Δt: the power. While the speed is constant the line is straight, so the power is constant."),
    speed: w("The graph is energy against time, not height against time. Its slope is joules per second."),
    work: w("Work is the change in energy, read off the graph's height. The slope is how fast the energy changes."),
    force: w("Force times distance is work. The slope of energy against time is joules per second, the power.")
  };
  const POWER_NOTES = {
    right: w("Right. v = P ÷ mg = (P ÷ g)(1 ÷ m). The slope of v against 1/m is P ÷ g, so P = g × slope = (9.8)({slope}) = {value}."),
    slope: w("The slope is P ÷ g, not P. Multiply it by g."),
    div: w("The slope is P ÷ g, so P = g × slope. Multiply, do not divide."),
    d: w("The gates' distance does not appear: v = P ÷ mg, so P = g × slope.")
  };
  function stepLift(task) {
    el("p", {}, task, t("Turn on Motor X and time the load between the two light gates. Between the gates the load rises at constant speed, so the string pulls with a force equal to its weight, mg."));
    el("p", {class: "zsa-we-small"}, task, t("Record the 0.400 kg lift for steps 1 and 2. Then record at least three loads for the graph."));
    const row = el("div", {class: "zsa-we-row"}, task);
    button(t("Set 0.400 kg"), null, {"data-zsa-key": "preset:t", class: "zsa-btn zsa-we-preset"}, row, () => setLift(model.PRESET.load, "preset:t"));
    const rec = el("div", {class: "zsa-we-row"}, task);
    button(t("Turn on Motor X"), "up", {class: "zsa-btn", "data-zsa-key": "lift-task", disabled: raise && !raise.done ? true : null}, rec, startLift);
    button(t("Record this trial"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-lift"}, rec, recordLift);
    el("p", {class: "zsa-we-note", id: "zsa-we-note"}, task, say(liftNote));
    el("p", {class: "zsa-we-small"}, task, t("Trials recorded: {n}.", {n: lifts.length}));
    const s0 = model.lift(run, model.PRESET.load), st = model.liftSteps(s0);
    if (!lifts.some(s => s.m === s0.m)) { el("p", {class: "zsa-we-note"}, task, t("Record the 0.400 kg lift to open steps 1 and 2.")); return; }
    known(task, ["m = 0.400 kg", "d = 0.800 m", "t = " + fx(s0.t) + " s", "g = 9.8 m/s²"]);
    valued(task, "v", t("Step 1. The load took {t} s to rise from gate 1 to gate 2. What is its speed?", {t: fx(s0.t)}),
      st.v, ["right", "flip", "twice", "top"], V_NOTES, {t: fx(s0.t), value: st.v.right}, 31, "check-P");
    if (!ok(checks.v)) { el("p", {class: "zsa-we-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "P", t("Step 2. What power does Motor X deliver to the load?"),
      st.P, ["right", "nog", "work", "inv"], P_NOTES, {v: fx(s0.v), value: st.P.right}, 32, "check-load");
    if (!ok(checks.P)) return;
    simple(task, "load", t("Predict: Motor X lifts a 0.800 kg load, twice as heavy. Its speed between the gates is:"),
      ["half", "same", "double", "quarter"], {half: w("half as big"), same: w("the same"), double: w("twice as big"), quarter: w("a quarter as big")}, LOAD_NOTES, 33, "check-meaning");
    simple(task, "meaning", t("On the bench's graph of U_g against time, what does the slope of the straight part show?"),
      ["power", "speed", "work", "force"], {power: w("The power Motor X delivers"), speed: w("The load's speed"), work: w("The work Motor X does"), force: w("The string's force")}, MEANING_NOTES, 34, "check-power");
    const gbox = el("section", {class: "zsa-we-xcard", "aria-labelledby": "zsa-we-p-title"}, task);
    el("h3", {id: "zsa-we-p-title"}, gbox, t("Find Motor X's power from a graph"));
    el("p", {}, gbox, t("P = mgv, so v = (P ÷ g)(1 ÷ m). A graph of v against 1/m is a straight line with slope P ÷ g. Record at least three loads."));
    el("p", {class: "zsa-we-small"}, gbox, t("Loads recorded: {n}.", {n: lifts.length}));
    if (lifts.length < 3) return;
    const f = liftFit(), SP = model.slopePower(f.slope), slope = model.fix(f.slope, 3) + " kg·m/s";
    valued(gbox, "power", t("Your best-fit line of v against 1/m has slope {s}. What is Motor X's power?", {s: slope}),
      SP, ["right", "slope", "div", "d"], POWER_NOTES, {slope, value: SP.right}, 35, "next");
    if (partDone(3)) nextPart(task, 4, t("Power is how fast energy is transferred: P = mgv for a steady lift. Next, draw energy bar charts for what you saw."));
  }

  // ---- Part 4: bar charts ----
  function stepCharts(task) {
    el("p", {}, task, t("An energy bar chart shows each kind of energy at the start and at the end, with external work in the middle. The bars must balance: start + W_ext = end. What counts as external work depends on the system you choose."));
    const list = el("div", {class: "zsa-we-chartpick", role: "group", "aria-label": t("Choose a chart")}, task);
    CHART_IDS.forEach(id => {
      const done = bars[id].result && bars[id].result.ok;
      const b = button(t("Chart {id}", {id}) + (done ? " ✓" : ""), null, {class: "zsa-btn zsa-we-togglebtn zsa-we-pickbtn", "aria-pressed": chart === id ? "true" : "false", "data-zsa-key": "chart:" + id}, list, () => {
        chart = id; drawBench(); drawTask("chart:" + id); announce(t(CHARTS[id].title));
      });
      if (done) el("span", {class: "zsa-sr-only"}, b, " " + t("(done)"));
    });
    const c = CHARTS[chart], box = el("section", {class: "zsa-we-xcard", "aria-labelledby": "zsa-we-chart-title"}, task);
    el("h3", {id: "zsa-we-chart-title"}, box, t(c.title));
    el("p", {}, box, t(c.text));
    if (chart === "C") { const h = hillRun(); el("p", {class: "zsa-we-small"}, box, t("Your run: from H = 40 cm over d = 30 cm, the block reached h = {h}.", {h: cmText(h.h)})); }
    el("p", {class: "zsa-we-small"}, box, t("Set the bars on the bench with − and +, then check."));
    const res = bars[chart].result;
    const row = el("div", {class: "zsa-we-row", hidden: res && res.ok}, box);
    button(t("Check chart {id}", {id: chart}), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-chart"}, row, () => {
      bars[chart].result = judgeChart(chart);
      drawTask("check-chart"); drawTrack(); drawBench();
      announce(say(bars[chart].result.note));
      if (bars[chart].result.ok && !focusKey("next-chart")) focusKey("chart:" + chart);
    });
    if (res) feedback(box, res.ok, say(res.note), "zsa-we-fb-chart");
    if (res && res.ok) {
      const nextId = CHART_IDS.find(id => !(bars[id].result && bars[id].result.ok));
      if (nextId) button(t("Go on to chart {id}", {id: nextId}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next-chart"}, el("div", {class: "zsa-we-row"}, box), () => {
        chart = nextId; drawBench(); drawTask("chart:" + nextId); announce(t(CHARTS[nextId].title));
      });
    }
    if (partDone(4)) nextPart(task, 5, t("Charts A and B show the same launch two ways: the spring's energy inside the system, or the spring's work from outside. Now explain the hill run."));
  }

  // ---- Part 5: claim, evidence and reasoning ----
  function spec() {
    const h0 = model.hill(run, 40, 0).h, h30 = model.hill(run, 40, 30).h;
    return {
      claim: {text: w("The longer the sandpaper strip, the {result} the block climbs on the second ramp."), fixed: {},
        blanks: {result: [["lower", w("lower")], ["higher", w("higher")], ["same", w("same height")]]}},
      evidence: {text: w("From H = 40 cm the marker read {h0} with no sandpaper but {h30} over 30 cm of sandpaper, and on the graph of h against d, h {slope} as d grows."),
        fixed: {h0: cmText(h0)},
        blanks: {h30: [["right", cmText(h30)], ["same", cmText(h0)], ["high", cmText(Math.min(55, h0 + (h0 - h30)))]],
          slope: [["neg", w("goes down")], ["pos", w("goes up")], ["zero", w("stays the same")]]}},
      reasoning: {text: w("Kinetic friction on the sandpaper does {work} work on the block. It turns {what} into thermal energy, ΔE_th = f·d, so a longer strip leaves {left} for U_g at the top. The total energy is still conserved."),
        fixed: {},
        blanks: {work: [["neg", w("negative")], ["pos", w("positive")], ["none", w("no")]],
          what: [["mech", w("mechanical energy")], ["mass", w("mass")], ["heat", w("thermal energy back")]],
          left: [["less", w("less energy")], ["more", w("more energy")], ["same", w("the same energy")]]},
        right: {work: "neg", what: "mech", left: "less"}}
    };
  }
  const BLANK_NAMES = {result: w("Word bank: how high it climbs"), h30: w("Word bank: the height over 30 cm"), slope: w("Word bank: how h changes on the graph"),
    work: w("Word bank: the sign of friction's work"), what: w("Word bank: what friction turns into thermal energy"), left: w("Word bank: what is left for U_g")};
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
  const REASON_NOTES = {work: w("Friction points against the motion, so its work on the block is negative."),
    what: w("Friction takes kinetic energy, part of the mechanical energy, and turns it into thermal energy."),
    left: w("ΔE_th = f·d grows with d, so the longer the strip, the less energy is left to climb.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["result"])) res.claim = {ok: false, text: w("Choose how high the block climbs.")};
    else res.claim = p.result === "lower" ? {ok: true} : {ok: false, text: w("Look at your hill trials: what happens to h as d grows?")};
    if (missing(["h30", "slope"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else if (p.h30 !== "right") res.evidence = {ok: false, text: w("Use the marker's reading from H = 40 cm over 30 cm of sandpaper.")};
    else res.evidence = p.slope === "neg" ? {ok: true} : {ok: false, text: w("Look at the graph of h against d in part 2: does h go up or down as d grows?")};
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
    const box = el("section", {class: "zsa-we-builder", "aria-labelledby": "zsa-we-cer-title"}, parent);
    el("h3", {id: "zsa-we-cer-title"}, box, t("Why doesn't the block climb back to its starting height?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-we-cer"}, box);
      const h = el("p", {class: "zsa-we-cer-head"}, sec);
      el("span", {class: "zsa-we-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-we-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-we-cer-mark zsa-we-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-we-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, isNumber(text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-we", legend: plain(t(BLANK_NAMES[name])), name: "zsa-we-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-we-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-we-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench."));
    builder(task);
    if (!partDone(5)) return;
    const box = el("div", {class: "zsa-we-done"}, task);
    el("p", {}, box, t("Energy is never lost, only moved around. A spring's energy becomes kinetic energy, friction turns mechanical energy into thermal energy, and a motor's power is how fast it adds energy."));
    el("p", {class: "zsa-we-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-we", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-we-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Work and Energy Lab")], [t("Run number (seed)"), String(seed)]];
    launches.forEach((s, i) => rows.push([t("Launch {n}", {n: i + 1}), "m = " + s.m + " g, x = " + s.x + " cm, v = " + fx(s.v) + " m/s"]));
    const fl = launchFit(model.PRESET.m);
    rows.push([t("Spring constant from the slope (500 g cart)"), ok(checks.spring) && fl ? model.slopeSpring(fl.slope, model.PRESET.m).right : kit.BLANK]);
    hills.forEach((s, i) => rows.push([t("Slide {n}", {n: i + 1}), "H = " + s.H + " cm, d = " + s.d + " cm, h = " + cmText(s.h)]));
    const fh = hillFit(model.PRESET.H);
    rows.push([t("Coefficient of kinetic friction from the slope"), ok(checks.mu) && fh ? model.slopeFriction(fh.slope).right : kit.BLANK]);
    const show = ok(checks.v);
    lifts.forEach((s, i) => rows.push([t("Lift {n}", {n: i + 1}), "m = " + (s.m / 1000).toFixed(3) + " kg, t = " + fx(s.t) + " s" + (show ? ", v = " + fx(s.v) + " m/s" : "")]));
    const ft = liftFit();
    rows.push([t("Motor X's power from the slope"), ok(checks.power) && ft ? model.slopePower(ft.slope).right : kit.BLANK]);
    CHART_IDS.forEach(id => rows.push([t("Chart {id}", {id}), bars[id].result && bars[id].result.ok ? BAR_KEYS.map(k => plain(bsym(k)) + " " + bars[id].values[k]).join(", ") : kit.BLANK]));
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
    kit.relink(root, i18n, ["zsa-we-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-we:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing, opens the question's part and sets
  // the launcher, the hill or the load to the question's settings. Trials and answers already made in that run are
  // kept. Nothing is launched, let go or lifted, nothing is recorded and no answer is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    if (s.m) pad.m = s.m === "cm" ? run.cm : s.m;
    if (s.x) pad.x = s.x === "cx" ? run.cx : s.x;
    if (s.H) hillSet.H = s.H === "cH" ? run.cH : s.H;
    if (s.d) hillSet.d = s.d === "cd" ? run.cd : s.d;
    if (s.load) liftSet.m = s.load === "cl" ? run.cl : s.load;
    if (shot && !shot.done) shot = null;
    if (slide && !slide.done) slide = null;
    if (raise && !raise.done) raise = null;
    launchNote = null; hillNote = null; liftNote = null;
    render();
  }
  root.addEventListener("zsa-we:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
