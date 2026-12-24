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
    const node = svg("svg", {viewBox: "0 0 18 22", class: "zsa-msl-swatch", "aria-hidden": "true", focusable: "false"}, parent);
    svg("path", {d: "M2 2v16q0 2 2 2h10q2 0 2-2V2", fill: "white", stroke: "#475569", "stroke-width": 1.5}, node);
    svg("rect", {x: 3, y: 7, width: 12, height: 12, fill: p.fill, opacity: s.clear ? Math.max(p.opacity, 0.45) : 1}, node);
    return node;
  }
  // The picture of the current test. A striped card behind the beaker shows whether the liquid is clear or cloudy.
  function picture(parent, key, view) {
    const s = sampleOf(key), r = unknownOf(key).results, p = PAINT[s.color];
    const vb = view === "filter" ? "0 0 260 250" : "0 0 260 220";
    const node = svg("svg", {viewBox: vb, class: "zsa-msl-svg", role: "img", "aria-labelledby": "zsa-msl-pic-title"}, parent);
    svg("title", {id: "zsa-msl-pic-title"}, node, describe(key, view));
    const stripes = (x, y, w, h) => {
      svg("rect", {x, y, width: w, height: h, fill: "white", stroke: "#cbd5e1"}, node);
      for (let k = 0; k < 6; k++) svg("rect", {x: x + 6, y: y + 10 + k * (h - 20) / 6, width: w - 12, height: 6, fill: "#1e293b"}, node);
    };
    if (view === "filter") {
      const tested = state.tested[key].filter;
      // Funnel with filter paper over a flask.
      stripes(150, 150, 90, 90);
      svg("path", {d: "M70 20 L190 20 L138 92 L138 128 L122 128 L122 92 Z", fill: "#f1f5f9", stroke: "#475569", "stroke-width": 3}, node);
      svg("path", {d: "M80 26 L180 26 L130 92 Z", fill: "#fffbeb", stroke: "#a8a29e", "stroke-width": 1.5}, node);
      if (tested && r.filter) {
        svg("path", {d: "M108 66 L152 66 L130 92 Z", fill: p.solid === "#a16207" ? "#b08d57" : "#e5e7eb", stroke: "#78716c", "stroke-width": 1.5}, node);
        for (let k = 0; k < 7; k++) svg("circle", {cx: 116 + k * 4.5, cy: 72 + (k % 3) * 4, r: 2, fill: "#78716c"}, node);
      }
      // Flask with what dripped through.
      svg("path", {d: "M112 132 L112 160 L80 228 Q78 236 88 236 L172 236 Q182 236 180 228 L148 160 L148 132", fill: "#ffffffaa", stroke: "#475569", "stroke-width": 3}, node);
      if (tested) {
        const clearNow = r.filter;
        svg("path", {d: "M98 198 L162 198 L179 230 Q180 234 172 234 L88 234 Q80 234 81 230 Z", fill: clearNow ? PAINT.colorless.fill : p.fill, opacity: clearNow ? 0.45 : (s.clear ? Math.max(p.opacity, 0.45) : 0.95)}, node);
        for (let k = 0; k < 3; k++) svg("circle", {cx: 130, cy: 138 + k * 18, r: 3, fill: clearNow ? "#bae6fd" : p.fill, stroke: "#94a3b8"}, node);
      }
      return node;
    }
    // A beaker on the bench, with the striped card behind it.
    stripes(70, 30, 120, 170);
    svg("path", {d: "M60 40 L60 196 Q60 206 70 206 L190 206 Q200 206 200 196 L200 40", fill: "#ffffff55", stroke: "#475569", "stroke-width": 3}, node);
    const top = 70, bottom = 204;
    if (view === "settles") {
      const f = state.tested[key].settles || timer ? model.settled(s, state.stood[key]) : 0;
      const cloud = s.clear ? p.opacity : (s.settleTime === null ? p.opacity : p.opacity * (1 - 0.92 * f));
      svg("rect", {x: 62, y: top, width: 136, height: bottom - top, fill: s.settleTime !== null && f >= 1 ? PAINT.colorless.fill : p.fill, opacity: s.settleTime !== null && f >= 1 ? 0.35 : cloud}, node);
      if (s.settleTime !== null && !s.clear) {
        const flecks = Math.round(26 * (1 - f));
        for (let k = 0; k < flecks; k++) svg("circle", {cx: 70 + (k * 37) % 122, cy: top + 10 + (k * 53) % (bottom - top - 30), r: 1.8, fill: p.solid}, node);
      }
      if (f > 0) svg("rect", {x: 62, y: bottom - 22 * f, width: 136, height: 22 * f, fill: s.id === "sand" ? "#c2a26b" : "#e5e7eb", stroke: "#78716c", "stroke-width": 1}, node);
      if (key === CURD && f < 1) for (let k = 0; k < 9; k++) svg("ellipse", {cx: 80 + (k * 29) % 100, cy: top + 20 + (k * 41) % 90, rx: 6, ry: 4, fill: "#ffffff", stroke: "#a8a29e"}, node);
      return node;
    }
    // The light test: a flashlight on the left, the beam through the liquid and a spot on the card on the right.
    svg("rect", {x: 62, y: top, width: 136, height: bottom - top, fill: p.fill, opacity: p.opacity}, node);
    svg("rect", {x: 4, y: 120, width: 40, height: 22, rx: 4, fill: "#334155"}, node);
    svg("path", {d: "M44 116 L56 112 L56 150 L44 146 Z", fill: "#475569"}, node);
    if (state.tested[key].beam) {
      if (r.beam) {
        svg("path", {d: "M58 124 L202 122 L202 140 L58 138 Z", fill: "#fde047", opacity: 0.85}, node);
        svg("path", {d: "M58 128 L202 128 L202 134 L58 134 Z", fill: "#facc15"}, node);
      }
      svg("circle", {cx: 58, cy: 131, r: 5, fill: "#fde047", stroke: "#ca8a04"}, node);
      svg("circle", {cx: 202, cy: 131, r: 5, fill: "#fde047", stroke: "#ca8a04"}, node);
      svg("rect", {x: 222, y: 96, width: 30, height: 70, fill: "white", stroke: "#94a3b8"}, node);
      svg("circle", {cx: 237, cy: 131, r: 7, fill: "#fde047", stroke: "#ca8a04"}, node);
    }
    return node;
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
  function layoutOrder() { root.querySelector(".zsa-msl-layout").classList.toggle("zsa-msl-layout--task-first", state.step === 1 || state.step === 3 || state.step === 5); }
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
  // is dragged the equipment glows; dropping on it does what the button does. Near the screen edge the page scrolls.
  (function () {
    var PAIRS = [{"from": ".zsa-msl-testrow .zsa-btn, [data-zsa-key=vinegar]", "to": "#zsa-msl-picture"}];
    if (!document.addEventListener) return;
    var drag = null, edgeY = 0, edgeRaf = 0;
    function lang() { return /^es/i.test(document.documentElement.lang || ""); }
    function tip(el) { el.setAttribute("data-zsa-dd-hint", lang() ? "Arrastra el botón al equipo" : "Drag the button onto the equipment"); }
    function edgeStep() { edgeRaf = 0; if (!edgeY) return; window.scrollBy(0, edgeY); edgeRaf = requestAnimationFrame(edgeStep); }
    function edge(y) { if (y === null) { edgeY = 0; return; } edgeY = y < 80 ? -18 : (y > window.innerHeight - 80 ? 18 : 0); if (edgeY && !edgeRaf) edgeRaf = requestAnimationFrame(edgeStep); }
    function inside(el, e) { var r = el.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }
    function end() {
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); window.removeEventListener("blur", up);
      edge(null);
      if (drag) { if (drag.ghost) drag.ghost.remove(); drag.zone.classList.remove("zsa-dd-drop", "zsa-dd-hot"); }
      var d = drag; drag = null; return d;
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.ghost) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        var g = document.createElement("div"); g.className = "zsa-dd-ghost"; g.textContent = drag.b.textContent.trim(); document.body.appendChild(g);
        drag.ghost = g; drag.zone.classList.add("zsa-dd-drop");
      }
      relink();
      drag.ghost.style.setProperty("--gx", e.clientX + "px"); drag.ghost.style.setProperty("--gy", e.clientY + "px");
      drag.zone.classList.toggle("zsa-dd-hot", inside(drag.zone, e)); edge(e.clientY);
    }
    // The bench is redrawn when a standing mixture finishes: find the button and the drop zone again so a drag in progress survives.
    function relink() {
      if (!drag) return;
      if (!drag.zone.isConnected) {
        var z = document.querySelector(drag.to);
        if (z) { drag.zone = z; tip(z); if (drag.ghost) z.classList.add("zsa-dd-drop"); }
      }
      if (!drag.b.isConnected && drag.key) { var nb = document.querySelector('[data-zsa-key="' + drag.key + '"]'); if (nb) drag.b = nb; }
    }
    function up(e) {
      // Another finger's move or up must not steer or end this drag (a window blur has no pointerId and still ends it).
      if (drag && e.pointerId !== undefined && e.pointerId !== drag.id) return;
      relink();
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
          tip(zone); drag = {b: b, zone: zone, to: PAIRS[i].to, key: b.getAttribute("data-zsa-key"), x: e.clientX, y: e.clientY, ghost: null, id: e.pointerId};
          document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); window.addEventListener("blur", up);
          return;
        }
      }
    });
    PAIRS.forEach(function (p) { var z = document.querySelector(p.to); if (z) tip(z); });
  }());
  render();
}());
