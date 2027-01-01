(function () {
  "use strict";
  // Homeostasis Feedback Loop Lab: the page. One volunteer per run, two negative feedback loops, five parts.
  //   Part 1, Blood sugar after a meal: no meal, small, large and medium meals. Insulin brings blood sugar back.
  //   Part 2, Blood sugar during exercise: 0, 60, 30 and 90 minutes. Glucagon keeps blood sugar from falling far.
  //   Part 3, Body temperature: rooms at 22, 10, 40 and 30 °C. Shivering and sweating keep body temperature steady.
  //   Part 4, Blood sugar sensor off: the large meal with the sensor on, then meals with the sensor off.
  //   Part 5, Temperature sensor off: the 10 °C room with the sensor on, then rooms with the sensor off.
  // Every part has a worked example (Row 1, a button that runs it) and a 1-tap prediction (higher, same, lower) before
  // Run unlocks on each later row. A feedback loop strip shows the change, the sensor and the response; a graph shows
  // every row run so far. A key terms bar glosses six words with their Spanish (or English). All text comes from
  // data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Nothing is typed. Nothing is
  // stored or sent: the run lives in the URL (?seed=) so a reload, a language switch or a teacher's link opens the same
  // volunteer.
  const root = document.querySelector('[data-zsa-activity="homeostasis-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-hm:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-hm:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-hm-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const checking = params.get("check") === "1";
  const LESSON = "https://zornscience.org/science/biology/unit-6-cells-and-homeostasis/organ-systems/";
  const ACTIVITY = "https://activities.zornscience.org/homeostasis-lab/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-hm-runbar", "zsa-hm-terms", "zsa-hm-track", "zsa-hm-bench", "zsa-hm-task", "zsa-hm-datawrap", "zsa-hm-live", "zsa-hm-check"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value); });
    if (text !== undefined && text !== null) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  function svg(tag, attrs, parent, text) {
    const node = document.createElementNS(SVG, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined) node.setAttribute(key, String(value)); });
    if (text !== undefined && text !== null) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    arrow: "M5 12h13M13 6l6 6-6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    play: "M8 5v14l11-7z",
    book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM8 7h7"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-hm-icon", "aria-hidden": "true", focusable: "false"}, parent);
    svg("path", {d: ICONS[name], fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"}, node);
    return node;
  }
  function button(label, iconName, attrs, parent, onClick) {
    const node = el("button", Object.assign({type: "button", class: "zsa-btn"}, attrs || {}), parent);
    if (iconName) icon(iconName, node);
    el("span", {}, node, label);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }
  const cap = text => text.charAt(0).toUpperCase() + text.slice(1);

  // ---- Names ----
  const PARTS = {1: w("Blood sugar after a meal"), 2: w("Blood sugar during exercise"), 3: w("Body temperature"),
    4: w("Blood sugar sensor off"), 5: w("Temperature sensor off")};
  const SUGAR = n => n !== 3 && n !== 5;
  const MEALS = {none: w("No meal"), small: w("Small meal"), medium: w("Medium meal"), large: w("Large meal")};
  const AMOUNTS = {"none": w("none"), "a little": w("a little"), "some": w("some"), "a lot": w("a lot"), "no change": w("no change")};
  const RESPONSES = {"shivering:a lot": w("Strong shivering"), "sweating:a little": w("Light sweating"), "sweating:a lot": w("Heavy sweating")};
  const MEASURES = {1: w("highest blood sugar"), 2: w("lowest blood sugar"), 3: w("body temperature after 1 hour"),
    4: w("blood sugar after 3 hours"), 5: w("body temperature after 1 hour")};
  const PREDICT = {up: w("Higher"), same: w("Same"), down: w("Lower")};
  const PREDICT_T = {up: w("Warmer"), same: w("Same"), down: w("Cooler")};
  const CHANGE = {up: w("higher"), same: w("the same"), down: w("lower")};
  const CHANGE_T = {up: w("warmer"), same: w("the same"), down: w("cooler")};
  const ARROWS = {up: "↑", same: "→", down: "↓"};
  const words = n => SUGAR(n) ? PREDICT : PREDICT_T;
  const mgdl = n => t("{n} mg/dL", {n});
  const celsius = tenths => t("{n} °C", {n: model.degrees(tenths)});
  // The name of a trial, with its sensor in parts 4 and 5: "Large meal, sensor off".
  function trialName(trial, withSensor) {
    const name = trial.kind === "meal" ? t(MEALS[trial.meal])
      : trial.kind === "exercise" ? (trial.minutes ? t("{n} minutes of exercise", {n: trial.minutes}) : t("No exercise"))
        : t("Room at {n} °C", {n: trial.room});
    if (!withSensor) return name;
    return trial.sensor ? t("{trial}, sensor on", {trial: name}) : t("{trial}, sensor off", {trial: name});
  }
  const rowName = (n, i) => trialName(model.PARTS[n][i], n >= 4);
  const responseText = r => r.response === "none" ? t("None") : t(RESPONSES[r.response + ":" + r.amount]);
  const valueText = (n, r) => model.MEASURE[n] === "temp" ? celsius(model.measure(n, r)) : mgdl(model.measure(n, r));
  // Every number a row gives, in one line for the data panel and the screen reader.
  function resultText(r) {
    if (r.kind === "meal") return t("Highest {peak} mg/dL, after 3 hours {after} mg/dL, insulin: {insulin}", {peak: r.peak, after: r.after, insulin: t(AMOUNTS[r.insulin])});
    if (r.kind === "exercise") return t("Lowest {low} mg/dL, glucagon: {glucagon}", {low: r.low, glucagon: t(AMOUNTS[r.glucagon])});
    return t("Body temperature {temp} °C, response: {response}", {temp: model.degrees(r.temp), response: responseText(r).toLowerCase()});
  }
  const rangeText = r => r.inRange ? t("In the normal range.") : t("Out of the normal range.");

  // ---- State ----
  // done[n]: how many rows of part n have been run (0 to 4). preds[n][i]: the prediction for row i.
  let seed, run, part = 1, confirmNew = false, openTerm = null;
  let done, preds;
  function clearWork() {
    done = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0};
    preds = {1: [], 2: [], 3: [], 4: [], 5: []};
  }
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const ROWS = n => model.PARTS[n];
  const partDone = n => done[n] === ROWS(n).length;
  const anyWork = () => Object.values(done).some(x => x > 0) || Object.values(preds).some(list => list.some(Boolean));
  const result = (n, i) => model.result(run, ROWS(n)[i]);

  // ---- Run bar ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-hm-barinfo"}, bar);
    el("p", {class: "zsa-hm-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-hm-barmeta"}, info, t("Volunteer at rest: blood sugar {sugar} mg/dL, body temperature {temp} °C.", {sugar: run.sugar, temp: model.degrees(run.temp)}));
    const side = el("div", {class: "zsa-hm-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-hm-confirm", id: "zsa-hm-confirm"}, side, t("A new run gives a new volunteer and clears your results. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-hm-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else if (!checking) {
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, askNew);
    }
  }
  function askNew() {
    if (!anyWork()) { startNew(); return; }
    confirmNew = true; drawBar(); focusKey("new-yes");
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The volunteer is new, and your results are cleared."));
    $("task-title").focus();
  }

  // ---- Key terms bar: six words, each with a short gloss and its Spanish (or, in Spanish, its English) ----
  const TERMS = [
    ["homeostasis", w("homeostasis"), w("Keeping conditions inside the body steady, like blood sugar and body temperature.")],
    ["feedback", w("negative feedback"), w("A response that undoes a change and brings a condition back to normal.")],
    ["sensor", w("sensor"), w("A body part that detects a change, like a rise in blood sugar.")],
    ["insulin", w("insulin"), w("A hormone from the pancreas. It lowers blood sugar.")],
    ["glucagon", w("glucagon"), w("A hormone from the pancreas. It raises blood sugar.")],
    ["range", w("normal range"), w("The healthy values, such as 70 to 140 mg/dL for blood sugar.")]
  ];
  // The other language's word: the Spanish from data.js on an English page, the English key on a Spanish page.
  const otherWord = term => i18n.lang === "es" ? term : data.copy.es[term];
  function drawTerms() {
    const box = $("terms");
    box.replaceChildren();
    const head = el("div", {class: "zsa-hm-termshead"}, box);
    icon("book", head);
    el("h2", {id: "zsa-hm-terms-title"}, head, t("Key terms"));
    el("p", {class: "zsa-hm-small zsa-hm-termsnote"}, head, t("Tap a word to see what it means."));
    const list = el("div", {class: "zsa-hm-termlist", role: "group", "aria-labelledby": "zsa-hm-terms-title"}, box);
    TERMS.forEach(([id, term]) => {
      button(t(term), null, {class: "zsa-btn zsa-hm-term", "aria-expanded": openTerm === id ? "true" : "false", "aria-controls": "zsa-hm-gloss", "data-zsa-key": "term:" + id}, list, () => {
        openTerm = openTerm === id ? null : id;
        drawTerms(); focusKey("term:" + id);
        if (openTerm) announce(glossText(id));
      });
    });
    const gloss = el("div", {class: "zsa-hm-gloss", id: "zsa-hm-gloss", hidden: !openTerm}, box);
    if (openTerm) {
      const [, term, def] = TERMS.find(x => x[0] === openTerm);
      const p = el("p", {}, gloss);
      el("strong", {}, p, cap(t(term)));
      // Only the other-language word carries its lang, so a screen reader reads it with the right voice.
      const [before, after] = t(i18n.lang === "es" ? w("in English: {word}") : w("in Spanish: {word}"), {word: "\u0000"}).split("\u0000");
      const other = el("span", {class: "zsa-hm-other"}, p, " (" + before);
      el("span", {lang: i18n.lang === "es" ? "en" : "es-MX"}, other, otherWord(term));
      other.append((after || "") + ")");
      el("span", {}, p, ". " + t(def));
    }
  }
  function glossText(id) {
    const [, term, def] = TERMS.find(x => x[0] === id);
    return cap(t(term)) + " (" + t(i18n.lang === "es" ? w("in English: {word}") : w("in Spanish: {word}"), {word: otherWord(term)}) + "). " + t(def);
  }

  // ---- Progress track: five parts, each a button ----
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4, 5].forEach(n => {
      const li = el("li", {class: "zsa-hm-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-hm-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-hm-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-hm-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 5", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- The bench: the feedback loop strip, a graph of every row run so far, and the results table ----
  // The row the loop strip shows: the last row run, or Row 1 before any row is run.
  const loopRow = n => Math.max(0, done[n] - 1);
  function drawLoop(parent, n) {
    const i = loopRow(n), trial = ROWS(n)[i], ran = i < done[n], r = result(n, i);
    const wrap = el("div", {class: "zsa-hm-loop"}, parent);
    el("p", {class: "zsa-hm-looptitle"}, wrap, t("Feedback loop, Row {n}", {n: i + 1}) + (ran ? "" : " " + t("(not run yet)")));
    const ol = el("ol", {class: "zsa-hm-loopsteps"}, wrap);
    const step = (label, value, extra) => {
      const li = el("li", {class: "zsa-hm-loopstep" + (extra ? " " + extra : "")}, ol);
      el("span", {class: "zsa-hm-looplabel"}, li, label);
      el("span", {class: "zsa-hm-loopvalue"}, li, value);
      return li;
    };
    step(t("Change"), trialName(trial, false));
    const where = SUGAR(n) ? t("Pancreas") : t("Brain");
    step(t("Sensor"), trial.sensor ? t("{where}: on", {where}) : t("{where}: off", {where}), trial.sensor ? null : "zsa-hm-loopstep--off");
    let response;
    if (!ran) response = t("Not run yet");
    else if (r.kind === "meal") response = t("Insulin: {amount}", {amount: t(AMOUNTS[r.insulin])});
    else if (r.kind === "exercise") response = t("Glucagon: {amount}", {amount: t(AMOUNTS[r.glucagon])});
    else response = responseText(r);
    step(t("Response"), response);
    const back = !ran ? "" : !trial.sensor ? (r.inRange ? t("Nothing changed, so nothing needed undoing.") : t("No signal, so nothing undoes the change."))
      : t("The response undoes the change: negative feedback.");
    if (back) el("p", {class: "zsa-hm-loopback" + (r.inRange ? "" : " zsa-hm-loopback--off")}, wrap, back);
  }
  // Helpers first. All sizes are drawing units; nothing here feeds the results.
  const paint = name => "url(#zsa-hm-" + name + ")";
  const group = (p, attrs) => svg("g", attrs, p);
  const path = (p, d, fill, attrs) => svg("path", {d, fill, ...attrs}, p);
  const rect = (p, x, y, width, height, rx, fill, attrs) => svg("rect", {x, y, width, height, rx, fill, ...attrs}, p);
  const oval = (p, cx, cy, rx, ry, fill, attrs) => svg("ellipse", {cx, cy, rx, ry, fill, ...attrs}, p);
  const line = (p, d, stroke, width, attrs) => path(p, d, "none", {stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs});
  const caption = (p, x, y, cls, text, anchor) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls, "aria-hidden": "true"}, p, text);
  // detail: shading that high contrast mode leaves out.
  const detail = {class: "zsa-hm-detail"};
  function materials(pic) {
    const defs = svg("defs", {}, pic);
    function gradient(name, palette, direction, radial) {
      const g = svg(radial ? "radialGradient" : "linearGradient", {id: "zsa-hm-" + name, ...direction}, defs);
      palette.split(" ").forEach((spec, i, stops) => {
        const [color, opacity] = spec.split("/");
        svg("stop", {offset: i / (stops.length - 1), "stop-color": "#" + color, "stop-opacity": opacity}, g);
      });
    }
    const down = {x2: 0, y2: 1};
    gradient("display", "0b1b2c 12283e", down);
    gradient("body", "2f8fa8 1f6c86 134a62", down);
    gradient("lit", "96fdd7/.75 96fdd7/.2 96fdd7/0", {}, true);
    gradient("blood", "8f1420 e0475a a51a2a");
    gradient("organ", "ffd9a0 e79a45", down);
    gradient("brain", "ffc4cf e2768c", down);
    return defs;
  }
  // The volunteer, as on a body scanner: the organ that senses the change (the pancreas for blood sugar, the brain for
  // temperature), what changed in the corner, and the response of the last row. Every part of it is also in words in
  // the feedback loop under the drawing.
  function drawBody(pic, n) {
    const i = loopRow(n), trial = ROWS(n)[i], ran = i < done[n], r = result(n, i), sugar = SUGAR(n), on = trial.sensor;
    const g = group(pic, {class: "zsa-hm-body"}), edge = {stroke: "#8fe3f2", "stroke-width": 2.5, "stroke-linejoin": "round"};
    oval(pic, 100, 150, 96, 150, "#6fd3ea", {opacity: .09, ...detail});
    path(g, "M84 84V102Q82 110 66 114Q38 120 34 146L20 240Q18 252 28 254Q38 255 41 243L54 176L56 340H96L100 262L104 340H144L146 176L159 243Q162 255 172 254Q182 252 180 240L166 146Q162 120 134 114Q118 110 116 102V84Z", paint("body"), edge);
    path(g, "M100 14Q132 14 131 50Q130 84 100 94Q70 84 69 50Q68 14 100 14Z", paint("body"), edge);
    line(g, "M66 150V230M134 150V230", "#bff3ff", 2, {opacity: .35, ...detail});
    const lit = (x, y, size) => { if (on) oval(pic, x, y, size, size, paint("lit"), {class: "zsa-hm-detail" + (ran && fresh ? " zsa-hm-pulse" : "")}); };
    const off = (x, y, size) => line(pic, `M${x - size} ${y - size}L${x + size} ${y + size}M${x + size} ${y - size}L${x - size} ${y + size}`, "#ff6b57", 6, {class: "zsa-hm-cross"});
    if (sugar) {
      // Stomach, pancreas and a blood vessel with sugar in it: one cube for each 15 mg/dL of the value measured.
      path(pic, "M104 132Q132 128 130 154Q128 178 98 176Q84 174 84 166Q104 166 104 150Z", "#f29aa6", {stroke: "#8f3245", "stroke-width": 2});
      lit(92, 192, 52);
      path(pic, "M62 186Q74 176 92 182Q112 188 128 180Q134 184 126 194Q106 206 86 200Q66 204 62 186Z", on ? paint("organ") : "#7f8d98", {stroke: "#7a4710", "stroke-width": 2, class: "zsa-hm-organ"});
      if (!on) off(95, 191, 17);
      rect(pic, 168, 22, 28, 236, 14, paint("blood"), {stroke: "#ffb3bb", "stroke-width": 2});
      const cubes = ran ? Math.round(model.measure(n, r) / 15) : Math.round(run.sugar / 15);
      for (let k = 0; k < cubes; k++) rect(pic, (k % 2 ? 183 : 171.5), 246 - k * 13.4, 10, 10, 2, "#ffffff", {stroke: "#7f1d2a", "stroke-width": 1, class: "zsa-hm-cube" + (ran && fresh ? " zsa-hm-drop" : "")});
      if (ran && on && r[r.kind === "meal" ? "insulin" : "glucagon"] !== "none") line(pic, "M130 188H162M154 180L163 188L154 196", "#96fdd7", 4.5, {class: fresh ? "zsa-hm-drop" : null});
    } else {
      lit(100, 44, 50);
      path(pic, "M76 50Q72 34 84 28Q90 20 101 23Q114 19 119 29Q130 36 125 49Q124 59 112 58L106 68H98L97 59Q80 62 76 50Z", on ? paint("brain") : "#7f8d98", {stroke: "#7f2a40", "stroke-width": 2, class: "zsa-hm-organ"});
      if (on) line(pic, "M84 40Q92 34 98 42T116 40M88 51Q98 46 106 52", "#8f3245", 2, detail);
      else off(100, 44, 18);
      if (ran && r.response !== "none") {
        const many = r.amount === "a lot";
        line(pic, "M100 72V128M92 120L100 129L108 120", "#96fdd7", 4.5);
        if (r.response === "sweating") {
          (many ? [[62, 30], [140, 34], [56, 64], [146, 70], [44, 128], [156, 130], [84, 146], [116, 160], [28, 190], [172, 192], [92, 200]] : [[62, 36], [140, 58], [50, 130], [150, 140]])
            .forEach(([x, y]) => path(pic, `M${x} ${y - 11}Q${x + 9} ${y + 2} ${x} ${y + 8}Q${x - 9} ${y + 2} ${x} ${y - 11}Z`, "#7fd4ff", {stroke: "#0b4a72", "stroke-width": 1.2, class: "zsa-hm-sweat" + (fresh ? " zsa-hm-drop" : "")}));
        } else line(pic, "M20 128l-9 8 9 8-9 8 9 8M180 128l9 8-9 8 9 8-9 8M54 22l-9 8 9 8-9 8 9 8M146 22l9 8-9 8 9 8-9 8", "#ffffff", 4, {class: fresh ? "zsa-hm-drop" : null});
      }
    }
    // What changed: the meal on its plate, the minutes on a clock, or the room's weather.
    const c = group(pic, {transform: "translate(34 40)"});
    if (trial.kind === "meal") {
      const size = {none: 0, small: 6, medium: 10, large: 14}[trial.meal];
      oval(c, 0, 0, 25, 25, "#f3f7fa", {stroke: "#8fa3b4", "stroke-width": 2}); oval(c, 0, 0, 17, 17, "#dfe8ee", detail);
      if (size) { oval(c, -3, 2, size, size * .8, "#e2a23b", {stroke: "#7a4d0c", "stroke-width": 1.5}); oval(c, size * .55, -size * .5, size * .55, size * .5, "#5aa845", {stroke: "#23541a", "stroke-width": 1.5}); }
    } else if (trial.kind === "exercise") {
      oval(c, 0, 2, 24, 24, "#f3f7fa", {stroke: "#8fa3b4", "stroke-width": 3}); rect(c, -5, -30, 10, 8, 2, "#8fa3b4");
      // One turn of the clock is 2 hours.
      const a = trial.minutes * 3 * Math.PI / 180;
      if (trial.minutes) path(c, `M0 2V-16A18 18 0 ${trial.minutes > 60 ? 1 : 0} 1 ${(18 * Math.sin(a)).toFixed(1)} ${(2 - 18 * Math.cos(a)).toFixed(1)}Z`, "#ffb454");
      line(c, "M0 2V-14", "#1f2937", 3);
    } else if (trial.room < 15) line(c, "M0 -23V23M-20 -11.5L20 11.5M-20 11.5L20 -11.5M-6 -20L0 -14L6 -20M-6 20L0 14L6 20", "#bfe6ff", 4);
    else {
      const hot = trial.room > 25;
      if (hot) for (let a = 0; a < 8; a++) line(c, "M0 -18V-25", "#ffcf4d", 4, {transform: `rotate(${a * 45})`});
      oval(c, 0, 0, hot ? 13 : 15, hot ? 13 : 15, hot ? "#ffb52e" : "#d7e3ea", {stroke: hot ? "#8a5200" : "#7f95a5", "stroke-width": 2});
    }
  }
  const LINE = ["#d3e0ea", "#4fe0c2", "#ffb454", "#cbaaff"];
  function graphTitle(n) {
    const parts = [SUGAR(n) ? t("Graph of blood sugar over 3 hours, with the normal range from 70 to 140 mg/dL shaded.")
      : t("Graph of body temperature over 1 hour, with the normal range from 36.5 to 37.5 °C shaded.")];
    ROWS(n).forEach((trial, i) => {
      parts.push(i < done[n] ? t("Row {n}, {trial}: {result}.", {n: i + 1, trial: rowName(n, i), result: resultText(result(n, i))})
        : t("Row {n}, {trial}: not run yet.", {n: i + 1, trial: rowName(n, i)}));
    });
    return parts.join(" ");
  }
  function drawGraph(parent, n) {
    const sugar = SUGAR(n);
    const [y0, y1, step] = sugar ? (n === 4 ? [60, 260, 40] : [60, 160, 20]) : [34, 40, 1];
    const tMax = sugar ? 180 : 60, tStep = sugar ? 30 : 10;
    const X0 = 280, X1 = 590, Y0 = 266, Y1 = 26;
    const px = x => X0 + (X1 - X0) * x / tMax, py = v => Y0 - (Y0 - Y1) * (v - y0) / (y1 - y0);
    const pic = svg("svg", {viewBox: "0 0 640 330", class: "zsa-hm-scene", role: "img", "aria-labelledby": "zsa-hm-graph-title"}, parent);
    svg("title", {id: "zsa-hm-graph-title"}, pic, graphTitle(n));
    materials(pic);
    rect(pic, -1500, -500, 4000, 1400, 0, paint("display"));
    drawBody(pic, n);
    rect(pic, 204, 8, 428, 314, 14, "#071421", {stroke: "#3b5a72", "stroke-width": 2});
    const [lo, hi] = sugar ? model.SUGAR_RANGE : model.TEMP_RANGE.map(x => x / 10);
    const words = (x, y, cls, label, anchor, more) => svg("text", {x, y, "text-anchor": anchor || null, class: cls, "aria-hidden": "true", ...more}, pic, label);
    rect(pic, X0, py(hi), X1 - X0, py(lo) - py(hi), 0, "#2fbf71", {"fill-opacity": .3, class: "zsa-hm-range"});
    for (let v = y0; v <= y1 + 1e-9; v += step) {
      line(pic, `M${X0} ${py(v)}H${X1}`, "#4a647a", 1, detail);
      words(X0 - 7, py(v) + 6, "zsa-hm-svgtick", String(v), "end");
    }
    for (let x = 0; x <= tMax; x += tStep) words(px(x), Y0 + 22, "zsa-hm-svgtick", String(x), "middle");
    line(pic, `M${X0} ${Y1}V${Y0}H${X1}`, "#c9d8e4", 2.5);
    words((X0 + X1) / 2, 314, "zsa-hm-svgsmall", t("Time (minutes)"), "middle");
    words(224, (Y0 + Y1) / 2, "zsa-hm-svgsmall", sugar ? t("Blood sugar (mg/dL)") : t("Body temperature (°C)"), "middle", {transform: "rotate(-90 224 " + (Y0 + Y1) / 2 + ")"});
    // The key, under the drawing where its writing stays full size on a phone.
    const key = el("div", {class: "zsa-hm-key", "aria-hidden": "true"}, parent);
    el("span", {class: "zsa-hm-svgkey zsa-hm-svgkey--range"}, key, t("Normal range"));
    if (n >= 4) el("span", {class: "zsa-hm-svgkey zsa-hm-svgkey--off"}, key, t("Sensor off"));
    const ends = [];
    ROWS(n).forEach((trial, i) => {
      if (i >= done[n]) return;
      const pts = [];
      for (let x = 0; x <= tMax; x += sugar ? 5 : 2) {
        const v = sugar ? model.sugarAt(run, trial, x) : model.tempAt(run, trial, x);
        pts.push(px(x).toFixed(1) + "," + py(Math.min(y1, Math.max(y0, v))).toFixed(1));
      }
      const last = i === done[n] - 1;
      svg("polyline", {points: pts.join(" "), fill: "none", stroke: LINE[i], class: last && fresh ? "zsa-hm-fresh" : null, "stroke-width": last ? 5 : 3, "stroke-dasharray": trial.sensor ? null : "9 6",
        "stroke-linejoin": "round", "stroke-linecap": "round"}, pic);
      ends.push([i, Number(pts[pts.length - 1].split(",")[1])]);
    });
    // Row labels at the end of each line, spread at least 26 px apart so they never sit on top of each other.
    ends.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const GAP = 28, top = Y1 + 12, bottom = Y0 - 12;
    ends.forEach((e, k) => { e[1] = Math.max(top, e[1], k ? ends[k - 1][1] + GAP : top); });
    for (let k = ends.length - 1; k >= 0; k--) ends[k][1] = Math.min(ends[k][1], k === ends.length - 1 ? bottom : ends[k + 1][1] - GAP);
    ends.forEach(([i, ly]) => {
      svg("circle", {cx: X1 + 21, cy: ly, r: 13, fill: LINE[i], class: "zsa-hm-end"}, pic);
      svg("text", {x: X1 + 21, y: ly + 6.5, "text-anchor": "middle", class: "zsa-hm-svgnum", fill: "#071421", "aria-hidden": "true"}, pic, String(i + 1));
    });
  }
  // On phones keep one copy of the drawing in the task card, above the last result and the next trial. The full
  // results table follows the task card. On wider screens the drawing stays beside the card.
  const phone = matchMedia("screen and (max-width:600px)");
  let sceneBox, fresh = false;
  function placeScene() {
    // The task card and the key terms share a column, so they move together.
    const task = $("task"), side = task.parentElement, bench = $("bench");
    if (phone.matches !== (side.nextElementSibling === bench)) {
      if (bench.contains(document.activeElement)) {
        if (phone.matches) bench.before(side); else bench.after(side);
      } else if (phone.matches) side.after(bench); else side.before(bench);
    }
    const result = task.querySelector(".zsa-hm-observe") || task.querySelector(".zsa-hm-example-box");
    if (!phone.matches) {
      if (sceneBox.parentNode !== bench) bench.prepend(sceneBox);
      return result;
    }
    const action = task.querySelector('[data-zsa-key="example"], [data-zsa-key="run"]:enabled');
    const anchor = result || task.querySelector(".zsa-hm-intro");
    anchor.before(sceneBox);
    // When the last result and the next button do not fit on the screen with the drawing, the drawing goes to the button.
    if (result && action && action.getBoundingClientRect().bottom - sceneBox.getBoundingClientRect().top > innerHeight - 16) action.parentElement.before(sceneBox);
    return result;
  }
  function showTrial() {
    if (!sceneBox) return;
    const active = document.activeElement;
    if (!["example", "run"].includes(active.dataset.zsaKey) &&
        !active.matches(".zsa-hm-example-box, .zsa-hm-observe")) return;
    const scene = sceneBox.getBoundingClientRect(), box = active.getBoundingClientRect();
    const top = Math.min(scene.top, box.top) - 8, bottom = Math.max(scene.bottom, box.bottom) + 8;
    if (bottom - top > innerHeight) {
      active.scrollIntoView({block: "nearest", behavior: "instant"});
      return;
    }
    if (top < 0 || bottom > innerHeight) {
      window.scrollBy({top: top < 0 ? top : bottom - innerHeight, behavior: "instant"});
    }
  }
  phone.addEventListener("change", () => { placeScene(); showTrial(); });
  matchMedia("(orientation: landscape)").addEventListener("change", showTrial);
  $("task").addEventListener("focusin", e => {
    if (e.target.matches(":focus-visible")) showTrial();
  });

  function drawBench(key) {
    if (sceneBox) sceneBox.remove();
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    const box = el("div", {class: "zsa-hm-scenebox"}, bench);
    const title = el("h2", {class: "zsa-hm-benchtitle"}, box, t("Body dashboard") + " ");
    el("span", {}, title, t(PARTS[part]));
    sceneBox = box;
    drawGraph(box, part);
    const tables = el("div", {class: "zsa-hm-tables"}, bench);
    drawLoop(tables, part);
    resultsTable(tables, part);
    fresh = false;
    if (keep) focusKey(keep);
  }
  function predCell(row, n, i) {
    const td = el("td", {}, row);
    if (i === 0) { td.textContent = t("Worked example"); return; }
    const p = preds[n][i];
    if (!p) return;
    el("span", {"aria-hidden": "true"}, td, ARROWS[p] + " ");
    el("span", {}, td, t(words(n)[p]));
  }
  // The columns of each part's table: [heading, cell text from a result].
  function columns(n) {
    const amount = key => r => cap(t(AMOUNTS[r[key]]));
    const range = r => r.inRange ? t("Yes") : t("No");
    if (n === 1) return [[t("Highest blood sugar (mg/dL)"), r => String(r.peak)], [t("After 3 hours (mg/dL)"), r => String(r.after)], [t("Insulin released"), amount("insulin")]];
    if (n === 2) return [[t("Lowest blood sugar (mg/dL)"), r => String(r.low)], [t("Glucagon released"), amount("glucagon")]];
    if (n === 4) return [[t("Highest blood sugar (mg/dL)"), r => String(r.peak)], [t("After 3 hours (mg/dL)"), r => String(r.after)], [t("In the normal range?"), range]];
    const cols = [[t("Body temperature after 1 hour (°C)"), r => model.degrees(r.temp)], [t("Body response"), responseText]];
    if (n === 5) cols.push([t("In the normal range?"), range]);
    return cols;
  }
  function resultsTable(parent, n) {
    const caption = t("{part}: results", {part: t(PARTS[n])});
    const wrap = el("div", {class: "zsa-hm-tablewrap", tabindex: "0", role: "region", "aria-label": caption}, parent);
    const table = el("table", {class: "zsa-hm-table"}, wrap);
    el("caption", {}, table, caption);
    const hr = el("tr", {}, el("thead", {}, table));
    const cols = columns(n);
    const first = n === 2 ? t("Exercise") : SUGAR(n) ? t("Meal") : t("Room");
    [t("Row"), first].concat(n >= 4 ? [t("Sensor")] : [], [t("Prediction")], cols.map(c => c[0])).forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    ROWS(n).forEach((trial, i) => {
      const ran = i < done[n], row = el("tr", {class: ran ? null : "zsa-hm-notyet"}, body);
      el("th", {scope: "row"}, row, String(i + 1));
      el("td", {}, row, trialName(trial, false));
      if (n >= 4) el("td", {class: trial.sensor ? null : "zsa-hm-off"}, row, trial.sensor ? t("On") : t("Off"));
      predCell(row, n, i);
      const r = result(n, i);
      cols.forEach((c, j) => el("td", {class: j === 0 ? "zsa-hm-num" : null}, row, ran ? c[1](r) : j === 0 ? t("Not run yet") : ""));
    });
  }

  // ---- The task card ----
  function drawTask(key, trial) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-hm-eyebrow"}, task, t("Part {n} of 5", {n: part}));
    el("h2", {id: "zsa-hm-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    stepPart(task, part);
    const result = placeScene();
    if (trial && result && key !== "run") {
      result.tabIndex = -1;
      result.focus({preventScroll:true});
      showTrial();
    } else if (inside && keep) {
      focusKey(keep);
      showTrial();
    }
  }
  const HOW = {
    1: w("A volunteer eats a meal. Sensor cells in the pancreas check blood sugar. When it rises, the pancreas releases insulin. Watch blood sugar for 3 hours."),
    2: w("The volunteer exercises. Muscles use glucose from the blood. When blood sugar falls, the pancreas releases glucagon, and the liver releases stored glucose."),
    3: w("The volunteer sits in a room for 1 hour. Temperature sensors tell the brain when the body cools or warms. The brain turns on shivering or sweating."),
    4: w("Now the blood sugar sensor in the pancreas is switched off. The pancreas cannot tell when blood sugar changes, so it keeps the same small amount of insulin and glucagon."),
    5: w("Now the temperature sensor is switched off. The brain cannot tell when the body cools or warms, so it never turns on shivering or sweating.")
  };
  const VARIABLE = {
    1: w("Only the meal changes. Everything else stays the same."),
    2: w("Only the exercise time changes. Everything else stays the same."),
    3: w("Only the room temperature changes. Everything else stays the same."),
    4: w("Each row changes one thing from the row above: the sensor or the meal."),
    5: w("Each row changes one thing from the row above: the sensor or the room.")
  };
  function exampleText(n) {
    const r = result(n, 0);
    if (n === 1) return t("Worked example. Row 1 is no meal. Blood sugar stays at {b} mg/dL, the volunteer's resting level. The pancreas releases no extra insulin.", {b: r.peak});
    if (n === 2) return t("Worked example. Row 1 is no exercise. The lowest blood sugar is {b} mg/dL, the resting level. The pancreas releases no extra glucagon.", {b: r.low});
    if (n === 3) return t("Worked example. Row 1 is a room at 22 °C. Body temperature after 1 hour is {temp} °C. The body does not need to shiver or sweat.", {temp: model.degrees(r.temp)});
    if (n === 4) return t("Worked example. Row 1 is the large meal with the sensor on, as in Part 1. Blood sugar rises to {peak} mg/dL, then insulin brings it back to {after} mg/dL after 3 hours.", {peak: r.peak, after: r.after});
    return t("Worked example. Row 1 is the 10 °C room with the sensor on, as in Part 3. Shivering keeps body temperature at {temp} °C.", {temp: model.degrees(r.temp)});
  }
  function rowText(n, i) {
    const r = result(n, i), dir = model.rowDirection(run, n, i);
    const parts = [t("Row {n}, {trial}: {result}.", {n: i + 1, trial: rowName(n, i), result: resultText(r)}), rangeText(r),
      SUGAR(n) ? t("Compared with Row {prev}, the {measure} is {change}.", {prev: i, measure: t(MEASURES[n]), change: t(CHANGE[dir])})
        : t("Compared with Row {prev}, body temperature after 1 hour is {change}.", {prev: i, change: t(CHANGE_T[dir])})];
    parts.push(preds[n][i] === dir ? t("Your prediction matched.") : t("Your prediction did not match. A surprise is a chance to learn: look at the sensor and the response."));
    return parts.join(" ");
  }
  function exampleBox(parent, text) {
    const box = el("div", {class: "zsa-hm-example-box"}, parent);
    el("p", {class: "zsa-hm-example-title"}, box, t("Row 1: worked example"));
    el("p", {}, box, text);
  }
  function lastResult(parent, n, i) {
    const matched = preds[n][i] === model.rowDirection(run, n, i);
    const box = el("div", {class: "zsa-hm-observe" + (matched ? "" : " zsa-hm-observe--surprise")}, parent);
    el("p", {class: "zsa-hm-observetitle"}, box, t("Last result"));
    el("p", {}, box, rowText(n, i));
  }
  // Step badges: Row 1 (the worked example), then rows 2 to 4.
  function badges(parent, count, next) {
    const ol = el("ol", {class: "zsa-hm-badges", "aria-label": t("Rows")}, parent);
    for (let i = 0; i < count; i++) {
      const state = i < next ? "done" : i === next ? "now" : "later";
      const li = el("li", {class: "zsa-hm-badge zsa-hm-badge--" + state}, ol);
      el("span", {"aria-hidden": "true"}, li, String(i + 1));
      el("span", {class: "zsa-sr-only"}, li, t("Row {n}", {n: i + 1}) + " " + t(state === "done" ? w("(done)") : state === "now" ? w("(now)") : w("(next)")));
    }
  }
  // The 1-tap prediction: three toggle buttons. Run stays locked until one is chosen.
  function predictRow(parent, o) {
    const g = el("div", {class: "zsa-hm-predict", role: "group", "aria-labelledby": "zsa-hm-predict-label"}, parent);
    el("p", {class: "zsa-hm-legend", id: "zsa-hm-predict-label"}, g, o.legend);
    const row = el("div", {class: "zsa-hm-predictbtns"}, g);
    ["up", "same", "down"].forEach(dir => {
      const b = el("button", {type: "button", class: "zsa-btn zsa-hm-predbtn", "aria-pressed": o.value === dir ? "true" : "false", "data-zsa-key": "predict:" + dir}, row);
      el("span", {class: "zsa-hm-arrow", "aria-hidden": "true"}, b, ARROWS[dir]);
      el("span", {}, b, t(o.words[dir]));
      b.addEventListener("click", () => o.onPick(dir));
    });
    const runRow = el("div", {class: "zsa-hm-row"}, parent);
    button(o.runLabel, "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "run", disabled: !o.value, "aria-describedby": o.value ? null : "zsa-hm-locked"}, runRow, o.onRun);
    if (!o.value) el("p", {class: "zsa-hm-small", id: "zsa-hm-locked"}, parent, t("Tap a prediction first. Then Run unlocks."));
  }
  const DONE_TEXT = {
    1: w("All four meals are tested. A bigger meal raises blood sugar more, and the pancreas releases more insulin. Insulin brings blood sugar back near resting each time. This is negative feedback."),
    2: w("All four rows are tested. Longer exercise lowers blood sugar a little more, and the pancreas releases more glucagon. Glucagon makes the liver release glucose, so blood sugar stays in the normal range."),
    3: w("All four rooms are tested. Body temperature stayed the same every time. Shivering made heat in the cold, and sweating cooled the body in the heat. This is homeostasis."),
    4: w("All four rows are tested. With the sensor off, blood sugar stayed high after a meal. With no meal, nothing changed, so nothing went wrong. Feedback works only when the sensor can detect the change."),
    5: w("All four rows are tested. With the sensor off, the body did not shiver or sweat, so body temperature followed the room: it fell in the cold and rose in the heat. Without feedback, homeostasis fails.")
  };
  function stepPart(task, n) {
    const rows = ROWS(n), next = done[n];
    badges(task, rows.length, next);
    // The trial comes first, next to the drawing. How the test is done follows it.
    const method = () => {
      if (next > 1) exampleBox(task, exampleText(n));
      el("p", {}, task, t(HOW[n]));
      el("p", {class: "zsa-hm-variable"}, task, t(VARIABLE[n]));
    };
    if (next === 0) {
      el("p", {class: "zsa-hm-intro"}, task, t("Start with the worked example in Row 1."));
      button(t("Run the example trial (Row 1)"), "play", {class: "zsa-btn zsa-btn--primary zsa-hm-example", "data-zsa-key": "example"}, el("div", {class: "zsa-hm-row"}, task), () => {
        done[n] = 1;
        fresh = true;
        drawAll("predict:up");
        announce(exampleText(n));
      });
      method();
      return;
    }
    if (next > 1) lastResult(task, n, next - 1);
    else exampleBox(task, exampleText(n));
    if (next < rows.length) {
      el("h3", {class: "zsa-hm-rowtitle"}, task, t("Row {n}: {trial}", {n: next + 1, trial: rowName(n, next)}));
      const legend = SUGAR(n)
        ? t("Predict: compared with Row {prev} ({before}), will the {measure} in Row {n} be higher, the same, or lower?",
          {prev: next, before: rowName(n, next - 1), measure: t(MEASURES[n]), n: next + 1})
        : t("Predict: compared with Row {prev} ({before}), will body temperature after 1 hour in Row {n} be warmer, the same, or cooler?",
          {prev: next, before: rowName(n, next - 1), n: next + 1});
      predictRow(task, {
        legend, words: words(n), value: preds[n][next], runLabel: t("Run the trial"),
        onPick: dir => { preds[n][next] = dir; drawAll("run"); announce(t("Prediction: {word}. Run is unlocked.", {word: t(words(n)[dir])})); },
        onRun: () => { done[n] = next + 1; fresh = true; drawAll(done[n] < rows.length ? "predict:up" : "next"); announce(rowText(n, next)); }
      });
      method();
      return;
    }
    const box = el("div", {class: "zsa-hm-done"}, task);
    el("p", {}, box, t(DONE_TEXT[n]));
    if (n < 5) button(t("Go on to {part}", {part: t(PARTS[n + 1])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-hm-row"}, box), () => goPart(n + 1));
    method();
  }

  // ---- Copy my data: every row of every part, with its prediction ----
  function dataRows() {
    const rows = [[t("Activity"), t("Homeostasis Feedback Loop Lab")], [t("Run number (seed)"), String(seed)],
      [t("Volunteer at rest"), t("Blood sugar {sugar} mg/dL, body temperature {temp} °C", {sugar: run.sugar, temp: model.degrees(run.temp)})]];
    [1, 2, 3, 4, 5].forEach(n => ROWS(n).forEach((trial, i) => {
      const label = t("{part}, Row {n}: {trial}", {part: t(PARTS[n]), n: i + 1, trial: rowName(n, i)});
      if (i >= done[n]) { rows.push([label, kit.BLANK]); return; }
      const r = result(n, i), res = resultText(r) + ". " + rangeText(r);
      rows.push([label, i === 0 ? t("Worked example. Result: {result}", {result: res})
        : t("Prediction: {arrow} {word}. Result: {result}", {arrow: ARROWS[preds[n][i]], word: t(words(n)[preds[n][i]]), result: res})]);
    }));
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + seed)]);
    return rows;
  }
  function drawData() {
    const wrap = $("datawrap");
    const active = document.activeElement;
    const keep = active && wrap.contains(active) ? active.getAttribute("data-zsa-key") : null;
    wrap.replaceChildren();
    kit.dataPanel(wrap, {prefix: "zsa-hm", t, rows: dataRows(), button});
    if (!checking) {
      const more = el("div", {class: "zsa-hm-row"}, wrap);
      button(t("Try a new run"), "refresh", {"data-zsa-key": "another"}, more, askNew);
    }
    if (keep) focusKey(keep);
  }

  // ---- Whole page ----
  function drawAll(key) { drawBench(); drawTrack(); drawTask(key, true); drawData(); }
  function render() { drawBar(); drawTerms(); drawTrack(); drawBench(); drawTask(); drawData(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-hm-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-hm:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's (1234),
  // so the worksheet key does not give the Lab check answers away.
  const CHECK_SEED = data.check.seed;
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's part. Rows
  // already run are kept. Focus stays on the Set up the lab button. No prediction or row is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    part = s.part || 1;
    render();
  }
  root.addEventListener("zsa-hm:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
