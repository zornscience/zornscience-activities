// Test Study Planner: dates, the schedule, plan links and calendar files. No DOM, no storage, no clock, no randomness:
// the page passes today's date in. A day is a whole number (days since 1970-01-01, civil calendar), so daylight saving
// changes, time zones and month ends cannot move anything.
//
// The plan is worked out again every time from three things only: what the student set up, what they have marked done,
// and today's date. Nothing about the future is stored. That is how a skipped day, a day off, a new test date or a topic
// marked "Not yet" all sort themselves out, and it is why doing exactly what the plan says never reshuffles it.
//
// The research behind the numbers (read at the source; full references in README.md):
//   Coming back: Cepeda et al. 2008 tested gaps of up to 105 days. The best gap before a review was about 3 days for a
//     test 7 days later, 8 days for 35, 12 for 70 and 27 for 350, and too short a gap cost far more than too long a one.
//     gap() is a curve through those four points.
//   How often: Rawson and Dunlosky 2011 advise relearning three times, widely spaced. A topic gets a first visit and three
//     planned returns. After that it comes back only when half the time left has passed.
//   How: Roediger and Karpicke 2006, and the Dunlosky et al. 2013 review: testing yourself beats rereading. Every visit
//     after the first one starts from memory.
//   The night before: Gillen-O'Neel et al. 2013: trading sleep for extra study goes with a worse next day.
(function () {
  "use strict";
  var STEP = 15, MAX_MINUTES = 120, MAX_DAYS = 366, MAX_PLANS = 4;
  // Minutes for each kind of session. l learn, p practice problems, q quick check, r recall, x fix a topic marked Not yet;
  // g study guide, a mixed practice activity, f free response (these three belong to a unit, not a topic).
  var MINUTES = {l: 15, p: 15, q: 10, r: 5, x: 15, g: 25, a: 20, f: 25};
  var SHAKY_FIRST = 20, SHORT_SHAKY = 10, SHORT_LEAST = 5, MIXED_MIN = 15, LAST_RECALLS = 9;
  // Unit-wide practice, and the minutes that finish it. A study guide usually takes two sittings.
  var UNIT_KINDS = {g: 40, a: 20, f: 25};

  // ---------- Dates ----------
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
  function weekday(n) { return ((n + 4) % 7 + 7) % 7; }   // 0 is Sunday
  function two(n) { return n < 10 ? "0" + n : String(n); }
  function iso(n) { var c = civil(n); return c.y + "-" + two(c.m) + "-" + two(c.d); }
  // "2027-01-14" as a day number, or null when it is not a real day.
  function fromIso(text) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text || ""));
    if (!m) return null;
    var n = dayNumber(+m[1], +m[2], +m[3]);
    return iso(n) === m[0] ? n : null;
  }
  // The student's own calendar day. Reads the local date parts, never the milliseconds, so the clock going forward or back
  // an hour changes nothing.
  function today(date) { return dayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate()); }

  // ---------- The setup ----------
  function clampMinutes(m) { m = Math.round(Number(m) / STEP) * STEP; return m > 0 ? Math.min(m, MAX_MINUTES) : 0; }
  // Minutes the student has on a day: a change to that one day wins over the usual week.
  function capacity(plan, day) {
    if (day < plan.start || day >= plan.test) return 0;
    var one = plan.dates[day];
    return one === undefined ? plan.week[weekday(day)] : one;
  }
  function lastStudyDay(plan) {
    for (var d = plan.test - 1; d >= plan.start; d--) if (capacity(plan, d) > 0) return d;
    return null;
  }

  // Days to wait before the next review, from the days left until the test (see the top of the file).
  function gap(left) { return left <= 2 ? 1 : Math.max(1, Math.round(3 * Math.pow(left / 7, 0.6))); }

  // ---------- What the student knows so far ----------
  function freshState(plan) {
    var topics = {};
    plan.topics.forEach(function (t, i) { topics[t.id] = {id: t.id, order: i, shaky: !!t.shaky, good: 0, seen: 0, last: null, due: null, missed: false}; });
    return {topics: topics, mixed: {}, lastMixed: null};
  }
  // Records one finished session. ok false means the student said Not yet.
  function apply(plan, state, item, day, ok) {
    if (UNIT_KINDS[item.kind]) {
      state.mixed[item.kind + item.id] = (state.mixed[item.kind + item.id] || 0) + item.minutes; state.lastMixed = day; return;
    }
    var t = state.topics[item.id];
    if (!t) return;
    var again = t.last === day;   // a second look on the same day is a warm-up, not a spaced return
    t.seen++; t.last = day; t.missed = !ok;
    if (!ok) { t.due = day + 1; return; }
    if (!again || t.good === 0) t.good++;
    var left = plan.test - day, wait = gap(left);
    if (t.good > 3) wait = Math.max(wait, Math.round(left / 2));
    t.due = day + wait;
  }
  function kindOf(t) { return t.seen === 0 ? "l" : t.missed ? "x" : t.good <= 1 ? "p" : t.good === 2 ? "q" : "r"; }
  function weak(t) { return t.missed || (t.shaky && t.good < 2); }

  // ---------- One day ----------
  // Picks the sessions for one day from the state alone. info says, for each unit, which topics on the test belong to it
  // and which unit-wide practice it has.
  function pickDay(plan, info, state, day, last) {
    var cap = capacity(plan, day), used = 0, out = [], picked = {};
    if (cap <= 0) return out;
    function add(kind, id, minutes) { out.push({kind: kind, id: id, minutes: minutes}); used += minutes; picked[id] = true; }
    var all = plan.topics.map(function (t) { return state.topics[t.id]; });
    var fresh = all.filter(function (t) { return t.seen === 0; })
      .sort(function (a, b) { return (b.shaky ? 1 : 0) - (a.shaky ? 1 : 0) || a.order - b.order; });
    var room = 0, need = 0, d;
    for (d = day; d < plan.test; d++) room += capacity(plan, d);
    fresh.forEach(function (t) { need += t.shaky ? SHAKY_FIRST : MINUTES.l; });
    // When the first visits alone would fill most of the time left, they get shorter so that more topics get one.
    var short = need > 0.75 * room, shaky = fresh.filter(function (t) { return t.shaky; }).length, brief = SHORT_SHAKY;
    if (short && fresh.length > shaky) {
      brief = Math.floor((0.9 * room - shaky * SHORT_SHAKY) / (fresh.length - shaky) / 5) * 5;
      brief = Math.min(SHORT_SHAKY, Math.max(SHORT_LEAST, brief));
    }
    function firstMinutes(t) { return short ? (t.shaky ? SHORT_SHAKY : brief) : t.shaky ? SHAKY_FIRST : MINUTES.l; }
    function addFresh(t) {
      // A first visit may give up 5 minutes to fit the end of a day.
      var m = firstMinutes(t);
      if (used + m > cap && !short && used + m - 5 <= cap) m -= 5;
      if (used + m > cap) return false;
      add("l", t.id, m);
      return true;
    }

    if (day === last) {
      // The last study day. Topics not seen yet come first, then a quick look at the others, weakest first.
      var seen = all.filter(function (t) { return t.seen > 0; })
        .sort(function (a, b) { return (weak(b) ? 1 : 0) - (weak(a) ? 1 : 0) || a.last - b.last || a.order - b.order; });
      var still = fresh.reduce(function (sum, t) { return sum + firstMinutes(t); }, 0), share = seen.length && still > cap ? 0.7 * cap : cap;
      fresh.forEach(function (t) { if (!out.length || used + firstMinutes(t) <= share) addFresh(t); });
      seen.slice(0, LAST_RECALLS).forEach(function (t) {
        var m = t.missed ? MINUTES.q : MINUTES.r;
        if (used + m <= cap) add(t.missed ? "x" : "r", t.id, m);
      });
      fresh.forEach(function (t) { if (!picked[t.id]) addFresh(t); });
      // One day in all (a test tomorrow): finish with a second, faster look at the shaky ones.
      if (!seen.length) out.filter(function (i) { return state.topics[i.id].shaky; }).slice(0, 3).forEach(function (i) {
        if (used + MINUTES.r <= cap) add("r", i.id, MINUTES.r);
      });
      return out;
    }

    // First visits are spread over the first half of the plan, in step with the time on each day, so every topic
    // has days left to come back in. Behind that pace, they spread over half of what is left.
    var end = Math.min(plan.start + Math.floor(0.5 * (plan.test - plan.start)), last - 1);
    if (day >= end) end = day + Math.floor((last - 1 - day) / 2);
    var span = 0;
    for (d = day; d <= end; d++) span += capacity(plan, d);
    var minutesLeft = fresh.reduce(function (sum, t) { return sum + firstMinutes(t); }, 0);
    var quota = fresh.length ? Math.min(cap, Math.max(firstMinutes(fresh[0]), minutesLeft * cap / span)) : 0;
    var due = all.filter(function (t) { return t.seen > 0 && t.due <= day; }).sort(function (a, b) {
      return (b.missed ? 1 : 0) - (a.missed ? 1 : 0) || (weak(b) ? 1 : 0) - (weak(a) ? 1 : 0) || a.due - b.due || a.order - b.order;
    });
    function addDue(limit) {
      due.forEach(function (t) {
        var k = kindOf(t);
        if (!picked[t.id] && used + MINUTES[k] <= limit) add(k, t.id, MINUTES[k]);
      });
    }
    var reviews = quota >= 0.75 * cap ? cap - quota : Math.max(cap - quota, due.length ? Math.min(MINUTES[kindOf(due[0])], cap) : 0);
    if (due.length && due[0].missed) reviews = Math.max(reviews, MINUTES.x);

    // Unit-wide practice (study guide, mixed questions, free response) opens once every topic of that unit on the test has
    // had a first visit. It mixes topics, so it belongs in the second half of a plan.
    var mixed = [];
    info.forEach(function (u) {
      if (!u.kinds.length || u.topics.some(function (id) { var t = state.topics[id]; return !t || t.seen === 0 || t.last === day; })) return;
      u.kinds.forEach(function (k) { if ((state.mixed[k + u.id] || 0) < UNIT_KINDS[k] - 5) mixed.push({kind: k, id: u.id}); });
    });
    var since = state.lastMixed === null ? 99 : day - state.lastMixed;
    function addMixed() {
      var left = cap - used;
      if (!mixed.length || left < MIXED_MIN || out.some(function (i) { return UNIT_KINDS[i.kind]; })) return;
      add(mixed[0].kind, mixed[0].id, Math.min(MINUTES[mixed[0].kind], left));
    }
    if (!fresh.length && since >= 4 && !(due.length && due[0].missed)) addMixed();
    addDue(Math.min(cap, used + reviews));
    var before = used;
    fresh.forEach(function (t) { if (used === before || used - before + 5 <= quota) addFresh(t); });
    addDue(cap);
    if (since >= 2) addMixed();
    // Reviews first (a warm-up from memory), then new topics, then the long mixed set.
    var rank = {x: 0, p: 1, q: 1, r: 1, l: 2, g: 3, a: 3, f: 3};
    return out.map(function (item, i) { return {item: item, i: i}; })
      .sort(function (a, b) { return rank[a.item.kind] - rank[b.item.kind] || a.i - b.i; }).map(function (x) { return x.item; });
  }

  // ---------- The whole plan ----------
  function fromLog(e) { return {kind: e.k, id: e.id, minutes: e.m || MINUTES[e.k], done: true, ok: e.ok !== false}; }
  // plan: {course, topics: [{id, shaky}], test, start, week: [7 numbers], dates: {day: minutes}, log: [{d, k, id, ok}]}.
  // info: [{id, topics: [topic ids on the test], kinds: ["g", "a", "f"]}], one per unit with a topic on the test.
  // Returns every day from the start to the day before the test. An item is {kind, id, minutes, done, ok, extra}.
  function build(plan, info, now) {
    var state = freshState(plan), days = [], last = lastStudyDay(plan), log = plan.log.slice().sort(function (a, b) { return a.d - b.d; }), d;
    var byDay = {};
    log.forEach(function (e) { (byDay[e.d] = byDay[e.d] || []).push(e); });
    var first = log.length ? Math.min(plan.start, log[0].d) : plan.start;
    for (d = first; d < Math.min(now, plan.test); d++) {
      var past = (byDay[d] || []).map(fromLog);
      past.forEach(function (item) { apply(plan, state, item, d, item.ok); });
      days.push({day: d, minutes: capacity(plan, d), items: past, past: true});
    }
    for (d = Math.max(now, plan.start); d < plan.test; d++) {
      var items = pickDay(plan, info, state, d, last), logged = d === now ? (byDay[d] || []).slice() : [];
      items = items.map(function (item) {
        for (var i = 0; i < logged.length; i++) {
          if (logged[i].id === item.id && logged[i].k === item.kind) {
            var e = logged.splice(i, 1)[0];
            return {kind: item.kind, id: item.id, minutes: item.minutes, done: true, ok: e.ok !== false};
          }
        }
        return {kind: item.kind, id: item.id, minutes: item.minutes, done: false, ok: true};
      });
      logged.forEach(function (e) { var x = fromLog(e); x.extra = true; items.push(x); });
      // Work already done today uses up today's time, even when the plan changed after it (less time, other topics).
      // What no longer fits is left out here, so the days after it pick it up.
      var used = items.reduce(function (sum, i) { return sum + (i.done ? i.minutes : 0); }, 0), room = capacity(plan, d);
      items = items.filter(function (i) { if (i.done) return true; if (used + i.minutes > room) return false; used += i.minutes; return true; });
      items.forEach(function (item) { apply(plan, state, item, d, item.ok); });
      days.push({day: d, minutes: capacity(plan, d), items: items, past: false});
    }
    var visits = {}, minutes = 0, sessions = 0;
    plan.topics.forEach(function (t) { visits[t.id] = []; });
    days.forEach(function (x) {
      var toDo = x.items.filter(function (i) { return !i.done; });
      toDo.forEach(function (i) { minutes += i.minutes; });
      if (toDo.length) sessions++;
      x.items.forEach(function (i) { if (visits[i.id] && visits[i.id][visits[i.id].length - 1] !== x.day) visits[i.id].push(x.day); });
    });
    var missing = plan.topics.filter(function (t) { return !visits[t.id].length; }).map(function (t) { return t.id; });
    var returns = plan.topics.map(function (t) { return visits[t.id].length - 1; }).filter(function (n) { return n >= 0; }).sort(function (a, b) { return a - b; });
    return {days: days, visits: visits, missing: missing, covered: plan.topics.length - missing.length, minutes: minutes, sessions: sessions,
      returns: returns.length ? returns[Math.floor((returns.length - 1) / 2)] : 0, last: last};
  }
  // How well each topic has stuck so far, from the log alone: 0 not started, up to 4 good visits on different days.
  function strength(plan, id) {
    var state = freshState(plan);
    plan.log.slice().sort(function (a, b) { return a.d - b.d; }).forEach(function (e) { apply(plan, state, fromLog(e), e.d, e.ok !== false); });
    var t = state.topics[id];
    return t ? {good: Math.min(t.good, 4), missed: t.missed, seen: t.seen} : {good: 0, missed: false, seen: 0};
  }
  // Sessions the plan had for the days since it was last open that were not marked done. They are already back in the plan.
  function skipped(plan, info, opened, now) {
    if (opened === null || opened === undefined || opened >= now) return 0;
    var then = build(plan, info, opened), n = 0;
    then.days.forEach(function (x) {
      if (x.day < opened || x.day >= now) return;
      var done = plan.log.filter(function (e) { return e.d === x.day; });
      n += x.items.filter(function (i) { return !done.some(function (e) { return e.id === i.id; }); }).length;
    });
    return n;
  }
  function copy(plan, changes) {
    var out = {course: plan.course, topics: plan.topics, test: plan.test, start: plan.start, week: plan.week.slice(), dates: Object.assign({}, plan.dates), log: plan.log.slice()};
    return Object.assign(out, changes || {});
  }
  // The same plan with 15 more minutes on every day that has some, from today on.
  function moreTime(plan, now) {
    var dates = Object.assign({}, plan.dates);
    Object.keys(dates).forEach(function (d) { if (+d >= now && dates[d] > 0) dates[d] = clampMinutes(dates[d] + STEP); });
    return copy(plan, {dates: dates, week: plan.week.map(function (m) { return m > 0 ? clampMinutes(m + STEP) : 0; })});
  }
  // Only the topics marked shaky, missed or already started and not yet strong.
  function focus(plan) {
    return copy(plan, {topics: plan.topics.filter(function (t) { var s = strength(plan, t.id); return t.shaky || s.missed || (s.seen > 0 && s.good < 2); })});
  }

  // ---------- Plan links ----------
  // A plan as short text for the part of an address after #, which browsers never send to a server:
  // 1~course~test~start~week~dates~topics~log. Numbers are base 36 and minutes are counted in steps of 15.
  function b36(n) { return n.toString(36); }
  function encode(plan, withLog) {
    var dates = Object.keys(plan.dates).map(function (d) { return b36(+d - plan.start) + "_" + b36(plan.dates[d] / STEP); }).join(".");
    var topics = plan.topics.map(function (t) { return b36(t.id) + (t.shaky ? "-" : ""); }).join(".");
    var log = withLog ? plan.log.map(function (e) { return e.k + b36(e.id) + "_" + b36(e.d - plan.start) + "_" + (e.ok === false ? 0 : 1) + "_" + b36(e.m || 0); }).join(".") : "";
    return [1, plan.course, b36(plan.test), b36(plan.start), plan.week.map(function (m) { return b36(m / STEP); }).join(""), dates, topics, log].join("~");
  }
  // Reads a plan link. Anything unexpected gives null, never a half-read plan.
  function decode(text) {
    var p = String(text || "").split("~");
    if (p.length !== 8 || p[0] !== "1" || !/^[a-z0-9]{2,8}$/.test(p[1]) || !/^[0-8]{7}$/.test(p[4]) || !/^[a-z0-9]{1,5}$/.test(p[2]) || !/^[a-z0-9]{1,5}$/.test(p[3])) return null;
    var start = parseInt(p[3], 36), bad = false;
    function list(s, pattern, read) {
      return s ? s.split(".").map(function (x) { var m = pattern.exec(x); if (!m) { bad = true; return null; } return read(m); }) : [];
    }
    var plan = {course: p[1], test: parseInt(p[2], 36), start: start, week: p[4].split("").map(function (c) { return parseInt(c, 36) * STEP; }), dates: {},
      topics: list(p[6], /^([a-z0-9]{1,6})(-?)$/, function (m) { return {id: parseInt(m[1], 36), shaky: m[2] === "-"}; }),
      log: list(p[7], /^([lpqrxgaf])([a-z0-9]{1,6})_(-?[a-z0-9]{1,4})_([01])_([a-z0-9]{1,2})$/, function (m) {
        return {d: start + parseInt(m[3], 36), k: m[1], id: parseInt(m[2], 36), ok: m[4] === "1", m: parseInt(m[5], 36)};
      })};
    list(p[5], /^(-?[a-z0-9]{1,4})_([0-8])$/, function (m) { plan.dates[start + parseInt(m[1], 36)] = parseInt(m[2], 36) * STEP; });
    return bad ? null : check(plan);
  }
  // A plan read from a link or from the browser's storage, made safe to use, or null.
  // Marks from long before the plan or after the test are dropped: build() walks every day from the first mark on.
  function check(p) {
    function whole(n) { return typeof n === "number" && isFinite(n) && Math.floor(n) === n; }
    if (!p || typeof p !== "object" || typeof p.course !== "string" || !whole(p.test) || !whole(p.start) || !Array.isArray(p.topics) || !Array.isArray(p.week) || p.week.length !== 7) return null;
    if (p.test < p.start || p.test - p.start > 2 * MAX_DAYS || p.start < 0 || p.test > 80000) return null;
    var seen = {}, dates = {};
    Object.keys(p.dates || {}).forEach(function (d) { if (whole(+d)) dates[+d] = clampMinutes(p.dates[d]); });
    return {course: p.course, test: p.test, start: p.start, week: p.week.map(clampMinutes), dates: dates,
      topics: p.topics.filter(function (t) { if (!t || !whole(t.id) || seen[t.id]) return false; seen[t.id] = true; return true; }).map(function (t) { return {id: t.id, shaky: !!t.shaky}; }),
      log: (Array.isArray(p.log) ? p.log : []).filter(function (e) { return e && whole(e.d) && e.d >= p.start - 2 * MAX_DAYS && e.d <= p.test && whole(e.id) && MINUTES[e.k]; })
        .map(function (e) { return {d: e.d, k: e.k, id: e.id, ok: e.ok !== false, m: whole(e.m) && e.m > 0 && e.m <= MAX_MINUTES ? e.m : 0}; })};
  }

  // ---------- Calendar file ----------
  // iCalendar text (RFC 5545). Events are whole days, or a clock time with no zone, which every calendar reads as the
  // student's own local time, so a daylight saving change between now and the test cannot shift them.
  function bytes(s) { return unescape(encodeURIComponent(s)).length; }
  function fold(line) {
    var out = [], part = "";
    Array.from(line).forEach(function (ch) {
      if (bytes(part + ch) > (out.length ? 74 : 75)) { out.push(part); part = ch; } else part += ch;
    });
    out.push(part);
    return out.join("\r\n ");
  }
  function escapeIcs(s) { return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  // events: [{day, uid, title, text, minutes}]. time: null for whole days, or minutes after midnight.
  function calendar(name, events, time, stamp) {
    function date(n) { return iso(n).replace(/-/g, ""); }
    function clock(day, m) { return date(day + Math.floor(m / 1440)) + "T" + two(Math.floor(m % 1440 / 60)) + two(m % 60) + "00"; }
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ZornScience//Test Study Planner//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:" + escapeIcs(name)];
    events.forEach(function (e) {
      lines.push("BEGIN:VEVENT", "UID:" + e.uid + "@activities.zornscience.org", "DTSTAMP:" + stamp);
      if (time === null || !e.minutes) lines.push("DTSTART;VALUE=DATE:" + date(e.day), "DTEND;VALUE=DATE:" + date(e.day + 1), "TRANSP:TRANSPARENT");
      else lines.push("DTSTART:" + clock(e.day, time), "DTEND:" + clock(e.day, time + e.minutes));
      lines.push("SUMMARY:" + escapeIcs(e.title), "DESCRIPTION:" + escapeIcs(e.text), "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.map(fold).join("\r\n") + "\r\n";
  }

  var model = {STEP: STEP, MAX_MINUTES: MAX_MINUTES, MAX_DAYS: MAX_DAYS, MAX_PLANS: MAX_PLANS, MINUTES: MINUTES, UNIT_KINDS: UNIT_KINDS,
    dayNumber: dayNumber, civil: civil, weekday: weekday, iso: iso, fromIso: fromIso, today: today, clampMinutes: clampMinutes, capacity: capacity,
    lastStudyDay: lastStudyDay, gap: gap, build: build, strength: strength, skipped: skipped, copy: copy, moreTime: moreTime, focus: focus,
    encode: encode, decode: decode, check: check, calendar: calendar};
  if (typeof module === "object" && module.exports) module.exports = model;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="test-study-planner"]');
  if (root) root.addEventListener("zsa:request-model", function (event) { event.detail.receive(model); });
}());
