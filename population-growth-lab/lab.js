(function () {
  "use strict";
  // Population Growth Lab: the page. Four benches, each an animated scene:
  //   Duckweed pond: a few duckweed fronds on a large pond. Growing them a day at a time buds new fronds beside the old
  //   ones while a sun crosses the sky, and the day and the count show on two displays. A close-up shows a frond budding.
  //   Yeast flasks: two flasks of broth (1% and 2% sugar) on a shaker. Growing them turns the broth cloudy and sends up
  //   bubbles of carbon dioxide while a timer turns. A microscope view shows the latest hemocytometer sample.
  //   Island deer: an island seen from above. Running it puts the deer on the island year by year; hard winters cover it
  //   in snow and thin the herd.
  //   Three islands: few, more and many deer per km². Running the winter shows each cause of death in turn and fades
  //   the deer it killed.
  // Five parts:
  //   Part 1, Duckweed: the J-shaped curve, the per capita rate r, and why new fronds per day against N is a line.
  //   Part 2, Yeast: K for the 1% flask, what more sugar changed, and when growth was fastest.
  //   Part 3, Island deer: K for the island, dN/dt = r_max N(K − N)/K by hand, and the growth after a hard winter.
  //   Part 4, Crowding: which causes are density-dependent, the flood, and how density-dependent factors hold N near K.
  //   Part 5, Explain it: a claim, evidence and reasoning builder (word banks) on why the herd leveled off.
  // The parts can be opened in any order. All text comes from data.js through shared/zsa-i18n.js (English is the key,
  // Mexican Spanish the value). Answers are chosen, never typed. Nothing is stored or sent: the run lives in the URL
  // (?seed=) so a reload, a language switch or a teacher's link opens the same pond, flasks and islands.
  // The animation only shows what the numbers say: every count is also in the displays, the readouts and the tables,
  // and with reduced motion a run ends at once. Colors are never the only cue: flasks are labeled, graph series have
  // their own marker shapes and names, and causes of death are named in words.
  const root = document.querySelector('[data-zsa-activity="population-growth-lab"]');
  if (!root) return;
  let model, data, i18n, kit;
  root.dispatchEvent(new CustomEvent("zsa-pop:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-pop:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit) return;
  const $ = id => root.querySelector("#zsa-pop-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const LESSON = "https://zornscience.org/science/college-biology/unit-8-ecology/8-4-effect-of-density-on-populations/";
  const ACTIVITY = "https://activities.zornscience.org/population-growth-lab/";
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const f0 = model.f0, f1 = model.f1, g2 = model.g2;
  // A minus sign, not a hyphen, for negative numbers.
  const signed = text => String(text).replace(/^-/, "−");

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const restoreStatic = kit.rememberStatic(root, ["zsa-pop-runbar", "zsa-pop-track", "zsa-pop-bench", "zsa-pop-task", "zsa-pop-live", "zsa-pop-check"]);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  // The maximum per capita growth rate is written r_max in the text. On the page "max" is a subscript (<sub> in HTML, a
  // lowered tspan in SVG). Labels, announcements and copied data drop the underscore (rmax), since they are read or
  // pasted as plain text; so do the static model notes and the Lab check, which show plain text.
  const SUBS = /([A-Za-z]+)_([A-Za-z]+)/g;
  const plain = text => String(text).replace(SUBS, "$1$2");
  function rich(node, text, inSvg) {
    const s = String(text);
    if (!s.includes("_")) { node.textContent = s; return; }
    node.textContent = "";
    let at = 0;
    for (const m of s.matchAll(SUBS)) {
      node.append(s.slice(at, m.index) + m[1]);
      if (inSvg) node.append(svg("tspan", {"baseline-shift": "sub", "font-size": "75%"}, null, m[2]));
      else node.append(el("sub", {}, null, m[2]));
      at = m.index + m[0].length;
    }
    node.append(s.slice(at));
  }
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : key.startsWith("aria-") ? plain(value) : value); });
    if (text !== undefined && text !== null) rich(node, text, false);
    if (parent) parent.append(node);
    return node;
  }
  function svg(tag, attrs, parent, text) {
    const node = document.createElementNS(SVG, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined) node.setAttribute(key, key.startsWith("aria-") ? plain(value) : String(value)); });
    if (text !== undefined && text !== null) { if (tag === "title" || tag === "desc") node.textContent = plain(text); else rich(node, text, true); }
    if (parent) parent.append(node);
    return node;
  }
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    arrow: "M5 12h13M13 6l6 6-6 6",
    refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
    play: "M7 5l12 7-12 7Z",
    forward: "M4 5l8 7-8 7ZM12 5l8 7-8 7Z",
    leaf: "M5 19C5 10 11 5 20 4c-1 9-6 15-15 15ZM5 19l7-7",
    snow: "M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5",
    slow: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
    copy: "M9 9h10v12H9ZM5 15V3h10"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-pop-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  // The button that starts a run keeps keyboard focus through the run and its result. While it can't be used it does
  // nothing and Tab skips it; a disabled button would drop focus to the top of the page.
  function runButton(label, iconName, attrs, parent, onClick) {
    const off = attrs.disabled;
    delete attrs.disabled;
    if (off) { attrs["aria-disabled"] = "true"; attrs.tabindex = "-1"; }
    return button(label, iconName, attrs, parent, off ? null : onClick);
  }
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = plain(text); }); }
  // A note is stored as [English template, values] and translated when drawn, so it follows a language switch.
  const say = note => note ? t(note[0], note[1] || {}) : "";
  function feedback(parent, good, text, id) {
    const p = el("p", {class: "zsa-pop-feedback zsa-pop-feedback--" + (good ? "good" : "retry"), id}, parent);
    el("span", {class: "zsa-pop-mark", "aria-hidden": "true"}, p, good ? "✓ " : "↻ ");
    el("span", {class: "zsa-sr-only"}, p, t(good ? "Correct." : "Not yet.") + " ");
    el("span", {}, p, text);
    return p;
  }
  function focusKey(key) { const f = key && root.querySelector('[data-zsa-key="' + key + '"]'); if (f) f.focus(); return !!f; }

  const SUGAR_NAMES = {low: w("1% sugar"), high: w("2% sugar")};
  const CAUSE_NAMES = {disease: w("Disease"), starve: w("Starvation"), freeze: w("Hard freeze"), flood: w("Flood")};
  const CAUSE_COLORS = {disease: "#be123c", starve: "#a16207", freeze: "#1d4ed8", flood: "#0e7490"};
  const islandName = n => t("Island {n}", {n});
  const perMl = v => t("{v} million cells per mL", {v});

  // ---- State ----
  // day: the pond's last counted day (0 to 12); hour: the flasks' last sample (0 to 24); view: the flask under the
  // microscope; year: the island's last year (0 to 40); winter: part 4's winter has been run. growing: a run going on
  // ({which: 1, 2 or 3, target}); wintering: part 4's winter going on. pondAxis and yeastAxis: what the graphs show.
  // checks: every multiple-choice answer; cer: part 5's word banks; slow: slow motion.
  let seed, run, part = 1, confirmNew = false, slow = false;
  let day, hour, view, year, winter, growing, wintering, pondAxis, yeastAxis, checks, cer, note;
  function blankAnswer() { return {value: null, result: null, tries: 0}; }
  function clearWork() {
    day = 0; hour = 0; view = "low"; year = 0; winter = false; growing = null; wintering = null; pondAxis = "time"; yeastAxis = "time";
    checks = {shape: blankAnswer(), rate: blankAnswer(), line: blankAnswer(), cap: blankAnswer(), sugar: blankAnswer(), fastest: blankAnswer(),
      k: blankAnswer(), dndt: blankAnswer(), after: blankAnswer(), which: blankAnswer(), flood: blankAnswer(), hold: blankAnswer()};
    cer = {picks: {}, result: null};
    note = null;
  }
  let layout = [];
  function useSeed(value) {
    seed = value;
    run = model.generate(seed);
    layout = model.frondLayout(run);
    clearWork();
    const url = new URL(location.href);
    url.searchParams.set("seed", String(seed));
    history.replaceState(null, "", url.href);
  }
  const ok = a => !!(a && a.result && a.result.ok);
  const PART_KEYS = {1: ["shape", "rate", "line"], 2: ["cap", "sugar", "fastest"], 3: ["k", "dndt", "after"], 4: ["which", "flood", "hold"]};
  const partDone = n => n === 5 ? !!(cer.result && cer.result.all) : PART_KEYS[n].every(k => ok(checks[k]));

  // ---- Run bar ----
  function busy() { return !!(growing || wintering); }
  function anyWork() { return day > 0 || hour > 0 || year > 0 || winter || Object.values(checks).some(a => a.value) || Object.keys(cer.picks).length > 0; }
  function drawBar() {
    const bar = $("runbar");
    bar.replaceChildren();
    const info = el("div", {class: "zsa-pop-barinfo"}, bar);
    el("p", {class: "zsa-pop-barlabel"}, info, t("Run number {n}", {n: seed}));
    el("p", {class: "zsa-pop-barmeta"}, info, t("Every run has its own pond, flasks and islands."));
    const side = el("div", {class: "zsa-pop-barside"}, bar);
    if (confirmNew) {
      el("p", {class: "zsa-pop-confirm", id: "zsa-pop-confirm"}, side, t("A new run gives a new pond, new flasks and new islands, and clears your results and answers. Start a new run?"));
      button(t("Yes, new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "new-yes", "aria-describedby": "zsa-pop-confirm"}, side, startNew);
      button(t("Keep this run"), null, {"data-zsa-key": "new-no"}, side, () => { confirmNew = false; drawBar(); focusKey("new"); });
    } else {
      button(t("Slow motion"), "slow", {class: "zsa-btn zsa-pop-slow", "aria-pressed": slow ? "true" : "false", "data-zsa-key": "slow"}, side, () => {
        slow = !slow; drawBar(); focusKey("slow");
        announce(slow ? t("Slow motion is on: the pond, the flasks and the islands change at one fifth of their speed.") : t("Slow motion is off."));
      });
      button(t("Try a new run"), "refresh", {"data-zsa-key": "new"}, side, () => {
        if (!anyWork()) { startNew(); return; }
        confirmNew = true; drawBar(); focusKey("new-yes");
      });
    }
  }
  function startNew() {
    confirmNew = false;
    useSeed(kit.freshSeed());
    render();
    announce(t("New run. The pond, the flasks and the islands are new, and your results and answers are cleared."));
    $("task-title").focus();
  }
  const pace = () => slow ? 0.2 : 1;

  // ---- Progress track: five parts, each a button ----
  const PARTS = {1: w("Duckweed"), 2: w("Yeast"), 3: w("Island deer"), 4: w("Crowding"), 5: w("Explain it")};
  function drawTrack() {
    const list = $("track");
    list.replaceChildren();
    [1, 2, 3, 4, 5].forEach(n => {
      const li = el("li", {class: "zsa-pop-trackitem"}, list);
      const b = el("button", {type: "button", class: "zsa-pop-trackstep", "aria-current": n === part ? "step" : null, "data-zsa-key": "part:" + n}, li);
      el("span", {class: "zsa-pop-tracknum", "aria-hidden": "true"}, b, String(n));
      el("span", {}, b, t(PARTS[n]));
      if (partDone(n)) { const mark = el("span", {class: "zsa-pop-trackdone", "aria-hidden": "true"}, b); icon("check", mark); el("span", {class: "zsa-sr-only"}, b, " " + t("(done)")); }
      b.addEventListener("click", () => goPart(n, "part:" + n));
    });
  }
  function goPart(n, key) {
    if (busy()) finishAll();
    part = n;
    note = null;
    render();
    if (!focusKey(key)) $("task-title").focus();
    announce(t("Part {n} of 5", {n}) + ": " + t(PARTS[n]) + ".");
  }

  // ---- Animation ----
  // One loop moves whatever the scene on the page has. The scene keeps its moving parts in `anim`; drawing a new scene
  // replaces them. A scene with nothing left to move sleeps.
  let anim = null, rafId = 0, last = 0;
  function loop(now) {
    rafId = 0;
    if (!anim || !anim.node.isConnected) { anim = null; return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    const more = anim.step(dt);
    if (rafId || more === false) return;
    rafId = requestAnimationFrame(loop);
  }
  function startLoop() { if (!rafId && anim && !reduced()) { last = 0; rafId = requestAnimationFrame(loop); } }
  function gradient(defs, id, stops, x2, y2) {
    const g = svg("linearGradient", {id, x1: 0, y1: 0, x2: x2 || 0, y2: y2 === undefined ? 1 : y2}, defs);
    stops.forEach(([o, c, a]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": a === undefined ? 1 : a}, g));
  }
  function radial(defs, id, stops) {
    const g = svg("radialGradient", {id, cx: "50%", cy: "45%", r: "60%"}, defs);
    stops.forEach(([o, c, a]) => svg("stop", {offset: o, "stop-color": c, "stop-opacity": a === undefined ? 1 : a}, g));
  }
  const label = (pic, x, y, text, attrs) => svg("text", Object.assign({x, y, class: "zsa-pop-svgtiny", fill: "#1f2937", "aria-hidden": "true"}, attrs || {}), pic, text);
  // A caption wrapped to lines of at most `max` characters (the scene's words grow on a phone, so keep lines short).
  function caption(pic, x, y, text, attrs, max) {
    const words = String(text).split(" "), rows = [];
    words.forEach(word => {
      const lastRow = rows.length - 1;
      if (lastRow >= 0 && (rows[lastRow] + " " + word).length <= (max || 24)) rows[lastRow] += " " + word; else rows.push(word);
    });
    const node = label(pic, x, y, "", Object.assign({"text-anchor": "middle"}, attrs || {}));
    rows.forEach((row, i) => svg("tspan", {x, dy: i ? "1.2em" : "0"}, node, row));
    return node;
  }
  // A display with a label above a value.
  function lcd(pic, x, y, wd, title, value) {
    svg("rect", {x, y, width: wd, height: 62, rx: 10, fill: "#0f172a", stroke: "#334155", "stroke-width": 1.5}, pic);
    svg("text", {x: x + 12, y: y + 22, class: "zsa-pop-svgtitle", fill: "#cbd5e1", "aria-hidden": "true"}, pic, title);
    return svg("text", {x: x + wd - 12, y: y + 52, "text-anchor": "end", class: "zsa-pop-lcd", fill: "#86efac", "aria-hidden": "true"}, pic, value);
  }
  const phone = window.matchMedia("screen and (max-width:640px)");
  function sceneSvg(box, prefix, title) {
    const pic = svg("svg", {viewBox: "0 0 760 470", class: "zsa-pop-scene", role: "img", "aria-labelledby": prefix + "-title"}, box);
    svg("title", {id: prefix + "-title"}, pic, title);
    return {pic, defs: svg("defs", {}, pic)};
  }
  // Seeded positions for icons inside an ellipse, so a scene draws the same way every time.
  function scatter(salt, count, cx, cy, rx, ry) {
    const rand = model.random((seed ^ salt) >>> 0), out = [];
    while (out.length < count) {
      const x = rand() * 2 - 1, y = rand() * 2 - 1;
      if (x * x + y * y <= 1) out.push({x: cx + x * rx, y: cy + y * ry, r: rand()});
    }
    return out;
  }

  // ---- Bench 1: the duckweed pond ----
  // Drawn 760 by 470. The pond (an ellipse on grass) on the left, two displays and a sky with the sun on the right,
  // and a close-up of a frond budding. Growing plays a day in 0.9 s: the fronds born that day grow in beside their
  // parents.
  const POND = {cx: 292, cy: 240, rx: 270, ry: 205};
  function pondTitle() {
    const c = run.pond.counts;
    return t("A pond seen from above, with duckweed fronds floating in clumps.") + " " +
      (day === 0 ? t("Day 0: {n} fronds.", {n: c[0]}) : t("Day {d}: {n} fronds, up from {n0} on day 0.", {d: day, n: c[day], n0: c[0]}));
  }
  function drawPondScene(box) {
    const {pic, defs} = sceneSvg(box, "zsa-pop-scene", pondTitle());
    gradient(defs, "zsa-pop-grass", [[0, "#3f6212"], [1, "#1a2e05"]]);
    radial(defs, "zsa-pop-water", [[0, "#0e7490"], [0.75, "#155e75"], [1, "#083344"]]);
    radial(defs, "zsa-pop-frond", [[0, "#bef264"], [0.7, "#65a30d"], [1, "#3f6212"]]);
    gradient(defs, "zsa-pop-sky", [[0, "#0c4a6e"], [1, "#7dd3fc"]]);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#zsa-pop-grass)"}, pic);
    // Grass tufts and stones around the pond
    scatter(7, 40, 292, 240, 300, 230).forEach(p => {
      if (Math.pow((p.x - POND.cx) / (POND.rx + 8), 2) + Math.pow((p.y - POND.cy) / (POND.ry + 8), 2) < 1) return;
      svg("path", {d: `M${p.x} ${p.y}l-3 -9M${p.x} ${p.y}l1 -11M${p.x} ${p.y}l4 -8`, stroke: "#84cc16", "stroke-width": 1.6, "stroke-linecap": "round"}, pic);
    });
    svg("ellipse", {cx: POND.cx, cy: POND.cy, rx: POND.rx + 9, ry: POND.ry + 9, fill: "#78716c"}, pic);
    svg("ellipse", {cx: POND.cx, cy: POND.cy, rx: POND.rx, ry: POND.ry, fill: "url(#zsa-pop-water)"}, pic);
    [0.35, 0.6, 0.85].forEach(k => svg("ellipse", {cx: POND.cx - 40, cy: POND.cy - 30, rx: POND.rx * k * 0.5, ry: POND.ry * k * 0.35, fill: "none", stroke: "#67e8f9", "stroke-width": 1, opacity: 0.18}, pic));
    // Cattails at the edge
    [[60, 120], [82, 108], [520, 380], [540, 395]].forEach(([x, y]) => {
      svg("path", {d: `M${x} ${y + 40}Q${x - 2} ${y + 10} ${x} ${y - 10}`, stroke: "#4d7c0f", "stroke-width": 3, fill: "none"}, pic);
      svg("rect", {x: x - 4, y: y - 10, width: 8, height: 24, rx: 4, fill: "#78350f"}, pic);
    });
    // The fronds: each one an oval leaf; those not born yet start hidden.
    const g = svg("g", {}, pic), fronds = [];
    layout.forEach(f => {
      if (f.day > (growing ? growing.target : day)) return;
      const x = POND.cx + f.x * POND.rx, y = POND.cy + f.y * POND.ry, s = f.size;
      const node = svg("g", {transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${f.angle}) scale(${f.day <= day ? s : 0})`}, g);
      svg("ellipse", {cx: 0, cy: 0, rx: 8, ry: 5.6, fill: "url(#zsa-pop-frond)", stroke: "#1a2e05", "stroke-width": 0.8}, node);
      svg("path", {d: "M-5 0H4", stroke: "#3f6212", "stroke-width": 0.7, opacity: 0.7}, node);
      fronds.push({node, f, x, y});
    });
    // The side panel: sky with the sun, the day and the count, and a close-up of a frond budding.
    svg("rect", {x: 586, y: 14, width: 160, height: 96, rx: 12, fill: "url(#zsa-pop-sky)", stroke: "#e0f2fe", "stroke-width": 1.5}, pic);
    svg("path", {d: "M600 98Q666 20 732 98", fill: "none", stroke: "#fef9c3", "stroke-width": 1.2, "stroke-dasharray": "3 4", opacity: 0.8}, pic);
    const sun = svg("circle", {cx: 600, cy: 98, r: 11, fill: "#fde047", stroke: "#fef08a", "stroke-width": 4, "stroke-opacity": 0.5}, pic);
    const dayText = lcd(pic, 586, 122, 160, t("Day"), String(day));
    const countText = lcd(pic, 586, 196, 160, t("Fronds"), String(run.pond.counts[day]));
    // On a phone the caption is larger, so the close-up sits a little higher to leave room for three lines.
    const lift = phone.matches ? 14 : 0;
    svg("circle", {cx: 666, cy: 342 - lift, r: 62, fill: "#155e75", stroke: "#e2e8f0", "stroke-width": 3}, pic);
    const close = svg("g", {transform: `translate(666 ${340 - lift})`}, pic);
    svg("ellipse", {cx: -10, cy: 0, rx: 30, ry: 20, fill: "url(#zsa-pop-frond)", stroke: "#1a2e05", "stroke-width": 1.5}, close);
    svg("ellipse", {cx: 26, cy: 10, rx: 16, ry: 11, fill: "url(#zsa-pop-frond)", stroke: "#1a2e05", "stroke-width": 1.2, transform: "rotate(25 26 10)"}, close);
    svg("path", {d: "M-10 18q2 16 -4 28M24 20q3 12 0 22", stroke: "#e2e8f0", "stroke-width": 1.2, fill: "none", opacity: 0.8}, close);
    caption(pic, 666, 428 - lift, t("Close-up: a frond buds a new frond"), {fill: "#ecfccb"}, 20);
    function place(tau) {
      fronds.forEach(fr => {
        const k = Math.max(0, Math.min(1, tau - (fr.f.day - 1)));
        const s = fr.f.day <= Math.floor(tau) ? fr.f.size : fr.f.size * k;
        fr.node.setAttribute("transform", `translate(${fr.x.toFixed(1)} ${fr.y.toFixed(1)}) rotate(${fr.f.angle}) scale(${s.toFixed(3)})`);
      });
      const d = Math.min(model.DAYS, Math.floor(tau + 1e-9)), ph = tau - Math.floor(tau);
      dayText.textContent = String(d);
      countText.textContent = String(run.pond.counts[d]);
      sun.setAttribute("cx", (600 + ph * 132).toFixed(1));
      sun.setAttribute("cy", (98 - Math.sin(ph * Math.PI) * 74).toFixed(1));
    }
    if (growing && growing.which === 1) {
      anim = {node: pic, step(dt) {
        growing.tau = Math.min(growing.target, growing.tau + dt * pace() / 0.9);
        place(growing.tau);
        if (growing.tau >= growing.target) { finishGrowing(); return false; }
        return true;
      }};
      place(growing.tau);
      startLoop();
    }
  }
  function startGrowing(which, target) {
    if (busy()) return;
    const from = which === 1 ? day : which === 2 ? hour : year;
    if (target <= from) return;
    growing = {which, target, tau: from};
    note = null;
    if (reduced()) { finishGrowing(); return; }
    drawBench(); drawTask();
    announce(which === 1 ? t("Growing to day {d}.", {d: target}) : which === 2 ? t("Growing to hour {h}.", {h: target}) : t("Running to year {y}.", {y: target}));
  }
  function finishGrowing(quiet) {
    if (!growing) return;
    const g = growing;
    growing = null;
    if (g.which === 1) day = g.target; else if (g.which === 2) hour = g.target; else year = g.target;
    if (quiet) return;
    drawBench(); drawTask(); drawTrack();
    if (g.which === 1) announce(t("Day {d}: {n} fronds.", {d: day, n: run.pond.counts[day]}));
    else if (g.which === 2) announce(t("Hour {h}: 1% sugar {a} and 2% sugar {b} million cells per mL.", {h: hour, a: g2(sample("low", hour).n), b: g2(sample("high", hour).n)}));
    else announce(t("Year {y}: {n} deer.", {y: year, n: run.island.herd[year]}));
  }
  function pondControls(parent) {
    const box = el("div", {class: "zsa-pop-controls"}, parent);
    const row = el("div", {class: "zsa-pop-row"}, box);
    const full = day >= model.DAYS;
    runButton(t("Grow 1 day"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "grow1", disabled: full || busy() ? true : null}, row, () => startGrowing(1, day + 1));
    runButton(t("Grow to day 12"), "forward", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "grow12", disabled: full || busy() ? true : null}, row, () => startGrowing(1, model.DAYS));
  }
  function pondReadout(parent) {
    const box = el("div", {class: "zsa-pop-readouts"}, parent);
    const c = run.pond.counts;
    el("p", {class: "zsa-pop-readout", id: "zsa-pop-read-pond"}, box, day === 0 ? t("Day 0: {n} fronds.", {n: c[0]})
      : t("Day {d}: {n} fronds. Yesterday there were {p}, so {g} new fronds grew in one day.", {d: day, n: c[day], p: c[day - 1], g: c[day] - c[day - 1]}));
  }
  function pondTable(parent) {
    const wrap = el("div", {class: "zsa-pop-tablewrap", tabindex: "0", role: "region", "aria-labelledby": "zsa-pop-cap-pond"}, parent);
    const table = el("table", {class: "zsa-pop-table"}, wrap);
    el("caption", {id: "zsa-pop-cap-pond"}, table, t("Duckweed fronds counted each day"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Day"), t("Fronds (N)"), t("New fronds by the next day")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table), c = run.pond.counts;
    for (let d = 0; d <= model.DAYS; d++) {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(d));
      el("td", {class: "zsa-pop-num"}, row, d <= day ? String(c[d]) : "?");
      el("td", {class: "zsa-pop-num"}, row, d < day ? String(c[d + 1] - c[d]) : d === model.DAYS ? "" : "?");
    }
  }

  // ---- Graphs ----
  // A frame with axes and gridlines. o: {W, H, L, B, xMax, yMax, xTicks, yTicks, xLabel, yLabel, title}.
  function frame(box, id, o) {
    // On a phone the graph is drawn at about half size, so its numbers are larger and it leaves more room for them.
    const small = phone.matches, W = o.W || 560, H = (o.H || 320) + (small ? 40 : 0), B = small ? 64 : 48, R = small ? 26 : 20, TOP = 16;
    // A long name for the upright axis goes on two lines there, broken before its units.
    const cut = small && o.yLabel.length > 24 ? o.yLabel.indexOf(" (") : -1, names = cut > 0 ? [o.yLabel.slice(0, cut), o.yLabel.slice(cut + 1)] : [o.yLabel];
    const L = (o.L || 70) + (small ? names.length > 1 ? 32 : 20 : 0);
    const yMin = o.yMin || 0;
    const X = v => L + v / o.xMax * (W - L - R), Y = v => H - B - (v - yMin) / (o.yMax - yMin) * (H - B - TOP);
    const pic = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "zsa-pop-plot", role: "img", "aria-labelledby": id + "-title"}, box);
    svg("title", {id: id + "-title"}, pic, o.title);
    svg("rect", {x: 0, y: 0, width: W, height: H, fill: "#ffffff"}, pic);
    o.yTicks.forEach(v => {
      svg("path", {d: `M${L} ${Y(v)}H${W - R}`, stroke: "#e2e8f0"}, pic);
      svg("text", {x: L - 8, y: Y(v) + (small ? 8 : 5), "text-anchor": "end", class: "zsa-pop-axis", "aria-hidden": "true"}, pic, String(v));
    });
    o.xTicks.forEach(v => svg("text", {x: X(v), y: H - B + (small ? 26 : 22), "text-anchor": "middle", class: "zsa-pop-axis", "aria-hidden": "true"}, pic, String(v)));
    // With negative values (a sample lower than the one before it), a darker line marks zero.
    if (yMin < 0) svg("path", {d: `M${L} ${Y(0)}H${W - R}`, stroke: "#64748b", "stroke-width": 1.5}, pic);
    svg("path", {d: `M${L} ${TOP}V${H - B}H${W - R}`, stroke: "#334155", "stroke-width": 2, fill: "none"}, pic);
    svg("text", {x: (L + W - R) / 2, y: H - 8, "text-anchor": "middle", class: "zsa-pop-axislabel", "aria-hidden": "true"}, pic, o.xLabel);
    names.forEach((name, i) => {
      const x = small ? 21 + i * 24 : 16, y = (TOP + H - B) / 2;
      svg("text", {x, y, "text-anchor": "middle", class: "zsa-pop-axislabel", transform: `rotate(-90 ${x} ${y})`, "aria-hidden": "true"}, pic, name);
    });
    return {pic, X, Y, W, H, L, B, R, TOP};
  }
  // Marker shapes, so a series is never told apart by color alone.
  function marker(pic, shape, x, y, color) {
    const a = {fill: color, stroke: "#ffffff", "stroke-width": 1.8};
    if (shape === "square") return svg("rect", Object.assign({x: x - 5, y: y - 5, width: 10, height: 10}, a), pic);
    if (shape === "triangle") return svg("path", Object.assign({d: `M${x} ${y - 7}L${x + 6.5} ${y + 5}L${x - 6.5} ${y + 5}Z`}, a), pic);
    if (shape === "diamond") return svg("path", Object.assign({d: `M${x} ${y - 7}L${x + 7} ${y}L${x} ${y + 7}L${x - 7} ${y}Z`}, a), pic);
    return svg("circle", Object.assign({cx: x, cy: y, r: 5.5}, a), pic);
  }
  function polyline(pic, pts, color, dash) {
    if (pts.length < 2) return;
    svg("path", {d: pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(""), stroke: color, "stroke-width": 2.2, fill: "none", "stroke-dasharray": dash || null}, pic);
  }
  function legendList(box, items) {
    const list = el("ul", {class: "zsa-pop-legendlist", "aria-hidden": "true"}, box);
    items.forEach(([shape, color, text]) => {
      const li = el("li", {}, list);
      const s = svg("svg", {viewBox: "0 0 20 20", width: 20, height: 20}, li);
      marker(s, shape, 10, 10, color);
      el("span", {}, li, text);
    });
  }
  function axisToggle(box, id, current, options, onPick) {
    const g1 = el("div", {class: "zsa-pop-toggle", role: "group", "aria-labelledby": "zsa-pop-" + id + "label"}, box);
    el("p", {class: "zsa-pop-legend", id: "zsa-pop-" + id + "label"}, g1, t("Graph"));
    options.forEach(([v, text]) => button(text, null, {"aria-pressed": current === v ? "true" : "false", class: "zsa-btn zsa-pop-togglebtn", "data-zsa-key": id + ":" + v}, g1, () => onPick(v, id + ":" + v)));
  }
  const nice = (max, steps) => { const raw = max / steps, p = Math.pow(10, Math.floor(Math.log10(raw))), m = [1, 2, 2.5, 5, 10].find(k => k * p >= raw); return m * p; };
  const ticks = (max, step) => { const out = []; for (let v = 0; v <= max + 1e-9; v += step) out.push(Math.round(v * 100) / 100); return out; };

  function pondGraph(parent) {
    const box = el("section", {class: "zsa-pop-graph", "aria-labelledby": "zsa-pop-graph-title"}, parent);
    el("h3", {id: "zsa-pop-graph-title"}, box, pondAxis === "time" ? t("Graph: fronds against day") : t("Graph: new fronds per day against fronds"));
    axisToggle(box, "paxis", pondAxis, [["time", t("Fronds against day")], ["gain", t("New fronds per day against fronds")]], (v, k) => {
      pondAxis = v; drawBench(k); announce(v === "time" ? t("Fronds against day.") : t("New fronds per day against fronds."));
    });
    const c = run.pond.counts, gains = model.gains(c).filter(g => g.day < day);
    let desc;
    if (pondAxis === "time") {
      const yStep = nice(c[model.DAYS], 5), yMax = Math.ceil(c[model.DAYS] / yStep) * yStep;
      desc = day === 0 ? t("No points yet. Grow the duckweed to plot the counts.") : t("The count rises faster each day: the points curve upward into a J shape.");
      const f = frame(box, "zsa-pop-pplot", {xMax: model.DAYS, yMax, xTicks: ticks(12, 2), yTicks: ticks(yMax, yStep), xLabel: t("Day"), yLabel: t("Fronds (N)"), title: desc});
      const pts = c.slice(0, day + 1).map((n, d) => [f.X(d), f.Y(n)]);
      polyline(f.pic, pts, "#4d7c0f");
      pts.forEach(p => marker(f.pic, "circle", p[0], p[1], "#4d7c0f"));
    } else {
      const xMax = Math.ceil(c[model.DAYS - 1] / nice(c[model.DAYS - 1], 5)) * nice(c[model.DAYS - 1], 5);
      const gMax = Math.max(...model.gains(c).map(g => g.gain)), yStep = nice(gMax, 5), yMax = Math.ceil(gMax / yStep) * yStep;
      desc = gains.length < 2 ? t("Grow the duckweed for at least 2 days to plot new fronds per day.")
        : t("New fronds per day rise in a straight line with the number of fronds. The dashed line through 0 has a slope of about {r} per day.", {r: model.f2(run.pond.r)});
      const f = frame(box, "zsa-pop-pplot", {xMax, yMax, xTicks: ticks(xMax, xMax / 5), yTicks: ticks(yMax, yStep), xLabel: t("Fronds (N)"), yLabel: t("New fronds per day"), title: desc});
      // The reference line keeps its slope r: where it would leave the top of the graph, it stops there.
      const xEnd = Math.min(xMax, yMax / run.pond.r);
      if (gains.length >= 2) svg("path", {d: `M${f.X(0)} ${f.Y(0)}L${f.X(xEnd)} ${f.Y(run.pond.r * xEnd)}`, stroke: "#4d7c0f", "stroke-width": 2, "stroke-dasharray": "8 5"}, f.pic);
      gains.forEach(g => marker(f.pic, "circle", f.X(g.n), f.Y(g.gain), "#4d7c0f"));
    }
    el("p", {class: "zsa-pop-small", id: "zsa-pop-plot-note"}, box, desc);
  }

  // ---- Bench 2: the yeast flasks ----
  // Drawn 760 by 470. Two flasks on a shaker on the left, a timer, and a microscope view of the latest sample on the
  // right. Growing plays 2 hours in 1.2 s: the broth turns cloudier as the yeast grows, and bubbles of carbon dioxide
  // rise faster while it grows fast.
  const sample = (s, h) => run.yeast.samples[s][h / model.STEP_H];
  function yeastTitle() {
    if (hour === 0) return t("Two flasks of broth on a shaker, 1% sugar and 2% sugar, each with {n} million yeast cells per mL. A microscope shows a drop on a hemocytometer.", {n: model.YEAST_N0});
    return t("Hour {h}: the 1% sugar flask has {a} and the 2% sugar flask {b} million cells per mL. The broth is cloudier where there are more cells.", {h: hour, a: g2(sample("low", hour).n), b: g2(sample("high", hour).n)});
  }
  const FLASKS = {low: 120, high: 300};
  function drawYeastScene(box) {
    const {pic, defs} = sceneSvg(box, "zsa-pop-scene", yeastTitle());
    gradient(defs, "zsa-pop-wall", [[0, "#1e293b"], [1, "#334155"]]);
    gradient(defs, "zsa-pop-bench", [[0, "#a16207"], [1, "#713f12"]]);
    gradient(defs, "zsa-pop-glass", [[0, "#f8fafc", 0.35], [1, "#cbd5e1", 0.15]], 1, 0);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#zsa-pop-wall)"}, pic);
    svg("rect", {x: 0, y: 392, width: 760, height: 78, fill: "url(#zsa-pop-bench)"}, pic);
    // The shaker
    svg("rect", {x: 36, y: 352, width: 380, height: 44, rx: 8, fill: "#475569", stroke: "#94a3b8", "stroke-width": 1.5}, pic);
    svg("rect", {x: 48, y: 342, width: 356, height: 12, rx: 4, fill: "#64748b"}, pic);
    label(pic, 60, 380, t("Shaker, 30 °C"), {fill: "#e2e8f0"});
    svg("circle", {cx: 396, cy: 374, r: 5, fill: "#4ade80"}, pic);
    const cap = Math.max(...model.SUGARS.map(s => run.yeast.K[s])) * 1.05;
    const flaskParts = {};
    model.SUGARS.forEach(s => {
      const cx = FLASKS[s], neckTop = 120, neckBot = 190, base = 340, half = 92;
      const body = `M${cx - 18} ${neckTop}V${neckBot}L${cx - half} ${base - 10}Q${cx - half - 4} ${base} ${cx - half + 12} ${base}H${cx + half - 12}Q${cx + half + 4} ${base} ${cx + half} ${base - 10}L${cx + 18} ${neckBot}V${neckTop}Z`;
      const clip = svg("clipPath", {id: "zsa-pop-clip-" + s}, defs);
      svg("path", {d: body}, clip);
      const lg = svg("g", {"clip-path": `url(#zsa-pop-clip-${s})`}, pic);
      svg("rect", {x: cx - half - 10, y: 236, width: 2 * half + 20, height: 110, fill: "#fcd34d", opacity: 0.75}, lg);
      const cloud = svg("rect", {x: cx - half - 10, y: 236, width: 2 * half + 20, height: 110, fill: "#fffbeb", opacity: 0}, lg);
      svg("path", {d: `M${cx - half} 236H${cx + half}`, stroke: "#fef3c7", "stroke-width": 2, opacity: 0.8}, lg);
      const bubbles = [];
      for (let k = 0; k < 10; k++) bubbles.push({node: svg("circle", {cx: cx - 50 + (k * 37) % 100, cy: 330, r: 2 + k % 3, fill: "none", stroke: "#fffbeb", "stroke-width": 1.2, opacity: 0}, lg), k});
      svg("path", {d: body, fill: "url(#zsa-pop-glass)", stroke: "#e2e8f0", "stroke-width": 3}, pic);
      svg("rect", {x: cx - 24, y: 104, width: 48, height: 22, rx: 5, fill: "#cbd5e1", stroke: "#f1f5f9", "stroke-width": 1.5}, pic);
      svg("rect", {x: cx - 46, y: 268, width: 92, height: 30, rx: 6, fill: "#ffffff", stroke: "#0f172a", "stroke-width": 1.2}, pic);
      label(pic, cx, 289, t(SUGAR_NAMES[s]), {"text-anchor": "middle", class: "zsa-pop-svgsmall", fill: "#0f172a"});
      if (view === s) svg("path", {d: `M${cx - 10} 92L${cx} 102L${cx + 10} 92`, stroke: "#5eead4", "stroke-width": 3, fill: "none"}, pic);
      flaskParts[s] = {cloud, bubbles};
    });
    // The timer
    svg("circle", {cx: 500, cy: 86, r: 52, fill: "#f8fafc", stroke: "#94a3b8", "stroke-width": 3}, pic);
    for (let h = 0; h < 24; h += 2) {
      const a = h / 24 * Math.PI * 2 - Math.PI / 2;
      svg("path", {d: `M${500 + Math.cos(a) * 42} ${86 + Math.sin(a) * 42}L${500 + Math.cos(a) * 48} ${86 + Math.sin(a) * 48}`, stroke: "#334155", "stroke-width": h % 6 ? 1.5 : 3}, pic);
    }
    const hand = svg("path", {d: "M500 86L500 44", stroke: "#dc2626", "stroke-width": 3.5, "stroke-linecap": "round"}, pic);
    svg("circle", {cx: 500, cy: 86, r: 5, fill: "#0f172a"}, pic);
    const hourText = lcd(pic, 566, 56, 170, t("Hour"), String(hour));
    // The microscope view of the latest sample
    const s = sample(view, hour), mx = 612, my = 298, mr = 128;
    const mclip = svg("clipPath", {id: "zsa-pop-mclip"}, defs);
    svg("circle", {cx: mx, cy: my, r: mr}, mclip);
    svg("circle", {cx: mx, cy: my, r: mr + 8, fill: "#0f172a"}, pic);
    const mg = svg("g", {"clip-path": "url(#zsa-pop-mclip)"}, pic);
    svg("rect", {x: mx - mr, y: my - mr, width: 2 * mr, height: 2 * mr, fill: "#fefce8"}, mg);
    const sq = 74, x0 = mx - 1.5 * sq, y0 = my - 1.5 * sq;
    for (let i = 0; i <= 3; i++) {
      [-2, 0, 2].forEach(o => {
        svg("path", {d: `M${x0 - 20} ${y0 + i * sq + o}H${x0 + 3 * sq + 20}`, stroke: "#94a3b8", "stroke-width": 0.8}, mg);
        svg("path", {d: `M${x0 + i * sq + o} ${y0 - 20}V${y0 + 3 * sq + 20}`, stroke: "#94a3b8", "stroke-width": 0.8}, mg);
      });
    }
    // The 5 counted squares are the four corners and the middle of the 3 by 3 view.
    const counted = [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], avg = Math.round(s.cells / 5);
    const rand = model.random((seed ^ (hour * 97 + (view === "high" ? 5 : 1))) >>> 0);
    const cellR = avg > 40 ? 3.2 : avg > 20 ? 4 : 4.8;
    for (let gx = 0; gx < 3; gx++) for (let gy = 0; gy < 3; gy++) {
      const k = counted.findIndex(c => c[0] === gx && c[1] === gy), n = k >= 0 ? s.squares[k] : avg;
      for (let j = 0; j < n; j++) {
        const cx = x0 + gx * sq + 5 + rand() * (sq - 10), cy = y0 + gy * sq + 5 + rand() * (sq - 10), rot = Math.round(rand() * 180);
        svg("ellipse", {cx: cx.toFixed(1), cy: cy.toFixed(1), rx: cellR, ry: cellR * 0.8, fill: "#fde68a", stroke: "#92400e", "stroke-width": 0.9, transform: `rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})`}, mg);
        if (rand() < 0.22) svg("circle", {cx: (cx + cellR).toFixed(1), cy: (cy - cellR * 0.5).toFixed(1), r: cellR * 0.45, fill: "#fde68a", stroke: "#92400e", "stroke-width": 0.8}, mg);
      }
      if (k >= 0) {
        svg("rect", {x: x0 + gx * sq + 1.5, y: y0 + gy * sq + 1.5, width: sq - 3, height: sq - 3, fill: "none", stroke: "#0f766e", "stroke-width": 3}, mg);
        // The count sits in the square's corner nearest the middle of the view, so the round edge never hides it.
        const tx = gx === 0 ? x0 + sq - 30 : x0 + gx * sq + 4, ty = gy === 0 ? y0 + sq - 22 : y0 + gy * sq + 4;
        svg("rect", {x: tx, y: ty, width: 26, height: 18, rx: 4, fill: "#0f766e"}, mg);
        label(mg, tx + 13, ty + 14, String(s.squares[k]), {"text-anchor": "middle", fill: "#ffffff"});
      }
    }
    svg("circle", {cx: mx, cy: my, r: mr, fill: "none", stroke: "#cbd5e1", "stroke-width": 3}, pic);
    label(pic, mx, my - mr - 14, t("{flask}, hour {h}: 1 in {d} dilution", {flask: t(SUGAR_NAMES[view]), h: hour, d: s.dil}), {"text-anchor": "middle", fill: "#e2e8f0"});
    function place(tau) {
      const a = tau / 24 * Math.PI * 2;
      hand.setAttribute("d", `M500 86L${(500 + Math.sin(a) * 42).toFixed(1)} ${(86 - Math.cos(a) * 42).toFixed(1)}`);
      hourText.textContent = String(Math.floor(tau + 1e-9));
      model.SUGARS.forEach(sg => {
        const n = model.logistic(run.yeast.K[sg], run.yeast.r, model.YEAST_N0, tau), speed = run.yeast.r * n * (1 - n / run.yeast.K[sg]);
        flaskParts[sg].cloud.setAttribute("opacity", (0.85 * n / cap).toFixed(3));
        flaskParts[sg].bubbles.forEach(b => {
          const ph = (tau * 1.7 + b.k * 0.131) % 1;
          b.node.setAttribute("cy", (330 - ph * 90).toFixed(1));
          b.node.setAttribute("opacity", (Math.min(1, speed / 25) * (1 - ph)).toFixed(2));
        });
      });
    }
    place(growing && growing.which === 2 ? growing.tau : hour);
    if (growing && growing.which === 2) {
      anim = {node: pic, step(dt) {
        growing.tau = Math.min(growing.target, growing.tau + dt * pace() * model.STEP_H / 1.2);
        place(growing.tau);
        if (growing.tau >= growing.target) { finishGrowing(); return false; }
        return true;
      }};
      startLoop();
    }
  }
  function yeastControls(parent) {
    const box = el("div", {class: "zsa-pop-controls"}, parent);
    const g1 = el("div", {class: "zsa-pop-toggle", role: "group", "aria-labelledby": "zsa-pop-viewlabel"}, box);
    el("p", {class: "zsa-pop-legend", id: "zsa-pop-viewlabel"}, g1, t("Microscope view"));
    model.SUGARS.forEach(s => button(t(SUGAR_NAMES[s]), null, {"aria-pressed": view === s ? "true" : "false", class: "zsa-btn zsa-pop-togglebtn", "data-zsa-key": "view:" + s,
      disabled: busy() ? true : null}, g1, () => { view = s; drawBench("view:" + s); announce(t("The microscope shows the {flask} flask.", {flask: t(SUGAR_NAMES[s])})); }));
    const row = el("div", {class: "zsa-pop-row"}, box);
    const full = hour >= model.HOURS;
    runButton(t("Grow 2 hours"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "grow2", disabled: full || busy() ? true : null}, row, () => startGrowing(2, hour + model.STEP_H));
    runButton(t("Grow to 24 hours"), "forward", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "grow24", disabled: full || busy() ? true : null}, row, () => startGrowing(2, model.HOURS));
  }
  function yeastReadout(parent) {
    const box = el("div", {class: "zsa-pop-readouts"}, parent), s = sample(view, hour);
    el("p", {class: "zsa-pop-readout", id: "zsa-pop-read-yeast"}, box, t("{flask}, hour {h}: {c} cells in the 5 squares, diluted 1 in {d}. ({c} ÷ 5) × {d} × 0.25 = {n} million cells per mL.",
      {flask: t(SUGAR_NAMES[view]), h: hour, c: s.cells, d: s.dil, n: g2(s.n)}));
  }
  function yeastTable(parent) {
    const wrap = el("div", {class: "zsa-pop-tablewrap", tabindex: "0", role: "region", "aria-labelledby": "zsa-pop-cap-yeast"}, parent);
    const table = el("table", {class: "zsa-pop-table"}, wrap);
    el("caption", {id: "zsa-pop-cap-yeast"}, table, t("Yeast counts (millions of cells per mL)"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Hour"), t("1% sugar: cells in 5 squares"), t("1% sugar (millions per mL)"), t("2% sugar: cells in 5 squares"), t("2% sugar (millions per mL)")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    for (let h = 0; h <= model.HOURS; h += model.STEP_H) {
      const row = el("tr", {}, body);
      el("th", {scope: "row"}, row, String(h));
      model.SUGARS.forEach(s => {
        const x = sample(s, h), seen = h <= hour;
        el("td", {class: "zsa-pop-num"}, row, seen ? t("{c} (1 in {d})", {c: x.cells, d: x.dil}) : "?");
        el("td", {class: "zsa-pop-num"}, row, seen ? g2(x.n) : "?");
      });
    }
    el("p", {class: "zsa-pop-small zsa-pop-tablenote"}, wrap, t("Millions of cells per mL = (cells in 5 squares ÷ 5) × dilution × 0.25."));
  }
  const SHAPES = {low: "circle", high: "square"}, INKS = {low: "#b45309", high: "#7c3aed"};
  function yeastGraph(parent) {
    const box = el("section", {class: "zsa-pop-graph", "aria-labelledby": "zsa-pop-graph-title"}, parent);
    el("h3", {id: "zsa-pop-graph-title"}, box, yeastAxis === "time" ? t("Graph: yeast against time") : t("Graph: growth per hour against yeast"));
    axisToggle(box, "yaxis", yeastAxis, [["time", t("Yeast against time")], ["gain", t("Growth per hour against yeast")]], (v, k) => {
      yeastAxis = v; drawBench(k); announce(v === "time" ? t("Yeast against time.") : t("Growth per hour against yeast."));
    });
    const top = Math.max(...run.yeast.samples.high.map(x => x.n)), xStepN = nice(top, 5), nMax = Math.ceil(top / xStepN) * xStepN;
    let desc;
    if (yeastAxis === "time") {
      desc = hour === 0 ? t("No points yet. Grow the yeast to plot the counts.") : hour < model.HOURS ? t("Both flasks' counts rise slowly at first, then faster.")
        : t("Both curves are S-shaped: slow, then fast, then leveling off. The 2% sugar flask levels off about twice as high.");
      const f = frame(box, "zsa-pop-yplot", {xMax: 24, yMax: nMax, xTicks: ticks(24, 4), yTicks: ticks(nMax, xStepN), xLabel: t("Time (hours)"), yLabel: t("Yeast (millions per mL)"), title: desc});
      model.SUGARS.forEach(s => {
        const showK = s === "low" ? ok(checks.cap) : ok(checks.sugar);
        if (showK) {
          const K = s === "low" ? Number(model.capacitySteps(run).right) : 2 * Number(model.capacitySteps(run).right);
          svg("path", {d: `M${f.L} ${f.Y(K)}H${f.W - f.R}`, stroke: INKS[s], "stroke-width": 1.8, "stroke-dasharray": "7 5"}, f.pic);
          svg("text", {x: f.W - f.R - 4, y: f.Y(K) - 6, "text-anchor": "end", class: "zsa-pop-axis", fill: INKS[s], "aria-hidden": "true"}, f.pic, "K ≈ " + K);
        }
        const pts = run.yeast.samples[s].filter(x => x.h <= hour).map(x => [f.X(x.h), f.Y(x.n)]);
        polyline(f.pic, pts, INKS[s]);
        pts.forEach(p => marker(f.pic, SHAPES[s], p[0], p[1], INKS[s]));
      });
    } else {
      const all = model.SUGARS.flatMap(s => model.yeastGains(run.yeast.samples[s]).map(g => g.gain));
      const gMax = Math.max(...all), yStep = nice(gMax, 5), yMax = Math.ceil(gMax / yStep) * yStep;
      // A sample can count a little lower than the one before it; that growth is plotted below zero, as measured.
      const yMin = Math.min(0, Math.floor(Math.min(...all) / yStep) * yStep), yTicks = [];
      for (let v = yMin; v <= yMax + 1e-9; v += yStep) yTicks.push(Math.round(v * 1000) / 1000);
      desc = hour < 4 ? t("Grow the yeast for at least 4 hours to plot growth per hour.")
        : t("Growth per hour rises, peaks, then falls toward 0: an upside-down U. It peaks near half of each flask's final count.");
      const f = frame(box, "zsa-pop-yplot", {xMax: nMax, yMax, yMin, xTicks: ticks(nMax, xStepN), yTicks, xLabel: t("Yeast (millions per mL)"), yLabel: t("Growth (millions per mL per hour)"), title: desc});
      model.SUGARS.forEach(s => {
        const pts = model.yeastGains(run.yeast.samples[s]).filter(g => g.h2 <= hour).map(g => [f.X(g.n), f.Y(g.gain)]);
        polyline(f.pic, pts, INKS[s]);
        pts.forEach(p => marker(f.pic, SHAPES[s], p[0], p[1], INKS[s]));
      });
    }
    legendList(box, model.SUGARS.map(s => [SHAPES[s], INKS[s], t(SUGAR_NAMES[s])]));
    el("p", {class: "zsa-pop-small", id: "zsa-pop-plot-note"}, box, desc);
  }

  // ---- Bench 3: the island ----
  // Drawn 760 by 470. The island in the sea on the left (each deer drawn stands for 5 deer), the year and the herd on
  // two displays on the right, and a banner for a hard winter. Running plays a year in 0.5 s (0.25 s when running to
  // year 40); in a hard winter the island turns white with snow.
  const ISLE = {cx: 300, cy: 240, rx: 248, ry: 168};
  const islandPath = (cx, cy, rx, ry, wobble) => {
    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, r = 1 + wobble[k % wobble.length];
      pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
    }
    let d = `M${((pts[0][0] + pts[15][0]) / 2).toFixed(1)} ${((pts[0][1] + pts[15][1]) / 2).toFixed(1)}`;
    pts.forEach((p, i) => { const q = pts[(i + 1) % 16]; d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; });
    return d + "Z";
  };
  const WOBBLE = [0.04, -0.06, 0.08, 0.02, -0.04, 0.07, -0.08, 0.03, 0.06, -0.02, -0.07, 0.05, 0.01, -0.05, 0.08, -0.03];
  function deerIcon(parent, x, y, color) {
    const g = svg("g", {transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`}, parent);
    svg("ellipse", {cx: 0, cy: 0, rx: 5, ry: 3.2, fill: color || "#92400e", stroke: "#451a03", "stroke-width": 0.8}, g);
    svg("circle", {cx: 5.2, cy: -2.6, r: 2.1, fill: color || "#92400e", stroke: "#451a03", "stroke-width": 0.7}, g);
    svg("circle", {cx: -4.8, cy: -0.6, r: 1.1, fill: "#fef3c7"}, g);
    return g;
  }
  function islandTitle() {
    const h = run.island.herd;
    if (year === 0) return t("An island in the sea seen from above, with forest and meadow. {n} deer have just been released.", {n: h[0]});
    const ev = run.island.events[year];
    return t("Year {y}: {n} deer on the island.", {y: year, n: h[year]}) + (ev ? " " + t("A hard winter killed {p}% of the herd this year.", {p: ev}) : "");
  }
  function drawIslandScene(box) {
    const {pic, defs} = sceneSvg(box, "zsa-pop-scene", islandTitle());
    gradient(defs, "zsa-pop-sea", [[0, "#0c4a6e"], [1, "#0369a1"]]);
    radial(defs, "zsa-pop-land", [[0, "#84cc16"], [0.8, "#4d7c0f"], [1, "#365314"]]);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#zsa-pop-sea)"}, pic);
    for (let k = 0; k < 14; k++) svg("path", {d: `M${20 + (k * 131) % 700} ${30 + (k * 71) % 420}q8 -5 16 0t16 0`, stroke: "#7dd3fc", "stroke-width": 1.4, fill: "none", opacity: 0.5}, pic);
    const shape = islandPath(ISLE.cx, ISLE.cy, ISLE.rx, ISLE.ry, WOBBLE);
    svg("path", {d: shape, fill: "#fde68a", stroke: "#fef3c7", "stroke-width": 10, "stroke-opacity": 0.5}, pic);
    svg("path", {d: islandPath(ISLE.cx, ISLE.cy, ISLE.rx - 12, ISLE.ry - 12, WOBBLE), fill: "url(#zsa-pop-land)"}, pic);
    // Forests and a pond
    scatter(11, 26, ISLE.cx - 60, ISLE.cy - 50, ISLE.rx * 0.55, ISLE.ry * 0.45).forEach(p => svg("circle", {cx: p.x, cy: p.y, r: 9 + p.r * 9, fill: "#166534", opacity: 0.85}, pic));
    svg("ellipse", {cx: ISLE.cx + 110, cy: ISLE.cy + 50, rx: 34, ry: 20, fill: "#0891b2", stroke: "#a5f3fc", "stroke-width": 2}, pic);
    // The deer: one drawn for every 5 deer
    const most = Math.max(...run.island.herd), spots = scatter(23, Math.ceil(most / 5), ISLE.cx, ISLE.cy + 8, ISLE.rx * 0.8, ISLE.ry * 0.74);
    const herd = svg("g", {}, pic), icons = spots.map(p => deerIcon(herd, p.x, p.y));
    const snow = svg("path", {d: shape, fill: "#f8fafc", opacity: 0}, pic);
    const flakes = [];
    for (let k = 0; k < 34; k++) flakes.push({node: svg("circle", {cx: 40 + (k * 97) % 520, cy: 0, r: 2.4, fill: "#ffffff", opacity: 0}, pic), k});
    // Side panel
    const yearText = lcd(pic, 586, 24, 160, t("Year"), String(year));
    const herdText = lcd(pic, 586, 98, 160, t("Deer"), String(run.island.herd[year]));
    svg("rect", {x: 586, y: 176, width: 160, height: 92, rx: 12, fill: "#0f172a", stroke: "#334155"}, pic);
    const banner = caption(pic, 666, 204, "", {fill: "#bfdbfe", class: "zsa-pop-svgsmall"}, 14);
    const key = svg("g", {}, pic);
    deerIcon(key, 600, 300, null);
    label(key, 612, 305, t("= 5 deer"), {fill: "#e2e8f0"});
    function setBanner(y) {
      const ev = run.island.events[y];
      banner.replaceChildren();
      const text = ev ? t("Year {y}: hard winter, {p}% died", {y, p: ev}) : y === 0 ? t("{n} deer released", {n: run.island.herd[0]}) : t("Year {y}", {y});
      const words = text.split(" "), rows = [];
      words.forEach(word => { const l = rows.length - 1; if (l >= 0 && (rows[l] + " " + word).length <= 14) rows[l] += " " + word; else rows.push(word); });
      rows.forEach((row, i) => svg("tspan", {x: 666, dy: i ? "1.2em" : "0"}, banner, row));
    }
    let shownBanner = -1;
    function place(tau) {
      const y = Math.min(model.YEARS, Math.floor(tau + 1e-9)), f = tau - y, h = run.island.herd;
      const n = y >= model.YEARS ? h[y] : h[y] + (h[y + 1] - h[y]) * f, show = Math.round(n / 5);
      icons.forEach((g, i) => g.setAttribute("opacity", i < show ? 1 : 0));
      yearText.textContent = String(y);
      herdText.textContent = String(Math.round(n));
      const winterNow = run.island.events[y + 1] && f > 0 ? Math.sin(f * Math.PI) : run.island.events[y] && f === 0 && !growing ? 0.6 : 0;
      snow.setAttribute("opacity", (0.55 * winterNow).toFixed(2));
      flakes.forEach(fl => {
        const ph = (tau * 2.3 + fl.k * 0.137) % 1;
        fl.node.setAttribute("cy", (ph * 460).toFixed(1));
        fl.node.setAttribute("opacity", (0.9 * winterNow).toFixed(2));
      });
      const by = run.island.events[y + 1] && f > 0.3 ? y + 1 : y;
      if (by !== shownBanner) { shownBanner = by; setBanner(by); }
    }
    place(growing && growing.which === 3 ? growing.tau : year);
    if (growing && growing.which === 3) {
      const speed = growing.target - growing.tau > 1 ? 4 : 2;
      anim = {node: pic, step(dt) {
        growing.tau = Math.min(growing.target, growing.tau + dt * pace() * speed);
        place(growing.tau);
        if (growing.tau >= growing.target) { finishGrowing(); return false; }
        return true;
      }};
      startLoop();
    }
  }
  function islandControls(parent) {
    const box = el("div", {class: "zsa-pop-controls"}, parent);
    const row = el("div", {class: "zsa-pop-row"}, box);
    const full = year >= model.YEARS, dis = full || busy() ? true : null;
    runButton(t("Run 1 year"), "play", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "year1", disabled: dis}, row, () => startGrowing(3, year + 1));
    runButton(t("Run 10 years"), "forward", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "year10", disabled: dis}, row, () => startGrowing(3, Math.min(model.YEARS, year + 10)));
    runButton(t("Run to year 40"), "forward", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "year40", disabled: dis}, row, () => startGrowing(3, model.YEARS));
  }
  function islandReadout(parent) {
    const box = el("div", {class: "zsa-pop-readouts"}, parent), h = run.island.herd;
    el("p", {class: "zsa-pop-readout", id: "zsa-pop-read-island"}, box, year === 0 ? t("Year 0: {n} deer released.", {n: h[0]})
      : t("Year {y}: {n} deer, {c} since last year.", {y: year, n: h[year], c: signed((h[year] - h[year - 1] >= 0 ? "+" : "") + (h[year] - h[year - 1]))}));
  }
  function islandTable(parent) {
    const wrap = el("div", {class: "zsa-pop-tablewrap zsa-pop-tall", tabindex: "0", role: "region", "aria-labelledby": "zsa-pop-cap-island"}, parent);
    const table = el("table", {class: "zsa-pop-table"}, wrap);
    el("caption", {id: "zsa-pop-cap-island"}, table, t("The island's deer, counted each year"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Year"), t("Deer (N)"), t("Change from the year before"), t("Event")].forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table), h = run.island.herd;
    for (let y = 0; y <= model.YEARS; y++) {
      const row = el("tr", {}, body), seen = y <= year;
      el("th", {scope: "row"}, row, String(y));
      el("td", {class: "zsa-pop-num"}, row, seen ? String(h[y]) : "?");
      el("td", {class: "zsa-pop-num"}, row, !seen ? "?" : y === 0 ? "" : signed((h[y] - h[y - 1] >= 0 ? "+" : "") + (h[y] - h[y - 1])));
      el("td", {}, row, seen && run.island.events[y] ? t("Hard winter: {p}% died", {p: run.island.events[y]}) : "");
    }
  }
  function islandGraph(parent) {
    const box = el("section", {class: "zsa-pop-graph", "aria-labelledby": "zsa-pop-graph-title"}, parent);
    el("h3", {id: "zsa-pop-graph-title"}, box, t("Graph: deer against year"));
    const most = Math.max(...run.island.herd), yStep = nice(most, 5), yMax = Math.ceil(most * 1.05 / yStep) * yStep, K = run.island.K;
    const desc = year === 0 ? t("No points yet. Run the island to plot the herd.")
      : t("The herd grows in an S-shaped curve and levels off. Each hard winter knocks it down, and it climbs back to the same level.");
    const f = frame(box, "zsa-pop-iplot", {xMax: 40, yMax, xTicks: ticks(40, 5), yTicks: ticks(yMax, yStep), xLabel: t("Year"), yLabel: t("Deer (N)"), title: desc});
    if (ok(checks.k)) {
      svg("path", {d: `M${f.L} ${f.Y(K)}H${f.W - f.R}`, stroke: "#0f766e", "stroke-width": 1.8, "stroke-dasharray": "7 5"}, f.pic);
      svg("text", {x: f.L + 6, y: f.Y(K) - 6, class: "zsa-pop-axis", fill: "#0f766e", "aria-hidden": "true"}, f.pic, "K ≈ " + K);
    }
    run.island.winters.filter(y => y <= year).forEach(y => {
      svg("path", {d: `M${f.X(y)} ${f.TOP}V${f.H - f.B}`, stroke: "#1d4ed8", "stroke-width": 1.4, "stroke-dasharray": "3 4"}, f.pic);
      svg("text", {x: f.X(y) + 4, y: f.TOP + 14, class: "zsa-pop-axis", fill: "#1d4ed8", "aria-hidden": "true"}, f.pic, "❄");
    });
    const pts = run.island.herd.slice(0, year + 1).map((n, y) => [f.X(y), f.Y(n)]);
    polyline(f.pic, pts, "#92400e");
    pts.forEach(p => svg("circle", {cx: p[0], cy: p[1], r: 3.6, fill: "#92400e", stroke: "#ffffff", "stroke-width": 1.2}, f.pic));
    el("p", {class: "zsa-pop-small", id: "zsa-pop-plot-note"}, box, desc);
  }

  // ---- Bench 4: three islands ----
  // Drawn 760 by 470. Three islands of the same size side by side, each deer drawn standing for 2 deer. Running the
  // winter plays each cause of death in turn (1.1 s each): the deer it kills take its color and fade.
  const TRIO = {A: 128, B: 380, C: 632};
  function trioTitle() {
    const I = run.islands;
    const base = t("Three islands of the same size: Island A has {a}, Island B {b} and Island C {c} deer per km².", {a: I.A.density, b: I.B.density, c: I.C.density});
    return winter ? base + " " + t("After the winter, Island A lost {a}, Island B {b} and Island C {c} deer.", {a: lostAll("A"), b: lostAll("B"), c: lostAll("C")}) : base;
  }
  const lostAll = n => model.CAUSES.reduce((s, c) => s + run.islands[n].lost[c], 0);
  function drawTrioScene(box) {
    const {pic, defs} = sceneSvg(box, "zsa-pop-scene", trioTitle());
    gradient(defs, "zsa-pop-sea2", [[0, "#0c4a6e"], [1, "#0369a1"]]);
    radial(defs, "zsa-pop-land2", [[0, "#84cc16"], [0.8, "#4d7c0f"], [1, "#365314"]]);
    svg("rect", {x: 0, y: 0, width: 760, height: 470, fill: "url(#zsa-pop-sea2)"}, pic);
    const groups = {};
    model.ISLANDS.forEach((n, i) => {
      const cx = TRIO[n], cy = 250, isl = run.islands[n];
      svg("path", {d: islandPath(cx, cy, 112, 120, WOBBLE.slice(i * 3).concat(WOBBLE.slice(0, i * 3))), fill: "#fde68a"}, pic);
      svg("path", {d: islandPath(cx, cy, 104, 112, WOBBLE.slice(i * 3).concat(WOBBLE.slice(0, i * 3))), fill: "url(#zsa-pop-land2)"}, pic);
      label(pic, cx, 46, islandName(n), {"text-anchor": "middle", fill: "#f8fafc", class: "zsa-pop-svgsmall"});
      label(pic, cx, 70, t("{d} deer per km²", {d: isl.density}), {"text-anchor": "middle", fill: "#bae6fd"});
      // Which deer die of which cause: the first ones in a seeded order.
      const count = Math.round(isl.deer / 2), spots = scatter(31 + i, count, cx, cy + 4, 84, 92), icons = spots.map(p => deerIcon(pic, p.x, p.y));
      const order = model.random((seed ^ (77 + i)) >>> 0), idx = icons.map((_, k) => k);
      for (let k = idx.length - 1; k > 0; k--) { const j = Math.floor(order() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
      const byCause = {};
      let at = 0;
      model.CAUSES.forEach(c => { const m = Math.round(isl.lost[c] / 2); byCause[c] = idx.slice(at, at + m).map(k => icons[k]); at += m; });
      const tally = label(pic, cx, 410, "", {"text-anchor": "middle", fill: "#f8fafc", class: "zsa-pop-svgsmall"});
      groups[n] = {byCause, tally};
    });
    const banner = label(pic, 380, 452, "", {"text-anchor": "middle", fill: "#fef9c3", class: "zsa-pop-svgsmall"});
    function paint(c, k) {
      model.ISLANDS.forEach(n => groups[n].byCause[c].forEach(g => {
        g.querySelectorAll("ellipse, circle").forEach((part, j) => { if (j < 2) part.setAttribute("fill", CAUSE_COLORS[c]); });
        g.setAttribute("opacity", (1 - 0.8 * k).toFixed(2));
      }));
    }
    function place(tau) {
      const phase = Math.min(4, Math.floor(tau));
      model.CAUSES.forEach((c, i) => { if (i < phase) paint(c, 1); else if (i === phase) paint(c, Math.min(1, tau - i)); });
      banner.textContent = phase < 4 ? t(CAUSE_NAMES[model.CAUSES[phase]]) : t("The winter is over.");
      model.ISLANDS.forEach(n => {
        const lost = model.CAUSES.slice(0, phase).reduce((s, c) => s + run.islands[n].lost[c], 0);
        groups[n].tally.textContent = tau > 0 ? t("Lost {n} of {m}", {n: lost, m: run.islands[n].deer}) : t("{m} deer", {m: run.islands[n].deer});
      });
    }
    if (winter) { place(4); banner.textContent = t("After the winter"); }
    else if (wintering) {
      anim = {node: pic, step(dt) {
        wintering.tau = Math.min(4, wintering.tau + dt * pace() / 1.1);
        place(wintering.tau);
        if (wintering.tau >= 4) { finishWinter(); return false; }
        return true;
      }};
      place(wintering.tau);
      startLoop();
    } else { place(0); banner.textContent = t("Before the winter"); }
  }
  function startWinter() {
    if (busy() || winter) return;
    wintering = {tau: 0};
    note = null;
    if (reduced()) { finishWinter(); return; }
    drawBench(); drawTask();
    announce(t("The winter begins on all three islands."));
  }
  function finishWinter(quiet) {
    if (!wintering) return;
    wintering = null; winter = true;
    if (quiet) return;
    drawBench(); drawTask(); drawTrack();
    announce(t("The winter is over.") + " " + t("Island A lost {a}, Island B {b} and Island C {c} deer.", {a: lostAll("A"), b: lostAll("B"), c: lostAll("C")}));
  }
  function trioControls(parent) {
    const box = el("div", {class: "zsa-pop-controls"}, parent);
    const row = el("div", {class: "zsa-pop-row"}, box);
    runButton(wintering ? t("Winter going on") : winter ? t("Winter done") : t("Run the winter"), "snow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "winter",
      disabled: winter || busy() ? true : null}, row, startWinter);
  }
  const share = (n, c) => t("{n} ({p}%)", {n: run.islands[n].lost[c], p: run.islands[n].pct[c]});
  function trioTable(parent) {
    const wrap = el("div", {class: "zsa-pop-tablewrap", tabindex: "0", role: "region", "aria-labelledby": "zsa-pop-cap-trio"}, parent);
    const table = el("table", {class: "zsa-pop-table"}, wrap);
    el("caption", {id: "zsa-pop-cap-trio"}, table, t("Deer lost in one winter: number (percent of the island's deer)"));
    const hr = el("tr", {}, el("thead", {}, table));
    [t("Island"), t("Deer per km²"), t("Deer")].concat(model.CAUSES.map(c => t(CAUSE_NAMES[c]))).forEach(h => el("th", {scope: "col"}, hr, h));
    const body = el("tbody", {}, table);
    model.ISLANDS.forEach(n => {
      const row = el("tr", {}, body), isl = run.islands[n];
      el("th", {scope: "row"}, row, islandName(n));
      el("td", {class: "zsa-pop-num"}, row, String(isl.density));
      el("td", {class: "zsa-pop-num"}, row, String(isl.deer));
      model.CAUSES.forEach(c => el("td", {class: "zsa-pop-num"}, row, winter ? share(n, c) : "?"));
    });
  }
  const CAUSE_SHAPES = {disease: "circle", starve: "square", freeze: "triangle", flood: "diamond"};
  function trioGraph(parent) {
    const box = el("section", {class: "zsa-pop-graph", "aria-labelledby": "zsa-pop-graph-title"}, parent);
    el("h3", {id: "zsa-pop-graph-title"}, box, t("Graph: percent of deer lost against crowding"));
    const top = Math.max(...model.ISLANDS.map(n => Math.max(...model.CAUSES.map(c => run.islands[n].pct[c])))), yMax = Math.ceil(top * 1.1 / 5) * 5;
    const desc = !winter ? t("No points yet. Run the winter to plot each cause.")
      : t("Disease and starvation take a larger share on the more crowded islands. The hard freeze and the flood take about the same share on every island.");
    const f = frame(box, "zsa-pop-tplot", {xMax: 45, yMax, xTicks: ticks(45, 5), yTicks: ticks(yMax, 5), xLabel: t("Deer per km²"), yLabel: t("Deer lost (%)"), title: desc});
    if (winter) model.CAUSES.forEach(c => {
      const pts = model.ISLANDS.map(n => [f.X(run.islands[n].density), f.Y(run.islands[n].pct[c])]);
      polyline(f.pic, pts, CAUSE_COLORS[c]);
      pts.forEach(p => marker(f.pic, CAUSE_SHAPES[c], p[0], p[1], CAUSE_COLORS[c]));
    });
    legendList(box, model.CAUSES.map(c => [CAUSE_SHAPES[c], CAUSE_COLORS[c], t(CAUSE_NAMES[c])]));
    el("p", {class: "zsa-pop-small", id: "zsa-pop-plot-note"}, box, desc);
  }

  // ---- The bench ----
  function drawBench(key) {
    const bench = $("bench");
    const active = document.activeElement;
    const keep = key || (active && bench.contains(active) ? active.getAttribute("data-zsa-key") : null);
    bench.replaceChildren();
    anim = null;
    el("h2", {class: "zsa-pop-benchtitle"}, bench, part === 5 ? t("Your results") : part === 4 ? t("Three islands") : part === 3 ? t("The island")
      : part === 2 ? t("Yeast flasks and microscope") : t("Duckweed pond"));
    const box = part < 5 ? el("div", {class: "zsa-pop-scenebox"}, bench) : null;
    if (part === 1) {
      drawPondScene(el("div", {id: "zsa-pop-scenebox"}, box));
      pondReadout(box);
      pondControls(box);
      pondGraph(bench);
      pondTable(bench);
    } else if (part === 2) {
      drawYeastScene(el("div", {id: "zsa-pop-scenebox"}, box));
      yeastReadout(box);
      yeastControls(box);
      yeastGraph(bench);
      yeastTable(bench);
    } else if (part === 3) {
      drawIslandScene(el("div", {id: "zsa-pop-scenebox"}, box));
      islandReadout(box);
      islandControls(box);
      islandGraph(bench);
      islandTable(bench);
    } else if (part === 4) {
      drawTrioScene(el("div", {id: "zsa-pop-scenebox"}, box));
      trioControls(box);
      trioGraph(bench);
      trioTable(bench);
    } else {
      if (year === 0 && !winter) el("p", {class: "zsa-pop-small"}, bench, t("Run the island in part 3 and the winter in part 4 to see your results here."));
      if (year > 0) islandGraph(bench);
      if (winter) trioTable(bench);
    }
    if (keep) focusKey(keep);
  }

  // ---- The task card ----
  function drawTask(key) {
    const task = $("task");
    const active = document.activeElement;
    const inside = active && (task.contains(active) || active === document.body);
    const keep = key || (active && task.contains(active) ? active.getAttribute("data-zsa-key") : null);
    task.replaceChildren();
    el("p", {class: "zsa-pop-eyebrow"}, task, t("Part {n} of 5", {n: part}));
    el("h2", {id: "zsa-pop-task-title", tabindex: "-1"}, task, t(PARTS[part]));
    if (part === 1) stepPond(task);
    else if (part === 2) stepYeast(task);
    else if (part === 3) stepIsland(task);
    else if (part === 4) stepTrio(task);
    else stepExplain(task);
    if (inside && keep) focusKey(keep);
  }
  function nextPart(parent, n, text) {
    const box = el("div", {class: "zsa-pop-done"}, parent);
    el("p", {}, box, text);
    button(t("Go on to {part}", {part: t(PARTS[n])}), "arrow", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "next"}, el("div", {class: "zsa-pop-row"}, box), () => goPart(n));
  }
  // A multiple-choice check. choices are [value, label]; judge(value) gives {ok, note}; the note is [template, values].
  function choiceSet(parent, o) {
    const fs = el("fieldset", {class: "zsa-pop-choices"}, parent);
    el("legend", {}, fs, o.legend);
    const locked = ok(o.answer);
    o.choices.forEach(([value, text]) => {
      const lab = el("label", {class: "zsa-pop-choice"}, fs);
      const input = el("input", {type: "radio", name: "zsa-pop-" + o.id, value, "data-zsa-key": o.id + ":" + value}, lab);
      input.checked = o.answer.value === value;
      if (locked) input.disabled = true;
      input.addEventListener("change", () => { o.answer.value = value; });
      el("span", {}, lab, text);
    });
    const row = el("div", {class: "zsa-pop-row", hidden: locked}, parent);
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-" + o.id}, row, () => {
      const ans = o.answer;
      ans.result = ans.value ? o.judge(ans.value) : {ok: false, note: [w("Pick one answer."), {}]};
      if (ans.value && !ans.result.ok) ans.tries += 1;
      drawTask(); drawTrack(); drawBench();
      announce(say(ans.result.note));
      if (!(ans.result.ok ? focusKey(o.after) : focusKey("check-" + o.id))) $("task-title").focus();
    });
    if (o.answer.result) feedback(parent, o.answer.result.ok, say(o.answer.result.note), "zsa-pop-fb-" + o.id);
  }
  // The choices in a fixed order for this run, so the right answer is not always in the same place.
  function order(list, salt) {
    const rand = model.random((seed + salt) >>> 0), out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  // A numeric choice: the labels are the values with a unit after them.
  const valued = (parent, id, legend, src, keys, notes, values, salt, after, unit) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, unit ? t(unit, {v: src[k]}) : src[k]]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values]})});
  const simple = (parent, id, legend, keys, labels, notes, salt, after, values) => choiceSet(parent, {id, answer: checks[id], after, legend,
    choices: order(keys.map(k => [k, t(labels[k], values || {})]), salt), judge: v => ({ok: v === keys[0], note: [notes[v], values || {}]})});
  function stepNote(task) { if (note) el("p", {class: "zsa-pop-note", id: "zsa-pop-note"}, task, say(note)); }
  const PER_DAY = w("{v} per day"), MILLIONS = w("{v} million cells per mL"), DEER = w("{v} deer"), DEER_YEAR = w("{v} deer per year");

  // ---- Part 1: duckweed ----
  const SHAPE_NOTES = {
    j: w("Right. The number of new fronds each day keeps rising, so the curve gets steeper and steeper: exponential growth."),
    line: w("A straight line would add the same number of fronds each day. In the table, the new fronds each day keep rising."),
    s: w("An S-shaped curve levels off, but the duckweed never slows down in these 12 days."),
    slows: w("In the table, the new fronds each day get larger, not smaller.")
  };
  const RATE_NOTES = {
    right: w("Right. r = ({b} − {a}) ÷ {a} = {r} per day: the duckweed grew by about {p}% a day."),
    ratio: w("That is how many times larger the count got ({b} ÷ {a}). The per capita rate is the growth for each frond: ({b} − {a}) ÷ {a}."),
    raw: w("That is the number of new fronds in one day. Divide it by the {a} fronds on day {d} to get the rate for each frond."),
    late: w("Divide by the fronds at the start of the day ({a}), not at the end.")
  };
  const LINE_NOTES = {
    same: w("Right. A straight line through 0 means new fronds per day = r_max × N, with the same r_max at every size: dN/dt = r_max N."),
    constant: w("The same number every day would be a flat line on this graph. Here, more fronds make more new fronds."),
    limit: w("A pond running out of space would make the points bend down. They stay on a straight line."),
    slower: w("If each frond budded more slowly when crowded, the points would bend down. They stay on a straight line.")
  };
  function stepPond(task) {
    el("p", {}, task, t("A few duckweed fronds float on a large pond with plenty of light and nutrients. Each frond buds new fronds. Count them every day for 12 days."));
    stepNote(task);
    if (day < model.DAYS) { el("p", {class: "zsa-pop-note"}, task, t("Grow the duckweed to day 12 to open step 1.")); return; }
    simple(task, "shape", t("Step 1. Look at the graph of fronds against day. What shape does it make?"), ["j", "line", "s", "slows"],
      {j: w("A J-shaped curve that gets steeper and steeper"), line: w("A straight line"), s: w("An S-shaped curve that levels off"), slows: w("A curve that rises fast, then slows down")},
      SHAPE_NOTES, 11, "rate:right");
    if (!ok(checks.shape)) return;
    const s = model.rateSteps(run);
    valued(task, "rate", t("Step 2. On day {d} there were {a} fronds, and on day {e} there were {b}. What is the per capita growth rate, r?", {d: s.day, e: s.day + 1, a: s.a, b: s.b}),
      s, ["right", "ratio", "raw", "late"], RATE_NOTES, {a: s.a, b: s.b, d: s.day, r: s.right, p: Math.round(Number(s.right) * 100)}, 12, "line:same", PER_DAY);
    if (!ok(checks.rate)) return;
    simple(task, "line", t("Step 3. Switch the graph to new fronds per day against fronds. The points fall close to a straight line through 0. What does that show?"),
      ["same", "constant", "limit", "slower"], {same: w("Each frond adds new fronds at the same rate, however many fronds there are"), constant: w("The pond adds the same number of fronds every day"),
        limit: w("The pond is about to run out of space"), slower: w("Each frond buds more slowly when there are more fronds")}, LINE_NOTES, 13, "next");
    if (partDone(1)) nextPart(task, 2, t("With unlimited resources the per capita rate stays the same, so the population grows faster and faster. Next, see what happens when the food runs out."));
  }

  // ---- Part 2: yeast ----
  const CAP_NOTES = {
    right: w("Right. The 1% sugar flask levels off near {v} million cells per mL: the most yeast this flask can hold."),
    half: w("That is about half of K, where the yeast grew fastest. K is where the count levels off."),
    twice: w("That is where the 2% sugar flask levels off. Read the 1% sugar flask."),
    rate: w("That is about the fastest growth per hour, not a count. K is where the count levels off.")
  };
  const SUGAR_NOTES = {
    k: w("Right. For the first hours the two flasks match, so r_max is the same. But the 2% sugar flask levels off near {high}, about twice {low}. More food raises K."),
    r: w("Compare the first 6 hours: both flasks have about the same counts, so the early growth did not change."),
    both: w("Only one of them changed. In the first hours both flasks have about the same counts."),
    none: w("Compare the last counts: the 2% sugar flask levels off much higher.")
  };
  const FAST_NOTES = {
    right: w("Right. It grew about {g} million cells per mL each hour then, as the count rose from {from} to {to}: the steep middle of the S. Growth is fastest near half of K ({half}), and the counts scatter a little, so the tallest point can sit just to one side of it."),
    start: w("At the start there were few cells, so even at r_max few new cells were added."),
    end: w("Near K the count hardly rises. Find the tallest point on the growth graph."),
    later: w("By then the count was past half of K, and growth was slowing. Find the tallest point on the growth graph.")
  };
  const span = x => t("Between hour {a} and hour {b}", x);
  function stepYeast(task) {
    el("p", {}, task, t("Yeast grows in two flasks of broth, one with 1% sugar and one with 2% sugar. Every 2 hours a drop from each flask is counted on a hemocytometer under the microscope."));
    stepNote(task);
    if (hour < model.HOURS) { el("p", {class: "zsa-pop-note"}, task, t("Grow the yeast to 24 hours to open step 1.")); return; }
    const c = model.capacitySteps(run);
    valued(task, "cap", t("Step 1. The 1% sugar flask's count rises, then levels off. About what is its carrying capacity, K?"), c, ["right", "half", "twice", "rate"],
      CAP_NOTES, {v: c.right}, 21, "sugar:k", MILLIONS);
    if (!ok(checks.cap)) return;
    simple(task, "sugar", t("Step 2. Compare the two flasks. What did doubling the sugar change?"), ["k", "r", "both", "none"],
      {k: w("K about doubled, and the early growth stayed about the same"), r: w("The early growth doubled, and K stayed the same"), both: w("Both K and the early growth doubled"),
        none: w("Nothing: both flasks leveled off at the same count")}, SUGAR_NOTES, 22, "fastest:right", {low: c.right, high: c.twice});
    if (!ok(checks.sugar)) return;
    const s = model.fastestSteps(run);
    choiceSet(task, {id: "fastest", answer: checks.fastest, after: "next", legend: t("Step 3. Switch the graph to growth per hour. When was the 2% sugar flask growing fastest?"),
      choices: order(["right", "start", "end", "later"].map(k => [k, span(s[k])]), 23),
      judge: v => ({ok: v === "right", note: [FAST_NOTES[v], {g: s.gain, from: s.from, to: s.to, half: s.half}]})});
    if (partDone(2)) nextPart(task, 3, t("Logistic growth makes an S-shaped curve: fastest near half of K, stopping at K. More food raised K. Next, follow a herd of deer on an island for 40 years."));
  }

  // ---- Part 3: island deer ----
  const K_NOTES = {
    right: w("Right. The herd levels off and wavers around {v} deer, and climbs back there after each hard winter."),
    half: w("The herd grows fastest near that size, but it keeps growing. K is where it levels off."),
    twice: w("The herd never gets near that size. K is where it levels off."),
    rate: w("That is the herd's largest gain in one year, not its size. K is where it levels off.")
  };
  const DNDT_NOTES = {
    right: w("Right. (K − N)/K = ({K} − {N})/{K} = {f}, so dN/dt = {r} × {N} × {f} ≈ {v} deer per year."),
    expo: w("That is r_max N, exponential growth. Multiply by (K − N)/K = {f} too."),
    flip: w("The factor is (K − N)/K, not N/K. Here (K − N)/K = {f}."),
    noN: w("Multiply by N too: dN/dt = r_max × N × (K − N)/K.")
  };
  const AFTER_NOTES = {
    faster: w("Right. The herd gained {ga} deer in the year after the winter but only {gb} in the year before it. Far below K, each deer has more food, so the herd grows faster."),
    slower: w("Check the table: the herd gained {ga} deer in the year after the winter and {gb} in the year before it."),
    same: w("r_max did not change, but N did. Far below K the factor (K − N)/K is larger, so growth is faster."),
    stop: w("The winter killed deer but did not take the island's food. The herd climbed back toward the same K.")
  };
  function stepIsland(task) {
    el("p", {}, task, t("{n} deer are released on an island that has no deer. Follow the herd for 40 years.", {n: model.DEER_N0}));
    stepNote(task);
    if (year < model.YEARS) { el("p", {class: "zsa-pop-note"}, task, t("Run the island to year 40 to open step 1.")); return; }
    const k = model.islandSteps(run);
    valued(task, "k", t("Step 1. About what is the island's carrying capacity for deer, K?"), k, ["right", "half", "twice", "rate"], K_NOTES, {v: k.right}, 31, "dndt:right", DEER);
    if (!ok(checks.k)) return;
    const d = model.deerRateSteps(run);
    valued(task, "dndt", t("Step 2. For this island, r_max = {r} per year and K = {K}. Use dN/dt = r_max N(K − N)/K. How fast does the herd grow when N = {N}?", {r: d.r, K: d.K, N: d.N}),
      d, ["right", "expo", "flip", "noN"], DNDT_NOTES, {K: d.K, N: d.N, f: d.factor, r: d.r, v: d.right}, 32, "after:faster", DEER_YEAR);
    if (!ok(checks.dndt)) return;
    const s = model.winterSteps(run);
    simple(task, "after", t("Step 3. In year {y}, a hard winter cut the herd from {a} to {b} deer. Compare the herd's growth in the year after the winter with its growth in the year before it.", {y: s.year, a: s.before, b: s.after}),
      ["faster", "slower", "same", "stop"], {faster: w("Faster: the herd was farther below K, so (K − N)/K was larger"), slower: w("Slower: fewer deer were left to have fawns"),
        same: w("The same: r_max did not change"), stop: w("It stopped growing: the winter lowered K")}, AFTER_NOTES, 33, "next", {ga: s.gainAfter, gb: s.gainBefore});
    if (partDone(3)) nextPart(task, 4, t("A population near K hardly grows. Knocked below K, it grows back toward K. Next, find out which causes of death hold a herd near K."));
  }

  // ---- Part 4: crowding ----
  const WHICH_NOTES = {
    dep: w("Right. Disease killed {da}% on Island A but {dc}% on Island C, and starvation {sa}% and {sc}%. They are density-dependent factors."),
    indep: w("Compare the percents: the hard freeze and the flood took about the same share on every island."),
    all: w("Only two causes took a larger share on Island C. Compare each cause's percent across the islands."),
    mix: w("The hard freeze took about the same share on every island. Compare each cause's percent across the islands.")
  };
  const FLOOD_NOTES = {
    indep: w("Right. The flood killed more deer on Island C only because more deer lived there. Its share was about the same everywhere, so it is density-independent."),
    dep: w("It killed more deer on Island C, but as a share it was about the same everywhere. Compare percents, not numbers."),
    biotic: w("A flood is an abiotic event, and it took about the same share on every island."),
    none: w("Any cause of death can limit a population. Classify it by whether its share changes with crowding.")
  };
  const HOLD_NOTES = {
    feedback: w("Right. That is negative feedback: crowding raises deaths and lowers births, which pulls the population back toward K."),
    same: w("That describes density-independent factors. Disease and starvation took a larger share on the crowded island."),
    small: w("Disease and starvation took the smallest share on the least crowded island."),
    births: w("Crowding lowers births, because each animal has less food.")
  };
  function stepTrio(task) {
    el("p", {}, task, t("Three islands of 10 km² have few, more and many deer per km². The same winter strikes all three. Run the winter and compare what killed the deer."));
    stepNote(task);
    if (!winter) { el("p", {class: "zsa-pop-note"}, task, t("Run the winter to open step 1.")); return; }
    const I = run.islands;
    simple(task, "which", t("Step 1. Which causes killed a larger share of the deer on the more crowded islands?"), ["dep", "indep", "all", "mix"],
      {dep: w("Disease and starvation"), indep: w("Hard freeze and flood"), all: w("All four causes"), mix: w("Hard freeze and starvation")}, WHICH_NOTES, 41, "flood:indep",
      {da: I.A.pct.disease, dc: I.C.pct.disease, sa: I.A.pct.starve, sc: I.C.pct.starve});
    if (!ok(checks.which)) return;
    simple(task, "flood", t("Step 2. The flood killed {a}%, {b}% and {c}% of the deer on Islands A, B and C. What kind of factor is it?", {a: I.A.pct.flood, b: I.B.pct.flood, c: I.C.pct.flood}),
      ["indep", "dep", "biotic", "none"], {indep: w("Density-independent: it takes about the same share at any density"), dep: w("Density-dependent: it killed the most deer on Island C"),
        biotic: w("Density-dependent: a flood is a living factor"), none: w("Not a limiting factor: it kills too few deer")}, FLOOD_NOTES, 42, "hold:feedback");
    if (!ok(checks.flood)) return;
    simple(task, "hold", t("Step 3. How do density-dependent factors such as disease and starvation hold a population near K?"), ["feedback", "same", "small", "births"],
      {feedback: w("They take a larger share when the population is large, so deaths rise until they balance births"), same: w("They take the same share at every size"),
        small: w("They act only when a population is small"), births: w("They raise the birth rate in crowded populations")}, HOLD_NOTES, 43, "next");
    if (partDone(4)) nextPart(task, 5, t("Density-dependent factors such as disease and starvation get stronger as a population gets crowded. Density-independent factors such as freezes and floods take the same share at any density. Next, explain why the herd leveled off."));
  }

  // ---- Part 5: claim, evidence and reasoning ----
  function spec() {
    const K = run.island.K, I = run.islands;
    return {
      claim: {text: w("The island's deer herd shows {kind} growth and levels off near {k} deer."), fixed: {},
        blanks: {kind: [["logistic", w("logistic (S-shaped)")], ["exponential", w("exponential (J-shaped)")], ["linear", w("steady (straight-line)")]],
          k: [["right", String(K)], ["half", String(K / 2)], ["twice", String(2 * K)]]}},
      evidence: {text: w("The herd grew fastest at about {half} deer and hardly grew near K, and disease killed {pc}% of the deer on the most crowded island but only {pa}% on the least crowded one."),
        fixed: {pa: String(I.A.pct.disease)},
        blanks: {half: [["right", String(K / 2)], ["k", String(K)], ["start", String(model.DEER_N0)]], pc: [["right", String(I.C.pct.disease)], ["low", String(I.A.pct.disease + 1)], ["high", String(I.C.pct.disease + 10)]]}},
      reasoning: {text: w("As N nears K, {factors} such as disease and starvation take a {share} share of the deer, so deaths rise until they balance births. The duckweed had {res} light and nutrients, so its per capita rate stayed the same and its growth kept getting {speed}."),
        fixed: {},
        blanks: {factors: [["dep", w("density-dependent factors")], ["indep", w("density-independent factors")], ["abiotic", w("abiotic events")]],
          share: [["larger", w("larger")], ["smaller", w("smaller")], ["steady", w("steady")]],
          res: [["plenty", w("plenty of")], ["little", w("too little")], ["none", w("barely any")]],
          speed: [["faster", w("faster")], ["slower", w("slower")], ["smaller", w("smaller")]]},
        right: {factors: "dep", share: "larger", res: "plenty", speed: "faster"}}
    };
  }
  const BLANK_NAMES = {kind: w("Word bank: kind of growth"), k: w("Word bank: where the herd levels off"), half: w("Word bank: where growth was fastest"),
    pc: w("Word bank: disease on the most crowded island"), factors: w("Word bank: which factors"), share: w("Word bank: how large a share"),
    res: w("Word bank: the duckweed's resources"), speed: w("Word bank: how the duckweed's growth changed")};
  const literal = (name, text) => /^[0-9]/.test(text);
  function word(section, name, value) {
    const o = value ? section.blanks[name].find(x => x[0] === value) : null;
    if (!o) return kit.BLANK;
    return literal(name, o[1]) ? o[1] : t(o[1]);
  }
  function sentence(s, section) {
    const values = Object.assign({}, s[section].fixed);
    Object.keys(s[section].blanks).forEach(name => { values[name] = word(s[section], name, cer.picks[name]); });
    return t(s[section].text, values);
  }
  const REASON_NOTES = {factors: w("Disease and starvation took a larger share on the crowded islands: they are density-dependent."),
    share: w("On the crowded island, disease and starvation killed a larger share of the deer."),
    res: w("The duckweed's pond was large, with plenty of light and nutrients."),
    speed: w("The duckweed added more fronds each day than the day before.")};
  function judge() {
    const s = spec(), p = cer.picks, res = {};
    const missing = names => names.some(n => !p[n]);
    if (missing(["kind", "k"])) res.claim = {ok: false, text: w("Fill every blank in the claim.")};
    else if (p.kind !== "logistic") res.claim = {ok: false, text: w("Use your part 3 graph: the herd's curve rises, then levels off.")};
    else res.claim = p.k === "right" ? {ok: true} : {ok: false, text: w("Use your answer to part 3, step 1: where does the herd level off?")};
    if (missing(["half", "pc"])) res.evidence = {ok: false, text: w("Fill every blank in the evidence.")};
    else if (p.half !== "right") res.evidence = {ok: false, text: w("Logistic growth is fastest near half of K.")};
    else res.evidence = p.pc === "right" ? {ok: true} : {ok: false, text: w("Use your part 4 table: the share disease killed on Island C.")};
    const rnames = Object.keys(s.reasoning.blanks);
    if (missing(rnames)) res.reasoning = {ok: false, text: w("Fill every blank in the reasoning.")};
    else {
      const off = rnames.find(n => p[n] !== s.reasoning.right[n]);
      res.reasoning = off ? {ok: false, text: REASON_NOTES[off]} : {ok: true};
    }
    res.all = res.claim.ok && res.evidence.ok && res.reasoning.ok;
    return res;
  }
  function builder(parent) {
    const s = spec(), res = cer.result || {};
    const box = el("section", {class: "zsa-pop-builder", "aria-labelledby": "zsa-pop-cer-title"}, parent);
    el("h3", {id: "zsa-pop-cer-title"}, box, t("Why did the island's deer stop growing near K, while the duckweed kept growing faster?"));
    const choose = (name, v) => { cer.picks[name] = v; cer.result = null; drawTask(); drawTrack(); };
    [["claim", w("Claim")], ["evidence", w("Evidence")], ["reasoning", w("Reasoning")]].forEach(([section, tag]) => {
      const sec = el("div", {class: "zsa-pop-cer"}, box);
      const h = el("p", {class: "zsa-pop-cer-head"}, sec);
      el("span", {class: "zsa-pop-cer-tag"}, h, t(tag));
      const p = el("p", {class: "zsa-pop-sentence"}, sec, sentence(s, section));
      if (res[section]) {
        el("span", {class: "zsa-pop-cer-mark zsa-pop-cer-mark--" + (res[section].ok ? "good" : "retry"), "aria-hidden": "true"}, p, res[section].ok ? " ✓" : " ↻");
        el("span", {class: "zsa-sr-only"}, p, " " + t(res[section].ok ? "(correct)" : "(try again)"));
        if (res[section].text) el("p", {class: "zsa-pop-cer-note"}, sec, t(res[section].text));
      }
      Object.keys(s[section].blanks).forEach(name => {
        const options = s[section].blanks[name].map(([v, text]) => [v, literal(name, text) ? text : t(text)]);
        kit.wordBank(sec, {prefix: "zsa-pop", legend: t(BLANK_NAMES[name]), name: "zsa-pop-cer-" + name, options, value: cer.picks[name], onPick: v => choose(name, v)});
      });
    });
    const row = el("div", {class: "zsa-pop-row"}, box);
    const msg = () => cer.result.all ? t("Strong explanation. Every sentence is supported.") : t("Some sentences need work. Read the notes, change a word and check again.");
    button(t("Check"), "check", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "check-cer"}, row, () => {
      cer.result = judge();
      drawTask(); drawTrack();
      announce(msg());
      focusKey("check-cer");
    });
    if (cer.result) feedback(box, cer.result.all, msg(), "zsa-pop-cerfb");
  }
  function stepExplain(task) {
    el("p", {}, task, t("Build an explanation. Tap a word in each word bank to fill the blanks, then check. Use your graphs, tables and answers from parts 1 to 4."));
    if (year < model.YEARS || !winter) el("p", {class: "zsa-pop-note"}, task, t("Run the island to year 40 in part 3 and the winter in part 4 first, so the bench shows your results."));
    builder(task);
    if (!partDone(5)) return;
    const box = el("div", {class: "zsa-pop-done"}, task);
    el("p", {}, box, t("Exponential growth speeds up while resources last. As a population nears its carrying capacity, density-dependent factors slow it down, so it levels off in an S-shaped curve."));
    el("p", {class: "zsa-pop-small"}, box, t("Write your own claim, evidence and reasoning on your worksheet. You can paste your data below."));
    kit.dataPanel(box, {prefix: "zsa-pop", t, rows: dataRows(), button});
    const more = el("div", {class: "zsa-pop-row"}, box);
    button(t("Try a new run"), "refresh", {class: "zsa-btn zsa-btn--primary", "data-zsa-key": "another"}, more, () => { startNew(); goPart(1); });
  }
  function dataRows() {
    const rows = [[t("Activity"), t("Population Growth Lab")], [t("Run number (seed)"), String(seed)]];
    if (day > 0) rows.push([t("Duckweed fronds, days 0 to {d}", {d: day}), run.pond.counts.slice(0, day + 1).join(", ")]);
    if (ok(checks.rate)) rows.push([t("Per capita growth rate, r"), t(PER_DAY, {v: model.rateSteps(run).right})]);
    if (hour > 0) model.SUGARS.forEach(s => rows.push([t("{flask} yeast, hours 0 to {h} (millions per mL)", {flask: t(SUGAR_NAMES[s]), h: hour}),
      run.yeast.samples[s].filter(x => x.h <= hour).map(x => g2(x.n)).join(", ")]));
    if (ok(checks.cap)) rows.push([t("K for the 1% sugar flask"), perMl(model.capacitySteps(run).right)]);
    if (ok(checks.fastest)) rows.push([t("Fastest growth, 2% sugar flask"), span(model.fastestSteps(run).right)]);
    if (year > 0) rows.push([t("Island deer, years 0 to {y}", {y: year}), run.island.herd.slice(0, year + 1).join(", ")]);
    if (ok(checks.k)) rows.push([t("K for the island"), t(DEER, {v: run.island.K})]);
    if (ok(checks.dndt)) { const d = model.deerRateSteps(run); rows.push([t("dN/dt at N = {N}", {N: d.N}), t(DEER_YEAR, {v: d.right})]); }
    if (winter) model.ISLANDS.forEach(n => rows.push([t("{island} ({d} deer per km²)", {island: islandName(n), d: run.islands[n].density}),
      model.CAUSES.map(c => t(CAUSE_NAMES[c]) + " " + run.islands[n].pct[c] + "%").join(", ")]));
    const s = spec(), done = cer.result && cer.result.all;
    rows.push([t("Claim"), done ? sentence(s, "claim") : kit.BLANK]);
    rows.push([t("Evidence"), done ? sentence(s, "evidence") : kit.BLANK]);
    rows.push([t("Reasoning"), done ? sentence(s, "reasoning") : kit.BLANK]);
    rows.push([t("Open this run"), i18n.url(ACTIVITY + "?seed=" + seed)]);
    return rows;
  }

  // ---- Whole page ----
  // Leaving a part (or the Lab check setting one up) ends whatever was running there at once.
  function finishAll() {
    if (growing) finishGrowing(true);
    if (wintering) finishWinter(true);
  }
  function render() { drawBar(); drawTrack(); drawBench(); drawTask(); }
  phone.addEventListener("change", () => drawBench());
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    render();
    kit.relink(root, i18n, ["zsa-pop-back"]);
    // The Lab check (labcheck.js) builds its text once, so it rebuilds itself in the new language.
    root.dispatchEvent(new CustomEvent("zsa-pop:language"));
  };

  // ---- Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js) ----
  // Every student gets the same run number, so the answers match the Lab check sheet. It is not the worksheet's
  // (1234), so the worksheet key does not give the Lab check answers away. The Lab check asks about the pond's doubling
  // time, new fronds per day at a larger N, a hemocytometer count, a herd above K and wolves, none of which the page's
  // steps check.
  const CHECK_SEED = data.check.seed;
  const checking = params.get("check") === "1";
  // setup(q.setup) brings back the Lab check run number if another one is showing and opens the question's part. Results
  // and answers already made in that run are kept. Nothing is grown or run, and no answer is filled in.
  function labSetup(s) {
    if (seed !== CHECK_SEED) useSeed(CHECK_SEED);
    finishAll();
    part = s.part || 1;
    note = null;
    render();
  }
  root.addEventListener("zsa-pop:request-lab", e => e.detail.receive({model, setup: labSetup, seed: CHECK_SEED}));

  const pinned = model.normalizeSeed(params.get("seed"));
  useSeed(checking ? CHECK_SEED : pinned === null ? kit.freshSeed() : pinned);
  setBackLink();
  render();
}());
