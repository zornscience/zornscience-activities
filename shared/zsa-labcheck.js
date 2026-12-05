// Reusable, in-memory lab questions. Activities supply localized data and a setup callback.
(function () {
  "use strict";
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, function (m, k) { return values[k] === undefined ? m : values[k]; });
  }
  function shuffled(choices) {
    var out = choices.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), old = out[i]; out[i] = out[j]; out[j] = old;
    }
    return out;
  }
  // The Copy code button's words, as in the trainer engine (zsa-engine.js). An activity can pass its own in labels
  // (copyCode, codeCopied, codeSelected); otherwise they follow the page language. Spanish recorded in SPANISH_TERMS.md.
  var COPY = {
    en: {copyCode: "Copy code", codeCopied: "Code copied.", codeSelected: "The code is selected. Press Ctrl+C, or Command+C on a Mac, to copy it."},
    es: {copyCode: "Copiar código", codeCopied: "Código copiado.", codeSelected: "El código está seleccionado. Presiona Ctrl+C, o Command+C en una Mac, para copiarlo."}
  };
  // Answers survive a rebuild. A lab that switches language in place builds its check again in the new language; the
  // answers, tries, position and completion of the check with the same activity code and questions are carried over
  // (in memory only, like everything here). Feedback is kept as what happened, not as words, so it is shown in the
  // new language.
  var kept = {};
  // The language guard each activity's current panel registered, so a panel rebuilt in place (a language switch) removes
  // the old panel's guard instead of leaving its closure, and the detached panel it holds, registered for the page's life.
  var guards = {};
  function create(root, options) {
    var ui = options.labels, questions = options.questions, codes;
    root.dispatchEvent(new CustomEvent("zsa:request-codes", {detail: {receive: function (api) { codes = api; }}}));
    var section = node("details", "zsa-labcheck"), summary = node("summary");
    var caption = node("span", "", ui.title), progress = node("span", "zsa-labcheck-progress");
    summary.append(caption, progress); section.appendChild(summary);
    var body = node("div", "zsa-labcheck-body"), live = node("p", "zsa-sr-only");
    live.setAttribute("role", "status"); live.setAttribute("aria-atomic", "true");
    section.append(body, live); options.mount.appendChild(section);
    // shownOrder is the choice order on screen. Each visit to a question shuffles it again; the redraw right after
    // Check or Show me keeps it, so the choices do not jump while the student reads the feedback.
    var index = 0, entries, completion = null, shownOrder = null;
    // The answers and the completion code live only in memory, so the EN / ES links ask before reloading once a
    // question has been answered and the check is not complete, and once it is complete until its code has been copied
    // (Copy code, or a copy from the code field), saying then that the code would be lost (zsa-i18n.js). A check a lab
    // rebuilt in place keeps its answers and code (see kept), and the old panel, no longer on the page, no longer counts.
    var i18n;
    root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
    if (i18n && i18n.guard) {
      if (guards[options.activity]) guards[options.activity]();
      guards[options.activity] = i18n.guard(function () {
        if (!section.isConnected) return false;
        var done = result();
        if (done) return done.code && !done.copied ? "code" : false;
        return entries.some(function (e) { return e.tries > 0 || (!e.done && !!e.draft); });
      });
    }
    var signature = questions.map(function (q) { return q.id; }).join("|");
    function remember() { kept[options.activity] = {signature: signature, entries: entries, index: index, completion: completion}; }
    function reset() {
      entries = questions.map(function () { return {tries: 0, done: false, shown: false, choice: null, kind: "", wrong: null}; });
      index = 0; completion = null;
      remember();
    }
    // The words for what happened on a question: kind is "correct", "retry" (a wrong choice, wrong is its feedback key)
    // or "shown" (Show me).
    function feedbackOf(e, q) {
      if (e.kind === "correct") return fill(ui.correct, {explanation: q.explanation});
      if (e.kind === "shown") return fill(ui.shown, {explanation: q.explanation});
      if (e.kind === "retry") return fill(ui.retry, {feedback: q.feedback[e.wrong]});
      return "";
    }
    function button(text, action) {
      var b = node("button", "zsa-btn", text); b.type = "button"; b.addEventListener("click", action); return b;
    }
    function announce(text) { live.textContent = text; }
    function word(key) { return ui[key] || COPY[i18n && i18n.lang === "es" ? "es" : "en"][key]; }
    // After the last question, the score (and where the completion code goes) is spoken with the feedback, so a
    // screen reader user does not have to hunt for the result below the question.
    function announceAnswer(e) {
      var done = result();
      announce(feedbackOf(e, questions[index]) + (done ? " " + fill(ui.score, {score: done.score, total: questions.length}) + (done.code && ui.codeNote ? " " + ui.codeNote : "") : ""));
    }
    function updateProgress() { progress.textContent = fill(ui.progress, {current: index + 1, total: questions.length}); }
    function result() {
      if (!entries.every(function (e) { return e.done; })) return null;
      var totals = {}, results = {}, score = 0, show = 0;
      questions.forEach(function (q, i) {
        var e = entries[i], first = !e.shown && e.tries === 1;
        totals[q.id] = 1; results[q.id] = first ? 1 : 0; score += results[q.id]; if (e.shown) show++;
      });
      if (!completion) completion = {score: score, code: codes && codes.encode({activity: options.activity, version: options.version,
        day: codes.dayNumber(new Date()), items: questions.length, totals: totals, results: results, show: show, hints: 0})};
      return completion;
    }
    function render(focus, keepOrder) {
      updateProgress(); body.replaceChildren();
      if (!section.open) return;
      var q = questions[index], e = entries[index];
      var title = node("h2", "", q.title); title.tabIndex = -1;
      body.append(title, button(ui.setupButton, function () { options.setup(q); announce(ui.setupDone); }));
      var field = node("fieldset", "zsa-labcheck-choices"), legend = node("legend", "", q.question);
      field.appendChild(legend);
      var order = keepOrder && shownOrder ? shownOrder : shuffled(q.choices), selected = null;
      shownOrder = order;
      order.forEach(function (choice, i) {
        var label = node("label", "zsa-labcheck-choice"), radio = node("input");
        radio.type = "radio"; radio.name = options.activity + "-question"; radio.value = String(i); radio.disabled = e.done;
        radio.checked = e.done ? choice[0] === e.choice : !!e.draft && choice[0] === e.draft;
        if (radio.checked && !e.done) selected = choice;
        // The unsubmitted choice is kept with its question, so rebuilding the panel (another question, closing the
        // details, a language switch in place) does not lose it.
        radio.addEventListener("change", function () { selected = choice; e.draft = choice[0]; check.disabled = false; });
        label.append(radio, node("span", "", choice[1]));
        if (e.done && choice[2] === null) label.appendChild(node("strong", "", ui.correctChoice));
        field.appendChild(label);
      });
      body.appendChild(field);
      var feedback = node("p", "zsa-labcheck-feedback", feedbackOf(e, q));
      feedback.setAttribute("role", "status"); feedback.setAttribute("aria-atomic", "true");
      var check = button(ui.check, function () {
        if (!selected || e.done) return;
        e.tries++; e.choice = selected[0]; e.draft = null;
        if (selected[2] === null) {
          e.done = true; e.kind = "correct"; render(true, true); announceAnswer(e);
        } else {
          e.kind = "retry"; e.wrong = selected[2]; feedback.textContent = feedbackOf(e, q);
          show.hidden = e.tries < 2;
        }
      });
      check.disabled = !selected; check.hidden = e.done;
      var show = button(ui.show, function () {
        if (e.done || e.tries < 2) return;
        e.done = true; e.shown = true; e.choice = q.choices.filter(function (c) { return c[2] === null; })[0][0];
        e.kind = "shown"; render(true, true); announceAnswer(e);
      });
      show.hidden = e.done || e.tries < 2;
      var actions = node("div", "zsa-labcheck-actions"); actions.append(check, show);
      body.append(actions, feedback);
      var nav = node("div", "zsa-labcheck-actions");
      var previous = button(ui.previous, function () { index--; render(true); announce(progress.textContent); }); previous.disabled = index === 0;
      var next = button(ui.next, function () { index++; render(true); announce(progress.textContent); }); next.disabled = index === questions.length - 1;
      nav.append(previous, next, button(ui.restart, function () { reset(); render(true); announce(ui.restarted); })); body.appendChild(nav);
      var complete = result();
      if (complete) {
        var output = node("section", "zsa-labcheck-completion");
        output.setAttribute("aria-label", ui.completion);
        output.appendChild(node("p", "", fill(ui.score, {score: complete.score, total: questions.length})));
        if (complete.code) {
          var label = node("label", "", ui.completion), input = node("input", "zsa-labcheck-code");
          input.id = options.activity + "-code"; input.readOnly = true; input.value = complete.code; input.spellcheck = false;
          input.setAttribute("aria-label", ui.completion); label.htmlFor = input.id;
          // The code spelled one character at a time, with a pause between groups, as its description: a screen reader
          // otherwise reads the groups as words or runs the characters together. The field keeps the exact code to copy.
          if (codes.spoken) {
            var spoken = node("span", "zsa-labcheck-spoken", codes.spoken(complete.code));
            spoken.id = options.activity + "-code-spoken"; input.setAttribute("aria-describedby", spoken.id);
          }
          input.addEventListener("focus", function () { input.select(); });
          // Any copy of the whole field (Ctrl+C, Command+C, the context menu, or the browser copy command below) counts.
          input.addEventListener("copy", function () {
            // Only a copy of the whole code counts: copying a few characters leaves the code at risk.
            if (input.selectionStart === 0 && input.selectionEnd === input.value.length) complete.copied = true;
          });
          // Copy code uses the Clipboard API and falls back to selecting the code in its field (and the browser's own
          // copy command), with the result in words under the button and in the live region.
          var status = node("p", "zsa-labcheck-code-status"), row = node("div", "zsa-labcheck-code-row");
          var copy = button(word("copyCode"), function () {
            function done(message) { status.textContent = message; announce(message); }
            function fallback() {
              input.focus(); input.select();
              var copied = false;
              try { copied = document.execCommand("copy"); } catch (err) { copied = false; }
              done(word(copied ? "codeCopied" : "codeSelected"));
            }
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(input.value).then(function () { complete.copied = true; done(word("codeCopied")); }, fallback);
            else fallback();
          });
          row.append(input, copy);
          output.append(label, row, status, node("p", "", ui.codeNote));
          if (spoken) output.appendChild(spoken);
        }
        body.appendChild(output);
      }
      remember();
      if (focus) title.focus();
    }
    var previous = kept[options.activity];
    reset();
    if (previous && previous.signature === signature) { entries = previous.entries; index = previous.index; completion = previous.completion; remember(); }
    updateProgress();
    section.addEventListener("toggle", function () { render(false); });
    section.open = !!options.open;
    return {section: section};
  }
  document.querySelectorAll("[data-zsa-activity]").forEach(function (root) {
    root.addEventListener("zsa:request-labcheck", function (event) { event.detail.receive({create: create}); });
  });
}());
