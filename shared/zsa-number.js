(function () {
  "use strict";
  // Reading a typed number the same way in every lab that loads this file (Equilibrium K, Reaction Energy, Free Energy).
  // tidy() rewrites the common ways to type one number into the plain form each lab's own parser already reads:
  //   a typeset minus or a pasted dash is "-", 1,420 is 1420 (commas only in groups of three after a first group that
  //   does not start with 0), and 3.60 x 10^-3, 3.60*10^(-3), 3.60 × 10⁻³ and 10^-3 are 3.60e-3 and 1e-3.
  // It never guesses. A decimal comma (0,0036 or 2,25) and a power of ten without its ^ (3.6 x 10 -3) stay as typed, so
  // the lab's parser refuses them, and issue() says which message to show. The lessons use a decimal point in both
  // languages. No code execution, no globals.
  var SUPER = {"\u2070": "0", "\u00B9": "1", "\u00B2": "2", "\u00B3": "3", "\u2074": "4", "\u2075": "5", "\u2076": "6",
    "\u2077": "7", "\u2078": "8", "\u2079": "9", "\u207B": "-", "\u207A": "+"};
  var POWER = "10\\s*(?:\\^|\\*\\*)\\s*(?:\\(\\s*([+-]?\\d{1,3})\\s*\\)|([+-]?\\d{1,3}))(?![\\d.,])";
  var TIMES_POWER = new RegExp("(\\d\\.?)\\s*[xX×*·]\\s*" + POWER, "g");
  var BARE_POWER = new RegExp("(^|[+-]\\s*)" + POWER, "g");
  function tidy(raw) {
    var s = String(raw).replace(/[\u2212\u2010-\u2015\uFE63\uFF0D]/g, "-").replace(/[\s\u00A0\u202F]+/g, " ").trim();
    s = s.replace(/10\s*([\u207A\u207B]?[\u2070\u00B9\u00B2\u00B3\u2074-\u2079]+)/g, function (_, power) {
      return "10^" + power.split("").map(function (c) { return SUPER[c]; }).join("");
    });
    // Not inside a longer number, after a decimal point or in an exponent.
    s = s.replace(/[1-9]\d{0,2}(?:,\d{3})+(?![\d,])/g, function (group, at, whole) {
      return /(?:[\d.,]|[eE^(]\s*[+-]?\s*)$/.test(whole.slice(0, at)) ? group : group.replace(/,/g, "");
    });
    return s.replace(TIMES_POWER, function (_, digit, a, b) { return digit + "e" + (a || b); })
      .replace(BARE_POWER, function (_, sign, a, b) { return sign + "1e" + (a || b); });
  }
  // Why a typed answer could not be read: "empty", "comma", "power" or "number".
  function issue(raw) {
    var s = tidy(raw);
    return !s ? "empty" : /\d\s*,|,\s*\d/.test(s) ? "comma" : /\d\.?\s*[xX×*·]\s*10(?!\d)/.test(s) ? "power" : "number";
  }
  var MESSAGES = {
    empty: "Type only the number, like 3.2e4 or 3.2 x 10^4.",
    number: "Type only the number, like 3.2e4 or 3.2 x 10^4.",
    comma: "Use a decimal point, not a comma, like 3.5.",
    power: "Write the power of 10 with ^, like 3.2 x 10^4."
  };
  var api = Object.freeze({tidy: tidy, issue: issue, MESSAGES: Object.freeze(MESSAGES)});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector("[data-zsa-activity]");
  if (root) root.addEventListener("zsa:request-number", function (event) { event.detail.receive(api); });
}());
