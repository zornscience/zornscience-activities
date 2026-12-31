// Every figure in the Free-Response Coach, drawn as SVG: the figures in the questions, the blank axes, and the sample
// drawings that earn a point or just miss it. draw(name, language, alt) returns an <svg role="img">. Colors and line
// styles are classes in coach.css. Two lines on one graph always differ by a dash and a label as well as by color.
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var ES = {
    "Binding energy (MJ/mol)": "Energía de ligadura (MJ/mol)", "Relative number of electrons": "Número relativo de electrones",
    "Energy": "Energía", "Reaction progress": "Avance de la reacción", "no catalyst": "sin catalizador", "with catalyst": "con catalizador",
    "Volume of NaOH (mL)": "Volumen de NaOH (mL)", "equivalence": "equivalencia", "point": "", "salt bridge": "puente salino",
    "Contractions per minute": "Contracciones por minuto", "Sucrose concentration (mM)": "Concentración de sacarosa (mM)", "poison": "veneno",
    "Light intensity (µmol/(m²·s))": "Intensidad de la luz (µmol/(m²·s))", "Net O₂ release (µmol/(m²·s))": "O₂ neto liberado (µmol/(m²·s))",
    "light": "luz", "oxygen": "oxígeno", "sun": "sol", "shade": "sombra",
    "ribosome": "ribosoma", "mRNA": "ARNm", "tRNA": "ARNt",
    "Hawks": "Halcones", "Sparrows": "Gorriones", "Snakes": "Serpientes", "Grasshoppers": "Saltamontes", "Mice": "Ratones", "Grass": "Pasto", "Decomposers": "Descomponedores",
    "Cart 1": "Carrito 1", "Cart 2": "Carrito 2", "Cart A": "Carrito A", "Cart B": "Carrito B",
    "Top view": "Desde arriba", "Side view": "De lado", "axis": "eje", "coin": "moneda",
    "Ramp 1": "Rampa 1", "Ramp 2": "Rampa 2", "launcher": "lanzador", "photogate": "fotocompuerta",
    "hinge": "bisagra", "cable": "cable", "sign": "letrero", "planet": "planeta", "satellite": "satélite",
    "Net force": "Fuerza neta", "Velocity": "Velocidad", "liquid": "líquido", "masses": "masas",
    "Speed": "Rapidez", "Friction force": "Fuerza de fricción", "*v* (m/s)": "*v* (m/s)", "Position": "Posición",
    "*v*_{max}": "*v*_{máx}", "*f*_{max}": "*f*_{máx}", "*F*_{H}": "*F*_{B}", "added mass *M* (kg)": "masa agregada *M* (kg)", "depth *d* (m)": "profundidad *d* (m)"
  };

  function make(lang) {
    var svg = null;
    function el(tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] !== undefined) n.setAttribute(k, attrs[k]); });
      if (parent !== null) (parent || svg).appendChild(n);
      return n;
    }
    function t(s) { return lang === "es" && ES[s] !== undefined ? ES[s] : s; }
    function r(v) { return Math.round(v * 100) / 100; }
    var d = {
      size: function (w, h) { svg = el("svg", {viewBox: "0 0 " + w + " " + h, width: w, height: h, "class": "zsa-frc-svg"}, null); d.w = w; d.h = h; return d; },
      get: function () { return svg; },
      line: function (x1, y1, x2, y2, cls) { return el("line", {x1: r(x1), y1: r(y1), x2: r(x2), y2: r(y2), "class": cls || "f-line"}); },
      path: function (p, cls) { return el("path", {d: p, "class": cls || "f-line"}); },
      poly: function (pts, cls) { return el("path", {d: "M" + pts.map(function (p) { return r(p[0]) + " " + r(p[1]); }).join("L"), "class": cls || "f-a"}); },
      rect: function (x, y, w, h, cls, rx) { return el("rect", {x: r(x), y: r(y), width: r(w), height: r(h), rx: rx, "class": cls || "f-shape"}); },
      circle: function (x, y, rad, cls) { return el("circle", {cx: r(x), cy: r(y), r: rad, "class": cls || "f-dot"}); },
      ellipse: function (x, y, rx, ry, cls) { return el("ellipse", {cx: r(x), cy: r(y), rx: rx, ry: ry, "class": cls || "f-shape"}); },
      // *italic*, _{sub} and ^{sup} in a label. at: start, middle or end. turn: degrees around the point.
      text: function (x, y, s, at, cls, turn) {
        var n = el("text", {x: r(x), y: r(y), "class": "f-t" + (cls ? " " + cls : ""), "text-anchor": at || "middle", transform: turn ? "rotate(" + turn + " " + r(x) + " " + r(y) + ")" : undefined});
        var shift = 0;
        t(s).split(/(\*[^*]+\*|_\{[^}]*\}|\^\{[^}]*\})/).forEach(function (bit) {
          if (!bit) return;
          var sub = bit.indexOf("_{") === 0, sup = bit.indexOf("^{") === 0, it = bit.charAt(0) === "*";
          var span = el("tspan", {"class": sub || sup ? "f-sub" : it ? "f-i" : undefined}, n), want = sub ? 4 : sup ? -5 : 0;
          if (want !== shift) span.setAttribute("dy", want - shift);
          shift = want;
          span.textContent = sub || sup ? bit.slice(2, -1) : it ? bit.slice(1, -1) : bit;
        });
        return n;
      },
      span: function (x1, x2, y) { d.line(x1, y, x2, y, "f-dim"); d.line(x1, y - 5, x1, y + 5, "f-dim"); d.line(x2, y - 5, x2, y + 5, "f-dim"); },
      arrow: function (x1, y1, x2, y2, cls, head) {
        var a = Math.atan2(y2 - y1, x2 - x1), s = head || 9, bx = x2 - Math.cos(a) * s * 0.8, by = y2 - Math.sin(a) * s * 0.8;
        d.line(x1, y1, bx, by, (cls || "f-v") + " f-shaft");
        function p(da, len) { return r(x2 - Math.cos(a + da) * len) + " " + r(y2 - Math.sin(a + da) * len); }
        d.path("M" + r(x2) + " " + r(y2) + "L" + p(0.42, s * 1.15) + "L" + p(-0.42, s * 1.15) + "Z", (cls || "f-v") + " f-head");
      },
      // Axes in a box. o: x, y (ranges), xt, yt (tick values), xl, yl (labels), grid, box [left, top, width, height], x0 (value where the horizontal axis sits)
      plot: function (o) {
        var b = o.box, X = function (v) { return b[0] + (v - o.x[0]) / (o.x[1] - o.x[0]) * b[2]; }, Y = function (v) { return b[1] + b[3] - (v - o.y[0]) / (o.y[1] - o.y[0]) * b[3]; };
        var base = o.x0 === undefined ? o.y[0] : o.x0;
        (o.xg || o.xt || []).forEach(function (v) { if (o.grid) d.line(X(v), b[1], X(v), b[1] + b[3], "f-grid"); });
        (o.yg || o.yt || []).forEach(function (v) { if (o.grid) d.line(b[0], Y(v), b[0] + b[2], Y(v), "f-grid"); });
        d.line(b[0], Y(base), b[0] + b[2] + 6, Y(base), "f-axis"); d.line(b[0], b[1] - 6, b[0], b[1] + b[3], "f-axis");
        (o.xt || []).forEach(function (v, i) {
          if (!o.noTicks) d.line(X(v), Y(base) - 3, X(v), Y(base) + 3, "f-axis");
          var s = o.xn ? o.xn[i] : String(v).replace("-", "−");
          if (s) d.text(X(v), (o.xlow ? b[1] + b[3] : Y(base)) + 17, s, "middle", "f-n");
        });
        (o.yt || []).forEach(function (v, i) {
          if (!o.noTicks) d.line(b[0] - 3, Y(v), b[0] + 3, Y(v), "f-axis");
          var s = o.yn ? o.yn[i] : String(v).replace("-", "−");
          if (s) d.text(b[0] - 7, Y(v) + 4.5, s, "end", "f-n");
        });
        if (o.xl) d.text(b[0] + b[2] / 2, b[1] + b[3] + (o.xt ? 37 : 22), o.xl);
        if (o.yl) d.text(o.ylx || 13, b[1] + b[3] / 2, o.yl, "middle", "", -90);
        return {X: X, Y: Y, curve: function (f, a, c, cls, n) { var pts = [], i; n = n || 80; for (i = 0; i <= n; i++) { var v = a + (c - a) * i / n; pts.push([X(v), Y(f(v))]); } return d.poly(pts, cls); },
          pts: function (list, cls) { return d.poly(list.map(function (p) { return [X(p[0]), Y(p[1])]; }), cls); },
          dots: function (list, cls) { list.forEach(function (p) { d.circle(X(p[0]), Y(p[1]), 4.6, cls || "f-pt"); }); }};
      }
    };
    return d;
  }

  // ---------- Chemistry ----------
  function pes(d) {
    d.size(400, 262);
    var P = d.plot({x: [0, 100], y: [0, 7], yt: [1, 2, 3, 4, 5, 6], grid: true, xg: [], box: [46, 22, 340, 176], yl: "Relative number of electrons"});
    [[10, 2, "151"], [32, 2, "12.1"], [48, 6, "7.79"], [74, 2, "1.09"], [92, 1, "0.58"]].forEach(function (p, i) {
      P.pts([[p[0] - 3, 0], [p[0] - 0.8, p[1] * 0.92], [p[0], p[1]], [p[0] + 0.8, p[1] * 0.92], [p[0] + 3, 0]], "f-peak");
      d.text(P.X(p[0]), P.Y(p[1]) - 7, String(i + 1), "middle", "f-b");
      d.text(P.X(p[0]), P.Y(0) + 17, p[2], "middle", "f-n");
    });
    d.text(216, 238, "Binding energy (MJ/mol)");
    [21, 61].forEach(function (x) { d.rect(P.X(x) - 4, P.Y(0) - 7, 8, 14, "f-gap"); d.line(P.X(x) - 6, P.Y(0) + 6, P.X(x) - 1, P.Y(0) - 6, "f-axis"); d.line(P.X(x) + 1, P.Y(0) + 6, P.X(x) + 6, P.Y(0) - 6, "f-axis"); });
  }
  function lewis(d, lone) {
    d.size(260, 170);
    function pair(x, y, a) { var c = Math.cos(a) * 5, s = Math.sin(a) * 5; d.circle(x + c, y + s, 2.7, "f-e"); d.circle(x - c, y - s, 2.7, "f-e"); }
    var N = [130, 62], L = [66, 112], R = [194, 112];
    d.text(N[0], N[1] + 8, "N", "middle", "f-atom"); d.text(L[0], L[1] + 8, "O", "middle", "f-atom"); d.text(R[0], R[1] + 8, "O", "middle", "f-atom");
    d.line(115, 70, 80, 97.5, "f-bond"); d.line(119, 76, 85, 103, "f-bond"); d.line(144, 73, 179, 100.5, "f-bond");
    if (lone) pair(N[0], N[1] - 18, 0);
    pair(L[0] - 13, L[1] - 13, -Math.PI / 4); pair(L[0] - 5, L[1] + 19, 0.2);
    pair(R[0] + 14, R[1] - 12, Math.PI / 4); pair(R[0] + 14, R[1] + 13, -Math.PI / 4); pair(R[0] - 12, R[1] + 15, Math.PI / 4);
    d.path("M36 24H26V150H36", "f-line"); d.path("M224 24H234V150H224", "f-line"); d.text(243, 30, "−", "middle", "f-b");
  }
  function profile(d, second) {
    d.size(340, 232);
    d.line(40, 14, 40, 200, "f-axis"); d.line(40, 200, 328, 200, "f-axis");
    d.text(20, 108, "Energy", "middle", "", -90); d.text(184, 220, "Reaction progress");
    d.path("M52 122H92C132 122 138 38 172 38S214 160 256 160H318", "f-a");
    d.text(46, 141, "2NO + Br_{2}", "start", "f-n"); d.text(290, 152, "2NOBr", "middle", "f-n");
    if (second) {
      d.path(second === "good" ? "M52 122H92C132 122 140 82 172 82S212 160 256 160H318" : "M52 122H92C132 122 140 82 172 82S212 186 256 186H318", "f-c");
      d.text(204, 40, "no catalyst", "start", "f-n f-ta"); d.text(180, 172, "with catalyst", "middle", "f-n f-tc");
    }
  }
  function flask(d) {
    d.size(200, 190);
    d.circle(100, 118, 58, "f-brown"); d.rect(86, 26, 28, 40, "f-brown f-noline"); d.path("M86 62V26M114 26V62", "f-line"); d.rect(82, 14, 36, 14, "f-shape", 3);
    [[80, 100], [118, 96], [98, 126], [72, 132], [130, 128], [104, 152], [96, 78]].forEach(function (p, i) {
      if (i % 3) { d.circle(p[0], p[1], 3.4, "f-mol"); return; }
      d.circle(p[0] - 3.4, p[1], 3.4, "f-mol2"); d.circle(p[0] + 3.4, p[1], 3.4, "f-mol2");
    });
  }
  // The pH as NaOH is added to 25.00 mL of 0.100 M acid: weak (Ka 1.4e-4) or strong. Charge balance, solved by halving.
  function pH(ml, Ka) {
    var v = 25 + ml, c = 2.5 / v, na = 0.1 * ml / v, lo = 0, hi = 14, i, mid, h;
    for (i = 0; i < 50; i++) { mid = (lo + hi) / 2; h = Math.pow(10, -mid); if (h + na > 1e-14 / h + (Ka ? c * Ka / (Ka + h) : c)) lo = mid; else hi = mid; }
    return lo;
  }
  function titration(d, kind) {
    d.size(360, 292);
    var P = d.plot({x: [0, 40], y: [0, 14], xt: [0, 10, 20, 30, 40], yt: [0, 2, 4, 6, 8, 10, 12, 14], grid: true, xg: [5, 10, 15, 20, 25, 30, 35, 40], box: [48, 14, 296, 224], xl: "Volume of NaOH (mL)", yl: "pH"});
    if (!kind) return;
    var Ka = kind === "strong" ? 0 : 1.4e-4;
    P.curve(function (v) { return pH(v, Ka); }, 0, 40, "f-a", 400);
    if (kind === "weak") { d.circle(P.X(12.5), P.Y(3.85), 4.6, "f-pt"); d.text(P.X(12.5), P.Y(3.85) + 20, "3.85", "middle", "f-n"); }
    if (kind !== "strong") {
      var y = kind === "weak" ? 8.28 : 7;
      d.circle(P.X(25), P.Y(y), 5, "f-pt2");
      d.text(P.X(25) + 10, P.Y(y) + 5, kind === "weak" ? "pH 8.3" : "pH 7", "start", "f-n f-b");
    }
  }
  function cell(d) {
    d.size(400, 244);
    d.path("M88 120V46H312V120", "f-wire"); d.circle(200, 46, 22, "f-meter"); d.text(200, 52, "V", "middle", "f-b");
    [[30, "f-ni", "f-nis", "Ni", "Ni^{2+}"], [254, "f-cu", "f-cus", "Cu", "Cu^{2+}"]].forEach(function (b) {
      d.path("M" + b[0] + " 142H" + (b[0] + 116) + "V222Q" + (b[0] + 116) + " 230 " + (b[0] + 108) + " 230H" + (b[0] + 8) + "Q" + b[0] + " 230 " + b[0] + " 222Z", b[2]);
      d.path("M" + b[0] + " 112V222Q" + b[0] + " 230 " + (b[0] + 8) + " 230H" + (b[0] + 108) + "Q" + (b[0] + 116) + " 230 " + (b[0] + 116) + " 222V112", "f-line");
      d.rect(b[0] + 45, 98, 26, 104, b[1], 2); d.text(b[0] + 58, 92, b[3], "end", "f-b f-elec"); d.text(b[0] + 58, 221, "1.0 M " + b[4], "middle", "f-n");
    });
    d.path("M124 184V112Q124 88 148 88H252Q276 88 276 112V184H262V114Q262 102 250 102H150Q138 102 138 114V184Z", "f-bridge");
    d.text(200, 121, "salt bridge", "middle", "f-n");
  }

  // ---------- Biology ----------
  function vacuole(d) {
    d.size(400, 280);
    var P = d.plot({x: [0, 5], y: [0, 7], yt: [0, 1, 2, 3, 4, 5, 6, 7], grid: true, xg: [], box: [46, 14, 344, 200], yl: "Contractions per minute"});
    [["0", 6, 0.5], ["30", 4.4, 0.4], ["60", 2.6, 0.4], ["90", 0.8, 0.3], ["0", 0.7, 0.3]].forEach(function (b, i) {
      var x = P.X(i + 0.5), w = 42;
      d.rect(x - w / 2, P.Y(b[1]), w, P.Y(0) - P.Y(b[1]), i === 4 ? "f-bar2" : "f-bar");
      d.line(x, P.Y(b[1] + b[2]), x, P.Y(b[1] - b[2]), "f-err"); d.line(x - 7, P.Y(b[1] + b[2]), x + 7, P.Y(b[1] + b[2]), "f-err"); d.line(x - 7, P.Y(b[1] - b[2]), x + 7, P.Y(b[1] - b[2]), "f-err");
      d.text(x, P.Y(0) + 18, b[0], "middle", "f-n");
      if (i === 4) d.text(x, P.Y(0) + 34, "poison", "middle", "f-n f-b");
    });
    d.text(P.X(2), 268, "Sucrose concentration (mM)");
  }
  var LIGHT = [0, 100, 200, 400, 800, 1200], SUN = [-2, 3, 9, 15, 20, 21], SHADE = [-1, 4, 6, 7, 7, 7];
  function light(d, o) {
    d.size(400, 290);
    var even = !o.bad, P = d.plot({x: even ? [0, 1250] : [0, 5.4], y: [-5, 25], x0: 0, xlow: true, xt: even ? [0, 200, 400, 600, 800, 1000, 1200] : [0, 1, 2, 3, 4, 5],
      xn: even ? ["0", "200", "400", "600", "800", "1,000", "1,200"] : ["0", "100", "200", "400", "800", "1,200"], yt: [-5, 0, 5, 10, 15, 20, 25], grid: true, box: [50, 12, 338, 222],
      xl: even ? "Light intensity (µmol/(m²·s))" : "light", yl: even ? "Net O₂ release (µmol/(m²·s))" : "oxygen"});
    if (!o.lines) return;
    [[SUN, o.same ? "f-a" : "f-a", "sun"], [SHADE, o.same ? "f-a" : "f-c", "shade"]].forEach(function (s, k) {
      if (o.join !== false) P.pts(LIGHT.map(function (v, i) { return [v, s[0][i]]; }), s[1]);
      if (o.err) LIGHT.forEach(function (v, i) { var x = P.X(v), a = P.Y(s[0][i] + 1), b = P.Y(s[0][i] - 1); d.line(x, a, x, b, "f-err"); d.line(x - 5, a, x + 5, a, "f-err"); d.line(x - 5, b, x + 5, b, "f-err"); });
      LIGHT.forEach(function (v, i) { d.circle(P.X(v), P.Y(s[0][i]), 3.8, k && !o.same ? "f-pt2" : "f-pt"); });
      if (!o.same) d.text(P.X(1000), P.Y(k ? 7 : 20.5) + (k ? 22 : -12), s[2], "middle", "f-b " + (k ? "f-tc" : "f-ta"));
    });
  }
  function ribosome(d) {
    d.size(430, 260);
    d.path("M92 128Q92 96 124 96H258Q290 96 290 128V196Q290 232 254 232H128Q92 232 92 196Z", "f-ribo"); d.text(191, 252, "ribosome", "middle", "f-n");
    d.rect(12, 176, 406, 26, "f-mrna", 6); d.text(12, 170, "5′", "start", "f-n"); d.text(418, 170, "3′", "end", "f-n"); d.text(404, 220, "mRNA", "end", "f-n");
    ["AUG", "GCU", "UGG", "GAA", "UAA"].forEach(function (c, i) { c.split("").forEach(function (b, j) { d.text(38 + i * 80 + j * 20 - (i ? 0 : 0), 194, b, "middle", "f-base"); }); if (i) d.line(18 + i * 80, 176, 18 + i * 80, 202, "f-grid2"); });
    [[138, "???"], [218, "ACC"]].forEach(function (tr) {
      d.path("M" + (tr[0] - 32) + " 174V150H" + (tr[0] - 9) + "V82H" + (tr[0] + 9) + "V150H" + (tr[0] + 32) + "V174Z", "f-trna");
      tr[1].split("").forEach(function (b, j) { d.text(tr[0] - 20 + j * 20, 168, b, "middle", "f-base"); });
    });
    d.circle(138, 66, 19, "f-aa"); d.text(138, 71, "Ala", "middle", "f-n"); d.line(120, 58, 106, 47, "f-bond"); d.circle(90, 37, 19, "f-aa"); d.text(90, 42, "Met", "middle", "f-n");
    d.circle(218, 66, 19, "f-aa2"); d.text(218, 71, "Trp", "middle", "f-n"); d.text(244, 126, "tRNA", "start", "f-n");
  }
  function web(d) {
    d.size(400, 300);
    var P = {Hawks: [150, 26], Sparrows: [70, 102], Snakes: [230, 102], Grasshoppers: [70, 182], Mice: [230, 182], Grass: [150, 262]};
    [["Grass", "Grasshoppers"], ["Grass", "Mice"], ["Grasshoppers", "Sparrows"], ["Mice", "Snakes"], ["Sparrows", "Hawks"], ["Snakes", "Hawks"]].forEach(function (a) {
      var f = P[a[0]], g = P[a[1]], dx = g[0] - f[0]; d.arrow(f[0] + Math.sign(dx) * 26, f[1] - 17, g[0] - Math.sign(dx) * 26, g[1] + 19, "f-v");
    });
    Object.keys(P).forEach(function (n) { d.rect(P[n][0] - 58, P[n][1] - 16, 116, 32, n === "Grass" ? "f-node2" : "f-node", 16); d.text(P[n][0], P[n][1] + 5, n, "middle", "f-n f-b"); });
    d.path("M296 12Q312 12 312 28V128Q312 144 324 144Q312 144 312 160V262Q312 278 296 278", "f-line"); d.path("M326 144H352", "f-dash"); d.arrow(350, 144, 362, 144, "f-v");
    d.rect(366, 40, 30, 208, "f-node3", 15); d.text(386, 144, "Decomposers", "middle", "f-n f-b", -90);
  }

  // ---------- Physics ----------
  function carts(d) {
    d.size(400, 176);
    [["Cart 1", 58, 96, "6.0 m/s"], ["Cart 2", 132, 32, "2.0 m/s"]].forEach(function (c, i) {
      d.line(16, c[1], 386, c[1], "f-axis"); d.rect(88, c[1] - 34, 74, 24, i ? "f-cart2" : "f-cart1", 5); d.circle(103, c[1] - 7, 6.5, "f-wheel"); d.circle(147, c[1] - 7, 6.5, "f-wheel");
      d.text(76, c[1] - 14, c[0], "end", "f-n f-b"); d.arrow(170, c[1] - 22, 170 + c[2] * 1.4, c[1] - 22, "f-v"); d.text(176 + c[2] * 1.4, c[1] - 17, c[3], "start", "f-n");
    });
    d.line(125, 8, 125, 146, "f-dash"); d.text(125, 163, "*x* = 0"); d.arrow(300, 160, 370, 160, "f-axis"); d.text(290, 165, "+*x*", "end", "f-n");
  }
  function vt(d, one, two) {
    d.size(340, 300);
    var P = d.plot({x: [0, 6], y: [-8, 8], x0: 0, xt: [1, 2, 3, 4, 5, 6], yt: [-8, -6, -4, -2, 0, 2, 4, 6, 8], xg: [0, 1, 2, 3, 4, 5, 6], grid: true, box: [44, 14, 270, 256]});
    d.text(170, 293, "*t* (s)"); d.text(13, 142, "*v* (m/s)", "middle", "", -90);
    if (one) { P.pts(one, "f-a"); if (one.length === 3) d.text(P.X(6) - 4, P.Y(0) - 9, "Cart 1", "end", "f-n f-b f-ta"); else d.text(P.X(one[0][1] ? 4.5 : 2.6), P.Y(one[0][1] ? -4.6 : -6.7), "Cart 1", "end", "f-n f-b f-ta"); }
    if (two) { P.pts(two, "f-c"); d.text(P.X(6) - 2, P.Y(two[1][1]) - 9, "Cart 2", "end", "f-n f-b f-tc"); }
  }
  function disk(d) {
    d.size(420, 206);
    d.circle(104, 96, 74, "f-disk"); d.circle(104, 96, 3.5, "f-dot"); d.circle(156, 96, 11, "f-coin"); d.line(104, 96, 145, 96, "f-dim"); d.text(124, 88, "*r*", "middle", "f-n"); d.text(104, 194, "Top view", "middle", "f-n f-b");
    d.path("M56 44A70 70 0 0 1 126 26", "f-line"); d.arrow(116, 25, 130, 27, "f-v", 8);
    d.line(312, 40, 312, 160, "f-dash"); d.text(312, 32, "axis", "middle", "f-n"); d.rect(222, 100, 180, 14, "f-disk", 4); d.rect(304, 114, 16, 42, "f-disk"); d.rect(354, 90, 24, 10, "f-coin", 2);
    d.line(312, 78, 366, 78, "f-dim"); d.text(338, 72, "*r*", "middle", "f-n"); d.text(366, 134, "coin", "middle", "f-n"); d.line(366, 122, 366, 102, "f-thin"); d.text(312, 194, "Side view", "middle", "f-n f-b");
  }
  function coin(d, o) {
    d.size(220, 210);
    if (o) {
      d.arrow(120, 105, 120, 105 - (o.short ? 38 : 78), "f-f1"); d.text(130, 105 - (o.short ? 24 : 62), "*F*_{N}", "start", "f-b");
      d.arrow(120, 105, 120, 183, "f-f2"); d.text(130, 178, "*F*_{g}", "start", "f-b");
      if (o.out) { d.arrow(120, 105, 184, 105, "f-f3"); d.text(180, 96, "*f*_{s}", "middle", "f-b"); }
      else { d.arrow(120, 105, 56, 105, "f-f3"); d.text(68, 96, "*f*_{s}", "middle", "f-b"); }
      if (o.extra) { d.arrow(120, 117, 40, 117, "f-f4"); d.text(56, 137, "*F*_{c}", "middle", "f-b"); }
    }
    d.circle(120, 105, 6, "f-dot");
  }
  function friction(d, o) {
    d.size(330, 236);
    var P = d.plot({x: [0, 1.15], y: [0, 1.2], box: [70, 14, 244, 180]});
    d.text(192, 228, "Speed"); d.text(16, 104, "Friction force", "middle", "", -90);
    d.line(P.X(1), P.Y(0) - 4, P.X(1), P.Y(0) + 4, "f-axis"); d.text(P.X(1), P.Y(0) + 18, "*v*_{max}", "middle", "f-n");
    if (!o) return;
    P.curve(o.f, 0, 1, "f-a"); d.line(P.X(1), P.Y(1), P.X(1), P.Y(0), "f-dash"); d.line(P.X(0), P.Y(1), P.X(1), P.Y(1), "f-dash"); d.circle(P.X(1), P.Y(1), 4.6, "f-pt");
    d.text(64, P.Y(1) + 5, o.label || "*μ*_{s}*mg*", "end", "f-b");
  }
  function ramps(d) {
    d.size(420, 170);
    [[30, 78, "Ramp 1", "*θ*_{1}"], [180, 214, "Ramp 2", "*θ*_{2}"]].forEach(function (q, i) {
      var x = q[0], w = q[1], y = 138, h = 96, a = Math.atan2(h, w), g;
      d.path("M" + x + " " + y + "V" + (y - h) + "L" + (x + w) + " " + y + "Z", "f-ramp");
      g = d.rect(0, -20, 28, 20, i ? "f-cart2" : "f-cart1", 3); g.setAttribute("transform", "translate(" + (x + 2) + " " + (y - h + 1) + ") rotate(" + a * 180 / Math.PI + ")");
      d.line(x - 10, y, x - 10, y - h, "f-dim"); d.text(x - 16, y - h / 2 + 5, "*h*", "end", "f-n"); d.text(x + w - (i ? 50 : 27), y - 6, q[3], "middle", "f-n"); d.text(x + w / 2, y + 22, q[2], "middle", "f-n f-b");
    });
  }
  function collide(d) {
    d.size(420, 150);
    d.line(10, 110, 410, 110, "f-axis"); d.rect(18, 66, 44, 36, "f-shape", 3); d.path("M62 84l5-9 6 18 6-18 6 18 5-9", "f-line"); d.text(40, 58, "launcher", "middle", "f-n");
    d.rect(94, 74, 58, 26, "f-cart1", 4); d.circle(107, 103, 6, "f-wheel"); d.circle(139, 103, 6, "f-wheel"); d.text(123, 130, "Cart A", "middle", "f-n f-b"); d.arrow(104, 60, 150, 60, "f-v"); d.text(127, 50, "*v*_{0}", "middle", "f-n");
    d.rect(212, 74, 66, 26, "f-cart2", 4); d.circle(226, 103, 6, "f-wheel"); d.circle(264, 103, 6, "f-wheel"); d.rect(220, 60, 24, 14, "f-mass", 2); d.rect(246, 60, 24, 14, "f-mass", 2); d.text(245, 130, "Cart B", "middle", "f-n f-b"); d.text(245, 50, "*M*", "middle", "f-n");
    d.path("M334 110V34H374V110", "f-gate"); d.line(334, 80, 374, 80, "f-dash"); d.text(354, 26, "photogate", "middle", "f-n");
  }
  // A data graph on a grid: points, a best-fit line and three ways to miss a point.
  function data(d, o) {
    d.size(400, 312);
    var P = d.plot({x: o.x, y: o.y, xt: o.xt, yt: o.yt, xn: o.xn, yn: o.yn, xg: o.xg, yg: o.yg, grid: true, box: [62, 12, 324, 246], xl: o.xl, yl: o.yl});
    if (o.join) P.pts(o.pts, "f-a");
    if (o.fit) P.pts(o.fit, "f-a");
    P.dots(o.pts, "f-pt2");
  }
  var P4 = {x: [0, 1.5], y: [0, 5], xt: [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5], xn: ["0", "0.25", "0.50", "0.75", "1.00", "1.25", "1.50"], yt: [0, 1, 2, 3, 4, 5], xl: "*M* (kg)", yl: "1/*v* (s/m)",
    pts: [[0.25, 1.89], [0.5, 2.44], [0.75, 3.13], [1, 3.7], [1.25, 4.35]], fit: [[0, 1.24], [1.4, 4.7]]};
  var P8 = {x: [0, 0.05], y: [0, 0.16], xt: [0, 0.01, 0.02, 0.03, 0.04, 0.05], xn: ["0", "0.010", "0.020", "0.030", "0.040", "0.050"], yt: [0, 0.04, 0.08, 0.12, 0.16], yn: ["0", "0.04", "0.08", "0.12", "0.16"], yg: [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12, 0.14, 0.16],
    xl: "added mass *M* (kg)", yl: "depth *d* (m)", pts: [[0, 0.051], [0.01, 0.074], [0.02, 0.101], [0.03, 0.124], [0.04, 0.151]], fit: [[0, 0.05], [0.043, 0.1575]]};
  function change(base, more) { var o = {}; Object.keys(base).forEach(function (k) { o[k] = base[k]; }); Object.keys(more || {}).forEach(function (k) { o[k] = more[k]; }); return o; }
  function blank(d) {
    d.size(400, 320);
    var i; for (i = 0; i <= 10; i++) d.line(20 + i * 36, 16, 20 + i * 36, 304, "f-grid"); for (i = 0; i <= 8; i++) d.line(20, 16 + i * 36, 380, 16 + i * 36, "f-grid");
    d.rect(20, 16, 360, 288, "f-frame");
  }
  function beam(d) {
    d.size(360, 304);
    d.rect(14, 4, 16, 250, "f-wall"); d.rect(36, 206, 264, 14, "f-beam", 2); d.circle(36, 213, 6, "f-wheel"); d.line(30, 6, 298, 207, "f-cable");
    d.text(56, 238, "hinge", "middle", "f-n"); d.text(176, 98, "cable", "start", "f-n"); d.path("M258 206A40 40 0 0 1 266 183", "f-thin"); d.text(240, 200, "37°", "middle", "f-n");
    d.line(212, 220, 212, 238, "f-cable"); d.rect(178, 238, 68, 28, "f-sign", 4); d.text(212, 257, "12 kg", "middle", "f-n f-b");
    d.span(36, 212, 192); d.text(110, 185, "2.0 m", "middle", "f-n"); d.span(36, 300, 286); d.text(110, 280, "3.0 m", "middle", "f-n");
  }
  function beamForces(d, o) {
    d.size(360, 236);
    d.line(40, 20, 40, 214, "f-dash"); d.line(40, 120, 304, 120, "f-beamline");
    var wx = o.end ? 304 : 172;
    d.arrow(wx, 120, wx, 180, "f-f2"); d.text(wx - 6, 198, "80 N", "middle", "f-n f-b"); d.arrow(216, 120, 216, 206, "f-f2"); d.text(224, 204, "120 N", "start", "f-n f-b");
    d.arrow(304, 120, 224, 60, "f-f1"); d.text(258, 66, "*T*", "start", "f-b");
    if (!o.noHinge) { d.arrow(40, 120, 124, 78, "f-f3"); d.text(92, 72, "*F*_{H}", "middle", "f-b"); }
    d.text(176, 112, o.end ? "" : "1.5 m", "middle", "f-n"); d.text(220, 112, "", "middle"); d.circle(40, 120, 5, "f-dot");
    [[o.end ? 304 : 172], [216], [304]].forEach(function (p) { d.circle(p[0], 120, 3.5, "f-dot"); });
  }
  function orbit(d) {
    d.size(360, 224);
    d.ellipse(180, 112, 140, 98, "f-orbit"); d.line(80, 112, 313, 112, "f-dim"); d.circle(80, 112, 20, "f-planet"); d.text(80, 82, "*M*", "middle", "f-n"); d.circle(40, 112, 6.5, "f-pt2"); d.circle(320, 112, 6.5, "f-pt2"); d.circle(80, 112, 2.5, "f-dot");
    d.text(24, 117, "P", "middle", "f-b"); d.text(338, 117, "Q", "middle", "f-b"); d.text(210, 104, "*r*_{Q}", "middle", "f-n"); d.span(41, 80, 144); d.text(90, 149, "*r*_{P}", "start", "f-n");
  }
  function arrows(d, o) {
    d.size(400, 224);
    var X = {m: 146, z: 240, p: 334};
    d.rect(10, 18, 12, 54, "f-wall"); d.line(22, 72, 388, 72, "f-axis");
    var zig = "M22 52h8", i; for (i = 0; i < 9; i++) zig += "l" + (i ? 7.6 : 3.8) + " " + (i % 2 ? 16 : i ? -16 : -8); d.path(zig + "L" + (X.m - 18) + " 52", "f-line");
    [["m", "−*A*"], ["z", "0"], ["p", "+*A*"]].forEach(function (k, n) { d.rect(X[k[0]] - 18, 34, 36, 36, n ? "f-ghostbox" : "f-cart1", 4); d.text(X[k[0]], 92, k[1], "middle", "f-n"); });
    [["Net force", 132, o && o.f], ["Velocity", 188, o && o.v]].forEach(function (row) {
      d.text(4, row[1] + 5, row[0], "start", "f-n f-b");
      ["m", "z", "p"].forEach(function (k, n) {
        d.circle(X[k], row[1], 4.6, "f-dot");
        if (!row[2]) return;
        var v = row[2][n]; if (!v) d.text(X[k], row[1] - 11, "0", "middle", "f-b f-ta"); else d.arrow(X[k], row[1], X[k] + v * 44, row[1], row[0] === "Velocity" ? "f-f1" : "f-f3");
      });
    });
  }
  function energies(d, o) {
    d.size(340, 262);
    var P = d.plot({x: [-1, 1], y: [0, 1.15], box: [44, 12, 274, 200]});
    [[-1, "−*A*"], [0, "0"], [1, "+*A*"]].forEach(function (k) { d.line(P.X(k[0]), P.Y(0) - 3, P.X(k[0]), P.Y(0) + 3, "f-axis"); d.text(P.X(k[0]), P.Y(0) + 18, k[1], "middle", "f-n"); });
    d.line(P.X(-1), P.Y(1), P.X(1), P.Y(1), "f-dash"); d.text(36, P.Y(1) + 5, "*E*", "end", "f-b"); d.text(16, 112, "Energy", "middle", "", -90); d.text(181, 254, "Position");
    if (!o) return;
    P.curve(o.u || function (x) { return x * x; }, -1, 1, "f-a"); P.curve(o.k || function (x) { return 1 - x * x; }, -1, 1, "f-c");
    d.text(P.X(0.74), P.Y(0.8) - 10, "*U*_{s}", "end", "f-b f-ta"); d.text(P.X(o.kx || 0), P.Y(o.top || 1) + 24, "*K*", "middle", "f-b f-tc");
  }
  function tube(d) {
    d.size(280, 252);
    d.path("M24 96V230Q24 240 34 240H246Q256 240 256 230V96Z", "f-liquid"); d.path("M24 60V230Q24 240 34 240H246Q256 240 256 230V60", "f-line");
    d.rect(118, 24, 44, 178, "f-tube", 3); d.rect(122, 170, 36, 13, "f-mass", 2); d.rect(122, 185, 36, 13, "f-mass", 2); d.line(24, 96, 118, 96, "f-surface"); d.line(162, 96, 256, 96, "f-surface");
    d.line(196, 96, 196, 202, "f-dim"); d.line(166, 202, 206, 202, "f-dash"); d.text(210, 154, "*d*", "start", "f-b"); d.text(66, 218, "liquid", "middle", "f-n"); d.text(108, 188, "masses", "end", "f-n");
  }

  var ONE = [[0, 6], [6, -6]], TWO = [[0, 2], [6, 2]];
  var FIGS = {
    "c1-pes": pes,
    "c2-y": function (d) { lewis(d, true); }, "c2-n": function (d) { lewis(d, false); },
    "c5-ep": function (d) { profile(d); }, "c5-ep-y": function (d) { profile(d, "good"); }, "c5-ep-n": function (d) { profile(d, "low"); },
    "c7-flask": flask,
    "c8-axes": function (d) { titration(d); }, "c8-y": function (d) { titration(d, "weak"); }, "c8-n1": function (d) { titration(d, "strong"); }, "c8-n2": function (d) { titration(d, "seven"); },
    "c9-cell": cell,
    "b2-vac": vacuole,
    "b3-light-a": function (d) { light(d, {lines: true, err: true}); },
    "b3g-y1": function (d) { light(d, {}); }, "b3g-n1": function (d) { light(d, {bad: true}); },
    "b3g-y2": function (d) { light(d, {lines: true}); }, "b3g-n2": function (d) { light(d, {lines: true, same: true}); },
    "b3g-y3": function (d) { light(d, {lines: true, err: true}); }, "b3g-n3": function (d) { light(d, {lines: true}); },
    "b6-ribo": ribosome, "b8-web": web,
    "p1-carts": carts, "p1-vt": function (d) { vt(d); }, "p1-vt-a": function (d) { vt(d, ONE, TWO); },
    "p1-n1": function (d) { vt(d, [[0, 0], [4, -8]], TWO); }, "p1-n2": function (d) { vt(d, [[0, 6], [3, 0], [6, 0]], TWO); }, "p1-n3": function (d) { vt(d, ONE, [[0, 0], [6, 6]]); },
    "p2-disk": disk, "p2-coin": function (d) { coin(d); }, "p2-coin-a": function (d) { coin(d, {}); },
    "p2-n1": function (d) { coin(d, {short: true}); }, "p2-n2": function (d) { coin(d, {out: true}); }, "p2-n3": function (d) { coin(d, {extra: true}); },
    "p2-fv": function (d) { friction(d); }, "p2-fv-a": function (d) { friction(d, {f: function (x) { return x * x; }}); },
    "p2-c1": function (d) { friction(d, {f: function (x) { return 0.35 + 0.65 * x * x; }}); }, "p2-c2": function (d) { friction(d, {f: function (x) { return x; }}); },
    "p2-c3": function (d) { friction(d, {f: function (x) { return x * x; }, label: "*f*_{max}"}); },
    "p3-two": ramps, "p4-lab": collide, "grid": blank,
    "p4-lab-a": function (d) { data(d, P4); }, "p4-n1": function (d) { data(d, change(P4, {xl: "*M*", yl: "1/*v*"})); },
    "p4-n2": function (d) { data(d, change(P4, {pts: [[0.25, 1.89], [0.5, 2.44], [0.75, 2.1], [1, 3.7], [1.25, 4.35]]})); },
    "p4-n3": function (d) { data(d, change(P4, {fit: [[0, 0], [1.32, 4.95]]})); },
    "p5-beam": beam, "p5-beam-a": function (d) { beamForces(d, {}); }, "p5-n1": function (d) { beamForces(d, {end: true}); }, "p5-n2": function (d) { beamForces(d, {noHinge: true}); },
    "p6-orbit": orbit,
    "p7-arrows": function (d) { arrows(d); }, "p7-arrows-a": function (d) { arrows(d, {f: [1, 0, -1], v: [0, -1, 0]}); },
    "p7-n1": function (d) { arrows(d, {f: [-1, 0, 1], v: [0, -1, 0]}); }, "p7-n2": function (d) { arrows(d, {f: [1, -1, -1], v: [0, -1, 0]}); }, "p7-n3": function (d) { arrows(d, {f: [1, 0, -1], v: [0, 1, 0]}); },
    "p7-ku": function (d) { energies(d); }, "p7-ku-a": function (d) { energies(d, {}); },
    "p7-c1": function (d) { energies(d, {u: Math.abs}); }, "p7-c2": function (d) { energies(d, {k: function (x) { return 0.6 * (1 - x * x); }, top: 0.6}); },
    "p7-c3": function (d) { energies(d, {k: function (x) { return Math.exp(-x * x / 0.045); }, kx: 0.24, top: 0.92}); },
    "p8-lab": tube, "p8-lab-a": function (d) { data(d, P8); },
    "p8-n1": function (d) { data(d, change(P8, {x: [0, 0.2], y: [0, 0.8], xt: [0, 0.04, 0.08, 0.12, 0.16, 0.2], xn: ["0", "0.04", "0.08", "0.12", "0.16", "0.20"], yt: [0, 0.2, 0.4, 0.6, 0.8], yn: ["0", "0.2", "0.4", "0.6", "0.8"], yg: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8], fit: [[0, 0.05], [0.05, 0.175]]})); },
    "p8-n2": function (d) { data(d, change(P8, {pts: P8.pts.slice(1)})); }, "p8-n3": function (d) { data(d, change(P8, {fit: null, join: true})); }
  };
  function draw(name, lang, alt) {
    var d = make(lang === "es" ? "es" : "en");
    if (!FIGS[name]) return null;
    FIGS[name](d);
    var svg = d.get();
    svg.setAttribute("role", "img"); svg.setAttribute("focusable", "false");
    if (alt) svg.setAttribute("aria-label", alt); else svg.setAttribute("aria-hidden", "true");
    return svg;
  }
  var api = {draw: draw, names: Object.keys(FIGS), ES: ES};
  if (typeof module === "object" && module.exports) { module.exports = api; return; }
  var root = document.querySelector('[data-zsa-activity="free-response-coach"]');
  if (root) root.addEventListener("zsa:request-figs", function (event) { event.detail.receive(api); }, {once: true});
}());
