"use strict";
// Video Analysis Lab: the fits, the scale, recovering g and the rolling speed from the clips' own truth data, the clip
// sheets on disk, and the page's text and wiring. Expected values (g = 9.80 m/s², 1.40 m/s) are written out here from
// clips/make_clips.py, not taken from the model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../video-analysis-lab/model.js");
const data = require("../../video-analysis-lab/data.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const truth = JSON.parse(read("video-analysis-lab/clips/truth.json"));

// WebP canvas size from the file header (VP8X, VP8 or VP8L).
function webpSize(file) {
  const b = fs.readFileSync(path.join(ROOT, file));
  assert.equal(b.toString("ascii", 0, 4), "RIFF");
  assert.equal(b.toString("ascii", 8, 12), "WEBP");
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === "VP8L") { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

// ---- The math -----------------------------------------------------------------------------------------------------
test("video analysis: the straight line and parabola fits recover exact data, and refuse too few points", () => {
  const ts = [0, 0.1, 0.2, 0.3, 0.4];
  const lin = m.fitLinear(ts, ts.map(t => 1.4 * t + 0.2));
  assert.equal(lin.kind, "linear");
  assert.ok(Math.abs(lin.m - 1.4) < 1e-9 && Math.abs(lin.b - 0.2) < 1e-9);
  assert.ok(Math.abs(lin.r2 - 1) < 1e-12);
  const quad = m.fitQuadratic(ts, ts.map(t => -4.9 * t * t + 0.5 * t + 1.55));
  assert.ok(Math.abs(quad.accel + 9.8) < 1e-9 && Math.abs(quad.B - 0.5) < 1e-9 && Math.abs(quad.C - 1.55) < 1e-9);
  assert.ok(Math.abs(m.evaluate(quad, 0.25) - (-4.9 * 0.0625 + 0.125 + 1.55)) < 1e-9);
  assert.equal(m.fitLinear([0.1], [1]), null);
  assert.equal(m.fitQuadratic([0.1, 0.2], [1, 2]), null);
  assert.equal(m.fitLinear([0.1, 0.1, 0.1], [1, 2, 3]), null);
  assert.equal(m.fit("none", ts, ts), null);
  assert.ok(Number.isNaN(m.evaluate(null, 1)));
  // Noisy data still gives an r² below 1.
  assert.ok(m.fitLinear(ts, [0, 0.15, 0.27, 0.46, 0.55]).r2 < 1);
});

test("video analysis: the ruler scale, meters with y up, time with slow motion, and the number formats", () => {
  assert.equal(m.scale({a: [0, 0], b: [300, 400], length: 1}), 1 / 500);
  assert.equal(m.scale({a: [5, 5], b: [6, 5], length: 1}), null, "ends on top of each other");
  assert.equal(m.scale({a: [0, 0], b: [100, 0], length: 0}), null);
  assert.equal(m.scale({a: [0, 0], b: [100, 0], length: NaN}), null);
  assert.deepEqual(m.toMeters([150, 50], [50, 250], 0.01), [1, 2]);
  assert.equal(m.time(6, 30, 4), 0.05);
  assert.equal(m.time(30, 60), 0.5);
  assert.deepEqual(m.SLOW, [1, 4, 8]);
  assert.ok(m.FILE_FPS.includes(30) && m.FILE_FPS.includes(240));
  assert.equal(m.fmt(-9.8, 2), "−9.80");
  assert.equal(m.fmt(-0.0001, 3), "0.000");
  assert.equal(m.plain(-1.25, 3), "-1.250");
  assert.equal(m.plain(-0.0001, 3), "0.000");
  const rows = m.rows({4: [60, 100], 2: [50, 100]}, [50, 200], 0.01, 60, 1);
  assert.deepEqual(rows.map(r => r[0]), [2, 4]);
  assert.equal(m.table(rows, ["Frame", "t (s)", "x (m)", "y (m)"], "\t"), "Frame\tt (s)\tx (m)\ty (m)\n2\t0.0333\t0.000\t1.000\n4\t0.0667\t0.100\t1.000\n");
  assert.equal(m.table([], ["a", "b", "c", "d"], ","), "a,b,c,d\n");
  // Axis ranges and ticks.
  const r = m.range([0.2, 1.5]);
  assert.ok(r[0] <= 0 && r[0] > -0.2 && r[1] > 1.5, String(r));
  assert.deepEqual(m.range([]), [0, 1]);
  const tk = m.ticks(0, 1.6);
  assert.ok(tk.values.length >= 4 && tk.values.length <= 9 && tk.values[0] === 0);
  // The back link only goes to https zornscience.org.
  assert.equal(m.safeFrom("https://zornscience.org/es/science/x/"), "https://zornscience.org/es/science/x/");
  for (const bad of ["http://zornscience.org/", "https://evil.example/", "https://zornscience.org.evil.example/", "https://a@zornscience.org/",
    "https://zornscience.org:8443/", "javascript:alert(1)", "", null]) assert.equal(m.safeFrom(bad), null, String(bad));
});

// ---- The clips ----------------------------------------------------------------------------------------------------
test("video analysis: the clip metadata matches truth.json and the WebP sheets on disk", () => {
  assert.deepEqual(m.CLIPS.map(c => c.id), ["drop", "projectile"]);
  for (const c of m.CLIPS) {
    const t = truth[c.id];
    assert.equal(c.file, "clips/" + t.file);
    for (const k of ["fps", "frames", "width", "height"]) assert.equal(c[k], t[k], c.id + " " + k);
    assert.equal(t.truth.length, c.frames);
    const [w, h] = webpSize("video-analysis-lab/" + c.file);
    assert.equal(w, c.width * c.cols, c.id + " sheet width");
    assert.equal(h, c.height * Math.ceil(c.frames / c.cols), c.id + " sheet height");
    assert.ok(fs.statSync(path.join(ROOT, "video-analysis-lab", c.file)).size < 120000, c.id + " stays small");
    assert.equal(m.clip(c.id), c);
    // The ruler starts away from the meter stick, so lining it up is the student's job.
    const stick = t.stick, sLen = Math.hypot(stick[1][0] - stick[0][0], stick[1][1] - stick[0][1]);
    assert.equal(sLen / t.pixelsPerMeter, 1, c.id + " stick is 1 m");
    const near = p => stick.some(s => Math.hypot(p[0] - s[0], p[1] - s[1]) < 15);
    assert.ok(!near(c.ruler.a) && !near(c.ruler.b), c.id);
    assert.equal(c.ruler.length, 1);
  }
  assert.equal(m.clip("nope"), null);
  assert.deepEqual(m.clip("drop").fits, {x: "none", y: "quadratic"});
  assert.deepEqual(m.clip("projectile").fits, {x: "linear", y: "quadratic"});
});

test("video analysis: marking the ball's true center gives g = 9.80 m/s² and a rolling speed of 1.40 m/s", () => {
  // Calibrating on the stick: meters per pixel from its two ends.
  const mpp = id => m.scale({a: truth[id].stick[0], b: truth[id].stick[1], length: 1});
  // Falling ball: every second frame from just after release to just before the floor.
  const d = truth.drop, dFrames = [];
  for (let f = Math.ceil(d.release * d.fps) + 1; f / d.fps < d.impact - 0.01; f += 2) dFrames.push(f);
  assert.ok(dFrames.length >= 12, String(dFrames.length));
  const dp = {};
  dFrames.forEach(f => { dp[f] = d.truth[f]; });
  const dr = m.rows(dp, m.clip("drop").origin, mpp("drop"), d.fps, 1);
  const g = m.fitQuadratic(dr.map(r => r[1]), dr.map(r => r[3]));
  assert.equal(m.fmt(g.accel, 2), "−9.80");
  assert.ok(g.r2 > 0.9999);
  // Ball rolling off the table: the airborne frames.
  const p = truth.projectile, pp = {};
  for (let f = Math.ceil(p.leaveTable * p.fps) + 1; f / p.fps < p.land - 0.01; f++) pp[f] = p.truth[f];
  const pr = m.rows(pp, m.clip("projectile").origin, mpp("projectile"), p.fps, 1);
  assert.ok(pr.length >= 15, String(pr.length));
  const vx = m.fitLinear(pr.map(r => r[1]), pr.map(r => r[2]));
  const ay = m.fitQuadratic(pr.map(r => r[1]), pr.map(r => r[3]));
  assert.equal(m.fmt(vx.m, 3), "1.400");
  assert.equal(m.fmt(ay.accel, 2), "−9.80");
  assert.equal(p.speed, 1.4);
  // The origin sits on the floor at the table's edge, so as the ball leaves, its center is the table height plus its
  // radius (0.85 m + 0.03 m) above the origin and x is about 0.
  assert.ok(Math.abs(m.evaluate(ay, p.leaveTable) - 0.88) < 0.01, String(m.evaluate(ay, p.leaveTable)));
  assert.ok(Math.abs(m.evaluate(vx, p.leaveTable)) < 0.01, String(m.evaluate(vx, p.leaveTable)));
  // The teacher notes give the same answers.
  const notes = teacherKey("video-analysis-lab");
  for (const s of ["9.80 m/s²", "1.40 m/s", "60 frames per second"]) assert.ok(keyHas(notes, s), s);
});

// ---- The page -----------------------------------------------------------------------------------------------------
test("video analysis: every English string in lab.js and index.html has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("video-analysis-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\btr\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\btr\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  assert.ok(used.size >= 20, String(used.size));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  const page = read("video-analysis-lab/index.html");
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  const decode = s => s.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
  assert.deepEqual(texts.concat(labels).map(decode).filter(s => !Object.hasOwn(es, s)), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
    assert.notEqual(sp.trim(), "", en);
  }
  assert.equal(es["Video Analysis Lab"], "Laboratorio de análisis de video");
});

test("video analysis: the Spanish terms are used and listed in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["cuadro", "cuadros por segundo", "cámara lenta", "regla", "origen", "ajuste", "parábola", "línea recta", "cruz",
    "aceleración", "velocidad", "copiar datos", "descargar csv"]) assert.ok(all.includes(term), term);
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Video Analysis Lab \(video-analysis-lab 1\.0\.0\)/);
  const section = terms.slice(terms.indexOf("## Video Analysis Lab"));
  for (const term of ["Laboratorio de análisis de video", "cuadro", "cuadros por segundo", "cámara lenta", "calibrar la escala", "origen",
    "ajuste lineal", "ajuste cuadrático", "cruz"]) assert.ok(section.includes("| " + term), term);
});

test("video analysis: no dashes in the lab's files, versions agree, and the page is wired like the other labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md", "clips/make_clips.py"]) {
    assert.doesNotMatch(read("video-analysis-lab/" + f), /[—–]/, f);
  }
  const html = read("video-analysis-lab/index.html");
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("video-analysis-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("video-analysis-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("README.md"), /video-analysis-lab\/\s+Video Analysis Lab, v1\.0\.0/);
  // Only a video the student opens is a blob: URL; nothing goes over the network.
  assert.match(html, /media-src blob:/);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="data.js') < html.indexOf('src="model.js') && html.indexOf('src="model.js') < html.indexOf('src="lab.js'));
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/video-analysis-lab\/\?lang=es"/);
  assert.ok(html.includes("https://zornscience.org/science/physics/unit-1-linear-motion/kinematic-equations/"));
  // The student's own video never leaves the device.
  const lab = read("video-analysis-lab/lab.js");
  assert.match(lab, /URL\.createObjectURL/);
  assert.doesNotMatch(lab, /fetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML/);
  // The practice clips are honestly labeled as computer-made.
  assert.match(html, /computer/i);
});
