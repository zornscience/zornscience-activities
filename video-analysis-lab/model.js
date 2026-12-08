// Video Analysis Lab: the model. The two practice clips, the ruler scale, frame pixels to meters, least-squares fits
// (straight line and parabola), number formats and the copied or downloaded data. No drawing and no words: lab.js
// builds the page and data.js holds the text.
//
// No globals: the page asks for this module with a "zsa-va:request-model" event on the activity root.
// (In Node, for the unit tests, it is module.exports.)
(function () {
  "use strict";
  // The practice clips: frame sheets made by clips/make_clips.py (8 frames to a row). Sizes are frame pixels. The
  // ruler and origin start away from the meter stick, so calibrating is the student's first job.
  var CLIPS = [
    {id: "drop", file: "clips/drop.webp", frames: 43, cols: 8, width: 300, height: 400, fps: 60,
      ruler: {a: [150, 300], b: [250, 300], length: 1}, origin: [36, 382], fits: {x: "none", y: "quadratic"}},
    {id: "projectile", file: "clips/projectile.webp", frames: 38, cols: 8, width: 560, height: 315, fps: 60,
      ruler: {a: [300, 150], b: [420, 150], length: 1}, origin: [170, 296], fits: {x: "linear", y: "quadratic"}}
  ];
  // Phone slow motion: a clip filmed at 120 or 240 frames per second and played back at 30 is 4 or 8 times slower.
  var SLOW = [1, 4, 8];
  var FILE_FPS = [24, 25, 30, 50, 60, 120, 240];

  function clip(id) {
    for (var i = 0; i < CLIPS.length; i++) if (CLIPS[i].id === id) return CLIPS[i];
    return null;
  }
  // Meters per frame pixel from the ruler's two ends and its real length. null when the ends are on top of each other
  // or the length is not a positive number.
  function scale(ruler) {
    var dx = ruler.b[0] - ruler.a[0], dy = ruler.b[1] - ruler.a[1], d = Math.sqrt(dx * dx + dy * dy);
    if (!(d >= 2) || !(ruler.length > 0)) return null;
    return ruler.length / d;
  }
  // Frame pixels (x right, y down) to meters from the origin (x right, y up).
  function toMeters(point, origin, mpp) {
    return [(point[0] - origin[0]) * mpp, (origin[1] - point[1]) * mpp];
  }
  // Time of a frame in real seconds: frame / frame rate, divided by the slow motion factor.
  function time(frame, fps, slow) { return frame / fps / (slow || 1); }

  // Rows of the data table, in frame order: [frame, t, x, y].
  function rows(points, origin, mpp, fps, slow) {
    return Object.keys(points).map(Number).sort(function (p, q) { return p - q; }).map(function (f) {
      var m = toMeters(points[f], origin, mpp);
      return [f, time(f, fps, slow), m[0], m[1]];
    });
  }

  // Least squares. Each returns null when there are too few points or the times are all the same.
  function fitLinear(ts, vs) {
    var n = ts.length;
    if (n < 2) return null;
    var st = 0, sv = 0, stt = 0, stv = 0;
    for (var i = 0; i < n; i++) { st += ts[i]; sv += vs[i]; stt += ts[i] * ts[i]; stv += ts[i] * vs[i]; }
    var den = n * stt - st * st;
    if (Math.abs(den) < 1e-12) return null;
    var m = (n * stv - st * sv) / den, b = (sv - m * st) / n;
    return {kind: "linear", m: m, b: b, r2: r2(ts, vs, function (t) { return m * t + b; })};
  }
  function fitQuadratic(ts, vs) {
    var n = ts.length;
    if (n < 3) return null;
    // Normal equations for v = A t² + B t + C, solved by Gaussian elimination with partial pivoting.
    var s = [0, 0, 0, 0, 0], r = [0, 0, 0];
    for (var i = 0; i < n; i++) {
      var p = 1;
      for (var k = 0; k <= 4; k++) { s[k] += p; if (k <= 2) r[k] += p * vs[i]; p *= ts[i]; }
    }
    var M = [[s[4], s[3], s[2], r[2]], [s[3], s[2], s[1], r[1]], [s[2], s[1], s[0], r[0]]];
    for (var c = 0; c < 3; c++) {
      var best = c;
      for (var j = c + 1; j < 3; j++) if (Math.abs(M[j][c]) > Math.abs(M[best][c])) best = j;
      var tmp = M[c]; M[c] = M[best]; M[best] = tmp;
      if (Math.abs(M[c][c]) < 1e-12) return null;
      for (var q = c + 1; q < 3; q++) {
        var f = M[q][c] / M[c][c];
        for (var z = c; z < 4; z++) M[q][z] -= f * M[c][z];
      }
    }
    var x = [0, 0, 0];
    for (var e = 2; e >= 0; e--) {
      var sum = M[e][3];
      for (var w = e + 1; w < 3; w++) sum -= M[e][w] * x[w];
      x[e] = sum / M[e][e];
    }
    var A = x[0], B = x[1], C = x[2];
    return {kind: "quadratic", A: A, B: B, C: C, accel: 2 * A, r2: r2(ts, vs, function (t) { return A * t * t + B * t + C; })};
  }
  function r2(ts, vs, f) {
    var mean = 0, i;
    for (i = 0; i < vs.length; i++) mean += vs[i];
    mean /= vs.length;
    var ssr = 0, sst = 0;
    for (i = 0; i < vs.length; i++) { ssr += Math.pow(vs[i] - f(ts[i]), 2); sst += Math.pow(vs[i] - mean, 2); }
    return sst < 1e-15 ? 1 : 1 - ssr / sst;
  }
  function fit(kind, ts, vs) {
    if (kind === "linear") return fitLinear(ts, vs);
    if (kind === "quadratic") return fitQuadratic(ts, vs);
    return null;
  }
  // The fitted value at time t.
  function evaluate(f, t) {
    if (!f) return NaN;
    return f.kind === "linear" ? f.m * t + f.b : f.A * t * t + f.B * t + f.C;
  }

  // Numbers for the page: a fixed number of decimals with a true minus sign, and no "−0.000".
  function fmt(n, digits) {
    var s = Number(n).toFixed(digits);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.replace("-", "−");
  }
  // Numbers for spreadsheets: a plain hyphen-minus, so the cell is a number.
  function plain(n, digits) {
    var s = Number(n).toFixed(digits);
    return /^-0\.?0*$/.test(s) ? s.slice(1) : s;
  }
  // The data as text: tab-separated (to paste) or comma-separated (CSV). header is the four column names.
  function table(list, header, sep) {
    var lines = [header.join(sep)];
    list.forEach(function (row) { lines.push([row[0], plain(row[1], 4), plain(row[2], 3), plain(row[3], 3)].join(sep)); });
    return lines.join("\n") + "\n";
  }
  // A good axis range for a list of values: padded, never empty, and always including zero when it is close.
  function range(values) {
    if (!values.length) return [0, 1];
    var lo = Math.min.apply(null, values), hi = Math.max.apply(null, values);
    if (lo > 0 && lo < (hi - lo) * 0.6) lo = 0;
    if (hi < 0 && -hi < (hi - lo) * 0.6) hi = 0;
    if (hi - lo < 0.05) { var mid = (hi + lo) / 2; lo = mid - 0.05; hi = mid + 0.05; }
    var pad = (hi - lo) * 0.08;
    return [lo - pad, hi + pad];
  }
  // Tick marks: a "nice" step (1, 2 or 5 times a power of ten) giving about five ticks.
  function ticks(lo, hi) {
    var raw = (hi - lo) / 5, p = Math.pow(10, Math.floor(Math.log10(raw))), step = p;
    [1, 2, 5, 10].some(function (k) { step = k * p; return step >= raw; });
    var out = [], start = Math.ceil(lo / step - 1e-9) * step;
    for (var v = start; v <= hi + 1e-9; v += step) out.push(Math.abs(v) < step * 1e-6 ? 0 : v);
    return {step: step, values: out, digits: Math.max(0, -Math.floor(Math.log10(step) + 1e-9))};
  }
  // ?from= back link: only https on exactly zornscience.org, with no port or credentials.
  function safeFrom(raw) {
    if (!raw) return null;
    try {
      var u = new URL(raw);
      if (u.protocol !== "https:" || u.hostname !== "zornscience.org" || u.port || u.username || u.password) return null;
      return u.href;
    } catch (e) { return null; }
  }

  var api = {CLIPS: CLIPS, SLOW: SLOW, FILE_FPS: FILE_FPS, clip: clip, scale: scale, toMeters: toMeters, time: time,
    rows: rows, fitLinear: fitLinear, fitQuadratic: fitQuadratic, fit: fit, evaluate: evaluate, fmt: fmt, plain: plain,
    table: table, range: range, ticks: ticks, safeFrom: safeFrom};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="video-analysis-lab"]');
  if (!root) return;
  root.addEventListener("zsa-va:request-model", function (event) { event.detail.receive(api); });
}());
