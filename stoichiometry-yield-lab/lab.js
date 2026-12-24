(function () {
  "use strict";
  // Stoichiometry Yield Lab: the page. Students weigh copper(II) chloride and a metal (aluminum foil or iron filings),
  // let them react, find the limiting reactant and the theoretical yield of copper, filter the copper, dry it to
  // constant mass for the actual yield, and calculate the percent yield.
  //   Part 1, Mix: weigh the copper(II) chloride, dissolve it, weigh the metal, add it and watch the reaction.
  //   Part 2, Limiting reactant: two choice checks (the limiting reactant and the theoretical yield).
  //   Part 3, Recover the copper: dissolve any leftover metal with hydrochloric acid, weigh a filter paper, filter and
  //   rinse, then dry and weigh until two readings in a row agree (constant mass).
  //   Part 4, Percent yield: two choice checks (the percent yield and the reason it is not 100%), Copy my data.
  // Optional error: the copper is weighed after one short drying, so the percent yield comes out over 100%.
  // The balance drawing and the dry and weigh routine come from the Crucible Oxide Lab. All text comes from data.js
  // through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Answers are chosen, never typed. Nothing
  // is stored or sent: the run lives in the URL (?seed=, ?metal=, ?error=wet) so a reload, a language switch or a
  // teacher's link opens the same masses.
  const root = document.querySelector('[data-zsa-activity="stoichiometry-yield-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-sy:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-sy:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-sy-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/chemistry/unit-6-stoichiometry/limiting-and-excess-reactants/";
  const ACTIVITY = "https://activities.zornscience.org/stoichiometry-yield-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-sy-runbar", "zsa-sy-track", "zsa-sy-bench", "zsa-sy-task", "zsa-sy-live", "zsa-sy-check"]);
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
    scale: "M4 20h16M6 20l2-9h8l2 9M12 11V6M7 6h10",
    plus: "M12 5v14M5 12h14",
    drop: "M12 3c3 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-6.5 6-11z",
    filter: "M4 5h16l-6 7v6l-4 2v-8z",
    heat: "M4 20h16M6 16c0-3 3-3 3-6M11 16c0-3 3-3 3-6M16 16c0-3 3-3 3-6",
    stop: "M6 6h12v12H6z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-sy-icon", "aria-hidden": "true", focusable: "false"}, parent);
    svg("path", {d: ICONS[name], fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"}, node);
    return node;
  }
  function button(label, iconName, attrs, parent, onClick) {
    const node = el("button", Object.assign({type: "button", class: "zsa-btn"}, attrs || {}), parent);
    if (iconName) icon(iconName, node);
    el("span", {}, node, label);
    if (onClick) node.addEventListener("click", event => { if (node.getAttribute("aria-disabled") === "true") { event.preventDefault(); return; } onClick(event); });
    return node;
  }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }
  // Formulas use Unicode subscripts (CuCl₂), so they read the same in the page, a copied table and the Lab check.
  const SUB = "₀₁₂₃₄₅₆₇₈₉";
  const pretty = text => text.replace(/([A-Za-z)])(\d)/g, (m, a, d) => a + SUB[Number(d)]);
  const g3 = mg => model.g3(mg);
  const grams = v => v.toFixed(3) + " g";
  const mol = v => v.toPrecision(3) + " mol";
  const pct = v => v.toFixed(1) + "%";
  const metalName = id => id === "fe" ? t("iron") : t("aluminum");
  const MetalName = id => id === "fe" ? t("Iron") : t("Aluminum");
  const sampleName = id => id === "fe" ? t("Iron filings") : t("Aluminum foil");
  // The two reactants by role: "cucl2" or "metal".
  const reactant = (role, caps) => role === "cucl2" ? (caps ? t("Copper(II) chloride") : t("copper(II) chloride")) : (caps ? MetalName(run.metal) : metalName(run.metal));
  const equation = id => id === "fe" ? "Fe(s) + CuCl₂(aq) → FeCl₂(aq) + Cu(s)" : "2 Al(s) + 3 CuCl₂(aq) → 2 AlCl₃(aq) + 3 Cu(s)";

  // ---- Runs ----
  // Each metal and the error of the current run number keep their own progress in memory while the page is open, so
  // switching back and forth loses nothing. A new run number clears them all.
  const runs = new Map();
  let seed, cfg, st, run, busy = null, timer = null, frame = 0, confirmNew = false;
  function normalize(c) { return {metal: c.metal === "fe" ? "fe" : "al", wet: !!c.wet}; }
  const blankAnswer = () => ({value: null, result: null, tries: 0});
  function useConfig(c) {
    stopTimer();
    cfg = normalize(c);
    const key = [seed, cfg.metal, cfg.wet ? 1 : 0].join("|");
    if (!runs.has(key)) runs.set(key, {run: model.generate(seed, cfg), done: 0, stopped: false, stop: null,
      limiting: blankAnswer(), theory: blankAnswer(), percent: blankAnswer(), reason: blankAnswer()});
    st = runs.get(key);
    run = st.run;
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    url.searchParams.set("metal", cfg.metal);
    if (cfg.wet) url.searchParams.set("error", "wet"); else url.searchParams.delete("error");
    history.replaceState(null, "", url.href);
  }
  function newSeed(value) { seed = value; runs.clear(); useConfig(cfg); }
  const ok = a => !!(a.result && a.result.ok);

  // ---- The procedure ----
  // action(i) is the (i + 1)th thing done in this trial. Part 1: weigh the copper(II) chloride, dissolve it, weigh the
  // metal, add it. Part 2 is the two checks. Part 3: dissolve any leftover metal, weigh the filter paper, filter and
  // rinse, then dry and weigh again and again (two actions per drying) until the student stops at constant mass. In the
  // error run the copper is dried once, briefly, and weighed.
  const MIX = 4;
  const PRE = () => MIX + (run.metalLeft ? 1 : 0) + 2;
  function action(i) {
    if (i === 0) return {id: "weigh", reading: "cucl2"};
    if (i === 1) return {id: "dissolve", where: "beaker", dur: 900};
    if (i === 2) return {id: "weigh", reading: "metal"};
    if (i === 3) return {id: "react", where: "beaker", dur: 3200};
    let j = i - MIX;
    if (run.metalLeft) { if (j === 0) return {id: "acid", where: "beaker", dur: 1500}; j -= 1; }
    if (j === 0) return {id: "weigh", reading: "paper"};
    if (j === 1) return {id: "filter", where: "funnel", dur: 1500};
    j -= 2;
    const k = Math.floor(j / 2) + 1, sub = j % 2;
    if (k > (run.wet ? 1 : model.MAX_DRYINGS)) return null;
    if (sub === 0) return {id: "dry", k, where: "oven", dur: 1200};
    return {id: "weigh", k, reading: "dry" + k};
  }
  const finished = () => run.wet ? st.done >= PRE() + 2 : st.stopped;
  const checked = () => ok(st.limiting) && ok(st.theory);
  const nextAction = () => finished() ? null : action(st.done);
  function readingMass(r) {
    if (r === "cucl2") return run.cucl2;
    if (r === "metal") return run.metalMass;
    if (r === "paper") return run.paper;
    return run.dryings[Number(r.slice(3)) - 1];
  }
  function readingLabel(r) {
    if (r === "cucl2") return t("Copper(II) chloride");
    if (r === "metal") return sampleName(run.metal);
    if (r === "paper") return t("Dry filter paper");
    return t("Paper and copper after drying {n}", {n: Number(r.slice(3))});
  }
  function readings() {
    const out = [];
    for (let i = 0; i < st.done; i++) { const a = action(i); if (a && a.id === "weigh") out.push(a.reading); }
    return out;
  }
  const dryingsWeighed = () => readings().filter(r => r.startsWith("dry")).length;
  const lastReading = () => { const r = readings(); return r.length ? readingMass(r[r.length - 1]) : null; };
  const phase = () => st.done < MIX ? 1 : !checked() ? 2 : !finished() ? 3 : 4;

  // ---- Doing things ----
  function stopTimer() { if (timer) { clearTimeout(timer); timer = null; } if (frame) { cancelAnimationFrame(frame); frame = 0; } busy = null; }
  // Redraw the task card without losing the student's place: focus goes back to the same control if it still exists.
  function redrawTask(fallback) {
    const active = document.activeElement, task = $("task");
    const inside = active && (task.contains(active) || active === document.body);
    const key = active && task.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawTask();
    if (!inside) return;
    const found = [key, fallback, "again"].map(k => k && task.querySelector('[data-zsa-key="' + k + '"]')).find(Boolean);
    if (found) found.focus();
  }
  function perform() {
    const a = nextAction();
    if (!a || busy) return;
    if (a.id === "weigh" || reduced) { complete(a); return; }
    busy = Object.assign({f: 0}, a);
    drawBench(); redrawTask("act");
    announce(startText(a));
    if (a.id === "react") {
      const start = performance.now();
      const step = now => {
        if (!busy) return;
        busy.f = Math.min(1, (now - start) / a.dur);
        drawBench();
        frame = busy.f < 1 ? requestAnimationFrame(step) : 0;
      };
      frame = requestAnimationFrame(step);
    }
    timer = setTimeout(() => { timer = null; complete(a); }, a.dur);
  }
  function complete(a) {
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    busy = null;
    const before = phase();
    st.done += 1;
    render();
    redrawTask(finished() ? null : "act");
    let text = doneText(a);
    if (phase() !== before) text += " " + t("Go on to {part}.", {part: phaseName(phase())});
    announce(text);
    if (phase() !== before) $("task-title").focus();
  }
  function startText(a) {
    if (a.id === "dissolve") return t("Stirring the copper(II) chloride into 50 mL of water.");
    if (a.id === "react") return t("The {metal} is in the beaker. Stir and watch.", {metal: metalName(run.metal)});
    if (a.id === "acid") return t("Adding hydrochloric acid a few drops at a time.");
    if (a.id === "filter") return t("Pouring the mixture through the filter paper.");
    return t("Drying in the drying oven.");
  }
  function doneText(a) {
    if (a.id === "weigh") return t("The balance reads {mass} g. The reading is in the Balance readings table.", {mass: g3(readingMass(a.reading))});
    if (a.id === "dissolve") return t("The copper(II) chloride has dissolved. The solution is blue-green.");
    if (a.id === "react") return t("The reaction has stopped.") + " " + seen().join(" ");
    if (a.id === "acid") return t("The leftover {metal} fizzed and dissolved. The copper did not react with the acid.", {metal: metalName(run.metal)});
    if (a.id === "filter") return t("The copper is on the filter paper, rinsed with water from the wash bottle. The liquid in the flask is clear.");
    if (run.wet) return t("Drying 1 is done, after only a short time. Weigh the paper and copper.");
    return t("Drying {n} is done. Weigh the paper and copper.", {n: a.k});
  }
  function actionLabel(a) {
    if (a.id === "weigh" && a.reading === "cucl2") return t("Weigh the copper(II) chloride in a weigh boat");
    if (a.id === "dissolve") return t("Dissolve it in 50 mL of water in a beaker");
    if (a.id === "weigh" && a.reading === "metal") return run.metal === "fe" ? t("Weigh the iron filings") : t("Weigh the aluminum foil");
    if (a.id === "react") return run.metal === "fe" ? t("Add the iron filings and stir") : t("Add the aluminum foil and stir");
    if (a.id === "acid") return t("Dissolve the leftover {metal} with hydrochloric acid", {metal: metalName(run.metal)});
    if (a.id === "weigh" && a.reading === "paper") return t("Weigh a dry filter paper");
    if (a.id === "filter") return t("Filter the copper and rinse it");
    if (a.id === "weigh") return t("Weigh the paper and copper after drying {n}", {n: a.k});
    if (run.wet) return t("Dry it in the drying oven for a short time");
    if (a.k === 1) return t("Dry it in the drying oven");
    return t("Dry it again");
  }
  function actionNote(a) {
    if (a.id === "weigh" && a.reading === "cucl2") return t("Put the empty weigh boat on the balance and tare it, so the reading is the copper(II) chloride alone.");
    if (a.id === "dissolve") return t("Copper(II) ions, Cu²⁺, make the solution blue-green.");
    if (a.id === "weigh" && a.reading === "metal") return t("Tare a clean weigh boat first, as before.");
    if (a.id === "react") return t("Watch the color of the solution and what is left in the beaker when the reaction stops. That is your evidence for the limiting reactant.");
    if (a.id === "acid") return t("The leftover {metal} would be weighed as copper. Hydrochloric acid dissolves it, and copper does not react with hydrochloric acid.", {metal: metalName(run.metal)});
    if (a.id === "weigh" && a.reading === "paper") return t("Weigh the paper before it gets wet, so you can subtract it later.");
    if (a.id === "filter") return t("Rinse the beaker into the funnel too, so no copper is left behind. Rinsing washes the dissolved salts out of the copper.");
    if (a.id === "weigh") return null;
    if (run.wet) return t("Error run: you weigh the copper after one short drying. Think about what is still in it.");
    return t("Each drying removes more water, until the copper is dry and its mass stops changing.");
  }
  function stopDrying() {
    const n = dryingsWeighed();
    st.stop = model.judgeStop(run, n);
    st.stop.n = n;
    if (st.stop.ok) st.stopped = true;
    render();
    redrawTask(st.stopped ? null : "again");
    announce(stopText() + (st.stopped ? " " + t("Go on to {part}.", {part: phaseName(4)}) : ""));
    if (st.stopped) $("task-title").focus();
  }
  function stopText() {
    const s = st.stop;
    if (!s) return "";
    if (s.key === "stop-one") return t("You have only one reading after drying. Dry and weigh again, then compare two readings in a row.");
    const values = {a: s.n - 1, b: s.n, diff: g3(s.diff), mass: g3(s.b)};
    if (s.ok) return t("Constant mass. The readings after drying {a} and {b} differ by only {diff} g, so the copper is dry. Use the last reading, {mass} g.", values);
    return t("The readings after drying {a} and {b} differ by {diff} g. Two readings in a row must agree within 0.002 g. Dry and weigh again.", values);
  }

  // What students see when the reaction stops (also in the task card and the copied data).
  function seen() {
    const out = [];
    if (run.metal === "fe") { out.push(t("A red-brown coating of copper forms on the gray iron filings.")); out.push(t("The beaker gets a little warm.")); }
    else { out.push(t("The foil fizzes a little and the beaker gets warm.")); out.push(t("A red-brown solid forms on the foil and falls to the bottom.")); }
    if (run.metalLeft) {
      out.push(run.metal === "fe" ? t("Some gray iron filings are left.") : t("Some foil is left, coated with red-brown copper."));
      out.push(run.metal === "fe" ? t("The blue-green color is gone. The solution is pale green.") : t("The blue-green color is gone. The solution is colorless."));
    } else {
      out.push(run.metal === "fe" ? t("No gray iron is left.") : t("All the foil is gone."));
      out.push(t("The solution is still blue-green, but paler than before."));
    }
    return out;
  }

  // ---- Run bar ----
  let foldOpen = false;
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-sy-barinfo"}, bar);
    el("p", {class: "zsa-sy-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-sy-barmeta zsa-sy-eq"}, info, equation(cfg.metal));
    // On a phone the metal choice, the error box and the new-run button fold under one button, so the bench comes first.
    const narrow = !!(window.matchMedia && window.matchMedia("(max-width: 639px)").matches);
    const fold = el("details", {class: "zsa-sy-fold"}, bar);
    fold.open = !narrow || foldOpen || confirmNew;
    el("summary", {}, fold, t("Change the run"));
    fold.addEventListener("toggle", () => { if (narrow) foldOpen = fold.open; });
    const opts = el("div", {class: "zsa-sy-options"}, fold);
    const metals = el("div", {class: "zsa-sy-toggle", role: "group", "aria-label": t("Metal")}, opts);
    ["al", "fe"].forEach(id => {
      const b = button(sampleName(id), null, {"aria-pressed": cfg.metal === id ? "true" : "false", "data-zsa-key": "metal:" + id}, metals, () => change({metal: id, wet: cfg.wet}, "metal:" + id));
      b.classList.add("zsa-sy-togglebtn");
    });
    const lab = el("label", {class: "zsa-sy-error"}, opts);
    const box = el("input", {type: "checkbox", "data-zsa-key": "error"}, lab);
    box.checked = cfg.wet;
    el("span", {}, lab, t("Weigh the copper after one short drying (error to explain)"));
    box.addEventListener("change", () => change({metal: cfg.metal, wet: box.checked}, "error"));
    const side = el("div", {class: "zsa-sy-barside"}, fold);
    if (confirmNew) {
      el("p", {class: "zsa-sy-confirm", id: "zsa-sy-confirm"}, side, t("A new run gives new masses and clears your readings and answers for both metals. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-sy-confirm"}, side, startNew);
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
    render();
    const f = $("runbar").querySelector('[data-zsa-key="' + focusKey + '"]');
    if (f) f.focus();
    announce(sampleName(cfg.metal) + ". " + (cfg.wet ? t("Error run: the copper will be weighed after one short drying.") : t("The copper will be dried to constant mass.")));
  }
  function startNew() {
    confirmNew = false;
    newSeed(kit.freshSeed());
    render();
    announce(t("New run. The masses are new, and both metals start over."));
    $("task-title").focus();
  }

  // ---- Progress track ----
  const phaseName = n => n === 1 ? t("Mix") : n === 2 ? t("Limiting reactant") : n === 3 ? t("Recover the copper") : t("Percent yield");
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    const now = phase();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-sy-trackstep", "aria-current": n === now ? "step" : null}, list);
      el("span", {class: "zsa-sy-tracknum", "aria-hidden": "true"}, li, String(n));
      el("span", {class: "zsa-sy-tracklabel"}, li, phaseName(n));
      const done = n < now || (n === 4 && ok(st.reason));
      if (done) { const mark = el("span", {class: "zsa-sy-trackdone", "aria-hidden": "true"}, li); icon("check", mark); el("span", {class: "zsa-sr-only"}, li, " " + t("(done)")); }
    });
  }

  // ---- The bench ----
  // Where things are after everything done so far (and the action running): the reactants, the beaker, the funnel,
  // the oven and the balance.
  function scene() {
    const s = {where: "bench", beaker: "empty", f: 0, acid: false, metalLeft: false, funnel: "empty", paper: "none", oven: false, wet: false};
    let weighing = null;
    for (let i = 0; i < st.done; i++) {
      const a = action(i);
      weighing = a.id === "weigh" ? a.reading : null;
      if (a.id === "dissolve") s.beaker = "solution";
      if (a.id === "react") { s.beaker = "reacted"; s.f = 1; s.metalLeft = run.metalLeft; }
      if (a.id === "acid") s.metalLeft = false;
      if (a.id === "weigh" && a.reading === "paper") s.paper = "dry";
      if (a.id === "filter") { s.beaker = "empty-used"; s.funnel = "copper"; s.paper = "funnel"; }
      if (a.id === "dry") { s.paper = "oven"; s.funnel = "empty"; }
      if (a.id === "weigh" && a.reading.startsWith("dry")) s.paper = "balance";
    }
    s.weighing = weighing;
    if (busy) {
      s.weighing = null;
      if (busy.id === "dissolve") s.beaker = "dissolving";
      if (busy.id === "react") { s.beaker = "reacting"; s.f = busy.f; s.metalLeft = true; }
      if (busy.id === "acid") s.acid = true;
      if (busy.id === "filter") s.beaker = "pouring";
      if (busy.id === "dry") { s.paper = "oven"; s.oven = true; s.funnel = "empty"; }
    }
    return s;
  }
  function sceneText(s) {
    const parts = [];
    if (s.weighing) parts.push(t("On the balance: {what}.", {what: readingLabel(s.weighing)}));
    if (s.beaker === "empty") parts.push(t("The beaker is empty."));
    else if (s.beaker === "solution" || s.beaker === "dissolving") parts.push(t("The beaker holds a blue-green solution of copper(II) chloride."));
    else if (s.beaker === "reacting") parts.push(t("The {metal} is reacting in the beaker. Red-brown copper is forming and the blue-green color is fading.", {metal: metalName(run.metal)}));
    else if (s.beaker === "reacted") {
      parts.push(t("Red-brown copper is at the bottom of the beaker."));
      if (s.metalLeft) parts.push(run.metal === "fe" ? t("Gray iron filings are left over.") : t("Pieces of foil are left over."));
      parts.push(!run.metalLeft ? t("The solution is still blue-green.") : run.metal === "fe" ? t("The solution is pale green.") : t("The solution is colorless."));
      if (s.acid) parts.push(t("Hydrochloric acid is fizzing on the leftover metal."));
    } else if (s.beaker === "pouring") parts.push(t("The mixture is being poured through the funnel."));
    else parts.push(t("The beaker is empty and rinsed."));
    if (s.funnel === "copper") parts.push(t("The copper is on the filter paper in the funnel."));
    if (s.paper === "oven") parts.push(s.oven ? t("The filter paper with the copper is drying in the drying oven.") : t("The filter paper with the copper is in the drying oven."));
    if (s.paper === "balance") parts.push(t("The filter paper with the copper is on the balance."));
    return parts.join(" ");
  }
  // Mix two hex colors: share w of b.
  function mix(a, b, w) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const x = p(a), y = p(b);
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * w).toString(16).padStart(2, "0")).join("");
  }
  // The scene is drawn on a dark glass stage (like the Titration lab). On a wide bench the four stations stand in one row
  // (viewBox 1000 x 400); on a narrow one (a phone) they stand two by two so the drawing is large enough to read.
  // Every station is a group drawn at its row position and moved by a transform, so the logic below is the same for both.
  let sceneTall = null;
  function benchIsNarrow() { const b = $("bench"); return !!b && b.clientWidth > 0 && b.clientWidth < 600; }
  function drawBench() {
    const bench = $("bench");
    bench.replaceChildren();
    el("h2", {class: "zsa-sy-benchtitle"}, bench, t("Lab bench"));
    const s = scene();
    const tall = sceneTall = benchIsNarrow();
    const box = el("div", {class: "zsa-sy-scenebox"}, bench);
    const pic = svg("svg", {viewBox: tall ? "0 0 520 676" : "0 40 1000 400", class: "zsa-sy-scene" + (tall ? " zsa-sy-scene--tall" : ""), role: "img", "aria-labelledby": "zsa-sy-scene-title"}, box);
    svg("title", {id: "zsa-sy-scene-title"}, pic, sceneText(s));
    const defs = svg("defs", {}, pic);
    const grad = (id, stops, attrs) => { const lg = svg("linearGradient", Object.assign({id}, attrs || {}), defs); stops.forEach(([o, c, op]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": op === undefined ? 1 : op}, lg)); };
    grad("zsa-sy-bg", [[0, "#1a2352"], [1, "#0b1130"]], {x2: 0, y2: 1});
    grad("zsa-sy-metal", [[0, "#5f6ea8"], [0.22, "#e3e9ff"], [0.55, "#a9b6e6"], [1, "#4a5788"]]);
    grad("zsa-sy-shelf", [[0, "#4a5aa8"], [0.12, "#27336e"], [1, "#101842"]], {x2: 0, y2: 1});
    grad("zsa-sy-glass", [[0, "#a9c0ff", 0.34], [0.2, "#ffffff", 0.62], [0.5, "#a9c0ff", 0.1], [1, "#8fa8f0", 0.42]]);
    grad("zsa-sy-screen", [[0, "#04140d"], [1, "#0a2a1a"]], {x2: 0, y2: 1});
    grad("zsa-sy-ovenglass", [[0, "#1b2552"], [1, "#0e1538"]], {x2: 0, y2: 1});
    grad("zsa-sy-ovenhot", [[0, "#ffe08a"], [1, "#ff8a3d"]], {x2: 0, y2: 1});
    const blur = svg("filter", {id: "zsa-sy-blur", x: "-30%", y: "-60%", width: "160%", height: "220%"}, defs);
    svg("feGaussianBlur", {stdDeviation: 9}, blur);
    const top = tall ? 0 : 40, bottomY = tall ? 676 : 440;
    svg("rect", {x: 0, y: top, width: tall ? 520 : 1000, height: bottomY - top, fill: "url(#zsa-sy-bg)"}, pic);
    svg("ellipse", {cx: tall ? 400 : 780, cy: top + 30, rx: tall ? 260 : 400, ry: 120, fill: "#7896ff", opacity: 0.18, filter: "url(#zsa-sy-blur)"}, pic);
    svg("ellipse", {cx: tall ? 80 : 150, cy: bottomY - 20, rx: tall ? 200 : 300, ry: 90, fill: "#b478ff", opacity: 0.14, filter: "url(#zsa-sy-blur)"}, pic);
    // Shelves the equipment stands on (baseline y = 376 in station coordinates)
    const shelf = base => { svg("rect", {x: 0, y: base + 4, width: tall ? 520 : 1000, height: 26, fill: "url(#zsa-sy-shelf)"}, pic); svg("rect", {x: 0, y: base + 4, width: tall ? 520 : 1000, height: 2, fill: "#8da4ff", opacity: 0.55}, pic); };
    if (tall) { shelf(270); shelf(600); } else shelf(376);
    const row = (name, dx, dy) => svg("g", {class: "zsa-sy-st-" + name, transform: tall ? `translate(${dx} ${dy})` : null}, pic);
    // Where each station stands in the tall (phone) layout: top row balance and beaker, bottom row funnel and oven.
    const bal = row("balance", -2, -106), bk = row("beaker", 38, -106), fn = row("funnel", -440, 224), ov = row("oven", -480, 224);
    const glow = (g, cx, w, color, op) => svg("ellipse", {cx, cy: 382, rx: w, ry: 12, fill: color || "#5f7dff", opacity: op || 0.5, filter: "url(#zsa-sy-blur)"}, g);
    glow(bal, 132, 110); glow(bk, 360, 80); glow(fn, 560, 70); glow(ov, 860, 120);
    // Balance (from the Crucible Oxide Lab), with whatever is being weighed on its pan.
    svg("path", {d: "M35 339h195l12 41H22Z", fill: "url(#zsa-sy-metal)", stroke: "#8da4ff", "stroke-width": 2}, bal);
    svg("rect", {x: 48, y: 349, width: 128, height: 25, rx: 3, fill: "url(#zsa-sy-screen)", stroke: "#2a7a54", "stroke-width": 1.5}, bal);
    const shown = s.weighing ? readingMass(s.weighing) : 0;
    svg("text", {x: 168, y: 368, "text-anchor": "end", class: "zsa-sy-readout", "aria-hidden": "true"}, bal, g3(shown) + " g");
    svg("circle", {cx: 205, cy: 361, r: 8, fill: "#4ade80", filter: "url(#zsa-sy-blur)", opacity: 0.55}, bal);
    svg("circle", {cx: 205, cy: 361, r: 7, fill: "#4ade80"}, bal);
    svg("rect", {x: 91, y: 328, width: 83, height: 11, fill: "#7080b8"}, bal);
    svg("ellipse", {cx: 131, cy: 326, rx: 67, ry: 10, fill: "url(#zsa-sy-metal)", stroke: "#8da4ff"}, bal);
    if (s.weighing === "cucl2" || s.weighing === "metal") {
      svg("path", {d: "M101 318h60l-6 8h-48Z", fill: "#e8eeff", stroke: "#8da4ff", "stroke-width": 1.5}, bal);
      if (s.weighing === "cucl2") svg("ellipse", {cx: 131, cy: 316, rx: 18, ry: 5, fill: "#d99a2b"}, bal);
      else if (run.metal === "fe") svg("ellipse", {cx: 131, cy: 316, rx: 16, ry: 4, fill: "#6b7280"}, bal);
      else svg("path", {d: "M116 318l8-9 9 6 8-8 7 9", fill: "#e5e7eb", stroke: "#9ca3af", "stroke-width": 1.5}, bal);
    }
    if (s.weighing === "paper" || (s.paper === "balance" && !busy)) {
      svg("ellipse", {cx: 131, cy: 318, rx: 34, ry: 6, fill: "#f4f7ff", stroke: "#a9b6e6", "stroke-width": 1.5}, bal);
      if (s.paper === "balance") svg("ellipse", {cx: 131, cy: 316, rx: 18, ry: 4, fill: "#d9772b"}, bal);
    }
    // Beaker with the solution, the metal and the copper
    const left = 300, right = 420, top2 = 240, bottom = 376, surface = 290;
    const p = model.progress(run, s.beaker === "reacted" || s.beaker === "empty-used" ? 1 : s.beaker === "reacting" ? s.f : 0);
    const filled = ["solution", "dissolving", "reacting", "reacted"].indexOf(s.beaker) >= 0;
    if (filled) {
      // Blue-green while Cu²⁺ is left; colorless (aluminum) or pale green (iron) once it is used up.
      const end = run.metal === "fe" ? "#dcefc4" : "#eef6fb";
      const color = s.beaker === "dissolving" ? "#9fd6cf" : mix(end, "#3fa79c", Math.max(0, p.cucl2));
      grad("zsa-sy-liquid", [[0, color, 0.9], [1, mix(color, "#0b1130", 0.35), 0.95]], {x2: 0, y2: 1});
      svg("ellipse", {cx: (left + right) / 2, cy: 384, rx: 90, ry: 14, fill: color, opacity: 0.5, filter: "url(#zsa-sy-blur)"}, bk);
      svg("path", {d: `M${left} ${surface}H${right}V${bottom - 6}q0 6-6 6H${left + 6}q-6 0-6-6Z`, fill: "url(#zsa-sy-liquid)"}, bk);
      svg("path", {d: `M${left} ${surface}H${right}`, stroke: "#ffffff", "stroke-width": 2, opacity: 0.8}, bk);
      svg("path", {d: `M${left + 10} ${surface + 6}v${bottom - surface - 24}`, stroke: "#ffffff", "stroke-width": 5, "stroke-linecap": "round", opacity: 0.22}, bk);
    }
    if (s.beaker === "reacting" || s.beaker === "reacted") {
      // Leftover metal (gray) and copper (red-brown) on the bottom.
      const metalShare = s.beaker === "reacted" ? (s.metalLeft ? p.metal : 0) : p.metal;
      if (metalShare > 0.01) {
        if (run.metal === "fe") for (let i = 0; i < Math.round(14 * metalShare); i++) svg("circle", {cx: left + 20 + (i * 37) % 80, cy: bottom - 8 - (i % 3) * 4, r: 2.6, fill: "#8b95a5"}, bk);
        else svg("path", {d: `M${left + 30} ${bottom - 30}l${(28 * metalShare).toFixed(1)} -10l${(30 * metalShare).toFixed(1)} 12l-10 14z`, fill: "#e5e7eb", stroke: "#9ca3af", "stroke-width": 1.5}, bk);
      }
      const cu = Math.max(0, p.copper);
      if (cu > 0.02) svg("ellipse", {cx: (left + right) / 2, cy: bottom - 5, rx: (10 + 42 * cu).toFixed(1), ry: (2 + 4 * cu).toFixed(1), fill: "#d4772b", stroke: "#8a3b12", "stroke-width": 1}, bk);
      if (s.beaker === "reacting" && run.metal === "al") [0, 1, 2, 3].forEach(i => svg("circle", {cx: left + 40 + i * 12, cy: (bottom - 30 - ((s.f * 300 + i * 23) % 60)).toFixed(1), r: 2.5, fill: "white", "fill-opacity": 0.6, stroke: "#dbe4ff"}, bk));
    }
    if (s.acid) [0, 1, 2, 3, 4].forEach(i => svg("circle", {cx: left + 36 + i * 10, cy: bottom - 24 - i * 7, r: 2.8, fill: "white", "fill-opacity": 0.6, stroke: "#dbe4ff"}, bk));
    svg("path", {d: `M${left - 8} ${top2}h8V${bottom - 8}q0 8 8 8h${right - left - 16}q8 0 8-8V${top2}h8`, fill: "url(#zsa-sy-glass)", stroke: "#cfdcff", "stroke-width": 3, "stroke-linejoin": "round"}, bk);
    svg("ellipse", {cx: (left + right) / 2, cy: top2, rx: (right - left) / 2 + 8, ry: 5, fill: "none", stroke: "#ffffff", "stroke-width": 1.5, opacity: 0.5}, bk);
    // Stirring rod
    svg("path", {d: `M${right - 18} ${top2 - 30}L${left + 40} ${bottom - 14}`, stroke: "#c7d2fe", "stroke-width": 4, "stroke-linecap": "round", opacity: filled ? 1 : 0}, bk);
    // Funnel and flask
    svg("path", {d: "M560 376q-46 0-40-34l20-58h40l20 58q6 34-40 34Z", fill: "url(#zsa-sy-glass)", stroke: "#cfdcff", "stroke-width": 3}, fn);
    if (s.beaker === "pouring" || (s.funnel === "copper" && run.metal)) svg("path", {d: "M526 352q0 22 34 22t34-22q-34 8-68 0Z", fill: run.metal === "fe" && run.metalLeft ? "#c9e5ad" : "#8ccfc6", opacity: 0.7}, fn);
    svg("path", {d: "M540 284v-30h40v30", fill: "none", stroke: "#cfdcff", "stroke-width": 3}, fn);
    svg("path", {d: "M555 230h10v40h-10z", fill: "#c7d2fe", stroke: "#cfdcff", "stroke-width": 2}, fn);
    svg("path", {d: "M512 160h96l-40 70h-16Z", fill: "url(#zsa-sy-glass)", stroke: "#cfdcff", "stroke-width": 3}, fn);
    if (s.paper === "funnel" || s.beaker === "pouring") svg("path", {d: "M520 166h80l-34 58h-12Z", fill: "#f4f7ff", stroke: "#a9b6e6", "stroke-width": 1.5}, fn);
    if (s.funnel === "copper" || s.beaker === "pouring") svg("path", {d: "M548 205h24l-8 14h-8Z", fill: "#d4772b"}, fn);
    if (s.beaker === "pouring") svg("path", {d: "M560 150v-20", stroke: run.metal === "fe" && run.metalLeft ? "#c9e5ad" : "#8ccfc6", "stroke-width": 5, "stroke-linecap": "round"}, fn);
    // Drying oven: its window glows while it is on
    if (s.oven) svg("rect", {x: 776, y: 248, width: 132, height: 110, rx: 4, fill: "#ff9a3d", opacity: 0.55, filter: "url(#zsa-sy-blur)"}, ov);
    svg("rect", {x: 760, y: 230, width: 200, height: 146, rx: 10, fill: "#2a3670", stroke: "#8da4ff", "stroke-width": 2.5}, ov);
    svg("rect", {x: 776, y: 248, width: 132, height: 110, rx: 5, fill: s.oven ? "url(#zsa-sy-ovenhot)" : "url(#zsa-sy-ovenglass)", stroke: "#cfdcff", "stroke-width": 2}, ov);
    svg("path", {d: "M790 330h104", stroke: s.oven ? "#8a3b12" : "#6b7bb8", "stroke-width": 3}, ov);
    svg("circle", {cx: 934, cy: 270, r: 9, fill: "url(#zsa-sy-metal)", stroke: "#8da4ff"}, ov);
    svg("circle", {cx: 934, cy: 300, r: 6, fill: s.oven ? "#ff4d4d" : "#6b7bb8"}, ov);
    if (s.oven) svg("circle", {cx: 934, cy: 300, r: 6, fill: "#ff4d4d", opacity: 0.6, filter: "url(#zsa-sy-blur)"}, ov);
    if (s.paper === "oven") {
      svg("ellipse", {cx: 842, cy: 326, rx: 34, ry: 6, fill: "#f4f7ff", stroke: "#a9b6e6", "stroke-width": 1.5}, ov);
      svg("ellipse", {cx: 842, cy: 324, rx: 18, ry: 4, fill: "#d4772b"}, ov);
    }
    // The next sample: drag the dish onto the glowing station to do the next step (the big button below does the same).
    const upNext = busy ? null : nextAction();
    const deciding = !run.wet && !busy && st.done >= PRE() + 2 && (st.done - PRE()) % 2 === 0;
    const target = upNext && !deciding ? (upNext.id === "weigh" ? "balance" : upNext.where) : null;
    [["balance", bal, 22, 300, 220, 88], ["beaker", bk, 285, 225, 155, 162], ["funnel", fn, 505, 150, 120, 236], ["oven", ov, 755, 225, 210, 152]].forEach(([name, g, x, y, w, h]) => {
      svg("rect", {x, y, width: w, height: h, rx: 14, class: "zsa-sy-station" + (name === target ? " zsa-sy-station-next" : ""), "data-station": name, "aria-hidden": "true"}, g);
    });
    if (target) {
      const dish = svg("g", {class: "zsa-sy-dish", "data-grab": "dish", "aria-hidden": "true", transform: tall ? "translate(0 -50)" : null}, pic);
      svg("rect", {x: 30, y: 70, width: 150, height: 58, rx: 14, class: "zsa-sy-dish-body", "data-grab": "dish"}, dish);
      svg("ellipse", {cx: 62, cy: 99, rx: 20, ry: 9, class: "zsa-sy-dish-sample", "data-grab": "dish"}, dish);
      svg("text", {x: 100, y: 105, class: "zsa-sy-dish-text", "data-grab": "dish"}, dish, t("Next"));
    }
    // Labels (inside each station, so they move with it)
    const label = (g, x, text) => svg("text", {x, y: 428, "text-anchor": "middle", class: "zsa-sy-svglabel", "aria-hidden": "true"}, g, text);
    label(bal, 132, t("Balance"));
    label(bk, 360, t("Beaker"));
    label(fn, 560, t("Funnel"));
    label(ov, 860, t("Drying oven"));
    // The balance display, in words for everyone (the drawing's display is hidden from screen readers).
    const meter = el("div", {class: "zsa-sy-meter"}, box);
    el("p", {class: "zsa-sy-meterlabel"}, meter, t("Balance display"));
    const display = el("p", {class: "zsa-sy-display"}, meter);
    el("span", {"data-zsa-key": "reading"}, display, g3(shown));
    el("span", {class: "zsa-sy-unit"}, display, " g");
    el("p", {class: "zsa-sy-small zsa-sy-meternote"}, meter, s.weighing ? t("On the balance: {what}.", {what: readingLabel(s.weighing)}) : t("The balance is empty."));
    // Balance readings
    const wrap = el("div", {class: "zsa-sy-tablewrap", tabindex: "0", role: "region", "aria-label": t("Balance readings")}, bench);
    const table = el("table", {class: "zsa-sy-table"}, wrap);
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
    el("p", {class: "zsa-sy-eyebrow"}, task, t("Part {n} of 4", {n}));
    el("h2", {id: "zsa-sy-task-title", tabindex: "-1"}, task, phaseName(n));
    if (n === 2) { stepLimiting(task); return; }
    if (n === 4) { stepYield(task); return; }
    if (st.done === 0) {
      el("p", {}, task, run.metal === "fe"
        ? t("Iron is more reactive than copper, so it takes the place of copper in copper(II) chloride. Copper metal forms. Weigh both reactants, mix them and find out which one runs out first.")
        : t("Aluminum is more reactive than copper, so it takes the place of copper in copper(II) chloride. Copper metal forms. Weigh both reactants, mix them and find out which one runs out first."));
      el("p", {class: "zsa-sy-eq"}, task, equation(run.metal));
      el("p", {class: "zsa-sy-safety"}, task, t("Safety: wear goggles. Copper(II) chloride is harmful if swallowed, and hydrochloric acid is corrosive."));
    }
    // Just after Part 2: the theoretical yield check stays in view, as the constant mass message does in Part 4.
    if (n === 3 && st.done === MIX) feedback(task, {ok: true, text: theoryFeedback("right", work())}, "zsa-sy-theorydone");
    if (n === 3 && st.done === MIX) el("p", {}, task, run.metalLeft
      ? t("Now collect the copper. Some {metal} is left over, so dissolve it first.", {metal: metalName(run.metal)})
      : t("Now collect the copper: filter it, rinse it, and dry it until its mass stops changing."));
    const a = busy || nextAction();
    const decide = !run.wet && !busy && st.done >= PRE() + 2 && (st.done - PRE()) % 2 === 0;
    if (decide) { stepDecide(task, a); return; }
    el("p", {class: "zsa-sy-next"}, task, t("Next: {action}", {action: actionLabel(a)}));
    const note = actionNote(a);
    if (note) el("p", {class: "zsa-sy-small"}, task, note);
    const row = el("div", {class: "zsa-sy-row"}, task);
    const iconName = a.id === "weigh" ? "scale" : a.id === "dry" ? "heat" : a.id === "filter" ? "filter" : a.id === "react" ? "plus" : "drop";
    const b = button(busy ? t("Working. Please wait.") : actionLabel(a), iconName, {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "act", "aria-disabled": busy ? "true" : null}, row, perform);
    if (busy) b.classList.add("zsa-sy-busy");
  }
  // After each weighing of the dried copper: dry again or stop at constant mass.
  function stepDecide(task, a) {
    const n = dryingsWeighed();
    el("p", {}, task, n === 1
      ? t("You have one reading after drying. Constant mass needs two readings in a row that agree within 0.002 g.")
      : t("Compare your last two readings, after drying {a} and {b}. If they agree within 0.002 g, the copper is dry.", {a: n - 1, b: n}));
    const row = el("div", {class: "zsa-sy-row"}, task);
    if (a) button(t("Dry and weigh again"), "heat", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "again"}, row, perform);
    button(t("Stop: the mass is constant"), "stop", {"data-zsa-key": "stop"}, row, stopDrying);
    if (st.stop && st.stop.n === n) feedback(task, {ok: false, text: stopText()}, "zsa-sy-stopfb");
  }
  function feedback(parent, result, id) {
    const p = el("p", {class: "zsa-sy-feedback zsa-sy-feedback--" + (result.ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-sy-mark", "aria-hidden": "true"}, p, result.ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(result.ok ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, result.text);
    return p;
  }
  function choiceSet(parent, o) {
    const set = el("fieldset", {class: "zsa-sy-choices"}, parent);
    el("legend", {}, set, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-sy-choice"}, set);
      const input = el("input", {type: "radio", name: "zsa-sy-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-sy-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      if (!ans.value) ans.result = {ok: false, key: "none"};
      else { ans.result = {ok: ans.value === "right", key: ans.value}; if (!ans.result.ok) ans.tries += 1; }
      const before = phase();
      render();
      announce(o.text(ans.result.key) + (phase() !== before ? " " + t("Go on to {part}.", {part: phaseName(phase())}) : ""));
      const f = phase() !== before ? $("task-title") : root.querySelector(ans.result.ok ? (o.after || "#zsa-sy-task-title") : '[data-zsa-key="check-' + o.id + '"]');
      if (f) f.focus();
    });
    if (o.answer.result) feedback(parent, {ok: o.answer.result.ok, text: o.text(o.answer.result.key)}, "zsa-sy-fb-" + o.id);
    return locked;
  }
  // The lab's own checks show their choices in an order that changes with the run number, so the right answer is not
  // always in the same place.
  function shuffle(list) { const k = seed % list.length; return list.slice(k).concat(list.slice(0, k)); }
  const sorted = list => list.slice().sort((x, y) => x[2] - y[2]).map(([key, label]) => [key, label]);

  // ---- Part 2: the limiting reactant and the theoretical yield ----
  function work() { return model.results(run, lastReading() || run.paper); }
  function limitingChoices(w) {
    const lim = w.limiting, exc = w.excess;
    const v = {Lim: reactant(lim, true), lim: reactant(lim), Exc: reactant(exc, true), exc: reactant(exc), limCu: mol(w.molCu), excCu: mol(w.excessCu), Metal: MetalName(run.metal)};
    return shuffle([
      ["right", t("{Lim}. It can make only {limCu} of copper, less than the {excCu} the {exc} can make.", v)],
      ["more", t("{Exc}. It can make {excCu} of copper, more than the {lim}.", v)],
      ["left", t("{Exc}, because some of it is left over when the reaction stops.", v)],
      ["mass", t("{Metal}, because its mass is smaller than the mass of the copper(II) chloride.", v)]
    ]);
  }
  function limitingFeedback(key, w) {
    const v = {lim: reactant(w.limiting), exc: reactant(w.excess)};
    if (key === "right") return t("Right. The {lim} runs out first, so it decides how much copper forms. The {exc} is in excess.", v);
    if (key === "more") return t("The reactant that can make more product has some left over. The limiting reactant is the one that makes less.");
    if (key === "left") return t("The reactant with some left over is the excess reactant. The limiting reactant is the one that runs out.");
    if (w.limiting === "metal") return t("The {lim} is the limiting reactant, but not because of its mass. Less mass does not mean limiting: change each mass to moles and use the mole ratio to find the copper each reactant can make.", v);
    return t("Less mass does not mean limiting. Change each mass to moles and use the mole ratio to find the copper each reactant can make.");
  }
  function theoryChoices(w) {
    // When copper(II) chloride is limiting, "same mass" would equal the molar mass mistake, so the metal's molar mass
    // mistake takes its place.
    const last = w.limiting === "metal" ? ["same", grams(w.sameMass), w.sameMass] : ["metal", grams(w.wrongMetal), w.wrongMetal];
    return sorted([["right", grams(w.theoretical), w.theoretical], ["excess", grams(w.fromExcess), w.fromExcess],
      ["molar", grams(w.wrongMolar), w.wrongMolar], last]);
  }
  function theoryFeedback(key, w) {
    if (key === "right") return t("Right. {mol} of copper × 63.55 g/mol = {g}.", {mol: mol(w.molCu), g: grams(w.theoretical)});
    if (key === "excess") return t("That is the copper the excess reactant could make. Only the limiting reactant's amount can form.");
    if (key === "molar") return t("That uses 134.45 g/mol, the molar mass of copper(II) chloride. The product is copper: 63.55 g/mol.");
    if (key === "metal") return t("That uses {molar} g/mol, the molar mass of {metal}. The product is copper: 63.55 g/mol.", {molar: run.molar.toFixed(2), metal: metalName(run.metal)});
    return t("The copper does not weigh the same as the limiting reactant. Use moles: moles of copper × 63.55 g/mol.");
  }
  function stepLimiting(task) {
    const w = work();
    el("p", {}, task, t("The reaction has stopped. Look at the beaker, then use your balance readings to find the limiting reactant."));
    const box = el("div", {class: "zsa-sy-observe"}, task);
    el("p", {class: "zsa-sy-observetitle"}, box, t("What you saw"));
    const ul = el("ul", {}, box);
    seen().forEach(s => el("li", {}, ul, s));
    el("p", {class: "zsa-sy-eq"}, task, equation(run.metal));
    const steps = el("ol", {class: "zsa-sy-steps"}, task);
    el("li", {}, steps, t("Moles of copper(II) chloride = mass ÷ 134.45 g/mol"));
    el("li", {}, steps, t("Moles of {metal} = mass ÷ {molar} g/mol", {metal: metalName(run.metal), molar: run.molar.toFixed(2)}));
    el("li", {}, steps, run.metal === "fe"
      ? t("Copper each one can make: 1 mol Cu for each 1 mol CuCl₂, and 1 mol Cu for each 1 mol Fe.")
      : t("Copper each one can make: 3 mol Cu for each 3 mol CuCl₂, and 3 mol Cu for each 2 mol Al."));
    el("li", {}, steps, t("The reactant that makes less copper is the limiting reactant. That amount of copper × 63.55 g/mol is the theoretical yield."));
    const right1 = choiceSet(task, {id: "limiting", answer: st.limiting, after: '[data-zsa-key="theory:' + theoryChoices(w)[0][0] + '"]',
      legend: t("Which reactant is the limiting reactant?"), choices: limitingChoices(w),
      text: key => key === "none" ? t("Pick one answer.") : limitingFeedback(key, w)});
    if (!right1 && st.limiting.tries >= 2) workShown(task, w, false);
    if (!right1) return;
    const right2 = choiceSet(task, {id: "theory", answer: st.theory,
      legend: t("What is the theoretical yield of copper?"), choices: theoryChoices(w),
      text: key => key === "none" ? t("Pick one answer.") : theoryFeedback(key, w)});
    if (!right2 && st.theory.tries >= 2) workShown(task, w, true);
  }
  function workShown(task, w, yieldToo) {
    const v = {cucl2: grams(w.cucl2G), molC: mol(w.molCucl2), metal: MetalName(run.metal), m: grams(w.metalG), molar: run.molar.toFixed(2),
      molM: mol(w.molMetal), cuC: mol(w.cuFromCucl2), cuM: mol(w.cuFromMetal), lim: reactant(w.limiting)};
    el("p", {class: "zsa-sy-work"}, task, t("Work it through: copper(II) chloride {cucl2} ÷ 134.45 g/mol = {molC}, which can make {cuC} of copper. {metal} {m} ÷ {molar} g/mol = {molM}, which can make {cuM} of copper. The {lim} makes less, so it is limiting.", v));
    if (yieldToo) el("p", {class: "zsa-sy-work"}, task, t("Theoretical yield: {mol} of copper × 63.55 g/mol = {g}.", {mol: mol(w.molCu), g: grams(w.theoretical)}));
  }

  // ---- Part 4: percent yield ----
  // The mistakes in order of how common they are. In the error run the flipped answer is already under 100%, so the
  // excess reactant mistake is left out. A mistake that lands within 2 points of a choice already listed is left out
  // too, so no two choices look alike.
  function percentChoices(w) {
    const all = [["right", pct(w.percent), w.percent], ["flipped", pct(w.flipped), w.flipped], ["paper", pct(w.withPaper), w.withPaper]]
      .concat(run.wet ? [] : [["excess", pct(w.overExcess), w.overExcess]], [["reactant", pct(w.overReactant), w.overReactant]]);
    const kept = [];
    all.forEach(c => { if (kept.every(k => Math.abs(k[2] - c[2]) >= 2)) kept.push(c); });
    return sorted(kept);
  }
  function percentFeedback(key, w) {
    const v = {actual: grams(w.actual), theory: grams(w.theoretical), p: pct(w.percent)};
    if (key === "right") return t("Right. {actual} ÷ {theory} × 100% = {p}.", v);
    if (key === "flipped") return t("That is the theoretical yield divided by the actual yield. Percent yield = actual ÷ theoretical × 100%.");
    if (key === "paper") return t("That leaves the filter paper in the actual yield. Subtract the dry filter paper first.");
    if (key === "reactant") return t("That divides by the mass of the limiting reactant. Divide by the theoretical yield of copper.");
    return t("That divides by the copper the excess reactant could make. The theoretical yield comes from the limiting reactant.");
  }
  function reasonChoices() {
    if (run.wet) return shuffle([
      ["right", t("The copper was still wet, so the water in it was weighed as copper.")],
      ["more", t("The reaction made more copper than the limiting reactant allows.")],
      ["lost", t("Some copper was lost on the glassware and through the filter paper.")],
      ["excess", t("The excess reactant made extra copper.")]
    ]);
    return shuffle([
      ["right", t("Some copper was lost: bits stuck to the beaker and the stirring rod, or passed through the filter paper.")],
      ["excess", t("Some of the excess reactant was left over, so less copper formed.")],
      ["wet", t("The copper was not completely dry.")],
      ["calc", t("The calculation must be wrong, because a correct one always gives 100%.")]
    ]);
  }
  function reasonFeedback(key) {
    if (run.wet) {
      if (key === "right") return t("Right. Water still in the copper added to its mass. Drying to constant mass makes sure all the water is gone.");
      if (key === "more") return t("The limiting reactant sets the most copper that can form. A result over 100% means something else was weighed too.");
      if (key === "lost") return t("Losing copper makes the percent yield lower, not higher.");
      return t("The excess reactant is left over. It cannot make more copper than the limiting reactant allows.");
    }
    if (key === "right") return t("Right. Real yields are almost always under 100%, because some product is lost while it is collected.");
    if (key === "excess") return t("The theoretical yield already comes from the limiting reactant. Leftover excess reactant does not lower the yield.");
    if (key === "wet") return t("Water left in the copper would make it weigh more, so the percent yield would be too high, not too low.");
    return t("A real lab rarely collects every bit of product. A percent yield a little under 100% is normal.");
  }
  function stepYield(task) {
    const w = work();
    if (!run.wet && st.stop) feedback(task, {ok: true, text: stopText()}, "zsa-sy-stopdone");
    el("p", {}, task, t("Use your balance readings to find the actual yield and the percent yield. Work on your worksheet, then check your answer here."));
    const steps = el("ol", {class: "zsa-sy-steps"}, task);
    el("li", {}, steps, t("Actual yield = (paper and copper, last reading) − (dry filter paper)"));
    el("li", {}, steps, t("Percent yield = actual yield ÷ theoretical yield × 100%"));
    el("p", {class: "zsa-sy-small"}, task, t("Your theoretical yield: {g}", {g: grams(w.theoretical)}));
    const right1 = choiceSet(task, {id: "percent", answer: st.percent, after: '[data-zsa-key="reason:' + reasonChoices()[0][0] + '"]',
      legend: t("What is your percent yield?"), choices: percentChoices(w),
      text: key => key === "none" ? t("Pick one answer.") : percentFeedback(key, w)});
    if (!right1 && st.percent.tries >= 2) {
      el("p", {class: "zsa-sy-work"}, task, t("Work it through: actual yield = {final} g − {paper} g = {actual}. {actual} ÷ {theory} × 100% = {p}.",
        {final: g3(w.final), paper: g3(run.paper), actual: grams(w.actual), theory: grams(w.theoretical), p: pct(w.percent)}));
    }
    if (!right1) return;
    const right2 = choiceSet(task, {id: "reason", answer: st.reason, after: '[data-zsa-key="copy"]',
      legend: run.wet ? t("Your percent yield is {p}, over 100%. What went wrong?", {p: pct(w.percent)}) : t("Your percent yield is {p}, under 100%. What is the most likely reason?", {p: pct(w.percent)}),
      choices: reasonChoices(), text: key => key === "none" ? t("Pick one answer.") : reasonFeedback(key)});
    if (!right2) return;
    const done = el("div", {class: "zsa-sy-done"}, task);
    if (run.wet) {
      el("p", {}, done, t("Explain it in your own words on your worksheet: what was still in the copper, and why it made the percent yield too high."));
      el("p", {class: "zsa-sy-small"}, done, t("Then turn off the error and dry the copper to constant mass. Compare the two percent yields."));
    } else {
      el("p", {}, done, t("The limiting reactant decided how much copper could form. Constant mass told you the copper was dry, so your actual yield is trustworthy."));
      el("p", {class: "zsa-sy-small"}, done, t("Try the other metal: in every run, one metal is the limiting reactant and the other is in excess."));
    }
    kit.dataPanel(done, {prefix: "zsa-sy", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-sy-row"}, done);
    const other = run.metal === "fe" ? "al" : "fe";
    button(other === "fe" ? t("Try it with iron filings") : t("Try it with aluminum foil"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "other"}, more, () => {
      change({metal: other, wet: false}, "metal:" + other);
      $("bench").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
    button(t("Try a new run"), "refresh", {"data-zsa-key": "another"}, more, () => {
      startNew();
      $("bench").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
  }
  function dataRows() {
    const w = work(), blank = kit.blank;
    const rows = [
      [t("Activity"), t("Stoichiometry Yield Lab")],
      [t("Metal"), sampleName(run.metal)],
      [t("Equation"), equation(run.metal)],
      [t("Drying"), run.wet ? t("One short drying (error run)") : t("To constant mass")],
      [t("Run number (seed)"), String(seed)]
    ];
    readings().forEach(r => rows.push([readingLabel(r), g3(readingMass(r)) + " g"]));
    if (!run.wet) rows.push([t("Constant mass"), st.stopped ? t("After drying {a} and {b}", {a: st.stop.n - 1, b: st.stop.n}) : kit.BLANK]);
    rows.push([t("Molar masses"), "CuCl₂ 134.45 g/mol, " + run.symbol + " " + run.molar.toFixed(2) + " g/mol, Cu 63.55 g/mol"]);
    rows.push([t("What you saw"), seen().join(" ")]);
    rows.push([t("My limiting reactant"), ok(st.limiting) ? reactant(w.limiting, true) : blank(null)]);
    rows.push([t("My theoretical yield"), ok(st.theory) ? grams(w.theoretical) : blank(null)]);
    rows.push([t("My actual yield"), ok(st.percent) ? grams(w.actual) : blank(null)]);
    rows.push([t("My percent yield"), ok(st.percent) ? pct(w.percent) : blank(null)]);
    rows.push([run.wet ? t("Why my percent yield is over 100%") : t("Why my percent yield is under 100%"), ok(st.reason) ? reasonChoices().find(c => c[0] === "right")[1] : blank(null)]);
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + seed + "&metal=" + run.metal + (run.wet ? "&error=wet" : ""))]);
    return rows;
  }

  // ---- Whole page ----
  // On a phone, the check parts put the task above the bench.
  // The picture has a wide and a narrow arrangement; redraw when the bench crosses the line (a rotated phone, a resized window).
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (sceneTall !== null && benchIsNarrow() !== sceneTall && !dragging()) { drawBench(); drawBar(); } }, 150);
  });
  function dragging() { return root.classList.contains("zsa-sy-carrying") || !!document.querySelector(".zsa-dd-ghost"); }
  function layoutOrder() { root.querySelector(".zsa-sy-layout").classList.toggle("zsa-sy-layout--task-first", phase() === 2 || phase() === 4); }
  function render() { layoutOrder(); drawBar(); drawTrack(); drawBench(); drawTask(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    stopTimer();
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-sy-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-sy:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's metal and
  // error. Progress with that metal is kept. Focus stays on the Set up the lab button. No answer is filled in.
  function labSetup(setup) {
    if (seed !== CHECK_SEED) { seed = CHECK_SEED; runs.clear(); }
    useConfig(setup);
    render();
  }
  root.addEventListener("zsa-sy:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  seed = checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned;
  useConfig({metal: params.get("metal"), wet: params.get("error") === "wet"});
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does. Near the screen edge the page scrolls.
  (function () {
    var PAIRS = [{"from": ".zsa-sy-row .zsa-btn, .zsa-sy-toggle .zsa-btn", "to": ".zsa-sy-scene"}];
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
      if (!drag) return;
      if (!drag.ghost) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        var g = document.createElement("div"); g.className = "zsa-dd-ghost"; g.textContent = drag.b.textContent.trim(); document.body.appendChild(g);
        drag.ghost = g; drag.zone.classList.add("zsa-dd-drop");
      }
      drag.ghost.style.setProperty("--gx", e.clientX + "px"); drag.ghost.style.setProperty("--gy", e.clientY + "px");
      drag.zone.classList.toggle("zsa-dd-hot", inside(drag.zone, e)); edge(e.clientY);
    }
    function up(e) {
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
          tip(zone); drag = {b: b, zone: zone, x: e.clientX, y: e.clientY, ghost: null};
          document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); window.addEventListener("blur", up);
          return;
        }
      }
    });
    PAIRS.forEach(function (p) { var z = document.querySelector(p.to); if (z) tip(z); });
  }());
  // Drag the dish (the next sample) onto the glowing station: it does the same as the big button.
  (function () {
    let grab = null;
    const stationUnder = e => { const z = document.querySelector(".zsa-sy-station-next"); if (!z) return null; const r = z.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom ? z : null; };
    function end() {
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); window.removeEventListener("blur", up);
      if (grab && grab.ghost) grab.ghost.remove();
      const g = grab; grab = null; root.classList.remove("zsa-sy-carrying"); return g;
    }
    function move(e) {
      if (!grab || e.pointerId !== grab.id) return;
      if (!grab.ghost) {
        if (Math.abs(e.clientX - grab.x) + Math.abs(e.clientY - grab.y) < 8) return;
        const g = document.createElement("div"); g.className = "zsa-dd-ghost"; g.textContent = t("Next"); document.body.appendChild(g);
        grab.ghost = g; root.classList.add("zsa-sy-carrying");
      }
      grab.ghost.style.setProperty("--gx", e.clientX + "px"); grab.ghost.style.setProperty("--gy", e.clientY + "px");
      const z = document.querySelector(".zsa-sy-station-next"); if (z) z.classList.toggle("zsa-sy-station-hot", !!stationUnder(e));
    }
    function up(e) {
      if (e.type !== "blur" && grab && e.pointerId !== grab.id) return;
      const hit = grab && grab.ghost && e.type === "pointerup" && stationUnder(e), g = end();
      if (g && g.ghost) {
        const swallow = ev => { ev.preventDefault(); ev.stopImmediatePropagation(); window.removeEventListener("click", swallow, true); };
        window.addEventListener("click", swallow, true);
        setTimeout(() => window.removeEventListener("click", swallow, true), 120);
      }
      if (hit) perform();
    }
    root.addEventListener("pointerdown", e => {
      if (grab || e.button > 0 || !e.target || !e.target.closest || !e.target.closest("[data-grab=dish]")) return;
      grab = {id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null};
      document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); window.addEventListener("blur", up);
    });
    ["touchstart", "touchmove"].forEach(type => root.addEventListener(type, e => { if (e.target && e.target.closest && e.target.closest("[data-grab=dish]") && e.cancelable) e.preventDefault(); }, {passive: false}));
  }());
  render();
}());
