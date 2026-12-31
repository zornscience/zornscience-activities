// Test Study Planner: the page. Two views share one stage (the dark panel with the countdown and the calendar): Set up,
// where every choice redraws the plan at once, and My plan, with the day's sessions beside the calendar. The schedule is
// model.js, the lessons are data.js, the words are copy.js, and what is kept in this browser goes through store.js. Each
// one arrives through a one-use event. This page reads the clock only for today's date.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="test-study-planner"]');
  if (!root) return;
  function ask(name) {
    var value;
    root.dispatchEvent(new CustomEvent(name, {detail: {receive: function (v) { value = v; }}}));
    return value;
  }
  var M = ask("zsa:request-model"), data = ask("zsa:request-data"), store = ask("zsa:request-store"), words = ask("zsa:request-copy"), i18n = ask("zsa:request-i18n");
  if (!M || !data || !store || !words) return;

  // ---------- Words ----------
  // The English of the static page is kept so the language can switch in place, without losing an unsaved plan.
  var staticText = [], staticAttrs = [];
  (function snapshot(el) {
    if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || el.hasAttribute("data-zsa-about")) return;
    Array.from(el.childNodes).forEach(function (child) {
      if (child.nodeType === 3 && child.textContent.trim()) staticText.push([child, child.textContent]);
      else if (child.nodeType === 1) snapshot(child);
    });
    ["aria-label", "placeholder", "title", "alt"].forEach(function (attr) { if (el.hasAttribute(attr)) staticAttrs.push([el, attr, el.getAttribute(attr)]); });
  }(root));
  if (i18n) i18n.configure(words);
  function fill(text, values) { return text.replace(/\{(\w+)\}/g, function (m, k) { return values && values[k] !== undefined ? values[k] : m; }); }
  function t(text, values) { return i18n ? i18n.text(text, values || {}) : fill(text, values); }
  function T(text) { return text; }   // marks a string that t() shows later, so the tests can find it
  function lang() { return i18n && i18n.lang === "es" ? "es" : "en"; }
  function plural(n, one, many, values) { return t(n === 1 ? one : many, Object.assign({n: n}, values || {})); }
  function duration(minutes) {
    var h = Math.floor(minutes / 60), m = minutes % 60;
    return !h ? t("{m} min", {m: m}) : !m ? t("{h} h", {h: h}) : t("{h} h {m} min", {h: h, m: m});
  }
  var NAMES = {
    en: {days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], short: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], mon: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]},
    es: {days: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], short: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"],
      months: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"], mon: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]}
  };
  function longDate(day) {
    var c = M.civil(day), w = NAMES[lang()], d = w.days[M.weekday(day)];
    return lang() === "es" ? d + " " + c.d + " de " + w.months[c.m - 1] : d + ", " + w.months[c.m - 1] + " " + c.d;
  }
  function shortDate(day) {
    var c = M.civil(day), w = NAMES[lang()], d = w.short[M.weekday(day)];
    return lang() === "es" ? d + " " + c.d + " " + w.mon[c.m - 1] : d + ", " + w.mon[c.m - 1] + " " + c.d;
  }
  function monthDay(day) { var c = M.civil(day), m = NAMES[lang()].mon[c.m - 1]; return lang() === "es" ? c.d + " " + m : m + " " + c.d; }
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function listOf(items) {
    if (items.length < 2) return items.join("");
    if (items.length === 2) return items[0] + " " + t("and") + " " + items[1];
    return items.slice(0, -1).join(", ") + (lang() === "es" ? " " : ", ") + t("and") + " " + items[items.length - 1];
  }

  // ---------- Page helpers ----------
  function $(id) { return root.querySelector("#zsa-tsp-" + id); }
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function button(cls, text, onClick) { var b = node("button", cls, text); b.type = "button"; b.addEventListener("click", onClick); return b; }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function svg(tag, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }
  var ICONS = {check: "m5 13 4.5 4.5L19 7", again: "M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5", play: "M8 5.5v13l10.5-6.5z", list: "M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01", pencil: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
    book: "M12 7c-2-1.6-4.6-2-8-2v13c3.4 0 6 .4 8 2 2-1.6 4.6-2 8-2V5c-3.4 0-6 .4-8 2zM12 7v13", bulb: "M9 18h6M10 21h4M8.5 14.5A6 6 0 1 1 15.5 14.5c-.7.6-1 1.2-1 2h-5c0-.8-.3-1.4-1-2z",
    star: "m12 4 2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z", fold: "m6 9.5 6 6 6-6"};
  function icon(name) {
    var s = svg("svg", {viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false", class: "zsa-tsp-icon"});
    s.appendChild(svg("path", {d: ICONS[name]}));
    return s;
  }
  var live = $("live"), speakTimer = null;
  function speak(text) { live.textContent = ""; clearTimeout(speakTimer); speakTimer = setTimeout(function () { live.textContent = text; }, 60); }

  // ---------- The lesson list ----------
  var courses = {}, units = {}, topics = {};
  data.courses.forEach(function (c) {
    courses[c.id] = c;
    c.units.forEach(function (u) {
      units[u.id] = {unit: u, course: c};
      u.lessons.forEach(function (l) { topics[l[0]] = {id: l[0], path: c.path + u.path + "/" + l[1] + "/", en: l[2], es: l[3], unit: u, course: c, video: (l[4] || "").indexOf("v") < 0, check: (l[4] || "").indexOf("c") < 0}; });
    });
  });
  var SITE = "https://zornscience.org";
  function courseName(c) { return lang() === "es" ? c.es : c.en; }
  function title(x) { return lang() === "es" ? x.es : x.en; }
  function lessonUrl(topic, section) { return SITE + (lang() === "es" ? "/es" : "") + topic.path + (section ? "#" + section : ""); }
  function unitUrl(entry, heading) {
    // The study guide and the free-response sets sit part of the way down the unit page. Browsers that know text links
    // scroll to the heading; the others open the page at the top.
    return SITE + (lang() === "es" ? "/es" : "") + entry.course.path + entry.unit.path + "/" + (heading ? "#:~:text=" + encodeURIComponent(heading) : "");
  }
  function activityUrl(folder, from) {
    var url = new URL("../" + folder + "/", location.href);
    url.search = ""; url.hash = "";
    if (lang() === "es") url.searchParams.set("lang", "es");
    return url.href + (from ? (url.search ? "&" : "?") + "from=" + from : "");
  }
  // 2027 AP Exam dates, read on the College Board's exam dates page on December 30, 2026 (all three in the afternoon
  // session): Biology May 3, Physics 1 May 5, Chemistry May 6. Update each year; a past date is never offered.
  var AP_EXAM = {cbio: "2027-05-03", phys1: "2027-05-05", apchem: "2027-05-06"};

  // ---------- State ----------
  var now = M.today(new Date());
  var state = {plans: [], active: null, keep: true};   // plans in this browser: {id, plan, opened}
  var draft = null, editing = false, mode = "setup", dayShown = null, page = 0, traced = null, opened, result = null;   // opened: the card that is unfolded, undefined for the first one to do
  function active() { return state.plans.find(function (p) { return p.id === state.active; }) || null; }
  function known(plan) {
    if (!plan || !courses[plan.course]) return null;
    plan.topics = plan.topics.filter(function (x) { return topics[x.id] && topics[x.id].course.id === plan.course; });
    plan.log = plan.log.filter(function (e) { return M.UNIT_KINDS[e.k] ? units[e.id] : topics[e.id]; });
    return plan.topics.length ? plan : null;
  }
  function save() {
    if (!state.keep) { store.clear(); return true; }
    var ok = store.save({v: 1, active: state.active, plans: state.plans.map(function (p) { return {id: p.id, plan: p.plan, opened: p.opened}; })});
    if (!ok) note([t("This browser is not saving your plan. Use Copy plan link or Print to keep it.")]);
    return ok;
  }
  function load() {
    var saved = store.load();
    if (!saved || saved.v !== 1 || !Array.isArray(saved.plans)) return;
    state.plans = saved.plans.map(function (p) {
      var plan = p && typeof p.id === "string" ? known(M.check(p.plan)) : null;
      return plan ? {id: p.id, plan: plan, opened: typeof p.opened === "number" ? p.opened : null} : null;
    }).filter(Boolean).slice(0, M.MAX_PLANS);
    state.active = state.plans.some(function (p) { return p.id === saved.active; }) ? saved.active : state.plans.length ? state.plans[0].id : null;
  }
  function wholeUnit(id) { return units[id].unit.lessons.map(function (l) { return {id: l[0], shaky: false}; }); }
  function newDraft(course, unitId, test) {
    var c = courses[course] || courses.chem, first = unitId || c.units[0].id;
    return {course: c.id, topics: wholeUnit(first), start: now, test: test || now + 10, week: [45, 30, 30, 30, 30, 0, 45], dates: {}, log: []};
  }
  function infoFor(plan) {
    var on = {}, out = [];
    plan.topics.forEach(function (x) { on[x.id] = true; });
    courses[plan.course].units.forEach(function (u) {
      var ids = u.lessons.map(function (l) { return l[0]; }).filter(function (id) { return on[id]; });
      // A unit's study guide covers all of it, so it is only planned when at least half of the unit is on the test.
      if (ids.length) out.push({id: u.id, topics: ids, kinds: ids.length * 2 >= u.lessons.length ? [u.guide && "g", u.practice && "a", u.frq && "f"].filter(Boolean) : []});
    });
    return out;
  }
  function current() { return mode === "setup" ? draft : active() ? active().plan : null; }
  function compute(plan) { return M.build(plan, infoFor(plan), now); }
  // One color per unit, the same as on its button in Set up. The unit number is always written too.
  function colorOf(id) {
    var plan = current(), unitId = units[id] ? id : topics[id].unit.id;
    var one = plan.topics.every(function (x) { return topics[x.id].unit.id === unitId; });   // one unit: a color per topic
    var i = one ? plan.topics.findIndex(function (x) { return x.id === id; }) : courses[plan.course].units.findIndex(function (u) { return u.id === unitId; });
    return i < 0 ? "none" : String(i % 8);
  }

  // ---------- A line at the top: welcome back, plan link, saving problems ----------
  function note(lines, actions) {
    var box = $("note"), row = $("note-actions");
    clear(row);
    $("note-text").textContent = lines.join(" ");
    (actions || []).forEach(function (a) { row.appendChild(button("zsa-btn" + (a.primary ? " zsa-btn--primary" : ""), a.text, function () { hideNote(); a.run(); })); });
    row.appendChild(button("zsa-btn", actions && actions.length ? t("Not now") : t("OK"), function () { hideNote(); $("stage-title").focus(); }));
    box.hidden = false;
    speak(lines.join(" "));
  }
  function hideNote() { $("note").hidden = true; }

  // ---------- Set up ----------
  function renderSetup() {
    var c = courses[draft.course], on = {}, box;
    draft.topics.forEach(function (x) { on[x.id] = x; });
    box = $("courses");
    Array.from(box.querySelectorAll("label")).forEach(function (el) { el.remove(); });
    data.courses.forEach(function (course) {
      var label = node("label", "zsa-tsp-course"), input = document.createElement("input");
      input.type = "radio"; input.name = "zsa-tsp-course"; input.value = course.id; input.checked = course.id === draft.course;
      input.addEventListener("change", function () {
        draft.course = course.id; draft.topics = wholeUnit(course.units[0].id); draft.log = [];
        if (draft.exam) { draft.test = now + 10; draft.exam = false; }
        renderSetup(); redraw(); $("courses").querySelector("input:checked").focus();
      });
      label.append(input, node("span", "", courseName(course)));
      box.appendChild(label);
    });
    box = $("units"); clear(box);
    c.units.forEach(function (u, i) {
      var count = u.lessons.filter(function (l) { return on[l[0]]; }).length;
      var b = button("zsa-tsp-unit", undefined, function () {
        if (count) draft.topics = draft.topics.filter(function (x) { return topics[x.id].unit.id !== u.id; });
        else {
          var had = draft.topics.concat(wholeUnit(u.id));
          draft.topics = [];   // keep the course's own order
          c.units.forEach(function (v) { v.lessons.forEach(function (l) { var x = had.find(function (y) { return y.id === l[0]; }); if (x) draft.topics.push(x); }); });
        }
        renderSetup(); redraw(); $("units").children[i].focus();
      });
      b.setAttribute("aria-pressed", String(count > 0));
      b.setAttribute("data-c", String(i % 8));
      b.append(node("span", "zsa-tsp-unitnum", String(u.n)), node("span", "zsa-tsp-unitname", title(u)));
      if (count && count < u.lessons.length) b.appendChild(node("span", "zsa-tsp-unitpart", t("{n} of {total}", {n: count, total: u.lessons.length})));
      box.appendChild(b);
    });
    var every = c.units.every(function (u) { return u.lessons.some(function (l) { return on[l[0]]; }); });
    $("all").textContent = every ? t("Clear all") : t("All units (final exam)");
    renderTopicList(on);
    renderWhen();
    renderBars();
    renderPresets();
  }
  var openUnits = {};
  function renderTopicList(on) {
    var c = courses[draft.course], box = $("topics-list"), total = 0, shaky = draft.topics.filter(function (x) { return x.shaky; }).length;
    var chosen = c.units.filter(function (u) { return u.lessons.some(function (l) { return on[l[0]]; }) || openUnits[u.id]; });
    clear(box);
    chosen.forEach(function (u) {
      total += u.lessons.length;
      var set = node("fieldset", "zsa-tsp-topicset");
      set.appendChild(node("legend", "", unitLabel({unit: u, course: c}) + ": " + title(u)));
      u.lessons.forEach(function (l) {
        var x = topics[l[0]], row = node("div", "zsa-tsp-topic"), label = node("label", "zsa-tsp-check"), input = document.createElement("input");
        input.type = "checkbox"; input.checked = !!on[x.id];
        input.addEventListener("change", function () {
          openUnits[u.id] = true;
          if (input.checked) {
            var had = draft.topics.concat([{id: x.id, shaky: false}]); draft.topics = [];
            c.units.forEach(function (v) { v.lessons.forEach(function (m) { var y = had.find(function (z) { return z.id === m[0]; }); if (y) draft.topics.push(y); }); });
          } else draft.topics = draft.topics.filter(function (y) { return y.id !== x.id; });
          var at = Array.from(box.querySelectorAll("input")).indexOf(input);
          renderSetup(); redraw(); $("topics-list").querySelectorAll("input")[at].focus();
        });
        label.append(input, node("span", "", title(x)));
        row.appendChild(label);
        var mark = button("zsa-tsp-shaky", undefined, function () {
          if (!on[x.id]) return;
          on[x.id].shaky = !on[x.id].shaky;
          mark.setAttribute("aria-pressed", String(on[x.id].shaky));
          summary(); redraw();
        });
        mark.append(icon("again"), node("span", "", t("Shaky")));
        mark.setAttribute("aria-label", t("Shaky") + ": " + title(x));
        mark.setAttribute("aria-pressed", String(!!(on[x.id] && on[x.id].shaky)));
        mark.disabled = !on[x.id];
        row.appendChild(mark);
        set.appendChild(row);
      });
      box.appendChild(set);
    });
    function summary() {
      shaky = draft.topics.filter(function (x) { return x.shaky; }).length;
      $("topics-summary").textContent = plural(draft.topics.length, "Choose topics and mark shaky ones (1 topic", "Choose topics and mark shaky ones ({n} topics") + (shaky ? ", " + t("{n} shaky", {n: shaky}) : "") + ")";
    }
    summary();
    $("topics").hidden = !chosen.length;
  }
  function unitLabel(entry) { return entry.course.id === "qs" ? t("Section {n}", {n: entry.unit.n}) : t("Unit {n}", {n: entry.unit.n}); }
  function setTest(day, exam) {
    draft.test = day; draft.exam = !!exam;
    renderWhen(); redraw();
  }
  function renderWhen() {
    var input = $("date"), row = $("quick"), focused = Array.from(row.children).indexOf(document.activeElement);
    input.min = M.iso(now); input.max = M.iso(now + M.MAX_DAYS);
    if (draft.test !== null) input.value = M.iso(draft.test);
    clear(row);
    var choices = [[1, t("Tomorrow")], [7, t("In 1 week")], [14, t("In 2 weeks")], [21, t("In 3 weeks")]].map(function (x) { return [now + x[0], x[1], false]; });
    var exam = M.fromIso(AP_EXAM[draft.course] || "");
    if (exam !== null && exam > now && exam - now <= M.MAX_DAYS) choices.push([exam, t("AP® Exam, {date}", {date: monthDay(exam)}), true]);
    choices.forEach(function (x) {
      var b = button("zsa-tsp-chip", x[1], function () { $("date-error").hidden = true; input.removeAttribute("aria-invalid"); setTest(x[0], x[2]); });
      b.setAttribute("aria-pressed", String(draft.test === x[0]));
      row.appendChild(b);
    });
    if (focused >= 0 && row.children[focused]) row.children[focused].focus();
  }
  $("date").addEventListener("change", function () {
    var day = M.fromIso($("date").value), error = $("date-error"), bad = day === null || day < now || day > now + M.MAX_DAYS;
    error.hidden = !bad;
    if (bad) {
      error.textContent = day === null ? t("Choose a real date.") : day < now ? t("That day has passed. Choose today or later.") : t("Choose a date within a year.");
      $("date").setAttribute("aria-invalid", "true");
      return;
    }
    $("date").removeAttribute("aria-invalid");
    setTest(day);
  });
  $("all").addEventListener("click", function () {
    var c = courses[draft.course], every = c.units.every(function (u) { return draft.topics.some(function (x) { return topics[x.id].unit.id === u.id; }); }), old = draft.topics;
    openUnits = {};
    draft.topics = every ? [] : [].concat.apply([], c.units.map(function (u) { return wholeUnit(u.id); })).map(function (x) { return old.find(function (y) { return y.id === x.id; }) || x; });
    renderSetup(); redraw();
  });

  // The week as seven bars. Each bar is a slider: arrow keys change it by 15 minutes, a tap sets it, the handle drags.
  function renderBars() {
    var box = $("bars");
    if (!box.children.length) for (var i = 0; i < 7; i++) box.appendChild(makeBar(i));
    Array.from(box.children).forEach(function (col, i) {
      var m = draft.week[i], bar = col.querySelector("[role=slider]");
      bar.setAttribute("data-level", String(m / M.STEP));
      bar.setAttribute("aria-valuenow", String(m));
      bar.setAttribute("aria-valuetext", m ? plural(m, "{n} minutes", "{n} minutes") : t("No time"));
      bar.setAttribute("aria-label", capital(NAMES[lang()].days[i]));
      col.querySelector(".zsa-tsp-barvalue").textContent = m ? String(m) : t("Off");
      col.querySelector(".zsa-tsp-barname").textContent = capital(NAMES[lang()].short[i]);
    });
  }
  function makeBar(i) {
    var col = node("div", "zsa-tsp-barcol"), bar = node("div", "zsa-tsp-bar"), fillEl = node("span", "zsa-tsp-barfill"), knob = node("span", "zsa-tsp-knob");
    bar.tabIndex = 0;
    bar.setAttribute("role", "slider"); bar.setAttribute("aria-orientation", "vertical");
    bar.setAttribute("aria-valuemin", "0"); bar.setAttribute("aria-valuemax", String(M.MAX_MINUTES));
    fillEl.appendChild(knob); bar.appendChild(fillEl);
    var value = node("span", "zsa-tsp-barvalue"), name = node("span", "zsa-tsp-barname");
    value.setAttribute("aria-hidden", "true"); name.setAttribute("aria-hidden", "true");
    col.append(value, bar, name);
    function set(m) {
      m = M.clampMinutes(m);
      if (m === draft.week[i]) return;
      draft.week[i] = m; renderBars(); renderPresets(); redraw();
    }
    function at(event) { var r = bar.getBoundingClientRect(); return (r.bottom - event.clientY) / r.height * M.MAX_MINUTES; }
    var dragging = false, moved = false;
    knob.addEventListener("pointerdown", function (event) { dragging = true; moved = false; knob.setPointerCapture(event.pointerId); event.preventDefault(); bar.focus({preventScroll: true}); });
    knob.addEventListener("pointermove", function (event) { if (dragging) { moved = true; set(at(event)); } });
    ["pointerup", "pointercancel"].forEach(function (name) { knob.addEventListener(name, function () { dragging = false; }); });
    bar.addEventListener("click", function (event) { if (moved) { moved = false; return; } set(Math.max(0, Math.ceil(at(event) / M.STEP - 0.15) * M.STEP)); });
    bar.addEventListener("keydown", function (event) {
      var m = draft.week[i], next = {ArrowUp: m + 15, ArrowRight: m + 15, ArrowDown: m - 15, ArrowLeft: m - 15, PageUp: m + 30, PageDown: m - 30, Home: 0, End: M.MAX_MINUTES}[event.key];
      if (next === undefined) return;
      event.preventDefault(); set(next);
    });
    return col;
  }
  function renderPresets() {
    var row = $("presets"), focused = Array.from(row.children).indexOf(document.activeElement);
    clear(row);
    [[15, t("15 min a day")], [30, t("30 min a day")], [60, t("1 hour a day")]].forEach(function (x) {
      var b = button("zsa-tsp-chip", x[1], function () { draft.week = draft.week.map(function () { return x[0]; }); renderBars(); renderPresets(); redraw(); });
      b.setAttribute("aria-pressed", String(draft.week.every(function (m) { return m === x[0]; })));
      row.appendChild(b);
    });
    if (focused >= 0) row.children[focused].focus();
  }

  // ---------- The stage ----------
  function testName(plan) {
    var c = courses[plan.course], list = [];
    c.units.forEach(function (u) { if (plan.topics.some(function (x) { return topics[x.id].unit.id === u.id; })) list.push(u.n); });
    if (!list.length) return courseName(c);
    var which = c.id === "qs" ? "" : list.length === c.units.length ? AP_EXAM[c.id] && plan.test === M.fromIso(AP_EXAM[c.id]) ? t("AP® Exam") : t("final exam") : list.length === 1 ? t("Unit {n}", {n: list[0]}) : t("Units {list}", {list: listOf(list)});
    return courseName(c) + (which ? ": " + which : "");
  }
  // One sentence that says how the plan looks, and a mood for its color.
  function statusLine(plan, out) {
    if (!plan.topics.length) return [t("Tap a unit to see your plan."), "off"];
    if (plan.test === now) return [t("Test day. Take one slow breath, then trust the work you did."), "good"];
    if (plan.test < now) return [t("This test is done. Nice work getting through it."), "good"];
    if (out.last === null || out.last < now) return [t("Add some time to see your plan."), "off"];
    if (out.missing.length) {
      if (!plan.topics.some(function (x) { return x.shaky; })) return [plural(out.covered, "1 of {total} topics fits. Mark the shaky ones and they go first.", "{n} of {total} topics fit. Mark the shaky ones and they go first.", {total: plan.topics.length}), "tight"];
      return [plural(out.covered, "1 of {total} topics fits. Your shaky ones go first.", "{n} of {total} topics fit. Your shaky ones go first.", {total: plan.topics.length}), "tight"];
    }
    var left = plan.test - now;
    if (left === 1) return [t("One day left. Quiz yourself first, then fix only what you miss."), "good"];
    if (out.returns >= 1) return [plural(out.returns, "Everything fits, and most topics come back once.", "Everything fits, and most topics come back {n} times."), "good"];
    return [t("Everything fits, one good look at each topic."), "good"];
  }
  function redraw() {
    var plan = current(), stage = $("stage"), left = plan.test - now;
    result = compute(plan);
    root.setAttribute("data-mode", mode);
    $("setup").hidden = mode !== "setup"; $("start").hidden = mode !== "setup"; $("day").hidden = mode !== "plan"; $("below").hidden = mode !== "plan";
    $("stage-title").textContent = testName(plan);
    $("testday").textContent = capital(longDate(plan.test));
    $("tilenum").textContent = left > 0 ? String(left) : "";
    clear($("tiletext"));
    if (left > 0) $("tiletext").textContent = left === 1 ? t("day to go") : t("days to go");
    else $("tiletext").appendChild(icon(left === 0 ? "star" : "check"));
    var line = statusLine(plan, result);
    if ($("status").textContent !== line[0]) $("status").textContent = line[0];
    stage.setAttribute("data-mood", line[1]);
    $("go").textContent = editing ? t("Update my plan") : t("Start my plan");
    $("go").disabled = !plan.topics.length || result.last === null || plan.test <= now;
    $("cancel").hidden = !editing && !state.plans.length;
    $("save").closest("label").hidden = editing || !!state.plans.length;
    $("savehint").hidden = $("save").closest("label").hidden;
    if (dayShown === null || dayShown < firstDay(plan) || dayShown > plan.test) dayShown = Math.min(now, plan.test);
    if (traced !== null && !plan.topics.some(function (x) { return x.id === traced; })) traced = null;
    renderGrid();
    if (mode === "plan") { renderDay(); renderBelow(); }
    renderTabs();
  }
  function firstDay(plan) { return result && result.days.length ? Math.min(result.days[0].day, plan.start) : plan.start; }
  function dayOf(n) { return result.days.find(function (d) { return d.day === n; }) || null; }

  // ---------- The calendar ----------
  var ROWS = 5;
  function renderGrid(focusDay) {
    var plan = current(), grid = $("grid"), from = mode === "plan" ? firstDay(plan) : Math.max(plan.start, now), sunday = from - M.weekday(from), weeks = Math.floor((plan.test - sunday) / 7) + 1;
    var had = grid.contains(document.activeElement);
    if (dayShown < from) dayShown = from;
    var shownWeek = Math.floor((dayShown - sunday) / 7), pages = weeks > ROWS;
    if (page === null || page > weeks - 1 || focusDay !== undefined) page = 0;
    if (pages) {
      if (page === 0 && shownWeek >= ROWS - 1) page = Math.min(shownWeek, weeks - (ROWS - 1));
    } else page = 0;
    var first = pages ? page : 0, rows = pages ? Math.min(ROWS - 1, weeks - first) : weeks, start = sunday + first * 7;
    $("pager").hidden = !pages;
    $("earlier").disabled = first === 0; $("later").disabled = first + rows >= weeks;
    $("pager").setAttribute("data-weeks", String(weeks));
    $("maptitle").textContent = pages ? t("Your days, {from} to {to}", {from: monthDay(Math.max(from, start)), to: monthDay(Math.min(plan.test, start + rows * 7 - 1))}) : t("Your days");
    clear(grid);
    var names = node("div", "zsa-tsp-weekdays"); names.setAttribute("aria-hidden", "true");
    NAMES[lang()].short.forEach(function (n) { names.appendChild(node("span", "", capital(n))); });
    grid.appendChild(names);
    var lines = svg("svg", {class: "zsa-tsp-trace", "aria-hidden": "true", focusable: "false"});
    grid.appendChild(lines);
    var cells = node("div", "zsa-tsp-cells"), tabStop = dayShown >= start && dayShown < start + rows * 7 ? dayShown : Math.max(from, start);
    for (var d = start; d < start + rows * 7; d++) cells.appendChild(d < from || d > plan.test ? node("span", "zsa-tsp-cell zsa-tsp-cell--none") : cell(d, plan, d === tabStop, d === start));
    grid.appendChild(cells);
    if (had) { var f = cells.querySelector('[data-day="' + (focusDay === undefined ? dayShown : focusDay) + '"]'); if (f) f.focus({preventScroll: true}); }
    trace();
  }
  function picture(el) { el.setAttribute("aria-hidden", "true"); return el; }
  function cell(day, plan, tabStop, isStart) {
    var info = dayOf(day), isTest = day === plan.test, c = M.civil(day), b = button("zsa-tsp-cell", undefined, function () { choose(day); });
    b.setAttribute("data-day", String(day));
    b.tabIndex = tabStop ? 0 : -1;
    b.setAttribute("aria-pressed", String(day === dayShown));
    if (day === now) b.setAttribute("aria-current", "date");
    // The square is a small picture. The hidden line at the end says the same in words: the date, what is on it, and how long.
    b.appendChild(picture(node("span", "zsa-tsp-cellday", c.d === 1 || isStart ? monthDay(day) : String(c.d))));
    var label = capital(longDate(day)) + ". ";
    if (day === now) label += t("Today.") + " ";
    if (isTest) {
      b.classList.add("zsa-tsp-cell--test");
      var flag = node("span", "zsa-tsp-flag"); flag.append(icon("star"), node("span", "", t("Test")));
      b.appendChild(picture(flag));
      label += t("Test day.");
    } else {
      var items = info ? info.items : [], done = items.filter(function (i) { return i.done; }).length, blocks = node("span", "zsa-tsp-blocks");
      if (day < now) b.classList.add("zsa-tsp-cell--past");
      items.slice(0, 6).forEach(function (i) {
        var s = node("span", "zsa-tsp-blk " + (M.UNIT_KINDS[i.kind] ? "zsa-tsp-blk--mix" : i.kind === "l" ? "zsa-tsp-blk--new" : "zsa-tsp-blk--back") + (i.done ? " zsa-tsp-blk--done" : ""));
        s.setAttribute("data-c", colorOf(i.id)); s.setAttribute("data-topic", String(i.id));
        blocks.appendChild(s);
      });
      if (items.length > 6) blocks.appendChild(node("span", "zsa-tsp-more", "+" + (items.length - 6)));
      b.appendChild(picture(blocks));
      if (items.length && done === items.length && day <= now) { b.classList.add("zsa-tsp-cell--done"); b.appendChild(icon("check")); }
      if (!items.length) { b.classList.add("zsa-tsp-cell--off"); label += day < now ? t("Nothing marked done.") : info && info.minutes ? t("Free day.") : t("Day off."); }
      else {
        var sum = items.reduce(function (n, i) { return n + i.minutes; }, 0);
        label += plural(items.length, "1 thing to do, {time}.", "{n} things to do, {time}.", {time: duration(sum)});
        if (done) label += " " + t("{n} done.", {n: done});
        var time = node("span", "zsa-tsp-celltime", t("{m} min", {m: sum}));
        b.appendChild(picture(time));
      }
    }
    b.appendChild(node("span", "zsa-sr-only", label.trim()));
    return b;
  }
  function choose(day, focusTitle) {
    var plan = current();
    dayShown = Math.max(firstDay(plan), Math.min(day, plan.test)); traced = null; opened = undefined;
    renderGrid(dayShown);
    if (mode === "plan") { renderDay(); if (focusTitle) $("daytitle").focus(); }
  }
  $("grid").addEventListener("keydown", function (event) {
    var step = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7}[event.key], plan = current(), from = mode === "plan" ? firstDay(plan) : Math.max(plan.start, now), day = +(event.target.getAttribute("data-day") || dayShown);
    if (event.key === "Home") day = from; else if (event.key === "End") day = plan.test; else if (step === undefined) return; else day += step;
    event.preventDefault();
    if (day < from || day > plan.test) return;
    choose(day);
  });
  function turn(by) {
    var weeks = +$("pager").getAttribute("data-weeks"), plan = current(), from = mode === "plan" ? firstDay(plan) : Math.max(plan.start, now), sunday = from - M.weekday(from);
    var next = Math.max(0, Math.min(weeks - (ROWS - 1), page + by * (ROWS - 1)));
    traced = null; dayShown = Math.max(from, Math.min(plan.test, sunday + next * 7)); page = next;
    renderGrid(); if (mode === "plan") renderDay();
  }
  $("earlier").addEventListener("click", function () { turn(-1); });
  $("later").addEventListener("click", function () { turn(1); });

  // The line of light that joins every visit to one topic. It follows the topic chosen, or the first one on the day shown.
  function traceTopic() {
    if (traced !== null) return traced;
    // A topic marked on a past day may have been taken out of the plan since. It has no line to draw.
    var d = dayOf(dayShown), own = d ? d.items.filter(function (i) { return result.visits[i.id]; }) : [], item = own.find(function (i) { return !i.done; }) || own[0];
    return item ? item.id : null;
  }
  function trace() {
    var id = traceTopic(), lines = $("grid").querySelector(".zsa-tsp-trace"), text = $("pathnote");
    if (!lines) return;
    clear(lines);
    if (id === null) { text.textContent = mode === "setup" && current().topics.length && result.last !== null ? t("Tap a day to see what is on it.") : ""; return; }
    var days = result.visits[id], points = [], box = $("grid").getBoundingClientRect();
    lines.setAttribute("viewBox", "0 0 " + Math.max(1, box.width) + " " + Math.max(1, box.height));
    lines.setAttribute("width", box.width); lines.setAttribute("height", box.height);
    lines.setAttribute("data-c", colorOf(id));
    days.forEach(function (day) {
      var el = $("grid").querySelector('[data-day="' + day + '"]');
      if (!el) return;
      var r = (el.querySelector('[data-topic="' + id + '"]') || el).getBoundingClientRect();
      points.push([r.left - box.left + r.width / 2, r.top - box.top + r.height / 2]);
      el.classList.add("zsa-tsp-cell--lit"); el.setAttribute("data-c", colorOf(id));
    });
    if (points.length > 1) {
      var d = "M" + points[0].map(Math.round).join(" ");
      for (var i = 1; i < points.length; i++) {
        var a = points[i - 1], b = points[i], bend = Math.abs(a[1] - b[1]) < 24 ? 22 : 0;
        d += " Q" + Math.round((a[0] + b[0]) / 2 + (bend ? 0 : 18)) + " " + Math.round((a[1] + b[1]) / 2 + bend) + " " + b.map(Math.round).join(" ");
      }
      lines.append(svg("path", {d: d, class: "zsa-tsp-glow"}), svg("path", {d: d, class: "zsa-tsp-line"}));
    }
    var ahead = days.filter(function (x) { return x > Math.max(now - 1, dayShown); });
    // In Set up, where no list is open, the line also says what the chosen day holds.
    var on = mode === "setup" && dayOf(dayShown), names = on && !(on.items.length === 1 && on.items[0].id === id) ? on.items.map(function (i) { return session(i).title; }) : [];
    if (names.length > 5) names = names.slice(0, 4).concat(t("{n} more", {n: names.length - 4}));
    text.textContent = (names.length ? capital(shortDate(dayShown)) + ": " + listOf(names) + ". " : "") + (ahead.length ? t("{topic} comes back {dates}.", {topic: title(topics[id]), dates: listOf(ahead.slice(0, 5).map(monthDay))})
      : days.length ? t("{topic}: last visit {date}.", {topic: title(topics[id]), date: monthDay(days[days.length - 1])}) : t("{topic} does not fit yet.", {topic: title(topics[id])}));
  }
  if (typeof ResizeObserver === "function") new ResizeObserver(function () { if (result) trace(); }).observe($("grid"));

  // ---------- One day ----------
  var KIND = {l: T("New topic"), p: T("Practice"), q: T("Quiz yourself"), r: T("Quick recall"), x: T("Fix it"), g: T("Whole unit"), a: T("Whole unit"), f: T("Whole unit")};
  // What to do in a session, in one line, and its links with the main one first.
  function session(item) {
    var x = topics[item.id], links = [], how, entry;
    var LESSON = [t("Lesson notes"), "book", x && lessonUrl(x, "lesson")], VIDEO = [lang() === "es" ? t("Video (in English)") : t("Video"), "play", x && lessonUrl(x, "watch")];
    var CHECK = [t("Quick check"), "list", x && lessonUrl(x, "check")], PRACTICE = [t("Practice problems"), "pencil", x && lessonUrl(x, "practice")];
    if (item.kind === "g") {
      entry = units[item.id];
      links.push([t("Study guide"), "list", unitUrl(entry, lang() === "es" ? "Guía de estudio de la Unidad " + entry.unit.n : "Unit " + entry.unit.n + " Study Guide")]);
      if (entry.unit.review) links.push([lang() === "es" ? t("Review video (in English)") : t("Review video"), "play", unitUrl(entry)]);
      return {title: t("{unit} study guide", {unit: unitLabel(entry)}), how: t("Answer from memory, skip what you know, and stop when time is up."), links: links};
    }
    if (item.kind === "a") {
      entry = units[item.id];
      return {title: t("{unit} mixed questions", {unit: unitLabel(entry)}), how: t("Mixing topics is harder and helps more. Read why after each miss."), links: [[t("Mixed practice"), "list", activityUrl(entry.unit.practice)]]};
    }
    if (item.kind === "f") {
      entry = units[item.id];
      return {title: t("{unit} free response", {unit: unitLabel(entry)}), how: t("Write one full answer, then score it with the guide."),
        links: [[t("Free-response set"), "pencil", unitUrl(entry, lang() === "es" ? "Práctica de respuesta libre de la Unidad " + entry.unit.n : "Unit " + entry.unit.n + " FRQ Practice")]]};
    }
    var quiz = x.check ? CHECK : PRACTICE, learn = x.video ? VIDEO : LESSON, plan = current(), shaky = plan.topics.some(function (y) { return y.id === x.id && y.shaky; });
    if (item.kind === "l" && item.minutes <= 10) { how = t("Try the questions right away. Look up only what you miss."); links = [quiz, learn]; }
    else if (item.kind === "l" && shaky) { how = x.video ? t("Watch the video, then try the questions.") : t("Read the notes, then try the questions."); links = [learn, quiz]; }
    else if (item.kind === "l") { how = x.video ? t("Try the questions first. Miss one? Watch that part of the video.") : t("Try the questions first. Miss one? Read that part of the notes."); links = [quiz, learn]; }
    else if (item.kind === "p") { how = t("Do 3 problems with your notes closed, then check your work."); links = [PRACTICE, LESSON]; }
    else if (item.kind === "q") { how = t("Answer from memory. No notes until you finish."); links = [quiz, LESSON]; }
    else if (item.kind === "r") { how = t("Write what you remember in 2 minutes, then compare it with the Big Ideas."); links = [[t("Recall Check"), "bulb", activityUrl("recall-check", lessonUrl(x))], LESSON]; }
    else { how = t("Find the part that tripped you, then try a new question."); links = [learn, quiz]; }
    if (links.indexOf(LESSON) < 0) links.push(LESSON);
    return {title: title(x), how: how, links: links};
  }
  function log(item, day, ok) {
    active().plan.log.push({d: day, k: item.kind, id: item.id, ok: ok, m: item.minutes});
    save();
  }
  function unlog(item, day) {
    var list = active().plan.log;
    for (var i = list.length - 1; i >= 0; i--) if (list[i].d === day && list[i].k === item.kind && list[i].id === item.id) { list.splice(i, 1); break; }
    save();
  }
  function dayTitle(day) { return day === now ? t("Today, {date}", {date: monthDay(day)}) : day === now + 1 ? t("Tomorrow, {date}", {date: monthDay(day)}) : capital(shortDate(day)); }
  function renderDay() {
    var plan = current(), d = dayOf(dayShown), list = $("items"), foot = $("dayfoot"), noteEl = $("daynote"), day = dayShown;
    $("daytitle").textContent = dayTitle(day);
    $("prev").disabled = day <= firstDay(plan); $("next").disabled = day >= plan.test;
    clear(list); clear(foot);
    $("day").removeAttribute("data-finished");
    if (day === plan.test) {
      noteEl.textContent = now === plan.test ? t("Read each question twice. Start with one you know.") : t("Test day. Nothing new today. Eat, breathe, and go.");
      if (now >= plan.test) after(foot);
      return;
    }
    var items = d ? d.items : [], open = items.filter(function (i) { return !i.done; }), sum = items.reduce(function (n, i) { return n + i.minutes; }, 0);
    if (now > plan.test) after(foot);
    if (!items.length) {
      noteEl.textContent = day < now ? t("Nothing marked done on this day. That is OK, it all moved forward.") : d && d.minutes ? t("Nothing due. Take the day, you earned it.") : t("A day off. Rest is part of the plan.");
    } else if (day < now) noteEl.textContent = t("What you did.");
    else if (!open.length && day === now) {
      $("day").setAttribute("data-finished", "");
      noteEl.textContent = plan.test === now + 1 ? t("That is everything. Now sleep. It helps more than one more hour.") : t("Done for today. See you next time.");
    } else noteEl.textContent = duration(sum) + (day === result.last && plan.test - day === 1 ? ". " + t("Keep it light, then get to bed.") : day > now ? ". " + t("Here is what is coming.") : "");
    items.forEach(function (item) { list.appendChild(card(item, day, opened === undefined ? day === now && open[0] === item : opened === keyOf(item))); });
    if (day >= now && day < plan.test) dayTools(foot, d, day);
  }
  function keyOf(item) { return item.kind + item.id; }
  function card(item, day, isOpen) {
    var s = session(item), li = node("li", "zsa-tsp-item"), unitWide = !!M.UNIT_KINDS[item.kind];
    var kind = node("span", "zsa-tsp-kind", t(KIND[item.kind]) + " · " + t("{m} min", {m: item.minutes}));
    li.setAttribute("data-c", colorOf(item.id));
    if (item.done) {
      li.classList.add("zsa-tsp-item--done");
      li.append(node("h4", "", s.title));
      var line = node("p", "zsa-tsp-donemark"); line.append(icon(item.ok ? "check" : "again"), node("span", "", unitWide ? t("Done") : item.ok ? t("Got it") : t("Not yet. It comes back tomorrow.")));
      li.appendChild(line);
      if (day === now) {
        var undo = button("zsa-tsp-link", t("Undo"), function () { unlog(item, day); traced = null; opened = undefined; redraw(); focusNext(); });
        undo.setAttribute("aria-label", t("Undo") + ": " + s.title);
        line.appendChild(undo);
      }
      return li;
    }
    // Each card folds: the title says what is due, and one tap shows how to do it, with the links.
    var head = node("h4", ""), fold = button("zsa-tsp-fold", undefined, function () {
      opened = isOpen ? null : keyOf(item); traced = unitWide || isOpen ? null : item.id;
      renderDay(); renderGrid();
      var again = $("items").querySelector('[data-key="' + keyOf(item) + '"]'); if (again) again.focus({preventScroll: true});
    });
    fold.setAttribute("data-key", keyOf(item));
    fold.setAttribute("aria-expanded", String(isOpen));
    fold.append(kind, node("span", "zsa-tsp-foldtitle", s.title), icon("fold"));
    head.appendChild(fold); li.appendChild(head);
    if (!isOpen) return li;
    li.classList.add("zsa-tsp-item--open");
    li.appendChild(node("p", "zsa-tsp-how", s.how));
    var links = node("div", "zsa-tsp-links");
    s.links.forEach(function (l, i) {
      var a = node("a", i ? "zsa-tsp-golink" : "zsa-tsp-golink zsa-tsp-golink--main");
      a.href = l[2]; a.target = "_blank"; a.rel = "noopener";
      a.append(icon(l[1]), node("span", "", l[0]), node("span", "zsa-sr-only", " " + t("(new tab)")));
      links.appendChild(a);
    });
    li.appendChild(links);
    if (day === now) {
      var row = node("div", "zsa-tsp-marks");
      function mark(cls, text, name, ok) {
        var b = button(cls, undefined, function () {
          log(item, day, ok); traced = unitWide ? null : item.id; opened = undefined;
          redraw();
          var left = dayOf(now).items.filter(function (i) { return !i.done; }).length;
          speak(left ? plural(left, "Marked. 1 thing left today.", "Marked. {n} things left today.") : t("Done for today. See you next time."));
          focusNext();
        });
        b.append(icon(name), node("span", "", text));
        b.setAttribute("aria-label", text + ": " + s.title);
        row.appendChild(b);
      }
      if (unitWide) mark("zsa-tsp-mark zsa-tsp-mark--yes", t("Done"), "check", true);
      else { mark("zsa-tsp-mark zsa-tsp-mark--yes", t("Got it"), "check", true); mark("zsa-tsp-mark zsa-tsp-mark--no", t("Not yet"), "again", false); }
      li.appendChild(row);
    }
    return li;
  }
  // After a session is marked, focus goes to the next one to do, or to the day's title when nothing is left.
  function focusNext() { ($("items").querySelector(".zsa-tsp-item--open .zsa-tsp-golink") || $("daytitle")).focus(); }
  function dayTools(foot, d, day) {
    var plan = current(), cap = d ? d.minutes : 0, time = node("div", "zsa-tsp-stepper");
    function setMinutes(m) { plan.dates[day] = M.clampMinutes(m); save(); traced = null; redraw(); }
    var less = button("zsa-tsp-round", undefined, function () { setMinutes(cap - 15); focusTool("less"); }), more = button("zsa-tsp-round", undefined, function () { setMinutes(cap + 15); focusTool("more"); });
    less.setAttribute("data-tool", "less"); more.setAttribute("data-tool", "more");
    less.setAttribute("aria-label", t("15 minutes less this day")); more.setAttribute("aria-label", t("15 minutes more this day"));
    less.appendChild(node("span", "", "−")); more.appendChild(node("span", "", "+"));
    less.disabled = cap <= 0; more.disabled = cap >= M.MAX_MINUTES;
    time.append(node("span", "zsa-tsp-steplabel", t("Time this day")), less, node("strong", "", cap ? t("{m} min", {m: cap}) : t("Off")), more);
    foot.appendChild(time);
    if (cap) { var off = button("zsa-tsp-chip", t("Take this day off"), function () { setMinutes(0); $("daytitle").focus(); speak(t("Day off. Everything moved to your other days.")); }); foot.appendChild(off); }
    if (day === now && d && d.items.every(function (i) { return i.done; })) {
      var ahead = null;
      result.days.some(function (x) { if (x.day > now) ahead = x.items.find(function (i) { return !d.items.some(function (y) { return y.id === i.id; }); }) || null; return ahead; });
      if (ahead) foot.appendChild(button("zsa-tsp-chip", t("Do one more"), function () { extra(ahead); }));
    }
  }
  function focusTool(name) { var b = $("dayfoot").querySelector('[data-tool="' + name + '"]'); if (b && !b.disabled) b.focus(); else $("daytitle").focus(); }
  // Work ahead: opens tomorrow's first session today. It joins today's list only when it is marked.
  function extra(item) {
    var li = card(item, now, true);
    clear($("dayfoot"));
    $("items").appendChild(li);
    li.querySelector("a").focus();
  }
  function after(foot) {
    foot.appendChild(button("zsa-tsp-chip zsa-tsp-chip--main", t("Plan the next test"), function () { startSetup(null); }));
    foot.appendChild(button("zsa-tsp-chip", t("Keep these topics for the final"), function () {
      var old = active();
      editing = true; draft = M.copy(old.plan, {test: Math.max(now + 14, old.plan.test), dates: {}}); draft.topics = draft.topics.map(function (x) { return {id: x.id, shaky: x.shaky}; });
      openSetup();
    }));
  }
  $("prev").addEventListener("click", function () { choose(dayShown - 1); if ($("prev").disabled) $("daytitle").focus(); speak($("daytitle").textContent); });
  $("next").addEventListener("click", function () { choose(dayShown + 1); if ($("next").disabled) $("daytitle").focus(); speak($("daytitle").textContent); });

  // ---------- Under the stage ----------
  function topicTile(plan, x, list) {
    var s = M.strength(plan, x.id), li = node("li", ""), b = button("zsa-tsp-topictile", undefined, function () {
      traced = x.id; renderGrid(); speak($("pathnote").textContent);
      $("stage").scrollIntoView({block: "nearest"});
    }), lights = node("span", "zsa-tsp-lights");
    b.setAttribute("data-c", colorOf(x.id));
    if (s.good >= 3) b.classList.add("zsa-tsp-topictile--strong");
    for (var i = 0; i < 3; i++) lights.appendChild(node("span", i < s.good ? "zsa-tsp-light zsa-tsp-light--on" : "zsa-tsp-light"));
    lights.setAttribute("aria-hidden", "true");
    b.append(node("span", "zsa-tsp-topicname", title(topics[x.id])), lights);
    var due = dayOf(now) && dayOf(now).items.some(function (i) { return i.id === x.id && !i.done; });
    var next = due ? now : result.visits[x.id].find(function (d) { return d > now; });
    var says = result.missing.indexOf(x.id) >= 0 ? t("Does not fit yet") : s.missed && next !== undefined ? next === now ? t("Back today") : next === now + 1 ? t("Back tomorrow") : t("Back {date}", {date: monthDay(next)}) : s.good >= 3 ? t("Strong") : "";
    if (says) b.appendChild(node("span", "zsa-tsp-topicsays", says));
    b.appendChild(node("span", "zsa-sr-only", t("{n} of 3 lights.", {n: Math.min(3, s.good)})));
    li.appendChild(b); list.appendChild(li);
    return Math.min(3, s.good);
  }
  // Your topics, one fold for each unit. A long list starts folded, except the unit studied today.
  var folds = {};
  function renderBelow() {
    var plan = current(), box = $("tiles"), lit = 0, today = dayOf(now);
    clear(box);
    courses[plan.course].units.forEach(function (u) {
      var mine = plan.topics.filter(function (x) { return topics[x.id].unit.id === u.id; }), good = 0;
      if (!mine.length) return;
      var fold = document.createElement("details"), sum = node("summary"), list = node("ul", "zsa-tsp-tiles");
      mine.forEach(function (x) { good += topicTile(plan, x, list); });
      lit += good;
      sum.append(node("span", "", unitLabel({unit: u, course: courses[plan.course]}) + ": " + title(u)), node("span", "zsa-tsp-unitcount", t("{n} of {total} lights", {n: good, total: mine.length * 3})));
      fold.append(sum, list);
      fold.open = folds[u.id] !== undefined ? folds[u.id] : plan.topics.length <= 24 || !!(today && today.items.some(function (i) { return topics[i.id] && topics[i.id].unit.id === u.id; }));
      sum.addEventListener("click", function () { folds[u.id] = !fold.open; });
      box.appendChild(fold);
    });
    $("count").textContent = t("{n} of {total} lights", {n: lit, total: plan.topics.length * 3});
    if (!$("help").hidden) renderHelp();
  }
  function renderHelp() {
    var plan = active().plan, box = $("options"), options = [];
    function outcome(p) {
      var out = M.build(p, infoFor(p), now);
      return t("{n} of {total} topics fit, {time} in all.", {n: out.covered, total: p.topics.length, time: duration(out.minutes)});
    }
    var more = M.moreTime(plan, now), focus = M.focus(plan), off = M.copy(plan); off.dates[now] = 0;
    if (plan.test > now + 1) options.push([t("Take today off"), off, t("Today is free. Your plan starts again tomorrow.")]);
    options.push([t("Add 15 minutes a day"), more, t("Added 15 minutes a day.")]);
    if (focus.topics.length && focus.topics.length < plan.topics.length) options.push([t("Only what still feels shaky"), focus, t("Now it is only the topics that need work.")]);
    clear(box);
    options.forEach(function (o) {
      var b = button("zsa-tsp-option", undefined, function () {
        var before = active().plan;
        active().plan = o[1]; save(); $("help").hidden = true; $("behind").setAttribute("aria-expanded", "false");
        traced = null; dayShown = now; redraw();
        note([o[2]], [{text: t("Undo"), run: function () { active().plan = before; save(); redraw(); $("stage-title").focus(); }}]);
      });
      b.append(node("strong", "", o[0]), node("span", "", outcome(o[1])));
      box.appendChild(b);
    });
  }
  $("behind").addEventListener("click", function () {
    var box = $("help"), show = box.hidden;
    box.hidden = !show; $("behind").setAttribute("aria-expanded", String(show));
    if (show) { renderHelp(); $("help-title").focus(); }
  });
  $("change").addEventListener("click", function () { editing = true; draft = M.copy(active().plan); draft.topics = draft.topics.map(function (x) { return {id: x.id, shaky: x.shaky}; }); openSetup(); });
  $("delete").addEventListener("click", function () {
    var gone = active();
    note([t("Delete this plan from this device?")], [{text: t("Delete"), primary: true, run: function () {
      state.plans = state.plans.filter(function (p) { return p !== gone; });
      state.active = state.plans.length ? state.plans[0].id : null;
      if (state.plans.length) save(); else store.clear();
      if (state.plans.length) openPlan(); else { startSetup(null); }
      speak(t("Plan deleted."));
      $("stage-title").focus();
    }}]);
    $("note-actions").querySelector("button").focus();
    $("note").scrollIntoView({block: "nearest"});
  });

  // ---------- Keep a copy: link, calendar file, print ----------
  function planUrl(plan) {
    var url = new URL(location.href); url.search = ""; url.hash = "";
    if (lang() === "es") url.searchParams.set("lang", "es");
    return url.href + "#plan=" + M.encode(plan, true);
  }
  $("link").addEventListener("click", function () {
    var text = planUrl(active().plan), b = $("link");
    function shown(ok) {
      if (ok) { b.textContent = t("Link copied"); speak(t("Link copied. Open it on your phone or another computer.")); setTimeout(function () { b.textContent = t("Copy plan link"); }, 2500); return; }
      note([t("Copy this link:")]);
      var field = document.createElement("input"); field.type = "text"; field.readOnly = true; field.value = text; field.className = "zsa-tsp-linkfield"; field.setAttribute("aria-label", t("Plan link"));
      $("note-text").appendChild(field); field.focus(); field.select();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { shown(true); }, function () { shown(false); });
    else shown(false);
  });
  function itemText(item) {
    var s = session(item);
    return {title: (M.UNIT_KINDS[item.kind] ? "" : t(KIND[item.kind]) + ": ") + s.title, how: s.how, url: s.links[0][2], minutes: item.minutes};
  }
  function ahead() { return result.days.filter(function (d) { return d.day >= now && d.items.some(function (i) { return !i.done; }); }); }
  $("ics").addEventListener("click", function () {
    var select = $("time");
    clear(select);
    select.appendChild(new Option(t("Any time (all-day event)"), ""));
    for (var m = 6 * 60; m <= 22 * 60; m += 30) {
      var h = Math.floor(m / 60), min = m % 60 ? "30" : "00";
      select.appendChild(new Option((h % 12 || 12) + ":" + min + (h < 12 ? " a.m." : " p.m."), String(m)));
    }
    $("calendar").showModal();
  });
  $("calendar-close").addEventListener("click", function () { $("calendar").close(); });
  $("calendar").addEventListener("close", function () { $("ics").focus(); });
  $("download").addEventListener("click", function () {
    var plan = active().plan, id = active().id, name = testName(plan), value = $("time").value;
    var events = ahead().map(function (d) {
      var open = d.items.filter(function (i) { return !i.done; }).map(itemText), sum = open.reduce(function (n, i) { return n + i.minutes; }, 0);
      return {day: d.day, uid: id + "-" + d.day, minutes: sum, title: t("Study {test} ({time})", {test: name, time: duration(sum)}),
        text: open.map(function (i) { return i.title + " (" + t("{m} min", {m: i.minutes}) + "). " + i.how + "\n" + i.url; }).join("\n\n")};
    });
    events.push({day: plan.test, uid: id + "-test", minutes: 0, title: t("Test: {test}", {test: name}), text: t("Read each question twice. Start with one you know.")});
    var stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
    var url = URL.createObjectURL(new Blob([M.calendar(t("Study plan: {test}", {test: name}), events, value === "" ? null : +value, stamp)], {type: "text/calendar;charset=utf-8"}));
    var a = node("a"); a.href = url; a.download = "study-plan.ics"; a.hidden = true;
    root.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    $("calendar").close();
    speak(t("Calendar file downloaded."));
  });
  function fillPrint() {
    var plan = current(), box = $("printout"), table = node("table"), head = node("tr"), body = node("tbody");
    clear(box);
    if (mode !== "plan") return;
    box.append(node("h2", "", testName(plan)), node("p", "", t("Test day: {date}", {date: longDate(plan.test)})));
    [t("Day"), t("What to do"), t("Done")].forEach(function (x) { head.appendChild(node("th", "", x)); });
    table.appendChild(node("thead")).appendChild(head);
    ahead().forEach(function (d) {
      d.items.filter(function (i) { return !i.done; }).forEach(function (i, n) {
        var x = itemText(i), row = node("tr", n ? "" : "zsa-tsp-newday"), what = node("td");
        what.append(node("strong", "", x.title + " (" + t("{m} min", {m: x.minutes}) + ")"), node("span", "", " " + x.how));
        row.append(node("td", "", n ? "" : capital(shortDate(d.day))), what, node("td", "zsa-tsp-box"));
        body.appendChild(row);
      });
    });
    table.appendChild(body); box.appendChild(table);
    box.appendChild(node("p", "", t("Made with the Test Study Planner at activities.zornscience.org. CC BY-NC-SA 4.0")));
  }
  $("print").addEventListener("click", function () { fillPrint(); window.print(); });
  window.addEventListener("beforeprint", fillPrint);

  // ---------- Moving between the two views ----------
  function renderTabs() {
    var box = $("tabs");
    clear(box);
    box.hidden = mode === "setup" || !state.plans.length;
    $("tagline").hidden = !box.hidden;
    if (box.hidden) return;
    state.plans.forEach(function (p) {
      var b = button("zsa-tsp-tab", undefined, function () { state.active = p.id; save(); openPlan(); $("tabs").querySelector('[aria-pressed="true"]').focus(); });
      b.append(node("span", "", testName(p.plan)), node("span", "zsa-tsp-tabdate", monthDay(p.plan.test)));
      b.setAttribute("aria-pressed", String(p.id === state.active));
      box.appendChild(b);
    });
    if (state.plans.length < M.MAX_PLANS) box.appendChild(button("zsa-tsp-tab zsa-tsp-tab--new", t("New test"), function () { startSetup(null); }));
  }
  function openSetup(quiet) {
    mode = "setup"; traced = null; dayShown = now; page = 0; openUnits = {};
    if (draft.test < now) draft.test = now + 14;
    $("help").hidden = true; $("behind").setAttribute("aria-expanded", "false");
    hideNote(); renderSetup(); redraw();
    if (!quiet) { window.scrollTo(0, 0); $("setup-title").focus({preventScroll: true}); }   // the first load leaves the focus alone
  }
  function startSetup(base, quiet) { editing = false; draft = base || newDraft(active() ? active().plan.course : "chem"); openSetup(quiet); }
  function openPlan() {
    var p = active();
    mode = "plan"; editing = false; traced = null; dayShown = Math.min(now, p.plan.test); page = 0;
    var moved = M.skipped(p.plan, infoFor(p.plan), p.opened, now);
    p.opened = now;
    redraw();
    if (moved && p.plan.test > now) note([t("Welcome back."), plural(moved, "I moved 1 thing into the days you have left. You are still on track to do your best.", "I moved {n} things into the days you have left. You are still on track to do your best.")]);
    else hideNote();
    save();   // last, so a browser that cannot save says so
  }
  // Starts the plan in Set up. With no room for one more, the student picks the plan it takes the place of.
  function begin(replaced) {
    var plan = M.check(draft);
    if (editing && active()) active().plan = plan;
    else {
      if (state.plans.length >= M.MAX_PLANS && !replaced) {
        note([t("You have {n} plans, and this page has no room for more. Pick one to replace, or tap Not now.", {n: state.plans.length})], state.plans.map(function (p) {
          return {text: t("Replace {test}, {date}", {test: testName(p.plan), date: monthDay(p.plan.test)}), run: function () { begin(p); }};
        }));
        $("note-actions").lastElementChild.focus();
        $("note").scrollIntoView({block: "nearest"});
        return;
      }
      plan.start = now;
      state.keep = state.plans.length ? state.keep : $("save").checked;
      state.plans = state.plans.filter(function (p) { return p !== replaced; });
      var id = "p" + now.toString(36), n = 1;
      while (state.plans.some(function (p) { return p.id === id + n; })) n++;
      state.plans.push({id: id + n, plan: plan, opened: now}); state.active = id + n;
    }
    openPlan();
    window.scrollTo(0, 0); $("stage-title").focus();
    speak(t("Your plan is ready."));
  }
  $("go").addEventListener("click", function () { begin(); });
  $("cancel").addEventListener("click", function () { if (active()) { openPlan(); $("stage-title").focus(); } });

  // The day can change while the page is open (a laptop left on overnight).
  function tick() {
    var day = M.today(new Date());
    if (day === now) return;
    now = day;
    if (mode === "plan" && active()) openPlan(); else { if (draft.test <= now) draft.test = now + 7; draft.start = editing ? draft.start : now; renderSetup(); redraw(); }
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
  setInterval(tick, 60000);

  // ---------- Language switch in place ----------
  if (i18n) i18n.onChange = function () {
    staticText.forEach(function (p) { var trimmed = p[1].trim(); p[0].textContent = p[1].replace(trimmed, t(trimmed)); });
    staticAttrs.forEach(function (p) { p[0].setAttribute(p[1], t(p[2])); });
    root.querySelectorAll("a[href]").forEach(function (a) { if (!a.closest(".zsa-languages, .zsa-tsp-items") && !a.getAttribute("href").startsWith("#")) a.href = i18n.url(a.href); });
    hideNote();
    if (mode === "setup") renderSetup();
    redraw();
  };

  // ---------- Address: #plan= is a plan link; ?from= links back to a lesson; ?unit=, ?course= and ?test= fill in the setup ----------
  (function () {
    var query = new URLSearchParams(location.search), linked = /^#plan=(.+)$/.exec(location.hash), back = $("back"), from = query.get("from");
    try {
      var u = new URL(from);
      if (u.protocol === "https:" && u.hostname === "zornscience.org" && !u.port && !u.username && !u.password) { back.href = u.href; back.hidden = root.classList.contains("zsa--embedded"); }
    } catch (err) { /* no lesson address */ }
    $("stage-title").tabIndex = -1; $("setup-title").tabIndex = -1;
    load();
    if (linked) {
      history.replaceState(null, "", location.pathname + location.search);   // the plan does not stay in the address or the history
      var plan = known(M.decode(linked[1]));
      if (plan) {
        if (!plan.log.length && plan.test > now) plan.start = now;
        startSetup(plan, true);
        note([t("This is a plan someone made with this tool. Look it over, change anything, then start it.")]);
        return;
      }
      if (active()) openPlan(); else startSetup(null, true);
      note([t("That plan link is not complete. Ask for it again, or make a new plan here.")]);
      return;
    }
    var unit = units[query.get("unit")], course = courses[query.get("course")], test = M.fromIso(query.get("test"));
    if (test !== null && (test <= now || test > now + M.MAX_DAYS)) test = null;
    if (unit || course) startSetup(newDraft(unit ? unit.course.id : course.id, unit ? unit.unit.id : null, test), true);
    else if (active()) openPlan();
    else startSetup(null, true);
  }());
}());
