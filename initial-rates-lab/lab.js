(function () {
  "use strict";
  // Initial Rates Lab: the page. The reaction A + B → products runs at one constant temperature. Each trial starts
  // from chosen concentrations, and the lab returns the initial rate from a hidden rate law (model.js).
  //   Case 1, Two possible laws: trials 1 and 2 double [A] and [B] together and the rate doubles, so rate = k[A] and
  //   rate = k[B] both fit. The student plans trial 3, predicts its rate under each law, runs it and picks the law.
  //   Case 2, A new reaction: a law with a zero or a second order. The student runs trials that change one
  //   concentration at a time, finds both orders, then k with its units.
  // The cases can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the hidden laws come from
  // the seed in the URL (?seed=), so a reload or a language switch keeps the same reactions. Exponents are written
  // with a caret token in the text (10^−3, [A]^2) and drawn as real superscripts by rich().
  const root = document.querySelector('[data-zsa-activity="initial-rates-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-ir:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ir:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-ir-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/ap-chemistry/unit-5-kinetics/5-2-introduction-to-rate-law/";

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-ir-runbar", "zsa-ir-track", "zsa-ir-bench", "zsa-ir-task", "zsa-ir-live"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value); });
    if (text !== undefined && text !== null) rich(node, text);
    if (parent) parent.append(node);
    return node;
  }
  // Text with exponents: "10^−3" and "[A]^2" become 10<sup>−3</sup> and [A]<sup>2</sup>, built with the DOM.
  function rich(node, text) {
    String(text).split(/\^(−?\d+|[mn])/).forEach((piece, i) => {
      if (i % 2) { const sup = document.createElement("sup"); sup.textContent = piece; node.append(sup); }
      else if (piece) node.append(document.createTextNode(piece));
    });
    return node;
  }
  function svg(tag, attrs, parent) {
    const node = document.createElementNS(SVG, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined) node.setAttribute(key, String(value)); });
    if (parent) parent.append(node);
    return node;
  }
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    arrow: "M5 12h13M13 6l6 6-6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    run: "M8 5v14l11-7z"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-ir-icon", "aria-hidden": "true", focusable: "false"}, parent);
    svg("path", {d: ICONS[name], fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"}, node);
    return node;
  }
  function button(label, iconName, attrs, parent, onClick) {
    const node = el("button", Object.assign({type: "button", class: "zsa-btn"}, attrs || {}), parent);
    if (iconName) icon(iconName, node);
    el("span", {}, node, label);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  function announce(text) { const live = $("live"); live.replaceChildren(); requestAnimationFrame(() => { rich(live, text); }); }
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch. Values
  // that are English words (marked with w() and listed in WORDS) are translated too; numbers and formulas are kept.
  const WORDS = new Set();
  const say = note => note ? t(note[0], Object.fromEntries(Object.entries(note[1] || {}).map(([k, v]) => [k, typeof v === "string" && WORDS.has(v) ? t(v) : v]))) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-ir-feedback zsa-ir-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-ir-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }
  // The choices in a fixed order for this set, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  // ---- Words ----
  const law = term => t("rate = k{term}", {term});
  const concs = row => "[A] = " + model.conc(row.a) + " M, [B] = " + model.conc(row.b) + " M";
  const rateM = r => model.rateText(r) + " M/s";
  const PARTS = {1: w("Case 1: Two possible laws"), 2: w("Case 2: A new reaction")};
  const PLAN_NAMES = {a2: w("Double [A] only"), b2: w("Double [B] only"), ab2: w("Double both"), a3: w("Triple [A] only"),
    bh: w("Cut [B] in half only"), b3: w("Triple [B] only")};
  const CHANGES = {double: w("doubles"), triple: w("triples"), same: w("stays the same"), half: w("is cut in half")};
  const ORDERS = {0: w("0 (zero order)"), 1: w("1 (first order)"), 2: w("2 (second order)")};
  Object.values(CHANGES).forEach(v => WORDS.add(v));

  // ---- State ----
  // c1: case 1's answers (which laws fit, the plan and two predictions for trial 3, the run and the claim).
  // c2: case 2's trials (plan ids in the order run), the orders and k.
  let seed, run, part = 1, confirmNew = false;
  let c1, c2;
  const blankAnswer = () => ({value: null, result: null});
  function clearWork() {
    c1 = {fits: blankAnswer(), plan: null, p1: null, p2: null, check: null, ran: false, claim: blankAnswer()};
    c2 = {plan: null, trials: [], note: null, retry: null, m: null, n: null, orders: null, k: blankAnswer()};
  }
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const ok = a => !!(a && a.result && a.result.ok);
  const planOk = () => !!(c1.check && c1.check.plan && c1.check.p1 && c1.check.p2);
  const ordersOk = () => !!(c2.orders && c2.orders.m && c2.orders.n);
  const partDone = n => n === 1 ? ok(c1.claim) : ordersOk() && ok(c2.k);
  const hasWork = () => c1.fits.value || c1.plan || c1.p1 || c1.p2 || c2.plan || c2.trials.length || c2.m !== null || c2.n !== null;

  // ---- Run bar: the reaction and New reactions ----
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-ir-barinfo"}, bar);
    el("p", {class: "zsa-ir-barlabel"}, info, t("A + B → products"));
    el("p", {class: "zsa-ir-barmeta"}, info, t("Every trial runs at the same constant temperature, so k does not change."));
    const side = el("div", {class: "zsa-ir-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-ir-confirm", id: "zsa-ir-confirm"}, side, t("New reactions have new hidden rate laws and clear your trials and answers. Start over?"));
      button(t("Yes, start over"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-ir-confirm"}, side, startNew);
      button(t("Keep these"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("New reactions"), "refresh", {"data-zsa-key": "new"}, side, () => {
        if (!hasWork()) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    part = 1;
    render();
    announce(t("New reactions. The hidden rate laws are new, and your trials and answers are cleared."));
    $("task-title").focus();
  }

  // ---- Progress track: two cases, each a button ----
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2].forEach(n => {
      const li = el("li", {class: "zsa-ir-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-ir-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-ir-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-ir-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    part = n;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Case {n} of 2", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- The evidence table ----
  // rows: {n, a, b, rate, held}; held ("A" or "B") marks the concentration kept at trial 1's value, in words too.
  function trialTable(parent, caption, rows) {
    const wrap = el("div", {class: "zsa-ir-tablewrap"}, parent);
    const table = el("table", {class: "zsa-ir-table"}, wrap);
    el("caption", {}, table, caption);
    const head = el("tr", {}, el("thead", {}, table));
    [t("Trial"), "[A] (M)", "[B] (M)", t("Initial rate (M/s)")].forEach(h => el("th", {scope: "col"}, head, h));
    const body = el("tbody", {}, table);
    rows.forEach(r => {
      const tr = el("tr", {class: r.fresh ? "zsa-ir-new" : null}, body);
      el("th", {scope: "row"}, tr, String(r.n));
      [["A", r.a], ["B", r.b]].forEach(([x, mM]) => {
        const td = el("td", {class: "zsa-ir-num" + (r.held === x ? " zsa-ir-held" : "")}, tr, model.conc(mM));
        if (r.held === x) { td.append(" "); el("span", {class: "zsa-ir-pill"}, td, t("held constant")); }
      });
      el("td", {class: "zsa-ir-num"}, tr, model.rateText(r.rate));
    });
    return table;
  }
  function heldNote(n, x, mM) { return t("Trial {n} holds [{x}] constant at {c} M, the same as trial 1.", {n, x, c: model.conc(mM)}); }
  function rows1() {
    const rows = model.CASE1.trials.map((r, i) => ({n: i + 1, a: r.a, b: r.b, rate: r.rate, held: null}));
    if (c1.ran) {
      const p = model.CASE1.plans[c1.plan];
      rows.push({n: 3, a: p.a, b: p.b, rate: model.rate1(run.law1, p.a, p.b), held: model.held(model.CASE1.trials[0], p), fresh: true});
    }
    return rows;
  }
  function rows2() {
    const base = model.BASE2;
    const rows = [{n: 1, a: base.a, b: base.b, rate: base.rate, held: null}];
    c2.trials.forEach((id, i) => {
      const p = model.PLAN2[id];
      rows.push({n: i + 2, a: p.a, b: p.b, rate: model.rate2(run.law2, p.a, p.b), held: model.held(base, p), fresh: i === c2.trials.length - 1});
    });
    return rows;
  }
  function drawBench() {
    const bench = $("bench");
    bench.replaceChildren();
    el("h2", {class: "zsa-ir-benchtitle", id: "zsa-ir-bench-title"}, bench, t("Evidence"));
    if (part === 1) {
      trialTable(bench, t("Initial rates, case 1"), rows1());
      const laws = el("ul", {class: "zsa-ir-laws", "aria-label": t("Two possible rate laws")}, bench);
      el("li", {}, laws, t("Law {n}: {law}", {n: 1, law: law("[A]")}));
      el("li", {}, laws, t("Law {n}: {law}", {n: 2, law: law("[B]")}));
      if (c1.ran) {
        const p = model.CASE1.plans[c1.plan], x = model.held(model.CASE1.trials[0], p);
        el("p", {class: "zsa-ir-note"}, bench, heldNote(3, x, x === "A" ? p.a : p.b));
      }
    } else {
      trialTable(bench, t("Initial rates, case 2"), rows2());
      const laws = el("ul", {class: "zsa-ir-laws", "aria-label": t("Rate law")}, bench);
      el("li", {}, laws, ordersOk() ? law(model.lawTerm(run.law2[0], run.law2[1])) : law("[A]^m[B]^n"));
      if (ok(c2.k)) el("li", {}, laws, "k = " + model.kChoices(run.law2)[0][1]);
      if (c2.note) el("p", {class: "zsa-ir-note"}, bench, say(c2.note));
    }
  }

  // ---- The task card ----
  function drawTask(key) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-ir-eyebrow"}, task, t("Case {n} of 2", {n: part}));
    el("h2", {id: "zsa-ir-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepCase1(task);
    else stepCase2(task);
    if (inside && keep) focusKey(keep);
  }
  function redraw(key) { drawBench(); drawTask(key); drawTrack(); scrollables(); }
  // A set of radios. choices are [value, label]; the picked value goes to pick(value). Nothing redraws on a pick.
  function radios(parent, o) {
    const fs = el("fieldset", {class: "zsa-ir-choices"}, parent);
    el("legend", {}, fs, o.legend);
    o.choices.forEach(([value, label, disabled]) => {
      const lab = el("label", {class: "zsa-ir-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-ir-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.value === value;
      if (o.locked || disabled) input.disabled = true;
      input.addEventListener("change", () => o.pick(value));
      el("span", {}, lab, label);
    });
    return fs;
  }
  // A multiple-choice check. judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const locked = ok(o.answer);
    radios(parent, {id: o.id, legend: o.legend, choices: o.choices, value: o.answer.value, locked, pick: v => { o.answer.value = v; }});
    const row = el("div", {class: "zsa-ir-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      redraw();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-ir-fb-" + o.id);
  }
  function nextStep(parent, text) {
    const box = el("div", {class: "zsa-ir-done"}, parent);
    el("p", {}, box, text);
    const row = el("div", {class: "zsa-ir-row"}, box);
    const other = part === 1 ? 2 : 1;
    if (!partDone(other)) button(t("Go on to {part}", {part: t(PARTS[other])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, row, () => goPart(other));
    else button(t("New reactions"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, row, startNew);
  }

  // ---- Case 1: two possible laws ----
  const X1 = () => run.law1, Y1 = () => run.law1 === "A" ? "B" : "A";
  const FIT_NOTES = {
    both: w("Right. [A] and [B] both doubled, so Law 1 says the rate doubles, and so does Law 2. Trials 1 and 2 cannot tell them apart."),
    law1: w("Law 1 fits, but check Law 2 too: [B] also doubled, so Law 2 also says the rate doubles."),
    law2: w("Law 2 fits, but check Law 1 too: [A] also doubled, so Law 1 also says the rate doubles."),
    neither: w("Look again: [A] and [B] both doubled and the rate doubled. Law 1 and Law 2 each say the rate doubles.")
  };
  const CLAIM_NOTES = {
    right: w("Right. Trial 3 measured {rate} M/s, the rate Law {n} predicted. The reaction is first order in {x} and zero order in {y}: changing [{y}] does not change the rate."),
    wrong: w("Trial 3 measured {rate} M/s, but Law {n} predicted {pred} M/s. Compare the measured rate with each prediction."),
    both: w("If the rate law were {law}, trial 2 would be 4 times as fast as trial 1, not 2 times."),
    cant: w("Trial 3 held one concentration constant, so the two laws predicted different rates. Which prediction matches the measured rate?")
  };
  function predictionNote(lawId, n) {
    const p = model.CASE1.plans[c1.plan], base = model.CASE1.trials[0];
    const ch = lawId === "A" ? model.change(base.a, p.a) : model.change(base.b, p.b);
    return [w("Law {n} says the rate changes by the same factor as [{x}]. In this plan [{x}] {change}, so the rate is {rate} M/s."),
      {n, x: lawId, change: CHANGES[ch], rate: model.rateText(model.predict1(lawId, c1.plan))}];
  }
  function checkPlan() {
    if (!c1.plan || !c1.p1 || !c1.p2) {
      c1.check = {missing: true};
      redraw();
      announce(t("Pick a plan and both predictions."));
      focusKey("check-plan");
      return;
    }
    const fair = model.distinguishes(c1.plan), held = model.held(model.CASE1.trials[0], model.CASE1.plans[c1.plan]);
    c1.check = {
      plan: fair, p1: Number(c1.p1) === model.predict1("A", c1.plan), p2: Number(c1.p2) === model.predict1("B", c1.plan),
      planNote: fair ? [w("Good plan. It changes [{x}] only and holds [{y}] constant, so the two laws predict different rates."), {x: held === "A" ? "B" : "A", y: held}]
        : [w("This plan doubles [A] and [B] together, like trial 2. Both laws predict the same rate, so trial 3 could not tell them apart. Change one concentration and hold the other constant."), {}],
      n1: predictionNote("A", 1), n2: predictionNote("B", 2)
    };
    redraw();
    const all = planOk();
    announce(all ? t("Your plan and predictions are ready. Run trial 3.") : t("Not every part is right yet. Read the notes, change your picks and check again."));
    if (!(all ? focusKey("run1") : focusKey("check-plan"))) $("task-title").focus();
  }
  function runTrial3() {
    c1.ran = true;
    redraw("compare-title");
    const p = model.CASE1.plans[c1.plan], x = model.held(model.CASE1.trials[0], p);
    announce(t("Trial {n}: [A] = {a} M, [B] = {b} M, initial rate {rate} M/s.", {n: 3, a: model.conc(p.a), b: model.conc(p.b), rate: model.rateText(model.rate1(run.law1, p.a, p.b))})
      + " " + heldNote(3, x, x === "A" ? p.a : p.b));
    $("compare-title").focus();
  }
  function stepCase1(task) {
    el("p", {}, task, t("Trials 1 and 2 doubled [A] and [B] together, and the initial rate doubled. Two rate laws could explain that."));
    choiceSet(task, {id: "fits", answer: c1.fits, after: "plan:a2", legend: t("Which rate law fits trials 1 and 2?"),
      choices: [["law1", t("Only Law 1, {law}", {law: law("[A]")})], ["law2", t("Only Law 2, {law}", {law: law("[B]")})],
        ["both", t("Both laws")], ["neither", t("Neither law")]],
      judge: v => ({ok: v === "both", note: [FIT_NOTES[v], {}]})});
    if (!ok(c1.fits)) return;

    // Plan trial 3 and predict its rate under each law.
    const box = el("section", {class: "zsa-ir-step", "aria-labelledby": "zsa-ir-plan-title"}, task);
    el("h3", {id: "zsa-ir-plan-title"}, box, t("Plan trial 3"));
    el("p", {}, box, t("Pick starting concentrations that could tell the two laws apart. Then predict the rate under each law."));
    const locked = planOk();
    radios(box, {id: "plan", legend: t("Trial 3 starting concentrations"), value: c1.plan, locked,
      choices: model.PLANS1.map(id => [id, t(PLAN_NAMES[id]) + ": " + concs(model.CASE1.plans[id])]), pick: v => { c1.plan = v; }});
    const options = model.CASE1.predictions.map(r => [String(r), rateM(r)]);
    radios(box, {id: "p1", legend: t("If Law 1, {law}, is right, the rate of trial 3 is:", {law: law("[A]")}), value: c1.p1, locked, choices: options, pick: v => { c1.p1 = v; }});
    radios(box, {id: "p2", legend: t("If Law 2, {law}, is right, the rate of trial 3 is:", {law: law("[B]")}), value: c1.p2, locked, choices: options, pick: v => { c1.p2 = v; }});
    const row = el("div", {class: "zsa-ir-row", hidden: locked}, box);
    button(t("Check my plan"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-plan"}, row, checkPlan);
    const res = c1.check;
    if (res && res.missing) feedback(box, false, t("Pick a plan and both predictions."), "zsa-ir-fb-plan");
    else if (res) {
      feedback(box, res.plan, say(res.planNote), "zsa-ir-fb-plan");
      feedback(box, res.p1, say(res.n1), "zsa-ir-fb-p1");
      feedback(box, res.p2, say(res.n2), "zsa-ir-fb-p2");
    }
    if (!locked) return;
    if (!c1.ran) {
      const go = el("div", {class: "zsa-ir-row"}, box);
      button(t("Run trial 3"), "run", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "run1"}, go, runTrial3);
      return;
    }

    // Compare the measured rate with the two predictions, then claim.
    const cmp = el("section", {class: "zsa-ir-step", "aria-labelledby": "zsa-ir-compare-title"}, task);
    el("h3", {id: "zsa-ir-compare-title", tabindex: "-1", "data-zsa-key": "compare-title"}, cmp, t("Predictions and result"));
    const measured = model.predict1(run.law1, c1.plan);
    const wrap = el("div", {class: "zsa-ir-tablewrap"}, cmp);
    const table = el("table", {class: "zsa-ir-table"}, wrap);
    el("caption", {}, table, t("Trial 3: predicted and measured rates"));
    const head = el("tr", {}, el("thead", {}, table));
    [t("Rate law"), t("Predicted rate (M/s)"), t("Matches trial 3?")].forEach(h => el("th", {scope: "col"}, head, h));
    const body = el("tbody", {}, table);
    [["A", 1], ["B", 2]].forEach(([x, n]) => {
      const tr = el("tr", {}, body), pred = model.predict1(x, c1.plan), match = pred === measured;
      el("th", {scope: "row"}, tr, t("Law {n}: {law}", {n, law: law("[" + x + "]")}));
      el("td", {class: "zsa-ir-num"}, tr, model.rateText(pred));
      const td = el("td", {class: match ? "zsa-ir-yes" : "zsa-ir-no"}, tr);
      el("span", {"aria-hidden": "true"}, td, match ? "✓ " : "✗ ");
      el("span", {}, td, t(match ? "Yes" : "No"));
    });
    const tr = el("tr", {}, body);
    el("th", {scope: "row"}, tr, t("Measured in trial 3"));
    el("td", {class: "zsa-ir-num"}, tr, model.rateText(measured));
    el("td", {}, tr, "");
    choiceSet(cmp, {id: "claim", answer: c1.claim, after: "next", legend: t("Which rate law does the evidence support?"),
      choices: order([["A", law("[A]")], ["B", law("[B]")], ["AB", law("[A][B]")], ["cant", t("Still can't tell")]], 11),
      judge: v => {
        if (v === run.law1) return {ok: true, note: [CLAIM_NOTES.right, {rate: model.rateText(measured), n: X1() === "A" ? 1 : 2, x: X1(), y: Y1()}]};
        if (v === "AB") return {ok: false, note: [CLAIM_NOTES.both, {law: law("[A][B]")}]};
        if (v === "cant") return {ok: false, note: [CLAIM_NOTES.cant, {}]};
        return {ok: false, note: [CLAIM_NOTES.wrong, {rate: model.rateText(measured), n: v === "A" ? 1 : 2, pred: model.rateText(model.predict1(v, c1.plan))}]};
      }});
    if (partDone(1)) nextStep(task, t("Changing one concentration and holding the other constant made the two laws predict different rates, so only one could match."));
  }

  // ---- Case 2: a new reaction ----
  const ORDER_WORDS = {1: w("did not change"), 2: w("went up 2 times"), 3: w("went up 3 times"), 4: w("went up 4 times"), 9: w("went up 9 times")};
  Object.values(ORDER_WORDS).forEach(v => WORDS.add(v));
  // The first trial that changes only [x] (index into c2.trials), or −1.
  const onlyTrial = x => c2.trials.findIndex(id => model.held(model.BASE2, model.PLAN2[id]) === (x === "A" ? "B" : "A"));
  function runPlan2() {
    const id = c2.plan;
    if (!id || id === "ab2") {
      c2.retry = id ? [w("This plan changes [A] and [B] together, so the change in rate could come from either one. Change one concentration and hold the other constant."), {}]
        : [w("Pick a plan first."), {}];
      redraw(); announce(say(c2.retry)); focusKey("run2"); return;
    }
    c2.trials.push(id);
    c2.plan = null; c2.retry = null;
    const p = model.PLAN2[id], x = model.held(model.BASE2, p), n = c2.trials.length + 1;
    c2.note = [w("Trial {n} holds [{x}] constant at {c} M, the same as trial 1."), {n, x, c: model.conc(x === "A" ? p.a : p.b)}];
    redraw();
    announce(t("Trial {n}: [A] = {a} M, [B] = {b} M, initial rate {rate} M/s.", {n, a: model.conc(p.a), b: model.conc(p.b), rate: model.rateText(model.rate2(run.law2, p.a, p.b))}) + " " + say(c2.note));
    if (!focusKey("run2") && !focusKey("m:0")) $("task-title").focus();
  }
  function orderNote(x) {
    const i = onlyTrial(x), id = c2.trials[i], p = model.PLAN2[id], o = run.law2[x === "A" ? 0 : 1];
    const f = x === "A" ? p.a / model.BASE2.a : p.b / model.BASE2.b, r = Math.pow(f, o);
    return {i: i + 2, f, r, o, result: ORDER_WORDS[r]};
  }
  function checkOrders() {
    if (c2.m === null || c2.n === null) {
      c2.orders = {missing: true};
      redraw(); announce(t("Pick an order for A and for B.")); focusKey("check-orders"); return;
    }
    c2.orders = {m: Number(c2.m) === run.law2[0], n: Number(c2.n) === run.law2[1]};
    redraw();
    announce(ordersOk() ? t("Both orders are right. Now find k.") : t("Not every part is right yet. Read the notes, change your picks and check again."));
    if (!(ordersOk() ? focusKey("k:" + order(model.kChoices(run.law2), 23)[0][0]) : focusKey("check-orders"))) $("task-title").focus();
  }
  function orderFeedback(parent, x, good) {
    const d = orderNote(x);
    const evidence = [w("In trials 1 and {i}, [{x}] went up {f} times and the rate {result}."), {i: d.i, x, f: d.f, result: d.result}];
    const text = say(evidence) + " " + (good ? t("The rate changes by the factor raised to the order: {f}^{o} = {r}, so the order in {x} is {o}.", {f: d.f, o: d.o, r: d.r, x})
      : t("The rate changes by the factor raised to the order. Which order gives that?"));
    feedback(parent, good, text, "zsa-ir-fb-" + x);
  }
  function kNote(v) {
    const [m, n] = run.law2, o = m + n, term = model.lawTerm(m, n), choices = model.kChoices(run.law2);
    const div = m && n ? "(" + term + ")" : term;
    if (v === "right") return [w("Right. k = rate ÷ {div} = {setup} = {k}. The overall order is {o}, so k has units of {units}."),
      {div, setup: model.kSetup(run.law2), k: choices[0][1], o, units: model.UNITS[o]}];
    if (v === "units") return [w("The number is right, but check the units. The overall order is {o}, so divide M/s by M^{o}: k has units of {units}."), {o, units: model.UNITS[o]}];
    if (v === "multiply") return [w("Solve the rate law for k: divide the rate by {div}. Do not multiply."), {div}];
    if (m === 2 || n === 2) return [w("Raise each concentration to its order. The rate law has {term}, so k = rate ÷ {div}."), {term, div}];
    return [w("A zero-order reactant drops out: [{y}]^0 = 1. Divide only by {div}."), {y: m === 0 ? "A" : "B", div}];
  }
  function stepCase2(task) {
    el("p", {}, task, t("A new reaction runs at the same constant temperature. Its rate law is {law}, and each order is 0, 1 or 2. Plan trials to find m and n, then find k.", {law: law("[A]^m[B]^n")}));
    const left = model.PLANS2.filter(id => !c2.trials.includes(id));
    const valid = left.filter(id => id !== "ab2");
    if (valid.length) {
      const box = el("section", {class: "zsa-ir-step", "aria-labelledby": "zsa-ir-plan2-title"}, task);
      el("h3", {id: "zsa-ir-plan2-title"}, box, t("Plan the next trial"));
      radios(box, {id: "plan2", legend: t("Starting concentrations for trial {n}", {n: c2.trials.length + 2}), value: c2.plan,
        choices: left.map(id => [id, t(PLAN_NAMES[id]) + ": " + concs(model.PLAN2[id])]), pick: v => { c2.plan = v; }});
      const row = el("div", {class: "zsa-ir-row"}, box);
      button(t("Run trial {n}", {n: c2.trials.length + 2}), "run", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "run2"}, row, runPlan2);
      if (c2.retry) feedback(box, false, say(c2.retry), "zsa-ir-fb-plan2");
    } else el("p", {class: "zsa-ir-note"}, task, t("You have run every trial that changes one concentration."));

    const orders = el("section", {class: "zsa-ir-step", "aria-labelledby": "zsa-ir-orders-title"}, task);
    el("h3", {id: "zsa-ir-orders-title"}, orders, t("Find the orders"));
    if (onlyTrial("A") < 0 || onlyTrial("B") < 0) {
      el("p", {class: "zsa-ir-note"}, orders, t("Run at least one trial that changes only [A] and one that changes only [B]. Then compare each with trial 1."));
      return;
    }
    const locked = ordersOk();
    const choices = [0, 1, 2].map(o => [String(o), t(ORDERS[o])]);
    radios(orders, {id: "m", legend: t("Order in A, m"), value: c2.m, locked, choices, pick: v => { c2.m = v; }});
    radios(orders, {id: "n", legend: t("Order in B, n"), value: c2.n, locked, choices, pick: v => { c2.n = v; }});
    const row = el("div", {class: "zsa-ir-row", hidden: locked}, orders);
    button(t("Check orders"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-orders"}, row, checkOrders);
    if (c2.orders && c2.orders.missing) feedback(orders, false, t("Pick an order for A and for B."), "zsa-ir-fb-orders");
    else if (c2.orders) { orderFeedback(orders, "A", c2.orders.m); orderFeedback(orders, "B", c2.orders.n); }
    if (!locked) return;

    const kbox = el("section", {class: "zsa-ir-step", "aria-labelledby": "zsa-ir-k-title"}, task);
    el("h3", {id: "zsa-ir-k-title"}, kbox, t("Find k"));
    const [m, n] = run.law2;
    el("p", {class: "zsa-ir-law"}, kbox, law(model.lawTerm(m, n)));
    if (m === 0 || n === 0) el("p", {class: "zsa-ir-note"}, kbox, t("[{x}]^0 = 1, so [{x}] drops out of the rate law.", {x: m === 0 ? "A" : "B"}));
    choiceSet(kbox, {id: "k", answer: c2.k, after: "next", legend: t("Use trial 1 to find k, with its units."),
      choices: order(model.kChoices(run.law2), 23), judge: v => ({ok: v === "right", note: kNote(v)})});
    if (partDone(2)) nextStep(task, t("You found the rate law from initial rates: change one concentration, hold the other constant and compare each trial with trial 1."));
  }

  // ---- Whole page ----
  function render() { drawBar(); drawTrack(); drawBench(); drawTask(); scrollables(); }
  // A table too wide for the screen scrolls inside its box; that box becomes a named, focusable region so keyboard
  // users can scroll it too. Boxes that fit get no extra Tab stop.
  function scrollables() {
    root.querySelectorAll(".zsa-ir-tablewrap").forEach(wrap => {
      const caption = wrap.querySelector("caption");
      if (wrap.scrollWidth > wrap.clientWidth + 1) {
        wrap.setAttribute("tabindex", "0"); wrap.setAttribute("role", "region"); wrap.setAttribute("aria-label", caption ? caption.textContent : "");
      } else {
        ["tabindex", "role", "aria-label"].forEach(a => wrap.removeAttribute(a));
      }
    });
  }
  let scrollFrame = 0;
  addEventListener("resize", () => { cancelAnimationFrame(scrollFrame); scrollFrame = requestAnimationFrame(scrollables); });
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-ir-back"]);
  };

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
  // 1.1.1: the Run buttons can be dragged onto the flask; the bubbles speed up with the measured rate.
  (function () {
    const stage = root.querySelector(".zsa-ir-stage");
    if (!stage || !document.addEventListener) return;
    let drag = null;
    function over(e) { const r = stage.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }
    function end() {
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
      if (drag && drag.ghost) drag.ghost.remove();
      stage.classList.remove("zsa-ir-hot"); drag = null;
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.ghost && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 8) {
        drag.ghost = document.createElement("div"); drag.ghost.className = "zsa-ir-ghost"; drag.ghost.textContent = drag.btn.textContent; document.body.appendChild(drag.ghost);
      }
      if (!drag.ghost) return;
      drag.ghost.style.setProperty("--gx", e.clientX + "px"); drag.ghost.style.setProperty("--gy", e.clientY + "px");
      stage.classList.toggle("zsa-ir-hot", over(e));
    }
    function up(e) { if (drag && e.pointerId !== drag.id) return; const hit = drag && drag.ghost && e.type === "pointerup" && over(e), btn = drag && drag.btn; end(); if (hit && btn && btn.isConnected !== false) btn.click(); }
    document.addEventListener("pointerdown", e => {
      const b = e.target && e.target.closest ? e.target.closest('[data-zsa-key="run1"],[data-zsa-key="run2"]') : null;
      if (!b || b.disabled || e.button > 0) return;
      if (drag) return; drag = {btn: b, x: e.clientX, y: e.clientY, ghost: null, id: e.pointerId};
      document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    });
    const flask = root.querySelector("#zsa-ir-flask");
    function pace() {
      const n = (c1.ran ? 1 : 0) + c2.trials.length;
      flask.style.setProperty("--ir-pace", Math.max(0.5, 3.2 - n * 0.55) + "s");
      stage.classList.toggle("zsa-ir-ran", n > 0);
      stage.setAttribute("data-hint", t("Drag Run onto the flask"));
    }
    const baseRender = render;
    render = function () { baseRender(); pace(); };
    render();
  }());
}());
