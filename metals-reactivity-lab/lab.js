(function () {
  "use strict";
  // Metals Reactivity Lab: the page. Students drop the same size piece of metal into water with phenolphthalein, or
  // into 1.0 M hydrochloric acid, and time how long it takes to react completely.
  //   Part 1, Down a group: lithium, sodium and potassium in water.
  //   Part 2, Across a period: sodium, magnesium and aluminum in water, then magnesium and aluminum in acid.
  //   Part 3, Inside the atoms: Bohr models and facts side by side (protons, core electrons, Zeff, energy level,
  //   atomic radius, ionization energy) and two checks on effective nuclear charge.
  //   Part 4, Explain it: two claim, evidence and reasoning builders (word banks) that link the times to Coulomb's law.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same times.
  const root = document.querySelector('[data-zsa-activity="metals-reactivity-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-mr:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-mr:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-mr-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/chemistry/unit-2-quantum/periodic-trends-groups/";
  const ACTIVITY = "https://activities.zornscience.org/metals-reactivity-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-mr-runbar", "zsa-mr-track", "zsa-mr-bench", "zsa-mr-task", "zsa-mr-live", "zsa-mr-check"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value); });
    if (text !== undefined && text !== null) rich(node, text);
    if (parent) parent.append(node);
    return node;
  }
  // Text with Zeff written as Z with a true subscript "eff" (Style Kit). Everything else is plain text.
  function rich(node, text) {
    String(text).split(/(Zeff)/).forEach(part => {
      if (part === "Zeff") { node.append("Z"); const sub = document.createElement("sub"); sub.textContent = "eff"; node.append(sub); }
      else if (part) node.append(part);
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
    drop: "M12 4v10M7 10l5 5 5-5M5 20h14",
    replay: "M4 12a8 8 0 1 0 2.3-5.7L4 8.6M4 4v4.6h4.6"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-mr-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
    const p = el("p", {class: "zsa-mr-feedback zsa-mr-feedback--" + (result.ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-mr-mark", "aria-hidden": "true"}, p, result.ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(result.ok ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, result.text);
    return p;
  }

  // ---- Names ----
  const NAMES = {li: w("lithium"), na: w("sodium"), k: w("potassium"), mg: w("magnesium"), al: w("aluminum")};
  const CAPS = {li: w("Lithium"), na: w("Sodium"), k: w("Potassium"), mg: w("Magnesium"), al: w("Aluminum")};
  const metalName = id => t(NAMES[id]);
  const MetalName = id => t(CAPS[id]);
  const liquidName = id => id === "acid" ? t("1.0 M hydrochloric acid") : t("water with phenolphthalein");
  const seconds = v => v.toFixed(1) + " s";
  const timeText = v => v === null ? t("Not finished after 5 minutes") : seconds(v);

  // ---- State ----
  // done: the trials run in this run number ("li|water"...). Everything else is the student's place and answers.
  let seed, run, part = 1, busy = null, confirmNew = false;
  let pick = {1: "li", 2: "na"}, liquid = "water", set = "group";
  let done, checks, cer;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    done = new Set();
    checks = {zgroup: blankAnswer(), zperiod: blankAnswer()};
    cer = {group: {picks: {}, result: null}, period: {picks: {}, result: null}};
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
  const partDone = n => n === 1 ? model.GROUP.every(id => done.has(model.key(id, "water")))
    : n === 2 ? ["na|water", "mg|water", "al|water", "mg|acid", "al|acid"].every(k => done.has(k))
      : n === 3 ? !!(checks.zgroup.result && checks.zgroup.result.ok && checks.zperiod.result && checks.zperiod.result.ok)
        : !!(cer.group.result && cer.group.result.all && cer.period.result && cer.period.result.all);

  // ---- Trials ----
  // A trial plays in a few seconds whatever its lab time: real time = 2.6 s + 20 ms per second of lab time, at most
  // 8.6 s. The stopwatch shows lab time. A hidden tab pauses it (requestAnimationFrame stops).
  const realMs = lab => Math.min(8600, 2600 + 20 * lab);
  function labEnd(metal, liq) { const v = model.time(run, metal, liq); return v === null ? model.LIMIT : v; }
  function perform(metal, liq) {
    if (busy || !model.allowed(metal, liq)) return;
    const end = labEnd(metal, liq);
    if (reduced) { finishTrial(metal, liq); return; }
    busy = {metal, liq, elapsed: 0, last: null, frame: 0};
    drawTask("act");
    announce(t("Timing starts now: {metal} into {liquid}.", {metal: metalName(metal), liquid: liquidName(liq)}));
    const total = realMs(end);
    const step = now => {
      if (!busy) return;
      if (busy.last !== null) busy.elapsed += Math.min(100, now - busy.last);
      busy.last = now;
      const lab = Math.min(end, busy.elapsed / total * end);
      busy.lab = lab;
      if (busy.elapsed >= total) { busy = null; finishTrial(metal, liq); return; }
      if (now - (busy.drawn || 0) > 45) { busy.drawn = now; drawScene(metal, liq, lab); setWatch(lab); }
      busy.frame = requestAnimationFrame(step);
    };
    busy.frame = requestAnimationFrame(step);
  }
  function stopTrial() { if (busy && busy.frame) cancelAnimationFrame(busy.frame); busy = null; }
  function finishTrial(metal, liq) {
    const k = model.key(metal, liq);
    const first = !done.has(k);
    done.add(k);
    drawBench(); drawTrack(); drawTask("act");
    const v = model.time(run, metal, liq);
    let text = v === null
      ? t("{Metal} in {liquid}: still there after 5 minutes. The stopwatch stopped at 300.0 s.", {Metal: MetalName(metal), liquid: liquidName(liq)})
      : t("{Metal} in {liquid}: reacted completely in {time}.", {Metal: MetalName(metal), liquid: liquidName(liq), time: seconds(v)});
    if (first && partDone(part) && part <= 2) text += " " + t("All the trials in this part are done.");
    announce(text + " " + summary(metal, liq));
  }

  // What students see in each trial (also the "What you saw" column and the copied data).
  const SEEN = {
    "li|water": [w("Floats on the water."), w("Fizzes steadily: the bubbles are hydrogen gas."), w("Slowly gets smaller until it is gone."), w("The water around it turns pink.")],
    "na|water": [w("Melts into a shiny ball."), w("Zips around on the surface."), w("Fizzes fast and hisses."), w("The water turns pink.")],
    "k|water": [w("Bursts into a lilac flame right away."), w("Zips around and crackles."), w("Pops at the end."), w("The water turns pink.")],
    "mg|water": [w("Sinks to the bottom."), w("A few tiny bubbles cling to the metal."), w("A faint pink tint forms right around the metal."), w("Still there after 5 minutes.")],
    "al|water": [w("Sinks to the bottom."), w("No bubbles and no color change."), w("Still there after 5 minutes.")],
    "mg|acid": [w("Fizzes fast right away."), w("Rides up on its bubbles."), w("The beaker gets warm."), w("Gets smaller until it is gone.")],
    "al|acid": [w("Almost nothing happens at first."), w("Then bubbles start and slowly speed up."), w("Slowly gets smaller until it is gone.")]
  };
  const SHORT = {
    "li|water": w("Floats, fizzes steadily, water turns pink"),
    "na|water": w("Melts into a ball, zips around, fizzes fast, water turns pink"),
    "k|water": w("Lilac flame, zips around, pops, water turns pink"),
    "mg|water": w("A few tiny bubbles, faint pink around the metal"),
    "al|water": w("No visible change"),
    "mg|acid": w("Fizzes fast right away, gets warm"),
    "al|acid": w("Slow start, then steady bubbles")
  };
  const seen = (metal, liq) => SEEN[model.key(metal, liq)].map(s => t(s));
  const summary = (metal, liq) => seen(metal, liq).join(" ");

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-mr-barinfo"}, bar);
    el("p", {class: "zsa-mr-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-mr-barmeta"}, info, t("Every trial uses a piece of metal the same size. The stopwatch runs until the metal is gone, for up to 5 minutes."));
    const side = el("div", {class: "zsa-mr-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-mr-confirm", id: "zsa-mr-confirm"}, side, t("A new run gives new times and clears your trials and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-mr-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); bar.querySelector('[data-zsa-key="new"]').focus(); });
    } else {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const picked = Object.keys(cer.group.picks).length || Object.keys(cer.period.picks).length;
        if (!done.size && !checks.zgroup.value && !checks.zperiod.value && !picked) { startNew(); return; }
        confirmNew = true; drawBar();
        bar.querySelector('[data-zsa-key="new-yes"]').focus();
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The times are new, and your trials and answers are cleared."));
    $("task-title").focus();
  }

  // ---- Progress track: four parts, each a button ----
  const PARTS = {1: w("Down a group"), 2: w("Across a period"), 3: w("Inside the atoms"), 4: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-mr-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-mr-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-mr-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-mr-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, focusKey) {
    stopTrial();
    part = n;
    render();
    const f = focusKey && root.querySelector('[data-zsa-key="' + focusKey + '"]');
    if (f) f.focus(); else $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- The bench: a beaker, the metal, the stopwatch and the results table ----
  function benchMetal() { return part === 1 ? pick[1] : pick[2]; }
  function benchLiquid() { return part === 1 ? "water" : liquid; }
  function sceneText(metal, liq, s) {
    const parts = [t("A beaker of {liquid}.", {liquid: liquidName(liq)})];
    if (liq === "water" && model.GROUP.indexOf(metal) >= 0) parts.push(t("A clear safety screen stands in front of it."));
    if (!s) { parts.push(t("A small piece of {metal} is ready on the tray.", {metal: metalName(metal)})); return parts.join(" "); }
    if (s.finished) parts.push(t("The {metal} is gone.", {metal: metalName(metal)}));
    else {
      parts.push(s.floats ? t("The {metal} is floating on the surface.", {metal: metalName(metal)}) : t("The {metal} is at the bottom.", {metal: metalName(metal)}));
      if (s.flame) parts.push(t("It is burning with a lilac flame."));
      if (s.bubbling === "fast") parts.push(t("It is fizzing fast."));
      if (s.bubbling === "steady") parts.push(t("It is fizzing steadily."));
      if (s.bubbling === "few") parts.push(t("A few tiny bubbles cling to it."));
    }
    if (s.pink > 0.5) parts.push(t("The water is pink."));
    else if (s.pink > 0) parts.push(t("The water near the metal is faintly pink."));
    return parts.join(" ");
  }
  // Draw the beaker for this metal and liquid at lab time lab (seconds), or before the trial when lab is null.
  function drawScene(metal, liq, lab) {
    const box = $("scene");
    if (!box) return;
    box.replaceChildren();
    const s = lab === null ? null : model.state(run, metal, liq, lab);
    const pic = svg("svg", {viewBox: "0 0 600 330", class: "zsa-mr-scene", role: "img", "aria-labelledby": "zsa-mr-scene-title"}, box);
    svg("title", {id: "zsa-mr-scene-title"}, pic, sceneText(metal, liq, s));
    const defs = svg("defs", {}, pic);
    const grad = (id, stops, attrs) => { const g = svg(attrs && attrs.radial ? "radialGradient" : "linearGradient", Object.assign({id}, attrs && !attrs.radial ? attrs : {}), defs); stops.forEach(([o, c, op]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": op === undefined ? 1 : op}, g)); };
    grad("zsa-mr-wall", [[0, "#eaf0f2"], [1, "#d6e2e7"]], {x2: 0, y2: 1});
    grad("zsa-mr-glass", [[0, "#b9d4df", 0.55], [0.22, "#ffffff", 0.85], [0.5, "#d3e7ed", 0.18], [1, "#86a6b5", 0.6]]);
    grad("zsa-mr-metal", [[0, "#77848b"], [0.25, "#dce3e7"], [0.6, "#f5f7f9"], [1, "#8e9ca4"]]);
    grad("zsa-mr-flame", [[0, "#f5d0fe"], [0.5, "#c084fc"], [1, "#7e22ce", 0.85]], {x2: 0, y2: 1});
    svg("path", {d: "M0 0H600V330H0Z", fill: "url(#zsa-mr-wall)"}, pic);
    svg("path", {d: "M0 280H600V300H0Z", fill: "#465c63"}, pic);
    svg("path", {d: "M0 300H600V330H0Z", fill: "#d5d9d2"}, pic);
    // Beaker and liquid
    const left = 190, right = 410, top = 90, bottom = 276, surface = 132;
    const pink = s ? s.pink : 0;
    const water = liq === "water";
    svg("path", {d: `M${left} ${surface}H${right}V${bottom - 6}q0 6-6 6H${left + 6}q-6 0-6-6Z`, fill: water ? "#dbeefe" : "#eef6e8", opacity: 0.9}, pic);
    if (pink > 0) {
      const p = svg("path", {d: `M${left} ${surface}H${right}V${bottom - 6}q0 6-6 6H${left + 6}q-6 0-6-6Z`, fill: "#f472b6", opacity: (0.12 + 0.5 * pink).toFixed(2)}, pic);
      if (pink < 0.3) p.setAttribute("d", `M${left + 40} ${bottom - 60}H${right - 40}V${bottom - 2}H${left + 40}Z`);
    }
    svg("path", {d: `M${left} ${surface}H${right}`, stroke: "#7aa6c2", "stroke-width": 2}, pic);
    svg("path", {d: `M${left - 8} ${top}h8V${bottom - 8}q0 8 8 8h${right - left - 16}q8 0 8-8V${top}h8`, fill: "url(#zsa-mr-glass)", stroke: "#6f8f9c", "stroke-width": 3}, pic);
    [170, 210, 250].forEach((y, i) => svg("path", {d: `M${right - 28} ${y}h20`, stroke: "#6f8f9c", "stroke-width": 2}, pic));
    // The metal piece
    const symbol = model.METALS[metal].symbol;
    if (!s) {
      // On the tray, ready
      svg("rect", {x: 40, y: 262, width: 110, height: 16, rx: 4, fill: "#e2e8f0", stroke: "#94a3b8"}, pic);
      piece(pic, metal, 95, 254, 1, false);
    } else if (!s.finished) {
      const zip = s.melted ? Math.sin(s.t * (metal === "k" ? 3.1 : 2.2)) * 70 : 0;
      const x = 300 + zip;
      const y = s.floats ? surface - 2 : bottom - 10;
      const size = 0.35 + 0.65 * s.size;
      bubbles(pic, x, y, surface, s, lab);
      if (s.flame) {
        const f = svg("g", {class: "zsa-mr-flame"}, pic);
        const h = 26 + 10 * Math.abs(Math.sin(lab * 9));
        svg("path", {d: `M${x - 12} ${surface - 4}Q${x - 14} ${surface - h * 0.7} ${x} ${surface - h - 12}Q${x + 14} ${surface - h * 0.6} ${x + 12} ${surface - 4}Z`, fill: "url(#zsa-mr-flame)"}, f);
      }
      piece(pic, metal, x, y, size, s.melted);
    }
    // Safety screen in front of the group 1 trials in water
    if (water && model.GROUP.indexOf(metal) >= 0) {
      svg("rect", {x: 160, y: 40, width: 280, height: 238, rx: 6, fill: "#e0f2fe", opacity: 0.22, stroke: "#64748b", "stroke-width": 2}, pic);
      svg("path", {d: "M160 278v12M440 278v12", stroke: "#64748b", "stroke-width": 5}, pic);
    }
    // Labels
    svg("text", {x: 300, y: 320, "text-anchor": "middle", class: "zsa-mr-svglabel", "aria-hidden": "true"}, pic, water ? t("Water with phenolphthalein") : t("1.0 M HCl"));
    svg("text", {x: 95, y: 245, "text-anchor": "middle", class: "zsa-mr-svgsymbol", "aria-hidden": "true"}, pic, s ? "" : symbol);
    if (water && model.GROUP.indexOf(metal) >= 0) svg("text", {x: 432, y: 58, "text-anchor": "end", class: "zsa-mr-svgsmall", "aria-hidden": "true"}, pic, t("Safety screen"));
  }
  function piece(pic, metal, x, y, size, melted) {
    const g = svg("g", {transform: `translate(${x} ${y}) scale(${size.toFixed(3)})`}, pic);
    if (melted) { svg("circle", {cx: 0, cy: -4, r: 9, fill: "url(#zsa-mr-metal)", stroke: "#475569", "stroke-width": 1.5}, g); return; }
    if (metal === "mg") { svg("path", {d: "M-22 -3h44", stroke: "#9aa5ae", "stroke-width": 6, "stroke-linecap": "round"}, g); return; }
    if (metal === "al") { svg("rect", {x: -13, y: -6, width: 26, height: 6, rx: 1, fill: "#d1d5db", stroke: "#6b7280"}, g); return; }
    svg("rect", {x: -11, y: -10, width: 22, height: 12, rx: 3, fill: "url(#zsa-mr-metal)", stroke: "#475569", "stroke-width": 1.5}, g);
  }
  // Rising bubbles: their places come from the lab time, so the picture moves while the stopwatch runs.
  function bubbles(pic, x, y, surface, s, lab) {
    const n = s.bubbling === "fast" ? 14 : s.bubbling === "steady" ? 7 : s.bubbling === "few" ? 3 : 0;
    if (!n) return;
    const g = svg("g", {"aria-hidden": "true"}, pic);
    for (let i = 0; i < n; i++) {
      if (s.bubbling === "few") { svg("circle", {cx: x - 14 + i * 12, cy: y - 7, r: 2.2, fill: "white", stroke: "#64748b", "stroke-width": 1}, g); continue; }
      const phase = (lab * (s.bubbling === "fast" ? 1.6 : 0.8) + i / n) % 1;
      const rise = s.floats ? 6 + phase * 26 : phase * (y - surface);
      const cx = x + Math.sin(i * 2.4 + lab * 3) * (s.floats ? 16 : 10);
      svg("circle", {cx: cx.toFixed(1), cy: (y - 6 - rise).toFixed(1), r: (2 + (i % 3)).toFixed(1), fill: "white", stroke: "#64748b", "stroke-width": 1, opacity: (1 - phase * 0.5).toFixed(2)}, g);
    }
  }
  function setWatch(lab) { const r = root.querySelector('[data-zsa-key="watch"]'); if (r) r.textContent = lab.toFixed(1); }
  function drawBench() {
    const bench = $("bench");
    bench.replaceChildren();
    if (part === 3) { drawAtoms(bench); return; }
    el("h2", {class: "zsa-mr-benchtitle"}, bench, part === 4 ? t("Your results") : t("Lab bench"));
    if (part <= 2) {
      const metal = benchMetal(), liq = benchLiquid();
      const box = el("div", {class: "zsa-mr-scenebox"}, bench);
      el("div", {id: "zsa-mr-scene"}, box);
      const k = model.key(metal, liq), last = done.has(k) ? labEnd(metal, liq) : null;
      drawScene(metal, liq, model.allowed(metal, liq) ? last : null);
      const meter = el("div", {class: "zsa-mr-meter"}, box);
      el("p", {class: "zsa-mr-meterlabel"}, meter, t("Stopwatch"));
      const display = el("p", {class: "zsa-mr-display"}, meter);
      el("span", {"data-zsa-key": "watch"}, display, (last === null ? 0 : last).toFixed(1));
      el("span", {class: "zsa-mr-unit"}, display, " s");
      el("p", {class: "zsa-mr-small zsa-mr-meternote"}, meter, t("The animation is sped up. The stopwatch shows the real lab time."));
    }
    resultsTable(bench);
    if (part === 4) atomTable(bench);
  }
  function resultsTable(parent) {
    const wrap = el("div", {class: "zsa-mr-tablewrap", tabindex: "0", role: "region", "aria-label": t("Reaction results")}, parent);
    const table = el("table", {class: "zsa-mr-table"}, wrap);
    el("caption", {}, table, t("Reaction results"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Metal"), t("Liquid"), t("Time to react completely"), t("What you saw")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    model.ORDER.forEach(k => {
      const [metal, liq] = k.split("|");
      const row = el("tr", {class: done.has(k) ? null : "zsa-mr-notyet"}, body);
      el("th", {scope: "row"}, row, MetalName(metal));
      el("td", {}, row, liq === "acid" ? t("Acid") : t("Water"));
      el("td", {class: "zsa-mr-num"}, row, done.has(k) ? timeText(model.time(run, metal, liq)) : t("Not done yet"));
      el("td", {}, row, done.has(k) ? t(SHORT[k]) : "");
    });
  }
  // Part 4 also shows the atom facts the reasoning uses.
  function atomTable(parent) {
    const wrap = el("div", {class: "zsa-mr-tablewrap", tabindex: "0", role: "region", "aria-label": t("Atom facts")}, parent);
    const table = el("table", {class: "zsa-mr-table"}, wrap);
    el("caption", {}, table, t("Atom facts"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Atom"), "Zeff", t("Outer energy level"), t("Atomic radius")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    ["li", "na", "k", "mg", "al"].forEach(id => {
      const a = model.atom(id), row = el("tr", {}, body);
      el("th", {scope: "row"}, row, MetalName(id) + " (" + a.symbol + ")");
      el("td", {class: "zsa-mr-num"}, row, "+" + a.zeff);
      el("td", {class: "zsa-mr-num"}, row, "n = " + a.level);
      el("td", {class: "zsa-mr-num"}, row, a.radius + " pm");
    });
  }

  // ---- Part 3: the atoms side by side ----
  const SETS = {group: model.GROUP, period: model.PERIOD};
  function drawAtoms(bench) {
    el("h2", {class: "zsa-mr-benchtitle"}, bench, t("Inside the atoms"));
    const bar = el("div", {class: "zsa-mr-toggle", role: "group", "aria-label": t("Compare")}, bench);
    [["group", w("Down group 1: Li, Na, K")], ["period", w("Across period 3: Na, Mg, Al")]].forEach(([id, label]) => {
      const b = button(t(label), null, {"aria-pressed": set === id ? "true" : "false", "data-zsa-key": "set:" + id, class: "zsa-btn zsa-mr-togglebtn"}, bar, () => {
        set = id; drawBench();
        root.querySelector('[data-zsa-key="set:' + id + '"]').focus();
        announce(t(label) + ".");
      });
      b.removeAttribute("aria-describedby");
    });
    el("p", {class: "zsa-mr-small"}, bench, t("Each drawing is to scale with the real atomic radius. Core electrons are small dark dots; valence electrons are larger ringed dots on the outer ring."));
    const grid = el("ul", {class: "zsa-mr-atoms"}, bench);
    SETS[set].forEach(id => atomCard(grid, id));
    compareTable(bench, SETS[set]);
  }
  function atomCard(parent, id) {
    const a = model.atom(id), li = el("li", {class: "zsa-mr-atom"}, parent);
    el("h3", {}, li, MetalName(id) + " (" + a.symbol + ")");
    const pic = svg("svg", {viewBox: "-80 -80 160 160", class: "zsa-mr-bohr", role: "img", "aria-label": t("Bohr model of {metal}: {z} protons, electrons {shells}.", {metal: metalName(id), z: a.z, shells: a.shells.join(", ")})}, li);
    const R = 72 * a.radius / 227;
    const radii = a.shells.map((n, i) => 14 + (R - 14) * (i + 1) / a.shells.length);
    radii.forEach(r => svg("circle", {cx: 0, cy: 0, r: r.toFixed(1), fill: "none", stroke: "#94a3b8", "stroke-width": 1.2}, pic));
    svg("circle", {cx: 0, cy: 0, r: 12, fill: "#fde68a", stroke: "#92400e", "stroke-width": 1.5}, pic);
    svg("text", {x: 0, y: 4, "text-anchor": "middle", class: "zsa-mr-nucleus"}, pic, a.z + "+");
    a.shells.forEach((count, i) => {
      const outer = i === a.shells.length - 1;
      for (let j = 0; j < count; j++) {
        const angle = -Math.PI / 2 + j * 2 * Math.PI / count + i * 0.35;
        const cx = (radii[i] * Math.cos(angle)).toFixed(1), cy = (radii[i] * Math.sin(angle)).toFixed(1);
        if (outer) svg("circle", {cx, cy, r: 4.6, fill: "#f97316", stroke: "#7c2d12", "stroke-width": 1.6}, pic);
        else svg("circle", {cx, cy, r: 2.4, fill: "#1e3a5f"}, pic);
      }
    });
  }

  // The facts side by side: one row per fact, one column per atom, so a trend reads across a row.
  function compareTable(parent, ids) {
    const atoms = ids.map(id => model.atom(id));
    const wrap = el("div", {class: "zsa-mr-tablewrap", tabindex: "0", role: "region", "aria-label": t("Atom facts")}, parent);
    const table = el("table", {class: "zsa-mr-table zsa-mr-compare"}, wrap);
    el("caption", {}, table, t("Atom facts"));
    const hr = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, hr, t("Atom"));
    atoms.forEach(a => el("th", {scope: "col", class: "zsa-mr-num"}, hr, a.symbol));
    const body = el("tbody", {}, table);
    const row = (head, value, parts) => {
      const tr = el("tr", {}, body);
      el("th", {scope: "row"}, tr, head);
      atoms.forEach(a => {
        const td = el("td", {class: "zsa-mr-num"}, tr, value(a));
        const sum = parts && parts(a);
        if (sum) el("span", {class: "zsa-mr-sum"}, td, sum);
      });
    };
    row(t("Protons"), a => String(a.z));
    row(t("Core electrons"), a => String(a.core));
    row("Zeff ≈ " + t("protons − core electrons"), a => "+" + a.zeff, a => a.z + " − " + a.core);
    row(t("Outer energy level"), a => "n = " + a.level);
    row(t("Atomic radius") + " (pm)", a => String(a.radius));
    row(t("First ionization energy") + " (kJ/mol)", a => String(a.ieFirst));
    row(t("Energy to remove all the valence electrons") + " (kJ/mol)", a => String(a.ieAll), a => a.valence === 1 ? "" : a.ie.join(" + "));
  }

  // ---- The task card ----
  function drawTask(focusKey) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const key = focusKey || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-mr-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-mr-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepGroup(task);
    else if (part === 2) stepPeriod(task);
    else if (part === 3) stepAtoms(task);
    else stepExplain(task);
    if (!inside || !key) return;
    const found = task.querySelector('[data-zsa-key="' + key + '"]');
    if (found) found.focus();
  }
  function metalToggle(parent, ids, which) {
    const g = el("div", {class: "zsa-mr-toggle", role: "group", "aria-label": t("Metal")}, parent);
    ids.forEach(id => {
      const b = button(MetalName(id) + " (" + model.METALS[id].symbol + ")", null, {"aria-pressed": pick[which] === id ? "true" : "false", "data-zsa-key": "metal:" + id, class: "zsa-btn zsa-mr-togglebtn", "aria-disabled": busy ? "true" : null}, g, () => {
        pick[which] = id; drawBench(); drawTask("metal:" + id);
        announce(MetalName(id) + ". " + (done.has(model.key(id, benchLiquid())) ? t("Done. The result is in the table.") : t("Not done yet.")));
      });
      if (done.has(model.key(id, which === 1 ? "water" : liquid))) { const m = el("span", {class: "zsa-mr-tick", "aria-hidden": "true"}, b); icon("check", m); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
    });
  }
  function trialButton(parent, metal, liq) {
    const k = model.key(metal, liq), row = el("div", {class: "zsa-mr-row"}, parent);
    const label = busy ? t("Timing. Please wait.") : done.has(k)
      ? t("Watch the {metal} again", {metal: metalName(metal)})
      : liq === "water" ? t("Drop the {metal} into the water", {metal: metalName(metal)}) : t("Drop the {metal} into the acid", {metal: metalName(metal)});
    const b = button(label, done.has(k) && !busy ? "replay" : "drop", {class: "zsa-btn" + (done.has(k) ? "" : " zsa-btn--primary"), "data-zsa-key": "act", "aria-disabled": busy ? "true" : null}, row, () => perform(metal, liq));
    if (busy) b.classList.add("zsa-mr-busy");
    if (done.has(k) && !busy) {
      const v = model.time(run, metal, liq);
      const box = el("div", {class: "zsa-mr-observe"}, parent);
      el("p", {class: "zsa-mr-observetitle"}, box, v === null ? t("{Metal}: not finished after 5 minutes", {Metal: MetalName(metal)}) : t("{Metal}: reacted completely in {time}", {Metal: MetalName(metal), time: seconds(v)}));
      const ul = el("ul", {}, box);
      seen(metal, liq).forEach(s => el("li", {}, ul, s));
    }
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-mr-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-mr-row"}, box), () => goPart(n));
  }
  function stepGroup(task) {
    el("p", {}, task, t("Lithium, sodium and potassium are in group 1. Drop each one into water with a few drops of phenolphthalein and time how long it takes to react completely. A shorter time means a more reactive metal."));
    el("p", {class: "zsa-mr-safety"}, task, t("Safety: group 1 metals are stored under oil and only your teacher handles them, behind a safety screen, with goggles on."));
    metalToggle(task, model.GROUP, 1);
    trialButton(task, pick[1], "water");
    if (partDone(1)) nextPart(task, 2, t("All three group 1 trials are done. Compare the times in the table."));
  }
  function stepPeriod(task) {
    el("p", {}, task, t("Sodium, magnesium and aluminum are in period 3. Test each one in water first. Magnesium and aluminum barely react with cold water, so test them in 1.0 M hydrochloric acid too."));
    metalToggle(task, model.PERIOD, 2);
    const g = el("div", {class: "zsa-mr-toggle", role: "group", "aria-label": t("Liquid")}, task);
    [["water", w("Water")], ["acid", w("Hydrochloric acid")]].forEach(([id, label]) => {
      button(t(label), null, {"aria-pressed": liquid === id ? "true" : "false", "data-zsa-key": "liquid:" + id, class: "zsa-btn zsa-mr-togglebtn", "aria-disabled": busy ? "true" : null}, g, () => {
        liquid = id; drawBench(); drawTask("liquid:" + id);
        announce(t(label) + ".");
      });
    });
    if (!model.allowed(pick[2], liquid)) {
      el("p", {class: "zsa-mr-safety", id: "zsa-mr-noacid"}, task, t("Not done: sodium reacts violently with acid. Its water trial already shows how reactive it is."));
    } else trialButton(task, pick[2], liquid);
    if (partDone(2)) nextPart(task, 3, t("All the period 3 trials are done. Compare sodium in water with magnesium and aluminum, then magnesium with aluminum in acid."));
  }

  // ---- Part 3 checks ----
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-mr-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = !!(o.answer.result && o.answer.result.ok);
    o.choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-mr-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-mr-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-mr-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      if (!ans.value) ans.result = {ok: false, key: "none"};
      else { ans.result = {ok: ans.value === "right", key: ans.value}; if (!ans.result.ok) ans.tries += 1; }
      drawTask(); drawTrack();
      announce(o.text(ans.result.key));
      const f = root.querySelector(ans.result.ok ? (o.after || "#zsa-mr-task-title") : '[data-zsa-key="check-' + o.id + '"]');
      if (f) f.focus();
    });
    if (o.answer.result) feedback(parent, {ok: o.answer.result.ok, text: o.text(o.answer.result.key)}, "zsa-mr-fb-" + o.id);
    return locked;
  }
  const ZGROUP = {
    right: w("Right. Li: 3 − 2, Na: 11 − 10 and K: 19 − 18 all give Zeff ≈ +1. The extra protons are canceled by the extra core electrons."),
    protons: w("That is the number of protons. Subtract the core electrons: Zeff ≈ protons − core electrons."),
    core: w("That is the number of core electrons. Zeff ≈ protons − core electrons."),
    levels: w("That is the number of energy levels. Zeff ≈ protons − core electrons.")
  };
  const ZPERIOD = {
    right: w("Right. All three have 10 core electrons, so Zeff goes +1, +2, +3 as the protons go 11, 12, 13."),
    protons: w("That is the number of protons. Subtract the 10 core electrons."),
    same: w("That is true down a group, not across a period. Here the protons go up but the core electrons stay at 10."),
    down: w("Count again: aluminum has 13 protons and 10 core electrons.")
  };
  function stepAtoms(task) {
    el("p", {}, task, t("Compare the atoms on the left. Coulomb's law: more charge means a stronger pull, and more distance means a weaker pull. The charge an outer electron feels is the effective nuclear charge, Zeff ≈ protons − core electrons."));
    choiceSet(task, {id: "zgroup", answer: checks.zgroup, after: '[data-zsa-key="zperiod:right"]',
      legend: t("Down group 1, what is Zeff for Li, Na and K?"),
      choices: [["right", t("+1 for all three")], ["protons", "+3, +11, +19"], ["core", "+2, +10, +18"], ["levels", "+2, +3, +4"]],
      text: key => key === "none" ? t("Pick one answer.") : t(ZGROUP[key])});
    choiceSet(task, {id: "zperiod", answer: checks.zperiod, after: '[data-zsa-key="next"]',
      legend: t("Across period 3, what is Zeff for Na, Mg and Al?"),
      choices: [["right", t("+1, +2, +3: it goes up")], ["protons", "+11, +12, +13"], ["same", t("+1 for all three")], ["down", t("+3, +2, +1: it goes down")]],
      text: key => key === "none" ? t("Pick one answer.") : t(ZPERIOD[key])});
    if (partDone(3)) nextPart(task, 4, t("Down a group, Zeff stays the same and the distance grows. Across a period, the distance stays about the same and Zeff grows. Now use this to explain your results."));
  }

  // ---- Part 4: claim, evidence and reasoning ----
  // Each builder is a set of sentences with blanks; each blank has a word bank. Evidence blanks are metals, and the
  // times next to them come from the student's own trials.
  const DIR = [["increases", w("increases")], ["decreases", w("decreases")], ["same", w("stays the same")]];
  const SYM = ids => ids.map(id => [id, CAPS[id]]);
  function cerSpec(which) {
    if (which === "group") return {
      title: w("Down group 1 (Li, Na, K)"),
      claim: {text: w("Going down group 1 from lithium to potassium, reactivity {dir}."), blanks: {dir: DIR}, right: {dir: "increases"}},
      evidence: {text: w("In water, {fast} reacted fastest ({fastTime}) and {slow} reacted slowest ({slowTime})."), liquid: "water", blanks: {fast: SYM(model.GROUP), slow: SYM(model.GROUP)},
        right: () => { const r = model.rank(run, model.GROUP, "water"); return {fast: r[0], slow: r[r.length - 1]}; }, needs: model.GROUP.map(id => model.key(id, "water"))},
      reasoning: {text: w("All three have Zeff ≈ {zeff}, but each step down adds an energy level, so the outer electron is {dist} the nucleus. By Coulomb's law, the pull on it is {pull}, so it is lost {ease}."),
        blanks: {zeff: [["+1", "+1"], ["+3", "+3"], ["+19", "+19"]], dist: [["farther", w("farther from")], ["closer", w("closer to")]], pull: [["weaker", w("weaker")], ["stronger", w("stronger")]], ease: [["more", w("more easily")], ["less", w("less easily")]]},
        right: {zeff: "+1", dist: "farther", pull: "weaker", ease: "more"}}
    };
    return {
      title: w("Across period 3 (Na, Mg, Al)"),
      claim: {text: w("Going across period 3 from sodium to aluminum, reactivity {dir}."), blanks: {dir: DIR}, right: {dir: "decreases"}},
      evidence: {text: w("Only {water} reacted quickly with water. In acid, {fast} took {fastTime} and {slow} took {slowTime}."), liquid: "acid", blanks: {water: SYM(model.PERIOD), fast: SYM(["mg", "al"]), slow: SYM(["mg", "al"])},
        right: () => { const r = model.rank(run, ["mg", "al"], "acid"); return {water: model.rank(run, model.PERIOD, "water")[0], fast: r[0], slow: r[1]}; }, needs: ["na|water", "mg|water", "al|water", "mg|acid", "al|acid"]},
      reasoning: {text: w("The outer electrons are all in energy level 3, but Zeff goes up from +1 for sodium to {zeff} for aluminum. By Coulomb's law, more charge makes the pull {pull}, so aluminum holds its outer electrons {hold}."),
        blanks: {zeff: [["+3", "+3"], ["+13", "+13"], ["+1", "+1"]], pull: [["stronger", w("stronger")], ["weaker", w("weaker")]], hold: [["tighter", w("more tightly")], ["looser", w("less tightly")]]},
        right: {zeff: "+3", pull: "stronger", hold: "tighter"}}
    };
  }
  const BLANK_NAMES = {dir: w("Word bank: change"), fast: w("Word bank: fastest metal"), slow: w("Word bank: slowest metal"), water: w("Word bank: metal"),
    zeff: w("Word bank: Zeff"), dist: w("Word bank: distance"), pull: w("Word bank: pull"), ease: w("Word bank: how easily"), hold: w("Word bank: how tightly")};
  // A word bank chip: metals show their name, numbers stay as they are and every other word is translated.
  const isMetal = value => Object.prototype.hasOwnProperty.call(NAMES, value);
  function label(value, text) {
    if (isMetal(value)) return MetalName(value);
    return /^[+0-9]/.test(text) ? text : t(text);
  }
  // The words a blank shows in the sentence: the chosen option (a metal in lowercase, as in the middle of a sentence),
  // or ____.
  function word(section, name, value) {
    const o = value ? section.blanks[name].find(x => x[0] === value) : null;
    if (!o) return kit.BLANK;
    return isMetal(o[0]) ? metalName(o[0]) : label(o[0], o[1]);
  }
  function trialTime(metal, liq) { return done.has(model.key(metal, liq)) ? timeText(model.time(run, metal, liq)) : kit.BLANK; }
  function sentence(spec, section, picks) {
    const values = {};
    Object.keys(spec[section].blanks).forEach(name => { values[name] = word(spec[section], name, picks[name]); });
    if (section === "evidence") {
      const liq = spec.evidence.liquid;
      values.fastTime = picks.fast ? trialTime(picks.fast, liq) : kit.BLANK;
      values.slowTime = picks.slow ? trialTime(picks.slow, liq) : kit.BLANK;
    }
    return t(spec[section].text, values);
  }
  function judge(which) {
    const spec = cerSpec(which), picks = cer[which].picks, res = {};
    const missing = names => names.some(n => !picks[n]);
    // Claim
    if (missing(["dir"])) res.claim = {ok: false, text: w("Choose a word for your claim.")};
    else res.claim = picks.dir === spec.claim.right.dir ? {ok: true} : {ok: false, text: w("Look at your times. A shorter time means a faster, more reactive metal.")};
    // Evidence
    const ev = spec.evidence, names = Object.keys(ev.blanks);
    if (!ev.needs.every(k => done.has(k))) res.evidence = {ok: false, text: which === "group" ? w("Run all three trials in part 1 first, then choose from your results.") : w("Run all five trials in part 2 first, then choose from your results.")};
    else if (missing(names)) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else {
      const right = ev.right();
      res.evidence = names.every(n => picks[n] === right[n]) ? {ok: true} : {ok: false, text: w("Check your Reaction results table: which time is the shortest, and which is the longest?")};
    }
    // Reasoning: the note names the first blank that is off.
    const re = spec.reasoning, rnames = Object.keys(re.blanks);
    if (missing(rnames)) res.reasoning = {ok: false, text: w("Fill every blank in the reasoning.")};
    else {
      const off = rnames.find(n => picks[n] !== re.right[n]);
      res.reasoning = !off ? {ok: true} : {ok: false, text: REASON_NOTES[which][off]};
    }
    res.all = res.claim.ok && res.evidence.ok && res.reasoning.ok;
    return res;
  }
  const REASON_NOTES = {
    group: {zeff: w("Zeff ≈ protons − core electrons. For potassium: 19 − 18."), dist: w("Each step down a group adds an energy level, so the outer electron is farther out."),
      pull: w("Coulomb's law: more distance means a weaker pull."), ease: w("A weaker pull means the electron is easier to remove.")},
    period: {zeff: w("Zeff ≈ protons − core electrons. For aluminum: 13 − 10."), pull: w("Coulomb's law: more charge means a stronger pull."),
      hold: w("A stronger pull holds the electrons more tightly.")}
  };
  function builder(parent, which) {
    const spec = cerSpec(which), state = cer[which], picks = state.picks, res = state.result || {};
    const box = el("section", {class: "zsa-mr-builder", "aria-labelledby": "zsa-mr-cer-" + which}, parent);
    el("h3", {id: "zsa-mr-cer-" + which}, box, t(spec.title));
    const choose = (name, v) => { picks[name] = v; state.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-mr-cer"}, box);
      const h = el("p", {class: "zsa-mr-cer-head"}, sec);
      el("span", {class: "zsa-mr-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-mr-sentence"}, sec, sentence(spec, section, picks));
      if (res[section]) {
        el("span", {class: "zsa-mr-cer-mark zsa-mr-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-mr-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(spec[section].blanks).forEach(name => {
        const options = spec[section].blanks[name].map(([v, text]) => [v, label(v, text)]);
        const bank = kit.wordBank(sec, {prefix: "zsa-mr", legend: t(BLANK_NAMES[name]), name: "zsa-mr-" + which + "-" + name, options, value: picks[name], onPick: v => choose(name, v)});
        bank.querySelectorAll("legend").forEach(lg => { lg.replaceChildren(); rich(lg, t(BLANK_NAMES[name])); });
      });
    });
    const row = el("div", {class: "zsa-mr-row"}, box);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + which}, row, () => {
      state.result = judge(which);
      drawTask(); drawTrack();
      const msg = state.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
      announce(msg);
      const f = root.querySelector('[data-zsa-key="check-' + which + '"]');
      if (f) f.focus();
    });
    if (state.result) feedback(box, {ok: state.result.all, text: state.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.")}, "zsa-mr-cerfb-" + which);
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build two explanations. Tap a word in each word bank to fill the blanks, then check. Use your results and the atom facts."));
    builder(task, "group");
    builder(task, "period");
    if (!partDone(4)) return;
    const box = el("div", {class: "zsa-mr-done"}, task);
    el("p", {}, box, t("Both explanations use Coulomb's law. Down a group, the charge stays the same and the distance grows, so metals get more reactive. Across a period, the distance stays about the same and the charge grows, so metals get less reactive."));
    el("p", {class: "zsa-mr-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-mr", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-mr-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Metals Reactivity Lab")], [t("Run number (seed)"), String(seed)]];
    model.ORDER.forEach(k => {
      const [metal, liq] = k.split("|");
      rows.push([MetalName(metal) + ", " + (liq === "acid" ? t("Acid") : t("Water")), done.has(k) ? timeText(model.time(run, metal, liq)) + "; " + t(SHORT[k]) : kit.BLANK]);
    });
    ["group", "period"].forEach(which => {
      const spec = cerSpec(which), ok = cer[which].result && cer[which].result.all;
      rows.push([t(spec.title) + ": " + t("Claim"), ok ? sentence(spec, "claim", cer[which].picks) : kit.BLANK]);
      rows.push([t(spec.title) + ": " + t("Evidence"), ok ? sentence(spec, "evidence", cer[which].picks) : kit.BLANK]);
      rows.push([t(spec.title) + ": " + t("Reasoning"), ok ? sentence(spec, "reasoning", cer[which].picks) : kit.BLANK]);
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
    kit.relink(root, i18n, ["zsa-mr-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-mr:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's part,
  // metal, liquid or comparison. Trials already run are kept. Focus stays on the Set up the lab button. No answer is
  // filled in and no trial is run.
  function labSetup(s) {
    stopTrial();
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    if (s.metal) pick[part === 1 ? 1 : 2] = s.metal;
    if (s.liquid) liquid = s.liquid;
    if (s.set) set = s.set;
    render();
  }
  root.addEventListener("zsa-mr:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does. Near the screen edge the page scrolls.
  (function () {
    var PAIRS = [{"from": ".zsa-mr-row .zsa-btn, .zsa-mr-toggle .zsa-btn", "to": ".zsa-mr-scene"}];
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
