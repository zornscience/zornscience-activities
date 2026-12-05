(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="act-question-generator"]');
  // Each subject's questions are in their own file (bank-english.js, bank-math.js, bank-science.js), loaded the
  // first time the subject is chosen. A loaded file answers this event once with its subject and questions.
  var bank = {english: null, math: null, science: null}, createDeck, loading = {}, tries = {}, LOAD_DEADLINE = 20000;
  function receive(name, questions) { if (Object.prototype.hasOwnProperty.call(bank, name)) bank[name] = questions; }
  root.dispatchEvent(new CustomEvent("zsa-generator-deck", {detail: {receive: function (factory) { createDeck = factory; }}}));
  var deck = createDeck(bank);
  var version = document.querySelector('meta[name="zsa-version"]').getAttribute('content');
  // done(ok) runs at once if the subject is already here, or when its file has loaded (ok false if it could not).
  function load(name, done) {
    if (bank[name]) { done(true); return; }
    if (loading[name]) { loading[name].push(done); return; }
    loading[name] = [done];
    var script = document.createElement('script'), settled = false, timer;
    // A file that never answers must not leave the subject stuck on "Loading": after the deadline it counts as failed,
    // so the subject button can ask again. A late answer from the abandoned request is ignored.
    function finish(timedOut) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.removeEventListener('load', finish);
      script.removeEventListener('error', finish);
      if (timedOut === true) { script.remove(); var abandoned = loading[name]; delete loading[name]; abandoned.forEach(function (callback) { callback(false); }); return; }
      root.dispatchEvent(new CustomEvent("zsa-generator-bank", {detail: {receive: receive}}));
      script.remove();
      var waiting = loading[name];
      delete loading[name];
      waiting.forEach(function (callback) { callback(!!bank[name]); });
    }
    script.addEventListener('load', finish);
    script.addEventListener('error', finish);
    // A retry gets its own address (&try=2, 3, ...): Chromium holds a second request for the same address behind the
    // stalled one, so without it the retry waited on the request that had already timed out.
    tries[name] = (tries[name] || 0) + 1;
    script.src = 'bank-' + name + '.js?v=' + version + (tries[name] > 1 ? '&try=' + tries[name] : '');
    timer = setTimeout(function () { finish(true); }, LOAD_DEADLINE);
    document.head.appendChild(script);
  }
  var subject = null, current = null, selected = null, revealed = false;
  var names = {english: 'English', math: 'Math', science: 'Science'};
  function el(id) { return document.getElementById(id); }
  function node(tag, text, className) {
    var result = document.createElement(tag);
    if (text !== undefined) result.textContent = text;
    if (className) result.className = className;
    return result;
  }
  function draw(focus) {
    var result = deck.draw(subject);
    current = result.question; selected = null; revealed = false;
    el('welcome').hidden = true; el('question-view').hidden = false;
    el('subject-label').textContent = names[subject];
    el('progress').textContent = result.seen + ' of ' + result.total + ' seen';
    el('question-title').textContent = names[subject] + ' practice';
    el('question-id').textContent = current.id.toUpperCase();
    el('skill').textContent = current.skill + (current.difficulty === 'hard' ? ' · Challenge' : '');
    el('context').textContent = current.context || ''; el('context').hidden = !current.context;
    el('prompt').textContent = current.prompt;
    el('table-wrap').replaceChildren(); el('table-wrap').hidden = !current.table;
    if (current.table) {
      var table = node('table'); table.append(node('caption', 'Study results'));
      var head = node('thead'), row = node('tr');
      current.table.headers.forEach(function (h) { var th = node('th', h); th.scope = 'col'; row.append(th); });
      head.append(row); table.append(head);
      var body = node('tbody');
      current.table.rows.forEach(function (values) { var tr = node('tr'); values.forEach(function (v) { tr.append(node('td', String(v))); }); body.append(tr); });
      table.append(body); el('table-wrap').append(table);
    }
    el('choice-list').replaceChildren();
    current.choices.forEach(function (choice, index) {
      var label = node('label', undefined, 'choice');
      var input = document.createElement('input'); input.type = 'radio'; input.name = 'answer'; input.value = index;
      input.addEventListener('change', function () { selected = index; el('check').disabled = false; });
      label.append(input, node('span', 'ABCD'[index] + '.', 'choice-letter'), node('span', choice));
      el('choice-list').append(label);
    });
    el('answer').hidden = true; el('answer').replaceChildren();
    el('check').disabled = true; el('reveal').disabled = false;
    el('reveal').textContent = 'Show answer'; el('reveal').setAttribute('aria-expanded', 'false');
    el('session-status').textContent = result.cycle > 1 && result.seen === 1 ? 'You’ve seen all 400 ' + names[subject] + ' questions. Starting a newly shuffled bank.' : names[subject] + ' selected. Try the question, or show the answer whenever you need it.';
    if (focus) el('question-title').focus();
  }
  function showAnswer(checked) {
    if (!current || revealed || (checked && selected === null)) return;
    revealed = true;
    var title = checked ? (selected === current.answer ? 'Correct: nicely done.' : 'Keep going: here’s how it works.') : 'Here’s the answer';
    var heading = node('h3', title);
    var answer = node('p'); answer.append(node('strong', 'Answer ' + 'ABCD'[current.answer] + ': ' + current.choices[current.answer]));
    el('answer').replaceChildren(heading, answer, node('p', current.explanation)); el('answer').hidden = false;
    el('choice-list').querySelectorAll('label').forEach(function (label, i) {
      label.querySelector('input').disabled = true;
      if (i === current.answer) label.classList.add('correct');
      else if (checked && i === selected) label.classList.add('incorrect');
    });
    el('check').disabled = true; el('reveal').disabled = true;
    el('reveal').textContent = 'Answer shown'; el('reveal').setAttribute('aria-expanded', 'true');
  }
  function press(name) {
    document.querySelectorAll('[data-subject]').forEach(function (item) { item.setAttribute('aria-pressed', String(item.dataset.subject === name)); });
  }
  // wanted: the subject chosen last, which may still be loading.
  var wanted = null;
  document.querySelectorAll('[data-subject]').forEach(function (button) {
    button.addEventListener('click', function () {
      var name = button.dataset.subject;
      if (wanted === name) return;
      wanted = name;
      press(name);
      if (!bank[name]) el('session-status').textContent = 'Loading ' + names[name] + ' questions…';
      load(name, function (ok) {
        if (wanted !== name) return;
        if (!ok) {
          wanted = subject;
          press(subject);
          el('session-status').textContent = 'The ' + names[name] + ' questions could not load. Check your connection and choose ' + names[name] + ' again.';
          return;
        }
        subject = name;
        draw(true);
      });
    });
  });
  el('next').addEventListener('click', function () { if (subject) draw(true); });
  el('reveal').addEventListener('click', function () { showAnswer(false); });
  el('check').addEventListener('click', function () { showAnswer(true); });
})();
