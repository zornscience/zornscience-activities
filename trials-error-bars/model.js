// Trials and Error Bars: all the math, with no words and no drawing. Definitions are the ones in the Statistics lessons:
// the mean, the sample standard deviation (divide by n - 1), SE = s / √n, and mean ± 2 SE as roughly a 95% confidence
// interval. In the browser the page asks for it with a zsa:request-model event; the unit tests load it in Node.
(function () {
  "use strict";
  var NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/, SMALL = 1e-50, LARGE = 1e50;
  var UP = {"0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻"};
  function up(n) { return String(n).split("").map(function (c) { return UP[c]; }).join(""); }

  /* Reading what a student typed */
  // Accepts 1.5, -2, −2, 1.2e-3, 1.2 × 10^-3 and 1.2 × 10⁻³.
  function tidy(raw) {
    var text = String(raw === undefined || raw === null ? "" : raw).replace(/[\u00a0\u202f]/g, " ").trim().replace(/[\u2212\u2013\u2012]/g, "-");
    return text.replace(/\s*[×x*]\s*10\s*(?:\^\s*([+-]?\d+)|([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))$/, function (m, plain, raised) {
      if (plain) return "e" + plain;
      return "e" + raised.split("").map(function (c) { return c === "⁺" ? "" : Object.keys(UP).filter(function (k) { return UP[k] === c; })[0]; }).join("");
    });
  }
  function number(raw) {
    var text = tidy(raw);
    if (!NUMBER.test(text)) return null;
    var n = Number(text);
    if (n === 0) return /[1-9]/.test(text.split(/[eE]/)[0]) ? null : 0;
    return Number.isFinite(n) && Math.abs(n) >= SMALL && Math.abs(n) <= LARGE ? n : null;
  }
  // "" (fine or empty), "comma" (a decimal comma), "range" (too big or too small) or "format".
  function problem(raw) {
    var text = tidy(raw);
    if (!text || number(raw) !== null) return "";
    if (/^[+-]?\d*,\d+$/.test(text)) return "comma";
    return NUMBER.test(text) ? "range" : "format";
  }
  // Decimal places as typed: 1.50 has two, 1.5e-3 has four.
  function places(raw) {
    var m = tidy(raw).match(/^[+-]?\d*(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
    return m ? Math.max(0, (m[1] || "").length - Number(m[2] || 0)) : 0;
  }

  /* Statistics */
  function sum(values) {
    var s = 0, c = 0;
    values.forEach(function (v) { var t = s + v; c += Math.abs(s) >= Math.abs(v) ? (s - t) + v : (v - t) + s; s = t; });
    return s + c;
  }
  function stats(values) {
    var n = values.length;
    if (!n) return null;
    var mean = sum(values) / n, min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    if (min === max) mean = min;
    var ss = min === max ? 0 : sum(values.map(function (v) { return (v - mean) * (v - mean); }));
    var sd = n > 1 ? Math.sqrt(ss / (n - 1)) : null;
    return {n: n, sum: sum(values), mean: mean, ss: ss, sd: sd, se: sd === null ? null : sd / Math.sqrt(n), min: min, max: max, range: max - min};
  }
  // How far a bar reaches on each side of the mean; null with one trial, which has no spread to show.
  function reach(st, kind) { return !st || st.sd === null ? null : kind === "sd" ? st.sd : kind === "se" ? st.se : 2 * st.se; }
  // Do two ±2 SE intervals share any value? null when either group has one trial.
  function compare(a, b) {
    var ea = reach(a, "2se"), eb = reach(b, "2se");
    if (ea === null || eb === null) return null;
    var lo = Math.max(a.mean - ea, b.mean - eb), hi = Math.min(a.mean + ea, b.mean + eb);
    // Two numbers that differ only by floating point noise count as touching.
    var noise = 1e-12 * Math.max(Math.abs(lo), Math.abs(hi));
    return {a: [a.mean - ea, a.mean + ea], b: [b.mean - eb, b.mean + eb], overlap: lo <= hi + noise, shared: lo <= hi + noise ? [lo, Math.max(lo, hi)] : null};
  }

  /* Writing numbers */
  function clean(v) { return Number(v.toPrecision(13)); }
  function fixed(v, d) {
    v = clean(v);
    var s = String(Math.abs(v)), r = /e/.test(s) ? Number(Math.abs(v).toFixed(Math.min(d, 100))) : Number(Math.round(Number(s + "e" + d)) + "e-" + d);
    var out = r.toFixed(Math.min(d, 100));
    return (v < 0 && Number(out) !== 0 ? "−" : "") + out;
  }
  // A number as [digits, power of ten], with the half rounded up as on paper: 0.0095 to one figure is 1 × 10⁻².
  function parts(v, sf) {
    var m = Math.abs(clean(v)).toExponential().split("e"), digits = fixed(Number(m[0]), Math.max(0, sf - 1)), ten = Number(digits) >= 10;
    return [ten ? fixed(1, Math.max(0, sf - 1)) : digits, Number(m[1]) + (ten ? 1 : 0)];
  }
  function power(v, sf) { var p = parts(v, sf); return (v < 0 ? "−" : "") + p[0] + " × 10" + up(p[1]); }
  function awkward(v) { return v !== 0 && (Math.abs(v) >= 1e6 || Math.abs(v) < 1e-4); }
  // The last decimal place kept when a number is rounded to sf significant figures.
  function lastPlace(v, sf) { return v ? sf - 1 - parts(v, sf)[1] : 0; }
  function sig(v, sf) {
    if (v === 0) return "0";
    if (awkward(v)) return power(v, sf);
    var d = lastPlace(v, sf);
    return d >= 0 ? fixed(v, d) : fixed(Math.round(clean(v) * Math.pow(10, d)) / Math.pow(10, d), 0);
  }
  // The mean is written to the decimal place of 2 SE (two significant figures), with at most one more place than the data.
  function meanPlaces(st, typed) {
    if (!st || !st.se) return typed || 0;
    return Math.max(0, Math.min(lastPlace(2 * st.se, 2), (typed || 0) + 1));
  }
  function level(v, st, typed) {
    if (!awkward(v) || !st) return fixed(v, meanPlaces(st, typed));
    var last = st.se ? lastPlace(2 * st.se, 2) : typed || 0;
    // Ten million and two tenths keeps its tenths when the trials are that close together.
    if (last > 0 && Math.abs(v) >= 1) return fixed(v, meanPlaces(st, typed));
    return power(v, Math.max(1, Math.min(8, Math.floor(Math.log10(Math.abs(clean(v)))) + 1 + last)));
  }

  /* Units: enough algebra to give a slope its units. Each unit is a map of symbols to powers. */
  var KNOWN = /^(?:[munpkcd]?(?:m|s|g|L|l|M|A|V|N|J|W|C|Pa|mol|Hz)|µ(?:m|s|g|L|M|mol)|min|h|K|atm|ft|in|y|d)$/;
  function unit(text) {
    text = String(text || "").trim().replace(/\u03bc/g, "µ");
    var map = {};
    if (!text) return map;
    var side = 1;
    text.split(/([\/·*⋅()])/).forEach(function (part) {
      if (part === "/") { side = -1; return; }
      if (/^[·*⋅()]?$/.test(part)) return;
      // "M⁻¹ s⁻¹" lists its factors with spaces; "leaf disks" is one name.
      var bits = /[⁻⁰¹²³⁴-⁹^]/.test(part) ? part.trim().split(/\s+/) : [part.trim()];
      bits.forEach(function (bit) {
        if (!bit || bit === "1") return;
        var m = bit.match(/^(.*?[^\d⁻⁰¹²³⁴-⁹^+-])(?:\^?([+-]?\d+)|([⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))$/), name = bit, p = 1;
        if (m && (m[3] || /\^/.test(bit) || KNOWN.test(m[1]))) {
          name = m[1];
          p = m[3] ? Number(m[3].split("").map(function (c) { return Object.keys(UP).filter(function (k) { return UP[k] === c; })[0]; }).join("")) : Number(m[2]);
        }
        map[name] = (map[name] || 0) + p * side;
      });
    });
    Object.keys(map).forEach(function (k) { if (!map[k]) delete map[k]; });
    return map;
  }
  function raise(map, p) { var out = {}; Object.keys(map).forEach(function (k) { if (map[k] * p) out[k] = map[k] * p; }); return out; }
  function over(a, b) {
    var out = {};
    Object.keys(a).concat(Object.keys(b)).forEach(function (k) { var p = (a[k] || 0) - (b[k] || 0); if (p) out[k] = p; });
    return out;
  }
  function powered(name, p) {
    if (p === 1) return name;
    if (Number.isInteger(p)) return (/\s/.test(name) ? "(" + name + ")" : name) + up(p);
    if (!Number.isInteger(p * 2)) return name + "^(" + p + ")";
    var whole = Math.floor(p), root = "√" + (/\s/.test(name) ? "(" + name + ")" : name);
    return p < 0 ? "1/" + powered(name, -p) : (whole ? powered(name, whole) + "·" : "") + root;
  }
  function writeUnit(map) {
    var names = Object.keys(map), top = names.filter(function (k) { return map[k] > 0; }), low = names.filter(function (k) { return map[k] < 0; });
    if (!names.length) return "";
    var whole = low.every(function (k) { return Number.isInteger(map[k]); });
    if (!top.length && whole) return low.map(function (k) { return powered(k, map[k]); }).join(" ");
    var under = low.map(function (k) { return powered(k, -map[k]); }).join("·");
    return (top.map(function (k) { return powered(k, map[k]); }).join("·") || "1") + (low.length ? "/" + (low.length > 1 ? "(" + under + ")" : under) : "");
  }

  /* Straightening */
  // ok(v): can this value be used. pow: what the change does to the units (0 = no units left, as with ln).
  var CHANGE = {
    same: {f: function (v) { return v; }, ok: function () { return true; }, pow: 1},
    sq: {f: function (v) { return v * v; }, ok: function () { return true; }, pow: 2},
    sqrt: {f: Math.sqrt, ok: function (v) { return v >= 0; }, pow: 0.5},
    inv: {f: function (v) { return 1 / v; }, ok: function (v) { return v !== 0; }, pow: -1},
    inv2: {f: function (v) { return 1 / (v * v); }, ok: function (v) { return v !== 0; }, pow: -2},
    ln: {f: Math.log, ok: function (v) { return v > 0; }, pow: 0}
  };
  // The ten mini graphs, [y change, x change]; the first is the graph as measured.
  var GALLERY = [["same", "same"], ["same", "sq"], ["same", "sqrt"], ["same", "inv"], ["same", "inv2"], ["ln", "same"], ["inv", "same"], ["sq", "same"], ["ln", "inv"]];
  // Carry an interval mean ± e through a change: the same math on both ends. openLo or openHi marks an end that has no
  // value (ln of zero or less, 1 ÷ 0), where the bar runs off the graph.
  function carry(id, mean, e) {
    var c = CHANGE[id], lo = mean - e, hi = mean + e;
    if (!c.ok(mean)) return null;
    if (e === 0) return {lo: c.f(mean), hi: c.f(mean), openLo: false, openHi: false};
    if (id === "same") return {lo: lo, hi: hi, openLo: false, openHi: false};
    if (id === "sq") { var top = Math.max(lo * lo, hi * hi); return {lo: lo <= 0 && hi >= 0 ? 0 : Math.min(lo * lo, hi * hi), hi: top, openLo: false, openHi: false}; }
    if (id === "sqrt") return {lo: Math.sqrt(Math.max(0, lo)), hi: Math.sqrt(hi), openLo: false, openHi: false};
    if (id === "ln") return {lo: lo > 0 ? Math.log(lo) : null, hi: Math.log(hi), openLo: lo <= 0, openHi: false};
    if (id === "inv") {
      if (lo > 0 || hi < 0) return {lo: 1 / hi, hi: 1 / lo, openLo: false, openHi: false};
      return mean > 0 ? {lo: 1 / hi, hi: null, openLo: false, openHi: true} : {lo: null, hi: 1 / lo, openLo: true, openHi: false};
    }
    return null;
  }
  // points: [{x, mean, e (null with one trial), trials, row}]. Points a change cannot use come back in skipped, with why.
  function straighten(points, yId, xId) {
    var out = [], skipped = [];
    points.forEach(function (p) {
      if (!CHANGE[xId].ok(p.x)) { skipped.push({row: p.row, axis: "x", value: p.x}); return; }
      if (!CHANGE[yId].ok(p.mean)) { skipped.push({row: p.row, axis: "y", value: p.mean}); return; }
      var bar = p.e === null ? null : carry(yId, p.mean, p.e);
      out.push({row: p.row, x: CHANGE[xId].f(p.x), y: CHANGE[yId].f(p.mean), bar: bar,
        trials: p.trials.filter(CHANGE[yId].ok).map(CHANGE[yId].f)});
    });
    return {points: out, skipped: skipped};
  }
  // Ordinary least squares through the means, every mean counted equally. Both axes are centered and scaled first, so
  // large offsets and very small ranges stay accurate.
  function fit(points) {
    var x0 = points.length ? points[0].x : 0, y0 = points.length ? points[0].y : 0, n = points.length;
    var xs = Math.max.apply(null, points.map(function (p) { return Math.abs(p.x - x0); }).concat(0));
    var ys = Math.max.apply(null, points.map(function (p) { return Math.abs(p.y - y0); }).concat(0)) || 1;
    if (n < 2 || !xs) return null;
    var dx = points.map(function (p) { return (p.x - x0) / xs; }), dy = points.map(function (p) { return (p.y - y0) / ys; });
    var mx = sum(dx) / n, my = sum(dy) / n;
    var xx = sum(dx.map(function (x) { return (x - mx) * (x - mx); })), yy = sum(dy.map(function (y) { return (y - my) * (y - my); }));
    var xy = sum(dx.map(function (x, i) { return (x - mx) * (dy[i] - my); }));
    var slope = xy / xx * ys / xs, cx = x0 + mx * xs, cy = y0 + my * ys, intercept = cy - slope * cx;
    if (![slope, intercept].every(Number.isFinite)) return null;
    // An intercept lost in rounding noise is zero.
    if (Math.abs(intercept) < 1e-12 * Math.max(Math.abs(cy), Math.abs(slope * cx))) intercept = 0;
    return {slope: slope, intercept: intercept, r2: yy > 1e-24 ? Math.min(1, xy * xy / (xx * yy)) : null, n: n, at: function (x) { return cy + slope * (x - cx); }};
  }
  // A fit that is not perfect never reads 1.000: it gets more places until the difference shows.
  function r2(v) {
    if (v === null) return null;
    if (v >= 1 - 1e-9) return "1";
    for (var d = 3; d < 9; d++) if (fixed(v, d)[0] === "0") return fixed(v, d);
    return "1";
  }

  /* Axes */
  function axis(lo, hi, count, zero) {
    if (zero) { lo = Math.min(0, lo); hi = Math.max(0, hi); }
    if (lo === hi) { var pad = Math.abs(lo) * 0.1 || 1; lo -= pad; hi += pad; }
    var span = hi - lo, from = zero && lo === 0 ? 0 : lo - span * 0.06, to = zero && hi === 0 ? 0 : hi + span * 0.06;
    var raw = (to - from) / Math.max(2, count), p = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / p;
    var step = (r <= 1.0001 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * p;
    var least = Math.max(Math.abs(from), Math.abs(to)) * 4 * Number.EPSILON;
    while (step <= least) step *= 10;
    var min = Math.floor(from / step + 1e-9) * step, max = Math.ceil(to / step - 1e-9) * step, ticks = [];
    for (var i = 0; i < 40; i++) {
      var v = min + i * step;
      if (v > max + step * 0.01) break;
      ticks.push(Math.abs(v) < step * 1e-6 ? 0 : clean(v));
    }
    return {min: min, max: max, step: step, ticks: ticks};
  }
  function tick(v, ax) {
    var big = Math.max(Math.abs(ax.min), Math.abs(ax.max));
    if (v === 0) return "0";
    if (big >= 1e6 || big < 1e-3) {
      var places = Math.max(0, Math.floor(Math.log10(Math.abs(clean(v))) + 1e-9) - Math.floor(Math.log10(ax.step) + 1e-9));
      return power(v, Math.min(8, places + 2)).replace(/(\.\d*?)0+(?= ×)/, "$1").replace(". ×", " ×");
    }
    var d = 0;
    while (d < 12 && Math.abs(ax.step * Math.pow(10, d) - Math.round(ax.step * Math.pow(10, d))) > 1e-6) d++;
    return fixed(v, d);
  }

  /* Pasting from a spreadsheet, and the CSV */
  // One line of pasted text into cells. Tabs win over commas; quoted cells may hold either.
  function cells(line, by) {
    var out = [], cell = "", quoted = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"' && (quoted || !cell.trim())) {
        if (quoted && line[i + 1] === '"') { cell += '"'; i++; } else quoted = !quoted;
      } else if (ch === by && !quoted) { out.push(cell.trim()); cell = ""; } else cell += ch;
    }
    out.push(cell.trim());
    return out;
  }
  function grid(text) {
    var lines = String(text).replace(/^\ufeff/, "").replace(/\r\n?/g, "\n").split("\n").filter(function (l) { return l.replace(/[\t,\s]/g, ""); });
    var by = lines.some(function (l) { return l.indexOf("\t") >= 0; }) ? "\t" : ",";
    return lines.map(function (l) { return cells(l, by); });
  }
  function splitLabel(text) {
    var m = String(text).trim().match(/^(.*?)\s*[(\[]([^()\[\]]*)[)\]]$/);
    return m && m[1] ? {name: m[1], unit: m[2]} : {name: String(text).trim(), unit: ""};
  }
  // A whole table: the first column names each row (or is x), the rest are trials. A first row with no numbers after its
  // first cell is a header, and its first cell names x.
  function table(text) {
    var rows = grid(text);
    if (!rows.length) return null;
    var head = null, first = rows[0].slice(1).filter(Boolean);
    if (rows.length > 1 && rows[0].length > 1 && first.length && first.every(function (c) { return number(c) === null; })) head = splitLabel(rows.shift()[0]);
    var width = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    if (width < 2) return null;
    return {head: head && head.name ? head : null, rows: rows.map(function (r) { return {x: r[0], trials: r.slice(1)}; }), trials: width - 1};
  }
  function csvCell(v) {
    var s = String(v);
    // A label that starts like a formula must open as text in a spreadsheet.
    if (/^[=@+-]/.test(s) && number(s) === null) s = "'" + s;
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function csv(rows) { return "\ufeff" + rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n") + "\r\n"; }

  var api = {tidy: tidy, number: number, problem: problem, places: places, stats: stats, reach: reach, compare: compare, fixed: fixed, sig: sig, level: level, meanPlaces: meanPlaces,
    unit: unit, raise: raise, over: over, writeUnit: writeUnit, CHANGE: CHANGE, GALLERY: GALLERY, carry: carry, straighten: straighten, fit: fit, r2: r2, axis: axis, tick: tick,
    grid: grid, table: table, splitLabel: splitLabel, csv: csv};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="trials-error-bars"]');
  if (root) root.addEventListener("zsa:request-model", function (event) { event.detail.receive(api); });
}());
