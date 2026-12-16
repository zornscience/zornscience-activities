// Deadline Decoder: pick the kind of college deadline (Early Action, Restrictive Early Action, Early Decision, Early
// Decision II, Regular Decision, rolling admission or a priority deadline), type the dates you know, and see whether it is
// binding and a plan of what to do by when, sorted by date. Nothing is stored, sent or put in the address: the dates live
// only in this page's memory. The model comes from model.js and the words from copy.js through one-use events. Today's
// date is read from the clock here (never in the model) and can be changed.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="deadline-decoder"]');
  if (!root) return;
  function ask(name) {
    var value;
    root.dispatchEvent(new CustomEvent(name, {detail: {receive: function (v) { value = v; }}}));
    return value;
  }
  var model = ask("zsa:request-model"), copy = ask("zsa:request-copy"), i18n = ask("zsa:request-i18n");
  if (!model || !copy) return;

  // The English text of the static markup, kept so the page can switch language in place without reloading
  // (a reload would clear everything the student typed).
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
  function lang() { return i18n && i18n.lang === "es" ? "es" : "en"; }
  function $(id) { return root.querySelector("#zsa-dd-" + id); }
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function fmt(date) { return model.formatDate(date, lang()); }

  var TYPE_NAME = {ea: "Early Action", rea: "Restrictive Early Action", ed: "Early Decision", ed2: "Early Decision II",
    regular: "Regular Decision", rolling: "Rolling admission", priority: "Priority deadline"};
  var KIND_NAME = {binding: "Binding", nonbinding: "Not binding", limited: "Not binding, with limits"};
  var KIND_NOTE = {binding: "You must enroll if you are admitted.", nonbinding: "You can say no.",
    limited: "You can say no, but it limits other early applications."};
  var MEANING = {
    ea: "You apply early and hear back early. You do not have to enroll, and you can still apply to other colleges.",
    rea: "You apply early and do not have to enroll, but the college limits you from applying early to other colleges.",
    ed: "If the college admits you, you promise to enroll and to withdraw your other applications. Apply only if this is your clear first choice.",
    ed2: "A binding promise, like Early Decision, with a later deadline. Apply only if this is your clear first choice.",
    regular: "You apply by the deadline, hear back in the spring, and choose after you see every offer.",
    rolling: "The college reads applications as they arrive and answers within weeks. There may be no single deadline.",
    priority: "Applying by this date gives you the best chance at admission to a program, scholarships, honors or housing. Applying later may still be allowed."
  };
  var WATCH = {
    ea: ["You do not have to say yes until the reply deadline. Many colleges use May 1.",
      "An early deadline means your application, recommendations and test scores (if the college wants them) must be ready sooner."],
    rea: ["Read the college's own rules about applying early to other colleges. They differ from college to college.",
      "You can still say no. Compare your offers before the reply deadline."],
    ed: ["Use the college's Net Price Calculator and talk with your family first. Wait for the aid award, and ask the college how its release procedure works if the aid is not enough.",
      "You can apply Early Decision to only one college. Your counselor and a parent usually sign the agreement, so read your own college agreement before you sign. Do not count on being released."],
    ed2: ["If you are admitted, you must enroll and withdraw your other applications.",
      "Use the college's Net Price Calculator and talk with your family first. Wait for the aid award, and ask the college how its release procedure works if the aid is not enough. Do not count on being released."],
    regular: ["You usually have until the reply deadline to decide. Many colleges use May 1.",
      "Financial aid and scholarship deadlines can come before the application deadline. Check both."],
    rolling: ["Apply early. Seats, scholarships and housing can run out.",
      "Ask the college for the reply deadline. It can be different from May 1."],
    priority: ["Ask the college what the priority date covers: admission, scholarships, financial aid or housing.",
      "Missing it often does not close the door, but some money may be gone."]
  };
  var LABEL = {
    name: "College name", type: "Kind of deadline",
    apply: {regular: "Application deadline", ea: "Application deadline", rea: "Application deadline", ed: "Application deadline",
      ed2: "Application deadline", rolling: "Last day to apply (if the college sets one)",
      priority: "Priority deadline (apply by this date for the best chance)"},
    aid: "Financial aid priority deadline (FAFSA and the college's aid forms)",
    hear: "Date the college sends its decision",
    reply: {binding: "Deadline to confirm and pay the deposit", other: "Reply deadline (when you must say yes or no)"}
  };
  var HINT = {apply: "Leave blank if the college has no fixed date.", aid: "Optional. Check the college's financial aid page.",
    hear: "Optional. Leave blank if you do not know it.", reply: "Optional. Leave blank if you do not know it."};
  var DATE_ERROR = {invalid: "Type a date like 2026-11-01.", range: "Use a year from 2000 to 2100."};
  var STEP_TEXT = {
    check: "Check the price and talk with your family. This choice is binding.",
    prep: "Ask your counselor to send your transcript and ask for your recommendation letters.",
    apply: "Submit your application.",
    applyPriority: "Submit your application by the priority date.",
    applyRolling: "Submit your application. The sooner the better.",
    aid: "Submit the FAFSA and the college's aid forms.",
    hear: "The college sends its decision.",
    afford: "Compare the aid award with your net price before you reply. If it is not enough, ask how the college's release procedure works and read your own college agreement.",
    replyBinding: "Confirm that you will enroll, pay the deposit and withdraw your other applications.",
    reply: "Tell the college yes or no. Pay the deposit at the college you choose."
  };

  // ---------- State: only in memory ----------
  var entries = [], nextId = 1, today = "", todayRaw = "", undoState = null;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function clockToday() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function prepare(list) { list.forEach(function (e) { if (!e.id) e.id = nextId++; }); return list; }
  function loadExample() { entries = prepare(model.example(today || clockToday(), t)); }
  function copyState() { return {entries: JSON.parse(JSON.stringify(entries))}; }
  todayRaw = clockToday();
  today = model.parseDate(todayRaw).value || "";
  loadExample();

  function exampleStrings() { return model.example(today || clockToday()).map(function (e) { return e.name; }); }
  function displayName(e, i) { return e.name.trim() || t("College {n}", {n: i + 1}); }
  function kindOf(e) { return model.TYPES[e.type].kind; }
  function applyLabel(e) { return t(LABEL.apply[e.type]); }
  function replyLabel(e) { return t(kindOf(e) === "binding" ? LABEL.reply.binding : LABEL.reply.other); }
  function fieldLabel(e, f) {
    if (f === "apply") return applyLabel(e);
    if (f === "reply") return replyLabel(e);
    return t(LABEL[f]);
  }
  function joinAnd(items) {
    if (items.length < 2) return items.join("");
    return items.slice(0, -1).join(", ") + t(" and ") + items[items.length - 1];
  }
  function whenText(days) {
    var w = model.when(days);
    if (!w) return "";
    if (w.key === "in") return t("in {n} days", {n: w.n});
    if (w.key === "ago") return t("{n} days ago", {n: w.n});
    return t(w.key);
  }
  function stepText(step, e) {
    if (step.key === "apply") return t(e.type === "priority" ? STEP_TEXT.applyPriority : e.type === "rolling" ? STEP_TEXT.applyRolling : STEP_TEXT.apply);
    if (step.key === "reply") return t(kindOf(e) === "binding" ? STEP_TEXT.replyBinding : STEP_TEXT.reply);
    return t(STEP_TEXT[step.key]);
  }

  // ---------- Address: ?from= back link to a zornscience.org page; nothing else is read or written ----------
  (function () {
    var raw = new URLSearchParams(window.location.search).get("from"), back = $("back");
    if (!raw || !back) return;
    try {
      var u = new URL(raw);
      if (u.protocol !== "https:" || u.hostname !== "zornscience.org" || u.port || u.username || u.password) return;
      back.href = u.href;
      if (!root.classList.contains("zsa--embedded")) back.hidden = false;
    } catch (err) { /* not a URL */ }
  }());

  var live = $("live"), cardsEl = $("cards");
  function speak(text) {
    live.textContent = "";
    setTimeout(function () { live.textContent = text; }, 50);
  }

  // ---------- Entry cards (built once, then only their results change, so typing keeps its focus) ----------
  function fieldBox(cls) { return node("div", "zsa-dd-field" + (cls ? " " + cls : "")); }
  function buildCard(e, i) {
    var li = node("li", "zsa-dd-card"), id = "zsa-dd-e" + e.id;
    li.setAttribute("data-id", e.id);
    li.appendChild(node("h3", "zsa-dd-card-title"));
    var grid = node("div", "zsa-dd-grid");
    var nameBox = fieldBox("zsa-dd-name"), nameLabel = node("label", "", t(LABEL.name)), name = node("input");
    nameLabel.setAttribute("for", id + "-name");
    name.id = id + "-name"; name.type = "text"; name.maxLength = 80; name.value = e.name; name.autocomplete = "off"; name.spellcheck = false;
    name.setAttribute("data-field", "name");
    nameBox.appendChild(nameLabel); nameBox.appendChild(name);
    var typeBox = fieldBox("zsa-dd-type"), typeLabel = node("label", "", t(LABEL.type)), select = node("select");
    typeLabel.setAttribute("for", id + "-type");
    select.id = id + "-type"; select.setAttribute("data-field", "type");
    model.TYPE_LIST.forEach(function (type) {
      var o = node("option", "", t(TYPE_NAME[type])); o.value = type; if (type === e.type) o.selected = true; select.appendChild(o);
    });
    typeBox.appendChild(typeLabel); typeBox.appendChild(select);
    grid.appendChild(nameBox); grid.appendChild(typeBox);
    model.FIELDS.forEach(function (f) {
      var box = fieldBox(), label = node("label", ""), input = node("input"), hint = node("p", "zsa-dd-hint", t(HINT[f])), err = node("p", "zsa-dd-error");
      label.setAttribute("for", id + "-" + f);
      label.setAttribute("data-label", f);
      input.id = id + "-" + f; input.type = "date"; input.value = e.dates[f] || ""; input.setAttribute("data-field", f);
      hint.id = id + "-" + f + "-hint"; err.id = id + "-" + f + "-error"; err.hidden = true;
      input.setAttribute("aria-describedby", hint.id);
      box.appendChild(label); box.appendChild(input); box.appendChild(hint); box.appendChild(err);
      grid.appendChild(box);
    });
    li.appendChild(grid);
    li.appendChild(node("div", "zsa-dd-result"));
    var remove = node("button", "zsa-btn zsa-dd-remove");
    remove.type = "button"; remove.setAttribute("data-remove", e.id);
    li.appendChild(remove);
    return li;
  }
  function renderCards() {
    clear(cardsEl);
    entries.forEach(function (e, i) { cardsEl.appendChild(buildCard(e, i)); });
    $("add").disabled = entries.length >= model.MAX_ENTRIES;
    $("limit").hidden = entries.length < model.MAX_ENTRIES;
    refreshCards();
  }
  // Names, labels and results that depend on what is typed.
  function refreshCards() {
    var s = model.summary(entries, today);
    entries.forEach(function (e, i) {
      var li = cardsEl.children[i];
      if (!li) return;
      li.querySelector(".zsa-dd-card-title").textContent = displayName(e, i);
      model.FIELDS.forEach(function (f) { li.querySelector('[data-label="' + f + '"]').textContent = fieldLabel(e, f); });
      var rm = li.querySelector(".zsa-dd-remove");
      rm.textContent = t("Remove");
      rm.setAttribute("aria-label", t("Remove {name}", {name: displayName(e, i)}));
      var plan = s.plans[i];
      model.FIELDS.forEach(function (f) {
        var err = li.querySelector("#zsa-dd-e" + e.id + "-" + f + "-error"), input = li.querySelector("#zsa-dd-e" + e.id + "-" + f);
        var bad = plan.incomplete.filter(function (b) { return b.field === f; })[0];
        err.hidden = !bad;
        if (bad) { err.textContent = t(DATE_ERROR[bad.error]); input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", input.id + "-hint " + err.id); }
        else { input.removeAttribute("aria-invalid"); input.setAttribute("aria-describedby", input.id + "-hint"); }
      });
      renderResult(li.querySelector(".zsa-dd-result"), e, i, plan);
    });
  }
  function typeBlock(type) {
    var kind = model.TYPES[type].kind, box = node("div", "zsa-dd-meaning");
    var head = node("p", "zsa-dd-kindline");
    head.appendChild(node("span", "zsa-dd-badge zsa-dd-badge--" + kind, t(KIND_NAME[kind])));
    head.appendChild(node("span", "zsa-dd-kindnote", t(KIND_NOTE[kind])));
    box.appendChild(head);
    box.appendChild(node("p", "", t(MEANING[type])));
    var ul = node("ul", "zsa-dd-watch");
    WATCH[type].forEach(function (w) { ul.appendChild(node("li", "", t(w))); });
    box.appendChild(ul);
    return box;
  }
  function warningText(w, e, i) {
    var name = displayName(e, i);
    var text = {"hear-before-apply": "{name}: the decision date is before the application deadline. Check both dates.",
      "reply-before-hear": "{name}: the reply deadline is before the date the college sends its decision. Check both dates.",
      "reply-before-apply": "{name}: the reply deadline is before the application deadline. Check both dates.",
      "apply-passed": "{name}: the application deadline has passed. Ask the college if it is still accepting applications or has a later round."}[w.code];
    return t(text, {name: name});
  }
  function renderResult(el, e, i, plan) {
    clear(el);
    el.appendChild(typeBlock(e.type));
    plan.warnings.forEach(function (w) {
      var p = node("p", "zsa-dd-warn");
      p.appendChild(node("strong", "", t("Check this:") + " "));
      p.appendChild(document.createTextNode(warningText(w, e, i)));
      el.appendChild(p);
    });
  }

  // ---------- Plan: lead sentence, cross-college notes and the timeline ----------
  function leadText(s) {
    if (!s.hasDates) return t("Type the dates you know to see your plan.");
    if (!today) return t("Type today's date to see how many days are left.");
    if (s.allPassed) return t("Every date you typed has passed.");
    var n = s.next, e = entries[n.entry];
    return t("Next deadline: {name}. {action} on {date} ({when}).", {name: displayName(e, n.entry), action: stepText(n, e).replace(/\.$/, ""), date: fmt(n.date), when: whenText(n.days)});
  }
  function crossText(c) {
    var names = joinAnd(c.entries.map(function (i) { return displayName(entries[i], i); }));
    var text = {"two-ed": "You chose Early Decision for more than one college ({names}). It is binding, so you can apply Early Decision to only one college.",
      "two-ed2": "You chose Early Decision II for more than one college ({names}). It is binding, so you can use it for only one college.",
      "ed-ed2": "You chose Early Decision and Early Decision II ({names}). Early Decision II is a second chance. Use it only if you are not admitted in the first round.",
      "rea-conflict": "Restrictive Early Action usually limits early applications to other colleges. Check the rules for {names}."}[c.code];
    return t(text, {names: names});
  }
  var lastLead = "";
  function update(speakNow) {
    var s = model.summary(entries, today);
    lastLead = leadText(s);
    $("lead").textContent = lastLead;
    var notes = $("notes");
    clear(notes);
    s.cross.forEach(function (c) { notes.appendChild(node("li", "zsa-panel zsa-dd-insight", crossText(c))); });
    notes.hidden = !s.cross.length;
    var list = $("timeline");
    clear(list);
    s.timeline.forEach(function (step) {
      var e = entries[step.entry], li = node("li", "zsa-dd-step" + (step.days !== null && step.days < 0 ? " is-past" : "") + (step.suggested ? " is-suggested" : ""));
      var when = node("p", "zsa-dd-when");
      var time = node("time", "zsa-dd-date", fmt(step.date));
      time.setAttribute("datetime", step.date);
      when.appendChild(time);
      if (step.days !== null) when.appendChild(node("span", "zsa-dd-away", whenText(step.days)));
      if (step.suggested) when.appendChild(node("span", "zsa-dd-tag", t("Suggested")));
      li.appendChild(when);
      li.appendChild(node("p", "zsa-dd-who", displayName(e, step.entry) + " (" + t(TYPE_NAME[e.type]) + ")"));
      li.appendChild(node("p", "zsa-dd-what", stepText(step, e)));
      list.appendChild(li);
    });
    if (!s.timeline.length) list.appendChild(node("li", "zsa-dd-empty", t("Your plan will appear here when you type a date.")));
    refreshCards();
    if (speakNow) speak(lastLead);
  }

  // ---------- Guide: what each kind means ----------
  function renderGuide() {
    var host = $("guide-list");
    clear(host);
    model.TYPE_LIST.forEach(function (type) {
      var d = node("details", "zsa-dd-kind"), sum = node("summary"), kind = model.TYPES[type].kind;
      sum.appendChild(node("span", "zsa-dd-kind-name", t(TYPE_NAME[type])));
      sum.appendChild(node("span", "zsa-dd-badge zsa-dd-badge--" + kind, t(KIND_NAME[kind])));
      d.appendChild(sum);
      d.appendChild(typeBlock(type));
      host.appendChild(d);
    });
  }

  // ---------- Events ----------
  function find(target) {
    var li = target.closest("li.zsa-dd-card");
    if (!li) return null;
    var id = li.getAttribute("data-id"), i = entries.findIndex(function (e) { return String(e.id) === id; });
    return i < 0 ? null : {li: li, i: i};
  }
  cardsEl.addEventListener("input", function (event) {
    var f = event.target.getAttribute("data-field"), hit = find(event.target);
    if (!hit || !f) return;
    var e = entries[hit.i];
    if (f === "name") e.name = event.target.value;
    else if (f === "type") e.type = event.target.value;
    else e.dates[f] = event.target.value;
    update(false);
  });
  cardsEl.addEventListener("change", function (event) {
    if (event.target.getAttribute("data-field")) { update(false); speak(lastLead); }
  });
  cardsEl.addEventListener("click", function (event) {
    var button = event.target.closest("[data-remove]");
    if (!button) return;
    var hit = find(button);
    if (!hit) return;
    var name = displayName(entries[hit.i], hit.i);
    remember(t("Removed {name}.", {name: name}));
    entries.splice(hit.i, 1);
    if (!entries.length) entries.push(prepare([model.blank()])[0]);
    renderCards(); update(true);
    $("add").focus();
  });
  var todayInput = $("today"), todayError = $("today-error");
  todayInput.value = todayRaw;
  function readToday() {
    todayRaw = todayInput.value;
    var r = model.parseDate(todayRaw);
    today = r.value || "";
    todayError.hidden = !r.error;
    if (r.error) { todayError.textContent = t(DATE_ERROR[r.error]); todayInput.setAttribute("aria-invalid", "true"); todayInput.setAttribute("aria-describedby", "zsa-dd-today-hint zsa-dd-today-error"); }
    else { todayInput.removeAttribute("aria-invalid"); todayInput.setAttribute("aria-describedby", "zsa-dd-today-hint"); }
  }
  todayInput.addEventListener("input", function () { readToday(); update(false); });
  todayInput.addEventListener("change", function () { readToday(); update(true); });

  function remember(message) {
    undoState = copyState();
    $("undo-text").textContent = message;
    $("undo").hidden = false;
  }
  $("undo-button").addEventListener("click", function () {
    if (!undoState) return;
    entries = undoState.entries; undoState = null;
    $("undo").hidden = true;
    renderCards(); update(true);
    $("add").focus();
  });
  $("add").addEventListener("click", function () {
    if (entries.length >= model.MAX_ENTRIES) return;
    entries.push(prepare([model.blank()])[0]);
    renderCards(); update(false);
    var last = cardsEl.lastElementChild;
    if (last) last.querySelector("input").focus();
  });
  $("reset").addEventListener("click", function () {
    remember(t("Reset to the example."));
    loadExample(); renderCards(); update(true);
  });
  $("blank").addEventListener("click", function () {
    remember(t("Cleared all colleges."));
    entries = prepare([model.blank()]); renderCards(); update(true);
  });

  // ---------- Language switch in place ----------
  if (i18n) {
    i18n.onChange = function () {
      staticText.forEach(function (p) {
        var text = p[1], trimmed = text.trim();
        p[0].textContent = text.replace(trimmed, t(trimmed));
      });
      staticAttrs.forEach(function (p) { p[0].setAttribute(p[1], t(p[2])); });
      // Untouched example names follow the language.
      var english = exampleStrings();
      function swap(text) {
        for (var k = 0; k < english.length; k++) {
          var en = english[k], es = copy.es[en];
          if (text === en || text === es) return t(en);
        }
        return text;
      }
      entries.forEach(function (e) { e.name = swap(e.name); });
      root.querySelectorAll("a[href]").forEach(function (a) {
        if (!a.closest(".zsa-languages") && !a.getAttribute("href").startsWith("#")) a.href = i18n.url(a.href);
      });
      var share = root.querySelector("#zsa-header-share-url");
      if (share) share.value = i18n.url("https://activities.zornscience.org/deadline-decoder/");
      renderCards(); renderGuide(); readToday(); update(false);
    };
  }

  renderCards();
  renderGuide();
  update(false);
}());
