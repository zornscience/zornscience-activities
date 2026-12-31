// Free-Response Coach model: the order of the two sample answers, honest checks on a student's own answer, the score,
// the timer's words and the text that Copy my work puts on the clipboard. No DOM, clock, randomness, storage or network.
(function () {
  "use strict";
  var TAGS = ["calc", "why", "data", "draw", "plan", "know"];
  var SYMBOLS = {
    chem: ["₂", "₃", "₄", "⁺", "⁻", "²⁺", "²", "³", "→", "⇌", "Δ", "°", "×", "·", "10⁻"],
    bio: ["₂", "₃", "⁺", "⁻", "²", "±", "→", "×", "µ", "°"],
    phys: ["₀", "₁", "₂", "²", "³", "½", "√", "×", "·", "θ", "μ", "ρ", "τ", "α", "π", "Δ", "°"]
  };
  var SUB = {"0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", "+": "₊", "-": "₋"};
  var SUP = {"0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "−": "⁻", "-": "⁻"};
  function swap(text, map) {
    var out = text.split("").map(function (c) { return map[c]; });
    return out.indexOf(undefined) < 0 ? out.join("") : null;
  }
  // The marked-up text of a question as plain text, for the clipboard.
  function plain(text) {
    return String(text).replace(/<\/?b>/g, "").replace(/_\{([^}]*)\}/g, function (m, s) { return swap(s, SUB) || s; })
      .replace(/\^\{([^}]*)\}/g, function (m, s) { return swap(s, SUP) || "^" + s; }).replace(/\*/g, "");
  }
  // Splits marked-up text into [kind, text] runs: text, b, i, sub, sup.
  function runs(text) {
    return String(text).split(/(<b>.*?<\/b>|\*[^*]+\*|_\{[^}]*\}|\^\{[^}]*\})/).filter(Boolean).map(function (s) {
      if (s.indexOf("<b>") === 0) return ["b", s.slice(3, -4)];
      if (s.charAt(0) === "*" && s.length > 2) return ["i", s.slice(1, -1)];
      if (s.indexOf("_{") === 0) return ["sub", s.slice(2, -1)];
      if (s.indexOf("^{") === 0) return ["sup", s.slice(2, -1)];
      return ["text", s];
    });
  }
  function words(text) { return (String(text || "").match(/[^\s]+/g) || []).length; }
  // Whether the answer that earns the point is shown first. Fixed for each point: about half of the time, and never more
  // than twice in a row (the Thue-Morse sequence, started at a different place for each question).
  function yesFirst(id, index) {
    var n = index, bits = 0, i;
    for (i = 0; i < id.length; i++) n += id.charCodeAt(i) * 3;
    while (n) { bits += n & 1; n >>= 1; }
    return bits % 2 === 0;
  }
  // One question for a student who is about to give themselves a point: the box is empty, a reasoning point has only a
  // few words (fewer than six, or than a short sample), or a calculation has no number. It never says that an answer is wrong, since the page cannot read it.
  function doubt(tag, answer, earns) {
    var n = words(answer);
    if (!n) return "empty";
    if ((tag === "why" || tag === "plan") && n < Math.min(6, typeof earns === "string" ? words(earns) : 6)) return "short";
    if ((tag === "calc" || tag === "data") && typeof earns === "string" && /\d/.test(earns.replace(/[_^]\{[^}]*\}/g, "")) && !/[\d₀-₉²³⁰-⁹]/.test(answer)) return "number";
    return "";
  }
  function points(question) {
    var out = [];
    question.parts.forEach(function (part, p) { part.points.forEach(function (point, k) { out.push({part: p, k: k, of: part.points.length, id: part.id, tag: point.tag, point: point}); }); });
    return out;
  }
  // marks: one {pick, self, fixed} for each point. pick: right or wrong. self: yes or no.
  function score(marks) {
    var s = {total: marks.length, earned: 0, fixed: 0, open: 0, reader: 0};
    marks.forEach(function (m) {
      if (m.self === "yes") s.earned++; else if (m.self === "no") { if (m.fixed) s.fixed++; }
      if (!m.self) s.open++;
      if (m.pick === "right") s.reader++;
    });
    return s;
  }
  function skills(list, marks) {
    return TAGS.map(function (tag) {
      var out = {tag: tag, total: 0, earned: 0, fixed: 0};
      list.forEach(function (item, i) {
        if (item.tag !== tag) return;
        out.total++;
        if (marks[i].self === "yes") out.earned++; else if (marks[i].self === "no" && marks[i].fixed) out.fixed++;
      });
      return out;
    }).filter(function (s) { return s.total; });
  }
  function clock(seconds) {
    var s = Math.max(0, Math.ceil(seconds));
    return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2);
  }
  // What a screen reader hears as the time passes: 5 minutes, 1 minute and the end.
  function milestone(before, now) {
    var hit = 0;
    [300, 60, 0].forEach(function (m) { if (before > m && now <= m) hit = m === 0 ? "end" : m; });
    return hit;
  }
  // labels: {part, mine, drawing, paper, blank, fix, score, note}
  function copyText(o) {
    var lines = [o.title, o.score, ""];
    o.question.parts.forEach(function (part, p) {
      lines.push(o.labels.part + " " + part.id + ". " + part.ask.filter(function (b) { return typeof b === "string"; }).map(plain).join(" "));
      var a = String(o.answers[p] || "").trim();
      lines.push(o.labels.mine + ": " + (a || (o.paper ? o.labels.paper : o.drawn[p] ? o.labels.drawing : o.labels.blank)));
      o.list.forEach(function (item, i) {
        if (item.part !== p) return;
        var m = o.marks[i];
        lines.push((m.self === "yes" ? "[+1] " : "[  ] ") + plain(item.point.text));
        if (m.self === "no" && m.fix && m.fix.trim()) lines.push("     " + o.labels.fix + ": " + m.fix.trim());
      });
      lines.push("");
    });
    lines.push(o.labels.note);
    return lines.join("\n");
  }
  var api = {TAGS: TAGS, SYMBOLS: SYMBOLS, plain: plain, runs: runs, words: words, yesFirst: yesFirst, doubt: doubt, points: points, score: score, skills: skills,
    clock: clock, milestone: milestone, copyText: copyText};
  if (typeof module === "object" && module.exports) { module.exports = api; return; }
  var root = document.querySelector('[data-zsa-activity="free-response-coach"]');
  if (root) root.addEventListener("zsa:request-model", function (event) { event.detail.receive(api); }, {once: true});
}());
