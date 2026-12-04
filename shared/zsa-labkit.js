(function () {
  "use strict";
  // Pieces the seeded Biology labs share (Pedigree Detective, the Codon Translator and Mutation Lab): the word bank
  // and sentence card of a claim, evidence and reasoning builder, the Copy my data panel, the safe back link, a fresh
  // seed, and the in-place language switch (remember the static English, write it again, fix the links).
  // Each lab passes its own translator (t), class prefix and button maker, so every lab keeps its own look and its own
  // class names (zsa-pd-chip, zsa-cl-chip). The English strings used here are listed in STRINGS; every lab that loads
  // this file has Mexican Spanish for each of them in its data.js (tests/unit/labkit.test.js checks it).
  var STRINGS = [
    "Copy my data",
    "Copy this summary and paste it into your worksheet or document.",
    "Copied. Paste it into your worksheet or document.",
    "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.",
    "(correct)",
    "(try again)"
  ];
  var BLANK = "____";

  // Rows of [label, value] as tab separated text: two columns that paste into a document, a worksheet or a spreadsheet.
  function dataText(rows) {
    return rows.map(function (row) { return row.map(function (cell) { return String(cell).replace(/[\t\n\r]+/g, " "); }).join("\t"); }).join("\n");
  }
  function blank(value) { return value === undefined || value === null || value === "" ? BLANK : value; }
  // Back to the lesson: the lesson (or its /es/ twin in Spanish), or ?from= when it is an HTTPS page on exactly
  // zornscience.org with no port or credentials.
  function backLink(lesson, lang, from) {
    var href = lang === "es" ? lesson.replace("://zornscience.org/", "://zornscience.org/es/") : lesson;
    if (!from) return href;
    try {
      var url = new URL(from);
      if (url.protocol === "https:" && url.hostname === "zornscience.org" && !url.port && !url.username && !url.password) return url.href;
    } catch (error) { /* Keep the lesson link. */ }
    return href;
  }
  var api = {STRINGS: STRINGS, BLANK: BLANK, dataText: dataText, blank: blank, backLink: backLink};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;

  function el(tag, attrs, parent, text) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value);
    });
    if (text !== undefined && text !== null) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  // A word bank: a fieldset of radio chips. options are [value, label]; the chosen value is checked.
  api.wordBank = function (parent, o) {
    var set = el("fieldset", {class: o.prefix + "-bank"}, parent);
    el("legend", {}, set, o.legend);
    var wrap = el("div", {class: o.prefix + "-chips"}, set);
    o.options.forEach(function (option) {
      var chip = el("label", {class: o.prefix + "-chip"}, wrap);
      var input = el("input", {type: "radio", name: o.name, value: option[0], "data-zsa-key": o.name + ":" + option[0]}, chip);
      input.checked = o.value === option[0];
      input.addEventListener("change", function () { if (input.checked) o.onPick(option[0]); });
      el("span", {}, chip, option[1]);
    });
    return set;
  };
  // One part of the builder: its tag (Claim, Evidence...), the sentence so far and, after Check, a mark and a note.
  // result is {ok, text} or null.
  api.cerPart = function (parent, o) {
    var sec = el("section", {class: o.prefix + "-cer"}, parent);
    var h = el("h3", {}, sec);
    el("span", {class: o.prefix + "-cer-tag"}, h, o.tag);
    var p = el("p", {class: o.prefix + "-sentence"}, sec, o.sentence);
    if (o.result) {
      el("span", {class: o.prefix + "-cer-mark " + o.prefix + "-cer-mark--" + (o.result.ok ? "good" : "retry"), "aria-hidden": "true"}, p, o.result.ok ? " ✓" : " ↻");
      el("span", {class: "zsa-sr-only"}, p, " " + o.t(o.result.ok ? "(correct)" : "(try again)"));
    }
    if (o.result && o.result.text) el("p", {class: o.prefix + "-cer-note"}, sec, o.result.text);
    return sec;
  };
  // Copy my data: a heading, a note, the table that is copied, a Copy button and a status line. When the Clipboard API
  // is missing or blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.
  api.dataPanel = function (parent, o) {
    var p = o.prefix, t = o.t;
    var panel = el("section", {class: p + "-data", "aria-labelledby": p + "-data-title"}, parent);
    el("h3", {id: p + "-data-title"}, panel, t("Copy my data"));
    el("p", {class: p + "-small"}, panel, t("Copy this summary and paste it into your worksheet or document."));
    var table = el("table", {class: p + "-datatable", id: p + "-datatable"}, panel);
    var body = el("tbody", {}, table);
    o.rows.forEach(function (row) { var tr = el("tr", {}, body); el("th", {scope: "row"}, tr, row[0]); el("td", {}, tr, row[1]); });
    var text = dataText(o.rows);
    var buttons = el("div", {class: p + "-row"}, panel);
    var status = el("p", {class: p + "-copystatus", role: "status", "aria-live": "polite", id: p + "-copystatus"}, panel);
    o.button(t("Copy my data"), "copy", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "copy", id: p + "-copy"}, buttons, function () {
      function select() {
        var range = document.createRange();
        range.selectNodeContents(table);
        var selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
        // Try the browser's own copy command on the selection first, so a phone or tablet (no Ctrl+C) still gets the data;
        // the Ctrl+C instruction is shown only when that fails too.
        var copied = false;
        try { copied = document.execCommand("copy"); } catch (err) { copied = false; }
        status.textContent = copied ? t("Copied. Paste it into your worksheet or document.") : t("The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.");
      }
      if (!navigator.clipboard || !navigator.clipboard.writeText) { select(); return; }
      navigator.clipboard.writeText(text).then(function () {
        status.textContent = t("Copied. Paste it into your worksheet or document.");
      }, select);
    });
    return {panel: panel, table: table, text: text};
  };
  // A new seed for a new gene or case when the address has none.
  api.freshSeed = function () {
    var a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0];
  };
  // The language toggle switches in place: remember the English of the page's static text and labels before
  // zsa-i18n.js translates them, then return a function that writes them again in the current language. Parts listed
  // in dynamic (ids) are drawn by the lab itself, and the About section translates itself, so both are skipped.
  api.rememberStatic = function (root, dynamic) {
    var texts = [], labels = [];
    function skip(node) { return node.closest("[data-zsa-about], script, style, noscript") || dynamic.some(function (id) { return node.closest("#" + id); }); }
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      var node = walker.currentNode;
      if (node.textContent.trim() && !skip(node.parentElement)) texts.push([node, node.textContent]);
    }
    root.querySelectorAll("[aria-label], [title], [alt]").forEach(function (element) {
      if (skip(element)) return;
      ["aria-label", "title", "alt"].forEach(function (attribute) { if (element.hasAttribute(attribute)) labels.push([element, attribute, element.getAttribute(attribute)]); });
    });
    if (root.getAttribute("aria-label")) labels.push([root, "aria-label", root.getAttribute("aria-label")]);
    return function (t) {
      texts.forEach(function (item) { item[0].textContent = item[1].replace(item[1].trim(), t(item[1].trim())); });
      labels.forEach(function (item) { item[0].setAttribute(item[1], t(item[2])); });
    };
  };
  // After a language switch, links to other activities and pages keep (or drop) ?lang=es.
  api.relink = function (root, i18n, except) {
    root.querySelectorAll("a[href]").forEach(function (a) {
      if (!a.closest(".zsa-languages") && !a.getAttribute("href").startsWith("#") && except.indexOf(a.id) < 0) a.href = i18n.url(a.href);
    });
  };
  var root = document.querySelector("[data-zsa-activity]");
  if (root) root.addEventListener("zsa:request-labkit", function (event) { event.detail.receive(api); });
}());
