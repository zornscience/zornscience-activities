// Sticker Price vs Your Price: the calculations, with no DOM, no clock and no randomness. The page receives this
// object through a one-use event ("zsa:request-model"); Node tests require it. Every amount is whole US dollars per
// year. Gift aid (grants and scholarships) lowers the price. Loans and work-study never do: they are reported apart.
(function () {
  "use strict";
  var COSTS = ["tuition", "fees", "housing", "food", "books", "transport", "personal"];
  var GROUPS = ["federal", "state", "institutional", "outside"];
  var OTHER = ["federalLoans", "otherLoans", "workStudy"];
  var MAX_COLLEGES = 4, MAX_AMOUNT = 1000000, MAX_RATE = 15, DEFAULT_RATE = 3, YEARS = 4;

  // Reads a typed dollar amount: "12500", "12,500", "$12,500.75", " 12 500 ". Blank is 0. Cents round to the dollar.
  // Returns {value, error}; value is null when error is set ("invalid", "negative" or "large").
  function parseMoney(text) {
    var s = String(text === undefined || text === null ? "" : text).trim();
    if (s === "") return {value: 0, error: null};
    s = s.replace(/\s+/g, "");
    if (s.charAt(0) === "-") {
      var rest = s.slice(1);
      return {value: null, error: /\d/.test(rest) && !parseMoney(rest).error ? "negative" : "invalid"};
    }
    s = s.replace(/^\$/, "");
    // Commas only as thousands separators (1,000 or 12,500), or none at all.
    if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d*)?$|^\.\d+$/.test(s)) return {value: null, error: "invalid"};
    var n = Number(s.replace(/,/g, ""));
    if (!isFinite(n)) return {value: null, error: "invalid"};
    n = Math.round(n);
    if (n > MAX_AMOUNT) return {value: null, error: "large"};
    return {value: n, error: null};
  }

  // Reads the yearly cost increase in percent: 0 to 15, with up to one decimal place kept ("3", "3.5", "4 %").
  function parseRate(text) {
    var s = String(text === undefined || text === null ? "" : text).trim().replace(/\s*%$/, "");
    if (s === "") return {value: 0, error: null};
    if (!/^\d+(\.\d*)?$|^\.\d+$/.test(s)) return {value: null, error: "invalid"};
    var n = Math.round(Number(s) * 10) / 10;
    if (n > MAX_RATE) return {value: null, error: "large"};
    return {value: n, error: null};
  }

  function amount(n) { return typeof n === "number" && isFinite(n) && n > 0 ? Math.round(n) : 0; }

  function blank(name) {
    var costs = {}, other = {};
    COSTS.forEach(function (k) { costs[k] = 0; });
    OTHER.forEach(function (k) { other[k] = 0; });
    return {name: name || "", costs: costs, aid: [], other: other};
  }

  function sticker(college) {
    return COSTS.reduce(function (sum, k) { return sum + amount(college.costs[k]); }, 0);
  }
  // Gift aid for one year: renewable awards every year, one-time awards in the first year only (year 1).
  function giftAid(college, year) {
    return college.aid.reduce(function (sum, a) {
      return sum + (a.renewable || year === 1 ? amount(a.amount) : 0);
    }, 0);
  }
  function groupTotals(college) {
    var totals = {};
    GROUPS.forEach(function (g) { totals[g] = 0; });
    college.aid.forEach(function (a) { if (totals[a.group] !== undefined) totals[a.group] += amount(a.amount); });
    return totals;
  }

  // Fields whose typed text could not be read. The page keeps that text in college.raw by field key ("cost-tuition",
  // "aid-3" for the award with id 3, "other-workStudy") and counts the field as $0 meanwhile, so results that use it
  // are not real. Returns the keys in page order: costs, awards, then loans and work-study.
  function invalidFields(college) {
    var raw = college.raw || {};
    var keys = COSTS.map(function (k) { return "cost-" + k; })
      .concat(college.aid.map(function (a) { return "aid-" + a.id; }))
      .concat(OTHER.map(function (k) { return "other-" + k; }));
    return keys.filter(function (k) { return Object.prototype.hasOwnProperty.call(raw, k) && parseMoney(raw[k]).error !== null; });
  }

  // One college's results. rate is the yearly cost increase in percent. Costs grow each year by that rate; renewable
  // aid stays the same each year, and one-time aid counts in year 1 only. A year's net price is never below $0.
  // rate null means the typed increase could not be read: the four-year outputs are then left out (years is empty,
  // fourSticker, fourGift and fourNet are null). incomplete lists the cost and award fields that could not be read
  // (the net price is not real until they are fixed); otherIncomplete lists the loan and work-study fields.
  function summary(college, rate) {
    var known = typeof rate === "number" && isFinite(rate);
    var r = known ? amount(rate * 10) / 1000 : 0, stick = sticker(college), gift = giftAid(college, 1);
    var net = Math.max(0, stick - gift);
    var covered = stick > 0 ? Math.min(100, Math.round(Math.min(gift, stick) / stick * 100)) : 0;
    var years = [];
    for (var y = 1; known && y <= YEARS; y++) {
      var cost = stick * Math.pow(1 + r, y - 1), aid = giftAid(college, y);
      years.push({year: y, sticker: cost, gift: aid, net: Math.max(0, cost - aid)});
    }
    // Each year is rounded to the dollar first, so the year-by-year table adds up to the four-year total exactly.
    function total(key) { return known ? years.reduce(function (s, x) { return s + Math.round(x[key]); }, 0) : null; }
    var loans = amount(college.other.federalLoans) + amount(college.other.otherLoans), work = amount(college.other.workStudy);
    var oneTime = college.aid.reduce(function (s, a) { return s + (a.renewable ? 0 : amount(a.amount)); }, 0);
    var invalid = invalidFields(college);
    return {
      name: college.name, sticker: stick, gift: gift, net: net, covered: covered, overCovered: gift > stick && stick > 0,
      groups: groupTotals(college), oneTime: oneTime,
      years: years.map(function (x) { return {year: x.year, sticker: Math.round(x.sticker), gift: x.gift, net: Math.round(x.net)}; }),
      fourSticker: total("sticker"), fourGift: total("gift"), fourNet: total("net"),
      federalLoans: amount(college.other.federalLoans), otherLoans: amount(college.other.otherLoans), workStudy: work,
      loans: loans, stillToPay: Math.max(0, net - loans - work), entered: stick > 0,
      incomplete: invalid.filter(function (k) { return k.indexOf("other-") !== 0; }),
      otherIncomplete: invalid.filter(function (k) { return k.indexOf("other-") === 0; })
    };
  }

  // All colleges at once, with the lowest first-year net price and the lowest four-year estimate among colleges that
  // have costs entered and no cost or award that could not be read. Ties are all marked. entered counts those
  // colleges; incomplete lists the colleges left out because a cost or award could not be read. With rate null
  // (the increase could not be read) no college is marked lowest over four years.
  function compare(colleges, rate) {
    var results = colleges.map(function (c) { return summary(c, rate); });
    function ranked(s) { return s.entered && !s.incomplete.length; }
    function lowest(key) {
      var entered = results.filter(ranked);
      if (entered.length < 2) return entered.length ? [results.indexOf(entered[0])] : [];
      var min = Math.min.apply(null, entered.map(function (s) { return s[key]; }));
      return results.map(function (s, i) { return ranked(s) && s[key] === min ? i : -1; }).filter(function (i) { return i >= 0; });
    }
    var net = lowest("net"), four = typeof rate === "number" && isFinite(rate) ? lowest("fourNet") : [];
    var entered = results.filter(ranked).length;
    var incomplete = results.map(function (s, i) { return s.incomplete.length ? i : -1; }).filter(function (i) { return i >= 0; });
    return {results: results, entered: entered, lowestNet: net, lowestFour: four, incomplete: incomplete,
      differ: entered > 1 && four.length > 0 && net.join() !== four.join(),
      maxSticker: Math.max.apply(null, [0].concat(results.filter(ranked).map(function (s) { return s.sticker; })))};
  }

  // The made-up example shown on first load and after Reset. Names and award labels go through t() so the
  // Spanish page shows them in Spanish. The numbers are invented to show three lessons: a high sticker price can
  // end with a low net price (the private college), one-time awards make year 1 look cheaper than later years
  // (the out-of-state university), and a state grant such as Illinois MAP is only for colleges in that state.
  function example(t) {
    t = t || function (s) { return s; };
    function college(name, costs, aid, other) {
      var c = blank(t(name));
      COSTS.forEach(function (k, i) { c.costs[k] = costs[i]; });
      c.aid = aid.map(function (a) { return {group: a[0], label: t(a[1]), amount: a[2], renewable: a[3]}; });
      OTHER.forEach(function (k, i) { c.other[k] = other[i]; });
      return c;
    }
    return [
      college("Example State University", [12800, 3400, 7600, 4800, 1200, 1400, 2100], [
        ["federal", "Federal Pell Grant", 5000, true],
        ["state", "Illinois MAP grant", 3200, true],
        ["institutional", "Merit scholarship", 3000, true]
      ], [5500, 0, 0]),
      college("Example Private College", [49000, 1600, 8900, 6400, 1100, 900, 1600], [
        ["federal", "Federal Pell Grant", 5000, true],
        ["state", "Illinois MAP grant", 3200, true],
        ["institutional", "Presidential scholarship", 30000, true],
        ["institutional", "College grant", 10500, true]
      ], [5500, 0, 2500]),
      college("Example Out-of-State University", [30500, 2100, 8200, 5200, 1200, 2400, 2000], [
        ["federal", "Federal Pell Grant", 5000, true],
        ["institutional", "Out-of-state award", 12000, true],
        ["institutional", "First-year welcome grant", 8000, false],
        ["outside", "Community foundation scholarship", 7000, false]
      ], [5500, 4000, 0])
    ];
  }

  // Real colleges' published costs, so a student can start from a real sticker price instead of a made-up one. Each
  // amount is copied from the college's own 2026-27 cost of attendance page (source), checked on the date in checked.
  // Only costs are filled: aid, loans and work-study come from the student's own aid offer. who is the student the
  // college priced ("district-family": in-district, living with family; "resident-campus": Illinois resident living on
  // campus). total is the college's own total; loanFees is the federal loan fee the college counts in it, left out here
  // because it is paid only by a student who borrows (so the costs add up to total minus loanFees). notes name what
  // the page shows about the numbers: "housingFood" (housing and food are one amount, typed under Housing),
  // "otherInPersonal" (transportation is inside "other expenses", typed under Personal expenses), "perCredit" (tuition
  // and fees are split from the per-credit rates), "programs" (some programs cost more). Update every year (README).
  var PUBLISHED = [
    {key: "jjc", name: "Joliet Junior College", year: "2026-27", checked: "2026-12-11", who: "district-family",
      source: "https://jjc.edu/getting-started/pay-school",
      // Tuition and fees $4,590 for 30 credit hours at $118 tuition + $35 fees per credit hour.
      costs: {tuition: 3540, fees: 1050, housing: 5426, food: 0, books: 1800, transport: 2070, personal: 2680},
      total: 16618, loanFees: 52, notes: ["perCredit", "housingFood"]},
    {key: "niu", name: "Northern Illinois University", year: "2026-27", checked: "2026-12-11", who: "resident-campus",
      source: "https://niu.edu/financial-aid/process/costs.shtml",
      // Living expenses: on-campus housing with the Huskie Block 19 meal plan. Standard tuition (12 or more hours).
      costs: {tuition: 11010, fees: 3390, housing: 15046, food: 0, books: 632, transport: 2160, personal: 1560},
      total: 33872, loanFees: 74, notes: ["housingFood", "programs"]},
    {key: "uic", name: "University of Illinois Chicago", year: "2026-27", checked: "2026-12-11", who: "resident-campus",
      source: "https://financialaid.uic.edu/cost/cost-attendance-coa/",
      // Incoming full-time undergraduates; the page prints no total, so total is the sum of its lines.
      costs: {tuition: 11652, fees: 5068, housing: 17800, food: 0, books: 1400, transport: 1526, personal: 4500},
      total: 42016, loanFees: 70, notes: ["housingFood", "programs"]},
    {key: "uiuc", name: "University of Illinois Urbana-Champaign", year: "2026-27", checked: "2026-12-11", who: "resident-campus",
      source: "https://www.cost.illinois.edu/Home/Cost/R/U/Compare/12/120268/120268",
      // Base tuition for a new student starting in fall 2026 (12 hours); food and housing in a traditional hall.
      costs: {tuition: 13252, fees: 5182, housing: 15858, food: 0, books: 1200, transport: 0, personal: 2500},
      total: 37992, loanFees: 0, notes: ["housingFood", "otherInPersonal", "programs"]}
  ];
  function publishedInfo(key) { return PUBLISHED.filter(function (p) { return p.key === key; })[0] || null; }
  // A college with that real college's published costs and no aid, loans or work-study (null for an unknown key).
  function published(key) {
    var p = publishedInfo(key);
    if (!p) return null;
    var c = blank(p.name);
    COSTS.forEach(function (k) { c.costs[k] = p.costs[k]; });
    c.source = p.key;
    return c;
  }

  // $21,500 style, the same in English and Mexican Spanish (comma for thousands, point for decimals).
  function money(n) {
    var s = String(Math.round(Math.abs(n))), out = "";
    while (s.length > 3) { out = "," + s.slice(-3) + out; s = s.slice(0, -3); }
    return (n < 0 ? "-" : "") + "$" + s + out;
  }
  // The number typed back into a field after it is read: 12500 becomes "12,500", 0 becomes "".
  function fieldText(n) { return n ? money(n).slice(1) : ""; }

  var model = {COSTS: COSTS, GROUPS: GROUPS, OTHER: OTHER, MAX_COLLEGES: MAX_COLLEGES, MAX_AMOUNT: MAX_AMOUNT, MAX_RATE: MAX_RATE,
    DEFAULT_RATE: DEFAULT_RATE, YEARS: YEARS, parseMoney: parseMoney, parseRate: parseRate, blank: blank, sticker: sticker,
    giftAid: giftAid, invalidFields: invalidFields, summary: summary, compare: compare, example: example, PUBLISHED: PUBLISHED, published: published, publishedInfo: publishedInfo,
    money: money, fieldText: fieldText};
  if (typeof module === "object" && module.exports) module.exports = model;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="sticker-price-vs-your-price"]');
  if (root) root.addEventListener("zsa:request-model", function (event) { event.detail.receive(model); });
}());
