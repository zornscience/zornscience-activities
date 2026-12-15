// Recall Check: the small calculations, with no DOM, no clock and no randomness. The page gives the model the time that
// has passed. Nothing here reads, writes or sends what a student types, except to count its words.
(function () {
  "use strict";
  var TOTAL_SECONDS = 120, MIN_IDEAS = 1, MAX_IDEAS = 6, START_IDEAS = 3;
  // How well the student's own words covered one Big Idea.
  var RATINGS = ["full", "part", "missed"];

  // Seconds left after some milliseconds have passed (never below 0, never above the total). Whole seconds, counted up.
  function secondsLeft(elapsedMs) {
    var ms = Number(elapsedMs);
    if (!isFinite(ms) || ms < 0) ms = 0;
    return Math.max(0, TOTAL_SECONDS - Math.floor(ms / 1000));
  }
  // 120 -> "2:00", 59 -> "0:59".
  function format(seconds) {
    var s = Math.max(0, Math.min(TOTAL_SECONDS, Math.round(Number(seconds) || 0)));
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }
  // The spoken update for a screen reader, only at the marks that matter: 1:00, 0:30 and time up. Otherwise null.
  function milestone(previous, current) {
    var marks = [60, 30, 0];
    for (var i = 0; i < marks.length; i++) if (previous > marks[i] && current <= marks[i]) return marks[i];
    return null;
  }
  // Words in a text: runs of letters, digits and marks, so "H2O" and "don't" are one word each.
  function wordCount(text) {
    var found = String(text || "").match(/[^\s]+/g);
    return found ? found.length : 0;
  }
  function clampIdeas(n) {
    n = Math.round(Number(n));
    if (!isFinite(n)) return START_IDEAS;
    return Math.max(MIN_IDEAS, Math.min(MAX_IDEAS, n));
  }
  // marks: one entry per Big Idea, each "full", "part", "missed" or "" (not rated yet).
  function summarize(marks) {
    var out = {total: marks.length, full: 0, part: 0, missed: 0, rated: 0, done: false};
    marks.forEach(function (m) {
      if (RATINGS.indexOf(m) < 0) return;
      out[m]++; out.rated++;
    });
    out.done = out.total > 0 && out.rated === out.total;
    return out;
  }
  // What to do next, as a key the page turns into words: nothing rated, some rated, all full, or something to fix.
  function advice(summary) {
    if (summary.rated === 0) return "none";
    if (!summary.done) return "some";
    return summary.part + summary.missed === 0 ? "all" : "fix";
  }
  // The text to copy: the recall, then the fixes, each under a plain heading. Headings come from the page (any language).
  function copyText(recall, fixes, headings) {
    var parts = [];
    if (String(recall).trim()) parts.push(headings.recall + "\n" + String(recall).trim());
    if (String(fixes).trim()) parts.push(headings.fix + "\n" + String(fixes).trim());
    return parts.join("\n\n");
  }
  var api = {TOTAL_SECONDS: TOTAL_SECONDS, MIN_IDEAS: MIN_IDEAS, MAX_IDEAS: MAX_IDEAS, START_IDEAS: START_IDEAS,
    RATINGS: RATINGS, secondsLeft: secondsLeft, format: format, milestone: milestone, wordCount: wordCount,
    clampIdeas: clampIdeas, summarize: summarize, advice: advice, copyText: copyText};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="recall-check"]');
  if (root) root.addEventListener("zsa:request-model", function (event) { event.detail.receive(api); }, {once: true});
}());
