(function () {
  "use strict";
  // Hardy-Weinberg Lab: the page. Four benches, each an animated scene:
  //   Meadow X: a 400-plant patch of red (RR), pink (RW) and white (WW) flowers inside a quadrat. A survey bar sweeps
  //   the rows and three tally counters count the plants. Three patches (north, south and east) can be counted.
  //   The garden: a jar holds the parents' gene pool as red and white beads. Bees pollinate at random: pairs of beads
  //   fly into a seed tray and become the next generation's seedlings (each icon stands for 10 of the 1,000).
  //   The simulator: one Hardy-Weinberg condition is broken (a small population, beetles that eat white flowers, pollen
  //   from an all-red field, or self-pollination), and a graph draws p over 30 generations as they happen.
  //   The fields: three fields grown from one seed packet. Count one, then test it with chi-square.
  // Five parts:
  //   Part 1, Meadow: p = (2·RR + RW) ÷ 2N, the expected pink count 2pqN, and three patches of one meadow.
  //   Part 2, Garden: a population with no pink plants reaches p², 2pq and q² in one generation of random mating, and p
  //   stays put.
  //   Part 3, Break it: drift (and how population size matters), selection, gene flow and self-pollination.
  //   Part 4, Chi-square: expected counts from the packet's p, χ² = Σ(o − e)² ÷ e, df = 2, 5.99, and what broke Field B.
  //   Part 5, Explain it: a claim, evidence and reasoning builder (word banks) on Field B.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same meadow, garden and fields.
  // The animation only shows what the numbers say: every count is also in the readouts and the tables, and with
  // reduced motion a count, a generation or a simulation ends at once. Flower colors are never the only cue: every
  // count, bar and table names its genotype (RR, RW, WW).
  const root = document.querySelector('[data-zsa-activity="hardy-weinberg-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-hw:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-hw:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-hw-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/college-biology/unit-7-natural-selection/7-5-hardy-weinberg-equilibrium/";
  const ACTIVITY = "https://activities.zornscience.org/hardy-weinberg-lab/";
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const f3 = model.f3, f2 = model.f2;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-hw-runbar", "zsa-hw-track", "zsa-hw-bench", "zsa-hw-task", "zsa-hw-live", "zsa-hw-check"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  // Chi-square is written χ² and the genotype frequencies p², 2pq and q², all plain characters, so no text here needs
  // a subscript and every string goes in as it is.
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
    count: "M4 6h16M4 12h16M4 18h10",
    play: "M7 5l12 7-12 7Z",
    bee: "M12 8a4 5 0 1 0 0 10a4 5 0 1 0 0-10M8 11h8M8 14h8M12 8c-2-4-6-4-7-1M12 8c2-4 6-4 7-1",
    undo: "M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-3",
    slow: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-hw-icon", "aria-hidden": "true", focusable: "false"}, parent);
    svg("path", {d: ICONS[name], fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"}, node);
    return node;
  }
  // Keep the initiating button programmatically focusable across redraws.
  // While unavailable it has no click handler and is skipped by Tab.
  function runButton(label, iconName, attrs, parent, onClick) {
    if (attrs.disabled) {
      delete attrs.disabled;
      attrs["aria-disabled"] = "true";
      attrs.tabindex = "-1";
      onClick = null;
    }
    return button(label, iconName, attrs, parent, onClick);
  }
  function button(label, iconName, attrs, parent, onClick) {
    const node = el("button", Object.assign({type: "button", class: "zsa-btn"}, attrs || {}), parent);
    if (iconName) icon(iconName, node);
    el("span", {}, node, label);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = String(text); }); }
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch.
  const say = note => note ? t(note[0], note[1] || {}) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-hw-feedback zsa-hw-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-hw-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }
  const sum3 = c => c[0] + c[1] + c[2];

  // Flower colors: red RR, pink RW, white WW. The genotype is always written next to a color.
  const COLORS = ["#dc2626", "#ec4899", "#f8fafc"];
  const EDGES = ["#7f1d1d", "#831843", "#64748b"];
  const GENOS = ["RR", "RW", "WW"];
  const PHENOS = [w("red"), w("pink"), w("white")];
  const PATCH_NAMES = {north: w("North patch"), south: w("South patch"), east: w("East patch")};
  const FIELD_NAMES = {A: w("Field A"), B: w("Field B"), C: w("Field C")};
  const CONDITION_NAMES = {none: w("No condition broken"), drift: w("Small population"), selection: w("Beetles eat white flowers"),
    flow: w("Pollen from an all-red field"), selfing: w("Self-pollination")};

  // ---- State ----
  // patchName: the patch on the bench; counted: patches counted so far; tally: the count going on.
  // gardenRed: the red founders; gardenGen: the generation shown; gardenMax: the furthest generation reached for each
  // founder mix; pollen: the generation being made.
  // simSet: the condition and population size; sims: finished runs, by key; going: the run being drawn.
  // fieldName: the field on the bench; fieldsCounted: fields counted so far; fieldTally: the count going on.
  // checks: every multiple-choice answer; cer: part 5's word banks; slow: slow motion.
  let seed, run, part = 1, confirmNew = false, slow = false;
  let patchName = "north", counted, tally, gardenRed = model.PRESET.founders, gardenGen, gardenMax, pollen;
  const simSet = {condition: "drift", size: model.PRESET.size};
  let sims, going, fieldName = "A", fieldsCounted, fieldTally, checks, cer, note;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    counted = {}; tally = null; gardenGen = 0; gardenMax = {}; pollen = null; sims = {}; going = null; fieldsCounted = {}; fieldTally = null;
    checks = {p: blankAnswer(), pink: blankAnswer(), patches: blankAnswer(),
      p0: blankAnswer(), gpink: blankAnswer(), after: blankAnswer(),
      size: blankAnswer(), lost: blankAnswer(), sel: blankAnswer(), flow: blankAnswer(), self: blankAnswer(),
      exp: blankAnswer(), chiA: blankAnswer(), df: blankAnswer(), endA: blankAnswer(), chiB: blankAnswer(), endB: blankAnswer()};
    cer = {picks: {}, result: null};
    note = null; patchName = "north"; gardenRed = model.PRESET.founders; fieldName = "A";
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
  const PART_KEYS = {1: ["p", "pink", "patches"], 2: ["p0", "gpink", "after"], 3: ["size", "lost", "sel", "flow", "self"],
    4: ["exp", "chiA", "df", "endA", "chiB", "endB"]};
  const partDone = n => n === 5 ? !!(cer.result && cer.result.all) : PART_KEYS[n].every(k => ok(checks[k]));

  // ---- Run bar ----
  function busy() { return !!(tally || pollen || going || fieldTally); }
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-hw-barinfo"}, bar);
    el("p", {class: "zsa-hw-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-hw-barmeta"}, info, t("Every run has its own Meadow X, seed packet and fields."));
    const side = el("div", {class: "zsa-hw-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-hw-confirm", id: "zsa-hw-confirm"}, side, t("A new run gives a new Meadow X, seed packet and fields, and clears your counts and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-hw-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Slow motion"), "slow", {class: "zsa-btn zsa-hw-slow", "aria-pressed": slow ? "true" : "false", "data-zsa-key": "slow"}, side, () => {
        slow = !slow; drawBar(); focusKey("slow");
        announce(slow ? t("Slow motion is on: counts, generations and simulations play at one fifth of their speed.") : t("Slow motion is off."));
      });
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const work = Object.keys(counted).length || Object.keys(gardenMax).length || Object.keys(sims).length || Object.keys(fieldsCounted).length ||
          Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length;
        if (!work) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. Meadow X, the seed packet and the fields are new, and your counts and answers are cleared."));
    $("task-title").focus();
  }
  const pace = () => slow ? 0.2 : 1;

  // ---- Progress track: five parts, each a button ----
  const PARTS = {1: w("Meadow"), 2: w("Garden"), 3: w("Break it"), 4: w("Chi-square"), 5: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4, 5].forEach(n => {
      const li = el("li", {class: "zsa-hw-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-hw-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-hw-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-hw-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    note = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 5", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Animation ----
  // One loop moves whatever the scene on the page has: the survey bar, the beads or the graph. The scene keeps its
  // moving parts in `anim`; drawing a new scene replaces them. A scene with nothing left to move sleeps.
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
  const label = (pic, x, y, text, attrs) => svg("text", Object.assign({x, y, class: "zsa-hw-svgtiny", fill: "#1f2937", "aria-hidden": "true"}, attrs || {}), pic, text);
  // A caption wrapped to lines of at most `max` characters (the scene's words grow on a phone, so keep lines short).
  function caption(pic, x, y, text, attrs, max) {
    const words = String(text).split(" "), rows = [];
    words.forEach(word => {
      const last = rows.length - 1;
      if (last >= 0 && (rows[last] + " " + word).length <= (max || 24)) rows[last] += " " + word; else rows.push(word);
    });
    const node = label(pic, x, y, "", Object.assign({"text-anchor": "middle"}, attrs || {}));
    rows.forEach((row, i) => svg("tspan", {x, dy: i ? "1.2em" : "0"}, node, row));
    return node;
  }
  // The flower: five petals and a yellow center, seen from above, as a symbol drawn with <use>.
  function flowerDefs(defs, prefix) {
    GENOS.forEach((g, i) => {
      const sym = svg("symbol", {id: prefix + "-" + g, viewBox: "-10 -10 20 20"}, defs);
      for (let k = 0; k < 5; k++) {
        const a = k * 2 * Math.PI / 5 - Math.PI / 2;
        svg("circle", {cx: (5 * Math.cos(a)).toFixed(2), cy: (5 * Math.sin(a)).toFixed(2), r: 4.4, fill: COLORS[i], stroke: EDGES[i], "stroke-width": 0.7}, sym);
      }
      svg("circle", {cx: 0, cy: 0, r: 2.6, fill: "#facc15", stroke: "#a16207", "stroke-width": 0.6}, sym);
    });
  }
  const flower = (pic, prefix, g, x, y, size, attrs) => svg("use", Object.assign({href: "#" + prefix + "-" + GENOS[g], x: (x - size / 2).toFixed(1), y: (y - size / 2).toFixed(1), width: size, height: size}, attrs || {}), pic);
  // The plants in a count, shuffled into places by the run (the same count always looks the same).
  function layout(counts, tag) {
    const list = [];
    counts.forEach((n, g) => { for (let i = 0; i < n; i++) list.push(g); });
    const rand = model.random((seed ^ hashText(tag)) >>> 0);
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }
  function hashText(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  // A tally counter: a white card with a flower, the genotype and a big number.
  function tallyBox(pic, prefix, x, y, g, text) {
    svg("rect", {x, y, width: 210, height: 74, rx: 12, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 1.5}, pic);
    flower(pic, prefix, g, x + 34, y + 37, 40);
    svg("text", {x: x + 64, y: y + 28, class: "zsa-hw-svgsmall", fill: "#334155", "aria-hidden": "true"}, pic, text);
    return svg("text", {x: x + 196, y: y + 60, "text-anchor": "end", class: "zsa-hw-lcd", fill: "#0f172a", "aria-hidden": "true"}, pic, "0");
  }
  function grassGround(pic, defs, prefix, x, y, W, H) {
    gradient(defs, prefix + "-grass", [[0, "#4d7c0f"], [1, "#365314"]]);
    svg("rect", {x, y, width: W, height: H, rx: 6, fill: "url(#" + prefix + "-grass)"}, pic);
    for (let i = 0; i < 70; i++) {
      const gx = x + ((i * 97) % W), gy = y + ((i * 53) % H);
      svg("path", {d: `M${gx} ${gy}l3 -7M${gx + 4} ${gy}l-1 -8`, stroke: "#84cc16", "stroke-width": 1, opacity: 0.45}, pic);
    }
  }
  function sky(pic, defs, prefix, W, H) {
    gradient(defs, prefix + "-sky", [[0, "#bae6fd"], [1, "#f0f9ff"]]);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "url(#" + prefix + "-sky)"}, pic);
    svg("path", {d: `M0 120Q140 70 300 110T620 96T${W} 104V${H}H0Z`, fill: "#bbf7d0"}, pic);
    svg("path", {d: `M0 150Q200 110 420 140T${W} 132V${H}H0Z`, fill: "#86efac"}, pic);
  }

  // ---- Bench 1: Meadow X ----
  // Drawn 760 by 470. A quadrat of 20 rows of 20 plants on the left, a map of the meadow and three tally counters on
  // the right. Counting sweeps one row at a time (0.12 s a row) and adds each row to the tallies.
  const patchNow = () => model.patch(run, patchName);
  function meadowTitle() {
    const parts = [t("Meadow X: the {patch} inside a quadrat, 20 rows of 20 plants. Red flowers are RR, pink flowers are RW and white flowers are WW.", {patch: t(PATCH_NAMES[patchName]).toLowerCase()})];
    const c = counted[patchName];
    if (c) parts.push(t("Counted: {r} red (RR), {p} pink (RW) and {w} white (WW).", {r: c.counts[0], p: c.counts[1], w: c.counts[2]}));
    return parts.join(" ");
  }
  function drawMeadowScene(box) {
    const s = patchNow(), prefix = "zsa-hw-m";
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-hw-scene", role: "img", "aria-labelledby": "zsa-hw-scene-title"}, box);
    svg("title", {id: "zsa-hw-scene-title"}, pic, meadowTitle());
    const defs = svg("defs", {}, pic);
    flowerDefs(defs, prefix);
    sky(pic, defs, prefix, 760, 470);
    // The quadrat: grass, stakes and a rope, 20 by 20 plants
    const QX = 24, QY = 44, CW = 23, CH = 20.5;
    grassGround(pic, defs, prefix, QX - 10, QY - 10, 20 * CW + 20, 20 * CH + 20);
    const places = layout(s.counts, "patch:" + patchName);
    const icons = [];
    places.forEach((g, i) => {
      const r = Math.floor(i / 20), c = i % 20, jx = ((i * 37) % 7) - 3, jy = ((i * 53) % 5) - 2;
      icons.push(flower(pic, prefix, g, QX + c * CW + CW / 2 + jx, QY + r * CH + CH / 2 + jy, 19));
    });
    svg("rect", {x: QX - 6, y: QY - 6, width: 20 * CW + 12, height: 20 * CH + 12, fill: "none", stroke: "#fef3c7", "stroke-width": 3, "stroke-dasharray": "2 0"}, pic);
    [[QX - 6, QY - 6], [QX + 20 * CW + 6, QY - 6], [QX - 6, QY + 20 * CH + 6], [QX + 20 * CW + 6, QY + 20 * CH + 6]].forEach(([x, y]) =>
      svg("rect", {x: x - 4, y: y - 4, width: 8, height: 8, rx: 1.5, fill: "#92400e", stroke: "#451a03"}, pic));
    label(pic, QX, QY - 16, t(PATCH_NAMES[patchName]) + " · " + t("400 plants"), {fill: "#0f172a", class: "zsa-hw-svgsmall"});
    const sweep = svg("rect", {x: QX - 4, y: QY, width: 20 * CW + 8, height: CH, rx: 4, fill: "#fde047", opacity: 0, "aria-hidden": "true"}, pic);
    // The map of the meadow, with the three patches
    const MX = 520, MY = 16;
    svg("rect", {x: MX, y: MY, width: 220, height: 120, rx: 12, fill: "#ffffff", stroke: "#94a3b8", opacity: 0.95}, pic);
    svg("path", {d: `M${MX + 18} ${MY + 98}Q${MX + 30} ${MY + 30} ${MX + 110} ${MY + 34}T${MX + 204} ${MY + 70}Q${MX + 196} ${MY + 108} ${MX + 120} ${MY + 106}T${MX + 18} ${MY + 98}Z`, fill: "#86efac", stroke: "#15803d"}, pic);
    label(pic, MX + 12, MY + 20, t("Map of Meadow X"), {fill: "#334155"});
    const SPOTS = {north: [MX + 92, MY + 44], south: [MX + 82, MY + 90], east: [MX + 168, MY + 70]};
    Object.keys(SPOTS).forEach(n => {
      const [x, y] = SPOTS[n], on = n === patchName;
      svg("rect", {x: x - 11, y: y - 9, width: 22, height: 18, fill: on ? "#fde047" : "#ffffff", stroke: on ? "#a16207" : "#475569", "stroke-width": on ? 2.5 : 1.2}, pic);
      if (counted[n]) svg("path", {d: `M${x - 5} ${y}l3.5 3.5l6.5 -7`, stroke: "#15803d", "stroke-width": 2.2, fill: "none"}, pic);
    });
    // The tally counters
    const c = counted[patchName];
    const tallies = [0, 1, 2].map(g => tallyBox(pic, prefix, MX + 5, 156 + g * 86, g, GENOS[g] + " · " + t(PHENOS[g])));
    const showTally = vals => tallies.forEach((n, g) => { n.textContent = String(vals[g]); });
    if (c) showTally(c.counts);
    const doing = tally && tally.patch === patchName;
    if (doing) {
      icons.forEach((n, i) => { if (Math.floor(i / 20) >= tally.row) n.setAttribute("opacity", 0.55); });
    }
    anim = {node: pic, step(dt) {
      if (!doing || tally.done) return false;
      tally.el += dt * pace();
      const rows = Math.min(20, Math.floor(tally.el / 0.12));
      if (rows > tally.row) {
        for (let i = tally.row * 20; i < rows * 20; i++) icons[i].setAttribute("opacity", 1);
        tally.row = rows;
      }
      sweep.setAttribute("opacity", rows < 20 ? 0.35 : 0);
      sweep.setAttribute("y", QY + Math.min(19, rows) * CH);
      const part_ = [0, 0, 0];
      places.slice(0, rows * 20).forEach(g => { part_[g] += 1; });
      showTally(part_);
      if (rows >= 20) { finishCount(); return false; }
      return true;
    }};
    startLoop();
  }
  function startCount() {
    tally = {patch: patchName, el: 0, row: 0, done: false};
    note = [w("Counting. The survey bar adds each row of the quadrat to the tallies."), {}];
    if (reduced()) { finishCount(true); return; }
    drawBench(); drawTask();
    announce(t("Counting. The survey bar adds each row of the quadrat to the tallies."));
  }
  function finishCount(quiet) {
    if (!tally) return;
    const s = model.patch(run, tally.patch);
    counted[tally.patch] = s;
    tally = null;
    note = [w("Counted the {patch}: {r} red (RR), {p} pink (RW) and {w} white (WW)."), {patch: PATCH_NAMES[s.name], r: s.counts[0], p: s.counts[1], w: s.counts[2]}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "count" : null)); drawTask(key || (quiet ? "count" : null)); drawTrack(); drawBar();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(noteText());
  }
  // The patch names in notes are stored in English and translated (and lowercased) when shown.
  function noteText() {
    if (!note) return "";
    const v = Object.assign({}, note[1] || {});
    if (v.patch) v.patch = t(v.patch).toLowerCase();
    if (v.field) v.field = t(v.field);
    if (v.condition) v.condition = t(v.condition).toLowerCase();
    if (v.summary === true) v.summary = simTitle(); // rebuilt in the page language
    return t(note[0], v);
  }
  function setPatch(name, key) {
    if (busy()) return;
    patchName = name; note = null;
    drawBench(key); drawTask(key);
    announce(t("{patch} on the bench.", {patch: t(PATCH_NAMES[name])}));
  }
  function meadowControls(parent) {
    const box = el("div", {class: "zsa-hw-controls"}, parent);
    const g1 = el("div", {class: "zsa-hw-toggle", role: "group", "aria-labelledby": "zsa-hw-patchlabel"}, box);
    el("p", {class: "zsa-hw-legend", id: "zsa-hw-patchlabel"}, g1, t("Patch"));
    model.PATCHES.forEach(n => button(t(PATCH_NAMES[n]), null, {"aria-pressed": patchName === n ? "true" : "false", class: "zsa-btn zsa-hw-togglebtn",
      "data-zsa-key": "patch:" + n, disabled: busy() ? true : null}, g1, () => setPatch(n, "patch:" + n)));
    const row = el("div", {class: "zsa-hw-row"}, box);
    const done = !!counted[patchName];
    runButton(tally ? t("Counting") : done ? t("Counted") : t("Count this patch"), "count", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "count",
      disabled: tally || done ? true : null}, row, startCount);
  }
  function meadowReadouts(parent) {
    const box = el("div", {class: "zsa-hw-readouts"}, parent);
    const c = counted[patchName];
    el("p", {class: "zsa-hw-readout", id: "zsa-hw-read-count"}, box, c ? t("Counted: {r} red (RR), {p} pink (RW) and {w} white (WW).", {r: c.counts[0], p: c.counts[1], w: c.counts[2]})
      : t("Not counted yet. Count this patch to fill the tallies."));
  }
  function patchTable(parent) {
    const wrap = el("div", {class: "zsa-hw-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-patch-counts", "aria-label": t("Patch counts")}, parent);
    const table = el("table", {class: "zsa-hw-table"}, wrap);
    el("caption", {}, table, t("Patch counts"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Patch"), t("Red (RR)"), t("Pink (RW)"), t("White (WW)"), t("Total"), "p"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    const names = model.PATCHES.filter(n => counted[n]);
    if (!names.length) { el("td", {colspan: 6}, el("tr", {}, body), t("No patches counted yet.")); return; }
    names.forEach(n => {
      const s = counted[n], row = el("tr", {}, body);
      el("th", {scope: "row"}, row, t(PATCH_NAMES[n]));
      s.counts.concat([s.n]).forEach(v => el("td", {class: "zsa-hw-num"}, row, String(v)));
      el("td", {class: "zsa-hw-num"}, row, ok(checks.p) ? f3(s.p) : "?");
    });
    if (!ok(checks.p)) el("p", {class: "zsa-hw-small zsa-hw-tablenote"}, wrap, t("The p column fills in when step 1 of part 1 is right."));
  }

  // ---- Graphs ----
  // Grouped bars: observed and expected counts for each genotype. Expected bars are hatched, so the two are told
  // apart by pattern as well as by color.
  function barChart(parent, o) {
    const box = el("section", {class: "zsa-hw-graph", "aria-labelledby": "zsa-hw-graph-title"}, parent);
    el("h3", {id: "zsa-hw-graph-title"}, box, o.title);
    const W = 540, H = 300, L = 60, Bm = 58, R = 20, TOP = 16;
    const Y = y => H - Bm - y / o.ymax * (H - Bm - TOP);
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-hw-plot", role: "img", "aria-labelledby": "zsa-hw-plot-title"}, box);
    svg("title", {id: "zsa-hw-plot-title"}, pic, o.desc);
    const defs = svg("defs", {}, pic);
    const hatch = svg("pattern", {id: "zsa-hw-hatch", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)"}, defs);
    svg("rect", {width: 8, height: 8, fill: "#e2e8f0"}, hatch);
    svg("path", {d: "M0 0V8", stroke: "#475569", "stroke-width": 3}, hatch);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    for (let k = 0; k <= 4; k++) {
      const y = o.ymax * k / 4;
      svg("path", {d: `M${L} ${Y(y)}H${W - R}`, stroke: "#e2e8f0"}, pic);
      svg("text", {x: L - 8, y: Y(y) + 5, "text-anchor": "end", class: "zsa-hw-axis", "aria-hidden": "true"}, pic, String(Math.round(y)));
    }
    svg("path", {d: `M${L} ${TOP}V${H - Bm}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    const gw = (W - L - R) / 3;
    [0, 1, 2].forEach(g => {
      const x0 = L + g * gw + gw / 2;
      const obs = o.observed ? o.observed[g] : null, exp = o.expected ? o.expected[g] : null;
      if (obs !== null) {
        svg("rect", {x: x0 - 44, y: Y(obs), width: 40, height: H - Bm - Y(obs), fill: COLORS[g], stroke: EDGES[g], "stroke-width": 1.5}, pic);
        svg("text", {x: x0 - 24, y: Y(obs) - 6, "text-anchor": "middle", class: "zsa-hw-axis", "aria-hidden": "true"}, pic, String(obs));
      }
      if (exp !== null) {
        svg("rect", {x: x0 + 4, y: Y(exp), width: 40, height: H - Bm - Y(exp), fill: "url(#zsa-hw-hatch)", stroke: "#334155", "stroke-width": 1.5}, pic);
        svg("text", {x: x0 + 24, y: Y(exp) - 6, "text-anchor": "middle", class: "zsa-hw-axis", "aria-hidden": "true"}, pic, model.whole(exp));
      }
      svg("text", {x: x0, y: H - Bm + 22, "text-anchor": "middle", class: "zsa-hw-axislabel", "aria-hidden": "true"}, pic, GENOS[g]);
      svg("text", {x: x0, y: H - Bm + 42, "text-anchor": "middle", class: "zsa-hw-axis", "aria-hidden": "true"}, pic, t(PHENOS[g]));
    });
    svg("text", {x: 16, y: (TOP + H - Bm) / 2, "text-anchor": "middle", class: "zsa-hw-axislabel", transform: `rotate(-90 16 ${(TOP + H - Bm) / 2})`, "aria-hidden": "true"}, pic, t("Number of plants"));
    const legend = el("ul", {class: "zsa-hw-legendlist"}, box);
    const li1 = el("li", {}, legend);
    const k1 = svg("svg", {viewBox: "0 0 20 20", width: 20, height: 20, "aria-hidden": "true"}, li1);
    svg("rect", {x: 2, y: 2, width: 16, height: 16, fill: "#ec4899", stroke: "#831843"}, k1);
    el("span", {}, li1, t("Observed (solid)"));
    const li2 = el("li", {}, legend);
    const k2 = svg("svg", {viewBox: "0 0 20 20", width: 20, height: 20, "aria-hidden": "true"}, li2);
    const d2 = svg("defs", {}, k2);
    const h2 = svg("pattern", {id: "zsa-hw-hatchkey", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)"}, d2);
    svg("rect", {width: 6, height: 6, fill: "#e2e8f0"}, h2);
    svg("path", {d: "M0 0V6", stroke: "#475569", "stroke-width": 2.5}, h2);
    svg("rect", {x: 2, y: 2, width: 16, height: 16, fill: "url(#zsa-hw-hatchkey)", stroke: "#334155"}, k2);
    el("span", {}, li2, t("Expected (striped)"));
    el("p", {class: "zsa-hw-small", id: "zsa-hw-plot-note"}, box, o.desc);
  }
  function meadowGraph(parent) {
    const s = counted.north;
    const show = s && ok(checks.pink);
    const desc = !s ? t("No bars yet. Count the north patch to draw them.")
      : !show ? t("The north patch's counts. The expected bars appear when step 2 of part 1 is right.")
        : t("The north patch: observed {r}, {p} and {w}; expected {er}, {ep} and {ew} from p = {pv}. Observed and expected are close.",
          {r: s.counts[0], p: s.counts[1], w: s.counts[2], er: model.whole(s.expected[0]), ep: model.whole(s.expected[1]), ew: model.whole(s.expected[2]), pv: f3(s.p)});
    barChart(parent, {title: t("Graph: the north patch, observed and expected"), ymax: 280, observed: s ? s.counts : null, expected: show ? s.expected : null, desc});
  }

  // ---- Bench 2: the garden ----
  // Drawn 760 by 470. The jar of beads on the left (60 beads, red for R and white for W, in the gene pool's share),
  // the seed tray on the right (10 by 10 icons; each icon is 1 founder in generation 0 and 10 seedlings after that),
  // and a row of generation chips across the top. Making a generation sends 12 pairs of beads, one after another, from
  // the jar to the tray (0.25 s a pair), then fills the tray.
  const gardenNow = () => model.garden(run, gardenRed);
  // Rounds a count to 100 icons (largest remainder), so the tray shows the generation's shares.
  function icons100(counts) {
    const n = sum3(counts), raw = counts.map(c => c * 100 / n), out = raw.map(Math.floor);
    let left = 100 - sum3(out);
    raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i] += 1; left -= 1; } });
    return out;
  }
  function gardenTitle() {
    const g = gardenNow()[gardenGen];
    return t("The garden, generation {n}: {r} red (RR), {p} pink (RW) and {w} white (WW) plants. The jar holds the gene pool: p = {pv}.",
      {n: gardenGen, r: g.counts[0], p: g.counts[1], w: g.counts[2], pv: f3(g.p)});
  }
  function drawGardenScene(box) {
    const gens = gardenNow(), shown = gens[gardenGen], prefix = "zsa-hw-g";
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-hw-scene", role: "img", "aria-labelledby": "zsa-hw-scene-title"}, box);
    svg("title", {id: "zsa-hw-scene-title"}, pic, gardenTitle());
    const defs = svg("defs", {}, pic);
    flowerDefs(defs, prefix);
    gradient(defs, prefix + "-wall", [[0, "#ecfccb"], [1, "#d9f99d"]]);
    gradient(defs, prefix + "-glass", [[0, "#e0f2fe", 0.55], [1, "#bae6fd", 0.35]], 1, 0);
    gradient(defs, prefix + "-soil", [[0, "#78350f"], [1, "#451a03"]]);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#" + prefix + "-wall)"}, pic);
    svg("rect", {x: 0, y: 420, width: 760, height: 50, fill: "#a3e635"}, pic);
    // Generation chips: the word once, then a number on each chip, so the chips fit in any language on a phone.
    svg("text", {x: 290, y: 35, "text-anchor": "end", class: "zsa-hw-svgsmall", fill: "#14532d", "aria-hidden": "true"}, pic, t("Generation"));
    for (let g = 0; g <= model.GARDEN_GENS; g++) {
      const x = 300 + g * 74, on = g === gardenGen, reached = g <= (gardenMax[gardenRed] || 0);
      svg("rect", {x, y: 14, width: 62, height: 30, rx: 15, fill: on ? "#15803d" : reached ? "#ffffff" : "#f1f5f9", stroke: reached ? "#15803d" : "#cbd5e1", "stroke-width": 1.5}, pic);
      svg("text", {x: x + 31, y: 35, "text-anchor": "middle", class: "zsa-hw-svgsmall", fill: on ? "#ffffff" : reached ? "#14532d" : "#94a3b8", "aria-hidden": "true"}, pic, String(g));
    }
    // The jar: the gene pool of the generation shown
    const JX = 40, JY = 96, JW = 200, JH = 250;
    svg("rect", {x: JX + 30, y: JY - 18, width: JW - 60, height: 20, rx: 4, fill: "#64748b", stroke: "#334155"}, pic);
    svg("path", {d: `M${JX + 20} ${JY}H${JX + JW - 20}Q${JX + JW} ${JY + 10} ${JX + JW} ${JY + 40}V${JY + JH - 16}Q${JX + JW} ${JY + JH} ${JX + JW - 18} ${JY + JH}H${JX + 18}Q${JX} ${JY + JH} ${JX} ${JY + JH - 16}V${JY + 40}Q${JX} ${JY + 10} ${JX + 20} ${JY}Z`,
      fill: "url(#" + prefix + "-glass)", stroke: "#0369a1", "stroke-width": 2.5}, pic);
    const nR = Math.round(shown.p * 60), beads = [];
    const bl = layout([nR, 0, 60 - nR], "beads:" + gardenRed + ":" + gardenGen);
    bl.forEach((g, i) => {
      const r = Math.floor(i / 8), c = i % 8, x = JX + 28 + c * 20 + (r % 2 ? 9 : 0), y = JY + JH - 20 - r * 19;
      beads.push(svg("circle", {cx: x, cy: y, r: 8.5, fill: g === 0 ? "#dc2626" : "#ffffff", stroke: g === 0 ? "#7f1d1d" : "#64748b", "stroke-width": 1.4}, pic));
      svg("text", {x, y: y + 3.5, "text-anchor": "middle", class: "zsa-hw-bead", fill: g === 0 ? "#ffffff" : "#334155", "aria-hidden": "true"}, pic, g === 0 ? "R" : "W");
    });
    label(pic, JX + JW / 2, JY + JH + 26, t("Gene pool"), {"text-anchor": "middle", class: "zsa-hw-svgsmall", fill: "#14532d"});
    label(pic, JX + JW / 2, JY + JH + 48, "p = " + f3(shown.p) + "   q = " + f3(1 - Number(f3(shown.p))), {"text-anchor": "middle", class: "zsa-hw-svgsmall", fill: "#0f172a"});
    // The seed tray: 10 by 10 icons
    const TX = 300, TY = 60, cell = 34;
    svg("rect", {x: TX - 10, y: TY - 4, width: 10 * cell + 20, height: 10 * cell + 14, rx: 10, fill: "url(#" + prefix + "-soil)", stroke: "#292524", "stroke-width": 2}, pic);
    const ic = icons100(shown.counts), places = layout(ic, "tray:" + gardenRed + ":" + gardenGen), cells = [];
    places.forEach((g, i) => {
      const r = Math.floor(i / 10), c = i % 10;
      cells.push(flower(pic, prefix, g, TX + c * cell + cell / 2, TY + 4 + r * cell + cell / 2, 28));
    });
    svg("text", {x: TX + 5 * cell, y: TY + 10 * cell + 34, "text-anchor": "middle", class: "zsa-hw-svgtiny", fill: "#14532d", "aria-hidden": "true"}, pic,
      gardenGen === 0 ? t("Each flower is 1 of the 100 founders.") : t("Each flower stands for 10 of the 1000 seedlings."));
    // The counts beside the tray
    [0, 1, 2].forEach(g => {
      const y = 92 + g * 96;
      svg("rect", {x: 668, y: y - 26, width: 82, height: 74, rx: 10, fill: "#ffffff", stroke: "#cbd5e1"}, pic);
      flower(pic, prefix, g, 690, y - 4, 26);
      svg("text", {x: 708, y: y + 2, class: "zsa-hw-svgtiny", fill: "#334155", "aria-hidden": "true"}, pic, GENOS[g]);
      svg("text", {x: 740, y: y + 38, "text-anchor": "end", class: "zsa-hw-svgnum", fill: "#0f172a", "aria-hidden": "true"}, pic, String(shown.counts[g]));
    });
    // The bee and the flying beads
    const bee = svg("g", {opacity: 0, "aria-hidden": "true"}, pic);
    svg("ellipse", {cx: 0, cy: 0, rx: 13, ry: 9, fill: "#facc15", stroke: "#422006", "stroke-width": 1.5}, bee);
    svg("path", {d: "M-4 -8v16M3 -8v16", stroke: "#422006", "stroke-width": 3}, bee);
    svg("ellipse", {cx: -3, cy: -13, rx: 8, ry: 5, fill: "#e0f2fe", stroke: "#64748b", opacity: 0.9}, bee);
    svg("ellipse", {cx: 6, cy: -12, rx: 7, ry: 4.5, fill: "#e0f2fe", stroke: "#64748b", opacity: 0.9}, bee);
    const fly = [svg("circle", {r: 8, opacity: 0, stroke: "#334155", "stroke-width": 1.4}, pic), svg("circle", {r: 8, opacity: 0, stroke: "#334155", "stroke-width": 1.4}, pic)];
    const doing = pollen && pollen.red === gardenRed && pollen.from === gardenGen;
    if (doing) cells.forEach(n => n.setAttribute("opacity", 0.18));
    const pairs = 12, PAIR = 0.25;
    anim = {node: pic, step(dt) {
      if (!doing || pollen.done) return false;
      pollen.el += dt * pace();
      const k = Math.floor(pollen.el / PAIR), f = (pollen.el % PAIR) / PAIR;
      if (k >= pairs) { finishGen(); return false; }
      const rand = model.random(((seed ^ k * 2654435761) >>> 0));
      const a = Math.floor(rand() * 60), b = Math.floor(rand() * 60), target = k * 8 % 100;
      const tr = Math.floor(target / 10), tc = target % 10;
      const tx = TX + tc * cell + cell / 2, ty = TY + 4 + tr * cell + cell / 2;
      [a, b].forEach((bi, j) => {
        const sx = Number(beads[bi].getAttribute("cx")), sy = Number(beads[bi].getAttribute("cy"));
        const x = sx + (tx - sx) * f, y = sy + (ty - sy) * f - Math.sin(f * Math.PI) * 60 - j * 10;
        fly[j].setAttribute("cx", x.toFixed(1)); fly[j].setAttribute("cy", y.toFixed(1));
        fly[j].setAttribute("fill", beads[bi].getAttribute("fill")); fly[j].setAttribute("opacity", 1);
      });
      bee.setAttribute("opacity", 1);
      bee.setAttribute("transform", `translate(${(Number(fly[0].getAttribute("cx")) + 18).toFixed(1)} ${(Number(fly[0].getAttribute("cy")) - 16).toFixed(1)})`);
      for (let i = 0; i < Math.min(100, Math.round((k + f) / pairs * 100)); i++) cells[i].setAttribute("opacity", 1);
      return true;
    }};
    startLoop();
  }
  function startGen() {
    const max = gardenMax[gardenRed] || 0;
    if (gardenGen < max) { gardenGen += 1; drawBench(); drawTask(); announce(gardenTitle()); return; }
    if (gardenGen >= model.GARDEN_GENS) return;
    pollen = {red: gardenRed, from: gardenGen, el: 0, done: false};
    note = [w("Bees are carrying pollen at random. Each seedling gets two alleles drawn from the gene pool."), {}];
    if (reduced()) { finishGen(true); return; }
    drawBench(); drawTask();
    announce(t("Bees are carrying pollen at random. Each seedling gets two alleles drawn from the gene pool."));
  }
  function finishGen(quiet) {
    if (!pollen) return;
    gardenGen = pollen.from + 1;
    gardenMax[pollen.red] = Math.max(gardenMax[pollen.red] || 0, gardenGen);
    pollen = null;
    const g = gardenNow()[gardenGen];
    note = [w("Generation {n}: {r} red (RR), {p} pink (RW) and {w} white (WW) seedlings, p = {pv}."), {n: gardenGen, r: g.counts[0], p: g.counts[1], w: g.counts[2], pv: f3(g.p)}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "pollinate" : null)); drawTask(key || (quiet ? "pollinate" : null)); drawTrack(); drawBar();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(noteText());
  }
  function setFounders(red, key) {
    if (busy()) return;
    gardenRed = red; gardenGen = 0; note = null;
    drawBench(key); drawTask(key);
    announce(t("Founders: {r} red (RR) and {w} white (WW) plants.", {r: red, w: model.FOUNDER_N - red}));
  }
  function gardenControls(parent) {
    const box = el("div", {class: "zsa-hw-controls"}, parent);
    const g1 = el("div", {class: "zsa-hw-toggle", role: "group", "aria-labelledby": "zsa-hw-foundlabel"}, box);
    el("p", {class: "zsa-hw-legend", id: "zsa-hw-foundlabel"}, g1, t("Red founders out of 100 (the rest are white)"));
    model.FOUNDERS.forEach(r => button(String(r), null, {"aria-pressed": gardenRed === r ? "true" : "false", class: "zsa-btn zsa-hw-togglebtn",
      "data-zsa-key": "found:" + r, "aria-label": t("{r} red founders", {r}), disabled: busy() ? true : null}, g1, () => setFounders(r, "found:" + r)));
    const row = el("div", {class: "zsa-hw-row"}, box);
    const atEnd = gardenGen >= model.GARDEN_GENS;
    runButton(pollen ? t("Pollinating") : t("Make the next generation"), "bee", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "pollinate",
      disabled: pollen || atEnd ? true : null}, row, startGen);
    button(t("Back to the founders"), "undo", {"data-zsa-key": "founders", disabled: pollen || gardenGen === 0 ? true : null}, row, () => {
      gardenGen = 0; note = null; drawBench("founders"); drawTask("founders"); announce(gardenTitle());
    });
  }
  function gardenReadouts(parent) {
    const box = el("div", {class: "zsa-hw-readouts"}, parent);
    el("p", {class: "zsa-hw-readout", id: "zsa-hw-read-garden"}, box, gardenTitle());
  }
  function gardenTable(parent) {
    const gens = gardenNow(), max = gardenMax[gardenRed] || 0;
    const wrap = el("div", {class: "zsa-hw-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-garden-generations", "aria-label": t("Garden generations")}, parent);
    const table = el("table", {class: "zsa-hw-table"}, wrap);
    el("caption", {}, table, t("Garden generations ({r} red founders)", {r: gardenRed}));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Generation"), t("Red (RR)"), t("Pink (RW)"), t("White (WW)"), t("Pink share"), "p"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    for (let g = 0; g <= max; g++) {
      const s = gens[g], row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(g));
      s.counts.forEach(v => el("td", {class: "zsa-hw-num"}, row, String(v)));
      el("td", {class: "zsa-hw-num"}, row, f2(s.f[1]));
      el("td", {class: "zsa-hw-num"}, row, f3(s.p));
    }
  }
  // Stacked bars, one for each generation reached: the RR, RW and WW shares, with p marked on each bar.
  function gardenGraph(parent) {
    const gens = gardenNow(), max = gardenMax[gardenRed] || 0;
    const box = el("section", {class: "zsa-hw-graph", "aria-labelledby": "zsa-hw-graph-title"}, parent);
    el("h3", {id: "zsa-hw-graph-title"}, box, t("Graph: genotype shares by generation"));
    const W = 540, H = 300, L = 60, Bm = 48, R = 20, TOP = 16;
    const Y = y => H - Bm - y * (H - Bm - TOP);
    const desc = max === 0 ? t("Only the founders so far: {r}% red and {w}% white, no pink. Make generations to fill the graph.", {r: gardenRed, w: model.FOUNDER_N - gardenRed})
      : t("Generations 0 to {n}. After one generation of random pollination the shares are near p², 2pq and q² ({a}, {b} and {c}) and stay there, and p stays near {pv}.",
        {n: max, a: f2(Math.pow(gardenRed / 100, 2)), b: f2(2 * gardenRed / 100 * (1 - gardenRed / 100)), c: f2(Math.pow(1 - gardenRed / 100, 2)), pv: f3(gardenRed / 100)});
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-hw-plot", role: "img", "aria-labelledby": "zsa-hw-plot-title"}, box);
    svg("title", {id: "zsa-hw-plot-title"}, pic, desc);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    for (let k = 0; k <= 4; k++) {
      svg("path", {d: `M${L} ${Y(k / 4)}H${W - R}`, stroke: "#e2e8f0"}, pic);
      svg("text", {x: L - 8, y: Y(k / 4) + 5, "text-anchor": "end", class: "zsa-hw-axis", "aria-hidden": "true"}, pic, (k / 4).toFixed(2));
    }
    const bw = (W - L - R) / 6;
    for (let g = 0; g <= model.GARDEN_GENS; g++) {
      const x = L + g * bw + 12;
      svg("text", {x: x + (bw - 24) / 2, y: H - Bm + 22, "text-anchor": "middle", class: "zsa-hw-axis", "aria-hidden": "true"}, pic, String(g));
      if (g > max) continue;
      let base = 0;
      gens[g].f.forEach((f, i) => {
        svg("rect", {x, y: Y(base + f), width: bw - 24, height: Y(base) - Y(base + f), fill: COLORS[i], stroke: EDGES[i], "stroke-width": 1}, pic);
        if (f > 0.07) svg("text", {x: x + (bw - 24) / 2, y: (Y(base) + Y(base + f)) / 2 + 5, "text-anchor": "middle", class: "zsa-hw-axis", fill: i === 0 ? "#ffffff" : "#0f172a", "aria-hidden": "true"}, pic, GENOS[i]);
        base += f;
      });
      // p as a diamond on the bar
      const py = Y(gens[g].p), px = x + bw - 24; // on the bar's right edge, clear of the genotype label
      svg("path", {d: `M${px} ${py - 7}L${px + 7} ${py}L${px} ${py + 7}L${px - 7} ${py}Z`, fill: "#facc15", stroke: "#0f172a", "stroke-width": 1.5}, pic);
    }
    svg("path", {d: `M${L} ${TOP}V${H - Bm}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    svg("text", {x: (L + W - R) / 2, y: H - 8, "text-anchor": "middle", class: "zsa-hw-axislabel", "aria-hidden": "true"}, pic, t("Generation"));
    svg("text", {x: 16, y: (TOP + H - Bm) / 2, "text-anchor": "middle", class: "zsa-hw-axislabel", transform: `rotate(-90 16 ${(TOP + H - Bm) / 2})`, "aria-hidden": "true"}, pic, t("Share of plants"));
    const legend = el("ul", {class: "zsa-hw-legendlist"}, box);
    GENOS.forEach((g, i) => {
      const li = el("li", {}, legend);
      const k = svg("svg", {viewBox: "0 0 20 20", width: 20, height: 20, "aria-hidden": "true"}, li);
      svg("rect", {x: 2, y: 2, width: 16, height: 16, fill: COLORS[i], stroke: EDGES[i]}, k);
      el("span", {}, li, g + " (" + t(PHENOS[i]) + ")");
    });
    const li = el("li", {}, legend);
    const k = svg("svg", {viewBox: "0 0 20 20", width: 20, height: 20, "aria-hidden": "true"}, li);
    svg("path", {d: "M10 3L17 10L10 17L3 10Z", fill: "#facc15", stroke: "#0f172a", "stroke-width": 1.5}, k);
    el("span", {}, li, t("p, the R allele's frequency"));
    el("p", {class: "zsa-hw-small", id: "zsa-hw-plot-note"}, box, desc);
  }

  // ---- Bench 3: the simulator ----
  // Drawn 760 by 470. A picture of the broken condition on the left and a graph of p (and, for one large population,
  // the pink share) against generation on the right. A run draws one generation every 0.1 s.
  const simKey = (c, n) => c === "drift" ? "drift:" + n : c;
  const simNow = () => model.simulate(run, simSet.condition, simSet.size);
  const LINE_STYLES = [["#7c3aed", ""], ["#0891b2", "8 4"], ["#c2410c", "2 4"], ["#15803d", "10 3 2 3"], ["#be123c", "14 6"]];
  function simTitle() {
    const k = simKey(simSet.condition, simSet.size), s = sims[k];
    const base = simSet.condition === "drift" ? t("Small population: 5 populations of {n} plants each, starting at p = 0.500.", {n: simSet.size})
      : t("{condition}: one very large population, starting at p = 0.500.", {condition: t(CONDITION_NAMES[simSet.condition])});
    if (!s) return base;
    if (s.condition === "drift") return base + " " + t("After 30 generations p is {list}.", {list: s.lines.map(l => f3(l[model.SIM_GENS])).join(", ")});
    return base + " " + t("After 30 generations p is {pv} and the pink share is {h}.", {pv: f3(s.lines[0][model.SIM_GENS]), h: f3(s.pink[model.SIM_GENS])});
  }
  function conditionPicture(pic, prefix) {
    const g = svg("g", {"aria-hidden": "true"}, pic);
    svg("rect", {x: 16, y: 16, width: 268, height: 438, rx: 14, fill: "#f0fdf4", stroke: "#86efac", "stroke-width": 2}, g);
    const cond = simSet.condition;
    caption(g, 150, 44, t(CONDITION_NAMES[cond]), {class: "zsa-hw-svgsmall", fill: "#14532d"}, 22);
    if (cond === "drift") {
      // An island with the population on it
      svg("ellipse", {cx: 150, cy: 250, rx: 120, ry: 34, fill: "#38bdf8", opacity: 0.5}, g);
      svg("path", {d: "M50 250Q60 160 150 150Q240 160 250 250Z", fill: "#86efac", stroke: "#15803d", "stroke-width": 2}, g);
      const n = Math.min(simSet.size, 50), places = layout([Math.round(n / 4), Math.round(n / 2), n - Math.round(n / 4) - Math.round(n / 2)], "island:" + simSet.size);
      places.forEach((p, i) => { const a = i * 2.39996, r = 8 * Math.sqrt(i + 0.5); flower(g, prefix, p, 150 + r * Math.cos(a) * 1.5, 205 + r * Math.sin(a) * 0.55, simSet.size === 10 ? 22 : 14); });
      label(g, 150, 300, simSet.size > 50 ? t("{n} plants (50 drawn)", {n: simSet.size}) : t("{n} plants", {n: simSet.size}), {"text-anchor": "middle", class: "zsa-hw-svgsmall", fill: "#0f172a"});
      caption(g, 150, 340, t("Chance decides which plants leave seeds."), {fill: "#334155"});
    } else if (cond === "selection") {
      [[70, 120, 0], [150, 110, 1], [230, 125, 2], [90, 210, 2], [190, 200, 0], [120, 300, 1], [220, 290, 2]].forEach(([x, y, p]) => flower(g, prefix, p, x, y, 46));
      // Beetles on the white flowers
      [[230, 125], [90, 210], [220, 290]].forEach(([x, y]) => {
        svg("ellipse", {cx: x + 8, cy: y + 6, rx: 9, ry: 12, fill: "#166534", stroke: "#052e16", "stroke-width": 1.5}, g);
        svg("path", {d: `M${x + 8} ${y - 6}v24M${x - 1} ${y}l-6 -4M${x + 17} ${y}l6 -4M${x - 1} ${y + 10}l-6 3M${x + 17} ${y + 10}l6 3`, stroke: "#052e16", "stroke-width": 1.5}, g);
      });
      caption(g, 150, 360, t("White (WW) plants leave half as many seeds."), {fill: "#334155"});
    } else if (cond === "flow") {
      svg("rect", {x: 30, y: 80, width: 240, height: 110, rx: 10, fill: "#fecaca", stroke: "#b91c1c"}, g);
      label(g, 150, 100, t("Neighbor field: all red"), {"text-anchor": "middle", fill: "#7f1d1d"});
      for (let i = 0; i < 8; i++) flower(g, prefix, 0, 52 + i * 28, 150, 24);
      svg("rect", {x: 30, y: 250, width: 240, height: 120, rx: 10, fill: "#dcfce7", stroke: "#15803d"}, g);
      label(g, 150, 270, t("Our field"), {"text-anchor": "middle", fill: "#14532d"});
      [0, 1, 2, 1, 2, 1, 0, 2].forEach((p, i) => flower(g, prefix, p, 52 + i * 28, 320, 24));
      [70, 150, 230].forEach(x => svg("path", {d: `M${x} 196Q${x + 20} 222 ${x} 244`, stroke: "#ca8a04", "stroke-width": 3, fill: "none", "stroke-dasharray": "4 4", "marker-end": "url(#" + prefix + "-tip)"}, g));
      caption(g, 150, 396, t("Each generation 10% of the alleles come from the red field."), {fill: "#334155"});
    } else if (cond === "selfing") {
      [[80, 150, 1], [160, 140, 0], [230, 160, 1], [110, 250, 2], [200, 250, 1]].forEach(([x, y, p]) => {
        flower(g, prefix, p, x, y, 44);
        svg("path", {d: `M${x - 26} ${y + 14}Q${x - 30} ${y - 36} ${x} ${y - 38}Q${x + 30} ${y - 36} ${x + 26} ${y + 14}Z`, fill: "#e2e8f0", "fill-opacity": 0.55, stroke: "#475569", "stroke-dasharray": "2 2"}, g);
      });
      caption(g, 150, 316, t("Mesh bags keep the bees out.") + " " + t("Half of the seeds come from a flower pollinating itself."), {fill: "#334155"});
    } else {
      for (let i = 0; i < 24; i++) flower(g, prefix, [0, 1, 1, 2][i % 4], 46 + (i % 6) * 42, 110 + Math.floor(i / 6) * 56, 30);
      caption(g, 150, 340, t("A very large population, random mating, no selection, no gene flow, no mutation."), {fill: "#334155"});
    }
  }
  function drawSimScene(box) {
    const prefix = "zsa-hw-s", s = simNow(), k = simKey(simSet.condition, simSet.size), done = sims[k];
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-hw-scene", role: "img", "aria-labelledby": "zsa-hw-scene-title"}, box);
    svg("title", {id: "zsa-hw-scene-title"}, pic, simTitle());
    const defs = svg("defs", {}, pic);
    flowerDefs(defs, prefix);
    const tip = svg("marker", {id: prefix + "-tip", viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto"}, defs);
    svg("path", {d: "M0 0L10 5L0 10Z", fill: "#ca8a04"}, tip);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "#ffffff"}, pic);
    conditionPicture(pic, prefix);
    // The graph: p (0 to 1) against generation (0 to 30)
    const GX = 352, GY = 30, GW = 380, GH = 360, X = g => GX + g / model.SIM_GENS * GW, Y = p => GY + GH - p * GH;
    for (let k2 = 0; k2 <= 4; k2++) {
      svg("path", {d: `M${GX} ${Y(k2 / 4)}H${GX + GW}`, stroke: "#e2e8f0"}, pic);
      svg("text", {x: GX - 8, y: Y(k2 / 4) + 5, "text-anchor": "end", class: "zsa-hw-axis", "aria-hidden": "true"}, pic, (k2 / 4).toFixed(2));
    }
    for (let g = 0; g <= 30; g += 5) {
      svg("path", {d: `M${X(g)} ${GY}V${GY + GH}`, stroke: "#f1f5f9"}, pic);
      svg("text", {x: X(g), y: GY + GH + 20, "text-anchor": "middle", class: "zsa-hw-axis", "aria-hidden": "true"}, pic, String(g));
    }
    svg("path", {d: `M${GX} ${GY}V${GY + GH}H${GX + GW}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    svg("text", {x: GX + GW / 2, y: GY + GH + 44, "text-anchor": "middle", class: "zsa-hw-axislabel", "aria-hidden": "true"}, pic, t("Generation"));
    svg("text", {x: GX - 46, y: GY + GH / 2, "text-anchor": "middle", class: "zsa-hw-axislabel", transform: `rotate(-90 ${GX - 46} ${GY + GH / 2})`, "aria-hidden": "true"},
      pic, simSet.condition === "drift" ? "p" : t("p and the pink share"));
    const paths = s.lines.map((l, i) => svg("path", {d: "", fill: "none", stroke: simSet.condition === "drift" ? LINE_STYLES[i][0] : "#7c3aed",
      "stroke-width": 3, "stroke-dasharray": simSet.condition === "drift" ? LINE_STYLES[i][1] : "", "stroke-linejoin": "round"}, pic));
    const pinkPath = s.pink ? svg("path", {d: "", fill: "none", stroke: "#ec4899", "stroke-width": 3, "stroke-dasharray": "8 5"}, pic) : null;
    const draw = upto => {
      const n = Math.max(0, Math.min(model.SIM_GENS, upto));
      s.lines.forEach((l, i) => paths[i].setAttribute("d", l.slice(0, n + 1).map((p, g) => (g ? "L" : "M") + X(g).toFixed(1) + " " + Y(p).toFixed(1)).join("")));
      if (pinkPath) pinkPath.setAttribute("d", s.pink.slice(0, n + 1).map((p, g) => (g ? "L" : "M") + X(g).toFixed(1) + " " + Y(p).toFixed(1)).join(""));
    };
    const doing = going && going.key === k;
    draw(done ? model.SIM_GENS : doing ? Math.floor(going.el / 0.1) : 0);
    // Key under the graph
    const ky = GY + GH + 64;
    if (simSet.condition === "drift") {
      LINE_STYLES.forEach(([c, d], i) => {
        svg("path", {d: `M${GX + i * 76} ${ky}h26`, stroke: c, "stroke-width": 3, "stroke-dasharray": d}, pic);
        label(pic, GX + i * 76 + 30, ky + 4, t("Pop. {n}", {n: i + 1}), {fill: "#334155"});
      });
    } else {
      // Started left of the graph so the longer Spanish key still fits when the words grow on a phone.
      svg("path", {d: `M${GX - 52} ${ky}h30`, stroke: "#7c3aed", "stroke-width": 3}, pic);
      label(pic, GX - 16, ky + 4, t("p (R allele)"), {fill: "#334155"});
      svg("path", {d: `M${GX + 118} ${ky}h30`, stroke: "#ec4899", "stroke-width": 3, "stroke-dasharray": "8 5"}, pic);
      label(pic, GX + 154, ky + 4, t("Pink (RW) share"), {fill: "#334155"});
    }
    anim = {node: pic, step(dt) {
      if (!doing || going.done) return false;
      going.el += dt * pace();
      const g = Math.floor(going.el / 0.1);
      draw(g);
      if (g >= model.SIM_GENS) { finishSim(); return false; }
      return true;
    }};
    startLoop();
  }
  function startSim() {
    going = {key: simKey(simSet.condition, simSet.size), el: 0, done: false};
    note = [w("Running 30 generations. Watch the graph."), {}];
    if (reduced()) { finishSim(true); return; }
    drawBench(); drawTask();
    announce(t("Running 30 generations. Watch the graph."));
  }
  function finishSim(quiet) {
    if (!going) return;
    sims[going.key] = simNow();
    going = null;
    note = [w("Done: {summary}"), {summary: true}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "simulate" : null)); drawTask(key || (quiet ? "simulate" : null)); drawTrack(); drawBar();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(simTitle());
  }
  function setSim(condition, size, key) {
    if (busy()) return;
    if (condition) simSet.condition = condition;
    if (size) simSet.size = size;
    note = null;
    drawBench(key); drawTask(key);
    announce(simTitle());
  }
  function simControls(parent) {
    const box = el("div", {class: "zsa-hw-controls"}, parent);
    const g1 = el("div", {class: "zsa-hw-toggle", role: "group", "aria-labelledby": "zsa-hw-condlabel"}, box);
    el("p", {class: "zsa-hw-legend", id: "zsa-hw-condlabel"}, g1, t("Condition to break"));
    model.CONDITIONS.forEach(c => button(t(CONDITION_NAMES[c]), null, {"aria-pressed": simSet.condition === c ? "true" : "false", class: "zsa-btn zsa-hw-togglebtn",
      "data-zsa-key": "cond:" + c, disabled: busy() ? true : null}, g1, () => setSim(c, null, "cond:" + c)));
    if (simSet.condition === "drift") {
      const g2 = el("div", {class: "zsa-hw-toggle", role: "group", "aria-labelledby": "zsa-hw-sizelabel"}, box);
      el("p", {class: "zsa-hw-legend", id: "zsa-hw-sizelabel"}, g2, t("Plants in each population"));
      model.SIZES.forEach(n => button(String(n), null, {"aria-pressed": simSet.size === n ? "true" : "false", class: "zsa-btn zsa-hw-togglebtn",
        "data-zsa-key": "size:" + n, "aria-label": t("{n} plants", {n}), disabled: busy() ? true : null}, g2, () => setSim(null, n, "size:" + n)));
    }
    const row = el("div", {class: "zsa-hw-row"}, box);
    const done = !!sims[simKey(simSet.condition, simSet.size)];
    runButton(going ? t("Running") : done ? t("Run again") : t("Run 30 generations"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "simulate",
      disabled: going ? true : null}, row, startSim);
  }
  function simReadouts(parent) {
    const box = el("div", {class: "zsa-hw-readouts"}, parent);
    el("p", {class: "zsa-hw-readout", id: "zsa-hw-read-sim"}, box, simTitle());
  }
  function simTable(parent) {
    const wrap = el("div", {class: "zsa-hw-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-simulation-results", "aria-label": t("Simulation results")}, parent);
    const table = el("table", {class: "zsa-hw-table"}, wrap);
    el("caption", {}, table, t("Simulation results after 30 generations (start: p = 0.500, pink share 0.500)"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Condition"), t("Plants"), t("p at generation 30"), t("Pink share at generation 30")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    const keys = ["none"].concat(model.SIZES.map(n => "drift:" + n), ["selection", "flow", "selfing"]).filter(k => sims[k]);
    if (!keys.length) { el("td", {colspan: 4}, el("tr", {}, body), t("No runs yet.")); return; }
    keys.forEach(k => {
      const s = sims[k], row = el("tr", {}, body);
      el("th", {scope: "row"}, row, t(CONDITION_NAMES[s.condition]));
      el("td", {class: "zsa-hw-num"}, row, s.size ? String(s.size) : t("very many"));
      el("td", {class: "zsa-hw-num"}, row, s.lines.map(l => f3(l[model.SIM_GENS])).join(", "));
      el("td", {class: "zsa-hw-num"}, row, s.pink ? f3(s.pink[model.SIM_GENS]) : "·");
    });
  }

  // ---- Bench 4: the fields ----
  // Drawn 760 by 470. The field on the left (10 rows of 20 plants), with its sign, and the seed packet and the tallies
  // on the right. Counting sweeps one row at a time (0.2 s a row).
  const fieldNow = () => model.field(run, fieldName);
  const FIELD_SIGNS = {A: w("Open to bees"), B: w("Flowers under mesh bags"), C: w("Grown by a neighbor")};
  function fieldTitle() {
    const parts = [t("{field}, grown from the seed packet (p = {pk}): {sign}. 200 seedlings in 10 rows of 20.", {field: t(FIELD_NAMES[fieldName]), pk: f2(run.packet), sign: t(FIELD_SIGNS[fieldName]).toLowerCase()})];
    const c = fieldsCounted[fieldName];
    if (c) parts.push(t("Counted: {r} red (RR), {p} pink (RW) and {w} white (WW).", {r: c.counts[0], p: c.counts[1], w: c.counts[2]}));
    return parts.join(" ");
  }
  function drawFieldScene(box) {
    const s = fieldNow(), prefix = "zsa-hw-f";
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-hw-scene", role: "img", "aria-labelledby": "zsa-hw-scene-title"}, box);
    svg("title", {id: "zsa-hw-scene-title"}, pic, fieldTitle());
    const defs = svg("defs", {}, pic);
    flowerDefs(defs, prefix);
    sky(pic, defs, prefix, 760, 470);
    const QX = 24, QY = 150, CW = 23, CH = 27;
    grassGround(pic, defs, prefix, QX - 10, QY - 10, 20 * CW + 20, 10 * CH + 20);
    const places = layout(s.counts, "field:" + fieldName), icons = [];
    places.forEach((g, i) => {
      const r = Math.floor(i / 20), c = i % 20;
      icons.push(flower(pic, prefix, g, QX + c * CW + CW / 2, QY + r * CH + CH / 2, 19));
      if (fieldName === "B") svg("path", {d: `M${QX + c * CW + 2} ${QY + r * CH + CH - 4}Q${QX + c * CW + CW / 2} ${QY + r * CH - 6} ${QX + c * CW + CW - 2} ${QY + r * CH + CH - 4}`, stroke: "#e2e8f0", "stroke-width": 1, fill: "none", opacity: 0.8}, pic);
    });
    // The sign
    svg("rect", {x: QX + 4, y: 52, width: 410, height: 62, rx: 8, fill: "#fef3c7", stroke: "#92400e", "stroke-width": 2}, pic);
    svg("path", {d: `M${QX + 154} 114V140`, stroke: "#92400e", "stroke-width": 5}, pic);
    svg("text", {x: QX + 20, y: 78, class: "zsa-hw-svgsmall", fill: "#451a03", "aria-hidden": "true"}, pic, t(FIELD_NAMES[fieldName]));
    svg("text", {x: QX + 20, y: 102, class: "zsa-hw-svgtiny", fill: "#78350f", "aria-hidden": "true"}, pic, t(FIELD_SIGNS[fieldName]));
    if (fieldName === "A") [[380, 70], [430, 100]].forEach(([x, y]) => {
      const b = svg("g", {transform: `translate(${x} ${y})`, "aria-hidden": "true"}, pic);
      svg("ellipse", {cx: 0, cy: 0, rx: 11, ry: 7.5, fill: "#facc15", stroke: "#422006", "stroke-width": 1.3}, b);
      svg("path", {d: "M-3 -7v14M3 -7v14", stroke: "#422006", "stroke-width": 2.5}, b);
      svg("ellipse", {cx: -2, cy: -11, rx: 7, ry: 4, fill: "#e0f2fe", stroke: "#64748b"}, b);
    });
    const sweep = svg("rect", {x: QX - 4, y: QY, width: 20 * CW + 8, height: CH, rx: 4, fill: "#fde047", opacity: 0, "aria-hidden": "true"}, pic);
    // The seed packet
    const PX = 520;
    svg("rect", {x: PX + 10, y: 18, width: 200, height: 118, rx: 8, fill: "#fff7ed", stroke: "#c2410c", "stroke-width": 2}, pic);
    svg("path", {d: `M${PX + 10} 40H${PX + 210}`, stroke: "#c2410c", "stroke-dasharray": "5 4"}, pic);
    flower(pic, prefix, 0, PX + 44, 82, 34); flower(pic, prefix, 1, PX + 78, 96, 30); flower(pic, prefix, 2, PX + 52, 112, 26);
    svg("text", {x: PX + 110, y: 34, "text-anchor": "middle", class: "zsa-hw-svgtiny", fill: "#7c2d12", "aria-hidden": "true"}, pic, t("Seed packet"));
    svg("text", {x: PX + 200, y: 82, "text-anchor": "end", class: "zsa-hw-svgsmall", fill: "#7c2d12", "aria-hidden": "true"}, pic, "p = " + f2(run.packet));
    svg("text", {x: PX + 200, y: 108, "text-anchor": "end", class: "zsa-hw-svgsmall", fill: "#7c2d12", "aria-hidden": "true"}, pic, "q = " + f2(1 - run.packet));
    const c = fieldsCounted[fieldName];
    const tallies = [0, 1, 2].map(g => tallyBox(pic, prefix, PX + 10, 156 + g * 86, g, GENOS[g] + " · " + t(PHENOS[g])));
    const showTally = vals => tallies.forEach((n, g) => { n.textContent = String(vals[g]); });
    if (c) showTally(c.counts);
    const doing = fieldTally && fieldTally.field === fieldName;
    if (doing) icons.forEach((n, i) => { if (Math.floor(i / 20) >= fieldTally.row) n.setAttribute("opacity", 0.55); });
    anim = {node: pic, step(dt) {
      if (!doing || fieldTally.done) return false;
      fieldTally.el += dt * pace();
      const rows = Math.min(10, Math.floor(fieldTally.el / 0.2));
      if (rows > fieldTally.row) { for (let i = fieldTally.row * 20; i < rows * 20; i++) icons[i].setAttribute("opacity", 1); fieldTally.row = rows; }
      sweep.setAttribute("opacity", rows < 10 ? 0.35 : 0);
      sweep.setAttribute("y", QY + Math.min(9, rows) * CH);
      const part_ = [0, 0, 0];
      places.slice(0, rows * 20).forEach(g => { part_[g] += 1; });
      showTally(part_);
      if (rows >= 10) { finishField(); return false; }
      return true;
    }};
    startLoop();
  }
  function startField() {
    fieldTally = {field: fieldName, el: 0, row: 0, done: false};
    note = [w("Counting. The survey bar adds each row of the field to the tallies."), {}];
    if (reduced()) { finishField(true); return; }
    drawBench(); drawTask();
    announce(t("Counting. The survey bar adds each row of the field to the tallies."));
  }
  function finishField(quiet) {
    if (!fieldTally) return;
    const s = model.field(run, fieldTally.field);
    fieldsCounted[fieldTally.field] = s;
    fieldTally = null;
    note = [w("Counted {field}: {r} red (RR), {p} pink (RW) and {w} white (WW)."), {field: FIELD_NAMES[s.name], r: s.counts[0], p: s.counts[1], w: s.counts[2]}];
    const active = document.activeElement, key = active && root.contains(active) ? active.getAttribute("data-zsa-key") : null;
    drawBench(key || (quiet ? "countfield" : null)); drawTask(key || (quiet ? "countfield" : null)); drawTrack(); drawBar();
    if (key && document.activeElement === document.body) focusKey(key);
    announce(noteText());
  }
  function setField(name, key) {
    if (busy()) return;
    fieldName = name; note = null;
    drawBench(key); drawTask(key);
    announce(t("{field} on the bench.", {field: t(FIELD_NAMES[name])}));
  }
  function fieldControls(parent) {
    const box = el("div", {class: "zsa-hw-controls"}, parent);
    const g1 = el("div", {class: "zsa-hw-toggle", role: "group", "aria-labelledby": "zsa-hw-fieldlabel"}, box);
    el("p", {class: "zsa-hw-legend", id: "zsa-hw-fieldlabel"}, g1, t("Field"));
    model.FIELDS.forEach(n => button(t(FIELD_NAMES[n]), null, {"aria-pressed": fieldName === n ? "true" : "false", class: "zsa-btn zsa-hw-togglebtn",
      "data-zsa-key": "field:" + n, disabled: busy() ? true : null}, g1, () => setField(n, "field:" + n)));
    const row = el("div", {class: "zsa-hw-row"}, box);
    const done = !!fieldsCounted[fieldName];
    runButton(fieldTally ? t("Counting") : done ? t("Counted") : t("Count this field"), "count", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "countfield",
      disabled: fieldTally || done ? true : null}, row, startField);
  }
  function fieldReadouts(parent) {
    const box = el("div", {class: "zsa-hw-readouts"}, parent);
    const c = fieldsCounted[fieldName];
    el("p", {class: "zsa-hw-readout", id: "zsa-hw-read-field"}, box, c ? t("Counted: {r} red (RR), {p} pink (RW) and {w} white (WW).", {r: c.counts[0], p: c.counts[1], w: c.counts[2]})
      : t("Not counted yet. Count this field to fill the tallies."));
  }
  // The chi-square table for the field on the bench: observed, expected (when step 1 is right) and (o − e)² ÷ e (when
  // that field's χ² step is right).
  function chiTable(parent) {
    const s = fieldsCounted[fieldName];
    const wrap = el("div", {class: "zsa-hw-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-chi-square-table", "aria-label": t("Chi-square table")}, parent);
    const table = el("table", {class: "zsa-hw-table"}, wrap);
    el("caption", {}, table, t("Chi-square table: {field}", {field: t(FIELD_NAMES[fieldName])}));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Genotype"), t("Observed, o"), t("Expected, e"), "(o − e)² ÷ e"].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!s) { el("td", {colspan: 4}, el("tr", {}, body), t("Count this field to fill the table.")); return; }
    const showE = ok(checks.exp), showT = (fieldName === "A" && ok(checks.chiA)) || (fieldName === "B" && ok(checks.chiB));
    // Field C has no χ² step on the page (the Lab check asks for it), so its last column is a dot, not a "?" that never fills in.
    const noStep = fieldName === "C", last = noStep ? "·" : "?";
    [0, 1, 2].forEach(g => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, GENOS[g] + " (" + t(PHENOS[g]) + ")");
      el("td", {class: "zsa-hw-num"}, row, String(s.counts[g]));
      el("td", {class: "zsa-hw-num"}, row, showE ? model.whole(s.expected[g]) : "?");
      el("td", {class: "zsa-hw-num"}, row, showT ? f2(Math.pow(s.counts[g] - s.expected[g], 2) / s.expected[g]) : last);
    });
    const tot = el("tr", {}, body);
    el("th", {scope: "row"}, tot, t("Total"));
    el("td", {class: "zsa-hw-num"}, tot, String(s.n));
    el("td", {class: "zsa-hw-num"}, tot, showE ? String(s.n) : "?");
    el("td", {class: "zsa-hw-num"}, tot, showT ? "χ² = " + f2(s.chi2) : last);
    if (noStep) el("p", {class: "zsa-hw-small zsa-hw-tablenote"}, wrap, t("Field C has no χ² step on this page, so its last column stays empty. Work out its χ² yourself from o and e."));
    else if (!showT) el("p", {class: "zsa-hw-small zsa-hw-tablenote"}, wrap, t("The expected column fills in when step 1 of part 4 is right, and the last column when that field's χ² step is right."));
  }
  function criticalTable(parent) {
    const wrap = el("div", {class: "zsa-hw-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table-chi-square-critical-values", "aria-label": t("Chi-square critical values")}, parent);
    const table = el("table", {class: "zsa-hw-table zsa-hw-crit"}, wrap);
    el("caption", {}, table, t("Chi-square critical values (p = 0.05)"));
    const hr = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, hr, t("Degrees of freedom"));
    [1, 2, 3, 4].forEach(d => el("th", {scope: "col"}, hr, String(d)));
    const row = el("tr", {}, el("tbody", {}, table));
    el("th", {scope: "row"}, row, t("Critical value"));
    [0, 1, 2, 3].forEach(i => el("td", {class: "zsa-hw-num"}, row, model.CRITICAL[i].toFixed(2)));
  }
  function fieldGraph(parent) {
    const s = fieldsCounted[fieldName];
    const showE = !!s && ok(checks.exp);
    const desc = !s ? t("No bars yet. Count this field to draw them.")
      : !showE ? t("{field}'s counts. The expected bars appear when step 1 of part 4 is right.", {field: t(FIELD_NAMES[fieldName])})
        : t("{field}: observed {r}, {p} and {w}; expected {er}, {ep} and {ew} from the packet's p = {pk}.",
          {field: t(FIELD_NAMES[fieldName]), r: s.counts[0], p: s.counts[1], w: s.counts[2], er: model.whole(s.expected[0]), ep: model.whole(s.expected[1]), ew: model.whole(s.expected[2]), pk: f2(run.packet)});
    barChart(parent, {title: t("Graph: {field}, observed and expected", {field: t(FIELD_NAMES[fieldName])}), ymax: 160, observed: s ? s.counts : null, expected: showE ? s.expected : null, desc});
  }

  // ---- The bench ----
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    anim = null;
    el("h2", {class: "zsa-hw-benchtitle"}, bench, part === 5 ? t("Your results") : part === 4 ? t("Field bench") : part === 3 ? t("Simulator") : part === 2 ? t("Garden bench") : t("Meadow bench"));
    const box = part < 5 ? el("div", {class: "zsa-hw-scenebox"}, bench) : null;
    if (part === 1) {
      drawMeadowScene(el("div", {id: "zsa-hw-scenebox"}, box));
      meadowReadouts(el("div", {id: "zsa-hw-reads"}, box));
      meadowControls(box);
      patchTable(bench);
      meadowGraph(bench);
    } else if (part === 2) {
      drawGardenScene(el("div", {id: "zsa-hw-scenebox"}, box));
      gardenReadouts(el("div", {id: "zsa-hw-reads"}, box));
      gardenControls(box);
      gardenTable(bench);
      gardenGraph(bench);
    } else if (part === 3) {
      drawSimScene(el("div", {id: "zsa-hw-scenebox"}, box));
      simReadouts(el("div", {id: "zsa-hw-reads"}, box));
      simControls(box);
      simTable(bench);
    } else if (part === 4) {
      drawFieldScene(el("div", {id: "zsa-hw-scenebox"}, box));
      fieldReadouts(el("div", {id: "zsa-hw-reads"}, box));
      fieldControls(box);
      chiTable(bench);
      criticalTable(bench);
      fieldGraph(bench);
    } else {
      patchTable(bench);
      simTable(bench);
      const save = fieldName;
      fieldName = "B"; chiTable(bench); fieldName = save;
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
    el("p", {class: "zsa-hw-eyebrow"}, task, t("Part {n} of 5", {n: part}));
    el("h2", {id: "zsa-hw-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepMeadow(task);
    else if (part === 2) stepGarden(task);
    else if (part === 3) stepSim(task);
    else if (part === 4) stepChi(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-hw-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-hw-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-hw-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, text]) => {
      const lab = el("label", {class: "zsa-hw-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-hw-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, text);
    });
    const row = el("div", {class: "zsa-hw-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-hw-fb-" + o.id);
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  const valued = (parent, id, legend, src, keys, notes, values, salt, after) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, src[k]]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values]})});
  const simple = (parent, id, legend, keys, labels, notes, salt, after, values) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, t(labels[k], values || {})]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values || {}]})});
  function known(parent, items) { const ul = el("ul", {class: "zsa-hw-known"}, parent); items.forEach(x => el("li", {}, ul, x)); }
  function stepNote(task) { if (note) el("p", {class: "zsa-hw-note", id: "zsa-hw-note"}, task, noteText()); }

  // ---- Part 1: Meadow X ----
  const P_NOTES = {
    right: w("Right. Each RR plant has two R alleles and each RW plant has one: p = (2 × {r} + {p}) ÷ (2 × 400) = {value}."),
    dom: w("That is the share of red plants, p². Count alleles: each RR plant has two R alleles and each RW plant has one."),
    double: w("There are 2 × 400 = 800 alleles in 400 plants. Divide by 800, not 400."),
    plants: w("That counts plants with at least one R. Count alleles: RR plants have two R alleles, RW plants have one.")
  };
  const PINK_NOTES = {
    right: w("Right. Expected pink plants = 2pq × N = 2({pv})({qv}) × 400 = {value}. The patch has {obs}: close."),
    pq: w("Heterozygotes can get R from either parent, so their frequency is 2pq, not pq."),
    freq: w("That is the expected frequency, 2pq. Multiply by the 400 plants to get a number of plants."),
    dom: w("That is p² + 2pq, every plant with an R allele. Pink plants are only the RW ones: 2pq.")
  };
  const PATCH_NOTES = {
    same: w("Right. The three patches come from one gene pool, so p is nearly the same. Each sample of 400 differs a little by chance."),
    exact: w("Look at the p column: the patches are close but not exactly the same. Random samples differ a little."),
    far: w("Look at the p column: the patches are close to each other, not far apart."),
    evolving: w("Small differences between samples are chance, not evolution. All three patches are close.")
  };
  function stepMeadow(task) {
    el("p", {}, task, t("Meadow X has one flower-color gene with two alleles. R makes red and W makes white, and neither is dominant, so every plant's color shows its genotype: red RR, pink RW, white WW."));
    el("p", {class: "zsa-hw-small"}, task, t("p is the frequency of R and q is the frequency of W, so p + q = 1. Count the north patch for steps 1 and 2."));
    const row = el("div", {class: "zsa-hw-row"}, task);
    button(t("Show the north patch"), null, {"data-zsa-key": "preset:m", class: "zsa-btn zsa-hw-preset"}, row, () => setPatch("north", "preset:m"));
    stepNote(task);
    const s = counted.north;
    if (!s) { el("p", {class: "zsa-hw-note"}, task, t("Count the north patch to open steps 1 and 2.")); return; }
    const st = model.patchSteps(s);
    known(task, ["RR = " + s.counts[0], "RW = " + s.counts[1], "WW = " + s.counts[2], "N = 400"]);
    valued(task, "p", t("Step 1. What is p, the frequency of the R allele in the north patch?"), st.p, ["right", "dom", "double", "plants"], P_NOTES,
      {r: s.counts[0], p: s.counts[1], value: st.p.right}, 11, "check-pink");
    if (!ok(checks.p)) { el("p", {class: "zsa-hw-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "pink", t("Step 2. q = 1 − p = {q}. If the meadow is in Hardy-Weinberg equilibrium, how many of the 400 plants should be pink (RW)?", {q: st.q.right}),
      st.pink, ["right", "pq", "freq", "dom"], PINK_NOTES, {pv: st.p.right, qv: st.q.right, value: st.pink.right, obs: s.counts[1]}, 12, "check-patches");
    if (!ok(checks.pink)) return;
    const box = el("section", {class: "zsa-hw-xcard", "aria-labelledby": "zsa-hw-patch-title"}, task);
    el("h3", {id: "zsa-hw-patch-title"}, box, t("Compare three patches"));
    el("p", {}, box, t("Count the south and east patches too. All three are samples of the same meadow."));
    const n = model.PATCHES.filter(x => counted[x]).length;
    el("p", {class: "zsa-hw-small"}, box, t("Patches counted: {n} of 3.", {n}));
    if (n < 3) return;
    simple(box, "patches", t("Step 3. Compare p for the three patches. Which is true?"), ["same", "exact", "far", "evolving"],
      {same: w("p is nearly the same in all three; the samples differ a little by chance"), exact: w("p is exactly the same in all three"),
        far: w("p is very different in each patch"), evolving: w("the patches with different p are evolving")}, PATCH_NOTES, 13, "next");
    if (partDone(1)) nextPart(task, 2, t("Allele frequencies come from counting alleles, and p², 2pq and q² predict the genotypes. Next, see how a population gets to those shares."));
  }

  // ---- Part 2: the garden ----
  const P0_NOTES = {
    right: w("Right. 30 red founders have 60 R alleles out of 200: p = 60 ÷ 200 = 0.300."),
    half: w("Each RR founder carries two R alleles. 30 RR plants have 60 R alleles out of 200."),
    q: w("That is q, the W allele's frequency. p is the R allele's frequency."),
    one: w("Only some founders are red. Count their R alleles: 60 out of 200.")
  };
  const GPINK_FIRST = w("Right. With random pollination a seedling is RW if it gets R from one parent and W from the other: 2pq = 2(0.3)(0.7) = 0.42. Make the first generation and compare the tray.");
  const GPINK_NOTES = {
    right: w("Right. With random pollination a seedling is RW if it gets R from one parent and W from the other: 2pq = 2(0.3)(0.7) = 0.42. The tray shows {obs}."),
    zero: w("The founders have no pink plants, but their seedlings can: an R from a red parent and a W from a white parent make RW."),
    pq: w("A seedling can get R from either parent, so the RW frequency is 2pq, not pq."),
    half: w("0.50 would need p = 0.5. Here p = 0.3, so 2pq = 0.42.")
  };
  const AFTER_NOTES = {
    stay: w("Right. With a large, randomly mating population and nothing else acting, p stays near 0.300 and the genotypes stay near p², 2pq and q² after the first generation: Hardy-Weinberg equilibrium."),
    allpink: w("Look at the table: the pink share stays near 0.42 after generation 1. It does not keep rising."),
    half: w("Look at the p column: p stays near 0.300. Random mating does not push it to 0.5."),
    lose: w("Look at the table: red plants stay at about 9% of the population. Nothing removes them.")
  };
  function stepGarden(task) {
    el("p", {}, task, t("The garden starts with 100 founders: some red (RR) and the rest white (WW). There are no pink plants. Bees then carry pollen at random, so every seedling gets two alleles drawn from the parents' gene pool."));
    el("p", {class: "zsa-hw-small"}, task, t("Use 30 red founders for the steps. Make five generations to finish the part."));
    const row = el("div", {class: "zsa-hw-row"}, task);
    button(t("Set 30 red founders"), null, {"data-zsa-key": "preset:g", class: "zsa-btn zsa-hw-preset"}, row, () => setFounders(model.PRESET.founders, "preset:g"));
    stepNote(task);
    const st = model.gardenSteps(model.PRESET.founders);
    known(task, [t("30 red (RR) founders"), t("70 white (WW) founders"), t("0 pink (RW) founders")]);
    valued(task, "p0", t("Step 1. What is p, the R allele's frequency, among the 100 founders?"), st.p0, ["right", "half", "q", "one"], P0_NOTES, {}, 21, "check-gpink");
    if (!ok(checks.p0)) { el("p", {class: "zsa-hw-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    const g1 = (gardenMax[30] || 0) >= 1 ? model.garden(run, 30)[1] : null;
    // A prediction is usually checked before the first generation is made; then the note says to make one.
    const gpinkNotes = g1 ? GPINK_NOTES : Object.assign({}, GPINK_NOTES, {right: GPINK_FIRST});
    valued(task, "gpink", t("Step 2. Predict: what share of the first generation of seedlings will be pink (RW)?"), st.pink, ["right", "zero", "pq", "half"], gpinkNotes,
      {obs: g1 ? f2(g1.f[1]) : ""}, 22, "check-after");
    if (!ok(checks.gpink)) return;
    const gmax = gardenMax[30] || 0;
    el("p", {class: "zsa-hw-small"}, task, t("Generations made with 30 red founders: {n} of 5.", {n: gmax}));
    if (gmax < model.GARDEN_GENS) { el("p", {class: "zsa-hw-note"}, task, t("Make all five generations with 30 red founders to open step 3.")); return; }
    simple(task, "after", t("Step 3. Look at generations 1 to 5. What happens after the first generation?"), ["stay", "allpink", "half", "lose"],
      {stay: w("p and the genotype shares stay about the same"), allpink: w("the pink share keeps rising until every plant is pink"),
        half: w("p moves toward 0.5"), lose: w("the red plants disappear")}, AFTER_NOTES, 23, "next");
    if (partDone(2)) nextPart(task, 3, t("One generation of random mating sets the genotypes to p², 2pq and q², and then nothing changes. Next, break one condition at a time and watch what changes."));
  }

  // ---- Part 3: the simulator ----
  const SIZE_NOTES = {
    ten: w("Right. With only 10 plants, chance in who leaves seeds moves p a lot each generation, so the five populations spread far apart: genetic drift."),
    fifty: w("Compare the end values in the table: the populations of 10 spread out more than the populations of 50."),
    five: w("Compare the end values in the table: the populations of 500 stay closest to 0.500."),
    same: w("Compare the end values in the table: the smaller the population, the more p spreads.")
  };
  const LOST_NOTES = {
    right: w("Right. {n} of your 5 populations of 10 plants ended with p = 0 or p = 1: one allele was lost by chance alone. Drift can lose alleles, even useful ones."),
    other: w("Count the populations of 10 whose p ended at 0.000 or 1.000 in the table.")
  };
  const SEL_NOTES = {
    rise: w("Right. White plants leave fewer seeds, so fewer W alleles reach each generation and p rises steadily, from 0.500 to {pv}: natural selection."),
    fall: w("Look at the graph again: p goes up. White plants lose, so W gets rarer and R more common."),
    wander: w("Selection pushes in one direction every generation. The line rises smoothly; it does not wander."),
    flat: w("Look at the graph again: p does not stay at 0.500.")
  };
  const FLOW_NOTES = {
    toward: w("Right. Every generation some plants come from the all-red field, so p moves toward that field's p of 1: from 0.500 to {pv}. Gene flow makes populations more alike."),
    away: w("The plants that arrive are all red, so they bring R alleles. p rises toward 1."),
    wander: w("Gene flow pushes in one direction, toward the other field's p. The line rises smoothly."),
    flat: w("Look at the graph again: p does not stay at 0.500.")
  };
  const SELF_NOTES = {
    pink: w("Right. p stays at 0.500, but the pink share falls from 0.500 to {h}. A flower pollinating itself makes more homozygotes: nonrandom mating changes genotype frequencies without changing allele frequencies."),
    p: w("Look at the purple line: p stays at 0.500. Self-pollination does not add or remove alleles."),
    both: w("Look at the pink dashed line: the pink share falls."),
    rise: w("Look at the pink dashed line: the pink share falls, not rises. An RW plant that pollinates itself has only half pink offspring.")
  };
  function stepSim(task) {
    el("p", {}, task, t("Hardy-Weinberg equilibrium needs five conditions: a very large population, no gene flow, no mutation, random mating and no natural selection. Break one at a time and watch p over 30 generations."));
    el("p", {class: "zsa-hw-small"}, task, t("Every run starts at p = 0.500 with the genotypes at p², 2pq and q²."));
    stepNote(task);
    const drifted = model.SIZES.every(n => sims["drift:" + n]);
    const sec1 = el("section", {class: "zsa-hw-xcard", "aria-labelledby": "zsa-hw-drift-title"}, task);
    el("h3", {id: "zsa-hw-drift-title"}, sec1, t("A small population"));
    el("p", {}, sec1, t("Choose Small population and run 30 generations with 10, 50 and 500 plants."));
    el("p", {class: "zsa-hw-small"}, sec1, t("Population sizes run: {n} of 3.", {n: model.SIZES.filter(n => sims["drift:" + n]).length}));
    if (drifted) {
      simple(sec1, "size", t("Step 1. Which population size made p spread out the most?"), ["ten", "fifty", "five", "same"],
        {ten: w("10 plants"), fifty: w("50 plants"), five: w("500 plants"), same: w("They all spread the same")}, SIZE_NOTES, 31, "check-lost");
      if (ok(checks.size)) {
        const lost = sims["drift:10"].lost, opts = [lost].concat([0, 1, 2, 3, 4, 5].filter(x => x !== lost).sort((a, b) => Math.abs(a - lost) - Math.abs(b - lost)).slice(0, 3));
        const labels = {}, notes = {};
        opts.forEach((n, i) => { const k = i ? "n" + n : "right"; labels[k] = String(n); notes[k] = i ? LOST_NOTES.other : LOST_NOTES.right; });
        choiceSet(sec1, {id: "lost", answer: checks.lost, after: "check-sel", legend: t("Step 2. How many of your 5 populations of 10 plants lost an allele (ended at p = 0.000 or 1.000)?"),
          choices: order(Object.keys(labels).map(k => [k, labels[k]]), 32), judge: v => ({ok: v === "right", note: [notes[v], {n: lost}]})});
      }
    }
    if (!ok(checks.lost)) return;
    const sec2 = el("section", {class: "zsa-hw-xcard", "aria-labelledby": "zsa-hw-other-title"}, task);
    el("h3", {id: "zsa-hw-other-title"}, sec2, t("Selection, gene flow and self-pollination"));
    el("p", {}, sec2, t("Run the other three conditions: beetles that eat white flowers, pollen from an all-red field and self-pollination. Each is one very large population, so chance plays no part."));
    const ends = c => sims[c] ? f3(sims[c].lines[0][model.SIM_GENS]) : "?";
    if (sims.selection) simple(sec2, "sel", t("Step 3. Beetles eat white flowers. What happened to p?"), ["rise", "fall", "wander", "flat"],
      {rise: w("It rose steadily toward 1"), fall: w("It fell toward 0"), wander: w("It wandered up and down at random"), flat: w("It stayed at 0.500")}, SEL_NOTES, 33, "check-flow", {pv: ends("selection")});
    else el("p", {class: "zsa-hw-note"}, sec2, t("Run the beetles condition to open step 3."));
    if (!ok(checks.sel)) return;
    if (sims.flow) simple(sec2, "flow", t("Step 4. Pollen and seeds arrive from an all-red field. What happened to p?"), ["toward", "away", "wander", "flat"],
      {toward: w("It moved toward the red field's p of 1"), away: w("It moved away from the red field, toward 0"), wander: w("It wandered up and down at random"), flat: w("It stayed at 0.500")}, FLOW_NOTES, 34, "check-self", {pv: ends("flow")});
    else el("p", {class: "zsa-hw-note"}, sec2, t("Run Pollen from an all-red field to open step 4."));
    if (!ok(checks.flow)) return;
    if (sims.selfing) simple(sec2, "self", t("Step 5. Half of the seeds come from self-pollination. What changed?"), ["pink", "p", "both", "rise"],
      {pink: w("p stayed the same, but the pink share fell"), p: w("p fell, and the pink share stayed the same"), both: w("Neither p nor the pink share changed"), rise: w("The pink share rose")},
      SELF_NOTES, 35, "next", {h: sims.selfing ? f3(sims.selfing.pink[model.SIM_GENS]) : "?"});
    else el("p", {class: "zsa-hw-note"}, sec2, t("Run Self-pollination to open step 5."));
    if (partDone(3)) nextPart(task, 4, t("Drift moves p at random, most in small populations. Selection and gene flow push p one way. Nonrandom mating changes the genotypes but not p. Next, test real counts with chi-square."));
  }

  // ---- Part 4: chi-square ----
  const EXP_NOTES = {
    right: w("Right. Expected = p²N, 2pqN and q²N = {value} for 200 seedlings from the packet's p = {pk}."),
    even: w("Hardy-Weinberg does not predict equal shares. Use p², 2pq and q² with the packet's p."),
    nohet: w("Random mating makes heterozygotes too: the shares are p², 2pq and q²."),
    pq: w("The heterozygote share is 2pq, not pq. RW can get R from either parent.")
  };
  const CHI_NOTES = {
    right: w("Right. χ² = Σ(o − e)² ÷ e = {value}."),
    nosq: w("Square each difference before dividing: χ² = Σ(o − e)² ÷ e."),
    pct: w("Use counts, not percents: o and e are numbers of plants."),
    nodiv: w("Divide each squared difference by its expected count: χ² = Σ(o − e)² ÷ e.")
  };
  const DF_NOTES = {
    right: w("Right. Three genotype categories: df = 3 − 1 = 2, so the critical value at p = 0.05 is 5.99."),
    one: w("df is the number of categories minus 1. There are three genotypes."),
    three: w("df is the number of categories minus 1, not the number of categories."),
    n: w("df counts categories, not plants: three genotypes, so 3 − 1.")
  };
  const ENDA_NOTES = {
    fail: w("Right. {chi} is less than 5.99, so you fail to reject the null hypothesis: Field A's counts are consistent with Hardy-Weinberg equilibrium at the packet's p."),
    reject: w("Reject only when χ² is greater than the critical value. {chi} is less than 5.99."),
    prove: w("Failing to reject is not proof. The counts are consistent with equilibrium; they do not prove it."),
    evolving: w("χ² is below the critical value, so the difference is small enough to be chance.")
  };
  const ENDB_NOTES = {
    selfing: w("Right. {chi} is greater than 5.99, so reject the null hypothesis. Field B has fewer pink plants and more red and white plants than expected, and p is still about {pb}: the pattern of nonrandom mating, as when bagged flowers pollinate themselves."),
    selection: w("Selection against white flowers would leave fewer white plants. Field B has more white plants than expected, not fewer."),
    fail: w("{chi} is greater than 5.99: reject the null hypothesis."),
    flow: w("Gene flow from a red field would raise p. Field B's p is still about {pb}, close to the packet's p.")
  };
  function stepChi(task) {
    el("p", {}, task, t("A seed packet says its seeds have p = {pk}. Fields A, B and C were grown from it, and 200 seedlings were counted in each. Test each field with chi-square: is it in Hardy-Weinberg equilibrium at the packet's p?", {pk: f2(run.packet)}));
    el("p", {class: "zsa-hw-small"}, task, t("Null hypothesis: the field's genotypes match p², 2pq and q² for the packet's p, and any difference is chance."));
    const row = el("div", {class: "zsa-hw-row"}, task);
    button(t("Show Field A"), null, {"data-zsa-key": "preset:a", class: "zsa-btn zsa-hw-preset"}, row, () => setField("A", "preset:a"));
    stepNote(task);
    const A = fieldsCounted.A;
    if (!A) { el("p", {class: "zsa-hw-note"}, task, t("Count Field A to open steps 1 to 4.")); return; }
    const st = model.fieldSteps(A), pk = f2(run.packet);
    known(task, ["p = " + pk, "q = " + f2(1 - run.packet), "N = 200", "RR = " + A.counts[0] + ", RW = " + A.counts[1] + ", WW = " + A.counts[2]]);
    valued(task, "exp", t("Step 1. What are the expected numbers of RR, RW and WW seedlings?"), st.exp, ["right", "even", "nohet", "pq"], EXP_NOTES, {value: st.exp.right, pk}, 41, "check-chiA");
    if (!ok(checks.exp)) { el("p", {class: "zsa-hw-note"}, task, t("Step 2 opens when step 1 is right.")); return; }
    valued(task, "chiA", t("Step 2. What is χ² for Field A?"), st.chi, ["right", "nosq", "pct", "nodiv"], CHI_NOTES, {value: st.chi.right}, 42, "check-df");
    if (!ok(checks.chiA)) return;
    valued(task, "df", t("Step 3. How many degrees of freedom does this test have?"), st.df, ["right", "one", "three", "n"], DF_NOTES, {}, 43, "check-endA");
    if (!ok(checks.df)) return;
    simple(task, "endA", t("Step 4. χ² = {chi} for Field A. What do you conclude?", {chi: st.chi.right}), ["fail", "reject", "prove", "evolving"],
      {fail: w("Fail to reject: consistent with Hardy-Weinberg equilibrium"), reject: w("Reject: Field A is not in equilibrium"),
        prove: w("The counts prove Field A is in equilibrium"), evolving: w("Field A is evolving, since o and e are not equal")}, ENDA_NOTES, 44, "check-chiB", {chi: st.chi.right});
    if (!ok(checks.endA)) return;
    const sec = el("section", {class: "zsa-hw-xcard", "aria-labelledby": "zsa-hw-fieldb-title"}, task);
    el("h3", {id: "zsa-hw-fieldb-title"}, sec, t("Field B"));
    const B = fieldsCounted.B;
    if (!B) { el("p", {class: "zsa-hw-note"}, sec, t("Count Field B to open steps 5 and 6.")); return; }
    const sb = model.fieldSteps(B);
    known(sec, ["RR = " + B.counts[0] + ", RW = " + B.counts[1] + ", WW = " + B.counts[2]]);
    valued(sec, "chiB", t("Step 5. Use the same expected counts. What is χ² for Field B?"), sb.chi, ["right", "nosq", "pct", "nodiv"], CHI_NOTES, {value: sb.chi.right}, 45, "check-endB");
    if (!ok(checks.chiB)) return;
    simple(sec, "endB", t("Step 6. χ² = {chi} for Field B. What do you conclude, and which condition is most likely broken?", {chi: sb.chi.right}), ["selfing", "selection", "fail", "flow"],
      {selfing: w("Reject: too few pink plants, as when flowers pollinate themselves"), selection: w("Reject: white plants were eaten by beetles"),
        fail: w("Fail to reject: Field B is in equilibrium"), flow: w("Reject: pollen came in from an all-red field")}, ENDB_NOTES, 46, "next", {chi: sb.chi.right, pb: f3(B.p)});
    if (partDone(4)) nextPart(task, 5, t("χ² compares observed and expected counts. A big χ² rejects equilibrium, and the pattern of the difference hints at which condition is broken."));
  }

  // ---- Part 5: claim, evidence and reasoning ----
  function spec() {
    const B = fieldsCounted.B || model.field(run, "B"), st = model.fieldSteps(B);
    const e = model.whole(B.expected[1]);
    return {
      claim: {text: w("Field B {result} in Hardy-Weinberg equilibrium."), fixed: {},
        blanks: {result: [["no", w("is not")], ["yes", w("is")], ["maybe", w("might or might not be")]]}},
      evidence: {text: w("χ² = {chi}, which is {compare} the critical value of 5.99 for 2 degrees of freedom, and Field B has {pink} pink plants where {e} were expected."),
        fixed: {chi: st.chi.right, e},
        blanks: {compare: [["more", w("greater than")], ["less", w("less than")], ["equal", w("equal to")]],
          pink: [["right", String(B.counts[1])], ["exp", e], ["red", String(B.counts[0])]]}},
      reasoning: {text: w("The flowers were bagged, so they pollinated themselves. This is {kind}, which makes {more} and fewer heterozygotes. It changes the {what} but leaves the {stays} about the same, so p is still about {pb}."),
        fixed: {pb: f3(B.p)},
        blanks: {kind: [["nonrandom", w("nonrandom mating")], ["selection", w("natural selection")], ["drift", w("genetic drift")]],
          more: [["homo", w("more homozygotes")], ["mut", w("more new alleles")], ["het", w("more pink plants")]],
          what: [["geno", w("genotype frequencies")], ["allele", w("allele frequencies")], ["size", w("population size")]],
          stays: [["allele", w("allele frequencies")], ["geno", w("genotype frequencies")], ["none", w("number of genes")]]},
        right: {kind: "nonrandom", more: "homo", what: "geno", stays: "allele"}}
    };
  }
  const BLANK_NAMES = {result: w("Word bank: is Field B in equilibrium?"), compare: w("Word bank: χ² and the critical value"), pink: w("Word bank: Field B's pink plants"),
    kind: w("Word bank: which condition is broken"), more: w("Word bank: what self-pollination makes"), what: w("Word bank: what changes"), stays: w("Word bank: what stays the same")};
  const isNumber = text => /^[0-9]/.test(text);
  function word(section, name, value) {
    const o = value ? section.blanks[name].find(x => x[0] === value) : null;
    if (!o) return kit.BLANK;
    return isNumber(o[1]) ? o[1] : t(o[1]);
  }
  function sentence(s, section) {
    const values = Object.assign({}, s[section].fixed);
    Object.keys(s[section].blanks).forEach(name => { values[name] = word(s[section], name, cer.picks[name]); });
    return t(s[section].text, values);
  }
  const REASON_NOTES = {kind: w("A flower pollinating itself does not mate at random: it is nonrandom mating, not selection or drift."),
    more: w("Selfing an RW plant gives 1/4 RR, 1/2 RW and 1/4 WW: more homozygotes, not new alleles."),
    what: w("Field B's genotype shares are off, but its p is close to the packet's p: the genotype frequencies changed."),
    stays: w("Self-pollination passes on the same alleles: the allele frequencies stay about the same.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["result"])) res.claim = {ok: false, text: w("Choose whether Field B is in equilibrium.")};
    else res.claim = p.result === "no" ? {ok: true} : {ok: false, text: w("Use your χ² test from part 4: was the null hypothesis rejected?")};
    if (missing(["compare", "pink"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else if (p.compare !== "more") res.evidence = {ok: false, text: w("Compare Field B's χ² with 5.99: which is bigger?")};
    else res.evidence = p.pink === "right" ? {ok: true} : {ok: false, text: w("Use the number of pink plants counted in Field B.")};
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
    const box = el("section", {class: "zsa-hw-builder", "aria-labelledby": "zsa-hw-cer-title"}, parent);
    el("h3", {id: "zsa-hw-cer-title"}, box, t("Is Field B in Hardy-Weinberg equilibrium, and why not?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-hw-cer"}, box);
      const h = el("p", {class: "zsa-hw-cer-head"}, sec);
      el("span", {class: "zsa-hw-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-hw-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-hw-cer-mark zsa-hw-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-hw-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, isNumber(text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-hw", legend: t(BLANK_NAMES[name]), name: "zsa-hw-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-hw-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-hw-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your Field B results on the bench."));
    if (!fieldsCounted.B) el("p", {class: "zsa-hw-note"}, task, t("Count Field B in part 4 first, so the bench shows its counts."));
    builder(task);
    if (!partDone(5)) return;
    const box = el("div", {class: "zsa-hw-done"}, task);
    el("p", {}, box, t("Hardy-Weinberg is the null model of a population that is not evolving. Counts that do not fit it show that a condition is broken, and the pattern points to which one."));
    el("p", {class: "zsa-hw-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-hw", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-hw-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Hardy-Weinberg Lab")], [t("Run number (seed)"), String(seed)]];
    model.PATCHES.forEach(n => {
      const s = counted[n];
      rows.push([t(PATCH_NAMES[n]), s ? "RR " + s.counts[0] + ", RW " + s.counts[1] + ", WW " + s.counts[2] + (ok(checks.p) ? ", p = " + f3(s.p) : "") : kit.BLANK]);
    });
    const max = gardenMax[30] || 0;
    if (max) model.garden(run, 30).slice(0, max + 1).forEach(g => rows.push([t("Garden generation {n}", {n: g.gen}), "RR " + g.counts[0] + ", RW " + g.counts[1] + ", WW " + g.counts[2] + ", p = " + f3(g.p)]));
    ["none"].concat(model.SIZES.map(n => "drift:" + n), ["selection", "flow", "selfing"]).forEach(k => {
      const s = sims[k];
      if (!s) return;
      const name = t(CONDITION_NAMES[s.condition]) + (s.size ? " (" + s.size + ")" : "");
      rows.push([name, "p = " + s.lines.map(l => f3(l[model.SIM_GENS])).join(", ") + (s.pink ? "; " + t("pink share") + " = " + f3(s.pink[model.SIM_GENS]) : "")]);
    });
    model.FIELDS.forEach(n => {
      const s = fieldsCounted[n];
      const chiOk = (n === "A" && ok(checks.chiA)) || (n === "B" && ok(checks.chiB));
      rows.push([t(FIELD_NAMES[n]), s ? "RR " + s.counts[0] + ", RW " + s.counts[1] + ", WW " + s.counts[2] + (chiOk ? ", χ² = " + f2(s.chi2) : "") : kit.BLANK]);
    });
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
    kit.relink(root, i18n, ["zsa-hw-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-hw:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away. The Lab check uses the south or east patch,
  // its own founder mix and Field C, none of which the page's steps check.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing, opens the question's part and
  // puts the question's patch, founder mix or field on the bench. Counts and answers already made in that run are
  // kept. Nothing is counted, pollinated or run, and no answer is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    tally = null; pollen = null; going = null; fieldTally = null;
    if (s.patch) patchName = s.patch === "cp" ? run.cpatch : s.patch;
    if (s.founders) { gardenRed = s.founders === "cf" ? run.cfounders : s.founders; gardenGen = 0; }
    if (s.field) fieldName = s.field;
    note = null;
    render();
  }
  root.addEventListener("zsa-hw:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
