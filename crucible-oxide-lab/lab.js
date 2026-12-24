(function () {
  "use strict";
  // Crucible Oxide Lab: the page. Students heat a weighed metal in a crucible with a lid until it has combined with
  // oxygen from the air, weigh the product, find the oxygen by difference and the formula of the oxide.
  //   Mode 1 (Chemistry Unit 3, Binary Compounds): magnesium ribbon burned once; the formula of an ionic compound.
  //   Mode 2 (Chemistry Unit 6, Empirical Formulas): magnesium or tin heated, cooled and weighed until two readings in
  //   a row agree (constant mass). Optional error for magnesium: the lid is left off too long and white smoke escapes.
  // The crucible, burner, balance and desiccator drawings and the dry, cool and weigh routine come from the Gravimetric
  // Analysis Lab. All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the
  // value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL (?seed=, ?mode=,
  // ?metal=, ?error=lid) so a reload, a language switch or a teacher's link opens the same masses.
  const root = document.querySelector('[data-zsa-activity="crucible-oxide-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-cox:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-cox:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-cox-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSONS = {
    1: "https://zornscience.org/science/chemistry/unit-3-ionic-bonding/binary-compounds/",
    2: "https://zornscience.org/science/chemistry/unit-6-stoichiometry/empirical-formulas/"
  };
  const ACTIVITY = "https://activities.zornscience.org/crucible-oxide-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-cox-runbar", "zsa-cox-track", "zsa-cox-bench", "zsa-cox-task", "zsa-cox-live", "zsa-cox-check"]);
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
    flame: "M12 3c3 4 6 6.5 6 11a6 6 0 0 1-12 0c0-3 1.5-4.5 3-6 0 2 1 3 2 3 0-3-1-5 1-8z",
    snow: "M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9",
    scale: "M4 20h16M6 20l2-9h8l2 9M12 11V6M7 6h10",
    plus: "M12 5v14M5 12h14",
    stop: "M6 6h12v12H6z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-cox-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // Formulas use Unicode subscripts (SnO₂), so they read the same in the page, a copied table and the Lab check.
  const SUB = "₀₁₂₃₄₅₆₇₈₉";
  const pretty = text => text.replace(/(\d)/g, d => SUB[Number(d)]);
  const formulaOf = (symbol, n, o) => pretty(model.formulaOf(symbol, n, o));
  const g3 = mg => model.g3(mg);
  const metalName = id => id === "sn" ? t("tin") : t("magnesium");
  const MetalName = id => id === "sn" ? t("Tin") : t("Magnesium");
  const sampleName = id => id === "sn" ? t("Tin granules") : t("Magnesium ribbon");
  const modeName = mode => mode === 2 ? t("Mode 2: Empirical formula and constant mass") : t("Mode 1: Formula of an ionic compound");

  // ---- Runs ----
  // Every mode, metal and error of the current run number keeps its own progress in memory while the page is open, so
  // switching modes and back loses nothing. A new run number clears them all.
  const runs = new Map();
  let seed, cfg, st, run, busy = null, timer = null, confirmNew = false;
  function normalize(c) {
    const mode = Number(c.mode) === 2 ? 2 : 1;
    const metal = mode === 2 && c.metal === "sn" ? "sn" : "mg";
    return {mode, metal, smoke: mode === 2 && metal === "mg" && !!c.smoke};
  }
  const blankAnswer = () => ({value: null, result: null, tries: 0});
  function useConfig(c) {
    stopTimer();
    cfg = normalize(c);
    const key = [seed, cfg.mode, cfg.metal, cfg.smoke ? 1 : 0].join("|");
    if (!runs.has(key)) runs.set(key, {run: model.generate(seed, cfg), done: 0, stopped: false, stop: null, ratio: blankAnswer(), second: blankAnswer()});
    st = runs.get(key);
    run = st.run;
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    url.searchParams.set("mode", String(cfg.mode));
    if (cfg.mode === 2) url.searchParams.set("metal", cfg.metal); else url.searchParams.delete("metal");
    if (cfg.smoke) url.searchParams.set("error", "lid"); else url.searchParams.delete("error");
    history.replaceState(null, "", url.href);
  }
  function newSeed(value) { seed = value; runs.clear(); useConfig(cfg); }

  // ---- The procedure ----
  // action(i) is the (i + 1)th thing done in this run. The first five are the same in both modes: dry the empty crucible
  // and lid, cool, weigh, add the metal, weigh. Mode 1 then burns the magnesium once. Mode 2 heats, cools and weighs
  // again and again (three actions per heating) until the student stops at constant mass.
  const PREP = 5;
  function action(i) {
    if (i === 0) return {id: "dry", where: "burner", lid: "on", flame: true, dur: 1100};
    if (i === 1) return {id: "cool", where: "desiccator", dur: 900};
    if (i === 2) return {id: "weigh", reading: 0};
    if (i === 3) return {id: "add", where: "bench", dur: 600};
    if (i === 4) return {id: "weigh", reading: 1};
    if (run.mode === 1) {
      if (i === 5) return {id: "gentle", where: "burner", lid: "on", flame: true, dur: 1000};
      if (i === 6) return {id: "burn", where: "burner", lid: "ajar", flame: true, glow: true, dur: 1800, k: 1};
      if (i === 7) return {id: "cool", where: "desiccator", dur: 900};
      if (i === 8) return {id: "weigh", reading: 2};
      return null;
    }
    const j = i - PREP, k = Math.floor(j / 3) + 1, sub = j % 3;
    if (k > model.MAX_HEATINGS) return null;
    if (sub === 0) {
      const lifted = run.smoke && k === 1;
      return {id: "heat", k, where: "burner", lid: lifted ? "off" : "ajar", flame: true, glow: run.metal === "mg" && k === 1, smoke: lifted, dur: 1500};
    }
    if (sub === 1) return {id: "cool", k, where: "desiccator", dur: 900};
    return {id: "weigh", k, reading: 1 + k};
  }
  const finished = () => run.mode === 1 ? st.done >= 9 : st.stopped;
  const nextAction = () => finished() ? null : action(st.done);
  // Balance readings so far, in milligrams: 0 the crucible and lid, 1 with the metal, then one after each heating.
  function readingMass(r) { return r === 0 ? run.empty : r === 1 ? run.withMetal : run.heatings[r - 2]; }
  function readingLabel(r) {
    if (r === 0) return t("Crucible and lid");
    if (r === 1) return run.metal === "sn" ? t("Crucible, lid and tin") : t("Crucible, lid and magnesium");
    if (run.mode === 1) return t("Crucible, lid and product");
    return t("After heating {n}", {n: r - 1});
  }
  function readings() {
    const out = [];
    for (let i = 0; i < st.done; i++) { const a = action(i); if (a && a.id === "weigh") out.push(a.reading); }
    return out;
  }
  const heatingsWeighed = () => Math.max(0, readings().length - 2);
  const lastReading = () => { const r = readings(); return r.length ? readingMass(r[r.length - 1]) : null; };
  const phase = () => finished() ? 4 : st.done < 3 ? 1 : st.done < PREP ? 2 : 3;

  // ---- Doing things ----
  function stopTimer() { if (timer) { clearTimeout(timer); timer = null; } busy = null; }
  // Redraw the task card without losing the student's place: focus goes back to the same control if it still exists.
  function redrawTask(fallback) {
    const active = document.activeElement, task = $("task");
    const inside = active && (task.contains(active) || active === document.body);
    const key = active && task.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawTask();
    if (!inside) return;
    // The same control if it is still there, then the fallback, then the next choice after a weighing in Mode 2.
    const found = [key, fallback, "again"].map(k => k && task.querySelector('[data-zsa-key="' + k + '"]')).find(Boolean);
    if (found) found.focus();
  }
  function perform() {
    const a = nextAction();
    if (!a || busy) return;
    if (a.id === "weigh") { complete(a); return; }
    if (reduced) { complete(a); return; }
    busy = a;
    drawBench(); redrawTask("act");
    announce(startText(a));
    timer = setTimeout(() => { timer = null; complete(a); }, a.dur);
  }
  function complete(a) {
    busy = null;
    st.done += 1;
    drawBench(); drawTrack(); redrawTask(finished() ? null : "act");
    if (finished()) { announce(doneText(a) + " " + t("Go on to Find the formula.")); $("task-title").focus(); }
    else announce(doneText(a));
  }
  function startText(a) {
    if (a.id === "cool") return t("Cooling in the desiccator.");
    if (a.id === "add") return run.metal === "sn" ? t("Adding the tin granules.") : t("Sanding and coiling the magnesium ribbon.");
    if (a.smoke) return t("The lid is off. The magnesium burns with a bright white light, and white smoke rises out of the crucible. Never look straight at burning magnesium.");
    if (a.glow) return t("The magnesium burns with a bright white light. Never look straight at burning magnesium.");
    return t("Heating.");
  }
  function doneText(a) {
    if (a.id === "weigh") return t("The balance reads {mass} g. The reading is in the Balance readings table.", {mass: g3(readingMass(a.reading))});
    if (a.id === "dry") return t("The empty crucible and lid are hot and dry. Cool them before you weigh them.");
    if (a.id === "cool") return t("The crucible is cool. It is ready to weigh.");
    if (a.id === "add") return run.metal === "sn" ? t("The tin granules are in the crucible.") : t("The coiled magnesium ribbon is in the crucible.");
    if (a.id === "gentle") return t("The magnesium is hot. Now heat it strongly.");
    if (a.id === "burn") return t("The glowing has stopped. The magnesium has turned into white magnesium oxide.");
    if (a.smoke) return t("Heating 1 is done. White smoke escaped while the lid was off. Cool the crucible, then weigh it.");
    return t("Heating {n} is done. Cool the crucible, then weigh it.", {n: a.k});
  }
  function actionLabel(a) {
    if (a.id === "dry") return t("Heat the empty crucible and lid");
    if (a.id === "cool") return t("Cool it in the desiccator");
    if (a.id === "add") return run.metal === "sn" ? t("Put the tin granules in the crucible") : t("Sand the magnesium ribbon, coil it and put it in the crucible");
    if (a.id === "gentle") return t("Heat gently with the lid on");
    if (a.id === "burn") return t("Heat strongly until the glowing stops");
    if (a.id === "weigh" && a.reading === 0) return t("Weigh the crucible and lid");
    if (a.id === "weigh" && a.reading === 1) return run.metal === "sn" ? t("Weigh the crucible, lid and tin") : t("Weigh the crucible, lid and magnesium");
    if (a.id === "weigh" && run.mode === 1) return t("Weigh the crucible, lid and product");
    if (a.id === "weigh") return t("Weigh it after heating {n}", {n: a.k});
    if (a.smoke) return t("Heat strongly with the lid off for a long time");
    if (a.k === 1) return t("Heat strongly, lifting the lid a little now and then");
    return t("Heat strongly again for 5 minutes");
  }
  function actionNote(a) {
    if (a.id === "dry") return t("Heating first drives off moisture and anything that would burn, so the mass of the empty crucible is right.");
    if (a.id === "cool") return t("Weigh the crucible only when it is cool. In the desiccator, it cools without picking up water from the air.");
    if (a.id === "add") return run.metal === "sn" ? t("Small granules have a lot of surface, so the tin reacts faster.") : t("Sanding removes the dull coating of oxide, so you start with clean magnesium.");
    if (a.id === "gentle") return t("Gentle heat first keeps the ribbon from flaring up all at once.");
    if (a.id === "weigh" && a.reading === 0) return t("Use the same crucible and lid for the whole lab, and move them with crucible tongs.");
    if (a.id === "weigh") return null;
    if (a.smoke) return t("Error run: you leave the lid off for a long time. Watch what rises out of the crucible.");
    if (a.id === "burn" || (a.k === 1 && run.metal === "mg")) return t("The oxygen comes from the air. Lifting the lid a little lets air in, and keeping it mostly on keeps the white smoke of magnesium oxide in the crucible.");
    if (a.k === 1) return t("Tin melts and slowly turns into white tin(IV) oxide. It does not burn with a flame, so it takes several heatings.");
    return t("Each heating lets more of the metal react, until all of it has turned into oxide.");
  }
  function stopHeating() {
    const n = heatingsWeighed();
    st.stop = model.judgeStop(run, n);
    st.stop.n = n;
    if (st.stop.ok) st.stopped = true;
    drawTrack(); redrawTask(st.stopped ? null : "again");
    announce(stopText());
    if (st.stopped) $("task-title").focus();
  }
  function stopText() {
    const s = st.stop;
    if (!s) return "";
    if (s.key === "stop-one") return t("You have only one reading after heating. Heat, cool and weigh again, then compare two readings in a row.");
    const values = {a: s.n - 1, b: s.n, diff: g3(s.diff), mass: g3(s.b), metal: metalName(run.metal)};
    if (s.ok) return t("Constant mass. The readings after heating {a} and {b} differ by only {diff} g, so all the {metal} has reacted. Use the last reading, {mass} g.", values);
    return t("The readings after heating {a} and {b} differ by {diff} g. Two readings in a row must agree within 0.002 g. Heat, cool and weigh again.", values);
  }

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-cox-barinfo"}, bar);
    el("p", {class: "zsa-cox-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-cox-barmeta"}, info, cfg.mode === 1 ? t("Magnesium ribbon, burned once.") : cfg.metal === "sn" ? t("Tin granules, heated to constant mass.") : t("Magnesium ribbon, heated to constant mass."));
    const modes = el("div", {class: "zsa-cox-toggle", role: "group", "aria-label": t("Mode")}, bar);
    [1, 2].forEach(mode => {
      const b = button(modeName(mode), null, {"aria-pressed": cfg.mode === mode ? "true" : "false", "data-zsa-key": "mode:" + mode}, modes, () => change({mode, metal: cfg.metal, smoke: cfg.smoke}, "mode:" + mode));
      b.classList.add("zsa-cox-togglebtn");
    });
    if (cfg.mode === 2) {
      const opts = el("div", {class: "zsa-cox-options"}, bar);
      const metals = el("div", {class: "zsa-cox-toggle zsa-cox-toggle--metal", role: "group", "aria-label": t("Metal")}, opts);
      ["mg", "sn"].forEach(id => {
        const b = button(MetalName(id), null, {"aria-pressed": cfg.metal === id ? "true" : "false", "data-zsa-key": "metal:" + id}, metals, () => change({mode: 2, metal: id, smoke: id === "mg" && cfg.smoke}, "metal:" + id));
        b.classList.add("zsa-cox-togglebtn");
      });
      if (cfg.metal === "mg") {
        const lab = el("label", {class: "zsa-cox-error"}, opts);
        const box = el("input", {type: "checkbox", "data-zsa-key": "error"}, lab);
        box.checked = cfg.smoke;
        el("span", {}, lab, t("Lift the lid too long (error to explain)"));
        box.addEventListener("change", () => change({mode: 2, metal: "mg", smoke: box.checked}, "error"));
      } else {
        el("p", {class: "zsa-cox-small zsa-cox-optnote"}, opts, t("Tin makes no white smoke, so the lid error is for magnesium only."));
      }
    }
    const side = el("div", {class: "zsa-cox-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-cox-confirm", id: "zsa-cox-confirm"}, side, t("A new run gives new masses and clears your readings and answers in every mode. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-cox-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); bar.querySelector('[data-zsa-key="new"]').focus(); });
    } else {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const started = [...runs.values()].some(r => r.done > 0);
        if (!started) { startNew(); return; }
        confirmNew = true; drawBar();
        bar.querySelector('[data-zsa-key="new-yes"]').focus();
      });
    }
  }
  function change(c, focusKey) {
    useConfig(c);
    setBackLink();
    render();
    const f = $("runbar").querySelector('[data-zsa-key="' + focusKey + '"]');
    if (f) f.focus();
    announce(modeName(cfg.mode) + ". " + sampleName(cfg.metal) + "." + (cfg.smoke ? " " + t("Error run: the lid will be left off too long.") : ""));
  }
  function startNew() {
    confirmNew = false;
    newSeed(kit.freshSeed());
    render();
    announce(t("New run. The masses are new, and every mode starts over."));
    $("task-title").focus();
  }

  // ---- Progress track ----
  const phaseName = n => n === 1 ? t("Prepare") : n === 2 ? t("Add the metal") : n === 4 ? t("Find the formula") : cfg.mode === 1 ? t("Burn and weigh") : t("Heat to constant mass");
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    const now = phase();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-cox-trackstep", "aria-current": n === now ? "step" : null}, list);
      el("span", {class: "zsa-cox-tracknum", "aria-hidden": "true"}, li, String(n));
      el("span", {}, li, phaseName(n));
      const done = n < now || (n === 4 && finished() && st.second.result && st.second.result.ok);
      if (done) { const mark = el("span", {class: "zsa-cox-trackdone", "aria-hidden": "true"}, li); icon("check", mark); el("span", {class: "zsa-sr-only"}, li, " " + t("(done)")); }
    });
  }

  // ---- The bench ----
  // Where the crucible is, its lid and contents, and the burner, after everything done so far (and the action running).
  function scene() {
    const s = {where: "bench", lid: "on", contents: "none", flame: false, glow: false, smoke: false};
    for (let i = 0; i < st.done; i++) {
      const a = action(i);
      if (a.id === "weigh") s.where = "balance"; else s.where = a.where;
      if (a.id === "add") s.contents = "metal";
      if (a.id === "burn") s.contents = "oxide";
      if (a.id === "heat") s.contents = a.k >= run.complete ? "oxide" : "partial";
    }
    if (busy) {
      s.where = busy.where; s.lid = busy.lid || "on"; s.flame = !!busy.flame; s.glow = !!busy.glow; s.smoke = !!busy.smoke;
      if (busy.id === "burn" || busy.id === "heat") s.contents = s.contents === "oxide" ? "oxide" : "partial";
    }
    return s;
  }
  function sceneText(s) {
    const parts = [];
    parts.push(s.where === "burner" ? t("The crucible is on the clay triangle over the Bunsen burner.")
      : s.where === "desiccator" ? t("The crucible is cooling in the desiccator.")
        : s.where === "balance" ? t("The crucible is on the balance.") : t("The crucible is on the bench next to the sample."));
    parts.push(s.contents === "none" ? t("It is empty.") : s.contents === "metal" ? (run.metal === "sn" ? t("It holds gray tin granules.") : t("It holds a coil of shiny magnesium ribbon."))
      : s.contents === "partial" ? t("Part of the metal has turned into white oxide.") : t("The metal has turned into a white oxide."));
    parts.push(s.lid === "off" ? t("The lid is off.") : s.lid === "ajar" ? t("The lid is lifted a little.") : t("The lid is on."));
    if (s.flame) parts.push(t("The burner is lit."));
    if (s.glow) parts.push(t("The magnesium is burning with a bright white light."));
    if (s.smoke) parts.push(t("White smoke is rising out of the crucible."));
    return parts.join(" ");
  }
  // Positions of the crucible's rim (center) and its scale at each place on the bench.
  const SPOTS = {burner: [499, 186, 1], desiccator: [700, 324, 0.72], balance: [131, 281, 0.82], bench: [845, 325, 0.82]};
  function crucible(parent, s) {
    const [x, y, k] = SPOTS[s.where];
    const g = svg("g", {transform: `translate(${x} ${y}) scale(${k})`}, parent);
    if (s.glow) {
      svg("circle", {cx: 0, cy: -2, r: 46, fill: "url(#zsa-cox-glow)", class: "zsa-cox-glow"}, g);
    }
    svg("path", {d: "M-28 0q28-9 57 0l-11 43q-19 13-35 0Z", fill: "url(#zsa-cox-ceramic)", stroke: "#8c9da5", "stroke-width": 1.5}, g);
    svg("ellipse", {cx: 0, cy: 0, rx: 28, ry: 7, fill: "#a4a7a1"}, g);
    const metal = run.metal === "sn"
      ? () => [[-12, 2], [-5, 4], [3, 1], [10, 3], [-1, -1], [14, 0]].forEach(([cx, cy]) => svg("circle", {cx, cy, r: 3.4, fill: "#8b949c", stroke: "#4b5563", "stroke-width": 0.8}, g))
      : () => svg("path", {d: "M-16 3q4-7 8 0t8 0t8 0t8 0", fill: "none", stroke: "#9aa5ae", "stroke-width": 3.2, "stroke-linecap": "round"}, g);
    if (s.contents === "metal") metal();
    if (s.contents === "partial") { metal(); svg("ellipse", {cx: 4, cy: 2, rx: 12, ry: 3.5, fill: "#f8f8f3", stroke: "#cbd5e1", "stroke-width": 0.8}, g); }
    if (s.contents === "oxide") svg("ellipse", {cx: 0, cy: 2, rx: 21, ry: 5, fill: "#f8f8f3", stroke: "#cbd5e1", "stroke-width": 0.8}, g);
    if (s.lid !== "off") {
      const lid = svg("g", {transform: s.lid === "ajar" ? "translate(10 -13) rotate(-16)" : null}, g);
      svg("ellipse", {cx: 0, cy: -3, rx: 31, ry: 6, fill: "url(#zsa-cox-ceramic)", stroke: "#8c9da5", "stroke-width": 1.5}, lid);
      svg("ellipse", {cx: 0, cy: -8, rx: 6, ry: 3, fill: "#e8e6dc", stroke: "#8c9da5"}, lid);
    }
    if (s.smoke) {
      const smoke = svg("g", {class: "zsa-cox-smoke"}, g);
      [[-6, -26, 9], [9, -48, 12], [-5, -76, 15], [11, -108, 18]].forEach(([cx, cy, r]) => svg("circle", {cx, cy, r, fill: "#f1f5f9", stroke: "#64748b", "stroke-width": 1.4, opacity: 0.95}, smoke));
    }
  }
  function drawBench() {
    const bench = $("bench");
    bench.replaceChildren();
    el("h2", {class: "zsa-cox-benchtitle"}, bench, t("Lab bench"));
    const s = scene();
    const box = el("div", {class: "zsa-cox-scenebox"}, bench);
    const pic = svg("svg", {viewBox: "0 40 1000 400", class: "zsa-cox-scene", role: "img", "aria-labelledby": "zsa-cox-scene-title"}, box);
    svg("title", {id: "zsa-cox-scene-title"}, pic, sceneText(s));
    const defs = svg("defs", {}, pic);
    const grad = (id, stops, attrs) => { const lg = svg(attrs && attrs.radial ? "radialGradient" : "linearGradient", Object.assign({id}, attrs && attrs.radial ? {} : attrs || {}), defs); stops.forEach(([o, c, op]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": op === undefined ? 1 : op}, lg)); };
    grad("zsa-cox-metal", [[0, "#77848b"], [0.2, "#dce3e7"], [0.55, "#f5f7f9"], [1, "#8e9ca4"]]);
    grad("zsa-cox-ceramic", [[0, "#bbc5cc"], [0.28, "#fffef4"], [0.7, "#f1f0e8"], [1, "#a5b1bc"]]);
    grad("zsa-cox-glass", [[0, "#b9d4df", 0.5], [0.23, "#fff", 0.8], [0.5, "#d3e7ed", 0.16], [1, "#86a6b5", 0.6]]);
    grad("zsa-cox-wall", [[0, "#eaf0f2"], [1, "#d6e2e7"]], {x2: 0, y2: 1});
    grad("zsa-cox-flame", [[0, "#b1eaff", 0.2], [0.6, "#2994e7"], [1, "#1c4ca9"]], {x2: 0, y2: 1});
    grad("zsa-cox-glow", [[0, "#ffffff"], [0.45, "#fffbe8", 0.95], [1, "#fff7cc", 0]], {radial: true});
    svg("path", {d: "M0 40H1000V440H0Z", fill: "url(#zsa-cox-wall)"}, pic);
    svg("path", {d: "M0 380H1000V405H0Z", fill: "#465c63"}, pic);
    svg("path", {d: "M0 405H1000V440H0Z", fill: "#d5d9d2"}, pic);
    // Balance (from the Gravimetric Analysis Lab)
    const bal = svg("g", {}, pic);
    svg("path", {d: "M35 339h195l12 41H22Z", fill: "url(#zsa-cox-metal)", stroke: "#75868e", "stroke-width": 2}, bal);
    svg("rect", {x: 48, y: 349, width: 128, height: 25, rx: 3, fill: "#233b39"}, bal);
    const onBalance = s.where === "balance" && !busy;
    const shown = onBalance ? lastReading() : 0;
    svg("text", {x: 168, y: 368, "text-anchor": "end", class: "zsa-cox-readout", "aria-hidden": "true"}, bal, g3(shown || 0) + " g");
    svg("circle", {cx: 205, cy: 361, r: 8, fill: "#377e88"}, bal);
    svg("rect", {x: 91, y: 328, width: 83, height: 11, fill: "#8c9ba3"}, bal);
    svg("ellipse", {cx: 131, cy: 326, rx: 67, ry: 10, fill: "url(#zsa-cox-metal)", stroke: "#667981"}, bal);
    // Ring stand, porcelain (clay) triangle and Bunsen burner
    const burner = svg("g", {}, pic);
    svg("path", {d: "M541 150V375M520 375h48", stroke: "#657780", "stroke-width": 7}, burner);
    svg("path", {d: "M541 235h-8", stroke: "#657780", "stroke-width": 5}, burner);
    svg("ellipse", {cx: 499, cy: 235, rx: 49, ry: 10, fill: "none", stroke: "#667b81", "stroke-width": 5}, burner);
    svg("path", {d: "m466 228 65 1-31 25Z", fill: "none", stroke: "#c1ad92", "stroke-width": 5}, burner);
    if (s.flame) {
      const flame = svg("g", {class: "zsa-cox-flame"}, burner);
      svg("path", {d: "M484 291Q475 260 500 232Q523 266 513 291Z", fill: "url(#zsa-cox-flame)"}, flame);
      svg("path", {d: "M494 291q-3-16 7-27 10 17 7 27", fill: "#b3e6ff"}, flame);
    }
    svg("path", {d: "M478 362h45l10 13h-65Z", fill: "url(#zsa-cox-metal)", stroke: "#62727c"}, burner);
    svg("rect", {x: 492, y: 291, width: 16, height: 71, rx: 3, fill: "url(#zsa-cox-metal)", stroke: "#60747d"}, burner);
    svg("path", {d: "M508 348h24q25 0 25 24v8", fill: "none", stroke: "#af6749", "stroke-width": 7}, burner);
    // Desiccator
    const des = svg("g", {}, pic);
    svg("ellipse", {cx: 700, cy: 376, rx: 44, ry: 8, fill: "#657a81", opacity: 0.2}, des);
    svg("path", {d: "M658 315h85l-11 54q-34 15-63 0Z", fill: "url(#zsa-cox-glass)", stroke: "#7c99a4", "stroke-width": 2}, des);
    svg("path", {d: "M669 351h63", stroke: "#bac5c4", "stroke-width": 4}, des);
    svg("path", {d: "M677 362h46", stroke: "#9cbdc2", "stroke-width": 6}, des);
    // Sample tray with sandpaper, and crucible tongs
    const tray = svg("g", {}, pic);
    svg("rect", {x: 890, y: 360, width: 88, height: 16, rx: 4, fill: "#e2e8f0", stroke: "#94a3b8"}, tray);
    if (s.contents === "none") {
      if (run.metal === "sn") [[908, 357], [916, 355], [924, 357], [932, 356]].forEach(([cx, cy]) => svg("circle", {cx, cy, r: 3.6, fill: "#8b949c", stroke: "#4b5563"}, tray));
      else svg("path", {d: "M900 357h52", stroke: "#9aa5ae", "stroke-width": 3.2, "stroke-linecap": "round"}, tray);
    }
    if (run.metal === "mg") svg("rect", {x: 950, y: 346, width: 24, height: 18, rx: 2, fill: "#b45309", opacity: 0.75, transform: "rotate(-8 962 355)"}, tray);
    svg("path", {d: "M770 392l80 6M770 392l78 13", stroke: "url(#zsa-cox-metal)", "stroke-width": 6, "stroke-linecap": "round"}, pic);
    // Lid on the bench while it is off the crucible
    if (s.lid === "off") {
      const lid = svg("g", {transform: "translate(380 372)"}, pic);
      svg("ellipse", {cx: 0, cy: 0, rx: 31, ry: 6, fill: "url(#zsa-cox-ceramic)", stroke: "#8c9da5", "stroke-width": 1.5}, lid);
    }
    crucible(pic, s);
    // Labels
    const label = (x, text, anchor) => svg("text", {x, y: 428, "text-anchor": anchor || "middle", class: "zsa-cox-svglabel", "aria-hidden": "true"}, pic, text);
    label(132, t("Balance"));
    label(510, t("Bunsen burner"));
    label(700, t("Desiccator"));
    label(992, sampleName(run.metal), "end");
    // The balance display, in words for everyone (the drawing's display is hidden from screen readers).
    const meter = el("div", {class: "zsa-cox-meter"}, box);
    el("p", {class: "zsa-cox-meterlabel", id: "zsa-cox-meterlabel"}, meter, t("Balance display"));
    const display = el("p", {class: "zsa-cox-display", id: "zsa-cox-display"}, meter);
    el("span", {"data-zsa-key": "reading"}, display, g3(shown || 0));
    el("span", {class: "zsa-cox-unit"}, display, " g");
    el("p", {class: "zsa-cox-small zsa-cox-meternote"}, meter, onBalance ? t("The crucible is on the balance.") : t("The balance is empty."));
    // Balance readings
    const wrap = el("div", {class: "zsa-cox-tablewrap", tabindex: "0", role: "region", "aria-label": t("Balance readings")}, bench);
    const table = el("table", {class: "zsa-cox-table"}, wrap);
    el("caption", {}, table, t("Balance readings"));
    const hr = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, hr, t("What is on the balance"));
    el("th", {scope: "col"}, hr, t("Mass (g)"));
    const body = el("tbody", {}, table);
    const list = readings();
    if (!list.length) { const r = el("tr", {}, body); el("td", {colspan: "2"}, r, t("No readings yet.")); }
    list.forEach(r => { const row = el("tr", {}, body); el("th", {scope: "row"}, row, readingLabel(r)); el("td", {}, row, g3(readingMass(r))); });
  }

  // ---- The task card ----
  function drawTask() {
    const task = $("task");
    task.replaceChildren();
    layoutOrder();
    const n = phase();
    el("p", {class: "zsa-cox-eyebrow"}, task, t("Part {n} of 4", {n}));
    el("h2", {id: "zsa-cox-task-title", tabindex: "-1"}, task, phaseName(n));
    if (n === 4) { stepFormula(task); return; }
    if (st.done === 0) {
      el("p", {}, task, cfg.mode === 1
        ? t("Burn a weighed piece of magnesium ribbon in a crucible. The magnesium combines with oxygen from the air, so the crucible gets heavier. The gain is the oxygen.")
        : t("Heat a weighed metal in a crucible until it stops gaining mass. Each heating lets more metal combine with oxygen from the air. When two readings in a row agree, the reaction is complete."));
    }
    const a = busy || nextAction();
    const decide = run.mode === 2 && !busy && st.done >= PREP + 3 && (st.done - PREP) % 3 === 0;
    if (decide) { stepDecide(task, a); return; }
    el("p", {class: "zsa-cox-next"}, task, t("Next: {action}", {action: actionLabel(a)}));
    const note = actionNote(a);
    if (note) el("p", {class: "zsa-cox-small"}, task, note);
    const row = el("div", {class: "zsa-cox-row"}, task);
    const iconName = a.id === "weigh" ? "scale" : a.id === "cool" ? "snow" : a.id === "add" ? "plus" : "flame";
    const b = button(busy ? t("Working. Please wait.") : actionLabel(a), iconName, {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "act", "aria-disabled": busy ? "true" : null}, row, perform);
    if (busy) b.classList.add("zsa-cox-busy");
  }
  // Mode 2, after each weighing: heat again or stop at constant mass.
  function stepDecide(task, a) {
    const n = heatingsWeighed();
    el("p", {}, task, n === 1
      ? t("You have one reading after heating. Constant mass needs two readings in a row that agree within 0.002 g.")
      : t("Compare your last two readings, after heating {a} and {b}. If they agree within 0.002 g, the mass is constant.", {a: n - 1, b: n}));
    const row = el("div", {class: "zsa-cox-row"}, task);
    if (a) button(t("Heat, cool and weigh again"), "flame", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "again"}, row, perform);
    button(t("Stop: the mass is constant"), "stop", {"data-zsa-key": "stop"}, row, stopHeating);
    if (st.stop && st.stop.n === n) feedback(task, {ok: false, text: stopText()}, "zsa-cox-stopfb");
    if (a) el("p", {class: "zsa-cox-small"}, task, actionNote(a));
  }
  function feedback(parent, result, id) {
    const p = el("p", {class: "zsa-cox-feedback zsa-cox-feedback--" + (result.ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-cox-mark", "aria-hidden": "true"}, p, result.ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(result.ok ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, result.text);
    return p;
  }

  // ---- Find the formula ----
  function work() {
    const final = lastReading();
    return Object.assign(model.results(run, final), {final});
  }
  // The mole ratio choices: the right one and three common mistakes, in order of size.
  function ratioChoices(w) {
    return [["right", w.ratio], ["grams", w.massRatio], ["o2", w.o2Ratio], ["oxide", w.oxideRatio]]
      .sort((x, y) => x[1] - y[1]).map(([key, v]) => [key, v.toFixed(2)]);
  }
  function formulaChoices() {
    const s = run.symbol;
    if (run.metal === "sn") return [["right", formulaOf(s, 1, 2)], ["o2", formulaOf(s, 1, 1)], ["flipped", formulaOf(s, 2, 1)], ["grams", formulaOf(s, 4, 1)]];
    return [["right", formulaOf(s, 1, 1)], ["o2", formulaOf(s, 2, 1)], ["grams", formulaOf(s, 3, 2)], ["charge", formulaOf(s, 1, 2)]];
  }
  function smokeChoices() {
    return [["smoke", t("White smoke of magnesium oxide escaped while the lid was off, so the product weighed too little.")],
      ["unreacted", t("Some of the magnesium did not react.")],
      ["water", t("The product picked up water from the air.")],
      ["formula", t("Magnesium oxide has a different formula, so a low ratio is correct.")]];
  }
  function ratioFeedback(key, w) {
    const v = {metal: metalName(run.metal), ratio: w.ratio.toFixed(2)};
    if (key === "right") return t("Right. Oxygen ÷ {metal} in moles is {ratio}.", v);
    if (key === "grams") return t("That divides the masses in grams. Change each mass to moles first: mass ÷ molar mass.");
    if (key === "o2") return t("That uses 32.00 g/mol for oxygen. In the oxide, oxygen is single O atoms, so use 16.00 g/mol.");
    return t("That uses the whole product as the oxygen. The oxygen is only the mass gained: the product minus the metal.");
  }
  function formulaFeedback(key, w) {
    const v = {ratio: w.ratio.toFixed(2), formula: formulaOf(run.symbol, 1, run.perMetal)};
    if (key === "right") return run.metal === "sn"
      ? t("Right. About 2 oxygen atoms for each tin atom gives {formula}, tin(IV) oxide.", v)
      : t("Right. About 1 oxygen atom for each magnesium atom gives {formula}: one Mg²⁺ ion for each O²⁻ ion.", v);
    if (key === "o2") return t("That formula comes from using 32.00 g/mol for oxygen. Your mole ratio is {ratio}.", v);
    if (key === "grams") return t("That formula comes from the ratio of the masses in grams. Your mole ratio is {ratio}.", v);
    if (key === "flipped") return t("That is the ratio turned upside down. Your ratio is {ratio} oxygen atoms for each tin atom.", v);
    return t("Magnesium forms Mg²⁺ ions and oxide ions are O²⁻, so the charges balance one to one. Your mole ratio is {ratio}.", v);
  }
  function smokeFeedback(key) {
    if (key === "smoke") return t("Right. Smoke carried some magnesium oxide away, so the oxygen by difference came out too small and so did the ratio.");
    if (key === "unreacted") return t("Your last two readings agree, so the reaction was complete. Heating more would not add any mass.");
    if (key === "water") return t("Extra water would make the product heavier, so the ratio would come out high, not low.");
    return t("Magnesium oxide is MgO: Mg²⁺ and O²⁻. The method lost product; the formula did not change.");
  }
  function choiceSet(parent, o) {
    const set = el("fieldset", {class: "zsa-cox-choices"}, parent);
    el("legend", {}, set, o.legend);
    const locked = !!(o.answer.result && o.answer.result.ok);
    o.choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-cox-choice"}, set);
      const input = el("input", {type: "radio", name: "zsa-cox-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-cox-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      if (!ans.value) { ans.result = {ok: false, key: "none"}; }
      else { ans.result = {ok: ans.value === o.right, key: ans.value}; if (!ans.result.ok) ans.tries += 1; }
      drawTask(); drawTrack();
      announce(o.text(ans.result.key));
      const f = root.querySelector(ans.result.ok ? (o.after || "#zsa-cox-task-title") : '[data-zsa-key="check-' + o.id + '"]');
      if (f) f.focus();
    });
    if (o.answer.result) feedback(parent, {ok: o.answer.result.ok, text: o.text(o.answer.result.key)}, "zsa-cox-fb-" + o.id);
    return locked;
  }
  function stepFormula(task) {
    const w = work(), name = metalName(run.metal);
    if (run.mode === 2 && st.stop) feedback(task, {ok: true, text: stopText()}, "zsa-cox-stopdone");
    el("p", {}, task, t("Use your balance readings to find the formula of the oxide. Work on your worksheet, then check your answers here."));
    const steps = el("ol", {class: "zsa-cox-steps"}, task);
    el("li", {}, steps, t("Mass of {metal} = (crucible, lid and {metal}) − (crucible and lid)", {metal: name}));
    el("li", {}, steps, run.mode === 1
      ? t("Mass of oxygen = (crucible, lid and product) − (crucible, lid and {metal})", {metal: name})
      : t("Mass of oxygen = (your last reading) − (crucible, lid and {metal})", {metal: name}));
    el("li", {}, steps, t("Moles = mass ÷ molar mass. Molar masses: {symbol} {molar} g/mol, O 16.00 g/mol.", {symbol: run.symbol, molar: run.molar.toFixed(2)}));
    el("li", {}, steps, t("Divide both numbers of moles by the smaller one. That gives the ratio of oxygen to {metal}.", {metal: name}));
    const right1 = choiceSet(task, {id: "ratio", answer: st.ratio, right: "right", after: '[data-zsa-key="second:' + (run.smoke ? "smoke" : "right") + '"]',
      legend: t("What is the mole ratio of oxygen to {metal} in your data (moles of O ÷ moles of {symbol})?", {metal: name, symbol: run.symbol}),
      choices: ratioChoices(w),
      text: key => key === "none" ? t("Pick one answer.") : ratioFeedback(key, w)});
    if (!right1 && st.ratio.tries >= 2) {
      el("p", {class: "zsa-cox-work"}, task, t("Work it through: oxygen {o} g ÷ 16.00 g/mol = {molO} mol. {metal} {m} g ÷ {molar} g/mol = {molM} mol. {molO} ÷ {molM} = {ratio}.",
        {o: w.oxygenG.toFixed(3), molO: w.molO.toPrecision(3), metal: MetalName(run.metal), m: w.metalG.toFixed(3), molar: run.molar.toFixed(2), molM: w.molMetal.toPrecision(3), ratio: w.ratio.toFixed(2)}));
    }
    if (!right1) return;
    let right2;
    if (run.smoke) {
      right2 = choiceSet(task, {id: "second", answer: st.second, right: "smoke", after: '[data-zsa-key="copy"]',
        legend: t("Your ratio came out {ratio}, but magnesium oxide is MgO, a ratio of 1. What made your ratio low?", {ratio: w.ratio.toFixed(2)}),
        choices: smokeChoices(), text: key => key === "none" ? t("Pick one answer.") : smokeFeedback(key)});
    } else {
      right2 = choiceSet(task, {id: "second", answer: st.second, right: "right", after: '[data-zsa-key="copy"]',
        legend: run.mode === 1 ? t("What is the formula of magnesium oxide?") : run.metal === "sn" ? t("What is the empirical formula of the tin oxide?") : t("What is the empirical formula of the magnesium oxide?"),
        choices: formulaChoices(), text: key => key === "none" ? t("Pick one answer.") : formulaFeedback(key, w)});
    }
    if (!right2) return;
    const done = el("div", {class: "zsa-cox-done"}, task);
    if (run.smoke) {
      el("p", {}, done, t("Explain it in your own words on your worksheet: what the smoke was, and why losing it made the ratio low."));
      el("p", {class: "zsa-cox-small"}, done, t("Then run Mode 2 with magnesium again without the error, and compare the two ratios."));
    } else if (run.mode === 1) {
      el("p", {}, done, t("Magnesium is a metal in group 2 and forms Mg²⁺ ions. Oxygen forms O²⁻ ions. Your data shows them combining one to one, as the charges predict."));
    } else {
      el("p", {}, done, t("An empirical formula is the simplest whole number ratio of atoms. Constant mass told you the reaction was complete, so the ratio is trustworthy."));
    }
    kit.dataPanel(done, {prefix: "zsa-cox", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-cox-row"}, done);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => {
      startNew();
      $("bench").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
  }
  function dataRows() {
    const blank = kit.blank, w = work();
    const rows = [
      [t("Activity"), t("Crucible Oxide Lab")],
      [t("Mode"), modeName(run.mode)],
      [t("Metal"), sampleName(run.metal)]
    ];
    if (run.mode === 2 && run.metal === "mg") rows.push([t("Lid"), run.smoke ? t("Left off too long (error run)") : t("Lifted a little now and then")]);
    rows.push([t("Run number (seed)"), String(seed)]);
    readings().forEach(r => rows.push([readingLabel(r), g3(readingMass(r)) + " g"]));
    if (run.mode === 2) rows.push([t("Constant mass"), st.stopped ? t("After heating {a} and {b}", {a: st.stop.n - 1, b: st.stop.n}) : kit.BLANK]);
    rows.push([t("Molar masses"), run.symbol + " " + run.molar.toFixed(2) + " g/mol, O 16.00 g/mol"]);
    const ok = a => a.result && a.result.ok;
    rows.push([t("My mole ratio of oxygen to {metal}", {metal: metalName(run.metal)}), ok(st.ratio) ? w.ratio.toFixed(2) : blank(null)]);
    if (run.smoke) rows.push([t("Why my ratio is low"), ok(st.second) ? smokeChoices()[0][1] : blank(null)]);
    else rows.push([t("My formula"), ok(st.second) ? formulaChoices()[0][1] : blank(null)]);
    const q = "?seed=" + seed + "&mode=" + run.mode + (run.mode === 2 ? "&metal=" + run.metal : "") + (run.smoke ? "&error=lid" : "");
    rows.push([t("Open this run"), i18n.url(ACTIVITY + q)]);
    return rows;
  }

  // ---- Whole page ----
  // On a phone, the formula part puts the task above the bench.
  function layoutOrder() { root.querySelector(".zsa-cox-layout").classList.toggle("zsa-cox-layout--task-first", phase() === 4); }
  function render() { layoutOrder(); drawBar(); drawTrack(); drawBench(); drawTask(); }
  function setBackLink() { $("back").href = kit.backLink(LESSONS[cfg.mode], i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-cox-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-cox:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's mode, metal
  // and error. Progress in that mode is kept. Focus stays on the Set up the lab button. No answer is filled in.
  function labSetup(setup) {
    if (seed !== CHECK_SEED) { seed = CHECK_SEED; runs.clear(); }
    useConfig(setup);
    setBackLink();
    render();
  }
  root.addEventListener("zsa-cox:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  seed = checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned;
  useConfig({mode: params.get("mode"), metal: params.get("metal"), smoke: params.get("error") === "lid"});
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does. Near the screen edge the page scrolls.
  (function () {
    var PAIRS = [{"from": ".zsa-cox-row .zsa-btn", "to": ".zsa-cox-scene"}];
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
      drag.ghost.style.setProperty("--gx", e.clientX + "px"); drag.ghost.style.setProperty("--gy", e.clientY + "px");
      drag.zone.classList.toggle("zsa-dd-hot", inside(drag.zone, e)); edge(e.clientY);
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
