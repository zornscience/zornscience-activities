(function () {
  "use strict";
  // Codon Translator and Mutation Lab: the page. Three stations in one flow (transcribe, translate, mutate), then a
  // claim, evidence and reasoning builder and the results. Bases, codons, the polymerase, the ribosome, the beads and
  // the glow critter are inline SVG. All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican
  // Spanish the value). Nothing is stored or sent. The gene lives in the URL (?seed=&level=) so a reload or a language
  // switch keeps it. The word banks, sentence cards, Copy my data panel, back link and language switch come from
  // shared/zsa-labkit.js, as in Pedigree Detective.
  const root = document.querySelector('[data-zsa-activity="codon-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("codon-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("codon-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-cl-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LESSON = "https://zornscience.org/science/biology/unit-9-dna-and-gene-expression/mutations/";
  const restoreStatic = kit.rememberStatic(root, ["zsa-cl-task", "zsa-cl-stage", "zsa-cl-casebar", "zsa-cl-track", "zsa-cl-live", "zsa-cl-chart", "zsa-cl-history", "zsa-cl-side"]);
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
  // Icons drawn with simple paths, always next to a text label and hidden from screen readers.
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    arrow: "M5 12h13M13 6l6 6-6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    copy: "M9 9h10v11H9zM5 15V4h10",
    level: "M4 20h4v-6H4zM10 20h4V10h-4zM16 20h4V4h-4z",
    star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
    swap: "M4 8h13l-3-3M20 16H7l3 3",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    flag: "M5 21V4h11l-2 4 2 4H5",
    bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z",
    skip: "M5 5l8 7-8 7zM15 5v14",
    clear: "M6 6l12 12M18 6L6 18",
    search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20",
    cards: "M4 7h11v13H4zM8 4h12v13"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-cl-icon", "aria-hidden": "true", focusable: "false"}, parent);
    svg("path", {d: ICONS[name], fill: name === "star" ? "currentColor" : "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"}, node);
    return node;
  }
  function button(label, iconName, attrs, parent, onClick) {
    const node = el("button", Object.assign({type: "button", class: "zsa-btn"}, attrs || {}), parent);
    if (iconName) icon(iconName, node);
    el("span", {}, node, label);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  // Feedback keeps how to write its text, not the text, so a language switch rewrites it in the new language.
  function msg(kind, make) { return {kind, get text() { return make(); }}; }
  function note(ok, make) { return make ? {ok, get text() { return make(); }} : {ok}; }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }

  // ---- Bases: a letter inside a shape, so a base never depends on its color (A pentagon, T square, U cup, G hexagon,
  // C circle). ----
  const BASE_WORD = {A: "adenine", T: "thymine", U: "uracil", G: "guanine", C: "cytosine"};
  function baseShape(parent, base, size) {
    const pic = svg("svg", {viewBox: "0 0 48 48", class: "zsa-cl-shape zsa-cl-shape--" + base, width: size || null, height: size || null, "aria-hidden": "true", focusable: "false"}, parent);
    if (base === "A") svg("path", {d: "M24 4L44 18L37 44H11L4 18Z", class: "zsa-cl-fill"}, pic);
    else if (base === "T") svg("rect", {x: 6, y: 6, width: 36, height: 36, rx: 4, class: "zsa-cl-fill"}, pic);
    else if (base === "U") {
      svg("path", {d: "M6 6H42V26A18 18 0 0 1 6 26Z", class: "zsa-cl-fill"}, pic);
      svg("path", {d: "M10 12H38M10 18H38", class: "zsa-cl-stripe"}, pic);
    } else if (base === "G") svg("path", {d: "M14 5H34L45 24L34 43H14L3 24Z", class: "zsa-cl-fill"}, pic);
    else if (base === "C") svg("circle", {cx: 24, cy: 24, r: 20, class: "zsa-cl-fill"}, pic);
    else svg("rect", {x: 6, y: 6, width: 36, height: 36, rx: 8, class: "zsa-cl-empty"}, pic);
    if (base) svg("text", {x: 24, y: base === "U" ? 33 : 31, "text-anchor": "middle", class: "zsa-cl-letter"}, pic, base);
    return pic;
  }
  // Amino acid beads: a colored circle with the three-letter name inside (the name, not the color, tells them apart).
  function bead(parent, aa, extra) {
    const span = el("span", {class: "zsa-cl-bead" + (extra ? " " + extra : ""), "data-aa": aa}, parent);
    const pic = svg("svg", {viewBox: "0 0 56 56", "aria-hidden": "true", focusable: "false"}, span);
    if (aa === model.STOP) svg("path", {d: "M18 4H38L52 18V38L38 52H18L4 38V18Z", class: "zsa-cl-bead-fill zsa-cl-bead-stop"}, pic);
    else svg("circle", {cx: 28, cy: 28, r: 25, class: "zsa-cl-bead-fill", fill: data.colors[aa]}, pic);
    svg("text", {x: 28, y: 34, "text-anchor": "middle", class: "zsa-cl-bead-text" + (aa === model.STOP ? " zsa-cl-bead-text--stop" : "")}, pic, aa === model.STOP ? t("STOP") : aa);
    return span;
  }
  function aaName(aa) { return aa === model.STOP ? t("stop (no amino acid)") : t(data.aminoAcids[aa]); }
  function aaLabel(aa) { return aa === model.STOP ? t("Stop (no amino acid)") : t("{abbr} ({name})", {abbr: aa, name: t(data.aminoAcids[aa])}); }
  function chainText(chain) { return chain.length ? chain.join("-") : t("no chain"); }
  function spaced(seq) { return (seq.match(/.{1,3}/g) || []).join(" "); }

  // ---- State ----
  let state;
  function newGene(seed, level) {
    const g = model.generate(seed, level);
    state = {seed: g.seed, level: g.level, g, step: 1, reached: 1,
      s1: {built: "", misses: {}, firstTry: 0, fb: null},
      s2: {k: 0, misses: {}, firstTry: 0, lookup: [null, null, null], fb: null},
      s3: {draft: {type: "sub", size: 1, at: null, bases: []}, made: null, predict: {}, shown: null, fb: null, history: [], card: 0, cardMisses: 0, cards: [], cardFb: null},
      cer: {}, cerChecked: false, cerResult: null, cerAllRight: false, cerFor: null,
      cursor: {row: 1, col: 0}, polyAt: null, riboAt: null, chartOpen: g.level === 1};
    const url = new URL(location.href);
    url.searchParams.set("seed", String(g.seed));
    url.searchParams.set("level", String(g.level));
    history.replaceState(null, "", url.href);
  }
  const rules = () => model.LEVELS[state.level];

  // ---- Focus is kept across re-renders by a key on each control ----
  function render() {
    const active = document.activeElement, key = active && active.getAttribute && active.getAttribute("data-zsa-key");
    renderCasebar(); renderTrack(); renderStage(); renderTask(); renderSide();
    if (key) {
      const again = root.querySelector('[data-zsa-key="' + key + '"]');
      if (again && again !== active) again.focus({preventScroll: true});
    }
  }
  function go(step) {
    state.step = step; state.reached = Math.max(state.reached, step);
    state.cursor = {row: step === 3 ? 0 : 1, col: 0};
    render();
    const heading = $("task-title");
    if (heading) { heading.focus({preventScroll: true}); heading.scrollIntoView({block: "nearest", behavior: reduced ? "auto" : "smooth"}); }
  }

  // ---- Gene bar: level, new gene, gene number ----
  function renderCasebar() {
    const bar = $("casebar");
    bar.replaceChildren();
    const group = el("fieldset", {class: "zsa-cl-levels"}, bar);
    el("legend", {}, group, t("Level"));
    const labels = {1: "Guided: substitutions", 2: "All mutation types", 3: "Challenge cards"};
    [1, 2, 3].forEach(level => {
      const label = el("label", {class: "zsa-cl-level"}, group);
      const input = el("input", {type: "radio", name: "zsa-cl-level", value: String(level), "data-zsa-key": "level:" + level}, label);
      input.checked = state.level === level;
      const stars = el("span", {class: "zsa-cl-stars", "aria-hidden": "true"}, label);
      for (let i = 0; i < level; i++) icon("star", stars);
      const words = el("span", {class: "zsa-cl-level-words"}, label);
      el("strong", {}, words, t("Level {level}", {level}));
      el("span", {}, words, t(labels[level]));
      input.addEventListener("change", () => {
        if (!input.checked) return;
        newGene(kit.freshSeed(), level);
        render();
        announce(t("New gene at level {level}.", {level}));
      });
    });
    const side = el("div", {class: "zsa-cl-casebar-side"}, bar);
    button(t("New gene"), "refresh", {"data-zsa-key": "newgene", id: "zsa-cl-newgene"}, side, () => {
      newGene(kit.freshSeed(), state.level); render(); announce(t("New gene at level {level}.", {level: state.level}));
    });
    el("p", {class: "zsa-cl-seed"}, side, t("Gene number {seed}", {seed: state.seed}));
  }

  // ---- Progress track ----
  const STEPS = [[1, "Transcribe"], [2, "Translate"], [3, "Mutate"], [4, "Claim and evidence"], [5, "Results"]];
  function done(step) {
    if (step === 1) return state.s1.built.length === state.g.coding.length;
    if (step === 2) return state.s2.k >= model.CODON_COUNT;
    if (step === 3) return mutateDone();
    if (step === 4) return state.cerChecked;
    return state.step === 5;
  }
  function mutateDone() {
    const s3 = state.s3;
    if (rules().cards) return s3.cards.length >= state.g.cards.length;
    return s3.history.length > 0;
  }
  function renderTrack() {
    const list = $("track");
    list.replaceChildren();
    STEPS.forEach(([step, label]) => {
      const li = el("li", {}, list);
      const locked = step > state.reached;
      const b = el("button", {type: "button", class: "zsa-cl-trackstep", "data-zsa-key": "track:" + step,
        "aria-current": state.step === step ? "step" : null, "aria-disabled": locked ? "true" : null}, li);
      el("span", {class: "zsa-cl-tracknum", "aria-hidden": "true"}, b, step === 5 ? "★" : String(step));
      el("span", {class: "zsa-cl-tracklabel"}, b, t(label));
      if (done(step)) { const mark = el("span", {class: "zsa-cl-trackdone"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, mark, t("(done)")); }
      if (locked) el("span", {class: "zsa-sr-only"}, b, t("(locked)"));
      b.addEventListener("click", () => {
        if (locked) { announce(t("Finish the step before it first.")); return; }
        go(step);
      });
    });
  }

  // ---- The stage: strands, codons, the polymerase and the ribosome ----
  const ROW_WORD = {coding: "coding strand", template: "template strand", mrna: "mRNA"};
  function stageRows() {
    const g = state.g, s3 = state.s3;
    if (state.step === 1) return {coding: g.coding, template: g.template, mrna: state.s1.built.padEnd(g.coding.length, " ")};
    if (state.step === 3 && s3.made) return {coding: s3.made.coding, template: s3.made.template, mrna: s3.made.mrna};
    if (state.step >= 4 && s3.shown) return {coding: s3.shown.coding, template: s3.shown.template, mrna: s3.shown.mrna};
    return {coding: g.coding, template: g.template, mrna: g.mrna};
  }
  function renderStage() {
    const host = $("stage");
    host.replaceChildren();
    const head = el("div", {class: "zsa-cl-stagehead"}, host);
    const titles = {1: "Transcription in the nucleus", 2: "Translation at the ribosome", 3: "Change the DNA", 4: "Your mutation", 5: "Your mutation"};
    el("h2", {class: "zsa-cl-stagetitle", id: "zsa-cl-stage-title"}, head, t(titles[state.step]));
    if (state.step === 2) codonView(host); else strandView(host);
  }
  // Which positions were changed by the mutation shown: new bases (substituted or inserted) and where bases were cut.
  function marks() {
    const a = state.step === 3 ? state.s3.made : state.step >= 4 ? state.s3.shown : null;
    if (!a) return {fresh: [], cut: null};
    const m = a.mutation;
    if (m.type === "sub") return {fresh: [m.at], cut: null};
    if (m.type === "ins") return {fresh: m.bases.split("").map((_, i) => m.at + i), cut: null};
    return {fresh: [], cut: m.at};
  }
  function strandView(host) {
    const g = state.g, rows = stageRows(), step = state.step, mk = marks();
    const picking = step === 3 && !state.s3.made;
    const order = ["coding", "template", "mrna"];
    const key = el("ul", {class: "zsa-cl-rowkey"}, host);
    order.forEach(row => {
      const li = el("li", {class: "zsa-cl-rowkey-" + row}, key);
      el("span", {class: "zsa-cl-rowkey-swatch", "aria-hidden": "true"}, li);
      el("span", {}, li, t({coding: "Top: DNA coding strand (5′ to 3′)", template: "Middle: DNA template strand (3′ to 5′), the one RNA polymerase reads", mrna: "Bottom: mRNA (5′ to 3′)"}[row]));
    });
    const wrap = el("div", {class: "zsa-cl-strandwrap"}, host);
    const grid = el("div", {class: "zsa-cl-strands", role: "group", "aria-labelledby": "zsa-cl-stage-title", id: "zsa-cl-strands"}, wrap);
    const length = rows.coding.length;
    const shift = step >= 3 && (state.step === 3 ? state.s3.made : state.s3.shown);
    const changed = shift && (state.step >= 4 || state.s3.shownFor === state.s3.made) ? shift.changedCodons : [];
    for (let k = 0; k * 3 < length; k++) {
      const group = el("div", {class: "zsa-cl-codon" + (changed.indexOf(k) >= 0 ? " zsa-cl-codon--changed" : "") + (k === 0 && rows.mrna.slice(0, 3) === "AUG" && step > 1 ? " zsa-cl-codon--start" : "")}, grid);
      for (let col = k * 3; col < Math.min(length, k * 3 + 3); col++) {
        const column = el("div", {class: "zsa-cl-col" + (mk.cut === col ? " zsa-cl-col--cut" : "") + (mk.cut === length && col === length - 1 ? " zsa-cl-col--cutafter" : ""), "data-col": col}, group);
        order.forEach((row, r) => {
          const base = rows[row][col] === " " ? "" : rows[row][col];
          tile(column, row, r, col, base, {picking, fresh: mk.fresh.indexOf(col) >= 0 && row !== "mrna", current: step === 1 && col === state.s1.built.length && row !== "coding"});
        });
      }
    }
    if (step === 1 && state.s1.built.length < length) mover(wrap, "polymerase");
    if (step === 1) el("p", {class: "zsa-cl-stagenote"}, host, t("RNA polymerase reads the template strand and builds mRNA. In RNA, U takes the place of T."));
    if (step === 3 && state.s3.made && state.s3.shownFor === state.s3.made && shift.type === "frameshift") {
      el("p", {class: "zsa-cl-stagenote zsa-cl-stagenote--shift"}, host, t("Dashed codons changed. The reading frame shifted, so every codon after the change is read in new groups of three."));
    }
  }
  function tileName(row, col, base) {
    const where = t(ROW_WORD[row]);
    if (!base) return t("Position {n}, {strand}, empty", {n: col + 1, strand: where});
    return t("Position {n}, base {base}, {strand}", {n: col + 1, base, strand: where});
  }
  function tile(column, row, r, col, base, o) {
    const g = state.g, s3 = state.s3, d = s3.draft;
    const interactive = o.picking && row !== "mrna";
    let disabled = false, pressed = null;
    if (interactive) {
      if (d.type === "ins") disabled = col + 1 > g.coding.length - 3;
      if (d.type === "del") disabled = col + d.size > g.coding.length;
      pressed = d.at !== null && (d.type === "ins" ? d.at === col + 1 : d.type === "del" ? col >= d.at && col < d.at + d.size : d.at === col) ? "true" : "false";
    }
    const isCursor = state.cursor.row === r && state.cursor.col === col;
    let name = tileName(row, col, base);
    if (o.current) name += " " + t("(RNA polymerase is here)");
    if (o.fresh) name += " " + t("(new base)");
    if (state.step >= 3 && column.classList.contains("zsa-cl-col--cut") && row !== "mrna") name += " " + t("(bases were deleted just before this one)");
    if (interactive && disabled) name += " " + t("(not available for this change)");
    const node = el("span", {class: "zsa-cl-base zsa-cl-base--" + row + (o.current ? " zsa-cl-base--current" : "") + (o.fresh ? " zsa-cl-base--fresh" : "") + (interactive ? " zsa-cl-base--live" : ""),
      role: interactive ? "button" : "img", "aria-label": name, tabindex: isCursor ? "0" : "-1", "data-row": r, "data-col": col, "data-base": base || null,
      "aria-pressed": pressed, "aria-disabled": interactive && disabled ? "true" : null, "data-zsa-key": "tile:" + r + ":" + col}, column);
    baseShape(node, base || null);
    if (interactive) node.addEventListener("click", () => pickPosition(col, disabled));
    return node;
  }
  // The polymerase (step 1) and the ribosome (step 2) slide from where they were to where they are now.
  function mover(wrap, kind) {
    const pic = svg("svg", {viewBox: kind === "polymerase" ? "0 0 60 120" : "0 0 180 150", class: "zsa-cl-mover zsa-cl-" + kind, "aria-hidden": "true", focusable: "false"}, wrap);
    if (kind === "polymerase") {
      svg("rect", {x: 3, y: 3, width: 54, height: 114, rx: 26, class: "zsa-cl-poly-body"}, pic);
      svg("path", {d: "M14 60h32", class: "zsa-cl-poly-mark"}, pic);
    } else {
      svg("path", {d: "M8 66C8 24 44 5 90 5s82 19 82 61z", class: "zsa-cl-ribo-large"}, pic);
      svg("path", {d: "M14 74h152c0 40-34 70-76 70S14 114 14 74z", class: "zsa-cl-ribo-small"}, pic);
    }
    // Where it goes: [left, top, width, height] in the wrap, or null when its column or codon is gone. Reading this
    // is kept apart from moving it, so a resize can measure every mover before it moves any.
    pic.__measure = () => {
      const target = kind === "polymerase" ? wrap.querySelector('.zsa-cl-col[data-col="' + state.s1.built.length + '"]') : wrap.querySelector('.zsa-cl-mcodon[data-k="' + state.s2.k + '"]');
      if (!target) return null;
      const box = wrap.getBoundingClientRect(), r = target.getBoundingClientRect();
      return kind === "polymerase" ? [r.left - box.left - 6, r.top - box.top + r.height / 3 - 4, r.width + 12, r.height * 2 / 3 + 8] : [r.left - box.left - 12, r.top - box.top - 10, r.width + 24, r.height + 20];
    };
    // Slide (animate) from the last place, or jump there when the window size changed.
    pic.__move = (place, animate) => {
      if (!place) { pic.remove(); return; }
      const key = kind === "polymerase" ? "polyAt" : "riboAt", from = animate ? state[key] : null;
      pic.style.setProperty("width", place[2] + "px"); pic.style.setProperty("height", place[3] + "px");
      pic.style.setProperty("transform", "translate(" + (from ? from[0] : place[0]) + "px," + (from ? from[1] : place[1]) + "px)");
      state[key] = place;
      if (from && !reduced) requestAnimationFrame(() => requestAnimationFrame(() => { pic.style.setProperty("transform", "translate(" + place[0] + "px," + place[1] + "px)"); }));
    };
    requestAnimationFrame(() => pic.__move(pic.__measure(), true));
  }
  // At most once a frame: measure every mover first, then move them, so the page is laid out once.
  let resizing = 0;
  addEventListener("resize", () => {
    if (resizing) return;
    resizing = requestAnimationFrame(() => {
      resizing = 0;
      const pics = Array.from(root.querySelectorAll(".zsa-cl-mover")).filter(pic => pic.__measure);
      const places = pics.map(pic => pic.__measure());
      pics.forEach((pic, i) => pic.__move(places[i], false));
    });
  });
  // Step 2: the mRNA in codons, the tRNA for the codon being read, and the growing chain.
  function codonView(host) {
    const g = state.g, k = state.s2.k;
    const wrap = el("div", {class: "zsa-cl-strandwrap zsa-cl-codonwrap"}, host);
    const list = el("div", {class: "zsa-cl-mrna", role: "group", "aria-labelledby": "zsa-cl-stage-title", id: "zsa-cl-strands"}, wrap);
    g.result.codons.forEach((x, i) => {
      const isStart = i === 0, isStop = x.aa === model.STOP;
      const read = i < k;
      let name = t("Codon {n}, {codon}", {n: i + 1, codon: x.codon.split("").join(" ")});
      if (isStart) name += ", " + t("start codon");
      if (isStop) name += ", " + t("stop codon");
      name += ". " + (read ? t("Anticodon {anti}. {aa}.", {anti: x.codon.split("").map(b => model.anticodon(b)).join(" "), aa: aaLabel(x.aa)}) : i === k ? t("The ribosome is reading it.") : t("Not read yet."));
      const node = el("span", {class: "zsa-cl-mcodon" + (isStart ? " zsa-cl-mcodon--start" : "") + (isStop ? " zsa-cl-mcodon--stop" : "") + (i === k ? " zsa-cl-mcodon--current" : ""),
        role: "img", "aria-label": name, tabindex: state.cursor.col === i ? "0" : "-1", "data-row": 0, "data-col": i, "data-k": i, "data-zsa-key": "codon:" + i}, list);
      if (isStart || isStop) el("span", {class: "zsa-cl-tag", "aria-hidden": "true"}, node, t(isStart ? "Start" : "Stop"));
      const bases = el("span", {class: "zsa-cl-mbases", "aria-hidden": "true"}, node);
      x.codon.split("").forEach(b => baseShape(bases, b));
      const trna = el("span", {class: "zsa-cl-trna" + (read || i === k ? "" : " zsa-cl-trna--waiting"), "aria-hidden": "true"}, node);
      if (read && !isStop) {
        el("span", {class: "zsa-cl-trna-label"}, trna, t("tRNA"));
        el("span", {class: "zsa-cl-anti"}, trna, model.anticodon(x.codon));
      } else if (read && isStop) el("span", {class: "zsa-cl-trna-label"}, trna, t("no tRNA"));
      else if (i === k && !isStop) { el("span", {class: "zsa-cl-trna-label"}, trna, t("tRNA")); el("span", {class: "zsa-cl-anti"}, trna, model.anticodon(x.codon)); }
    });
    if (k < model.CODON_COUNT) mover(wrap, "ribosome");
    chainRow(host, t("Polypeptide (amino acid chain)"), g.result.chain.slice(0, Math.min(k, g.result.chain.length)), true);
    el("p", {class: "zsa-cl-stagenote"}, host, t("The ribosome reads three bases at a time. A tRNA with the matching anticodon brings each amino acid."));
  }
  function chainRow(host, label, chain, growing) {
    const box = el("div", {class: "zsa-cl-chainrow"}, host);
    el("p", {class: "zsa-cl-chainlabel"}, box, label);
    const beads = el("p", {class: "zsa-cl-chain", role: "img", "aria-label": label + ": " + (chain.length ? chain.map(aaName).join(", ") : t("no amino acids yet"))}, box);
    if (!chain.length) el("span", {class: "zsa-cl-chain-empty", "aria-hidden": "true"}, beads, t("no amino acids yet"));
    chain.forEach((aa, i) => bead(beads, aa, growing && i === chain.length - 1 && !reduced ? "zsa-cl-bead--new" : ""));
  }
  // Arrow keys move between the bases (or codons) of the stage; Tab enters and leaves it as one stop.
  root.addEventListener("keydown", event => {
    const node = event.target.closest && event.target.closest("#zsa-cl-strands [data-col]");
    if (!node || node.tagName === "DIV") {
      // Letters type a base in step 1 when focus is on the stage or the keypad.
      if (state.step === 1 && event.target.closest && event.target.closest("#zsa-cl-strands, .zsa-cl-keypad") && /^[augct]$/i.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault(); typeBase(event.key.toUpperCase());
      }
      return;
    }
    const items = Array.from(root.querySelectorAll("#zsa-cl-strands [data-col][tabindex]"));
    let r = Number(node.getAttribute("data-row")), c = Number(node.getAttribute("data-col"));
    const rowsUsed = Array.from(new Set(items.map(x => Number(x.getAttribute("data-row"))))).sort();
    const maxCol = Math.max.apply(null, items.map(x => Number(x.getAttribute("data-col"))));
    const moves = {ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0]};
    if (moves[event.key]) {
      const i = rowsUsed.indexOf(r) + moves[event.key][0];
      r = rowsUsed[Math.max(0, Math.min(rowsUsed.length - 1, i))];
      c = Math.max(0, Math.min(maxCol, c + moves[event.key][1]));
    } else if (event.key === "Home") c = 0;
    else if (event.key === "End") c = maxCol;
    else if (state.step === 1 && /^[augct]$/i.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); typeBase(event.key.toUpperCase()); return; }
    else return;
    event.preventDefault();
    const next = items.find(x => Number(x.getAttribute("data-row")) === r && Number(x.getAttribute("data-col")) === c);
    if (!next) return;
    items.forEach(x => x.setAttribute("tabindex", "-1"));
    next.setAttribute("tabindex", "0");
    next.focus();
    state.cursor = {row: r, col: c};
  });
  root.addEventListener("keydown", event => {
    const node = event.target.closest && event.target.closest('#zsa-cl-strands [role="button"]');
    if (node && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); node.click(); }
  });

  // ---- The task panel ----
  function renderTask() {
    const host = $("task");
    host.replaceChildren();
    const head = el("div", {class: "zsa-cl-taskhead"}, host);
    const titles = {1: "Station 1. Transcribe the gene", 2: "Station 2. Translate the mRNA", 3: "Station 3. Make a mutation", 4: "Claim, evidence and reasoning", 5: "Lab results"};
    el("p", {class: "zsa-eyebrow"}, head, state.step <= 3 ? t("Station {step} of 3", {step: state.step}) : state.step === 4 ? t("Explain") : t("Results"));
    el("h2", {id: "zsa-cl-task-title", tabindex: "-1"}, head, t(titles[state.step]));
    ({1: stepTranscribe, 2: stepTranslate, 3: stepMutate, 4: stepCer, 5: stepResults})[state.step](host);
  }
  function feedback(parent, fb) {
    if (!fb) return null;
    const box = el("div", {class: "zsa-cl-feedback zsa-cl-feedback--" + fb.kind + (reduced ? "" : " zsa-cl-pop")}, parent);
    el("span", {class: "zsa-cl-feedback-mark", "aria-hidden": "true"}, box, fb.kind === "good" ? "✓" : fb.kind === "retry" ? "↻" : "i");
    const text = el("div", {}, box);
    (Array.isArray(fb.text) ? fb.text : [fb.text]).forEach(line => el("p", {}, text, line));
    return box;
  }
  function choiceCard(parent, name, value, checked, key, onChange, attrs) {
    const label = el("label", Object.assign({class: "zsa-cl-choice"}, attrs || {}), parent);
    const input = el("input", {type: "radio", name, value, "data-zsa-key": key}, label);
    input.checked = !!checked;
    input.addEventListener("change", () => { if (input.checked) onChange(value); });
    return label;
  }
  function keypad(parent, letters, legend, onPick, disabledBase, keyPrefix) {
    const set = el("fieldset", {class: "zsa-cl-keypad"}, parent);
    el("legend", {}, set, legend);
    const row = el("div", {class: "zsa-cl-keys"}, set);
    letters.forEach(b => {
      const off = b === disabledBase;
      // The name is the content: the letter (for screen readers; it is drawn in the shape) and the base's name.
      const k = el("button", {type: "button", class: "zsa-btn zsa-cl-key zsa-cl-key--" + b, "data-zsa-key": keyPrefix + b, "aria-disabled": off ? "true" : null}, row);
      baseShape(k, b, 36);
      el("span", {class: "zsa-sr-only"}, k, b + ", ");
      el("span", {class: "zsa-cl-key-word"}, k, t(BASE_WORD[b]));
      if (off) el("span", {class: "zsa-sr-only"}, k, " " + t("(the base already there)"));
      k.addEventListener("click", () => { if (!off) onPick(b); });
    });
    return set;
  }

  // Station 1
  const PAIR_HINT = {A: "Template A pairs with U. RNA has U instead of T.", T: "Template T pairs with A.", G: "Template G pairs with C.", C: "Template C pairs with G."};
  function stepTranscribe(host) {
    const g = state.g, s1 = state.s1, i = s1.built.length;
    if (i >= g.coding.length) {
      feedback(host, msg("good", () => t("The mRNA is done: {mrna}. It matches the coding strand, with U in place of T.", {mrna: spaced(g.mrna)})));
      const row = el("div", {class: "zsa-cl-row"}, host);
      button(t("Next: translate"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next1"}, row, () => go(2));
      return;
    }
    el("p", {class: "zsa-cl-lead"}, host, t("RNA polymerase is at position {n}. The template base is {base}. Tap the RNA base that pairs with it.", {n: i + 1, base: g.template[i]}));
    const progress = el("p", {class: "zsa-cl-progress"}, host);
    const bar = el("progress", {max: g.coding.length, value: i, "aria-hidden": "true"}, progress);
    bar.value = i;
    el("span", {}, progress, t("{n} of {total} bases", {n: i, total: g.coding.length}));
    keypad(host, model.RNA, t("RNA bases"), typeBase, null, "rna:");
    el("p", {class: "zsa-cl-small"}, host, t("Pairing rules: A with U, T with A, G with C, C with G. You can also type A, U, G or C."));
    feedback(host, s1.fb);
  }
  function typeBase(b) {
    const g = state.g, s1 = state.s1, i = s1.built.length;
    if (state.step !== 1 || i >= g.coding.length) return;
    const template = g.template[i], right = model.rnaPartner(template);
    if (b === right) {
      if (!s1.misses[i]) s1.firstTry++;
      s1.built += b;
      s1.fb = s1.built.length === g.coding.length ? null : msg("good", () => t("Yes. Template {t} pairs with {r}.", {t: template, r: right}));
      render();
      announce(s1.built.length === g.coding.length ? t("The mRNA is done.") + " " + spaced(g.mrna) : t("Yes. Template {t} pairs with {r}. Position {n} is next.", {t: template, r: right, n: s1.built.length + 1}));
      if (s1.built.length === g.coding.length) { const next = root.querySelector('[data-zsa-key="next1"]'); if (next) next.focus({preventScroll: true}); }
      return;
    }
    s1.misses[i] = (s1.misses[i] || 0) + 1;
    const second = s1.misses[i] > 1;
    s1.fb = msg("retry", () => b === "T" ? t("RNA does not use T. It uses U instead.") + " " + t(PAIR_HINT[template])
      : second ? t("Not yet. {base} does not pair with template {t}.", {base: b, t: template}) + " " + t(PAIR_HINT[template])
      : t("Not yet. {base} does not pair with template {t}. Check the pairing rules: A with U, T with A, G with C, C with G.", {base: b, t: template}));
    render();
    announce(s1.fb.text);
  }

  // Station 2
  function stepTranslate(host) {
    const g = state.g, s2 = state.s2, k = s2.k;
    if (k >= model.CODON_COUNT) {
      feedback(host, msg("good", () => t("The ribosome reached the stop codon {codon}. No tRNA matches it, so the chain is released.", {codon: g.result.codons[5].codon})));
      const done = el("div", {class: "zsa-cl-finished"}, host);
      el("p", {}, done, t("Your polypeptide has {n} amino acids:", {n: g.chain.length}));
      chainRow(done, t("Finished polypeptide"), g.chain, false);
      el("p", {class: "zsa-cl-mono"}, done, chainText(g.chain));
      const row = el("div", {class: "zsa-cl-row"}, host);
      button(t("Next: make a mutation"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next2"}, row, () => go(3));
      return;
    }
    const x = g.result.codons[k];
    el("p", {class: "zsa-cl-lead"}, host, k === 0 ? t("The ribosome starts at the start codon. Find the codon on the codon chart and choose what it codes for.")
      : t("Codon {n} of {total}. Find it on the codon chart and choose what it codes for.", {n: k + 1, total: model.CODON_COUNT}));
    const big = el("p", {class: "zsa-cl-bigcodon"}, host);
    el("span", {class: "zsa-sr-only"}, big, t("Codon {n}: {codon}", {n: k + 1, codon: x.codon.split("").join(" ")}));
    const pics = el("span", {class: "zsa-cl-bigcodon-bases", "aria-hidden": "true"}, big);
    x.codon.split("").forEach(b => baseShape(pics, b, 48));
    el("span", {class: "zsa-cl-bigcodon-anti"}, big, t("tRNA anticodon: {anti}", {anti: model.anticodon(x.codon)}));
    const set = el("fieldset", {class: "zsa-cl-choices zsa-cl-aas"}, host);
    el("legend", {}, set, t("What does {codon} code for?", {codon: x.codon}));
    g.options[k].forEach(aa => {
      const tried = (s2.misses[k] || []).indexOf(aa) >= 0;
      const b = el("button", {type: "button", class: "zsa-btn zsa-cl-aa" + (tried ? " zsa-cl-aa--tried" : ""), "data-zsa-key": "aa:" + aa, "aria-disabled": tried ? "true" : null}, set);
      bead(b, aa);
      el("span", {}, b, aaLabel(aa));
      if (tried) el("span", {class: "zsa-sr-only"}, b, " " + t("(tried, not correct)"));
      b.addEventListener("click", () => { if (!tried) pickAmino(aa); });
    });
    finder(host);
    feedback(host, s2.fb);
  }
  function pickAmino(aa) {
    const g = state.g, s2 = state.s2, k = s2.k, x = g.result.codons[k];
    if (aa === x.aa) {
      if (!(s2.misses[k] || []).length) s2.firstTry++;
      s2.k++; s2.lookup = [null, null, null];
      s2.fb = x.aa === model.STOP ? null : msg("good", () => k === 0 ? t("Yes. AUG is the start codon. It codes for Met, so every chain starts with Met.")
        : t("Yes. {codon} codes for {aa}. The tRNA with anticodon {anti} brought it.", {codon: x.codon, aa: aaLabel(x.aa), anti: model.anticodon(x.codon)}));
      state.cursor = {row: 0, col: Math.min(s2.k, model.CODON_COUNT - 1)};
      render();
      announce(x.aa === model.STOP ? t("Stop codon. The chain is released.") + " " + chainText(g.chain) : s2.fb.text);
      const next = root.querySelector(s2.k >= model.CODON_COUNT ? '[data-zsa-key="next2"]' : '.zsa-cl-aa');
      if (next) next.focus({preventScroll: true});
      return;
    }
    s2.misses[k] = (s2.misses[k] || []).concat([aa]);
    const second = s2.misses[k].length > 1;
    if (second) { s2.lookup = x.codon.split(""); state.chartOpen = true; }
    s2.fb = msg("retry", () => (aa === model.STOP ? t("Not yet. {codon} is not a stop codon.", {codon: x.codon}) : t("Not yet. {codon} does not code for {aa}.", {codon: x.codon, aa}))
      + " " + (second ? t("The codon finder and the chart now show {codon}.", {codon: x.codon}) : t("Find the first base, {a}, on the left of the chart. Then the second base, {b}, at the top. Then the third base, {c}, in the box.", {a: x.codon[0], b: x.codon[1], c: x.codon[2]})));
    render();
    announce(s2.fb.text);
  }
  // Codon finder: tap the three bases to look a codon up.
  function finder(host) {
    const s2 = state.s2;
    const box = el("section", {class: "zsa-cl-finder", "aria-labelledby": "zsa-cl-finder-title"}, host);
    const h = el("h3", {id: "zsa-cl-finder-title"}, box);
    icon("search", h);
    el("span", {}, h, t("Codon finder"));
    el("p", {class: "zsa-cl-small"}, box, t("Tap the first, second and third base to look up a codon."));
    const cols = el("div", {class: "zsa-cl-finder-cols"}, box);
    ["First base", "Second base", "Third base"].forEach((legend, i) => {
      const set = el("fieldset", {class: "zsa-cl-finder-set"}, cols);
      el("legend", {}, set, t(legend));
      const row = el("div", {class: "zsa-cl-finder-row"}, set);
      model.ORDER.split("").forEach(b => {
        const label = el("label", {class: "zsa-cl-finder-chip"}, row);
        const input = el("input", {type: "radio", name: "zsa-cl-find" + i, value: b, "data-zsa-key": "find" + i + ":" + b, "aria-label": t("{base}, {word}", {base: b, word: t(BASE_WORD[b])})}, label);
        input.checked = s2.lookup[i] === b;
        input.addEventListener("change", () => { if (input.checked) { s2.lookup[i] = b; render(); const r = lookupResult(); if (r) announce(r); } });
        baseShape(label, b, 32);
      });
    });
    el("p", {class: "zsa-cl-finder-result", id: "zsa-cl-finder-result"}, box, lookupResult() || t("Choose all three bases."));
  }
  function lookupResult() {
    const l = state.s2.lookup;
    if (l.some(b => !b)) return "";
    const codon = l.join(""), aa = model.aminoAcid(codon);
    return aa === model.STOP ? t("{codon} is a stop codon.", {codon}) : t("{codon} codes for {aa}.", {codon, aa: aaLabel(aa)});
  }

  // Station 3
  const TYPE_WORD = {silent: "Silent", missense: "Missense", nonsense: "Nonsense", frameshift: "Frameshift", inFrame: "In-frame insertion or deletion"};
  const TYPE_HELP = {silent: "same amino acid", missense: "a different amino acid", nonsense: "a new stop codon", frameshift: "shifts the reading frame", inFrame: "adds or removes whole codons"};
  const TRAIT_WORD = {bright: "glows brightly", dim: "glows dimly", none: "does not glow"};
  const CARD_TEXT = {silent: "Make a silent mutation.", missense: "Make a missense mutation.", nonsense: "Cause a nonsense mutation.", longer: "Make the chain longer.",
    noProtein: "Stop the protein from being made at all.", addOne: "Add one amino acid without shifting the reading frame.", dim: "Make the critter glow dimly.",
    shiftKeep3: "Shift the reading frame but keep the first three amino acids.", shiftEarlyStop: "Shift the reading frame so the chain ends early."};
  const CARD_HINT = {silent: "Change the third base of a codon. Many codons for the same amino acid differ only in the third base.",
    missense: "Change the first or second base of a codon in the middle of the gene.",
    nonsense: "Look for a codon that is one base away from UAA, UAG or UGA, and change that base.",
    longer: "Change a base in the stop codon so it codes for an amino acid, or insert three bases.",
    noProtein: "The ribosome needs the start codon. Change one of its bases.",
    addOne: "Insert three bases between two codons.",
    dim: "Change one amino acid, or break the stop codon.",
    shiftKeep3: "Insert or delete one base after the third codon.",
    shiftEarlyStop: "Insert or delete one base near the start. Then look for a stop codon in the new groups of three."};
  function describe(m, coding) {
    if (m.type === "sub") return t("Substitution at base {n}: {old} to {new}", {n: m.at + 1, old: coding[m.at], new: m.base});
    if (m.type === "ins") return t(m.bases.length === 1 ? "Insertion after base {n}: {bases}" : "Insertion of 3 bases after base {n}: {bases}", {n: m.at, bases: m.bases});
    return m.size === 1 ? t("Deletion of base {n}: {old}", {n: m.at + 1, old: coding[m.at]}) : t("Deletion of bases {n} to {m}: {old}", {n: m.at + 1, m: m.at + m.size, old: coding.slice(m.at, m.at + m.size)});
  }
  function currentCard() { return rules().cards && state.s3.cards.length < state.g.cards.length ? state.g.cards[state.s3.cards.length] : null; }
  function draftMutation() {
    const d = state.s3.draft;
    if (d.at === null) return null;
    if (d.type === "sub") return d.bases.length === 1 ? {type: "sub", at: d.at, base: d.bases[0]} : null;
    if (d.type === "ins") return d.bases.length === d.size ? {type: "ins", at: d.at, bases: d.bases.join("")} : null;
    return {type: "del", at: d.at, size: d.size};
  }
  function setDraft(change) { Object.assign(state.s3.draft, change); state.s3.fb = null; render(); }
  function pickPosition(col, disabled) {
    const d = state.s3.draft, g = state.g;
    if (disabled) { announce(t("That base cannot be used for this change.")); return; }
    if (d.type === "ins") d.at = col + 1;
    else d.at = col;
    if (d.type === "sub" && d.bases[0] === g.coding[col]) d.bases = [];
    state.s3.fb = null;
    state.cursor = {row: state.cursor.row, col};
    render();
    announce(d.type === "ins" ? t("New bases will go after base {n}.", {n: col + 1}) : d.type === "del" && d.size === 3 ? t("Bases {n} to {m} chosen.", {n: col + 1, m: col + 3}) : t("Base {n} chosen: {base}.", {n: col + 1, base: g.coding[col]}));
  }
  function stepMutate(host) {
    const s3 = state.s3, g = state.g, card = currentCard();
    // During a reveal the box shows the card that change was for, so "Challenge met!" sits under its own card.
    if (rules().cards) cardBox(host, s3.made && s3.shownFor === s3.made && s3.last.card ? s3.last.card : card);
    if (s3.made && s3.shownFor === s3.made) { reveal(host); return; }
    if (s3.made) { predictPart(host); return; }
    if (!card && rules().cards) {
      feedback(host, msg("good", () => t("You finished all three challenge cards.")));
      const row = el("div", {class: "zsa-cl-row"}, host);
      button(t("Next: claim and evidence"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next3"}, row, () => go(4));
      return;
    }
    const d = s3.draft;
    el("p", {class: "zsa-cl-lead"}, host, t("Change the DNA. Then predict what happens to the protein."));
    // 1. The kind of change
    const set = el("fieldset", {class: "zsa-cl-choices zsa-cl-types"}, host);
    el("legend", {}, set, t("1. Choose a change"));
    const kinds = [["sub", "Substitution", "swap", "Swap one base for another."], ["ins", "Insertion", "plus", "Add bases."], ["del", "Deletion", "minus", "Remove bases."]];
    kinds.filter(([type]) => rules().types.indexOf(type) >= 0).forEach(([type, word, iconName, help]) => {
      const label = choiceCard(set, "zsa-cl-type", type, d.type === type, "type:" + type, v => setDraft({type: v, at: null, bases: [], size: v === "sub" ? 1 : d.size}));
      icon(iconName, label);
      const words = el("span", {class: "zsa-cl-choice-words"}, label);
      el("strong", {}, words, t(word));
      el("span", {class: "zsa-cl-small"}, words, t(help));
    });
    if (state.level === 1) el("p", {class: "zsa-cl-small"}, host, t("Level 1 uses substitutions. Levels 2 and 3 add insertions and deletions."));
    if (d.type !== "sub") {
      const sizes = el("fieldset", {class: "zsa-cl-choices zsa-cl-sizes"}, host);
      el("legend", {}, sizes, t("How many bases?"));
      [1, 3].forEach(n => {
        const label = choiceCard(sizes, "zsa-cl-size", String(n), d.size === n, "size:" + n, () => setDraft({size: n, at: null, bases: []}));
        el("span", {}, label, t(n === 1 ? "1 base" : "3 bases"));
      });
    }
    // 2. The position
    const where = el("p", {class: "zsa-cl-step"}, host);
    el("strong", {}, where, t("2. Tap a base in the DNA above."));
    el("span", {}, where, " " + (d.at === null ? t(d.type === "ins" ? "The new bases go after the base you tap (base 1 to base 15)." : d.type === "del" ? (d.size === 3 ? "You remove the base you tap and the next two." : "You remove the base you tap.") : "You replace the base you tap.")
      : d.type === "ins" ? t("New bases go after base {n}.", {n: d.at}) : d.type === "del" && d.size === 3 ? t("Bases {n} to {m}: {old}.", {n: d.at + 1, m: d.at + 3, old: g.coding.slice(d.at, d.at + 3)}) : t("Base {n}: {base}.", {n: d.at + 1, base: g.coding[d.at]})));
    // 3. The new base or bases
    if (d.type !== "del" && d.at !== null) {
      const legend = d.type === "sub" ? t("3. Choose the new base for the coding strand") : d.size === 3 ? t("3. Choose 3 new bases, in order") : t("3. Choose the new base");
      keypad(host, model.DNA, legend, b => {
        if (d.type === "sub") d.bases = [b];
        else if (d.bases.length < d.size) d.bases.push(b);
        state.s3.fb = null; render();
        announce(t("New bases: {bases}", {bases: d.bases.join(" ")}));
      }, d.type === "sub" ? g.coding[d.at] : null, "dna:");
      if (d.type === "ins") {
        const chosen = el("p", {class: "zsa-cl-chosen"}, host);
        el("span", {}, chosen, t("New bases: {bases}", {bases: d.bases.concat(Array(d.size - d.bases.length).fill("_")).join(" ")}));
        if (d.bases.length) button(t("Clear"), "clear", {"data-zsa-key": "clear"}, chosen, () => setDraft({bases: []}));
      } else if (d.bases.length) el("p", {class: "zsa-cl-chosen"}, host, t("New base: {base}", {base: d.bases[0]}));
    }
    feedback(host, s3.fb);
    const row = el("div", {class: "zsa-cl-row"}, host);
    button(t("Make the change"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "make"}, row, makeChange);
    if (s3.history.length && !rules().cards) button(t("Next: claim and evidence"), "arrow", {"data-zsa-key": "next3"}, row, () => go(4));
  }
  function makeChange() {
    const s3 = state.s3, d = s3.draft, m = draftMutation();
    if (!m) {
      s3.fb = msg("info", () => d.at === null ? t("First tap a base in the DNA.") : d.type === "ins" ? t("Choose {n} new bases.", {n: d.size}) : t("Choose the new base."));
      render(); announce(s3.fb.text); return;
    }
    s3.made = model.analyze(state.g, m);
    s3.predict = {}; s3.fb = null; state.cursor = {row: 0, col: 0};
    render();
    announce(t("Changed: {what}. The cell copied the new DNA into mRNA. Now predict.", {what: describe(m, state.g.coding)}));
    const heading = root.querySelector("#zsa-cl-predict-title");
    if (heading) heading.focus({preventScroll: true});
  }
  function predictPart(host) {
    const s3 = state.s3, a = s3.made;
    const sum = el("div", {class: "zsa-cl-made"}, host);
    el("p", {}, sum, t("Your change: {what}", {what: describe(a.mutation, state.g.coding)}));
    el("p", {class: "zsa-cl-mono"}, sum, t("New mRNA: {mrna}", {mrna: spaced(a.mrna)}));
    el("h3", {id: "zsa-cl-predict-title", tabindex: "-1"}, host, t("4. Predict before you see the protein"));
    const set = el("fieldset", {class: "zsa-cl-choices zsa-cl-classes"}, host);
    el("legend", {}, set, t("What kind of mutation is this?"));
    const classes = state.level === 1 ? ["silent", "missense", "nonsense"] : model.CLASSES;
    classes.forEach(type => {
      const label = choiceCard(set, "zsa-cl-class", type, s3.predict.type === type, "class:" + type, v => { s3.predict.type = v; s3.fb = null; render(); });
      const words = el("span", {class: "zsa-cl-choice-words"}, label);
      el("strong", {}, words, t(TYPE_WORD[type]));
      el("span", {class: "zsa-cl-small"}, words, t(TYPE_HELP[type]));
    });
    if (state.level === 1) el("p", {class: "zsa-cl-small"}, host, t("A frameshift needs an insertion or a deletion, so it cannot happen at level 1."));
    const counts = el("fieldset", {class: "zsa-cl-choices zsa-cl-counts"}, host);
    el("legend", {}, counts, t("How many amino acids will change?"));
    [0, 1, 2, 3, 4].forEach(n => {
      const label = choiceCard(counts, "zsa-cl-count", String(n), s3.predict.count === n, "count:" + n, () => { s3.predict.count = n; s3.fb = null; render(); });
      el("span", {}, label, n === 4 ? t("4 or more") : String(n));
    });
    el("p", {class: "zsa-cl-small"}, host, t("Count an amino acid that is different, added or missing in the new chain."));
    feedback(host, s3.fb);
    const row = el("div", {class: "zsa-cl-row"}, host);
    button(t("Check and reveal"), "eye", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "reveal"}, row, checkPredict);
    button(t("Undo the change"), "refresh", {"data-zsa-key": "undo"}, row, () => { s3.made = null; s3.fb = null; render(); announce(t("The DNA is back to the original gene.")); });
  }
  function checkPredict() {
    const s3 = state.s3, a = s3.made, p = s3.predict;
    if (!p.type || p.count === undefined) { s3.fb = msg("info", () => t("Choose a kind of mutation and a number first.")); render(); announce(s3.fb.text); return; }
    const card = currentCard();
    const record = {mutation: a.mutation, a, type: p.type, count: p.count, typeOk: p.type === a.type, countOk: p.count === a.bucket, card, met: card ? model.meets(state.g, card, a) : null};
    s3.history.push(record);
    s3.shownFor = a; s3.shown = a; s3.last = record;
    state.cerChecked = false; state.cerResult = null;
    if (card) {
      if (record.met) { s3.cards.push({card, result: "met"}); s3.cardMisses = 0; }
      else s3.cardMisses++;
    }
    render();
    announce(revealSummary(record));
    const heading = root.querySelector("#zsa-cl-reveal-title");
    if (heading) heading.focus({preventScroll: true});
  }
  function revealSummary(r) {
    const a = r.a;
    return [t(r.typeOk ? "Your prediction was right: {type}." : "Kind of mutation: {type}. Your prediction: {guess}.", {type: t(TYPE_WORD[a.type]), guess: t(TYPE_WORD[r.type])}),
      t(r.countOk ? "Amino acids changed: {n}. You got it." : "Amino acids changed: {n}. You predicted {guess}.", {n: a.changed, guess: r.count === 4 ? t("4 or more") : r.count}),
      t("New chain: {chain}.", {chain: chainText(a.result.chain)}), t("The critter {trait}.", {trait: t(TRAIT_WORD[a.trait])})].join(" ");
  }
  const NOTE_TEXT = {startLost: "The start codon is gone, so the ribosome cannot start. No protein is made.",
    stopLost: "The stop codon is gone. The ribosome keeps reading until the message ends.",
    earlyStop: "A new stop codon ends the chain early."};
  const WHY = {silent: "The new codon still codes for the same amino acid, so the chain does not change.",
    missense: "The new codon codes for a different amino acid.",
    nonsense: "The change made a stop codon, so the chain is cut short.",
    frameshift: "Adding or removing one base shifts the reading frame. Every codon after the change is read in new groups of three.",
    inFrame: "Three bases make a whole codon, so the reading frame stays the same. Whole amino acids are added or removed."};
  function reveal(host) {
    const s3 = state.s3, r = s3.last, a = r.a, g = state.g;
    el("h3", {id: "zsa-cl-reveal-title", tabindex: "-1"}, host, t("What happened"));
    el("p", {class: "zsa-cl-made"}, host, t("Your change: {what}", {what: describe(a.mutation, g.coding)}));
    feedback(host, msg(r.typeOk ? "good" : "retry", () => [
      r.typeOk ? t("Your prediction was right: {type}.", {type: t(TYPE_WORD[a.type])}) : t("Kind of mutation: {type}. Your prediction: {guess}.", {type: t(TYPE_WORD[a.type]), guess: t(TYPE_WORD[r.type])}),
      t(WHY[a.type])].concat(a.notes.map(n => t(NOTE_TEXT[n])))));
    feedback(host, msg(r.countOk ? "good" : "retry", () => r.countOk ? t("Amino acids changed: {n}. You got it.", {n: a.changed}) : t("Amino acids changed: {n}. You predicted {guess}.", {n: a.changed, guess: r.count === 4 ? t("4 or more") : r.count})));
    compare(host, a);
    critter(host, a.trait);
    if (r.card) {
      const box = el("div", {class: "zsa-cl-cardresult"}, host);
      feedback(box, r.met ? msg("good", () => t("Challenge met!")) : msg("retry", () => s3.cardMisses >= 2 ? t("This change does not meet the challenge. Hint: {hint}", {hint: t(CARD_HINT[r.card])}) : t("This change does not meet the challenge. Try another change.")));
    }
    const row = el("div", {class: "zsa-cl-row"}, host);
    const again = () => { s3.made = null; s3.shownFor = null; s3.draft = {type: s3.draft.type, size: s3.draft.size, at: null, bases: []}; s3.fb = null; render(); announce(t("The DNA is back to the original gene. Make another change.")); };
    if (rules().cards) {
      if (r.met && currentCard()) button(t("Next challenge"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "nextcard"}, row, again);
      else if (!currentCard()) button(t("Next: claim and evidence"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next3"}, row, () => go(4));
      else {
        button(t("Try another mutation"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "again"}, row, again);
        if (s3.cardMisses >= 3) button(t("Skip this card"), "skip", {"data-zsa-key": "skip"}, row, () => { s3.cards.push({card: r.card, result: "skipped"}); s3.cardMisses = 0; again(); });
      }
    } else {
      button(t("Try another mutation"), "refresh", {"data-zsa-key": "again"}, row, again);
      button(t("Next: claim and evidence"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next3"}, row, () => go(4));
    }
  }
  function cardBox(host, card) {
    const s3 = state.s3, total = state.g.cards.length;
    const box = el("section", {class: "zsa-cl-card", "aria-labelledby": "zsa-cl-card-title"}, host);
    const h = el("h3", {id: "zsa-cl-card-title"}, box);
    icon("cards", h);
    el("span", {}, h, card ? t("Challenge card {n} of {total}", {n: state.g.cards.indexOf(card) + 1, total}) : t("Challenge cards"));
    if (card) el("p", {class: "zsa-cl-card-text"}, box, t(CARD_TEXT[card]));
    const list = el("ol", {class: "zsa-cl-cardlist"}, box);
    state.g.cards.forEach((c, i) => {
      const done = s3.cards[i];
      const li = el("li", {class: done ? "zsa-cl-cardlist--" + done.result : ""}, list);
      el("span", {}, li, t(CARD_TEXT[c]));
      if (done) el("span", {class: "zsa-cl-cardstate"}, li, " " + t(done.result === "met" ? "(met ✓)" : "(skipped)"));
    });
  }
  // The two chains side by side, lined up slot by slot.
  const SLOT_WORD = {same: "same", changed: "changed", added: "added", missing: "missing"};
  function compare(host, a) {
    const box = el("section", {class: "zsa-cl-compare", "aria-labelledby": "zsa-cl-compare-title"}, host);
    el("h3", {id: "zsa-cl-compare-title"}, box, t("Original chain and new chain"));
    const table = el("table", {class: "zsa-cl-comparetable"}, box);
    const head = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, head, t("Place"));
    el("th", {scope: "col"}, head, t("Original"));
    el("th", {scope: "col"}, head, t("New"));
    el("th", {scope: "col"}, head, t("Change"));
    const body = el("tbody", {}, table);
    a.slots.forEach((slot, i) => {
      const tr = el("tr", {class: "zsa-cl-slot zsa-cl-slot--" + slot.kind}, body);
      el("th", {scope: "row"}, tr, String(i + 1));
      [slot.old, slot.new].forEach(aa => {
        const td = el("td", {}, tr);
        if (aa) { bead(td, aa, reduced ? "" : "zsa-cl-bead--reveal"); el("span", {class: "zsa-cl-slotname"}, td, aaName(aa)); }
        else el("span", {class: "zsa-cl-slotgap"}, td, t("none"));
      });
      const mark = el("td", {class: "zsa-cl-slotmark"}, tr);
      el("span", {}, mark, t(SLOT_WORD[slot.kind]));
    });
    if (!a.slots.length) el("p", {}, box, t("No protein in either chain."));
    const tail = a.result.started ? (a.result.ended === "stop" ? t("The new chain ends at the stop codon {codon}.", {codon: a.result.codons[a.result.codons.length - 1].codon}) : t("The new chain has no stop codon.")) : t("No protein is made.");
    el("p", {class: "zsa-cl-small"}, box, tail);
    el("p", {class: "zsa-cl-mono"}, box, t("Original: {chain}", {chain: chainText(state.g.chain)}));
    el("p", {class: "zsa-cl-mono"}, box, t("New: {chain}", {chain: chainText(a.result.chain)}));
  }
  // The made-up glow critter. Brightness is also written in words.
  function critter(host, trait) {
    const fig = el("figure", {class: "zsa-cl-critter zsa-cl-critter--" + trait}, host);
    const pic = svg("svg", {viewBox: "0 0 200 150", role: "img", "aria-labelledby": "zsa-cl-critter-cap"}, fig);
    svg("title", {}, pic, t("The glow critter {trait}.", {trait: t(TRAIT_WORD[trait])}));
    if (trait !== "none") {
      svg("circle", {cx: 100, cy: 82, r: trait === "bright" ? 66 : 50, class: "zsa-cl-halo"}, pic);
      if (trait === "bright") [0, 45, 90, 135, 180, 225, 270, 315].forEach(deg => {
        const r1 = 58, r2 = 72, a = deg * Math.PI / 180;
        svg("line", {x1: 100 + r1 * Math.cos(a), y1: 82 + r1 * Math.sin(a), x2: 100 + r2 * Math.cos(a), y2: 82 + r2 * Math.sin(a), class: "zsa-cl-ray"}, pic);
      });
    }
    svg("path", {d: "M82 40Q74 18 64 14M118 40Q126 18 136 14", class: "zsa-cl-antenna"}, pic);
    svg("circle", {cx: 64, cy: 14, r: 7, class: "zsa-cl-bulb"}, pic);
    svg("circle", {cx: 136, cy: 14, r: 7, class: "zsa-cl-bulb"}, pic);
    svg("path", {d: "M100 36c32 0 52 24 52 50s-22 42-52 42-52-16-52-42 20-50 52-50z", class: "zsa-cl-body"}, pic);
    svg("circle", {cx: 84, cy: 78, r: 7, class: "zsa-cl-eye"}, pic);
    svg("circle", {cx: 116, cy: 78, r: 7, class: "zsa-cl-eye"}, pic);
    svg("path", {d: trait === "none" ? "M88 104h24" : "M86 100q14 12 28 0", class: "zsa-cl-mouth"}, pic);
    const cap = el("figcaption", {id: "zsa-cl-critter-cap"}, fig);
    el("strong", {}, cap, t("The glow critter {trait}.", {trait: t(TRAIT_WORD[trait])}));
    el("span", {}, cap, " " + t({bright: "The glow protein works.", dim: "The glow protein works less.", none: "The glow protein does not work."}[trait]));
  }

  // Step 4: claim, evidence and reasoning
  const EFFECT = {bright: "work the same", dim: "work less", none: "stop working"};
  const REASON = {silent: "the new codon codes for the same amino acid", missense: "the new codon codes for a different amino acid",
    nonsense: "the new codon is a stop codon, so the chain ends early", frameshift: "adding or removing one base shifts the reading frame",
    inFrame: "three bases add or remove a whole codon", startLost: "the start codon is gone, so the ribosome cannot start",
    stopLost: "the stop codon is gone, so the ribosome keeps adding amino acids"};
  const LINK = {bright: "the same chain keeps the protein working", dim: "one changed amino acid can make it work less", none: "a short or scrambled chain cannot do its job"};
  function typePhrase(type) { return t({silent: "silent", missense: "missense", nonsense: "nonsense", frameshift: "frameshift", inFrame: "in-frame"}[type]); }
  function cerSentences() {
    const cer = state.cer, blank = kit.blank;
    return {
      claim: t("The {type} mutation made the glow protein {effect}.", {type: blank(cer.type && typePhrase(cer.type)), effect: blank(cer.effect && t(EFFECT[cer.effect]))}),
      evidence: t("The number of amino acids that changed is {count}, and the critter {glow}.", {count: blank(cer.count === undefined ? undefined : cer.count === "4" ? t("4 or more") : cer.count), glow: blank(cer.glow && t(TRAIT_WORD[cer.glow]))}),
      reasoning: t("This happened because {reason}.", {reason: blank(cer.reason && t(REASON[cer.reason]))}),
      link: t("A protein's amino acids set its shape and its job, so {link}.", {link: blank(cer.link && t(LINK[cer.link]))})
    };
  }
  function stepCer(host) {
    const s3 = state.s3, a = s3.shown;
    if (!a) { el("p", {}, host, t("Make a mutation in station 3 first.")); return; }
    if (state.cerFor !== a) { state.cer = {}; state.cerChecked = false; state.cerResult = null; state.cerFor = a; }
    const cer = state.cer, s = cerSentences(), res = state.cerResult || {};
    el("p", {class: "zsa-cl-lead"}, host, t("Explain your last mutation. Tap words in each word bank to fill the blanks."));
    const sum = el("div", {class: "zsa-cl-made"}, host);
    el("p", {}, sum, t("Your mutation: {what}", {what: describe(a.mutation, state.g.coding)}));
    el("p", {class: "zsa-cl-mono"}, sum, t("Original: {chain}", {chain: chainText(state.g.chain)}));
    el("p", {class: "zsa-cl-mono"}, sum, t("New: {chain}", {chain: chainText(a.result.chain)}));
    const set = v => { state.cerChecked = false; state.cerResult = null; state.cerAllRight = false; Object.assign(state.cer, v); render(); };
    const part = (tag, sentence, result) => kit.cerPart(host, {prefix: "zsa-cl", t, tag: t(tag), sentence, result});
    const bank = (parent, legend, name, options, value, onPick) => kit.wordBank(parent, {prefix: "zsa-cl", legend: t(legend), name, options, value, onPick});
    const types = (state.level === 1 ? ["silent", "missense", "nonsense"] : model.CLASSES).map(x => [x, typePhrase(x)]);
    const claim = part("Claim", s.claim, res.claim);
    bank(claim, "Word bank: kind of mutation", "zsa-cl-cer-type", types, cer.type, v => set({type: v}));
    bank(claim, "Word bank: the protein", "zsa-cl-cer-effect", Object.keys(EFFECT).map(k => [k, t(EFFECT[k])]), cer.effect, v => set({effect: v}));
    const ev = part("Evidence", s.evidence, res.evidence);
    bank(ev, "Word bank: number", "zsa-cl-cer-count", ["0", "1", "2", "3", "4"].map(n => [n, n === "4" ? t("4 or more") : n]), cer.count, v => set({count: v}));
    bank(ev, "Word bank: the critter", "zsa-cl-cer-glow", Object.keys(TRAIT_WORD).map(k => [k, t(TRAIT_WORD[k])]), cer.glow, v => set({glow: v}));
    const re = part("Reasoning", s.reasoning, res.reasoning);
    bank(re, "Word bank: reason", "zsa-cl-cer-reason", Object.keys(REASON).filter(k => state.level > 1 || ["frameshift", "inFrame"].indexOf(k) < 0).map(k => [k, t(REASON[k])]), cer.reason, v => set({reason: v}));
    const link = part("From protein to trait", s.link, res.link);
    bank(link, "Word bank: protein and trait", "zsa-cl-cer-link", Object.keys(LINK).map(k => [k, t(LINK[k])]), cer.link, v => set({link: v}));
    if (state.cerResult) feedback(host, state.cerResult.summary);
    const row = el("div", {class: "zsa-cl-row"}, host);
    button(t("Check"), "check", {class: "zsa-btn" + (state.cerChecked ? "" : " zsa-btn--primary"), "data-zsa-key": "check4"}, row, checkCer);
    if (state.cerChecked) button(t("See my results"), "flag", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "finish"}, row, () => go(5));
  }
  // The reasons that explain each result: the kind of mutation, plus a lost start or stop codon when there is one.
  function reasonsFor(a) {
    const out = [a.type];
    if (a.notes.indexOf("startLost") >= 0) out.push("startLost");
    if (a.notes.indexOf("stopLost") >= 0) out.push("stopLost");
    return out;
  }
  function checkCer() {
    const a = state.s3.shown, cer = state.cer, res = {};
    if (!cer.type || !cer.effect) res.claim = note(false, () => t("Fill both blanks in your claim."));
    else if (cer.type !== a.type) res.claim = note(false, () => t("Check the kind of mutation. Look at what you found in station 3."));
    else if (cer.effect !== a.trait) res.claim = note(false, () => t("Check what happened to the glow protein. Look at the critter."));
    else res.claim = note(true);
    if (cer.count === undefined || !cer.glow) res.evidence = note(false, () => t("Fill both blanks in your evidence."));
    else if (Number(cer.count) !== a.bucket) res.evidence = note(false, () => t("Count the changed amino acids again in the side-by-side chains."));
    else if (cer.glow !== a.trait) res.evidence = note(false, () => t("Look at the critter again. How does it glow?"));
    else res.evidence = note(true);
    if (!cer.reason) res.reasoning = note(false, () => t("Choose a reason."));
    else res.reasoning = reasonsFor(a).indexOf(cer.reason) >= 0 ? note(true) : note(false, () => t("That reason does not explain this mutation. What did the change do to the codons?"));
    if (!cer.link) res.link = note(false, () => t("Choose how the protein connects to the trait."));
    else res.link = cer.link === a.trait ? note(true) : note(false, () => t("Look at the critter. Does the protein work the same, less or not at all?"));
    const all = ["claim", "evidence", "reasoning", "link"].every(k => res[k].ok);
    res.summary = all ? msg("good", () => t("Strong explanation. Every sentence matches your data.")) : msg("retry", () => t("Some sentences need work. Read the notes, change a word, and check again."));
    state.cerResult = res; state.cerChecked = true; state.cerAllRight = all;
    render();
    announce(res.summary.text);
  }

  // Step 5: results and the data panel
  function historyText(r) {
    return t("{what}: {type}, amino acids changed: {n}, the critter {trait}", {what: describe(r.mutation, state.g.coding), type: t(TYPE_WORD[r.a.type]).toLowerCase(), n: r.a.changed, trait: t(TRAIT_WORD[r.a.trait])});
  }
  function dataRows() {
    const g = state.g, a = state.s3.shown, last = state.s3.last, s = cerSentences();
    const rows = [
      [t("Activity"), t("Codon Translator and Mutation Lab")],
      [t("Gene number (seed)"), String(g.seed)],
      [t("Level"), String(g.level)],
      [t("Original DNA (coding strand)"), spaced(g.coding)],
      [t("Template strand"), spaced(g.template)],
      [t("mRNA"), spaced(g.mrna)],
      [t("Original chain"), chainText(g.chain)]
    ];
    if (a) {
      rows.push([t("Mutation made"), describe(a.mutation, g.coding)],
        [t("New DNA (coding strand)"), spaced(a.coding)],
        [t("New mRNA"), spaced(a.mrna)],
        [t("New chain"), chainText(a.result.chain)],
        [t("Classification"), t(TYPE_WORD[a.type]) + " (" + t("you predicted {p}", {p: t(TYPE_WORD[last.type]).toLowerCase()}) + ")"],
        [t("Amino acids changed"), String(a.changed) + " (" + t("you predicted {p}", {p: last.count === 4 ? t("4 or more") : String(last.count)}) + ")"],
        [t("Glow critter"), t(TRAIT_WORD[a.trait])],
        [t("Claim"), s.claim], [t("Evidence"), s.evidence], [t("Reasoning"), s.reasoning], [t("From protein to trait"), s.link]);
    }
    if (state.s3.history.length) rows.push([t("Mutations tried"), state.s3.history.map((r, i) => (i + 1) + ". " + historyText(r)).join("; ")]);
    if (state.g.cards.length) rows.push([t("Challenge cards"), state.g.cards.map((c, i) => t(CARD_TEXT[c]) + " " + (state.s3.cards[i] ? t(state.s3.cards[i].result === "met" ? "(met ✓)" : "(skipped)") : "")).join(" ")]);
    rows.push([t("Open this gene"), i18n.url("https://activities.zornscience.org/codon-lab/" + "?seed=" + g.seed + "&level=" + g.level)]);
    return rows;
  }
  function stepResults(host) {
    const s1 = state.s1, s2 = state.s2, s3 = state.s3;
    el("p", {class: "zsa-cl-lead"}, host, t("You followed a gene from DNA to protein to trait."));
    const list = el("ul", {class: "zsa-cl-summary"}, host);
    const right = s3.history.filter(r => r.typeOk).length;
    [t("Transcription: {n} of 18 bases right on the first try", {n: s1.firstTry}),
      t("Translation: {n} of 6 codons right on the first try", {n: s2.firstTry}),
      t("Mutations tried: {n}. Kind predicted right: {right}", {n: s3.history.length, right}),
      t(!state.cerChecked ? "Claim, evidence and reasoning: changed since the last check" : state.cerAllRight ? "Claim, evidence and reasoning: all supported" : "Claim, evidence and reasoning: some sentences need work")
    ].forEach(text => { const li = el("li", {}, list); icon("check", li); el("span", {}, li, text); });
    kit.dataPanel(host, {prefix: "zsa-cl", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-cl-row"}, host);
    button(t("Try another gene"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => {
      newGene(kit.freshSeed(), state.level); render();
      $("stage").scrollIntoView({block: "nearest", behavior: reduced ? "auto" : "smooth"});
      announce(t("New gene at level {level}.", {level: state.level}));
      const first = root.querySelector('[data-zsa-key="rna:A"]'); if (first) first.focus({preventScroll: true});
    });
    button(t("Change level"), "level", {"data-zsa-key": "changelevel"}, more, () => {
      const input = root.querySelector('[data-zsa-key="level:' + state.level + '"]');
      if (input) { input.focus(); input.scrollIntoView({block: "center", behavior: reduced ? "auto" : "smooth"}); }
      announce(t("Choose a level. A new gene starts right away."));
    });
  }

  // ---- Side panel: the codon chart and the mutation history ----
  function renderSide() {
    const side = $("side");
    side.replaceChildren();
    if (state.step >= 2 || state.level === 1) chart(side);
    if (state.s3.history.length) historyList(side);
    side.hidden = !side.childElementCount;
  }
  function chart(side) {
    const s2 = state.s2, hit = state.step === 2 && s2.lookup.every(Boolean) ? s2.lookup.join("") : null;
    const current = state.step === 2 && s2.k < model.CODON_COUNT && (s2.misses[s2.k] || []).length > 1 ? state.g.result.codons[s2.k].codon : null;
    const always = state.level === 1;
    const box = always ? el("section", {class: "zsa-cl-chart", id: "zsa-cl-chart", "aria-labelledby": "zsa-cl-chart-title"}, side)
      : el("details", {class: "zsa-cl-chart", id: "zsa-cl-chart"}, side);
    if (!always) {
      box.open = state.chartOpen;
      box.addEventListener("toggle", () => { state.chartOpen = box.open; });
    }
    const title = el(always ? "h2" : "summary", {id: "zsa-cl-chart-title", "data-zsa-key": "chart"}, box);
    el("span", {}, title, t("Codon chart (the genetic code)"));
    el("p", {class: "zsa-cl-small"}, box, t("Find the first base on the left, the second base at the top and the third base in the box."));
    const wrap = el("div", {class: "zsa-cl-tablewrap", role: "region", "aria-label": t("Codon chart, all 64 codons"), tabindex: "0"}, box);
    const table = el("table", {class: "zsa-cl-codetable"}, wrap);
    const head = el("tr", {}, el("thead", {}, table));
    el("th", {scope: "col"}, head, t("1st"));
    model.ORDER.split("").forEach(b => el("th", {scope: "col"}, head, t("2nd: {base}", {base: b})));
    const body = el("tbody", {}, table);
    model.ORDER.split("").forEach(first => {
      const tr = el("tr", {}, body);
      el("th", {scope: "row"}, tr, first);
      model.ORDER.split("").forEach(second => {
        const td = el("td", {}, tr);
        model.ORDER.split("").forEach(third => {
          const codon = first + second + third, aa = model.aminoAcid(codon);
          const line = el("span", {class: "zsa-cl-codeline" + (codon === hit || codon === current ? " zsa-cl-codeline--hit" : "") + (codon === "AUG" ? " zsa-cl-codeline--start" : "") + (aa === model.STOP ? " zsa-cl-codeline--stop" : "")}, td);
          el("span", {class: "zsa-cl-codeline-codon"}, line, codon);
          el("span", {}, line, " " + (aa === model.STOP ? t("Stop") : aa));
        });
      });
    });
  }
  function historyList(side) {
    const box = el("section", {class: "zsa-cl-history", id: "zsa-cl-history", "aria-labelledby": "zsa-cl-history-title"}, side);
    el("h2", {id: "zsa-cl-history-title"}, box, t("Mutations you tried"));
    const list = el("ol", {}, box);
    state.s3.history.forEach(r => {
      const li = el("li", {}, list);
      el("span", {}, li, historyText(r));
      el("span", {class: "zsa-cl-small"}, li, " " + t(r.typeOk ? "(you predicted the kind ✓)" : "(you predicted {p})", {p: t(TYPE_WORD[r.type]).toLowerCase()}));
    });
  }

  // ---- Links, language and start ----
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-cl-back"]);
  };
  const pinned = model.normalizeSeed(params.get("seed"));
  newGene(pinned === null ? kit.freshSeed() : pinned, model.normalizeLevel(params.get("level")));
  setBackLink();
  render();
}());
