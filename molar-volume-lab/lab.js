(function () {
  "use strict";
  // Molar Volume of Hydrogen Lab: the page. Students weigh a piece of magnesium ribbon, react it with hydrochloric acid
  // in a gas measuring tube turned upside down in water, and read the volume of hydrogen collected, the water
  // temperature, the barometer and the water vapor pressure. Then they find the moles of hydrogen, correct the gas to
  // STP and compare its molar volume with 22.4 L/mol. Optional error: an air bubble left in the tube.
  // The balance and the bench come from the Crucible Oxide Lab. All text comes from data.js through shared/zsa-i18n.js
  // (English is the key, Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the
  // run lives in the URL (?seed=, ?error=bubble) so a reload, a language switch or a teacher's link opens the same run.
  const root = document.querySelector('[data-zsa-activity="molar-volume-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-mv:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-mv:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-mv-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/chemistry/unit-6-stoichiometry/1-step-conversions/";
  const ACTIVITY = "https://activities.zornscience.org/molar-volume-lab/";
  const f = model.fmt;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-mv-runbar", "zsa-mv-track", "zsa-mv-bench", "zsa-mv-task", "zsa-mv-live", "zsa-mv-check"]);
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
    scale: "M4 20h16M6 20l2-9h8l2 9M12 11V6M7 6h10",
    hand: "M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 6-6 6s-5-2-6.5-4.5L3 13a1.6 1.6 0 0 1 2.6-1.8L8 14",
    drop: "M12 3c3.5 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6 6-11z",
    flip: "M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3",
    timer: "M12 8v5l3 2M9 2h6M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16z",
    eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    level: "M3 12h18M7 8l5-4 5 4M7 16l5 4 5-4",
    book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-mv-icon", "aria-hidden": "true", focusable: "false"}, parent);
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

  // ---- Runs ----
  // The normal run and the error run of the current run number each keep their own progress in memory while the page
  // is open, so switching back and forth loses nothing. A new run number clears them both.
  const runs = new Map();
  let seed, cfg, st, run, busy = null, timer = null, progress = 1, confirmNew = false;
  const blankAnswer = () => ({value: null, result: null, tries: 0});
  function useConfig(c) {
    stopTimer();
    cfg = {bubble: !!(c && c.bubble)};
    const key = seed + "|" + (cfg.bubble ? 1 : 0);
    if (!runs.has(key)) runs.set(key, {run: model.generate(seed, cfg), done: 0,
      answers: {moles: blankAnswer(), pressure: blankAnswer(), stp: blankAnswer(), molar: blankAnswer(), why: blankAnswer()}});
    st = runs.get(key);
    run = st.run;
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    if (cfg.bubble) url.searchParams.set("error", "bubble"); else url.searchParams.delete("error");
    history.replaceState(null, "", url.href);
  }
  function newSeed(value) { seed = value; runs.clear(); useConfig(cfg); }

  // ---- The procedure ----
  // Twelve actions in order. Five readings go into the Data table: the mass of magnesium, the volume of gas, the water
  // temperature, the barometer and the water vapor pressure.
  const ACTIONS = [
    {id: "sand", dur: 700, icon: "hand"},
    {id: "weigh", reading: "mass", icon: "scale"},
    {id: "cage", dur: 700, icon: "hand"},
    {id: "fill", dur: 1000, icon: "drop"},
    {id: "invert", dur: 1000, icon: "flip"},
    {id: "react", dur: 3600, icon: "eye"},
    {id: "wait", dur: 1200, icon: "timer"},
    {id: "level", dur: 1000, icon: "level"},
    {id: "volume", reading: "volume", icon: "eye"},
    {id: "temp", reading: "temp", icon: "eye"},
    {id: "bar", reading: "bar", icon: "eye"},
    {id: "vapor", reading: "vapor", icon: "book"}
  ];
  const ALL = ACTIONS.length;
  const finished = () => st.done >= ALL;
  const nextAction = () => finished() ? null : ACTIONS[st.done];
  const isDone = id => ACTIONS.findIndex(a => a.id === id) < st.done;
  const phase = () => st.done < 4 ? 1 : st.done < 9 ? 2 : st.done < ALL ? 3 : 4;
  const phaseName = n => n === 1 ? t("Prepare") : n === 2 ? t("Collect the hydrogen") : n === 3 ? t("Read the conditions") : t("Find the molar volume");

  // Readings taken so far, in order: [key, label, value with its unit].
  function readingValue(key) {
    if (key === "mass") return f.grams(run.mass) + " g";
    if (key === "volume") return f.mL(run.volume) + " mL";
    if (key === "temp") return run.temp + " °C";
    if (key === "bar") return run.bar + " mmHg";
    return f.mmHg(run.vapor) + " mmHg";
  }
  function readingLabel(key) {
    if (key === "mass") return t("Mass of magnesium");
    if (key === "volume") return t("Volume of gas collected");
    if (key === "temp") return t("Water temperature");
    if (key === "bar") return t("Barometric pressure");
    return t("Water vapor pressure");
  }
  function readings() { return ACTIONS.slice(0, st.done).filter(a => a.reading).map(a => a.reading); }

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
    if (found) found.focus();
  }
  function perform() {
    const a = nextAction();
    if (!a || busy) return;
    if (a.reading || reduced) { complete(a); return; }
    busy = a;
    progress = 0;
    drawBench(); redrawTask("act");
    announce(startText(a));
    // The reaction fills the tube a little at a time; the other actions just take a moment.
    const steps = a.id === "react" ? 12 : 1, each = a.dur / steps;
    let step = 0;
    const tick = () => {
      step += 1;
      progress = step / steps;
      if (step >= steps) { timer = null; complete(a); return; }
      drawBench();
      timer = setTimeout(tick, each);
    };
    timer = setTimeout(tick, each);
  }
  function complete(a) {
    busy = null;
    progress = 1;
    st.done += 1;
    drawBench(); drawTrack(); redrawTask(finished() ? null : "act");
    if (finished()) { announce(doneText(a) + " " + t("Go on to Find the molar volume.")); $("task-title").focus(); }
    else announce(doneText(a));
  }
  function startText(a) {
    if (a.id === "sand") return t("Sanding the magnesium ribbon.");
    if (a.id === "cage") return t("Wrapping the ribbon in the copper wire cage.");
    if (a.id === "fill") return t("Filling the gas measuring tube.");
    if (a.id === "invert") return t("Turning the tube upside down into the water.");
    if (a.id === "react") return t("The acid sinks down to the magnesium. The magnesium fizzes, and bubbles of hydrogen rise to the top of the tube.");
    if (a.id === "wait") return t("Waiting for the gas to reach the temperature of the water.");
    return t("Moving the tube.");
  }
  function doneText(a) {
    if (a.reading) return t("{what}: {value}. The reading is in the Data table.", {what: readingLabel(a.reading), value: readingValue(a.reading)});
    if (a.id === "sand") return t("The ribbon is clean and shiny.");
    if (a.id === "cage") return t("The ribbon is in the copper wire cage, hooked to the stopper.");
    if (a.id === "fill") return run.bubble ? t("The tube holds the acid with water on top. The water stops a little short of the top, so an air bubble is left.") : t("The tube holds the acid with water on top, filled to the very top.");
    if (a.id === "invert") return t("The tube is upside down in the beaker of water, clamped to the ring stand.");
    if (a.id === "react") return t("The magnesium is gone. Hydrogen gas fills the top of the tube.");
    if (a.id === "wait") return t("The gas is at the temperature of the water, and the bubbles stuck to the glass have risen.");
    return t("The water inside the tube is at the same level as the water outside. The gas is now at the pressure of the room.");
  }
  function actionLabel(a) {
    if (a.id === "sand") return t("Sand a short piece of magnesium ribbon");
    if (a.id === "weigh") return t("Weigh the magnesium ribbon");
    if (a.id === "cage") return t("Wrap the ribbon in the copper wire cage and hook it to the stopper");
    if (a.id === "fill") return run.bubble ? t("Add 10 mL of acid, then fill the tube with water, stopping short of the top") : t("Add 10 mL of acid, then fill the tube to the very top with water");
    if (a.id === "invert") return t("Put in the stopper, turn the tube upside down in the water and clamp it");
    if (a.id === "react") return t("Watch the magnesium react");
    if (a.id === "wait") return t("Wait 5 minutes, then tap the tube");
    if (a.id === "level") return t("Line up the water levels inside and outside the tube");
    if (a.id === "volume") return t("Read the volume of gas");
    if (a.id === "temp") return t("Read the temperature of the water");
    if (a.id === "bar") return t("Read the barometer");
    return t("Look up the water vapor pressure");
  }
  function actionNote(a) {
    if (a.id === "sand") return t("Sanding removes the dull coating of oxide, so all of the mass you weigh is magnesium.");
    if (a.id === "weigh") return t("The balance reads to 0.0001 g. A short piece weighs only a few hundredths of a gram, so it makes less than 50 mL of gas.");
    if (a.id === "cage") return t("Copper does not react with the acid. The cage holds the magnesium near the stopper so it cannot float up.");
    if (a.id === "fill") return run.bubble
      ? t("Error run: you stop pouring a little early. Watch what stays at the top of the tube when you turn it over.")
      : t("The tube holds 6 M hydrochloric acid, which is corrosive. Wear goggles. Pour the water in slowly so most of the acid stays at the bottom.");
    if (a.id === "invert") return t("The stopper has a hole, so water can flow out as gas collects. The acid is heavier than water, so it sinks toward the magnesium.");
    if (a.id === "react") return t("Mg + 2 HCl → MgCl₂ + H₂. One mole of magnesium makes one mole of hydrogen gas.");
    if (a.id === "wait") return t("The reaction warms the gas a little. Tapping frees bubbles stuck to the glass.");
    if (a.id === "level") return t("When the levels match, the gas pushes down exactly as hard as the air pushes on the water outside, so its pressure is the pressure of the room.");
    if (a.id === "volume") return t("The tube is marked every 0.1 mL, with 0 at the closed end. Read at the bottom of the curved water surface (the meniscus).");
    if (a.id === "temp") return t("The gas has been sitting over the water, so it is at the temperature of the water.");
    if (a.id === "bar") return t("The barometer gives the pressure of the air in the room. The gas in the tube is at this pressure.");
    return t("The gas in the tube is hydrogen mixed with water vapor. Each gas adds its own pressure, so you need the part that is water vapor.");
  }

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-mv-barinfo"}, bar);
    el("p", {class: "zsa-mv-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-mv-barmeta"}, info, t("Magnesium ribbon and hydrochloric acid. Hydrogen collected over water."));
    const lab = el("label", {class: "zsa-mv-error"}, bar);
    const box = el("input", {type: "checkbox", "data-zsa-key": "error"}, lab);
    box.checked = cfg.bubble;
    el("span", {}, lab, t("Leave an air bubble in the tube (error to explain)"));
    box.addEventListener("change", () => change({bubble: box.checked}, "error"));
    const side = el("div", {class: "zsa-mv-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-mv-confirm", id: "zsa-mv-confirm"}, side, t("A new run gives new numbers and clears your readings and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-mv-confirm"}, side, startNew);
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
    const target = $("runbar").querySelector('[data-zsa-key="' + focusKey + '"]');
    if (target) target.focus();
    announce(cfg.bubble ? t("Error run: an air bubble will be left in the tube.") : t("Normal run: the tube will be filled to the very top."));
  }
  function startNew() {
    confirmNew = false;
    newSeed(kit.freshSeed());
    render();
    announce(t("New run. The numbers are new, and the lab starts over."));
    $("task-title").focus();
  }

  // ---- Progress track ----
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    const now = phase();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-mv-trackstep", "aria-current": n === now ? "step" : null}, list);
      el("span", {class: "zsa-mv-tracknum", "aria-hidden": "true"}, li, String(n));
      el("span", {}, li, phaseName(n));
      const done = n < now || (n === 4 && allChecked());
      if (done) { const mark = el("span", {class: "zsa-mv-trackdone", "aria-hidden": "true"}, li); icon("check", mark); el("span", {class: "zsa-sr-only"}, li, " " + t("(done)")); }
    });
  }

  // ---- The bench ----
  // The tube is drawn at 3.4 px per mL. Its 0 mL mark is 8 px below the inside of its closed end. Once the levels are
  // lined up, the bottom of the gas is at the water surface in the beaker.
  const PX = 3.4, WATER = 262, RAISE = 30, TUBE_X = 452;
  function scene() {
    const s = {ribbon: "tray", tube: "rack", filled: false, gas: 0, air: 0, level: false, react: false, left: 1, cage: false};
    if (st.done > 0 || (busy && busy.id === "sand")) s.ribbon = "sanded";
    if (st.done >= 2) s.ribbon = "balance";
    if (busy && busy.id === "weigh") s.ribbon = "balance";
    if (st.done >= 3) { s.ribbon = "cage"; s.cage = true; }
    if (st.done >= 4 || (busy && busy.id === "fill")) s.filled = true;
    if (st.done >= 5) { s.tube = "inverted"; s.ribbon = "tube"; s.air = run.air / 10; }
    if (st.done >= 6) { s.gas = run.gas / 10; s.left = 0; }
    if (busy && busy.id === "react") { s.react = true; s.gas = run.gas / 10 * progress; s.left = 1 - progress; }
    if (st.done >= 8) s.level = true;
    if (busy && busy.id === "level") s.level = progress >= 1;
    return s;
  }
  function sceneText(s) {
    const parts = [];
    if (s.tube === "rack") {
      parts.push(s.filled ? (run.bubble ? t("The gas measuring tube stands upright, full of acid and water except for a small space at the top.") : t("The gas measuring tube stands upright, filled to the top with acid and water."))
        : t("The empty gas measuring tube stands upright next to the beaker of water."));
    } else {
      parts.push(t("The gas measuring tube is upside down in a beaker of water, clamped to a ring stand."));
      const total = s.gas + s.air;
      if (total <= 0) parts.push(t("The tube is full of liquid."));
      else parts.push(t("About {v} mL of gas is at the top of the tube.", {v: Math.round(total)}));
      if (s.air > 0) parts.push(t("An air bubble was at the top before the reaction started."));
      if (s.react) parts.push(t("The magnesium in the copper cage is fizzing, and bubbles rise to the top."));
      parts.push(s.level ? t("The water inside the tube is at the same level as the water outside.") : t("The water inside the tube is higher than the water outside."));
    }
    if (s.ribbon === "tray" || s.ribbon === "sanded") parts.push(t("A piece of magnesium ribbon is on the tray."));
    if (s.ribbon === "balance") parts.push(t("The magnesium ribbon is on the balance."));
    if (s.ribbon === "cage") parts.push(t("The ribbon is in a copper wire cage hooked to the stopper, on the bench."));
    if (s.ribbon === "tube" && s.left > 0 && !s.react) parts.push(t("The magnesium in its copper cage is at the bottom of the tube."));
    parts.push(t("A thermometer is in the water. The barometer is on the wall."));
    return parts.join(" ");
  }
  function ribbon(parent, x, y, length, angle) {
    svg("path", {d: `M${x} ${y}h${length}`, stroke: "#b8c2ca", "stroke-width": 3.2, "stroke-linecap": "round", transform: angle ? `rotate(${angle} ${x} ${y})` : null}, parent);
  }
  // The copper cage (a short coil) with the ribbon inside, centered at x, y.
  function cage(parent, x, y, left, vertical) {
    const g = svg("g", {transform: `translate(${x} ${y})${vertical ? "" : " rotate(90)"}`}, parent);
    if (left > 0) svg("path", {d: `M0 ${-11 * left}V${11 * left}`, stroke: "#c3ccd3", "stroke-width": 3.4, "stroke-linecap": "round"}, g);
    svg("path", {d: "M-6 -12q12 3 0 6t0 6t0 6t0 6", fill: "none", stroke: "#b45309", "stroke-width": 1.8}, g);
    svg("path", {d: "M0 12v8", stroke: "#b45309", "stroke-width": 1.6}, g);
    return g;
  }
  function stopper(parent, x, y) {
    svg("path", {d: `M${x - 11} ${y}h22l-2 14h-18Z`, fill: "#3f3f46", stroke: "#18181b", "stroke-width": 1}, parent);
    svg("path", {d: `M${x} ${y}v14`, stroke: "#a1a1aa", "stroke-width": 2}, parent);
  }
  // A magnified window on the tube around the bottom of the gas, so the volume can be read to 0.1 mL. The water
  // surface curves (the meniscus), and the reading is taken at the bottom of the curve.
  const ZOOM = 36, CLOSE = {x: 590, y: 168, w: 150, h: 186};
  function closeUp(pic, defs, tubeX, boundary, mL) {
    const c = CLOSE, cx = c.x + c.w / 2 + 14, mid = c.y + c.h / 2;
    const clip = svg("clipPath", {id: "zsa-mv-closeclip"}, defs);
    svg("rect", {x: c.x, y: c.y, width: c.w, height: c.h, rx: 8}, clip);
    const g = svg("g", {"aria-hidden": "true"}, pic);
    svg("path", {d: `M${tubeX + 11} ${boundary}L${c.x} ${mid}`, stroke: "#64748b", "stroke-width": 1.2, "stroke-dasharray": "4 3"}, g);
    svg("rect", {x: c.x, y: c.y, width: c.w, height: c.h, rx: 8, fill: "#f8fafc", stroke: "#64748b", "stroke-width": 2}, g);
    const inner = svg("g", {"clip-path": "url(#zsa-mv-closeclip)"}, g);
    const y = v => mid + (v - mL) * ZOOM;
    const half = 26;
    // Gas above, water below, with the meniscus dipping in the middle
    svg("rect", {x: cx - half, y: c.y, width: half * 2, height: c.h, fill: "#ffffff"}, inner);
    svg("path", {d: `M${cx - half} ${mid - 7}Q${cx} ${mid + 7} ${cx + half} ${mid - 7}V${c.y + c.h}H${cx - half}Z`, fill: "#cfe9f5"}, inner);
    svg("path", {d: `M${cx - half} ${mid - 7}Q${cx} ${mid + 7} ${cx + half} ${mid - 7}`, fill: "none", stroke: "#3b82a6", "stroke-width": 2}, inner);
    // Marks every 0.1 mL, longer every 0.5 mL, numbered every 1 mL
    const lo = Math.max(0, Math.floor((mL - c.h / 2 / ZOOM) * 10)), hi = Math.min(model.TUBE * 10, Math.ceil((mL + c.h / 2 / ZOOM) * 10));
    for (let tenth = lo; tenth <= hi; tenth++) {
      const yy = y(tenth / 10), whole = tenth % 10 === 0, halfMark = tenth % 5 === 0;
      svg("path", {d: `M${cx - half} ${yy}h${whole ? 24 : halfMark ? 16 : 9}`, stroke: "#1e293b", "stroke-width": whole ? 1.6 : 1}, inner);
      if (whole) svg("text", {x: cx - half - 6, y: yy + 5, "text-anchor": "end", class: "zsa-mv-closenum"}, inner, String(tenth / 10));
    }
    svg("path", {d: `M${cx - half} ${c.y}V${c.y + c.h}M${cx + half} ${c.y}V${c.y + c.h}`, stroke: "#64748b", "stroke-width": 2.5}, inner);
    svg("text", {x: c.x + c.w / 2, y: c.y - 8, "text-anchor": "middle", class: "zsa-mv-tiny"}, g, t("Close-up of the tube"));
  }
  function drawBench() {
    const bench = $("bench");
    bench.replaceChildren();
    el("h2", {class: "zsa-mv-benchtitle"}, bench, t("Lab bench"));
    const s = scene();
    const box = el("div", {class: "zsa-mv-scenebox"}, bench);
    const pic = svg("svg", {viewBox: "0 40 1000 400", class: "zsa-mv-scene", role: "img", "aria-labelledby": "zsa-mv-scene-title"}, box);
    svg("title", {id: "zsa-mv-scene-title"}, pic, sceneText(s));
    const defs = svg("defs", {}, pic);
    const grad = (id, stops, attrs) => { const lg = svg("linearGradient", Object.assign({id}, attrs || {}), defs); stops.forEach(([o, c, op]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": op === undefined ? 1 : op}, lg)); };
    grad("zsa-mv-metal", [[0, "#77848b"], [0.2, "#dce3e7"], [0.55, "#f5f7f9"], [1, "#8e9ca4"]]);
    grad("zsa-mv-glass", [[0, "#b9d4df", 0.55], [0.23, "#fff", 0.85], [0.5, "#d3e7ed", 0.2], [1, "#86a6b5", 0.6]]);
    grad("zsa-mv-wall", [[0, "#eaf0f2"], [1, "#d6e2e7"]], {x2: 0, y2: 1});
    svg("path", {d: "M0 40H1000V440H0Z", fill: "url(#zsa-mv-wall)"}, pic);
    svg("path", {d: "M0 380H1000V405H0Z", fill: "#465c63"}, pic);
    svg("path", {d: "M0 405H1000V440H0Z", fill: "#d5d9d2"}, pic);

    // Analytical balance (from the Crucible Oxide Lab), reading to 0.0001 g.
    const bal = svg("g", {}, pic);
    svg("path", {d: "M35 339h195l12 41H22Z", fill: "url(#zsa-mv-metal)", stroke: "#75868e", "stroke-width": 2}, bal);
    svg("rect", {x: 48, y: 349, width: 128, height: 25, rx: 3, fill: "#233b39"}, bal);
    const onBalance = s.ribbon === "balance" && st.done >= 2 && st.done < 3;
    svg("text", {x: 168, y: 368, "text-anchor": "end", class: "zsa-mv-readout", "aria-hidden": "true"}, bal, (onBalance ? f.grams(run.mass) : "0.0000") + " g");
    svg("circle", {cx: 205, cy: 361, r: 8, fill: "#377e88"}, bal);
    svg("rect", {x: 91, y: 328, width: 83, height: 11, fill: "#8c9ba3"}, bal);
    svg("ellipse", {cx: 131, cy: 326, rx: 67, ry: 10, fill: "url(#zsa-mv-metal)", stroke: "#667981"}, bal);
    if (s.ribbon === "balance") ribbon(bal, 106, 318, 50);

    // Ring stand and buret clamp
    const stand = svg("g", {}, pic);
    svg("rect", {x: 300, y: 370, width: 96, height: 10, rx: 2, fill: "#5b6b73"}, stand);
    svg("path", {d: "M322 70V372", stroke: "#657780", "stroke-width": 7}, stand);

    // Beaker of water with a thermometer
    const beaker = svg("g", {}, pic);
    svg("path", {d: `M398 ${WATER}H510V372q-56 10-112 0Z`, fill: "#bfe3f2", opacity: 0.85}, beaker);
    svg("path", {d: `M398 ${WATER}H510`, stroke: "#3b82a6", "stroke-width": 2}, beaker);
    svg("path", {d: "M394 216h120M398 216V372q56 10 112 0V216", fill: "none", stroke: "#7c99a4", "stroke-width": 2.5}, beaker);
    svg("path", {d: "M398 216V372q56 10 112 0V216", fill: "url(#zsa-mv-glass)", opacity: 0.35}, beaker);
    const thermo = svg("g", {}, pic);
    svg("rect", {x: 489, y: 176, width: 9, height: 178, rx: 4.5, fill: "#f8fafc", stroke: "#64748b", "stroke-width": 1.5}, thermo);
    svg("circle", {cx: 493.5, cy: 356, r: 7, fill: "#dc2626", stroke: "#64748b", "stroke-width": 1.5}, thermo);
    const top = 300 - (run.temp - 15) * 6;
    svg("rect", {x: 491.5, y: top, width: 4, height: 356 - top, fill: "#dc2626"}, thermo);

    // Gas measuring tube
    const tube = svg("g", {}, pic);
    const gasTotal = s.gas + s.air;
    if (s.tube === "inverted") {
      const finalGas = (run.gas + run.air) / 10;
      const levelTop = WATER - 8 - finalGas * PX;
      const y0 = levelTop - (s.level ? 0 : RAISE);
      const length = 8 + model.TUBE * PX + 22;
      const x = TUBE_X;
      // Clamp arm
      svg("path", {d: `M322 ${y0 + 34}H${x - 12}`, stroke: "#657780", "stroke-width": 5}, tube);
      svg("rect", {x: x - 16, y: y0 + 26, width: 32, height: 16, rx: 3, fill: "#94a3b8", stroke: "#475569"}, tube);
      // Liquid below the gas, then the gas at the top
      const boundary = y0 + 8 + gasTotal * PX;
      svg("rect", {x: x - 9, y: y0 + 2, width: 18, height: length - 4, rx: 8, fill: "#cfe9f5"}, tube);
      if (gasTotal > 0) {
        svg("rect", {x: x - 9, y: y0 + 2, width: 18, height: boundary - y0 - 2, rx: 8, fill: "#ffffff"}, tube);
        svg("path", {d: `M${x - 9} ${boundary}q9 4 18 0`, fill: "none", stroke: "#3b82a6", "stroke-width": 1.6}, tube);
      }
      if (s.air > 0) svg("text", {x: x + 15, y: y0 + 12 + s.air * PX / 2, class: "zsa-mv-tiny", "aria-hidden": "true"}, tube, t("air"));
      // Marks every 5 mL, numbers every 10 mL
      for (let v = 0; v <= model.TUBE; v += 5) {
        const y = y0 + 8 + v * PX;
        svg("path", {d: `M${x - 9} ${y}h${v % 10 === 0 ? 9 : 5}`, stroke: "#334155", "stroke-width": 1}, tube);
        if (v % 10 === 0) svg("text", {x: x - 13, y: y + 4, "text-anchor": "end", class: "zsa-mv-tiny", "aria-hidden": "true"}, tube, String(v));
      }
      svg("path", {d: `M${x - 10} ${y0 + length}V${y0 + 10}q0-10 10-10t10 10V${y0 + length}`, fill: "url(#zsa-mv-glass)", stroke: "#64748b", "stroke-width": 2}, tube);
      // Copper cage and the magnesium near the stopper, bubbles while it reacts
      if (s.left > 0 || s.react) cage(tube, x, y0 + length - 38, s.left, true);
      else svg("path", {d: `M${x - 6} ${y0 + length - 50}q12 3 0 6t0 6t0 6t0 6`, fill: "none", stroke: "#b45309", "stroke-width": 1.8}, tube);
      if (s.react) {
        const fizz = svg("g", {class: "zsa-mv-fizz"}, tube);
        for (let i = 0; i < 9; i++) svg("circle", {cx: x + ((i % 3) - 1) * 4, cy: boundary + 12 + ((i * 37) % Math.max(20, y0 + length - 60 - boundary)), r: 1.8 + (i % 2), fill: "white", stroke: "#3b82a6", "stroke-width": 0.8}, fizz);
      }
      stopper(tube, x, y0 + length - 2);
      if (gasTotal > 0) closeUp(pic, defs, x, boundary, gasTotal);
    } else {
      // Upright on the bench in a tube stand, closed end down
      const x = 640, bottom = 372, length = 8 + model.TUBE * PX + 22, y0 = bottom - length;
      svg("rect", {x: x - 22, y: bottom - 26, width: 44, height: 34, rx: 4, fill: "#a16207", opacity: 0.85}, tube);
      if (s.filled) {
        const acid = 10 * PX, space = run.bubble ? run.air / 10 * PX : 0;
        svg("rect", {x: x - 9, y: y0 + 12 + space, width: 18, height: length - 14 - space, rx: 8, fill: "#cfe9f5"}, tube);
        svg("rect", {x: x - 9, y: bottom - 6 - acid, width: 18, height: acid, rx: 8, fill: "#fde68a"}, tube);
      }
      svg("path", {d: `M${x - 10} ${y0 + 10}V${bottom - 10}q0 10 10 10t10-10V${y0 + 10}`, fill: "url(#zsa-mv-glass)", stroke: "#64748b", "stroke-width": 2}, tube);
      if (s.cage) { stopper(tube, 720, 358); cage(tube, 731, 352, 1, false); }
    }

    // Supplies tray: magnesium ribbon, sandpaper, copper wire and the acid bottle
    const tray = svg("g", {}, pic);
    svg("rect", {x: 780, y: 362, width: 120, height: 14, rx: 4, fill: "#e2e8f0", stroke: "#94a3b8"}, tray);
    svg("rect", {x: 856, y: 348, width: 28, height: 18, rx: 2, fill: "#b45309", opacity: 0.75, transform: "rotate(-8 870 357)"}, tray);
    if (s.ribbon === "tray" || s.ribbon === "sanded") {
      svg("path", {d: "M792 358h52", stroke: s.ribbon === "sanded" ? "#d6dde2" : "#8a949b", "stroke-width": 3.2, "stroke-linecap": "round"}, tray);
    }
    if (!s.cage) svg("path", {d: "M800 352q8-8 16 0t16 0", fill: "none", stroke: "#b45309", "stroke-width": 2}, tray);
    if (s.tube === "rack" && !s.cage) stopper(tray, 760, 358);
    const bottle = svg("g", {}, pic);
    svg("path", {d: "M928 300h34v8q12 6 12 18v46h-58v-46q0-12 12-18Z", fill: "#e0f2fe", stroke: "#64748b", "stroke-width": 2}, bottle);
    svg("rect", {x: 922, y: 330, width: 46, height: 28, fill: "white", stroke: "#94a3b8"}, bottle);
    svg("text", {x: 945, y: 348, "text-anchor": "middle", class: "zsa-mv-tiny", "aria-hidden": "true"}, bottle, "6 M HCl");

    // Barometer on the wall
    const baro = svg("g", {}, pic);
    svg("rect", {x: 790, y: 78, width: 180, height: 74, rx: 10, fill: "#334155", stroke: "#1e293b", "stroke-width": 2}, baro);
    svg("rect", {x: 804, y: 90, width: 152, height: 36, rx: 4, fill: "#0b1d12"}, baro);
    svg("text", {x: 946, y: 116, "text-anchor": "end", class: "zsa-mv-readout", "aria-hidden": "true"}, baro, run.bar + " mmHg");
    svg("text", {x: 880, y: 144, "text-anchor": "middle", class: "zsa-mv-tinylight", "aria-hidden": "true"}, baro, t("Barometer"));

    // Labels
    const label = (x, text, anchor) => svg("text", {x, y: 428, "text-anchor": anchor || "middle", class: "zsa-mv-svglabel", "aria-hidden": "true"}, pic, text);
    label(132, t("Balance"));
    label(s.tube === "inverted" ? 452 : 600, t("Gas measuring tube"));
    label(992, t("Supplies"), "end");

    // The last reading, in words for everyone (the drawing's displays are hidden from screen readers).
    const meter = el("div", {class: "zsa-mv-meter"}, box);
    const list = readings();
    const last = list[list.length - 1];
    el("p", {class: "zsa-mv-meterlabel", id: "zsa-mv-meterlabel"}, meter, last ? t("Last reading: {what}", {what: readingLabel(last)}) : t("Last reading"));
    const display = el("p", {class: "zsa-mv-display", id: "zsa-mv-display"}, meter);
    el("span", {"data-zsa-key": "reading"}, display, last ? readingValue(last) : "--");
    el("p", {class: "zsa-mv-small zsa-mv-meternote"}, meter, last ? t("Every reading goes into the Data table.") : t("No readings yet."));
    // Data table
    const wrap = el("div", {class: "zsa-mv-tablewrap", tabindex: "0", role: "region", "aria-label": t("Data")}, bench);
    const table = el("table", {class: "zsa-mv-table"}, wrap);
    el("caption", {}, table, t("Data"));
    const hr = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, hr, t("Measurement"));
    el("th", {scope: "col"}, hr, t("Reading"));
    const body = el("tbody", {}, table);
    if (!list.length) { const r = el("tr", {}, body); el("td", {colspan: "2"}, r, t("No readings yet.")); }
    list.forEach(k => { const row = el("tr", {}, body); el("th", {scope: "row"}, row, readingLabel(k)); el("td", {}, row, readingValue(k)); });
  }

  // ---- The task card ----
  function drawTask() {
    const task = $("task");
    task.replaceChildren();
    layoutOrder();
    const n = phase();
    el("p", {class: "zsa-mv-eyebrow"}, task, t("Part {n} of 4", {n}));
    el("h2", {id: "zsa-mv-task-title", tabindex: "-1"}, task, phaseName(n));
    if (n === 4) { stepFind(task); return; }
    if (st.done === 0) el("p", {}, task, t("Make hydrogen gas from a weighed piece of magnesium and collect it over water. Then find how many liters one mole of it takes up at STP."));
    if (st.done === 9) el("p", {}, task, t("You have the volume of gas. Now read the conditions it was measured at."));
    const a = busy || nextAction();
    el("p", {class: "zsa-mv-next"}, task, t("Next: {action}", {action: actionLabel(a)}));
    el("p", {class: "zsa-mv-small"}, task, actionNote(a));
    if (a.id === "vapor") vaporTable(task);
    const row = el("div", {class: "zsa-mv-row"}, task);
    const b = button(busy ? t("Working. Please wait.") : actionLabel(a), a.icon, {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "act", "aria-disabled": busy ? "true" : null}, row, perform);
    if (busy) b.classList.add("zsa-mv-busy");
  }
  function vaporTable(parent) {
    const wrap = el("div", {class: "zsa-mv-tablewrap", tabindex: "0", role: "region", "aria-label": t("Water vapor pressure")}, parent);
    const table = el("table", {class: "zsa-mv-table zsa-mv-vapor"}, wrap);
    el("caption", {}, table, t("Water vapor pressure"));
    const hr = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, hr, t("Water temperature (°C)"));
    el("th", {scope: "col"}, hr, t("Vapor pressure (mmHg)"));
    const body = el("tbody", {}, table);
    Object.keys(model.VAPOR).map(Number).filter(c => c >= 19 && c <= 25).forEach(c => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(c));
      el("td", {}, row, f.mmHg(model.VAPOR[c]));
    });
    el("p", {class: "zsa-mv-small"}, parent, t("Your water is at {t} °C. Find that row in the table.", {t: run.temp}));
  }
  function feedback(parent, result, id) {
    const p = el("p", {class: "zsa-mv-feedback zsa-mv-feedback--" + (result.ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-mv-mark", "aria-hidden": "true"}, p, result.ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(result.ok ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, result.text);
    return p;
  }

  // ---- Find the molar volume ----
  const work = () => model.results(run);
  // Every value the checks and feedback use, formatted the way the page shows them.
  function shown(w) {
    return {grams: f.grams(run.mass), v: f.mL(run.volume), t: run.temp, tk: w.tK, bar: run.bar, vapor: f.mmHg(run.vapor),
      mol: f.moles(w.molH2), p: f.mmHg(w.pH2), stp: f.stp(w.stpmL), stpL: (w.stpmL / 1000).toPrecision(3), molar: f.molar(w.molar),
      pct: f.percent(model.percentError(w.molar))};
  }
  // The four calculation checks. Each one: the right value and three common mistakes, smallest first.
  const CHECKS = ["moles", "pressure", "stp", "molar"];
  function choices(id, w) {
    const m = w.mistakes[id];
    const right = {moles: w.molH2, pressure: w.pH2, stp: w.stpmL, molar: w.molar}[id];
    const format = {moles: x => f.moles(x) + " mol", pressure: x => f.mmHg(x) + " mmHg", stp: x => f.stp(x) + " mL", molar: x => f.molar(x) + " L/mol"}[id];
    return [["right", right]].concat(Object.entries(m)).sort((x, y) => x[1] - y[1]).map(([key, v]) => [key, format(v)]);
  }
  function legend(id) {
    if (id === "moles") return t("How many moles of hydrogen did your magnesium make?");
    if (id === "pressure") return t("What is the pressure of the dry hydrogen?");
    if (id === "stp") return t("What volume would your hydrogen take up at STP (0 °C and 760 mmHg)?");
    return t("What is the molar volume of hydrogen from your data?");
  }
  function checkFeedback(id, key, v) {
    if (key === "none") return t("Pick one answer.");
    if (id === "moles") {
      if (key === "right") return t("Right. {grams} g ÷ 24.31 g/mol = {mol} mol of magnesium, and one mole of magnesium makes one mole of hydrogen.", v);
      if (key === "h2") return t("That divides by 2.02 g/mol, the molar mass of H₂. You weighed magnesium, so divide by the molar mass of magnesium, 24.31 g/mol.");
      if (key === "times") return t("That multiplies by the molar mass. To go from grams to moles, put grams on the bottom: divide by 24.31 g/mol.");
      return t("That doubles the moles. The 2 in the equation is in front of HCl, not H₂, so 1 Mg makes 1 H₂.");
    }
    if (id === "pressure") {
      if (key === "right") return t("Right. The gas in the tube is hydrogen plus water vapor, so {bar} mmHg − {vapor} mmHg = {p} mmHg is the hydrogen alone.", v);
      if (key === "barometer") return t("That is the barometer, the pressure of all the gas in the tube. Part of it is water vapor, so subtract the water vapor pressure.");
      if (key === "added") return t("That adds the water vapor pressure. The barometer already includes the water vapor, so subtract it.");
      return t("That starts from 760 mmHg. The gas was at the pressure of the room, so start from the barometer, {bar} mmHg.", v);
    }
    if (id === "stp") {
      if (key === "right") return t("Right. {v} mL × ({p} ÷ 760) × (273 ÷ {tk}) = {stp} mL. Colder and squeezed harder, the gas takes up less room.", v);
      if (key === "noVapor") return t("That uses the barometer, {bar} mmHg. Use the pressure of the dry hydrogen, {p} mmHg.", v);
      if (key === "celsius") return t("That uses the temperature in °C. Gas temperatures must be in kelvin: {t} °C + 273 = {tk} K.", v);
      return t("That makes the gas bigger. Cooling a gas to 0 °C makes it smaller, so multiply by 273 K ÷ {tk} K, which is less than 1.", v);
    }
    if (key === "right") return t("Right. {stpL} L ÷ {mol} mol = {molar} L/mol.", v);
    if (key === "room") return t("That uses the volume you read in the room. 22.4 L/mol is for STP, so use your volume at STP.");
    if (key === "milliliters") return t("That leaves the volume in milliliters. Change it to liters first: {stp} mL = {stpL} L.", v);
    return t("That divides moles by liters. Molar volume is liters for each mole: liters ÷ moles.");
  }
  function workText(id, v) {
    if (id === "moles") return t("Work it through: {grams} g Mg × (1 mol Mg ÷ 24.31 g Mg) = {mol} mol Mg = {mol} mol H₂.", v);
    if (id === "pressure") return t("Work it through: barometer − water vapor = {bar} mmHg − {vapor} mmHg = {p} mmHg.", v);
    if (id === "stp") return t("Work it through: {t} °C + 273 = {tk} K. {v} mL × ({p} mmHg ÷ 760 mmHg) × (273 K ÷ {tk} K) = {stp} mL.", v);
    return t("Work it through: {stp} mL = {stpL} L. {stpL} L ÷ {mol} mol = {molar} L/mol.", v);
  }
  function whyChoices() {
    return [["bubble", t("An air bubble was left in the tube, so the gas you read was more than just hydrogen.")],
      ["unreacted", t("Some of the magnesium did not react.")],
      ["vapor", t("You subtracted the water vapor pressure.")],
      ["gas", t("Hydrogen has a bigger molar volume than other gases.")]];
  }
  function whyFeedback(key) {
    if (key === "none") return t("Pick one answer.");
    if (key === "bubble") return t("Right. The air was in the tube before the reaction, and you read it as hydrogen. The volume was too big, so the molar volume came out high.");
    if (key === "unreacted") return t("The magnesium was all gone. Magnesium that did not react would make less hydrogen, so the molar volume would come out low, not high.");
    if (key === "vapor") return t("Subtracting the water vapor pressure is a correct step. It leaves only the pressure of the hydrogen.");
    return t("At STP, one mole of any gas takes up about 22.4 L, hydrogen too. Gas particles are so far apart that their size hardly matters.");
  }
  const ok = a => !!(a.result && a.result.ok);
  const allChecked = () => finished() && CHECKS.every(id => ok(st.answers[id])) && (!run.bubble || ok(st.answers.why));
  function choiceSet(parent, o) {
    const set = el("fieldset", {class: "zsa-mv-choices"}, parent);
    el("legend", {}, set, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-mv-choice"}, set);
      const input = el("input", {type: "radio", name: "zsa-mv-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-mv-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      if (!ans.value) ans.result = {ok: false, key: "none"};
      else { ans.result = {ok: ans.value === o.right, key: ans.value}; if (!ans.result.ok) ans.tries += 1; }
      drawTask(); drawTrack();
      announce(o.text(ans.result.key));
      const target = root.querySelector(ans.result.ok ? o.after() : '[data-zsa-key="check-' + o.id + '"]');
      if (target) target.focus();
    });
    if (o.answer.result) feedback(parent, {ok: o.answer.result.ok, text: o.text(o.answer.result.key)}, "zsa-mv-fb-" + o.id);
    return locked;
  }
  function stepFind(task) {
    const w = work(), v = shown(w);
    el("p", {}, task, t("Use your data to find the molar volume of hydrogen. Work on your worksheet, then check each step here."));
    const steps = el("ol", {class: "zsa-mv-steps"}, task);
    el("li", {}, steps, t("Moles of hydrogen = mass of magnesium ÷ 24.31 g/mol. One mole of Mg makes one mole of H₂."));
    el("li", {}, steps, t("Pressure of the dry hydrogen = barometric pressure − water vapor pressure."));
    el("li", {}, steps, t("Volume at STP = volume collected × (pressure of the hydrogen ÷ 760 mmHg) × (273 K ÷ temperature in K). Temperature in K = °C + 273."));
    el("li", {}, steps, t("Molar volume = volume at STP in liters ÷ moles of hydrogen."));
    if (run.bubble) el("p", {class: "zsa-mv-work"}, task, t("This run has an air bubble. The steps still treat all of the dry gas as hydrogen, so the pressure and the molar volume you find are apparent values."));
    for (let i = 0; i < CHECKS.length; i++) {
      const id = CHECKS[i], next = CHECKS[i + 1] || (run.bubble ? "why" : null);
      const right = choiceSet(task, {id, answer: st.answers[id], right: "right", legend: legend(id), choices: choices(id, w),
        after: () => next ? '[data-zsa-key="' + next + ':' + firstValue(next, w) + '"]' : '[data-zsa-key="copy"]',
        text: key => checkFeedback(id, key, v)});
      if (!right && st.answers[id].tries >= 2) el("p", {class: "zsa-mv-work"}, task, workText(id, v));
      if (!right) return;
    }
    if (run.bubble) {
      const right = choiceSet(task, {id: "why", answer: st.answers.why, right: "bubble", after: () => '[data-zsa-key="copy"]',
        legend: t("Your molar volume came out {molar} L/mol, higher than 22.4 L/mol. What made it high?", v),
        choices: whyChoices(), text: whyFeedback});
      if (!right) return;
    }
    const done = el("div", {class: "zsa-mv-done"}, task);
    el("h3", {}, done, t("Compare with 22.4 L/mol"));
    el("p", {class: "zsa-mv-work"}, done, t("Percent error = |{molar} − 22.4| ÷ 22.4 × 100 = {pct}%", v));
    if (run.bubble) {
      el("p", {}, done, t("Explain it in your own words on your worksheet: where the extra gas came from, and why it made the molar volume high."));
      el("p", {class: "zsa-mv-small"}, done, t("Then run the lab again without the error and compare the two molar volumes."));
    } else {
      el("p", {}, done, t("At STP, one mole of any gas takes up about 22.4 L. Your hydrogen is within {pct}% of that. The volume of a gas is a third way to count moles, along with mass and particles.", v));
    }
    kit.dataPanel(done, {prefix: "zsa-mv", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-mv-row"}, done);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => {
      startNew();
      $("bench").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
  }
  // The first choice of the next check, to focus after a right answer.
  function firstValue(id, w) { return id === "why" ? whyChoices()[0][0] : choices(id, w)[0][0]; }
  function dataRows() {
    const blank = kit.blank, w = work(), v = shown(w), a = st.answers;
    const rows = [
      [t("Activity"), t("Molar Volume of Hydrogen Lab")],
      [t("Air bubble"), run.bubble ? t("Left in the tube (error run)") : t("None, tube filled to the top")],
      [t("Run number (seed)"), String(seed)]
    ];
    readings().forEach(k => rows.push([readingLabel(k), readingValue(k)]));
    rows.push([t("My moles of hydrogen"), ok(a.moles) ? v.mol + " mol" : blank(null)]);
    rows.push([t(run.bubble ? "My pressure of the dry gas (assumed to be all hydrogen)" : "My pressure of the dry hydrogen"), ok(a.pressure) ? v.p + " mmHg" : blank(null)]);
    rows.push([t("My volume at STP"), ok(a.stp) ? v.stp + " mL" : blank(null)]);
    rows.push([t("My molar volume"), ok(a.molar) ? v.molar + " L/mol" : blank(null)]);
    rows.push([t("Percent error"), ok(a.molar) ? v.pct + "%" : blank(null)]);
    if (run.bubble) rows.push([t("Why my molar volume is high"), ok(a.why) ? whyChoices()[0][1] : blank(null)]);
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + seed + (run.bubble ? "&error=bubble" : ""))]);
    return rows;
  }

  // ---- Whole page ----
  // On a phone, the calculation part puts the task above the bench.
  function layoutOrder() { root.querySelector(".zsa-mv-layout").classList.toggle("zsa-mv-layout--task-first", phase() === 4); }
  function render() { layoutOrder(); drawBar(); drawTrack(); drawBench(); drawTask(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-mv-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-mv:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing and turns the air bubble error on or
  // off. Progress in that run is kept. Focus stays on the Set up the lab button. No answer is filled in.
  function labSetup(setup) {
    if (seed !== CHECK_SEED) { seed = CHECK_SEED; runs.clear(); }
    useConfig(setup);
    render();
  }
  root.addEventListener("zsa-mv:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  seed = checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned;
  useConfig({bubble: params.get("error") === "bubble"});
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does. Near the screen edge the page scrolls.
  (function () {
    var PAIRS = [{"from": ".zsa-mv-row .zsa-btn", "to": ".zsa-mv-scene"}];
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
