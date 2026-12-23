(function () {
  "use strict";
  // Building Elements Lab: the picture of the atom, drawn on a canvas. It holds no science and no words: lab.js tells it
  // the protons, the neutrons and the electrons in each box, and gives the canvas its text name. Protons (red) and
  // neutrons (gray) pack into a nucleus. Each sublevel is a colored glow made of many faint dots in the general shape of
  // its orbitals (round for s, two lobes for p, four lobes for d), wider for a higher energy level, with one bright spark
  // for each electron that keeps jumping inside its glow. Nothing is to scale (the page says so in About this model).
  // With reduced motion the picture is drawn once for each change and nothing moves.
  // Reaches lab.js through the "zsa-be:request-scene" event on the root. Its scatter comes from the model's seeded
  // generator, so the same atom always looks the same.
  const root = document.querySelector('[data-zsa-activity="building-elements-lab"]');
  if (!root) return;
  const SIZE = 440, MID = SIZE / 2;                      // the drawing's own units
  const RING = [0, 78, 116, 158, 200];                   // how far out each energy level reaches
  const COLORS = {s: [56, 189, 248], p: [192, 132, 252], d: [250, 204, 21]};
  const TURN = {p: [0, Math.PI / 2, Math.PI * 0.75], d: [0, Math.PI / 4, Math.PI / 8, Math.PI * 3 / 8, Math.PI * 3 / 16]};
  const DOTS = 170;                                      // faint dots for each electron

  function create(canvas, o) {
    const ctx = canvas.getContext("2d"), haze = document.createElement("canvas"), reduced = o.reduced;
    const rand = o.random(29);
    const gauss = () => (rand() + rand() + rand() + rand() - 2) / 2;     // about -1 to 1, most near 0
    let balls = [], electrons = [], sparks = [], scale = 1, zoom = 1, zoomTo = 1, lit = -1, litUntil = 0, now = 0, frame = 0, hazeDirty = true, mood = "calm";

    // ---- Sprites: one soft round picture for each color, drawn many times ----
    function sprite(size, stops) {
      const c = document.createElement("canvas"); c.width = c.height = size;
      const g = c.getContext("2d"), fill = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      stops.forEach(([at, color]) => fill.addColorStop(at, color));
      g.fillStyle = fill; g.fillRect(0, 0, size, size);
      return c;
    }
    const rgba = (c, a) => "rgba(" + c.join(",") + "," + a + ")";
    const soft = {}, bright = {};
    Object.keys(COLORS).forEach(k => {
      soft[k] = sprite(64, [[0, rgba(COLORS[k], 0.5)], [0.4, rgba(COLORS[k], 0.18)], [1, rgba(COLORS[k], 0)]]);
      bright[k] = sprite(48, [[0, "rgba(255,255,255,1)"], [0.16, "rgba(255,255,255,1)"], [0.3, rgba(COLORS[k], 0.75)], [1, rgba(COLORS[k], 0)]]);
    });
    function ball(light, middle, dark) {
      const c = document.createElement("canvas"); c.width = c.height = 64;
      const g = c.getContext("2d"), fill = g.createRadialGradient(22, 19, 2, 32, 32, 31);
      fill.addColorStop(0, light); fill.addColorStop(0.45, middle); fill.addColorStop(1, dark);
      g.fillStyle = fill; g.beginPath(); g.arc(32, 32, 30.5, 0, Math.PI * 2); g.fill();
      return c;
    }
    const pictures = {p: ball("#ffc2b8", "#f04438", "#8f1414"), n: ball("#ffffff", "#a3b1c6", "#46546b")};
    const heart = sprite(256, [[0, "rgba(255,214,150,.55)"], [0.35, "rgba(255,150,110,.22)"], [1, "rgba(255,150,110,0)"]]);

    // ---- Where things go ----
    function layout(p, n) {
      const count = p + n, r = count <= 6 ? 13 : Math.max(6.2, 13 - (count - 6) * 0.13), step = r * (count > 30 ? 0.86 : 0.8), kinds = [];
      let placed = 0;
      for (let k = 0; k < count; k++) {
        if (Math.round((k + 1) * p / count) > placed) { kinds.push("p"); placed++; } else kinds.push("n");
      }
      return kinds.map((kind, k) => {
        const far = count === 1 ? 0 : step * Math.sqrt(k + 0.35), angle = k * 2.39996;
        return {kind, x: far * Math.cos(angle), y: far * Math.sin(angle), r, far};
      });
    }
    // A random place inside one orbital's glow.
    function place(e) {
      const R = RING[e.n];
      if (e.type === "s") { const a = rand() * Math.PI * 2, d = Math.abs(R * (0.74 + gauss() * 0.24)); return [d * Math.cos(a), d * Math.sin(a)]; }
      const lobes = e.type === "p" ? 2 : 4;
      const a = TURN[e.type][e.box] + Math.floor(rand() * lobes) * Math.PI * 2 / lobes;
      const along = R * (0.7 + gauss() * 0.3), across = R * gauss() * (e.type === "p" ? 0.24 : 0.13);
      return [along * Math.cos(a) - across * Math.sin(a), along * Math.sin(a) + across * Math.cos(a)];
    }

    // ---- What lab.js calls ----
    // atom: {p, n, boxes, sublevels, start}; from: the point (in page pixels) a dropped particle comes from.
    function set(atom, from) {
      const slots = layout(atom.p, atom.n), start = from ? local(from) : [0, MID / zoom];
      ["p", "n"].forEach(kind => {
        const want = slots.filter(s => s.kind === kind), have = balls.filter(b => b.kind === kind && !b.gone);
        want.forEach((s, i) => {
          if (have[i]) Object.assign(have[i], {tx: s.x, ty: s.y, tr: s.r, far: s.far});
          else balls.push({kind, x: start[0] + gauss() * 14, y: start[1] + gauss() * 14, tx: s.x, ty: s.y, r: s.r, tr: s.r, far: s.far, swing: rand() * 6.3, alpha: 1});
        });
        have.slice(want.length).forEach(b => { const a = rand() * 6.3; b.gone = true; b.tx = b.x + 130 * Math.cos(a); b.ty = b.y + 130 * Math.sin(a); });
      });
      const next = [];
      atom.sublevels.forEach((s, i) => {
        for (let box = 0; box < s.boxes; box++) for (let k = 0; k < atom.boxes[atom.start[i] + box]; k++) {
          const id = i + ":" + box + ":" + k;
          const old = electrons.find(e => e.id === id);
          if (old) { next.push(old); continue; }
          const e = {id, sub: i, n: s.n, type: s.type, box, beat: rand(), spot: null, dots: []};
          e.spot = place(e);
          for (let d = 0; d < DOTS; d++) e.dots.push(place(e));
          next.push(e);
          if (!reduced) flash(i);
        }
      });
      if (next.length !== electrons.length || next.some((e, i) => e !== electrons[i])) hazeDirty = true;
      electrons = next;
      // Zoom in on a small atom, so the picture always fills the stage.
      const outer = electrons.reduce((m, e) => Math.max(m, RING[e.n]), 0);
      zoomTo = outer ? Math.min(1.8, 220 / outer) : 2.1;
      if (reduced) {
        balls = balls.filter(b => !b.gone);
        balls.forEach(b => { b.x = b.tx; b.y = b.ty; b.r = b.tr; });
        zoom = zoomTo;
      }
      wake();
    }
    function flash(i) { lit = i; litUntil = now + 900; }
    function highlight(i) { lit = i; litUntil = i < 0 ? 0 : Infinity; wake(); }
    function setMood(value) { mood = value; wake(); }
    // A ring of sparks for a finished atom or a right answer.
    function burst() {
      if (reduced) return;
      const colors = Object.keys(COLORS);
      for (let i = 0; i < 70; i++) {
        const a = rand() * Math.PI * 2, v = 90 + rand() * 210;
        sparks.push({x: 0, y: 0, vx: v * Math.cos(a), vy: v * Math.sin(a), life: 1, color: colors[i % 3], size: 7 + rand() * 13});
      }
      wake();
    }
    function local(point) {
      const box = canvas.getBoundingClientRect(), s = Math.min(box.width, box.height) / SIZE * zoom || 1;
      return [(point.x - box.left - box.width / 2) / s, (point.y - box.top - box.height / 2) / s];
    }
    function resize() {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const ratio = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(box.width * ratio); canvas.height = Math.round(box.height * ratio);
      scale = Math.min(canvas.width, canvas.height) / SIZE;
      wake();
    }

    // ---- Drawing ----
    // The haze changes only when an electron does, so it is painted once and reused.
    function paintHaze() {
      hazeDirty = false;
      haze.width = haze.height = SIZE;
      const g = haze.getContext("2d");
      // Dots are laid over each other, not added up, so a crowded glow keeps its own color and never turns white.
      const share = Math.max(0.17, Math.min(0.26, 0.62 / Math.sqrt(electrons.length || 1)));
      electrons.forEach(e => {
        const size = e.type === "s" ? 38 : e.type === "p" ? 34 : 28;
        g.globalAlpha = share * (e.type === "s" ? 1 : e.type === "p" ? 0.55 : 0.75);
        e.dots.forEach(([x, y]) => g.drawImage(soft[e.type], MID + x - size / 2, MID + y - size / 2, size, size));
      });
    }
    function draw(step) {
      if (hazeDirty) paintHaze();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const s = scale * zoom, breathe = reduced ? 1 : 1 + Math.sin(now / 900) * 0.012;
      const shake = mood === "off" && !reduced ? Math.sin(now / 38) * 1.6 : 0;
      ctx.setTransform(s, 0, 0, s, canvas.width / 2 + shake * scale, canvas.height / 2);
      ctx.globalCompositeOperation = "lighter";
      if (electrons.length) { ctx.globalAlpha = 0.95; const w = SIZE * breathe; ctx.drawImage(haze, -w / 2, -w / 2, w, w); }
      if (lit >= 0 && now < litUntil) {
        ctx.globalAlpha = 0.3;
        electrons.forEach(e => { if (e.sub === lit) e.dots.forEach(([x, y], i) => { if (i % 6 === 0) ctx.drawImage(soft[e.type], x - 17, y - 17, 34, 34); }); });
      }
      // The nucleus
      if (balls.length) { ctx.globalAlpha = 0.9; const w = 190 + (reduced ? 0 : Math.sin(now / 500) * 8); ctx.drawImage(heart, -w / 2, -w / 2, w, w); }
      ctx.globalCompositeOperation = "source-over";
      // The outer particles first, so the middle of the nucleus sits on top like a ball.
      balls.sort((a, b) => b.far - a.far);
      balls.forEach(b => {
        const sway = reduced ? 0 : 0.5;
        ctx.globalAlpha = Math.max(0, b.alpha);
        ctx.drawImage(pictures[b.kind], b.x - b.r + sway * Math.sin(now / 260 + b.swing), b.y - b.r + sway * Math.cos(now / 310 + b.swing), b.r * 2, b.r * 2);
      });
      // One spark for each electron: it fades out in one place and in again in another.
      ctx.globalCompositeOperation = "lighter";
      electrons.forEach(e => {
        let light = 1;
        if (!reduced) {
          e.beat += step * 0.62;
          if (e.beat >= 1) { e.beat %= 1; e.spot = place(e); }
          light = Math.sin(e.beat * Math.PI);
        }
        const w = 20 / Math.sqrt(zoom);
        ctx.globalAlpha = light;
        ctx.drawImage(bright[e.type], e.spot[0] - w / 2, e.spot[1] - w / 2, w, w);
      });
      sparks.forEach(k => {
        ctx.globalAlpha = Math.max(0, k.life);
        ctx.drawImage(bright[k.color], k.x - k.size / 2, k.y - k.size / 2, k.size, k.size);
      });
      ctx.globalAlpha = 1;
    }
    function move(step) {
      const ease = 1 - Math.pow(0.0009, step);
      zoom += (zoomTo - zoom) * ease;
      balls.forEach(b => { b.x += (b.tx - b.x) * ease; b.y += (b.ty - b.y) * ease; b.r += (b.tr - b.r) * ease; if (b.gone) b.alpha -= step * 2.6; });
      balls = balls.filter(b => b.alpha > 0);
      sparks.forEach(k => { k.x += k.vx * step; k.y += k.vy * step; k.vx *= 1 - step; k.vy *= 1 - step; k.life -= step * 0.95; });
      sparks = sparks.filter(k => k.life > 0);
    }
    function tick(time) {
      const step = Math.min(0.05, Math.max(0, (time - now) / 1000));
      now = time;
      if (!reduced) move(step);
      draw(step);
      frame = reduced || !canvas.offsetParent ? 0 : requestAnimationFrame(tick);
    }
    function wake() { if (!frame) frame = requestAnimationFrame(tick); }

    new ResizeObserver(resize).observe(canvas);
    resize();
    return Object.freeze({set, burst, highlight, setMood});
  }
  root.addEventListener("zsa-be:request-scene", event => event.detail.receive({create}));
}());
