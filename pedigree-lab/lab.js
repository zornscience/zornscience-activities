(function () {
  "use strict";
  // Pedigree Detective: the page. The family tree is SVG built with createElementNS; every family member is a focusable
  // control. All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value).
  // Nothing is stored or sent. The case lives in the URL (?seed=&level=) so a reload or a language switch keeps it.
  const root = document.querySelector('[data-zsa-activity="pedigree-lab"]');
  if (!root) return;
  let model, data, i18n;
  root.dispatchEvent(new CustomEvent("pedigree-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("pedigree-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  if (!model || !data || !i18n) return;
  const $ = id => root.querySelector("#zsa-pd-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const dynamic = new Set(["zsa-pd-task", "zsa-pd-tree", "zsa-pd-key-items", "zsa-pd-casebar", "zsa-pd-track", "zsa-pd-list-body", "zsa-pd-live", "zsa-pd-case-title", "zsa-pd-case-trait"]);
  const staticText = [], staticLabels = [];
  (function collect() {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode, parent = node.parentElement;
      if (!node.textContent.trim() || parent.closest("[data-zsa-about], script, style, noscript")) continue;
      if (Array.from(dynamic).some(id => parent.closest("#" + id))) continue;
      staticText.push([node, node.textContent]);
    }
    root.querySelectorAll("[aria-label], [title], [alt]").forEach(element => {
      if (element.closest("[data-zsa-about]") || Array.from(dynamic).some(id => element.closest("#" + id))) return;
      ["aria-label", "title", "alt"].forEach(attribute => { if (element.hasAttribute(attribute)) staticLabels.push([element, attribute, element.getAttribute(attribute)]); });
    });
    const label = root.getAttribute("aria-label");
    if (label) staticLabels.push([root, "aria-label", label]);
  }());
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
    back: "M19 12H6M11 6l-6 6 6 6",
    bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    copy: "M9 9h10v11H9zM5 15V4h10",
    cross: "M6 6l12 12M18 6L6 18",
    undo: "M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
    pin: "M14 3l7 7-3 1-4 4 1 5-2 1-4-5-5 5M9 15l-5-5 1-2 5 1 4-4 1-3",
    star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
    flag: "M5 21V4h11l-2 4 2 4H5",
    level: "M4 20h4v-6H4zM10 20h4V10h-4zM16 20h4V4h-4z",
    question: "M9 9a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.2-1.5 2.4M12 18h.01",
    key: "M4 6h3M4 12h3M4 18h3M10 6h10M10 12h10M10 18h10"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-pd-icon", "aria-hidden": "true", focusable: "false"}, parent);
    svg("path", {d: ICONS[name], fill: name === "star" ? "currentColor" : "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"}, node);
    return node;
  }
  function pie(percent, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-pd-icon zsa-pd-pie", "aria-hidden": "true", focusable: "false"}, parent);
    svg("circle", {cx: 12, cy: 12, r: 9, class: "zsa-pd-pie-bg"}, node);
    if (percent >= 100) svg("circle", {cx: 12, cy: 12, r: 9, class: "zsa-pd-pie-fill"}, node);
    else if (percent > 0) {
      const a = percent / 100 * 2 * Math.PI, x = 12 + 9 * Math.sin(a), y = 12 - 9 * Math.cos(a);
      svg("path", {d: "M12 12V3A9 9 0 " + (percent > 50 ? 1 : 0) + " 1 " + x.toFixed(2) + " " + y.toFixed(2) + "Z", class: "zsa-pd-pie-fill"}, node);
    }
    svg("circle", {cx: 12, cy: 12, r: 9, class: "zsa-pd-pie-ring"}, node);
    return node;
  }
  function button(label, iconName, attrs, parent, onClick) {
    const node = el("button", Object.assign({type: "button", class: "zsa-btn"}, attrs || {}), parent);
    if (iconName) icon(iconName, node);
    el("span", {}, node, label);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  // A translated sentence whose {placeholders} may be DOM nodes (genotypes with superscripts).
  function rich(parent, template, values) {
    const text = t(template);
    text.split(/(\{\w+\})/).forEach(part => {
      const m = part.match(/^\{(\w+)\}$/);
      if (!m || values[m[1]] === undefined) { if (part) parent.append(document.createTextNode(part)); return; }
      const value = values[m[1]];
      parent.append(typeof value === "string" || typeof value === "number" ? document.createTextNode(String(value)) : value);
    });
    return parent;
  }
  // Genotypes: "Aa" as text, "XAXa" as X with superscript alleles.
  function genotypeParts(g) {
    if (g === model.CANNOT_TELL) return null;
    if (g[0] !== "X") return [[g, null]];
    const parts = [];
    for (let i = 0; i < g.length;) {
      if (g[i] === "X") { parts.push(["X", g[i + 1]]); i += 2; } else { parts.push([g[i], null]); i += 1; }
    }
    return parts;
  }
  function genotypeNode(g) {
    const span = el("span", {class: "zsa-pd-geno"});
    if (g === model.CANNOT_TELL) { span.textContent = t("Cannot tell"); return span; }
    genotypeParts(g).forEach(([base, sup]) => { span.append(document.createTextNode(base)); if (sup) el("sup", {}, span, sup); });
    return span;
  }
  function genotypePlain(g) {
    if (g === model.CANNOT_TELL) return t("cannot tell");
    return genotypeParts(g).map(([base, sup]) => sup ? base + "^" + sup : base).join(g[0] === "X" ? " " : "");
  }
  function genotypeVisible(g) { return g === model.CANNOT_TELL ? t("Cannot tell") : genotypeParts(g).map(([b, s]) => b + (s || "")).join(""); }
  function genotypeSpoken(g) {
    if (g === model.CANNOT_TELL) return t("Cannot tell");
    const allele = a => (a === "A" ? t("capital A") : t("lowercase a"));
    if (g[0] !== "X") return allele(g[0]) + ", " + allele(g[1]);
    return genotypeParts(g).map(([base, sup]) => sup ? t("X with {allele}", {allele: allele(sup)}) : "Y").join(", ");
  }
  function genotypeSvg(parent, g, x, y, cls) {
    const text = svg("text", {x, y, class: cls, "text-anchor": "middle"}, parent);
    let raised = false;
    genotypeParts(g).forEach(([base, sup]) => {
      svg("tspan", raised ? {dy: 10} : {}, text, base);
      raised = !!sup;
      if (sup) svg("tspan", {class: "zsa-pd-sup", dy: -10}, text, sup);
    });
    return text;
  }
  function percentText(p) { return p + "%"; }
  function patternName(p) { return t({AD: "Autosomal dominant", AR: "Autosomal recessive", XR: "X-linked recessive"}[p]); }
  // The pattern inside a sentence: "autosomal dominant", "recesivo ligado al X" (X stays a capital letter).
  function patternPhrase(p) { const name = patternName(p); return name[0] === "X" ? name : name[0].toLowerCase() + name.slice(1); }
  function listText(ids) { return ids.join(", "); }
  // "I-1 and I-2". Spanish writes "e" before a word that starts with an i sound, so "I-1 e I-2" (as in the lesson), but "II-4 y II-5".
  function and(a, b) { return i18n.lang === "es" && /^I-/.test(b) ? a + " e " + b : t("{a} and {b}", {a, b}); }
  // Feedback keeps how to write its text, not the text, so a language switch rewrites it in the new language.
  function msg(kind, make) { return {kind, get text() { return make(); }}; }
  function note(ok, make) { return make ? {ok, get text() { return make(); }} : {ok}; }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }

  // ---- State ----
  let state;
  function freshSeed() {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0];
  }
  function newCase(seed, level) {
    const c = model.generate(seed, level);
    state = {seed: c.seed, level: c.level, c, step: 1, reached: 1, reveal: true,
      pins: [], choice: null, crossed: [], misses: {}, tries1: 0, solved1: false, helper: false, fb1: null,
      selected: null, locked: {}, wrong: {}, hint: null, look: [], fb2: null,
      picks: {}, tries3: 0, solved3: false, revealed: false, fb3: null,
      cer: {}, cerChecked: false, cerResult: null, carriers: false};
    const url = new URL(location.href);
    url.searchParams.set("seed", String(c.seed));
    url.searchParams.set("level", String(c.level));
    history.replaceState(null, "", url.href);
  }
  function byId(id) { return state.c.people.find(p => p.id === id); }
  function sexWord(p) { return p.sex === "M" ? t("male") : t("female"); }
  function statusWords(p) {
    return t(p.sex === "M" ? (p.affected ? "male, affected" : "male, not affected") : (p.affected ? "female, affected" : "female, not affected"));
  }
  function traitWords(p) { return t(p.affected ? "has the trait" : "does not have the trait"); }
  function partnerOf(id) {
    const cp = state.c.couples.find(x => x.father === id || x.mother === id);
    return cp ? (cp.father === id ? cp.mother : cp.father) : null;
  }
  function childrenOf(id) { return state.c.people.filter(p => p.father === id || p.mother === id).map(p => p.id); }
  function personName(p) {
    let name = t("{id}: generation {gen}, number {number}, {status}.", {id: p.id, gen: p.gen, number: p.number, status: statusWords(p)});
    if (p.father) name += " " + t("Parents: {pair}.", {pair: and(p.father, p.mother)});
    else if (p.role === "married") name += " " + t("Married into the family.");
    else name += " " + t("First couple.");
    const partner = partnerOf(p.id);
    if (partner) name += " " + t("Partner: {partner}.", {partner});
    const kids = childrenOf(p.id);
    if (kids.length) name += " " + t("Children: {list}.", {list: listText(kids)});
    if (state.locked[p.id]) name += " " + t("Genotype: {genotype}.", {genotype: genotypeSpoken(state.locked[p.id])});
    else if (state.step >= 2 && state.c.targets.indexOf(p.id) >= 0) name += " " + t("Genotype not solved yet.");
    if (state.look.indexOf(p.id) >= 0) name += " " + t("Highlighted by the hint.");
    return name;
  }

  // ---- Focus is kept across re-renders by a key on each control ----
  function render() {
    const active = document.activeElement, key = active && active.getAttribute && active.getAttribute("data-zsa-key");
    renderCasebar(); renderTrack(); renderTree(); renderKey(); renderList(); renderTask();
    state.reveal = false;
    if (key) {
      const again = root.querySelector('[data-zsa-key="' + key + '"]');
      if (again && again !== active) again.focus({preventScroll: true});
    }
  }
  function go(step) {
    state.step = step; state.reached = Math.max(state.reached, step);
    state.hint = null; state.look = []; state.selected = step === 2 ? state.selected : null;
    render();
    const heading = $("task-title");
    if (heading) { heading.focus({preventScroll: true}); heading.scrollIntoView({block: "nearest", behavior: reduced ? "auto" : "smooth"}); }
  }

  // ---- Case bar: level, new case, case number ----
  function renderCasebar() {
    const bar = $("casebar");
    bar.replaceChildren();
    const group = el("fieldset", {class: "zsa-pd-levels"}, bar);
    el("legend", {}, group, t("Level"));
    const labels = {1: "Small trees", 2: "Bigger trees", 3: "X-linked and close calls"};
    [1, 2, 3].forEach(level => {
      const label = el("label", {class: "zsa-pd-level"}, group);
      const input = el("input", {type: "radio", name: "zsa-pd-level", value: String(level), "data-zsa-key": "level:" + level}, label);
      input.checked = state.level === level;
      const stars = el("span", {class: "zsa-pd-stars", "aria-hidden": "true"}, label);
      for (let i = 0; i < level; i++) icon("star", stars);
      const words = el("span", {class: "zsa-pd-level-words"}, label);
      el("strong", {}, words, t("Level {level}", {level}));
      el("span", {}, words, t(labels[level]));
      input.addEventListener("change", () => {
        if (!input.checked) return;
        newCase(freshSeed(), level);
        render();
        announce(t("New case at level {level}.", {level}));
      });
    });
    const side = el("div", {class: "zsa-pd-casebar-side"}, bar);
    button(t("New case"), "refresh", {"data-zsa-key": "newcase", id: "zsa-pd-newcase"}, side, () => {
      newCase(freshSeed(), state.level); render(); announce(t("New case at level {level}.", {level: state.level}));
    });
    el("p", {class: "zsa-pd-seed"}, side, t("Case number {seed}", {seed: state.seed}));
  }

  // ---- Progress track ----
  const STEPS = [[1, "Pattern"], [2, "Genotypes"], [3, "Next child"], [4, "Claim and evidence"], [5, "Results"]];
  function done(step) {
    if (step === 1) return state.solved1;
    if (step === 2) return state.c.targets.every(id => state.locked[id]);
    if (step === 3) return state.solved3 || state.revealed;
    if (step === 4) return state.cerChecked;
    return state.step === 5;
  }
  function renderTrack() {
    const list = $("track");
    list.replaceChildren();
    STEPS.forEach(([step, label]) => {
      const li = el("li", {}, list);
      const locked = step > state.reached;
      const b = el("button", {type: "button", class: "zsa-pd-trackstep", "data-zsa-key": "track:" + step,
        "aria-current": state.step === step ? "step" : null, "aria-disabled": locked ? "true" : null}, li);
      el("span", {class: "zsa-pd-tracknum", "aria-hidden": "true"}, b, step === 5 ? "★" : String(step));
      el("span", {class: "zsa-pd-tracklabel"}, b, t(label));
      if (done(step)) { const mark = el("span", {class: "zsa-pd-trackdone"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, mark, t("(done)")); }
      if (locked) el("span", {class: "zsa-sr-only"}, b, t("(locked)"));
      b.addEventListener("click", () => {
        if (locked) { announce(t("Finish the step before it first.")); return; }
        go(step);
      });
    });
  }

  // ---- The family tree ----
  const S = 100, ML = 40, TOP = 70, ROW = 200, HALF = 28;
  const X = x => ML + x * S, Y = gen => TOP + (gen - 1) * ROW;
  function interactive() { return state.step === 1 || state.step === 2; }
  function renderTree() {
    const host = $("tree");
    host.replaceChildren();
    const c = state.c, width = ML + c.width * S + 4, height = TOP + 2 * ROW + 110;
    const tree = svg("svg", {viewBox: "0 0 " + width + " " + height, class: "zsa-pd-svg" + (state.reveal && !reduced ? " zsa-pd-reveal" : ""),
      role: "group", "aria-labelledby": "zsa-pd-tree-title", "data-slots": Math.ceil(c.width)}, host);
    svg("title", {id: "zsa-pd-tree-title"}, tree, t("Family tree: {family}. {count} family members in 3 generations.", {family: familyName(), count: c.people.length}));
    // Generation numerals.
    [1, 2, 3].forEach(gen => svg("text", {x: 6, y: Y(gen) + 9, class: "zsa-pd-roman", "aria-hidden": "true"}, tree, ["I", "II", "III"][gen - 1]));
    // Lines first, under the symbols.
    c.couples.forEach(cp => {
      const f = byId(cp.father), m = byId(cp.mother);
      const g = svg("g", {class: "zsa-pd-lines zsa-pd-gen-" + f.gen, "aria-hidden": "true"}, tree);
      const left = Math.min(f.x, m.x), right = Math.max(f.x, m.x), y = Y(f.gen);
      svg("line", {x1: X(left) + HALF, y1: y, x2: X(right) - HALF, y2: y, class: "zsa-pd-line"}, g);
      if (!cp.children.length) return;
      const mid = X((f.x + m.x) / 2), sib = y + 135, kids = cp.children.map(byId);
      const lo = Math.min(mid, X(Math.min.apply(null, kids.map(k => k.x)))), hi = Math.max(mid, X(Math.max.apply(null, kids.map(k => k.x))));
      svg("line", {x1: mid, y1: y, x2: mid, y2: sib, class: "zsa-pd-line"}, g);
      svg("line", {x1: lo, y1: sib, x2: hi, y2: sib, class: "zsa-pd-line"}, g);
      kids.forEach(k => svg("line", {x1: X(k.x), y1: sib, x2: X(k.x), y2: Y(k.gen) - HALF, class: "zsa-pd-line"}, g));
    });
    c.people.forEach(p => drawPerson(tree, p));
  }
  function symbol(parent, p, x, y, opts) {
    const cls = "zsa-pd-sym" + (p.affected ? " zsa-pd-sym--affected" : "");
    if (p.sex === "M") svg("rect", {x: x - HALF, y: y - HALF, width: 2 * HALF, height: 2 * HALF, class: cls}, parent);
    else svg("circle", {cx: x, cy: y, r: HALF, class: cls}, parent);
    if (opts && opts.carrier && !p.affected) {
      const d = p.sex === "M" ? "M" + (x - HALF) + " " + (y - HALF) + "H" + x + "V" + (y + HALF) + "H" + (x - HALF) + "Z"
        : "M" + x + " " + (y - HALF) + "A" + HALF + " " + HALF + " 0 0 0 " + x + " " + (y + HALF) + "Z";
      svg("path", {d, class: "zsa-pd-carrier"}, parent);
      if (p.sex === "M") svg("rect", {x: x - HALF, y: y - HALF, width: 2 * HALF, height: 2 * HALF, class: "zsa-pd-outline"}, parent);
      else svg("circle", {cx: x, cy: y, r: HALF, class: "zsa-pd-outline"}, parent);
    }
  }
  function drawPin(parent, x, y) {
    const g = svg("g", {class: "zsa-pd-pin", transform: "translate(" + (x + 18) + " " + (y - 52) + ")"}, parent);
    svg("circle", {cx: 10, cy: 10, r: 11, class: "zsa-pd-pin-head"}, g);
    svg("path", {d: "M10 20L10 34", class: "zsa-pd-pin-needle"}, g);
  }
  function drawPerson(tree, p) {
    const c = state.c, x = X(p.x), y = Y(p.gen);
    const target = c.targets.indexOf(p.id) >= 0;
    const pinned = state.pins.indexOf(p.id) >= 0;
    const selected = state.selected === p.id;
    const look = state.look.indexOf(p.id) >= 0;
    const live = interactive();
    const cls = ["zsa-pd-person", "zsa-pd-gen-" + p.gen];
    if (live) cls.push("zsa-pd-person--live");
    const g = svg("g", {class: cls.join(" "), "data-zsa-key": "person:" + p.id, "data-person": p.id}, tree);
    if (live) {
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-pressed", String(state.step === 1 ? pinned : selected));
    } else g.setAttribute("role", "img");
    g.setAttribute("aria-label", personName(p));
    svg("rect", {x: x - S / 2, y: y - 70, width: S, height: 175, rx: 12, class: "zsa-pd-hit"}, g);
    svg("rect", {x: x - S / 2 + 5, y: y - 66, width: S - 10, height: 167, rx: 12, class: "zsa-pd-focus"}, g);
    if (look) svg("circle", {cx: x, cy: y, r: HALF + 13, class: "zsa-pd-look"}, g);
    if (pinned && state.step === 1) svg("circle", {cx: x, cy: y, r: HALF + 9, class: "zsa-pd-pinring"}, g);
    if (selected && state.step === 2) svg("rect", {x: x - HALF - 11, y: y - HALF - 11, width: 2 * HALF + 22, height: 2 * HALF + 22, rx: 8, class: "zsa-pd-selring"}, g);
    const solved = state.locked[p.id];
    symbol(g, p, x, y, {carrier: state.carriers && solved && model.isCarrier(c.pattern, solved)});
    if (pinned && state.step === 1) drawPin(g, x, y);
    svg("text", {x, y: y + 60, class: "zsa-pd-id", "text-anchor": "middle"}, g, p.id);
    if (solved === model.CANNOT_TELL) svg("text", {x, y: y + 92, class: "zsa-pd-genolabel", "text-anchor": "middle"}, g, "✓ ?");
    else if (solved) genotypeSvg(g, solved, x, y + 92, "zsa-pd-genolabel");
    else if (target && state.step >= 2) {
      svg("rect", {x: x - 17, y: y + 70, width: 34, height: 30, rx: 8, class: "zsa-pd-badge"}, g);
      svg("text", {x, y: y + 93, class: "zsa-pd-badge-text", "text-anchor": "middle"}, g, "?");
    }
    if (!live) return;
    g.addEventListener("click", () => activatePerson(p.id));
    g.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); activatePerson(p.id); return; }
      const moves = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
      if (!moves[event.key]) return;
      event.preventDefault();
      const [dx, dy] = moves[event.key];
      const candidates = c.people.filter(q => (dy ? q.gen === p.gen + dy : q.gen === p.gen && Math.sign(q.x - p.x) === dx));
      if (!candidates.length) return;
      candidates.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
      const next = root.querySelector('[data-zsa-key="person:' + candidates[0].id + '"]');
      if (next) next.focus();
    });
  }
  function familyName() { return t(data.animals[state.c.animal]); }
  function traitName() { return t(data.traits[state.c.trait]); }

  function activatePerson(id) {
    const p = byId(id);
    if (state.step === 1) {
      const at = state.pins.indexOf(id);
      if (at >= 0) state.pins.splice(at, 1); else state.pins.push(id);
      state.fb1 = null;
      render();
      announce(at >= 0 ? t("{id} unpinned.", {id}) : t("{id} pinned as a clue.", {id}));
      return;
    }
    if (state.step !== 2) return;
    if (state.c.targets.indexOf(id) < 0) {
      state.fb2 = msg("info", () => t("{id} is not on your list. Tap a family member marked ?.", {id}));
      render(); announce(state.fb2.text); return;
    }
    state.selected = id; state.hint = null; state.look = []; state.fb2 = null;
    render();
    announce(t("{id} selected. {sex}, {trait}. Choose a genotype below.", {id, sex: sexWord(p), trait: traitWords(p)}));
  }

  // ---- Key (legend) ----
  function renderKey() {
    const host = $("key-items");
    host.replaceChildren();
    const item = (draw, label) => {
      const li = el("li", {}, host);
      const pic = svg("svg", {viewBox: "0 0 64 64", class: "zsa-pd-keypic", "aria-hidden": "true", focusable: "false"}, li);
      draw(pic);
      el("span", {}, li, label);
    };
    const person = (sex, affected) => ({sex, affected, id: "", gen: 1});
    item(pic => symbol(pic, person("M", false), 32, 32), t("Square: male"));
    item(pic => symbol(pic, person("F", false), 32, 32), t("Circle: female"));
    item(pic => symbol(pic, person("M", true), 32, 32), t("Shaded: has the trait (affected)"));
    item(pic => symbol(pic, person("F", false), 32, 32), t("White: does not have the trait"));
    if (state.solved1 && state.c.pattern !== "AD") item(pic => symbol(pic, person("F", false), 32, 32, {carrier: true}), t("Half shaded: carrier (after you show it)"));
    item(pic => { svg("line", {x1: 4, y1: 22, x2: 60, y2: 22, class: "zsa-pd-line"}, pic); svg("line", {x1: 32, y1: 22, x2: 32, y2: 58, class: "zsa-pd-line"}, pic); },
      t("Line across: parents. Line down: their children."));
    item(pic => { svg("line", {x1: 32, y1: 4, x2: 32, y2: 18, class: "zsa-pd-line zsa-pd-line--none"}, pic); symbol(pic, person("F", false), 32, 40); },
      t("No line up to parents (generations II and III): married into the family."));
    item(pic => drawPin(pic, 6, 60), t("Pin: a clue you chose"));
    item(pic => svg("circle", {cx: 32, cy: 32, r: 22, class: "zsa-pd-look"}, pic), t("Dashed ring: look here (hint)"));
    const toggle = $("carriers");
    toggle.hidden = !(state.solved1 && state.c.pattern !== "AD");
    toggle.setAttribute("aria-pressed", String(state.carriers));
    toggle.querySelector("span").textContent = t(state.carriers ? "Hide carriers" : "Show carriers I solved");
    $("case-title").textContent = familyName();
    $("case-trait").textContent = t("Trait: {trait}", {trait: traitName()});
    $("animal").replaceChildren();
    drawAnimal($("animal"), state.c.animal);
  }
  function drawAnimal(host, kind) {
    const pic = svg("svg", {viewBox: "0 0 64 64", class: "zsa-pd-animal", "aria-hidden": "true", focusable: "false"}, host);
    const ears = {
      bunny: [["ellipse", {cx: 23, cy: 16, rx: 6, ry: 15}], ["ellipse", {cx: 41, cy: 16, rx: 6, ry: 15}]],
      fox: [["path", {d: "M14 30L18 6L30 22Z"}], ["path", {d: "M50 30L46 6L34 22Z"}]],
      cat: [["path", {d: "M15 28L17 9L29 20Z"}], ["path", {d: "M49 28L47 9L35 20Z"}]],
      mouse: [["circle", {cx: 16, cy: 22, r: 11}], ["circle", {cx: 48, cy: 22, r: 11}]]
    }[kind];
    ears.forEach(([tag, attrs]) => svg(tag, Object.assign({class: "zsa-pd-animal-ear"}, attrs), pic));
    svg("circle", {cx: 32, cy: 38, r: 19, class: "zsa-pd-animal-face"}, pic);
    svg("circle", {cx: 25, cy: 35, r: 2.6, class: "zsa-pd-animal-eye"}, pic);
    svg("circle", {cx: 39, cy: 35, r: 2.6, class: "zsa-pd-animal-eye"}, pic);
    svg("path", {d: "M29 43h6l-3 3z", class: "zsa-pd-animal-eye"}, pic);
  }

  // ---- Family list: the whole tree as a table, for screen readers and for anyone who wants text ----
  function renderList() {
    const body = $("list-body");
    body.replaceChildren();
    state.c.people.forEach(p => {
      const tr = el("tr", {}, body);
      el("th", {scope: "row"}, tr, p.id);
      el("td", {}, tr, sexWord(p));
      el("td", {}, tr, traitWords(p));
      el("td", {}, tr, p.father ? p.father + ", " + p.mother : t(p.role === "married" ? "Married in" : "First couple"));
      el("td", {}, tr, partnerOf(p.id) || "");
      const g = el("td", {}, tr);
      if (state.locked[p.id]) g.append(genotypeNode(state.locked[p.id]));
      else if (state.step >= 2 && state.c.targets.indexOf(p.id) >= 0) g.textContent = "?";
    });
  }

  // ---- The task panel ----
  function renderTask() {
    const host = $("task");
    host.replaceChildren();
    const head = el("div", {class: "zsa-pd-taskhead"}, host);
    const titles = {1: "Step 1. Find the pattern", 2: "Step 2. Work out genotypes", 3: "Step 3. Predict the next child", 4: "Step 4. Claim, evidence and reasoning", 5: "Case closed"};
    el("p", {class: "zsa-eyebrow"}, head, state.step < 5 ? t("Step {step} of 4", {step: state.step}) : t("Results"));
    el("h2", {id: "zsa-pd-task-title", tabindex: "-1"}, head, t(titles[state.step]));
    ({1: stepPattern, 2: stepGenotypes, 3: stepPredict, 4: stepCer, 5: stepResults})[state.step](host);
  }
  function feedback(parent, fb) {
    if (!fb) return null;
    const box = el("div", {class: "zsa-pd-feedback zsa-pd-feedback--" + fb.kind + (state.reveal || reduced ? "" : " zsa-pd-pop")}, parent);
    el("span", {class: "zsa-pd-feedback-mark", "aria-hidden": "true"}, box, fb.kind === "good" ? "✓" : fb.kind === "retry" ? "↻" : "i");
    const text = el("div", {}, box);
    if (fb.node) text.append(fb.node); else (Array.isArray(fb.text) ? fb.text : [fb.text]).forEach(line => el("p", {}, text, line));
    return box;
  }
  function choiceCard(parent, name, value, checked, key, onChange) {
    const label = el("label", {class: "zsa-pd-choice"}, parent);
    const input = el("input", {type: "radio", name, value, "data-zsa-key": key}, label);
    input.checked = !!checked;
    input.addEventListener("change", () => { if (input.checked) onChange(value); });
    return label;
  }

  // Step 1
  function patternIcon(parent, p) {
    const pic = svg("svg", {viewBox: "0 0 64 40", class: "zsa-pd-pattern-icon", "aria-hidden": "true", focusable: "false"}, parent);
    const box = (x, y, filled, female) => female ? svg("circle", {cx: x, cy: y, r: 7, class: "zsa-pd-sym" + (filled ? " zsa-pd-sym--affected" : "")}, pic)
      : svg("rect", {x: x - 7, y: y - 7, width: 14, height: 14, class: "zsa-pd-sym" + (filled ? " zsa-pd-sym--affected" : "")}, pic);
    svg("line", {x1: 22, y1: 9, x2: 42, y2: 9, class: "zsa-pd-line zsa-pd-line--thin"}, pic);
    svg("line", {x1: 32, y1: 9, x2: 32, y2: 30, class: "zsa-pd-line zsa-pd-line--thin"}, pic);
    if (p === "AD") { box(15, 9, true); box(49, 9, false, true); box(32, 31, true, true); }
    if (p === "AR") { box(15, 9, false); box(49, 9, false, true); box(32, 31, true); }
    if (p === "XR") { box(15, 9, false); box(49, 9, false, true); box(32, 31, true); svg("text", {x: 52, y: 37, class: "zsa-pd-pattern-x"}, pic, "X"); }
  }
  function stepPattern(host) {
    el("p", {class: "zsa-pd-lead"}, host, t("Tap the family members who are the best clues. Then choose the pattern."));
    const pins = el("p", {class: "zsa-pd-pins"}, host);
    icon("pin", pins);
    el("span", {}, pins, state.pins.length ? t("Your clues: {list}", {list: listText(state.pins)}) : t("No clues pinned yet. Tap a family member in the tree."));
    const set = el("fieldset", {class: "zsa-pd-choices zsa-pd-patterns"}, host);
    el("legend", {}, set, t("Which pattern fits this family?"));
    model.PATTERNS.forEach(p => {
      const crossed = state.crossed.indexOf(p) >= 0;
      const label = choiceCard(set, "zsa-pd-pattern", p, state.choice === p, "pattern:" + p, value => {
        state.choice = value; state.fb1 = null; render();
      });
      if (state.solved1) label.querySelector("input").disabled = true;
      if (crossed) label.classList.add("zsa-pd-choice--crossed");
      patternIcon(label, p);
      const words = el("span", {class: "zsa-pd-choice-words"}, label);
      el("span", {}, words, patternName(p));
      if (crossed) el("span", {class: "zsa-pd-crossed-note"}, words, t("(you crossed this out)"));
    });
    const fb = feedback(host, state.fb1);
    if (fb && state.fb1.look) fb.setAttribute("data-look", state.fb1.look.join(" "));
    if (state.helper && !state.solved1) helper(host);
    const row = el("div", {class: "zsa-pd-row"}, host);
    if (!state.solved1) button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check1"}, row, checkPattern);
    else button(t("Next: genotypes"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next1"}, row, () => go(2));
  }
  const NOT_ALLOW = {
    AD: ["Autosomal dominant would not allow two parents without the trait to have a child with the trait."],
    AR: ["Autosomal recessive would not allow two parents with the trait to have a child without it.",
      "It would not allow a child with the trait if a parent who married in does not have it, because people who marry in are not carriers."],
    XR: ["X-linked recessive would not allow a daughter with the trait if her father does not have it.",
      "It would not allow a son without the trait if his mother has it.",
      "It would not allow a child with the trait if the mother married in and does not have it."]
  };
  function helper(host) {
    const box = el("section", {class: "zsa-pd-helper", "aria-labelledby": "zsa-pd-helper-title"}, host);
    el("h3", {id: "zsa-pd-helper-title"}, box, t("Rule out patterns"));
    el("p", {}, box, t("What would each pattern not allow? Cross out a pattern that the tree breaks."));
    const list = el("ul", {class: "zsa-pd-helper-list"}, box);
    model.PATTERNS.forEach(p => {
      const li = el("li", {}, list);
      el("strong", {}, li, patternName(p));
      NOT_ALLOW[p].forEach(line => el("p", {}, li, t(line)));
      const crossed = state.crossed.indexOf(p) >= 0;
      button(crossed ? t("Undo cross out") : t("Cross out"), crossed ? "undo" : "cross",
        {"aria-pressed": String(crossed), "data-zsa-key": "cross:" + p, "aria-label": (crossed ? t("Undo cross out") : t("Cross out")) + ": " + patternName(p)}, li, () => {
          if (crossed) state.crossed.splice(state.crossed.indexOf(p), 1); else state.crossed.push(p);
          render();
          announce(crossed ? t("You put {pattern} back.", {pattern: patternPhrase(p)}) : t("You crossed out {pattern}.", {pattern: patternPhrase(p)}));
        });
    });
  }
  const HINTS = {
    AD: {traitNeitherParent: "Two parents without the trait had a child with the trait. What does that tell you about the allele?"},
    AR: {noTraitBothParents: "Two parents with the trait had a child without it. Could two parents with a recessive trait do that?",
      traitMarriedParent: "A child has the trait, but one parent married into the family and does not have it. A recessive trait would need that parent to be a carrier. Carriers are rare."},
    XR: {daughterFather: "A daughter has the trait, but her father does not. A daughter gets one X from her father. Which X can he pass on?",
      sonMother: "A mother has the trait, but her son does not. A son gets his only X from his mother. Which X can she pass on?",
      noTraitBothParents: "Two parents with the trait had a daughter without it. A daughter gets one X from each parent. Which X can each one pass on?",
      traitMarriedParent: "A child has the trait, but a parent who married in does not. An X-linked trait would need a carrier to marry in. Carriers are rare."}
  };
  function checkPattern() {
    if (!state.pins.length) { state.fb1 = msg("info", () => t("Pin at least one clue first. Tap a family member in the tree.")); render(); announce(state.fb1.text); return; }
    if (!state.choice) { state.fb1 = msg("info", () => t("Choose a pattern.")); render(); announce(state.fb1.text); return; }
    state.tries1++;
    const r = model.judgePattern(state.c, state.choice, state.pins), choice = state.choice;
    state.look = [];
    if (!r.patternRight) {
      const miss = state.misses[choice] = (state.misses[choice] || 0) + 1;
      const a = r.against;
      if (miss >= 2) state.look = [a.child, a.father, a.mother];
      state.helper = true;
      state.fb1 = msg("retry", () => {
        const lines = [t("Not quite. The {pattern} pattern does not fit this family.", {pattern: patternPhrase(choice)}), t(HINTS[a.pattern][a.kind])];
        if (miss >= 2) lines.push(t("Look at {child} and the parents, {pair}.", {child: a.child, pair: and(a.father, a.mother)}));
        return lines;
      });
    } else if (r.uncovered.length) {
      state.helper = true;
      state.fb1 = msg("retry", () => {
        const lines = [t("Right pattern. Now pin a clue that rules out {pattern}.", {pattern: patternPhrase(r.uncovered[0])}), t(NOT_ALLOW[r.uncovered[0]][0])];
        if (r.nearMiss.length) lines.push(t("{list}: a parent in a clue family. Pin the child instead.", {list: listText(r.nearMiss)}));
        else if (r.extra.length) lines.push(t("Not clues: {list}. Tap a pin again to remove it.", {list: listText(r.extra)}));
        return lines;
      });
    } else {
      state.solved1 = true;
      const good = state.pins.filter(id => r.extra.indexOf(id) < 0);
      state.fb1 = msg("good", () => {
        const lines = [t("Solved. The trait is {pattern}.", {pattern: patternPhrase(state.c.pattern)}), t("Your clues {list} rule out the other two patterns.", {list: listText(good)})];
        if (r.extra.length) lines.push(t("{list} does not rule out a pattern, but your other clues do.", {list: listText(r.extra)}));
        if (state.c.pattern !== "AD") lines.push(t("Recessive traits have carriers. You can show the carriers you solve in the key."));
        return lines;
      });
    }
    render();
    announce((state.fb1.kind === "good" ? t("Correct.") + " " : "") + state.fb1.text.join(" "));
  }

  // Step 2
  function stepGenotypes(host) {
    const c = state.c, total = c.targets.length, solved = c.targets.filter(id => state.locked[id]).length;
    el("p", {class: "zsa-pd-lead"}, host, t("Tap a family member marked ?. Then choose their genotype."));
    el("p", {class: "zsa-pd-rule"}, host, t("Rule: People who marry into the family are not carriers unless they have the trait."));
    const progress = el("p", {class: "zsa-pd-progress"}, host);
    el("progress", {max: String(total), value: String(solved), "aria-hidden": "true"}, progress);
    el("span", {}, progress, t("{done} of {total} solved", {done: solved, total}));
    const quick = el("div", {class: "zsa-pd-targets", role: "group", "aria-label": t("Family members to solve")}, host);
    c.targets.forEach(id => {
      const b = el("button", {type: "button", class: "zsa-btn zsa-pd-target", "data-zsa-key": "target:" + id, "aria-pressed": String(state.selected === id)}, quick);
      el("span", {}, b, id);
      if (state.locked[id]) { b.append(" "); b.append(genotypeNode(state.locked[id])); icon("check", b); }
      else el("span", {class: "zsa-pd-target-q"}, b, " ?");
      b.addEventListener("click", () => activatePerson(id));
    });
    if (state.selected && !state.locked[state.selected]) {
      const p = byId(state.selected);
      const panel = el("section", {class: "zsa-pd-picker", "aria-labelledby": "zsa-pd-picker-title"}, host);
      el("h3", {id: "zsa-pd-picker-title"}, panel, t("{id}: {sex}, {trait}", {id: p.id, sex: sexWord(p), trait: traitWords(p)}));
      if (p.role === "married") el("p", {class: "zsa-pd-small"}, panel, t("{id} married into the family.", {id: p.id}));
      else if (!p.father) el("p", {class: "zsa-pd-small"}, panel, t("{id} is in the first couple. The rule about marrying in does not cover the first couple.", {id: p.id}));
      const set = el("fieldset", {class: "zsa-pd-genos"}, panel);
      el("legend", {}, set, t("Choose a genotype"));
      model.genotypeChoices(c.pattern, p.sex).forEach(g => {
        const wrong = (state.wrong[p.id] || []).indexOf(g) >= 0;
        const b = el("button", {type: "button", class: "zsa-btn zsa-pd-geno-btn" + (wrong ? " zsa-pd-geno-btn--wrong" : ""), "data-zsa-key": "geno:" + g,
          "aria-label": genotypeVisible(g) + (g === model.CANNOT_TELL ? "" : ": " + genotypeSpoken(g)) + (wrong ? ". " + t("Already tried.") : "")}, set);
        if (g === model.CANNOT_TELL) icon("question", b);
        b.append(genotypeNode(g));
        if (wrong) el("span", {class: "zsa-pd-tried", "aria-hidden": "true"}, b, "✗");
        b.addEventListener("click", () => chooseGenotype(p.id, g));
      });
      const row = el("div", {class: "zsa-pd-row"}, panel);
      button(t("Which clue helps here?"), "bulb", {"data-zsa-key": "hint2"}, row, () => {
        const r = state.c.reasons[p.id];
        state.hint = p.id; state.look = r.look.slice();
        state.fb2 = msg("info", () => hintText(p, r));
        render(); announce(state.fb2.text.join(" "));
      });
    }
    feedback(host, state.fb2);
    const row = el("div", {class: "zsa-pd-row"}, host);
    if (solved === total) button(t("Next: predict a child"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next2"}, row, () => go(3));
  }
  function hintText(p, r) {
    const lines = [];
    const look = listText(r.look);
    if (r.kind === "self") lines.push(t("Look at {id}'s own symbol. Which genotypes give this phenotype?", {id: p.id}));
    if (r.kind === "rule") lines.push(t("{id} married into the family. Use the rule: people who marry in are not carriers.", {id: p.id}));
    if (r.kind === "parents") lines.push(t("Look at the highlighted parents, {list}. Which alleles can each one pass on?", {list: look}));
    if (r.kind === "children") lines.push(t("Look at the highlighted children, {list}. Where did their alleles come from?", {list: look}));
    if (r.kind === "cannotTell") lines.push(r.look.length ? t("Look at the highlighted relatives, {list}. Does any of them settle the answer?", {list: look}) : t("No parents or children are shown. Does anything settle the answer?"));
    if (state.c.pattern === "XR" && (r.kind === "children" || r.kind === "parents")) lines.push(t(p.sex === "M" ? "A son gets his X from his mother." : "A daughter gets one X from each parent."));
    return lines;
  }
  function chooseGenotype(id, g) {
    const r = model.judgeGenotype(state.c, id, g);
    if (r.ok) {
      state.locked[id] = g; state.look = []; state.hint = null;
      const answer = state.c.answers[id], options = model.solve(state.c, state.c.pattern).sets[id];
      const next = state.c.targets.find(x => !state.locked[x]);
      state.selected = next || null;
      state.fb2 = msg("good", () => {
        const text = answer === model.CANNOT_TELL
          ? t("Right. You cannot tell. {options} both fit.", {options: options.map(genotypePlain).join(" " + t("and") + " ")})
          : t("Right. {id} is {genotype}.", {id, genotype: genotypePlain(g)});
        return next ? [text, t("Next up: {id}.", {id: next})] : [text, t("All genotypes solved.")];
      });
      render();
      announce(state.fb2.text.join(" "));
      return;
    }
    (state.wrong[id] = state.wrong[id] || []).push(g);
    state.fb2 = msg("retry", () => {
      const name = genotypePlain(g);
      const why = {
        canTell: () => t("You can tell. A relative settles it. Try Which clue helps here?"),
        phenotype: () => t("{genotype} does not match {id}'s symbol. Look at the shading.", {genotype: name, id}),
        notSure: () => t("{genotype} fits, but another genotype fits too. Can you be sure?", {genotype: name}),
        rule: () => t("{id} married into the family, so {id} is not a carrier.", {id}),
        family: () => t("{genotype} does not fit {id}'s family. Check the parents and children.", {genotype: name, id}),
        invalid: () => t("Choose one of the genotypes.")
      }[r.why]();
      return [t("Not quite."), why];
    });
    render();
    announce(state.fb2.text.join(" "));
  }

  // Step 3
  function predictionPeople() {
    const pr = state.c.prediction;
    const partner = {id: "new", isNew: true, sex: pr.partnerSex, affected: pr.partnerAffected, role: "married", gen: 0};
    const father = pr.father === "new" ? partner : byId(pr.father), mother = pr.mother === "new" ? partner : byId(pr.mother);
    return {pr, father, mother, partner};
  }
  // A name for a parent in step 3: the ID from the tree, or "the new partner".
  function who(p, capital) { return p.isNew ? t(capital ? "The new partner" : "the new partner") : p.id; }
  function stepPredict(host) {
    const {pr, father, mother} = predictionPeople(), c = state.c;
    if (pr.kind === "existing") el("p", {class: "zsa-pd-lead"}, host, t("{pair} plan to have another child.", {pair: and(who(father, true), who(mother))}));
    else {
      el("p", {class: "zsa-pd-lead"}, host, t("{member} has a child with a new partner who married into the family.", {member: pr.member}));
      el("p", {}, host, t(pr.partnerAffected ? "The new partner has the trait." : "The new partner does not have the trait."));
      el("p", {class: "zsa-pd-rule"}, host, t("Rule: People who marry into the family are not carriers unless they have the trait."));
    }
    drawCouple(host, father, mother, pr);
    const questions = c.pattern === "XR" ? [["boy", "If the child is a son, what is the chance he has the trait?"], ["girl", "If the child is a daughter, what is the chance she has the trait?"]]
      : [["any", "What is the chance this child has the trait?"]];
    questions.forEach(([key, question]) => {
      const set = el("fieldset", {class: "zsa-pd-choices zsa-pd-percents"}, host);
      el("legend", {}, set, t(question));
      model.PERCENTS.forEach(p => {
        const label = choiceCard(set, "zsa-pd-chance-" + key, String(p), state.picks[key] === p, "chance:" + key + ":" + p, () => { state.picks[key] = p; state.fb3 = null; render(); });
        if (state.solved3 || state.revealed) label.querySelector("input").disabled = true;
        pie(p, label);
        el("span", {class: "zsa-pd-choice-words"}, label, percentText(p));
      });
    });
    feedback(host, state.fb3);
    if (state.solved3 || state.revealed) punnett(host, father, mother, pr);
    const row = el("div", {class: "zsa-pd-row"}, host);
    if (!(state.solved3 || state.revealed)) button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check3"}, row, checkPredict);
    else button(t("Next: claim and evidence"), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next3"}, row, () => go(4));
  }
  function drawCouple(host, father, mother, pr) {
    const fig = el("figure", {class: "zsa-pd-couple"}, host);
    const xr = state.c.pattern === "XR";
    const pic = svg("svg", {viewBox: "0 0 360 250", class: "zsa-pd-couple-svg", role: "img", "aria-labelledby": "zsa-pd-couple-title"}, fig);
    svg("title", {id: "zsa-pd-couple-title"}, pic, t("{pair}, with a new child shown as a question mark.",
      {pair: and(who(father, true) + " (" + genotypeSpoken(pr.fatherGenotype) + ")", who(mother) + " (" + genotypeSpoken(pr.motherGenotype) + ")")}));
    const fx = 110, mx = 250, y = 60;
    svg("line", {x1: fx + HALF, y1: y, x2: mx - HALF, y2: y, class: "zsa-pd-line"}, pic);
    svg("line", {x1: 180, y1: y, x2: 180, y2: 150, class: "zsa-pd-line"}, pic);
    [[father, fx, pr.fatherGenotype], [mother, mx, pr.motherGenotype]].forEach(([p, x, g]) => {
      symbol(pic, p, x, y, {carrier: state.carriers && model.isCarrier(state.c.pattern, g)});
      svg("text", {x, y: y + 54, class: "zsa-pd-id", "text-anchor": "middle"}, pic, p.isNew ? t("New partner") : p.id);
      genotypeSvg(pic, g, x, y + 86, "zsa-pd-genolabel");
    });
    const kids = xr ? [[130, "M"], [230, "F"]] : [[180, null]];
    if (xr) svg("line", {x1: 130, y1: 150, x2: 230, y2: 150, class: "zsa-pd-line"}, pic);
    kids.forEach(([x, sex]) => {
      if (xr) svg("line", {x1: x, y1: 150, x2: x, y2: 172, class: "zsa-pd-line"}, pic);
      if (sex === "M") svg("rect", {x: x - 24, y: 172, width: 48, height: 48, class: "zsa-pd-sym zsa-pd-sym--unknown"}, pic);
      else if (sex === "F") svg("circle", {cx: x, cy: 196, r: 24, class: "zsa-pd-sym zsa-pd-sym--unknown"}, pic);
      else svg("path", {d: "M" + x + " 152l30 34-30 34-30-34z", class: "zsa-pd-sym zsa-pd-sym--unknown"}, pic);
      svg("text", {x, y: sex ? 206 : 197, class: "zsa-pd-unknown", "text-anchor": "middle"}, pic, "?");
    });
    const cap = el("figcaption", {class: "zsa-pd-small"}, fig);
    rich(cap, xr ? "Square: a son. Circle: a daughter. {father} is {fg}. {mother} is {mg}." : "Diamond: a son or a daughter. {father} is {fg}. {mother} is {mg}.",
      {father: who(father, true), mother: who(mother), fg: genotypeNode(pr.fatherGenotype), mg: genotypeNode(pr.motherGenotype)});
  }
  function checkPredict() {
    const pr = state.c.prediction, keys = state.c.pattern === "XR" ? ["boy", "girl"] : ["any"];
    if (keys.some(k => state.picks[k] === undefined)) { state.fb3 = msg("info", () => t(keys.length > 1 ? "Choose a chance for a son and for a daughter." : "Choose a chance.")); render(); announce(state.fb3.text); return; }
    state.tries3++;
    const right = keys.every(k => state.picks[k] === pr.chance[k]);
    const {father, mother} = predictionPeople();
    if (right) {
      state.solved3 = true;
      state.fb3 = msg("good", () => [t("Right. The Punnett square shows why.")]);
    } else if (state.tries3 < 2) {
      const wrongKeys = keys.filter(k => state.picks[k] !== pr.chance[k]);
      state.fb3 = msg("retry", () => {
        const lines = [t("Not quite.")];
        if (keys.length > 1) lines.push(t(wrongKeys.length === 2 ? "Check both answers." : wrongKeys[0] === "boy" ? "Check the son answer." : "Check the daughter answer."));
        lines.push(t("Start with the parents. {father} is {fg}. {mother} is {mg}. Which alleles can each pass on?",
          {father: who(father, true), mother: who(mother), fg: genotypePlain(pr.fatherGenotype), mg: genotypePlain(pr.motherGenotype)}));
        return lines;
      });
    } else {
      state.revealed = true;
      state.fb3 = msg("info", () => [t("Here is the answer. Study the Punnett square to see why.")]);
    }
    render();
    announce(state.fb3.text.join(" ") + (state.solved3 || state.revealed ? " " + explanation(pr) : ""));
  }
  function explanation(pr) {
    const boxes = pr.square.boxes;
    if (state.c.pattern !== "XR") return t("{n} of 4 boxes have the trait, so the chance is {p}.", {n: boxes.filter(b => b.affected).length, p: percentText(pr.chance.any)});
    const sons = boxes.filter(b => b.sex === "M"), daughters = boxes.filter(b => b.sex === "F");
    return t("Sons: {nb} of 2 son boxes have the trait ({pb}). Daughters: {ng} of 2 daughter boxes have the trait ({pg}).",
      {nb: sons.filter(b => b.affected).length, pb: percentText(pr.chance.boy), ng: daughters.filter(b => b.affected).length, pg: percentText(pr.chance.girl)});
  }
  function punnett(host, father, mother, pr) {
    const box = el("section", {class: "zsa-pd-punnett" + (reduced ? "" : " zsa-pd-pop"), "aria-labelledby": "zsa-pd-punnett-title"}, host);
    el("h3", {id: "zsa-pd-punnett-title"}, box, t("Punnett square"));
    const table = el("table", {class: "zsa-pd-square"}, box);
    const cap = el("caption", {class: "zsa-pd-small"}, table);
    rich(cap, "Columns: alleles from {father}. Rows: alleles from {mother}.", {father: who(father), mother: who(mother)});
    const head = el("tr", {}, el("thead", {}, table));
    el("td", {class: "zsa-pd-corner"}, head);
    pr.square.fatherGametes.forEach(g => { const th = el("th", {scope: "col"}, head); th.append(genotypeNode(g)); });
    const body = el("tbody", {}, table);
    pr.square.motherGametes.forEach((m, row) => {
      const tr = el("tr", {}, body);
      const th = el("th", {scope: "row"}, tr); th.append(genotypeNode(m));
      pr.square.fatherGametes.forEach((f, col) => {
        const b = pr.square.boxes[row * 2 + col];
        const td = el("td", {class: b.affected ? "zsa-pd-cell zsa-pd-cell--trait" : "zsa-pd-cell"}, tr);
        td.append(genotypeNode(b.genotype));
        const note = state.c.pattern === "XR" ? (b.sex === "M" ? (b.affected ? "son, has the trait" : "son, no trait") : (b.affected ? "daughter, has the trait" : model.isCarrier("XR", b.genotype) ? "daughter, carrier" : "daughter, no trait"))
          : (b.affected ? "has the trait" : state.c.pattern === "AR" && b.genotype === "Aa" ? "carrier" : "no trait");
        el("span", {class: "zsa-pd-cell-note"}, td, t(note));
      });
    });
    el("p", {class: "zsa-pd-explain"}, box, explanation(pr));
  }

  // Step 4: claim, evidence and reasoning from tappable frames
  const OBS = {traitNeitherParent: "has the trait, but neither parent has it", noTraitBothParents: "does not have the trait, but both parents have it",
    traitMarriedParent: "has the trait, but a parent who married in does not", daughterFather: "is a daughter with the trait, and her father does not have it",
    sonMother: "is a son without the trait, and his mother has it"};
  const RULE = {dominantNeedsParent: "two parents without the trait cannot pass on a dominant allele", recessiveParents: "two parents with a recessive trait can only pass on the recessive allele",
    marriedNotCarrier: "a family member who married in is not a carrier", daughterXFromFather: "a daughter gets one X from her father",
    sonXFromMother: "a son gets his only X from his mother"};
  function bank(parent, legendText, name, options, value, onPick) {
    const set = el("fieldset", {class: "zsa-pd-bank"}, parent);
    el("legend", {}, set, legendText);
    const wrap = el("div", {class: "zsa-pd-chips"}, set);
    options.forEach(([v, label]) => {
      const chip = el("label", {class: "zsa-pd-chip"}, wrap);
      const input = el("input", {type: "radio", name, value: v, "data-zsa-key": name + ":" + v}, chip);
      input.checked = value === v;
      input.addEventListener("change", () => { if (input.checked) onPick(v); });
      el("span", {}, chip, label);
    });
  }
  function blank(value) { return value === undefined ? "____" : value; }
  function cerSentences() {
    const cer = state.cer, out = {};
    out.claim = t("The trait is {pattern}.", {pattern: blank(cer.claim && patternPhrase(cer.claim))});
    [1, 2].forEach(n => {
      out["evidence" + n] = t("{person} {observation}.", {person: blank(cer["person" + n]), observation: blank(cer["obs" + n] && t(OBS[cer["obs" + n]]))});
      out["reasoning" + n] = t("This rules out {pattern} because {rule}.", {pattern: blank(cer["out" + n] && patternPhrase(cer["out" + n])), rule: blank(cer["rule" + n] && t(RULE[cer["rule" + n]]))});
    });
    return out;
  }
  function stepCer(host) {
    const cer = state.cer, s = cerSentences();
    el("p", {class: "zsa-pd-lead"}, host, t("Build your explanation. Tap words in each word bank to fill the blanks."));
    const set = v => { state.cerChecked = false; state.cerResult = null; state.cerAllRight = false; Object.assign(state.cer, v); render(); };
    const people = state.pins.length ? state.pins.slice() : [];
    state.c.people.filter(p => p.father && people.indexOf(p.id) < 0).forEach(p => people.push(p.id));
    const patterns = model.PATTERNS.map(p => [p, patternPhrase(p)]);
    const part = (title, sentence, result) => {
      const sec = el("section", {class: "zsa-pd-cer"}, host);
      const h = el("h3", {}, sec);
      el("span", {class: "zsa-pd-cer-tag"}, h, t(title));
      const p = el("p", {class: "zsa-pd-sentence"}, sec, sentence);
      if (result) {
        el("span", {class: "zsa-pd-cer-mark zsa-pd-cer-mark--" + (result.ok ? "good" : "retry"), "aria-hidden": "true"}, p, result.ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(result.ok ? "(correct)" : "(try again)"));
      }
      if (result && result.text) el("p", {class: "zsa-pd-cer-note"}, sec, result.text);
      return sec;
    };
    const res = state.cerResult || {};
    const claim = part("Claim", s.claim, res.claim);
    bank(claim, t("Word bank: pattern"), "zsa-pd-claim", patterns, cer.claim, v => set({claim: v}));
    [1, 2].forEach(n => {
      const ev = part(n === 1 ? "Evidence" : "Evidence 2 (optional)", s["evidence" + n], res["evidence" + n]);
      bank(ev, t("Word bank: family member"), "zsa-pd-person" + n, people.map(id => [id, id]), cer["person" + n], v => set({["person" + n]: v}));
      bank(ev, t("Word bank: what you see"), "zsa-pd-obs" + n, Object.keys(OBS).map(k => [k, t(OBS[k])]), cer["obs" + n], v => set({["obs" + n]: v}));
      const re = part(n === 1 ? "Reasoning" : "Reasoning 2 (optional)", s["reasoning" + n], res["reasoning" + n]);
      bank(re, t("Word bank: pattern it rules out"), "zsa-pd-out" + n, patterns, cer["out" + n], v => set({["out" + n]: v}));
      bank(re, t("Word bank: reason"), "zsa-pd-rule" + n, Object.keys(RULE).map(k => [k, t(RULE[k])]), cer["rule" + n], v => set({["rule" + n]: v}));
    });
    if (state.cerResult) feedback(host, state.cerResult.summary);
    const row = el("div", {class: "zsa-pd-row"}, host);
    button(t("Check"), "check", {class: "zsa-btn" + (state.cerChecked ? "" : " zsa-btn--primary"), "data-zsa-key": "check4"}, row, checkCer);
    if (state.cerChecked) button(t("Finish the case"), "flag", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "finish"}, row, () => go(5));
  }
  // Each sentence gets ok, a note, or no mark (null) when an earlier blank already explains the problem.
  function judgePair(n) {
    const cer = state.cer, person = cer["person" + n], obs = cer["obs" + n], out = cer["out" + n], rule = cer["rule" + n];
    if (!person && !obs && !out && !rule) return n === 2 ? null : {evidence: note(false, () => t("Fill in the evidence and the reasoning.")), reasoning: null};
    if (!person || !obs || !out || !rule) return {evidence: note(false, () => t("Fill every blank in this evidence and reasoning.")), reasoning: null};
    const r = model.judgeEvidence(state.c, person, obs, out, rule);
    if (r.ok) return {evidence: note(true), reasoning: note(true)};
    if (r.why === "observationFalse") return {evidence: note(false, () => t("That is not true for {person}. Look at {person} and the parents again.", {person})), reasoning: null};
    if (r.why === "truePattern") return {evidence: note(true), reasoning: note(false, () => t("You cannot rule out the pattern you found in step 1."))};
    if (r.why === "wrongRule") return {evidence: note(true), reasoning: note(false, () => t("Choose the reason that explains why {pattern} cannot make this family.", {pattern: patternPhrase(out)}))};
    return {evidence: note(true), reasoning: note(false, () => t("That fact does not rule out {pattern}. Choose the pattern it rules out.", {pattern: patternPhrase(out)}))};
  }
  function checkCer() {
    const res = {}, claim = state.cer.claim;
    res.claim = claim === state.c.pattern ? note(true) : note(false, () => claim ? t("Check your claim. Which pattern did you find in step 1?") : t("Choose a pattern for your claim."));
    [1, 2].forEach(n => {
      const r = judgePair(n);
      if (!r) return;
      res["evidence" + n] = r.evidence; res["reasoning" + n] = r.reasoning;
    });
    const all = Object.keys(res).every(k => res[k] === null || res[k].ok);
    res.summary = all ? msg("good", () => t("Strong explanation. Every sentence is supported by the tree."))
      : msg("retry", () => t("Some sentences need work. Read the notes, change a word, and check again."));
    state.cerResult = res; state.cerChecked = true; state.cerAllRight = all;
    render();
    announce(res.summary.text);
  }

  // Step 5: results and the data panel
  function dataRows() {
    const c = state.c, s = cerSentences(), pr = c.prediction, {father, mother} = predictionPeople();
    const rows = [
      [t("Activity"), t("Pedigree Detective")],
      [t("Case number (seed)"), String(c.seed)],
      [t("Level"), String(c.level)],
      [t("Family"), familyName()],
      [t("Trait"), traitName()],
      [t("Pattern"), patternPhrase(c.pattern)],
      [t("Key evidence"), state.pins.length ? listText(state.pins) : t("none")],
      [t("Genotypes"), c.targets.map(id => id + " " + genotypePlain(state.locked[id] || "?")).join("; ")],
      [t("Couple"), who(father, true) + " (" + genotypePlain(pr.fatherGenotype) + ") × " + who(mother) + " (" + genotypePlain(pr.motherGenotype) + ")"]
    ];
    if (c.pattern === "XR") {
      rows.push([t("Chance a son has the trait"), percentText(pr.chance.boy) + (state.picks.boy !== undefined ? " (" + t("you chose {p}", {p: percentText(state.picks.boy)}) + ")" : "")]);
      rows.push([t("Chance a daughter has the trait"), percentText(pr.chance.girl) + (state.picks.girl !== undefined ? " (" + t("you chose {p}", {p: percentText(state.picks.girl)}) + ")" : "")]);
    } else rows.push([t("Chance the child has the trait"), percentText(pr.chance.any) + (state.picks.any !== undefined ? " (" + t("you chose {p}", {p: percentText(state.picks.any)}) + ")" : "")]);
    rows.push([t("Claim"), s.claim], [t("Evidence"), s.evidence1], [t("Reasoning"), s.reasoning1]);
    if (state.cer.person2 || state.cer.obs2) rows.push([t("Evidence"), s.evidence2], [t("Reasoning"), s.reasoning2]);
    rows.push([t("Open this case"), i18n.url("https://activities.zornscience.org/pedigree-lab/" + "?seed=" + c.seed + "&level=" + c.level)]);
    return rows;
  }
  function stepResults(host) {
    const c = state.c;
    el("p", {class: "zsa-pd-lead"}, host, t("Great detective work on {family}.", {family: familyName().toLowerCase()}));
    const list = el("ul", {class: "zsa-pd-summary"}, host);
    const firstTry = c.targets.filter(id => !(state.wrong[id] || []).length).length;
    const items = [
      t("Pattern: {pattern} ({tries} {word})", {pattern: patternPhrase(c.pattern), tries: state.tries1, word: t(state.tries1 === 1 ? "try" : "tries")}),
      t("Genotypes: {n} of {total} right on the first try", {n: firstTry, total: c.targets.length}),
      t(state.solved3 ? "Prediction: solved" : "Prediction: shown after two tries"),
      t(!state.cerChecked ? "Claim, evidence and reasoning: changed since the last check" : state.cerAllRight ? "Claim, evidence and reasoning: all supported" : "Claim, evidence and reasoning: some sentences need work")
    ];
    items.forEach(text => { const li = el("li", {}, list); icon("check", li); el("span", {}, li, text); });
    const panel = el("section", {class: "zsa-pd-data", "aria-labelledby": "zsa-pd-data-title"}, host);
    el("h3", {id: "zsa-pd-data-title"}, panel, t("Copy my data"));
    el("p", {class: "zsa-pd-small"}, panel, t("Copy this summary and paste it into your worksheet or document."));
    const rows = dataRows();
    const table = el("table", {class: "zsa-pd-datatable", id: "zsa-pd-datatable"}, panel);
    const body = el("tbody", {}, table);
    rows.forEach(([k, v]) => { const tr = el("tr", {}, body); el("th", {scope: "row"}, tr, k); el("td", {}, tr, v); });
    const text = rows.map(r => r.join("\t")).join("\n");
    const row = el("div", {class: "zsa-pd-row"}, panel);
    const status = el("p", {class: "zsa-pd-copystatus", role: "status", "aria-live": "polite", id: "zsa-pd-copystatus"}, panel);
    button(t("Copy my data"), "copy", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "copy", id: "zsa-pd-copy"}, row, async () => {
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("no clipboard");
        await navigator.clipboard.writeText(text);
        status.textContent = t("Copied. Paste it into your worksheet or document.");
      } catch (error) {
        const range = document.createRange();
        range.selectNodeContents(table);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
        status.textContent = t("The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.");
      }
    });
    const more = el("div", {class: "zsa-pd-row"}, host);
    button(t("Try another case"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => {
      newCase(freshSeed(), state.level); render(); $("tree").scrollIntoView({block: "nearest", behavior: reduced ? "auto" : "smooth"});
      announce(t("New case at level {level}.", {level: state.level}));
      const first = root.querySelector('[data-zsa-key^="person:"]'); if (first) first.focus({preventScroll: true});
    });
    button(t("Change level"), "level", {"data-zsa-key": "changelevel"}, more, () => {
      const input = root.querySelector('[data-zsa-key="level:' + state.level + '"]');
      if (input) { input.focus(); input.scrollIntoView({block: "center", behavior: reduced ? "auto" : "smooth"}); }
      announce(t("Choose a level. A new case starts right away."));
    });
  }

  // ---- Links, language and start ----
  function setBackLink() {
    const back = $("back"), from = params.get("from");
    const lesson = "https://zornscience.org/science/biology/unit-10-heredity/pedigrees/";
    back.href = i18n.lang === "es" ? lesson.replace("zornscience.org/", "zornscience.org/es/") : lesson;
    if (!from) return;
    try {
      const url = new URL(from);
      if (url.protocol === "https:" && url.hostname === "zornscience.org" && !url.port && !url.username && !url.password) back.href = url.href;
    } catch (error) { /* Keep the default lesson link. */ }
  }
  $("carriers").addEventListener("click", () => {
    state.carriers = !state.carriers; render();
    announce(t(state.carriers ? "Solved carriers are half shaded." : "Carriers are hidden."));
  });
  i18n.onChange = () => {
    staticText.forEach(([node, source]) => { node.textContent = source.replace(source.trim(), t(source.trim())); });
    staticLabels.forEach(([element, attribute, source]) => element.setAttribute(attribute, t(source)));
    setBackLink();
    render();
    root.querySelectorAll("a[href]").forEach(a => {
      if (!a.closest(".zsa-languages") && !a.getAttribute("href").startsWith("#") && a.id !== "zsa-pd-back") a.href = i18n.url(a.href);
    });
  };
  const pinned = model.normalizeSeed(params.get("seed"));
  newCase(pinned === null ? freshSeed() : pinned, model.normalizeLevel(params.get("level")));
  setBackLink();
  render();
}());
