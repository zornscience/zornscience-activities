(function () {
  "use strict";
  // Energy Pyramid and Trophic Cascade Lab: the page. One set of ecosystems per run, four parts.
  //   Part 1, Energy pyramid: a field food chain, one trophic level at a time. About 10% passes up each step.
  //   Part 2, Dry and wet years: the same food chain in four years. Read the energy that reaches the mice.
  //   Part 3, Trophic cascade: a kelp forest with 20, 0, 6 and 20 sea otters. Count the kelp plants.
  //   Part 4, Keystone species: a rocky shore. Remove snails, sea stars or seaweed and count the species left.
  // Every part has a worked example (Row 1, a button that runs it) and a 1-tap prediction (more, same, less) before Run
  // unlocks on each later row. A key terms bar glosses six words with their Spanish (or English). All text comes from
  // data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Nothing is typed. Nothing is
  // stored or sent: the run lives in the URL (?seed=) so a reload, a language switch or a teacher's link opens the
  // same ecosystems.
  const root = document.querySelector('[data-zsa-activity="energy-pyramid-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-ep:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ep:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-ep-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const checking = params.get("check") === "1";
  const LESSON = "https://zornscience.org/science/biology/unit-1-matter-and-energy-in-ecosystems/energy-pyramids/";
  const ACTIVITY = "https://activities.zornscience.org/energy-pyramid-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-ep-runbar", "zsa-ep-terms", "zsa-ep-track", "zsa-ep-bench", "zsa-ep-task", "zsa-ep-datawrap", "zsa-ep-live", "zsa-ep-check"]);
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
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-ep-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // Large numbers: 10,000 in English, 10000 in Spanish (the Style Kit keeps commas out of Spanish numbers).
  const big = n => i18n.lang === "es" ? String(n) : n.toLocaleString("en-US");

  // ---- Names ----
  const PARTS = {1: w("Energy pyramid"), 2: w("Dry and wet years"), 3: w("Trophic cascade"), 4: w("Keystone species")};
  const ORGANISMS = {grass: w("Grass"), grasshoppers: w("Grasshoppers"), mice: w("Mice"), snakes: w("Snakes")};
  const LEVEL_NAMES = {1: w("Producers"), 2: w("Primary consumers"), 3: w("Secondary consumers"), 4: w("Tertiary consumers")};
  const YEARS = {normal: w("Normal year"), drought: w("Drought year"), wet: w("Wet year"), verydry: w("Very dry year")};
  const REMOVED = {none: w("Nothing removed"), snails: w("Snails removed"), seastars: w("Sea stars removed"), seaweed: w("Seaweed removed")};
  const SPECIES = {none: w("None"), snails: w("Snails"), seastars: w("Sea stars"), seaweed: w("Seaweed")};
  const TAKEOVER = {none: w("Nothing"), mussels: w("Mussels covered the rocks")};
  const MEASURES = {1: w("energy stored"), 2: w("energy reaching the mice"), 3: w("number of kelp plants"), 4: w("number of species")};
  const PREDICT = {
    1: {up: w("More"), same: w("Same"), down: w("Less")},
    2: {up: w("More"), same: w("Same"), down: w("Less")},
    3: {up: w("More"), same: w("Same"), down: w("Fewer")},
    4: {up: w("More"), same: w("Same"), down: w("Fewer")}
  };
  const CHANGE = {
    1: {up: w("more energy is stored at this level"), same: w("the same energy is stored at this level"), down: w("less energy is stored at this level")},
    2: {up: w("more energy reaches the mice"), same: w("the same energy reaches the mice"), down: w("less energy reaches the mice")},
    3: {up: w("there are more kelp plants"), same: w("there are the same number of kelp plants"), down: w("there are fewer kelp plants")},
    4: {up: w("more species are left"), same: w("the same number of species are left"), down: w("fewer species are left")}
  };
  const ARROWS = {up: "↑", same: "→", down: "↓"};
  // The name of a trial: the organism and its level in Part 1, the year in Part 2, the otters in Part 3, what was
  // removed in Part 4.
  function trialName(trial) {
    if (trial.kind === "level") return t("{organism} ({level})", {organism: t(ORGANISMS[model.LEVELS[trial.level - 1]]), level: t(LEVEL_NAMES[trial.level]).toLowerCase()});
    if (trial.kind === "year") return t(YEARS[trial.year]);
    if (trial.kind === "bay") return trial.otters === 1 ? t("1 sea otter") : t("{n} sea otters", {n: trial.otters});
    return t(REMOVED[trial.removed]);
  }
  const rowName = (n, i) => trialName(model.PARTS[n][i]);
  // A share of the grass energy: 100%, 10%, 1% or 0.1%.
  const pct = share => String(share) + "%";
  // Every value a row gives, in one line for the data panel and the screen reader.
  function resultText(n, r) {
    if (n === 1) {
      const stored = t("{organism}: {energy} kcal stored, {share} of the grass energy", {organism: t(ORGANISMS[r.organism]), energy: big(r.energy), share: pct(r.share)});
      return r.lost === null ? stored : stored + "; " + t("{lost} kcal do not reach the next level", {lost: big(r.lost)});
    }
    if (n === 2) return t("The grass stores {grass} kcal, and {mice} kcal reach the mice", {grass: big(r.grass), mice: big(r.mice)});
    if (n === 3) return t("{urchins} sea urchins and {kelp} kelp plants in the study area", {urchins: r.urchins, kelp: r.kelp});
    if (r.removed === "none") return t("{species} species on the shore", {species: r.species});
    const left = t("{count} removed, {species} species left after 3 years", {count: r.count, species: r.species});
    return r.takeover === "mussels" ? left + "; " + t("mussels covered the rocks") : left;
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
    const info = el("div", {class: "zsa-ep-barinfo"}, bar);
    el("p", {class: "zsa-ep-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-ep-barmeta"}, info, t("Ecosystems ready: a field, a kelp forest and a rocky shore."));
    const side = el("div", {class: "zsa-ep-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-ep-confirm", id: "zsa-ep-confirm"}, side, t("A new run gives new ecosystems and clears your results. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-ep-confirm"}, side, startNew);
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
    announce(t("New run. The ecosystems are new, and your results are cleared."));
    $("task-title").focus();
  }

  // ---- Key terms bar: six words, each with a short gloss and its Spanish (or, in Spanish, its English) ----
  const TERMS = [
    ["level", w("trophic level"), w("A step in a food chain, such as the producers or the primary consumers.")],
    ["producer", w("producer"), w("A living thing that makes its own food, usually from sunlight, like grass or kelp.")],
    ["consumer", w("consumer"), w("A living thing that gets energy by eating other living things.")],
    ["pyramid", w("energy pyramid"), w("A drawing that shows how much energy each trophic level has. It is widest at the bottom.")],
    ["cascade", w("trophic cascade"), w("A change at one level of a food chain that spreads to other levels.")],
    ["keystone", w("keystone species"), w("A species with a much bigger effect on its community than its numbers suggest.")]
  ];
  // The other language's word: the Spanish from data.js on an English page, the English key on a Spanish page.
  const otherWord = term => i18n.lang === "es" ? term : data.copy.es[term];
  function drawTerms() {
    const box = $("terms");
    box.replaceChildren();
    const head = el("div", {class: "zsa-ep-termshead"}, box);
    icon("book", head);
    el("h2", {id: "zsa-ep-terms-title"}, head, t("Key terms"));
    el("p", {class: "zsa-ep-small zsa-ep-termsnote"}, head, t("Tap a word to see what it means."));
    const list = el("div", {class: "zsa-ep-termlist", role: "group", "aria-labelledby": "zsa-ep-terms-title"}, box);
    TERMS.forEach(([id, term]) => {
      button(t(term), null, {class: "zsa-btn zsa-ep-term", "aria-expanded": openTerm === id ? "true" : "false", "aria-controls": "zsa-ep-gloss", "data-zsa-key": "term:" + id}, list, () => {
        openTerm = openTerm === id ? null : id;
        drawTerms(); focusKey("term:" + id);
        if (openTerm) announce(glossText(id));
      });
    });
    const gloss = el("div", {class: "zsa-ep-gloss", id: "zsa-ep-gloss", hidden: !openTerm}, box);
    if (openTerm) {
      const [, term, def] = TERMS.find(x => x[0] === openTerm);
      const p = el("p", {}, gloss);
      el("strong", {}, p, cap(t(term)));
      // Only the other-language word carries its lang, so a screen reader reads it with the right voice.
      const [before, after] = t(i18n.lang === "es" ? w("in English: {word}") : w("in Spanish: {word}"), {word: "\u0000"}).split("\u0000");
      const other = el("span", {class: "zsa-ep-other"}, p, " (" + before);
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
      const li = el("li", {class: "zsa-ep-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-ep-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-ep-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-ep-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 4", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- The bench: the energy pyramid (parts 1 and 2), the kelp forest (Part 3) or the rocky shore (Part 4) ----
  const BENCH = {1: w("Energy pyramid"), 2: w("Energy pyramid"), 3: w("Kelp forest"), 4: w("Rocky shore")};
  // A drawing stream for positions, so the same run always draws the same picture.
  const scatter = (n, i) => model.random((seed ^ (n * 7919 + i * 104729)) >>> 0);
  const W = 640;
  // Helpers first. All sizes are drawing units; nothing here feeds the results.
  const paint = name => "url(#zsa-ep-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  const caption = (p, x, y, cls, text, anchor) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls, "aria-hidden": "true"}, p, text);
  // detail: shading that high contrast mode leaves out.
  const detail = {class: "zsa-ep-detail"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-ep-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [color, opacity] = spec.split("/");
        svg("stop", {offset: i / (stops.length - 1), "stop-color": "#" + color, "stop-opacity": opacity}, g);
      });
    }
    const down = {x2: 0, y2: 1};
    gradient("display", "041512 08251f", down);
    gradient("sky", "8fcdf0 cdeaf8 eef8ee", down);
    gradient("sun", "fff6c4 ffe27a/.7 ffe27a/0", {}, true);
    gradient("front", "ffffff/.28 ffffff/0 000000/.18", down);
    gradient("sea", "63bfe6 2f86ba 0f4d7c", down);
    gradient("sand", "e2cf9f b89a62", down);
    gradient("rock", "7b8b95 4c5b66 2c3842", down);
    gradient("pool", "fbfaf4 e4ddc8", down);
    return defs;
  }
  function scene(parent, title) {
    const pic = svg("svg", {viewBox: "0 0 " + W + " 360", class: "zsa-ep-scene", role: "img", "aria-labelledby": "zsa-ep-view-title"}, parent);
    svg("title", {id: "zsa-ep-view-title"}, pic, title);
    materials(pic);
    return pic;
  }
  // room: the widest a label may be; fitLabels narrows it to that.
  const text = (pic, x, y, cls, words, anchor, room) => svg("text", {x, y, class: cls, "text-anchor": anchor || null, "data-room": room, "aria-hidden": "true"}, pic, words);
  // Words on lines of at most max characters (a long word gets a line of its own).
  function wrap(label, max) {
    const lines = [];
    label.split(" ").forEach(word => {
      const last = lines.length - 1;
      if (last >= 0 && (lines[last] + " " + word).length <= max) lines[last] += " " + word; else lines.push(word);
    });
    return lines;
  }
  // Parts 1 and 2: one bar per trophic level, widest at the bottom. Widths use a log scale (each level has a tenth of
  // the energy of the level below, so a straight scale would make the top bars too thin to see).
  const BAR_COLORS = ["#4d8a1c", "#b07a14", "#a94e28", "#7a4a86"], CREAM = "#fffaf0", INK = "#1f2937";
  // Who lives on each level, drawn on its step. The middle of the feet is at 0, 0.
  const ICONS_OF = {
    grass(g, wide) {
      for (let x = -wide / 2 + 9; x < wide / 2 - 6; x += 11) path(g, `M${x - 3} 0Q${x - 4} -20 ${x - 8 + (x * 7 % 9)} -36Q${x + 3} -20 ${x + 3} 0Z`, "#d9f7a6", detail);
    },
    grasshoppers(g) {
      line(g, "M-2 -13L-17 -39L-28 -2M12 -9L7 0M20 -9L25 0", CREAM, 4);
      line(g, "M28 -20Q35 -33 46 -33", CREAM, 2.5);
      path(g, "M-34 -14Q-10 -30 22 -25Q36 -23 35 -14Q31 -7 18 -7Q-10 -6 -34 -14Z", CREAM);
      line(g, "M-26 -15Q-4 -22 16 -18", "#b9a97c", 2, detail);
      oval(g, 28, -17, 2.8, 2.8, INK, {class: "zsa-ep-solid"});
    },
    mice(g) {
      line(g, "M-26 -5Q-46 -2 -48 -18Q-48 -28 -40 -30", CREAM, 3.5);
      path(g, "M-28 0Q-34 -31 -4 -33Q14 -33 25 -19L38 -7Q38 0 29 0Z", CREAM);
      oval(g, 11, -33, 9, 9, CREAM); oval(g, 11, -33, 5, 5, "#f0b8b0", detail);
      oval(g, 25, -13, 2.6, 2.6, INK, {class: "zsa-ep-solid"});
    },
    snakes(g) {
      line(g, "M19 -40H26", "#ff8d7c", 2.5);
      line(g, "M-19 -5H9Q19 -5 19 -13T9 -21H-6Q-15 -21 -15 -30T-4 -39H9", CREAM, 8, {class: "zsa-ep-body"});
      oval(g, 11, -40, 8, 6, CREAM);
      oval(g, 13, -42, 1.8, 1.8, INK, {class: "zsa-ep-solid"});
    }
  };
  const barWidth = e => 40 + 68 * Math.log10(Math.max(e, 1));
  function pyramidTitle(n, i, energies) {
    if (i < 0) return t("Energy pyramid: not run yet.");
    const lines = energies.map((e, k) => e === null ? null : t("{level}, {organism}: {energy} kcal", {level: t(LEVEL_NAMES[k + 1]), organism: t(ORGANISMS[model.LEVELS[k]]), energy: big(e)})).filter(Boolean);
    const head = n === 2 ? t("Energy pyramid, {year}.", {year: t(YEARS[result(n, i).year]).toLowerCase()}) : t("Energy pyramid.");
    return head + " " + lines.join(". ") + ".";
  }
  function drawPyramid(parent, n) {
    const i = done[n] - 1;
    // Part 1 shows only the levels already run; Part 2 shows the whole pyramid of the last year run.
    const energies = n === 1 ? model.chain(run.grass).map((e, k) => k <= i ? e : null)
      : i >= 0 ? result(n, i).energies : [null, null, null, null];
    const pic = scene(parent, pyramidTitle(n, i, energies));
    rect(pic, -1500, -500, 4000, 1400, 0, paint("sky"));
    oval(pic, 588, 26, 90, 90, paint("sun"), detail);
    path(pic, "M-1500 330Q-200 270 120 312T520 300T900 320L2500 300V900H-1500Z", "#b9dc93", detail);
    path(pic, "M-1500 900V326Q40 312 320 324T2500 318V900Z", "#d7edb9", detail);
    text(pic, 310, 28, "zsa-ep-svgtext zsa-ep-ink", n === 2 && i >= 0 ? t(YEARS[result(n, i).year]) : t("A field food chain"), "middle");
    energies.forEach((e, k) => {
      const y = 254 - k * 66, organism = t(ORGANISMS[model.LEVELS[k]]);
      wrap(t(LEVEL_NAMES[k + 1]), 12).forEach((words, m) => text(pic, 10, y + 23 + m * 21, "zsa-ep-svgsmall zsa-ep-ink", words, "start", 138));
      text(pic, 484, y + 23, "zsa-ep-svglabel zsa-ep-ink", organism, "start", 150);
      text(pic, 484, y + 46, "zsa-ep-svgsmall zsa-ep-ink", e === null ? t("Not run yet") : t("{energy} kcal", {energy: big(e)}), "start", 150);
      if (e === null) {
        rect(pic, 260, y, 100, 54, 8, "#ffffff", {"fill-opacity": .45, stroke: "#5b7488", "stroke-width": 2.5, "stroke-dasharray": "7 6"});
        text(pic, 310, y + 36, "zsa-ep-svgtext zsa-ep-ink", "?", "middle");
        return;
      }
      const wide = barWidth(e), left = 310 - wide / 2, step = group(pic, {class: "zsa-ep-step" + (fresh && (n === 2 || k === i) ? " zsa-ep-fresh" : "")});
      path(step, `M${left} ${y}L${left + 10} ${y - 10}H${left + wide - 10}L${left + wide} ${y}Z`, BAR_COLORS[k]);
      path(step, `M${left} ${y}L${left + 10} ${y - 10}H${left + wide - 10}L${left + wide} ${y}Z`, "#ffffff", {opacity: .4, ...detail});
      rect(step, left, y, wide, 54, 3, BAR_COLORS[k]);
      rect(step, left, y, wide, 54, 3, paint("front"), detail);
      ICONS_OF[model.LEVELS[k]](group(step, {transform: `translate(310 ${y + 50})`}), wide);
    });
    text(pic, W / 2, 346, "zsa-ep-svgsmall zsa-ep-ink", t("About 10% passes up each step. About 90% is lost as heat."), "middle");
  }
  // The display beside a drawing: a label and its value, one under the other, wrapped to stay inside it. notes go
  // under them in small writing.
  function panel(pic, lines, notes) {
    let y = 52;
    rect(pic, 474, 18, 156, notes ? 330 : 270, 14, paint("display"), {stroke: "#3b5160", "stroke-width": 2.5});
    const put = (words, max, cls, step) => wrap(words, max).forEach((part, j) => { if (j) y += step; text(pic, 486, y, cls, part, "start", 138); });
    lines.forEach(([label, v]) => {
      put(label, 16, "zsa-ep-svgpanel", 19);
      y += v.length > 9 ? 23 : 28;
      put(v, 14, v.length > 9 ? "zsa-ep-svgvalue zsa-ep-svgvalue--long" : "zsa-ep-svgvalue", 20);
      y += notes ? 36 : 42;
    });
    (notes || []).forEach(words => { put(words, 18, "zsa-ep-svgpanel", 19); y += 26; });
  }
  // A sea otter floating on its back, a sea urchin and one kelp plant.
  function otter(pic, x, y, k) {
    const g = group(pic, {transform: `translate(${x} ${y}) scale(${k})`, class: "zsa-ep-otter"});
    path(g, "M-20 2Q-26 -6 -21 -9Q0 -15 18 -6Q26 2 16 8Q-6 13 -20 2Z", "#7a4a26", {stroke: "#3f2411", "stroke-width": 1.5});
    line(g, "M-19 -6L-26 -12M-15 -8L-19 -16", "#5b3418", 5);
    oval(g, 1, -5, 11, 5, "#b98a5c", detail);
    oval(g, 18, -7, 8.5, 8, "#a9774a", {stroke: "#3f2411", "stroke-width": 1.5});
    oval(g, 21, -9, 1.5, 1.5, INK, detail); oval(g, 16, -9, 1.5, 1.5, INK, detail); oval(g, 19, -5, 2.4, 1.7, INK, detail);
  }
  const SPINES = Array.from({length: 12}, (_, k) => { const a = k * Math.PI / 6; return `M0 0L${(11 * Math.cos(a)).toFixed(1)} ${(11 * Math.sin(a)).toFixed(1)}`; }).join("");
  function urchin(pic, x, y) {
    const g = group(pic, {transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, class: "zsa-ep-urchin"});
    line(g, SPINES, "#4c1d72", 1.8);
    oval(g, 0, 0, 6, 5.5, "#8b3fc4", {stroke: "#3b0764", "stroke-width": 1});
  }
  function kelp(pic, x, top) {
    const g = group(pic, {class: "zsa-ep-kelp"}), h = 306 - top;
    line(g, `M${x.toFixed(1)} 306q-12 ${(-h * .3).toFixed(1)} 0 ${(-h * .55).toFixed(1)}t2 ${(-h * .45).toFixed(1)}`, "#4b7a1e", 3.5);
    for (let k = 0; k < 6; k++) {
      const y = 306 - h * (k + 1) / 6.4, dir = k % 2 ? 1 : -1;
      path(g, `M${x.toFixed(1)} ${y.toFixed(1)}q${dir * 8} -13 ${dir * 19} -9q${-dir * 7} 10 ${-dir * 19} 9Z`, k % 3 ? "#8fae2f" : "#a8c244", k % 3 ? detail : {});
    }
  }
  // Part 3: a kelp forest. Otters at the surface, kelp from the sea floor, urchins on the bottom.
  function bayTitle(n, i) {
    if (i < 0) return t("Kelp forest: not run yet.");
    const r = result(n, i);
    return t("Kelp forest with {trial}.", {trial: rowName(n, i)}) + " " + resultText(n, r) + ".";
  }
  function drawBay(parent, n) {
    const i = done[n] - 1, r = i >= 0 ? result(n, i) : null, pic = scene(parent, bayTitle(n, i));
    rect(pic, -1500, -500, 4000, 566, 0, "#d3ecf8");
    rect(pic, -1500, 66, 4000, 900, 0, paint("sea"));
    path(pic, "M60 66L-20 300H60L110 66ZM210 66L170 300H260L270 66ZM380 66L400 300H480L430 66Z", "#ffffff", {opacity: .1, ...detail});
    path(pic, "M-1500 308Q-300 296 100 304T460 302T2500 306V900H-1500Z", paint("sand"));
    let waves = "M-1500 66"; for (let x = -1500; x < 2100; x += 44) waves += "q11 -7 22 0t22 0";
    line(pic, waves, "#f3fbff", 3, detail);
    if (!r) text(pic, 228, 190, "zsa-ep-svgtext", t("Run Row 1 to start."), "middle", 430);
    else {
      const rand = scatter(n, i), plants = group(pic, fresh ? {class: "zsa-ep-fresh"} : {});
      for (let k = 0; k < r.kelp; k++) kelp(plants, 14 + (k + 0.5) * (440 / r.kelp), 92 + rand() * 62);
      for (let k = 0; k < r.urchins; k++) urchin(pic, 14 + rand() * 440, 312 + rand() * 34);
      // Many otters float in two rows, the farther one a little smaller.
      const rows = r.otters > 9 ? 2 : 1, perRow = Math.ceil(r.otters / rows);
      for (let k = r.otters - 1; k >= 0; k--) {
        const back = Math.floor(k / perRow), gap = 450 / perRow;
        otter(pic, (12 + (k % perRow + 0.5 + (back ? 0.4 : 0)) * gap).toFixed(1), back ? 40 : 66, back ? .8 : rows > 1 ? 1 : 1.35);
      }
      if (r.otters === 0) text(pic, 228, 44, "zsa-ep-svgtext zsa-ep-ink", t("No sea otters"), "middle", 430);
    }
    const value = v => r ? String(v) : t("Not run yet");
    panel(pic, [[t("Sea otters"), value(r && r.otters)], [t("Sea urchins"), value(r && r.urchins)], [t("Kelp plants"), value(r && r.kelp)]],
      [t("Otters eat urchins."), t("Urchins eat kelp.")]);
  }
  // Part 4: one tile per species on the shore. A removed species has a red cross; species lost to the mussels are
  // covered by mussel shells.
  const TILE_COLORS = ["#ea580c", "#92400e", "#15803d", "#1e3a8a", "#be185d", "#0e7490", "#65a30d", "#7c3aed", "#b45309",
    "#0f766e", "#c2410c", "#4338ca", "#a21caf", "#047857", "#9f1239", "#1d4ed8", "#4d7c0f", "#6d28d9"];
  const TILE_INDEX = {seastars: 0, snails: 1, seaweed: 2};
  // The living things of the shore, about 44 units wide, centered at 0, 0. The first four are the sea star, the snail,
  // the seaweed and the mussels. The others take one of five shapes in their own color.
  function mussel(g, x, y, turn, k) {
    path(g, "M-10 5Q-12 -7 4 -8Q13 -6 11 2Q6 9 -10 5Z", TILE_COLORS[3], {transform: `translate(${x} ${y}) rotate(${turn}) scale(${k})`, stroke: "#0b1533", "stroke-width": 1.2});
    line(g, "M-6 1Q0 -5 7 -4", "#7f9be0", 1.8, {transform: `translate(${x} ${y}) rotate(${turn}) scale(${k})`, ...detail});
  }
  function creature(g, k) {
    const color = TILE_COLORS[k], edge = {stroke: "#1f2937", "stroke-width": 1.2};
    if (k === 0) {
      path(g, "M0 -25Q4 -9 8 -8L25 -8Q12 1 11 5L15 22Q3 12 0 12Q-3 12 -15 22L-11 5Q-12 1 -25 -8L-8 -8Q-4 -9 0 -25Z", color, {stroke: "#8a2c06", "stroke-width": 1.5, "stroke-linejoin": "round"});
      line(g, "M0 -17V0L-16 -5M0 0L16 -5M0 0L9 14M0 0L-9 14", "#ffd9a8", 2.5, {"stroke-dasharray": "1 5", ...detail});
    } else if (k === 1) {
      path(g, "M-23 18Q-24 9 -12 10H16Q25 10 23 18Z", "#d9b48a", edge);
      path(g, "M-14 12Q-18 -20 6 -20Q24 -16 18 12Z", color, edge);
      line(g, "M14 6Q18 -12 4 -13Q-9 -11 -7 1Q-4 9 4 5Q8 0 3 -3", "#f3d2a6", 2.5, detail);
      line(g, "M-20 11L-25 2M-16 10L-18 1", "#8a5a30", 2);
    } else if (k === 2) {
      line(g, "M0 24Q-3 4 -13 -20M0 24Q2 2 0 -24M0 24Q5 6 14 -17M-5 4Q-14 0 -20 -8M4 6Q14 4 20 -4", color, 6);
      line(g, "M0 20Q2 2 0 -20", "#6fd08a", 1.8, detail);
    } else if (k === 3) { mussel(g, -10, -8, -20, 1.1); mussel(g, 11, -5, 25, 1.1); mussel(g, -2, 12, 5, 1.1); }
    else if (k % 5 === 4) { // sea anemone
      for (let a = 0; a < 12; a++) oval(g, 0, -15, 4, 9, color, {transform: `rotate(${a * 30})`, stroke: "#1f2937", "stroke-width": .8});
      oval(g, 0, 0, 10, 10, color, edge); oval(g, 0, 0, 5, 5, "#ffffff", {opacity: .6, ...detail});
    } else if (k % 5 === 0) { // limpet
      path(g, "M-24 16Q-14 -16 2 -20Q16 -14 24 16Q0 23 -24 16Z", color, edge);
      line(g, "M2 -17L-14 14M2 -17L-5 17M2 -17L6 17M2 -17L16 14", "#ffffff", 1.8, {opacity: .6, ...detail});
    } else if (k % 5 === 1) { // barnacles
      [[-11, 7, 1], [11, 9, .9], [0, -11, .95]].forEach(([x, y, z]) => {
        const b = group(g, {transform: `translate(${x} ${y}) scale(${z})`});
        path(b, "M-13 11L-6 -9H6L13 11Z", color, edge); oval(b, 0, -9, 6, 3, "#1f2937", {class: "zsa-ep-solid"});
        line(b, "M-3 -5L-6 10M3 -5L6 10", "#ffffff", 1.4, {opacity: .7, ...detail});
      });
    } else if (k % 5 === 2) { // chiton
      oval(g, 0, 0, 25, 14, color, edge);
      line(g, "M-15 -9Q-11 0 -15 9M-8 -11Q-4 0 -8 11M0 -12Q4 0 0 12M8 -11Q12 0 8 11M15 -9Q18 0 15 9", "#ffffff", 2, {opacity: .75, ...detail});
    } else { // sponge
      path(g, "M-20 18Q-24 -2 -14 -6Q-12 -22 -2 -14Q6 -26 13 -10Q25 -4 20 18Z", color, edge);
      [[-13, 2], [-2, -6], [11, 0], [4, 10], [-8, 12]].forEach(([x, y]) => oval(g, x, y, 3, 2.4, "#1f2937", {opacity: .6, ...detail}));
    }
  }
  function shoreTitle(n, i) {
    if (i < 0) return t("Rocky shore: not run yet.");
    return t("Rocky shore, {trial}.", {trial: rowName(n, i).toLowerCase()}) + " " + resultText(n, result(n, i)) + ".";
  }
  function drawShore(parent, n) {
    const i = done[n] - 1, r = i >= 0 ? result(n, i) : null, pic = scene(parent, shoreTitle(n, i));
    rect(pic, -1500, -500, 4000, 1400, 0, paint("rock"));
    line(pic, "M-40 60Q80 90 170 40T420 80T700 40M-40 170Q120 210 240 150T700 190M-40 290Q160 250 300 300T700 270", "#1f2a33", 3, {opacity: .45, ...detail});
    const S = run.species, gone = r && r.removed !== "none" ? TILE_INDEX[r.removed] : -1;
    for (let k = 0; k < S; k++) {
      const x = 12 + (k % 6) * 76, y = 14 + Math.floor(k / 6) * 82, lost = r && r.takeover === "mussels" && k > r.species;
      const tile = group(pic, {class: "zsa-ep-tile" + (lost ? " zsa-ep-lost" : "")});
      rect(tile, x, y, 70, 74, 14, paint("pool"), {stroke: "#23303a", "stroke-width": 2});
      const g = group(tile, {transform: `translate(${x + 35} ${y + 37})`});
      // A species lost to the mussels: its square is covered by mussel shells, and the species is not drawn.
      if (lost) {
        const shells = group(g, fresh ? {class: "zsa-ep-fresh"} : {});
        for (let m = 0; m < 9; m++) mussel(shells, -22 + (m % 3) * 22, -23 + Math.floor(m / 3) * 23, m * 47 % 60 - 30, 1.15);
        continue;
      }
      creature(k === gone ? group(g, {opacity: .3}) : g, k);
      if (k === gone) line(g, "M-24 -24L24 24M24 -24L-24 24", "#c81e1e", 7, {class: "zsa-ep-cross"});
    }
    text(pic, 14, 290, "zsa-ep-svgsmall", t("Each square is one species."), "start", 446);
    if (r && r.takeover === "mussels") text(pic, 14, 320, "zsa-ep-svgstop", t("Mussels covered the rocks."), "start", 446);
    const lines = r ? [[t("Removed"), t(SPECIES[r.removed])], [t("How many"), String(r.count)], [t("Species left"), String(r.species)]]
      : [[t("Removed"), t("Not run yet")]];
    panel(pic, lines);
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
    const result = task.querySelector(".zsa-ep-observe") || task.querySelector(".zsa-ep-example-box");
    if (!phone.matches) {
      if (sceneBox.parentNode !== bench) bench.prepend(sceneBox);
      return result;
    }
    const action = task.querySelector('[data-zsa-key="example"], [data-zsa-key="run"]:enabled');
    const anchor = result || task.querySelector(".zsa-ep-intro");
    anchor.before(sceneBox);
    // When the last result and the next button do not fit on the screen with the drawing, the drawing goes to the button.
    if (result && action && action.getBoundingClientRect().bottom - sceneBox.getBoundingClientRect().top > innerHeight - 16) action.parentElement.before(sceneBox);
    return result;
  }
  function showTrial() {
    if (!sceneBox) return;
    const active = document.activeElement;
    if (!["example", "run"].includes(active.dataset.zsaKey) &&
        !active.matches(".zsa-ep-example-box, .zsa-ep-observe")) return;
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
    const fit = () => box.querySelectorAll("svg.zsa-ep-scene text").forEach(node => {
      node.removeAttribute("textLength");
      const x = Number(node.getAttribute("x")), wide = node.getBBox().width;
      const room = Number(node.dataset.room) || (node.getAttribute("text-anchor") === "middle" ? 2 * Math.min(x, W - x) : W - x) - 6;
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
    const box = el("div", {class: "zsa-ep-scenebox"}, bench);
    const title = el("h2", {class: "zsa-ep-benchtitle"}, box, t(BENCH[part]) + " ");
    el("span", {}, title, t(PARTS[part]));
    sceneBox = box;
    if (part <= 2) drawPyramid(box, part); else if (part === 3) drawBay(box, part); else drawShore(box, part);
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
    if (n === 1) return [[t("Trophic level"), r => t(LEVEL_NAMES[r.level])], [t("Energy stored (kcal)"), r => big(r.energy)],
      [t("Share of the grass energy"), r => pct(r.share)], [t("Not passed on (kcal)"), r => r.lost === null ? t("Top level") : big(r.lost)]];
    if (n === 2) return [[t("Grass energy (kcal)"), r => big(r.grass)], [t("Energy reaching the mice (kcal)"), r => big(r.mice)]];
    if (n === 3) return [[t("Sea urchins"), r => String(r.urchins)], [t("Kelp plants"), r => String(r.kelp)]];
    return [[t("How many were removed"), r => String(r.count)], [t("Species left after 3 years"), r => String(r.species)], [t("What took over"), r => t(TAKEOVER[r.takeover])]];
  }
  function firstCell(n, trial) {
    if (n === 1) return t(ORGANISMS[model.LEVELS[trial.level - 1]]);
    if (n === 2) return t(YEARS[trial.year]);
    if (n === 3) return String(trial.otters);
    return t(SPECIES[trial.removed]);
  }
  function resultsTable(parent, n) {
    const caption = t("{part}: results", {part: t(PARTS[n])});
    const wrap = el("div", {class: "zsa-ep-tablewrap", tabindex: "0", role: "region", "aria-label": caption}, parent);
    const table = el("table", {class: "zsa-ep-table"}, wrap);
    el("caption", {}, table, caption);
    const hr = el("tr", {}, el("thead", {}, table));
    const cols = columns(n);
    const first = {1: t("Organism"), 2: t("Year"), 3: t("Sea otters"), 4: t("Species removed")}[n];
    [t("Row"), first, t("Prediction")].concat(cols.map(c => c[0])).forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    ROWS(n).forEach((trial, i) => {
      const ran = i < done[n], row = el("tr", {class: ran ? null : "zsa-ep-notyet"}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      el("td", {}, row, firstCell(n, trial));
      predCell(row, n, i);
      const r = result(n, i);
      cols.forEach((c, j) => el("td", {class: n === 4 && j === 2 || n === 1 && j === 0 ? null : "zsa-ep-num"}, row, ran ? c[1](r) : j === 0 ? t("Not run yet") : ""));
    });
  }

  // ---- The task card ----
  function drawTask(key, trial) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-ep-eyebrow"}, task, t("Part {n} of 4", {n: part}));
    el("h2", {id: "zsa-ep-task-title", tabindex: "-1"}, task, t(PARTS[part]));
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
    1: w("This field food chain is grass, then grasshoppers, then mice, then snakes. Move up one trophic level at a time and read how much energy is stored there. Energy is measured in kilocalories (kcal)."),
    2: w("The weather changes how much energy the grass captures from sunlight. Run the same food chain in different years and read how much energy reaches the mice."),
    3: w("In a kelp forest, sea otters eat sea urchins, and sea urchins eat kelp. Change the number of sea otters and count the kelp plants in the study area."),
    4: w("On a rocky shore, remove one kind of living thing from the study area. Wait three years, then count how many species are left.")
  };
  const VARIABLE = {
    1: w("Only the trophic level changes. The grass stays the same."),
    2: w("Only the weather changes. The food chain stays the same."),
    3: w("Only the number of sea otters changes."),
    4: w("Each row starts from the whole shore and removes one kind of living thing.")
  };
  function exampleText(n) {
    const r = result(n, 0);
    if (n === 1) return t("Worked example. Row 1 is the grass, the producers. The grass stores {energy} kcal of energy from sunlight. That is 100% of the energy in this food chain.", {energy: big(r.energy)});
    if (n === 2) return t("Worked example. Row 1 is a normal year. The grass stores {grass} kcal. About 10% reaches the grasshoppers, and about 10% of that reaches the mice: {mice} kcal.", {grass: big(r.grass), mice: big(r.mice)});
    if (n === 3) return t("Worked example. Row 1 has 20 sea otters. They keep the sea urchins down to {urchins}, so {kelp} kelp plants grow in the study area.", {urchins: r.urchins, kelp: r.kelp});
    return t("Worked example. Row 1 is the whole shore with nothing removed. It has {species} species, including {stars} sea stars, {snails} snails, {seaweed} clumps of seaweed and many mussels.",
      {species: r.species, stars: run.count.seastars, snails: run.count.snails, seaweed: run.count.seaweed});
  }
  function rowText(n, i) {
    const r = result(n, i), dir = model.rowDirection(run, n, i);
    const parts = [t("Row {n}, {trial}: {result}.", {n: i + 1, trial: rowName(n, i), result: resultText(n, r)}),
      t("Compared with Row {prev}, {change}.", {prev: i, change: t(CHANGE[n][dir])})];
    parts.push(preds[n][i] === dir ? t("Your prediction matched.") : t("Your prediction did not match. A surprise is a chance to learn: look closely at the picture and the table."));
    return parts.join(" ");
  }
  function exampleBox(parent, text) {
    const box = el("div", {class: "zsa-ep-example-box"}, parent);
    el("p", {class: "zsa-ep-example-title"}, box, t("Row 1: worked example"));
    el("p", {}, box, text);
  }
  function lastResult(parent, n, i) {
    const matched = preds[n][i] === model.rowDirection(run, n, i);
    const box = el("div", {class: "zsa-ep-observe" + (matched ? "" : " zsa-ep-observe--surprise")}, parent);
    el("p", {class: "zsa-ep-observetitle"}, box, t("Last result"));
    el("p", {}, box, rowText(n, i));
  }
  // Step badges: Row 1 (the worked example), then the later rows.
  function badges(parent, count, next) {
    const ol = el("ol", {class: "zsa-ep-badges", "aria-label": t("Rows")}, parent);
    for (let i = 0; i < count; i++) {
      const state = i < next ? "done" : i === next ? "now" : "later";
      const li = el("li", {class: "zsa-ep-badge zsa-ep-badge--" + state}, ol);
      el("span", {"aria-hidden": "true"}, li, String(i + 1));
      el("span", {class: "zsa-sr-only"}, li, t("Row {n}", {n: i + 1}) + " " + t(state === "done" ? w("(done)") : state === "now" ? w("(now)") : w("(next)")));
    }
  }
  // The 1-tap prediction: three toggle buttons. Run stays locked until one is chosen.
  function predictRow(parent, o) {
    const g = el("div", {class: "zsa-ep-predict", role: "group", "aria-labelledby": "zsa-ep-predict-label"}, parent);
    el("p", {class: "zsa-ep-legend", id: "zsa-ep-predict-label"}, g, o.legend);
    const row = el("div", {class: "zsa-ep-predictbtns"}, g);
    ["up", "same", "down"].forEach(dir => {
      const b = el("button", {type: "button", class: "zsa-btn zsa-ep-predbtn", "aria-pressed": o.value === dir ? "true" : "false", "data-zsa-key": "predict:" + dir}, row);
      el("span", {class: "zsa-ep-arrow", "aria-hidden": "true"}, b, ARROWS[dir]);
      el("span", {}, b, t(o.words[dir]));
      b.addEventListener("click", () => o.onPick(dir));
    });
    const runRow = el("div", {class: "zsa-ep-row"}, parent);
    button(o.runLabel, "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "run", disabled: !o.value, "aria-describedby": o.value ? null : "zsa-ep-locked"}, runRow, o.onRun);
    if (!o.value) el("p", {class: "zsa-ep-small", id: "zsa-ep-locked"}, parent, t("Tap a prediction first. Then Run unlocks."));
  }
  const DONE_TEXT = {
    1: w("All four levels are done. Each level stores only about 10% of the energy of the level below. The rest is lost as heat from cellular respiration or left in wastes. That is why the pyramid gets narrower at the top and why there are few top predators."),
    2: w("All four years are done. When the grass captures less energy, every level above it gets less. When the grass captures more, every level gets more. The producers set the energy budget for the whole food chain."),
    3: w("All four rows are done. With no sea otters, the sea urchins grew in number and ate the kelp. When the otters came back, the urchins dropped and the kelp grew back. A change at the top passed down two levels. This is a trophic cascade."),
    4: w("All four rows are done. Removing the many snails or the seaweed took away only that one species. Removing the few sea stars let mussels cover the rocks, and about half of the species were lost. The sea star is a keystone species: its effect is much bigger than its numbers.")
  };
  function stepPart(task, n) {
    const rows = ROWS(n), next = done[n];
    badges(task, rows.length, next);
    // The trial comes first, next to the drawing. How the test is done follows it.
    const method = () => {
      if (next > 1) exampleBox(task, exampleText(n));
      el("p", {}, task, t(HOW[n]));
      el("p", {class: "zsa-ep-variable"}, task, t(VARIABLE[n]));
    };
    if (next === 0) {
      el("p", {class: "zsa-ep-intro"}, task, t("Start with the worked example in Row 1."));
      button(t("Run the example trial (Row 1)"), "play", {class: "zsa-btn zsa-btn--primary zsa-ep-example", "data-zsa-key": "example"}, el("div", {class: "zsa-ep-row"}, task), () => {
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
      el("h3", {class: "zsa-ep-rowtitle"}, task, t("Row {n}: {trial}", {n: next + 1, trial: rowName(n, next)}));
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
    const box = el("div", {class: "zsa-ep-done"}, task);
    el("p", {}, box, t(DONE_TEXT[n]));
    if (n < 4) button(t("Go on to {part}", {part: t(PARTS[n + 1])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-ep-row"}, box), () => goPart(n + 1));
    method();
  }

  // ---- Copy my data: every row of every part, with its prediction ----
  function dataRows() {
    const rows = [[t("Activity"), t("Energy Pyramid and Trophic Cascade Lab")], [t("Run number (seed)"), String(seed)]];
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
    kit.dataPanel(wrap, {prefix: "zsa-ep", t, rows: dataRows(), button});
    if (!checking) {
      const more = el("div", {class: "zsa-ep-row"}, wrap);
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
    kit.relink(root, i18n, ["zsa-ep-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-ep:language"));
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
  root.addEventListener("zsa-ep:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
