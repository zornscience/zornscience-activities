(function () {
  "use strict";
  // Virtual Microscope and Cell Structure Lab: the page. One set of slides per run, a school light microscope and a
  // cell model, four parts.
  //   Part 1, Magnification: onion skin at 40x, 100x and 400x. Fewer cells fit across as magnification goes up.
  //   Part 2, Cell size: onion skin, cheek cells, Elodea leaf and yogurt bacteria at 400x. Measure one cell.
  //   Part 3, Cell parts: the same slides. Look for a nucleus, a cell wall and chloroplasts, then classify the cell.
  //   Part 4, Broken organelle: a pancreas cell model. Stop one organelle and count the protein the cell sends out.
  // Every part has a worked example (Row 1, a button that runs it) and a 1-tap prediction (more, same, less) before Run
  // unlocks on each later row. In parts 1 to 3, Run places the slide and the student turns the focus knob until the
  // cells are sharp; the row is recorded when they are. A key terms bar glosses six words with their Spanish (or
  // English). All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value).
  // Nothing is typed. Nothing is stored or sent: the run lives in the URL (?seed=) so a reload, a language switch or a
  // teacher's link opens the same slides.
  const root = document.querySelector('[data-zsa-activity="microscope-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-vm:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-vm:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-vm-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const checking = params.get("check") === "1";
  const LESSON = "https://zornscience.org/science/biology/unit-6-cells-and-homeostasis/prokaryotic-and-eukaryotic-cells/";
  const ACTIVITY = "https://activities.zornscience.org/microscope-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-vm-runbar", "zsa-vm-terms", "zsa-vm-track", "zsa-vm-bench", "zsa-vm-task", "zsa-vm-datawrap", "zsa-vm-live", "zsa-vm-check"]);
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
    play: "M8 5v14l11-7z",
    book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM8 7h7"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-vm-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }
  const cap = text => text.charAt(0).toUpperCase() + text.slice(1);
  // Large numbers: 4,500 in English, 4500 in Spanish (the Style Kit keeps commas out of Spanish numbers).
  const big = n => i18n.lang === "es" ? String(n) : n.toLocaleString("en-US");

  // ---- Names ----
  const PARTS = {1: w("Magnification"), 2: w("Cell size"), 3: w("Cell parts"), 4: w("Broken organelle")};
  const SCOPE = n => n !== 4;
  const SLIDES = {onion: w("Onion skin"), cheek: w("Cheek cells"), elodea: w("Elodea leaf"), bacteria: w("Yogurt bacteria")};
  const STOPPED = {none: w("Nothing stopped"), lysosomes: w("Lysosomes stopped"), mitochondria: w("Mitochondria stopped"), golgi: w("Golgi apparatus stopped")};
  const ORGANELLE = {none: w("None"), lysosomes: w("Lysosomes"), mitochondria: w("Mitochondria"), golgi: w("Golgi apparatus")};
  const ATP = {high: w("High"), low: w("Low")};
  const BUILDUP = {none: w("Nothing"), wastes: w("Wastes and old parts"), protein: w("Protein stuck in the ER")};
  const MEASURES = {1: w("number of onion cells across the field"), 2: w("length of one cell"), 3: w("number of parts found"), 4: w("protein sent out per hour")};
  const PREDICT = {
    1: {up: w("More"), same: w("Same"), down: w("Fewer")},
    2: {up: w("Bigger"), same: w("Same"), down: w("Smaller")},
    3: {up: w("More"), same: w("Same"), down: w("Fewer")},
    4: {up: w("More"), same: w("Same"), down: w("Less")}
  };
  const CHANGE = {
    1: {up: w("more onion cells fit across the field"), same: w("the same number of onion cells fit across the field"), down: w("fewer onion cells fit across the field")},
    2: {up: w("this cell is bigger"), same: w("this cell is the same size"), down: w("this cell is smaller")},
    3: {up: w("more parts were found"), same: w("the same number of parts were found"), down: w("fewer parts were found")},
    4: {up: w("more protein went out"), same: w("the same amount of protein went out"), down: w("less protein went out")}
  };
  const ARROWS = {up: "↑", same: "→", down: "↓"};
  const yesNo = v => v ? t("Yes") : t("No");
  // The name of a trial: "Onion skin at 40x" in Part 1, the slide in parts 2 and 3, the stopped organelle in Part 4.
  function trialName(trial, n) {
    if (trial.kind === "cell") return t(STOPPED[trial.broken]);
    return n === 1 ? t("{slide} at {mag}x", {slide: t(SLIDES[trial.slide]), mag: trial.mag}) : t(SLIDES[trial.slide]);
  }
  const rowName = (n, i) => trialName(model.PARTS[n][i], n);
  // Every value a row gives, in one line for the data panel and the screen reader.
  function resultText(n, r) {
    if (n === 1) return t("Field width {field} µm, about {across} onion cells across", {field: big(r.field), across: r.across});
    if (n === 2) return t("One cell is {size} µm long, about {across} fit across the field", {size: r.size, across: r.across});
    if (n === 3) return t("Nucleus: {nucleus}, cell wall: {wall}, chloroplasts: {chloroplasts}; {parts} of 3 parts found",
      {nucleus: yesNo(r.nucleus).toLowerCase(), wall: yesNo(r.wall).toLowerCase(), chloroplasts: yesNo(r.chloroplasts).toLowerCase(), parts: r.parts});
    return t("Protein sent out: {out} packages per hour, energy (ATP): {atp}, builds up: {buildup}",
      {out: r.out, atp: t(ATP[r.atp]).toLowerCase(), buildup: t(BUILDUP[r.buildup]).toLowerCase()});
  }

  // ---- State ----
  // done[n]: rows of part n recorded. preds[n][i]: the prediction for row i. placed[n]: the next row's slide is on the
  // stage and waits for the focus knob. knob[n]: where the focus knob is (0 to 100).
  let seed, run, part = 1, confirmNew = false, openTerm = null;
  let done, preds, placed, knob;
  function clearWork() {
    done = {1: 0, 2: 0, 3: 0, 4: 0};
    preds = {1: [], 2: [], 3: [], 4: []};
    placed = {1: false, 2: false, 3: false, 4: false};
    knob = {1: 0, 2: 0, 3: 0, 4: 0};
  }
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const ROWS = n => model.PARTS[n];
  const partDone = n => done[n] === ROWS(n).length;
  const anyWork = () => Object.values(done).some(x => x > 0) || Object.values(preds).some(list => list.some(Boolean));
  const result = (n, i) => model.result(run, ROWS(n)[i]);

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-vm-barinfo"}, bar);
    el("p", {class: "zsa-vm-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-vm-barmeta"}, info, t("Slides ready: onion skin, cheek cells, Elodea leaf and yogurt bacteria."));
    const side = el("div", {class: "zsa-vm-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-vm-confirm", id: "zsa-vm-confirm"}, side, t("A new run gives new slides and clears your results. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-vm-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else if (!checking) {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, askNew);
    }
  }
  function askNew() {
    if (!anyWork()) { startNew(); return; }
    confirmNew = true; drawBar(); focusKey("new-yes");
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The slides are new, and your results are cleared."));
    $("task-title").focus();
  }

  // ---- Key terms bar: six words, each with a short gloss and its Spanish (or, in Spanish, its English) ----
  const TERMS = [
    ["magnification", w("magnification"), w("How many times bigger the microscope makes things look, like 400x.")],
    ["field", w("field of view"), w("The bright circle you see through the microscope.")],
    ["nucleus", w("nucleus"), w("The part of a cell that holds its DNA.")],
    ["wall", w("cell wall"), w("A stiff layer outside the cell membrane. Plants and bacteria have one.")],
    ["chloroplast", w("chloroplast"), w("A green organelle in plant cells that uses light to make food.")],
    ["prokaryotic", w("prokaryotic"), w("A cell with no nucleus, like a bacterium.")]
  ];
  // The other language's word: the Spanish from data.js on an English page, the English key on a Spanish page.
  const otherWord = term => i18n.lang === "es" ? term : data.copy.es[term];
  function drawTerms() {
    const box = $("terms");
    box.replaceChildren();
    const head = el("div", {class: "zsa-vm-termshead"}, box);
    icon("book", head);
    el("h2", {id: "zsa-vm-terms-title"}, head, t("Key terms"));
    el("p", {class: "zsa-vm-small zsa-vm-termsnote"}, head, t("Tap a word to see what it means."));
    const list = el("div", {class: "zsa-vm-termlist", role: "group", "aria-labelledby": "zsa-vm-terms-title"}, box);
    TERMS.forEach(([id, term]) => {
      button(t(term), null, {class: "zsa-btn zsa-vm-term", "aria-expanded": openTerm === id ? "true" : "false", "aria-controls": "zsa-vm-gloss", "data-zsa-key": "term:" + id}, list, () => {
        openTerm = openTerm === id ? null : id;
        drawTerms(); focusKey("term:" + id);
        if (openTerm) announce(glossText(id));
      });
    });
    const gloss = el("div", {class: "zsa-vm-gloss", id: "zsa-vm-gloss", hidden: !openTerm}, box);
    if (openTerm) {
      const [, term, def] = TERMS.find(x => x[0] === openTerm);
      const p = el("p", {}, gloss);
      el("strong", {}, p, cap(t(term)));
      // Only the other-language word carries its lang, so a screen reader reads it with the right voice.
      const [before, after] = t(i18n.lang === "es" ? w("in English: {word}") : w("in Spanish: {word}"), {word: "\u0000"}).split("\u0000");
      const other = el("span", {class: "zsa-vm-other"}, p, " (" + before);
      el("span", {lang: i18n.lang === "es" ? "en" : "es-MX"}, other, otherWord(term));
      other.append((after || "") + ")");
      el("span", {}, p, ". " + t(def));
    }
  }
  function glossText(id) {
    const [, term, def] = TERMS.find(x => x[0] === id);
    return cap(t(term)) + " (" + t(i18n.lang === "es" ? w("in English: {word}") : w("in Spanish: {word}"), {word: otherWord(term)}) + "). " + t(def);
  }

  // ---- Progress track: four parts, each a button ----
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4].forEach(n => {
      const li = el("li", {class: "zsa-vm-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-vm-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-vm-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-vm-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- The bench: the microscope view and focus knob (parts 1 to 3) or the cell model (Part 4), and the table ----
  // The row the bench shows: the slide waiting for focus, else the last row recorded, else none yet (-1).
  const viewRow = n => placed[n] ? done[n] : done[n] - 1;
  // A drawing stream for the cells' positions, so the same run always draws the same picture.
  const scatter = (n, i) => model.random((seed ^ (n * 7919 + i * 104729)) >>> 0);
  const CX = 452, CY = 192, R = 168;
  const COLORS = {
    onion: {bg: "#fdf6e3", cell: "#f0d9a0", inner: "#f9ecc9", wall: "#a16207", nucleus: "#78350f"},
    cheek: {bg: "#eef6fb", cell: "#cfe3f3", wall: "#5b8db8", nucleus: "#1e3a8a"},
    elodea: {bg: "#f2f9ee", cell: "#cde6b6", inner: "#e6f5d8", wall: "#4d7c0f", nucleus: "#57534e", chloroplast: "#15803d"},
    bacteria: {bg: "#faf7fd", cell: "#7e22ce"}
  };
  function viewTitle(n, i) {
    if (i < 0) return t("Microscope view: no slide yet.");
    const r = result(n, i), parts = [t("Microscope view: {slide} at {mag}x.", {slide: t(SLIDES[r.slide]), mag: r.mag})];
    if (i < done[n]) parts.push(t("In focus.") + " " + resultText(n, r) + ".");
    else parts.push(t("Out of focus. Turn the focus knob until the cells are sharp."));
    return parts.join(" ");
  }
  // A brick wall of plant cells: a pattern two cells high, the second row shifted half a cell.
  function brickPattern(defs, id, c, L, H, nucleus, chloroplasts) {
    const p = svg("pattern", {id, patternUnits: "userSpaceOnUse", x: CX - R, y: CY - R, width: L, height: 2 * H}, defs);
    const wall = Math.max(0.6, Math.min(3, L / 50));
    [[0, 0], [-L / 2, H], [L / 2, H]].forEach(([x, y]) => {
      svg("rect", {x, y, width: L, height: H, fill: c.cell, stroke: c.wall, "stroke-width": wall}, p);
      if (L > 40) svg("rect", {x: x + wall * 1.4, y: y + wall * 1.4, width: L - wall * 2.8, height: H - wall * 2.8, rx: wall * 1.6, fill: c.inner, stroke: c.wall, "stroke-width": wall * .35, "stroke-opacity": .55}, p);
      if (chloroplasts) for (let k = 0; k < 10; k++) {
        const along = (k % 5 + 0.5) / 5, top = k < 5;
        svg("ellipse", {cx: x + L * along, cy: y + (top ? H * 0.22 : H * 0.78), rx: chloroplasts * 1.3, ry: chloroplasts, fill: c.chloroplast}, p);
      }
      if (nucleus >= 1.2) svg("ellipse", {cx: x + L * 0.32, cy: y + H * 0.5, rx: nucleus, ry: nucleus * 0.85, fill: c.nucleus, opacity: chloroplasts ? 0.55 : 0.85}, p);
      if (nucleus > 6) svg("ellipse", {cx: x + L * 0.32 - nucleus * .2, cy: y + H * 0.5 - nucleus * .15, rx: nucleus * .28, ry: nucleus * .24, fill: "#2b1207", opacity: .75}, p);
    });
  }
  // Helpers first. All sizes are drawing units; nothing here feeds the results.
  const paint = name => "url(#zsa-vm-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  const caption = (p, x, y, cls, text, anchor) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls, "aria-hidden": "true"}, p, text);
  // detail: shading that high contrast mode leaves out. wet: every liquid.
  const detail = {class: "zsa-vm-detail"}, wet = {class: "zsa-vm-liquid"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-vm-" + name, ...direction}, defs);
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
    gradient("body", "f8fbfc dbe5eb a9b9c4 7b8d9a");
    gradient("brass", "8a5c1c e9c36a b98a34 6f4a14");
    gradient("lens", "d5e2ea ffffff 9fb1bd 62737f");
    gradient("rim", "4b5c6b 1d2935 0b1119", down);
    gradient("eye", "000000/0 000000/0 000000/0 06121f/.5", {}, true);
    gradient("beam", "fff3b0/.75 fff3b0/.15");
    gradient("cell", "fff8ec ffe6c7 f6bf8d", {}, true);
    gradient("nucleus", "efe4ff b99af0 7c4fd0", {cx: ".38", cy: ".34"}, true);
    gradient("mito", "ffe1d6 f39a86 c44f45", down);
    gradient("lyso", "e3ffe6 7fd58f 2f9150", {cx: ".36", cy: ".32"}, true);
    gradient("packet", "ffe3c2 f98a3c c2500c", {cx: ".36", cy: ".32"}, true);
    gradient("off", "eef0f2 c7ccd1 9aa1a8", down);
    return defs;
  }
  // The wall and the table run past the picture on every side, so a wide or short card has no empty edges.
  function room(pic, table, width) {
    rect(pic, -1500, -500, 4000, 1400, 0, paint("wall"));
    oval(pic, width / 2, table * .5, width * .56, table * .66, paint("glow"), detail);
    rect(pic, -1500, table, 4000, 800, 0, paint("table"));
    line(pic, `M-1500 ${table}H2500`, "#8ea0ae", 2.5, detail);
  }
  // The microscope: the lens that is in use points at the slide. turn is the focus knob, 0 to 100.
  const LENSES = [[40, "#d23b34", 36], [100, "#e8b923", 48], [400, "#2f7fd6", 60]];
  function microscope(pic, mag, slide, turn, waiting) {
    oval(pic, 126, 368, 118, 12, "#07101a", {opacity: .4, ...detail});
    path(pic, "M20 366V344Q20 324 44 324H206Q230 324 230 344V366Z", paint("steel"), {stroke: "#46596a", "stroke-width": 3});
    path(pic, "M44 330C2 270 6 158 66 104L92 74L124 104L112 126C72 168 72 256 108 330Z", paint("body"), {stroke: "#46596a", "stroke-width": 3});
    if (slide) path(pic, "M136 318L146 250H174L184 318Z", paint("beam"), detail);
    path(pic, "M134 324Q134 306 160 306T186 324Z", slide ? "#ffe98a" : "#8c9aa5", {stroke: "#46596a", "stroke-width": 2.5});
    // The stage, with the slide under its clips
    rect(pic, 84, 246, 146, 15, 4, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
    if (slide) {
      rect(pic, 106, 239, 108, 7, 1.5, "#dff1fb", {stroke: "#7fa2b8", "stroke-width": 1.5});
      rect(pic, 146, 237, 28, 5, 2, COLORS[slide].wall || COLORS[slide].cell, {class: "zsa-vm-solid"});
      line(pic, "M100 246Q112 230 128 238M220 246Q208 230 192 238", "#c9d6df", 4);
    }
    path(pic, "M84 108L118 76H142V122H112Z", paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
    // Eyepiece, body tube and the turning nosepiece with its three lenses
    rect(pic, 144, 14, 34, 44, 5, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
    rect(pic, 139, 8, 44, 12, 5, "#1b2733", {stroke: "#8fa3b4", "stroke-width": 2});
    rect(pic, 138, 56, 46, 74, 5, paint("body"), {stroke: "#46596a", "stroke-width": 3});
    const on = LENSES.findIndex(l => l[0] === mag), use = on < 0 ? 0 : on;
    [-1, 1, 0].forEach(side => {
      const [, band, len] = LENSES[(use + side + 3) % 3], g = group(pic, {transform: `translate(161 148) rotate(${-58 * side})`});
      rect(g, -12, 4, 24, len * .62, 3, paint("lens"), {stroke: "#46596a", "stroke-width": 2});
      path(g, `M-12 ${4 + len * .62}H12L7 ${len + 8}H-7Z`, paint("lens"), {stroke: "#46596a", "stroke-width": 2});
      rect(g, -12, 14, 24, 7, 0, band, {class: "zsa-vm-solid"});
    });
    path(pic, "M128 130H194Q192 156 161 160T128 130Z", paint("dark"), {stroke: "#8fa3b4", "stroke-width": 2});
    if (mag) caption(pic, 226, 112, "zsa-vm-svglabel", mag + "x");
    // The focus knob
    if (waiting) oval(pic, 62, 262, 36, 36, "none", {stroke: "#96fdd7", "stroke-width": 4});
    oval(pic, 62, 262, 29, 29, paint("dark"), {stroke: "#8fa3b4", "stroke-width": 3});
    const knobMark = group(pic, {id: "zsa-vm-knob", transform: `rotate(${turn * 2.7} 62 262)`});
    line(knobMark, "M62 240V250", "#96fdd7", 5);
    line(knobMark, "M62 284V274M40 262H50M84 262H74", "#6d8494", 3, detail);
    oval(pic, 62, 262, 13, 13, paint("steel"), {stroke: "#46596a", "stroke-width": 2});
  }
  // The words under the drawing. The drawing's title already says them, so screen readers skip these.
  function meter(parent, small, big, chip, good) {
    const box = el("div", {class: "zsa-vm-meter", "aria-hidden": "true"}, parent);
    if (big) el("p", {class: "zsa-vm-display"}, box, big);
    if (chip) el("p", {class: "zsa-vm-chip" + (good ? " zsa-vm-chip--good" : "")}, box, chip);
    const list = el("p", {class: "zsa-vm-meternote"}, box);
    small.forEach(text => el("span", {}, list, text));
  }
  function drawScope(parent, n) {
    const i = viewRow(n), pic = svg("svg", {viewBox: "0 0 640 400", class: "zsa-vm-scene", role: "img", "aria-labelledby": "zsa-vm-view-title"}, parent);
    svg("title", {id: "zsa-vm-view-title"}, pic, viewTitle(n, i));
    materials(pic);
    room(pic, 356, 640);
    const none = i < 0, now = none ? null : result(n, i);
    microscope(pic, none ? null : now.mag, none ? null : now.slide, none ? 0 : i < done[n] ? run.focus[n][i] : knob[n], placed[n]);
    path(pic, `M180 14L${CX - 60} ${CY - R - 4}L${CX - R - 8} ${CY + 20}Z`, "#96fdd7", {opacity: .1, ...detail});
    svg("circle", {cx: CX, cy: CY, r: R + 14, fill: paint("rim"), stroke: "#7f93a3", "stroke-width": 2.5}, pic);
    if (none) {
      svg("circle", {cx: CX, cy: CY, r: R, fill: "#dbe7ee"}, pic);
      svg("circle", {cx: CX, cy: CY, r: R, fill: paint("eye")}, pic);
      caption(pic, CX, CY - 4, "zsa-vm-svgdark", t("No slide yet"));
      meter(parent, [], t("Run Row 1 to start."));
      return;
    }
    const r = result(n, i), c = COLORS[r.slide], s = 2 * R / r.field, L = r.size * s;
    const sharpNow = i < done[n], b = sharpNow ? 0 : model.blur(run, n, i, knob[n]);
    const defs = svg("defs", {}, pic);
    svg("circle", {cx: CX, cy: CY, r: R}, svg("clipPath", {id: "zsa-vm-clip"}, defs));
    if (b > 0) svg("feGaussianBlur", {stdDeviation: b.toFixed(2)}, svg("filter", {id: "zsa-vm-blur", x: "-10%", y: "-10%", width: "120%", height: "120%"}, defs));
    const g = svg("g", {"clip-path": "url(#zsa-vm-clip)", filter: b > 0 ? "url(#zsa-vm-blur)" : null, class: "zsa-vm-view" + (fresh && sharpNow ? " zsa-vm-view--fresh" : "")}, pic);
    svg("rect", {x: CX - R, y: CY - R, width: 2 * R, height: 2 * R, fill: c.bg}, g);
    if (r.slide === "onion" || r.slide === "elodea") {
      const elodea = r.slide === "elodea", H = L / (elodea ? 2.4 : 3.2);
      brickPattern(defs, "zsa-vm-cells", c, L, H, (elodea ? 6 : 10) * s, elodea ? 2.5 * s : 0);
      svg("rect", {x: CX - R, y: CY - R, width: 2 * R, height: 2 * R, fill: "url(#zsa-vm-cells)"}, g);
    } else if (r.slide === "cheek") {
      // Loose, flat cheek cells on a jittered grid, each with a dark nucleus.
      const rand = scatter(n, i), gap = L * 1.2;
      for (let y = CY - R - gap / 2; y < CY + R + gap; y += gap) for (let x = CX - R - gap / 2; x < CX + R + gap; x += gap) {
        const cx = x + (rand() - 0.5) * gap * 0.5, cy = y + (rand() - 0.5) * gap * 0.5, pts = [];
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * 2 * Math.PI + rand() * 0.4, rr = L / 2 * (0.8 + rand() * 0.3);
          pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
        }
        // Round corners: a curve through the middle of each side.
        const mid = k => { const p = pts[k % 7], q = pts[(k + 1) % 7]; return ((p[0] + q[0]) / 2).toFixed(1) + " " + ((p[1] + q[1]) / 2).toFixed(1); };
        svg("path", {d: "M" + mid(6) + pts.map((p, k) => "Q" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " " + mid(k)).join("") + "Z", fill: c.cell, stroke: c.wall, "stroke-width": 1.8, opacity: 0.92}, g);
        svg("circle", {cx: cx.toFixed(1), cy: cy.toFixed(1), r: Math.max(1.5, 4 * s).toFixed(1), fill: c.nucleus}, g);
      }
    } else {
      // Bacteria at 400x: tiny purple rods, too small to see inside.
      const rand = scatter(n, i);
      for (let k = 0; k < 240; k++) {
        const x = CX - R + rand() * 2 * R, y = CY - R + rand() * 2 * R, a = rand() * 180;
        svg("rect", {x: (x - L / 2).toFixed(1), y: (y - 0.8).toFixed(1), width: Math.max(2, L).toFixed(1), height: 1.6, rx: 0.8, fill: c.cell,
          transform: "rotate(" + a.toFixed(0) + " " + x.toFixed(1) + " " + y.toFixed(1) + ")"}, g);
      }
    }
    svg("circle", {cx: CX, cy: CY, r: R + 1, fill: paint("eye"), ...detail}, pic);
    // A scale bar inside the view. What the view shows is written under the drawing.
    const bar = {40: 1000, 100: 500, 400: 100}[r.mag], px = bar * s, left = CX - px / 2, low = CY + R - 34;
    rect(pic, CX - 68, low - 34, 136, 48, 8, "#ffffff", {"fill-opacity": .93, stroke: "#1d2935", "stroke-width": 1.5});
    line(pic, `M${left} ${low + 4}H${left + px}M${left} ${low - 3}v14M${left + px} ${low - 3}v14`, "#0f2540", 4);
    caption(pic, CX, low - 12, "zsa-vm-svgdark", big(bar) + " µm");
    const clear = sharpNow || b === 0;
    meter(parent, [t("Slide: {slide}", {slide: t(SLIDES[r.slide])}), t("Magnification: {mag}x", {mag: r.mag}), t("Field width: {field} µm", {field: big(r.field)}), t("Scale bar: {n} µm", {n: big(bar)})],
      !sharpNow ? "" : n === 1 ? t("About {across} cells across", {across: r.across}) : n === 2 ? t("One cell: {size} µm", {size: r.size}) : t("{parts} of 3 parts found", {parts: r.parts}),
      clear ? t("In focus") : t("Out of focus"), clear);
  }
  // The focus knob: a slider from 0 to 100. Only the slide waiting on the stage can be focused.
  function drawKnob(parent, n) {
    const box = el("div", {class: "zsa-vm-focus"}, parent);
    el("label", {for: "zsa-vm-focusknob"}, box, t("Focus knob"));
    const i = viewRow(n), waiting = placed[n];
    const input = el("input", {type: "range", id: "zsa-vm-focusknob", min: 0, max: 100, step: 1, value: waiting ? knob[n] : i >= 0 ? run.focus[n][i] : 0,
      disabled: !waiting, "aria-describedby": "zsa-vm-focusstate", "data-zsa-key": "focus"}, box);
    const state = el("p", {class: "zsa-vm-focusstate", id: "zsa-vm-focusstate"}, box);
    const show = () => {
      const sharp = !waiting || model.sharp(run, n, i, knob[n]);
      state.className = "zsa-vm-focusstate" + (sharp && i >= 0 ? " zsa-vm-focusstate--sharp" : "");
      state.textContent = i < 0 ? t("Place a slide first.") : !waiting ? t("In focus.") : t("Out of focus. Turn the focus knob until the cells are sharp.");
    };
    show();
    input.addEventListener("input", () => {
      knob[n] = Number(input.value);
      if (model.sharp(run, n, i, knob[n])) { record(n, i); return; }
      // Only the blur changes while the knob turns, so the slider keeps focus and the drag is not interrupted.
      const blurNode = root.querySelector("#zsa-vm-blur feGaussianBlur");
      const mark = $("knob");
      if (mark) mark.setAttribute("transform", `rotate(${knob[n] * 2.7} 62 262)`);
      if (blurNode) blurNode.setAttribute("stdDeviation", model.blur(run, n, i, knob[n]).toFixed(2));
    });
  }
  // A row is recorded when its slide comes into focus.
  function record(n, i) {
    placed[n] = false;
    done[n] = i + 1;
    drawAll(done[n] < ROWS(n).length ? "predict:up" : "next");
    announce(rowText(n, i));
  }
  // Part 4: a model of a pancreas cell making a digestive enzyme. The stopped organelle is grey with a cross.
  function cellTitle(n, i) {
    if (i < 0) return t("Cell model: not run yet.");
    return t("Cell model: {trial}.", {trial: rowName(n, i)}) + " " + resultText(n, result(n, i)) + ".";
  }
  function drawCell(parent, n) {
    const i = viewRow(n), r = i >= 0 ? result(n, i) : null, broken = r ? r.broken : "none";
    const pic = svg("svg", {viewBox: "0 0 640 400", class: "zsa-vm-scene", role: "img", "aria-labelledby": "zsa-vm-view-title"}, parent);
    svg("title", {id: "zsa-vm-view-title"}, pic, cellTitle(n, i));
    materials(pic);
    rect(pic, -1500, -500, 4000, 1400, 0, paint("wall"));
    oval(pic, 300, 202, 420, 270, paint("glow"), detail);
    const off = key => broken === key;
    const cross = (x, y) => line(pic, `M${x - 17} ${y - 17}l34 34M${x + 17} ${y - 17}l-34 34`, "#b91c1c", 7);
    const label = (x, y, text, key) => {
      caption(pic, x, y, "zsa-vm-svglabel zsa-vm-svglabel--dark", text);
      if (off(key)) caption(pic, x, y + 20, "zsa-vm-svgstop", t("(stopped)"));
    };
    // The cell, with its double membrane line
    oval(pic, 296, 200, 284, 188, paint("cell"), {stroke: "#b4541f", "stroke-width": 9});
    oval(pic, 296, 200, 284, 188, "none", {stroke: "#ffd9b5", "stroke-width": 2.5, ...detail});
    // Nucleus
    svg("circle", {cx: 122, cy: 196, r: 64, fill: paint("nucleus"), stroke: "#5b32ab", "stroke-width": 4}, pic);
    for (let k = 0; k < 14; k++) oval(pic, 122 + 64 * Math.cos(k * .449), 196 + 64 * Math.sin(k * .449), 3.2, 3.2, "#efe4ff", detail);
    svg("circle", {cx: 138, cy: 182, r: 19, fill: "#5b32ab", opacity: .75}, pic);
    label(122, 284, t("Nucleus"), "nucleus");
    // Rough ER: folded sacs beside the nucleus, dotted with ribosomes. With the Golgi stopped, protein piles up inside.
    for (let k = 0; k < 4; k++) {
      const fold = `M206 ${130 + k * 32}q26 -20 50 0t50 0`;
      line(pic, fold, "#0b6377", 17); line(pic, fold, "#7fd6e4", 9, detail);
      for (let m = 0; m < 6; m++) oval(pic, 208 + m * 19, 118 + k * 32 + [2, -6, -2, 6, 14, 8][m], 2.8, 2.8, "#083c49", detail);
    }
    if (r && r.buildup === "protein") for (let k = 0; k < 12; k++) svg("circle", {cx: 222 + (k % 3) * 32, cy: 126 + Math.floor(k / 3) * 32 + [-3, 4, 4][k % 3], r: 7.5, fill: paint("packet"), stroke: "#7a2f06", "stroke-width": 1.5, class: "zsa-vm-solid"}, pic);
    label(256, 104, t("Rough ER"), "er");
    // Golgi apparatus: stacked arcs.
    for (let k = 0; k < 5; k++) {
      const arc = `M${350 + k * 3} ${168 + k * 15}q38 -20 ${76 - k * 6} 0`;
      line(pic, arc, off("golgi") ? "#7b828a" : "#8a4b0a", 12); line(pic, arc, off("golgi") ? "#cfd4d9" : "#f4b04d", 6, detail);
    }
    if (off("golgi")) cross(388, 192);
    label(388, 258, t("Golgi apparatus"), "golgi");
    // Mitochondria
    [[212, 338], [300, 350], [392, 338]].forEach(([x, y]) => {
      const edge = off("mitochondria") ? "#6b7280" : "#8f241c";
      oval(pic, x, y, 38, 17, paint(off("mitochondria") ? "off" : "mito"), {stroke: edge, "stroke-width": 3.5});
      line(pic, `M${x - 27} ${y + 2}q5 -14 9 0t9 0t9 0t9 0t9 0t9 0`, edge, 2.8);
    });
    if (off("mitochondria")) cross(300, 350);
    label(300, off("mitochondria") ? 298 : 312, t("Mitochondria"), "mitochondria");
    // Lysosomes. With them stopped, wastes (gray lumps) pile up.
    [[398, 70], [440, 78], [414, 104]].forEach(([x, y]) => svg("circle", {cx: x, cy: y, r: 16, fill: paint(off("lysosomes") ? "off" : "lyso"), stroke: off("lysosomes") ? "#6b7280" : "#1d6b37", "stroke-width": 3}, pic));
    if (off("lysosomes")) cross(418, 84);
    label(470, off("lysosomes") ? 130 : 140, t("Lysosomes"), "lysosomes");
    if (r && r.buildup === "wastes") [[96, 104], [160, 78], [330, 60], [500, 250], [120, 318], [194, 292], [486, 292]].forEach(([x, y]) =>
      path(pic, `M${x - 15} ${y}q-2 -14 12 -13q14 -7 17 6q8 14 -7 17q-16 7 -22 -10Z`, "#7c7468", {stroke: "#3f3a33", "stroke-width": 2, class: "zsa-vm-solid"}));
    // Packets carry the protein out through the membrane: one for every 5 packages per hour.
    const count = r ? Math.round(r.out / 5) : 0, moving = group(pic, {class: fresh ? "zsa-vm-packets" : null});
    for (let k = 0; k < count; k++) svg("circle", {cx: 626 - k * 19, cy: 200 + (k % 2 ? 13 : -9), r: 9, fill: paint("packet"), stroke: "#7a2f06", "stroke-width": 2, class: "zsa-vm-solid"}, moving);
    line(pic, "M592 240h36m-13 -12l13 12l-13 12", "#96fdd7", 5);
    const ran = r && i < done[n], pending = t("Not run yet");
    meter(parent, [t("Energy (ATP)") + ": " + (ran ? t(ATP[r.atp]) : pending), t("Cell model (too small to see with a light microscope)")],
      t("Protein out") + ": " + (ran ? t("{out} per hour", {out: r.out}) : pending));
  }
  // On phones keep one copy of the drawing in the task card, above the last result and the next trial. The full
  // results table follows the task card. On wider screens the drawing stays beside the card.
  const phone = matchMedia("screen and (max-width:600px)");
  let sceneBox, fresh = false;
  function placeScene() {
    const task = $("task"), bench = $("bench");
    if (phone.matches !== (task.nextElementSibling === bench)) {
      if (bench.contains(document.activeElement)) {
        if (phone.matches) bench.before(task); else bench.after(task);
      } else if (phone.matches) task.after(bench); else task.before(bench);
    }
    const result = task.querySelector(".zsa-vm-observe") || task.querySelector(".zsa-vm-example-box");
    if (!phone.matches) {
      if (sceneBox.parentNode !== bench) bench.prepend(sceneBox);
      return result;
    }
    const action = task.querySelector('[data-zsa-key="example"], [data-zsa-key="run"]:enabled');
    const anchor = result || task.querySelector(".zsa-vm-intro");
    anchor.before(sceneBox);
    // When the last result and the next button do not fit on the screen with the drawing, the drawing goes to the button.
    if (result && action && action.getBoundingClientRect().bottom - sceneBox.getBoundingClientRect().top > innerHeight - 16) action.parentElement.before(sceneBox);
    return result;
  }
  function showTrial() {
    if (!sceneBox) return;
    const active = document.activeElement;
    if (!["example", "run", "focus"].includes(active.dataset.zsaKey) &&
        !active.matches(".zsa-vm-example-box, .zsa-vm-observe")) return;
    const scene = sceneBox.getBoundingClientRect(), box = active.getBoundingClientRect();
    const top = Math.min(scene.top, box.top) - 8, bottom = Math.max(scene.bottom, box.bottom) + 8;
    if (bottom - top > innerHeight) {
      active.scrollIntoView({block: "nearest", behavior: "instant"});
      return;
    }
    if (top < 0 || bottom > innerHeight) {
      window.scrollBy({top: top < 0 ? top : bottom - innerHeight, behavior: "instant"});
    }
  }
  phone.addEventListener("change", () => {
    const active = document.activeElement;
    placeScene();
    if (sceneBox.contains(active)) active.focus();
    showTrial();
  });
  matchMedia("(orientation: landscape)").addEventListener("change", showTrial);
  $("task").addEventListener("focusin", e => {
    if (e.target.matches(":focus-visible")) showTrial();
  });

  // A label can be wider in Spanish than the space it has in the drawing: narrow it just enough to fit.
  function fitLabels(box) {
    const fit = () => box.querySelectorAll("svg.zsa-vm-scene text").forEach(node => {
      node.removeAttribute("textLength");
      const x = Number(node.getAttribute("x")), wide = node.getBBox().width;
      const room = (node.getAttribute("text-anchor") === "middle" ? 2 * Math.min(x, 640 - x) : 640 - x) - 6;
      if (wide <= room || room <= 0) return;
      node.setAttribute("textLength", String(Math.floor(room)));
      node.setAttribute("lengthAdjust", "spacingAndGlyphs");
    });
    fit();
    document.fonts.ready.then(fit);
  }
  function drawBench(key) {
    if (sceneBox) sceneBox.remove();
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    const box = el("div", {class: "zsa-vm-scenebox"}, bench);
    const title = el("h2", {class: "zsa-vm-benchtitle"}, box, (SCOPE(part) ? t("Microscope") : t("Cell model")) + " ");
    el("span", {}, title, t(PARTS[part]));
    sceneBox = box;
    if (SCOPE(part)) { drawScope(box, part); drawKnob(box, part); } else drawCell(box, part);
    fitLabels(box);
    resultsTable(bench, part);
    fresh = false;
    if (keep) focusKey(keep);
  }
  function predCell(row, n, i) {
    const td = el("td", {}, row);
    if (i === 0) { td.textContent = t("Worked example"); return; }
    const p = preds[n][i];
    if (!p) return;
    el("span", {"aria-hidden": "true"}, td, ARROWS[p] + " ");
    el("span", {}, td, t(PREDICT[n][p]));
  }
  // The columns of each part's table: [heading, cell text from a result].
  function columns(n) {
    if (n === 1) return [[t("Field width (µm)"), r => big(r.field)], [t("Onion cells across (about)"), r => String(r.across)]];
    if (n === 2) return [[t("Length of one cell (µm)"), r => String(r.size)], [t("Cells across the field (about)"), r => String(r.across)]];
    if (n === 3) return [[t("Nucleus"), r => yesNo(r.nucleus)], [t("Cell wall"), r => yesNo(r.wall)], [t("Chloroplasts"), r => yesNo(r.chloroplasts)], [t("Parts found"), r => String(r.parts)]];
    return [[t("Energy (ATP)"), r => t(ATP[r.atp])], [t("Protein sent out (per hour)"), r => String(r.out)], [t("What builds up"), r => t(BUILDUP[r.buildup])]];
  }
  function resultsTable(parent, n) {
    const caption = t("{part}: results", {part: t(PARTS[n])});
    const wrap = el("div", {class: "zsa-vm-tablewrap", tabindex: "0", role: "region", "aria-label": caption}, parent);
    const table = el("table", {class: "zsa-vm-table"}, wrap);
    el("caption", {}, table, caption);
    const hr = el("tr", {}, el("thead", {}, table));
    const cols = columns(n);
    const first = n === 1 ? t("Magnification") : n === 4 ? t("Organelle stopped") : t("Slide");
    [t("Row"), first, t("Prediction")].concat(cols.map(c => c[0])).forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    ROWS(n).forEach((trial, i) => {
      const ran = i < done[n], row = el("tr", {class: ran ? null : "zsa-vm-notyet"}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      el("td", {class: n === 4 && trial.broken !== "none" ? "zsa-vm-off" : null}, row,
        n === 1 ? trial.mag + "x" : n === 4 ? t(ORGANELLE[trial.broken]) : t(SLIDES[trial.slide]));
      predCell(row, n, i);
      const r = result(n, i);
      cols.forEach((c, j) => el("td", {class: j === cols.length - 1 && n !== 4 ? "zsa-vm-num" : null}, row, ran ? c[1](r) : j === 0 ? t("Not run yet") : ""));
    });
  }

  // ---- The task card ----
  function drawTask(key) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-vm-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-vm-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    stepPart(task, part);
    const result = placeScene();
    if (result && ["predict:up", "next"].includes(key)) {
      result.tabIndex = -1;
      result.focus({preventScroll:true});
      showTrial();
    } else if (inside && keep) {
      focusKey(keep);
      showTrial();
    }
  }
  const HOW = {
    1: w("Put the onion skin slide under the microscope. Look at it at 40x, 100x and 400x. Count about how many onion cells fit across the bright circle, the field of view."),
    2: w("Look at four slides at 400x. The field of view is 450 µm wide. Use the scale bar to measure the length of one cell. 1 mm = 1,000 µm."),
    3: w("Look at four slides at 400x. Check each cell for three parts: a nucleus, a cell wall and chloroplasts. Bacteria are too small to see inside at 400x, so their slide label lists what scientists found with stronger microscopes."),
    4: w("This is a model of a pancreas cell. It makes a digestive enzyme, a protein, and sends it out of the cell. The nucleus, ER, Golgi apparatus, vesicles and mitochondria all work together. Stop one organelle and count the protein the cell sends out.")
  };
  const VARIABLE = {
    1: w("Only the magnification changes. The slide stays the same."),
    2: w("Only the slide changes. The magnification stays at 400x."),
    3: w("Only the slide changes. The magnification stays at 400x."),
    4: w("Each row stops one organelle. Everything else keeps working.")
  };
  function exampleText(n) {
    const r = result(n, 0);
    if (n === 1) return t("Worked example. Row 1 is the onion skin at 40x. The focus knob was turned until the cells were sharp. The field is {field} µm wide, and about {across} onion cells fit across it.", {field: big(r.field), across: r.across});
    if (n === 2) return t("Worked example. Row 1 is the onion skin at 400x, in focus. One onion cell is {size} µm long, so about {across} fit across the 450 µm field.", {size: r.size, across: r.across});
    if (n === 3) return t("Worked example. Row 1 is cheek cells at 400x, in focus. Each cell has a nucleus but no cell wall and no chloroplasts: 1 of 3 parts found. Cheek cells are animal cells.");
    return t("Worked example. Row 1 is a healthy cell with nothing stopped. The mitochondria make plenty of ATP, and the cell sends out {out} packages of protein per hour.", {out: r.out});
  }
  function rowText(n, i) {
    const r = result(n, i), dir = model.rowDirection(run, n, i);
    const parts = [t("Row {n}, {trial}: {result}.", {n: i + 1, trial: rowName(n, i), result: resultText(n, r)}),
      t("Compared with Row {prev}, {change}.", {prev: i, change: t(CHANGE[n][dir])})];
    parts.push(preds[n][i] === dir ? t("Your prediction matched.") : t("Your prediction did not match. A surprise is a chance to learn: look closely at the picture and the table."));
    return parts.join(" ");
  }
  function exampleBox(parent, text) {
    const box = el("div", {class: "zsa-vm-example-box"}, parent);
    el("p", {class: "zsa-vm-example-title"}, box, t("Row 1: worked example"));
    el("p", {}, box, text);
  }
  function lastResult(parent, n, i) {
    const matched = preds[n][i] === model.rowDirection(run, n, i);
    const box = el("div", {class: "zsa-vm-observe" + (matched ? "" : " zsa-vm-observe--surprise")}, parent);
    el("p", {class: "zsa-vm-observetitle"}, box, t("Last result"));
    el("p", {}, box, rowText(n, i));
  }
  // Step badges: Row 1 (the worked example), then the later rows.
  function badges(parent, count, next) {
    const ol = el("ol", {class: "zsa-vm-badges", "aria-label": t("Rows")}, parent);
    for (let i = 0; i < count; i++) {
      const state = i < next ? "done" : i === next ? "now" : "later";
      const li = el("li", {class: "zsa-vm-badge zsa-vm-badge--" + state}, ol);
      el("span", {"aria-hidden": "true"}, li, String(i + 1));
      el("span", {class: "zsa-sr-only"}, li, t("Row {n}", {n: i + 1}) + " " + t(state === "done" ? w("(done)") : state === "now" ? w("(now)") : w("(next)")));
    }
  }
  // The 1-tap prediction: three toggle buttons. Run stays locked until one is chosen.
  function predictRow(parent, o) {
    const g = el("div", {class: "zsa-vm-predict", role: "group", "aria-labelledby": "zsa-vm-predict-label"}, parent);
    el("p", {class: "zsa-vm-legend", id: "zsa-vm-predict-label"}, g, o.legend);
    const row = el("div", {class: "zsa-vm-predictbtns"}, g);
    ["up", "same", "down"].forEach(dir => {
      const b = el("button", {type: "button", class: "zsa-btn zsa-vm-predbtn", "aria-pressed": o.value === dir ? "true" : "false", "data-zsa-key": "predict:" + dir}, row);
      el("span", {class: "zsa-vm-arrow", "aria-hidden": "true"}, b, ARROWS[dir]);
      el("span", {}, b, t(o.words[dir]));
      b.addEventListener("click", () => o.onPick(dir));
    });
    const runRow = el("div", {class: "zsa-vm-row"}, parent);
    button(o.runLabel, "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "run", disabled: !o.value, "aria-describedby": o.value ? null : "zsa-vm-locked"}, runRow, o.onRun);
    if (!o.value) el("p", {class: "zsa-vm-small", id: "zsa-vm-locked"}, parent, t("Tap a prediction first. Then Run unlocks."));
  }
  const DONE_TEXT = {
    1: w("All three magnifications are tested. Higher magnification makes each cell look bigger, so fewer cells fit across the field. The field of view gets smaller as the magnification goes up."),
    2: w("All four slides are measured. The plant and animal cells are 50 to 250 µm long, but a bacterium is only a few µm long. Eukaryotic cells are usually much bigger than prokaryotic cells."),
    3: w("All four slides are checked. The cheek cell has a nucleus but no cell wall, so it is an animal cell. Onion and Elodea cells have a nucleus and a cell wall, so they are plant cells, and only the green Elodea leaf has chloroplasts. The bacterium has no nucleus, so it is prokaryotic."),
    4: w("All four rows are tested. With the lysosomes stopped, the same protein went out, but wastes built up. With the mitochondria stopped, ATP ran low, so very little protein went out. With the Golgi apparatus stopped, no protein went out. Organelles depend on one another.")
  };
  function stepPart(task, n) {
    const rows = ROWS(n), next = done[n];
    badges(task, rows.length, next);
    // The trial comes first, next to the drawing. How the test is done follows it.
    const method = () => {
      if (next > 1) exampleBox(task, exampleText(n));
      el("p", {}, task, t(HOW[n]));
      el("p", {class: "zsa-vm-variable"}, task, t(VARIABLE[n]));
    };
    if (next === 0) {
      el("p", {class: "zsa-vm-intro"}, task, t("Start with the worked example in Row 1."));
      button(t("Run the example trial (Row 1)"), "play", {class: "zsa-btn zsa-btn--primary zsa-vm-example", "data-zsa-key": "example"}, el("div", {class: "zsa-vm-row"}, task), () => {
        done[n] = 1;
        placed[n] = false;
        fresh = true;
        drawAll("predict:up");
        announce(exampleText(n));
      });
      method();
      return;
    }
    if (next > 1) lastResult(task, n, next - 1);
    else exampleBox(task, exampleText(n));
    if (next < rows.length) {
      el("h3", {class: "zsa-vm-rowtitle"}, task, t("Row {n}: {trial}", {n: next + 1, trial: rowName(n, next)}));
      if (placed[n]) {
        const box = el("div", {class: "zsa-vm-observe"}, task);
        el("p", {class: "zsa-vm-observetitle"}, box, t("Now focus"));
        el("p", {}, box, t("The slide is on the stage. Turn the focus knob under the microscope view until the cells are sharp. The row is recorded when they are."));
        button(t("Go to the focus knob"), "arrow", {"data-zsa-key": "tofocus"}, el("div", {class: "zsa-vm-row"}, task), () => focusKey("focus"));
        method();
        return;
      }
      predictRow(task, {
        legend: t("Predict: compared with Row {prev} ({before}), what will the {measure} be in Row {n}?",
          {prev: next, before: rowName(n, next - 1), measure: t(MEASURES[n]), n: next + 1}),
        words: PREDICT[n], value: preds[n][next], runLabel: SCOPE(n) ? t("Place the slide") : t("Run the trial"),
        onPick: dir => { preds[n][next] = dir; drawAll("run"); announce(t("Prediction: {word}. Run is unlocked.", {word: t(PREDICT[n][dir])})); },
        onRun: () => {
          if (!SCOPE(n)) { done[n] = next + 1; fresh = true; drawAll(done[n] < rows.length ? "predict:up" : "next"); announce(rowText(n, next)); return; }
          placed[n] = true;
          knob[n] = 0;
          drawAll("focus");
          announce(t("The slide is on the stage and out of focus. Turn the focus knob until the cells are sharp."));
        }
      });
      method();
      return;
    }
    const box = el("div", {class: "zsa-vm-done"}, task);
    el("p", {}, box, t(DONE_TEXT[n]));
    if (n < 4) button(t("Go on to {part}", {part: t(PARTS[n + 1])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-vm-row"}, box), () => goPart(n + 1));
    method();
  }

  // ---- Copy my data: every row of every part, with its prediction ----
  function dataRows() {
    const rows = [[t("Activity"), t("Virtual Microscope and Cell Structure Lab")], [t("Run number (seed)"), String(seed)]];
    [1, 2, 3, 4].forEach(n => ROWS(n).forEach((trial, i) => {
      const label = t("{part}, Row {n}: {trial}", {part: t(PARTS[n]), n: i + 1, trial: rowName(n, i)});
      if (i >= done[n]) { rows.push([label, kit.BLANK]); return; }
      const res = resultText(n, result(n, i));
      rows.push([label, i === 0 ? t("Worked example. Result: {result}", {result: res})
        : t("Prediction: {arrow} {word}. Result: {result}", {arrow: ARROWS[preds[n][i]], word: t(PREDICT[n][preds[n][i]]), result: res})]);
    }));
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + seed)]);
    return rows;
  }
  function drawData() {
    const wrap = $("datawrap");
    const active = document.activeElement;
    const keep = active && wrap.contains(active) ? active.getAttribute("data-zsa-key") : null;
    wrap.replaceChildren();
    kit.dataPanel(wrap, {prefix: "zsa-vm", t, rows: dataRows(), button});
    if (!checking) {
      const more = el("div", {class: "zsa-vm-row"}, wrap);
      button(t("Try a new run"), "refresh", {"data-zsa-key": "another"}, more, askNew);
    }
    if (keep) focusKey(keep);
  }

  // ---- Whole page ----
  function drawAll(key) {
    drawBench(); drawTrack(); drawTask(key); drawData();
  }
  function render() { drawBar(); drawTerms(); drawTrack(); drawBench(); drawTask(); drawData(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-vm-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-vm:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's (1234),
  // so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's part. Rows
  // already run are kept. Focus stays on the Set up the lab button. No prediction or row is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    render();
  }
  root.addEventListener("zsa-vm:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
