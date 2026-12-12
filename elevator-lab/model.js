(function () {
  "use strict";
  // Elevator Scale Lab: the science, with no DOM. Runs in Node (module.exports) for the unit tests and in the page
  // through the "zsa-ev:request-model" event on the root. No random numbers, no clock and no storage.
  //
  // A rider stands on a bathroom scale in an elevator. A ride segment is two independent choices: the direction the
  // elevator moves (up or down) and how its speed changes (it speeds up, keeps a steady speed or slows down). Up is
  // positive, as in the ZornScience Physics lessons Net Force and Newton's Second Law.
  //
  // Two forces act on the rider: the weight, F_g = mg, down, and the normal force from the scale, F_N, up. Newton's
  // second law gives F_net = F_N − F_g = ma, so F_N = m(g + a). The scale reads the normal force, so its reading changes
  // with the acceleration, while the weight never changes. The velocity does not appear in F_N = m(g + a).
  //
  // Numbers: m = 50.0 kg and g = 9.8 m/s² (the value the on-level Physics lessons use), so the weight and the reading at
  // rest are 490 N. A segment that speeds up or slows down has an acceleration of 2.0 m/s², well below g, so the rider
  // always stays on the floor. The scale shows 590 N when the acceleration is up (+2.0 m/s²), 490 N when it is zero and
  // 390 N when it is down (−2.0 m/s²). The velocity shown is the value in the middle of the segment, 3.0 m/s.
  //
  // The acceleration of a segment: speeding up means the acceleration points the same way as the velocity; slowing down
  // means it points the opposite way; a steady speed means no acceleration.
  //   up, speeds up: +2.0    up, steady: 0    up, slows down: −2.0
  //   down, speeds up: −2.0  down, steady: 0  down, slows down: +2.0

  const G = 9.8, MASS = 50.0, ACCEL = 2.0, SPEED = 3.0;
  const DIRS = Object.freeze(["up", "down"]);
  const CHANGES = Object.freeze(["faster", "steady", "slower"]);
  const SEGMENTS = Object.freeze(DIRS.flatMap(dir => CHANGES.map(change => dir + "-" + change)));
  const MINUS = "−";

  const sign = dir => dir === "up" ? 1 : -1;
  function acceleration(dir, change) {
    if (change === "steady") return 0;
    return (change === "faster" ? 1 : -1) * sign(dir) * ACCEL;
  }
  // Forces in whole newtons. Every value here is a whole number: 50.0 × 9.8 = 490, 50.0 × 11.8 = 590, 50.0 × 7.8 = 390.
  const newtons = x => Math.round(x);
  const WEIGHT = newtons(MASS * G);
  const REST = WEIGHT;

  // One ride segment. compare is where the reading sits against the reading at rest: "above", "at" or "below".
  function ride(dir, change) {
    if (DIRS.indexOf(dir) < 0 || CHANGES.indexOf(change) < 0) throw new Error("Unknown ride: " + dir + " " + change);
    const v = sign(dir) * SPEED, a = acceleration(dir, change);
    const normal = newtons(MASS * (G + a)), net = newtons(MASS * a);
    return {id: dir + "-" + change, dir, change, v, a, weight: WEIGHT, normal, net, reading: normal,
      compare: normal > REST ? "above" : normal < REST ? "below" : "at"};
  }
  const byId = id => { const [dir, change] = String(id).split("-"); return ride(dir, change); };

  // ---- Numbers as they are written on the page: signed with the Unicode minus sign, one decimal for v and a ----
  function signed(x, digits, unit) {
    if (x === 0) return "0 " + unit;
    return (x > 0 ? "+" : MINUS) + Math.abs(x).toFixed(digits) + " " + unit;
  }
  const velocityText = r => signed(r.v, 1, "m/s");
  const accelText = r => signed(r.a, 1, "m/s²");
  const netText = r => signed(r.net, 0, "N");
  const force = n => n + " N";
  // The worked line for the normal force, with the acceleration's own sign: F_N = m(g + a) = (50.0 kg)(9.8 m/s² +
  // (−2.0 m/s²)) = 390 N. "F_N" is drawn as F with a subscript N by the page.
  function equation(r) {
    const a = r.a > 0 ? r.a.toFixed(1) + " m/s²" : r.a < 0 ? "(" + MINUS + Math.abs(r.a).toFixed(1) + " m/s²)" : "0 m/s²";
    return "F_N = m(g + a) = (" + MASS.toFixed(1) + " kg)(" + G + " m/s² + " + a + ") = " + force(r.normal);
  }

  // ---- The prediction and the comparisons ----
  // A prediction is "above", "at" or "below" the reading at rest.
  const PREDICTIONS = Object.freeze(["above", "at", "below"]);
  const judgePrediction = (pick, r) => PREDICTIONS.indexOf(pick) >= 0 && pick === r.compare;
  // Two pinned rides. "accel": the same direction of motion and different accelerations (comparison 1). "velocity":
  // opposite directions and the same acceleration (comparison 2). "neither": anything else.
  function pairKind(a, b) {
    if (!a || !b || a.id === b.id) return "neither";
    if (a.dir === b.dir && a.a !== b.a) return "accel";
    if (a.dir !== b.dir && a.a === b.a) return "velocity";
    return "neither";
  }
  // Which quantity explains (comparison 1) or sets (comparison 2) the scale reading: the acceleration, every time.
  const QUANTITIES = Object.freeze(["velocity", "acceleration", "mass"]);
  const judgeQuantity = pick => pick === "acceleration";
  // The transfer case reverses the direction of the first comparison's ride that speeds up going up: the elevator goes
  // down and slows down. Its acceleration is still up, so the scale reads 590 N. Wrong choices: 490 N (no acceleration,
  // as at a steady speed) and 390 N (the reading follows the direction of motion).
  const TRANSFER = Object.freeze({dir: "down", change: "slower"});
  function transferChoices() {
    const r = ride(TRANSFER.dir, TRANSFER.change);
    return [{value: "above", reading: r.normal, right: true}, {value: "at", reading: REST, right: false},
      {value: "below", reading: ride("down", "faster").normal, right: false}];
  }
  const judgeTransfer = pick => pick === ride(TRANSFER.dir, TRANSFER.change).compare;

  // Arrow lengths for the drawings, in drawing units: a force of 490 N is 49 units long, and a velocity or an
  // acceleration has one fixed length (its size is in the text next to it).
  const forceLength = n => n / 10;

  const api = Object.freeze({G, MASS, ACCEL, SPEED, DIRS, CHANGES, SEGMENTS, WEIGHT, REST, PREDICTIONS, QUANTITIES, TRANSFER,
    acceleration, ride, byId, signed, velocityText, accelText, netText, force, equation, judgePrediction, pairKind,
    judgeQuantity, transferChoices, judgeTransfer, forceLength});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="elevator-lab"]');
  if (root) root.addEventListener("zsa-ev:request-model", event => event.detail.receive(api));
}());
