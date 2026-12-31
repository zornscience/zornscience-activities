(function () {
  "use strict";
  // The drawings: the measuring tools (64 x 64, flat shapes with a light edge), the lab pictures in the lab picker, and
  // small helpers for SVG. Drawings are decoration: every one sits next to words that say the same thing.
  var NS = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, children) {
    var el = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    (children || []).forEach(function (c) { if (c) el.appendChild(c); });
    return el;
  }
  function text(x, y, value, attrs) {
    var el = svg("text", Object.assign({x: x, y: y, "text-anchor": "middle"}, attrs));
    el.textContent = value;
    return el;
  }
  function rect(x, y, w, h, r, fill, more) { return svg("rect", Object.assign({x: x, y: y, width: w, height: h, rx: r, fill: fill}, more)); }
  function path(d, fill, more) { return svg("path", Object.assign({d: d, fill: fill || "none"}, more)); }
  function circle(x, y, r, fill, more) { return svg("circle", Object.assign({cx: x, cy: y, r: r, fill: fill}, more)); }
  function marks(x, y, n, gap, long, short, color) {
    var d = "";
    for (var i = 0; i < n; i++) d += "M" + x + " " + (y + i * gap) + "h" + (i % 5 === 0 ? long : short);
    return path(d, "none", {stroke: color, "stroke-width": 1.4, "stroke-linecap": "round"});
  }
  var INK = "#1b1747", GLASS = "#e4efff", EDGE = "#6f86b5", WATER = "#38a3e8", LIGHT = "#8fd0fb", METAL = "#8b96ad", VIOLET = "#5b21d6";
  function screen(x, y, w, h, value, size) {
    return [rect(x, y, w, h, 3, "#0f2a2a"), text(x + w / 2, y + h / 2 + size * 0.36, value, {fill: "#7ff0c8", "font-size": size, "font-weight": 700, "font-family": "ui-monospace,Menlo,Consolas,monospace"})];
  }
  var ART = {
    balance: function (v) { return [rect(12, 14, 40, 5, 2.5, METAL), rect(29, 19, 6, 9, 0, "#5d6780"), path("M10 28h44l5 24a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z", "#4b4690"), path("M10 28h44l1 5H9z", "#6d67bd")].concat(screen(13, 37, 38, 14, v, 11)); },
    cylinder: function (v) { return [path("M22 6h22v48H22z", GLASS, {stroke: EDGE, "stroke-width": 2}), path("M23 28q10 4 20 0v25H23z", WATER), path("M23 28q10 4 20 0", "none", {stroke: LIGHT, "stroke-width": 2.5}), marks(24, 13, 14, 3, 9, 5, INK), rect(14, 54, 38, 6, 3, "#7d8fb8"), v ? text(38, 20, v, {fill: INK, "font-size": 8, "font-weight": 700}) : null]; },
    buret: function () { return [rect(27, 2, 11, 44, 2, GLASS, {stroke: EDGE, "stroke-width": 2}), rect(28, 16, 9, 29, 0, WATER), marks(28, 7, 12, 3.2, 7, 4, INK), path("M29 46h7l-2 8h-3z", GLASS, {stroke: EDGE, "stroke-width": 1.5}), rect(20, 47, 24, 5, 2.5, "#d97706"), path("M32.5 55c3 4 3 7 0 7s-3-3 0-7z", WATER)]; },
    flask: function (v) { return [path("M27 4h10v24c9 3 16 11 16 20 0 7-5 12-12 12H23c-7 0-12-5-12-12 0-9 7-17 16-20z", GLASS, {stroke: EDGE, "stroke-width": 2}), path("M28 17h8v12c9 3 15 10 15 19 0 6-4 10-10 10H23c-6 0-10-4-10-10 0-9 6-16 15-19z", WATER), path("M26 17h12", "none", {stroke: INK, "stroke-width": 2}), text(32, 49, v, {fill: "#fff", "font-size": 12, "font-weight": 700}), rect(25, 1, 14, 5, 2, VIOLET)]; },
    beaker: function () { return [path("M12 8h40l-3 5v43a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4V13z", GLASS, {stroke: EDGE, "stroke-width": 2}), path("M16 30h32v26a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3z", WATER), path("M19 22h9M19 34h9M19 46h9", "none", {stroke: INK, "stroke-width": 2, "stroke-linecap": "round"})]; },
    ruler: function () { var d = "", i; for (i = 0; i < 14; i++) d += "M" + (8 + i * 3.8) + " 22v" + (i % 5 === 0 ? 13 : 8); return [rect(3, 20, 58, 24, 4, "#fbbf24"), rect(3, 20, 58, 5, 2.5, "#fcd34d"), path(d, "none", {stroke: "#5f3705", "stroke-width": 1.5})]; },
    caliper: function () { return [rect(4, 22, 56, 9, 2, "#aab4c8"), path("M8 22V8l7 7v30l-7 9z", METAL), path("M30 18h20v17H37v10l-7 9z", "#66718b"), rect(17, 34, 11, 11, 2, "#f59e0b"), path("M20 24v4M24 24v4M28 24v4M54 24v4M58 24v4", "none", {stroke: INK, "stroke-width": 1.3})]; },
    tape: function () { return [path("M30 46h30v8H30z", "#fcd34d"), path("M36 46v5M42 46v5M48 46v5M54 46v5", "none", {stroke: "#5f3705", "stroke-width": 1.5}), rect(6, 12, 36, 42, 9, "#dc2626"), circle(24, 32, 11, "#fff"), circle(24, 32, 4, "#dc2626")]; },
    stopwatch: function () { return [rect(28, 2, 8, 9, 2, "#66718b"), rect(24, 1, 16, 5, 2.5, METAL), path("M48 13l5 5", "none", {stroke: "#66718b", "stroke-width": 5, "stroke-linecap": "round"}), circle(32, 35, 24, VIOLET), circle(32, 35, 18.5, "#fff"), path("M32 20v3M32 47v3M17 35h3M44 35h3", "none", {stroke: INK, "stroke-width": 2, "stroke-linecap": "round"}), path("M32 35V24M32 35l7 5", "none", {stroke: "#dc2626", "stroke-width": 2.6, "stroke-linecap": "round"}), circle(32, 35, 2.4, INK)]; },
    video: function () { return [rect(5, 14, 54, 36, 6, INK), rect(12, 19, 40, 26, 2, "#a5b4fc"), path("M28 25l11 7-11 7z", "#fff"), path("M8 20h2M8 28h2M8 36h2M8 44h2M54 20h2M54 28h2M54 36h2M54 44h2", "none", {stroke: "#fff", "stroke-width": 3})]; },
    gate: function () { return [path("M10 10h44v44H44V22H20v32H10z", "#3f3a86"), path("M20 38h24", "none", {stroke: "#ef4444", "stroke-width": 2.5, "stroke-dasharray": "4 3"}), circle(17, 38, 3, "#ef4444"), circle(47, 38, 3, "#fca5a5")]; },
    clock: function () { return [circle(32, 32, 27, "#475569"), circle(32, 32, 22, "#fff"), path("M32 32V17M32 32l10 6", "none", {stroke: INK, "stroke-width": 3, "stroke-linecap": "round"}), path("M32 32L20 44", "none", {stroke: "#dc2626", "stroke-width": 1.8})]; },
    thermometer: function () { return [path("M26 8a6 6 0 0 1 12 0v30a12 12 0 1 1-12 0z", GLASS, {stroke: EDGE, "stroke-width": 2}), rect(29.5, 20, 5, 26, 2.5, "#dc2626"), circle(32, 48, 7.5, "#dc2626"), marks(40, 10, 9, 3.6, 9, 5, INK)]; },
    probe: function (v) { return [path("M44 36L58 60", "none", {stroke: METAL, "stroke-width": 4, "stroke-linecap": "round"}), rect(4, 10, 46, 30, 7, "#4b4690")].concat(screen(9, 16, 36, 17, v, 13)); },
    number: function () { return [rect(8, 14, 48, 36, 9, "#64748b"), text(32, 39, "#", {fill: "#fff", "font-size": 24, "font-weight": 800})]; },
    other: function () { return [rect(8, 8, 48, 48, 14, "#e2defa"), text(32, 44, "?", {fill: VIOLET, "font-size": 34, "font-weight": 800})]; },
    yield: function () { return [path("M4 22h56L32 56z", "#f8fafc", {stroke: EDGE, "stroke-width": 2}), path("M18 27q7-9 14-4t14 2l-8 12H26z", "#c2571b"), path("M22 27q6-6 10-3t9 2", "none", {stroke: "#f59e5b", "stroke-width": 2.5, "stroke-linecap": "round"}), path("M32 22v34", "none", {stroke: "#cbd5e1", "stroke-width": 1.5})]; },
    cart: function () { return [path("M2 54h60", "none", {stroke: "#66718b", "stroke-width": 4, "stroke-linecap": "round"}), rect(14, 26, 38, 18, 5, VIOLET), rect(14, 26, 38, 6, 3, "#8b5cf6"), circle(23, 47, 6, INK), circle(43, 47, 6, INK), circle(23, 47, 2, "#fff"), circle(43, 47, 2, "#fff"), path("M2 30h8M4 37h6", "none", {stroke: "#94a3b8", "stroke-width": 2.5, "stroke-linecap": "round"})]; },
    pendulum: function () { return [rect(8, 4, 48, 6, 3, "#66718b"), path("M32 10L16 44", "none", {stroke: "#cbd5e1", "stroke-width": 2, "stroke-dasharray": "3 3"}), path("M32 10L48 44", "none", {stroke: INK, "stroke-width": 2}), circle(16, 46, 7, "#ddd6fe"), circle(48, 47, 9, VIOLET), circle(45, 44, 2.6, "#c4b5fd"), path("M20 57q12 5 22 1", "none", {stroke: "#94a3b8", "stroke-width": 2, "stroke-linecap": "round"})]; },
    heat: function () { return [path("M14 20h32l-4 38H18z", "#fff7ed", {stroke: "#c2571b", "stroke-width": 2}), path("M16.300 32h27.500l-2.700 25H19z", "#f97316"), path("M22 14q-3-4 0-7t0-6M31 14q-3-4 0-7t0-6", "none", {stroke: "#94a3b8", "stroke-width": 2.4, "stroke-linecap": "round"}), path("M50 6L36 50", "none", {stroke: "#e2e8f0", "stroke-width": 6, "stroke-linecap": "round"}), path("M43 28L36.500 49", "none", {stroke: "#dc2626", "stroke-width": 3, "stroke-linecap": "round"})]; },
    own: function () { return [rect(5, 5, 25, 25, 7, "#7dd3fc"), rect(34, 5, 25, 25, 7, "#fde047"), rect(5, 34, 25, 25, 7, "#f9a8d4"), rect(34, 34, 25, 25, 7, VIOLET), text(17.500, 24, "A", {fill: INK, "font-size": 18, "font-weight": 800}), text(46.500, 24, "×", {fill: INK, "font-size": 20, "font-weight": 800}), text(17.500, 53, "B", {fill: INK, "font-size": 18, "font-weight": 800}), text(46.500, 54, "=", {fill: "#fff", "font-size": 20, "font-weight": 800})]; }
  };
  function picture(name, value, cls) {
    var draw = ART[name] || ART.other;
    return svg("svg", {viewBox: "0 0 64 64", "class": cls || "zsa-unc-art", "aria-hidden": "true", focusable: "false"}, draw(value || ""));
  }
  var api = {svg: svg, text: text, picture: picture};
  var root = document.querySelector('[data-zsa-activity="uncertainty-calculator"]');
  if (root) root.addEventListener("zsa:request-scene", function (event) { event.detail.receive(api); });
}());
