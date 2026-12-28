(function () {
  "use strict";
  // Fluid Flow Lab: the page. Two benches:
  //   The pipe bench: a pump pushes water through a clear pipe, 4.0 cm across, with a narrow section (4.0, 3.0 or 2.0
  //   cm, or the seeded Pipe X) and out into a tank. Tracer specks show the water's speed, a pulse of dye is timed by
  //   two pairs of light gates 20.0 cm apart, and two open standpipes show the pressure in the wide pipe and in the
  //   narrow section.
  //   The tank bench: an open tank with a hole in its side 0.50 m above the floor. The water depth above the hole is
  //   held steady; a speed gate reads the exit speed, and the jet lands on a floor ruler.
  // Four parts:
  //   Part 1, Flow and pipe size: continuity (A₁v₁ = A₂v₂), then the diameter of Pipe X from two dye times.
  //   Part 2, Speed and pressure: the standpipes, P₁ − P₂ = ρgΔh, Bernoulli from the dye speeds, a factor of change.
  //   Part 3, Water leaving a tank: Torricelli's v = √(2gh), graphs of v and v² against h, g from the slope.
  //   Part 4, Explain it: a claim, evidence and reasoning builder (word banks) on the lower standpipe.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same Pipe X and the same tank readings.
  // The animation only shows what the numbers say: every reading is also in the readouts and the tables, and with
  // reduced motion the scene is drawn still.
  const root = document.querySelector('[data-zsa-activity="fluid-flow-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-ff:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ff:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-ff-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/physics-1/unit-8-fluids/8-4-fluids-and-conservation-laws/";
  const ACTIVITY = "https://activities.zornscience.org/fluid-flow-lab/";
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-ff-runbar", "zsa-ff-track", "zsa-ff-bench", "zsa-ff-task", "zsa-ff-live", "zsa-ff-check"]);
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
    drop: "M12 3c3.5 4.6 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.4 6-11z",
    valve: "M4 12h16M12 4v8M8 4h8"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-ff-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
    const p = el("p", {class: "zsa-ff-feedback zsa-ff-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-ff-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }
  const num2 = x => x.toFixed(2);

  // ---- State ----
  // flow: the pump's flow rate (L/s) and the narrow section (a diameter in cm, or "x" for Pipe X). dye: the last dye
  // pulse (the settings it was released at, and whether it has finished). trials: part 1's recorded pipe trials. xread:
  // the last Pipe X reading the part 1 steps use. tank: the depth (cm) and whether the hole is open. drains: part 3's
  // recorded depths. Everything else is the student's answers.
  let seed, run, part = 1, confirmNew = false;
  let flow = {q: 0.40, d: 4.0}, dye = null, pipeNote = null, tank = {h: 40, open: false}, tankNote = null, graph = "v";
  let trials, xread, drains, checks, cer;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    trials = []; xread = null; drains = [];
    checks = {halve: blankAnswer(), double: blankAnswer(), xv1: blankAnswer(), xv2: blankAnswer(), xd: blankAnswer(),
      lower: blankAnswer(), dp: blankAnswer(), bern: blankAnswer(), factor: blankAnswer(),
      linear: blankAnswer(), g: blankAnswer(), four: blankAnswer(), oil: blankAnswer()};
    cer = {picks: {}, result: null};
    dye = null; pipeNote = null; tank.open = false; tankNote = null;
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
  const diam = () => flow.d === "x" ? run.x : flow.d;
  const reading = () => model.pipe(flow.q, diam());
  const measured = () => !!(dye && dye.done && dye.q === flow.q && dye.d === flow.d);
  const trialsReady = () => {
    const known = trials.filter(r => r.d !== "x");
    return known.length >= 3 && model.FLOWS.some(q => new Set(known.filter(r => r.q === q).map(r => r.d)).size >= 2);
  };
  const partDone = n => n === 1 ? ["halve", "double", "xv1", "xv2", "xd"].every(k => ok(checks[k]))
    : n === 2 ? ["lower", "dp", "bern", "factor"].every(k => ok(checks[k]))
      : n === 3 ? ["linear", "g", "four", "oil"].every(k => ok(checks[k]))
        : !!(cer.result && cer.result.all);
  const sectionName = d => d === "x" ? t("Pipe X") : t("{d} cm", {d: d.toFixed(1)});
  const qText = q => num2(q) + " L/s";

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-ff-barinfo"}, bar);
    el("p", {class: "zsa-ff-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-ff-barmeta"}, info, t("Every run has its own Pipe X and its own speed gate readings."));
    const side = el("div", {class: "zsa-ff-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-ff-confirm", id: "zsa-ff-confirm"}, side, t("A new run gives a new Pipe X and clears your trials and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-ff-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const work = trials.length || drains.length || Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length;
        if (!work) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. Pipe X is new, and your trials and answers are cleared."));
    $("task-title").focus();
  }

  // ---- Progress track: four parts, each a button ----
  const PARTS = {1: w("Flow and pipe size"), 2: w("Speed and pressure"), 3: w("Water leaving a tank"), 4: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-ff-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-ff-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-ff-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-ff-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    tank.open = false; pipeNote = null; tankNote = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Animation ----
  // One loop moves whatever the scene on the page has: tracer specks and dye in the pipe, the pump's impeller, and the
  // droplets in the jet. The scene keeps its moving parts in `anim`; drawing a new scene replaces them. With reduced
  // motion nothing moves and a released dye pulse finishes at once.
  let anim = null, frame = 0, last = 0;
  function loop(now) {
    frame = 0;
    if (!anim || !anim.node.isConnected) { anim = null; return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    anim.step(dt);
    frame = requestAnimationFrame(loop);
  }
  function startLoop() { if (!frame && anim && !reduced()) { last = 0; frame = requestAnimationFrame(loop); } }

  // ---- The pipe bench drawing ----
  // Drawn 760 by 420. The pipe's center line is at y = 300. Lengths along the pipe are 8 px per cm (the gates in each
  // pair are 160 px apart, 20.0 cm), heights in the standpipes 6 px per cm. The pipe's thickness is drawn larger than to
  // scale so the narrowing is easy to see. The animation runs 5 times slower than real time; the timers show real time.
  const P = {cy: 300, bench: 400, x0: 74, xa: 300, xb: 350, xc: 560, xd: 610, xe: 706, r1: 34, gates: [110, 270, 375, 535], stand: [190, 455], px: 6, slow: 5};
  const radiusAt = (x, r2) => {
    const ease = s => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, s)));
    if (x < P.xa) return P.r1;
    if (x < P.xb) return P.r1 + (r2 - P.r1) * ease((x - P.xa) / (P.xb - P.xa));
    if (x < P.xc) return r2;
    if (x < P.xd) return r2 + (P.r1 - r2) * ease((x - P.xc) / (P.xd - P.xc));
    return P.r1;
  };
  function pipeOutline(r2, side) {
    let d = "";
    for (let x = P.x0; x <= P.xe; x += 4) d += (d ? " L" : "M") + x + " " + (P.cy + side * radiusAt(x, r2)).toFixed(1);
    return d;
  }
  function pipeScene() {
    const r = reading(), r2 = P.r1 * diam() / model.D1, on = true;
    const parts = [t("A pump pushes water at {q} through a clear pipe 4.0 cm across. Its narrow section is {section}.", {q: qText(flow.q), section: flow.d === "x" ? t("Pipe X, of unknown size") : t("{d} cm across", {d: flow.d.toFixed(1)})})];
    parts.push(t("Tracer specks move faster in the narrow section."));
    parts.push(t("The standpipe over the wide pipe holds water {h1} cm high, and the one over the narrow section holds water {h2} cm high.", {h1: model.cm1(r.h1), h2: model.cm1(r.h2)}));
    if (measured()) parts.push(t("The dye took {t1} s to pass the wide pipe's gates and {t2} s to pass the narrow section's gates.", {t1: model.fix(r.t1, 3), t2: model.fix(r.t2, 3)}));
    return {r, r2, on, title: parts.join(" ")};
  }
  function drawPipeScene(box) {
    const s = pipeScene(), r = s.r, r2 = s.r2;
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-ff-scene", role: "img", "aria-labelledby": "zsa-ff-scene-title"}, box);
    svg("title", {id: "zsa-ff-scene-title"}, pic, s.title);
    const defs = svg("defs", {}, pic);
    const grad = (id, stops, x2, y2) => { const g = svg("linearGradient", {id, x1: 0, y1: 0, x2: x2 || 0, y2: y2 === undefined ? 1 : y2}, defs); stops.forEach(([o, c, a]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": a === undefined ? 1 : a}, g)); };
    const cloud = svg("radialGradient", {id: "zsa-ff-cloud"}, defs);
    [[0, "#ff4fb0", 0.9], [0.55, "#ff3ea5", 0.55], [1, "#ff3ea5", 0]].forEach(([o, c, a]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": a}, cloud));
    grad("zsa-ff-wall", [[0, "#1b2840"], [1, "#0e1626"]]);
    grad("zsa-ff-water", [[0, "#5fb4ff"], [0.45, "#2f86e6"], [1, "#1a56b0"]]);
    grad("zsa-ff-col", [[0, "#4aa3f5"], [1, "#2b77d6"]], 1, 0);
    grad("zsa-ff-steel", [[0, "#cfd8e3"], [0.5, "#8d9bb0"], [1, "#5b6a80"]]);
    grad("zsa-ff-bench", [[0, "#4a3a2a"], [1, "#2e2418"]]);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#zsa-ff-wall)"}, pic);
    // Faint tiles on the wall
    for (let x = 0; x < 760; x += 40) svg("path", {d: "M" + x + " 0V" + P.bench, stroke: "#ffffff", "stroke-opacity": 0.03}, pic);
    svg("rect", {x: 0, y: P.bench, width: 760, height: 470 - P.bench, fill: "url(#zsa-ff-bench)"}, pic);
    svg("rect", {x: 0, y: P.bench, width: 760, height: 4, fill: "#6b5640"}, pic);

    // The ruler behind the standpipes: 0 cm at the pipe's center line, up to 45 cm.
    const rx = 222;
    svg("rect", {x: rx - 4, y: P.cy - 45 * P.px - 6, width: 30, height: 45 * P.px + 12, rx: 3, fill: "#f6e7b8", stroke: "#b8a26a"}, pic);
    for (let c = 0; c <= 45; c++) {
      const y = P.cy - c * P.px, len = c % 10 === 0 ? 14 : c % 5 === 0 ? 10 : 5;
      svg("path", {d: `M${rx - 4} ${y}h${len}`, stroke: "#5a4a20", "stroke-width": c % 5 === 0 ? 1.4 : 0.8}, pic);
      if (c % 10 === 0) svg("text", {x: rx + 22, y: y + 4, "text-anchor": "end", class: "zsa-ff-svgtiny", fill: "#3d3110", "aria-hidden": "true"}, pic, String(c));
    }
    svg("text", {x: rx + 11, y: P.cy - 45 * P.px - 12, "text-anchor": "middle", class: "zsa-ff-svgtiny", fill: "#e2e8f0", "aria-hidden": "true"}, pic, "cm");

    // The outlet tank on the right, its water held at 40.0 cm.
    const ty = P.cy - model.LEVEL * P.px;
    svg("rect", {x: 700, y: 30, width: 56, height: P.bench - 30, rx: 4, fill: "#dbe8f5", "fill-opacity": 0.12, stroke: "#c9d6e6", "stroke-width": 2}, pic);
    svg("rect", {x: 702, y: ty, width: 52, height: P.bench - 2 - ty, fill: "url(#zsa-ff-water)", opacity: 0.85}, pic);
    const wave = svg("path", {d: `M702 ${ty} q13 -3 26 0 t26 0`, stroke: "#bfe3ff", "stroke-width": 2, fill: "none"}, pic);
    svg("text", {x: 728, y: 22, "text-anchor": "middle", class: "zsa-ff-svgtiny", fill: "#e2e8f0", "aria-hidden": "true"}, pic, t("Tank"));

    // The pipe: glass walls with water inside.
    const top = pipeOutline(r2, -1), bottom = pipeOutline(r2, 1);
    svg("path", {d: top + " L" + bottom.slice(1).split(" L").reverse().join(" L") + " Z", fill: "url(#zsa-ff-water)"}, pic);
    // Streamlines: where the tracer specks run.
    const LANES = [-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78];
    LANES.forEach(f => {
      let d = "";
      for (let x = P.x0; x <= P.xe; x += 6) d += (d ? " L" : "M") + x + " " + (P.cy + f * radiusAt(x, r2)).toFixed(1);
      svg("path", {d, stroke: "#dff1ff", "stroke-opacity": 0.16, fill: "none", "stroke-width": 1}, pic);
    });
    const specks = svg("g", {class: "zsa-ff-specks", "aria-hidden": "true"}, pic);
    const dyeG = svg("g", {class: "zsa-ff-dye", "aria-hidden": "true"}, pic);
    svg("path", {d: top, stroke: "#e6f1ff", "stroke-width": 3, fill: "none"}, pic);
    svg("path", {d: bottom, stroke: "#e6f1ff", "stroke-width": 3, fill: "none"}, pic);
    svg("path", {d: pipeOutline(r2, -0.82), stroke: "#ffffff", "stroke-opacity": 0.35, "stroke-width": 2, fill: "none"}, pic);

    // The light gates: a post above and below the pipe with a red beam across it. Each pair is 20.0 cm apart.
    const gateLeds = [];
    P.gates.forEach((gx, i) => {
      const rr = radiusAt(gx, r2);
      svg("rect", {x: gx - 4, y: P.cy - rr - 22, width: 8, height: 18, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
      svg("rect", {x: gx - 4, y: P.cy + rr + 4, width: 8, height: 18, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
      svg("path", {d: `M${gx} ${P.cy - rr - 4}V${P.cy + rr + 4}`, stroke: "#ff4d4d", "stroke-width": 1.5, "stroke-dasharray": "3 3", opacity: 0.8}, pic);
      gateLeds.push(svg("circle", {cx: gx, cy: P.cy - rr - 26, r: 4, fill: "#7f1d1d", stroke: "#fca5a5", "stroke-width": 1}, pic));
      void i;
    });
    [[P.gates[0], P.gates[1]], [P.gates[2], P.gates[3]]].forEach(([a, b]) => {
      const y = P.cy + P.r1 + 36;
      svg("path", {d: `M${a} ${y}H${b}M${a} ${y - 5}v10M${b} ${y - 5}v10`, stroke: "#cbd5e1", "stroke-width": 1.5}, pic);
      svg("text", {x: (a + b) / 2, y: y - 6, "text-anchor": "middle", class: "zsa-ff-svgtiny", fill: "#e2e8f0", "aria-hidden": "true"}, pic, "20.0 cm");
    });

    // The standpipes: open glass tubes over the wide pipe and over the narrow section.
    const cols = [];
    [[P.stand[0], r.h1, "h₁"], [P.stand[1], r.h2, "h₂"]].forEach(([sx, h, label], i) => {
      const base = P.cy - radiusAt(sx, r2), yTop = P.cy - h * P.px;
      svg("rect", {x: sx - 8, y: 24, width: 16, height: base - 24, rx: 3, fill: "#e6f1ff", "fill-opacity": 0.1, stroke: "#dbeafe", "stroke-width": 2}, pic);
      const col = svg("rect", {x: sx - 6, y: yTop, width: 12, height: base - yTop + 2, fill: "url(#zsa-ff-col)"}, pic);
      const men = svg("path", {d: `M${sx - 6} ${yTop} Q${sx} ${yTop + 4} ${sx + 6} ${yTop}`, stroke: "#bfe3ff", "stroke-width": 2, fill: "none"}, pic);
      cols.push({col, men, sx, yTop});
      svg("path", {d: sx < rx ? `M${sx + 9} ${yTop}H${rx - 6}` : `M${rx + 28} ${yTop}H${sx - 9}`, stroke: "#fde68a", "stroke-width": 1, "stroke-dasharray": "4 3", opacity: 0.8}, pic);
      svg("text", {x: sx - 14, y: yTop - 7, "text-anchor": "end", class: "zsa-ff-svglabel", fill: "#fde68a", "aria-hidden": "true"}, pic, label + " = " + model.cm1(h) + " cm");
      void i;
    });
    // Δh between the two water tops
    const y1 = P.cy - r.h1 * P.px, y2 = P.cy - r.h2 * P.px;
    if (r.dh >= 0.3) {
      svg("path", {d: `M${P.stand[1] + 22} ${y1}V${y2}M${P.stand[1] + 16} ${y1}h12M${P.stand[1] + 16} ${y2}h12`, stroke: "#fbbf24", "stroke-width": 2}, pic);
      svg("text", {x: P.stand[1] + 30, y: (y1 + y2) / 2 + 5, class: "zsa-ff-svglabel", fill: "#fbbf24", "aria-hidden": "true"}, pic, "Δh = " + model.cm1(r.dh) + " cm");
    }
    svg("path", {d: `M${P.stand[0]} ${y1}H${P.stand[1] + 20}`, stroke: "#fde68a", "stroke-width": 1, "stroke-dasharray": "2 4", opacity: 0.5}, pic);

    // Speed arrows: length 60 px per m/s.
    [[P.gates[0] + 6, r.v1, "v₁"], [P.gates[2] + 6, r.v2, "v₂"]].forEach(([x, v, label]) => {
      const len = Math.max(10, Math.min(150, 60 * v));
      svg("path", {d: `M${x} ${P.cy}h${len.toFixed(1)}`, stroke: "#fde047", "stroke-width": 4, "stroke-linecap": "round"}, pic);
      svg("path", {d: `M${(x + len + 8).toFixed(1)} ${P.cy}l-11 -7v14Z`, fill: "#fde047"}, pic);
      svg("text", {x: x + 2, y: P.cy - 8, class: "zsa-ff-svgsmall", fill: "#fef9c3", "aria-hidden": "true"}, pic, label);
    });
    // The narrow section's label
    svg("text", {x: (P.gates[2] + P.gates[3]) / 2, y: P.cy + P.r1 + 60, "text-anchor": "middle", class: "zsa-ff-svglabel", fill: "#e2e8f0", "aria-hidden": "true"}, pic,
      flow.d === "x" ? t("Pipe X: ? cm") : t("Narrow section: {d} cm", {d: flow.d.toFixed(1)}));
    svg("text", {x: (P.gates[0] + P.gates[1]) / 2, y: P.cy + P.r1 + 60, "text-anchor": "middle", class: "zsa-ff-svglabel", fill: "#e2e8f0", "aria-hidden": "true"}, pic, t("Wide pipe: 4.0 cm"));

    // The pump, with its impeller.
    svg("rect", {x: 6, y: 250, width: 70, height: 100, rx: 12, fill: "url(#zsa-ff-steel)", stroke: "#1e293b", "stroke-width": 2}, pic);
    svg("circle", {cx: 41, cy: 300, r: 24, fill: "#1e293b", stroke: "#94a3b8", "stroke-width": 2}, pic);
    const blades = svg("g", {"aria-hidden": "true"}, pic);
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; svg("path", {d: `M41 300L${(41 + 20 * Math.cos(a)).toFixed(1)} ${(300 + 20 * Math.sin(a)).toFixed(1)}`, stroke: "#7dd3fc", "stroke-width": 3, "stroke-linecap": "round"}, blades); }
    svg("circle", {cx: 41, cy: 300, r: 4, fill: "#e2e8f0"}, pic);
    svg("text", {x: 41, y: 244, "text-anchor": "middle", class: "zsa-ff-svgtiny", fill: "#e2e8f0", "aria-hidden": "true"}, pic, t("Pump"));
    // Display: the flow rate
    svg("rect", {x: 548, y: 406, width: 150, height: 58, rx: 8, fill: "#0b1220", stroke: "#475569"}, pic);
    svg("text", {x: 558, y: 424, class: "zsa-ff-svgtiny", fill: "#94a3b8", "aria-hidden": "true"}, pic, t("Flow rate, Q"));
    svg("text", {x: 558, y: 455, class: "zsa-ff-lcd", fill: "#5eead4", "aria-hidden": "true"}, pic, qText(flow.q));
    // Display: the gate timers
    const timer = (x, label, value) => {
      svg("rect", {x: x - 66, y: 412, width: 132, height: 44, rx: 7, fill: "#0b1220", stroke: "#475569"}, pic);
      svg("text", {x: x - 56, y: 440, class: "zsa-ff-svgsmall", fill: "#94a3b8", "aria-hidden": "true"}, pic, label);
      return svg("text", {x: x + 58, y: 441, "text-anchor": "end", class: "zsa-ff-lcdsmall", fill: "#5eead4", "aria-hidden": "true"}, pic, value);
    };
    const shown = measured();
    const tA = timer((P.gates[0] + P.gates[1]) / 2, "t₁", shown ? model.fix(r.t1, 3) + " s" : "--- s");
    const tB = timer((P.gates[2] + P.gates[3]) / 2, "t₂", shown ? model.fix(r.t2, 3) + " s" : "--- s");
    svg("text", {x: 590, y: 22, "text-anchor": "middle", class: "zsa-ff-svgtiny", fill: "#e2e8f0", "aria-hidden": "true"}, pic, t("Slow motion (5×)"));

    // ---- Moving parts ----
    // Specks: evenly spaced along each streamline in the wide pipe. Each moves at the local speed, so they spread out
    // in the narrow section: the same number pass each point every second.
    const v1 = r.v1, scale = 800 / P.slow; // px per second for 1 m/s
    const vAt = x => v1 * Math.pow(P.r1 / radiusAt(x, r2), 2);
    const rand = model.random((seed + 77) >>> 0);
    const dots = [];
    LANES.forEach(f => {
      for (let x = P.x0 + rand() * 24; x < P.xe; ) {
        const c = svg("circle", {r: 2.1, fill: "#ffffff", opacity: 0.78}, specks);
        dots.push({c, f, x});
        x += 24 * vAt(x) / v1;
      }
    });
    const place = d => { d.c.setAttribute("cx", d.x.toFixed(1)); d.c.setAttribute("cy", (P.cy + d.f * radiusAt(d.x, r2)).toFixed(1)); };
    dots.forEach(place);
    // The dye: a cloud of magenta specks released at the pump.
    const blob = [];
    const dyeing = dye && dye.q === flow.q && dye.d === flow.d;
    const haze = dyeing ? svg("ellipse", {rx: 22, ry: P.r1 * 0.8, fill: "url(#zsa-ff-cloud)"}, dyeG) : null;
    if (dyeing) {
      const r3 = model.random((seed + 991) >>> 0);
      for (let k = 0; k < 26; k++) blob.push({c: svg("circle", {r: 3.2, fill: "#ff3ea5", opacity: 0.85}, dyeG), f: (r3() * 2 - 1) * 0.9, dx: r3() * 22 - 11});
    }
    const dyeAt = x => {
      blob.forEach(b => { b.x = x + b.dx; place(b); b.c.setAttribute("visibility", b.x < P.xe - 2 ? "visible" : "hidden"); });
      // The cloud fills the pipe, so it narrows with the pipe.
      if (haze) { const rr = radiusAt(x, r2); haze.setAttribute("cx", x.toFixed(1)); haze.setAttribute("cy", P.cy); haze.setAttribute("ry", (rr * 0.85).toFixed(1));
        haze.setAttribute("visibility", x < P.xe - 2 ? "visible" : "hidden"); }
    };
    if (dyeing && dye.done) dyeAt(dye.x);
    const leds = () => { const x = dyeing ? dye.x : -99; gateLeds.forEach((l, i) => l.setAttribute("fill", Math.abs(x - P.gates[i]) < 14 ? "#22c55e" : "#7f1d1d")); };
    leds();
    let spin = 0, ripple = 0;
    anim = {node: pic, step(dt) {
      dots.forEach(d => { d.x += vAt(d.x) * scale * dt; if (d.x > P.xe) d.x = P.x0 + (d.x - P.xe); place(d); });
      spin += dt * flow.q * 18; blades.setAttribute("transform", `rotate(${(spin * 57.3 % 360).toFixed(1)} 41 300)`);
      ripple += dt * 3; wave.setAttribute("d", `M702 ${ty} q13 ${(-3 * Math.cos(ripple)).toFixed(2)} 26 0 t26 0`);
      cols.forEach((c, i) => { const y = c.yTop + Math.sin(ripple * 1.3 + i) * 0.6; c.men.setAttribute("d", `M${c.sx - 6} ${y.toFixed(2)} Q${c.sx} ${(y + 4).toFixed(2)} ${c.sx + 6} ${y.toFixed(2)}`); });
      if (dyeing && !dye.done) {
        dye.x += vAt(dye.x) * scale * dt;
        // The timers count real time (the animation is 5 times slower) while the dye is between a pair of gates.
        if (dye.x >= P.gates[0] && dye.x < P.gates[1]) tA.textContent = model.fix(Math.max(0.001, r.t1 * (dye.x - P.gates[0]) / (P.gates[1] - P.gates[0])), 3) + " s";
        if (dye.x >= P.gates[1]) tA.textContent = model.fix(r.t1, 3) + " s";
        if (dye.x >= P.gates[2] && dye.x < P.gates[3]) tB.textContent = model.fix(Math.max(0.001, r.t2 * (dye.x - P.gates[2]) / (P.gates[3] - P.gates[2])), 3) + " s";
        if (dye.x >= P.gates[3]) tB.textContent = model.fix(r.t2, 3) + " s";
        dyeAt(dye.x); leds();
        if (dye.x > P.xe + 12) finishDye();
      }
    }};
    startLoop();
  }
  function releaseDye() {
    dye = {q: flow.q, d: flow.d, x: P.x0 + 8, done: false};
    pipeNote = [w("Dye released. Watch the light gates time it."), {}];
    if (reduced()) { finishDye(true); return; }
    drawBench(); drawTask();
    announce(t("Dye released. Watch the light gates time it."));
  }
  function finishDye(quiet) {
    if (!dye) return;
    dye.done = true; dye.x = P.xe + 20;
    const r = reading();
    if (flow.d === "x") setX(r);
    pipeNote = [w("The dye passed both pairs of gates: t₁ = {t1} s in the wide pipe, t₂ = {t2} s in the narrow section."), {t1: model.fix(r.t1, 3), t2: model.fix(r.t2, 3)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "dye" : null)); drawTask(key || (quiet ? "dye" : null)); drawTrack();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(say(pipeNote));
  }
  // A new Pipe X reading: the part 1 steps start again only if the times changed.
  function setX(r) {
    if (xread && xread.q === r.q) return;
    xread = r;
    ["xv1", "xv2", "xd"].forEach(k => { checks[k] = blankAnswer(); });
  }

  // ---- The tank bench drawing ----
  // Drawn 760 by 420. Floor at y = 392, 250 px per meter: the hole is 0.50 m up (y = 267). The jet follows
  // x = vt, y = ½gt² exactly and lands x = v√(2y₀ ÷ g) out on the floor ruler. Animated at real speed.
  const T = {floor: 392, ppm: 250, hx: 246, tl: 70, top: 36};
  const holeY = () => T.floor - model.Y0 * T.ppm;
  function tankScene() {
    const r = model.tank(run, tank.h);
    const parts = [t("An open tank has a small hole in its side, 0.50 m above the floor. The water is {h} cm deep above the hole.", {h: tank.h})];
    parts.push(tank.open ? t("Water shoots out of the hole at {v} and lands {x} m from the tank.", {v: model.ms(r.v), x: num2(r.x)}) : t("The hole is closed."));
    return {r, title: parts.join(" ")};
  }
  function drawTankScene(box) {
    const s = tankScene(), r = s.r, hy = holeY(), sy = hy - tank.h / 100 * T.ppm;
    const pic = svg("svg", {viewBox: "0 0 760 420", class: "zsa-ff-scene", role: "img", "aria-labelledby": "zsa-ff-scene-title"}, box);
    svg("title", {id: "zsa-ff-scene-title"}, pic, s.title);
    const defs = svg("defs", {}, pic);
    const grad = (id, stops, x2, y2) => { const g = svg("linearGradient", {id, x1: 0, y1: 0, x2: x2 || 0, y2: y2 === undefined ? 1 : y2}, defs); stops.forEach(([o, c, a]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": a === undefined ? 1 : a}, g)); };
    grad("zsa-ff-wall2", [[0, "#1b2840"], [1, "#0e1626"]]);
    grad("zsa-ff-water2", [[0, "#5fb4ff"], [0.5, "#2f86e6"], [1, "#1a56b0"]], 1, 0);
    grad("zsa-ff-floor", [[0, "#3b3f4a"], [1, "#22252c"]]);
    svg("rect", {x: 0, y: 0, width: 760, height: 420, fill: "url(#zsa-ff-wall2)"}, pic);
    for (let x = 0; x < 760; x += 40) svg("path", {d: "M" + x + " 0V" + T.floor, stroke: "#ffffff", "stroke-opacity": 0.03}, pic);
    svg("rect", {x: 0, y: T.floor, width: 760, height: 28, fill: "url(#zsa-ff-floor)"}, pic);
    // The floor ruler: 0 under the hole, to 1.8 m.
    svg("rect", {x: T.hx - 4, y: T.floor + 2, width: 1.8 * T.ppm + 8, height: 18, rx: 2, fill: "#f6e7b8", stroke: "#b8a26a"}, pic);
    for (let k = 0; k <= 36; k++) {
      const x = T.hx + k * 0.05 * T.ppm, len = k % 10 === 0 ? 12 : k % 2 === 0 ? 8 : 4;
      svg("path", {d: `M${x} ${T.floor + 2}v${len}`, stroke: "#5a4a20", "stroke-width": k % 2 === 0 ? 1.4 : 0.8}, pic);
      if (k % 4 === 0) svg("text", {x: x + 2, y: T.floor + 18, class: "zsa-ff-svgtiny", fill: "#3d3110", "aria-hidden": "true"}, pic, (k * 0.05).toFixed(1));
    }
    svg("text", {x: T.hx + 1.8 * T.ppm + 10, y: T.floor + 16, class: "zsa-ff-svgtiny", fill: "#e2e8f0", "aria-hidden": "true"}, pic, "m");

    // The stand and the tank
    svg("rect", {x: T.tl + 10, y: hy + 36, width: 10, height: T.floor - hy - 36, fill: "#64748b"}, pic);
    svg("rect", {x: T.hx - 30, y: hy + 36, width: 10, height: T.floor - hy - 36, fill: "#64748b"}, pic);
    svg("rect", {x: T.tl, y: T.top, width: T.hx - T.tl, height: hy + 36 - T.top, rx: 6, fill: "#dbe8f5", "fill-opacity": 0.1, stroke: "#c9d6e6", "stroke-width": 3}, pic);
    svg("rect", {x: T.tl + 2, y: sy, width: T.hx - T.tl - 4, height: hy + 34 - sy, fill: "url(#zsa-ff-water2)", opacity: 0.88}, pic);
    const surf = svg("path", {d: "", stroke: "#bfe3ff", "stroke-width": 2.5, fill: "none"}, pic);
    const drawSurf = ph => { let d = ""; for (let x = T.tl + 2; x <= T.hx - 2; x += 6) d += (d ? " L" : "M") + x + " " + (sy + Math.sin(x / 9 + ph) * 1.4).toFixed(1); surf.setAttribute("d", d); };
    drawSurf(0);
    // The supply pipe and the float valve that keeps the depth steady
    svg("path", {d: `M10 ${T.top - 18}H${T.tl + 40}V${T.top + 6}`, stroke: "#94a3b8", "stroke-width": 8, fill: "none", "stroke-linejoin": "round"}, pic);
    svg("circle", {cx: T.tl + 74, cy: sy - 7, r: 9, fill: "#f97316", stroke: "#7c2d12", "stroke-width": 1.5}, pic);
    svg("path", {d: `M${T.tl + 44} ${T.top + 10}L${T.tl + 70} ${sy - 12}`, stroke: "#cbd5e1", "stroke-width": 2}, pic);
    svg("text", {x: T.tl + 92, y: T.top - 4, class: "zsa-ff-svgtiny", fill: "#e2e8f0", "aria-hidden": "true"}, pic, t("Float valve keeps the depth steady"));
    const inflow = svg("g", {"aria-hidden": "true"}, pic);
    const drips = [];
    for (let k = 0; k < 6; k++) drips.push(svg("ellipse", {cx: T.tl + 40, cy: T.top + 10 + k * 8, rx: 2.4, ry: 3.6, fill: "#7cc4ff", opacity: tank.open ? 0.9 : 0}, inflow));
    // The depth ruler, inside the tank on its right wall: 0 at the hole, up to 80 cm.
    const dx = T.hx - 36;
    svg("rect", {x: dx, y: hy - 0.82 * T.ppm, width: 26, height: 0.82 * T.ppm + 4, rx: 2, fill: "#f6e7b8", "fill-opacity": 0.9, stroke: "#b8a26a"}, pic);
    for (let c = 0; c <= 80; c += 5) {
      const y = hy - c / 100 * T.ppm, len = c % 10 === 0 ? 12 : 6;
      svg("path", {d: `M${dx + 26} ${y}h${-len}`, stroke: "#5a4a20", "stroke-width": c % 10 === 0 ? 1.4 : 0.8}, pic);
      if (c % 20 === 0) svg("text", {x: dx + 3, y: y + 4, class: "zsa-ff-svgtiny", fill: "#3d3110", "aria-hidden": "true"}, pic, String(c));
    }
    svg("path", {d: `M${T.tl + 6} ${sy}H${dx}`, stroke: "#fde68a", "stroke-width": 1, "stroke-dasharray": "4 3"}, pic);
    svg("path", {d: `M${T.tl + 24} ${sy + 4}V${hy - 4}M${T.tl + 18} ${sy + 4}h12M${T.tl + 18} ${hy - 4}h12`, stroke: "#fbbf24", "stroke-width": 2}, pic);
    svg("text", {x: T.tl + 32, y: (sy + hy) / 2 + 5, class: "zsa-ff-svglabel", fill: "#fbbf24", "aria-hidden": "true"}, pic, "h = " + tank.h + " cm");
    // The hole, its stopper and the speed gate
    svg("circle", {cx: T.hx, cy: hy, r: 5, fill: tank.open ? "#0b1220" : "#475569", stroke: "#e2e8f0", "stroke-width": 1.5}, pic);
    if (!tank.open) svg("rect", {x: T.hx, y: hy - 6, width: 10, height: 12, rx: 2, fill: "#dc2626"}, pic);
    svg("rect", {x: T.hx + 16, y: hy - 30, width: 8, height: 60, rx: 2, fill: "#334155", stroke: "#94a3b8"}, pic);
    svg("rect", {x: T.hx + 2, y: hy - 66, width: 120, height: 34, rx: 7, fill: "#0b1220", stroke: "#334155"}, pic);
    svg("text", {x: T.hx + 10, y: hy - 44, class: "zsa-ff-svgtiny", fill: "#94a3b8", "aria-hidden": "true"}, pic, "v");
    svg("text", {x: T.hx + 114, y: hy - 42, "text-anchor": "end", class: "zsa-ff-lcdsmall", fill: "#5eead4", "aria-hidden": "true"}, pic, tank.open ? model.ms(r.v) : "--- m/s");
    svg("text", {x: T.hx + 4, y: hy - 74, class: "zsa-ff-svgtiny", fill: "#e2e8f0", "aria-hidden": "true"}, pic, t("Speed gate"));
    svg("text", {x: T.tl - 6, y: hy + 4, "text-anchor": "end", class: "zsa-ff-svgtiny", fill: "#e2e8f0", "aria-hidden": "true"}, pic, "0.50 m");
    svg("path", {d: `M${T.tl - 2} ${hy}V${T.floor}`, stroke: "#94a3b8", "stroke-width": 1, "stroke-dasharray": "3 3"}, pic);

    // The jet: x = vt, y = ½gt², drawn to the floor.
    const jetG = svg("g", {"aria-hidden": "true"}, pic), drops = [];
    const tFall = Math.sqrt(2 * model.Y0 / model.G);
    const at = tt => [T.hx + r.v * tt * T.ppm, hy + 0.5 * model.G * tt * tt * T.ppm];
    if (tank.open) {
      let d = "";
      for (let k = 0; k <= 40; k++) { const [x, y] = at(tFall * k / 40); d += (d ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
      svg("path", {d, stroke: "#2f86e6", "stroke-width": 7, fill: "none", "stroke-linecap": "round", opacity: 0.9}, jetG);
      svg("path", {d, stroke: "#bfe3ff", "stroke-width": 2, fill: "none", opacity: 0.8}, jetG);
      const lx = at(tFall)[0];
      svg("ellipse", {cx: lx + 6, cy: T.floor - 1, rx: 34, ry: 5, fill: "#2f86e6", opacity: 0.55}, jetG);
      svg("path", {d: `M${lx.toFixed(1)} ${T.floor - 2}V${T.floor + 24}`, stroke: "#fbbf24", "stroke-width": 2}, pic);
      svg("rect", {x: lx - 34, y: T.floor - 52, width: 68, height: 24, rx: 6, fill: "#0b1220", stroke: "#fbbf24", "stroke-width": 1}, pic);
      svg("text", {x: lx, y: T.floor - 34, "text-anchor": "middle", class: "zsa-ff-svglabel", fill: "#fbbf24", "aria-hidden": "true"}, pic, num2(r.x) + " m");
      for (let k = 0; k < 14; k++) drops.push({c: svg("circle", {r: 2.6, fill: "#e0f2ff", opacity: 0.9}, jetG), p: k / 14});
      for (let k = 0; k < 5; k++) drops.push({c: svg("circle", {r: 2, fill: "#bfe3ff", opacity: 0.8}, jetG), splash: true, p: k / 5, a: -0.4 - k * 0.5});
    }
    const placeDrop = d => {
      if (d.splash) {
        const lx = at(tFall)[0], u = d.p, x = lx + Math.cos(d.a) * 30 * u, y = T.floor - 4 - Math.sin(-d.a) * 0 - 22 * u + 30 * u * u;
        d.c.setAttribute("cx", x.toFixed(1)); d.c.setAttribute("cy", Math.min(T.floor - 1, y).toFixed(1));
        return;
      }
      const [x, y] = at(tFall * d.p);
      d.c.setAttribute("cx", x.toFixed(1)); d.c.setAttribute("cy", y.toFixed(1));
    };
    drops.forEach(placeDrop);
    let ph = 0;
    anim = {node: pic, step(dt) {
      ph += dt * 2.4; drawSurf(ph);
      drops.forEach(d => { d.p += dt / (d.splash ? 0.45 : tFall); if (d.p > 1) d.p -= 1; placeDrop(d); });
      if (tank.open) drips.forEach((c, k) => { const y = T.top + 10 + ((ph * 40 + k * 8) % (sy - T.top - 14)); c.setAttribute("cy", y.toFixed(1)); });
    }};
    startLoop();
  }

  // ---- Readouts and controls ----
  function pipeReadouts(parent) {
    const r = reading(), box = el("div", {class: "zsa-ff-readouts"}, parent);
    el("p", {class: "zsa-ff-readout", id: "zsa-ff-read-flow"}, box, t("Flow rate: {q}. Narrow section: {section}.", {q: qText(flow.q), section: sectionName(flow.d)}));
    if (measured()) {
      const hideX = flow.d === "x" && !ok(checks.xv2);
      el("p", {class: "zsa-ff-readout", id: "zsa-ff-read-times"}, box, t("Gate times: t₁ = {t1} s (wide pipe), t₂ = {t2} s (narrow section).", {t1: model.fix(r.t1, 3), t2: model.fix(r.t2, 3)}));
      el("p", {class: "zsa-ff-readout", id: "zsa-ff-read-speeds"}, box, hideX ? t("Speeds: work them out from the gate times, v = 0.200 m ÷ t.")
        : t("Speeds, v = 0.200 m ÷ t: v₁ = {v1}, v₂ = {v2}.", {v1: model.ms(r.m1), v2: model.ms(r.m2)}));
    } else el("p", {class: "zsa-ff-readout", id: "zsa-ff-read-times"}, box, t("Gate times: release the dye to time it."));
    el("p", {class: "zsa-ff-readout", id: "zsa-ff-read-stand"}, box, t("Standpipes: h₁ = {h1} cm over the wide pipe, h₂ = {h2} cm over the narrow section.", {h1: model.cm1(r.h1), h2: model.cm1(r.h2)}));
  }
  function setFlow(q, d, key) {
    if (q !== null) flow.q = q;
    if (d !== null) flow.d = d;
    pipeNote = null;
    drawBench(key); drawTask(key);
    announce(t("Flow rate: {q}. Narrow section: {section}.", {q: qText(flow.q), section: sectionName(flow.d)}) + " " + pipeReadText());
  }
  const pipeReadText = () => { const r = reading(); return t("Standpipes: h₁ = {h1} cm over the wide pipe, h₂ = {h2} cm over the narrow section.", {h1: model.cm1(r.h1), h2: model.cm1(r.h2)}); };
  function pipeControls(parent) {
    const box = el("div", {class: "zsa-ff-controls"}, parent);
    const g1 = el("div", {class: "zsa-ff-toggle", role: "group", "aria-labelledby": "zsa-ff-flowlabel"}, box);
    el("p", {class: "zsa-ff-legend", id: "zsa-ff-flowlabel"}, g1, t("Flow rate, Q (L/s)"));
    model.FLOWS.forEach(q => button(num2(q), null, {"aria-pressed": flow.q === q ? "true" : "false", class: "zsa-btn zsa-ff-togglebtn", "data-zsa-key": "q:" + num2(q),
      "aria-label": t("Flow rate {q}", {q: qText(q)})}, g1, () => setFlow(q, null, "q:" + num2(q))));
    const g2 = el("div", {class: "zsa-ff-toggle", role: "group", "aria-labelledby": "zsa-ff-dlabel"}, box);
    el("p", {class: "zsa-ff-legend", id: "zsa-ff-dlabel"}, g2, t("Narrow section"));
    model.THROATS.concat(["x"]).forEach(d => {
      const key = "d:" + (d === "x" ? "x" : d.toFixed(1));
      button(d === "x" ? t("Pipe X") : d.toFixed(1) + " cm", null, {"aria-pressed": flow.d === d ? "true" : "false", class: "zsa-btn zsa-ff-togglebtn" + (d === "x" ? " zsa-ff-xbtn" : ""), "data-zsa-key": key,
        "aria-label": d === "x" ? t("Pipe X, of unknown size") : t("Narrow section {d} cm across", {d: d.toFixed(1)})}, g2, () => setFlow(null, d, key));
    });
    const row = el("div", {class: "zsa-ff-row"}, box);
    const running = dye && !dye.done;
    runButton(running ? t("Dye on its way") : t("Release dye"), "drop", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "dye", disabled: running ? true : null}, row, releaseDye);
  }
  function tankReadouts(parent) {
    const r = model.tank(run, tank.h), box = el("div", {class: "zsa-ff-readouts"}, parent);
    el("p", {class: "zsa-ff-readout", id: "zsa-ff-read-depth"}, box, t("Depth of water above the hole: h = {h} cm = {m} m.", {h: tank.h, m: num2(tank.h / 100)}));
    el("p", {class: "zsa-ff-readout", id: "zsa-ff-read-exit"}, box, tank.open ? t("Speed gate: v = {v}. The jet lands {x} m from the tank.", {v: model.ms(r.v), x: num2(r.x)}) : t("The hole is closed."));
  }
  function setDepth(h, key) {
    tank.h = h; tankNote = null;
    drawBench(key); drawTask(key);
    const r = model.tank(run, h);
    announce(t("Depth of water above the hole: h = {h} cm = {m} m.", {h, m: num2(h / 100)}) + " " + (tank.open ? t("Speed gate: v = {v}. The jet lands {x} m from the tank.", {v: model.ms(r.v), x: num2(r.x)}) : t("The hole is closed.")));
  }
  function tankControls(parent) {
    const box = el("div", {class: "zsa-ff-controls"}, parent);
    const g = el("div", {class: "zsa-ff-toggle", role: "group", "aria-labelledby": "zsa-ff-hlabel"}, box);
    el("p", {class: "zsa-ff-legend", id: "zsa-ff-hlabel"}, g, t("Depth above the hole, h (cm)"));
    model.DEPTHS.forEach(h => button(String(h), null, {"aria-pressed": tank.h === h ? "true" : "false", class: "zsa-btn zsa-ff-togglebtn", "data-zsa-key": "h:" + h,
      "aria-label": t("Depth {h} cm", {h})}, g, () => setDepth(h, "h:" + h)));
    const row = el("div", {class: "zsa-ff-row"}, box);
    button(tank.open ? t("Close the hole") : t("Open the hole"), "valve", {class: "zsa-btn" + (tank.open ? "" : " zsa-btn--primary"), "data-zsa-key": "hole"}, row, () => {
      tank.open = !tank.open; tankNote = null;
      drawBench("hole"); drawTask();
      const r = model.tank(run, tank.h);
      announce(tank.open ? t("Speed gate: v = {v}. The jet lands {x} m from the tank.", {v: model.ms(r.v), x: num2(r.x)}) : t("The hole is closed."));
    });
  }

  // ---- Tables and the graph ----
  function pipeTable(parent) {
    const wrap = el("div", {class: "zsa-ff-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-pipe-trials", "aria-label": t("Pipe trials")}, parent);
    const table = el("table", {class: "zsa-ff-table"}, wrap);
    el("caption", {}, table, t("Pipe trials"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), t("Q (L/s)"), t("Narrow section"), "t₁ (s)", "t₂ (s)", "v₁ (m/s)", "v₂ (m/s)", "h₁ (cm)", "h₂ (cm)"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!trials.length) { const row = el("tr", {}, body); el("td", {colspan: 9}, row, t("No trials yet.")); return; }
    trials.forEach((r, i) => {
      const row = el("tr", {}, body), hide = r.d === "x" && !ok(checks.xv2);
      el("th", {scope: "row"}, row, String(i + 1));
      [num2(r.q), r.d === "x" ? t("Pipe X") : r.d.toFixed(1) + " cm", model.fix(r.t1, 3), model.fix(r.t2, 3), hide ? "?" : model.fix(r.m1, 3), hide ? "?" : model.fix(r.m2, 3), model.cm1(r.h1), model.cm1(r.h2)]
        .forEach(v => el("td", {class: "zsa-ff-num"}, row, v));
    });
  }
  function recordPipe() {
    if (!measured()) pipeNote = [w("Release the dye first, so the gates can time it."), {}];
    else {
      const r = reading(), row = Object.assign({}, r, {d: flow.d});
      const same = trials.findIndex(x => x.q === row.q && x.d === row.d);
      if (same >= 0) pipeNote = [w("That trial is already in the table (trial {n})."), {n: same + 1}];
      else if (trials.length >= 14) pipeNote = [w("The table is full. Start a new run to clear it."), {}];
      else { trials.push(row); pipeNote = [w("Trial {n} recorded."), {n: trials.length}]; }
    }
    drawBench("record"); drawTask("record"); drawTrack();
    announce(say(pipeNote));
  }
  function tankTable(parent) {
    const wrap = el("div", {class: "zsa-ff-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-tank-trials", "aria-label": t("Tank trials")}, parent);
    const table = el("table", {class: "zsa-ff-table"}, wrap);
    el("caption", {}, table, t("Tank trials"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), "h (m)", "v (m/s)", "v² (m²/s²)", t("Lands at (m)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!drains.length) { const row = el("tr", {}, body); el("td", {colspan: 5}, row, t("No trials yet.")); return; }
    drains.slice().sort((a, b) => a.h - b.h).forEach((r, i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      [num2(r.h / 100), model.fix(r.v, 3), model.fix(r.v2, 3), num2(r.x)].forEach(v => el("td", {class: "zsa-ff-num"}, row, v));
    });
  }
  function recordTank() {
    if (!tank.open) tankNote = [w("Open the hole first, so the speed gate can read the jet."), {}];
    else {
      const r = model.tank(run, tank.h);
      if (drains.some(x => x.h === r.h)) tankNote = [w("That depth is already in the table."), {}];
      else { drains.push(r); tankNote = [w("Depth {h} cm recorded: v = {v}."), {h: r.h, v: model.ms(r.v)}]; }
    }
    drawBench("record-tank"); drawTask("record-tank"); drawTrack();
    announce(say(tankNote));
  }
  const tankFit = () => drains.length >= 2 ? model.fit(drains.map(r => [r.h / 100, r.v2])) : null;
  function fitText(f) {
    const b = f.intercept, sign = b < 0 ? "−" : "+";
    return "v² = " + model.fix(f.slope, 3) + " h " + sign + " " + model.fix(Math.abs(b) < 0.001 ? 0.001 : Math.abs(b), 2) + ", r² = " + f.r2.toFixed(3);
  }
  function drawGraph(parent) {
    const box = el("section", {class: "zsa-ff-graph", "aria-labelledby": "zsa-ff-graph-title"}, parent);
    el("h3", {id: "zsa-ff-graph-title"}, box, graph === "v" ? t("Graph: v against h") : t("Graph: v² against h"));
    const g = el("div", {class: "zsa-ff-toggle", role: "group", "aria-label": t("Choose the graph")}, box);
    [["v", t("v against h")], ["v2", t("v² against h")]].forEach(([k, label]) => button(label, null, {"aria-pressed": graph === k ? "true" : "false", class: "zsa-btn zsa-ff-togglebtn",
      "data-zsa-key": "graph:" + k}, g, () => { graph = k; drawBench("graph:" + k); announce(graph === "v" ? t("Graph: v against h") : t("Graph: v² against h")); }));
    const W = 520, H = 300, L = 62, B = 50, R = 16, TOP = 16;
    const xmax = 0.9, ymax = graph === "v" ? 4.5 : 18;
    const X = x => L + x / xmax * (W - L - R), Y = y => H - B - y / ymax * (H - B - TOP);
    const f = tankFit();
    const desc = !drains.length ? t("No points yet. Record depths on the tank to plot them.")
      : graph === "v" ? t("{n} points of v against h. They rise steeply at first, then less steeply: a curve.", {n: drains.length})
        : f ? t("{n} points of v² against h on a straight line through the origin. Best-fit line: {fit}.", {n: drains.length, fit: fitText(f)})
          : t("{n} points of v² against h.", {n: drains.length});
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-ff-plot", role: "img", "aria-labelledby": "zsa-ff-plot-title"}, box);
    svg("title", {id: "zsa-ff-plot-title"}, pic, desc);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    const steps = graph === "v" ? [0, 1, 2, 3, 4] : [0, 4, 8, 12, 16];
    steps.forEach(y => { svg("path", {d: `M${L} ${Y(y)}H${W - R}`, stroke: "#e2e8f0"}, pic); svg("text", {x: L - 8, y: Y(y) + 5, "text-anchor": "end", class: "zsa-ff-axis", "aria-hidden": "true"}, pic, String(y)); });
    [0, 0.2, 0.4, 0.6, 0.8].forEach(x => { svg("path", {d: `M${X(x)} ${TOP}V${H - B}`, stroke: "#e2e8f0"}, pic); svg("text", {x: X(x), y: H - B + 20, "text-anchor": "middle", class: "zsa-ff-axis", "aria-hidden": "true"}, pic, x.toFixed(1)); });
    svg("path", {d: `M${L} ${TOP}V${H - B}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    svg("text", {x: (L + W - R) / 2, y: H - 10, "text-anchor": "middle", class: "zsa-ff-axislabel", "aria-hidden": "true"}, pic, t("Depth above the hole, h (m)"));
    svg("text", {x: 16, y: (TOP + H - B) / 2, "text-anchor": "middle", class: "zsa-ff-axislabel", transform: `rotate(-90 16 ${(TOP + H - B) / 2})`, "aria-hidden": "true"}, pic,
      graph === "v" ? t("Exit speed, v (m/s)") : t("v² (m²/s²)"));
    if (graph === "v2" && f) {
      const x0 = 0, x1 = 0.85;
      svg("path", {d: `M${X(x0)} ${Y(Math.max(0, f.intercept))}L${X(x1)} ${Y(f.slope * x1 + f.intercept)}`, stroke: "#0d6466", "stroke-width": 2.5, "stroke-dasharray": "7 5"}, pic);
    }
    if (graph === "v" && drains.length) {
      // The curve v = √(2gh), faint, to show the shape the points follow.
      let d = "";
      for (let k = 0; k <= 40; k++) { const x = 0.85 * k / 40; d += (d ? " L" : "M") + X(x).toFixed(1) + " " + Y(Math.sqrt(2 * model.G * x)).toFixed(1); }
      svg("path", {d, stroke: "#94a3b8", "stroke-width": 1.5, "stroke-dasharray": "4 4", fill: "none"}, pic);
    }
    drains.forEach(r => svg("circle", {cx: X(r.h / 100), cy: Y(graph === "v" ? r.v : r.v2), r: 6, fill: "#1d4ed8", stroke: "#ffffff", "stroke-width": 2}, pic));
    el("p", {class: "zsa-ff-small", id: "zsa-ff-plot-note"}, box, desc);
  }

  // ---- The bench ----
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    anim = null;
    el("h2", {class: "zsa-ff-benchtitle"}, bench, part === 4 ? t("Your results") : part === 3 ? t("Tank bench") : t("Pipe bench"));
    if (part <= 2) {
      const box = el("div", {class: "zsa-ff-scenebox"}, bench);
      drawPipeScene(el("div", {id: "zsa-ff-scenebox"}, box));
      pipeReadouts(el("div", {id: "zsa-ff-reads"}, box));
      pipeControls(box);
      pipeTable(bench);
    } else if (part === 3) {
      const box = el("div", {class: "zsa-ff-scenebox"}, bench);
      drawTankScene(el("div", {id: "zsa-ff-scenebox"}, box));
      tankReadouts(el("div", {id: "zsa-ff-reads"}, box));
      tankControls(box);
      tankTable(bench);
      drawGraph(bench);
    } else {
      pipeTable(bench);
      tankTable(bench);
      drawGraph(bench);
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
    el("p", {class: "zsa-ff-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-ff-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepContinuity(task);
    else if (part === 2) stepPressure(task);
    else if (part === 3) stepTank(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-ff-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-ff-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-ff-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-ff-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-ff-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-ff-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-ff-fb-" + o.id);
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  function preset(parent, label, key, q, d) {
    return button(label, null, {"data-zsa-key": key, class: "zsa-btn zsa-ff-preset"}, parent, () => setFlow(q, d, key));
  }
  // The same kind of check, with the notes keyed by the chosen value.
  const simple = (parent, id, legend, keys, labels, notes, salt, after, values) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, labels[k]]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values || {}]})});

  // ---- Part 1: continuity ----
  const HALVE_NOTES = {
    four: w("Right. Halving the diameter cuts the area to one fourth (A = πd² ÷ 4), so the water must move 4 times faster to carry the same flow: A₁v₁ = A₂v₂."),
    two: w("The area depends on the diameter squared. Half the diameter gives one fourth of the area, not one half."),
    slower: w("Look at the gate times: the dye crossed the narrow section faster, not slower. The same volume squeezes through a smaller area each second."),
    same: w("Compare t₂ for the two sections at the same flow rate. A smaller time over the same 20.0 cm means a larger speed.")
  };
  const DOUBLE_NOTES = {
    both: w("Right. Q = Av, and the areas do not change, so doubling Q doubles the speed in every part of the pipe."),
    narrow: w("Continuity holds everywhere: A₁v₁ = Q too. With twice the flow, the wide pipe's speed doubles as well."),
    four: w("Q = Av is a direct proportion. Twice the flow through the same area means twice the speed, not 4 times."),
    same: w("The pipe is the same, but twice the volume passes each second. Compare two trials with the same section.")
  };
  const SPEED_NOTES = {
    right: w("Right. v = distance ÷ time = 0.200 m ÷ {t} s = {value}."),
    flip: w("That is time ÷ distance. Speed is distance ÷ time: v = 0.200 m ÷ t."),
    cm: w("That used 20.0 cm, not 0.200 m. Change the gate distance to meters first."),
    alone: w("That is 1 ÷ t. Divide the gate distance, 0.200 m, by the time.")
  };
  const DIAM_NOTES = {
    right: w("Right. A₂ = A₁(v₁ ÷ v₂), and A depends on d², so d₂ = d₁√(v₁ ÷ v₂) = 4.0 cm × √({v1} ÷ {v2}) = {value}."),
    noroot: w("v₁ ÷ v₂ gives the ratio of the areas, A₂ ÷ A₁. The area goes with d², so take the square root to get the diameter."),
    flip: w("The narrow section is narrower, so its diameter must be smaller than 4.0 cm. Use v₁ ÷ v₂, the smaller speed on top."),
    square: w("The area goes with d², so d₂ ÷ d₁ = √(v₁ ÷ v₂). Take the square root, do not square.")
  };
  function stepContinuity(task) {
    el("p", {}, task, t("Water flows through a clear pipe 4.0 cm across. In the middle, the pipe narrows. Release a pulse of dye: two pairs of light gates, 20.0 cm apart, time it in the wide pipe (t₁) and in the narrow section (t₂)."));
    el("p", {class: "zsa-ff-small"}, task, t("Record at least three trials, with two different narrow sections at the same flow rate, then answer the questions."));
    const row = el("div", {class: "zsa-ff-row"}, task);
    preset(row, t("0.40 L/s, 4.0 cm section"), "preset:a", 0.40, 4.0);
    preset(row, t("0.40 L/s, 2.0 cm section"), "preset:b", 0.40, 2.0);
    preset(row, t("0.20 L/s, 2.0 cm section"), "preset:c", 0.20, 2.0);
    const rec = el("div", {class: "zsa-ff-row"}, task);
    runButton(t("Release dye"), "drop", {class: "zsa-btn", "data-zsa-key": "dye-task", disabled: dye && !dye.done ? true : null}, rec, releaseDye);
    button(t("Record this trial"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record"}, rec, recordPipe);
    el("p", {class: "zsa-ff-note", id: "zsa-ff-note"}, task, say(pipeNote));
    el("p", {class: "zsa-ff-small"}, task, t("Trials recorded: {n}.", {n: trials.length}));
    if (!trialsReady()) return;
    simple(task, "halve", t("At the same flow rate, the narrow section went from 4.0 cm to 2.0 cm across. How did the water's speed there change?"),
      ["four", "two", "slower", "same"], {four: t("It became 4 times faster."), two: t("It became 2 times faster."), slower: t("It became half as fast."), same: t("It did not change.")}, HALVE_NOTES, 11, "check-double");
    simple(task, "double", t("Keep the same pipe and double the flow rate. What happens to the speeds?"),
      ["both", "narrow", "four", "same"], {both: t("Both speeds double."), narrow: t("Only the speed in the narrow section doubles."), four: t("Both speeds become 4 times bigger."), same: t("The speeds stay the same, because the pipe is the same.")}, DOUBLE_NOTES, 12, "preset:x");
    // Pipe X
    const xbox = el("section", {class: "zsa-ff-xcard", "aria-labelledby": "zsa-ff-x-title"}, task);
    el("h3", {id: "zsa-ff-x-title"}, xbox, t("Find the size of Pipe X"));
    el("p", {}, xbox, t("Pipe X has a narrow section of unknown size. Choose Pipe X, release the dye and use the gate times to find how wide its narrow section is."));
    button(t("Choose Pipe X"), null, {"data-zsa-key": "preset:x", class: "zsa-btn zsa-ff-preset"}, el("div", {class: "zsa-ff-row"}, xbox), () => setFlow(null, "x", "preset:x"));
    if (!xread) { el("p", {class: "zsa-ff-note"}, xbox, t("Release the dye through Pipe X to get its gate times.")); return; }
    const S1 = model.gateSpeed(xread.t1), S2 = model.gateSpeed(xread.t2), D = model.diameter(xread.m1, xread.m2);
    const known = el("ul", {class: "zsa-ff-known"}, xbox);
    el("li", {}, known, "Q = " + qText(xread.q));
    el("li", {}, known, "t₁ = " + model.fix(xread.t1, 3) + " s");
    el("li", {}, known, "t₂ = " + model.fix(xread.t2, 3) + " s");
    el("li", {}, known, t("gates 0.200 m apart"));
    el("li", {}, known, "d₁ = 4.0 cm");
    const sp = (id, src, legend, tt, salt, after) => choiceSet(xbox, {id, answer: checks[id], after, legend,
      choices: order(["right", "flip", "cm", "alone"].map(k => [k, src[k]]), salt),
      judge: v => ({ok: v === "right", note: [SPEED_NOTES[v], {t: model.fix(tt, 3), value: src.right}]})});
    sp("xv1", S1, t("Step 1. What is the speed of the water in the wide pipe, v₁?"), xread.t1, 21, "check-xv2");
    sp("xv2", S2, t("Step 2. What is the speed in the narrow section of Pipe X, v₂?"), xread.t2, 22, "check-xd");
    if (ok(checks.xv1) && ok(checks.xv2)) {
      choiceSet(xbox, {id: "xd", answer: checks.xd, after: "next", legend: t("Step 3. Use A₁v₁ = A₂v₂ with A = πd² ÷ 4. How wide is the narrow section of Pipe X?"),
        choices: order(["right", "noroot", "flip", "square"].map(k => [k, D[k]]), 23),
        judge: v => ({ok: v === "right", note: [DIAM_NOTES[v], {v1: model.fix(xread.m1, 3), v2: model.fix(xread.m2, 3), value: D.right}]})});
    } else el("p", {class: "zsa-ff-note"}, xbox, t("Step 3 opens when steps 1 and 2 are right."));
    if (partDone(1)) nextPart(task, 2, t("Where the pipe narrows, the water speeds up: A₁v₁ = A₂v₂. Next, find out what happens to the pressure there."));
  }

  // ---- Part 2: pressure ----
  const LOWER_NOTES = {
    right: w("Right. Where the water moves faster, its pressure is lower, so the water in that standpipe stands lower."),
    squeeze: w("Look at the standpipes: the one over the narrow section is lower. Squeezing the flow makes the water faster, and faster water has lower pressure."),
    same: w("The two standpipes stand at different heights, so the pressures are different."),
    room: w("The narrow section is lower, but not because of room. A standpipe's height shows the pressure: the pressure there is lower.")
  };
  const DP_NOTES = {
    right: w("Right. Δh = {h1} − {h2} = {dh} = {dhm} m, and P₁ − P₂ = ρgΔh = (1000 kg/m³)(9.8 m/s²)({dhm} m) = {value}."),
    cm: w("Δh must be in meters: {dh} = {dhm} m."),
    nog: w("Pressure from a column of fluid is ρgh. Multiply by g = 9.8 m/s² too."),
    h2only: w("That is ρgh₂, the pressure in the narrow section above the air's. The difference uses Δh = h₁ − h₂.")
  };
  const BERN_NOTES = {
    right: w("Right. ½ρ(v₂² − v₁²) = ½(1000)({m2}² − {m1}²) = {value}. It matches ρgΔh = {dp} within the rounding: the energy per volume is conserved."),
    diffsq: w("Square each speed first, then subtract: v₂² − v₁², not (v₂ − v₁)²."),
    nohalf: w("Kinetic energy per volume is ½ρv². Keep the ½."),
    only2: w("The water already had kinetic energy in the wide pipe. Subtract ½ρv₁².")
  };
  const FACTOR_NOTES = {
    four: w("Right. Both speeds double, so v₂² − v₁² becomes 4 times bigger, and Δh = (v₂² − v₁²) ÷ 2g does too. Test it: compare 0.30 and 0.60 L/s with the 2.0 cm section."),
    two: w("Δh depends on the speeds squared. Twice the speeds gives 4 times the difference of their squares."),
    same: w("The speeds change with the flow rate, so the pressure difference changes too. Try 0.30 and 0.60 L/s."),
    half: w("A faster flow makes a bigger pressure drop, not a smaller one. Try 0.30 and 0.60 L/s.")
  };
  function stepPressure(task) {
    el("p", {}, task, t("Each standpipe is open at the top. The water in it rises until its weight balances the pressure in the pipe below, so its height shows the pressure: P = ρgh above the air's pressure."));
    preset(el("div", {class: "zsa-ff-row"}, task), t("Set 0.50 L/s and the 2.0 cm section"), "preset:p", model.PRESET.q, model.PRESET.d);
    simple(task, "lower", t("Which standpipe is lower, and what does that tell you?"),
      ["right", "squeeze", "same", "room"], {right: t("The one over the narrow section: the pressure is lower where the water moves faster."),
        squeeze: t("The one over the wide pipe: the narrow section squeezes the water to a higher pressure."),
        same: t("Neither: the pressure is the same everywhere in a pipe."), room: t("The one over the narrow section, because less water fits there.")}, LOWER_NOTES, 31, "check-dp");
    const P0 = model.pressure(model.PRESET.q, model.PRESET.d);
    const known = el("ul", {class: "zsa-ff-known"}, task);
    el("li", {}, known, "Q = 0.50 L/s");
    el("li", {}, known, "h₁ = " + P0.h1);
    el("li", {}, known, "h₂ = " + P0.h2);
    el("li", {}, known, "ρ = 1000 kg/m³");
    el("li", {}, known, "g = 9.8 m/s²");
    const dhm = (Number(P0.dh.split(" ")[0]) / 100).toFixed(3);
    choiceSet(task, {id: "dp", answer: checks.dp, after: "check-bern", legend: t("At 0.50 L/s with the 2.0 cm section, what is P₁ − P₂ = ρgΔh?"),
      choices: order(["right", "cm", "nog", "h2only"].map(k => [k, P0[k]]), 32),
      judge: v => ({ok: v === "right", note: [DP_NOTES[v], {h1: P0.h1, h2: P0.h2, dh: P0.dh, dhm, value: P0.right}]})});
    choiceSet(task, {id: "bern", answer: checks.bern, after: "check-factor",
      legend: t("The dye gave v₁ = {m1} and v₂ = {m2}. What does Bernoulli's equation give for P₁ − P₂ = ½ρ(v₂² − v₁²)?", {m1: P0.m1, m2: P0.m2}),
      choices: order([["right", P0.bern], ["diffsq", P0.diffsq], ["nohalf", P0.nohalf], ["only2", P0.only2]], 33),
      judge: v => ({ok: v === "right", note: [BERN_NOTES[v], {m1: P0.m1.split(" ")[0], m2: P0.m2.split(" ")[0], value: P0.bern, dp: P0.right}]})});
    simple(task, "factor", t("Predict: with the same pipe, you double the flow rate. The difference in standpipe heights, Δh, becomes:"),
      ["four", "two", "same", "half"], {four: t("4 times as big"), two: t("2 times as big"), same: t("the same"), half: t("half as big")}, FACTOR_NOTES, 34, "next");
    if (partDone(2)) nextPart(task, 3, t("Faster water has lower pressure: P + ½ρv² stays the same along a level pipe. Next, add height: water leaving a tank."));
  }

  // ---- Part 3: the tank ----
  const LINEAR_NOTES = {
    v2: w("Right. Torricelli: v = √(2gh), so v² = 2gh. A graph of v² against h is a straight line through the origin with slope 2g."),
    v: w("Look at the graph of v against h: it bends over. Doubling h does not double v."),
    both: w("Switch between the two graphs. Only one of them is straight."),
    neither: w("The points of v² against h lie very close to one line. The small scatter is reading error.")
  };
  const G_NOTES = {
    right: w("Right. v² = 2gh, so the slope is 2g and g = slope ÷ 2 = {slope} ÷ 2 = {value}. That is {err}% from 9.8 m/s²."),
    slope: w("The slope of v² against h is 2g, not g. Divide it by 2."),
    root: w("v² = 2gh is already a straight line in h. The slope is 2g: divide by 2, do not take the square root."),
    double: w("The slope is 2g, so g is half of the slope, not twice it.")
  };
  const FOUR_NOTES = {
    two: w("Right. v = √(2gh), so 4 times the depth gives √4 = 2 times the speed. Check it: compare 20 cm and 80 cm."),
    four: w("v depends on the square root of h. Compare the speeds at 20 cm and at 80 cm."),
    sixteen: w("That squares the factor. v = √(2gh), so take the square root of 4."),
    same: w("A deeper tank pushes the water out faster. Compare 20 cm and 80 cm.")
  };
  const OIL_NOTES = {
    same: w("Right. Pressure ρgh pushes the fluid out, but each kilogram also has less to push: ρ cancels, and v = √(2gh) for any liquid, like a falling object."),
    faster: w("A lighter liquid also has less pressure pushing it out (P = ρgh). The two effects cancel."),
    slower: w("Less weight pushes, but there is also less mass to speed up. Density cancels out of v = √(2gh)."),
    hole: w("For a small hole in a big tank, the speed does not depend on the hole's size: v = √(2gh).")
  };
  function stepTank(task) {
    el("p", {}, task, t("An open tank has a small hole in its side, 0.50 m above the floor. A float valve keeps the water at the depth you choose. A speed gate reads how fast the water leaves the hole."));
    el("p", {class: "zsa-ff-small"}, task, t("Record at least five depths, then compare the two graphs."));
    const rec = el("div", {class: "zsa-ff-row"}, task);
    button(t("Record this depth"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-tank"}, rec, recordTank);
    el("p", {class: "zsa-ff-note", id: "zsa-ff-tanknote"}, task, say(tankNote));
    el("p", {class: "zsa-ff-small"}, task, t("Depths recorded: {n}.", {n: drains.length}));
    if (drains.length < 5) return;
    simple(task, "linear", t("Which graph is a straight line through the origin?"),
      ["v2", "v", "both", "neither"], {v2: t("v² against h"), v: t("v against h"), both: t("Both"), neither: t("Neither")}, LINEAR_NOTES, 41, "check-g");
    const f = tankFit(), Gr = model.gravity(f.slope), slope = model.fix(f.slope, 3);
    const err = model.fix(Math.abs(Gr.value - model.G) / model.G * 100, 2);
    choiceSet(task, {id: "g", answer: checks.g, after: "check-four", legend: t("Your best-fit line of v² against h has slope {slope} m/s². What value of g does it give?", {slope}),
      choices: order(["right", "slope", "root", "double"].map(k => [k, Gr[k]]), 42),
      judge: v => ({ok: v === "right", note: [G_NOTES[v], {slope, value: Gr.right, err: Number(err) < 0.1 ? "0" : err}]})});
    simple(task, "four", t("Make the water 4 times deeper above the hole. The exit speed becomes:"),
      ["two", "four", "sixteen", "same"], {two: t("2 times as fast"), four: t("4 times as fast"), sixteen: t("16 times as fast"), same: t("the same")}, FOUR_NOTES, 43, "check-oil");
    simple(task, "oil", t("Fill the tank with vegetable oil, which is less dense than water, to the same depth. How fast does the oil leave the hole?"),
      ["same", "faster", "slower", "hole"], {same: t("At the same speed as water."), faster: t("Faster, because oil is lighter."), slower: t("Slower, because less weight pushes it out."), hole: t("It depends on the size of the hole.")}, OIL_NOTES, 44, "next");
    if (partDone(3)) nextPart(task, 4, t("Water falling from the surface to the hole turns ρgh into ½ρv², so v = √(2gh). Now explain the standpipes."));
  }

  // ---- Part 4: claim, evidence and reasoning ----
  function spec() {
    const P0 = model.pressure(model.PRESET.q, model.PRESET.d), r = model.pipe(model.PRESET.q, model.PRESET.d);
    return {
      claim: {text: w("The water pressure in the narrow section is {result}."), fixed: {},
        blanks: {result: [["lower", w("lower than in the wide pipe")], ["higher", w("higher than in the wide pipe")], ["same", w("the same as in the wide pipe")]]}},
      evidence: {text: w("At 0.50 L/s, the dye moved at {v1} in the wide pipe and {v2} in the 2.0 cm section, and the standpipe over the narrow section stood {dh} lower."),
        fixed: {v1: P0.m1},
        blanks: {v2: [["fast", P0.m2], ["slow", model.ms(r.m1 / 2)], ["mid", model.ms(r.m1 * 2)]],
          dh: [["right", P0.dh], ["zero", "0.0 cm"], ["half", model.cm1(r.dh / 2) + " cm"]]}},
      reasoning: {text: w("By continuity, A₁v₁ = A₂v₂, so a smaller area means {speed}. To speed up, the water must be pushed forward by {push}. By Bernoulli's equation, at the same height, more kinetic energy per volume means {less}."),
        fixed: {},
        blanks: {speed: [["faster", w("a larger speed")], ["slower", w("a smaller speed")], ["same", w("the same speed")]],
          push: [["higher", w("higher pressure behind it")], ["lower", w("lower pressure behind it")], ["gravity", w("gravity")]],
          less: [["less", w("less pressure")], ["more", w("more pressure")], ["same", w("the same pressure")]]},
        right: {speed: "faster", push: "higher", less: "less"}}
    };
  }
  const BLANK_NAMES = {result: w("Word bank: the pressure in the narrow section"), v2: w("Word bank: speed in the narrow section"), dh: w("Word bank: how much lower"),
    speed: w("Word bank: what a smaller area means"), push: w("Word bank: what pushes the water forward"), less: w("Word bank: what more kinetic energy means")};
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
  const REASON_NOTES = {speed: w("A₁v₁ = A₂v₂: the same volume each second through a smaller area needs a larger speed."),
    push: w("Water speeds up only if the force from behind is bigger than the force in front: the pressure behind it must be higher."),
    less: w("P + ½ρv² stays the same along a level pipe. If ½ρv² goes up, P goes down.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["result"])) res.claim = {ok: false, text: w("Choose what the pressure does.")};
    else res.claim = p.result === "lower" ? {ok: true} : {ok: false, text: w("Look at the standpipes in part 2: which one stands lower?")};
    if (missing(["v2", "dh"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else if (p.v2 !== "fast") res.evidence = {ok: false, text: w("Use the speed in the narrow section from the dye at 0.50 L/s with the 2.0 cm section.")};
    else res.evidence = p.dh === "right" ? {ok: true} : {ok: false, text: w("Use Δh = h₁ − h₂ from the standpipes at 0.50 L/s with the 2.0 cm section.")};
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
    const box = el("section", {class: "zsa-ff-builder", "aria-labelledby": "zsa-ff-cer-title"}, parent);
    el("h3", {id: "zsa-ff-cer-title"}, box, t("Why does the water stand lower in the standpipe over the narrow section?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-ff-cer"}, box);
      const h = el("p", {class: "zsa-ff-cer-head"}, sec);
      el("span", {class: "zsa-ff-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-ff-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-ff-cer-mark zsa-ff-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-ff-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, isNumber(text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-ff", legend: t(BLANK_NAMES[name]), name: "zsa-ff-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-ff-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-ff-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench."));
    builder(task);
    if (!partDone(4)) return;
    const box = el("div", {class: "zsa-ff-done"}, task);
    el("p", {}, box, t("A moving fluid keeps its mass and its energy. Continuity says it speeds up where the pipe narrows, and Bernoulli's equation says its pressure drops there. The same energy idea gives v = √(2gh) for water leaving a tank."));
    el("p", {class: "zsa-ff-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-ff", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-ff-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Fluid Flow Lab")], [t("Run number (seed)"), String(seed)]];
    trials.forEach((r, i) => rows.push([t("Pipe trial {n}", {n: i + 1}), t("{q}, {section}: t₁ = {t1} s, t₂ = {t2} s, h₁ = {h1} cm, h₂ = {h2} cm",
      {q: qText(r.q), section: sectionName(r.d), t1: model.fix(r.t1, 3), t2: model.fix(r.t2, 3), h1: model.cm1(r.h1), h2: model.cm1(r.h2)})]));
    rows.push([t("Pipe X: narrow section"), ok(checks.xd) ? run.x.toFixed(1) + " cm" : kit.BLANK]);
    const P0 = model.pressure(model.PRESET.q, model.PRESET.d);
    rows.push([t("P₁ − P₂ from the standpipes (0.50 L/s, 2.0 cm)"), ok(checks.dp) ? P0.right : kit.BLANK]);
    rows.push([t("P₁ − P₂ from Bernoulli's equation"), ok(checks.bern) ? P0.bern : kit.BLANK]);
    drains.slice().sort((a, b) => a.h - b.h).forEach(r => rows.push([t("Tank depth {h} cm", {h: r.h}), "v = " + model.ms(r.v) + "; v² = " + model.fix(r.v2, 3) + " m²/s²; " + t("lands at {x} m", {x: num2(r.x)})]));
    const f = tankFit();
    rows.push([t("Best-fit line, v² against h"), f && drains.length >= 2 ? fitText(f) : kit.BLANK]);
    rows.push([t("g from the slope"), ok(checks.g) && f ? model.gravity(f.slope).right : kit.BLANK]);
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
    kit.relink(root, i18n, ["zsa-ff-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-ff:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing, opens the question's part and sets
  // the pump or the tank to the question's settings, with the hole closed. Trials and answers already made in that run
  // are kept. No dye is released, no trial is recorded and no answer is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    if (s.q) flow.q = s.q === "cq" ? run.cq : s.q === "pq" ? run.pq : s.q;
    if (s.d) flow.d = s.d;
    if (s.h) tank.h = s.h === "eh" ? run.eh : s.h;
    tank.open = false; pipeNote = null; tankNote = null;
    render();
  }
  root.addEventListener("zsa-ff:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
