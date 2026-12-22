// Kinetics and Collision Theory Sandbox: the model. Hard disks in a 2D box, A + B → C + D on a collision with enough
// energy along the line of centers, temperature, concentration and activation energy (with or without a catalyst),
// the volume of the box, A mixed with B or held in a solid, the logged concentrations, the collision theory
// predictions, the questions, spoken descriptions and the CSV. No drawing: lab.js builds the page.
//
// No globals: the page asks for this module with a "zsa-kn:request-model" event on the activity root.
// (In Node, for the unit tests, it is module.exports.)
(function () {
  "use strict";
  // Words come from data.js through the shared language module. In Node (the unit tests) and in English, each
  // template is filled as written. Every sentence is one full template, so Spanish keeps its own word order.
  var i18n;
  if (typeof document !== "undefined") {
    var host = document.querySelector('[data-zsa-activity="kinetics-lab"]');
    if (host) host.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  }
  function t(text, values) {
    values = values || {};
    if (i18n) return i18n.text(text, values);
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k] === undefined ? m : values[k]; });
  }

  var R = 8.314; // J/(mol·K)
  // The box in simulation units, the disks' radius and mass, and the simulation's Boltzmann constant (energy units
  // per kelvin), chosen so the root-mean-square speed sqrt(2·KB·T/m) is 150 units/s at 300 K.
  var BOX = {w: 600, h: 400};
  var RADIUS = 8;
  var MASS = 1;
  var KB = 37.5;
  // In the full 1.00 L box each A particle (and each B) stands for 0.01 M, so 0.50 M is 50 A and 50 B.
  var PER_PARTICLE = 0.01;
  // The sliders: [min, max, step, default].
  var TEMP = {min: 200, max: 600, step: 10, value: 300};
  var CONC = {min: 0.1, max: 1, step: 0.05, value: 0.5};
  var EA = {min: 2, max: 16, step: 0.5, value: 8};
  // The volume in liters: a piston pushes the right wall in, so the same particles get less space.
  var VOLUME = {min: 0.5, max: 1, step: 0.05, value: 1};
  // How A starts: mixed with B, or as a solid cut into square pieces this many particles wide (0: one piece as close
  // to square as the count allows). The particles of a solid stay in place until they react.
  var FORMS = ["mixed", "large", "medium", "small"];
  var PIECE = {large: 0, medium: 3, small: 2};
  // A catalyst offers a pathway with half the activation energy.
  var CATALYST = 0.5;
  // The reaction's enthalpy change, for the energy profile only (the box is held at its temperature).
  var DH = -10;
  // Physics substeps are at most 1/240 s; the logged concentrations are every 0.25 s; rates are over the last 5 s;
  // a run stops at 10 minutes.
  var SUBSTEP = 1 / 240;
  var LOG_STEP = 0.25;
  var WINDOW = 5;
  var MAX_TIME = 600;
  // Collision energies are binned by 1 kJ/mol up to this, the last bin taking everything above.
  var BINS = 20;
  var KINDS = ["A", "B", "C", "D"];

  // A small seeded generator (mulberry32), so a run repeats exactly from its seed.
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Collision theory. Ea in kJ/mol, T in K.
  function effectiveEa(ea, catalyst) { return catalyst ? ea * CATALYST : ea; }
  function RT(T) { return R * T / 1000; }
  // The fraction of collisions whose energy along the line of centers is at least Ea. For disks in 2D (as for
  // spheres in 3D), those energies follow an exponential distribution with mean RT, so the fraction is e^(−Ea/RT).
  function fractionAbove(ea, T) { return Math.exp(-ea / RT(T)); }
  // A collision's energy along the line of centers: ½μ·vn² with μ = m/2, converted to kJ/mol.
  function collisionEnergy(vn) { return 0.25 * MASS * vn * vn / KB * R / 1000; }
  function particles(conc) { return Math.round(conc / PER_PARTICLE); }
  function volumeOf(s) { return s.volume === undefined ? 1 : s.volume; }
  function formOf(s) { return FORMS.indexOf(s.form) > 0 ? s.form : "mixed"; }
  function isSolid(s) { return formOf(s) !== "mixed"; }
  function rms(T) { return Math.sqrt(2 * KB * T / MASS); }

  // The pieces of a solid of n particles: [{count, cols, rows}], full squares first and the rest in a last piece.
  function pieces(n, form) {
    var width = PIECE[form] || Math.ceil(Math.sqrt(n)), list = [];
    for (var left = n; left > 0; left -= width * width) {
      var count = Math.min(left, width * width);
      list.push({count: count, cols: Math.min(count, width), rows: Math.ceil(count / width)});
    }
    return list;
  }
  // The exposed surface, in particle sides: a filled-in square piece has 2(cols + rows) sides on the outside, and a
  // last row that is not full does not change that.
  function exposed(n, form) { return pieces(n, form).reduce(function (sum, p) { return sum + 2 * (p.cols + p.rows); }, 0); }
  // Where the particles of a solid start: the pieces centered in an even grid of cells over the box.
  function solidSpots(n, form, width) {
    var list = pieces(n, form), cols = Math.ceil(Math.sqrt(list.length * width / BOX.h)), rows = Math.ceil(list.length / cols), spots = [];
    list.forEach(function (p, k) {
      var cx = (k % cols + 0.5) * width / cols, cy = (Math.floor(k / cols) + 0.5) * BOX.h / rows;
      for (var i = 0; i < p.count; i++) {
        spots.push([cx + (i % p.cols - (p.cols - 1) / 2) * 2 * RADIUS, cy + (Math.floor(i / p.cols) - (p.rows - 1) / 2) * 2 * RADIUS]);
      }
    });
    return spots;
  }

  // A new run: settings {conc, T, ea, catalyst, volume, form} and a seed (volume and form may be left out: the full
  // box, A mixed with B). Disks start at random places without overlapping, with speeds from the 2D Maxwell-Boltzmann
  // distribution, no net drift, and a kinetic temperature of exactly T. The A of a solid start in place, not moving.
  function createRun(settings, seed) {
    var random = rng(seed === undefined ? 1 : seed), n0 = particles(settings.conc), n = 2 * n0;
    var width = BOX.w * volumeOf(settings), spots = isSolid(settings) ? solidSpots(n0, settings.form, width) : null;
    var run = {
      settings: {conc: settings.conc, T: settings.T, ea: settings.ea, catalyst: !!settings.catalyst, volume: volumeOf(settings), form: formOf(settings)}, start: null,
      // width: the right wall. fixed: 1 for an A still held in the solid. random: for the speed of a C leaving it.
      width: width, fixed: new Uint8Array(n), random: random,
      n0: n0, n: n, x: new Float64Array(n), y: new Float64Array(n), vx: new Float64Array(n), vy: new Float64Array(n),
      kind: new Uint8Array(n), t: 0, nA: n0, collisions: 0, successes: 0, hits: [], wins: [], bins: new Array(BINS).fill(0),
      log: [], marks: [], halfAt: null, doneAt: null, nextLog: LOG_STEP, head: null, next: null
    };
    var d2 = 4 * RADIUS * RADIUS * 1.1;
    for (var i = 0; i < n; i++) {
      run.kind[i] = i < n0 ? 0 : 1;
      if (spots && i < n0) { run.fixed[i] = 1; run.x[i] = spots[i][0]; run.y[i] = spots[i][1]; continue; }
      for (var tries = 0; tries < 2000; tries++) {
        var x = RADIUS + random() * (width - 2 * RADIUS), y = RADIUS + random() * (BOX.h - 2 * RADIUS), ok = true;
        for (var j = 0; j < i && ok; j++) ok = (run.x[j] - x) * (run.x[j] - x) + (run.y[j] - y) * (run.y[j] - y) >= d2;
        if (ok) break;
      }
      run.x[i] = x; run.y[i] = y;
      thermal(run, i, settings.T);
    }
    var mx = 0, my = 0, moving = movers(run);
    for (i = 0; i < n; i++) { mx += run.vx[i] / moving; my += run.vy[i] / moving; }
    for (i = 0; i < n; i++) { if (!run.fixed[i]) { run.vx[i] -= mx; run.vy[i] -= my; } }
    scaleTo(run, settings.T);
    run.start = copy(run.settings);
    run.log.push(entry(run));
    return run;
  }
  // Gives particle i a random velocity at temperature T (Box-Muller: each component is normal with variance KB·T/m).
  function thermal(run, i, T) {
    var s = Math.sqrt(KB * T / MASS), u = Math.max(1e-12, run.random()), w = run.random();
    run.vx[i] = s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w);
    run.vy[i] = s * Math.sqrt(-2 * Math.log(u)) * Math.sin(2 * Math.PI * w);
  }
  // How many particles move: all of them, except the A still held in a solid.
  function movers(run) { return isSolid(run.settings) ? run.n - run.nA : run.n; }
  // The kinetic temperature: in 2D the average kinetic energy is KB·T per moving particle.
  function temperature(run) {
    var e = 0;
    for (var i = 0; i < run.n; i++) e += 0.5 * MASS * (run.vx[i] * run.vx[i] + run.vy[i] * run.vy[i]);
    return e / (movers(run) * KB);
  }
  function scaleTo(run, T) {
    var f = Math.sqrt(T / temperature(run));
    for (var i = 0; i < run.n; i++) { run.vx[i] *= f; run.vy[i] *= f; }
  }
  // A log entry, at time t (the scheduled time, within one substep of now) or now.
  function entry(run, t) { return [t === undefined ? run.t : t, run.nA, run.n0 - run.nA, run.collisions, run.successes]; }

  // Changes during a run. The box sits in a water bath: a new temperature scales every speed at once. Each change is
  // marked on the graph; a change before the run starts sets its starting conditions instead, and changes of the same
  // kind less than 1 s apart (a slider being dragged) share one mark.
  function mark(run, kind, text) {
    if (run.t === 0) { run.start = copy(run.settings); return; }
    var last = run.marks[run.marks.length - 1];
    if (last && last.kind === kind && run.t - last.t < 1) last.text = text;
    else run.marks.push({t: run.t, kind: kind, text: text});
  }
  function setTemperature(run, T) {
    if (T === run.settings.T) return;
    run.settings.T = T;
    scaleTo(run, T);
    mark(run, "T", fmt(T, 0) + " K");
  }
  function setBarrier(run, ea, catalyst) {
    catalyst = !!catalyst;
    if (ea === run.settings.ea && catalyst === run.settings.catalyst) return;
    var kind = catalyst !== run.settings.catalyst ? "catalyst" : "ea";
    run.settings.ea = ea;
    run.settings.catalyst = catalyst;
    mark(run, kind, kind === "catalyst" ? (catalyst ? t("Catalyst added") : t("Catalyst removed")) : "Ea " + fmt(ea, 1));
  }
  function copy(s) { return {conc: s.conc, T: s.T, ea: s.ea, catalyst: s.catalyst, volume: s.volume, form: s.form}; }

  // Moves the run on by dt seconds and returns its collisions between A and B: {x, y, ok} at the point of contact.
  function step(run, dt) {
    var events = [];
    if (run.doneAt !== null) return events;
    var left = Math.min(dt, MAX_TIME - run.t);
    while (left > 1e-12 && run.doneAt === null) {
      var h = Math.min(SUBSTEP, left);
      substep(run, h, events);
      left -= h;
      run.t = Math.round((run.t + h) * 1e9) / 1e9;
      while (run.t >= run.nextLog - 1e-9) { run.log.push(entry(run, run.nextLog)); run.nextLog = Math.round((run.nextLog + LOG_STEP) * 1e9) / 1e9; }
      if (run.nA === 0 || run.t >= MAX_TIME - 1e-9) {
        run.doneAt = run.t;
        var last = run.log[run.log.length - 1];
        if (last[0] < run.t) run.log.push(entry(run));
      }
    }
    var since = run.t - WINDOW;
    while (run.hits.length && run.hits[0] <= since) run.hits.shift();
    while (run.wins.length && run.wins[0] <= since) run.wins.shift();
    return events;
  }
  var CELL = 2 * RADIUS, COLS = Math.ceil(BOX.w / CELL), ROWS = Math.ceil(BOX.h / CELL);
  function substep(run, h, events) {
    var n = run.n, x = run.x, y = run.y, vx = run.vx, vy = run.vy, kind = run.kind, fixed = run.fixed, width = run.width, i;
    for (i = 0; i < n; i++) {
      x[i] += vx[i] * h; y[i] += vy[i] * h;
      if (x[i] < RADIUS) { x[i] = 2 * RADIUS - x[i]; vx[i] = Math.abs(vx[i]); }
      else if (x[i] > width - RADIUS) { x[i] = 2 * (width - RADIUS) - x[i]; vx[i] = -Math.abs(vx[i]); }
      if (y[i] < RADIUS) { y[i] = 2 * RADIUS - y[i]; vy[i] = Math.abs(vy[i]); }
      else if (y[i] > BOX.h - RADIUS) { y[i] = 2 * (BOX.h - RADIUS) - y[i]; vy[i] = -Math.abs(vy[i]); }
    }
    // A grid of cells one diameter wide, as linked lists: only disks in neighboring cells can touch.
    if (!run.head) { run.head = new Int32Array(COLS * ROWS); run.next = new Int32Array(n); }
    var head = run.head, next = run.next, cellOf = function (k) {
      var c = Math.min(COLS - 1, Math.max(0, Math.floor(x[k] / CELL))), r = Math.min(ROWS - 1, Math.max(0, Math.floor(y[k] / CELL)));
      return r * COLS + c;
    };
    head.fill(-1);
    for (i = 0; i < n; i++) { var c0 = cellOf(i); next[i] = head[c0]; head[c0] = i; }
    var ea = effectiveEa(run.settings.ea, run.settings.catalyst), d2max = 4 * RADIUS * RADIUS;
    for (i = 0; i < n; i++) {
      var ci = Math.min(COLS - 1, Math.max(0, Math.floor(x[i] / CELL))), ri = Math.min(ROWS - 1, Math.max(0, Math.floor(y[i] / CELL)));
      for (var dr = -1; dr <= 1; dr++) {
        var r = ri + dr;
        if (r < 0 || r >= ROWS) continue;
        for (var dc = -1; dc <= 1; dc++) {
          var c = ci + dc;
          if (c < 0 || c >= COLS) continue;
          for (var j = head[r * COLS + c]; j >= 0; j = next[j]) {
            if (j <= i) continue;
            var dx = x[j] - x[i], dy = y[j] - y[i], d2 = dx * dx + dy * dy;
            if (d2 >= d2max || d2 === 0) continue;
            var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vn = (vx[i] - vx[j]) * nx + (vy[i] - vy[j]) * ny;
            if (vn <= 0) continue; // already moving apart, or both held in the solid
            var held = fixed[i] || fixed[j];
            if (!held) {
              // Equal masses: an elastic collision swaps the velocity components along the line of centers.
              vx[i] -= vn * nx; vy[i] -= vn * ny; vx[j] += vn * nx; vy[j] += vn * ny;
              var push = (2 * RADIUS - d) / 2;
              x[i] -= nx * push; y[i] -= ny * push; x[j] += nx * push; y[j] += ny * push;
            } else {
              // One of them is held in the solid and does not move: the other one bounces off it.
              var m = fixed[i] ? j : i, side = fixed[i] ? 1 : -1;
              x[m] += side * nx * (2 * RADIUS - d); y[m] += side * ny * (2 * RADIUS - d);
              rebound(run, m, side * nx, side * ny);
            }
            if (kind[i] + kind[j] === 1) {
              // A with B: the collision energy along the line of centers decides whether they react.
              // Against the solid all of the moving particle's energy along that line counts (½mv², twice ½μv²), so
              // the energies follow the same exponential distribution with mean RT.
              var e = collisionEnergy(vn) * (held ? 2 : 1), ok = e >= ea;
              run.collisions++;
              run.hits.push(run.t + h);
              run.bins[Math.min(BINS - 1, Math.floor(e))]++;
              if (ok) {
                kind[i] = kind[i] === 0 ? 2 : 3; kind[j] = kind[j] === 0 ? 2 : 3;
                run.successes++;
                run.wins.push(run.t + h);
                run.nA--;
                if (held) release(run, fixed[i] ? i : j, fixed[i] ? nx : -nx, fixed[i] ? ny : -ny);
                if (run.halfAt === null && run.nA <= run.n0 / 2) run.halfAt = run.t + h;
              }
              events.push({x: x[i] + nx * RADIUS, y: y[i] + ny * RADIUS, ok: ok});
            }
          }
        }
      }
    }
  }

  // Particle i leaves the solid's surface in the direction (nx, ny). The solid is at the box's temperature and trades
  // energy with what hits it, so the speed is a fresh one for that temperature: away from the surface as in a gas
  // leaving a wall (Rayleigh), along it as in the box. Without this the fastest B would react first and the B left
  // over would be too slow. The box is then brought back to exactly its temperature.
  function rebound(run, i, nx, ny) {
    thermal(run, i, run.settings.T);
    var along = run.vy[i] * nx - run.vx[i] * ny, away = Math.sqrt(-2 * KB * run.settings.T / MASS * Math.log(Math.max(1e-12, run.random())));
    run.vx[i] = away * nx - along * ny;
    run.vy[i] = away * ny + along * nx;
    scaleTo(run, run.settings.T);
  }
  // An A of the solid has reacted: the C leaves the surface on the side it was hit from (nx, ny), with a random speed
  // for the box's temperature, and the box is brought back to exactly its temperature.
  function release(run, i, nx, ny) {
    run.fixed[i] = 0;
    thermal(run, i, run.settings.T);
    var away = run.vx[i] * nx + run.vy[i] * ny;
    if (away < 0) { run.vx[i] -= 2 * away * nx; run.vy[i] -= 2 * away * ny; }
    scaleTo(run, run.settings.T);
  }

  // Rates over the last 5 s (or since the start): A-B collisions per second, successful ones per second, and the
  // reaction rate in M/s (each success uses 0.01 M of B in the full box, more in a smaller one).
  function rates(run) {
    var span = Math.min(WINDOW, run.t);
    if (span <= 0) return {collisions: 0, successes: 0, rate: 0};
    return {collisions: run.hits.length / span, successes: run.wins.length / span, rate: conc(run.wins.length / span, run)};
  }
  // The concentration of that many particles, in the run's volume (the full box without a run).
  function conc(count, run) { return count * PER_PARTICLE / (run ? run.settings.volume : 1); }
  // The pressure of a gas squeezed to this volume, as a multiple of its pressure in the full box (Boyle's law).
  function pressureRatio(volume) { return 1 / volume; }

  // Text the page shows and speaks.
  function settingsText(s) {
    var v = {conc: fmt(s.conc, 2), T: fmt(s.T, 0), ea: fmt(s.ea, 1), cat: fmt(effectiveEa(s.ea, true), 1)};
    var text = s.catalyst ? t("{conc} M, {T} K, Ea {ea} kJ/mol with a catalyst (Ea {cat})", v) : t("{conc} M, {T} K, Ea {ea} kJ/mol", v);
    var form = {large: t("{settings}, solid A in one large piece", {settings: text}), medium: t("{settings}, solid A in medium pieces", {settings: text}), small: t("{settings}, solid A in small pieces", {settings: text})}[formOf(s)];
    if (form) text = form;
    return volumeOf(s) === 1 ? text : t("{settings}, squeezed to {volume} L", {settings: text, volume: fmt(volumeOf(s), 2)});
  }
  // A run by its starting conditions, noting changes made during it.
  function runText(run) { return run.marks.length ? t("{settings}, then changed", {settings: settingsText(run.start)}) : settingsText(run.start); }
  // The line under the volume slider, and the one under the menu for how A starts.
  function volumeText(s) {
    var n = particles(s.conc), v = {n: n, volume: fmt(volumeOf(s), 2), p: fmt(pressureRatio(volumeOf(s)), 2), c: fmt(s.conc / volumeOf(s), 2)};
    if (volumeOf(s) === 1) return t("For gases. A smaller volume squeezes the same particles together, which raises the pressure. A change starts a new run.");
    return isSolid(s) ? t("The same {n} B in {volume} L: the pressure is {p} times as high, and [B] = {c} M.", v)
      : t("The same {n} A and {n} B in {volume} L: the pressure is {p} times as high, and [A] = [B] = {c} M.", v);
  }
  function formText(s) {
    var n = particles(s.conc), form = formOf(s);
    if (form === "mixed") return t("A and B are both gases, or both dissolved. Choose a solid to test surface area.");
    if (form === "large") return t("All {n} A are held in one piece. B can hit only the ones at the surface.", {n: n});
    return t("The same {n} A, cut into {k} pieces: {ratio} times the exposed surface of one large piece.", {n: n, k: pieces(n, form).length, ratio: fmt(exposed(n, form) / exposed(n, "large"), 1)});
  }
  function percent(f) { return f >= 0.0995 ? fmt(f * 100, 0) + "%" : f >= 0.00995 ? fmt(f * 100, 1) + "%" : fmt(f * 100, 2) + "%"; }
  // What a screen reader hears for the box.
  function describeBox(run) {
    var r = rates(run), p = run.n0 - run.nA;
    var v = {T: fmt(run.settings.T, 0), t: fmt(run.t, 1), a: run.nA, p: p, volume: fmt(run.settings.volume, 2)};
    return (isSolid(run.settings) ? t("Box at {T} K after {t} s: {a} A particles held in the solid, {a} B, {p} C and {p} D particles moving around it.", v)
      : t("Box at {T} K after {t} s: {a} A and {a} B particles, {p} C and {p} D particles.", v)) + " " +
      (run.settings.volume === 1 ? "" : t("The piston holds the volume at {volume} L.", v) + " ") +
      t("In the last few seconds, about {hits} A-B collisions and {wins} successful collisions per second.", {hits: fmt(r.collisions, 0), wins: fmt(r.successes, 1)});
  }
  // What a screen reader hears for the graph.
  function describeGraph(run, xmax, ymax, earlier) {
    var text = t("Concentration versus time graph, 0 to {x} s, 0 to {y} M.", {x: fmt(xmax, 0), y: fmt(ymax, 1)}) + " ";
    if (run.t === 0) text += t("No data yet.");
    else {
      var g = {a0: fmt(conc(run.n0, run), 2), a: fmt(conc(run.nA, run), 2), c: fmt(conc(run.n0 - run.nA, run), 2), t: fmt(run.t, 1)};
      text += isSolid(run.settings) ? t("[B] falls from {a0} to {a} M and [C] rises from 0.00 to {c} M over {t} s.", g) : t("[A] falls from {a0} to {a} M and [C] rises from 0.00 to {c} M over {t} s.", g);
      if (run.halfAt !== null) text += " " + t("Half of A was used up at {t} s.", {t: fmt(run.halfAt, 1)});
    }
    if (run.marks.length) text += " " + t("Changes: {list}.", {list: run.marks.map(function (m) { return t("{change} at {t} s", {change: m.text, t: fmt(m.t, 1)}); }).join(", ")});
    (earlier || []).forEach(function (e) {
      var v = {n: e.number, run: runText(e), half: e.halfAt === null ? "" : fmt(e.halfAt, 1), a: fmt(conc(e.log[e.log.length - 1][1], e), 2), t: fmt(e.log[e.log.length - 1][0], 1)};
      text += " " + (e.halfAt !== null ? t("Earlier run {n} ({run}): half of A used up at {half} s.", v)
        : isSolid(e.settings) ? t("Earlier run {n} ({run}): [B] {a} M after {t} s.", v) : t("Earlier run {n} ({run}): [A] {a} M after {t} s.", v));
    });
    return text;
  }
  // The energy panel's sentence: predicted and measured fractions of successful collisions.
  // s: the conditions shown (the run's own unless given).
  function energyText(run, s) {
    s = s || run.settings;
    var ea = effectiveEa(s.ea, s.catalyst), f = fractionAbove(ea, s.T);
    var text = t("At {T} K, the average collision energy (RT) is {rt} kJ/mol.", {T: fmt(s.T, 0), rt: fmt(RT(s.T), 2)}) + " " +
      t("Collision theory predicts that {pct} of A-B collisions have at least Ea = {ea} kJ/mol.", {pct: percent(f), ea: fmt(ea, 1)});
    if (run.collisions) text += " " + t("So far this run, {wins} of {hits} A-B collisions ({pct}) were successful.", {wins: run.successes, hits: run.collisions, pct: percent(run.successes / run.collisions)});
    return text;
  }

  // Check your thinking: multiple choice, with feedback for each choice.
  var QUESTIONS = [
    {id: "temp", text: t("Raising the temperature speeds up the reaction mainly because"), answer: "fraction", choices: [
      {id: "more", text: t("the particles collide more often."), feedback: t("They do collide a little more often, but that is not the main reason. Compare the collisions per second with the successful ones at 300 K and at 500 K.")},
      {id: "fraction", text: t("a larger fraction of collisions have at least the activation energy."), feedback: t("Yes. Faster particles hit harder, so many more collisions get over the barrier. The collision energy graph shows the shaded tail growing.")},
      {id: "lower", text: t("the activation energy gets smaller."), feedback: t("Not quite. Temperature does not change Ea; watch the Ea line on the energy graphs stay put while you change the temperature.")},
      {id: "bigger", text: t("the particles get bigger."), feedback: t("Not quite. The particles stay the same size; only their speeds change.")}
    ]},
    {id: "conc", text: t("If you double the concentration of both A and B, the starting rate of successful collisions becomes about"), answer: "four", choices: [
      {id: "same", text: t("the same."), feedback: t("Not quite. Run 0.50 M and then 1.00 M and compare the successful collisions per second at the start.")},
      {id: "two", text: t("twice as fast."), feedback: t("Close, but each A now has twice as many B to hit, and there are twice as many A. Try 0.50 M and 1.00 M.")},
      {id: "four", text: t("four times as fast."), feedback: t("Yes. Twice as many A, each meeting twice as many B, gives about four times as many collisions, so rate = k[A][B].")},
      {id: "half", text: t("half as fast."), feedback: t("Not quite. More particles in the same box collide more often, not less.")}
    ]},
    {id: "cat", text: t("A catalyst speeds up the reaction because it"), answer: "pathway", choices: [
      {id: "energy", text: t("gives the particles more energy."), feedback: t("Not quite. The speeds do not change when you add the catalyst; the temperature stays the same.")},
      {id: "pathway", text: t("offers a pathway with a lower activation energy."), feedback: t("Yes. With a lower barrier, a larger fraction of the same collisions are successful. The catalyst is not used up.")},
      {id: "used", text: t("is used up as it reacts with A."), feedback: t("Not quite. A catalyst is not used up; it takes part and is given back.")},
      {id: "collide", text: t("makes the particles collide more often."), feedback: t("Not quite. Compare the collisions per second with and without the catalyst: about the same.")}
    ]},
    {id: "slope", text: t("As the reaction goes on, the [A] curve gets less steep because"), answer: "fewer", choices: [
      {id: "slow", text: t("the particles slow down."), feedback: t("Not quite. The box is held at its temperature, so the particles keep their speeds.")},
      {id: "fewer", text: t("fewer A and B particles are left to collide."), feedback: t("Yes. Fewer reactants means fewer A-B collisions each second, so fewer successful ones.")},
      {id: "ea", text: t("the activation energy rises."), feedback: t("Not quite. Ea stays the same during the run unless you change it.")},
      {id: "block", text: t("the products block A from reaching B."), feedback: t("Not quite. Products bounce around too, but the main change is that there are fewer A and B to meet.")}
    ]},
    {id: "surface", text: t("Crushing a solid reactant into small pieces speeds up the reaction because"), answer: "exposed", choices: [
      {id: "extra", text: t("there are more particles of the solid."), feedback: t("Not quite. Cutting the solid up does not add any A. Run one large piece and then small pieces, and compare how many A they start with.")},
      {id: "exposed", text: t("more of its particles are at the surface, where they can be hit."), feedback: t("Yes. Only particles at the surface can be hit, so more surface area gives more collisions each second. The success rate stays about the same.")},
      {id: "harder", text: t("the particles hit the solid harder."), feedback: t("Not quite. The temperature is the same, so the collisions are no harder. Compare the success rate with one large piece and with small pieces.")},
      {id: "lower", text: t("the solid needs less energy to react."), feedback: t("Not quite. Cutting up the solid does not change Ea. Watch the Ea line stay put.")}
    ]},
    {id: "pressure", text: t("Squeezing two gases into half the volume speeds up the reaction because"), answer: "closer", choices: [
      {id: "extra", text: t("the box holds more particles."), feedback: t("Not quite. No particles were added. The same A and B have less space, so their concentrations go up.")},
      {id: "harder", text: t("the higher pressure makes the particles move faster."), feedback: t("Not quite. Speed depends on the temperature, which has not changed. Compare the success rate at 1.00 L and at 0.50 L.")},
      {id: "closer", text: t("the same particles are closer together, so they collide more often."), feedback: t("Yes. Half the volume means twice the pressure and twice the concentration of each gas. Collisions come more often, and the success rate stays about the same.")},
      {id: "lower", text: t("a higher pressure lowers the activation energy."), feedback: t("Not quite. Ea does not depend on the pressure. Watch the Ea line stay put.")}
    ]}
  ];
  function check(answers) {
    return QUESTIONS.map(function (q) {
      var pick = answers[q.id];
      if (!pick) return {id: q.id, ok: false, text: t("No answer yet.")};
      var c = q.choices.filter(function (ch) { return ch.id === pick; })[0];
      return {id: q.id, ok: pick === q.answer, text: c.feedback};
    });
  }

  // Numbers as the page shows them: a minus sign (−), and never −0.00.
  function fmt(n, d) {
    d = d === undefined ? 2 : d;
    var s = (Math.abs(n) < 0.5 * Math.pow(10, -d) ? 0 : n).toFixed(d);
    return s.charAt(0) === "-" ? "−" + s.slice(1) : s;
  }
  // The logged data, for spreadsheets, with the run's volume (the full box without a run). A solid has no
  // concentration, so its column counts the particles left in it.
  function csv(log, run) {
    var solid = !!run && isSolid(run.settings);
    return [solid ? t("Time (s),A in the solid (particles),[B] (M),[C] (M),[D] (M),A-B collisions,Successful collisions") : t("Time (s),[A] (M),[B] (M),[C] (M),[D] (M),A-B collisions,Successful collisions")].concat(log.map(function (e) {
      var left = conc(e[1], run).toFixed(2), made = conc(e[2], run).toFixed(2);
      return [e[0].toFixed(2), solid ? e[1] : left, left, made, made, e[3], e[4]].join(",");
    })).join("\n") + "\n";
  }

  var api = {
    R: R, BOX: BOX, RADIUS: RADIUS, MASS: MASS, KB: KB, PER_PARTICLE: PER_PARTICLE, TEMP: TEMP, CONC: CONC, EA: EA, VOLUME: VOLUME, FORMS: FORMS, CATALYST: CATALYST, DH: DH,
    SUBSTEP: SUBSTEP, LOG_STEP: LOG_STEP, WINDOW: WINDOW, MAX_TIME: MAX_TIME, BINS: BINS, KINDS: KINDS, QUESTIONS: QUESTIONS,
    rng: rng, effectiveEa: effectiveEa, RT: RT, fractionAbove: fractionAbove, collisionEnergy: collisionEnergy, particles: particles, rms: rms,
    createRun: createRun, temperature: temperature, setTemperature: setTemperature, setBarrier: setBarrier, step: step, rates: rates, conc: conc,
    pieces: pieces, exposed: exposed, isSolid: isSolid, pressureRatio: pressureRatio, volumeText: volumeText, formText: formText,
    settingsText: settingsText, runText: runText, percent: percent, describeBox: describeBox, describeGraph: describeGraph, energyText: energyText, check: check, fmt: fmt, csv: csv
  };
  if (typeof document !== "undefined") {
    var root = document.querySelector('[data-zsa-activity="kinetics-lab"]');
    if (root) root.addEventListener("zsa-kn:request-model", function (event) { event.detail.receive(api); });
  }
  if (typeof module === "object" && module.exports) module.exports = api;
}());
