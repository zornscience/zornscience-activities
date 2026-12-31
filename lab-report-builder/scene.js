// Lab Report Builder: the picture on the stage. An argument is a bridge from the data to the claim: each piece of
// evidence is a pier, the science idea is the cable, and the connection is the deck. It shows what is written and what
// is missing; it is never a score. Everything in it is also in the list of steps and in the line under the picture, so
// the drawing is one image with a text name. All motion is CSS (lab-report-builder.css) and stops with reduced motion.
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", LEFT = 88, RIGHT = 332, TOP = 134, WATER = 206;
  function el(parent, tag, attrs, text) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function gradient(defs, id, from, to) {
    var g = el(defs, "linearGradient", {id: id, x1: 0, y1: 0, x2: 0, y2: 1});
    el(g, "stop", {offset: 0, "stop-color": from}); el(g, "stop", {offset: 1, "stop-color": to});
  }
  // go(step) opens a step when its part of the picture is pressed (the list of steps does the same from the keyboard).
  function make(host, go) {
    var svg = el(null, "svg", {viewBox: "0 0 420 244", role: "img", "class": "zsa-lrb-bridge"}), p = {};
    var defs = el(svg, "defs");
    gradient(defs, "zsa-lrb-rock", "#5b4bb5", "#2a2169"); gradient(defs, "zsa-lrb-pier", "#c4b5fd", "#6d4fe0");
    gradient(defs, "zsa-lrb-water", "#1e6fb8", "#123a78"); gradient(defs, "zsa-lrb-plank", "#fde68a", "#f0a92b");
    function part(name, step) {
      var g = el(svg, "g", {"class": "zsa-lrb-part zsa-lrb-" + name});
      if (step) { g.setAttribute("data-step", step); g.addEventListener("click", function () { go(step); }); }
      p[name] = g; return g;
    }
    // The moon and the far hills. The land runs past both sides, so a wide stage shows no edge.
    el(svg, "circle", {cx: 214, cy: 34, r: 15, "class": "zsa-lrb-moon"});
    el(svg, "path", {d: "M88 176 L142 118 L176 152 L228 98 L276 150 L306 126 L332 150 V206 H88 Z", "class": "zsa-lrb-hills"});
    var water = part("water");
    el(water, "rect", {x: 80, y: WATER, width: 260, height: 38, fill: "url(#zsa-lrb-water)"});
    [[104, 215, 40], [286, 214, 36], [112, 233, 34], [262, 237, 44], [176, 212, 26]].forEach(function (w) { el(water, "path", {d: "M" + w[0] + " " + w[1] + " h" + w[2], "class": "zsa-lrb-wave"}); });

    var data = part("data", "data");
    el(data, "path", {d: "M-700 " + TOP + " H78 q10 0 10 10 L82 170 L90 206 L84 244 H-700 Z", fill: "url(#zsa-lrb-rock)"});
    el(data, "path", {d: "M-700 " + TOP + " H78 q10 0 10 10 v2 H-700 Z", "class": "zsa-lrb-grass"});
    el(data, "path", {d: "M20 " + TOP + " V104 M52 " + TOP + " V104", "class": "zsa-lrb-post"});
    el(data, "rect", {x: 8, y: 62, width: 56, height: 46, rx: 6, "class": "zsa-lrb-board"});
    [[16, 14], [28, 24], [40, 18], [52, 32]].forEach(function (b) { el(data, "rect", {x: b[0], y: 102 - b[1], width: 8, height: b[1], rx: 1.5, "class": "zsa-lrb-bar"}); });
    p.dataText = el(data, "text", {x: 40, y: 172, "class": "zsa-lrb-label"});

    var claim = part("claim", "claim");
    el(claim, "path", {d: "M1120 " + TOP + " H342 q-10 0 -10 10 L338 170 L330 206 L336 244 H1120 Z", fill: "url(#zsa-lrb-rock)"});
    el(claim, "path", {d: "M1120 " + TOP + " H342 q-10 0 -10 10 v2 H1120 Z", "class": "zsa-lrb-grass"});
    el(claim, "path", {d: "M388 " + TOP + " V52", "class": "zsa-lrb-pole"});
    el(claim, "path", {d: "M388 54 C372 46 360 62 342 54 V84 C360 92 372 76 388 84 Z", "class": "zsa-lrb-flag"});
    el(claim, "path", {d: "M356 68 l6 7 l12 -14", "class": "zsa-lrb-tick"});
    p.claimText = el(claim, "text", {x: 379, y: 172, "class": "zsa-lrb-label"});

    var piers = part("piers", "evidence");
    p.evidenceText = el(svg, "text", {x: 210, y: 228, "class": "zsa-lrb-label zsa-lrb-label--water"});
    var idea = part("idea", "reasoning");
    el(idea, "path", {d: "M" + LEFT + " 138 V66 M" + RIGHT + " 138 V66", "class": "zsa-lrb-tower"});
    el(idea, "path", {d: "M" + LEFT + " 68 Q210 152 " + RIGHT + " 68", "class": "zsa-lrb-cable"});
    for (var x = LEFT + 20.5; x < RIGHT - 5; x += 20.5) {
      var u = (x - LEFT) / (RIGHT - LEFT), y = (1 - u) * (1 - u) * 68 + 2 * u * (1 - u) * 152 + u * u * 68;
      el(idea, "path", {d: "M" + x + " " + y.toFixed(1) + " V136", "class": "zsa-lrb-hanger"});
    }
    p.reasoningText = el(svg, "text", {x: 210, y: 86, "class": "zsa-lrb-label"});
    var deck = part("deck", "reasoning");
    for (var i = 0; i < 12; i++) el(deck, "rect", {x: (LEFT + i * 20.34).toFixed(1), y: 134, width: 18.6, height: 9, rx: 2, fill: "url(#zsa-lrb-plank)", "class": "zsa-lrb-plank"});
    el(svg, "path", {d: "M" + LEFT + " 138 H" + RIGHT, "class": "zsa-lrb-gap"});
    el(svg, "path", {d: "M" + LEFT + " 138 Q210 206 " + RIGHT + " 138", "class": "zsa-lrb-sag"});

    // The flask that crosses: a small character of this activity's own
    var walk = part("walker"), body = el(walk, "g", {"class": "zsa-lrb-walkerbody"});
    el(body, "path", {d: "M70 128 v6 M80 128 v6", "class": "zsa-lrb-leg"});
    el(body, "path", {d: "M70 96 h10 M71.5 97 v11 L61.5 125 q-2 4 3 4 h21 q5 0 3 -4 L78.5 108 v-11", "class": "zsa-lrb-glass"});
    el(body, "path", {d: "M67 116 L62.6 124 q-1.4 3.6 2.6 3.6 h19.6 q4 0 2.6 -3.6 L83 116 Z", "class": "zsa-lrb-liquid"});
    el(body, "circle", {cx: 71.4, cy: 114.5, r: 2, "class": "zsa-lrb-eye"}); el(body, "circle", {cx: 78.6, cy: 114.5, r: 2, "class": "zsa-lrb-eye"});
    el(body, "path", {d: "M72.6 119.6 q2.4 2.4 4.8 0", "class": "zsa-lrb-smile"});
    var sparks = part("sparks");
    [[352, 40], [366, 30], [392, 34], [404, 46], [338, 58], [408, 66]].forEach(function (s) { el(sparks, "path", {d: "M" + s[0] + " " + (s[1] - 5) + " l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 z"}); });
    host.appendChild(svg);

    var drawn = "";
    function drawPiers(count) {
      var slots = Math.max(2, count), key = count + "/" + slots;
      if (key === drawn) return;
      var had = Number(drawn.split("/")[0] || 0);
      drawn = key;
      while (piers.firstChild) piers.removeChild(piers.firstChild);
      for (var n = 0; n < slots; n++) {
        var cx = LEFT + (RIGHT - LEFT) * (n + 1) / (slots + 1), g = el(piers, "g", {"class": "zsa-lrb-pier" + (n < count ? " zsa-lrb-pier--on" + (n >= had ? " zsa-lrb-pier--new" : "") : "")});
        el(g, "path", {d: "M" + (cx - 13) + " 143 h26 v7 h-4 l3 62 h-24 l3 -62 h-4 z"});
        el(g, "text", {x: cx, y: 180, "class": "zsa-lrb-piernumber"}, String(n + 1));
      }
    }
    return function draw(parts, words) {
      drawPiers(parts.evidence);
      p.claimText.classList.toggle("zsa-lrb-label--long", words.claim.length > 8);
      p.dataText.textContent = words.data; p.claimText.textContent = words.claim; p.evidenceText.textContent = words.evidence; p.reasoningText.textContent = words.reasoning;
      svg.setAttribute("aria-label", words.name);
      svg.setAttribute("class", "zsa-lrb-bridge" + ["data", "claim", "idea", "link"].map(function (k) { return parts[k] ? " zsa-lrb-has-" + k : ""; }).join("") + (parts.evidence ? " zsa-lrb-has-evidence" : "") +
        (parts.line === "across" ? " zsa-lrb-across" : "") + (parts.line === "sag" ? " zsa-lrb-sagging" : ""));
    };
  }
  var root = document.querySelector('[data-zsa-activity="lab-report-builder"]');
  if (root) root.addEventListener("zsa:request-scene", function (event) { event.detail.receive({make: make}); }, {once: true});
}());
