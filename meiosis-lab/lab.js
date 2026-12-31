(function () {
  "use strict";
  // Meiosis and Crossing Over Lab: the page. One model cell per run, four parts.
  //   Part 1, Halving the chromosomes: follow the cell through meiosis, one stage at a time. Count the chromosomes.
  //   Part 2, Independent assortment: 1 to 4 pairs of chromosomes. Count the kinds of gametes.
  //   Part 3, Crossing over: two genes 10, 20, 40 and 4 squares apart. Count the gametes with a new combination.
  //   Part 4, Nondisjunction: normal meiosis, an error in meiosis II, an error in meiosis I. Count the wrong gametes.
  // Every part has a worked example (Row 1, a button that runs it) and a 1-tap prediction (more, same, fewer) before
  // Run unlocks on each later row. A key terms bar glosses six words with their Spanish (or English). All text comes
  // from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Nothing is typed. Nothing
  // is stored or sent: the run lives in the URL (?seed=) so a reload, a language switch or a teacher's link opens the
  // same model cell.
  const root = document.querySelector('[data-zsa-activity="meiosis-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-ms:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ms:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-ms-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const checking = params.get("check") === "1";
  const LESSON = "https://zornscience.org/science/biology/unit-10-heredity/meiosis/";
  const ACTIVITY = "https://activities.zornscience.org/meiosis-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-ms-runbar", "zsa-ms-terms", "zsa-ms-track", "zsa-ms-bench", "zsa-ms-task", "zsa-ms-datawrap", "zsa-ms-live", "zsa-ms-check"]);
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
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-ms-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // Lower-case only the first letter, so "Error in meiosis I" keeps its capital I.
  const low = text => text.charAt(0).toLowerCase() + text.slice(1);


  // ---- Names ----
  const PARTS = {1: w("Halving the chromosomes"), 2: w("Independent assortment"), 3: w("Crossing over"), 4: w("Nondisjunction")};
  const STAGES = {start: w("Before copying"), copied: w("After copying"), meiosis1: w("After meiosis I"), meiosis2: w("After meiosis II")};
  const ERRORS = {none: w("Normal meiosis"), meiosis2: w("Error in meiosis II"), meiosis1: w("Error in meiosis I")};
  const MEASURES = {1: w("number of chromosomes in each cell"), 2: w("number of kinds of gametes"), 3: w("number of gametes with a new combination"), 4: w("number of gametes with the wrong number")};
  const WORDS = {up: w("More"), same: w("Same"), down: w("Fewer")};
  const PREDICT = {1: WORDS, 2: WORDS, 3: WORDS, 4: WORDS};
  const CHANGE = {
    1: {up: w("each cell has more chromosomes"), same: w("each cell has the same number of chromosomes"), down: w("each cell has fewer chromosomes")},
    2: {up: w("the cell can make more kinds of gametes"), same: w("the cell can make the same number of kinds of gametes"), down: w("the cell can make fewer kinds of gametes")},
    3: {up: w("more gametes have a new combination"), same: w("the same number of gametes have a new combination"), down: w("fewer gametes have a new combination")},
    4: {up: w("more gametes have the wrong number of chromosomes"), same: w("the same number of gametes have the wrong number of chromosomes"), down: w("fewer gametes have the wrong number of chromosomes")}
  };
  const ARROWS = {up: "↑", same: "→", down: "↓"};
  // The name of a trial: the stage in Part 1, the pairs in Part 2, the distance between the genes in Part 3, the error
  // in Part 4.
  function trialName(trial) {
    if (trial.kind === "stage") return t(STAGES[trial.stage]);
    if (trial.kind === "pairs") return trial.pairs === 1 ? t("1 pair of chromosomes") : t("{n} pairs of chromosomes", {n: trial.pairs});
    if (trial.kind === "genes") return t("Genes {d} squares apart", {d: trial.distance});
    return t(ERRORS[trial.error]);
  }
  const rowName = (n, i) => trialName(model.PARTS[n][i]);
  // 2 x 2 x 2 for three pairs: how the kinds of gametes are counted.
  const times = p => Array(p).fill("2").join(" × ");
  // The chromosomes in each gamete, in a list: 4, 4, 2, 2.
  const list = gametes => gametes.join(", ");
  // Every value a row gives, in one line for the data panel and the screen reader.
  function resultText(n, r) {
    if (n === 1) {
      const cells = r.cells === 1 ? t("1 cell with {c} chromosomes", {c: r.chromosomes}) : t("{cells} cells, each with {c} chromosomes", {cells: r.cells, c: r.chromosomes});
      return cells + "; " + (r.dna === 1 ? t("1 unit of DNA in each cell") : t("{dna} units of DNA in each cell", {dna: r.dna}));
    }
    if (n === 2) return t("{kinds} kinds of gametes ({math})", {kinds: r.kinds, math: times(r.pairs)});
    if (n === 3) return t("{recombinant} of 100 gametes have a new combination (Ab or aB)", {recombinant: r.recombinant});
    if (r.error === "none") return t("All 4 gametes have {c} chromosomes", {c: run.pairs});
    return t("Gametes with {list} chromosomes; {wrong} of 4 have the wrong number", {list: list(r.gametes), wrong: r.wrong});
  }

  // ---- State ----
  // done[n]: rows of part n recorded. preds[n][i]: the prediction for row i.
  let seed, run, part = 1, confirmNew = false, openTerm = null;
  let done, preds;
  function clearWork() {
    done = {1: 0, 2: 0, 3: 0, 4: 0};
    preds = {1: [], 2: [], 3: [], 4: []};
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
    const info = el("div", {class: "zsa-ms-barinfo"}, bar);
    el("p", {class: "zsa-ms-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-ms-barmeta"}, info, t("Model cell ready: {pairs} pairs of chromosomes (2n = {diploid}).", {pairs: run.pairs, diploid: 2 * run.pairs}));
    const side = el("div", {class: "zsa-ms-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-ms-confirm", id: "zsa-ms-confirm"}, side, t("A new run gives a new model cell and clears your results. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-ms-confirm"}, side, startNew);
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
    announce(t("New run. The model cell is new, and your results are cleared."));
    $("task-title").focus();
  }

  // ---- Key terms bar: six words, each with a short gloss and its Spanish (or, in Spanish, its English) ----
  const TERMS = [
    ["homologous", w("homologous chromosomes"), w("A matching pair of chromosomes, one from each parent. They carry the same genes.")],
    ["diploid", w("diploid"), w("A cell with two sets of chromosomes (2n), one set from each parent, like a body cell.")],
    ["haploid", w("haploid"), w("A cell with one set of chromosomes (n), like an egg or a sperm cell.")],
    ["gamete", w("gamete"), w("A sex cell, such as an egg or a sperm cell. Meiosis makes gametes.")],
    ["crossing", w("crossing over"), w("Homologous chromosomes swap matching pieces in meiosis I. This makes new combinations of alleles.")],
    ["nondisjunction", w("nondisjunction"), w("Chromosomes do not separate in meiosis, so a gamete gets one too many or too few.")]
  ];
  // The other language's word: the Spanish from data.js on an English page, the English key on a Spanish page.
  const otherWord = term => i18n.lang === "es" ? term : data.copy.es[term];
  function drawTerms() {
    const box = $("terms");
    box.replaceChildren();
    const head = el("div", {class: "zsa-ms-termshead"}, box);
    icon("book", head);
    el("h2", {id: "zsa-ms-terms-title"}, head, t("Key terms"));
    el("p", {class: "zsa-ms-small zsa-ms-termsnote"}, head, t("Tap a word to see what it means."));
    const list = el("div", {class: "zsa-ms-termlist", role: "group", "aria-labelledby": "zsa-ms-terms-title"}, box);
    TERMS.forEach(([id, term]) => {
      button(t(term), null, {class: "zsa-btn zsa-ms-term", "aria-expanded": openTerm === id ? "true" : "false", "aria-controls": "zsa-ms-gloss", "data-zsa-key": "term:" + id}, list, () => {
        openTerm = openTerm === id ? null : id;
        drawTerms(); focusKey("term:" + id);
        if (openTerm) announce(glossText(id));
      });
    });
    const gloss = el("div", {class: "zsa-ms-gloss", id: "zsa-ms-gloss", hidden: !openTerm}, box);
    if (openTerm) {
      const [, term, def] = TERMS.find(x => x[0] === openTerm);
      const p = el("p", {}, gloss);
      el("strong", {}, p, cap(t(term)));
      // Only the other-language word carries its lang, so a screen reader reads it with the right voice.
      const [before, after] = t(i18n.lang === "es" ? w("in English: {word}") : w("in Spanish: {word}"), {word: "\u0000"}).split("\u0000");
      const other = el("span", {class: "zsa-ms-other"}, p, " (" + before);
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
      const li = el("li", {class: "zsa-ms-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-ms-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-ms-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-ms-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- The bench: the meiosis tracker (Part 1), the gametes (parts 2 and 4) or a chromosome pair (Part 3) ----
  const BENCH = {1: w("Meiosis tracker"), 2: w("Kinds of gametes"), 3: w("A chromosome pair"), 4: w("Four gametes")};
  // A drawing stream, so the same run always draws the same picture.
  const scatter = (n, i) => model.random((seed ^ (n * 7919 + i * 104729)) >>> 0);
  const W = 640, TALL = 360;
  // Helpers first. All sizes are drawing units; nothing here feeds the results.
  const paint = name => "url(#zsa-ms-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  const caption = (p, x, y, cls, text, anchor) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls, "aria-hidden": "true"}, p, text);
  // detail: shading that high contrast mode leaves out.
  const detail = {class: "zsa-ms-detail"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-ms-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [color, opacity] = spec.split("/");
        svg("stop", {offset: i / (stops.length - 1), "stop-color": "#" + color, "stop-opacity": opacity}, g);
      });
    }
    const down = {x2: 0, y2: 1};
    gradient("glow", "bfe6ff/.32 bfe6ff/.1 bfe6ff/0", {}, true);
    gradient("cell", "f3fffb c9efe4 8fcfc4", {}, true);
    gradient("screen", "0b1b2c 15324a", down);
    gradient("display", "041512 08251f", down);
    return defs;
  }
  // The microscope's screen: dark, lit in the middle, with a few specks out of focus. It runs past the picture.
  function scene(parent, title) {
    const pic = svg("svg", {viewBox: "0 0 " + W + " " + TALL, class: "zsa-ms-scene", role: "img", "aria-labelledby": "zsa-ms-view-title"}, parent);
    svg("title", {id: "zsa-ms-view-title"}, pic, title);
    materials(pic);
    rect(pic, -1500, -500, 4000, 1400, 0, paint("screen"));
    oval(pic, 300, 150, 420, 230, paint("glow"), detail);
    const rand = scatter(9, 0), specks = group(pic, detail);
    for (let k = 0; k < 16; k++) oval(specks, Math.round(rand() * W), Math.round(rand() * TALL), 3 + rand() * 7, 3 + rand() * 7, "#bfe6ff", {opacity: .1});
    return pic;
  }
  const text = (pic, x, y, cls, words, anchor) => svg("text", {x, y, class: cls, "text-anchor": anchor || null, "aria-hidden": "true"}, pic, words);
  // Words on lines of at most max characters (a long word gets a line of its own).
  function wrap(label, max) {
    const lines = [];
    label.split(" ").forEach(word => {
      const last = lines.length - 1;
      if (last >= 0 && (lines[last] + " " + word).length <= max) lines[last] += " " + word; else lines.push(word);
    });
    return lines;
  }
  // The mother's chromosomes are blue and the father's orange. Pair k is shorter than pair k - 1.
  const MOM = "#1d4ed8", DAD = "#c2410c", LINE = "#0f172a";
  const side = color => color === MOM ? "mom" : "dad";
  // One chromosome, standing up, centered at (x, y): one rod, or two copies joined at the middle once it is copied.
  // thick is the width of a rod.
  function chromosome(pic, x, y, len, thick, color, copied) {
    const g = group(pic, {transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`}), h = len / 2;
    const rod = bend => {
      const far = bend * thick * 1.25, near = bend * thick * .35, d = `M${far} ${-h}Q${near} ${-h * .4} ${near} 0Q${near} ${h * .4} ${far} ${h}`;
      line(g, d, color, thick, {class: "zsa-ms-" + side(color)});
      line(g, `M${far - thick * .18} ${-h + 1}Q${near - thick * .18} ${-h * .4} ${near - thick * .18} ${-h * .22}`, "#ffffff", thick * .22, {opacity: .55, ...detail});
    };
    if (copied) { rod(-1); rod(1); svg("circle", {cx: 0, cy: 0, r: (thick * .62).toFixed(1), fill: LINE, class: "zsa-ms-solid"}, g); }
    else { rod(.2); }
  }
  // A cell (a circle) holding chromosomes: list of [pair, color, copied]. More than four go in two rows. fresh cells
  // grow in once. wrong gets a red dashed outline.
  function cell(pic, cx, cy, radius, chromosomes, options) {
    const o = options || {}, g = group(pic, {class: "zsa-ms-cell" + (o.fresh ? " zsa-ms-fresh" : "") + (o.wrong ? " zsa-ms-wrong" : "")});
    if (!o.wrong) svg("circle", {cx, cy, r: radius + 5, fill: "#9ff0dd", opacity: .16, ...detail}, g);
    svg("circle", {cx, cy, r: radius, fill: paint("cell"), stroke: o.wrong ? "#ff5a45" : "#e6fff8", "stroke-width": o.wrong ? 5 : 2.5, "stroke-dasharray": o.wrong ? "9 6" : null}, g);
    line(g, `M${cx - radius * .72} ${cy - radius * .42}Q${cx - radius * .5} ${cy - radius * .76} ${cx - radius * .1} ${cy - radius * .84}`, "#ffffff", radius * .07, {opacity: .9, ...detail});
    const rows = chromosomes.length > 4 ? 2 : 1, perRow = Math.ceil(chromosomes.length / rows);
    const gap = Math.min(radius * .46, radius * 1.36 / Math.max(perRow, 1)), size = radius * (rows === 2 ? .62 : .95), thick = Math.max(3.4, Math.min(8, gap * .26));
    chromosomes.forEach(([k, color, copied], j) => {
      const row = Math.floor(j / perRow), col = j % perRow, inRow = Math.min(perRow, chromosomes.length - row * perRow);
      chromosome(g, cx + (col - (inRow - 1) / 2) * gap, cy + (rows === 2 ? (row - .5) * radius * .82 : 0), size * (1 - k * .15), thick, color, copied);
    });
  }
  // An empty place on the screen, before the first trial of a part.
  function waiting(pic) {
    svg("circle", {cx: 228, cy: 150, r: 84, fill: "#bfe6ff", "fill-opacity": .07, stroke: "#8fb0c8", "stroke-width": 2.5}, pic);
    wrap(t("Run Row 1 to start."), 13).forEach((words, j, all) => text(pic, 228, 157 + (j - (all.length - 1) / 2) * 24, "zsa-ms-svgsmall", words, "middle"));
  }
  // Part 1: four stages, left to right. A stage not yet run is a dashed box.
  function trackerTitle(n, i) {
    if (i < 0) return t("Meiosis tracker: not run yet.");
    const lines = [];
    for (let k = 0; k <= i; k++) lines.push(rowName(n, k) + ": " + resultText(n, result(n, k)));
    return t("Meiosis tracker.") + " " + lines.join(". ") + ".";
  }
  function drawTracker(parent, n) {
    const i = done[n] - 1, pic = scene(parent, trackerTitle(n, i)), P = run.pairs;
    // Which parent's chromosome of each pair goes to the first cell of meiosis I: random, but the same for this run.
    const rand = scatter(1, 0), first = Array.from({length: P}, () => rand() < 0.5);
    const both = copied => { const out = []; for (let k = 0; k < P; k++) out.push([k, MOM, copied], [k, DAD, copied]); return out; };
    const half = (side, copied) => Array.from({length: P}, (_, k) => [k, first[k] === side ? MOM : DAD, copied]);
    model.STAGES.forEach((stage, k) => {
      const x = 80 + k * 160, now = k === i && fresh;
      if (k > 0) line(pic, "M" + (x - 90) + " 138h20m-8 -8l8 8-8 8", k > i ? "#5d7a92" : "#96fdd7", 4);
      const name = wrap(t(STAGES[stage]).replace(/ (II?)$/, "\u00a0$1"), 13);
      name.forEach((words, m) => text(pic, x, 288 + m * 21, "zsa-ms-svgsmall", words, "middle"));
      if (k > i) {
        rect(pic, x - 56, 82, 112, 112, 22, "#bfe6ff", {"fill-opacity": .07, stroke: "#8fb0c8", "stroke-width": 2.5, "stroke-dasharray": "7 6"});
        text(pic, x, 148, "zsa-ms-svgtext", "?", "middle");
        return;
      }
      const r = result(n, k), o = {fresh: now};
      if (k === 0) cell(pic, x, 138, 62, both(false), o);
      else if (k === 1) cell(pic, x, 138, 62, both(true), o);
      else if (k === 2) [true, false].forEach((first, m) => cell(pic, x, 78 + m * 124, 55, half(first, true), o));
      else [true, false].forEach((first, m) => [0, 1].forEach(c => cell(pic, x, 38 + (m * 2 + c) * 67, 30, half(first, false), o)));
      text(pic, x, 344, "zsa-ms-svglabel", r.chromosomes === 1 ? t("1 chromosome") : t("{c} chromosomes", {c: r.chromosomes}), "middle");
    });
  }
  // The display beside a drawing: a label and its value, one under the other, wrapped to stay inside it.
  function panel(pic, lines) {
    let y = 62;
    rect(pic, 474, 24, 156, 236, 14, paint("display"), {stroke: "#3b5160", "stroke-width": 2.5});
    lines.forEach(([label, v]) => {
      wrap(label, 15).forEach((words, j) => { if (j) y += 20; text(pic, 486, y, "zsa-ms-svgpanel", words); });
      text(pic, 486, y + 32, "zsa-ms-svgvalue", v);
      y += 82;
    });
  }
  function legend(pic) {
    [[24, MOM, t("From the mother")], [250, DAD, t("From the father")]].forEach(([x, color, words]) => {
      rect(pic, x, 318, 24, 24, 6, "#eafaf5", {stroke: "none"});
      line(pic, `M${x + 12} 324V336`, color, 7, {class: "zsa-ms-" + side(color)});
      text(pic, x + 33, 336, "zsa-ms-svgsmall", words);
    });
  }
  // Part 2: every kind of gamete, each a small cell with one chromosome from each pair.
  function gametesTitle(n, i) {
    if (i < 0) return t("Kinds of gametes: not run yet.");
    return t("Kinds of gametes, {trial}.", {trial: low(rowName(n, i))}) + " " + resultText(n, result(n, i)) + ".";
  }
  function drawKinds(parent, n) {
    const i = done[n] - 1, r = i >= 0 ? result(n, i) : null, pic = scene(parent, gametesTitle(n, i));
    if (!r) waiting(pic);
    else {
      // Few kinds are drawn large; sixteen still fit in two rows.
      const [perRow, radius, across, down] = {2: [2, 82, 190, 0], 4: [4, 50, 112, 0], 8: [4, 50, 112, 112], 16: [8, 25, 56, 84]}[r.kinds], rows = r.kinds / perRow;
      for (let g = 0; g < r.kinds; g++) {
        const col = g % perRow, row = Math.floor(g / perRow);
        const cx = 232 + (col - (perRow - 1) / 2) * across, cy = 132 + (row - (rows - 1) / 2) * down;
        cell(pic, cx, cy, radius, Array.from({length: r.pairs}, (_, k) => [k, (g >> (r.pairs - 1 - k)) & 1 ? DAD : MOM, false]), {fresh});
      }
      text(pic, 232, 284, "zsa-ms-svgsmall", t("Each circle is one kind of gamete."), "middle");
    }
    legend(pic);
    panel(pic, [[t("Pairs of chromosomes"), r ? String(r.pairs) : t("Not run yet")], [t("Kinds of gametes"), r ? String(r.kinds) : t("Not run yet")]]);
  }
  // Part 3: the copied pair as four strands. Gene A and gene B sit d squares apart. One crossover between them swaps
  // the ends of the two middle strands, which then carry Ab and aB.
  function crossTitle(n, i) {
    if (i < 0) return t("A chromosome pair: not run yet.");
    return t("A chromosome pair, {trial}.", {trial: low(rowName(n, i))}) + " " + resultText(n, result(n, i)) + ".";
  }
  const SQUARE = 7.8, LEFT = 18, GENE_A = 5;
  const sx = square => LEFT + square * SQUARE;
  function drawCross(parent, n) {
    const i = done[n] - 1, r = i >= 0 ? result(n, i) : null, pic = scene(parent, crossTitle(n, i));
    const d = r ? r.distance : model.PARTS[3][0].distance, a = sx(GENE_A) + SQUARE / 2, b = sx(GENE_A + d) + SQUARE / 2;
    const cross = sx(GENE_A + d / 2) + SQUARE / 2, end = sx(model.LENGTH);
    // strand(y, color left of the swap, color right of the swap, swap point, alleles)
    const strand = (y, left, right, at, alleles) => {
      const bar = (from, to, color) => rect(pic, from, y - 8, to - from, 16, 0, color, {class: "zsa-ms-" + side(color) + "bar"});
      oval(pic, LEFT, y, 7, 8, left, {class: "zsa-ms-" + side(left) + "bar"}); oval(pic, end, y, 7, 8, right, {class: "zsa-ms-" + side(right) + "bar"});
      bar(LEFT, at, left); if (at < end) bar(at, end, right);
      line(pic, `M${LEFT} ${y - 4}H${end}`, "#ffffff", 2.5, {opacity: .4, ...detail});
      for (let s = 5; s < model.LENGTH; s += 5) line(pic, `M${sx(s)} ${y - 6}V${y + 6}`, "#ffffff", 1.2, {opacity: .7, ...detail});
      [[a, alleles[0]], [b, alleles[1]]].forEach(([x, letter]) => {
        rect(pic, x - 3, y - 12, 6, 24, 1, "#facc15", {stroke: LINE, "stroke-width": 1, class: "zsa-ms-solid"});
        rect(pic, x + 4, y - 12, 20, 24, 4, "#ffffff", {stroke: LINE, "stroke-width": 1});
        text(pic, x + 14, y + 7, "zsa-ms-svggene", letter, "middle");
      });
    };
    if (!r) { waiting(pic); }
    else {
      text(pic, LEFT - 6, 28, "zsa-ms-svgsmall", t("Before crossing over"));
      text(pic, LEFT - 6, 212, "zsa-ms-svgsmall", t("After one crossover between the genes"));
      [[50, MOM, "AB"], [80, MOM, "AB"], [110, DAD, "ab"], [140, DAD, "ab"]].forEach(([y, c, al]) => strand(y, c, c, end, al));
      [["#ffffff", 9], [LINE, 4.5]].forEach(([color, wide], k) => line(pic, "M" + (cross - 9) + " 78l18 34m0 -34l-18 34", color, wide, k ? {} : detail));
      [[236, MOM, MOM, "AB"], [266, MOM, DAD, "Ab"], [296, DAD, MOM, "aB"], [326, DAD, DAD, "ab"]].forEach(([y, l, rr, al]) => strand(y, l, rr, cross, al));
      [266, 296].forEach(y => text(pic, end + 12, y + 6, "zsa-ms-svglabel", t("new")));
      line(pic, "M" + a + " 160v8h" + (b - a) + "v-8", "#96fdd7", 2.5);
      text(pic, (a + b) / 2 < 90 ? 90 : (a + b) / 2, 188, "zsa-ms-svglabel", d === 1 ? t("1 square") : t("{d} squares", {d}), "middle");
    }
    panel(pic, [[t("Distance between genes"), r ? (r.distance === 1 ? t("1 square") : t("{d} squares", {d: r.distance})) : t("Not run yet")],
      [t("New combinations"), r ? t("{r} of 100", {r: r.recombinant}) : t("Not run yet")]]);
  }
  // Part 4: the four gametes. One with the wrong number of chromosomes has a red dashed outline.
  function splitTitle(n, i) {
    if (i < 0) return t("Four gametes: not run yet.");
    return t("Four gametes, {trial}.", {trial: low(rowName(n, i))}) + " " + resultText(n, result(n, i)) + ".";
  }
  function drawSplit(parent, n) {
    const i = done[n] - 1, r = i >= 0 ? result(n, i) : null, pic = scene(parent, splitTitle(n, i)), P = run.pairs, stuck = run.stuck - 1;
    text(pic, 232, 34, "zsa-ms-svgsmall", t("Each gamete should have {c} chromosomes.", {c: P}), "middle");
    if (!r) waiting(pic);
    else {
      const rand = scatter(4, i), first = Array.from({length: P}, () => rand() < 0.5);
      r.gametes.forEach((count, g) => {
        const side = g < 2, own = k => [k, first[k] === side ? MOM : DAD, false], list = [];
        for (let k = 0; k < P; k++) {
          if (k !== stuck) { list.push(own(k)); continue; }
          if (count > P) {
            // One extra: both of the pair (meiosis I) or both copies of one chromosome (meiosis II).
            if (r.error === "meiosis1") list.push([k, MOM, false], [k, DAD, false]); else list.push(own(k), own(k));
          } else if (count === P) list.push(own(k));
        }
        const wrong = count !== P, cx = 62 + g * 114;
        cell(pic, cx, 112, 50, list, {fresh, wrong});
        text(pic, cx, 200, "zsa-ms-svgvalue", String(count), "middle");
        if (wrong) wrap(t("Wrong number"), 10).forEach((words, j) => text(pic, cx, 224 + j * 20, "zsa-ms-svgstop", words, "middle"));
      });
      text(pic, 316, 288, "zsa-ms-svgsmall", t("Under each gamete: how many chromosomes it has."), "middle");
    }
    legend(pic);
    panel(pic, [[t("Should have"), String(P)], [t("Wrong number"), r ? t("{w} of 4", {w: r.wrong}) : t("Not run yet")]]);
  }
  // On phones keep one copy of the drawing in the task card, above the last result and the next trial. The full
  // results table follows the task card. On wider screens the drawing stays beside the card.
  const phone = matchMedia("screen and (max-width:600px)");
  let sceneBox, fresh = false;
  function placeScene() {
    // The task card and the key terms share a column, so they move together.
    const task = $("task"), side = task.parentElement, bench = $("bench");
    if (phone.matches !== (side.nextElementSibling === bench)) {
      if (bench.contains(document.activeElement)) {
        if (phone.matches) bench.before(side); else bench.after(side);
      } else if (phone.matches) side.after(bench); else side.before(bench);
    }
    const result = task.querySelector(".zsa-ms-observe") || task.querySelector(".zsa-ms-example-box");
    if (!phone.matches) {
      if (sceneBox.parentNode !== bench) bench.prepend(sceneBox);
      return result;
    }
    const action = task.querySelector('[data-zsa-key="example"], [data-zsa-key="run"]:enabled');
    const anchor = result || task.querySelector(".zsa-ms-intro");
    anchor.before(sceneBox);
    // When the last result and the next button do not fit on the screen with the drawing, the drawing goes to the button.
    if (result && action && action.getBoundingClientRect().bottom - sceneBox.getBoundingClientRect().top > innerHeight - 16) action.parentElement.before(sceneBox);
    return result;
  }
  function showTrial() {
    if (!sceneBox) return;
    const active = document.activeElement;
    if (!["example", "run"].includes(active.dataset.zsaKey) &&
        !active.matches(".zsa-ms-example-box, .zsa-ms-observe")) return;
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
  phone.addEventListener("change", () => { placeScene(); showTrial(); });
  matchMedia("(orientation: landscape)").addEventListener("change", showTrial);
  $("task").addEventListener("focusin", e => {
    if (e.target.matches(":focus-visible")) showTrial();
  });

  // A label can be wider in Spanish than the space it has in the drawing: narrow it just enough to fit.
  function fitLabels(box) {
    const fit = () => box.querySelectorAll("svg.zsa-ms-scene text").forEach(node => {
      node.removeAttribute("textLength");
      const x = Number(node.getAttribute("x")), wide = node.getBBox().width;
      const room = (node.getAttribute("text-anchor") === "middle" ? Math.min(part === 1 ? 156 : W, 2 * Math.min(x, W - x)) : W - x) - 6;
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
    const box = el("div", {class: "zsa-ms-scenebox"}, bench);
    const title = el("h2", {class: "zsa-ms-benchtitle"}, box, t(BENCH[part]) + " ");
    el("span", {}, title, t(PARTS[part]));
    sceneBox = box;
    [null, drawTracker, drawKinds, drawCross, drawSplit][part](box, part);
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
  // The columns of each part's table: [heading, cell text from a result]. The second column is the measured value.
  function columns(n) {
    if (n === 1) return [[t("Cells"), r => String(r.cells)], [t("Chromosomes in each cell"), r => String(r.chromosomes)],
      [t("Copies of each chromosome"), r => String(r.copies)], [t("DNA in each cell (units)"), r => String(r.dna)]];
    if (n === 2) return [[t("How to count"), r => times(r.pairs)], [t("Kinds of gametes"), r => String(r.kinds)]];
    if (n === 3) return [[t("Old combinations (AB or ab)"), r => String(r.parental)], [t("New combinations (Ab or aB)"), r => String(r.recombinant)]];
    return [[t("Chromosomes in each gamete"), r => list(r.gametes)], [t("Gametes with the wrong number"), r => String(r.wrong)]];
  }
  function firstCell(n, trial) {
    if (n === 1) return t(STAGES[trial.stage]);
    if (n === 2) return String(trial.pairs);
    if (n === 3) return String(trial.distance);
    return t(ERRORS[trial.error]);
  }
  function resultsTable(parent, n) {
    const caption = t("{part}: results", {part: t(PARTS[n])});
    const wrap = el("div", {class: "zsa-ms-tablewrap", tabindex: "0", role: "region", "aria-label": caption}, parent);
    const table = el("table", {class: "zsa-ms-table"}, wrap);
    el("caption", {}, table, caption);
    const hr = el("tr", {}, el("thead", {}, table));
    const cols = columns(n);
    const first = {1: t("Stage"), 2: t("Pairs of chromosomes"), 3: t("Distance between genes (squares)"), 4: t("Error")}[n];
    [t("Row"), first, t("Prediction")].concat(cols.map(c => c[0])).forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    ROWS(n).forEach((trial, i) => {
      const ran = i < done[n], row = el("tr", {class: ran ? null : "zsa-ms-notyet"}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      el("td", {}, row, firstCell(n, trial));
      predCell(row, n, i);
      const r = result(n, i);
      cols.forEach((c, j) => el("td", {class: j === 0 && (n === 2 || n === 4) ? null : "zsa-ms-num"}, row, ran ? c[1](r) : j === 0 ? t("Not run yet") : ""));
    });
  }

  // ---- The task card ----
  function drawTask(key, trial) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-ms-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-ms-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    stepPart(task, part);
    const result = placeScene();
    if (trial && result && key !== "run") {
      result.tabIndex = -1;
      result.focus({preventScroll:true});
      showTrial();
    } else if (inside && keep) {
      focusKey(keep);
      showTrial();
    }
  }
  const HOW = {
    1: w("Your model cell has {pairs} pairs of chromosomes, {diploid} in all. Blue ones came from the mother and orange ones from the father. Follow the cell through meiosis one stage at a time and count the chromosomes in each cell."),
    2: w("Each pair of chromosomes sorts into the gametes on its own. Change how many pairs the cell has and count the different kinds of gametes it can make."),
    3: w("Gene A and gene B are on the same chromosome. One chromosome of the pair carries A and B, and the other carries a and b. In each meiosis, one crossover lands somewhere along the chromosome. Change how far apart the genes are and count the gametes, out of 100, with a new combination: Ab or aB."),
    4: w("Your model cell has {pairs} pairs of chromosomes, so each gamete should have {pairs}. In some rows, one pair does not separate. Count the gametes with the wrong number of chromosomes.")
  };
  const VARIABLE = {
    1: w("Only the stage changes. It is the same cell the whole time."),
    2: w("Only the number of chromosome pairs changes."),
    3: w("Only the distance between the two genes changes."),
    4: w("Only the step where the error happens changes. Row 4 is normal meiosis again.")
  };
  function exampleText(n) {
    const r = result(n, 0);
    if (n === 1) return t("Worked example. Row 1 is the cell before copying. It is diploid (2n): it has {diploid} chromosomes in {pairs} pairs, one of each pair from each parent. The cell has 2 units of DNA.", {diploid: r.chromosomes, pairs: run.pairs});
    if (n === 2) return t("Worked example. Row 1 has 1 pair of chromosomes. A gamete gets either the mother's chromosome or the father's, so there are 2 kinds of gametes.");
    if (n === 3) return t("Worked example. Row 1 has the genes 10 squares apart. Out of 100 gametes, {recombinant} have a new combination (Ab or aB). The other {parental} have the old combinations, AB or ab.", {recombinant: r.recombinant, parental: r.parental});
    return t("Worked example. Row 1 is normal meiosis. Every pair separates, so all 4 gametes have {c} chromosomes, one from each pair. None has the wrong number.", {c: run.pairs});
  }
  function rowText(n, i) {
    const r = result(n, i), dir = model.rowDirection(run, n, i);
    const parts = [t("Row {n}, {trial}: {result}.", {n: i + 1, trial: rowName(n, i), result: resultText(n, r)}),
      t("Compared with Row {prev}, {change}.", {prev: i, change: t(CHANGE[n][dir])})];
    parts.push(preds[n][i] === dir ? t("Your prediction matched.") : t("Your prediction did not match. A surprise is a chance to learn: look closely at the picture and the table."));
    return parts.join(" ");
  }
  function exampleBox(parent, text) {
    const box = el("div", {class: "zsa-ms-example-box"}, parent);
    el("p", {class: "zsa-ms-example-title"}, box, t("Row 1: worked example"));
    el("p", {}, box, text);
  }
  function lastResult(parent, n, i) {
    const matched = preds[n][i] === model.rowDirection(run, n, i);
    const box = el("div", {class: "zsa-ms-observe" + (matched ? "" : " zsa-ms-observe--surprise")}, parent);
    el("p", {class: "zsa-ms-observetitle"}, box, t("Last result"));
    el("p", {}, box, rowText(n, i));
  }
  // Step badges: Row 1 (the worked example), then the later rows.
  function badges(parent, count, next) {
    const ol = el("ol", {class: "zsa-ms-badges", "aria-label": t("Rows")}, parent);
    for (let i = 0; i < count; i++) {
      const state = i < next ? "done" : i === next ? "now" : "later";
      const li = el("li", {class: "zsa-ms-badge zsa-ms-badge--" + state}, ol);
      el("span", {"aria-hidden": "true"}, li, String(i + 1));
      el("span", {class: "zsa-sr-only"}, li, t("Row {n}", {n: i + 1}) + " " + t(state === "done" ? w("(done)") : state === "now" ? w("(now)") : w("(next)")));
    }
  }
  // The 1-tap prediction: three toggle buttons. Run stays locked until one is chosen.
  function predictRow(parent, o) {
    const g = el("div", {class: "zsa-ms-predict", role: "group", "aria-labelledby": "zsa-ms-predict-label"}, parent);
    el("p", {class: "zsa-ms-legend", id: "zsa-ms-predict-label"}, g, o.legend);
    const row = el("div", {class: "zsa-ms-predictbtns"}, g);
    ["up", "same", "down"].forEach(dir => {
      const b = el("button", {type: "button", class: "zsa-btn zsa-ms-predbtn", "aria-pressed": o.value === dir ? "true" : "false", "data-zsa-key": "predict:" + dir}, row);
      el("span", {class: "zsa-ms-arrow", "aria-hidden": "true"}, b, ARROWS[dir]);
      el("span", {}, b, t(o.words[dir]));
      b.addEventListener("click", () => o.onPick(dir));
    });
    const runRow = el("div", {class: "zsa-ms-row"}, parent);
    button(o.runLabel, "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "run", disabled: !o.value, "aria-describedby": o.value ? null : "zsa-ms-locked"}, runRow, o.onRun);
    if (!o.value) el("p", {class: "zsa-ms-small", id: "zsa-ms-locked"}, parent, t("Tap a prediction first. Then Run unlocks."));
  }
  const DONE_TEXT = {
    1: w("All four stages are done. The DNA was copied once, but the cell divided twice. Meiosis I separated the homologous chromosomes, so the number in each cell was cut in half. Meiosis II separated the copies. One diploid cell made four haploid cells. In mitosis, one division makes two cells with as many chromosomes as the parent cell."),
    2: w("All four rows are done. Each new pair of chromosomes doubles the number of kinds of gametes: 2, 4, 8, 16. A human cell has 23 pairs, so it can make more than 8 million kinds of gametes, before crossing over adds even more."),
    3: w("All four rows are done. The farther apart two genes are on a chromosome, the more often a crossover lands between them, so more gametes get a new combination of alleles. Genes very close together are usually passed on together."),
    4: w("All four rows are done. When a pair does not separate in meiosis I, all four gametes get the wrong number of chromosomes. When the copies of a chromosome do not separate in meiosis II, two of the four do. This error is nondisjunction. A zygote made from one of these gametes has one chromosome too many or too few, as in trisomy 21.")
  };
  function stepPart(task, n) {
    const rows = ROWS(n), next = done[n];
    badges(task, rows.length, next);
    // The trial comes first, next to the drawing. How the test is done follows it.
    const method = () => {
      if (next > 1) exampleBox(task, exampleText(n));
      el("p", {}, task, t(HOW[n], {pairs: run.pairs, diploid: 2 * run.pairs}));
      el("p", {class: "zsa-ms-variable"}, task, t(VARIABLE[n]));
    };
    if (next === 0) {
      el("p", {class: "zsa-ms-intro"}, task, t("Start with the worked example in Row 1."));
      button(t("Run the example trial (Row 1)"), "play", {class: "zsa-btn zsa-btn--primary zsa-ms-example", "data-zsa-key": "example"}, el("div", {class: "zsa-ms-row"}, task), () => {
        done[n] = 1;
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
      el("h3", {class: "zsa-ms-rowtitle"}, task, t("Row {n}: {trial}", {n: next + 1, trial: rowName(n, next)}));
      predictRow(task, {
        legend: t("Predict: compared with Row {prev} ({before}), what will the {measure} be in Row {n}?",
          {prev: next, before: rowName(n, next - 1), measure: t(MEASURES[n]), n: next + 1}),
        words: PREDICT[n], value: preds[n][next], runLabel: t("Run the trial"),
        onPick: dir => { preds[n][next] = dir; drawAll("run"); announce(t("Prediction: {word}. Run is unlocked.", {word: t(PREDICT[n][dir])})); },
        onRun: () => { done[n] = next + 1; fresh = true; drawAll(done[n] < rows.length ? "predict:up" : "next"); announce(rowText(n, next)); }
      });
      method();
      return;
    }
    const box = el("div", {class: "zsa-ms-done"}, task);
    el("p", {}, box, t(DONE_TEXT[n]));
    if (n < 4) button(t("Go on to {part}", {part: t(PARTS[n + 1])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-ms-row"}, box), () => goPart(n + 1));
    method();
  }

  // ---- Copy my data: every row of every part, with its prediction ----
  function dataRows() {
    const rows = [[t("Activity"), t("Meiosis and Crossing Over Lab")], [t("Run number (seed)"), String(seed)]];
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
    kit.dataPanel(wrap, {prefix: "zsa-ms", t, rows: dataRows(), button});
    if (!checking) {
      const more = el("div", {class: "zsa-ms-row"}, wrap);
      button(t("Try a new run"), "refresh", {"data-zsa-key": "another"}, more, askNew);
    }
    if (keep) focusKey(keep);
  }

  // ---- Whole page ----
  function drawAll(key) { drawBench(); drawTrack(); drawTask(key, true); drawData(); }
  function render() { drawBar(); drawTerms(); drawTrack(); drawBench(); drawTask(); drawData(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-ms-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-ms:language"));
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
  root.addEventListener("zsa-ms:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
