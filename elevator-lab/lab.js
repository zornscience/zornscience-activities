(function () {
  "use strict";
  // Elevator Scale Lab: the page. A rider stands on a bathroom scale in an elevator. The student chooses a ride with
  // two independent choices (the direction of motion, and whether the elevator speeds up, keeps a steady speed or
  // slows down), predicts whether the scale reads more than, the same as or less than at rest, then rides. The ride
  // reveals the signed velocity and acceleration, the two forces on the rider as static arrow cards with text, and the
  // scale reading in newtons. Rides are pinned two at a time to a comparison table:
  //   Comparison 1: the same direction of motion, different accelerations. Which quantity explains the difference?
  //   Comparison 2: opposite directions, the same acceleration. Which quantity sets the reading?
  //   Transfer: the first comparison's ride with the direction reversed (going down while slowing down).
  // All text comes from data.js through shared/zsa-i18n.js (English is the key, Mexican Spanish the value). Answers are
  // chosen, never typed. Nothing is stored or sent, and nothing moves: every drawing is a still picture told in words.
  const root = document.querySelector('[data-zsa-activity="elevator-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-ev:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ev:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-ev-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/physics/unit-2-forces-and-newtons-laws/newtons-second-law/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-ev-bench", "zsa-ev-task", "zsa-ev-live"]);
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
  // Text with force symbols: F_N, F_g and F_net are written as F with a real subscript (N, g, net).
  function rich(parent, text) {
    String(text).split(/(F_(?:N|g|net))/).forEach(part => {
      const m = part.match(/^F_(N|g|net)$/);
      if (m) { parent.append("F"); el("sub", {}, parent, m[1]); } else if (part) parent.append(part);
    });
    return parent;
  }
  const plain = text => String(text).replace(/F_(N|g|net)/g, "F$1");
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    ride: "M7 4h10v16H7zM12 8l-2.5 3h5zM12 16l-2.5-3h5z",
    pin: "M12 4v16M7 9l5-5 5 5",
    clear: "M6 6l12 12M18 6L6 18",
    arrow: "M5 12h13M13 6l6 6-6 6",
    copy: "M9 9h10v11H9zM5 15V4h10"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-ev-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // quiet: a prediction's result, which says in its own words whether it matched, so no hidden "Correct." or "Not yet.".
  function feedback(parent, good, text, id, quiet) {
    const p = el("p", {class: "zsa-ev-feedback zsa-ev-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-ev-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    if (!quiet) el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    rich(el("span", {}, p), text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }

  // ---- Words ----
  const DIR_LABELS = {up: w("Going up"), down: w("Going down")};
  const CHANGE_LABELS = {faster: w("Speeds up"), steady: w("Steady speed"), slower: w("Slows down")};
  const RIDES = {
    "up-faster": w("Going up, speeding up"), "up-steady": w("Going up, steady speed"), "up-slower": w("Going up, slowing down"),
    "down-faster": w("Going down, speeding up"), "down-steady": w("Going down, steady speed"), "down-slower": w("Going down, slowing down")
  };
  const rideName = r => t(RIDES[r.id]);
  const UPDOWN = {up: w("up"), down: w("down")};
  const vText = r => model.velocityText(r) + " (" + t(UPDOWN[r.dir]) + ")";
  const aText = r => model.accelText(r) + " (" + (r.a > 0 ? t(UPDOWN.up) : r.a < 0 ? t(UPDOWN.down) : t("no acceleration")) + ")";
  const netWords = r => model.netText(r) + " (" + (r.net > 0 ? t(UPDOWN.up) : r.net < 0 ? t(UPDOWN.down) : t("the forces balance")) + ")";
  const REST = model.force(model.REST);
  const PREDICT = {above: w("More than {n}"), at: w("The same, {n}"), below: w("Less than {n}")};
  const MINE = {above: w("more than at rest"), at: w("the same as at rest"), below: w("less than at rest")};
  const COMPARE = {above: w("{n}, more than at rest ({rest})"), at: w("{n}, the same as at rest"), below: w("{n}, less than at rest ({rest})")};
  const readingText = r => t(COMPARE[r.compare], {n: model.force(r.reading), rest: REST});
  const WHY = {
    above: w("The acceleration points up, so the net force on the rider points up. The scale has to push up harder than gravity pulls down."),
    below: w("The acceleration points down, so the net force on the rider points down. The scale pushes up less than gravity pulls down."),
    at: w("There is no acceleration, so the net force is zero. The scale pushes up exactly as hard as gravity pulls down, even though the elevator is moving.")
  };

  // ---- State ----
  // pick: the ride being set up. prediction: the student's prediction for it. shown: the ride that was ridden, with its
  // prediction (cleared whenever the ride is changed). log: the latest prediction for every ride ridden. pinned: up to
  // two ride ids in the comparison table. answers: the two comparison questions and the transfer case.
  let pick, prediction, shown, log, pinned, answers, note, pinNote;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearAll() {
    pick = {dir: null, change: null}; prediction = null; shown = null; log = {}; pinned = []; note = null; pinNote = null;
    answers = {q1: blankAnswer(), q2: blankAnswer(), q3: blankAnswer()};
  }
  clearAll();
  const ok = a => !!(a && a.result && a.result.ok);
  const chosen = () => pick.dir && pick.change ? model.ride(pick.dir, pick.change) : null;
  const say = n => n ? t(n[0], n[1] || {}) : "";

  // ---- The bench: choose, predict, ride ----
  function choose(field, value, key) {
    pick[field] = value; prediction = null; shown = null; note = null; pinNote = null;
    drawBench(key); drawTask();
    const r = chosen();
    announce(r ? t("Ride: {ride}.", {ride: rideName(r)}) : t(field === "dir" ? DIR_LABELS[value] : CHANGE_LABELS[value]));
  }
  function picker(parent) {
    const box = el("div", {class: "zsa-ev-picker"}, parent);
    [["dir", w("Direction of motion"), model.DIRS, DIR_LABELS], ["change", w("How the speed changes"), model.CHANGES, CHANGE_LABELS]].forEach(([field, legend, values, labels]) => {
      const g = el("div", {class: "zsa-ev-toggle", role: "group", "aria-labelledby": "zsa-ev-legend-" + field}, box);
      el("p", {class: "zsa-ev-legend", id: "zsa-ev-legend-" + field}, g, t(legend));
      const row = el("div", {class: "zsa-ev-togglerow"}, g);
      values.forEach(value => button(t(labels[value]), null, {class: "zsa-btn zsa-ev-togglebtn", "aria-pressed": pick[field] === value ? "true" : "false",
        "data-zsa-key": field + ":" + value}, row, () => choose(field, value, field + ":" + value)));
    });
    const r = chosen();
    el("p", {class: "zsa-ev-ridetext", id: "zsa-ev-ridetext"}, box, r ? t("Ride: {ride}.", {ride: rideName(r)}) : t("Choose the direction and how the speed changes."));
  }
  function predictor(parent) {
    const fs = el("fieldset", {class: "zsa-ev-choices"}, parent);
    el("legend", {}, fs, t("Predict the scale reading, compared with at rest ({n}):", {n: REST}));
    model.PREDICTIONS.forEach(value => {
      const lab = el("label", {class: "zsa-ev-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-ev-predict", value, "data-zsa-key": "predict:" + value}, lab);
      input.checked = prediction === value;
      if (shown) input.disabled = true;
      input.addEventListener("change", () => { prediction = value; note = null; const n = $("note"); if (n) n.textContent = ""; });
      el("span", {}, lab, t(PREDICT[value], {n: REST}));
    });
    const row = el("div", {class: "zsa-ev-row"}, parent);
    button(t("Ride the elevator"), "ride", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "ride"}, row, rideNow);
    el("p", {class: "zsa-ev-note", id: "zsa-ev-note", role: "status"}, row, say(note));
  }
  function rideNow() {
    const r = chosen();
    if (!r) note = [w("Choose the direction and how the speed changes first.")];
    else if (shown) note = [w("You rode this one. Change the ride to try another.")];
    else if (!prediction) note = [w("Make a prediction first.")];
    else {
      note = null; pinNote = null;
      shown = {ride: r, prediction, matched: model.judgePrediction(prediction, r)};
      log[r.id] = {prediction, matched: shown.matched};
    }
    drawBench("ride"); drawTask();
    announce(shown && !note ? sceneText() + " " + t(shown.matched ? "Your prediction matched." : "Your prediction did not match.") : say(note));
  }

  // ---- The elevator drawing and the arrow cards (still pictures, each told in words) ----
  function sceneText() {
    if (!shown) return t("The elevator is at rest. The rider stands on a bathroom scale that reads {n}.", {n: REST});
    const r = shown.ride;
    return [t("Ride: {ride}.", {ride: rideName(r)}),
      r.dir === "up" ? t("The velocity points up.") : t("The velocity points down."),
      r.a > 0 ? t("The acceleration points up.") : r.a < 0 ? t("The acceleration points down.") : t("There is no acceleration."),
      t("The scale reads {n}.", {n: model.force(r.reading)})].join(" ");
  }
  // An arrow from (x, y) of length len, up (dy < 0) or down. dashed for the acceleration, so it is not told by color alone.
  function arrow(parent, x, y, len, up, cls, dashed) {
    const end = up ? y - len : y + len, head = up ? -1 : 1;
    svg("path", {d: `M${x} ${y}V${(end - head * 9).toFixed(1)}`, class: cls, "stroke-width": 5, "stroke-dasharray": dashed ? "8 5" : null, fill: "none"}, parent);
    svg("path", {d: `M${x} ${end}l-9 ${(-head * 13)}h18Z`, class: cls + "-head"}, parent);
  }
  function drawScene(box) {
    const r = shown ? shown.ride : null;
    const pic = svg("svg", {viewBox: "0 0 360 300", class: "zsa-ev-scene", role: "img", "aria-labelledby": "zsa-ev-scene-title"}, box);
    svg("title", {id: "zsa-ev-scene-title"}, pic, sceneText());
    svg("rect", {x: 0, y: 0, width: 360, height: 300, class: "zsa-ev-shaft"}, pic);
    svg("path", {d: "M180 0V34", class: "zsa-ev-cable"}, pic);
    // The car, the rider and the scale
    svg("rect", {x: 105, y: 34, width: 150, height: 236, rx: 6, class: "zsa-ev-car"}, pic);
    svg("path", {d: "M180 40V264", class: "zsa-ev-door"}, pic);
    svg("rect", {x: 105, y: 262, width: 150, height: 8, class: "zsa-ev-floor"}, pic);
    svg("circle", {cx: 180, cy: 104, r: 17, class: "zsa-ev-rider"}, pic);
    svg("path", {d: "M180 121V186M180 136L156 166M180 136L204 166M180 186L166 234M180 186L194 234", class: "zsa-ev-limbs"}, pic);
    svg("rect", {x: 146, y: 234, width: 68, height: 28, rx: 5, class: "zsa-ev-scale"}, pic);
    svg("rect", {x: 156, y: 238, width: 48, height: 18, rx: 3, class: "zsa-ev-display"}, pic);
    svg("text", {x: 180, y: 252, "text-anchor": "middle", class: "zsa-ev-displaytext", "aria-hidden": "true"}, pic, model.force(r ? r.reading : model.REST));
    if (!r) return;
    // Velocity on the left (solid), acceleration on the right (dashed), each with its letter.
    arrow(pic, 58, r.dir === "up" ? 190 : 110, 80, r.dir === "up", "zsa-ev-varrow", false);
    svg("text", {x: 58, y: r.dir === "up" ? 214 : 98, "text-anchor": "middle", class: "zsa-ev-svglabel", "aria-hidden": "true"}, pic, "v");
    if (r.a !== 0) {
      arrow(pic, 302, r.a > 0 ? 190 : 110, 80, r.a > 0, "zsa-ev-aarrow", true);
      svg("text", {x: 302, y: r.a > 0 ? 214 : 98, "text-anchor": "middle", class: "zsa-ev-svglabel", "aria-hidden": "true"}, pic, "a");
    } else {
      svg("circle", {cx: 302, cy: 150, r: 7, class: "zsa-ev-aarrow-head"}, pic);
      svg("text", {x: 302, y: 182, "text-anchor": "middle", class: "zsa-ev-svglabel", "aria-hidden": "true"}, pic, "a = 0");
    }
  }
  function card(parent, title, cls) {
    const c = el("div", {class: "zsa-ev-card " + cls}, parent);
    rich(el("p", {class: "zsa-ev-cardtitle"}, c), title);
    return c;
  }
  // The free-body diagram: the rider as a box, the normal force up and the weight down, lengths to scale.
  function drawForces(parent, r) {
    const pic = svg("svg", {viewBox: "0 0 160 170", class: "zsa-ev-fbd", "aria-hidden": "true", focusable: "false"}, parent);
    svg("rect", {x: 60, y: 70, width: 40, height: 30, rx: 4, class: "zsa-ev-box"}, pic);
    arrow(pic, 80, 70, model.forceLength(r.normal), true, "zsa-ev-farrow", false);
    arrow(pic, 80, 100, model.forceLength(r.weight), false, "zsa-ev-garrow", false);
    const label = (x, y, sub, n) => {
      const txt = svg("text", {x, y, class: "zsa-ev-fbdtext"}, pic, "F");
      svg("tspan", {"baseline-shift": "sub", class: "zsa-ev-fbdsub"}, txt, sub);
      svg("tspan", {}, txt, " " + model.force(n));
    };
    label(94, 70 - model.forceLength(r.normal) / 2 + 4, "N", r.normal);
    label(94, 100 + model.forceLength(r.weight) / 2 + 4, "g", r.weight);
  }
  function drawCards(parent) {
    const r = shown.ride;
    const grid = el("div", {class: "zsa-ev-cards"}, parent);
    const motion = (title, cls, text, dir, dashed) => {
      const c = card(grid, title, cls);
      const pic = svg("svg", {viewBox: "0 0 60 100", class: "zsa-ev-mini", "aria-hidden": "true", focusable: "false"}, c);
      if (dir) arrow(pic, 30, dir === "up" ? 88 : 12, 76, dir === "up", dashed ? "zsa-ev-aarrow" : "zsa-ev-varrow", dashed);
      else svg("circle", {cx: 30, cy: 50, r: 7, class: "zsa-ev-aarrow-head"}, pic);
      el("p", {class: "zsa-ev-cardvalue"}, c, text);
    };
    motion(t("Velocity, v"), "zsa-ev-card--v", vText(r), r.dir, false);
    motion(t("Acceleration, a"), "zsa-ev-card--a", aText(r), r.a > 0 ? "up" : r.a < 0 ? "down" : null, true);
    const f = card(grid, t("Forces on the rider"), "zsa-ev-card--f");
    drawForces(f, r);
    rich(el("p", {class: "zsa-ev-cardvalue"}, f), t("Normal force, F_N: {n} up", {n: model.force(r.normal)}));
    rich(el("p", {class: "zsa-ev-cardvalue"}, f), t("Weight, F_g: {n} down", {n: model.force(r.weight)}));
    rich(el("p", {class: "zsa-ev-cardvalue"}, f), t("Net force, F_net = ma: {n}", {n: netWords(r)}));
  }
  function drawResult(parent) {
    const r = shown.ride;
    el("p", {class: "zsa-ev-reading", id: "zsa-ev-reading"}, parent, t("Scale reading: {reading}", {reading: readingText(r)}));
    drawCards(parent);
    const text = t(shown.matched ? "Your prediction matched." : "Your prediction did not match.") + " " + t(WHY[r.compare]);
    feedback(parent, shown.matched, text, "zsa-ev-fb-ride", true);
    const eq = el("p", {class: "zsa-ev-equation", id: "zsa-ev-equation"}, parent);
    el("span", {}, eq, t("The scale reads the normal force:") + " ");
    rich(el("span", {class: "zsa-ev-math"}, eq), model.equation(r));
  }

  // ---- Pinning rides to the comparison table ----
  function pin() {
    if (!shown) pinNote = [w("Ride the elevator first, then pin the ride.")];
    else if (pinned.indexOf(shown.ride.id) >= 0) pinNote = [w("That ride is already in the table.")];
    else if (pinned.length >= 2) pinNote = [w("The table holds two rides. Clear it to pin new ones.")];
    else { pinned.push(shown.ride.id); pinNote = [w("Ride pinned to the table ({n} of 2)."), {n: pinned.length}]; }
    drawBench("pin"); drawTask();
    announce(say(pinNote));
  }
  function clearTable() {
    pinned = []; pinNote = [w("The table is clear.")];
    drawBench("pin"); drawTask();
    announce(say(pinNote));
  }
  function table(parent) {
    const row0 = el("div", {class: "zsa-ev-row"}, parent);
    button(t("Pin this ride to the table"), "pin", {"data-zsa-key": "pin", class: "zsa-btn zsa-ev-pinbtn"}, row0, pin);
    if (pinned.length) button(t("Clear the table"), "clear", {"data-zsa-key": "clear"}, row0, clearTable);
    el("p", {class: "zsa-ev-note", id: "zsa-ev-pinnote", role: "status"}, parent, say(pinNote));
    const wrap = el("div", {class: "zsa-ev-tablewrap", tabindex: "0", role: "region", "aria-label": t("Comparison table")}, parent);
    const tab = el("table", {class: "zsa-ev-table", id: "zsa-ev-table"}, wrap);
    el("caption", {}, tab, t("Comparison table"));
    const hr = el("tr", {}, el("thead", {}, tab));
    [t("Ride"), t("Velocity"), t("Acceleration"), t("Scale reading")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, tab);
    if (!pinned.length) { el("td", {colspan: 4}, el("tr", {}, body), t("No rides pinned yet.")); }
    pinned.map(model.byId).forEach(r => {
      const tr = el("tr", {}, body);
      el("th", {scope: "row"}, tr, rideName(r));
      el("td", {class: "zsa-ev-num"}, tr, vText(r));
      el("td", {class: "zsa-ev-num"}, tr, aText(r));
      el("td", {class: "zsa-ev-num"}, tr, model.force(r.reading));
    });
    el("p", {class: "zsa-ev-small"}, parent, t("At rest, the scale reads {n}. The rider's weight is {n} on every ride.", {n: REST}));
  }
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    el("h2", {class: "zsa-ev-benchtitle"}, bench, t("Choose a ride"));
    picker(bench);
    predictor(bench);
    const box = el("div", {class: "zsa-ev-scenebox"}, bench);
    drawScene(box);
    if (shown) drawResult(box);
    table(bench);
    if (keep) focusKey(keep);
  }

  // ---- The task card: two comparisons and a transfer case ----
  const pinnedRides = () => pinned.map(model.byId);
  const pairKind = () => pinned.length === 2 ? model.pairKind(model.byId(pinned[0]), model.byId(pinned[1])) : "none";
  const QUANTITY_LABELS = {velocity: w("The direction of the velocity"), acceleration: w("The acceleration"), mass: w("The rider's mass")};
  const NOTES = {
    q1: {acceleration: w("The velocity points the same way in both rows, but the acceleration is different, and so is the scale reading. The acceleration explains the difference."),
      velocityUp: w("Both rides move up, so the velocity points the same way in both rows. Look for the column that changes."),
      velocityDown: w("Both rides move down, so the velocity points the same way in both rows. Look for the column that changes."),
      mass: w("The rider's mass is 50.0 kg on every ride, and the weight stays {n}. Something else changes from row to row.")},
    q2: {acceleration: w("The velocities point in opposite directions, but the accelerations match, and so do the scale readings. The reading depends on the acceleration, not on the way the elevator moves."),
      velocity: w("The velocities point in opposite directions, yet the scale readings are the same. So the direction of the velocity does not set the reading."),
      mass: w("The mass is the same on every ride, but in comparison 1 the readings were different. Mass cannot set the reading.")},
    q3: {above: w("Going down while slowing down, the acceleration points up ({a}), the same as going up while speeding up. Same acceleration, same reading: {n}."),
      at: w("That would be the reading at a steady speed. This elevator is slowing down, so it has an acceleration."),
      below: w("Moving down does not make the reading drop. Slowing down while going down means the acceleration points up.")}
  };
  function judge(id, value) {
    if (id === "q3") {
      const r = model.ride(model.TRANSFER.dir, model.TRANSFER.change);
      return {ok: model.judgeTransfer(value), note: [NOTES.q3[value], {a: model.accelText(r), n: model.force(r.reading)}]};
    }
    const right = model.judgeQuantity(value);
    let key = value;
    if (id === "q1" && value === "velocity") key = answers.q1.dir === "down" ? "velocityDown" : "velocityUp";
    return {ok: right, note: [NOTES[id][key], {n: REST}]};
  }
  // A multiple-choice check. choices are [value, label]. Once right, the choices lock and the explanation stays.
  function choiceSet(parent, id, legend, choices, after) {
    const ans = answers[id];
    const fs = el("fieldset", {class: "zsa-ev-choices"}, parent);
    el("legend", {}, fs, legend);
    const locked = ok(ans);
    choices.forEach(([value, label]) => {
      const lab = el("label", {class: "zsa-ev-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-ev-" + id, value, "data-zsa-key": id + ":" + value}, lab);
      input.checked = ans.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { ans.value = value; });
      el("span", {}, lab, label);
    });
    if (!locked) {
      const row = el("div", {class: "zsa-ev-row"}, parent);
      button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + id}, row, () => {
        if (id === "q1") ans.dir = pinnedRides()[0].dir;
        ans.result = ans.value ? judge(id, ans.value) : {ok: false, note: [w("Pick one answer.")]};
        if (ans.value && !ans.result.ok) ans.tries += 1;
        drawTask();
        announce(say(ans.result.note));
        if (!(ans.result.ok ? focusKey(after) : focusKey("check-" + id))) $("task-title").focus();
      });
    }
    if (ans.result) feedback(parent, ans.result.ok, say(ans.result.note), "zsa-ev-fb-" + id);
  }
  function stage(parent, n, title, done) {
    const box = el("section", {class: "zsa-ev-stage" + (done ? " zsa-ev-stage--done" : ""), "aria-labelledby": "zsa-ev-stage-" + n}, parent);
    const h = el("h3", {id: "zsa-ev-stage-" + n, tabindex: "-1", "data-zsa-key": "stage-" + n}, box);
    if (done) { el("span", {class: "zsa-ev-stagemark", "aria-hidden": "true"}, h, "✓ "); }
    el("span", {}, h, title);
    if (done) el("span", {class: "zsa-sr-only"}, h, " " + t("(done)"));
    return box;
  }
  const quantityChoices = () => model.QUANTITIES.map(q => [q, t(QUANTITY_LABELS[q])]);
  function pinStatus(parent, kind, misfit) {
    if (pairKind() === kind) return true;
    el("p", {class: "zsa-ev-hint"}, parent, pinned.length < 2 ? t("Rides pinned: {n} of 2.", {n: pinned.length}) : t(misfit));
    return false;
  }
  function drawTask(key) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("h2", {id: "zsa-ev-task-title", tabindex: "-1"}, task, t("Compare the rides"));
    el("p", {class: "zsa-ev-small"}, task, t("Each comparison uses the two rides in the comparison table. Predict and ride first, then pin."));

    const s1 = stage(task, 1, t("Comparison 1: same direction, different acceleration"), ok(answers.q1));
    el("p", {}, s1, t("Pin two rides that move in the same direction but have different accelerations. Try going up while speeding up, then going up at a steady speed."));
    if (ok(answers.q1) || pinStatus(s1, "accel", w("These two rides do not fit. Clear the table and pin two rides with the same direction and different accelerations."))) {
      choiceSet(s1, "q1", t("Both rides move the same way, but the scale readings differ. Which quantity explains the difference?"), quantityChoices(), "stage-2");
    }
    if (!ok(answers.q1)) return finish();

    const s2 = stage(task, 2, t("Comparison 2: opposite directions, same acceleration"), ok(answers.q2));
    el("p", {}, s2, t("Clear the table. Then pin two rides that move in opposite directions but have the same acceleration. Try going up while slowing down, then going down while speeding up."));
    if (ok(answers.q2) || pinStatus(s2, "velocity", w("These two rides do not fit. Clear the table and pin two rides with opposite directions and the same acceleration."))) {
      choiceSet(s2, "q2", t("The rides move in opposite directions, but the scale readings match. Which quantity sets the scale reading?"), quantityChoices(), "stage-3");
    }
    if (!ok(answers.q2)) return finish();

    const s3 = stage(task, 3, t("Transfer: reverse the direction"), ok(answers.q3));
    const up = model.ride("up", "faster");
    el("p", {}, s3, t("Going up while speeding up, the scale read {n}. Now reverse the direction: the elevator goes down and slows down as it reaches the lobby.", {n: model.force(up.reading)}));
    const choices = model.transferChoices().slice().sort((a, b) => a.reading - b.reading)
      .map(c => [c.value, t(COMPARE[c.value], {n: model.force(c.reading), rest: REST})]);
    choiceSet(s3, "q3", t("Predict: what does the scale read?"), choices, "transfer-ride");
    if (ok(answers.q3)) {
      const row = el("div", {class: "zsa-ev-row"}, s3);
      button(t("Set up this ride to check it"), "arrow", {class: "zsa-btn", "data-zsa-key": "transfer-ride"}, row, () => {
        pick = {dir: model.TRANSFER.dir, change: model.TRANSFER.change}; prediction = null; shown = null; note = null; pinNote = null;
        drawBench("predict:above"); drawTask();
        announce(t("Ride: {ride}.", {ride: rideName(model.ride(pick.dir, pick.change))}) + " " + t("Make a prediction, then ride."));
      });
      done(task);
    }
    return finish();
    function finish() { if (inside && keep) focusKey(keep); }
  }
  function done(parent) {
    const box = el("section", {class: "zsa-ev-done", "aria-labelledby": "zsa-ev-done-title"}, parent);
    el("h3", {id: "zsa-ev-done-title"}, box, t("What you found"));
    rich(el("p", {}, box), t("The scale reads the normal force, and the normal force depends on the acceleration, not on the velocity: F_N = m(g + a). The rider's weight, F_g = mg = {n}, never changed.", {n: REST}));
    el("p", {}, box, t("The scale reading is also called the apparent weight. It is more than the weight when the acceleration points up, and less when it points down."));
    el("p", {class: "zsa-ev-small"}, box, t("Write your own explanation on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-ev", t, rows: dataRows(), button});
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Elevator Scale Lab")], [t("Rider mass"), model.MASS.toFixed(1) + " kg"],
      [t("Weight, mg"), REST], [t("Scale reading at rest"), REST]];
    model.SEGMENTS.forEach(id => {
      if (!log[id]) return;
      const r = model.byId(id);
      rows.push([rideName(r), t("v = {v}, a = {a}, scale reading {n}. My prediction: {p}.", {v: model.velocityText(r), a: model.accelText(r),
        n: model.force(r.reading), p: t(MINE[log[id].prediction])})]);
    });
    rows.push([t("Comparison 1"), ok(answers.q1) ? t(QUANTITY_LABELS.acceleration) : kit.BLANK]);
    rows.push([t("Comparison 2"), ok(answers.q2) ? t(QUANTITY_LABELS.acceleration) : kit.BLANK]);
    rows.push([t("Transfer: going down, slowing down"), ok(answers.q3) ? model.force(model.ride(model.TRANSFER.dir, model.TRANSFER.change).reading) : kit.BLANK]);
    return rows.map(([a, b]) => [plain(a), plain(b)]);
  }

  // ---- Whole page ----
  function render() { drawBench(); drawTask(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-ev-back"]);
  };
  setBackLink();
  render();
}());
