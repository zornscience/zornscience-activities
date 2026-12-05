(function () {
  "use strict";
  // Landing page: the language toggle and links, through shared/zsa-i18n.js. English is the default and needs no
  // strings. In Spanish (?lang=es) the strings are in home-es.js, which home-lang.js has already started downloading
  // in the head (only for Spanish) while it hides the page, so the English text never shows. Once they are in,
  // home.js shows the page.
  //   Which activities open in Spanish is decided in shared/zsa-locales.js. tools/build-home.js writes each card's
  //   EN / ES badge from it into index.html, with the card's status in data-zsa-locale; the card links and the
  //   "(en inglés)" notices here come from that attribute.
  var html = document.documentElement;
  function show() { html.classList.remove("zsa-home-wait"); }
  var root = document.querySelector('[data-zsa-activity="home"]');
  if (!root) { show(); return; }
  var i18n;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
  if (!i18n) { show(); return; }
  // configure() rewrites every link as an absolute URL. The landing page keeps its links exactly as written, adding
  // only lang=es in Spanish, so English links are unchanged.
  var links = Array.from(root.querySelectorAll("a[href]")).map(function (a) { return [a, a.getAttribute("href")]; });
  var titles = new Map();
  root.querySelectorAll(".zsa-home-card h3 a").forEach(function (a) { titles.set(a, a.textContent); });
  function status(card) {
    var badge = card.querySelector("[data-zsa-locale]");
    return badge ? badge.getAttribute("data-zsa-locale") : "es";
  }
  // failed: the Spanish strings did not arrive, so the page is in English although Spanish was asked for.
  function apply(es, failed) {
    i18n.configure({title:"Practice Activities", es:es});
    var spanish = i18n.lang === "es";
    links.forEach(function (pair) {
      var a = pair[0], href = pair[1], card = a.closest(".zsa-home-card");
      if (/^(?:[a-z]+:|\/\/|#)/i.test(href)) return;
      if (!spanish || card && status(card) !== "es") { a.setAttribute("href", href); return; }
      // Add lang=es before any #fragment so a card can link straight to a tab inside an activity.
      var cut = href.indexOf("#"), path = cut < 0 ? href : href.slice(0, cut);
      a.setAttribute("href", path + (path.indexOf("?") >= 0 ? "&" : "?") + "lang=es" + (cut < 0 ? "" : href.slice(cut)));
    });
    if (spanish && failed) { fallback(); show(); return; }
    if (spanish) root.querySelectorAll(".zsa-home-card").forEach(function (card) {
      if (status(card) === "es") return;
      // This activity opens in English. The words " (en inglés)" are inside the link, so they are read before the
      // link is followed, and a title that has no Spanish version is marked as English.
      var a = card.querySelector("h3 a"), note = document.createElement("span");
      if (a.textContent === titles.get(a)) a.setAttribute("lang", "en");
      note.setAttribute("lang", "es-MX");
      note.textContent = " (en inglés)";
      a.appendChild(note);
    });
    show();
  }
  // The words are English, so the page says so (a screen reader would otherwise read them with a Spanish voice), with a
  // short Spanish notice that says why. The activity links keep lang=es, so each one still opens in Spanish.
  function fallback() {
    html.lang = "en";
    var toggles = root.querySelectorAll(".zsa-languages a");
    Array.prototype.forEach.call(toggles, function (a) {
      if (a.lang === "en") a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    var note = document.createElement("p");
    note.className = "zsa-home-notice";
    note.setAttribute("lang", "es-MX");
    note.setAttribute("role", "status");
    note.textContent = "No se pudo cargar la traducción al español, así que esta página se muestra en inglés. Los enlaces de las actividades siguen abriéndose en español cuando existe esa versión.";
    root.insertBefore(note, root.firstChild);
  }
  if (i18n.lang !== "es") { apply({}); return; }
  // The address of home-es.js is in index.html, inside a <template> so that English visitors never fetch it.
  var template = document.getElementById("zsa-home-es"), source = template && template.content.querySelector("script");
  if (!source) { apply({}, true); return; }
  var script = document.createElement("script");
  script.addEventListener("load", function () {
    var es = {};
    root.dispatchEvent(new CustomEvent("zsa:request-home-es", {detail:{receive:function (strings) { es = strings; }}}));
    apply(es, !Object.keys(es).length);
  });
  // Without its strings the page still works, in English.
  script.addEventListener("error", function () { apply({}, true); });
  script.src = source.getAttribute("src");
  document.head.appendChild(script);
}());
