(function () {
  "use strict";
  // Properties of Liquids Lab: the page. Students compare water, acetone, isopropyl alcohol and mineral oil, then a
  // series of alcohols, and explain what they see with intermolecular forces (IMFs).
  //   Part 1, Drops on a penny: count the drops each liquid holds before it spills (cohesion).
  //   Part 2, Evaporation: the temperature drop of a probe wrapped in filter paper soaked in each liquid.
  //   Part 3, Mixing with water: acetone, isopropyl alcohol and mineral oil, each shaken with blue water.
  //   Part 4, The alcohol series: methanol, ethanol, 1-propanol and 1-butanol in the evaporation test.
  //   Part 5, Explain it: the molecules side by side and two claim, evidence and reasoning builders (word banks).
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same results.
  const root = document.querySelector('[data-zsa-activity="liquid-properties-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-lq:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-lq:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-lq-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  // Spanish contracts "de el" and "a el" when a liquid name with its article fills a slot (gotas del agua).
  const t = (text, values) => i18n.text(text, values || {}).replace(/\b(de|a) el\b/g, "$1l");
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/chemistry/unit-4-covalent-bonding/properties-due-to-imf/";
  const ACTIVITY = "https://activities.zornscience.org/liquid-properties-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-lq-runbar", "zsa-lq-track", "zsa-lq-bench", "zsa-lq-task", "zsa-lq-live", "zsa-lq-check"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value); });
    if (text !== undefined && text !== null) rich(node, text);
    if (parent) parent.append(node);
    return node;
  }
  // Text with chemical formulas: every digit after a letter in a formula (H2O, CH3OH, C15H32) is a true subscript
  // (Style Kit). Everything else is plain text.
  const FORMULA = /^(?:[A-Z][a-z]?\d*)+$/;
  function rich(node, text) {
    String(text).split(/([A-Z][A-Za-z0-9]*\d[A-Za-z0-9]*)/).forEach(part => {
      if (!part) return;
      if (!FORMULA.test(part)) { node.append(part); return; }
      part.split(/(\d+)/).forEach(bit => {
        if (!bit) return;
        if (/^\d+$/.test(bit)) { const sub = document.createElement("sub"); sub.textContent = bit; node.append(sub); }
        else node.append(bit);
      });
    });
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
    drop: "M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z",
    play: "M7 5v14l11-7z",
    replay: "M4 12a8 8 0 1 0 2.3-5.7L4 8.6M4 4v4.6h4.6"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-lq-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
    const p = el("p", {class: "zsa-lq-feedback zsa-lq-feedback--" + (result.ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-lq-mark", "aria-hidden": "true"}, p, result.ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(result.ok ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, result.text);
    return p;
  }

  // ---- Names ----
  // NAMES are used inside sentences (Spanish adds the article: el agua); CAPS head rows, buttons and table cells.
  const NAMES = {water: w("water"), acetone: w("acetone"), ipa: w("isopropyl alcohol"), oil: w("mineral oil"),
    methanol: w("methanol"), ethanol: w("ethanol"), propanol: w("1-propanol"), butanol: w("1-butanol")};
  const CAPS = {water: w("Water"), acetone: w("Acetone"), ipa: w("Isopropyl alcohol"), oil: w("Mineral oil"),
    methanol: w("Methanol"), ethanol: w("Ethanol"), propanol: w("1-Propanol"), butanol: w("1-Butanol")};
  const IMFS = {hbond: w("hydrogen bonding"), dipole: w("dipole-dipole"), ldf: w("London dispersion only")};
  const nameOf = id => t(NAMES[id]);
  const NameOf = id => t(CAPS[id]);
  const deg = v => v.toFixed(1) + "\u00a0°C"; // A no-break space keeps the number and its unit on one line.
  const COLORS = {water: "#2563eb", acetone: "#b45309", ipa: "#7c3aed", oil: "#a16207", methanol: "#0f766e", ethanol: "#be185d", propanol: "#4d7c0f", butanol: "#9a3412"};

  // ---- State ----
  // done: the trials run in this run number ("drops|water", "evap|acetone", "mix|oil"). Everything else is the
  // student's place and answers.
  let seed, run, part = 1, busy = null, confirmNew = false;
  let pick = {1: "water", 2: "water", 3: "acetone", 4: "methanol"};
  let done, checks, cer;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    done = new Set();
    checks = {mix: blankAnswer(), series: blankAnswer()};
    cer = {pair: {picks: {}, result: null}, series: {picks: {}, result: null}};
  }
  function useSeed(value) {
    stopTrial();
    seed = value;
    run = model.generate(seed);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const KIND = {1: "drops", 2: "evap", 3: "mix", 4: "evap"};
  const SETS = () => ({1: model.FOUR, 2: model.FOUR, 3: model.MIXERS, 4: model.ALCOHOLS});
  const key = (n, id) => KIND[n] + "|" + id;
  const trialsDone = n => SETS()[n].every(id => done.has(key(n, id)));
  const ok = a => !!(a.result && a.result.ok);
  const partDone = n => n === 1 || n === 2 ? trialsDone(n)
    : n === 3 ? trialsDone(3) && ok(checks.mix)
      : n === 4 ? trialsDone(4) && ok(checks.series)
        : !!(cer.pair.result && cer.pair.result.all && cer.series.result && cer.series.result.all);

  // ---- What students see ----
  const SEEN = {
    "drops|water": [w("Builds a tall, rounded dome above the penny."), w("The dome bulges past the edge before it spills.")],
    "drops|acetone": [w("Spreads out across the penny right away."), w("Makes a low, flat dome, then spills."), w("Some of it evaporates while you add drops.")],
    "drops|ipa": [w("Spreads out across the penny."), w("Makes a low dome, then spills.")],
    "drops|oil": [w("Spreads out flat over the whole penny."), w("Runs off the edge after only a few drops.")],
    "mix|acetone": [w("One clear blue layer."), w("The acetone and the water mix completely.")],
    "mix|ipa": [w("One clear blue layer."), w("The isopropyl alcohol and the water mix completely.")],
    "mix|oil": [w("Two layers: clear mineral oil on top of the blue water."), w("Shaking breaks the oil into droplets, but they rise and join again.")]
  };
  const SHORT = {
    "drops|water": w("Tall, rounded dome"),
    "drops|acetone": w("Low, flat dome; some evaporates"),
    "drops|ipa": w("Low dome"),
    "drops|oil": w("Spreads out flat"),
    "mix|acetone": w("Mixes: one layer"),
    "mix|ipa": w("Mixes: one layer"),
    "mix|oil": w("Does not mix: two layers, oil on top")
  };
  function evapSeen(id) {
    const d = run.dt[id];
    if (d < 0.5) return [w("The temperature barely changes."), w("Mineral oil hardly evaporates at all.")];
    if (model.EVAP[id].low < model.WINDOW) return [w("The temperature drops fast, then rises again."), w("The filter paper dries before the 4 minutes are up.")];
    return [w("The temperature drops slowly for all 4 minutes."), w("The filter paper is still damp at the end.")];
  }
  const seen = (n, id) => (KIND[n] === "evap" ? evapSeen(id) : SEEN[key(n, id)]).map(s => t(s));

  // ---- Trials ----
  // A trial plays in a few seconds whatever its lab time. A hidden tab pauses it (requestAnimationFrame stops).
  function realMs(n, id) {
    if (KIND[n] === "drops") return 130 * (run.drops[id] + 1) + 700;
    if (KIND[n] === "mix") return 2600;
    return 4800;
  }
  function perform(n, id) {
    if (busy) return;
    if (reduced) { finishTrial(n, id); return; }
    busy = {n, id, elapsed: 0, last: null, frame: 0};
    drawTask("act");
    announce(KIND[n] === "drops" ? t("Adding drops of {liquid} to the penny, one at a time.", {liquid: nameOf(id)})
      : KIND[n] === "mix" ? t("Adding {liquid} to the blue water, then shaking.", {liquid: nameOf(id)})
        : t("The probe is out of the {liquid}. Recording the temperature for 4 minutes.", {liquid: nameOf(id)}));
    const total = realMs(n, id);
    const step = now => {
      if (!busy) return;
      if (busy.last !== null) busy.elapsed += Math.min(100, now - busy.last);
      busy.last = now;
      const share = Math.min(1, busy.elapsed / total);
      if (busy.elapsed >= total) { busy = null; finishTrial(n, id); return; }
      if (now - (busy.drawn || 0) > 45) { busy.drawn = now; drawScene(n, id, share); }
      busy.frame = requestAnimationFrame(step);
    };
    busy.frame = requestAnimationFrame(step);
  }
  function stopTrial() { if (busy && busy.frame) cancelAnimationFrame(busy.frame); busy = null; }
  function result(n, id) {
    if (KIND[n] === "drops") return t("{Liquid}: {n} drops on the penny before it spilled.", {Liquid: NameOf(id), n: run.drops[id]});
    if (KIND[n] === "mix") return t("{Liquid} and water. {result}.", {Liquid: NameOf(id), result: t(SHORT[key(n, id)])});
    const low = model.lowest(run, id);
    return t("{Liquid}: the temperature fell from {start} to {low}, a drop of {drop}.", {Liquid: NameOf(id), start: deg(run.room), low: deg(low.temp), drop: deg(run.dt[id])});
  }
  function finishTrial(n, id) {
    const first = !done.has(key(n, id));
    done.add(key(n, id));
    drawBench(); drawTrack(); drawTask("act");
    let text = result(n, id);
    if (first && trialsDone(n)) text += " " + t("All the trials in this part are done.");
    announce(text + " " + seen(n, id).join(" "));
  }

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-lq-barinfo"}, bar);
    el("p", {class: "zsa-lq-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-lq-barmeta"}, info, t("Room temperature: {temp}. Every liquid starts at room temperature.", {temp: deg(run.room)}));
    const side = el("div", {class: "zsa-lq-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-lq-confirm", id: "zsa-lq-confirm"}, side, t("A new run gives new results and clears your trials and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-lq-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); bar.querySelector('[data-zsa-key="new"]').focus(); });
    } else {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        if (!done.size && !checks.mix.value && !checks.series.value) { startNew(); return; }
        confirmNew = true; drawBar();
        bar.querySelector('[data-zsa-key="new-yes"]').focus();
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The results are new, and your trials and answers are cleared."));
    $("task-title").focus();
  }

  // ---- Progress track: five parts, each a button ----
  const PARTS = {1: w("Drops on a penny"), 2: w("Evaporation"), 3: w("Mixing with water"), 4: w("The alcohol series"), 5: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4, 5].forEach(n => {
      const li = el("li", {class: "zsa-lq-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-lq-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-lq-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-lq-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, focusKey) {
    stopTrial();
    part = n;
    render();
    const f = focusKey && root.querySelector('[data-zsa-key="' + focusKey + '"]');
    if (f) f.focus(); else $("task-title").focus();
    announce(t("Part {n} of 5", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- The bench drawings ----
  // Helpers first. All sizes are drawing units; nothing here feeds the results.
  const paint = name => "url(#zsa-lq-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  const caption = (p, x, y, cls, text, anchor) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls, "aria-hidden": "true"}, p, text);
  // detail: shading that high contrast mode leaves out. wet: every liquid.
  const detail = {class: "zsa-lq-detail"}, wet = {class: "zsa-lq-liquid"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-lq-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [color, opacity] = spec.split("/");
        svg("stop", {offset: i / (stops.length - 1), "stop-color": "#" + color, "stop-opacity": opacity}, g);
      });
    }
    const down = {x2: 0, y2: 1};
    gradient("wall", "14253a 22405b 1b334a", down);
    gradient("table", "5b6c7b 34434f 1f2b36", down);
    gradient("glow", "bfe6ff/.32 bfe6ff/.1 bfe6ff/0", {}, true);
    gradient("steel", "f4f8fa b9c7d1 72838f", down);
    gradient("dark", "3c4a57 1f2b35 0f1821", down);
    gradient("glass", "ffffff/.65 ffffff/.1 ffffff/0 8fb3c9/.35");
    gradient("bottle", "d9f1ff/.9 a9d5ec/.75 7fb6d3/.85");
    gradient("rubber", "7d1f1a d8564d a5312a 6a1814");
    gradient("wood", "c58b52 9a6532 6d441d", down);
    gradient("copper", "f7c497 d5834c b3622f", {x2: 1, y2: 1});
    gradient("rim", "7a3a17 d98a54 f3bd8f b8652f 6b3112");
    gradient("dome", "ffffff/.75 ffffff/.25 ffffff/.08", down);
    gradient("blue", "9ad1fb 4f9fe8 2f78c9", down);
    gradient("oil", "fdf3cf f3d98c e3bd5f", down);
  }
  // A squeeze bottle or reagent bottle: the band has the color of the liquid's line and drops.
  function bottle(pic, x, y, id) {
    const g = group(pic, {transform: `translate(${x} ${y})`});
    rect(g, 22, -128, 28, 20, 4, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
    path(g, "M25 -108H47V-98Q72 -90 72 -68V-8Q72 0 64 0H8Q0 0 0 -8V-68Q0 -90 25 -98Z", paint("bottle"), {stroke: "#4f7f9f", "stroke-width": 2.5});
    rect(g, 3, -62, 66, 40, 2, "#ffffff", {stroke: "#54697a", "stroke-width": 1.5});
    path(g, "M36 -58q11 14 11 21a11 11 0 0 1-22 0q0-7 11-21Z", COLORS[id], {class: "zsa-lq-solid"});
    line(g, "M10 -82V-68", "#ffffff", 4, {opacity: .8, ...detail});
  }

  // share is how far the trial has played (0 to 1), or null before it starts. A finished trial is drawn at 1.
  function drawScene(n, id, share) {
    const box = $("scene");
    if (!box) return;
    box.replaceChildren();
    const pic = svg("svg", {viewBox: "0 0 640 400", class: "zsa-lq-scene", role: "img", "aria-labelledby": "zsa-lq-scene-title"}, box);
    const title = svg("title", {id: "zsa-lq-scene-title"}, pic);
    materials(pic);
    // The wall and the table run past the picture on both sides, so a wide or short card has no empty edges.
    const table = KIND[n] === "drops" ? 236 : 346;
    rect(pic, -1500, -300, 3700, 1000, 0, paint("wall"));
    oval(pic, 320, 170, 360, 220, paint("glow"), detail);
    rect(pic, -1500, table, 3700, 600, 0, paint("table"));
    line(pic, `M-1500 ${table}H2200`, "#8ea0ae", 2.5, detail);
    if (KIND[n] === "drops") title.textContent = drawPenny(pic, id, share);
    else if (KIND[n] === "mix") title.textContent = drawTube(pic, id, share);
    else title.textContent = drawProbe(pic, n, id, share);
    if (KIND[n] === "evap") setReading(n, id, share);
    if (KIND[n] === "drops") setCount(id, share);
  }
  // Drops on a penny, seen from just above the bench.
  function dropsAt(id, share) { return share === null ? 0 : Math.min(run.drops[id] + 1, Math.floor(share * (run.drops[id] + 1.6))); }
  function goggles(pic) {
    const g = group(pic, {transform: "translate(470 168)"});
    line(g, "M10 34Q-16 8 24 4H124Q164 8 140 34", "#7f93a3", 8);
    path(g, "M14 14Q74 0 136 14Q150 40 132 62Q104 74 88 54Q75 40 62 54Q46 74 18 62Q0 40 14 14Z", "#bfe6ff", {"fill-opacity": .5, stroke: "#dcecf6", "stroke-width": 5});
    line(g, "M26 26L42 50M36 24L48 42M100 26L116 50", "#ffffff", 4, {opacity: .6, ...detail});
  }
  function drawPenny(pic, id, share) {
    const k = dropsAt(id, share), p = model.penny(run, id, k), color = COLORS[id];
    const cx = 320, face = 290, rx = 186, ry = 32, edge = 20;
    bottle(pic, 34, 264, id);
    goggles(pic);
    path(pic, "M82 262H558L622 366H18Z", "#eef3f6", {stroke: "#9fb2c0", "stroke-width": 2});
    path(pic, "M100 270H540M60 352H580", "none", {stroke: "#ced9e1", "stroke-width": 3, "stroke-dasharray": "3 9", ...detail});
    oval(pic, cx, face + edge + 9, rx + 8, ry + 2, "#0f1821", {opacity: .28, ...detail});
    // The penny: a ribbed copper edge, then the face with its raised rim
    path(pic, `M${cx - rx} ${face}V${face + edge}A${rx} ${ry} 0 0 0 ${cx + rx} ${face + edge}V${face}Z`, paint("rim"), {stroke: "#5f2c10", "stroke-width": 2.5});
    oval(pic, cx, face, rx, ry, paint("copper"), {stroke: "#5f2c10", "stroke-width": 2.5});
    oval(pic, cx, face, rx - 13, ry - 4, "none", {stroke: "#93491d", "stroke-width": 2.5});
    oval(pic, cx, face + 1, rx - 15, ry - 5, "none", {stroke: "#ffd9b8", "stroke-width": 1.5, opacity: .7, ...detail});
    // The liquid: a dome whose height depends on the liquid's cohesion and the share of drops added.
    const h = {water: 104, ipa: 44, acetone: 32, oil: 17}[id] * p.height;
    if (p.count > 0) {
      const across = id === "water" ? 108 + 74 * p.height : 180, bulge = id === "water" ? 1.05 : 1, deep = ry * across / rx;
      const dome = `M${cx - across} ${face}C${cx - across * bulge} ${face - h * 1.33 - deep * .4} ${cx + across * bulge} ${face - h * 1.33 - deep * .4} ${cx + across} ${face}A${across} ${deep} 0 0 1 ${cx - across} ${face}Z`;
      path(pic, dome, "#e8f5fc", {"fill-opacity": .5, ...detail});
      path(pic, dome, color, {"fill-opacity": .36, stroke: color, "stroke-width": 3, class: "zsa-lq-liquid zsa-lq-dome"});
      path(pic, dome, paint("dome"), detail);
      line(pic, `M${cx - across * .62} ${face - h * .62}Q${cx - across * .42} ${face - h * .92 - 5} ${cx - across * .12} ${face - h - 5}`, "#ffffff", 5, {opacity: .85, ...detail});
    }
    if (p.spilled) {
      path(pic, "M476 330q44 -8 78 6t28 20q-34 12 -78 8t-62 -14t34 -20Z", color, {"fill-opacity": .45, stroke: color, "stroke-width": 2.5, ...wet});
      path(pic, "M462 296q24 -2 40 2q4 12 12 40h-30q0 -28 -22 -42Z", color, {"fill-opacity": .5, stroke: color, "stroke-width": 2.5, ...wet});
      line(pic, "M494 304q6 14 8 28", "#ffffff", 3.5, {opacity: .7, ...detail});
    }
    // The dropper
    const left = 1 - .8 * k / (run.drops[id] + 1);
    path(pic, `M${cx - 9} ${108 - 62 * left}H${cx + 9}V108L${cx + 4} 146H${cx - 4}L${cx - 9} 108Z`, color, {"fill-opacity": .6, ...wet});
    path(pic, `M${cx - 11} 40H${cx + 11}V108L${cx + 5} 150H${cx - 5}L${cx - 11} 108Z`, paint("glass"), {stroke: "#e4f1f8", "stroke-width": 3});
    path(pic, `M${cx - 15} 46V4Q${cx - 15} -14 ${cx} -14T${cx + 15} 4V46Z`, paint("rubber"), {stroke: "#4a0f0c", "stroke-width": 2.5});
    if (share !== null && share < 1 && k <= run.drops[id]) {
      const fall = (share * (run.drops[id] + 1.6)) % 1;
      path(pic, "M0 -13q9 11 9 17a9 9 0 0 1-18 0q0-6 9-17Z", color, {transform: `translate(${cx} ${168 + fall * (face - 178 - h)})`, stroke: "#ffffff", "stroke-width": 2, class: "zsa-lq-solid"});
    }
    caption(pic, 320, 391, "zsa-lq-svglabel", NameOf(id));
    const parts = [t("A penny on the bench with a dropper of {liquid} above it.", {liquid: nameOf(id)})];
    if (share === null) parts.push(t("No drops yet."));
    else if (p.spilled) parts.push(t("The penny held {n} drops. The next drop spilled over the edge.", {n: run.drops[id]}));
    else parts.push(t("{n} drops so far.", {n: p.count}));
    return parts.join(" ");
  }
  function setCount(id, share) {
    const r = root.querySelector('[data-zsa-key="count"]');
    if (r) r.textContent = String(Math.min(run.drops[id], dropsAt(id, share)));
  }
  // A probe wrapped in filter paper, wired to a screen with the graph of its temperature.
  const GX = 308, GW = 302, GY = 58, GH = 232, TMAX = 25;
  const gx = s => GX + GW * s / model.WINDOW, gy = c => GY + GH * (1 - c / TMAX);
  function drawProbe(pic, n, id, share) {
    const lab = share === null ? 0 : share * model.WINDOW;
    const damp = share === null ? 1 : Math.max(0, 1 - lab / model.EVAP[id].low * 0.9);
    // The wooden bench edge, with the probe taped to it so its tip hangs in the air
    rect(pic, -1500, 182, 1596, 164, 6, paint("wood"), {stroke: "#4c2f12", "stroke-width": 2.5});
    rect(pic, -1500, 182, 1602, 16, 4, "#dca86d", {stroke: "#4c2f12", "stroke-width": 2.5});
    line(pic, "M10 226Q50 218 84 230M20 268Q52 278 86 266M8 308Q40 300 80 312", "#5f3a17", 2.5, {opacity: .6, ...detail});
    line(pic, "M28 168C-20 168 -14 74 60 62S190 52 250 52", "#0c141c", 9);
    line(pic, "M28 168C-20 168 -14 74 60 62S190 52 250 52", "#6e8191", 4, detail);
    rect(pic, 24, 156, 92, 25, 8, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2.5});
    rect(pic, 116, 163, 104, 11, 5, paint("steel"), {stroke: "#4c5b67", "stroke-width": 2});
    path(pic, "M46 151H72V196H46Z", "#f4e7b8", {stroke: "#a58d46", "stroke-width": 2});
    // The filter paper, damp until the liquid is gone
    rect(pic, 142, 146, 78, 45, 7, "#ffffff", {stroke: "#8fa3b4", "stroke-width": 2.5});
    rect(pic, 142, 146, 78, 45, 7, COLORS[id], {"fill-opacity": (.06 + .42 * damp).toFixed(2), class: "zsa-lq-paper"});
    line(pic, "M158 147V190M204 147V190", "#b83a34", 4);
    if (share !== null && share < 1 && damp > 0 && run.dt[id] >= .5) {
      for (let i = 0; i < 3; i++) {
        const rise = (share * 9 + i / 3) % 1;
        line(pic, `M${162 + i * 20} ${138 - rise * 26}q-8 -8 0 -16t0 -16`, "#dff3ff", 4, {opacity: (.9 * (1 - rise)).toFixed(2)});
      }
    }
    caption(pic, 66, 140, "zsa-lq-svgsmall", t("Probe"));
    caption(pic, 176, 216, "zsa-lq-svgsmall", t("Filter paper"));
    bottle(pic, 140, 358, id);
    caption(pic, 176, 389, "zsa-lq-svglabel", NameOf(id));
    // The screen with the graph
    rect(pic, 404, 356, 120, 26, 5, paint("dark"), {stroke: "#5b6c7b", "stroke-width": 2});
    rect(pic, 246, 8, 388, 352, 16, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 3});
    rect(pic, 258, 20, 364, 328, 7, "#fbfdfe", {stroke: "#3b5160", "stroke-width": 1.5});
    for (let c = 0; c <= TMAX; c += 5) {
      line(pic, `M${GX} ${gy(c)}h${GW}`, "#d5e0e8", 1.5, {class: "zsa-lq-grid"});
      caption(pic, GX - 8, gy(c) + 6, "zsa-lq-svgtick", String(c), "end");
    }
    for (let s = 0; s <= model.WINDOW; s += 60) {
      line(pic, `M${gx(s)} ${GY}v${GH}`, "#d5e0e8", 1.5, {class: "zsa-lq-grid"});
      caption(pic, Math.min(gx(s), 602), GY + GH + 22, "zsa-lq-svgtick", String(s));
    }
    line(pic, `M${GX} ${GY}V${GY + GH}H${GX + GW}`, "#46596a", 3);
    caption(pic, GX + GW / 2, GY + GH + 46, "zsa-lq-svgaxis", t("Time (s)"));
    caption(pic, 268, 44, "zsa-lq-svgaxis", t("Temperature (°C)"), "start");
    // Other liquids already run in this part, in gray, then this one in color.
    const curve = (liq, upTo, attrs) => {
      const pts = [];
      for (let s = 0; s <= upTo + 0.001; s += 4) pts.push(gx(s).toFixed(1) + " " + gy(model.temp(run, liq, s)).toFixed(1));
      if (pts.length > 1) svg("path", Object.assign({d: "M" + pts.join("L"), fill: "none", "stroke-linejoin": "round"}, attrs), pic);
    };
    SETS()[n].forEach(liq => { if (liq !== id && done.has(key(n, liq))) curve(liq, model.WINDOW, {stroke: "#8496a5", "stroke-width": 2.5, class: "zsa-lq-past"}); });
    if (share !== null) curve(id, lab, {stroke: COLORS[id], "stroke-width": 6, class: "zsa-lq-curve"});
    oval(pic, gx(lab), gy(model.temp(run, id, lab)), 8, 8, COLORS[id], {stroke: "#ffffff", "stroke-width": 2.5, class: "zsa-lq-solid"});
    const parts = [t("A temperature probe wrapped in filter paper hangs over the edge of the bench. Next to it is a graph of temperature against time.")];
    if (share === null) parts.push(t("The paper is soaked in {liquid}. The probe reads {temp}.", {liquid: nameOf(id), temp: deg(run.room)}));
    else parts.push(t("{Liquid}: after {time} s the probe reads {temp}. The lowest so far is {low}.", {Liquid: NameOf(id), time: Math.round(lab), temp: deg(model.temp(run, id, lab)), low: deg(lowSoFar(id, lab))}));
    return parts.join(" ");
  }
  function lowSoFar(id, lab) { const l = model.lowest(run, id); return lab >= l.time ? l.temp : model.temp(run, id, lab); }
  function setReading(n, id, share) {
    const lab = share === null ? 0 : share * model.WINDOW;
    const r = root.querySelector('[data-zsa-key="reading"]'), c = root.querySelector('[data-zsa-key="clock"]');
    if (r) r.textContent = model.temp(run, id, lab).toFixed(1);
    if (c) c.textContent = String(Math.round(lab));
  }
  // A test tube of blue water, with the liquid added and shaken.
  function drawTube(pic, id, share) {
    const two = model.MIX[id] === "two", shaking = share !== null && share > 0.3 && share < 0.7, settled = share !== null && share >= 0.7;
    const left = 276, right = 364, top = 44, bottom = 334, water = 226, full = share === null ? water : 126;
    const inside = y => `M${left} ${y}V${bottom - 44}a44 44 0 0 0 88 0V${y}Z`;
    // The beaker of dyed water on the left, the other liquid on the right
    path(pic, "M36 262H132V344Q132 352 124 352H44Q36 352 36 344Z", paint("blue"), wet);
    path(pic, "M28 214Q36 216 36 226V344Q36 352 44 352H124Q132 352 132 344V226Q132 216 140 214", paint("glass"), {stroke: "#dcecf6", "stroke-width": 4});
    line(pic, "M36 262H132", "#e3f3ff", 3);
    line(pic, "M48 232V336", "#ffffff", 5, {opacity: .5, ...detail});
    bottle(pic, 556, 354, id);
    const rack = () => {
      rect(pic, 206, 314, 228, 42, 7, paint("wood"), {stroke: "#4c2f12", "stroke-width": 2.5});
      line(pic, "M222 330Q300 322 420 332M222 344Q330 338 418 345", "#5f3a17", 2, {opacity: .55, ...detail});
    };
    if (shaking) rack();
    const g = group(pic, {transform: shaking ? `rotate(${(Math.sin(share * 60) * 12).toFixed(1)} 320 190) translate(0 -12)` : null});
    path(g, inside(full), paint("blue"), wet);
    if (share !== null && two && settled) {
      path(g, `M${left} ${full}H${right}V${water}H${left}Z`, paint("oil"), {class: "zsa-lq-oil"});
      line(g, `M${left} ${water}Q320 ${water + 8} ${right} ${water}`, "#8a5a0c", 4);
    } else if (share !== null && two) {
      for (let i = 0; i < 16; i++) oval(g, left + 13 + (i * .618 % 1) * 62, full + 15 + i * 10.5, 5 + i * 7 % 5, 5 + i * 7 % 5, "#fbe9b0", {stroke: "#8a5a0c", "stroke-width": 2, class: "zsa-lq-oil"});
    }
    line(g, `M${left} ${full}Q320 ${full + 8} ${right} ${full}`, "#ffffff", 3.5);
    path(g, `M${left} ${top}V${bottom - 44}a44 44 0 0 0 88 0V${top}`, paint("glass"), {stroke: "#e4f1f8", "stroke-width": 4.5});
    line(g, `M${left + 13} ${top + 20}V${bottom - 56}`, "#ffffff", 6, {opacity: .5, ...detail});
    if (share === null) rect(g, left - 7, top - 6, 102, 11, 5.5, "#eef6fb", {stroke: "#6d8494", "stroke-width": 2});
    else path(g, `M${left - 6} ${top - 26}H${right + 6}L${right - 3} ${top + 20}H${left + 3}Z`, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2.5});
    if (!shaking) rack();
    if (two && settled) {
      line(pic, `M${right + 6} ${(full + water) / 2}h28`, "#96fdd7", 3);
      caption(pic, right + 42, (full + water) / 2 + 8, "zsa-lq-svglabel", NameOf("oil"), "start");
      line(pic, `M${left - 6} 272h-28`, "#96fdd7", 3);
      caption(pic, left - 42, 280, "zsa-lq-svglabel", NameOf("water"), "end");
    }
    caption(pic, 320, 389, "zsa-lq-svglabel", t("Water + {liquid}", {liquid: nameOf(id)}));
    const parts = [t("A test tube with 5 mL of water dyed with blue food coloring.")];
    if (share === null) parts.push(t("5 mL of {liquid} is ready to add.", {liquid: nameOf(id)}));
    else if (share < 0.7) parts.push(t("The stoppered tube is being shaken."));
    else parts.push(two ? t("There are two layers: clear mineral oil floats on top of the blue water.") : t("There is one clear blue layer: the {liquid} and the water mixed.", {liquid: nameOf(id)}));
    return parts.join(" ");
  }

  // ---- The bench ----
  // Use one drawing and one meter. In the phone layout put them just
  // above the action and keep the data tables after the task in Tab order.
  const phone = matchMedia("(max-width:600px)");
  let sceneBox;
  function placeScene() {
    const task = $("task"), bench = $("bench");
    const compact = phone.matches && part <= 4;
    if (compact !== (task.nextElementSibling === bench)) {
      // Move the unfocused sibling so rotating a device retains focus.
      if (bench.contains(document.activeElement)) {
        if (compact) bench.before(task); else bench.after(task);
      } else if (compact) task.after(bench); else task.before(bench);
    }
    if (!sceneBox) return;
    if (!compact) {
      if (sceneBox.parentElement !== bench) bench.prepend(sceneBox);
    } else task.querySelector('[data-zsa-key="act"]').parentElement.before(sceneBox);
  }
  // Keep the drawing, its meter, the button and the last result on the screen together.
  function showAction() {
    if (!sceneBox) return;
    const active = document.activeElement;
    if (active.dataset.zsaKey !== "act") return;
    const scene = sceneBox.getBoundingClientRect(), button = active.getBoundingClientRect();
    const observation = $("task").querySelector(".zsa-lq-observe");
    const top = Math.min(scene.top, button.top) - 8;
    let bottom = Math.max(scene.bottom, (observation || active).getBoundingClientRect().bottom) + 8;
    // On short screens prioritize the result sentence over the extra notes.
    if (observation && bottom - top > innerHeight) {
      bottom = Math.max(scene.bottom, observation.querySelector(".zsa-lq-observetitle").getBoundingClientRect().bottom) + 8;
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
    bench.classList.toggle("zsa-lq-bench--results", part === 5);
    if (part === 5) el("h2", {}, bench, t("Your results"));
    else {
      const id = pick[part];
      const box = el("div", {class: "zsa-lq-scenebox"}, bench);
      const title = el("h2", {class: "zsa-lq-benchtitle"}, box, t("Lab bench") + " ");
      el("span", {}, title, t(PARTS[part]));
      sceneBox = box;
      el("div", {id: "zsa-lq-scene"}, box);
      const meter = el("div", {class: "zsa-lq-meter"}, box);
      const ran = done.has(key(part, id));
      if (KIND[part] === "drops") {
        el("p", {class: "zsa-lq-meterlabel"}, meter, t("Drops on the penny"));
        el("p", {class: "zsa-lq-display"}, meter).append(el("span", {"data-zsa-key": "count"}, null, ran ? String(run.drops[id]) : "0"));
      } else if (KIND[part] === "evap") {
        el("p", {class: "zsa-lq-meterlabel"}, meter, t("Probe temperature"));
        const d = el("p", {class: "zsa-lq-display"}, meter);
        el("span", {"data-zsa-key": "reading"}, d, (ran ? model.temp(run, id, model.WINDOW) : run.room).toFixed(1));
        el("span", {class: "zsa-lq-unit"}, d, " °C");
        const c = el("p", {class: "zsa-lq-clock"}, meter);
        el("span", {"data-zsa-key": "clock"}, c, ran ? String(model.WINDOW) : "0");
        el("span", {}, c, " s");
        el("p", {class: "zsa-lq-small zsa-lq-meternote"}, meter, t("The animation is sped up. The clock shows the real lab time."));
      } else {
        meter.remove();
      }
      drawScene(part, id, ran ? 1 : null);
    }
    const tables = el("div", {class: "zsa-lq-tables"}, bench);
    if (part === 1 || part === 5) dropsTable(tables);
    if (part === 2 || part === 5) evapTable(tables, model.FOUR, w("Evaporation results"));
    if (part === 3 || part === 5) mixTable(tables);
    if (part === 4 || part === 5) evapTable(tables, model.ALCOHOLS, w("Alcohol series results"));
    if (part === 4) moleculeTable(tables, model.ALCOHOLS);
    if (part === 5) moleculeTable(tables, model.FOUR.concat(model.ALCOHOLS));
  }
  function table(parent, caption, heads) {
    const wrap = el("div", {class: "zsa-lq-tablewrap", tabindex: "0", role: "region", "aria-label": t(caption)}, parent);
    const tb = el("table", {class: "zsa-lq-table"}, wrap);
    el("caption", {}, tb, t(caption));
    const hr = el("tr", {}, el("thead", {}, tb));
    heads.forEach(h => el("th", {scope: "col"}, hr, t(h)));
    return el("tbody", {}, tb);
  }
  function dropsTable(parent) {
    const body = table(parent, w("Penny results"), [w("Liquid"), w("Drops on the penny"), w("What you saw")]);
    model.FOUR.forEach(id => {
      const k = key(1, id), row = el("tr", {class: done.has(k) ? null : "zsa-lq-notyet"}, body);
      el("th", {scope: "row"}, row, NameOf(id));
      el("td", {class: "zsa-lq-num"}, row, done.has(k) ? String(run.drops[id]) : t("Not done yet"));
      el("td", {}, row, done.has(k) ? t(SHORT[k]) : "");
    });
  }
  function evapTable(parent, ids, caption) {
    const body = table(parent, caption, [w("Liquid"), w("Start (°C)"), w("Lowest (°C)"), w("Temperature drop, ΔT (°C)")]);
    const n = ids === model.ALCOHOLS ? 4 : 2;
    ids.forEach(id => {
      const k = key(n, id), row = el("tr", {class: done.has(k) ? null : "zsa-lq-notyet"}, body);
      el("th", {scope: "row"}, row, NameOf(id));
      if (!done.has(k)) { el("td", {class: "zsa-lq-num"}, row, t("Not done yet")); el("td", {}, row, ""); el("td", {}, row, ""); return; }
      el("td", {class: "zsa-lq-num"}, row, run.room.toFixed(1));
      el("td", {class: "zsa-lq-num"}, row, model.lowest(run, id).temp.toFixed(1));
      el("td", {class: "zsa-lq-num"}, row, run.dt[id].toFixed(1));
    });
  }
  function mixTable(parent) {
    const body = table(parent, w("Mixing results"), [w("Liquid"), w("Mixed with water")]);
    model.MIXERS.forEach(id => {
      const k = key(3, id), row = el("tr", {class: done.has(k) ? null : "zsa-lq-notyet"}, body);
      el("th", {scope: "row"}, row, NameOf(id));
      el("td", {}, row, done.has(k) ? t(SHORT[k]) : t("Not done yet"));
    });
  }
  function moleculeTable(parent, ids) {
    const body = table(parent, w("The molecules"), [w("Liquid"), w("Formula"), w("Polar?"), w("Strongest IMF"), w("Electrons"), w("Boiling point (°C)")]);
    ids.forEach(id => {
      const L = model.LIQUIDS[id], row = el("tr", {}, body);
      el("th", {scope: "row"}, row, NameOf(id));
      el("td", {class: "zsa-lq-formula"}, row, L.formula.replace(" to ", " " + t("to") + " "));
      el("td", {}, row, L.polar ? t("Yes") : t("No"));
      el("td", {}, row, t(IMFS[L.imf]));
      el("td", {class: "zsa-lq-num"}, row, L.electrons.replace(" to ", " " + t("to") + " "));
      el("td", {class: "zsa-lq-num"}, row, L.bp === "300+" ? t("above 300") : L.bp);
    });
  }

  // ---- The task card ----
  function drawTask(focusKey) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keyName = focusKey || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-lq-eyebrow"}, task, t("Part {n} of 5", {n: part}));
    el("h2", {id: "zsa-lq-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepDrops(task);
    else if (part === 2) stepEvap(task, 2);
    else if (part === 3) stepMix(task);
    else if (part === 4) stepEvap(task, 4);
    else stepExplain(task);
    placeScene();
    if (!inside || !keyName) return;
    const found = task.querySelector('[data-zsa-key="' + keyName + '"]');
    if (found) { found.focus(); showAction(); }
  }
  function liquidToggle(parent, n) {
    const g = el("div", {class: "zsa-lq-toggle", role: "group", "aria-label": t("Liquid")}, parent);
    SETS()[n].forEach(id => {
      const b = button(NameOf(id), null, {"aria-pressed": pick[n] === id ? "true" : "false", "data-zsa-key": "liquid:" + id, class: "zsa-btn zsa-lq-togglebtn", "aria-disabled": busy ? "true" : null}, g, () => {
        pick[n] = id; drawBench(); drawTask("liquid:" + id);
        announce(NameOf(id) + ". " + (done.has(key(n, id)) ? t("Done. The result is in the table.") : t("Not done yet.")));
      });
      if (done.has(key(n, id))) { const m = el("span", {class: "zsa-lq-tick", "aria-hidden": "true"}, b); icon("check", m); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
    });
  }
  const ACT = {
    drops: [w("Add drops of {liquid} to the penny"), "drop"],
    evap: [w("Soak the probe in {liquid} and start"), "play"],
    mix: [w("Add the {liquid}, stopper and shake"), "play"]
  };
  function trialButton(parent, n) {
    const id = pick[n], k = key(n, id), row = el("div", {class: "zsa-lq-row"}, parent);
    const label = busy ? t("Running. Please wait.") : done.has(k) ? t("Watch it again") : t(ACT[KIND[n]][0], {liquid: nameOf(id)});
    const b = button(label, done.has(k) && !busy ? "replay" : ACT[KIND[n]][1], {class: "zsa-btn" + (done.has(k) ? "" : " zsa-btn--primary"), "data-zsa-key": "act", "aria-disabled": busy ? "true" : null}, row, () => perform(n, id));
    if (busy) b.classList.add("zsa-lq-busy");
    if (done.has(k) && !busy) {
      const box = el("div", {class: "zsa-lq-observe"}, parent);
      el("p", {class: "zsa-lq-observetitle"}, box, result(n, id));
      const ul = el("ul", {}, box);
      seen(n, id).forEach(s => el("li", {}, ul, s));
    }
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-lq-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-lq-row"}, box), () => goPart(n));
  }
  function stepDrops(task) {
    // The safety note stands above the first trial's button, and after that it follows the task.
    const safety = () => el("p", {class: "zsa-lq-safety"}, task, t("Safety: acetone and isopropyl alcohol are flammable. Keep them away from flames, and wear goggles."));
    if (!done.size) safety();
    liquidToggle(task, 1);
    trialButton(task, 1);
    el("p", {}, task, t("Cohesion is how strongly the molecules of a liquid attract each other. Add drops of each liquid to a clean, dry penny, one at a time, and count how many it holds before the liquid spills over the edge."));
    if (done.size) safety();
    if (partDone(1)) nextPart(task, 2, t("All four liquids are done. Compare the drop counts in the table."));
  }
  function stepEvap(task, n) {
    liquidToggle(task, n);
    trialButton(task, n);
    if (n === 2) el("p", {}, task, t("Evaporation takes energy, so a wet probe cools as the liquid evaporates. The faster a liquid evaporates, the more the temperature drops. Soak the filter paper on the probe in each liquid, take it out and record the temperature for 4 minutes."));
    else el("p", {}, task, t("All four alcohols have an O-H group, and each one has one more carbon than the one before it. Run each one in the same evaporation test."));
    el("p", {class: "zsa-lq-small"}, task, t("Temperature drop, ΔT = start temperature − lowest temperature."));
    if (n === 2) {
      if (partDone(2)) nextPart(task, 3, t("All four liquids are done. A bigger temperature drop means faster evaporation. Which liquid evaporated fastest, and which barely evaporated?"));
      return;
    }
    if (!trialsDone(4)) return;
    const locked = choiceSet(task, {id: "series", answer: checks.series, after: '[data-zsa-key="next"]',
      legend: t("All four alcohols can form hydrogen bonds. What changes from methanol to 1-butanol?"),
      choices: [["right", t("The molecules get bigger, with more electrons, so their London dispersion forces get stronger.")],
        ["hbond", t("The bigger alcohols lose their hydrogen bonding.")],
        ["smaller", t("The molecules get smaller, so they pack closer together.")],
        ["polar", t("The bigger alcohols become ionic.")]],
      text: k => k === "none" ? t("Pick one answer.") : t(SERIES[k])});
    if (locked) nextPart(task, 5, t("The alcohol with the biggest molecules evaporated the slowest. Now explain your results."));
  }
  const SERIES = {
    right: w("Right. Every alcohol has one O-H group, so the hydrogen bonding is about the same. Each CH2 adds 8 electrons, so the London dispersion forces get stronger and the alcohol evaporates more slowly."),
    hbond: w("Every alcohol in the series has an O-H group, so every one can form hydrogen bonds."),
    smaller: w("Check the table: the formulas get longer and the number of electrons goes up from 18 to 42."),
    polar: w("Alcohols are molecular compounds. There are no ions in them.")
  };
  function stepMix(task) {
    liquidToggle(task, 3);
    trialButton(task, 3);
    el("p", {}, task, t("Add 5 mL of each liquid to 5 mL of water dyed with blue food coloring. Stopper the tube, shake it and let it stand. Does it make one layer or two?"));
    if (!trialsDone(3)) return;
    const locked = choiceSet(task, {id: "mix", answer: checks.mix, after: '[data-zsa-key="next"]',
      legend: t("Why does mineral oil make its own layer instead of mixing with water?"),
      choices: [["right", t("Mineral oil is nonpolar. Water molecules attract each other much more than they attract the oil, so the oil is pushed out.")],
        ["heavy", t("Mineral oil molecules are too heavy to mix.")],
        ["polar", t("Mineral oil is polar, and polar liquids do not mix with water.")],
        ["shake", t("It needs more shaking. Given time, it would mix.")]],
      text: k => k === "none" ? t("Pick one answer.") : t(MIXWHY[k])});
    if (locked) nextPart(task, 4, t("Like dissolves like: acetone and isopropyl alcohol are polar and mix with water. Mineral oil is nonpolar and does not."));
  }
  const MIXWHY = {
    right: w("Right. Like dissolves like. Acetone and isopropyl alcohol are polar, so they mix with water. Nonpolar mineral oil is pushed out and floats on top."),
    heavy: w("The oil floats on top, so it is less dense than water. Mixing depends on polarity, not on how heavy the molecules are."),
    polar: w("Mineral oil has only carbon and hydrogen, so it is nonpolar. Polar liquids such as acetone did mix with water."),
    shake: w("The droplets join again every time. Mineral oil and water never mix, however long you wait.")
  };
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-lq-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = !!(o.answer.result && o.answer.result.ok);
    o.choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-lq-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-lq-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-lq-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      if (!ans.value) ans.result = {ok: false, key: "none"};
      else { ans.result = {ok: ans.value === "right", key: ans.value}; if (!ans.result.ok) ans.tries += 1; }
      drawTask(); drawTrack();
      announce(o.text(ans.result.key));
      const f = root.querySelector(ans.result.ok ? (o.after || "#zsa-lq-task-title") : '[data-zsa-key="check-' + o.id + '"]');
      if (f) f.focus();
    });
    if (o.answer.result) feedback(parent, {ok: o.answer.result.ok, text: o.text(o.answer.result.key)}, "zsa-lq-fb-" + o.id);
    return locked;
  }

  // ---- Part 5: claim, evidence and reasoning ----
  // Each builder is a set of sentences with blanks; each blank has a word bank. Evidence blanks are liquids, and the
  // numbers next to them come from the student's own trials.
  const PAIR = ["water", "acetone"];
  const opt = ids => ids.map(id => [id, CAPS[id]]);
  function cerSpec(which) {
    if (which === "pair") return {
      title: w("Water and acetone"),
      claim: {text: w("Water has {dir} IMFs than acetone."), blanks: {dir: [["stronger", w("stronger")], ["weaker", w("weaker")], ["same", w("about the same")]]}, right: {dir: "stronger"}},
      evidence: {text: w("On the penny, {more} held more drops ({moreDrops}). In the evaporation test, {cooled} cooled more ({cooledDrop}), so it evaporated faster."),
        blanks: {more: opt(PAIR), cooled: opt(PAIR)},
        right: () => ({more: model.rankDrops(run, PAIR)[0], cooled: model.rankEvap(run, PAIR)[0]}), needs: ["drops|water", "drops|acetone", "evap|water", "evap|acetone"]},
      reasoning: {text: w("Water molecules attract each other by {water}, but acetone's strongest IMF is {acetone}, because its H atoms are bonded to carbon. Stronger IMFs hold the molecules together, so the liquid has {cohesion} cohesion and evaporates {speed}."),
        blanks: {water: [["hbond", IMFS.hbond], ["dipole", IMFS.dipole], ["ldf", IMFS.ldf]], acetone: [["dipole", IMFS.dipole], ["hbond", IMFS.hbond], ["ldf", IMFS.ldf]],
          cohesion: [["more", w("more")], ["less", w("less")]], speed: [["slower", w("more slowly")], ["faster", w("faster")]]},
        right: {water: "hbond", acetone: "dipole", cohesion: "more", speed: "slower"}}
    };
    return {
      title: w("The alcohol series"),
      claim: {text: w("Going from methanol to 1-butanol, the evaporation rate {dir}."), blanks: {dir: [["increases", w("increases")], ["decreases", w("decreases")], ["same", w("stays the same")]]}, right: {dir: "decreases"}},
      evidence: {text: w("In the evaporation test, {fast} cooled the probe the most ({fastDrop}) and {slow} cooled it the least ({slowDrop})."),
        blanks: {fast: opt(model.ALCOHOLS), slow: opt(model.ALCOHOLS)},
        right: () => { const r = model.rankEvap(run, model.ALCOHOLS); return {fast: r[0], slow: r[r.length - 1]}; }, needs: model.ALCOHOLS.map(id => "evap|" + id)},
      reasoning: {text: w("All four alcohols have an O-H group, so all four form {imf}. Each one is longer, with more electrons, so its London dispersion forces are {ldf}. Stronger IMFs make the alcohol evaporate {speed}."),
        blanks: {imf: [["hbond", w("hydrogen bonds")], ["dipole", w("only dipole-dipole forces")], ["ldf", w("only London dispersion forces")]],
          ldf: [["stronger", w("stronger")], ["weaker", w("weaker")]], speed: [["slower", w("more slowly")], ["faster", w("faster")]]},
        right: {imf: "hbond", ldf: "stronger", speed: "slower"}}
    };
  }
  const BLANK_NAMES = {dir: w("Word bank: change"), more: w("Word bank: more drops"), cooled: w("Word bank: cooled more"), fast: w("Word bank: cooled the most"),
    slow: w("Word bank: cooled the least"), water: w("Word bank: IMF in water"), acetone: w("Word bank: IMF in acetone"), cohesion: w("Word bank: cohesion"),
    speed: w("Word bank: evaporation"), imf: w("Word bank: IMF"), ldf: w("Word bank: London dispersion forces")};
  const isLiquid = value => Object.prototype.hasOwnProperty.call(NAMES, value);
  function label(value, text) { return isLiquid(value) ? NameOf(value) : t(text); }
  // The words a blank shows in the sentence: the chosen option (a liquid in lowercase, in the middle of a sentence),
  // or ____.
  function word(section, name, value) {
    const o = value ? section.blanks[name].find(x => x[0] === value) : null;
    if (!o) return kit.BLANK;
    if (isLiquid(o[0])) return nameOf(o[0]);
    return label(o[0], o[1]);
  }
  function sentence(spec, section, picks) {
    const values = {};
    Object.keys(spec[section].blanks).forEach(name => { values[name] = word(spec[section], name, picks[name]); });
    if (section === "evidence") {
      const has = (n, id) => done.has(key(n, id));
      if (spec.evidence.blanks.more) {
        values.moreDrops = picks.more && has(1, picks.more) ? t("{n} drops", {n: run.drops[picks.more]}) : kit.BLANK;
        values.cooledDrop = picks.cooled && has(2, picks.cooled) ? deg(run.dt[picks.cooled]) : kit.BLANK;
      } else {
        values.fastDrop = picks.fast && has(4, picks.fast) ? deg(run.dt[picks.fast]) : kit.BLANK;
        values.slowDrop = picks.slow && has(4, picks.slow) ? deg(run.dt[picks.slow]) : kit.BLANK;
      }
    }
    return t(spec[section].text, values);
  }
  const REASON_NOTES = {
    pair: {water: w("Water has H bonded to O, so its strongest IMF is hydrogen bonding."), acetone: w("Acetone is polar, but its H atoms are bonded to C, not to N, O or F. So its strongest IMF is dipole-dipole."),
      cohesion: w("Stronger IMFs pull the molecules together more, so there is more cohesion."), speed: w("Stronger IMFs make it harder for molecules to escape, so the liquid evaporates more slowly.")},
    series: {imf: w("Every alcohol has an O-H group, so every one can form hydrogen bonds."), ldf: w("More electrons means stronger London dispersion forces."),
      speed: w("Stronger IMFs make it harder for molecules to escape, so evaporation is slower.")}
  };
  function judge(which) {
    const spec = cerSpec(which), picks = cer[which].picks, res = {};
    const missing = names => names.some(n => !picks[n]);
    if (missing(["dir"])) res.claim = {ok: false, text: t("Choose a word for your claim.")};
    else res.claim = picks.dir === spec.claim.right.dir ? {ok: true}
      : {ok: false, text: which === "pair" ? t("Look at your results. More drops on the penny and a slower evaporation both mean stronger IMFs.") : t("Look at your results. A bigger temperature drop means faster evaporation.")};
    const ev = spec.evidence, names = Object.keys(ev.blanks);
    if (!ev.needs.every(k => done.has(k))) res.evidence = {ok: false, text: which === "pair" ? t("Run water and acetone in parts 1 and 2 first, then choose from your results.") : t("Run all four alcohols in part 4 first, then choose from your results.")};
    else if (missing(names)) res.evidence = {ok: false, text: t("Fill every blank in the evidence.")};
    else {
      const right = ev.right();
      res.evidence = names.every(n => picks[n] === right[n]) ? {ok: true} : {ok: false, text: t("Check your results tables: which number is bigger?")};
    }
    const re = spec.reasoning, rnames = Object.keys(re.blanks);
    if (missing(rnames)) res.reasoning = {ok: false, text: t("Fill every blank in the reasoning.")};
    else {
      const off = rnames.find(n => picks[n] !== re.right[n]);
      res.reasoning = !off ? {ok: true} : {ok: false, text: t(REASON_NOTES[which][off])};
    }
    res.all = res.claim.ok && res.evidence.ok && res.reasoning.ok;
    return res;
  }
  function builder(parent, which) {
    const spec = cerSpec(which), state = cer[which], picks = state.picks, res = state.result || {};
    const box = el("section", {class: "zsa-lq-builder", "aria-labelledby": "zsa-lq-cer-" + which}, parent);
    el("h3", {id: "zsa-lq-cer-" + which}, box, t(spec.title));
    const choose = (name, v) => { picks[name] = v; state.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-lq-cer"}, box);
      const h = el("p", {class: "zsa-lq-cer-head"}, sec);
      el("span", {class: "zsa-lq-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-lq-sentence"}, sec, sentence(spec, section, picks));
      if (res[section]) {
        el("span", {class: "zsa-lq-cer-mark zsa-lq-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-lq-cer-note"}, sec, res[section].text);
      }
      Object.keys(spec[section].blanks).forEach(name => {
        const options = spec[section].blanks[name].map(([v, text]) => [v, label(v, text)]);
        kit.wordBank(sec, {prefix: "zsa-lq", legend: t(BLANK_NAMES[name]), name: "zsa-lq-" + which + "-" + name, options, value: picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-lq-row"}, box);
    const msg = () => state.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + which}, row, () => {
      state.result = judge(which);
      drawTask(); drawTrack();
      announce(msg());
      const f = root.querySelector('[data-zsa-key="check-' + which + '"]');
      if (f) f.focus();
    });
    if (state.result) feedback(box, {ok: state.result.all, text: msg()}, "zsa-lq-cerfb-" + which);
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build two explanations. Tap a word in each word bank to fill the blanks, then check. Use your results and the table of molecules."));
    builder(task, "pair");
    builder(task, "series");
    if (!partDone(5)) return;
    const box = el("div", {class: "zsa-lq-done"}, task);
    el("p", {}, box, t("Stronger IMFs hold molecules together: more drops on a penny, slower evaporation and a higher boiling point. When two liquids have the same strongest IMF, the bigger molecule, with more electrons, has the stronger IMFs."));
    el("p", {class: "zsa-lq-small"}, box, t("Mineral oil is the surprise: it has only London dispersion forces, yet it barely evaporates. Its molecules are huge, with 15 to 40 carbon atoms, so their London dispersion forces add up."));
    el("p", {class: "zsa-lq-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-lq", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-lq-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Properties of Liquids Lab")], [t("Run number (seed)"), String(seed)], [t("Room temperature"), deg(run.room)]];
    model.FOUR.forEach(id => rows.push([NameOf(id) + ", " + t("drops on the penny"), done.has(key(1, id)) ? run.drops[id] + "; " + t(SHORT[key(1, id)]) : kit.BLANK]));
    model.FOUR.forEach(id => rows.push([NameOf(id) + ", " + t("temperature drop"), done.has(key(2, id)) ? deg(run.dt[id]) : kit.BLANK]));
    model.MIXERS.forEach(id => rows.push([NameOf(id) + ", " + t("mixed with water"), done.has(key(3, id)) ? t(SHORT[key(3, id)]) : kit.BLANK]));
    model.ALCOHOLS.forEach(id => rows.push([NameOf(id) + ", " + t("temperature drop"), done.has(key(4, id)) ? deg(run.dt[id]) : kit.BLANK]));
    ["pair", "series"].forEach(which => {
      const spec = cerSpec(which), okAll = cer[which].result && cer[which].result.all;
      ["claim", "evidence", "reasoning"].forEach(section => {
        rows.push([t(spec.title) + ": " + t(section === "claim" ? "Claim" : section === "evidence" ? "Evidence" : "Reasoning"), okAll ? sentence(spec, section, cer[which].picks) : kit.BLANK]);
      });
    });
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + seed)]);
    return rows;
  }

  // ---- Whole page ----
  function render() { drawBar(); drawTrack(); drawBench(); drawTask(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    stopTrial();
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-lq-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-lq:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's part and
  // liquid. Trials already run are kept. Focus stays on the Set up the lab button. No answer is filled in and no trial
  // is run.
  function labSetup(s) {
    stopTrial();
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    if (s.liquid) pick[part] = s.liquid;
    render();
  }
  root.addEventListener("zsa-lq:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does (the code is shared/zsa-dragdrop.js).
  (function () {
    var PAIRS = [{"from": ".zsa-lq-row .zsa-btn, .zsa-lq-toggle .zsa-btn", "to": ".zsa-lq-scene"}];
    var root = document.querySelector("[data-zsa-activity]");
    if (root) root.dispatchEvent(new CustomEvent("zsa:request-dragdrop", {detail: {receive: function (dd) { dd.init(PAIRS); }}}));
  }());
  render();
}());
