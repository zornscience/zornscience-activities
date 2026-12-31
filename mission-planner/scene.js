(function () {
  "use strict";
  // Mission Planner: the map, drawn on one canvas. Everything here is drawn by this file: the planets seen from above
  // their north poles, the ship, the paths and the labels. It draws only when lab.js asks, never on its own, so a
  // still page costs nothing on a slow Chromebook. Distances and paths are to scale; a planet that would be smaller
  // than a few pixels is drawn larger, and the page says so. Nothing here is needed to play: lab.js says it all in words.
  const root = document.querySelector('[data-zsa-activity="mission-planner"]');
  if (!root) return;
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const C = {path: "#7dd3fc", plan: "#fcd34d", old: "#a5b4fc", ring: "#8b9ad8", ink: "#f8fafc", soft: "#c7d2fe", flame: "#fb923c", good: "#86efac", v: "#67e8f9", f: "#fde047"};

  // ---- Coastlines, longitude and latitude, drawn by hand from an atlas and kept rough on purpose ----
  const LAND = [
    [-168, 66, -156, 71, -140, 70, -128, 70, -115, 68, -95, 69, -88, 68, -82, 69, -86, 64, -94, 59, -88, 56.5, -82, 55, -80, 51.5, -78, 56, -77, 61, -72, 61.5, -65, 59, -61, 55, -56, 52, -65, 50, -61, 46, -70, 43, -74, 40, -76, 35, -81, 31, -80, 25.5, -82, 28, -84, 30, -90, 29.5, -97, 27, -97, 21, -94, 18, -90, 20, -87, 21, -88, 16, -83, 15, -83, 10, -78, 9, -80, 7.5, -85, 10, -92, 14.5, -102, 18, -106, 22, -110, 27, -113, 31, -110, 23, -115, 30, -118, 34, -124, 40, -124, 48, -130, 54, -138, 59, -148, 60, -155, 57, -163, 55, -158, 59, -165, 62],
    [-73, 78, -60, 82, -32, 83.5, -18, 80, -20, 74, -25, 70, -38, 66, -43, 60, -50, 62, -54, 69, -60, 76],
    [-62, 66, -66, 62, -76, 64, -73, 68, -88, 71, -80, 73.5, -70, 71], [-90, 77, -75, 78.5, -62, 82, -85, 82.5, -95, 80], [-117, 70, -102, 69, -105, 73, -118, 72],
    [5, 60, 5, 62, 14, 68, 25, 71, 40, 67, 33, 66.5, 38, 64, 44, 66.5, 55, 68.5, 68, 69, 73, 72, 80, 73, 104, 77.5, 113, 74, 130, 71.5, 140, 73, 160, 70, 180, 69, 190, 66, 180, 63, 170, 60, 163, 59, 162, 56, 156, 51, 156, 58, 163, 62, 150, 59.5, 142, 59, 135, 54.5, 141, 52, 138, 46, 132, 43, 128, 39, 129, 35.5, 126, 35, 125, 39.5, 118, 39, 122, 37, 119, 35, 122, 31, 119, 25, 110, 21, 106, 19, 109, 12, 105, 9, 100, 13.5, 103, 2, 98, 9, 94, 16, 90, 22, 80, 15, 80, 10, 77, 8, 73, 17, 72, 21, 66, 25, 57, 26, 50, 30, 52, 25, 56, 25, 60, 22, 52, 16, 44, 12.5, 39, 21, 34.5, 28, 34, 32, 36, 36.5, 27, 37, 26, 40, 30, 41, 41, 41.5, 37, 45, 31, 46.5, 28, 43, 24, 40.5, 23, 37, 19, 41, 13, 45.5, 18, 40, 16, 38, 9, 44, 3, 43, -1, 37.5, -6, 36.5, -9, 38, -9, 43, -1, 44, -4, 48.5, 3, 51, 8, 54, 10, 57, 12, 55, 20, 54.5, 24, 58, 29, 60, 22, 61, 25, 65.5, 18, 62, 18, 59.5, 13, 55.5, 10, 59],
    [-5, 50, 1, 51.5, -2, 55, -2, 57.5, -6, 58, -5, 54.5, -4, 53], [-24, 65.5, -14, 65, -18, 63.5, -22, 64], [131, 32, 136, 35, 141, 38, 141, 41, 145, 43.5, 141, 45.5, 140, 40, 136, 37, 131, 34.5],
    [-6, 35.5, 10, 37, 11, 33.5, 20, 31, 32, 31, 35, 27, 43, 12, 51, 12, 42, 0, 9, 0, 9, 4, -7, 4.5, -13, 8, -17, 14, -17, 21, -10, 30],
    [-78, 8, -72, 12, -61, 10.5, -51, 4.5, -50, 0, -80, 0, -78, 4]
  ];
  // A repeatable list of numbers from 0 to 1, so the stars and craters are the same on every visit.
  function series(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  function sheet(size) { const c = document.createElement("canvas"); c.width = size; c.height = size; return c; }
  function sphere(g, r, stops) {
    const grad = g.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.05, 0, 0, r);
    stops.forEach(([at, color]) => grad.addColorStop(at, color));
    g.fillStyle = grad; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  }
  function earthPicture() {
    const R = 300, c = sheet(R * 2 + 8), g = c.getContext("2d"), next = series(77);
    g.translate(R + 4, R + 4);
    sphere(g, R, [[0, "#3f9df0"], [0.55, "#1d6fd1"], [1, "#0b3a86"]]);
    g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
    const land = g.createRadialGradient(0, 0, R * 0.12, 0, 0, R);
    [[0, "#e6edf0"], [0.2, "#b9c7ae"], [0.36, "#6f9f63"], [0.62, "#5f9d4d"], [0.78, "#8aa653"], [0.88, "#cfb36c"], [1, "#a08a4e"]].forEach(([at, color]) => land.addColorStop(at, color));
    LAND.forEach((list, index) => {
      g.beginPath();
      for (let i = 0; i < list.length; i += 2) {
        const r = Math.cos(list[i + 1] * DEG) * R, a = list[i] * DEG;
        g.lineTo(r * Math.cos(a), -r * Math.sin(a));
      }
      g.closePath(); g.fillStyle = index === 1 ? "#f1f7fb" : land; g.fill();
      g.lineWidth = 2; g.strokeStyle = "#ffffff30"; g.stroke();
    });
    // Sea ice around the pole, then streaks of cloud that follow the winds around it.
    g.beginPath();
    for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = R * (0.17 + 0.03 * Math.sin(3 * a + 1) + 0.018 * Math.sin(7 * a) + 0.008 * Math.sin(17 * a)); g.lineTo(r * Math.cos(a), r * Math.sin(a)); }
    g.fillStyle = "#f8fcffe6"; g.fill();
    // Each cloud is a row of soft puffs, so it has no hard edge.
    const puffs = [0.5, 0.8, 1].map(size => {
      const half = Math.round(26 * size), p = sheet(half * 2), q = p.getContext("2d"), soft = q.createRadialGradient(half, half, 0, half, half, half);
      soft.addColorStop(0, "#ffffff30"); soft.addColorStop(0.5, "#ffffff1a"); soft.addColorStop(1, "#ffffff00");
      q.fillStyle = soft; q.fillRect(0, 0, half * 2, half * 2);
      return p;
    });
    for (let i = 0; i < 30; i++) {
      const r = R * (0.34 + 0.6 * next()), a = next() * TAU, w = 0.14 + 0.5 * next(), lean = R * (0.2 * next() - 0.1), n = 20 + Math.round(70 * w);
      for (let k = 0; k <= n; k++) {
        const at = k / n, q = r + lean * at + R * 0.07 * (next() - 0.5), b = a + w * at, p = puffs[Math.floor(3 * next() * Math.sin(Math.PI * (0.15 + 0.7 * at)))];
        g.drawImage(p, q * Math.cos(b) - p.width / 2, q * Math.sin(b) - p.width / 2);
      }
    }
    g.restore();
    return {canvas: c, R, half: R + 4};
  }
  function moonPicture() {
    const R = 190, c = sheet(R * 2 + 8), g = c.getContext("2d"), next = series(4242);
    g.translate(R + 4, R + 4);
    sphere(g, R, [[0, "#e9e7e2"], [0.6, "#c3c0ba"], [1, "#85827d"]]);
    g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
    // Darker plains along one edge, then craters: a shadow side and a bright side.
    [[0.62, 0.5, 0.36], [0.86, 0.05, 0.3], [0.7, -0.45, 0.25]].forEach(([r, a, w]) => {
      g.fillStyle = "#77747040"; g.beginPath(); g.ellipse(R * r * Math.cos(a), R * r * Math.sin(a), R * w, R * w * 0.7, a, 0, TAU); g.fill();
    });
    for (let i = 0; i < 150; i++) {
      const d = Math.sqrt(next()) * R, a = next() * TAU, r = R * (0.012 + 0.075 * Math.pow(next(), 3)), x = d * Math.cos(a), y = d * Math.sin(a);
      g.fillStyle = "#6f6c6750"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.strokeStyle = "#ffffff70"; g.lineWidth = Math.max(1, r * 0.18); g.beginPath(); g.arc(x, y, r, 0.2, 2.6); g.stroke();
      g.strokeStyle = "#4a474360"; g.beginPath(); g.arc(x, y, r, 3.3, 5.8); g.stroke();
    }
    g.restore();
    return {canvas: c, R, half: R + 4};
  }
  function marsPicture() {
    const R = 90, c = sheet(R * 2 + 8), g = c.getContext("2d"), next = series(909);
    g.translate(R + 4, R + 4);
    sphere(g, R, [[0, "#f6a56b"], [0.6, "#d8693a"], [1, "#8c3416"]]);
    g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
    for (let i = 0; i < 16; i++) { const r = R * (0.45 + 0.5 * next()), a = next() * TAU; g.fillStyle = "#6d2a1445"; g.beginPath(); g.ellipse(r * Math.cos(a), r * Math.sin(a), R * (0.1 + 0.16 * next()), R * 0.07, a + 1.4, 0, TAU); g.fill(); }
    g.fillStyle = "#fff5ea"; g.beginPath();
    for (let i = 0; i <= 24; i++) { const r = R * (0.2 + 0.03 * Math.sin(i * 1.9)), a = i / 24 * TAU; g.lineTo(r * Math.cos(a), r * Math.sin(a)); }
    g.fill(); g.restore();
    return {canvas: c, R, half: R + 4};
  }
  function sky(w, h) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"), next = series(20270101);
    const base = g.createLinearGradient(0, 0, w * 0.4, h);
    base.addColorStop(0, "#0a0d2c"); base.addColorStop(0.55, "#070a20"); base.addColorStop(1, "#0d0a26");
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    [[0.82, 0.16, 0.5, "#4338ca3a"], [0.12, 0.86, 0.48, "#0e74902e"], [0.62, 0.9, 0.34, "#9d174d22"]].forEach(([x, y, r, color]) => {
      const m = Math.max(w, h) * r, grad = g.createRadialGradient(w * x, h * y, 0, w * x, h * y, m);
      grad.addColorStop(0, color); grad.addColorStop(1, color.slice(0, 7) + "00");
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
    });
    const n = Math.round(w * h / 5200);
    for (let i = 0; i < n; i++) {
      const s = next(), r = (s > 0.96 ? 1.5 : s > 0.8 ? 1 : 0.6) * Math.max(1, w / 900);
      g.fillStyle = ["#ffffff", "#dbeafe", "#fef3c7"][Math.floor(next() * 3)]; g.globalAlpha = 0.25 + 0.6 * next();
      g.beginPath(); g.arc(next() * w, next() * h, r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  function create(canvas, model) {
    const g = canvas.getContext("2d");
    let W = 0, H = 0, D = 1, back = null, pictures = null;
    function resize() {
      const box = canvas.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(40, Math.round(box.width)), h = Math.max(40, Math.round(box.height));
      if (w === W && h === H && d === D && back) return false;
      W = w; H = h; D = d; canvas.width = Math.round(W * D); canvas.height = Math.round(H * D);
      back = sky(canvas.width, canvas.height);
      return true;
    }
    const small = () => Math.min(W, H) < 420;
    const font = (size, weight) => (weight || 600) + " " + size + "px Inter, system-ui, sans-serif";

    // ---- The camera: world kilometers to pixels ----
    let cam = {x: 0, y: 0, k: 1, ox: 0, oy: 0};
    function look(x, y, half, ox, oy) { cam = {x, y, k: Math.min(W, H) / (2 * half), ox: ox || 0, oy: oy || 0}; }
    const X = x => W / 2 + cam.ox + (x - cam.x) * cam.k, Y = y => H / 2 + cam.oy - (y - cam.y) * cam.k;

    // ---- Pieces ----
    function text(words, x, y, color, size, align) {
      const s = size || (small() ? 12 : 14);
      g.font = font(s, 650); g.textAlign = align || "center"; g.textBaseline = "middle";
      const w = g.measureText(words).width;
      let left = g.textAlign === "left" ? x : g.textAlign === "right" ? x - w : x - w / 2;
      const moved = Math.max(6, Math.min(W - w - 6, left));
      x += moved - left; y = Math.max(s, Math.min(H - s, y));
      g.lineWidth = 4; g.strokeStyle = "#070a20d9"; g.lineJoin = "round"; g.strokeText(words, x, y);
      g.fillStyle = color || C.ink; g.fillText(words, x, y);
    }
    function line(points, color, width, dash, alpha) {
      if (points.length < 2) return;
      g.save(); g.globalAlpha = alpha === undefined ? 1 : alpha; g.lineWidth = width; g.strokeStyle = color; g.lineCap = "round"; g.lineJoin = "round"; g.setLineDash(dash || []);
      g.beginPath(); points.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); g.restore();
    }
    function ring(x, y, r, color, width, dash) { g.save(); g.setLineDash(dash || []); g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.restore(); }
    function glow(x, y, r, color, alpha) {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, color); grad.addColorStop(1, color + "00");
      g.save(); g.globalAlpha = alpha === undefined ? 1 : alpha; g.fillStyle = grad; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
    }
    // A planet: its picture turned to its own angle, a shadow on the side away from the Sun, and a rim of light.
    function body(which, x, y, r, turn, sun, rim) {
      if (!pictures) pictures = {earth: earthPicture(), moon: moonPicture(), mars: marsPicture()};
      const p = pictures[which];
      if (x < -r * 1.3 || x > W + r * 1.3 || y < -r * 1.3 || y > H + r * 1.3) return;
      if (rim) glow(x, y, r * 1.28 + 6, rim, 0.55);
      g.save(); g.translate(x, y);
      g.save(); g.rotate(-turn); g.imageSmoothingQuality = "high"; const s = r / p.R; g.drawImage(p.canvas, -p.half * s, -p.half * s, p.half * 2 * s, p.half * 2 * s); g.restore();
      const sx = Math.cos(sun), sy = -Math.sin(sun);
      const night = g.createLinearGradient(sx * r, sy * r, -sx * r, -sy * r);
      night.addColorStop(0, "#02041600"); night.addColorStop(0.46, "#02041620"); night.addColorStop(0.62, "#020416a0"); night.addColorStop(1, "#020416d8");
      g.fillStyle = night; g.beginPath(); g.arc(0, 0, r + 0.6, 0, TAU); g.fill();
      g.restore();
    }
    // The ship: a small probe with two solar wings and one engine. It always faces the way it is moving. Not to scale.
    function ship(x, y, heading, flame, size) {
      const s = (size || (small() ? 0.85 : 1.05));
      g.save(); g.translate(x, y); g.rotate(-heading); g.scale(s, s);
      if (flame > 0) {
        const L = 12 + 22 * flame, grad = g.createLinearGradient(-9, 0, -9 - L, 0);
        grad.addColorStop(0, "#fffbeb"); grad.addColorStop(0.3, "#fbbf24"); grad.addColorStop(1, "#f9731600");
        g.fillStyle = grad; g.beginPath(); g.moveTo(-9, -5); g.quadraticCurveTo(-9 - L * 0.5, -7, -9 - L, 0); g.quadraticCurveTo(-9 - L * 0.5, 7, -9, 5); g.fill();
      }
      g.lineWidth = 1.2; g.strokeStyle = "#0b1030";
      [-1, 1].forEach(side => {
        g.fillStyle = "#3b82f6"; g.beginPath(); g.rect(-4, side > 0 ? 7 : -19, 8, 12); g.fill(); g.stroke();
        g.strokeStyle = "#bfdbfe"; g.beginPath(); g.moveTo(-4, side * 13); g.lineTo(4, side * 13); g.stroke(); g.strokeStyle = "#0b1030";
      });
      g.fillStyle = "#94a3b8"; g.beginPath(); g.moveTo(-6, -3); g.lineTo(-10, -5.5); g.lineTo(-10, 5.5); g.lineTo(-6, 3); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#f8fafc"; g.beginPath(); g.moveTo(-6.5, -6.5); g.lineTo(4, -6.5); g.quadraticCurveTo(13, -4, 14, 0); g.quadraticCurveTo(13, 4, 4, 6.5); g.lineTo(-6.5, 6.5); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = C.flame; g.fillRect(-4, -6.5, 2.6, 13);
      g.fillStyle = "#1e3a8a"; g.beginPath(); g.arc(5, 0, 2.6, 0, TAU); g.fill();
      g.restore();
    }
    function arrow(x, y, dx, dy, color, name, sub) {
      const L = Math.hypot(dx, dy); if (L < 4) return;
      const a = Math.atan2(dy, dx), ex = x + dx, ey = y + dy;
      g.save(); g.strokeStyle = "#070a20"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
      g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y); g.lineTo(ex - 7 * Math.cos(a), ey - 7 * Math.sin(a)); g.stroke();
      g.beginPath(); g.moveTo(ex + 3 * Math.cos(a), ey + 3 * Math.sin(a)); g.lineTo(ex - 9 * Math.cos(a - 0.5), ey - 9 * Math.sin(a - 0.5)); g.lineTo(ex - 9 * Math.cos(a + 0.5), ey - 9 * Math.sin(a + 0.5)); g.fill(); g.restore();
      if (!name) return;
      const tx = ex + 15 * Math.cos(a), ty = ey + 15 * Math.sin(a);
      text(name, tx, ty, color, 17);
      if (sub) text(sub, tx + 9, ty + 6, color, 12);
    }
    function puff(x, y, k, color) { if (k <= 0 || k >= 1) return; ring(x, y, 6 + 34 * k, color, 3 * (1 - k) + 0.5); glow(x, y, 30 * (1 - k) + 4, color, 0.7 * (1 - k)); }
    function confetti(k) { // a goal: stars fly out from the middle once
      if (k <= 0 || k >= 1) return;
      const next = series(31337), colors = ["#fde047", "#86efac", "#7dd3fc", "#f9a8d4", "#fdba74"];
      g.save(); g.globalAlpha = Math.min(1, 2 * (1 - k));
      for (let i = 0; i < 70; i++) {
        const a = next() * TAU, far = (0.15 + 0.5 * next()) * Math.max(W, H), e = 1 - Math.pow(1 - k, 3), x = W / 2 + far * e * Math.cos(a), y = H * 0.45 + far * e * Math.sin(a) * 0.8 + 110 * k * k;
        g.fillStyle = colors[i % 5]; g.save(); g.translate(x, y); g.rotate(a + 7 * k); g.fillRect(-4, -2.5, 8, 5); g.restore();
      }
      g.restore();
    }
    // Dots along a path, one for each unit of time.
    function ticks(path, unit, place, color, upTo) {
      let next = unit;
      for (let i = 1; i < path.length && i <= upTo; i++) {
        while (path[i][0] >= next) {
          const a = path[i - 1], b = path[i], k = (next - a[0]) / (b[0] - a[0]), p = place([next, a[1] + k * (b[1] - a[1]), a[2] + k * (b[2] - a[2])]);
          g.fillStyle = color; g.beginPath(); g.arc(p[0], p[1], small() ? 2.4 : 3, 0, TAU); g.fill();
          next += unit;
        }
      }
    }
    const spread = f => 25 + 32 * Math.sqrt(Math.min(1, Math.max(0, f))); // never shorter than the ship is long

    // ---- Mission 1 ----
    function drawOrbit(s) {
      const R = model.R.earth, now = s.now;
      look(0, s.middle, s.half, W > 640 ? 34 : 0, W > 640 ? 0 : 20);
      const r = Math.max(R * cam.k, small() ? 9 : 12);
      body("earth", X(0), Y(0), r, 0.6 + (now ? now[0] : 0) / 86164 * TAU, 2.6, "#60a5fa");
      if (r > 60) { ring(X(0), Y(0), model.AIR * cam.k, "#93c5fd66", 1.5); }
      s.old.forEach(p => line(p.map(q => [X(q[1]), Y(q[2])]), C.old, 1.5, [2, 6], 0.55));
      if (s.plan) line(s.plan.map(q => [X(q[1]), Y(q[2])]), C.plan, 2.5, [3, 8], 0.95);
      const at = now || [0, 0, model.PARK, 0, 0];
      if (now) line(s.path.slice(0, s.index + 1).concat([now]).map(q => [X(q[1]), Y(q[2])]), C.path, 3.5);
      // The climb from the ground: not part of the game, so only a short dotted line.
      if (r > 60) line([[X(0), Y(R)], [X(0), Y(model.PARK)]], C.soft, 2, [2, 4]);
      const x = X(at[1]), y = Y(at[2]), v = Math.hypot(at[3], at[4]);
      if (s.push > 0) arrow(x - 14, y, -spread(s.push / 12) * 1.7, 0, C.flame);
      if (s.arrows && now) {
        const d = model.distance(now), f = model.field(d) / 9.82;
        arrow(x, y, now[3] / v * spread(v / 11) * 1.4, -now[4] / v * spread(v / 11) * 1.4, C.v, "v");
        arrow(x, y, -now[1] / d * spread(f) * 1.4, now[2] / d * spread(f) * 1.4, C.f, "F", "g");
      }
      ship(x, y, v > 0.01 ? Math.atan2(at[4], at[3]) : Math.PI, s.flame);
      if (r < 60) text(s.words.earth, X(0), Y(0) + r + 13, C.soft);
      if (s.fx === "ground") puff(x, y, s.fxTime, "#fdba74");
      if (s.fx === "air") puff(x, y, s.fxTime, "#fb923c");
    }

    // ---- Mission 2 ----
    // turn: the map is turned so the Moon starts low on the right and has room to move up and over.
    const TURN = -22 * DEG, CT = Math.cos(TURN), ST = Math.sin(TURN);
    const spin = (x, y) => [x * CT - y * ST, x * ST + y * CT];
    function drawMoon(s) {
      const t = s.now ? s.now[0] : 0, moon = model.moonAt(t), D0 = model.MOON_DISTANCE, km = 1 - (1 - s.near) * (1 - s.near);
      const [mx, my] = spin(moon[0], moon[1]), wide = D0 * 1.16, half = Math.exp((1 - km) * Math.log(wide) + km * Math.log(s.closeHalf));
      look(mx * km, (1 - km) * D0 * 0.14 + my * km, half, W > 640 ? W * 0.08 * (1 - km) : 0, W > 640 ? 0 : -9 * (1 - km)); // clear of the readouts on a laptop and of the Forces button on a phone
      // Close to the Moon the path is drawn as the Moon sees it: each old point moves along with the Moon.
      const place = q => { let x = q[1], y = q[2]; if (s.near > 0) { const m = model.moonAt(q[0]); x += s.near * (moon[0] - m[0]); y += s.near * (moon[1] - m[1]); } const p = spin(x, y); return [X(p[0]), Y(p[1])]; };
      if (s.near < 0.98) { g.save(); g.globalAlpha = 1 - s.near; ring(X(0), Y(0), D0 * cam.k, C.ring, 1.5, [2, 7]); g.restore(); }
      s.old.forEach(p => line(p.map(place), C.old, 1.5, [2, 6], 0.5 * (1 - s.near)));
      const re = Math.max(model.R.earth * cam.k, small() ? 9 : 12), rm = Math.max(model.R.moon * cam.k, small() ? 6 : 8);
      if (s.plan) { line(s.plan.map(place), C.plan, 2.5, [3, 8], 0.95); ticks(s.plan, 86400, place, C.plan, s.plan.length); }
      if (s.now) line(s.path.slice(0, s.index + 1).concat([s.now]).map(place), C.path, 3.5);
      if (s.now && s.near < 0.4) ticks(s.path, 86400, place, C.path, s.index);
      if (s.brakePlan) line(s.brakePlan.map(place), s.brakeGood ? C.good : C.plan, 2.5, [3, 8], 0.95);
      body("earth", X(0), Y(0), re, 0.6 + t / 86164 * TAU, 2.6, "#60a5fa");
      if (s.near < 0.9) text(s.words.earth, X(0), Y(0) + re + 13, C.soft);
      if (s.ghost) {
        const p = spin(s.ghost[0], s.ghost[1]), gx = X(p[0]), gy = Y(p[1]);
        ring(gx, gy, rm + 5, C.plan, 2, [4, 4]); g.save(); g.globalAlpha = 0.45; body("moon", gx, gy, rm, 0, 2.6); g.restore();
        text(s.words.ghost, gx, gy - rm - 16, C.plan);
      }
      body("moon", X(mx), Y(my), rm, t / model.MOON_PERIOD * TAU, 2.6);
      if (s.near < 0.6) { text(s.words.moon, X(mx), Y(my) + rm + 13, C.ink); if (!s.now) moonArrow(mx, my, rm); }
      if (s.now) {
        const q = spin(s.now[3], s.now[4]), p = place(s.now);
        let vx = q[0], vy = q[1];
        if (s.near > 0.5) { const f = model.fromMoon(s.now), w = spin(f[3], f[4]); vx = w[0]; vy = w[1]; }
        const v = Math.hypot(vx, vy), heading = Math.atan2(vy, vx) + (s.backward ? Math.PI : 0);
        if (s.arrows) {
          const toE = -model.GM.earth / Math.pow(model.distance(s.now), 3), dx = s.now[1] - moon[0], dy = s.now[2] - moon[1], toM = -model.GM.moon / Math.pow(Math.hypot(dx, dy), 3);
          const f = spin(toE * s.now[1] + toM * dx, toE * s.now[2] + toM * dy), size = Math.hypot(f[0], f[1]);
          arrow(p[0], p[1], vx / v * spread(v / 11) * 1.4, -vy / v * spread(v / 11) * 1.4, C.v, "v");
          arrow(p[0], p[1], f[0] / size * spread(size * 100) * 1.4, -f[1] / size * spread(size * 100) * 1.4, C.f, "F", "g");
        }
        ship(p[0], p[1], heading, s.flame);
        if (s.fx === "moon") puff(p[0], p[1], s.fxTime, "#e7e5e4");
        if (s.fx === "air") puff(p[0], p[1], s.fxTime, "#fb923c");
      }
      if (s.lens) lens(s);
    }
    function moonArrow(mx, my, rm) { // the way the Moon is going
      const a = Math.atan2(my, mx), r = model.MOON_DISTANCE * cam.k;
      g.save(); g.strokeStyle = C.ink; g.fillStyle = C.ink; g.lineWidth = 2.5; const from = a + (rm + 7) / r, to = from + 20 / r;
      g.beginPath(); for (let i = 0; i <= 6; i++) { const b = from + (to - from) * i / 6; g.lineTo(X(0) + r * Math.cos(b), Y(0) - r * Math.sin(b)); } g.stroke();
      const ex = X(0) + r * Math.cos(to), ey = Y(0) - r * Math.sin(to), d = -to - Math.PI / 2;
      g.beginPath(); g.moveTo(ex + 8 * Math.cos(d), ey + 8 * Math.sin(d)); g.lineTo(ex + 6 * Math.cos(d + 2.3), ey + 6 * Math.sin(d + 2.3)); g.lineTo(ex + 6 * Math.cos(d - 2.3), ey + 6 * Math.sin(d - 2.3)); g.fill(); g.restore();
    }
    // The zoomed-in view of Earth: the parking orbit, the ship and its burn.
    function lens(s) {
      const r = small() ? 50 : 78, x = r + 12, y = H - r - 12, k = r * 0.62 / model.PARK, p = spin(Math.cos(s.lens.angle * DEG), Math.sin(s.lens.angle * DEG));
      g.save(); g.fillStyle = "#070a20"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
      body("earth", x, y, model.R.earth * k, 0.6, 2.6, "#60a5fa");
      ring(x, y, model.PARK * k + 5, C.soft, 1.5, [3, 4]);
      const sx = x + p[0] * (model.PARK * k + 5), sy = y - p[1] * (model.PARK * k + 5), heading = Math.atan2(p[1], p[0]) + Math.PI / 2;
      if (s.lens.push > 0) arrow(sx, sy, Math.cos(heading) * (12 + 22 * s.lens.push), -Math.sin(heading) * (12 + 22 * s.lens.push), C.flame);
      ship(sx, sy, heading, s.flame, small() ? 0.6 : 0.8);
      g.restore();
      ring(x, y, r, "#a5b4fc", 2);
      text(s.words.zoom, x, y - r - (small() ? 9 : 11), C.soft, small() ? 12 : 13);
    }

    // ---- Mission 3 ----
    function drawMars(s) {
      look(0, 0, model.AU * 1.78, 0, 0);
      const place = q => [X(q[1]), Y(q[2])], day = s.day;
      ["earth", "mars"].forEach(name => {
        const pts = [], year = name === "earth" ? 365.26 : 686.98;
        for (let i = 0; i <= 72; i++) { const p = model.planetAt(name, model.FIRST_DAY + day + year * i / 72); pts.push([X(p[0]), Y(p[1])]); }
        line(pts, name === "earth" ? "#60a5fa" : "#fb923c", 1.5, [2, 6], 0.8);
      });
      glow(X(0), Y(0), small() ? 44 : 70, "#fbbf24", 0.6); glow(X(0), Y(0), small() ? 14 : 20, "#fffbeb", 1);
      g.fillStyle = "#fef3c7"; g.beginPath(); g.arc(X(0), Y(0), small() ? 8 : 11, 0, TAU); g.fill();
      text(s.words.sun, X(0), Y(0) + (small() ? 20 : 26), C.soft);
      s.old.forEach(p => line(p.map(place), C.old, 1.5, [2, 6], 0.5));
      if (s.plan) { line(s.plan.map(place), C.plan, 2.5, [3, 8], 0.95); ticks(s.plan, 30 * 86400, place, C.plan, s.plan.length); }
      if (s.now) { line(s.path.slice(0, s.index + 1).concat([s.now]).map(place), C.path, 3.5); ticks(s.path, 30 * 86400, place, C.path, s.index); }
      const e = model.planetAt("earth", model.FIRST_DAY + day), m = model.planetAt("mars", model.FIRST_DAY + day), r = small() ? 9 : 13;
      if (s.ghost) { const x = X(s.ghost[0]), y = Y(s.ghost[1]); ring(x, y, r + 3, C.plan, 2, [4, 4]); g.save(); g.globalAlpha = 0.5; body("mars", x, y, r - 2, 0, Math.atan2(-s.ghost[1], -s.ghost[0])); g.restore(); text(s.words.ghost, x, y - r - 14, C.plan); }
      body("earth", X(e[0]), Y(e[1]), r, 0.6, Math.atan2(-e[1], -e[0]), "#60a5fa");
      body("mars", X(m[0]), Y(m[1]), r - 2, 0, Math.atan2(-m[1], -m[0]), "#fb923c");
      text(s.words.earth, X(e[0]), Y(e[1]) + r + 13, C.ink); text(s.words.mars, X(m[0]), Y(m[1]) + r + 12, C.ink);
      const at = s.now ? [s.now[1], s.now[2], s.now[3], s.now[4]] : e, x = X(at[0]), y = Y(at[1]), v = Math.hypot(at[2], at[3]);
      if (!s.now && s.push > 0) arrow(x, y, at[2] / v * (26 + 30 * s.push), -at[3] / v * (26 + 30 * s.push), C.flame);
      if (s.now) {
        if (s.arrows) {
          const d = Math.hypot(at[0], at[1]);
          arrow(x, y, at[2] / v * spread(v / 40) * 1.4, -at[3] / v * spread(v / 40) * 1.4, C.v, "v");
          arrow(x, y, -at[0] / d * spread(Math.pow(model.AU / d, 2)) * 1.4, at[1] / d * spread(Math.pow(model.AU / d, 2)) * 1.4, C.f, "F", "g");
        }
        ship(x, y, Math.atan2(at[3], at[2]), s.flame);
      }
    }

    function draw(s) {
      if (!W) resize();
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); g.setTransform(D, 0, 0, D, 0, 0);
      (s.mission === "orbit" ? drawOrbit : s.mission === "moon" ? drawMoon : drawMars)(s);
      if (s.party) confetti(s.party);
    }
    return {resize, draw};
  }
  root.addEventListener("zsa-mp:request-scene", event => event.detail.receive({create}));
}());
