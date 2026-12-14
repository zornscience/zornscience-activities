// ACT Practice: a home screen (the full ACT and the four sections), a start screen for each section, the section
// itself (passage on the left and one question on the right, or one question at a time in Math), a score report
// with an estimated ACT score, a skill breakdown, tips and an answer review, and the full ACT (English, Math, a
// break, Reading and the optional Science) with a composite score. Every word on the page comes from data.js,
// questions from the bank files, and scoring tables and national values from config.js. All arrive through one-use
// events on the root. A section's bank file is loaded the first time the section is opened; the full ACT and
// picking up saved progress load all four. Figures are drawn here from the data as SVG and HTML tables.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="act"]');
  if (!root) return;
  var data, cfg, banks = {};
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-config", {detail: {receive: function (value) { cfg = value; }}}));
  if (!data || !cfg) return;
  var SECTIONS = data.sections;
  // ?drafts=1 lists every passage and question, drafts included, and lets the practice modes use drafts, so a
  // teacher can try them before marking them reviewed.
  var preview = new URLSearchParams(window.location.search).get("drafts") === "1";
  // Practice codes (config.history): on when config.history.enabled is true. ?codes=1 turns them on and ?codes=0 off
  // for this visit (for testing, or a class that should practice without codes). The code and the history loaded for
  // it live only in this page; nothing is stored in the browser.
  var codesParam = new URLSearchParams(window.location.search).get("codes");
  var codesOn = !!(cfg.history && codesParam !== "0" && (cfg.history.enabled || codesParam === "1"));
  // CODE and PIN: the practice code in use (kept only in this page, never shown after it is first given). SKIP: the
  // student chose to practice without a code; LOCAL then holds this visit's scores until the window closes.
  var CODE = null, PIN = null, SKIP = false, HIST = null, LOCAL = [];
  // REV: the revision of the saved progress this page last saw (the plugin raises it with every write, so it can refuse
  // a save from a tab that has not seen a newer one). HELD: the unfinished practice the plugin sent when the code was
  // opened, until the student picks it up or starts over: while it is held, a save never clears it. SUPERSEDED: the
  // practice was picked up in another tab or window, so this page stops saving until the student chooses to keep
  // working here.
  var REV = null, HELD = null, SUPERSEDED = false;
  // The section on screen: K is its key, D its words and skills, C its timing and scoring. ui is the shared words
  // with the section's own words on top.
  var K = null, D = null, C = null, ui = data.ui, SKILLS = {};
  var brandSection = root.querySelector(".zsa-act-brand-section");
  var app = root.querySelector("#zsa-act-app"), testbar = root.querySelector("#zsa-act-testbar"), bottom = root.querySelector("#zsa-act-bottom");
  var tools = root.querySelector("#zsa-act-tools"), dialog = root.querySelector("#zsa-act-dialog"), live = root.querySelector("#zsa-act-live"), alertBox = root.querySelector("#zsa-act-alert");
  // Shown while this page cannot save because the practice was picked up in another tab or window.
  var syncBox = document.createElement("div");
  syncBox.className = "zsa-act-wrap zsa-act-sync";
  syncBox.setAttribute("role", "status");
  syncBox.hidden = true;
  if (alertBox && alertBox.parentNode) alertBox.parentNode.insertBefore(syncBox, alertBox);
  var SVG = "http://www.w3.org/2000/svg";
  var ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  var S = null, timer = null, FULL = null;

  // ---------- Small helpers ----------
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }
  function svg(tag, attrs, parent) {
    var el = document.createElementNS(SVG, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(el);
    return el;
  }
  function fill(template, ctx) { return String(template).replace(/\{(\w+)\}/g, function (m, k) { return ctx[k]; }); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function fmt(s) { return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  // Odd questions use A to D and even questions F to J, as on the ACT.
  function letters(n) { return n % 2 ? ["A", "B", "C", "D"] : ["F", "G", "H", "J"]; }
  function ordinal(n) { var s = n % 100; if (s >= 11 && s <= 13) return "th"; return ["th", "st", "nd", "rd"][n % 10] || "th"; }

  // Text from the data may hold <sub>, <sup>, <em> and <strong>; math may hold <frac>top|bottom</frac> and
  // <sqrt>...</sqrt>; English passages hold <u3>underlined part 3</u3> and <b3/> for boxed number 3 on its own.
  // Everything else is text, never markup.
  var TAG = /<(\/?)(sub|sup|em|strong)>/g;
  var RICH = /<(\/?)(sub|sup|em|strong|frac|sqrt|u(\d+))>|<b(\d+)\/>/g;
  // ctx.qn turns a passage's own question number (1, 2, 3) into the number in the set.
  function rich(parent, markup, ctx) {
    var stack = [{el: parent}], last = 0, m, re = new RegExp(RICH.source, "g");
    markup = String(markup);
    function top() { return stack[stack.length - 1]; }
    function text(str) {
      var f = top(), at = f.frac && !f.inDen ? str.indexOf("|") : -1;
      if (at >= 0) {
        if (at) f.el.appendChild(document.createTextNode(str.slice(0, at)));
        f.inDen = true;
        f.el = f.frac.den;
        str = str.slice(at + 1);
      }
      if (str) f.el.appendChild(document.createTextNode(str));
    }
    function qn(k) { return ctx && ctx.qn ? ctx.qn(k) : k; }
    while ((m = re.exec(markup))) {
      if (m.index > last) text(markup.slice(last, m.index));
      last = re.lastIndex;
      var host = top().el;
      if (m[4]) { qbox(host, qn(Number(m[4])), true); continue; }
      if (m[1]) { if (stack.length > 1) { var done = stack.pop(); if (done.frac) closeFrac(done.frac); } continue; }
      if (m[3]) {
        var n = qn(Number(m[3])), wrap = host.appendChild(node("span", "zsa-act-u"));
        wrap.setAttribute("data-q", n);
        qbox(wrap, n, false);
        stack.push({el: wrap.appendChild(document.createElement("u"))});
      } else if (m[2] === "frac") {
        // A stacked fraction. Screen readers hear "3 over 4", or "(x + 1) over (2x)" when a part has more than one term.
        var fr = host.appendChild(node("span", "zsa-act-frac"));
        var parts = {open: fr.appendChild(node("span", "zsa-sr-only")), num: fr.appendChild(node("span", "zsa-act-num-part")),
          mid: fr.appendChild(node("span", "zsa-sr-only")), den: fr.appendChild(node("span", "zsa-act-den-part")), close: fr.appendChild(node("span", "zsa-sr-only"))};
        stack.push({el: parts.num, frac: parts});
      } else if (m[2] === "sqrt") {
        var sq = host.appendChild(node("span", "zsa-act-sqrt"));
        sq.appendChild(node("span", "zsa-act-root", "√"));
        stack.push({el: sq.appendChild(node("span", "zsa-act-rad"))});
      } else stack.push({el: host.appendChild(document.createElement(m[2]))});
    }
    if (last < markup.length) text(markup.slice(last));
    return parent;
  }
  function grouped(s) { return /^[\w.,]+$/.test(s) ? s : "(" + s + ")"; }
  function closeFrac(f) {
    var a = f.num.textContent.trim(), b = f.den.textContent.trim(), wrapA = grouped(a) !== a, wrapB = grouped(b) !== b;
    f.open.textContent = wrapA ? " (" : " ";
    f.mid.textContent = (wrapA ? ")" : "") + ui.over + (wrapB ? "(" : "");
    f.close.textContent = wrapB ? ") " : " ";
  }
  // The boxed question number before an underlined part, or on its own for a question about a spot in the passage.
  function qbox(host, n, spot) {
    var box = host.appendChild(node("span", "zsa-act-qbox" + (spot ? " zsa-act-qbox--spot" : "")));
    box.appendChild(node("span", "zsa-sr-only", ui.questionBox));
    box.appendChild(document.createTextNode(String(n)));
    if (spot) box.setAttribute("data-q", n);
    return box;
  }
  // Markup as plain text, for short labels.
  function plain(markup) {
    return String(markup).replace(/<frac>([^|<]*)\|([^<]*)<\/frac>/g, "$1/$2").replace(/<sqrt>/g, "√").replace(/<b\d+\/>/g, "")
      .replace(/<\/?(sub|sup|em|strong|frac|sqrt|u\d+)>/g, "");
  }
  // The same markup in SVG text: subscripts and superscripts become smaller, shifted tspans.
  function svgRich(textEl, markup, size) {
    var shift = 0, parts = String(markup).split(TAG);
    // split with two groups gives [text, slash, tag, text, slash, tag, ...]
    for (var i = 0; i < parts.length; i += 3) {
      var str = parts[i];
      if (str) {
        var t = svg("tspan", {}, textEl);
        t.textContent = str;
        var target = 0, open = parts[i - 1];
        if (i > 0 && !parts[i - 2] && open === "sub") target = size * 0.3;
        if (i > 0 && !parts[i - 2] && open === "sup") target = -size * 0.4;
        if (target) t.setAttribute("font-size", Math.round(size * 0.75));
        if (target !== shift) { t.setAttribute("dy", target - shift); shift = target; }
      }
    }
    return textEl;
  }

  // ---------- Figures ----------
  var SHAPES = ["circle", "square", "triangle", "diamond", "ring"];
  function marker(g, shape, x, y, cls) {
    if (shape === "circle") svg("circle", {cx: x, cy: y, r: 5, "class": cls}, g);
    else if (shape === "ring") svg("circle", {cx: x, cy: y, r: 5, "class": cls + " zsa-act-ring"}, g);
    else if (shape === "square") svg("rect", {x: x - 4.5, y: y - 4.5, width: 9, height: 9, "class": cls}, g);
    else if (shape === "triangle") svg("path", {d: "M" + x + " " + (y - 6) + " L" + (x + 6) + " " + (y + 5) + " L" + (x - 6) + " " + (y + 5) + " Z", "class": cls}, g);
    else svg("path", {d: "M" + x + " " + (y - 6) + " L" + (x + 6) + " " + y + " L" + x + " " + (y + 6) + " L" + (x - 6) + " " + y + " Z", "class": cls}, g);
  }
  function legendKey(shape, i, bar) {
    var s = svg("svg", {viewBox: "0 0 28 16", width: 28, height: 16, "aria-hidden": "true", focusable: "false"});
    if (bar) {
      svg("rect", {x: 6, y: 1, width: 16, height: 14, "class": "zsa-act-bar zsa-act-s" + (i + 1) + (i ? " zsa-act-bar--hatch" : "")}, s);
      if (i) hatch(s, 6, 1, 16, 14);
    } else {
      svg("line", {x1: 1, x2: 27, y1: 8, y2: 8, "class": "zsa-act-series zsa-act-s" + (i + 1)}, s);
      marker(s, shape, 14, 8, "zsa-act-dot zsa-act-s" + (i + 1));
    }
    return s;
  }
  // Diagonal stripes over a bar, drawn as clipped lines so they need no pattern ids or styles.
  function hatch(parent, x, y, w, h) {
    var g = svg("g", {"class": "zsa-act-hatch"}, parent);
    for (var k = -h; k < w; k += 6) {
      var x1 = x + Math.max(k, 0), y1 = y + h - Math.max(-k, 0);
      var len = Math.min(w - Math.max(k, 0), h - Math.max(-k, 0));
      svg("line", {x1: x1, y1: y1, x2: x1 + len, y2: y1 - len}, g);
    }
  }
  function legendFor(series, shapes, bar) {
    var legend = node("ul", "zsa-act-legend");
    legend.setAttribute("aria-hidden", "true");
    series.forEach(function (s, i) {
      var li = legend.appendChild(node("li"));
      li.appendChild(legendKey(shapes ? SHAPES[i % SHAPES.length] : null, i, bar));
      li.appendChild(node("span", null, s.name));
    });
    return legend;
  }
  // A screen reader table with the values behind a graph, which itself is hidden from screen readers.
  // The table sits in a visually hidden div: tables ignore the 1 px width, so the div does the clipping.
  function dataTable(caption, xLabel, names, rows) {
    var wrap = node("div", "zsa-sr-only");
    var t = wrap.appendChild(node("table"));
    t.appendChild(node("caption", null, fill(ui.figureData, {caption: caption})));
    var head = t.appendChild(node("thead")).appendChild(node("tr"));
    rich(head.appendChild(node("th")), xLabel).setAttribute("scope", "col");
    names.forEach(function (n) { rich(head.appendChild(node("th")), n).setAttribute("scope", "col"); });
    var body = t.appendChild(node("tbody"));
    rows.forEach(function (r) {
      var tr = body.appendChild(node("tr"));
      tr.appendChild(node("th", null, String(r[0]))).setAttribute("scope", "row");
      r.slice(1).forEach(function (v) { tr.appendChild(node("td", null, v === null || v === undefined ? "" : String(v))); });
    });
    return wrap;
  }
  // The shared frame of every graph: y grid and labels, x ticks, both axes and their titles.
  var GW = 480, GH = 300, GL = 58, GR = 14, GT = 14, GB = 54, FS = 14;
  function frame(b, xTicks, sx) {
    var chart = svg("svg", {viewBox: "0 0 " + GW + " " + GH, "class": "zsa-act-chart", "aria-hidden": "true", focusable: "false"});
    var y0 = b.yMin || 0;
    function sy(v) { return GH - GB - (v - y0) / (b.yMax - y0) * (GH - GT - GB); }
    for (var k = 0, v = y0; v <= b.yMax + 1e-9; k += 1, v = y0 + k * b.yStep) {
      svg("line", {x1: GL, x2: GW - GR, y1: sy(v), y2: sy(v), "class": "zsa-act-grid"}, chart);
      svg("text", {x: GL - 8, y: sy(v) + 5, "text-anchor": "end", "font-size": FS}, chart).textContent = Number(v.toFixed(6));
    }
    xTicks.forEach(function (t) { svg("text", {x: sx(t[0]), y: GH - GB + 20, "text-anchor": "middle", "font-size": FS}, chart).textContent = t[1]; });
    svg("line", {x1: GL, x2: GW - GR, y1: GH - GB, y2: GH - GB, "class": "zsa-act-axis"}, chart);
    svg("line", {x1: GL, x2: GL, y1: GT, y2: GH - GB, "class": "zsa-act-axis"}, chart);
    svgRich(svg("text", {x: (GL + GW - GR) / 2, y: GH - 10, "text-anchor": "middle", "font-size": FS + 1, "font-weight": 700}, chart), b.xLabel, FS + 1);
    var my = (GT + GH - GB) / 2;
    svgRich(svg("text", {x: 0, y: 0, "text-anchor": "middle", "font-size": FS + 1, "font-weight": 700, transform: "translate(18 " + my + ") rotate(-90)"}, chart), b.yLabel, FS + 1);
    return {chart: chart, sy: sy};
  }
  function figureOf(parts, b, table) {
    var fig = node("figure", "zsa-act-figure");
    parts.forEach(function (p) { if (p) fig.appendChild(p); });
    fig.appendChild(table);
    fig.appendChild(node("figcaption", null, b.caption));
    return fig;
  }
  function lineChart(b) {
    var x0 = b.x[0], x1 = b.x[b.x.length - 1];
    function sx(v) { return GL + (v - x0) / (x1 - x0) * (GW - GL - GR); }
    var f = frame(b, b.x.map(function (v) { return [v, v]; }), sx);
    b.series.forEach(function (s, i) {
      var g = svg("g", {}, f.chart), cls = "zsa-act-s" + (i + 1);
      svg("polyline", {points: b.x.map(function (xv, j) { return sx(xv) + "," + f.sy(s.values[j]); }).join(" "), "class": "zsa-act-series " + cls}, g);
      b.x.forEach(function (xv, j) { marker(g, SHAPES[i % SHAPES.length], sx(xv), f.sy(s.values[j]), "zsa-act-dot " + cls); });
    });
    var rows = b.x.map(function (x, j) { return [x].concat(b.series.map(function (s) { return s.values[j]; })); });
    return figureOf([legendFor(b.series, true), f.chart], b, dataTable(b.caption, b.xLabel, b.series.map(function (s) { return s.name; }), rows));
  }
  // Points only, no connecting line. Axes run from xMin to xMax and yMin to yMax.
  function scatter(b) {
    function sx(v) { return GL + (v - b.xMin) / (b.xMax - b.xMin) * (GW - GL - GR); }
    var ticks = [];
    for (var k = 0, v = b.xMin; v <= b.xMax + 1e-9; k += 1, v = b.xMin + k * b.xStep) ticks.push([v, Number(v.toFixed(6))]);
    var f = frame(b, ticks, sx), rows = [];
    b.series.forEach(function (s, i) {
      var g = svg("g", {}, f.chart);
      s.points.forEach(function (p) {
        marker(g, SHAPES[i % SHAPES.length], sx(p[0]), f.sy(p[1]), "zsa-act-dot zsa-act-s" + (i + 1));
        var row = [p[0]];
        b.series.forEach(function (x, k) { row.push(k === i ? p[1] : null); });
        rows.push(row);
      });
    });
    return figureOf([b.series.length > 1 ? legendFor(b.series, true) : null, f.chart], b, dataTable(b.caption, b.xLabel, b.series.map(function (s) { return s.name; }), rows));
  }
  // Grouped bars over named categories. Bars after the first series are striped, so series differ without color.
  function barChart(b) {
    var n = b.categories.length, band = (GW - GL - GR) / n, groupW = band * 0.7, barW = groupW / b.series.length;
    function sx(i) { return GL + band * (i + 0.5); }
    var f = frame(b, b.categories.map(function (c, i) { return [i, c]; }), sx);
    b.series.forEach(function (s, si) {
      var g = svg("g", {}, f.chart);
      s.values.forEach(function (v, i) {
        var x = sx(i) - groupW / 2 + si * barW, y = f.sy(v), h = f.sy(b.yMin || 0) - y;
        svg("rect", {x: x + 1, y: y, width: barW - 2, height: h, "class": "zsa-act-bar zsa-act-s" + (si + 1) + (si ? " zsa-act-bar--hatch" : "")}, g);
        if (si) hatch(g, x + 1, y, barW - 2, h);
      });
    });
    var rows = b.categories.map(function (c, i) { return [c].concat(b.series.map(function (s) { return s.values[i]; })); });
    return figureOf([b.series.length > 1 ? legendFor(b.series, false, true) : null, f.chart], b, dataTable(b.caption, b.xLabel, b.series.map(function (s) { return s.name; }), rows));
  }
  // A table that has to scroll sideways (narrow phones) becomes a labeled region in the Tab order so the keyboard can scroll it.
  var tableWatch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(function (entries) {
    entries.forEach(function (en) {
      var w = en.target, scrolls = w.scrollWidth > w.clientWidth + 1;
      if (scrolls) { w.tabIndex = 0; w.setAttribute("role", "region"); w.setAttribute("aria-label", w.getAttribute("data-caption")); }
      else { w.removeAttribute("tabindex"); w.removeAttribute("role"); w.removeAttribute("aria-label"); }
    });
  });
  function table(b) {
    var wrap = node("div", "zsa-act-tbl");
    wrap.setAttribute("data-caption", b.caption);
    if (tableWatch) tableWatch.observe(wrap);
    var t = wrap.appendChild(node("table"));
    t.appendChild(node("caption", null, b.caption));
    var head = t.appendChild(node("thead")).appendChild(node("tr"));
    b.headers.forEach(function (h) { rich(head.appendChild(node("th")), h).setAttribute("scope", "col"); });
    var body = t.appendChild(node("tbody"));
    b.rows.forEach(function (r) {
      var tr = body.appendChild(node("tr"));
      r.forEach(function (c) { rich(tr.appendChild(node("td")), c); });
    });
    return wrap;
  }
  // A labeled diagram from a list of shapes. Colors are named tones, drawn with classes so they follow dark mode.
  function diagram(b) {
    var fig = node("figure", "zsa-act-figure");
    var d = svg("svg", {viewBox: "0 0 " + b.viewBox[0] + " " + b.viewBox[1], "class": "zsa-act-diagram", role: "img", "aria-label": b.label}, fig);
    b.shapes.forEach(function (s) {
      var a = {"class": "zsa-act-f-" + (s.fill || "none") + (s.stroke ? " zsa-act-k-" + s.stroke : "")};
      if (s.width) a["stroke-width"] = s.width;
      if (s.shape === "path") a.d = s.d;
      if (s.shape === "rect") { a.x = s.x; a.y = s.y; a.width = s.w; a.height = s.h; }
      if (s.shape === "line") { a.x1 = s.x1; a.y1 = s.y1; a.x2 = s.x2; a.y2 = s.y2; }
      if (s.shape === "circle") { a.cx = s.cx; a.cy = s.cy; a.r = s.r; }
      if (s.shape === "text") {
        a = {x: s.x, y: s.y, "font-size": s.size || 13, "text-anchor": s.anchor || "start", "class": "zsa-act-f-ink"};
        svgRich(svg("text", a, d), s.text, s.size || 13);
        return;
      }
      svg(s.shape, a, d);
    });
    fig.appendChild(node("figcaption", null, b.caption));
    return fig;
  }
  // ctx: qn (see rich) and numbered (number the paragraphs, as in Reading).
  function renderBody(blocks, ctx) {
    var out = [], para = 0;
    blocks.forEach(function (b) {
      if (b.kind === "text" && ctx && ctx.numbered) {
        para += 1;
        var p = node("p", "zsa-act-para");
        var num = p.appendChild(node("span", "zsa-act-pnum"));
        num.appendChild(node("span", "zsa-sr-only", ui.paragraph));
        num.appendChild(document.createTextNode(String(para)));
        out.push(rich(p, b.html, ctx));
      } else if (b.kind === "text") out.push(rich(node("p"), b.html, ctx));
      else if (b.kind === "note") out.push(rich(node("p", "zsa-act-pnote"), b.html));
      else if (b.kind === "heading") out.push(node("h2", null, b.text));
      else if (b.kind === "viewpoint") {
        var v = node("div", "zsa-act-view");
        v.appendChild(node("h2", null, b.label));
        v.appendChild(rich(node("p"), b.html));
        out.push(v);
      } else if (b.kind === "table") out.push(table(b));
      else if (b.kind === "lineChart") out.push(lineChart(b));
      else if (b.kind === "scatter") out.push(scatter(b));
      else if (b.kind === "barChart") out.push(barChart(b));
      else if (b.kind === "diagram") out.push(diagram(b));
    });
    return out;
  }

  // ---------- Screens ----------
  function show(children, focusEl) {
    // A screen still waiting for a bank file is dropped once another screen is shown.
    bankTicket += 1;
    app.removeAttribute("aria-busy");
    app.replaceChildren.apply(app, children);
    window.scrollTo(0, 0);
    if (focusEl) focusEl.focus();
  }
  function button(text, cls, onClick) {
    var b = node("button", "zsa-btn" + (cls ? " " + cls : ""), text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }
  function heading(tag, text) { var h = node(tag, null, text); h.tabIndex = -1; return h; }

  // ---------- Banks and sets ----------
  // Each section's bank is its own file (bank-english.js and so on), loaded when it is first needed. A loaded bank
  // becomes a list of units: passages with their questions, or (Math) one question each. A bank that could not load
  // counts as empty for now (the section says its questions are coming) and is asked for again the next time.
  var UNITS = {}, bankWaits = {}, bankTicket = 0;
  var VERSION = document.querySelector('meta[name="zsa-version"]').getAttribute("content");
  function receiveBank(b) {
    if (!b || !Object.prototype.hasOwnProperty.call(SECTIONS, b.section)) return;
    var key = b.section;
    banks[key] = b;
    UNITS[key] = b.questions ? b.questions.map(function (q) {
      return {id: q.id, status: q.status, type: SECTIONS[key].skills[q.skill].name, solo: true, title: "", body: [], questions: [q]};
    }) : b.passages;
  }
  function askBanks() { root.dispatchEvent(new CustomEvent("zsa:request-bank", {detail: {receive: receiveBank}})); }
  askBanks();
  // Banks whose file did not download (as against a bank that loaded but does not have a saved question any more).
  var bankFailed = {};
  function requestBank(key, then) {
    if (bankWaits[key]) { bankWaits[key].push(then); return; }
    bankWaits[key] = [then];
    var script = document.createElement("script");
    function finish() {
      askBanks();
      bankFailed[key] = !banks[key];
      script.remove();
      if (!UNITS[key]) UNITS[key] = [];
      var waiting = bankWaits[key];
      delete bankWaits[key];
      waiting.forEach(function (f) { f(); });
    }
    script.addEventListener("load", finish);
    script.addEventListener("error", finish);
    script.src = "bank-" + key + ".js?v=" + VERSION;
    document.head.appendChild(script);
  }
  // next() runs at once when every bank in keys is here; otherwise once they have loaded, unless another screen was
  // shown (or other banks asked for) in the meantime.
  function withBanks(keys, next) {
    var missing = keys.filter(function (k) { return !banks[k]; });
    if (!missing.length) { next(); return; }
    var ticket = bankTicket += 1, left = missing.length;
    app.setAttribute("aria-busy", "true");
    missing.forEach(function (k) {
      requestBank(k, function () {
        left -= 1;
        if (left || ticket !== bankTicket) return;
        app.removeAttribute("aria-busy");
        next();
      });
    });
  }
  function pool(key) { return (UNITS[key] || []).filter(function (p) { return preview || p.status === "reviewed"; }); }
  function questionsIn(set) { return set.reduce(function (n, p) { return n + p.questions.length; }, 0); }
  // Math questions: easier ones first, as on the ACT.
  function byDifficulty(list) {
    return list.map(function (p, i) { return [p, i]; })
      .sort(function (a, b) { return a[0].questions[0].difficulty - b[0].questions[0].difficulty || a[1] - b[1]; })
      .map(function (x) { return x[0]; });
  }
  function someQuestions(key, n) { var list = pool(key); return list.length >= n ? byDifficulty(shuffle(list).slice(0, n)) : null; }
  function choose(arr, k) {
    if (!k) return [[]];
    var out = [];
    arr.forEach(function (x, i) { choose(arr.slice(i + 1), k - 1).forEach(function (c) { out.push([x].concat(c)); }); });
    return out;
  }
  // Practice: one random passage, or a handful of Math questions.
  function oneSet(key) {
    var c = cfg.sections[key], list = pool(key);
    if (!list.length) return null;
    return c.practiceCount ? byDifficulty(shuffle(list).slice(0, c.practiceCount)) : [shuffle(list)[0]];
  }
  // Mixed practice: a few passages, one of each type while the types last, or a set of Math questions.
  function mixedSet(key) {
    var c = cfg.sections[key];
    if (c.mixedCount) return someQuestions(key, c.mixedCount);
    var list = pool(key), picked = [], rest = [];
    if (list.length < 2) return null;
    shuffle(list).forEach(function (p) {
      if (!picked.some(function (q) { return q.type === p.type; })) picked.push(p); else rest.push(p);
    });
    return shuffle(picked.slice(0, c.mixedPassages).concat(rest.slice(0, Math.max(0, c.mixedPassages - picked.length))));
  }
  // A full section: the configured mix of passage types adding up to exactly the section's question count, or that
  // many Math questions. Returns null until the bank can make one, which keeps the mode hidden.
  function fullSet(key) {
    var c = cfg.sections[key];
    if (!c.mix) return someQuestions(key, c.count);
    var list = pool(key);
    var groups = Object.keys(c.mix).map(function (t) {
      return choose(shuffle(list.filter(function (p) { return t === "*" || p.type === t; })), c.mix[t]);
    });
    var found = null;
    (function walk(gi, picked) {
      if (found) return;
      if (gi === groups.length) { if (questionsIn(picked) === c.count) found = picked; return; }
      groups[gi].forEach(function (g) { walk(gi + 1, picked.concat(g)); });
    }(0, []));
    return found && shuffle(found);
  }
  // Timed practice runs at the section's ACT pace, rounded up to a whole minute.
  function limitFor(set) { return Math.ceil(questionsIn(set) * C.minutes / C.count) * 60; }
  function startMode(mode) {
    withCode(function () {
      if (mode === "full") start(fullSet(K), "full");
      else if (mode === "mixed") start(mixedSet(K), "mixed");
      else start(oneSet(K), "one");
    });
  }
  function modeName(mode) { return {one: ui.modeOne, mixed: ui.modeMixed, full: ui.modeFull}[mode]; }

  function useSection(key) {
    K = key; D = SECTIONS[key]; C = cfg.sections[key]; SKILLS = D.skills;
    ui = Object.assign({}, data.ui, D.ui);
    brandSection.textContent = D.brand;
  }
  function useHome() {
    K = null; D = null; C = null; SKILLS = {};
    ui = data.ui;
    brandSection.textContent = ui.brandHome;
  }
  // The address keeps the open section (#english), so a link can open it directly.
  function setHash(key) {
    if (window.history && window.history.replaceState) window.history.replaceState(null, "", window.location.pathname + window.location.search + (key ? "#" + key : ""));
  }
  function facts(parent, title, list, ctx, note) {
    var aside = parent.appendChild(node("aside", "zsa-act-facts"));
    aside.setAttribute("aria-labelledby", "zsa-act-facts-title");
    aside.appendChild(node("h2", null, title)).id = "zsa-act-facts-title";
    var dl = aside.appendChild(node("dl"));
    list.forEach(function (f) {
      var row = dl.appendChild(node("div", "zsa-act-fact"));
      row.appendChild(node("dt", null, fill(f[0], ctx)));
      row.appendChild(node("dd", null, fill(f[1], ctx)));
    });
    aside.appendChild(node("p", "zsa-act-note", note));
  }
  function modeButton(title, text, onClick) {
    var b = button("", "zsa-act-mode", onClick);
    b.appendChild(node("strong", null, title));
    b.appendChild(node("span", null, text));
    return b;
  }

  // ---------- Home: the full ACT and the four sections ----------
  function home(focusIt) {
    if (S) leaveTest();
    S = null;
    FULL = null;
    useHome();
    setHash("");
    var grid = node("div", "zsa-act-intro");
    var left = grid.appendChild(node("div"));
    left.appendChild(node("p", "zsa-eyebrow", ui.homeEyebrow));
    var h1 = left.appendChild(heading("h1", ui.homeTitle));
    left.appendChild(node("p", "zsa-act-lede", ui.homeLede + " " + (codesOn ? ui.privacyOn : ui.privacyOff)));
    codeBar(left, function () { home(true); });
    var full = left.appendChild(node("section", "zsa-act-fullcard"));
    full.setAttribute("aria-labelledby", "zsa-act-full-title");
    full.appendChild(node("h2", null, ui.fullTitle)).id = "zsa-act-full-title";
    full.appendChild(node("p", null, ui.fullText));
    // Whether the banks can make a full ACT is known once all four are here (starting the full ACT loads them). Until
    // then it is offered: the banks shipped with the page always can (tests/unit/act.test.js checks).
    var loaded = cfg.order.every(function (k) { return banks[k]; });
    var ready = !loaded || cfg.composite.every(function (k) { return fullSet(k); });
    if (ready) {
      var check = null;
      if (!loaded || fullSet("science")) {
        var lab = full.appendChild(node("label", "zsa-act-check"));
        check = lab.appendChild(node("input"));
        check.type = "checkbox";
        check.checked = true;
        lab.appendChild(node("span", null, ui.includeScience));
      }
      full.appendChild(node("div", "zsa-act-row")).appendChild(button(ui.fullStart, "zsa-btn--primary", function () { startFull(!!(check && check.checked)); }));
    } else full.appendChild(node("p", "zsa-act-small", ui.fullSoon));
    var secs = left.appendChild(node("section", "zsa-act-seclist"));
    secs.setAttribute("aria-labelledby", "zsa-act-secs-title");
    secs.appendChild(node("h2", null, ui.sectionsTitle)).id = "zsa-act-secs-title";
    var list = secs.appendChild(node("div", "zsa-act-modes"));
    cfg.order.forEach(function (k) {
      var c = cfg.sections[k];
      list.appendChild(modeButton(SECTIONS[k].name, fill(ui.sectionLine, {count: c.count, minutes: c.minutes}) + (SECTIONS[k].optional ? ui.sectionOptional : ""),
        function () { intro(k, true); }));
    });
    if (codesOn) {
      var teach = left.appendChild(node("section", "zsa-act-teachcard"));
      teach.setAttribute("aria-labelledby", "zsa-act-teach-title");
      teach.appendChild(node("h2", null, ui.classHomeTitle)).id = "zsa-act-teach-title";
      teach.appendChild(node("p", null, ui.classHomeText));
      teach.appendChild(node("div", "zsa-act-row")).appendChild(button(ui.classLink, "", function () { teacherScreen(); }));
    }
    facts(grid, ui.homeFactsTitle, ui.homeFacts, {avg: cfg.compositeAvg, avgClass: cfg.avgClass}, ui.homeFactsNote);
    show([grid], focusIt ? h1 : null);
  }

  // ---------- A section's start screen ----------
  function intro(key, focusIt) { withBanks([key], function () { introNow(key, focusIt); }); }
  function introNow(key, focusIt) {
    if (S) leaveTest();
    S = null;
    FULL = null;
    useSection(key);
    setHash(key);
    var grid = node("div", "zsa-act-intro");
    var left = grid.appendChild(node("div"));
    left.appendChild(node("p", "zsa-eyebrow", ui.eyebrow));
    var h1 = left.appendChild(heading("h1", ui.title));
    left.appendChild(node("p", "zsa-act-lede", ui.lede + " " + (codesOn ? ui.privacyOn : ui.privacyOff)));
    codeBar(left, function () { intro(key, true); });
    var modes = left.appendChild(node("div", "zsa-act-modes"));
    var one = oneSet(K), mixed = mixedSet(K), whole = fullSet(K);
    if (one) modes.appendChild(modeButton(ui.modeOne, fill(ui.modeOneText, {count: questionsIn(one)}), function () { startMode("one"); }));
    if (mixed) modes.appendChild(modeButton(ui.modeMixed, fill(ui.modeMixedText, {passages: mixed.length, count: questionsIn(mixed), minutes: limitFor(mixed) / 60}), function () { startMode("mixed"); }));
    if (whole) modes.appendChild(modeButton(ui.modeFull, fill(ui.modeFullText, {count: C.count, minutes: C.minutes, name: D.name}), function () { startMode("full"); }));
    if (!one) modes.appendChild(node("p", "zsa-act-panel-note", ui.noQuestions));
    var row = left.appendChild(node("div", "zsa-act-row zsa-act-homerow"));
    row.appendChild(button(ui.backHome, "", function () { home(true); }));
    facts(grid, fill(ui.factsTitle, {name: D.name}), ui.facts, {avg: C.natAvg, avgClass: cfg.avgClass, benchmark: C.benchmark}, ui.factsNote);
    if (preview) {
      var rev = left.appendChild(node("section", "zsa-act-drafts"));
      rev.setAttribute("aria-labelledby", "zsa-act-drafts-title");
      rev.appendChild(node("h2", null, ui.draftsTitle)).id = "zsa-act-drafts-title";
      rev.appendChild(node("p", "zsa-act-small", ui.draftsNote));
      var ul = rev.appendChild(node("ul", "zsa-act-draft-list"));
      UNITS[K].forEach(function (p) {
        var status = p.status === "reviewed" ? ui.statusReviewed : ui.statusDraft;
        var title = p.solo ? plain(p.questions[0].stem) : p.title;
        if (title.length > 90) title = title.slice(0, 88).replace(/\s+\S*$/, "") + "...";
        ul.appendChild(node("li")).appendChild(modeButton(title, p.solo ? fill(ui.draftLineOne, {type: p.type, status: status})
          : fill(ui.draftLine, {type: p.type, count: p.questions.length, status: status}), function () { withCode(function () { start([p], "one"); }); }));
      });
    }
    show([grid], focusIt ? h1 : null);
  }

  // ---------- The section: directions, one question at a time, navigator, timer, review ----------
  function start(passages, mode) {
    S = makeState(passages, mode);
    directionsScreen();
  }
  // A section's state, ready for its directions: the passages (or Math questions) numbered in order, no answers yet.
  function makeState(passages, mode) {
    var n = 0, qs = [];
    var items = passages.map(function (p, pi) {
      return {p: p, qs: p.questions.map(function (q, k) {
        n += 1;
        var item = Object.assign({}, q, {n: n, pi: pi});
        // English: the underlined part as written, for the answer review.
        var under = new RegExp("<u" + (k + 1) + ">([\\s\\S]*?)</u" + (k + 1) + ">");
        p.body.some(function (b) { var m = b.html && b.html.match(under); if (m) item.orig = m[1]; return !!m; });
        qs.push(item);
        return item;
      })};
    });
    return {key: K, items: items, qs: qs, mode: mode, total: n, cur: 0, answers: {}, flags: {}, limit: mode === "one" ? null : mode === "full" ? C.minutes * 60 : limitFor(passages),
      t0: null, elapsed: 0, hidden: false, warned: false, ended: false, timeUp: false, begun: false, panes: {}, solo: !!D.solo, full: !!FULL};
  }
  function stemOf(q) { return q.stem || fill(ui.underlineStem, {n: q.n}); }

  function directionsContent(parent, titleTag) {
    var h = parent.appendChild(heading(titleTag, fill(ui.directionsTitle, {name: D.name})));
    var minutes = S.limit / 60;
    parent.appendChild(node("p", null, S.solo ? fill(ui.directionsIntroSolo, {count: S.total, questionWord: S.total > 1 ? "questions" : "question"})
      : fill(ui.directionsIntro, {passages: S.items.length, passageWord: S.items.length > 1 ? "passages" : "passage", count: S.total})));
    parent.appendChild(node("p", null, S.limit ? fill(ui.directionsTimed, {minutes: minutes}) : fill(ui.directionsUntimed, {pace: ui.pace})));
    var ul = parent.appendChild(node("ul", "zsa-act-directions"));
    ui.directionsList.forEach(function (t) { ul.appendChild(node("li", null, t)); });
    return h;
  }
  function directionsScreen() {
    stopClock();
    var box = node("section", "zsa-act-dir-screen");
    box.appendChild(node("p", "zsa-eyebrow", FULL ? fill(ui.fullEyebrow, {n: FULL.i + 1, total: FULL.keys.length}) : modeName(S.mode)));
    if (FULL && FULL.note) box.appendChild(node("p", "zsa-act-notice", FULL.note));
    var h1 = directionsContent(box, "h1");
    var row = box.appendChild(node("div", "zsa-act-row"));
    if (!FULL) row.appendChild(button(ui.back, "", function () { intro(K, true); }));
    else if (!FULL.i) row.appendChild(button(ui.back, "", function () { home(true); }));
    row.appendChild(button(ui.startSection, "zsa-btn--primary", function () { beginSection(0); }));
    show([box], h1);
  }
  function openDirections() {
    dialog.replaceChildren();
    var h = directionsContent(dialog, "h2");
    h.id = "zsa-act-dialog-title";
    var row = dialog.appendChild(node("div", "zsa-act-row"));
    var closeBtn = row.appendChild(button(ui.close, "zsa-btn--primary", function () { dialog.close(); }));
    dialog.showModal();
    closeBtn.focus();
  }

  // ----- Timer: counts down in timed practice, up in untimed practice. Time comes from the clock, not from ticks.
  function elapsed() { return S.t0 === null ? S.elapsed : S.elapsed + Math.floor((Date.now() - S.t0) / 1000); }
  function stopClock() { if (timer) clearInterval(timer); timer = null; }
  var timeText = null;
  function tick() {
    // The time used is saved with the progress at least once a minute.
    if (CODE && Date.now() - progressLast > 60000) progressChanged();
    var used = elapsed();
    if (S.limit && used >= S.limit) { endSection(true); return; }
    var shownSecs = S.limit ? S.limit - used : used;
    timeText.textContent = S.hidden ? ui.timerHidden : fmt(shownSecs);
    S.timerLabel.textContent = S.hidden ? "" : (S.limit ? ui.timeLeft : ui.timeUsedLabel) + " ";
    if (S.limit && !S.warned && S.limit > 300 && S.limit - used <= 300) {
      S.warned = true;
      var box = node("div", "zsa-act-notice");
      box.appendChild(node("p", null, ui.fiveLeft));
      box.appendChild(button(ui.dismiss, "", function () { alertBox.replaceChildren(); }));
      alertBox.replaceChildren(box);
    }
  }
  function buildTestbar() {
    testbar.replaceChildren();
    S.label = testbar.appendChild(node("p", "zsa-act-bar-label"));
    var clockBox = testbar.appendChild(node("p", "zsa-act-timer"));
    clockBox.setAttribute("role", "timer");
    S.timerLabel = clockBox.appendChild(node("span", "zsa-act-timer-label", (S.limit ? ui.timeLeft : ui.timeUsedLabel) + " "));
    timeText = clockBox.appendChild(node("b", "zsa-act-time"));
    var hide = testbar.appendChild(button(ui.hideTimer, "zsa-act-bar-btn", function () {
      S.hidden = !S.hidden;
      hide.textContent = S.hidden ? ui.showTimer : ui.hideTimer;
      tick();
    }));
    testbar.appendChild(button(ui.directions, "zsa-act-bar-btn", openDirections));
    testbar.hidden = false;
    root.classList.add("zsa-act--testing");
  }
  function leaveTest() {
    stopClock();
    testbar.hidden = true;
    bottom.hidden = true;
    tools.hidden = true;
    alertBox.replaceChildren();
    root.classList.remove("zsa-act--testing", "zsa-act--review", "zsa-act--answers", "zsa-act--hl", "zsa-act--erase", "zsa-act--elim", "zsa-act--mask",
      "zsa-act-z1", "zsa-act-z2", "zsa-act-z3");
    if (dialog.open) dialog.close();
  }
  // at: the question to open (a resumed practice opens where it was left).
  function beginSection(at) {
    S.begun = true;
    S.t0 = Date.now();
    S.qpanes = {};
    S.pwrap = node("div", "zsa-act-pwrap");
    S.pwrap.appendChild(node("div"));
    buildReader(S.pwrap);
    buildTestbar();
    buildTools();
    buildBottom();
    // A section resumed with no time left ends before its clock starts or a question is drawn. Otherwise the first tick
    // would end it and move S on to the next section, and the rest of this function would draw that section's unstarted
    // state. Its panes, reader and navigation are built first, as for any section, so its score report can open the
    // answers (openAnswers needs them).
    if (S.limit && elapsed() >= S.limit) { endSection(true); return; }
    tick();
    timer = setInterval(tick, 250);
    renderTest(typeof at === "number" ? at : 0, "heading");
    progressChanged(true);
  }

  // ---------- Tools: highlighter, line reader, answer eliminator, answer masking, zoom ----------
  // Tool state lasts for one section. Panes are built once per section, so highlights, eliminations and masks stay.
  var T = null, ZOOMS = [100, 125, 150, 200], toolBtns = {}, hlOpts = null, justHighlighted = false;
  function icon(paths) {
    var s = svg("svg", {viewBox: "0 0 20 20", width: 18, height: 18, "aria-hidden": "true", focusable: "false", "class": "zsa-act-icon"});
    paths.forEach(function (d) { svg("path", {d: d}, s); });
    return s;
  }
  var ICONS = {
    highlight: ["M4 16 L7 13 L13 7 L15 9 L9 15 L6 16 Z", "M13 7 L15 5 L17 7 L15 9", "M3 18 H17"],
    reader: ["M2 5 H18", "M2 15 H18", "M4 9 H16", "M4 11 H13"],
    elim: ["M4 4 L16 16", "M16 4 L4 16"],
    mask: ["M2 10 C5 5 15 5 18 10 C15 15 5 15 2 10 Z", "M3 17 L17 3"],
    zoomIn: ["M8.5 3 A5.5 5.5 0 1 1 8.5 14 A5.5 5.5 0 1 1 8.5 3 Z", "M12.5 12.5 L17.5 17.5", "M6 8.5 H11", "M8.5 6 V11"],
    zoomOut: ["M8.5 3 A5.5 5.5 0 1 1 8.5 14 A5.5 5.5 0 1 1 8.5 3 Z", "M12.5 12.5 L17.5 17.5", "M6 8.5 H11"],
    eye: ["M2 10 C5 5 15 5 18 10 C15 15 5 15 2 10 Z", "M10 7.5 A2.5 2.5 0 1 1 10 12.5 A2.5 2.5 0 1 1 10 7.5 Z"]
  };
  function toolButton(key, label, onClick, cls) {
    var b = button("", "zsa-act-tool" + (cls ? " " + cls : ""), onClick);
    if (ICONS[key]) b.appendChild(icon(ICONS[key]));
    b.appendChild(node("span", null, label));
    return b;
  }
  function pressed(b, on) { b.setAttribute("aria-pressed", String(!!on)); }
  function buildTools() {
    T = {hl: false, color: "yellow", erase: false, reader: false, elim: false, mask: false, zoom: 0, y: 40, h: 78, count: 0};
    tools.replaceChildren();
    tools.setAttribute("aria-label", ui.tools);
    var row = tools.appendChild(node("div", "zsa-act-wrap zsa-act-toolrow-inner"));
    toolBtns.hl = row.appendChild(toolButton("highlight", ui.toolHighlight, function () { T.hl = !T.hl; T.erase = false; syncTools(); }));
    hlOpts = row.appendChild(node("span", "zsa-act-hl-opts"));
    hlOpts.setAttribute("role", "group");
    hlOpts.setAttribute("aria-label", ui.hlColors);
    toolBtns.colors = [["yellow", ui.yellow], ["green", ui.green], ["blue", ui.blue]].map(function (c) {
      var b = hlOpts.appendChild(button("", "zsa-act-swatch", function () { T.color = c[0]; T.erase = false; syncTools(); }));
      b.classList.add("zsa-act-swatch--color");
      b.appendChild(node("span", "zsa-act-swatch-dot zsa-act-hl--" + c[0])).setAttribute("aria-hidden", "true");
      b.appendChild(node("span", "zsa-act-vh", c[1]));
      b.value = c[0];
      return b;
    });
    toolBtns.erase = hlOpts.appendChild(button(ui.erase, "zsa-act-swatch", function () { T.erase = !T.erase; syncTools(); }));
    var apply = hlOpts.appendChild(button(ui.hlApply, "zsa-act-swatch", function () { applySelection(); }));
    // Keep the text selection when this button is pressed with a mouse.
    apply.addEventListener("mousedown", function (e) { e.preventDefault(); });
    hlOpts.appendChild(button(ui.hlClear, "zsa-act-swatch", clearHighlights));
    // Math has no passage, so no line reader.
    toolBtns.reader = S.solo ? null : row.appendChild(toolButton("reader", ui.toolReader, function () { T.reader = !T.reader; syncTools(); if (T.reader) S.readerHandle.focus(); }));
    toolBtns.elim = row.appendChild(toolButton("elim", ui.toolElim, function () { T.elim = !T.elim; syncTools(); }));
    toolBtns.mask = row.appendChild(toolButton("mask", ui.toolMask, function () { T.mask = !T.mask; syncTools(); }));
    var zoom = row.appendChild(node("span", "zsa-act-zoom"));
    zoom.setAttribute("role", "group");
    zoom.setAttribute("aria-label", ui.zoomLabel);
    toolBtns.zoomOut = zoom.appendChild(toolButton("zoomOut", ui.zoomOut, function () { setZoom(T.zoom - 1); }, "zsa-act-tool--icon"));
    toolBtns.zoomVal = zoom.appendChild(node("span", "zsa-act-zoom-val"));
    toolBtns.zoomIn = zoom.appendChild(toolButton("zoomIn", ui.zoomIn, function () { setZoom(T.zoom + 1); }, "zsa-act-tool--icon"));
    tools.hidden = false;
    syncTools();
  }
  function setZoom(z) {
    T.zoom = Math.max(0, Math.min(ZOOMS.length - 1, z));
    syncTools();
    live.textContent = fill(ui.zoomAnnounce, {pct: ZOOMS[T.zoom]});
  }
  function syncTools() {
    pressed(toolBtns.hl, T.hl);
    hlOpts.hidden = !T.hl;
    toolBtns.colors.forEach(function (b) { pressed(b, !T.erase && T.color === b.value); });
    pressed(toolBtns.erase, T.erase);
    if (toolBtns.reader) pressed(toolBtns.reader, T.reader);
    pressed(toolBtns.elim, T.elim);
    pressed(toolBtns.mask, T.mask);
    root.classList.toggle("zsa-act--hl", T.hl);
    root.classList.toggle("zsa-act--erase", T.hl && T.erase);
    root.classList.toggle("zsa-act--elim", T.elim);
    root.classList.toggle("zsa-act--mask", T.mask);
    toolBtns.zoomOut.disabled = T.zoom === 0;
    toolBtns.zoomIn.disabled = T.zoom === ZOOMS.length - 1;
    toolBtns.zoomVal.textContent = ZOOMS[T.zoom] + "%";
    ZOOMS.forEach(function (z, k) { if (k) root.classList.toggle("zsa-act-z" + k, k === T.zoom); });
    S.reader.toggleAttribute("hidden", !T.reader);
    drawReader();
  }

  // ----- Highlighter: wraps selected text (passage text, question stems and choices, never figures) in <mark>.
  function highlightable(t) {
    var el = t.parentNode;
    if (!el || !el.closest) return false;
    if (!el.closest(".zsa-act-passage, .zsa-act-q-stem, .zsa-act-choice-text")) return false;
    return !el.closest("svg, figure, .zsa-act-tbl, .zsa-sr-only, .zsa-act-kind, .zsa-act-qbox, .zsa-act-pnum") && /\S/.test(t.nodeValue);
  }
  function unwrap(mark) {
    var parent = mark.parentNode;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
    parent.normalize();
  }
  function unwrapGroup(id) { [].slice.call(root.querySelectorAll('mark[data-hl="' + id + '"]')).forEach(unwrap); }
  function applySelection() {
    var sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return false;
    var range = sel.getRangeAt(0), parts = [];
    var walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      var t = walker.currentNode;
      if (!range.intersectsNode(t) || !highlightable(t)) continue;
      var s = t === range.startContainer ? range.startOffset : 0;
      var e = t === range.endContainer ? range.endOffset : t.nodeValue.length;
      if (e > s) parts.push([t, s, e]);
    }
    if (!parts.length) return false;
    T.count += 1;
    var id = "h" + T.count, changed = false;
    parts.forEach(function (p) {
      var t = p[0], old = t.parentNode.closest("mark.zsa-act-hl");
      if (T.erase) { if (old) { unwrapGroup(old.getAttribute("data-hl")); changed = true; } return; }
      if (old) { old.className = "zsa-act-hl zsa-act-hl--" + T.color; changed = true; return; }
      if (p[2] < t.nodeValue.length) t.splitText(p[2]);
      var mid = p[1] > 0 ? t.splitText(p[1]) : t;
      var m = document.createElement("mark");
      m.className = "zsa-act-hl zsa-act-hl--" + T.color;
      m.setAttribute("data-hl", id);
      mid.parentNode.replaceChild(m, mid);
      m.appendChild(mid);
      changed = true;
    });
    sel.removeAllRanges();
    if (changed) live.textContent = T.erase ? ui.hlRemoved : ui.hlAdded;
    return changed;
  }
  function clearHighlights() {
    var q = S.qpanes[S.cur], art = S.panes[S.qs[S.cur].pi];
    [art, q && q.pane].forEach(function (el) { if (el) [].slice.call(el.querySelectorAll("mark.zsa-act-hl")).forEach(unwrap); });
    live.textContent = ui.hlCleared;
  }
  // With the highlighter on, a mouse selection is highlighted when the button is released, and the click that
  // follows does not pick the answer under it. Erase mode removes a highlight with a click.
  app.addEventListener("mouseup", function () {
    if (S && T && T.hl && S.screen === "test") justHighlighted = applySelection();
  });
  app.addEventListener("click", function (e) {
    if (!S || !T || !T.hl || S.screen !== "test") return;
    var mark = e.target.closest && e.target.closest("mark.zsa-act-hl");
    if (justHighlighted || (T.erase && mark)) {
      e.preventDefault();
      if (!justHighlighted && mark) { unwrapGroup(mark.getAttribute("data-hl")); live.textContent = ui.hlRemoved; }
    }
    justHighlighted = false;
  }, true);

  // ----- Line reader: an SVG band over the passage pane. The text outside the band is covered; the pane still scrolls.
  var LINE = 26;
  function buildReader(wrap) {
    var r = svg("svg", {"class": "zsa-act-reader", width: "100%", height: "100%"}, wrap);
    r.setAttribute("hidden", "");
    var shadeTop = svg("rect", {x: 0, width: "100%", y: 0, "class": "zsa-act-reader-shade"}, r);
    var shadeBottom = svg("rect", {x: 0, width: "100%", height: 4000, "class": "zsa-act-reader-shade"}, r);
    var handle = svg("g", {tabindex: 0, role: "slider", "aria-label": ui.readerLabel, "aria-orientation": "vertical", "class": "zsa-act-reader-handle"}, r);
    var frame = svg("rect", {x: 1, width: "100%", rx: 4, "class": "zsa-act-reader-frame"}, handle);
    var grip = svg("rect", {width: 34, rx: 6, "class": "zsa-act-reader-grip"}, handle);
    var topEdge = svg("rect", {x: 0, width: "100%", height: 12, "class": "zsa-act-reader-edge"}, handle);
    var bottomEdge = svg("rect", {x: 0, width: "100%", height: 12, "class": "zsa-act-reader-edge"}, handle);
    S.reader = r;
    S.readerHandle = handle;
    S.readerParts = {shadeTop: shadeTop, shadeBottom: shadeBottom, frame: frame, grip: grip, topEdge: topEdge, bottomEdge: bottomEdge};
    function drag(el, mode) {
      el.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        var y0 = e.clientY, start = {y: T.y, h: T.h};
        function move(ev) {
          var d = ev.clientY - y0;
          if (mode === "move") T.y = start.y + d;
          if (mode === "top") { T.y = start.y + d; T.h = start.h - d; }
          if (mode === "bottom") T.h = start.h + d;
          drawReader();
        }
        function up() { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); }
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);
      });
    }
    drag(grip, "move");
    drag(topEdge, "top");
    drag(bottomEdge, "bottom");
    handle.addEventListener("keydown", function (e) {
      var step = {ArrowUp: -LINE, ArrowDown: LINE, PageUp: -4 * LINE, PageDown: 4 * LINE}[e.key];
      if (e.key === "Home") T.y = 0;
      else if (e.key === "End") T.y = 1e6;
      else if (step === undefined) return;
      else if (e.shiftKey && Math.abs(step) === LINE) T.h += step;
      else T.y += step;
      e.preventDefault();
      drawReader();
    });
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(drawReader).observe(wrap);
  }
  function drawReader() {
    if (!S || !S.reader || S.reader.hasAttribute("hidden") || !T) return;
    var H = S.pwrap.clientHeight, W = S.pwrap.clientWidth, p = S.readerParts;
    T.h = Math.max(LINE, Math.min(H, Math.round(T.h)));
    T.y = Math.max(0, Math.min(H - T.h, Math.round(T.y)));
    p.shadeTop.setAttribute("height", T.y);
    p.shadeBottom.setAttribute("y", T.y + T.h);
    p.frame.setAttribute("y", T.y);
    p.frame.setAttribute("height", T.h);
    p.frame.setAttribute("width", Math.max(0, W - 2));
    p.grip.setAttribute("x", Math.max(0, W - 40));
    p.grip.setAttribute("y", T.y + T.h / 2 - Math.min(22, T.h / 2 - 2));
    p.grip.setAttribute("height", Math.min(44, T.h - 4));
    p.topEdge.setAttribute("y", T.y - 6);
    p.bottomEdge.setAttribute("y", T.y + T.h - 6);
    var h = S.readerHandle, pct = function (v) { return Math.round(v / Math.max(1, H) * 100); };
    h.setAttribute("aria-valuemin", 0);
    h.setAttribute("aria-valuemax", Math.max(0, H - T.h));
    h.setAttribute("aria-valuenow", T.y);
    h.setAttribute("aria-valuetext", fill(ui.readerValue, {from: pct(T.y), to: pct(T.y + T.h)}));
  }

  // ----- Question view
  function passagePane(pi) {
    if (S.panes[pi]) return S.panes[pi];
    var it = S.items[pi], p = it.p;
    var art = node("article", "zsa-act-passage");
    art.setAttribute("aria-label", fill(ui.passageRegion, {roman: ROMAN[pi]}));
    art.tabIndex = 0; // it scrolls on its own, so it must be reachable by keyboard
    art.appendChild(node("p", "zsa-act-kind", fill(ui.passageLabel, {roman: ROMAN[pi], type: p.type})));
    art.appendChild(node("h1", null, p.title));
    var ctx = {numbered: p.numbered, qn: function (k) { return it.qs[k - 1] ? it.qs[k - 1].n : k; }};
    renderBody(p.body, ctx).forEach(function (el) { art.appendChild(el); });
    S.panes[pi] = art;
    return art;
  }
  function questionPane(q) {
    var pane = node("section", "zsa-act-qpane");
    pane.setAttribute("aria-labelledby", "zsa-act-qtitle");
    var head = pane.appendChild(node("div", "zsa-act-qhead"));
    var h = head.appendChild(heading("h2", fill(ui.question, {n: q.n})));
    h.id = "zsa-act-qtitle";
    h.appendChild(node("span", "zsa-sr-only", fill(ui.ofTotal, {total: S.total})));
    var flag = head.appendChild(button("", "zsa-act-flag", function () {
      S.flags[q.n] = !S.flags[q.n];
      flag.setAttribute("aria-pressed", String(!!S.flags[q.n]));
      updateNav();
    }));
    flag.appendChild(flagIcon());
    flag.appendChild(node("span", null, ui.flag));
    flag.setAttribute("aria-pressed", String(!!S.flags[q.n]));
    var fs = pane.appendChild(node("fieldset", "zsa-act-q"));
    rich(fs.appendChild(node("legend", "zsa-act-q-stem")), stemOf(q));
    if (q.figure) renderBody([q.figure]).forEach(function (el) { fs.appendChild(el); });
    var list = fs.appendChild(node("div", "zsa-act-choices"));
    q.choices.forEach(function (c, i) {
      var id = "zsa-act-q" + q.n + "-" + i, letter = letters(q.n)[i];
      var row = list.appendChild(node("div", "zsa-act-choice-row"));
      var lab = row.appendChild(node("label", "zsa-act-choice"));
      lab.htmlFor = id;
      var input = lab.appendChild(node("input"));
      input.type = "radio"; input.name = "zsa-act-q" + q.n; input.id = id; input.value = String(i);
      input.checked = S.answers[q.n] === i;
      input.addEventListener("change", function () { S.answers[q.n] = i; updateNav(); });
      lab.appendChild(node("span", "zsa-act-letter", letter)).setAttribute("aria-hidden", "true");
      var body = lab.appendChild(node("span"));
      body.appendChild(node("span", "zsa-sr-only", letter + ". "));
      var txt = rich(body.appendChild(node("span", "zsa-act-choice-text")), c);
      var maskText = body.appendChild(node("span", "zsa-act-masked", ui.choiceHidden));
      maskText.hidden = true;
      var struck = body.appendChild(node("span", "zsa-sr-only", ui.eliminated));
      struck.hidden = true;
      var tools = row.appendChild(node("span", "zsa-act-choice-tools"));
      // A struck choice can still be picked. A hidden choice keeps its letter and its radio button.
      var x = tools.appendChild(button("", "zsa-act-elim-btn", function () {
        var on = x.getAttribute("aria-pressed") !== "true";
        pressed(x, on);
        lab.classList.toggle("zsa-act-struck", on);
        struck.hidden = !on;
      }));
      x.appendChild(icon(ICONS.elim));
      x.setAttribute("aria-label", fill(ui.eliminate, {letter: letter}));
      pressed(x, false);
      var m = tools.appendChild(button("", "zsa-act-mask-btn", function () {
        var on = m.getAttribute("aria-pressed") !== "true";
        pressed(m, on);
        lab.classList.toggle("zsa-act-is-masked", on);
        txt.hidden = on;
        maskText.hidden = !on;
        m.replaceChildren(icon(on ? ICONS.eye : ICONS.mask));
      }));
      m.appendChild(icon(ICONS.mask));
      m.setAttribute("aria-label", fill(ui.hideChoice, {letter: letter}));
      pressed(m, false);
    });
    return {pane: pane, heading: h};
  }
  function flagIcon() {
    var s = svg("svg", {viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": "true", focusable: "false", "class": "zsa-act-flag-icon"});
    svg("path", {d: "M3 1.5 V15", "class": "zsa-act-flag-pole"}, s);
    svg("path", {d: "M3.5 2 H13 L10.5 5.5 L13 9 H3.5 Z", "class": "zsa-act-flag-cloth"}, s);
    return s;
  }
  // focus: "heading" moves focus to the question heading; "keep" leaves it where it is (Previous and Next).
  function renderTest(i, focus) {
    if (S.ended) return;
    var narrow = window.matchMedia("(max-width: 900px)").matches;
    var prevPi = S.screen === "test" ? S.qs[S.cur].pi : -1;
    S.cur = i;
    S.screen = "test";
    root.classList.remove("zsa-act--review");
    bottom.hidden = false;
    tools.hidden = false;
    var q = S.qs[i];
    var built = S.qpanes[i] || (S.qpanes[i] = questionPane(q));
    placePanes(q, built.pane);
    S.label.textContent = fill(S.solo ? ui.barLabelSolo : ui.barLabel, {section: D.name, n: q.pi + 1, total: S.items.length});
    updateNav();
    markCurrent(q, narrow);
    if (narrow) {
      if (q.pi !== prevPi) window.scrollTo(0, 0); else built.pane.scrollIntoView({block: "start"});
    } else window.scrollTo(0, 0);
    drawReader();
    if (focus === "heading") built.heading.focus();
    else live.textContent = fill(ui.announce, {n: q.n, total: S.total});
  }

  // ----- Bottom bar: Previous, the numbered navigator (one Tab stop, arrow keys move), Next
  var navButtons = [], prevBtn, nextBtn;
  function chevron(dir) {
    var s = svg("svg", {viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": "true", focusable: "false"});
    svg("path", {d: dir < 0 ? "M10 3 L5 8 L10 13" : "M6 3 L11 8 L6 13", "class": "zsa-act-chev"}, s);
    return s;
  }
  function navState(q) {
    var parts = [S.answers[q.n] !== undefined ? ui.answered : ui.unanswered];
    if (S.flags[q.n]) parts.push(ui.flagged);
    return parts.join(", ");
  }
  function styleNavButton(b, q, current) {
    if (S.ended) {
      // Answer view: correct, missed or not answered instead of answered and flagged.
      var mine = S.answers[q.n], state = mine === q.answer ? ui.stateCorrect : mine === undefined ? ui.unanswered : ui.stateMissed;
      b.classList.remove("zsa-act-is-answered", "zsa-act-is-flagged");
      b.classList.toggle("zsa-act-is-correct", mine === q.answer);
      b.classList.toggle("zsa-act-is-missed", mine !== undefined && mine !== q.answer);
      if (current) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      b.setAttribute("aria-label", fill(ui.navItem, {n: q.n}) + ", " + state);
      return;
    }
    b.classList.toggle("zsa-act-is-answered", S.answers[q.n] !== undefined);
    b.classList.toggle("zsa-act-is-flagged", !!S.flags[q.n]);
    if (current) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    b.setAttribute("aria-label", fill(ui.navItem, {n: q.n}) + ", " + navState(q));
  }
  function buildBottom() {
    bottom.replaceChildren();
    bottom.setAttribute("aria-label", ui.navLabel);
    var row = bottom.appendChild(node("div", "zsa-act-wrap zsa-act-bottom-row"));
    prevBtn = row.appendChild(button("", "zsa-act-step", function () { if (S.cur > 0) openQuestion(S.cur - 1, "keep"); }));
    prevBtn.appendChild(chevron(-1));
    prevBtn.appendChild(node("span", "zsa-act-step-text", ui.previous));
    var strip = row.appendChild(node("div", "zsa-act-strip"));
    strip.setAttribute("role", "toolbar");
    strip.setAttribute("aria-label", ui.navLabel);
    navButtons = S.qs.map(function (q, i) {
      var b = strip.appendChild(button(String(q.n), "zsa-act-num" + (i && !S.solo && q.pi !== S.qs[i - 1].pi ? " zsa-act-num--first" : ""), function () { openQuestion(i, "heading"); }));
      b.addEventListener("keydown", function (e) {
        var to = {ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: navButtons.length - 1}[e.key];
        if (to === undefined) return;
        e.preventDefault();
        to = Math.max(0, Math.min(navButtons.length - 1, to));
        navButtons.forEach(function (x, k) { x.tabIndex = k === to ? 0 : -1; });
        navButtons[to].focus();
      });
      return b;
    });
    nextBtn = row.appendChild(button("", "zsa-act-step zsa-act-step--next", function () {
      if (S.cur < S.total - 1) openQuestion(S.cur + 1, "keep"); else if (S.ended) closeAnswers(); else reviewScreen();
    }));
    nextBtn.appendChild(node("span", "zsa-act-step-text"));
    nextBtn.appendChild(chevron(1));
  }
  function updateNav() {
    navButtons.forEach(function (b, i) {
      var onQ = S.screen === "test" || S.screen === "answers", cur = onQ && i === S.cur;
      styleNavButton(b, S.qs[i], cur);
      // The roving Tab stop follows the current question unless focus is inside the strip.
      if (!b.parentNode.contains(document.activeElement)) b.tabIndex = cur || (!onQ && !i) ? 0 : -1;
    });
    if (S.screen === "test" || S.screen === "answers") navButtons[S.cur].scrollIntoView({block: "nearest", inline: "nearest"});
    var first = S.cur === 0, last = S.cur === S.total - 1;
    if (first && document.activeElement === prevBtn) nextBtn.focus();
    prevBtn.disabled = first;
    prevBtn.setAttribute("aria-label", ui.previous);
    var lastLabel = S.ended ? ui.toReport : ui.toReview;
    nextBtn.querySelector(".zsa-act-step-text").textContent = last ? lastLabel : ui.next;
    nextBtn.setAttribute("aria-label", last ? lastLabel : ui.next);
    progressChanged();
  }

  // ----- Review screen and ending the section
  function numButton(q, onClick) {
    var b = button(String(q.n), "zsa-act-num", onClick);
    styleNavButton(b, q, false);
    return b;
  }
  function reviewScreen() {
    if (S.ended) return;
    S.screen = "review";
    root.classList.add("zsa-act--review");
    bottom.hidden = true;
    tools.hidden = true;
    S.label.textContent = D.name + " · " + ui.reviewHeading;
    var answered = S.qs.filter(function (q) { return S.answers[q.n] !== undefined; });
    var blank = S.qs.filter(function (q) { return S.answers[q.n] === undefined; });
    var flagged = S.qs.filter(function (q) { return S.flags[q.n]; });
    var out = [];
    var h1 = heading("h1", ui.reviewHeading);
    out.push(h1);
    out.push(node("p", "zsa-act-review-counts", fill(ui.reviewCounts, {answered: answered.length, unanswered: blank.length, flagged: flagged.length, total: S.total})));
    out.push(node("p", "zsa-act-small", ui.reviewHint));
    var legend = node("ul", "zsa-act-legend-states");
    legend.setAttribute("aria-hidden", "true");
    [["", ui.legendUnanswered], ["zsa-act-is-answered", ui.legendAnswered], ["zsa-act-is-flagged", ui.legendFlagged]].forEach(function (l) {
      var li = legend.appendChild(node("li"));
      li.appendChild(node("span", "zsa-act-num zsa-act-num--sample " + l[0]));
      li.appendChild(node("span", null, l[1]));
    });
    out.push(legend);
    var groups = 0;
    function labelled(sec, h) { groups += 1; h.id = "zsa-act-rg" + groups; sec.setAttribute("aria-labelledby", h.id); }
    function group(title, list) {
      var sec = node("section", "zsa-act-review-group");
      labelled(sec, sec.appendChild(node("h2", null, title + " (" + list.length + ")")));
      if (!list.length) { sec.appendChild(node("p", "zsa-act-small", ui.reviewNone)); return sec; }
      var ul = sec.appendChild(node("ul", "zsa-act-num-list"));
      list.forEach(function (q) { ul.appendChild(node("li")).appendChild(numButton(q, function () { renderTest(S.qs.indexOf(q), "heading"); })); });
      return sec;
    }
    out.push(group(ui.reviewUnanswered, blank));
    out.push(group(ui.reviewFlagged, flagged));
    var all = node("section", "zsa-act-review-group");
    labelled(all, all.appendChild(node("h2", null, ui.reviewAll)));
    var allList = null;
    S.items.forEach(function (it, pi) {
      if (!S.solo) all.appendChild(node("h3", null, fill(ui.passageLabel, {roman: ROMAN[pi], type: it.p.type})));
      var ul = S.solo && allList ? allList : (allList = all.appendChild(node("ul", "zsa-act-num-list")));
      it.qs.forEach(function (q) { ul.appendChild(node("li")).appendChild(numButton(q, function () { renderTest(S.qs.indexOf(q), "heading"); })); });
    });
    out.push(all);
    var confirmBox = node("div");
    var row = node("div", "zsa-act-nav");
    row.appendChild(button(ui.returnToQuestions, "", function () { renderTest(S.cur, "heading"); }));
    row.appendChild(button(ui.endSection, "zsa-btn--primary", function () {
      var box = node("section", "zsa-act-confirm");
      box.setAttribute("aria-labelledby", "zsa-act-confirm-title");
      var h = box.appendChild(heading("h2", ui.endTitle));
      h.id = "zsa-act-confirm-title";
      box.appendChild(node("p", null, ui.endText));
      if (blank.length) box.appendChild(node("p", null, fill(ui.endBlank, {count: blank.length, questions: blank.length > 1 ? "questions" : "question"})));
      var r = box.appendChild(node("div", "zsa-act-row"));
      r.appendChild(button(ui.endNo, "", function () { confirmBox.replaceChildren(); h1.focus(); }));
      r.appendChild(button(ui.endYes, "zsa-btn--primary", function () { endSection(false); }));
      confirmBox.replaceChildren(box);
      h.focus();
    }));
    out.push(row);
    out.push(confirmBox);
    show(out, h1);
  }
  // ----- Answer view: after the section, any question opens read-only with its passage (and the student's highlights).
  function openQuestion(i, focus) { if (S.ended) renderAnswer(i, focus); else renderTest(i, focus); }
  // Math (solo) shows the question alone, full width; the other sections put the passage beside it.
  function placePanes(q, pane) {
    var split = app.querySelector(".zsa-act-split");
    if (!split) {
      split = node("div", "zsa-act-split" + (S.solo ? " zsa-act-split--solo" : ""));
      if (!S.solo) split.appendChild(S.pwrap);
      app.replaceChildren(split);
    }
    // Math has no passage title, so the page heading is for screen readers only.
    if (S.solo) { split.replaceChildren(node("h1", "zsa-sr-only", fill(ui.soloHeading, {name: D.name})), pane); return; }
    var art = passagePane(q.pi);
    if (S.pwrap.firstChild !== art) S.pwrap.replaceChild(art, S.pwrap.firstChild);
    if (split.children[1]) split.replaceChild(pane, split.children[1]); else split.appendChild(pane);
  }
  // English: mark the current question's underlined part (or boxed number) and, beside the question, scroll the
  // passage pane so it shows. On narrow screens the page scrolls instead, so the pane is left alone.
  function markCurrent(q, narrow) {
    var art = S.panes[q.pi], target = null;
    if (!art) return;
    [].slice.call(art.querySelectorAll("[data-q]")).forEach(function (el) {
      var on = Number(el.getAttribute("data-q")) === q.n;
      el.classList.toggle("zsa-act-u--current", on);
      if (on) target = el;
    });
    if (!target || narrow) return;
    var r = target.getBoundingClientRect(), a = art.getBoundingClientRect();
    if (r.top < a.top + 8 || r.bottom > a.bottom - 8) art.scrollTop += r.top - a.top - a.height / 3;
  }
  function answerPane(q) {
    var L = letters(q.n), mine = S.answers[q.n], ok = mine === q.answer;
    var pane = node("section", "zsa-act-qpane zsa-act-apane");
    pane.setAttribute("aria-labelledby", "zsa-act-qtitle");
    var head = pane.appendChild(node("div", "zsa-act-qhead"));
    var h = head.appendChild(heading("h2", fill(ui.question, {n: q.n})));
    h.id = "zsa-act-qtitle";
    h.appendChild(node("span", "zsa-sr-only", fill(ui.ofTotal, {total: S.total})));
    var tag = head.appendChild(node("span", "zsa-act-tag " + (ok ? "zsa-act-ok" : "zsa-act-no"), ok ? ui.tagCorrect : mine === undefined ? ui.tagBlank : ui.tagMissed));
    void tag;
    pane.appendChild(rich(node("p", "zsa-act-q-stem"), stemOf(q)));
    if (q.figure) renderBody([q.figure]).forEach(function (el) { pane.appendChild(el); });
    var list = pane.appendChild(node("ul", "zsa-act-alist"));
    list.setAttribute("aria-label", ui.choicesLabel);
    q.choices.forEach(function (c, i) {
      var li = list.appendChild(node("li", "zsa-act-achoice" + (i === q.answer ? " zsa-act-is-key" : "") + (i === mine && !ok ? " zsa-act-is-wrong" : "")));
      li.appendChild(node("span", "zsa-act-letter", L[i])).setAttribute("aria-hidden", "true");
      var body = li.appendChild(node("span"));
      body.appendChild(node("span", "zsa-sr-only", L[i] + ". "));
      rich(body, c);
      var marks = [];
      if (i === mine) marks.push(ui.yourAnswer);
      if (i === q.answer) marks.push(ui.correctAnswer);
      if (marks.length) li.appendChild(node("span", "zsa-act-badges", marks.join(" · ")));
    });
    if (mine === undefined) pane.appendChild(node("p", "zsa-act-small", ui.noAnswer));
    var ex = pane.appendChild(node("div", "zsa-act-explain"));
    ex.appendChild(node("h3", null, ui.explanation));
    ex.appendChild(rich(node("p"), q.explanation));
    ex.appendChild(node("p", "zsa-act-small", fill(ui.skillLine, {skill: SKILLS[q.skill].name})));
    return {pane: pane, heading: h};
  }
  function renderAnswer(i, focus) {
    var prevPi = S.screen === "answers" ? S.qs[S.cur].pi : -1;
    S.cur = i;
    S.screen = "answers";
    var q = S.qs[i];
    var built = answerPane(q);
    placePanes(q, built.pane);
    S.label.textContent = fill(S.solo ? ui.answersLabelSolo : ui.answersLabel, {section: D.name, n: q.pi + 1, total: S.items.length});
    updateNav();
    var narrow = window.matchMedia("(max-width: 900px)").matches;
    markCurrent(q, narrow);
    if (narrow) {
      if (q.pi !== prevPi) window.scrollTo(0, 0); else built.pane.scrollIntoView({block: "start"});
    } else window.scrollTo(0, 0);
    if (focus === "heading") built.heading.focus();
    else live.textContent = fill(ui.announce, {n: q.n, total: S.total});
  }
  function openAnswers(i) {
    testbar.replaceChildren();
    S.label = testbar.appendChild(node("p", "zsa-act-bar-label"));
    testbar.appendChild(button(ui.backToReport, "zsa-act-bar-btn", closeAnswers));
    testbar.hidden = false;
    S.reader.setAttribute("hidden", "");
    root.classList.add("zsa-act--testing", "zsa-act--answers");
    root.classList.remove("zsa-act--review");
    bottom.hidden = false;
    app.replaceChildren();
    renderAnswer(i, "heading");
  }
  function closeAnswers() {
    var n = S.qs[S.cur].n;
    leaveTest();
    S.screen = "report";
    results(n);
  }
  function endSection(timeUp) {
    if (S.ended) return;
    S.elapsed = S.limit && timeUp ? S.limit : elapsed();
    S.t0 = null;
    S.ended = true;
    S.timeUp = timeUp;
    leaveTest();
    if (S.full && FULL) nextInFull(timeUp);
    else {
      save(S, attemptOf(S));
      progressChanged(true);
      results();
    }
  }

  function scaleSvg(lo, hi, est) {
    // Percentage x positions keep the text its real size at any width.
    function pos(v) { return ((v - 1) / 35 * 100).toFixed(2) + "%"; }
    function anchor(v) { return v < 5 ? "start" : v > 32 ? "end" : "middle"; }
    var s = svg("svg", {width: "100%", height: 96, "class": "zsa-act-scale", "aria-hidden": "true", focusable: "false"});
    svg("rect", {x: 0, y: 42, width: "100%", height: 12, rx: 6, "class": "zsa-act-scale-bar"}, s);
    if (hi > lo) svg("rect", {x: pos(lo), y: 38, width: ((hi - lo) / 35 * 100).toFixed(2) + "%", height: 20, rx: 10, "class": "zsa-act-scale-range"}, s);
    else svg("circle", {cx: pos(est), cy: 48, r: 10, "class": "zsa-act-scale-range"}, s);
    svg("text", {x: pos(est), y: 26, "text-anchor": anchor(est), "font-size": 14, "font-weight": 700}, s).textContent = fill(ui.scaleYou, {est: est});
    // The lower of the two marks gets its label on the left, the higher on the right, so they never overlap.
    var avgLeft = C.natAvg <= C.benchmark;
    [[C.natAvg, ui.scaleAvg, avgLeft ? "end" : "start"], [C.benchmark, ui.scaleBenchmark, avgLeft ? "start" : "end"]].forEach(function (m) {
      svg("line", {x1: pos(m[0]), x2: pos(m[0]), y1: 32, y2: 64, "class": "zsa-act-scale-mark"}, s);
      svg("text", {x: pos(m[0]), y: 82, "text-anchor": m[2], "font-size": 13, "class": "zsa-act-muted"}, s)
        .textContent = fill(m[1], {avg: C.natAvg, benchmark: C.benchmark});
    });
    svg("text", {x: 0, y: 96, "font-size": 12, "class": "zsa-act-muted"}, s).textContent = "1";
    svg("text", {x: "100%", y: 96, "text-anchor": "end", "font-size": 12, "class": "zsa-act-muted"}, s).textContent = "36";
    return s;
  }
  function meter(p) {
    var s = svg("svg", {width: "100%", height: 12, "class": "zsa-act-meter", "aria-hidden": "true", focusable: "false"});
    svg("rect", {x: 0, y: 0, width: "100%", height: 12, rx: 6, "class": "zsa-act-meter-bg"}, s);
    if (p > 0) svg("rect", {x: 0, y: 0, width: Math.round(p * 100) + "%", height: 12, rx: 6, "class": p < 0.6 ? "zsa-act-meter-low" : "zsa-act-meter-fill"}, s);
    return s;
  }
  function tipCard(title, list) {
    var card = node("div", "zsa-act-tip");
    card.appendChild(node("h3", null, title));
    var ul = card.appendChild(node("ul"));
    list.forEach(function (t) { ul.appendChild(node("li", null, t)); });
    return card;
  }
  var sectionCount = 0;
  function section(title) {
    var sec = node("section", "zsa-act-section");
    sectionCount += 1;
    sec.appendChild(node("h2", null, title)).id = "zsa-act-sec" + sectionCount;
    sec.setAttribute("aria-labelledby", "zsa-act-sec" + sectionCount);
    return sec;
  }

  // The estimated scale score for a finished section: one score for a full section, a range for mixed practice.
  function estimate(st) {
    var c = cfg.sections[st.key];
    var right = st.qs.filter(function (q) { return st.answers[q.n] === q.answer; }).length, pct = right / st.qs.length;
    var raw = Math.round(pct * c.count), spread = Math.round(c.count * cfg.rangeShare), est = c.conv[raw];
    return {right: right, pct: pct, est: est, lo: c.conv[Math.max(0, raw - spread)], hi: c.conv[Math.min(c.count, raw + spread)], pr: c.rank ? c.rank[est] || 1 : null};
  }
  // The Illinois state ACT performance level (ISBE) of a Science scale score, as the words shown on the page.
  function illinoisLevel(C, score) {
    return score >= C.illinois.above ? ui.illinoisAbove : score >= C.illinois.proficient ? ui.illinoisProf : ui.illinoisBelow;
  }

  function aOrAn(n) { return /^(8|11|18)$/.test(String(n)) ? "An" : "A"; }
  function compare(v, avg) { return v > avg + 0.5 ? ui.above : v < avg - 0.5 ? ui.below : ui.about; }

  // focusN: after the answer view, focus that question's button in the review list instead of the heading.
  function results(focusN) {
    var secs = S.elapsed;
    var all = S.qs;
    var e = estimate(S), right = e.right, pct = e.pct;
    var by = {};
    all.forEach(function (q) {
      by[q.skill] = by[q.skill] || {r: 0, t: 0};
      by[q.skill].t += 1;
      if (S.answers[q.n] === q.answer) by[q.skill].r += 1;
    });
    var skillRows = Object.keys(SKILLS).filter(function (k) { return by[k]; }).map(function (k) { return {k: k, r: by[k].r, t: by[k].t, p: by[k].r / by[k].t}; });
    var weak = skillRows.filter(function (s) { return s.p < 1; }).sort(function (a, b) { return a.p - b.p || b.t - a.t; }).slice(0, 2);
    var paceSecs = Math.round(all.length * C.minutes * 60 / C.count);

    var out = [];
    var h1 = heading("h1", ui.reportTitle);
    out.push(h1);
    if (S.timeUp) out.push(node("p", "zsa-act-notice", ui.timeUp));
    if (S.save) out.push(saveBox(S));
    var top = node("div", "zsa-act-res-top");
    out.push(top);
    var card = top.appendChild(node("div", "zsa-act-score-card"));
    var big = card.appendChild(node("p", "zsa-act-big"));
    big.appendChild(document.createTextNode(String(right)));
    big.appendChild(node("small", null, " / " + all.length));
    card.appendChild(node("p")).appendChild(node("strong", null, fill(ui.correct, {pct: Math.round(pct * 100)})));
    card.appendChild(node("p", "zsa-act-small", fill(ui.timeUsed, {time: fmt(secs), pace: secs <= paceSecs ? ui.onPace : ui.slowPace, paceTime: fmt(paceSecs), count: all.length})));

    var box = top.appendChild(node("div", "zsa-act-scale-box"));
    var ctx = {avg: C.natAvg, benchmark: C.benchmark, name: D.name, count: all.length};
    // Practice: no estimate. Mixed practice (15 or more questions): a range. Full section: one score.
    var single = S.mode === "full", ranged = S.mode === "mixed" && all.length >= cfg.minForEstimate;
    if (single || ranged) {
      var est = e.est, lo = single ? est : e.lo, hi = single ? est : e.hi;
      var tctx = {cmp: compare(est, C.natAvg), avg: C.natAvg, est: est, a: aOrAn(est), pr: e.pr + ordinal(e.pr), prNum: e.pr};
      box.appendChild(node("h2", null, fill(single ? ui.estimateSingleTitle : ui.estimateTitle, {name: D.name, est: est, lo: lo, hi: hi})));
      var txt = rich(node("p"), fill(single ? ui.estimateSingleText : ui.estimateText, tctx) + (e.pr ? fill(single ? ui.rankSingleText : ui.rankText, tctx) : ""));
      txt.appendChild(document.createTextNode(" " + fill(est >= C.benchmark ? ui.meetsBenchmark : ui.benchmarkIs, ctx)));
      box.appendChild(txt);
      if (C.illinois) {
        var il = C.illinois, ilLo = illinoisLevel(C, lo), ilHi = illinoisLevel(C, hi);
        var ilText = fill(ui.illinoisNote, {proficient: il.proficient, proficientTop: il.above - 1, above: il.above}) + " " +
          (single ? fill(ui.illinoisYour, {est: est, level: ilLo}) : ilLo === ilHi ? fill(ui.illinoisYourRange, {lo: lo, hi: hi, level: ilLo}) : fill(ui.illinoisYourSpan, {lo: lo, hi: hi, levelLo: ilLo, levelHi: ilHi}));
        box.appendChild(node("p", null, ilText));
      }
      box.appendChild(scaleSvg(lo, hi, est));
      var ranks = C.rank ? fill(single ? ui.ranksFull : ui.ranksMixed, {rankYear: cfg.rankYear}) : "";
      box.appendChild(node("p", "zsa-act-small", fill(single ? ui.disclaimerFull : ui.disclaimer, {ranks: ranks, full: C.count, count: all.length})));
    } else {
      box.appendChild(node("h2", null, ui.compareTitle));
      box.appendChild(node("p", null, fill(ui.compareText, ctx)));
      box.appendChild(node("p", "zsa-act-small", ui.compareMore));
    }

    var sk = section(ui.bySkill);
    var list = sk.appendChild(node("ul", "zsa-act-skills"));
    skillRows.forEach(function (s) {
      var li = list.appendChild(node("li", "zsa-act-skill"));
      li.appendChild(node("span", null, SKILLS[s.k].name));
      li.appendChild(meter(s.p));
      li.appendChild(node("span", "zsa-act-val", s.r + " / " + s.t));
    });
    out.push(sk);

    var tips = section(weak.length ? ui.workOn : ui.keepSharp);
    var grid = tips.appendChild(node("div", "zsa-act-tips"));
    (weak.length ? weak.map(function (w) { return tipCard(SKILLS[w.k].name, SKILLS[w.k].tips); }) : [tipCard(ui.allRight, ui.allRightTips)])
      .forEach(function (c) { grid.appendChild(c); });
    grid.appendChild(tipCard(ui.habits, ui.habitsTips));
    out.push(tips);

    var rv = section(ui.reviewTitle);
    var rl = rv.appendChild(node("ol", "zsa-act-review"));
    all.forEach(function (q) {
      var L = letters(q.n), mine = S.answers[q.n], ok = mine === q.answer;
      var li = rl.appendChild(node("li", "zsa-act-rv " + (ok ? "zsa-act-ok" : "zsa-act-no")));
      li.appendChild(node("span", "zsa-act-tag", (ok ? ui.tagCorrect : mine === undefined ? ui.tagBlank : ui.tagMissed) + " · " + SKILLS[q.skill].name));
      var stem = li.appendChild(node("p"));
      stem.appendChild(node("strong", null, q.n + ". "));
      rich(stem, stemOf(q));
      if (q.orig !== undefined) {
        var orig = li.appendChild(node("p"));
        orig.appendChild(document.createTextNode(ui.underlined + " "));
        rich(orig.appendChild(node("u")), q.orig);
      }
      var ans = li.appendChild(node("p"));
      if (!ok) ans.appendChild(document.createTextNode((mine === undefined ? ui.noAnswer : fill(ui.youChose, {letter: L[mine]})) + " "));
      ans.appendChild(document.createTextNode(ui.answerIs + " "));
      ans.appendChild(node("strong", null, L[q.answer]));
      ans.appendChild(document.createTextNode(", "));
      rich(ans, q.choices[q.answer]);
      li.appendChild(rich(node("p", "zsa-act-small"), q.explanation));
      var open = li.appendChild(button("", "zsa-act-open", function () { openAnswers(S.qs.indexOf(q)); }));
      open.appendChild(node("span", null, ui.openInTest));
      open.appendChild(node("span", "zsa-sr-only", fill(ui.openInTestSr, {n: q.n})));
      open.setAttribute("data-n", q.n);
    });
    out.push(rv);

    var nav = node("div", "zsa-act-nav");
    if (S.full) {
      var key = S.key;
      nav.appendChild(button(ui.home, "", function () { home(true); }));
      nav.appendChild(button(ui.backToFull, "zsa-btn--primary", function () { S = null; fullReport(key); }));
    } else {
      nav.appendChild(button(ui.home, "", function () { intro(K, true); }));
      nav.appendChild(button(ui.again, "zsa-btn--primary", function () { startMode(S.mode); }));
    }
    out.push(nav);
    show(out, h1);
    var back = focusN && app.querySelector('[data-n="' + focusN + '"]');
    if (back) { back.scrollIntoView({block: "center"}); back.focus(); }
  }

  // ---------- The full ACT: English, Math, a break, Reading, then Science if chosen ----------
  function startFull(withScience) { withBanks(cfg.order, function () { startFullNow(withScience); }); }
  function startFullNow(withScience) {
    if (!CODE && !SKIP && codesOn) { withCode(function () { startFull(withScience); }); return; }
    var keys = cfg.order.filter(function (k) { return k !== "science" || withScience; }), sets = {};
    keys.forEach(function (k) { sets[k] = fullSet(k); });
    // A bank that could not load (or cannot make a full section): back home, which then says so.
    if (!keys.every(function (k) { return sets[k]; })) { home(true); return; }
    FULL = {keys: keys, sets: sets, i: 0, done: [], note: null, withScience: withScience};
    useSection(keys[0]);
    setHash("");
    start(sets[K], "full");
  }
  // After each section: straight on to the next section's directions, or the break, or the score report.
  function nextInFull(timeUp) {
    FULL.done.push(S);
    save(S, attemptOf(S));
    FULL.note = fill(timeUp ? ui.sectionDoneTime : ui.sectionDone, {name: D.name});
    var finished = FULL.keys[FULL.i];
    S = null;
    FULL.over = FULL.i + 1 >= FULL.keys.length;
    FULL.onBreak = !FULL.over && finished === cfg.breakAfter;
    progressChanged(true);
    if (FULL.over) { fullReport(); return; }
    if (finished === cfg.breakAfter) { breakScreen(); return; }
    FULL.i += 1;
    useSection(FULL.keys[FULL.i]);
    start(FULL.sets[K], "full");
  }
  function breakScreen() {
    stopClock();
    var end = Date.now() + cfg.breakMinutes * 60000;
    var box = node("section", "zsa-act-dir-screen");
    box.appendChild(node("p", "zsa-eyebrow", ui.fullTitle));
    box.appendChild(node("p", "zsa-act-notice", FULL.note));
    var h1 = box.appendChild(heading("h1", ui.breakTitle));
    box.appendChild(node("p", null, ui.breakText));
    var clockBox = box.appendChild(node("p", "zsa-act-break"));
    clockBox.setAttribute("role", "timer");
    clockBox.appendChild(node("span", null, ui.breakLeft + " "));
    var time = clockBox.appendChild(node("b", "zsa-act-time"));
    function go() {
      stopClock();
      FULL.onBreak = false;
      FULL.note = null;
      FULL.i += 1;
      useSection(FULL.keys[FULL.i]);
      start(FULL.sets[K], "full");
    }
    function t() {
      var left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      time.textContent = fmt(left);
      if (!left) go();
    }
    box.appendChild(node("div", "zsa-act-row")).appendChild(button(ui.breakEnd, "zsa-btn--primary", go));
    t();
    timer = setInterval(t, 250);
    show([box], h1);
  }
  // focusKey: coming back from a section report, focus that section's button.
  function fullReport(focusKey) {
    stopClock();
    useHome();
    var scores = {};
    FULL.done.forEach(function (st) { scores[st.key] = {st: st, e: estimate(st)}; });
    var composite = Math.round(cfg.composite.reduce(function (n, k) { return n + scores[k].e.est; }, 0) / cfg.composite.length);
    var out = [];
    var h1 = heading("h1", ui.fullReportTitle);
    out.push(h1);
    var top = node("div", "zsa-act-res-top");
    out.push(top);
    var card = top.appendChild(node("div", "zsa-act-score-card"));
    card.appendChild(node("p", "zsa-act-kind", ui.compositeLabel));
    var big = card.appendChild(node("p", "zsa-act-big"));
    big.appendChild(document.createTextNode(String(composite)));
    big.appendChild(node("small", null, " / 36"));
    function pct(table, v) { var r = table[v] || 1; return r + ordinal(r); }
    if (scores.science) {
      var stem = Math.round((scores.math.e.est + scores.science.e.est) / 2);
      card.appendChild(node("p", "zsa-act-small", fill(ui.stemLine, {stem: stem, pr: pct(cfg.stemRank, stem)})));
    }
    var box = top.appendChild(node("div", "zsa-act-scale-box"));
    box.appendChild(rich(node("p"), fill(ui.compositeText, {cmp: compare(composite, cfg.compositeAvg), avg: cfg.compositeAvg, avgClass: cfg.avgClass,
      a: aOrAn(composite), composite: composite, pr: pct(cfg.compositeRank, composite), prNum: cfg.compositeRank[composite] || 1})));
    box.appendChild(node("p", "zsa-act-small", fill(ui.fullDisclaimer, {rankYear: cfg.rankYear})));
    if (!FULL.save) {
      var sum = function (f) { return cfg.composite.reduce(function (n, k) { return n + f(scores[k]); }, 0); };
      save(FULL, {section: "composite", mode: "fullact", questions: sum(function (x) { return x.st.qs.length; }), correct: sum(function (x) { return x.e.right; }),
        score: composite, low: null, high: null, seconds: sum(function (x) { return x.st.elapsed; })});
    }
    if (FULL.save) card.appendChild(saveBox(FULL));
    var secs = section(ui.sectionScoresTitle);
    var list = secs.appendChild(node("ul", "zsa-act-secscores"));
    var focusBtn = null;
    FULL.keys.forEach(function (k) {
      var sc = scores[k], c = cfg.sections[k], name = SECTIONS[k].name;
      var li = list.appendChild(node("li", "zsa-act-secscore"));
      var h = li.appendChild(node("h3"));
      h.appendChild(document.createTextNode(name + " "));
      h.appendChild(node("span", "zsa-act-secscore-num", String(sc.e.est)));
      li.appendChild(meter(sc.e.est / 36));
      li.appendChild(node("p", "zsa-act-small", fill(ui.sectionScoreLine, {right: sc.e.right, count: sc.st.total, pr: pct(c.rank, sc.e.est),
        bench: fill(sc.e.est >= c.benchmark ? ui.benchMet : ui.benchNotMet, {benchmark: c.benchmark}) +
          (c.illinois ? " " + fill(ui.illinoisSection, {level: illinoisLevel(c, sc.e.est)}) : "")})));
      var b = li.appendChild(button(fill(ui.seeReport, {name: name}), "zsa-act-open", function () {
        S = sc.st;
        useSection(k);
        results();
      }));
      if (k === focusKey) focusBtn = b;
    });
    out.push(secs);
    var nav = node("div", "zsa-act-nav");
    nav.appendChild(button(ui.home, "", function () { home(true); }));
    var withScience = FULL.withScience;
    nav.appendChild(button(ui.fullAgain, "zsa-btn--primary", function () { startFull(withScience); }));
    out.push(nav);
    show(out, h1);
    if (focusBtn) { focusBtn.scrollIntoView({block: "center"}); focusBtn.focus(); }
  }

  // ---------- Practice codes and history ----------
  function api(action, code, body, done, keepalive) {
    root.dispatchEvent(new CustomEvent("zsa:history", {detail: {action: action, api: cfg.history.api, code: code, body: body, done: done, keepalive: !!keepalive}}));
  }
  function forget() {
    CODE = null; PIN = null; HIST = null; SKIP = false; LOCAL = []; progressSent = null; progressDirty = false; PENDING = [];
    REV = null; HELD = null; SUPERSEDED = false; syncBox.hidden = true; syncBox.replaceChildren();
    saveGen += 1; inflight = 0; progressFailed = false; savedAt = null;
  }
  // Before a practice starts: ask once per visit for a code and PIN, unless one is in use or the student chose to
  // practice without one. A wrong code or PIN never starts the practice.
  function withCode(next) {
    if (!codesOn || CODE || SKIP) next(); else codeScreen(next, true, null);
  }
  // A line on the home and section screens: a code in use (never shown again), practice without a code, or an offer.
  function codeBar(parent, back) {
    if (!codesOn) return;
    var bar = parent.appendChild(node("div", "zsa-act-codebar"));
    var row = node("div", "zsa-act-row");
    if (CODE) {
      bar.appendChild(node("p", null, ui.codeBar));
      row.appendChild(button(ui.codeHistory, "", function () { historyScreen(back); }));
      row.appendChild(button(ui.codeStop, "", function () { forget(); back(); }));
    } else if (SKIP) {
      bar.appendChild(node("p", null, ui.codeBarSkip));
      if (LOCAL.length) row.appendChild(button(ui.codeLocal, "", function () { historyScreen(back); }));
      row.appendChild(button(ui.codeUse, "", function () { codeScreen(null, false, back); }));
    } else {
      bar.appendChild(node("p", null, ui.codeBarOff));
      row.appendChild(button(ui.codeUse, "", function () { codeScreen(null, false, back); }));
    }
    bar.appendChild(row);
  }
  function textField(parent, id, label, hint, attrs) {
    var lab = parent.appendChild(node("label", null, label));
    lab.htmlFor = id;
    var input = parent.appendChild(node("input", "zsa-act-code-input"));
    input.id = id;
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    Object.keys(attrs).forEach(function (k) { input.setAttribute(k, attrs[k]); });
    input.setAttribute("aria-describedby", id + "-hint zsa-act-code-msg");
    parent.appendChild(node("p", "zsa-act-small", hint)).id = id + "-hint";
    return input;
  }
  // prompted: asked before a practice (next starts it). Otherwise opened from the code line (back returns there).
  function codeScreen(next, prompted, back) {
    var box = node("section", "zsa-act-dir-screen zsa-act-code-screen");
    var h1 = box.appendChild(heading("h1", ui.codeTitle));
    box.appendChild(node("p", null, ui.codeIntro));
    var have = box.appendChild(node("section", "zsa-act-code-option"));
    have.setAttribute("aria-labelledby", "zsa-act-have-title");
    have.appendChild(node("h2", null, ui.codeHaveTitle)).id = "zsa-act-have-title";
    var field = have.appendChild(node("div", "zsa-act-code-field"));
    var codeIn = textField(field, "zsa-act-code-input", ui.codeLabel, ui.codeHint, {maxlength: "10", autocapitalize: "characters"});
    var pinIn = textField(field, "zsa-act-pin-input", ui.pinLabel, ui.pinHint, {maxlength: "6", inputmode: "numeric", autocapitalize: "off"});
    pinIn.classList.add("zsa-act-pin-input");
    var openBtn = field.appendChild(button(prompted ? ui.codeOpen : ui.codeOpenOnly, "zsa-btn--primary", open));
    [codeIn, pinIn].forEach(function (el) { el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); open(); } }); });
    var msg = have.appendChild(node("p", "zsa-act-code-msg"));
    msg.id = "zsa-act-code-msg";
    msg.setAttribute("role", "status");
    var need = box.appendChild(node("section", "zsa-act-code-option"));
    need.setAttribute("aria-labelledby", "zsa-act-need-title");
    need.appendChild(node("h2", null, ui.codeNewTitle)).id = "zsa-act-need-title";
    need.appendChild(node("p", null, ui.codeNewText));
    var newBtn = need.appendChild(node("div", "zsa-act-row")).appendChild(button(ui.codeNew, "", make));
    if (prompted) {
      var skip = box.appendChild(node("section", "zsa-act-code-option"));
      skip.setAttribute("aria-labelledby", "zsa-act-skip-title");
      skip.appendChild(node("h2", null, ui.codeSkipTitle)).id = "zsa-act-skip-title";
      skip.appendChild(node("p", "zsa-act-notice", ui.codeSkipText));
      skip.appendChild(node("div", "zsa-act-row")).appendChild(button(ui.codeSkip, "", function () { SKIP = true; next(); }));
    } else box.appendChild(node("div", "zsa-act-row zsa-act-homerow")).appendChild(button(ui.back, "", back));
    function busy(on, text) { openBtn.disabled = on; newBtn.disabled = on; msg.textContent = text || ""; }
    function invalid(el, text) {
      msg.textContent = text;
      el.setAttribute("aria-invalid", "true");
      el.focus();
    }
    function fail(err) {
      busy(false, err.status === 403 ? ui.codeNotFound : err.status === 429 ? ui.codeBusy : ui.codeDown);
      if (err.status === 403) { codeIn.setAttribute("aria-invalid", "true"); pinIn.setAttribute("aria-invalid", "true"); }
    }
    function open() {
      var code = codeIn.value.toUpperCase().replace(/[\s-]+/g, ""), pin = pinIn.value.replace(/\s+/g, "");
      codeIn.removeAttribute("aria-invalid");
      pinIn.removeAttribute("aria-invalid");
      if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) { invalid(codeIn, ui.codeBadFormat); return; }
      if (!/^\d{4}$/.test(pin)) { invalid(pinIn, ui.pinBadFormat); return; }
      busy(true, ui.codeChecking);
      api("open", code, {pin: pin}, function (err, res) {
        if (!app.contains(box)) return;
        if (err) { fail(err); return; }
        CODE = res.code; PIN = pin; HIST = res; SKIP = false; LOCAL = [];
        REV = typeof res.rev === "number" ? res.rev : null;
        SUPERSEDED = false;
        savedAt = res.progress && res.progress.saved || null;
        var then = prompted ? next : function () { historyScreen(back); };
        HELD = res.progress && (res.progress.section || res.progress.full) ? res.progress : null;
        sendPending(res.progress);
        if (!HELD) { then(); return; }
        // Saved progress is checked against the banks it uses. A bank that did not download is not the same as a
        // question that is no longer in a bank: the saved practice stays, and the student chooses to try again or
        // to start over.
        function decide() {
          if (!app.contains(box)) return;
          if (resumable(HELD)) resumeScreen(HELD, then);
          else if (bankKeys(HELD).some(function (k) { return bankFailed[k]; })) resumeFailedScreen(HELD, then);
          else { HELD = null; then(); }
        }
        withBanks(bankKeys(HELD), decide);
      });
    }
    function make() {
      busy(true, ui.codeMaking);
      api("new", null, null, function (err, res) {
        if (!app.contains(box)) return;
        if (err) { fail(err); return; }
        CODE = res.code; PIN = res.pin; HIST = {code: res.code, attempts: []}; SKIP = false; LOCAL = [];
        REV = typeof res.rev === "number" ? res.rev : 0; HELD = null; SUPERSEDED = false; savedAt = null;
        newCodeScreen(res.code, res.pin, prompted ? next : back);
      });
    }
    show([box], h1);
  }
  // The only time a code and PIN are shown. Afterward the page keeps them only in memory to save scores.
  function newCodeScreen(code, pin, next) {
    var box = node("section", "zsa-act-dir-screen zsa-act-code-screen");
    var h1 = box.appendChild(heading("h1", ui.codeNewHeading));
    box.appendChild(node("p", "zsa-act-notice zsa-act-code-warning", ui.codeNewWarning));
    var dl = box.appendChild(node("dl", "zsa-act-code-card"));
    [[ui.codeShown, code], [ui.pinShown, pin]].forEach(function (pair) {
      var row = dl.appendChild(node("div"));
      row.appendChild(node("dt", null, pair[0]));
      var dd = row.appendChild(node("dd", "zsa-act-code-big"));
      dd.appendChild(node("span", null, pair[1])).setAttribute("aria-hidden", "true");
      dd.appendChild(node("span", "zsa-sr-only", pair[1].split("").join(" ")));
    });
    box.appendChild(node("p", null, ui.codeNewText2));
    box.appendChild(node("div", "zsa-act-row")).appendChild(button(ui.codeContinue, "zsa-btn--primary", next));
    show([box], h1);
  }
  // What one finished section saves: no names, only the section, the kind of practice, the counts and the estimate.
  function attemptOf(st) {
    var e = estimate(st), single = st.mode === "full", ranged = st.mode === "mixed" && st.qs.length >= cfg.minForEstimate;
    return {section: st.key, mode: st.full ? "fullact" : st.mode, questions: st.qs.length, correct: e.right,
      score: single ? e.est : null, low: ranged ? e.lo : null, high: ranged ? e.hi : null, seconds: st.elapsed};
  }
  // rec is a finished section (or the full ACT, for its composite); rec.save holds the state shown in its report.
  // Without a code, the score goes only into this visit's list, which is gone when the window closes.
  // creds: the code and PIN to save under (a retry reuses the ones from the first try).
  function save(rec, attempt, creds) {
    if (!codesOn) return;
    creds = creds || (CODE ? {code: CODE, pin: PIN} : null);
    if (!creds) {
      if (!SKIP) return;
      LOCAL.push(Object.assign({date: new Date().toISOString()}, attempt));
      rec.save = {state: "local", attempt: attempt};
      paintSave(rec);
      return;
    }
    // The result keeps one id through retries, so the plugin records it once even if a save went through but its answer
    // was lost. Until the save is confirmed, the result also rides in the saved progress (pending), so closing the page
    // after a failed save does not lose it: the next time the code is opened, it is sent again.
    var id = rec.save && rec.save.id && rec.save.code === creds.code ? rec.save.id : newId();
    rec.save = {state: "saving", attempt: attempt, code: creds.code, pin: creds.pin, id: id};
    paintSave(rec);
    if (creds.code === CODE && !PENDING.some(function (p) { return p.id === id; })) { PENDING.push({id: id, attempt: attempt}); progressChanged(true); }
    api("save", rec.save.code, Object.assign({pin: rec.save.pin, id: id}, attempt), function (err) {
      rec.save.state = err ? "error" : "saved";
      if (!err && HIST && HIST.code === rec.save.code) HIST.attempts.push(Object.assign({date: new Date().toISOString()}, attempt));
      if (!err || err.status === 400 || err.status === 409) settle(id, rec.save.code);
      paintSave(rec);
    });
  }
  // A random id for a finished result or a page load (letters and digits).
  function newId() {
    var bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  // A pending result is done with once its save is confirmed, or refused for good (400, or 409: the code is full):
  // it leaves the saved progress.
  function settle(id, code) {
    if (code !== CODE) return;
    var before = PENDING.length;
    PENDING = PENDING.filter(function (p) { return p.id !== id; });
    if (PENDING.length !== before) progressChanged(true);
  }
  // Results left pending in the saved progress (a save that failed before the page was closed): sent again, quietly,
  // once the code is open. The plugin records each id once, so one that did save is not counted twice.
  function sendPending(progress) {
    var code = CODE;
    (progress && Array.isArray(progress.pending) ? progress.pending : []).forEach(function (p) {
      if (!p || typeof p.id !== "string" || !p.attempt || PENDING.some(function (q) { return q.id === p.id; })) return;
      PENDING.push({id: p.id, attempt: p.attempt});
      api("save", code, Object.assign({pin: PIN, id: p.id}, p.attempt), function (err) {
        if (CODE !== code) return;
        if (!err && HIST && HIST.code === code) HIST.attempts.push(Object.assign({date: new Date().toISOString()}, p.attempt));
        if (!err || err.status === 400 || err.status === 409) settle(p.id, code);
      });
    });
  }
  function saveBox(rec) {
    var box = node("p", "zsa-act-save");
    box.setAttribute("role", "status");
    rec.saveBox = box;
    paintSave(rec);
    return box;
  }
  function paintSave(rec) {
    var b = rec.saveBox, st = rec.save;
    if (!b || !st) return;
    b.replaceChildren();
    b.classList.toggle("zsa-act-save--error", st.state === "error" || st.state === "local");
    if (st.state === "saving") b.textContent = ui.saving;
    else if (st.state === "saved") b.textContent = ui.saved;
    else if (st.state === "local") b.textContent = ui.savedLocal;
    else {
      b.appendChild(document.createTextNode(ui.saveFailed + " "));
      b.appendChild(button(ui.saveRetry, "zsa-act-open", function () { save(rec, st.attempt, {code: st.code, pin: st.pin}); }));
    }
  }
  // ---------- Picking up an unfinished practice ----------
  // With a code in use, the practice in progress is saved to the plugin: at most every 30 seconds while something
  // changes (and at least once a minute while the clock runs), and at once when a section begins or ends or the page is
  // hidden or closed. It holds only passage and question ids, answers, flags, the question on screen and the time used;
  // a full ACT also keeps its finished sections. Logging in with the code and PIN later offers to pick it up. Tools
  // (highlights, crossed-out and hidden choices) are not saved.
  // Each save carries this page load's random session id and a rising seq, so the plugin applies them in order: a
  // save that arrives late cannot replace a newer one or undo a clear.
  var PROGRESS_EVERY = 30000, progressDirty = false, progressTimer = null, progressLast = 0, progressSent = null;
  var SESSION = newId(), progressSeq = 0, PENDING = [];
  // Whether the saved progress is up to date, for the leave dialog: saves under way (inflight), whether the last
  // one failed, and when the plugin last confirmed one. saveGen drops answers that arrive after the code is closed.
  var inflight = 0, progressFailed = false, savedAt = null, saveGen = 0, saveWatch = null;
  function saveStatus() {
    if (SUPERSEDED) return "superseded";
    if (inflight > 0) return "saving";
    if (progressFailed) return "failed";
    return progressDirty ? "saving" : "saved";
  }
  function saveChanged() { if (saveWatch) saveWatch(); }
  // Another tab or window saved after the last save this page saw. This page stops saving, and says so, so it cannot
  // bring back a section the other one finished or undo what it cleared.
  function superseded() {
    if (SUPERSEDED) return;
    SUPERSEDED = true;
    if (progressTimer) { clearTimeout(progressTimer); progressTimer = null; }
    syncBox.replaceChildren();
    var box = node("div", "zsa-act-notice");
    box.appendChild(node("p", null, ui.supersededText));
    box.appendChild(button(ui.supersededKeep, "", function () {
      SUPERSEDED = false;
      syncBox.hidden = true;
      syncBox.replaceChildren();
      progressDirty = true;
      progressSent = null;
      sendProgress(false);
      saveChanged();
    }));
    syncBox.appendChild(box);
    syncBox.hidden = false;
    saveChanged();
  }
  function progressChanged(now) {
    if (!codesOn || !CODE || SUPERSEDED) return;
    progressDirty = true;
    if (progressTimer && !now) return;
    if (progressTimer) clearTimeout(progressTimer);
    progressTimer = setTimeout(function () { progressTimer = null; sendProgress(false); }, now ? 0 : Math.max(0, PROGRESS_EVERY - (Date.now() - progressLast)));
  }
  function sendProgress(keepalive) {
    if (progressTimer) { clearTimeout(progressTimer); progressTimer = null; }
    if (!progressDirty || !CODE || SUPERSEDED) return;
    progressDirty = false;
    var snap = snapshot(), text = JSON.stringify(snap), code = CODE, gen = saveGen;
    if (text === progressSent) return;
    progressLast = Date.now();
    progressSent = text;
    inflight += 1;
    progressFailed = false;
    var body = {pin: PIN, progress: snap, session: SESSION, seq: ++progressSeq};
    if (REV !== null) body.rev = REV;
    api("progress", code, body, function (err, res) {
      if (gen !== saveGen) return;
      inflight -= 1;
      if (err) {
        // A failed save is tried again with the next change.
        progressFailed = true;
        if (CODE === code && progressSent === text) { progressSent = null; progressDirty = true; }
      } else if (res) {
        if (typeof res.rev === "number" && (REV === null || res.rev > REV)) REV = res.rev;
        if (res.superseded) { progressSent = null; superseded(); return; }
        // Not applied because an older save of this page arrived after a newer one: nothing to do.
        if (res.saved !== false || !res.stale) savedAt = new Date().toISOString();
      }
      saveChanged();
    }, keepalive);
  }
  // Hiding or closing the page always saves, so the time used is current too. wait: the page stays open, so the
  // answer can be reported (a request meant to outlive the page cannot).
  function flushProgress(wait) {
    if (CODE && S && S.begun && !S.ended) progressDirty = true;
    sendProgress(wait !== true);
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flushProgress(); });
  // An event listener is called with the event, which must not be taken for wait: the page is going away.
  window.addEventListener("pagehide", function () { flushProgress(); });
  // ---------- Leaving partway through ----------
  // The logo goes to zornscience.org. Partway through a practice it asks first, in the page's own dialog: with a code
  // the progress is saved (now) and can be picked up later; without one, the answers are lost.
  var logoLink = root.querySelector(".zsa-act-logo-link"), leaving = false;
  function savedWhen() {
    return savedAt ? new Date(savedAt).toLocaleString(undefined, {month: "short", day: "numeric", hour: "numeric", minute: "2-digit"}) : "";
  }
  if (logoLink) logoLink.addEventListener("click", function (event) {
    if (leaving || !snapshot(true)) return;
    event.preventDefault();
    dialog.replaceChildren();
    dialog.appendChild(node("h2", null, ui.leaveTitle)).id = "zsa-act-dialog-title";
    var msg = dialog.appendChild(node("p"));
    msg.setAttribute("role", "status");
    var row = dialog.appendChild(node("div", "zsa-act-row"));
    var stay = row.appendChild(button(ui.leaveStay, "zsa-btn--primary", function () { dialog.close(); }));
    var retry = row.appendChild(button(ui.leaveRetry, "", function () { flushProgress(true); paint(); }));
    var go = row.appendChild(button(ui.leaveGo, "", function () {
      flushProgress();
      leaving = true;
      dialog.close();
      logoLink.click();
    }));
    // With a code, the words follow what the plugin has confirmed: saved, being saved, or not saved.
    function paint() {
      var st = CODE ? saveStatus() : "none";
      msg.textContent = st === "none" ? ui.leaveLost : st === "saved" ? ui.leaveSaved : st === "saving" ? ui.leaveSaving :
        st === "superseded" ? ui.leaveSuperseded : savedAt ? fill(ui.leaveFailed, {when: savedWhen()}) : ui.leaveFailedNone;
      retry.hidden = st !== "failed";
      go.disabled = st === "saving";
      go.textContent = st === "failed" || st === "superseded" ? ui.leaveAnyway : ui.leaveGo;
    }
    saveWatch = paint;
    paint();
    if (CODE && !SUPERSEDED) { flushProgress(true); paint(); }
    dialog.addEventListener("close", function () { saveWatch = null; if (!leaving) logoLink.focus(); }, {once: true});
    dialog.showModal();
    stay.focus();
  });
  function snapOf(st) {
    return {key: st.key, mode: st.mode, units: st.items.map(function (it) { return it.p.id; }), answers: st.answers,
      flags: Object.keys(st.flags).filter(function (n) { return st.flags[n]; }).map(Number), cur: st.cur,
      elapsed: st === S && !st.ended ? elapsed() : st.elapsed, warned: !!st.warned, timeUp: !!st.timeUp};
  }
  // What to save now: the section under way, or the full ACT with its finished sections and the next one; null when
  // nothing is in progress (which clears the saved progress).
  function snapshot(own) {
    var current = S && S.begun && !S.ended ? snapOf(S) : null;
    if (FULL && !FULL.over) {
      var sets = {};
      FULL.keys.forEach(function (k) { sets[k] = FULL.sets[k].map(function (p) { return p.id; }); });
      return withPending({v: 1, full: {keys: FULL.keys, withScience: !!FULL.withScience, sets: sets, done: FULL.done.map(snapOf),
        next: S ? FULL.i : FULL.i + 1, section: current}});
    }
    // A saved practice not yet picked up or started over (HELD) is sent back as it is, so saving the results that
    // were waiting never clears it.
    return withPending(current ? {v: 1, section: current} : own || !HELD ? null : HELD.full ? {v: 1, full: HELD.full} : {v: 1, section: HELD.section});
  }
  // Finished results whose save is not yet confirmed go along with whatever else is saved.
  function withPending(snap) {
    if (!PENDING.length) return snap;
    snap = snap || {v: 1};
    snap.pending = PENDING.map(function (p) { return {id: p.id, attempt: p.attempt}; });
    return snap;
  }
  function unitsOf(key, ids) {
    if (!Object.prototype.hasOwnProperty.call(SECTIONS, key) || !Array.isArray(ids) || !ids.length) return null;
    var list = ids.map(function (id) { return (UNITS[key] || []).filter(function (u) { return u.id === id; })[0]; });
    return list.every(Boolean) ? list : null;
  }
  function snapOk(sn) { return !!(sn && typeof sn === "object" && ["one", "mixed", "full"].indexOf(sn.mode) >= 0 && unitsOf(sn.key, sn.units)); }
  // Saved progress can be picked up only if every passage and question in it is still in the banks.
  function resumable(p) {
    if (!p || p.v !== 1) return false;
    var f = p.full;
    if (!f) return snapOk(p.section);
    if (!Array.isArray(f.keys) || !f.keys.length || !f.sets || !Array.isArray(f.done) || !f.done.every(snapOk)) return false;
    if (!f.keys.every(function (k) { return unitsOf(k, f.sets[k]); })) return false;
    if (f.section) return snapOk(f.section) && f.keys.indexOf(f.section.key) === f.done.length;
    return f.next === f.done.length && f.next < f.keys.length;
  }
  // A section's state from its saved form, with every value checked.
  function stateFrom(sn) {
    useSection(sn.key);
    var st = makeState(unitsOf(sn.key, sn.units), sn.mode);
    Object.keys(sn.answers || {}).forEach(function (n) {
      var v = sn.answers[n];
      if (/^\d+$/.test(n) && +n >= 1 && +n <= st.total && [0, 1, 2, 3].indexOf(v) >= 0) st.answers[+n] = v;
    });
    (Array.isArray(sn.flags) ? sn.flags : []).forEach(function (n) { if (n >= 1 && n <= st.total) st.flags[n] = true; });
    st.cur = Math.min(Math.max(0, Math.floor(+sn.cur) || 0), st.total - 1);
    st.elapsed = Math.min(Math.max(0, Math.floor(+sn.elapsed) || 0), st.limit || 86400);
    st.warned = !!sn.warned;
    return st;
  }
  function restore(p) {
    HELD = null;
    if (p.full) {
      var f = p.full;
      FULL = {keys: f.keys.slice(), sets: {}, i: f.done.length, done: [], note: null, withScience: !!f.withScience, over: false, onBreak: false};
      f.keys.forEach(function (k) { FULL.sets[k] = unitsOf(k, f.sets[k]); });
      f.done.forEach(function (sn) {
        var st = stateFrom(sn);
        st.begun = true; st.ended = true; st.timeUp = !!sn.timeUp;
        FULL.done.push(st);
      });
      setHash("");
      if (f.section) {
        S = stateFrom(f.section);
        beginSection(S.cur);
      } else {
        useSection(FULL.keys[FULL.i]);
        FULL.note = ui.resumeBack;
        start(FULL.sets[K], "full");
      }
      return;
    }
    FULL = null;
    S = stateFrom(p.section);
    setHash(S.key);
    beginSection(S.cur);
  }
  // The banks a saved practice uses (only keys the page knows are ever requested).
  function bankKeys(p) {
    var f = p && p.full, list = f ? (Array.isArray(f.keys) ? f.keys : []) : [p && p.section && p.section.key];
    return list.filter(function (k, i) { return typeof k === "string" && Object.prototype.hasOwnProperty.call(SECTIONS, k) && list.indexOf(k) === i; });
  }
  // The questions of a saved practice did not download, so it cannot be opened now, but it is not lost: try again, or
  // start over (which deletes it).
  function resumeFailedScreen(p, then) {
    var box = node("section", "zsa-act-dir-screen zsa-act-code-screen");
    var h1 = box.appendChild(heading("h1", ui.resumeFailTitle));
    box.appendChild(node("p", null, ui.resumeFailText));
    var row = box.appendChild(node("div", "zsa-act-row"));
    row.appendChild(button(ui.resumeFailRetry, "zsa-btn--primary", function () {
      withBanks(bankKeys(p), function () {
        if (!app.contains(box)) return;
        if (resumable(p)) resumeScreen(p, then);
        else if (bankKeys(p).some(function (k) { return bankFailed[k]; })) resumeFailedScreen(p, then);
        else { HELD = null; then(); }
      });
    }));
    row.appendChild(button(ui.resumeFresh, "", function () { HELD = null; progressDirty = true; sendProgress(false); then(); }));
    box.appendChild(node("p", "zsa-act-small", ui.resumeFreshNote));
    show([box], h1);
  }
  // Offered after a code and PIN open: pick up the saved practice, or start over (which deletes it).
  // The section on screen stays as it is, so Start over goes on to the practice the student chose.
  function resumeScreen(p, then) {
    var f = p.full, sn = f ? f.section : p.section, words = "";
    function summary(snap, template, extra) {
      var c = cfg.sections[snap.key], units = unitsOf(snap.key, snap.units), total = questionsIn(units);
      var limit = snap.mode === "one" ? null : snap.mode === "full" ? c.minutes * 60 : Math.ceil(total * c.minutes / c.count) * 60;
      var left = limit ? fill(ui.resumeLeft, {time: fmt(Math.max(0, limit - Math.floor(+snap.elapsed || 0)))}) : "";
      return fill(template, Object.assign({name: SECTIONS[snap.key].name, n: Math.min(total, (Math.floor(+snap.cur) || 0) + 1), total: total, left: left}, extra));
    }
    if (f && sn) words = summary(sn, ui.resumeFull, {});
    else if (f) words = fill(ui.resumeFullNext, {name: SECTIONS[f.keys[f.next]].name});
    else {
      var its = Object.assign({}, data.ui, SECTIONS[sn.key].ui);
      words = summary(sn, ui.resumeOne, {mode: {one: its.modeOne, mixed: its.modeMixed, full: its.modeFull}[sn.mode]});
    }
    var box = node("section", "zsa-act-dir-screen zsa-act-code-screen");
    var h1 = box.appendChild(heading("h1", ui.resumeTitle));
    box.appendChild(node("p", null, words));
    if (p.saved) box.appendChild(node("p", "zsa-act-small", fill(ui.resumeSaved, {date: new Date(p.saved).toLocaleString(undefined, {month: "short", day: "numeric", hour: "numeric", minute: "2-digit"})})));
    box.appendChild(node("p", "zsa-act-small", ui.resumeNote));
    var row = box.appendChild(node("div", "zsa-act-row"));
    row.appendChild(button(ui.resumeGo, "zsa-btn--primary", function () { restore(p); }));
    row.appendChild(button(ui.resumeFresh, "", function () {
      // Deletes the practice, but not results still waiting to be saved.
      HELD = null;
      progressDirty = true;
      sendProgress(false);
      then();
    }));
    box.appendChild(node("p", "zsa-act-small", ui.resumeFreshNote));
    show([box], h1);
  }

  // ---------- Class sets for teachers ----------
  // A teacher chooses how many students and gets that many new codes and PINs. The plugin makes a PDF to print (with
  // blank name columns) and a CSV file; they are offered only on this screen, and the codes and PINs are shown once.
  function download(data, type, name, msg) {
    var url = URL.createObjectURL(new Blob([data], {type: type}));
    var link = node("a");
    link.href = url;
    link.download = name;
    link.hidden = true;
    root.appendChild(link);
    link.click();
    root.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    msg.textContent = fill(ui.classDownloaded, {file: name});
  }
  function bytesOf(base64) {
    var text = window.atob(base64), out = new Uint8Array(text.length);
    for (var i = 0; i < text.length; i++) out[i] = text.charCodeAt(i);
    return out;
  }
  // 32 random hex digits for one class set request.
  function newRequestId() {
    var b = new Uint8Array(16);
    window.crypto.getRandomValues(b);
    return Array.prototype.map.call(b, function (x) { return (x < 16 ? "0" : "") + x.toString(16); }).join("");
  }
  // firstLoad: opened from the address (#teachers), so focus stays where the browser put it.
  function teacherScreen(firstLoad) {
    if (S) leaveTest();
    S = null;
    FULL = null;
    useHome();
    setHash("teachers");
    var max = cfg.history.classMax || 50;
    var box = node("section", "zsa-act-dir-screen zsa-act-code-screen");
    box.appendChild(node("p", "zsa-eyebrow", ui.homeEyebrow));
    var h1 = box.appendChild(heading("h1", ui.classTitle));
    ui.classIntro.forEach(function (t) { box.appendChild(node("p", null, t)); });
    var form = box.appendChild(node("div", "zsa-act-code-field zsa-act-class-form"));
    var countLab = form.appendChild(node("label", null, ui.classCount));
    countLab.htmlFor = "zsa-act-class-count";
    var countIn = form.appendChild(node("input", "zsa-act-code-input zsa-act-count-input"));
    countIn.id = "zsa-act-class-count";
    countIn.type = "number";
    countIn.min = "1";
    countIn.max = String(max);
    countIn.setAttribute("inputmode", "numeric");
    countIn.setAttribute("aria-describedby", "zsa-act-class-count-hint zsa-act-class-msg");
    form.appendChild(node("p", "zsa-act-small", fill(ui.classCountHint, {max: max}))).id = "zsa-act-class-count-hint";
    var nameLab = form.appendChild(node("label", null, ui.className));
    nameLab.htmlFor = "zsa-act-class-name";
    var nameIn = form.appendChild(node("input", "zsa-act-text-input"));
    nameIn.id = "zsa-act-class-name";
    nameIn.type = "text";
    nameIn.maxLength = 60;
    nameIn.autocomplete = "off";
    nameIn.setAttribute("aria-describedby", "zsa-act-class-name-hint");
    form.appendChild(node("p", "zsa-act-small", ui.classNameHint)).id = "zsa-act-class-name-hint";
    var makeBtn = form.appendChild(button(ui.classMake, "zsa-btn--primary", make));
    [countIn, nameIn].forEach(function (el) { el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); make(); } }); });
    var msg = box.appendChild(node("p", "zsa-act-code-msg"));
    msg.id = "zsa-act-class-msg";
    msg.setAttribute("role", "status");
    var result = box.appendChild(node("div", "zsa-act-class-result"));
    box.appendChild(node("div", "zsa-act-row zsa-act-homerow")).appendChild(button(ui.home, "", function () { home(true); }));
    // One class set per intended request: Enter in either field calls make() directly, so the guard is here and not only
    // on the button.
    // The request id names the class set the teacher means: a retry after a lost answer (a timeout, a dropped
    // connection) sends the same id, and the plugin hands back the set it already made instead of making and counting
    // another. A refused request, or a changed count or name, gets a new id.
    var making = false, requestId = newRequestId();
    [countIn, nameIn].forEach(function (el) { el.addEventListener("input", function () { if (!making) requestId = newRequestId(); }); });
    function make() {
      if (making) return;
      var n = Number(countIn.value);
      countIn.removeAttribute("aria-invalid");
      if (!/^\d+$/.test(countIn.value.trim()) || n < 1 || n > max) {
        msg.textContent = fill(ui.classBadCount, {max: max});
        countIn.setAttribute("aria-invalid", "true");
        countIn.focus();
        return;
      }
      making = true;
      makeBtn.disabled = true;
      msg.textContent = fill(ui.classMaking, {n: n});
      api("class", null, {count: n, name: nameIn.value.trim(), request: requestId}, function (err, res) {
        making = false;
        if (!app.contains(box)) return;
        makeBtn.disabled = false;
        if (err) {
          if (err.status >= 400 && err.status < 500 && err.status !== 409) requestId = newRequestId();
          msg.textContent = err.status === 400 ? fill(ui.classBadCount, {max: err.max || max}) : err.status === 429 ? (err.code === "zsa_act_daily" ? ui.classDaily : ui.classHourly)
            : err.status === 409 ? ui.classPending : err.status === 503 ? ui.classOff : ui.classDown;
          return;
        }
        ready(res);
      });
    }
    function ready(res) {
      form.hidden = true;
      msg.textContent = "";
      var h2 = result.appendChild(heading("h2", fill(ui.classReady, {n: res.codes.length})));
      result.appendChild(node("p", "zsa-act-notice zsa-act-code-warning", ui.classWarning));
      var row = result.appendChild(node("div", "zsa-act-row"));
      row.appendChild(button(ui.classPdf, "zsa-btn--primary", function () { download(bytesOf(res.pdf), "application/pdf", res.file + ".pdf", msg); }));
      row.appendChild(button(ui.classCsv, "", function () { download(res.csv, "text/csv", res.file + ".csv", msg); }));
      result.appendChild(node("p", null, ui.classHowTo));
      result.appendChild(table({caption: ui.classTableCaption, headers: ui.classCols,
        rows: res.codes.map(function (c, i) { return [String(i + 1), c.code, c.pin]; })}));
      result.appendChild(node("div", "zsa-act-row")).appendChild(button(ui.classAnother, "", function () { teacherScreen(); }));
      h2.focus();
    }
    show([box], firstLoad ? null : h1);
  }

  function historyScreen(back) {
    if (S) leaveTest();
    S = null;
    var local = !CODE;
    var box = node("section", "zsa-act-history");
    var h1 = box.appendChild(heading("h1", local ? ui.historyLocalTitle : ui.historyTitle));
    if (local) box.appendChild(node("p", "zsa-act-notice", ui.historyLocalNote));
    var body = box.appendChild(node("div", "zsa-act-history-body"));
    var nav = box.appendChild(node("div", "zsa-act-nav"));
    nav.appendChild(button(ui.back, "", back));
    if (!local) nav.appendChild(button(ui.codeStop, "", function () { forget(); back(); }));
    show([box], h1);
    if (local) { renderHistory(body, {attempts: LOCAL, local: true}); return; }
    body.appendChild(node("p", "zsa-act-small", ui.historyLoading));
    var code = CODE;
    api("open", code, {pin: PIN}, function (err, res) {
      if (!app.contains(box)) return;
      if (!err) HIST = res;
      renderHistory(body, HIST && HIST.code === code ? HIST : {attempts: []});
    });
  }
  function renderHistory(body, hist) {
    body.replaceChildren();
    var all = hist.attempts || [];
    if (!all.length) { body.appendChild(node("p", null, ui.historyEmpty)); return; }
    var keys = cfg.order.concat(["composite"]);
    function nameOf(k) { return SECTIONS[k] ? SECTIONS[k].name : ui.compositeName; }
    function valueOf(a) { return a.score !== null && a.score !== undefined ? a.score : a.low !== null && a.low !== undefined ? Math.round((a.low + a.high) / 2) : null; }
    var scored = all.filter(function (a) { return valueOf(a) !== null; });
    var sum = section(ui.historySummaryTitle);
    if (scored.length) {
      var ul = sum.appendChild(node("ul", "zsa-act-history-lines"));
      keys.forEach(function (k) {
        var mine = scored.filter(function (a) { return a.section === k; });
        if (!mine.length) return;
        var first = valueOf(mine[0]), latest = valueOf(mine[mine.length - 1]), d = latest - first;
        ul.appendChild(node("li", null, mine.length === 1 ? fill(ui.historyLineOne, {name: nameOf(k), latest: latest})
          : fill(ui.historyLine, {name: nameOf(k), n: mine.length, tries: "practices", first: first, latest: latest,
            change: d > 0 ? fill(ui.historyUp, {d: d}) : d < 0 ? fill(ui.historyDown, {d: -d}) : ui.historySame})));
      });
      var n = scored.length, step = n <= 10 ? 1 : Math.ceil(n / 10);
      var series = keys.map(function (k) {
        return {name: nameOf(k), points: scored.map(function (a, i) { return a.section === k ? [i + 1, valueOf(a)] : null; }).filter(Boolean)};
      }).filter(function (sr) { return sr.points.length; });
      sum.appendChild(scatter({caption: ui.historyChart, xLabel: ui.historyChartX, yLabel: ui.historyChartY, xMin: 0, xMax: step * Math.ceil((n + 1) / step), xStep: step,
        yMin: 0, yMax: 36, yStep: 6, series: series}));
    }
    sum.appendChild(node("p", "zsa-act-small", ui.historyEstimateNote));
    body.appendChild(sum);
    var list = section(hist.local ? ui.historyAllLocal : ui.historyAllTitle);
    list.appendChild(table({caption: hist.local ? ui.historyAllLocal : ui.historyCaption, headers: ui.historyCols,
      rows: all.slice().reverse().map(function (a) {
        var est = a.score !== null && a.score !== undefined ? String(a.score) : a.low !== null && a.low !== undefined ? a.low + " to " + a.high : "";
        return [new Date(a.date).toLocaleDateString(undefined, {year: "numeric", month: "short", day: "numeric"}), nameOf(a.section),
          ui.modeNames[a.mode] || a.mode, a.correct + " / " + a.questions, est, String(Math.round(a.seconds / 60))];
      })}));
    body.appendChild(list);
  }

  var opening = window.location.hash.slice(1);
  if (Object.prototype.hasOwnProperty.call(SECTIONS, opening)) intro(opening, false);
  else if (opening === "teachers" && codesOn) teacherScreen(true);
  else home(false);
}());
