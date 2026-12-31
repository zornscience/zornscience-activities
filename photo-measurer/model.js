(function () {
  "use strict";
  // Photo Measurer: the measuring, with no page in it. Distances along a chromatography strip and Rf values, reading a
  // color from a circle of photo pixels, the calibration line for the color mode with its checks, and the text of the
  // copied tables. Runs in Node (tests) and in the page, where lab.js asks for it with a "zsa-pm:request-model" event.
  //
  // The color mode compares every solution with the white paper next to it and with the blank:
  //   color strength = -log10( (solution / its paper) / (blank / its paper) )
  // in one of the photo's three color channels, after undoing the sRGB curve. It is built like absorbance, but a phone
  // camera is not a spectrophotometer, so the page never calls it absorbance.

  // ---------- Chromatography ----------
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function length(a, b) { var d = sub(b, a); return Math.sqrt(d[0] * d[0] + d[1] * d[1]); }
  // How far along the line from the start to the solvent front a point sits: 0 at the start, 1 at the front. The point
  // is dropped onto that line at a right angle, so a tilted or sideways photo gives the same answer.
  function along(start, front, p) {
    var a = sub(front, start), n = a[0] * a[0] + a[1] * a[1];
    if (n < 16) return NaN;
    var d = sub(p, start);
    return (d[0] * a[0] + d[1] * a[1]) / n;
  }
  function rf(strip, p) { return strip.start && strip.front ? along(strip.start, strip.front, p) : NaN; }
  // Length per photo pixel, from the ruler laid over the ruler in the photo.
  function scale(ruler) {
    if (!ruler || !ruler.on || !(ruler.length > 0)) return null;
    var px = length(ruler.a, ruler.b);
    return px >= 4 ? ruler.length / px : null;
  }

  // ---------- Reading colors ----------
  var LINEAR = [];
  for (var i = 0; i < 256; i++) { var v = i / 255; LINEAR.push(v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); }
  function encode(x) { x = Math.max(0, Math.min(1, x)); return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055; }
  function trimmed(list) {
    list.sort(function (a, b) { return a - b; });
    var cut = Math.floor(list.length * 0.1), sum = 0, n = 0;
    for (var k = cut; k < list.length - cut; k++) { sum += list[k]; n++; }
    return n ? sum / n : 0;
  }
  // The average light in a circle of the photo (data is RGBA bytes). The brightest and darkest tenth are left out, so a
  // speck of dust or a scratch does not count. glare is the share of pixels at the camera's limit, spread is how much
  // the circle varies compared with its average.
  function sample(data, width, height, cx, cy, r) {
    var ch = [[], [], []], glare = 0, n = 0;
    var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(width - 1, Math.ceil(cx + r));
    var y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(height - 1, Math.ceil(cy + r));
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > r * r) continue;
        var o = (y * width + x) * 4;
        ch[0].push(LINEAR[data[o]]); ch[1].push(LINEAR[data[o + 1]]); ch[2].push(LINEAR[data[o + 2]]);
        if (data[o] >= 252 && data[o + 1] >= 252 && data[o + 2] >= 252) glare++;
        n++;
      }
    }
    if (!n) return null;
    var spread = 0;
    var rgb = ch.map(function (list) {
      var m = trimmed(list), q = 0;
      list.forEach(function (u) { q += (u - m) * (u - m); });
      spread = Math.max(spread, Math.sqrt(q / list.length) / Math.max(m, 0.05));
      return m;
    });
    return {rgb: rgb, glare: glare / n, spread: spread, count: n};
  }
  // Where the white paper is, as one distance up or down from every circle: the nearest place that is even, not blown
  // out, and about as bright in all three colors as the brightest place above or below each circle. Null if none is.
  function findPaper(data, width, height, points, r) {
    var offsets = [], best = points.map(function () { return 0; });
    for (var o = r * 2.4; o < height; o += r * 1.2) offsets.push(-Math.round(o), Math.round(o));
    var found = offsets.map(function (dy) {
      var low = points.map(function (p) {
        var y = p[1] + dy;
        if (y < r || y > height - 1 - r) return 0;
        var s = sample(data, width, height, p[0], y, r);
        return !s || s.spread > 0.08 || s.glare > 0.5 ? 0 : Math.min(s.rgb[0], s.rgb[1], s.rgb[2]);
      });
      low.forEach(function (v, i) { best[i] = Math.max(best[i], v); });
      return {dy: dy, low: low};
    });
    found.forEach(function (f) { f.score = Math.min.apply(null, f.low.map(function (v, i) { return best[i] ? v / best[i] : 0; })); });
    var top = Math.max.apply(null, found.map(function (f) { return f.score; }).concat([0]));
    if (top < 0.5) return null;
    return [0, found.filter(function (f) { return f.score >= top * 0.92; })[0].dy];
  }
  function css(rgb) { return "rgb(" + rgb.map(function (u) { return Math.round(encode(u) * 255); }).join(", ") + ")"; }
  function bright(rgb) { return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]; }
  // A plain name for a spot's color, judged against the paper around it (so yellow room light does not turn it orange).
  function colorName(rgb, paper) {
    var c = rgb.map(function (u, k) { return encode(Math.min(1, u / Math.max(0.02, paper[k]))); });
    var hi = Math.max(c[0], c[1], c[2]), lo = Math.min(c[0], c[1], c[2]), d = hi - lo;
    if (d < 0.045) return hi < 0.45 ? "black" : "gray";
    var h = hi === c[0] ? ((c[1] - c[2]) / d + 6) % 6 : hi === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4;
    h *= 60;
    if (h < 16 || h >= 345) return "red";
    if (h < 38) return hi < 0.6 ? "brown" : "orange";
    if (h < 68) return "yellow";
    if (h < 165) return "green";
    if (h < 238) return "blue";
    return h < 292 ? "purple" : "pink";
  }

  // ---------- The calibration line ----------
  var DARK = 0.02;        // below this a camera's channel is close to black, and its tone curve can't be trusted
  var GLARE = 0.03;       // more than 3% of the circle at the camera's limit
  var SPREAD = 0.16;      // an edge, a reflection or a shadow inside the circle
  var GOOD = 0.98, POOR = 0.95; // R² of the calibration line
  // Student's t for a 95% range, by degrees of freedom.
  var T95 = [NaN, 12.71, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228];
  function t95(df) { return df < 1 ? NaN : df < T95.length ? T95[df] : 2.2; }
  function line(points) {
    var n = points.length, sx = 0, sy = 0;
    points.forEach(function (p) { sx += p[0]; sy += p[1]; });
    var mx = sx / n, my = sy / n, sxx = 0, sxy = 0, syy = 0;
    points.forEach(function (p) { sxx += (p[0] - mx) * (p[0] - mx); sxy += (p[0] - mx) * (p[1] - my); syy += (p[1] - my) * (p[1] - my); });
    if (n < 2 || sxx <= 0) return null;
    var m = sxy / sxx, b = my - m * mx, sse = 0;
    points.forEach(function (p) { var e = p[1] - m * p[0] - b; sse += e * e; });
    return {m: m, b: b, r2: syy > 0 ? 1 - sse / syy : 0, s: n > 2 ? Math.sqrt(sse / (n - 2)) : NaN, n: n, mx: mx, sxx: sxx};
  }
  // samples: [{id, kind: "blank" | "known" | "unknown", conc, spot, paper}] with spot and paper from sample().
  // Returns the channel used, the line, each solution's color strength, each unknown's concentration with its 95%
  // range from the scatter of the known solutions, and the problems found.
  function calibrate(samples) {
    var out = {state: "blank", channel: null, fit: null, points: [], unknowns: [], left: [], problems: [], max: 0};
    var blank = samples.filter(function (s) { return s.kind === "blank"; })[0];
    // Problems that do not depend on the line.
    var papers = samples.map(function (s) { return bright(s.paper.rgb); }), best = Math.max.apply(null, papers.concat([0]));
    samples.forEach(function (s) {
      var p = s.paper.rgb, hi = Math.max(p[0], p[1], p[2]), lo = Math.min(p[0], p[1], p[2]);
      if (bright(p) < best * 0.3 || lo < hi * 0.4) out.problems.push({kind: "paper", id: s.id});
      if (s.spot.glare > GLARE || s.paper.glare > 0.5) out.problems.push({kind: "glare", id: s.id});
      else if (s.spot.spread > SPREAD) out.problems.push({kind: "edge", id: s.id});
    });
    out.light = papers.length > 1 ? 1 - Math.min.apply(null, papers) / best : 0;
    if (!blank) return out;
    out.state = "known";
    function part(s, ch) { return s.spot.rgb[ch] / Math.max(1e-4, s.paper.rgb[ch]); }
    function strength(s, ch) { return -Math.log(Math.max(1e-5, part(s, ch)) / Math.max(1e-5, part(blank, ch))) / Math.LN10; }
    var knowns = samples.filter(function (s) { return s.kind === "blank" || (s.kind === "known" && s.conc > 0); });
    var choice = null;
    [0, 1, 2].forEach(function (ch) {
      var used = knowns.filter(function (s) { return s.spot.rgb[ch] >= DARK; });
      if (used.length < 3) return;
      var pts = used.map(function (s) { return [s.kind === "blank" ? 0 : s.conc, strength(s, ch)]; });
      var f = line(pts);
      if (!f) return;
      var top = Math.max.apply(null, pts.map(function (p) { return p[0]; }));
      if (f.m * top < 0.04) return; // this channel hardly changes
      var score = Math.max(f.s, 0.012) / (f.m * top) * (1 + 0.6 * (knowns.length - used.length));
      if (!choice || score < choice.score) choice = {ch: ch, fit: f, used: used, score: score, top: top};
    });
    var enough = knowns.length >= 3 && knowns.filter(function (s, k) {
      return knowns.findIndex(function (q) { return (q.conc || 0) === (s.conc || 0); }) === k; }).length >= 3;
    if (!choice) { if (enough) out.state = "flat"; return out; }
    var c = choice.ch, f = choice.fit;
    out.channel = c; out.fit = f; out.max = choice.top;
    out.left = knowns.filter(function (s) { return choice.used.indexOf(s) < 0; }).map(function (s) { return s.id; });
    out.left.forEach(function (id) { out.problems.push({kind: "dark", id: id}); });
    out.points = samples.map(function (s) {
      return {id: s.id, kind: s.kind, conc: s.kind === "blank" ? 0 : s.conc, strength: strength(s, c), used: choice.used.indexOf(s) >= 0};
    });
    out.quality = f.r2 >= GOOD ? "good" : f.r2 >= POOR ? "fair" : "poor";
    out.state = out.quality === "poor" ? "bent" : "ready";
    samples.forEach(function (s) {
      if (s.kind !== "unknown") return;
      var y = strength(s, c), x = (y - f.b) / f.m;
      var half = f.n > 2 ? t95(f.n - 2) * Math.max(f.s, 0.002) / f.m * Math.sqrt(1 + 1 / f.n + (x - f.mx) * (x - f.mx) / f.sxx) : NaN;
      out.unknowns.push({id: s.id, strength: y, conc: x, low: Math.max(0, x - half), high: x + half,
        inside: x >= -0.02 * choice.top && x <= choice.top * 1.02, dark: s.spot.rgb[c] < DARK});
    });
    return out;
  }

  // ---------- Numbers and tables ----------
  function plain(n, digits) {
    if (!isFinite(n)) return "";
    var t = n.toFixed(digits);
    return Number(t) === 0 ? (0).toFixed(digits) : t;
  }
  function fmt(n, digits) { return plain(n, digits).replace("-", "\u2212"); }
  // Digits after the point so a concentration of this size shows about 2 or 3 figures.
  function digitsFor(top) { return top > 0 ? Math.max(0, Math.min(12, 2 - Math.floor(Math.log(2 * top) / Math.LN10 + 1e-9))) : 2; }
  function ticks(top) {
    var raw = top / 4, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), u = raw / p;
    var step = (u <= 1 ? 1 : u <= 2 ? 2 : u <= 2.5 ? 2.5 : u <= 5 ? 5 : 10) * p, list = [];
    for (var x = 0; x <= top * 1.0001; x += step) list.push(Number(x.toPrecision(6)));
    var digits = 0;
    while (digits < 12 && Math.abs(step * Math.pow(10, digits) - Math.round(step * Math.pow(10, digits))) > 1e-6 * step * Math.pow(10, digits)) digits++;
    return {values: list, digits: digits};
  }
  function cell(value, sep) {
    var t = String(value).replace(/[\t\r\n]+/g, " ");
    // A spreadsheet reads a cell that starts with = + - or @ as a formula. A name typed that way stays a name.
    if (/^[=+\-@]/.test(t) && !isFinite(Number(t))) t = "'" + t;
    return sep === "," && /[",]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  }
  function table(rows, sep) { return rows.map(function (r) { return r.map(function (v) { return cell(v, sep); }).join(sep); }).join("\n") + "\n"; }
  // A concentration typed by a student: a decimal point or comma, nothing else. NaN when it is not a number above 0.
  function readNumber(text) {
    var t = String(text).trim().replace(",", ".");
    return /^\d*\.?\d+$|^\d+\.$/.test(t) && Number(t) > 0 ? Number(t) : NaN;
  }

  // ---------- Showing the photo ----------
  // The largest working copy of a photo: 2,400 pixels on the long side keeps a 48-megapixel photo quick on a phone.
  function workingSize(w, h, limit) {
    var k = Math.min(1, (limit || 2400) / Math.max(w, h));
    return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))];
  }
  function fitView(w, h, boxW, boxH) {
    var k = Math.min(boxW / w, boxH / h);
    return {k: k, x: (boxW - w * k) / 2, y: (boxH - h * k) / 2};
  }
  // Keeps the photo over the stage: centered when it is smaller than the stage, never dragged off it when larger.
  function clampView(view, w, h, boxW, boxH) {
    function one(offset, size, box) { return size <= box ? (box - size) / 2 : Math.max(box - size, Math.min(0, offset)); }
    return {k: view.k, x: one(view.x, w * view.k, boxW), y: one(view.y, h * view.k, boxH)};
  }
  // Zoom so that the photo point under (px, py) stays where it is.
  function zoomView(view, factor, px, py, w, h, boxW, boxH) {
    var fit = fitView(w, h, boxW, boxH).k, k = Math.max(fit, Math.min(fit * 12, view.k * factor));
    var ix = (px - view.x) / view.k, iy = (py - view.y) / view.k;
    return clampView({k: k, x: px - ix * k, y: py - iy * k}, w, h, boxW, boxH);
  }

  function safeFrom(value) {
    if (!value) return "";
    try {
      var u = new URL(value);
      return u.protocol === "https:" && u.hostname === "zornscience.org" && !u.port && !u.username && !u.password ? u.href : "";
    } catch (e) { return ""; }
  }

  var api = {along: along, rf: rf, length: length, scale: scale, sample: sample, findPaper: findPaper, css: css, colorName: colorName, line: line, calibrate: calibrate,
    t95: t95, plain: plain, fmt: fmt, digitsFor: digitsFor, ticks: ticks, table: table, readNumber: readNumber, workingSize: workingSize,
    fitView: fitView, clampView: clampView, zoomView: zoomView, safeFrom: safeFrom, encode: encode, bright: bright};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="photo-measurer"]');
  if (root) root.addEventListener("zsa-pm:request-model", function (event) { event.detail.receive(api); });
}());
