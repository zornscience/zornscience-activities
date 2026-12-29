(function () {
  "use strict";
  // Crucible Oxide Lab: the page. Students heat a weighed metal in a crucible with a lid until it has combined with
  // oxygen from the air, weigh the product, find the oxygen by difference and the formula of the oxide.
  //   Mode 1 (Chemistry Unit 3, Binary Compounds): magnesium ribbon burned once; the formula of an ionic compound.
  //   Mode 2 (Chemistry Unit 6, Empirical Formulas): magnesium or tin heated, cooled and weighed until two readings in
  //   a row agree (constant mass). Optional error for magnesium: the lid is left off too long and white smoke escapes.
  // The dry, cool and weigh routine follows the Gravimetric Analysis Lab.
  // All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the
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
    if (found) { found.focus(); showStation(); }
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
    showStation();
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
    const s = {where: "burner", lid: "on", contents: "none", flame: false, glow: false, smoke: false};
    for (let i = 0; i < st.done; i++) {
      const a = action(i);
      if (a.id === "weigh") s.where = "balance"; else s.where = a.where;
      if (a.id === "add") s.contents = "metal";
      if (a.id === "burn") s.contents = "oxide";
      if (a.id === "heat") s.contents = a.k >= run.complete ? "oxide" : "partial";
    }
    if (busy) {
      s.where = busy.where; s.lid = busy.id === "add" ? "off" : busy.lid || "on"; s.flame = !!busy.flame; s.glow = !!busy.glow; s.smoke = !!busy.smoke;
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
  // One close-up at a time. All dimensions below are drawing coordinates,
  // independent of the measured masses and the procedure clock.
  const paint = name => "url(#zsa-cox-" + name + ")";
  const group = (p, transform, cls) => svg("g", {transform, class: cls}, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", ...attrs});
  const detail = {class: "zsa-cox-detail"};
  const solid = {class: "zsa-cox-solid"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction = {}, radial = false) {
      const gradient = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-cox-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [color, opacity, at] = spec.split("/");
        svg("stop", {offset: at || i / (stops.length - 1), "stop-color": "#" + color, "stop-opacity": opacity}, gradient);
      });
    }
    const down = {x2: 0, y2: 1};
    gradient("wall", "395c70 1c3448 101e32", {cx: ".38", cy: ".28", r: ".74"}, true);
    gradient("top", "324c60 20354b 15253b", down);
    gradient("shade", "020917/.95 030a18/.68 030a18/0", {}, true);
    gradient("china", "b8bcc2 f3f3eb fffdf5 e8e6df c1c3c6 969eaa 747f91 9aa8bb");
    gradient("cap", "ffffff f7f5ed d3d2ca a9adb2 8794a4", {cx: ".30", cy: ".24", r: ".75"}, true);
    gradient("lip", "c5c7c6 fffffb e8e9e8 a4a8ad e3e7e8");
    gradient("inside", "2c303e 645e5a bbb3a8", down);
    gradient("steel", "233044 8799a7 e4eff4 9eabb3 465362 1c2a39 697c8b");
    gradient("brass", "714621 ffd88b c88a42 78421c e9a659");
    gradient("rim", "a7b9c2 f9feff 798d9f 36475a 8396a7", down);
    gradient("clay", "f5e6c9 cca885 a67759 614439", down);
    gradient("pan", "8599aa f6fafa adbfc9 748696 d1dce2 91a3b1", {x2: ".85", y2: ".5"});
    gradient("housing", "f7fbff c3d1db 738699", down);
    gradient("glass", "beddeb/.64 95defc/.12 c2efff/.04 6eaad0/.18 bcf1ff/.56");
    gradient("heat", "ffc984/0 ffa360/.18 fc7837/.85 ffd889", down);
    gradient("fire", "38eaff/.04 119dff/.56 227dff/.88 1633a7/.6", down);
    gradient("cone", "baffff 57efff 1084f7 1d42cb", down);
    gradient("blue", "18caff/.6 1387ff/.18 166aff/0", {}, true);
    gradient("flare", "ffffff ffffe4/.94 ffe297/.5 febc67/.16 ffa83c/0", {}, true);
    gradient("mist", "fafcff/0 f3fcff/.55 f5fbff/.95", down);
  }
  function backdrop(pic) {
    const g = group(pic, null, "zsa-cox-detail");
    rect(g, -440, 0, 1480, 440, 0, paint("wall"));
    rect(g, -440, 316, 1480, 124, 0, paint("top"));
    line(g, "M-440 316H1040", "#829ba9", 2, {opacity: .38});
    line(g, "M-440 334H1040M-440 374H1040M-440 428H1040M190 316L-40 440M410 316L640 440", "#91b5c9", 1, {opacity: .09});
    oval(g, 308, 395, 275, 42, paint("shade"));
  }

  // The rim is the origin. The lid rotates about its left edge to admit air.
  function lid(p, transform) {
    const g = group(p, transform, "zsa-cox-lid");
    oval(g, 0, 0, 109, 22, paint("china"));
    path(g, "M-109 -5Q-108 -13 -87 -17Q-52 -35 0 -36Q49 -36 87 -17Q110 -13 109 -5C108 23 -109 23 -109 -5Z", paint("cap"));
    line(g, "M-103 -6C-95 -19 -59 -25 -33 -27M-94 1Q-53 15 34 11", "#fff", 3, {opacity: .77, ...detail});
    oval(g, 1, -30, 31, 6, paint("shade"), detail);
    path(g, "M-19 -33L-16 -51Q0 -46 16 -51L19 -33Q0 -25 -19 -33", paint("china"));
    oval(g, 0, -51, 22, 7, paint("lip"));
    oval(g, 0, -54, 21, 6, paint("cap"));
    line(g, "M-16 -55Q-11 -58 -1 -58", "white", 2, detail);
  }
  function sample(p, tin) {
    if (tin) {
      for (const [x, y] of [[-30, 0], [-16, -7], [0, -4], [16, -6], [30, 0], [-12, 5], [7, 6]]) {
        oval(p, x, y, 9, 7, paint("pan"), {stroke: "#435063", "stroke-width": 1.5});
      }
    } else {
      for (const x of [-28, -9, 10, 29]) {
        path(p, "M-14 8C-21 -23 18 -23 14 8L6 12C10 -12 -11 -12 -5 12Z", paint("steel"),
          {transform: "translate(" + x + " 0) skewX(-14)", stroke: "#667788"});
      }
      line(p, "M-36 7L-55 10M36 9L53 5", paint("pan"), 6);
    }
  }
  function vessel(p, s, transform) {
    const g = group(p, transform, "zsa-cox-crucible");
    const bowl = "M-100 0L-74 104Q-69 136 0 136Q69 136 74 104L100 0Z";
    path(g, bowl, paint("china"));
    path(g, "M-78 16Q-69 20 -55 21L-44 114Q-53 114 -58 108Z", "#fff", {opacity: .37, ...detail});
    line(g, "M-70 102Q-70 119 -35 125", "#fff", 2.5, {opacity: .7, ...detail});
    if (s.flame) path(g, bowl, paint("heat"), detail);
    line(g, "M-88 33L-75 85", "white", 3, {opacity: .57, ...detail});
    path(g, "M-101 0Q-98 22 0 24Q98 22 101 0V8C90 40 -90 39 -101 8Z", "#202434", {opacity: .24, ...detail});
    oval(g, 0, 2, 102, 24, paint("lip"));
    oval(g, 0, -2, 102, 24, paint("cap"));
    oval(g, 0, -2, 93, 18, paint("inside"));
    if (s.contents === "metal" || s.contents === "partial") sample(g, run.metal === "sn");
    if (s.contents === "oxide" || s.contents === "partial") {
      const powder = group(g, s.contents === "partial" ? "translate(18 0) scale(.67)" : null);
      path(powder, "M-67 5L-41 -5L-19 -7L-7 -12L21 -6L38 -6L66 5Q8 24 -67 5Z", paint("cap"));
    }
    if (s.glow) {
      const glow = group(g, null, "zsa-cox-glow");
      oval(glow, 29, -14, 187, 129, paint("flare"), detail);
      path(glow, "M-59 8L-34 -21L-24 -10L-7 -26L10 -23L46 -34L45 -26L77 -30L62 -13L91 -3Q37 25 -59 8Z", "#fff", solid);
      oval(glow, 22, -4, 99, 28, paint("flare"), detail);
    }
    if (s.lid !== "off") lid(g, s.lid === "ajar" ? "rotate(-13 -102 0)" : "translate(0 -4)");
    if (s.glow) {
      const flash = group(g, "translate(58 -10)", "zsa-cox-flash");
      oval(flash, 0, 0, 119, 68, paint("flare"), detail);
      path(flash, "M-68 8L-9 -3L-24 -21L-3 -6L16 -41L6 -6L88 -14L8 1L19 13L3 5L-16 32L-5 4Z", "#fff", solid);
      oval(flash, 0, 0, 27, 8, "#fff", detail);
    }
    if (s.smoke) {
      const smoke = group(g, null, "zsa-cox-smoke");
      path(smoke, "M-18 0C-6 -33 -74 -52 -34 -93Q-8 -123 -74 -146H57C102 -87 1 -89 32 -67Q70 -42 18 0Z", paint("mist"), solid);
      line(smoke, "M-14 -6C8 -43 -77 -56 -26 -98", "#fff", 6);
    }
  }

  function burner(pic, s) {
    const g = group(pic, "translate(278 0)", "zsa-cox-burner");
    // Stand, boss head and back of the iron ring.
    path(g, "M87 342L258 342L290 373V387H66V373Z", paint("rim"));
    rect(g, 67, 371, 223, 17, 4, "#192737");
    rect(g, 215, -5, 19, 363, 5, paint("steel"));
    rect(g, 131, 176, 93, 13, 4, paint("rim"));
    rect(g, 197, 158, 52, 46, 8, paint("steel"));
    rect(g, 242, 176, 35, 12, 4, paint("rim"));
    rect(g, 267, 165, 10, 34, 4, paint("steel"));
    oval(g, 0, 187, 146, 30, "none", {stroke: paint("rim"), "stroke-width": 11});
    oval(g, 216, 357, 48, 9, paint("shade"), detail);
    rect(g, 207, 344, 35, 15, 3, paint("steel"));
    oval(g, 221, 181, 12, 12, "#1b2c3f");
    oval(g, 221, 180, 10, 10, paint("pan"));
    line(g, "M217 185L225 175", "#475a6a", 3);
    // A flexible gas line, brass inlet, knurled air collar and open barrel.
    line(g, "M44 379C152 374 120 450 325 414S637 429 780 375", "#0f1725", 17);
    line(g, "M44 375C152 370 120 446 325 410S637 425 780 371", "#567285", 3, detail);
    oval(g, 0, 407, 109, 20, paint("shade"), detail);
    path(g, "M-77 394H77V404C77 425 -77 425 -77 404Z", paint("steel"));
    oval(g, 0, 394, 77, 15, paint("pan"));
    rect(g, 12, 368, 57, 21, 5, paint("brass"));
    for (let x = 48; x < 69; x += 7) rect(g, x, 367, 4, 23, 1, "#784422", detail);
    rect(g, -31, 364, 62, 34, 7, paint("brass"));
    rect(g, -22, 299, 44, 76, 3, paint("steel"));
    rect(g, -26, 342, 52, 28, 3, paint("brass"));
    rect(g, -14, 349, 23, 13, 6, "#192532", solid);
    rect(g, -24, 296, 48, 10, 2, paint("steel"));
    if (s.flame) {
      rect(g, -21, 305, 42, 36, 2, paint("blue"), detail);
      oval(g, -8, 394, 94, 17, paint("blue"), detail);
    }
    oval(g, 0, 296, 24, 5, "#122034", {stroke: "#b0c8cf", "stroke-width": 2});
    if (s.flame) {
      const flame = group(g, null, "zsa-cox-flame");
      oval(flame, 0, 258, 163, 125, paint("blue"), detail);
      path(flame, "M-21 297C-52 269 -35 254 -73 204Q-22 209 0 196Q34 223 72 209C31 252 50 273 21 297Z", paint("fire"));
      path(flame, "M-20 297C-34 260 -14 257 -43 223Q2 259 41 220C19 259 39 263 20 297Z", paint("cone"));
      path(flame, "M-15 297L0 250L15 297Q0 301 -15 297", "#142d99", solid);
      line(flame, "M-17 296L0 249L17 296", "#bcffff", 3);
    }
    vessel(g, s, "translate(0 110)");
    if (s.lid === "off") lid(g, "translate(-171 362) scale(.81)");
    // Sleeves of the clay triangle sit above the front edge of the ring.
    line(g, "M-146 187C-144 226 143 226 146 187", paint("rim"), 11);
    line(g, "M-134 173L-70 220H70L134 173", "#49434a", 5);
    for (const side of [-1, 1]) {
      const sleeve = group(g, "scale(" + side + " 1) translate(78 212) rotate(-37)");
      rect(sleeve, 0, -10, 67, 20, 6, paint("clay"));
      oval(sleeve, 3, 0, 4, 9, "#8c6346");
    }
    rect(g, -65, 207, 130, 21, 7, paint("clay"));
    line(g, "M-58 211H59", "#fff4de", 2, detail);
  }

  function balance(pic, s, reading) {
    const g = group(pic, null, "zsa-cox-balance");
    for (const x of [113, 428]) rect(g, x, 385, 59, 24, 8, "#0b1b2b");
    path(g, "M78 323L111 271Q115 262 131 262H469Q485 262 489 271L522 323V378Q522 394 505 394H95Q78 394 78 378Z", paint("housing"));
    rect(g, 78, 318, 444, 74, 14, paint("steel"));
    rect(g, 81, 320, 438, 68, 12, "#273b50");
    rect(g, 172, 325, 256, 58, 8, "#071723", {stroke: "#657f8d", "stroke-width": 2});
    svg("text", {x: 300, y: 368, "text-anchor": "middle", class: "zsa-cox-readout", "aria-hidden": "true"}, g, reading + " g");
    for (const x of [126, 474]) {
      oval(g, x, 355, 20, 20, "#102235");
      oval(g, x, 353, 17, 17, paint("rim"));
      oval(g, x, 353, 14, 14, x === 126 ? "#1c7b80" : "#344a5e");
    }
    oval(g, 300, 280, 196, 35, paint("shade"), detail);
    rect(g, 241, 248, 118, 43, 8, paint("steel"));
    path(g, "M117 248H483V263C483 309 117 309 117 263Z", paint("steel"));
    oval(g, 300, 248, 183, 35, paint("pan"), {stroke: "#f2feff", "stroke-width": 3});
    oval(g, 300, 248, 171, 31, "none", {stroke: "#7e94a6", "stroke-width": 1.5, ...detail});
    oval(g, 311, 250, 124, 22, paint("shade"), detail);
    vessel(g, s, "translate(300 96) scale(1.15)");
  }

  function desiccator(pic, s) {
    const g = group(pic, null, "zsa-cox-desiccator");
    path(g, "M97 135H503L480 271L435 319L425 383Q300 432 175 383L165 319L120 271Z", paint("glass"));
    oval(g, 300, 378, 124, 24, "#638896");
    for (let i = 0; i < 3; i++) {
      for (let j = -6; j <= 6; j++) {
        oval(g, 300 + j * 16 + (i % 2) * 6, 357 + i * 11 + (j * j % 5), 9, 8, paint("cap"), detail);
      }
    }
    oval(g, 300, 296, 156, 29, paint("steel"));
    oval(g, 300, 284, 161, 30, paint("lip"));
    for (let x = -4; x <= 4; x++) oval(g, 300 + x * 31, 300 - x * x, 9, 3, "#36556c", detail);
    oval(g, 310, 281, 127, 20, paint("shade"), detail);
    vessel(g, s, "translate(300 147) scale(.99)");
    const glass = {class: "zsa-cox-glass", stroke: "#b5e5ed", "stroke-width": 4};
    path(g, "M97 135L120 271L165 319L175 383Q300 432 425 383L435 319L480 271L503 135Z", paint("glass"), glass);
    path(g, "M96 126Q113 65 277 50V29H323V50Q487 65 504 126Z", paint("glass"), glass);
    oval(g, 300, 29, 39, 15, paint("glass"), glass);
    rect(g, 80, 118, 440, 24, 10, paint("glass"), glass);
    line(g, "M141 154L158 257M148 104Q176 78 222 76M194 329L201 365", "#f3ffff", 9, {opacity: .64, ...detail});
    line(g, "M466 159L447 257M133 154L150 257", "#fff", 3, {opacity: .77, ...detail});
  }

  function preparation(pic, s) {
    const g = group(pic, null, "zsa-cox-preparation");
    oval(g, 288, 368, 191, 29, paint("shade"), detail);
    vessel(g, s, "translate(286 174) scale(1.48)");
    if (busy) {
      sample(group(g, "translate(284 146) scale(1.5)"), run.metal === "sn");
      lid(g, "translate(476 384)");
    }
  }

  function drawBench() {
    const bench = $("bench");
    bench.replaceChildren();
    const s = scene();
    const onBalance = s.where === "balance" && !busy;
    const shown = onBalance ? lastReading() : 0;
    const box = el("div", {class: "zsa-cox-scenebox"}, bench);
    const heading = el("h2", {class: "zsa-cox-benchtitle"}, box, t("Lab bench"));
    el("span", {}, heading, s.where === "balance" ? t("Balance") : s.where === "burner" ? t("Bunsen burner")
      : s.where === "desiccator" ? t("Desiccator") : sampleName(run.metal));
    const pic = svg("svg", {viewBox: "0 0 600 440", class: "zsa-cox-scene", role: "img", "aria-labelledby": "zsa-cox-scene-title"}, box);
    svg("title", {id: "zsa-cox-scene-title"}, pic, sceneText(s));
    materials(pic);
    backdrop(pic);
    if (onBalance) balance(pic, s, g3(shown));
    else if (s.where === "burner") burner(pic, s);
    else if (s.where === "desiccator") desiccator(pic, s);
    else preparation(pic, s);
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
    const a = busy || nextAction();
    const decide = run.mode === 2 && !busy && st.done >= PREP + 3 && (st.done - PREP) % 3 === 0;
    if (decide) { stepDecide(task, a); return; }
    const row = el("div", {class: "zsa-cox-row"}, task);
    const iconName = a.id === "weigh" ? "scale" : a.id === "cool" ? "snow" : a.id === "add" ? "plus" : "flame";
    const b = button(busy ? t("Working. Please wait.") : actionLabel(a), iconName, {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "act", "aria-disabled": busy ? "true" : null}, row, perform);
    if (busy) b.classList.add("zsa-cox-busy");
    // The action comes first. While the button shows the busy message,
    // keep the full procedure wording beside it.
    const next = el("p", {class: "zsa-cox-next"}, task, t("Next: {action}", {action: actionLabel(a)}));
    if (!busy) {
      next.classList.add("zsa-sr-only");
      if (st.done) {
        const last = action(st.done - 1);
        const observation = reduced && last.glow ? startText(last) + " " : "";
        el("p", {class: "zsa-cox-result"}, task, observation + doneText(last));
      }
    }
    if (st.done === 0) {
      el("p", {}, task, cfg.mode === 1
        ? t("Burn a weighed piece of magnesium ribbon in a crucible. The magnesium combines with oxygen from the air, so the crucible gets heavier. The gain is the oxygen.")
        : t("Heat a weighed metal in a crucible until it stops gaining mass. Each heating lets more metal combine with oxygen from the air. When two readings in a row agree, the reaction is complete."));
    }
    const note = actionNote(a);
    if (note) el("p", {class: "zsa-cox-small"}, task, note);
  }
  // Mode 2, after each weighing: heat again or stop at constant mass.
  function stepDecide(task, a) {
    const n = heatingsWeighed();
    const row = el("div", {class: "zsa-cox-row"}, task);
    el("p", {}, task, n === 1
      ? t("You have one reading after heating. Constant mass needs two readings in a row that agree within 0.002 g.")
      : t("Compare your last two readings, after heating {a} and {b}. If they agree within 0.002 g, the mass is constant.", {a: n - 1, b: n}));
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
      root.querySelector(".zsa-cox-scenebox").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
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
  // Keep the station, readout and current action together on focus and
  // after the task is rebuilt. Do not interrupt students reading elsewhere.
  function showStation() {
    const active = document.activeElement;
    if (!active || !active.matches("#zsa-cox-task-title, [data-zsa-key=act], [data-zsa-key=again], [data-zsa-key=stop]")) return;
    const station = root.querySelector(".zsa-cox-scenebox").getBoundingClientRect();
    // After weighing in Mode 2 the student needs both choices. Keep the
    // focused control first if zoom leaves too little space for the row.
    const row = active.closest(".zsa-cox-row");
    const choices = row && row.getBoundingClientRect();
    const control = choices && Math.max(station.bottom, choices.bottom) - Math.min(station.top, choices.top) + 20 <= innerHeight
      ? choices : active.getBoundingClientRect();
    const top = Math.min(station.top, control.top) - 10;
    const bottom = Math.max(station.bottom, control.bottom) + 10;
    if (bottom - top <= innerHeight && (top < 0 || bottom > innerHeight)) {
      window.scrollBy({top, behavior: "instant"});
    }
  }
  $("task").addEventListener("focusin", () => {
    if (document.activeElement.matches(":focus-visible")) showStation();
  });
  function layoutOrder() { root.querySelector(".zsa-cox-layout").classList.toggle("zsa-cox-layout--formula", phase() === 4); }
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
  // is dragged the equipment glows; dropping on it does what the button does (the code is shared/zsa-dragdrop.js).
  (function () {
    var PAIRS = [{"from": ".zsa-cox-row .zsa-btn", "to": ".zsa-cox-scene"}];
    var root = document.querySelector("[data-zsa-activity]");
    if (root) root.dispatchEvent(new CustomEvent("zsa:request-dragdrop", {detail: {receive: function (dd) { dd.init(PAIRS); }}}));
  }());
  render();
}());
