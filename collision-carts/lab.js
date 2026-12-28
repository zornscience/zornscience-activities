// Collision Carts: the page. Reads the setup, draws the two carts and their vectors on the track (built with DOM
// calls, never HTML strings), runs the motion with physics.js, and updates the readouts and notes.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="collision-carts"]');
  if (!root) return;
  var P = null;
  root.dispatchEvent(new CustomEvent("zsa-cc:request-physics", {detail: {receive: function (value) { P = value; }}}));
  if (!P) return;
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  // English is the fallback; data.js holds the Spanish for each full sentence template.
  function t(text, values) {
    values = values || {};
    if (i18n) return i18n.text(text, values);
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k] === undefined ? m : values[k]; });
  }
  var spanish = !!i18n && i18n.lang === "es";

  var NS = "http://www.w3.org/2000/svg";
  function $(id) { return document.getElementById(id); }
  function fmt(v, d) { return (Math.abs(v) < 0.00001 ? 0 : v).toFixed(d === undefined ? 2 : d); }
  // An SVG element with these attributes (and text), added to parent.
  function svg(tag, attrs, parent, text) {
    var el = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    if (text !== undefined) el.textContent = text;
    if (parent) parent.appendChild(el);
    return el;
  }

  // Written only when the value changes, so a frame touches only what moved.
  function attr(el, name, value) { value = String(value); if (el.getAttribute(name) !== value) el.setAttribute(name, value); }
  function put(el, text) { if (el.textContent !== text) el.textContent = text; }

  var state, running = false, last = 0;

  function reset() {
    running = false;
    state = {m: [+$("mass0").value, +$("mass1").value], v: [+$("velocity0").value, +$("velocity1").value], x: [0.95, 2.75],
      mode: $("mode").value, t: 0, collided: false, ended: false};
    for (var i = 0; i < 2; i++) {
      $("mass-out" + i).textContent = fmt(state.m[i]) + " kg";
      $("velocity-out" + i).textContent = fmt(state.v[i]) + " m/s";
    }
    var elastic = state.mode === "elastic";
    $("mode-note").textContent = t(elastic ? "Carts rebound. Momentum and kinetic energy are conserved." : "Carts stick together. Momentum is conserved; kinetic energy can decrease.");
    $("badge").textContent = t(elastic ? "MAGNETIC BUMPERS" : "HOOK & LOOP PADS");
    $("observation").textContent = t("Set up the carts, then launch. Positive velocity is to the right; negative velocity is to the left.");
    render();
  }

  // Cart i at its position on the track: wheels, body, label, one slotted steel mass per 0.25 kg above the 0.25 kg
  // cart, the bumpers for the collision mode, and its mass.
  function drawCart(i, parent) {
    var x = 70 + state.x[i] * 215, elastic = state.mode === "elastic";
    var g = svg("g", {transform: "translate(" + x + " 0)"}, parent);
    svg("ellipse", {cx: 0, cy: 269, rx: 52, ry: 6, fill: "#05131c", opacity: ".5"}, g);
    var wheels = svg("g", {fill: "url(#wheel)", stroke: "#142732"}, g);
    svg("circle", {cx: -29, cy: 256, r: 13}, wheels);
    svg("circle", {cx: 30, cy: 256, r: 13}, wheels);
    svg("path", {d: "M-46 213L-36 204H38L46 213V247H-46Z", fill: "url(#" + (i ? "orange" : "blue") + ")", stroke: "#a4bcc6"}, g);
    svg("path", {d: "M-46 219H46M-38 243H37", stroke: "#082e46", opacity: ".5"}, g);
    // The Spanish label (CARRITO A) is longer, so its plate is wider; English keeps its original plate.
    svg("rect", spanish ? {x: -30, y: 222, width: 61, height: 17, rx: 2, fill: "#e5eceb"} : {x: -21, y: 222, width: 43, height: 17, rx: 2, fill: "#e5eceb"}, g);
    svg("text", {x: 0, y: 234, fill: "#183646", "text-anchor": "middle", "font-size": 10, "font-weight": 700}, g, t("CART {letter}", {letter: i ? "B" : "A"}));
    for (var n = 0; n < Math.round((state.m[i] - 0.25) / 0.25); n++) {
      var w = svg("g", {transform: "translate(0 " + (-n * 7) + ")"}, g);
      svg("path", {d: "M-31 206L-22 197H30L36 206V212H-31Z", fill: "url(#steel)", stroke: "#c4d0d5", "stroke-width": ".6"}, w);
      svg("path", {d: "M-18 200H23", stroke: "#455761"}, w);
    }
    svg("path", {d: "M-48 225H-52V242H-48M48 225H52V242H48", fill: elastic ? "#819aa6" : "#38333d", stroke: elastic ? "#bdd4df" : "#b09fae"}, g);
    svg("circle", {cx: -37, cy: 218, r: 2, fill: "#c8d4db"}, g);
    svg("circle", {cx: 36, cy: 218, r: 2, fill: "#c8d4db"}, g);
    svg("text", {x: 0, y: 288, fill: "#d8e7ed", "font-size": 11, "text-anchor": "middle"}, g, fmt(state.m[i]) + " kg");
  }

  // A vector arrow from x, scale units per unit of value, labeled; a zero vector is a dot. arrowParts() lists its
  // elements as [tag, attributes, text].
  function arrowParts(x, y, value, scale, color, label) {
    if (Math.abs(value) < 0.00001) {
      return [["circle", {"data-vector": label, cx: x, cy: y, r: 3, fill: color}],
        ["text", {"data-vector": label, x: x, y: y - 12, fill: color, "font-size": 12, "text-anchor": "middle"}, label + " = 0"]];
    }
    var len = value * scale, end = x + len, dir = Math.sign(value);
    return [["path", {"data-vector": label, d: "M" + x + " " + y + "H" + end, stroke: color, "stroke-width": 3}],
      ["path", {"data-vector": label, d: "M" + (end - dir * 9) + " " + (y - 5) + "L" + end + " " + y + "L" + (end - dir * 9) + " " + (y + 5), fill: "none", stroke: color, "stroke-width": 3}],
      ["text", {"data-vector": label, x: x + len / 2, y: y - 12, fill: color, "font-size": 12, "text-anchor": "middle"}, label + " " + fmt(value)]];
  }

  // A cart's drawing changes only with its mass and the bumpers, so it is built again only then (cartKey); each frame
  // moves it. The vectors are built again only when their set of shapes changes (a vector turns on, off, to zero or
  // from zero); otherwise each frame updates the same elements.
  var cartKey = [], vectorShape = null;
  function render() {
    for (var i = 0; i < 2; i++) {
      var holder = $("cart" + i), key = state.m[i] + " " + state.mode;
      if (cartKey[i] !== key || !holder.firstChild) {
        cartKey[i] = key;
        holder.replaceChildren();
        drawCart(i, holder);
      } else attr(holder.firstChild, "transform", "translate(" + (70 + state.x[i] * 215) + " 0)");
      put($("v" + i), fmt(state.v[i]) + " m/s");
    }
    var vectors = $("vectors"), parts = [];
    for (var k = 0; k < 2; k++) {
      var x = 70 + state.x[k] * 215;
      if ($("show-v").checked) parts = parts.concat(arrowParts(x, 83, state.v[k], 58, "#82e1e0", "v" + (k ? "B" : "A")));
      if ($("show-p").checked) parts = parts.concat(arrowParts(x, 142, state.v[k] * state.m[k], 65, "#d4b1ff", "p" + (k ? "B" : "A")));
    }
    var shape = parts.map(function (part) { return part[0]; }).join();
    if (shape !== vectorShape) {
      vectorShape = shape;
      vectors.replaceChildren();
      parts.forEach(function (part) { svg(part[0], part[1], vectors, part[2]); });
    } else {
      parts.forEach(function (part, n) {
        var el = vectors.childNodes[n];
        Object.keys(part[1]).forEach(function (name) { attr(el, name, part[1][name]); });
        if (part[2] !== undefined) put(el, part[2]);
      });
    }
    put($("momentum"), fmt(state.m.reduce(function (p, m, j) { return p + m * state.v[j]; }, 0)) + " kg·m/s");
    put($("energy"), fmt(state.m.reduce(function (e, m, j) { return e + 0.5 * m * Math.pow(state.v[j], 2); }, 0)) + " J");
    put($("time"), fmt(state.t) + " s");
    put($("phase"), t(state.ended ? "PAUSED BEFORE END STOP" : state.collided ? (state.mode === "elastic" ? "AFTER COLLISION / REBOUND" : "AFTER COLLISION / JOINED")
      : running ? "CARTS IN MOTION" : state.t ? "PAUSED" : "READY TO LAUNCH"));
    put($("launch"), t(running ? "Ⅱ Pause" : state.ended ? "Run complete" : state.t ? "▶ Resume" : "▶ Launch"));
    if ($("launch").disabled !== state.ended) $("launch").disabled = state.ended;
    if ($("step").disabled !== (state.ended || running)) $("step").disabled = state.ended || running;
  }

  function tick(dt) {
    var event = P.advance(state, dt);
    if (event === "collision") {
      $("observation").textContent = t(state.mode === "elastic"
        ? "The carts have rebounded. Total momentum and kinetic energy are unchanged. Compare each cart’s new velocity and momentum arrows."
        : "The hook-and-loop pads have joined the carts. Both now have the same velocity. Total momentum is unchanged; some kinetic energy becomes internal energy.");
    }
    if (event === "end") {
      running = false;
      $("observation").textContent = t("The run paused before an end stop. An end-stop impact would exert an external impulse on the two-cart system. Reset to try another collision.");
    }
    render();
  }

  $("launch").addEventListener("click", function () { running = !running; last = performance.now(); render(); wake(); });
  $("reset").addEventListener("click", reset);
  $("step").addEventListener("click", function () { tick(0.02); });
  ["mode", "mass0", "mass1", "velocity0", "velocity1"].forEach(function (id) { $(id).addEventListener("input", reset); });
  ["show-v", "show-p"].forEach(function (id) { $(id).addEventListener("change", render); });
  // Presets: [mass A, mass B, velocity A, velocity B].
  var PRESETS = {transfer: [0.5, 0.5, 0.8, 0], headon: [0.5, 0.5, 0.8, -0.8], heavy: [1, 0.25, 0.8, 0], chase: [0.5, 0.5, 1.2, 0.3]};
  $("preset").addEventListener("change", function () {
    var a = PRESETS[$("preset").value];
    ["mass0", "mass1", "velocity0", "velocity1"].forEach(function (id, i) { $(id).value = a[i]; });
    reset();
  });

  // The lab check (labcheck.js) reaches the lab through this event, never a global. setup() puts the controls in a
  // question's starting state: the Bumper type select, both Total mass sliders (kg) and both Starting velocity
  // sliders (m/s), then reset() does exactly what a slider input does, so the carts return to the start, the run
  // stops and the readouts and clock reset. Playback is 1x, Show vectors keeps Velocity on and Momentum off, and the
  // Try a setup menu is left alone. It never launches the carts. format is the readout formatter fmt(v, d).
  function labSetup(q) {
    $("mode").value = q.mode;
    ["mass0", "mass1"].forEach(function (id, i) { $(id).value = String(q.mass[i]); });
    ["velocity0", "velocity1"].forEach(function (id, i) { $(id).value = String(q.velocity[i]); });
    $("speed").value = "1";
    $("show-v").checked = true;
    $("show-p").checked = false;
    reset();
  }
  root.addEventListener("zsa-cc:request-lab", function (event) { event.detail.receive({setup: labSetup, format: fmt}); });

  // One animation loop at most, only while the carts move and the workspace is on screen: at rest, paused, after the
  // end stop or scrolled away the page asks for no frames. Coming back into view starts from now, as Launch does.
  var frameId = 0, onScreen = true;
  function wake() {
    if (!frameId && running && onScreen) { last = performance.now(); frameId = window.requestAnimationFrame(frame); }
  }
  function frame(now) {
    frameId = 0;
    if (!running || !onScreen) return;
    tick(Math.min((now - last) / 1000, 0.05) * +$("speed").value);
    last = now;
    if (running) frameId = window.requestAnimationFrame(frame);
  }
  if (typeof IntersectionObserver !== "undefined") {
    new IntersectionObserver(function (entries) { onScreen = entries[entries.length - 1].isIntersecting; wake(); }).observe(root.querySelector(".workspace"));
  }
  reset();
}());
