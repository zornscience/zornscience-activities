// The one list of which activities open in Spanish. tools/build-home.js writes every landing page card's EN / ES badge
// from it into index.html (run it after any change here), with the status that home.js reads for the card's link and
// "(en inglés)" notice, and tests/unit/locales.test.js checks it against the activity pages themselves.
//   "es"      Spanish is published: the card links to ?lang=es and shows the EN / ES badge. This is the default for
//             any activity not listed below.
//   "review"  Spanish is written but waits for a bilingual educator to review the whole workflow (instructions,
//             feedback, graphs, exports). The page opens in English, the card says so, and there is no ES toggle.
//             To publish one: turn on its flag (FLAGS.spanishToggle in mitosis-lab/data.js), add its Spanish
//             description to tools/seo-pages.js, delete its line here, and run node tools/build-home.js.
//   "en"      There is no Spanish version.
(function () {
  "use strict";
  var NOT_PUBLISHED = {
    "mitosis-lab": "review",
    "act": "en",
    "act-question-generator": "en"
  };
  function slug(href) { return String(href).replace(/[?#].*$/, "").replace(/^\.?\//, "").replace(/\/+$/, ""); }
  function status(href) { return Object.prototype.hasOwnProperty.call(NOT_PUBLISHED, slug(href)) ? NOT_PUBLISHED[slug(href)] : "es"; }
  // Link for the Spanish page of an activity, or the plain link when there is no published Spanish.
  function link(href, lang) {
    if (lang !== "es" || status(href) !== "es") return href;
    return href + (href.indexOf("?") >= 0 ? "&" : "?") + "lang=es";
  }
  // The badge on a card: what the student can open, as visible text and as words for a screen reader.
  var BADGES = {
    en: {es: {text: "EN / ES", words: "Available in English and Spanish"}, none: {text: "English only", words: "English only"}},
    es: {es: {text: "EN / ES", words: "Disponible en inglés y español"}, none: {text: "Solo en inglés", words: "Solo en inglés"}}
  };
  function badge(href, lang) { return BADGES[lang === "es" ? "es" : "en"][status(href) === "es" ? "es" : "none"]; }
  var api = {slug: slug, status: status, link: link, badge: badge, NOT_PUBLISHED: NOT_PUBLISHED, EN_NOTE: " (en inglés)"};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  // Same hand-off as shared/zsa-i18n.js: the page asks for the list with an event.
  var root = document.querySelector("[data-zsa-activity]");
  if (root) root.addEventListener("zsa:request-locales", function (event) { event.detail.receive(api); });
}());
