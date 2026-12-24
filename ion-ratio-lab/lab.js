(function () {
  "use strict";
  // Ion Ratio Lab: the page. Students build neutral ionic compounds from ions in the right ratio.
  //   Part 1, Move the electrons: Lewis dot diagrams of metal and nonmetal atoms. Students add atoms and move valence
  //   electrons one at a time until electrons lost = electrons gained, then choose the formula.
  //   Part 2, Fit the cutouts: the paper cutout model. Each cation is a card with one tab per positive charge and each
  //   anion a card with one notch per negative charge. Students add cards until the edges fit with the fewest pieces.
  //   Part 3, Predict the formula: a seeded round of six compounds, then the cutouts of the answer.
  //   Part 4, Explain it: a claim, evidence and reasoning builder (word banks) for aluminum oxide.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same Part 3 round.
  const root = document.querySelector('[data-zsa-activity="ion-ratio-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-ir:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ir:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-ir-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/chemistry/unit-3-ionic-bonding/lewis-structures/";
  const ACTIVITY = "https://activities.zornscience.org/ion-ratio-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-ir-runbar", "zsa-ir-track", "zsa-ir-bench", "zsa-ir-task", "zsa-ir-live", "zsa-ir-check"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  // Text with formulas and charges: runs of Unicode subscript digits become a true <sub>, and runs of superscript
  // digits and signs a true <sup> (Mg₃N₂, Al³⁺), as the Style Kit asks. Everything else is plain text.
  const SUBS = "₀₁₂₃₄₅₆₇₈₉", SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻";
  function rich(node, text) {
    String(text).split(/([₀-₉]+|[⁰¹²³⁴-⁹⁺⁻]+)/).forEach(part => {
      if (!part) return;
      if (SUBS.indexOf(part[0]) >= 0) { const s = document.createElement("sub"); s.textContent = part.split("").map(c => SUBS.indexOf(c)).join(""); node.append(s); }
      else if (SUPS.indexOf(part[0]) >= 0) { const s = document.createElement("sup"); s.textContent = part.split("").map(c => "0123456789+−"[SUPS.indexOf(c)]).join(""); node.append(s); }
      else node.append(part);
    });
    return node;
  }
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value); });
    if (text !== undefined && text !== null) rich(node, text);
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
  // An ion label in SVG: the symbol, then the charge raised as a smaller tspan.
  function svgIon(parent, attrs, id) {
    const e = model.ELEMENTS[id], size = Math.abs(e.charge);
    const text = svg("text", attrs, parent);
    svg("tspan", {}, text, e.symbol);
    svg("tspan", {class: "zsa-ir-svgsup", dy: -10}, text, (size === 1 ? "" : String(size)) + (e.charge > 0 ? "+" : "−"));
    return text;
  }
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    arrow: "M5 12h13M13 6l6 6-6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    copy: "M9 9h10v11H9zM5 15V4h10",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    undo: "M4 12a8 8 0 1 0 2.3-5.7L4 8.6M4 4v4.6h4.6"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-ir-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  function feedback(parent, result, id) {
    const p = el("p", {class: "zsa-ir-feedback zsa-ir-feedback--" + (result.ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-ir-mark", "aria-hidden": "true"}, p, result.ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(result.ok ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, result.text);
    return p;
  }

  // ---- Names ----
  const NAMES = {li: w("lithium"), na: w("sodium"), k: w("potassium"), mg: w("magnesium"), ca: w("calcium"), al: w("aluminum"),
    n: w("nitrogen"), p: w("phosphorus"), o: w("oxygen"), s: w("sulfur"), f: w("fluorine"), cl: w("chlorine"), br: w("bromine"), i: w("iodine")};
  const IONS = {li: w("lithium ion"), na: w("sodium ion"), k: w("potassium ion"), mg: w("magnesium ion"), ca: w("calcium ion"), al: w("aluminum ion"),
    n: w("nitride ion"), p: w("phosphide ion"), o: w("oxide ion"), s: w("sulfide ion"), f: w("fluoride ion"), cl: w("chloride ion"), br: w("bromide ion"), i: w("iodide ion")};
  const name = id => t(NAMES[id]);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const ionName = id => t(IONS[id]);
  const parts = pair => pair.split("-");
  // A sentence that starts with a name: the names go in lowercase and the whole sentence is capitalized, so Spanish can
  // put an article or a word in front ("El magnesio forma ...", "Átomos de magnesio").
  const tc = (text, values) => cap(t(text, values));
  const pairName = pair => tc("{metal} and {nonmetal}", {metal: name(parts(pair)[0]), nonmetal: name(parts(pair)[1])});

  // ---- State ----
  // Part 1: one bench per pair (atom counts, where the electrons are, the metal atom giving, the formula answer).
  // Part 2: piece counts and the fit check per pair. Part 3: the seeded round and an answer per compound.
  let seed, round, part = 1, confirmNew = false;
  let pair1 = model.ELECTRON_PAIRS[0], pair2 = model.CUTOUT_PAIRS[0], item = 0;
  let p1, p2, p3, cer;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function freshBench(pair, m, x) { return {m, x, state: model.bench(pair, m, x), giver: 0, note: null, answer: blankAnswer(), done: false, moves: 0}; }
  function clearWork() {
    p1 = {}; model.ELECTRON_PAIRS.forEach(p => { p1[p] = freshBench(p, 1, 1); });
    p2 = {}; model.CUTOUT_PAIRS.forEach(p => { p2[p] = {m: 1, x: 1, result: null, tries: 0, done: false}; });
    cer = {picks: {}, result: null};
  }
  function clearRound() { p3 = round.map(() => ({value: null, result: null, tries: 0, first: null})); item = 0; }
  function useSeed(value) {
    seed = value;
    round = model.generate(seed).round;
    clearRound();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const partDone = n => n === 1 ? model.ELECTRON_PAIRS.every(p => p1[p].done)
    : n === 2 ? model.CUTOUT_PAIRS.every(p => p2[p].done)
      : n === 3 ? p3.every(a => a.result && a.result.ok)
        : !!(cer.result && cer.result.all);
  const anyWork = () => p3.some(a => a.tries || a.result);

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-ir-barinfo"}, bar);
    el("p", {class: "zsa-ir-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-ir-barmeta"}, info, t("The run number picks the six compounds in part 3. Parts 1, 2 and 4 are the same in every run."));
    const side = el("div", {class: "zsa-ir-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-ir-confirm", id: "zsa-ir-confirm"}, side, t("A new run gives six new compounds in part 3 and clears your part 3 answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-ir-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); bar.querySelector('[data-zsa-key="new"]').focus(); });
    } else {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        if (!anyWork()) { startNew(); return; }
        confirmNew = true; drawBar();
        bar.querySelector('[data-zsa-key="new-yes"]').focus();
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. Part 3 has six new compounds."));
    $("task-title").focus();
  }

  // ---- Progress track: four parts, each a button ----
  const PARTS = {1: w("Move the electrons"), 2: w("Fit the cutouts"), 3: w("Predict the formula"), 4: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-ir-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-ir-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-ir-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-ir-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, focusKey) {
    part = n;
    render();
    const f = focusKey && root.querySelector('[data-zsa-key="' + focusKey + '"]');
    if (f) f.focus(); else $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Lewis dot diagrams (Part 1) ----
  // Dots go one per side first (top, right, bottom, left), then pair up, as in the lesson. The atom's own electrons
  // are solid dots; electrons it gained are red rings, so the two differ in shape as well as color.
  const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function dots(pic, own, gained, cx, cy) {
    for (let i = 0; i < own + gained; i++) {
      const [dx, dy] = SIDES[i % 4], second = i >= 4, paired = (i % 4) + 4 < own + gained || second;
      const off = paired ? (second ? 7 : -7) : 0;
      const x = cx + dx * 33 + (dx === 0 ? off : 0), y = cy + dy * 33 + (dy === 0 ? off : 0);
      if (i < own) svg("circle", {cx: x, cy: y, r: 5, class: "zsa-ir-dot"}, pic);
      else svg("circle", {cx: x, cy: y, r: 5, class: "zsa-ir-gained"}, pic);
    }
  }
  function lewis(parent, id, own, gained, isIon) {
    const e = model.ELEMENTS[id];
    const pic = svg("svg", {viewBox: "0 0 140 120", class: "zsa-ir-lewis", "aria-hidden": "true", focusable: "false"}, parent);
    const cx = 64, cy = 62;
    if (isIon && e.metal) {
      svgIon(pic, {x: cx, y: cy + 12, "text-anchor": "middle", class: "zsa-ir-lewissym"}, id);
      return pic;
    }
    svg("text", {x: cx, y: cy + 12, "text-anchor": "middle", class: "zsa-ir-lewissym"}, pic, e.symbol);
    dots(pic, own, gained, cx, cy);
    if (isIon) {
      svg("path", {d: `M${cx - 40} ${cy - 46}h-8v92h8M${cx + 40} ${cy - 46}h8v92h-8`, class: "zsa-ir-bracket"}, pic);
      const size = Math.abs(e.charge);
      svg("text", {x: cx + 52, y: cy - 34, class: "zsa-ir-lewischarge"}, pic, (size === 1 ? "" : String(size)) + "−");
    }
    return pic;
  }

  // ---- Part 1 bench ----
  function current1() { return p1[pair1]; }
  function drawElectrons(bench) {
    const b = current1(), s = b.state, [mId, xId] = parts(pair1), metal = model.ELEMENTS[mId], nonmetal = model.ELEMENTS[xId];
    el("h2", {class: "zsa-ir-benchtitle"}, bench, t("Lewis dot diagrams"));
    const grid = el("div", {class: "zsa-ir-atomsbox"}, bench);
    const group = (heading, list) => {
      const box = el("section", {class: "zsa-ir-atomgroup", "aria-label": heading}, grid);
      el("h3", {}, box, heading);
      return el("div", {class: "zsa-ir-atomrow"}, box);
    };
    const metalRow = group(t("Metal atoms: {metal}", {metal: name(mId)}));
    s.metals.forEach((left, i) => {
      const isIon = left === 0, giving = !isIon && b.giver === i;
      const btn = el("button", {type: "button", class: "zsa-ir-atombtn zsa-ir-atombtn--metal", "aria-pressed": giving ? "true" : "false", "data-zsa-key": "metal:" + i}, metalRow);
      lewis(btn, mId, left, 0, isIon);
      el("span", {class: "zsa-ir-atomcap"}, btn, isIon ? t("Gave {n}", {n: metal.valence}) : t("{symbol}: {n} to give", {symbol: metal.symbol, n: left}));
      el("span", {class: "zsa-sr-only"}, btn, " " + (isIon
        ? tc("{ion} {i}: it gave all its valence electrons.", {ion: ionName(mId), i: i + 1})
        : tc("{metal} atom {i}. Valence electrons left to give: {n}.", {metal: name(mId), i: i + 1, n: left}) + (giving ? " " + t("Giving electrons now.") : "")));
      btn.addEventListener("click", () => pickMetal(i));
    });
    const nonRow = group(t("Nonmetal atoms: {nonmetal}", {nonmetal: name(xId)}));
    s.gained.forEach((got, j) => {
      const open = model.need(s, j), isIon = open === 0;
      const btn = el("button", {type: "button", class: "zsa-ir-atombtn zsa-ir-atombtn--nonmetal", "data-zsa-key": "nonmetal:" + j}, nonRow);
      lewis(btn, xId, nonmetal.valence, got, isIon);
      el("span", {class: "zsa-ir-atomcap"}, btn, isIon ? t("Gained {n}", {n: got}) : t("{symbol}: needs {n}", {symbol: nonmetal.symbol, n: open}));
      el("span", {class: "zsa-sr-only"}, btn, " " + (isIon
        ? tc("{ion} {i}: 8 valence electrons, an octet.", {ion: ionName(xId), i: j + 1})
        : tc("{nonmetal} atom {i}. Valence electrons: {v}. Still needs: {n}.", {nonmetal: name(xId), i: j + 1, v: nonmetal.valence + got, n: open})));
      btn.addEventListener("click", () => giveTo(j));
    });
    const key = el("p", {class: "zsa-ir-small zsa-ir-dotkey"}, bench);
    const k = svg("svg", {viewBox: "0 0 60 14", class: "zsa-ir-keypic", "aria-hidden": "true", focusable: "false"}, key);
    svg("circle", {cx: 7, cy: 7, r: 5, class: "zsa-ir-dot"}, k);
    svg("circle", {cx: 40, cy: 7, r: 5, class: "zsa-ir-gained"}, k);
    el("span", {}, key, t("Solid dots are the atom's own valence electrons. Red rings are electrons it gained."));
    const meter = el("div", {class: "zsa-ir-meter", role: "group", "aria-label": t("Electron count")}, bench);
    const cell = (label, value, keyName) => { const c = el("p", {class: "zsa-ir-metercell"}, meter); el("span", {class: "zsa-ir-meterlabel"}, c, label); el("span", {class: "zsa-ir-meterval", "data-zsa-key": keyName}, c, String(value)); };
    cell(t("Electrons lost"), model.lost(s), "lost");
    cell(t("Electrons gained"), model.gainedTotal(s), "gained");
  }
  function pickMetal(i) {
    const b = current1(), [mId] = parts(pair1);
    if (b.state.metals[i] === 0) { b.note = {ok: false, text: t("That {ion} has no valence electrons left. Pick a {metal} atom that still has dots.", {ion: ionName(mId), metal: name(mId)})}; }
    else { b.giver = i; b.note = null; }
    drawBench(); drawTask();
    root.querySelector('[data-zsa-key="metal:' + i + '"]').focus();
    announce(b.note ? b.note.text : tc("{metal} atom {i} is giving electrons. Now tap a {nonmetal} atom.", {metal: name(mId), i: i + 1, nonmetal: name(parts(pair1)[1])}));
  }
  function nextGiver(b) { const i = b.state.metals.findIndex(n => n > 0); return i < 0 ? null : i; }
  function giveTo(j) {
    const b = current1(), s = b.state, [mId, xId] = parts(pair1);
    if (b.giver === null || s.metals[b.giver] === 0) b.giver = nextGiver(b);
    let text;
    if (b.giver === null) {
      b.note = {ok: false, text: t("Every {metal} atom has given all its electrons. Add a {metal} atom.", {metal: name(mId)})};
      text = b.note.text;
    } else {
      const result = model.move(s, b.giver, j);
      // A full nonmetal atom: name another one with an open spot, or, when every one is full, say to add an atom.
      if (result === "full") {
        const st = model.status(s);
        b.note = {ok: false, text: st === "add-nonmetal" ? stuckText(st) : t("That {ion} already has 8 valence electrons. Pick a {nonmetal} atom with an open spot.", {ion: ionName(xId), nonmetal: name(xId)})};
        text = b.note.text;
      }
      else {
        b.moves += 1;
        const from = b.giver;
        if (s.metals[from] === 0) b.giver = nextGiver(b);
        b.note = null;
        text = t("One electron moved from {metal} atom {i} to {nonmetal} atom {j}.", {metal: name(mId), i: from + 1, nonmetal: name(xId), j: j + 1});
        const st = model.status(s);
        if (st === "balanced") text += " " + t("Balanced: electrons lost = electrons gained = {n}.", {n: model.lost(s)});
        else if (st === "add-nonmetal") text += " " + stuckText(st);
        else if (st === "add-metal") text += " " + stuckText(st);
      }
    }
    drawBench(); drawTask(); drawTrack();
    const f = root.querySelector('[data-zsa-key="nonmetal:' + j + '"]');
    if (f) f.focus();
    announce(text);
  }
  function stuckText(st) {
    const b = current1(), [mId, xId] = parts(pair1);
    if (st === "add-nonmetal") {
      const left = b.state.metals.reduce((x, y) => x + y, 0);
      return b.x >= model.MAX_ATOMS ? t("Too many {metal} atoms. Remove one.", {metal: name(mId)})
        : t("Electrons still to give: {n}. Every {nonmetal} atom is full. Add a {nonmetal} atom.", {n: left, nonmetal: name(xId)});
    }
    const open = b.state.gained.reduce((x, g, j) => x + model.need(b.state, j), 0);
    return b.m >= model.MAX_ATOMS ? t("Too many {nonmetal} atoms. Remove one.", {nonmetal: name(xId)})
      : t("Open spots still to fill: {n}. Every {metal} atom has given all its electrons. Add a {metal} atom.", {n: open, metal: name(mId)});
  }
  // Changing the number of atoms puts every electron back where it started.
  function setAtoms(which, delta) {
    const b = current1(), next = b[which] + delta;
    if (next < 1 || next > model.MAX_ATOMS) return;
    const fresh = freshBench(pair1, which === "m" ? next : b.m, which === "x" ? next : b.x);
    fresh.answer = b.answer; fresh.done = b.done;
    p1[pair1] = fresh;
    drawBench(); drawTask(); drawTrack();
    const [mId, xId] = parts(pair1);
    announce(t("Atoms: {m} of {metal} and {x} of {nonmetal}. Every electron is back on its own atom.", {m: fresh.m, metal: name(mId), x: fresh.x, nonmetal: name(xId)}));
  }
  function resetElectrons() {
    const b = current1(), fresh = freshBench(pair1, b.m, b.x);
    fresh.answer = b.answer; fresh.done = b.done;
    p1[pair1] = fresh;
    drawBench(); drawTask();
    announce(t("Every electron is back on its own atom."));
  }

  // ---- Part 2: the cutouts ----
  // Each cation card is one unit wide per positive charge with a tab under each unit; each anion card is one unit
  // wide per negative charge with a notch on top of each unit. Cations sit in a row above the anions. When the rows
  // are the same length, every tab sits in a notch: the charges add to zero.
  const U = 46, H = 58;
  function cation(pic, x, y, units, id) {
    let d = `M${x} ${y}h${units * U}v${H}`;
    for (let k = units - 1; k >= 0; k--) d += `h${-U / 2 + 10}a10 10 0 0 1 -20 0h${-U / 2 + 10}`;
    d += "Z";
    const g = svg("g", {class: "zsa-ir-piece zsa-ir-piece--cation"}, pic);
    svg("path", {d}, g);
    svgIon(g, {x: x + units * U / 2, y: y + H / 2 + 7, "text-anchor": "middle", class: "zsa-ir-piecetext"}, id);
    for (let k = 0; k < units; k++) svg("text", {x: x + k * U + U / 2, y: y + H + 7, "text-anchor": "middle", class: "zsa-ir-tabsign"}, g, "+");
  }
  function anion(pic, x, y, units, id) {
    let d = `M${x} ${y}`;
    for (let k = 0; k < units; k++) d += `h${U / 2 - 10}a10 10 0 0 0 20 0h${U / 2 - 10}`;
    d += `v${H}h${-units * U}Z`;
    const g = svg("g", {class: "zsa-ir-piece zsa-ir-piece--anion"}, pic);
    svg("path", {d}, g);
    svgIon(g, {x: x + units * U / 2, y: y + H / 2 + 14, "text-anchor": "middle", class: "zsa-ir-piecetext"}, id);
    for (let k = 0; k < units; k++) svg("text", {x: x + k * U + U / 2, y: y + 19, "text-anchor": "middle", class: "zsa-ir-tabsign"}, g, "−");
  }
  function cutoutText(pair, m, x) {
    const [mId, xId] = parts(pair), a = model.ELEMENTS[mId].charge, b = -model.ELEMENTS[xId].charge;
    const tabs = m * a, notches = x * b;
    const pieces = tc("{cation} cutouts: {m}, each with tabs: {a}.", {cation: ionName(mId), m, a}) + " " + tc("{anion} cutouts: {x}, each with notches: {b}.", {anion: ionName(xId), x, b});
    const fit = tabs === notches ? t("Tabs: {n}. Notches: {n}. The edges fit.", {n: tabs})
      : tabs > notches ? t("Tabs: {tabs}. Notches: {notches}. Tabs sticking out: {left}.", {tabs, notches, left: tabs - notches})
        : t("Tabs: {tabs}. Notches: {notches}. Empty notches: {left}.", {tabs, notches, left: notches - tabs});
    return pieces + " " + fit;
  }
  function cutouts(parent, pair, m, x, titleId) {
    const [mId, xId] = parts(pair), a = model.ELEMENTS[mId].charge, b = -model.ELEMENTS[xId].charge;
    const top = m * a, bottom = x * b, units = Math.max(top, bottom, 3), width = units * U + 24, height = 2 * H + 34;
    // The width attribute keeps a few cutouts from being drawn huge; CSS shrinks a long row to fit.
    const pic = svg("svg", {viewBox: `0 0 ${width} ${height}`, width: Math.round(width * 1.15), class: "zsa-ir-cutouts", role: "img", "aria-labelledby": titleId}, parent);
    svg("title", {id: titleId}, pic, cutoutText(pair, m, x));
    const x0 = 12, y0 = 8, y1 = y0 + H;
    for (let i = 0; i < m; i++) cation(pic, x0 + i * a * U, y0, a, mId);
    for (let j = 0; j < x; j++) anion(pic, x0 + j * b * U, y1, b, xId);
    // A tab with no notch under it, or a notch with no tab over it, is outlined in a dashed box.
    const lo = Math.min(top, bottom), hi = Math.max(top, bottom);
    if (hi > lo) svg("rect", {x: x0 + lo * U + 2, y: top > bottom ? y1 + 2 : y0 + 2, width: (hi - lo) * U - 4, height: H - 4, rx: 6, class: "zsa-ir-gap"}, pic);
    return pic;
  }
  function drawCutoutBench(bench) {
    const s = p2[pair2];
    el("h2", {class: "zsa-ir-benchtitle"}, bench, t("Ion cutouts"));
    const box = el("div", {class: "zsa-ir-scenebox"}, bench);
    cutouts(box, pair2, s.m, s.x, "zsa-ir-cutout-title");
    el("p", {class: "zsa-ir-small"}, bench, t("Each tab is one positive charge and each notch is one negative charge. The edges fit when every tab sits in a notch."));
    const meter = el("div", {class: "zsa-ir-meter", role: "group", "aria-label": t("Total charge")}, bench);
    const c = el("p", {class: "zsa-ir-metercell zsa-ir-metercell--wide"}, meter);
    el("span", {class: "zsa-ir-meterlabel"}, c, t("Total charge"));
    el("span", {class: "zsa-ir-meterval", "data-zsa-key": "total"}, c, model.chargeCheck(pair2, s.m, s.x));
  }

  // ---- The bench ----
  function drawBench() {
    const bench = $("bench");
    bench.replaceChildren();
    if (part === 1) drawElectrons(bench);
    else if (part === 2) drawCutoutBench(bench);
    else if (part === 3) drawPredictBench(bench);
    else drawResults(bench);
  }

  // ---- The task card ----
  function drawTask(focusKey) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const key = focusKey || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-ir-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-ir-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepElectrons(task);
    else if (part === 2) stepCutouts(task);
    else if (part === 3) stepPredict(task);
    else stepExplain(task);
    if (!inside || !key) return;
    const found = task.querySelector('[data-zsa-key="' + key + '"]');
    if (found) found.focus();
  }
  function pairToggle(parent, list, current, done, onPick) {
    const g = el("div", {class: "zsa-ir-toggle", role: "group", "aria-label": t("Elements")}, parent);
    list.forEach(p => {
      const b = button(pairName(p), null, {"aria-pressed": current === p ? "true" : "false", "data-zsa-key": "pair:" + p, class: "zsa-btn zsa-ir-togglebtn"}, g, () => onPick(p));
      if (done(p)) { const m = el("span", {class: "zsa-ir-tick", "aria-hidden": "true"}, b); icon("check", m); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
    });
  }
  // A row with a label, Remove one, the number and Add one. locked: the pair is done, so the count stays.
  function stepper(parent, label, value, keyName, min, max, onChange, locked) {
    const row = el("div", {class: "zsa-ir-stepper", role: "group", "aria-labelledby": "zsa-ir-" + keyName}, parent);
    el("span", {class: "zsa-ir-steplabel", id: "zsa-ir-" + keyName}, row, label);
    button(t("Remove one"), "minus", {class: "zsa-btn zsa-ir-stepbtn", "data-zsa-key": keyName + "-down", "aria-disabled": locked || value <= min ? "true" : null}, row, () => onChange(-1));
    el("span", {class: "zsa-ir-stepval"}, row, String(value));
    button(t("Add one"), "plus", {class: "zsa-btn zsa-ir-stepbtn", "data-zsa-key": keyName + "-up", "aria-disabled": locked || value >= max ? "true" : null}, row, () => onChange(1));
  }
  function nextBox(parent, text, label, key, onClick) {
    const box = el("div", {class: "zsa-ir-done"}, parent);
    el("p", {}, box, text);
    button(label, "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": key}, el("div", {class: "zsa-ir-row"}, box), onClick);
  }
  // Feedback for a formula choice: names the mistake and writes out the charge check.
  function formulaNote(pair, c, withIons) {
    const [mId, xId] = parts(pair), check = model.chargeCheck(pair, c.m, c.x), g = model.gcd(c.m, c.x);
    const ions = withIons ? tc("{metal} forms {cation} and {nonmetal} forms {anion}.", {metal: name(mId), cation: model.ion(mId), nonmetal: name(xId), anion: model.ion(xId)}) + " " : "";
    if (c.key === null) return t("The charges add to zero: {check}.", {check});
    if (c.key === "swap") return ions + t("The subscripts are the wrong way around. Check the charges: {check}.", {check});
    if (c.key === "one") return ions + t("One of each leaves the charges unbalanced: {check}.", {check});
    if (c.key === "unreduced" || c.key === "double") return ions + t("The charges add to zero, but a formula uses the smallest whole-number ratio. Divide both subscripts by {g}.", {g});
    return ions + t("Check the charges: {check}. They must add to zero.", {check});
  }
  function formulaChoices(parent, o) {
    const fs = el("fieldset", {class: "zsa-ir-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const list = model.choices(o.pair).slice().sort((a, b) => a.formula < b.formula ? -1 : 1);
    const locked = !!(o.answer.result && o.answer.result.ok);
    list.forEach(c => {
      const lab = el("label", {class: "zsa-ir-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-ir-" + o.id, value: c.formula, "data-zsa-key": o.id + ":" + c.formula}, lab);
      input.checked = o.answer.value === c.formula;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = c.formula; });
      el("span", {class: "zsa-ir-formula"}, lab, c.formula);
    });
    const row = el("div", {class: "zsa-ir-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer, picked = list.find(c => c.formula === ans.value);
      if (!picked) ans.result = {ok: false, text: t("Pick one answer.")};
      else {
        ans.result = {ok: picked.key === null, text: formulaNote(o.pair, picked, o.withIons)};
        if (!ans.result.ok) ans.tries += 1;
      }
      if (o.onCheck) o.onCheck(ans);
      drawBench(); drawTask(); drawTrack();
      announce(ans.result.text);
      const f = root.querySelector(ans.result.ok ? (o.after || "#zsa-ir-task-title") : '[data-zsa-key="check-' + o.id + '"]');
      if (f) f.focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result, "zsa-ir-fb-" + o.id);
  }

  function stepElectrons(task) {
    const b = current1(), s = b.state, [mId, xId] = parts(pair1);
    el("p", {}, task, t("Metals give their valence electrons to nonmetals. Tap a nonmetal atom to move one electron to it from the metal atom that is giving. Keep going until every metal atom is an ion and every nonmetal atom has 8 valence electrons."));
    pairToggle(task, model.ELECTRON_PAIRS, pair1, p => p1[p].done, p => {
      pair1 = p; drawBench(); drawTask("pair:" + p);
      announce(pairName(p) + ". " + (p1[p].done ? t("Done.") : t("Not done yet.")));
    });
    stepper(task, tc("{metal} atoms", {metal: name(mId)}), b.m, "atoms-m", 1, model.MAX_ATOMS, d => setAtoms("m", d));
    stepper(task, tc("{nonmetal} atoms", {nonmetal: name(xId)}), b.x, "atoms-x", 1, model.MAX_ATOMS, d => setAtoms("x", d));
    const row = el("div", {class: "zsa-ir-row"}, task);
    button(t("Put the electrons back"), "undo", {"data-zsa-key": "reset"}, row, resetElectrons);
    const st = model.status(s);
    if (b.note) feedback(task, b.note, "zsa-ir-note");
    else if (st === "add-nonmetal" || st === "add-metal") feedback(task, {ok: false, text: stuckText(st)}, "zsa-ir-note");
    if (st !== "balanced") return;
    const exact = model.smallest(pair1, b.m, b.x), r = model.ratio(pair1);
    feedback(task, {ok: true, text: exact
      ? t("Balanced. Electrons lost: {n}. Electrons gained: {n}. Every nonmetal ion has an octet, and every metal ion has lost its valence electrons.", {n: model.lost(s)})
      : t("Balanced, with more atoms than you need: {m} to {x} is the same ratio as {rm} to {rx}. A formula uses the smallest whole-number ratio.", {m: b.m, x: b.x, rm: r.m, rx: r.x})}, "zsa-ir-balanced");
    formulaChoices(task, {id: "f1-" + pair1, pair: pair1, answer: b.answer, after: '[data-zsa-key="next"]', withIons: false,
      legend: t("What is the formula of the compound of {metal} and {nonmetal}?", {metal: name(mId), nonmetal: name(xId)}),
      onCheck: ans => { if (ans.result.ok) b.done = true; }});
    if (!b.done) return;
    const nextPair = model.ELECTRON_PAIRS.find(p => !p1[p].done);
    if (nextPair) nextBox(task, t("Done. Electrons lost = electrons gained, so the charges add to zero."), t("Next: {pair}", {pair: pairName(nextPair)}), "next", () => {
      pair1 = nextPair; drawBench(); drawTask(); $("task-title").focus();
      announce(pairName(nextPair) + ".");
    });
    else nextBox(task, t("All four compounds are built. Now try the same idea with cutouts."), t("Go on to {part}", {part: t(PARTS[2])}), "next", () => goPart(2));
  }

  function stepCutouts(task) {
    const s = p2[pair2], [mId, xId] = parts(pair2);
    el("p", {}, task, t("Paper cutouts model the ions. Add cutouts until every tab sits in a notch, using as few pieces as you can. Then check the fit."));
    pairToggle(task, model.CUTOUT_PAIRS, pair2, p => p2[p].done, p => {
      pair2 = p; drawBench(); drawTask("pair:" + p);
      announce(pairName(p) + ". " + (p2[p].done ? t("Done.") : t("Not done yet.")));
    });
    const change = (which, d) => {
      const next = s[which] + d;
      if (next < 1 || next > model.MAX_PIECES || s.done) return;
      s[which] = next; s.result = null;
      drawBench(); drawTask();
      announce(cutoutText(pair2, s.m, s.x));
    };
    stepper(task, tc("{cation} cutouts", {cation: ionName(mId)}) + " (" + model.ion(mId) + ")", s.m, "pieces-m", 1, model.MAX_PIECES, d => change("m", d), s.done);
    stepper(task, tc("{anion} cutouts", {anion: ionName(xId)}) + " (" + model.ion(xId) + ")", s.x, "pieces-x", 1, model.MAX_PIECES, d => change("x", d), s.done);
    if (!s.done) {
      const row = el("div", {class: "zsa-ir-row"}, task);
      button(t("Check the fit"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-fit"}, row, () => {
        const sum = model.total(pair2, s.m, s.x), check = model.chargeCheck(pair2, s.m, s.x);
        if (sum !== 0) s.result = {ok: false, text: sum > 0 ? t("Tabs stick out, so the total charge is positive: {check}. Add an anion cutout or remove a cation cutout.", {check})
          : t("Notches are empty, so the total charge is negative: {check}. Add a cation cutout or remove an anion cutout.", {check})};
        else if (!model.smallest(pair2, s.m, s.x)) { const g = model.gcd(s.m, s.x); s.result = {ok: false, text: t("The edges fit, but you can use fewer pieces. Divide both numbers by {g}: a formula uses the smallest whole-number ratio.", {g})}; }
        else { s.result = {ok: true, text: t("The edges fit with the fewest pieces: {check}. The formula is {formula}.", {check, formula: model.answer(pair2)})}; s.done = true; }
        if (!s.result.ok) s.tries += 1;
        drawBench(); drawTask(); drawTrack();
        announce(s.result.text);
        const f = root.querySelector(s.result.ok ? '[data-zsa-key="next"]' : '[data-zsa-key="check-fit"]');
        if (f) f.focus();
      });
    }
    if (s.result) feedback(task, s.result, "zsa-ir-fb-fit");
    if (!s.done) return;
    const nextPair = model.CUTOUT_PAIRS.find(p => !p2[p].done);
    if (nextPair) nextBox(task, t("Each cutout's charge is its number of tabs or notches. The subscripts count the pieces."), t("Next: {pair}", {pair: pairName(nextPair)}), "next", () => {
      pair2 = nextPair; drawBench(); drawTask(); $("task-title").focus();
      announce(pairName(nextPair) + ".");
    });
    else nextBox(task, t("All four fit. Now predict formulas without building them first."), t("Go on to {part}", {part: t(PARTS[3])}), "next", () => goPart(3));
  }

  // ---- Part 3: predict the formula ----
  function drawPredictBench(bench) {
    const pair = round[item], [mId, xId] = parts(pair), ans = p3[item];
    el("h2", {class: "zsa-ir-benchtitle"}, bench, t("Compound {i} of {n}", {i: item + 1, n: round.length}));
    const cards = el("ul", {class: "zsa-ir-elements"}, bench);
    [mId, xId].forEach(id => {
      const e = model.ELEMENTS[id], li = el("li", {class: "zsa-ir-element"}, cards);
      el("p", {class: "zsa-ir-elsym"}, li, e.symbol);
      el("p", {class: "zsa-ir-elname"}, li, cap(name(id)));
      el("p", {class: "zsa-ir-small"}, li, t("Group {g}", {g: e.group}) + " · " + (e.metal ? t("metal") : t("nonmetal")));
    });
    if (ans.result && ans.result.ok) {
      const r = model.ratio(pair), box = el("div", {class: "zsa-ir-scenebox"}, bench);
      cutouts(box, pair, r.m, r.x, "zsa-ir-answer-title");
      el("p", {class: "zsa-ir-small"}, bench, t("The cutouts for {formula}: {check}.", {formula: model.answer(pair), check: model.chargeCheck(pair, r.m, r.x)}));
    } else el("p", {class: "zsa-ir-small"}, bench, t("Use the group number to predict each ion's charge. The cutouts appear when your formula is right."));
    roundTable(bench);
  }
  function roundTable(parent) {
    const wrap = el("div", {class: "zsa-ir-tablewrap", tabindex: "0", role: "region", "aria-label": t("Your round")}, parent);
    const table = el("table", {class: "zsa-ir-table"}, wrap);
    el("caption", {}, table, t("Your round"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Elements"), t("Formula"), t("First try")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    round.forEach((pair, i) => {
      const a = p3[i], ok = a.result && a.result.ok, row = el("tr", {class: ok ? null : "zsa-ir-notyet"}, body);
      el("th", {scope: "row"}, row, pairName(pair));
      el("td", {}, row, ok ? model.answer(pair) : t("Not done yet"));
      el("td", {}, row, a.first === null ? "" : a.first ? t("Right") : t("Not yet"));
    });
  }
  function stepPredict(task) {
    const pair = round[item], [mId, xId] = parts(pair), ans = p3[item];
    el("p", {}, task, t("Predict each formula from the groups. Every right answer shows its cutouts."));
    formulaChoices(task, {id: "f3-" + item, pair, answer: ans, after: '[data-zsa-key="next"]', withIons: true,
      legend: t("Which formula do {metal} and {nonmetal} form?", {metal: name(mId), nonmetal: name(xId)}),
      onCheck: a => { if (a.first === null && a.value) a.first = a.result.ok; }});
    if (!(ans.result && ans.result.ok)) return;
    const next = p3.findIndex((a, i) => i > item && !(a.result && a.result.ok)), wrap = p3.findIndex(a => !(a.result && a.result.ok));
    const go = next >= 0 ? next : wrap;
    if (go >= 0) nextBox(task, t("{formula}: {check}.", {formula: model.answer(pair), check: model.chargeCheck(pair, model.ratio(pair).m, model.ratio(pair).x)}),
      t("Next compound"), "next", () => { item = go; drawBench(); drawTask(); $("task-title").focus(); announce(t("Compound {i} of {n}", {i: item + 1, n: round.length}) + ": " + pairName(round[item]) + "."); });
    else nextBox(task, t("Round done: {score} of {n} right on the first try.", {score: firstScore(), n: round.length}), t("Go on to {part}", {part: t(PARTS[4])}), "next", () => goPart(4));
  }
  const firstScore = () => p3.filter(a => a.first === true).length;

  // ---- Part 4: claim, evidence and reasoning ----
  const SPEC = {
    claim: {text: w("Aluminum and oxygen form {formula}."), blanks: {formula: [["right", "Al₂O₃"], ["swap", "Al₃O₂"], ["one", "AlO"], ["double", "Al₄O₆"]]}, right: {formula: "right"}},
    evidence: {text: w("Each aluminum atom loses {lose} electrons and each oxygen atom gains {gain}. Two aluminum atoms lose {lost} electrons, and three oxygen atoms gain {gained}."),
      blanks: {lose: [["1", "1"], ["2", "2"], ["3", "3"]], gain: [["1", "1"], ["2", "2"], ["6", "6"]], lost: [["3", "3"], ["5", "5"], ["6", "6"]], gained: [["2", "2"], ["5", "5"], ["6", "6"]]},
      right: {lose: "3", gain: "2", lost: "6", gained: "6"}},
    reasoning: {text: w("Electrons are {moved} from the metal to the nonmetal, so electrons lost must {match} electrons gained. That makes the total charge {sum}: 2(+3) + 3(−2) = 0. The ions stay together because {why}."),
      blanks: {moved: [["transferred", w("transferred")], ["shared", w("shared")]], match: [["equal", w("equal")], ["exceed", w("be more than")]],
        sum: [["zero", w("zero")], ["plus", w("positive")], ["minus", w("negative")]], why: [["opposite", w("opposite charges attract")], ["share", w("the atoms share electrons")], ["like", w("like charges attract")]]},
      right: {moved: "transferred", match: "equal", sum: "zero", why: "opposite"}}
  };
  const BLANK_NAMES = {formula: w("Word bank: formula"), lose: w("Word bank: electrons each aluminum atom loses"), gain: w("Word bank: electrons each oxygen atom gains"),
    lost: w("Word bank: electrons lost in all"), gained: w("Word bank: electrons gained in all"), moved: w("Word bank: how electrons move"),
    match: w("Word bank: lost and gained"), sum: w("Word bank: total charge"), why: w("Word bank: what holds the ions together")};
  const NOTES = {
    claim: w("Two Al³⁺ and three O²⁻ give 2(+3) + 3(−2) = 0. Write the metal first and use the smallest ratio."),
    evidence: {lose: w("Aluminum is in group 13, so each atom gives 3 electrons."), gain: w("Oxygen has 6 valence electrons, so each atom needs 2 more."),
      lost: w("Two atoms that each lose 3 electrons lose 2 × 3 electrons."), gained: w("Three atoms that each gain 2 electrons gain 3 × 2 electrons.")},
    reasoning: {moved: w("In an ionic bond, electrons move from the metal to the nonmetal. They are not shared."), match: w("Every electron a metal atom loses is gained by a nonmetal atom."),
      sum: w("Electrons lost = electrons gained, so the charges cancel."), why: w("The ionic bond is the attraction between positive and negative ions.")}
  };
  const isNumber = text => /^[0-9A-Z]/.test(text);
  function word(section, nameKey, value) {
    const o = value ? SPEC[section].blanks[nameKey].find(x => x[0] === value) : null;
    if (!o) return kit.BLANK;
    return isNumber(o[1]) ? o[1] : t(o[1]);
  }
  function sentence(section, picks) {
    const values = {};
    Object.keys(SPEC[section].blanks).forEach(n => { values[n] = word(section, n, picks[n]); });
    return t(SPEC[section].text, values);
  }
  function judge() {
    const picks = cer.picks, res = {};
    ["claim", "evidence", "reasoning"].forEach(section => {
      const names = Object.keys(SPEC[section].blanks);
      if (names.some(n => !picks[n])) { res[section] = {ok: false, text: t("Fill every blank.")}; return; }
      const off = names.find(n => picks[n] !== SPEC[section].right[n]);
      if (!off) { res[section] = {ok: true}; return; }
      res[section] = {ok: false, text: t(section === "claim" ? NOTES.claim : NOTES[section][off])};
    });
    res.all = res.claim.ok && res.evidence.ok && res.reasoning.ok;
    return res;
  }
  function builder(parent) {
    const picks = cer.picks, res = cer.result || {};
    const box = el("section", {class: "zsa-ir-builder", "aria-labelledby": "zsa-ir-cer-title"}, parent);
    el("h3", {id: "zsa-ir-cer-title"}, box, t("Why is aluminum oxide Al₂O₃?"));
    const choose = (n, v) => { picks[n] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-ir-cer"}, box);
      const h = el("p", {class: "zsa-ir-cer-head"}, sec);
      el("span", {class: "zsa-ir-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-ir-sentence"}, sec, sentence(section, picks));
      if (res[section]) {
        el("span", {class: "zsa-ir-cer-mark zsa-ir-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-ir-cer-note"}, sec, res[section].text);
      }
      Object.keys(SPEC[section].blanks).forEach(n => {
        const options = SPEC[section].blanks[n].map(([v, text]) => [v, isNumber(text) ? text : t(text)]);
        const bank = kit.wordBank(sec, {prefix: "zsa-ir", legend: t(BLANK_NAMES[n]), name: "zsa-ir-cer-" + n, options, value: picks[n], onPick: v => choose(n, v)});
        // Formulas in the chips get true subscripts.
        bank.querySelectorAll(".zsa-ir-chip span").forEach(span => { const text = span.textContent; span.replaceChildren(); rich(span, text); });
      });
    });
    const row = el("div", {class: "zsa-ir-row"}, box);
    const good = t("Strong explanation. Every sentence is supported."), weak = t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(cer.result.all ? good : weak);
      const f = root.querySelector('[data-zsa-key="check-cer"]');
      if (f) f.focus();
    });
    if (cer.result) feedback(box, {ok: cer.result.all, text: cer.result.all ? good : weak}, "zsa-ir-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation for aluminum oxide. Tap a word in each word bank to fill the blanks, then check."));
    builder(task);
    if (!partDone(4)) return;
    const box = el("div", {class: "zsa-ir-done"}, task);
    el("p", {}, box, t("Lewis structures and cutouts show the same rule: electrons lost = electrons gained, so the charges add to zero, and the formula is the smallest whole-number ratio of the ions."));
    el("p", {class: "zsa-ir-small"}, box, t("Write your own explanation on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-ir", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-ir-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(3); });
  }
  function drawResults(bench) {
    el("h2", {class: "zsa-ir-benchtitle"}, bench, t("Your results"));
    const wrap = el("div", {class: "zsa-ir-tablewrap", tabindex: "0", role: "region", "aria-label": t("Your formulas")}, bench);
    const table = el("table", {class: "zsa-ir-table"}, wrap);
    el("caption", {}, table, t("Your formulas"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Part"), t("Elements"), t("Formula"), t("Charge check")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    const row = (n, pair, done) => {
      const r = model.ratio(pair), tr = el("tr", {class: done ? null : "zsa-ir-notyet"}, body);
      el("td", {class: "zsa-ir-num"}, tr, String(n));
      el("th", {scope: "row"}, tr, pairName(pair));
      el("td", {}, tr, done ? model.answer(pair) : t("Not done yet"));
      el("td", {class: "zsa-ir-num"}, tr, done ? model.chargeCheck(pair, r.m, r.x) : "");
    };
    model.ELECTRON_PAIRS.forEach(p => row(1, p, p1[p].done));
    model.CUTOUT_PAIRS.forEach(p => row(2, p, p2[p].done));
    round.forEach((p, i) => row(3, p, !!(p3[i].result && p3[i].result.ok)));
    el("p", {class: "zsa-ir-small"}, bench, t("Aluminum (group 13) forms Al³⁺. Oxygen (group 16) forms O²⁻."));
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Ion Ratio Lab")], [t("Run number (seed)"), String(seed)]];
    model.ELECTRON_PAIRS.forEach(p => rows.push([t("Part 1") + ": " + pairName(p), p1[p].done ? t("{formula}; electrons moved: {n}", {formula: model.answer(p), n: model.electrons(p)}) : kit.BLANK]));
    model.CUTOUT_PAIRS.forEach(p => { const r = model.ratio(p); rows.push([t("Part 2") + ": " + pairName(p), p2[p].done ? model.answer(p) + "; " + model.chargeCheck(p, r.m, r.x) : kit.BLANK]); });
    round.forEach((p, i) => {
      const a = p3[i], ok = a.result && a.result.ok;
      rows.push([t("Part 3") + ": " + pairName(p), ok ? model.answer(p) + "; " + (a.first ? t("right on the first try") : t("not right on the first try")) : kit.BLANK]);
    });
    rows.push([t("Part 3 first-try score"), t("{score} of {n}", {score: firstScore(), n: round.length})]);
    const ok = cer.result && cer.result.all;
    ["claim", "evidence", "reasoning"].forEach(section => rows.push([t("Part 4") + ": " + t(cap(section)), ok ? sentence(section, cer.picks) : kit.BLANK]));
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
    kit.relink(root, i18n, ["zsa-ir-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-ir:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number. setup(q.setup) brings it back if another run is showing and opens the
  // question's part and pair. Work already done is kept. Focus stays on the Set up the lab button. No answer is filled
  // in and no electron is moved.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    if (s.pair && part === 1) pair1 = s.pair;
    if (s.pair && part === 2) pair2 = s.pair;
    render();
  }
  root.addEventListener("zsa-ir:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  clearWork();
  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  // Drag a metal atom onto a nonmetal atom to move an electron (tapping the two atoms in turn still works). The nonmetal atoms
  // glow while you drag; dropping on one picks the metal atom and then that nonmetal, exactly as two taps would.
  (function () {
    if (!document.addEventListener) return;
    var drag = null;
    function zones() { return Array.prototype.slice.call(document.querySelectorAll(".zsa-ir-atombtn--nonmetal")); }
    function at(e) {
      var list = zones();
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) return list[i];
      }
      return null;
    }
    function mark(hot) { zones().forEach(function (z) { z.classList.toggle("zsa-dd-hot", z === hot); }); }
    function end() {
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); window.removeEventListener("blur", up);
      zones().forEach(function (z) { z.classList.remove("zsa-dd-drop", "zsa-dd-hot"); });
      if (drag && drag.ghost) drag.ghost.remove();
      var d = drag; drag = null; return d;
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.ghost) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        var g = document.createElement("div"); g.className = "zsa-dd-ghost"; g.textContent = drag.label; document.body.appendChild(g);
        drag.ghost = g; zones().forEach(function (z) { z.classList.add("zsa-dd-drop"); });
      }
      drag.ghost.style.setProperty("--gx", e.clientX + "px"); drag.ghost.style.setProperty("--gy", e.clientY + "px");
      mark(at(e));
    }
    function up(e) {
      // Another finger's move or up must not steer or end this drag (a window blur has no pointerId and still ends it).
      if (drag && e.pointerId !== undefined && e.pointerId !== drag.id) return;
      var d = drag, target = d && d.ghost && e.type === "pointerup" ? at(e) : null, key = target && target.getAttribute("data-zsa-key");
      end();
      if (d && d.ghost) {
        // The browser still sends its own click after a drag: swallow it so a drop does the step once.
        var swallow = function (ev) { ev.preventDefault(); ev.stopImmediatePropagation(); window.removeEventListener("click", swallow, true); };
        window.addEventListener("click", swallow, true);
        setTimeout(function () { window.removeEventListener("click", swallow, true); }, 120);
      }
      if (key && d.b.isConnected !== false) {
        d.b.click();
        var next = document.querySelector('[data-zsa-key="' + key + '"]');
        if (next) next.click();
      }
    }
    document.addEventListener("pointerdown", function (e) {
      if (drag || e.button > 0 || !e.target || !e.target.closest) return;
      var b = e.target.closest(".zsa-ir-atombtn--metal");
      if (!b) return;
      var cap = b.querySelector(".zsa-ir-atomcap");
      drag = {b: b, x: e.clientX, y: e.clientY, ghost: null, id: e.pointerId, label: cap ? cap.textContent.split(":")[0] : ""};
      document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); window.addEventListener("blur", up);
    });
  }());
  render();
}());
