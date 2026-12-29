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
  const LINE = ["#475569", "#0d6466", "#b45309", "#7c3aed"];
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
    const X0 = 78, X1 = 560, Y0 = 254, Y1 = 40;
    const px = x => X0 + (X1 - X0) * x / tMax, py = v => Y0 - (Y0 - Y1) * (v - y0) / (y1 - y0);
    const pic = svg("svg", {viewBox: "0 0 600 300", class: "zsa-hm-scene", role: "img", "aria-labelledby": "zsa-hm-graph-title"}, parent);
    svg("title", {id: "zsa-hm-graph-title"}, pic, graphTitle(n));
    svg("rect", {x: 0, y: 0, width: 600, height: 300, fill: "#ffffff"}, pic);
    const [lo, hi] = sugar ? model.SUGAR_RANGE : model.TEMP_RANGE.map(x => x / 10);
    svg("rect", {x: X0, y: py(hi), width: X1 - X0, height: py(lo) - py(hi), fill: "#dcfce7"}, pic);
    // A key above the plot, where no line can cross it: the shaded normal range and, in parts 4 and 5, the dashed line.
    svg("rect", {x: X0, y: 8, width: 26, height: 14, fill: "#dcfce7", stroke: "#86efac"}, pic);
    svg("text", {x: X0 + 34, y: 20, class: "zsa-hm-svgkey", "aria-hidden": "true"}, pic, t("Normal range"));
    if (n >= 4) {
      svg("line", {x1: X0 + 210, x2: X0 + 246, y1: 15, y2: 15, stroke: "#334155", "stroke-width": 3, "stroke-dasharray": "9 6"}, pic);
      svg("text", {x: X0 + 254, y: 20, class: "zsa-hm-svgkey", "aria-hidden": "true"}, pic, t("Sensor off"));
    }
    for (let v = y0; v <= y1 + 1e-9; v += step) {
      svg("line", {x1: X0, x2: X1, y1: py(v), y2: py(v), stroke: "#e2e8f0", "stroke-width": 1}, pic);
      svg("text", {x: X0 - 8, y: py(v) + 5, "text-anchor": "end", class: "zsa-hm-svgtick", "aria-hidden": "true"}, pic, String(v));
    }
    for (let x = 0; x <= tMax; x += tStep) svg("text", {x: px(x), y: Y0 + 20, "text-anchor": "middle", class: "zsa-hm-svgtick", "aria-hidden": "true"}, pic, String(x));
    svg("line", {x1: X0, x2: X0, y1: Y1, y2: Y0, stroke: "#334155", "stroke-width": 2}, pic);
    svg("line", {x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: "#334155", "stroke-width": 2}, pic);
    svg("text", {x: (X0 + X1) / 2, y: 292, "text-anchor": "middle", class: "zsa-hm-svgsmall", "aria-hidden": "true"}, pic, t("Time (minutes)"));
    svg("text", {x: 18, y: (Y0 + Y1) / 2, "text-anchor": "middle", transform: "rotate(-90 18 " + (Y0 + Y1) / 2 + ")", class: "zsa-hm-svgsmall", "aria-hidden": "true"}, pic,
      sugar ? t("Blood sugar (mg/dL)") : t("Body temperature (°C)"));
    const ends = [];
    ROWS(n).forEach((trial, i) => {
      if (i >= done[n]) return;
      const pts = [];
      for (let x = 0; x <= tMax; x += sugar ? 5 : 2) {
        const v = sugar ? model.sugarAt(run, trial, x) : model.tempAt(run, trial, x);
        pts.push(px(x).toFixed(1) + "," + py(Math.min(y1, Math.max(y0, v))).toFixed(1));
      }
      const last = i === done[n] - 1;
      svg("polyline", {points: pts.join(" "), fill: "none", stroke: LINE[i], "stroke-width": last ? 4 : 2.5, "stroke-dasharray": trial.sensor ? null : "9 6",
        "stroke-linejoin": "round", "stroke-linecap": "round"}, pic);
      ends.push([i, Number(pts[pts.length - 1].split(",")[1])]);
    });
    // Row labels at the end of each line, spread at least 26 px apart so they never sit on top of each other.
    ends.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const GAP = 26, top = Y1 + 12, bottom = Y0 - 12;
    ends.forEach((e, k) => { e[1] = Math.max(top, e[1], k ? ends[k - 1][1] + GAP : top); });
    for (let k = ends.length - 1; k >= 0; k--) ends[k][1] = Math.min(ends[k][1], k === ends.length - 1 ? bottom : ends[k + 1][1] - GAP);
    ends.forEach(([i, ly]) => {
      svg("circle", {cx: X1 + 20, cy: ly, r: 12, fill: LINE[i]}, pic);
      svg("text", {x: X1 + 20, y: ly + 5, "text-anchor": "middle", class: "zsa-hm-svgnum", fill: "#ffffff", "aria-hidden": "true"}, pic, String(i + 1));
    });
  }
  // On phones keep one copy of the graph, next to the current
  // trial or its result. The full results table follows the task card.
  const phone = matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
  let sceneBox;
  function placeScene() {
    const task = $("task"), bench = $("bench");
    if (phone.matches !== (task.nextElementSibling === bench)) {
      if (bench.contains(document.activeElement)) {
        if (phone.matches) bench.before(task); else bench.after(task);
      } else if (phone.matches) task.after(bench); else task.before(bench);
    }
    if (!phone.matches) {
      if (sceneBox.parentNode !== bench) bench.querySelector(".zsa-hm-loop").after(sceneBox);
      return;
    }
    const action = task.querySelector('[data-zsa-key="example"], [data-zsa-key="run"]:enabled');
    const result = task.querySelector(".zsa-hm-observe") || task.querySelector(".zsa-hm-example-box");
    const anchor = action ? action.parentElement : result;
    if (anchor) anchor.before(sceneBox);
    return result;
  }
  function showTrial() {
    if (!phone.matches || !sceneBox) return;
    const active = document.activeElement;
    if (!["example", "run"].includes(active.dataset.zsaKey) &&
        !active.matches(".zsa-hm-example-box, .zsa-hm-observe")) return;
    const scene = sceneBox.getBoundingClientRect();
    const top = Math.min(scene.top, active.getBoundingClientRect().top) - 8;
    const bottom = Math.max(scene.bottom, active.getBoundingClientRect().bottom) + 8;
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
    el("h2", {class: "zsa-hm-benchtitle"}, bench, t("Body dashboard"));
    drawLoop(bench, part);
    const box = el("div", {class: "zsa-hm-scenebox"}, bench);
    sceneBox = box;
    drawGraph(box, part);
    resultsTable(bench, part);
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
    el("p", {}, task, t(HOW[n]));
    el("p", {class: "zsa-hm-variable"}, task, t(VARIABLE[n]));
    badges(task, rows.length, next);
    if (next === 0) {
      el("p", {}, task, t("Start with the worked example in Row 1."));
      button(t("Run the example trial (Row 1)"), "play", {class: "zsa-btn zsa-btn--primary zsa-hm-example", "data-zsa-key": "example"}, el("div", {class: "zsa-hm-row"}, task), () => {
        done[n] = 1;
        drawAll("predict:up");
        announce(exampleText(n));
      });
      return;
    }
    exampleBox(task, exampleText(n));
    if (next > 1) lastResult(task, n, next - 1);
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
        onRun: () => { done[n] = next + 1; drawAll(done[n] < rows.length ? "predict:up" : "next"); announce(rowText(n, next)); }
      });
      return;
    }
    const box = el("div", {class: "zsa-hm-done"}, task);
    el("p", {}, box, t(DONE_TEXT[n]));
    if (n < 5) button(t("Go on to {part}", {part: t(PARTS[n + 1])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-hm-row"}, box), () => goPart(n + 1));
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
