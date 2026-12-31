(function () {
  "use strict";
  // Mixture Sorting Lab: the page. Students test six unknown liquid mixtures (let it stand, pour it through a filter,
  // shine a light beam through it), sort each one as a solution, a colloid or a suspension, then make a colloid settle
  // by coagulation (vinegar in milk). All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Nothing is stored or sent. The run lives in the URL (?seed=) so a reload, a language
  // switch or a teacher's link keeps it.
  const root = document.querySelector('[data-zsa-activity="mixture-sorting-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("msl-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("msl-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-msl-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/chemistry/unit-7-solutions/characteristics-of-solutions/";
  const ACTIVITY = "https://activities.zornscience.org/mixture-sorting-lab/";
  const CURD = "curdled";                       // the bench and state key for the milk after vinegar
  // How each sample is drawn: the liquid's color and how much it hides the striped card behind the beaker.
  const PAINT = {
    colorless: {fill: "#e0f2fe", opacity: 0.35, solid: "#94a3b8"},
    blue: {fill: "#38bdf8", opacity: 0.55, solid: "#94a3b8"},
    white: {fill: "#e6eaf0", opacity: 0.97, solid: "#94a3b8"},
    "pale yellow": {fill: "#fde68a", opacity: 0.4, solid: "#94a3b8"},
    tan: {fill: "#d6b88a", opacity: 0.95, solid: "#a16207"}
  };
  const VIEWS = ["settles", "filter", "beam"];

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-msl-runbar", "zsa-msl-track", "zsa-msl-bench", "zsa-msl-task", "zsa-msl-live"]);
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
    copy: "M9 9h10v11H9zM5 15V4h10",
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    filter: "M4 5h16l-6 8v6l-4-2v-4z",
    light: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
    drop: "M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z",
    skip: "M5 5l9 7-9 7zM17 5v14",
    eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-msl-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // A wide table inside a box that scrolls sideways on a narrow phone, so the page itself never does.
  function wideTable(parent, caption) {
    const box = el("div", {class: "zsa-msl-tablewrap", tabindex: "0", role: "region", "aria-label": caption}, parent);
    const table = el("table", {class: "zsa-msl-table"}, box);
    el("caption", {}, table, caption);
    return table;
  }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }
  const sampleOf = key => key === CURD ? model.curdled.sample : model.byLetter(run, key).sample;
  const unknownOf = key => key === CURD ? model.curdled : model.byLetter(run, key);
  const label = key => key === CURD ? t("Milk with vinegar") : t("Unknown {letter}", {letter: key});
  // The same name in the middle of a sentence: "Unknown A" or "the milk with vinegar".
  const phrase = key => key === CURD ? t("the milk with vinegar") : t("Unknown {letter}", {letter: key});
  const mixtureName = id => t(model.sample(id).name);
  const kindName = kind => t({solution: "solution", colloid: "colloid", suspension: "suspension"}[kind]);
  const lookOf = s => t("{clarity}, {color}", {clarity: t(s.clear ? "clear" : "cloudy"), color: t(s.color)});
  const yesNo = v => t(v ? "yes" : "no");
  const milkLetter = () => model.byId(run, "milk").letter;

  // ---- State ----
  let state, run, timer = null;
  function blankTests() { return {settles: false, filter: false, beam: false}; }
  function blankObs() { return Object.fromEntries(model.TESTS.map(k => [k, {value: null, result: null}])); }
  function newRun(seed) {
    stopTimer();
    run = model.generate(seed);
    const keys = model.LETTERS.concat([CURD]);
    state = {
      seed: run.seed, step: 1, reached: 1, current: "A", view: "settles", confirmNew: false, vinegar: false,
      guess: Object.fromEntries(model.LETTERS.map(k => [k, null])),           // step 1, from looks alone
      stood: Object.fromEntries(keys.map(k => [k, 0])),                         // lab seconds each has stood
      tested: Object.fromEntries(keys.map(k => [k, blankTests()])),             // tests run on each
      obs: Object.fromEntries(keys.map(k => [k, blankObs()])),                  // recorded yes / no
      kind: Object.fromEntries(keys.map(k => [k, {value: null, result: null}])),// sorted as
      coag: {value: null, result: null},
      answers: ["", "", "", ""], seen: [false, false, false, false]
    };
    const url = new URL(location.href);
    url.searchParams.set("seed", String(run.seed));
    history.replaceState(null, "", url.href);
  }
  const ok = r => !!(r && r.ok);
  const obsDone = key => model.TESTS.every(k => ok(state.obs[key][k].result));
  const step2Done = () => model.LETTERS.every(obsDone);
  const step3Done = () => model.LETTERS.every(k => ok(state.kind[k].result));
  const step4Done = () => obsDone(CURD) && ok(state.kind[CURD].result) && ok(state.coag.result);
  const guessesDone = () => model.LETTERS.every(k => state.guess[k]);

  // ---- Letting a mixture stand ----
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function stand() {
    const key = state.current;
    if (timer) return;
    state.view = "settles";
    state.stood[key] = 0;
    if (reduced) { finishStanding(key); return; }
    announce(t("{name} is standing. Watch the bottom of the beaker.", {name: label(key)}));
    timer = setInterval(() => {
      state.stood[key] += 20;
      if (state.stood[key] >= model.STAND_S) { finishStanding(key); return; }
      updateLive();
    }, 70);
    drawBench("skip");
  }
  function finishStanding(key) {
    stopTimer();
    state.stood[key] = model.STAND_S;
    state.tested[key].settles = true;
    const inBench = $("bench").contains(document.activeElement);
    drawBench(inBench ? "test:settles" : false); redrawTask(); drawTrack();
    announce(describe(key, "settles"));
  }
  function runTest(view) {
    const key = state.current;
    if (timer) finishStanding(key);
    state.view = view;
    if (view === "settles") { stand(); return; }
    state.tested[key][view] = true;
    drawBench("test:" + view); redrawTask(); drawTrack();
    announce(describe(key, view));
  }
  function pick(key) {
    if (timer) finishStanding(state.current);
    state.current = key;
    drawBench("pick:" + key);
    announce(t("{name} is on the bench.", {name: label(key)}));
  }
  // Redraw the task card without losing the student's place: focus goes back to the same control if it still exists.
  function redrawTask() {
    const active = document.activeElement, task = $("task");
    const key = active && task.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawTask();
    if (key) { const again = task.querySelector('[data-zsa-key="' + key + '"]'); if (again) again.focus(); }
  }

  // What a test shows, in words. The same sentence is the picture's description and the caption under it.
  function describe(key, view) {
    const s = sampleOf(key), r = unknownOf(key).results, n = phrase(key);
    if (view === "settles") {
      if (!state.tested[key].settles && !timer) return t("{name} has just been stirred. Press Let it stand to watch it for 10 minutes.", {name: label(key)});
      const f = model.settled(s, state.stood[key]);
      const min = Math.floor(state.stood[key] / 60);
      if (f >= 1) return t("After {min} minutes, a layer of solid has collected on the bottom of {name}, and the liquid above it is clear.", {min, name: n});
      if (f > 0) return t("After {min} minutes, solid is collecting on the bottom of {name}.", {min, name: n});
      return t("After {min} minutes, nothing has collected on the bottom of {name}. It looks the same as when it was stirred: {look}.", {min, name: n, look: lookOf(s)});
    }
    if (view === "filter") {
      if (!state.tested[key].filter) return t("Press Pour through a filter to pour {name} through filter paper.", {name: n});
      return r.filter ? t("Solid stays on the filter paper, and the liquid that drips through from {name} is clear.", {name: n})
        : t("The filter paper is clean. The liquid that drips through from {name} looks the same as before: {look}.", {name: n, look: lookOf(s)});
    }
    if (!state.tested[key].beam) return t("Press Shine a light to shine a light beam through {name}.", {name: n});
    return r.beam ? t("The beam is visible as a bright path through the liquid in {name}.", {name: n})
      : t("The beam lights a spot on the card behind {name}, but it cannot be seen inside the liquid.", {name: n});
  }

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-msl-barinfo"}, bar);
    el("p", {class: "zsa-msl-barlabel"}, info, t("Run number {n}", {n: run.seed}));
    el("p", {class: "zsa-msl-barmeta"}, info, t("Six unknown mixtures, A to F. Each run mixes the unknowns up."));
    const side = el("div", {class: "zsa-msl-barside"}, bar);
    if (state.confirmNew) {
      el("p", {class: "zsa-msl-confirm", id: "zsa-msl-confirm"}, side, t("A new run clears your tests and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-msl-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { state.confirmNew = false; drawBar(); bar.querySelector('[data-zsa-key="new"]').focus(); });
    } else {
      button(t("New run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const started = model.LETTERS.some(k => state.guess[k] || VIEWS.some(v => state.tested[k][v]));
        if (!started) { startNew(); return; }
        state.confirmNew = true; drawBar();
        bar.querySelector('[data-zsa-key="new-yes"]').focus();
      });
    }
  }
  function startNew() {
    newRun(kit.freshSeed());
    render();
    announce(t("New run: six new unknowns, A to F."));
    $("task-title").focus();
  }

  // ---- Progress track ----
  const STEPS = ["Look and predict", "Test the unknowns", "Sort them", "Coagulation", "Reflect"];
  function stepDone(n) {
    if (n === 1) return guessesDone();
    if (n === 2) return step2Done();
    if (n === 3) return step3Done();
    if (n === 4) return step4Done();
    return state.answers.every(a => a.trim().length >= 20);
  }
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    STEPS.forEach((name, i) => {
      const n = i + 1, li = el("li", {}, list);
      const locked = n > state.reached;
      const b = el("button", {type: "button", class: "zsa-msl-trackstep", "data-zsa-key": "go:" + n, "aria-current": n === state.step ? "step" : null, "aria-disabled": locked ? "true" : null}, li);
      el("span", {class: "zsa-msl-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(name));
      if (locked) el("span", {class: "zsa-sr-only"}, b, " " + t("(locked)"));
      if (stepDone(n)) { const mark = el("span", {class: "zsa-msl-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => {
        if (locked) { announce(t("Finish step {n} first.", {n: state.reached})); return; }
        goTo(n);
      });
    });
  }
  function unlock(n) { if (state.reached < n) state.reached = n; drawTrack(); }
  function goTo(n) {
    state.step = n;
    if (n === 4 && state.current !== CURD && !state.vinegar) state.current = milkLetter();
    layoutOrder();
    drawTrack(); drawBench(false); drawTask();
    $("task-title").focus();
    $("task").scrollIntoView({block: "nearest", behavior: reduced ? "auto" : "smooth"});
  }

  // ---- The bench: unknown picker, the picture of the test, its caption and the test buttons ----
  function benchKeys() { return model.LETTERS.concat(state.vinegar ? [CURD] : []); }
  function drawBench(focusKey) {
    const bench = $("bench");
    bench.replaceChildren();
    el("h2", {class: "zsa-msl-benchtitle"}, bench, t("Lab bench"));
    const picker = el("div", {class: "zsa-msl-picker", role: "group", "aria-label": t("Choose an unknown")}, bench);
    benchKeys().forEach(key => {
      const s = sampleOf(key);
      const b = el("button", {type: "button", class: "zsa-msl-pick", "data-zsa-key": "pick:" + key, "aria-pressed": state.current === key ? "true" : "false"}, picker);
      const top = el("span", {class: "zsa-msl-pickname"}, b);
      swatch(top, s);
      el("span", {}, top, label(key));
      el("span", {class: "zsa-msl-picksub"}, b, lookOf(s));
      const done = VIEWS.filter(v => state.tested[key][v]).length;
      if (done) el("span", {class: "zsa-msl-pickdone"}, b, t("{n} of 3 tests", {n: done}));
      b.addEventListener("click", () => pick(key));
    });
    const station = el("div", {class: "zsa-msl-station"}, bench);
    el("div", {class: "zsa-msl-picture", id: "zsa-msl-picture"}, station);
    const side = el("div", {class: "zsa-msl-controls"}, station);
    el("p", {class: "zsa-msl-caption", id: "zsa-msl-caption"}, side);
    el("p", {class: "zsa-msl-clock", id: "zsa-msl-clock"}, side);
    const row = el("div", {class: "zsa-msl-testrow"}, side);
    if (timer) button(t("Skip to 10 minutes"), "skip", {"data-zsa-key": "skip"}, row, () => finishStanding(state.current));
    else button(t(state.tested[state.current].settles ? "Stir and let it stand again" : "Let it stand"), "clock", {class: "zsa-btn" + (state.view === "settles" ? " zsa-btn--primary" : ""), "data-zsa-key": "test:settles"}, row, () => runTest("settles"));
    button(t("Pour through a filter"), "filter", {class: "zsa-btn" + (state.view === "filter" ? " zsa-btn--primary" : ""), "data-zsa-key": "test:filter"}, row, () => runTest("filter"));
    button(t("Shine a light"), "light", {class: "zsa-btn" + (state.view === "beam" ? " zsa-btn--primary" : ""), "data-zsa-key": "test:beam"}, row, () => runTest("beam"));
    if (state.step >= 4 && !state.vinegar && state.current === milkLetter()) {
      button(t("Add a few drops of vinegar"), "drop", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "vinegar"}, side, addVinegar);
    }
    updateLive();
    if (focusKey) { const f = bench.querySelector('[data-zsa-key="' + focusKey + '"]'); if (f) f.focus(); }
  }
  function addVinegar() {
    state.vinegar = true;
    state.current = CURD;
    state.view = "settles";
    drawBench("pick:" + CURD); redrawTask();
    announce(t("You added a few drops of vinegar to the milk. White clumps form. Milk with vinegar is on the bench. Test it."));
  }
  // The parts that change while a mixture stands: the picture, the caption and the clock.
  function updateLive() {
    const key = state.current;
    const pic = $("picture"); pic.replaceChildren(); picture(pic, key, state.view);
    $("caption").textContent = describe(key, state.view);
    $("clock").textContent = state.view === "settles" && (timer || state.tested[key].settles) ? t("Time standing: {min} min", {min: Math.floor(state.stood[key] / 60)}) : "";
  }
  function swatch(parent, s) {
    const p = PAINT[s.color];
    const node = svg("svg", {viewBox: "0 0 36 40", class: "zsa-msl-swatch", "aria-hidden": "true", focusable: "false"}, parent);
    svg("rect", {x: 6, y: 5, width: 24, height: 29, fill: "white"}, node);
    for (let k = 0; k < 4; k++) svg("rect", {x: 9, y: 8 + k * 6.5, width: 18, height: 2.6, fill: "#1e293b"}, node);
    svg("rect", {x: 5, y: 14, width: 26, height: 21, rx: 3, fill: p.fill, opacity: s.clear ? Math.max(p.opacity, 0.45) : 1}, node);
    svg("path", {d: "M2 3q3 1 3 4v26q0 4 4 4h18q4 0 4-4V3", fill: "none", stroke: "#475569", "stroke-width": 2, "stroke-linecap": "round"}, node);
    return node;
  }
  // Helpers first. All sizes are drawing units; nothing here feeds the results.
  const paint = name => "url(#zsa-msl-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  const caption = (p, x, y, cls, text, anchor) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls, "aria-hidden": "true"}, p, text);
  // detail: shading that high contrast mode leaves out. wet: every liquid.
  const detail = {class: "zsa-msl-detail"}, wet = {class: "zsa-msl-liquid"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-msl-" + name, ...direction}, defs);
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
    gradient("torch", "f2c14e c98a16 7d5208", down);
    gradient("lens", "fffbe0 fde047 f59e0b");
    gradient("ray", "fef08a/.95 fde047/.9 fef08a/.75");
    gradient("paper", "fffdf4 efe6cf d8ccae", down);
    return defs;
  }
  // The wall and the table run past the picture on every side, so a wide or short card has no empty edges.
  function room(pic, table, width) {
    rect(pic, -1500, -500, 4000, 1400, 0, paint("wall"));
    oval(pic, width / 2, table * .5, width * .56, table * .66, paint("glow"), detail);
    rect(pic, -1500, table, 4000, 800, 0, paint("table"));
    line(pic, `M-1500 ${table}H2500`, "#8ea0ae", 2.5, detail);
  }
  // The striped card behind a beaker or a flask shows whether the liquid is clear or cloudy.
  function stripes(pic, x, y, w, h, n) {
    rect(pic, x, y, w, h, 3, "#ffffff", {stroke: "#7d8fa0", "stroke-width": 1.5});
    for (let k = 0; k < n; k++) rect(pic, x + 7, y + 9 + k * (h - 10) / n, w - 14, (h - 10) / n * .42, 0, "#1e293b", {class: "zsa-msl-solid"});
  }
  function glassBeaker(pic, x, base, half, tall) {
    path(pic, `M${x - half - 9} ${base - tall - 3}Q${x - half} ${base - tall} ${x - half} ${base - tall + 10}V${base - 12}Q${x - half} ${base} ${x - half + 12} ${base}H${x + half - 12}Q${x + half} ${base} ${x + half} ${base - 12}V${base - tall}`, "none", {stroke: "#e4f1f8", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round"});
    line(pic, `M${x - half + 9} ${base - tall + 20}V${base - 22}`, "#ffffff", 5, {opacity: .6, ...detail});
    line(pic, [.3, .45, .6, .75].map((k, i) => `M${x + half - (i % 2 ? 22 : 14)} ${base - tall * k}H${x + half - 4}`).join(""), "#ffffff", 2.5, detail);
  }
  function liquid(pic, x, base, half, height, fill, opacity, extra) {
    path(pic, `M${x - half + 2} ${base - height}H${x + half - 2}V${base - 12}Q${x + half - 2} ${base - 2} ${x + half - 12} ${base - 2}H${x - half + 12}Q${x - half + 2} ${base - 2} ${x - half + 2} ${base - 12}Z`, fill, {"fill-opacity": opacity, ...wet, ...extra});
  }
  // The card on the table with the letter of the unknown. The milk with vinegar has its vinegar bottle in place of one.
  function placard(pic, x, y, key) {
    if (key !== CURD) {
      path(pic, `M${x - 24} ${y}L${x - 20} ${y - 40}H${x + 20}L${x + 24} ${y}Z`, paint("paper"), {stroke: "#6b5b34", "stroke-width": 1.5});
      caption(pic, x, y - 10, "zsa-msl-letter", key);
      return;
    }
    path(pic, `M${x - 8} ${y - 62}H${x + 8}V${y - 46}Q${x + 20} ${y - 40} ${x + 20} ${y - 28}V${y - 4}Q${x + 20} ${y} ${x + 16} ${y}H${x - 16}Q${x - 20} ${y} ${x - 20} ${y - 4}V${y - 28}Q${x - 20} ${y - 40} ${x - 8} ${y - 46}Z`, "#f0dfae", {stroke: "#e4f1f8", "stroke-width": 2.5});
    rect(pic, x - 10, y - 72, 20, 12, 3, "#c0392f", {stroke: "#5c1512", "stroke-width": 1.5});
    rect(pic, x - 15, y - 28, 30, 16, 2, "#ffffff", detail);
  }
  // A wall clock. The hand and the shaded slice show the minutes the mixture has stood.
  function wallClock(pic, x, y, r, seconds) {
    const turn = seconds / 3600 * 2 * Math.PI, hx = x + r * .74 * Math.sin(turn), hy = y - r * .74 * Math.cos(turn);
    oval(pic, x, y, r + 5, r + 5, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
    oval(pic, x, y, r, r, "#f7fafc", {stroke: "#54697a", "stroke-width": 1});
    if (seconds > 0) path(pic, `M${x} ${y}V${y - r * .84}A${r * .84} ${r * .84} 0 0 1 ${(x + r * .84 * Math.sin(turn)).toFixed(1)} ${(y - r * .84 * Math.cos(turn)).toFixed(1)}Z`, "#5fd3ae", detail);
    for (let k = 0; k < 12; k++) {
      const c = Math.cos(k * Math.PI / 6), q = Math.sin(k * Math.PI / 6), n = k % 3 ? .88 : .8;
      line(pic, `M${(x + r * n * q).toFixed(1)} ${(y - r * n * c).toFixed(1)}L${(x + r * .95 * q).toFixed(1)} ${(y - r * .95 * c).toFixed(1)}`, "#1e293b", k % 3 ? 1.5 : 3);
    }
    line(pic, `M${x} ${y}L${hx.toFixed(1)} ${hy.toFixed(1)}`, "#b3261e", 3.5);
    oval(pic, x, y, 4, 4, "#1e293b", {class: "zsa-msl-solid"});
  }
  // The solid on the bottom: a low, uneven heap.
  function heap(pic, x, base, half, height, fill) {
    path(pic, `M${x - half + 3} ${base - 12}V${base - height * .8}Q${x - half * .6} ${base - height * 1.15} ${x - half * .25} ${base - height * .92}T${x + half * .4} ${base - height}T${x + half - 3} ${base - height * .78}V${base - 12}Q${x + half - 3} ${base - 3} ${x + half - 12} ${base - 3}H${x - half + 12}Q${x - half + 3} ${base - 3} ${x - half + 3} ${base - 12}Z`, fill, {stroke: "#6b5f50", "stroke-width": 1.2, class: "zsa-msl-solid zsa-msl-heap"});
  }
  // The picture of the current test.
  function picture(parent, key, view) {
    const s = sampleOf(key), r = unknownOf(key).results, p = PAINT[s.color], BASE = 266;
    const pic = svg("svg", {viewBox: "0 0 640 300", class: "zsa-msl-svg", role: "img", "aria-labelledby": "zsa-msl-pic-title"}, parent);
    svg("title", {id: "zsa-msl-pic-title"}, pic, describe(key, view));
    materials(pic);
    room(pic, 232, 640);
    const chalky = s.id === "sand" ? "#c9a15f" : "#f1efe8";
    if (view === "filter") {
      const tested = state.tested[key].filter;
      // The ring stand
      rect(pic, 104, 258, 190, 12, 4, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
      rect(pic, 122, 14, 10, 246, 4, paint("steel"), {stroke: "#46596a", "stroke-width": 1.5});
      rect(pic, 116, 62, 24, 18, 3, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 1.5});
      // The flask with what dripped through, and the striped card behind it
      stripes(pic, 176, 186, 128, 74, 4);
      if (tested) {
        const clear = r.filter;
        path(pic, "M203 218H277L297 252Q299 262 289 262H191Q181 262 183 252Z", clear ? PAINT.colorless.fill : p.fill, {"fill-opacity": clear ? .35 : p.opacity, ...wet});
        for (let k = 0; k < 3; k++) path(pic, `M240 ${156 + k * 19}q5 8 0 11q-5 -3 0 -11z`, clear ? "#cdeafb" : p.fill, {stroke: "#8fb3c9", "stroke-width": 1});
      }
      path(pic, "M221 142H259M225 143V176L181 250Q176 264 191 264H289Q304 264 299 250L255 176V143", "none", {stroke: "#e4f1f8", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round"});
      line(pic, "M232 184L200 238", "#ffffff", 5, {opacity: .6, ...detail});
      // The ring, the funnel and the filter paper
      line(pic, "M132 71H172", "#8d9ba8", 7);
      path(pic, "M156 30H324L250 112V152L230 142V112Z", "#dcecf5", {"fill-opacity": .3, stroke: "#e4f1f8", "stroke-width": 4, "stroke-linejoin": "round"});
      path(pic, "M166 33H314L242 112Z", paint("paper"), {stroke: "#8c7d55", "stroke-width": 1.5});
      line(pic, "M240 34L242 108M196 34L238 104M284 34L245 104", "#cdbf98", 1.5, detail);
      if (tested && r.filter) {
        path(pic, "M200 70Q218 62 240 68T284 69L242 111Z", chalky, {stroke: "#6b5f50", "stroke-width": 1.2, class: "zsa-msl-solid zsa-msl-heap"});
        for (let k = 0; k < 9; k++) oval(pic, 214 + k * 6.6, 74 + (k % 3) * 5, 2, 2, "#8a7a62", detail);
      }
      line(pic, "M152 71H328", "#8d9ba8", 7);
      // The beaker it was poured from
      stripes(pic, 424, 136, 104, 122, 6);
      liquid(pic, 476, BASE, 62, tested ? 14 : 92, p.fill, p.opacity);
      glassBeaker(pic, 476, BASE, 62, 126);
      placard(pic, 584, 286, key);
      return pic;
    }
    const dark = view === "beam", X = 290, HALF = 92, FULL = 138, TALL = 196;
    if (dark) rect(pic, -1500, -500, 4000, 1400, 0, "#050b14", {opacity: .38, ...detail});
    stripes(pic, X - 76, 48, 152, 206, 9);
    if (view === "settles") {
      const f = state.tested[key].settles || timer ? model.settled(s, state.stood[key]) : 0, done = s.settleTime !== null && f >= 1;
      const cloud = s.clear ? p.opacity : (s.settleTime === null ? p.opacity : p.opacity * (1 - 0.92 * f));
      liquid(pic, X, BASE, HALF, FULL, done ? PAINT.colorless.fill : p.fill, done ? 0.35 : cloud);
      if (s.settleTime !== null && !s.clear) {
        const flecks = Math.round(34 * (1 - f));
        for (let k = 0; k < flecks; k++) oval(pic, X - 82 + (k * 47) % 164, BASE - FULL + 12 + (k * 53) % (FULL - 30), 2.4, 2.4, p.solid, detail);
      }
      if (key === CURD && f < 1) for (let k = 0; k < 11; k++) oval(pic, X - 72 + (k * 41) % 146, BASE - FULL + 18 + (k * 47) % 96, 9, 6, "#ffffff", {stroke: "#a8a29e", "stroke-width": 1.2});
      if (f > 0) heap(pic, X, BASE, HALF, 4 + 26 * f, chalky);
      const stirred = !timer && !state.tested[key].settles;
      if (stirred) {
        line(pic, `M${X - 46} ${BASE - 112}Q${X} ${BASE - 98} ${X + 44} ${BASE - 112}M${X - 30} ${BASE - 84}Q${X} ${BASE - 74} ${X + 30} ${BASE - 84}`, "#ffffff", 3, {opacity: .6, ...detail});
        line(pic, `M${X + 10} ${BASE - 40}L${X + 78} 26`, "#b9dcef", 8, {opacity: .9});
      } else line(pic, "M396 280H520", "#b9dcef", 8, {opacity: .9});
      glassBeaker(pic, X, BASE, HALF, TALL);
      wallClock(pic, 520, 96, 52, stirred ? 0 : state.stood[key]);
      placard(pic, 120, 280, key);
      return pic;
    }
    // The light test: a flashlight on the left, the beam through the liquid and a spot on the card on the right.
    const Y = 188, lit = state.tested[key].beam;
    liquid(pic, X, BASE, HALF, FULL, p.fill, p.opacity);
    if (lit && r.beam) {
      path(pic, `M${X - HALF + 3} ${Y - 11}L${X + HALF - 3} ${Y - 14}V${Y + 14}L${X - HALF + 3} ${Y + 11}Z`, paint("ray"), {stroke: "#b45309", "stroke-width": 1.5, class: "zsa-msl-solid zsa-msl-ray"});
      path(pic, `M${X - HALF + 3} ${Y - 4}L${X + HALF - 3} ${Y - 5}V${Y + 5}L${X - HALF + 3} ${Y + 4}Z`, "#fffbe0", detail);
    }
    glassBeaker(pic, X, BASE, HALF, TALL);
    // The flashlight on its block
    rect(pic, 40, 216, 92, 40, 4, "#7a5a38", {stroke: "#3b2410", "stroke-width": 2});
    rect(pic, 22, Y - 17, 104, 34, 8, paint("torch"), {stroke: "#4a3005", "stroke-width": 2});
    path(pic, `M124 ${Y - 17}L150 ${Y - 28}H162V${Y + 28}H150L124 ${Y + 17}Z`, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
    rect(pic, 66, Y - 23, 22, 8, 3, "#b3261e", {stroke: "#4a0f0c", "stroke-width": 1});
    line(pic, `M34 ${Y - 8}V${Y + 8}M42 ${Y - 8}V${Y + 8}M50 ${Y - 8}V${Y + 8}`, "#7d5208", 3, detail);
    // The card the light lands on
    path(pic, `M494 118L548 106V262L494 252Z`, "#f7fafc", {stroke: "#7d8fa0", "stroke-width": 2});
    path(pic, "M488 254L556 266L560 274H482Z", "#7a5a38", {stroke: "#3b2410", "stroke-width": 1.5});
    if (lit) {
      oval(pic, 160, Y, 6, 25, paint("lens"), detail);
      oval(pic, X - HALF, Y, 5, 12, "#fde047", {stroke: "#b45309", "stroke-width": 1.5});
      oval(pic, X + HALF, Y, 5, 14, "#fde047", {stroke: "#b45309", "stroke-width": 1.5});
      oval(pic, 521, Y - 2, 22, 32, "#fef3a0", {opacity: .7, ...detail});
      oval(pic, 521, Y - 2, 13, 19, "#facc15", {stroke: "#b45309", "stroke-width": 2, class: "zsa-msl-solid"});
    }
    placard(pic, 410, 288, key);
    return pic;
  }

  // ---- The task card ----
  function drawTask() {
    const task = $("task");
    task.replaceChildren();
    el("p", {class: "zsa-msl-eyebrow"}, task, t("Step {n} of 5", {n: state.step}));
    el("h2", {id: "zsa-msl-task-title", tabindex: "-1"}, task, t(STEPS[state.step - 1]));
    [stepLook, stepTest, stepSort, stepCoag, stepReflect][state.step - 1](task);
  }
  function nextButton(parent, n, text) {
    const row = el("div", {class: "zsa-msl-row"}, parent);
    button(t(text), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next:" + n}, row, () => goTo(n));
  }
  function feedback(parent, result, id) {
    const p = el("p", {class: "zsa-msl-feedback zsa-msl-feedback--" + (result.ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-msl-mark", "aria-hidden": "true"}, p, result.ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(result.ok ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, result.text);
    return p;
  }
  const MSG = data.messages;
  // Feedback keeps its message key and a function for its values, and is translated each time it is read, so it
  // follows the language toggle.
  function message(result, values) {
    return {ok: result.ok, get text() { return t(MSG[result.key], values ? values() : {}); }};
  }
  // A labeled select. Once its answer checks correct it is locked, because its check button is gone.
  function select(parent, o) {
    const wrap = el("div", {class: "zsa-msl-field"}, parent);
    const lab = el("label", {for: o.id}, wrap, o.label);
    if (o.locked && o.mark) { el("span", {class: "zsa-msl-okmark", "aria-hidden": "true"}, lab, " ✓"); el("span", {class: "zsa-sr-only"}, lab, " " + t("(correct)")); }
    const sel = el("select", {id: o.id, class: "zsa-msl-select", "data-zsa-key": o.key, "aria-describedby": o.describedby || null}, wrap);
    el("option", {value: ""}, sel, t("Choose"));
    o.options.forEach(([value, text]) => { const opt = el("option", {value}, sel, text); if (o.value === value) opt.selected = true; });
    if (o.locked) sel.disabled = true;
    sel.addEventListener("change", () => o.change(sel.value || null));
    return sel;
  }
  const KIND_OPTIONS = () => model.KINDS.map(k => [k, kindName(k)]);
  const YES_NO = () => [["yes", t("yes")], ["no", t("no")]];

  // Step 1: look at the six unknowns and guess from looks alone.
  function stepLook(task) {
    el("p", {}, task, t("Six beakers hold unknown liquid mixtures. Each one has just been stirred. Some are solutions, some are colloids and some are suspensions. A striped card behind each beaker shows whether you can see through it."));
    el("p", {}, task, t("From looks alone, guess what each one is. Your guess is not graded. You will test them next."));
    const box = el("div", {class: "zsa-msl-cards"}, task);
    model.LETTERS.forEach(k => {
      const s = sampleOf(k);
      const card = el("div", {class: "zsa-msl-card"}, box);
      const h = el("h3", {}, card);
      swatch(h, s); el("span", {}, h, label(k));
      el("p", {class: "zsa-msl-small"}, card, lookOf(s));
      select(card, {id: "zsa-msl-guess-" + k, key: "guess:" + k, label: t("My guess"), options: KIND_OPTIONS(), value: state.guess[k],
        change: v => { const was = guessesDone(); state.guess[k] = v; if (guessesDone() !== was) { if (guessesDone()) unlock(2); redrawTask(); drawTrack(); } }});
    });
    if (guessesDone()) nextButton(task, 2, "Go to step 2: Test the unknowns");
  }

  // Step 2: run the three tests on each unknown and record what you see.
  function stepTest(task) {
    el("p", {}, task, t("On the bench, choose an unknown and run all three tests. Then record what you saw."));
    const list = el("ul", {class: "zsa-msl-testlist"}, task);
    el("li", {}, list, t("Let it stand: does solid settle to the bottom within 10 minutes?"));
    el("li", {}, list, t("Pour through a filter: does the filter paper catch any solid?"));
    el("li", {}, list, t("Shine a light: can you see the beam inside the liquid?"));
    model.LETTERS.forEach(k => observationCard(task, k));
    if (step2Done()) nextButton(task, 3, "Go to step 3: Sort them");
    else { const row = el("div", {class: "zsa-msl-row"}, task); button(t("Check my observations"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-obs"}, row, () => checkObs(model.LETTERS, 3)); }
  }
  const TEST_LABEL = {settles: "Settles?", filter: "Filter catches solid?", beam: "Beam visible?"};
  function observationCard(task, key) {
    const sec = el("section", {class: "zsa-msl-obscard", "aria-labelledby": "zsa-msl-obs-" + key}, task);
    const h = el("h3", {id: "zsa-msl-obs-" + key}, sec);
    swatch(h, sampleOf(key)); el("span", {}, h, label(key));
    const grid = el("div", {class: "zsa-msl-obsgrid"}, sec);
    model.TESTS.forEach(test => {
      const o = state.obs[key][test], id = "zsa-msl-o-" + key + "-" + test;
      if (!state.tested[key][test]) {
        const wrap = el("div", {class: "zsa-msl-field"}, grid);
        el("span", {class: "zsa-msl-fieldlabel"}, wrap, t(TEST_LABEL[test]));
        el("span", {class: "zsa-msl-small"}, wrap, t("Run this test first."));
        return;
      }
      select(grid, {id, key: "obs:" + key + ":" + test, label: t(TEST_LABEL[test]), options: YES_NO(), value: o.value, locked: ok(o.result), mark: true,
        describedby: o.result && !o.result.ok ? id + "-fb" : null, change: v => { o.value = v; }});
    });
    model.TESTS.forEach(test => { const o = state.obs[key][test]; if (o.result && !o.result.ok) feedback(sec, o.result, "zsa-msl-o-" + key + "-" + test + "-fb"); });
  }
  function checkObs(keys, next) {
    let wrong = 0, first = null;
    keys.forEach(key => model.TESTS.forEach(test => {
      const o = state.obs[key][test];
      if (ok(o.result)) return;
      if (!state.tested[key][test]) { wrong += 1; first = first || "pick:" + key; o.result = null; return; }
      const r = model.judgeObservation(unknownOf(key), test, o.value);
      o.result = message(r, () => ({name: phrase(key)}));
      if (!r.ok) { wrong += 1; first = first || "obs:" + key + ":" + test; }
    }));
    drawTask(); drawTrack();
    if (next === 3 && step2Done()) {
      unlock(3);
      announce(t("All your observations match. Go on to step 3: Sort them."));
      const n = root.querySelector('[data-zsa-key="next:3"]'); if (n) n.focus();
      return;
    }
    announce(wrong === 1 ? t("1 observation needs another look. Read the note under it, or run the missing test.") : t("{n} observations need another look. Read the notes, or run the missing tests.", {n: wrong}));
    const f = root.querySelector('[data-zsa-key="' + first + '"]'); if (f) f.focus();
    return wrong;
  }

  // Step 3: sort each unknown, then see what they were and how the guesses from looks did.
  function stepSort(task) {
    el("p", {}, task, t("Use your three results to sort each unknown. Start with the test that rules out the most."));
    const key = el("ol", {class: "zsa-msl-key"}, task);
    el("li", {}, key, t("Did it settle, or did the filter catch solid? Then it is a suspension."));
    el("li", {}, key, t("If not, was the beam visible? Then it is a colloid."));
    el("li", {}, key, t("If neither, it is a solution."));
    const table = wideTable(task, t("My results"));
    const hr = el("tr", {}, el("thead", {}, table));
    ["Unknown", "Settles?", "Filter catches solid?", "Beam visible?", "Kind of mixture"].forEach(h => el("th", {scope: "col"}, hr, t(h)));
    const body = el("tbody", {}, table);
    model.LETTERS.forEach(k => {
      const r = unknownOf(k).results, kd = state.kind[k];
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, label(k));
      model.TESTS.forEach(test => el("td", {}, row, yesNo(r[test])));
      const cell = el("td", {}, row);
      select(cell, {id: "zsa-msl-kind-" + k, key: "kind:" + k, label: t("Kind of mixture for {name}", {name: label(k)}), options: KIND_OPTIONS(), value: kd.value, locked: ok(kd.result),
        describedby: kd.result && !kd.result.ok ? "zsa-msl-kind-" + k + "-fb" : null, change: v => { kd.value = v; }});
      cell.querySelector("label").classList.add("zsa-sr-only");
      if (ok(kd.result)) { el("span", {class: "zsa-msl-okmark", "aria-hidden": "true"}, cell, " ✓"); el("span", {class: "zsa-sr-only"}, cell, " " + t("(correct)")); }
    });
    // Notes for the ones that need another look, each named by its unknown.
    model.LETTERS.forEach(k => {
      const kd = state.kind[k];
      if (kd.result && !kd.result.ok) feedback(task, {ok: false, text: label(k) + ": " + kd.result.text}, "zsa-msl-kind-" + k + "-fb");
    });
    if (!step3Done()) {
      const row = el("div", {class: "zsa-msl-row"}, task);
      button(t("Check my sorting"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-kind"}, row, checkKinds);
      return;
    }
    // Why each kind behaves as it does, once all six are sorted.
    el("h3", {}, task, t("Why each kind behaves this way"));
    const why = el("ul", {class: "zsa-msl-why"}, task);
    model.KINDS.forEach(kind => { const li = el("li", {}, why); el("strong", {}, li, kindName(kind) + ": "); li.append(t(WHY[kind])); });
    reveal(task);
    nextButton(task, 4, "Go to step 4: Coagulation");
  }
  function checkKinds() {
    let wrong = 0, first = null;
    model.LETTERS.forEach(k => {
      const kd = state.kind[k];
      if (ok(kd.result)) return;
      const r = model.judgeKind(unknownOf(k), kd.value);
      kd.result = message(r, () => ({name: phrase(k)}));
      if (!r.ok) { wrong += 1; first = first || "kind:" + k; }
    });
    drawTask(); drawTrack();
    if (!wrong) {
      unlock(4);
      announce(t("All six are sorted. See what they were, then go on to step 4: Coagulation."));
      const n = root.querySelector('[data-zsa-key="next:4"]'); if (n) n.focus();
    } else {
      announce(wrong === 1 ? t("1 unknown needs another look. Read the note under the table.") : t("{n} unknowns need another look. Read the notes under the table.", {n: wrong}));
      const f = root.querySelector('[data-zsa-key="' + first + '"]'); if (f) f.focus();
    }
  }
  // What the unknowns were, their particle sizes, and how many guesses from looks were right.
  const SIZE = {solution: "under 1 nm", colloid: "1 to 1000 nm", suspension: "over 1000 nm"};
  const WHY = {solution: "particles under 1 nm (single ions or molecules). They never settle, pass through the filter and are too small to scatter light.",
    colloid: "particles 1 to 1000 nm. They never settle and pass through the filter, but they are big enough to scatter light (the Tyndall effect).",
    suspension: "particles over 1000 nm. They settle, the filter catches them, and they scatter light while the mixture is stirred."};
  function reveal(task) {
    const table = wideTable(task, t("What the unknowns were"));
    const hr = el("tr", {}, el("thead", {}, table));
    ["Unknown", "Mixture", "Kind", "Particle size", "My guess from looks"].forEach(h => el("th", {scope: "col"}, hr, t(h)));
    const body = el("tbody", {}, table);
    model.LETTERS.forEach(k => {
      const u = unknownOf(k), row = el("tr", {}, body);
      el("th", {scope: "row"}, row, label(k));
      el("td", {}, row, mixtureName(u.id));
      el("td", {}, row, kindName(u.sample.kind));
      el("td", {}, row, t(SIZE[u.sample.kind]));
      // A guess can be cleared after step 2 unlocks; it then shows ____ and counts as not right.
      const g = el("td", {}, row, (state.guess[k] ? kindName(state.guess[k]) : kit.BLANK) + " ");
      const right = state.guess[k] === u.sample.kind;
      el("span", {class: right ? "zsa-msl-okmark" : "zsa-msl-nomark", "aria-hidden": "true"}, g, right ? "✓" : "✗");
      el("span", {class: "zsa-sr-only"}, g, t(right ? "(right)" : "(not right)"));
    });
    const right = model.LETTERS.filter(k => state.guess[k] === unknownOf(k).sample.kind).length;
    el("p", {class: "zsa-msl-callout"}, task, t("From looks alone, you sorted {n} of 6 correctly. Looks can fool you: a colloid can look clear, a colored liquid can be a solution, and a suspension can look just like a colloid until it settles.", {n: right}));
  }

  // Step 4: coagulation. Vinegar makes the milk colloid clump; the clumps settle and are caught by the filter.
  const COAG_OPTIONS = [["clump", "The vinegar made the tiny milk particles stick together into clumps big enough to settle and be filtered."],
    ["dissolve", "The vinegar dissolved the milk particles."],
    ["heavy", "The vinegar is heavier than water, so it sank and pulled the milk down."],
    ["smaller", "The vinegar broke the milk particles into smaller pieces."]];
  function stepCoag(task) {
    el("p", {}, task, t("Unknown {letter} was milk and water, a colloid. Milk particles are proteins and fat, too small to settle. Put Unknown {letter} on the bench and add a few drops of vinegar. Then run all three tests on the milk with vinegar.", {letter: milkLetter()}));
    if (!state.vinegar) {
      const row = el("div", {class: "zsa-msl-row"}, task);
      button(t("Put Unknown {letter} on the bench", {letter: milkLetter()}), "arrow", {"data-zsa-key": "to-milk"}, row, () => { pick(milkLetter()); const v = root.querySelector('[data-zsa-key="vinegar"]'); if (v) v.focus(); });
      return;
    }
    observationCard(task, CURD);
    const sec = el("section", {class: "zsa-msl-obscard", "aria-labelledby": "zsa-msl-coagq"}, task);
    el("h3", {id: "zsa-msl-coagq"}, sec, t("Sort it and explain"));
    const kd = state.kind[CURD];
    select(sec, {id: "zsa-msl-kind-curdled", key: "kind:" + CURD, label: t("The milk with vinegar is now a"), options: KIND_OPTIONS(), value: kd.value, locked: ok(kd.result),
      describedby: kd.result ? "zsa-msl-kind-curdled-fb" : null, change: v => { kd.value = v; }});
    if (kd.result) feedback(sec, kd.result, "zsa-msl-kind-curdled-fb");
    const set = el("fieldset", {class: "zsa-msl-choices"}, sec);
    el("legend", {}, set, t("Why does the milk settle and get caught by the filter now?"));
    COAG_OPTIONS.forEach(([value, text]) => {
      const lab = el("label", {class: "zsa-msl-choice"}, set);
      const input = el("input", {type: "radio", name: "zsa-msl-coag", value, "data-zsa-key": "coag:" + value}, lab);
      input.checked = state.coag.value === value;
      if (ok(state.coag.result)) input.disabled = true;
      input.addEventListener("change", () => { state.coag.value = value; });
      el("span", {}, lab, t(text));
    });
    if (state.coag.result) feedback(sec, state.coag.result, "zsa-msl-coagfb");
    if (step4Done()) {
      el("p", {class: "zsa-msl-callout"}, task, t("Water treatment plants use the same idea. They add alum to muddy water so the tiny clay particles clump together, settle and can be filtered out."));
      nextButton(task, 5, "Go to step 5: Reflect");
      return;
    }
    const row = el("div", {class: "zsa-msl-row"}, task);
    button(t("Check my work"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-coag"}, row, checkCoag);
  }
  function checkCoag() {
    let wrong = 0, first = null;
    model.TESTS.forEach(test => {
      const o = state.obs[CURD][test];
      if (ok(o.result)) return;
      if (!state.tested[CURD][test]) { wrong += 1; first = first || "pick:" + CURD; return; }
      const r = model.judgeObservation(model.curdled, test, o.value);
      o.result = message(r, () => ({name: phrase(CURD)}));
      if (!r.ok) { wrong += 1; first = first || "obs:" + CURD + ":" + test; }
    });
    const kd = state.kind[CURD];
    if (!ok(kd.result)) {
      const r = model.judgeKind(model.curdled, kd.value);
      kd.result = message(r, () => ({name: phrase(CURD)}));
      if (!r.ok) { wrong += 1; first = first || "kind:" + CURD; }
    }
    if (!ok(state.coag.result)) {
      const r = model.judgeCoagulation(state.coag.value);
      state.coag.result = message(r);
      if (!r.ok) { wrong += 1; first = first || "coag:clump"; }
    }
    drawTask(); drawTrack();
    if (!wrong) {
      unlock(5);
      announce(t("Right. The milk with vinegar is now a suspension. Go on to step 5: Reflect."));
      const n = root.querySelector('[data-zsa-key="next:5"]'); if (n) n.focus();
    } else {
      announce(wrong === 1 ? t("1 answer needs another look. Read the note under it, or run the missing test.") : t("{n} answers need another look. Read the notes, or run the missing tests.", {n: wrong}));
      const f = root.querySelector('[data-zsa-key="' + first + '"]'); if (f) f.focus();
    }
  }

  // Step 5: reflection questions with sample answers, Copy my data and a new run.
  function qValues() {
    const of = kind => model.LETTERS.filter(k => unknownOf(k).sample.kind === kind);
    const other = run.unknowns.find(u => u.sample.kind === "colloid" && u.id !== "milk");
    return {c1: of("colloid")[0], c2: of("colloid")[1], s1: of("solution")[0], s2: of("solution")[1],
      milk: milkLetter(), chalk: model.byId(run, "chalk").letter, other: other.letter, otherName: mixtureName(other.id)};
  }
  function stepReflect(task) {
    el("p", {}, task, t("Answer in full sentences. Write your own answer first, then compare it with a sample answer."));
    const v = qValues();
    data.questions.forEach((q, i) => {
      const sec = el("section", {class: "zsa-msl-question", "aria-labelledby": "zsa-msl-q" + i}, task);
      const h = el("h3", {id: "zsa-msl-q" + i}, sec);
      el("span", {class: "zsa-msl-qnum"}, h, (i + 1) + ". ");
      el("span", {}, h, t(q.q, v));
      el("label", {for: "zsa-msl-a" + i, class: "zsa-msl-small"}, sec, t("Sentence starter: {starter}", {starter: t(q.starter, v)}));
      const area = el("textarea", {id: "zsa-msl-a" + i, rows: "4", class: "zsa-msl-area", "data-zsa-key": "answer:" + i}, sec);
      area.value = state.answers[i];
      area.addEventListener("input", () => { state.answers[i] = area.value; drawData(); });
      const row = el("div", {class: "zsa-msl-row"}, sec);
      button(t(state.seen[i] ? "Hide the sample answer" : "Compare with a sample answer"), "eye", {"data-zsa-key": "show:" + i, "aria-expanded": state.seen[i] ? "true" : "false", "aria-controls": "zsa-msl-m" + i}, row, () => {
        if (!state.seen[i] && state.answers[i].trim().length < 20) { announce(t("Write your own answer first. Then compare.")); area.focus(); return; }
        state.seen[i] = !state.seen[i];
        drawTask(); drawTrack();
        const again = root.querySelector('[data-zsa-key="show:' + i + '"]'); if (again) again.focus();
      });
      const m = el("div", {class: "zsa-msl-modelans", id: "zsa-msl-m" + i}, sec);
      if (state.seen[i]) { el("p", {class: "zsa-msl-modeltag"}, m, t("Sample answer")); el("p", {}, m, t(q.model, v)); }
    });
    // Rebuilt as the reflection answers change, so Copy my data and its table always match the boxes.
    const dataHost = el("div", {}, task);
    function drawData() { dataHost.replaceChildren(); kit.dataPanel(dataHost, {prefix: "zsa-msl", t, rows: dataRows(), button}); }
    drawData();
    const more = el("div", {class: "zsa-msl-row"}, task);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => {
      startNew();
      $("bench").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
  }
  function dataRows() {
    const blank = kit.blank;
    const recorded = (key, test) => ok(state.obs[key][test].result) ? yesNo(unknownOf(key).results[test]) : blank(state.obs[key][test].value ? t(state.obs[key][test].value) : "");
    const sorted = key => ok(state.kind[key].result) ? kindName(unknownOf(key).sample.kind) : blank(state.kind[key].value ? kindName(state.kind[key].value) : "");
    const rows = [
      [t("Activity"), t("Mixture Sorting Lab")],
      [t("Run number (seed)"), String(run.seed)]
    ];
    model.LETTERS.forEach(k => {
      rows.push([label(k), t("looks {look}; guess {guess}; settles {settles}; filter catches solid {filter}; beam visible {beam}; {kind}", {
        look: lookOf(sampleOf(k)), guess: state.guess[k] ? kindName(state.guess[k]) : kit.BLANK,
        settles: recorded(k, "settles"), filter: recorded(k, "filter"), beam: recorded(k, "beam"), kind: sorted(k)})]);
    });
    rows.push([t("Milk with vinegar"), t("settles {settles}; filter catches solid {filter}; beam visible {beam}; {kind}", {
      settles: recorded(CURD, "settles"), filter: recorded(CURD, "filter"), beam: recorded(CURD, "beam"), kind: sorted(CURD)})]);
    const coag = COAG_OPTIONS.find(([v]) => v === state.coag.value);
    rows.push([t("Why the milk settled"), coag ? t(coag[1]) : kit.BLANK]);
    const v = qValues();
    data.questions.forEach((q, i) => rows.push([(i + 1) + ". " + t(q.q, v), blank(state.answers[i].trim())]));
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + run.seed)]);
    return rows;
  }

  // ---- Whole page ----
  // On a phone, steps 2 and 4 keep the bench first (it runs the tests); steps 3 and 5 put the task first.
  function layoutOrder() { root.querySelector(".zsa-msl-layout").classList.toggle("zsa-msl-layout--task-first", state.step === 3 || state.step === 5); }
  function render() { layoutOrder(); drawBar(); drawTrack(); drawBench(false); drawTask(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-msl-back"]);
  };

  const pinned = model.normalizeSeed(params.get("seed"));
  newRun(pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does (the code is shared/zsa-dragdrop.js).
  (function () {
    var PAIRS = [{"from": ".zsa-msl-testrow .zsa-btn, [data-zsa-key=vinegar]", "to": "#zsa-msl-picture"}];
    var root = document.querySelector("[data-zsa-activity]");
    if (root) root.dispatchEvent(new CustomEvent("zsa:request-dragdrop", {detail: {receive: function (dd) { dd.init(PAIRS); }}}));
  }());
  render();
}());
