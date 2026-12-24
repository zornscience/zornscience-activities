(function () {
  "use strict";
  // Gas Discharge Tube Lab: the page. A power supply makes the gas in a discharge tube glow, and a spectroscope spreads
  // the glow into its line spectrum on a 400 to 700 nm scale with a movable marker.
  //   Part 1, Known gases: hydrogen, helium, neon, mercury and sodium; each tube's lines go into the reference table.
  //   Part 2, Identify the unknowns: record every line of Unknown A (one gas) and Unknown B (two gases), then name them.
  //   Part 3, Energy of a line: the brightest line of Unknown A in meters, its frequency and the energy of one photon,
  //   then which hydrogen line carries the most energy (the drops to n = 2).
  //   Part 4, Explain it: a claim, evidence and reasoning builder (word banks) for Unknown B.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same unknown tubes.
  const root = document.querySelector('[data-zsa-activity="gas-discharge-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-gd:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-gd:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-gd-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/chemistry/unit-2-quantum/emissions-spectra/";
  const ACTIVITY = "https://activities.zornscience.org/gas-discharge-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-gd-runbar", "zsa-gd-track", "zsa-gd-bench", "zsa-gd-task", "zsa-gd-live", "zsa-gd-check"]);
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
    back: "M19 12H6M11 6l-6 6 6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    copy: "M9 9h10v11H9zM5 15V4h10",
    power: "M12 3v9M7.5 6.5a7 7 0 1 0 9 0",
    pin: "M12 4v16M7 9l5-5 5 5"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-gd-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch.
  const say = note => note ? t(note[0], note[1]) : "";
  function feedback(parent, ok, text, id) {
    const p = el("p", {class: "zsa-gd-feedback zsa-gd-feedback--" + (ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-gd-mark", "aria-hidden": "true"}, p, ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(ok ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }

  // ---- Names ----
  const NAMES = {h: w("hydrogen"), he: w("helium"), ne: w("neon"), hg: w("mercury"), na: w("sodium")};
  const CAPS = {h: w("Hydrogen"), he: w("Helium"), ne: w("Neon"), hg: w("Mercury"), na: w("Sodium")};
  const GLOWS = {h: w("pink-purple"), he: w("pale pinkish orange"), ne: w("bright red-orange"), hg: w("pale blue-violet"), na: w("yellow-orange")};
  const COLORS = {"violet": w("violet"), "blue violet": w("blue violet"), "blue green": w("blue green"), "red": w("red"), "blue": w("blue"),
    "light blue": w("light blue"), "cyan": w("cyan"), "green": w("green"), "yellow": w("yellow"), "orange": w("orange"), "deep red": w("deep red")};
  const gasName = id => t(NAMES[id]);
  const GasName = id => t(CAPS[id]);
  const TUBES = {a: w("Unknown A"), b: w("Unknown B")};
  const tubeName = tube => TUBES[tube] ? t(TUBES[tube]) : GasName(tube);
  const nmList = list => list.length ? list.join(", ") + " nm" : kit.BLANK;
  const isUnknown = tube => tube === "a" || tube === "b";

  // ---- State ----
  // viewed: the known tubes turned on in this run. recorded: the lines recorded for each unknown. Everything else is
  // the student's place and answers. power is off whenever a different tube is put in the holder.
  let seed, run, part = 1, confirmNew = false;
  let pick = {1: "h", 2: "a"}, power = false, marker = 550, recordNote = null;
  let viewed, recorded, ident, checks, cer;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    viewed = new Set();
    recorded = {a: new Set(), b: new Set()};
    ident = {a: {value: null, picks: [], result: null}, b: {picks: [], result: null}};
    checks = {pattern: blankAnswer(), meters: blankAnswer(), frequency: blankAnswer(), energy: blankAnswer(), most: blankAnswer()};
    cer = {picks: {}, result: null};
    power = false; recordNote = null;
  }
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const tube = () => part === 2 ? pick[2] : pick[1];
  const allRecorded = which => model.wavelengths(run, which).every(nm => recorded[which].has(nm));
  const ok = a => !!(a.result && a.result.ok);
  const partDone = n => n === 1 ? model.ORDER.every(id => viewed.has(id)) && ok(checks.pattern)
    : n === 2 ? ok(ident.a) && ok(ident.b)
      : n === 3 ? ["meters", "frequency", "energy", "most"].every(k => ok(checks[k]))
        : !!(cer.result && cer.result.all);

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-gd-barinfo"}, bar);
    el("p", {class: "zsa-gd-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-gd-barmeta"}, info, t("Every run has the same five known gases and its own two unknown tubes."));
    const side = el("div", {class: "zsa-gd-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-gd-confirm", id: "zsa-gd-confirm"}, side, t("A new run gives new unknown tubes and clears your lines and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-gd-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const work = viewed.size || recorded.a.size || recorded.b.size || ident.a.value || ident.b.picks.length
          || Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length;
        if (!work) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The unknown tubes are new, and your lines and answers are cleared."));
    $("task-title").focus();
  }

  // ---- Progress track: four parts, each a button ----
  const PARTS = {1: w("Known gases"), 2: w("Identify the unknowns"), 3: w("Energy of a line"), 4: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-gd-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-gd-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-gd-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-gd-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    power = false; recordNote = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- The bench: the power supply and tube, the spectroscope and the tables ----
  function sceneText() {
    const tb = tube();
    const parts = [isUnknown(tb) ? t("The {tube} discharge tube stands in the holder of a high-voltage power supply.", {tube: tubeName(tb)})
      : t("A {gas} discharge tube stands in the holder of a high-voltage power supply.", {gas: gasName(tb)})];
    if (!power) parts.push(t("The power supply is off and the tube is dark."));
    else if (tb === "b") parts.push(t("The power supply is on. The tube glows with a mix of two colors."));
    else parts.push(t("The power supply is on. The tube glows {glow}.", {glow: t(GLOWS[model.contents(run, tb)[0]])}));
    return parts.join(" ");
  }
  function drawScene(box) {
    const tb = tube(), color = model.glow(run, tb);
    const pic = svg("svg", {viewBox: "0 0 600 200", class: "zsa-gd-scene", role: "img", "aria-labelledby": "zsa-gd-scene-title"}, box);
    svg("title", {id: "zsa-gd-scene-title"}, pic, sceneText());
    const defs = svg("defs", {}, pic);
    const halo = svg("radialGradient", {id: "zsa-gd-halo"}, defs);
    svg("stop", {offset: 0, "stop-color": color, "stop-opacity": 0.75}, halo);
    svg("stop", {offset: 1, "stop-color": color, "stop-opacity": 0}, halo);
    svg("rect", {x: 0, y: 0, width: 600, height: 200, fill: power ? "#141a26" : "#26303f"}, pic);
    svg("rect", {x: 0, y: 168, width: 600, height: 32, fill: "#3a4658"}, pic);
    // Power supply
    svg("rect", {x: 22, y: 92, width: 120, height: 76, rx: 8, fill: "#cbd5e1", stroke: "#475569", "stroke-width": 2}, pic);
    svg("circle", {cx: 52, cy: 130, r: 9, fill: power ? "#22c55e" : "#64748b", stroke: "#1e293b", "stroke-width": 2}, pic);
    svg("rect", {x: 78, y: 116, width: 46, height: 28, rx: 4, fill: "#0f172a"}, pic);
    svg("text", {x: 101, y: 135, "text-anchor": "middle", class: "zsa-gd-svgsmall", fill: power ? "#86efac" : "#64748b", "aria-hidden": "true"}, pic, power ? "5 kV" : "0 kV");
    // Wires and the holder
    svg("path", {d: "M142 110 C190 100 200 60 236 70M142 150 C210 160 330 168 410 140", fill: "none", stroke: "#ef4444", "stroke-width": 3}, pic);
    svg("rect", {x: 226, y: 62, width: 20, height: 26, rx: 3, fill: "#94a3b8"}, pic);
    svg("rect", {x: 400, y: 62, width: 20, height: 26, rx: 3, fill: "#94a3b8"}, pic);
    svg("rect", {x: 409, y: 88, width: 6, height: 52, fill: "#94a3b8"}, pic);
    // The tube: dark glass, or a glowing column with a halo
    if (power) svg("ellipse", {cx: 323, cy: 75, rx: 140, ry: 46, fill: "url(#zsa-gd-halo)"}, pic);
    svg("rect", {x: 240, y: 66, width: 166, height: 18, rx: 9, fill: power ? color : "#cbd5e1", "fill-opacity": power ? 1 : 0.35, stroke: "#e2e8f0", "stroke-width": 2}, pic);
    if (power) svg("rect", {x: 250, y: 72, width: 146, height: 5, rx: 2.5, fill: "white", opacity: 0.55}, pic);
    svg("text", {x: 323, y: 112, "text-anchor": "middle", class: "zsa-gd-svglabel", "aria-hidden": "true"}, pic, isUnknown(tb) ? tubeName(tb) : GasName(tb) + " (" + model.GASES[tb].symbol + ")");
    // The spectroscope, looking at the tube
    svg("path", {d: "M470 118 l70 -18 l8 30 l-70 18Z", fill: "#334155", stroke: "#94a3b8", "stroke-width": 2}, pic);
    svg("text", {x: 509, y: 92, "text-anchor": "middle", class: "zsa-gd-svgsmall", fill: "#e2e8f0", "aria-hidden": "true"}, pic, t("Spectroscope"));
  }
  // The spectroscope view: the scale from 400 to 700 nm, the lines (when the power is on) and the marker.
  const X0 = 30, X1 = 590, xOf = nm => X0 + (nm - model.MIN) / (model.MAX - model.MIN) * (X1 - X0);
  function spectrumTitle(tb, lines) {
    if (!power) return t("Spectroscope view from 400 to 700 nm: dark. Turn on the power supply to see the lines.");
    const base = isUnknown(tb)
      ? t("Spectroscope view from 400 to 700 nm: {n} bright lines. Use Next line to move the marker from line to line.", {n: lines.length})
      : t("Spectroscope view from 400 to 700 nm: {n} bright lines, at {list}.", {n: lines.length, list: nmList(lines.map(l => l.nm))});
    return base + " " + t("The marker is at {m} nm.", {m: marker});
  }
  function drawSpectrum(holder, tb, opts) {
    holder.replaceChildren();
    const lines = (opts && opts.lines) || model.lines(run, tb);
    const lit = opts && opts.lines ? true : power;
    const id = "zsa-gd-spec-title" + (opts && opts.id ? "-" + opts.id : "");
    const pic = svg("svg", {viewBox: "0 0 620 120", class: "zsa-gd-spectrum", role: "img", "aria-labelledby": id}, holder);
    svg("title", {id}, pic, opts && opts.title ? opts.title : spectrumTitle(tb, lines));
    svg("rect", {x: 0, y: 0, width: 620, height: 120, rx: 10, fill: "#05070c"}, pic);
    svg("rect", {x: X0, y: 12, width: X1 - X0, height: 58, fill: "#0b0f18", stroke: "#334155"}, pic);
    if (lit) lines.forEach(l => {
      const x = xOf(l.nm), c = model.lineColor(l.nm), op = (0.35 + 0.65 * l.rel).toFixed(2);
      const pair = l.gas === "na" && model.GASES.na.pair === l.nm;
      (pair ? [-1.3, 1.3] : [0]).forEach(dx => svg("rect", {x: (x + dx - (pair ? 1 : 1.5)).toFixed(1), y: 14, width: pair ? 2 : 3, height: 54, fill: c, opacity: op}, pic));
      svg("rect", {x: (x - 5).toFixed(1), y: 14, width: 10, height: 54, fill: c, opacity: (0.15 * l.rel).toFixed(2)}, pic);
    });
    for (let nm = 400; nm <= 700; nm += 10) {
      const x = xOf(nm), big = nm % 50 === 0;
      svg("path", {d: `M${x.toFixed(1)} 70v${big ? 12 : 6}`, stroke: "#cbd5e1", "stroke-width": big ? 1.6 : 1}, pic);
      if (big) svg("text", {x: x.toFixed(1), y: 98, "text-anchor": "middle", class: "zsa-gd-scale", "aria-hidden": "true"}, pic, String(nm));
    }
    svg("text", {x: X1, y: 114, "text-anchor": "end", class: "zsa-gd-scale", "aria-hidden": "true"}, pic, "nm");
    if (opts && opts.noMarker) return;
    const mx = xOf(marker).toFixed(1);
    svg("path", {d: `M${mx} 8V74`, stroke: "white", "stroke-width": 1.5, "stroke-dasharray": "4 3"}, pic);
    svg("path", {d: `M${mx} 74l-6 9h12Z`, fill: "#fde047"}, pic);
  }
  function markerText() {
    const l = power ? model.lineAt(run, tube(), marker) : null;
    if (!power) return t("Marker at {m} nm. The tube is off.", {m: marker});
    if (!l) return t("Marker at {m} nm. No bright line here.", {m: marker});
    return t("Marker at {m} nm. On a {color} line at {nm} nm.", {m: marker, color: t(COLORS[l.color]), nm: l.nm});
  }
  function updateMarker() {
    const holder = $("spectrum");
    if (holder) drawSpectrum(holder, tube());
    const out = $("readout");
    if (out) out.textContent = markerText();
    const range = $("marker");
    if (range) { range.value = String(marker); range.setAttribute("aria-valuetext", markerText()); }
  }
  function moveTo(dir) {
    const next = power ? model.nextLine(run, tube(), marker, dir) : null;
    if (next === null) { announce(power ? (dir > 0 ? t("No more lines to the right.") : t("No more lines to the left.")) : t("Turn on the power supply first.")); return; }
    marker = next;
    updateMarker();
    announce(markerText());
  }
  function record() {
    const tb = tube(), l = power ? model.lineAt(run, tb, marker) : null;
    if (!power) recordNote = [w("Turn on the power supply first."), {}];
    else if (!l) recordNote = [w("No bright line under the marker. Move it onto a line, or use Next line."), {}];
    else if (recorded[tb].has(l.nm)) recordNote = [w("The line at {nm} nm is already recorded."), {nm: l.nm}];
    else {
      recorded[tb].add(l.nm);
      if (ident[tb].result && !ident[tb].result.ok) ident[tb].result = null;
      recordNote = [w("Recorded the {color} line at {nm} nm."), {nm: l.nm, color: COLORS[l.color]}];
    }
    drawBench("record"); drawTask();
    announce(noteText(recordNote));
  }
  // A note whose values hold color words translates them too.
  const noteText = note => note ? t(note[0], Object.assign({}, note[1], note[1].color ? {color: t(note[1].color)} : {})) : "";
  function drawInstrument(bench) {
    const box = el("div", {class: "zsa-gd-scenebox"}, bench);
    drawScene(box);
    el("h3", {class: "zsa-gd-specheading"}, box, t("Through the spectroscope"));
    drawSpectrum(el("div", {id: "zsa-gd-spectrum"}, box), tube());
    const controls = el("div", {class: "zsa-gd-marker"}, box);
    el("label", {for: "zsa-gd-marker"}, controls, t("Marker position (nm)"));
    const range = el("input", {type: "range", id: "zsa-gd-marker", min: model.MIN, max: model.MAX, step: 1, value: marker, "data-zsa-key": "marker"}, controls);
    range.addEventListener("input", () => { marker = Number(range.value); updateMarker(); });
    el("p", {class: "zsa-gd-readout", id: "zsa-gd-readout"}, controls, markerText());
    const row = el("div", {class: "zsa-gd-row"}, controls);
    button(t("Previous line"), "back", {"data-zsa-key": "prev-line"}, row, () => moveTo(-1));
    button(t("Next line"), "arrow", {"data-zsa-key": "next-line"}, row, () => moveTo(1));
    if (part === 2) {
      button(t("Record this line"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record"}, row, record);
      el("p", {class: "zsa-gd-recordnote", id: "zsa-gd-recordnote"}, controls, noteText(recordNote));
    }
    range.setAttribute("aria-valuetext", markerText());
  }
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    if (part === 3) { drawDrops(bench); return; }
    el("h2", {class: "zsa-gd-benchtitle"}, bench, part === 4 ? t("Your results") : t("Lab bench"));
    if (part <= 2) drawInstrument(bench);
    referenceTable(bench);
    if (part >= 2) unknownTable(bench);
    if (keep) focusKey(keep);
  }
  function referenceTable(parent) {
    const wrap = el("div", {class: "zsa-gd-tablewrap", tabindex: "0", role: "region", "aria-label": t("Reference spectra")}, parent);
    const table = el("table", {class: "zsa-gd-table"}, wrap);
    el("caption", {}, table, t("Reference spectra"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Gas"), t("Glow"), t("Bright lines (nm)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    model.ORDER.forEach(id => {
      const seen = viewed.has(id), row = el("tr", {class: seen ? null : "zsa-gd-notyet"}, body);
      el("th", {scope: "row"}, row, GasName(id) + " (" + model.GASES[id].symbol + ")");
      el("td", {}, row, seen ? t(GLOWS[id]) : t("Not observed yet"));
      el("td", {class: "zsa-gd-nums"}, row, seen ? model.GASES[id].lines.map(l => l[0]).join(", ") : "");
    });
  }
  function unknownTable(parent) {
    const wrap = el("div", {class: "zsa-gd-tablewrap", tabindex: "0", role: "region", "aria-label": t("Your unknown tubes")}, parent);
    const table = el("table", {class: "zsa-gd-table"}, wrap);
    el("caption", {}, table, t("Your unknown tubes"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Tube"), t("Lines you recorded (nm)"), t("Gases")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    ["a", "b"].forEach(which => {
      const row = el("tr", {}, body), list = [...recorded[which]].sort((x, y) => x - y);
      el("th", {scope: "row"}, row, tubeName(which));
      el("td", {class: "zsa-gd-nums"}, row, list.length ? list.join(", ") : t("None yet"));
      el("td", {}, row, ok(ident[which]) ? idText(which) : t("Not identified yet"));
    });
  }
  const idText = which => which === "a" ? GasName(run.a) : t("{first} and {second}", {first: GasName(run.b[0]), second: gasName(run.b[1])});

  // ---- Part 3 bench: hydrogen's drops to n = 2 and its spectrum ----
  function drawDrops(bench) {
    el("h2", {class: "zsa-gd-benchtitle"}, bench, t("Hydrogen's visible lines"));
    const box = el("div", {class: "zsa-gd-scenebox"}, bench);
    const pic = svg("svg", {viewBox: "0 0 600 260", class: "zsa-gd-scene", role: "img", "aria-labelledby": "zsa-gd-drops-title"}, box);
    svg("title", {id: "zsa-gd-drops-title"}, pic, t("Energy levels of hydrogen from n = 2 to n = 6. Four arrows drop to n = 2: from n = 3 (656 nm, red, the shortest arrow), n = 4 (486 nm), n = 5 (434 nm) and n = 6 (410 nm, violet, the longest arrow)."));
    svg("rect", {x: 0, y: 0, width: 600, height: 260, fill: "white"}, pic);
    // The levels crowd together as n grows, as in the lesson's diagram, spaced so the labels stay readable on a phone.
    const LEVEL = {2: 236, 3: 126, 4: 80, 5: 50, 6: 24}, y = n => LEVEL[n];
    [2, 3, 4, 5, 6].forEach(n => {
      svg("path", {d: `M70 ${y(n).toFixed(1)}H560`, stroke: "#334155", "stroke-width": 2}, pic);
      svg("text", {x: 60, y: (y(n) + 5).toFixed(1), "text-anchor": "end", class: "zsa-gd-svglevel", "aria-hidden": "true"}, pic, "n = " + n);
    });
    Object.keys(model.DROPS).map(Number).sort((a, b) => b - a).forEach((nm, i) => {
      const from = model.DROPS[nm], x = 150 + i * 105, c = model.lineColor(nm);
      svg("path", {d: `M${x} ${y(from).toFixed(1)}V${(y(2) - 10).toFixed(1)}`, stroke: c, "stroke-width": 5}, pic);
      svg("path", {d: `M${x - 8} ${(y(2) - 12).toFixed(1)}l8 12l8 -12Z`, fill: c}, pic);
      svg("rect", {x: x + 8, y: (y(2) - 34).toFixed(1), width: 70, height: 22, rx: 4, fill: "white", stroke: "#cbd5e1"}, pic);
      svg("text", {x: x + 43, y: (y(2) - 18).toFixed(1), "text-anchor": "middle", class: "zsa-gd-svgsmall", fill: "#0f2540", "aria-hidden": "true"}, pic, nm + " nm");
    });
    const h = model.GASES.h.lines.map(l => ({nm: l[0], rel: l[1], color: l[2], gas: "h"}));
    drawSpectrum(el("div", {}, box), "h", {lines: h, noMarker: true, id: "h",
      title: t("Hydrogen's line spectrum from 400 to 700 nm: violet 410 nm, blue violet 434 nm, blue green 486 nm and red 656 nm.")});
    const wrap = el("div", {class: "zsa-gd-tablewrap", tabindex: "0", role: "region", "aria-label": t("Hydrogen's visible lines")}, bench);
    const table = el("table", {class: "zsa-gd-table"}, wrap);
    el("caption", {}, table, t("Hydrogen's visible lines"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Wavelength"), t("Color"), t("Drop")].forEach(x => el("th", {scope: "col"}, hr, x));
    const body = el("tbody", {}, table);
    model.GASES.h.lines.forEach(l => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, l[0] + " nm");
      el("td", {}, row, t(COLORS[l[2]]));
      el("td", {}, row, "n = " + model.DROPS[l[0]] + " → n = 2");
    });
  }

  // ---- The task card ----
  function drawTask(key) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-gd-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-gd-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepKnown(task);
    else if (part === 2) stepUnknown(task);
    else if (part === 3) stepEnergy(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function toggle(parent, label, items, current, keyName, onPick) {
    const g = el("div", {class: "zsa-gd-toggle", role: "group", "aria-label": label}, parent);
    items.forEach(([id, text, done]) => {
      const b = button(text, null, {"aria-pressed": current === id ? "true" : "false", "data-zsa-key": keyName + ":" + id, class: "zsa-btn zsa-gd-togglebtn"}, g, () => onPick(id));
      if (done) { const m = el("span", {class: "zsa-gd-tick", "aria-hidden": "true"}, b); icon("check", m); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
    });
    return g;
  }
  function setTube(which, id) {
    if (pick[which] !== id) { power = false; recordNote = null; }
    pick[which] = id;
    drawBench(); drawTask(which === 1 ? "gas:" + id : "tube:" + id);
    announce(tubeName(id) + ". " + t("The power supply is off."));
  }
  function powerButton(parent) {
    const row = el("div", {class: "zsa-gd-row"}, parent);
    button(power ? t("Turn off the power supply") : t("Turn on the power supply"), "power", {class: "zsa-btn" + (power ? "" : " zsa-btn--primary"), "data-zsa-key": "power"}, row, () => {
      power = !power;
      recordNote = null;
      const tb = tube();
      const first = power && !isUnknown(tb) && !viewed.has(tb);
      if (power && !isUnknown(tb)) viewed.add(tb);
      drawBench(); drawTrack(); drawTask("power");
      if (!power) { announce(t("The power supply is off.")); return; }
      let text = isUnknown(tb) ? t("{tube} is glowing. Move the marker across the scale and record every bright line.", {tube: tubeName(tb)})
        : t("The {gas} tube glows {glow}. Its bright lines are at {list}. They are in the reference table.", {gas: gasName(tb), glow: t(GLOWS[tb]), list: nmList(model.GASES[tb].lines.map(l => l[0]))});
      if (first && model.ORDER.every(id => viewed.has(id))) text += " " + t("All five known gases are observed.");
      announce(text);
    });
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-gd-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-gd-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-gd-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-gd-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-gd-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-gd-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-gd-fb-" + o.id);
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  // ---- Part 1 ----
  const PATTERN = {
    right: w("Right. Helium's other lines (447, 471, 492, 502 and 668 nm) are missing from sodium, so the whole pattern tells them apart."),
    glow: w("Two gases can glow similar colors. Compare the lines, not just the glow."),
    bright: w("How bright a line looks depends on the tube and the power supply. Compare the wavelengths of all the lines."),
    cannot: w("You can: compare every line, not just the yellow one.")
  };
  function stepKnown(task) {
    el("p", {}, task, t("Put each known gas in the holder and turn on the power supply. Look at the glow, then at the lines through the spectroscope. Each gas's lines go into the reference table."));
    el("p", {class: "zsa-gd-safety"}, task, t("Safety: discharge tubes run on high voltage and get hot. Only your teacher changes the tubes and turns the power supply on, and the tubes are not touched until they cool."));
    toggle(task, t("Gas"), model.ORDER.map(id => [id, GasName(id) + " (" + model.GASES[id].symbol + ")", viewed.has(id)]), pick[1], "gas", id => setTube(1, id));
    powerButton(task);
    if (power) {
      const box = el("div", {class: "zsa-gd-observe"}, task), id = pick[1];
      el("p", {class: "zsa-gd-observetitle"}, box, t("{Gas}: {n} bright lines", {Gas: GasName(id), n: model.GASES[id].lines.length}));
      const ul = el("ul", {}, box);
      el("li", {}, ul, t("The tube glows {glow}.", {glow: t(GLOWS[id])}));
      el("li", {}, ul, t("Lines at {list}.", {list: nmList(model.GASES[id].lines.map(l => l[0]))}));
      if (id === "na") el("li", {}, ul, t("The yellow line is really a close pair of lines near 589 nm."));
    }
    el("p", {class: "zsa-gd-small"}, task, t("Observed: {n} of 5 gases.", {n: viewed.size}));
    if (model.ORDER.every(id => viewed.has(id))) {
      choiceSet(task, {id: "pattern", answer: checks.pattern, after: "next",
        legend: t("Helium has a bright yellow line at 588 nm and sodium has one at 589 nm. How can you tell the two gases apart?"),
        choices: order([["right", t("Match the whole pattern: helium also has lines at 447, 502 and 668 nm, and sodium does not.")],
          ["glow", t("Only by the color of the glow.")], ["bright", t("Helium's yellow line is brighter.")], ["cannot", t("You cannot tell them apart with a spectroscope.")]], 11),
        judge: v => ({ok: v === "right", note: [PATTERN[v], {}]})});
    }
    if (partDone(1)) nextPart(task, 2, t("All five reference spectra are in the table. Now find out what is in the two unknown tubes."));
  }

  // ---- Part 2 ----
  function judgeTube(which, picks) {
    if (!allRecorded(which)) return {ok: false, note: [w("Record every bright line of {tube} first. Move the marker across the whole scale. Lines recorded so far: {n}."), {tube: TUBES[which], n: recorded[which].size}]};
    if (which === "b" && picks.length !== 2) return {ok: false, note: [w("Pick exactly two gases."), {}]};
    const r = model.identify(run, which, picks);
    if (r.ok) return {ok: true, note: which === "a" ? [w("Right. Every line of {tube} matches {gas}, and none of its lines is missing."), {tube: TUBES[which], gas: NAMES[picks[0]]}]
      : [w("Right. Every line of {tube} is a line of {first} or {second}, and none of their lines is missing."), {tube: TUBES[which], first: NAMES[run.b[0]], second: NAMES[run.b[1]]}]};
    if (r.why === "missing") return {ok: false, note: [w("The {gas} tube has a line at {nm} nm that {tube} does not have. One missing line rules a gas out."), {gas: NAMES[r.gas], nm: r.nm, tube: TUBES[which]}]};
    return {ok: false, note: [w("The line at {nm} nm is not a line of the gases you picked."), {nm: r.nm}]};
  }
  // Notes hold gas and tube names in English; they are translated when drawn.
  const sayNote = note => note ? t(note[0], Object.fromEntries(Object.entries(note[1]).map(([k, v]) => [k, typeof v === "string" ? t(v) : v]))) : "";
  function stepUnknown(task) {
    el("p", {}, task, t("Unknown A holds one of the five gases. Unknown B holds two of the other four. Turn on each tube, move the marker onto every bright line and record it. Then compare with the reference table."));
    toggle(task, t("Tube"), [["a", tubeName("a"), ok(ident.a)], ["b", tubeName("b"), ok(ident.b)]], pick[2], "tube", id => setTube(2, id));
    powerButton(task);
    const which = pick[2];
    el("p", {class: "zsa-gd-small"}, task, t("Lines recorded for {tube}: {list}", {tube: tubeName(which), list: recorded[which].size ? nmList([...recorded[which]].sort((x, y) => x - y)) : t("none yet")}));
    if (which === "a") {
      const ans = ident.a, locked = ok(ans);
      const fs = el("fieldset", {class: "zsa-gd-choices"}, task);
      el("legend", {}, fs, t("Which gas is in Unknown A?"));
      model.ORDER.forEach(id => {
        const lab = el("label", {class: "zsa-gd-choice"}, fs);
        const input = el("input", {type: "radio", name: "zsa-gd-ida", value: id, "data-zsa-key": "ida:" + id}, lab);
        input.checked = ans.value === id; if (locked) input.disabled = true;
        input.addEventListener("change", () => { ans.value = id; });
        el("span", {}, lab, GasName(id));
      });
      checkRow(task, "a", locked, () => ans.value ? judgeTube("a", [ans.value]) : {ok: false, note: [w("Pick one answer."), {}]});
    } else {
      const ans = ident.b, locked = ok(ans);
      const g = el("div", {class: "zsa-gd-toggle zsa-gd-picks", role: "group", "aria-labelledby": "zsa-gd-idb-label"}, task);
      el("p", {class: "zsa-gd-legend", id: "zsa-gd-idb-label"}, g, t("Which two gases are in Unknown B? Pick two."));
      model.ORDER.forEach(id => {
        const on = ans.picks.indexOf(id) >= 0;
        button(GasName(id), null, {"aria-pressed": on ? "true" : "false", class: "zsa-btn zsa-gd-togglebtn", "data-zsa-key": "idb:" + id, disabled: locked}, g, () => {
          ans.picks = on ? ans.picks.filter(x => x !== id) : ans.picks.concat(id);
          ans.result = null;
          drawTask("idb:" + id);
        });
      });
      checkRow(task, "b", locked, () => judgeTube("b", ans.picks));
    }
    if (ident[which].result) feedback(task, ident[which].result.ok, sayNote(ident[which].result.note), "zsa-gd-fb-id" + which);
    if (partDone(2)) nextPart(task, 3, t("Both unknowns are identified. Next, find the energy of one of the lines you measured."));
  }
  function checkRow(task, which, locked, judge) {
    const row = el("div", {class: "zsa-gd-row", hidden: locked}, task);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-id" + which}, row, () => {
      ident[which].result = judge();
      drawTask(); drawTrack(); drawBench();
      announce(sayNote(ident[which].result.note));
      if (!(ident[which].result.ok ? focusKey(which === "a" ? "tube:b" : "next") : focusKey("check-id" + which))) $("task-title").focus();
    });
  }

  // ---- Part 3: the light equations for the brightest line of Unknown A ----
  const STEP_NOTES = {
    meters: {right: w("Right. {nm} nm = {nm} × 10⁻⁹ m = {value}."), nine: w("Moving the decimal two places left makes the number smaller, so the exponent goes up by two: from −9 to −7."),
      eleven: w("When the decimal moves left, the exponent goes up, from −9 to −7, not down."), up: w("A nanometer is much smaller than a meter. Multiply by 10⁻⁹, not by 10⁹.")},
    frequency: {right: w("Right. ν = c ÷ λ = (2.998 × 10⁸ m/s) ÷ ({m}) = {value}."), flip: w("That is λ ÷ c. Rearrange c = λν to get ν = c ÷ λ."),
      times: w("That is c × λ. Rearrange c = λν to get ν = c ÷ λ."), nm: w("That used λ in nanometers. Use λ in meters, because c is in meters per second.")},
    energy: {right: w("Right. E = hν = (6.626 × 10⁻³⁴ J·s)({nu}) = {value}."), divide: w("That is h ÷ ν. The energy of a photon is E = hν, h times ν."),
      lambda: w("That is h × λ. Use the frequency: E = hν."), nm: w("That energy came from the frequency worked out in nanometers. Start from λ in meters.")}
  };
  const MOST = {
    right: w("Right. 410 nm comes from the biggest drop, n = 6 to n = 2. The shortest wavelength carries the most energy."),
    long: w("656 nm comes from the smallest drop, n = 3 to n = 2. A longer wavelength means less energy."),
    middle: w("486 nm comes from the n = 4 to n = 2 drop. A bigger drop gives a shorter wavelength and more energy."),
    same: w("Each line comes from a different drop, so each photon has a different energy.")
  };
  function stepEnergy(task) {
    const nm = model.brightest(run.a), L = model.light(nm);
    el("p", {}, task, t("The brightest line of Unknown A is at {nm} nm. Find the energy of one photon of this light, one step at a time.", {nm}));
    const known = el("ul", {class: "zsa-gd-known"}, task);
    el("li", {}, known, "λ = " + nm + " nm");
    el("li", {}, known, "c = 2.998 × 10⁸ m/s");
    el("li", {}, known, "h = 6.626 × 10⁻³⁴ J·s");
    el("li", {}, known, "c = λν, E = hν");
    const step = (id, legend, keys, values, salt, after) => choiceSet(task, {id, answer: checks[id], after, legend,
      choices: order(keys.map(k => [k, L[id][k]]), salt),
      judge: v => ({ok: v === "right", note: [STEP_NOTES[id][v], Object.assign({value: L[id].right}, values)]})});
    step("meters", t("Step 1. What is {nm} nm in meters?", {nm}), ["right", "nine", "eleven", "up"], {nm}, 21, "check-frequency");
    step("frequency", t("Step 2. What is the frequency of this light?"), ["right", "flip", "times", "nm"], {m: L.meters.right}, 22, "check-energy");
    step("energy", t("Step 3. What is the energy of one photon?"), ["right", "divide", "lambda", "nm"], {nu: L.frequency.right}, 23, "check-most");
    choiceSet(task, {id: "most", answer: checks.most, after: "next",
      legend: t("Look at hydrogen's drops on the bench. Which hydrogen line carries the most energy per photon?"),
      choices: order([["right", t("410 nm (violet)")], ["long", t("656 nm (red)")], ["middle", t("486 nm (blue green)")], ["same", t("All four carry the same energy, because they all come from hydrogen.")]], 24),
      judge: v => ({ok: v === "right", note: [MOST[v], {}]})});
    if (partDone(3)) nextPart(task, 4, t("A bigger drop between energy levels gives a photon with more energy, a higher frequency and a shorter wavelength. Now explain how the lines identify a gas."));
  }

  // ---- Part 4: claim, evidence and reasoning for Unknown B ----
  const GASBANK = model.ORDER.map(id => [id, CAPS[id]]);
  function spec() {
    const n = model.wavelengths(run, "b").length;
    return {
      claim: {text: w("Unknown B contains {first}. It also contains {second}."), blanks: {first: GASBANK, second: GASBANK}},
      evidence: {text: w("Unknown B has {count} bright lines. Each one matches a line of these two gases, and {missing}."),
        blanks: {count: [n - 2, n, n + 2].map(x => [String(x), String(x)]), missing: [["none", w("none of their lines is missing")], ["some", w("some of their lines are missing")]]}},
      reasoning: {text: w("Each element has {levels}. An electron that drops to a lower level gives off a photon whose energy equals {gap}. So each element gives off its own set of {set}."),
        blanks: {levels: [["levels", w("its own energy levels")], ["color", w("its own color")], ["mass", w("its own mass")]],
          gap: [["gap", w("the energy gap between the two levels")], ["higher", w("the energy of the higher level")], ["speed", w("the speed of light")]],
          set: [["wavelengths", w("wavelengths")], ["temperatures", w("temperatures")], ["masses", w("masses")]]},
        right: {levels: "levels", gap: "gap", set: "wavelengths"}}
    };
  }
  const BLANK_NAMES = {first: w("Word bank: first gas"), second: w("Word bank: second gas"), count: w("Word bank: number of lines"), missing: w("Word bank: missing lines"),
    levels: w("Word bank: what each element has"), gap: w("Word bank: photon energy"), set: w("Word bank: what the lines show")};
  const isGas = v => Object.prototype.hasOwnProperty.call(NAMES, v);
  function word(section, name, value) {
    const o = value ? section.blanks[name].find(x => x[0] === value) : null;
    if (!o) return kit.BLANK;
    if (isGas(o[0])) return name === "first" ? GasName(o[0]) : gasName(o[0]);
    return /^[0-9]/.test(o[1]) ? o[1] : t(o[1]);
  }
  function sentence(s, section) {
    const values = {};
    Object.keys(s[section].blanks).forEach(name => { values[name] = word(s[section], name, cer.picks[name]); });
    return t(s[section].text, values);
  }
  const REASON_NOTES = {levels: w("The lines come from electrons dropping between energy levels, and every element has its own levels."),
    gap: w("Photon energy = the energy gap between the two levels, not a little more and not a little less."),
    set: w("Each photon energy is one wavelength, so it shows up as one line on the scale.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["first", "second"])) res.claim = {ok: false, text: w("Choose a gas for each blank in your claim.")};
    else res.claim = model.identify(run, "b", [p.first, p.second]).ok && p.first !== p.second ? {ok: true} : {ok: false, text: w("Check each gas against Unknown B: one missing line rules a gas out.")};
    if (!allRecorded("b")) res.evidence = {ok: false, text: w("Record every line of Unknown B in part 2 first, then choose from your results.")};
    else if (missing(["count", "missing"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else res.evidence = p.count === String(model.wavelengths(run, "b").length) && p.missing === "none" ? {ok: true} : {ok: false, text: w("Count the lines you recorded for Unknown B, and check that every line of both gases is there.")};
    const rnames = Object.keys(s.reasoning.blanks);
    if (missing(rnames)) res.reasoning = {ok: false, text: w("Fill every blank in the reasoning.")};
    else {
      const off = rnames.find(n => p[n] !== s.reasoning.right[n]);
      res.reasoning = off ? {ok: false, text: REASON_NOTES[off]} : {ok: true};
    }
    res.all = res.claim.ok && res.evidence.ok && res.reasoning.ok;
    return res;
  }
  function builder(parent) {
    const s = spec(), res = cer.result || {};
    const box = el("section", {class: "zsa-gd-builder", "aria-labelledby": "zsa-gd-cer-title"}, parent);
    el("h3", {id: "zsa-gd-cer-title"}, box, t("What is in Unknown B?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-gd-cer"}, box);
      const h = el("p", {class: "zsa-gd-cer-head"}, sec);
      el("span", {class: "zsa-gd-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-gd-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-gd-cer-mark zsa-gd-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-gd-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, isGas(v) ? GasName(v) : /^[0-9]/.test(text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-gd", legend: t(BLANK_NAMES[name]), name: "zsa-gd-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-gd-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-gd-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation of what is in Unknown B. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench."));
    builder(task);
    if (!partDone(4)) return;
    const box = el("div", {class: "zsa-gd-done"}, task);
    el("p", {}, box, t("Each element has its own energy levels, so it gives off its own pattern of lines, like a fingerprint. Matching every line, and finding no missing ones, identifies the gases in a tube."));
    el("p", {class: "zsa-gd-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-gd", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-gd-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Gas Discharge Tube Lab")], [t("Run number (seed)"), String(seed)]];
    model.ORDER.forEach(id => rows.push([GasName(id), viewed.has(id) ? t(GLOWS[id]) + "; " + nmList(model.GASES[id].lines.map(l => l[0])) : kit.BLANK]));
    ["a", "b"].forEach(which => {
      rows.push([t("{tube}: lines recorded", {tube: tubeName(which)}), recorded[which].size ? nmList([...recorded[which]].sort((x, y) => x - y)) : kit.BLANK]);
      rows.push([t("{tube}: gases", {tube: tubeName(which)}), ok(ident[which]) ? idText(which) : kit.BLANK]);
    });
    const nm = model.brightest(run.a), L = model.light(nm);
    const steps = ["meters", "frequency", "energy"].every(k => ok(checks[k]));
    rows.push([t("Energy of the {nm} nm line", {nm}), steps ? "λ = " + L.meters.right + "; ν = " + L.frequency.right + "; E = " + L.energy.right : kit.BLANK]);
    const s = spec(), done = cer.result && cer.result.all;
    rows.push([t("Claim"), done ? sentence(s, "claim") : kit.BLANK]);
    rows.push([t("Evidence"), done ? sentence(s, "evidence") : kit.BLANK]);
    rows.push([t("Reasoning"), done ? sentence(s, "reasoning") : kit.BLANK]);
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
    kit.relink(root, i18n, ["zsa-gd-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-gd:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's part and
  // tube with the power supply off. Lines already recorded are kept. Focus stays on the Set up the lab button. No
  // answer is filled in and no line is recorded.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    if (s.gas) pick[1] = s.gas;
    if (s.tube) pick[2] = s.tube;
    power = false; recordNote = null;
    render();
  }
  root.addEventListener("zsa-gd:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does. Near the screen edge the page scrolls.
  (function () {
    var PAIRS = [{"from": ".zsa-gd-row .zsa-btn, .zsa-gd-toggle .zsa-btn", "to": ".zsa-gd-scene"}];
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
