(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const root = document.querySelector('[data-zsa-activity="pendulum-lab"]');
  let i18n;
  if (root) root.dispatchEvent(new CustomEvent('zsa:request-i18n', {detail: {receive: api => { i18n = api; }}}));
  // English is the fallback; data.js holds the Spanish for each full sentence template.
  const tr = (text, values) => i18n ? i18n.text(text, values) : text.replace(/\{(\w+)\}/g, (m, k) => values && values[k] !== undefined ? values[k] : m);
  // The model (physics.js): the period, small-angle period, energy and RK4 step, shared with the lab check.
  let P;
  if (root) root.dispatchEvent(new CustomEvent('zsa-pl:request-physics', {detail: {receive: api => { P = api; }}}));
  if (!P) return;
  const {period, small, energy, integrate} = P;
  // The readout formatters, shared with the lab check so its choices match the screen exactly.
  const fixed3 = x => x.toFixed(3), fixed1 = x => x.toFixed(1), clock = x => x.toFixed(2);
  const svg = $('apparatus'), ns = 'http://www.w3.org/2000/svg', h = P.h;
  // Reduced motion: nothing plays by itself. Each press of the release button moves the bob a quarter of its trip and
  // stops there, so the readings at the sides and the bottom, and the time of a full trip, are exact. Show the motion
  // anyway turns the animated swing back on.
  const less = matchMedia('(prefers-reduced-motion: reduce)');
  function still() { return less.matches && !$('show-motion').checked; }
  let L, m, g, A, theta, w, t, running = false, started = false;
  let acc = 0, last = 0, dragId = null, side = 1, reference = null, experiment = '';
  function node(tag, attrs, text) {
    const n = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([key, value]) => n.setAttribute(key, value));
    if (text) n.textContent = text;
    return n;
  }
  for (let angle = -60; angle <= 60; angle += 10) {
    const r = angle * Math.PI / 180;
    $('scale').append(node('path', {d: `M${450 + 80 * Math.sin(r)} ${115 + 80 * Math.cos(r)}l${8 * Math.sin(r)} ${8 * Math.cos(r)}`, stroke: '#93aebb'}));
    $('scale').append(node('text', {x: 450 + 104 * Math.sin(r), y: 119 + 104 * Math.cos(r), fill: '#b5cbd6', 'font-size': 10, 'text-anchor': 'middle'}, Math.abs(angle) + '°'));
  }
  // The rule has physical 10 cm marks at the same 215 px/m scale as the string.
  $('ruler').append(node('rect', {x: 748, y: 223, width: 24, height: 215, rx: 2, fill: '#d6cda9'}));
  for (let i = 0; i <= 10; i++) {
    $('ruler').append(node('path', {d: `M748 ${223 + i * 21.5}h14`, stroke: '#635f50'}));
    if (i % 2 === 0) $('ruler').append(node('text', {x: 767, y: 226 + i * 21.5, fill: '#453f32', 'font-size': 8, 'text-anchor': 'end'}, String(i * 10)));
  }
  $('ruler').append(node('text', {x: 785, y: 340, fill: '#b5cbd6', 'font-size': 11}, 'cm'));
  function setRunning(value) {
    running = value;
    $('release').textContent = tr(running ? 'Ⅱ Pause' : started ? still() ? '▶ Next quarter trip' : '▶ Resume' : '▶ Release bob');
    $('step').disabled = running || !g || !A;
    wake();
  }
  // Sentences that draw() writes: each is translated and written only when its template or values change, so a
  // frame skips tr() and the DOM for the ones that stay the same. Attributes and properties likewise.
  const said = {};
  function say(id, template, values) {
    const key = JSON.stringify([template, values]);
    if (said[id] === key) return;
    said[id] = key;
    $(id).textContent = tr(template, values);
  }
  function set(el, name, value) { if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value); }
  function reset() {
    started = false; theta = side * A; w = 0; t = 0; acc = 0;
    if (reference) { reference.theta = A; reference.w = 0; }
    setRunning(false); draw();
  }
  function clearComparison() {
    reference = null; experiment = '';
    $('reference').setAttribute('hidden', '');
    $('comparison-result').hidden = true;
    $('challenge').textContent = tr('Free exploration: change one variable at a time. Predict, release, then compare.');
    document.querySelectorAll('.experiment-buttons button').forEach(button => button.setAttribute('aria-pressed', String(button.id === 'free-explore')));
  }
  function setup() {
    L = +$('length').value; m = +$('mass').value; g = +$('world').value; A = +$('angle').value * Math.PI / 180;
    $('length-value').textContent = L.toFixed(2) + ' m';
    $('mass-value').textContent = Math.round(m * 1000) + ' g';
    $('angle-value').textContent = $('angle').value + '°';
    ['length', 'mass', 'angle'].forEach(id => $(id).setAttribute('aria-valuetext', $(id + '-value').textContent));
    // The badge is built from the English option name, then translated as a whole label.
    $('world-badge').textContent = tr({'9.81': 'EARTH', '1.62': 'MOON', '24.79': 'JUPITER', '0': 'ZERO GRAVITY'}[$('world').value] + ' LABORATORY');
    $('period').textContent = g ? fixed3(small(L, g)) + ' s' : tr('No oscillation');
    const actual = period(L, g, A);
    $('actual').textContent = actual ? fixed3(actual) + ' s' : tr('No oscillation');
    $('insight').textContent = tr(!g ? 'Without gravity there is no restoring force. A bob released from rest stays where it is.' : !A ? 'The bob is at equilibrium. Choose a release angle to start an oscillation.' : 'Length is measured from the pivot to the center of the bob. Watch how long a full return trip takes.');
    $('status').textContent = tr('Ready to release. Settings changes restart the motion.');
    reset();
  }
  function draw() {
    const len = L * 215, x = 450 + len * Math.sin(theta), y = 115 + len * Math.cos(theta);
    const radius = 18 + 10 * Math.cbrt(m / .5);
    set($('cord'), 'd', `M450 115L${x} ${y}`);
    set($('bob'), 'transform', `translate(${x} ${y}) scale(${radius / 23}) translate(0 -23)`);
    set($('arc'), 'd', `M${450 - len * Math.sin(A)} ${115 + len * Math.cos(A)} A${len} ${len} 0 0 0 ${450 + len * Math.sin(A)} ${115 + len * Math.cos(A)}`);
    if (reference) {
      const rx = 450 + reference.L * 215 * Math.sin(reference.theta), ry = 115 + reference.L * 215 * Math.cos(reference.theta);
      set($('reference-cord'), 'd', `M450 115L${rx} ${ry}`);
      set($('reference-bob'), 'cx', rx); set($('reference-bob'), 'cy', ry);
    }
    const E = energy(m, g, L, A), pe = m * g * L * (1 - Math.cos(theta)), ke = .5 * m * L * L * w * w;
    const refEnergy = reference ? energy(reference.m, reference.g, reference.L, A) : 0;
    const scale = Math.max(E, refEnergy) || 1;
    ['pe', 'ke'].forEach((id, i) => {
      if ($(id).max !== scale) $(id).max = scale;
      $(id).value = i ? ke : pe;
      const joules = fixed3(i ? ke : pe) + ' J';
      if ($(id + '-value').textContent !== joules) $(id + '-value').textContent = joules;
    });
    say('total', 'Total {energy} J', {energy: fixed3(E)});
    if (reference) say('energy-scale', 'Same scale for both setups. Dashed reference total: {reference} J. Brass bob total: {total} J.', {reference: fixed3(refEnergy), total: fixed3(E)});
    else say('energy-scale', 'Both bars use the same joule scale. Total mechanical energy stays constant.');
    say('energy-cue', !g ? 'Zero gravity: no gravitational potential energy and no motion from rest.' : !A ? 'At rest at the bottom: both energies are zero.' : Math.abs(theta) / A > .98 ? 'At a turning point: greatest height and potential energy; speed reaches zero.' : Math.abs(theta) / A < .12 ? 'At the bottom: lowest potential energy and greatest kinetic energy and speed.' : theta * w < 0 ? 'Moving down: potential energy transfers to kinetic energy. The bob speeds up.' : 'Moving up: kinetic energy transfers to potential energy. The bob slows down.');
    $('velocity').textContent = fixed3(Math.abs(w) * L) + ' m/s';
    $('theta').textContent = fixed1(theta * 180 / Math.PI) + '°';
    $('clock').textContent = clock(t) + ' s';
    say('state', running ? 'OSCILLATING' : started ? 'PAUSED' : 'READY TO RELEASE');
    const T = period(L, g, A), trips = T ? t / T : 0;
    // A full trip counts as full even when t / T lands a rounding error below the whole number.
    const fraction = Math.abs(trips - Math.round(trips)) < 1e-9 ? Math.round(trips) : trips, count = Math.floor(fraction);
    say('cycles', count === 1 ? '{count} complete oscillation' : '{count} complete oscillations', {count: count});
    $('cycle').value = fraction - count;
    say('cycle-phase', !T ? 'No oscillation' : !started ? 'Release to start' : fraction % 1 < .5 ? 'Outbound: toward the opposite side' : 'Returning: toward the starting side');
    if (reference) {
      if ($('comparison-result').hidden) $('comparison-result').hidden = false;
      const labels = {mass: 'Only mass changes: 100 g → 200 g. Length, gravity and angle match. Predict: will the heavier bob swing faster?', length: 'Only length changes: 0.60 m → 1.20 m. Mass, gravity and angle match. Predict: will doubling length double the period?', moon: 'Only gravity changes: Earth → Moon. Mass, length and angle match. Predict: which pendulum will return first?'};
      say('comparison-result', started ? experiment === 'mass' ? 'Same period, twice the energy. The dashed reference and brass bob stay together: extra mass increases both inertia and gravitational force.' : experiment === 'length' ? 'Twice the length gives √2 ≈ 1.41 times the period. The longer brass pendulum takes longer to return.' : 'The brass bob on the Moon has about 2.46 times Earth’s period. Weaker gravity gives a weaker restoring effect.' : labels[experiment]);
    }
  }
  function step(dt) {
    [theta, w] = integrate(theta, w, L, g, dt);
    if (reference) [reference.theta, reference.w] = integrate(reference.theta, reference.w, reference.L, reference.g, dt);
    t += dt;
  }
  // To the next quarter of the trip: whole steps, then the part of a step that ends exactly on it.
  function nextQuarter() {
    const quarter = period(L, g, A) / 4, n = Math.floor(t / quarter + 1e-6) + 1, end = n * quarter;
    while (t + h < end) step(h);
    step(end - t); t = end;
    if (Math.abs(theta) < 1e-5) theta = 0; // no "-0.0°" at the bottom
    return n % 4;
  }
  // One animation loop at most, only while the bob swings with the workspace on screen. setRunning(true) and coming
  // back into view start it from its first frame, as after a hidden tab; at rest, paused or scrolled away the page
  // asks for no frames.
  let frameId = 0, onScreen = true;
  function wake() { if (!frameId && running && onScreen) { last = 0; frameId = requestAnimationFrame(frame); } }
  function frame(now) {
    frameId = 0;
    if (!running || !onScreen) return;
    const dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now;
    acc += dt * +$('speed').value; while (acc >= h) { step(h); acc -= h; } draw();
    frameId = requestAnimationFrame(frame);
  }
  if (typeof IntersectionObserver !== 'undefined') new IntersectionObserver(entries => { onScreen = entries[entries.length - 1].isIntersecting; wake(); }).observe(document.querySelector('.workspace'));
  ['length', 'mass', 'angle', 'world'].forEach(id => $(id).addEventListener('input', () => { clearComparison(); side = 1; setup(); }));
  $('settings-toggle').addEventListener('click', () => {
    const open = $('settings-toggle').getAttribute('aria-expanded') !== 'true';
    $('settings-toggle').setAttribute('aria-expanded', String(open));
    $('settings-toggle').textContent = tr(open ? 'Hide apparatus settings' : 'Adjust apparatus');
  });
  $('release').addEventListener('click', () => {
    if (!g || !A) { $('status').textContent = tr(!g ? 'No restoring force in zero gravity. The bob remains at rest.' : 'Choose an angle above 0° to make the bob swing.'); return; }
    if (still()) {
      const n = nextQuarter();
      started = true; setRunning(false); draw();
      $('status').textContent = tr(n === 1 ? 'Quarter 1 of 4: at the lowest point, moving fastest.' : n === 2 ? 'Quarter 2 of 4: at the opposite side, stopped for an instant.' : n === 3 ? 'Quarter 3 of 4: at the lowest point again, on the way back.' : 'Quarter 4 of 4: back at the starting side. One full trip is complete.');
      return;
    }
    started = true; setRunning(!running);
    $('status').textContent = tr(running ? 'Released. Watch for a complete return trip.' : 'Motion paused. Step forward to inspect the swing.'); draw();
  });
  $('step').addEventListener('click', () => {
    if (running || !g || !A) return;
    started = true; for (let i = 0; i < P.STEPS; i++) step(h);
    setRunning(false); draw(); $('status').textContent = tr('Advanced 0.05 seconds of simulation time.');
  });
  $('reset').addEventListener('click', () => { reset(); $('status').textContent = tr('Returned to the starting position. Ready to repeat.'); });
  ['mass', 'length', 'moon'].forEach(kind => $('compare-' + kind).addEventListener('click', () => {
    experiment = kind; side = 1;
    reference = {L: .6, m: .1, g: 9.81, theta: 15 * Math.PI / 180, w: 0};
    $('length').value = kind === 'length' ? '1.2' : '.6'; $('mass').value = kind === 'mass' ? '.2' : '.1';
    $('world').value = kind === 'moon' ? '1.62' : '9.81'; $('angle').value = '15';
    $('reference').removeAttribute('hidden');
    document.querySelectorAll('.experiment-buttons button').forEach(button => button.setAttribute('aria-pressed', String(button.id === 'compare-' + kind)));
    $('challenge').textContent = tr('Dashed outline: original Earth setup (0.60 m, 100 g, 15°). Brass bob: your changed setup. Both start together.');
    setup();
  }));
  $('free-explore').addEventListener('click', () => { clearComparison(); setup(); });
  function move(event) {
    const pt = svg.createSVGPoint(); pt.x = event.clientX; pt.y = event.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const angle = Math.atan2(p.x - 450, p.y - 115) * 180 / Math.PI;
    side = angle < 0 ? -1 : 1; $('angle').value = Math.round(Math.min(60, Math.abs(angle))); setup();
  }
  // Only the bob consumes a touch. The rest of the SVG still scrolls the page.
  $('bob').addEventListener('touchstart', event => { if (event.cancelable) event.preventDefault(); }, {passive: false});
  $('bob').addEventListener('pointerdown', event => {
    if (dragId !== null || (event.pointerType === 'touch' && !event.isPrimary)) return;
    event.preventDefault(); clearComparison(); dragId = event.pointerId; svg.setPointerCapture(dragId); move(event);
  });
  svg.addEventListener('pointermove', event => { if (event.pointerId === dragId) move(event); });
  function stopDrag(event) { if (event.pointerId === dragId) dragId = null; }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) svg.addEventListener(type, stopDrag);
  document.addEventListener('visibilitychange', () => {
    last = 0; acc = 0;
    if (document.hidden && running) { setRunning(false); draw(); $('status').textContent = tr('Paused while this tab was hidden. Resume when ready.'); }
  });
  // Follows the device setting and the checkbox. A swing under way when motion is turned off pauses where it is.
  function syncMotion() {
    $('motion-note').hidden = !less.matches; $('speed').disabled = still();
    setRunning(running && !still()); draw();
  }
  less.addEventListener('change', syncMotion);
  $('show-motion').addEventListener('change', syncMotion);
  setup(); syncMotion();
  // The lab check (labcheck.js) reaches the lab through this event, never a global. setup() does what Free
  // exploration does, puts the sliders and the Gravity menu at a question's starting state (mass in grams), swings
  // from the right (side 1) at real-time playback, then runs the lab's own setup() as a slider change does. On a
  // phone it opens the collapsed apparatus settings so the sliders can be reached. It never makes the question's change.
  function labSetup(s) {
    clearComparison(); side = 1;
    $('length').value = s.L; $('mass').value = s.m / 1000; $('angle').value = s.angle; $('world').value = s.world; $('speed').value = '1';
    const toggle = $('settings-toggle'); // shown only on a phone layout
    if (toggle.getClientRects().length && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
    setup();
  }
  root.addEventListener('zsa-pl:request-lab', event => event.detail.receive({setup: labSetup, period, small, energy, integrate,
    h, STEPS: P.STEPS, format: {fixed3, fixed1, clock}}));
}());
