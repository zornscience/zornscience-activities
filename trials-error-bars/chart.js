// Trials and Error Bars: the drawing. build() turns values into positions, mix() moves one set of positions into another
// (the points sliding to their new places when a graph is straightened), and draw() writes the SVG. The screen uses the
// dark theme on the stage; the picture students download uses the light one. Every color and size is an SVG attribute,
// so a downloaded graph looks the same outside the page. The page asks for it with a zsa:request-chart event.
(function () {
  "use strict";
  // Eight hues in a fixed order, each stepped for its own background and checked for color-blind readers. A ninth group
  // and beyond share the first color, and every bar has its name under it, so color is never the only cue.
  var HUES = {dark: ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#0aac23", "#9887ef", "#eb6263"],
    light: ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"]};
  var THEMES = {
    dark: {hue: HUES.dark, surface: "none", ink: "#ffffff", soft: "#c3d3ea", grid: "#ffffff1f", axis: "#8fa6c8", bar: "#ffffff", fit: "#fbbf24", ring: "#0c2140", trial: "#ffffff", wash: 0.34, box: "#06152c", font: "Inter, system-ui, sans-serif"},
    light: {hue: HUES.light, surface: "#ffffff", ink: "#0f1f3a", soft: "#475569", grid: "#e2e8f0", axis: "#64748b", bar: "#0f1f3a", fit: "#b45309", ring: "#ffffff", trial: "#475569", wash: 0.28, box: "#ffffff", font: "Arial, Helvetica, sans-serif"}
  };
  var M = null;
  function hue(i, theme) { var list = THEMES[theme].hue; return list[i >= 0 && i < list.length ? i : 0]; }
  function wide(text, size) { return String(text).length * size * 0.56; }
  // Break a label into lines that fit; the last line allowed is cut with an ellipsis.
  function wrap(text, room, size, most) {
    var lines = [], words = String(text).split(/\s+/).filter(Boolean);
    words.forEach(function (w) {
      var last = lines.length - 1;
      if (last >= 0 && wide(lines[last] + " " + w, size) <= room) lines[last] += " " + w; else lines.push(w);
    });
    var cut = lines.length > most;
    lines = lines.slice(0, most);
    return lines.map(function (l, i) {
      var fits = Math.max(3, Math.floor(room / (size * 0.56)));
      if (l.length > fits) return l.slice(0, fits - 1) + "…";
      return cut && i === lines.length - 1 ? l.slice(0, Math.max(1, fits - 1)) + "…" : l;
    });
  }
  function finite(v) { return v !== null && v !== undefined && Number.isFinite(v); }

  // The x-axis stops just past the data instead of running on to the next whole mark, so a phone wastes no width.
  function snug(ax, lo, hi) {
    var room = (hi - lo) * 0.07, min = ax.min, max = ax.max;
    if (max - hi > ax.step * 0.4 && hi + room < max) max = hi + room;
    if (lo - min > ax.step * 0.4 && lo - room > min && min !== 0) min = lo - room;
    var ticks = ax.ticks.filter(function (v) { return v >= min && v <= max; });
    return ticks.length < 3 || max <= min ? ax : {min: min, max: max, step: ax.step, ticks: ticks};
  }
  // spec: {kind: "bars" or "points", title, xLabel, yLabel, zeroX, zeroY, marks: [{name, x, mean, lo, hi, openLo, openHi,
  // trials, hue, label, tip}], fit, key: [[type, text]], note, triangle: [run text, rise text]}
  function build(spec, w, h) {
    var small = w < 520, size = small ? 12 : 13, bars = spec.kind === "bars", marks = spec.marks;
    var g = {w: w, h: h, small: small, size: size, kind: spec.kind, title: wrap(spec.title, w - 32, small ? 15 : 18, 2), key: [], note: spec.note || "", marks: [], xTicks: [], yTicks: [], line: null, triangle: null};
    var top = 14 + g.title.length * (small ? 20 : 24);
    // The key: what each kind of mark means, on as many lines as it needs.
    var kx = 0, ky = 0;
    spec.key.forEach(function (k) {
      var room = 26 + wide(k[1], size) + 14;
      if (kx && kx + room > w - 24) { kx = 0; ky++; }
      g.key.push({type: k[0], text: k[1], x: kx, y: ky}); kx += room;
    });
    g.keyTop = top + 8;
    top += spec.key.length ? 32 + ky * 20 : 0;

    // How far each axis reaches. A bar end much farther out than the data (1 ÷ a number near zero) runs off the graph
    // instead of squeezing everything else flat.
    var core = [], ends = [];
    marks.forEach(function (m) { core.push(m.mean); core.push.apply(core, m.trials); });
    var lo0 = core.length ? Math.min.apply(null, core) : 0, hi0 = core.length ? Math.max.apply(null, core) : 10, span = hi0 - lo0 || Math.abs(hi0) || 1;
    var off = marks.map(function (m) { return {lo: !!m.openLo || (finite(m.lo) && m.lo < lo0 - span * 2), hi: !!m.openHi || (finite(m.hi) && m.hi > hi0 + span * 2)}; });
    marks.forEach(function (m, i) { if (finite(m.lo) && !off[i].lo) ends.push(m.lo); if (finite(m.hi) && !off[i].hi) ends.push(m.hi); });
    if (spec.fit && spec.zeroX) ends.push(spec.fit.at(0));
    var all = core.concat(ends);
    var ya = M.axis(all.length ? Math.min.apply(null, all) : 0, all.length ? Math.max.apply(null, all) : 10, Math.max(3, Math.min(7, Math.round((h - top - 70) / (small ? 34 : 52)))), bars || spec.zeroY);
    var yText = ya.ticks.map(function (v) { return M.tick(v, ya); });
    g.yLabel = wrap(spec.yLabel, h - top - 70, small ? 13 : 15, 2);
    var left = (g.yLabel.length > 1 ? 15 : 0) + Math.min(w * 0.3, 34 + Math.max.apply(null, yText.map(function (t) { return wide(t.replace(/[⁻⁰¹²³⁴-⁹]/g, ""), size); }))) + 4;
    var right = small ? 12 : 22, width = w - left - right, xa = null, bottom = 48, names = [];
    var band = width / Math.max(1, marks.length);
    if (bars) {
      var tilt = band < 46 && marks.length > 3;
      names = marks.map(function (m) { return tilt ? wrap(m.name, 92, size, 1) : wrap(m.name, band - 6, size, 3); });
      bottom = 32 + (tilt ? 62 : Math.max.apply(null, names.map(function (n) { return n.length; }).concat(1)) * 16);
      g.tilt = tilt;
    } else {
      var xs = marks.map(function (m) { return m.x; });
      xa = M.axis(xs.length ? Math.min.apply(null, xs) : 0, xs.length ? Math.max.apply(null, xs) : 10, Math.max(3, Math.min(8, Math.round(width / (small ? 50 : 90)))), spec.zeroX);
      if (xs.length) xa = snug(xa, Math.min.apply(null, xs), Math.max.apply(null, xs));
      // A point right on the y-axis: its error bar cap needs room beside the axis numbers.
      if (xs.some(function (x) { return (x - xa.min) / (xa.max - xa.min) * width < 8; })) { g.nudge = 6; left += 6; width -= 6; }
    }
    g.xLabel = wrap(spec.xLabel, width + (small ? 20 : 0), small ? 13 : 15, 2);
    bottom += (g.xLabel.length > 1 ? 17 : 0) + (g.note ? 16 : 0);
    var p = g.plot = {x: left, y: top + 10, w: width, h: h - top - 10 - bottom - (small ? 2 : 4)};
    function py(v) { return p.y + p.h - (v - ya.min) / (ya.max - ya.min) * p.h; }
    function px(v) { return p.x + (v - xa.min) / (xa.max - xa.min) * p.w; }
    g.yTicks = ya.ticks.map(function (v, i) { return {y: py(v), text: yText[i], zero: v === 0}; });
    if (xa) g.xTicks = xa.ticks.map(function (v) { return {x: px(v), text: M.tick(v, xa)}; });
    // Neighboring x labels that would touch: keep every other one.
    if (xa) {
      var need = Math.max.apply(null, g.xTicks.map(function (t) { return wide(t.text, size); })) + 10, gap = p.w / Math.max(1, g.xTicks.length - 1), every = Math.max(1, Math.ceil(need / gap));
      g.xTicks.forEach(function (t, i) { if (i % every) t.text = ""; });
    }
    // The gap between the two closest points on the x-axis.
    var room = bars ? 0 : marks.map(function (m) { return px(m.x); }).sort(function (a, b) { return a - b; }).reduce(function (g0, v, i, list) { return i && v > list[i - 1] ? Math.min(g0, v - list[i - 1]) : g0; }, 1e9);
    var base = py(bars ? Math.min(Math.max(0, ya.min), ya.max) : ya.min);
    g.base = base;
    if (spec.empty) { g.empty = wrap(spec.empty, p.w - 16, 17, 2); g.xTicks = []; g.yTicks = []; }
    marks.forEach(function (m, i) {
      var x = bars ? p.x + band * (i + 0.5) : px(m.x), bw = Math.min(small ? 64 : 92, band * 0.62), spread = bars ? Math.min(bw * 0.32, 26) : Math.max(9, Math.min(small ? 14 : 20, room * 0.4)), near = Math.min(spread, 11), count = m.trials.length;
      var has = finite(m.lo) || finite(m.hi) || off[i].lo || off[i].hi;
      g.marks.push({x: x, y: py(m.mean), base: base, bw: bw, has: has, flat: has && m.lo === m.hi,
        lo: off[i].lo ? p.y + p.h : py(finite(m.lo) ? m.lo : m.mean), hi: off[i].hi ? p.y : py(finite(m.hi) ? m.hi : m.mean), openLo: off[i].lo, openHi: off[i].hi,
        // Trials sit side by side on a bar, and to the left and right of a point, so none hides behind the mean.
        trials: m.trials.map(function (v, j) { if (!bars && x - spread < p.x + 4) return {x: x + near + (count > 1 ? j / (count - 1) * (spread - near) * 1.6 : 0), y: py(v)}; return {x: x + (bars ? (count > 1 ? (j / (count - 1) - 0.5) * 2 * spread : 0) : (j % 2 ? 1 : -1) * (near + (count > 2 ? Math.floor(j / 2) / Math.floor((count - 1) / 2) * (spread - near) : 0))), y: py(v)}; }),
        hue: m.hue, label: m.label || "", tip: m.tip || [], names: names[i] || []});
    });
    if (spec.fit && marks.length) {
      var x1 = Math.min.apply(null, marks.map(function (m) { return m.x; })), x2 = Math.max.apply(null, marks.map(function (m) { return m.x; }));
      g.line = {x1: px(x1), y1: py(spec.fit.at(x1)), x2: px(x2), y2: py(spec.fit.at(x2)), x0: spec.zeroX && xa.min === 0 ? px(0) : px(x1), y0: spec.zeroX && xa.min === 0 ? py(spec.fit.at(0)) : py(spec.fit.at(x1))};
      if (spec.triangle && !small) {
        // Rise over run, from one grid line to another, so the run is a round number.
        var on = xa.ticks.filter(function (v) { return v >= x1 && v <= x2; }), last = on.length > 3 ? on.length - 2 : on.length - 1, a = on[Math.max(0, last - Math.max(1, Math.round(on.length * 0.35)))], b = on[last];
        if (on.length > 1 && Math.abs(py(spec.fit.at(a)) - py(spec.fit.at(b))) > 34) g.triangle = {x1: px(a), y1: py(spec.fit.at(a)), x2: px(b), y2: py(spec.fit.at(b)), run: spec.triangle(M.tick(b - a, xa), "x"), rise: spec.triangle(M.sig(spec.fit.at(b) - spec.fit.at(a), 3), "y")};
      }
    }
    return g;
  }

  // Positions part of the way from a to b. Only graphs with the same points can slide; any other change is drawn at once.
  function mix(a, b, t) {
    if (!a || a.marks.length !== b.marks.length || a.kind !== b.kind || a.w !== b.w || a.h !== b.h || t >= 1) return b;
    function m(p, q) { return p + (q - p) * t; }
    var out = Object.assign({}, b);
    out.moving = true;
    out.marks = b.marks.map(function (k, i) {
      var o = a.marks[i], n = Object.assign({}, k);
      ["x", "y", "lo", "hi", "bw", "base"].forEach(function (f) { n[f] = m(o[f], k[f]); });
      if (o.trials.length === k.trials.length) n.trials = k.trials.map(function (d, j) { return {x: m(o.trials[j].x, d.x), y: m(o.trials[j].y, d.y)}; });
      return n;
    });
    if (b.line && a.line) { out.line = {}; Object.keys(b.line).forEach(function (f) { out.line[f] = m(a.line[f], b.line[f]); }); }
    else if (b.line) out.line = null;
    out.triangle = null;
    return out;
  }

  function node(tag, attrs, text) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] !== undefined) n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function r(v) { return Math.round(v * 100) / 100; }
  function errorBar(svg, x, lo, hi, cap, color, openLo, openHi) {
    var d = "M" + r(x) + " " + r(lo) + "V" + r(hi);
    if (!openLo) d += "M" + r(x - cap) + " " + r(lo) + "h" + r(cap * 2);
    if (!openHi) d += "M" + r(x - cap) + " " + r(hi) + "h" + r(cap * 2);
    // An end that runs off the graph is an arrowhead, never a cap.
    if (openLo) d += "M" + r(x - 5) + " " + r(lo - 7) + "L" + r(x) + " " + r(lo) + "L" + r(x + 5) + " " + r(lo - 7);
    if (openHi) d += "M" + r(x - 5) + " " + r(hi + 7) + "L" + r(x) + " " + r(hi) + "L" + r(x + 5) + " " + r(hi + 7);
    svg.appendChild(node("path", {d: d, fill: "none", stroke: color, "stroke-width": 2.25, "stroke-linecap": "round", "stroke-linejoin": "round"}));
  }
  function draw(g, name, words) {
    var th = THEMES[name], svg = node("svg", {viewBox: "0 0 " + g.w + " " + g.h, width: g.w, height: g.h, role: "img", "aria-label": words || "", focusable: "false"}), p = g.plot, size = g.size;
    function text(x, y, s, attrs) { var t = node("text", Object.assign({x: r(x), y: r(y), fill: th.soft, "font-family": th.font, "font-size": size}, attrs || {}), s); svg.appendChild(t); return t; }
    function line(x1, y1, x2, y2, stroke, w, dash) { svg.appendChild(node("line", {x1: r(x1), y1: r(y1), x2: r(x2), y2: r(y2), stroke: stroke, "stroke-width": w || 1, "stroke-dasharray": dash, "stroke-linecap": dash ? undefined : "round"})); }
    if (th.surface !== "none") svg.appendChild(node("rect", {width: g.w, height: g.h, fill: th.surface}));
    g.title.forEach(function (l, i) { text(g.small ? 12 : 16, (g.small ? 22 : 28) + i * (g.small ? 20 : 24), l, {"font-size": g.small ? 15 : 18, "font-weight": 700, fill: th.ink}); });
    // The key
    g.key.forEach(function (k) {
      var x = (g.small ? 12 : 16) + k.x, y = g.keyTop + 8 + k.y * 20;
      // Groups have their own colors, so the key shows the shape of a bar in none of them.
      if (k.type === "bar") { svg.appendChild(node("rect", {x: x, y: y - 6, width: 16, height: 14, fill: th.soft, "fill-opacity": 0.25})); line(x + 1, y - 6, x + 15, y - 6, th.soft, 3); }
      if (k.type === "mean") svg.appendChild(node("circle", {cx: x + 8, cy: y, r: 6, fill: th.hue[0]}));
      if (k.type === "error") errorBar(svg, x + 8, y + 8, y - 8, 5, th.bar);
      if (k.type === "trial") svg.appendChild(node("circle", {cx: x + 8, cy: y, r: 4, fill: th.trial, "fill-opacity": 0.8}));
      if (k.type === "fit") line(x, y + 4, x + 17, y - 4, th.fit, 3);
      text(x + 24, y + size * 0.35, k.text, {fill: th.soft});
    });
    (g.empty || []).forEach(function (l, i) { text(p.x + p.w / 2, p.y + p.h / 2 + 6 + i * 24, l, {"text-anchor": "middle", "font-size": 17, "font-weight": 600, fill: th.ink}); });
    // Grid and axes
    g.yTicks.forEach(function (t) {
      line(p.x, t.y, p.x + p.w, t.y, t.zero && g.kind !== "bars" ? th.axis : th.grid);
      text(p.x - 8 - (g.nudge || 0), t.y + size * 0.35, t.text, {"text-anchor": "end"});
    });
    g.xTicks.forEach(function (t) { line(t.x, p.y, t.x, p.y + p.h, th.grid); if (t.text) text(t.x, p.y + p.h + 19, t.text, {"text-anchor": "middle"}); });
    line(p.x, p.y, p.x, p.y + p.h, th.axis, 1.5);
    line(p.x, g.base, p.x + p.w, g.base, th.axis, 1.5);
    var foot = g.h - (g.note ? 24 : 8);
    g.xLabel.forEach(function (l, i) { text(p.x + p.w / 2, foot - (g.xLabel.length - 1 - i) * 17, l, {"text-anchor": "middle", "font-size": g.small ? 13 : 15, "font-weight": 600, fill: th.ink}); });
    g.yLabel.forEach(function (l, i) { var lx = 15 + i * 16; text(lx, p.y + p.h / 2, l, {"text-anchor": "middle", "font-size": g.small ? 13 : 15, "font-weight": 600, fill: th.ink, transform: "rotate(-90 " + lx + " " + r(p.y + p.h / 2) + ")"}); });
    if (g.note) text(g.w - 12, g.h - 7, g.note, {"text-anchor": "end", "font-size": 12});
    // The line of best fit goes under the points; past the data it is dashed, back to the y-axis.
    if (g.line) {
      if (Math.abs(g.line.x0 - g.line.x1) > 2) line(g.line.x0, g.line.y0, g.line.x1, g.line.y1, th.fit, 2, "5 5");
      line(g.line.x1, g.line.y1, g.line.x2, g.line.y2, th.fit, 3);
    }
    if (g.triangle) {
      var tr = g.triangle, down = tr.y2 > tr.y1;
      svg.appendChild(node("path", {d: "M" + r(tr.x1) + " " + r(tr.y1) + "H" + r(tr.x2) + "V" + r(tr.y2), fill: "none", stroke: th.fit, "stroke-width": 1.5, "stroke-opacity": 0.85}));
      text((tr.x1 + tr.x2) / 2, tr.y1 + (down ? -8 : 17), tr.run, {"text-anchor": "middle", fill: th.surface === "none" ? th.fit : "#92400e", "font-weight": 600});
      text(tr.x2 + 8, (tr.y1 + tr.y2) / 2 + 4, tr.rise, {fill: th.surface === "none" ? th.fit : "#92400e", "font-weight": 600});
    }
    g.marks.forEach(function (m) {
      var color = th.hue[m.hue] || th.hue[0];
      if (g.kind === "bars") {
        var up = Math.min(m.y, m.base), tall = Math.abs(m.base - m.y), x0 = m.x - m.bw / 2;
        svg.appendChild(node("rect", {x: r(x0), y: r(up), width: r(m.bw), height: r(tall), fill: color, "fill-opacity": th.wash}));
        svg.appendChild(node("line", {x1: r(x0), y1: r(m.y), x2: r(x0 + m.bw), y2: r(m.y), stroke: color, "stroke-width": 4}));
        if (m.label && tall > 34 && m.bw >= wide(m.label, 14) + 4) text(m.x, m.base + (m.y > m.base ? 20 : -10), m.label, {"text-anchor": "middle", "font-weight": 700, "font-size": 14, fill: th.ink});
        if (g.tilt) text(m.x + 4, p.y + p.h + 16, m.names[0] || "", {"text-anchor": "end", transform: "rotate(-40 " + r(m.x + 4) + " " + r(p.y + p.h + 16) + ")"});
        else m.names.forEach(function (n, i) { text(m.x, p.y + p.h + 19 + i * 16, n, {"text-anchor": "middle", fill: th.ink, "font-weight": 500}); });
      }
      m.trials.forEach(function (d) { svg.appendChild(node("circle", {cx: r(d.x), cy: r(d.y), r: g.kind === "bars" ? 4.5 : g.small ? 3 : 3.5, fill: th.trial, "fill-opacity": 0.8, stroke: th.ring, "stroke-width": 1})); });
    });
    g.marks.forEach(function (m) {
      if (m.has) errorBar(svg, m.x, m.lo, m.hi, g.kind === "bars" ? Math.min(12, m.bw * 0.22) : 7, th.bar, m.openLo, m.openHi);
      if (g.kind === "points") svg.appendChild(node("circle", {cx: r(m.x), cy: r(m.y), r: 6.5, fill: th.hue[m.hue] || th.hue[0], stroke: th.ring, "stroke-width": 1.5}));
    });
    return svg;
  }
  // The box that names a point under the pointer, kept inside the drawing.
  function tip(g, m) {
    var th = THEMES.dark, w = Math.max.apply(null, m.tip.map(function (l) { return wide(l, 13); })) + 26, h = m.tip.length * 19 + 14;
    var x = m.x + 16 + w > g.w - 4 ? Math.max(4, m.x - 16 - w) : m.x + 16, y = Math.max(4, Math.min(g.h - h - 4, m.y - h / 2)), group = node("g", {"aria-hidden": "true", "pointer-events": "none"});
    group.appendChild(node("rect", {x: r(x), y: r(y), width: r(w), height: h, rx: 10, fill: th.box, stroke: "#7ea6dc", "stroke-width": 1}));
    m.tip.forEach(function (l, i) { group.appendChild(node("text", {x: r(x + 12), y: r(y + 22 + i * 19), fill: i ? th.soft : th.ink, "font-family": th.font, "font-size": 13, "font-weight": i ? 500 : 700}, l)); });
    return group;
  }
  // A mini graph: the points alone, scaled to fill the tile, so the eye judges only the shape.
  function mini(points, w, h) {
    var svg = node("svg", {viewBox: "0 0 " + w + " " + h, width: w, height: h, "aria-hidden": "true", focusable: "false"});
    svg.appendChild(node("path", {d: "M8 5V" + (h - 7) + "H" + (w - 5), fill: "none", stroke: "#8fa6c8", "stroke-width": 1.25}));
    if (points.length < 2) return svg;
    var xs = points.map(function (p) { return p.x; }), ys = points.map(function (p) { return p.y; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    points.forEach(function (p) {
      svg.appendChild(node("circle", {cx: r(17 + (x1 === x0 ? 0.5 : (p.x - x0) / (x1 - x0)) * (w - 31)), cy: r(h - 15 - (y1 === y0 ? 0.5 : (p.y - y0) / (y1 - y0)) * (h - 28)), r: 3.25, fill: "#7cc0ff"}));
    });
    return svg;
  }

  var api = {build: build, mix: mix, draw: draw, tip: tip, mini: mini, hue: hue, HUES: HUES, THEMES: THEMES, wrap: wrap, use: function (model) { M = model; }};
  if (typeof module === "object" && module.exports) { api.use(require("./model.js")); module.exports = api; }
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="trials-error-bars"]');
  if (!root) return;
  root.dispatchEvent(new CustomEvent("zsa:request-model", {detail: {receive: function (model) { M = model; }}}));
  root.addEventListener("zsa:request-chart", function (event) { event.detail.receive(api); });
}());
