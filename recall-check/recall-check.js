// Recall Check: a 2 minute timer, a text box for what a student remembers, and a way to compare it with the lesson's
// Big Ideas. Nothing is stored, sent or put in the address: the text lives only in the page's two text boxes. The
// model comes from model.js and the words from copy.js through one-use events. The page reads the clock only to run
// the timer. The ?from= address is read to link back to the lesson (and its #big-ideas section) on zornscience.org.
(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="recall-check"]');
  if (!root) return;
  function ask(name) {
    var value;
    root.dispatchEvent(new CustomEvent(name, {detail: {receive: function (v) { value = v; }}}));
    return value;
  }
  var model = ask("zsa:request-model"), copy = ask("zsa:request-copy"), i18n = ask("zsa:request-i18n");
  if (!model || !copy) return;

  // The English text of the static markup, kept so the page can switch language in place without reloading
  // (a reload would clear what the student wrote).
  var staticText = [], staticAttrs = [];
  (function snapshot(el) {
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(el.tagName) || el.hasAttribute("data-zsa-about")) return;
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
  function $(id) { return root.querySelector("#zsa-rc-" + id); }
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  var live = $("live");
  function speak(text) {
    live.textContent = "";
    setTimeout(function () { live.textContent = text; }, 50);
  }

  var recall = $("recall"), fixes = $("fixes");

  // ---------- Address: ?from= is a zornscience.org lesson; it gives the back link and the Big Ideas link ----------
  var openLink = $("open"), noOpen = $("noopen");
  (function () {
    var raw = new URLSearchParams(window.location.search).get("from"), back = $("back");
    openLink.target = "_blank";
    if (!raw) return;
    try {
      var u = new URL(raw);
      if (u.protocol !== "https:" || u.hostname !== "zornscience.org" || u.port || u.username || u.password) return;
      if (back) {
        back.href = u.href;
        if (!root.classList.contains("zsa--embedded")) back.hidden = false;
      }
      u.hash = "big-ideas";
      openLink.href = u.href;
      openLink.hidden = false;
      noOpen.hidden = true;
    } catch (err) { /* not a URL */ }
  }());

  // ---------- Timer ----------
  var state = "idle";            // idle, running, paused, done
  var elapsedBefore = 0, startedAt = 0, ticker = null, lastLeft = model.TOTAL_SECONDS;
  var clock = $("clock"), startButton = $("start");
  function elapsed() { return state === "running" ? elapsedBefore + (Date.now() - startedAt) : elapsedBefore; }
  function renderTimer() {
    var left = model.secondsLeft(elapsed());
    clock.textContent = model.format(left);
    startButton.textContent = state === "running" ? t("Pause") : state === "paused" ? t("Resume") : t("Start 2 minutes");
    startButton.classList.toggle("zsa-btn--primary", state !== "running");
  }
  function stopTicker() { if (ticker !== null) { clearInterval(ticker); ticker = null; } }
  function tick() {
    var left = model.secondsLeft(elapsed()), mark = model.milestone(lastLeft, left);
    lastLeft = left;
    if (left <= 0) {
      stopTicker(); state = "done"; elapsedBefore = model.TOTAL_SECONDS * 1000;
    }
    renderTimer();
    if (mark === 60) speak(t("One minute left."));
    else if (mark === 30) speak(t("30 seconds left."));
    else if (mark === 0) speak(t("Time is up. You can keep writing, or go to step 2."));
  }
  function startTicker() { stopTicker(); ticker = setInterval(tick, 250); }
  startButton.addEventListener("click", function () {
    if (state === "running") {
      elapsedBefore = elapsed(); state = "paused"; stopTicker(); renderTimer(); speak(t("Timer paused."));
    } else {
      if (state === "done") { elapsedBefore = 0; lastLeft = model.TOTAL_SECONDS; }
      startedAt = Date.now(); state = "running"; startTicker(); renderTimer();
    }
  });
  function resetTimer(quiet) {
    stopTicker(); state = "idle"; elapsedBefore = 0; lastLeft = model.TOTAL_SECONDS; renderTimer();
    if (!quiet) speak(t("Timer reset."));
  }
  $("reset").addEventListener("click", function () { resetTimer(false); });

  // ---------- Word count ----------
  function renderCount() {
    var n = model.wordCount(recall.value);
    $("count").textContent = n === 1 ? t("1 word") : t("{n} words", {n: n});
  }
  recall.addEventListener("input", renderCount);

  // ---------- Big Ideas comparison ----------
  var marks = [], list = $("ideas"), resultEl = $("result");
  var CHOICES = [["full", "I wrote it"], ["part", "I wrote part of it"], ["missed", "I missed it"]];
  function resetMarks() { marks = []; for (var i = 0; i < model.START_IDEAS; i++) marks.push(""); }
  function renderIdeas(focusIndex) {
    clear(list);
    marks.forEach(function (mark, i) {
      var li = node("li", "zsa-rc-idea"), set = node("fieldset", "zsa-rc-set");
      set.appendChild(node("legend", "", t("Big Idea {n}", {n: i + 1})));
      var group = node("div", "zsa-rc-choices");
      CHOICES.forEach(function (choice) {
        var label = node("label", "zsa-rc-choice"), input = document.createElement("input");
        input.type = "radio"; input.name = "zsa-rc-idea-" + i; input.value = choice[0];
        input.checked = mark === choice[0];
        input.addEventListener("change", function () { marks[i] = choice[0]; renderResult(true); });
        label.appendChild(input); label.appendChild(node("span", "", t(choice[1])));
        group.appendChild(label);
      });
      set.appendChild(group); li.appendChild(set); list.appendChild(li);
    });
    $("add").disabled = marks.length >= model.MAX_IDEAS;
    $("remove").disabled = marks.length <= model.MIN_IDEAS;
    if (focusIndex !== undefined) {
      var first = list.querySelectorAll(".zsa-rc-set")[focusIndex];
      if (first) first.querySelector("input").focus();
    }
    renderResult(false);
  }
  function renderResult(announce) {
    var s = model.summarize(marks), advice = model.advice(s), text;
    if (advice === "none") text = t("Rate each Big Idea to see your result.");
    else if (advice === "some") text = t("{rated} of {total} rated so far.", {rated: s.rated, total: s.total});
    else {
      text = t("You wrote {full} of {total} Big Ideas in full, {part} in part, and missed {missed}.", {full: s.full, total: s.total, part: s.part, missed: s.missed}) + " " +
        (advice === "all" ? t("Nothing to fix. Come back tomorrow and try again to see what stays.") : t("Go to step 3 and write the missed and partial ideas again, now with the Big Ideas in view."));
    }
    resultEl.textContent = text;
    if (announce && s.done) speak(text);
  }
  $("add").addEventListener("click", function () {
    if (marks.length >= model.MAX_IDEAS) return;
    marks.push(""); renderIdeas(marks.length - 1);
  });
  $("remove").addEventListener("click", function () {
    if (marks.length <= model.MIN_IDEAS) return;
    marks.pop(); renderIdeas(marks.length - 1);
  });
  $("done").addEventListener("click", function () {
    if (state === "running") { elapsedBefore = elapsed(); state = "paused"; stopTicker(); renderTimer(); }
    var heading = $("compare-title");
    heading.scrollIntoView({block: "start"});
    heading.focus({preventScroll: true});
  });

  // ---------- Copy and start over ----------
  var copyStatus = $("copy-status");
  $("copy").addEventListener("click", function () {
    var text = model.copyText(recall.value, fixes.value, {recall: t("What I remember"), fix: t("What I missed")});
    if (!text) { copyStatus.textContent = t("Nothing to copy yet."); return; }
    function failed() { copyStatus.textContent = t("Could not copy. Select the text and copy it yourself."); }
    if (!navigator.clipboard || !navigator.clipboard.writeText) { failed(); return; }
    navigator.clipboard.writeText(text).then(function () { copyStatus.textContent = t("Copied."); }, failed);
  });
  var undoBox = $("undo"), snapshotState = null;
  function hideUndo() { undoBox.hidden = true; snapshotState = null; }
  $("clear").addEventListener("click", function () {
    snapshotState = {recall: recall.value, fixes: fixes.value, marks: marks.slice(), state: state, elapsed: elapsed()};
    if (state === "running") { stopTicker(); }
    recall.value = ""; fixes.value = ""; resetMarks(); resetTimer(true);
    renderCount(); renderIdeas(); copyStatus.textContent = "";
    $("undo-text").textContent = t("Cleared everything you wrote.");
    undoBox.hidden = false;
    speak(t("Cleared everything you wrote."));
  });
  $("undo-button").addEventListener("click", function () {
    if (!snapshotState) return;
    var s = snapshotState;
    recall.value = s.recall; fixes.value = s.fixes; marks = s.marks;
    elapsedBefore = s.elapsed; state = s.state === "running" ? "paused" : s.state; lastLeft = model.secondsLeft(elapsedBefore);
    renderCount(); renderIdeas(); renderTimer(); hideUndo();
  });
  [recall, fixes].forEach(function (box) { box.addEventListener("input", hideUndo); });

  // ---------- Language switch in place ----------
  if (i18n) {
    i18n.onChange = function () {
      staticText.forEach(function (p) {
        var text = p[1], trimmed = text.trim();
        p[0].textContent = text.replace(trimmed, t(trimmed));
      });
      staticAttrs.forEach(function (p) { p[0].setAttribute(p[1], t(p[2])); });
      var share = root.querySelector("#zsa-header-share-url");
      if (share) share.value = i18n.url("https://activities.zornscience.org/recall-check/");
      root.querySelectorAll("a[href]").forEach(function (a) {
        if (!a.closest(".zsa-languages") && !a.getAttribute("href").startsWith("#") && !/^https:\/\/zornscience\.org\//.test(a.href)) a.href = i18n.url(a.href);
      });
      renderTimer(); renderCount(); renderIdeas();
      if (!undoBox.hidden) $("undo-text").textContent = t("Cleared everything you wrote.");
    };
  }

  resetMarks();
  renderTimer();
  renderCount();
  renderIdeas();
}());
