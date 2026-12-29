// Cosmology Model: set the densities of radiation, matter and dark energy, and see the age of the universe and the scale
// factor over time, from the Big Bang into the future, solved with Runge-Kutta (the physics is in model.js, the words in
// copy.js, both reached through one-use events). Nothing is stored, sent or put in the address. The plot is a canvas
// with a text summary, a time slider and a table that give the same numbers.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="cosmology-model"]');
  if (!root) return;
  function ask(name) {
    var value;
    root.dispatchEvent(new CustomEvent(name, {detail: {receive: function (v) { value = v; }}}));
    return value;
  }
  var model = ask("zsa:request-model"), copy = ask("zsa:request-copy"), i18n = ask("zsa:request-i18n");
  if (!model || !copy) return;

  // The English text of the static markup, kept so the page can switch language in place without reloading.
  var staticText = [], staticAttrs = [];
  (function snapshot(el) {
    if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || el.hasAttribute("data-zsa-about")) return;
    Array.from(el.childNodes).forEach(function (child) {
      if (child.nodeType === 3 && child.textContent.trim()) staticText.push([child, child.textContent]);
      else if (child.nodeType === 1) snapshot(child);
    });
    ["aria-label", "placeholder", "title", "alt"].forEach(function (attr) {
      if (el.hasAttribute(attr)) staticAttrs.push([el, attr, el.getAttribute(attr)]);
    });
  }(root));
  if (i18n) i18n.configure(copy);
  function fill(text, values) { return text.replace(/\{(\w+)\}/g, function (m, k) { return values && values[k] !== undefined ? values[k] : m; }); }
  function t(text, values) { return i18n ? i18n.text(text, values || {}) : fill(text, values); }
  function $(id) { return root.querySelector("#zsa-cm-" + id); }
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  var fmt = model.fmt;

  var FIELDS = ["d", "Or", "Om", "OL"];
  var PRESET_NAME = {program: "Original program", accepted: "Accepted values", nolambda: "No dark energy",
    fit: "Dark energy tuned to 0.654", crunch: "Big Crunch"};
  var PRESET_NOTE = {
    program: "The numbers at the top of the original program: a lot of radiation and flat space.",
    accepted: "Close to the values measured today: matter 0.3 and dark energy 0.69, with very little radiation.",
    nolambda: "Dark energy set to 0. The universe comes out about 2 billion years too young.",
    fit: "Dark energy set to 0.654, the value the paper tuned to match the accepted age.",
    crunch: "So much matter that gravity wins. The expansion stops and the universe would collapse."
  };
  var RANGE_TEXT = {d: "Type a number from 0.3 to 1.5.", Or: "Type a number from 0 to 10.", Om: "Type a number from 0 to 10.",
    OL: "Type a number from 0 to 10."};
  var ERROR_TEXT = {empty: "Type a number.", number: "Use digits and a decimal point, like 0.3."};
  var GEOMETRY = {flat: "flat", open: "open", closed: "closed"};
  var MAIN = "#1e3a8a", COMPARE = "#b45309", INK = "#1f2937", GRID = "#d5dbe5", MUTED = "#475569";

  // ---------- State: only in memory ----------
  var values = {}, raw = {}, valid = {};
  FIELDS.forEach(function (k) { values[k] = model.DEFAULTS[k]; raw[k] = String(model.DEFAULTS[k]); valid[k] = true; });
  var stepSize = 0.01, future = 14, compare = false, timeValue = 0, result = null, other = null;

  var live = $("live");
  function speak(text) {
    live.textContent = "";
    setTimeout(function () { live.textContent = text; }, 50);
  }

  // ---------- Address: ?from= back link to a zornscience.org page; nothing else is read or written ----------
  (function () {
    var rawFrom = new URLSearchParams(window.location.search).get("from"), back = $("back");
    if (!rawFrom || !back) return;
    try {
      var u = new URL(rawFrom);
      if (u.protocol !== "https:" || u.hostname !== "zornscience.org" || u.port || u.username || u.password) return;
      back.href = u.href;
      if (!root.classList.contains("zsa--embedded")) back.hidden = false;
    } catch (err) { /* not a URL */ }
  }());

  // ---------- Controls ----------
  var presetRow = $("presetrow"), presetButtons = {};
  model.PRESET_LIST.forEach(function (key) {
    var b = node("button", "zsa-btn zsa-cm-preset", t(PRESET_NAME[key]));
    b.type = "button";
    b.setAttribute("data-preset", key);
    b.setAttribute("aria-pressed", "false");
    presetRow.appendChild(b);
    presetButtons[key] = b;
  });
  var hSelect = $("h"), futureSelect = $("future");
  function fillSelects() {
    clear(hSelect); clear(futureSelect);
    model.STEP_SIZES.forEach(function (s) {
      var o = node("option", "", String(s)); o.value = String(s); o.selected = s === stepSize; hSelect.appendChild(o);
    });
    model.FUTURE_LIMITS.forEach(function (f) {
      var o = node("option", "", t("{n} billion years", {n: f})); o.value = String(f); o.selected = f === future; futureSelect.appendChild(o);
    });
  }
  function setField(key, value) {
    values[key] = value; raw[key] = String(value); valid[key] = true;
    $(key).value = raw[key];
  }
  function showFieldError(key, error) {
    var input = $(key), box = $(key + "-error");
    box.hidden = !error;
    if (error) {
      box.textContent = t(error === "range" ? RANGE_TEXT[key] : ERROR_TEXT[error]);
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", "zsa-cm-" + key + "-hint zsa-cm-" + key + "-error");
    } else {
      input.removeAttribute("aria-invalid");
      input.setAttribute("aria-describedby", "zsa-cm-" + key + "-hint");
    }
  }
  function readField(key) {
    raw[key] = $(key).value;
    var lim = model.LIMITS[key], r = model.parseNumber(raw[key], lim[0], lim[1]);
    valid[key] = !r.error;
    if (!r.error) values[key] = r.value;
    showFieldError(key, r.error);
  }
  function matchingPreset() {
    return model.PRESET_LIST.filter(function (key) {
      var p = model.PRESETS[key];
      return FIELDS.every(function (k) { return Math.abs(p[k] - values[k]) < 1e-12; });
    })[0] || "";
  }

  // ---------- Words ----------
  function ago(time) {
    var n = fmt(Math.abs(time), 2);
    if (Math.abs(time) < 0.005) return t("today");
    return time < 0 ? t("{n} billion years ago", {n: n}) : t("{n} billion years from now", {n: n});
  }
  function leadText() {
    var parts = [];
    if (result.past === "bigbang") parts.push(t("Running backward, the scale factor reaches 0 at the Big Bang. In this model the universe is {age} billion years old.", {age: fmt(result.age)}));
    else if (result.past === "turnaround") parts.push(t("Running backward, the equation has no real answer before t = {when} billion years, so this model has no Big Bang. The universe was never smaller than a = {a}.", {when: fmt(result.pastEnd), a: fmt(model.valueAt(result, result.pastEnd), 2)}));
    else parts.push(t("Running backward {n} billion years, the scale factor never reaches 0, so this model gives no age for the universe.", {n: model.MAX_PAST}));
    if (result.future === "turnaround") parts.push(t("Running forward, the universe stops growing at t = {when} billion years, when a is about {a}. The equation has no real answer after that, and the universe would collapse (a Big Crunch).", {when: fmt(result.futureEnd), a: fmt(model.valueAt(result, result.futureEnd), 2)}));
    else parts.push(t("Running forward {n} billion years, the universe grows to {a} times as large as today.", {n: fmt(result.futureEnd, 0), a: fmt(model.valueAt(result, result.futureEnd), 2)}));
    return parts.join(" ");
  }
  function notes() {
    var list = [];
    if (result.past === "bigbang") {
      var diff = result.age - model.PAPER_AGE;
      list.push(t(diff < 0 ? "The paper compared its age with 13.73 billion years. This run is {diff} billion years below that." : "The paper compared its age with 13.73 billion years. This run is {diff} billion years above that.", {diff: fmt(Math.abs(diff))}));
    }
    if (stepSize >= 0.1) list.push(t("A step size of {h} is too big. The answer can be off by more than a billion years. Use 0.01 or smaller.", {h: stepSize}));
    if (values.OL === 0) list.push(t("With no dark energy the expansion keeps slowing down, so the universe comes out younger."));
    if (compare && other && other.past === "bigbang" && result.past === "bigbang") {
      list.push(t(other.age < result.age ? "With no dark energy the age is {age} billion years, {diff} billion years younger than with it." : "With no dark energy the age is {age} billion years, {diff} billion years older than with it.",
        {age: fmt(other.age), diff: fmt(Math.abs(other.age - result.age))}));
    }
    return list;
  }

  // ---------- Plot ----------
  var canvas = $("plot"), ctx = canvas.getContext("2d");
  function niceStep(span, target) {
    var raw0 = span / target, pow = Math.pow(10, Math.floor(Math.log(raw0) / Math.LN10)), f = raw0 / pow;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow;
  }
  function draw() {
    var rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(320, Math.round(rect.width || 640)), h = Math.round(w * (w < 520 ? 0.85 : 0.5));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var small = w < 520, fontPx = small ? 12 : 14;
    ctx.font = fontPx + "px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    var sets = [result].concat(compare && other ? [other] : []);
    var x0 = Math.min.apply(null, sets.map(function (s) { return s.t[0]; })), x1 = Math.max.apply(null, sets.map(function (s) { return s.t[s.t.length - 1]; }));
    var yMax = Math.max.apply(null, sets.map(function (s) { return s.maxA; }));
    var ystep = niceStep(yMax, 5), y1 = Math.ceil(yMax * 1.04 / ystep) * ystep;
    var xstep = niceStep(x1 - x0, small ? 5 : 8);
    x0 = Math.floor(x0 / xstep) * xstep; x1 = Math.ceil(x1 / xstep) * xstep;
    var L = small ? 44 : 58, R = 14, T = 14, B = small ? 50 : 56, pw = w - L - R, ph = h - T - B;
    function X(v) { return L + (v - x0) / (x1 - x0) * pw; }
    function Y(v) { return T + ph - v / y1 * ph; }
    ctx.lineWidth = 1; ctx.strokeStyle = GRID; ctx.fillStyle = MUTED; ctx.textBaseline = "middle"; ctx.textAlign = "right";
    for (var yv = 0; yv <= y1 + 1e-9; yv += ystep) {
      ctx.beginPath(); ctx.moveTo(L, Y(yv)); ctx.lineTo(L + pw, Y(yv)); ctx.stroke();
      ctx.fillText(fmt(yv, ystep < 1 ? 1 : 0), L - 6, Y(yv));
    }
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    for (var xv = x0; xv <= x1 + 1e-9; xv += xstep) {
      ctx.beginPath(); ctx.moveTo(X(xv), T); ctx.lineTo(X(xv), T + ph); ctx.stroke();
      ctx.fillText(fmt(xv, xstep < 1 ? 1 : 0).replace(/^-0$/, "0"), X(xv), T + ph + 6);
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, T + ph); ctx.lineTo(L + pw, T + ph); ctx.stroke();
    // Today
    ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = MUTED; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(X(0), T); ctx.lineTo(X(0), T + ph); ctx.stroke(); ctx.restore();
    function curve(set, color, dash) {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineJoin = "round"; if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      set.t.forEach(function (tv, i) { if (i === 0) ctx.moveTo(X(tv), Y(set.a[i])); else ctx.lineTo(X(tv), Y(set.a[i])); });
      ctx.stroke(); ctx.restore();
    }
    if (compare && other) curve(other, COMPARE, [10, 6]);
    curve(result, MAIN, null);
    function dot(tv, av, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(X(tv), Y(av), 5, 0, Math.PI * 2); ctx.fill(); }
    function label(text, px, py, align) { ctx.fillStyle = INK; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(text, px, py); }
    dot(0, 1, MAIN); label(t("Today"), X(0) + 8, Y(1) + (phone.matches ? 14 : -12), "left");
    if (result.past === "bigbang") { dot(-result.age, 0, MAIN); label(t("Big Bang"), X(-result.age) + (phone.matches ? 20 : 8), Y(0) - (phone.matches ? 10 : 12), "left"); }
    if (result.future === "turnaround") { dot(result.futureEnd, model.valueAt(result, result.futureEnd), MAIN); label(t("Stops growing"), X(result.futureEnd) - 8, Y(model.valueAt(result, result.futureEnd)) - 12, "right"); }
    // The moment chosen with the slider
    var at = model.valueAt(result, timeValue);
    if (at !== null) {
      ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(X(timeValue), T + ph); ctx.lineTo(X(timeValue), Y(at)); ctx.stroke(); ctx.restore();
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(X(timeValue), Y(at), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = INK; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillText(t("Time (billions of years; 0 = today)"), L + pw / 2, h - 8);
    ctx.save(); ctx.translate(14, T + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(t("Scale factor a"), 0, 0); ctx.restore();
  }

  // ---------- Rendering ----------
  var legend = $("legend"), notesEl = $("notes"), tableBody = $("table-body");
  function renderLegend() {
    clear(legend);
    var li = node("li"); li.appendChild(node("span", "zsa-cm-swatch zsa-cm-swatch--main")); li.appendChild(node("span", "", t("This universe")));
    legend.appendChild(li);
    if (compare && other) {
      var l2 = node("li"); l2.appendChild(node("span", "zsa-cm-swatch zsa-cm-swatch--compare")); l2.appendChild(node("span", "", t("Same universe with no dark energy")));
      legend.appendChild(l2);
    }
    var l3 = node("li"); l3.appendChild(node("span", "zsa-cm-swatch zsa-cm-swatch--today")); l3.appendChild(node("span", "", t("Today")));
    legend.appendChild(l3);
  }
  function renderTable() {
    clear(tableBody);
    model.table(result, 13).forEach(function (row) {
      var tr = node("tr");
      var th = node("th", "", fmt(row[0], 2)); th.scope = "row";
      tr.appendChild(th); tr.appendChild(node("td", "", fmt(row[1], 3)));
      tableBody.appendChild(tr);
    });
  }
  function renderTime() {
    var slider = $("time");
    var lo = Math.ceil(result.t[0] * 10) / 10, hi = Math.floor(result.t[result.t.length - 1] * 10) / 10;
    slider.min = String(lo); slider.max = String(hi);
    timeValue = Math.min(hi, Math.max(lo, timeValue));
    slider.value = String(timeValue);
    var a = model.valueAt(result, timeValue);
    var text = t("At this moment ({when}) the scale factor is {a}, so the universe is {a} times as large as today.", {when: ago(timeValue), a: fmt(a, 3)});
    $("time-out").textContent = text;
    slider.setAttribute("aria-valuetext", text);
  }
  function describePlot() {
    $("plot-label").textContent = t("Graph of the scale factor a against time. {lead}", {lead: leadText()});
  }
  function renderCurv() {
    var Ok = model.curvature(values), g = model.geometry(values);
    $("curv").textContent = t("Curvature density Ωk = 1 − Ωr − Ωm − ΩΛ = {k}. The sum of the other three is {sum}, so space is {shape}.",
      {k: fmt(Ok, 4), sum: fmt(values.Or + values.Om + values.OL, 4), shape: t(GEOMETRY[g])});
  }
  function renderPresets() {
    var current = matchingPreset();
    model.PRESET_LIST.forEach(function (key) {
      presetButtons[key].textContent = t(PRESET_NAME[key]);
      presetButtons[key].setAttribute("aria-pressed", key === current ? "true" : "false");
    });
    $("preset-note").textContent = current ? t(PRESET_NOTE[current]) : t("Your own numbers.");
  }
  function solve() {
    result = model.solve(values, stepSize, future);
    other = compare ? model.solve(model.withoutLambda(values), stepSize, future) : null;
  }
  function render() {
    renderPresets(); renderCurv();
    $("lead").textContent = leadText();
    clear(notesEl);
    var list = notes();
    notesEl.hidden = !list.length;
    list.forEach(function (n) { notesEl.appendChild(node("li", "zsa-panel zsa-cm-insight", n)); });
    renderLegend(); renderTable(); renderTime(); describePlot(); draw();
  }
  function update(announce) {
    solve(); render();
    if (announce) speak(leadText());
  }

  // ---------- Events ----------
  FIELDS.forEach(function (key) {
    var input = $(key);
    input.value = raw[key];
    input.addEventListener("input", function () { readField(key); update(false); });
    input.addEventListener("change", function () {
      readField(key);
      if (!valid[key]) { speak(t(RANGE_TEXT[key])); return; }
      update(true);
    });
  });
  // Use one plot for both the starting points and the time slider.
  var phone = matchMedia("screen and (max-width:600px), screen and (max-width:979px) and (max-height:500px)");
  var presets = presetRow.parentElement, plotBox = canvas.parentElement;
  function placePresets() {
    if (phone.matches) plotBox.before(presets);
    else $("enter").querySelector(".zsa-cm-grid").before(presets);
  }
  phone.addEventListener("change", placePresets);
  if (phone.matches) placePresets();
  function showPreset(button) {
    if (!phone.matches) return;
    var graph = canvas.getBoundingClientRect(), action = button.getBoundingClientRect();
    var top = Math.min(graph.top, action.top) - 8;
    var bottom = Math.max(graph.bottom, $("preset-note").getBoundingClientRect().bottom) + 8;
    if (bottom - top <= innerHeight && (top < 0 || bottom > innerHeight)) {
      window.scrollBy({top:top, behavior:"instant"});
    }
  }
  presetRow.addEventListener("focusin", function (event) {
    if (event.target.matches("button:focus-visible")) showPreset(event.target);
  });
  presetRow.addEventListener("click", function (event) {
    var b = event.target.closest("[data-preset]");
    if (!b) return;
    var p = model.PRESETS[b.getAttribute("data-preset")];
    FIELDS.forEach(function (k) { setField(k, p[k]); showFieldError(k, null); });
    update(true);
    showPreset(b);
  });
  hSelect.addEventListener("change", function () { stepSize = Number(hSelect.value); update(true); });
  futureSelect.addEventListener("change", function () { future = Number(futureSelect.value); update(true); });
  $("compare").addEventListener("change", function (event) { compare = event.target.checked; update(true); });
  $("time").addEventListener("input", function (event) {
    timeValue = Number(event.target.value);
    renderTime(); draw();
  });
  $("study-run").addEventListener("click", function () {
    var body = $("study-body"), ages = [];
    clear(body);
    [1, 0.1, 0.01, 0.001, 0.0001].forEach(function (h) {
      var age = model.ageOnly(values, h), tr = node("tr");
      ages.push(age);
      var th = node("th", "", String(h)); th.scope = "row";
      tr.appendChild(th); tr.appendChild(node("td", "", age === null ? t("no Big Bang found") : fmt(age, 3)));
      body.appendChild(tr);
    });
    $("study-table").hidden = false;
    var note = $("study-note");
    if (ages[2] !== null && ages[3] !== null && ages[4] !== null) {
      var spread = Math.max(ages[2], ages[3], ages[4]) - Math.min(ages[2], ages[3], ages[4]);
      note.textContent = t("Step sizes of 0.01 and smaller agree within {x} billion years. The two biggest steps are off.", {x: fmt(spread, 3)});
    } else note.textContent = t("With these numbers the model does not find a Big Bang, so the step sizes cannot be compared.");
    note.hidden = false;
    speak(note.textContent);
  });
  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { if (result) draw(); }, 120);
  });

  // ---------- Language switch in place ----------
  if (i18n) {
    i18n.onChange = function () {
      staticText.forEach(function (p) {
        var text = p[1], trimmed = text.trim();
        p[0].textContent = text.replace(trimmed, t(trimmed));
      });
      staticAttrs.forEach(function (p) { p[0].setAttribute(p[1], t(p[2])); });
      root.querySelectorAll("a[href]").forEach(function (a) {
        if (!a.closest(".zsa-languages") && !a.getAttribute("href").startsWith("#")) a.href = i18n.url(a.href);
      });
      var share = root.querySelector("#zsa-header-share-url");
      if (share) share.value = i18n.url("https://activities.zornscience.org/cosmology-model/");
      fillSelects();
      FIELDS.forEach(function (k) { if (!valid[k]) readField(k); });
      update(false);
    };
  }

  fillSelects();
  update(false);
}());
