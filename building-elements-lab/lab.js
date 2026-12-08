(function () {
  "use strict";
  // Building Elements Lab: the page. Students build atoms from protons, neutrons and electrons (the course guide's
  // "It's Elementary" learning event): the number of protons decides the element, neutrons change only the mass number, and electrons
  // go into an orbital filling diagram that follows the Aufbau principle, the Pauli exclusion principle and Hund's rule.
  // A seeded run gives three atoms (period 2, period 3 or 4s, and 4s to 4p); students build the first nucleus, fill
  // three diagrams, choose the full configurations and the noble gas notation, and explain chromium's exception.
  // Free build lets them build any atom from hydrogen to krypton and see its element, charge and configuration.
  // All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Answers
  // are chosen or built with buttons, never typed. Nothing is stored or sent: the run lives in the URL (?seed=) so a
  // reload, a language switch or a teacher's link opens the same atoms.
  const root = document.querySelector('[data-zsa-activity="building-elements-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-be:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-be:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-be-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/chemistry/unit-2-quantum/orbital-filling-diagrams/";
  const ACTIVITY = "https://activities.zornscience.org/building-elements-lab/";
  const CR = 24;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-be-runbar", "zsa-be-track", "zsa-be-bench", "zsa-be-task", "zsa-be-live", "zsa-be-check"]);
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
    atom: "M12 12m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M12 3c4.5 0 8 4 8 9s-3.5 9-8 9-8-4-8-9 3.5-9 8-9z",
    eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    clear: "M6 6l12 12M18 6L6 18",
    back: "M15 6l-6 6 6 6"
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
  // Free build keeps its own atom while the page is open, apart from the run.
  const free = {on: false, p: 0, n: 0, boxes: new Array(model.BOXES).fill(0)};
  const blankAnswer = () => ({value: null, result: null, tries: 0});
  // The boxes filled in for an atom before the student starts, and how many boxes that is (they are locked).
  const coreBoxes = key => { const e = model.PREFILL[key]; return model.START[model.SUBLEVELS.findIndex((s, i) => model.filling(e)[i] < s.cap)]; };
  const startBoxes = key => model.diagramOf(model.filling(model.PREFILL[key]));
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    const answers = {};
    STEPS.filter(s => s.check).forEach(s => { answers[s.id] = blankAnswer(); });
    const diagram = key => ({boxes: startBoxes(key), result: null, tries: 0, shown: false});
    st = {done: 0, answers, nucleus: {p: 0, n: 0, result: null, tries: 0, shown: false},
      diagrams: {first: diagram("first"), second: diagram("second"), third: diagram("third")}};
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const finished = () => st.done >= STEPS.length;
  const current = () => finished() ? null : STEPS[st.done];
  const stepDone = id => { const i = STEPS.findIndex(s => s.id === id); return i >= 0 && i < st.done; };
  const phase = () => finished() ? 4 : current().phase;
  const phaseName = n => n === 1 ? t("Build the nucleus") : n === 2 ? t("Fill the orbitals") : n === 3 ? t("Write the configuration") : t("Noble gas notation and exceptions");
  const atomOf = key => key === "cr" ? Object.assign({protons: CR, neutrons: model.element(CR).mass - CR}, model.element(CR)) : run[key];
  const ok = a => !!(a && a.result && a.result.ok);

  // ---- What the bench shows ----
  // {p, n, boxes, nucleus (editable), editBoxes, locked (boxes that cannot change), need (electrons wanted), key}
  function view() {
    if (free.on) return {p: free.p, n: free.n, boxes: free.boxes, nucleus: true, editBoxes: true, locked: 0, need: null, key: "free"};
    const s = current() || STEPS[STEPS.length - 1];
    const a = atomOf(s.atom);
    const empty = new Array(model.BOXES).fill(0);
    if (s.build === "nucleus") return {p: st.nucleus.p, n: st.nucleus.n, boxes: empty, nucleus: !ok(st.nucleus), editBoxes: false, locked: 0, need: null, key: "nucleus"};
    if (s.atom === "cr") return {p: a.protons, n: a.neutrons, boxes: model.diagramOf(model.ground(CR)), nucleus: false, editBoxes: false, locked: 0, need: CR, key: "cr"};
    const shown = s.phase === 1 ? empty : st.diagrams[s.atom].boxes;
    const d = st.diagrams[s.atom];
    return {p: a.protons, n: a.neutrons, boxes: shown, nucleus: false, editBoxes: s.build === "diagram" && !ok(d) && !finished(),
      locked: coreBoxes(s.atom), need: a.z, key: s.atom, diagram: s.build === "diagram" ? d : null};
  }

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-be-barinfo"}, bar);
    el("p", {class: "zsa-be-barlabel"}, info, free.on ? t("Free build") : t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-be-barmeta"}, info, free.on ? t("Build any atom from hydrogen to krypton.")
      : t("Three atoms to build: {a}, {b} and {c}.", {a: name(run.first.z), b: name(run.second.z), c: name(run.third.z)}));
    const side = el("div", {class: "zsa-be-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-be-confirm", id: "zsa-be-confirm"}, side, t("A new run gives new atoms and clears your diagrams and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-be-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); bar.querySelector('[data-zsa-key="new"]').focus(); });
      return;
    }
    button(free.on ? t("Back to the lab") : t("Free build"), free.on ? "back" : "atom", {"data-zsa-key": "free", "aria-pressed": free.on ? "true" : "false"}, side, () => toggleFree());
    if (!free.on) button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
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
  function toggleFree(on) {
    free.on = on === undefined ? !free.on : on;
    render();
    announce(free.on ? t("Free build. Build any atom from hydrogen to krypton.") : t("Back to the lab. Your run is where you left it."));
    const target = $("runbar").querySelector('[data-zsa-key="free"]');
    if (target) target.focus();
  }

  // ---- Progress track ----
  function drawTrack() {
    const listNode = $("track");
    listNode.replaceChildren();
    const now = phase();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-be-trackstep", "aria-current": n === now && !free.on ? "step" : null}, listNode);
      el("span", {class: "zsa-be-tracknum", "aria-hidden": "true"}, li, String(n));
      el("span", {}, li, phaseName(n));
      const done = n < now || (n === 4 && finished());
      if (done) { const mark = el("span", {class: "zsa-be-trackdone", "aria-hidden": "true"}, li); icon("check", mark); el("span", {class: "zsa-sr-only"}, li, " " + t("(done)")); }
    });
  }

  // ---- The bench ----
  // Charge in words: "0 (neutral atom)" or "2+ (ion)".
  const chargeText = (p, e) => p === e ? t("0 (neutral atom)") : t("{q} (ion)", {q: model.charge(p - e)});
  // The state of the atom in words, for free build and for the drawing's title.
  function status(v) {
    const e = model.total(v.boxes);
    if (!v.p && !e) return t("Add a proton to start an atom.");
    if (!e) return t("No electrons yet. Tap the boxes to add them.");
    const counts = model.countsOf(v.boxes);
    // Only the measured diagram itself (each box as in the ground state) counts as the exception, so a 3d with pairs
    // beside empty boxes still gets the Hund's rule note.
    const exception = Object.keys(model.EXCEPTIONS).find(z => model.EXCEPTIONS[z].every((k, i) => k === counts[i])
      && model.diagramOf(model.EXCEPTIONS[z]).every((k, i) => k === v.boxes[i]));
    if (exception) return Number(exception) === CR
      ? t("This is chromium's measured ground state, an exception: a half-filled 3d sublevel is extra stable.")
      : t("This is copper's measured ground state, an exception: a filled 3d sublevel is extra stable.");
    const c = model.check(v.boxes, e);
    if (c.key === "aufbau") return t("Not the ground state: {sub} has an electron while {room} still has room (Aufbau principle).", c);
    if (c.key === "hund") return t("Not the ground state: {sub} has a pair while one of its boxes is empty (Hund's rule).", c);
    return t("This arrangement follows the Aufbau principle, the Pauli exclusion principle and Hund's rule.");
  }
  function sceneText(v) {
    const e = model.total(v.boxes);
    const who = v.p ? t("{element} ({symbol})", {element: Name(v.p), symbol: model.element(v.p).symbol}) : t("no element yet");
    return t("Nucleus with {p} protons and {n} neutrons: {who}, mass number {a}. {e} electrons.", {p: v.p, n: v.n, who, a: v.p + v.n, e});
  }
  // The nucleus: protons and neutrons packed in a sunflower spiral, protons spread evenly among the neutrons.
  function nucleus(parent, p, n) {
    const pic = svg("svg", {viewBox: "-74 -74 148 148", class: "zsa-be-nucleus", role: "img", "aria-labelledby": "zsa-be-nucleus-title"}, parent);
    svg("title", {id: "zsa-be-nucleus-title"}, pic, t("Nucleus: {p} protons and {n} neutrons.", {p, n}));
    svg("circle", {cx: 0, cy: 0, r: 72, fill: "#f8fafc", stroke: "#cbd5e1", "stroke-width": 1.5}, pic);
    const count = p + n;
    if (!count) { svg("text", {x: 0, y: 6, "text-anchor": "middle", class: "zsa-be-empty", "aria-hidden": "true"}, pic, t("Empty")); return pic; }
    const kinds = [];
    let placedP = 0;
    for (let k = 0; k < count; k++) {
      const wantP = Math.round((k + 1) * p / count);
      if (wantP > placedP) { kinds.push("p"); placedP++; } else kinds.push("n");
    }
    const spacing = count > 40 ? 6.6 : 7.4, r = 7;
    kinds.forEach((kind, k) => {
      const dist = spacing * Math.sqrt(k + 0.5), angle = k * 2.39996;
      svg("circle", {cx: (dist * Math.cos(angle)).toFixed(2), cy: (dist * Math.sin(angle)).toFixed(2), r,
        class: kind === "p" ? "zsa-be-proton" : "zsa-be-neutron"}, pic);
    });
    return pic;
  }
  function stepper(parent, label, value, key, enabled, min, max, change) {
    const box = el("div", {class: "zsa-be-stepper"}, parent);
    el("span", {class: "zsa-be-stepname", id: "zsa-be-" + key + "-label"}, box, label);
    const row = el("div", {class: "zsa-be-steprow"}, box);
    const less = el("button", {type: "button", class: "zsa-btn zsa-be-stepbtn", "data-zsa-key": key + "-less", "aria-label": key === "p" ? t("Remove a proton") : t("Remove a neutron"),
      disabled: !enabled || value <= min}, row, "−");
    el("output", {class: "zsa-be-stepvalue", "aria-labelledby": "zsa-be-" + key + "-label", "data-zsa-key": key + "-value"}, row, String(value));
    const more = el("button", {type: "button", class: "zsa-btn zsa-be-stepbtn", "data-zsa-key": key + "-more", "aria-label": key === "p" ? t("Add a proton") : t("Add a neutron"),
      disabled: !enabled || value >= max}, row, "+");
    less.addEventListener("click", () => change(-1));
    more.addEventListener("click", () => change(1));
  }
  function changeNucleus(which, delta) {
    const target = free.on ? free : st.nucleus;
    const max = which === "p" ? model.MAX_Z : model.MAX_N;
    target[which] = Math.max(0, Math.min(max, target[which] + delta));
    if (!free.on) st.nucleus.result = null;
    redrawBench();
    if (!free.on) redrawTask();
    const p = target.p;
    const who = p ? Name(p) : t("no element yet");
    announce(t("{p} protons and {n} neutrons: {who}, mass number {a}.", {p, n: target.n, who, a: p + target.n}));
  }
  function boxState(k) { return k === 0 ? t("empty") : k === 1 ? t("1 electron, spin up") : t("2 electrons, opposite spins"); }
  function tapBox(i) {
    const v = view();
    if (!v.editBoxes || i < v.locked) return;
    v.boxes[i] = (v.boxes[i] + 1) % 3;
    if (v.diagram) v.diagram.result = null;
    redrawBench();
    const sub = model.SUBLEVELS[model.START.findIndex((s, j) => i >= s && i < s + model.SUBLEVELS[j].boxes)];
    const k = i - model.START[model.SUBLEVELS.indexOf(sub)] + 1;
    announce(t("{sub} box {k}: {state}. Electrons placed: {e}.", {sub: sub.id, k, state: boxState(v.boxes[i]), e: model.total(v.boxes)}));
  }
  function drawDiagram(parent, v) {
    const wrap = el("div", {class: "zsa-be-diagram", role: "group", "aria-labelledby": "zsa-be-diagram-title"}, parent);
    el("h3", {id: "zsa-be-diagram-title"}, wrap, t("Orbital filling diagram"));
    el("p", {class: "zsa-be-small zsa-be-energy"}, wrap, t("Lowest energy on the left. Each box is one orbital; each arrow is one electron."));
    const rows = el("div", {class: "zsa-be-sublevels"}, wrap);
    model.SUBLEVELS.forEach((s, i) => {
      const group = el("div", {class: "zsa-be-sublevel zsa-be-sublevel--" + s.type}, rows);
      const boxes = el("div", {class: "zsa-be-boxes"}, group);
      for (let b = 0; b < s.boxes; b++) {
        const index = model.START[i] + b, k = v.boxes[index], core = index < v.locked;
        const node = el("button", {type: "button", class: "zsa-be-box" + (core ? " zsa-be-box--core" : "") + (k ? " zsa-be-box--filled" : ""),
          "data-zsa-key": "box:" + index, "aria-label": t("{sub} box {k}: {state}", {sub: s.id, k: b + 1, state: boxState(k)}) + (core ? " " + t("(filled in for you)") : ""),
          disabled: !v.editBoxes || core}, boxes);
        el("span", {class: "zsa-be-arrows", "aria-hidden": "true"}, node, k === 0 ? "" : k === 1 ? "↑" : "↑↓");
        node.addEventListener("click", () => tapBox(index));
      }
      el("span", {class: "zsa-be-sublabel", "aria-hidden": "true"}, group, s.id);
    });
    return wrap;
  }
  function drawBench() {
    const bench = $("bench");
    bench.replaceChildren();
    const v = view();
    el("h2", {class: "zsa-be-benchtitle"}, bench, free.on ? t("Free build") : t("Atom builder"));
    const top = el("div", {class: "zsa-be-top"}, bench);
    // Nucleus with its buttons
    const left = el("div", {class: "zsa-be-nucleusbox"}, top);
    nucleus(left, v.p, v.n);
    const legend = el("p", {class: "zsa-be-legend"}, left);
    el("span", {class: "zsa-be-dot zsa-be-dot--p", "aria-hidden": "true"}, legend);
    el("span", {}, legend, t("Proton"));
    el("span", {class: "zsa-be-dot zsa-be-dot--n", "aria-hidden": "true"}, legend);
    el("span", {}, legend, t("Neutron"));
    const steppers = el("div", {class: "zsa-be-steppers"}, left);
    stepper(steppers, t("Protons"), v.p, "p", v.nucleus, 0, model.MAX_Z, d => changeNucleus("p", d));
    stepper(steppers, t("Neutrons"), v.n, "n", v.nucleus, 0, model.MAX_N, d => changeNucleus("n", d));
    // Element tile and readouts
    const right = el("div", {class: "zsa-be-readouts"}, top);
    const e = model.total(v.boxes);
    const tile = el("div", {class: "zsa-be-tile", "data-zsa-key": "tile"}, right);
    el("span", {class: "zsa-be-tilez"}, tile, v.p ? String(v.p) : "");
    el("span", {class: "zsa-be-tilesym"}, tile, v.p ? model.element(v.p).symbol : "?");
    el("span", {class: "zsa-be-tilename"}, tile, v.p ? Name(v.p) : t("No element yet"));
    const dl = el("dl", {class: "zsa-be-facts"}, right);
    const fact = (label, value, key) => { const row = el("div", {}, dl); el("dt", {}, row, label); el("dd", {"data-zsa-key": key}, row, value); };
    fact(t("Atomic number"), String(v.p), "z");
    fact(t("Mass number"), String(v.p + v.n), "mass");
    fact(t("Electrons"), String(e), "electrons");
    fact(t("Charge"), chargeText(v.p, e), "charge");
    if (v.p) fact(t("Isotope"), Iso(v.p, v.p + v.n), "isotope");
    // The diagram, the configuration and the actions of a build step
    drawDiagram(bench, v);
    const out = el("div", {class: "zsa-be-config"}, bench);
    el("p", {class: "zsa-be-configlabel"}, out, t("Electron configuration"));
    el("p", {class: "zsa-be-configtext", "data-zsa-key": "config"}, out, e ? model.config(model.countsOf(v.boxes)) : t("No electrons yet."));
    if (free.on) el("p", {class: "zsa-be-status", "data-zsa-key": "status"}, out, status(v));
    else if (v.key === "cr") el("p", {class: "zsa-be-status"}, out, t("Chromium's measured ground state: [Ar] 4s¹ 3d⁵."));
    const s = current();
    if (!free.on && s && s.build) actions(bench, s, v);
  }
  // Check, Clear and Show me for the nucleus and the diagrams, right under the controls.
  function actions(parent, s, v) {
    const box = el("div", {class: "zsa-be-actions"}, parent);
    if (s.build === "nucleus") {
      const a = st.nucleus;
      const row = el("div", {class: "zsa-be-row"}, box);
      button(t("Check the nucleus"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-nucleus"}, row, checkNucleus);
      if (a.result) feedback(box, a.result.ok, nucleusFeedback(a.result.key), "zsa-be-fb-nucleus");
      if (a.tries >= 2) el("p", {class: "zsa-be-work"}, box, nucleusWork());
      return;
    }
    const d = v.diagram, a = atomOf(s.atom);
    el("p", {class: "zsa-be-next", "data-zsa-key": "placed"}, box, t("Electrons placed: {e} of {z}", {e: model.total(d.boxes), z: a.z}));
    const row = el("div", {class: "zsa-be-row"}, box);
    button(t("Check the diagram"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-diagram"}, row, checkDiagram);
    button(t("Clear the diagram"), "clear", {"data-zsa-key": "clear-diagram"}, row, () => {
      d.boxes = startBoxes(s.atom); d.result = null;
      redrawBench();
      announce(t("Diagram cleared."));
      const target = $("bench").querySelector('[data-zsa-key="clear-diagram"]'); if (target) target.focus();
    });
    if (d.tries >= 2) button(t("Show me the diagram"), "eye", {"data-zsa-key": "show-diagram"}, row, () => {
      d.boxes = model.diagramOf(model.ground(a.z)); d.shown = true;
      checkDiagram();
    });
    if (d.result) feedback(box, d.result.ok, diagramFeedback(s.atom, d.result), "zsa-be-fb-diagram");
  }
  // Redraw the bench without losing the student's place: focus goes back to the same control if it still exists.
  function redrawBench() {
    const active = document.activeElement, bench = $("bench");
    const key = active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench();
    if (!key) return;
    let found = bench.querySelector('[data-zsa-key="' + key + '"]');
    // A stepper button that just became disabled (at 0 or the top): keep focus on its partner.
    const partner = key.endsWith("-less") ? key.replace(/-less$/, "-more") : key.replace(/-more$/, "-less");
    if (found && found.disabled) found = bench.querySelector('[data-zsa-key="' + partner + '"]');
    if (found && !found.disabled) found.focus();
  }
  function redrawTask() {
    const active = document.activeElement, task = $("task");
    const key = active && task.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawTask();
    if (!key) return;
    const found = task.querySelector('[data-zsa-key="' + key + '"]');
    if (found) found.focus();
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
    if (!a.result.ok && key !== "none") a.tries += 1;
    finishBuild(a.result, nucleusFeedback(key), "check-nucleus");
  }
  function checkDiagram() {
    const s = current(), d = st.diagrams[s.atom], a = atomOf(s.atom);
    const c = model.check(d.boxes, a.z);
    if (!c.ok && model.total(d.boxes) === model.PREFILL[s.atom]) d.result = {ok: false, key: "none"};
    else { d.result = c.ok ? {ok: true, key: "right"} : c; if (!c.ok) d.tries += 1; }
    finishBuild(d.result, diagramFeedback(s.atom, d.result), "check-diagram");
  }
  function finishBuild(result, text, key) {
    const before = phase();
    if (result.ok) st.done += 1;
    render();
    if (result.ok) {
      const next = current();
      announce(text + (next && next.phase !== before ? " " + t("Go on to {part}.", {part: phaseName(next.phase)}) : ""));
      focusNext(next && next.phase !== before);
    } else {
      announce(text);
      const target = $("bench").querySelector('[data-zsa-key="' + key + '"]');
      if (target) target.focus();
    }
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
    const answer = st.answers[id];
    const set = el("fieldset", {class: "zsa-be-choices" + (id === "unpaired" ? " zsa-be-choices--row" : "")}, parent);
    el("legend", {}, set, legend(id));
    const locked = ok(answer);
    choices(id).forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-be-choice"}, set);
      const input = el("input", {type: "radio", name: "zsa-be-" + id, value, "data-zsa-key": id + ":" + value}, lab);
      input.checked = answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { answer.value = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-be-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + id}, row, () => {
      const right = id === "unpaired" ? String(slots(id).u) : "right";
      if (!answer.value) answer.result = {ok: false, key: "none"};
      else { answer.result = {ok: answer.value === right, key: answer.value}; if (!answer.result.ok) answer.tries += 1; }
      answered(id, answer.result);
    });
    if (answer.result) feedback(parent, answer.result.ok, checkFeedback(id, answer.result.key), "zsa-be-fb-" + id);
    if (!locked && answer.tries >= 2) el("p", {class: "zsa-be-work"}, parent, workText(id));
  }
  // After a Check: a right answer finishes the step; a wrong one stays, with focus back on Check.
  function answered(id, result) {
    const before = phase();
    if (result.ok) st.done += 1;
    render();
    if (result.ok) {
      const next = current();
      announce(checkFeedback(id, result.key) + (next && next.phase !== before ? " " + t("Go on to {part}.", {part: phaseName(next.phase)}) : ""));
      focusNext(next && next.phase !== before);
    } else {
      announce(checkFeedback(id, result.key));
      const target = $("task").querySelector('[data-zsa-key="check-' + id + '"]');
      if (target) target.focus();
    }
  }
  // After a step: the next check's first choice, the bench control of a build step, or the task title on a new part.
  function focusNext(newPart) {
    if (newPart) { $("task-title").focus(); return; }
    const s = current();
    const target = finished() ? $("task").querySelector('[data-zsa-key="copy"]')
      : s.build === "nucleus" ? $("bench").querySelector('[data-zsa-key="p-more"]')
        : s.build === "diagram" ? $("bench").querySelector(".zsa-be-box:not([disabled])")
          : $("task").querySelector(".zsa-be-current input");
    if (target) target.focus(); else $("task-title").focus();
  }
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-be-feedback zsa-be-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-be-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }

  // ---- The task card ----
  function drawTask() {
    const task = $("task");
    task.replaceChildren();
    layoutOrder();
    if (free.on) { freeCard(task); return; }
    const n = phase();
    el("p", {class: "zsa-be-eyebrow"}, task, t("Part {n} of 4", {n}));
    el("h2", {id: "zsa-be-task-title", tabindex: "-1"}, task, phaseName(n));
    intro(task, n);
    // The steps already done in this part stay in view: checks locked with their feedback, builds as one line.
    STEPS.slice(0, st.done).forEach(s => {
      if (s.phase !== n) return;
      if (s.check) choiceSet(task, s.id);
      else feedback(task, true, s.build === "nucleus" ? nucleusFeedback("right") : diagramFeedback(s.atom, {key: "right"}), null);
    });
    if (finished()) { report(task); return; }
    const s = current();
    if (s.check) { const wrap = el("div", {class: "zsa-be-current"}, task); choiceSet(wrap, s.id); return; }
    const wrap = el("div", {class: "zsa-be-current"}, task);
    if (s.build === "nucleus") {
      const a = run.first;
      el("p", {class: "zsa-be-next"}, wrap, t("Build the nucleus of a {x} atom: {iso}.", {x: name(a.z), iso: iso(a.z, a.mass)}));
      el("p", {class: "zsa-be-small"}, wrap, t("Use the Protons and Neutrons buttons on the bench. The element tile names the element as soon as the number of protons is right. The number after the name is the mass number: protons plus neutrons."));
      return;
    }
    const a = atomOf(s.atom);
    el("p", {class: "zsa-be-next"}, wrap, t("Fill the orbital filling diagram for {x}: {z} electrons.", {x: name(a.z), z: a.z}));
    if (model.PREFILL[s.atom]) el("p", {class: "zsa-be-small"}, wrap, t("The first {k} electrons, the same as in {core}, are filled in for you in the gray boxes.", {k: model.PREFILL[s.atom], core: name(model.CORES.find(c => c[1] === model.PREFILL[s.atom])[1])}));
    el("p", {class: "zsa-be-small"}, wrap, t("Tap a box to add an electron. Tap it again to add a second electron with the opposite spin, and a third time to empty it. Then check the diagram."));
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
  function freeCard(task) {
    el("p", {class: "zsa-be-eyebrow"}, task, t("Free build"));
    el("h2", {id: "zsa-be-task-title", tabindex: "-1"}, task, t("Build any atom"));
    el("p", {}, task, t("Add protons and neutrons with the buttons, and tap the boxes to add electrons. The bench shows the element, its mass number, its charge and its electron configuration."));
    const tries = el("ul", {class: "zsa-be-rules"}, task);
    el("li", {}, tries, t("Add one proton at a time and watch the element change."));
    el("li", {}, tries, t("Keep the protons and change the neutrons: the element stays the same, and you make its isotopes."));
    el("li", {}, tries, t("Give the atom more or fewer electrons than protons to make an ion."));
    el("li", {}, tries, t("Build chromium (24) or copper (29) by the filling order, then try their measured ground states."));
    const row = el("div", {class: "zsa-be-row"}, task);
    button(t("Clear the atom"), "clear", {"data-zsa-key": "free-clear"}, row, () => {
      free.p = 0; free.n = 0; free.boxes = new Array(model.BOXES).fill(0);
      drawBench();
      announce(t("The atom is cleared."));
    });
    button(t("Back to the lab"), "back", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "free-back"}, row, () => toggleFree(false));
  }
  // When every step is done: the results table, the report frames, Copy my data and Try a new run.
  function report(task) {
    const done = el("div", {class: "zsa-be-done"}, task);
    el("h3", {}, done, t("Your results"));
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
      $("bench").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
    button(t("Free build"), "atom", {"data-zsa-key": "free-end"}, more, () => toggleFree(true));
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
  // On a phone, the choice checks put the task above the bench; the build steps keep the bench first.
  function layoutOrder() { const s = current(); root.querySelector(".zsa-be-layout").classList.toggle("zsa-be-layout--task-first", free.on || finished() || !!(s && s.check)); }
  function render() { layoutOrder(); drawBar(); drawTrack(); drawBench(); drawTask(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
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
    render();
  }
  root.addEventListener("zsa-be:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
