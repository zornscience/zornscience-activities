// Equilibrium Sandbox: the second reaction system, ions in water. Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq) with added
// salts (a reactant ion, a common ion, an ion that removes SCN⁻, and ions that take no part) and temperature.
// lab.js switches between this and the gas system through the equilibrium-lab-ions event; the model is in model.js.
(function () {
  "use strict";
  const root = document.querySelector('[data-zsa-activity="equilibrium-lab"]');
  if (!root) return;
  const $ = id => document.getElementById(id);
  let M, i18n;
  root.dispatchEvent(new CustomEvent("equilibrium-lab-model", {detail: {receive: api => { M = api.ions; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  const t = (text, values = {}) => i18n ? i18n.text(text, values) : text.replace(/\{(\w+)\}/g, (m, k) => values[k] === undefined ? m : values[k]);
  const text = (el, value) => { if (el.textContent !== value) el.textContent = value; };
  const SVG = "http://www.w3.org/2000/svg";
  const DOSE = 5e-5, MOST = 10, LIMIT = 3600, PARTICLE = 1e-4, CELLS = 220;
  const conc = v => v.toFixed(6) + " M";
  // A rate such as 2.62 × 10⁻⁵.
  const rate = v => { if (!v) return "0"; const [n, power] = v.toExponential(2).split("e"); return n + " × 10" + power.replace("+", "").replace(/./g, c => c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]); };
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  let s, start, rows, marks, added, playing = false, shown = false, drawn = "";

  function make(tag, attrs, parent) {
    const n = document.createElementNS(SVG, tag);
    Object.keys(attrs).forEach(k => n.setAttribute(k, attrs[k]));
    parent.append(n);
    return n;
  }
  function label(parent, x, y, value, fill, anchor) {
    make("text", {x, y, fill, "font-size": 12, "text-anchor": anchor || "middle"}, parent).textContent = value;
  }

  // The color of the solution: Fe³⁺ alone is pale yellow; FeSCN²⁺ absorbs blue and green light, so more of it is a
  // deeper red. The numbers are chosen to look like a test tube, not measured.
  function color(c) {
    const part = (full, reach) => Math.round(full * Math.exp(-c / reach));
    return "rgb(" + part(250, 3e-3) + "," + part(236, 1.8e-4) + "," + part(170, 1.2e-4) + ")";
  }
  // Every cell of the particle view once, in a fixed scattered order. Each kind of ion has its own cells, so an ion
  // stays in place while others come and go.
  const order = Array.from({length: CELLS}, (_, i) => i);
  for (let i = CELLS - 1, seed = 7; i > 0; i--) { seed = seed * 16807 % 2147483647; const j = seed % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  const cell = i => { const c = order[i]; return [246 + c % 20 * 17 + c * 7 % 5 - 2, 33 + Math.floor(c / 20) * 11.6 + c * 3 % 4 - 1.5]; };

  function draw() {
    const count = n => Math.min(CELLS / 4, Math.round(n / s.v / PARTICLE));
    const now = [s.fe, s.scn, s.complex, s.ag, s.solid].map(count), shade = color(s.complex / s.v), key = now.join(" ") + shade;
    if (key === drawn) return;
    drawn = key;
    const svg = $("ion-view");
    svg.replaceChildren();
    [[70, color(start.complex / start.v), 0, t("START")], [160, shade, s.solid, t("NOW")]].forEach(tube => {
      const x = tube[0], deep = Math.min(22, tube[2] / DOSE * 5), half = Math.sqrt(deep * (48 - deep));
      make("path", {d: "M" + (x - 24) + " 62V160a24 24 0 0 0 48 0V62Z", fill: tube[1]}, svg);
      if (deep) make("path", {d: "M" + (x - half) + " " + (184 - deep) + "A24 24 0 0 0 " + (x + half) + " " + (184 - deep) + "Z", fill: "#f4f7fa"}, svg);
      make("path", {d: "M" + (x - 28) + " 30h4V160a24 24 0 0 0 48 0V30h4", fill: "none", stroke: "#bcd3df", "stroke-width": 3, "stroke-linecap": "round"}, svg);
      label(svg, x, 206, tube[3], "#d5e5ee");
    });
    make("rect", {x: 232, y: 20, width: 354, height: 166, rx: 14, fill: "#0c2436", stroke: "#91b6c7", "stroke-width": 2}, svg);
    const glyph = [
      (x, y) => make("circle", {cx: x, cy: y, r: 4.6, fill: "#f0b34c"}, svg),
      (x, y) => make("rect", {x: x - 6.5, y: y - 2.5, width: 13, height: 5, rx: 2.5, fill: "#7fd6c8"}, svg),
      (x, y) => { make("rect", {x: x - 2, y: y - 2.5, width: 11, height: 5, rx: 2.5, fill: "#ff8f8a"}, svg); make("circle", {cx: x - 4, cy: y, r: 4.6, fill: "#e5383b"}, svg); },
      (x, y) => make("circle", {cx: x, cy: y, r: 2.6, fill: "#c9d4dd"}, svg)
    ];
    glyph.forEach((one, kind) => { for (let i = 0; i < now[kind]; i++) one(...cell(i * 4 + kind)); });
    for (let i = 0; i < now[4]; i++) make("rect", {x: 242 + i % 28 * 12, y: 173 - Math.floor(i / 28) * 9, width: 8, height: 8, fill: "#f4f7fa"}, svg);
    label(svg, 409, 206, t("PARTICLE VIEW"), "#d5e5ee");
  }

  // [Fe³⁺], [SCN⁻] and [FeSCN²⁺] in 10⁻³ mol/L. Long runs are drawn with every nth point.
  function graph() {
    const svg = $("ion-graph"), W = 640, H = 260, L = 62, R = 18, T = 20, B = 42;
    const maxX = Math.max(30, s.time), hi = Math.max(2.2, ...rows.map(r => Math.max(r[1], r[2], r[3]) * 1000)) * 1.1;
    const x = v => (L + v / maxX * (W - L - R)).toFixed(1), y = v => (H - B - v / hi * (H - T - B)).toFixed(1);
    svg.replaceChildren();
    make("title", {}, svg).textContent = t("Concentration (10⁻³ mol/L) versus time; solid blue Fe³⁺, dotted green SCN⁻, dashed red FeSCN²⁺.");
    for (let i = 0; i <= 4; i++) {
      const v = hi * i / 4;
      make("path", {d: "M" + L + " " + y(v) + "H" + (W - R), stroke: "#e2e8f0"}, svg);
      label(svg, L - 8, Number(y(v)) + 4, v.toFixed(2), "#334155", "end");
      label(svg, x(maxX * i / 4), 238, (maxX * i / 4).toFixed(0), "#334155");
    }
    marks.forEach(m => make("path", {d: "M" + x(m) + " 20V218", stroke: "#94a3b8", "stroke-dasharray": "3 4"}, svg));
    // A disturbance is two rows at the same time, so rows near a mark are always kept.
    const nth = Math.ceil(rows.length / 400), kept = rows.filter((r, i) => i % nth === 0 || i === rows.length - 1 || marks.includes(r[0]));
    [["#1d4ed8", ""], ["#0f766e", "2 5"], ["#b4232a", "8 4"]].forEach((style, i) => make("path", {
      d: kept.map((r, j) => (j ? "L" : "M") + x(r[0]) + " " + y(r[i + 1] * 1000)).join(" "),
      fill: "none", stroke: style[0], "stroke-width": 3, "stroke-dasharray": style[1] || "none"}, svg));
    label(svg, 350, 274, t("Simulated time (s)"), "#334155");
  }

  function record() { rows.push([s.time, s.fe / s.v, s.scn / s.v, s.complex / s.v, s.solid, s.t, M.K(s.t), M.quotient(s)]); }
  function render() {
    const K = M.K(s.t), Q = M.quotient(s), r = M.rates(s), top = Math.max(r.forward, r.reverse, 1e-15);
    const none = s.scn + s.complex < 1e-8, balanced = Math.abs(Q / K - 1) < .005, change = s.complex / start.complex;
    text($("ion-temp-out"), s.t + " K");
    text($("ion-state"), t(none ? "No SCN⁻ left in solution" : balanced ? "At equilibrium" : Q < K ? "Shifting right →" : "← Shifting left"));
    text($("ion-fe"), conc(s.fe / s.v)); text($("ion-scn"), conc(s.scn / s.v)); text($("ion-complex"), conc(s.complex / s.v));
    text($("ion-k"), K.toFixed(0)); text($("ion-q"), t("Kc · Qc = {q}", {q: none ? t("undefined") : Number.isFinite(Q) ? Q.toFixed(0) : "∞"}));
    text($("ion-color"), t(change < .02 ? "Color now: pale yellow. The red FeSCN²⁺ is gone." : change < .97 ? "Color now: lighter red than the start." : change > 1.03 ? "Color now: darker red than the start." : "Color now: the same red as the start."));
    text($("ion-solid"), s.solid ? t("White solid AgSCN formed: {n} mmol.", {n: (s.solid * 1000).toFixed(3)}) : "");
    $("ion-forward").value = r.forward / top; $("ion-reverse").value = r.reverse / top;
    text($("ion-forward-value"), rate(r.forward)); text($("ion-reverse-value"), rate(r.reverse));
    draw(); graph();
  }
  function say(message, values) { $("ion-explanation").textContent = t(message, values); }
  function setPlaying(on) { playing = on; text($("ion-pause"), t(on ? "Pause" : rows.length > 1 ? "Resume" : "Play")); }
  function reset() {
    s = M.start(); s.time = 0; start = {...s}; rows = []; marks = []; added = {}; drawn = "";
    record(); $("ion-temp").value = s.t; setPlaying(!reduceMotion);
    say(reduceMotion ? "Paused because your device asks for less motion. Press Play to run, or Advance 1 s to step." : "Start at equilibrium. Add a salt or change the temperature, and watch the color and Qc.");
    render();
  }
  function disturb(message) { marks.push(s.time); record(); say(message); render(); }
  // Each change is written at the same time as the row before it, so the graph shows the jump and then the shift.
  $("ion-add").onclick = () => {
    const salt = $("ion-salt").value;
    if (added[salt] >= MOST) { say("That is as much of this salt as the model covers. Choose another salt, or press Reset experiment."); return; }
    added[salt] = (added[salt] || 0) + 1;
    const free = s.scn, dissolved = s.scn + s.complex > 1e-8;
    s = M.add(s, salt, DOSE);
    disturb(salt === "none" ? "Added KNO₃. K⁺ and NO₃⁻ are not in the equation and do not react with these ions. Qc does not change, so there is no shift."
      : salt === "ag" ? (dissolved ? "Added AgNO₃. Ag⁺ joins SCN⁻ in a white solid, AgSCN. With less SCN⁻ in solution, Qc is greater than Kc. The reaction shifts left and the red fades. Kc stays constant." : "Added AgNO₃. No SCN⁻ is left in solution, so the extra Ag⁺ has nothing to join.")
      : salt === "fe" ? (dissolved ? "Added Fe(NO₃)₃. More Fe³⁺ makes Qc less than Kc. The reaction shifts right and the red gets darker. Kc stays constant." : "Added Fe(NO₃)₃. No SCN⁻ is left in solution, so no red FeSCN²⁺ can form.")
      : s.scn > free + 1e-9 ? "Added KSCN. It shares the SCN⁻ ion (a common ion), so Qc is less than Kc. The reaction shifts right and the red gets darker. Kc stays constant." : "Added KSCN, but leftover Ag⁺ took the new SCN⁻ into solid AgSCN.");
  };
  $("ion-temp").oninput = () => {
    const next = Number($("ion-temp").value);
    if (next === s.t) return;
    const up = next > s.t;
    s = {...s, t: next};
    disturb(up ? "Heating favors the endothermic reverse reaction. Kc decreases, the reaction shifts left and the red fades a little." : "Cooling favors the exothermic forward reaction. Kc increases, the reaction shifts right and the red gets a little darker.");
  };
  function tick(dt) {
    s = {...M.advance(s, dt), time: s.time + dt};
    record(); render();
    if (rows.length >= LIMIT) { setPlaying(false); say("This run has reached its recording limit. Reset experiment to start a new graph."); }
  }
  $("ion-pause").onclick = () => { if (rows.length < LIMIT) setPlaying(!playing); };
  $("ion-step").onclick = () => { if (rows.length < LIMIT) { tick(1); setPlaying(false); } };
  setInterval(() => { if (shown && playing && !document.hidden) tick(.25); }, 250);
  root.addEventListener("equilibrium-lab-ions", event => event.detail.receive({
    reset,
    show(on) { shown = on; if (on && !s) reset(); },
    csv: () => t("time_s,Fe3+_M,SCN-_M,FeSCN2+_M,AgSCN_solid_mol,temperature_K,Kc,Qc") + "\n" + rows.map(r => r.map(v => Number.isFinite(v) ? Number(v.toPrecision(6)) : "").join(",")).join("\n")
  }));
}());
