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
    if (found) { found.focus(); showAction(); }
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
      drawBench(); placeScene();
      timer = setTimeout(tick, each);
    };
    timer = setTimeout(tick, each);
  }
  function complete(a) {
    busy = null;
    progress = 1;
    st.done += 1;
    drawBench(); drawTrack(); redrawTask(finished() ? null : "act");
    if (finished()) { announce(doneText(a) + " " + t("Go on to Find the molar volume.")); $("task-title").focus(); showAction(); }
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
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-mv-confirm"}, side, () => startNew());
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
  function startNew(focusAction = false) {
    confirmNew = false;
    newSeed(kit.freshSeed());
    render();
    announce(t("New run. The numbers are new, and the lab starts over."));
    if (focusAction) {
      $("task").querySelector('[data-zsa-key="act"]').focus({preventScroll: true});
      showAction();
    } else $("task-title").focus();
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
  // The tube is drawn at 4.2 units per mL. Its 0 mL mark is 8 units below the inside of its closed end. Once the levels
  // are lined up, the bottom of the gas is at the water surface in the beaker.
  const PX = 4.2, WATER = 268, RAISE = 24, TUBE_X = 330, TUBE_LEN = 258, HALF = 15, FLOOR = 388;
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
  // ---- Drawing helpers. All sizes are drawing units; nothing here feeds the chemistry. ----
  const paint = name => "url(#zsa-mv-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  const label = (p, x, y, cls, text, anchor) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls, "aria-hidden": "true"}, p, text);
  // detail: shading that high contrast mode leaves out.
  const detail = {class: "zsa-mv-detail"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-mv-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [color, opacity] = spec.split("/");
        svg("stop", {offset: i / (stops.length - 1), "stop-color": "#" + color, "stop-opacity": opacity}, g);
      });
    }
    const down = {x2: 0, y2: 1};
    gradient("wall", "14253a 22405b 1b334a", down);
    gradient("table", "5b6c7b 34434f 1f2b36", down);
    gradient("steel", "f4f8fa b9c7d1 72838f", down);
    gradient("rod", "5d6d7a dfe8ee 8b9ba8 4c5b67");
    gradient("dark", "3c4a57 1f2b35 0f1821", down);
    gradient("glass", "ffffff/.7 ffffff/.12 ffffff/0 8fb3c9/.35");
    gradient("water", "9ad6f3/.62 5fb1e0/.62 3f8fc4/.72", down);
    gradient("liquid", "4f9fce 8fd0f2 5fb1e0 3f86b6");
    gradient("acid", "e0b74a fbe08a e8c257 b98c2c");
    gradient("wood", "c58b52 9a6532 6d441d", down);
    gradient("rubber", "2a2f36 5b636d 2a2f36 14181d");
    gradient("copper", "f3b27a c8713a 8b451c", down);
    gradient("shine", "ffffff d3dde4 f4f8fa a5b3be", {x2: ".7", y2: 1});
    gradient("dull", "8b9095 6f757b 868b90 5d6369", {x2: ".7", y2: 1});
    gradient("glow", "bfe6ff/.32 bfe6ff/.1 bfe6ff/0", {}, true);
    gradient("bottle", "d9f1ff/.9 a9d5ec/.75 7fb6d3/.85");
    return defs;
  }
  // The magnesium ribbon: a thin, curled strip of metal, dull until it is sanded.
  function ribbon(parent, x, y, k, shiny) {
    const g = group(parent, {transform: `translate(${x} ${y}) scale(${k})`, class: "zsa-mv-ribbon"});
    path(g, "M0 0Q22 -12 46 -2T96 -3L99 9Q74 20 49 9T3 12Z", paint(shiny ? "shine" : "dull"), {stroke: shiny ? "#5f7281" : "#3e454c", "stroke-width": 1.8});
    line(g, "M8 3Q26 -5 46 4", "#ffffff", 2, {opacity: shiny ? .95 : .2, ...detail});
  }
  // The copper cage (a short coil) with what is left of the ribbon inside. Its hook is at the bottom.
  function cage(parent, x, y, left, turn) {
    const g = group(parent, {transform: `translate(${x} ${y})${turn ? " rotate(" + turn + ")" : ""}`, class: "zsa-mv-cage"});
    line(g, "M-9 -22Q10 -26 9 -19M-9 -12Q10 -16 9 -9M-9 -2Q10 -6 9 1M-9 8Q10 4 9 11", "#7b3b16", 2.4);
    if (left > 0) rect(g, -4.5, 15 - 35 * left, 9, 35 * left, 3, paint("shine"), {stroke: "#5f7281", "stroke-width": 1.2});
    line(g, "M9 -19Q8 -14 -9 -12M9 -9Q8 -4 -9 -2M9 1Q8 6 -9 8M9 11Q8 16 0 17V26", "#e0854a", 3);
    return g;
  }
  function stopper(parent, x, y, turn) {
    const g = group(parent, {transform: `translate(${x} ${y})${turn ? " rotate(" + turn + ")" : ""}`});
    path(g, "M-17 0H17L13 21H-13Z", paint("rubber"), {stroke: "#0b0e12", "stroke-width": 1.8});
    line(g, "M0 1V20", "#aab4bd", 3);
  }
  // A magnified window on the tube around the bottom of the gas, so the volume can be read to 0.1 mL. The water
  // surface curves (the meniscus), and the reading is taken at the bottom of the curve.
  const ZOOM = 45, CLOSE = {x: 466, y: 140, w: 208, h: 232};
  function closeUp(pic, defs, boundary, mL) {
    const c = CLOSE, cx = c.x + c.w / 2 + 22, mid = c.y + c.h / 2, half = 44;
    const clip = svg("clipPath", {id: "zsa-mv-closeclip"}, defs);
    svg("rect", {x: c.x, y: c.y, width: c.w, height: c.h, rx: 14}, clip);
    const g = group(pic, {"aria-hidden": "true"});
    path(g, `M${TUBE_X + 22} ${boundary - 14}L${c.x} ${c.y + 14}V${c.y + c.h - 14}L${TUBE_X + 22} ${boundary + 14}Z`, "#96fdd7", {opacity: .14, ...detail});
    rect(g, TUBE_X - 22, boundary - 14, 44, 28, 6, "none", {stroke: "#96fdd7", "stroke-width": 3});
    rect(g, c.x, c.y, c.w, c.h, 14, "#eef5f9", {stroke: "#96fdd7", "stroke-width": 4});
    const inner = group(g, {"clip-path": "url(#zsa-mv-closeclip)"});
    const y = v => mid + (v - mL) * ZOOM;
    // Gas above, water below, with the meniscus dipping in the middle
    rect(inner, cx - half, c.y, half * 2, c.h, 0, "#ffffff");
    path(inner, `M${cx - half} ${mid - 11}Q${cx} ${mid + 11} ${cx + half} ${mid - 11}V${c.y + c.h}H${cx - half}Z`, "#a9dcf4", {class: "zsa-mv-water"});
    line(inner, `M${cx - half} ${mid - 11}Q${cx} ${mid + 11} ${cx + half} ${mid - 11}`, "#17618a", 3.5);
    // Marks every 0.1 mL, longer every 0.5 mL, numbered every 1 mL
    const lo = Math.max(0, Math.floor((mL - c.h / 2 / ZOOM) * 10)), hi = Math.min(model.TUBE * 10, Math.ceil((mL + c.h / 2 / ZOOM) * 10));
    for (let tenth = lo; tenth <= hi; tenth++) {
      const yy = y(tenth / 10), whole = tenth % 10 === 0, halfMark = tenth % 5 === 0;
      path(inner, `M${cx - half} ${yy}h${whole ? 42 : halfMark ? 28 : 16}`, "none", {stroke: "#0f2540", "stroke-width": whole ? 2.8 : 1.6});
      if (whole) svg("text", {x: cx - half - 10, y: yy + 9, "text-anchor": "end", class: "zsa-mv-closenum"}, inner, String(tenth / 10));
    }
    path(inner, `M${cx - half} ${c.y}V${c.y + c.h}M${cx + half} ${c.y}V${c.y + c.h}`, "none", {stroke: "#54697a", "stroke-width": 4.5});
    label(g, c.x + c.w / 2 - 8, c.y - 12, "zsa-mv-svglabel", t("Close-up of the tube"));
  }
  // The digital barometer on the wall, always on.
  function barometer(pic, x) {
    rect(pic, x, 12, 200, 92, 14, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2.5});
    rect(pic, x + 11, 22, 178, 42, 6, "#041512", {stroke: "#3b5160", "stroke-width": 1.5});
    label(pic, x + 180, 53, "zsa-mv-readout", run.bar + " mmHg", "end");
    label(pic, x + 100, 92, "zsa-mv-svglabel", t("Barometer"));
  }
  function balance(pic, s) {
    // A glass draft shield around the pan, then the body with its display.
    rect(pic, 34, 208, 148, 124, 8, "#bfe6ff", {"fill-opacity": .1, stroke: "#bcd3e2", "stroke-width": 3});
    line(pic, "M50 222L84 320", "#ffffff", 5, {opacity: .18, ...detail});
    rect(pic, 98, 306, 20, 22, 2, paint("rod"), detail);
    path(pic, "M14 388L26 330H190L202 388Z", paint("steel"), {stroke: "#4c5b67", "stroke-width": 2.5});
    oval(pic, 108, 304, 62, 11, paint("steel"), {stroke: "#4c5b67", "stroke-width": 2.5});
    const on = s.ribbon === "balance" && st.done >= 2 && st.done < 3;
    rect(pic, 34, 341, 148, 38, 5, "#041512", {stroke: "#3b5160", "stroke-width": 1.5});
    label(pic, 172, 369, "zsa-mv-readout", (on ? f.grams(run.mass) : "0.0000") + " g", "end");
    ribbon(pic, 60, 288, 1, true);
  }
  function supplies(pic, s) {
    // A steel tray with the ribbon, sandpaper, copper wire and the stopper.
    path(pic, "M34 272H176L202 384H8Z", paint("steel"), {stroke: "#4c5b67", "stroke-width": 3});
    path(pic, "M44 281H166L187 374H23Z", "#dfe9ef", {stroke: "#8fa3b2", "stroke-width": 1.5});
    if (s.cage) {
      stopper(pic, 62, 328, -90);
      cage(pic, 112, 328, 1, 90);
      return;
    }
    ribbon(pic, 48, 302, 1.18, s.ribbon === "sanded");
    const rub = group(pic, {class: busy && busy.id === "sand" ? "zsa-mv-rub" : null});
    const pad = group(rub, {transform: busy && busy.id === "sand" ? "translate(-46 -34) rotate(-8 140 334)" : "rotate(-8 140 334)"});
    rect(pad, 112, 322, 54, 34, 4, "#a4643a", {stroke: "#5d3216", "stroke-width": 2});
    for (const [x, y] of [[120, 330], [131, 344], [142, 329], [152, 341], [159, 331], [124, 349], [147, 350]]) oval(pad, x, y, 1.6, 1.6, "#e2b48d", detail);
    line(pic, "M32 352q6-13 12 0t12 0t12 0t12 0", "#c8713a", 3.5);
    stopper(pic, 98, 346);
  }
  function acidBottle(pic) {
    rect(pic, 612, 262, 40, 20, 4, "#b83a34", {stroke: "#5c1512", "stroke-width": 2});
    path(pic, "M618 282H646V292Q672 300 672 322V380Q672 388 664 388H600Q592 388 592 380V322Q592 300 618 292Z", paint("bottle"), {stroke: "#4f7f9f", "stroke-width": 2.5});
    rect(pic, 594, 324, 76, 42, 3, "#ffffff", {stroke: "#54697a", "stroke-width": 1.5});
    label(pic, 632, 353, "zsa-mv-tiny", "6 M HCl");
  }
  function beakerBack(pic) {
    // Ring stand, then the water behind the glass
    rect(pic, 206, 376, 104, 12, 4, paint("dark"), {stroke: "#5b6c7b", "stroke-width": 2});
    rect(pic, 230, 14, 12, 364, 5, paint("rod"), {stroke: "#3c4a57", "stroke-width": 1.5});
    path(pic, `M264 ${WATER}H424V374Q424 386 412 386H276Q264 386 264 374Z`, paint("water"), {class: "zsa-mv-water"});
  }
  function beakerFront(pic, s) {
    // Thermometer, then the beaker's glass
    rect(pic, 391, 150, 14, 216, 7, "#f8fbfd", {stroke: "#54697a", "stroke-width": 2});
    for (let i = 0; i < 9; i++) line(pic, `M393 ${172 + i * 16}h5`, "#54697a", 1.6, detail);
    const top = 322 - (run.temp - 15) * 8;
    rect(pic, 395.5, top, 5, 362 - top, 2, "#d92d20", {class: "zsa-mv-solid"});
    oval(pic, 398, 366, 11, 11, "#d92d20", {stroke: "#7a1710", "stroke-width": 2, class: "zsa-mv-solid"});
    line(pic, `M264 ${WATER}H424`, "#d8f2ff", 3);
    path(pic, "M256 226Q264 228 264 238V374Q264 386 276 386H412Q424 386 424 374V238Q424 228 432 226", paint("glass"), {"fill-opacity": .5, stroke: "#dcecf6", "stroke-width": 4});
    line(pic, "M276 246V360", "#ffffff", 6, {opacity: .45, ...detail});
    if (s.level) line(pic, `M250 ${WATER}H438`, "#96fdd7", 4, {"stroke-dasharray": "10 8"});
  }
  function uprightTube(pic, s) {
    // Upright in a wooden block, closed end down
    const x = 520, bottom = 380, y0 = bottom - TUBE_LEN;
    rect(pic, x - 48, 336, 96, 52, 7, paint("wood"), {stroke: "#4c2f12", "stroke-width": 2.5});
    if (s.filled) {
      const acid = 10 * PX, space = run.bubble ? run.air / 10 * PX : 0;
      path(pic, `M${x - HALF} ${y0 + 12 + space}V${bottom - HALF}a${HALF} ${HALF} 0 0 0 ${2 * HALF} 0V${y0 + 12 + space}Z`, paint("liquid"), {class: "zsa-mv-water"});
      path(pic, `M${x - HALF} ${bottom - 6 - acid}V${bottom - HALF}a${HALF} ${HALF} 0 0 0 ${2 * HALF} 0V${bottom - 6 - acid}Z`, paint("acid"));
    }
    path(pic, `M${x - HALF} ${y0}V${bottom - HALF}a${HALF} ${HALF} 0 0 0 ${2 * HALF} 0V${y0}`, paint("glass"), {stroke: "#dcecf6", "stroke-width": 3.5});
    for (let v = 0; v <= model.TUBE; v += 5) line(pic, `M${x - HALF + 2} ${bottom - 8 - v * PX}h${v % 10 === 0 ? 14 : 8}`, "#0f2540", 1.8, detail);
    rect(pic, x - 19, y0 - 5, 38, 7, 3.5, "#eef6fb", {stroke: "#6d8494", "stroke-width": 2});
    // The front of the block
    path(pic, `M${x - 48} 352H${x + 48}V381Q${x + 48} 388 ${x + 41} 388H${x - 41}Q${x - 48} 388 ${x - 48} 381Z`, paint("wood"), {stroke: "#4c2f12", "stroke-width": 2.5});
  }
  function invertedTube(pic, defs, s) {
    const x = TUBE_X, gas = s.gas + s.air;
    const y0 = WATER - 8 - (run.gas + run.air) / 10 * PX - (s.level ? 0 : RAISE), end = y0 + TUBE_LEN, boundary = y0 + 8 + gas * PX;
    const body = `M${x - HALF} ${end}V${y0 + HALF}a${HALF} ${HALF} 0 0 1 ${2 * HALF} 0V${end}`;
    path(pic, body + "Z", paint("liquid"), {class: "zsa-mv-water"});
    if (gas > 0) {
      path(pic, `M${x - HALF} ${Math.max(boundary, y0 + HALF)}V${y0 + HALF}a${HALF} ${HALF} 0 0 1 ${2 * HALF} 0V${Math.max(boundary, y0 + HALF)}Z`, "#e9f3f8");
      line(pic, `M${x - HALF} ${boundary - 3}Q${x} ${boundary + 5} ${x + HALF} ${boundary - 3}`, "#17618a", 3);
    }
    // The cage and the magnesium near the stopper, with bubbles while it reacts
    cage(pic, x, end - 48, s.react || s.left > 0 ? s.left : 0);
    if (s.react) {
      const fizz = group(pic, {class: "zsa-mv-fizz"}), span = Math.max(20, end - 74 - boundary);
      for (let i = 0; i < 14; i++) oval(fizz, x + ((i * 7) % 5 - 2) * 4.6, boundary + 12 + (i * 37) % span, 2.4 + i % 3 * .9, 2.4 + i % 3 * .9, "#ffffff", {stroke: "#17618a", "stroke-width": 1});
    }
    path(pic, body, paint("glass"), {stroke: "#dcecf6", "stroke-width": 3.5});
    // Marks every 5 mL, numbers every 10 mL
    for (let v = 0; v <= model.TUBE; v += 5) {
      const y = y0 + 8 + v * PX;
      line(pic, `M${x - HALF + 1} ${y}h${v % 10 === 0 ? 15 : 9}`, "#0f2540", 2);
      if (v % 10 === 0) label(pic, x - HALF - 7, y + 7, "zsa-mv-mark10", String(v), "end");
    }
    stopper(pic, x, end - 17);
    // The clamp holds the tube to the ring stand.
    rect(pic, 226, y0 + 92, 20, 22, 4, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 1.5});
    line(pic, `M246 ${y0 + 103}H${x - 20}`, "#8fa3b4", 8);
    rect(pic, x - 21, y0 + 94, 42, 18, 6, paint("steel"), {stroke: "#3c4a57", "stroke-width": 2});
    if (s.air > 0 && !s.gas) label(pic, x + 26, y0 + 14 + s.air * PX / 2, "zsa-mv-svglabel", t("air"), "start");
    if (gas > 0) closeUp(pic, defs, boundary, gas);
  }
  // Use one drawing and one meter. In the phone layout put them at the top of the task card (right above the button when
  // the vapor pressure table is open) and keep the data table after the task in Tab order.
  const phone = matchMedia("(max-width:600px)");
  let sceneBox;
  function placeScene() {
    const task = $("task"), bench = $("bench");
    const compact = phone.matches;
    if (compact !== (task.nextElementSibling === bench)) {
      // Move the unfocused sibling so rotating a device retains focus.
      if (bench.contains(document.activeElement)) {
        if (compact) bench.before(task); else bench.after(task);
      } else if (compact) task.after(bench); else task.before(bench);
    }
    if (!sceneBox) return;
    if (!compact) {
      if (sceneBox.parentElement !== bench) bench.prepend(sceneBox);
    } else if (task.querySelector(".zsa-mv-vapor")) task.querySelector('[data-zsa-key="act"]').parentElement.before(sceneBox);
    else (task.querySelector(".zsa-mv-safety") || $("task-title")).after(sceneBox);
  }
  // Keep the drawing, its last reading and the next button on the screen together.
  function showAction() {
    if (!sceneBox) return;
    const active = document.activeElement;
    if (active.dataset.zsaKey !== "act" && !(finished() && active === $("task-title"))) return;
    const button = active.getBoundingClientRect(), scene = sceneBox.getBoundingClientRect();
    const bottom = Math.max(button.bottom, scene.bottom) + 8, safety = $("task").querySelector(".zsa-mv-safety");
    let top = Math.min(button.top, scene.top) - 8;
    if (safety) {
      const above = Math.min(top, safety.getBoundingClientRect().top - 8);
      if (bottom - above <= innerHeight) top = above;
    }
    if (bottom - top > innerHeight) active.scrollIntoView({block: "nearest", behavior: "instant"});
    else if (top < 0 || bottom > innerHeight) {
      window.scrollBy({top: top < 0 ? top : bottom - innerHeight, behavior: "instant"});
    }
  }
  phone.addEventListener("change", () => { placeScene(); showAction(); });
  matchMedia("(orientation: landscape)").addEventListener("change", showAction);
  $("task").addEventListener("focusin", e => {
    if (e.target.matches(":focus-visible")) showAction();
  });

  function drawBench() {
    if (sceneBox) sceneBox.remove();
    sceneBox = null;
    const bench = $("bench");
    bench.replaceChildren();
    const s = scene(), inverted = s.tube === "inverted";
    const box = el("div", {class: "zsa-mv-scenebox"}, bench);
    sceneBox = box;
    const title = el("h2", {class: "zsa-mv-benchtitle"}, box, t("Lab bench") + " ");
    el("span", {}, title, phaseName(phase()));
    // While the gas is collected and read, the picture moves in on the beaker, the tube and its close-up.
    const pic = svg("svg", {viewBox: inverted ? "200 0 484 420" : "0 0 690 420", class: "zsa-mv-scene", role: "img", "aria-labelledby": "zsa-mv-scene-title"}, box);
    svg("title", {id: "zsa-mv-scene-title"}, pic, sceneText(s));
    const defs = materials(pic);
    // The wall and the table run past the picture on both sides, so a wide or short card has no empty edges.
    rect(pic, -1500, -300, 3700, 1000, 0, paint("wall"));
    oval(pic, 345, 180, 380, 240, paint("glow"), detail);
    rect(pic, -1500, 380, 3700, 500, 0, paint("table"));
    line(pic, "M-1500 380H2200", "#8ea0ae", 2.5, detail);
    barometer(pic, inverted ? 472 : 466);
    if (!inverted) {
      const weighing = s.ribbon === "balance";
      if (weighing) balance(pic, s); else supplies(pic, s);
      label(pic, 106, 411, "zsa-mv-svglabel", weighing ? t("Balance") : t("Supplies"));
      acidBottle(pic);
    }
    beakerBack(pic);
    if (inverted) invertedTube(pic, defs, s); else uprightTube(pic, s);
    beakerFront(pic, s);
    label(pic, inverted ? 344 : 520, 411, "zsa-mv-svglabel", t("Gas measuring tube"));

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
    const n = phase();
    el("p", {class: "zsa-mv-eyebrow"}, task, t("Part {n} of 4", {n}));
    el("h2", {id: "zsa-mv-task-title", tabindex: "-1"}, task, phaseName(n));
    if (n === 4) { stepFind(task); placeScene(); return; }
    const a = busy || nextAction();
    // The acid warning stands above the button of the step that pours the acid.
    const acid = a.id === "fill" && !run.bubble;
    if (acid) el("p", {class: "zsa-mv-safety"}, task, actionNote(a));
    if (st.done === 9) el("p", {}, task, t("You have the volume of gas. Now read the conditions it was measured at."));
    el("p", {class: "zsa-mv-next"}, task, t("Next: {action}", {action: actionLabel(a)}));
    if (a.id === "vapor") vaporTable(task);
    const row = el("div", {class: "zsa-mv-row"}, task);
    const b = button(busy ? t("Working. Please wait.") : actionLabel(a), a.icon, {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "act", "aria-disabled": busy ? "true" : null}, row, perform);
    if (busy) b.classList.add("zsa-mv-busy");
    // The reason for the step follows its button, so the drawing and the button stay together.
    if (!acid) el("p", {class: "zsa-mv-small zsa-mv-reason"}, task, actionNote(a));
    if (st.done === 0) el("p", {}, task, t("Make hydrogen gas from a weighed piece of magnesium and collect it over water. Then find how many liters one mole of it takes up at STP."));
    placeScene();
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
      startNew(phone.matches || matchMedia("(max-width:979px) and (max-height:500px)").matches);
      if (!phone.matches) $("bench").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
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
  function render() { drawBar(); drawTrack(); drawBench(); drawTask(); }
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
  // is dragged the equipment glows; dropping on it does what the button does (the code is shared/zsa-dragdrop.js).
  (function () {
    var PAIRS = [{"from": ".zsa-mv-row .zsa-btn", "to": ".zsa-mv-scene"}];
    var root = document.querySelector("[data-zsa-activity]");
    if (root) root.dispatchEvent(new CustomEvent("zsa:request-dragdrop", {detail: {receive: function (dd) { dd.init(PAIRS); }}}));
  }());
  render();
}());
