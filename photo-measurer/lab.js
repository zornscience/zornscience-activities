// Photo Measurer: the page. Two modes share one photo stage: marking chromatography strips for Rf values, and sampling
// colors for a calibration line. This file opens photos (samples or the student's own, which never leave the device),
// draws the photo and the marks, handles taps, drags, pinches and keys, and fills the results. The measuring is in
// model.js and every sentence is one full template from data.js.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="photo-measurer"]');
  if (!root) return;
  var M, i18n;
  root.dispatchEvent(new CustomEvent("zsa-pm:request-model", {detail: {receive: function (api) { M = api; }}}));
  if (!M) return;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var lang = i18n ? i18n.lang : "en";
  function tr(text, values) {
    values = values || {};
    if (i18n) return i18n.text(text, values);
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k] === undefined ? m : values[k]; });
  }
  var SVG = "http://www.w3.org/2000/svg";
  function $(id) { return root.querySelector("#zsa-pm-" + id); }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function svg(tag, attrs, text) {
    var el = document.createElementNS(SVG, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (text !== undefined) el.textContent = text;
    return el;
  }
  var ICONS = {
    undo: "M9 7 4.5 11.5 9 16M5 11.5h8.5a5 5 0 0 1 0 10H11", trash: "M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.5 10.5v6M13.5 10.5v6",
    minus: "M6 12h12", plus: "M6 12h12M12 6v12", fit: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
    ruler: "M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4", copy: "M9 9h10v11H9zM15 9V4H5v11h4", down: "M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14",
    strip: "M8 3h8v18H8zM8 18h8", drop: "M12 3.5c3.5 4.2 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2-5.8 5.5-10z", check: "M5 12.5 10 17.5 19 7.5", warn: "M12 4 21 20H3zM12 10v4.5M12 17.2v.3",
    flat: "M3 16h18M7 16V9h10v7", above: "M12 3v9M8.5 8.5 12 12l3.5-3.5M4 17h16M7 20h10", pencil: "M5 19l1-4L16 5l3 3L9 18zM14 7l3 3",
    one: "M3 6h18v13H3zM7 15V9.5h2.5V15zM11 15v-4h2.5v4zM15 15V8.5h2.5V15z", paper: "M6 3h9l4 4v14H6zM15 3v4h4", same: "M5 5h5v14H5zM14 5h5v14h-5zM5 11h5M14 11h5", shade: "M12 4a8 8 0 1 0 8 8 6 6 0 0 1-8-8z"
  };
  function icon(name) {
    var s = svg("svg", {viewBox: "0 0 24 24", "class": "zsa-pm-icon", "aria-hidden": "true", focusable: "false"});
    s.appendChild(svg("path", {d: ICONS[name]}));
    return s;
  }
  function button(cls, name, text, fn, hiddenText) {
    var b = node("button", "zsa-btn " + (cls || ""));
    b.type = "button";
    if (name) b.appendChild(icon(name));
    if (hiddenText) b.setAttribute("aria-label", text); else b.appendChild(node("span", "", text));
    b.addEventListener("click", fn);
    return b;
  }
  var liveTimer = 0;
  function announce(text) {
    var live = $("live");
    live.textContent = "";
    window.clearTimeout(liveTimer);
    liveTimer = window.setTimeout(function () { live.textContent = text; }, 60);
  }

  // ---------- The sample photos ----------
  // Where things are in each sample, so a tap can name the strip or fill in a printed concentration. strips.webp is a
  // real photo; the other three come from photos/make_photos.py and photos/truth.json.
  var COPPER = [["blank", 0, 151], ["known", 0.1, 334], ["known", 0.2, 517], ["known", 0.3, 700], ["known", 0.4, 883], ["known", 0.5, 1066], ["unknown", 0, 1249]];
  var DRINK = [["blank", 0, 151], ["known", 5, 334], ["known", 10, 517], ["known", 15, 700], ["known", 20, 883], ["unknown", 0, 1066], ["known", 25, 1249]];
  var SAMPLES = {
    strips: {mode: "rf", file: "photos/strips.webp", title: "Food coloring strips", note: "Real lab photo",
      lanes: [["RA", 465], ["R", 584], ["B", 714], ["M", 836], ["Y", 956]],
      ruler: {on: true, a: [304, 740], b: [296, 175], length: 14, unit: "cm"},
      strips: [{name: "B", start: [714, 688], front: [714, 343], spots: [[716, 501], [712, 653]]}],
      answers: [["RA", "0.78, 0.94"], ["R", "0.23, 0.79"], ["B", "0.54, 0.10"], ["M", "0.79, 0.16"], ["Y", "0.27"]]},
    marker: {mode: "rf", file: "photos/marker.webp", title: "Marker ink", note: "Made on a computer", strips: [],
      ruler: {on: false, a: [980, 860], b: [980, 420], length: 10, unit: "cm"}, answers: [["", "0.83, 0.56, 0.37, 0.14"]]},
    copper: {mode: "color", file: "photos/copper.webp", title: "Copper(II) sulfate", note: "Made on a computer", unit: "M", vials: COPPER, y: 480, start: 2, radius: 26, paper: [0, -390], answer: 0.34},
    drink: {mode: "color", file: "photos/drink.webp", title: "Red drink, uneven light", note: "Made on a computer", unit: "mg/L", vials: DRINK, y: 480, start: 2, radius: 26, paper: [0, -390], answer: 12}
  };
  var ORDER = {rf: ["strips", "marker"], color: ["copper", "drink"]};
  var UNITS = ["M", "mM", "mg/L", "g/L", "ppm", "%"];

  // ---------- State ----------
  // One document per photo, so going back to a photo finds its marks again.
  var docs = {}, mode = "rf", current = {rf: "strips", color: "copper"}, D = null;
  var view = {k: 1, x: 0, y: 0}, fitted = true, box = {w: 0, h: 0};
  var cursor = [0, 0], keyboard = false, hover = null, uid = 0, touched = false;
  function newDoc(id, m) {
    var s = SAMPLES[id], d = {id: id, mode: m, sample: s || null, ready: false, width: 0, height: 0, canvas: null, data: null, history: [], picked: null, answer: false,
      strips: [], active: -1, ruler: null, solutions: [], next: "blank", radius: 20, paper: [0, -80], placed: false, unit: "M"};
    if (s && s.mode === "rf") {
      d.ruler = JSON.parse(JSON.stringify(s.ruler));
      d.strips = s.strips.map(function (t) { return {name: t.name, start: t.start.slice(), front: t.front.slice(), spots: t.spots.map(function (p) { return {id: ++uid, p: p.slice()}; })}; });
      d.active = d.strips.length - 1;
    } else if (s) {
      d.unit = s.unit; d.radius = s.radius; d.paper = s.paper.slice();
      s.vials.slice(0, s.start).forEach(function (v) { d.solutions.push({id: ++uid, kind: v[0], conc: v[1], text: v[1] ? String(v[1]) : "", p: [v[2] + 8, s.y]}); });
      d.next = "known";
    }
    return d;
  }
  function snapshot() { return JSON.stringify({strips: D.strips, active: D.active, ruler: D.ruler, solutions: D.solutions, next: D.next, radius: D.radius, paper: D.paper, placed: D.placed, unit: D.unit, picked: D.picked}); }
  function remember(tag) {
    // Several small changes to one mark (arrow keys, typing) undo together.
    var last = D.history[D.history.length - 1];
    if (tag && last && last.tag === tag) return;
    D.history.push({tag: tag || "", state: snapshot()});
    if (D.history.length > 60) D.history.shift();
    touched = true;
  }
  function undo() {
    var h = D.history.pop();
    if (!h) { announce(tr("Nothing to undo.")); return; }
    var s = JSON.parse(h.state);
    Object.keys(s).forEach(function (k) { D[k] = s[k]; });
    refresh();
    announce(tr("Undone."));
  }

  // ---------- Opening a photo ----------
  function open(id, src, done) {
    var img = new Image();
    img.decoding = "async";
    img.onload = function () {
      var d = docs[id], size = M.workingSize(img.naturalWidth, img.naturalHeight), c = document.createElement("canvas");
      if (!size[0] || !size[1] || !img.naturalWidth) { img.onerror(); return; }
      c.width = size[0]; c.height = size[1];
      var g = c.getContext("2d", {willReadFrequently: true});
      g.imageSmoothingQuality = "high";
      // drawImage turns a phone photo the right way up (its EXIF orientation), like the picture on the page.
      g.drawImage(img, 0, 0, size[0], size[1]);
      d.canvas = c; d.width = size[0]; d.height = size[1]; d.data = null; d.ready = true;
      if (!d.sample) {
        var most = Math.max(size[0], size[1]);
        d.radius = Math.max(5, Math.round(most * 0.014)); d.paper = [0, -Math.round(size[1] * 0.12)];
        d.ruler = {on: false, a: [Math.round(size[0] * 0.12), Math.round(size[1] * 0.75)], b: [Math.round(size[0] * 0.12), Math.round(size[1] * 0.25)], length: 10, unit: "cm"};
      }
      if (done) done(d);
      if (D === d) show();
    };
    img.onerror = function () { if (docs[id] && docs[id] === D) $("loading").textContent = tr("This photo could not be opened."); };
    img.src = src;
  }
  function pixels() {
    if (!D.data) D.data = D.canvas.getContext("2d").getImageData(0, 0, D.width, D.height).data;
    return D.data;
  }
  function choose(m, id) {
    mode = m; current[m] = id;
    if (!docs[id]) { docs[id] = newDoc(id, m); open(id, SAMPLES[id].file); }
    D = docs[id];
    show();
  }
  function own(file) {
    if (!file) return;
    var id = "own-" + mode, m = mode, name = file.name || "";
    if (file.type && file.type.indexOf("image/") !== 0) { fileError(tr("That file is not a photo.")); return; }
    var before = docs[id];
    function failed() {
      if (before) docs[id] = before; else delete docs[id];
      fileError(/hei[cf]$/i.test(name) || /hei[cf]/i.test(file.type)
        ? tr("This browser can't open HEIC photos. Take a screenshot of the photo and open that instead.")
        : tr("This photo could not be opened. Try a JPG or PNG."));
    }
    announce(tr("Opening the photo."));
    var reader = new FileReader();
    reader.onerror = failed;
    reader.onload = function () {
      // Try the picture first, so a file that will not open leaves the photo on the stage alone.
      var test = new Image();
      test.onerror = failed;
      test.onload = function () {
        if (!test.naturalWidth) { failed(); return; }
        docs[id] = newDoc(id, m);
        open(id, reader.result, function () {
          fileError("");
          mode = m; current[m] = id; D = docs[id]; touched = true;
          announce(tr("Your photo is open. {step}", {step: guideText()}));
        });
      };
      test.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  function fileError(text) { $("error").textContent = text; }

  // ---------- The view ----------
  var viewEl = $("view"), photo = $("photo"), marks = $("marks"), handlesEl = $("handles"), loupe = $("loupe");
  var phone = matchMedia("(max-width:700px)"), narrow = matchMedia("(max-width:979px)");
  function layout() {
    // The stage takes the photo's shape, but no taller than leaves room for the tools under it on the first screen.
    var w = viewEl.clientWidth;
    if (!w || !D) return;
    var shape = D.ready ? D.height / D.width : 0.75;
    var most = phone.matches ? Math.max(260, Math.min(window.innerHeight * 0.56, 640)) : Math.max(360, Math.min(window.innerHeight - 300, 680));
    var h = Math.round(Math.max(phone.matches ? 190 : 300, Math.min(most, w * shape)));
    viewEl.style.setProperty("height", h + "px");
    box = {w: w, h: viewEl.clientHeight};
    if (!D.ready) return;
    view = fitted ? M.fitView(D.width, D.height, box.w, box.h) : M.clampView(view, D.width, D.height, box.w, box.h);
  }
  function toView(p) { return [p[0] * view.k + view.x, p[1] * view.k + view.y]; }
  function toPhoto(x, y) { return [(x - view.x) / view.k, (y - view.y) / view.k]; }
  function inside(p) { return p[0] >= 0 && p[1] >= 0 && p[0] <= D.width && p[1] <= D.height; }
  function round(p) { return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]; }
  function limit(p) { return round([Math.max(0, Math.min(D.width, p[0])), Math.max(0, Math.min(D.height, p[1]))]); }
  function zoom(factor, x, y) {
    if (!D.ready) return;
    view = M.zoomView(view, factor, x === undefined ? box.w / 2 : x, y === undefined ? box.h / 2 : y, D.width, D.height, box.w, box.h);
    fitted = view.k <= M.fitView(D.width, D.height, box.w, box.h).k * 1.001;
    paint(); bar();
  }
  function reveal(p) {
    // Keeps a mark or the crosshair in sight while the keyboard moves it in a zoomed photo.
    var q = toView(p), m = 30, dx = q[0] < m ? m - q[0] : q[0] > box.w - m ? box.w - m - q[0] : 0, dy = q[1] < m ? m - q[1] : q[1] > box.h - m ? box.h - m - q[1] : 0;
    if (dx || dy) view = M.clampView({k: view.k, x: view.x + dx, y: view.y + dy}, D.width, D.height, box.w, box.h);
  }

  // ---------- Drawing ----------
  function drawPhoto() {
    var r = Math.min(3, window.devicePixelRatio || 1), w = Math.round(box.w * r), h = Math.round(box.h * r);
    if (photo.width !== w || photo.height !== h) { photo.width = w; photo.height = h; }
    var g = photo.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    if (!D.ready) return;
    g.setTransform(r, 0, 0, r, 0, 0);
    g.imageSmoothingEnabled = view.k * r < 5;
    g.imageSmoothingQuality = "high";
    g.drawImage(D.canvas, view.x, view.y, D.width * view.k, D.height * view.k);
  }
  function cased(parent, tag, attrs, cls) {
    // Every line is drawn twice, dark under light, so it shows on white paper and on a dark bench.
    parent.append(svg(tag, Object.assign({"class": "zsa-pm-case"}, attrs)), svg(tag, Object.assign({"class": cls}, attrs)));
  }
  function flag(parent, x, y, text, cls, anchor) {
    var w = Math.max(24, text.length * 7.6 + 14), h = 23;
    x = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
    x = Math.max(3, Math.min(box.w - w - 3, x)); y = Math.max(3, Math.min(box.h - h - 3, y - h / 2));
    var g = svg("g", {"class": "zsa-pm-flag " + (cls || "")});
    g.append(svg("rect", {x: x, y: y, width: w, height: h, rx: 7}), svg("text", {x: x + w / 2, y: y + 16, "text-anchor": "middle"}, text));
    parent.appendChild(g);
  }
  function drawStrip(g, s, i) {
    var on = i === D.active, a = s.start && toView(s.start), b = s.front && toView(s.front);
    var group = svg("g", {"class": "zsa-pm-strip" + (on ? " zsa-pm-strip--on" : "")});
    var ux = 0, uy = -1, half = 34, n = 0;
    if (a && b) {
      n = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]));
      ux = (b[0] - a[0]) / n; uy = (b[1] - a[1]) / n;
      half = Math.max(14, Math.min(46, n * 0.12));
      cased(group, "line", {x1: a[0], y1: a[1], x2: b[0], y2: b[1]}, "zsa-pm-axis");
    }
    var side = ux > 0.75 || uy > 0.2 ? -1 : 1; // the side with room for the labels
    if (a) cased(group, "line", {x1: a[0] + uy * half, y1: a[1] - ux * half, x2: a[0] - uy * half, y2: a[1] + ux * half}, "zsa-pm-start");
    if (b) cased(group, "line", {x1: b[0] + uy * half, y1: b[1] - ux * half, x2: b[0] - uy * half, y2: b[1] + ux * half}, "zsa-pm-front");
    s.spots.forEach(function (t) {
      var q = toView(t.p);
      cased(group, "circle", {cx: q[0], cy: q[1], r: 9}, "zsa-pm-spot" + (D.picked === "p:" + i + ":" + t.id ? " zsa-pm-now" : ""));
      group.appendChild(svg("circle", {cx: q[0], cy: q[1], r: 1.6, "class": "zsa-pm-pin"}));
    });
    if (on) labels(group, s, a, b, ux, uy, n, half, side);
    if (b && !on) flag(group, b[0] + ux * 20, b[1] + uy * 20, s.name, "", "middle");
    g.appendChild(group);
  }
  function labels(group, s, a, b, ux, uy, n, half, side) {
    // The Rf beside each spot and the two line names, pushed apart along the strip so none covers another.
    var gap = Math.abs(uy) > 0.5 ? 25 : 54, end = -uy * side < 0 ? "end" : "start", list = [];
    function put(p, out, t, text, cls) { flag(group, a[0] + ux * t - uy * out * side + (p ? p[0] : 0), a[1] + uy * t + ux * out * side + (p ? p[1] : 0), text, cls, end); }
    if (!a) return;
    put(null, half + 6, b ? -11 : 0, tr("Start"), "zsa-pm-flag--start");
    if (!b) return;
    put(null, half + 6, n + 11, tr("Front"), "zsa-pm-flag--front");
    s.spots.forEach(function (t) {
      var q = toView(t.p), along = (q[0] - a[0]) * ux + (q[1] - a[1]) * uy;
      list.push({t: along, at: along, off: [q[0] - a[0] - ux * along, q[1] - a[1] - uy * along], text: rfText(M.rf(s, t.p))});
    });
    list.sort(function (x, y) { return x.t - y.t; });
    list.forEach(function (l, i) { l.at = Math.max(l.t, i ? list[i - 1].at + gap : l.t < 0 ? l.t : gap - 11); });
    list.reverse().forEach(function (l, i) { l.at = Math.min(l.at, i ? list[i - 1].at - gap : l.t > n ? l.at : n + 11 - gap); });
    list.forEach(function (l) { put(l.off, 17, l.at, l.text, "zsa-pm-flag--spot"); });
  }
  function label(s) { return s.kind === "blank" ? tr("Blank") : s.kind === "unknown" ? unknownName(s) : s.text || "?"; }
  function unknownName(s) {
    var all = D.solutions.filter(function (q) { return q.kind === "unknown"; }), i = all.indexOf(s);
    return all.length > 1 ? "X" + (i + 1) : "X";
  }
  function drawSolution(g, s, i) {
    var q = toView(s.p), r = Math.max(4, D.radius * view.k), w = toView([s.p[0] + D.paper[0], s.p[1] + D.paper[1]]), now = D.picked === "c:" + s.id;
    var group = svg("g", {"class": "zsa-pm-sol zsa-pm-sol--" + s.kind});
    var far = Math.hypot(w[0] - q[0], w[1] - q[1]);
    if (far > r * 2.6) { var ex = (w[0] - q[0]) / far * (r + 3), ey = (w[1] - q[1]) / far * (r + 3); cased(group, "line", {x1: q[0] + ex, y1: q[1] + ey, x2: w[0] - ex, y2: w[1] - ey}, "zsa-pm-link"); }
    cased(group, "rect", {x: w[0] - r, y: w[1] - r, width: r * 2, height: r * 2, rx: 2}, "zsa-pm-paper" + (D.picked === "w" ? " zsa-pm-now" : ""));
    cased(group, "circle", {cx: q[0], cy: q[1], r: r}, "zsa-pm-ring" + (now ? " zsa-pm-now" : ""));
    // On a small screen neighbors take turns above and below, so their labels never touch.
    flag(group, q[0], q[1] + (r + 16) * (phone.matches && i % 2 ? 1 : -1), label(s), "zsa-pm-flag--" + s.kind, "middle");
    g.appendChild(group);
  }
  function drawRuler(g) {
    var R = D.ruler, a = toView(R.a), b = toView(R.b);
    var n = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])), nx = -(b[1] - a[1]) / n, ny = (b[0] - a[0]) / n;
    cased(g, "line", {x1: a[0], y1: a[1], x2: b[0], y2: b[1]}, "zsa-pm-ruler");
    [a, b].forEach(function (p) { cased(g, "line", {x1: p[0] - nx * 9, y1: p[1] - ny * 9, x2: p[0] + nx * 9, y2: p[1] + ny * 9}, "zsa-pm-ruler"); });
    flag(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (R.length > 0 ? M.plain(R.length, 1).replace(/\.0$/, "") : "?") + " " + R.unit, "zsa-pm-flag--ruler", "middle");
  }
  function cross(g, p) {
    var q = toView(p), L = 15;
    [[-L, 0, -4, 0], [4, 0, L, 0], [0, -L, 0, -4], [0, 4, 0, L]].forEach(function (c) {
      cased(g, "line", {x1: q[0] + c[0], y1: q[1] + c[1], x2: q[0] + c[2], y2: q[1] + c[3]}, "zsa-pm-cross");
    });
  }
  function drawLoupe(p) {
    var show_ = !!p && D.ready && inside(p);
    loupe.hidden = !show_;
    if (!show_) return;
    var q = toView(p), size = loupe.width, g = loupe.getContext("2d");
    loupe.classList.toggle("zsa-pm-loupe--left", q[0] > box.w / 2);
    // Three times closer than the photo, and never less than the photo's own pixels.
    var k = Math.max(view.k * 3, 1.2) * size / 132;
    g.fillStyle = "#0b1730"; g.fillRect(0, 0, size, size);
    g.imageSmoothingEnabled = k < 6;
    g.drawImage(D.canvas, size / 2 - p[0] * k, size / 2 - p[1] * k, D.width * k, D.height * k);
    [["#0b1730", 5], ["#ffffff", 2]].forEach(function (c) {
      g.strokeStyle = c[0]; g.lineWidth = c[1];
      g.beginPath();
      [[-60, 0, -9, 0], [9, 0, 60, 0], [0, -60, 0, -9], [0, 9, 0, 60]].forEach(function (l) { g.moveTo(size / 2 + l[0], size / 2 + l[1]); g.lineTo(size / 2 + l[2], size / 2 + l[3]); });
      if (mode === "color" && !(drag && drag.key.charAt(0) === "r")) { var r = Math.min(size / 2 - 6, D.radius * k); g.moveTo(size / 2 + r, size / 2); g.arc(size / 2, size / 2, r, 0, 7); }
      g.stroke();
    });
  }

  // ---------- Handles ----------
  // Every mark is also a real button on top of the photo: Tab reaches it, the arrow keys move it, Delete removes it.
  // Pointers go to the stage, which picks the nearest mark, so close marks never cover each other.
  function handles() {
    var list = [];
    if (!D.ready) return list;
    if (mode === "rf") {
      D.strips.forEach(function (s, i) {
        var name = {strip: s.name};
        if (s.start) list.push({key: "s:" + i, p: s.start, set: function (p) { s.start = p; }, name: tr("Start line, strip {strip}", name)});
        if (s.front) list.push({key: "f:" + i, p: s.front, set: function (p) { s.front = p; }, name: tr("Solvent front, strip {strip}", name)});
        s.spots.forEach(function (t, k) {
          var v = M.rf(s, t.p);
          list.push({key: "p:" + i + ":" + t.id, p: t.p, set: function (p) { t.p = p; }, name: tr("Spot {n}, strip {strip}, Rf {rf}", {n: k + 1, strip: s.name, rf: rfText(v)}), remove: true});
        });
      });
      if (D.ruler && D.ruler.on) ["a", "b"].forEach(function (e, i) {
        list.push({key: "r:" + e, p: D.ruler[e], set: function (p) { D.ruler[e] = p; }, name: tr("Ruler, end {n}", {n: i + 1})});
      });
    } else {
      D.solutions.forEach(function (s) {
        list.push({key: "c:" + s.id, p: s.p, set: function (p) { s.p = p; }, name: solutionName(s), remove: true});
      });
      if (D.solutions.length) {
        var f = D.solutions[0];
        list.push({key: "w", p: [f.p[0] + D.paper[0], f.p[1] + D.paper[1]], set: function (p) { D.paper = round([p[0] - f.p[0], p[1] - f.p[1]]); D.placed = true; }, name: tr("White paper squares")});
      }
    }
    return list;
  }
  function solutionName(s) {
    return s.kind === "blank" ? tr("Blank") : s.kind === "unknown" ? tr("Unknown {name}", {name: unknownName(s)}) : s.conc > 0 ? tr("Known solution, {conc} {unit}", {conc: s.text, unit: D.unit}) : tr("Known solution, no concentration yet");
  }
  function handleFor(key) { return handles().filter(function (h) { return h.key === key; })[0]; }
  var buttons = {};
  function drawHandles() {
    var list = handles(), keep = {};
    list.forEach(function (h) {
      var b = buttons[h.key];
      if (!b) {
        b = buttons[h.key] = node("button", "zsa-pm-handle");
        b.type = "button";
        b.setAttribute("data-zsa-pm-handle", h.key);
        b.addEventListener("focus", function () { if (b.matches(":focus-visible")) { reveal(handleFor(h.key).p); pick(h.key); } });
        b.addEventListener("keydown", function (e) { handleKey(h.key, e); });
        b.addEventListener("click", function (e) { if (e.detail === 0) pick(h.key); });
      }
      keep[h.key] = true;
      if (!b.parentNode) handlesEl.appendChild(b);
      var q = toView(h.p);
      b.style.setProperty("transform", "translate(" + (q[0] - 14) + "px," + (q[1] - 14) + "px)");
      b.setAttribute("aria-label", h.name + ". " + tr("Move it with the arrow keys."));
    });
    Object.keys(buttons).forEach(function (key) { if (!keep[key]) { buttons[key].remove(); delete buttons[key]; } });
  }
  function paint() {
    if (!D) return;
    drawPhoto();
    clear(marks);
    marks.setAttribute("viewBox", "0 0 " + Math.max(1, box.w) + " " + Math.max(1, box.h));
    if (!D.ready) return;
    if (mode === "rf") {
      if (D.ruler && D.ruler.on) drawRuler(marks);
      D.strips.forEach(function (s, i) { if (i !== D.active) drawStrip(marks, s, i); });
      if (D.strips[D.active]) drawStrip(marks, D.strips[D.active], D.active);
    } else D.solutions.forEach(function (s, i) { drawSolution(marks, s, i); });
    if (keyboard) cross(marks, cursor);
    // Moving a button in the page drops its focus, so the buttons are only touched when one was added or removed.
    drawHandles();
    var focus = document.activeElement && document.activeElement.getAttribute("data-zsa-pm-handle"), h = drag ? handleFor(drag.key) : focus ? handleFor(focus) : null;
    drawLoupe(h ? h.p : keyboard ? cursor : hover);
    viewEl.classList.toggle("zsa-pm-view--zoomed", !fitted);
  }

  // ---------- Placing and changing marks ----------
  function complete(s) { return s && s.start && s.front; }
  function stripName(p) {
    var s = D.sample, used = D.strips.map(function (t) { return t.name; }), n = 1;
    if (s && s.lanes) {
      var lane = s.lanes.filter(function (l) { return Math.abs(l[1] - p[0]) < 62; })[0];
      if (lane && used.indexOf(lane[0]) < 0) return lane[0];
    }
    while (used.indexOf(String(n)) >= 0) n++;
    return String(n);
  }
  function rfText(v) { return isFinite(v) ? M.fmt(v, 2) : "?"; }
  function newStrip() {
    if (D.strips.length && !complete(D.strips[D.active]) && D.strips[D.active]) { pointAtPhoto(); return; }
    remember();
    D.active = D.strips.length; D.picked = null;
    refresh();
    pointAtPhoto();
  }
  function pointAtPhoto() {
    announce(guideText());
    if (phone.matches) $("guide").scrollIntoView({block: "start", behavior: "instant"});
    viewEl.focus({preventScroll: true});
  }
  function place(p) {
    p = limit(p);
    remember();
    var words;
    if (mode === "rf") {
      var s = D.strips[D.active];
      if (!s) { s = {name: stripName(p), start: null, front: null, spots: []}; D.active = D.strips.length; D.strips.push(s); }
      if (!s.start) { s.start = p; D.picked = "s:" + D.active; words = tr("Start line placed on strip {strip}.", {strip: s.name}); }
      else if (!s.front) {
        if (M.length(s.start, p) < 12) { D.history.pop(); say(tr("That is on the start line. Tap farther up, where the solvent stopped.")); return; }
        s.front = p; D.picked = "f:" + D.active; words = tr("Solvent front placed.");
      } else {
        var t = {id: ++uid, p: p};
        s.spots.push(t); D.picked = "p:" + D.active + ":" + t.id;
        words = tr("Spot {n} placed. Rf = {rf}.", {n: s.spots.length, rf: rfText(M.rf(s, p))});
      }
    } else {
      var kind = D.next, conc = 0, text = "", vial = null;
      if (D.sample) vial = D.sample.vials.filter(function (v) { return Math.abs(v[2] - p[0]) < 62; })[0];
      if (vial) { kind = vial[0]; conc = vial[1]; text = conc ? String(conc) : ""; }
      var same = vial && D.solutions.filter(function (q) { return Math.abs(q.p[0] - vial[2]) < 62; })[0];
      if (kind === "blank" || same) {
        // One blank per photo: tapping again moves it. In a sample photo the same goes for every container.
        var old = same || D.solutions.filter(function (q) { return q.kind === "blank"; })[0];
        if (old) { old.p = p; D.picked = "c:" + old.id; if (D.next === "blank") D.next = "known"; refresh(); announce(tr("{name} moved.", {name: solutionName(old)})); return; }
      }
      var c = {id: ++uid, kind: kind, conc: conc, text: text, p: p};
      D.solutions.push(c); D.picked = "c:" + c.id;
      // In the student's own photo the squares look for the white paper themselves, until the student moves them.
      if (!D.sample && !D.placed) D.paper = M.findPaper(pixels(), D.width, D.height, D.solutions.map(function (q) { return q.p; }), D.radius) || D.paper;
      if (D.next === "blank") D.next = "known";
      words = tr("{name} placed.", {name: solutionName(c)});
    }
    refresh();
    announce(words + " " + guideText());
  }
  function pick(key) {
    if (D.picked === key) return;
    D.picked = key;
    var m = /^[sfp]:(\d+)/.exec(key);
    if (m) D.active = Number(m[1]);
    refresh();
  }
  function removePicked(key) {
    remember();
    var parts = key.split(":"), h = handleFor(key), words = h ? tr("{name} removed.", {name: h.name.replace(/, Rf .*$/, "")}) : "";
    if (parts[0] === "p") { var s = D.strips[Number(parts[1])]; s.spots = s.spots.filter(function (t) { return t.id !== Number(parts[2]); }); }
    else if (parts[0] === "c") D.solutions = D.solutions.filter(function (q) { return q.id !== Number(parts[1]); });
    D.picked = null;
    refresh();
    announce(words);
  }
  function removeStrip(i) {
    remember();
    var name = D.strips[i].name;
    D.strips.splice(i, 1); D.active = D.strips.length - 1; D.picked = null;
    refresh();
    announce(tr("Strip {strip} removed.", {strip: name}));
  }
  function clearAll() {
    if (!(mode === "rf" ? D.strips.length : D.solutions.length)) { announce(tr("There are no marks to clear.")); return; }
    remember();
    D.strips = []; D.active = -1; D.solutions = []; D.next = "blank"; D.picked = null;
    refresh();
    announce(tr("All marks cleared.") + " " + guideText());
  }

  // ---------- Pointers ----------
  var pointers = {}, drag = null, tap = null, pinch = null;
  function at(event) { var r = viewEl.getBoundingClientRect(); return [event.clientX - r.left - viewEl.clientLeft, event.clientY - r.top - viewEl.clientTop]; }
  function nearest(x, y, reach) {
    var best = null;
    var list = handles();
    // Any paper square can be dragged, and it moves them all.
    if (mode === "color") D.solutions.forEach(function (s) { list.push({key: "w", from: s, p: [s.p[0] + D.paper[0], s.p[1] + D.paper[1]]}); });
    list.forEach(function (h) {
      var q = toView(h.p), d = Math.hypot(q[0] - x, q[1] - y);
      if (d <= reach && (!best || d < best.d)) best = {key: h.key, d: d, from: h.from, p: h.p};
    });
    return best;
  }
  function reach(event) { return event.pointerType === "mouse" ? 14 : 24; }
  viewEl.addEventListener("pointerdown", function (event) {
    if (!D.ready || event.button > 0) return;
    var q = at(event);
    pointers[event.pointerId] = q;
    keyboard = false;
    var ids = Object.keys(pointers);
    if (ids.length === 2) {
      if (drag && drag.moved) undo();
      drag = null; tap = null;
      var a = pointers[ids[0]], b = pointers[ids[1]];
      pinch = {d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2};
      event.preventDefault();
      return;
    }
    var hit = nearest(q[0], q[1], reach(event));
    if (hit) {
      event.preventDefault();
      if (viewEl.setPointerCapture) viewEl.setPointerCapture(event.pointerId);
      var c = toView(hit.p);
      drag = {key: hit.key, id: event.pointerId, dx: c[0] - q[0], dy: c[1] - q[1], moved: false, x: q[0], y: q[1], from: hit.from};
      pick(hit.key);
      paint();
    } else {
      tap = {id: event.pointerId, x: q[0], y: q[1], vx: view.x, vy: view.y, moved: false};
      // A photo that is zoomed in moves with the finger or the mouse.
      if (!fitted && viewEl.setPointerCapture) viewEl.setPointerCapture(event.pointerId);
      if (event.pointerType !== "mouse") { hover = toPhoto(q[0], q[1]); paint(); }
    }
  });
  viewEl.addEventListener("pointermove", function (event) {
    if (!D.ready) return;
    var q = at(event);
    if (pointers[event.pointerId]) pointers[event.pointerId] = q;
    if (pinch) {
      var ids = Object.keys(pointers);
      if (ids.length < 2) return;
      var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
      view = {k: view.k, x: view.x + x - pinch.x, y: view.y + y - pinch.y};
      zoom(d / pinch.d, x, y);
      pinch = {d: d, x: x, y: y};
      return;
    }
    if (drag && drag.id === event.pointerId) {
      if (!drag.moved && Math.hypot(q[0] - drag.x, q[1] - drag.y) < 3) return;
      if (!drag.moved) { remember(); drag.moved = true; }
      var p = limit(toPhoto(q[0] + drag.dx, q[1] + drag.dy));
      if (drag.key === "w" && drag.from) { D.paper = round([p[0] - drag.from.p[0], p[1] - drag.from.p[1]]); D.placed = true; }
      else handleFor(drag.key).set(p);
      hover = p;
      later();
      return;
    }
    if (tap && tap.id === event.pointerId) {
      if (!tap.moved && Math.hypot(q[0] - tap.x, q[1] - tap.y) > (event.pointerType === "mouse" ? 5 : 9)) tap.moved = true;
      if (tap.moved && !fitted) { view = M.clampView({k: view.k, x: tap.vx + q[0] - tap.x, y: tap.vy + q[1] - tap.y}, D.width, D.height, box.w, box.h); hover = null; later(); }
      return;
    }
    if (event.pointerType === "mouse") { hover = toPhoto(q[0], q[1]); keyboard = false; later(); }
  });
  var frame = 0;
  function later() {
    // One redraw for each screen refresh, however fast the pointer moves.
    if (frame) return;
    frame = window.requestAnimationFrame(function () { frame = 0; paint(); if (drag && drag.moved) results(); });
  }
  function up(event) {
    delete pointers[event.pointerId];
    if (pinch) { if (!Object.keys(pointers).length) pinch = null; tap = null; return; }
    if (drag && drag.id === event.pointerId) {
      var d = drag;
      drag = null;
      if (event.pointerType !== "mouse") hover = null;
      refresh();
      if (d.moved) announce(handleFor(d.key).name);
      return;
    }
    if (tap && tap.id === event.pointerId) {
      var t = tap;
      tap = null;
      if (event.pointerType !== "mouse") hover = null;
      if (event.type === "pointerup" && !t.moved && inside(toPhoto(t.x, t.y))) place(toPhoto(t.x, t.y));
      else paint();
    }
  }
  viewEl.addEventListener("pointerup", up);
  viewEl.addEventListener("pointercancel", up);
  viewEl.addEventListener("pointerleave", function (event) { if (event.pointerType === "mouse" && !drag) { hover = null; paint(); } });
  // A finger on a mark, or on a zoomed photo, moves that and not the page. Anywhere else the page still scrolls.
  viewEl.addEventListener("touchstart", function (event) {
    if (!D.ready) return;
    var t = event.touches[0], q = at(t);
    if (event.touches.length > 1 || !fitted || nearest(q[0], q[1], 24)) event.preventDefault();
  }, {passive: false});
  viewEl.addEventListener("wheel", function (event) {
    if (!event.ctrlKey || !D.ready) return;
    event.preventDefault();
    var q = at(event);
    zoom(Math.exp(-event.deltaY * 0.01), q[0], q[1]);
  }, {passive: false});

  // ---------- Keys ----------
  var ARROWS = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
  function step(event) { return (event.shiftKey ? 12 : 1.5) / view.k; }
  viewEl.addEventListener("focus", function () { if (viewEl.matches(":focus-visible")) { keyboard = true; paint(); } });
  viewEl.addEventListener("blur", function () { keyboard = false; paint(); });
  viewEl.addEventListener("keydown", function (event) {
    if (event.target !== viewEl || !D.ready) return;
    var d = ARROWS[event.key];
    if (d) {
      event.preventDefault(); keyboard = true;
      cursor = limit([cursor[0] + d[0] * step(event), cursor[1] + d[1] * step(event)]);
      reveal(cursor); paint();
      announce(where(cursor));
    } else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); keyboard = true; place(cursor); }
    else common(event);
  });
  function where(p) {
    // Words for the crosshair: its place in the photo and the color under it.
    var c = M.sample(pixels(), D.width, D.height, p[0], p[1], Math.max(2, D.width / 300));
    var name = c ? tr(M.colorName(c.rgb, [0.8, 0.8, 0.8])) : "";
    return tr("{x}% across, {y}% down, {color}.", {x: Math.round(p[0] / D.width * 100), y: Math.round(p[1] / D.height * 100), color: name});
  }
  function common(event) {
    if (event.key === "+" || event.key === "=") { event.preventDefault(); zoomKey(1.4); }
    else if (event.key === "-") { event.preventDefault(); zoomKey(1 / 1.4); }
    else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); undo(); }
  }
  function zoomKey(f) { var q = toView(cursor); zoom(f, q[0], q[1]); reveal(cursor); paint(); }
  function handleKey(key, event) {
    var d = ARROWS[event.key], h = handleFor(key);
    if (!h) return;
    if (d) {
      event.preventDefault();
      remember("move " + key);
      h.set(limit([h.p[0] + d[0] * step(event), h.p[1] + d[1] * step(event)]));
      h = handleFor(key); cursor = h.p.slice();
      reveal(h.p); paint(); results();
      announce(h.name);
    } else if ((event.key === "Delete" || event.key === "Backspace") && h.remove) { event.preventDefault(); removePicked(key); viewEl.focus({preventScroll: true}); }
    else common(event);
  }

  // ---------- The guide: one short instruction and where you are ----------
  function stage() {
    if (mode === "rf") { var s = D.strips[D.active]; return !s || !s.start ? 0 : !s.front ? 1 : 2; }
    var has = {};
    D.solutions.forEach(function (s) { has[s.kind] = (has[s.kind] || 0) + 1; });
    // Finished: every container of a sample, or a blank, four known solutions and an unknown in the student's own photo.
    if (has.blank && has.unknown && (D.sample ? D.solutions.length >= D.sample.vials.length : has.known >= 4)) return 3;
    return !has.blank ? 0 : (has.known || 0) < 2 ? 1 : 2;
  }
  function guideText() {
    var n = stage();
    if (mode === "rf") {
      if (n === 0) return tr("Tap the start line, right where the spot began.");
      if (n === 1) return tr("Tap the solvent front, straight up from the start.");
      return D.strips[D.active].spots.length ? tr("Tap another spot, or measure another strip.") : tr("Tap the middle of each spot.");
    }
    if (n === 0) return tr("Tap the blank, the container with plain water.");
    var open_ = D.solutions.filter(function (s) { return s.kind === "known" && !(s.conc > 0); })[0];
    if (open_) return tr("Type the concentration of this known solution.");
    if (n === 3) return D.sample ? tr("All marked. Compare with the answer.") : tr("All marked. Read the photo check, then copy your data.");
    if (n === 1) return tr("Tap the next known solution.");
    return D.solutions.some(function (s) { return s.kind === "unknown"; }) ? tr("Add more known solutions for a better line.") : tr("Tap more known solutions, then the unknown.");
  }
  function say(text) { $("say").textContent = text; announce(text); }
  function guide() {
    var el = $("guide"), n = stage(), names = mode === "rf" ? ["Start line", "Solvent front", "Spots"] : ["Blank", "Known solutions", "Unknown"];
    if (!el.firstChild) {
      el.append(node("ol", "zsa-pm-steps"), node("p", "zsa-pm-say"));
      el.lastChild.id = "zsa-pm-say";
    }
    var ol = el.firstChild;
    clear(ol);
    names.forEach(function (name, i) {
      var li = node("li", "zsa-pm-step"), done = i < n;
      li.append(node("span", "zsa-pm-stepn", done ? "\u2713" : String(i + 1)), node("span", "zsa-pm-stepname", tr(name)));
      li.firstChild.setAttribute("aria-hidden", "true");
      if (i === n) li.setAttribute("aria-current", "step");
      ol.appendChild(li);
    });
    $("say").textContent = D.ready ? guideText() : tr("Opening the photo.");
  }

  // ---------- The tools under the photo ----------
  function bar() {
    var el = $("bar");
    if (!el.firstChild) {
      var z = node("div", "zsa-pm-zoom");
      z.append(button("zsa-pm-tool", "minus", tr("Zoom out"), function () { zoom(1 / 1.5); }, true), button("zsa-pm-tool", "fit", tr("Show the whole photo"), function () { fitted = true; layout(); paint(); bar(); }, true),
        button("zsa-pm-tool", "plus", tr("Zoom in"), function () { zoom(1.5); }, true));
      el.append(button("zsa-pm-tool", "undo", tr("Undo"), undo), button("zsa-pm-tool", "trash", tr("Clear"), clearAll), z);
    }
  }
  function inspector() {
    var el = $("picked"), focus = document.activeElement && el.contains(document.activeElement) ? document.activeElement.id : "";
    clear(el);
    if (!D.ready) return;
    if (mode === "rf") {
      var s = D.strips[D.active];
      if (s) {
        var f = field("zsa-pm-name", tr("Strip name"), s.name, function (v) { remember("name " + D.active); s.name = v.slice(0, 12) || String(D.active + 1); paint(); results(); });
        f.lastChild.maxLength = 12;
        el.appendChild(f);
      }
      var t = node("label", "zsa-pm-check"), c = node("input");
      c.type = "checkbox"; c.id = "zsa-pm-useruler"; c.checked = D.ruler.on;
      c.addEventListener("change", function () {
        remember(); D.ruler.on = c.checked; refresh();
        announce(D.ruler.on ? tr("Drag the ends of the yellow line onto the ruler in the photo, then type the length between them.") : tr("Ruler off."));
      });
      t.append(c, icon("ruler"), node("span", "", tr("Use the ruler in the photo")));
      el.appendChild(t);
      if (D.ruler.on) {
        var l = field("zsa-pm-length", tr("Yellow line (cm)"), D.ruler.length > 0 ? String(D.ruler.length) : "", function (v) { remember("length"); D.ruler.length = M.readNumber(v) || 0; paint(); results(); });
        l.lastChild.inputMode = "decimal"; l.classList.add("zsa-pm-field--short");
        el.appendChild(l);
      }
      var on = D.picked && D.picked.charAt(0) === "p" ? D.picked : "";
      if (on) el.appendChild(button("zsa-pm-tool", "trash", tr("Remove spot"), function () { removePicked(on); }));
      else if (s && complete(s) && D.strips.length > 1) el.appendChild(button("zsa-pm-tool", "trash", tr("Remove strip"), function () { removeStrip(D.active); }));
    } else {
      var kinds = node("div", "zsa-pm-kinds");
      kinds.setAttribute("role", "group"); kinds.setAttribute("aria-label", tr("The next tap marks"));
      kinds.appendChild(node("span", "zsa-pm-kindslabel", tr("Next tap")));
      [["blank", "Blank"], ["known", "Known"], ["unknown", "Unknown"]].forEach(function (k) {
        var b = node("button", "zsa-btn zsa-pm-kind zsa-pm-kind--" + k[0], tr(k[1]));
        b.type = "button"; b.id = "zsa-pm-kind-" + k[0]; b.setAttribute("aria-pressed", String(D.next === k[0]));
        b.addEventListener("click", function () { D.next = k[0]; inspector(); announce(guideText()); });
        kinds.appendChild(b);
      });
      // A sample photo knows its own containers.
      if (!D.sample) el.appendChild(kinds);
      var q = D.solutions.filter(function (x) { return "c:" + x.id === D.picked; })[0];
      if (q && q.kind === "known") el.appendChild(concField("zsa-pm-conc", tr("Concentration ({unit})", {unit: D.unit}), q));
      var size = node("div", "zsa-pm-field"), lab = node("label", "", tr("Circle size")), range = node("input");
      range.type = "range"; range.id = lab.htmlFor = "zsa-pm-size"; range.min = String(Math.max(3, Math.round(D.width / 300))); range.max = String(Math.round(Math.max(D.width, D.height) / 22)); range.value = String(D.radius);
      range.addEventListener("input", function () { remember("size"); D.radius = Number(range.value); paint(); results(); });
      size.append(lab, range); el.appendChild(size);
      if (q) el.appendChild(button("zsa-pm-tool", "trash", tr("Remove circle"), function () { removePicked("c:" + q.id); }));
    }
    if (focus && root.querySelector("#" + focus)) root.querySelector("#" + focus).focus({preventScroll: true});
  }
  function field(id, text, value, fn) {
    var f = node("div", "zsa-pm-field"), l = node("label", "", text), i = node("input");
    l.htmlFor = i.id = id; i.type = "text"; i.value = value; i.autocomplete = "off"; i.spellcheck = false;
    i.addEventListener("input", function () { fn(i.value.trim()); });
    f.append(l, i);
    return f;
  }
  function concInput(id, q) {
    var i = node("input", "zsa-pm-concinput");
    i.type = "text"; i.inputMode = "decimal"; i.id = id; i.autocomplete = "off"; i.value = q.text;
    if (q.text && !(q.conc > 0)) i.setAttribute("aria-invalid", "true");
    i.addEventListener("input", function () {
      remember("conc " + q.id);
      q.text = i.value.trim(); q.conc = M.readNumber(q.text) || 0;
      if (q.text && !(q.conc > 0)) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid");
      paint(); guide(); results(i);
    });
    return i;
  }
  function concField(id, text, q) {
    var f = node("div", "zsa-pm-field zsa-pm-field--short"), l = node("label", "", text), i = concInput(id, q);
    l.htmlFor = id;
    f.append(l, i);
    return f;
  }

  // ---------- Results: the Rf chart ----------
  function paperNear(p) {
    // The brightest quarter of the pixels around a spot is the paper it sits on.
    var d = pixels(), r = Math.max(12, Math.round(D.width / 24)), list = [];
    for (var y = -r; y <= r; y += 3) for (var x = -r; x <= r; x += 3) {
      var X = Math.round(p[0] + x), Y = Math.round(p[1] + y);
      if (X < 0 || Y < 0 || X >= D.width || Y >= D.height) continue;
      var o = (Y * D.width + X) * 4;
      list.push([d[o] + d[o + 1] + d[o + 2], X, Y]);
    }
    list.sort(function (a, b) { return b[0] - a[0]; });
    var top = list.slice(0, Math.max(1, Math.floor(list.length / 4))), sum = [0, 0, 0];
    top.forEach(function (t) { var s = M.sample(d, D.width, D.height, t[1], t[2], 0.5); s.rgb.forEach(function (v, k) { sum[k] += v / top.length; }); });
    return sum;
  }
  function spotColor(t) {
    // Kept with the spot until it moves.
    var key = t.p.join();
    if (t.key !== key) {
      var c = M.sample(pixels(), D.width, D.height, t.p[0], t.p[1], Math.max(3, D.width / 170));
      t.key = key; t.css = M.css(c.rgb); t.color = M.colorName(c.rgb, paperNear(t.p));
    }
    return t;
  }
  function rfRows() {
    var mm = M.scale(D.ruler), rows = [];
    D.strips.forEach(function (s, i) {
      if (!complete(s)) return;
      s.spots.forEach(function (t, k) {
        var v = M.rf(s, t.p), len = mm ? M.length(s.start, s.front) * mm : NaN;
        rows.push({strip: i, name: s.name, n: k + 1, id: t.id, rf: v, spot: v * len, front: len, color: spotColor(t).color, css: t.css});
      });
    });
    return rows;
  }
  function rfSide(el) {
    var rows = rfRows(), s = D.strips[D.active], ruler = !!M.scale(D.ruler);
    var last = rows.filter(function (r) { return "p:" + r.strip + ":" + r.id === D.picked; })[0] || rows.filter(function (r) { return r.strip === D.active; }).slice(-1)[0];
    var big = node("div", "zsa-pm-big");
    if (last) {
      big.append(node("p", "zsa-pm-bigname", tr("Strip {strip}, spot {n} ({color})", {strip: last.name, n: last.n, color: tr(last.color)})));
      var v = node("p", "zsa-pm-value");
      v.append(node("span", "zsa-pm-symbol", "Rf = "), node("strong", "", rfText(last.rf)));
      big.appendChild(v);
      big.appendChild(node("p", "zsa-pm-how", last.rf < -0.005 || last.rf > 1.005 ? tr("Rf must be from 0 to 1. Check the start line and the solvent front.")
        : ruler ? tr("{spot} cm ÷ {front} cm", {spot: M.fmt(last.spot, 2), front: M.fmt(last.front, 2)}) : tr("The spot went {p}% as far as the solvent.", {p: Math.round(last.rf * 100)})));
    } else {
      big.append(node("p", "zsa-pm-bigname", tr("Your Rf value shows up here.")), node("p", "zsa-pm-how", tr("Rf = distance of the spot ÷ distance of the solvent")));
    }
    el.appendChild(big);
    el.appendChild(rfChart(rows));
    var row = node("div", "zsa-pm-row");
    row.appendChild(button("zsa-btn--primary", "plus", tr("Measure another strip"), newStrip));
    row.lastChild.id = "zsa-pm-another";
    if (!complete(s) || !s.spots.length) row.lastChild.setAttribute("aria-disabled", "true");
    answerButton(row);
    el.appendChild(row);
    answers(el);
  }
  function rfChart(rows) {
    // Every strip stretched to the same height, 0 at the start line and 1 at the solvent front, so spots can be compared.
    var list = D.strips.filter(complete), W = 340, H = 236, top = 30, bottom = 208, left = 34;
    var fig = svg("svg", {viewBox: "0 0 " + W + " " + H, "class": "zsa-pm-chart", role: "img"});
    fig.setAttribute("aria-label", rows.length ? tr("Rf chart. {list}.", {list: rows.map(function (r) { return tr("Strip {strip}, spot {n} ({color})", {strip: r.name, n: r.n, color: tr(r.color)}) + ": " + rfText(r.rf); }).join("; ")}) : tr("Rf chart, empty so far."));
    function Y(v) { return bottom - v * (bottom - top); }
    [0, 0.25, 0.5, 0.75, 1].forEach(function (v) {
      fig.append(svg("line", {x1: left, x2: W - 6, y1: Y(v), y2: Y(v), "class": v === 0 || v === 1 ? "zsa-pm-cedge" : "zsa-pm-cgrid"}), svg("text", {x: left - 6, y: Y(v) + 4, "text-anchor": "end", "class": "zsa-pm-ctext"}, String(v)));
    });
    var n = Math.max(3, list.length), pitch = (W - left - 10) / n, w = Math.min(44, pitch * 0.42);
    for (var i = 0; i < n; i++) {
      var s = list[i], x = left + 6 + pitch * i + (pitch - w) / 2 - (pitch > 60 ? 12 : 8);
      fig.appendChild(svg("rect", {x: x, y: top - 12, width: w, height: bottom - top + 24, rx: 4, "class": s ? "zsa-pm-cstrip" + (D.strips.indexOf(s) === D.active ? " zsa-pm-cstrip--on" : "") : "zsa-pm-cghost"}));
      if (!s) continue;
      fig.append(svg("line", {x1: x + 2, x2: x + w - 2, y1: Y(0), y2: Y(0), "class": "zsa-pm-cpencil"}), svg("line", {x1: x + 2, x2: x + w - 2, y1: Y(1), y2: Y(1), "class": "zsa-pm-cpencil"}));
      fig.appendChild(svg("text", {x: x + w / 2, y: H - 2, "text-anchor": "middle", "class": "zsa-pm-cname"}, s.name.length > 6 ? s.name.slice(0, 5) + "\u2026" : s.name));
      // Labels of close spots are pushed apart, in order of Rf.
      var mine = rows.filter(function (r) { return D.strips[r.strip] === s && isFinite(r.rf); }).sort(function (a, b) { return a.rf - b.rf; }), floor = Infinity;
      mine.forEach(function (r) {
        var y = Y(Math.max(-0.05, Math.min(1.05, r.rf))), ly = Math.min(y + 4, floor - 13);
        floor = ly;
        fig.append(svg("ellipse", {cx: x + w / 2, cy: y, rx: w * 0.36, ry: 8, fill: r.css, "class": "zsa-pm-cspot"}), svg("text", {x: x + w + 4, y: ly, "class": "zsa-pm-cvalue"}, rfText(r.rf)));
      });
    }
    return fig;
  }

  // ---------- Results: the calibration line ----------
  var CHANNELS = ["red", "green", "blue"];
  function readings() {
    var d = pixels();
    return D.solutions.map(function (s) {
      var key = s.p.join() + "/" + D.paper.join() + "/" + D.radius;
      if (s.key !== key) {
        s.key = key;
        s.spot = M.sample(d, D.width, D.height, s.p[0], s.p[1], D.radius);
        s.paper = M.sample(d, D.width, D.height, Math.max(0, Math.min(D.width - 1, s.p[0] + D.paper[0])), Math.max(0, Math.min(D.height - 1, s.p[1] + D.paper[1])), D.radius);
      }
      return {id: s.id, kind: s.kind, conc: s.conc, spot: s.spot, paper: s.paper};
    });
  }
  // Only a perfect fit reads 1.000.
  function r2Text(v) { return v < 1 && v >= 0.9995 ? M.fmt(Math.min(v, 0.9999), 4) : M.fmt(v, 3); }
  function byId(id) { return D.solutions.filter(function (s) { return s.id === id; })[0]; }
  function concText(v, top) { return M.fmt(v, M.digitsFor(top)); }
  function colorSide(el) {
    var c = M.calibrate(readings()), x = c.unknowns[0], big = node("div", "zsa-pm-big");
    // Each unknown stands alone: one that is too dark gets no number and does not hide the others.
    if (c.state === "ready" && c.unknowns.some(function (u) { return !u.dark; })) {
      c.unknowns.slice(0, 3).forEach(function (u) {
        if (u.dark) { big.appendChild(node("p", "zsa-pm-how", tr("{name} is too dark for the camera. Dilute it and take a new photo.", {name: unknownName(byId(u.id))}))); return; }
        var v = node("p", "zsa-pm-value");
        v.append(node("span", "zsa-pm-symbol", unknownName(byId(u.id)) + " \u2248 "), node("strong", "", concText(u.conc, c.max)), node("span", "zsa-pm-unit", " " + D.unit));
        big.appendChild(v);
        if (isFinite(u.low) && u.inside) big.appendChild(node("p", "zsa-pm-how", tr("Likely between {low} and {high} {unit}", {low: concText(u.low, c.max), high: concText(u.high, c.max), unit: D.unit})));
      });
      big.appendChild(node("p", "zsa-pm-estimate", tr("An estimate from a photo, not an absorbance reading.")));
    } else if (x && c.state === "bent") {
      big.append(node("p", "zsa-pm-bigname", tr("No answer yet.")), node("p", "zsa-pm-how", tr("Your known solutions don't make a straight line, so any answer would be a guess. See the photo check.")));
    } else if (c.state === "flat") {
      big.append(node("p", "zsa-pm-bigname", tr("No answer yet.")), node("p", "zsa-pm-how", tr("The color doesn't change steadily in this photo. Try a stronger or weaker set of solutions.")));
    } else if (x && c.state === "ready") {
      big.append(node("p", "zsa-pm-bigname", tr("No answer yet.")), node("p", "zsa-pm-how", tr("The unknown is too dark for the camera. Dilute it and take a new photo.")));
    } else {
      big.append(node("p", "zsa-pm-bigname", tr("The concentration shows up here.")), node("p", "zsa-pm-how", tr("Mark a blank, at least two known solutions, and the unknown. Five or more known solutions work best.")));
    }
    el.appendChild(big);
    el.appendChild(calChart(c));
    // On a wide screen the photo check sits under the photo, and on a small one after the result.
    (narrow.matches ? el : $("notes")).appendChild(checks(c));
    var row = node("div", "zsa-pm-row");
    answerButton(row);
    if (row.firstChild) el.appendChild(row);
    answers(el, c);
    return c;
  }
  function calChart(c) {
    var W = 340, H = 216, L = 48, R = 12, T = 12, B = 44, pw = W - L - R, ph = H - T - B;
    var fig = svg("svg", {viewBox: "0 0 " + W + " " + H, "class": "zsa-pm-chart", role: "img"});
    var concs = D.solutions.map(function (s) { return s.conc || 0; }), top = Math.max.apply(null, concs.concat(c.unknowns.map(function (u) { return c.state === "ready" && !u.dark ? Math.min(u.conc, c.max * 1.6) : 0; }), [0])) || 1;
    var ys = c.points.map(function (p) { return p.strength; }), high = Math.max.apply(null, ys.concat([0.1])) * 1.12;
    top *= 1.08;
    function X(v) { return L + v / top * pw; }
    function Y(v) { return T + ph - Math.max(-0.05 * high, v) / high * ph; }
    var xt = M.ticks(top), yt = M.ticks(high);
    xt.values.forEach(function (v) { fig.append(svg("line", {x1: X(v), x2: X(v), y1: T, y2: T + ph, "class": "zsa-pm-cgrid"}), svg("text", {x: X(v), y: T + ph + 18, "text-anchor": "middle", "class": "zsa-pm-ctext"}, M.fmt(v, xt.digits))); });
    yt.values.forEach(function (v) { fig.append(svg("line", {x1: L, x2: L + pw, y1: Y(v), y2: Y(v), "class": "zsa-pm-cgrid"}), svg("text", {x: L - 10, y: Y(v) + 4, "text-anchor": "end", "class": "zsa-pm-ctext"}, M.fmt(v, yt.digits))); });
    fig.append(svg("text", {x: L + pw / 2, y: H - 4, "text-anchor": "middle", "class": "zsa-pm-cname"}, tr("Concentration ({unit})", {unit: D.unit})),
      svg("text", {x: 11, y: T + ph / 2, "text-anchor": "middle", "class": "zsa-pm-cname", transform: "rotate(-90 11 " + (T + ph / 2) + ")"}, tr("Color strength")));
    if (c.fit) {
      var x1 = Math.min(top, Math.max(c.max, c.unknowns[0] && !c.unknowns[0].dark ? c.unknowns[0].conc : 0) * 1.04);
      fig.appendChild(svg("line", {x1: X(0), y1: Y(c.fit.b), x2: X(x1), y2: Y(c.fit.m * x1 + c.fit.b), "class": "zsa-pm-cline" + (c.state === "bent" ? " zsa-pm-cline--bent" : "")}));
    }
    if (c.state === "ready") c.unknowns.forEach(function (u) {
      if (u.dark || u.conc < 0 || u.conc > top) return;
      fig.append(svg("path", {d: "M" + L + " " + Y(u.strength) + "H" + X(u.conc) + "V" + (T + ph), "class": "zsa-pm-cdrop"}));
    });
    c.points.forEach(function (p) {
      var s = byId(p.id);
      if (p.kind === "unknown") {
        var u = c.unknowns.filter(function (q) { return q.id === p.id; })[0];
        if (c.state !== "ready" || u.dark || u.conc < 0 || u.conc > top) return;
        var x = X(u.conc), y = Y(u.strength);
        fig.append(svg("path", {d: "M" + x + " " + (y - 9) + "l9 9-9 9-9-9z", fill: M.css(s.spot.rgb), "class": "zsa-pm-cx"}), svg("text", {x: x + (x > W - 40 ? -14 : 13), y: y + 15, "text-anchor": x > W - 40 ? "end" : "start", "class": "zsa-pm-cvalue"}, unknownName(s)));
      } else if (p.kind === "blank" || p.conc > 0) {
        fig.appendChild(svg("circle", {cx: X(p.conc), cy: Y(p.strength), r: 6, fill: p.used ? M.css(s.spot.rgb) : "none", "class": p.used ? "zsa-pm-cdot" : "zsa-pm-cdot zsa-pm-cdot--out"}));
      }
    });
    var words = c.fit ? tr("Calibration line: color strength rises {m} for each {unit}, R² = {r2}.", {m: M.fmt(c.fit.m, c.fit.m < 0.1 ? 4 : 2), unit: D.unit, r2: r2Text(c.fit.r2)}) : tr("Calibration line, not enough points yet.");
    fig.setAttribute("aria-label", words + " " + tr("The numbers are in the table below."));
    return fig;
  }
  function names(c, kind) { return c.problems.filter(function (p) { return p.kind === kind; }).map(function (p) { return label(byId(p.id)); }).join(", "); }
  function checks(c) {
    // The photo check: what makes this photo good or bad to measure, each line with a mark and words, not only color.
    var ul = node("ul", "zsa-pm-checks");
    ul.setAttribute("aria-label", tr("Photo check"));
    function item(ok, text) {
      var li = node("li", "zsa-pm-checkitem zsa-pm-checkitem--" + (ok ? "ok" : "fix"));
      li.append(icon(ok ? "check" : "warn"), node("span", "zsa-sr-only", ok ? tr("Good:") : tr("Fix:")), node("span", "", text));
      ul.appendChild(li);
    }
    if (!D.solutions.length) return ul;
    var paper = names(c, "paper"), glare = names(c, "glare"), edge = names(c, "edge"), dark = names(c, "dark");
    if (paper) item(false, tr("Move the squares onto white paper: {list}", {list: paper}));
    else if (c.light > 0.12) item(true, tr("Light changes {p}% across the photo. The paper squares correct for it.", {p: Math.round(c.light * 100)}));
    else item(true, tr("The light is even."));
    if (glare) item(false, tr("Glare or too bright: {list}", {list: glare}));
    if (edge) item(false, tr("An edge or a shadow is inside the circle: {list}", {list: edge}));
    if (!glare && !edge) item(true, tr("No glare in the circles."));
    if (dark) item(false, tr("Too dark for the camera, so left out: {list}", {list: dark}));
    if (c.fit && c.fit.n >= 3) {
      var r2 = {r2: r2Text(c.fit.r2)};
      if (c.quality === "good") item(true, tr("The known solutions make a straight line (R² = {r2}).", r2));
      else item(false, c.quality === "fair" ? tr("The line is a bit bent (R² = {r2}). Check the weakest and strongest solutions.", r2) : tr("The known solutions don't make a straight line (R² = {r2}).", r2));
      if (c.fit.n < 5) item(false, tr("Only {n} points on the line. Add more known solutions.", {n: c.fit.n}));
      if (c.state === "ready") c.unknowns.forEach(function (u) {
        if (!u.inside && !u.dark) item(false, tr("{name} is outside your known solutions, so this is a guess.", {name: unknownName(byId(u.id))}));
      });
    }
    return ul;
  }

  // ---------- Checking against a sample's known answers ----------
  function answerButton(row) {
    if (!D.sample) return;
    var b = button("zsa-pm-ghost", "check", D.answer ? tr("Hide the answers") : tr("Compare with the answers"), function () { D.answer = !D.answer; results(); $("answers").focus({preventScroll: true}); });
    b.id = "zsa-pm-answers"; b.setAttribute("aria-expanded", String(D.answer));
    row.appendChild(b);
  }
  function answers(el, c) {
    if (!D.sample || !D.answer) return;
    var a = node("div", "zsa-pm-answers");
    if (D.id === "strips") {
      a.appendChild(node("p", "", tr("Nick Zorn measured these same strips by hand:")));
      var ul = node("ul");
      D.sample.answers.forEach(function (r) { ul.appendChild(node("li", "", tr("Strip {strip}: {list}", {strip: r[0], list: r[1]}))); });
      a.append(ul, node("p", "zsa-pm-small", tr("Within 0.03 is a good match. R and Y have no pencil line at the solvent front, so he estimated theirs.")));
    } else if (mode === "rf") a.appendChild(node("p", "", tr("This picture was drawn with Rf values of {list}.", {list: D.sample.answers[0][1]})));
    else {
      var u = c && c.state === "ready" && c.unknowns.filter(function (q) { return !q.dark; })[0], t = {conc: String(D.sample.answer), unit: D.unit};
      if (u) t.off = Math.round(Math.abs(u.conc - D.sample.answer) / D.sample.answer * 100);
      a.appendChild(node("p", "", u ? tr("The picture was made with X = {conc} {unit}. You are {off}% off.", t) : tr("The picture was made with X = {conc} {unit}.", t)));
    }
    el.appendChild(a);
  }

  // ---------- The table ----------
  function rfTable() {
    var rows = rfRows(), ruler = !!M.scale(D.ruler), head = [tr("Strip"), tr("Spot"), tr("Color")];
    if (ruler) head.push(tr("Spot distance (cm)"), tr("Solvent distance (cm)"));
    head.push("Rf");
    return {head: head, rows: rows, text: rows.map(function (r) {
      return [r.name, String(r.n), tr(r.color)].concat(ruler ? [M.plain(r.spot, 2), M.plain(r.front, 2)] : [], [M.plain(r.rf, 2)]); })};
  }
  function colorTable(c) {
    var rows = D.solutions.map(function (s) { var p = c.points.filter(function (q) { return q.id === s.id; })[0]; return {s: s, p: p}; });
    return {head: [tr("Solution"), tr("Concentration ({unit})", {unit: D.unit}), tr("Color strength"), tr("Used?")], rows: rows, text: rows.map(function (r) {
      var u = c.unknowns.filter(function (q) { return q.id === r.s.id; })[0];
      var conc = r.s.kind === "blank" ? "0" : r.s.kind === "known" ? r.s.text : c.state === "ready" && !u.dark ? M.plain(u.conc, M.digitsFor(c.max)) : "";
      return [r.s.kind === "blank" ? tr("Blank") : r.s.kind === "unknown" ? unknownName(r.s) : tr("Known"), conc, r.p ? M.plain(r.p.strength, 3) : "", r.s.kind === "unknown" || !c.fit ? "" : r.p && r.p.used ? tr("yes") : tr("no")];
    })};
  }
  var lastTable = null;
  function drawTable(c, keep) {
    var wrap = $("tablewrap"), t = lastTable = mode === "rf" ? rfTable() : colorTable(c);
    if (keep) {
      // Typing in the table: change the other cells and leave the field alone.
      wrap.querySelectorAll("tbody tr").forEach(function (row, i) { row.querySelectorAll("[data-zsa-pm-col]").forEach(function (cell) { cell.textContent = t.text[i][Number(cell.getAttribute("data-zsa-pm-col"))].replace("-", "\u2212"); }); });
      return;
    }
    clear(wrap);
    if (!t.rows.length) { wrap.appendChild(node("p", "zsa-pm-small", tr("Your measurements show up here."))); return; }
    var table = node("table", "zsa-pm-table"), tr1 = node("tr");
    table.appendChild(node("caption", "zsa-sr-only", mode === "rf" ? tr("Rf values") : tr("Solutions and color strength")));
    t.head.forEach(function (h) { var th = node("th", "", h); th.scope = "col"; tr1.appendChild(th); });
    var last = node("th"); last.scope = "col"; last.appendChild(node("span", "zsa-sr-only", tr("Remove"))); tr1.appendChild(last);
    table.appendChild(node("thead")).appendChild(tr1);
    var body = table.appendChild(node("tbody"));
    t.rows.forEach(function (r, i) {
      var row = node("tr"), key = mode === "rf" ? "p:" + r.strip + ":" + r.id : "c:" + r.s.id, name;
      t.text[i].forEach(function (v, k) {
        var cell = node(k ? "td" : "th");
        if (!k) cell.scope = "row";
        var chip = mode === "rf" ? k === 2 : k === 0;
        if (chip) {
          var dot = node("span", "zsa-pm-chip"); dot.style.setProperty("background", mode === "rf" ? r.css : M.css(r.s.spot.rgb)); dot.setAttribute("aria-hidden", "true");
          cell.append(dot, node("span", "", v));
        } else if (mode === "color" && k === 1 && r.s.kind === "known") {
          var input = concInput("zsa-pm-tconc-" + r.s.id, r.s);
          input.setAttribute("aria-label", tr("Concentration of known solution {n} ({unit})", {n: i, unit: D.unit}));
          cell.appendChild(input);
        } else { cell.setAttribute("data-zsa-pm-col", String(k)); cell.textContent = v.replace("-", "\u2212"); }
        row.appendChild(cell);
      });
      name = mode === "rf" ? tr("Spot {n}, strip {strip}", {n: r.n, strip: r.name}) : solutionName(r.s);
      var td = node("td"), b = node("button", "zsa-btn zsa-pm-x", "\u00d7");
      b.type = "button"; b.setAttribute("aria-label", tr("Remove: {name}", {name: name}));
      b.addEventListener("click", function () { removePicked(key); ($("tablewrap").querySelector(".zsa-pm-x") || $("copy")).focus(); });
      td.appendChild(b); row.appendChild(td);
      body.appendChild(row);
    });
    wrap.appendChild(table);
  }
  function dataTools() {
    var el = $("data-tools");
    clear(el);
    if (mode === "color") {
      var f = node("div", "zsa-pm-field zsa-pm-field--inline"), l = node("label", "", tr("Unit")), s = node("select");
      l.htmlFor = s.id = "zsa-pm-unit";
      UNITS.forEach(function (u) { var o = node("option", "", u); o.value = u; o.selected = u === D.unit; s.appendChild(o); });
      s.addEventListener("change", function () { remember(); D.unit = s.value; refresh(); });
      f.append(l, s); el.appendChild(f);
    }
    var c = button("zsa-btn--primary", "copy", tr("Copy data"), copy);
    c.id = "zsa-pm-copy";
    el.append(c, button("", "down", tr("Download CSV"), csv), button("", "down", tr("Download marked photo"), picture));
  }
  function status(text) { $("copied").textContent = text; }
  function full() { return [lastTable.head].concat(lastTable.text); }
  function copy() {
    if (!lastTable || !lastTable.rows.length) { status(tr("There is nothing to copy yet. Mark the photo first.")); return; }
    var text = M.table(full(), "\t");
    function done() { status(tr("Copied. Paste it into your worksheet or a spreadsheet.")); }
    function fallback() {
      var area = root.querySelector(".zsa-pm-copyarea") || node("textarea", "zsa-pm-copyarea");
      area.value = text; area.readOnly = true; area.setAttribute("aria-label", tr("Your data"));
      $("copied").after(area); area.focus(); area.select();
      status(tr("Your data is selected. Press Ctrl+C, or Command+C on a Mac."));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  function save(blob, name) {
    var url = URL.createObjectURL(blob), a = node("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    status(tr("Downloaded {name}.", {name: name}));
  }
  function csv() {
    if (!lastTable || !lastTable.rows.length) { status(tr("There is nothing to copy yet. Mark the photo first.")); return; }
    // The mark at the start tells a spreadsheet the file is UTF-8, so accents in Spanish survive.
    save(new Blob(["\ufeff" + M.table(full(), ",")], {type: "text/csv"}), "photo-measurements.csv");
  }
  function picture() {
    if (!D.ready) return;
    // The marks drawn again at the photo's own size, so the saved picture stays sharp.
    var c = document.createElement("canvas"), g = c.getContext("2d"), u = Math.max(D.width, D.height) / 700;
    c.width = D.width; c.height = D.height;
    g.drawImage(D.canvas, 0, 0);
    g.lineCap = "round"; g.textBaseline = "middle"; g.textAlign = "center";
    function line(a, b, color) { [["#0b1730", 5], [color, 2.4]].forEach(function (s) { g.strokeStyle = s[0]; g.lineWidth = s[1] * u; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }); }
    function ring(p, r, color) { [["#0b1730", 5], [color, 2.4]].forEach(function (s) { g.strokeStyle = s[0]; g.lineWidth = s[1] * u; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.stroke(); }); }
    function tag(x, y, text) {
      g.font = "700 " + 14 * u + "px system-ui, sans-serif";
      var w = g.measureText(text).width + 12 * u, h = 21 * u;
      x = Math.max(w / 2 + 2, Math.min(D.width - w / 2 - 2, x)); y = Math.max(h / 2 + 2, Math.min(D.height - h / 2 - 2, y));
      g.fillStyle = "#0b1730"; g.fillRect(x - w / 2, y - h / 2, w, h); g.fillStyle = "#ffffff"; g.fillText(text, x, y + u);
    }
    if (mode === "rf") D.strips.forEach(function (s) {
      if (!complete(s)) return;
      var n = M.length(s.start, s.front), ux = (s.front[0] - s.start[0]) / n, uy = (s.front[1] - s.start[1]) / n, half = n * 0.12;
      line(s.start, s.front, "#ffffff");
      [[s.start, "#5eead4"], [s.front, "#fcd34d"]].forEach(function (e) { line([e[0][0] + uy * half, e[0][1] - ux * half], [e[0][0] - uy * half, e[0][1] + ux * half], e[1]); });
      tag(s.front[0] + ux * 20 * u, s.front[1] + uy * 20 * u, s.name);
      s.spots.forEach(function (t) { ring(t.p, 9 * u, "#ff9ecb"); tag(t.p[0] - uy * 34 * u, t.p[1] + ux * 34 * u, rfText(M.rf(s, t.p))); });
    });
    else D.solutions.forEach(function (s) {
      ring(s.p, D.radius, "#ffffff");
      tag(s.p[0], s.p[1] - D.radius - 16 * u, s.kind === "known" ? label(s) + " " + D.unit : label(s));
    });
    c.toBlob(function (blob) { if (blob) save(blob, "marked-photo.jpg"); }, "image/jpeg", 0.9);
  }

  // ---------- Tips ----------
  var TIPS = {
    rf: [["flat", "Lay it flat", "Tape the strip to a dark table."], ["above", "Shoot from straight above", "A slanted photo squeezes one end."], ["pencil", "Mark the front in pencil", "Do it before the strip dries."], ["ruler", "Add a ruler", "Only if you need centimeters."]],
    color: [["one", "One photo for everything", "The camera changes its brightness for every new photo."], ["paper", "White paper behind", "Leave some showing beside each container."], ["same", "Same containers", "Same size, same kind of glass."], ["shade", "Soft light, no flash", "Move until you see no reflections."]]
  };
  function tips() {
    var ul = $("tiplist");
    clear(ul);
    TIPS[mode].forEach(function (t) {
      var li = node("li", "zsa-pm-tip"), d = node("div");
      d.append(node("strong", "", tr(t[1])), node("span", "", tr(t[2])));
      li.append(icon(t[0]), d);
      ul.appendChild(li);
    });
  }

  // ---------- Modes and photos ----------
  function chooser() {
    var el = $("modes");
    clear(el);
    [["rf", "strip", "Rf values"], ["color", "drop", "Concentration"]].forEach(function (m) {
      var b = button("zsa-pm-mode", m[1], tr(m[2]), function () { if (mode === m[0]) return; fileError(""); choose(m[0], current[m[0]]); $("mode-" + m[0]).focus(); announce(tr(m[2]) + ". " + guideText()); });
      b.id = "zsa-pm-mode-" + m[0]; b.setAttribute("aria-pressed", String(mode === m[0]));
      el.appendChild(b);
    });
    var s = $("samples");
    clear(s);
    ORDER[mode].concat(docs["own-" + mode] ? ["own-" + mode] : []).forEach(function (id) {
      var x = SAMPLES[id], b = node("button", "zsa-btn zsa-pm-sample"), words = node("span", "zsa-pm-samplewords");
      b.type = "button"; b.id = "zsa-pm-photo-" + id; b.setAttribute("aria-pressed", String(current[mode] === id));
      if (x) { var img = node("img"); img.src = x.file; img.alt = ""; img.width = 56; img.height = 48; b.appendChild(img); }
      words.append(node("strong", "", x ? tr(x.title) : tr("Your photo")), node("span", "", x ? tr(x.note) : tr("On this device")));
      b.appendChild(words);
      b.addEventListener("click", function () { fileError(""); choose(mode, id); $("photo-" + id).focus(); announce(tr("{title} open. {step}", {title: x ? tr(x.title) : tr("Your photo"), step: guideText()})); });
      s.appendChild(b);
    });
  }
  function results(typing) {
    var el = $("side"), inSide = document.activeElement && el.contains(document.activeElement) ? document.activeElement.id : "", c = null;
    clear(el); clear($("notes"));
    if (D.ready) { if (mode === "rf") rfSide(el); else c = colorSide(el); drawTable(c, typing && typing.id.indexOf("zsa-pm-tconc") === 0); }
    if (inSide && root.querySelector("#" + inSide)) root.querySelector("#" + inSide).focus({preventScroll: true});
  }
  function refresh() { guide(); paint(); bar(); inspector(); results(); if (mode === "color") dataTools(); }
  function show() {
    fitted = true;
    root.classList.toggle("zsa-pm--color", mode === "color");
    $("loading").hidden = D.ready;
    if (!D.ready) $("loading").textContent = tr("Opening the photo.");
    chooser(); guide(); layout();
    cursor = D.ready ? [Math.round(D.width / 2), Math.round(D.height / 2)] : [0, 0];
    hover = null; keyboard = false;
    dataTools(); tips(); status("");
    var area = root.querySelector(".zsa-pm-copyarea");
    if (area) area.remove();
    paint(); bar(); inspector(); results();
  }
  $("file").addEventListener("change", function () { own($("file").files && $("file").files[0]); $("file").value = ""; });
  ["dragover", "drop"].forEach(function (type) {
    root.addEventListener(type, function (event) {
      if (!event.dataTransfer || Array.from(event.dataTransfer.types || []).indexOf("Files") < 0) return;
      event.preventDefault();
      if (type === "drop") own(event.dataTransfer.files[0]);
    });
  });
  document.addEventListener("paste", function (event) {
    var f = event.clipboardData && Array.from(event.clipboardData.files || []).filter(function (x) { return x.type.indexOf("image/") === 0; })[0];
    if (f) { event.preventDefault(); own(f); }
  });
  var resized = 0, wasNarrow = narrow.matches;
  function onResize() {
    window.cancelAnimationFrame(resized);
    resized = window.requestAnimationFrame(function () { layout(); paint(); if (narrow.matches !== wasNarrow) { wasNarrow = narrow.matches; results(); } });
  }
  window.addEventListener("resize", onResize);
  // The stage can also change width with no window resize, for example when the page grows and a scroll bar appears.
  if (window.ResizeObserver) new ResizeObserver(function () { if (viewEl.clientWidth !== box.w) onResize(); }).observe(viewEl);

  // ---------- Back link, language guard and the first photo ----------
  var from = M.safeFrom(new URLSearchParams(location.search).get("from"));
  $("back").href = from || "https://zornscience.org/" + (lang === "es" ? "es/" : "") + "science/ap-chemistry/unit-3-properties-of-substances-and-mixtures/3-9-separation-of-solutions-and-mixtures/";
  if (i18n && i18n.guard) i18n.guard(function () { return touched ? "data" : false; });
  choose(new URLSearchParams(location.search).get("mode") === "color" ? "color" : "rf", new URLSearchParams(location.search).get("mode") === "color" ? "copper" : "strips");
}());
