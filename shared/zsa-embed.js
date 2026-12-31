(function () {
  "use strict";
  var root = document.querySelector("[data-zsa-activity]");
  if (!root) return;
  spanishLinks();
  if (new URLSearchParams(window.location.search).get("embed") !== "1") return;
  root.classList.add("zsa--embedded");
  root.querySelectorAll("[data-zsa-chrome]").forEach(function (node) { node.hidden = true; });
  // Links that leave the activity open in the lesson's window. A link to a place on this page (#material-settings)
  // stays in the frame: sent to the top window it would reload the lesson with the activity's address instead of
  // scrolling the frame, and fail altogether where a host blocks top navigation.
  root.querySelectorAll("a").forEach(function (node) {
    var href = node.getAttribute("href");
    // A bare "#" is a placeholder (the Share dialog's Email link, which the header turns into a mailto: address).
    if (href !== null && href.length > 1 && href.charAt(0) === "#") return;
    node.target = "_top";
  });
  if (window.parent === window) return;
  var last = 0;
  function report() {
    // The body has no margin (zsa-base.css), so the root's height is the page height. 2px guards against rounding.
    var height = Math.ceil(root.getBoundingClientRect().height + 2);
    if (height === last) return;
    last = height;
    window.parent.postMessage({type:"zsa:resize", activity:root.getAttribute("data-zsa-activity"), height:height}, "https://zornscience.org");
  }
  window.addEventListener("load", report);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(report).observe(root);
  else {
    // Older browsers without ResizeObserver: measure again after a window resize or a change inside the activity (a
    // lab check opening, a result appearing), at most every 100 ms, so an animation does not measure every frame.
    var timer = null;
    var soon = function () { if (timer === null) timer = setTimeout(function () { timer = null; report(); }, 100); };
    window.addEventListener("resize", soon);
    if (typeof MutationObserver !== "undefined") new MutationObserver(soon).observe(root, {subtree:true, childList:true, attributes:true, characterData:true});
  }
  report();

  // In Spanish, every link to a zornscience.org page goes to its /es/ twin (Style Kit section 4): the home page, the
  // lesson, unit and course pages, the Students pages and a from= back link. Files under /wp-content/, the REST API,
  // pages already under /es/, and links marked hreflang="en" or class zs-no-translate (as in the ZornScience Language
  // plugin) stay as they are. The site serves the English page for a twin that is not published yet. The English
  // address is kept on the link, so an in-place switch back to English puts it back. The page's language is the
  // html lang attribute, which every activity sets on load and on an in-place switch; a link a script adds or changes
  // later is caught too.
  function spanishLinks() {
    var SITE = "https://zornscience.org/", html = document.documentElement;
    var spanish = function () { return /^es\b/i.test(html.lang); };
    function fix(a) {
      var href = a.getAttribute("href");
      if (!href) return;
      if (spanish()) {
        if (href.indexOf(SITE) !== 0 || /^en\b/i.test(a.getAttribute("hreflang") || "") || a.classList.contains("zs-no-translate") ||
              a.hasAttribute("data-zsa-es-href")) return; // shared/zsa-i18n.js bilingual() switches these itself
        var path = href.slice(SITE.length);
        // Some labs add /es/ to their own back link in Spanish as well; adding it to a link already done here would
        // make /es/es/, so that becomes one /es/.
        if (/^es\/es(\/|$)/.test(path)) { a.setAttribute("href", SITE + path.slice(3)); return; }
        if (/^(es|wp-content|wp-json|wp-admin)(\/|$)/.test(path)) return;
        a.setAttribute("data-zsa-en-href", href);
        a.setAttribute("href", SITE + "es/" + path);
      } else if (a.hasAttribute("data-zsa-en-href")) {
        var english = a.getAttribute("data-zsa-en-href");
        a.removeAttribute("data-zsa-en-href");
        // Put the English address back only if nothing else has changed the link since.
        if (href === SITE + "es/" + english.slice(SITE.length)) a.setAttribute("href", english);
      }
    }
    function fixAll() { Array.prototype.forEach.call(document.querySelectorAll("a[href]"), fix); }
    fixAll();
    if (typeof MutationObserver === "undefined") return;
    new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.type === "attributes" && record.target === html) fixAll();
        else if (record.type === "attributes" && record.target.nodeName === "A") fix(record.target);
        else if (record.type === "childList") Array.prototype.forEach.call(record.addedNodes, function (node) {
          if (node.nodeType !== 1) return;
          if (node.nodeName === "A") fix(node);
          Array.prototype.forEach.call(node.querySelectorAll("a[href]"), fix);
        });
      });
    }).observe(html, {subtree: true, childList: true, attributes: true, attributeFilter: ["href", "lang"]});
  }
}());
