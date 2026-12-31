// Free-Response Coach: pick a question, write an answer (typed, drawn on the page or on paper), then score it one point at
// a time against two sample answers, fix what is missing and see the result. Everything the student writes lives in the
// variable `work` and in the page's boxes. Nothing is stored or sent. The address keeps only which question is open (q).
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="free-response-coach"]');
  if (!root) return;
  function ask(name) {
    var value;
    root.dispatchEvent(new CustomEvent(name, {detail: {receive: function (v) { value = v; }}}));
    return value;
  }
  var model = ask("zsa:request-model"), copy = ask("zsa:request-copy"), figs = ask("zsa:request-figs"), i18n = ask("zsa:request-i18n");
  var DATA = {chem: ask("zsa:request-chem"), bio: ask("zsa:request-bio"), phys: ask("zsa:request-phys")};
  if (!model || !copy || !figs || !i18n || !DATA.chem || !DATA.bio || !DATA.phys) return;
  var ORDER = ["chem", "bio", "phys"], ALL = {};
  ORDER.forEach(function (c) { DATA[c].forEach(function (q) { ALL[q.id] = q; }); });

  // The English text of the static markup, kept so the page can switch language in place (a reload would clear the work).
  var staticText = [], staticAttrs = [];
  (function snapshot(el) {
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(el.tagName) || el.hasAttribute("data-zsa-about")) return;
    Array.from(el.childNodes).forEach(function (child) {
      if (child.nodeType === 3 && child.textContent.trim()) staticText.push([child, child.textContent]);
      else if (child.nodeType === 1) snapshot(child);
    });
    ["aria-label", "placeholder", "title", "alt"].forEach(function (attr) { if (el.hasAttribute(attr)) staticAttrs.push([el, attr, el.getAttribute(attr)]); });
  }(root));
  i18n.configure(copy);
  function t(text, values) { return i18n.text(text, values || {}); }
  function lang() { return i18n.lang === "es" ? "es" : "en"; }

  var app = root.querySelector("#zsa-frc-app"), live = root.querySelector("#zsa-frc-live"), printBox = root.querySelector("#zsa-frc-print");
  var dialog = root.querySelector("#zsa-frc-question"), dialogBody = root.querySelector("#zsa-frc-question-body");
  function speak(text) { live.textContent = ""; setTimeout(function () { live.textContent = text; }, 60); }

  // ---------- Building blocks ----------
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  var NS = "http://www.w3.org/2000/svg";
  var ICONS = {
    check: "M4 12.5l5.2 5.2L20 6.8", cross: "M6 6l12 12M18 6L6 18", pencil: "M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19zM14 6.5l3.5 3.5", star: "M12 3l2.7 5.8 6.3.8-4.7 4.3 1.3 6.3L12 17l-5.6 3.2 1.3-6.3L3 9.6l6.3-.8z",
    clock: "M12 7v5.2l3.4 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", back: "M15 5l-7 7 7 7", next: "M9 5l7 7-7 7", print: "M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z", paper: "M6 3h9l4 4v14H6zM9 11h7M9 15h7", keys: "M3 7h18v10H3zM6.5 10.5h.01M10 10.5h.01M13.5 10.5h.01M17 10.5h.01M8 14h8",
    copy: "M9 9h11v11H9zM5 15H4V4h11v1", eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z", undo: "M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-3", retry: "M20 11a8 8 0 1 0-2.3 6.4M20 5v6h-6"
  };
  // One small picture for each question's card.
  var SCENE = {
    chem1: "M3 20h18M6 20V10M11 20V4M16 20v-7M20 20v-4", chem2: "M12 4.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM5 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM19 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM9.8 9.8L6.8 14M14.2 9.8l3 4.2",
    chem3: "M6 3h12l-1.5 18h-9zM6.6 9h10.8M10 13h.01M13.5 16h.01M11 17.6h.01", chem4: "M4 12a8 5.4 0 1 0 16 0 8 5.4 0 1 0-16 0zM8 14.5l8-5", chem5: "M4 17.500a8.6 8.6 0 1 1 16 0M12 15l4-5.5M12 15h.01M4 17.500h1.5M18.5 17.500H20",
    chem6: "M12 3c1 4 5.500 5.500 5.500 10.800a5.500 5.500 0 0 1-11 0c0-2 1-3.200 2-4.300.3 1.700 1 2.500 2 2.800C10.300 9 10.500 6 12 3z", chem7: "M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 14.500h9", chem8: "M12 3.500s6 6.600 6 11a6 6 0 0 1-12 0c0-4.400 6-11 6-11zM9.500 15a2.600 2.600 0 0 0 2 2.600",
    chem9: "M3 8h15v8H3zM21 11v2M7 10.500v3M5.500 12h3M12.500 12h3", bio1: "M3 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0M12 4v6M12 10l-6 3M12 10l6 3M12 7L8 5M12 7l4-2", bio2: "M12 3.500c5 0 8.500 3.500 8.500 8s-3.500 9-8.500 9-8.500-4-8.500-9 3.500-8 8.500-8zM14 10a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400zM8 8.500h.01M8.500 15h.01",
    bio3: "M5 19C4 10 10 5 20 4c1 10-5 16-13 14M5 20.500c2-5 5-8.500 9-10.500", bio4: "M9 6a6 6 0 1 0 0 12c1.200 0 2.200-.4 3-1 .8.6 1.800 1 3 1a6 6 0 1 0 0-12c-1.200 0-2.200.4-3 1-.8-.6-1.800-1-3-1zM9 12h.01M15 12h.01", bio5: "M12 21v-9M12 12c0-4-3-6.500-7.500-6.500C4.500 10 8 12 12 12zM12 15c0-4 3-7 7.500-7 0 4.500-3.500 7-7.500 7z",
    bio6: "M3 16h18M7 16v3M12 16v3M17 16v3M5 7.500a2.300 2.300 0 1 0 4.600 0 2.300 2.300 0 1 0-4.600 0zM14 7.500a2.300 2.300 0 1 0 4.600 0 2.300 2.300 0 1 0-4.600 0zM9.600 7.500H14M16.300 9.800V16", bio7: "M12 20.500a8.500 8.500 0 1 1 8.500-8.500c0 3.700-2.600 6-5.700 6S9 15.500 9 13s1.500-4.200 3.600-4.200 3.200 1.400 3.200 3.100-1 2.300-2 2.300", bio8: "M10.500 4h3v3h-3zM4 17h3v3H4zM17 17h3v3h-3zM10.500 11h3v3h-3zM12 7v4M10.500 13.500L6.500 17M13.500 13.500l4 3.500",
    phys1: "M3 7h13v8H3zM6 18.500h.01M13 18.500h.01M19 11h2.500M3 21h18", phys2: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 12h.01M16 10.300a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400z", phys3: "M3 19.500h18L3 9zM7.500 8l4.300 2.500 2.200-3.700-4.300-2.500z",
    phys4: "M2.500 12H10M7 8.500l3.500 3.500L7 15.500M21.500 12H14M17 8.500L13.500 12l3.500 3.500", phys5: "M4 3v18M4 14h16M4 4l16 10M12 14v3M9 17h6v3.500H9z", phys6: "M12 7c5.500 0 9.500 2.200 9.500 5s-4 5-9.500 5-9.500-2.200-9.500-5S6.500 7 12 7zM8.500 10.300a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400zM19.800 9h.01", phys7: "M3 4v16M3 12h2l1.500-3L9 15l2.500-6L14 15l1.200-3h1.600M16.800 8.500h4.700v7h-4.700z", phys8: "M9.500 3h5v14h-5zM3 10.500c2-1.500 4-1.500 6.500 0M14.500 10.500c2.500-1.500 4.500-1.500 6.500 0M9.500 13.500h5M3 20.500h18"
  };
  function scene(id) { ICONS[id] = SCENE[id]; var s = icon(id); s.setAttribute("class", "zsa-frc-scene zsa-frc-scene--" + ALL[id].course); return s; }
  function icon(name) {
    var svg = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("class", "zsa-frc-icon"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    p.setAttribute("d", ICONS[name]); svg.appendChild(p);
    return svg;
  }
  function button(text, cls, fn, ic) {
    var b = node("button", "zsa-btn" + (cls ? " " + cls : "")); b.type = "button";
    if (ic) b.appendChild(icon(ic));
    b.appendChild(node("span", "", text));
    b.addEventListener("click", fn);
    return b;
  }
  function rich(parent, text) {
    model.runs(text).forEach(function (r) {
      if (r[0] === "text") parent.appendChild(document.createTextNode(r[1]));
      else parent.appendChild(node({b: "strong", i: "i", sub: "sub", sup: "sup"}[r[0]], "", r[1]));
    });
    return parent;
  }
  function figure(b, cls) {
    var box = node("div", "zsa-frc-fig" + (cls ? " " + cls : "")), svg = figs.draw(b.fig, lang(), b.alt);
    if (svg) box.appendChild(svg);
    return box;
  }
  function isEquation(s) { return /[→⇌]/.test(s) && s.length < 120 && !/[.?]$/.test(s); }
  // A paragraph, a figure or a table from the question data.
  function block(b, skipFigures) {
    if (typeof b === "string") return rich(node("p", isEquation(b) ? "zsa-frc-eq" : ""), b);
    if (b.fig) return skipFigures ? null : figure(b);
    var wrap = node("div", "zsa-frc-tablewrap"), table = node("table", "zsa-frc-table");
    b.table.forEach(function (row, i) {
      var tr = node("tr");
      row.forEach(function (c) { var cell = node(i ? "td" : "th"); if (!i) cell.scope = "col"; if (c) rich(cell, c); else cell.className = "zsa-frc-emptycell"; tr.appendChild(cell); });
      table.appendChild(tr);
    });
    wrap.appendChild(table);
    return wrap;
  }
  function blocks(parent, list, skipFigures) { list.forEach(function (b) { add(parent, block(b, skipFigures)); }); return parent; }
  // An answer that is text, or a drawing.
  function answer(parent, a) {
    if (typeof a === "string") parent.appendChild(rich(node("p", "zsa-frc-quote"), a)); else parent.appendChild(figure(a, "zsa-frc-fig--sample"));
    return parent;
  }
  var COURSE = {chem: "AP® Chemistry", bio: "AP® Biology", phys: "AP® Physics 1"};
  var KIND = {long: "Long question", short: "Short question", mr: "Mathematical Routines", tbr: "Translation Between Representations", lab: "Experimental Design and Analysis", qqt: "Qualitative/Quantitative Translation"};
  var TAG = {calc: "Calculate", why: "Explain why", data: "Use the data", draw: "Draw", plan: "Plan an experiment", know: "Know the idea"};

  // ---------- The student's work: in memory only ----------
  var work = {}, view = "home", course = "chem", current = null, reader = {streak: 0, best: 0, at: {chem: 0, bio: 0, phys: 0}, pick: null};
  function countPoints(q) { return model.points(q.en).length; }
  function start(id) {
    var n = countPoints(ALL[id]);
    return {id: id, mode: "type", step: "write", answers: [], strokes: [], at: 0, marks: Array.apply(null, Array(n)).map(function () { return {pick: "", self: "", fixed: false, fix: "", asked: false}; }), confirm: false,
      timer: {total: ALL[id].minutes * 60, left: ALL[id].minutes * 60, on: false}, tries: 0};
  }
  function content(q) { return q[lang()]; }
  function hasWork() {
    return Object.keys(work).some(function (id) {
      var w = work[id];
      return w.answers.some(function (a) { return a && a.trim(); }) || w.strokes.some(function (s) { return s && s.length; }) || w.marks.some(function (m) { return m.fix.trim(); });
    });
  }
  window.addEventListener("beforeunload", function (event) { if (hasWork()) { event.preventDefault(); event.returnValue = ""; } });

  // ---------- Address: ?q= opens a question, ?course= a course, ?from= is a zornscience.org page to go back to ----------
  function setAddress(id, replace) {
    var u = new URL(location.href);
    if (id) u.searchParams.set("q", id); else u.searchParams.delete("q");
    u.hash = "";
    if (u.href !== location.href) history[replace ? "replaceState" : "pushState"](null, "", u.href);
  }
  function readAddress() {
    var params = new URLSearchParams(location.search), id = params.get("q"), c = params.get("course");
    if (id && ALL[id]) { course = ALL[id].course; current = work[id] = work[id] || start(id); view = "question"; }
    else { if (c && DATA[c]) course = c; view = "home"; current = null; }
  }
  window.addEventListener("popstate", function () { stopTimer(); readAddress(); render(true); });
  (function () {
    var raw = new URLSearchParams(location.search).get("from"), back = root.querySelector("#zsa-frc-back");
    if (!raw || !back) return;
    try {
      var u = new URL(raw);
      if (u.protocol !== "https:" || u.hostname !== "zornscience.org" || u.port || u.username || u.password) return;
      back.href = u.href;
      if (!root.classList.contains("zsa--embedded")) back.hidden = false;
    } catch (err) { /* not a URL */ }
  }());

  // ---------- Timer (optional) ----------
  var ticker = null, endsAt = 0, clockEl = null, clockButton = null;
  function stopTimer() {
    if (ticker !== null) { clearInterval(ticker); ticker = null; }
    if (current && current.timer.on) { current.timer.left = Math.max(0, (endsAt - Date.now()) / 1000); current.timer.on = false; }
  }
  function paintTimer() {
    if (!clockEl || !current) return;
    var tm = current.timer;
    clockEl.textContent = model.clock(tm.left);
    clockEl.classList.toggle("zsa-frc-clock--low", tm.left <= 60 && tm.left > 0);
    clockButton.lastChild.textContent = tm.on ? t("Pause") : tm.left <= 0 ? t("Reset") : tm.left < tm.total ? t("Resume") : t("Start timer");
  }
  function tick() {
    var tm = current.timer, before = tm.left;
    tm.left = Math.max(0, (endsAt - Date.now()) / 1000);
    var hit = model.milestone(before, tm.left);
    if (tm.left <= 0) { clearInterval(ticker); ticker = null; tm.on = false; }
    paintTimer();
    if (hit === 300) speak(t("5 minutes left.")); else if (hit === 60) speak(t("1 minute left.")); else if (hit === "end") speak(t("Time is up. Finish your thought, then score your answer."));
  }
  function toggleTimer() {
    var tm = current.timer;
    if (tm.on) { stopTimer(); paintTimer(); return; }
    if (tm.left <= 0) { tm.left = tm.total; paintTimer(); return; }
    endsAt = Date.now() + tm.left * 1000; tm.on = true; ticker = setInterval(tick, 250); paintTimer();
  }

  // ---------- Two answers, one point: the reader game and the scoring steps share it ----------
  // o: {yes, no, why, yesFirst, pick, onPick, label}. pick is "", "right" or "wrong".
  var fresh = false;  // true for the one drawing right after a pick, so the stamps land once
  function duel(o) {
    var box = node("div", "zsa-frc-duel" + (typeof o.yes === "string" ? "" : " zsa-frc-duel--fig") + (o.pick && fresh ? " zsa-frc-duel--fresh" : "")), order = o.yesFirst ? ["yes", "no"] : ["no", "yes"];
    box.setAttribute("role", "group"); box.setAttribute("aria-label", o.label);
    order.forEach(function (kind, i) {
      var letter = i ? "B" : "A", card = node(o.pick ? "div" : "button", "zsa-frc-paper");
      if (!o.pick) { card.type = "button"; card.addEventListener("click", function () { fresh = true; o.onPick(kind === "yes" ? "right" : "wrong"); }); }
      add(card, node("span", "zsa-frc-letter", t("Answer {letter}", {letter: letter})));
      var body = node("span", "zsa-frc-answer");
      if (typeof o[kind] === "string") rich(body, o[kind]); else body.appendChild(figure(o[kind], "zsa-frc-fig--sample"));
      card.appendChild(body);
      if (o.pick) {
        var chosen = (o.pick === "right") === (kind === "yes");
        card.classList.add(kind === "yes" ? "zsa-frc-paper--yes" : "zsa-frc-paper--no");
        if (chosen) card.classList.add("zsa-frc-paper--mine");
        var stamp = node("span", "zsa-frc-stamp"); stamp.appendChild(node("span", "", kind === "yes" ? "+1" : "0"));
        stamp.appendChild(node("span", "zsa-sr-only", " " + (kind === "yes" ? t("earns the point") : t("does not earn the point")) + (chosen ? ". " + t("You picked this one.") : "")));
        card.appendChild(stamp);
        if (kind === "no") add(card, rich(add(node("span", "zsa-frc-why"), node("strong", "", t("Why it misses:") + " ")), o.why));
      }
      box.appendChild(card);
    });
    return box;
  }
  function verdict(pick) {
    var p = node("p", "zsa-frc-verdict zsa-frc-verdict--" + pick); p.tabIndex = -1;
    add(p, icon(pick === "right" ? "check" : "eye"), node("span", "", pick === "right" ? t("Good eye! You read that like a scorer.") : t("Close call! Compare the two and look for what is missing.")));
    return p;
  }

  // ---------- Home ----------
  function readerCard() {
    var list = copy.reader[course], item = list[reader.at[course] % list.length], q = content(ALL[item.q]), pt = model.points(q)[item.i].point;
    var stage = node("section", "zsa-frc-stage zsa-frc-reader"); stage.setAttribute("aria-labelledby", "zsa-frc-reader-title");
    var head = node("div", "zsa-frc-stagehead"), h = node("h2", "", t("You be the scorer")); h.id = "zsa-frc-reader-title";
    add(head, h);
    if (reader.streak > 1) add(head, add(node("p", "zsa-frc-streak"), icon("star"), node("span", "", t("Streak: {n}", {n: reader.streak}))));
    add(stage, head, node("p", "zsa-frc-lead", t("One of these answers earns the point. The other just misses. Which one earns it?")), rich(node("p", "zsa-frc-prompt"), item[lang()]));
    add(stage, duel({yes: pt.yes, no: pt.no, why: pt.why, yesFirst: item.first, pick: reader.pick, label: t("Two answers. Pick the one that earns the point."), onPick: function (r) {
      reader.pick = r; reader.streak = r === "right" ? reader.streak + 1 : 0; render(false, ".zsa-frc-verdict");
    }}));
    if (reader.pick) add(stage, add(node("div", "zsa-frc-row"), verdict(reader.pick), button(t("Next pair"), "zsa-frc-go", function () {
      reader.at[course]++; reader.pick = null; render(false, ".zsa-frc-paper");
    }, "next")));
    return stage;
  }
  function steps() {
    var ol = node("ol", "zsa-frc-steps");
    [["pencil", "Write", "Type it, draw it or use paper."], ["check", "Score", "Judge your answer one point at a time."], ["star", "Fix", "Add what is missing while it is fresh."]].forEach(function (s) {
      add(ol, add(node("li"), add(node("span", "zsa-frc-stepicon"), icon(s[0])), add(node("div"), node("strong", "", t(s[1])), node("span", "", t(s[2])))));
    });
    return ol;
  }
  function pointsText(n) { return t("{n} points", {n: n}); }
  function questionCard(q) {
    var li = node("li"), c = content(q), n = countPoints(q), w = work[q.id], b = node("button", "zsa-frc-card"); b.type = "button";
    add(b, add(node("span", "zsa-frc-cardhead"), scene(q.id), add(node("span", "zsa-frc-cardtext"), node("span", "zsa-frc-unit", t("Unit {n}", {n: q.unit}) + ": " + q.unitName[lang()]), node("span", "zsa-frc-cardtitle", c.title))));
    var meta = node("span", "zsa-frc-meta");
    add(meta, node("span", "zsa-frc-pill", pointsText(n)), node("span", "zsa-frc-pill", t("about {n} min", {n: q.minutes})));
    if (w && w.step === "done") { var s = model.score(w.marks); add(meta, node("span", "zsa-frc-pill zsa-frc-pill--done", t("You: {earned} of {total}", {earned: s.earned, total: s.total}))); }
    else if (w && (w.step === "score" || w.answers.some(function (a) { return a && a.trim(); }) || w.strokes.some(function (x) { return x && x.length; }))) add(meta, node("span", "zsa-frc-pill zsa-frc-pill--now", t("In progress")));
    add(b, meta);
    b.addEventListener("click", function () { open(q.id); });
    li.appendChild(b);
    return li;
  }
  function home() {
    var box = node("div", "zsa-frc-home"), pick = node("section", "zsa-frc-pick"); pick.setAttribute("aria-labelledby", "zsa-frc-pick-title");
    var tabs = node("div", "zsa-frc-switch"); tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", t("Choose your course"));
    ORDER.forEach(function (c) {
      var b = node("button", "zsa-frc-tab", t(COURSE[c])); b.type = "button"; b.id = "zsa-frc-course-" + c; b.setAttribute("aria-pressed", String(c === course));
      b.addEventListener("click", function () { if (c === course) return; course = c; reader.pick = null; render(false, "#zsa-frc-course-" + c); });
      tabs.appendChild(b);
    });
    var h = node("h2", "", t("Pick a question")); h.id = "zsa-frc-pick-title";
    var ul = node("ul", "zsa-frc-cards" + (DATA[course].length % 4 ? "" : " zsa-frc-cards--even")); DATA[course].forEach(function (q) { ul.appendChild(questionCard(q)); });
    add(pick, h, node("p", "zsa-frc-small", t("Each one is original and scored with a rubric like the exam's.")), ul);
    add(box, tabs, readerCard(), steps(), pick);
    return box;
  }
  function open(id) { stopTimer(); current = work[id] = work[id] || start(id); view = "question"; setAddress(id); render(true); }
  function goHome() { stopTimer(); view = "home"; current = null; setAddress(null); render(true); }

  // ---------- Drawing on the page ----------
  function strokesPath(points) { return "M" + points.map(function (p) { return p[0] + " " + p[1]; }).join("L"); }
  function paintStrokes(svg, strokes) {
    clear(svg);
    strokes.forEach(function (s) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", s.length === 1 ? strokesPath([s[0], [s[0][0] + 0.1, s[0][1]]]) : strokesPath(s)); p.setAttribute("class", "zsa-frc-ink"); svg.appendChild(p); });
  }
  // The part's blank axes (or an empty sheet) with the student's lines on top.
  function sheet(part) {
    var bg = part.ask.filter(function (b) { return b.fig; })[0], box = node("div", "zsa-frc-sheet"), svg = bg ? figs.draw(bg.fig, lang(), bg.alt) : null, w = 420, h = 230;
    if (svg) { var v = svg.getAttribute("viewBox").split(" "); w = Number(v[2]); h = Number(v[3]); box.appendChild(svg); }
    var top = document.createElementNS(NS, "svg"); top.setAttribute("viewBox", "0 0 " + w + " " + h); top.setAttribute("class", bg ? "zsa-frc-over" : "zsa-frc-over zsa-frc-over--alone"); top.setAttribute("aria-hidden", "true");
    if (!bg) { top.setAttribute("width", w); top.setAttribute("height", h); }
    box.appendChild(top);
    return {box: box, top: top, w: w, h: h};
  }
  function pad(p, part) {
    var s = sheet(part), wrap = node("div", "zsa-frc-pad"), strokes = current.strokes[p] = current.strokes[p] || [], active = null, on = false;
    var tools = node("div", "zsa-frc-padtools");
    var startB = button(t("Draw here"), "zsa-frc-draw", function () { set(!on); }, "pencil");
    var undoB = button(t("Undo"), "", function () { strokes.pop(); paint(); }, "undo"), clearB = button(t("Clear"), "", function () { strokes.length = 0; paint(); }, "cross");
    function paint() { paintStrokes(s.top, strokes); undoB.disabled = clearB.disabled = !strokes.length; if (partMap.paint && s.top.isConnected) partMap.paint(); }
    function set(value) { on = value; wrap.classList.toggle("zsa-frc-pad--on", on); startB.lastChild.textContent = on ? t("Done drawing") : strokes.length ? t("Keep drawing") : t("Draw here"); startB.setAttribute("aria-pressed", String(on)); }
    function at(e) { var r = s.top.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * s.w * 10) / 10, Math.round((e.clientY - r.top) / r.height * s.h * 10) / 10]; }
    s.top.addEventListener("pointerdown", function (e) { if (!on || e.button > 0) return; e.preventDefault(); active = [at(e)]; strokes.push(active); if (s.top.setPointerCapture) s.top.setPointerCapture(e.pointerId); paint(); });
    s.top.addEventListener("pointermove", function (e) {
      if (!active) return;
      var pt = at(e), last = active[active.length - 1];
      if (Math.abs(pt[0] - last[0]) + Math.abs(pt[1] - last[1]) < 1.5) return;
      active.push(pt); paint();
    });
    ["pointerup", "pointercancel"].forEach(function (n) { s.top.addEventListener(n, function () { active = null; }); });
    add(tools, startB, undoB, clearB); add(wrap, s.box, tools); paint(); set(false);
    return wrap;
  }

  // ---------- Write ----------
  function hasDrawing(part) { return part.points.some(function (o) { return o.tag === "draw"; }); }
  function partLabel(id) { return t("Part {id}", {id: id}); }
  function symbolBar(area, id) {
    var bar = node("div", "zsa-frc-symbols"); bar.id = id; bar.hidden = true; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", t("Symbols"));
    model.SYMBOLS[ALL[current.id].course].forEach(function (s) {
      var b = node("button", "zsa-frc-symbol", s); b.type = "button"; b.setAttribute("aria-label", t("Insert {symbol}", {symbol: s}));
      b.addEventListener("click", function () {
        var a = area.selectionStart, z = area.selectionEnd;
        area.value = area.value.slice(0, a) + s + area.value.slice(z);
        area.selectionStart = area.selectionEnd = a + s.length; area.focus();
        area.dispatchEvent(new Event("input"));
      });
      bar.appendChild(b);
    });
    return bar;
  }
  // label: text, or [text, words only a screen reader hears]
  function field(label, value, onInput, rows, symbols) {
    var box = node("div", "zsa-frc-field"), id = "zsa-frc-f" + (field.n = (field.n || 0) + 1), l = node("label", "", Array.isArray(label) ? label[0] : label), area = node("textarea");
    if (Array.isArray(label)) l.appendChild(node("span", "zsa-sr-only", label[1]));
    l.htmlFor = id; area.id = id; area.rows = rows; area.value = value || ""; area.spellcheck = false; area.setAttribute("autocomplete", "off"); area.setAttribute("autocapitalize", "off");
    function grow() { area.rows = Math.min(16, Math.max(rows, area.value.split("\n").reduce(function (n, line) { return n + Math.max(1, Math.ceil(line.length / 48)); }, 0))); }
    area.addEventListener("input", function () { grow(); onInput(area.value); }); grow();
    var head = node("div", "zsa-frc-fieldhead"); add(head, l);
    if (symbols) {
      var bar = symbolBar(area, id + "s"), tog = node("button", "zsa-frc-symbolbtn", t("Symbols")), sign = node("span", "zsa-frc-symbolsign", "x₂ Δ"); tog.type = "button"; sign.setAttribute("aria-hidden", "true"); tog.insertBefore(sign, tog.firstChild);
      tog.setAttribute("aria-expanded", "false"); tog.setAttribute("aria-controls", bar.id);
      tog.addEventListener("click", function () { bar.hidden = !bar.hidden; tog.setAttribute("aria-expanded", String(!bar.hidden)); });
      add(head, tog); add(box, head, bar, area);
    } else add(box, head, area);
    return box;
  }
  function topBar(q, c) {
    var bar = node("div", "zsa-frc-topbar"), text = node("div", "zsa-frc-titles"), h = node("h2", "", c.title); h.id = "zsa-frc-title"; h.tabIndex = -1;
    add(text, node("p", "zsa-frc-eyebrow", t(COURSE[q.course]) + " · " + t("Unit {n}", {n: q.unit})), h);
    add(bar, button(t("All questions"), "zsa-frc-backbtn", goHome, "back"), text);
    return bar;
  }
  function questionPanel(c) {
    var panel = node("section", "zsa-frc-question"); panel.setAttribute("aria-label", t("The question"));
    return blocks(panel, c.intro);
  }
  function showQuestion() {
    var c = content(ALL[current.id]); clear(dialogBody); blocks(dialogBody, c.intro);
    c.parts.forEach(function (part) { add(dialogBody, blocks(add(node("div", "zsa-frc-dpart"), node("h3", "", partLabel(part.id))), part.ask)); });
    dialog.showModal(); dialog.scrollTop = 0;
  }
  function emptyParts(c) {
    return c.parts.filter(function (part, p) { return !filled(p); });
  }
  // Jump to a part; on Type here a check shows which parts have something in them.
  function filled(p) { return !!((current.answers[p] || "").trim() || (current.strokes[p] || []).length); }
  function partMap(c) {
    var nav = node("nav", "zsa-frc-map"); nav.setAttribute("aria-label", t("Parts of the question"));
    c.parts.forEach(function (part, p) {
      var b = node("button", "zsa-frc-jump"); b.type = "button"; b.id = "zsa-frc-j" + p;
      add(b, node("span", "zsa-sr-only", t("Go to part") + " "), node("span", "", part.id));
      b.addEventListener("click", function () { var h = app.querySelector("#zsa-frc-p" + p); h.scrollIntoView({block: "start"}); h.focus({preventScroll: true}); });
      nav.appendChild(b);
    });
    partMap.paint = function () {
      c.parts.forEach(function (part, p) {
        var b = nav.children[p], on = current.mode === "type" && filled(p);
        if (b.classList.contains("zsa-frc-jump--on") === on) return;
        b.classList.toggle("zsa-frc-jump--on", on);
        if (on) add(b, icon("check"), node("span", "zsa-sr-only", " " + t("started"))); else { b.removeChild(b.lastChild); b.removeChild(b.lastChild); }
      });
    };
    partMap.paint();
    return nav;
  }
  function write(q, c) {
    var box = node("div", "zsa-frc-writeview"), tools = node("div", "zsa-frc-tools"), w = current, n = countPoints(q);
    var mode = node("div", "zsa-frc-switch zsa-frc-switch--mode"); mode.setAttribute("role", "group"); mode.setAttribute("aria-label", t("How will you answer?"));
    [["type", "Type here", "keys"], ["paper", "Use paper", "paper"]].forEach(function (m) {
      var b = node("button", "zsa-frc-tab"); b.type = "button"; b.id = "zsa-frc-mode-" + m[0]; add(b, icon(m[2]), node("span", "", t(m[1]))); b.setAttribute("aria-pressed", String(w.mode === m[0]));
      b.addEventListener("click", function () { if (w.mode === m[0]) return; w.mode = m[0]; w.confirm = false; render(false, "#zsa-frc-mode-" + m[0]); });
      mode.appendChild(b);
    });
    var timer = node("div", "zsa-frc-timer"); clockEl = node("span", "zsa-frc-clock"); clockEl.setAttribute("role", "timer"); clockEl.setAttribute("aria-live", "off"); clockEl.setAttribute("aria-label", t("Time left"));
    clockButton = button(t("Start timer"), "", toggleTimer); add(timer, icon("clock"), clockEl, clockButton); paintTimer();
    add(tools, mode, timer);
    var grid = node("div", "zsa-frc-grid"), parts = node("div", "zsa-frc-parts");
    var info = node("p", "zsa-frc-small", t(KIND[q.kind]) + " · " + pointsText(n));
    if (w.mode === "paper") add(parts, add(node("div", "zsa-frc-papernote"), node("p", "", t("On the exam you write by hand, so paper is great practice. Label each part, then come back to score it.")), button(t("Print the question"), "", function () { printQuestion(q, c); }, "print")));
    c.parts.forEach(function (part, p) {
      var card = node("section", "zsa-frc-part"), h = node("h3", "", partLabel(part.id)), head = node("div", "zsa-frc-parthead"); h.tabIndex = -1; var draws = hasDrawing(part), typed = w.mode === "type"; h.id = "zsa-frc-p" + p; card.setAttribute("aria-labelledby", h.id);
      add(head, h, node("span", "zsa-frc-pill", part.points.length === 1 ? t("1 point") : pointsText(part.points.length)));
      add(card, head); blocks(card, part.ask, draws && typed);
      if (typed) {
        if (draws) add(card, pad(p, part), node("p", "zsa-frc-small", t("You can also draw on paper, or describe your drawing in words.")));
        add(card, field([draws ? t("Notes or description") : t("Your answer"), " " + t("part {id}", {id: part.id})], w.answers[p], function (v) { w.answers[p] = v; partMap.paint(); }, draws ? 2 : 4, true));
      }
      add(parts, card);
    });
    var end = node("div", "zsa-frc-end"), missing = w.mode === "type" ? emptyParts(c) : [];
    if (w.confirm && missing.length) {
      var warn = node("p", "zsa-frc-confirm", missing.length === 1 ? t("Part {id} is empty. On the exam, try every part, because a partial answer can still earn points.", {id: missing[0].id}) : t("{n} parts are empty. On the exam, try every part, because a partial answer can still earn points.", {n: missing.length})); warn.tabIndex = -1;
      add(end, warn, add(node("div", "zsa-frc-row"), button(t("Keep writing"), "zsa-btn--primary", function () { w.confirm = false; render(false, "textarea"); }), button(t("Score it anyway"), "", toScore)));
    } else add(end, button(w.mode === "paper" ? t("I wrote it. Score my answer") : t("Score my answer"), "zsa-btn--primary zsa-frc-big", function () {
      if (w.mode === "type" && emptyParts(c).length) { w.confirm = true; render(false, ".zsa-frc-confirm"); return; }
      toScore();
    }, "check"));
    add(parts, end);
    add(grid, add(node("div", "zsa-frc-left"), questionPanel(c), partMap(c), info), parts);
    add(box, topBar(q, c), tools, grid);
    return box;
  }
  function toScore() { stopTimer(); current.confirm = false; current.step = "score"; current.at = 0; render(true); }

  // ---------- Score one point at a time ----------
  function pips(list) {
    var box = node("ol", "zsa-frc-pips"); box.setAttribute("aria-label", t("Points scored so far"));
    list.forEach(function (item, i) {
      var m = current.marks[i], li = node("li", "zsa-frc-pip" + (m.self === "yes" ? " zsa-frc-pip--yes" : m.self === "no" ? (m.fixed ? " zsa-frc-pip--fixed" : " zsa-frc-pip--no") : "") + (i === current.at ? " zsa-frc-pip--now" : ""));
      li.appendChild(node("span", "zsa-sr-only", t("Point {n}", {n: i + 1}) + ": " + (m.self === "yes" ? t("earned") : m.self === "no" ? (m.fixed ? t("fixed") : t("not yet")) : t("not scored"))));
      if (i === current.at) li.setAttribute("aria-current", "step");
      box.appendChild(li);
    });
    return box;
  }
  function mine(c, item) {
    var box = node("div", "zsa-frc-mine"), part = c.parts[item.part], typed = (current.answers[item.part] || "").trim(), strokes = current.strokes[item.part] || [];
    if (current.mode === "paper") { add(box, add(node("p", "zsa-frc-onpaper"), icon("paper"), node("span", "", t("Look at part {id} on your paper.", {id: part.id})))); return box; }
    if (strokes.length) { var s = sheet(part); paintStrokes(s.top, strokes); s.box.classList.add("zsa-frc-sheet--small"); add(box, s.box); }
    if (typed) add(box, node("p", "zsa-frc-typed", typed));
    if (!typed && !strokes.length) add(box, node("p", "zsa-frc-nothing", t("You left this part empty.")));
    return box;
  }
  function next(list) {
    if (current.at < list.length - 1) { current.at++; render(false, "#zsa-frc-point"); window.scrollTo(0, Math.max(0, app.getBoundingClientRect().top + window.pageYOffset - 8)); }
    else { current.step = "done"; current.tries++; render(true); speak(t("Done. Your score is {earned} of {total}.", model.score(current.marks))); }
  }
  function scoring(q, c) {
    var list = model.points(c), item = list[current.at], m = current.marks[current.at], pt = item.point, part = c.parts[item.part], w = current;
    var box = node("div", "zsa-frc-scoreview"), grid = node("div", "zsa-frc-scoregrid" + (typeof pt.yes === "string" ? "" : " zsa-frc-scoregrid--fig")), stage = node("section", "zsa-frc-stage"), h = node("h3", "", t("Point {n} of {total}", {n: w.at + 1, total: list.length}));
    h.id = "zsa-frc-point"; h.tabIndex = -1; stage.setAttribute("aria-labelledby", h.id);
    var head = node("div", "zsa-frc-stagehead"); add(head, h, node("span", "zsa-frc-tag", t(TAG[item.tag])));
    var asked = node("div", "zsa-frc-asked"); add(asked, node("p", "zsa-frc-askedid", partLabel(part.id))); blocks(asked, part.ask.filter(function (b) { return typeof b === "string"; }));
    add(stage, head, pips(list), asked);
    add(stage, add(node("div", "zsa-frc-rubric"), node("p", "zsa-frc-rubriclabel", part.points.length > 1 ? t("What earns point {k} of {n} in this part", {k: item.k + 1, n: item.of}) : t("What earns the point")), rich(node("p", "zsa-frc-rubrictext"), pt.text)));
    add(stage, node("p", "zsa-frc-lead", t(m.pick ? "Here is how they score." : "Which answer earns it?")));
    add(stage, duel({yes: pt.yes, no: pt.no, why: pt.why, yesFirst: model.yesFirst(q.id, w.at), pick: m.pick, label: t("Two sample answers. Pick the one that earns the point."), onPick: function (r) { m.pick = r; render(false, ".zsa-frc-verdict"); }}));
    if (m.pick) add(stage, verdict(m.pick));
    var card = node("section", "zsa-frc-yours"), yh = node("h3", "", t("Now score yours")); yh.id = "zsa-frc-yours"; card.setAttribute("aria-labelledby", yh.id);
    add(card, yh, mine(c, item));
    if (!m.pick) add(card, node("p", "zsa-frc-small", t("First pick the sample answer that earns the point.")));
    else {
      var choose = node("div", "zsa-frc-choose"); choose.setAttribute("role", "group"); choose.setAttribute("aria-label", t("Does your answer earn this point?"));
      add(card, node("p", "zsa-frc-ask", t("Does your answer earn this point?")));
      [["yes", "Yes, +1", "check"], ["no", "Not yet", "pencil"]].forEach(function (k) {
        var b = button(t(k[1]), "zsa-frc-self zsa-frc-self--" + k[0], function () {
          var why = k[0] === "yes" && w.mode === "type" && !m.asked && !(w.strokes[item.part] || []).length ? model.doubt(item.tag, w.answers[item.part], pt.yes) : "";
          if (why) { m.asked = why; render(false, ".zsa-frc-doubt"); return; }
          if (m.asked) m.asked = "done";
          m.self = k[0]; if (k[0] === "yes") m.fixed = false;
          render(false, k[0] === "yes" ? "#zsa-frc-next" : w.mode === "type" ? ".zsa-frc-fix textarea" : ".zsa-frc-fix button");
        }, k[2]);
        b.setAttribute("aria-pressed", String(m.self === k[0])); choose.appendChild(b);
      });
      add(card, choose);
      if (m.asked && m.asked !== "done" && !m.self) {
        var d = node("p", "zsa-frc-doubt", t({empty: "This part is empty, so there is nothing to score yet. Mark it Not yet, then write it now.", short: "This point needs a full reason. Is yours all there?", number: "This point needs numbers. Did you show them?"}[m.asked])); d.tabIndex = -1;
        add(card, d);
      }
      if (m.self === "no") {
        var fix = node("div", "zsa-frc-fix"); add(fix, node("p", "zsa-frc-fixlead", t("Fix it now, in your own words. This is where the learning happens.")));
        if (w.mode === "paper" || item.tag === "draw") add(fix, function () { var b = button(m.fixed ? t("Fixed on paper") : t("I fixed it on paper"), "", function () { m.fixed = !m.fixed; render(false, ".zsa-frc-fix button"); }, m.fixed ? "check" : "paper"); b.setAttribute("aria-pressed", String(m.fixed)); return b; }());
        if (w.mode === "type") add(fix, field(t("My fix"), m.fix, function (v) { m.fix = v; m.fixed = model.words(v) > 0; paintPips(list); }, 2, true));
        add(card, fix);
      }
      if (m.self) { var nb = button(w.at < list.length - 1 ? t("Next point") : t("See my results"), "zsa-btn--primary zsa-frc-big", function () { next(list); }, "next"); nb.id = "zsa-frc-next"; add(card, nb); }
    }
    var foot = node("div", "zsa-frc-row zsa-frc-scorefoot");
    if (w.at > 0) add(foot, button(t("Point before"), "", function () { w.at--; render(false, "#zsa-frc-point"); }, "back"));
    add(foot, button(t("See the question"), "", showQuestion, "eye"), button(t("Change my answer"), "", function () { w.step = "write"; render(true); }, "pencil"));
    add(grid, stage, card); add(box, topBar(q, c), grid, foot);
    return box;
  }
  function paintPips(list) { var old = app.querySelector(".zsa-frc-pips"); if (old) old.parentNode.replaceChild(pips(list), old); }

  // ---------- Results ----------
  function ring(s) {
    var svg = document.createElementNS(NS, "svg"), C = 2 * Math.PI * 52; svg.setAttribute("viewBox", "0 0 130 130"); svg.setAttribute("class", "zsa-frc-ring"); svg.setAttribute("aria-hidden", "true");
    [["zsa-frc-ringback", 1, 0], ["zsa-frc-ringfix", (s.earned + s.fixed) / s.total, 0], ["zsa-frc-ringyes", s.earned / s.total, 0]].forEach(function (r) {
      if (!r[1]) return;
      var c = document.createElementNS(NS, "circle"); c.setAttribute("cx", 65); c.setAttribute("cy", 65); c.setAttribute("r", 52); c.setAttribute("class", r[0]); c.setAttribute("stroke-dasharray", C * r[1] + " " + C); c.setAttribute("transform", "rotate(-90 65 65)"); svg.appendChild(c);
    });
    var box = node("div", "zsa-frc-ringbox"); add(box, svg, add(node("p", "zsa-frc-ringtext"), node("strong", "", String(s.earned)), node("span", "", t("of {total}", {total: s.total}))));
    return box;
  }
  function headline(s) {
    var r = s.earned / s.total;
    if (r === 1) return t("Every point! Try a new question.");
    if (r >= 0.7) return t("Strong work. You are close to every point.");
    if (r >= 0.4) return t("Good start. You found where your points are.");
    return t("Now you know what each point needs.");
  }
  function results(q, c) {
    var list = model.points(c), s = model.score(current.marks), w = current, box = node("div", "zsa-frc-doneview"), stage = node("section", "zsa-frc-stage zsa-frc-final"); stage.setAttribute("aria-labelledby", "zsa-frc-final-title");
    var h = node("h3", "", headline(s)); h.id = "zsa-frc-final-title"; var text = node("div", "zsa-frc-finaltext");
    add(text, h, node("p", "", t("Your score: {earned} of {total} points.", s)));
    if (s.fixed) add(text, node("p", "zsa-frc-fixedline", s.fixed === 1 ? t("You also fixed 1 more point.") : t("You also fixed {n} more points.", {n: s.fixed})));
    add(text, node("p", "", t("You picked the better sample answer {n} of {total} times.", {n: s.reader, total: s.total})));
    var acts = node("div", "zsa-frc-row"), nextQ = ALL[q.course + (q.unit + 1)];
    if (nextQ) add(acts, button(t("Next question"), "zsa-frc-go", function () { open(nextQ.id); }, "next"));
    add(acts, button(t("Try this one again"), "zsa-frc-ghost", function () { var tries = w.tries; current = work[q.id] = start(q.id); current.tries = tries; current.mode = w.mode; render(true); }, "retry"));
    add(text, acts); add(stage, ring(s), text);
    var bars = node("section", "zsa-frc-panel"), bh = node("h3", "", t("Your points by skill")); bh.id = "zsa-frc-skills"; bars.setAttribute("aria-labelledby", bh.id);
    var ul = node("ul", "zsa-frc-bars");
    model.skills(list, w.marks).forEach(function (k) {
      var li = node("li"), row = node("span", "zsa-frc-boxes"), i; row.setAttribute("aria-hidden", "true");
      for (i = 0; i < k.total; i++) row.appendChild(node("span", "zsa-frc-box" + (i < k.earned ? " zsa-frc-box--yes" : i < k.earned + k.fixed ? " zsa-frc-box--fixed" : "")));
      add(li, node("span", "zsa-frc-barname", t(TAG[k.tag])), row, node("span", "zsa-frc-barnum", t("{earned} of {total}", k))); ul.appendChild(li);
    });
    add(bars, bh, ul, node("p", "zsa-frc-legend", t("Green: earned the first time. Gold: fixed after scoring.")));
    var keep = node("section", "zsa-frc-panel"), kh = node("h3", "", t("Keep your work")); kh.id = "zsa-frc-keep"; keep.setAttribute("aria-labelledby", kh.id);
    var status = node("p", "zsa-frc-small"); status.setAttribute("role", "status");
    add(keep, kh, node("p", "zsa-frc-small", t("Nothing is saved here. Copy or print your work before you close the page.")), add(node("div", "zsa-frc-row"), button(t("Copy my work"), "zsa-btn--primary", function () { copyWork(q, c, status); }, "copy"), button(t("Print my work"), "", function () { printWork(q, c); }, "print")), status);
    var link = node("a", "zsa-frc-lesson", t("Review Unit {n}: {name}", {n: q.unit, name: q.unitName[lang()]})); link.href = q.url.replace("zornscience.org/", lang() === "es" ? "zornscience.org/es/" : "zornscience.org/"); link.target = "_blank"; link.rel = "noopener noreferrer"; link.appendChild(node("span", "zsa-sr-only", " " + t("(opens in a new tab)")));
    add(keep, link);
    var full = node("section", "zsa-frc-panel zsa-frc-full"), fh = node("h3", "", t("Point by point")); fh.id = "zsa-frc-full"; full.setAttribute("aria-labelledby", fh.id); add(full, fh);
    c.parts.forEach(function (part, p) {
      var d = node("details", "zsa-frc-review"), sum = node("summary"), got = 0;
      var body = node("div", "zsa-frc-reviewbody"), points = node("ul", "zsa-frc-reviewpoints");
      list.forEach(function (item, i) {
        if (item.part !== p) return;
        var m = w.marks[i], li = node("li", "zsa-frc-rp zsa-frc-rp--" + (m.self === "yes" ? "yes" : m.fixed ? "fixed" : "no")); if (m.self === "yes") got++;
        add(li, icon(m.self === "yes" ? "check" : m.fixed ? "pencil" : "cross"), add(node("div"), node("span", "zsa-sr-only", (m.self === "yes" ? t("earned") : m.fixed ? t("fixed") : t("not yet")) + ": "), rich(node("span"), item.point.text), m.self === "no" && m.fix.trim() ? add(node("p", "zsa-frc-myfix"), node("strong", "", t("My fix") + ": "), document.createTextNode(m.fix.trim())) : null));
        points.appendChild(li);
      });
      add(sum, node("strong", "", partLabel(part.id)), node("span", "", t("{earned} of {total}", {earned: got, total: part.points.length})));
      add(body, points, node("p", "zsa-frc-samplelabel", t("Full sample answer")));
      add(body, blocks(node("div", "zsa-frc-sample"), part.sample));
      add(d, sum, body); if (got < part.points.length) d.open = true; full.appendChild(d);
    });
    add(full, rich(add(node("p", "zsa-frc-watch"), node("strong", "", t("Watch for:") + " ")), c.watch));
    add(full, node("p", "zsa-frc-small", t("You scored this yourself, so treat it as a good estimate. If you are not sure about a point, ask your teacher.")));
    add(box, topBar(q, c), stage, add(node("div", "zsa-frc-two"), bars, keep), full);
    return box;
  }

  // ---------- Copy and print ----------
  function heading(q, c) { return t("Free-Response Coach") + ": " + c.title + " (" + t(COURSE[q.course]) + ", " + t("Unit {n}", {n: q.unit}) + ")"; }
  function copyWork(q, c, status) {
    var s = model.score(current.marks), text = model.copyText({title: heading(q, c), question: c, list: model.points(c), marks: current.marks, answers: current.answers, paper: current.mode === "paper", drawn: c.parts.map(function (p, i) { return !!(current.strokes[i] || []).length; }),
      score: t("Your score: {earned} of {total} points.", s) + (s.fixed ? " " + t("Fixed after scoring: {n}.", {n: s.fixed}) : ""),
      labels: {part: t("Part"), mine: t("My answer"), drawing: t("(a drawing on the page)"), paper: t("(on paper)"), blank: t("(empty)"), fix: t("My fix"), note: t("Self-scored practice. Original question, not from the College Board.")}});
    function failed() { status.textContent = t("Could not copy. Use Print my work instead."); }
    if (!navigator.clipboard || !navigator.clipboard.writeText) { failed(); return; }
    navigator.clipboard.writeText(text).then(function () { status.textContent = t("Copied. Paste it into a document or your notes."); }, failed);
  }
  function printStart(q, c) { clear(printBox); add(printBox, node("h2", "", c.title), node("p", "zsa-frc-printsub", t(COURSE[q.course]) + " · " + t("Unit {n}", {n: q.unit}) + ": " + q.unitName[lang()] + " · " + pointsText(countPoints(q)) + " · " + t("about {n} min", {n: q.minutes}))); }
  function printQuestion(q, c) {
    printStart(q, c); add(printBox, node("p", "", t("Name") + ": ______________________________")); blocks(printBox, c.intro);
    c.parts.forEach(function (part) {
      var box = node("div", "zsa-frc-printpart"); add(box, node("h3", "", partLabel(part.id) + " (" + (part.points.length === 1 ? t("1 point") : pointsText(part.points.length)) + ")")); blocks(box, part.ask);
      if (!part.ask.some(function (b) { return b.fig; })) { var lines = node("div", "zsa-frc-lines"), i; for (i = 0; i < 2 + part.points.length * 2; i++) lines.appendChild(node("div", "zsa-frc-lineout")); box.appendChild(lines); }
      printBox.appendChild(box);
    });
    printEnd();
  }
  function printWork(q, c) {
    var list = model.points(c), s = model.score(current.marks); printStart(q, c); add(printBox, node("p", "", t("Your score: {earned} of {total} points.", s) + (s.fixed ? " " + t("Fixed after scoring: {n}.", {n: s.fixed}) : "")));
    c.parts.forEach(function (part, p) {
      var box = node("div", "zsa-frc-printpart"); add(box, node("h3", "", partLabel(part.id))); blocks(box, part.ask, true); add(box, node("p", "zsa-frc-printlabel", t("My answer"))); add(box, mine(c, {part: p}));
      list.forEach(function (item, i) { if (item.part !== p) return; var m = current.marks[i], line = node("p", "", m.self === "yes" ? "[+1] " : "[  ] "); rich(line, item.point.text); if (m.fix.trim()) add(line, node("br"), node("strong", "", t("My fix") + ": "), document.createTextNode(m.fix.trim())); box.appendChild(line); });
      printBox.appendChild(box);
    });
    printEnd();
  }
  function printEnd() { add(printBox, node("p", "zsa-frc-printsub", t("Original practice question from ZornScience. Not from the College Board."))); window.print(); }

  // ---------- Render ----------
  function render(top, focus) {
    clockEl = clockButton = null; clear(app);
    if (view === "home") app.appendChild(home());
    else {
      var q = ALL[current.id], c = content(q);
      app.appendChild(current.step === "write" ? write(q, c) : current.step === "score" ? scoring(q, c) : results(q, c));
    }
    root.classList.toggle("zsa-frc--open", view !== "home");
    var target = focus ? app.querySelector(focus) : top && render.ready && view !== "home" ? app.querySelector("#zsa-frc-title") : top && render.ready ? app.querySelector(".zsa-frc-tab[aria-pressed='true']") : null;
    if (target) target.focus({preventScroll: !!top});
    if (top && render.ready) window.scrollTo(0, view === "home" ? 0 : Math.max(0, app.getBoundingClientRect().top + window.pageYOffset - 8));
    render.ready = true; fresh = false;
  }
  root.querySelector("#zsa-frc-question-close").addEventListener("click", function () { dialog.close(); });

  i18n.onChange = function () {
    staticText.forEach(function (p) { var trimmed = p[1].trim(); p[0].textContent = p[1].replace(trimmed, t(trimmed)); });
    staticAttrs.forEach(function (p) { p[0].setAttribute(p[1], t(p[2])); });
    var share = root.querySelector("#zsa-header-share-url");
    if (share) share.value = i18n.url("https://activities.zornscience.org/free-response-coach/");
    root.querySelectorAll("a[href]").forEach(function (a) { if (!a.closest(".zsa-languages") && !a.getAttribute("href").startsWith("#") && !/^https:\/\/zornscience\.org\//.test(a.href)) a.href = i18n.url(a.href); });
    render(false);
  };
  readAddress();
  render(true);
}());
