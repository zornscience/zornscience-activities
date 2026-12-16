// Deadline Decoder: the calculations, with no DOM, no clock and no randomness. The page gives the model today's date.
// Dates are written "YYYY-MM-DD" (what a date field gives). The model says what each kind of college deadline means
// (binding or not), and turns the dates a student types into one plan, sorted by date, with warnings.
(function () {
  "use strict";
  // kind: "binding" (you must enroll if admitted), "nonbinding", or "limited" (not binding, but it limits where else you
  // can apply early). order is the position in the list a student picks from.
  var TYPES = {
    ea: {kind: "nonbinding", early: true},
    rea: {kind: "limited", early: true},
    ed: {kind: "binding", early: true},
    ed2: {kind: "binding", early: false},
    regular: {kind: "nonbinding", early: false},
    rolling: {kind: "nonbinding", early: false},
    priority: {kind: "nonbinding", early: false}
  };
  var TYPE_LIST = ["ea", "rea", "ed", "ed2", "regular", "rolling", "priority"];
  var FIELDS = ["apply", "aid", "hear", "reply"];
  var MAX_ENTRIES = 6, PREP_DAYS = 21, CHECK_DAYS = 28, AFFORD_DAYS = 7;
  var STEP_ORDER = {check: 0, prep: 1, apply: 2, aid: 3, hear: 4, afford: 5, reply: 6};

  // Whole days since 1970-01-01 for a civil date, and back. Integer arithmetic only, so no clock or time zone is used.
  function dayNumber(y, m, d) {
    y -= m <= 2 ? 1 : 0;
    var era = Math.floor(y / 400), yoe = y - era * 400;
    var doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
    return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
  }
  function civil(n) {
    n += 719468;
    var era = Math.floor(n / 146097), doe = n - era * 146097;
    var yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
    var doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
    var mp = Math.floor((5 * doy + 2) / 153), d = doy - Math.floor((153 * mp + 2) / 5) + 1;
    var m = mp < 10 ? mp + 3 : mp - 9;
    return {y: yoe + era * 400 + (m <= 2 ? 1 : 0), m: m, d: d};
  }
  function pad(n, w) { var s = String(n); while (s.length < w) s = "0" + s; return s; }
  function iso(c) { return pad(c.y, 4) + "-" + pad(c.m, 2) + "-" + pad(c.d, 2); }
  function daysIn(y, m) { return dayNumber(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - dayNumber(y, m, 1); }

  // Reads a typed date: "2026-11-01" or "11/1/2026". Blank is fine and gives null. Returns {value, error}; value is the
  // ISO text, or null when blank or when error is set ("invalid" or "range", for a year outside 2000 to 2100).
  function parseDate(text) {
    var s = String(text === undefined || text === null ? "" : text).trim();
    if (s === "") return {value: null, error: null};
    var y, m, d, a = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s), b = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
    if (a) { y = +a[1]; m = +a[2]; d = +a[3]; }
    else if (b) { m = +b[1]; d = +b[2]; y = +b[3]; }
    else return {value: null, error: "invalid"};
    if (m < 1 || m > 12 || d < 1 || d > daysIn(y, m)) return {value: null, error: "invalid"};
    if (y < 2000 || y > 2100) return {value: null, error: "range"};
    return {value: iso({y: y, m: m, d: d}), error: null};
  }
  function toDays(text) { var c = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text); return dayNumber(+c[1], +c[2], +c[3]); }
  function daysBetween(from, to) { return toDays(to) - toDays(from); }
  function addDays(text, n) { return iso(civil(toDays(text) + n)); }

  var MONTHS = {
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
  };
  // "Nov 1, 2026" in English, "1 de noviembre de 2026" in Mexican Spanish.
  function formatDate(text, lang) {
    var c = civil(toDays(text));
    return lang === "es" ? c.d + " de " + MONTHS.es[c.m - 1] + " de " + c.y : MONTHS.en[c.m - 1] + " " + c.d + ", " + c.y;
  }
  // How far a date is from today, as a key and a number for the page's words: today, tomorrow, yesterday, in, ago.
  function when(days) {
    if (days === null) return null;
    if (days === 0) return {key: "today"};
    if (days === 1) return {key: "tomorrow"};
    if (days === -1) return {key: "yesterday"};
    return days > 1 ? {key: "in", n: days} : {key: "ago", n: -days};
  }

  function blank(name) { return {name: name || "", type: "regular", dates: {apply: "", aid: "", hear: "", reply: ""}}; }

  function readDates(entry) {
    var out = {}, bad = [];
    FIELDS.forEach(function (f) {
      var r = parseDate(entry.dates && entry.dates[f]);
      if (r.error) bad.push({field: f, error: r.error}); else if (r.value) out[f] = r.value;
    });
    return {dates: out, bad: bad};
  }

  // The plan for one college. steps are sorted by date; suggested steps are our own advice (not a college deadline).
  function plan(entry, today) {
    var type = TYPES[entry.type] || TYPES.regular, read = readDates(entry), d = read.dates, steps = [], warnings = [];
    function add(key, date, suggested) {
      steps.push({key: key, date: date, suggested: !!suggested, days: today ? daysBetween(today, date) : null});
    }
    if (d.apply) {
      if (type.kind === "binding") add("check", addDays(d.apply, -CHECK_DAYS), true);
      add("prep", addDays(d.apply, -PREP_DAYS), true);
      add("apply", d.apply, false);
    }
    if (d.aid) add("aid", d.aid, false);
    if (d.hear) add("hear", d.hear, false);
    if (d.reply) add("reply", d.reply, false);
    // Binding kinds: the aid award comes with the decision, so the affordability check falls on the decision date (or
    // AFFORD_DAYS before the reply deadline when no decision date was typed), before the student says yes.
    if (type.kind === "binding" && (d.hear || d.reply)) add("afford", d.hear || addDays(d.reply, -AFFORD_DAYS), true);
    steps.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : STEP_ORDER[a.key] - STEP_ORDER[b.key]; });
    if (d.apply && d.hear && d.hear < d.apply) warnings.push({code: "hear-before-apply"});
    if (d.hear && d.reply && d.reply < d.hear) warnings.push({code: "reply-before-hear"});
    if (d.apply && d.reply && !d.hear && d.reply < d.apply) warnings.push({code: "reply-before-apply"});
    if (today && d.apply && d.apply < today) warnings.push({code: "apply-passed"});
    return {type: entry.type, kind: type.kind, steps: steps, warnings: warnings, incomplete: read.bad, dates: d};
  }

  // The plan for every college: the merged timeline, the next real deadline and the warnings that involve several colleges.
  function summary(entries, today) {
    var plans = entries.map(function (e) { return plan(e, today); }), timeline = [], cross = [];
    plans.forEach(function (p, i) { p.steps.forEach(function (s) { timeline.push(Object.assign({entry: i}, s)); }); });
    timeline.sort(function (a, b) {
      return a.date < b.date ? -1 : a.date > b.date ? 1 : STEP_ORDER[a.key] - STEP_ORDER[b.key] || a.entry - b.entry;
    });
    function indexes(type) { var r = []; entries.forEach(function (e, i) { if (e.type === type) r.push(i); }); return r; }
    var ed = indexes("ed"), ed2 = indexes("ed2"), rea = indexes("rea");
    if (ed.length > 1) cross.push({code: "two-ed", entries: ed});
    if (ed2.length > 1) cross.push({code: "two-ed2", entries: ed2});
    if (ed.length && ed2.length) cross.push({code: "ed-ed2", entries: ed.concat(ed2)});
    var others = rea.length ? entries.map(function (e, i) { return i; }).filter(function (i) { return TYPES[entries[i].type] && TYPES[entries[i].type].early; }) : [];
    if (rea.length && others.length > 1) cross.push({code: "rea-conflict", entries: rea});
    var next = null;
    if (today) timeline.some(function (s) { if (!s.suggested && s.days >= 0) { next = s; return true; } return false; });
    var real = timeline.filter(function (s) { return !s.suggested; });
    return {plans: plans, timeline: timeline, next: next, cross: cross, hasDates: real.length > 0,
      allPassed: !!today && real.length > 0 && !next};
  }

  // Three made-up colleges for the fall before the next one starts (July or later: this fall; before July: last fall).
  function example(today, t) {
    var tr = t || function (s) { return s; };
    var c = today ? parseDate(today).value : null, y = 2026;
    if (c) { var p = civil(toDays(c)); y = p.m >= 7 ? p.y : p.y - 1; }
    function e(name, type, apply, aid, hear, reply) { return {name: tr(name), type: type, dates: {apply: apply, aid: aid, hear: hear, reply: reply}}; }
    var n = y + 1;
    return [
      e("Example Early Decision College", "ed", y + "-11-01", y + "-11-15", y + "-12-15", n + "-01-05"),
      e("Example Early Action University", "ea", y + "-11-15", n + "-02-01", n + "-01-31", n + "-05-01"),
      e("Example State University", "priority", y + "-12-01", n + "-03-01", n + "-02-15", n + "-05-01")
    ];
  }

  var model = {TYPES: TYPES, TYPE_LIST: TYPE_LIST, FIELDS: FIELDS, MAX_ENTRIES: MAX_ENTRIES, PREP_DAYS: PREP_DAYS, CHECK_DAYS: CHECK_DAYS, AFFORD_DAYS: AFFORD_DAYS,
    parseDate: parseDate, daysBetween: daysBetween, addDays: addDays, formatDate: formatDate, when: when, blank: blank,
    plan: plan, summary: summary, example: example};
  if (typeof module === "object" && module.exports) module.exports = model;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="deadline-decoder"]');
  if (root) root.addEventListener("zsa:request-model", function (event) { event.detail.receive(model); });
}());
