(function () {
  "use strict";
  // Biomolecules Food Testing Lab: the page. Four food tests on a lab bench, then mystery foods.
  //   Part 1, Sugar test: Benedict's solution in a hot-water bath on five known samples.
  //   Part 2, Starch test: iodine solution on five known samples.
  //   Part 3, Protein test: biuret reagent on five known samples.
  //   Part 4, Fat test: drops on brown paper, held up to the light.
  //   Part 5, Mystery foods: all four tests on milk (the worked example) and three mystery foods, then name the
  //   nutrients in each mystery food and which food it could be.
  // Every part has a worked example (Row 1, a button that runs it) and a 1-tap prediction (more, same, less) before Run
  // unlocks on each later row. A key terms bar glosses six words with their Spanish (or English). All text comes from
  // data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Answers are chosen, never typed.
  // Nothing is stored or sent: the run lives in the URL (?seed=) so a reload, a language switch or a teacher's link
  // opens the same mystery foods.
  const root = document.querySelector('[data-zsa-activity="biomolecules-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-bm:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-bm:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-bm-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const checking = params.get("check") === "1";
  const LESSON = "https://zornscience.org/science/biology/unit-5-molecules-of-life/monomers-and-polymers/";
  const ACTIVITY = "https://activities.zornscience.org/biomolecules-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-bm-runbar", "zsa-bm-terms", "zsa-bm-track", "zsa-bm-bench", "zsa-bm-task", "zsa-bm-datawrap", "zsa-bm-live", "zsa-bm-check"]);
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
    copy: "M9 9h10v11H9zM5 15V4h10",
    play: "M8 5v14l11-7z",
    book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM8 7h7"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-bm-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  function feedback(parent, ok, text, id) {
    const p = el("p", {class: "zsa-bm-feedback zsa-bm-feedback--" + (ok ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-bm-mark", "aria-hidden": "true"}, p, ok ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(ok ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }
  const cap = text => text.charAt(0).toUpperCase() + text.slice(1);

  // ---- Names ----
  const SAMPLES = {water: w("Water"), glucose05: w("Glucose solution, 0.5%"), glucose1: w("Glucose solution, 1%"), glucose2: w("Glucose solution, 2%"),
    starch05: w("Starch solution, 0.5%"), starch1: w("Starch solution, 1%"), starch2: w("Starch solution, 2%"),
    egg1: w("Egg white solution, 1%"), egg5: w("Egg white solution, 5%"), gelatin1: w("Gelatin solution, 1%"),
    oil: w("Vegetable oil"), butter: w("Melted butter"), milk: w("Milk"), applejuice: w("Apple juice"), potato: w("Potato"),
    yogurt: w("Nonfat yogurt"), avocado: w("Avocado"), peanuts: w("Peanuts"), beans: w("Cooked beans"), chips: w("Tortilla chips"), banana: w("Banana")};
  const MYSTERY = {a: w("Mystery food A"), b: w("Mystery food B"), c: w("Mystery food C")};
  const sampleName = id => t(SAMPLES[id]);
  const TEST_NAMES = {sugar: w("Sugar test"), starch: w("Starch test"), protein: w("Protein test"), fat: w("Fat test")};
  const TEST_SHORT = {sugar: w("Sugar"), starch: w("Starch"), protein: w("Protein"), fat: w("Fat")};
  const NUTRIENTS = {sugar: w("sugar"), starch: w("starch"), protein: w("protein"), fat: w("fat")};
  const NUTRIENT_CAPS = {sugar: w("Simple sugar"), starch: w("Starch"), protein: w("Protein"), fat: w("Fat")};
  const REAGENTS = {sugar: w("Benedict's solution"), starch: w("Iodine solution"), protein: w("Biuret reagent"), fat: w("Brown paper")};
  const COLOR_WORDS = {"blue": w("blue"), "green": w("green"), "yellow": w("yellow"), "orange": w("orange"), "brick red": w("brick red"),
    "yellow-brown": w("yellow-brown"), "dark blue": w("dark blue"), "blue-black": w("blue-black"), "light violet": w("light violet"),
    "purple": w("purple"), "no spot": w("no spot"), "see-through spot": w("see-through spot")};
  const MEANING_WORDS = {"no simple sugar": w("no simple sugar"), "a little simple sugar": w("a little simple sugar"), "some simple sugar": w("some simple sugar"),
    "more simple sugar": w("more simple sugar"), "a lot of simple sugar": w("a lot of simple sugar"), "no starch": w("no starch"), "starch": w("starch"),
    "a lot of starch": w("a lot of starch"), "no protein": w("no protein"), "protein": w("protein"), "a lot of protein": w("a lot of protein"),
    "no fat": w("no fat"), "fat": w("fat")};
  const colorWord = r => t(COLOR_WORDS[r.color]);
  const meaningWord = r => t(MEANING_WORDS[r.meaning]);
  const resultText = r => t("{color} ({meaning})", {color: colorWord(r), meaning: meaningWord(r)});
  const PREDICT = {up: w("More"), same: w("Same"), down: w("Less")};
  const PREDICT_FOOD = {up: w("More"), same: w("Same"), down: w("Fewer")};
  const ARROWS = {up: "↑", same: "→", down: "↓"};
  const TEST_OF = {1: "sugar", 2: "starch", 3: "protein", 4: "fat"};
  const PARTS = {1: TEST_NAMES.sugar, 2: TEST_NAMES.starch, 3: TEST_NAMES.protein, 4: TEST_NAMES.fat, 5: w("Mystery foods")};

  // ---- State ----
  // done[test]: how many rows of that part have been run (0 to 5). preds[test][i]: the prediction for row i. In part 5
  // the rows are milk and the three mystery foods. ident: the nutrients and food name chosen for each mystery food.
  let seed, run, part = 1, confirmNew = false, openTerm = null, pickFood = "a";
  let done, preds, ident;
  function clearWork() {
    done = {sugar: 0, starch: 0, protein: 0, fat: 0, food: 0};
    preds = {sugar: [], starch: [], protein: [], fat: [], food: []};
    ident = {};
    model.MYSTERY.forEach(id => { ident[id] = {picks: [], result: null, food: null, foodResult: null}; });
    pickFood = "a";
  }
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const ROWS = test => test === "food" ? model.foodRows(run) : model.ROWS[test];
  const ok = a => !!(a && a.ok);
  const identified = id => ok(ident[id].result) && ok(ident[id].foodResult);
  const partDone = n => n <= 4 ? done[TEST_OF[n]] === 5 : done.food === 4 && model.MYSTERY.every(identified);
  const anyWork = () => Object.values(done).some(n => n > 0) || Object.values(preds).some(list => list.some(Boolean));
  // The name of a row in part 5: milk, then the mystery foods (never their real names).
  const foodLabel = i => i === 0 ? sampleName(model.EXAMPLE_FOOD) : t(MYSTERY[model.MYSTERY[i - 1]]);

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-bm-barinfo"}, bar);
    el("p", {class: "zsa-bm-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-bm-barmeta"}, info, t("Every run has the same known samples and its own three mystery foods."));
    const side = el("div", {class: "zsa-bm-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-bm-confirm", id: "zsa-bm-confirm"}, side, t("A new run gives new mystery foods and clears your results. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-bm-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else if (!checking) {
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
    announce(t("New run. The mystery foods are new, and your results are cleared."));
    $("task-title").focus();
  }

  // ---- Key terms bar: six words, each with a short gloss and its Spanish (or, in Spanish, its English) ----
  const TERMS = [
    ["indicator", w("indicator"), w("A chemical that changes color when a certain kind of molecule is there.")],
    ["control", w("control"), w("A test with a known answer. You compare the other tests with it.")],
    ["positive", w("positive result"), w("The color changes, so the molecule is there.")],
    ["sugar", w("simple sugar"), w("A small sugar, like glucose. Benedict's solution finds it.")],
    ["starch", w("starch"), w("A long chain of glucose that plants store. Iodine finds it.")],
    ["lipid", w("lipid"), w("A fat or an oil. It leaves a see-through spot on paper.")]
  ];
  // The other language's word: the Spanish from data.js on an English page, the English key on a Spanish page.
  const otherWord = term => i18n.lang === "es" ? term : data.copy.es[term];
  function drawTerms() {
    const box = $("terms");
    box.replaceChildren();
    const head = el("div", {class: "zsa-bm-termshead"}, box);
    icon("book", head);
    el("h2", {id: "zsa-bm-terms-title"}, head, t("Key terms"));
    el("p", {class: "zsa-bm-small zsa-bm-termsnote"}, head, t("Tap a word to see what it means."));
    const list = el("div", {class: "zsa-bm-termlist", role: "group", "aria-labelledby": "zsa-bm-terms-title"}, box);
    TERMS.forEach(([id, term]) => {
      button(t(term), null, {class: "zsa-btn zsa-bm-term", "aria-expanded": openTerm === id ? "true" : "false", "aria-controls": "zsa-bm-gloss", "data-zsa-key": "term:" + id}, list, () => {
        openTerm = openTerm === id ? null : id;
        drawTerms(); focusKey("term:" + id);
        if (openTerm) announce(glossText(id));
      });
    });
    const gloss = el("div", {class: "zsa-bm-gloss", id: "zsa-bm-gloss", hidden: !openTerm}, box);
    if (openTerm) {
      const [, term, def] = TERMS.find(x => x[0] === openTerm);
      const p = el("p", {}, gloss);
      el("strong", {}, p, cap(t(term)));
      // Only the other-language word carries its lang, so a screen reader reads it with the right voice.
      const [before, after] = t(i18n.lang === "es" ? w("in English: {word}") : w("in Spanish: {word}"), {word: "\u0000"}).split("\u0000");
      const other = el("span", {class: "zsa-bm-other"}, p, " (" + before);
      el("span", {lang: i18n.lang === "es" ? "en" : "es-MX"}, other, otherWord(term));
      other.append((after || "") + ")");
      el("span", {}, p, ". " + t(def));
    }
  }
  function glossText(id) {
    const [, term, def] = TERMS.find(x => x[0] === id);
    return cap(t(term)) + " (" + t(i18n.lang === "es" ? w("in English: {word}") : w("in Spanish: {word}"), {word: otherWord(term)}) + "). " + t(def);
  }

  // ---- Progress track: five parts, each a button ----
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4, 5].forEach(n => {
      const li = el("li", {class: "zsa-bm-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-bm-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-bm-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-bm-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 5", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- The bench: a rack of test tubes, brown paper, or a spot plate for the foods ----
  function rowState(test, i) {
    const rows = ROWS(test);
    return i < done[test] ? model.result(rows[i], test) : null;
  }
  function benchTitle(test) {
    const rows = ROWS(test);
    const parts = [test === "sugar" ? t("A rack of five test tubes stands in a hot-water bath.")
      : test === "fat" ? t("A sheet of brown paper with five drops, held up to the light.") : t("A rack of five test tubes.")];
    rows.forEach((sample, i) => {
      const r = rowState(test, i);
      parts.push(r ? t("Row {n}, {sample}: {result}.", {n: i + 1, sample: sampleName(sample), result: colorWord(r)})
        : t("Row {n}, {sample}: not tested yet.", {n: i + 1, sample: sampleName(sample)}));
    });
    return parts.join(" ");
  }
  // ---- Drawing helpers. All sizes are drawing units; nothing here feeds the science. ----
  const paint = name => "url(#zsa-bm-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  // detail: shading that high contrast mode leaves out. data: a fill that shows a result, so high contrast keeps it.
  const detail = {class: "zsa-bm-detail"}, result = {class: "zsa-bm-result"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-bm-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [color, opacity] = spec.split("/");
        svg("stop", {offset: i / (stops.length - 1), "stop-color": "#" + color, "stop-opacity": opacity}, g);
      });
    }
    const down = {x2: 0, y2: 1};
    gradient("wall", "16283d 23405a 1a3047", down);
    gradient("table", "5b6c7b 34434f 1f2b36", down);
    gradient("light", "ffffff f3f8fb d9e6ee", down);
    gradient("steel", "f4f8fa b9c7d1 7f909d", down);
    gradient("dark", "34414d 1c2731 0f1821", down);
    gradient("glass", "ffffff/.75 ffffff/.1 ffffff/0 7d97ab/.3");
    gradient("round", "ffffff/.42 ffffff/.06 ffffff/0 020917/.28");
    gradient("water", "8fd0f2/.5 5fb1e0/.55 3f8fc4/.62", down);
    gradient("heat", "ff9a4d/.95 ff6a2b/.5 ff6a2b/0", {}, true);
    gradient("bulb", "ef6a5a c23f35 8d2622");
    gradient("kraft", "d8b783 c8a46e b58f58", {x2: ".5", y2: 1});
    gradient("warm", "2e2620 4a3b2a 3a2f24", down);
    gradient("lamp", "fff6cf/.95 ffe9a0/.45 ffe08a/0", {}, true);
    gradient("clear", "fffbe9 f6e9c6 efe1bf", {}, true);
    gradient("wet", "7d5f35/.85 86683d/.75 9b7a49/.5", {}, true);
    gradient("china", "ffffff eef3f6 cfdbe3", down);
    gradient("well", "aebdc8 dfe8ed ffffff", down);
  }
  // The wall and the table run past the picture on both sides, so a wide or short card has no empty edges.
  function room(box, title, tableTop) {
    const pic = svg("svg", {viewBox: "0 0 600 400", class: "zsa-bm-scene", role: "img", "aria-labelledby": "zsa-bm-scene-title"}, box);
    svg("title", {id: "zsa-bm-scene-title"}, pic, title);
    materials(pic);
    rect(pic, -1500, -300, 3600, 1000, 0, paint("wall"));
    line(pic, "M-1500 70H2100M-1500 190H2100", "#0f2032", 2, {opacity: .5, ...detail});
    rect(pic, -1500, tableTop, 3600, 500, 0, paint("table"));
    line(pic, "M-1500 " + tableTop + "H2100", "#8ea0ae", 2.5, detail);
    return pic;
  }
  // The row the student is on: the one just run, then the next one once a prediction is made.
  const nowRow = test => done[test] && !preds[test][done[test]] ? done[test] - 1 : done[test];
  function tag(pic, x, y, i, now) {
    oval(pic, x, y, 20, 20, now ? "#96fdd7" : "#ffffff", {stroke: "#0f2540", "stroke-width": 3, class: now ? "zsa-bm-solid" : null});
    svg("text", {x, y: y + 9.5, "text-anchor": "middle", class: "zsa-bm-svgnum" + (now ? " zsa-bm-svgnum--now" : ""), "aria-hidden": "true"}, pic, String(i + 1));
  }
  const REAGENT_HEX = {sugar: "#2f6fd6", starch: "#b9762a", protein: "#6c9fe6"};
  // A dropper full of reagent over one tube. After a run its drops fall once.
  function dropper(pic, x, test, falling) {
    const g = group(pic, {class: "zsa-bm-dropper"});
    path(g, `M${x - 12} 26C${x - 20} 10 ${x - 17}-12 ${x}-14C${x + 17}-12 ${x + 20} 10 ${x + 12} 26Z`, paint("bulb"), {stroke: "#5c1512", "stroke-width": 2});
    rect(g, x - 14, 22, 28, 10, 4, "#9f2f28", {stroke: "#5c1512", "stroke-width": 1.5});
    path(g, `M${x - 9} 32V62L${x - 3} 82H${x + 3}L${x + 9} 62V32Z`, "#eaf4fa", {stroke: "#51697c", "stroke-width": 2.5});
    path(g, `M${x - 7} 42V61L${x - 2} 79H${x + 2}L${x + 7} 61V42Z`, REAGENT_HEX[test], result);
    line(g, `M${x - 4} 38V60`, "#ffffff", 2, {opacity: .7, ...detail});
    if (falling) for (const n of [1, 2, 3]) path(pic, `M${x} 84q8 11 0 17q-8-6 0-17`, REAGENT_HEX[test], {class: "zsa-bm-drop zsa-bm-drop--" + n});
  }
  function drawRack(box, test) {
    const bath = test === "sugar", pic = room(box, benchTitle(test), 340);
    // A light box behind the tubes, so every color is judged against white.
    rect(pic, 22, 58, 556, 296, 14, "#0b1626", {opacity: .5, ...detail});
    rect(pic, 26, 54, 548, 292, 12, paint("light"), {stroke: "#8ea3b3", "stroke-width": 3});
    const liquid = x => `M${x - 25} 204V292a25 25 0 0 0 50 0V204Z`;
    if (bath) {
      // A hot plate under a glass tank of water.
      rect(pic, 6, 350, 588, 44, 9, paint("dark"), {stroke: "#5b6c7b", "stroke-width": 2});
      rect(pic, 40, 343, 520, 9, 4, "#ff7a3c", detail);
      oval(pic, 552, 373, 11, 11, paint("steel"), {stroke: "#0f1821", "stroke-width": 2, ...detail});
      oval(pic, 40, 373, 5, 5, "#ff8a4c", detail);
      svg("text", {x: 300, y: 382, "text-anchor": "middle", class: "zsa-bm-svglabel", "aria-hidden": "true"}, pic, t("Hot-water bath"));
      path(pic, "M16 176V328q0 14 14 14H570q14 0 14-14V176Z", paint("water"), {stroke: "#4f7f9f", "stroke-width": 4});
      line(pic, "M18 180Q90 174 160 180T302 180T444 180T582 180", "#ffffff", 3, {opacity: .8, ...detail});
      for (const [x, y, r] of [[52, 300, 5], [62, 256, 3.5], [138, 312, 4], [146, 236, 3], [246, 304, 5], [354, 290, 3.5], [362, 244, 4.5], [462, 314, 5], [454, 262, 3], [556, 296, 4]])
        oval(pic, x, y, r, r, "none", {stroke: "#ffffff", "stroke-width": 1.8, opacity: .85, ...detail});
      for (const x of [138, 246, 354, 462]) line(pic, `M${x} 120c-9-10 9-18 0-28s7-16 0-26`, "#9fb4c3", 5, {opacity: .6, ...detail});
    } else {
      for (const x of [30, 552]) rect(pic, x, 116, 18, 252, 4, paint("steel"), {stroke: "#51626f", "stroke-width": 2});
    }
    ROWS(test).forEach((sample, i) => {
      const x = 84 + i * 108, r = rowState(test, i), g = group(pic, {class: "zsa-bm-tube"});
      path(g, `M${x - 28} 90V292a28 28 0 0 0 56 0V90`, "#ffffff", {"fill-opacity": .4, stroke: "#54697a", "stroke-width": 3.5});
      path(g, liquid(x), r ? r.hex : "#dfeaf1", {stroke: r ? null : "#a9bcc9", "stroke-width": 1.5, ...result});
      // The drops land in a clear sample, then the color of the result comes up.
      if (fresh === i) path(g, liquid(x), "#dfeaf1", {class: "zsa-bm-clear"});
      path(g, liquid(x), paint("round"), detail);
      oval(g, x, 204, 25, 5.5, "#ffffff", {opacity: .45, ...detail});
      line(g, `M${x - 17} 104V288`, "#ffffff", 6, {opacity: .75, ...detail});
      rect(g, x - 33, 84, 66, 10, 5, "#f8fbfd", {stroke: "#54697a", "stroke-width": 3});
    });
    // The rack's front bar holds the tubes and their row numbers.
    rect(pic, 14, 124, 572, 40, 7, paint("steel"), {stroke: "#51626f", "stroke-width": 2.5});
    line(pic, "M22 130H578", "#ffffff", 2.5, {opacity: .85, ...detail});
    if (!bath) {
      rect(pic, 14, 326, 572, 26, 7, paint("steel"), {stroke: "#51626f", "stroke-width": 2.5});
      rect(pic, 4, 362, 592, 14, 6, paint("dark"), detail);
    }
    ROWS(test).forEach((sample, i) => tag(pic, 84 + i * 108, 144, i, i === nowRow(test)));
    dropper(pic, 84 + nowRow(test) * 108, test, fresh >= 0);
  }
  function drawPaper(box) {
    const pic = room(box, benchTitle("fat"), 372);
    // A dim, warm wall and a lamp behind the paper.
    rect(pic, -1500, -300, 3600, 672, 0, paint("warm"), detail);
    oval(pic, 300, 190, 460, 330, paint("lamp"), detail);
    line(pic, "M-1500 34H2100", "#93a5b2", 5);
    for (const x of [120, 480]) rect(pic, x - 11, 22, 22, 52, 5, paint("bulb"), {stroke: "#5c1512", "stroke-width": 2});
    path(pic, "M22 58H578V346L560 352L532 346L498 353L460 347L420 353L372 347L330 353L284 347L240 353L196 347L150 353L108 347L64 353L22 347Z", paint("kraft"), {stroke: "#7c5c32", "stroke-width": 3});
    line(pic, "M40 86H560M34 288H520M80 318H566M52 116H300M330 104H570", "#8d6b3d", 1.5, {opacity: .22, ...detail});
    for (const x of [120, 480]) rect(pic, x - 11, 34, 22, 40, 5, paint("bulb"), {stroke: "#5c1512", "stroke-width": 2, ...detail});
    ROWS("fat").forEach((sample, i) => {
      const x = 84 + i * 108, r = rowState("fat", i);
      oval(pic, x, 180, 47, 54, "none", {stroke: "#4f3a1c", "stroke-width": 2.5, "stroke-dasharray": r ? null : "7 7"});
      if (r && r.positive) {
        path(pic, `M${x - 40} 178Q${x - 40} 136 ${x - 4} 134Q${x + 42} 134 ${x + 40} 182Q${x + 38} 228 ${x} 227Q${x - 40} 226 ${x - 40} 178Z`, paint("clear"), {stroke: "#b48a4e", "stroke-width": 2, class: "zsa-bm-result"});
      }
      // Every drop starts wet and dark. Then it dries: only fat leaves a spot.
      if (fresh === i) oval(pic, x, 180, 38, 44, paint("wet"), {class: "zsa-bm-clear"});
      tag(pic, x, 276, i, i === nowRow("fat"));
    });
  }
  function plateTitle() {
    const parts = [t("A spot plate with four rows of food samples and four tests.")];
    model.foodRows(run).forEach((food, i) => {
      if (i >= done.food) { parts.push(t("Row {n}, {sample}: not tested yet.", {n: i + 1, sample: foodLabel(i)})); return; }
      parts.push(t("Row {n}, {sample}: {result}.", {n: i + 1, sample: foodLabel(i),
        result: model.TESTS.map(test => t(TEST_SHORT[test]) + " " + colorWord(model.result(food, test))).join(", ")}));
    });
    return parts.join(" ");
  }
  // The food samples: a white plate of wells for the three liquid tests, and a strip of brown paper for the fat test.
  function drawPlate(box) {
    const pic = room(box, plateTitle(), 300), at = j => 212 + j * 107;
    rect(pic, 148, 48, 340, 346, 22, "#0b1626", {opacity: .45, ...detail});
    rect(pic, 152, 42, 334, 344, 20, paint("china"), {stroke: "#8fa3b2", "stroke-width": 3});
    path(pic, "M496 44H590V384L570 390L548 384L524 390L496 384Z", paint("kraft"), {stroke: "#7c5c32", "stroke-width": 3});
    model.TESTS.forEach((test, j) => svg("text", {x: j === 3 ? 543 : at(j) - 2, y: 29, "text-anchor": "middle", class: "zsa-bm-svglabel", "aria-hidden": "true"}, pic, t(TEST_SHORT[test])));
    model.foodRows(run).forEach((food, i) => {
      const y = 88 + i * 84, now = i === nowRow("food");
      if (now) rect(pic, 3, y - 24, 140, 48, 10, "#96fdd7", {class: "zsa-bm-solid"});
      svg("text", {x: 73, y: y + 9, "text-anchor": "middle", class: "zsa-bm-svglabel" + (now ? " zsa-bm-svgnum--now" : ""), "aria-hidden": "true"}, pic, i === 0 ? sampleName(food) : t("Food {x}", {x: model.MYSTERY[i - 1].toUpperCase()}));
      model.TESTS.forEach((test, j) => {
        const r = i < done.food ? model.result(food, test) : null;
        if (test === "fat") {
          oval(pic, 543, y, 33, 31, "none", {stroke: "#4f3a1c", "stroke-width": 2.5, "stroke-dasharray": r ? null : "7 7"});
          if (r && r.positive) oval(pic, 543, y, 26, 25, paint("clear"), {stroke: "#b48a4e", "stroke-width": 2, ...result});
          if (fresh === i) oval(pic, 543, y, 27, 26, paint("wet"), {class: "zsa-bm-clear"});
          return;
        }
        const x = at(j);
        oval(pic, x, y, 36, 33, paint("well"), {stroke: "#9fb1be", "stroke-width": 2.5});
        oval(pic, x, y + 1.5, 28.5, 25.5, r ? r.hex : "#e3ebf0", {stroke: "#7d8f9d", "stroke-width": 1.5, ...result});
        if (fresh === i) oval(pic, x, y + 1.5, 28.5, 25.5, "#e3ebf0", {class: "zsa-bm-clear"});
        oval(pic, x - 9, y - 9, 10, 4.5, "#ffffff", {opacity: r ? .5 : .9, transform: `rotate(-24 ${x - 9} ${y - 9})`, ...detail});
      });
    });
  }
  // On phones keep one copy of the apparatus in the task card, above the last result and the next trial. The full
  // results table follows the task card. On wider screens the drawing stays beside the card.
  const phone = matchMedia("screen and (max-width:600px)");
  let sceneBox, fresh = -1;
  function placeScene() {
    // The task card and the key terms share a column, so they move together.
    const task = $("task"), side = task.parentElement, bench = $("bench");
    if (phone.matches !== (side.nextElementSibling === bench)) {
      if (bench.contains(document.activeElement)) {
        if (phone.matches) bench.before(side); else bench.after(side);
      } else if (phone.matches) side.after(bench); else side.before(bench);
    }
    const result = task.querySelector(".zsa-bm-observe") || task.querySelector(".zsa-bm-example-box");
    if (!phone.matches) {
      if (sceneBox.parentNode !== bench) bench.prepend(sceneBox);
      return result;
    }
    const action = task.querySelector('[data-zsa-key="example"], [data-zsa-key="run"]:enabled');
    const anchor = result || task.querySelector(".zsa-bm-intro");
    anchor.before(sceneBox);
    // When the last result and the next button do not fit on the screen with the drawing, the drawing goes to the button.
    if (result && action && action.getBoundingClientRect().bottom - sceneBox.getBoundingClientRect().top > innerHeight - 16) action.parentElement.before(sceneBox);
    return result;
  }
  function showTrial() {
    if (!sceneBox) return;
    const active = document.activeElement;
    if (!["example", "run"].includes(active.dataset.zsaKey) &&
        !active.matches(".zsa-bm-example-box, .zsa-bm-observe")) return;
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

  function drawBench(key) {
    if (sceneBox) sceneBox.remove();
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    const box = el("div", {class: "zsa-bm-scenebox"}, bench);
    const title = el("h2", {class: "zsa-bm-benchtitle"}, box, t("Lab bench") + " ");
    el("span", {}, title, t(PARTS[part]));
    sceneBox = box;
    if (part === 5) { drawPlate(box); foodTable(bench); }
    else {
      const test = TEST_OF[part];
      if (test === "fat") drawPaper(box); else drawRack(box, test);
      testTable(bench, test);
    }
    fresh = -1;
    if (keep) focusKey(keep);
  }
  function predCell(row, list, i, words) {
    const td = el("td", {}, row);
    if (i === 0) { td.textContent = t("Worked example"); return; }
    const p = list[i];
    if (!p) { td.textContent = ""; return; }
    el("span", {"aria-hidden": "true"}, td, ARROWS[p] + " ");
    el("span", {}, td, t(words[p]));
  }
  function testTable(parent, test) {
    const caption = t("{test} results", {test: t(TEST_NAMES[test])});
    const wrap = el("div", {class: "zsa-bm-tablewrap", tabindex: "0", role: "region", "aria-label": caption}, parent);
    const table = el("table", {class: "zsa-bm-table"}, wrap);
    el("caption", {}, table, caption);
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Row"), t("Sample"), t("Prediction"), t("Color"), t("What it means")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    ROWS(test).forEach((sample, i) => {
      const r = rowState(test, i), row = el("tr", {class: r ? null : "zsa-bm-notyet"}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      el("td", {}, row, sampleName(sample));
      predCell(row, preds[test], i, PREDICT);
      const c = el("td", {}, row);
      if (r) { el("span", {class: "zsa-bm-swatch zsa-bm-swatch--" + test + "-" + r.level, "aria-hidden": "true"}, c); el("span", {}, c, colorWord(r)); }
      else c.textContent = t("Not tested yet");
      el("td", {}, row, r ? meaningWord(r) : "");
    });
  }
  function foodTable(parent) {
    const caption = t("Food test results");
    const wrap = el("div", {class: "zsa-bm-tablewrap", tabindex: "0", role: "region", "aria-label": caption}, parent);
    const table = el("table", {class: "zsa-bm-table"}, wrap);
    el("caption", {}, table, caption);
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Row"), t("Food"), t("Prediction")].concat(model.TESTS.map(test => t(TEST_SHORT[test]))).forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    model.foodRows(run).forEach((food, i) => {
      const tested = i < done.food, row = el("tr", {class: tested ? null : "zsa-bm-notyet"}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      el("td", {}, row, foodLabel(i));
      predCell(row, preds.food, i, PREDICT_FOOD);
      model.TESTS.forEach(test => {
        const c = el("td", {}, row);
        if (!tested) return;
        const r = model.result(food, test);
        el("span", {class: "zsa-bm-swatch zsa-bm-swatch--" + test + "-" + r.level, "aria-hidden": "true"}, c);
        el("span", {}, c, colorWord(r) + (r.positive ? " (+)" : " (−)"));
      });
    });
  }

  // ---- The task card ----
  function drawTask(key, trial) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-bm-eyebrow"}, task, t("Part {n} of 5", {n: part}));
    el("h2", {id: "zsa-bm-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part <= 4) stepTest(task, TEST_OF[part]);
    else stepFoods(task);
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
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-bm-done"}, parent);
    el("p", {}, box, text);
    if (n) button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-bm-row"}, box), () => goPart(n));
  }
  // Step badges: Row 1 (the worked example), then rows 2 to 5 (or 2 to 4 for the foods).
  function badges(parent, count, next) {
    const ol = el("ol", {class: "zsa-bm-badges", "aria-label": t("Rows")}, parent);
    for (let i = 0; i < count; i++) {
      const state = i < next ? "done" : i === next ? "now" : "later";
      const li = el("li", {class: "zsa-bm-badge zsa-bm-badge--" + state}, ol);
      el("span", {"aria-hidden": "true"}, li, String(i + 1));
      el("span", {class: "zsa-sr-only"}, li, t("Row {n}", {n: i + 1}) + " " + t(state === "done" ? w("(done)") : state === "now" ? w("(now)") : w("(next)")));
    }
  }
  // The 1-tap prediction: three toggle buttons. Run stays locked until one is chosen.
  function predictRow(parent, o) {
    const g = el("div", {class: "zsa-bm-predict", role: "group", "aria-labelledby": "zsa-bm-predict-label"}, parent);
    el("p", {class: "zsa-bm-legend", id: "zsa-bm-predict-label"}, g, o.legend);
    const row = el("div", {class: "zsa-bm-predictbtns"}, g);
    ["up", "same", "down"].forEach(dir => {
      const b = el("button", {type: "button", class: "zsa-btn zsa-bm-predbtn", "aria-pressed": o.value === dir ? "true" : "false", "data-zsa-key": "predict:" + dir}, row);
      el("span", {class: "zsa-bm-arrow", "aria-hidden": "true"}, b, ARROWS[dir]);
      el("span", {}, b, t(o.words[dir]));
      b.addEventListener("click", () => o.onPick(dir));
    });
    const runRow = el("div", {class: "zsa-bm-row"}, parent);
    button(o.runLabel, "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "run", disabled: !o.value, "aria-describedby": o.value ? null : "zsa-bm-locked"}, runRow, o.onRun);
    if (!o.value) el("p", {class: "zsa-bm-small", id: "zsa-bm-locked"}, parent, t("Tap a prediction first. Then Run unlocks."));
  }
  const HOW = {
    sugar: w("Add 10 drops of Benedict's solution to each tube. Heat the tubes in a hot-water bath for 2 minutes. Blue means no simple sugar. Green, yellow, orange and brick red mean more and more sugar."),
    starch: w("Add 3 drops of iodine solution to each tube. Do not heat. Yellow-brown means no starch. Dark blue or blue-black means starch."),
    protein: w("Add 10 drops of biuret reagent to each tube. Do not heat. Blue means no protein. Light violet or purple means protein."),
    fat: w("Put one drop of each sample on brown paper. Let it dry for 10 minutes, then hold the paper up to the light. A see-through spot means fat. Water dries and leaves no spot.")
  };
  const SAFETY = {
    sugar: w("Safety: wear goggles. Benedict's solution can hurt your eyes, and the hot-water bath can burn. Use a test tube holder."),
    starch: w("Safety: wear goggles. Iodine solution stains skin and clothes."),
    protein: w("Safety: wear goggles. Biuret reagent can burn skin and eyes. Rinse any spill with lots of water."),
    fat: w("Safety: never taste anything in the lab, even food samples.")
  };
  const CHANGE = {up: w("more"), same: w("the same amount of"), down: w("less")};
  function stepTest(task, test) {
    const rows = model.ROWS[test], next = done[test];
    el("p", {class: "zsa-bm-reagent"}, task, t("Reagent: {reagent}", {reagent: t(REAGENTS[test])}));
    badges(task, rows.length, next);
    // The trial comes first, next to the drawing. How the test is done follows it. The safety note stands right above the
    // first trial's button, and after that it stays with the method.
    const safety = () => el("p", {class: "zsa-bm-safety"}, task, t(SAFETY[test]));
    const method = () => {
      if (next > 1) exampleBox(task, exampleText(test));
      el("p", {class: "zsa-bm-how"}, task, t(HOW[test]));
      el("p", {class: "zsa-bm-variable"}, task, t("Only the sample changes. Everything else stays the same."));
      if (next) safety();
    };
    if (next === 0) {
      el("p", {class: "zsa-bm-intro"}, task, t("Start with the worked example. Row 1 is water, the negative control."));
      safety();
      button(t("Run the example trial (Row 1)"), "play", {class: "zsa-btn zsa-btn--primary zsa-bm-example", "data-zsa-key": "example"}, el("div", {class: "zsa-bm-row"}, task), () => {
        done[test] = 1; fresh = 0;
        drawAll("predict:up");
        announce(exampleText(test));
      });
      method();
      return;
    }
    if (next > 1) lastResult(task, test, next - 1);
    else exampleBox(task, exampleText(test));
    if (next < rows.length) {
      const sample = rows[next];
      el("h3", {class: "zsa-bm-rowtitle"}, task, t("Row {n}: {sample}", {n: next + 1, sample: sampleName(sample)}));
      predictRow(task, {
        legend: t("Predict: compared with Row {prev} ({before}), will Row {n} show more {nutrient}, the same, or less?",
          {prev: next, before: sampleName(rows[next - 1]), n: next + 1, nutrient: t(NUTRIENTS[test])}),
        words: PREDICT, value: preds[test][next], runLabel: t("Run the test"),
        onPick: dir => { preds[test][next] = dir; drawAll("run"); announce(t("Prediction: {word}. Run is unlocked.", {word: t(PREDICT[dir])})); },
        onRun: () => { done[test] = next + 1; fresh = next; drawAll(done[test] < rows.length ? "predict:up" : "next"); announce(rowText(test, next)); }
      });
      method();
      return;
    }
    nextPart(task, part < 4 ? part + 1 : 5, t(DONE_TEXT[test]));
    method();
  }
  const DONE_TEXT = {
    sugar: w("All five tubes are tested. Benedict's solution finds simple sugar like glucose. The more glucose, the further the color goes from blue toward brick red. Starch did not change it."),
    starch: w("All five tubes are tested. Iodine turns blue-black only with starch. Glucose and egg white stayed yellow-brown, like water."),
    protein: w("All five tubes are tested. Biuret reagent turns violet with protein, and darker with more protein. Glucose stayed blue, like water."),
    fat: w("All five drops are tested. Oil and butter left see-through spots that stayed after drying. Water, glucose and egg white dried with no spot.")
  };
  function exampleText(test) {
    const r = model.result("water", test);
    return t("Worked example. Row 1 is water, the negative control. Its result is {result}. Compare every other row with this one.", {result: resultText(r)});
  }
  function exampleBox(parent, text) {
    const box = el("div", {class: "zsa-bm-example-box"}, parent);
    el("p", {class: "zsa-bm-example-title"}, box, t("Row 1: worked example"));
    el("p", {}, box, text);
  }
  function rowText(test, i) {
    const rows = model.ROWS[test], r = model.result(rows[i], test), dir = model.rowDirection(test, i);
    const parts = [t("Row {n}, {sample}: {result}.", {n: i + 1, sample: sampleName(rows[i]), result: resultText(r)}),
      t("Compared with Row {prev}, it shows {change} {nutrient}.", {prev: i, change: t(CHANGE[dir]), nutrient: t(NUTRIENTS[test])})];
    parts.push(preds[test][i] === dir ? t("Your prediction matched.") : t("Your prediction did not match. A surprise is a chance to learn: look at what is in the tube."));
    return parts.join(" ");
  }
  function lastResult(parent, test, i) {
    const matched = preds[test][i] === model.rowDirection(test, i);
    const box = el("div", {class: "zsa-bm-observe" + (matched ? "" : " zsa-bm-observe--surprise")}, parent);
    el("p", {class: "zsa-bm-observetitle"}, box, t("Last result"));
    el("p", {}, box, rowText(test, i));
  }

  // ---- Part 5: mystery foods ----
  function foodsExampleText() {
    const parts = [t("Worked example. Row 1 is milk.")];
    model.TESTS.forEach(test => parts.push(t("{test}: {result}.", {test: t(TEST_NAMES[test]), result: resultText(model.result(model.EXAMPLE_FOOD, test))})));
    parts.push(t("Three tests are positive, so milk has simple sugar, protein and fat. It has no starch."));
    return parts.join(" ");
  }
  function foodRowText(i) {
    const food = model.foodRows(run)[i], n = model.positives(food), before = model.positives(model.foodRows(run)[i - 1]);
    const results = model.TESTS.map(test => t("{test}: {result}.", {test: t(TEST_NAMES[test]), result: resultText(model.result(food, test))}));
    const dir = model.foodDirection(run, i);
    return [t("Row {n}, {sample}:", {n: i + 1, sample: foodLabel(i)})].concat(results,
      n === 1 ? t("{n} positive test. Row {prev} had {m}.", {n, prev: i, m: before}) : t("{n} positive tests. Row {prev} had {m}.", {n, prev: i, m: before}),
      preds.food[i] === dir ? t("Your prediction matched.") : t("Your prediction did not match. A surprise is a chance to learn: look at what is in the tube.")).join(" ");
  }
  function stepFoods(task) {
    const next = done.food, rows = model.foodRows(run);
    const about = () => t("Run all four tests on each food. Row 1 is milk, a worked example. Then test three mystery foods and find out which nutrients each one has.");
    const method = () => {
      if (next > 1) exampleBox(task, foodsExampleText());
      if (next) el("p", {}, task, about());
      el("p", {class: "zsa-bm-variable"}, task, t("Every food gets the same four tests, done the same way as in parts 1 to 4."));
    };
    badges(task, rows.length, next);
    if (next === 0) {
      el("p", {class: "zsa-bm-intro"}, task, about());
      button(t("Run the example trial (Row 1)"), "play", {class: "zsa-btn zsa-btn--primary zsa-bm-example", "data-zsa-key": "example"}, el("div", {class: "zsa-bm-row"}, task), () => {
        done.food = 1; fresh = 0;
        drawAll("predict:up");
        announce(foodsExampleText());
      });
      method();
      return;
    }
    if (next === 1) exampleBox(task, foodsExampleText());
    else {
      const matched = preds.food[next - 1] === model.foodDirection(run, next - 1);
      const box = el("div", {class: "zsa-bm-observe" + (matched ? "" : " zsa-bm-observe--surprise")}, task);
      el("p", {class: "zsa-bm-observetitle"}, box, t("Last result"));
      el("p", {}, box, foodRowText(next - 1));
    }
    if (next < rows.length) {
      el("h3", {class: "zsa-bm-rowtitle"}, task, t("Row {n}: {sample}", {n: next + 1, sample: foodLabel(next)}));
      predictRow(task, {
        legend: t("Predict: compared with Row {prev} ({before}), will Row {n} have more positive tests, the same number, or fewer?", {prev: next, before: foodLabel(next - 1), n: next + 1}),
        words: PREDICT_FOOD, value: preds.food[next], runLabel: t("Run all four tests"),
        onPick: dir => { preds.food[next] = dir; drawAll("run"); announce(t("Prediction: {word}. Run is unlocked.", {word: t(PREDICT_FOOD[dir])})); },
        onRun: () => { done.food = next + 1; fresh = next; drawAll(done.food < rows.length ? "predict:up" : "food:a"); announce(foodRowText(next)); }
      });
      method();
      return;
    }
    identify(task);
    method();
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  const testName = test => t(TEST_NAMES[test]);
  function identify(task) {
    el("h3", {class: "zsa-bm-rowtitle"}, task, t("Name the nutrients"));
    el("p", {}, task, t("Pick a mystery food. Tap every nutrient its tests show, then check. Then choose which food it could be."));
    const g = el("div", {class: "zsa-bm-toggle", role: "group", "aria-label": t("Mystery food")}, task);
    model.MYSTERY.forEach(id => {
      const b = button(t(MYSTERY[id]), null, {"aria-pressed": pickFood === id ? "true" : "false", "data-zsa-key": "food:" + id, class: "zsa-btn zsa-bm-togglebtn"}, g, () => {
        pickFood = id; drawTask("food:" + id); announce(t(MYSTERY[id]) + ".");
      });
      if (identified(id)) { const m = el("span", {class: "zsa-bm-tick", "aria-hidden": "true"}, b); icon("check", m); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
    });
    const id = pickFood, ans = ident[id], food = run.foods[id], locked = ok(ans.result);
    const picks = el("div", {class: "zsa-bm-toggle zsa-bm-picks", role: "group", "aria-labelledby": "zsa-bm-nut-label"}, task);
    el("p", {class: "zsa-bm-legend", id: "zsa-bm-nut-label"}, picks, t("Which nutrients does {food} contain? Tap every one.", {food: t(MYSTERY[id])}));
    model.TESTS.forEach(test => {
      const on = ans.picks.indexOf(test) >= 0;
      button(t(NUTRIENT_CAPS[test]), null, {"aria-pressed": on ? "true" : "false", class: "zsa-btn zsa-bm-togglebtn", "data-zsa-key": "nut:" + test, disabled: locked}, picks, () => {
        ans.picks = on ? ans.picks.filter(x => x !== test) : ans.picks.concat(test);
        ans.result = null;
        drawTask("nut:" + test);
      });
    });
    const row = el("div", {class: "zsa-bm-row", hidden: locked}, task);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-nut"}, row, () => {
      const r = model.judgeNutrients(run, id, ans.picks);
      ans.result = r.ok ? {ok: true, text: () => t("Right. {food} contains {list}.", {food: t(MYSTERY[id]), list: setLabel(model.nutrients(food), false)})}
        : {ok: false, text: () => t("Look again at the {test} for {food}: {result}.", {test: testName(r.test).toLowerCase(), food: t(MYSTERY[id]), result: resultText(model.result(food, r.test))})};
      drawTask(); drawTrack(); drawData();
      announce(ans.result.text());
      if (!(ans.result.ok ? focusKey("name:" + choicesFor(id)[0][0]) : focusKey("check-nut"))) $("task-title").focus();
    });
    if (ans.result) feedback(task, ans.result.ok, ans.result.text(), "zsa-bm-fb-nut");
    if (locked) nameFood(task, id);
    if (partDone(5)) {
      nextPart(task, 0, t("All three mystery foods are named. Each test finds one kind of molecule, so the four results together show what a food is made of."));
    }
  }
  // The names offered for a mystery food: the right one and three other foods, in a fixed order for this run.
  function choicesFor(id) {
    const right = run.foods[id], salt = 41 + model.MYSTERY.indexOf(id);
    return order([right].concat(model.otherFoods(run, id, 3, salt)).map(f => [f, sampleName(f)]), salt + 10);
  }
  function nameFood(task, id) {
    const ans = ident[id], locked = ok(ans.foodResult), food = run.foods[id];
    const fs = el("fieldset", {class: "zsa-bm-choices"}, task);
    el("legend", {}, fs, t("Which food could {food} be?", {food: t(MYSTERY[id])}));
    choicesFor(id).forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-bm-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-bm-name-" + id, value, "data-zsa-key": "name:" + value}, lab);
      input.checked = ans.food === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { ans.food = value; });
      el("span", {}, lab, label);
    });
    const row = el("div", {class: "zsa-bm-row", hidden: locked}, task);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-name"}, row, () => {
      if (!ans.food) ans.foodResult = {ok: false, text: () => t("Pick one answer.")};
      else if (ans.food === food) ans.foodResult = {ok: true, text: () => t("Right. {name} gives the same four results as {food}.", {name: sampleName(food), food: t(MYSTERY[id])})};
      else {
        const test = model.differs(ans.food, food);
        const wrong = ans.food;
        ans.foodResult = {ok: false, text: () => t("{name}: {test}, {result}. {food}: {mine}.", {name: sampleName(wrong), test: testName(test).toLowerCase(),
          result: resultText(model.result(wrong, test)), food: t(MYSTERY[id]), mine: resultText(model.result(food, test))})};
      }
      drawTask(); drawTrack(); drawData();
      announce(ans.foodResult.text());
      const nextId = model.MYSTERY.find(x => !identified(x));
      if (!(ans.foodResult.ok ? focusKey(nextId ? "food:" + nextId : "copy") : focusKey("check-name"))) $("task-title").focus();
    });
    if (ans.foodResult) feedback(task, ans.foodResult.ok, ans.foodResult.text(), "zsa-bm-fb-name");
  }
  // A set of nutrients in words: "simple sugar and protein", "fat only", "none of the four nutrients".
  function setLabel(list, capital) {
    const names = list.map(test => t(test === "sugar" ? w("simple sugar") : NUTRIENTS[test]));
    const text = !names.length ? t("none of the four nutrients") : names.length === 1 ? t("{a} only", {a: names[0]})
      : names.length === 2 ? t("{a} and {b}", {a: names[0], b: names[1]}) : t("{a}, {b} and {c}", {a: names[0], b: names[1], c: names[2]});
    return capital ? cap(text) : text;
  }

  // ---- Copy my data: every row of every part, with its prediction ----
  function dataRows() {
    const rows = [[t("Activity"), t("Biomolecules Food Testing Lab")], [t("Run number (seed)"), String(seed)]];
    model.TESTS.forEach(test => model.ROWS[test].forEach((sample, i) => {
      const label = t("{test}, Row {n}: {sample}", {test: testName(test), n: i + 1, sample: sampleName(sample)});
      if (i >= done[test]) { rows.push([label, kit.BLANK]); return; }
      const r = model.result(sample, test);
      rows.push([label, i === 0 ? t("Worked example. Result: {result}", {result: resultText(r)})
        : t("Prediction: {arrow} {word}. Result: {result}", {arrow: ARROWS[preds[test][i]], word: t(PREDICT[preds[test][i]]), result: resultText(r)})]);
    }));
    model.foodRows(run).forEach((food, i) => {
      const label = t("{test}, Row {n}: {sample}", {test: t(PARTS[5]), n: i + 1, sample: foodLabel(i)});
      if (i >= done.food) { rows.push([label, kit.BLANK]); return; }
      const results = model.TESTS.map(test => t(TEST_SHORT[test]) + ": " + colorWord(model.result(food, test))).join("; ");
      rows.push([label, i === 0 ? t("Worked example. Result: {result}", {result: results})
        : t("Prediction: {arrow} {word}. Result: {result}", {arrow: ARROWS[preds.food[i]], word: t(PREDICT_FOOD[preds.food[i]]), result: results})]);
    });
    model.MYSTERY.forEach(id => {
      rows.push([t("{food}: nutrients", {food: t(MYSTERY[id])}), ok(ident[id].result) ? setLabel(model.nutrients(run.foods[id]), true) : kit.BLANK]);
      rows.push([t("{food}: could be", {food: t(MYSTERY[id])}), ok(ident[id].foodResult) ? sampleName(run.foods[id]) : kit.BLANK]);
    });
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + seed)]);
    return rows;
  }
  function drawData() {
    const wrap = $("datawrap");
    const active = document.activeElement;
    const keep = active && wrap.contains(active) ? active.getAttribute("data-zsa-key") : null;
    wrap.replaceChildren();
    kit.dataPanel(wrap, {prefix: "zsa-bm", t, rows: dataRows(), button});
    // Lab check mode keeps the fixed run, so its questions and answers match what the student measures.
    if (!checking) {
      const more = el("div", {class: "zsa-bm-row"}, wrap);
      button(t("Try a new run"), "refresh", {"data-zsa-key": "another"}, more, () => {
        if (!anyWork()) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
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
    kit.relink(root, i18n, ["zsa-bm-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-bm:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's (1234),
  // so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's part (and
  // mystery food). Rows already run and answers already given are kept. Focus stays on the Set up the lab button. No
  // prediction, row or answer is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    if (s.food) pickFood = s.food;
    render();
  }
  root.addEventListener("zsa-bm:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
