(function () {
  "use strict";
  function language(search) { return new URLSearchParams(search).get("lang") === "es" ? "es" : "en"; }
  function link(href, base, lang) {
    var url = new URL(href, base), current = new URL(base);
    if (url.protocol !== "https:" && url.protocol !== "http:") return href;
    if (url.origin !== current.origin && url.hostname !== "activities.zornscience.org") return href;
    if (lang === "es") url.searchParams.set("lang", "es");
    else url.searchParams.delete("lang");
    return url.href;
  }
  function fill(text, values) {
    return text.replace(/\{(\w+)\}/g, function (match, key) { return values[key] === undefined ? match : values[key]; });
  }
  var api = {language:language, link:link, fill:fill};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector("[data-zsa-activity]");
  if (!root) return;
  var lang = language(location.search), strings = {};
  api.lang = lang;
  api.text = function (text, values) { return fill(lang === "es" && Object.hasOwn(strings, text) ? strings[text] : text, values || {}); };
  api.localize = function localize(value) {
    if (typeof value === "string") return api.text(value);
    if (Array.isArray(value)) return value.map(localize);
    if (value && typeof value === "object") {
      var result = {};
      Object.keys(value).forEach(function (key) { result[key] = localize(value[key]); });
      return result;
    }
    return value;
  };
  api.url = function (href) { return link(href, location.href, lang); };
  // Search engine tags (written by tools/build-seo.js): on a page with Spanish, the description and the canonical
  // link follow the page language. The English description is the meta tag's content, the Spanish one its data-zsa-es.
  var description = document.querySelector('meta[name="description"][data-zsa-es]'), canonical = null, english = "";
  if (!description || typeof description.getAttribute !== "function") description = null;
  else { english = description.getAttribute("content"); canonical = document.querySelector('link[rel="canonical"]'); }
  function head(code) {
    if (!description) return;
    description.setAttribute("content", code === "es" ? description.getAttribute("data-zsa-es") : english);
    if (canonical) canonical.setAttribute("href", link(canonical.getAttribute("href"), canonical.getAttribute("href"), code));
  }
  // For an activity with its own language engine: swap the description and canonical link for the page language.
  api.head = head;
  api.configure = function (copy) {
    strings = copy.es || {};
    document.documentElement.lang = lang === "es" ? "es-MX" : "en";
    document.title = api.text(copy.title) + " | ZornScience";
    head(lang);
    // Only the initial static markup is translated here. Dynamic views use text() or localized data.
    function visit(el) {
      if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) return;
      Array.from(el.childNodes).forEach(function (child) {
        if (child.nodeType === 3 && child.textContent.trim()) {
          var text = child.textContent, trimmed = text.trim();
          child.textContent = text.replace(trimmed, api.text(trimmed));
        } else if (child.nodeType === 1) visit(child);
      });
      ["aria-label", "placeholder", "title", "alt"].forEach(function (attr) {
        if (el.hasAttribute(attr)) el.setAttribute(attr, api.text(el.getAttribute(attr)));
      });
    }
    visit(root);
    var host = root.querySelector("[data-zsa-header-tools]") || root.querySelector("header");
    if (host) {
      var nav = document.createElement("nav");
      nav.className = "zsa-languages"; nav.setAttribute("data-zsa-chrome", "");
      nav.hidden = root.classList.contains("zsa--embedded"); nav.setAttribute("aria-label", "Idioma / Language");
      ["en", "es"].forEach(function (code) {
        var a = document.createElement("a"); a.className = "zsa-btn";
        a.textContent = code.toUpperCase(); a.lang = code === "es" ? "es-MX" : "en";
        a.href = link(location.href, location.href, code);
        if (root.classList.contains("zsa--embedded")) a.target = "_top";
        a.setAttribute("aria-label", code === "es" ? "ES Español" : "EN English");
        if (code === lang) a.setAttribute("aria-current", "true");
        a.addEventListener("click", function (event) {
          a.href = link(location.href, location.href, code);
          if (!api.onChange || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault(); lang = code; api.lang = code;
          history.replaceState(null, "", link(location.href, location.href, code));
          document.documentElement.lang = code === "es" ? "es-MX" : "en";
          document.title = api.text(copy.title) + " | ZornScience";
          head(code);
          Array.from(nav.children).forEach(function (toggle) {
            if (toggle.lang === (code === "es" ? "es-MX" : "en")) toggle.setAttribute("aria-current", "true");
            else toggle.removeAttribute("aria-current");
          });
          api.onChange(code);
        });
        nav.appendChild(a);
      });
      host.appendChild(nav);
    }
    root.querySelectorAll("a[href]").forEach(function (a) {
      if (!a.closest(".zsa-languages") && !a.getAttribute("href").startsWith("#")) a.href = api.url(a.href);
    });
  };
  root.addEventListener("zsa:request-i18n", function (event) { event.detail.receive(api); });

  // Text written into the page in both languages, like the "About this activity" section (tools/build-about.js): the
  // English is the element's text and href, the Mexican Spanish its data-zsa-es and data-zsa-es-href, and an element
  // marked data-zsa-lang takes the language as its lang. It follows the page language (<html lang>), which activities
  // set from ?lang=es and when they switch in place; pages without Spanish keep lang="en", so it stays in English.
  function bilingual() {
    // Embedded in a zornscience.org lesson, the host page already introduces the activity.
    if (new URLSearchParams(location.search).get("embed") === "1") {
      document.querySelectorAll("[data-zsa-about]").forEach(function (el) { el.hidden = true; });
    }
    var shown = "en", nodes = Array.from(document.body.querySelectorAll("[data-zsa-es], [data-zsa-es-href], [data-zsa-lang]"));
    if (!nodes.length) return;
    var english = nodes.map(function (el) { return {text: el.textContent, href: el.getAttribute("href")}; });
    function show(code) {
      if (code === shown) return;
      shown = code;
      nodes.forEach(function (el, i) {
        var es = code === "es";
        if (el.hasAttribute("data-zsa-es")) el.textContent = es ? el.getAttribute("data-zsa-es") : english[i].text;
        if (el.hasAttribute("data-zsa-es-href")) el.setAttribute("href", es ? el.getAttribute("data-zsa-es-href") : english[i].href);
        if (el.hasAttribute("data-zsa-lang")) el.lang = es ? "es-MX" : "en";
      });
    }
    function current() { return /^es\b/.test(document.documentElement.lang) ? "es" : "en"; }
    show(current());
    new MutationObserver(function () { show(current()); }).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});
  }
  if (typeof document.querySelectorAll !== "function" || typeof MutationObserver !== "function") return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bilingual);
  else bilingual();
}());
