(function () {
  "use strict";
  // Is This Water Safe? Copper Dilution Lab: the page. Students act as a water quality technician. They change the
  // federal action level for copper (1.3 mg/L) to mol/L, make colorimeter standards from a stock solution in two
  // dilution steps (M1V1 = M2V2), calibrate the colorimeter, test four taps, dilute the samples that read over range,
  // multiply by the dilution factor and decide which taps are safe. One tap is a trap: its diluted sample reads below
  // the limit, but the tap water is above it.
  // All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Answers
  // are chosen, never typed. Nothing is stored or sent: the run lives in the URL (?seed=) so a reload, a language
  // switch or a teacher's link opens the same run.
  const root = document.querySelector('[data-zsa-activity="water-safe-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-ws:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ws:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-ws-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/chemistry/unit-7-solutions/dilutions/";
  const ACTIVITY = "https://activities.zornscience.org/water-safe-lab/";
  const f = model.fmt;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-ws-runbar", "zsa-ws-track", "zsa-ws-bench", "zsa-ws-task", "zsa-ws-live", "zsa-ws-check"]);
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
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    copy: "M9 9h10v11H9zM5 15V4h10",
    pipet: "M15 3l6 6M18 6l-9 9-3 1 1-3 9-9M6 16l-3 5",
    drop: "M12 3c3.5 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6 6-11z",
    flask: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3",
    eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    tap: "M4 9h9a3 3 0 0 1 3 3v2M8 9V6h4v3M16 17v.5M16 20v.5"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-ws-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // A list of tap letters in words: "B", "B and C", "B, C and D".
  function list(letters) {
    if (letters.length === 1) return letters[0];
    if (letters.length === 2) return t("{a} and {b}", {a: letters[0], b: letters[1]});
    return t("{a}, {b} and {c}", {a: letters[0], b: letters[1], c: letters[2]});
  }

  // ---- Runs ----
  // The current run keeps its progress in memory while the page is open. A new run number clears it.
  let seed, st, run, busy = null, timer = null, progress = 1, confirmNew = false;
  const blankAnswer = () => ({value: null, result: null, tries: 0});
  function useSeed(value) {
    stopTimer();
    seed = value;
    run = model.generate(seed);
    const answers = {};
    ["limit", "step1", "volume", "factor", "high", "trap"].forEach(id => { answers[id] = blankAnswer(); });
    answers.verdict = {value: {}, result: null, tries: 0};
    st = {done: 0, answers, steps: steps(run)};
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }

  // ---- The procedure ----
  // Steps in order, actions and checks mixed. Part 1 sets the limit, Part 2 makes the standards and calibrates the
  // colorimeter, Part 3 tests the taps and dilutes the ones that read over range, Part 4 works out the tap water and
  // decides. The over range taps (and so the dilution steps) come from the run.
  function steps(r) {
    const list = [
      {id: "limit", phase: 1, check: true},
      {id: "pipet", phase: 2, dur: 900, icon: "pipet"},
      {id: "fill", phase: 2, dur: 900, icon: "flask"},
      {id: "step1", phase: 2, check: true},
      {id: "volume", phase: 2, check: true},
      {id: "standards", phase: 2, dur: 1400, icon: "pipet"},
      {id: "calibrate", phase: 2, dur: 1200, icon: "eye"}
    ];
    r.taps.forEach(x => list.push({id: "test", tap: x.tap, phase: 3, dur: 700, icon: "eye", reading: "tap"}));
    r.taps.filter(x => x.reading === null).forEach(x => {
      list.push({id: "dilute", tap: x.tap, phase: 3, dur: 1000, icon: "pipet"});
      list.push({id: "retest", tap: x.tap, phase: 3, dur: 700, icon: "eye", reading: "diluted"});
    });
    list.push({id: "factor", phase: 4, check: true});
    r.taps.filter(x => x.reading === null).forEach(x => list.push({id: x.role, tap: x.tap, phase: 4, check: true}));
    list.push({id: "verdict", phase: 4, check: true});
    return list;
  }
  const finished = () => st.done >= st.steps.length;
  const current = () => finished() ? null : st.steps[st.done];
  const stepDone = (id, tap) => {
    const i = st.steps.findIndex(s => s.id === id && (tap === undefined || s.tap === tap));
    return i >= 0 && i < st.done;
  };
  const phase = () => finished() ? 4 : current().phase;
  const phaseName = n => n === 1 ? t("Set the limit") : n === 2 ? t("Make the standards") : n === 3 ? t("Test the taps") : t("Decide which taps are safe");
  const tapOf = letter => run.taps.find(x => x.tap === letter);

  // Readings taken so far, in order: {key, label, value}.
  function readings() {
    return st.steps.slice(0, st.done).filter(s => s.reading).map(s => {
      const x = tapOf(s.tap);
      if (s.reading === "tap") return {key: "tap:" + s.tap, label: t("Tap {tap}", {tap: s.tap}), value: x.reading === null ? t("Over range") : f.units(x.reading)};
      return {key: "diluted:" + s.tap, label: t("Tap {tap}, diluted (5.00 mL to 25.00 mL)", {tap: s.tap}), value: f.units(x.diluted)};
    });
  }

  // ---- Doing things ----
  function stopTimer() { if (timer) { clearTimeout(timer); timer = null; } busy = null; progress = 1; }
  // Redraw the task card without losing the student's place: focus goes back to the same control if it still exists.
  function redrawTask(fallback) {
    const active = document.activeElement, task = $("task");
    const inside = active && (task.contains(active) || active === document.body);
    const key = active && task.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawTask();
    if (!inside) return;
    const found = [key, fallback].map(k => k && task.querySelector('[data-zsa-key="' + k + '"]')).find(Boolean);
    if (found) { found.focus(); showStep(); }
  }
  function perform() {
    const a = current();
    if (!a || a.check || busy) return;
    if (reduced) { complete(a); return; }
    busy = a;
    progress = 0;
    drawBench(); redrawTask("act");
    announce(startText(a));
    const stepsN = 6, each = a.dur / stepsN;
    let step = 0;
    const tick = () => {
      step += 1;
      progress = step / stepsN;
      if (step >= stepsN) { timer = null; complete(a); return; }
      drawBench();
      timer = setTimeout(tick, each);
    };
    timer = setTimeout(tick, each);
  }
  function complete(a) {
    busy = null;
    progress = 1;
    const before = phase();
    st.done += 1;
    drawBench(); drawTrack(); drawTask();
    const next = current();
    announce(doneText(a) + (next && next.phase !== before ? " " + t("Go on to {part}.", {part: phaseName(next.phase)}) : ""));
    focusNext(next && next.phase !== before);
  }
  // After a step: the next action button, the next check's first choice, or the task title when a new part starts.
  function focusNext(newPart) {
    const task = $("task");
    // After calibration or the final sample, keep the instrument reading
    // with the first control of the new part. The live message names it.
    if (newPart && !(small.matches && phase() >= 3)) { $("task-title").focus(); return; }
    const target = finished() ? task.querySelector('[data-zsa-key="copy"]') : task.querySelector('[data-zsa-key="act"]') || task.querySelector(".zsa-ws-current input");
    if (target) target.focus(); else $("task-title").focus();
    showStep();
  }
  function startText(a) {
    if (a.id === "pipet") return t("Pipetting 10.00 mL of the stock solution into the flask.");
    if (a.id === "fill") return t("Filling the flask to the line with distilled water.");
    if (a.id === "standards") return t("Making the four standards.");
    if (a.id === "calibrate") return t("Adding the color reagent and measuring the standards.");
    if (a.id === "dilute") return t("Diluting the sample from tap {tap}.", {tap: a.tap});
    return t("Testing the sample.");
  }
  function doneText(a) {
    const x = a.tap ? tapOf(a.tap) : null;
    if (a.id === "pipet") return t("10.00 mL of 0.0100 M copper(II) sulfate is in the 100.0 mL volumetric flask.");
    if (a.id === "fill") return t("The flask is filled to the line and mixed. It holds 100.0 mL of solution.");
    if (a.id === "standards") return t("The four standards are made: 1.00, 2.00, 3.00 and 4.00 × 10⁻⁵ M.");
    if (a.id === "calibrate") return t("The colorimeter is calibrated from 0 to 4.00 × 10⁻⁵ M. The absorbances are in the Calibration table.");
    if (a.id === "dilute") return t("The sample from tap {tap} is diluted: 5.00 mL in a 25.00 mL flask, filled to the line.", {tap: a.tap});
    if (a.id === "test" && x.reading === null) return t("Tap {tap}: Over range. The sample is darker than the top standard, so the colorimeter cannot read it.", {tap: a.tap});
    if (a.id === "test") return t("Tap {tap}: {value}. The reading is in the Data table.", {tap: a.tap, value: f.units(x.reading)});
    return t("Tap {tap}, diluted: {value}. The reading is in the Data table.", {tap: a.tap, value: f.units(x.diluted)});
  }
  function actionLabel(a) {
    if (a.id === "pipet") return t("Pipet 10.00 mL of the 0.0100 M stock solution into a 100.0 mL volumetric flask");
    if (a.id === "fill") return t("Fill the flask to the line with distilled water and mix");
    if (a.id === "standards") return t("Make the four standards");
    if (a.id === "calibrate") return t("Add the color reagent to each standard and calibrate the colorimeter");
    if (a.id === "test") return t("Test tap {tap}", {tap: a.tap});
    if (a.id === "dilute") return t("Dilute tap {tap}: 5.00 mL into a 25.00 mL volumetric flask", {tap: a.tap});
    return t("Test the diluted sample from tap {tap}", {tap: a.tap});
  }
  function actionNote(a) {
    if (a.id === "pipet") return t("The stock solution is 0.0100 M copper(II) sulfate. A volumetric pipet delivers exactly 10.00 mL. Wear goggles: copper(II) sulfate is harmful if swallowed.");
    if (a.id === "fill") return t("Add distilled water until the bottom of the meniscus sits on the line, then stopper the flask and turn it over several times. The final volume is 100.0 mL.");
    if (a.id === "standards") return t("Pipet 1.00, 2.00, 3.00 and 4.00 mL of the 1.00 × 10⁻³ M solution into four 100.0 mL volumetric flasks, and fill each to the line. They are 1.00, 2.00, 3.00 and 4.00 × 10⁻⁵ M.");
    if (a.id === "calibrate") return t("Copper ions are almost colorless this dilute. The color reagent turns them purple: the more copper, the darker the purple. The reagent is a powder, so the volume does not change.");
    if (a.id === "test") return stepDone("test", run.taps[0].tap) ? t("Each sample gets the same color reagent as the standards.")
      : t("Each sample gets the same color reagent as the standards. The colorimeter can only read up to the top standard, 4.00 × 10⁻⁵ M.");
    if (a.id === "dilute") return t("The sample is too concentrated to read. Diluting it makes the copper 5 times less concentrated. Write down both volumes: you need them for the dilution factor.");
    return t("The diluted sample has less copper in each liter than the tap water. Keep that in mind when you compare it with the limit.");
  }

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-ws-barinfo"}, bar);
    el("p", {class: "zsa-ws-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-ws-barmeta"}, info, t("Four taps and one copper limit. You are the water quality technician."));
    const side = el("div", {class: "zsa-ws-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-ws-confirm", id: "zsa-ws-confirm"}, side, t("A new run gives new taps and clears your readings and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-ws-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); bar.querySelector('[data-zsa-key="new"]').focus(); });
    } else {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        if (st.done === 0 && !st.answers.limit.value) { startNew(); return; }
        confirmNew = true; drawBar();
        bar.querySelector('[data-zsa-key="new-yes"]').focus();
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The taps are new, and the lab starts over."));
    $("task-title").focus();
  }

  // ---- Progress track ----
  function drawTrack() {
    const listNode = $("track");
    listNode.replaceChildren();
    const now = phase();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-ws-trackstep", "aria-current": n === now ? "step" : null}, listNode);
      el("span", {class: "zsa-ws-tracknum", "aria-hidden": "true"}, li, String(n));
      el("span", {}, li, phaseName(n));
      const done = n < now || (n === 4 && finished());
      if (done) { const mark = el("span", {class: "zsa-ws-trackdone", "aria-hidden": "true"}, li); icon("check", mark); el("span", {class: "zsa-sr-only"}, li, " " + t("(done)")); }
    });
  }

  // ---- The bench ----
  const PURPLE = "#6d28d9";
  // Purple for a concentration in units (darker with more copper), or the pale blue of copper(II) sulfate.
  const tint = units => units === null ? 0.95 : Math.min(0.9, 0.12 + units / model.TOP * 0.6);
  function scene() {
    const s = {stage: 0, standards: false, colored: false, tested: [], diluting: null, diluted: [], display: "--"};
    const busyId = busy && busy.id;
    if (stepDone("pipet") || busyId === "pipet") s.stage = 1;
    if (stepDone("fill")) s.stage = 2;
    if (busyId === "fill") s.stage = progress >= 1 ? 2 : 1.5;
    s.standards = stepDone("standards") || (busyId === "standards" && progress > 0.4);
    s.colored = stepDone("calibrate") || (busyId === "calibrate" && progress > 0.3);
    if (stepDone("calibrate")) s.display = t("Calibrated");
    run.taps.forEach(x => {
      if (stepDone("test", x.tap)) s.tested.push(x.tap);
      if (stepDone("dilute", x.tap)) s.diluted.push(x.tap);
    });
    // The display shows the last reading.
    const last = readings().pop();
    if (last) s.display = last.value;
    if (busyId === "dilute") s.diluting = busy.tap;
    else if (s.diluted.length) s.diluting = s.diluted[s.diluted.length - 1];
    return s;
  }
  function sceneText(s) {
    const parts = [];
    parts.push(s.stage === 0 ? t("A bottle of 0.0100 M copper(II) sulfate stock solution and an empty 100.0 mL volumetric flask are on the bench.")
      : s.stage < 2 ? t("The 100.0 mL volumetric flask holds 10.00 mL of the stock solution.")
        // The concentration is the first question, so the description names it only once it is answered.
        : stepDone("step1") ? t("The 100.0 mL volumetric flask is full to the line with 1.00 × 10⁻³ M copper(II) sulfate.")
          : t("The 100.0 mL volumetric flask is full to the line with copper(II) sulfate solution."));
    if (s.standards) parts.push(s.colored ? t("Four standards from 1.00 to 4.00 × 10⁻⁵ M are purple, darker with more copper.") : t("Four standards from 1.00 to 4.00 × 10⁻⁵ M are almost colorless."));
    parts.push(s.tested.length ? t("Tap water samples tested: {taps}.", {taps: list(s.tested)}) : t("Four tap water samples, A to D, wait to be tested."));
    if (s.diluting) parts.push(t("A 25.00 mL volumetric flask holds the diluted sample from tap {tap}.", {tap: s.diluting}));
    parts.push(t("The colorimeter shows: {display}.", {display: s.display}));
    return parts.join(" ");
  }
  // Helpers first. All sizes are drawing units; nothing here feeds the results.
  const paint = name => "url(#zsa-ws-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  const caption = (p, x, y, cls, text, anchor) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls, "aria-hidden": "true"}, p, text);
  // detail: shading that high contrast mode leaves out. wet: every liquid.
  const detail = {class: "zsa-ws-detail"}, wet = {class: "zsa-ws-liquid"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-ws-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [color, opacity] = spec.split("/");
        svg("stop", {offset: i / (stops.length - 1), "stop-color": "#" + color, "stop-opacity": opacity}, g);
      });
    }
    const down = {x2: 0, y2: 1};
    gradient("wall", "14253a 22405b 1b334a", down);
    gradient("table", "5b6c7b 34434f 1f2b36", down);
    gradient("glow", "bfe6ff/.32 bfe6ff/.1 bfe6ff/0", {}, true);
    gradient("steel", "f4f8fa b9c7d1 72838f", down);
    gradient("dark", "3c4a57 1f2b35 0f1821", down);
    gradient("glass", "ffffff/.65 ffffff/.1 ffffff/0 8fb3c9/.35");
    gradient("bottle", "d9f1ff/.9 a9d5ec/.75 7fb6d3/.85");
    gradient("rubber", "7d1f1a d8564d a5312a 6a1814");
    gradient("case", "eef3f6 c9d5dd 93a4b0", down);
    gradient("board", "a9784a 7a4f28 55351a", down);
    gradient("stock", "a9e1fb 6cc3f0 3f9fd6", down);
    return defs;
  }
  // The wall and the table run past the picture on every side, so a wide or short card has no empty edges.
  function room(pic, table, width) {
    rect(pic, -1500, -500, 4000, 1400, 0, paint("wall"));
    oval(pic, width / 2, table * .5, width * .56, table * .66, paint("glow"), detail);
    rect(pic, -1500, table, 4000, 800, 0, paint("table"));
    line(pic, `M-1500 ${table}H2500`, "#8ea0ae", 2.5, detail);
  }
  // A volumetric flask standing at x, base: a round bulb and a long neck with a line. fill is 0 to 1.
  let clips = 0;
  function flask(parent, x, base, k, fill, color, opacity, tag) {
    const g = group(parent, {transform: `translate(${x} ${base}) scale(${k})`});
    const shape = "M-11 -205V-122C-14 -106 -54 -92 -54 -44C-54 -14 -44 0 -30 0H30C44 0 54 -14 54 -44C54 -92 14 -106 11 -122V-205";
    if (fill > 0) {
      const id = "zsa-ws-clip-" + (clips += 1), level = 165 * fill;
      path(svg("clipPath", {id}, g), shape + "Z", "white");
      rect(g, -60, -level, 120, level, 0, "#ffffff", {"fill-opacity": .8, "clip-path": `url(#${id})`, ...detail});
      rect(g, -60, -level, 120, level, 0, color, {"fill-opacity": opacity.toFixed(2), "clip-path": `url(#${id})`, ...wet});
    }
    path(g, shape, paint("glass"), {stroke: "#e4f1f8", "stroke-width": 3.5 / Math.sqrt(k)});
    line(g, "M-13 -165H13", "#96fdd7", 3 / k);
    line(g, "M-38 -58Q-36 -84 -18 -96", "#ffffff", 6, {opacity: .75, ...detail});
    if (fill === 1) path(g, "M-13 -207H13L10 -190H-10ZM-9 -220H9V-207H-9Z", paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
    if (tag) {
      const w = tag.length * 11 + 14, one = tag.length === 1;
      if (one) rect(g, -22, -70, 44, 40, 5, "#ffffff", {stroke: "#54697a", "stroke-width": 1.5});
      else rect(g, -w / 2, -56, w, 30, 5, "#ffffff", {stroke: "#54697a", "stroke-width": 1.5});
      caption(g, 0, one ? -39 : -33, one ? "zsa-ws-bottlelabel" : "zsa-ws-tag", tag);
    }
  }
  // A tap water sample bottle. The small ones on the shelf have no letter.
  function bottle(parent, x, base, k, letter, color, opacity) {
    const g = group(parent, {transform: `translate(${x} ${base}) scale(${k})`});
    path(g, "M-14 -150H14V-134Q38 -126 38 -104V-9Q38 0 29 0H-29Q-38 0 -38 -9V-104Q-38 -126 -14 -134Z", "#e8f4fa", {"fill-opacity": .55, stroke: "none", ...detail});
    path(g, "M-35 -98H35V-9Q35 -3 29 -3H-29Q-35 -3 -35 -9Z", color, {"fill-opacity": opacity.toFixed(2), ...wet});
    path(g, "M-14 -150H14V-134Q38 -126 38 -104V-9Q38 0 29 0H-29Q-38 0 -38 -9V-104Q-38 -126 -14 -134Z", paint("glass"), {stroke: "#e4f1f8", "stroke-width": 3.5});
    rect(g, -19, -168, 38, 22, 4, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
    line(g, "M-27 -88V-22", "#ffffff", 5, {opacity: .6, ...detail});
    rect(g, -24, -66, 48, 42, 4, "#ffffff", {stroke: "#54697a", "stroke-width": 1.5});
    if (letter) caption(g, 0, -34, "zsa-ws-bottlelabel", letter);
  }
  function stockBottle(parent, x, base, k, words) {
    const g = group(parent, {transform: `translate(${x} ${base}) scale(${k})`});
    path(g, "M-54 -108H54V-10Q54 -4 48 -4H-48Q-54 -4 -54 -10Z", paint("stock"), wet);
    path(g, "M-20 -168H20V-150Q58 -142 58 -116V-11Q58 0 47 0H-47Q-58 0 -58 -11V-116Q-58 -142 -20 -150Z", paint("glass"), {stroke: "#e4f1f8", "stroke-width": 3.5});
    rect(g, -26, -174, 52, 12, 5, "#eef6fb", {stroke: "#6d8494", "stroke-width": 2});
    rect(g, -51, -84, 102, 62, 4, "#ffffff", {stroke: "#54697a", "stroke-width": 1.5});
    if (words) { caption(g, 0, -58, "zsa-ws-tag", "0.0100 M"); caption(g, 0, -32, "zsa-ws-tag", "CuSO₄"); }
  }
  // A volumetric pipet with its bulb on top. y is the tip; full is how much of it still holds solution.
  function pipet(pic, x, y, full) {
    const g = group(pic, {transform: `translate(${x} ${y})`}), body = "M-2 0L-4 -34Q-13 -46 -13 -62T-4 -92V-152H4V-92Q13 -78 13 -62T4 -34L2 0Z";
    path(g, body, "#f4fafd", {"fill-opacity": .5, ...detail});
    if (full > 0) {
      const id = "zsa-ws-clip-" + (clips += 1);
      path(svg("clipPath", {id}, g), body, "white");
      rect(g, -14, -130 * full, 28, 130 * full, 0, paint("stock"), {"clip-path": `url(#${id})`, ...wet});
    }
    path(g, body, paint("glass"), {stroke: "#e4f1f8", "stroke-width": 2.5});
    path(g, "M-8 -146Q-19 -162 -17 -178Q-14 -196 0 -196T17 -178Q19 -162 8 -146Z", paint("rubber"), {stroke: "#4a0f0c", "stroke-width": 2.5});
  }
  function washBottle(pic, x, base, pouring) {
    line(pic, `M${x} ${base - 128}V${base - 176}Q${x - 6} ${base - 214} ${x - 62} ${base - 218}Q${x - 78} ${base - 218} ${x - 82} ${base - 208}`, "#e4f1f8", 6);
    path(pic, `M${x - 14} ${base - 124}H${x + 14}Q${x + 32} ${base - 108} ${x + 32} ${base - 88}V${base - 9}Q${x + 32} ${base} ${x + 23} ${base}H${x - 23}Q${x - 32} ${base} ${x - 32} ${base - 9}V${base - 88}Q${x - 32} ${base - 108} ${x - 14} ${base - 124}Z`, "#e6f1f7", {stroke: "#6d8494", "stroke-width": 2.5});
    path(pic, `M${x - 28} ${base - 66}H${x + 28}V${base - 9}Q${x + 28} ${base - 4} ${x + 22} ${base - 4}H${x - 22}Q${x - 28} ${base - 4} ${x - 28} ${base - 9}Z`, "#a9d9f2", {"fill-opacity": .8, ...wet});
    line(pic, `M${x - 20} ${base - 92}V${base - 18}`, "#ffffff", 5, {opacity: .8, ...detail});
    rect(pic, x - 18, base - 138, 36, 16, 4, "#c0392f", {stroke: "#5c1512", "stroke-width": 2});
    if (pouring) line(pic, `M${x - 82} ${base - 204}V${base - 60}`, "#a9d9f2", 4);
  }
  // The colorimeter: its display, and a sample tube standing in it once something has been measured.
  function colorimeter(pic, s, shade) {
    rect(pic, 612, 188, 58, 34, 6, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
    if (shade !== null) {
      rect(pic, 627, 140, 28, 62, 3, "#ffffff", {"fill-opacity": .8, ...detail});
      rect(pic, 627, 154, 28, 48, 2, PURPLE, {"fill-opacity": shade.toFixed(2), ...wet});
      rect(pic, 627, 140, 28, 62, 3, "none", {stroke: "#e4f1f8", "stroke-width": 3});
    }
    path(pic, "M484 210H676Q688 210 689 222L696 360Q696 374 682 374H478Q464 374 464 360L471 222Q472 210 484 210Z", paint("case"), {stroke: "#46596a", "stroke-width": 3});
    rect(pic, 612, 204, 58, 9, 3, "#0f1821", detail);
    rect(pic, 474, 226, 212, 56, 8, "#041512", {stroke: "#3b5160", "stroke-width": 3});
    caption(pic, 580, 263, "zsa-ws-readout", s.display);
    caption(pic, 480, 330, "zsa-ws-plate", t("Colorimeter"), "start");
    oval(pic, 632, 322, 11, 11, "#1e8e5a", {stroke: "#0f4a2f", "stroke-width": 2});
    oval(pic, 664, 322, 11, 11, "#33475a", {stroke: "#14212e", "stroke-width": 2});
    line(pic, "M482 350H678M482 360H678", "#7b8d9a", 3, detail);
  }
  // A picture of the town's water tower on the wall.
  function poster(pic) {
    const g = group(pic, detail);
    rect(g, 486, 14, 108, 114, 5, "#f4f8fa", {stroke: "#5b6c7b", "stroke-width": 3});
    rect(g, 493, 21, 94, 100, 2, "#bfe2f5");
    path(g, "M493 104Q520 92 545 102T587 98V121H493Z", "#6fae6a");
    path(g, "M526 104L532 66M554 104L548 66M540 108V66M529 86H551", "none", {stroke: "#54697a", "stroke-width": 3});
    path(g, "M516 46H564V58Q560 70 540 70T516 58Z", "#e9eff3", {stroke: "#54697a", "stroke-width": 2});
    path(g, "M512 47L540 30L568 47Z", "#c0392f", {stroke: "#5c1512", "stroke-width": 2});
  }

  // On phones the task card holds the drawing and meter. Keep the same
  // container while the animation redraws it, even between task updates.
  const phone = matchMedia("screen and (max-width:600px)");
  const small = matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
  let sceneBox;
  function placeScene() {
    const task = $("task"), bench = $("bench");
    if (phone.matches !== (task.nextElementSibling === bench)) {
      if (bench.contains(document.activeElement)) {
        if (phone.matches) bench.before(task); else bench.after(task);
      } else if (phone.matches) task.after(bench); else task.before(bench);
    }
    const action = phone.matches && task.querySelector('[data-zsa-key="act"], .zsa-ws-current [data-zsa-key^="check-"]');
    if (action) action.parentElement.before(sceneBox);
    else if (sceneBox.parentNode !== bench) bench.prepend(sceneBox);
  }
  function showStep() {
    const active = document.activeElement;
    if (!$("task").contains(active)) return;
    const scene = sceneBox.getBoundingClientRect(), control = active.getBoundingClientRect();
    let top = Math.min(scene.top, control.top) - 8, bottom = Math.max(scene.bottom, control.bottom) + 8;
    const safety = $("task").querySelector(".zsa-ws-safety");
    if (safety) {
      const above = Math.min(top, safety.getBoundingClientRect().top - 8);
      if (bottom - above <= innerHeight) top = above;
    }
    const row = (active.closest(".zsa-ws-current") || $("task")).querySelector(".zsa-ws-row").getBoundingClientRect();
    if (row.bottom + 8 - top <= innerHeight) bottom = Math.max(bottom, row.bottom + 8);
    const feedback = $("task").querySelector(".zsa-ws-current .zsa-ws-feedback");
    if (feedback && feedback.getBoundingClientRect().bottom + 8 - top <= innerHeight) {
      bottom = Math.max(bottom, feedback.getBoundingClientRect().bottom + 8);
    }
    if (bottom - top <= innerHeight && (top < 0 || bottom > innerHeight)) {
      window.scrollBy({top: top < 0 ? top : bottom - innerHeight, behavior: "instant"});
    }
  }
  phone.addEventListener("change", () => { placeScene(); showStep(); });
  matchMedia("(orientation: landscape)").addEventListener("change", showStep);
  $("task").addEventListener("focusin", e => {
    if (e.target.matches(":focus-visible")) showStep();
  });

  function drawBench() {
    const bench = $("bench");
    bench.replaceChildren();
    const s = scene();
    if (!sceneBox) sceneBox = el("div", {class: "zsa-ws-scenebox"}, bench);
    if (!sceneBox.isConnected) bench.append(sceneBox);
    const box = sceneBox;
    box.replaceChildren();
    const head = el("h2", {class: "zsa-ws-benchtitle"}, box, t("Lab bench") + " ");
    el("span", {}, head, phaseName(phase()));
    const pic = svg("svg", {viewBox: "0 0 700 430", class: "zsa-ws-scene", role: "img", "aria-labelledby": "zsa-ws-scene-title"}, box);
    svg("title", {id: "zsa-ws-scene-title"}, pic, sceneText(s));
    materials(pic);
    room(pic, 360, 700);
    poster(pic);
    rect(pic, 14, 118, 432, 11, 3, paint("board"), {stroke: "#3b2410", "stroke-width": 2});
    path(pic, "M52 129H70L52 146ZM408 129H390L408 146Z", "#55351a", detail);

    // What the step uses stands on the table. The rest waits on the shelf: first the stock solution and its flask, then
    // the four standards with the colorimeter, then the four taps.
    const TABLE = 376, SHELF = 118, BLUE = "#38b6ee";
    const making = !stepDone("standards") && !(busy && busy.id === "standards"), testing = stepDone("calibrate");
    const pour = busy && busy.id === "pipet";
    const first = (x, base, k, tag) => flask(pic, x, base, k, s.stage === 0 ? 0 : s.stage < 2 ? .12 + (s.stage > 1 ? .7 * progress : 0) : 1, BLUE, s.stage < 2 ? .75 : .3, tag);
    const standards = (x, step, base, k, tag) => model.STANDARDS.forEach((mL, i) =>
      flask(pic, x + i * step, base, k, s.standards ? 1 : 0, s.colored ? PURPLE : BLUE, s.colored ? tint((i + 1) * 100) : .16, tag ? (i + 1) + ".00" : null));
    const taps = (x, step, base, k, tag) => run.taps.forEach((tap, i) => {
      const tested = s.tested.includes(tap.tap);
      bottle(pic, x + i * step, base, k, tag ? tap.tap : null, tested ? PURPLE : BLUE, tested ? tint(tap.reading) : .16);
    });
    const words = (x, y, text, anchor) => caption(pic, x, y, "zsa-ws-svglabel", text, anchor);
    if (making) {
      if (!pour) pipet(pic, 76, TABLE - 16, 0);
      stockBottle(pic, 76, TABLE, 1, true);
      taps(45, 46, SHELF, .5); standards(268, 48, SHELF, .42);
      first(310, TABLE, .93, "100.0 mL");
      if (pour) pipet(pic, 310, TABLE - 150, 1 - progress);
      washBottle(pic, 416, TABLE, busy && busy.id === "fill");
      words(10, 413, t("Stock"), "start"); words(340, 154, t("Standards")); words(114, 154, t("Tap water"));
      if (stepDone("step1")) caption(pic, 310, 413, "zsa-ws-small-label", "1.00 × 10⁻³ M");
    } else {
      stockBottle(pic, 46, SHELF, .5); first(116, SHELF, .42);
      words(14, 154, t("Stock"), "start");
      if (testing) {
        standards(248, 52, SHELF, .42); taps(48, 86, TABLE, 1, true);
        words(330, 154, t("Standards")); words(177, 413, t("Tap water"));
      } else {
        standards(64, 110, TABLE, 1, true); taps(278, 46, SHELF, .5);
        words(12, 413, t("Standards"), "start"); words(346, 154, t("Tap water"));
        caption(pic, 446, 413, "zsa-ws-small-label", "× 10⁻⁵ M", "end");
      }
    }
    // Dilution flask (25.00 mL) when a sample has been diluted
    if (s.diluting) {
      const x = tapOf(s.diluting), now = busy && busy.id === "dilute";
      flask(pic, 402, TABLE, .8, now ? Math.max(.2, progress) : 1, PURPLE, now ? .95 * (1 - progress) + tint(x.diluted) * progress : tint(x.diluted), s.diluting);
      caption(pic, 402, 413, "zsa-ws-small-label", "25.00 mL");
    }
    const seen = st.steps.slice(0, st.done).filter(k => k.reading).pop(), sample = seen && tapOf(seen.tap);
    colorimeter(pic, s, seen ? tint(seen.reading === "tap" ? sample.reading : sample.diluted) : s.colored ? tint(model.TOP) : null);

    // The last reading, in words for everyone (the drawing's display is hidden from screen readers).
    const meterBox = el("div", {class: "zsa-ws-meter"}, box);
    const all = readings();
    const last = all[all.length - 1];
    el("p", {class: "zsa-ws-meterlabel", id: "zsa-ws-meterlabel"}, meterBox, last ? t("Last reading: {what}", {what: last.label}) : t("Last reading"));
    const display = el("p", {class: "zsa-ws-display", id: "zsa-ws-display"}, meterBox);
    el("span", {"data-zsa-key": "reading"}, display, last ? last.value : "--");
    el("p", {class: "zsa-ws-small zsa-ws-meternote"}, meterBox, last ? t("Every reading goes into the Data table.") : t("No readings yet."));
    const tables = el("div", {class: "zsa-ws-tables"}, bench);
    // Calibration table
    if (stepDone("calibrate")) {
      const wrap = el("div", {class: "zsa-ws-tablewrap", tabindex: "0", role: "region", "aria-label": t("Calibration")}, tables);
      const table = el("table", {class: "zsa-ws-table"}, wrap);
      el("caption", {}, table, t("Calibration"));
      const hr = el("tr", {}, el("thead", {}, table));
      el("th", {scope: "col"}, hr, t("Standard"));
      el("th", {scope: "col"}, hr, t("Absorbance"));
      const body = el("tbody", {}, table);
      model.STANDARDS.forEach((mL, i) => {
        const row = el("tr", {}, body);
        el("th", {scope: "row"}, row, f.units((i + 1) * 100));
        el("td", {}, row, f.absorbance((i + 1) * 100 * model.UNIT * model.SLOPE));
      });
    }
    // Data table
    const wrap = el("div", {class: "zsa-ws-tablewrap", tabindex: "0", role: "region", "aria-label": t("Data")}, tables);
    const table = el("table", {class: "zsa-ws-table"}, wrap);
    el("caption", {}, table, t("Data"));
    const hr = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, hr, t("Sample"));
    el("th", {scope: "col"}, hr, t("Copper reading"));
    const body = el("tbody", {}, table);
    if (!all.length) { const r = el("tr", {}, body); el("td", {colspan: "2"}, r, t("No readings yet.")); }
    all.forEach(k => { const row = el("tr", {}, body); el("th", {scope: "row"}, row, k.label); el("td", {}, row, k.value); });
  }

  // ---- The checks ----
  const res = () => model.results(run);
  const ok = a => !!(a && a.result && a.result.ok);
  // The choices of a check: the right value and three common mistakes, smallest first, as [key, label].
  function choices(id) {
    const c = res()[id];
    const format = {limit: x => f.molar(x, 2), step1: x => f.molar(x), volume: x => f.mL(x) + " mL", factor: f.factor, high: x => f.molar(x), trap: x => f.molar(x)}[id];
    return [["right", c.right]].concat(Object.entries(c.mistakes)).sort((x, y) => x[1] - y[1]).map(([key, v]) => [key, format(v)]);
  }
  function values(id) {
    const step = st.steps.find(s => s.id === id), x = step && step.tap ? tapOf(step.tap) : null;
    return x ? {tap: x.tap, r: f.units(x.diluted), c: f.units(x.conc)} : {};
  }
  function legend(id) {
    if (id === "limit") return t("The action level for copper is 1.3 mg/L. What is it in mol/L?");
    if (id === "step1") return t("You pipetted 10.00 mL of 0.0100 M copper(II) sulfate into a 100.0 mL volumetric flask and filled it to the line. What is the new concentration?");
    if (id === "volume") return t("How many mL of the 1.00 × 10⁻³ M solution do you need to make 100.0 mL of the 2.00 × 10⁻⁵ M standard?");
    if (id === "factor") return t("You diluted 5.00 mL of tap water to 25.00 mL. What is the dilution factor?");
    return t("The diluted sample from tap {tap} read {r}. What is the copper concentration in the water from tap {tap}?", values(id));
  }
  function checkFeedback(id, key) {
    const v = values(id);
    if (key === "none") return t("Pick one answer.");
    if (id === "limit") {
      if (key === "right") return t("Right. 1.3 mg/L ÷ 1000 mg/g ÷ 63.55 g/mol = 2.0 × 10⁻⁵ mol/L. A tap above 2.0 × 10⁻⁵ M is not safe to drink.");
      if (key === "mg") return t("That treats the milligrams as grams. Change 1.3 mg to 0.0013 g first, then divide by 63.55 g/mol.");
      if (key === "times") return t("That multiplies by the molar mass. To go from grams to moles, divide by 63.55 g/mol.");
      return t("That is grams per liter, not moles per liter. Divide 0.0013 g/L by the molar mass of copper, 63.55 g/mol.");
    }
    if (id === "step1") {
      if (key === "right") return t("Right. M₂ = M₁V₁ ÷ V₂ = 0.0100 M × 10.00 mL ÷ 100.0 mL = 1.00 × 10⁻³ M.");
      if (key === "flipped") return t("That makes the solution more concentrated. Adding water dilutes it, so multiply by 10.00 mL ÷ 100.0 mL, which is less than 1.");
      if (key === "added") return t("That adds 100.0 mL of water to the 10.00 mL. The flask is filled to its 100.0 mL line, so the final volume V₂ is 100.0 mL.");
      return t("That uses 90.0 mL, the water you added. In M₁V₁ = M₂V₂, V₂ is the final volume of the solution, 100.0 mL.");
    }
    if (id === "volume") {
      if (key === "right") return t("Right. V₁ = M₂V₂ ÷ M₁ = (2.00 × 10⁻⁵ M × 100.0 mL) ÷ 1.00 × 10⁻³ M = 2.00 mL. A volumetric pipet measures it to about 0.01 mL.");
      if (key === "stock") return t("That starts from the 0.0100 M stock. 0.200 mL is too little to measure well, which is why you made the 1.00 × 10⁻³ M solution first. Use it as M₁.");
      if (key === "flipped") return t("That puts the concentrations upside down. V₁ = M₂V₂ ÷ M₁. The solution you pipet is stronger than the standard, so you need less than 100.0 mL of it.");
      return t("That is the water you add, 100.0 mL − 2.00 mL. The question asks for the solution you pipet into the flask.");
    }
    if (id === "factor") {
      if (key === "right") return t("Right. Dilution factor = final volume ÷ sample volume = 25.00 mL ÷ 5.00 mL = 5.00. The tap water is 5.00 times as concentrated as the diluted sample.");
      if (key === "water") return t("That divides the 20.00 mL of water you added. Use the final volume: 25.00 mL ÷ 5.00 mL.");
      if (key === "added") return t("That adds 25.00 mL of water to the 5.00 mL. The flask was filled to its 25.00 mL line, so the final volume is 25.00 mL.");
      return t("That is the ratio upside down. The tap water is more concentrated than the diluted sample, so the factor is more than 1.");
    }
    if (key === "right") return id === "trap"
      ? t("Right. {r} × 5.00 = {c}. The diluted sample was below the limit, but the tap water is above it.", v)
      : t("Right. {r} × 5.00 = {c}.", v);
    if (key === "forgot") return t("That is the diluted sample. The tap water is 5.00 times as concentrated, so multiply by the dilution factor.");
    if (key === "divided") return t("That divides by the dilution factor. The tap water is more concentrated than the diluted sample, so multiply by 5.00.");
    return t("That multiplies by 4.00. The dilution factor is 25.00 mL ÷ 5.00 mL = 5.00.");
  }
  function workText(id) {
    if (id === "limit") return t("Work it through: 1.3 mg/L ÷ 1000 mg/g = 0.0013 g/L. Then 0.0013 g/L ÷ 63.55 g/mol = 2.0 × 10⁻⁵ mol/L.");
    if (id === "step1") return t("Work it through: M₁V₁ = M₂V₂, so M₂ = (0.0100 M × 10.00 mL) ÷ 100.0 mL = 1.00 × 10⁻³ M.");
    if (id === "volume") return t("Work it through: M₁V₁ = M₂V₂, so V₁ = (2.00 × 10⁻⁵ M × 100.0 mL) ÷ 1.00 × 10⁻³ M = 2.00 mL.");
    if (id === "factor") return t("Work it through: dilution factor = final volume ÷ sample volume = 25.00 mL ÷ 5.00 mL = 5.00.");
    return t("Work it through: tap water = diluted reading × dilution factor = {r} × 5.00 = {c}.", values(id));
  }
  function choiceSet(parent, o) {
    const set = el("fieldset", {class: "zsa-ws-choices"}, parent);
    el("legend", {}, set, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-ws-choice"}, set);
      const input = el("input", {type: "radio", name: "zsa-ws-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-ws-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      if (!ans.value) ans.result = {ok: false, key: "none"};
      else { ans.result = {ok: ans.value === "right", key: ans.value}; if (!ans.result.ok) ans.tries += 1; }
      answered(o.id, ans.result);
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, o.text(o.answer.result.key), "zsa-ws-fb-" + o.id);
    if (!locked && o.answer.tries >= 2) el("p", {class: "zsa-ws-work"}, parent, o.work);
    return locked;
  }
  // After a Check: a right answer finishes the step; a wrong one stays, with focus back on Check.
  function answered(id, result) {
    const before = phase();
    if (result.ok) st.done += 1;
    drawTrack(); drawTask();
    if (result.ok) {
      const next = current();
      announce(feedbackText(id, result) + (next && next.phase !== before ? " " + t("Go on to {part}.", {part: phaseName(next.phase)}) : ""));
      drawBench();
      focusNext(next && next.phase !== before);
    } else {
      announce(feedbackText(id, result));
      const target = $("task").querySelector('[data-zsa-key="check-' + id + '"]');
      if (target) { target.focus(); showStep(); }
    }
  }
  function feedbackText(id, result) { return id === "verdict" ? verdictFeedback(result) : checkFeedback(id, result.key); }
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-ws-feedback zsa-ws-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-ws-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }

  // ---- The verdict: Safe or Above the limit for each tap ----
  function verdictFeedback(result) {
    if (result.key === "none") return t("Choose Safe or Above the limit for every tap.");
    const w = res();
    if (result.ok) {
      const above = run.taps.filter(x => w.verdict[x.tap] === "above").map(x => x.tap), safe = run.taps.filter(x => w.verdict[x.tap] === "safe").map(x => x.tap);
      return t("Right. Taps {above} are above the limit, and tap {safe} is safe to drink.", {above: list(above), safe: list(safe)});
    }
    const x = tapOf(result.key), v = {tap: x.tap, c: f.units(x.conc), r: x.diluted === null ? "" : f.units(x.diluted)};
    if (x.role === "safe") return t("Tap {tap} has {c} of copper, less than 2.0 × 10⁻⁵ M, so it is safe to drink.", v);
    if (x.role === "over") return t("Tap {tap} has {c} of copper, more than 2.0 × 10⁻⁵ M. Compare the powers of 10 first, then the numbers in front.", v);
    if (x.role === "high") return t("Tap {tap} has {c} of copper, several times the limit.", v);
    return t("The diluted sample from tap {tap} read {r}, below the limit. But the tap water is 5.00 times as concentrated, {c}, which is above 2.0 × 10⁻⁵ M.", v);
  }
  function verdictSet(parent) {
    const a = st.answers.verdict, locked = ok(a), w = res();
    const box = el("div", {class: "zsa-ws-verdict"}, parent);
    el("p", {class: "zsa-ws-next"}, box, t("Compare each tap with the limit, 2.0 × 10⁻⁵ M. Is its water safe to drink?"));
    run.taps.forEach(x => {
      const set = el("fieldset", {class: "zsa-ws-choices zsa-ws-tapset"}, box);
      el("legend", {}, set, t("Tap {tap}: {c}", {tap: x.tap, c: f.units(x.conc)}));
      [["safe", t("Safe")], ["above", t("Above the limit")]].forEach(([value, label]) => {
        const lab = el("label", {class: "zsa-ws-choice"}, set);
        const input = el("input", {type: "radio", name: "zsa-ws-verdict-" + x.tap, value, "data-zsa-key": "verdict:" + x.tap + ":" + value}, lab);
        input.checked = a.value[x.tap] === value;
        if (locked) input.disabled = true;
        input.addEventListener("change", () => { a.value[x.tap] = value; });
        el("span", {}, lab, label);
      });
    });
    const row = el("div", {class: "zsa-ws-row", hidden: locked}, box);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-verdict"}, row, () => {
      const missing = run.taps.some(x => !a.value[x.tap]);
      const wrong = run.taps.find(x => a.value[x.tap] && a.value[x.tap] !== w.verdict[x.tap]);
      if (missing && !wrong) a.result = {ok: false, key: "none"};
      else if (wrong) { a.result = {ok: false, key: wrong.tap}; a.tries += 1; }
      else a.result = {ok: true, key: "right"};
      answered("verdict", a.result);
    });
    if (a.result) feedback(box, a.result.ok, verdictFeedback(a.result), "zsa-ws-fb-verdict");
    return locked;
  }

  // ---- The task card ----
  function drawTask() {
    drawSteps();
    placeScene();
  }
  function drawSteps() {
    const task = $("task");
    task.replaceChildren();
    const n = phase();
    el("p", {class: "zsa-ws-eyebrow"}, task, t("Part {n} of 4", {n}));
    el("h2", {id: "zsa-ws-task-title", tabindex: "-1"}, task, phaseName(n));
    // The checks already answered in this part stay in view, locked, with their feedback.
    const before = () => { intro(task, n); st.steps.slice(0, st.done).forEach(s => { if (s.check && s.phase === n) drawCheck(task, s); }); };
    if (finished()) { before(); report(task); return; }
    const a = busy || current();
    if (a.check) { before(); const wrap = el("div", {class: "zsa-ws-current"}, task); drawCheck(wrap, a); return; }
    // An action comes first, right by the drawing. The reading that goes with it follows.
    el("p", {class: "zsa-ws-next"}, task, t("Next: {action}", {action: actionLabel(a)}));
    // The warning about copper(II) sulfate stands above the button of the step that pipets it.
    const warn = a.id === "pipet";
    if (warn) el("p", {class: "zsa-ws-safety"}, task, actionNote(a));
    const row = el("div", {class: "zsa-ws-row"}, task);
    const b = button(busy ? t("Working. Please wait.") : actionLabel(a), a.icon, {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "act", "aria-disabled": busy ? "true" : null}, row, perform);
    if (busy) b.classList.add("zsa-ws-busy");
    if (!warn) el("p", {class: "zsa-ws-small"}, task, actionNote(a));
    before();
  }
  function drawCheck(parent, s) {
    if (s.id === "verdict") return verdictSet(parent);
    return choiceSet(parent, {id: s.id, answer: st.answers[s.id], legend: legend(s.id), choices: choices(s.id),
      text: key => checkFeedback(s.id, key), work: workText(s.id)});
  }
  function intro(task, n) {
    if (n === 1) {
      el("p", {}, task, t("You are a water quality technician. A town has four taps, and the water may have too much copper in it. Copper can come from old copper pipes."));
      el("p", {}, task, t("The federal action level for copper in drinking water is 1.3 mg/L. Your colorimeter reads in mol/L, so change the limit to mol/L first. The molar mass of copper is 63.55 g/mol."));
      const steps = el("ol", {class: "zsa-ws-steps"}, task);
      el("li", {}, steps, t("Change milligrams to grams: divide by 1000."));
      el("li", {}, steps, t("Change grams to moles: divide by the molar mass."));
    } else if (n === 2) {
      el("p", {}, task, t("A colorimeter has to be calibrated with standards: solutions whose concentrations you know. You make them from a 0.0100 M stock solution in two dilution steps."));
      el("p", {class: "zsa-ws-work"}, task, t("M₁V₁ = M₂V₂, where V₂ is the final volume of the new solution."));
    } else if (n === 3) {
      el("p", {}, task, t("Test each tap. A sample that reads Over range is more concentrated than the top standard. Dilute it, then test it again."));
    } else {
      el("p", {}, task, t("A diluted sample has less copper in each liter than the tap water. Work back to the tap water, then compare every tap with the limit."));
    }
  }
  // When every step is done: the results table, the report frames, Copy my data and Try a new run.
  function report(task) {
    const w = res();
    const done = el("div", {class: "zsa-ws-done"}, task);
    el("h3", {}, done, t("Your results"));
    const wrap = el("div", {class: "zsa-ws-tablewrap", tabindex: "0", role: "region", "aria-label": t("Your results")}, done);
    const table = el("table", {class: "zsa-ws-table"}, wrap);
    el("caption", {}, table, t("Your results"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Tap"), t("Copper (M)"), t("Copper (mg/L)"), t("Safe to drink?")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    run.taps.forEach(x => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, x.tap);
      el("td", {}, row, f.units(x.conc));
      el("td", {}, row, f.mgL(model.mgPerL(x.conc * model.UNIT)));
      el("td", {}, row, w.verdict[x.tap] === "safe" ? t("Yes") : t("No, above the limit"));
    });
    el("p", {class: "zsa-ws-small"}, done, t("The limit is 2.0 × 10⁻⁵ M, which is 1.3 mg/L. mg/L = M × 63.55 g/mol × 1000 mg/g."));
    el("h3", {}, done, t("Write your report"));
    el("p", {}, done, t("Write a claim, evidence and reasoning on your worksheet. Use these sentence frames."));
    const frames = el("ul", {class: "zsa-ws-frames"}, done);
    el("li", {}, frames, t("Claim: The water from taps ____ is not safe to drink, and the water from tap ____ is safe."));
    el("li", {}, frames, t("Evidence: Tap ____ has ____ M of copper (____ mg/L), which is above / below the limit of 2.0 × 10⁻⁵ M."));
    el("li", {}, frames, t("Reasoning: A diluted sample has less copper in each liter than the tap water, so a diluted reading must be multiplied by the dilution factor before it is compared with the limit."));
    kit.dataPanel(done, {prefix: "zsa-ws", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-ws-row"}, done);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => {
      startNew();
      (phone.matches ? $("task") : sceneBox).scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
  }
  function dataRows() {
    const blank = kit.blank, a = st.answers, w = res();
    const rows = [
      [t("Activity"), t("Is This Water Safe? Copper Dilution Lab")],
      [t("Run number (seed)"), String(seed)],
      [t("My limit in mol/L"), ok(a.limit) ? f.molar(w.limit.right, 2) : blank(null)],
      [t("Calibration absorbances (1.00 to 4.00 × 10⁻⁵ M)"), stepDone("calibrate") ? model.STANDARDS.map((mL, i) => f.absorbance((i + 1) * 100 * model.UNIT * model.SLOPE)).join(", ") : blank(null)]
    ];
    readings().forEach(k => rows.push([k.label, k.value]));
    rows.push([t("My dilution factor"), ok(a.factor) ? f.factor(w.factor.right) : blank(null)]);
    run.taps.filter(x => x.reading === null).forEach(x => rows.push([t("My copper in tap {tap}", {tap: x.tap}), ok(a[x.role]) ? f.units(x.conc) : blank(null)]));
    run.taps.forEach(x => rows.push([t("My verdict for tap {tap}", {tap: x.tap}), ok(a.verdict) ? (w.verdict[x.tap] === "safe" ? t("Safe") : t("Above the limit")) : blank(null)]));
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
    kit.relink(root, i18n, ["zsa-ws-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-ws:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing. Progress in that run is kept.
  // Focus stays on the Set up the lab button. No answer is filled in.
  function labSetup() {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    render();
  }
  root.addEventListener("zsa-ws:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does (the code is shared/zsa-dragdrop.js).
  (function () {
    var PAIRS = [{"from": ".zsa-ws-row .zsa-btn", "to": ".zsa-ws-scene"}];
    var root = document.querySelector("[data-zsa-activity]");
    if (root) root.dispatchEvent(new CustomEvent("zsa:request-dragdrop", {detail: {receive: function (dd) { dd.init(PAIRS); }}}));
  }());
  render();
}());
