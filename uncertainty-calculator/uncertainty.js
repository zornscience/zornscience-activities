// Uncertainty Calculator: the page. The student picks a lab (or builds a formula), types each reading with its ±, and
// sees the answer with its own ±, where that ± comes from, every step and a line for the lab report.
// build() makes the cards of a lab once; update() reads them and redraws everything else, so typing never loses focus.
// The math is in model.js, the labs and tools in presets.js, the drawings in scene.js and the words in copy.js.
// Nothing is stored, sent or put in the address.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="uncertainty-calculator"]');
  if (!root) return;
  function ask(name) {
    var value;
    root.dispatchEvent(new CustomEvent(name, {detail: {receive: function (v) { value = v; }}}));
    return value;
  }
  var M = ask("zsa:request-model"), P = ask("zsa:request-presets"), S = ask("zsa:request-scene"), copy = ask("zsa:request-copy"), i18n = ask("zsa:request-i18n");
  if (!M || !P || !S || !copy) return;

  // The English of the page's own markup, kept so the language can change in place without losing what was typed.
  var staticText = [], staticAttrs = [];
  (function snapshot(el) {
    if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || el.hasAttribute("data-zsa-about")) return;
    Array.from(el.childNodes).forEach(function (child) {
      if (child.nodeType === 3 && child.textContent.trim()) staticText.push([child, child.textContent]);
      else if (child.nodeType === 1) snapshot(child);
    });
    ["aria-label", "placeholder", "title"].forEach(function (attr) { if (el.hasAttribute(attr)) staticAttrs.push([el, attr, el.getAttribute(attr)]); });
  }(root));
  if (i18n) i18n.configure(copy);
  function t(text, values) {
    if (i18n) return i18n.text(text, values || {});
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values && values[k] !== undefined ? values[k] : m; });
  }

  function $(id) { return document.getElementById("zsa-unc-" + id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function add(parent) { Array.prototype.slice.call(arguments, 1).forEach(function (c) { if (c) parent.append(c); }); return parent; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  function button(cls, text, onclick) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", onclick); return b; }
  function lower(text) { return text.charAt(0).toLowerCase() + text.slice(1); }
  var reduced = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : {matches: false};
  var TONES = 8, PM = "\u00b1";

  // ---- state ----
  var state = {lab: null, rule: "add", vars: [], formula: "", accepted: "", answerName: "", goalDone: false, weak: null};
  var works = {}, views = {}, current = null, dots = null, frame = 0, seed = 1;
  function copyVar(v) { return {id: v.id, name: v.name, named: false, value: v.value, u: v.u, mode: "unit", unit: v.unit, kind: v.kind || null, calc: v.calc || null, exact: !!v.exact}; }
  function fresh(lab) {
    return {lab: lab, rule: state.rule, vars: lab.vars.map(copyVar), formula: lab.formula, accepted: lab.accepted || "", answerName: "", goalDone: false, weak: null};
  }
  function own() { return state.lab.id === "own"; }
  function varName(v) { return (v.named ? v.name.trim() : t(v.name)) || t("Measurement {letter}", {letter: v.id}); }
  function tone(v) { return "zsa-unc-tone" + (state.vars.filter(function (w) { return !w.exact; }).indexOf(v) % TONES + 1); }

  // ---- reading what was typed ----
  var NUMBER_ERROR = {empty: "Type a number.", comma: "Write decimals with a point, like 1.5.", number: "Type a number, like 12.5 or 1.2e-3.", size: "That number is too big or too small."};
  function read(v) {
    var value = M.readNumber(v.value), u = v.exact ? {ok: true, value: 0, text: "0"} : M.readNumber(v.u), out = {v: v, missing: false};
    if (!value.ok) { out.error = NUMBER_ERROR[value.reason]; out.bad = "value"; return out; }
    if (!u.ok && u.reason === "empty") { u = {ok: true, value: 0, text: "0"}; out.missing = true; }
    if (!u.ok) { out.error = NUMBER_ERROR[u.reason]; out.bad = "u"; return out; }
    if (u.value < 0) { out.error = "A " + PM + " can't be negative."; out.bad = "u"; return out; }
    out.value = value.value; out.text = value.text;
    out.u = v.mode === "%" ? Math.abs(value.value) * u.value / 100 : u.value;
    out.places = decimals(value.text, out.u);
    out.unit = M.UNITS[v.unit] || {};
    out.k = 1; out.calcText = value.text; out.calcUnit = v.unit;
    if (v.calc && v.calc !== v.unit && M.UNITS[v.unit]) {
      var c = M.changeUnit(value.text, value.value, M.UNITS[v.unit], M.UNITS[v.calc]);
      out.k = c.k; out.calcText = c.text; out.calcUnit = v.calc; out.unit = M.UNITS[v.calc];
    }
    return out;
  }
  // Decimal places that show a reading and its ± without losing either.
  function decimals(text, u) {
    if (/e/i.test(text)) return null;
    var a = (text.split(".")[1] || "").length, b = 0;
    if (u > 0) b = Math.max(0, 1 - Math.floor(Math.log10(u) + 1e-9));
    if (u > 0 && Math.abs(Number(u.toFixed(Math.max(0, b - 1))) - u) < u * 1e-9) b = Math.max(0, b - 1);
    return Math.min(12, Math.max(a, b));
  }
  function show(x, places) {
    if (places === null || Math.abs(x) >= 1e7) { var d = M.display(x, 4); return d.power === null ? d.mantissa : d.mantissa + " \u00d7 10" + M.superscript(d.power); }
    return minus(M.plain(x, places));
  }
  function minus(s) { return s.replace(/-/g, "\u2212"); }

  // ---- formulas on the page ----
  var ORDER = {"+": 1, "-": 1, neg: 2, "*": 2, "/": 2, "^": 4};
  function level(n) { return ORDER[n.t] || 5; }
  function symbol(id) {
    var m = id.match(/^([A-Za-z])(\d+|t)$/);
    return m ? add(el("span", "zsa-unc-sym", m[1]), el("sub", "", m[2])) : el("span", "zsa-unc-sym", id);
  }
  function symbolText(id) { return id.replace(/^([A-Za-z])(\d)$/, function (m, a, d) { return a + "\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089".charAt(Number(d)); }); }
  // A formula as a stacked fraction. values: draw each measurement's number instead of its letter.
  function draw(n, values) {
    function part(c, need) {
      var d = draw(c, values);
      if (level(c) >= need) return d;
      return add(el("span", "zsa-unc-paren" + (d.querySelector(".zsa-unc-frac") || d.classList.contains("zsa-unc-frac") ? " zsa-unc-paren--tall" : "")), el("span", "", "("), d, el("span", "", ")"));
    }
    var out = el("span", "zsa-unc-m");
    if (n.t === "num") return add(out, n.text);
    if (n.t === "var") {
      var v = byId(n.id), chip = el("span", "zsa-unc-term " + (v && !v.exact ? tone(v) : "zsa-unc-toneexact"));
      if (values) { var s = values[n.id]; return add(chip, minus(/^-/.test(s) ? "(" + s + ")" : s)); }
      return add(chip, symbol(n.id));
    }
    if (n.t === "neg") return add(out, "\u2212", part(n.a, 3));
    if (n.t === "+" || n.t === "-") return add(out, part(n.a, 1), n.t === "+" ? " + " : " \u2212 ", part(n.b, n.t === "+" ? 1 : 2));
    if (n.t === "*") return add(out, part(n.a, 2), " \u00d7 ", part(n.b, 2));
    if (n.t === "/") return add(el("span", "zsa-unc-frac"), add(el("span", "zsa-unc-num"), draw(n.a, values)), add(el("span", "zsa-unc-den"), draw(n.b, values)));
    if (n.t === "^") return add(out, part(n.a, 5), add(el("sup"), draw(n.b, values)));
    if (n.name === "sqrt") return add(out, "\u221a", add(el("span", "zsa-unc-root"), draw(n.a, values)));
    return add(out, t(n.name) + "(", draw(n.a, values), ")");
  }
  // The same formula in one line, for the formula box and for screen readers.
  function line(n, values) {
    function part(c, need) { return level(c) >= need ? line(c, values) : "(" + line(c, values) + ")"; }
    switch (n.t) {
      case "num": return n.text;
      case "var": return values ? minus(values[n.id]) : symbolText(n.id);
      case "neg": return "\u2212" + part(n.a, 3);
      case "+": return part(n.a, 1) + " + " + part(n.b, 1);
      case "-": return part(n.a, 1) + " \u2212 " + part(n.b, 2);
      case "*": return part(n.a, 2) + " \u00d7 " + part(n.b, 3);
      case "/": return part(n.a, 2) + " \u00f7 " + part(n.b, 3);
      case "^": return part(n.a, 5) + (n.b.t === "num" && /^\d$/.test(n.b.text) ? M.superscript(n.b.v) : "^(" + line(n.b, values) + ")");
      default: return (n.name === "sqrt" ? "\u221a" : t(n.name)) + "(" + line(n.a, values) + ")";
    }
  }
  function byId(id) { return state.vars.filter(function (v) { return v.id === id; })[0]; }
  function math(tree, values, before) {
    var box = el("span", "zsa-unc-math");
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", (before ? before + " = " : "") + line(tree, values));
    if (before) add(box, el("span", "zsa-unc-m", before + " ="));
    return add(box, draw(tree, values));
  }

  // ---- lab picker ----
  function buildLabs() {
    var box = $("labs"), all = P.LABS.concat(P.OWN);
    // Same language: only the pressed one changes, so keyboard focus and the scroll position stay.
    if (box.lang === document.documentElement.lang && box.children.length === all.length) {
      all.forEach(function (lab, i) { box.children[i].setAttribute("aria-pressed", String(state.lab === lab)); });
      return;
    }
    clear(box).lang = document.documentElement.lang;
    P.LABS.concat(P.OWN).forEach(function (lab) {
      var b = button("zsa-unc-lab", undefined, function () { choose(lab); });
      b.id = "zsa-unc-lab-" + lab.id;
      add(b, S.picture(lab.icon, lab.icon === "flask" ? "M" : "", "zsa-unc-labart"), el("span", "", t(lab.name)));
      b.setAttribute("aria-pressed", String(state.lab === lab));
      box.append(b);
    });
  }
  function choose(lab) {
    if (state.lab === lab) return;
    works[state.lab.id] = state;
    var kept = works[lab.id];
    var rule = state.rule;
    state = kept || fresh(lab);
    state.rule = rule;
    build();
    say(t(lab.name) + ". " + t(lab.story));
  }

  // On a phone the labs are one row to swipe: bring the picked one into sight without moving the page.
  function showLab() {
    var box = $("labs"), b = $("lab-" + state.lab.id);
    if (box.scrollWidth > box.clientWidth) box.scrollLeft = b.offsetLeft - box.offsetLeft - (box.clientWidth - b.offsetWidth) / 2;
  }

  // ---- cards ----
  function build() {
    buildLabs();
    showLab();
    views = {};
    $("story").textContent = t(state.lab.story);
    $("formulabox").hidden = !own();
    $("namebox").hidden = !own();
    $("name").value = state.answerName;
    $("accepted").value = state.accepted;
    if (own()) { $("formula").value = state.formula; buildKeys(); }
    var box = clear($("cards")), exact = state.vars.filter(function (v) { return v.exact; });
    state.vars.filter(function (v) { return !v.exact; }).forEach(function (v) { box.append(card(v)); });
    if (exact.length) {
      var strip = el("div", "zsa-unc-exact");
      add(strip, el("p", "zsa-unc-exactnote", t("No " + PM + " needed: counted, or known far better than your readings.")));
      exact.forEach(function (v) { strip.append(exactField(v)); });
      box.append(strip);
    }
    var actions = clear($("inputactions"));
    if (own()) {
      var more = button("zsa-btn", "+ " + t("Add a measurement"), addVar);
      more.id = "zsa-unc-add";
      more.disabled = state.vars.length >= P.LETTERS.length;
      actions.append(more);
    } else {
      var change = button("zsa-unc-link", t("My formula is different"), makeOwn);
      change.id = "zsa-unc-makeown";
      actions.append(change);
    }
    update();
  }
  function field(cls, label, control) {
    var box = el("div", "zsa-unc-field " + (cls || "")), l = el("label", "", label);
    l.htmlFor = control.id;
    return add(box, l, control);
  }
  function input(id, value, oninput, mode) {
    var n = el("input");
    n.type = "text"; n.id = id; n.value = value; n.autocomplete = "off"; n.spellcheck = false;
    if (mode !== "text") n.inputMode = "decimal";
    n.addEventListener("input", function () { oninput(n.value); });
    return n;
  }
  function select(id, options, value, onchange) {
    var n = el("select");
    n.id = id;
    options.forEach(function (o) { var x = el("option", "", o[1]); x.value = o[0]; n.append(x); });
    n.value = value;
    n.addEventListener("change", function () { onchange(n.value); });
    return n;
  }
  function unitOptions(v) {
    var list = own() ? P.ALL_UNITS : P.UNITS_OF_KIND[v.kind] || [v.unit];
    if (list.indexOf(v.unit) < 0) list = list.concat(v.unit);
    return list.map(function (u) { return [u, u || t("no unit")]; });
  }
  function card(v) {
    var id = "zsa-unc-" + v.id, view = {}, box = el("div", "zsa-unc-card " + tone(v));
    box.setAttribute("role", "group");
    var head = el("div", "zsa-unc-cardhead"), badge = add(el("span", "zsa-unc-badge"), symbol(v.id));
    head.append(badge);
    if (own()) {
      var name = input(id + "-name", v.named ? v.name : t(v.name), function (x) { v.name = x; v.named = true; label(); update(); }, "text");
      name.maxLength = 30; name.className = "zsa-unc-name";
      view.name = name;
      head.append(name);
    } else head.append(el("h3", "zsa-unc-cardname", t(v.name)));
    if (own() && state.vars.length > 1) {
      var gone = button("zsa-unc-remove", "\u00d7", function () { removeVar(v); });
      view.remove = gone;
      head.append(gone);
    }
    var value = input(id + "-value", v.value, function (x) { v.value = x; update(); });
    var unit = select(id + "-unit", unitOptions(v), v.unit, function (x) {
      v.unit = x; v.kind = P.KIND_OF_UNIT[x] || null; v.tool = null;
      mode.options[0].textContent = x || PM;
      update();
    });
    var u = input(id + "-u", v.u, function (x) { v.u = x; v.tool = null; v.dragged = false; update(); });
    var mode = select(id + "-mode", [["unit", v.unit || PM], ["%", "%"]], v.mode, function (x) { changeMode(v, x); u.value = v.u; update(); });
    view.value = value; view.u = u; view.mode = mode; view.unit = unit; view.box = box;
    var fields = add(el("div", "zsa-unc-fields"),
      add(el("div", "zsa-unc-pair"), field("", t("Reading"), value), unit),
      add(el("div", "zsa-unc-pair zsa-unc-pairu"), field("", t("Could be off by " + PM), u), mode));
    view.strip = el("div", "zsa-unc-strip");
    view.note = el("p", "zsa-unc-cardnote");
    view.note.id = id + "-note";
    // The name is hidden text, not an aria-label, because the tool's picture has numbers on it.
    view.find = button("zsa-unc-find", t("Find my " + PM), function () { openTools(v); });
    view.findname = el("span", "zsa-sr-only");
    view.find.append(view.findname);
    view.art = el("span", "zsa-unc-findart");
    view.find.prepend(view.art);
    [value, u].forEach(function (n) { n.setAttribute("aria-describedby", view.note.id); });
    function label() {
      var n = varName(v);
      box.setAttribute("aria-label", n);
      if (view.name) view.name.setAttribute("aria-label", t("Name of measurement {letter}", {letter: v.id}));
      if (view.remove) view.remove.setAttribute("aria-label", t("Remove {name}", {name: n}));
      unit.setAttribute("aria-label", t("Unit of {name}", {name: n}));
      mode.setAttribute("aria-label", t("Give the " + PM + " of {name} in", {name: n}));
      view.findname.textContent = " " + n;
    }
    label();
    views[v.id] = view;
    return add(box, head, fields, view.strip, add(el("div", "zsa-unc-cardfoot"), view.note, view.find));
  }
  function exactField(v) {
    var id = "zsa-unc-" + v.id, value = input(id + "-value", v.value, function (x) { v.value = x; update(); }), box = field("zsa-unc-exactfield", "", value);
    var l = box.querySelector("label");
    add(l, symbol(v.id), " " + t(v.name));
    views[v.id] = {value: value, box: box, note: add(el("p", "zsa-unc-cardnote")), exact: true};
    return add(box, el("span", "zsa-unc-exactunit", v.unit), views[v.id].note);
  }
  // Between ± in the unit and ± in percent, keeping the size.
  function changeMode(v, to) {
    var r = read(v);
    v.mode = to;
    if (r.error || r.missing) return;
    if (to === "%") v.u = r.value === 0 ? "" : tidyNumber(r.u / Math.abs(r.value) * 100);
    else v.u = tidyNumber(r.u);
  }
  function tidyNumber(x) { return String(Number(x.toPrecision(3))); }

  // ---- build your own ----
  function buildKeys() {
    var box = clear($("keys"));
    function key(show, insert, name) {
      var b = button("zsa-unc-key", undefined, function () { insertText(insert); });
      if (typeof show === "string") b.textContent = show; else b.append(show);
      if (name) b.setAttribute("aria-label", typeof show === "string" && /^x/.test(show) ? show + " " + name : name); // letters that show are in the name
      box.append(b);
      return b;
    }
    state.vars.forEach(function (v) { key(symbol(v.id), v.id, v.id).classList.add(v.exact ? "zsa-unc-toneexact" : tone(v)); });
    [["+", "+", "plus"], ["\u2212", "\u2212", "minus"], ["\u00d7", "\u00d7", "times"], ["\u00f7", "\u00f7", "divided by"], ["(", "(", "open parenthesis"], [")", ")", "close parenthesis"], ["x\u00b2", "\u00b2", "squared"], ["\u221a", "\u221a(", "square root"], ["\u03c0", "\u03c0", "pi"]]
      .forEach(function (k) { key(k[0], k[1], t(k[2])); });
  }
  function insertText(text) {
    var box = $("formula"), a = box.selectionStart === null ? box.value.length : box.selectionStart, b = box.selectionEnd === null ? a : box.selectionEnd;
    box.value = box.value.slice(0, a) + text + box.value.slice(b);
    box.setSelectionRange(a + text.length, a + text.length);
    state.formula = box.value;
    update();
  }
  function addVar() {
    var letter = P.LETTERS.filter(function (l) { return !byId(l); })[0];
    if (!letter) return;
    state.vars.push({id: letter, name: "", named: true, value: "", u: "", mode: "unit", unit: "", kind: null, calc: null, exact: false});
    build();
    views[letter].name.focus();
  }
  function removeVar(v) {
    state.vars = state.vars.filter(function (w) { return w !== v; });
    build();
    $("add").focus();
    say(t("{name} removed.", {name: varName(v)}));
  }
  function makeOwn() {
    works[state.lab.id] = state;
    var from = state, tree = M.parse(from.formula, from.vars.map(function (v) { return v.id; })).tree;
    state = fresh(P.OWN);
    state.vars = from.vars.map(function (v) {
      var c = copyVar(v);
      c.value = v.value; c.u = v.exact ? "0" : v.u; c.mode = v.mode; c.exact = false; c.name = t(v.name); c.named = true;
      if (v.calc && v.calc !== v.unit) { var r = read(v); if (!r.error) { c.value = r.calcText; c.u = v.exact ? "0" : tidyNumber(r.u * r.k); c.mode = "unit"; c.unit = v.calc; } }
      return c;
    });
    state.formula = line(tree);
    state.answerName = t(from.lab.answer.name);
    state.accepted = from.accepted;
    build();
    $("formula").focus();
  }

  // ---- everything that follows from the numbers ----
  function update() {
    window.cancelAnimationFrame(frame);
    dots = null;
    var ids = state.vars.map(function (v) { return v.id; }), parsed = M.parse(state.formula, ids), problem = null;
    var readings = state.vars.map(read), byVar = {};
    readings.forEach(function (r) { byVar[r.v.id] = r; });
    var FORMULA_ERROR = {empty: "Write your formula, like {example}.", long: "That formula is too long.", parens: "Check your parentheses. Each ( needs a ).", missing: "Something is missing in your formula.",
      letter: "There is no measurement called {letter}.", symbol: "I can't read {symbol} in a formula.", comma: "Write decimals with a point, like 1.5."};
    if (!parsed.ok) problem = {formula: true, text: t(FORMULA_ERROR[parsed.reason], Object.assign({example: ids.length > 1 ? ids[0] + " \u00f7 " + ids[1] : ids[0]}, parsed.values))};
    var used = parsed.ok ? M.uses(parsed.tree) : {};
    readings.forEach(function (r) {
      if (r.error && used[r.v.id] && !problem) problem = {text: r.bad === "value" && !r.v.value.trim() ? t("Type a reading for {name} to see your answer.", {name: varName(r.v)}) : t("Check {name} to see your answer.", {name: varName(r.v)})};
    });
    var result = null;
    if (!problem) {
      result = M.solve({tree: parsed.tree, rule: state.rule, vars: readings.filter(function (r) { return !r.error; }).map(function (r) { return {id: r.v.id, value: r.value * r.k, u: r.u * r.k, unit: r.unit}; })});
      if (!result.ok) {
        var SOLVE_ERROR = {none: "Put a measurement in your formula.", units: "You can't add or subtract {a} and {b}.", scales: "Some temperatures are in °C and some are in K. Use the same one for all of them.", power: "A power has to be a plain number.", zero: "The formula divides by zero.", domain: "This formula has no answer for these numbers."};
        var words = {a: result.values.a || t("no unit"), b: result.values.b || t("no unit")};
        problem = {formula: own(), text: t(SOLVE_ERROR[result.reason], words)};
        result = null;
      }
    }
    current = {parsed: parsed, readings: readings, byVar: byVar, result: result, problem: problem, used: used};
    if (result && result.total > 0) current.report = M.report(result.value, result.total);
    $("formula-error").textContent = problem && problem.formula && own() ? problem.text : "";
    $("formula").setAttribute("aria-invalid", String(!!(problem && problem.formula)));
    drawCards(); drawAnswer(); drawPlot(); drawShare(); drawGoal(); drawSteps(); drawReport(); drawAccepted();
  }

  // The strips of all cards share one scale (percent of the reading), so a wide blur is a poor measurement at a glance.
  function span() {
    var top = 0;
    current.readings.forEach(function (r) { if (!r.error && r.value && !r.v.exact) top = Math.max(top, r.u / Math.abs(r.value) * 100); });
    top = Math.min(400, Math.max(0.1, top * 1.5));
    // The scale keeps its size when a better tool makes a blur smaller, so the change can be seen.
    if (!state.span || top > state.span || top < state.span / 15) state.span = top;
    return state.span;
  }
  var dragging = null;
  function drawCards() {
    var scale = dragging ? dragging.span : span();
    current.readings.forEach(function (r) {
      var view = views[r.v.id];
      if (!view) return;
      view.note.classList.toggle("zsa-unc-error", !!r.error);
      ["value", "u"].forEach(function (k) { if (view[k]) view[k].setAttribute("aria-invalid", String(!!r.error && r.bad === k)); });
      if (view.exact) { view.note.textContent = r.error ? t(r.error) : ""; return; }
      var unit = r.v.unit ? " " + r.v.unit : "";
      if (r.error) view.note.textContent = t(r.error);
      else if (own() && current.parsed.ok && !current.used[r.v.id]) view.note.textContent = t("Not in your formula yet.");
      else if (!(r.u > 0)) view.note.textContent = r.missing ? t("No " + PM + " yet, so this counts as exact.") : t("Exact: no " + PM + ".");
      else view.note.textContent = t("Between {low} and {high}", {low: show(r.value - r.u, r.places), high: show(r.value + r.u, r.places) + unit}) + (r.value ? " (" + PM + M.percentText(r.u / Math.abs(r.value) * 100) + "%)" : "");
      var match = matching(r);
      if (match) view.note.append(el("span", "zsa-unc-match", t("Write the reading as {reading}, to match your " + PM + ".", {reading: match})));
      var tool = toolFor(r.v);
      clear(view.art).append(S.picture(tool ? tool.art : r.v.kind ? P.TOOLS[r.v.kind][0].art : "other", tool && tool.show, "zsa-unc-minart"));
      drawStrip(view, r, scale);
    });
  }
  function toolFor(v) {
    if (!v.kind) return null;
    var r = read(v), picked = P.TOOLS[v.kind].filter(function (tool) { return tool.id === v.tool; })[0];
    if (picked) return picked;
    if (r.error) return null;
    return P.TOOLS[v.kind].filter(function (tool) {
      if (tool.unit === "%") return v.mode === "%" && Number(v.u) === Number(tool.u);
      return Math.abs(M.changeUnit(tool.u, Number(tool.u), M.UNITS[tool.unit], M.UNITS[v.unit]).value - r.u) < r.u * 1e-6;
    })[0] || null;
  }
  // 16.0 with \u00b10.05 should be written 16.00. Not after a drag, which is for trying things out.
  function matching(r) {
    if (r.error || r.missing || r.v.mode === "%" || r.v.dragged || !/^[-+\u2212]?\d*\.?\d*$/.test(r.v.value.trim())) return null;
    var have = (r.v.value.trim().split(".")[1] || "").length, need = (String(r.u).split(".")[1] || "").length;
    return need > have && need < 7 ? minus(M.plain(r.value, need)) : null;
  }
  // The reading as a dark line in a blur as wide as its ±. The round handle is a slider for the ±.
  function drawStrip(view, r, scale) {
    var usable = !r.error && r.value !== 0;
    view.strip.hidden = !usable;
    if (!usable) return;
    var w = Math.max(200, view.strip.clientWidth || 300), h = 46, mid = w / 2; // measured once it shows, since a hidden box has no width
    var pct = r.u / Math.abs(r.value) * 100, reach = mid - 24, half = Math.min(reach, pct / scale * reach), handle = view.handle, held = handle && document.activeElement === handle;
    if (!view.svg) {
      view.svg = S.svg("svg", {"class": "zsa-unc-stripart", role: "presentation", height: h});
      view.scale = S.svg("path", {"class": "zsa-unc-striptick"});
      view.blur = S.svg("rect", {y: 9, height: 22, rx: 11, "class": "zsa-unc-blur"});
      view.line = S.svg("path", {"class": "zsa-unc-stripline"});
      view.handle = handle = S.svg("g", {"class": "zsa-unc-handle", role: "slider", tabindex: "0"}, [S.svg("circle", {r: 22, "class": "zsa-unc-hit"}), S.svg("circle", {r: 10, "class": "zsa-unc-knob"}), S.svg("path", {d: "M-3.500 -3l-3 3 3 3M3.500 -3l3 3-3 3", "class": "zsa-unc-arrows"})]);
      add(view.svg, view.scale, view.blur, view.line, view.handle);
      view.strip.append(view.svg);
      hold(view, r.v);
    }
    view.svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    var d = "M2 38H" + (w - 2), i;
    for (i = -10; i <= 10; i++) d += "M" + (mid + i * reach / 10).toFixed(1) + " 38v" + (i % 5 ? -4 : -7);
    view.scale.setAttribute("d", d);
    view.blur.setAttribute("x", (mid - Math.max(1.5, half)).toFixed(1));
    view.blur.setAttribute("width", (2 * Math.max(1.5, half)).toFixed(1));
    view.line.setAttribute("d", "M" + mid.toFixed(1) + " 5V38");
    handle.setAttribute("transform", "translate(" + (mid + Math.max(14, half)).toFixed(1) + " 20)");
    var unit = r.v.unit ? " " + r.v.unit : "";
    handle.setAttribute("aria-label", t(PM + " of {name}", {name: varName(r.v)}));
    handle.setAttribute("aria-valuemin", "0");
    handle.setAttribute("aria-valuemax", String(Number((Math.abs(r.value) * Math.max(scale, pct) / 100).toPrecision(3))));
    handle.setAttribute("aria-valuenow", String(Number(r.u.toPrecision(6))));
    handle.setAttribute("aria-valuetext", PM + tidyNumber(r.u) + unit);
    view.geometry = {w: w, mid: mid, reach: reach};
    if (held && document.activeElement !== handle) handle.focus();
  }
  function setU(v, u) {
    v.mode = "unit"; v.u = u > 0 ? nice(u) : "0"; v.tool = null; v.dragged = true;
    views[v.id].mode.value = "unit"; views[v.id].u.value = v.u;
    update();
  }
  // One digit, or two when the first is 1: the way a ± is written.
  function nice(u) {
    var e = Math.floor(Math.log10(u) + 1e-9), lead = u / Math.pow(10, e);
    return M.plain(Number(u.toPrecision(lead < 1.95 ? 2 : 1)), Math.max(0, -e + (lead < 1.95 ? 1 : 0))).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  }
  function hold(view, v) {
    var g = view.handle;
    function toU(event) {
      var box = view.svg.getBoundingClientRect(), at = view.geometry, x = (event.clientX - box.left) / box.width * at.w - at.mid - dragging.off, r = read(v);
      var pct = Math.max(0, Math.min(1, x / at.reach)) * dragging.span;
      setU(v, Math.max(pct / 100, 1e-4) * Math.abs(r.value));
    }
    g.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      // off: where in the handle it was grabbed, so the blur doesn't jump.
      var box = view.svg.getBoundingClientRect(), at = view.geometry, scale = span();
      dragging = {span: scale, id: event.pointerId, off: (event.clientX - box.left) / box.width * at.w - at.mid - Math.min(at.reach, read(v).u / Math.abs(read(v).value) * 100 / scale * at.reach)};
      g.setPointerCapture(event.pointerId);
      g.focus();
      drawCards();
    });
    g.addEventListener("pointermove", function (event) { if (dragging && dragging.id === event.pointerId) toU(event); });
    function drop() { if (!dragging) return; dragging = null; drawCards(); sayAnswer(); }
    g.addEventListener("pointerup", drop);
    g.addEventListener("pointercancel", drop);
    g.addEventListener("keydown", function (event) {
      var r = read(v), key = event.key, up = key === "ArrowRight" || key === "ArrowUp", down = key === "ArrowLeft" || key === "ArrowDown", u = r.u;
      if (!up && !down && key !== "Home" && key !== "End" && key !== "PageUp" && key !== "PageDown") return;
      event.preventDefault();
      if (!(u > 0)) u = Math.abs(r.value) / 1000;
      var e = Math.pow(10, Math.floor(Math.log10(u) + 1e-9)), first = Math.round(u / e * 10) / 10;
      if (up) u = (Math.floor(first + 1e-9) + 1) * e;
      if (down) u = first <= 1 ? 0.9 * e : (Math.ceil(first - 1e-9) - 1) * e;
      if (key === "PageUp") u *= 2;
      if (key === "PageDown") u /= 2;
      if (key === "Home") u = 0;
      if (key === "End") u = Math.abs(r.value) * span() / 100;
      setU(v, Math.min(u, Math.abs(r.value) * 4));
      sayAnswer();
    });
  }

  // ---- the answer ----
  function answerUnit() {
    if (state.lab.answer.unit) return state.lab.answer.unit;
    return current.result ? M.unitText(current.result.unit) : "";
  }
  function answerSymbol() { return own() ? "" : state.lab.answer.symbol; }
  function withUnit(text) { var u = answerUnit(); return u === "%" ? text + "%" : u ? text + " " + u : text; }
  // "1.27 ± 0.04 g/mL", "(8.8 ± 0.2) × 10⁻⁵ mol", "88% ± 2%"
  function answerText() {
    var r = current.report, res = current.result;
    if (!res) return "";
    if (!r) { var d = M.display(res.value, 4); return withUnit(minus(d.mantissa) + (d.power === null ? "" : " \u00d7 10" + M.superscript(d.power))); }
    if (r.power !== null) return withUnit("(" + minus(r.value) + " " + PM + " " + r.u + ") \u00d7 10" + M.superscript(r.power));
    if (answerUnit() === "%") return minus(r.value) + "% " + PM + " " + r.u + "%";
    return withUnit(minus(r.value) + " " + PM + " " + r.u);
  }
  function atPlace(x) {
    var r = current.report;
    if (r.power !== null) return minus(M.plain(x / Math.pow(10, r.power), r.places)) + " \u00d7 10" + M.superscript(r.power);
    return minus(M.plain(x, r.places));
  }
  function drawAnswer() {
    var box = clear($("answer")), note = $("meaning"), pretty = clear($("pretty")), res = current.result;
    if (current.parsed.ok) pretty.append(math(current.parsed.tree, null, answerSymbol()));
    $("stage").classList.toggle("zsa-unc-stage--off", !res);
    $("repeat").disabled = !(res && res.safe && res.total > 0);
    $("repeat-note").textContent = "";
    if (!res) { box.append(el("span", "zsa-unc-waiting", current.problem.text)); note.textContent = ""; $("peek-text").textContent = current.problem.text; return; }
    var r = current.report;
    if (r) {
      var percent = answerUnit() === "%";
      add(box, r.power !== null ? "(" : null, el("span", "zsa-unc-best", minus(r.value) + (percent ? "%" : "")), el("span", "zsa-unc-pm", " " + PM + " "), el("span", "zsa-unc-u", r.u + (percent ? "%" : "")), r.power !== null ? ") \u00d7 10" + M.superscript(r.power) : null);
      if (answerUnit() && !percent) box.append(el("span", "zsa-unc-unit", " " + answerUnit()));
      note.textContent = t("The true value is probably between {low} and {high}.", {low: atPlace(r.low) + (percent ? "%" : ""), high: withUnit(atPlace(r.high))}) + (res.rough ? " " + t("One " + PM + " is very large, so this is a rough guide.") : "");
    } else {
      add(box, el("span", "zsa-unc-best", answerText()));
      if (!res.safe) {
        note.textContent = res.pinch ? t("I can't give a " + PM + ". The bottom of your formula is {value} " + PM + " {reach}, so it could be zero.", {value: shortNumber(res.pinch.value), reach: shortNumber(res.pinch.reach)}) : t("I can't give a " + PM + ". Within these ranges the formula has no answer.");
      } else note.textContent = res.terms.length ? t("With these numbers, your " + PM + "s don't move the answer.") : t("Add a " + PM + " to a measurement to see how sure this answer is.");
    }
    $("peek-text").textContent = answerText();
  }
  function shortNumber(x) { var d = M.display(x, 3); return minus(d.mantissa) + (d.power === null ? "" : " \u00d7 10" + M.superscript(d.power)); }

  // ---- the number line and the 300 labs ----
  function niceStep(x) { var e = Math.pow(10, Math.floor(Math.log10(x))), f = x / e; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * e; }
  function accepted() {
    if (!state.accepted.trim()) return null;
    var a = M.readNumber(state.accepted);
    return a.ok ? a.value : null;
  }
  function drawPlot() {
    var box = clear($("plot")), res = current.result, r = current.report;
    box.hidden = !r;
    if (!r) return;
    var w = Math.max(260, box.clientWidth || 560), h = 188, floor = 146, total = res.total, center = res.value, half = total * 1.75, a = accepted();
    if (a !== null && Math.abs(a - center) < total * 5) half = Math.max(half, Math.abs(a - center) * 1.2);
    var x = function (v) { return w / 2 + (v - center) / half * (w / 2 - 14); };
    var art = S.svg("svg", {viewBox: "0 0 " + w + " " + h, height: h, "class": "zsa-unc-plotart", role: "img"});
    art.setAttribute("aria-label", t("A number line with your answer, {answer}, and its range marked.", {answer: answerText()}));
    var glow = S.svg("linearGradient", {id: "zsa-unc-glow"}, [[0, 0.16], [0.5, 0.62], [1, 0.16]].map(function (s) { return S.svg("stop", {offset: s[0], "stop-color": "#22d3ee", "stop-opacity": s[1]}); }));
    var left = x(center - total), right = x(center + total);
    add(art, S.svg("defs", {}, [glow]),
      S.svg("rect", {x: left, y: 26, width: right - left, height: floor - 26, fill: "url(#zsa-unc-glow)"}),
      S.svg("path", {d: "M" + left + " 26V" + floor + "M" + right + " 26V" + floor, "class": "zsa-unc-edge"}),
      S.svg("path", {d: "M6 " + floor + "H" + (w - 6), "class": "zsa-unc-axis"}),
      S.svg("path", {d: "M" + x(center) + " 26V" + floor, "class": "zsa-unc-center"}));
    var step = niceStep(2 * half / (w < 420 ? 4 : 6)), places = Math.max(0, -Math.floor(Math.log10(step) + 1e-9)), first = Math.ceil((center - half) / step), last = Math.floor((center + half) / step), i;
    var power = r.power, unscale = power === null ? 1 : Math.pow(10, power);
    if (power !== null) places = Math.max(0, -Math.floor(Math.log10(step / unscale) + 1e-9));
    // With a very tiny ± the tick numbers get too big to count one by one, so the axis goes without them.
    var ticks = Math.abs(first) < 1e12 ? Math.min(20, last - first + 1) : 0, n;
    for (n = 0; n < ticks; n++) {
      i = first + n;
      var at = x(i * step);
      if (at < 20 || at > w - 20) continue;
      art.append(S.svg("path", {d: "M" + at + " " + floor + "v7", "class": "zsa-unc-axis"}), S.text(at, floor + 23, minus(M.plain(i * step / unscale, Math.min(8, places))), {"class": "zsa-unc-ticktext"}));
    }
    art.append(S.text(left, 17, "\u2212" + r.u, {"class": "zsa-unc-edgetext"}), S.text(right, 17, "+" + r.u, {"class": "zsa-unc-edgetext"}));
    if (power !== null) art.append(S.text(w - 6, floor + 40, "\u00d7 10" + M.superscript(power), {"class": "zsa-unc-ticktext", "text-anchor": "end"}));
    var layer = S.svg("g", {"class": "zsa-unc-dots"});
    art.append(layer);
    if (a !== null) {
      var ax = x(a), seen = ax > 8 && ax < w - 8;
      if (seen) art.append(S.svg("path", {d: "M" + ax + " 40V" + floor, "class": "zsa-unc-acceptedline"}), S.svg("path", {d: "M" + ax + " " + floor + "l-7 -12h14z", "class": "zsa-unc-acceptedmark"}), S.text(Math.max(46, Math.min(w - 46, ax)), floor + 38, t("accepted"), {"class": "zsa-unc-acceptedtext"}));
    }
    box.append(art);
    current.plot = {x: x, layer: layer, floor: floor, w: w, top: 34};
    if (dots) placeDots(true);
  }
  function runRepeat() {
    var res = current.result, p = current.plot;
    if (!res || !p) return;
    window.cancelAnimationFrame(frame);
    var values = M.repeat(res, 300, M.random(seed++ * 7919));
    var inside = values.filter(function (v) { return Math.abs(v - res.value) <= res.total * (1 + 1e-9); }).length;
    dots = values.map(function (v) { return {v: v, inside: Math.abs(v - res.value) <= res.total * (1 + 1e-9)}; });
    placeDots(reduced.matches);
    var note = t("{n} of {all} labs landed inside your " + PM + ".", {n: inside, all: values.length});
    $("repeat-note").textContent = note + " " + t("Each dot is one lab, with every reading off by a random amount inside its " + PM + ".");
    say(note);
  }
  function placeDots(still) {
    var p = current.plot, size = 6, columns = {}, most = 1;
    clear(p.layer);
    dots.forEach(function (d) {
      var c = Math.round(p.x(d.v) / size);
      d.c = c; d.row = columns[c] = (columns[c] || 0) + 1;
      most = Math.max(most, d.row);
    });
    var rise = Math.min(size, (p.floor - p.top) / most);
    dots.forEach(function (d) {
      d.y = p.floor - 4 - (d.row - 1) * rise;
      d.node = S.svg("circle", {cx: Math.max(4, Math.min(p.w - 4, d.c * size)), cy: still ? d.y : -10, r: 2.700, "class": d.inside ? "zsa-unc-dot" : "zsa-unc-dot zsa-unc-dot--out"});
      p.layer.append(d.node);
    });
    if (still) return;
    var start = null, mine = dots;
    function tick(now) {
      if (dots !== mine) return;
      if (start === null) start = now;
      var moving = false;
      mine.forEach(function (d, i) {
        var s = Math.max(0, Math.min(1, (now - start - i * 5) / 420));
        if (s < 1) moving = true;
        d.node.setAttribute("cy", (-10 + (d.y + 10) * s * s).toFixed(1));
      });
      if (moving) frame = window.requestAnimationFrame(tick);
    }
    frame = window.requestAnimationFrame(tick);
  }

  // ---- what makes the ± ----
  // Whole percents that add up to 100: the largest leftovers are the ones rounded up.
  function wholeShares(shares) {
    var out = shares.map(Math.floor), left = 100 - out.reduce(function (a, b) { return a + b; }, 0);
    shares.map(function (s, i) { return [s - Math.floor(s), i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, left).forEach(function (x) { out[x[1]] += 1; });
    // Readings that matter equally show the same number, even if the list then adds to 99.
    return shares.some(function (s, i) { return shares.some(function (o, j) { return Math.abs(s - o) < 1e-6 && out[i] !== out[j]; }); }) ? shares.map(Math.round) : out;
  }
  function drawShare() {
    var box = clear($("share")), note = $("share-note"), res = current.result;
    note.textContent = "";
    if (!current.report) { note.textContent = t("Your " + PM + "s will show here."); return; }
    var terms = res.terms.slice().sort(function (a, b) { return b.share - a.share; }), w = 300, at = 0;
    var bar = S.svg("svg", {viewBox: "0 0 300 18", preserveAspectRatio: "none", "class": "zsa-unc-bar", "aria-hidden": "true"});
    terms.forEach(function (term) {
      var size = term.share / 100 * w;
      bar.append(S.svg("rect", {x: at, y: 0, width: Math.max(0, size), height: 18, "class": tone(byId(term.id))}));
      at += size;
    });
    var list = el("ul", "zsa-unc-legend"), whole = wholeShares(terms.map(function (x) { return x.share; }));
    terms.forEach(function (term, i) {
      var v = byId(term.id);
      list.append(add(el("li", tone(v)), el("span", "zsa-unc-dotkey"), el("span", "zsa-unc-legendname", varName(v)), el("strong", "", (term.share > 0 && term.share < 1 ? "<1" : term.share > 99 && term.share < 100 ? ">99" : String(whole[i])) + "%")));
    });
    add(box, bar, list);
    if (terms.length < 2) return;
    if (terms.length > 2 && terms[0].share - terms[2].share < 0.5) note.textContent = t("Several readings matter most, equally.");
    else if (terms[0].share - terms[1].share < 0.5) note.textContent = t("{a} and {b} matter most, equally.", {a: varName(byId(terms[0].id)), b: varName(byId(terms[1].id))});
    else note.textContent = terms[0].share >= 60 ? t("{name} matters most. Improve that one first.", {name: varName(byId(terms[0].id))}) : t("{name} matters most, but not by much.", {name: varName(byId(terms[0].id))});
  }
  var RULE_NOTE = {add: "The simple rule: a safe, wide " + PM + ", as if every reading were off the wrong way at once.", square: "The college lab rule: readings are rarely all off the wrong way, so the " + PM + " is smaller."};
  function setRule(rule) {
    state.rule = rule;
    ["add", "square"].forEach(function (r) { $("rule-" + r).setAttribute("aria-pressed", String(r === rule)); });
    $("rule-note").textContent = t(RULE_NOTE[rule]);
    if (current) { update(); sayAnswer(); }
  }

  // ---- the challenge ----
  function drawGoal() {
    var box = clear($("goal")), goal = state.lab.goal, res = current.result;
    box.hidden = !goal || !res;
    if (!goal || !res) return;
    if (state.weak === null && current.report) state.weak = res.terms.filter(function (x) { return x.most; })[0].id;
    var ok = !!(res && res.safe && res.total > 0 && res.percent !== null && res.percent < goal);
    if (ok && !state.goalDone) { state.goalDone = true; }
    box.classList.toggle("zsa-unc-goal--done", state.goalDone);
    add(box, el("span", "zsa-unc-star", state.goalDone ? "\u2605" : "\u2606"));
    box.querySelector("span").setAttribute("aria-hidden", "true");
    if (state.goalDone) add(box, el("span", "", t("You got it under {goal}%. {name} was the one to fix.", {goal: goal, name: varName(byId(state.weak))})));
    else add(box, el("span", "", t(state.lab.tools > 1 ? "Try this: get your " + PM + " under {goal}%{now}. Press Find my " + PM + " and swap your tools." : "Try this: get your " + PM + " under {goal}%{now}. Press Find my " + PM + " and swap one tool.", {goal: goal, now: res && res.percent ? t(" (now {now}%)", {now: M.percentText(res.percent)}) : ""})));
  }

  // ---- steps ----
  // Decimal places for the steps: enough that the changes shown really add up to the total shown.
  function stepPlaces(res, least) {
    function at(x, p) { return Number(x.toFixed(Math.min(p, 20))); }
    if (state.rule !== "add") return least;
    for (var p = least; p < least + 3; p++) if (Math.abs(res.terms.reduce(function (sum, x) { return sum + at(x.size, p); }, 0) - at(res.total, p)) < 0.4 * Math.pow(10, -p)) return p;
    return least;
  }
  function drawSteps() {
    var list = clear($("steplist")), res = current.result, r = current.report;
    $("steps").hidden = !r;
    if (!r) return;
    var e = Math.floor(Math.log10(res.total) + 1e-9), places = stepPlaces(res, Math.max(0, 2 - e)), sym = answerSymbol() || t("answer"), values = {};
    current.readings.forEach(function (x) { values[x.v.id] = x.calcText; });
    function big(x) { return places > 10 || Math.abs(x) >= 1e7 ? shortBig(x) : minus(M.plain(x, places)); }
    function shortBig(x) { var need = Math.max(3, Math.min(10, Math.floor(Math.log10(Math.abs(x) || 1)) - e + 3)), d = M.display(x, need); return minus(d.mantissa) + (d.power === null ? "" : " \u00d7 10" + M.superscript(d.power)); }
    function small(x) {
      if (x === 0) return "0";
      if (places <= 10 && Number(M.plain(x, places)) >= 2 * Math.pow(10, -places)) return M.plain(x, places);
      return shortTwo(x);
    }
    function shortTwo(x) { var d = M.display(x, 2); return d.mantissa + (d.power === null ? "" : " \u00d7 10" + M.superscript(d.power)); }
    function step(title) { var li = el("li", "zsa-unc-step"); li.append(el("h3", "", title)); list.append(li); return li; }
    var tree = current.parsed.tree, one = step(t("Use your readings"));
    current.readings.forEach(function (x) {
      if (current.used[x.v.id] && !x.error && x.calcUnit !== x.v.unit) one.append(el("p", "zsa-unc-change", t("Change the unit first: {from} = {to}", {from: minus(x.text) + " " + x.v.unit, to: minus(x.calcText) + " " + x.calcUnit})));
    });
    res.changes.forEach(function (c) { one.append(el("p", "zsa-unc-change", t("Units have to match, so {from} is changed to {to}.", {from: c[0], to: c[1]}))); });
    one.append(add(el("p", "zsa-unc-work"), math(tree, values, answerSymbol()), el("span", "zsa-unc-equals", " = " + withUnit(big(res.value)))));

    var two = step(t("Change one reading at a time")), rows = el("ul", "zsa-unc-rows");
    two.append(el("p", "", t("Try the lowest and highest each reading could be. How far does the answer move?")));
    res.terms.forEach(function (term) {
      var x = current.byVar[term.id], v = x.v, row = el("li", "zsa-unc-row " + tone(v)), unit = v.unit ? "\u00a0" + v.unit : "";
      add(row, add(el("span", "zsa-unc-badge"), symbol(v.id)),
        add(el("span", "zsa-unc-rowtext"), el("strong", "", varName(v)), " ", el("span", "", t("{low} to {high}", {low: show(x.value - x.u, x.places), high: show(x.value + x.u, x.places) + unit}))),
        el("span", "zsa-unc-soft zsa-unc-rowanswer", t("Answer: {low} to {high}", {low: big(term.low), high: big(term.high)})),
        el("span", "zsa-unc-move", PM + small(term.size)));
      rows.append(row);
      if (term.uses > 1) row.append(el("span", "zsa-unc-soft zsa-unc-rownote", t("It is in the formula more than once, so every place changes together.")));
      if (term.turn) row.append(el("span", "zsa-unc-soft zsa-unc-rownote", t("Both ends move the answer the same way, so the bigger move counts.")));
    });
    add(two, rows, el("p", "zsa-unc-soft", t("Each " + PM + " is half the distance between the two answers.")));

    var three = step(state.rule === "add" ? t("Add the changes") : t("Combine with the square rule")), sizes = res.terms.map(function (x) { return small(x.size); }), total = small(res.total), sum;
    if (sizes.length === 1) sum = t("Only one reading has a " + PM + ", so its change is the total: {total}", {total: PM + total});
    else if (state.rule === "add") sum = sizes.join(" + ") + " = " + total;
    else sum = "\u221a(" + sizes.map(function (s) { return /10/.test(s) && /\u00d7/.test(s) ? "(" + s + ")\u00b2" : s + "\u00b2"; }).join(" + ") + ") = " + total;
    three.append(el("p", "zsa-unc-work", sum));
    var quick = M.shortcut(tree);
    // One reading needs no shortcut, unless a power makes its percent count more than once.
    if (quick && (res.terms.length > 1 || quick.kind !== "plain" && res.terms.some(function (x) { return Math.abs(Math.abs(quick.powers[x.id]) - 1) > 1e-9; }))) three.append(shortcutBox(quick, res, small, total, big));

    var four = step(t("Round for your report"));
    four.append(el("p", "", r.digits === 2 ? t("A " + PM + " that starts with 1 keeps 2 digits: {from} becomes {to}.", {from: total, to: roundedU()}) : t("Keep 1 digit in the " + PM + ": {from} becomes {to}.", {from: total, to: roundedU()})));
    four.append(el("p", "", t("Then round the answer to the same place: {from} becomes {to}.", {from: big(res.value), to: atPlace(r.v)})));
    four.append(el("p", "zsa-unc-work zsa-unc-final", (answerSymbol() ? sym + " = " : "") + answerText()));
    function roundedU() { return r.power === null ? r.u : r.u + " \u00d7 10" + M.superscript(r.power); }
  }
  function shortcutBox(quick, res, small, total, big) {
    var box = el("div", "zsa-unc-shortcut");
    if (quick.kind === "plain") return add(box, el("p", "", t("Shortcut: a formula with only + and \u2212 combines the " + PM + "s as they are.")));
    if (res.terms.some(function (x) { return x.percent === null; }) || !res.value) return null;
    var parts = res.terms.map(function (x) {
      var p = Math.abs(quick.powers[x.id]), text = M.percentText(x.percent) + "%";
      return Math.abs(p - 1) < 1e-9 ? text : t("{n} times", {n: p === 0.5 ? "\u00bd" : String(Number(p.toPrecision(3)))}) + " " + text;
    });
    var joined = state.rule === "add" || parts.length === 1 ? parts.join(" + ") : "\u221a(" + parts.map(function (p) { return "(" + p + ")\u00b2"; }).join(" + ") + ")";
    add(box, el("p", "", t("Shortcut: with only \u00d7, \u00f7 and powers, combine the percents.")), el("p", "zsa-unc-work", joined + " \u2248 " + M.percentText(res.percent) + "%"),
      el("p", "", t("{percent} of {value} is about {total}.", {percent: M.percentText(res.percent) + "%", value: big(Math.abs(res.value)), total: total})));
    var powers = res.terms.map(function (x) { return Math.abs(quick.powers[x.id]); }).filter(function (n) { return Math.abs(n - 1) > 1e-9; });
    if (powers.length) box.append(el("p", "zsa-unc-soft", powers.every(function (n) { return n === 2; }) ? t("A squared reading counts twice, because it is multiplied by itself.") : t("The power tells how many times a reading's percent counts.")));
    return box;
  }

  // ---- the lab report ----
  function reportLines() {
    var res = current.result, r = current.report;
    if (!r) return null;
    var first = !own() ? t(state.lab.answer.says, {answer: answerText()}) : state.answerName.trim() ? state.answerName.trim() + " = " + answerText() : t("My answer is {answer}", {answer: answerText()});
    var lines = [first + (res.percent !== null && answerUnit() !== "%" ? " (" + PM + M.percentText(res.percent) + "%)." : ".")];
    var top = res.terms.filter(function (x) { return x.most; });
    if (res.terms.length > 1 && top.length === 1) lines.push(t("The biggest source of uncertainty was this reading: {name}.", {name: lower(varName(byId(top[0].id)))}));
    lines.push(res.terms.length < 2 ? t("I changed the reading by its " + PM + " to see how far the answer moved.") : state.rule === "add" ? t("I changed each reading by its " + PM + ", one at a time, and added the changes.") : t("I changed each reading by its " + PM + ", one at a time, and combined the changes with the square rule."));
    return lines;
  }
  function drawReport() {
    var box = clear($("reporttext")), lines = reportLines();
    $("report").hidden = !lines;
    $("copied").textContent = "";
    if (lines) lines.forEach(function (x, i) { box.append(el("p", i ? "" : "zsa-unc-lead", x)); });
  }
  function drawAccepted() {
    var box = clear($("accepted-note")), a = M.readNumber(state.accepted), r = current.report, res = current.result;
    $("accepted-unit").textContent = answerUnit();
    $("accepted").setAttribute("aria-invalid", String(!!state.accepted.trim() && !a.ok));
    if (!r) return;
    if (!state.accepted.trim()) { box.append(el("p", "zsa-unc-soft", t("Type the value from a book or your teacher to compare."))); return; }
    if (!a.ok) { box.append(el("p", "zsa-unc-error", t(NUMBER_ERROR[a.reason]))); return; }
    var slack = Math.pow(10, r.place) * 1e-6, inside = a.value >= r.low - slack && a.value <= r.high + slack, words = {value: minus(state.accepted.trim()), low: atPlace(r.low) + (answerUnit() === "%" ? "%" : ""), high: atPlace(r.high) + (answerUnit() === "%" ? "%" : "")};
    var preset = !own() && state.accepted === state.lab.accepted && state.lab.acceptedNote;
    if (preset) box.append(el("p", "zsa-unc-soft", t("{value} is the value for {what}.", {value: words.value, what: t(state.lab.acceptedNote)})));
    box.append(add(el("p", "zsa-unc-verdict " + (inside ? "zsa-unc-verdict--in" : "zsa-unc-verdict--out")), el("strong", "", inside ? "\u2713 " + t("It agrees.") : t("It doesn't agree.")), " ",
      inside ? t("{value} is inside your range, {low} to {high}.", words) : t("{value} is outside your range, {low} to {high}. Your " + PM + "s can't explain the gap, so look for something else that was off.", words)));
    if (a.value !== 0) box.append(el("p", "zsa-unc-soft", t("Percent error: {n}%", {n: M.percentText(Math.abs(res.value - a.value) / Math.abs(a.value) * 100)})));
  }
  function copyReport() {
    var lines = reportLines();
    if (!lines) return;
    var text = lines.join(" "), note = $("copied");
    function select() {
      var range = document.createRange(), s = window.getSelection();
      range.selectNodeContents($("reporttext")); s.removeAllRanges(); s.addRange(range);
      note.textContent = t("The text is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.");
    }
    if (!navigator.clipboard || !navigator.clipboard.writeText) { select(); return; }
    navigator.clipboard.writeText(text).then(function () { note.textContent = t("Copied. Paste it into your lab report."); }, select);
  }

  // ---- Find my ± ----
  var toolVar = null;
  function openTools(v) {
    toolVar = v;
    var box = clear($("toolbody")), name = varName(v), r = read(v);
    $("tools-title").textContent = t("Find my " + PM) + ": " + name;
    if (v.kind) {
      box.append(el("p", "", t("What did you measure it with?")));
      var grid = el("div", "zsa-unc-tools" + (P.TOOLS[v.kind].length % 3 === 1 || P.TOOLS[v.kind].length === 2 ? " zsa-unc-tools--two" : ""));
      P.TOOLS[v.kind].forEach(function (tool) {
        var u = tool.unit === "%" ? tool.u : tidyNumber(M.changeUnit(tool.u, Number(tool.u), M.UNITS[tool.unit], M.UNITS[v.unit]).value), unit = tool.unit === "%" ? "%" : v.unit;
        var small = tool.max && !r.error && M.changeUnit("1", r.value, M.UNITS[v.unit], M.UNITS[tool.unit]).value > tool.max * (1 + 1e-9);
        var other = tool.only && !r.error && Math.abs(M.changeUnit("1", r.value, M.UNITS[v.unit], M.UNITS[tool.unit]).value - tool.only) > tool.only * 0.005, no = small || other;
        var b = button("zsa-unc-tool", undefined, function () { if (!no) useU(u, tool.unit === "%" ? "%" : "unit", tool.id); });
        if (no) b.setAttribute("aria-disabled", "true");
        add(b, S.picture(tool.art, tool.show, "zsa-unc-art"), add(el("span", "zsa-unc-tooltext"), el("strong", "", t(tool.name)), el("span", "zsa-unc-toolu", PM + u + (unit === "%" ? "%" : " " + unit)),
          el("span", "zsa-unc-toolwhy", small ? t("Too small for {value}.", {value: r.text + " " + v.unit}) : other ? t("Only measures {value}.", {value: tool.only + " " + tool.unit}) : t(P.WHY[tool.why], {mark: tool.mark || "", u: tool.u + " " + tool.unit}))));
        grid.append(b);
      });
      box.append(grid);
    }
    // Any other tool: marks or a display, and the smallest step.
    var finder = el("div", "zsa-unc-finder"), kind = "marks", out = el("p", "zsa-unc-finderout"), use;
    var switcher = el("div", "zsa-unc-switch zsa-unc-switch--light");
    switcher.setAttribute("role", "group"); switcher.setAttribute("aria-label", t("What does it look like?"));
    var buttons = [["marks", "It has marks"], ["digital", "It has a display"]].map(function (k) {
      var b = button("", t(k[1]), function () { kind = k[0]; find(); });
      b.setAttribute("data-kind", k[0]); switcher.append(b);
      return b;
    });
    var smallest = input("zsa-unc-smallest", "", function () { find(); }), label = field("", "", smallest);
    use = button("zsa-btn zsa-btn--primary", "", function () { var s = M.readNumber(smallest.value); useU(tidyNumber(kind === "marks" ? s.value / 2 : s.value), "unit"); });
    function find() {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-kind") === kind)); });
      label.querySelector("label").textContent = (kind === "marks" ? t("From one mark to the next") : t("Smallest step on the display")) + (v.unit ? " (" + v.unit + ")" : "");
      var s = M.readNumber(smallest.value), good = s.ok && s.value > 0;
      out.textContent = kind === "marks" ? t("Use half of the smallest mark.") : t("Use 1 in the last digit.");
      if (smallest.value.trim() && !good) out.textContent = t(s.ok ? "Type a number above zero." : NUMBER_ERROR[s.reason]);
      use.hidden = !good;
      if (good) use.textContent = t("Use {u}", {u: PM + tidyNumber(kind === "marks" ? s.value / 2 : s.value) + (v.unit ? " " + v.unit : "")});
    }
    add(finder, el("h3", "", v.kind ? t("Another tool") : t("About your tool")), switcher, label, out, use);
    find();
    box.append(finder);
    $("tools").showModal();
    $("tools-close").focus();
  }
  function useU(u, mode, tool) {
    var v = toolVar, view = views[v.id];
    v.u = u; v.mode = mode; v.tool = tool || null; v.dragged = false;
    view.u.value = u; view.mode.value = mode;
    $("tools").close();
    update();
    sayAnswer();
  }

  // ---- wiring ----
  function say(text) { $("live").textContent = text; }
  function sayAnswer() { if (current.result) say(t("Your answer: {answer}", {answer: answerText()})); }
  $("formula").addEventListener("input", function () { state.formula = $("formula").value; update(); });
  $("name").addEventListener("input", function () { state.answerName = $("name").value; drawReport(); });
  $("accepted").addEventListener("input", function () { state.accepted = $("accepted").value; drawPlot(); drawAccepted(); });
  $("repeat").addEventListener("click", runRepeat);
  $("copy").addEventListener("click", copyReport);
  $("rule-add").addEventListener("click", function () { setRule("add"); });
  $("rule-square").addEventListener("click", function () { setRule("square"); });
  $("reset").addEventListener("click", function () {
    delete works[state.lab.id];
    state = fresh(state.lab);
    build();
    say(t("The example numbers are back."));
  });
  $("tools-close").addEventListener("click", function () { $("tools").close(); });
  $("tools").addEventListener("close", function () { if (toolVar && views[toolVar.id]) views[toolVar.id].find.focus(); });
  // A change of field is a good moment to read the new answer out; every key press would be too much.
  $("cards").addEventListener("change", sayAnswer);
  $("formula").addEventListener("change", sayAnswer);
  $("peek").addEventListener("click", function (event) {
    event.preventDefault();
    $("stage").scrollIntoView({behavior: reduced.matches ? "auto" : "smooth", block: "start"});
    $("stage").focus({preventScroll: true});
  });
  if (typeof ResizeObserver !== "undefined") {
    var width = 0;
    new ResizeObserver(function () {
      var w = root.clientWidth;
      if (w === width || !current) return;
      width = w; drawCards(); drawPlot();
    }).observe(root);
  }
  if (i18n) i18n.onChange = function () {
    staticText.forEach(function (s) { var trimmed = s[1].trim(); s[0].textContent = s[1].replace(trimmed, t(trimmed)); });
    staticAttrs.forEach(function (a) { a[0].setAttribute(a[1], t(a[2])); });
    if ($("tools").open) $("tools").close();
    setRule(state.rule);
    build();
  };
  // ?lab=gravity opens that lab, so a lesson can link straight to it.
  var asked = new URLSearchParams(location.search).get("lab");
  state = fresh(P.LABS.concat(P.OWN).filter(function (l) { return l.id === asked; })[0] || P.LABS[0]);
  build();
  setRule("add");
}());
