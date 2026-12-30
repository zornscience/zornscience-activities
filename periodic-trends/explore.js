// Periodic Trends Practice, Explore: the main-group table as a 3D board. Atoms are balls drawn to scale for atomic
// radius and glowing columns for electronegativity and first ionization energy, so each trend can be seen at a glance.
// Two buttons light up a row or a column, and tapping two atoms compares them. Challenges (trends.js) is the practice
// round. Words come from data.js (ui.explore); every value is the Periodic Table's.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="periodic-trends"]');
  if (!root) return;
  var shared;
  root.dispatchEvent(new CustomEvent("zsa:request-trends", {detail: {receive: function (value) { shared = value; }}}));
  if (!shared) return;
  var data = shared.data, zsa = shared.zsa, track = shared.track;
  var ui = data.ui, words = ui.explore, node = zsa.node, svg = track.svg, els = data.elements;
  function $(id) { return root.querySelector("#zsa-ptr-" + id); }
  function say(template, slots) { return zsa.fill(template, slots).join(""); }

  // ---------- The atoms ----------
  // Colors run from dim to bright as the value grows, one hue family per trend.
  var RAMPS = {
    radius: [[37, 80, 190], [45, 150, 240], [120, 235, 255]],
    en: [[100, 45, 175], [225, 60, 170], [255, 175, 215]],
    ie: [[165, 50, 30], [245, 130, 25], [255, 228, 95]]
  };
  var symbols = Object.keys(els), top = {}, low = {};
  ["radius", "en", "ie"].forEach(function (p) {
    var values = symbols.map(function (s) { return els[s][p]; }).filter(function (v) { return v !== null; });
    top[p] = Math.max.apply(null, values); low[p] = Math.min.apply(null, values);
  });
  function color(prop, value) {
    if (value === null) return [71, 85, 120];
    var t = 2 * (value - low[prop]) / (top[prop] - low[prop]), ramp = RAMPS[prop], i = t >= 1 ? 1 : 0;
    return ramp[i].map(function (v, k) { return v + (ramp[i + 1][k] - v) * (t - i); });
  }
  function rgb(c) { return "rgb(" + c.map(Math.round).join(",") + ")"; }
  // Dark or white letters, whichever reads better on the atom's color.
  function ink(c) {
    var l = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] > 0.2 ? "#0b1630" : "#ffffff";
  }
  // Electrons in each energy level, inside out (main groups, periods 2 to 5).
  function shells(e) {
    var inner = {2: [2], 3: [2, 8], 4: e.group < 3 ? [2, 8, 8] : [2, 8, 18], 5: e.group < 3 ? [2, 8, 18, 8] : [2, 8, 18, 18]}[e.period];
    return inner.concat(e.group < 3 ? e.group : e.group - 10);
  }

  var state = {prop: "radius", sweep: null, picks: ["Na", "Cl"], older: 0};
  var board = $("board"), tiles = {}, geo = null, frame = null;
  function col(e) { return data.groups.indexOf(e.group); }
  function row(e) { return e.period - 2; }

  // ---------- The board ----------
  // One drawing unit is one screen pixel, so letters stay readable at every width.
  // Balls need room below them and columns need room above, so each kind has its own row spacing in one board height.
  function measure() {
    var w = Math.max(240, board.clientWidth), cw = (w - 12) / 8, small = w < 560, foot = small ? 14 : 18, font = small ? 13 : 17;
    var tall = small ? 92 : 116, pitch = small ? Math.max(52, cw * 1.25) : Math.min(82, Math.max(64, cw * 0.86));
    // On a laptop the whole board, its buttons and the header share one screen.
    if (!small) pitch = Math.max(64, Math.min(pitch, (window.innerHeight - 306 - tall - 24 - foot) / 3));
    var h = tall + 24 + 3 * pitch + foot, ball = Math.min(cw * 0.5, (h - foot) / 7.1);
    var first = font + 12 + 2 * ball * els.Li.radius / top.radius;
    return {w: w, cw: cw, small: small, font: font, ball: ball, wide: Math.min(cw * 0.66, 62), tall: tall, h: h,
      column: {first: tall + 24, pitch: pitch}, ballRow: {first: first, pitch: (h - foot - first) / 3}};
  }
  function place(e) { return {x: 6 + geo.cw * (col(e) + 0.5), y: tiles[e.symbol].now.y}; }
  // What a tile should look like for a trend: a ball's radius, or a column's height, and its color.
  function look(e, prop) {
    var v = e[prop], c = color(prop, v), rows = prop === "radius" ? geo.ballRow : geo.column, y = rows.first + rows.pitch * row(e);
    if (prop === "radius") return {r: geo.ball * v / top.radius, h: 0, y: y, c: c};
    return {r: 0, h: v === null ? 0 : geo.tall * v / top[prop], y: y, c: c};
  }

  function build() {
    var defs = svg("defs", {});
    function gradient(type, id, attrs, stops) {
      attrs.id = id;
      var g = svg(type, attrs);
      stops.forEach(function (s) { g.appendChild(svg("stop", {offset: s[0], "stop-color": s[1], "stop-opacity": s[2]})); });
      defs.appendChild(g);
    }
    gradient("radialGradient", "zsa-ptr-shine", {cx: 0.35, cy: 0.28, r: 0.8}, [[0, "#ffffff", 0.75], [0.35, "#ffffff", 0.12], [0.7, "#04102b", 0.12], [1, "#04102b", 0.6]]);
    gradient("linearGradient", "zsa-ptr-round", {x1: 0, x2: 1, y1: 0, y2: 0}, [[0, "#04102b", 0.42], [0.28, "#ffffff", 0.26], [0.55, "#ffffff", 0], [1, "#04102b", 0.5]]);
    var scene = svg("svg", {focusable: "false"}, "zsa-ptr-scene");
    scene.appendChild(defs);
    symbols.slice().sort(function (a, b) { return els[a].z - els[b].z; }).forEach(function (s) {
      var e = els[s], g = svg("g", {role: "button", tabindex: "-1", "data-zsa-atom": s}, "zsa-ptr-tile zsa-ptr-wave-" + (col(e) + row(e)));
      var t = {e: e, g: g, now: {r: 0, h: 0, y: 0, c: [71, 85, 120]}};
      t.hit = svg("rect", {fill: "transparent"});
      t.pad = svg("ellipse", {}, "zsa-ptr-pad");
      t.body = svg("path", {}); t.shade = svg("path", {fill: "url(#zsa-ptr-round)"});
      t.lid = svg("ellipse", {}, "zsa-ptr-lid"); t.lidShine = svg("ellipse", {fill: "#ffffff", "fill-opacity": 0.32});
      t.ball = svg("circle", {}); t.shine = svg("circle", {fill: "url(#zsa-ptr-shine)"});
      t.label = svg("text", {"text-anchor": "middle"}, "zsa-ptr-letter"); t.label.textContent = s;
      var move = svg("g", {}, "zsa-ptr-hop");
      [t.body, t.shade, t.lid, t.lidShine, t.ball, t.shine, t.label].forEach(function (x) { move.appendChild(x); });
      g.appendChild(t.hit); g.appendChild(t.pad); g.appendChild(move);
      g.addEventListener("click", function () { focusTile(s); pick(s); });
      tiles[s] = t; scene.appendChild(g);
    });
    path = svg("g", {}, "zsa-ptr-path"); scene.appendChild(path);
    scene.addEventListener("keydown", keys);
    board.appendChild(scene);
    board.scene = scene;
    tiles[state.picks[0]].g.setAttribute("tabindex", "0");
  }
  var path = null;

  function set(el, attrs) { Object.keys(attrs).forEach(function (k) { var v = attrs[k]; el.setAttribute(k, typeof v === "number" ? v.toFixed(1) : v); }); }
  function drawTile(t) {
    var p = place(t.e), n = t.now, w = geo.wide / 2, ry = w * 0.3, fill = rgb(n.c), y = p.y - n.h;
    var column = n.h > 0.5, ball = n.r > 0.5;
    var d = "M" + (p.x - w).toFixed(1) + " " + y.toFixed(1) + "V" + p.y.toFixed(1) + "A" + w.toFixed(1) + " " + ry.toFixed(1) + " 0 0 0 " + (p.x + w).toFixed(1) + " " + p.y.toFixed(1) + "V" + y.toFixed(1) + "Z";
    [t.body, t.shade, t.lid, t.lidShine].forEach(function (x) { x.setAttribute("display", column ? "inline" : "none"); });
    [t.ball, t.shine].forEach(function (x) { x.setAttribute("display", ball ? "inline" : "none"); });
    set(t.pad, {cx: p.x, cy: p.y, rx: geo.cw * 0.44, ry: Math.min(geo.cw * 0.15, 13)});
    // Eight columns fit a phone only at about 31 to 45 pixels wide, so there the tap area takes the whole height of its row.
    var foot = geo.cw * 0.15 + 4, rows = state.prop === "radius" ? geo.ballRow : geo.column;
    var above = geo.small ? Math.min(p.y, rows.pitch - foot) : geo.column.pitch * 0.62;
    set(t.hit, {x: p.x - geo.cw / 2, y: p.y - above, width: geo.cw, height: above + foot});
    if (column) {
      set(t.body, {d: d, fill: fill}); set(t.shade, {d: d});
      set(t.lid, {cx: p.x, cy: y, rx: w, ry: ry, fill: fill}); set(t.lidShine, {cx: p.x, cy: y, rx: w, ry: ry});
    }
    if (ball) { set(t.ball, {cx: p.x, cy: y - n.r, r: n.r, fill: fill}); set(t.shine, {cx: p.x, cy: y - n.r, r: n.r}); }
    // The letters sit on the ball or on the front of the column when they fit, and just above when they do not.
    var f = geo.font, on = n.r > f * 0.78 ? y - n.r + f * 0.36 : (!ball && n.h > f * 1.2 ? y + ry + f * 0.86 : null);
    set(t.label, {x: p.x, y: on === null ? y - 2 * n.r - (column ? ry : 0) - 5 : on, "font-size": f, fill: on === null ? "#ffffff" : ink(n.c)});
  }
  function drawAll() { symbols.forEach(function (s) { drawTile(tiles[s]); }); }

  // Balls and columns grow or shrink into the next trend, left to right. With reduced motion they change at once.
  function morph(animate) {
    if (frame) { cancelAnimationFrame(frame); frame = null; }
    symbols.forEach(function (s) { var t = tiles[s]; t.to = look(t.e, state.prop); t.from = {r: t.now.r, h: t.now.h, y: t.now.y || t.to.y, c: t.now.c}; });
    path.replaceChildren();
    if (!animate || track.reduced()) {
      symbols.forEach(function (s) { tiles[s].now = tiles[s].to; });
      drawAll(); drawPath(false); return;
    }
    var start = null;
    function tick(time) {
      if (start === null) start = time;
      var busy = false;
      symbols.forEach(function (s) {
        var t = tiles[s], k = Math.max(0, Math.min(1, (time - start - 32 * (col(t.e) + row(t.e))) / 480));
        if (k < 1) busy = true;
        // A small overshoot, so the atoms land with a bounce.
        var u = k === 1 ? 1 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
        t.now = {r: Math.max(0, t.from.r + (t.to.r - t.from.r) * u), h: Math.max(0, t.from.h + (t.to.h - t.from.h) * u), y: t.from.y + (t.to.y - t.from.y) * k,
          c: t.from.c.map(function (v, i) { return v + (t.to.c[i] - v) * k; })};
        drawTile(t);
      });
      if (busy) frame = requestAnimationFrame(tick);
      else { frame = null; drawPath(true); }
    }
    frame = requestAnimationFrame(tick);
  }

  // ---------- Across a period, down a group ----------
  function inSweep(e) {
    var a = els[state.picks[1 - state.older]];
    return state.sweep === "period" ? e.period === a.period : e.group === a.group;
  }
  function drawPath(animate) {
    path.replaceChildren();
    symbols.forEach(function (s) {
      var g = tiles[s].g, lit = !state.sweep || inSweep(els[s]);
      g.classList.toggle("is-dim", !lit); g.classList.remove("is-hop");
    });
    if (!state.sweep) return;
    // A glowing line over the atoms, first to last, with an arrowhead: it climbs or falls with the values.
    var line = symbols.map(function (s) { return tiles[s]; }).filter(function (t) { return inSweep(t.e) && t.e[state.prop] !== null; })
      .sort(function (a, b) { return a.e.z - b.e.z; });
    if (line.length < 2) return;
    var pts = line.map(function (t) {
      var p = place(t.e), labelAbove = state.prop === "radius" ? t.now.r <= geo.font * 0.78 : t.now.h <= geo.font * 1.2;
      return [p.x, p.y - t.now.h - 2 * t.now.r - (labelAbove ? geo.font + 9 : 9)];
    });
    // Down a group the line runs beside the atoms, so it does not cover the letters.
    if (state.sweep === "group") pts = line.map(function (t) {
      var p = place(t.e), half = state.prop === "radius" ? Math.max(t.now.r, geo.font * 0.7) : geo.wide / 2, right = col(t.e) < 7;
      return [p.x + (right ? 1 : -1) * (half + 7), p.y - (state.prop === "radius" ? t.now.r : t.now.h)];
    });
    var a = pts[pts.length - 2], b = pts[pts.length - 1], angle = Math.atan2(b[1] - a[1], b[0] - a[0]), size = geo.font * 0.95;
    var d = "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L");
    var tip = [0, 2.5, -2.5].map(function (turn, i) {
      return (b[0] + (i ? size : size * 0.5) * Math.cos(angle + turn)).toFixed(1) + "," + (b[1] + (i ? size : size * 0.5) * Math.sin(angle + turn)).toFixed(1);
    });
    path.appendChild(svg("path", {d: d, pathLength: 100, "data-zsa-sweep": state.sweep + " " + data.rule[state.prop][state.sweep]}, "zsa-ptr-line" + (animate && !track.reduced() ? " is-draw" : "")));
    path.appendChild(svg("polygon", {points: tip.join(" ")}, "zsa-ptr-tip" + (animate && !track.reduced() ? " is-draw" : "")));
    if (animate && !track.reduced()) line.forEach(function (t) { t.g.getBoundingClientRect(); t.g.classList.add("is-hop"); });
  }
  function drawSay() {
    var box = $("say"), p = ui.props[state.prop];
    box.replaceChildren();
    if (state.sweep) {
      var a = els[state.picks[1 - state.older]], line = node("p", "zsa-ptr-rule");
      line.appendChild(node("strong", "", zsa.cap(say(ui.place[state.sweep], {group: String(a.group), period: String(a.period)})) + ". "));
      line.appendChild(document.createTextNode(p.why[state.sweep])); box.appendChild(line);
    } else box.appendChild(node("p", "zsa-ptr-rule", words.key[state.prop]));
  }

  // ---------- Comparing two atoms ----------
  // Bohr pictures: every energy level is a ring, and the outer ring is drawn to scale by atomic radius.
  function atomPicture(e, slot) {
    var levels = shells(e), n = levels.length, size = 94 * e.radius / top.radius;
    var pic = svg("svg", {viewBox: "0 0 200 200", role: "img", "aria-label": say(words.picture, {name: e.name, z: String(e.z), levels: String(n), outer: String(levels[n - 1])})}, "zsa-ptr-inside zsa-ptr-slot-" + slot);
    pic.appendChild(svg("circle", {cx: 100, cy: 100, r: size.toFixed(1)}, "zsa-ptr-cloud"));
    levels.forEach(function (count, i) {
      var r = size * (i + 1) / n, outer = i === n - 1, ring = svg("g", {}, "zsa-ptr-ring" + (i % 2 ? " is-back" : ""));
      ring.appendChild(svg("circle", {cx: 100, cy: 100, r: r.toFixed(1)}, "zsa-ptr-level" + (outer ? " is-outer" : "")));
      for (var k = 0; k < count; k++) {
        var turn = 2 * Math.PI * k / count - Math.PI / 2 + i * 0.35;
        ring.appendChild(svg("circle", {cx: (100 + r * Math.cos(turn)).toFixed(1), cy: (100 + r * Math.sin(turn)).toFixed(1), r: outer ? 4.4 : 2}, "zsa-ptr-electron" + (outer ? " is-outer" : "")));
      }
      pic.appendChild(ring);
    });
    pic.appendChild(svg("circle", {cx: 100, cy: 100, r: (4 + e.z * 0.07).toFixed(1)}, "zsa-ptr-nucleus"));
    return pic;
  }
  function relation(a, b) { return a.period === b.period ? "period" : a.group === b.group ? "group" : "none"; }
  function drawDuel() {
    var a = els[state.picks[0]], b = els[state.picks[1]], prop = state.prop, p = ui.props[prop], rel = relation(a, b);
    var va = a[prop], vb = b[prop], win = va === null || vb === null || va === vb ? null : (va > vb ? a : b);
    [a, b].forEach(function (e, i) {
      var slot = $("slot-" + i), key = e.symbol + prop;
      if (slot.getAttribute("data-zsa-shown") !== e.symbol) {
        slot.querySelector("div").replaceChildren(atomPicture(e, i));
        slot.setAttribute("data-zsa-shown", e.symbol);
      }
      slot.querySelector("h3").textContent = e.name;
      slot.classList.toggle("is-winner", win === e);
      var bar = slot.querySelector("[data-zsa-meter]"), v = e[prop];
      if (bar.getAttribute("data-zsa-meter") !== key) {
        bar.setAttribute("data-zsa-meter", key); bar.replaceChildren();
        bar.appendChild(svg("rect", {x: 0, y: 0, width: 100, height: 10}, "zsa-ptr-meter-back"));
        if (v !== null) bar.appendChild(svg("rect", {x: 0, y: 0, width: (100 * v / top[prop]).toFixed(1), height: 10, fill: rgb(color(prop, v))}, "zsa-ptr-meter-fill"));
      }
      slot.querySelector("[data-zsa-value]").textContent = v === null ? words.noValue : v + p.unit;
      var facts = slot.querySelectorAll("li");
      facts[0].textContent = say(words.protons, {n: String(e.z)}); facts[1].textContent = say(words.levels, {n: String(shells(e).length)});
      facts[0].classList.toggle("is-key", rel === "period"); facts[1].classList.toggle("is-key", rel === "group");
    });
    $("sign").textContent = win ? (win === a ? ">" : "<") : (va !== null && va === vb ? "=" : "?");
    var verdict, reason, slots = {label: p.label, higher: p.higher, theLabel: p.the || p.label, aHigher: p.aHigher || "",
      nameA: a.name.toLowerCase(), nameB: b.name.toLowerCase()};
    if (va === null || vb === null) {
      verdict = words.noble; reason = words.nobleWhy;
    } else if (!win) {
      verdict = say(words.tie, slots); reason = words.surprise;
    } else {
      slots.winner = win.name.toLowerCase();
      verdict = say(ui.visual.winner, slots);
      var first = a.z < b.z ? a : b, last = first === a ? b : a;
      if (rel === "none") reason = words.diagonal;
      else if ((data.rule[prop][rel] === "increases" ? last : first) !== win) reason = words.surprise;
      else reason = say(words.because[prop][rel], {last: last.name.toLowerCase(), n: String(shells(a).length)});
    }
    $("verdict").textContent = zsa.cap(verdict); $("reason").textContent = zsa.cap(reason);
    symbols.forEach(function (s) {
      var t = tiles[s], i = state.picks.indexOf(s), v = els[s][prop];
      t.g.setAttribute("aria-pressed", String(i >= 0));
      t.g.setAttribute("aria-label", s + ", " + els[s].name + ", " + (v === null ? words.noValue : v + p.unit));
      t.g.classList.toggle("is-pick-0", i === 0); t.g.classList.toggle("is-pick-1", i === 1);
    });
  }
  // A tap fills the older of the two places, so the last two atoms tapped are always the ones compared.
  function pick(s) {
    if (state.picks.indexOf(s) >= 0) {
      // Tapping an atom already on show makes it the newer one: a row or column now follows it.
      state.older = 1 - state.picks.indexOf(s);
    } else { state.picks[state.older] = s; state.older = 1 - state.older; }
    drawDuel(); drawSay();
    if (!frame) drawPath(!!state.sweep);
    announce();
  }
  function announce() { $("live").textContent = $("verdict").textContent + ". " + $("reason").textContent; }

  // One Tab stop for the board; the arrow keys move by row and column, Enter or Space picks.
  function focusTile(s) {
    symbols.forEach(function (x) { tiles[x].g.setAttribute("tabindex", x === s ? "0" : "-1"); });
    tiles[s].g.focus({preventScroll: true});
  }
  function keys(ev) {
    var g = ev.target.closest("[data-zsa-atom]");
    if (!g) return;
    var s = g.getAttribute("data-zsa-atom"), step = {ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1]}[ev.key];
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(s); return; }
    if (!step) return;
    ev.preventDefault();
    var c = col(els[s]) + step[0], r = row(els[s]) + step[1];
    var next = symbols.find(function (x) { return col(els[x]) === c && row(els[x]) === r; });
    if (next) focusTile(next);
  }

  // ---------- Controls ----------
  var TRENDS = ["radius", "en", "ie"];
  function drawControls() {
    TRENDS.forEach(function (p) { $("see-" + p).setAttribute("aria-pressed", String(p === state.prop)); });
    ["period", "group"].forEach(function (r) { $("sweep-" + r).setAttribute("aria-pressed", String(r === state.sweep)); });
    $("explore").setAttribute("data-zsa-trend", state.prop);
    board.setAttribute("aria-label", say(words.board, {label: ui.props[state.prop].label, theLabel: ui.props[state.prop].the || ui.props[state.prop].label}));
  }
  TRENDS.forEach(function (p) {
    $("see-" + p).addEventListener("click", function () {
      if (state.prop === p) return;
      state.prop = p; drawControls(); drawSay(); drawDuel(); morph(true); $("live").textContent = $("say").textContent;
    });
  });
  ["period", "group"].forEach(function (r) {
    $("sweep-" + r).addEventListener("click", function () {
      state.sweep = state.sweep === r ? null : r; drawControls(); drawSay();
      if (!frame) drawPath(true);
      $("live").textContent = $("say").textContent;
    });
  });

  function resize() {
    if (!board.clientWidth) return; // hidden: Challenges is open
    var next = measure();
    if (geo && geo.w === next.w) return;
    var fresh = !geo;
    geo = next;
    set(board.scene, {viewBox: "0 0 " + geo.w + " " + geo.h.toFixed(0), width: String(geo.w), height: geo.h.toFixed(0)});
    morph(fresh);
  }

  // ---------- Explore or Challenges ----------
  function mode(name) {
    var challenges = name === "challenges";
    $("explore").hidden = challenges; $("challenges").hidden = !challenges;
    $("mode-explore").setAttribute("aria-pressed", String(!challenges));
    $("mode-challenges").setAttribute("aria-pressed", String(challenges));
    if (!challenges) { resize(); return; }
    // On a phone, line the question up with the top of the screen when it would not fit under the header.
    var stage = $("challenges").firstElementChild;
    if (!root.classList.contains("zsa--embedded") && window.innerWidth < 900 && stage.getBoundingClientRect().bottom > window.innerHeight) stage.scrollIntoView({block: "start"});
  }
  ["explore", "challenges"].forEach(function (name) {
    $("mode-" + name).addEventListener("click", function () {
      mode(name);
      // The address follows the tab, so a language switch or a reload comes back to it.
      var url = new URL(window.location.href);
      if (name === "challenges") url.searchParams.set("mode", name); else ["mode", "q", "trend"].forEach(function (k) { url.searchParams.delete(k); });
      window.history.replaceState(null, "", url.href);
    });
  });

  build(); drawControls(); drawSay(); drawDuel();
  if (typeof ResizeObserver === "function") new ResizeObserver(resize).observe(board);
  // Links to a question or a round of one trend open Challenges, as they did before Explore was added.
  var params = new URLSearchParams(window.location.search);
  mode(params.get("mode") === "challenges" || params.get("q") || params.get("trend") ? "challenges" : "explore");
}());
