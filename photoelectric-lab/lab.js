(function () {
  "use strict";
  // Photoelectric Effect Lab: the page. A lamp of one wavelength (200 to 700 nm) and one brightness (1 to 5) shines on
  // a metal plate in a vacuum phototube. An electron counter shows how many electrons leave each second, and a speed
  // bar shows how fast each one moves.
  //   Part 1, Brightness and color: bright red, dim violet and bright violet light on potassium, recorded as trials.
  //   Part 2, Find the threshold: the longest wavelength that frees electrons from Metal X, its threshold frequency,
  //   and the metal from a table of threshold frequencies.
  //   Part 3, Electron energy: the kinetic energy of each electron for one wavelength, KE = h(ν − ν₀), then a
  //   wavelength past the threshold.
  //   Part 4, Explain it: a claim, evidence and reasoning builder (word banks) for bright light past the threshold.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same Metal X.
  const root = document.querySelector('[data-zsa-activity="photoelectric-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-pe:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-pe:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-pe-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/chemistry/unit-2-quantum/photoelectric-effect/";
  const ACTIVITY = "https://activities.zornscience.org/photoelectric-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-pe-runbar", "zsa-pe-track", "zsa-pe-bench", "zsa-pe-task", "zsa-pe-live", "zsa-pe-check"]);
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
    power: "M12 3v9M7.5 6.5a7 7 0 1 0 9 0",
    pin: "M12 4v16M7 9l5-5 5 5",
    lamp: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-pe-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch. Values
  // that are English words (metal names, colors) are marked with w() and translated too; numbers are kept.
  const WORDS = new Set();
  const say = note => note ? t(note[0], Object.fromEntries(Object.entries(note[1] || {}).map(([k, v]) => [k, typeof v === "string" && WORDS.has(v) ? t(v) : v]))) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-pe-feedback zsa-pe-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-pe-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }

  // ---- Names ----
  const NAMES = {cs: w("cesium"), k: w("potassium"), na: w("sodium"), ba: w("barium"), ca: w("calcium"), mg: w("magnesium"), zn: w("zinc")};
  const CAPS = {cs: w("Cesium"), k: w("Potassium"), na: w("Sodium"), ba: w("Barium"), ca: w("Calcium"), mg: w("Magnesium"), zn: w("Zinc")};
  const COLORS = {ultraviolet: w("ultraviolet"), violet: w("violet"), blue: w("blue"), green: w("green"), yellow: w("yellow"), orange: w("orange"), red: w("red")};
  const SPEEDS = {none: w("no electrons"), "very slow": w("very low"), slow: w("low"), medium: w("medium"), fast: w("high")};
  [NAMES, CAPS, COLORS, SPEEDS].forEach(map => Object.values(map).forEach(v => WORDS.add(v)));
  const metalName = id => t(NAMES[id]);
  const MetalName = id => t(CAPS[id]);
  const X = w("Metal X");
  WORDS.add(X);
  const colorOf = nm => t(COLORS[model.colorWord(nm)]);

  // ---- State ----
  // lamp: the lamp's wavelength, brightness and switch (off whenever the part changes). trials: part 1's recorded
  // trials on potassium. threshold: part 2's recorded threshold wavelength. Everything else is the student's answers.
  let seed, run, part = 1, confirmNew = false;
  let lamp = {nm: 550, level: 3, on: false}, lampNote = null, moving = false;
  let trials, threshold, checks, ident, cer;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    trials = [];
    threshold = {value: null, result: null};
    checks = {color: blankAnswer(), brightness: blankAnswer(), meters0: blankAnswer(), freq0: blankAnswer(), meters: blankAnswer(),
      frequency: blankAnswer(), energy: blankAnswer(), ke: blankAnswer(), below: blankAnswer()};
    ident = {value: null, result: null};
    cer = {picks: {}, result: null};
    lamp.on = false; lampNote = null;
  }
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const plate = () => part === 1 ? model.KNOWN : run.metal;
  const plateLabel = () => part === 1 ? MetalName(model.KNOWN) : t(X);
  const ok = a => !!(a && a.result && a.result.ok);
  const trialsReady = () => trials.length >= 3 && trials.some(r => r.count > 0) && trials.some(r => r.count === 0);
  const partDone = n => n === 1 ? ok(checks.color) && ok(checks.brightness)
    : n === 2 ? ok(threshold) && ok(checks.meters0) && ok(checks.freq0) && ok(ident)
      : n === 3 ? ["meters", "frequency", "energy", "ke", "below"].every(k => ok(checks[k]))
        : !!(cer.result && cer.result.all);

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-pe-barinfo"}, bar);
    el("p", {class: "zsa-pe-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-pe-barmeta"}, info, t("Every run starts with potassium and has its own Metal X."));
    const side = el("div", {class: "zsa-pe-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-pe-confirm", id: "zsa-pe-confirm"}, side, t("A new run gives a new Metal X and clears your trials and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-pe-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        const work = trials.length || threshold.value !== null || ident.value || Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length;
        if (!work) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. Metal X is new, and your trials and answers are cleared."));
    $("task-title").focus();
  }

  // ---- Progress track: four parts, each a button ----
  const PARTS = {1: w("Brightness and color"), 2: w("Find the threshold"), 3: w("Electron energy"), 4: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-pe-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-pe-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-pe-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-pe-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    lamp.on = false; lampNote = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- The bench: the lamp, the phototube, the counter and the speed bar ----
  const now = () => lamp.on ? model.reading(plate(), lamp.nm, lamp.level) : null;
  function lampText() {
    return model.colorWord(lamp.nm) === "ultraviolet"
      ? t("Lamp: {nm} nm (ultraviolet, invisible), brightness {level} of 5.", {nm: lamp.nm, level: lamp.level})
      : t("Lamp: {nm} nm ({color}), brightness {level} of 5.", {nm: lamp.nm, color: colorOf(lamp.nm), level: lamp.level});
  }
  function counterText() {
    const r = now();
    if (!r) return t("Electron counter: the lamp is off.");
    return r.ejects ? t("Electron counter: {count} electrons per second.", {count: r.count}) : t("Electron counter: 0 electrons per second. No electrons come out.");
  }
  function speedText() {
    const r = now();
    if (!r || !r.ejects) return t("Electron speed: no electrons.");
    return t("Electron speed: {speed}.", {speed: t(SPEEDS[r.speed])});
  }
  function sceneText() {
    const parts = [part === 1 ? t("A lamp shines on a potassium plate inside a glass vacuum tube. A wire joins the plate to an electron counter.")
      : t("A lamp shines on the Metal X plate inside a glass vacuum tube. A wire joins the plate to an electron counter.")];
    if (!lamp.on) parts.push(t("The lamp is off."));
    else {
      parts.push(lampText());
      const r = now();
      parts.push(r.ejects ? t("Electrons fly off the plate: {count} per second, speed {speed}.", {count: r.count, speed: t(SPEEDS[r.speed])})
        : t("The light reaches the plate, but no electrons come out."));
    }
    return parts.join(" ");
  }
  // ---- Drawing helpers. All sizes are drawing units; nothing here feeds the physics. ----
  const paint = name => "url(#zsa-pe-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  // detail: shading that high contrast mode leaves out.
  const detail = {class: "zsa-pe-detail"};
  function materials(pic, color) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-pe-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [tone, opacity] = spec.split("/");
        svg("stop", {offset: i / (stops.length - 1), "stop-color": "#" + tone, "stop-opacity": opacity}, g);
      });
    }
    const down = {x2: 0, y2: 1}, hue = color.slice(1);
    gradient("wall", "0a1220 14233a 101c2f", down);
    gradient("table", "4d5d6c 2b3946 18222d", down);
    gradient("glass", "ffffff/.34 ffffff/.06 7fb2d6/.05 ffffff/.03 ffffff/.2", down);
    gradient("brass", "f6e3b0 d2a552 8a6426", down);
    gradient("steel", "f4f8fa b9c7d1 72838f", down);
    gradient("body", "55677a 2c3a49 151f2a", down);
    gradient("plate", "8c9aa7 e9f0f4 b7c4ce 6f7f8c");
    gradient("dark", "34414d 1c2731 0f1821", down);
    gradient("beam", hue + "/.62 " + hue + "/.34", {gradientUnits: "userSpaceOnUse", x1: 318, y1: 92, x2: 116, y2: 236});
    gradient("glow", "ffffff/.95 " + hue + "/.6 " + hue + "/0", {}, true);
    gradient("electron", "d8f3ff 58c4fb 1277b8", {cx: ".38", cy: ".32", r: ".75"}, true);
  }
  // The light leaves the lamp at L, reaches the plate at x = 116, and the electrons cross the tube to the collector.
  const L = [318, 92], AIM = 145, PLATE_X = 116;
  function drawLight(pic, color, uv) {
    const turn = AIM * Math.PI / 180, ux = Math.cos(turn), uy = Math.sin(turn);
    if (!uv) path(pic, "M330 106L306 72L116 186V286Z", paint("beam"), detail);
    oval(pic, 118, 236, 30, 58, paint("glow"), {opacity: uv ? .35 : .75, ...detail});
    // One wavy ray for each brightness level (more photons). A longer wavelength is a longer wave; ultraviolet is dashed.
    const half = lamp.nm / 100 * 4.2;
    for (let i = 0; i < lamp.level; i++) {
      const off = (i - (lamp.level - 1) / 2) * 15.5, x0 = L[0] + uy * off, y0 = L[1] - ux * off, long = (PLATE_X - x0) / ux - 13;
      const n = Math.max(1, Math.floor(long / half));
      let d = "M0 0";
      for (let k = 0; k < n; k++) d += "q" + (half / 2).toFixed(1) + " " + (k % 2 ? 11 : -11) + " " + half.toFixed(1) + " 0";
      const ray = group(pic, {transform: "translate(" + x0.toFixed(1) + " " + y0.toFixed(1) + ") rotate(" + AIM + ") translate(" + (long - n * half).toFixed(1) + " 0)", class: "zsa-pe-ray"});
      line(ray, d, "#05101e", 6.5, {opacity: .45, "stroke-dasharray": uv ? "9 7" : null, ...detail});
      line(ray, d, uv ? "#c9bcff" : color, 3.8, {"stroke-dasharray": uv ? "9 7" : null});
      line(ray, d, "#ffffff", 1.2, {opacity: .45, "stroke-dasharray": uv ? "9 7" : null, ...detail});
      path(ray, "M" + (n * half + 12).toFixed(1) + " 0l-13 -7v14Z", uv ? "#c9bcff" : color, {class: "zsa-pe-solid"});
    }
  }
  function drawLamp(pic, color, uv) {
    // The lamp hangs from an arm and points down at the plate.
    line(pic, "M405 31V-300", "#6c7f90", 12);
    line(pic, "M402 31V-300", "#a9bac7", 2.5, detail);
    const g = group(pic, {transform: "translate(318 92) rotate(" + (AIM - 180) + ")"});
    rect(g, 20, -36, 90, 72, 13, paint("body"), {stroke: "#8296a8", "stroke-width": 2.5});
    for (const x of [72, 83, 94]) line(g, "M" + x + " -27V27", "#0a121b", 4, {opacity: .7, ...detail});
    line(g, "M34 -30H100", "#a9bccb", 2.5, {opacity: .7, ...detail});
    path(g, "M22 -34L-2 -27V27L22 34Z", paint("steel"), {stroke: "#41505d", "stroke-width": 2.5});
    oval(g, -2, 0, 9, 25, lamp.on ? (uv ? "#a796e8" : color) : "#5d6f80", {stroke: "#e8eff4", "stroke-width": 3});
    if (lamp.on) oval(g, -4, -3, 3.5, 14, "#ffffff", {opacity: .75, ...detail});
    oval(pic, 405, 31, 12, 12, paint("steel"), {stroke: "#41505d", "stroke-width": 2});
    if (lamp.on && !uv) oval(pic, 314, 95, 46, 46, paint("glow"), {opacity: .55, ...detail});
  }
  function drawTube(pic) {
    // Two clamps hold a glass tube with no air in it. The metal plate is at the left end, the collector at the right end.
    for (const x of [196, 404]) {
      rect(pic, x - 9, 292, 18, 40, 3, paint("steel"), {stroke: "#2b3844", "stroke-width": 2});
      rect(pic, x - 34, 326, 68, 11, 4, paint("dark"), {stroke: "#5b6c7b", "stroke-width": 1.5});
    }
    rect(pic, 62, 170, 476, 130, 62, "#0a1626", {opacity: .55, ...detail});
    rect(pic, 62, 170, 476, 130, 62, "none", {stroke: "#cfe3f2", "stroke-width": 4});
  }
  function drawEnds(pic) {
    line(pic, "M40 235H104", "#d2a552", 6);
    line(pic, "M560 235H500", "#c7d3dc", 6);
    path(pic, "M100 180Q90 236 100 292H116Q108 236 116 180Z", paint("plate"), {stroke: "#f4f8fb", "stroke-width": 2});
    rect(pic, 490, 184, 12, 104, 5, paint("steel"), {stroke: "#f4f8fb", "stroke-width": 2});
    // The glass in front, with its shine and brass caps.
    rect(pic, 64, 172, 472, 126, 60, paint("glass"), detail);
    line(pic, "M118 184H470", "#ffffff", 5, {opacity: .5, ...detail});
    line(pic, "M140 287H400", "#ffffff", 2.5, {opacity: .25, ...detail});
    for (const x of [30, 536]) rect(pic, x, 208, 34, 54, 7, paint("brass"), {stroke: "#5b4014", "stroke-width": 2.5});
  }
  function drawElectrons(pic, r) {
    // One electron for each brightness level. A longer arrow is a faster electron.
    const len = 20 + 80 * model.barFraction(r.ke), speed = r.speed.replace(" ", "-");
    for (let i = 0; i < lamp.level; i++) {
      const y = 236 + (i - (lamp.level - 1) / 2) * 21.5, x = 296 + (i % 2 ? 26 : -8);
      const g = group(group(pic, {transform: "translate(" + x + " " + y + ")"}), {class: "zsa-pe-electron" + (moving ? " zsa-pe-fly zsa-pe-fly--" + speed : "")});
      line(g, "M13 0H" + (13 + len).toFixed(1), "#fde047", 4.5);
      path(g, "M" + (22 + len).toFixed(1) + " 0l-15 -8.5v17Z", "#fde047", {class: "zsa-pe-solid"});
      oval(g, 0, 0, 10, 10, paint("electron"), {stroke: "#eaf8ff", "stroke-width": 1.8});
      line(g, "M-4.5 0H4.5", "#06233a", 2.8);
    }
  }
  function drawCounter(pic, r) {
    line(pic, "M46 262V352Q46 366 60 366H212", "#e2574c", 6);
    line(pic, "M554 262V352Q554 366 540 366H388", "#7a8ea0", 6);
    rect(pic, 206, 326, 188, 66, 10, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2.5});
    rect(pic, 218, 336, 164, 46, 6, "#041512", {stroke: "#3b5160", "stroke-width": 1.5});
    svg("text", {x: 300, y: 372, "text-anchor": "middle", class: "zsa-pe-digits" + (r ? "" : " zsa-pe-digits--off"), "aria-hidden": "true"}, pic, r ? String(r.count) : "0");
  }
  function drawScene(box) {
    const r = now(), color = model.lightColor(lamp.nm), uv = lamp.nm < model.VISIBLE;
    const pic = svg("svg", {viewBox: "0 0 600 400", class: "zsa-pe-scene", role: "img", "aria-labelledby": "zsa-pe-scene-title"}, box);
    svg("title", {id: "zsa-pe-scene-title"}, pic, sceneText());
    materials(pic, color);
    // The dark room runs past the picture on both sides, so a wide or short card has no empty edges.
    rect(pic, -1500, -300, 3600, 1000, 0, paint("wall"));
    rect(pic, -1500, 334, 3600, 500, 0, paint("table"));
    line(pic, "M-1500 334H2100", "#7f93a4", 2.5, detail);
    drawTube(pic);
    if (lamp.on) drawLight(pic, color, uv);
    drawLamp(pic, color, uv);
    if (r && r.ejects) drawElectrons(pic, r);
    drawEnds(pic);
    drawCounter(pic, r);
    svg("text", {x: 34, y: 156, class: "zsa-pe-svglabel", "aria-hidden": "true"}, pic, plateLabel());
    svg("text", {x: 454, y: 74, class: "zsa-pe-svglabel", "aria-hidden": "true"}, pic, t("Lamp"));
    svg("text", {x: 454, y: 108, class: "zsa-pe-svglabel zsa-pe-svgvalue", "aria-hidden": "true"}, pic, lamp.nm + " nm");
  }
  function drawReadouts(parent) {
    const box = el("div", {class: "zsa-pe-readouts"}, parent);
    el("p", {class: "zsa-pe-readout", id: "zsa-pe-lampread"}, box, lampText() + " " + (lamp.on ? t("The lamp is on.") : t("The lamp is off.")));
    el("p", {class: "zsa-pe-readout", id: "zsa-pe-counter"}, box, counterText());
    el("p", {class: "zsa-pe-readout", id: "zsa-pe-speed"}, box, speedText());
    const r = now();
    const bar = svg("svg", {class: "zsa-pe-speedbar", viewBox: "0 0 100 10", preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false"}, box);
    svg("rect", {x: 0, y: 0, width: r && r.ejects ? Math.max(3, Math.round(100 * model.barFraction(r.ke))) : 0, height: 10, class: "zsa-pe-speedfill"}, bar);
  }
  function setLamp(nm, level, key) {
    if (nm !== null) lamp.nm = Math.max(model.MIN, Math.min(model.MAX, nm));
    if (level !== null) lamp.level = level;
    lampNote = null;
    drawBench(key, true); drawTask(key);
    announce(lampText() + " " + (lamp.on ? counterText() + " " + speedText() : t("The lamp is off.")));
  }
  // The spectrum above the slider, from the drawing's own light colors. Ultraviolet is gray and hatched.
  function spectrum(parent) {
    const wide = model.MAX - model.MIN, pic = svg("svg", {class: "zsa-pe-spectrum", viewBox: "0 0 " + wide + " 14", preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false"}, parent);
    const g = svg("linearGradient", {id: "zsa-pe-rainbow"}, svg("defs", {}, pic));
    for (let nm = model.VISIBLE; nm <= model.MAX; nm += 10) svg("stop", {offset: (nm - model.VISIBLE) / (model.MAX - model.VISIBLE), "stop-color": model.lightColor(nm)}, g);
    rect(pic, 0, 0, wide, 14, 0, "#4c4a63");
    for (let x = 4; x < model.VISIBLE - model.MIN; x += 12) line(pic, "M" + x + " 14L" + (x + 8) + " 0", "#9a93c4", 2);
    rect(pic, model.VISIBLE - model.MIN, 0, model.MAX - model.VISIBLE, 14, 0, paint("rainbow"));
  }
  function lampControls(parent) {
    const box = el("div", {class: "zsa-pe-controls"}, parent);
    const side = el("div", {class: "zsa-pe-power"}, box), tune = el("div", {class: "zsa-pe-tune"}, box);
    const row0 = el("div", {class: "zsa-pe-row"}, side);
    button(lamp.on ? t("Turn off the lamp") : t("Turn on the lamp"), "lamp", {class: "zsa-btn" + (lamp.on ? "" : " zsa-btn--primary"), "data-zsa-key": "lamp"}, row0, () => {
      lamp.on = !lamp.on; lampNote = null;
      drawBench("lamp", true); drawTask(); drawTrack();
      announce(lamp.on ? lampText() + " " + counterText() + " " + speedText() : t("The lamp is off."));
    });
    const g = el("div", {class: "zsa-pe-toggle", role: "group", "aria-label": t("Brightness")}, side);
    el("p", {class: "zsa-pe-legend"}, g, t("Brightness (1 = dim, 5 = bright)"));
    model.LEVELS.forEach(n => button(String(n), null, {"aria-pressed": lamp.level === n ? "true" : "false", class: "zsa-btn zsa-pe-togglebtn", "data-zsa-key": "level:" + n,
      "aria-label": t("Brightness {n}", {n})}, g, () => setLamp(null, n, "level:" + n)));
    el("label", {for: "zsa-pe-wave"}, tune, t("Wavelength (nm)"));
    spectrum(tune);
    const range = el("input", {type: "range", id: "zsa-pe-wave", min: model.MIN, max: model.MAX, step: 1, value: lamp.nm, "data-zsa-key": "wave"}, tune);
    range.setAttribute("aria-valuetext", lampText());
    range.addEventListener("input", () => {
      lamp.nm = Number(range.value); lampNote = null;
      range.setAttribute("aria-valuetext", lampText());
      const scene = $("scenebox"); scene.replaceChildren(); drawScene(scene);
      const reads = $("reads"); reads.replaceChildren(); drawReadouts(reads);
    });
    range.addEventListener("change", () => { drawTask(); announce(counterText() + " " + speedText()); });
    const row = el("div", {class: "zsa-pe-row zsa-pe-steps"}, tune);
    [[-10, "−10 nm", "minus10"], [-1, "−1 nm", "minus1"], [1, "+1 nm", "plus1"], [10, "+10 nm", "plus10"]].forEach(([d, label, k]) => {
      button(label, null, {"data-zsa-key": k, "aria-label": t(d < 0 ? "Shorter wavelength by {n} nm" : "Longer wavelength by {n} nm", {n: Math.abs(d)})}, row, () => setLamp(lamp.nm + d, null, k));
    });
  }
  // On phones the tables come after the task card, so the drawing, the lamp and the task stay together.
  const phone = matchMedia("(max-width:600px)");
  let tables;
  function placeTables() { if (phone.matches) $("task").after(tables); else $("bench").append(tables); }
  phone.addEventListener("change", placeTables);
  // On a phone held sideways, a focused control brings the whole drawing onto the screen beside it.
  const sideways = matchMedia("(max-height:500px) and (min-width:601px)");
  root.querySelector(".zsa-pe-layout").addEventListener("focusin", e => {
    const scene = $("scenebox");
    if (!sideways.matches || !scene) return;
    const below = scene.getBoundingClientRect().bottom + 4 - innerHeight, room = e.target.getBoundingClientRect().top - 8;
    if (below > 0 && room > 0) window.scrollBy({top: Math.min(below, room), behavior: "instant"});
  });
  function drawInstrument(bench) {
    const box = el("div", {class: "zsa-pe-scenebox"}, bench);
    const title = el("h2", {class: "zsa-pe-benchtitle"}, box, t("Lab bench") + " ");
    el("span", {}, title, t(PARTS[part]));
    drawScene(el("div", {id: "zsa-pe-scenebox"}, box));
    const panel = el("div", {class: "zsa-pe-panel"}, bench);
    drawReadouts(el("div", {id: "zsa-pe-reads"}, panel));
    lampControls(panel);
  }
  // fly: the lamp was just switched or set, so the electrons cross the tube once.
  function drawBench(key, fly) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    if (tables) tables.remove();
    bench.replaceChildren();
    moving = !!fly;
    if (part <= 3) drawInstrument(bench);
    moving = false;
    tables = el("div", {class: "zsa-pe-tables"});
    if (part === 4) el("h2", {class: "zsa-pe-resultstitle"}, tables, t("Your results"));
    if (part === 1 || part === 4) trialTable(tables);
    if (part >= 2) metalTable(tables);
    if (part === 4) xTable(tables);
    placeTables();
    if (keep) focusKey(keep);
  }
  function trialTable(parent) {
    const wrap = el("div", {class: "zsa-pe-tablewrap", tabindex: "0", role: "region", "aria-label": t("Potassium trials")}, parent);
    const table = el("table", {class: "zsa-pe-table"}, wrap);
    el("caption", {}, table, t("Potassium trials"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Trial"), t("Wavelength (nm)"), t("Color"), t("Brightness"), t("Electrons per second"), t("Electron speed")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    if (!trials.length) { const row = el("tr", {}, body); el("td", {colspan: 6}, row, t("No trials yet.")); return; }
    trials.forEach((r, i) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      el("td", {class: "zsa-pe-num"}, row, String(r.nm));
      el("td", {}, row, colorOf(r.nm));
      el("td", {class: "zsa-pe-num"}, row, String(r.level));
      el("td", {class: "zsa-pe-num"}, row, String(r.count));
      el("td", {}, row, t(SPEEDS[r.speed]));
    });
  }
  function metalTable(parent) {
    const wrap = el("div", {class: "zsa-pe-tablewrap", tabindex: "0", role: "region", "aria-label": t("Threshold frequencies")}, parent);
    const table = el("table", {class: "zsa-pe-table"}, wrap);
    el("caption", {}, table, t("Threshold frequencies"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Metal"), t("Threshold frequency, ν₀")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    model.ORDER.forEach(id => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, MetalName(id) + " (" + model.METALS[id].symbol + ")");
      el("td", {class: "zsa-pe-num"}, row, model.sci(model.nu0(id)) + " s⁻¹");
    });
  }
  function xTable(parent) {
    const wrap = el("div", {class: "zsa-pe-tablewrap", tabindex: "0", role: "region", "aria-label": t("Metal X")}, parent);
    const table = el("table", {class: "zsa-pe-table"}, wrap);
    el("caption", {}, table, t("Metal X"));
    const body = el("tbody", {}, table);
    const L0 = threshold.value !== null ? model.light(threshold.value) : null;
    [[t("Threshold wavelength"), ok(threshold) ? threshold.value + " nm" : t("Not found yet")],
      [t("Threshold frequency, ν₀"), ok(checks.freq0) ? L0.frequency.right : t("Not found yet")],
      [t("Metal"), ok(ident) ? MetalName(run.metal) : t("Not identified yet")],
      [t("Kinetic energy at {nm} nm", {nm: run.test}), ok(checks.ke) ? model.kinetic(run.metal, run.test).text.right : t("Not found yet")]].forEach(([h, v]) => {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, h);
      el("td", {}, row, v);
    });
  }

  // ---- The task card ----
  function drawTask(key) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-pe-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-pe-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepBrightness(task);
    else if (part === 2) stepThreshold(task);
    else if (part === 3) stepEnergy(task);
    else stepExplain(task);
    // On phones the drawing stays at the top of the screen while the student works with the lamp.
    root.querySelector(".zsa-pe-layout").classList.toggle("zsa-pe-layout--live", part === 1 ? !trialsReady()
      : part === 2 ? !ok(threshold) : part === 3 && lamp.on && (lamp.nm === run.long || !ok(checks.meters)));
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-pe-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-pe-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-pe-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-pe-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-pe-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-pe-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-pe-fb-" + o.id);
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  // A shortcut that sets the lamp (part 1's three trials, part 3's two wavelengths).
  function preset(parent, label, key, nm, level) {
    return button(label, null, {"data-zsa-key": key, class: "zsa-btn zsa-pe-preset"}, parent, () => {
      lamp.nm = nm; if (level) lamp.level = level; lamp.on = true; lampNote = null;
      drawBench(key, true); drawTask(key); drawTrack();
      announce(lampText() + " " + counterText() + " " + speedText());
    });
  }

  // ---- Part 1: brightness and color on potassium ----
  const COLOR_NOTES = {
    right: w("Right. A violet photon has a higher frequency, so it carries more energy (E = hν). One photon frees one electron, so only photons with enough energy work."),
    bright: w("The violet light was dim, brightness 1. Brightness is the number of photons, not the energy of each one."),
    wait: w("Electrons came out of potassium right away or not at all. One electron cannot add up the energy of many red photons."),
    wave: w("Red light has the longest wavelength of the visible colors, so it has the lowest frequency and the least energy per photon.")
  };
  const BRIGHT_NOTES = {
    right: w("Right. Brightness is the number of photons. More photons free more electrons, but each photon has the same energy, so each electron moves at the same speed."),
    faster: w("Look at the speed bar: it stays the same. A brighter lamp gives more photons, not stronger ones."),
    both: w("The counter goes up, but the speed bar stays the same. Only the frequency changes the speed."),
    none: w("Look at the electron counter: it goes up with the brightness.")
  };
  function recordTrial() {
    const r = now();
    if (!r) { lampNote = [w("Turn on the lamp first."), {}]; }
    else {
      const row = {nm: lamp.nm, level: lamp.level, count: r.count, speed: r.ejects ? r.speed : "none"};
      const same = trials.findIndex(x => x.nm === row.nm && x.level === row.level);
      if (same >= 0) lampNote = [w("That trial is already in the table (trial {n})."), {n: same + 1}];
      else if (trials.length >= 12) lampNote = [w("The table is full. Start a new run to clear it."), {}];
      else { trials.push(row); lampNote = [w("Trial {n} recorded."), {n: trials.length}]; }
    }
    drawBench("record"); drawTask("record");
    announce(say(lampNote));
  }
  function stepBrightness(task) {
    el("p", {}, task, t("A potassium plate sits in the vacuum tube. Shine light of different colors and brightness on it, and record each trial. Start with the three trials below, then try your own."));
    el("p", {class: "zsa-pe-safety"}, task, t("Safety: a real ultraviolet lamp can burn your eyes and skin. Never look into it, and use the shield your teacher gives you."));
    const row = el("div", {class: "zsa-pe-row zsa-pe-presets"}, task);
    preset(row, t("Bright red: 650 nm, brightness 5"), "preset:red", 650, 5);
    preset(row, t("Dim violet: 400 nm, brightness 1"), "preset:dim", 400, 1);
    preset(row, t("Bright violet: 400 nm, brightness 5"), "preset:bright", 400, 5);
    const rec = el("div", {class: "zsa-pe-row"}, task);
    button(t("Record this trial"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record"}, rec, recordTrial);
    el("p", {class: "zsa-pe-note", id: "zsa-pe-note"}, task, say(lampNote));
    el("p", {class: "zsa-pe-small"}, task, t("Trials recorded: {n}.", {n: trials.length}));
    if (!trialsReady()) {
      el("p", {class: "zsa-pe-small"}, task, t("Record at least three trials, with at least one that frees electrons and one that does not, to unlock the questions."));
      return;
    }
    choiceSet(task, {id: "color", answer: checks.color, after: "check-brightness",
      legend: t("Bright red light freed no electrons from potassium, but dim violet light did. Why?"),
      choices: order([["right", t("Each violet photon has more energy than a red photon, and one photon frees one electron.")],
        ["bright", t("The violet light was brighter.")], ["wait", t("Red light needs more time to build up enough energy.")],
        ["wave", t("Red light has a shorter wavelength than violet light.")]], 11),
      judge: v => ({ok: v === "right", note: [COLOR_NOTES[v], {}]})});
    choiceSet(task, {id: "brightness", answer: checks.brightness, after: "next",
      legend: t("Compare dim violet and bright violet light. What does a brighter lamp change?"),
      choices: order([["right", t("More electrons come out each second, and each one moves at the same speed.")],
        ["faster", t("Each electron moves faster.")], ["both", t("More electrons come out, and each one moves faster.")],
        ["none", t("Nothing changes.")]], 12),
      judge: v => ({ok: v === "right", note: [BRIGHT_NOTES[v], {}]})});
    if (partDone(1)) nextPart(task, 2, t("Brightness sets how many electrons come out. Color, the frequency, sets whether they come out and how fast. Now find the threshold of Metal X."));
  }

  // ---- Part 2: the threshold of Metal X ----
  const STEP_NOTES = {
    meters: {right: w("Right. {nm} nm = {nm} × 10⁻⁹ m = {value}."), nine: w("Moving the decimal two places left makes the number smaller, so the exponent goes up by two: from −9 to −7."),
      eleven: w("When the decimal moves left, the exponent goes up, from −9 to −7, not down."), up: w("A nanometer is much smaller than a meter. Multiply by 10⁻⁹, not by 10⁹.")},
    frequency: {right: w("Right. ν = c ÷ λ = (2.998 × 10⁸ m/s) ÷ ({m}) = {value}."), flip: w("That is λ ÷ c. Rearrange c = λν to get ν = c ÷ λ."),
      times: w("That is c × λ. Rearrange c = λν to get ν = c ÷ λ."), nm: w("That used λ in nanometers. Use λ in meters, because c is in meters per second.")},
    energy: {right: w("Right. E = hν = (6.626 × 10⁻³⁴ J·s)({nu}) = {value}."), divide: w("That is h ÷ ν. The energy of a photon is E = hν, h times ν."),
      lambda: w("That is h × λ. Use the frequency: E = hν."), nm: w("That energy came from the frequency worked out in nanometers. Start from λ in meters.")}
  };
  function recordThreshold() {
    if (!lamp.on) threshold.result = {ok: false, note: [w("Turn on the lamp first."), {}]};
    else {
      const j = model.judgeThreshold(run.metal, lamp.nm);
      threshold.value = lamp.nm;
      threshold.result = j.ok ? {ok: true, note: [w("Right. Electrons come out at {nm} nm but not at {next} nm, so the threshold wavelength is {nm} nm."), {nm: lamp.nm, next: lamp.nm + 1}]}
        : j.why === "none" ? {ok: false, note: [w("No electrons come out at {nm} nm. Try shorter wavelengths, toward the violet and ultraviolet."), {nm: lamp.nm}]}
          : {ok: false, note: [w("Electrons still come out at {next} nm. The threshold is the longest wavelength that still frees electrons."), {next: lamp.nm + 1}]};
      if (!j.ok) threshold.value = null;
    }
    drawBench("record-threshold"); drawTask("record-threshold"); drawTrack();
    announce(say(threshold.result.note));
  }
  function stepThreshold(task) {
    el("p", {}, task, t("Metal X is one of the metals in the table. Find the longest wavelength that still frees electrons from it: its threshold wavelength. Change the wavelength and watch the counter. Use the 1 nm buttons near the edge."));
    const row = el("div", {class: "zsa-pe-row"}, task);
    button(t("Record the threshold"), "pin", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "record-threshold", hidden: ok(threshold)}, row, recordThreshold);
    if (threshold.result) feedback(task, threshold.result.ok, say(threshold.result.note), "zsa-pe-fb-threshold");
    if (!ok(threshold)) return;
    const l0 = threshold.value, L = model.light(l0);
    const step = (id, src, legend, keys, values, salt, after) => choiceSet(task, {id, answer: checks[id], after, legend,
      choices: order(keys.map(k => [k, L[src][k]]), salt),
      judge: v => ({ok: v === "right", note: [STEP_NOTES[src][v], Object.assign({value: L[src].right}, values)]})});
    step("meters0", "meters", t("Step 1. What is {nm} nm in meters?", {nm: l0}), ["right", "nine", "eleven", "up"], {nm: l0}, 21, "check-freq0");
    step("freq0", "frequency", t("Step 2. What is the threshold frequency of Metal X, ν₀ = c ÷ λ?"), ["right", "flip", "times", "nm"], {m: L.meters.right}, 22, "ident:" + model.ORDER[0]);
    const fs = el("fieldset", {class: "zsa-pe-choices"}, task);
    el("legend", {}, fs, t("Compare with the table. Which metal is Metal X?"));
    const locked = ok(ident);
    model.ORDER.forEach(id => {
      const lab = el("label", {class: "zsa-pe-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-pe-ident", value: id, "data-zsa-key": "ident:" + id}, lab);
      input.checked = ident.value === id; if (locked) input.disabled = true;
      input.addEventListener("change", () => { ident.value = id; });
      el("span", {}, lab, MetalName(id));
    });
    const crow = el("div", {class: "zsa-pe-row", hidden: locked}, task);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-ident"}, crow, () => {
      if (!ident.value) ident.result = {ok: false, note: [w("Pick one answer."), {}]};
      else if (!ok(checks.freq0)) ident.result = {ok: false, note: [w("Find the threshold frequency in step 2 first."), {}]};
      else {
        const r = model.identify(run, ident.value);
        ident.result = r.ok ? {ok: true, note: [w("Right. The threshold frequency of Metal X, {nu0}, matches that of {metal}."), {nu0: L.frequency.right, metal: NAMES[run.metal]}]}
          : {ok: false, note: [w("The threshold frequency of {metal} is {other}, not {nu0}."), {metal: NAMES[ident.value], other: model.sci(r.nu0) + " s⁻¹", nu0: L.frequency.right}]};
      }
      drawTask(); drawTrack(); drawBench();
      announce(say(ident.result.note));
      if (!(ok(ident) ? focusKey("next") : focusKey("check-ident"))) $("task-title").focus();
    });
    if (ident.result) feedback(task, ident.result.ok, say(ident.result.note), "zsa-pe-fb-ident");
    if (partDone(2)) nextPart(task, 3, t("You found Metal X from its threshold. Next, find how much energy each electron carries away."));
  }

  // ---- Part 3: the kinetic energy of each electron ----
  const KE_NOTES = {
    right: w("Right. ν − ν₀ = {diff}, and KE = h(ν − ν₀) = (6.626 × 10⁻³⁴ J·s)({diff}) = {value}."),
    forgot: w("That is hν, the energy of the whole photon. Subtract hν₀, the energy needed to free the electron."),
    added: w("Subtract the threshold, do not add it: KE = h(ν − ν₀)."),
    swap: w("Kinetic energy cannot be negative. Subtract in the other order: ν − ν₀.")
  };
  const BELOW_NOTES = {
    right: w("Right. At {long} nm, ν = {nu}, which is below ν₀ = {nu0}. Each photon is too weak, and more photons do not help."),
    bright: w("Brightness adds photons, not energy per photon. Turn the lamp to brightness 5 at {long} nm and watch the counter."),
    wait: w("Electrons come out right away or not at all. One electron cannot save up the energy of many photons."),
    negative: w("A negative kinetic energy is impossible. It means no electron comes out.")
  };
  function stepEnergy(task) {
    const nm = run.test, L = model.light(nm), K = model.kinetic(run.metal, nm), known0 = ok(checks.freq0);
    el("p", {}, task, t("Shine {nm} nm light on Metal X. Each electron leaves with some kinetic energy (KE). Find it one step at a time.", {nm}));
    preset(el("div", {class: "zsa-pe-row"}, task), t("Set the lamp to {nm} nm", {nm}), "preset:test", nm, null);
    const known = el("ul", {class: "zsa-pe-known"}, task);
    el("li", {}, known, "λ = " + nm + " nm");
    el("li", {}, known, "c = 2.998 × 10⁸ m/s");
    el("li", {}, known, "h = 6.626 × 10⁻³⁴ J·s");
    el("li", {}, known, known0 ? "ν₀ = " + K.text.nu0 : t("ν₀ = ? (find it in part 2)"));
    el("li", {}, known, "KE = h(ν − ν₀)");
    const step = (id, legend, keys, values, salt, after) => choiceSet(task, {id, answer: checks[id], after, legend,
      choices: order(keys.map(k => [k, L[id][k]]), salt),
      judge: v => ({ok: v === "right", note: [STEP_NOTES[id][v], Object.assign({value: L[id].right}, values)]})});
    step("meters", t("Step 1. What is {nm} nm in meters?", {nm}), ["right", "nine", "eleven", "up"], {nm}, 31, "check-frequency");
    step("frequency", t("Step 2. What is the frequency of this light?"), ["right", "flip", "times", "nm"], {m: L.meters.right}, 32, "check-energy");
    step("energy", t("Step 3. What is the energy of one photon, hν?"), ["right", "divide", "lambda", "nm"], {nu: L.frequency.right}, 33, known0 ? "check-ke" : "check-below");
    if (known0) {
      choiceSet(task, {id: "ke", answer: checks.ke, after: "check-below", legend: t("Step 4. What is the kinetic energy of each electron?"),
        choices: order(["right", "forgot", "added", "swap"].map(k => [k, K.text[k]]), 34),
        judge: v => ({ok: v === "right", note: [KE_NOTES[v], {diff: K.text.diff, value: K.text.right}]})});
    } else el("p", {class: "zsa-pe-note"}, task, t("Step 4 needs the threshold frequency of Metal X. Find it in part 2 first."));
    const long = run.long, NL = model.light(long);
    preset(el("div", {class: "zsa-pe-row"}, task), t("Set the lamp to {nm} nm, brightness 5", {nm: long}), "preset:long", long, 5);
    choiceSet(task, {id: "below", answer: checks.below, after: "next",
      legend: t("Now shine bright {nm} nm light on Metal X. What happens?", {nm: long}),
      choices: order([["right", t("No electrons come out, because the frequency is below the threshold.")], ["bright", t("A few electrons come out, because the light is bright.")],
        ["wait", t("Electrons come out after the lamp has been on for a while.")], ["negative", t("Electrons come out with a negative kinetic energy.")]], 35),
      judge: v => ({ok: v === "right", note: [BELOW_NOTES[v], {long, nu: NL.frequency.right, nu0: K.text.nu0}]})});
    if (partDone(3)) nextPart(task, 4, t("The photon's energy pays to free the electron, and the rest becomes kinetic energy. Below the threshold, nothing is left to free it. Now explain it."));
  }

  // ---- Part 4: claim, evidence and reasoning ----
  // The threshold frequencies in the evidence word bank: Metal X's and its neighbors in the table (the first three
  // rows when Metal X is cesium, the first row).
  function nuBank() {
    const i = model.ORDER.indexOf(run.metal), start = Math.max(0, Math.min(i - 1, model.ORDER.length - 3));
    return model.ORDER.slice(start, start + 3).map(id => [id, model.sci(model.nu0(id)) + " s⁻¹"]);
  }
  function spec() {
    const NL = model.light(run.long);
    return {
      claim: {text: w("Light at {long} nm, even at full brightness, {result}."), fixed: {long: run.long},
        blanks: {result: [["none", w("frees no electrons from Metal X")], ["few", w("frees a few slow electrons from Metal X")], ["many", w("frees many electrons from Metal X")]]}},
      evidence: {text: w("At {long} nm, ν = {nu}. That is {compare} the threshold frequency of Metal X, {nu0}. In part 1, a brighter lamp gave {bright}."),
        fixed: {long: run.long, nu: NL.frequency.right},
        blanks: {compare: [["below", w("below")], ["above", w("above")], ["equal", w("equal to")]], nu0: nuBank(),
          bright: [["more", w("more electrons, each at the same speed")], ["faster", w("faster electrons")], ["same", w("the same number of electrons")]]}},
      reasoning: {text: w("Light comes in {packets}. One photon can free {one}, and its energy depends on its {dep}. So a brighter lamp only adds {adds}."),
        fixed: {},
        blanks: {packets: [["photons", w("photons")], ["waves", w("smooth waves")], ["electrons", w("electrons")]],
          one: [["one", w("one electron")], ["many", w("many electrons")], ["none", w("no electrons")]],
          dep: [["frequency", w("frequency")], ["brightness", w("brightness")], ["time", w("time on the metal")]],
          adds: [["photons", w("more photons, each too weak")], ["energy", w("more energy to each photon")], ["speed", w("speed to the electrons")]]},
        right: {packets: "photons", one: "one", dep: "frequency", adds: "photons"}}
    };
  }
  const BLANK_NAMES = {result: w("Word bank: what the light does"), compare: w("Word bank: compare the frequencies"), nu0: w("Word bank: threshold frequency"),
    bright: w("Word bank: what brightness changed"), packets: w("Word bank: what light comes in"), one: w("Word bank: what one photon frees"),
    dep: w("Word bank: what sets a photon's energy"), adds: w("Word bank: what brightness adds")};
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
  const REASON_NOTES = {packets: w("The photoelectric effect is the evidence that light comes in packets of energy, photons."),
    one: w("One photon gives all its energy to one electron."),
    dep: w("E = hν: a photon's energy depends on its frequency only."),
    adds: w("A brighter lamp sends more photons, and each one has the same energy as before.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["result"])) res.claim = {ok: false, text: w("Choose what the light does.")};
    else res.claim = p.result === "none" ? {ok: true} : {ok: false, text: w("Test it: set the lamp to {long} nm and brightness 5, and watch the counter.")};
    if (missing(["compare", "nu0", "bright"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else if (p.nu0 !== run.metal) res.evidence = {ok: false, text: w("Use the threshold frequency of Metal X that you found in part 2.")};
    else if (p.compare !== "below") res.evidence = {ok: false, text: w("Compare the two frequencies: which one is bigger?")};
    else res.evidence = p.bright === "more" ? {ok: true} : {ok: false, text: w("Look at your potassium trials: what changed when only the brightness changed?")};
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
    const box = el("section", {class: "zsa-pe-builder", "aria-labelledby": "zsa-pe-cer-title"}, parent);
    el("h3", {id: "zsa-pe-cer-title"}, box, t("Why doesn't bright {nm} nm light free electrons from Metal X?", {nm: run.long}));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-pe-cer"}, box);
      const h = el("p", {class: "zsa-pe-cer-head"}, sec);
      el("span", {class: "zsa-pe-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-pe-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-pe-cer-mark zsa-pe-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-pe-cer-note"}, sec, t(res[section].text, {long: run.long}));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, isNumber(text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-pe", legend: t(BLANK_NAMES[name]), name: "zsa-pe-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-pe-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-pe-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your results on the bench."));
    builder(task);
    if (!partDone(4)) return;
    const box = el("div", {class: "zsa-pe-done"}, task);
    el("p", {}, box, t("Light acts like a stream of particles, photons, when it hits a metal. Whether electrons come out depends on the energy of each photon, set by the frequency, not on how bright the light is."));
    el("p", {class: "zsa-pe-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-pe", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-pe-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Photoelectric Effect Lab")], [t("Run number (seed)"), String(seed)]];
    trials.forEach((r, i) => rows.push([t("Potassium trial {n}", {n: i + 1}), r.count
      ? t("{nm} nm ({color}), brightness {level}: {count} electrons per second, speed {speed}", {nm: r.nm, color: colorOf(r.nm), level: r.level, count: r.count, speed: t(SPEEDS[r.speed])})
      : t("{nm} nm ({color}), brightness {level}: no electrons", {nm: r.nm, color: colorOf(r.nm), level: r.level})]));
    const L0 = threshold.value !== null ? model.light(threshold.value) : null;
    rows.push([t("Metal X: threshold wavelength"), ok(threshold) ? threshold.value + " nm" : kit.BLANK]);
    rows.push([t("Metal X: threshold frequency"), ok(checks.freq0) ? L0.frequency.right : kit.BLANK]);
    rows.push([t("Metal X is"), ok(ident) ? MetalName(run.metal) : kit.BLANK]);
    const L = model.light(run.test), K = model.kinetic(run.metal, run.test);
    const steps = ["meters", "frequency", "energy", "ke"].every(k => ok(checks[k]));
    rows.push([t("Kinetic energy at {nm} nm", {nm: run.test}), steps ? "ν = " + L.frequency.right + "; hν = " + L.energy.right + "; KE = " + K.text.right : kit.BLANK]);
    rows.push([t("Light at {nm} nm", {nm: run.long}), ok(checks.below) ? t("No electrons") : kit.BLANK]);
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
    kit.relink(root, i18n, ["zsa-pe-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-pe:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's part with
  // the lamp off. Trials and answers already made in that run are kept. Focus stays on the Set up the lab button. No
  // answer is filled in and no trial is recorded.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    lamp.on = false; lampNote = null;
    render();
  }
  root.addEventListener("zsa-pe:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does (the code is shared/zsa-dragdrop.js).
  (function () {
    var PAIRS = [{"from": ".zsa-pe-row .zsa-btn, .zsa-pe-toggle .zsa-btn", "to": ".zsa-pe-scene"}];
    var root = document.querySelector("[data-zsa-activity]");
    if (root) root.dispatchEvent(new CustomEvent("zsa:request-dragdrop", {detail: {receive: function (dd) { dd.init(PAIRS); }}}));
  }());
  render();
}());
