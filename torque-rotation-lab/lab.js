(function () {
  "use strict";
  // Torque and Rotation Lab: the page. Three benches, each an animated scene:
  //   The balance bench: a meter stick on a pivot, with hanging masses and a bubble level. It tips toward the side
  //   with the larger torque and settles level only when the torques balance.
  //   The spin bench: a rotor with two sliding masses on its arm. A string on its spool runs over a pulley to a
  //   hanging mass, and a timer measures how long the mass takes to fall 0.500 m to a light gate.
  //   The ramp bench: a solid sphere, a solid cylinder, a hoop and Object X (a sealed can) race down a 1.50 m ramp,
  //   and a speed gate at the bottom reads each one's speed.
  // Four parts:
  //   Part 1, Balance: find Mass X (setup A), then the meter stick's own mass (setup B), from where the stick balances.
  //   Part 2, Spin: a, α and τ from one fall time, then the rotor's rotational inertia from a graph of α against τ.
  //   Part 3, Roll: the race, a graph of v² against h for each object, and which shape Object X is.
  //   Part 4, Explain it: a claim, evidence and reasoning builder (word banks) on why the hoop comes last.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same Mass X, stick, rotor and Object X.
  // The animation only shows what the numbers say: every reading is also in the readouts and the tables, and with
  // reduced motion the scene is drawn still.
  const root = document.querySelector('[data-zsa-activity="torque-rotation-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-tq:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-tq:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-tq-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/physics-1/unit-5-torque-and-rotational-dynamics/5-5-rotational-equilibrium-and-newtons-first-law-in-rotational-form/";
  const ACTIVITY = "https://activities.zornscience.org/torque-rotation-lab/";
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-tq-runbar", "zsa-tq-track", "zsa-tq-bench", "zsa-tq-task", "zsa-tq-live", "zsa-tq-check"]);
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
    pin: "M12 4v16M7 9l5-5 5 5",
    drop: "M12 4v12M7 11l5 5 5-5M5 20h14",
    flag: "M6 21V4M6 4h11l-2 4 2 4H6"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-tq-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch.
  const say = note => note ? t(note[0], note[1] || {}) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-tq-feedback zsa-tq-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-tq-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }
  const fx = (x, n) => model.fix(x, n || 3);
  const kg = g => (g / 1000).toFixed(3) + " kg";

  // ---- Names ----
  const SHAPE_NAMES = {sphere: w("Solid sphere"), cylinder: w("Solid cylinder"), shell: w("Hollow sphere"), hoop: w("Hoop"), x: w("Object X")};
  const SHAPE_CHOICES = {sphere: w("A solid sphere (I = 2/5 mR²)"), cylinder: w("A solid cylinder (I = 1/2 mR²)"), shell: w("A hollow sphere (I = 2/3 mR²)"), hoop: w("A hoop (I = mR²)")};
  const BETA_TEXT = {sphere: "2/5", cylinder: "1/2", shell: "2/3", hoop: "1"};
  const RACERS = ["sphere", "cylinder", "hoop", "x"];
  const TILT_TEXT = {"-1": w("The left end is down."), 0: w("The stick is level."), 1: w("The right end is down.")};

  // ---- State ----
  // bal: the balance setup (A finds Mass X, B finds the stick's mass) and where the sliding mass hangs in each.
  // balances: the recorded balance marks. rot: the hanging mass and the sliding masses' radius. fall: the last release.
  // spins: part 2's recorded trials. ramp: the ramp height; race: the last race; rolls: part 3's recorded heights.
  // beam and rotor keep the stick's tilt and the rotor's turn between redraws, so the motion does not jump.
  let seed, run, part = 1, confirmNew = false;
  const bal = {setup: "A", p: {A: 60, B: 25}}, rot = {m: 60, R: 15}, ramp = {h: 30};
  const beam = {a: 0, v: 0}, rotor = {angle: 0, omega: 0};
  let balances, balNote, fall, spins, spinNote, race, rolls, rampNote, checks, cer;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    balances = {A: null, B: null}; spins = []; rolls = [];
    checks = {massx: blankAnswer(), tx: blankAnswer(), why: blankAnswer(), stick: blankAnswer(),
      a: blankAnswer(), alpha: blankAnswer(), tau: blankAnswer(), inertia: blankAnswer(), predict: blankAnswer(),
      order: blankAnswer(), objx: blankAnswer(), mass: blankAnswer(), share: blankAnswer()};
    cer = {picks: {}, result: null};
    balNote = null; fall = null; spinNote = null; race = null; rampNote = null;
    rotor.omega = 0;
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
  const partDone = n => n === 1 ? ["massx", "tx", "why", "stick"].every(k => ok(checks[k]))
    : n === 2 ? ["a", "alpha", "tau", "inertia", "predict"].every(k => ok(checks[k]))
      : n === 3 ? ["order", "objx", "mass", "share"].every(k => ok(checks[k]))
        : !!(cer.result && cer.result.all);

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-tq-barinfo"}, bar);
    el("p", {class: "zsa-tq-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-tq-barmeta"}, info, t("Every run has its own Mass X, meter stick, rotor and Object X."));
    const side = el("div", {class: "zsa-tq-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-tq-confirm", id: "zsa-tq-confirm"}, side, t("A new run gives a new Mass X, meter stick, rotor and Object X, and clears your trials and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-tq-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const work = balances.A !== null || balances.B !== null || spins.length || rolls.length || Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length;
        if (!work) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. Mass X, the meter stick, the rotor and Object X are new, and your trials and answers are cleared."));
    $("task-title").focus();
  }

  // ---- Progress track: four parts, each a button ----
  const PARTS = {1: w("Balance"), 2: w("Spin"), 3: w("Roll"), 4: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-tq-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-tq-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-tq-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-tq-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    balNote = null; spinNote = null; rampNote = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Animation ----
  // One loop moves whatever the scene on the page has: the stick settling on its pivot, the rotor turning and the
  // hanging mass falling, or the objects rolling. The scene keeps its moving parts in `anim`; drawing a new scene
  // replaces them. A scene with nothing left to move sleeps. With reduced motion nothing moves: the stick is drawn at rest and a release or race ends at once.
  let anim = null, frame = 0, last = 0;
  function loop(now) {
    frame = 0;
    if (!anim || !anim.node.isConnected) { anim = null; return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    const more = anim.step(dt);
    // A redraw inside step() starts its own frame. A step that returns false sleeps until startLoop() wakes it.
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
    gradient(defs, prefix + "-wall", [[0, "#2a1d4f"], [1, "#140e2b"]]);
    gradient(defs, prefix + "-bench", [[0, "#5a4330"], [1, "#33251a"]]);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "url(#" + prefix + "-wall)"}, pic);
    for (let x = 0; x < W; x += 40) svg("path", {d: "M" + x + " 0V" + floor, stroke: "#ffffff", "stroke-opacity": 0.035}, pic);
    svg("rect", {x: 0, y: floor, width: W, height: H - floor, fill: "url(#" + prefix + "-bench)"}, pic);
    svg("rect", {x: 0, y: floor, width: W, height: 4, fill: "#7a5c40"}, pic);
    return defs;
  }
  const label = (pic, x, y, text, attrs) => svg("text", Object.assign({x, y, class: "zsa-tq-svgtiny", fill: "#ede9fe", "aria-hidden": "true"}, attrs || {}), pic, text);

  // ---- The balance bench ----
  // Drawn 760 by 420. The stick runs from x = 80 (0 cm) to x = 680 (100 cm), 6 px per cm, its center line at y = 170.
  // It turns about the knife edge under it at the pivot's mark. Out of balance it rests tipped 6° on the stand's stop;
  // it swings like a damped spring toward its resting angle, so a change is easy to see.
  const B = {x0: 80, ppc: 6, y: 170, floor: 392, tip: 6};
  const pivotMark = () => bal.setup === "A" ? model.PIVOT_A : model.PIVOT_B;
  const sliderMass = () => bal.setup === "A" ? model.CW_A : model.CW_B;
  const range = () => bal.setup === "A" ? [51, 100] : [0, 29];
  const markX = c => B.x0 + c * B.ppc;
  const netTorque = p => bal.setup === "A" ? model.torqueA(run.x, p) : model.torqueB(run.stick, p);
  const tiltNow = () => model.tilt(netTorque(bal.p[bal.setup]));
  function balanceTitle() {
    const p = bal.p[bal.setup], tilt = t(TILT_TEXT[tiltNow()]);
    return bal.setup === "A"
      ? t("A meter stick rests on a pivot at the 50 cm mark. Mass X hangs at the 20 cm mark, and a 100 g mass hangs at the {p} cm mark.", {p}) + " " + tilt
      : t("A meter stick rests on a pivot at the 30 cm mark. Its own weight acts at its center, the 50 cm mark. A 200 g mass hangs at the {p} cm mark.", {p}) + " " + tilt;
  }
  function discs(g, x, y, count, width, color) {
    // Slotted masses: a hanger with a stack of discs. Returns the bottom.
    svg("path", {d: `M${x} ${y}v10`, stroke: "#cbd5e1", "stroke-width": 2}, g);
    let yy = y + 10;
    for (let k = 0; k < count; k++) {
      svg("rect", {x: x - width / 2, y: yy, width, height: 9, rx: 3, fill: color, stroke: "#3b2a07", "stroke-width": 1}, g);
      svg("rect", {x: x - width / 2 + 3, y: yy + 1.5, width: width - 6, height: 2, rx: 1, fill: "#fff7cc", opacity: 0.45}, g);
      yy += 9;
    }
    svg("rect", {x: x - width / 2 - 2, y: yy, width: width + 4, height: 5, rx: 2, fill: "#64748b"}, g);
    return yy + 5;
  }
  function drawBalanceScene(box) {
    const px = markX(pivotMark()), py = B.y + 10;
    const pic = svg("svg", {viewBox: "0 0 760 420", class: "zsa-tq-scene", role: "img", "aria-labelledby": "zsa-tq-scene-title"}, box);
    const title = svg("title", {id: "zsa-tq-scene-title"}, pic, balanceTitle());
    const defs = backdrop(pic, 760, 420, B.floor, "zsa-tq-b");
    gradient(defs, "zsa-tq-wood", [[0, "#f7dfa4"], [0.5, "#e7c27a"], [1, "#b98a45"]]);
    gradient(defs, "zsa-tq-steel", [[0, "#e2e8f0"], [0.5, "#94a3b8"], [1, "#475569"]], 1, 0);
    gradient(defs, "zsa-tq-brass", [[0, "#fde68a"], [0.5, "#d4a72c"], [1, "#8a6512"]]);
    gradient(defs, "zsa-tq-box", [[0, "#7c3aed"], [1, "#4c1d95"]]);
    label(pic, 380, 26, bal.setup === "A" ? t("Setup A: find Mass X") : t("Setup B: find the stick's mass"), {"text-anchor": "middle", class: "zsa-tq-svglabel", fill: "#fde68a"});
    // The stand: a base, a post and a knife edge under the stick at the pivot.
    svg("rect", {x: px - 60, y: B.floor - 12, width: 120, height: 12, rx: 4, fill: "url(#zsa-tq-steel)", stroke: "#1e1b2e"}, pic);
    svg("rect", {x: px - 6, y: py + 30, width: 12, height: B.floor - 12 - py - 30, fill: "url(#zsa-tq-steel)"}, pic);
    svg("path", {d: `M${px} ${py}L${px - 16} ${py + 32}H${px + 16}Z`, fill: "url(#zsa-tq-steel)", stroke: "#1e1b2e", "stroke-width": 1.5}, pic);
    label(pic, px, B.floor - 20, t("Pivot"), {"text-anchor": "middle"});
    // The stops: the stick rests on one of them when it tips.
    const reach = 300;
    [-1, 1].forEach(s => {
      const sx = px + s * Math.min(reach, s < 0 ? px - B.x0 - 12 : B.x0 + 600 - px - 12);
      const stopY = py + Math.abs(sx - px) * Math.tan(B.tip * Math.PI / 180) + 2;
      svg("rect", {x: sx - 3, y: stopY + 4, width: 6, height: B.floor - stopY - 4, fill: "#4c3f73"}, pic);
      svg("rect", {x: sx - 10, y: stopY, width: 20, height: 7, rx: 3, fill: "#1f1b2e", stroke: "#8b7bb3"}, pic);
    });
    // The stick, in a group that turns about the knife edge.
    const g = svg("g", {class: "zsa-tq-beam"}, pic);
    svg("rect", {x: B.x0, y: B.y - 10, width: 600, height: 20, rx: 2, fill: "url(#zsa-tq-wood)", stroke: "#7a5520", "stroke-width": 1}, g);
    for (let c = 0; c <= 100; c++) {
      const x = markX(c), len = c % 10 === 0 ? 10 : c % 5 === 0 ? 7 : 4;
      svg("path", {d: `M${x} ${B.y - 10}v${len}`, stroke: "#4a3510", "stroke-width": c % 10 === 0 ? 1.3 : 0.7}, g);
      if (c % 10 === 0) svg("text", {x: x + (c === 100 ? -2 : c === 0 ? 2 : 0), y: B.y + 8, "text-anchor": c === 100 ? "end" : c === 0 ? "start" : "middle", class: "zsa-tq-svgstick", fill: "#3a2a0c", "aria-hidden": "true"}, g, String(c));
    }
    // The center of mass at the 50 cm mark.
    const cmx = markX(50);
    svg("circle", {cx: cmx, cy: B.y - 15, r: 5, fill: "#ffffff", stroke: "#1e1b2e", "stroke-width": 1.2}, g);
    svg("path", {d: `M${cmx} ${B.y - 20}v5h5A5 5 0 0 0 ${cmx} ${B.y - 20}ZM${cmx} ${B.y - 15}v5h-5A5 5 0 0 0 ${cmx} ${B.y - 10}Z`, fill: "#1e1b2e"}, g);
    // The bubble level, centered over the pivot: the bubble drifts to the high end.
    svg("rect", {x: px - 34, y: B.y - 26, width: 68, height: 13, rx: 6.5, fill: "#d9f99d", stroke: "#3f6212", "stroke-width": 1.2}, g);
    svg("path", {d: `M${px - 7} ${B.y - 26}v13M${px + 7} ${B.y - 26}v13`, stroke: "#3f6212", "stroke-width": 1}, g);
    const bubble = svg("ellipse", {cx: px, cy: B.y - 19.5, rx: 6, ry: 4, fill: "#ffffff", opacity: 0.9}, g);
    // The clips that hold the hangers, and the clamp at the pivot.
    svg("rect", {x: px - 7, y: B.y - 12, width: 14, height: 24, rx: 2, fill: "url(#zsa-tq-steel)", stroke: "#1e1b2e"}, g);
    const clip = (c, color) => svg("rect", {x: markX(c) - 4, y: B.y - 12, width: 8, height: 24, rx: 2, fill: color, stroke: "#1e1b2e"}, g);
    const p = bal.p[bal.setup], hang = [];
    if (bal.setup === "A") clip(model.XPOS, "#c4b5fd");
    const slideClip = clip(p, "#fbbf24");
    // Hangers hang straight down from their clips, wherever the stick tips.
    function hanger(c, kind) {
      const hg = svg("g", {"aria-hidden": "true"}, pic);
      svg("path", {d: "M0 0V46", stroke: "#e2e8f0", "stroke-width": 1.6}, hg);
      if (kind === "x") {
        svg("rect", {x: -24, y: 46, width: 48, height: 50, rx: 6, fill: "url(#zsa-tq-box)", stroke: "#ddd6fe", "stroke-width": 2}, hg);
        svg("text", {x: 0, y: 81, "text-anchor": "middle", class: "zsa-tq-svgbig", fill: "#ffffff"}, hg, "X");
        svg("text", {x: 0, y: 114, "text-anchor": "middle", class: "zsa-tq-svgtiny", fill: "#ddd6fe"}, hg, t("Mass X"));
      } else {
        const m = sliderMass(), bottom = discs(hg, 0, 46, m / 50, 44, "url(#zsa-tq-brass)");
        svg("text", {x: 0, y: bottom + 18, "text-anchor": "middle", class: "zsa-tq-svgsmall", fill: "#fde68a"}, hg, m + " g");
        hg.setAttribute("class", "zsa-tq-grab");
      }
      hang.push({g: hg, c});
      return hg;
    }
    if (bal.setup === "A") hanger(model.XPOS, "x");
    const slider = hanger(p, "slider");
    // The stick's weight: an arrow from its center of mass, straight down.
    const weight = svg("g", {"aria-hidden": "true"}, pic);
    svg("path", {d: "M0 0V58", stroke: "#f59e0b", "stroke-width": 3}, weight);
    svg("path", {d: "M0 66l-6 -10h12Z", fill: "#f59e0b"}, weight);
    svg("text", {x: 8, y: 50, class: "zsa-tq-svgsmall", fill: "#fcd34d"}, weight, t("weight of the stick"));
    // The mark tag over the sliding mass.
    const tag = svg("g", {"aria-hidden": "true"}, pic);
    svg("rect", {x: -38, y: -24, width: 76, height: 22, rx: 6, fill: "#1e1b2e", stroke: "#fbbf24"}, tag);
    const tagText = svg("text", {x: 0, y: -8, "text-anchor": "middle", class: "zsa-tq-svgtiny", fill: "#fde68a"}, tag, p + " cm");
    if (bal.setup === "A") {
      const xt = svg("g", {"aria-hidden": "true"}, pic);
      svg("rect", {x: -38, y: -24, width: 76, height: 22, rx: 6, fill: "#1e1b2e", stroke: "#c4b5fd"}, xt);
      svg("text", {x: 0, y: -8, "text-anchor": "middle", class: "zsa-tq-svgtiny", fill: "#ddd6fe"}, xt, model.XPOS + " cm");
      hang.push({g: xt, c: model.XPOS, tag: true});
    }
    hang.push({g: tag, c: p, tag: true, slider: true});
    const readout = svg("text", {x: 380, y: B.floor + 22, "text-anchor": "middle", class: "zsa-tq-svglabel", fill: "#ede9fe", "aria-hidden": "true"}, pic, t(TILT_TEXT[tiltNow()]));
    let target = tiltNow() * B.tip;
    if (reduced()) { beam.a = target; beam.v = 0; }
    function place() {
      const a = beam.a * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
      g.setAttribute("transform", `rotate(${beam.a.toFixed(3)} ${px} ${py})`);
      const at = c => { const dx = markX(c) - px; return [px + dx * cos, py + dx * sin]; };
      hang.forEach(h => {
        const [x, y] = at(h.c);
        h.g.setAttribute("transform", h.tag ? `translate(${x.toFixed(1)} ${(y - 30).toFixed(1)})` : `translate(${x.toFixed(1)} ${(y + 2).toFixed(1)})`);
      });
      const [wx, wy] = at(50);
      weight.setAttribute("transform", `translate(${wx.toFixed(1)} ${(wy - 5).toFixed(1)})`);
      bubble.setAttribute("cx", (px - Math.max(-24, Math.min(24, beam.a * 4))).toFixed(1));
    }
    place();
    // Dragging the sliding mass: moves it in place (so the pointer is not lost), then redraws on release.
    function setMark(c, final) {
      const [lo, hi] = range();
      c = Math.max(lo, Math.min(hi, c));
      if (c !== bal.p[bal.setup]) {
        bal.p[bal.setup] = c; balNote = null;
        slideClip.setAttribute("x", markX(c) - 4);
        hang.forEach(h => { if (h.g === slider || h.slider) h.c = c; });
        tagText.textContent = c + " cm";
        target = tiltNow() * B.tip;
        readout.textContent = t(TILT_TEXT[tiltNow()]);
        title.textContent = balanceTitle();
        const r = $("read-mark");
        if (r) r.textContent = markText();
        if (reduced()) { beam.a = target; place(); } else startLoop();
      }
      if (final) { drawBench(); drawTask(); announce(markText() + " " + t(TILT_TEXT[tiltNow()])); }
    }
    let dragId = null;
    const toMark = e => {
      const m = pic.getScreenCTM();
      if (!m) return bal.p[bal.setup];
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      return Math.round((pt.x - B.x0) / B.ppc);
    };
    // SVG groups can still start a browser pan. Only consume touches on the sliding mass.
    slider.addEventListener("touchstart", e => { if (e.cancelable) e.preventDefault(); }, {passive: false});
    slider.addEventListener("pointerdown", e => {
      if (dragId !== null || (e.pointerType === "touch" && !e.isPrimary)) return;
      dragId = e.pointerId; slider.setPointerCapture(dragId); e.preventDefault();
    });
    slider.addEventListener("pointermove", e => { if (e.pointerId === dragId) setMark(toMark(e), false); });
    function drop(e) {
      if (e.pointerId !== dragId) return;
      dragId = null;
      // A cancel has no drop coordinates. Refresh the controls at the last mark the student saw.
      setMark(e.type === "pointerup" ? toMark(e) : bal.p[bal.setup], true);
    }
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) slider.addEventListener(type, drop);
    anim = {node: pic, step(dt) {
      // A damped swing toward the resting angle.
      const acc = -60 * (beam.a - target) - 7 * beam.v;
      beam.v += acc * dt; beam.a += beam.v * dt;
      const settled = Math.abs(beam.a - target) < 0.002 && Math.abs(beam.v) < 0.002;
      if (settled) { beam.a = target; beam.v = 0; }
      place();
      return !settled;
    }};
    startLoop();
  }
  const markText = () => t("Pivot at the {pivot} cm mark. The {m} g mass hangs at the {p} cm mark.", {pivot: pivotMark(), m: sliderMass(), p: bal.p[bal.setup]});
  function balanceReadouts(parent) {
    const box = el("div", {class: "zsa-tq-readouts"}, parent);
    el("p", {class: "zsa-tq-readout", id: "zsa-tq-read-mark"}, box, markText());
    el("p", {class: "zsa-tq-readout", id: "zsa-tq-read-tilt"}, box, t(TILT_TEXT[tiltNow()]));
  }
  function setSetup(s, key) {
    bal.setup = s; balNote = null;
    drawBench(key); drawTask(key);
    announce((s === "A" ? t("Setup A: find Mass X") : t("Setup B: find the stick's mass")) + ". " + markText() + " " + t(TILT_TEXT[tiltNow()]));
  }
  function moveMark(step, key) {
    const [lo, hi] = range();
    bal.p[bal.setup] = Math.max(lo, Math.min(hi, bal.p[bal.setup] + step));
    balNote = null;
    drawBench(key); drawTask();
    announce(markText() + " " + t(TILT_TEXT[tiltNow()]));
  }
  function balanceControls(parent) {
    const box = el("div", {class: "zsa-tq-controls"}, parent);
    const g1 = el("div", {class: "zsa-tq-toggle", role: "group", "aria-labelledby": "zsa-tq-setuplabel"}, box);
    el("p", {class: "zsa-tq-legend", id: "zsa-tq-setuplabel"}, g1, t("Setup"));
    [["A", t("A: find Mass X")], ["B", t("B: find the stick's mass")]].forEach(([s, text]) => button(text, null, {"aria-pressed": bal.setup === s ? "true" : "false",
      class: "zsa-btn zsa-tq-togglebtn", "data-zsa-key": "setup:" + s}, g1, () => setSetup(s, "setup:" + s)));
    const g2 = el("div", {class: "zsa-tq-toggle", role: "group", "aria-labelledby": "zsa-tq-movelabel"}, box);
    el("p", {class: "zsa-tq-legend", id: "zsa-tq-movelabel"}, g2, t("Move the {m} g mass (or drag it)", {m: sliderMass()}));
    const [lo, hi] = range(), p = bal.p[bal.setup];
    [[-5, "left5", t("5 cm left")], [-1, "left1", t("1 cm left")], [1, "right1", t("1 cm right")], [5, "right5", t("5 cm right")]].forEach(([step, key, aria]) => {
      button((step < 0 ? "−" : "+") + Math.abs(step) + " cm", null, {class: "zsa-btn zsa-tq-togglebtn", "data-zsa-key": key, "aria-label": aria,
        disabled: (step < 0 ? p <= lo : p >= hi) ? true : null}, g2, () => moveMark(step, key));
    });
  }
  function balanceTable(parent) {
    const wrap = el("div", {class: "zsa-tq-tablewrap", tabindex: "0", role: "region", "aria-label": t("Balance results")}, parent);
    const table = el("table", {class: "zsa-tq-table"}, wrap);
    el("caption", {}, table, t("Balance results"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Setup"), t("Pivot"), t("Known mass"), t("Known mass at"), t("Other side")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (balances.A === null && balances.B === null) { const row = el("tr", {}, body); el("td", {colspan: 5}, row, t("No balances yet.")); return; }
    if (balances.A !== null) {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, "A");
      ["50 cm", "100 g", balances.A + " cm", t("Mass X at 20 cm")].forEach(v => el("td", {class: "zsa-tq-num"}, row, v));
    }
    if (balances.B !== null) {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, "B");
      ["30 cm", "200 g", balances.B + " cm", t("The stick's center at 50 cm")].forEach(v => el("td", {class: "zsa-tq-num"}, row, v));
    }
  }
  function recordBalance() {
    if (tiltNow() !== 0) balNote = [w("The stick is not level yet. Move the mass until the bubble sits in the middle."), {}];
    else {
      const p = bal.p[bal.setup];
      if (balances[bal.setup] === p) balNote = [w("That balance is already in the table."), {}];
      else { balances[bal.setup] = p; balNote = [w("Balance recorded: the {m} g mass at the {p} cm mark."), {m: sliderMass(), p}]; }
    }
    drawBench("record"); drawTask("record"); drawTrack();
    announce(say(balNote));
  }

  // ---- The spin bench ----
  // Drawn 760 by 480. The arm turns in a level plane seen from a little above, so its circle is an ellipse squashed
  // to 34%; 7 px per cm along the arm. The hanging mass falls 0.500 m in 150 px. The fall plays at real speed, and the
  // timer counts real seconds; the rotor's turn follows θ = ½αt².
  const S = {cx: 260, cy: 128, sq: 0.34, ppc: 7, spool: 190, table: 214, floor: 462, px: 650, py: 202, hang: 250, drop: 150};
  const spinNow = () => model.spin(run, rot.m, rot.R);
  const measured = () => !!(fall && fall.done && fall.m === rot.m && fall.R === rot.R);
  function spinTitle() {
    const parts = [t("A rotor turns on a vertical axle. Two 100 g masses slide on its arm, {R} cm from the axle. A string wound on its spool runs over a pulley to a {m} g hanging mass, 0.500 m above a light gate.", {R: rot.R, m: rot.m})];
    if (measured()) parts.push(t("The mass fell 0.500 m in {t} s.", {t: fx(spinNow().t)}));
    return parts.join(" ");
  }
  function drawSpinScene(box) {
    const s = spinNow();
    const pic = svg("svg", {viewBox: "0 0 760 480", class: "zsa-tq-scene", role: "img", "aria-labelledby": "zsa-tq-scene-title"}, box);
    svg("title", {id: "zsa-tq-scene-title"}, pic, spinTitle());
    const defs = backdrop(pic, 760, 480, S.floor, "zsa-tq-s");
    gradient(defs, "zsa-tq-steel2", [[0, "#e2e8f0"], [0.5, "#94a3b8"], [1, "#475569"]], 1, 0);
    gradient(defs, "zsa-tq-brass2", [[0, "#fde68a"], [0.5, "#d4a72c"], [1, "#8a6512"]]);
    gradient(defs, "zsa-tq-top", [[0, "#8b6a4a"], [1, "#a8835c"]]);
    gradient(defs, "zsa-tq-slide", [[0, "#c4b5fd"], [0.5, "#7c3aed"], [1, "#3b0764"]], 1, 0);
    // The table
    svg("path", {d: `M40 ${S.table}H620L640 ${S.table + 22}H20Z`, fill: "url(#zsa-tq-top)", stroke: "#3b2a1a"}, pic);
    svg("rect", {x: 20, y: S.table + 22, width: 620, height: 14, fill: "#5a4330"}, pic);
    [40, 600].forEach(x => svg("rect", {x, y: S.table + 36, width: 14, height: S.floor - S.table - 36, fill: "#4a3626"}, pic));
    // The pulley on its clamp at the table's edge
    svg("rect", {x: 622, y: S.table - 4, width: 22, height: 30, rx: 3, fill: "url(#zsa-tq-steel2)"}, pic);
    svg("path", {d: `M640 ${S.table + 4}L${S.px} ${S.py}`, stroke: "#94a3b8", "stroke-width": 5}, pic);
    svg("circle", {cx: S.px, cy: S.py, r: 11, fill: "#cbd5e1", stroke: "#334155", "stroke-width": 2}, pic);
    const pulley = svg("path", {d: `M${S.px - 9} ${S.py}H${S.px + 9}`, stroke: "#334155", "stroke-width": 2}, pic);
    svg("circle", {cx: S.px, cy: S.py, r: 2.5, fill: "#334155"}, pic);
    label(pic, S.px - 8, S.py - 22, t("Pulley"), {"text-anchor": "end"});
    // The ruler along the fall, 0 at the bottom of the mass at the start, to 50 cm at the light gate.
    const rx = 714, y0 = S.hang + 48, ppm = S.drop / 0.5;
    svg("rect", {x: rx - 3, y: y0 - 6, width: 30, height: S.drop + 12, rx: 3, fill: "#f6e7b8", stroke: "#b8a26a"}, pic);
    for (let c = 0; c <= 50; c += 5) {
      const y = y0 + c / 100 * ppm, len = c % 10 === 0 ? 12 : 6;
      svg("path", {d: `M${rx - 3} ${y}h${len}`, stroke: "#5a4a20", "stroke-width": c % 10 === 0 ? 1.4 : 0.8}, pic);
      if (c % 10 === 0) svg("text", {x: rx + 25, y: y + 4, "text-anchor": "end", class: "zsa-tq-svgruler", fill: "#3d3110", "aria-hidden": "true"}, pic, String(c));
    }
    label(pic, rx + 12, y0 - 12, "cm", {"text-anchor": "middle"});
    // The light gate at the end of the fall, and a pad on the floor.
    const gy = y0 + S.drop;
    svg("rect", {x: S.px + 10 - 36, y: gy - 9, width: 10, height: 26, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
    svg("rect", {x: S.px + 10 + 26, y: gy - 9, width: 10, height: 26, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
    svg("path", {d: `M${S.px - 16} ${gy}H${S.px + 36}`, stroke: "#ff4d4d", "stroke-width": 1.5, "stroke-dasharray": "3 3"}, pic);
    const led = svg("circle", {cx: S.px + 41, cy: gy - 14, r: 4, fill: "#7f1d1d", stroke: "#fca5a5"}, pic);
    label(pic, S.px - 22, gy + 4, t("Light gate"), {"text-anchor": "end"});
    svg("rect", {x: S.px - 20, y: S.floor - 8, width: 60, height: 8, rx: 3, fill: "#475569"}, pic);
    // The rotor: base, axle, spool, the turning arm and its two sliding masses.
    svg("ellipse", {cx: S.cx, cy: S.table + 8, rx: 56, ry: 10, fill: "#1f2937", stroke: "#64748b"}, pic);
    svg("rect", {x: S.cx - 4, y: S.cy, width: 8, height: S.table + 8 - S.cy, fill: "url(#zsa-tq-steel2)"}, pic);
    const ring = R => { const r = R * S.ppc; return svg("ellipse", {cx: S.cx, cy: S.cy, rx: r, ry: r * S.sq, fill: "none", stroke: "#a78bfa", "stroke-opacity": 0.35, "stroke-dasharray": "3 5"}, pic); };
    ring(rot.R);
    // A faint circle where the arm's ends sweep, with marks every 30°, so each turn is easy to see.
    ring(24);
    const dial = svg("g", {"aria-hidden": "true"}, pic);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r = 24 * S.ppc; svg("circle", {cx: S.cx + r * Math.cos(a), cy: S.cy + r * S.sq * Math.sin(a), r: k === 0 ? 3.5 : 2, fill: k === 0 ? "#fbbf24" : "#a78bfa", opacity: 0.6}, dial); }
    // The spool and the string to the pulley
    const sr = 3 * S.ppc;
    svg("rect", {x: S.cx - sr, y: S.spool - 8, width: 2 * sr, height: 16, fill: "#7c4a1d"}, pic);
    svg("ellipse", {cx: S.cx, cy: S.spool + 8, rx: sr, ry: sr * S.sq, fill: "#5b3410"}, pic);
    svg("ellipse", {cx: S.cx, cy: S.spool - 8, rx: sr, ry: sr * S.sq, fill: "#a0682f", stroke: "#3b2207"}, pic);
    const spoolMark = svg("path", {d: "", stroke: "#fde68a", "stroke-width": 2}, pic);
    svg("path", {d: `M${S.cx + sr} ${S.spool}L${S.px} ${S.py - 11}`, stroke: "#f1f5f9", "stroke-width": 1.6}, pic);
    label(pic, S.cx + sr + 8, S.spool + 26, t("Spool, r = 3.0 cm"));
    const arm = svg("g", {"aria-hidden": "true"}, pic);
    const armBack = svg("path", {d: "", stroke: "#a3b1c6", "stroke-width": 6, "stroke-linecap": "round"}, arm);
    const hub = svg("g", {}, arm);
    svg("ellipse", {cx: S.cx, cy: S.cy, rx: 12, ry: 6, fill: "#cbd5e1", stroke: "#334155"}, hub);
    const armFront = svg("path", {d: "", stroke: "#a3b1c6", "stroke-width": 6, "stroke-linecap": "round"}, arm);
    function slideMass() {
      const m = svg("g", {}, arm);
      svg("ellipse", {cx: 0, cy: 8, rx: 15, ry: 5, fill: "#3b0764"}, m);
      svg("rect", {x: -15, y: -8, width: 30, height: 16, fill: "url(#zsa-tq-slide)"}, m);
      svg("ellipse", {cx: 0, cy: -8, rx: 15, ry: 5, fill: "#ddd6fe", stroke: "#4c1d95"}, m);
      return m;
    }
    const masses = [slideMass(), slideMass()];
    const rTag = svg("text", {x: 0, y: 0, "text-anchor": "middle", class: "zsa-tq-svgsmall", fill: "#ddd6fe", "aria-hidden": "true"}, pic, "R = " + rot.R + " cm");
    function placeRotor() {
      const a = rotor.angle, L = 24 * S.ppc, R = rot.R * S.ppc;
      const end = k => [S.cx + k * L * Math.cos(a), S.cy + k * L * S.sq * Math.sin(a)];
      const [x1, y1] = end(1), [x2, y2] = end(-1);
      // The half of the arm nearer the viewer is drawn over the hub.
      const front = Math.sin(a) >= 0 ? [x1, y1, x2, y2] : [x2, y2, x1, y1];
      armFront.setAttribute("d", `M${S.cx} ${S.cy}L${front[0].toFixed(1)} ${front[1].toFixed(1)}`);
      armBack.setAttribute("d", `M${S.cx} ${S.cy}L${front[2].toFixed(1)} ${front[3].toFixed(1)}`);
      [1, -1].forEach((k, i) => {
        const x = S.cx + k * R * Math.cos(a), y = S.cy + k * R * S.sq * Math.sin(a);
        masses[i].setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        if (k * Math.sin(a) >= 0) arm.append(masses[i]); else arm.insertBefore(masses[i], armBack);
      });
      arm.insertBefore(armBack, arm.firstChild);
      const mx = S.cx + R * Math.cos(a), my = S.cy + R * S.sq * Math.sin(a);
      rTag.setAttribute("x", mx.toFixed(1)); rTag.setAttribute("y", (my - 24).toFixed(1));
      spoolMark.setAttribute("d", `M${(S.cx + sr * Math.cos(a) * 0.9).toFixed(1)} ${(S.spool - 8 + sr * S.sq * Math.sin(a) * 0.9).toFixed(1)}L${S.cx} ${S.spool - 8}`);
      // The pulley turns with the string: the string moves rω on the spool, so the pulley turns by (r ÷ its radius)θ.
      pulley.setAttribute("transform", `rotate(${(a * 3 / 1.1 * 57.3 % 360).toFixed(1)} ${S.px} ${S.py})`);
    }
    // The hanging mass: a hanger with 20 g discs.
    const weight = svg("g", {"aria-hidden": "true"}, pic);
    svg("path", {d: "M0 -60V0", stroke: "#f1f5f9", "stroke-width": 1.6}, weight);
    discs(weight, 0, 0, rot.m / 20, 34, "url(#zsa-tq-brass2)");
    svg("text", {x: -26, y: 30, "text-anchor": "end", class: "zsa-tq-svgsmall", fill: "#fde68a"}, weight, rot.m + " g");
    const string = svg("path", {d: "", stroke: "#f1f5f9", "stroke-width": 1.6}, pic);
    const hx = S.px + 11;
    function placeMass(y) {
      weight.setAttribute("transform", `translate(${hx} ${y.toFixed(1)})`);
      string.setAttribute("d", `M${hx} ${S.py}V${(y - 60).toFixed(1)}`);
    }
    // The timer
    svg("rect", {x: 470, y: 16, width: 170, height: 62, rx: 9, fill: "#0b0a1a", stroke: "#6d5bb0"}, pic);
    label(pic, 482, 36, t("Timer"), {fill: "#a5a3c9"});
    const shown = measured();
    const lcd = svg("text", {x: 628, y: 66, "text-anchor": "end", class: "zsa-tq-lcd", fill: "#5eead4", "aria-hidden": "true"}, pic, shown ? fx(s.t) + " s" : "0.00 s");
    label(pic, 482, 102, "h = 0.500 m, " + t("from rest"), {fill: "#c4b5fd"});
    // Where the mass is now
    const falling = fall && !fall.done && fall.m === rot.m && fall.R === rot.R;
    const yStart = S.hang + 60;
    const yAt = el => yStart + Math.min(0.5, 0.5 * s.aTrue * el * el) * ppm;
    placeMass(shown ? yStart + S.drop : falling ? yAt(fall.el) : yStart);
    if (shown) led.setAttribute("fill", "#22c55e");
    placeRotor();
    anim = {node: pic, step(dt) {
      if (falling && !fall.done) {
        fall.el += dt;
        const alpha = s.aTrue / model.R_SPOOL;
        rotor.omega = alpha * fall.el;
        rotor.angle += rotor.omega * dt;
        placeMass(yAt(fall.el));
        lcd.textContent = (Math.min(fall.el, s.tTrue)).toFixed(2) + " s";
        placeRotor();
        if (fall.el >= s.tTrue) { finishFall(); return false; }
        return true;
      }
      // After the mass lands, the rotor coasts (no friction), until the settings change.
      if (!rotor.omega) return false;
      rotor.angle += rotor.omega * dt; placeRotor();
      return true;
    }};
    startLoop();
  }
  function release() {
    fall = {m: rot.m, R: rot.R, el: 0, done: false};
    rotor.omega = 0;
    spinNote = [w("Released. The timer runs until the mass reaches the light gate."), {}];
    if (reduced()) { finishFall(true); return; }
    drawBench("release"); drawTask("release");
    announce(t("Released. The timer runs until the mass reaches the light gate."));
  }
  function finishFall(quiet) {
    if (!fall) return;
    fall.done = true;
    const s = spinNow();
    rotor.omega = reduced() ? 0 : s.aTrue / model.R_SPOOL * s.tTrue;
    spinNote = [w("The mass fell 0.500 m in t = {t} s."), {t: fx(s.t)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "release" : null)); drawTask(key || (quiet ? "release" : null)); drawTrack();
    announce(say(spinNote));
  }
  const stepsDone = () => ok(checks.a) && ok(checks.alpha) && ok(checks.tau);
  function spinReadouts(parent) {
    const box = el("div", {class: "zsa-tq-readouts"}, parent);
    el("p", {class: "zsa-tq-readout", id: "zsa-tq-read-set"}, box, t("Hanging mass: m = {m} g. Sliding masses: R = {R} cm from the axle.", {m: rot.m, R: rot.R}));
    el("p", {class: "zsa-tq-readout", id: "zsa-tq-read-time"}, box, measured() ? t("Fall time: t = {t} s over 0.500 m.", {t: fx(spinNow().t)}) : t("Fall time: release the mass to time it."));
  }
  function setRotor(m, R, key) {
    if (m !== null) rot.m = m;
    if (R !== null) rot.R = R;
    spinNote = null; rotor.omega = 0;
    if (fall && !fall.done) fall = null;
    drawBench(key); drawTask(key);
    announce(t("Hanging mass: m = {m} g. Sliding masses: R = {R} cm from the axle.", {m: rot.m, R: rot.R}));
  }
  function spinControls(parent) {
    const box = el("div", {class: "zsa-tq-controls"}, parent);
    const g1 = el("div", {class: "zsa-tq-toggle", role: "group", "aria-labelledby": "zsa-tq-mlabel"}, box);
    el("p", {class: "zsa-tq-legend", id: "zsa-tq-mlabel"}, g1, t("Hanging mass, m (g)"));
    const busy = !!(fall && !fall.done);
    model.HANG.forEach(m => button(String(m), null, {"aria-pressed": rot.m === m ? "true" : "false", class: "zsa-btn zsa-tq-togglebtn", "data-zsa-key": "m:" + m,
      "aria-label": t("Hanging mass {m} g", {m}), disabled: busy ? true : null}, g1, () => setRotor(m, null, "m:" + m)));
    const g2 = el("div", {class: "zsa-tq-toggle", role: "group", "aria-labelledby": "zsa-tq-rlabel"}, box);
    el("p", {class: "zsa-tq-legend", id: "zsa-tq-rlabel"}, g2, t("Sliding masses from the axle, R (cm)"));
    model.RADII.forEach(R => button(String(R), null, {"aria-pressed": rot.R === R ? "true" : "false", class: "zsa-btn zsa-tq-togglebtn", "data-zsa-key": "R:" + R,
      "aria-label": t("Sliding masses {R} cm from the axle", {R}), disabled: busy ? true : null}, g2, () => setRotor(null, R, "R:" + R)));
    const row = el("div", {class: "zsa-tq-row"}, box);
    button(busy ? t("Falling") : t("Release the mass"), "drop", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "release", disabled: busy ? true : null}, row, release);
  }
  function spinTable(parent) {
    const wrap = el("div", {class: "zsa-tq-tablewrap", tabindex: "0", role: "region", "aria-label": t("Spin trials")}, parent);
    const table = el("table", {class: "zsa-tq-table"}, wrap);
    el("caption", {}, table, t("Spin trials"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), "m (g)", "R (cm)", "t (s)", "a (m/s²)", "α (rad/s²)", "τ (N·m)"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!spins.length) { const row = el("tr", {}, body); el("td", {colspan: 7}, row, t("No trials yet.")); return; }
    const show = stepsDone();
    spins.forEach((s, i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      [String(s.m), String(s.R), fx(s.t), show ? fx(s.a) : "?", show ? fx(s.alpha) : "?", show ? fx(s.tau) : "?"].forEach(v => el("td", {class: "zsa-tq-num"}, row, v));
    });
    if (!show) el("p", {class: "zsa-tq-small zsa-tq-tablenote"}, wrap, t("The a, α and τ columns fill in when steps 1 to 3 of part 2 are right."));
  }
  function recordSpin() {
    if (!measured()) spinNote = [w("Release the mass first, so the timer can time the fall."), {}];
    else {
      const s = spinNow();
      const same = spins.findIndex(x => x.m === s.m && x.R === s.R);
      if (same >= 0) spinNote = [w("That trial is already in the table (trial {n})."), {n: same + 1}];
      else if (spins.length >= 20) spinNote = [w("The table is full. Start a new run to clear it."), {}];
      else { spins.push(s); spinNote = [w("Trial {n} recorded."), {n: spins.length}]; }
    }
    drawBench("record-spin"); drawTask("record-spin"); drawTrack();
    announce(say(spinNote));
  }
  const atPreset = () => spins.filter(s => s.R === model.PRESET.R);
  const spinFit = R => { const pts = spins.filter(s => s.R === R).map(s => [s.tau, s.alpha]); return pts.length >= 2 ? model.fit(pts) : null; };

  // ---- The ramp bench ----
  // Drawn 760 by 480. The ramp is 1.50 m long, 300 px per meter along it, so its rise is 3 px per cm of height.
  // Four lanes run side by side, seen at a slant: the far lanes are drawn higher and to the right. The race plays at
  // real speed: each object moves s = ½at² with a = g(h ÷ L) ÷ (1 + β), then rolls 0.25 m on the flat into a soft stop.
  const RP = {x0: 140, base: 356, ppm: 300, len: 1.5, flat: 0.25, dx: 14, dy: -44, floor: 372};
  const LANES = ["x", "hoop", "cylinder", "sphere"]; // back to front
  const raceDone = () => !!(race && race.done && race.h === ramp.h);
  const rollsAt = h => RACERS.map(k => model.roll(run, k, h));
  function finishOrder(h) {
    const rs = rollsAt(h).slice().sort((a, b) => a.time - b.time);
    const groups = [];
    rs.forEach(r => { const g = groups[groups.length - 1]; if (g && Math.abs(g[0].time - r.time) < 1e-9) g.push(r); else groups.push([r]); });
    return groups;
  }
  function orderText(h) {
    return finishOrder(h).map(g => g.length === 1 ? t(SHAPE_NAMES[g[0].key]) : t("{a} and {b} (a tie)", {a: t(SHAPE_NAMES[g[0].key]), b: t(SHAPE_NAMES[g[1].key])})).join(", ");
  }
  function speedsText(h) {
    const v = {}; rollsAt(h).forEach(r => { v[r.key] = model.fix(r.v, 3) + " m/s"; });
    return t("Speed gate: solid sphere {sphere}, solid cylinder {cylinder}, hoop {hoop}, Object X {x}.", v);
  }
  function rampTitle() {
    const parts = [t("Four objects roll from rest down a ramp 1.50 m long that starts {h} cm above its bottom: a solid sphere, a solid cylinder, a hoop and Object X, a sealed can.", {h: ramp.h})];
    if (raceDone()) { parts.push(t("Order at the bottom: {order}.", {order: orderText(ramp.h)})); parts.push(speedsText(ramp.h)); }
    return parts.join(" ");
  }
  function drawRampScene(box) {
    const h = ramp.h, rise = h / 100 / RP.len, theta = Math.asin(rise);
    const run_ = RP.len * Math.cos(theta) * RP.ppm, up = RP.len * rise * RP.ppm;
    const pic = svg("svg", {viewBox: "0 0 760 480", class: "zsa-tq-scene", role: "img", "aria-labelledby": "zsa-tq-scene-title"}, box);
    svg("title", {id: "zsa-tq-scene-title"}, pic, rampTitle());
    const defs = backdrop(pic, 760, 480, RP.floor, "zsa-tq-r");
    gradient(defs, "zsa-tq-lane", [[0, "#d8c3a5"], [1, "#a98b62"]]);
    const ball = svg("radialGradient", {id: "zsa-tq-ball", cx: 0.35, cy: 0.35, r: 0.7}, defs);
    [[0, "#ffffff"], [0.35, "#93c5fd"], [1, "#1e3a8a"]].forEach(([o, c]) => svg("stop", {offset: o, "stop-color": c}, ball));
    const can = svg("radialGradient", {id: "zsa-tq-can", cx: 0.4, cy: 0.35, r: 0.75}, defs);
    [[0, "#fed7aa"], [0.5, "#f97316"], [1, "#9a3412"]].forEach(([o, c]) => svg("stop", {offset: o, "stop-color": c}, can));
    const cos = Math.cos(theta), sin = Math.sin(theta), top = [RP.x0, RP.base - up], bottom = [RP.x0 + run_, RP.base];
    const stopX = bottom[0] + RP.flat * RP.ppm;
    // The supports at the top and the height, measured from the bottom of the ramp.
    [3, 2, 1, 0].forEach(lane => svg("rect", {x: top[0] - 12 + lane * RP.dx, y: top[1] + 6 + lane * RP.dy, width: 14, height: RP.floor - top[1] - 6 - lane * RP.dy, fill: lane ? "#4a382a" : "#5b4636", stroke: "#2b1f16"}, pic));
    svg("path", {d: `M${top[0] - 34} ${top[1]}V${RP.base}M${top[0] - 40} ${top[1]}h12M${top[0] - 40} ${RP.base}h12`, stroke: "#fbbf24", "stroke-width": 2}, pic);
    svg("text", {x: top[0] - 44, y: (top[1] + RP.base) / 2 + 5, "text-anchor": "end", class: "zsa-tq-svglabel", fill: "#fbbf24", "aria-hidden": "true"}, pic, "h = " + h + " cm");
    // The lanes, far to near. Each object rolls on its lane's surface.
    const racers = {}, gates = [];
    const at = (lane, s) => {
      const ox = lane * RP.dx, oy = lane * RP.dy;
      if (s <= RP.len) return {x: top[0] + ox + s * cos * RP.ppm, y: top[1] + oy + s * sin * RP.ppm, a: theta};
      return {x: bottom[0] + ox + Math.min(s - RP.len, RP.flat) * RP.ppm, y: bottom[1] + oy, a: 0};
    };
    LANES.forEach((key, i) => {
      const lane = LANES.length - 1 - i;
      const ox = lane * RP.dx, oy = lane * RP.dy;
      const p0 = [top[0] + ox, top[1] + oy], p1 = [bottom[0] + ox, bottom[1] + oy], p2 = [stopX + ox, bottom[1] + oy];
      svg("path", {d: `M${p0[0]} ${p0[1]}L${p1[0]} ${p1[1]}H${p2[0]}V${p2[1] + 10}H${p1[0]}L${p0[0]} ${p0[1] + 10}Z`, fill: "url(#zsa-tq-lane)", stroke: "#3b2a1a", "stroke-width": 1}, pic);
      svg("path", {d: `M${p0[0]} ${p0[1]}L${p1[0]} ${p1[1]}H${p2[0]}`, stroke: "#f5e6cf", "stroke-width": 1.5, fill: "none"}, pic);
      // The soft stop at the end of the flat
      svg("rect", {x: p2[0], y: p2[1] - 22, width: 10, height: 32, rx: 3, fill: "#16a34a", stroke: "#052e16"}, pic);
      // The speed gate at the bottom of the ramp
      const gx = p1[0] + 4;
      svg("path", {d: `M${gx} ${p1[1] - 40}V${p1[1]}`, stroke: "#ff4d4d", "stroke-width": 1.2, "stroke-dasharray": "3 3"}, pic);
      svg("rect", {x: gx - 4, y: p1[1] - 46, width: 8, height: 8, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
      gates.push(svg("circle", {cx: gx, cy: p1[1] - 50, r: 3, fill: "#7f1d1d"}, pic));
      // The object
      const g = svg("g", {"aria-hidden": "true"}, pic), r = key === "hoop" ? 15 : 13;
      if (key === "sphere") {
        svg("circle", {r, fill: "url(#zsa-tq-ball)", stroke: "#1e3a8a"}, g);
        svg("path", {d: `M${-r} 0A${r} ${r * 0.45} 0 0 0 ${r} 0`, stroke: "#1e3a8a", "stroke-width": 2, fill: "none"}, g);
      } else if (key === "cylinder") {
        svg("circle", {r, fill: "#94a3b8", stroke: "#1f2937", "stroke-width": 1.5}, g);
        svg("circle", {r: r - 5, fill: "#cbd5e1"}, g);
        svg("path", {d: `M0 0V${-r + 1}`, stroke: "#1f2937", "stroke-width": 2.5}, g);
        svg("circle", {r: 2, fill: "#1f2937"}, g);
      } else if (key === "hoop") {
        svg("circle", {r: r - 2, fill: "none", stroke: "#f472b6", "stroke-width": 4}, g);
        svg("circle", {cx: 0, cy: -r + 2, r: 3, fill: "#ffffff"}, g);
      } else {
        svg("circle", {r, fill: "url(#zsa-tq-can)", stroke: "#7c2d12", "stroke-width": 1.5}, g);
        svg("text", {x: 0, y: 5, "text-anchor": "middle", class: "zsa-tq-svgsmall", fill: "#ffffff"}, g, "X");
        svg("path", {d: `M0 ${-r + 1}V${-r + 5}`, stroke: "#ffffff", "stroke-width": 2}, g);
      }
      svg("text", {x: p0[0] - r - 12, y: p0[1] - 8, "text-anchor": "end", class: "zsa-tq-svgtiny", fill: "#ede9fe", "aria-hidden": "true"}, pic, t(SHAPE_NAMES[key]));
      const badge = svg("g", {visibility: "hidden", "aria-hidden": "true"}, pic);
      svg("circle", {cx: p2[0] + 26, cy: p2[1] - 8, r: 11, fill: "#fbbf24", stroke: "#78350f"}, badge);
      const bt = svg("text", {x: p2[0] + 26, y: p2[1] - 3, "text-anchor": "middle", class: "zsa-tq-svgtiny", fill: "#1e1b2e"}, badge, "");
      racers[key] = {g, r, lane, roll: model.roll(run, key, h), badge, bt};
    });
    // The readings panel under the floor
    svg("rect", {x: 12, y: RP.floor + 14, width: 736, height: 86, rx: 10, fill: "#0b0a1a", stroke: "#6d5bb0"}, pic);
    label(pic, 26, RP.floor + 34, t("Speed gate at the bottom of the ramp"), {fill: "#a5a3c9"});
    const done = raceDone(), lcds = {};
    RACERS.forEach((key, i) => {
      const x = 26 + i * 180;
      label(pic, x, RP.floor + 60, t(SHAPE_NAMES[key]), {fill: "#ddd6fe"});
      lcds[key] = svg("text", {x: x + 150, y: RP.floor + 88, "text-anchor": "end", class: "zsa-tq-lcdsmall", fill: "#5eead4", "aria-hidden": "true"}, pic, done ? model.fix(racers[key].roll.v, 3) + " m/s" : "--- m/s");
    });
    const ranks = {};
    finishOrder(h).forEach((g, i) => g.forEach(r => { ranks[r.key] = i + 1; }));
    const flatTime = r => RP.flat / r.roll.ideal;
    function placeAll(el) {
      RACERS.forEach(key => {
        const r = racers[key], T = r.roll.time;
        const s = el <= T ? 0.5 * r.roll.accel * el * el : RP.len + Math.min(RP.flat, r.roll.ideal * (el - T));
        const p = at(r.lane, s), nx = Math.sin(p.a), ny = -Math.cos(p.a);
        const cx = p.x + nx * r.r, cy = p.y + ny * r.r;
        const spin = s * RP.ppm / r.r * 180 / Math.PI;
        r.g.setAttribute("transform", `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${spin.toFixed(1)})`);
        const arrived = el >= T;
        if (arrived) { r.badge.setAttribute("visibility", "visible"); r.bt.textContent = String(ranks[key]); lcds[key].textContent = model.fix(r.roll.v, 3) + " m/s"; }
        gates[LANES.length - 1 - r.lane].setAttribute("fill", arrived && el < T + 0.25 ? "#22c55e" : "#7f1d1d");
      });
    }
    const racing = race && !race.done && race.h === h;
    const longest = Math.max(...RACERS.map(k => racers[k].roll.time + flatTime(racers[k])));
    placeAll(done ? longest + 1 : racing ? race.el : 0);
    anim = {node: pic, step(dt) {
      if (!racing || race.done) return false;
      race.el += dt;
      placeAll(race.el);
      if (race.el >= longest + 0.2) { finishRace(); return false; }
      return true;
    }};
    startLoop();
  }
  // After a race the note is the finishing order, worked out when it is drawn so it follows a language switch.
  const RACED = [w("Order at the bottom: {order}."), {}];
  function startRace() {
    race = {h: ramp.h, el: 0, done: false};
    rampNote = [w("And they're off. Watch which one reaches the bottom first."), {}];
    if (reduced()) { finishRace(true); return; }
    drawBench("race"); drawTask("race");
    announce(t("And they're off. Watch which one reaches the bottom first."));
  }
  function finishRace(quiet) {
    if (!race) return;
    race.done = true;
    rampNote = RACED;
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "race" : null)); drawTask(key || (quiet ? "race" : null)); drawTrack();
    announce(t("Order at the bottom: {order}.", {order: orderText(ramp.h)}) + " " + speedsText(ramp.h));
  }
  function rampReadouts(parent) {
    const box = el("div", {class: "zsa-tq-readouts"}, parent);
    el("p", {class: "zsa-tq-readout", id: "zsa-tq-read-height"}, box, t("Ramp height: h = {h} cm = {m} m. The ramp is 1.50 m long.", {h: ramp.h, m: (ramp.h / 100).toFixed(2)}));
    if (raceDone()) {
      el("p", {class: "zsa-tq-readout", id: "zsa-tq-read-order"}, box, t("Order at the bottom: {order}.", {order: orderText(ramp.h)}));
      el("p", {class: "zsa-tq-readout", id: "zsa-tq-read-speeds"}, box, speedsText(ramp.h));
    } else el("p", {class: "zsa-tq-readout", id: "zsa-tq-read-order"}, box, t("Start the race to read the speeds."));
  }
  function setHeight(h, key) {
    ramp.h = h; rampNote = null;
    if (race && !race.done) race = null;
    drawBench(key); drawTask(key);
    announce(t("Ramp height: h = {h} cm = {m} m. The ramp is 1.50 m long.", {h, m: (h / 100).toFixed(2)}));
  }
  function rampControls(parent) {
    const box = el("div", {class: "zsa-tq-controls"}, parent);
    const g = el("div", {class: "zsa-tq-toggle", role: "group", "aria-labelledby": "zsa-tq-hlabel"}, box);
    el("p", {class: "zsa-tq-legend", id: "zsa-tq-hlabel"}, g, t("Ramp height, h (cm)"));
    const busy = !!(race && !race.done);
    model.HEIGHTS.forEach(h => button(String(h), null, {"aria-pressed": ramp.h === h ? "true" : "false", class: "zsa-btn zsa-tq-togglebtn", "data-zsa-key": "h:" + h,
      "aria-label": t("Ramp height {h} cm", {h}), disabled: busy ? true : null}, g, () => setHeight(h, "h:" + h)));
    const row = el("div", {class: "zsa-tq-row"}, box);
    button(busy ? t("Racing") : t("Start the race"), "flag", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "race", disabled: busy ? true : null}, row, startRace);
  }
  function rampTable(parent) {
    const wrap = el("div", {class: "zsa-tq-tablewrap", tabindex: "0", role: "region", "aria-label": t("Ramp trials")}, parent);
    const table = el("table", {class: "zsa-tq-table"}, wrap);
    el("caption", {}, table, t("Ramp trials: speed at the bottom (m/s)"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Height (m)")].concat(RACERS.map(k => t(SHAPE_NAMES[k]))).forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!rolls.length) { const row = el("tr", {}, body); el("td", {colspan: 5}, row, t("No trials yet.")); return; }
    rolls.slice().sort((a, b) => a.h - b.h).forEach(r => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, (r.h / 100).toFixed(2));
      RACERS.forEach(k => el("td", {class: "zsa-tq-num"}, row, model.fix(r.v[k], 3)));
    });
  }
  function recordRamp() {
    if (!raceDone()) rampNote = [w("Start the race first, so the speed gate can read each object."), {}];
    else if (rolls.some(r => r.h === ramp.h)) rampNote = [w("That height is already in the table."), {}];
    else {
      const v = {}; rollsAt(ramp.h).forEach(r => { v[r.key] = r.v; });
      rolls.push({h: ramp.h, v});
      rampNote = [w("Height {h} cm recorded."), {h: ramp.h}];
    }
    drawBench("record-ramp"); drawTask("record-ramp"); drawTrack();
    announce(say(rampNote));
  }
  const rampFit = key => rolls.length >= 2 ? model.fit(rolls.map(r => [r.h / 100, r.v[key] * r.v[key]])) : null;

  // ---- Graphs ----
  // A scatter plot with a best-fit line for each series. Series are told apart by marker shape as well as color.
  const MARKERS = {
    circle: (g, x, y, c) => svg("circle", {cx: x, cy: y, r: 6, fill: c, stroke: "#ffffff", "stroke-width": 2}, g),
    square: (g, x, y, c) => svg("rect", {x: x - 6, y: y - 6, width: 12, height: 12, fill: c, stroke: "#ffffff", "stroke-width": 2}, g),
    triangle: (g, x, y, c) => svg("path", {d: `M${x} ${y - 8}L${x + 7} ${y + 5}H${x - 7}Z`, fill: c, stroke: "#ffffff", "stroke-width": 2}, g),
    diamond: (g, x, y, c) => svg("path", {d: `M${x} ${y - 8}L${x + 8} ${y}L${x} ${y + 8}L${x - 8} ${y}Z`, fill: c, stroke: "#ffffff", "stroke-width": 2}, g)
  };
  // A top for the y axis that splits into four round steps.
  function nice(max) { for (const v of [2, 4, 8, 12, 16, 20, 24, 32, 40, 60, 80]) if (max <= v) return v; return Math.ceil(max / 20) * 20; }
  function plot(parent, o) {
    const box = el("section", {class: "zsa-tq-graph", "aria-labelledby": "zsa-tq-graph-title"}, parent);
    el("h3", {id: "zsa-tq-graph-title"}, box, o.title);
    const W = 540, H = 320, L = 70, Bm = 52, R = 18, TOP = 16;
    const X = x => L + x / o.xmax * (W - L - R), Y = y => H - Bm - y / o.ymax * (H - Bm - TOP);
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-tq-plot", role: "img", "aria-labelledby": "zsa-tq-plot-title"}, box);
    svg("title", {id: "zsa-tq-plot-title"}, pic, o.desc);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    for (let k = 0; k <= 4; k++) {
      const y = o.ymax * k / 4, x = o.xmax * k / 4;
      svg("path", {d: `M${L} ${Y(y)}H${W - R}`, stroke: "#ede9fe"}, pic);
      svg("text", {x: L - 8, y: Y(y) + 5, "text-anchor": "end", class: "zsa-tq-axis", "aria-hidden": "true"}, pic, o.yfmt(y));
      svg("path", {d: `M${X(x)} ${TOP}V${H - Bm}`, stroke: "#ede9fe"}, pic);
      svg("text", {x: X(x), y: H - Bm + 20, "text-anchor": "middle", class: "zsa-tq-axis", "aria-hidden": "true"}, pic, o.xfmt(x));
    }
    svg("path", {d: `M${L} ${TOP}V${H - Bm}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    svg("text", {x: (L + W - R) / 2, y: H - 10, "text-anchor": "middle", class: "zsa-tq-axislabel", "aria-hidden": "true"}, pic, o.xlabel);
    svg("text", {x: 16, y: (TOP + H - Bm) / 2, "text-anchor": "middle", class: "zsa-tq-axislabel", transform: `rotate(-90 16 ${(TOP + H - Bm) / 2})`, "aria-hidden": "true"}, pic, o.ylabel);
    o.series.forEach(s => {
      if (s.fit) {
        const x1 = o.xmax * 0.97, y1 = s.fit.slope * x1 + s.fit.intercept;
        const xe = y1 > o.ymax ? (o.ymax - s.fit.intercept) / s.fit.slope : x1;
        svg("path", {d: `M${X(0)} ${Y(Math.max(0, s.fit.intercept))}L${X(xe)} ${Y(s.fit.slope * xe + s.fit.intercept)}`, stroke: s.color, "stroke-width": 2, "stroke-dasharray": "7 5", opacity: 0.85}, pic);
      }
      s.points.forEach(([x, y]) => MARKERS[s.marker](pic, X(x), Y(y), s.color));
    });
    if (o.series.some(s => s.points.length)) {
      const legend = el("ul", {class: "zsa-tq-legendlist"}, box);
      o.series.filter(s => s.points.length).forEach(s => {
        const li = el("li", {}, legend);
        const k = svg("svg", {viewBox: "0 0 20 20", width: 20, height: 20, "aria-hidden": "true"}, li);
        MARKERS[s.marker](k, 10, 10, s.color);
        el("span", {}, li, s.name + (s.fit ? " · " + t("slope {s}", {s: model.fix(s.fit.slope, 3)}) : ""));
      });
    }
    el("p", {class: "zsa-tq-small", id: "zsa-tq-plot-note"}, box, o.desc);
  }
  const R_STYLE = {5: ["circle", "#0f766e"], 10: ["square", "#b45309"], 15: ["triangle", "#6d28d9"], 20: ["diamond", "#be123c"]};
  function spinGraph(parent) {
    const show = stepsDone();
    const pts = show ? spins : [];
    const ymax = nice(Math.max(4, ...pts.map(s => s.alpha)) * 1.05);
    const series = model.RADII.map(R => ({name: t("R = {R} cm", {R}), marker: R_STYLE[R][0], color: R_STYLE[R][1],
      points: pts.filter(s => s.R === R).map(s => [s.tau, s.alpha]), fit: show ? spinFit(R) : null}));
    const f = show ? spinFit(model.PRESET.R) : null;
    const desc = !spins.length ? t("No points yet. Record trials on the rotor to plot them.")
      : !show ? t("The points appear when steps 1 to 3 of part 2 are right.")
        : t("{n} points of α against τ. At each radius the points lie on a straight line through the origin.", {n: spins.length}) +
          (f ? " " + t("At R = 15 cm the best-fit line has slope {s}.", {s: model.fix(f.slope, 3) + " 1/(kg·m²)"}) : "");
    plot(parent, {title: t("Graph: α against τ"), xmax: 0.032, ymax, xfmt: x => x.toFixed(3), yfmt: y => String(Math.round(y * 100) / 100),
      xlabel: t("Torque from the string, τ (N·m)"), ylabel: t("Angular acceleration, α (rad/s²)"), series, desc});
  }
  const SHAPE_STYLE = {sphere: ["circle", "#1d4ed8"], cylinder: ["square", "#475569"], hoop: ["triangle", "#be185d"], x: ["diamond", "#c2410c"]};
  function rampGraph(parent) {
    const series = RACERS.map(k => ({name: t(SHAPE_NAMES[k]), marker: SHAPE_STYLE[k][0], color: SHAPE_STYLE[k][1],
      points: rolls.map(r => [r.h / 100, r.v[k] * r.v[k]]), fit: rampFit(k)}));
    const fx_ = rampFit("x");
    const desc = !rolls.length ? t("No points yet. Record heights on the ramp to plot them.")
      : t("{n} heights. For each object, v² against h is a straight line through the origin. The solid sphere's line is steepest and the hoop's is the least steep.", {n: rolls.length}) +
        (fx_ ? " " + t("Object X's best-fit line has slope {s}.", {s: model.fix(fx_.slope, 3) + " m/s²"}) : "");
    plot(parent, {title: t("Graph: v² against h"), xmax: 0.64, ymax: 9.6, xfmt: x => x.toFixed(2), yfmt: y => y.toFixed(1),
      xlabel: t("Ramp height, h (m)"), ylabel: t("v² (m²/s²)"), series, desc});
  }

  // ---- The bench ----
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    anim = null;
    el("h2", {class: "zsa-tq-benchtitle"}, bench, part === 4 ? t("Your results") : part === 3 ? t("Ramp bench") : part === 2 ? t("Spin bench") : t("Balance bench"));
    if (part === 1) {
      const box = el("div", {class: "zsa-tq-scenebox"}, bench);
      drawBalanceScene(el("div", {id: "zsa-tq-scenebox"}, box));
      balanceReadouts(el("div", {id: "zsa-tq-reads"}, box));
      balanceControls(box);
      balanceTable(bench);
    } else if (part === 2) {
      const box = el("div", {class: "zsa-tq-scenebox"}, bench);
      drawSpinScene(el("div", {id: "zsa-tq-scenebox"}, box));
      spinReadouts(el("div", {id: "zsa-tq-reads"}, box));
      spinControls(box);
      spinTable(bench);
      spinGraph(bench);
    } else if (part === 3) {
      const box = el("div", {class: "zsa-tq-scenebox"}, bench);
      drawRampScene(el("div", {id: "zsa-tq-scenebox"}, box));
      rampReadouts(el("div", {id: "zsa-tq-reads"}, box));
      rampControls(box);
      rampTable(bench);
      rampGraph(bench);
    } else {
      balanceTable(bench);
      spinTable(bench);
      rampTable(bench);
      rampGraph(bench);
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
    el("p", {class: "zsa-tq-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-tq-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepBalance(task);
    else if (part === 2) stepSpin(task);
    else if (part === 3) stepRoll(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-tq-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-tq-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-tq-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, text]) => {
      const lab = el("label", {class: "zsa-tq-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-tq-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, text);
    });
    const row = el("div", {class: "zsa-tq-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-tq-fb-" + o.id);
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  // A check whose choices are worked-out values: src has the right value and the mistakes under the same keys as notes.
  const valued = (parent, id, legend, src, keys, notes, values, salt, after) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, src[k]]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values]})});
  // A check whose choices are sentences: labels[k] is English, translated here.
  const simple = (parent, id, legend, keys, labels, notes, salt, after, values) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, t(labels[k])]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values || {}]})});
  function known(parent, items) { const ul = el("ul", {class: "zsa-tq-known"}, parent); items.forEach(x => el("li", {}, ul, x)); }

  // ---- Part 1: balance ----
  const MASSX_NOTES = {
    right: w("Right. Level means the torques balance: (100 g)({d} cm) = X(30 cm), so X = {value}."),
    flip: w("Each mass goes with its own distance from the pivot: (100 g)({d} cm) = X(30 cm). The mass nearer the pivot is the heavier one."),
    marks: w("Lever arms are measured from the pivot, not from the 0 end of the stick. Mass X is 30 cm from the pivot, and the 100 g mass is {d} cm from it."),
    same: w("A level stick means equal torques, not equal masses. The 100 g mass is not as far from the pivot as Mass X is.")
  };
  const TX_NOTES = {
    right: w("Right. τ = mgd = ({kg})(9.8 m/s²)(0.300 m) = {value}. The 100 g mass makes the same torque the other way."),
    cm: w("Change the lever arm to meters first: 30 cm = 0.300 m."),
    nog: w("Torque comes from a force. The force is the weight, mg: multiply by g = 9.8 m/s² too."),
    mark: w("The lever arm is the distance from the pivot, 50 − 20 = 30 cm, not the 20 cm mark.")
  };
  const WHY_NOTES = {
    right: w("Right. The stick's weight acts at its center, the 50 cm mark, right over the pivot. Its lever arm is zero, so its torque is zero."),
    light: w("The stick is not light next to these masses. Its torque is zero for another reason: look at where its weight acts."),
    cancel: w("Torque depends on where a force acts. The whole weight of the stick acts at one point, its center of mass."),
    only: w("Any force with a lever arm makes a torque, the stick's own weight too. Setup B shows it.")
  };
  const STICK_NOTES = {
    right: w("Right. The stick's weight acts at its center, 20 cm from the pivot: (200 g)({d} cm) = M(20 cm), so M = {value}."),
    end: w("The weight acts at the 50 cm mark, and the lever arm is measured from the pivot at 30 cm: 50 − 30 = 20 cm."),
    pivot: w("The lever arm of the stick's weight is the distance from the pivot to the center, 50 − 30 = 20 cm, not 30 cm."),
    flip: w("Each force goes with its own distance from the pivot: (200 g)({d} cm) = M(20 cm).")
  };
  function stepBalance(task) {
    el("p", {}, task, t("A meter stick rests on a pivot. Slide a mass along the stick until the stick is level: then the torques on the two sides balance, m₁d₁ = m₂d₂, with each distance measured from the pivot."));
    el("p", {class: "zsa-tq-small"}, task, t("Setup A: find Mass X. Setup B: move the pivot to the 30 cm mark and find the mass of the stick itself."));
    el("p", {class: "zsa-tq-small"}, task, t("The bubble level on top of the stick shows when it is level: the bubble sits in the middle."));
    const rec = el("div", {class: "zsa-tq-row"}, task);
    button(t("Record balance"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record"}, rec, recordBalance);
    el("p", {class: "zsa-tq-note", id: "zsa-tq-note"}, task, say(balNote));
    if (balances.A === null) { el("p", {class: "zsa-tq-note"}, task, t("Balance setup A and record it to open the questions.")); return; }
    const pa = balances.A, X = model.massX(pa), d = pa - model.PIVOT_A;
    known(task, [t("Pivot at 50 cm"), t("Mass X at 20 cm"), t("100 g at {p} cm", {p: pa})]);
    valued(task, "massx", t("The stick was level with the 100 g mass at the {p} cm mark. What is Mass X?", {p: pa}),
      X, ["right", "flip", "marks", "same"], MASSX_NOTES, {d, value: X.right}, 11, "check-tx");
    if (ok(checks.massx)) {
      const TX = model.torqueX(Math.round(X.value));
      valued(task, "tx", t("How big is the torque of Mass X about the pivot? Use g = 9.8 m/s²."),
        TX, ["right", "cm", "nog", "mark"], TX_NOTES, {kg: kg(Math.round(X.value)), value: TX.right}, 12, "check-why");
    } else el("p", {class: "zsa-tq-note"}, task, t("The next question opens when Mass X is right."));
    simple(task, "why", t("In setup A, why can you leave out the weight of the stick itself?"),
      ["right", "light", "cancel", "only"], {right: w("It acts at the pivot, so its lever arm is zero."), light: w("The stick is too light to matter."),
        cancel: w("Its weight pulls down on both sides, so it cancels."), only: w("Only hanging masses make torques.")}, WHY_NOTES, 13, "setup:B");
    // Setup B
    const bbox = el("section", {class: "zsa-tq-xcard", "aria-labelledby": "zsa-tq-b-title"}, task);
    el("h3", {id: "zsa-tq-b-title"}, bbox, t("Find the mass of the meter stick"));
    el("p", {}, bbox, t("Move the pivot to the 30 cm mark. Now the stick's own weight, at its center, makes a torque. Balance it with the 200 g mass on the short side."));
    if (bal.setup !== "B") button(t("Choose setup B"), null, {"data-zsa-key": "preset:b", class: "zsa-btn zsa-tq-preset"}, el("div", {class: "zsa-tq-row"}, bbox), () => setSetup("B", "setup:B"));
    if (balances.B === null) { el("p", {class: "zsa-tq-note"}, bbox, t("Balance setup B and record it to open this question.")); return; }
    const pb = balances.B, M = model.stickMass(pb);
    known(bbox, [t("Pivot at 30 cm"), t("Center of the stick at 50 cm"), t("200 g at {p} cm", {p: pb})]);
    valued(bbox, "stick", t("The stick was level with the 200 g mass at the {p} cm mark. What is the mass of the meter stick?", {p: pb}),
      M, ["right", "end", "pivot", "flip"], STICK_NOTES, {d: model.PIVOT_B - pb, value: M.right}, 14, "next");
    if (partDone(1)) nextPart(task, 2, t("Balanced torques keep a stick from turning. Next, find out what an unbalanced torque does: it gives angular acceleration."));
  }

  // ---- Part 2: spin ----
  const A_NOTES = {
    right: w("Right. From rest, h = ½at², so a = 2h ÷ t² = 2(0.500 m) ÷ ({t} s)² = {value}."),
    half: w("From rest, h = ½at². Solve for a: a = 2h ÷ t², not h ÷ t²."),
    nosq: w("Square the time: a = 2h ÷ t²."),
    flip: w("That is t² ÷ 2h, upside down. Acceleration is 2h ÷ t².")
  };
  const ALPHA_NOTES = {
    right: w("Right. The string unwinds from the spool's edge, so a = αr and α = a ÷ r = {a} ÷ 0.030 m = {value}."),
    times: w("a = αr, so α = a ÷ r. Divide by the radius, do not multiply."),
    diam: w("Use the spool's radius, 0.030 m, not its diameter."),
    same: w("a is in m/s² and α is in rad/s². Divide a by the spool's radius, 0.030 m.")
  };
  const TAU_NOTES = {
    right: w("Right. The falling mass speeds up, so the string pulls less than its weight: T = m(g − a), and τ = Tr = (0.060 kg)(9.8 − {a})(0.030 m) = {value}."),
    nor: w("That is the tension, a force in newtons. Torque is the force times the lever arm: multiply by r = 0.030 m."),
    diam: w("The string pulls at the edge of the spool, 0.030 m from the axle: use the radius, not the diameter."),
    grams: w("Change the mass to kilograms first: 60 g = 0.060 kg.")
  };
  const I_NOTES = {
    right: w("Right. Newton's second law in rotational form: α = τ ÷ I. The slope of α against τ is 1 ÷ I, so I = 1 ÷ {slope} = {value}."),
    slope: w("That is the slope itself. The slope of α against τ is 1 ÷ I, so I is 1 ÷ slope."),
    masses: w("That is only the two sliding masses, 2MR². The arm, the axle and the spool add rotational inertia too, and the graph measures all of it."),
    spool: w("That is mr² for the hanging mass. The graph measures the rotor's own rotational inertia.")
  };
  const PREDICT_NOTES = {
    longer: w("Right. Mass farther from the axle means more rotational inertia, so the same torque gives less angular acceleration, and the fall takes longer. Try it: 60 g at 20 cm."),
    shorter: w("The same masses farther out are harder to spin, not easier: I goes with R². Try 60 g at 20 cm."),
    same: w("The sliding masses do not change, but their distance does, and I depends on R². Try 60 g at 20 cm."),
    double: w("R grows by 4/3, but I = I₀ + 2MR² does not, and the fall time follows √I, not R. Try 60 g at 20 cm.")
  };
  function stepSpin(task) {
    el("p", {}, task, t("A hanging mass falls and pulls a string wound on the rotor's spool. The string's torque gives the rotor an angular acceleration. Release the mass and time its fall of 0.500 m."));
    el("p", {class: "zsa-tq-small"}, task, t("Record the 60 g, 15 cm trial for steps 1 to 3. Then record at least three hanging masses at R = 15 cm for the graph."));
    const row = el("div", {class: "zsa-tq-row"}, task);
    button(t("Set 60 g and 15 cm"), null, {"data-zsa-key": "preset:s", class: "zsa-btn zsa-tq-preset"}, row, () => setRotor(model.PRESET.m, model.PRESET.R, "preset:s"));
    const rec = el("div", {class: "zsa-tq-row"}, task);
    button(t("Release the mass"), "drop", {class: "zsa-btn", "data-zsa-key": "release-task", disabled: fall && !fall.done ? true : null}, rec, release);
    button(t("Record this trial"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-spin"}, rec, recordSpin);
    el("p", {class: "zsa-tq-note", id: "zsa-tq-note"}, task, say(spinNote));
    el("p", {class: "zsa-tq-small"}, task, t("Trials recorded: {n}.", {n: spins.length}));
    const s0 = model.spin(run, model.PRESET.m, model.PRESET.R), st = model.steps(s0);
    if (!spins.some(s => s.m === s0.m && s0.R === s.R)) { el("p", {class: "zsa-tq-note"}, task, t("Record the 60 g, 15 cm trial to open steps 1 to 3.")); return; }
    known(task, ["m = 60 g", "h = 0.500 m", "t = " + fx(s0.t) + " s", "r = 0.030 m", "g = 9.8 m/s²"]);
    valued(task, "a", t("Step 1. The mass fell 0.500 m from rest in {t} s. What is its acceleration, a?", {t: fx(s0.t)}),
      st.a, ["right", "half", "nosq", "flip"], A_NOTES, {t: fx(s0.t), value: st.a.right}, 21, "check-alpha");
    if (!ok(checks.a)) { el("p", {class: "zsa-tq-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "alpha", t("Step 2. The string unwinds from the spool, r = 0.030 m. What is the rotor's angular acceleration, α?"),
      st.alpha, ["right", "times", "diam", "same"], ALPHA_NOTES, {a: fx(s0.a) + " m/s²", value: st.alpha.right}, 22, "check-tau");
    if (!ok(checks.alpha)) { el("p", {class: "zsa-tq-note"}, task, t("Step 3 opens when step 2 is right.")); return; }
    valued(task, "tau", t("Step 3. The string's tension is T = m(g − a). What torque does the string put on the spool, τ = Tr?"),
      st.tau, ["right", "nor", "diam", "grams"], TAU_NOTES, {a: fx(s0.a), value: st.tau.right}, 23, "check-predict");
    if (!ok(checks.tau)) return;
    simple(task, "predict", t("Predict: slide both masses out from 15 cm to 20 cm and release the same 60 g. The fall takes:"),
      ["longer", "shorter", "same", "double"], {longer: w("longer"), shorter: w("less time"), same: w("the same time"), double: w("exactly 4/3 as long, because 20 ÷ 15 = 4/3")}, PREDICT_NOTES, 24, "check-inertia");
    const pts = atPreset();
    const gbox = el("section", {class: "zsa-tq-xcard", "aria-labelledby": "zsa-tq-i-title"}, task);
    el("h3", {id: "zsa-tq-i-title"}, gbox, t("Find the rotor's rotational inertia"));
    el("p", {}, gbox, t("τ = Iα, so a graph of α against τ is a straight line with slope 1 ÷ I. Keep R = 15 cm and record at least three different hanging masses."));
    el("p", {class: "zsa-tq-small"}, gbox, t("Hanging masses recorded at R = 15 cm: {n}.", {n: pts.length}));
    if (pts.length < 3) return;
    const f = spinFit(model.PRESET.R), SI = model.slopeInertia(f.slope, model.PRESET.R, model.PRESET.m), slope = model.fix(f.slope, 3);
    valued(gbox, "inertia", t("Your best-fit line of α against τ at R = 15 cm has slope {s}. What is the rotor's rotational inertia?", {s: slope + " 1/(kg·m²)"}),
      SI, ["right", "slope", "masses", "spool"], I_NOTES, {slope: slope + " 1/(kg·m²)", value: SI.right}, 25, "next");
    if (partDone(2)) nextPart(task, 3, t("A net torque gives angular acceleration, τ = Iα, and mass farther out means more rotational inertia. Next, let rolling objects race."));
  }

  // ---- Part 3: roll ----
  const ORDER_NOTES = {
    right: w("Right. Each started with the same energy per kilogram, gh. The sphere puts the smallest share into spinning, so it moves forward fastest. The hoop puts the largest share into spinning."),
    reverse: w("Watch the race again: the hoop came last, not first."),
    same: w("Objects sliding without friction would tie. Rolling objects also spin, and each shape puts a different share of its energy into spinning."),
    cyl: w("Look at the speed gate: the solid sphere is faster than the solid cylinder.")
  };
  const MASS_NOTES = {
    same: w("Right. v² = 2gh ÷ (1 + β): the mass and the radius cancel out. Only the shape, through β = I ÷ mR², matters."),
    faster: w("More mass means more weight, but also more mass to speed up and to spin. The two cancel."),
    slower: w("A bigger radius means more rotational inertia, but also a slower spin for the same speed, ω = v ÷ R. The two cancel."),
    double: w("The speed does not depend on the mass at all. Check: v² = 2gh ÷ (1 + β).")
  };
  const SHARE_NOTES = {
    half: w("Right. For a hoop, I = mR², so ½Iω² = ½mR²(v ÷ R)² = ½mv². Its two kinetic energies are equal: half each."),
    none: w("Rolling without slipping means the object spins as it moves. Spinning has kinetic energy too, ½Iω²."),
    all: w("The hoop also moves forward, so part of its energy is ½mv²."),
    third: w("That is the solid cylinder's share, β ÷ (1 + β) = 0.5 ÷ 1.5. For a hoop, β = 1.")
  };
  function stepRoll(task) {
    el("p", {}, task, t("Four objects roll without slipping from the same height. A speed gate at the bottom of the ramp reads each one's speed. Object X is a sealed can: you cannot see what is inside."));
    el("p", {class: "zsa-tq-small"}, task, t("Race them, then record the speeds at four or more heights and compare the graphs."));
    const rec = el("div", {class: "zsa-tq-row"}, task);
    button(t("Start the race"), "flag", {class: "zsa-btn", "data-zsa-key": "race-task", disabled: race && !race.done ? true : null}, rec, startRace);
    button(t("Record this height"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-ramp"}, rec, recordRamp);
    el("p", {class: "zsa-tq-note", id: "zsa-tq-rampnote"}, task, rampNote === RACED ? t("Order at the bottom: {order}.", {order: orderText(ramp.h)}) : say(rampNote));
    el("p", {class: "zsa-tq-small"}, task, t("Heights recorded: {n}.", {n: rolls.length}));
    if (!race || !race.done) { el("p", {class: "zsa-tq-note"}, task, t("Start a race to open the questions.")); return; }
    simple(task, "order", t("In what order did the solid sphere, the solid cylinder and the hoop reach the bottom?"),
      ["right", "reverse", "same", "cyl"], {right: w("Solid sphere, then solid cylinder, then hoop"), reverse: w("Hoop, then solid cylinder, then solid sphere"),
        same: w("All three at the same time"), cyl: w("Solid cylinder, then solid sphere, then hoop")}, ORDER_NOTES, 31, "check-mass");
    simple(task, "mass", t("A solid sphere with twice the mass and twice the radius rolls from the same height. Its speed at the bottom is:"),
      ["same", "faster", "slower", "double"], {same: w("the same"), faster: w("greater, because it is heavier"), slower: w("smaller, because it is bigger"), double: w("twice as big")}, MASS_NOTES, 32, "check-share");
    simple(task, "share", t("At the bottom, what fraction of the hoop's kinetic energy is the energy of its spin?"),
      ["half", "none", "all", "third"], {half: w("One half"), none: w("None: it rolls, so it does not slip"), all: w("All of it"), third: w("One third")}, SHARE_NOTES, 33, "check-objx");
    const xbox = el("section", {class: "zsa-tq-xcard", "aria-labelledby": "zsa-tq-x-title"}, task);
    el("h3", {id: "zsa-tq-x-title"}, xbox, t("What is inside Object X?"));
    el("p", {}, xbox, t("Energy gives v² = 2gh ÷ (1 + β), where I = βmR². So the slope of v² against h is 2g ÷ (1 + β), and β = 2g ÷ slope − 1."));
    if (rolls.length < 4) { el("p", {class: "zsa-tq-note"}, xbox, t("Record at least four heights to open this question.")); return; }
    const f = rampFit("x"), slope = model.fix(f.slope, 3), beta = model.betaFrom(f.slope);
    choiceSet(xbox, {id: "objx", answer: checks.objx, after: "next",
      legend: t("Object X's best-fit line of v² against h has slope {s}. What is Object X?", {s: slope + " m/s²"}),
      choices: model.SHAPE_KEYS.map(k => [k, t(SHAPE_CHOICES[k])]),
      judge: v => v === run.objx
        ? {ok: true, note: [w("Right. β = 2g ÷ slope − 1 = 2(9.8) ÷ {slope} − 1 = {beta}, closest to {frac}: {name}."), {slope, beta: beta.toFixed(2), frac: BETA_TEXT[v], name: t(SHAPE_CHOICES[v])}]}
        : {ok: false, note: [w("{name}: β = {frac}, so the slope would be 2g ÷ (1 + β) = {would}. Object X's slope is {slope}."),
          {name: t(SHAPE_CHOICES[v]), frac: BETA_TEXT[v], would: model.fix(2 * model.G / (1 + model.SHAPES[v]), 3) + " m/s²", slope: slope + " m/s²"}]}});
    if (partDone(3)) nextPart(task, 4, t("Rolling objects share their energy between moving forward and spinning. Now explain why the hoop comes last."));
  }

  // ---- Part 4: claim, evidence and reasoning ----
  function spec() {
    const at = k => model.fix(model.roll(run, k, 30).v, 3) + " m/s";
    const hoop = model.roll(run, "hoop", 30);
    return {
      claim: {text: w("From the same height, the hoop reaches the bottom {result}."), fixed: {},
        blanks: {result: [["last", w("last, and moving slowest")], ["first", w("first, and moving fastest")], ["tie", w("at the same time as the solid sphere")]]}},
      evidence: {text: w("At h = 30 cm the speed gate read {vs} for the solid sphere but {vh} for the hoop, and the hoop's line of v² against h has {slope} slope of the three."),
        fixed: {vs: at("sphere")},
        blanks: {vh: [["right", at("hoop")], ["same", at("sphere")], ["fast", model.fix(hoop.v * 1.25, 3) + " m/s"]],
          slope: [["least", w("the least steep")], ["most", w("the steepest")], ["equal", w("the same")]]}},
      reasoning: {text: w("Each object starts with energy mgh. As it rolls, that energy becomes {split}. A hoop's mass is all at its rim, so for its mass and radius it has {inertia}. So it puts more of its energy into {spin}, and less is left for moving forward."),
        fixed: {},
        blanks: {split: [["both", w("kinetic energy of moving forward and of spinning")], ["heat", w("thermal energy from friction")], ["forward", w("only kinetic energy of moving forward")]],
          inertia: [["largest", w("the largest rotational inertia")], ["smallest", w("the smallest rotational inertia")], ["none", w("no rotational inertia")]],
          spin: [["spin", w("spinning")], ["heat", w("heating the ramp")], ["height", w("gravitational potential energy")]]},
        right: {split: "both", inertia: "largest", spin: "spin"}}
    };
  }
  const BLANK_NAMES = {result: w("Word bank: when the hoop arrives"), vh: w("Word bank: the hoop's speed"), slope: w("Word bank: the hoop's line"),
    split: w("Word bank: what the energy becomes"), inertia: w("Word bank: the hoop's rotational inertia"), spin: w("Word bank: where more energy goes")};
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
  const REASON_NOTES = {split: w("Rolling without slipping, friction does no work, so no energy turns into heat. The energy becomes ½mv² + ½Iω²."),
    inertia: w("I = βmR², and a hoop's β is 1, the largest: all of its mass is as far from the axis as it can be."),
    spin: w("½Iω² = ½βmv². The larger β is, the more of the energy goes into spinning.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["result"])) res.claim = {ok: false, text: w("Choose when the hoop arrives.")};
    else res.claim = p.result === "last" ? {ok: true} : {ok: false, text: w("Look at the race in part 3: which one came last?")};
    if (missing(["vh", "slope"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else if (p.vh !== "right") res.evidence = {ok: false, text: w("Use the hoop's speed gate reading at h = 30 cm.")};
    else res.evidence = p.slope === "least" ? {ok: true} : {ok: false, text: w("Look at the graph of v² against h in part 3: which line is least steep?")};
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
    const box = el("section", {class: "zsa-tq-builder", "aria-labelledby": "zsa-tq-cer-title"}, parent);
    el("h3", {id: "zsa-tq-cer-title"}, box, t("Why does the hoop reach the bottom last?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-tq-cer"}, box);
      const h = el("p", {class: "zsa-tq-cer-head"}, sec);
      el("span", {class: "zsa-tq-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-tq-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-tq-cer-mark zsa-tq-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-tq-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, isNumber(text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-tq", legend: t(BLANK_NAMES[name]), name: "zsa-tq-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-tq-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-tq-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench."));
    builder(task);
    if (!partDone(4)) return;
    const box = el("div", {class: "zsa-tq-done"}, task);
    el("p", {}, box, t("Torque is to turning what force is to moving. Balanced torques keep a stick level, a net torque gives angular acceleration, τ = Iα, and a rolling object shares its energy between moving forward and spinning."));
    el("p", {class: "zsa-tq-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-tq", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-tq-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Torque and Rotation Lab")], [t("Run number (seed)"), String(seed)]];
    rows.push([t("Setup A: 100 g balances Mass X at"), balances.A !== null ? balances.A + " cm" : kit.BLANK]);
    rows.push([t("Mass X"), ok(checks.massx) ? model.massX(balances.A).right : kit.BLANK]);
    rows.push([t("Setup B: 200 g balances the stick at"), balances.B !== null ? balances.B + " cm" : kit.BLANK]);
    rows.push([t("Mass of the meter stick"), ok(checks.stick) ? model.stickMass(balances.B).right : kit.BLANK]);
    const show = stepsDone();
    spins.forEach((s, i) => rows.push([t("Spin trial {n}", {n: i + 1}), "m = " + s.m + " g, R = " + s.R + " cm, t = " + fx(s.t) + " s" +
      (show ? ", a = " + fx(s.a) + " m/s², α = " + fx(s.alpha) + " rad/s², τ = " + fx(s.tau) + " N·m" : "")]));
    const f = spinFit(model.PRESET.R);
    rows.push([t("Rotational inertia from the slope (R = 15 cm)"), ok(checks.inertia) && f ? model.slopeInertia(f.slope, 15, 60).right : kit.BLANK]);
    rolls.slice().sort((a, b) => a.h - b.h).forEach(r => rows.push([t("Ramp height {h} cm", {h: r.h}),
      RACERS.map(k => t(SHAPE_NAMES[k]) + " " + model.fix(r.v[k], 3) + " m/s").join("; ")]));
    const fx_ = rampFit("x");
    rows.push([t("Object X: slope of v² against h"), fx_ ? model.fix(fx_.slope, 3) + " m/s²" : kit.BLANK]);
    rows.push([t("Object X is"), ok(checks.objx) ? t(SHAPE_CHOICES[run.objx]) : kit.BLANK]);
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
    kit.relink(root, i18n, ["zsa-tq-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-tq:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing, opens the question's part and sets
  // the balance, the rotor or the ramp to the question's settings. Trials and answers already made in that run are
  // kept. No mass is released, no race is run, nothing is recorded and no answer is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    if (s.setup) bal.setup = s.setup;
    if (s.m) rot.m = s.m === "cm" ? run.cm : s.m;
    if (s.R) rot.R = s.R === "cr" ? run.cr : s.R;
    if (s.h) ramp.h = s.h === "ch" ? run.ch : s.h;
    if (fall && !fall.done) fall = null;
    if (race && !race.done) race = null;
    rotor.omega = 0; balNote = null; spinNote = null; rampNote = null;
    render();
  }
  root.addEventListener("zsa-tq:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
