// Video Analysis Lab: the page. The clip chooser and the student's own video, frame drawing and stepping, the
// marking area (ruler, origin, crosshair and marks, by pointer or keyboard), the data table, the two graphs with
// their fits, Copy data and the CSV, the back link and the live region. The math is in model.js, reached through a
// "zsa-va:request-model" event on the root (no globals). Every sentence is one full template from data.js.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="video-analysis-lab"]');
  if (!root) return;
  var M, i18n;
  root.dispatchEvent(new CustomEvent("zsa-va:request-model", {detail: {receive: function (value) { M = value; }}}));
  if (!M) return;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  function tr(text, values) {
    values = values || {};
    if (i18n) return i18n.text(text, values);
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k] === undefined ? m : values[k]; });
  }
  var SVG = "http://www.w3.org/2000/svg";
  function $(id) { return root.querySelector("#zsa-va-" + id); }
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
  var liveTimer = 0;
  function announce(text) {
    var live = $("live");
    live.textContent = "";
    window.clearTimeout(liveTimer);
    // A fresh node after a tick, so the same words twice are still read.
    liveTimer = window.setTimeout(function () { live.textContent = text; }, 50);
  }

  var canvas = $("canvas"), ctx = canvas.getContext("2d"), overlay = $("overlay");
  // One state per video: switching between the clips keeps each clip's marks, ruler and origin. The own video's
  // state starts again when a new file is opened.
  var states = {};
  function fresh(c) {
    return {id: c.id, width: c.width, height: c.height, frames: c.frames, fps: c.fps, slow: 1, frame: 0, points: {},
      order: [], ruler: {a: c.ruler.a.slice(), b: c.ruler.b.slice(), length: c.ruler.length}, rulerMoved: false,
      origin: c.origin.slice(), cursor: [Math.round(c.width / 2), Math.round(c.height / 2)],
      fits: {x: c.fits.x, y: c.fits.y}, ready: true};
  }
  M.CLIPS.forEach(function (c) { states[c.id] = fresh(c); });
  states.own = {id: "own", width: 640, height: 360, frames: 1, fps: 30, slow: 1, frame: 0, points: {}, order: [],
    ruler: {a: [240, 300], b: [400, 300], length: 1}, rulerMoved: false, origin: [60, 330], cursor: [320, 180],
    fits: {x: "linear", y: "quadratic"}, ready: false};
  var S = states.drop;
  var advance = 2;

  // ---------- Frame sources ----------
  var sheets = {};
  function sheet(c) {
    if (!sheets[c.id]) {
      var img = new Image();
      img.decoding = "async";
      img.addEventListener("load", function () { if (S.id === c.id) draw(); });
      img.src = c.file;
      sheets[c.id] = img;
    }
    return sheets[c.id];
  }
  var video = document.createElement("video"), videoUrl = null, seeking = false, wanted = -1;
  video.muted = true; video.preload = "auto"; video.playsInline = true;
  video.addEventListener("seeked", function () {
    seeking = false;
    if (S.id === "own" && S.ready) ctx.drawImage(video, 0, 0, S.width, S.height);
    if (wanted >= 0 && wanted !== S.frame) seekTo(S.frame);
    wanted = -1;
  });
  function seekTo(frame) {
    if (seeking) { wanted = frame; return; }
    seeking = true;
    // The middle of the frame, so rounding never lands on the neighbor.
    video.currentTime = Math.min((frame + 0.5) / S.fps, Math.max(0, video.duration - 0.001));
  }
  function draw() {
    if (S.id === "own") {
      if (S.ready) seekTo(S.frame);
      return;
    }
    var c = M.clip(S.id), img = sheet(c);
    if (!img.complete || !img.naturalWidth) return;
    var col = S.frame % c.cols, row = Math.floor(S.frame / c.cols);
    ctx.drawImage(img, col * c.width, row * c.height, c.width, c.height, 0, 0, c.width, c.height);
  }

  // ---------- The marking area ----------
  var phone = matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
  var layer = {}, drag = null;
  function handleSize() {
    var box = overlay.getBoundingClientRect();
    return box.width ? 11 * S.width / box.width : 11;
  }
  function buildOverlay() {
    while (overlay.firstChild) overlay.removeChild(overlay.firstChild);
    overlay.setAttribute("viewBox", "0 0 " + S.width + " " + S.height);
    layer.axes = svg("g", {"class": "zsa-va-axes", "aria-hidden": "true"});
    layer.trail = svg("g", {"class": "zsa-va-trail", "aria-hidden": "true"});
    layer.ruler = svg("g", {"class": "zsa-va-ruler"});
    layer.cursor = svg("g", {"class": "zsa-va-cursor", "aria-hidden": "true"});
    overlay.append(layer.axes, layer.trail, layer.ruler, layer.cursor);
    layer.rulerLine = svg("line", {"class": "zsa-va-rulerline", "aria-hidden": "true"});
    layer.rulerLabel = svg("text", {"class": "zsa-va-rulerlabel", "aria-hidden": "true"});
    layer.ends = ["a", "b"].map(function (key, i) {
      var g = svg("g", {"class": "zsa-va-handle", tabindex: "0", role: "button", "data-zsa-va-handle": key});
      g.append(svg("circle", {"class": "zsa-va-hit"}), svg("circle", {"class": "zsa-va-dot"}));
      g.setAttribute("aria-label", "");
      return g;
    });
    layer.ruler.append(layer.rulerLine, layer.rulerLabel, layer.ends[0], layer.ends[1]);
    layer.origin = svg("g", {"class": "zsa-va-handle zsa-va-originhandle", tabindex: "0", role: "button", "data-zsa-va-handle": "origin"});
    layer.origin.append(svg("circle", {"class": "zsa-va-hit"}), svg("circle", {"class": "zsa-va-odot"}));
    overlay.appendChild(layer.origin);
    [layer.ends[0], layer.ends[1], layer.origin].forEach(function (h) {
      h.addEventListener("keydown", function (event) { nudgeHandle(h.getAttribute("data-zsa-va-handle"), event); });
    });
    paint();
  }
  function handlePoint(key) { return key === "origin" ? S.origin : S.ruler[key]; }
  function handleLabel(key) {
    var p = handlePoint(key);
    var name = key === "origin" ? "Origin" : key === "a" ? "Ruler end 1" : "Ruler end 2";
    return tr("{name}, at {x}, {y} pixels. Move it with the arrow keys.", {name: tr(name), x: Math.round(p[0]), y: Math.round(p[1])});
  }
  function paint() {
    if (!layer.axes) return;
    var r = handleSize();
    // Axes through the origin, with arrows toward positive x (right) and positive y (up).
    while (layer.axes.firstChild) layer.axes.removeChild(layer.axes.firstChild);
    var o = S.origin;
    // On a small screen put +y on the clear side of the falling clip's meter stick.
    var leftLabel = phone.matches && S.id === "drop" && o[0] > 2.2 * r;
    layer.axes.append(
      svg("line", {x1: 0, y1: o[1], x2: S.width, y2: o[1], "class": "zsa-va-axis"}),
      svg("line", {x1: o[0], y1: 0, x2: o[0], y2: S.height, "class": "zsa-va-axis"}),
      svg("text", {x: Math.min(S.width - r, o[0] + 3 * r), y: o[1] - r * 0.6, "class": "zsa-va-axislabel", "font-size": r * 1.5}, "+x"),
      svg("text", {x: leftLabel ? o[0] - 0.25 * r : o[0] + r * 0.6,
        "text-anchor": leftLabel ? "end" : "start", y: Math.max(r * 1.6, o[1] - 3 * r), "class": "zsa-va-axislabel", "font-size": r * 1.5}, "+y"));
    // The marks: a trail of every frame, the current frame's mark larger.
    while (layer.trail.firstChild) layer.trail.removeChild(layer.trail.firstChild);
    Object.keys(S.points).forEach(function (f) {
      var p = S.points[f], here = Number(f) === S.frame;
      layer.trail.appendChild(svg("circle", {cx: p[0], cy: p[1], r: here ? r * 0.55 : r * 0.32, "class": here ? "zsa-va-mark zsa-va-mark--now" : "zsa-va-mark"}));
    });
    var a = S.ruler.a, b = S.ruler.b;
    layer.rulerLine.setAttribute("x1", a[0]); layer.rulerLine.setAttribute("y1", a[1]);
    layer.rulerLine.setAttribute("x2", b[0]); layer.rulerLine.setAttribute("y2", b[1]);
    layer.rulerLine.setAttribute("stroke-width", r * 0.2);
    layer.rulerLabel.setAttribute("x", (a[0] + b[0]) / 2);
    layer.rulerLabel.setAttribute("y", (a[1] + b[1]) / 2 - r * 0.9);
    layer.rulerLabel.setAttribute("font-size", r * 1.4);
    layer.rulerLabel.textContent = M.fmt(S.ruler.length, 2) + " m";
    layer.ends.forEach(function (g) {
      var key = g.getAttribute("data-zsa-va-handle"), p = handlePoint(key);
      g.setAttribute("transform", "translate(" + p[0] + " " + p[1] + ")");
      g.firstChild.setAttribute("r", r * (phone.matches ? 2.05 : 1.6));
      g.lastChild.setAttribute("r", r * 0.6);
      g.setAttribute("aria-label", handleLabel(key));
    });
    layer.origin.setAttribute("transform", "translate(" + o[0] + " " + o[1] + ")");
    layer.origin.firstChild.setAttribute("r", r * 1.6);
    layer.origin.lastChild.setAttribute("r", r * 0.45);
    layer.origin.setAttribute("aria-label", handleLabel("origin"));
    // The keyboard crosshair shows only while the marking area has keyboard focus.
    while (layer.cursor.firstChild) layer.cursor.removeChild(layer.cursor.firstChild);
    if (keyboardFocus) {
      var c = S.cursor, L = r * 1.3;
      layer.cursor.append(svg("line", {x1: c[0] - L, y1: c[1], x2: c[0] + L, y2: c[1]}), svg("line", {x1: c[0], y1: c[1] - L, x2: c[0], y2: c[1] + L}),
        svg("circle", {cx: c[0], cy: c[1], r: r * 0.7}));
      layer.cursor.setAttribute("stroke-width", r * 0.2);
    }
  }
  function framePoint(event) {
    var m = overlay.getScreenCTM();
    if (!m) return null;
    var pt = overlay.createSVGPoint();
    pt.x = event.clientX; pt.y = event.clientY;
    var p = pt.matrixTransform(m.inverse());
    return [Math.max(0, Math.min(S.width, p.x)), Math.max(0, Math.min(S.height, p.y))];
  }
  function moveHandle(key, p) {
    if (key === "origin") S.origin = p;
    else { S.ruler[key] = p; S.rulerMoved = true; }
    paint(); update();
  }
  overlay.addEventListener("pointerdown", function (event) {
    if (!S.ready || event.button > 0) return;
    var handle = event.target.closest && event.target.closest("[data-zsa-va-handle]");
    if (handle) {
      event.preventDefault();
      drag = {key: handle.getAttribute("data-zsa-va-handle"), id: event.pointerId};
      if (overlay.setPointerCapture) overlay.setPointerCapture(event.pointerId);
      handle.focus({preventScroll: true});
      return;
    }
    var p = framePoint(event);
    if (!p) return;
    event.preventDefault();
    mark(p);
  });
  overlay.addEventListener("pointermove", function (event) {
    if (!drag || event.pointerId !== drag.id) return;
    var p = framePoint(event);
    if (p) moveHandle(drag.key, [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    var key = drag.key;
    drag = null;
    announce(handleLabel(key));
  }
  overlay.addEventListener("pointerup", endDrag);
  overlay.addEventListener("pointercancel", endDrag);
  function step(event) { return event.shiftKey ? 10 : 1; }
  var ARROWS = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
  function nudgeHandle(key, event) {
    var d = ARROWS[event.key];
    if (!d) return;
    event.preventDefault(); event.stopPropagation();
    var p = handlePoint(key), s = step(event);
    moveHandle(key, [Math.max(0, Math.min(S.width, p[0] + d[0] * s)), Math.max(0, Math.min(S.height, p[1] + d[1] * s))]);
    announce(handleLabel(key));
  }
  var keyboardFocus = false;
  overlay.addEventListener("focus", function () { keyboardFocus = true; paint(); });
  overlay.addEventListener("blur", function () { keyboardFocus = false; paint(); });
  overlay.addEventListener("keydown", function (event) {
    if (event.target !== overlay || !S.ready) return;
    var d = ARROWS[event.key];
    if (d) {
      event.preventDefault();
      var s = step(event);
      S.cursor = [Math.max(0, Math.min(S.width, S.cursor[0] + d[0] * s)), Math.max(0, Math.min(S.height, S.cursor[1] + d[1] * s))];
      paint();
      announce(tr("Crosshair at {x}, {y} pixels.", {x: S.cursor[0], y: S.cursor[1]}));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      mark(S.cursor.slice());
    } else if (event.key === "PageDown" || event.key === "PageUp") {
      event.preventDefault();
      go(S.frame + (event.key === "PageDown" ? 1 : -1), true);
    }
  });
  window.addEventListener("resize", paint);

  // ---------- Marking ----------
  function mark(p) {
    var f = S.frame;
    S.points[f] = [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
    S.order = S.order.filter(function (x) { return x !== f; });
    S.order.push(f);
    var row = currentRow(f);
    var words = row ? tr("Marked frame {frame}: t = {t} s, x = {x} m, y = {y} m.", {frame: f, t: M.fmt(row[1], 3), x: M.fmt(row[2], 3), y: M.fmt(row[3], 3)}) : tr("Marked frame {frame}.", {frame: f});
    var next = Math.min(S.frames - 1, f + advance);
    update();
    if (next !== f) { go(next, false); words += " " + tr("Now on frame {frame}.", {frame: next}); }
    else words += " " + tr("This is the last frame.");
    announce(words);
  }
  function currentRow(f) {
    var mpp = M.scale(S.ruler);
    if (!mpp) return null;
    var m = M.toMeters(S.points[f], S.origin, mpp);
    return [f, M.time(f, S.fps, S.slow), m[0], m[1]];
  }
  $("undo").addEventListener("click", function () {
    var f = S.order.pop();
    if (f === undefined) { announce(tr("There are no marks to undo.")); return; }
    delete S.points[f];
    go(f, false);
    update();
    announce(tr("Removed the mark on frame {frame}.", {frame: f}));
  });
  $("clear").addEventListener("click", function () {
    if (!S.order.length) { announce(tr("There are no marks to clear.")); return; }
    S.points = {}; S.order = [];
    update();
    announce(tr("All marks cleared."));
  });

  // ---------- Frames ----------
  var slider = $("slider");
  function showFrame() {
    if (!phone.matches) return;
    var top = Math.min(overlay.getBoundingClientRect().top, slider.getBoundingClientRect().top);
    var bottom = Math.max(overlay.getBoundingClientRect().bottom, $("frame-read").getBoundingClientRect().bottom);
    if (top < 8 || bottom > innerHeight - 20) window.scrollBy({top: top - 10, behavior: "instant"});
  }
  var frameControls = root.querySelector(".zsa-va-frames");
  frameControls.addEventListener("focusin", function (event) {
    if (event.target.matches(":focus-visible")) showFrame();
  });
  frameControls.addEventListener("click", showFrame);
  slider.addEventListener("change", showFrame);
  function go(frame, speak) {
    S.frame = Math.max(0, Math.min(S.frames - 1, frame));
    slider.value = String(S.frame);
    draw(); paint(); readFrame();
    if (speak) announce($("frame-read").textContent);
  }
  function readFrame() {
    var t = M.time(S.frame, S.fps, S.slow);
    var marked = S.points[S.frame] ? tr("marked") : tr("not marked");
    $("frame-read").textContent = tr("Frame {frame} of {last}, t = {t} s, {marked}", {frame: S.frame, last: S.frames - 1, t: M.fmt(t, 3), marked: marked});
    slider.setAttribute("aria-valuetext", tr("Frame {frame}, t = {t} s", {frame: S.frame, t: M.fmt(t, 3)}));
  }
  slider.addEventListener("input", function () { go(Number(slider.value), false); });
  $("prev").addEventListener("click", function () { go(S.frame - 1, true); });
  $("next").addEventListener("click", function () { go(S.frame + 1, true); });

  // ---------- Choosing a video ----------
  function show(id) {
    S = states[id];
    var own = id === "own";
    $("own").hidden = !own;
    canvas.width = S.width; canvas.height = S.height;
    root.classList.toggle("zsa-va--portrait", S.height > S.width && S.width / S.height >= 0.7);
    root.classList.toggle("zsa-va--tall", S.width / S.height < 0.7);
    $("empty").hidden = S.ready;
    overlay.setAttribute("tabindex", S.ready ? "0" : "-1");
    slider.max = String(Math.max(0, S.frames - 1));
    slider.disabled = !S.ready;
    $("length").value = M.plain(S.ruler.length, 2);
    buildOverlay();
    go(S.frame, false);
    update();
  }
  root.querySelectorAll('input[name="zsa-va-clip"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      if (!radio.checked) return;
      show(radio.value);
      announce(radio.value === "own" ? tr("Your own video. Choose a video file to start.") : tr("{clip} loaded: {frames} frames at {fps} frames per second.",
        {clip: tr(radio.value === "drop" ? "Falling ball" : "Ball rolling off a table"), frames: S.frames, fps: S.fps}));
    });
  });
  function option(select, value, label, selected) {
    var o = node("option", "", label);
    o.value = String(value);
    if (selected) o.selected = true;
    select.appendChild(o);
  }
  M.FILE_FPS.forEach(function (f) { option($("fps"), f, tr("{fps} frames per second", {fps: f}), f === 30); });
  option($("slow"), 1, tr("Real time"), true);
  option($("slow"), 4, tr("Slow motion, 4 times slower"), false);
  option($("slow"), 8, tr("Slow motion, 8 times slower"), false);
  [1, 2, 3, 5].forEach(function (n) { option($("advance"), n, tr(n === 1 ? "1 frame" : "{n} frames", {n: n}), n === advance); });
  $("advance").addEventListener("change", function () { advance = Number($("advance").value); });
  function ownTiming() {
    var st = states.own;
    st.fps = Number($("fps").value);
    st.slow = Number($("slow").value);
    if (st.ready && video.duration) {
      st.frames = Math.max(1, Math.floor(video.duration * st.fps + 1e-6));
      st.frame = Math.min(st.frame, st.frames - 1);
      // A mark past the new last frame is dropped.
      Object.keys(st.points).forEach(function (f) { if (Number(f) >= st.frames) delete st.points[f]; });
      st.order = st.order.filter(function (f) { return f < st.frames; });
    }
    if (S === st) { slider.max = String(Math.max(0, st.frames - 1)); go(st.frame, false); update(); }
  }
  $("fps").addEventListener("change", ownTiming);
  $("slow").addEventListener("change", ownTiming);
  $("file").addEventListener("change", function () {
    var file = $("file").files && $("file").files[0];
    if (!file) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    videoUrl = URL.createObjectURL(file);
    var st = states.own;
    st.ready = false;
    announce(tr("Opening your video."));
    video.onerror = function () { announce(tr("This video could not be opened. Try an MP4 or WebM file.")); $("empty").hidden = false; };
    video.onloadedmetadata = function () {
      var w = video.videoWidth || 640, h = video.videoHeight || 360;
      st.width = w; st.height = h; st.ready = true; st.frame = 0; st.points = {}; st.order = [];
      st.ruler = {a: [Math.round(w * 0.35), Math.round(h * 0.5)], b: [Math.round(w * 0.65), Math.round(h * 0.5)], length: st.ruler.length};
      st.rulerMoved = false;
      st.origin = [Math.round(w * 0.1), Math.round(h * 0.9)];
      st.cursor = [Math.round(w / 2), Math.round(h / 2)];
      seeking = false; wanted = -1;
      ownTiming();
      if (S === st) show("own");
      announce(tr("Your video is ready: {frames} frames.", {frames: st.frames}));
    };
    video.src = videoUrl;
  });

  // ---------- Scale ----------
  $("length").addEventListener("input", function () {
    var v = Number($("length").value);
    S.ruler.length = v > 0 ? v : 0;
    paint(); update();
  });

  // ---------- Table, graphs and fits ----------
  var GRAPHS = [{key: "x", col: 2, name: "x versus t"}, {key: "y", col: 3, name: "y versus t"}];
  var graphEls = {};
  GRAPHS.forEach(function (g) {
    var box = node("figure", "zsa-va-graph");
    var head = node("div", "zsa-va-graphhead");
    var title = node("figcaption", "zsa-va-graphtitle", tr(g.name));
    var label = node("label", "zsa-va-fitlabel", tr("Fit"));
    var select = node("select", "zsa-va-fit");
    select.id = "zsa-va-fit-" + g.key;
    label.htmlFor = select.id;
    [["none", "No fit"], ["linear", "Straight line (linear)"], ["quadratic", "Parabola (quadratic)"]].forEach(function (o) {
      option(select, o[0], tr(o[1]), false);
    });
    select.addEventListener("change", function () { S.fits[g.key] = select.value; update(); });
    var plot = svg("svg", {viewBox: "0 0 420 250", "class": "zsa-va-plot", role: "img"});
    var result = node("p", "zsa-va-fitresult");
    result.id = "zsa-va-fitresult-" + g.key;
    result.setAttribute("aria-live", "off");
    head.append(title, node("span", "zsa-va-fitwrap"));
    head.lastChild.append(label, select);
    box.append(head, plot, result);
    $("graphs").appendChild(box);
    graphEls[g.key] = {select: select, plot: plot, result: result};
  });
  var PAD = {l: 58, r: 12, t: 12, b: 40}, PW = 420 - PAD.l - PAD.r, PH = 250 - PAD.t - PAD.b;
  function plotGraph(g, list, f) {
    var el = graphEls[g.key], plot = el.plot;
    while (plot.firstChild) plot.removeChild(plot.firstChild);
    var tmax = M.time(Math.max(1, S.frames - 1), S.fps, S.slow);
    var values = list.map(function (r) { return r[g.col]; });
    var yr = M.range(values), xt = M.ticks(0, tmax), yt = M.ticks(yr[0], yr[1]);
    function X(t) { return PAD.l + t / tmax * PW; }
    function Y(v) { return PAD.t + (yr[1] - v) / (yr[1] - yr[0]) * PH; }
    var axes = svg("g", {"class": "zsa-va-gaxes", "aria-hidden": "true"});
    xt.values.forEach(function (v) {
      axes.append(svg("line", {x1: X(v), y1: PAD.t, x2: X(v), y2: PAD.t + PH, "class": "zsa-va-grid"}),
        svg("text", {x: X(v), y: PAD.t + PH + 16, "text-anchor": "middle"}, M.fmt(v, xt.digits)));
    });
    yt.values.forEach(function (v) {
      axes.append(svg("line", {x1: PAD.l, y1: Y(v), x2: PAD.l + PW, y2: Y(v), "class": v === 0 ? "zsa-va-zero" : "zsa-va-grid"}),
        svg("text", {x: PAD.l - 6, y: Y(v) + 4, "text-anchor": "end"}, M.fmt(v, yt.digits)));
    });
    axes.append(svg("rect", {x: PAD.l, y: PAD.t, width: PW, height: PH, "class": "zsa-va-frame"}),
      svg("text", {x: PAD.l + PW / 2, y: 246, "text-anchor": "middle", "class": "zsa-va-axisname"}, "t (s)"),
      svg("text", {x: 14, y: PAD.t + PH / 2, "text-anchor": "middle", "class": "zsa-va-axisname", transform: "rotate(-90 14 " + (PAD.t + PH / 2) + ")"}, g.key + " (m)"));
    // Longer values need the existing space at the right and left edges.
    axes.querySelectorAll("text:not(.zsa-va-axisname)").forEach(function (label) {
      if (label.textContent.length <= 3) label.classList.add("zsa-va-short-tick");
    });
    plot.appendChild(axes);
    if (f && list.length) {
      var t0 = list[0][1], t1 = list[list.length - 1][1], d = "";
      for (var i = 0; i <= 60; i++) {
        var t = t0 + (t1 - t0) * i / 60, v = M.evaluate(f, t);
        d += (i ? "L" : "M") + X(t).toFixed(1) + " " + Math.max(PAD.t - 20, Math.min(PAD.t + PH + 20, Y(v))).toFixed(1);
      }
      plot.appendChild(svg("path", {d: d, "class": "zsa-va-fitline", "aria-hidden": "true"}));
    }
    var dots = svg("g", {"class": "zsa-va-points", "aria-hidden": "true"});
    list.forEach(function (r) { dots.appendChild(svg("circle", {cx: X(r[1]), cy: Y(r[g.col]), r: 3.6})); });
    plot.appendChild(dots);
    plot.setAttribute("aria-label", tr("{graph} graph: {count} points, t from 0 to {tmax} s, {axis} from {lo} to {hi} m.",
      {graph: tr(g.name), count: list.length, tmax: M.fmt(tmax, 2), axis: g.key, lo: M.fmt(yr[0], 2), hi: M.fmt(yr[1], 2)}));
  }
  function signed(n, digits) { return (n < 0 ? " − " : " + ") + M.fmt(Math.abs(n), digits); }
  function fitWords(g, kind, f, count) {
    if (kind === "none") return tr("Choose a fit to find a velocity or an acceleration.");
    if (!f) return tr(kind === "linear" ? "Mark at least 2 points for a straight line." : "Mark at least 3 points for a parabola.");
    if (f.kind === "linear") {
      return tr("{axis} = {m}t{b} (R² = {r2}). Slope = velocity in {axis}: {m} m/s.",
        {axis: g.key, m: M.fmt(f.m, 3), b: signed(f.b, 3), r2: M.fmt(f.r2, 4)});
    }
    return tr("{axis} = {A}t²{B}t{C} (R² = {r2}). Acceleration in {axis} = 2A = {a} m/s².",
      {axis: g.key, A: M.fmt(f.A, 3), B: signed(f.B, 3), C: signed(f.C, 3), r2: M.fmt(f.r2, 4), a: M.fmt(f.accel, 2)});
  }
  var lastRows = [];
  function update() {
    var mpp = M.scale(S.ruler);
    $("scale-read").textContent = mpp ? tr("Scale: 1 m = {px} pixels.", {px: M.fmt(1 / mpp, 1)}) : tr("Enter a ruler length greater than 0 and pull the ruler ends apart.");
    var warn = "";
    if (S.ready && S.order.length && !S.rulerMoved) warn = tr("The ruler has not been moved yet. Line it up with the meter stick, or your distances will be wrong.");
    $("warn").textContent = warn;
    lastRows = mpp ? M.rows(S.points, S.origin, mpp, S.fps, S.slow) : [];
    var body = $("tbody");
    while (body.firstChild) body.removeChild(body.firstChild);
    lastRows.forEach(function (r) {
      var tr_ = node("tr");
      var th = node("th", "", String(r[0]));
      th.scope = "row";
      tr_.append(th, node("td", "", M.fmt(r[1], 3)), node("td", "", M.fmt(r[2], 3)), node("td", "", M.fmt(r[3], 3)));
      var cell = node("td"), b = node("button", "zsa-btn zsa-va-remove", "×");
      b.type = "button";
      b.setAttribute("aria-label", tr("Remove the mark on frame {frame}", {frame: r[0]}));
      b.addEventListener("click", function () {
        delete S.points[r[0]];
        S.order = S.order.filter(function (x) { return x !== r[0]; });
        update(); paint(); readFrame();
        announce(tr("Removed the mark on frame {frame}.", {frame: r[0]}));
        var again = body.querySelector("button") || $("undo");
        again.focus();
      });
      cell.appendChild(b);
      tr_.appendChild(cell);
      body.appendChild(tr_);
    });
    $("none").hidden = lastRows.length > 0;
    $("table").hidden = lastRows.length === 0;
    GRAPHS.forEach(function (g) {
      var kind = S.fits[g.key], el = graphEls[g.key];
      el.select.value = kind;
      var f = lastRows.length ? M.fit(kind, lastRows.map(function (r) { return r[1]; }), lastRows.map(function (r) { return r[g.col]; })) : null;
      plotGraph(g, lastRows, f);
      el.result.textContent = fitWords(g, kind, f, lastRows.length);
    });
    readFrame();
  }

  // ---------- Copy and download ----------
  function header() { return [tr("Frame"), "t (s)", "x (m)", "y (m)"]; }
  $("copy").addEventListener("click", function () {
    if (!lastRows.length) { $("copy-status").textContent = tr("Mark the ball first. There is no data to copy yet."); return; }
    var text = M.table(lastRows, header(), "\t");
    var done = function () { $("copy-status").textContent = tr("Data copied. Paste it into your worksheet or a spreadsheet."); };
    var fallback = function () {
      var area = node("textarea", "zsa-va-copyarea");
      area.value = text; area.readOnly = true;
      area.setAttribute("aria-label", tr("Your data"));
      $("copy-status").after(area);
      area.select();
      $("copy-status").textContent = tr("The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  });
  $("csv").addEventListener("click", function () {
    if (!lastRows.length) { $("copy-status").textContent = tr("Mark the ball first. There is no data to copy yet."); return; }
    var url = URL.createObjectURL(new Blob([M.table(lastRows, header(), ",")], {type: "text/csv"}));
    var link = document.createElement("a");
    link.href = url;
    link.download = "zornscience-video-analysis.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    $("copy-status").textContent = tr("Downloaded zornscience-video-analysis.csv.");
  });

  // ---------- Back link and language ----------
  var lang = i18n ? i18n.lang : "en";
  var from = M.safeFrom(new URLSearchParams(location.search).get("from"));
  $("back").href = from || (lang === "es" ? "https://zornscience.org/es/science/physics/unit-1-linear-motion/kinematic-equations/"
    : "https://zornscience.org/science/physics/unit-1-linear-motion/kinematic-equations/");
  if (i18n && i18n.guard) {
    i18n.guard(function () {
      return Object.keys(states).some(function (k) { return states[k].order.length > 0; }) ? "data" : false;
    });
  }
  show("drop");
}());
