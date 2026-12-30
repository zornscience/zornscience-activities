(function () {
  "use strict";
  // Gel Electrophoresis and Restriction Mapping Lab: the page. Four benches, each an animated scene:
  //   Gel box: an agarose gel in a box of buffer, wired to a power supply. Running it moves the loading dyes down the
  //   lanes for 15, 30 or 45 minutes while bubbles rise at both electrodes. Staining shows the DNA bands glowing on a
  //   blue light. With the wells at the red (+) electrode the DNA leaves the gel the wrong way.
  //   Ruler: the stained 45-minute gel beside a millimeter ruler. Measuring sweeps a line down the gel and marks every
  //   band, and the standard curve is graphed with size on a log scale or in base pairs.
  //   Plasmid X: a circular map beside a gel of three digests (EcoRI, BamHI, both). The map fills in as the steps are
  //   answered.
  //   DNA fingerprint: a gel of the crime scene evidence and four suspects, with guide lines that can be drawn across
  //   the gel from the evidence's bands.
  // Five parts:
  //   Part 1, Run a gel: which way DNA moves and why, and why short fragments move farther.
  //   Part 2, Standard curve: why size is graphed on a log scale, and Sample B's size from the curve.
  //   Part 3, Restriction map: EcoRI sites, the plasmid's length, and the map that fits all three lanes.
  //   Part 4, Fingerprint: the matching suspect, the relative who is ruled out, and how rare a full match is.
  //   Part 5, Explain it: a claim, evidence and reasoning builder (word banks) on whose DNA was at the scene.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same samples, plasmid and suspects.
  // The animation only shows what the numbers say: every distance and size is also in the readouts and the tables,
  // and with reduced motion a run, a stain or a measurement ends at once. Colors are never the only cue: electrodes
  // are labeled − and + in words, lanes are named, and bands are told apart by position, not color.
  const root = document.querySelector('[data-zsa-activity="gel-electrophoresis-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-ge:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ge:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-ge-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/college-biology/unit-6-gene-expression-and-regulation/6-8-biotechnology/";
  const ACTIVITY = "https://activities.zornscience.org/gel-electrophoresis-lab/";
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const f1 = model.f1;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-ge-runbar", "zsa-ge-track", "zsa-ge-bench", "zsa-ge-task", "zsa-ge-live", "zsa-ge-check"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value); });
    if (text !== undefined && text !== null) node.textContent = String(text);
    if (parent) parent.append(node);
    return node;
  }
  function svg(tag, attrs, parent, text) {
    const node = document.createElementNS(SVG, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined) node.setAttribute(key, String(value)); });
    if (text !== undefined && text !== null) node.textContent = String(text);
    if (parent) parent.append(node);
    return node;
  }
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    arrow: "M5 12h13M13 6l6 6-6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    bolt: "M13 2L4 14h7l-1 8 9-12h-7Z",
    stain: "M12 3C9 8 6 11 6 14.5a6 6 0 0 0 12 0C18 11 15 8 12 3Z",
    ruler: "M3 17L17 3l4 4L7 21ZM7 13l2 2M10 10l2 2M13 7l2 2",
    slow: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
    cut: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.1 7.9L20 20M8.1 16.1L20 4"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-ge-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // The button that starts a run keeps keyboard focus through the run and its result. While it can't be used it does
  // nothing and Tab skips it; a disabled button would drop focus to the top of the page.
  function runButton(label, iconName, attrs, parent, onClick) {
    const off = attrs.disabled;
    delete attrs.disabled;
    if (off) { attrs["aria-disabled"] = "true"; attrs.tabindex = "-1"; }
    return button(label, iconName, attrs, parent, off ? null : onClick);
  }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = String(text); }); }
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch.
  const say = note => note ? t(note[0], note[1] || {}) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-ge-feedback zsa-ge-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-ge-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }

  const SAMPLE_NAMES = {A: w("Sample A"), B: w("Sample B"), C: w("Sample C")};
  const DIGEST_NAMES = {eco: "EcoRI", bam: "BamHI", both: "EcoRI + BamHI"};
  const suspectName = n => t("Suspect {n}", {n});
  const bp = n => t("{n} bp", {n});
  const mm = d => t("{d} mm", {d: f1(d)});

  // ---- State ----
  // gel: part 1's gel (wells at the black "neg" or red "pos" electrode, the run time, and how far it has got:
  // "loaded", "ran" or "stained"); running: a run going on; staining: a stain going on.
  // measured: part 2's gel has been measured; measuring: the measurement going on; axis: the graph's size axis.
  // digested: part 3's gel has run; printed: part 4's gel has run; going: a part 3 or part 4 run going on;
  // guides: part 4's guide lines. checks: every multiple-choice answer; cer: part 5's word banks; slow: slow motion.
  let seed, run, part = 1, confirmNew = false, slow = false;
  let gel, running, staining, measured, measuring, axis = "log", digested, printed, going, guides, checks, cer, note;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function freshGel(time, wells) { return {wells: wells || "neg", time: time || 45, state: "loaded", lost: false}; }
  function clearWork() {
    gel = freshGel(); running = null; staining = null; measured = false; measuring = null; digested = false; printed = false; going = null; guides = false;
    checks = {charge: blankAnswer(), shortest: blankAnswer(), pores: blankAnswer(), curve: blankAnswer(), sizeB: blankAnswer(),
      sites: blankAnswer(), length: blankAnswer(), map: blankAnswer(), match: blankAnswer(), relative: blankAnswer(), odds: blankAnswer()};
    cer = {picks: {}, result: null};
    note = null; axis = "log";
  }
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const ok = a => !!(a && a.result && a.result.ok);
  const PART_KEYS = {1: ["charge", "shortest", "pores"], 2: ["curve", "sizeB"], 3: ["sites", "length", "map"], 4: ["match", "relative", "odds"]};
  const partDone = n => n === 5 ? !!(cer.result && cer.result.all) : PART_KEYS[n].every(k => ok(checks[k]));

  // ---- Run bar ----
  function busy() { return !!(running || staining || measuring || going); }
  function anyWork() {
    return gel.state !== "loaded" || measured || digested || printed || Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length > 0;
  }
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-ge-barinfo"}, bar);
    el("p", {class: "zsa-ge-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-ge-barmeta"}, info, t("Every run has its own samples, Plasmid X and suspects. 1% agarose gel at 100 V."));
    const side = el("div", {class: "zsa-ge-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-ge-confirm", id: "zsa-ge-confirm"}, side, t("A new run gives new samples, a new plasmid and new suspects, and clears your results and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-ge-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Slow motion"), "slow", {class: "zsa-btn zsa-ge-slow", "aria-pressed": slow ? "true" : "false", "data-zsa-key": "slow"}, side, () => {
        slow = !slow; drawBar(); focusKey("slow");
        announce(slow ? t("Slow motion is on: runs, stains and measurements play at one fifth of their speed.") : t("Slow motion is off."));
      });
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        if (!anyWork()) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The samples, Plasmid X and the suspects are new, and your results and answers are cleared."));
    $("task-title").focus();
  }
  const pace = () => slow ? 0.2 : 1;

  // ---- Progress track: five parts, each a button ----
  const PARTS = {1: w("Run a gel"), 2: w("Standard curve"), 3: w("Restriction map"), 4: w("Fingerprint"), 5: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4, 5].forEach(n => {
      const li = el("li", {class: "zsa-ge-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-ge-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-ge-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-ge-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    if (busy()) finishAll();
    part = n;
    note = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 5", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Animation ----
  // One loop moves whatever the scene on the page has. The scene keeps its moving parts in `anim`; drawing a new scene
  // replaces them. A scene with nothing left to move sleeps.
  let anim = null, frame = 0, last = 0;
  function loop(now) {
    frame = 0;
    if (!anim || !anim.node.isConnected) { anim = null; return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    const more = anim.step(dt);
    if (frame || more === false) return;
    frame = requestAnimationFrame(loop);
  }
  function startLoop() { if (!frame && anim && !reduced()) { last = 0; frame = requestAnimationFrame(loop); } }
  function gradient(defs, id, stops, x2, y2) {
    const g = svg("linearGradient", {id, x1: 0, y1: 0, x2: x2 || 0, y2: y2 === undefined ? 1 : y2}, defs);
    stops.forEach(([o, c, a]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": a === undefined ? 1 : a}, g));
  }
  const label = (pic, x, y, text, attrs) => svg("text", Object.assign({x, y, class: "zsa-ge-svgtiny", fill: "#1f2937", "aria-hidden": "true"}, attrs || {}), pic, text);
  // A caption wrapped to lines of at most `max` characters (the scene's words grow on a phone, so keep lines short).
  function caption(pic, x, y, text, attrs, max) {
    const words = String(text).split(" "), rows = [];
    words.forEach(word => {
      const lastRow = rows.length - 1;
      if (lastRow >= 0 && (rows[lastRow] + " " + word).length <= (max || 24)) rows[lastRow] += " " + word; else rows.push(word);
    });
    const node = label(pic, x, y, "", Object.assign({"text-anchor": "middle"}, attrs || {}));
    rows.forEach((row, i) => svg("tspan", {x, dy: i ? "1.2em" : "0"}, node, row));
    return node;
  }
  // A display with a label above a value.
  function lcd(pic, x, y, wd, title, value, height) {
    svg("rect", {x, y, width: wd, height: height || 62, rx: 10, fill: "#0f172a", stroke: "#334155", "stroke-width": 1.5}, pic);
    svg("text", {x: x + 12, y: y + (height ? 28 : 22), class: height ? "zsa-ge-svgpanel" : "zsa-ge-svgtiny", fill: "#cbd5e1", "aria-hidden": "true"}, pic, title);
    return svg("text", {x: x + wd - 12, y: y + (height ? height - 11 : 52), "text-anchor": "end", class: "zsa-ge-lcd", fill: "#7dd3fc", "aria-hidden": "true"}, pic, value);
  }

  const phone = window.matchMedia("screen and (max-width:640px)");

  // ---- The gel, drawn from above ----
  // o: {x, y, w, h: the buffer chamber; lanes: [{key, label, bands: [{d, double}]}]; wells: "neg" or "pos";
  // view: "run" (the loading dyes show, the DNA does not) or "stained" (the DNA bands glow on a blue light);
  // f: how far the run has got, as a share of a 45-minute run; labels: ladder sizes beside lane 1; guides: y lines}.
  // DNA always moves toward the red (+) electrode, so with the wells at the red electrode it leaves the gel upward.
  const GLOW = "#fef08a", TOP_WIRE = 8;
  function gelPic(pic, defs, prefix, o) {
    const stained = o.view === "stained", reversed = o.wells === "pos";
    const gx = o.x + 22, gy = o.y + 34, gw = o.w - 44, gh = o.h - 68;
    const wellY = gy + 14, topY = wellY + 7, bottomY = gy + gh - 10;
    const Y = d => topY + d / model.GEL_MM * (bottomY - topY);
    const lw = gw / o.lanes.length;
    if (!stained) {
      gradient(defs, prefix + "-buffer", [[0, "#bae6fd"], [1, "#7dd3fc"]]);
      svg("rect", {x: o.x, y: o.y, width: o.w, height: o.h, rx: 14, fill: "url(#" + prefix + "-buffer)", stroke: "#0c4a6e", "stroke-width": 3}, pic);
      // The electrodes: a platinum wire across each end, colored and signed
      const topColor = reversed ? "#dc2626" : "#111827", bottomColor = reversed ? "#111827" : "#dc2626";
      // The top wire sits above the lane labels, so it never crosses them.
      svg("path", {d: `M${o.x + 12} ${o.y + TOP_WIRE}H${o.x + o.w - 12}`, stroke: topColor, "stroke-width": 4, "stroke-linecap": "round"}, pic);
      svg("path", {d: `M${o.x + 12} ${o.y + o.h - 16}H${o.x + o.w - 12}`, stroke: bottomColor, "stroke-width": 4, "stroke-linecap": "round"}, pic);
      const sign = (cx, cy, color, text) => {
        svg("circle", {cx, cy, r: 13, fill: color, stroke: "#ffffff", "stroke-width": 2}, pic);
        label(pic, cx, cy + 6, text, {"text-anchor": "middle", fill: "#ffffff", class: "zsa-ge-svgsmall"});
      };
      sign(o.x + 22, o.y + 16, topColor, reversed ? "+" : "−");
      sign(o.x + 22, o.y + o.h - 16, bottomColor, reversed ? "−" : "+");
    } else {
      gradient(defs, prefix + "-light", [[0, "#1e1b4b"], [1, "#312e81"]]);
      svg("rect", {x: o.x, y: o.y, width: o.w, height: o.h, rx: 14, fill: "url(#" + prefix + "-light)", stroke: "#0f172a", "stroke-width": 3}, pic);
      const glow = svg("filter", {id: prefix + "-glow", x: -0.5, y: -2, width: 2, height: 5}, defs);
      svg("feGaussianBlur", {stdDeviation: 2.2, result: "b"}, glow);
      const merge = svg("feMerge", {}, glow);
      svg("feMergeNode", {in: "b"}, merge);
      svg("feMergeNode", {in: "SourceGraphic"}, merge);
    }
    // The gel slab and its wells
    svg("rect", {x: gx, y: gy, width: gw, height: gh, rx: 4, fill: stained ? "#1e1b4b" : "#f1f5f9", opacity: stained ? 1 : 0.78, stroke: stained ? "#4338ca" : "#94a3b8", "stroke-width": 1.5}, pic);
    const dyes = [];
    o.lanes.forEach((lane, i) => {
      const cx = gx + lw * (i + 0.5), bw = Math.min(46, lw * 0.62);
      svg("rect", {x: cx - bw / 2, y: wellY - 4, width: bw, height: 7, rx: 1.5, fill: stained ? "#312e81" : "#475569"}, pic);
      label(pic, cx, gy - 8, lane.label, {"text-anchor": "middle", fill: stained ? "#e0e7ff" : "#0f172a", class: "zsa-ge-svgsmall"});
      if (stained && !o.lost) {
        lane.bands.forEach(b => {
          const y = Y(b.d * o.f);
          svg("rect", {x: cx - bw / 2, y: y - (b.double ? 3.2 : 2.2), width: bw, height: b.double ? 6.4 : 4.4, rx: 2, fill: GLOW, opacity: b.double ? 1 : 0.88,
            filter: "url(#" + prefix + "-glow)"}, pic);
        });
      }
      if (!stained) {
        // Two loading dyes: a purple one that runs with short DNA and a teal one that runs with long DNA.
        const fast = svg("rect", {x: cx - bw / 2, y: wellY, width: bw, height: 5, rx: 2, fill: "#7c3aed", opacity: 0.85}, pic);
        const slowDye = svg("rect", {x: cx - bw / 2, y: wellY, width: bw, height: 5, rx: 2, fill: "#0d9488", opacity: 0.8}, pic);
        dyes.push({fast, slow: slowDye, cx, bw});
      }
    });
    if (o.labels && stained && !o.lost) ladderLabels(pic, gx, Y, o.f, o.labelX, o.labelInk);
    if (o.guides) o.guides.forEach(d => svg("path", {d: `M${gx + 4} ${Y(d)}H${gx + gw - 4}`, stroke: "#f9a8d4", "stroke-width": 1.6, "stroke-dasharray": "6 5", opacity: 0.95}, pic));
    // Moving dyes: d is in mm for a 45-minute run, scaled by f; reversed, they climb out of the wells and fade.
    const fastD = model.distance(run, 300), slowD = model.distance(run, 4000);
    function setDyes(f) {
      dyes.forEach(dy => {
        [[dy.fast, fastD], [dy.slow, slowD]].forEach(([node, d]) => {
          if (reversed) {
            const rise = d * f / model.GEL_MM * (bottomY - topY);
            node.setAttribute("y", (wellY - rise).toFixed(1));
            node.setAttribute("opacity", Math.max(0, 0.85 - rise / 40).toFixed(2));
          } else node.setAttribute("y", (Y(d * f) - 2.5).toFixed(1));
        });
      });
    }
    setDyes(o.f || 0);
    return {setDyes, Y, gx, gy, gw, gh, lw, bubbles: (count, side) => bubbleSet(pic, o, side, count)};
  }
  // Ladder sizes to the left of lane 1, spread evenly, each with a leader line to its band.
  function ladderLabels(pic, gx, Y, f, labelX, ink) {
    const bands = model.ladderBands(run), top = Y(bands[0].d * f) - 6, bottom = Y(bands[bands.length - 1].d * f) + 6;
    const step = (bottom - top) / (bands.length - 1);
    bands.forEach((b, i) => {
      const ty = top + i * step;
      label(pic, labelX, ty + 5, bp(b.bp), {"text-anchor": "end", fill: ink || "#e0e7ff"});
      svg("path", {d: `M${labelX + 4} ${ty}L${gx - 2} ${Y(b.d * f)}`, stroke: ink ? "#64748b" : "#a5b4fc", "stroke-width": 1}, pic);
    });
  }
  // Bubbles at an electrode while the current runs (more at the negative electrode, where hydrogen forms).
  function bubbleSet(pic, o, side, count) {
    const list = [], y0 = side === "top" ? o.y + TOP_WIRE : o.y + o.h - 16, rise = side === "top" ? 6 : 12;
    for (let k = 0; k < count; k++) list.push({node: svg("circle", {cx: o.x + 50 + (k * 53) % (o.w - 80), cy: y0, r: 2 + (k % 3), fill: "#ffffff", opacity: 0, stroke: "#0369a1", "stroke-width": 0.8}, pic), k, y0});
    return {list, step(time) { list.forEach(b => { const ph = (time * 0.9 + b.k * 0.173) % 1; b.node.setAttribute("cy", (b.y0 - ph * rise).toFixed(1)); b.node.setAttribute("opacity", (0.9 * (1 - ph)).toFixed(2)); }); },
      off() { list.forEach(b => b.node.setAttribute("opacity", 0)); }};
  }

  // ---- Bench 1: run a gel ----
  // Drawn 760 by 470. The gel box on the left (four lanes: the ladder and Samples A, B and C) and the power supply on
  // the right, with its leads. A run plays the chosen time in 5 s: the dyes move and the timer counts. Staining turns
  // the view into the gel on a blue light, with the DNA glowing.
  const LANES1 = [["L", w("Ladder")], ["A", w("Sample A")], ["B", w("Sample B")], ["C", w("Sample C")]];
  function lanes1(minutes) {
    return LANES1.map(([key]) => ({key, label: key === "L" ? t("L") : key,
      bands: key === "L" ? model.ladderBands(run).map(b => ({d: b.d})) : [{d: model.sampleDistance(run, key, minutes)}]}));
  }
  function gelTitle() {
    const parts = [t("A gel box with four lanes: the DNA ladder (L) and Samples A, B and C.")];
    parts.push(gel.wells === "neg" ? t("The wells are at the black (−) electrode.") : t("The wells are at the red (+) electrode."));
    if (gel.state === "loaded") parts.push(t("Run time: {n} minutes. Not run yet.", {n: gel.time}));
    else if (gel.lost) parts.push(t("The DNA ran out of the wells toward the red (+) electrode and into the buffer."));
    else if (gel.state === "ran") parts.push(t("Ran {n} minutes. The DNA cannot be seen until the gel is stained.", {n: gel.time}));
    else parts.push(t("Stained after {n} minutes: Sample A moved {a}, Sample B {b} and Sample C {c}.", {n: gel.time,
      a: mm(model.sampleDistance(run, "A", gel.time)), b: mm(model.sampleDistance(run, "B", gel.time)), c: mm(model.sampleDistance(run, "C", gel.time))}));
    return parts.join(" ");
  }
  function drawGelScene(box) {
    const prefix = "zsa-ge-g";
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-ge-scene", role: "img", "aria-labelledby": "zsa-ge-scene-title"}, box);
    svg("title", {id: "zsa-ge-scene-title"}, pic, gelTitle());
    const defs = svg("defs", {}, pic);
    gradient(defs, prefix + "-wall", [[0, "#f8fafc"], [1, "#e2e8f0"]]);
    gradient(defs, prefix + "-bench", [[0, "#a16207"], [1, "#713f12"]]);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#" + prefix + "-wall)"}, pic);
    svg("rect", {x: 0, y: 430, width: 760, height: 40, fill: "url(#" + prefix + "-bench)"}, pic);
    const stained = gel.state === "stained";
    const f = gel.state === "loaded" ? 0 : (gel.time / model.RUN_MIN);
    const g = gelPic(pic, defs, prefix, {x: stained ? 110 : 30, y: 22, w: stained ? 380 : 440, h: 400, lanes: lanes1(model.RUN_MIN), wells: gel.wells,
      view: stained ? "stained" : "run", f: running ? 0 : f, lost: gel.lost, labels: true, labelX: 100, labelInk: "#1e293b"});
    // Leads first, so they run behind the power supply (the black lead goes to the black electrode, the red to the red)
    const PX = 520, small = phone.matches;
    const reversed = gel.wells === "pos";
    if (!stained) {
      const topY = 22 + TOP_WIRE, bottomY = 22 + 400 - 16, endX = 30 + 440 - 12;
      const blackTo = reversed ? bottomY : topY, redTo = reversed ? topY : bottomY;
      svg("path", {d: `M${PX + 70} 310C${PX + 40} 360 ${endX + 40} ${blackTo} ${endX} ${blackTo}`, stroke: "#111827", "stroke-width": 5, fill: "none", "stroke-linecap": "round"}, pic);
      svg("path", {d: `M${PX + 150} 310C${PX + 150} 380 ${endX + 60} ${redTo} ${endX} ${redTo}`, stroke: "#dc2626", "stroke-width": 5, fill: "none", "stroke-linecap": "round"}, pic);
    }
    // The power supply, with a key to its leads
    // On a phone it is a little larger, so its words can be.
    const at = small ? {x: 498, y: 8, w: 254, h: 278, title: 36, lcd: [48, 128], lead: 222, step: 38}
      : {x: PX, y: 50, w: 220, h: 236, title: 74, lcd: [84, 152], lead: 235, step: 28};
    svg("rect", {x: at.x, y: at.y, width: at.w, height: at.h, rx: 14, fill: "#334155", stroke: "#0f172a", "stroke-width": 2}, pic);
    label(pic, at.x + at.w / 2, at.title, t("Power supply"), {"text-anchor": "middle", class: "zsa-ge-svgpanel", fill: "#f8fafc"});
    const show = (i, title, value) => small ? lcd(pic, at.x + 10, at.lcd[i], at.w - 20, title, value, 74) : lcd(pic, at.x + 14, at.lcd[i], 192, title, value);
    show(0, t("Voltage"), running ? "100 V" : "0 V");
    const clock = show(1, t("Timer"), (gel.state === "loaded" && !running ? 0 : gel.time) + " min");
    if (running) clock.textContent = "0 min";
    [[w("Black lead (−)"), "#0b0f19"], [w("Red lead (+)"), "#ef4444"]].forEach(([text, color], i) => {
      const x0 = at.x + (small ? 12 : 16), y0 = at.lead + i * at.step, long = small ? 12 : 20;
      svg("path", {d: `M${x0} ${y0}h${long}`, stroke: "#cbd5e1", "stroke-width": 9, "stroke-linecap": "round"}, pic);
      svg("path", {d: `M${x0} ${y0}h${long}`, stroke: color, "stroke-width": 5, "stroke-linecap": "round"}, pic);
      label(pic, x0 + long + 10, y0 + (small ? 8 : 5), t(text), {class: "zsa-ge-svgpanel", fill: "#f8fafc"});
    });
    if (!stained) {
      const jack = (x, color) => svg("circle", {cx: x, cy: 300, r: 10, fill: color, stroke: "#0f172a", "stroke-width": 2}, pic);
      jack(PX + 70, "#111827"); jack(PX + 150, "#dc2626");
      if (!gel.lost) label(pic, small ? 380 : 250, 455, t("Purple and teal: loading dyes"), {"text-anchor": "middle", class: "zsa-ge-svgpanel", fill: "#fef3c7"});
    } else {
      caption(pic, PX + 110, 330, t("Stained gel on a blue light"), {class: "zsa-ge-svgsmall", fill: "#0f172a"}, 16);
    }
    if (!running && !staining) return;
    if (staining) {
      anim = {node: pic, step(dt) {
        if (!staining) return false;
        staining.el += dt * pace();
        pic.setAttribute("opacity", String(0.4 + 0.6 * Math.min(1, staining.el / 1.2)));
        if (staining.el >= 1.2) { finishStain(); return false; }
        return true;
      }};
      startLoop();
      return;
    }
    const top = g.bubbles(reversed ? 4 : 8, "top"), bottom = g.bubbles(reversed ? 8 : 4, "bottom");
    anim = {node: pic, step(dt) {
      if (!running) return false;
      running.el += dt * pace();
      const share = Math.min(1, running.el / 5);
      g.setDyes(share * gel.time / model.RUN_MIN);
      clock.textContent = Math.round(share * gel.time) + " min";
      top.step(running.el); bottom.step(running.el);
      if (share >= 1) { finishRun(); return false; }
      return true;
    }};
    startLoop();
  }
  function startRun() {
    if (busy() || gel.state !== "loaded") return;
    running = {el: 0};
    note = [w("Running at 100 V. The DNA cannot be seen yet; the loading dyes show how far the run has got."), {}];
    if (reduced()) { finishRun(true); return; }
    drawBench("run"); drawTask("run");
    announce(t(note[0]));
  }
  function finishRun(quiet) {
    if (!running) return;
    running = null;
    gel.state = "ran";
    gel.lost = gel.wells === "pos";
    note = gel.lost ? [w("The dyes left the wells toward the red (+) electrode and ran into the buffer. The DNA went the same way. Pour a new gel with the wells at the black (−) electrode."), {}]
      : [w("The run is over. Stain the gel to see the DNA."), {}];
    redrawAfter(quiet ? "stain" : null);
  }
  function startStain() {
    if (busy() || gel.state !== "ran") return;
    staining = {el: 0};
    gel.state = "stained";
    if (reduced()) { finishStain(true); return; }
    drawBench("stain"); drawTask("stain");
  }
  function finishStain(quiet) {
    if (!staining) return;
    staining = null;
    note = gel.lost ? [w("No bands: the DNA left the gel. Pour a new gel with the wells at the black (−) electrode."), {}]
      : [w("Stained. The bands glow on the blue light. Each band is DNA of one size."), {}];
    redrawAfter(quiet ? "pour" : null);
  }
  function redrawAfter(fallback) {
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || fallback); drawTask(key || fallback); drawTrack(); drawBar();
    announce(say(note));
  }
  function pour() {
    if (busy()) return;
    gel = freshGel(gel.time, gel.wells);
    note = [w("A new gel is poured and loaded."), {}];
    drawBench("run"); drawTask("run");
    announce(t(note[0]));
  }
  function setGel(key, value, focus) {
    if (busy() || gel.state !== "loaded") return;
    gel[key] = value; note = null;
    drawBench(focus); drawTask(focus);
    announce(key === "wells" ? (value === "neg" ? t("The wells are at the black (−) electrode.") : t("The wells are at the red (+) electrode."))
      : t("Run time: {n} minutes.", {n: value}));
  }
  function toggles(parent, id, legend, options, current, onPick, disabled) {
    const g1 = el("div", {class: "zsa-ge-toggle", role: "group", "aria-labelledby": "zsa-ge-" + id + "label"}, parent);
    el("p", {class: "zsa-ge-legend", id: "zsa-ge-" + id + "label"}, g1, legend);
    options.forEach(([value, text]) => button(text, null, {"aria-pressed": current === value ? "true" : "false", class: "zsa-btn zsa-ge-togglebtn",
      "data-zsa-key": id + ":" + value, disabled: disabled ? true : null}, g1, () => onPick(value, id + ":" + value)));
  }
  function gelControls(parent) {
    const box = el("div", {class: "zsa-ge-controls"}, parent);
    const locked = busy() || gel.state !== "loaded";
    toggles(box, "wells", t("Wells at the"), [["neg", t("Black (−) electrode")], ["pos", t("Red (+) electrode")]], gel.wells, (v, k) => setGel("wells", v, k), locked);
    toggles(box, "time", t("Run time"), model.TIMES.map(n => [n, t("{n} min", {n})]), gel.time, (v, k) => setGel("time", v, k), locked);
    const row = el("div", {class: "zsa-ge-row"}, box);
    runButton(running ? t("Running") : t("Run the gel"), "bolt", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "run", disabled: gel.state !== "loaded" || busy() ? true : null}, row, startRun);
    runButton(t("Stain the gel"), "stain", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "stain", disabled: gel.state !== "ran" || busy() ? true : null}, row, startStain);
    button(t("Pour a new gel"), "refresh", {class: "zsa-btn zsa-ge-preset", "data-zsa-key": "pour", disabled: gel.state === "loaded" || busy() ? true : null}, row, pour);
  }
  function gelReadouts(parent) {
    const box = el("div", {class: "zsa-ge-readouts"}, parent);
    const r = el("p", {class: "zsa-ge-readout", id: "zsa-ge-read-gel"}, box);
    if (gel.state === "stained" && !gel.lost) {
      r.textContent = t("Distance from the well after {n} minutes: Sample A {a}, Sample B {b}, Sample C {c}.", {n: gel.time,
        a: mm(model.sampleDistance(run, "A", gel.time)), b: mm(model.sampleDistance(run, "B", gel.time)), c: mm(model.sampleDistance(run, "C", gel.time))});
    } else if (gel.lost) r.textContent = t("The DNA ran out of the wells toward the red (+) electrode and into the buffer.");
    else if (gel.state === "ran") r.textContent = t("Ran {n} minutes. The DNA cannot be seen until the gel is stained.", {n: gel.time});
    else r.textContent = gel.wells === "neg" ? t("The wells are at the black (−) electrode.") + " " + t("Run time: {n} minutes.", {n: gel.time})
      : t("The wells are at the red (+) electrode.") + " " + t("Run time: {n} minutes.", {n: gel.time});
  }
  function gelTable(parent) {
    const wrap = el("div", {class: "zsa-ge-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table:gel", "aria-labelledby": "zsa-ge-cap-gel"}, parent);
    const table = el("table", {class: "zsa-ge-table"}, wrap);
    el("caption", {id: "zsa-ge-cap-gel"}, table, t("Your gel: distance each sample moved from its well"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Lane"), t("DNA"), t("Run time (min)"), t("Distance (mm)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    const seen = gel.state === "stained" && !gel.lost;
    LANES1.forEach(([key, name], i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      el("td", {}, row, key === "L" ? t("DNA ladder (10 sizes from 10000 bp to 250 bp)") : t(name));
      el("td", {class: "zsa-ge-num"}, row, gel.state === "loaded" ? "?" : String(gel.time));
      el("td", {class: "zsa-ge-num"}, row, key === "L" ? t("See part 2") : seen ? f1(model.sampleDistance(run, key, gel.time)) : gel.lost ? t("Lost") : "?");
    });
  }

  // ---- Bench 2: the standard curve ----
  // Drawn 760 by 470. The stained 45-minute gel (lane 1 the ladder, with its sizes on the left) beside a millimeter
  // ruler that starts at the wells, and a panel with the reading. Measuring sweeps a line down the gel in 3 s and
  // marks every band.
  function curveTitle() {
    const parts = [t("The stained gel after 45 minutes, beside a millimeter ruler that starts at the wells.")];
    if (measured) parts.push(t("Every band is measured: the ladder bands and Samples A, B and C are in the table."));
    return parts.join(" ");
  }
  function drawCurveScene(box) {
    const prefix = "zsa-ge-r";
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-ge-scene", role: "img", "aria-labelledby": "zsa-ge-scene-title"}, box);
    svg("title", {id: "zsa-ge-scene-title"}, pic, curveTitle());
    const defs = svg("defs", {}, pic);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "#0f172a"}, pic);
    const g = gelPic(pic, defs, prefix, {x: 110, y: 14, w: 400, h: 442, lanes: lanes1(model.RUN_MIN), wells: "neg", view: "stained", f: 1, labels: true, labelX: 100});
    // The ruler, 0 at the wells
    const RX = g.gx + g.gw + 16;
    svg("rect", {x: RX, y: g.Y(0) - 10, width: 44, height: g.Y(model.GEL_MM) - g.Y(0) + 20, rx: 4, fill: "#fefce8", stroke: "#a16207"}, pic);
    for (let d = 0; d <= model.GEL_MM; d += 1) {
      const y = g.Y(d), long = d % 10 === 0, mid = d % 5 === 0;
      svg("path", {d: `M${RX} ${y}h${long ? 18 : mid ? 12 : 7}`, stroke: "#713f12", "stroke-width": long ? 1.6 : 1}, pic);
      if (long) label(pic, RX + 40, y + 5, String(d), {"text-anchor": "end", fill: "#713f12"});
    }
    label(pic, RX + 22, g.Y(model.GEL_MM) + 30, "mm", {"text-anchor": "middle", fill: "#e2e8f0"});
    // The reading panel
    const PX = 640;
    const read = lcd(pic, PX - 20, 40, 130, t("Reading"), measured ? "✓" : "0.0 mm");
    caption(pic, PX + 45, 140, t("Lane 1: ladder. Lanes 2 to 4: Samples A, B and C."), {fill: "#e2e8f0"}, 14);
    const cursor = svg("path", {d: `M${g.gx - 6} ${g.Y(0)}H${RX + 44}`, stroke: "#f472b6", "stroke-width": 2.5, opacity: measuring ? 1 : 0}, pic);
    const marks = [];
    lanes1(model.RUN_MIN).forEach((lane, i) => lane.bands.forEach(b => {
      const cx = g.gx + g.lw * (i + 0.5);
      marks.push({d: b.d, node: svg("path", {d: `M${cx + g.lw * 0.33} ${g.Y(b.d)}l10 -6v12Z`, fill: "#f472b6", opacity: measured ? 1 : 0}, pic)});
    }));
    if (!measuring) return;
    anim = {node: pic, step(dt) {
      if (!measuring) return false;
      measuring.el += dt * pace();
      const share = Math.min(1, measuring.el / 3), d = share * model.GEL_MM;
      cursor.setAttribute("d", `M${g.gx - 6} ${g.Y(d).toFixed(1)}H${RX + 44}`);
      read.textContent = f1(d) + " mm";
      marks.forEach(m => { if (m.d <= d) m.node.setAttribute("opacity", 1); });
      if (share >= 1) { finishMeasure(); return false; }
      return true;
    }};
    startLoop();
  }
  function startMeasure() {
    if (busy() || measured) return;
    measuring = {el: 0};
    note = [w("Measuring each band from the bottom of its well."), {}];
    if (reduced()) { finishMeasure(true); return; }
    drawBench("measure"); drawTask("measure");
    announce(t(note[0]));
  }
  function finishMeasure(quiet) {
    if (!measuring) return;
    measuring = null;
    measured = true;
    note = [w("Every band is measured. The table and the graph show the distances."), {}];
    redrawAfter(quiet ? "measure" : null);
  }
  function curveControls(parent) {
    const box = el("div", {class: "zsa-ge-controls"}, parent);
    const row = el("div", {class: "zsa-ge-row"}, box);
    runButton(measuring ? t("Measuring") : measured ? t("Measured") : t("Measure the bands"), "ruler", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "measure",
      disabled: measured || busy() ? true : null}, row, startMeasure);
  }
  function curveTable(parent) {
    const wrap = el("div", {class: "zsa-ge-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table:curve", "aria-labelledby": "zsa-ge-cap-curve"}, parent);
    const table = el("table", {class: "zsa-ge-table"}, wrap);
    el("caption", {id: "zsa-ge-cap-curve"}, table, t("Standard curve data: 45 minutes at 100 V"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Band"), t("Size (bp)"), t("log₁₀ of size"), t("Distance (mm)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    model.ladderBands(run).forEach(b => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, t("Ladder"));
      el("td", {class: "zsa-ge-num"}, row, String(b.bp));
      el("td", {class: "zsa-ge-num"}, row, Math.log10(b.bp).toFixed(2));
      el("td", {class: "zsa-ge-num"}, row, measured ? f1(b.d) : "?");
    });
    model.SAMPLES.forEach(n => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, t(SAMPLE_NAMES[n]));
      el("td", {class: "zsa-ge-num"}, row, n === "B" && ok(checks.sizeB) ? t("about {n}", {n: model.sizeSteps(run, "B").right}) : "?");
      el("td", {class: "zsa-ge-num"}, row, "?");
      el("td", {class: "zsa-ge-num"}, row, measured ? f1(model.sampleDistance(run, n)) : "?");
    });
  }
  // The standard curve: size against distance, with size on a log scale (a straight line) or in base pairs (a curve).
  function curveGraph(parent) {
    const box = el("section", {class: "zsa-ge-graph", "aria-labelledby": "zsa-ge-graph-title"}, parent);
    el("h3", {id: "zsa-ge-graph-title"}, box, t("Graph: size of each ladder band against distance"));
    const g1 = el("div", {class: "zsa-ge-toggle", role: "group", "aria-labelledby": "zsa-ge-axislabel"}, box);
    el("p", {class: "zsa-ge-legend", id: "zsa-ge-axislabel"}, g1, t("Size axis"));
    [["log", t("Log scale")], ["bp", t("Base pairs")]].forEach(([v, text]) => button(text, null, {"aria-pressed": axis === v ? "true" : "false", class: "zsa-btn zsa-ge-togglebtn",
      "data-zsa-key": "axis:" + v}, g1, () => { axis = v; drawBench("axis:" + v); announce(v === "log" ? t("Size on a log scale.") : t("Size in base pairs.")); }));
    const line = model.fit(run), bands = model.ladderBands(run);
    const showB = ok(checks.sizeB), dB = model.sampleDistance(run, "B");
    const desc = !measured ? t("No points yet. Measure the bands to plot them.")
      : (axis === "log" ? t("With size on a log scale, the ladder's points fall on a straight line.") : t("With size in base pairs, the ladder's points fall on a curve that bends sharply."))
        + (showB ? " " + t("Sample B moved {d} and is about {n} bp.", {d: mm(dB), n: model.sizeSteps(run, "B").right}) : "");
    const W = 540, H = 320, L = 70, Bm = 48, R = 20, TOP = 16;
    const X = d => L + d / model.GEL_MM * (W - L - R);
    const logY = n => H - Bm - (Math.log10(n) - 2) / 2.2 * (H - Bm - TOP);
    const bpY = n => H - Bm - n / 11000 * (H - Bm - TOP);
    const Y = axis === "log" ? logY : bpY;
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-ge-plot", role: "img", "aria-labelledby": "zsa-ge-plot-title"}, box);
    svg("title", {id: "zsa-ge-plot-title"}, pic, desc);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    const ticks = axis === "log" ? [100, 200, 500, 1000, 2000, 5000, 10000] : [0, 2000, 4000, 6000, 8000, 10000];
    ticks.forEach(v => {
      svg("path", {d: `M${L} ${Y(v)}H${W - R}`, stroke: "#e2e8f0"}, pic);
      svg("text", {x: L - 8, y: Y(v) + 5, "text-anchor": "end", class: "zsa-ge-axis", "aria-hidden": "true"}, pic, String(v));
    });
    for (let d = 0; d <= model.GEL_MM; d += 10) svg("text", {x: X(d), y: H - Bm + 22, "text-anchor": "middle", class: "zsa-ge-axis", "aria-hidden": "true"}, pic, String(d));
    svg("path", {d: `M${L} ${TOP}V${H - Bm}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    if (measured) {
      if (axis === "log") svg("path", {d: `M${X(5)} ${logY(model.estimate(line, 5))}L${X(55)} ${logY(model.estimate(line, 55))}`, stroke: "#4338ca", "stroke-width": 2.5, "stroke-dasharray": "8 5"}, pic);
      else svg("path", {d: bands.map((b, i) => (i ? "L" : "M") + X(b.d).toFixed(1) + " " + bpY(b.bp).toFixed(1)).join(""), stroke: "#4338ca", "stroke-width": 2.5, fill: "none"}, pic);
      bands.forEach(b => svg("circle", {cx: X(b.d), cy: Y(b.bp), r: 5.5, fill: "#4338ca", stroke: "#ffffff", "stroke-width": 2}, pic));
      model.SAMPLES.forEach(n => {
        const d = model.sampleDistance(run, n), x = X(d);
        svg("path", {d: `M${x} ${TOP}V${H - Bm}`, stroke: "#be185d", "stroke-width": 1.6, "stroke-dasharray": "4 4"}, pic);
        svg("text", {x: x + 4, y: TOP + 14, class: "zsa-ge-axis", fill: "#9d174d", "aria-hidden": "true"}, pic, n);
      });
      if (showB) {
        const n = Number(model.sizeSteps(run, "B").right), x = X(dB), y = Y(n);
        svg("path", {d: `M${x} ${y}H${L}`, stroke: "#be185d", "stroke-width": 2, "stroke-dasharray": "4 3"}, pic);
        svg("path", {d: `M${x - 7} ${y}L${x} ${y - 7}L${x + 7} ${y}L${x} ${y + 7}Z`, fill: "#facc15", stroke: "#0f172a", "stroke-width": 1.5}, pic);
      }
    }
    svg("text", {x: (L + W - R) / 2, y: H - 8, "text-anchor": "middle", class: "zsa-ge-axislabel", "aria-hidden": "true"}, pic, t("Distance from the well (mm)"));
    svg("text", {x: 16, y: (TOP + H - Bm) / 2, "text-anchor": "middle", class: "zsa-ge-axislabel", transform: `rotate(-90 16 ${(TOP + H - Bm) / 2})`, "aria-hidden": "true"}, pic,
      axis === "log" ? t("Size (bp, log scale)") : t("Size (bp)"));
    el("p", {class: "zsa-ge-small", id: "zsa-ge-plot-note"}, box, desc);
  }

  // ---- Bench 3: Plasmid X ----
  // Drawn 760 by 470. The plasmid's map on the left (EcoRI at the top, the BamHI sites drawn once the map is chosen)
  // and a gel of the ladder and three digests on the right. A run plays in 4 s and stains itself.
  const lanes3 = () => [{key: "L", label: t("L"), bands: model.ladderBands(run).map(b => ({d: b.d}))}].concat(model.DIGESTS.map((k, i) => ({key: k,
    label: ["E", "B", "E+B"][i], bands: model.lane(run, "plasmid", model.digest(run.plasmid, k)).map(b => ({d: b.d}))})));
  function laneText(list) { return list.map(b => t("{d} (about {n} bp)", {d: mm(b.d), n: b.est})).join(", "); }
  function plasmidTitle() {
    const parts = [t("Plasmid X, a circle of DNA with one EcoRI site at 0 bp, beside a gel of the ladder and three digests: EcoRI (E), BamHI (B) and both (E+B).")];
    if (digested) model.DIGESTS.forEach(k => parts.push(t("{digest}: {bands}.", {digest: DIGEST_NAMES[k], bands: laneText(model.lane(run, "plasmid", model.digest(run.plasmid, k)))})));
    else parts.push(t("Not run yet."));
    if (ok(checks.map)) parts.push(t("Map: BamHI at {a} bp and {b} bp.", {a: run.plasmid.bam[0], b: run.plasmid.bam[1]}));
    return parts.join(" ");
  }
  function drawPlasmidScene(box) {
    const prefix = "zsa-ge-p";
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-ge-scene", role: "img", "aria-labelledby": "zsa-ge-scene-title"}, box);
    svg("title", {id: "zsa-ge-scene-title"}, pic, plasmidTitle());
    const defs = svg("defs", {}, pic);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "#f8fafc"}, pic);
    // The map
    const CX = 140, CY = 240, RAD = 92, L = run.plasmid.L, showL = ok(checks.length), showMap = ok(checks.map);
    svg("rect", {x: 10, y: 14, width: 262, height: 442, rx: 14, fill: "#ffffff", stroke: "#cbd5e1"}, pic);
    caption(pic, CX, 46, t("Plasmid X"), {class: "zsa-ge-svgsmall", fill: "#0f172a"}, 16);
    svg("circle", {cx: CX, cy: CY, r: RAD, fill: "none", stroke: "#0f766e", "stroke-width": 9}, pic);
    svg("circle", {cx: CX, cy: CY, r: RAD, fill: "none", stroke: "#99f6e4", "stroke-width": 3, "stroke-dasharray": "2 6"}, pic);
    const at = (pos, r) => { const a = pos / L * 2 * Math.PI - Math.PI / 2; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
    const site = (pos, text, color) => {
      const [x1, y1] = at(pos, RAD - 14), [x2, y2] = at(pos, RAD + 14), [tx, ty] = at(pos, RAD + 38);
      svg("path", {d: `M${x1} ${y1}L${x2} ${y2}`, stroke: color, "stroke-width": 4, "stroke-linecap": "round"}, pic);
      label(pic, tx, ty + 5, text, {"text-anchor": "middle", fill: color, class: "zsa-ge-svgsmall"});
    };
    site(0, "EcoRI", "#b91c1c");
    if (showMap) run.plasmid.bam.forEach(p => site(p, String(p), "#1d4ed8"));
    caption(pic, CX, CY - 4, showL ? bp(L) : t("? bp"), {class: "zsa-ge-svgsmall", fill: "#0f172a"}, 12);
    caption(pic, CX, CY + 22, showMap ? t("BamHI: blue") : t("BamHI sites: ?"), {fill: "#334155"}, 14);
    caption(pic, CX, 420, t("Clockwise from EcoRI at 0"), {fill: "#334155"}, 22);
    const g = gelPic(pic, defs, prefix, {x: 380, y: 14, w: 370, h: 442, lanes: lanes3(), wells: "neg", view: digested ? "stained" : "run", f: digested ? 1 : 0, labels: digested, labelX: 370, labelInk: "#1e293b"});
    if (!digested) {
      caption(pic, 330, 200, t("Three tubes of Plasmid X, each cut with its enzymes for 1 hour at 37 °C."), {fill: "#0f172a"}, 13);
    }
    if (!going) return;
    const top = g.bubbles(8, "top"), bottom = g.bubbles(4, "bottom");
    anim = {node: pic, step(dt) {
      if (!going) return false;
      going.el += dt * pace();
      const share = Math.min(1, going.el / 4);
      g.setDyes(share);
      top.step(going.el); bottom.step(going.el);
      if (share >= 1) { finishGoing(); return false; }
      return true;
    }};
    startLoop();
  }
  function startGoing(which) {
    if (busy()) return;
    going = {el: 0, which};
    note = [which === 3 ? w("Running the digests at 100 V for 45 minutes.") : w("Running the evidence and the suspects at 100 V for 45 minutes."), {}];
    if (reduced()) { finishGoing(true); return; }
    drawBench("go"); drawTask("go");
    announce(t(note[0]));
  }
  function finishGoing(quiet) {
    if (!going) return;
    const which = going.which;
    going = null;
    if (which === 3) digested = true; else printed = true;
    note = [which === 3 ? w("The gel is stained. The table gives each band's distance and its size from the standard curve.")
      : w("The gel is stained. Compare each suspect's bands with the evidence's bands."), {}];
    redrawAfter(quiet ? "go" : null);
  }
  function plasmidControls(parent) {
    const box = el("div", {class: "zsa-ge-controls"}, parent);
    const row = el("div", {class: "zsa-ge-row"}, box);
    runButton(going ? t("Running") : digested ? t("Ran") : t("Digest and run the gel"), "cut", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "go",
      disabled: digested || busy() ? true : null}, row, () => startGoing(3));
  }
  function plasmidTable(parent) {
    const wrap = el("div", {class: "zsa-ge-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table:plasmid", "aria-labelledby": "zsa-ge-cap-plasmid"}, parent);
    const table = el("table", {class: "zsa-ge-table"}, wrap);
    el("caption", {id: "zsa-ge-cap-plasmid"}, table, t("Plasmid X digests: bands and sizes from the standard curve"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Lane"), t("Enzymes"), t("Bands"), t("Distance (mm)"), t("Size from the curve (bp)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    model.DIGESTS.forEach((k, i) => {
      const list = model.lane(run, "plasmid", model.digest(run.plasmid, k)), row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 2));
      el("td", {}, row, DIGEST_NAMES[k]);
      el("td", {class: "zsa-ge-num"}, row, digested ? String(list.length) : "?");
      el("td", {class: "zsa-ge-num"}, row, digested ? list.map(b => f1(b.d)).join(", ") : "?");
      el("td", {class: "zsa-ge-num"}, row, digested ? list.map(b => String(b.est)).join(", ") : "?");
    });
  }

  // ---- Bench 4: DNA fingerprint ----
  // Drawn 760 by 470. A gel of the ladder, the crime scene evidence (E) and four suspects (1 to 4), with guide lines
  // that can be drawn across from the evidence's bands. A run plays in 4 s and stains itself.
  const personBands = person => model.bands(person).map(b => Object.assign({}, b, model.lane(run, "print", [b.bp])[0]));
  const evidenceBands = () => personBands(run.prints.evidence);
  const lanes4 = () => [{key: "L", label: t("L"), bands: model.ladderBands(run).map(b => ({d: b.d}))},
    {key: "E", label: t("E"), bands: evidenceBands().map(b => ({d: b.d, double: b.double}))}]
    .concat(model.SUSPECTS.map(n => ({key: "S" + n, label: String(n), bands: personBands(run.prints.people[n - 1]).map(b => ({d: b.d, double: b.double}))})));
  function printText(person) { return personBands(person).map(b => b.double ? t("{n} (bright)", {n: b.est}) : String(b.est)).join(", "); }
  function printTitle() {
    const parts = [t("A gel of the ladder (L), the crime scene evidence (E) and Suspects 1 to 4. Each lane holds PCR copies of three tandem repeat regions.")];
    if (printed) {
      parts.push(t("Evidence: {bands} bp.", {bands: printText(run.prints.evidence)}));
      model.SUSPECTS.forEach(n => parts.push(t("{who}: {bands} bp.", {who: suspectName(n), bands: printText(run.prints.people[n - 1])})));
    } else parts.push(t("Not run yet."));
    if (guides && printed) parts.push(t("Guide lines run across the gel from the evidence's bands."));
    return parts.join(" ");
  }
  function drawPrintScene(box) {
    const prefix = "zsa-ge-f";
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-ge-scene", role: "img", "aria-labelledby": "zsa-ge-scene-title"}, box);
    svg("title", {id: "zsa-ge-scene-title"}, pic, printTitle());
    const defs = svg("defs", {}, pic);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: printed ? "#0f172a" : "#f8fafc"}, pic);
    const g = gelPic(pic, defs, prefix, {x: 120, y: 14, w: 630, h: 442, lanes: lanes4(), wells: "neg", view: printed ? "stained" : "run", f: printed ? 1 : 0,
      labels: printed, labelX: 110, guides: printed && guides ? evidenceBands().map(b => b.d) : null});
    if (!printed) caption(pic, 60, 200, t("Evidence and suspects' DNA, copied by PCR"), {fill: "#0f172a"}, 11);
    if (!going) return;
    const top = g.bubbles(8, "top"), bottom = g.bubbles(4, "bottom");
    anim = {node: pic, step(dt) {
      if (!going) return false;
      going.el += dt * pace();
      const share = Math.min(1, going.el / 4);
      g.setDyes(share);
      top.step(going.el); bottom.step(going.el);
      if (share >= 1) { finishGoing(); return false; }
      return true;
    }};
    startLoop();
  }
  function printControls(parent) {
    const box = el("div", {class: "zsa-ge-controls"}, parent);
    toggles(box, "guides", t("Guide lines from the evidence"), [[false, t("Off")], [true, t("On")]], guides, (v, k) => {
      guides = v; drawBench(k); announce(v ? t("Guide lines run across the gel from the evidence's bands.") : t("Guide lines are off."));
    }, !printed || busy());
    const row = el("div", {class: "zsa-ge-row"}, box);
    runButton(going ? t("Running") : printed ? t("Ran") : t("Run the gel"), "bolt", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "go",
      disabled: printed || busy() ? true : null}, row, () => startGoing(4));
  }
  function printTable(parent) {
    const wrap = el("div", {class: "zsa-ge-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table:print", "aria-labelledby": "zsa-ge-cap-print"}, parent);
    const table = el("table", {class: "zsa-ge-table"}, wrap);
    el("caption", {id: "zsa-ge-cap-print"}, table, t("DNA fingerprint: band sizes from the standard curve (bp)"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Lane"), t("DNA from"), t("Bands (bp)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    [[2, t("Crime scene evidence"), run.prints.evidence]].concat(model.SUSPECTS.map(n => [n + 2, suspectName(n), run.prints.people[n - 1]])).forEach(([lane, who, person]) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(lane));
      el("td", {}, row, who);
      el("td", {class: "zsa-ge-num"}, row, printed ? printText(person) : "?");
    });
    el("p", {class: "zsa-ge-small zsa-ge-tablenote"}, wrap, t("A bright band is two copies of the same length, one from each parent."));
  }

  // ---- The bench ----
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    anim = null;
    el("h2", {class: "zsa-ge-benchtitle"}, bench, part === 5 ? t("Your results") : part === 4 ? t("Gel: DNA fingerprint") : part === 3 ? t("Gel: Plasmid X")
      : part === 2 ? t("Ruler and standard curve") : t("Gel box"));
    const box = part < 5 ? el("div", {class: "zsa-ge-scenebox"}, bench) : null;
    if (part === 1) {
      drawGelScene(el("div", {id: "zsa-ge-scenebox"}, box));
      gelReadouts(el("div", {id: "zsa-ge-reads"}, box));
      gelControls(box);
      gelTable(bench);
    } else if (part === 2) {
      drawCurveScene(el("div", {id: "zsa-ge-scenebox"}, box));
      curveControls(box);
      curveTable(bench);
      curveGraph(bench);
    } else if (part === 3) {
      drawPlasmidScene(el("div", {id: "zsa-ge-scenebox"}, box));
      plasmidControls(box);
      plasmidTable(bench);
    } else if (part === 4) {
      drawPrintScene(el("div", {id: "zsa-ge-scenebox"}, box));
      printControls(box);
      printTable(bench);
    } else {
      if (printed) {
        const fig = el("div", {class: "zsa-ge-scenebox"}, bench);
        drawPrintScene(el("div", {id: "zsa-ge-scenebox"}, fig));
      }
      printTable(bench);
    }
    if (keep) focusKey(keep);
  }

  // ---- The task card ----
  function drawTask(key) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-ge-eyebrow"}, task, t("Part {n} of 5", {n: part}));
    el("h2", {id: "zsa-ge-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepGel(task);
    else if (part === 2) stepCurve(task);
    else if (part === 3) stepMap(task);
    else if (part === 4) stepPrint(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-ge-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-ge-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-ge-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, text]) => {
      const lab = el("label", {class: "zsa-ge-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-ge-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, text);
    });
    const row = el("div", {class: "zsa-ge-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-ge-fb-" + o.id);
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  // A numeric choice: the labels are the values with a unit after them.
  const valued = (parent, id, legend, src, keys, notes, values, salt, after, unit) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, unit ? t(unit, {v: src[k]}) : src[k]]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values]})});
  const simple = (parent, id, legend, keys, labels, notes, salt, after, values) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, t(labels[k], values || {})]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values || {}]})});
  function stepNote(task) { if (note) el("p", {class: "zsa-ge-note", id: "zsa-ge-note"}, task, say(note)); }
  const BP = w("{v} bp"), ONE_IN = w("1 in {v}");

  // ---- Part 1: run a gel ----
  const CHARGE_NOTES = {
    phosphate: w("Right. Each nucleotide has a phosphate group with a negative charge, so DNA is pulled toward the positive (red) electrode."),
    bases: w("The bases are not what carries the charge. The phosphate groups in DNA's backbone are negative."),
    flow: w("The buffer does not flow along the gel. The electric field pulls the negatively charged DNA toward the positive electrode."),
    dye: w("The dye only shows how far the run has got. The DNA moves on its own because it is negatively charged.")
  };
  const SHORT_NOTES = {
    right: w("Right. {name} moved farthest from its well, so its fragment is the shortest."),
    middle: w("Find the band that moved farthest from the wells. Shorter DNA moves farther."),
    long: w("That sample moved the least, so it holds the longest DNA. Shorter DNA moves farther.")
  };
  const PORE_NOTES = {
    pores: w("Right. The agarose is a mesh of tiny pores. Short fragments slip through it easily, and long ones get held back."),
    charge: w("Every base pair adds the same negative charge, so the charge per length is about the same for short and long DNA. The gel's pores sort them."),
    gravity: w("The gel lies flat, so gravity does not pull the DNA along it. The gel's pores hold back long fragments."),
    heat: w("The DNA is not heated apart. Short fragments slip through the gel's pores more easily than long ones.")
  };
  function stepGel(task) {
    el("p", {}, task, t("Load a DNA ladder and three PCR samples into the wells, connect the power supply and run the gel. Then stain it to see the DNA."));
    stepNote(task);
    if (!(gel.state === "stained" && !gel.lost)) {
      el("p", {class: "zsa-ge-note"}, task, gel.lost ? t("Pour a new gel, put the wells at the black (−) electrode and run it again.")
        : t("Run and stain the gel with the wells at the black (−) electrode to open step 1."));
      return;
    }
    simple(task, "charge", t("Step 1. The DNA moved away from the black (−) electrode toward the red (+) electrode. Why?"), ["phosphate", "bases", "flow", "dye"],
      {phosphate: w("DNA's phosphate groups are negatively charged"), bases: w("DNA's bases are positively charged"), flow: w("The buffer flows toward the red electrode"),
        dye: w("The loading dye pulls the DNA along")}, CHARGE_NOTES, 11, "shortest:" + model.SAMPLES[0]);
    if (!ok(checks.charge)) return;
    const far = model.fastest(run), near = model.SAMPLES.reduce((a, n) => run.samples[n] > run.samples[a] ? n : a, model.SAMPLES[0]);
    const mid = model.SAMPLES.find(n => n !== far && n !== near);
    choiceSet(task, {id: "shortest", answer: checks.shortest, after: "check-pores", legend: t("Step 2. Which sample holds the shortest DNA?"),
      choices: model.SAMPLES.map(n => [n, t(SAMPLE_NAMES[n])]), judge: v => ({ok: v === far, note: [v === far ? SHORT_NOTES.right : v === mid ? SHORT_NOTES.middle : SHORT_NOTES.long, {name: t(SAMPLE_NAMES[far])}]})});
    if (!ok(checks.shortest)) return;
    simple(task, "pores", t("Step 3. Why do short fragments move farther than long ones in the same time?"), ["pores", "charge", "gravity", "heat"],
      {pores: w("They slip through the pores of the agarose more easily"), charge: w("They have more negative charge"), gravity: w("They are lighter, so gravity pulls them less"),
        heat: w("The current heats them apart")}, PORE_NOTES, 13, "next");
    if (partDone(1)) nextPart(task, 2, t("DNA is negatively charged, so it moves toward the positive electrode, and the gel's pores let short fragments move farther. Next, use the ladder to find a sample's size."));
  }

  // ---- Part 2: the standard curve ----
  const CURVE_NOTES = {
    log: w("Right. Each time the size is multiplied by the same amount, the band moves about the same distance less, so size on a log scale against distance is a straight line."),
    bp: w("Switch the graph to base pairs: the points bend into a curve. Switch to the log scale: they line up."),
    both: w("Only one of the graphs is straight. Switch between the two and compare."),
    neither: w("Look at the log scale graph: the points fall close to the dashed straight line.")
  };
  const SIZE_NOTES = {
    right: w("Right. Sample B moved {d}. Read across from the line at that distance: about {n} bp."),
    near: w("That is the nearest ladder band. Read the size from the line at {d}, between the bands."),
    flip: w("Measure from the well, not from the far end of the gel. Sample B is {d} from its well."),
    tenfold: w("Check the log scale: each gridline is a size, not a power. The line at {d} reads about {n} bp.")
  };
  function stepCurve(task) {
    el("p", {}, task, t("The same ladder and samples ran for 45 minutes. Measure how far each band moved, then make a standard curve from the ladder's known sizes."));
    stepNote(task);
    if (!measured) { el("p", {class: "zsa-ge-note"}, task, t("Measure the bands to open step 1.")); return; }
    simple(task, "curve", t("Step 1. Switch the size axis between the log scale and base pairs. On which graph do the ladder's points fall on a straight line?"),
      ["log", "bp", "both", "neither"], {log: w("Size on a log scale against distance"), bp: w("Size in base pairs against distance"), both: w("Both graphs"),
        neither: w("Neither graph")}, CURVE_NOTES, 21, "sizeB:" + "right");
    if (!ok(checks.curve)) return;
    const s = model.sizeSteps(run, "B");
    valued(task, "sizeB", t("Step 2. Sample B moved {d}. Use the standard curve. About how long is Sample B's DNA?", {d: mm(s.d)}), s, ["right", "near", "flip", "tenfold"],
      SIZE_NOTES, {d: mm(s.d), n: s.right}, 22, "next", BP);
    if (partDone(2)) nextPart(task, 3, t("A standard curve turns a distance into a size. Next, use sizes to map the cut sites of a plasmid."));
  }

  // ---- Part 3: restriction map ----
  const SITE_NOTES = {
    right: w("Right. Plasmid X is a circle. One cut opens it into one straight piece, so one band means one EcoRI site."),
    zero: w("If EcoRI did not cut, the plasmid would stay a circle. The EcoRI lane shows one straight piece of about {n} bp."),
    two: w("Two cuts in a circle make two pieces, so two bands. The EcoRI lane has only one band."),
    half: w("A circle cut at 4 sites makes 4 pieces. Count the EcoRI lane's bands.")
  };
  const LENGTH_NOTES = {
    right: w("Right. The single EcoRI piece is the whole plasmid, and the BamHI pieces add up to it too: about {n} bp."),
    all: w("Each lane holds a whole plasmid cut a different way. Add the bands of one lane only."),
    bam: w("That is only the larger BamHI piece. Add both BamHI pieces, or use the single EcoRI band."),
    half: w("The EcoRI lane's one band is the whole circle opened out, not half of it.")
  };
  const MAP_NOTES = {
    right: w("Right. This map gives every band in all three lanes."),
    mid: w("This map gives the right BamHI lane, but the double digest would show {list} bp. Compare with lane 4."),
    one: w("One BamHI site would leave one band in the BamHI lane. That lane has two bands, so there are two BamHI sites."),
    lengths: w("Band sizes are lengths between cuts, not positions. This map's double digest would show {list} bp. Compare with lane 4.")
  };
  function mapLabel(sites) { return sites.length === 1 ? t("One BamHI site, at {a} bp", {a: sites[0]}) : t("BamHI at {a} bp and {b} bp", {a: sites[0], b: sites[1]}); }
  function stepMap(task) {
    el("p", {}, task, t("Plasmid X was cut with EcoRI, with BamHI, and with both. Use the bands' sizes to find where the enzymes cut."));
    stepNote(task);
    if (!digested) { el("p", {class: "zsa-ge-note"}, task, t("Digest and run the gel to open step 1.")); return; }
    const s = model.plasmidSteps(run), L = run.plasmid.L;
    simple(task, "sites", t("Step 1. The EcoRI lane has one band. How many times does EcoRI cut Plasmid X?"), ["right", "zero", "two", "half"],
      {right: w("Once"), zero: w("It does not cut it"), two: w("Twice"), half: w("4 times")}, SITE_NOTES, 31, "length:right", {n: L});
    if (!ok(checks.sites)) return;
    valued(task, "length", t("Step 2. How long is Plasmid X?"), s.length, ["right", "all", "bam", "half"], LENGTH_NOTES, {n: L}, 32, "map:right", BP);
    if (!ok(checks.length)) return;
    const ch = s.map, list = k => model.digest({L, bam: ch[k]}, "both").join(", ");
    choiceSet(task, {id: "map", answer: checks.map, after: "next", legend: t("Step 3. EcoRI cuts at 0 bp. Which map of the BamHI sites fits all three lanes? (Read clockwise from EcoRI.)"),
      choices: order(["right", "mid", "one", "lengths"].map(k => [k, mapLabel(ch[k])]), 33),
      judge: v => ({ok: v === "right", note: [MAP_NOTES[v], {list: list(v)}]})});
    if (partDone(3)) nextPart(task, 4, t("Pieces of a circle add up to the whole, and a double digest places one enzyme's sites against another's. Next, compare DNA fingerprints."));
  }

  // ---- Part 4: DNA fingerprint ----
  const MATCH_NOTES = {
    right: w("Right. Every band of {who} lines up with a band of the evidence, and the evidence has no band that {who} lacks."),
    relative: w("Close, but {who} has a band where the evidence has none (or lacks one the evidence has). Turn on the guide lines and check every band."),
    other: w("Turn on the guide lines. Several of {who}'s bands do not line up with the evidence's bands.")
  };
  const REL_NOTES = {
    out: w("Right. The DNA at the scene has the same lengths at every region. One region that does not match rules a person out."),
    source: w("Matching two regions is not enough: the evidence would match at all three if it came from {who}."),
    chance: w("A mismatch is not a probability. DNA does not change from region to region, so one mismatch rules {who} out."),
    more: w("No more regions are needed to rule {who} out: one region that does not match already does.")
  };
  const ODDS_NOTES = {
    right: w("Right. The three regions are inherited separately, so multiply: {a} × {b} × {c} = {v}. A match by chance is about 1 in {v}."),
    sum: w("Chances that must all happen are multiplied, not added: {a} × {b} × {c}."),
    max: w("Matching all three regions is rarer than matching any one of them. Multiply: {a} × {b} × {c}."),
    two: w("Use all three regions: {a} × {b} × {c}.")
  };
  function stepPrint(task) {
    el("p", {}, task, t("DNA from a crime scene and from four suspects was copied by PCR at three regions where a short sequence repeats. Run the gel and compare the bands."));
    stepNote(task);
    if (!printed) { el("p", {class: "zsa-ge-note"}, task, t("Run the gel to open step 1.")); return; }
    const p = run.prints, rel = suspectName(p.relative);
    choiceSet(task, {id: "match", answer: checks.match, after: "relative:out", legend: t("Step 1. Whose DNA matches the evidence?"),
      choices: model.SUSPECTS.map(n => [String(n), suspectName(n)]),
      judge: v => { const n = Number(v); return {ok: n === p.match, note: [n === p.match ? MATCH_NOTES.right : n === p.relative ? MATCH_NOTES.relative : MATCH_NOTES.other, {who: suspectName(n)}]}; }});
    if (!ok(checks.match)) return;
    simple(task, "relative", t("Step 2. {who} matches the evidence at two of the three regions. What can you conclude about {who}?", {who: rel}), ["out", "source", "chance", "more"],
      {out: w("{who} is ruled out: the third region does not match"), source: w("{who} is probably the source of the evidence"),
        chance: w("There is a two in three chance that the evidence is from {who}"), more: w("Nothing, until more regions are tested")}, REL_NOTES, 41, "odds:right", {who: rel});
    if (!ok(checks.relative)) return;
    const s = model.printSteps(run), [a, b, c] = s.abc;
    valued(task, "odds", t("Step 3. The evidence's pattern at region 1 is found in 1 in {a} people, at region 2 in 1 in {b}, and at region 3 in 1 in {c}. What is the chance that an unrelated person matches at all three regions?", {a, b, c}),
      s, ["right", "sum", "max", "two"], ODDS_NOTES, {a, b, c, v: s.right}, 42, "next", ONE_IN);
    if (partDone(4)) nextPart(task, 5, t("Bands that line up at every region make a match, one mismatch rules a person out, and the chances of a match by chance multiply. Next, explain whose DNA was at the scene."));
  }

  // ---- Part 5: claim, evidence and reasoning ----
  function spec() {
    const p = run.prints, s = model.printSteps(run), n = evidenceBands().length;
    const others = model.SUSPECTS.filter(k => k !== p.match && k !== p.relative);
    return {
      claim: {text: w("The DNA at the crime scene came from {who}."), fixed: {},
        blanks: {who: [["right", suspectName(p.match)], ["relative", suspectName(p.relative)], ["other", suspectName(others[0])]]}},
      evidence: {text: w("All {n} of the evidence's bands line up with that suspect's bands, and a match at all three regions by chance happens about 1 in {odds} times."),
        fixed: {},
        blanks: {n: [["right", String(n)], ["more", String(n + 1)], ["less", String(n - 1)]], odds: [["right", s.right], ["sum", s.sum], ["max", s.max]]}},
      reasoning: {text: w("DNA is {charge} because of its phosphate groups, so it moves toward the {pole} electrode. The gel's pores let {short} fragments move farther, so bands at the same distance are fragments of the same {what}. People differ in how many times each region repeats, so one region that does not match {rule} a suspect."),
        fixed: {},
        blanks: {charge: [["neg", w("negatively charged")], ["pos", w("positively charged")], ["none", w("not charged")]],
          pole: [["pos", w("positive (red)")], ["neg", w("negative (black)")], ["top", w("nearest")]],
          short: [["short", w("shorter")], ["long", w("longer")], ["heavy", w("heavier")]],
          what: [["length", w("length")], ["charge", w("charge")], ["bright", w("brightness")]],
          rule: [["out", w("rules out")], ["proves", w("proves it was")], ["nothing", w("says nothing about")]]},
        right: {charge: "neg", pole: "pos", short: "short", what: "length", rule: "out"}}
    };
  }
  const BLANK_NAMES = {who: w("Word bank: whose DNA"), n: w("Word bank: how many bands"), odds: w("Word bank: how rare a match is"), charge: w("Word bank: DNA's charge"),
    pole: w("Word bank: which electrode"), short: w("Word bank: which fragments move farther"), what: w("Word bank: what the gel sorts by"), rule: w("Word bank: what one mismatch does")};
  // Numbers and the suspects' names (already in the page language) are shown as they are; words are translated.
  const literal = (name, text) => name === "who" || /^[0-9]/.test(text);
  function word(section, name, value) {
    const o = value ? section.blanks[name].find(x => x[0] === value) : null;
    if (!o) return kit.BLANK;
    return literal(name, o[1]) ? o[1] : t(o[1]);
  }
  function sentence(s, section) {
    const values = Object.assign({}, s[section].fixed);
    Object.keys(s[section].blanks).forEach(name => { values[name] = word(s[section], name, cer.picks[name]); });
    return t(s[section].text, values);
  }
  const REASON_NOTES = {charge: w("Each phosphate group in DNA's backbone carries a negative charge."),
    pole: w("Opposite charges attract: negative DNA moves toward the positive electrode."),
    short: w("Short fragments slip through the gel's pores more easily, so they move farther in the same time."),
    what: w("The gel sorts DNA by length: fragments of the same length move the same distance."),
    rule: w("DNA from one person has the same lengths at every region, so one region that does not match rules a suspect out.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["who"])) res.claim = {ok: false, text: w("Choose whose DNA it was.")};
    else res.claim = p.who === "right" ? {ok: true} : {ok: false, text: w("Use your part 4 gel: whose bands line up with every band of the evidence?")};
    if (missing(["n", "odds"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else if (p.n !== "right") res.evidence = {ok: false, text: w("Count the evidence's bands on your part 4 gel. A bright band counts once.")};
    else res.evidence = p.odds === "right" ? {ok: true} : {ok: false, text: w("Use your answer to part 4, step 3: multiply the three regions' chances.")};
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
    const box = el("section", {class: "zsa-ge-builder", "aria-labelledby": "zsa-ge-cer-title"}, parent);
    el("h3", {id: "zsa-ge-cer-title"}, box, t("Whose DNA was at the crime scene, and how do you know?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-ge-cer"}, box);
      const h = el("p", {class: "zsa-ge-cer-head"}, sec);
      el("span", {class: "zsa-ge-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-ge-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-ge-cer-mark zsa-ge-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-ge-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, literal(name, text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-ge", legend: t(BLANK_NAMES[name]), name: "zsa-ge-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-ge-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-ge-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your part 4 gel and your answers."));
    if (!printed) el("p", {class: "zsa-ge-note"}, task, t("Run the gel in part 4 first, so the bench shows the fingerprints."));
    builder(task);
    if (!partDone(5)) return;
    const box = el("div", {class: "zsa-ge-done"}, task);
    el("p", {}, box, t("Gel electrophoresis sorts DNA by length. With a ladder it measures sizes, with restriction enzymes it maps a plasmid, and with tandem repeat regions it tells one person's DNA from another's."));
    el("p", {class: "zsa-ge-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-ge", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-ge-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Gel Electrophoresis and Restriction Mapping Lab")], [t("Run number (seed)"), String(seed)]];
    // The stained gel's distances, unless the 45-minute measurements below already give the same numbers.
    if (gel.state === "stained" && !gel.lost && !(measured && gel.time === model.RUN_MIN)) model.SAMPLES.forEach(n => rows.push([t("{name}, {n} min", {name: t(SAMPLE_NAMES[n]), n: gel.time}), f1(model.sampleDistance(run, n, gel.time)) + " mm"]));
    if (measured) {
      rows.push([t("Ladder distances (mm)"), model.ladderBands(run).map(b => b.bp + ": " + f1(b.d)).join("; ")]);
      model.SAMPLES.forEach(n => rows.push([t("{name}, 45 min", {name: t(SAMPLE_NAMES[n])}), f1(model.sampleDistance(run, n)) + " mm"]));
    }
    if (ok(checks.sizeB)) rows.push([t("Size of Sample B"), t("about {n}", {n: t(BP, {v: model.sizeSteps(run, "B").right})})]);
    if (digested) model.DIGESTS.forEach(k => rows.push([DIGEST_NAMES[k], t(BP, {v: model.lane(run, "plasmid", model.digest(run.plasmid, k)).map(b => b.est).join(", ")})]));
    if (ok(checks.map)) rows.push([t("Plasmid X map"), bp(run.plasmid.L) + "; EcoRI 0; BamHI " + run.plasmid.bam.join(", ")]);
    if (printed) {
      rows.push([t("Crime scene evidence"), t(BP, {v: printText(run.prints.evidence)})]);
      model.SUSPECTS.forEach(n => rows.push([suspectName(n), t(BP, {v: printText(run.prints.people[n - 1])})]));
    }
    if (ok(checks.odds)) rows.push([t("Chance of a match by chance"), t("1 in {v}", {v: model.printSteps(run).right})]);
    const s = spec(), done = cer.result && cer.result.all;
    rows.push([t("Claim"), done ? sentence(s, "claim") : kit.BLANK]);
    rows.push([t("Evidence"), done ? sentence(s, "evidence") : kit.BLANK]);
    rows.push([t("Reasoning"), done ? sentence(s, "reasoning") : kit.BLANK]);
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + seed)]);
    return rows;
  }

  // ---- Whole page ----
  // Leaving a part (or the Lab check setting one up) ends whatever was running there at once.
  function finishAll() {
    if (running) { running = null; gel.state = "ran"; gel.lost = gel.wells === "pos"; }
    if (staining) staining = null;
    if (measuring) { measuring = null; measured = true; }
    if (going) { if (going.which === 3) digested = true; else printed = true; going = null; }
  }
  function render() { drawBar(); drawTrack(); drawBench(); drawTask(); }
  phone.addEventListener("change", () => drawBench());
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-ge-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-ge:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away. The Lab check asks about a 15-minute run,
  // Sample A's size, the BamHI piece that holds the EcoRI site, and the evidence's bright band, none of which the
  // page's steps check, and which suspect matches in its own run.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing, opens the question's part and, for
  // part 1, pours a fresh gel with the question's run time if the gel on the bench has another one. Results and
  // answers already made in that run are kept. Nothing is run, stained or measured, and no answer is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    finishAll();
    part = s.part || 1;
    if (s.time && gel.time !== s.time) gel = freshGel(s.time, "neg");
    note = null;
    render();
  }
  root.addEventListener("zsa-ge:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
