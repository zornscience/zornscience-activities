(function () {
  "use strict";
  // Angular Momentum Lab: the page. Two benches, each an animated scene:
  //   The wheel bench: Wheel X turns on an axle, face on. A string wound on its spool runs to a force sensor; each
  //   pull draws its force-time graph as it happens, and a tachometer reads how fast the wheel turns afterward.
  //   The turntable bench: a turntable seen from a little above. In part 2 two masses slide on a rail across it and
  //   strings down its hollow axle pull them in; in part 3 the rail is off and a ring is dropped onto it.
  // Four parts:
  //   Part 1, Wheel: the area under the force-time graph, the angular impulse r·area, Wheel X's I from one pull, a
  //   prediction (half the force for twice as long), then I from the slope of ω against angular impulse.
  //   Part 2, Pull in: I before and after, the new ω from Iω staying the same, the kinetic energy after and why it rose.
  //   Part 3, Drop a ring: L before, the shared ω, the kinetic energy lost, then Ring X's I from the tachometer.
  //   Part 4, Explain it: a claim, evidence and reasoning builder (word banks) on what pulling the masses in conserves.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same Wheel X and Ring X. The animation only
  // shows what the numbers say: every reading is also in the readouts and the tables, and with reduced motion each
  // scene is drawn still at its result.
  const root = document.querySelector('[data-zsa-activity="angular-momentum-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-am:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-am:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-am-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/6-4-conservation-of-angular-momentum/";
  const ACTIVITY = "https://activities.zornscience.org/angular-momentum-lab/";
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  // Pulls play three times slower than real time, so the force graph can be watched as it is drawn.
  const SLOW = 3;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-am-runbar", "zsa-am-track", "zsa-am-bench", "zsa-am-task", "zsa-am-live", "zsa-am-check"]);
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
    pull: "M4 12h12M12 7l5 5-5 5M20 5v14",
    spin: "M12 4a8 8 0 1 1-7.4 5M4 4v5h5",
    drop: "M12 4v12M7 11l5 5 5-5M5 20h14",
    inward: "M3 12h6M6 9l3 3-3 3M21 12h-6M18 9l-3 3 3 3"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-am-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch.
  const say = note => note ? t(note[0], note[1] || {}) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-am-feedback zsa-am-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-am-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }
  const fx = (x, n) => model.fix(x, n || 3);

  // ---- Names ----
  const PULL_NAMES = {gentle: w("Gentle pull"), medium: w("Medium pull"), hard: w("Hard pull"), long: w("Long gentle pull")};
  const pullText = k => t("{name}: {F} N held for {hold} s", {name: t(PULL_NAMES[k]), F: fx(model.PULLS[k].F, 2), hold: fx(model.PULLS[k].hold, 2)});
  const RING_NAMES = {A: w("Ring A"), B: w("Ring B"), X: w("Ring X")};
  const ringText = k => k === "X" ? t("Ring X (unknown)") : t("{name}, I = {I}", {name: t(RING_NAMES[k]), I: model.kgm2(model.RINGS[k])});

  // ---- State ----
  // part: the open part. wheel: the chosen pull; tug: the pull now playing or last played; pulls: part 1's recorded
  // pulls. tt: the turntable's settings (the spin-up speed, where the masses start and where they go) and spin: the
  // pull-in now playing or last played; trials: part 2's recorded pull-ins. ring: the chosen ring and its drop speed;
  // fall: the drop now playing or last played; drops: part 3's recorded drops. turn keeps each scene's angle between
  // redraws, so the motion does not jump.
  let seed, run, part = 1, confirmNew = false;
  const wheel = {pull: "medium"}, tt = {w0: 3, from: 25, to: 5}, ring = {key: "A", w0: 6};
  const turn = {wheel: 0, table: 0, ring: 0};
  let tug, pulls, wheelNote, spin, trials, tableNote, fall, drops, dropNote, checks, cer;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    pulls = []; trials = []; drops = [];
    checks = {area: blankAnswer(), J: blankAnswer(), inertia: blankAnswer(), predict: blankAnswer(), slope: blankAnswer(),
      ii: blankAnswer(), wf: blankAnswer(), kin: blankAnswer(), work: blankAnswer(),
      L: blankAnswer(), wa: blankAnswer(), lost: blankAnswer(), ringx: blankAnswer()};
    cer = {picks: {}, result: null};
    tug = null; wheelNote = null; spin = null; tableNote = null; fall = null; dropNote = null;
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
  const PART_CHECKS = {1: ["area", "J", "inertia", "predict", "slope"], 2: ["ii", "wf", "kin", "work"], 3: ["L", "wa", "lost", "ringx"]};
  const partDone = n => n === 4 ? !!(cer.result && cer.result.all) : PART_CHECKS[n].every(k => ok(checks[k]));

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-am-barinfo"}, bar);
    el("p", {class: "zsa-am-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-am-barmeta"}, info, t("Every run has its own Wheel X and Ring X."));
    const side = el("div", {class: "zsa-am-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-am-confirm", id: "zsa-am-confirm"}, side, t("A new run gives a new Wheel X and Ring X, and clears your trials and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-am-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const work = pulls.length || trials.length || drops.length || Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length;
        if (!work) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    turn.wheel = 0; turn.table = 0; turn.ring = 0;
    render();
    announce(t("New run. Wheel X and Ring X are new, and your trials and answers are cleared."));
    $("task-title").focus();
  }

  // ---- Progress track: four parts, each a button ----
  const PARTS = {1: w("Wheel"), 2: w("Pull in"), 3: w("Drop a ring"), 4: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-am-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-am-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-am-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-am-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    wheelNote = null; tableNote = null; dropNote = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Animation ----
  // One loop moves whatever the scene on the page has. The scene keeps its moving parts in `anim`; drawing a new scene
  // replaces them. A scene with nothing left to move sleeps. With reduced motion nothing moves: a pull, a pull-in or a
  // drop ends at once and the scene is drawn still.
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
  function radial(defs, id, stops) {
    const g = svg("radialGradient", {id, cx: "50%", cy: "40%", r: "60%"}, defs);
    stops.forEach(([o, c]) => svg("stop", {offset: o, "stop-color": c}, g));
  }
  function backdrop(pic, W, H, floor, prefix) {
    const defs = svg("defs", {}, pic);
    gradient(defs, prefix + "-wall", [[0, "#0f2a3d"], [1, "#081521"]]);
    gradient(defs, prefix + "-bench", [[0, "#5a4330"], [1, "#33251a"]]);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "url(#" + prefix + "-wall)"}, pic);
    for (let x = 0; x < W; x += 40) svg("path", {d: "M" + x + " 0V" + floor, stroke: "#ffffff", "stroke-opacity": 0.035}, pic);
    svg("rect", {x: 0, y: floor, width: W, height: H - floor, fill: "url(#" + prefix + "-bench)"}, pic);
    svg("rect", {x: 0, y: floor, width: W, height: 4, fill: "#7a5c40"}, pic);
    return defs;
  }
  const label = (pic, x, y, text, attrs) => svg("text", Object.assign({x, y, class: "zsa-am-svgtiny", fill: "#e0f2fe", "aria-hidden": "true"}, attrs || {}), pic, text);
  // An instrument: a dark box with a name and a big reading, like the timer on the other labs' benches.
  function meter(pic, x, y, wd, name, reading, color) {
    svg("rect", {x, y, width: wd, height: 62, rx: 9, fill: "#05121c", stroke: "#2b6c8f"}, pic);
    label(pic, x + 12, y + 20, name, {fill: "#9cc3d8"});
    return svg("text", {x: x + wd - 12, y: y + 50, "text-anchor": "end", class: "zsa-am-lcd", fill: color || "#5eead4", "aria-hidden": "true"}, pic, reading);
  }

  // ---- The wheel bench ----
  // Drawn 760 by 440. Wheel X faces us, centered at (230, 214) with a 150 px rim; its 5.0 cm spool is drawn 30 px
  // across the middle. The string leaves the top of the spool and runs right to the force sensor, which moves right by
  // the string paid out, rθ, 5 px for every centimeter.
  const WB = {cx: 230, cy: 214, rim: 150, spool: 30, sy: 184, sx: 470, floor: 410};
  const pullNow = () => model.pull(run, wheel.pull);
  const pulled = () => !!(tug && tug.done && tug.key === wheel.pull);
  const pulling = () => !!(tug && !tug.done);
  function wheelTitle() {
    const parts = [t("Wheel X turns on an axle with no friction. A string wound on its 5.0 cm spool runs to a force sensor. {pull}.", {pull: pullText(wheel.pull)})];
    if (pulled()) parts.push(t("After the pull the tachometer reads ω = {w} rad/s.", {w: fx(pullNow().w)}));
    return parts.join(" ");
  }
  let forcePlot = null;
  function drawWheelScene(box) {
    const s = pullNow();
    const pic = svg("svg", {viewBox: "0 0 760 440", class: "zsa-am-scene", role: "img", "aria-labelledby": "zsa-am-scene-title"}, box);
    svg("title", {id: "zsa-am-scene-title"}, pic, wheelTitle());
    const defs = backdrop(pic, 760, 440, WB.floor, "zsa-am-w");
    gradient(defs, "zsa-am-steel", [[0, "#e2e8f0"], [0.5, "#94a3b8"], [1, "#475569"]], 1, 0);
    radial(defs, "zsa-am-hubg", [[0, "#f8fafc"], [1, "#64748b"]]);
    gradient(defs, "zsa-am-sensor", [[0, "#38bdf8"], [1, "#0369a1"]]);
    // The stand: a base and an upright that holds the axle.
    svg("path", {d: `M${WB.cx - 90} ${WB.floor}L${WB.cx - 14} ${WB.cy}H${WB.cx + 14}L${WB.cx + 90} ${WB.floor}Z`, fill: "#1e3a4c", stroke: "#0b1f2c"}, pic);
    svg("rect", {x: WB.cx - 110, y: WB.floor - 10, width: 220, height: 10, rx: 3, fill: "url(#zsa-am-steel)"}, pic);
    // The wheel: a tire, a rim, eight spokes, two colored sectors and a white dot, so each turn is easy to see.
    const g = svg("g", {"aria-hidden": "true"}, pic);
    svg("circle", {cx: 0, cy: 0, r: WB.rim + 8, fill: "#111827", stroke: "#000", "stroke-width": 1}, g);
    svg("circle", {cx: 0, cy: 0, r: WB.rim, fill: "#0e3a52", stroke: "#cbd5e1", "stroke-width": 5}, g);
    const sector = (a0, a1, color) => {
      const p = a => [(WB.rim - 6) * Math.cos(a), (WB.rim - 6) * Math.sin(a)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      svg("path", {d: `M0 0L${x0.toFixed(1)} ${y0.toFixed(1)}A${WB.rim - 6} ${WB.rim - 6} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`, fill: color, opacity: 0.55}, g);
    };
    sector(0, Math.PI / 4, "#f59e0b");
    sector(Math.PI, Math.PI * 5 / 4, "#a78bfa");
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      svg("path", {d: `M${(WB.spool * Math.cos(a)).toFixed(1)} ${(WB.spool * Math.sin(a)).toFixed(1)}L${((WB.rim - 3) * Math.cos(a)).toFixed(1)} ${((WB.rim - 3) * Math.sin(a)).toFixed(1)}`, stroke: "#e2e8f0", "stroke-width": 3}, g);
    }
    svg("circle", {cx: WB.rim - 16, cy: 0, r: 7, fill: "#ffffff", stroke: "#0f172a", "stroke-width": 1.5}, g);
    // The spool and the hub (the spool does not need to turn on screen to show the string unwinding).
    svg("circle", {cx: WB.cx, cy: WB.cy, r: WB.spool, fill: "#8a5a2b", stroke: "#3b2207", "stroke-width": 2}, pic);
    svg("circle", {cx: WB.cx, cy: WB.cy, r: WB.spool - 8, fill: "#a0682f"}, pic);
    svg("circle", {cx: WB.cx, cy: WB.cy, r: 9, fill: "url(#zsa-am-hubg)", stroke: "#1e293b"}, pic);
    label(pic, WB.cx, WB.cy + WB.rim + 30, t("Wheel X"), {"text-anchor": "middle", class: "zsa-am-svglabel", fill: "#fde68a"});
    svg("rect", {x: WB.cx - 82, y: WB.cy + 40, width: 164, height: 26, rx: 6, fill: "#0f172a", "fill-opacity": 0.8}, pic);
    label(pic, WB.cx, WB.cy + 58, t("Spool, r = 5.0 cm"), {"text-anchor": "middle", fill: "#fde68a"});
    // The string and the force sensor with its handle.
    const string = svg("path", {d: "", stroke: "#f8fafc", "stroke-width": 2}, pic);
    const sensor = svg("g", {"aria-hidden": "true"}, pic);
    svg("path", {d: "M0 0h14", stroke: "#cbd5e1", "stroke-width": 3}, sensor);
    svg("rect", {x: 14, y: -22, width: 70, height: 44, rx: 8, fill: "url(#zsa-am-sensor)", stroke: "#e0f2fe", "stroke-width": 1.5}, sensor);
    svg("text", {x: 49, y: 5, "text-anchor": "middle", class: "zsa-am-svgsmall", fill: "#ffffff"}, sensor, "F");
    svg("rect", {x: 84, y: -6, width: 34, height: 12, rx: 4, fill: "#475569"}, sensor);
    svg("rect", {x: 118, y: -26, width: 16, height: 52, rx: 7, fill: "#1f2937", stroke: "#94a3b8"}, sensor);
    label(pic, WB.sx + 50, WB.sy - 40, t("Force sensor"), {"text-anchor": "middle"});
    const arrow = svg("g", {"aria-hidden": "true", opacity: 0}, pic);
    svg("path", {d: "M0 0h46", stroke: "#f43f5e", "stroke-width": 4}, arrow);
    svg("path", {d: "M54 0l-12 -7v14Z", fill: "#f43f5e"}, arrow);
    function placeString(dx, F) {
      const x = WB.sx + dx;
      string.setAttribute("d", `M${WB.cx} ${WB.sy}H${x.toFixed(1)}`);
      sensor.setAttribute("transform", `translate(${x.toFixed(1)} ${WB.sy})`);
      arrow.setAttribute("transform", `translate(${(x + 140).toFixed(1)} ${WB.sy})`);
      arrow.setAttribute("opacity", F > 0.05 ? 0.95 : 0);
    }
    // The instruments: the tachometer (a light gate at the rim counts the spokes) and the force sensor's reading.
    svg("rect", {x: WB.cx + WB.rim - 6, y: WB.cy - 24, width: 30, height: 14, rx: 3, fill: "#334155", stroke: "#94a3b8"}, pic);
    svg("rect", {x: WB.cx + WB.rim - 6, y: WB.cy + 10, width: 30, height: 14, rx: 3, fill: "#334155", stroke: "#94a3b8"}, pic);
    label(pic, WB.cx + WB.rim + 30, WB.cy + 4, t("Tachometer"));
    const shown = pulled();
    const tach = meter(pic, 560, 300, 180, t("Tachometer, ω"), shown ? fx(s.w) + " rad/s" : "0.00 rad/s");
    const fmeter = meter(pic, 560, 226, 180, t("Force sensor, F"), "0.0 N", "#fda4af");
    const playing = pulling() && tug.key === wheel.pull;
    function place(time) {
      const F = model.force(wheel.pull, time), angle = model.R_SPOOL * model.area(wheel.pull, time);
      fmeter.textContent = fx(F, 2) + " N";
      return {F, L: angle};
    }
    function draw() { g.setAttribute("transform", `translate(${WB.cx} ${WB.cy}) rotate(${(turn.wheel * 180 / Math.PI % 360).toFixed(2)})`); }
    // The string pays out rθ; on screen 5 px per cm, capped so the sensor stays in the picture.
    const paid = () => Math.min(110, 500 * model.R_SPOOL * (tug && tug.key === wheel.pull ? tug.theta : 0));
    placeString(paid(), playing ? model.force(wheel.pull, tug.el) : 0);
    draw();
    anim = {node: pic, step(dt) {
      if (tug && !tug.done && tug.key === wheel.pull) {
        const step = dt / SLOW;
        tug.el += step;
        const now = place(tug.el), omega = now.L / run.wheel;
        turn.wheel += omega * step; tug.theta += omega * step;
        tach.textContent = fx(omega, 3) + " rad/s";
        placeString(paid(), now.F);
        draw();
        if (forcePlot) forcePlot(tug.el);
        if (tug.el >= s.time) { finishPull(); return false; }
        return true;
      }
      // After the pull the wheel coasts at the tachometer's ω, at real speed, until the pull changes.
      if (!shown) return false;
      turn.wheel += s.w * dt; draw();
      return true;
    }};
    startLoop();
  }
  function startPull() {
    tug = {key: wheel.pull, el: 0, theta: 0, done: false};
    turn.wheel = 0;
    wheelNote = [w("Pulling. The force graph is drawn as the string is pulled."), {}];
    if (reduced()) { finishPull(true); return; }
    drawBench(); drawTask();
    announce(t("Pulling. The force graph is drawn as the string is pulled."));
  }
  function finishPull(quiet) {
    if (!tug) return;
    tug.done = true; tug.el = model.pullTime(tug.key);
    tug.theta = Math.max(tug.theta, 0);
    wheelNote = [w("The pull is over. The tachometer reads ω = {w} rad/s."), {w: fx(pullNow().w)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "pull" : null)); drawTask(key || (quiet ? "pull" : null)); drawTrack();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(say(wheelNote));
  }
  function wheelReadouts(parent) {
    const box = el("div", {class: "zsa-am-readouts"}, parent);
    el("p", {class: "zsa-am-readout", id: "zsa-am-read-pull"}, box, pullText(wheel.pull) + ". " + t("The force rises in 0.10 s and falls in 0.10 s.") + " " + t("Pulls play 3 times slower than real time."));
    el("p", {class: "zsa-am-readout", id: "zsa-am-read-omega"}, box, pulled() ? t("After the pull: ω = {w} rad/s, from rest.", {w: fx(pullNow().w)}) : t("Tachometer: pull the string to spin the wheel from rest."));
  }
  function setPull(k, key) {
    wheel.pull = k;
    wheelNote = null;
    if (tug && !tug.done) tug = null;
    drawBench(key); drawTask(key);
    announce(pullText(k) + ".");
  }
  function wheelControls(parent) {
    const box = el("div", {class: "zsa-am-controls"}, parent);
    const g1 = el("div", {class: "zsa-am-toggle", role: "group", "aria-labelledby": "zsa-am-plabel"}, box);
    el("p", {class: "zsa-am-legend", id: "zsa-am-plabel"}, g1, t("Pull"));
    const busy = pulling();
    model.PULL_KEYS.forEach(k => button(t(PULL_NAMES[k]), null, {"aria-pressed": wheel.pull === k ? "true" : "false", class: "zsa-btn zsa-am-togglebtn", "data-zsa-key": "pull:" + k,
      "aria-label": pullText(k), disabled: busy ? true : null}, g1, () => setPull(k, "pull:" + k)));
    const row = el("div", {class: "zsa-am-row"}, box);
    runButton(busy ? t("Pulling") : t("Pull the string"), "pull", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "pull", disabled: busy ? true : null}, row, startPull);
  }
  const areaShown = () => ok(checks.area) && ok(checks.J);
  function wheelTable(parent) {
    const wrap = el("div", {class: "zsa-am-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-pulls-on-wheel-x", "aria-label": t("Pulls on Wheel X")}, parent);
    const table = el("table", {class: "zsa-am-table"}, wrap);
    el("caption", {}, table, t("Pulls on Wheel X"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Pull"), "F (N)", t("Held (s)"), t("Area (N·s)"), t("Angular impulse (N·m·s)"), "ω (rad/s)"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!pulls.length) { const row = el("tr", {}, body); el("td", {colspan: 6}, row, t("No pulls yet.")); return; }
    const show = areaShown();
    pulls.forEach(p => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, t(PULL_NAMES[p.key]));
      [fx(p.F, 2), fx(p.hold, 2), show ? fx(p.area) : "?", show ? fx(p.J) : "?", fx(p.w)].forEach(v => el("td", {class: "zsa-am-num"}, row, v));
    });
    if (!show) el("p", {class: "zsa-am-small zsa-am-tablenote"}, wrap, t("The area and angular impulse columns fill in when steps 1 and 2 of part 1 are right."));
  }
  function recordPull() {
    if (!pulled()) wheelNote = [w("Pull the string first, so the tachometer can read the wheel."), {}];
    else {
      const s = pullNow(), same = pulls.findIndex(x => x.key === s.key);
      if (same >= 0) wheelNote = [w("That pull is already in the table."), {}];
      else {
        // A new pull moves the best-fit line, so an answer for the old slope no longer stands.
        pulls.push(s); checks.slope = blankAnswer(); pulls.sort((a, b) => model.PULL_KEYS.indexOf(a.key) - model.PULL_KEYS.indexOf(b.key)); wheelNote = [w("Pull recorded. Pulls in the table: {n}."), {n: pulls.length}]; }
    }
    drawBench("record-pull"); drawTask("record-pull"); drawTrack();
    announce(say(wheelNote));
  }
  const wheelFit = () => pulls.length >= 2 ? model.fitOrigin(pulls.map(p => [p.J, p.w])) : null;

  // ---- The turntable bench ----
  // Drawn 760 by 460. The turntable is seen from a little above, so its circle is an ellipse squashed to 36%; 8 px per
  // cm. Its axle is hollow: in part 2 strings from the masses run down it to a pull handle under the table. It turns at
  // real speed. In part 3 the rail is off and a ring hangs above it, ready to drop.
  const TB = {cx: 270, cy: 190, sq: 0.36, ppc: 8, disk: 27, thick: 14, table: 330, floor: 440};
  const pullInNow = () => model.pullIn(run, tt.w0, tt.from, tt.to);
  const spunUp = () => !!(spin && spin.w0 === tt.w0 && spin.from === tt.from && spin.to === tt.to);
  const moved = () => spunUp() && spin.phase === "done";
  const dropNow = () => model.drop(run, ring.key, ring.w0);
  const ringUp = () => !!(fall && fall.key === ring.key && fall.w0 === ring.w0);
  const dropped = () => ringUp() && fall.phase === "done";
  function tableTitle() {
    if (part === 2) {
      const parts = [t("A turntable with I = 0.0300 kg·m² turns on a hollow axle. Two 0.200 kg masses sit on a rail across it, {R} cm from the axle, with strings that run down the axle.", {R: spunUp() ? fx(spin.R, 2) : tt.from})];
      if (spunUp()) parts.push(t("The motor spun it up to {w0} rad/s and let go.", {w0: fx(tt.w0)}));
      if (moved()) parts.push(t("The strings pulled the masses to {to} cm, and the tachometer reads ω = {w} rad/s.", {to: tt.to, w: fx(pullInNow().w)}));
      return parts.join(" ");
    }
    const parts = [t("A turntable with I = 0.0300 kg·m² turns on its axle with nothing on it. {ring} hangs above it, not turning.", {ring: ringText(ring.key)})];
    if (ringUp()) parts.push(t("The motor spun it up to {w0} rad/s and let go.", {w0: fx(ring.w0)}));
    if (dropped()) parts.push(t("The ring landed, slid, and now turns with the turntable. The tachometer reads ω = {w} rad/s.", {w: fx(dropNow().w)}));
    return parts.join(" ");
  }
  const RING_COLORS = {A: ["#fbbf24", "#92400e"], B: ["#94a3b8", "#1e293b"], X: ["#c084fc", "#4c1d95"]};
  let dropPlot = null;
  function drawTableScene(box) {
    const pic = svg("svg", {viewBox: "0 0 760 460", class: "zsa-am-scene", role: "img", "aria-labelledby": "zsa-am-scene-title"}, box);
    svg("title", {id: "zsa-am-scene-title"}, pic, tableTitle());
    const defs = backdrop(pic, 760, 460, TB.floor, "zsa-am-t");
    gradient(defs, "zsa-am-steel2", [[0, "#e2e8f0"], [0.5, "#94a3b8"], [1, "#475569"]], 1, 0);
    gradient(defs, "zsa-am-slide", [[0, "#7dd3fc"], [0.5, "#0284c7"], [1, "#0c4a6e"]], 1, 0);
    gradient(defs, "zsa-am-top", [[0, "#8b6a4a"], [1, "#a8835c"]]);
    const R = TB.disk * TB.ppc;
    // The lab table and the turntable's base and hollow axle.
    svg("path", {d: `M20 ${TB.table}H560L580 ${TB.table + 20}H0Z`, fill: "url(#zsa-am-top)", stroke: "#3b2a1a"}, pic);
    svg("rect", {x: 0, y: TB.table + 20, width: 580, height: 12, fill: "#5a4330"}, pic);
    svg("ellipse", {cx: TB.cx, cy: TB.table + 4, rx: 70, ry: 14, fill: "#1f2937", stroke: "#64748b"}, pic);
    svg("rect", {x: TB.cx - 9, y: TB.cy + TB.thick, width: 18, height: TB.table - TB.cy - TB.thick + 4, fill: "url(#zsa-am-steel2)"}, pic);
    if (part === 2) {
      // The strings come out of the bottom of the axle to a pull handle under the table.
      const hy = TB.table + 32 + (moved() ? 46 : spunUp() && spin.phase === "moving" ? 46 * spin.f : 0);
      svg("path", {d: `M${TB.cx} ${TB.table + 32}V${hy}`, stroke: "#f8fafc", "stroke-width": 2}, pic);
      svg("rect", {x: TB.cx - 26, y: hy, width: 52, height: 12, rx: 6, fill: "#f43f5e", stroke: "#fecdd3"}, pic);
      label(pic, TB.cx + 36, hy + 10, t("Pull handle"), {fill: "#fecdd3"});
    }
    // The turntable: its side, its top, and marks every 30° on its rim.
    svg("path", {d: `M${TB.cx - R} ${TB.cy}V${TB.cy + TB.thick}A${R} ${R * TB.sq} 0 0 0 ${TB.cx + R} ${TB.cy + TB.thick}V${TB.cy}Z`, fill: "#0c4a6e", stroke: "#082f49"}, pic);
    svg("ellipse", {cx: TB.cx, cy: TB.cy, rx: R, ry: R * TB.sq, fill: "#155e75", stroke: "#a5f3fc", "stroke-width": 2}, pic);
    svg("ellipse", {cx: TB.cx, cy: TB.cy, rx: R * 0.62, ry: R * 0.62 * TB.sq, fill: "none", stroke: "#67e8f9", "stroke-opacity": 0.35}, pic);
    const marks = svg("g", {"aria-hidden": "true"}, pic);
    const dots = [];
    for (let k = 0; k < 12; k++) dots.push(svg("circle", {r: k === 0 ? 6 : 3, fill: k === 0 ? "#fbbf24" : "#a5f3fc", opacity: 0.85}, marks));
    label(pic, 30, TB.table - 14, t("Turntable, I = 0.0300 kg·m²"), {fill: "#a5f3fc"});
    // Part 2: the rail and its two masses. Part 3: the ring.
    const rail = svg("g", {"aria-hidden": "true"}, pic);
    const railBack = svg("path", {d: "", stroke: "#cbd5e1", "stroke-width": 7, "stroke-linecap": "round"}, rail);
    const hub = svg("g", {}, rail);
    svg("ellipse", {cx: TB.cx, cy: TB.cy, rx: 15, ry: 7, fill: "#e2e8f0", stroke: "#334155"}, hub);
    const railFront = svg("path", {d: "", stroke: "#cbd5e1", "stroke-width": 7, "stroke-linecap": "round"}, rail);
    const strings = svg("path", {d: "", stroke: "#f8fafc", "stroke-width": 1.4, "stroke-dasharray": "4 3"}, rail);
    function slideMass() {
      const m = svg("g", {}, rail);
      svg("ellipse", {cx: 0, cy: 9, rx: 17, ry: 6, fill: "#0c4a6e"}, m);
      svg("rect", {x: -17, y: -9, width: 34, height: 18, fill: "url(#zsa-am-slide)"}, m);
      svg("ellipse", {cx: 0, cy: -9, rx: 17, ry: 6, fill: "#bae6fd", stroke: "#075985"}, m);
      return m;
    }
    const masses = part === 2 ? [slideMass(), slideMass()] : [];
    const rTag = part === 2 ? svg("text", {x: 0, y: 0, "text-anchor": "middle", class: "zsa-am-svgsmall", fill: "#bae6fd", "aria-hidden": "true"}, pic, "") : null;
    let ringG = null, ringDot = null;
    if (part === 3) {
      const [light, dark] = RING_COLORS[ring.key], rr = 150;
      ringG = svg("g", {"aria-hidden": "true"}, pic);
      svg("ellipse", {cx: 0, cy: 7, rx: rr, ry: rr * TB.sq, fill: "none", stroke: dark, "stroke-width": 16}, ringG);
      svg("ellipse", {cx: 0, cy: 0, rx: rr, ry: rr * TB.sq, fill: "none", stroke: light, "stroke-width": 14}, ringG);
      ringDot = svg("circle", {r: 6, fill: "#ffffff", stroke: "#0f172a"}, ringG);
      svg("text", {x: 0, y: -rr * TB.sq - 14, "text-anchor": "middle", class: "zsa-am-svgsmall", fill: light}, ringG, t(RING_NAMES[ring.key]));
    }
    // The instruments
    const shownW = part === 2 ? (moved() ? fx(pullInNow().w) : spunUp() ? fx(tt.w0) : "0.00") : (dropped() ? fx(dropNow().w) : ringUp() ? fx(ring.w0) : "0.00");
    const tach = meter(pic, 560, 16, 184, t("Tachometer, ω"), shownW + " rad/s");
    // Part 2: bars for Iω and ½Iω², before (gray) and after (blue), drawn once the masses have moved.
    let bars = null;
    if (part === 2) {
      const bx = 572, by = 290, bh = 150;
      svg("rect", {x: bx - 12, y: 116, width: 196, height: 212, rx: 10, fill: "#05121c", stroke: "#2b6c8f"}, pic);
      label(pic, bx, 136, t("Before and after"), {fill: "#9cc3d8"});
      const names = [["L = Iω", 0], ["K = ½Iω²", 1]];
      bars = {};
      names.forEach(([name, k]) => {
        const x = bx + 6 + k * 92;
        label(pic, x + 30, by + 24, name, {"text-anchor": "middle", fill: "#e0f2fe"});
        bars[k] = [svg("rect", {x, y: by, width: 26, height: 0, fill: "#94a3b8"}, pic), svg("rect", {x: x + 32, y: by, width: 26, height: 0, fill: "#38bdf8"}, pic)];
      });
      svg("path", {d: `M${bx} ${by}H${bx + 172}`, stroke: "#e0f2fe"}, pic);
      if (moved()) {
        const s = pullInNow(), topL = Math.max(s.Li, s.Lf), topK = Math.max(s.Ki, s.Kf);
        const set = (r, v, top) => { const h = bh * v / top * 0.9; r.setAttribute("y", (by - h).toFixed(1)); r.setAttribute("height", h.toFixed(1)); };
        set(bars[0][0], s.Li, topL); set(bars[0][1], s.Lf, topL); set(bars[1][0], s.Ki, topK); set(bars[1][1], s.Kf, topK);
      } else {
        // Two lines, split near the middle, so the note fits the panel in either language.
        const words = t("Move the masses to see the bars.").split(" "), half = Math.ceil(words.length / 2);
        [words.slice(0, half).join(" "), words.slice(half).join(" ")].forEach((line, i) =>
          label(pic, bx + 86, by - 70 + 20 * i, line, {"text-anchor": "middle", fill: "#9cc3d8"}));
      }
    }
    function at(a, r) { return [TB.cx + r * Math.cos(a), TB.cy + r * TB.sq * Math.sin(a)]; }
    function place(Rcm) {
      const a = turn.table;
      dots.forEach((d, k) => { const [x, y] = at(a + k * Math.PI / 6, R - 10); d.setAttribute("cx", x.toFixed(1)); d.setAttribute("cy", y.toFixed(1)); });
      if (part === 2) {
        const L = (TB.disk - 1) * TB.ppc, r = Rcm * TB.ppc;
        const [x1, y1] = at(a, L), [x2, y2] = at(a + Math.PI, L);
        const front = Math.sin(a) >= 0 ? [x1, y1, x2, y2] : [x2, y2, x1, y1];
        railFront.setAttribute("d", `M${TB.cx} ${TB.cy}L${front[0].toFixed(1)} ${front[1].toFixed(1)}`);
        railBack.setAttribute("d", `M${TB.cx} ${TB.cy}L${front[2].toFixed(1)} ${front[3].toFixed(1)}`);
        const p1 = at(a, r), p2 = at(a + Math.PI, r);
        strings.setAttribute("d", `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${TB.cx} ${TB.cy}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`);
        [p1, p2].forEach((p, i) => {
          masses[i].setAttribute("transform", `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
          const nearer = (i === 0 ? 1 : -1) * Math.sin(a) >= 0;
          if (nearer) rail.append(masses[i]); else rail.insertBefore(masses[i], railBack);
        });
        rail.insertBefore(railBack, rail.firstChild);
        rTag.setAttribute("x", p1[0].toFixed(1)); rTag.setAttribute("y", (p1[1] - 22).toFixed(1));
        rTag.textContent = "R = " + fx(Rcm, 2) + " cm";
      } else {
        rail.setAttribute("opacity", 0);
      }
    }
    function placeRing(lift) {
      ringG.setAttribute("transform", `translate(${TB.cx} ${(TB.cy - 10 - lift).toFixed(1)})`);
      const [x, y] = [150 * Math.cos(turn.ring), 150 * TB.sq * Math.sin(turn.ring)];
      ringDot.setAttribute("cx", x.toFixed(1)); ringDot.setAttribute("cy", y.toFixed(1));
    }
    // Where the masses are, and how high the ring is, now.
    const nowR = () => part === 2 ? (spunUp() ? spin.R : tt.from) : 0;
    const LIFT = 120;
    const liftNow = () => !ringUp() || fall.phase === "spinning" ? LIFT : fall.phase === "falling" ? LIFT * (1 - fall.f) : 0;
    place(nowR());
    if (part === 3) placeRing(liftNow());
    anim = {node: pic, step(dt) {
      if (part === 2) {
        if (!spunUp()) return false;
        if (spin.phase === "moving") {
          spin.el += dt; spin.f = Math.min(1, spin.el / 1.0);
          const e = spin.f * spin.f * (3 - 2 * spin.f);
          spin.R = tt.from + (tt.to - tt.from) * e;
          spin.w = model.inertia(tt.from) * tt.w0 / model.inertia(spin.R);
          tach.textContent = fx(spin.w) + " rad/s";
          if (spin.f >= 1) { finishMove(); return false; }
        }
        turn.table += spin.w * dt;
        place(spin.R);
        return true;
      }
      if (!ringUp()) return false;
      if (fall.phase === "falling") {
        fall.el += dt; fall.f = Math.min(1, fall.el / 0.35); fall.f = fall.f * fall.f;
        turn.table += fall.w * dt; place(0); placeRing(liftNow());
        if (fall.el >= 0.35) { fall.phase = "sliding"; fall.el = 0; }
        return true;
      }
      if (fall.phase === "sliding") {
        const d = dropNow();
        fall.el += dt;
        const now = model.dropAt(d, fall.el);
        turn.table += now.table * dt; turn.ring += now.ring * dt;
        tach.textContent = fx(now.table) + " rad/s";
        place(0); placeRing(0);
        if (dropPlot) dropPlot(fall.el);
        if (fall.el >= d.slide) { finishDrop(); return false; }
        return true;
      }
      turn.table += fall.w * dt; if (fall.phase === "done") turn.ring += fall.w * dt;
      place(0); placeRing(liftNow());
      return true;
    }};
    startLoop();
  }
  // ---- Part 2 controls ----
  function spinUp() {
    spin = {w0: tt.w0, from: tt.from, to: tt.to, R: tt.from, w: tt.w0, phase: "spinning", el: 0, f: 0};
    tableNote = [w("The motor spun the turntable up to {w0} rad/s and let go."), {w0: fx(tt.w0)}];
    drawBench(); drawTask();
    announce(say(tableNote));
  }
  function moveMasses() {
    if (!spunUp()) spinUp();
    if (tt.from === tt.to) { tableNote = [w("Choose a different place to move the masses to."), {}]; drawTask("move"); announce(say(tableNote)); return; }
    spin.phase = "moving"; spin.el = 0; spin.f = 0;
    if (reduced()) { finishMove(true); return; }
    tableNote = [w("The strings are moving the masses."), {}];
    drawBench(); drawTask();
    announce(say(tableNote));
  }
  function finishMove(quiet) {
    spin.phase = "done"; spin.R = tt.to; spin.f = 1;
    spin.w = pullInNow().w;
    tableNote = [w("The masses are at {to} cm. The tachometer reads ω = {w} rad/s."), {to: tt.to, w: fx(spin.w)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "move" : null)); drawTask(key || (quiet ? "move" : null)); drawTrack();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(say(tableNote));
  }
  function setTable(o, key) {
    Object.assign(tt, o);
    spin = null; tableNote = null;
    drawBench(key); drawTask(key);
    announce(t("Spin-up {w0} rad/s. Masses start at {from} cm and move to {to} cm.", {w0: fx(tt.w0), from: tt.from, to: tt.to}));
  }
  function tableReadouts(parent) {
    const box = el("div", {class: "zsa-am-readouts"}, parent);
    if (part === 2) {
      el("p", {class: "zsa-am-readout", id: "zsa-am-read-set"}, box, t("Spin-up {w0} rad/s. Masses start at {from} cm and move to {to} cm.", {w0: fx(tt.w0), from: tt.from, to: tt.to}) + " " + t("The turntable turns at real speed."));
      el("p", {class: "zsa-am-readout", id: "zsa-am-read-omega"}, box, moved() ? t("After the masses moved: ω = {w} rad/s.", {w: fx(pullInNow().w)}) : t("Tachometer: spin the turntable up, then move the masses."));
    } else {
      el("p", {class: "zsa-am-readout", id: "zsa-am-read-set"}, box, ringText(ring.key) + ". " + t("Spin-up {w0} rad/s.", {w0: fx(ring.w0)}) + " " + t("The turntable turns at real speed."));
      el("p", {class: "zsa-am-readout", id: "zsa-am-read-omega"}, box, dropped() ? t("After the ring landed: ω = {w} rad/s for both.", {w: fx(dropNow().w)}) : t("Tachometer: spin the turntable up, then drop the ring."));
    }
  }
  function toggles(box, id, legend, values, current, fmt, aria, onPick, busy) {
    const g = el("div", {class: "zsa-am-toggle", role: "group", "aria-labelledby": "zsa-am-" + id + "label"}, box);
    el("p", {class: "zsa-am-legend", id: "zsa-am-" + id + "label"}, g, legend);
    values.forEach(v => button(fmt(v), null, {"aria-pressed": current === v ? "true" : "false", class: "zsa-btn zsa-am-togglebtn", "data-zsa-key": id + ":" + v,
      "aria-label": aria(v), disabled: busy ? true : null}, g, () => onPick(v, id + ":" + v)));
  }
  function tableControls(parent) {
    const box = el("div", {class: "zsa-am-controls"}, parent);
    if (part === 2) {
      const busy = !!(spin && spin.phase === "moving");
      toggles(box, "w0", t("Spin-up speed, ω₀ (rad/s)"), model.SPEEDS, tt.w0, v => fx(v), v => t("Spin-up {w0} rad/s.", {w0: fx(v)}), (v, k) => setTable({w0: v}, k), busy);
      toggles(box, "from", t("Masses start at (cm)"), model.RADII, tt.from, String, v => t("Masses start {R} cm from the axle", {R: v}), (v, k) => setTable({from: v}, k), busy);
      toggles(box, "to", t("Move the masses to (cm)"), model.RADII, tt.to, String, v => t("Move the masses to {R} cm from the axle", {R: v}), (v, k) => setTable({to: v}, k), busy);
      const row = el("div", {class: "zsa-am-row"}, box);
      button(t("Spin up and let go"), "spin", {class: "zsa-btn", "data-zsa-key": "spin-up", disabled: busy ? true : null}, row, spinUp);
      runButton(busy ? t("Moving") : t("Pull the strings"), "inward", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "move", disabled: busy || moved() ? true : null}, row, moveMasses);
    } else {
      const busy = !!(fall && (fall.phase === "falling" || fall.phase === "sliding"));
      toggles(box, "ring", t("Ring"), model.RING_KEYS, ring.key, k => t(RING_NAMES[k]), k => ringText(k), (v, k) => setRing({key: v}, k), busy);
      toggles(box, "dw0", t("Spin-up speed, ω₀ (rad/s)"), model.DROP_SPEEDS, ring.w0, v => fx(v), v => t("Spin-up {w0} rad/s.", {w0: fx(v)}), (v, k) => setRing({w0: v}, k), busy);
      const row = el("div", {class: "zsa-am-row"}, box);
      button(t("Spin up and let go"), "spin", {class: "zsa-btn", "data-zsa-key": "spin-up", disabled: busy ? true : null}, row, spinUpRing);
      runButton(busy ? t("Dropping") : t("Drop the ring"), "drop", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "drop", disabled: busy || dropped() ? true : null}, row, dropRing);
    }
  }
  function trialsTable(parent) {
    const wrap = el("div", {class: "zsa-am-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-pulling-the-masses-in", "aria-label": t("Pulling the masses in")}, parent);
    const table = el("table", {class: "zsa-am-table"}, wrap);
    el("caption", {}, table, t("Pulling the masses in"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), "ω₀ (rad/s)", t("R before (cm)"), t("R after (cm)"), t("ω after (rad/s)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!trials.length) { const row = el("tr", {}, body); el("td", {colspan: 5}, row, t("No trials yet.")); return; }
    trials.forEach((s, i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      [fx(s.w0), String(s.from), String(s.to), fx(s.w)].forEach(v => el("td", {class: "zsa-am-num"}, row, v));
    });
  }
  function recordTrial() {
    if (!moved()) tableNote = [w("Spin the turntable up and move the masses first."), {}];
    else {
      const s = pullInNow(), same = trials.findIndex(x => x.w0 === s.w0 && x.from === s.from && x.to === s.to);
      if (same >= 0) tableNote = [w("That trial is already in the table (trial {n})."), {n: same + 1}];
      else if (trials.length >= 20) tableNote = [w("The table is full. Start a new run to clear it."), {}];
      else { trials.push(s); tableNote = [w("Trial {n} recorded."), {n: trials.length}]; }
    }
    drawBench("record-trial"); drawTask("record-trial"); drawTrack();
    announce(say(tableNote));
  }
  // ---- Part 3 controls ----
  function setRing(o, key) {
    Object.assign(ring, o);
    fall = null; dropNote = null; turn.ring = 0;
    drawBench(key); drawTask(key);
    announce(ringText(ring.key) + ". " + t("Spin-up {w0} rad/s.", {w0: fx(ring.w0)}));
  }
  function spinUpRing() {
    fall = {key: ring.key, w0: ring.w0, w: ring.w0, phase: "spinning", el: 0, f: 0};
    turn.ring = 0;
    dropNote = [w("The motor spun the turntable up to {w0} rad/s and let go."), {w0: fx(ring.w0)}];
    drawBench(); drawTask();
    announce(say(dropNote));
  }
  function dropRing() {
    if (!ringUp()) spinUpRing();
    fall.phase = "falling"; fall.el = 0; fall.f = 0;
    if (reduced()) { finishDrop(true); return; }
    dropNote = [w("The ring is falling onto the turntable."), {}];
    drawBench(); drawTask();
    announce(say(dropNote));
  }
  function finishDrop(quiet) {
    const d = dropNow();
    fall.phase = "done"; fall.el = d.slide; fall.w = d.w;
    dropNote = [w("The ring slid, then turned with the turntable. The tachometer reads ω = {w} rad/s."), {w: fx(d.w)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "drop" : null)); drawTask(key || (quiet ? "drop" : null)); drawTrack();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(say(dropNote));
  }
  function dropsTable(parent) {
    const wrap = el("div", {class: "zsa-am-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-ring-drops", "aria-label": t("Ring drops")}, parent);
    const table = el("table", {class: "zsa-am-table"}, wrap);
    el("caption", {}, table, t("Ring drops"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Ring"), "ω₀ (rad/s)", t("ω after (rad/s)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!drops.length) { const row = el("tr", {}, body); el("td", {colspan: 3}, row, t("No drops yet.")); return; }
    drops.forEach(d => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, t(RING_NAMES[d.key]));
      [fx(d.w0), fx(d.w)].forEach(v => el("td", {class: "zsa-am-num"}, row, v));
    });
  }
  function recordDrop() {
    if (!dropped()) dropNote = [w("Spin the turntable up and drop the ring first."), {}];
    else {
      const d = dropNow(), same = drops.findIndex(x => x.key === d.key && x.w0 === d.w0);
      if (same >= 0) dropNote = [w("That drop is already in the table."), {}];
      else { drops.push(d); dropNote = [w("Drop recorded. Drops in the table: {n}."), {n: drops.length}]; }
    }
    drawBench("record-drop"); drawTask("record-drop"); drawTrack();
    announce(say(dropNote));
  }

  // ---- Graphs ----
  const MARKERS = {
    circle: (g, x, y, c) => svg("circle", {cx: x, cy: y, r: 6, fill: c, stroke: "#ffffff", "stroke-width": 2}, g),
    square: (g, x, y, c) => svg("rect", {x: x - 6, y: y - 6, width: 12, height: 12, fill: c, stroke: "#ffffff", "stroke-width": 2}, g)
  };
  function nice(max) { for (const v of [2, 4, 8, 12, 16, 20, 24, 32, 40, 60, 80]) if (max <= v) return v; return Math.ceil(max / 20) * 20; }
  // A frame with gridlines: o.id, o.title, o.desc, o.xmax, o.ymax, o.xstep, o.ystep, o.xlab (label every n steps),
  // o.ylab, o.xfmt, o.yfmt, o.xlabel, o.ylabel. Returns the picture and the scales.
  function graphFrame(parent, o) {
    const box = el("section", {class: "zsa-am-graph", "aria-labelledby": o.id + "-title"}, parent);
    el("h3", {id: o.id + "-title"}, box, o.title);
    const W = 540, H = 300, L = 70, Bm = 52, R = 18, TOP = 16;
    const X = x => L + x / o.xmax * (W - L - R), Y = y => H - Bm - y / o.ymax * (H - Bm - TOP);
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-am-plot", role: "img", "aria-labelledby": o.id + "-desc"}, box);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    const nx = Math.round(o.xmax / o.xstep), ny = Math.round(o.ymax / o.ystep);
    for (let k = 0; k <= ny; k++) {
      const y = k * o.ystep;
      svg("path", {d: `M${L} ${Y(y)}H${W - R}`, stroke: k % o.ylab === 0 ? "#cbd5e1" : "#eef2f7"}, pic);
      if (k % o.ylab === 0) svg("text", {x: L - 8, y: Y(y) + 5, "text-anchor": "end", class: "zsa-am-axis", "aria-hidden": "true"}, pic, o.yfmt(y));
    }
    for (let k = 0; k <= nx; k++) {
      const x = k * o.xstep;
      svg("path", {d: `M${X(x)} ${TOP}V${H - Bm}`, stroke: k % o.xlab === 0 ? "#cbd5e1" : "#eef2f7"}, pic);
      if (k % o.xlab === 0) svg("text", {x: X(x), y: H - Bm + 20, "text-anchor": "middle", class: "zsa-am-axis", "aria-hidden": "true"}, pic, o.xfmt(x));
    }
    svg("path", {d: `M${L} ${TOP}V${H - Bm}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    svg("text", {x: (L + W - R) / 2, y: H - 10, "text-anchor": "middle", class: "zsa-am-axislabel", "aria-hidden": "true"}, pic, o.xlabel);
    svg("text", {x: 16, y: (TOP + H - Bm) / 2, "text-anchor": "middle", class: "zsa-am-axislabel", transform: `rotate(-90 16 ${(TOP + H - Bm) / 2})`, "aria-hidden": "true"}, pic, o.ylabel);
    return {box, pic, X, Y};
  }
  // The force against time for the chosen pull, drawn as the pull happens. The shaded area is the impulse.
  function forceGraph(parent) {
    const k = wheel.pull, p = model.PULLS[k], end = model.pullTime(k);
    const has = pulled() || pulling();
    const desc = !has ? t("No pull yet. Pull the string to draw the force against time.")
      : t("The force rises to {F} N in 0.10 s, holds for {hold} s and falls to zero in 0.10 s. The shaded area under the graph is the impulse of the string's force.", {F: fx(p.F, 2), hold: fx(p.hold, 2)});
    const f = graphFrame(parent, {id: "zsa-am-fgraph", title: t("Graph: force against time"), xmax: 1.2, ymax: 10, xstep: 0.1, ystep: 1, xlab: 2, ylab: 2,
      xfmt: x => x.toFixed(1), yfmt: y => String(y), xlabel: t("Time, t (s)"), ylabel: t("Force, F (N)")});
    const shade = svg("path", {d: "", fill: "#f43f5e", "fill-opacity": 0.22}, f.pic);
    const line = svg("path", {d: "", fill: "none", stroke: "#e11d48", "stroke-width": 3, "stroke-linejoin": "round"}, f.pic);
    function draw(time) {
      const pts = [];
      for (let s = 0; s <= Math.min(time, end) + 1e-9; s += 0.005) pts.push([s, model.force(k, s)]);
      const tt_ = Math.min(time, end);
      pts.push([tt_, model.force(k, tt_)]);
      const d = pts.map((q, i) => (i ? "L" : "M") + f.X(q[0]).toFixed(1) + " " + f.Y(q[1]).toFixed(1)).join("");
      line.setAttribute("d", d);
      shade.setAttribute("d", d + `L${f.X(tt_).toFixed(1)} ${f.Y(0)}L${f.X(0)} ${f.Y(0)}Z`);
    }
    if (has) draw(pulled() ? end : tug.el);
    el("p", {class: "zsa-am-small", id: "zsa-am-fgraph-desc"}, f.box, desc);
    forcePlot = has ? draw : null;
  }
  // ω against angular impulse for the recorded pulls, with the best line through the origin (slope 1 ÷ I).
  function wheelGraph(parent) {
    const show = areaShown(), pts = show ? pulls : [];
    const fit = show ? wheelFit() : null;
    const ymax = nice(Math.max(4, ...pts.map(p => p.w)) * 1.05);
    const desc = !pulls.length ? t("No points yet. Record pulls to plot them.")
      : !show ? t("The points appear when steps 1 and 2 of part 1 are right.")
        : t("{n} points of ω against angular impulse. They lie on a straight line through the origin.", {n: pulls.length}) +
          (fit ? " " + t("The best-fit line has slope {s}.", {s: fx(fit.slope) + " 1/(kg·m²)"}) : "");
    const f = graphFrame(parent, {id: "zsa-am-wgraph", title: t("Graph: ω against angular impulse"), xmax: 0.24, ymax, xstep: 0.02, ystep: ymax / 8, xlab: 2, ylab: 2,
      xfmt: x => x.toFixed(2), yfmt: y => String(Math.round(y * 100) / 100), xlabel: t("Angular impulse (N·m·s)"), ylabel: t("Angular velocity after, ω (rad/s)")});
    // The line keeps its slope: where it would leave the top of the graph, it stops there.
    const xEnd = fit ? Math.min(0.235, ymax / fit.slope) : 0;
    if (fit) svg("path", {d: `M${f.X(0)} ${f.Y(0)}L${f.X(xEnd)} ${f.Y(fit.slope * xEnd)}`, stroke: "#0369a1", "stroke-width": 2, "stroke-dasharray": "7 5"}, f.pic);
    pts.forEach(p => MARKERS.circle(f.pic, f.X(p.J), f.Y(p.w), "#0369a1"));
    el("p", {class: "zsa-am-small", id: "zsa-am-wgraph-desc"}, f.box, desc);
  }
  // ω of the turntable and of the ring against time, from the moment the ring lands, drawn as it happens.
  function dropGraph(parent) {
    const d = dropNow(), has = ringUp() && (fall.phase === "sliding" || fall.phase === "done");
    const desc = !has ? t("No drop yet. Spin the turntable up and drop the ring to draw ω against time.")
      : t("The turntable slowed from {w0} rad/s while the ring sped up from 0, until they turned together at {w} rad/s after {s} s.", {w0: fx(d.w0), w: fx(d.w), s: fx(d.slide, 2)});
    const f = graphFrame(parent, {id: "zsa-am-dgraph", title: t("Graph: ω against time after the ring lands"), xmax: 1.6, ymax: 8, xstep: 0.1, ystep: 0.5, xlab: 4, ylab: 2,
      xfmt: x => x.toFixed(1), yfmt: y => String(y), xlabel: t("Time after the ring lands, t (s)"), ylabel: t("Angular velocity, ω (rad/s)")});
    const color = {A: "#b45309", B: "#475569", X: "#7e22ce"}[ring.key];
    const table = svg("path", {d: "", fill: "none", stroke: "#0891b2", "stroke-width": 3}, f.pic);
    const ringLine = svg("path", {d: "", fill: "none", stroke: color, "stroke-width": 3, "stroke-dasharray": "8 4"}, f.pic);
    const legend = el("ul", {class: "zsa-am-legendlist"}, f.box);
    [[t("Turntable"), "#0891b2", ""], [t(RING_NAMES[ring.key]), color, "8 4"]].forEach(([name, c, dash]) => {
      const li = el("li", {}, legend);
      const k = svg("svg", {viewBox: "0 0 28 12", width: 28, height: 12, "aria-hidden": "true"}, li);
      svg("path", {d: "M2 6H26", stroke: c, "stroke-width": 3, "stroke-dasharray": dash || null}, k);
      el("span", {}, li, name);
    });
    function draw(time) {
      const a = [], b = [];
      for (let s = 0; s <= Math.min(time, 1.6) + 1e-9; s += 0.01) { const v = model.dropAt(d, s); a.push([s, s >= d.slide ? d.w : v.table]); b.push([s, s >= d.slide ? d.w : v.ring]); }
      const path = pts => pts.map((q, i) => (i ? "L" : "M") + f.X(q[0]).toFixed(1) + " " + f.Y(Math.min(8, q[1])).toFixed(1)).join("");
      table.setAttribute("d", path(a)); ringLine.setAttribute("d", path(b));
    }
    if (has) draw(fall.phase === "done" ? 1.6 : fall.el);
    el("p", {class: "zsa-am-small", id: "zsa-am-dgraph-desc"}, f.box, desc);
    // Kept while the ring is still falling too, so the lines draw from the moment it lands.
    dropPlot = ringUp() ? draw : null;
  }

  // ---- The bench ----
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    anim = null; forcePlot = null; dropPlot = null;
    el("h2", {class: "zsa-am-benchtitle"}, bench, part === 4 ? t("Your results") : part === 1 ? t("Wheel bench") : t("Turntable bench"));
    if (part === 1) {
      const box = el("div", {class: "zsa-am-scenebox"}, bench);
      drawWheelScene(el("div", {id: "zsa-am-scenebox"}, box));
      wheelReadouts(el("div", {id: "zsa-am-reads"}, box));
      wheelControls(box);
      forceGraph(bench);
      wheelTable(bench);
      wheelGraph(bench);
    } else if (part === 2 || part === 3) {
      const box = el("div", {class: "zsa-am-scenebox"}, bench);
      drawTableScene(el("div", {id: "zsa-am-scenebox"}, box));
      tableReadouts(el("div", {id: "zsa-am-reads"}, box));
      tableControls(box);
      if (part === 2) trialsTable(bench);
      else { dropGraph(bench); dropsTable(bench); }
    } else {
      wheelTable(bench);
      trialsTable(bench);
      dropsTable(bench);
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
    el("p", {class: "zsa-am-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-am-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepWheel(task);
    else if (part === 2) stepPullIn(task);
    else if (part === 3) stepDrop(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-am-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-am-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-am-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, text]) => {
      const lab = el("label", {class: "zsa-am-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-am-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, text);
    });
    const row = el("div", {class: "zsa-am-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-am-fb-" + o.id);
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
  // A check whose choices are sentences: labels[k] is English, translated here with values.
  const simple = (parent, id, legend, keys, labels, notes, salt, after, values) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, t(labels[k], values || {})]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values || {}]})});
  function known(parent, items) { const ul = el("ul", {class: "zsa-am-known"}, parent); items.forEach(x => el("li", {}, ul, x)); }
  const opensWhen = (parent, n, m) => el("p", {class: "zsa-am-note"}, parent, t("Step {n} opens when step {m} is right.", {n, m}));

  // ---- Part 1: the wheel ----
  const AREA_NOTES = {
    right: w("Right. The graph is a trapezoid: a 0.10 s rise, {hold} s at {F} N and a 0.10 s fall. Its area is {F} N × ({hold} s + 0.10 s) = {value}."),
    total: w("That treats the whole pull as {F} N. The force is smaller while it rises and falls: those two triangles add up to only one 0.10 s strip."),
    hold: w("That leaves out the rise and the fall. Their two triangles add {F} N × 0.10 s."),
    half: w("That is ½ × base × height, the area of a triangle. This graph is a trapezoid with a flat top.")
  };
  const J_NOTES = {
    right: w("Right. The string pulls at the edge of the spool, so its torque is rF and the angular impulse is r × area = 0.050 m × {area} = {value}."),
    diam: w("Use the spool's radius, 0.050 m, not its diameter."),
    divide: w("Torque is r times F, so the angular impulse is r times the area. Multiply by 0.050 m, do not divide."),
    nor: w("That is the impulse of the force, in N·s. The angular impulse is the torque's impulse: multiply by r = 0.050 m.")
  };
  const I_NOTES = {
    right: w("Right. The wheel starts from rest, so ΔL = Iω equals the angular impulse: I = {J} ÷ {w} rad/s = {value}."),
    flip: w("That is ω ÷ ΔL, upside down. ΔL = Iω, so I = ΔL ÷ ω."),
    times: w("ΔL = Iω, so divide the angular impulse by ω. Do not multiply."),
    sq: w("That divides by ω². Angular momentum is Iω, not Iω²: divide by ω once.")
  };
  const PREDICT_NOTES = {
    same: w("Right. Both pulls have the same area under the force graph, 4.00 N·s, so they give the same angular impulse and the same ω. Try both."),
    hard: w("A bigger force for a shorter time can give the same angular impulse. Compare the areas: 8.0 N × 0.50 s and 4.0 N × 1.00 s."),
    long: w("A smaller force for a longer time can give the same angular impulse. Compare the areas: 4.0 N × 1.00 s and 8.0 N × 0.50 s."),
    cant: w("The force graphs tell you: the area under each one is the angular impulse ÷ r. Compare 8.0 N × 0.50 s and 4.0 N × 1.00 s.")
  };
  const SLOPE_NOTES = {
    right: w("Right. ΔL = Iω, so ω = (1 ÷ I) × angular impulse: the slope is 1 ÷ I, and I = 1 ÷ {slope} = {value}."),
    slope: w("That is the slope itself. The slope of ω against angular impulse is 1 ÷ I, so I = 1 ÷ slope."),
    times: w("The x-axis is already the angular impulse, r × area. Do not use the spool's radius again: I = 1 ÷ slope."),
    over: w("The x-axis is already the angular impulse, so r is already in it: I = 1 ÷ slope.")
  };
  function stepWheel(task) {
    el("p", {}, task, t("A string wound on Wheel X's spool is pulled through a force sensor. The pull gives the wheel an angular impulse, and the wheel starts turning. Pull the string and watch the force graph."));
    el("p", {class: "zsa-am-small"}, task, t("Record the medium pull for steps 1 to 3. Then record at least three different pulls for the graph."));
    const row = el("div", {class: "zsa-am-row"}, task);
    button(t("Set the medium pull"), null, {"data-zsa-key": "preset:w", class: "zsa-btn zsa-am-preset"}, row, () => setPull(model.PRESET.pull, "preset:w"));
    const rec = el("div", {class: "zsa-am-row"}, task);
    runButton(t("Pull the string"), "pull", {class: "zsa-btn", "data-zsa-key": "pull-task", disabled: pulling() ? true : null}, rec, startPull);
    button(t("Record this pull"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-pull"}, rec, recordPull);
    el("p", {class: "zsa-am-note", id: "zsa-am-note"}, task, say(wheelNote));
    el("p", {class: "zsa-am-small"}, task, t("Pulls recorded: {n}.", {n: pulls.length}));
    const s0 = model.pull(run, model.PRESET.pull), st = model.wheelSteps(s0);
    if (!pulls.some(p => p.key === s0.key)) { el("p", {class: "zsa-am-note"}, task, t("Record the medium pull to open steps 1 to 3.")); return; }
    known(task, ["F = 6.0 N", t("held for 0.30 s"), t("rise and fall 0.10 s each"), "r = 0.050 m", "ω = " + fx(s0.w) + " rad/s"]);
    valued(task, "area", t("Step 1. What is the area under the force graph for the medium pull?"),
      st.area, ["right", "total", "hold", "half"], AREA_NOTES, {F: "6.0", hold: "0.30", value: st.area.right}, 11, "check-J");
    if (!ok(checks.area)) { opensWhen(task, 2, 1); return; }
    valued(task, "J", t("Step 2. The string pulls at the edge of the 5.0 cm spool. What angular impulse does it give the wheel?"),
      st.J, ["right", "diam", "divide", "nor"], J_NOTES, {area: st.area.right, value: st.J.right}, 12, "check-inertia");
    if (!ok(checks.J)) { opensWhen(task, 3, 2); return; }
    valued(task, "inertia", t("Step 3. The wheel started from rest, and the tachometer reads {w} rad/s. What is Wheel X's rotational inertia?", {w: fx(s0.w)}),
      st.inertia, ["right", "flip", "times", "sq"], I_NOTES, {J: st.J.right, w: fx(s0.w), value: st.inertia.right}, 13, "check-predict");
    if (!ok(checks.inertia)) return;
    simple(task, "predict", t("Predict: the long gentle pull (4.0 N held for 0.90 s) or the hard pull (8.0 N held for 0.40 s). Which spins Wheel X faster from rest?"),
      ["same", "hard", "long", "cant"], {same: w("Both give the same ω"), hard: w("The hard pull, because its force is twice as big"),
        long: w("The long gentle pull, because it lasts more than twice as long"), cant: w("You cannot tell without trying")}, PREDICT_NOTES, 14, "check-slope");
    const gbox = el("section", {class: "zsa-am-xcard", "aria-labelledby": "zsa-am-i-title"}, task);
    el("h3", {id: "zsa-am-i-title"}, gbox, t("Find Wheel X's rotational inertia from a graph"));
    el("p", {}, gbox, t("ΔL = Iω, so a graph of ω against angular impulse is a straight line through the origin with slope 1 ÷ I. Record at least three different pulls."));
    el("p", {class: "zsa-am-small"}, gbox, t("Pulls recorded: {n}.", {n: pulls.length}));
    if (pulls.length < 3) return;
    const f = wheelFit(), SI = model.slopeInertia(f.slope), slope = fx(f.slope) + " 1/(kg·m²)";
    valued(gbox, "slope", t("The best-fit line of ω against angular impulse has slope {s}. What is Wheel X's rotational inertia?", {s: slope}),
      SI, ["right", "slope", "times", "over"], SLOPE_NOTES, {slope, value: SI.right}, 15, "next");
    if (partDone(1)) nextPart(task, 2, t("An angular impulse, the area under a torque against time graph, changes angular momentum: τΔt = ΔL, and from rest ΔL = Iω. Next, change a turntable's rotational inertia while it spins."));
  }

  // ---- Part 2: pull in ----
  const II_NOTES = {
    right: w("Right. I = 0.0300 kg·m² + 2(0.200 kg)(0.25 m)² = {value}."),
    masses: w("That is only the two masses, 2mR². Add the turntable's own 0.0300 kg·m²."),
    one: w("There are two masses: 2mR², not mR²."),
    nosq: w("Square the distance: each mass adds mR², with R = 0.25 m.")
  };
  const WF_NOTES = {
    right: w("Right. The strings pull toward the axle, so they make no torque about it, and Iω stays the same: ω = ({Ii})(3.00 rad/s) ÷ ({If}) = {value}. The tachometer reads {meas} rad/s."),
    flip: w("Less rotational inertia means faster, not slower: I before × ω before = I after × ω after."),
    radius: w("ω does not follow R. Iω stays the same, and I includes the turntable, which does not change."),
    same: w("The strings make no torque, so angular momentum, Iω, stays the same. I got smaller, so ω must grow.")
  };
  const KIN_NOTES = {
    right: w("Right. K = ½({If})({wp} rad/s)² = {value}. Kinetic energy went up, by I before ÷ I after."),
    same: w("Angular momentum stays the same, but kinetic energy does not have to. Work it out: K = ½Iω² with the new I and ω."),
    less: w("K = ½Iω² = L² ÷ 2I. With the same L and a smaller I, K goes up, not down."),
    sq: w("K = ½Iω² = L² ÷ 2I goes up by I before ÷ I after, not by its square.")
  };
  const WORK_NOTES = {
    hand: w("Right. The masses move inward, the way the strings pull them, so the hand does positive work on them. That work becomes the extra kinetic energy, while Iω stays the same."),
    L: w("Angular momentum and energy are different quantities, and Iω did not change. Something did work on the masses."),
    motor: w("The motor let go before the masses moved. Look at what pulled the masses in."),
    axle: w("The axle has no friction here, and friction would take energy away. Look at what pulled the masses in.")
  };
  function stepPullIn(task) {
    el("p", {}, task, t("A motor spins the turntable up and lets go. Then the strings pull both masses toward the axle while it turns. Watch the tachometer."));
    el("p", {class: "zsa-am-small"}, task, t("Record the trial at 3.00 rad/s with the masses moving from 25 cm to 5 cm for steps 1 to 4. Try other trials too."));
    const P = model.PRESET;
    const row = el("div", {class: "zsa-am-row"}, task);
    button(t("Set 3.00 rad/s, 25 cm to 5 cm"), null, {"data-zsa-key": "preset:t", class: "zsa-btn zsa-am-preset"}, row, () => setTable({w0: P.w0, from: P.from, to: P.to}, "preset:t"));
    const rec = el("div", {class: "zsa-am-row"}, task);
    runButton(t("Pull the strings"), "inward", {class: "zsa-btn", "data-zsa-key": "move-task", disabled: spin && spin.phase === "moving" ? true : null}, rec, moveMasses);
    button(t("Record this trial"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-trial"}, rec, recordTrial);
    el("p", {class: "zsa-am-note", id: "zsa-am-note"}, task, say(tableNote));
    el("p", {class: "zsa-am-small"}, task, t("Trials recorded: {n}.", {n: trials.length}));
    const s0 = model.pullIn(run, P.w0, P.from, P.to), st = model.pullSteps(s0);
    if (!trials.some(s => s.w0 === P.w0 && s.from === P.from && s.to === P.to)) { el("p", {class: "zsa-am-note"}, task, t("Record the 3.00 rad/s, 25 cm to 5 cm trial to open the steps.")); return; }
    known(task, [t("turntable: 0.0300 kg·m²"), t("each mass: m = 0.200 kg"), t("R = 25 cm before, 5 cm after"), "ω₀ = 3.00 rad/s"]);
    valued(task, "ii", t("Step 1. I = I(turntable) + 2mR². What is the rotational inertia with the masses at 25 cm, before they move?"),
      st.Ii, ["right", "masses", "one", "nosq"], II_NOTES, {value: st.Ii.right}, 21, "check-wf");
    if (!ok(checks.ii)) { opensWhen(task, 2, 1); return; }
    valued(task, "wf", t("Step 2. With the masses at 5 cm, I = {If}. Nothing outside twists the turntable. What is ω after the masses move?", {If: st.If.right}),
      st.w, ["right", "flip", "radius", "same"], WF_NOTES, {Ii: st.Ii.right, If: st.If.right, value: st.w.right, meas: fx(s0.w)}, 22, "check-kin");
    if (!ok(checks.wf)) { opensWhen(task, 3, 2); return; }
    const ksrc = {right: model.joules(st.Kf), same: model.joules(st.Ki), less: model.joules(st.Ki / st.factor), sq: model.joules(st.Ki * st.factor * st.factor)};
    valued(task, "kin", t("Step 3. Before the masses moved, K = ½Iω² = {Ki}. Use your ω from step 2. What is the kinetic energy after?", {Ki: model.joules(st.Ki)}),
      ksrc, ["right", "same", "less", "sq"], KIN_NOTES, {If: st.If.right, wp: fx(st.wp), value: ksrc.right}, 23, "check-work");
    if (!ok(checks.kin)) { opensWhen(task, 4, 3); return; }
    simple(task, "work", t("Step 4. Where did the extra kinetic energy come from?"), ["hand", "L", "motor", "axle"],
      {hand: w("The hand pulling the strings did work on the masses as they moved in"), L: w("Some angular momentum turned into kinetic energy"),
        motor: w("The motor kept turning the turntable"), axle: w("Friction in the axle added energy")}, WORK_NOTES, 24, "next");
    if (partDone(2)) nextPart(task, 3, t("With no torque from outside, Iω stays the same: less rotational inertia means faster turning, as when a skater pulls in their arms, and the work of pulling in raises the kinetic energy. Next, drop a ring onto a spinning turntable."));
  }

  // ---- Part 3: drop a ring ----
  const L_NOTES = {
    right: w("Right. L = I(turntable) × ω₀ = (0.0300 kg·m²)(6.00 rad/s) = {value}. The ring is not turning yet, so it adds nothing."),
    both: w("The ring is not turning before it lands, so it has no angular momentum yet. Use only the turntable's I."),
    energy: w("That is ½Iω², the kinetic energy, in joules. Angular momentum is Iω."),
    ring: w("That is the ring's I times ω₀, but the ring is not turning before it lands. Use the turntable's I.")
  };
  const WA_NOTES = {
    right: w("Right. (0.0300 + 0.0150) kg·m² × ω = {L}, so ω = {value}. The tachometer reads {meas} rad/s."),
    ratio: w("After the drop both turn together, so divide L by the total I, 0.0300 + 0.0150 kg·m²."),
    half: w("ω halves only when the ring's I equals the turntable's. Divide L by the total I."),
    same: w("The turntable has to speed the ring up, so it slows down. Divide L by the total I.")
  };
  const LOST_NOTES = {
    lost: w("Right. K before = ½(0.0300)(6.00)² = {Ki} J and after = ½(0.0450)({wp})² = {Kf} J. Friction while the ring slid turned {lost} J into thermal energy."),
    none: w("Angular momentum is conserved here, but kinetic energy is not: while the ring slides, friction turns some of it into thermal energy. Work out ½Iω² before and after."),
    all: w("The two still turn after the drop, so they still have kinetic energy. Subtract K after from K before."),
    final: w("That is the kinetic energy after the drop. The loss is K before minus K after.")
  };
  const RINGX_NOTES = {
    right: w("Right. (0.0300)(6.00) = (0.0300 + I)({w}), so I = 0.0300 × (6.00 − {w}) ÷ {w} = {value}."),
    flip: w("That is upside down. Solve (0.0300)(6.00) = (0.0300 + I)({w}) for I."),
    over: w("Divide by the final ω, {w} rad/s, not by 6.00 rad/s: I = 0.0300 × (6.00 − ω) ÷ ω."),
    total: w("That is the turntable and the ring together. Subtract the turntable's 0.0300 kg·m².")
  };
  function stepDrop(task) {
    el("p", {}, task, t("The rail is off. Spin the turntable up, then drop a ring that is not turning onto it. The ring slides at first, and friction makes the two turn together."));
    el("p", {class: "zsa-am-small"}, task, t("Record Ring A at 6.00 rad/s for steps 1 to 3, then Ring X at 6.00 rad/s for step 4."));
    const P = model.PRESET;
    const row = el("div", {class: "zsa-am-row"}, task);
    button(t("Set Ring A at 6.00 rad/s"), null, {"data-zsa-key": "preset:a", class: "zsa-btn zsa-am-preset"}, row, () => setRing({key: "A", w0: P.drop}, "preset:a"));
    button(t("Set Ring X at 6.00 rad/s"), null, {"data-zsa-key": "preset:x", class: "zsa-btn zsa-am-preset"}, row, () => setRing({key: "X", w0: P.ringx}, "preset:x"));
    const rec = el("div", {class: "zsa-am-row"}, task);
    const busy = !!(fall && (fall.phase === "falling" || fall.phase === "sliding"));
    runButton(t("Drop the ring"), "drop", {class: "zsa-btn", "data-zsa-key": "drop-task", disabled: busy ? true : null}, rec, dropRing);
    button(t("Record this drop"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-drop"}, rec, recordDrop);
    el("p", {class: "zsa-am-note", id: "zsa-am-note"}, task, say(dropNote));
    el("p", {class: "zsa-am-small"}, task, t("Drops recorded: {n}.", {n: drops.length}));
    const a = model.drop(run, "A", P.drop), st = model.dropSteps(a);
    if (!drops.some(d => d.key === "A" && d.w0 === P.drop)) { el("p", {class: "zsa-am-note"}, task, t("Record Ring A at 6.00 rad/s to open steps 1 to 3.")); return; }
    known(task, [t("turntable: 0.0300 kg·m²"), t("Ring A: 0.0150 kg·m², not turning"), "ω₀ = 6.00 rad/s"]);
    valued(task, "L", t("Step 1. Before the drop only the turntable turns. What is the angular momentum before the ring lands?"),
      st.L, ["right", "both", "energy", "ring"], L_NOTES, {value: st.L.right}, 31, "check-wa");
    if (!ok(checks.L)) { opensWhen(task, 2, 1); return; }
    valued(task, "wa", t("Step 2. The friction between the ring and the turntable acts inside the system, so L stays the same. What ω do they share?"),
      st.w, ["right", "ratio", "half", "same"], WA_NOTES, {L: st.L.right, value: st.w.right, meas: fx(a.w)}, 32, "check-lost");
    if (!ok(checks.wa)) { opensWhen(task, 3, 2); return; }
    const kv = {Ki: fx(st.Ki), Kf: fx(st.Kf), lost: fx(st.lost), wp: fx(st.wp)};
    simple(task, "lost", t("Step 3. How much kinetic energy did the turntable and ring lose when the ring landed?"), ["lost", "none", "all", "final"],
      {lost: w("{lost} J: from {Ki} J to {Kf} J"), none: w("None: kinetic energy is conserved, like angular momentum"), all: w("{Ki} J: all of it"), final: w("{Kf} J")},
      LOST_NOTES, 33, "check-ringx", kv);
    if (!ok(checks.lost)) return;
    const gbox = el("section", {class: "zsa-am-xcard", "aria-labelledby": "zsa-am-x-title"}, task);
    el("h3", {id: "zsa-am-x-title"}, gbox, t("Find Ring X's rotational inertia"));
    const x = model.drop(run, "X", P.ringx), sx = model.ringSteps(x);
    if (!drops.some(d => d.key === "X" && d.w0 === P.ringx)) { el("p", {class: "zsa-am-note"}, gbox, t("Record Ring X at 6.00 rad/s to open step 4.")); return; }
    valued(gbox, "ringx", t("Step 4. Ring X was dropped on the turntable at 6.00 rad/s, and the tachometer reads {w} rad/s. What is Ring X's rotational inertia?", {w: fx(x.w)}),
      sx, ["right", "flip", "over", "total"], RINGX_NOTES, {w: fx(x.w), value: sx.right}, 34, "next");
    if (partDone(3)) nextPart(task, 4, t("In a rotational collision the total angular momentum stays the same, but kinetic energy is lost to thermal energy while the objects slide. Next, explain what pulling the masses in conserves."));
  }

  // ---- Part 4: claim, evidence and reasoning ----
  function spec() {
    const P = model.PRESET, p = model.pullIn(run, P.w0, P.from, P.to);
    return {
      claim: {text: w("When the strings pulled the masses in, the turntable's angular momentum {L} and its kinetic energy {K}."), fixed: {},
        blanks: {L: [["same", w("stayed the same")], ["up", w("increased")], ["down", w("decreased")]],
          K: [["up", w("increased")], ["same", w("stayed the same")], ["down", w("decreased")]]}},
      evidence: {text: w("In the trial at 3.00 rad/s, Iω was {Li} before the pull and {Lf} after, and ½Iω² went from {Ki} to {Kf}."),
        fixed: {Li: model.mom(p.Li), Ki: model.joules(p.Ki)},
        blanks: {Lf: [["right", model.mom(p.Lf)], ["up", model.mom(p.Li * p.Ii / p.If)], ["down", model.mom(p.Li * p.If / p.Ii)]],
          Kf: [["right", model.joules(p.Kf)], ["same", model.joules(p.Ki)], ["down", model.joules(p.Ki * p.If / p.Ii)]]}},
      reasoning: {text: w("The strings pull each mass straight toward the axle, so they make {torque} about it, and Iω cannot change. Moving the masses in makes I {I}, so ω {w}. The hand pulling the strings does {work} on the masses, and that raises the kinetic energy."),
        fixed: {},
        blanks: {torque: [["none", w("no torque")], ["spin", w("a torque that speeds it up")], ["slow", w("a torque that slows it down")]],
          I: [["smaller", w("smaller")], ["larger", w("larger")], ["same", w("no different")]],
          w: [["up", w("goes up")], ["down", w("goes down")], ["same", w("stays the same")]],
          work: [["positive", w("positive work")], ["none", w("no work")], ["negative", w("negative work")]]},
        right: {torque: "none", I: "smaller", w: "up", work: "positive"}}
    };
  }
  const BLANK_NAMES = {L: w("Word bank: angular momentum"), K: w("Word bank: kinetic energy"), Lf: w("Word bank: Iω after the pull"),
    Kf: w("Word bank: ½Iω² after the pull"), torque: w("Word bank: the strings' torque"), I: w("Word bank: the rotational inertia"),
    w: w("Word bank: the angular velocity"), work: w("Word bank: the hand's work")};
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
  const REASON_NOTES = {torque: w("A force that points straight at the axle has no lever arm, so its torque about the axle is zero."),
    I: w("I = I(turntable) + 2mR², and R got smaller."),
    w: w("Iω stays the same, so when I gets smaller, ω must get bigger."),
    work: w("The masses move the way the strings pull them, so the strings do positive work. That is where the extra kinetic energy comes from.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["L", "K"])) res.claim = {ok: false, text: w("Choose a word for both blanks in the claim.")};
    else if (p.L !== "same") res.claim = {ok: false, text: w("Look at Iω before and after in part 2: did it change?")};
    else res.claim = p.K === "up" ? {ok: true} : {ok: false, text: w("Look at ½Iω² before and after in part 2: the turntable spun faster with less rotational inertia.")};
    if (missing(["Lf", "Kf"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else if (p.Lf !== "right") res.evidence = {ok: false, text: w("Iω after = I after × the tachometer reading after the pull, 0.0310 kg·m² × ω.")};
    else res.evidence = p.Kf === "right" ? {ok: true} : {ok: false, text: w("Use ½Iω² with I after and the tachometer reading after the pull.")};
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
    const box = el("section", {class: "zsa-am-builder", "aria-labelledby": "zsa-am-cer-title"}, parent);
    el("h3", {id: "zsa-am-cer-title"}, box, t("What stays the same when the masses are pulled in?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-am-cer"}, box);
      const h = el("p", {class: "zsa-am-cer-head"}, sec);
      el("span", {class: "zsa-am-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-am-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-am-cer-mark zsa-am-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-am-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, isNumber(text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-am", legend: t(BLANK_NAMES[name]), name: "zsa-am-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-am-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-am-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench."));
    builder(task);
    if (!partDone(4)) return;
    const box = el("div", {class: "zsa-am-done"}, task);
    el("p", {}, box, t("An angular impulse changes angular momentum: τΔt = ΔL. With no torque from outside, angular momentum stays the same, so pulling mass in speeds a turntable up and a dropped ring slows it down. Kinetic energy does not have to stay the same."));
    el("p", {class: "zsa-am-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-am", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-am-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Angular Momentum Lab")], [t("Run number (seed)"), String(seed)]];
    const show = areaShown();
    pulls.forEach(p => rows.push([t(PULL_NAMES[p.key]), "F = " + fx(p.F, 2) + " N, " + t("held for {hold} s", {hold: fx(p.hold, 2)}) +
      (show ? ", " + fx(p.area) + " N·s, " + fx(p.J) + " N·m·s" : "") + ", ω = " + fx(p.w) + " rad/s"]));
    rows.push([t("Wheel X's rotational inertia (medium pull)"), ok(checks.inertia) ? model.wheelSteps(model.pull(run, model.PRESET.pull)).inertia.right : kit.BLANK]);
    const f = wheelFit();
    rows.push([t("Wheel X's rotational inertia (from the slope)"), ok(checks.slope) && f ? model.slopeInertia(f.slope).right : kit.BLANK]);
    trials.forEach((s, i) => rows.push([t("Trial {n}", {n: i + 1}),
      t("ω₀ = {w0} rad/s, masses from {from} cm to {to} cm, ω after = {w} rad/s", {w0: fx(s.w0), from: s.from, to: s.to, w: fx(s.w)})]));
    drops.forEach(d => rows.push([t(RING_NAMES[d.key]), t("ω₀ = {w0} rad/s, ω after = {w} rad/s", {w0: fx(d.w0), w: fx(d.w)})]));
    rows.push([t("Ring X's rotational inertia"), ok(checks.ringx) ? model.ringSteps(model.drop(run, "X", model.PRESET.ringx)).right : kit.BLANK]);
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
    kit.relink(root, i18n, ["zsa-am-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-am:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing, opens the question's part and sets
  // the pull, the turntable or the ring to the question's settings. Work already done in that run is kept. Nothing
  // is pulled, dropped or recorded and no answer is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    const was = [wheel.pull, tt.w0, tt.from, tt.to, ring.key, ring.w0].join();
    if (s.pull) wheel.pull = s.pull === "cp" ? run.cpull : s.pull;
    if (s.w0) tt.w0 = s.w0 === "cw0" ? run.cw0 : s.w0;
    if (s.from) tt.from = s.from === "cfrom" ? run.cfrom : s.from;
    if (s.to) tt.to = s.to === "cto" ? run.cto : s.to;
    if (s.ring) ring.key = s.ring;
    if (s.drop) ring.w0 = s.drop === "cdrop" ? run.cdrop : s.drop;
    // Keep a pull, trial or drop that already used these settings ("Use the same pull"); clear the bench that changed.
    const now = [wheel.pull, tt.w0, tt.from, tt.to, ring.key, ring.w0].join().split(","), before = was.split(",");
    if (now[0] !== before[0]) { tug = null; wheelNote = null; turn.wheel = 0; }
    if (now.slice(1, 4).join() !== before.slice(1, 4).join()) { spin = null; tableNote = null; turn.table = 0; }
    if (now.slice(4).join() !== before.slice(4).join()) { fall = null; dropNote = null; turn.ring = 0; }
    render();
  }
  root.addEventListener("zsa-am:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
