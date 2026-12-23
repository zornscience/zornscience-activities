(function () {
  "use strict";
  var root = document.querySelector('[data-zsa-activity="metals-lab"]');
  if (!root) return;
  function el(id) { return root.querySelector('#' + id); }
  // Student text goes through t(): full templates from data.js, with English as the fallback.
  var i18n;
  root.dispatchEvent(new CustomEvent('zsa:request-i18n', {detail:{receive:function (api) { i18n = api; }}}));
  // The bench's words and numbers (model.js), shared with the Lab check.
  var model;
  root.dispatchEvent(new CustomEvent('zsa-mt:request-model', {detail:{receive:function (api) { model = api; }}}));
  if (!model) return;
  function t(text, values) { return i18n ? i18n.text(text, values) : text.replace(/\{(\w+)\}/g, function (m, k) { return values && values[k] !== undefined ? values[k] : m; }); }
  var NS = 'http://www.w3.org/2000/svg';
  var sample = 'A', station = 'appearance', strikes = 0, contact = false;
  var acid = 'empty', elapsed = 0, paused = false, lastFrame = 0, generation = 0, timer = null;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // The long sentences for each sample. Its color, luster, press status and tester reading come from model.js.
  var samples = {
    A: {appearance: 'Silvery gray with a bright metallic reflection as the light moves across the surface.', mechanical: 'The solid spreads into a flatter piece under pressure. It bends and flattens instead of shattering.', led: '#9ae6a2', conductivity: 'The tester detects strong current through the solid. Both probes are in direct contact with the sample.'},
    B: {appearance: 'Yellow with a dull surface. Moving the light produces little metallic reflection.', mechanical: 'The solid fractures into smaller yellow pieces. More pressure breaks those pieces further; it does not form a sheet.', led: '#3b4637', conductivity: 'No current is detected by this tester. Both probes are touching the solid, but the current indicator stays dark.'},
    C: {appearance: 'Dark gray with shiny, reflective crystal faces. Look for the flash on individual faces as the light moves.', mechanical: 'The shiny solid fractures into sharp, smaller pieces. It is brittle even though its surface has metallic luster.', led: '#668b58', conductivity: 'The sensitive tester detects weak current, much less than for Unknown A. This sample shows semiconductor behavior; real readings depend strongly on purity, doping, and probe contact.'}
  };
  var titles = {appearance: 'Appearance', malleability: 'Malleability', conductivity: 'Conductivity', acid: 'Reaction with HCl'};
  var equipment = {appearance: 'WATCH GLASS / INSPECTION LIGHT', malleability: 'PORCELAIN MORTAR / PESTLE', conductivity: 'SOLID CONDUCTIVITY TESTER / PROBES', acid: 'TEST TUBE / PIPETTE / HCl WASTE'};
  function setHidden(node, hidden) { node.toggleAttribute('hidden', hidden); }
  function say(text) { el('observation').textContent = text; }
  function cloneSolid(holder) { holder.replaceChildren(el('solid-' + sample).cloneNode(true)); holder.firstChild.removeAttribute('id'); }
  function cleanAnimation() { ['pressing','contacted','pipetting','adding-solid','disposing'].forEach(function (c) { root.classList.remove(c); }); }
  function defer(fn, ms) { var current = generation; clearTimeout(timer); timer = setTimeout(function () { if (generation === current) fn(); }, ms); }
  function acidBusy() { return station === 'acid' && acid !== 'empty' && acid !== 'disposed'; }
  function setAcidLocks() {
    root.querySelectorAll('[data-sample],[data-station]').forEach(function (b) { b.disabled = acidBusy(); });
  }
  function updateAcid() {
    el('add-acid').disabled = acid !== 'empty';
    el('add-solid').disabled = acid !== 'ready';
    el('dispose').disabled = acid !== 'complete';
    setHidden(el('fresh-tube'), acid !== 'disposed');
    setHidden(el('pause'), acid !== 'running');
    el('pause').textContent = t(paused ? 'Resume observation' : 'Pause observation');
    setHidden(el('acid-liquid'), !['ready','adding','running','complete','disposing'].includes(acid));
    setHidden(el('meniscus'), el('acid-liquid').hasAttribute('hidden'));
    setHidden(el('tube-solid'), !['running','complete','disposing'].includes(acid));
    setHidden(el('pipette'), !['empty','pipetting'].includes(acid));
    setHidden(el('spatula'), acid !== 'adding');
    setHidden(el('acid-drop'), acid !== 'pipetting');
    setHidden(el('waste-liquid'), acid !== 'disposed');
    setHidden(el('waste-stream'), acid !== 'disposing');
    setHidden(el('bubbles'), !(sample === 'A' && elapsed >= 35 && ['running','complete'].includes(acid)));
    el('reaction-progress').value = elapsed;
    var seconds = Math.min(model.END, Math.floor(elapsed));
    el('clock').textContent = String(Math.floor(seconds / 60)).padStart(2,'0') + ':' + String(seconds % 60).padStart(2,'0') + ' / 05:00 · 20×';
    el('temperature').textContent = model.formatTemperature(model.acidTemperature(sample, elapsed));
    el('tube-solid').setAttribute('transform','translate(406 338) scale(' + (sample === 'A' ? .31 - .1 * Math.min(elapsed / model.END, 1) : .31) + ')');
    var states = {empty:'EMPTY TUBE',pipetting:'PIPETTING ACID',ready:'3 mL HCl / READY FOR SOLID',adding:'ADDING FRESH SOLID',running:paused ? 'OBSERVATION PAUSED' : 'OBSERVING / 20× TIME',complete:'OBSERVATION COMPLETE',disposing:'POURING INTO WASTE',disposed:'WASTE COLLECTED'};
    el('scene-state').textContent = t(states[acid]);
    setAcidLocks();
  }
  function acidObservation() {
    if (sample === 'A') {
      if (elapsed < 35) return t('The solid sits in clear acid. There is little visible change at first while the surface oxide layer is attacked.');
      if (elapsed < 180) return t('Small bubbles form on the solid and rise through the liquid. Gas formation is evidence of a chemical reaction; the tube begins to warm.');
      return t('Persistent gas bubbles rise from the shrinking solid. The temperature has risen; the liquid remains clear, with no new precipitate. The original solid is not a precipitate.');
    }
    return t(sample === 'B' ? 'The yellow solid remains in the clear acid. No persistent bubbles, new color, warming, or new precipitate appear during this observation.' : 'The gray solid remains in the clear acid. No persistent bubbles, new color, warming, or new precipitate appear during this observation.');
  }
  function buildFragments() {
    el('fragments').replaceChildren();
    for (var i = 0; i < 9; i++) {
      var g = document.createElementNS(NS,'g');
      g.setAttribute('transform','translate(' + (387 + i % 3 * 48 + (i % 2) * 8) + ' ' + (280 + Math.floor(i / 3) * 11) + ') rotate(' + (i * 41) + ') scale(' + (.2 + (i % 3) * .045) + ')');
      cloneSolid(g); el('fragments').appendChild(g);
    }
  }
  for (var i = 0; i < 16; i++) {
    var b = document.createElementNS(NS,'circle'); b.setAttribute('r', String(1.8 + i % 4 * .7)); b.setAttribute('class','bubble'); el('bubbles').appendChild(b);
  }
  function restore() {
    generation++; clearTimeout(timer); cleanAnimation(); strikes = 0; contact = false; acid = 'empty'; elapsed = 0; paused = false; lastFrame = 0;
    root.querySelectorAll('.solid-holder').forEach(cloneSolid); cloneSolid(el('tube-solid')); cloneSolid(el('falling-solid')); buildFragments();
    setHidden(el('fragments'), true); setHidden(el('flattened'), true); setHidden(el('mortar-solid'), false);
    el('press').disabled = false; el('press').textContent = t('Press with pestle'); el('fresh-mortar').disabled = false;
    el('meter-value').textContent = t(model.OPEN); el('meter-led').setAttribute('fill','#3b4637'); el('contact').textContent = t('Touch probes to solid');
    ['appearance','malleability','conductivity','acid'].forEach(function (key) { setHidden(el(key + '-scene'), key !== station); setHidden(el(key + '-controls'), key !== station); });
    el('station-title').textContent = t(titles[station]); el('sample-badge').textContent = t('UNKNOWN {sample}', {sample:sample}); el('equipment').textContent = t(equipment[station]);
    el('scene-title').textContent = t({appearance:'Appearance station, Unknown {sample}',malleability:'Malleability station, Unknown {sample}',conductivity:'Conductivity station, Unknown {sample}',acid:'Reaction with HCl station, Unknown {sample}'}[station], {sample:sample});
    el('scene-desc').textContent = t({appearance:'A solid on a glass watch glass under an inspection lamp.',malleability:'A solid inside a porcelain mortar with a pestle above it.',conductivity:'Two probes and a sensitive solid conductivity tester next to a solid sample.',acid:'A test tube in a wooden rack, a pipette, dilute hydrochloric acid, and a waste beaker.'}[station]);
    root.querySelectorAll('[data-sample]').forEach(function (btn) { btn.setAttribute('aria-pressed',String(btn.dataset.sample === sample)); });
    root.querySelectorAll('[data-station]').forEach(function (btn) { btn.setAttribute('aria-pressed',String(btn.dataset.station === station)); });
    el('scene-state').textContent = t({appearance:'READY TO INSPECT',malleability:model.STATES.fresh,conductivity:'PROBES DISCONNECTED',acid:'EMPTY TUBE'}[station]);
    el('clock').textContent = t('FRESH PORTION');
    if (station === 'appearance') { el('light-angle').value = '50'; light(); }
    if (station === 'malleability') say(t('A fresh portion of Unknown {sample} is in the mortar. Press with the pestle and watch whether it flattens or fractures.', {sample:sample}));
    if (station === 'conductivity') say(t('The circuit is open. Bring both probes into direct contact with Unknown {sample} to test the solid itself.', {sample:sample}));
    if (station === 'acid') { updateAcid(); say(t('Start with a clean test tube. Use the pipette to add 3 mL of 0.65 M hydrochloric acid before adding the solid.')); }
    else setAcidLocks();
  }
  function light() {
    var value = Number(el('light-angle').value);
    el('lamp').setAttribute('transform','translate(' + (value - 50) * 1.5 + ' 0)');
    el('light-pool').setAttribute('cx',String(330 + value * 2.1));
    var solid = el('appearance-scene').querySelector('.solid-holder');
    solid.setAttribute('opacity',String(sample === 'B' ? .95 : .72 + .28 * (1 - Math.abs(value - (sample === 'A' ? 42 : 62)) / 100)));
    say(t(samples[sample].appearance));
  }
  root.querySelectorAll('[data-sample]').forEach(function (btn) { btn.addEventListener('click',function () { if (acidBusy()) return; sample = btn.dataset.sample; restore(); }); });
  root.querySelectorAll('[data-station]').forEach(function (btn) { btn.addEventListener('click',function () { if (acidBusy()) return; station = btn.dataset.station; restore(); }); });
  el('light-angle').addEventListener('input',light);
  el('fresh-mortar').addEventListener('click',restore);
  el('press').addEventListener('click',function () {
    strikes++; root.classList.add('pressing'); el('press').disabled = true; el('fresh-mortar').disabled = true;
    say(t('Applying pressure with the porcelain pestle…')); el('scene-state').textContent = t(model.STATES.pressing);
    defer(function () {
      root.classList.remove('pressing'); setHidden(el('mortar-solid'), true);
      setHidden(el('flattened'), sample !== 'A'); setHidden(el('fragments'), sample === 'A');
      el('flattened').setAttribute('rx',String(65 + Math.min(strikes,3) * 10));
      el('flattened').setAttribute('ry',String(16 - Math.min(strikes,3) * 2));
      if (strikes > 1 && sample !== 'A') el('fragments').querySelectorAll('g > g').forEach(function (g) { g.setAttribute('transform','scale(.7)'); });
      say(t(samples[sample].mechanical)); el('scene-state').textContent = t(model.SAMPLES[sample].press);
      el('press').disabled = strikes >= 3; el('press').textContent = t(strikes >= 3 ? 'Test complete' : 'Press again'); el('fresh-mortar').disabled = false;
    },reduced.matches ? 100 : 1950);
  });
  el('contact').addEventListener('click',function () {
    contact = !contact; root.classList.toggle('contacted',contact);
    el('meter-value').textContent = t(contact ? model.SAMPLES[sample].current : model.OPEN); el('meter-led').setAttribute('fill',contact ? samples[sample].led : '#3b4637');
    el('contact').textContent = t(contact ? 'Lift probes' : 'Touch probes to solid');
    el('scene-state').textContent = t(contact ? 'BOTH PROBES TOUCHING SOLID' : 'PROBES DISCONNECTED');
    say(t(contact ? samples[sample].conductivity : 'The probes are lifted. The circuit is open and the tester no longer detects current.'));
  });
  el('add-acid').addEventListener('click',function () {
    if (acid !== 'empty') return;
    acid = 'pipetting'; root.classList.add('pipetting'); updateAcid(); say(t('Pipetting 3 mL of 0.65 M HCl into the test tube.'));
    defer(function () { acid = 'ready'; root.classList.remove('pipetting'); updateAcid(); say(t('The test tube contains 3 mL of clear 0.65 M HCl. Add a small, fresh portion of Unknown {sample}.', {sample:sample})); },reduced.matches ? 100 : 1300);
  });
  el('add-solid').addEventListener('click',function () {
    if (acid !== 'ready') return;
    acid = 'adding'; root.classList.add('adding-solid'); updateAcid(); say(t('Adding a small portion of Unknown {sample} to the acid.', {sample:sample}));
    defer(function () { acid = 'running'; root.classList.remove('adding-solid'); lastFrame = 0; updateAcid(); say(acidObservation()); },reduced.matches ? 100 : 1100);
  });
  el('pause').addEventListener('click',function () { paused = !paused; lastFrame = 0; updateAcid(); });
  el('dispose').addEventListener('click',function () {
    if (acid !== 'complete') return;
    acid = 'disposing'; root.classList.add('disposing'); updateAcid(); say(t('Pouring the acid and remaining solid into the beaker labeled HCl Waste.'));
    defer(function () { acid = 'disposed'; root.classList.remove('disposing'); updateAcid(); say(t('The acid and remaining solid are in HCl Waste. The tube is empty. You can start a fresh tube, choose another test, or investigate another unknown.')); },reduced.matches ? 100 : 1700);
  });
  el('fresh-tube').addEventListener('click',restore);
  function frame(now) {
    if (station === 'acid' && acid === 'running' && !paused && !document.hidden) {
      if (lastFrame) elapsed = Math.min(model.END, elapsed + Math.min((now - lastFrame) / 1000, .1) * model.SPEED);
      lastFrame = now;
      var oldStage = el('observation').textContent; var newStage = acidObservation();
      if (oldStage !== newStage) say(newStage);
      updateAcid();
      if (sample === 'A' && elapsed >= 35) el('bubbles').querySelectorAll('circle').forEach(function (b, j) {
        var phase = reduced.matches ? (j / 16) : ((elapsed / 32 + j / 16) % 1);
        b.setAttribute('cx',String(389 + (j * 13 % 34) + Math.sin(j + phase * 5) * 3)); b.setAttribute('cy',String(339 - phase * 66)); b.setAttribute('opacity',String(1 - phase * .7));
      });
      if (elapsed >= model.END) { acid = 'complete'; updateAcid(); say(t('Five-minute observation complete. {observation} Dispose of the mixture in HCl Waste.', {observation:acidObservation()})); }
    } else lastFrame = 0;
    window.requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange',function () { lastFrame = 0; });
  // The Lab check (labcheck.js) reaches the lab through this one event, never a global. It gets the model (model.js),
  // setup({sample, station}) and the temperature readout's formatting. setup chooses the unknown and the station and
  // starts them fresh, exactly as pressing their buttons does (a pending animation is cancelled and an open acid run
  // is dropped). The student still presses the lab's own buttons, so setup fills in no reading.
  function labSetup(s) {
    if (!model.SAMPLES[s.sample] || !titles[s.station]) return;
    sample = s.sample; station = s.station; restore();
  }
  root.addEventListener('zsa-mt:request-lab',function (e) { e.detail.receive({model:model, setup:labSetup, format:{temperature:model.formatTemperature}}); });
  restore(); window.requestAnimationFrame(frame);
  // Drag the lab's action buttons onto the equipment they act on (the buttons, keys and taps still work). While a button
  // is dragged the equipment glows; dropping on it does what the button does. Near the screen edge the page scrolls.
  (function () {
    var PAIRS = [{"from": "#add-acid, #add-solid, #dispose, #press, #contact", "to": "#apparatus"}];
    if (!document.addEventListener) return;
    var drag = null, edgeY = 0, edgeRaf = 0;
    function lang() { return /^es/i.test(document.documentElement.lang || ""); }
    function tip(el) { el.setAttribute("data-zsa-dd-hint", lang() ? "Arrastra el botón al equipo" : "Drag the button onto the equipment"); }
    function edgeStep() { edgeRaf = 0; if (!edgeY) return; window.scrollBy(0, edgeY); edgeRaf = requestAnimationFrame(edgeStep); }
    function edge(y) { if (y === null) { edgeY = 0; return; } edgeY = y < 80 ? -18 : (y > window.innerHeight - 80 ? 18 : 0); if (edgeY && !edgeRaf) edgeRaf = requestAnimationFrame(edgeStep); }
    function inside(el, e) { var r = el.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }
    function end() {
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); window.removeEventListener("blur", up);
      edge(null);
      if (drag) { if (drag.ghost) drag.ghost.remove(); drag.zone.classList.remove("zsa-dd-drop", "zsa-dd-hot"); }
      var d = drag; drag = null; return d;
    }
    function move(e) {
      if (!drag) return;
      if (!drag.ghost) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        var g = document.createElement("div"); g.className = "zsa-dd-ghost"; g.textContent = drag.b.textContent.trim(); document.body.appendChild(g);
        drag.ghost = g; drag.zone.classList.add("zsa-dd-drop");
      }
      drag.ghost.style.setProperty("--gx", e.clientX + "px"); drag.ghost.style.setProperty("--gy", e.clientY + "px");
      drag.zone.classList.toggle("zsa-dd-hot", inside(drag.zone, e)); edge(e.clientY);
    }
    function up(e) {
      var d = drag, hit = d && d.ghost && e.type === "pointerup" && inside(d.zone, e); end();
      if (hit && !d.b.disabled && d.b.isConnected !== false) d.b.click();
      // After a real drag the browser still sends its own click to the button: swallow it so a drop does the step once
      // and a drag released over the button's old place does nothing.
      if (d && d.ghost) {
        var swallow = function (ev) { ev.preventDefault(); ev.stopImmediatePropagation(); window.removeEventListener("click", swallow, true); };
        window.addEventListener("click", swallow, true);
        setTimeout(function () { window.removeEventListener("click", swallow, true); }, 120);
      }
    }
    document.addEventListener("pointerdown", function (e) {
      if (drag || e.button > 0 || !e.target || !e.target.closest) return;
      for (var i = 0; i < PAIRS.length; i++) {
        var b = e.target.closest(PAIRS[i].from), zone = b && document.querySelector(PAIRS[i].to);
        if (b && zone && !b.disabled) {
          tip(zone); drag = {b: b, zone: zone, x: e.clientX, y: e.clientY, ghost: null};
          document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); window.addEventListener("blur", up);
          return;
        }
      }
    });
    PAIRS.forEach(function (p) { var z = document.querySelector(p.to); if (z) tip(z); });
  }());
  // Grab the drawn equipment itself: slide the lamp, pull the pestle down onto the solid, lower or lift the probes, lower
  // the pipette over the tube, and carry the tube to the waste beaker. Each does what its button does (the buttons and keys
  // still work); the object follows the pointer while it is held and springs back when let go.
  (function () {
    var svgEl = el('apparatus'), act = null;
    var GRABS = {
      lamp: {station: 'appearance', axis: 'x', slide: true},
      pestle: {station: 'malleability', axis: 'y', min: 0, max: 60, need: 30, ready: function () { return !el('press').disabled; }, go: function () { el('press').click(); }},
      probes: {station: 'conductivity', axis: 'y', min: -50, max: 50, need: 28, ready: function () { return true; }, go: function (dy) { if ((dy > 0) !== contact) el('contact').click(); }},
      pipette: {station: 'acid', axis: 'y', min: 0, max: 70, need: 36, ready: function () { return !el('add-acid').disabled; }, go: function () { el('add-acid').click(); }},
      tube: {station: 'acid', axis: 'x', min: 0, max: 190, need: 110, ready: function () { return !el('dispose').disabled; }, go: function () { el('dispose').click(); }}
    };
    Object.keys(GRABS).forEach(function (id) { var n = el(id); n.setAttribute('aria-hidden', 'true'); n.classList.add('zsa-ml-grab'); });
    function point(e) {
      var m = svgEl.getScreenCTM(); if (!m) return null;
      var p = svgEl.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      return p.matrixTransform(m.inverse());
    }
    function setShift(node, x, y) { node.style.setProperty('translate', x + 'px ' + y + 'px'); }
    svgEl.addEventListener('pointerdown', function (e) {
      if (act || e.button > 0 || !e.target || !e.target.closest) return;
      var node = e.target.closest('.zsa-ml-grab'); if (!node) return;
      var g = GRABS[node.id]; if (!g || g.station !== station || (g.ready && !g.ready())) return;
      var p = point(e); if (!p) return;
      act = {id: e.pointerId, node: node, g: g, x: p.x, y: p.y, done: false, v0: Number(el('light-angle').value)};
      if (node.setPointerCapture) { try { node.setPointerCapture(e.pointerId); } catch (err) { /* the drag still works without capture */ } }
    });
    svgEl.addEventListener('pointermove', function (e) {
      if (!act || e.pointerId !== act.id) return;
      var p = point(e); if (!p) return;
      var dx = p.x - act.x, dy = p.y - act.y, g = act.g;
      if (g.slide) { el('light-angle').value = String(Math.max(0, Math.min(100, act.v0 + dx / 1.5))); light(); return; }
      var d = g.axis === 'x' ? dx : dy, v = Math.max(g.min, Math.min(g.max, d));
      setShift(act.node, g.axis === 'x' ? v : 0, g.axis === 'y' ? v : 0);
      if (!act.done && Math.abs(v) >= g.need && (g.min < 0 || v > 0)) { act.done = true; g.go(v); }
    });
    function stop(e) {
      if (!act || (e && e.pointerId !== act.id)) return;
      act.node.style.removeProperty('translate'); act = null;
    }
    svgEl.addEventListener('pointerup', stop);
    svgEl.addEventListener('pointercancel', stop);
    ['touchstart', 'touchmove'].forEach(function (type) {
      svgEl.addEventListener(type, function (e) { if (e.target && e.target.closest && e.target.closest('.zsa-ml-grab') && e.cancelable) e.preventDefault(); }, {passive: false});
    });
  }());
}());
