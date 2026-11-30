(function () {
  "use strict";
  var SVG = "http://www.w3.org/2000/svg";
  // Small line icons for the skill cards, drawn on a 24 by 24 grid with the current text color. Each entry is a list
  // of path data strings or [tag, attributes] pairs. They are decorative: every card names its skill in words.
  var ICONS = {
    mixed:["M3 7h3c4.5 0 6.5 10 11 10h3", "M3 17h3c4.5 0 6.5-10 11-10h3", "M17.5 4 20.5 7l-3 3", "M17.5 14l3 3-3 3"],
    flask:["M9 3h6", "M10 3v6l-5.2 9.1A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.9L14 9V3", "M7.6 15h8.8"],
    percent:[["circle", {cx:"7", cy:"7", r:"2.6"}], ["circle", {cx:"17", cy:"17", r:"2.6"}], "M18.5 5.5 5.5 18.5"],
    vector:["M5 19 18 6", "M11 6h7v7", "M5 19h9"],
    triangle:["M5 19h14L5 5z", "M5 15h4v4"],
    graph:["M4 4v16h16", "M7 16l4-4 3 2 5-6"],
    curve:["M4 4v16h16", "M6.5 17.5C10 17 14 14 18.5 5.5"],
    digits:["M6 7v10", "M10 7v10", "M17 7v10", ["circle", {cx:"13.5", cy:"16.6", r:"0.6"}]],
    ruler:["M3 8h18v8H3z", "M7 8v3", "M11 8v4", "M15 8v3"],
    ratio:["M6 6v12", "M18 6v12", ["circle", {cx:"12", cy:"9", r:"1"}], ["circle", {cx:"12", cy:"15", r:"1"}]],
    balance:["M12 4v16", "M7 20h10", "M5 8h14", "M5 8 3 14h4z", "M19 8l-2 6h4z"],
    equation:["M4 9h7", "M4 15h7", "M15 6l4 6-4 6"],
    atom:[["ellipse", {cx:"12", cy:"12", rx:"9", ry:"3.6"}], ["ellipse", {cx:"12", cy:"12", rx:"9", ry:"3.6", transform:"rotate(60 12 12)"}],
      ["ellipse", {cx:"12", cy:"12", rx:"9", ry:"3.6", transform:"rotate(120 12 12)"}], ["circle", {cx:"12", cy:"12", r:"1.2"}]],
    molecule:[["circle", {cx:"6", cy:"7", r:"2.5"}], ["circle", {cx:"18", cy:"7", r:"2.5"}], ["circle", {cx:"12", cy:"17", r:"2.5"}], "M8.5 7h7", "M7.3 9.2l3.4 5.6", "M16.7 9.2l-3.4 5.6"],
    wave:["M3 12c1.5-5 3.5-5 5 0s3.5 5 5 0 3.5-5 5 0 2 4 3 3"],
    clock:[["circle", {cx:"12", cy:"12", r:"8.5"}], "M12 7.5V12l3 2"],
    flame:["M12 3c.8 3.4 5 5.4 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.7 1.8-5.6 1 1 1.6 1.8 2.6 2 .2-2.2-.6-4 .6-6.4z"],
    equilibrium:["M4 9h15", "M16 6l3 3", "M20 15H5", "M8 18l-3-3"],
    drop:["M12 3c3 4.6 6 7.8 6 11.6a6 6 0 0 1-12 0C6 10.8 9 7.6 12 3z", "M9.5 15a2.5 2.5 0 0 0 2.5 2.5"],
    bolt:["M13 2 5 14h6l-1 8 8-12h-6z"],
    particles:[["rect", {x:"4", y:"4", width:"16", height:"16", rx:"2.5"}], ["circle", {cx:"9", cy:"9", r:"1.3"}], ["circle", {cx:"15", cy:"11", r:"1.3"}], ["circle", {cx:"10", cy:"15.5", r:"1.3"}]],
    beaker:["M6 4v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4", "M4.5 4h15", "M6 12h12"],
    check:["M5 12.5l4.5 4.5L19 7.5"],
    cross:["M7 7l10 10", "M17 7 7 17"],
    spark:["M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z", "M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"],
    steps:["M9 6h11", "M9 12h11", "M9 18h11", ["circle", {cx:"5", cy:"6", r:"1"}], ["circle", {cx:"5", cy:"12", r:"1"}], ["circle", {cx:"5", cy:"18", r:"1"}]]
  };
  // The first rule that matches a skill's English title picks its icon; anything else gets the flask.
  var ICON_RULES = [
    [/composition/i, "balance"], [/yield/i, "beaker"], [/decimal/i, "digits"], [/percent change/i, "graph"], [/percent/i, "percent"], [/vector|scalar|perpendicular|direction|component/i, "vector"], [/sides|soh cah|angle|trig/i, "triangle"],
    [/electro|galvanic|cell potential|redox|oxidation|faraday/i, "bolt"], [/acid|base|\bph\b|pka|buffer|titrat|henderson/i, "drop"],
    [/entrop|enthalp|heat|thermo|energy|exotherm|endotherm|hess|phase change|calorimetr|coupled/i, "flame"],
    [/reaction rate|rate law|collision|mechanism|catalys|elementary|concentration changes/i, "clock"],
    [/equilibri|ch[aâ]telier|reversible|quotient|common-ion/i, "equilibrium"], [/photon|spectr|beer|electromagnetic/i, "wave"],
    [/\bgas|kinetic molecular/i, "particles"], [/atom|electron|periodic|valence/i, "atom"],
    [/bond|lewis|vsepr|resonance|structure|solid|metal|alloy|intermolecular|interparticle/i, "molecule"],
    [/solution|mixture|solubil|separation|dissolution/i, "beaker"], [/relationship|changing x|constant|prediction/i, "graph"],
    [/logarithm|exponent|notation/i, "curve"], [/significant|round|counting|multiplying|adding/i, "digits"],
    [/prefix|unit|conver|factor|squared|chain|rates and/i, "ruler"], [/ratio|proportion/i, "ratio"],
    [/mole|mass|stoichiometr|composition/i, "balance"], [/formula|equation|variable|step|rearrange|substitut|setup|symbol|word|final minus/i, "equation"]
  ];
  function svg(tag, attrs, parent) {
    var el = document.createElementNS(SVG, tag);
    Object.keys(attrs || {}).forEach(function (key) { el.setAttribute(key, attrs[key]); });
    if (parent) parent.appendChild(el);
    return el;
  }
  function icon(name, cls) {
    var el = svg("svg", {viewBox:"0 0 24 24", "aria-hidden":"true", focusable:"false", "class":cls || "zsa-practice-icon"});
    ICONS[name].forEach(function (part) {
      if (typeof part === "string") svg("path", {d:part, pathLength:"1"}, el); else svg(part[0], part[1], el);
    });
    return el;
  }
  function iconFor(title) {
    var rule = ICON_RULES.find(function (r) { return r[0].test(title); });
    return rule ? rule[1] : "flask";
  }
  // A seeded generator for describing generated skills (which question kinds each one asks) without touching the
  // page's Math.random, so a student's sets are exactly as random as before.
  function seeded(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  // The start screen's skill cards. tools/build-practice.js writes them in English into each page's HTML (between
  // <!-- zsa-practice-cards --> markers), so they are there at first paint and nothing below them moves when the engine
  // starts. The engine builds them again only in Spanish, or on a page without them. The legend and each card's text
  // also carry the other language's words in an invisible, aria-hidden sizer laid over them (each word is a data-zsa-alt
  // attribute drawn by CSS generated content, so it is not text in the DOM): a card is as tall in English as in Spanish,
  // so writing the Spanish cards after the page is shown moves nothing.
  // The cards are a small tree of {tag, attrs, children} (text as strings), written out as HTML by the build (html)
  // and as elements by the engine (dom), so both make exactly the same markup.
  function el(tag, attrs) { return {tag:tag, attrs:attrs || {}, children:Array.prototype.slice.call(arguments, 2)}; }
  function escape(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function html(n) {
    if (typeof n === "string") return escape(n);
    var open = "<" + n.tag + Object.keys(n.attrs).map(function (key) {
      return n.attrs[key] === true ? " " + key : " " + key + '="' + escape(n.attrs[key]) + '"';
    }).join("") + ">";
    return n.tag === "input" ? open : open + n.children.map(html).join("") + "</" + n.tag + ">";
  }
  function dom(n, ns) {
    if (typeof n === "string") return document.createTextNode(n);
    ns = n.tag === "svg" ? SVG : ns;
    var made = ns ? document.createElementNS(ns, n.tag) : document.createElement(n.tag);
    Object.keys(n.attrs).forEach(function (key) { made.setAttribute(key, n.attrs[key] === true ? "" : n.attrs[key]); });
    n.children.forEach(function (child) { made.appendChild(dom(child, ns)); });
    return made;
  }
  function iconTree(name) {
    return el.apply(null, ["svg", {viewBox:"0 0 24 24", "aria-hidden":"true", focusable:"false", "class":"zsa-practice-icon"}].concat(ICONS[name].map(function (part) {
      return typeof part === "string" ? el("path", {d:part, pathLength:"1"}) : el(part[0], part[1]);
    })));
  }
  // The same elements as chemistry() in the engine: <sub> and <sup> stay elements, everything else is text, and a word
  // with a spoken form is an image named by it.
  function richTree(text) {
    var top = {children:[]}, open = [top];
    String(text).split(/(<\/?(?:sub|sup)>)/g).forEach(function (part) {
      var current = open[open.length - 1];
      if (part === "<sub>" || part === "<sup>") { var child = el(part.slice(1, -1)); current.children.push(child); open.push(child); }
      else if (part === "</sub>" || part === "</sup>") { if (open.length > 1) open.pop(); }
      else if (part) current.children.push(part);
    });
    return top.children;
  }
  function chemistryTree(text, spoken) {
    var out = [];
    (String(text).match(/(?:<su[bp]>[^<]*<\/su[bp]>|\S)+|\s+/g) || []).forEach(function (word) {
      var say = word && spoken ? spoken(word) : "";
      if (say) out.push(el.apply(null, ["span", {"class":"zsa-math", role:"img", "aria-label":say}].concat(richTree(word))));
      else out = out.concat(richTree(word));
    });
    return out;
  }
  function plain(text) { return String(text).replace(/<\/?su[bp]>/g, ""); }
  function kinds(questions) {
    var out = {mc:0, numeric:0, formula:0, units:false};
    questions.forEach(function (q) {
      out[q.type] = (out[q.type] || 0) + 1;
      if (q.type === "numeric" && (!q.check || q.check.unit === "required")) out.units = true;
    });
    return out;
  }
  // The kinds of question a generated skill asks, from 3 questions per generator made with a fixed seed (never the
  // page's Math.random): "numeric", "units", "formula" and "mc", space separated. tools/build-practice.js stores the
  // result on the card as data-zsa-kinds, so the page itself makes no sample questions.
  function sampleKinds(bank, topicId) {
    var random = seeded(1), sample = [];
    bank.generators.filter(function (g) { return g.topic === topicId; }).forEach(function (g) {
      for (var i = 0; i < 3; i++) sample.push(g.build(g.make(random)));
    });
    var g = kinds(sample);
    return ["numeric", "units", "formula", "mc"].filter(function (key) { return !!g[key]; }).join(" ");
  }
  // The interface words in one language, looked up the way the engine's t() does: the engine's own Spanish first, then
  // the page's table (bank.copy.es, the table the page gives zsa-i18n.js), then the shared Spanish.
  function wordsIn(M, copy, lang) {
    var es = (copy && copy.es) || {};
    return function (text, values) {
      var out = text;
      if (lang === "es") {
        out = Object.hasOwn(M.engineEs, text) ? M.engineEs[text] : Object.hasOwn(es, text) && es[text] !== text ? es[text]
          : Object.hasOwn(M.interfaceEs, text) ? M.interfaceEs[text] : text;
      }
      return out.replace(/\{(\w+)\}/g, function (match, key) { return values && values[key] !== undefined ? values[key] : match; });
    };
  }
  // One language's words for the start screen: the legend, then a card for Mixed review and one per skill or topic.
  // kindsOf(topic) gives a generated skill's kinds (see sampleKinds).
  function startWords(bank, M, lang, kindsOf) {
    var t = wordsIn(M, bank.copy, lang), generated = typeof bank.generate === "function";
    function size(id) { return generated ? bank.perTopic : bank.questions.filter(function (q) { return q.topic === id; }).length; }
    // One line about each skill, from its data: an authored summary if the bank has one, otherwise the kinds of
    // question it asks (with counts for a fixed bank, whose questions never change).
    function describe(topic, found) {
      if (topic.summary) return topic.summary[lang];
      var parts = [];
      if (!generated) {
        var k = kinds(bank.questions.filter(function (q) { return q.topic === topic.id; }));
        if (k.numeric) parts.push(t(k.numeric === 1 ? "1 typed answer" : "{n} typed answers", {n:k.numeric}));
        if (k.mc) parts.push(t("{n} multiple choice", {n:k.mc}));
        return parts.join(" · ");
      }
      var g = {};
      String(found).split(" ").forEach(function (key) { g[key] = true; });
      if (g.numeric) parts.push(t(g.units ? "Typed answers with units" : "Typed answers"));
      if (g.formula) parts.push(t("Typed equations"));
      if (g.mc) parts.push(t("Multiple choice"));
      return parts.join(" · ");
    }
    var cards = [{value:"mixed", name:t("Mixed review"), badge:"", about:t(generated ? "Every skill in one set" : "Every topic in one set"),
      count:t("{n} questions", {n:generated ? bank.mixedSize : bank.questions.length}), icon:"mixed", wide:true, kinds:null}];
    bank.topics.forEach(function (topic) {
      var title = topic.title[lang], split = title.match(/^(\d+\.\d+)\s+(.+)$/), found = generated && !topic.summary ? kindsOf(topic) : null;
      cards.push({value:topic.id, name:split ? split[2] : title, badge:split ? split[1] : "", about:describe(topic, found),
        count:t("{n} questions", {n:size(topic.id)}), icon:iconFor(topic.title.en), wide:false, kinds:found});
    });
    return {legend:t(generated ? "Choose a skill to practice" : "Choose a topic to practice"), cards:cards};
  }
  // The inside of the PREFIX-topic fieldset in one language, with the other language's words as invisible sizers: a
  // list of trees. checked is the value of the card to select (the first topic at first).
  function startTree(prefix, bank, M, lang, kindsOf, checked) {
    var memo = {};
    function found(topic) { return Object.hasOwn(memo, topic.id) ? memo[topic.id] : (memo[topic.id] = kindsOf(topic)); }
    var main = startWords(bank, M, lang, found), other = startWords(bank, M, lang === "es" ? "en" : "es", found), group = prefix + "-topic";
    function spoken(word) { return M.spoken ? M.spoken(word, lang) : ""; }
    function sizer(cls, text) { return el("span", cls ? {"class":cls, "data-zsa-alt":plain(text)} : {"data-zsa-alt":plain(text)}); }
    var grid = el("div", {"class":"zsa-practice-skill-grid"});
    main.cards.forEach(function (c, i) {
      var id = group + "-" + i, alt = other.cards[i];
      var input = {type:"radio", name:group, value:c.value, id:id, autocomplete:"off", "aria-labelledby":id + "-name", "aria-describedby":(c.about ? id + "-about " : "") + id + "-count"};
      if (c.value === checked) input.checked = true;
      var label = {"class":"zsa-practice-skill" + (c.wide ? " zsa-practice-skill--mixed" : "")};
      if (c.kinds !== null) label["data-zsa-kinds"] = c.kinds;
      var name = el.apply(null, ["span", {"class":"zsa-practice-skill-name", id:id + "-name"}].concat(c.badge ? [el("span", {"class":"zsa-practice-skill-badge"}, c.badge), " "] : [],
        [el.apply(null, ["span", {}].concat(chemistryTree(c.name, spoken)))]));
      var meta = el.apply(null, ["span", {"class":"zsa-practice-skill-meta"}].concat(c.about ? [el("span", {"class":"zsa-practice-skill-about", id:id + "-about"}, c.about)] : [],
        [el("span", {"class":"zsa-practice-skill-count", id:id + "-count"}, c.count)]));
      // The other language's name and line, in one block across the text's rows (see zsa-practice.css).
      var sizers = el("span", {"class":"zsa-practice-skill-alt zsa-practice-sizer", "aria-hidden":"true"},
        el.apply(null, ["span", {"class":"zsa-practice-skill-name"}].concat(c.badge ? [sizer("zsa-practice-skill-badge", c.badge)] : [], [sizer("", (c.badge ? " " : "") + alt.name)])),
        el.apply(null, ["span", {"class":"zsa-practice-skill-meta"}].concat(alt.about ? [sizer("zsa-practice-skill-about", alt.about)] : [], [sizer("zsa-practice-skill-count", alt.count)])));
      grid.children.push(el("label", label, el("input", input), el("span", {"class":"zsa-practice-skill-art"}, iconTree(c.icon)),
        el("span", {"class":"zsa-practice-skill-text"}, name, meta, sizers)));
    });
    return [el("legend", {"class":"zsa-practice-legend"}, el("span", {}, main.legend), el("span", {"class":"zsa-practice-sizer", "aria-hidden":"true", "data-zsa-alt":other.legend})), grid];
  }
  // The same as HTML, for tools/build-practice.js.
  function startMarkup(prefix, bank, M, lang, kindsOf, checked) { return startTree(prefix, bank, M, lang, kindsOf, checked).map(function (n) { return html(n); }).join(""); }
  if (typeof module === "object" && module.exports) module.exports = {startMarkup:startMarkup, startWords:startWords, sampleKinds:sampleKinds};
  if (typeof document === "undefined") return;
  document.querySelectorAll("[data-zsa-practice]").forEach(create);
  function create(root) {
    var prefix = root.getAttribute("data-zsa-practice");
    var bank, M, i18n;
    root.dispatchEvent(new CustomEvent("zsa:request-data", {detail:{receive:function (api) { bank = api; }}}));
    root.dispatchEvent(new CustomEvent("zsa:request-model", {detail:{receive:function (api) { M = api; }}}));
    root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}}));
    if (!bank || !M || !i18n) return;
    // Only pages that load shared/zsa-formula.js can ask typed-equation questions (q.type "formula").
    var F;
    root.dispatchEvent(new CustomEvent("zsa:request-formula", {detail:{receive:function (api) { F = api; }}}));
    var set = [], index = 0, records = [], answered = false, activeTopic = bank.topics[0].id, streak = 0, best = 0;
    // A bank with generate(topic, model, random) makes new questions for every set (the Quantitative Skills sets).
    // Its questions carry a check object and are judged by M.judge; fixed banks keep M.inspect and the unit menu.
    var generated = typeof bank.generate === "function";
    // Interface words: the engine's own words for its cards, steps and results (M.engineEs), then the page's own
    // translation, then the shared Spanish (M.interfaceEs), so the fixed AP banks get the engine's words without a change
    // to their data files and keep their own wording for everything else.
    function t(text, values) {
      if (i18n.lang === "es" && Object.hasOwn(M.engineEs, text)) return i18n.text(M.engineEs[text], values);
      if (i18n.lang === "es" && i18n.text(text) === text && Object.hasOwn(M.interfaceEs, text)) return i18n.text(M.interfaceEs[text], values);
      return i18n.text(text, values);
    }
    function $(id) { return root.querySelector("#" + prefix + "-" + id); }
    function local(pair) { return pair[i18n.lang]; }
    function node(tag, text, cls) {
      var el = document.createElement(tag);
      if (text !== undefined) el.textContent = text;
      if (cls) el.className = cls;
      return el;
    }
    // Only sub and sup in authored content become elements. Everything else stays text.
    // Each word with a subscript, charge, power of ten or reaction arrow is wrapped as an image with its spoken form as
    // the name ("H sub 2 O", "10 to the power of negative 3"), since screen readers read the bare markup as "H2O" or "10 -3".
    function chemistry(el, text) {
      (String(text).match(/(?:<su[bp]>[^<]*<\/su[bp]>|\S)+|\s+/g) || []).forEach(function (word) {
        var say = word && M.spoken ? M.spoken(word, i18n.lang) : "";
        if (!say) { build(el, word); return; }
        var span = node("span"); span.className = "zsa-math"; span.setAttribute("role", "img"); span.setAttribute("aria-label", say);
        el.appendChild(build(span, word));
      });
      return el;
    }
    function build(el, text) {
      var current = el;
      String(text).split(/(<\/?(?:sub|sup)>)/g).forEach(function (part) {
        if (part === "<sub>" || part === "<sup>") {
          var child = node(part.slice(1, -1)); current.appendChild(child); current = child;
        } else if (part === "</sub>" || part === "</sup>") {
          if (current !== el) current = current.parentNode;
        } else current.appendChild(document.createTextNode(part));
      });
      return el;
    }
    function topicOf(id) { return bank.topics.find(function (topic) { return topic.id === id; }); }
    function topicName(id) { return local(topicOf(id).title); }
    function unitName(id) { return local(bank.units.find(function (unit) { return unit.id === id; }).label); }
    function answerText(q) {
      if (q.answerText) return local(q.answerText);
      if (q.type === "mc") return local(q.choices[q.answer].text);
      var number = q.display.replace(/e([+-]?\d+)/i, " × 10<sup>$1</sup>");
      return number + (q.unit === "count" || q.unit === "ratio" ? "" : " " + unitName(q.unit));
    }
    function correctAnswer(q) { return chemistry(node("p", undefined, "zsa-practice-answer"), t("Correct answer: ") + answerText(q)); }
    // Splits after . ! or ? and the spaces that follow, before a capital, ¿, ¡ or (. The punctuation is captured and
    // joined back instead of using a lookbehind, which Safari before 16.4 (iPads that stop at iPadOS 15) cannot parse.
    function sentencesOf(text) {
      var parts = text.split(/([.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡(])/), sentences = [parts[0]];
      for (var i = 1; i < parts.length; i += 2) { sentences[sentences.length - 1] += parts[i]; sentences.push(parts[i + 1]); }
      return sentences;
    }
    // The worked solution: the bank's explanation, one numbered step per sentence. A space between the steps keeps the
    // text exactly as authored for anything that reads the panel as one string.
    function steps(q) {
      var sentences = sentencesOf(String(local(q.explanation)));
      if (sentences.length < 2) return chemistry(node("p", undefined, "zsa-practice-step-text"), sentences[0] || "");
      var list = node("ol", undefined, "zsa-practice-step-list");
      sentences.forEach(function (sentence, i) {
        if (i) list.appendChild(document.createTextNode(" "));
        var li = node("li"); li.appendChild(chemistry(node("span"), sentence)); list.appendChild(li);
      });
      return list;
    }
    function stepsPanel(q, open, live) {
      var details = node("details", undefined, "zsa-practice-steps"), summary = node("summary");
      summary.appendChild(icon("steps", "zsa-practice-icon zsa-practice-steps-icon"));
      summary.appendChild(node("span", t("Show the steps")));
      details.appendChild(summary); details.appendChild(steps(q)); details.open = open;
      // Opening the panel inside the live feedback must not read the whole feedback again.
      if (live) summary.addEventListener("click", function () { live.setAttribute("aria-live", "off"); });
      return details;
    }
    function show(view) {
      ["setup", "play", "results"].forEach(function (name) { $(name).hidden = name !== view; });
    }

    // The start screen: one card per skill plus Mixed review, as real radio inputs in a fieldset. The page has them in
    // English from tools/build-practice.js, and in English the engine only checks that they say what the bank says.
    // In Spanish, or when they are missing or out of date, they are written again here, keeping the card already chosen
    // and the kinds the build stored, so the page makes no sample questions.
    var picker = $("topic"), stored = {};
    function chosen() { return picker.querySelector("input:checked"); }
    picker.querySelectorAll("[data-zsa-kinds]").forEach(function (card) { stored[card.querySelector("input").value] = card.getAttribute("data-zsa-kinds"); });
    function kindsOf(topic) { return Object.hasOwn(stored, topic.id) ? stored[topic.id] : sampleKinds(bank, topic.id); }
    function written() {
      var inputs = picker.querySelectorAll(".zsa-practice-skill-grid input"), cards = startWords(bank, M, "en", kindsOf).cards;
      function text(id) { var found = document.getElementById(id); return found ? found.textContent : ""; }
      return inputs.length === cards.length && cards.every(function (c, i) {
        var id = inputs[i].id;
        return inputs[i].value === c.value && text(id + "-name") === (c.badge ? c.badge + " " : "") + plain(c.name) && text(id + "-about") === c.about && text(id + "-count") === c.count;
      });
    }
    if (i18n.lang !== "en" || !written()) {
      var picked = chosen();
      picker.replaceChildren.apply(picker, startTree(prefix, bank, M, i18n.lang, kindsOf, picked ? picked.value : activeTopic).map(function (n) { return dom(n); }));
    }
    if (!chosen()) picker.querySelector('input[value="' + activeTopic + '"]').checked = true;

    var blankUnit = node("option", t("Choose a unit")); blankUnit.value = ""; $("unit").appendChild(blankUnit);
    (bank.units || []).forEach(function (unit) {
      var option = node("option", local(unit.label)); option.value = unit.id; $("unit").appendChild(option);
    });
    $("back").href = M.lessonLink(new URLSearchParams(location.search).get("from"), i18n.lang, bank.lesson);
    $("retry").textContent = t(generated ? "New numbers" : "Try again");
    $("choose").textContent = t(generated ? "Choose a skill" : "Choose a topic");
    $("misses").textContent = t("Practice my misses");
    if ($("breakdown-title")) $("breakdown-title").textContent = t(generated ? "Results by skill" : "Results by topic");

    // How sure are you? An optional rating before Check, kept in memory with the answer for this set only (nothing is
    // stored or sent). A wrong answer given with "Very sure" is the one most worth reviewing, so the feedback and the
    // results point it out; a right answer given as a guess gets a note to read the steps.
    var SURE = [["guess", t("Guessing")], ["fair", t("Fairly sure")], ["very", t("Very sure")]];
    var sure = node("fieldset", undefined, "zsa-practice-sure"); sure.id = prefix + "-sure";
    var sureLegend = node("legend");
    sureLegend.appendChild(node("span", t("How sure are you?"), "zsa-practice-sure-question"));
    sureLegend.appendChild(document.createTextNode(" "));
    sureLegend.appendChild(node("span", t("Optional"), "zsa-practice-sure-optional"));
    sure.appendChild(sureLegend);
    var sureRow = node("div", undefined, "zsa-practice-sure-row");
    SURE.forEach(function (level) {
      var input = node("input"); input.type = "radio"; input.name = prefix + "-sure"; input.value = level[0]; input.id = prefix + "-sure-" + level[0];
      var label = node("label", undefined, "zsa-practice-sure-choice"); label.htmlFor = input.id;
      label.appendChild(input); label.appendChild(node("span", level[1]));
      sureRow.appendChild(label);
    });
    sure.appendChild(sureRow);
    $("error").parentNode.insertBefore(sure, $("error"));
    function sureLevel() { var picked = sure.querySelector("input:checked"); return picked ? picked.value : ""; }
    function sureName(level) { return SURE.find(function (entry) { return entry[0] === level; })[1]; }
    // The results summary of the ratings sits between the topic bars and the actions.
    var sureSummary = node("section", undefined, "zsa-practice-sure-summary"); sureSummary.id = prefix + "-sure-summary";
    sureSummary.setAttribute("aria-labelledby", prefix + "-sure-title"); sureSummary.hidden = true;
    $("breakdown").parentNode.insertBefore(sureSummary, $("breakdown").nextSibling);

    function begin(questions) {
      set = questions; index = 0; records = []; streak = 0; best = 0;
      var track = $("progress");
      track.replaceChildren();
      track.classList.toggle("is-dense", set.length > 24);
      set.forEach(function () { track.appendChild(node("span", undefined, "zsa-practice-pip")); });
      $("streak").hidden = true;
      $("results").hidden = true; show("play"); render();
    }
    function start() {
      activeTopic = chosen().value;
      begin(generated ? M.makeSet(bank.generate(activeTopic, M, Math.random), "mixed") : M.makeSet(bank.questions, activeTopic));
    }
    function correctCount() { return records.filter(function (r) { return r.correct; }).length; }
    function status() {
      $("position").textContent = t("Question {n} of {total}", {n:index + 1, total:set.length});
      $("score").textContent = t("{n} of {total} correct", {n:correctCount(), total:set.length});
      $("count").textContent = (index + 1) + " / " + set.length;
      // Each pip says its state in data-state (styled from it, and read by the tests): current, correct, missed or empty.
      Array.from($("progress").children).forEach(function (pip, i) {
        var r = records[i];
        pip.setAttribute("data-state", r ? (r.correct ? "correct" : "missed") : i === index && !answered ? "current" : "");
      });
    }
    function render() {
      var item = set[index], q = item.question;
      answered = false;
      $("play").setAttribute("data-question-id", q.id);
      status();
      $("topic-name").textContent = topicName(q.topic);
      root.querySelectorAll("[data-zsa-practice-visual]").forEach(function (visual) {
        visual.hidden = !q[visual.getAttribute("data-zsa-practice-visual")];
      });
      var questionCard = $("question").closest(".zsa-card");
      if (questionCard) questionCard.classList.remove("is-correct", "is-wrong");
      $("question").replaceChildren(); chemistry($("question"), local(q.prompt));
      $("feedback").hidden = true; $("feedback").replaceChildren(); $("feedback").setAttribute("aria-live", "polite");
      $("error").textContent = "";
      $("next").hidden = true; $("check").disabled = false;
      $("choices").hidden = q.type !== "mc"; $("choices").disabled = false;
      $("numeric").hidden = q.type !== "numeric";
      $("numeric").classList.remove("is-correct", "is-wrong");
      $("value").value = ""; $("value").disabled = false; $("value").removeAttribute("aria-invalid");
      $("unit").value = ""; $("unit").disabled = false; $("unit").removeAttribute("aria-invalid");
      $("options").replaceChildren();
      sure.disabled = false;
      sure.querySelectorAll("input").forEach(function (input) { input.checked = false; });
      if ($("formula")) {
        // The typed-equation block exists only on pages with a formula bank; its hint names the letters to use.
        $("formula").hidden = q.type !== "formula";
        $("formula").classList.remove("is-correct", "is-wrong");
        $("equation").value = ""; $("equation").disabled = false; $("equation").removeAttribute("aria-invalid");
        $("formula-hint").replaceChildren();
        if (q.type === "formula") chemistry($("formula-hint"), local(q.instruction));
      }
      if (q.type === "mc") {
        item.order.forEach(function (choiceIndex, displayIndex) {
          var input = node("input"); input.type = "radio"; input.name = "answer"; input.value = String(choiceIndex);
          input.id = prefix + "-option-" + displayIndex;
          var label = node("label", undefined, prefix + "-option zsa-practice-option"); label.htmlFor = input.id;
          label.appendChild(input); label.appendChild(chemistry(node("span"), local(q.choices[choiceIndex].text)));
          $("options").appendChild(label);
        });
      } else if (q.type === "formula") {
        $("unit").parentNode.hidden = true;
      } else if (q.check) {
        // Generated questions: the unit is typed with the number, and the line under the question is the bank's own
        // instruction, or nothing when deciding the precision is the skill being practiced.
        $("precision").textContent = q.instruction ? local(q.instruction) : "";
        $("precision").hidden = !q.instruction;
        $("unit").parentNode.hidden = true;
      } else {
        var precision = q.precision;
        $("precision").hidden = false; $("unit").parentNode.hidden = false;
        $("precision").textContent = precision.exact ? t("Enter an exact whole number.") : precision.sf ? t("Use {n} significant figures.", {n:precision.sf}) : precision.decimals === 1 ? t("Use 1 decimal place.") : t("Use {n} decimal places.", {n:precision.decimals});
      }
      $("question").focus();
    }
    $("answer").addEventListener("submit", function (event) {
      event.preventDefault();
      if (answered) return;
      var q = set[index].question, result, chosenChoice;
      $("error").textContent = "";
      if (q.type === "mc") {
        chosenChoice = $("options").querySelector("input:checked");
        if (!chosenChoice) { $("error").textContent = t("Select an answer first."); $("options").querySelector("input").focus(); return; }
        result = {correct:Number(chosenChoice.value) === q.answer};
      } else if (q.type === "formula") {
        $("equation").removeAttribute("aria-invalid");
        result = F.judge(q, $("equation").value);
        if (!result.valid) {
          $("error").textContent = t(F.messages[result.reason], result.values);
          $("equation").setAttribute("aria-invalid", "true"); $("equation").focus(); return;
        }
      } else if (q.check) {
        $("value").removeAttribute("aria-invalid");
        result = M.judge(q, $("value").value);
        if (!result.valid) {
          $("error").textContent = t({number:"Enter a number using a decimal point or scientific notation.", comma:"Use a decimal point, not a comma, like 3.5.",
            power:"Write the power of 10 with ^, like 3.2 x 10^4.", unit:"Type the unit after the number."}[result.reason]);
          $("value").setAttribute("aria-invalid", "true"); $("value").focus(); return;
        }
      } else {
        $("value").removeAttribute("aria-invalid"); $("unit").removeAttribute("aria-invalid");
        result = M.inspect(q, $("value").value, $("unit").value);
        if (!result.valid) {
          var target = result.reason === "number" ? "value" : "unit";
          $("error").textContent = t(target === "value" ? "Enter a number using a decimal point or scientific notation." : "Choose a unit first.");
          $(target).setAttribute("aria-invalid", "true"); $(target).focus(); return;
        }
      }
      var level = sureLevel();
      answered = true; records.push({question:q, correct:result.correct, sure:level});
      sure.disabled = true;
      streak = result.correct ? streak + 1 : 0; best = Math.max(best, streak);
      $("check").disabled = true; $("choices").disabled = true; $("value").disabled = true; $("unit").disabled = true;
      if ($("equation")) $("equation").disabled = true;
      var state = result.correct ? "is-correct" : "is-wrong", feedback = $("feedback");
      var message = result.correct ? "Correct." : "Incorrect.";
      if (q.type === "numeric" && result.correct && !result.precisionOK) message = q.precision.sf ? "Correct value; check significant figures." : "Correct value; check decimal places.";
      feedback.className = "zsa-panel zsa-practice-feedback " + state;
      var verdict = node("p", undefined, "zsa-practice-verdict");
      verdict.appendChild(icon(result.correct ? "check" : "cross", "zsa-practice-verdict-icon"));
      verdict.appendChild(node("span", t(message)));
      feedback.appendChild(verdict);
      if (streak >= 2) feedback.appendChild(node("p", t("{n} correct in a row.", {n:streak}), "zsa-practice-streak-note"));
      if (level === "very" && !result.correct) feedback.appendChild(node("p", t("You were very sure, but this answer is wrong. A sure answer that is wrong usually means a mixed-up idea, so read the steps closely."), "zsa-practice-sure-note"));
      else if (level === "guess" && result.correct) feedback.appendChild(node("p", t("Correct, but you were guessing. Read the steps so you know it next time."), "zsa-practice-sure-note"));
      if (q.type === "mc") {
        if (!result.correct) feedback.appendChild(chemistry(node("p"), local(q.choices[Number(chosenChoice.value)].why)));
        $("options").querySelectorAll("input").forEach(function (input) {
          if (Number(input.value) === q.answer) input.parentNode.classList.add("is-correct");
          else if (input.checked) input.parentNode.classList.add("is-wrong");
        });
      } else if (q.type === "formula") {
        $("formula").classList.add(state);
        result.notes.forEach(function (note) { feedback.appendChild(chemistry(node("p"), local(note))); });
      } else if (q.check) {
        $("numeric").classList.add(state);
        result.notes.forEach(function (note) { feedback.appendChild(chemistry(node("p"), local(note))); });
      } else {
        $("numeric").classList.add(state);
        if (!result.unitOK) {
          if (result.valueOK) feedback.appendChild(node("p", t("Your value is within tolerance, but the unit is incorrect.")));
          feedback.appendChild(node("p", t("The unit is incorrect. Use {unit}.", {unit:unitName(q.unit)})));
        }
        if (!result.precisionOK && !q.precision.exact) feedback.appendChild(node("p", q.precision.sf ? t("Use {n} significant figures in your final answer.", {n:q.precision.sf}) : t("Round your final answer to {n} decimal places.", {n:q.precision.decimals})));
      }
      feedback.appendChild(correctAnswer(q));
      // The steps open by themselves after a miss and stay one select away after a right answer.
      feedback.appendChild(stepsPanel(q, !result.correct, feedback));
      feedback.hidden = false;
      var questionCard = $("question").closest(".zsa-card");
      if (questionCard) questionCard.classList.add(state);
      status();
      $("streak").replaceChildren();
      if (streak >= 2) {
        $("streak").appendChild(icon("spark", "zsa-practice-icon"));
        $("streak").appendChild(node("span", t("{n} in a row", {n:streak})));
        // Restart the pop each time the streak grows.
        $("streak").classList.remove("is-new"); void $("streak").offsetWidth; $("streak").classList.add("is-new");
      }
      $("streak").hidden = streak < 2;
      $("next").textContent = t(index + 1 === set.length ? "See results" : "Next question");
      $("next").hidden = false; $("next").focus();
    });
    var missed = [];
    function ring(percent) {
      var size = 120, r = 52, c = 2 * Math.PI * r, el = $("ring");
      el.replaceChildren();
      var draw = svg("svg", {viewBox:"0 0 " + size + " " + size, "aria-hidden":"true", focusable:"false", "class":"zsa-practice-ring-art"}, el);
      svg("circle", {cx:"60", cy:"60", r:String(r), "class":"zsa-practice-ring-track"}, draw);
      // The arc starts at the top; its length is the score. CSS draws it in from zero unless motion is reduced.
      var arc = svg("circle", {cx:"60", cy:"60", r:String(r), "class":"zsa-practice-ring-arc" + (percent === 100 ? " is-full" : ""), transform:"rotate(-90 60 60)",
        "stroke-dasharray":c.toFixed(2) + " " + c.toFixed(2), "stroke-dashoffset":(c * (1 - percent / 100)).toFixed(2)}, draw);
      if (!percent) arc.setAttribute("hidden", "");
      var label = svg("text", {x:"60", y:"60", "class":"zsa-practice-ring-value", "text-anchor":"middle", "dominant-baseline":"central"}, draw);
      label.textContent = percent + "%";
    }
    function bar(right, total) {
      var art = svg("svg", {viewBox:"0 0 100 10", preserveAspectRatio:"none", "aria-hidden":"true", focusable:"false", "class":"zsa-practice-bar"});
      svg("rect", {x:"0", y:"0", width:"100", height:"10", rx:"5", "class":"zsa-practice-bar-track"}, art);
      if (right) svg("rect", {x:"0", y:"0", width:String(right / total * 100), height:"10", rx:"5", "class":"zsa-practice-bar-fill"}, art);
      return art;
    }
    // One line per rating the student used: how many of those answers were right, with the same bar as the topics.
    function sureResults() {
      sureSummary.replaceChildren();
      var rated = records.filter(function (r) { return r.sure; });
      sureSummary.hidden = !rated.length;
      if (!rated.length) return;
      var title = node("h3", t("How sure you were")); title.id = prefix + "-sure-title";
      sureSummary.appendChild(title);
      var list = node("ul", undefined, "zsa-practice-breakdown zsa-practice-sure-list");
      SURE.forEach(function (level) {
        var group = rated.filter(function (r) { return r.sure === level[0]; });
        if (!group.length) return;
        var right = group.filter(function (r) { return r.correct; }).length, li = node("li");
        li.setAttribute("data-sure", level[0]);
        li.appendChild(node("span", sureName(level[0]), "zsa-practice-breakdown-name"));
        li.appendChild(node("span", ": ", "zsa-sr-only"));
        li.appendChild(bar(right, group.length));
        li.appendChild(node("span", t("{n} of {total} correct", {n:right, total:group.length}), "zsa-practice-breakdown-score"));
        list.appendChild(li);
      });
      sureSummary.appendChild(list);
      var very = rated.filter(function (r) { return r.sure === "very"; });
      var veryWrong = very.filter(function (r) { return !r.correct; }).length;
      if (veryWrong) sureSummary.appendChild(node("p", t("Wrong but very sure: {n}. Start your review with these. They are marked below.", {n:veryWrong}), "zsa-practice-sure-callout"));
      else if (very.length) sureSummary.appendChild(node("p", t("Every answer you were very sure of was correct."), "zsa-practice-sure-good"));
    }
    function finish() {
      show("results");
      var score = correctCount(), percent = Math.round(score / set.length * 100);
      $("total").textContent = t("{score} of {total} correct ({percent}%).", {score:score, total:set.length, percent:percent});
      ring(percent);
      $("best").textContent = best >= 2 ? t("Best streak: {n} in a row", {n:best}) : "";
      $("best").hidden = best < 2;
      $("breakdown").replaceChildren();
      bank.topics.forEach(function (topic) {
        var group = records.filter(function (r) { return r.question.topic === topic.id; });
        if (!group.length) return;
        var right = group.filter(function (r) { return r.correct; }).length, li = node("li");
        li.appendChild(chemistry(node("span", undefined, "zsa-practice-breakdown-name"), local(topic.title)));
        li.appendChild(node("span", ": ", "zsa-sr-only"));
        li.appendChild(bar(right, group.length));
        li.appendChild(node("span", right + "/" + group.length, "zsa-practice-breakdown-score"));
        $("breakdown").appendChild(li);
      });
      sureResults();
      $("review").replaceChildren();
      // Wrong answers given with "Very sure" come first in the review list, marked.
      var wrong = records.filter(function (r) { return !r.correct; });
      var confident = wrong.filter(function (r) { return r.sure === "very"; });
      missed = confident.concat(wrong.filter(function (r) { return r.sure !== "very"; })).map(function (r) { return r.question; });
      $("misses").hidden = !missed.length;
      $("misses").classList.toggle("zsa-btn--primary", !!missed.length);
      $("retry").classList.toggle("zsa-btn--primary", !missed.length);
      if (missed.length) {
        $("review").appendChild(node("h3", t("Review these questions")));
        missed.forEach(function (q, i) {
          var details = node("details", undefined, prefix + "-review-item zsa-practice-review-item");
          // The prompt is one flex item beside the mark, so its words wrap as a paragraph.
          var summary = node("summary");
          summary.appendChild(icon("cross", "zsa-practice-icon zsa-practice-review-mark"));
          var prompt = chemistry(node("span", undefined, "zsa-practice-review-prompt"), local(q.prompt));
          if (i < confident.length) {
            prompt.insertBefore(document.createTextNode(" "), prompt.firstChild);
            prompt.insertBefore(node("span", t("Very sure"), "zsa-practice-sure-badge"), prompt.firstChild);
          }
          summary.appendChild(prompt);
          details.appendChild(summary);
          var body = node("div", undefined, "zsa-practice-review-body");
          body.appendChild(correctAnswer(q));
          body.appendChild(node("p", t("Show the steps"), "zsa-practice-review-steps-title"));
          body.appendChild(steps(q));
          details.appendChild(body);
          $("review").appendChild(details);
        });
      } else $("review").appendChild(node("p", t("All correct. Try another topic when you are ready.")));
      $("results-title").focus();
    }
    $("next").addEventListener("click", function () {
      if (!answered) return;
      index++;
      if (index === set.length) finish(); else render();
    });
    $("start").addEventListener("click", start);
    $("retry").addEventListener("click", start);
    // The questions missed in this set again, in a new order, with the same numbers.
    $("misses").addEventListener("click", function () { begin(M.makeSet(missed, "mixed")); });
    $("choose").addEventListener("click", function () { show("setup"); chosen().focus(); });
  }
}());
