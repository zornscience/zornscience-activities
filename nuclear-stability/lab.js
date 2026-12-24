(function () {
  "use strict";
  const root = document.querySelector('[data-zsa-activity="nuclear-stability"]');
  if (!root) return;
  const $ = id => root.querySelector("#zsa-ns-" + id);
  let model, i18n, copy;
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("ns-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("ns-data", {detail: {receive: api => { copy = api; }}}));
  const t = (text, values = {}) => i18n.text(text, values);
  const SVGNS = "http://www.w3.org/2000/svg";
  const params = new URLSearchParams(location.search);
  const state = {z: 1, n: 0, challenge: 0, tries: 0, done: []};

  function el(tag, text, parent, attrs = {}) {
    const node = document.createElement(tag);
    if (text !== null && text !== undefined) node.textContent = text;
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (parent) parent.append(node);
    return node;
  }
  function svg(tag, attrs, parent, text) {
    const node = document.createElementNS(SVGNS, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (text !== undefined) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // English starts the sentence with the name; Spanish puts an article first ("El carbono-14"), so it stays lowercase.
  function lead(s) { return i18n.lang === "es" ? s : cap(s); }
  function elementName(z) {
    const e = model.element(z);
    return e ? (i18n.lang === "es" ? e.es : e.en) : "";
  }
  function hyphenName(z, n) { return elementName(z) + "-" + (z + n); }
  function fmtRatio(z, n) { return z > 0 ? (n / z).toFixed(2) : "-"; }

  // The nucleus: protons and neutrons packed in a sunflower spiral, protons and neutrons alternating while both last.
  function drawNucleus() {
    const host = $("nucleus");
    host.replaceChildren();
    const total = state.z + state.n;
    const label = total === 0 ? t("An empty nucleus") : t("A nucleus with {z} protons and {n} neutrons", {z: state.z, n: state.n});
    const status = model.classify(state.z, state.n).status;
    host.dataset.status = status;
    const box = svg("svg", {viewBox: "-150 -150 300 300", role: "img", "aria-label": label}, host);
    svg("title", {}, box, label);
    const defs = svg("defs", {}, box);
    [["p", "#ff8a80", "#c8423b", "#7a1914"], ["n", "#dfe6f2", "#9aa4b4", "#4f596b"]].forEach(([id, hi, mid, lo]) => {
      const g = svg("radialGradient", {id: "zsa-ns-g-" + id, cx: "35%", cy: "30%", r: "75%"}, defs);
      svg("stop", {offset: "0", "stop-color": hi}, g);
      svg("stop", {offset: ".55", "stop-color": mid}, g);
      svg("stop", {offset: "1", "stop-color": lo}, g);
    });
    const bg = svg("radialGradient", {id: "zsa-ns-g-bg", cx: "50%", cy: "50%", r: "50%"}, defs);
    svg("stop", {offset: "0", "stop-color": "#243a6b"}, bg);
    svg("stop", {offset: "1", "stop-color": "#0f1b33"}, bg);
    svg("circle", {cx: 0, cy: 0, r: 146, fill: "url(#zsa-ns-g-bg)", class: "zsa-ns-field"}, box);
    if (total === 0) {
      svg("text", {x: 0, y: 6, "text-anchor": "middle", class: "zsa-ns-empty"}, box, t("Empty"));
      return;
    }
    const order = [];
    let p = state.z, q = state.n;
    while (p > 0 || q > 0) {
      if (p > 0) { order.push("p"); p--; }
      if (q > 0) { order.push("n"); q--; }
    }
    const r = total > 30 ? 13 : 15, spread = r * 1.02, golden = Math.PI * (3 - Math.sqrt(5));
    const group = svg("g", {class: "zsa-ns-particles"}, box);
    order.forEach((kind, i) => {
      const d = spread * Math.sqrt(i + 0.5), a = i * golden;
      const x = d * Math.cos(a), y = d * Math.sin(a);
      const ball = svg("g", {class: "zsa-ns-ball"}, group);
      svg("circle", {cx: x.toFixed(1), cy: y.toFixed(1), r, class: kind === "p" ? "zsa-ns-proton" : "zsa-ns-neutron"}, ball);
      if (kind === "p") svg("text", {x: x.toFixed(1), y: (y + 5).toFixed(1), "text-anchor": "middle", class: "zsa-ns-plus"}, ball, "+");
    });
  }

  // Chart of neutrons against protons with every stable nucleus marked and the student's nucleus ringed.
  const CH = {left: 46, top: 14, width: 320, height: 250};
  function cx(z) { return CH.left + z * CH.width / model.MAX_Z; }
  function cy(n) { return CH.top + CH.height - n * CH.height / model.MAX_N; }
  function drawChart() {
    const host = $("chart");
    host.replaceChildren();
    const result = model.classify(state.z, state.n);
    const label = t("Chart of neutrons versus protons. Dots mark the {count} stable nuclei of the first 20 elements. They start near the line where neutrons equal protons and curve above it. Your nucleus: {z} protons and {n} neutrons, {status}.",
      {count: model.stableList().length, z: state.z, n: state.n, status: t(statusWord(result.status)).toLowerCase()});
    const box = svg("svg", {viewBox: "0 0 380 310", role: "img", "aria-label": label}, host);
    svg("title", {}, box, label);
    svg("rect", {x: CH.left, y: CH.top, width: CH.width, height: CH.height, fill: "#12213f", stroke: "#2c4270", rx: 6}, box);
    for (let z = 0; z <= model.MAX_Z; z += 5) {
      svg("path", {d: "M" + cx(z) + " " + CH.top + "V" + (CH.top + CH.height), stroke: "#233659"}, box);
      svg("text", {x: cx(z), y: CH.top + CH.height + 18, "text-anchor": "middle", class: "zsa-ns-tick"}, box, String(z));
    }
    for (let n = 0; n <= model.MAX_N; n += 5) {
      svg("path", {d: "M" + CH.left + " " + cy(n) + "H" + (CH.left + CH.width), stroke: "#233659"}, box);
      svg("text", {x: CH.left - 8, y: cy(n) + 4, "text-anchor": "end", class: "zsa-ns-tick"}, box, String(n));
    }
    svg("path", {d: "M" + cx(0) + " " + cy(0) + "L" + cx(20) + " " + cy(20), stroke: "#8fa3c7", "stroke-dasharray": "5 4", "stroke-width": 1.5}, box);
    // A soft band through the stable nuclei, so the "band of stability" reads as a band.
    const mid = [];
    for (let z = 1; z <= model.MAX_Z; z++) { const ns = model.stableNeutrons(z); mid.push(cx(z).toFixed(1) + " " + cy((Math.min.apply(null, ns) + Math.max.apply(null, ns)) / 2).toFixed(1)); }
    svg("path", {d: "M" + mid.join("L"), class: "zsa-ns-bandglow", fill: "none"}, box);
    svg("text", {x: cx(20) - 6, y: cy(11), "text-anchor": "end", class: "zsa-ns-tick"}, box, t("neutrons = protons"));
    model.stableList().forEach(s => svg("circle", {cx: cx(s.z), cy: cy(s.n), r: 4, class: "zsa-ns-dot"}, box));
    svg("text", {x: CH.left + CH.width / 2, y: 302, "text-anchor": "middle", class: "zsa-ns-axis"}, box, t("Protons (Z)"));
    svg("text", {x: 14, y: CH.top + CH.height / 2, "text-anchor": "middle", class: "zsa-ns-axis", transform: "rotate(-90 14 " + (CH.top + CH.height / 2) + ")"}, box, t("Neutrons (N)"));
    if (state.z <= model.MAX_Z && state.n <= model.MAX_N) {
      svg("circle", {cx: cx(state.z), cy: cy(state.n), r: 9, class: "zsa-ns-you zsa-ns-you--" + result.status}, box);
      svg("circle", {cx: cx(state.z), cy: cy(state.n), r: 3, class: "zsa-ns-youdot zsa-ns-you--" + result.status}, box);
    }
  }
  function statusWord(status) { return status === "stable" ? "Stable" : status === "radioactive" ? "Radioactive" : "No element"; }

  function message(result, changedElement) {
    const z = state.z, n = state.n;
    if (result.status === "none") return t("No protons, so this is not an element. Add a proton. The number of protons decides the element.");
    const name = lead(hyphenName(z, n)), values = {name, z, n, element: elementName(z)};
    let text;
    if (result.status === "stable") text = t("{name} is stable. It does not change over time.", values);
    else if (result.reason === "many") text = t("{name} is radioactive. It has too many neutrons for its {z} protons, so sooner or later it will decay.", values);
    else if (result.reason === "few") text = t("{name} is radioactive. It has too few neutrons to hold its {z} protons together, so sooner or later it will decay.", values);
    else text = t("{name} is radioactive, even though {element} has stable isotopes with fewer and with more neutrons. Stability depends on the exact numbers, not only on the ratio.", values);
    return changedElement ? t("New element: {element}.", values) + " " + text : text;
  }

  function render(changedElement, announce) {
    const result = model.classify(state.z, state.n);
    $("protons").value = String(state.z);
    $("neutrons").value = String(state.n);
    $("p-minus").disabled = state.z <= 0;
    $("p-plus").disabled = state.z >= model.MAX_Z;
    $("n-minus").disabled = state.n <= 0;
    $("n-plus").disabled = state.n >= model.MAX_N;
    const e = model.element(state.z);
    $("symbol").textContent = e ? e.symbol : "?";
    $("mass").textContent = String(state.z + state.n);
    $("atomic").textContent = String(state.z);
    $("nuclide").setAttribute("aria-label", e ? t("Nuclide symbol for {name}", {name: hyphenName(state.z, state.n)}) : t("No element"));
    $("name").textContent = e ? cap(hyphenName(state.z, state.n)) : t("No element");
    const badge = $("badge");
    badge.textContent = t(statusWord(result.status));
    badge.className = "zsa-ns-badge zsa-ns-badge--" + result.status;
    $("mass-out").textContent = String(state.z + state.n);
    $("ratio-out").textContent = fmtRatio(state.z, state.n);
    const text = message(result, changedElement);
    $("message").textContent = text;
    if (announce) $("live").textContent = text;
    drawNucleus();
    drawChart();
  }

  function setCounts(z, n, announce) {
    const nz = Math.max(0, Math.min(model.MAX_Z, z)), nn = Math.max(0, Math.min(model.MAX_N, n));
    const changed = nz !== state.z && nz > 0;
    state.z = nz;
    state.n = nn;
    render(changed, announce);
  }

  // Challenges.
  function challenges() { return copy.challenges; }
  function renderChallenges() {
    const list = challenges(), host = $("challenge");
    host.replaceChildren();
    $("count").textContent = state.challenge < list.length
      ? t("Challenge {n} of {total}", {n: state.challenge + 1, total: list.length})
      : t("All {total} challenges done", {total: list.length});
    $("progress").max = list.length;
    $("progress").value = state.done.length;
    const trail = $("trail");
    trail.replaceChildren();
    state.done.forEach(entry => {
      const c = list[entry.index], li = el("li", null, trail, {class: "zsa-ns-trail-item"});
      el("span", entry.shown ? "→" : "✓", li, {class: "zsa-ns-mark", "aria-hidden": "true"});
      const body = el("div", null, li);
      el("p", t(c.prompt), body, {class: "zsa-ns-trail-prompt"});
      el("p", (entry.shown ? t("Shown:") + " " : "") + t(c.done), body, {class: "zsa-ns-trail-done"});
    });
    if (state.challenge >= list.length) {
      const box = el("div", null, host, {class: "zsa-ns-summary"});
      el("h3", t("What you found"), box, {tabindex: "-1", id: "zsa-ns-summary-title"});
      const ul = el("ul", null, box);
      copy.summary.forEach(line => el("li", t(line), ul));
      const firstTry = state.done.filter(d => d.firstTry).length;
      el("p", t("Solved on your first check: {score} of {total}.", {score: firstTry, total: list.length}), box, {class: "zsa-ns-score"});
      const again = el("button", t("Do the challenges again"), box, {type: "button", class: "zsa-btn", id: "zsa-ns-again"});
      again.addEventListener("click", () => {
        state.challenge = 0; state.done = []; state.tries = 0;
        renderChallenges();
        $("challenge-title").focus();
      });
      return;
    }
    const c = list[state.challenge];
    el("p", t(c.prompt), host, {class: "zsa-ns-prompt", id: "zsa-ns-challenge-title", tabindex: "-1"});
    const actions = el("div", null, host, {class: "zsa-ns-actions"});
    const check = el("button", t("Check my nucleus"), actions, {type: "button", class: "zsa-btn zsa-btn--primary", id: "zsa-ns-check"});
    const hint = el("button", t("Hint"), actions, {type: "button", class: "zsa-btn", id: "zsa-ns-hint"});
    const show = el("button", t("Show me"), actions, {type: "button", class: "zsa-btn", id: "zsa-ns-show"});
    show.hidden = state.tries < 2;
    const feedback = el("p", null, host, {class: "zsa-ns-feedback", id: "zsa-ns-feedback"});
    const hintText = el("p", null, host, {class: "zsa-ns-hint", id: "zsa-ns-hint-text"});
    hint.addEventListener("click", () => {
      hintText.textContent = t(c.hint);
      $("live").textContent = hintText.textContent;
    });
    check.addEventListener("click", () => {
      if (state.z === c.z && c.n.indexOf(state.n) >= 0) { finish(c, false); return; }
      state.tries++;
      let text;
      if (state.z !== c.z) {
        const target = elementName(c.z);
        text = state.z === 0
          ? t("Not yet. Your nucleus has no protons. {Target} has {count} protons.", {Target: lead(target), count: c.z})
          : t("Not yet. Your nucleus has {z} protons, so it is {element}. {Target} has {count} protons.", {z: state.z, element: elementName(state.z), Target: lead(target), count: c.z});
      } else {
        text = t("Not yet. You have the right element. Now change the number of neutrons.");
      }
      feedback.textContent = text;
      feedback.className = "zsa-ns-feedback is-wrong";
      $("live").textContent = text;
      if (state.tries >= 2) show.hidden = false;
    });
    show.addEventListener("click", () => {
      setCounts(c.z, c.n[0], false);
      finish(c, true);
    });
  }
  function finish(c, shown) {
    state.done.push({index: state.challenge, shown, firstTry: !shown && state.tries === 0});
    state.challenge++;
    state.tries = 0;
    $("live").textContent = (shown ? t("Shown:") + " " : t("Correct.") + " ") + t(c.done);
    renderChallenges();
    const next = $("challenge-title") || $("summary-title");
    if (next) next.focus();
  }

  // Mode: free play (Explore) or the six challenges. Same nucleus either way.
  function setChart(show) {
    $("chart-body").hidden = !show;
    const toggle = $("chart-toggle");
    toggle.setAttribute("aria-expanded", String(show));
    toggle.textContent = t(show ? "Hide chart" : "Show chart");
  }
  function setMode(mode) {
    const challenges = mode === "challenges";
    if (challenges) setChart(true);
    root.querySelector(".zsa-ns-tasks").hidden = !challenges;
    $("mode-explore").setAttribute("aria-pressed", String(!challenges));
    $("mode-challenges").setAttribute("aria-pressed", String(challenges));
  }
  // Dragging: a ball from its counter into the nucleus adds one; a particle dragged out of the nucleus removes one.
  // A tap on the ball adds one too. The + and - buttons stay as the keyboard, screen reader and precision route.
  function startDrag(kind, fromNucleus, event) {
    if (event.button > 0) return;
    const ghost = el("div", null, root, {class: "zsa-ns-ghost zsa-ns-ghost--" + kind, "aria-hidden": "true"});
    const host = $("nucleus"), sx = event.clientX, sy = event.clientY, pid = event.pointerId;
    let moved = false;
    function place(e) {
      ghost.style.setProperty("--zsa-x", e.clientX + "px");
      ghost.style.setProperty("--zsa-y", e.clientY + "px");
      const over = inside(e);
      host.classList.toggle("is-target", !fromNucleus && over);
      host.classList.toggle("is-leaving", fromNucleus && !over && moved);
    }
    function inside(e) {
      const r = host.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    }
    function done(e, commit) {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      ghost.remove();
      host.classList.remove("is-target", "is-leaving");
      if (!commit) return;
      const over = inside(e), dz = kind === "p" ? 1 : 0, dn = kind === "n" ? 1 : 0;
      if (!fromNucleus && (!moved || over)) setCounts(state.z + dz, state.n + dn, true);
      else if (fromNucleus && moved && !over) setCounts(state.z - dz, state.n - dn, true);
    }
    function move(e) {
      if (e.pointerId !== pid) return;
      if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) moved = true;
      place(e);
    }
    function up(e) { if (e.pointerId === pid) done(e, true); }
    function cancel(e) { if (e.pointerId === pid) done(e, false); }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    place(event);
  }

  function wire() {
    $("mode-explore").addEventListener("click", () => setMode("explore"));
    $("mode-challenges").addEventListener("click", () => setMode("challenges"));
    $("chart-toggle").addEventListener("click", () => setChart($("chart-body").hidden));
    setChart(params.get("check") === "1");
    if (params.get("mode") === "challenges") setMode("challenges");
    [["p", "protons"], ["n", "neutrons"]].forEach(([kind, id]) => {
      const ball = root.querySelector("#zsa-ns-" + id + "-label .zsa-ns-key");
      ball.addEventListener("pointerdown", e => { e.preventDefault(); startDrag(kind, false, e); });
      ball.addEventListener("click", e => e.preventDefault());
    });
    $("nucleus").addEventListener("pointerdown", e => {
      const circle = e.target.closest && e.target.closest(".zsa-ns-ball");
      if (!circle) return;
      const kind = circle.querySelector("circle").classList.contains("zsa-ns-proton") ? "p" : "n";
      if ((kind === "p" ? state.z : state.n) <= 0) return;
      e.preventDefault();
      startDrag(kind, true, e);
    });
    $("p-minus").addEventListener("click", () => setCounts(state.z - 1, state.n, true));
    $("p-plus").addEventListener("click", () => setCounts(state.z + 1, state.n, true));
    $("n-minus").addEventListener("click", () => setCounts(state.z, state.n - 1, true));
    $("n-plus").addEventListener("click", () => setCounts(state.z, state.n + 1, true));
    ["protons", "neutrons"].forEach(id => {
      $(id).addEventListener("change", () => {
        const z = Math.round(Number($("protons").value)), n = Math.round(Number($("neutrons").value));
        setCounts(Number.isFinite(z) ? z : state.z, Number.isFinite(n) ? n : state.n, true);
      });
    });
    $("reset").addEventListener("click", () => {
      setCounts(1, 0, true);
    });
    root.querySelector("#zsa-th-instructions-open").addEventListener("click", () => root.querySelector("#instructions").showModal());
    root.querySelector("#close-instructions").addEventListener("click", () => root.querySelector("#instructions").close());
    const back = $("back"), from = params.get("from");
    if (from) {
      try {
        const url = new URL(from);
        if (url.protocol === "https:" && url.hostname === "zornscience.org" && !url.port && !url.username && !url.password) back.href = url.href;
      } catch (error) { /* Keep the default lesson link. */ }
    } else if (i18n.lang === "es") {
      back.href = back.href.replace("zornscience.org/", "zornscience.org/es/");
    }
  }
  // Lab check (?check=1, labcheck.js and ../shared/zsa-labcheck.js): the model, the lab's own name, label and ratio
  // formats in the page language, and a setup that only sets the counts. It leaves the challenges, the focus and the
  // live region alone, and the message has no "New element" line because no student button was pressed.
  root.addEventListener("zsa-ns:request-lab", event => event.detail.receive({
    model,
    setup(s) {
      state.z = Math.max(0, Math.min(model.MAX_Z, s.z));
      state.n = Math.max(0, Math.min(model.MAX_N, s.n));
      render(false, false);
    },
    format: {
      name: (z, n) => cap(hyphenName(z, n)),
      lower: hyphenName,
      element: elementName,
      status: (z, n) => t(statusWord(model.classify(z, n).status)),
      ratio: fmtRatio
    }
  }));

  function init() {
    if (!model || !i18n || !copy) return;
    wire();
    render(false, false);
    renderChallenges();
  }
  init();
}());
