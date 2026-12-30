(function () {
  "use strict";
  // Building Elements Lab: the page. It opens on Free build: a glowing atom (scene.js), a tray of protons, neutrons and
  // electrons to drag or add with buttons, the orbital filling diagram as an energy ladder, and a periodic table of the
  // first 36 elements that lights up each element the student builds. Challenges is the lab itself: a seeded run gives
  // three atoms (period 2, period 3 or 4s, and 4s to 4p); students build the first nucleus, fill three diagrams, choose
  // the full configurations and the noble gas notation, and explain chromium's exception, one short step at a time, for
  // up to 3 stars each. No timers and no lives.
  // All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Answers
  // are chosen or built, never typed. Nothing is stored or sent: a run lives in the URL (?seed=) so a reload, a language
  // switch or a teacher's link opens the same atoms, in Challenges. Without ?seed= or ?check=1 the page opens Free build.
  const root = document.querySelector('[data-zsa-activity="building-elements-lab"]');
  if (!root) return;
  let model, data, i18n, kit, scenes;
  root.dispatchEvent(new CustomEvent("zsa-be:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-be:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-be:request-scene", {detail: {receive: api => { scenes = api; }}}));
  if (!model || !data || !i18n || !kit || !scenes) return;
  const $ = id => root.querySelector("#zsa-be-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/chemistry/unit-2-quantum/orbital-filling-diagrams/";
  const ACTIVITY = "https://activities.zornscience.org/building-elements-lab/";
  const CR = 24;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-be-modes", "zsa-be-runbar", "zsa-be-track", "zsa-be-bench", "zsa-be-task", "zsa-be-actions", "zsa-be-collection", "zsa-be-live", "zsa-be-check"]);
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
    eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    clear: "M6 6l12 12M18 6L6 18",
    next: "M5 12h14M13 6l6 6-6 6",
    star: "M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-be-icon", "aria-hidden": "true", focusable: "false"}, parent);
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

  // ---- Names ----
  // An element's name in the page language: "Nitrogen" for a tile, "nitrogen" in a sentence (Spanish names are
  // lowercase in a sentence too).
  const Name = z => t(model.element(z).name);
  const name = z => Name(z).toLowerCase();
  const Iso = (z, mass) => Name(z) + "-" + mass;
  const iso = (z, mass) => name(z) + "-" + mass;

  // ---- Runs ----
  // The procedure, in order. Part 1 builds the first nucleus, Part 2 fills the first two diagrams, Part 3 fills the
  // third and writes the configurations, Part 4 writes the noble gas notation and explains chromium.
  const STEPS = Object.freeze([
    {id: "nucleus", phase: 1, atom: "first", build: "nucleus"},
    {id: "isotope", phase: 1, atom: "first", check: true},
    {id: "proton", phase: 1, atom: "first", check: true},
    {id: "diagram1", phase: 2, atom: "first", build: "diagram"},
    {id: "unpaired", phase: 2, atom: "first", check: true},
    {id: "diagram2", phase: 2, atom: "second", build: "diagram"},
    {id: "config2", phase: 3, atom: "second", check: true},
    {id: "diagram3", phase: 3, atom: "third", build: "diagram"},
    {id: "config3", phase: 3, atom: "third", check: true},
    {id: "noble", phase: 4, atom: "third", check: true},
    {id: "exception", phase: 4, atom: "cr", check: true}
  ].map(Object.freeze));
  let seed, run, st, confirmNew = false;
  // Free build keeps its own atom and the elements built so far while the page is open, apart from the run. It opens on
  // carbon-12, so the first screen shows a whole atom.
  const free = {on: true, p: 6, n: 6, boxes: model.diagramOf(model.ground(6)), built: new Set([6]), fresh: 0};
  const blankAnswer = () => ({value: null, result: null, tries: 0});
  // The boxes filled in for an atom before the student starts, and how many boxes that is (they are locked).
  const coreBoxes = key => { const e = model.PREFILL[key]; return model.START[model.SUBLEVELS.findIndex((s, i) => model.filling(e)[i] < s.cap)]; };
  const startBoxes = key => model.diagramOf(model.filling(model.PREFILL[key]));
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    // st.won: the step just answered right, until the student presses Next. stars: how many each finished step earned.
    const answers = {};
    STEPS.filter(s => s.check).forEach(s => { answers[s.id] = blankAnswer(); });
    const diagram = key => ({boxes: startBoxes(key), result: null, tries: 0, shown: false});
    st = {done: 0, won: false, stars: [], answers, nucleus: {p: 0, n: 0, result: null, tries: 0, shown: false},
      diagrams: {first: diagram("first"), second: diagram("second"), third: diagram("third")}};
    if (!free.on) showSeed();
  }
  // The run number goes in the address only in Challenges, so a reload there keeps the atoms. The run number alone says
  // which mode is open, so a mode from the link is taken out.
  function showSeed() {
    const url = new URL(location.href);
    if (free.on) url.searchParams.delete("seed"); else url.searchParams.set("seed", String(seed));
    url.searchParams.delete("mode");
    history.replaceState(null, "", url.href);
  }
  const finished = () => st.done >= STEPS.length;
  const current = () => finished() ? null : STEPS[st.done];
  const stepDone = id => { const i = STEPS.findIndex(s => s.id === id); return i >= 0 && i < st.done; };
  const phase = () => finished() ? 4 : current().phase;
  const phaseName = n => n === 1 ? t("Build the nucleus") : n === 2 ? t("Fill the orbitals") : n === 3 ? t("Write the configuration") : t("Noble gas notation and exceptions");
  const atomOf = key => key === "cr" ? Object.assign({protons: CR, neutrons: model.element(CR).mass - CR}, model.element(CR)) : run[key];
  const ok = a => !!(a && a.result && a.result.ok);
  const totalStars = () => st.stars.reduce((a, b) => a + b, 0);
  // Steps in a row, up to now, that were right on the first try.
  const streak = () => { let k = 0; while (k < st.stars.length && st.stars[st.stars.length - 1 - k] === 3) k++; return k; };

  // ---- What the stage shows ----
  // {p, n, boxes, nucleus (editable), editBoxes, locked (boxes that cannot change), need (electrons wanted), key,
  //  tray (the particles the student can add), ladder (show the diagram)}
  function view() {
    if (free.on) return {p: free.p, n: free.n, boxes: free.boxes, nucleus: true, editBoxes: true, locked: 0, need: null, key: "free", tray: "pne", ladder: true};
    const s = current() || STEPS[STEPS.length - 1];
    const a = atomOf(s.atom);
    const empty = new Array(model.BOXES).fill(0);
    if (s.build === "nucleus") return {p: st.nucleus.p, n: st.nucleus.n, boxes: empty, nucleus: !ok(st.nucleus), editBoxes: false, locked: 0, need: null, key: "nucleus", tray: "pn", ladder: false};
    if (s.atom === "cr") return {p: a.protons, n: a.neutrons, boxes: model.diagramOf(model.ground(CR)), nucleus: false, editBoxes: false, locked: 0, need: CR, key: "cr", tray: "", ladder: true};
    // A right answer about one more neutron or proton is shown on the stage: the particle flies in.
    const plus = st.won ? s.id : "";
    const shown = s.phase === 1 ? empty : st.diagrams[s.atom].boxes;
    const d = st.diagrams[s.atom], editBoxes = s.build === "diagram" && !ok(d);
    return {p: a.protons + (plus === "proton" ? 1 : 0), n: a.neutrons + (plus === "isotope" ? 1 : 0), boxes: shown, nucleus: false, editBoxes,
      locked: coreBoxes(s.atom), need: a.z, key: s.atom, diagram: s.build === "diagram" ? d : null, tray: editBoxes ? "e" : "", ladder: s.phase > 1};
  }

  // ---- Modes, run number and progress ----
  function drawModes() {
    const box = $("modes");
    box.replaceChildren();
    const group = el("div", {class: "zsa-be-switch", role: "group", "aria-label": t("Choose a mode")}, box);
    [[true, "free", t("Free build")], [false, "lab", t("Challenges")]].forEach(([on, key, label]) =>
      button(label, null, {class: "zsa-btn zsa-be-mode", "data-zsa-key": "mode-" + key, "aria-pressed": free.on === on ? "true" : "false"}, group, () => setMode(on)));
  }
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    bar.hidden = free.on;
    if (free.on) return;
    if (confirmNew) {
      el("p", {class: "zsa-be-confirm", id: "zsa-be-confirm"}, bar, t("A new run gives new atoms and clears your diagrams and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-be-confirm"}, bar, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, bar, () => { confirmNew = false; drawBar(); bar.querySelector('[data-zsa-key="new"]').focus(); });
      return;
    }
    el("p", {class: "zsa-be-barlabel"}, bar, t("Run number {n}", {n: seed}));
    button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, bar, () => {
      if (st.done === 0 && st.nucleus.p === 0 && st.nucleus.n === 0) { startNew(); return; }
      confirmNew = true; drawBar();
      bar.querySelector('[data-zsa-key="new-yes"]').focus();
    });
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The atoms are new, and the lab starts over."));
    $("task-title").focus();
  }
  function setMode(on) {
    if (free.on === on) return;
    free.on = on; confirmNew = false;
    showSeed();
    render();
    announce(on ? t("Free build. Build any atom from hydrogen to krypton.") : t("Challenges. Your run is where you left it."));
    const target = $("modes").querySelector('[aria-pressed="true"]');
    if (target) target.focus();
  }
  // The four parts, with one star for each step inside: filled when the step is done.
  function drawTrack() {
    $("tracknav").hidden = free.on;
    const listNode = $("track");
    listNode.replaceChildren();
    const now = phase();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-be-trackstep", "aria-current": n === now ? "step" : null}, listNode);
      el("span", {class: "zsa-be-trackname"}, li, phaseName(n));
      const pips = el("span", {class: "zsa-be-pips", "aria-hidden": "true"}, li);
      STEPS.forEach((s, i) => {
        if (s.phase !== n) return;
        el("span", {class: "zsa-be-pip" + (st.stars[i] ? " zsa-be-pip--" + st.stars[i] : i === st.done ? " zsa-be-pip--now" : "")}, pips);
      });
      const done = n < now || (n === 4 && finished());
      if (done) el("span", {class: "zsa-sr-only"}, li, " " + t("(done)"));
    });
  }

  // ---- The stage ----
  // Charge in words: "0 (neutral atom)" or "2+ (ion)".
  const chargeText = (p, e) => p === e ? t("0 (neutral atom)") : t("{q} (ion)", {q: model.charge(p - e)});
  // Free build in one line: {text, mood ("good", "off" or "calm"), sub (the sublevel that breaks a rule)}.
  function status(v) {
    const e = model.total(v.boxes);
    if (!v.p && !e) return {text: t("Drag a proton to the center to start an atom."), mood: "calm"};
    if (!v.p) return {text: t("Electrons need a nucleus. Add a proton."), mood: "calm"};
    if (!e) return {text: t("{X} needs {z} electrons to be neutral. Add them.", {X: Name(v.p), x: name(v.p), z: v.p}), mood: "calm"};
    const good = model.isGround(v.boxes, v.p), c = model.check(v.boxes, e);
    if (!good && c.key === "aufbau") return {text: t("Not the ground state: {sub} has an electron while {room} still has room (Aufbau principle).", c), mood: "off", sub: c.sub};
    if (!good && c.key === "hund") return {text: t("Not the ground state: {sub} has a pair while one of its boxes is empty (Hund's rule).", c), mood: "off", sub: c.sub};
    if (e !== v.p) {
      const k = Math.abs(v.p - e), values = {k, X: Name(v.p), x: name(v.p), q: model.charge(v.p - e)};
      if (e < v.p && good && v.p > 20 && model.countsOf(v.boxes)[5] < model.ground(v.p)[5]) return {text: t("{X} ion, {q}. Its 4s electrons leave before its 3d electrons.", values), mood: "calm"};
      return {text: e < v.p ? t("{X} ion, {q}. Electrons to add to make it neutral: {k}.", values) : t("{X} ion, {q}. Electrons to remove to make it neutral: {k}.", values), mood: "calm"};
    }
    if (!good) return {text: t("The filling order predicts this, but {x} is an exception. Move one electron from 4s to 3d.", {x: name(v.p)}), mood: "off", sub: "4s"};
    if (v.p === CR) return {text: t("This is chromium's measured ground state, an exception: a half-filled 3d sublevel is extra stable."), mood: "good"};
    if (v.p === 29) return {text: t("This is copper's measured ground state, an exception: a filled 3d sublevel is extra stable."), mood: "good"};
    if (free.fresh === v.p) return {text: t("New element! You built {x}.", {x: name(v.p)}), mood: "good"};
    return {text: t("Neutral {x}, in its ground state.", {x: name(v.p), X: Name(v.p)}), mood: "good"};
  }
  function sceneText(v) {
    const e = model.total(v.boxes);
    const who = v.p ? t("{element} ({symbol})", {element: Name(v.p), symbol: model.element(v.p).symbol}) : t("no element yet");
    return t("Nucleus with {p} protons and {n} neutrons: {who}, mass number {a}. {e} electrons.", {p: v.p, n: v.n, who, a: v.p + v.n, e});
  }
  // An element tile, as on the periodic table.
  function tile(parent, z) {
    const node = el("div", {class: "zsa-be-tile"}, parent);
    el("span", {class: "zsa-be-tilez"}, node, z ? String(z) : "");
    el("span", {class: "zsa-be-tilesym"}, node, z ? model.element(z).symbol : "?");
    el("span", {class: "zsa-be-tilename"}, node, z ? Name(z) : t("No element yet"));
    return node;
  }
  const PARTS = {
    p: {label: "Protons", less: "Remove a proton", more: "Add a proton", sign: "p⁺"},
    n: {label: "Neutrons", less: "Remove a neutron", more: "Add a neutron", sign: "n⁰"},
    e: {label: "Electrons", less: "Remove an electron", more: "Add an electron", sign: "e⁻"}
  };
  let ui = null;
  // The stage is made once for each language, then paint() updates it, so the picture keeps moving and focus stays put.
  function buildBench() {
    const bench = $("bench");
    bench.replaceChildren();
    ui = {parts: {}, boxes: [], rows: []};
    ui.info = el("div", {class: "zsa-be-info"}, bench);
    ui.tile = el("div", {class: "zsa-be-tilebox", "data-zsa-key": "tile"}, ui.info);
    ui.facts = el("dl", {class: "zsa-be-facts"}, ui.info);
    ui.atom = el("div", {class: "zsa-be-atom"}, bench);
    ui.canvas = el("canvas", {class: "zsa-be-canvas", role: "img", "aria-label": t("Atom builder")}, ui.atom);
    ui.empty = button(t("Empty the atom"), "clear", {class: "zsa-btn zsa-be-empty", "data-zsa-key": "free-clear"}, ui.atom, () => {
      free.p = 0; free.n = 0; free.boxes = new Array(model.BOXES).fill(0);
      changed();
      announce(t("The atom is empty."));
    });
    ui.tray = el("div", {class: "zsa-be-tray"}, bench);
    ["p", "n", "e"].forEach(trayPart);
    ladder(bench);
    const out = el("div", {class: "zsa-be-config"}, bench);
    el("p", {class: "zsa-be-configlabel"}, out, t("Electron configuration"));
    ui.config = el("p", {class: "zsa-be-configtext", "data-zsa-key": "config"}, out);
    ui.status = el("p", {class: "zsa-be-status", "data-zsa-key": "status"}, bench);
    ui.scene = scenes.create(ui.canvas, {random: model.random, reduced});
  }
  // One particle of the tray: a ball to drag (or tap), its count, and the − and + buttons that do the same.
  function trayPart(kind) {
    const text = PARTS[kind], box = el("div", {class: "zsa-be-part zsa-be-part--" + kind}, ui.tray), part = {box};
    part.ball = el("span", {class: "zsa-be-ball zsa-be-ball--" + kind, "aria-hidden": "true", "data-zsa-key": kind + "-ball"}, box, text.sign);
    const words = el("p", {class: "zsa-be-partname"}, box);
    el("span", {id: "zsa-be-" + kind + "-label"}, words, t(text.label));
    part.count = el("output", {class: "zsa-be-count", "aria-labelledby": "zsa-be-" + kind + "-label", "data-zsa-key": kind + "-value"}, words, "0");
    const row = el("div", {class: "zsa-be-steprow"}, box);
    part.less = el("button", {type: "button", class: "zsa-be-stepbtn", "data-zsa-key": kind + "-less", "aria-label": t(text.less)}, row, "−");
    part.more = el("button", {type: "button", class: "zsa-be-stepbtn", "data-zsa-key": kind + "-more", "aria-label": t(text.more)}, row, "+");
    part.row = row;
    hold(part.less, () => change(kind, -1));
    hold(part.more, () => change(kind, 1));
    drag(part.ball, kind);
    ui.parts[kind] = part;
  }
  // The orbital filling diagram as an energy ladder: 1s at the bottom, 4p at the top. Each box is one orbital, a button.
  function ladder(bench) {
    const wrap = el("div", {class: "zsa-be-diagram", role: "group", "aria-labelledby": "zsa-be-diagram-title"}, bench);
    ui.diagram = wrap;
    el("h2", {id: "zsa-be-diagram-title"}, wrap, t("Orbital filling diagram"));
    el("p", {class: "zsa-be-energy"}, wrap, t("Higher energy ↑"));
    const rows = el("div", {class: "zsa-be-sublevels"}, wrap);
    model.SUBLEVELS.forEach((s, i) => {
      const group = el("div", {class: "zsa-be-sublevel zsa-be-sublevel--" + s.type}, rows);
      el("span", {class: "zsa-be-sublabel", "aria-hidden": "true"}, group, s.id);
      const boxes = el("div", {class: "zsa-be-boxes"}, group);
      for (let b = 0; b < s.boxes; b++) {
        const index = model.START[i] + b;
        const node = el("button", {type: "button", class: "zsa-be-box", "data-zsa-key": "box:" + index}, boxes);
        el("span", {class: "zsa-be-arrow zsa-be-arrow--up", "aria-hidden": "true"}, node, "↑");
        el("span", {class: "zsa-be-arrow zsa-be-arrow--down", "aria-hidden": "true"}, node, "↓");
        node.addEventListener("click", () => tapBox(index));
        ui.boxes.push(node);
      }
      group.addEventListener("pointerenter", () => ui.scene.highlight(i));
      group.addEventListener("pointerleave", () => ui.scene.highlight(-1));
      ui.rows.push(group);
    });
  }
  function paint(from) {
    const v = view(), e = model.total(v.boxes), counts = model.countsOf(v.boxes), mood = free.on ? status(v) : {text: "", mood: "calm"};
    $("bench").setAttribute("data-mood", mood.mood);
    $("bench").setAttribute("data-ladder", v.ladder ? "on" : "off");
    ui.tile.replaceChildren();
    tile(ui.tile, v.p);
    ui.facts.replaceChildren();
    const fact = (label, value, key) => { const row = el("div", {}, ui.facts); el("dt", {}, row, label); el("dd", {"data-zsa-key": key}, row, value); };
    if (v.p) fact(t("Isotope"), Iso(v.p, v.p + v.n), "isotope");
    fact(t("Atomic number"), String(v.p), "z");
    fact(t("Mass number"), String(v.p + v.n), "mass");
    // While a challenge is only about the nucleus, there are no electrons to count, so no charge to show.
    if (v.ladder) fact(t("Charge"), chargeText(v.p, e), "charge");
    ui.canvas.setAttribute("aria-label", sceneText(v));
    // The tray
    ui.empty.hidden = !free.on;
    ui.tray.hidden = !v.tray;
    ["p", "n", "e"].forEach(kind => {
      const part = ui.parts[kind], value = kind === "e" ? e : v[kind], top = kind === "n" ? model.MAX_N : model.MAX_Z;
      part.box.hidden = !v.tray.includes(kind);
      part.count.textContent = v.need !== null && kind === "e" ? t("{e} of {z}", {e, z: v.need}) : String(value);
      // In a challenge the student places every electron, so the electron buttons are for Free build only.
      const can = kind === "e" ? v.key === "free" : v.nucleus;
      part.row.hidden = kind === "e" && !can;
      part.ball.classList.toggle("zsa-be-ball--idle", !(can || (kind === "e" && v.editBoxes)));
      part.ball.classList.toggle("zsa-be-ball--pulse", kind === "p" && can && !v.p);
      setDisabled(part.less, part.more, !can || value <= 0);
      setDisabled(part.more, part.less, !can || value >= top);
    });
    // The ladder
    ui.diagram.hidden = !v.ladder;
    ui.boxes.forEach((node, index) => {
      const i = model.START.findIndex((s, j) => index >= s && index < s + model.SUBLEVELS[j].boxes), k = v.boxes[index], core = index < v.locked;
      node.setAttribute("aria-label", t("{sub} box {k}: {state}", {sub: model.SUBLEVELS[i].id, k: index - model.START[i] + 1, state: boxState(k)}) + (core ? " " + t("(filled in for you)") : ""));
      node.setAttribute("data-electrons", String(k));
      node.classList.toggle("zsa-be-box--core", core);
      const off = !v.editBoxes || core;
      if (node.disabled !== off) node.disabled = off;
    });
    const wrong = v.diagram && v.diagram.result && !v.diagram.result.ok ? v.diagram.result.sub : mood.sub;
    ui.rows.forEach((row, i) => row.classList.toggle("zsa-be-sublevel--off", !!wrong && model.SUBLEVELS[i].id === wrong));
    // The configuration, one color for each kind of sublevel
    ui.config.replaceChildren();
    if (!e) ui.config.textContent = t("No electrons yet.");
    model.SUBLEVELS.filter((s, i) => counts[i]).forEach((s, i) => {
      if (i) ui.config.append(" ");
      el("span", {class: "zsa-be-term zsa-be-term--" + s.type}, ui.config, s.id + model.sup(counts[model.SUBLEVELS.indexOf(s)]));
    });
    ui.config.parentElement.hidden = !v.ladder;
    ui.status.hidden = !free.on;
    ui.status.textContent = mood.text;
    ui.scene.setMood(mood.mood);
    ui.scene.set({p: v.p, n: v.n, boxes: v.boxes, sublevels: model.SUBLEVELS, start: model.START}, from);
    drawCollection();
  }
  // A button that turns off while it has focus hands the focus to its partner.
  function setDisabled(node, partner, off) {
    const had = off && document.activeElement === node;
    node.disabled = off;
    if (had && !partner.disabled) partner.focus();
  }

  // ---- Changing the atom ----
  function change(kind, delta, from) {
    const v = view();
    if (kind === "e") {
      if (v.key !== "free") return;
      free.boxes = delta > 0 ? model.addElectron(free.boxes, free.p) : model.removeElectron(free.boxes, free.p);
    } else {
      if (!v.nucleus) return;
      const target = free.on ? free : st.nucleus;
      target[kind] = Math.max(0, Math.min(kind === "p" ? model.MAX_Z : model.MAX_N, target[kind] + delta));
      if (!free.on) st.nucleus.result = null;
    }
    changed(from);
    const now = view();
    if (free.on) announce(sceneText(now) + " " + ui.status.textContent);
    else announce(t("{p} protons and {n} neutrons: {who}, mass number {a}.", {p: now.p, n: now.n, who: now.p ? Name(now.p) : t("no element yet"), a: now.p + now.n}));
  }
  // After any change: collect a finished element, then redraw.
  function changed(from) {
    let built = false;
    if (free.on) {
      const whole = free.p > 0 && model.total(free.boxes) === free.p && model.isGround(free.boxes, free.p);
      built = whole && !free.built.has(free.p);
      if (built) { free.built.add(free.p); free.fresh = free.p; } else if (!whole || free.fresh !== free.p) free.fresh = 0;
    }
    paint(from);
    if (built) ui.scene.burst();
    if (!free.on) drawActions();
  }
  function boxState(k) { return k === 0 ? t("empty") : k === 1 ? t("1 electron, spin up") : t("2 electrons, opposite spins"); }
  function tapBox(i) { const v = view(); setBox(v, i, (v.boxes[i] + 1) % 3); }
  function setBox(v, i, value) {
    if (!v.editBoxes || i < v.locked) return;
    const more = value > v.boxes[i];
    if (more && model.total(v.boxes) >= model.MAX_Z) return;
    v.boxes[i] = value;
    if (v.diagram) v.diagram.result = null;
    changed();
    const sub = model.SUBLEVELS[model.START.findIndex((s, j) => i >= s && i < s + model.SUBLEVELS[j].boxes)];
    const k = i - model.START[model.SUBLEVELS.indexOf(sub)] + 1;
    announce(t("{sub} box {k}: {state}. Electrons placed: {e}.", {sub: sub.id, k, state: boxState(value), e: model.total(v.boxes)}) + (free.on ? " " + ui.status.textContent : ""));
  }
  // Reveal the atom after a tap or keypress, without moving a held button under the finger.
  function showNucleus() {
    if (!matchMedia("(max-width:600px), (min-width:740px) and (max-width:900px) and (max-height:500px)").matches) return;
    const info = ui.info.getBoundingClientRect(), tray = ui.tray.getBoundingClientRect();
    const top = info.top < tray.bottom - innerHeight ? ui.atom.getBoundingClientRect().top : info.top;
    if (top < 8 || tray.bottom > innerHeight - 8) {
      window.scrollBy({top: (top + tray.bottom - innerHeight) / 2, behavior: "instant"});
    }
  }
  // Holding a − or + button down keeps going, so a big atom does not take a hundred taps.
  function hold(node, action) {
    let timer = 0, repeated = false;
    const stop = () => { clearTimeout(timer); timer = 0; };
    const again = () => { if (node.disabled) { stop(); return; } repeated = true; action(); timer = setTimeout(again, 110); };
    node.addEventListener("pointerdown", event => { if (event.button) return; repeated = false; stop(); timer = setTimeout(again, 450); });
    ["pointerup", "pointerleave", "pointercancel", "blur"].forEach(type => node.addEventListener(type, stop));
    node.addEventListener("contextmenu", event => { if (timer || repeated) event.preventDefault(); });
    // The click that ends a hold adds nothing more; a click from the keyboard (detail 0) always counts.
    node.addEventListener("click", event => { const held = repeated && event.detail > 0; repeated = false; if (!held) action(); showNucleus(); });
  }
  // Drag a ball from the tray: protons and neutrons go anywhere on the atom; an electron goes in a box, or in Free build
  // anywhere on the atom, where it finds its own box. A tap adds one too. The − and + buttons do the same without a drag.
  function drag(ball, kind) {
    let start = null, ghost = null, over = null;
    const boxAt = (x, y) => { const node = document.elementFromPoint(x, y), box = node && node.closest(".zsa-be-box"); return box && !box.disabled ? box : null; };
    const inside = (x, y) => { const r = ui.atom.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
    const mark = node => { if (over === node) return; if (over) over.classList.remove("zsa-be-over"); over = node; if (over) over.classList.add("zsa-be-over"); };
    const end = () => { if (ghost) ghost.remove(); mark(null); start = ghost = null; };
    ball.addEventListener("pointerdown", event => {
      if (event.button || ball.classList.contains("zsa-be-ball--idle")) return;
      event.preventDefault();
      start = {x: event.clientX, y: event.clientY};
      ball.setPointerCapture(event.pointerId);
    });
    ball.addEventListener("pointermove", event => {
      if (!start) return;
      if (!ghost && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 6) return;
      if (!ghost) { ghost = ball.cloneNode(true); ghost.removeAttribute("data-zsa-key"); ghost.classList.add("zsa-be-ghost"); root.append(ghost); }
      ghost.style.setProperty("transform", "translate(" + (event.clientX - 28) + "px," + (event.clientY - 28) + "px)");
      const box = kind === "e" ? boxAt(event.clientX, event.clientY) : null;
      mark(box || (inside(event.clientX, event.clientY) && (kind !== "e" || free.on) ? ui.atom : null));
    });
    ball.addEventListener("pointercancel", end);
    ball.addEventListener("pointerup", event => {
      if (!start) return;
      const dragged = !!ghost, point = {x: event.clientX, y: event.clientY};
      end();
      const box = dragged && kind === "e" ? boxAt(point.x, point.y) : null;
      if (box) {
        const i = ui.boxes.indexOf(box), v = view();
        if (v.boxes[i] < 2) setBox(v, i, v.boxes[i] + 1);
        return;
      }
      if (kind === "e" && !free.on) {
        if (!dragged) { announce(t("Tap a box to place an electron.")); ui.diagram.classList.remove("zsa-be-hint"); void ui.diagram.offsetWidth; ui.diagram.classList.add("zsa-be-hint"); }
        return;
      }
      if (!dragged) change(kind, 1); else if (inside(point.x, point.y)) change(kind, 1, point);
    });
  }

  // ---- The collection: the first 36 elements of the periodic table, lit up as they are built ----
  // Group and period of an element; the ten 3d elements sit in their own strip on a phone.
  function spot(z) {
    if (z <= 2) return [z === 1 ? 1 : 18, 1];
    if (z <= 18) { const k = (z - 3) % 8; return [k < 2 ? k + 1 : k + 11, z <= 10 ? 2 : 3]; }
    return [z - 18, 4];
  }
  function drawCollection() {
    const box = $("collection");
    box.hidden = !free.on;
    if (!free.on) return;
    if (!ui.tiles) {
      box.replaceChildren();
      const head = el("div", {class: "zsa-be-collectionhead"}, box);
      el("h2", {id: "zsa-be-collection-title"}, head, t("Your elements"));
      ui.count = el("p", {class: "zsa-be-collectioncount", "data-zsa-key": "built"}, head);
      el("p", {class: "zsa-be-small"}, box, t("Build a neutral atom to light up its tile. Tap a tile to start with its nucleus."));
      const grid = el("ul", {class: "zsa-be-table36"}, box);
      ui.tiles = model.ELEMENTS.map(e => {
        const [group, period] = spot(e.z), li = el("li", {class: e.z > 20 && e.z < 31 ? "zsa-be-cell zsa-be-cell--d" : "zsa-be-cell"}, grid);
        li.style.setProperty("--group", String(group));
        li.style.setProperty("--period", String(period));
        li.style.setProperty("--narrow", String(group < 3 ? group : group > 12 ? group - 8 : group - 2));
        const node = el("button", {type: "button", class: "zsa-be-el", "data-zsa-key": "el:" + e.z}, li);
        el("span", {class: "zsa-be-elz"}, node, String(e.z));
        node.append(" ");
        el("span", {class: "zsa-be-elsym"}, node, e.symbol);
        node.append(" ");
        el("span", {class: "zsa-sr-only"}, node, Name(e.z));
        node.addEventListener("click", () => {
          free.p = e.z; free.n = e.mass - e.z; free.boxes = new Array(model.BOXES).fill(0);
          changed();
          announce(ui.status.textContent);
          $("bench").scrollIntoView({block: "nearest", behavior: reduced ? "auto" : "smooth"});
        });
        return node;
      });
    }
    ui.count.textContent = t("{n} of {total} built", {n: free.built.size, total: model.MAX_Z});
    ui.tiles.forEach((node, i) => {
      const z = i + 1, built = free.built.has(z);
      node.classList.toggle("zsa-be-el--built", built);
      if (z === free.p) node.setAttribute("aria-current", "true"); else node.removeAttribute("aria-current");
      node.lastChild.textContent = Name(z) + (built ? " " + t("(built)") : "");
    });
  }

  // ---- Check, Clear and Show me for the nucleus and the diagrams, then the stars and Next ----
  function drawActions() {
    const box = $("actions"), s = current();
    const active = document.activeElement, key = active && box.contains(active) ? active.getAttribute("data-zsa-key") : null;
    box.replaceChildren();
    box.hidden = free.on || !s || !(s.build || st.won);
    if (box.hidden) return;
    if (st.won) { win(box, s); return; }
    const row = el("div", {class: "zsa-be-row"}, box);
    if (s.build === "nucleus") {
      const a = st.nucleus;
      button(t("Check the nucleus"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-nucleus"}, row, checkNucleus);
      if (a.result) feedback(box, false, nucleusFeedback(a.result.key), "zsa-be-fb-nucleus");
      if (a.tries >= 2) el("p", {class: "zsa-be-work"}, box, nucleusWork());
    } else {
      const d = st.diagrams[s.atom], a = atomOf(s.atom);
      button(t("Check the diagram"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-diagram"}, row, checkDiagram);
      button(t("Clear the diagram"), "clear", {"data-zsa-key": "clear-diagram"}, row, () => {
        d.boxes = startBoxes(s.atom); d.result = null;
        changed();
        announce(t("Diagram cleared."));
      });
      if (d.tries >= 2) button(t("Show me the diagram"), "eye", {"data-zsa-key": "show-diagram"}, row, () => {
        d.boxes = model.diagramOf(model.ground(a.z)); d.shown = true;
        checkDiagram();
      });
      if (d.result) feedback(box, false, diagramFeedback(s.atom, d.result), "zsa-be-fb-diagram");
    }
    const found = key && box.querySelector('[data-zsa-key="' + key + '"]');
    if (found) found.focus();
  }
  // The end of a step: stars, why the answer is right, and Next.
  function win(box, s) {
    const stars = st.stars[st.done], row = el("div", {class: "zsa-be-win"}, box);
    const line = el("p", {class: "zsa-be-stars", "data-zsa-key": "stars"}, row);
    for (let i = 0; i < 3; i++) icon("star", line).classList.add(i < stars ? "zsa-be-star--on" : "zsa-be-star--off");
    el("span", {class: "zsa-sr-only"}, line, t("{n} of {total} stars", {n: stars, total: 3}));
    if (streak() > 1) el("p", {class: "zsa-be-streak", "data-zsa-key": "streak"}, row, t("{n} in a row!", {n: streak()}));
    feedback(box, true, winText(s), "zsa-be-fb-" + (s.build || s.id));
    button(st.done + 1 < STEPS.length ? t("Next") : t("See your results"), "next", {class: "zsa-btn zsa-btn--primary zsa-be-nextbtn", "data-zsa-key": "next"}, el("div", {class: "zsa-be-row"}, box), next);
  }
  const winText = s => s.build === "nucleus" ? nucleusFeedback("right") : s.build ? diagramFeedback(s.atom, {key: "right"}) : checkFeedback(s.id, st.answers[s.id].value);
  // A right answer: 3 stars on the first try, 2 on the second, 1 after that or after Show me.
  function award(tries, shown) {
    st.won = true;
    st.stars[st.done] = shown ? 1 : Math.max(1, 3 - tries);
    render();
    ui.scene.burst();
    announce(t("Correct.") + " " + winText(current()) + " " + t("{n} of {total} stars", {n: st.stars[st.done], total: 3}));
    const target = $("actions").querySelector('[data-zsa-key="next"]');
    target.focus({preventScroll: true});
    $("actions").scrollIntoView({block: "nearest", behavior: reduced ? "auto" : "smooth"});
  }
  function next() {
    st.won = false;
    st.done += 1;
    render();
    $("task-title").focus({preventScroll: true});
    const box = $("task").getBoundingClientRect();
    if (box.top < 0 || box.top > innerHeight / 2) $("task").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
  }

  // ---- The build checks ----
  function checkNucleus() {
    const a = st.nucleus, target = run.first;
    let key;
    if (a.p === target.protons && a.n === target.neutrons) key = "right";
    else if (!a.p && !a.n) key = "none";
    else if (a.p !== target.protons) key = "protons";
    else if (a.n === target.mass) key = "mass";
    else key = "neutrons";
    a.result = {ok: key === "right", key};
    if (a.result.ok) { award(a.tries, false); return; }
    if (key !== "none") a.tries += 1;
    drawActions();
    announce(nucleusFeedback(key));
  }
  function checkDiagram() {
    const s = current(), d = st.diagrams[s.atom], a = atomOf(s.atom);
    const c = model.check(d.boxes, a.z);
    if (c.ok) { d.result = {ok: true, key: "right"}; award(d.tries, d.shown); return; }
    if (model.total(d.boxes) === model.PREFILL[s.atom]) d.result = {ok: false, key: "none"};
    else { d.result = c; d.tries += 1; }
    paint();
    drawActions();
    announce(diagramFeedback(s.atom, d.result));
  }
  function nucleusFeedback(key) {
    const a = run.first, v = {Iso: Iso(a.z, a.mass), iso: iso(a.z, a.mass), X: Name(a.z), x: name(a.z), z: a.z, mass: a.mass, n: a.neutrons};
    if (key === "right") return t("Right. {Iso} has {z} protons, which makes it {X}, and {mass} − {z} = {n} neutrons.", v);
    if (key === "none") return t("Add protons and neutrons with the buttons first.");
    if (key === "protons") return t("The number of protons decides the element. {X} has atomic number {z}, so it has {z} protons. Watch the element tile change as you add them.", v);
    if (key === "mass") return t("That makes the number of neutrons equal to the mass number. The mass number counts protons and neutrons together, so neutrons = {mass} − {z}.", v);
    return t("The protons are right. Now make the mass number {mass}: neutrons = mass number − protons.", v);
  }
  function nucleusWork() {
    const a = run.first;
    return t("Work it through: protons = atomic number = {z}. Neutrons = mass number − protons = {mass} − {z} = {n}.", {z: a.z, mass: a.mass, n: a.neutrons});
  }
  function diagramFeedback(key, r) {
    const a = atomOf(key), v = Object.assign({x: name(a.z), X: Name(a.z), z: a.z, config: model.config(model.ground(a.z))}, r);
    if (r.key === "right") return st.diagrams[key].shown
      ? t("Here is the diagram for {x}: {config}. Look at how each sublevel fills before the next one starts.", v)
      : t("Right. {X} has {z} electrons: {config}.", v);
    if (r.key === "none") return t("Tap the boxes to add electrons first.");
    if (r.key === "aufbau") return t("There is an electron in {sub} while {room} still has room. Electrons fill the lowest energy sublevel first (Aufbau principle), so fill {room} before {sub}.", v);
    if (r.key === "hund") return t("{sub} has a pair while one of its boxes is empty. Put one electron in each {sub} box before you pair any of them (Hund's rule).", v);
    if (r.key === "few") return t("The rules are followed, but there are {have} electrons and {x} has {need}. A neutral atom has as many electrons as protons.", v);
    return t("There are {have} electrons, but {x} has only {need}. A neutral atom has as many electrons as protons.", v);
  }

  // ---- The choice checks ----
  // Electrons in a written configuration: the sum of its superscripts.
  const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const electronsIn = text => (text.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g) || []).reduce((sum, s) => sum + Number(s.split("").map(c => SUPS.indexOf(c)).join("")), 0);
  function slots(id) {
    const a = run.first, b = run.second, c = run.third, y = model.element(a.z + 1), w = model.element(a.z - 1);
    if (id === "isotope" || id === "proton") return {X: Name(a.z), x: name(a.z), z: a.z, A: a.mass, A1: a.mass + 1, Y: Name(y.z), y: name(y.z), z1: a.z + 1, W: Name(w.z), iso: iso(a.z, a.mass)};
    if (id === "unpaired") { const g = model.ground(a.z); return {x: name(a.z), X: Name(a.z), k: g[2], u: model.unpaired(model.diagramOf(g))}; }
    if (id === "config2") return {x: name(b.z), z: b.z, config: model.config(model.ground(b.z))};
    if (id === "config3") return {x: name(c.z), z: c.z, config: model.config(model.ground(c.z))};
    if (id === "noble") { const right = model.noble(c.z); return {x: name(c.z), z: c.z, noble: right, rest: c.z - 18}; }
    return {};
  }
  // The choices of a check as [key, label], in a fixed order that does not give the answer away.
  function choices(id) {
    const v = slots(id);
    if (id === "isotope") return [["ion", t("A {x} ion with a 1− charge", v)], ["right", t("{X}-{A1}, an isotope of {x}", v)],
      ["element", t("{Y}-{A1}, a different element", v)], ["same", t("{X}-{A}: neutrons do not change the mass number", v)]];
    if (id === "proton") return [["isotope", t("Still {x}, a heavier isotope", v)], ["down", t("{W}, one step back on the periodic table", v)],
      ["right", t("{Y}, because it now has {z1} protons", v)], ["ion", t("Still {x}, but now an ion", v)]];
    if (id === "unpaired") return ["0", "1", "2", "3"].map(n => [n, n]);
    if (id === "exception") return [["higher", t("4s is higher in energy than 3d, so 4s always fills last.")],
      ["ion", t("Chromium lost a 4s electron, so it is an ion.")],
      ["right", t("A half-filled 3d sublevel, with one electron in each of its 5 boxes, is extra stable, and 4s and 3d are very close in energy.")],
      ["hund", t("Hund's rule says every box in a sublevel must be full.")]];
    const set = id === "config2" ? model.secondConfig(run.second.z) : id === "config3" ? model.thirdConfig(run.third.z) : model.thirdNoble(run.third.z);
    return [["right", set.right]].concat(Object.entries(set.mistakes)).sort((p, q) => p[1].localeCompare(q[1]));
  }
  function legend(id) {
    const v = slots(id);
    if (id === "isotope") return t("You add one more neutron to your {iso} nucleus. What do you have now?", v);
    if (id === "proton") return t("Instead, you add one more proton to {iso}. Which element is it now?", v);
    if (id === "unpaired") return t("How many unpaired electrons does {x} have? An unpaired electron is alone in its box.", v);
    if (id === "config2" || id === "config3") return t("Which is the full electron configuration of {x}?", v);
    if (id === "noble") return t("Which is the noble gas notation for {x}?", v);
    return t("The filling order predicts [Ar] 4s² 3d⁴ for chromium. Experiments show [Ar] 4s¹ 3d⁵, as on the bench. Why?");
  }
  function checkFeedback(id, key) {
    const v = slots(id);
    if (key === "none") return t("Pick one answer.");
    if (id === "isotope") {
      if (key === "right") return t("Right. A neutron has no charge, so the element and the charge stay the same. The mass number goes up by 1: {x}-{A1} is an isotope of {x}.", v);
      if (key === "element") return t("The element is set by the number of protons, and you added a neutron. It is still {x}, with {z} protons.", v);
      if (key === "ion") return t("A neutron has no charge, so the charge does not change. An ion forms when an atom gains or loses electrons.", v);
      return t("A neutron has a mass of about 1 amu, so the mass number goes up by 1, from {A} to {A1}.", v);
    }
    if (id === "proton") {
      if (key === "right") return t("Right. The number of protons, the atomic number, decides the element: {z1} protons make any atom {y}.", v);
      if (key === "isotope") return t("Isotopes differ in neutrons, not protons. Adding a proton changes the atomic number from {z} to {z1}.", v);
      if (key === "ion") return t("Adding a proton does change the charge, but it also changes the atomic number. {z1} protons make the atom {y}.", v);
      return t("Adding a proton raises the atomic number from {z} to {z1}. One step forward on the periodic table is {y}.", v);
    }
    if (id === "unpaired") {
      if (key === String(v.u)) return t("Right. Count the arrows that are alone in a box: {x} has {u}.", v);
      if (key === String(v.k)) return t("That counts every electron in 2p. Count only the arrows that are alone in a box.", v);
      if (key === "0") return t("Look at 2p: at least one of its boxes has only one arrow.", v);
      return t("Count only the arrows that are alone in a box. {X} has {k} electrons in 2p, spread over its 3 boxes by Hund's rule.", v);
    }
    if (id === "config2" || id === "config3") {
      if (key === "right") return t("Right. {config}: the superscripts add up to {z}.", v);
      if (key === "count") {
        const set = id === "config2" ? model.secondConfig(run.second.z) : model.thirdConfig(run.third.z);
        return t("Those superscripts add up to {n} electrons, but {x} has {z}. Add up the superscripts to check.", Object.assign({n: electronsIn(set.mistakes.count)}, v));
      }
      if (key === "overfill") return t("2p has 3 boxes, so it holds at most 6 electrons. The next 2 electrons go into 3s.");
      if (key === "label") return t("The d sublevel that fills after 4s is 3d, one energy level lower. There is no 4d until after 5s.");
      const z = id === "config2" ? run.second.z : run.third.z;
      if (id === "config2" && z >= 19) return t("That puts the last electrons in 3d. 4s is lower in energy than 3d, so 4s fills first.");
      if (id === "config2") return t("That leaves out 3s. 3s fills before 3p, and 3p holds at most 6 electrons.");
      if (z <= 30) return t("That leaves out 4s. 4s fills before 3d, so it gets 2 electrons first.");
      return t("That leaves out 3d. After 4s comes 3d, which takes 10 electrons, and then 4p.");
    }
    if (id === "noble") {
      if (key === "right") return t("Right. [Ar] stands for the first 18 electrons, and the rest start with 4s: {noble}.", v);
      if (key === "double") return t("[Ar] already stands for 1s² 2s² 2p⁶ 3s² 3p⁶. Write only the electrons after the core.");
      if (key === "small") return t("Neon is in an earlier row, and [Ne] stands for only 10 electrons. Use argon, the noble gas just before {x}.", v);
      return t("Krypton comes after {x}, so it cannot be the core. Use argon, the noble gas just before it.", v);
    }
    if (key === "right") return t("Right. Moving one electron from 4s into 3d gives a half-filled 3d sublevel, one electron in each of its 5 boxes, so chromium has 6 unpaired electrons: 5 in 3d and 1 in 4s. Copper does the same to fill 3d: [Ar] 4s¹ 3d¹⁰.");
    if (key === "higher") return t("4s fills before 3d from potassium to zinc. The two are very close in energy, and for chromium a half-filled 3d wins.");
    if (key === "ion") return t("It still has 24 electrons for its 24 protons, so it is a neutral atom. One electron moved from 4s to 3d.");
    return t("Hund's rule puts one electron in each box before pairing. It does not say the boxes must be full. In [Ar] 4s¹ 3d⁵ each 3d box has one electron.");
  }
  function workText(id) {
    const v = slots(id);
    if (id === "isotope") return t("Work it through: a neutron adds about 1 amu and no charge. The protons stay at {z}, so it is still {x}, and the mass number is {A} + 1 = {A1}.", v);
    if (id === "proton") return t("Work it through: {z} + 1 = {z1} protons. Atomic number {z1} is {y}.", v);
    if (id === "unpaired") return t("Work it through: {x} has {k} electrons in 2p. Hund's rule puts one in each of the 3 boxes before pairing, so {u} are alone.", v);
    if (id === "config2") return t("Work it through: {x} has {z} electrons. Fill the sublevels in order (1s, 2s, 2p, 3s, 3p, 4s) until all {z} are placed: {config}.", v);
    if (id === "config3") return t("Work it through: {x} has {z} electrons. After 3p comes 4s, then 3d, then 4p: {config}.", v);
    if (id === "noble") return t("Work it through: argon, with 18 electrons, is the noble gas just before {x}. Write [Ar], then the other {rest} electrons: {noble}.", v);
    return t("Work it through: in [Ar] 4s¹ 3d⁵ every 3d box has one electron. A half-filled d sublevel is extra stable, and 4s and 3d are close in energy, so one 4s electron moves up.");
  }
  function choiceSet(parent, id) {
    const answer = st.answers[id], locked = st.won, right = id === "unpaired" ? String(slots(id).u) : "right";
    const set = el("fieldset", {class: "zsa-be-choices" + (id === "unpaired" ? " zsa-be-choices--row" : "")}, parent);
    el("legend", {}, set, legend(id));
    choices(id).forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-be-choice" + (locked && value === right ? " zsa-be-choice--right" : "")}, set);
      const input = el("input", {type: "radio", name: "zsa-be-" + id, value, "data-zsa-key": id + ":" + value}, lab);
      input.checked = answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { answer.value = value; });
      el("span", {}, lab, label);
    });
    if (locked) return;
    const row = el("div", {class: "zsa-be-row"}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + id}, row, () => {
      if (!answer.value) answer.result = {ok: false, key: "none"};
      else { answer.result = {ok: answer.value === right, key: answer.value}; if (answer.result.ok) { award(answer.tries, false); return; } answer.tries += 1; }
      drawTask();
      announce(checkFeedback(id, answer.result.key));
      $("task").querySelector('[data-zsa-key="check-' + id + '"]').focus();
    });
    if (answer.result) feedback(parent, answer.result.ok, checkFeedback(id, answer.result.key), "zsa-be-fb-" + id);
    if (answer.tries >= 2) el("p", {class: "zsa-be-work"}, parent, workText(id));
  }
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-be-feedback zsa-be-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-be-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }

  // ---- The challenge card: one step at a time ----
  function drawTask() {
    const task = $("task");
    task.replaceChildren();
    task.hidden = free.on;
    if (free.on) return;
    if (finished()) { report(task); return; }
    const n = phase(), s = current();
    const head = el("div", {class: "zsa-be-cardhead"}, task);
    el("p", {class: "zsa-be-eyebrow"}, head, t("Part {n} of 4", {n}));
    const score = el("p", {class: "zsa-be-score", "data-zsa-key": "score"}, head);
    icon("star", score).classList.add("zsa-be-star--on");
    el("span", {"aria-hidden": "true"}, score, String(totalStars()));
    el("span", {class: "zsa-sr-only"}, score, t("Stars: {n}", {n: totalStars()}));
    el("h2", {id: "zsa-be-task-title", tabindex: "-1"}, task, phaseName(n));
    if (s.check) choiceSet(task, s.id);
    else {
      const a = atomOf(s.atom);
      el("p", {class: "zsa-be-goal"}, task, s.build === "nucleus" ? t("Build the nucleus of a {x} atom: {iso}.", {x: name(a.z), iso: iso(a.z, a.mass)})
        : t("Fill the orbital filling diagram for {x}: {z} electrons.", {x: name(a.z), z: a.z}));
      if (s.build === "nucleus") el("p", {class: "zsa-be-small"}, task, t("Drag the particles in, or use + and −."));
      else if (model.PREFILL[s.atom]) el("p", {class: "zsa-be-small"}, task, t("The first {k} electrons, the same as in {core}, are filled in for you in the gray boxes.", {k: model.PREFILL[s.atom], core: name(model.PREFILL[s.atom])}));
      else el("p", {class: "zsa-be-small"}, task, t("Tap a box to add an electron. Tap it again to pair it, and once more to empty it."));
    }
    const help = el("details", {class: "zsa-be-help"}, task);
    el("summary", {}, help, t("Need a hint?"));
    intro(help, n);
  }
  function intro(task, n) {
    if (n === 1) {
      el("p", {}, task, t("Atoms are built from protons, neutrons and electrons. The protons and neutrons make up the nucleus. The number of protons, the atomic number, decides which element the atom is."));
    } else if (n === 2) {
      el("p", {}, task, t("Electrons fill sublevels from the lowest energy up. In the diagram, each box is one orbital and each arrow is one electron."));
      const rules = el("ul", {class: "zsa-be-rules"}, task);
      el("li", {}, rules, t("Aufbau principle: fill the lowest energy sublevel first."));
      el("li", {}, rules, t("Pauli exclusion principle: at most 2 electrons in a box, with opposite spins. The boxes here follow it for you."));
      el("li", {}, rules, t("Hund's rule: in a sublevel, put one electron in each box before you pair them."));
    } else if (n === 3) {
      el("p", {}, task, t("An electron configuration writes the diagram without the boxes. Each sublevel gets a superscript, the number of electrons in it, and the superscripts add up to the number of electrons."));
    } else {
      el("p", {}, task, t("Noble gas notation starts with the noble gas just before the element, in brackets, then the electrons after it. A few atoms do not follow the filling order."));
    }
  }
  // When every step is done: the results table, the report frames, Copy my data and Try a new run.
  function report(task) {
    const top = el("div", {class: "zsa-be-trophy"}, task);
    el("p", {class: "zsa-be-eyebrow"}, top, t("All challenges done"));
    el("h2", {id: "zsa-be-task-title", tabindex: "-1"}, top, t("You built three atoms!"));
    const tiles = el("div", {class: "zsa-be-trophies"}, top);
    ["first", "second", "third"].forEach(key => tile(tiles, run[key].z));
    el("p", {class: "zsa-be-trophystars", "data-zsa-key": "stars-total"}, top, t("{n} of {total} stars", {n: totalStars(), total: STEPS.length * 3}));
    const done = el("div", {class: "zsa-be-done"}, task);
    const wrap = el("div", {class: "zsa-be-tablewrap", tabindex: "0", role: "region", "aria-label": t("Your results")}, done);
    const table = el("table", {class: "zsa-be-table"}, wrap);
    el("caption", {}, table, t("Your results"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Atom"), t("Protons"), t("Neutrons"), t("Electrons"), t("Electron configuration")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    ["first", "second", "third"].forEach(key => {
      const a = run[key], row = el("tr", {}, body);
      el("th", {scope: "row"}, row, Iso(a.z, a.mass));
      el("td", {}, row, String(a.protons));
      el("td", {}, row, String(a.neutrons));
      el("td", {}, row, String(a.z));
      el("td", {}, row, model.config(model.ground(a.z)));
    });
    el("p", {class: "zsa-be-small"}, done, t("Noble gas notation for {x}: {noble}. Chromium: [Ar] 4s¹ 3d⁵.", {x: name(run.third.z), noble: model.noble(run.third.z)}));
    el("h3", {}, done, t("Write your conclusion"));
    el("p", {}, done, t("Write a claim, evidence and reasoning on your worksheet. Use these sentence frames."));
    const frames = el("ul", {class: "zsa-be-frames"}, done);
    el("li", {}, frames, t("Claim: The number of ____ decides which element an atom is."));
    el("li", {}, frames, t("Evidence: When I added one neutron to ____, it became ____, but when I added one proton, it became ____."));
    el("li", {}, frames, t("Reasoning: Electrons fill sublevels from the lowest energy up, so in ____ the 4s sublevel fills before 3d."));
    kit.dataPanel(done, {prefix: "zsa-be", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-be-row"}, done);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => {
      startNew();
      $("task").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
    button(t("Free build"), null, {"data-zsa-key": "free-end"}, more, () => setMode(true));
  }
  function dataRows() {
    const blank = kit.blank, a = st.answers, f = run.first, s2 = run.second, s3 = run.third;
    return [
      [t("Activity"), t("Building Elements Lab")],
      [t("Run number (seed)"), String(seed)],
      [t("My nucleus"), ok(st.nucleus) ? t("{iso}: {p} protons, {n} neutrons", {iso: Iso(f.z, f.mass), p: f.protons, n: f.neutrons}) : blank(null)],
      [t("Unpaired electrons in {x}", {x: name(f.z)}), ok(a.unpaired) ? String(model.unpaired(model.diagramOf(model.ground(f.z)))) : blank(null)],
      [t("Configuration of {x}", {x: name(f.z)}), stepDone("diagram1") ? model.config(model.ground(f.z)) : blank(null)],
      [t("Configuration of {x}", {x: name(s2.z)}), ok(a.config2) ? model.config(model.ground(s2.z)) : blank(null)],
      [t("Configuration of {x}", {x: name(s3.z)}), ok(a.config3) ? model.config(model.ground(s3.z)) : blank(null)],
      [t("Noble gas notation of {x}", {x: name(s3.z)}), ok(a.noble) ? model.noble(s3.z) : blank(null)],
      [t("Open this run"), i18n.url(ACTIVITY + "?seed=" + seed)]
    ];
  }

  // ---- Whole page ----
  function render() {
    root.classList.toggle("zsa-be--free", free.on);
    root.classList.toggle("zsa-be--done", !free.on && finished());
    drawModes(); drawBar(); drawTrack(); drawTask(); paint(); drawActions();
  }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    buildBench();
    render();
    kit.relink(root, i18n, ["zsa-be-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-be:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) leaves free build and brings back the Lab check run if another one is showing. Progress in that run
  // is kept. Focus stays on the Set up the lab button. No answer is filled in.
  function labSetup() {
    free.on = false;
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    showSeed();
    render();
  }
  root.addEventListener("zsa-be:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  // A link with a run number, a Lab check link and ?mode=challenges open the challenges; everything else is Free build.
  free.on = !checking && params.get("mode") !== "challenges" && (pinned === null || params.get("mode") === "free");
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  buildBench();
  render();
}());
