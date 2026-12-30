(function () {
  "use strict";
  // Chi-Square Genetics Lab: the page. Three benches, each an animated scene:
  //   Corn ear: an F2 ear of corn with purple or yellow, smooth or wrinkled kernels. Counting it sweeps a light along the
  //   rows while four tallies climb, then turns the ear and counts the other side.
  //   Fly cross: a vial of test cross offspring. Sorting it sends the flies into four dishes, one for each kind, and the
  //   dish counts climb.
  //   Gene map: chromosome 2 and a crossover viewer. Sorting crosses 2 and 3 fills their dishes; the viewer shows an egg
  //   made with no crossover, one crossover on either side of cn, or two crossovers, and the fly it gives.
  // Four parts:
  //   Part 1, Corn ear: the 9:3:3:1 prediction (with a Punnett square), the expected counts, χ² by hand, the degrees of
  //   freedom and critical value, and the conclusion.
  //   Part 2, Fly cross: the 1:1:1:1 test cross prediction, χ² that rejects it, the parental types and the
  //   recombination frequency.
  //   Part 3, Gene map: the closest pair, the gene order and why the b and vg distance is short of the sum.
  //   Part 4, Explain it: a claim, evidence and reasoning builder (word banks) on whether b and vg are linked.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same ear and the same flies.
  // The animation only shows what the numbers say: every count is also in the tallies and the tables, and with reduced
  // motion a count ends at once. Colors are never the only cue: wrinkled kernels have creases, every kind is named in
  // words, graph series have their own patterns and names, and alleles are written out.
  const root = document.querySelector('[data-zsa-activity="chi-square-genetics-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-csq:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-csq:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-csq-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/college-biology/unit-5-heredity/5-4-non-mendelian-genetics/";
  const ACTIVITY = "https://activities.zornscience.org/chi-square-genetics-lab/";
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const f0 = model.f0, f1 = model.f1, f2 = model.f2;
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-csq-runbar", "zsa-csq-track", "zsa-csq-bench", "zsa-csq-task", "zsa-csq-live", "zsa-csq-check"]);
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
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    play: "M7 5l12 7-12 7Z",
    turn: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5",
    sort: "M4 6h16M7 12h10M10 18h4",
    slow: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-csq-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch.
  const say = note => note ? t(note[0], note[1] || {}) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-csq-feedback zsa-csq-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-csq-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }

  // ---- Names ----
  const CORN_NAMES = {PS: w("Purple, smooth"), PW: w("Purple, wrinkled"), YS: w("Yellow, smooth"), YW: w("Yellow, wrinkled")};
  const KERNEL = {PS: {fill: "#5b2a86", light: "#8b5cc4", wrinkled: false}, PW: {fill: "#5b2a86", light: "#7c4fb0", wrinkled: true},
    YS: {fill: "#e9b723", light: "#fde68a", wrinkled: false}, YW: {fill: "#d9a21b", light: "#f6d36b", wrinkled: true}};
  // Each gene's wild-type and mutant trait, and its alleles.
  const TRAITS = {b: {w: w("gray body"), m: w("black body")}, vg: {w: w("normal wings"), m: w("vestigial wings")},
    cn: {w: w("red eyes"), m: w("cinnabar eyes")}, pr: {w: w("red eyes"), m: w("purple eyes")}};
  const flyName = (genes, cls) => cap(t(TRAITS[genes[0]][cls[0]])) + ", " + t(TRAITS[genes[1]][cls[1]]);
  const CROSS_NAMES = {bvg: w("Cross 1: b and vg"), bcn: w("Cross 2: b and cn"), cnvg: w("Cross 3: cn and vg")};
  const BODY = {w: {fill: "#a8834f", stripe: "#5b4426"}, m: {fill: "#2b2b2b", stripe: "#050505"}};
  const EYE = {w: "#c0262d", cn: "#fb6a1a", pr: "#6b1a7a"};

  // ---- State ----
  // counted: the ear has been counted (both sides); side: the side of the ear in view; counting: a count going on.
  // sorted: part 2's flies are sorted; sorting: a sort going on ({which: "flies" or "map"}); mapped: crosses 2 and 3 are
  // sorted; viewer: the crossover viewer's choice. checks: every multiple-choice answer; cer: part 4's word banks.
  let seed, run, part = 1, confirmNew = false, slow = false;
  let counted, side, counting, sorted, mapped, sorting, viewer, checks, cer, note;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    counted = false; side = "front"; counting = null; sorted = false; mapped = false; sorting = null; viewer = "none";
    checks = {ratio: blankAnswer(), expected: blankAnswer(), chi: blankAnswer(), df: blankAnswer(), decide: blankAnswer(),
      expect: blankAnswer(), reject: blankAnswer(), parental: blankAnswer(), rf: blankAnswer(),
      close: blankAnswer(), order: blankAnswer(), double: blankAnswer()};
    cer = {picks: {}, result: null};
    note = null;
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
  const PART_KEYS = {1: ["ratio", "expected", "chi", "df", "decide"], 2: ["expect", "reject", "parental", "rf"], 3: ["close", "order", "double"]};
  const partDone = n => n === 4 ? !!(cer.result && cer.result.all) : PART_KEYS[n].every(k => ok(checks[k]));

  // ---- Run bar ----
  function busy() { return !!(counting || sorting); }
  function anyWork() { return counted || sorted || mapped || Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length > 0; }
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-csq-barinfo"}, bar);
    el("p", {class: "zsa-csq-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-csq-barmeta"}, info, t("Every run has its own ear of corn and its own flies."));
    const sideBox = el("div", {class: "zsa-csq-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-csq-confirm", id: "zsa-csq-confirm"}, sideBox, t("A new run gives a new ear and new flies, and clears your counts and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-csq-confirm"}, sideBox, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, sideBox, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Slow motion"), "slow", {class: "zsa-btn zsa-csq-slow", "aria-pressed": slow ? "true" : "false", "data-zsa-key": "slow"}, sideBox, () => {
        slow = !slow; drawBar(); focusKey("slow");
        announce(slow ? t("Slow motion is on: counting and sorting run at one fifth of their speed.") : t("Slow motion is off."));
      });
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, sideBox, () => {
        if (!anyWork()) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The ear and the flies are new, and your counts and answers are cleared."));
    $("task-title").focus();
  }
  const pace = () => slow ? 0.2 : 1;

  // ---- Progress track: four parts, each a button ----
  const PARTS = {1: w("Corn ear"), 2: w("Fly cross"), 3: w("Gene map"), 4: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-csq-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-csq-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-csq-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-csq-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    if (busy()) finishAll();
    part = n;
    note = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Animation ----
  // One loop moves whatever the scene on the page has. The scene keeps its moving parts in `anim`; drawing a new scene
  // replaces them. A scene with nothing left to move sleeps.
  let anim = null, rafId = 0, last = 0;
  function loop(now) {
    rafId = 0;
    if (!anim || !anim.node.isConnected) { anim = null; return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    const more = anim.step(dt);
    if (rafId || more === false) return;
    rafId = requestAnimationFrame(loop);
  }
  function startLoop() { if (!rafId && anim && !reduced()) { last = 0; rafId = requestAnimationFrame(loop); } }
  function gradient(defs, id, stops, x2, y2) {
    const g = svg("linearGradient", {id, x1: 0, y1: 0, x2: x2 || 0, y2: y2 === undefined ? 1 : y2}, defs);
    stops.forEach(([o, c, a]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": a === undefined ? 1 : a}, g));
  }
  const label = (pic, x, y, text, attrs) => svg("text", Object.assign({x, y, class: "zsa-csq-svgtiny", fill: "#1f2937", "aria-hidden": "true"}, attrs || {}), pic, text);
  // A display with a label above a value.
  // titleY puts the label beside the value, for a wide display.
  function lcd(pic, x, y, wd, title, value, titleY) {
    svg("rect", {x, y, width: wd, height: 54, rx: 9, fill: "#0f172a", stroke: "#334155", "stroke-width": 1.5}, pic);
    svg("text", {x: x + 10, y: y + (titleY || 19), class: "zsa-csq-svgfit", fill: "#cbd5e1", "aria-hidden": "true"}, pic, title);
    return svg("text", {x: x + wd - 10, y: y + (titleY ? 37 : 45), "text-anchor": "end", class: "zsa-csq-lcd", fill: "#86efac", "aria-hidden": "true"}, pic, value);
  }
  // On a phone the ear and the flies fill the scene and their words are larger; the numbers and the animation are the same.
  const phone = window.matchMedia("screen and (max-width:640px)");
  function sceneSvg(box, prefix, title, height, view) {
    const pic = svg("svg", {viewBox: view || "0 0 760 " + (height || 470), class: "zsa-csq-scene", role: "img", "aria-labelledby": prefix + "-title"}, box);
    svg("title", {id: prefix + "-title"}, pic, title);
    return {pic, defs: svg("defs", {}, pic)};
  }

  // ---- Drawings: a kernel and a fly ----
  // A kernel w by h at (x, y), its top-left corner. Wrinkled kernels have a dented outline and creases. shade darkens it
  // toward the ear's edges.
  function kernel(parent, x, y, wd, ht, cls, shade) {
    const k = KERNEL[cls], g = svg("g", {}, parent);
    if (k.wrinkled) {
      // A shrunken kernel: rounded like a smooth one but a little smaller, with a dented crown and dark creases.
      const x0 = x + wd * 0.1, x1 = x + wd * 0.9, y0 = y + ht * 0.1, y1 = y + ht * 0.9, r = Math.min(wd, ht) * 0.3;
      const d = `M${x0 + r} ${y0}Q${x + wd * 0.5} ${y + ht * 0.26} ${x1 - r} ${y0}Q${x1} ${y0} ${x1} ${y0 + r}V${y1 - r}Q${x1} ${y1} ${x1 - r} ${y1}`
        + `H${x0 + r}Q${x0} ${y1} ${x0} ${y1 - r}V${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0}Z`;
      svg("path", {d, fill: k.fill, stroke: "#1f1300", "stroke-opacity": 0.35, "stroke-width": 0.8}, g);
      svg("path", {d: `M${x + wd * 0.3} ${y + ht * 0.36}L${x + wd * 0.42} ${y + ht * 0.5}L${x + wd * 0.3} ${y + ht * 0.64}M${x + wd * 0.58} ${y + ht * 0.32}L${x + wd * 0.68} ${y + ht * 0.48}L${x + wd * 0.58} ${y + ht * 0.66}L${x + wd * 0.68} ${y + ht * 0.78}`,
        stroke: "#000000", "stroke-opacity": 0.42, "stroke-width": Math.max(0.8, wd * 0.06), fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round"}, g);
    } else {
      svg("rect", {x: x + wd * 0.06, y: y + ht * 0.06, width: wd * 0.88, height: ht * 0.88, rx: Math.min(wd, ht) * 0.38, fill: k.fill, stroke: "#1f1300", "stroke-opacity": 0.3, "stroke-width": 0.8}, g);
      svg("ellipse", {cx: x + wd * 0.38, cy: y + ht * 0.34, rx: wd * 0.18, ry: ht * 0.14, fill: k.light, opacity: 0.75}, g);
    }
    if (shade) svg("rect", {x, y, width: wd, height: ht, rx: Math.min(wd, ht) * 0.3, fill: "#000000", opacity: shade.toFixed(2)}, g);
    return g;
  }
  // A fly seen from above at (x, y), s times its drawn size. body and wings are "w" or "m"; eye is "w", "cn" or "pr".
  function fly(parent, x, y, s, body, wings, eye, angle) {
    const g = svg("g", {transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle || 0}) scale(${s})`}, parent);
    const b = BODY[body];
    [-1, 1].forEach(k => {
      [-4, 0, 4].forEach(dy => svg("path", {d: `M${k * 3} ${dy - 1}L${k * 9} ${dy - 3 + Math.abs(dy) * 0.6}`, stroke: "#3f3f46", "stroke-width": 0.9, fill: "none"}, g));
      if (wings === "w") svg("ellipse", {cx: k * 6.5, cy: 8, rx: 4.6, ry: 11, transform: `rotate(${k * -22} ${k * 6.5} 8)`, fill: "#e0f2fe", "fill-opacity": 0.75, stroke: "#94a3b8", "stroke-width": 0.8}, g);
      else svg("path", {d: `M${k * 2.5} 1q${k * 5} 1 ${k * 4.5} 4q${k * -1} 2 ${k * -3} 1z`, fill: "#e0f2fe", "fill-opacity": 0.9, stroke: "#64748b", "stroke-width": 0.8}, g);
    });
    svg("ellipse", {cx: 0, cy: 9, rx: 4.6, ry: 7.4, fill: b.fill}, g);
    [6, 9, 12].forEach(yy => svg("path", {d: `M-4 ${yy}Q0 ${yy + 1.4} 4 ${yy}`, stroke: b.stripe, "stroke-width": 1.2, fill: "none"}, g));
    svg("ellipse", {cx: 0, cy: -1, rx: 5, ry: 4.6, fill: b.fill, stroke: b.stripe, "stroke-width": 0.5}, g);
    svg("circle", {cx: 0, cy: -7.6, r: 3.6, fill: b.fill}, g);
    [-1, 1].forEach(k => svg("ellipse", {cx: k * 2.6, cy: -8, rx: 2, ry: 2.3, fill: EYE[eye]}, g));
    return g;
  }

  // ---- Bench 1: the corn ear ----
  // The ear lies on its side. 8 of its 16 rows show from one side; each kernel sits on the curve, narrower near the
  // edges and darker where it turns away. Counting sweeps a light along the rows, then turns the ear and counts the
  // back.
  const EAR = {x0: 130, x1: 560, cy: 218, r: 108};
  function earTitle() {
    const e = run.ear;
    if (!counted) return t("An ear of corn with {N} kernels in 16 rows. Some kernels are purple and some yellow; some are smooth and some wrinkled. It has not been counted yet.", {N: e.N});
    return t("The counted ear: {a} purple, smooth; {b} purple, wrinkled; {c} yellow, smooth; {d} yellow, wrinkled, {N} kernels in all.",
      {a: e.counts[0], b: e.counts[1], c: e.counts[2], d: e.counts[3], N: e.N});
  }
  function kernelPlaces() {
    const L = run.ear.L, cw = (EAR.x1 - EAR.x0) / L, step = Math.PI / model.VISIBLE, out = [];
    for (let c = 0; c < L; c++) {
      const taper = c >= L - 4 ? 1 - 0.13 * (c - (L - 5)) : c === 0 ? 0.95 : 1;
      for (let r = 0; r < model.VISIBLE; r++) {
        const th = -Math.PI / 2 + step * (r + 0.5), R = EAR.r * taper;
        const yTop = EAR.cy + R * Math.sin(th - step / 2), yBot = EAR.cy + R * Math.sin(th + step / 2);
        out.push({c, r, x: EAR.x0 + c * cw + cw * 0.06, y: yTop + (yBot - yTop) * 0.05, wd: cw * 0.88, ht: (yBot - yTop) * 0.9, shade: 0.55 * (1 - Math.cos(th))});
      }
    }
    return out;
  }
  // The counts after the sweep has passed `cols` columns of one side (0 front, 1 back).
  function tallyAt(sideIndex, cols) {
    const e = run.ear, L = e.L, out = [0, 0, 0, 0];
    for (let s = 0; s <= sideIndex; s++) {
      const upTo = s < sideIndex ? L : cols;
      for (let r = 0; r < model.ROWS / 2; r++) for (let c = 0; c < upTo; c++) out[e.layout[s * model.ROWS / 2 * L + r * L + c]] += 1;
    }
    return out;
  }
  function drawEarScene(box) {
    const small = phone.matches;
    const {pic, defs} = sceneSvg(box, "zsa-csq-ear", earTitle(), 0, small ? "56 82 540 508" : null);
    gradient(defs, "zsa-csq-bench-g", [[0, "#fef3c7"], [1, "#e7c58f"]]);
    gradient(defs, "zsa-csq-husk-g", [[0, "#a3c46b"], [1, "#5f7f2a"]], 1, 1);
    gradient(defs, "zsa-csq-band-g", [[0, "#ffffff", 0], [0.5, "#ffffff", 0.75], [1, "#ffffff", 0]], 1, 0);
    svg("rect", {x: 0, y: 0, width: 760, height: small ? 590 : 470, fill: "url(#zsa-csq-bench-g)"}, pic);
    svg("rect", {x: 0, y: 380, width: 760, height: small ? 210 : 90, fill: "#c79a5b", opacity: 0.45}, pic);
    // Husk and stalk at the base.
    svg("path", {d: "M20 230C40 200 80 190 132 196L132 240C80 246 40 252 20 230Z", fill: "#8a6a3b"}, pic);
    svg("path", {d: `M134 ${EAR.cy - 96}C96 ${EAR.cy - 150} 46 ${EAR.cy - 150} 12 ${EAR.cy - 120}C60 ${EAR.cy - 110} 100 ${EAR.cy - 70} 134 ${EAR.cy - 30}Z`, fill: "url(#zsa-csq-husk-g)", stroke: "#4d6b1f", "stroke-width": 1.2}, pic);
    svg("path", {d: `M134 ${EAR.cy + 96}C96 ${EAR.cy + 150} 46 ${EAR.cy + 156} 10 ${EAR.cy + 130}C62 ${EAR.cy + 116} 100 ${EAR.cy + 72} 134 ${EAR.cy + 30}Z`, fill: "url(#zsa-csq-husk-g)", stroke: "#4d6b1f", "stroke-width": 1.2}, pic);
    const ear = svg("g", {}, pic);
    svg("path", {d: `M${EAR.x0} ${EAR.cy - EAR.r}L${EAR.x1 - 50} ${EAR.cy - EAR.r}Q${EAR.x1 + 18} ${EAR.cy - EAR.r * 0.6} ${EAR.x1 + 24} ${EAR.cy}Q${EAR.x1 + 18} ${EAR.cy + EAR.r * 0.6} ${EAR.x1 - 50} ${EAR.cy + EAR.r}L${EAR.x0} ${EAR.cy + EAR.r}Z`,
      fill: "#f3e3b5", stroke: "#b48a3c", "stroke-width": 1.5}, ear);
    const places = kernelPlaces(), sides = [], e = run.ear, L = e.L, half = model.ROWS / 2 * L;
    [0, 1].forEach(s => {
      const g = svg("g", {}, ear);
      places.forEach(p => kernel(g, p.x, p.y, p.wd, p.ht, model.CORN[e.layout[s * half + p.r * L + p.c]], p.shade));
      sides.push(g);
    });
    const showSide = s => { sides[0].setAttribute("visibility", s === 0 ? "visible" : "hidden"); sides[1].setAttribute("visibility", s === 1 ? "visible" : "hidden"); };
    showSide(side === "front" ? 0 : 1);
    const band = svg("rect", {x: EAR.x0 - 30, y: EAR.cy - EAR.r - 8, width: 34, height: 2 * EAR.r + 16, fill: "url(#zsa-csq-band-g)", visibility: counting ? "visible" : "hidden"}, pic);
    label(pic, 330, 360, side === "front" ? t("Side 1 of 2") : t("Side 2 of 2"), {"text-anchor": "middle", class: "zsa-csq-svgsmall"});
    // Tallies: one row for each kind of kernel, beside the ear, or two by two below it on a phone.
    const tallies = [];
    svg("rect", small ? {x: 66, y: 370, width: 520, height: 150, rx: 12, fill: "#ffffff", stroke: "#cbd5e1"}
      : {x: 596, y: 40, width: 150, height: 300, rx: 12, fill: "#ffffff", stroke: "#cbd5e1"}, pic);
    label(pic, small ? 326 : 671, small ? 394 : 64, t("Tally"), {"text-anchor": "middle", class: "zsa-csq-svgsmall", "font-weight": 700});
    model.CORN.forEach((cls, i) => {
      const x = small ? 76 + (i % 2) * 260 : 606, y = small ? 402 + Math.floor(i / 2) * 58 : 82 + i * 62;
      const names = t(CORN_NAMES[cls]).split(", ");
      kernel(pic, x, small ? y + 8 : y, 26, 32, cls, 0);
      label(pic, x + 34, y + (small ? 20 : 13), names[0] + ",", {class: "zsa-csq-svgfit"});
      label(pic, x + 34, y + (small ? 45 : 28), names[1], {class: "zsa-csq-svgfit"});
      tallies.push(svg("text", {x: small ? x + 240 : 736, y: y + (small ? 34 : 22), "text-anchor": "end", class: "zsa-csq-tally", fill: "#0f172a", "aria-hidden": "true"}, pic, counted ? String(e.counts[i]) : "0"));
    });
    const total = small ? lcd(pic, 66, 526, 520, t("Kernels counted"), counted ? String(e.N) : "0", 34)
      : lcd(pic, 596, 360, 150, t("Kernels counted"), counted ? String(e.N) : "0");
    if (!counting) return;
    // The count: sweep side 1, turn the ear, sweep side 2. Columns per second, and a turn of half a second.
    const COLS = 9, TURN = 0.5;
    const setTallies = (s, cols) => { const now = tallyAt(s, cols); now.forEach((n, i) => { tallies[i].textContent = String(n); }); total.textContent = String(now.reduce((a, b) => a + b, 0)); };
    anim = {node: pic, step(dt) {
      const k = counting;
      if (!k) return false;
      if (k.phase === "turn") {
        k.t += dt * pace() / TURN;
        const sy = Math.abs(Math.cos(Math.PI * Math.min(1, k.t)));
        ear.setAttribute("transform", `translate(0 ${EAR.cy}) scale(1 ${Math.max(0.02, sy).toFixed(3)}) translate(0 ${-EAR.cy})`);
        if (k.t >= 0.5 && side === "front") { side = "back"; showSide(1); }
        if (k.t >= 1) { ear.removeAttribute("transform"); k.phase = "sweep"; k.s = 1; k.cols = 0; band.setAttribute("visibility", "visible"); }
        return true;
      }
      k.cols = Math.min(L, k.cols + dt * COLS * pace());
      const cw = (EAR.x1 - EAR.x0) / L;
      band.setAttribute("x", (EAR.x0 + k.cols * cw - 17).toFixed(1));
      setTallies(k.s, Math.floor(k.cols));
      if (k.cols < L) return true;
      if (k.s === 0) { k.phase = "turn"; k.t = 0; band.setAttribute("visibility", "hidden"); return true; }
      finishCounting();
      return false;
    }};
    startLoop();
  }
  // On a phone, bring the scene and its button into one view when a run starts, so the counting can be watched.
  function showScene(key) {
    const scene = root.querySelector("#zsa-csq-scenebox .zsa-csq-scene"), run = root.querySelector('[data-zsa-key="' + key + '"]');
    if (!phone.matches || !scene || !run) return;
    const top = scene.getBoundingClientRect().top, bottom = run.getBoundingClientRect().bottom, spare = innerHeight - (bottom - top);
    if (spare < 0 || top >= 8 && bottom <= innerHeight - 8) return;
    window.scrollBy({top: top - spare / 2, behavior: "instant"});
  }
  function startCounting() {
    if (busy()) return;
    counting = {phase: "sweep", s: 0, cols: 0, t: 0};
    side = "front";
    if (reduced()) { finishCounting(); showScene("count"); return; }
    drawBench("count");
    showScene("count");
    announce(t("Counting the ear."));
  }
  function finishCounting(quiet) {
    counting = null;
    counted = true;
    side = "back";
    if (quiet) return;
    drawResult("count");
    const e = run.ear;
    announce(t("Counted {N} kernels: {a} purple, smooth; {b} purple, wrinkled; {c} yellow, smooth; {d} yellow, wrinkled.",
      {N: e.N, a: e.counts[0], b: e.counts[1], c: e.counts[2], d: e.counts[3]}));
  }
  // Redraw with a finished result. Focus stays where the reader put it; if it was nowhere, it goes to the run button.
  function drawResult(key) {
    drawBench(); drawTask();
    if (document.activeElement === document.body && !focusKey(key)) $("task-title").focus();
  }
  function earControls(parent) {
    const row = el("div", {class: "zsa-csq-row zsa-csq-controls"}, parent);
    runButton(counted ? t("Count again") : t("Count the ear"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "count", disabled: busy()}, row, startCounting);
    button(t("Turn the ear"), "turn", {"data-zsa-key": "turn", disabled: busy()}, row, () => {
      side = side === "front" ? "back" : "front"; drawBench("turn");
      announce(side === "front" ? t("Side 1 of 2") : t("Side 2 of 2"));
    });
  }
  function earReadout(parent) {
    const e = run.ear;
    el("p", {class: "zsa-csq-readout", id: "zsa-csq-read-ear"}, parent, counted ? t("Counted: {N} kernels on both sides of the ear.", {N: e.N}) : t("Not counted yet: {N} kernels on the ear.", {N: e.N}));
  }

  // ---- Tables and graphs ----
  function table(parent, id, caption, head, rows) {
    const wrap = el("div", {class: "zsa-csq-tablewrap", tabindex: "0", role: "region", "data-zsa-key": "table:" + id, "aria-labelledby": id + "-cap"}, parent);
    const tab = el("table", {class: "zsa-csq-table", id}, wrap);
    el("caption", {id: id + "-cap"}, tab, caption);
    const tr = el("tr", {}, el("thead", {}, tab));
    head.forEach(h => el("th", {scope: "col"}, tr, h));
    const body = el("tbody", {}, tab);
    rows.forEach(r => {
      const row = el("tr", {class: r.total ? "zsa-csq-total" : null}, body);
      r.cells.forEach((c, i) => el(i ? "td" : "th", i ? {} : {scope: "row"}, row, c));
    });
    return tab;
  }
  function earTable(parent) {
    const s = model.earSteps(run), showE = ok(checks.expected), showChi = ok(checks.chi);
    const head = [t("Kind of kernel"), t("Observed (O)"), t("Expected (E)"), t("O − E"), t("(O − E)² ÷ E")];
    const rows = model.CORN.map((cls, i) => ({cells: [t(CORN_NAMES[cls]), counted ? String(s.counts[i]) : "", showE ? f0(s.expected[i]) : "",
      showE && counted ? signed(f0(s.rows[i].d)) : "", showChi && counted ? f2(s.rows[i].part) : ""]}));
    rows.push({total: true, cells: [t("Total"), counted ? String(s.N) : "", showE ? String(s.N) : "", "", showChi && counted ? t("χ² = {v}", {v: s.cRight}) : ""]});
    table(parent, "zsa-csq-eartable", t("Kernel counts and the chi-square test for 9:3:3:1"), head, rows);
  }
  const signed = text => String(text).replace(/^-/, "−");
  // A frame with axes and gridlines. o: {W, H, L, xMax, yMax, xTicks, yTicks, xLabel, yLabel, title, yFmt}.
  function frame(box, id, o) {
    const W = o.W || 560, H = o.H || 300, L = o.L || 64, B = o.B || 46, R = 20, TOP = 16;
    const X = v => L + v / o.xMax * (W - L - R), Y = v => H - B - v / o.yMax * (H - B - TOP);
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-csq-plot", role: "img", "aria-labelledby": id + "-title"}, box);
    svg("title", {id: id + "-title"}, pic, o.title);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    o.yTicks.forEach(v => {
      svg("path", {d: `M${L} ${Y(v)}H${W - R}`, stroke: "#e2e8f0"}, pic);
      svg("text", {x: L - 8, y: Y(v) + 5, "text-anchor": "end", class: "zsa-csq-axis", "aria-hidden": "true"}, pic, o.yFmt ? o.yFmt(v) : String(v));
    });
    (o.xTicks || []).forEach(v => svg("text", {x: X(v), y: H - B + 20, "text-anchor": "middle", class: "zsa-csq-axis", "aria-hidden": "true"}, pic, String(v)));
    svg("path", {d: `M${L} ${TOP}V${H - B}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    svg("text", {x: (L + W - R) / 2, y: H - 6, "text-anchor": "middle", class: "zsa-csq-axislabel", "aria-hidden": "true"}, pic, o.xLabel);
    svg("text", {x: 15, y: (TOP + H - B) / 2, "text-anchor": "middle", class: "zsa-csq-axislabel", transform: `rotate(-90 15 ${(TOP + H - B) / 2})`, "aria-hidden": "true"}, pic, o.yLabel);
    return {pic, X, Y, W, H, L, B, R, TOP};
  }
  // Observed and expected counts side by side for each class. Observed bars are solid, expected bars are striped.
  function barChart(parent, id, names, observed, expected, heading, xLabel) {
    const box = el("section", {class: "zsa-csq-graph", "aria-labelledby": id + "-h"}, parent);
    el("h3", {id: id + "-h"}, box, heading);
    const max = Math.max(...observed, ...(expected || [0])), step = max > 400 ? 100 : max > 200 ? 50 : 25, yMax = Math.ceil(max / step) * step;
    const yTicks = []; for (let v = 0; v <= yMax; v += step) yTicks.push(v);
    const desc = expected ? t("Bar graph of observed and expected counts: {list}.", {list: names.map((n, i) => n + " " + observed[i] + " / " + f0(expected[i])).join("; ")})
      : t("Bar graph of observed counts: {list}.", {list: names.map((n, i) => n + " " + observed[i]).join("; ")});
    const f = frame(box, id, {xMax: names.length, yMax, yTicks, H: 330, B: 72, xLabel, yLabel: t("Number"), title: desc});
    const defs = svg("defs", {}, f.pic);
    const pat = svg("pattern", {id: id + "-stripe", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)"}, defs);
    svg("rect", {width: 6, height: 6, fill: "#ffffff"}, pat);
    svg("rect", {width: 3, height: 6, fill: "#64748b"}, pat);
    const slot = (f.W - f.L - f.R) / names.length;
    names.forEach((n, i) => {
      const x0 = f.L + slot * i + slot * 0.14, bw = slot * (expected ? 0.34 : 0.6);
      svg("rect", {x: x0, y: f.Y(observed[i]), width: bw, height: f.Y(0) - f.Y(observed[i]), fill: "#0f766e"}, f.pic);
      svg("text", {x: x0 + bw / 2, y: f.Y(observed[i]) - 5, "text-anchor": "middle", class: "zsa-csq-axis", "aria-hidden": "true"}, f.pic, String(observed[i]));
      if (expected) {
        svg("rect", {x: x0 + bw + 4, y: f.Y(expected[i]), width: bw, height: f.Y(0) - f.Y(expected[i]), fill: `url(#${id}-stripe)`, stroke: "#334155"}, f.pic);
        svg("text", {x: x0 + bw * 1.5 + 4, y: f.Y(expected[i]) - 5, "text-anchor": "middle", class: "zsa-csq-axis", "aria-hidden": "true"}, f.pic, f0(expected[i]));
      }
      const words = n.split(", ");
      svg("text", {x: f.L + slot * (i + 0.5), y: f.H - f.B + 16, "text-anchor": "middle", class: "zsa-csq-axis", "aria-hidden": "true"}, f.pic, words[0]);
      if (words[1]) svg("text", {x: f.L + slot * (i + 0.5), y: f.H - f.B + 30, "text-anchor": "middle", class: "zsa-csq-axis", "aria-hidden": "true"}, f.pic, words[1]);
    });
    if (expected) {
      const list = el("ul", {class: "zsa-csq-legendlist", "aria-hidden": "true"}, box);
      [[t("Observed (O)"), "#0f766e", false], [t("Expected (E)"), null, true]].forEach(([text, color, striped]) => {
        const li = el("li", {}, list);
        const s = svg("svg", {viewBox: "0 0 20 20", width: 20, height: 20}, li);
        if (striped) {
          const d2 = svg("defs", {}, s), p2 = svg("pattern", {id: id + "-key", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)"}, d2);
          svg("rect", {width: 6, height: 6, fill: "#ffffff"}, p2); svg("rect", {width: 3, height: 6, fill: "#64748b"}, p2);
          svg("rect", {x: 3, y: 3, width: 14, height: 14, fill: `url(#${id}-key)`, stroke: "#334155"}, s);
        } else svg("rect", {x: 3, y: 3, width: 14, height: 14, fill: color}, s);
        el("span", {}, li, text);
      });
    }
  }
  // The chi-square curve for 3 degrees of freedom, the shaded region above the critical value, and the student's χ².
  function chiCurve(parent, id, chi, shade, heading) {
    const box = el("section", {class: "zsa-csq-graph", "aria-labelledby": id + "-h"}, parent);
    el("h3", {id: id + "-h"}, box, heading);
    const crit = model.CRITICAL[3], xMax = 16, yMax = 0.25, off = chi > xMax;
    const desc = (off ? t("Chi-square curve for 3 degrees of freedom. χ² = {chi} is far to the right of the critical value, {crit}, off the end of the graph.", {chi: f1(chi), crit})
      : chi < crit ? t("Chi-square curve for 3 degrees of freedom. χ² = {chi} is to the left of the critical value, {crit}, where values from chance alone are common.", {chi: f2(chi), crit})
        : t("Chi-square curve for 3 degrees of freedom. χ² = {chi} is to the right of the critical value, {crit}.", {chi: f2(chi), crit}));
    const f = frame(box, id, {xMax, yMax, xTicks: [0, 2, 4, 6, 8, 10, 12, 14, 16], yTicks: [0, 0.05, 0.1, 0.15, 0.2, 0.25], yFmt: v => v.toFixed(2),
      xLabel: t("χ² value"), yLabel: t("Probability density"), title: desc});
    const pts = [];
    for (let x = 0.02; x <= xMax + 1e-9; x += 0.1) pts.push([f.X(x), f.Y(model.chiDensity(x, 3))]);
    if (shade) {
      const tail = pts.filter(p => p[0] >= f.X(crit));
      svg("path", {d: `M${f.X(crit)} ${f.Y(0)}L${f.X(crit)} ${f.Y(model.chiDensity(crit, 3))}` + tail.map(p => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("") + `L${f.X(xMax)} ${f.Y(0)}Z`, fill: "#fecaca", stroke: "none"}, f.pic);
      svg("path", {d: `M${f.X(crit)} ${f.TOP}V${f.Y(0)}`, stroke: "#b91c1c", "stroke-width": 2, "stroke-dasharray": "6 4"}, f.pic);
      label(f.pic, f.X(crit) + 6, f.TOP + 14, t("Critical value {v}", {v: crit}), {fill: "#991b1b", class: "zsa-csq-axis"});
      label(f.pic, f.X(12), f.Y(0.03), t("Reject: 5% of chance results"), {"text-anchor": "middle", fill: "#991b1b", class: "zsa-csq-axis"});
    }
    svg("path", {d: pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(""), stroke: "#1e3a8a", "stroke-width": 2.4, fill: "none"}, f.pic);
    if (chi !== null) {
      if (off) {
        svg("path", {d: `M${f.X(xMax) - 70} ${f.Y(0.15)}H${f.X(xMax) - 6}M${f.X(xMax) - 16} ${f.Y(0.15) - 8}L${f.X(xMax) - 6} ${f.Y(0.15)}L${f.X(xMax) - 16} ${f.Y(0.15) + 8}`, stroke: "#0f766e", "stroke-width": 3, fill: "none"}, f.pic);
        label(f.pic, f.X(xMax) - 6, f.Y(0.15) - 14, t("χ² = {v}, far off the scale", {v: f1(chi)}), {"text-anchor": "end", fill: "#0f766e", class: "zsa-csq-axis", "font-weight": 700});
      } else {
        svg("path", {d: `M${f.X(chi)} ${f.TOP + 24}V${f.Y(0)}`, stroke: "#0f766e", "stroke-width": 3}, f.pic);
        svg("circle", {cx: f.X(chi), cy: f.Y(model.chiDensity(chi, 3)), r: 6, fill: "#0f766e", stroke: "#ffffff", "stroke-width": 2}, f.pic);
        label(f.pic, f.X(chi) + (chi > 11 ? -6 : 6), f.TOP + 34, t("Your χ² = {v}", {v: f2(chi)}), {"text-anchor": chi > 11 ? "end" : "start", fill: "#0f766e", class: "zsa-csq-axis", "font-weight": 700});
      }
    }
    el("p", {class: "zsa-csq-small"}, box, desc);
  }
  // The 4 × 4 Punnett square for RrSusu × RrSusu, each box with its kernel.
  function punnett(parent) {
    const box = el("section", {class: "zsa-csq-graph", "aria-labelledby": "zsa-csq-punnett-h"}, parent);
    el("h3", {id: "zsa-csq-punnett-h"}, box, t("Punnett square: RrSusu × RrSusu"));
    const G = ["R Su", "R su", "r Su", "r su"], S = 62, O = 70;
    const pic = svg("svg", {viewBox: `0 0 ${O + 4 * S + 10} ${O + 4 * S + 10}`, class: "zsa-csq-punnett", role: "img", "aria-labelledby": "zsa-csq-punnett-title"}, box);
    svg("title", {id: "zsa-csq-punnett-title"}, pic, t("Each parent makes four kinds of gametes. Of the 16 boxes, 9 give purple, smooth kernels, 3 purple, wrinkled, 3 yellow, smooth and 1 yellow, wrinkled."));
    G.forEach((g, i) => {
      label(pic, O + S * i + S / 2, O - 14, g, {"text-anchor": "middle", class: "zsa-csq-svgsmall", "font-weight": 700});
      label(pic, O - 10, O + S * i + S / 2 + 5, g, {"text-anchor": "end", class: "zsa-csq-svgsmall", "font-weight": 700});
    });
    G.forEach((a, i) => G.forEach((b, j) => {
      const purple = a[0] === "R" || b[0] === "R", smooth = a.includes("Su") || b.includes("Su");
      const cls = (purple ? "P" : "Y") + (smooth ? "S" : "W");
      svg("rect", {x: O + S * j, y: O + S * i, width: S, height: S, fill: "#ffffff", stroke: "#94a3b8"}, pic);
      kernel(pic, O + S * j + S * 0.3, O + S * i + S * 0.16, S * 0.4, S * 0.5, cls, 0);
    }));
    const counts = el("ul", {class: "zsa-csq-legendlist"}, box);
    [["PS", 9], ["PW", 3], ["YS", 3], ["YW", 1]].forEach(([cls, n]) => {
      const li = el("li", {}, counts);
      const s = svg("svg", {viewBox: "0 0 20 24", width: 18, height: 22, "aria-hidden": "true"}, li);
      kernel(s, 2, 2, 16, 20, cls, 0);
      el("span", {}, li, t("{kind}: {n} of 16", {kind: t(CORN_NAMES[cls]), n}));
    });
  }

  // ---- Bench 2: the fly cross ----
  // A vial of offspring on the left and four sorting dishes on the right. Sorting sends flies along arcs into the
  // dishes while the dish counts climb.
  const DISHES = {ww: [330, 140], mm: [570, 140], wm: [330, 335], mw: [570, 335]};
  const kindOf = (genes, cls) => ({body: genes[0] === "b" ? cls[0] : "w", wings: genes[1] === "vg" ? cls[1] : genes[0] === "vg" ? cls[0] : "w",
    eye: genes.includes("cn") ? (cls[genes.indexOf("cn")] === "m" ? "cn" : "w") : genes.includes("pr") ? (cls[genes.indexOf("pr")] === "m" ? "pr" : "w") : "w"});
  function seeded(salt) { return model.random((seed ^ salt) >>> 0); }
  function flyTitle(x, done) {
    if (!done) return t("A vial of {N} test cross offspring, not sorted yet.", {N: x.N});
    return t("The sorted offspring: {a}, {na}; {b}, {nb}; {c}, {nc}; {d}, {nd}.", {a: flyName(x.genes, "ww"), na: x.counts.ww, b: flyName(x.genes, "mm"), nb: x.counts.mm,
      c: flyName(x.genes, "wm"), nc: x.counts.wm, d: flyName(x.genes, "mw"), nd: x.counts.mw});
  }
  function drawFlyScene(box, x, done, which) {
    const small = phone.matches;
    const {pic, defs} = sceneSvg(box, "zsa-csq-" + which, flyTitle(x, done), 0, small ? "26 50 664 436" : null);
    gradient(defs, "zsa-csq-lab-g", [[0, "#e0f2fe"], [1, "#f8fafc"]]);
    gradient(defs, "zsa-csq-glass-g", [[0, "#ffffff", 0.55], [0.5, "#e2e8f0", 0.2], [1, "#ffffff", 0.55]], 1, 0);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#zsa-csq-lab-g)"}, pic);
    svg("rect", {x: 0, y: 430, width: 760, height: small ? 60 : 40, fill: "#cbd5e1"}, pic);
    // The vial: glass, food at the bottom and a foam plug.
    svg("rect", {x: 50, y: 92, width: 120, height: 330, rx: 18, fill: "#ffffff", "fill-opacity": 0.4, stroke: "#94a3b8", "stroke-width": 2}, pic);
    svg("rect", {x: 54, y: 352, width: 112, height: 66, rx: 14, fill: "#a16207", opacity: 0.85}, pic);
    svg("rect", {x: 44, y: 66, width: 132, height: 38, rx: 10, fill: "#fef9c3", stroke: "#ca8a04"}, pic);
    const vial = t("Offspring vial"), cut = vial.lastIndexOf(" ");
    (small ? [vial.slice(0, cut), vial.slice(cut + 1)] : [vial]).forEach((text, i) => label(pic, 110, small ? 448 + i * 25 : 452, text, {"text-anchor": "middle", class: "zsa-csq-svgfit", "font-weight": 700}));
    const rand = seeded(0x51f7 + which.length), left = done ? 0 : 26, classes = ["ww", "mm", "wm", "mw"];
    const share = classes.map(c => x.counts[c] / x.N);
    const pickClass = r => { let acc = 0; for (let i = 0; i < 4; i++) { acc += share[i]; if (r < acc) return classes[i]; } return "mm"; };
    const inVial = [];
    for (let i = 0; i < left; i++) {
      const k = kindOf(x.genes, pickClass(rand()));
      inVial.push(fly(pic, 72 + rand() * 76, 128 + rand() * 210, 1.05, k.body, k.wings, k.eye, Math.round(rand() * 360)));
    }
    svg("rect", {x: 50, y: 92, width: 120, height: 330, rx: 18, fill: "url(#zsa-csq-glass-g)", "pointer-events": "none"}, pic);
    // The dishes.
    const shows = {}, numbers = {};
    classes.forEach(c => {
      const [cx, cy] = DISHES[c], k = kindOf(x.genes, c), parental = c === "ww" || c === "mm";
      svg("ellipse", {cx, cy, rx: 104, ry: 70, fill: "#ffffff", stroke: "#94a3b8", "stroke-width": 2}, pic);
      svg("ellipse", {cx, cy, rx: 94, ry: 61, fill: parental ? "#f0fdfa" : "#fff7ed", stroke: "#cbd5e1"}, pic);
      const g = svg("g", {}, pic), list = [], heap = Math.max(1, Math.round(60 * share[classes.indexOf(c)]));
      const r2 = seeded(0x9e37 + c.charCodeAt(0) * 7 + c.charCodeAt(1));
      for (let i = 0; i < heap; i++) {
        const a = r2() * Math.PI * 2, rr = Math.sqrt(r2());
        const node = fly(g, cx - 22 + Math.cos(a) * rr * 62, cy + Math.sin(a) * rr * 40, 0.72, k.body, k.wings, k.eye, Math.round(r2() * 360));
        if (!done) node.setAttribute("visibility", "hidden");
        list.push(node);
      }
      fly(pic, cx + 70, cy - 34, 1.4, k.body, k.wings, k.eye, 0);
      const words = flyName(x.genes, c).split(", ");
      label(pic, cx, cy + (small ? 90 : 84), words[0] + ",", {"text-anchor": "middle", class: "zsa-csq-svgsmall"});
      label(pic, cx, cy + (small ? 116 : 104), words[1], {"text-anchor": "middle", class: "zsa-csq-svgsmall"});
      svg("rect", {x: cx + 38, y: cy + 22, width: 62, height: 30, rx: 7, fill: "#0f172a"}, pic);
      numbers[c] = svg("text", {x: cx + 94, y: cy + 44, "text-anchor": "end", class: "zsa-csq-lcdsmall", fill: "#86efac", "aria-hidden": "true"}, pic, done ? String(x.counts[c]) : "0");
      shows[c] = list;
    });
    if (!sorting || sorting.which !== which) return;
    // The sort: about four seconds, with eight flies in the air at a time.
    const SECONDS = 4, sprites = [];
    for (let i = 0; i < 8; i++) {
      const c = classes[i % 4], k = kindOf(x.genes, c);
      sprites.push({c, node: fly(pic, 110, 80, 1, k.body, k.wings, k.eye, 0), off: i / 8});
    }
    anim = {node: pic, step(dt) {
      const s = sorting;
      if (!s) return false;
      s.p = Math.min(1, s.p + dt * pace() / SECONDS);
      classes.forEach(c => {
        numbers[c].textContent = String(Math.round(x.counts[c] * s.p));
        const n = Math.round(shows[c].length * s.p);
        shows[c].forEach((node, i) => node.setAttribute("visibility", i < n ? "visible" : "hidden"));
      });
      inVial.forEach((node, i) => node.setAttribute("visibility", i < Math.round(inVial.length * (1 - s.p)) ? "visible" : "hidden"));
      sprites.forEach(sp => {
        const u = (s.p * 6 + sp.off) % 1, [tx, ty] = DISHES[sp.c];
        const px = 110 + (tx - 110) * u, py = (1 - u) * (1 - u) * 70 + 2 * u * (1 - u) * 10 + u * u * ty;
        sp.node.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${Math.round(u * 40 - 20)}) scale(1)`);
        sp.node.setAttribute("visibility", s.p < 1 ? "visible" : "hidden");
      });
      if (s.p < 1) return true;
      finishSorting();
      return false;
    }};
    startLoop();
  }
  function startSorting(which) {
    if (busy()) return;
    sorting = {which, p: 0};
    if (reduced()) { finishSorting(); showScene("sort"); return; }
    drawBench("sort");
    showScene("sort");
    announce(t("Sorting the flies."));
  }
  function finishSorting(quiet) {
    const which = sorting && sorting.which;
    sorting = null;
    if (which === "flies") sorted = true;
    if (which === "map") mapped = true;
    if (quiet) return;
    drawResult("sort");
    if (which === "flies") {
      const x = run.flies.bvg;
      announce(t("Sorted {N} flies.", {N: x.N}) + " " + flyTitle(x, true));
    } else announce(t("Sorted crosses 2 and 3. Their recombination frequencies are in the table."));
  }
  function flyTable(parent) {
    const s = model.flySteps(run), x = run.flies.bvg, showE = ok(checks.expect), showType = ok(checks.parental);
    const head = [t("Kind of offspring"), t("Observed (O)"), t("Expected (E)"), t("(O − E)² ÷ E")].concat(showType ? [t("Type")] : []);
    const rows = model.CLASSES.map((c, i) => ({cells: [flyName(x.genes, c), sorted ? String(x.counts[c]) : "", showE ? f0(s.E) : "", showE && sorted ? f1(s.rows[i].part) : ""]
      .concat(showType ? [i < 2 ? t("Parental") : t("Recombinant")] : [])}));
    rows.push({total: true, cells: [t("Total"), sorted ? String(x.N) : "", showE ? String(x.N) : "", showE && sorted ? t("χ² = {v}", {v: s.chiText}) : ""].concat(showType ? [""] : [])});
    table(parent, "zsa-csq-flytable", t("Test cross offspring and the chi-square test for 1:1:1:1"), head, rows);
  }

  // ---- Bench 3: the gene map ----
  // Chromosome 2 at the top: the genes sit in a tray until the order is found, then take their places with the
  // distances between them. Below, the crossover viewer: the F1 mother's two copies of chromosome 2 (one from each of her
  // parents), the crossovers chosen, and the egg they give.
  const VIEW = {b: 160, cn: 160 + 240 * 9 / 9.5, vg: 640};
  const VIEW_NAMES = {none: w("No crossover"), r1: w("Between b and cn"), r2: w("Between cn and vg"), both: w("Two crossovers")};
  function egg() {
    // Which copy each gene comes from: "w" (the gray, normal-winged grandparent's copy) or "m" (the black, vestigial one's).
    const x1 = viewer === "r1" || viewer === "both", x2 = viewer === "r2" || viewer === "both";
    const b = "w", cn = x1 ? "m" : "w", vg = (x1 !== x2) ? "m" : "w";
    return {b, cn, vg, x1, x2};
  }
  const ALLELE = {b: {w: "b+", m: "b"}, cn: {w: "cn+", m: "cn"}, vg: {w: "vg+", m: "vg"}};
  function eggText() {
    const e = egg(), alleles = ["b", "cn", "vg"].map(g => ALLELE[g][e[g]]).join(" ");
    const traits = cap(t(TRAITS.b[e.b])) + ", " + t(TRAITS.cn[e.cn]) + ", " + t(TRAITS.vg[e.vg]);
    const type = e.b === e.vg ? t("parental for b and vg") : t("recombinant for b and vg");
    return t("Egg: {alleles}. With the father's b cn vg, the fly has {traits}: {type}.", {alleles, traits: traits.toLowerCase(), type});
  }
  function mapTitle() {
    const m = model.mapSteps(run);
    const base = ok(checks.order) ? t("Chromosome 2 with b, cn and vg in order: b, {bc} map units, cn, {cv} map units, vg.", {bc: m.bc, cv: m.cv})
      : t("Chromosome 2 with three genes, b, cn and vg, not yet placed.");
    return base + " " + eggText();
  }
  function drawMapScene(box) {
    const {pic, defs} = sceneSvg(box, "zsa-csq-map", mapTitle(), 500);
    gradient(defs, "zsa-csq-map-g", [[0, "#f8fafc"], [1, "#e2e8f0"]]);
    gradient(defs, "zsa-csq-chrom-g", [[0, "#cbd5e1"], [0.5, "#f1f5f9"], [1, "#94a3b8"]]);
    svg("rect", {x: 0, y: 0, width: 760, height: 500, fill: "url(#zsa-csq-map-g)"}, pic);
    label(pic, 30, 34, t("Chromosome 2"), {class: "zsa-csq-svgsmall", "font-weight": 700});
    svg("rect", {x: 30, y: 52, width: 700, height: 34, rx: 17, fill: "url(#zsa-csq-chrom-g)", stroke: "#475569", "stroke-width": 1.5}, pic);
    [90, 150, 230, 300, 420, 470, 560, 640, 690].forEach((x, i) => svg("rect", {x, y: 53, width: i % 2 ? 10 : 18, height: 32, fill: "#64748b", opacity: 0.35}, pic));
    const m = model.mapSteps(run);
    if (ok(checks.order)) {
      const k = 520 / (Number(m.bc) + Number(m.cv)), xb = 120, xc = xb + Number(m.bc) * k, xv = xc + Number(m.cv) * k;
      [["b", xb], ["cn", xc], ["vg", xv]].forEach(([g, x]) => {
        svg("path", {d: `M${x} 46V92`, stroke: "#0f172a", "stroke-width": 3}, pic);
        label(pic, x, 112, g, {"text-anchor": "middle", class: "zsa-csq-gene"});
      });
      const brace = (a, b, y, text) => {
        svg("path", {d: `M${a} ${y - 6}V${y}H${b}V${y - 6}`, stroke: "#0f766e", "stroke-width": 2, fill: "none"}, pic);
        label(pic, (a + b) / 2, y + 16, text, {"text-anchor": "middle", fill: "#0f766e", class: "zsa-csq-svgsmall"});
      };
      brace(xb, xc, 132, t("{v} map units", {v: m.bc}));
      brace(xc, xv, 132, t("{v} map units", {v: m.cv}));
      if (ok(checks.double)) brace(xb, xv, 170, t("b to vg cross: {v} map units", {v: m.bv}));
    } else {
      label(pic, 380, 118, t("Place the genes: b, cn and vg"), {"text-anchor": "middle", class: "zsa-csq-svgsmall"});
      ["b", "cn", "vg"].forEach((g, i) => {
        svg("rect", {x: 300 + i * 60, y: 128, width: 44, height: 30, rx: 8, fill: "#ffffff", stroke: "#475569"}, pic);
        label(pic, 322 + i * 60, 149, g, {"text-anchor": "middle", class: "zsa-csq-gene"});
      });
    }
    // The crossover viewer.
    const top = 222;
    svg("rect", {x: 16, y: top - 30, width: 728, height: 296, rx: 14, fill: "#ffffff", stroke: "#cbd5e1"}, pic);
    label(pic, 32, top - 8, t("Crossover viewer: the F1 mother's two copies of chromosome 2"), {class: "zsa-csq-svgsmall", "font-weight": 700});
    const e = egg(), COPY = {w: "#f59e0b", m: "#2563eb"};
    const chrom = (y, color, alleles) => {
      svg("rect", {x: 110, y, width: 580, height: 22, rx: 11, fill: color, opacity: 0.85}, pic);
      ["b", "cn", "vg"].forEach(g => {
        svg("path", {d: `M${VIEW[g]} ${y - 3}V${y + 25}`, stroke: "#0f172a", "stroke-width": 2}, pic);
        label(pic, VIEW[g], y - 6, alleles[g], {"text-anchor": "middle", class: "zsa-csq-svgsmall", "font-weight": 700});
      });
    };
    label(pic, 112, top + 57, t("From the gray parent"), {class: "zsa-csq-svgtiny"});
    chrom(top + 18, COPY.w, {b: "b+", cn: "cn+", vg: "vg+"});
    label(pic, 112, top + 121, t("From the black parent"), {class: "zsa-csq-svgtiny"});
    chrom(top + 82, COPY.m, {b: "b", cn: "cn", vg: "vg"});
    const cross = x => {
      svg("path", {d: `M${x - 22} ${top + 30}L${x + 22} ${top + 94}M${x + 22} ${top + 30}L${x - 22} ${top + 94}`, stroke: "#dc2626", "stroke-width": 4, "stroke-linecap": "round"}, pic);
    };
    const c1 = (VIEW.b + VIEW.cn) / 2, c2 = (VIEW.cn + VIEW.vg) / 2;
    if (e.x1) cross(c1);
    if (e.x2) cross(c2);
    // The egg's copy: pieces from each parent's copy, switching at each crossover.
    const y = top + 168, cuts = [110].concat(e.x1 ? [c1] : []).concat(e.x2 ? [c2] : []).concat([690]);
    label(pic, 100, y + 16, t("Egg"), {"text-anchor": "end", class: "zsa-csq-svgsmall", "font-weight": 700});
    let from = "w";
    for (let i = 0; i < cuts.length - 1; i++) {
      svg("rect", {x: cuts[i], y, width: cuts[i + 1] - cuts[i], height: 22, rx: i === 0 || i === cuts.length - 2 ? 11 : 0, fill: COPY[from], opacity: 0.85}, pic);
      from = from === "w" ? "m" : "w";
    }
    ["b", "cn", "vg"].forEach(g => {
      svg("path", {d: `M${VIEW[g]} ${y - 3}V${y + 25}`, stroke: "#0f172a", "stroke-width": 2}, pic);
      label(pic, VIEW[g], y + 42, ALLELE[g][e[g]], {"text-anchor": "middle", class: "zsa-csq-svgsmall", "font-weight": 700});
    });
    fly(pic, 712, y - 30, 2, e.b, e.vg, e.cn === "m" ? "cn" : "w", 0);
    const words = e.b === e.vg ? t("Parental for b and vg") : t("Recombinant for b and vg");
    label(pic, 380, y + 72, words, {"text-anchor": "middle", class: "zsa-csq-svgsmall", fill: e.b === e.vg ? "#0f766e" : "#c2410c", "font-weight": 700});
  }
  function viewerControls(parent) {
    const g = el("div", {class: "zsa-csq-toggle", role: "group", "aria-labelledby": "zsa-csq-viewlabel"}, parent);
    el("p", {class: "zsa-csq-legend", id: "zsa-csq-viewlabel"}, g, t("Crossovers in the egg"));
    ["none", "r1", "r2", "both"].forEach(v => button(t(VIEW_NAMES[v]), null, {"aria-pressed": viewer === v ? "true" : "false", class: "zsa-btn zsa-csq-togglebtn", "data-zsa-key": "view:" + v}, g, () => {
      viewer = v; drawBench("view:" + v); announce(eggText());
    }));
    el("p", {class: "zsa-csq-readout", id: "zsa-csq-read-egg"}, parent, eggText());
  }
  function crossTable(parent) {
    const m = model.mapSteps(run), F = run.flies;
    const row = key => {
      const x = F[key], shown = key === "bvg" ? sorted : mapped;
      return {cells: [t(CROSS_NAMES[key]), shown ? String(x.N) : "", shown ? String(x.counts.ww + x.counts.mm) : "", shown ? String(x.rec) : "",
        shown ? t("{v}%", {v: f1(x.rf)}) : key === "bvg" ? t("Sort in part 2") : ""]};
    };
    table(parent, "zsa-csq-crosstable", t("Three test crosses and their recombination frequencies"),
      [t("Cross"), t("Offspring"), t("Parental types"), t("Recombinant types"), t("Recombination frequency")], ["bvg", "bcn", "cnvg"].map(row));
    if (sorted && mapped) el("p", {class: "zsa-csq-small", id: "zsa-csq-read-map"}, parent, t("b to cn: {bc} map units. cn to vg: {cv} map units. b to vg: {bv} map units.", {bc: m.bc, cv: m.cv, bv: m.bv}));
  }

  // ---- The bench ----
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    anim = null;
    el("h2", {class: "zsa-csq-benchtitle"}, bench, part === 4 ? t("Your results") : part === 3 ? t("Gene map and crossover viewer") : part === 2 ? t("Fly test cross") : t("F2 ear of corn"));
    if (part === 1) {
      const box = el("div", {class: "zsa-csq-scenebox"}, bench);
      drawEarScene(el("div", {id: "zsa-csq-scenebox"}, box));
      earReadout(box);
      earControls(box);
      earTable(bench);
      if (counted) barChart(bench, "zsa-csq-earbars", model.CORN.map(c => t(CORN_NAMES[c])), run.ear.counts, ok(checks.expected) ? run.ear.expected : null,
        t("Graph: kernel counts"), t("Kind of kernel"));
      if (ok(checks.chi)) chiCurve(bench, "zsa-csq-earcurve", run.ear.chi, ok(checks.df), t("Graph: where your χ² falls"));
      if (ok(checks.ratio)) punnett(bench);
    } else if (part === 2) {
      const box = el("div", {class: "zsa-csq-scenebox"}, bench);
      drawFlyScene(el("div", {id: "zsa-csq-scenebox"}, box), run.flies.bvg, sorted, "flies");
      el("p", {class: "zsa-csq-readout", id: "zsa-csq-read-flies"}, box, sorted ? t("Sorted: {N} offspring in four dishes.", {N: run.flies.bvg.N}) : t("Not sorted yet: {N} offspring in the vial.", {N: run.flies.bvg.N}));
      const row = el("div", {class: "zsa-csq-row zsa-csq-controls"}, box);
      runButton(t("Sort the flies"), "sort", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "sort", disabled: busy() || sorted}, row, () => startSorting("flies"));
      flyTable(bench);
      if (sorted) barChart(bench, "zsa-csq-flybars", model.CLASSES.map(c => flyName(run.flies.bvg.genes, c)), model.CLASSES.map(c => run.flies.bvg.counts[c]),
        ok(checks.expect) ? [1, 2, 3, 4].map(() => run.flies.bvg.N / 4) : null, t("Graph: offspring counts"), t("Kind of offspring"));
      if (sorted && ok(checks.expect)) chiCurve(bench, "zsa-csq-flycurve", model.flySteps(run).chi, true, t("Graph: where χ² falls"));
    } else if (part === 3) {
      const box = el("div", {class: "zsa-csq-scenebox"}, bench);
      drawMapScene(el("div", {id: "zsa-csq-scenebox"}, box));
      viewerControls(box);
      const row = el("div", {class: "zsa-csq-row zsa-csq-controls"}, box);
      runButton(t("Sort crosses 2 and 3"), "sort", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "sort", disabled: busy() || mapped}, row, () => startSorting("map"));
      if (sorting && sorting.which === "map" || mapped) {
        const pair = el("div", {class: "zsa-csq-pair"}, bench);
        drawFlyScene(el("div", {class: "zsa-csq-mini"}, pair), run.flies.bcn, mapped, "map");
        if (mapped) drawFlyScene(el("div", {class: "zsa-csq-mini"}, pair), run.flies.cnvg, true, "map2");
      }
      crossTable(bench);
    } else {
      if (!counted && !sorted) el("p", {class: "zsa-csq-small"}, bench, t("Count the ear in part 1 and sort the flies in part 2 to see your results here."));
      if (counted && ok(checks.chi)) chiCurve(bench, "zsa-csq-earcurve", run.ear.chi, true, t("Part 1: the corn ear's χ²"));
      if (sorted) { flyTable(bench); chiCurve(bench, "zsa-csq-flycurve", model.flySteps(run).chi, true, t("Part 2: the fly cross's χ²")); }
      if (sorted && mapped) crossTable(bench);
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
    el("p", {class: "zsa-csq-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-csq-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepEar(task);
    else if (part === 2) stepFlies(task);
    else if (part === 3) stepMap(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-csq-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-csq-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-csq-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, text]) => {
      const lab = el("label", {class: "zsa-csq-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-csq-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, text);
    });
    const row = el("div", {class: "zsa-csq-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-csq-fb-" + o.id);
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  // keys[0] is the right answer unless o.right says otherwise. labels: key to [template] or literal text.
  // A label with no words outside its slots ("{chi}", "9:3:3:1") or a gene symbol ("cn") is only filled in, not looked up
  // for a translation.
  const fillIn = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k] === undefined ? m : String(values[k]));
  const choiceLabel = (text, values) => /[A-Za-z]{2}/.test(text.replace(/\{\w+\}/g, "")) && !/^(b|cn|vg|pr)$/.test(text) ? t(text, values) : fillIn(text, values);
  const ask = (parent, id, legend, keys, labels, notes, salt, after, values, right) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, choiceLabel(labels[k], values || {})]), salt), judge: v => ({ok: v === (right || keys[0]), note: [notes[v], values || {}]})});
  function stepNote(task) { if (note) el("p", {class: "zsa-csq-note", id: "zsa-csq-note"}, task, say(note)); }

  // ---- Part 1: the corn ear ----
  const RATIO_NOTES = {
    f2: w("Right. Each kernel is purple 3/4 of the time and smooth 3/4 of the time, independently: 3/4 × 3/4 = 9/16 are purple and smooth, 3/16 and 3/16 have one recessive trait, and 1/4 × 1/4 = 1/16 are yellow and wrinkled. The Punnett square shows all 16 boxes."),
    test: w("1:1:1:1 comes from a test cross, with a yellow, wrinkled (rrsusu) parent. Here both parents are RrSusu."),
    mono: w("3:1 is for one gene. With two genes there are four kinds of kernels."),
    geno: w("1:2:1 counts the genotypes for one gene. Here you count four phenotypes for two genes.")
  };
  const EXPECTED_NOTES = {
    right: w("Right. 9/16 × {N} = {e}. The other expected counts are 3/16 × {N} = {e3} and 1/16 × {N} = {e1}. The table now shows them."),
    three: w("That is 3/16 of the kernels, the expected count for each kind with one recessive trait. Purple and smooth is 9/16."),
    quarter: w("That is 1/4 of the kernels, as in a test cross. Use 9/16."),
    half: w("That is half the kernels. Purple and smooth is 9/16 of {N}.")
  };
  const CHI_NOTES = {
    right: w("Right. Add (O − E)² ÷ E for the four kinds: χ² = {chi}. The table and the graph now show it."),
    obs: w("Divide each (O − E)² by E, the expected count, not by O."),
    abs: w("Square each O − E before you divide by E."),
    sq: w("Divide each (O − E)² by its expected count, E, before you add.")
  };
  const DF_NOTES = {
    three: w("Right. Four kinds of kernels give 4 − 1 = 3 degrees of freedom, and the table gives a critical value of 7.81 at p = 0.05. The graph shades every χ² above 7.81: only 5% of ears that truly follow 9:3:3:1 land there."),
    four: w("Degrees of freedom are the number of classes minus 1: 4 − 1 = 3."),
    one: w("There are four classes here, not two. Degrees of freedom = 4 − 1 = 3."),
    two: w("Degrees of freedom = number of classes − 1 = 4 − 1 = 3.")
  };
  const DECIDE_NOTES = {
    fail: w("Right. {chi} is less than 7.81, so the difference from 9:3:3:1 is small enough to come from chance. Do not reject the null hypothesis: R and Su behave as if they assort independently."),
    reject: w("Real counts are almost never exact. Reject only when χ² is greater than the critical value, and {chi} is less than 7.81."),
    prove: w("A test that does not reject the null hypothesis supports it, but it never proves it."),
    linked: w("Purple and smooth is the most common kind in a 9:3:3:1 ratio too. Linked genes would give far too many parental kernels and a large χ².")
  };
  function stepEar(task) {
    el("p", {}, task, t("A purple, smooth F1 corn plant (RrSusu) was self-pollinated. Each kernel on its ear is one F2 offspring. Purple (R) is dominant to yellow (r), and smooth (Su) is dominant to wrinkled (su), the sweet corn allele. The two genes are on different chromosomes."));
    stepNote(task);
    if (!counted) { el("p", {class: "zsa-csq-note"}, task, t("Count the ear to open step 1.")); return; }
    const s = model.earSteps(run);
    ask(task, "ratio", t("Step 1. What ratio of purple smooth : purple wrinkled : yellow smooth : yellow wrinkled kernels do you expect?"), ["f2", "test", "mono", "geno"],
      {f2: "9:3:3:1", test: "1:1:1:1", mono: "3:1", geno: "1:2:1"}, RATIO_NOTES, 11, "expected:right");
    if (!ok(checks.ratio)) return;
    const ev = {N: s.N, e: s.eRight, e3: s.eThree, e1: String(s.L)};
    ask(task, "expected", t("Step 2. The ear has {N} kernels. How many purple, smooth kernels do you expect?", {N: s.N}), ["right", "three", "quarter", "half"],
      {right: w("{e} kernels"), three: w("{e3} kernels"), quarter: w("{e4} kernels"), half: w("{e8} kernels")}, EXPECTED_NOTES, 12, "chi:right",
      Object.assign({e4: s.eQuarter, e8: s.eHalf}, ev));
    if (!ok(checks.expected)) return;
    ask(task, "chi", t("Step 3. Use χ² = Σ (O − E)² ÷ E with your counts (O) and the expected counts (E) in the table. What is χ²?"), ["right", "obs", "abs", "sq"],
      {right: "{chi}", obs: "{obs}", abs: "{abs}", sq: "{sq}"}, CHI_NOTES, 13, "df:three", {chi: s.cRight, obs: s.cObs, abs: s.cAbs, sq: s.cSq});
    if (!ok(checks.chi)) return;
    ask(task, "df", t("Step 4. How many degrees of freedom does this test have, and what is the critical value at p = 0.05?"), ["three", "four", "one", "two"],
      {three: w("3 degrees of freedom: 7.81"), four: w("4 degrees of freedom: 9.49"), one: w("1 degree of freedom: 3.84"), two: w("2 degrees of freedom: 5.99")}, DF_NOTES, 14, "decide:fail");
    if (!ok(checks.df)) return;
    ask(task, "decide", t("Step 5. χ² = {chi}, and the critical value is 7.81. What do you conclude?", {chi: s.cRight}), ["fail", "reject", "prove", "linked"],
      {fail: w("Do not reject the null hypothesis: the counts fit 9:3:3:1, as expected if the genes assort independently"),
        reject: w("Reject the null hypothesis, because the counts are not exactly 9:3:3:1"), prove: w("The test proves that R and Su are on different chromosomes"),
        linked: w("The genes are linked, because purple, smooth kernels are the most common")}, DECIDE_NOTES, 15, "next", {chi: s.cRight});
    if (partDone(1)) nextPart(task, 2, t("A dihybrid cross gives 9:3:3:1 when the two genes assort independently, and χ² tells you whether real counts are close enough. Next, test two fruit fly genes."));
  }

  // ---- Part 2: the fly cross ----
  const EXPECT_NOTES = {
    test: w("Right. If the genes assorted independently, the F1 mother would make b+ vg+, b+ vg, b vg+ and b vg eggs equally often, so the four kinds would come 1:1:1:1, {E} of each. The table now shows χ²."),
    f2: w("9:3:3:1 needs two dihybrid parents. Here the father is black with vestigial wings (b b vg vg): a test cross."),
    mono: w("There are four kinds of offspring here: two traits at once."),
    all: w("The father gives only b and vg, so each offspring shows the alleles in its mother's egg. All four kinds can appear.")
  };
  const REJECT_NOTES = {
    reject: w("Right. {chi} is far above 7.81. Counts this far from 1:1:1:1 almost never happen by chance, so b and vg do not assort independently. They are linked on chromosome 2."),
    fail: w("Compare {chi} with 7.81. A χ² greater than the critical value means reject."),
    counted: w("A large χ² does not mean a counting mistake. It means the 1:1:1:1 hypothesis does not fit the flies."),
    sex: w("Sons and daughters show the same pattern, and b and vg are both on chromosome 2. The genes are linked to each other, not to the X.")
  };
  const PARENTAL_NOTES = {
    right: w("Right. The F1 mother got b+ vg+ from one parent and b vg from the other. Offspring with those combinations, the two largest groups, are parental types."),
    rec: w("Those are the two smallest groups. They have new combinations made by crossing over: they are recombinant types."),
    gray: w("Parental types keep a grandparent's two traits together: gray with normal wings, or black with vestigial wings."),
    none: w("Offspring like the original parents, gray with normal wings or black with vestigial wings, are parental types.")
  };
  const RF_NOTES = {
    right: w("Right. ({wm} + {mw}) ÷ {N} × 100% = {rf}%, so b and vg are about {rf} map units apart."),
    par: w("That is the share of parental types. Use the recombinants: the two smallest groups."),
    ratio: w("Divide the recombinants by all {N} offspring, not by the parental types."),
    one: w("Add both recombinant groups: {wm} + {mw}.")
  };
  function stepFlies(task) {
    el("p", {}, task, t("A gray fly with normal wings (b+ b+ vg+ vg+) was crossed with a black fly with vestigial wings (b b vg vg). Their F1 daughters (b+ b vg+ vg) were each crossed with a black, vestigial male: a test cross. Male fruit flies do not cross over, so every sperm carries b and vg."));
    stepNote(task);
    if (!sorted) { el("p", {class: "zsa-csq-note"}, task, t("Sort the flies to open step 1.")); return; }
    const s = model.flySteps(run), x = run.flies.bvg;
    ask(task, "expect", t("Step 1. If b and vg were on different chromosomes, what ratio of the four kinds of offspring would this test cross give?"), ["test", "f2", "mono", "all"],
      {test: "1:1:1:1", f2: "9:3:3:1", mono: "3:1", all: w("All gray with normal wings")}, EXPECT_NOTES, 21, "reject:reject", {E: f0(s.E)});
    if (!ok(checks.expect)) return;
    ask(task, "reject", t("Step 2. The table shows χ² = {chi} for 1:1:1:1, with 3 degrees of freedom (critical value 7.81). What does it show?", {chi: s.chiText}),
      ["reject", "fail", "counted", "sex"], {reject: w("Reject the null hypothesis: b and vg do not assort independently"), fail: w("Do not reject: the counts fit 1:1:1:1"),
        counted: w("The flies must have been sorted wrong, because χ² is too large"), sex: w("The genes must be on the X chromosome")}, REJECT_NOTES, 22, "parental:right", {chi: s.chiText});
    if (!ok(checks.reject)) return;
    const pair = (a, b) => flyName(x.genes, a) + " " + t("and") + " " + flyName(x.genes, b).toLowerCase();
    choiceSet(task, {id: "parental", answer: checks.parental, after: "rf:right", legend: t("Step 3. Which two kinds are the parental types?"),
      choices: order([["right", pair("ww", "mm")], ["rec", pair("wm", "mw")], ["gray", pair("ww", "wm")], ["none", t("There are no parental types in a test cross")]], 23),
      judge: v => ({ok: v === "right", note: [PARENTAL_NOTES[v], {}]})});
    if (!ok(checks.parental)) return;
    ask(task, "rf", t("Step 4. Use recombination frequency = recombinant offspring ÷ total offspring × 100%. How far apart are b and vg?"), ["right", "par", "ratio", "one"],
      {right: w("{rf}% ({rf} map units)"), par: w("{p}% ({p} map units)"), ratio: w("{q}% ({q} map units)"), one: w("{o}% ({o} map units)")}, RF_NOTES, 24, "next",
      {rf: s.rfRight, p: s.rfPar, q: s.rfRatio, o: s.rfOne, wm: x.counts.wm, mw: x.counts.mw, N: x.N});
    if (partDone(2)) nextPart(task, 3, t("Linked genes break the 1:1:1:1 ratio: parental types are common and recombinant types are rare. The recombination frequency measures how far apart the genes are. Next, map three genes."));
  }

  // ---- Part 3: the gene map ----
  const CLOSE_NOTES = {
    right: w("Right. The lower the recombination frequency, the closer the genes, so a crossover falls between them less often and they are more often inherited together."),
    other: w("Compare the recombination frequencies: the closest genes have the smallest one."),
    bvg: w("b and vg have the largest recombination frequency: they are the farthest apart."),
    all: w("All three are linked, but crossing over separates genes that are far apart more often than genes that are close.")
  };
  const ORDER_NOTES = {
    cn: w("Right. b and vg are {bv} map units apart, the largest distance, so they are at the two ends and cn is between them: b, {bc}, cn, {cv}, vg. The map now shows the order."),
    b: w("If b were in the middle, b to cn plus b to vg would add up to cn to vg. The largest distance, {bv}, is between b and vg, so they are at the ends."),
    vg: w("If vg were in the middle, b to vg plus vg to cn would add up to b to cn. The largest distance, {bv}, is between b and vg, so they are at the ends."),
    cant: w("Comparing the frequencies for three genes shows their order: the two genes with the largest distance are at the ends.")
  };
  const DOUBLE_NOTES = {
    double: w("Right. Two crossovers between b and vg swap the middle and then swap back, so b and vg end up in a parental combination. Those eggs hide about {gap} map units of crossing over, which is why maps are built from short distances added together."),
    count: w("Counting is not the reason: the gap shows up in every large b and vg cross. Try Two crossovers in the viewer."),
    block: w("Crossovers happen on both sides of cn. Try Two crossovers in the viewer and look at b and vg."),
    far: w("Genes far apart cross over more often, not less. Try Two crossovers in the viewer and look at b and vg.")
  };
  function stepMap(task) {
    el("p", {}, task, t("Two more test crosses, made the same way, follow b with cinnabar eyes (cn) and cn with vg. Sort them, then use the three recombination frequencies to map chromosome 2. The crossover viewer shows how a crossover makes a recombinant egg."));
    stepNote(task);
    if (!sorted || !mapped) { el("p", {class: "zsa-csq-note"}, task, sorted ? t("Sort crosses 2 and 3 to open step 1.") : t("Sort the flies in part 2 and crosses 2 and 3 here to open step 1.")); return; }
    const m = model.mapSteps(run), v = {bc: m.bc, cv: m.cv, bv: m.bv, sum: m.sum, gap: m.gap};
    const other = m.closest === "bcn" ? "cnvg" : "bcn";
    choiceSet(task, {id: "close", answer: checks.close, after: "order:cn", legend: t("Step 1. Which two genes are most often inherited together?"),
      choices: order([["bcn", t("b and cn ({bc} map units)", v)], ["cnvg", t("cn and vg ({cv} map units)", v)], ["bvg", t("b and vg ({bv} map units)", v)],
        ["all", t("All three pairs equally, because they are on the same chromosome")]], 31),
      judge: k => ({ok: k === m.closest, note: [k === m.closest ? CLOSE_NOTES.right : k === other ? CLOSE_NOTES.other : CLOSE_NOTES[k], v]})});
    if (!ok(checks.close)) return;
    ask(task, "order", t("Step 2. Which gene lies between the other two?"), ["cn", "b", "vg", "cant"],
      {cn: "cn", b: "b", vg: "vg", cant: w("You cannot tell from recombination frequencies")}, ORDER_NOTES, 32, "double:double", v);
    if (!ok(checks.order)) return;
    ask(task, "double", t("Step 3. b to cn plus cn to vg is {sum} map units, but the b and vg cross gave only {bv}. Use the crossover viewer. Why is the b and vg cross lower?", v),
      ["double", "count", "block", "far"], {double: w("Some eggs had two crossovers, one on each side of cn. They look parental for b and vg, so they were not counted as recombinants"),
        count: w("The b and vg flies were sorted wrong"), block: w("The cn gene stops crossovers next to it"), far: w("Genes far apart cross over less often")}, DOUBLE_NOTES, 33, "next", v);
    if (partDone(3)) nextPart(task, 4, t("Recombination frequencies add up along a chromosome, so three test crosses give the order of the genes and the distances between them. Next, explain what your data show."));
  }

  // ---- Part 4: claim, evidence and reasoning ----
  function spec() {
    const s = model.flySteps(run), e = model.earSteps(run), par = f1(100 - Number(s.rfRight));
    return {
      claim: {text: w("The genes for body color (b) and wing shape (vg) {linked}, about {dist} map units apart."), fixed: {},
        blanks: {linked: [["linked", w("are linked on the same chromosome")], ["indep", w("assort independently")], ["sex", w("are on the X chromosome")]],
          dist: [["right", s.rfRight], ["par", par], ["half", "50.0"]]}},
      evidence: {text: w("In the fly test cross, χ² for 1:1:1:1 was {chi}, far above the critical value of {crit}, and {par}% of the offspring were parental types."),
        fixed: {},
        blanks: {chi: [["right", s.chiText], ["corn", e.cRight], ["crit", "7.81"]], crit: [["right", "7.81"], ["four", "9.49"], ["one", "3.84"]],
          par: [["right", par], ["half", "50.0"], ["rf", s.rfRight]]}},
      reasoning: {text: w("Genes close together on one chromosome are usually inherited {inherit}, because a crossover falls between them {rare}. The corn genes R and Su {corn}, so their kernels fit 9:3:3:1."),
        fixed: {},
        blanks: {inherit: [["together", w("together")], ["apart", w("separately")], ["even", w("in a 1:1:1:1 ratio")]],
          rare: [["rarely", w("rarely")], ["often", w("often")], ["never", w("never")]],
          corn: [["indep", w("assort independently")], ["linked", w("are linked")], ["sex", w("are on the X chromosome")]]},
        right: {inherit: "together", rare: "rarely", corn: "indep"}}
    };
  }
  const BLANK_NAMES = {linked: w("Word bank: how the genes are inherited"), dist: w("Word bank: the distance"), chi: w("Word bank: χ² for the flies"),
    crit: w("Word bank: the critical value"), par: w("Word bank: parental types"), inherit: w("Word bank: how close genes are inherited"),
    rare: w("Word bank: how often a crossover falls between them"), corn: w("Word bank: the corn genes")};
  const literal = (name, text) => /^[0-9]/.test(text);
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
  const REASON_NOTES = {inherit: w("Linked genes stay together unless a crossover falls between them."),
    rare: w("Close genes have a low recombination frequency: a crossover falls between them rarely."),
    corn: w("Use your part 1 χ² test: the corn kernels fit 9:3:3:1.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["linked", "dist"])) res.claim = {ok: false, text: w("Fill every blank in the claim.")};
    else if (p.linked !== "linked") res.claim = {ok: false, text: w("Use your part 2 χ² test: b and vg did not assort independently, and they are on chromosome 2.")};
    else res.claim = p.dist === "right" ? {ok: true} : {ok: false, text: w("Use your answer to part 2, step 4: the recombination frequency.")};
    if (missing(["chi", "crit", "par"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else if (p.chi !== "right") res.evidence = {ok: false, text: w("Use the χ² from your part 2 table.")};
    else if (p.crit !== "right") res.evidence = {ok: false, text: w("Three degrees of freedom give a critical value of 7.81.")};
    else res.evidence = p.par === "right" ? {ok: true} : {ok: false, text: w("Parental types are the two largest groups: 100% minus the recombinants.")};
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
    const box = el("section", {class: "zsa-csq-builder", "aria-labelledby": "zsa-csq-cer-title"}, parent);
    el("h3", {id: "zsa-csq-cer-title"}, box, t("Are the genes for body color and wing shape linked, and how do you know?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-csq-cer"}, box);
      const h = el("p", {class: "zsa-csq-cer-head"}, sec);
      el("span", {class: "zsa-csq-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-csq-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-csq-cer-mark zsa-csq-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-csq-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, literal(name, text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-csq", legend: t(BLANK_NAMES[name]), name: "zsa-csq-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-csq-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-csq-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your tables, graphs and answers from parts 1 to 3."));
    if (!counted || !sorted) el("p", {class: "zsa-csq-note"}, task, t("Count the ear in part 1 and sort the flies in part 2 first, so the bench shows your results."));
    builder(task);
    if (!partDone(4)) return;
    const box = el("div", {class: "zsa-csq-done"}, task);
    el("p", {}, box, t("Genes on different chromosomes assort independently and give 9:3:3:1 or 1:1:1:1. Genes close together on one chromosome are linked: parental types outnumber recombinants, χ² rejects independent assortment, and the recombination frequency gives the map distance."));
    el("p", {class: "zsa-csq-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-csq", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-csq-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Chi-Square Genetics Lab")], [t("Run number (seed)"), String(seed)]];
    const e = model.earSteps(run);
    if (counted) {
      rows.push([t("Corn ear counts (purple smooth, purple wrinkled, yellow smooth, yellow wrinkled)"), e.counts.join(", ")]);
      if (ok(checks.expected)) rows.push([t("Expected for 9:3:3:1"), e.expected.map(f0).join(", ")]);
      if (ok(checks.chi)) rows.push([t("χ² for the corn ear"), e.cRight]);
    }
    if (sorted) {
      const x = run.flies.bvg, s = model.flySteps(run);
      rows.push([t("Fly test cross (gray normal, black vestigial, gray vestigial, black normal)"), model.CLASSES.map(c => x.counts[c]).join(", ")]);
      if (ok(checks.expect)) rows.push([t("χ² for the fly cross"), s.chiText]);
      if (ok(checks.rf)) rows.push([t("Recombination frequency, b and vg"), t("{v}%", {v: s.rfRight})]);
    }
    if (mapped) {
      const m = model.mapSteps(run);
      rows.push([t("Recombination frequency, b and cn"), t("{v}%", {v: m.bc})]);
      rows.push([t("Recombination frequency, cn and vg"), t("{v}%", {v: m.cv})]);
      if (ok(checks.order)) rows.push([t("Gene order"), "b, cn, vg"]);
    }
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
    if (counting) finishCounting(true);
    if (sorting) finishSorting(true);
  }
  function render() { drawBar(); drawTrack(); drawBench(); drawTask(); }
  phone.addEventListener("change", () => drawBench());
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-csq-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-csq:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away. The Lab check asks about a corn test cross
  // ear and a fly cross for b and purple eyes (pr), which the page's steps do not check.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's part. Counts
  // and answers already made in that run are kept. Nothing is counted or sorted, and no answer is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    finishAll();
    part = s.part || 1;
    note = null;
    render();
  }
  root.addEventListener("zsa-csq:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
