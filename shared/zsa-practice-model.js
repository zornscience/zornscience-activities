(function () {
  "use strict";
  function shuffle(items, random) {
    var result = items.slice(), rng = random || Math.random;
    for (var i = result.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1)), old = result[i];
      result[i] = result[j]; result[j] = old;
    }
    return result;
  }
  function makeSet(bank, topic, random) {
    return shuffle(bank.filter(function (q) { return topic === "mixed" || q.topic === topic; }), random).map(function (q) {
      // A question with a reason step (q.reasons, the second tier) also gets its reasons in a new order. Only those
      // questions draw more random numbers, so every other bank shuffles exactly as before.
      var item = {question:q, order:q.type === "mc" ? shuffle(q.choices.map(function (_, i) { return i; }), random) : []};
      if (q.type === "mc" && q.reasons) item.reasonOrder = shuffle(q.reasons.choices.map(function (_, i) { return i; }), random);
      return item;
    });
  }
  // Fixed AP banks. The number is read the way the generated sets read it (shared below): a true minus or a dash pasted
  // for a minus sign, E notation, and a power of ten written 8.50 x 10^1, 8.50 × 10¹ or 8.50*10^-3, which counts like
  // 8.50e1 (the mantissa's digits give the precision). An optional unit follows a space, and may be compound
  // (J/(mol·K), kJ/mol, M⁻¹ s⁻¹); inspect compares it with the expected unit. No partial parsing: commas, arithmetic,
  // non-finite values and trailing junk are rejected.
  function parse(raw) {
    var s = tidy(raw);
    if (!s || s.length > MAX_INPUT) return null;
    var match = /^[+-]?(?:\d+\.?\d*|\.\d+)/.exec(s);
    if (!match) return null;
    var num = match[0], rest = s.slice(num.length), power = /^ ?[eE] ?([+-]?\d+)/.exec(rest) || TIMES_TEN.exec(rest);
    if (power) { num += "e" + (power[1] || power[2] || power[3]); rest = rest.slice(power[0].length); }
    var suffix = "";
    if (rest) {
      if (rest.charAt(0) !== " ") return null;
      suffix = rest.slice(1);
      if (!unitShaped(suffix)) return null;
    }
    var value = Number(num);
    if (!Number.isFinite(value)) return null;
    var mantissa = num.split(/[eE]/)[0].replace(/^[+-]/, "");
    var digits = mantissa.replace(".", "").replace(/^0+/, "");
    if (mantissa.indexOf(".") < 0) digits = digits.replace(/0+$/, "");
    var decimals = Math.max(0, (mantissa.split(".")[1] || "").length - Number((num.split(/[eE]/)[1] || "0")));
    return {value:value, sf:digits.length || 1, decimals:decimals, suffix:suffix};
  }
  // A unit written after the number: symbols with optional powers, joined by a product sign, a slash or parentheses.
  // A space may join two symbols only when one carries a power (M^-2 s^-1), so "12.5 g junk" is still junk.
  function unitShaped(suffix) {
    var words = suffix.split(" ");
    for (var i = 1; i < words.length; i++) if (!/\d\)?$/.test(words[i - 1]) && !/\d\)?$/.test(words[i])) return false;
    return /^(?:[\p{L}\u00B0\u00B5%]+(?:\^-?\d+)?|[()\u00B7/])+$/u.test(unitKey(suffix));
  }
  function unitMatches(raw, expected) {
    var aliases = {M:["M", "mol/L"], K:["K", "kelvin"], atoms:["atoms", "atom", "átomos", "átomo"], count:["count", "cantidad", "electrons", "electrones"], ratio:["ratio"], degrees:["degrees", "degree", "grados", "grado"]};
    return [expected].concat(aliases[expected] || []).some(function (alias) { return unitKey(raw) === unitKey(alias); });
  }
  function inspect(q, raw, unit) {
    var parsed = parse(raw);
    if (!parsed) return {valid:false, reason:"number"};
    if (!unit) return {valid:false, reason:"unit"};
    var valueOK = q.precision.exact ? parsed.value === q.value : Math.abs(parsed.value - q.value) <= q.tolerance + Math.abs(q.value) * Number.EPSILON * 4;
    var unitOK = unit === q.unit && (!parsed.suffix || unitMatches(parsed.suffix, q.unit));
    var precisionOK = q.precision.exact ? Number.isInteger(parsed.value) : q.precision.sf ? parsed.sf === q.precision.sf : parsed.decimals === q.precision.decimals;
    return {valid:true, correct:valueOK && unitOK, valueOK:valueOK, unitOK:unitOK, precisionOK:precisionOK};
  }
  // home: the bank's own lesson, used when from= is missing or not a zornscience.org page (AP Chemistry by default).
  function lessonLink(raw, lang, home) {
    var fallback = home || "https://zornscience.org/science/ap-chemistry/";
    function twin(href) {
      var url = new URL(href);
      if (lang === "es" && !url.pathname.startsWith("/es/")) url.pathname = "/es" + url.pathname;
      if (lang !== "es" && url.pathname.startsWith("/es/")) url.pathname = url.pathname.slice(3);
      return url.href;
    }
    try {
      var url = new URL(raw || fallback);
      if (url.origin !== "https://zornscience.org" || url.username || url.password) url = new URL(fallback);
      return twin(url.href);
    } catch (_) { return twin(fallback); }
  }

  // Generated practice (the Quantitative Skills sets). Everything below is used only by questions with a
  // `check` object, from banks with a `generate` function; the fixed AP banks above never reach it.
  //
  // Exact numbers are reduced fractions {n, d} of BigInts with d > 0, so decimal data stays exact and rounding never
  // meets a binary floating point tie: 1.15 × 3.0 is exactly 3.45 and rounds half up to 3.5.
  function gcd(a, b) {
    if (a < 0n) a = -a;
    if (b < 0n) b = -b;
    while (b) { var r = a % b; a = b; b = r; }
    return a;
  }
  function frac(n, d) {
    if (d === undefined) d = 1n;
    if (d === 0n) throw new RangeError("division by zero");
    if (d < 0n) { n = -n; d = -d; }
    var g = gcd(n, d);
    return g > 1n ? {n:n / g, d:d / g} : {n:n, d:d};
  }
  function pow10(k) { return 10n ** BigInt(Math.abs(k)); }
  function scale(k) { return k >= 0 ? frac(pow10(k)) : frac(1n, pow10(k)); }
  // A decimal or E-notation string ("-0.0250", "6.02e23"), a fraction string ("1/3"), a finite number (read from
  // its shortest decimal form) or an exact value.
  function exact(x) {
    if (x && typeof x === "object" && typeof x.n === "bigint") return x;
    var s = typeof x === "number" ? (Number.isFinite(x) ? String(x) : "") : String(x).trim();
    var f = s.match(/^([+-]?\d+)\/(\d+)$/);
    if (f) return frac(BigInt(f[1]), BigInt(f[2]));
    var m = s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i);
    if (!m || !(m[2] || m[3])) throw new TypeError("not an exact decimal: " + s);
    var digits = BigInt((m[2] || "") + (m[3] || "")), e = Number(m[4] || 0) - (m[3] || "").length;
    return mul(frac(m[1] === "-" ? -digits : digits), scale(e));
  }
  function add(a, b) { a = exact(a); b = exact(b); return frac(a.n * b.d + b.n * a.d, a.d * b.d); }
  function neg(a) { a = exact(a); return {n:-a.n, d:a.d}; }
  function sub(a, b) { return add(a, neg(b)); }
  function mul(a, b) { a = exact(a); b = exact(b); return frac(a.n * b.n, a.d * b.d); }
  function div(a, b) { a = exact(a); b = exact(b); return frac(a.n * b.d, a.d * b.n); }
  function cmp(a, b) { a = exact(a); b = exact(b); var l = a.n * b.d, r = b.n * a.d; return l < r ? -1 : l > r ? 1 : 0; }
  function abs(a) { a = exact(a); return a.n < 0n ? neg(a) : a; }
  function sign(a) { a = exact(a); return a.n < 0n ? -1 : a.n > 0n ? 1 : 0; }
  function toNumber(a) { a = exact(a); return Number(a.n) / Number(a.d); }
  // The power of ten of the leading digit: 10^k <= |a| < 10^(k+1). Not defined for zero.
  function magnitude(a) {
    a = abs(a);
    var k = a.n.toString().length - a.d.toString().length;
    while (cmp(a, scale(k)) < 0) k--;
    while (cmp(a, scale(k + 1)) >= 0) k++;
    return k;
  }
  // Round to a multiple of 10^place with the lessons' rule: 5 or more rounds up (away from zero).
  function roundAt(a, place) {
    a = exact(a);
    var q = div(abs(a), scale(place)), r = (2n * q.n + q.d) / (2n * q.d);
    return mul(frac(a.n < 0n ? -r : r), scale(place));
  }
  // precision is {sf:n}, {decimals:n} or {exact:true}. place is the power of ten of the last kept digit.
  function rounded(a, precision) {
    a = exact(a);
    if (precision.exact) return {value:a, place:0};
    if (precision.decimals !== undefined) return {value:roundAt(a, -precision.decimals), place:-precision.decimals};
    if (!sign(a)) return {value:a, place:1 - precision.sf};
    var place = magnitude(a) - precision.sf + 1, value = roundAt(a, place);
    if (sign(value) && magnitude(value) > place + precision.sf - 1) place++; // 9.996 to 3 figures is 10.0
    return {value:value, place:place};
  }
  // Standard notation for a multiple of 10^place: fixed(0.025, -4) is "0.0250".
  function fixed(a, place) {
    a = exact(a);
    var q = div(abs(a), scale(Math.min(place, 0))), digits = (q.n / q.d).toString();
    if (place < 0) {
      digits = digits.padStart(1 - place, "0");
      digits = digits.slice(0, place) + "." + digits.slice(place);
    }
    return (a.n < 0n ? "-" : "") + digits;
  }
  // The text of a rounded answer: E notation ("2.50e-2") for form "sci", otherwise standard notation.
  function write(a, precision, form) {
    var r = rounded(a, precision);
    if (form !== "sci") return fixed(r.value, r.place);
    var e = sign(r.value) ? magnitude(r.value) : 0;
    return fixed(div(r.value, scale(e)), r.place - e) + "e" + e;
  }
  // For prompts and answers: a true minus sign, commas in numbers of five or more digits, and × 10 with a superscript.
  // Spoken form of notation a screen reader mangles: subscripts (H₂O), charges (NH₄⁺), powers of ten (10⁻³) and reaction
  // arrows. Reads the sub and sup markup of authored content plus the Unicode sub and superscript characters.
  // Returns "" when the text has none of these, so plain text is left alone.
  var SUB = "\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089", SUP = {"\u2070":"0", "\u00B9":"1", "\u00B2":"2", "\u00B3":"3", "\u2074":"4", "\u2075":"5", "\u2076":"6", "\u2077":"7", "\u2078":"8", "\u2079":"9", "\u207A":"+", "\u207B":"-"};
  var SAY = {
    en:{sub:"sub", power:"to the power of", charge:"charge", sup:"superscript", plus:"plus", minus:"minus", negative:"negative", yields:"yields", eq:"is in equilibrium with", times:"times", over:"over"},
    es:{sub:"subíndice", power:"a la potencia", charge:"carga", sup:"superíndice", plus:"más", minus:"menos", negative:"menos", yields:"produce", eq:"está en equilibrio con", times:"por", over:"entre"}
  };
  function spoken(text, lang) {
    var w = SAY[lang] || SAY.en, src = String(text), found = false;
    src = src.replace(/[\u2080-\u2089]+/g, function (m) { found = true; return "<sub>" + m.split("").map(function (c) { return SUB.indexOf(c); }).join("") + "</sub>"; });
    src = src.replace(/[\u2070\u00B9\u00B2\u00B3\u2074-\u207B]+/g, function (m) { found = true; return "<sup>" + m.split("").map(function (c) { return SUP[c] || c; }).join("") + "</sup>"; });
    if (/<su[bp]>/.test(src)) found = true;
    if (/[\u2192\u21CC\u21C4\u2194]/.test(src)) found = true;
    if (!found) return "";
    function sign(v) { return v.replace(/^[\u2212-]/, w.negative + " ").replace(/\u2212/g, "-"); }
    src = src.replace(/<sub>([^<]*)<\/sub>/g, function (m, v) { return " " + w.sub + " " + v + " "; });
    src = src.replace(/(10|\u00D710)\s*<sup>([^<]*)<\/sup>/g, function (m, base, v) { return base + " " + w.power + " " + sign(v) + " "; });
    src = src.replace(/<sup>([^<]*)<\/sup>/g, function (m, v) {
      var c = /^(\d*)([+\u2212-])$/.exec(v);
      if (c) return " " + w.charge + " " + (c[1] ? c[1] + " " : "") + (c[2] === "+" ? w.plus : w.minus) + " ";
      return " " + w.sup + " " + sign(v) + " ";
    });
    src = src.replace(/\u2192/g, " " + w.yields + " ").replace(/[\u21CC\u21C4]/g, " " + w.eq + " ");
    return src.replace(/\s+/g, " ").trim();
  }

  function pretty(text) {
    var m = String(text).match(/^([+-]?)(\d+)(\.\d+)?(?:e([+-]?\d+))?$/i);
    if (!m) return String(text);
    var whole = m[4] === undefined && m[2].length > 4 ? m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ",") : m[2];
    var out = (m[1] === "-" ? "\u2212" : m[1]) + whole + (m[3] || "");
    if (m[4] !== undefined) out += " × 10<sup>" + (Number(m[4]) < 0 ? "\u2212" : "") + Math.abs(Number(m[4])) + "</sup>";
    return out;
  }

  // Reading what students type. Accepted: 0.0045, .5, 45,000 (comma thousands), 4.5e-3, 4.5 x 10^-3, 4.5×10^(−3) with a true minus,
  // 4.5 * 10**-3, 4.5x10-3, 4.5 × 10⁻³ (superscripts), 10^-6, a leading = and a unit with or without a space (12.5g, 3.0 cm³).
  // Rejected with a reason: a decimal comma (1,25) and a power of ten without its exponent (3 x 10 4).
  var SUPER = {"\u2070":"0", "\u00B9":"1", "\u00B2":"2", "\u00B3":"3", "\u2074":"4", "\u2075":"5", "\u2076":"6",
    "\u2077":"7", "\u2078":"8", "\u2079":"9", "\u207B":"-", "\u207A":"+"};
  var SUPERS = /[\u2070\u00B9\u00B2\u00B3\u2074-\u2079\u207B\u207A]/g;
  function unsuper(s) { return s.replace(SUPERS, function (c) { return SUPER[c]; }); }
  // An answer longer than this, or a power of ten past this exponent, is not a number any question asks for. It gets
  // the ordinary "not a number" result instead of exact arithmetic on a huge power of ten (a pasted exponent with
  // hundreds of digits used to throw before any feedback, and 1e9999999 froze the page). Generated values stay far inside.
  var MAX_INPUT = 200, MAX_EXPONENT = 1000;
  // Shared by read and the fixed banks' parse: a true minus or a pasted dash becomes "-", runs of spaces one space, a
  // superscript power of ten 10^n, and other superscripts plain digits.
  function tidy(raw) {
    var s = String(raw).replace(/[\u2212\u2010-\u2015\uFE63\uFF0D]/g, "-").replace(/[\s\u00A0\u202F]+/g, " ").trim();
    return unsuper(s.replace(/10\s*([\u207A\u207B]?[\u2070\u00B9\u00B2\u00B3\u2074-\u2079]+)/g, function (_, e) { return "10^" + unsuper(e); }));
  }
  // " x 10^-3", " × 10^(−3)", "*10**-3", "x10-3" after a mantissa (the exponent in group 1, 2 or 3).
  var TIMES_TEN = /^\s*(?:[x×X*·]|\\times)\s*10\s*(?:(?:\^|\*\*)\s*(?:\(\s*([+-]?\d+)\s*\)|([+-]?\d+))|([+-]\d+))(?![\d.,])/;
  function read(raw) {
    var s = tidy(raw).replace(/^=\s*/, "");
    if (!s || s.length > MAX_INPUT) return null;
    var m = /^([+-]?)\s*/.exec(s), negative = m[1] === "-", mant, expo = 0, form = "plain";
    s = s.slice(m[0].length);
    if ((m = /^10\s*(?:\^|\*\*)\s*(?:\(\s*([+-]?\d+)\s*\)|([+-]?\d+))(?![\d.,])/.exec(s))) {
      mant = "1"; expo = Number(m[1] || m[2]); form = "pow";
    } else {
      m = /^(?:(\d{1,3}(?:,\d{3})+)(\.\d*)?|(\d+)(\.\d*)?|(\.\d+))(?![\d,])/.exec(s);
      if (!m) return /^\d[\d,]*,\d/.test(s) ? {issue:"comma"} : null;
      mant = m[1] ? m[1].replace(/,/g, "") + (m[2] || "") : m[3] !== undefined ? m[3] + (m[4] || "") : m[5];
      s = s.slice(m[0].length);
      var e = /^\s*[eE]\s*([+-]?\d+)(?![\d.,])/.exec(s);
      var t = TIMES_TEN.exec(s);
      if (e) { expo = Number(e[1]); form = "e"; m = e; }
      else if (t) { expo = Number(t[1] || t[2] || t[3]); form = "times"; m = t; }
      else if (/^\s*(?:[x×X*·]|\\times)\s*10(?!\d)/.test(s)) return {issue:"power"};
      else m = [""];
    }
    var unit = s.slice(m[0].length).trim();
    if (unit && !/^[A-Za-z\u00B5\u03BC\u00B0\u00BA%(\u00C0-\u024F]/.test(unit)) return null;
    var point = mant.indexOf("."), digits = mant.replace(".", "").replace(/^0+/, ""), trailing = 0;
    if (point < 0 && digits) { trailing = digits.length - digits.replace(/0+$/, "").length; digits = digits.slice(0, digits.length - trailing); }
    if (!(Math.abs(expo) <= MAX_EXPONENT)) return null;
    var coef = exact(mant), value = mul(coef, scale(expo));
    if (negative) { coef = neg(coef); value = neg(value); }
    return {value:value, number:toNumber(value), sf:digits.length || 1, form:form, coef:coef, unit:unit,
      place:point < 0 ? expo + trailing : expo - (mant.length - point - 1)};
  }
  // Units: the micro sign and Greek mu are the same, º typed for ° is a degree sign, a dot, star or space between
  // symbols is a product, and cm3, cm^3 and cm³ are the same. Symbols keep their case (mL is not ML); spelled-out
  // names ("meters", "metros") do not.
  function unitKey(raw) {
    return unsuper(String(raw).normalize("NFC")).trim().replace(/\.$/, "").replace(/\u03BC/g, "\u00B5").replace(/\u00BA/g, "\u00B0")
      .replace(/\u00B0\s+/g, "\u00B0").replace(/\*\*/g, "^").replace(/\s*\^\s*/g, "^")
      .replace(/\s*([/·*×.])\s*/g, function (_, c) { return c === "/" ? "/" : "·"; })
      .replace(/([A-Za-z\u00B5\u00B0)])(-?\d)/g, "$1^$2").replace(/\s+/g, "·");
  }
  function unitSame(typed, alias) {
    if (unitKey(typed) === unitKey(alias)) return true;
    var word = function (s) { return String(s).normalize("NFC").trim().replace(/\.$/, "").replace(/\s+/g, " ").toLowerCase(); };
    // Only names (five or more letters, or two words) ignore case: short symbols such as mmol and Mmol differ.
    return /^[a-z\u00C0-\u024F]+(?: [a-z\u00C0-\u024F]+)*$/i.test(alias) && (alias.length >= 5 || / /.test(alias)) && word(typed) === word(alias);
  }

  function figures(n) { return {en:n === 1 ? "1 significant figure" : n + " significant figures", es:n === 1 ? "1 cifra significativa" : n + " cifras significativas"}; }
  function places(n) {
    if (n === 0) return {en:"the nearest whole number", es:"el número entero más cercano"};
    return {en:n === 1 ? "1 decimal place" : n + " decimal places", es:n === 1 ? "1 lugar decimal" : n + " lugares decimales"};
  }
  var NOTES = {
    unit:{en:"Check the unit. This answer is in {unit}.", es:"Revisa la unidad. Esta respuesta va en {unit}."},
    noUnit:{en:"This answer has no unit.", es:"Esta respuesta no lleva unidad."},
    sci:{en:"Write the answer in scientific notation: a number from 1 to less than 10, times a power of 10.", es:"Escribe la respuesta en notación científica: un número de 1 a menos de 10, por una potencia de 10."},
    coef:{en:"In scientific notation, the first number must be at least 1 and less than 10.", es:"En notación científica, el primer número debe ser al menos 1 y menor que 10."},
    plain:{en:"Write the answer in standard notation, without a power of 10.", es:"Escribe la respuesta en notación estándar, sin potencia de 10."},
    sign:{en:"Check the sign.", es:"Revisa el signo."},
    many:{en:"Round to {figures}.", es:"Redondea a {figures}."},
    few:{en:"Your answer is rounded too far. Keep {figures}.", es:"Tu respuesta está demasiado redondeada. Conserva {figures}."},
    kept:{en:"Keep {figures}. A zero at the end after the decimal point counts.", es:"Conserva {figures}. Un cero al final después del punto decimal sí cuenta."},
    zeros:{en:"Zeros at the end of a number with no decimal point do not count, so your answer shows only {shown}. Write {sci} to show {figures}.", es:"Los ceros al final de un número sin punto decimal no cuentan, así que tu respuesta muestra solo {shown}. Escribe {sci} para mostrar {figures}."},
    whole:{en:"Enter a whole number.", es:"Escribe un número entero."}
  };
  function note(key, values) {
    var out = {};
    ["en", "es"].forEach(function (lang) {
      out[lang] = NOTES[key][lang].replace(/\{(\w+)\}/g, function (_, k) { var v = values[k]; return v && typeof v === "object" ? v[lang] : v; });
    });
    out.es = out.es.replace(/\ba el\b/g, "al").replace(/\bde el\b/g, "del"); // Redondea al número entero más cercano.
    return out;
  }
  // v (typed, its last digit at 10^place) agrees with a: |v - a| <= half of 10^place.
  function agrees(v, place, a) { return cmp(mul(abs(sub(v, a)), 2), scale(place)) <= 0; }
  // Checks one answer to a generated numeric question:
  //   answer      the exact value (any form exact() reads); precision {sf}, {decimals} or {exact:true}
  //   unit        the unit symbol shown in the answer, or null; accept: every spelling of it (symbols and names)
  //   check       {sf:"strict" | "advice", form:"sci" | "plain" | "any", unit:"required" | "optional", digits:"exact"}
  //   traps       [{answer, note:{en, es}}]: wrong values from known mistakes, each with its own feedback
  // A value is right when it equals the correctly rounded answer, or has more digits than asked that are either the
  // exact answer correctly rounded at their last digit, or within one unit of it and round to the right answer. Fewer digits that are the exact answer rounded there are "rounded too far".
  // With sf "strict" the precision must also match.
  function judge(q, raw) {
    var r = read(raw), check = q.check || {}, notes = [], P = q.precision || {exact:true};
    if (!r) return {valid:false, reason:"number"};
    if (r.issue) return {valid:false, reason:r.issue};
    if (check.unit === "required" && q.unit && !r.unit) return {valid:false, reason:"unit"};
    var unitOK = !r.unit || (q.accept || []).some(function (alias) { return unitSame(r.unit, alias); });
    if (!unitOK) notes.push(q.unit ? note("unit", {unit:q.unit}) : note("noUnit", {}));
    var formOK = true;
    if (check.form === "sci") {
      if (r.form === "plain") { formOK = false; notes.push(note("sci", {})); }
      else if (cmp(abs(r.coef), 1) < 0 || cmp(abs(r.coef), 10) >= 0) { formOK = false; notes.push(note("coef", {})); }
    } else if (check.form === "plain" && r.form !== "plain") { formOK = false; notes.push(note("plain", {})); }
    // Rounded to decimal places (nearest whole number, nearest degree), a whole number like 40 is exact to the ones place:
    // its zeros at the end are not a significant-figure question there.
    if (P.decimals !== undefined && P.decimals >= 0 && r.form === "plain" && r.place > 0) r.place = 0;
    var A = exact(q.answer), v = r.value, valueOK, precisionOK, R = rounded(A, P);
    if (P.exact) {
      valueOK = cmp(v, A) === 0; precisionOK = v.d === 1n;
      if (valueOK && !precisionOK) notes.push(note("whole", {}));
    } else {
      // Right: the correctly rounded answer, or more digits that are the exact answer correctly rounded there (255 for
      // 254.79 when two figures were asked: rounding 255 again would give 260), or more digits within one unit of their
      // last one that round to it (a cut-off calculator value). Where only the decimal point moves (digits "exact"),
      // nothing is cut off and every digit must match: 1.1 x 10^8 is not 1 x 10^8.
      // Rounded too far: fewer digits, but the exact answer rounded half up at that digit (9.5 to one figure is 10, not 9).
      var equal = cmp(v, R.value) === 0, settled = check.digits === "exact", want = P.sf ? figures(P.sf) : places(P.decimals);
      var finer = P.sf ? r.sf > P.sf : r.place < -P.decimals, coarser = P.sf ? r.sf < P.sf : r.place > -P.decimals;
      valueOK = equal || (finer && !settled && (cmp(roundAt(A, r.place), v) === 0 || (cmp(abs(sub(v, A)), scale(r.place)) <= 0 && cmp(rounded(v, P).value, R.value) === 0)));
      precisionOK = P.sf ? r.sf === P.sf : r.place === -P.decimals;
      if (valueOK && !precisionOK) {
        if (finer) notes.push(note("many", {figures:want}));
        else if (r.form === "plain" && r.place > 0 && P.sf) notes.push(note("zeros", {shown:figures(r.sf), figures:want, sci:pretty(write(A, P, "sci"))}));
        else notes.push(note("kept", {figures:want}));
      } else if (!valueOK && sign(v) && coarser && cmp(roundAt(A, r.place), v) === 0) notes.push(note("few", {figures:want}));
    }
    if (!valueOK && sign(A) && sign(v) && (cmp(neg(v), R.value) === 0 || agrees(neg(v), r.place, A))) notes.push(note("sign", {}));
    if (!valueOK) (q.traps || []).some(function (trap) {
      var T = exact(trap.answer);
      if (cmp(v, rounded(T, P).value) === 0 || (r.sf >= 2 && agrees(v, r.place, T))) { notes.push(trap.note); return true; }
      return false;
    });
    var correct = valueOK && unitOK && formOK && (check.sf !== "strict" || precisionOK);
    return {valid:true, correct:correct, valueOK:valueOK, unitOK:unitOK, formOK:formOK, precisionOK:precisionOK, notes:notes};
  }
  // "A 11 kg cart" reads "An 11 kg cart": a number that starts with 8, and 11 or 18 on its own or before a point or comma,
  // is said with a vowel. English only. A capital A is changed only where a sentence starts, never the symbol A (amperes).
  function article(text) { return text.replace(/(^|[.?!]\s+)A (?=8|1[18](?!\d))/g, "$1An ").replace(/(\s)a (?=8|1[18](?!\d))/g, "$1an "); }
  function int(random, lo, hi) { return lo + Math.floor(random() * (hi - lo + 1)); }
  function pick(random, list) { return list[Math.floor(random() * list.length)]; }
  // A generated bank from {topics, generators, perTopic, mixedSize, lesson, copy}. A generator is {key, topic,
  // make(random) -> params, build(params) -> question fields}; params are strings, so a question's id
  // ("key|param|param") rebuilds it exactly. Sets cycle through each topic's generators and never repeat an id.
  function generatedBank(spec) {
    var byKey = {};
    spec.generators.forEach(function (g) { byKey[g.key] = g; });
    function build(g, params) {
      var q = Object.assign({id:[g.key].concat(params).join("|"), topic:g.topic}, g.build(params));
      if (q.prompt) q.prompt = {en:article(q.prompt.en), es:q.prompt.es};
      return q;
    }
    function generate(topic, _model, random) {
      random = random || Math.random;
      var topics = topic === "mixed" ? spec.topics.map(function (t) { return t.id; }) : [topic], out = [], seen = {};
      topics.forEach(function (id, i) {
        var count = topic === "mixed" ? Math.floor(spec.mixedSize / topics.length) + (i < spec.mixedSize % topics.length ? 1 : 0) : spec.perTopic;
        var gens = shuffle(spec.generators.filter(function (g) { return g.topic === id; }), random);
        for (var k = 0; k < count; k++) {
          var g = gens[k % gens.length], q = null;
          for (var tries = 0; tries < 60 && (!q || seen[q.id]); tries++) q = build(g, g.make(random));
          seen[q.id] = true; out.push(q);
        }
      });
      return out;
    }
    function rebuild(id) { var parts = String(id).split("|"); return build(byKey[parts[0]], parts.slice(1)); }
    var copy = {title:spec.copy.title, es:Object.assign({}, interfaceEs, spec.copy.es)};
    return {topics:spec.topics, generators:spec.generators, perTopic:spec.perTopic, mixedSize:spec.mixedSize, lesson:spec.lesson,
      copy:copy, generate:generate, rebuild:rebuild};
  }

  // Spanish for the engine's own words on generated-practice pages (each page adds its own).
  var interfaceEs = {
    "ZornScience home":"Inicio de ZornScience", "Activity tools":"Herramientas de la actividad",
    "Instructions":"Instrucciones", "Close":"Cerrar", "Close instructions":"Cerrar instrucciones",
    "Share":"Compartir", "Share activity":"Compartir actividad", "Share this activity":"Compartir esta actividad",
    "Close share options":"Cerrar opciones para compartir", "Share link":"Enlace para compartir", "Copy link":"Copiar enlace", "Email":"Correo electrónico",
    "Link copied.":"Enlace copiado.", "Link selected. Copy it with Ctrl+C or Command+C.":"Enlace seleccionado. Cópialo con Ctrl+C o Command+C.",
    "Share a fresh activity. Your answers and results are not included.":"Comparte una actividad nueva. Tus respuestas y resultados no se incluyen.",
    "Your answers stay in this tab. No account needed.":"Tus respuestas se quedan en esta pestaña. No necesitas una cuenta.",
    "← Back to the lesson":"← Volver a la lección", "Topic":"Tema", "Mixed review":"Repaso mixto", "Start practice":"Comenzar práctica",
    "Check answer":"Comprobar respuesta", "Next question":"Siguiente pregunta", "See results":"Ver resultados",
    "Question {n} of {total}":"Pregunta {n} de {total}", "{n} of {total} correct":"{n} de {total} correctas", "Set progress":"Avance de la serie",
    "Your answer":"Tu respuesta", "Choose one answer.":"Elige una respuesta.", "Select an answer first.":"Primero selecciona una respuesta.",
    "Enter a number using a decimal point or scientific notation.":"Escribe un número con punto decimal o notación científica.",
    "Use a decimal point, not a comma, like 3.5.":"Usa punto decimal, no coma, como en 3.5.",
    "Write the power of 10 with ^, like 3.2 x 10^4.":"Escribe la potencia de 10 con ^, como en 3.2 x 10^4.",
    "Type the unit after the number.":"Escribe la unidad después del número.",
    "Correct.":"Correcto.", "Incorrect.":"Incorrecto.", "Correct value; check significant figures.":"Valor correcto; revisa las cifras significativas.",
    "Correct value; check decimal places.":"Valor correcto; revisa los lugares decimales.",
    "Correct answer: ":"Respuesta correcta: ", "Your set is complete":"Tu serie está completa", "Try again":"Intentar de nuevo", "Choose another topic":"Elegir otro tema",
    "Results by topic":"Resultados por tema", "Review these questions":"Repaso de estas preguntas", "All correct. Try another topic when you are ready.":"Todo correcto. Intenta otro tema cuando quieras.",
    "{score} of {total} correct ({percent}%).":"{score} de {total} correctas ({percent}%).", "{n} questions":"{n} preguntas", "Choose a unit":"Elige una unidad",
    // Fixed banks (the AP units) carry these in their own tables; the same Spanish here covers any fixed bank that does not.
    "Enter an exact whole number.":"Escribe un número entero exacto.", "Use {n} significant figures.":"Usa {n} cifras significativas.", "Use 1 decimal place.":"Usa 1 decimal.", "Use {n} decimal places.":"Usa {n} decimales.", "Choose a unit first.":"Primero elige una unidad.", "Your value is within tolerance, but the unit is incorrect.":"Tu valor está dentro de la tolerancia, pero la unidad es incorrecta.", "The unit is incorrect. Use {unit}.":"La unidad es incorrecta. Usa {unit}.", "Use {n} significant figures in your final answer.":"Usa {n} cifras significativas en tu respuesta final.", "Round your final answer to {n} decimal places.":"Redondea tu respuesta final a {n} decimales.",
  };
  // The words of the skill cards, session header, steps panel and results (engine 1.1). The engine uses these before a
  // page's own table, so an older page string with the same English (the AP banks' unused "Choose a topic" heading)
  // cannot rename a button.
  var engineEs = {
    "Choose a skill to practice":"Elige una habilidad para practicar", "Choose a topic to practice":"Elige un tema para practicar",
    "Choose a skill":"Elegir una habilidad", "Choose a topic":"Elegir un tema",
    "Every skill in one set":"Todas las habilidades en una serie", "Every topic in one set":"Todos los temas en una serie",
    "1 typed answer":"1 respuesta escrita", "{n} typed answers":"{n} respuestas escritas", "{n} multiple choice":"{n} de opción múltiple",
    "Typed answers":"Respuestas escritas", "Typed answers with units":"Respuestas escritas con unidades", "Typed equations":"Ecuaciones escritas",
    "Multiple choice":"Opción múltiple", "Show the steps":"Mostrar los pasos", "{n} correct in a row.":"{n} correctas seguidas.",
    "{n} in a row":"{n} seguidas", "Best streak: {n} in a row":"Mejor racha: {n} seguidas", "New numbers":"Números nuevos",
    "Practice my misses":"Practicar mis errores", "Results by skill":"Resultados por habilidad",
    // The optional confidence rating (engine 1.2). Gender-neutral wording, so no form of "seguro" or "segura" is needed.
    "How sure are you?":"¿Qué tanta seguridad tienes?", "Optional":"Opcional", "Guessing":"Estoy adivinando",
    "Fairly sure":"Algo de seguridad", "Very sure":"Mucha seguridad", "How sure you were":"Qué tanta seguridad tenías",
    "You were very sure, but this answer is wrong. A sure answer that is wrong usually means a mixed-up idea, so read the steps closely.":"Tenías mucha seguridad, pero esta respuesta es incorrecta. Cuando una respuesta con mucha seguridad es incorrecta, casi siempre hay una idea confundida, así que lee los pasos con atención.",
    "Correct, but you were guessing. Read the steps so you know it next time.":"Es correcta, pero estabas adivinando. Lee los pasos para que la próxima vez lo sepas.",
    "Wrong but very sure: {n}. Start your review with these. They are marked below.":"Incorrectas con mucha seguridad: {n}. Empieza tu repaso con estas. Están marcadas abajo.",
    "Every answer you were very sure of was correct.":"Todas las respuestas en las que tenías mucha seguridad fueron correctas.",
    // The reason step (engine 1.3), the second tier on questions whose bank gives q.reasons. "Razón" is the plain word a
    // Mexican student hears for "reason"; the AP sets' "razón molar" (ratio) never appears on the same screen.
    "Why? Pick the reason for your answer.":"¿Por qué? Elige la razón de tu respuesta.",
    "Your answer is locked in. Now pick the reason.":"Tu respuesta ya quedó fijada. Ahora elige la razón.",
    "Pick a reason first.":"Primero elige una razón.",
    "Your reason is right too.":"Tu razón también es correcta.",
    "Right answer, but not the right reason.":"La respuesta es correcta, pero la razón no.",
    "Your reason is right, so use it to check the answer choices again.":"Tu razón es correcta, así que úsala para revisar otra vez las opciones de respuesta.",
    "Correct reason: ":"Razón correcta: ",
    "Answer and reason":"Respuesta y razón",
    "Right answer and right reason":"Respuesta y razón correctas",
    "Right answer, wrong reason: {n}. A right answer for a wrong reason can fail on the next question, so review these too. They are marked below.":"Respuesta correcta con razón incorrecta: {n}. Una respuesta correcta con una razón incorrecta puede fallar en la siguiente pregunta, así que repasa estas también. Están marcadas abajo.",
    "Every right answer also had the right reason.":"Todas tus respuestas correctas también tuvieron la razón correcta.",
    "Wrong reason":"Razón incorrecta",
    // The next step under each topic of the results (engine 1.4).
    "Next step:":"Siguiente paso:", "(opens in a new tab)":"(se abre en una pestaña nueva)"
  };
  Object.keys(engineEs).forEach(function (key) { interfaceEs[key] = engineEs[key]; });

  var api = {shuffle:shuffle, makeSet:makeSet, parse:parse, inspect:inspect, lessonLink:lessonLink,
    exact:exact, add:add, sub:sub, mul:mul, div:div, neg:neg, abs:abs, cmp:cmp, sign:sign, toNumber:toNumber, scale:scale,
    magnitude:magnitude, roundAt:roundAt, rounded:rounded, fixed:fixed, write:write, pretty:pretty, spoken:spoken,
    read:read, unitKey:unitKey, unitSame:unitSame, judge:judge, figures:figures, places:places, interfaceEs:interfaceEs, engineEs:engineEs,
    article:article, int:int, pick:pick, generatedBank:generatedBank};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  document.querySelectorAll("[data-zsa-practice]").forEach(function (root) {
    root.addEventListener("zsa:request-model", function (event) { event.detail.receive(api); });
  });
}());
