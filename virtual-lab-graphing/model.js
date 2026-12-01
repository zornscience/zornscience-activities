(function () {
  "use strict";
  // Words come from data.js through the shared language module. In Node (the unit tests) and in English, each
  // template is filled as written. Every sentence is one full template, so Spanish keeps its own word order.
  var i18n;
  if (typeof document !== "undefined") {
    var host = document.querySelector('[data-zsa-activity="virtual-lab-graphing"]');
    if (host) host.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  }
  function t(text, values) {
    values = values || {};
    if (i18n) return i18n.text(text, values);
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k] === undefined ? m : values[k]; });
  }
  var LIMIT = 500;
  function number(value) {
    var text = String(value).trim().replace(/−/g, "-");
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(text)) return null;
    var n = Number(text);
    if (!Number.isFinite(n) || Math.abs(n) > 1e100) return null;
    if (n === 0 && /[1-9]/.test(text.split(/[eE]/)[0])) return null;
    return n === 0 || Math.abs(n) >= 1e-100 ? n : null;
  }
  // Why a cell is not a number: "empty", "range" (a number outside 1e-100 to 1e100) or "format" (anything else,
  // such as a decimal comma). Used to say what is wrong with the one cell that is wrong.
  function problem(value) {
    var text = String(value).trim().replace(/−/g, "-");
    if (!text) return "empty";
    if (number(text) !== null) return "";
    return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(text) ? "range" : "format";
  }
  // errors: the row numbers with a problem (as before). cells: the cells at fault, {row, column: "x" or "y"}, so
  // 1,5 in x with 2 in y marks only the x cell.
  function pairs(rows) {
    var points = [], errors = [], cells = [];
    rows.forEach(function (r, i) {
      if (!r[0].trim() && !r[1].trim()) return;
      var x = number(r[0]), y = number(r[1]);
      if (x === null || y === null) {
        errors.push(i + 1);
        if (x === null) cells.push({row:i + 1, column:"x"});
        if (y === null) cells.push({row:i + 1, column:"y"});
      } else points.push({x:x, y:y, row:i + 1});
    });
    return {points:points, errors:errors, cells:cells};
  }
  // Center and scale both axes before least squares, so large offsets and small ranges stay usable.
  function fit(points) {
    if (points.length < 2) return {error:t("Add at least two complete points for a best-fit line.")};
    var x0 = points[0].x, y0 = points[0].y;
    var xs = Math.max.apply(null, points.map(function (p) { return Math.abs(p.x - x0); }));
    var ys = Math.max.apply(null, points.map(function (p) { return Math.abs(p.y - y0); }));
    if (!xs) return {error:t("All x values are the same. A vertical set of points has no unique best-fit line y = mx + b.")};
    var sy = ys || 1, n = points.length;
    var dx = points.map(function (p) { return (p.x - x0) / xs; });
    var dy = points.map(function (p) { return (p.y - y0) / sy; });
    var mx = dx.reduce(function (a, b) { return a + b; }, 0) / n;
    var my = dy.reduce(function (a, b) { return a + b; }, 0) / n;
    var xx = 0, yy = 0, xy = 0;
    dx.forEach(function (x, i) { xx += (x-mx)*(x-mx); yy += (dy[i]-my)*(dy[i]-my); xy += (x-mx)*(dy[i]-my); });
    var a = xy / xx, slope = a * sy / xs;
    var centerX = x0 + mx * xs, centerY = y0 + my * sy;
    var intercept = centerY - slope * centerX;
    var r2 = yy ? Math.min(1, Math.max(0, xy * xy / (xx * yy))) : null;
    if (![slope, intercept].every(Number.isFinite)) return {error:t("This data range is too extreme for a reliable fit. Rescale the units and try again.")};
    return {slope:slope, intercept:intercept, r2:r2, centerX:centerX, centerY:centerY, n:n,
      predict:function (x) { return centerY + slope * (x - centerX); }};
  }
  function format(n) {
    if (!Number.isFinite(n)) return "undefined";
    if (n === 0) return "0";
    return String(Number(n.toPrecision(5)));
  }
  // A tick label with exactly the decimals its step needs (a step of 2.5 × 10^k needs one more than 10^k), so
  // neighboring ticks never share a label however far from zero they are: 1000000000000000.5 and 1000000000000001
  // once both read 1000000000000001, because labels stopped at 16 significant digits. Rounding to the step's decimals
  // also drops floating-point leftovers (0.30000000000000004 reads 0.3). Numbers that toFixed cannot write (1E21 and
  // up, or more than 100 decimals) keep enough significant digits for the step.
  function stepDecimals(step) {
    var k = Math.floor(Math.log10(step) + 1e-9), m = step / Math.pow(10, k);
    return Math.max(0, -k + (Math.abs(m - 2.5) < 1e-9 ? 1 : 0));
  }
  function tickFormat(n, step) {
    if (n === 0) return "0";
    var ok = step > 0 && Number.isFinite(step), decimals = ok ? stepDecimals(step) : 0;
    if (ok && decimals <= 100 && Math.abs(n) < 1e21) return String(Number(n.toFixed(decimals)));
    var precision = Math.min(21, Math.max(5, ok ? Math.ceil(Math.log10(Math.abs(n) / step)) + 3 : 5));
    return String(Number(n.toPrecision(precision)));
  }
  function axis(values, zero) {
    var lo = values.length ? Math.min.apply(null, values) : 0;
    var hi = values.length ? Math.max.apply(null, values) : 10;
    if (zero) { lo = Math.min(0, lo); hi = Math.max(0, hi); }
    if (lo === hi) { var pad = Math.abs(lo) * .1 || 1; lo -= pad; hi += pad; }
    var range = hi - lo;
    lo -= range * .06; hi += range * .06;
    if (zero && values.every(function (v) {return v >= 0;})) lo = 0;
    if (zero && values.some(function (v) {return v < 0;}) && values.every(function (v) {return v <= 0;})) hi = 0;
    var raw = (hi - lo) / 5;
    var power = Math.pow(10, Math.floor(Math.log10(raw)));
    var ratio = raw / power;
    var step = (ratio <= 1 ? 1 : ratio <= 2 ? 2 : ratio <= 2.5 ? 2.5 : ratio <= 5 ? 5 : 10) * power;
    // A step finer than the numbers can hold apart (values near 1E17 differing by a few units) would give ticks that
    // are the same number: take the next round step that the numbers can show.
    var nice = [1, 2, 2.5, 5], floor = Math.max(Math.abs(lo), Math.abs(hi)) * 2 * Number.EPSILON;
    for (var guard = 0; step <= floor && guard < 60; guard++) {
      var p10 = Math.pow(10, Math.floor(Math.log10(step) + 1e-9)), at = nice.indexOf(Math.round(step / p10 * 10) / 10);
      step = at >= 0 && at < nice.length - 1 ? nice[at + 1] * p10 : 10 * p10;
    }
    var min = Math.floor(lo / step) * step, max = Math.ceil(hi / step) * step;
    var ticks = [];
    for (var i = 0; i <= 12; i++) {
      var value = min + i * step;
      if (value > max + step * .01) break;
      ticks.push(Math.abs(value) < step * 1e-8 ? 0 : value);
    }
    return {min:min, max:max, ticks:ticks, step:step};
  }
  function splitLabel(text) {
    var m = text.trim().match(/^(.*?)\s*\(([^()]*)\)\s*$/);
    return m ? {name:m[1].trim().slice(0,50), unit:m[2].trim().slice(0,20)} : {name:text.trim().slice(0,50), unit:""};
  }
  // The column separator: a tab if the first record with something in it has a tab outside quotes, otherwise a comma.
  // Blank lines above the data do not count, and neither does a tab inside a quoted value ("Time<tab>(s)",...), which
  // once made a comma-separated file read as tab-separated. Quotes open and close by the same rules as in parse(), so
  // a quoted value can also run over several lines.
  function separator(text) {
    var quoted = false, cell = "", filled = false, tab = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c === '"' && text[i+1] === '"') i++;
        else if (c === '"') quoted = false;
      } else if (c === "\n") {
        if (filled) break;
        cell = ""; tab = false;
      } else if (c === "\t") { tab = true; cell = ""; }
      else if (c === ",") cell = "";
      else if (c === '"' && !cell.trim()) { quoted = true; filled = true; }
      else { cell += c; if (c.trim()) filled = true; }
    }
    return tab ? "\t" : ",";
  }
  // Quoted CSV and tab-separated spreadsheet data, including escaped quote characters.
  function parse(text) {
    text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    if (text.length > 1000000) throw Error(t("Choose a file smaller than 1 MB."));
    var delimiter = separator(text);
    // lines: the line of the pasted text or file where each kept row starts, so messages name the line the student
    // sees, even after blank lines or a header.
    var rows = [], lines = [], semicolons = [], row = [], cell = "", quoted = false, closed = false, semicolon = false;
    var line = 1, rowLine = 1;
    function finishCell() { row.push(cell.trim()); cell = ""; closed = false; }
    function finishRow() { finishCell(); if (row.some(function (c) {return c !== "";})) { rows.push(row); lines.push(rowLine); semicolons.push(semicolon); } row = []; semicolon = false; }
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c === '"' && text[i+1] === '"') {cell += '"'; i++;}
        else if (c === '"') {quoted = false; closed = true;}
        else { if (c === "\n") line++; cell += c; }
      } else if (c === delimiter) finishCell();
      else if (c === "\n") { finishRow(); line++; rowLine = line; }
      else if (c === ";" && !quoted) { semicolon = true; cell += c; }
      else if (c === '"' && !cell.trim() && !closed) {quoted = true; cell = "";}
      else if (closed && c.trim()) throw Error(t("Unexpected text after a quoted CSV value."));
      else cell += c;
    }
    if (quoted) throw Error(t("A quoted CSV value is missing its closing quote."));
    finishRow();
    if (!rows.length) throw Error(t("Paste or choose a table with two columns of data."));
    // A comma is the column separator, so a number written with a decimal comma cannot be told from a new column:
    // the message says so, and a semicolon (some spreadsheets' separator) is named for what it is.
    rows.forEach(function (r, i) {
      if (r.length === 2) return;
      throw Error(t(semicolons[i] ? "Line {line}: separate the two columns with a comma or a tab, not a semicolon." : "Line {line}: expected exactly two columns, separated by commas or tabs. Write decimals with a point, as in 1.5, because a comma starts a new column.", {line: lines[i]}));
    });
    // The first row is a header only when both cells are text. A cell that looks like a number is data, even out of
    // range (1e101), so it gets the out-of-range message instead of silently becoming an axis label.
    var labels = null;
    if (rows[0].every(function (c) { return problem(c) === "format"; })) { labels = rows.shift(); lines.shift(); }
    if (!rows.length) throw Error(t("Add at least one data pair below the header."));
    if (rows.length > LIMIT) throw Error(t("Please import at most 500 points."));
    // The first cell at fault is named, with what is wrong with it.
    rows.forEach(function (r, i) {
      [0, 1].forEach(function (j) {
        var why = problem(r[j]);
        if (!why) return;
        var values = {line: lines[i], column: j ? "y" : "x"};
        throw Error(t(why === "range" ? "Line {line}: the {column} value is out of range. Use a magnitude from 1e-100 to 1e100, or zero." : "Line {line}: the {column} value is not a number. Enter a number, with a decimal point as in 1.5 (not 1,5).", values));
      });
    });
    return {rows:rows, labels:labels};
  }
  function csv(points, labels) {
    function quote(s) {return '"' + String(s).replace(/"/g, '""') + '"';}
    return labels.map(quote).join(",") + "\r\n" + points.map(function (p) {return p.x + "," + p.y;}).join("\r\n") + "\r\n";
  }
  var api = {limit:LIMIT, number:number, problem:problem, pairs:pairs, fit:fit, format:format, tickFormat:tickFormat, axis:axis, parse:parse, csv:csv, splitLabel:splitLabel};
  if (typeof document !== "undefined") {
    var root = document.querySelector('[data-zsa-activity="virtual-lab-graphing"]');
    if (root) root.addEventListener("zsa-vlg:request-model", function (e) {e.detail.receive(api);});
  }
  if (typeof module === "object" && module.exports) module.exports = api;
}());
