// Sticker Price vs Your Price: compare up to four colleges' yearly costs, gift aid (grants and scholarships, each
// renewable or one-time), net price, the share of the sticker price that gift aid covers and a four-year estimate.
// Loans and work-study are entered too but kept out of the net price and shown in their own section. One college is
// edited at a time (tabs); the comparison cards show all of them side by side. Nothing is stored, sent or put in the
// address: the numbers live only in this page's memory. The model comes from model.js and the words from copy.js
// through one-use events.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="sticker-price-vs-your-price"]');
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
  function $(id) { return root.querySelector("#zsa-spy-" + id); }
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  var SVG = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, cls) {
    var el = document.createElementNS(SVG, tag);
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (cls) el.setAttribute("class", cls);
    return el;
  }
  var money = model.money;

  var COST_LABEL = {tuition: "Tuition", fees: "Fees", housing: "Housing", food: "Food", books: "Books and supplies",
    transport: "Transportation", personal: "Personal expenses"};
  var GROUP_LABEL = {federal: "Federal grants", state: "State grants", institutional: "From the college", outside: "Outside scholarships"};
  var GROUP_HINT = {
    federal: "Such as the Federal Pell Grant.",
    state: "Such as the Illinois MAP grant. A state grant usually pays only at colleges in that state.",
    institutional: "Grants and scholarships the college itself gives you.",
    outside: "Scholarships from a group outside the college, such as a local foundation, club or employer."
  };
  var OTHER_LABEL = {federalLoans: "Federal student loans", otherLoans: "Parent PLUS or private loans", workStudy: "Work-study"};
  var ERROR = {invalid: "Type a dollar amount, like 12,500.", negative: "Amounts cannot be negative.",
    large: "That is more than $1,000,000. Check the amount."};
  var RATE_ERROR = {invalid: "Type a percent, like 3.", large: "Use a number from 0 to 15."};
  // Real colleges' published costs (model.PUBLISHED): who the college priced, and what its page shows about the numbers.
  var WHO = {"district-family": "For an in-district student living with family.", "resident-campus": "For an Illinois resident living on campus."};
  var NOTE = {
    perCredit: "Tuition and fees are worked out from the college's rates per credit hour, for 30 credit hours a year.",
    housingFood: "The college gives housing and food as one amount, so it is all under Housing and Food is $0.",
    otherInPersonal: "The college counts transportation in its other expenses, so Personal expenses includes it and Transportation is $0.",
    programs: "Some programs, such as engineering or nursing, cost more."
  };
  var MONTHS = {en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]};
  // "2026-12-11" as December 11, 2026 or 11 de diciembre de 2026.
  function dateText(iso) {
    var p = iso.split("-"), month = MONTHS[lang()][Number(p[1]) - 1], day = Number(p[2]);
    return lang() === "es" ? day + " de " + month + " de " + p[0] : month + " " + day + ", " + p[0];
  }

  // ---------- State: only in memory ----------
  // rate is the last yearly increase that could be read; while rateRaw holds text that cannot be read, the four-year
  // outputs are left out (the model gets null) instead of using a rate the student did not type.
  var colleges = [], current = 0, rate = model.DEFAULT_RATE, rateRaw = null, nextAid = 1, undoState = null;
  function usedRate() { return rateRaw !== null ? null : rate; }
  // Field text that could not be read, so it is shown again (with its message) after switching tabs.
  function prepare(list) {
    list.forEach(function (c) {
      c.raw = c.raw || {};
      c.aid.forEach(function (a) { if (!a.id) a.id = nextAid++; });
    });
    return list;
  }
  function copyState() {
    return {colleges: JSON.parse(JSON.stringify(colleges)), current: current, rate: rate, rateRaw: rateRaw};
  }
  function loadExample() { colleges = prepare(model.example(t)); current = 0; }
  loadExample();

  // Example names and award labels in the other language, so an untouched example follows a language switch.
  function exampleStrings() {
    var list = [];
    model.example().forEach(function (c) { list.push(c.name); c.aid.forEach(function (a) { list.push(a.label); }); });
    return list;
  }

  function displayName(i) { return colleges[i].name.trim() || t("College {n}", {n: i + 1}); }
  // The visible name of a money field, for the messages that say which amount to fix: "Tuition", or
  // "Federal grants, award 1" for an award's amount.
  function fieldName(c, key) {
    var parts = key.split("-");
    if (parts[0] === "cost") return t(COST_LABEL[parts[1]]);
    if (parts[0] === "other") return t(OTHER_LABEL[parts[1]]);
    var a = c.aid.filter(function (x) { return String(x.id) === parts[1]; })[0];
    if (!a) return "";
    var n = c.aid.filter(function (x) { return x.group === a.group; }).indexOf(a) + 1;
    return t("{group}, award {n}", {group: t(GROUP_LABEL[a.group]), n: n});
  }
  function joinAnd(items) {
    if (items.length < 2) return items.join("");
    return items.slice(0, -1).join(", ") + t(" and ") + items[items.length - 1];
  }
  function fieldNames(i, keys) { return joinAnd(keys.map(function (k) { return fieldName(colleges[i], k); })); }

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

  // ---------- Tabs ----------
  var tabs = $("tabs"), panel = $("panel"), addButton = $("add"), live = $("live");
  function renderTabs() {
    clear(tabs);
    colleges.forEach(function (c, i) {
      var tab = node("button", "zsa-spy-tab", displayName(i));
      tab.type = "button";
      tab.id = "zsa-spy-tab-" + i;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", i === current ? "true" : "false");
      tab.setAttribute("aria-controls", "zsa-spy-panel");
      tab.tabIndex = i === current ? 0 : -1;
      tab.addEventListener("click", function () { select(i, false); });
      tabs.appendChild(tab);
    });
    panel.setAttribute("aria-labelledby", "zsa-spy-tab-" + current);
    var full = colleges.length >= model.MAX_COLLEGES;
    addButton.disabled = full;
    $("limit").hidden = !full;
  }
  tabs.addEventListener("keydown", function (e) {
    var keys = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1};
    var n = colleges.length, to = null;
    if (keys[e.key]) to = (current + keys[e.key] + n) % n;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = n - 1;
    if (to === null) return;
    e.preventDefault();
    select(to, true);
  });
  function select(i, focusTab) {
    current = i;
    renderTabs();
    renderPanel();
    if (focusTab) $("tab-" + i).focus();
  }

  // ---------- The panel for one college ----------
  function field(key, labelText, value, raw, hintText) {
    var wrap = node("div", "zsa-spy-field"), id = "zsa-spy-f-" + key;
    var label = node("label", "", labelText);
    label.htmlFor = id;
    wrap.appendChild(label);
    var box = node("div", "zsa-spy-input");
    box.appendChild(node("span", "", "$")).setAttribute("aria-hidden", "true");
    var input = node("input");
    input.type = "text"; input.id = id; input.inputMode = "decimal"; input.autocomplete = "off"; input.spellcheck = false;
    input.setAttribute("data-key", key);
    input.value = raw !== undefined ? raw : model.fieldText(value);
    box.appendChild(input);
    wrap.appendChild(box);
    var described = [];
    if (hintText) {
      var hint = node("p", "zsa-spy-hint", hintText);
      hint.id = id + "-hint";
      wrap.appendChild(hint);
      described.push(hint.id);
    }
    var error = node("p", "zsa-spy-error");
    error.id = id + "-error";
    error.hidden = true;
    wrap.appendChild(error);
    if (described.length) input.setAttribute("aria-describedby", described.join(" "));
    if (raw !== undefined) showError(input, model.parseMoney(raw).error);
    return wrap;
  }
  function showError(input, code, messages) {
    var error = input.closest(".zsa-spy-field").querySelector(".zsa-spy-error");
    var ids = (input.getAttribute("aria-describedby") || "").split(" ").filter(function (x) { return x && x !== error.id; });
    if (code) {
      error.textContent = t((messages || ERROR)[code]);
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      ids.push(error.id);
    } else {
      error.textContent = "";
      error.hidden = true;
      input.removeAttribute("aria-invalid");
    }
    if (ids.length) input.setAttribute("aria-describedby", ids.join(" "));
    else input.removeAttribute("aria-describedby");
  }

  function renderPanel() {
    var c = colleges[current];
    clear(panel);
    var heading = node("h3", "zsa-spy-panel-title", displayName(current));
    heading.id = "zsa-spy-panel-title";
    panel.appendChild(heading);

    var nameWrap = node("div", "zsa-spy-field zsa-spy-name");
    var nameLabel = node("label", "", t("College name"));
    nameLabel.htmlFor = "zsa-spy-name";
    var name = node("input");
    name.type = "text"; name.id = "zsa-spy-name"; name.autocomplete = "off"; name.maxLength = 80; name.value = c.name;
    name.addEventListener("input", function () {
      c.name = name.value;
      heading.textContent = displayName(current);
      $("tab-" + current).textContent = displayName(current);
      update(false);
    });
    nameWrap.appendChild(nameLabel);
    nameWrap.appendChild(name);
    panel.appendChild(nameWrap);
    var mini = node("p", "zsa-spy-mini");
    mini.id = "zsa-spy-mini";
    panel.appendChild(mini);
    renderMini();
    panel.appendChild(publishedBlock(c));

    // Costs
    var costs = node("fieldset", "zsa-spy-group");
    costs.appendChild(node("legend", "", t("Sticker price: costs per year")));
    costs.appendChild(node("p", "zsa-spy-hint", t("Use the college's cost of attendance. If a cost is missing from the offer, add your own estimate so the colleges compare fairly.")));
    if (c.source && model.publishedInfo(c.source)) costs.appendChild(sourceNote(c));
    var grid = node("div", "zsa-spy-grid");
    model.COSTS.forEach(function (k) { grid.appendChild(field("cost-" + k, t(COST_LABEL[k]), c.costs[k], c.raw["cost-" + k])); });
    costs.appendChild(grid);
    panel.appendChild(costs);

    // Gift aid, in four groups
    var aid = node("fieldset", "zsa-spy-group zsa-spy-group--aid");
    aid.appendChild(node("legend", "", t("Gift aid per year: grants and scholarships")));
    aid.appendChild(node("p", "zsa-spy-hint", t("Money you do not pay back. Mark each award as renewable (every year) or one-time (first year only).")));
    model.GROUPS.forEach(function (g) { aid.appendChild(groupBlock(c, g)); });
    panel.appendChild(aid);

    // Loans and work-study
    var other = node("fieldset", "zsa-spy-group zsa-spy-group--other");
    other.appendChild(node("legend", "", t("Loans and work-study per year (not gift aid)")));
    other.appendChild(node("p", "zsa-spy-hint", t("Type them to see them below. They do not lower the price.")));
    var otherGrid = node("div", "zsa-spy-grid");
    model.OTHER.forEach(function (k) { otherGrid.appendChild(field("other-" + k, t(OTHER_LABEL[k]), c.other[k], c.raw["other-" + k])); });
    other.appendChild(otherGrid);
    panel.appendChild(other);

    var remove = node("button", "zsa-btn zsa-spy-remove", t("Remove this college"));
    remove.type = "button";
    remove.id = "zsa-spy-remove";
    remove.disabled = colleges.length < 2;
    remove.addEventListener("click", function () {
      var gone = displayName(current);
      remember(t("Removed {name}.", {name: gone}));
      colleges.splice(current, 1);
      current = Math.max(0, current - 1);
      select(current, true);
      update(true);
    });
    panel.appendChild(remove);
  }

  // ---------- Real colleges' published costs ----------
  function publishedBlock(c) {
    var box = node("div", "zsa-spy-published");
    var wrap = node("div", "zsa-spy-field");
    var label = node("label", "", t("Start from a real college's published costs"));
    label.htmlFor = "zsa-spy-pick";
    wrap.appendChild(label);
    var row = node("div", "zsa-spy-pickrow");
    var pick = node("select");
    pick.id = "zsa-spy-pick";
    var none = node("option", "", t("Choose a college"));
    none.value = "";
    pick.appendChild(none);
    model.PUBLISHED.forEach(function (p) {
      var opt = node("option", "", p.name);
      opt.value = p.key;
      pick.appendChild(opt);
    });
    pick.value = c.source && model.publishedInfo(c.source) ? c.source : "";
    row.appendChild(pick);
    var fillButton = node("button", "zsa-btn", t("Fill in costs"));
    fillButton.type = "button";
    fillButton.id = "zsa-spy-fill";
    row.appendChild(fillButton);
    wrap.appendChild(row);
    var hint = node("p", "zsa-spy-hint", t("Fills in only the costs, from the college's own {year} cost of attendance. Your aid, loans and work-study stay.",
      {year: model.PUBLISHED[0].year}));
    hint.id = "zsa-spy-pick-hint";
    wrap.appendChild(hint);
    var error = node("p", "zsa-spy-error");
    error.id = "zsa-spy-pick-error";
    error.hidden = true;
    wrap.appendChild(error);
    pick.setAttribute("aria-describedby", hint.id);
    pick.addEventListener("change", function () { error.hidden = true; pick.removeAttribute("aria-invalid"); pick.setAttribute("aria-describedby", hint.id); });
    fillButton.addEventListener("click", function () {
      if (!pick.value) {
        error.textContent = t("Choose a college first.");
        error.hidden = false;
        pick.setAttribute("aria-invalid", "true");
        pick.setAttribute("aria-describedby", hint.id + " " + error.id);
        pick.focus();
        return;
      }
      fillPublished(pick.value);
    });
    box.appendChild(wrap);
    return box;
  }
  // A college keeps the name the student typed; a blank, example or other real college's name becomes the real one.
  function renameable(name) {
    var n = name.trim();
    if (!n) return true;
    var english = exampleStrings();
    for (var k = 0; k < english.length; k++) if (n === english[k] || n === copy.es[english[k]]) return true;
    return model.PUBLISHED.some(function (p) { return p.name === n; });
  }
  function fillPublished(key) {
    var p = model.publishedInfo(key), c = colleges[current], fresh = model.published(key);
    if (!p) return;
    remember(t("Filled in the published costs for {name}.", {name: p.name}));
    model.COSTS.forEach(function (k) { c.costs[k] = fresh.costs[k]; delete c.raw["cost-" + k]; });
    if (renameable(c.name)) c.name = p.name;
    c.source = key;
    c.edited = false;
    renderTabs();
    renderPanel();
    update(true);
    $("fill").focus();
  }
  function sourceText(c) {
    var p = model.publishedInfo(c.source);
    var first = c.edited
      ? t("Started from {name}'s published {year} costs, then changed.", {name: p.name, year: p.year})
      : t("These are {name}'s published {year} costs.", {name: p.name, year: p.year});
    return first + " " + t(WHO[p.who]) + " " + t("Checked {date}.", {date: dateText(p.checked)});
  }
  function sourceNote(c) {
    var p = model.publishedInfo(c.source);
    var box = node("div", "zsa-spy-source");
    var text = node("p", "", sourceText(c));
    text.id = "zsa-spy-source-text";
    box.appendChild(text);
    var list = node("ul");
    p.notes.forEach(function (n) { list.appendChild(node("li", "", t(NOTE[n]))); });
    if (p.loanFees) list.appendChild(node("li", "", t("Left out: federal loan fees ({amount}), which you pay only if you borrow.", {amount: money(p.loanFees)})));
    list.appendChild(node("li", "", t("When your aid offer comes, use its numbers instead.")));
    box.appendChild(list);
    var where = node("p");
    var link = node("a", "", t("{name} cost of attendance", {name: p.name}));
    link.href = p.source;
    link.setAttribute("data-zsa-spy-external", "");
    where.appendChild(document.createTextNode(t("Source:") + " "));
    where.appendChild(link);
    box.appendChild(where);
    externalNote(link);
    return box;
  }

  function groupBlock(c, g) {
    var block = node("div", "zsa-spy-aidgroup");
    block.setAttribute("role", "group");
    var title = node("h4", "", t(GROUP_LABEL[g]));
    title.id = "zsa-spy-group-" + g;
    block.setAttribute("aria-labelledby", title.id);
    block.appendChild(title);
    block.appendChild(node("p", "zsa-spy-hint", t(GROUP_HINT[g])));
    var rows = c.aid.filter(function (a) { return a.group === g; });
    if (!rows.length) block.appendChild(node("p", "zsa-spy-none", t("None entered.")));
    rows.forEach(function (a, n) { block.appendChild(awardRow(c, a, g, n + 1)); });
    var add = node("button", "zsa-btn zsa-spy-addaward", t("Add an award"));
    add.type = "button";
    add.id = "zsa-spy-add-" + g;
    add.setAttribute("aria-label", t("Add an award to {group}", {group: t(GROUP_LABEL[g])}));
    add.addEventListener("click", function () {
      var a = {id: nextAid++, group: g, label: "", amount: 0, renewable: true};
      c.aid.push(a);
      renderPanel();
      $("f-aid-" + a.id + "-label").focus();
      update(false);
    });
    block.appendChild(add);
    return block;
  }

  function awardRow(c, a, g, n) {
    var row = node("div", "zsa-spy-award");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", t("{group}, award {n}", {group: t(GROUP_LABEL[g]), n: n}));
    var base = "zsa-spy-f-aid-" + a.id;

    var nameWrap = node("div", "zsa-spy-field zsa-spy-award-name");
    var nameLabel = node("label", "", t("Award name (optional)"));
    nameLabel.htmlFor = base + "-label";
    var name = node("input");
    name.type = "text"; name.id = base + "-label"; name.autocomplete = "off"; name.maxLength = 80; name.value = a.label;
    name.addEventListener("input", function () { a.label = name.value; });
    nameWrap.appendChild(nameLabel);
    nameWrap.appendChild(name);
    row.appendChild(nameWrap);

    row.appendChild(field("aid-" + a.id, t("Amount per year"), a.amount, c.raw["aid-" + a.id]));

    var kindWrap = node("div", "zsa-spy-field zsa-spy-award-kind");
    var kindLabel = node("label", "", t("How long"));
    kindLabel.htmlFor = base + "-kind";
    var kind = node("select");
    kind.id = base + "-kind";
    [["yes", "Renewable (every year)"], ["no", "One-time (first year only)"]].forEach(function (o) {
      var opt = node("option", "", t(o[1]));
      opt.value = o[0];
      kind.appendChild(opt);
    });
    kind.value = a.renewable ? "yes" : "no";
    kind.addEventListener("change", function () { a.renewable = kind.value === "yes"; update(true); });
    kindWrap.appendChild(kindLabel);
    kindWrap.appendChild(kind);
    row.appendChild(kindWrap);

    var remove = node("button", "zsa-btn zsa-spy-award-remove", t("Remove"));
    remove.type = "button";
    remove.setAttribute("aria-label", t("Remove award {n} from {group}", {n: n, group: t(GROUP_LABEL[g])}));
    remove.addEventListener("click", function () {
      c.aid.splice(c.aid.indexOf(a), 1);
      delete c.raw["aid-" + a.id];
      renderPanel();
      $("add-" + g).focus();
      update(true);
    });
    row.appendChild(remove);
    return row;
  }

  // Money fields: read while typing, tidied (12500 becomes 12,500) when the field is left.
  function target(c, key) {
    var parts = key.split("-");
    if (parts[0] === "cost") return {obj: c.costs, prop: parts[1]};
    if (parts[0] === "other") return {obj: c.other, prop: parts[1]};
    var a = c.aid.filter(function (x) { return String(x.id) === parts[1]; })[0];
    return a ? {obj: a, prop: "amount"} : null;
  }
  panel.addEventListener("input", function (e) {
    var key = e.target.getAttribute && e.target.getAttribute("data-key");
    if (!key) return;
    var c = colleges[current], spot = target(c, key), read = model.parseMoney(e.target.value);
    if (!spot) return;
    if (read.error) { c.raw[key] = e.target.value; spot.obj[spot.prop] = 0; }
    else { delete c.raw[key]; spot.obj[spot.prop] = read.value; }
    if (key.indexOf("cost-") === 0 && c.source && !c.edited) {
      c.edited = true;
      var sourceLine = $("source-text");
      if (sourceLine) sourceLine.textContent = sourceText(c);
    }
    showError(e.target, read.error);
    update(false);
  });
  panel.addEventListener("change", function (e) {
    if (e.target.id === "zsa-spy-name") { announce(); return; }
    var key = e.target.getAttribute && e.target.getAttribute("data-key");
    if (!key) return;
    var read = model.parseMoney(e.target.value);
    if (!read.error) e.target.value = model.fieldText(read.value);
    announce();
  });

  // ---------- Yearly cost increase ----------
  var rateInput = $("rate");
  rateInput.addEventListener("input", function () {
    var read = model.parseRate(rateInput.value);
    if (read.error) { rateRaw = rateInput.value; rate = model.DEFAULT_RATE; } else { rateRaw = null; rate = read.value; }
    showError(rateInput, read.error, RATE_ERROR);
    update(false);
  });
  rateInput.addEventListener("change", function () {
    var read = model.parseRate(rateInput.value);
    if (!read.error) rateInput.value = String(read.value);
    announce();
  });

  // ---------- Buttons ----------
  addButton.addEventListener("click", function () {
    if (colleges.length >= model.MAX_COLLEGES) return;
    colleges.push(prepare([model.blank("")])[0]);
    select(colleges.length - 1, false);
    $("name").focus();
    update(true);
  });
  function remember(message) {
    undoState = copyState();
    $("undo-text").textContent = message;
    $("undo").hidden = false;
  }
  function forget() { undoState = null; $("undo").hidden = true; }
  function restore(state) {
    colleges = prepare(state.colleges);
    current = Math.min(state.current, colleges.length - 1);
    rate = state.rate; rateRaw = state.rateRaw;
    rateInput.value = rateRaw !== null ? rateRaw : String(rate);
    showError(rateInput, rateRaw !== null ? model.parseRate(rateRaw).error : null, RATE_ERROR);
    select(current, false);
  }
  $("reset").addEventListener("click", function () {
    remember(t("The example is back. Your numbers were cleared."));
    loadExample();
    rate = model.DEFAULT_RATE; rateRaw = null; rateInput.value = String(rate); showError(rateInput, null);
    select(0, false);
    update(true);
    $("undo-button").focus();
  });
  $("real").addEventListener("click", function () {
    remember(t("Started with {n} real colleges' published costs. Your numbers were cleared.", {n: model.PUBLISHED.length}));
    colleges = prepare(model.PUBLISHED.map(function (p) { return model.published(p.key); }));
    select(0, false);
    update(true);
    $("undo-button").focus();
  });
  $("blank").addEventListener("click", function () {
    remember(t("Started blank. The colleges were cleared."));
    colleges = prepare([model.blank("")]);
    select(0, false);
    update(true);
    $("name").focus();
  });
  $("undo-button").addEventListener("click", function () {
    if (!undoState) return;
    var state = undoState;
    forget();
    restore(state);
    update(true);
    $("tab-" + current).focus();
  });
  // Any new typing makes the last Undo stale.
  root.addEventListener("input", function () { if (undoState) forget(); });

  // ---------- Results ----------
  function bar(cls, value, max) {
    var pct = max > 0 ? Math.max(value > 0 ? 0.8 : 0, Math.min(100, value / max * 100)) : 0;
    var s = svg("svg", {viewBox: "0 0 100 10", preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false"}, "zsa-spy-bar");
    s.appendChild(svg("rect", {x: 0, y: 0, width: 100, height: 10}, "zsa-spy-bar-track"));
    s.appendChild(svg("rect", {x: 0, y: 0, width: pct.toFixed(2), height: 10}, "zsa-spy-bar-fill zsa-spy-bar-fill--" + cls));
    return s;
  }
  function fact(dl, term, value, note) {
    dl.appendChild(node("dt", "", term));
    var dd = node("dd", "", value);
    if (note) dd.appendChild(node("span", "zsa-spy-fact-note", note));
    dl.appendChild(dd);
  }
  function names(indexes) { return joinAnd(indexes.map(function (i) { return displayName(i); })); }
  // Colleges with an amount that could not be read are named after the ranking, so it never looks complete.
  function leadText(cmp) {
    var left = cmp.incomplete.length ? t("Not compared until an amount is fixed: {names}.", {names: names(cmp.incomplete)}) : "";
    var text;
    if (!cmp.entered) {
      if (left) return left;
      text = t("Type the costs for at least one college to see its net price.");
    } else if (cmp.entered === 1) {
      var i = cmp.results.findIndex(function (s) { return s.entered && !s.incomplete.length; });
      text = t("{name}: net price {net} a year. Add another college to compare.", {name: displayName(i), net: money(cmp.results[i].net)});
    } else {
      var key = cmp.lowestNet.length > 1 ? "Lowest net price per year: {names}, tied at {net}." : "Lowest net price per year: {names}, at {net}.";
      text = t(key, {names: names(cmp.lowestNet), net: money(cmp.results[cmp.lowestNet[0]].net)});
    }
    return left ? text + " " + left : text;
  }
  // The message shown instead of a college's results while one of its amounts cannot be read, with a button that
  // opens that college's tab and moves to the first such field.
  function incompleteNote(i, keys) {
    var box = node("div", "zsa-spy-incomplete");
    var p = node("p");
    p.appendChild(node("strong", "", t("Results incomplete.")));
    p.appendChild(document.createTextNode(" " + t("To see them, fix: {fields}.", {fields: fieldNames(i, keys)})));
    box.appendChild(p);
    var go = node("button", "zsa-btn", t("Go to {field}", {field: fieldName(colleges[i], keys[0])}));
    go.type = "button";
    go.addEventListener("click", function () {
      select(i, false);
      var input = $("f-" + keys[0]);
      if (input) input.focus();
    });
    box.appendChild(go);
    return box;
  }
  function renderCards(cmp) {
    var list = $("cards");
    clear(list);
    cmp.results.forEach(function (s, i) {
      var card = node("li", "zsa-spy-card");
      var low = cmp.entered > 1 && cmp.lowestNet.indexOf(i) >= 0, lowFour = cmp.entered > 1 && cmp.lowestFour.indexOf(i) >= 0;
      if (low) card.classList.add("is-lowest");
      card.appendChild(node("h3", "", displayName(i)));
      if (s.incomplete.length) {
        card.classList.add("is-incomplete");
        card.appendChild(incompleteNote(i, s.incomplete));
        list.appendChild(card);
        return;
      }
      if (low || lowFour) {
        var badges = node("ul", "zsa-spy-badges");
        if (low) badges.appendChild(badge(t("Lowest net price per year"), "net"));
        if (lowFour) badges.appendChild(badge(t("Lowest four-year estimate"), "four"));
        card.appendChild(badges);
      }
      if (!s.entered) {
        card.appendChild(node("p", "zsa-spy-empty", t("Type this college's costs to see its results.")));
        list.appendChild(card);
        return;
      }
      var bars = node("div", "zsa-spy-bars");
      [["sticker", t("Sticker price"), s.sticker], ["net", t("Net price"), s.net]].forEach(function (b) {
        var row = node("div", "zsa-spy-barrow zsa-spy-barrow--" + b[0]);
        var head = node("p", "zsa-spy-barhead");
        head.appendChild(node("span", "", b[1]));
        head.appendChild(node("strong", "", t("{amount} a year", {amount: money(b[2])})));
        row.appendChild(head);
        row.appendChild(bar(b[0], b[2], cmp.maxSticker));
        bars.appendChild(row);
      });
      card.appendChild(bars);
      var dl = node("dl", "zsa-spy-facts");
      fact(dl, t("Gift aid per year"), money(s.gift));
      fact(dl, t("Sticker price covered by gift aid"), s.covered + "%");
      if (s.fourNet === null) fact(dl, t("Four-year estimate"), t("Not shown"), t("Fix the yearly cost increase above to see it."));
      else fact(dl, t("Four-year estimate"), money(s.fourNet), t("Net price for 4 years, with costs rising {rate}% a year", {rate: rate}));
      card.appendChild(dl);
      if (s.oneTime > 0) card.appendChild(node("p", "zsa-spy-note", t("Includes {amount} of one-time aid that does not come back after year 1.", {amount: money(s.oneTime)})));
      if (s.overCovered) card.appendChild(node("p", "zsa-spy-note", t("Gift aid is more than the sticker price. Ask the college how it handles the extra.")));
      var p = colleges[i].source && model.publishedInfo(colleges[i].source);
      if (p) card.appendChild(node("p", "zsa-spy-note", colleges[i].edited
        ? t("Started from published {year} costs, then changed.", {year: p.year})
        : t("Published {year} costs, checked {date}.", {year: p.year, date: dateText(p.checked)})));
      if (s.fourNet !== null) card.appendChild(yearTable(s, i));
      list.appendChild(card);
    });
  }
  function badge(text, kind) {
    var li = node("li", "zsa-spy-badge zsa-spy-badge--" + kind);
    var mark = node("span", "zsa-spy-badge-mark", kind === "net" ? "★" : "◆");
    mark.setAttribute("aria-hidden", "true");
    li.appendChild(mark);
    li.appendChild(document.createTextNode(text));
    return li;
  }
  function yearTable(s, i) {
    var details = node("details", "zsa-spy-years");
    details.appendChild(node("summary", "", t("Year by year")));
    var table = node("table");
    table.appendChild(node("caption", "zsa-sr-only", t("{name}, year by year", {name: displayName(i)})));
    var head = node("tr");
    [t("Year"), t("Sticker price"), t("Gift aid"), t("Net price")].forEach(function (h) {
      var th = node("th", "", h); th.scope = "col"; head.appendChild(th);
    });
    var thead = node("thead"); thead.appendChild(head); table.appendChild(thead);
    var body = node("tbody");
    s.years.forEach(function (y) {
      var tr = node("tr");
      var th = node("th", "", String(y.year)); th.scope = "row"; tr.appendChild(th);
      [y.sticker, y.gift, y.net].forEach(function (v) { tr.appendChild(node("td", "", money(v))); });
      body.appendChild(tr);
    });
    var tr = node("tr", "zsa-spy-total");
    var th = node("th", "", t("Total")); th.scope = "row"; tr.appendChild(th);
    [s.fourSticker, s.fourGift, s.fourNet].forEach(function (v) { tr.appendChild(node("td", "", money(v))); });
    body.appendChild(tr);
    table.appendChild(body);
    details.appendChild(table);
    return details;
  }
  function renderOther(cmp) {
    var list = $("other-list");
    clear(list);
    var shown = 0;
    cmp.results.forEach(function (s, i) {
      if (!s.entered && !s.incomplete.length) return;
      shown++;
      var item = node("li", "zsa-spy-other");
      item.appendChild(node("h3", "", displayName(i)));
      var bad = s.incomplete.concat(s.otherIncomplete);
      if (bad.length) {
        item.appendChild(incompleteNote(i, bad));
        list.appendChild(item);
        return;
      }
      var dl = node("dl", "zsa-spy-facts zsa-spy-facts--other");
      fact(dl, t("Net price per year"), money(s.net));
      fact(dl, t("Loans offered (you repay these)"), money(s.loans),
        s.loans ? t("Federal {federal}, Parent PLUS or private {other}", {federal: money(s.federalLoans), other: money(s.otherLoans)}) : "");
      fact(dl, t("Work-study offered (you earn this by working)"), money(s.workStudy));
      fact(dl, t("Left to pay from savings, family help or a job"), money(s.stillToPay));
      item.appendChild(dl);
      var note;
      if (!s.loans && !s.workStudy) note = t("No loans or work-study entered. The whole net price would come from savings, family help or a job.");
      else if (s.stillToPay === 0) note = t("Loans and work-study could cover the whole net price, but every loan dollar is paid back with interest.");
      else if (s.loans) note = t("Borrowing {amount} in loans every year for 4 years would mean about {total} to pay back, plus interest.", {amount: money(s.loans), total: money(s.loans * model.YEARS)});
      if (note) item.appendChild(node("p", "zsa-spy-note", note));
      list.appendChild(item);
    });
    if (!shown) list.appendChild(node("li", "zsa-spy-empty", t("Type the costs for at least one college to see this part.")));
  }
  function renderMini() {
    var mini = $("mini");
    if (!mini) return;
    var s = model.summary(colleges[current], usedRate());
    if (s.incomplete.length) { mini.textContent = t("This college: results incomplete. To see them, fix: {fields}.", {fields: fieldNames(current, s.incomplete)}); return; }
    mini.textContent = s.entered
      ? t("This college: sticker price {sticker}, gift aid {gift}, net price {net} a year.", {sticker: money(s.sticker), gift: money(s.gift), net: money(s.net)})
      : t("This college: type its costs to see its net price.");
  }

  var lastCompare = null;
  function update(speak) {
    var cmp = model.compare(colleges, usedRate());
    lastCompare = cmp;
    $("lead").textContent = leadText(cmp);
    var insight = $("insight");
    if (cmp.differ) {
      insight.textContent = t("The lowest price for the first year ({first}) is not the lowest over four years ({four}). Look for one-time awards, and for costs that rise while aid stays the same.",
        {first: names(cmp.lowestNet), four: names(cmp.lowestFour)});
      insight.hidden = false;
    } else insight.hidden = true;
    renderCards(cmp);
    renderOther(cmp);
    renderMini();
    if (speak) announce();
  }
  // Results are announced when a field is left, a setting changes or a button is used, not on every key press.
  function announce() {
    if (!lastCompare) return;
    live.textContent = "";
    var text = leadText(lastCompare);
    setTimeout(function () { live.textContent = text; }, 50);
  }

  // ---------- Language switch in place ----------
  if (i18n) {
    i18n.onChange = function () {
      staticText.forEach(function (p) {
        var text = p[1], trimmed = text.trim();
        p[0].textContent = text.replace(trimmed, t(trimmed));
      });
      staticAttrs.forEach(function (p) { p[0].setAttribute(p[1], t(p[2])); });
      // Untouched example names and award labels follow the language.
      var english = exampleStrings();
      function swap(text) {
        for (var k = 0; k < english.length; k++) {
          var en = english[k], es = copy.es[en];
          if (text === en || text === es) return t(en);
        }
        return text;
      }
      colleges.forEach(function (c) { c.name = swap(c.name); c.aid.forEach(function (a) { a.label = swap(a.label); }); });
      root.querySelectorAll("[data-zsa-spy-external]").forEach(externalNote);
      root.querySelectorAll("a[href]").forEach(function (a) {
        if (!a.closest(".zsa-languages") && !a.getAttribute("href").startsWith("#")) a.href = i18n.url(a.href);
      });
      var share = root.querySelector("#zsa-header-share-url");
      if (share) share.value = i18n.url("https://activities.zornscience.org/sticker-price-vs-your-price/");
      if (rateRaw !== null) showError(rateInput, model.parseRate(rateRaw).error, RATE_ERROR);
      select(current, false);
      update(false);
    };
  }
  // Outside official sites are in English: say so on the Spanish page.
  function externalNote(a) {
    var next = a.nextSibling;
    if (next && next.nodeType === 1 && next.classList.contains("zsa-spy-lang-note")) next.parentNode.removeChild(next);
    if (lang() !== "es") return;
    var note = node("span", "zsa-spy-lang-note", t(" (in English)"));
    a.parentNode.insertBefore(note, a.nextSibling);
  }
  root.querySelectorAll("[data-zsa-spy-external]").forEach(externalNote);

  renderTabs();
  renderPanel();
  update(false);
}());
