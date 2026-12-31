// Lab Report Builder: the report as plain data, with no DOM, clock, storage or network. It holds the sections, reads
// pasted tables, looks for parts that are missing, and cleans a report read back from storage or a file. The checks
// look at the student's own words for things a reader would miss (a number, a unit, a blank left in a frame). They
// never judge the science and never write a sentence. Each finding is a key and its values; copy.js has the words.
(function () {
  "use strict";
  var ORDER = ["question", "background", "prediction", "procedure", "data", "calculations", "claim", "evidence", "reasoning", "error", "sources"];
  var CORE = ["question", "data", "claim", "evidence", "reasoning"];
  var FULL = ["prediction", "procedure", "calculations", "error"];
  // The text boxes, by the section they belong to. Evidence is a list, and Data has its own table and pictures.
  var FIELDS = {question: ["title", "question"], background: ["background"], prediction: ["prediction"], procedure: ["procedure"],
    calculations: ["calculations"], claim: ["claim"], reasoning: ["idea", "link"], error: ["error"], sources: ["sources"]};
  var LIMIT = {text: 12000, title: 200, cell: 300, cols: 8, rows: 40, pics: 3, evidence: 4, pic: 1600000, caption: 300, ticks: 4};
  var SUPPORT = ["frames", "words", "none"];

  function blank() {
    return {v: 1, mode: "cer", extra: {background: false, prediction: true, procedure: true, calculations: true, error: true, sources: false},
      support: "frames", step: "question",
      text: {title: "", question: "", background: "", prediction: "", procedure: "", calculations: "", claim: "", idea: "", link: "", error: "", sources: ""},
      evidence: ["", ""], table: {caption: "", head: ["", "", ""], rows: [["", "", ""], ["", "", ""], ["", "", ""], ["", "", ""]]}, pics: [], ticks: {}};
  }
  function sections(state) {
    return ORDER.filter(function (id) { return CORE.indexOf(id) >= 0 || (state.mode === "full" && state.extra[id] === true); });
  }

  // ---------- Reading back a saved report. Anything unexpected becomes an empty box, never an error or markup. ----------
  function own(o, k) { return !!o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k); }
  function plain(value, max) {
    if (typeof value !== "string") return "";
    // Control characters cannot go in a Word file; tabs and new lines stay.
    return value.replace(/\r\n?|[\u000B\u2028\u2029]/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFE\uFFFF]/g, "").slice(0, max);
  }
  function line(value) { return plain(value, LIMIT.text).replace(/\s+/g, " "); }
  function cell(value) { return line(value).slice(0, LIMIT.cell); }
  function goodPicture(src) { return typeof src === "string" && src.length <= LIMIT.pic && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/]+={0,2}$/.test(src); }
  function size(n) { n = Math.round(Number(n)); return isFinite(n) && n >= 1 && n <= 10000 ? n : 0; }
  function clean(raw) {
    var out = blank();
    if (!raw || typeof raw !== "object" || raw.v !== 1) return null;
    if (raw.mode === "full") out.mode = "full";
    if (SUPPORT.indexOf(raw.support) >= 0) out.support = raw.support;
    if (raw.step === "report" || ORDER.indexOf(raw.step) >= 0) out.step = raw.step;
    Object.keys(out.extra).forEach(function (k) { if (own(raw.extra, k)) out.extra[k] = raw.extra[k] === true; });
    Object.keys(out.text).forEach(function (k) { if (own(raw.text, k)) out.text[k] = plain(raw.text[k], k === "title" ? LIMIT.title : LIMIT.text); });
    if (Array.isArray(raw.evidence) && raw.evidence.length) out.evidence = raw.evidence.slice(0, LIMIT.evidence).map(function (e) { return plain(e, LIMIT.text); });
    if (own(raw, "table") && Array.isArray(raw.table.head) && Array.isArray(raw.table.rows)) {
      var cols = Math.max(1, Math.min(LIMIT.cols, raw.table.head.length));
      out.table = {caption: plain(raw.table.caption, LIMIT.caption), head: [], rows: []};
      for (var c = 0; c < cols; c++) out.table.head.push(cell(raw.table.head[c]));
      raw.table.rows.slice(0, LIMIT.rows).forEach(function (r) {
        var row = [];
        for (var i = 0; i < cols; i++) row.push(cell(Array.isArray(r) ? r[i] : ""));
        out.table.rows.push(row);
      });
      if (!out.table.rows.length) out.table.rows.push(out.table.head.map(function () { return ""; }));
    }
    if (Array.isArray(raw.pics)) raw.pics.forEach(function (p) {
      if (out.pics.length >= LIMIT.pics || !p || !goodPicture(p.src) || !size(p.w) || !size(p.h)) return;
      out.pics.push({src: p.src, w: size(p.w), h: size(p.h), caption: plain(p.caption, LIMIT.caption), alt: plain(p.alt, LIMIT.caption)});
    });
    ORDER.forEach(function (id) {
      if (own(raw.ticks, id) && Array.isArray(raw.ticks[id])) out.ticks[id] = raw.ticks[id].slice(0, LIMIT.ticks).map(function (t) { return t === true; });
    });
    if (out.step !== "report" && sections(out).indexOf(out.step) < 0) out.step = "question";
    return out;
  }
  function filled(text) { return typeof text === "string" && text.trim() !== ""; }
  function tableFilled(table) { return table.head.some(filled) || table.rows.some(function (r) { return r.some(filled); }); }
  function isEmpty(state) {
    return !Object.keys(state.text).some(function (k) { return filled(state.text[k]); }) && !state.evidence.some(filled) &&
      !tableFilled(state.table) && !filled(state.table.caption) && !state.pics.length;
  }

  // ---------- Pasted tables ----------
  var THOUSANDS = /^\s*[-\u2212]?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?\s*$/;
  // Rows from a spreadsheet (tabs), a CSV file or a graphing tool. One plain value is not a table and returns null.
  function parseTable(text) {
    text = String(text || "").replace(/\r\n?/g, "\n").replace(/\n+$/, "");
    if (!text) return null;
    var tabs = text.indexOf("\t") >= 0, lines = text.split("\n").filter(filled), mark = "\t";
    if (!tabs) {
      if (lines.length < 2) return null;
      mark = [",", ";"].filter(function (m) { return lines.every(function (l) { return l.split(m).length > 1; }); })[0] || "";
      // One column of numbers like 1,200, or of sentences with commas in them, is not a CSV file.
      if (mark === "," && (lines.every(function (l) { return THOUSANDS.test(l); }) || lines.every(function (l) { return /\p{L}{2}.*, +\p{Ll}/u.test(l); }))) mark = "";
    }
    var rows = [], row = [], value = "", quoted = false;
    if (!mark) rows = lines.map(function (l) { return [l]; });
    else {
      for (var i = 0; i < text.length; i++) {
        var ch = text.charAt(i);
        if (quoted) {
          if (ch !== "\"") value += ch;
          else if (text.charAt(i + 1) === "\"") { value += ch; i++; }
          else quoted = false;
        } else if (ch === "\"" && value === "") quoted = true;
        else if (ch === mark) { row.push(value); value = ""; }
        else if (ch === "\n") { row.push(value); rows.push(row); row = []; value = ""; }
        else value += ch;
      }
      row.push(value); rows.push(row);
    }
    return rows.filter(function (r) { return r.some(filled); }).map(function (r) { return r.map(line); });
  }
  // Puts pasted rows into the table from one box on (row -1 is the heading row). The table grows up to its limits;
  // cut says whether something did not fit.
  function placeRows(table, rows, row, col) {
    var next = {caption: table.caption, head: table.head.slice(), rows: table.rows.map(function (r) { return r.slice(); })}, cut = false;
    rows.forEach(function (values, i) {
      var at = row + i;
      if (at >= LIMIT.rows) { cut = true; return; }
      while (next.rows.length <= at) next.rows.push(next.head.map(function () { return ""; }));
      values.forEach(function (v, j) {
        var c = col + j;
        if (c >= LIMIT.cols) { if (filled(v)) cut = true; return; }
        while (next.head.length <= c) { next.head.push(""); next.rows.forEach(function (r) { r.push(""); }); }
        var short = cell(v);
        if (short !== v) cut = true;
        if (at < 0) next.head[c] = short; else next.rows[at][c] = short;
      });
    });
    return {table: next, cut: cut};
  }

  // ---------- Small readers of text ----------
  // 1,200 is twelve hundred; 12,3 and 0,500 use the comma as a decimal point.
  var NUMBER = /[-\u2212]?(?:[1-9]\d{0,2}(?:,\d{3})+(?!\d)(?:\.\d+)?|0,\d+|\d+,\d{1,2}(?![\d,])|\d+(?:\.\d+)?|\.\d+)/g;
  function toNumber(s) { s = String(s).replace("\u2212", "-"); return Number(THOUSANDS.test(s) ? s.replace(/,/g, "") : s.replace(",", ".")); }
  function decimals(s) { return THOUSANDS.test(s) && s.indexOf(".") < 0 ? 0 : (/[.,](\d+)$/.exec(s) || ["", ""])[1].length; }
  function isNumber(s) { return /^\s*[-\u2212+]?(?:[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?|\d+(?:[.,]\d+)?|\.\d+)(?:\s*(?:[eE][-+]?\d+|[x\u00D7]\s*10\S*))?\s*$/.test(String(s)); }
  // The unit in a heading: "Time (s)" gives s.
  function unitOf(head) { var m = /[(\[]([^()\[\]]{1,15})[)\]]\s*$/.exec(String(head)); return m ? m[1].trim() : ""; }
  // What a tap on a table box puts into the evidence: its value and the column's unit.
  function valueWithUnit(table, r, c) {
    var v = table.rows[r][c].trim(), unit = isNumber(v) ? unitOf(table.head[c]) : "";
    return v + (unit ? (unit === "%" ? "" : " ") + unit : "");
  }
  // Whole words, with accents counted as letters. Words may hold spaces.
  function has(text, words) { return new RegExp("(^|[^\\p{L}\\p{N}])(" + words.join("|") + ")(?![\\p{L}\\p{N}])", "iu").test(text); }
  function sentences(text) { return (String(text).replace(/\d\.\d/g, "0").match(/[^.!?\s][^.!?]*[.!?]+(?=\s|$)|[^.!?\s][^.!?]*$/g) || []).length; }
  var STOP = "about above after again also because been before being between could does doing during each from have having into more most much other over same should some such than that their them then there these they this those through under until very what when where which while will with would your como cual cuales cuando cuanto desde donde ella ellos entre esta estan este esto hace hasta mas mayor menor mucho para pero porque puede sobre tiene todo una unos".split(" ");
  // The words that carry the topic, cut to five letters so that warm, warms and warmed match.
  function topic(text) {
    var seen = {};
    (String(text).toLowerCase().match(/\p{L}{4,}/gu) || []).forEach(function (w) { if (STOP.indexOf(w) < 0) seen[w.slice(0, 5)] = true; });
    return Object.keys(seen);
  }
  function shared(a, b) { return topic(a).filter(function (w) { return topic(b).indexOf(w) >= 0; }).length; }

  var BECAUSE = ["because", "since", "so", "therefore", "thus", "which means", "this means", "this shows", "as a result", "due to", "porque", "ya que", "as\u00ED que", "por lo tanto", "por eso", "por lo que", "esto significa", "esto muestra", "debido a", "como resultado", "entonces"];
  // Only for linking evidence to the idea: "If the claim were wrong, ___ would have ___." and "Como ___, ___."
  var LINK = BECAUSE.concat(["would", "wouldn't", "habr\u00EDan?", "hubieran?"]), COMO = /(^|[.!?\n]\s*)como\s/i;
  var OPINION = ["i think", "i believe", "i feel", "in my opinion", "creo que", "pienso que", "en mi opini\u00F3n"];
  var FOUND = ["averages?", "means?", "differences?", "slope", "changed by", "change of", "increased by", "decreased by", "times", "total", "sum", "calculated", "about", "percent", "error", "promedio", "media", "diferencia", "pendiente", "veces", "suma", "calcul\u00F3", "calculado", "calculada", "aproximadamente", "unos", "porcentaje", "aument\u00F3", "disminuy\u00F3"];
  var DIRECTION = ["high", "higher", "low", "lower", "larger", "smaller", "greater", "less", "more", "increased?", "decreased?", "either way", "longer", "shorter", "faster", "slower", "alto", "alta", "altos", "altas", "bajo", "baja", "bajos", "bajas", "mayor", "mayores", "menor", "menores", "m\u00E1s", "menos", "aument\u00F3", "disminuy\u00F3", "aumentar", "disminuir",
    "large", "small", "big", "bigger", "much", "little", "(?:over|under)estimate[sd]?", "grandes?", "peque\u00F1[oa]s?", "mucho", "poco", "sobre?estim\\p{L}*", "subestim\\p{L}*"];
  var IMPROVE = ["next time", "could", "should", "instead", "improved?", "reduced?", "avoid", "would be better", "la pr\u00F3xima", "podr\u00EDa", "podr\u00EDan", "se puede", "deber\u00EDa", "en lugar de", "en vez de", "mejorar", "reducir", "evitar"];
  var HUMAN = ["human errors?", "error humano", "errores humanos"];
  var COUNTED = ["trials?", "tables?", "rows?", "graphs?", "figures?", "runs?", "groups?", "samples?", "steps?", "parts?", "ensayos?", "tablas?", "filas?", "gr\u00E1ficas?", "figuras?", "grupos?", "muestras?", "pasos?", "partes?"];
  // Things a number can name in a sentence, as in "on day 5" or "test tube 3".
  var NAMED = COUNTED.concat(["days?", "weeks?", "hours?", "minutes?", "tubes?", "beakers?", "flasks?", "cups?", "plants?", "plates?", "stations?", "experiments?", "numbers?", "d\u00EDas?", "semanas?", "horas?", "minutos?", "tubos?", "vasos?", "matra(?:z|ces)", "plantas?", "platos?", "estaci(?:\u00F3n|ones)", "experimentos?", "n\u00FAmeros?"]);
  function firstPerson(text) {
    // "I" only before a small letter, so iodine does not count, nor Part I; "mi" after a number is miles.
    text = String(text).replace(/\b(part|table|type|unit|group|figure|class|phase) I\b/gi, " ");
    return /(^|[^\p{L}\p{N}])I (?!(?:and|is|or|has) )(?=[a-z])/u.test(text) || /(^|[^\p{L}\p{N}])I'(m|ve|ll|d)\b/u.test(text) || has(text, ["we", "my", "our", "yo", "nosotros", "nosotras", "nuestr[oa]s?"]) ||
      /(^|[^\p{L}\p{N}\s])\s*mis? (?=\p{Ll})/iu.test(text.replace(/\d\s*mi\b/g, "")) || /\p{L}\s+mis? (?=\p{Ll})/iu.test(text);
  }
  function overlap(a, b) { var x = topic(a), y = topic(b); return x.length ? x.filter(function (w) { return y.indexOf(w) >= 0; }).length / x.length : 0; }

  // Every number in a text, with whether it names a trial or table ("Trial 3") and whether a unit or word follows it.
  function numbers(text) {
    var out = [], m, re = new RegExp(NUMBER.source, "g");
    while ((m = re.exec(text))) {
      var before = text.slice(0, m.index), after = text.slice(m.index + m[0].length), raw = m[0];
      // A digit inside a formula or a word (H2O, CO2) is not a measurement.
      if (/[\p{L}_]$/u.test(before) || (/^\p{L}\p{L}*\d/u.test(after) && !/^(?:[cdmk\u00B5]?m|in|ft)[23](?!\d)/.test(after))) continue;
      // The minus of a range (10-20) belongs to the range.
      if (/^[-\u2212]/.test(raw) && /\d\s?$/.test(before)) raw = raw.slice(1);
      out.push({raw: raw, value: toNumber(raw), start: m.index, end: m.index + m[0].length, label: new RegExp("(^|[^\\p{L}])(" + NAMED.join("|") + ")\\s*#?\\s*$", "iu").test(before),
        unit: /^\s*(\p{L}|[%\u00B0\u00B5\u03A9\u2126$\/\u00D7\u00F7*^=<>+\u2212(\-\u00B1\u00B7\u2070\u00B9\u00B2\u00B3\u2074-\u207B]|:\s?\d)/u.test(after) || /([$]\s*|\d\s?:\s?|\bph\b(?:[^.!?]|\.\d){0,40})$/i.test(before)});
    }
    // In a list (12.3, 12.1 and 4.1 \u00B0C; Trials 1, 2 and 3) the unit comes last and the name comes first.
    function listed(i) { return /^\s*(?:[,;&]\s*)?(?:and|or|to|y|o|e|a)?\s*$/i.test(text.slice(out[i].end, out[i + 1].start)); }
    for (var i = 0; i < out.length - 1; i++) if (out[i].label && listed(i)) out[i + 1].label = true;
    for (i = out.length - 2; i >= 0; i--) if (out[i + 1].unit && listed(i)) out[i].unit = true;
    return out;
  }
  function tableNumbers(table) {
    var out = [];
    table.rows.concat([table.head]).forEach(function (r) { r.forEach(function (v) { numbers(v).forEach(function (n) { out.push(n.value); }); }); });
    return out;
  }

  // ---------- What a reader would miss ----------
  // Findings for one section: {key, values, where} with where = the text box it is about. An empty section gives one
  // finding, "empty". The order is the order to fix them in.
  function check(state, id) {
    var t = state.text, out = [];
    function add(key, where, values) { out.push({key: key, where: where || id, values: values || {}}); }
    function gaps(text, where) { if (/_{2,}/.test(text)) add("blank", where); }
    var i;
    if (id === "question") {
      if (!filled(t.question)) add("empty", "question");
      else {
        gaps(t.question, "question");
        if (!/\?/.test(t.question)) add("question-mark", "question");
        if (!filled(t.title)) add("title", "title");
      }
    } else if (id === "background" || id === "sources") {
      if (!filled(t[id])) add("empty"); else gaps(t[id]);
    } else if (id === "prediction") {
      if (!filled(t.prediction)) add("empty");
      else { gaps(t.prediction); if (!has(t.prediction, BECAUSE)) add("prediction-why"); }
    } else if (id === "procedure") {
      if (!filled(t.procedure)) add("empty");
      else { gaps(t.procedure); if (!/\d/.test(t.procedure)) add("procedure-amounts"); }
    } else if (id === "data") {
      var table = state.table, has1 = tableFilled(table);
      if (!has1 && !state.pics.length) add("empty");
      if (has1) {
        var used = table.head.map(function (h, c) { return filled(h) || table.rows.some(function (r) { return filled(r[c]); }); });
        for (i = 0; i < table.head.length; i++) {
          var c = i, numeric = table.rows.some(function (r) { return isNumber(r[c]); });
          if (used[i] && !filled(table.head[i])) { add("data-heading", "table", {n: i + 1}); break; }
          // "Trial" counts trials, but "Trial 1" holds measurements. A unit in the table's title covers those.
          var counts = has(table.head[i], ["number", "n\u00FAmero", "count", "conteo", "ph", "ratio", "days?", "d\u00EDas?", "percent", "porcentaje"]) || (has(table.head[i], COUNTED) && (!/\d/.test(table.head[i]) || /[(\[]/.test(table.caption)));
          if (numeric && !/[(\[\/,%\u00B0]/.test(table.head[i]) && !counts && !/^\s*[#n]\s*$/i.test(table.head[i])) { add("data-unit", "table", {name: table.head[i].trim()}); break; }
        }
        var lastRow = -1;
        table.rows.forEach(function (r, n) { if (r.some(filled)) lastRow = n; });
        for (i = 0; i <= lastRow; i++) {
          var hole = table.rows[i].some(function (v, n) { return used[n] && !filled(v); });
          if (hole) { add("data-gap", "table", {n: i + 1}); break; }
        }
        if (!filled(table.caption)) add("data-caption", "caption");
      }
      state.pics.forEach(function (p, n) { if (!filled(p.caption)) add("pic-caption", "pic", {n: n + 1}); else if (!filled(p.alt)) add("pic-alt", "pic", {n: n + 1}); });
    } else if (id === "calculations") {
      if (!filled(t.calculations)) add("empty");
      else { gaps(t.calculations); if (!/=/.test(t.calculations)) add("calc-equals"); }
    } else if (id === "claim") {
      if (!filled(t.claim)) add("empty");
      else {
        gaps(t.claim);
        if (/\?/.test(t.claim)) add("claim-question");
        if (has(t.claim, OPINION)) add("opinion");
        if (topic(t.question).length >= 2 && !shared(t.question, t.claim)) add("claim-topic");
        if (has(t.claim, ["because", "porque", "ya que", "debido a"])) add("claim-because");
        else if (sentences(t.claim) > 2) add("claim-long");
      }
    } else if (id === "evidence") {
      var pieces = state.evidence.filter(filled), all = pieces.join(" "), known = tableNumbers(state.table);
      if (!pieces.length) add("empty");
      else {
        gaps(all);
        var nums = numbers(all);
        if (known.length && !nums.length) add("evidence-number");
        var bare = nums.filter(function (n) { return !n.unit && !n.label; })[0];
        if (bare) add("evidence-unit", "", {n: bare.raw});
        // A number that is not in the table may be a typo. Small counts and results worked out from the data are fine.
        if (known.length) pieces.some(function (piece) {
          if (has(piece, FOUND)) return false;
          var odd = numbers(piece).filter(function (n) { return !n.label && !known.some(function (k) { return k === n.value || Number(k.toFixed(decimals(n.raw))) === n.value; }) && !(n.value >= 0 && n.value <= 12 && !/[.,]/.test(n.raw)); })[0];
          if (odd) add("evidence-table", "", {n: odd.raw});
          return !!odd;
        });
        if (pieces.length < 2) add("evidence-one");
      }
    } else if (id === "reasoning") {
      if (!filled(t.idea) && !filled(t.link)) add("empty", "idea");
      else {
        if (!filled(t.idea)) add("idea-empty", "idea"); else gaps(t.idea, "idea");
        if (!filled(t.link)) add("link-empty", "link"); else gaps(t.link, "link");
        if (filled(t.idea) && filled(t.claim) && topic(t.idea).length >= 3 && overlap(t.idea, t.claim) > .8) add("idea-repeat", "idea");
        if (filled(t.link) && !has(t.link, LINK) && !COMO.test(t.link)) add("link-because", "link");
      }
    } else if (id === "error") {
      if (!filled(t.error)) add("empty");
      else {
        gaps(t.error);
        if (has(t.error, HUMAN)) add("error-human");
        if (!has(t.error, DIRECTION)) add("error-direction");
        if (!has(t.error, IMPROVE)) add("error-improve");
      }
    }
    var words = id === "evidence" ? state.evidence.join(" ") : (FIELDS[id] || []).map(function (f) { return t[f]; }).join(" ");
    if (id !== "question" && firstPerson(words)) add("first-person");
    return out;
  }
  // empty (nothing written), started (something a reader would miss), done.
  function status(state, id) {
    var found = check(state, id);
    if (found.length && found[0].key === "empty") return "empty";
    var open = found.filter(function (f) { return SOFT.indexOf(f.key) < 0; });
    return open.length ? "started" : "done";
  }
  // Good to fix, but the section already does its job without it.
  var SOFT = ["title", "evidence-one", "evidence-table", "claim-long", "first-person", "pic-alt", "error-improve"];
  // The bridge in the picture: which of its parts are built, and the one line under it.
  function bridge(state) {
    var solid = state.evidence.filter(function (e) { return filled(e) && !/_{2,}/.test(e); }).length;
    function ok(text) { return filled(text) && !/_{2,}/.test(text); }
    var parts = {question: ok(state.text.question), data: tableFilled(state.table) || state.pics.length > 0, evidence: solid, idea: ok(state.text.idea), link: ok(state.text.link), claim: ok(state.text.claim)};
    var line = "start";
    if (parts.data && parts.claim && solid && parts.idea && parts.link) line = "across";
    else if ((parts.idea || parts.link) && !solid) line = "sag";
    else if (parts.claim && solid && (parts.idea || parts.link)) line = parts.data ? (parts.idea ? "link" : "idea") : "data";
    else if (parts.claim && solid) line = "deck";
    else if (parts.claim) line = "piers";
    else if (solid) line = "claim";
    else if (parts.data) line = "ready";
    else if (parts.question) line = "data";
    parts.line = line;
    return parts;
  }

  // ---------- Subscripts and superscripts, typed as their own characters ----------
  var SUB = "\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E", SUP = "\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E", FLAT = "0123456789+\u2212()";
  function shift(text, kind) {
    var to = kind === "sub" ? SUB : SUP, other = kind === "sub" ? SUP : SUB;
    var chars = Array.from(String(text)), able = chars.filter(function (c) { return (FLAT + "-" + SUB + SUP).indexOf(c) >= 0; }), all = able.length > 0 && able.every(function (c) { return to.indexOf(c) >= 0; });
    return chars.map(function (c) {
      if (all) return to.indexOf(c) >= 0 ? FLAT.charAt(to.indexOf(c)) : c;
      var at = FLAT.indexOf(c === "-" ? "\u2212" : c);
      if (at < 0) at = other.indexOf(c);
      return at < 0 ? c : to.charAt(at);
    }).join("");
  }
  // What the subscript and superscript buttons change when nothing is selected: how many characters before the cursor.
  // Plain digits and signs just typed come first, so SO\u2084 keeps its 4 when 2- follows. In 10-3 and \u00D7 105 the 10 stays.
  function reach(before, kind) {
    var m = /[0-9+\-\u2212]+$/.exec(before), ten;
    if (!m) { m = new RegExp("[" + SUB + SUP + "]+$").exec(before); return m ? m[0].length : 0; }
    if (kind === "sup") {
      ten = /^10([+\-\u2212]\d+)$/.exec(m[0]) || (/[x\u00D7*]\s*$/i.test(before.slice(0, m.index)) && /^10(\d+)$/.exec(m[0]));
      if (ten) return ten[1].length;
    }
    return m[0].length;
  }
  // Text in runs for a page or a Word file: real subscripts and superscripts instead of the small characters.
  function runs(text) {
    var out = [];
    Array.from(String(text)).forEach(function (c) {
      var kind = SUB.indexOf(c) >= 0 ? "sub" : SUP.indexOf(c) >= 0 ? "sup" : "", last = out[out.length - 1];
      var ch = kind === "sub" ? FLAT.charAt(SUB.indexOf(c)) : kind === "sup" ? FLAT.charAt(SUP.indexOf(c)) : c;
      if (last && last.kind === kind) last.text += ch; else out.push({text: ch, kind: kind});
    });
    return out;
  }

  var api = {ORDER: ORDER, CORE: CORE, FULL: FULL, FIELDS: FIELDS, LIMIT: LIMIT, SUPPORT: SUPPORT, SOFT: SOFT, blank: blank, sections: sections, clean: clean,
    filled: filled, isEmpty: isEmpty, tableFilled: tableFilled, goodPicture: goodPicture, parseTable: parseTable, placeRows: placeRows, unitOf: unitOf, isNumber: isNumber,
    valueWithUnit: valueWithUnit, numbers: numbers, sentences: sentences, firstPerson: firstPerson, check: check, status: status, bridge: bridge, shift: shift, reach: reach, runs: runs};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="lab-report-builder"]');
  if (root) root.addEventListener("zsa:request-model", function (event) { event.detail.receive(api); }, {once: true});
}());
