// Lab Report Builder: the page. The student writes one section at a time; the stage shows their argument as a bridge;
// Starters, Example and Check help without writing any of it; the last step shows the report and takes it to Google
// Docs, Word or paper. model.js reads and checks the report, doc.js makes the files, keep.js keeps it in this browser,
// content.js and copy.js have the words. Nothing is sent anywhere.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="lab-report-builder"]');
  if (!root) return;
  function request(name) { var value; root.dispatchEvent(new CustomEvent(name, {detail: {receive: function (v) { value = v; }}})); return value; }
  var model = request("zsa:request-model"), doc = request("zsa:request-doc"), keep = request("zsa:request-keep"), content = request("zsa:request-content"),
    copy = request("zsa:request-copy"), scene = request("zsa:request-scene"), i18n = request("zsa:request-i18n");
  if (!model || !doc || !keep || !content || !copy || !scene || !i18n) return;
  doc.use(model);
  // The English of the static markup, so the page can switch language in place and keep the report on the screen.
  var staticText = [], staticAttrs = [];
  (function snapshot(el) {
    if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || el.hasAttribute("data-zsa-about")) return;
    Array.from(el.childNodes).forEach(function (child) {
      if (child.nodeType === 3 && child.textContent.trim()) staticText.push([child, child.textContent]);
      else if (child.nodeType === 1) snapshot(child);
    });
    ["aria-label", "placeholder"].forEach(function (a) { if (el.hasAttribute(a)) staticAttrs.push([el, a, el.getAttribute(a)]); });
  }(root));
  i18n.configure(copy);
  function t(text, values) { return i18n.text(text, values || {}); }
  function $(id) { return document.getElementById("zsa-lrb-" + id); }
  function node(tag, cls, text) { var el = document.createElement(tag); if (cls) el.className = "zsa-lrb-" + cls; if (text !== undefined) el.textContent = text; return el; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  // A button whose picture or number is spelled out for screen readers. Hidden words instead of aria-label, so what is
  // read out never disagrees with what is printed on the button.
  function spell(b, shown, words) { shown.setAttribute("aria-hidden", "true"); add(b, shown, node("span", "", words)); b.lastChild.className = "zsa-sr-only"; }
  function checkTab(b, open) {
    b.textContent = open ? "" : t("Check");
    if (open) spell(b, add(node("span", "checkface"), node("span", "", t("Check")), node("span", "count", String(open))), open === 1 ? t("Check, 1 thing to look at") : t("Check, {n} things to look at", {n: open}));
  }
  function button(text, cls, press) { var b = node("button", "", text); b.type = "button"; b.className = cls || "zsa-btn"; b.addEventListener("click", press); return b; }
  function label(text, field, cls) { var l = node("label", cls || "label", text); l.htmlFor = field.id; return l; }
  var ICONS = {copy: ["M9 9h10v12H9z", "M15 9V4H5v11h4"], down: ["M12 4v11m-5-5 5 5 5-5", "M5 20h14"], print: ["M7 9V4h10v5", "M7 17H4V9h16v8h-3", "M7 14h10v6H7z"], plus: ["M12 5v14M5 12h14"], x: ["M6 6l12 12M18 6 6 18"],
    pic: ["M4 5h16v14H4z", "m5 17 5-5 3 3 3-4 4 6", "M9 9.2v.1"], next: ["m9 5 7 7-7 7"], back: ["m15 5-7 7 7 7"], look: ["M12 8v5", "M12 16.5v.1", "M12 3 22 20H2z"], ok: ["m5 12.5 4.5 4.5L19 7"], chart: ["M4 4v16h16", "m7 15 4-5 3 3 5-7"], file: ["M6 3h8l4 4v14H6z", "M14 3v4h4"]};
  function icon(name) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    [["viewBox", "0 0 24 24"], ["class", "zsa-lrb-icon"], ["aria-hidden", "true"], ["focusable", "false"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"]].forEach(function (a) { s.setAttribute(a[0], a[1]); });
    ICONS[name].forEach(function (d) { var p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }
  function iconButton(name, text, cls, press) { var b = button("", cls, press); add(b, icon(name), node("span", "", text)); return b; }
  function speak(text) { var live = $("live"); live.textContent = ""; setTimeout(function () { live.textContent = text; }, 60); }

  // ---------- The report, kept in this browser ----------
  var found = keep.load(), state = (found && model.clean(found.report)) || model.blank(), shared = !!(found && found.shared), welcome = !!found && !model.isEmpty(state);
  var help = "frames", saved = "yes", saveTimer = null, active = null, exampleSide = "weak", copied = "", kept = !!found && !model.isEmpty(state);
  function save() {
    clearTimeout(saveTimer); saveTimer = null;
    if (!model.isEmpty(state)) { saved = keep.save(state, shared); kept = true; }
    else { if (kept) keep.erase(shared); kept = false; saved = "yes"; }
    showSaved();
  }
  // Typing saves after a short pause, and at once when the page is hidden or closed.
  function changed() { if (saveTimer) clearTimeout(saveTimer); saveTimer = setTimeout(function () { save(); refresh(); }, 350); }
  function flush() { if (saveTimer) save(); }
  window.addEventListener("pagehide", flush);
  // Another window may be next to this one: it gets this window's last words before the student types there.
  window.addEventListener("blur", function () { if (saveTimer) { save(); refresh(); } });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });
  // Only when the browser could not keep the report: ask before the page closes and loses it.
  window.addEventListener("beforeunload", function (e) { flush(); if (saved !== "yes" && !model.isEmpty(state)) e.preventDefault(); });
  // The same report open in two tabs stays the same in both. Erased in one means erased in both.
  function emptied() { state = model.blank(); kept = false; welcome = false; copied = ""; saved = "yes"; render(); }
  function follow() {
    var other = keep.load(), next = other && !other.shared && model.clean(other.report), focus = document.activeElement && document.activeElement.id;
    // A tab whose own report did not fit in the browser keeps it.
    if (!next || saved !== "yes") return;
    next.step = state.step; if (next.step !== "report" && model.sections(next).indexOf(next.step) < 0) next.step = "question";
    if (JSON.stringify(next) === JSON.stringify(state)) return;
    state = next; kept = true; render();
    if (focus && document.getElementById(focus)) document.getElementById(focus).focus({preventScroll: true});
  }
  keep.watch(function (gone) { if (shared || saveTimer) return; if (gone) emptied(); else follow(); });
  // The Back button can show this page as it was left, so it looks again.
  window.addEventListener("pageshow", function (e) { if (!e.persisted || shared) return; if (keep.load()) follow(); else if (kept && saved === "yes") emptied(); });
  function showSaved() {
    var text = saved === "no" ? t("Not saved. Download your report before you leave.") : saved === "text" ? t("Pictures are too big to keep here. Download your report before you leave.") :
      shared ? t("Saved only in this tab. Press Erase when you finish.") : t("Saved only in this browser.");
    $("saved").textContent = text; $("savedbar").setAttribute("data-state", saved);
    $("erase").hidden = model.isEmpty(state);
  }

  // ---------- Steps, the bridge and the mode ----------
  function steps() { return model.sections(state).concat(["report"]); }
  function nameOf(id) { return id === "report" ? t("Your report") : t(content.sections[id].name); }
  function openCount(id) { var f = model.check(state, id); return f.length && f[0].key === "empty" ? 0 : f.length; }
  var STATUS = {empty: "not started", started: "in progress", done: "done"};
  function go(id, quiet) {
    if (steps().indexOf(id) < 0) return;
    state.step = id; active = null; welcome = false; help = state.support === "none" ? "check" : "frames"; exampleSide = "weak"; copied = "";
    save(); render();
    if (quiet) return;
    var heading = $("card").querySelector("h2");
    if (window.innerWidth < 980) $("card").scrollIntoView({block: "start"}); else window.scrollTo(0, Math.min(window.scrollY, $("work").offsetTop));
    if (heading) heading.focus({preventScroll: true});
  }
  var drawBridge = scene.make($("bridge"), function (id) { go(id); });
  function renderStage() {
    var parts = model.bridge(state), line = t(content.lines[parts.line]);
    var built = [["data", "Data"], ["claim", "Claim"]].filter(function (p) { return parts[p[0]]; }).map(function (p) { return t(p[1]); });
    if (parts.evidence) built.push(t("Evidence") + " (" + parts.evidence + ")");
    if (parts.idea || parts.link) built.push(t("Reasoning"));
    drawBridge(parts, {data: t("Data"), claim: t("Claim"), evidence: t("Evidence"), reasoning: t("Reasoning"),
      name: built.length ? t("A bridge from your data to your claim. Built so far: {parts}.", {parts: built.join(", ")}) : t("A bridge from your data to your claim. Nothing is built yet.")});
    if ($("line").textContent !== line) $("line").textContent = line;
    $("stage").setAttribute("data-line", parts.line);
    var list = $("steps"), all = steps();
    if (list.children.length !== all.length || list.getAttribute("data-key") !== all.join() + i18n.lang) {
      clear(list); list.setAttribute("data-key", all.join() + i18n.lang);
      all.forEach(function (id, n) {
        var b = button("", "zsa-lrb-step", function () { go(id); });
        add(b, node("span", "stepdot"), node("span", "stepname", nameOf(id)), node("span", "sr"));
        b.lastChild.className = "zsa-sr-only"; b.setAttribute("data-id", id);
        if (id === "report") b.classList.add("zsa-lrb-step--report");
        b.firstChild.setAttribute("data-n", String(n + 1));
        add(list, add(document.createElement("li"), b));
      });
    }
    Array.from(list.querySelectorAll("button")).forEach(function (b, n) {
      var id = b.getAttribute("data-id"), s = id === "report" ? "report" : model.status(state, id), dot = b.firstChild;
      b.setAttribute("data-status", s);
      clear(dot); if (s === "done") dot.appendChild(icon("ok")); else dot.textContent = id === "report" ? "" : String(n + 1);
      if (id === "report") dot.appendChild(icon("file"));
      b.lastChild.textContent = id === "report" ? "" : " (" + t(STATUS[s]) + ")";
      if (id === state.step) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    var now = list.querySelector('[aria-current="step"]');
    if (now && list.scrollWidth > list.clientWidth) list.scrollLeft = now.offsetLeft - (list.clientWidth - now.offsetWidth) / 2;
  }
  function renderModes() {
    ["cer", "full"].forEach(function (m) { $("mode-" + m).setAttribute("aria-pressed", String(state.mode === m)); });
    $("parts").hidden = state.mode !== "full";
  }
  function setMode(m) {
    if (state.mode === m) return;
    state.mode = m;
    if (steps().indexOf(state.step) < 0) state.step = "question";
    changed(); render();
    speak(m === "full" ? t("Full lab report. {n} parts to write.", {n: steps().length - 1}) : t("Claim, evidence and reasoning. {n} parts to write.", {n: steps().length - 1}));
  }

  // ---------- Text boxes, frames and symbols ----------
  function grow(box) { box.rows = Math.max(Number(box.getAttribute("data-rows")), Math.min(16, box.value.split("\n").length + Math.floor(box.value.length / 95))); }
  function textBox(id, value, rows, onInput) {
    var box = node("textarea", "box"); box.id = "zsa-lrb-" + id; box.setAttribute("data-rows", String(rows)); box.maxLength = id === "f-title" ? model.LIMIT.title : model.LIMIT.text;
    // Off, so a browser's online spelling service is never handed the writing. Google Docs checks the spelling later.
    box.spellcheck = false; box.setAttribute("autocomplete", "off"); box.value = value; box.setAttribute("aria-describedby", "zsa-lrb-tip");
    box.addEventListener("input", function () { onInput(box.value); grow(box); nextBlankButton(); changed(); });
    box.addEventListener("focus", function () { active = box; nextBlankButton(); });
    ["select", "keyup", "click"].forEach(function (e) { box.addEventListener(e, nextBlankButton); });
    grow(box);
    return box;
  }
  function field() { return active && root.contains(active) ? active : $("card").querySelector("textarea.zsa-lrb-box"); }
  function put(text, box) {
    box = box || field(); if (!box) return;
    var start = box.selectionStart, end = box.selectionEnd, before = box.value.slice(0, start), after = box.value.slice(end);
    // The first tap into a box the student has not used goes to its end, not its start.
    if (active !== box) { start = end = box.value.length; before = box.value; after = ""; }
    var lead = before && !/\s$/.test(before) ? " " : "", tail = after && !/^[\s.,;:!?]/.test(after) ? " " : "";
    if (box.value.length - (end - start) + text.length + 2 > box.maxLength) return;
    box.setRangeText(lead + text + tail, start, end, "end");
    active = box; box.focus();
    var gap = text.indexOf("___"), at = start + lead.length;
    if (gap >= 0) box.setSelectionRange(at + gap, at + gap + 3); else box.setSelectionRange(at + text.length, at + text.length);
    box.dispatchEvent(new Event("input", {bubbles: true}));
  }
  function selectBlank() {
    var box = field(); if (!box) return;
    var from = box.selectionEnd, m = /_{2,}/.exec(box.value.slice(from)), base = from;
    if (!m) { m = /_{2,}/.exec(box.value); base = 0; }
    if (!m) return;
    box.focus(); box.setSelectionRange(base + m.index, base + m.index + m[0].length);
  }
  function nextBlankButton() { var b = $("nextblank"), box = field(); if (b) b.hidden = !box || !/_{2,}/.test(box.value); }
  function shiftText(kind) {
    var box = field(); if (!box) return;
    if (active !== box) box.setSelectionRange(box.value.length, box.value.length);
    var start = box.selectionStart, end = box.selectionEnd;
    if (start === end) {
      // No selection: the digits and signs just typed, so H2 becomes H₂ with one tap.
      var back = model.reach(box.value.slice(0, start), kind);
      if (!back) { speak(t("Type a number first, then tap this.")); $("toolnote").textContent = t("Type a number first, then tap this."); box.focus(); return; }
      start -= back;
    }
    $("toolnote").textContent = "";
    var next = model.shift(box.value.slice(start, end), kind);
    box.setRangeText(next, start, end, "end"); active = box; box.focus(); box.dispatchEvent(new Event("input", {bubbles: true}));
  }
  var symbolsOpen = false;
  function toolbar() {
    var bar = node("div", "tools"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", t("Writing tools"));
    // Pressing a tool must not take the cursor out of the box.
    function tool(text, name, press) { var b = button(text, "zsa-lrb-tool", press); if (name) b.setAttribute("aria-label", name); b.addEventListener("mousedown", function (e) { e.preventDefault(); }); return b; }
    var sub = tool("", "", function () { shiftText("sub"); }), sup = tool("", "", function () { shiftText("sup"); });
    [[sub, "sub", t("Subscript")], [sup, "sup", t("Superscript")]].forEach(function (x) { spell(x[0], add(node("span"), document.createTextNode("x"), node(x[1], "", "2")), x[2]); });
    var tray = node("span", "tray"); tray.id = "zsa-lrb-tray"; tray.hidden = !symbolsOpen;
    [["°", "degree"], ["Δ", "delta"], ["±", "plus or minus"], ["×", "times"], ["÷", "divided by"], ["→", "arrow"], ["µ", "micro"], ["λ", "lambda"]].forEach(function (s) {
      add(tray, tool(s[0], t(s[1]), function () { var box = field(); if (!box) return; if (active !== box) box.setSelectionRange(box.value.length, box.value.length); box.setRangeText(s[0], box.selectionStart, box.selectionEnd, "end"); active = box; box.focus(); box.dispatchEvent(new Event("input", {bubbles: true})); }));
    });
    var more = tool(t("Symbols"), "", function () { symbolsOpen = !symbolsOpen; tray.hidden = !symbolsOpen; more.setAttribute("aria-expanded", String(symbolsOpen)); });
    more.setAttribute("aria-expanded", String(symbolsOpen)); more.setAttribute("aria-controls", "zsa-lrb-tray");
    var blankButton = tool(t("Next blank"), "", selectBlank); blankButton.id = "zsa-lrb-nextblank"; blankButton.classList.add("zsa-lrb-tool--blank"); blankButton.hidden = true;
    var note = node("span", "toolnote", ""); note.id = "zsa-lrb-toolnote";
    return add(bar, sub, sup, more, tray, blankButton, note);
  }
  function recall(name, text) { if (!model.filled(text)) return null; return add(node("p", "recall"), node("strong", "", name + ": "), document.createTextNode(text.trim())); }

  // ---------- Data: the table, the pictures ----------
  function tableEditor() {
    var wrap = node("div", "tablewrap"), table = node("table", "table"), data = state.table;
    wrap.tabIndex = -1;
    function rebuild(row, col) {
      var host = $("tablehost"); clear(host); add(host, tableEditor());
      if (row !== undefined) { var target = host.querySelector('input[data-r="' + row + '"][data-c="' + col + '"]'); if (target) target.focus(); }
      changed();
    }
    function input(value, r, c) {
      var i = node("input", "cell"); i.type = "text"; i.value = value; i.maxLength = model.LIMIT.cell; i.spellcheck = false; i.setAttribute("autocomplete", "off");
      i.setAttribute("data-r", r); i.setAttribute("data-c", c);
      function name() { i.setAttribute("aria-label", r < 0 ? t("Heading of column {n}", {n: c + 1}) : t("Row {r}, {column}", {r: r + 1, column: data.head[c].trim() || t("column {n}", {n: c + 1})})); }
      name(); if (r < 0) i.placeholder = c === 0 ? t("Time (s)") : c === 1 ? t("Height (cm)") : t("Name (unit)");
      i.addEventListener("focus", name);
      i.addEventListener("input", function () { if (r < 0) data.head[c] = i.value; else data.rows[r][c] = i.value; limits(); changed(); });
      i.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (r + 1 < data.rows.length) wrap.querySelector('input[data-r="' + (r + 1) + '"][data-c="' + c + '"]').focus();
        else if (data.rows.length < model.LIMIT.rows) { data.rows.push(data.head.map(function () { return ""; })); rebuild(r + 1, c); }
      });
      i.addEventListener("paste", function (e) {
        var rows = e.clipboardData && model.parseTable(e.clipboardData.getData("text/plain"));
        if (!rows) return;
        e.preventDefault();
        var placed = model.placeRows(data, rows, r, c); state.table = placed.table; rebuild(r, c);
        var said = placed.cut ? t("Pasted, but some of it did not fit. The table holds {c} columns and {r} rows.", {c: model.LIMIT.cols, r: model.LIMIT.rows}) : t("Pasted {n} rows.", {n: rows.length});
        $("tablenote").textContent = said; speak(said);
      });
      return i;
    }
    var hr = document.createElement("tr"); add(table, add(document.createElement("thead"), hr));
    data.head.forEach(function (h, c) { var th = document.createElement("th"); th.scope = "col"; add(hr, add(th, input(h, -1, c))); });
    var body = document.createElement("tbody"); add(table, body);
    data.rows.forEach(function (r, n) { var tr = document.createElement("tr"); r.forEach(function (v, c) { add(tr, add(document.createElement("td"), input(v, n, c))); }); add(body, tr); });
    var caption = node("caption", "", t("Your data table")); caption.className = "zsa-sr-only"; table.insertBefore(caption, table.firstChild);
    var bar = node("div", "tablebar");
    function size(text, name, press) { var b = button(text, "zsa-lrb-small", press); b.setAttribute("aria-label", name); return add(bar, b).lastChild; }
    var rowMore = size("+ " + t("Row"), t("Add a row"), function () { data.rows.push(data.head.map(function () { return ""; })); rebuild(data.rows.length - 1, 0); }),
      colMore = size("+ " + t("Column"), t("Add a column"), function () { data.head.push(""); data.rows.forEach(function (r) { r.push(""); }); rebuild(-1, data.head.length - 1); }),
      rowLess = size("− " + t("Row"), t("Remove the last row"), function () { data.rows.pop(); rebuild(data.rows.length - 1, 0); }),
      colLess = size("− " + t("Column"), t("Remove the last column"), function () { data.head.pop(); data.rows.forEach(function (r) { r.pop(); }); rebuild(-1, data.head.length - 1); });
    // Only an empty row or column can be removed, so this looks again after every key.
    function limits() {
      rowMore.disabled = data.rows.length >= model.LIMIT.rows; colMore.disabled = data.head.length >= model.LIMIT.cols;
      rowLess.disabled = data.rows.length <= 1 || data.rows[data.rows.length - 1].some(model.filled);
      colLess.disabled = data.head.length <= 1 || model.filled(data.head[data.head.length - 1]) || data.rows.some(function (r) { return model.filled(r[r.length - 1]); });
    }
    limits();
    return add(node("div", "tablebox"), add(wrap, table), bar);
  }
  // A picture is drawn again at a sensible size in the page. That keeps it small and drops what a phone hides in a
  // photo (where and when it was taken).
  function addPicture(file) {
    if (state.pics.length >= model.LIMIT.pics) return Promise.resolve(t("Your report can hold {n} pictures.", {n: model.LIMIT.pics}));
    var bad = t("That file did not open as a picture. Use a PNG or JPG.");
    if (!file || !/^image\//.test(file.type) || /svg/.test(file.type) || typeof createImageBitmap !== "function") return Promise.resolve(bad);
    return createImageBitmap(file).then(function (bitmap) {
      var src = "", w = 0, h = 0;
      [1400, 1000, 700].some(function (max) {
        var k = Math.min(1, max / Math.max(bitmap.width, bitmap.height)), canvas = document.createElement("canvas"), g = canvas.getContext("2d");
        w = canvas.width = Math.max(1, Math.round(bitmap.width * k)); h = canvas.height = Math.max(1, Math.round(bitmap.height * k));
        g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = "high"; g.drawImage(bitmap, 0, 0, w, h);
        var png = file.type === "image/jpeg" ? "" : canvas.toDataURL("image/png");
        src = png && png.length < 500000 ? png : canvas.toDataURL("image/jpeg", .86);
        return src.length < 900000;
      });
      if (bitmap.close) bitmap.close();
      if (!model.goodPicture(src)) return bad;
      state.pics.push({src: src, w: w, h: h, caption: "", alt: ""}); changed();
      return "";
    }, function () { return bad; });
  }
  function addPictures(files) {
    var list = Array.from(files).filter(function (f) { return /^image\//.test(f.type); }), before = state.pics.length;
    if (!list.length) list = Array.from(files).slice(0, 1);
    return list.reduce(function (wait, f) { return wait.then(function (said) { return said ? said : addPicture(f); }); }, Promise.resolve("")).then(function (said) {
      var added = state.pics.length - before;
      if (state.step !== "data") go("data"); else renderPictures();
      var text = said || (added === 1 ? t("Picture added.") : t("{n} pictures added.", {n: added}));
      $("picnote").textContent = text; speak(text);
      var first = $("pic-caption-" + before); if (added && first) first.focus();
    });
  }
  function renderPictures() {
    var host = $("pics"); if (!host) return; clear(host);
    state.pics.forEach(function (p, n) {
      var card = node("li", "pic"), img = node("img", "picimg"); img.src = p.src; img.alt = p.alt || t("Picture {n}", {n: n + 1}); img.width = p.w; img.height = p.h;
      function line(key, name, hint) {
        var i = node("input", "input"); i.type = "text"; i.id = "zsa-lrb-pic-" + key + "-" + n; i.value = p[key]; i.maxLength = model.LIMIT.caption; i.spellcheck = false; i.placeholder = hint; i.setAttribute("autocomplete", "off");
        i.addEventListener("input", function () { p[key] = i.value; if (key === "alt") img.alt = i.value || t("Picture {n}", {n: n + 1}); changed(); });
        return [label(name, i), i];
      }
      var a = line("caption", t("Title of picture {n}", {n: n + 1}), t("What does it show?")), b = line("alt", t("Describe picture {n} for someone who cannot see it", {n: n + 1}), t("The line goes up from left to right."));
      var remove = iconButton("x", t("Remove picture {n}", {n: n + 1}), "zsa-lrb-small", function () { state.pics.splice(n, 1); changed(); renderPictures(); $("picnote").textContent = t("Picture removed."); speak(t("Picture removed.")); $("addpic").focus(); });
      add(host, add(card, img, add(node("div", "picfields"), a[0], a[1], b[0], b[1], remove)));
    });
    $("addpic").disabled = state.pics.length >= model.LIMIT.pics;
  }
  function dataCard(card) {
    var caption = node("input", "input"); caption.type = "text"; caption.id = "zsa-lrb-caption"; caption.value = state.table.caption; caption.maxLength = model.LIMIT.caption; caption.spellcheck = false; caption.setAttribute("autocomplete", "off"); caption.placeholder = t("What does your table show?");
    caption.addEventListener("input", function () { state.table.caption = caption.value; changed(); });
    var host = node("div"); host.id = "zsa-lrb-tablehost"; add(host, tableEditor());
    var note = node("p", "note", t("You can paste a table from Google Sheets, a lab or a CSV file into any box.")); note.id = "zsa-lrb-tablenote";
    var file = node("input"); file.type = "file"; file.id = "zsa-lrb-file"; file.accept = "image/png,image/jpeg,image/webp,image/gif"; file.multiple = true; file.hidden = true; file.setAttribute("aria-label", t("Choose pictures"));
    file.addEventListener("change", function () { if (file.files.length) addPictures(file.files); file.value = ""; });
    var pics = node("ul", "pics"); pics.id = "zsa-lrb-pics";
    var addPic = iconButton("pic", t("Add a graph or photo"), "zsa-btn", function () { file.click(); }); addPic.id = "zsa-lrb-addpic";
    var graph = document.createElement("a"); graph.className = "zsa-btn"; graph.href = i18n.url("https://activities.zornscience.org/virtual-lab-graphing/"); graph.target = "_blank"; graph.rel = "noopener"; add(graph, icon("chart"), node("span", "", t("Make a graph (new tab)")));
    var picNote = node("p", "note", t("Or paste a picture here with Ctrl+V.")); picNote.id = "zsa-lrb-picnote";
    add(card, label(t("Title of table 1"), caption), caption, host, note, pics, add(node("div", "row"), addPic, graph, file), picNote);
    renderPictures();
  }

  // ---------- Evidence and the other sections ----------
  function numberPicker() {
    if (!model.tableFilled(state.table)) return null;
    var box = node("details", "picker"), sum = node("summary", "", t("Use a number from my table")), wrap = node("div", "tablewrap"), table = node("table", "picktable");
    box.open = state.table.rows.length <= 8;
    var used = state.table.head.map(function (h, c) { return c; }).filter(function (c) { return model.filled(state.table.head[c]) || state.table.rows.some(function (r) { return model.filled(r[c]); }); });
    var hr = document.createElement("tr"); used.forEach(function (c) { var th = node("th", "", state.table.head[c]); th.scope = "col"; add(hr, th); });
    var body = document.createElement("tbody");
    state.table.rows.forEach(function (r, n) {
      if (!r.some(model.filled)) return;
      var tr = document.createElement("tr");
      used.forEach(function (c) {
        var td = document.createElement("td");
        if (model.filled(r[c])) {
          var value = model.valueWithUnit(state.table, n, c), b = button(r[c], "zsa-lrb-pick", function () { put(value); });
          b.addEventListener("mousedown", function (e) { e.preventDefault(); });
          b.setAttribute("aria-label", t("Use {value}", {value: value})); add(td, b);
        }
        add(tr, td);
      });
      add(body, tr);
    });
    return add(box, sum, add(wrap, add(table, add(document.createElement("thead"), hr), body)));
  }
  function evidenceCard(card) {
    var claim = recall(t("Your claim"), state.text.claim); if (claim) add(card, claim);
    var list = node("ol", "evidence");
    state.evidence.forEach(function (e, n) {
      var box = textBox("f-evidence-" + n, e, 2, function (v) { state.evidence[n] = v; }), li = document.createElement("li"), top = node("div", "evidencetop");
      add(top, label(t("Evidence {n}", {n: n + 1}), box));
      if (state.evidence.length > 1) { var rm = button("", "zsa-lrb-remove", function () { state.evidence.splice(n, 1); changed(); render(); var b = $("addevidence"); (b.hidden ? $("f-evidence-0") : b).focus(); }); add(rm, icon("x")); rm.setAttribute("aria-label", t("Remove evidence {n}", {n: n + 1})); add(top, rm); }
      add(list, add(li, top, box));
    });
    var more = iconButton("plus", t("Add evidence"), "zsa-lrb-small", function () { state.evidence.push(""); changed(); render(); $("f-evidence-" + (state.evidence.length - 1)).focus(); });
    more.id = "zsa-lrb-addevidence"; more.hidden = state.evidence.length >= model.LIMIT.evidence;
    var bar = toolbar(); bar.insertBefore(more, bar.firstChild);
    add(card, list, bar, numberPicker());
  }
  function writeCard(card, id) {
    if (id === "data") { dataCard(card); return; }
    if (id === "evidence") { evidenceCard(card); return; }
    if (id === "question") {
      var title = node("input", "input"); title.type = "text"; title.id = "zsa-lrb-f-title"; title.value = state.text.title; title.maxLength = model.LIMIT.title; title.spellcheck = false; title.setAttribute("autocomplete", "off"); title.placeholder = t("Name your lab");
      title.addEventListener("input", function () { state.text.title = title.value; changed(); });
      var q = textBox("f-question", state.text.question, 3, function (v) { state.text.question = v; });
      add(card, label(t("Your question"), q), q, toolbar(), label(t("Report title"), title), title);
      return;
    }
    if (id === "claim") { var ask = recall(t("Your question"), state.text.question); if (ask) add(card, ask); }
    if (id === "reasoning") {
      var c = recall(t("Your claim"), state.text.claim), ev = recall(t("Your evidence"), doc.join(state.evidence));
      if (c || ev) add(card, add(node("div", "recalls"), c, ev));
      var idea = textBox("f-idea", state.text.idea, 2, function (v) { state.text.idea = v; }), link = textBox("f-link", state.text.link, 3, function (v) { state.text.link = v; });
      add(card, label(t("The science idea: which rule, law or model explains this?"), idea), idea, label(t("The connection: how does that idea explain your evidence?"), link), link, toolbar());
      return;
    }
    var box = textBox("f-" + id, state.text[id], id === "procedure" ? 6 : id === "claim" ? 3 : 4, function (v) { state.text[id] = v; });
    add(card, label(t(content.sections[id].name), box, "sr"), box, toolbar());
    box.previousSibling.className = "zsa-sr-only";
  }

  // ---------- Help: starters that fade, an example from another lab, a check ----------
  function findingText(f) {
    var values = {}; Object.keys(f.values).forEach(function (k) { values[k] = f.values[k]; });
    if (f.key === "data-unit" && !values.name) values.name = t("this column");
    return t(content.findings[f.key], values);
  }
  function renderHelp() {
    var host = $("help"), id = state.step; if (!host) return;
    var part = content.sections[id], hasFrames = part.frames.length > 0, open = openCount(id); clear(host);
    if (help === "frames" && !hasFrames) help = "example";
    var tabs = node("div", "helptabs"); tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", t("Help with this part"));
    [["frames", "Starters"], ["example", "Example"], ["check", "Check"]].forEach(function (x) {
      if (x[0] === "frames" && !hasFrames) return;
      var b = button(t(x[1]), "zsa-lrb-helptab", function () { help = x[0]; renderHelp(); $("help-" + x[0]).focus(); }); b.id = "zsa-lrb-help-" + x[0]; b.setAttribute("aria-pressed", String(help === x[0]));
      if (x[0] === "check") checkTab(b, open);
      add(tabs, b);
    });
    add(host, tabs);
    var panel = node("div", "panel"); add(host, panel);
    if (help === "frames") {
      var dial = node("div", "dial"); dial.setAttribute("role", "group"); dial.setAttribute("aria-label", t("How much help"));
      [["frames", "Sentence frames"], ["words", "Connecting words"], ["none", "On my own"]].forEach(function (x) {
        var b = button(t(x[1]), "zsa-lrb-dialbtn", function () { state.support = x[0]; changed(); renderHelp(); $("dial-" + x[0]).focus(); }); b.id = "zsa-lrb-dial-" + x[0]; b.setAttribute("aria-pressed", String(state.support === x[0])); add(dial, b);
      });
      add(panel, dial);
      var chips = function (list, target, big) {
        var ul = node("ul", big ? "frames" : "words");
        list.forEach(function (s) { var b = button(t(s), "zsa-lrb-chip", function () { put(t(s), target && $(target)); }); b.addEventListener("mousedown", function (e) { e.preventDefault(); }); add(ul, add(document.createElement("li"), b)); });
        return ul;
      };
      if (state.support === "none") add(panel, node("p", "note", t("No starters. Write it your way, then press Check.")));
      else if (state.support === "words") add(panel, node("p", "note", part.words.length ? t("Tap a word to add it.") : t("No connecting words for this part.")), chips(part.words));
      else {
        add(panel, node("p", "note", t("Tap one, then fill in the blanks. Change any word you like.")));
        if (id === "reasoning") add(panel, node("p", "group", t("The science idea")), chips(part.frames, "f-idea", true), node("p", "group", t("The connection")), chips(part.linkFrames, "f-link", true));
        else add(panel, chips(part.frames, "", true));
      }
    } else if (help === "example") {
      add(panel, node("p", "note", t("From a different lab: does cloth color change how much it warms up? The data are made up.")));
      var pair = node("div", "pair");
      [["weak", "Not there yet"], ["strong", "Strong"]].forEach(function (x) {
        var b = button(t(x[1]), "zsa-lrb-dialbtn", function () { exampleSide = x[0]; renderHelp(); $("ex-" + x[0]).focus(); }); b.id = "zsa-lrb-ex-" + x[0]; b.setAttribute("aria-pressed", String(exampleSide === x[0])); add(pair, b);
      });
      pair.setAttribute("role", "group"); pair.setAttribute("aria-label", t("Example")); pair.classList.add("zsa-lrb-dial");
      var quote = node("blockquote", "example zsa-lrb-example--" + exampleSide, part.table && exampleSide === "strong" ? undefined : t(part[exampleSide]));
      if (part.table && exampleSide === "strong") add(quote, exampleTable(part));
      add(panel, pair, quote);
      add(panel, node("p", "note", exampleSide === "weak" ? t("What is missing? Decide, then look at the strong one.") : t(part.why)));
    } else {
      var found2 = model.check(state, id), empty = found2.length && found2[0].key === "empty";
      if (empty) add(panel, node("p", "note", t("Write something first. Then this looks for missing parts.")));
      else if (found2.length) add(panel, findingList(found2, null));
      else add(panel, add(node("p", "clear"), icon("ok"), node("span", "", t("Nothing missing that this page can see."))));
      var set = node("fieldset", "checks"); add(set, node("legend", "", t("Now read it yourself. Is this true?")));
      part.checks.forEach(function (c, n) {
        var l = node("label", "checkrow"), i = document.createElement("input"); i.type = "checkbox"; i.checked = !!(state.ticks[id] && state.ticks[id][n]);
        i.addEventListener("change", function () { var now = (state.ticks[id] || []).slice(); part.checks.forEach(function (x, k) { now[k] = !!now[k]; }); now[n] = i.checked; state.ticks[id] = now; changed(); });
        add(set, add(l, i, node("span", "", t(c))));
      });
      add(panel, set, add(node("p", "further"), node("strong", "", t("Go further") + ": "), document.createTextNode(t(part.further))));
    }
  }
  function exampleTable(part) {
    var table = node("table", "exampletable"), body = document.createElement("tbody"), head = document.createElement("thead");
    add(table, node("caption", "", t(part.strong)), head, body);
    part.table.forEach(function (r, n) {
      var tr = document.createElement("tr");
      r.forEach(function (c) { var el = document.createElement(n ? "td" : "th"); el.textContent = t(c); if (!n) el.scope = "col"; add(tr, el); });
      add(n ? body : head, tr);
    });
    return add(node("div", "exampletablewrap"), table);
  }
  function findingList(list, id) {
    var ul = node("ul", "findings");
    list.forEach(function (f) {
      var li = document.createElement("li"); add(li, icon("look"), node("span", "", findingText(f)));
      if (id) { var b = button(t("Open"), "zsa-lrb-small", function () { go(id); help = "check"; renderHelp(); }); b.setAttribute("aria-label", t("Open {part}", {part: nameOf(id)})); add(li, b); }
      add(ul, li);
    });
    return ul;
  }

  // ---------- The finished report ----------
  function labels() {
    var out = {report: t("Lab Report"), table: t("Table"), figure: t("Figure"), sections: {}};
    model.ORDER.forEach(function (id) { out.sections[id] = t(content.sections[id].heading); });
    return out;
  }
  function blocks() { return doc.blocks(state, labels()); }
  function written(el, text) { model.runs(text).forEach(function (r) { el.appendChild(r.kind ? node(r.kind, "", r.text) : document.createTextNode(r.text)); }); return el; }
  function renderPaper() {
    var paper = $("paper"); clear(paper);
    blocks().forEach(function (b) {
      if (b.type === "title") add(paper, written(node("h3", "papertitle"), b.text), nameLine());
      else if (b.type === "heading") add(paper, written(node("h4", "paperhead"), b.text));
      else if (b.type === "text") add(paper, written(node("p", "papertext"), b.text));
      else if (b.type === "caption") add(paper, written(node("p", "papercaption"), b.text));
      else if (b.type === "picture") { var img = node("img", "paperimg"); img.src = b.src; img.alt = b.alt; img.width = b.w; img.height = b.h; add(paper, img); }
      else {
        var table = node("table", "papertable"), hr = document.createElement("tr"), body = document.createElement("tbody");
        b.head.forEach(function (c) { var th = document.createElement("th"); th.scope = "col"; add(hr, written(th, c)); });
        b.rows.forEach(function (r) { var tr = document.createElement("tr"); r.forEach(function (c) { add(tr, written(document.createElement("td"), c)); }); add(body, tr); });
        add(paper, add(node("div", "tablewrap"), add(table, add(document.createElement("thead"), hr), body)));
      }
    });
    if (blocks().length === 1) add(paper, node("p", "papertext", t("Your writing will show here.")));
  }
  function nameLine() { return node("p", "nameline", t("Name") + " ____________________   " + t("Date") + " ____________   " + t("Period") + " ______"); }
  function download(data, type, name) {
    var url = URL.createObjectURL(new Blob([data], {type: type})), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
  }
  function result(key) { copied = key; renderResult(); }
  function renderResult() {
    var host = $("result"); if (!host) return; clear(host); host.hidden = !copied;
    var STEPS = {
      copy: ["Copied. Now put it in Google Docs:", ["Open a new Google Doc.", "Press Ctrl+V. On a Mac, press Command+V.", "Add your name, then check the spelling."]],
      docx: ["Downloaded. Now turn it in:", ["In Google Classroom, press Add or create, then File, and pick your download.", "To edit it first, open it from Google Drive with Google Docs.", "Add your name, then check the spelling."]],
      failed: ["This browser did not let the page copy.", ["Use Download instead. It holds the same report."]],
      saved: ["Saved a file to finish later:", ["Keep it in Google Drive or on your own drive.", "On any computer, press My work, then Open a saved file.", "To turn in your report, use Copy or Download instead."]]
    }[copied];
    if (!STEPS) return;
    add(host, node("p", "resulthead", t(STEPS[0])));
    var ol = document.createElement("ol"); STEPS[1].forEach(function (s) { add(ol, node("li", "", t(s))); }); add(host, ol);
  }
  function copyReport() {
    var list = blocks(), html = doc.html(list, i18n.lang === "es" ? "es-MX" : "en"), text = doc.text(list);
    function other() {
      // Older browsers: the same rich text through a copy event.
      var ok = false;
      function fill(e) { e.preventDefault(); e.clipboardData.setData("text/html", html); e.clipboardData.setData("text/plain", text); ok = true; }
      document.addEventListener("copy", fill); try { document.execCommand("copy"); } catch (err) { ok = false; } document.removeEventListener("copy", fill);
      result(ok ? "copy" : "failed");
    }
    if (!navigator.clipboard || !navigator.clipboard.write || typeof ClipboardItem !== "function") { other(); return; }
    navigator.clipboard.write([new ClipboardItem({"text/html": new Blob([html], {type: "text/html"}), "text/plain": new Blob([text], {type: "text/plain"})})]).then(function () { result("copy"); }, other);
  }
  function fileBase() { return doc.fileName(state.text.title, t("lab-report")); }
  function saveFile() { download(JSON.stringify({app: "zornscience-lab-report", report: state}), "application/json", fileBase() + "-" + t("to-finish") + ".json"); result("saved"); }
  function renderNotes() {
    var host = $("notes"); if (!host) return; clear(host);
    var all = [], missing = [];
    model.sections(state).forEach(function (id) { var f = model.check(state, id); if (f.length && f[0].key === "empty") missing.push(id); else if (f.length) all.push([id, f]); });
    var total = all.reduce(function (n, x) { return n + x[1].length; }, 0) + missing.length;
    if (!total) { add(host, add(node("p", "clear"), icon("ok"), node("span", "", t("Nothing missing that this page can see. Read it out loud once.")))); }
    else {
      add(host, node("p", "noteshead", total === 1 ? t("1 thing to look at") : t("{n} things to look at", {n: total})));
      if (missing.length) {
        var row = node("div", "missing"); add(row, node("span", "", t("Not written yet") + ":"));
        missing.forEach(function (id) { add(row, button(nameOf(id), "zsa-lrb-small", function () { go(id); })); });
        add(host, row);
      }
      all.forEach(function (x) { add(host, node("p", "group", nameOf(x[0])), findingList(x[1], x[0])); });
    }
    add(host, node("p", "note", t("This looks for missing parts. It cannot tell if your science is right, and it is not a grade.")));
  }
  function reportCard(card) {
    add(card, node("p", "ask", t("Check it, then take it with you.")));
    var acts = node("div", "actions");
    add(acts, iconButton("copy", t("Copy for Google Docs"), "zsa-btn zsa-btn--primary", copyReport), iconButton("down", t("Download for Docs or Word"), "zsa-btn", function () { download(doc.docx(blocks(), i18n.lang), "application/vnd.openxmlformats-officedocument.wordprocessingml.document", fileBase() + ".docx"); result("docx"); }), iconButton("print", t("Print"), "zsa-btn", function () { window.print(); }));
    var res = node("div", "result"); res.id = "zsa-lrb-result"; res.setAttribute("role", "status"); res.hidden = true;
    var notes = node("div", "notes"); notes.id = "zsa-lrb-notes";
    add(card, acts, res, notes);
  }

  // ---------- One card at a time ----------
  function render() {
    renderModes(); renderStage(); showSaved();
    var card = $("card"), id = state.step, all = steps(), at = all.indexOf(id); clear(card);
    root.classList.toggle("zsa-lrb--report", id === "report");
    if (welcome) {
      var hi = node("div", "welcome"); add(hi, node("p", "", t("Welcome back. This is the report from this browser. Not yours? Erase it.")),
        add(node("div", "welcomebar"), button(t("Keep going"), "zsa-lrb-small", function () { welcome = false; render(); focusHeading(); }), button(t("Erase it"), "zsa-lrb-small", function () { askErase(); })));
      add(card, hi);
    }
    var head = node("div", "cardhead"), h = node("h2", "", nameOf(id)); h.tabIndex = -1;
    add(head, h, node("p", "place", t("{n} of {total}", {n: at + 1, total: all.length}))); add(card, head);
    if (id === "report") reportCard(card);
    else {
      var part = content.sections[id], tip = node("p", "tip", t(part.tip)); tip.id = "zsa-lrb-tip";
      add(card, node("p", "ask", t(part.ask)), tip);
      writeCard(card, id);
      var helpBox = node("div", "help"); helpBox.id = "zsa-lrb-help"; add(card, helpBox);
      if (id === "question" && !shared && !welcome) add(card, sharedSwitch("card"));
    }
    var nav = node("div", "nav");
    if (at > 0) add(nav, iconButton("back", t("Back"), "zsa-btn", function () { go(all[at - 1]); }));
    if (at < all.length - 1) { var next = button("", "zsa-btn zsa-btn--primary zsa-lrb-next", function () { go(all[at + 1]); }); add(next, node("span", "", t("Next: {name}", {name: nameOf(all[at + 1])})), icon("next")); add(nav, next); }
    add(card, nav);
    $("sheet").hidden = id !== "report";
    renderPaper();
    if (id === "report") { renderNotes(); renderResult(); } else renderHelp();
    nextBlankButton();
  }
  function focusHeading() { var h = $("card").querySelector("h2"); if (h) h.focus({preventScroll: true}); }
  // After typing: the bridge, the steps and the check follow, and the box keeps its cursor.
  function refresh() {
    renderStage(); renderPaper();
    if (state.step === "report") { renderNotes(); return; }
    if (help === "check") { if (!$("help").contains(document.activeElement)) renderHelp(); return; }
    if ($("help-check")) checkTab($("help-check"), openCount(state.step));
  }

  // ---------- My work: where it is kept, a shared computer, a file, erase ----------
  function sharedSwitch(where) {
    var l = node("label", "checkrow zsa-lrb-shared"), i = document.createElement("input"); i.type = "checkbox"; i.id = "zsa-lrb-shared-" + where; i.checked = shared;
    i.addEventListener("change", function () { shared = i.checked; save(); if (kept && (shared || saved !== "no")) keep.erase(!shared); ["card", "dialog"].forEach(function (w) { if ($("shared-" + w)) $("shared-" + w).checked = shared; }); speak($("saved").textContent); });
    return add(l, i, node("span", "", t("Shared computer? Erase my report when I close this tab.")));
  }
  var work = $("dialog-work"), eraser = $("dialog-erase"), partsDialog = $("dialog-parts");
  function renderDialogs() {
    var host = $("work-shared"); clear(host); add(host, sharedSwitch("dialog")); $("work-status").textContent = "";
    var list = $("parts-list"); clear(list);
    model.ORDER.forEach(function (id) {
      var always = model.CORE.indexOf(id) >= 0, l = node("label", "checkrow"), i = document.createElement("input"); i.type = "checkbox"; i.checked = always || state.extra[id]; i.disabled = always;
      i.addEventListener("change", function () { state.extra[id] = i.checked; if (steps().indexOf(state.step) < 0) state.step = "question"; changed(); render(); });
      add(list, add(l, i, node("span", "", t(content.sections[id].name))));
    });
  }
  function askErase() { if (work.open) work.close(); eraser.showModal(); $("erase-no").focus(); }
  $("mode-cer").addEventListener("click", function () { setMode("cer"); });
  $("mode-full").addEventListener("click", function () { setMode("full"); });
  $("parts").addEventListener("click", function () { renderDialogs(); partsDialog.showModal(); });
  $("mywork").addEventListener("click", function () { flush(); renderDialogs(); work.showModal(); });
  $("erase").addEventListener("click", askErase);
  $("work-erase").addEventListener("click", askErase);
  $("work-save").addEventListener("click", function () { if (model.isEmpty(state)) { $("work-status").textContent = t("There is nothing to save yet."); return; } saveFile(); $("work-status").textContent = t("Saved. Look in your downloads."); });
  $("work-open").addEventListener("click", function () { $("work-file").click(); });
  $("work-file").addEventListener("change", function () {
    var file = this.files[0], input = this; if (!file) return;
    var bad = function () { $("work-status").textContent = t("That is not a saved lab report. Pick the file that ends in .json."); input.value = ""; };
    if (file.size > 8000000) { bad(); return; }
    file.text().then(function (text) {
      var parsed = null; try { parsed = JSON.parse(text); } catch (err) { parsed = null; }
      var next = parsed && parsed.app === "zornscience-lab-report" ? model.clean(parsed.report) : null;
      if (!next) { bad(); return; }
      if (!model.isEmpty(state) && !window.confirm(t("Replace the report on this page with the one in the file?"))) { input.value = ""; return; }
      state = next; welcome = false; input.value = ""; save(); work.close(); render(); focusHeading(); speak(t("Your report is open."));
    }, bad);
  });
  root.querySelectorAll("[data-zsa-lrb-close]").forEach(function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });
  $("erase-yes").addEventListener("click", function () {
    clearTimeout(saveTimer); saveTimer = null; var mode = state.mode; state = model.blank(); state.mode = mode; welcome = false; copied = ""; keep.erase(shared); kept = false; saved = "yes"; eraser.close(); render(); focusHeading(); speak(t("Your report is erased."));
  });

  // ---------- Pictures pasted or dropped anywhere on the page ----------
  document.addEventListener("paste", function (e) {
    var files = e.clipboardData && e.clipboardData.files;
    // A copied range of a spreadsheet can carry a picture of itself; the table paste above has already used it.
    if (e.defaultPrevented || !files || !files.length || e.clipboardData.getData("text/plain")) return;
    e.preventDefault(); addPictures(files);
  });
  ["dragover", "drop"].forEach(function (name) {
    document.addEventListener(name, function (e) {
      if (!e.dataTransfer || Array.from(e.dataTransfer.types).indexOf("Files") < 0) return;
      e.preventDefault(); if (name === "drop" && e.dataTransfer.files.length) addPictures(e.dataTransfer.files);
    });
  });

  i18n.onChange = function () {
    staticText.forEach(function (p) { var text = p[1].trim(); p[0].textContent = p[1].replace(text, t(text)); });
    staticAttrs.forEach(function (p) { p[0].setAttribute(p[1], t(p[2])); });
    root.querySelectorAll("a[href]").forEach(function (a) { if (!a.closest(".zsa-languages") && !a.getAttribute("href").startsWith("#") && !/^(mailto:|https:\/\/zornscience\.org\/)/.test(a.href)) a.href = i18n.url(a.href); });
    render();
  };
  render();
}());
