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
    if (spanish && failed) { fallback(); find(false); show(); return; }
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
    find(spanish);
    show();
  }
  // Search and "Pick your class": the controls are in index.html, hidden until this script is running, so a page
  // without scripts never shows controls that do nothing. Matching ignores case and accents and runs on the words as
  // shown, so a Spanish page is searched in Spanish. Nothing is saved.
  //   Classes come from each card's section; the AP Chemistry unit practice in Test prep also counts as Chemistry,
  //   and the lab graphing tool belongs to every science class.
  // Card pictures: tools/build-home.js leaves each address in data-src. Offline the cards show no pictures (a picture
  // is stored only with its own activity, and a failed request would be an error), and a picture that fails to load
  // is taken out, so a card never shows an empty frame.
  function pictures() {
    if (navigator.onLine === false) return;
    root.querySelectorAll("img.zsa-home-thumb[data-src]").forEach(function (img) {
      img.addEventListener("error", function () { img.remove(); });
      img.src = img.getAttribute("data-src");
      img.removeAttribute("data-src");
    });
  }
  pictures();
  var CLASSES = {chemistry: ["chemistry"], reactions: ["chemistry"], labs: ["chemistry"], biology: ["biology"], physics: ["physics"],
    "test-prep": ["test-prep"], "quantitative-skills": ["math"], "lab-tools": ["chemistry", "biology", "physics"],
    "study-tools": ["chemistry", "biology", "physics", "test-prep", "math"]};
  function plain(text) { return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function find(spanish) {
    var box = root.querySelector(".zsa-home-find");
    var search = document.getElementById("zsa-home-search"), pick = document.getElementById("zsa-home-class");
    var results = root.querySelector(".zsa-home-results"), none = root.querySelector(".zsa-home-none");
    if (!box || !search || !pick || box.getAttribute("data-ready")) return;
    box.setAttribute("data-ready", "");
    var sections = Array.from(root.querySelectorAll(".zsa-home-section"));
    var cards = [];
    sections.forEach(function (section) {
      section.querySelectorAll(".zsa-home-card").forEach(function (card) {
        var link = card.querySelector("h3 a"), href = link ? link.getAttribute("href") : "";
        var classes = (CLASSES[section.id] || []).slice();
        if (/^apchem-/.test(href) && classes.indexOf("chemistry") < 0) classes.push("chemistry");
        cards.push({card: card, section: section, classes: classes, text: plain(card.textContent)});
      });
    });
    var chips = Array.from(root.querySelectorAll(".zsa-home-nav li"));
    function run() {
      var words = plain(search.value).split(/\s+/).filter(Boolean), cls = pick.value, shown = 0, filtered = !!(words.length || cls);
      var open = {};
      cards.forEach(function (c) {
        var ok = (!cls || c.classes.indexOf(cls) >= 0) && words.every(function (w) { return c.text.indexOf(w) >= 0; });
        c.card.hidden = !ok;
        if (ok) { shown++; open[c.section.id] = true; }
      });
      sections.forEach(function (section) { section.hidden = !open[section.id]; });
      chips.forEach(function (li) { var a = li.querySelector("a"); li.hidden = !open[(a.getAttribute("href") || "").slice(1)]; });
      none.hidden = shown > 0;
      results.textContent = !filtered ? "" : spanish ? (shown === 1 ? "1 actividad" : shown + " actividades")
        : (shown === 1 ? "1 activity" : shown + " activities");
    }
    var timer = 0;
    search.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 150); });
    search.addEventListener("search", run);
    pick.addEventListener("change", run);
    box.hidden = false;
    run();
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
