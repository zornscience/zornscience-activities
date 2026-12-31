(function () {
  "use strict";
  // The math of the Uncertainty Calculator, with no page code, so it runs in Node for the tests.
  //
  // Method. The best answer is the formula at the measured values. Then each measurement is changed alone to the top and
  // the bottom of its range (value + uncertainty, value - uncertainty) and the formula is worked out again: half of the
  // distance between the two answers is how far that measurement moves the answer (its "change"). This is the usual
  // propagation of uncertainty (partial derivative times uncertainty) done with numbers a student can check, and it is
  // right for any formula, also when a measurement is in the formula twice. The changes are combined by adding them
  // (rule "add") or as the square root of the sum of their squares (rule "square").
  //
  // A student's formula is read by parse() into a small tree and worked out by walk(). It is never run as code.

  var MAX_LENGTH = 160, MAX_NODES = 120, MAX_DEPTH = 24;

  // ---- numbers as typed ----
  var SUPER = {"\u2070": "0", "\u00b9": "1", "\u00b2": "2", "\u00b3": "3", "\u2074": "4", "\u2075": "5", "\u2076": "6", "\u2077": "7", "\u2078": "8", "\u2079": "9", "\u207b": "-"};
  var SUB = {"\u2080": "0", "\u2081": "1", "\u2082": "2", "\u2083": "3", "\u2084": "4", "\u2085": "5", "\u2086": "6", "\u2087": "7", "\u2088": "8", "\u2089": "9"};
  function plainMinus(text) { return text.replace(/[\u2212\u2010-\u2015\ufe63\uff0d]/g, "-"); }
  // Returns {ok, value, text} (text is the plain number, "1.20e-3" for scientific notation) or {ok: false, reason}.
  function readNumber(raw) {
    var s = plainMinus(String(raw === undefined || raw === null ? "" : raw)).replace(/\s+/g, "");
    if (!s) return {ok: false, reason: "empty"};
    s = s.replace(/[\u00d7xX*\u00b7]10\^?\(?([+-]?\d+)\)?$/, "e$1")
      .replace(/[\u00d7xX*\u00b7]10([\u207b\u2070\u00b9\u00b2\u00b3\u2074-\u2079]+)$/, function (m, p) { return "e" + p.replace(/./g, function (c) { return SUPER[c]; }); });
    if (/,/.test(s)) return {ok: false, reason: "comma"};
    if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d{1,3})?$/.test(s)) return {ok: false, reason: "number"};
    var value = Number(s);
    if (!isFinite(value) || Math.abs(value) > 1e60 || (value !== 0 && Math.abs(value) < 1e-60)) return {ok: false, reason: "size"};
    return {ok: true, value: value, text: s.replace(/^\+/, "")};
  }
  // Every digit written, zeros at the end included (16.0 has 3): enough digits to repeat the number in another unit.
  function digits(text) {
    var d = String(text).replace(/[eE].*$/, "").replace(/[^\d]/g, "").replace(/^0+/, "");
    return Math.max(1, d.length);
  }
  // The number written out without exponent notation, for sizes that read well that way.
  function plain(x, places) {
    var s = x.toFixed(Math.max(0, Math.min(20, places)));
    return /^-0(\.0*)?$/.test(s) ? s.slice(1) : s;
  }
  // x at `sf` digits as display text: {mantissa, power} (power null when written out).
  function display(x, sf) {
    if (x === 0) return {mantissa: "0", power: null};
    var e = Number(x.toExponential(sf - 1).split("e")[1]);
    if (e >= 6 || e < -4) return {mantissa: x.toExponential(sf - 1).split("e")[0], power: e};
    return {mantissa: plain(Number(x.toPrecision(sf)), sf - 1 - e), power: null};
  }

  // ---- units ----
  // Each unit is a set of symbols with powers. Each symbol has its size in SI base units and its base powers.
  var SYMBOLS = {
    kg: [1, {kg: 1}], g: [1e-3, {kg: 1}], mg: [1e-6, {kg: 1}],
    m: [1, {m: 1}], cm: [1e-2, {m: 1}], mm: [1e-3, {m: 1}], km: [1e3, {m: 1}],
    L: [1e-3, {m: 3}], mL: [1e-6, {m: 3}],
    s: [1, {s: 1}], ms: [1e-3, {s: 1}], min: [60, {s: 1}],
    K: [1, {K: 1}], "\u00b0C": [1, {K: 1}],
    mol: [1, {mol: 1}], N: [1, {kg: 1, m: 1, s: -2}], J: [1, {kg: 1, m: 2, s: -2}],
    V: [1, {kg: 1, m: 2, s: -3, A: -1}], A: [1, {A: 1}], "\u03a9": [1, {kg: 1, m: 2, s: -3, A: -2}], W: [1, {kg: 1, m: 2, s: -3}],
    kPa: [1e3, {kg: 1, m: -1, s: -2}], atm: [101325, {kg: 1, m: -1, s: -2}], "%": [0.01, {}], "\u00b0": [1, {}]
  };
  // The choices in the unit menus. "" is no unit.
  var UNITS = {
    "": {}, g: {g: 1}, kg: {kg: 1}, mg: {mg: 1}, mL: {mL: 1}, L: {L: 1}, "cm\u00b3": {cm: 3}, cm: {cm: 1}, m: {m: 1}, mm: {mm: 1}, km: {km: 1},
    s: {s: 1}, min: {min: 1}, ms: {ms: 1}, "\u00b0C": {"\u00b0C": 1}, K: {K: 1}, mol: {mol: 1}, "mol/L": {mol: 1, L: -1}, "g/mol": {g: 1, mol: -1},
    "g/mL": {g: 1, mL: -1}, "J/(g\u00b7\u00b0C)": {J: 1, g: -1, "\u00b0C": -1}, "m/s": {m: 1, s: -1}, "m/s\u00b2": {m: 1, s: -2},
    N: {N: 1}, J: {J: 1}, V: {V: 1}, A: {A: 1}, "\u03a9": {"\u03a9": 1}, kPa: {kPa: 1}, atm: {atm: 1}, "\u00b0": {"\u00b0": 1}
  };
  function clean(map) {
    var out = {};
    Object.keys(map).forEach(function (k) { if (Math.abs(map[k]) > 1e-9) out[k] = map[k]; });
    return out;
  }
  function same(a, b) {
    a = clean(a); b = clean(b);
    var ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(function (k) { return Math.abs(a[k] - (b[k] || 0)) < 1e-9; });
  }
  function size(map) { return Object.keys(map).reduce(function (k, s) { return k * Math.pow(SYMBOLS[s][0], map[s]); }, 1); }
  function base(map) {
    var out = {};
    Object.keys(map).forEach(function (s) {
      var b = SYMBOLS[s][1];
      Object.keys(b).forEach(function (d) { out[d] = (out[d] || 0) + b[d] * map[s]; });
    });
    return clean(out);
  }
  function empty(map) { return !Object.keys(clean(map)).length; }
  var SUPERS = {"0": "\u2070", "1": "\u00b9", "2": "\u00b2", "3": "\u00b3", "4": "\u2074", "5": "\u2075", "6": "\u2076", "7": "\u2077", "8": "\u2078", "9": "\u2079", "-": "\u207b", ".": "\u00b7"};
  function superscript(n) { return String(Math.round(n * 1000) / 1000).replace(/./g, function (c) { return SUPERS[c] || c; }); }
  // {g: 1, mL: -1} as "g/mL"; {J: 1, g: -1, °C: -1} as "J/(g·°C)"; {s: -1} as "1/s".
  function unitText(map) {
    map = clean(map);
    var top = [], bottom = [];
    Object.keys(map).forEach(function (s) {
      var p = map[s], text = s + (Math.abs(p) === 1 ? "" : superscript(Math.abs(p)));
      (p > 0 ? top : bottom).push(text);
    });
    if (!top.length && !bottom.length) return "";
    var head = top.join("\u00b7") || "1";
    if (!bottom.length) return head;
    return head + "/" + (bottom.length > 1 ? "(" + bottom.join("\u00b7") + ")" : bottom[0]);
  }
  var LENGTHS = ["m", "cm", "mm", "km"], VOLUMES = ["mL", "L"], FAMILIES = [["g", "kg", "mg"], LENGTHS, VOLUMES, ["s", "min", "ms"], ["\u00b0C", "K"], ["kPa", "atm"]];
  // Two units of the same kind in one product (kg with g, cm with m, mL with cm): change the later one to match the
  // first, so units can cancel. Returns {map, k, changed}; k multiplies the number.
  function tidy(map, first) {
    var k = 1, changed = [], order = Object.keys(first).concat(Object.keys(map).filter(function (s) { return !(s in first); }));
    map = clean(map);
    FAMILIES.forEach(function (family) {
      var here = order.filter(function (s) { return family.indexOf(s) >= 0 && map[s]; });
      here.slice(1).forEach(function (s) {
        k *= Math.pow(SYMBOLS[s][0] / SYMBOLS[here[0]][0], map[s]);
        map[here[0]] += map[s]; delete map[s];
        changed.push([s, here[0]]);
      });
    });
    var len = Object.keys(map).filter(function (s) { return LENGTHS.indexOf(s) >= 0; })[0], vol = Object.keys(map).filter(function (s) { return VOLUMES.indexOf(s) >= 0; })[0];
    if (len && vol) {
      k *= Math.pow(SYMBOLS[vol][0] / Math.pow(SYMBOLS[len][0], 3), map[vol]);
      map[len] += 3 * map[vol]; delete map[vol];
      changed.push([vol, len + "\u00b3"]);
    }
    return {map: clean(map), k: k, changed: changed};
  }
  // Results that have a usual name: moles per milliliter as mol/L, and so on.
  var NAMED = [[{mol: 1, mL: -1}, {mol: 1, L: -1}], [{kg: 1, m: 1, s: -2}, {N: 1}], [{V: 1, A: -1}, {"\u03a9": 1}], [{V: 1, A: 1}, {W: 1}]];

  // ---- reading a formula ----
  var FUNCTIONS = {sqrt: "sqrt", raiz: "sqrt", ln: "ln", log: "log", sin: "sin", sen: "sin", cos: "cos", tan: "tan"};
  function fail(reason, values) { var e = new Error(reason); e.reason = reason; e.values = values || {}; throw e; }
  function normalize(raw) {
    return plainMinus(String(raw)).replace(/[\u00d7\u00b7\u2219\u22c5]/g, "*").replace(/[\u00f7\u2044\u2215]/g, "/")
      .replace(/[\u2080-\u2089]/g, function (c) { return SUB[c]; })
      .replace(/[\u207b\u2070\u00b9\u00b2\u00b3\u2074-\u2079]+/g, function (p) { return "^(" + p.replace(/./g, function (c) { return SUPER[c]; }) + ")"; })
      .replace(/\u221a/g, "sqrt").replace(/ra\u00edz/gi, "raiz");
  }
  // names: the letters of the measurements, like ["m", "V"] or ["m2", "m1"]. Returns {ok, tree} or {ok: false, reason, values}.
  function parse(raw, names) {
    try {
      if (!String(raw).trim()) fail("empty");
      if (String(raw).length > MAX_LENGTH) fail("long");
      var src = normalize(raw), pos = 0, nodes = 0, depth = 0, tokens = [], sorted = names.slice().sort(function (a, b) { return b.length - a.length; });
      while (pos < src.length) {
        var rest = src.slice(pos), m;
        if ((m = rest.match(/^\s+/))) { pos += m[0].length; continue; }
        if (/^\d*[.]?\d*,\d/.test(rest)) fail("comma");
        if ((m = rest.match(/^(\d+\.?\d*|\.\d+)([eE][+-]?\d{1,2}(?![A-Za-z\d]))?/))) { tokens.push({t: "num", v: Number(m[0]), text: m[0]}); pos += m[0].length; continue; }
        if ("+-*/^()".indexOf(rest[0]) >= 0) { tokens.push({t: rest[0]}); pos++; continue; }
        var name = sorted.filter(function (n) { return rest.indexOf(n) === 0; })[0], fn = Object.keys(FUNCTIONS).filter(function (n) { return rest.toLowerCase().indexOf(n) === 0; })[0];
        if (fn && (!name || fn.length > name.length)) { tokens.push({t: "fn", name: FUNCTIONS[fn]}); pos += fn.length; continue; }
        if (name) { tokens.push({t: "var", id: name}); pos += name.length; continue; }
        if (/^(\u03c0|pi)/i.test(rest)) { tokens.push({t: "num", v: Math.PI, text: "\u03c0"}); pos += rest[0] === "\u03c0" ? 1 : 2; continue; }
        if (/^x/i.test(rest) && tokens.length) { tokens.push({t: "*"}); pos++; continue; }
        m = rest.match(/^[A-Za-z\u00c0-\u024f\u0370-\u03ff]\d*/);
        if (m) fail("letter", {letter: m[0]});
        fail("symbol", {symbol: Array.from(rest)[0]});
      }
      var i = 0;
      var peek = function () { return tokens[i] ? tokens[i].t : "end"; };
      var node = function (n) { if (++nodes > MAX_NODES) fail("long"); return n; };
      var deeper = function (f) { if (++depth > MAX_DEPTH) fail("long"); var r = f(); depth--; return r; };
      var sum = function () {
        var left = product();
        while (peek() === "+" || peek() === "-") { var op = tokens[i++].t; left = node({t: op, a: left, b: product()}); }
        return left;
      };
      var starts = function () { return ["num", "var", "fn", "("].indexOf(peek()) >= 0; };
      var product = function () {
        var left = signed();
        while (peek() === "*" || peek() === "/" || starts()) {
          var op = starts() ? "*" : tokens[i++].t;
          left = node({t: op, a: left, b: signed()});
        }
        return left;
      };
      var signed = function () {
        if (peek() === "-") { i++; return deeper(function () { return node({t: "neg", a: signed()}); }); }
        if (peek() === "+") { i++; return deeper(signed); }
        return power();
      };
      var power = function () {
        var left = atom();
        if (peek() === "^") { i++; return deeper(function () { return node({t: "^", a: left, b: signed()}); }); }
        return left;
      };
      var atom = function () {
        var tok = tokens[i];
        if (!tok) fail("missing");
        if (tok.t === "num" || tok.t === "var") { i++; return node(tok.t === "num" ? {t: "num", v: tok.v, text: tok.text} : {t: "var", id: tok.id}); }
        if (tok.t === "fn") {
          i++;
          var name = tok.name;
          return deeper(function () { return node({t: "fn", name: name, a: peek() === "(" ? group() : power()}); });
        }
        if (tok.t === "(") return group();
        if (tok.t === ")") fail(i === 0 ? "parens" : "missing");
        fail("missing");
      };
      var group = function () {
        i++;
        var inside = deeper(sum);
        if (peek() !== ")") fail("parens");
        i++;
        return inside;
      };
      var tree = sum();
      if (peek() === ")") fail("parens");
      if (i < tokens.length) fail("missing");
      return {ok: true, tree: tree};
    } catch (e) {
      if (!e.reason) throw e;
      return {ok: false, reason: e.reason, values: e.values};
    }
  }
  function each(tree, f) {
    f(tree);
    if (tree.a) each(tree.a, f);
    if (tree.b) each(tree.b, f);
  }
  // How many times each measurement is in the formula.
  function uses(tree) {
    var count = {};
    each(tree, function (n) { if (n.t === "var") count[n.id] = (count[n.id] || 0) + 1; });
    return count;
  }

  // ---- units through a formula ----
  // Works out the units of every part once and returns a copy of the tree that carries the number changes needed
  // (g and kg added together, and so on), the units of the answer and the changes made. Throws "units" when two parts
  // that are added have different kinds of units, and "scales" when some temperature readings are in °C and others in K:
  // the two scales start 273.15 apart, so mixing them gives a wrong answer that looks fine.
  function withUnits(tree, units) {
    var changes = [], scales = {};
    function note(from, to) { if (!changes.some(function (c) { return c[0] === from && c[1] === to; })) changes.push([from, to]); }
    function plainNumber(n) { return n.t === "num" || (n.a && n.t !== "fn" && plainNumber(n.a) && (!n.b || plainNumber(n.b))); }
    function visit(n) {
      if (n.t === "num") return {n: n, u: {}};
      if (n.t === "var") {
        var own = units[n.id] || {};
        ["\u00b0C", "K"].forEach(function (s) { var one = {}; one[s] = 1; if (same(own, one)) scales[s] = (scales[s] || 0) + 1; });
        return {n: n, u: own};
      }
      if (n.t === "neg") { var x = visit(n.a); return {n: {t: "neg", a: x.n}, u: x.u}; }
      if (n.t === "fn") {
        var arg = visit(n.a);
        if (n.name === "sqrt") {
          var half = {};
          Object.keys(arg.u).forEach(function (s) { half[s] = arg.u[s] / 2; });
          return {n: {t: "fn", name: n.name, a: arg.n}, u: half};
        }
        return {n: {t: "fn", name: n.name, a: arg.n}, u: {}};
      }
      var a = visit(n.a), b;
      if (n.t === "^") {
        b = visit(n.b);
        if (!plainNumber(n.b)) {
          if (!empty(a.u) || !empty(b.u)) fail("power");
          return {n: {t: "^", a: a.n, b: b.n}, u: {}};
        }
        var p = walk(n.b, {}), up = {};
        Object.keys(a.u).forEach(function (s) { up[s] = a.u[s] * p; });
        return {n: {t: "^", a: a.n, b: b.n}, u: clean(up)};
      }
      b = visit(n.b);
      if (n.t === "+" || n.t === "-") {
        // Celsius to kelvin: °C + 273 or 273.15 is a temperature in kelvins.
        var shift = n.t === "+" && [[a, n.b], [b, n.a]].filter(function (pair) { return same(pair[0].u, {"\u00b0C": 1}) && pair[1].t === "num" && (pair[1].v === 273 || pair[1].v === 273.15); })[0];
        if (shift) {
          if (shift[0].n.t === "var") { scales["\u00b0C"]--; scales.K = (scales.K || 0) + 1; }
          return {n: {t: "+", a: a.n, b: b.n}, u: {K: 1}};
        }
        if (same(a.u, b.u)) return {n: {t: n.t, a: a.n, b: b.n}, u: a.u};
        // A plain number next to a measurement (V - 5) is taken in that measurement's unit.
        if (plainNumber(n.a)) return {n: {t: n.t, a: a.n, b: b.n}, u: b.u};
        if (plainNumber(n.b)) return {n: {t: n.t, a: a.n, b: b.n}, u: a.u};
        if (!same(base(a.u), base(b.u)) || empty(a.u) || empty(b.u)) fail("units", {a: unitText(a.u), b: unitText(b.u)});
        note(unitText(b.u), unitText(a.u));
        return {n: {t: n.t, a: a.n, b: b.n, kb: size(b.u) / size(a.u)}, u: a.u};
      }
      var map = {};
      Object.keys(a.u).forEach(function (s) { map[s] = a.u[s]; });
      Object.keys(b.u).forEach(function (s) { map[s] = (map[s] || 0) + (n.t === "*" ? 1 : -1) * b.u[s]; });
      var t = tidy(map, a.u);
      t.changed.forEach(function (c) { note(c[0], c[1]); });
      return {n: {t: n.t, a: a.n, b: b.n, k: t.k}, u: t.map};
    }
    var out = visit(tree);
    if (scales["\u00b0C"] && scales.K) fail("scales");
    var named = NAMED.filter(function (pair) { return same(pair[0], out.u); })[0], k = 1, u = out.u;
    if (named) {
      k = size(named[0]) / size(named[1]); u = named[1];
      if (named[0].mL) note("mL", "L");
    }
    return {tree: out.n, unit: u, k: k, changes: changes};
  }

  // ---- working out a formula ----
  var RAD = Math.PI / 180;
  function walk(n, x, seen) {
    var a, b, r;
    switch (n.t) {
      case "num": return n.v;
      case "var": return x[n.id];
      case "neg": return -walk(n.a, x, seen);
      case "+": return walk(n.a, x, seen) + (n.kb || 1) * walk(n.b, x, seen);
      case "-": return walk(n.a, x, seen) - (n.kb || 1) * walk(n.b, x, seen);
      case "*": return walk(n.a, x, seen) * walk(n.b, x, seen) * (n.k || 1);
      case "/":
        a = walk(n.a, x, seen); b = walk(n.b, x, seen);
        if (seen) seen(n.b, b);
        return a / b * (n.k || 1);
      case "^":
        a = walk(n.a, x, seen); b = walk(n.b, x, seen);
        if (seen && b < 0) seen(n.a, a);
        r = Math.pow(a, b);
        return r;
      default:
        a = walk(n.a, x, seen);
        if (n.name === "sqrt") return Math.sqrt(a);
        if (n.name === "ln") return Math.log(a);
        if (n.name === "log") return Math.log10(a);
        if (n.name === "sin") return Math.sin(a * RAD);
        if (n.name === "cos") return Math.cos(a * RAD);
        return Math.tan(a * RAD);
    }
  }

  // How far one measurement moves f. {low, high}: f at the bottom and top of the range. When both ends move the answer
  // the same way (a measured 0 that is squared), half the distance would miss it, so the bigger move counts.
  function change(f, x, id, u) {
    var best = f(x), lowX = {}, highX = {};
    Object.keys(x).forEach(function (k) { lowX[k] = x[k]; highX[k] = x[k]; });
    lowX[id] -= u; highX[id] += u;
    var low = f(lowX), high = f(highX), dl = low - best, dh = high - best, turn = dl * dh > 0;
    return {low: low, high: high, size: turn ? Math.max(Math.abs(dl), Math.abs(dh)) : Math.abs(high - low) / 2, turn: turn};
  }
  function combine(sizes, rule) {
    if (rule !== "square") return sizes.reduce(function (s, c) { return s + c; }, 0);
    var top = Math.max.apply(null, sizes.concat(0));
    if (!top) return 0;
    return top * Math.sqrt(sizes.reduce(function (s, c) { return s + (c / top) * (c / top); }, 0));
  }

  // spec: {tree, vars: [{id, value, u, unit: {g: 1}}], rule: "add" | "square"}. u is the uncertainty in the same unit as
  // the value; 0 is an exact number. Only the measurements in the formula count.
  // Returns {ok: true, value, unit, changes, terms, total, percent, safe, pinch, rough} or {ok: false, reason, values}.
  function solve(spec) {
    var used = uses(spec.tree), vars = spec.vars.filter(function (v) { return used[v.id]; });
    if (!vars.length) return {ok: false, reason: "none", values: {}};
    var x = {}, units = {}, ready;
    vars.forEach(function (v) { x[v.id] = v.value; units[v.id] = v.unit || {}; });
    try { ready = withUnits(spec.tree, units); } catch (e) {
      if (!e.reason) throw e;
      return {ok: false, reason: e.reason, values: e.values};
    }
    var f = function (at) { return ready.k * walk(ready.tree, at); }, value = f(x);
    if (!isFinite(value)) {
      var zero = false;
      walk(ready.tree, x, function (n, d) { if (d === 0) zero = true; });
      return {ok: false, reason: zero ? "zero" : "domain", values: {}};
    }
    var inexact = vars.filter(function (v) { return v.u > 0; });
    var terms = inexact.map(function (v) {
      var c = change(f, x, v.id, v.u);
      return {id: v.id, from: v.value - v.u, to: v.value + v.u, low: c.low, high: c.high, size: c.size, turn: c.turn, uses: used[v.id],
        percent: v.value !== 0 ? v.u / Math.abs(v.value) * 100 : null};
    });
    // The bottom of a fraction that could be zero: no size of ± means anything there. Each bottom is checked with all of
    // its own measurements off at once.
    var pinch = null, bottoms = [];
    walk(ready.tree, x, function (n) { bottoms.push(n); });
    bottoms.forEach(function (n) {
      var g = function (at) { return walk(n, at); }, here = uses(n), at = g(x);
      var reach = combine(inexact.filter(function (v) { return here[v.id]; }).map(function (v) { return change(g, x, v.id, v.u).size; }), "add");
      if (reach > 0 && reach >= Math.abs(at) * (1 - 1e-9) && !pinch) pinch = {value: at, reach: reach, ids: Object.keys(here)};
    });
    var broken = terms.some(function (t) { return !isFinite(t.size); });
    var total = broken || pinch ? NaN : combine(terms.map(function (t) { return t.size; }), spec.rule);
    var top = total > 0 ? Math.max.apply(null, terms.map(function (t) { return t.size; })) : 0;
    terms.forEach(function (t) {
      t.share = total > 0 ? (spec.rule === "square" ? (t.size / total) * (t.size / total) : t.size / total) * 100 : 0;
      t.most = total > 0 && t.size > top * (1 - 1e-9);
    });
    return {ok: true, value: value, unit: ready.unit, changes: ready.changes, terms: terms, total: total, safe: !broken && !pinch, pinch: pinch,
      percent: value !== 0 && total >= 0 ? total / Math.abs(value) * 100 : null,
      rough: terms.some(function (t) { return t.percent !== null && t.percent > 25; }), f: f, x: x, vars: vars};
  }

  // ---- rounding for the report ----
  // The ± keeps one digit, or two when its first digit is 1 (rounding 0.14 to 0.1 would change it by 40%). The answer is
  // rounded to the same place. Returns {value, u, places} as text, with `power` when both share a power of ten.
  function place(u) {
    var parts = Number(u.toPrecision(12)).toExponential().split("e"), e = Number(parts[1]);
    return parts[0][0] === "1" ? e - 1 : e;
  }
  function roundTo(x, p) {
    // Work on the shortest decimal form, so 2.675 rounds as a student would round it.
    var s = Number(x.toPrecision(14)), n = Number(Math.abs(s).toString().indexOf("e") >= 0 ? Math.abs(s) * Math.pow(10, -p) : Math.abs(s) + "e" + (-p));
    n = Math.round(Number(n.toPrecision(14)));
    var r = Number(n + "e" + p);
    return x < 0 ? -r : r;
  }
  function report(value, u) {
    var p = place(u), v = roundTo(value, p), ru = roundTo(u, p), big = Math.max(Math.abs(v), ru);
    var e = Math.floor(Math.log10(big) + 1e-9), power = null;
    if (e >= 5 || e < -3) power = e;
    var shift = power === null ? 0 : power;
    var places = Math.max(0, shift - p);
    var scale = function (n) { return plain(Number((n / Math.pow(10, shift)).toPrecision(13)), places); };
    return {value: scale(v), u: scale(ru), power: power, places: places, low: roundTo(v - ru, p), high: roundTo(v + ru, p), v: v, ru: ru, place: p,
      digits: p < Math.floor(Math.log10(Number(u.toPrecision(12))) + 1e-9) ? 2 : 1};
  }
  function percentText(p) {
    if (p === 0) return "0";
    if (p < 0.01) return "<0.01";
    if (p >= 9.95) return String(Math.round(p));
    if (p >= 0.995) return p.toFixed(1);
    return p.toPrecision(2);
  }

  // ---- shortcuts ----
  // "percent": only × ÷ and powers, each measurement once: percents combine, times the power.
  // "plain": only + and −, each measurement once: the ±s combine.
  function shortcut(tree) {
    var count = uses(tree);
    if (Object.keys(count).some(function (id) { return count[id] > 1; })) return null;
    var powers = {};
    function mul(n, p) {
      if (n.t === "num") return true;
      if (n.t === "var") { powers[n.id] = p; return true; }
      if (n.t === "neg") return mul(n.a, p);
      if (n.t === "*") return mul(n.a, p) && mul(n.b, p);
      if (n.t === "/") return mul(n.a, p) && mul(n.b, -p);
      if (n.t === "^") return Object.keys(uses(n.b)).length === 0 && mul(n.a, p * walk(n.b, {}));
      return n.t === "fn" && n.name === "sqrt" && mul(n.a, p / 2);
    }
    function add(n) {
      if (n.t === "num" || n.t === "var") return true;
      if (n.t === "neg") return add(n.a);
      return (n.t === "+" || n.t === "-") && add(n.a) && add(n.b);
    }
    if (add(tree) && tree.t !== "var") return {kind: "plain"};
    return mul(tree, 1) ? {kind: "percent", powers: powers} : null;
  }

  // ---- repeating the lab ----
  function random(seed) {
    var a = seed >>> 0;
    return function () { a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // n made-up labs: every measurement lands anywhere inside its own ±, all equally likely.
  function repeat(result, n, rng) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var at = {};
      result.vars.forEach(function (v) { at[v.id] = v.u > 0 ? v.value + (2 * rng() - 1) * v.u : v.value; });
      var y = result.f(at);
      if (isFinite(y)) out.push(y);
    }
    return out;
  }

  // Changing a typed number to another unit, keeping its digits: "100.0" mL is "0.1000" L.
  function changeUnit(text, value, from, to) {
    var k = size(from) / size(to), y = Number((value * k).toPrecision(14)), d = digits(text);
    var e = y === 0 ? 0 : Math.floor(Math.log10(Math.abs(y)) + 1e-12);
    return {value: y, text: Math.abs(e) > 5 ? y.toExponential(d - 1) : plain(y, Math.max(0, d - 1 - e)), k: k};
  }

  var api = {readNumber: readNumber, digits: digits, plain: plain, display: display, UNITS: UNITS, unitText: unitText, base: base, same: same, size: size,
    parse: parse, uses: uses, walk: walk, solve: solve, combine: combine, report: report, roundTo: roundTo, percentText: percentText, shortcut: shortcut,
    random: random, repeat: repeat, changeUnit: changeUnit, superscript: superscript};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="uncertainty-calculator"]');
  if (root) root.addEventListener("zsa:request-model", function (event) { event.detail.receive(api); });
}());
