(function () {
  "use strict";
  // Isotope Sorting Lab: the page. Students weigh about 100 atoms of a made-up element on a balance, sort them into
  // three isotope bins, count each bin, find percent abundance and build the weighted average step by step, then
  // compare with the true value and with bigger samples. All text comes from data.js through shared/zsa-i18n.js
  // (English is the key, Mexican Spanish the value). Nothing is stored or sent. The sample lives in the URL (?seed=)
  // so a reload, a language switch or a teacher's link keeps it.
  const root = document.querySelector('[data-zsa-activity="isotope-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("isotope-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("isotope-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-iso-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/chemistry/unit-1-atomic-structure/average-atomic-mass/";
  const ACTIVITY = "https://activities.zornscience.org/isotope-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-iso-samplebar", "zsa-iso-track", "zsa-iso-bench", "zsa-iso-task", "zsa-iso-live"]);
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
  // Icons drawn with simple paths, always next to a text label and hidden from screen readers.
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    arrow: "M5 12h13M13 6l6 6-6 6",
    back: "M19 12H6M11 6l-6 6 6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    copy: "M9 9h10v11H9zM5 15V4h10",
    undo: "M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
    search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20",
    robot: "M8 8h8a3 3 0 0 1 3 3v6H5v-6a3 3 0 0 1 3-3zM12 4v4M9 13h.01M15 13h.01M3 13v3M21 13v3",
    flag: "M5 21V4h11l-2 4 2 4H5",
    eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    retry: "M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4",
    info: "M12 11v6M12 7.5v.5"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-iso-icon", "aria-hidden": "true", focusable: "false"}, parent);
    if (name === "info") svg("circle", {cx: 12, cy: 12, r: 9, fill: "none", stroke: "currentColor", "stroke-width": 2}, node);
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
  // A translated sentence whose {placeholders} may be DOM nodes (a formula with subscripts).
  function rich(parent, template, values) {
    t(template).split(/(\{\w+\})/).forEach(part => {
      const m = part.match(/^\{(\w+)\}$/);
      if (!m || values[m[1]] === undefined) { if (part) parent.append(document.createTextNode(part)); return; }
      const value = values[m[1]];
      parent.append(typeof value === "string" || typeof value === "number" ? document.createTextNode(String(value)) : value);
    });
    return parent;
  }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const fmtMass = m => m.toFixed(3);
  const fmtPct = v => v.toFixed(2);
  const fmt2 = v => v.toFixed(2);
  const fmt4 = v => v.toFixed(4);
  const thousands = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  // ---- State ----
  let state, s;
  function newSample(seed) {
    s = model.generate(seed);
    state = {
      seed: s.seed, step: 1, reached: 1,
      place: s.atoms.map(() => "tray"), bins: [[], [], []], pan: null, history: [], handSorted: 0, helped: false,
      showWrong: false, openBin: null, reading: null, trayFocus: 0, confirmNew: false,
      counts: ["", "", ""], total: "", countResult: null,
      percents: ["", "", ""], percentResult: null,
      decimals: ["", "", ""], products: ["", "", ""], sum: "", avgResult: null,
      big: [], answers: ["", "", "", ""], shown: [false, false, false, false]
    };
    const url = new URL(location.href);
    url.searchParams.set("seed", String(s.seed));
    history.replaceState(null, "", url.href);
  }
  const elementName = () => t(s.element.key);
  const isoName = i => s.element.symbol + "-" + s.isotopes[i].massNumber;
  const trayAtoms = () => state.place.map((p, k) => p === "tray" ? k : -1).filter(k => k >= 0);
  const sortedCount = () => state.bins.reduce((a, b) => a + b.length, 0);
  const allSorted = () => sortedCount() === s.size;
  const wrongAtoms = () => state.bins.flatMap((list, b) => list.filter(k => s.atoms[k] !== b));
  const atomNo = k => k + 1;

  // ---- Step 1: weigh and sort ----
  function snapshot() {
    state.history.push({place: state.place.slice(), bins: state.bins.map(b => b.slice()), pan: state.pan, handSorted: state.handSorted});
    if (state.history.length > 300) state.history.shift();
  }
  function takeOut(k) {
    const from = state.place[k];
    if (typeof from === "number") state.bins[from] = state.bins[from].filter(x => x !== k);
    if (from === "pan") state.pan = null;
  }
  function settle(k) {
    // The balance reading settles for a moment, as a real balance does (not with reduced motion).
    state.reading = reduced ? k : null;
    if (!reduced) setTimeout(() => { if (state.pan === k) { state.reading = k; renderBalance(); } }, 350);
  }
  function weigh(k, opts) {
    if (state.place[k] === "pan") { announce(t("Atom {n} is on the balance: {mass} amu.", {n: atomNo(k), mass: fmtMass(s.isotopes[s.atoms[k]].mass)})); return; }
    snapshot();
    const displaced = state.pan;
    if (displaced !== null) { takeOut(displaced); state.place[displaced] = "tray"; }
    takeOut(k);
    state.place[k] = "pan"; state.pan = k;
    settle(k);
    renderBench(opts && opts.focus); renderTask();
    const mass = fmtMass(s.isotopes[s.atoms[k]].mass);
    announce(displaced !== null
      ? t("Atom {old} went back to the tray. Atom {n} is on the balance: {mass} amu.", {old: atomNo(displaced), n: atomNo(k), mass})
      : t("Atom {n} is on the balance: {mass} amu.", {n: atomNo(k), mass}));
  }
  function sortTo(b, opts) {
    if (state.pan === null) { announce(t("Put an atom on the balance first.")); return; }
    snapshot();
    const k = state.pan;
    state.pan = null; state.place[k] = b; state.bins[b].push(k); state.handSorted += 1;
    renderBench(opts && opts.focus); renderTask();
    let text = t("Atom {n} ({mass} amu) is in the {iso} bin.", {n: atomNo(k), mass: fmtMass(s.isotopes[s.atoms[k]].mass), iso: isoName(b)});
    if (allSorted()) { text += " " + t("Every atom is sorted. Go on to step 2: Count."); unlock(2); }
    announce(text);
  }
  function undo() {
    const last = state.history.pop();
    if (!last) { announce(t("Nothing to undo.")); return; }
    state.place = last.place; state.bins = last.bins; state.pan = last.pan; state.handSorted = last.handSorted;
    state.reading = state.pan;
    renderBench("undo"); renderTask();
    announce(t("Undone."));
  }
  function sortRest() {
    snapshot();
    state.place.forEach((p, k) => {
      if (p === "tray" || p === "pan") { state.place[k] = s.atoms[k]; state.bins[s.atoms[k]].push(k); }
    });
    state.pan = null; state.helped = true;
    unlock(2);
    renderBench("check-sort"); renderTask();
    announce(t("The rest of the atoms are weighed and sorted. Go on to step 2: Count."));
  }
  function checkSorting() {
    state.showWrong = true;
    const wrong = wrongAtoms();
    renderBench("check-sort"); renderTask();
    if (!sortedCount()) announce(t("No atoms are in the bins yet."));
    else if (!wrong.length) announce(t("All {n} sorted atoms are in the right bin.", {n: sortedCount()}));
    else announce(t(wrong.length === 1 ? "1 atom is in the wrong bin. It is marked with !. Look inside the bins and tap it to weigh it again." : "{n} atoms are in the wrong bin. They are marked with !. Look inside the bins and tap each one to weigh it again.", {n: wrong.length}));
  }
  function unlock(step) { if (state.reached < step) state.reached = step; renderTrack(); }

  // ---- Drag and drop (pointer). Clicks and the keyboard do everything too. ----
  let drag = null, suppressClick = false;
  function startDrag(e, k) {
    if (e.button !== 0 || e.pointerType === "") return;
    drag = {k, x: e.clientX, y: e.clientY, moved: false, ghost: null, over: null, id: e.pointerId, from: e.currentTarget};
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (error) { /* The atom still gets its own events. */ }
    e.currentTarget.addEventListener("pointermove", moveDrag);
    e.currentTarget.addEventListener("pointerup", endDrag);
    e.currentTarget.addEventListener("pointercancel", cancelDrag);
  }
  function moveDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (!drag.moved) { drag.moved = true; drag.ghost = el("div", {class: "zsa-iso-ghost", "aria-hidden": "true"}); root.append(drag.ghost); }
    drag.ghost.style.setProperty("left", e.clientX + "px");
    drag.ghost.style.setProperty("top", e.clientY + "px");
    const target = document.elementFromPoint(e.clientX, e.clientY);
    const zone = target && target.closest ? target.closest("[data-drop]") : null;
    if (drag.over && drag.over !== zone) drag.over.classList.remove("zsa-iso-over");
    drag.over = zone;
    if (zone) zone.classList.add("zsa-iso-over");
  }
  function stopListening(node) {
    node.removeEventListener("pointermove", moveDrag);
    node.removeEventListener("pointerup", endDrag);
    node.removeEventListener("pointercancel", cancelDrag);
  }
  function endDrag(e) {
    if (!drag) return;
    const d = drag; drag = null;
    stopListening(d.from);
    if (d.ghost) d.ghost.remove();
    if (d.over) d.over.classList.remove("zsa-iso-over");
    if (!d.moved) return;
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 0);
    if (!d.over) return;
    const where = d.over.getAttribute("data-drop");
    if (where === "pan") { weigh(d.k); return; }
    const b = Number(where.split(":")[1]);
    if (state.place[d.k] !== "pan") {
      weigh(d.k);
      announce(t("Weigh each atom first. Atom {n} is on the balance now: {mass} amu.", {n: atomNo(d.k), mass: fmtMass(s.isotopes[s.atoms[d.k]].mass)}));
      return;
    }
    sortTo(b);
  }
  function cancelDrag() { if (!drag) return; stopListening(drag.from); if (drag.ghost) drag.ghost.remove(); if (drag.over) drag.over.classList.remove("zsa-iso-over"); drag = null; }

  // ---- Rendering: the sample bar and the track ----
  function renderBar() {
    const bar = $("samplebar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-iso-barinfo"}, bar);
    const symbol = el("span", {class: "zsa-iso-symbol", "aria-hidden": "true"}, info, s.element.symbol);
    symbol.setAttribute("data-symbol", s.element.symbol);
    const words = el("div", {}, info);
    el("p", {class: "zsa-iso-eyebrow"}, words, t("Made-up element"));
    el("h2", {class: "zsa-iso-elname", id: "zsa-iso-element"}, words, t("{name} ({symbol})", {name: cap(elementName()), symbol: s.element.symbol}));
    el("p", {class: "zsa-iso-barmeta"}, words, t("Sample number {seed} · {n} atoms · 3 isotopes", {seed: s.seed, n: s.size}));
    const side = el("div", {class: "zsa-iso-barside"}, bar);
    if (!state.confirmNew) {
      button(t("New sample"), "refresh", {"data-zsa-key": "new"}, side, () => {
        if (state.handSorted || state.helped || state.reached > 1) { state.confirmNew = true; renderBar(); const yes = root.querySelector('[data-zsa-key="new-yes"]'); if (yes) yes.focus(); announce(t("Start a new sample? Your sorting and answers will be cleared.")); }
        else startNew();
      });
    } else {
      el("p", {class: "zsa-iso-confirm", id: "zsa-iso-confirm"}, side, t("Start a new sample? Your sorting and answers will be cleared."));
      button(t("Yes, new sample"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-iso-confirm"}, side, startNew);
      button(t("Keep this sample"), null, {"data-zsa-key": "new-no"}, side, () => { state.confirmNew = false; renderBar(); root.querySelector('[data-zsa-key="new"]').focus(); });
    }
  }
  // On short screens a redraw can put the next focused control a full screen away.
  function restoreFocus(node) {
    node.focus({preventScroll: !matchMedia("(max-height: 480px)").matches});
  }
  function startNew() {
    newSample(kit.freshSeed());
    render();
    announce(t("New sample: {name}, {n} atoms.", {name: elementName(), n: s.size}));
    const first = root.querySelector('[data-zsa-key^="atom:"][tabindex="0"]');
    if (!first) return;
    restoreFocus(first);
    // On a phone the tray is below the screen: bring the focused atom into view for keyboard users.
    const at = first.getBoundingClientRect();
    if (first.matches(":focus-visible") && (at.top < 0 || at.bottom > innerHeight)) first.scrollIntoView({block: "center", behavior: "instant"});
  }
  const STEPS = ["Sort", "Count", "Percent abundance", "Average atomic mass", "Compare", "Reflect"];
  function renderTrack() {
    const track = $("track");
    track.replaceChildren();
    STEPS.forEach((name, i) => {
      const n = i + 1, li = el("li", {}, track);
      const locked = n > state.reached;
      const b = el("button", {type: "button", class: "zsa-iso-trackstep", "data-zsa-key": "step:" + n, "aria-current": n === state.step ? "step" : null, "aria-disabled": locked ? "true" : null}, li);
      el("span", {class: "zsa-iso-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(name));
      if (n < state.reached || (n === 6 && state.answers.every(a => a.trim().length >= 20))) {
        const done = el("span", {class: "zsa-iso-trackdone"}, b); icon("check", done); el("span", {class: "zsa-sr-only"}, done, t("(done)"));
      }
      if (locked) el("span", {class: "zsa-sr-only"}, b, t("(locked)"));
      b.addEventListener("click", () => {
        if (locked) { announce(t("Finish step {n} first.", {n: state.reached})); return; }
        goTo(n);
      });
    });
  }
  function goTo(n, opts) {
    state.step = n;
    if (n > 2) state.openBin = null;
    layoutOrder();
    renderTrack(); renderBench(); renderTask();
    const h = $("task-title");
    if (h && !(opts && opts.keepFocus)) { h.focus({preventScroll: true}); if (matchMedia("(max-width: 959px)").matches) h.scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"}); }
    announce(t("Step {n}: {name}", {n, name: t(STEPS[n - 1])}));
  }

  // ---- Rendering: the bench (tray, balance, bins) ----
  let pendingFocus = null;
  function renderBench(focusKey) {
    const bench = $("bench");
    const active = document.activeElement && bench.contains(document.activeElement) ? document.activeElement.getAttribute("data-zsa-key") : null;
    bench.replaceChildren();
    // The station stays pinned while sorting when there is room for the tray below it.
    const station = el("div", {class: "zsa-iso-station" + (state.step === 1 && trayAtoms().length ? " zsa-iso-station--sticky" : "")}, bench);
    renderBalanceInto(station);
    renderPutButtons(station);
    renderTray(bench);
    renderBins(bench);
    // Keep the keyboard where the student was: the next atom in the tray, the same bin button, or a named control.
    let key = focusKey || active;
    if (key && key.startsWith("atom:") && !bench.querySelector('[data-zsa-key="' + key + '"]')) key = "tray";
    if (key === "tray") { const next = bench.querySelector('[data-zsa-key^="atom:"][tabindex="0"]'); key = next ? next.getAttribute("data-zsa-key") : "bin:0"; }
    if (key && key.startsWith("inbin:") && !bench.querySelector('[data-zsa-key="' + key + '"]')) key = state.openBin !== null ? "look:" + state.openBin : "tray";
    pendingFocus = key;
    if (key && focusKey !== false) {
      const node = root.querySelector('[data-zsa-key="' + key + '"]');
      if (node && (active || focusKey)) restoreFocus(node);
    }
  }
  function atomDot(parent, cls) {
    const dot = svg("svg", {viewBox: "0 0 40 40", class: "zsa-iso-atomsvg " + (cls || ""), "aria-hidden": "true", focusable: "false"}, parent);
    svg("circle", {cx: 20, cy: 20, r: 15, class: "zsa-iso-atom-body"}, dot);
    svg("circle", {cx: 15, cy: 15, r: 5, class: "zsa-iso-atom-shine"}, dot);
    return dot;
  }
  function renderTray(parent) {
    const sec = el("section", {class: "zsa-iso-tray", "aria-labelledby": "zsa-iso-tray-title"}, parent);
    const left = trayAtoms();
    el("h3", {id: "zsa-iso-tray-title"}, sec, t("Sample tray"));
    el("p", {class: "zsa-iso-small"}, sec, left.length ? t("{n} atoms left to weigh. Tap one to put it on the balance.", {n: left.length}) : t("The tray is empty."));
    if (!left.length) return;
    const grid = el("div", {class: "zsa-iso-traygrid", role: "group", "aria-label": t("Sample tray"), "data-drop": "tray"}, sec);
    if (left.length && !left.includes(state.trayFocus)) state.trayFocus = left.find(k => k > state.trayFocus) !== undefined ? left.find(k => k > state.trayFocus) : left[0];
    s.atoms.forEach((iso, k) => {
      if (state.place[k] !== "tray") { el("span", {class: "zsa-iso-slot", "aria-hidden": "true"}, grid); return; }
      const b = el("button", {type: "button", class: "zsa-iso-atom", "data-zsa-key": "atom:" + k, tabindex: k === state.trayFocus ? "0" : "-1", "aria-label": t("Atom {n}, not weighed yet", {n: atomNo(k)})}, grid);
      atomDot(b);
      b.addEventListener("click", () => { if (suppressClick) return; state.trayFocus = k; weigh(k, {focus: "tray"}); });
      b.addEventListener("pointerdown", e => startDrag(e, k));
      b.addEventListener("focus", () => { state.trayFocus = k; });
      b.addEventListener("keydown", e => trayKeys(e, k, grid));
    });
  }
  // Arrow keys move between the atoms left in the tray (a roving tab stop), by position on the screen.
  function trayKeys(e, k, grid) {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const atoms = Array.from(grid.querySelectorAll(".zsa-iso-atom"));
    const here = e.currentTarget, i = atoms.indexOf(here);
    let next = null;
    if (e.key === "Home") next = atoms[0];
    else if (e.key === "End") next = atoms[atoms.length - 1];
    else if (e.key === "ArrowRight") next = atoms[Math.min(atoms.length - 1, i + 1)];
    else if (e.key === "ArrowLeft") next = atoms[Math.max(0, i - 1)];
    else {
      const r = here.getBoundingClientRect(), cx = r.left + r.width / 2;
      const rows = atoms.map(a => ({a, rect: a.getBoundingClientRect()}))
        .filter(o => e.key === "ArrowDown" ? o.rect.top > r.top + 4 : o.rect.top < r.top - 4);
      if (rows.length) {
        const rowTop = e.key === "ArrowDown" ? Math.min.apply(null, rows.map(o => o.rect.top)) : Math.max.apply(null, rows.map(o => o.rect.top));
        const row = rows.filter(o => Math.abs(o.rect.top - rowTop) < 4);
        row.sort((p, q) => Math.abs(p.rect.left + p.rect.width / 2 - cx) - Math.abs(q.rect.left + q.rect.width / 2 - cx));
        next = row[0].a;
      }
    }
    if (!next || next === here) return;
    atoms.forEach(a => a.setAttribute("tabindex", "-1"));
    next.setAttribute("tabindex", "0");
    next.focus();
  }
  // One button per isotope bin, next to the balance: the bin's name, its mass and the key that sorts into it.
  function renderPutButtons(parent) {
    const sec = el("section", {class: "zsa-iso-put", "aria-labelledby": "zsa-iso-put-title"}, parent);
    el("h3", {id: "zsa-iso-put-title"}, sec, t("Put it in a bin"));
    const row = el("div", {class: "zsa-iso-putrow"}, sec);
    s.isotopes.forEach((iso, b) => {
      const put = el("button", {type: "button", class: "zsa-iso-binbtn", "data-zsa-key": "bin:" + b, "data-drop": "bin:" + b, "aria-keyshortcuts": String(b + 1)}, row);
      el("span", {class: "zsa-iso-binname"}, put, isoName(b));
      el("span", {class: "zsa-iso-binmass"}, put, fmtMass(iso.mass) + " amu");
      el("span", {class: "zsa-iso-binput"}, put, t("key {n}", {n: b + 1}));
      put.addEventListener("click", () => sortTo(b, {focus: state.step === 1 && trayAtoms().length ? "tray" : "bin:" + b}));
    });
  }
  function renderBalanceInto(parent) {
    const sec = el("section", {class: "zsa-iso-balance", "aria-labelledby": "zsa-iso-balance-title"}, parent);
    el("h3", {id: "zsa-iso-balance-title"}, sec, t("Balance"));
    const wrap = el("div", {class: "zsa-iso-scale", id: "zsa-iso-scale", "data-drop": "pan"}, sec);
    renderBalanceParts(wrap);
  }
  function renderBalance() { const wrap = $("scale"); if (wrap) { wrap.replaceChildren(); renderBalanceParts(wrap); } }
  function renderBalanceParts(wrap) {
    const pan = el("div", {class: "zsa-iso-pan"}, wrap);
    if (state.pan !== null) {
      const k = state.pan;
      const b = el("button", {type: "button", class: "zsa-iso-atom zsa-iso-atom--pan", "data-zsa-key": "pan", "aria-label": t("Atom {n} on the balance", {n: atomNo(k)})}, pan);
      atomDot(b);
      b.addEventListener("click", () => { if (suppressClick) return; announce(t("Atom {n} is on the balance: {mass} amu.", {n: atomNo(k), mass: fmtMass(s.isotopes[s.atoms[k]].mass)})); });
      b.addEventListener("pointerdown", e => startDrag(e, k));
    }
    const display = el("div", {class: "zsa-iso-display"}, wrap);
    const settled = state.pan !== null && state.reading === state.pan;
    const value = state.pan === null ? "0.000" : settled ? fmtMass(s.isotopes[s.atoms[state.pan]].mass) : "-.---";
    el("span", {class: "zsa-iso-readout", id: "zsa-iso-reading", "data-settled": settled ? "true" : "false"}, display, value);
    el("span", {class: "zsa-iso-unit"}, display, "amu");
    el("p", {class: "zsa-iso-small zsa-iso-balnote"}, wrap, state.pan === null ? t("Put an atom on the pan.") : t("Atom {n}. Now tap the bin with the same mass.", {n: atomNo(state.pan)}));
  }
  function renderBins(parent) {
    const sec = el("section", {class: "zsa-iso-binsec", "aria-labelledby": "zsa-iso-bins-title"}, parent);
    el("h3", {id: "zsa-iso-bins-title"}, sec, t("Isotope bins"));
    el("p", {class: "zsa-iso-small"}, sec, t("Each bin holds one isotope. Atoms sit in rows of 10 so they are easy to count."));
    const row = el("div", {class: "zsa-iso-bins"}, sec);
    const wrongSet = new Set(state.showWrong ? wrongAtoms() : []);
    s.isotopes.forEach((iso, b) => {
      const bin = el("div", {class: "zsa-iso-bin", "data-drop": "bin:" + b}, row);
      const head = el("p", {class: "zsa-iso-binhead"}, bin);
      el("span", {class: "zsa-iso-binname"}, head, isoName(b));
      el("span", {class: "zsa-iso-binmass"}, head, fmtMass(iso.mass) + " amu");
      const dots = el("div", {class: "zsa-iso-dots", "aria-hidden": "true"}, bin);
      for (let r = 0; r < state.bins[b].length; r += 10) {
        const line = el("div", {class: "zsa-iso-dotrow"}, dots);
        state.bins[b].slice(r, r + 10).forEach(k => el("span", {class: "zsa-iso-dot" + (wrongSet.has(k) ? " zsa-iso-dot--wrong" : "")}, line, wrongSet.has(k) ? "!" : ""));
      }
      const look = button(state.openBin === b ? t("Close") : t("Look inside"), "eye", {class: "zsa-btn zsa-iso-look", "data-zsa-key": "look:" + b, "aria-expanded": state.openBin === b ? "true" : "false", "aria-controls": "zsa-iso-inside"}, bin, () => {
        state.openBin = state.openBin === b ? null : b;
        renderBench("look:" + b);
      });
      look.setAttribute("aria-label", t(state.openBin === b ? "Close the {iso} bin" : "Look inside the {iso} bin", {iso: isoName(b)}));
    });
    const inside = el("div", {class: "zsa-iso-inside", id: "zsa-iso-inside"}, sec);
    if (state.openBin !== null) {
      const b = state.openBin, list = state.bins[b];
      el("h4", {}, inside, t("Inside the {iso} bin", {iso: isoName(b)}));
      if (!list.length) el("p", {class: "zsa-iso-small"}, inside, t("This bin is empty."));
      else {
        el("p", {class: "zsa-iso-small"}, inside, t("Each atom shows the mass it had on the balance. Tap an atom to weigh it again and move it."));
        const ul = el("ul", {class: "zsa-iso-insidelist", "aria-label": t("Atoms in the {iso} bin", {iso: isoName(b)})}, inside);
        list.forEach(k => {
          const li = el("li", {}, ul);
          const wrong = wrongSet.has(k);
          const btn = el("button", {type: "button", class: "zsa-iso-inbin" + (wrong ? " zsa-iso-inbin--wrong" : ""), "data-zsa-key": "inbin:" + k}, li);
          if (wrong) el("span", {class: "zsa-iso-flag", "aria-hidden": "true"}, btn, "!");
          el("span", {}, btn, t("Atom {n}", {n: atomNo(k)}));
          el("span", {class: "zsa-iso-inbinmass"}, btn, fmtMass(s.isotopes[s.atoms[k]].mass) + " amu");
          if (wrong) el("span", {class: "zsa-sr-only"}, btn, " " + t("(in the wrong bin)"));
          btn.addEventListener("click", () => weigh(k, {focus: "inbin:" + k}));
          btn.addEventListener("pointerdown", e => startDrag(e, k));
        });
      }
    }
  }

  // ---- Rendering: the task card for the current step ----
  function renderTask() {
    const task = $("task");
    const keep = document.activeElement && task.contains(document.activeElement) ? document.activeElement.getAttribute("data-zsa-key") : null;
    task.replaceChildren();
    el("p", {class: "zsa-iso-eyebrow"}, task, t("Step {n} of 6", {n: state.step}));
    el("h2", {id: "zsa-iso-task-title", tabindex: "-1"}, task, t(["Step 1. Weigh and sort", "Step 2. Count each isotope", "Step 3. Percent abundance", "Step 4. Average atomic mass", "Step 5. Compare with the true value", "Step 6. Reflect"][state.step - 1]));
    [stepSort, stepCount, stepPercent, stepAverage, stepCompare, stepReflect][state.step - 1](task);
    if (keep) { const node = task.querySelector('[data-zsa-key="' + keep + '"]'); if (node) restoreFocus(node); }
  }
  function nextButton(parent, step, label) {
    const row = el("div", {class: "zsa-iso-row"}, parent);
    button(t(label), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next:" + step}, row, () => { unlock(step); goTo(step); });
    return row;
  }
  function feedback(parent, ok, text, id) {
    const p = el("p", {class: "zsa-iso-fb zsa-iso-fb--" + (ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-iso-fbmark", "aria-hidden": "true"}, p, ok ? "✓" : "↻");
    el("span", {class: "zsa-sr-only"}, p, t(ok ? "(correct)" : "(try again)") + " ");
    el("span", {}, p, text);
    return p;
  }

  function stepSort(task) {
    el("p", {}, task, t("Every atom of {name} looks the same, but the three isotopes have different masses. Find out which isotope each atom is.", {name: elementName()}));
    const ol = el("ol", {class: "zsa-iso-steps"}, task);
    el("li", {}, ol, t("Tap an atom in the tray to put it on the balance."));
    el("li", {}, ol, t("Read its mass, then tap the bin with the same mass."));
    el("li", {}, ol, t("Repeat until the tray is empty. You can also drag atoms to the balance and the bins."));
    el("p", {class: "zsa-iso-small"}, task, t("Keyboard: arrow keys move in the tray, Enter weighs an atom, and 1, 2 or 3 puts it in a bin."));
    const done = sortedCount();
    const prog = el("div", {class: "zsa-iso-progress"}, task);
    el("p", {}, prog, t("{n} of {total} atoms sorted", {n: done, total: s.size}));
    const bar = svg("svg", {viewBox: "0 0 100 8", class: "zsa-iso-progressbar", "aria-hidden": "true", focusable: "false", preserveAspectRatio: "none"}, prog);
    svg("rect", {x: 0, y: 0, width: 100, height: 8, rx: 4, class: "zsa-iso-progress-bg"}, bar);
    svg("rect", {x: 0, y: 0, width: (done / s.size * 100).toFixed(2), height: 8, rx: 4, class: "zsa-iso-progress-fill"}, bar);
    const row = el("div", {class: "zsa-iso-row"}, task);
    button(t("Undo"), "undo", {"data-zsa-key": "undo", "aria-disabled": state.history.length ? null : "true"}, row, () => { if (state.history.length) undo(); else announce(t("Nothing to undo.")); });
    button(t("Check my sorting"), "search", {"data-zsa-key": "check-sort"}, row, checkSorting);
    if (state.showWrong && done) {
      const wrong = wrongAtoms().length;
      feedback(task, !wrong, wrong ? t(wrong === 1 ? "1 atom is in the wrong bin. Open the bins with Look inside: the atom marked ! does not match its bin. Tap it to weigh it again." : "{n} atoms are in the wrong bin. Open the bins with Look inside: atoms marked ! do not match their bin. Tap each one to weigh it again.", {n: wrong}) : t("All {n} sorted atoms are in the right bin.", {n: done}));
    }
    if (trayAtoms().length && state.handSorted >= model.HAND_SORTS) {
      const help = el("div", {class: "zsa-iso-help"}, task);
      el("p", {class: "zsa-iso-small"}, help, t("You have sorted {n} atoms by hand, so you know how it works. You can let the lab finish the rest. It does not fix atoms already in the wrong bin.", {n: state.handSorted}));
      button(t("Sort the rest for me"), "robot", {"data-zsa-key": "sort-rest"}, help, sortRest);
    } else if (trayAtoms().length) {
      el("p", {class: "zsa-iso-small"}, task, t("After you sort {n} atoms by hand, you can let the lab sort the rest.", {n: model.HAND_SORTS}));
    }
    if (allSorted()) {
      feedback(task, true, t("Every atom is in a bin."));
      nextButton(task, 2, "Next: count each isotope");
    }
  }

  function intOrNull(text) { const v = String(text).trim(); return /^\d+$/.test(v) ? Number(v) : null; }
  function field(parent, o) {
    const wrap = el("div", {class: "zsa-iso-field"}, parent);
    el("label", {for: o.id}, wrap, o.label);
    const input = el("input", {type: "text", id: o.id, inputmode: o.mode || "decimal", autocomplete: "off", spellcheck: "false", class: "zsa-iso-input", "data-zsa-key": o.key, "aria-invalid": o.result && !o.result.ok ? "true" : null, "aria-describedby": o.result ? o.id + "-fb" : null}, wrap);
    input.value = o.value;
    input.addEventListener("input", () => o.onInput(input.value));
    input.addEventListener("keydown", e => { if (e.key === "Enter" && o.onEnter) { e.preventDefault(); o.onEnter(); } });
    if (o.unit) el("span", {class: "zsa-iso-unitlabel", "aria-hidden": "true"}, wrap, o.unit);
    if (o.result) feedback(wrap, o.result.ok, o.result.text, o.id + "-fb");
    return input;
  }
  // Isotope card heading: hyphen notation, mass and (from step 3) the count.
  function isoCard(parent, i, extra) {
    const card = el("fieldset", {class: "zsa-iso-card"}, parent);
    const legend = el("legend", {}, card);
    el("span", {class: "zsa-iso-cardname"}, legend, isoName(i));
    el("span", {class: "zsa-iso-cardmass"}, legend, fmtMass(s.isotopes[i].mass) + " amu");
    if (extra) el("p", {class: "zsa-iso-cardextra"}, card, extra);
    return card;
  }
  const MSG = {
    "count-empty": () => t("Type a whole number."),
    "count-ok": () => t("Right."),
    "count-bins-wrong": () => t("This matches your bin, but some atoms are in the wrong bin. Go back to step 1 and press Check my sorting."),
    "count-recount-close": v => t("Close. Recount the {iso} bin: count the full rows of 10, then the extra atoms.", v),
    "count-recount": v => t("Recount the {iso} bin. Each full row has 10 atoms.", v),
    "total-empty": () => t("Type the total number of atoms."),
    "total-ok": () => t("Right."),
    "total-add": () => t("Add your three counts to get the total."),
    "total-wrong": () => t("The total is every atom in your sample. Fix your counts, then add them."),
    "percent-empty": () => t("Type the percent, like 35.58."),
    "percent-ok": () => t("Right."),
    "percent-truncated": () => t("Round, don't cut off. If the third decimal place is 5 or more, round up."),
    "percent-round": () => t("Close. Keep 2 decimal places, like 35.58%."),
    "percent-close": v => t("Close, but not quite. Divide again: {count} ÷ {total} × 100.", v),
    "percent-decimal": () => t("That is a decimal. Multiply by 100 to make it a percent."),
    "percent-count": v => t("That is the count. Divide by the total number of atoms ({total}), then multiply by 100.", v),
    "percent-flipped": () => t("Divide the other way: the count of this isotope ÷ the total."),
    "percent-row": () => t("That is the percent for another isotope. Use the count for this isotope."),
    "percent-wrong": v => t("Percent abundance = count ÷ total × 100. Try {count} ÷ {total} × 100.", v),
    "decimal-empty": () => t("Type the decimal, like 0.3558."),
    "decimal-ok": () => t("Right."),
    "decimal-percent": () => t("That is still a percent. Divide by 100: move the decimal point 2 places to the left."),
    "decimal-places": () => t("Move the decimal point exactly 2 places to the left."),
    "decimal-round": () => t("Keep every digit of your percent. For example, 35.58% becomes 0.3558."),
    "decimal-wrong": () => t("Divide your percent by 100."),
    "product-empty": () => t("Multiply the mass by the decimal abundance."),
    "product-ok": () => t("Right."),
    "product-percent": () => t("Use the decimal abundance, not the percent. This answer is 100 times too big."),
    "product-mass-number": v => t("Use the isotope's mass ({mass} amu), not its mass number ({massNumber}).", v),
    "product-count": () => t("Multiply by the decimal abundance, not by the count."),
    "product-round": () => t("Close. Keep at least 4 significant figures."),
    "product-wrong": v => t("Multiply {mass} amu × {decimal}.", v),
    "sum-empty": () => t("Add your three products."),
    "sum-ok": () => t("Right."),
    "sum-many-places": v => t("Right. Now round to 2 decimal places: {rounded} amu.", v),
    "sum-few-places": () => t("Right value, but keep 2 decimal places. A sum keeps as many decimal places as the term with the fewest."),
    "sum-round": () => t("Close. Add the three products again and round to 2 decimal places."),
    "sum-simple": () => t("That is a simple average. It treats the three isotopes as if they were equally common. Add the products instead."),
    "sum-percent": () => t("That is about 100 times too big. Did you multiply by percents instead of decimals?"),
    "sum-range": () => t("An average must fall between the lightest and the heaviest isotope masses. Add the three products."),
    "sum-add": () => t("Add the three numbers in the Mass × decimal boxes.")
  };
  // Feedback keeps how to write its text, not the text, so a language switch rewrites it in the new language.
  function result(r, values) { return r ? {ok: r.ok, get text() { return MSG[r.key](values || {}); }} : null; }

  function stepCount(task) {
    el("p", {}, task, t("Count the atoms in each bin. Then add the counts to get the total."));
    el("p", {class: "zsa-iso-small"}, task, t("Tip: count the full rows of 10, then the extra atoms."));
    const grid = el("div", {class: "zsa-iso-cards"}, task);
    const r = state.countResult;
    s.isotopes.forEach((iso, i) => {
      const card = isoCard(grid, i);
      field(card, {id: "zsa-iso-count-" + i, key: "count:" + i, label: t("Number of atoms"), mode: "numeric", value: state.counts[i],
        result: r ? result(r.rows[i], {iso: isoName(i)}) : null, onInput: v => { state.counts[i] = v; }, onEnter: checkCounts});
    });
    const tot = el("div", {class: "zsa-iso-total"}, task);
    field(tot, {id: "zsa-iso-total", key: "total", label: t("Total atoms in the sample"), mode: "numeric", value: state.total,
      result: r ? result(r.total) : null, onInput: v => { state.total = v; }, onEnter: checkCounts});
    const row = el("div", {class: "zsa-iso-row"}, task);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-counts"}, row, checkCounts);
    if (r && r.ok) {
      feedback(task, true, t("Your counts are right. Every atom is counted once."));
      nextButton(task, 3, "Next: percent abundance");
    }
  }
  function checkCounts() {
    const typed = {counts: state.counts.map(intOrNull), total: intOrNull(state.total)};
    state.countResult = model.judgeCounts(s, typed, state.bins.map(b => b.length), wrongAtoms().length);
    if (state.countResult.ok) unlock(3);
    renderTask();
    const right = state.countResult.rows.filter(x => x.ok).length + (state.countResult.total.ok ? 1 : 0);
    announce(state.countResult.ok ? t("All counts are right.") : t("{n} of 4 boxes are right. Read the hints under the boxes.", {n: right}));
    focusFirstWrong();
  }
  function focusFirstWrong() {
    const bad = $("task").querySelector('[aria-invalid="true"]');
    if (bad) bad.focus();
  }

  function stepPercent(task) {
    const formula = el("p", {class: "zsa-iso-formula"}, task);
    rich(formula, "Percent abundance = {count} ÷ {total} × 100", {count: t("count"), total: t("total")});
    el("p", {class: "zsa-iso-small"}, task, t("Round each percent to 2 decimal places, like 35.58%."));
    const grid = el("div", {class: "zsa-iso-cards"}, task);
    const r = state.percentResult;
    s.isotopes.forEach((iso, i) => {
      const card = isoCard(grid, i, t("{count} of {total} atoms", {count: s.counts[i], total: s.size}));
      field(card, {id: "zsa-iso-pct-" + i, key: "pct:" + i, label: t("Percent abundance"), unit: "%", value: state.percents[i],
        result: r ? result(r[i], {count: s.counts[i], total: s.size}) : null, onInput: v => { state.percents[i] = v; }, onEnter: checkPercents});
    });
    const row = el("div", {class: "zsa-iso-row"}, task);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-percents"}, row, checkPercents);
    if (r && r.every(x => x.ok)) {
      const sum = model.percentSum(r.map(x => x.value));
      feedback(task, true, sum === 100 ? t("Your percents add up to {sum}%. Every atom is one isotope or another, so the abundances add up to 100%.", {sum: fmtPct(sum)})
        : t("Your percents add up to {sum}%. That is 100% except for rounding: each percent was rounded a little up or down.", {sum: fmtPct(sum)}));
      nextButton(task, 4, "Next: average atomic mass");
    }
  }
  function checkPercents() {
    state.percentResult = s.isotopes.map((iso, i) => model.judgePercent(s, i, state.percents[i]));
    const ok = state.percentResult.every(x => x.ok);
    if (ok) unlock(4);
    renderTask();
    announce(ok ? t("All three percents are right.") : t("{n} of 3 percents are right. Read the hints under the boxes.", {n: state.percentResult.filter(x => x.ok).length}));
    focusFirstWrong();
  }
  const percentValue = i => state.percentResult[i].value;

  function stepAverage(task) {
    const formula = el("p", {class: "zsa-iso-formula"}, task);
    const sub = n => { const span = el("span"); span.append(document.createTextNode(t("mass"))); el("sub", {}, span, String(n)); return span; };
    const ab = n => { const span = el("span"); span.append(document.createTextNode(t("abundance"))); el("sub", {}, span, String(n)); return span; };
    rich(formula, "Average atomic mass = ({m1} × {a1}) + ({m2} × {a2}) + ({m3} × {a3})", {m1: sub(1), a1: ab(1), m2: sub(2), a2: ab(2), m3: sub(3), a3: ab(3)});
    const ol = el("ol", {class: "zsa-iso-steps"}, task);
    el("li", {}, ol, t("Change each percent to a decimal: divide by 100."));
    el("li", {}, ol, t("Multiply each isotope's mass by its decimal abundance. Keep at least 4 significant figures."));
    el("li", {}, ol, t("Add the three products. Round the answer to 2 decimal places."));
    const r = state.avgResult;
    const grid = el("div", {class: "zsa-iso-cards"}, task);
    s.isotopes.forEach((iso, i) => {
      const card = isoCard(grid, i, t("Percent abundance: {p}%", {p: fmtPct(percentValue(i))}));
      field(card, {id: "zsa-iso-dec-" + i, key: "dec:" + i, label: t("Decimal abundance"), value: state.decimals[i],
        result: r ? result(r.decimals[i]) : null, onInput: v => { state.decimals[i] = v; }, onEnter: checkAverage});
      const decimal = r && r.decimals[i].ok ? r.decimals[i].value : percentValue(i) / 100;
      field(card, {id: "zsa-iso-prod-" + i, key: "prod:" + i, label: t("Mass × decimal"), unit: "amu", value: state.products[i],
        result: r ? result(r.products[i], {mass: fmtMass(iso.mass), massNumber: iso.massNumber, decimal: String(model.round(decimal, 6))}) : null,
        onInput: v => { state.products[i] = v; }, onEnter: checkAverage});
    });
    // The work so far, written out like the worked examples.
    const work = el("p", {class: "zsa-iso-work", "aria-live": "off"}, task);
    const parts = s.isotopes.map((iso, i) => "(" + fmtMass(iso.mass) + " × " + (r && r.decimals[i].ok ? state.decimals[i].trim() : "____") + ")");
    work.textContent = t("Your setup: {setup}", {setup: parts.join(" + ")});
    const sumWrap = el("div", {class: "zsa-iso-total"}, task);
    field(sumWrap, {id: "zsa-iso-sum", key: "sum", label: t("Average atomic mass"), unit: "amu", value: state.sum,
      result: r ? result(r.sum, {rounded: r.sum.rounded !== undefined ? fmt2(r.sum.rounded) : ""}) : null, onInput: v => { state.sum = v; }, onEnter: checkAverage});
    const row = el("div", {class: "zsa-iso-row"}, task);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-average"}, row, checkAverage);
    const why = el("details", {class: "zsa-iso-why"}, task);
    el("summary", {}, why, t("Why 2 decimal places?"));
    el("p", {}, why, t("Each mass has 5 significant figures and each percent has 4 (3 when it is under 10%). A product keeps as many significant figures as the factor with the fewest. Your largest product is over 10, so it keeps 2 decimal places. A sum keeps as many decimal places as the term with the fewest, so the answer has 2 decimal places."));
    if (r && r.ok) {
      feedback(task, true, t("Your average atomic mass is {avg} amu.", {avg: fmt2(answerValue())}));
      nextButton(task, 5, "Next: compare with the true value");
    }
  }
  function checkAverage() {
    const decimals = s.isotopes.map((iso, i) => model.judgeDecimal(percentValue(i), state.decimals[i]));
    const products = s.isotopes.map((iso, i) => model.judgeProduct(iso, decimals[i].ok ? decimals[i].value : percentValue(i) / 100, percentValue(i), s.counts[i], state.products[i]));
    const values = products.map((p, i) => p.ok ? p.value : s.isotopes[i].mass * percentValue(i) / 100);
    const sum = model.judgeSum(s.isotopes, values, state.sum);
    state.avgResult = {decimals, products, sum, ok: decimals.every(x => x.ok) && products.every(x => x.ok) && sum.ok};
    if (state.avgResult.ok) unlock(5);
    renderTask();
    const right = decimals.filter(x => x.ok).length + products.filter(x => x.ok).length + (sum.ok ? 1 : 0);
    announce(state.avgResult.ok ? t("Your average atomic mass is {avg} amu.", {avg: fmt2(answerValue())}) : t("{n} of 7 boxes are right. Read the hints under the boxes.", {n: right}));
    focusFirstWrong();
  }
  const answerValue = () => model.round(state.avgResult.sum.value, 2);

  function stepCompare(task) {
    const answer = answerValue(), verdict = model.judgeFinal(s, answer);
    const box = el("dl", {class: "zsa-iso-compare"}, task);
    const pair = (term, value, cls) => { const d = el("div", {class: cls || ""}, box); el("dt", {}, d, term); el("dd", {}, d, value); };
    pair(t("Your answer"), fmt2(answer) + " amu");
    pair(t("True value for your sample"), fmt4(verdict.truth) + " amu", "zsa-iso-truth");
    pair(t("Difference"), Math.abs(verdict.diff).toFixed(4) + " amu");
    feedback(task, verdict.ok, verdict.ok
      ? t("Your answer matches the true value. The check allows 0.03 amu for rounding, and you are within it.")
      : t("Your answer is more than 0.03 amu from the true value. Look for a rounding or adding mistake in step 4."));
    el("p", {class: "zsa-iso-small"}, task, t("The true value is the exact average mass of all {n} atoms in your sample: the total mass of the atoms ÷ the number of atoms. Rounding your percents and products makes a tiny difference, so your answer can be off in the last decimal place.", {n: s.size}));
    el("h3", {}, task, t("Your sample and the periodic table"));
    el("p", {}, task, t("On a periodic table, {name} would show an atomic mass of {pt} amu. That value comes from a huge number of atoms. Your sample of {n} atoms gave {avg} amu.", {name: elementName(), pt: fmt2(s.periodicValue), n: s.size, avg: fmt2(answer)}));
    numberLine(task, answer);
    el("h3", {}, task, t("What if you sorted more atoms?"));
    el("p", {}, task, t("Let the lab robot weigh and sort bigger samples of {name}. Compare each average with the periodic table value.", {name: elementName()}));
    const row = el("div", {class: "zsa-iso-row"}, task);
    model.BIG_SAMPLES.forEach(n => {
      const has = state.big.includes(n);
      button(t("Sort {n} atoms", {n: thousands(n)}), "robot", {"data-zsa-key": "big:" + n, "aria-disabled": has ? "true" : null}, row, () => {
        if (state.big.includes(n)) return;
        state.big.push(n); state.big.sort((a, b) => a - b);
        renderTask();
        const b = model.bigSample(s, n);
        announce(t("The robot sorted {n} atoms. Average atomic mass: {avg} amu.", {n: thousands(n), avg: fmt2(b.average)}));
      });
    });
    bigTable(task, answer);
    nextButton(task, 6, "Next: reflect");
  }
  function numberLine(parent, answer) {
    const masses = s.isotopes.map(i => i.mass);
    const lo = Math.floor(Math.min.apply(null, masses)) - 0.5, hi = Math.ceil(Math.max.apply(null, masses)) + 0.5;
    const W = 640, H = 150, L = 30, R = 30, x = m => L + (m - lo) / (hi - lo) * (W - L - R);
    const fig = el("figure", {class: "zsa-iso-figure"}, parent);
    const label = t("Number line from {lo} to {hi} amu. Isotopes at {list}. Your sample average at {avg} amu (triangle). Periodic table value at {pt} amu (diamond).", {
      lo: lo.toFixed(1), hi: hi.toFixed(1), list: s.isotopes.map((iso, i) => isoName(i) + " " + fmtMass(iso.mass)).join(", "), avg: fmt2(answer), pt: fmt2(s.periodicValue)});
    const g = svg("svg", {viewBox: "0 0 " + W + " " + H, class: "zsa-iso-numberline", role: "img", "aria-label": label}, fig);
    svg("line", {x1: L, y1: 80, x2: W - R, y2: 80, class: "zsa-iso-nl-axis"}, g);
    s.isotopes.forEach((iso, i) => {
      const cx = x(iso.mass);
      svg("line", {x1: cx, y1: 70, x2: cx, y2: 90, class: "zsa-iso-nl-tick"}, g);
      svg("text", {x: cx, y: 112, "text-anchor": "middle", class: "zsa-iso-nl-label"}, g, isoName(i));
      svg("text", {x: cx, y: 132, "text-anchor": "middle", class: "zsa-iso-nl-small"}, g, fmtMass(iso.mass));
    });
    const ax = x(answer), px = x(s.periodicValue);
    svg("path", {d: "M" + (ax - 8) + " 52 L" + (ax + 8) + " 52 L" + ax + " 68 Z", class: "zsa-iso-nl-you"}, g);
    svg("path", {d: "M" + px + " 84 L" + (px + 7) + " 94 L" + px + " 104 L" + (px - 7) + " 94 Z", class: "zsa-iso-nl-pt"}, g);
    const near = Math.abs(ax - px) < 120;
    svg("text", {x: ax, y: 40, "text-anchor": near && ax < px ? "end" : near ? "start" : "middle", class: "zsa-iso-nl-small"}, g, t("Your sample {avg}", {avg: fmt2(answer)}));
    svg("text", {x: px, y: 22, "text-anchor": near && px < ax ? "end" : near ? "start" : "middle", class: "zsa-iso-nl-small zsa-iso-nl-ptlabel"}, g, t("Periodic table {pt}", {pt: fmt2(s.periodicValue)}));
    const cap2 = el("figcaption", {class: "zsa-iso-small"}, fig);
    cap2.textContent = t("▼ your sample  ◆ periodic table value. The average sits closest to {iso}, the most abundant isotope.", {iso: isoName(s.major)});
  }
  function bigTable(parent, answer) {
    const wrap = el("div", {class: "zsa-iso-tablewrap", role: "region", "aria-label": t("Bigger samples"), tabindex: "0"}, parent);
    const table = el("table", {class: "zsa-iso-table"}, wrap);
    el("caption", {}, table, t("Samples of {name}", {name: elementName()}));
    const head = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, head, t("Sample"));
    s.isotopes.forEach((iso, i) => el("th", {scope: "col"}, head, "% " + isoName(i)));
    el("th", {scope: "col"}, head, t("Average (amu)"));
    el("th", {scope: "col"}, head, t("Off from the periodic table (amu)"));
    const body = el("tbody", {}, table);
    const line = (label, percents, avg, cls) => {
      const tr = el("tr", {class: cls || ""}, body);
      el("th", {scope: "row"}, tr, label);
      percents.forEach(p => el("td", {}, tr, fmtPct(p)));
      el("td", {}, tr, fmt2(avg));
      el("td", {}, tr, avg === null ? "" : Math.abs(avg - s.periodicValue).toFixed(2));
    };
    line(t("Your sample ({n} atoms)", {n: s.size}), s.percents, answer);
    state.big.forEach(n => { const b = model.bigSample(s, n); line(t("Robot ({n} atoms)", {n: thousands(n)}), b.percents, b.average); });
    line(t("Periodic table (natural abundance)"), s.isotopes.map(iso => iso.natural / 100), s.periodicValue, "zsa-iso-ptrow");
  }

  const QUESTIONS = [
    {q: "Why is the average atomic mass of {name} not a whole number?",
      starter: "No single atom of {name} has a mass of {avg} amu. The average is not a whole number because...",
      model: "The average is a weighted average of three isotopes with different masses ({m1}, {m2} and {m3} amu). Each isotope counts as much as it is common, so the average lands between the masses, at {avg} amu. No single atom has that mass."},
    {q: "Your average is closest to the mass of {iso}. Why?",
      starter: "{iso} is the most ___ isotope, so...",
      model: "{iso} is the most abundant isotope ({pct}% of the sample). In a weighted average, the most common isotope counts the most, so it pulls the average toward its own mass."},
    {q: "How does your result connect to the atomic mass of {name} on a periodic table?",
      starter: "The atomic mass on the periodic table is ___. It is a weighted average of...",
      model: "The periodic table shows {pt} amu, the weighted average of all of the element's natural isotopes. My sample gave {avg} amu. It is close but not the same, because a sample of {n} atoms does not have exactly the natural percents."},
    {q: "What would change if you sorted a much larger sample? Use the robot's results.",
      starter: "With more atoms, the percents ___ and the average...",
      model: "With more atoms, the percents get closer to the natural abundances, so the average gets closer to the periodic table value ({pt} amu). A small sample can be off by chance. The masses of the isotopes do not change."}
  ];
  function qValues() {
    const m = s.isotopes.map(iso => fmtMass(iso.mass));
    const avg = state.avgResult && state.avgResult.ok ? fmt2(answerValue()) : fmt2(s.sampleAverage);
    return {name: elementName(), iso: isoName(s.major), avg, m1: m[0], m2: m[1], m3: m[2], pct: fmtPct(s.percents[s.major]), pt: fmt2(s.periodicValue), n: s.size};
  }
  function stepReflect(task) {
    el("p", {}, task, t("Answer in full sentences. Write your own answer first, then compare it with a sample answer."));
    const v = qValues();
    QUESTIONS.forEach((q, i) => {
      const sec = el("section", {class: "zsa-iso-question", "aria-labelledby": "zsa-iso-q" + i}, task);
      const h = el("h3", {id: "zsa-iso-q" + i}, sec);
      el("span", {class: "zsa-iso-qnum"}, h, (i + 1) + ". ");
      el("span", {}, h, t(q.q, v));
      el("label", {for: "zsa-iso-a" + i, class: "zsa-iso-small"}, sec, t("Sentence starter: {starter}", {starter: t(q.starter, v)}));
      const area = el("textarea", {id: "zsa-iso-a" + i, rows: "4", class: "zsa-iso-area", "data-zsa-key": "answer:" + i}, sec);
      area.value = state.answers[i];
      area.addEventListener("input", () => { state.answers[i] = area.value; });
      const row = el("div", {class: "zsa-iso-row"}, sec);
      button(t(state.shown[i] ? "Hide the sample answer" : "Compare with a sample answer"), "eye", {"data-zsa-key": "show:" + i, "aria-expanded": state.shown[i] ? "true" : "false", "aria-controls": "zsa-iso-m" + i}, row, () => {
        if (!state.shown[i] && state.answers[i].trim().length < 20) { announce(t("Write your own answer first. Then compare.")); area.focus(); return; }
        state.shown[i] = !state.shown[i];
        renderTask(); renderTrack();
        const again = root.querySelector('[data-zsa-key="show:' + i + '"]'); if (again) again.focus();
      });
      const m = el("div", {class: "zsa-iso-modelans", id: "zsa-iso-m" + i}, sec);
      if (state.shown[i]) { el("p", {class: "zsa-iso-modeltag"}, m, t("Sample answer")); el("p", {}, m, t(q.model, v)); }
    });
    kit.dataPanel(task, {prefix: "zsa-iso", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-iso-row"}, task);
    button(t("Try a new sample"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => {
      startNew();
      $("bench").scrollIntoView({block: "start", behavior: reduced ? "auto" : "smooth"});
    });
  }
  function dataRows() {
    const blank = kit.blank;
    const r = state.avgResult;
    const rows = [
      [t("Activity"), t("Isotope Sorting Lab")],
      [t("Sample number (seed)"), String(s.seed)],
      [t("Element"), t("{name} ({symbol})", {name: cap(elementName()), symbol: s.element.symbol})],
      [t("Atoms in the sample"), String(s.size)]
    ];
    s.isotopes.forEach((iso, i) => {
      rows.push([isoName(i) + " (" + fmtMass(iso.mass) + " amu)", t("count {count}, {pct}%, decimal {dec}, mass × decimal {prod} amu", {
        count: blank(state.counts[i].trim()), pct: blank(state.percents[i].trim()), dec: blank(state.decimals[i].trim()), prod: blank(state.products[i].trim())})]);
    });
    rows.push([t("My average atomic mass"), r && r.ok ? fmt2(answerValue()) + " amu" : blank(state.sum.trim())]);
    rows.push([t("True value for my sample"), fmt4(s.sampleAverage) + " amu"]);
    rows.push([t("Periodic table value"), fmt2(s.periodicValue) + " amu"]);
    state.big.forEach(n => rows.push([t("Robot ({n} atoms)", {n: thousands(n)}), fmt2(model.bigSample(s, n).average) + " amu"]));
    if (state.helped) rows.push([t("Sorting"), t("Sorted {n} atoms by hand, then the lab sorted the rest", {n: state.handSorted})]);
    QUESTIONS.forEach((q, i) => rows.push([(i + 1) + ". " + t(q.q, qValues()), blank(state.answers[i].trim())]));
    rows.push([t("Open this sample"), i18n.url(ACTIVITY + "?seed=" + s.seed)]);
    return rows;
  }

  // ---- Whole page ----
  // On a phone, steps 3 to 6 put the task above the bench (the bench is only needed to sort and to count).
  function layoutOrder() { root.querySelector(".zsa-iso-layout").classList.toggle("zsa-iso-layout--task-first", state.step > 2); }
  function render() { layoutOrder(); renderBar(); renderTrack(); renderBench(false); renderTask(); }
  // Number keys sort the atom on the balance into bin 1, 2 or 3 (not while typing).
  root.addEventListener("keydown", e => {
    if (!["1", "2", "3"].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest("input, textarea, select, dialog")) return;
    if (state.pan === null) return;
    e.preventDefault();
    const b = Number(e.key) - 1;
    const inTray = e.target.closest(".zsa-iso-traygrid");
    sortTo(b, {focus: inTray ? "tray" : "bin:" + b});
  });
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-iso-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-iso:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same sample, so the answers match the Lab check sheet. Its number is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check sample if another one is showing, then opens the question's step, or the
  // furthest step the student has reached. Focus stays on the Set up the lab button. No answer is filled in.
  function labSetup(setup) {
    if (s.seed !== CHECK_SEED) { newSample(CHECK_SEED); render(); }
    const n = Math.min(setup.step, state.reached);
    goTo(n, {keepFocus: true});
    if (n < setup.step) announce(t("Finish step {n} first.", {n}));
  }
  root.addEventListener("zsa-iso:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  newSample(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
