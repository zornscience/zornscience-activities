(function () {
  "use strict";
  // Mission Planner: the physics. No clock, randomness, storage or drawing here. Units: kilometers, seconds, degrees.
  //
  // Mission 1 (orbit): one body, Earth. The ship starts at rest 300 km up and gets one sideways burn.
  // Mission 2 (Moon): the circular restricted three-body problem. Earth and the Moon circle their common center of mass,
  //   and both pull on the ship the whole way. Fourth-order Runge-Kutta; the step shrinks close to either body.
  // Mission 3 (Mars): patched conics. The burn leaves low Earth orbit, the leftover speed is added along Earth's motion,
  //   and the ship then follows a Kepler orbit around the Sun. Earth and Mars come from JPL's approximate elements on
  //   real dates, flattened onto one plane.
  // Every path is two-dimensional, seen from above the north pole, so everything goes around counterclockwise.
  // Sources for the numbers are in README.md (JPL astrodynamic parameters and approximate positions, NASA fact sheets).
  const GM = Object.freeze({sun: 132712440041.279, earth: 398600.4355, moon: 4902.800118});
  const R = Object.freeze({earth: 6371, moon: 1737.4, mars: 3389.5});
  const MOON_DISTANCE = 384400;
  const AU = 149597870.7;
  const DAY = 86400;
  const PARK_ALTITUDE = 300;
  const PARK = R.earth + PARK_ALTITUDE;
  const AIR = R.earth + 100;                 // the edge of space: below this the ship is back in the air
  const DEG = Math.PI / 180;
  const G0 = GM.earth / (R.earth * R.earth) * 1000; // N/kg at the surface

  // ---- Two-body formulas -------------------------------------------------------------------------------------------
  const circularSpeed = (r, gm) => Math.sqrt((gm || GM.earth) / r);
  const escapeSpeed = (r, gm) => Math.sqrt(2 * (gm || GM.earth) / r);
  const period = (a, gm) => 2 * Math.PI * Math.sqrt(a * a * a / (gm || GM.earth));
  const field = r => GM.earth / (r * r) * 1000; // N/kg
  const PARK_SPEED = circularSpeed(PARK);
  const PARK_ESCAPE = escapeSpeed(PARK);
  const PARK_PERIOD = period(PARK);
  // The share of the ship's starting mass thrown out as gas for a burn (the rocket equation, which is conservation of
  // momentum added up over the whole burn). 4.4 km/s is the gas speed of a good hydrogen engine.
  const EXHAUST = 4.4;
  const gasShare = burn => 1 - Math.exp(-burn / EXHAUST);

  // ---- Earth, Moon and ship ----------------------------------------------------------------------------------------
  const MU = GM.moon / (GM.earth + GM.moon);
  const SPIN = Math.sqrt((GM.earth + GM.moon) / Math.pow(MOON_DISTANCE, 3)); // radians per second
  const MOON_PERIOD = 2 * Math.PI / SPIN;
  const MOON_SPEED = SPIN * MOON_DISTANCE;
  const EARTH_X = -MU * MOON_DISTANCE, MOON_X = (1 - MU) * MOON_DISTANCE;
  // The Moon seen from Earth at time t. It starts at angle 0.
  const moonAt = t => [MOON_DISTANCE * Math.cos(SPIN * t), MOON_DISTANCE * Math.sin(SPIN * t)];

  // The pull on the ship per kilogram. s = [t, x, y, u, v] from the center of mass; moon: false leaves the Moon out.
  function pull(t, x, y, moon) {
    if (!moon) { const r3 = Math.pow(x * x + y * y, 1.5); return [-GM.earth * x / r3, -GM.earth * y / r3]; }
    const c = Math.cos(SPIN * t), s = Math.sin(SPIN * t);
    const ex = x - EARTH_X * c, ey = y - EARTH_X * s, mx = x - MOON_X * c, my = y - MOON_X * s;
    const e3 = Math.pow(ex * ex + ey * ey, 1.5), m3 = Math.pow(mx * mx + my * my, 1.5);
    return [-GM.earth * ex / e3 - GM.moon * mx / m3, -GM.earth * ey / e3 - GM.moon * my / m3];
  }
  function step(st, h, moon) {
    const t = st[0], x = st[1], y = st[2], u = st[3], v = st[4], k = h / 2;
    const a1 = pull(t, x, y, moon);
    const u2 = u + k * a1[0], v2 = v + k * a1[1], a2 = pull(t + k, x + k * u, y + k * v, moon);
    const u3 = u + k * a2[0], v3 = v + k * a2[1], a3 = pull(t + k, x + k * u2, y + k * v2, moon);
    const u4 = u + h * a3[0], v4 = v + h * a3[1], a4 = pull(t + h, x + h * u3, y + h * v3, moon);
    return [t + h, x + h / 6 * (u + 2 * u2 + 2 * u3 + u4), y + h / 6 * (v + 2 * v2 + 2 * v3 + v4),
      u + h / 6 * (a1[0] + 2 * a2[0] + 2 * a3[0] + a4[0]), v + h / 6 * (a1[1] + 2 * a2[1] + 2 * a3[1] + a4[1])];
  }
  // From the center of mass to Earth's center: [t, x, y, u, v].
  function fromEarth(st) {
    const c = Math.cos(SPIN * st[0]), s = Math.sin(SPIN * st[0]);
    return [st[0], st[1] - EARTH_X * c, st[2] - EARTH_X * s, st[3] + SPIN * EARTH_X * s, st[4] - SPIN * EARTH_X * c];
  }
  function toBary(p) {
    const c = Math.cos(SPIN * p[0]), s = Math.sin(SPIN * p[0]);
    return [p[0], p[1] + EARTH_X * c, p[2] + EARTH_X * s, p[3] - SPIN * EARTH_X * s, p[4] + SPIN * EARTH_X * c];
  }
  // A sample seen from the Moon: [t, x, y, u, v].
  function fromMoon(p) {
    const c = Math.cos(SPIN * p[0]), s = Math.sin(SPIN * p[0]);
    return [p[0], p[1] - MOON_DISTANCE * c, p[2] - MOON_DISTANCE * s, p[3] + MOON_SPEED * s, p[4] - MOON_SPEED * c];
  }
  const distance = p => Math.hypot(p[1], p[2]);
  const speed = p => Math.hypot(p[3], p[4]);
  const moonDistance = p => { const m = moonAt(p[0]); return Math.hypot(p[1] - m[0], p[2] - m[1]); };
  // Jacobi's constant: with two bodies pulling, neither energy nor angular momentum alone stays the same, but
  // energy minus spin times angular momentum does. The unit tests watch it along whole flights.
  function jacobi(p) {
    const b = toBary(p);
    return (b[3] * b[3] + b[4] * b[4]) / 2 - GM.earth / distance(p) - GM.moon / moonDistance(p) - SPIN * (b[1] * b[4] - b[2] * b[3]);
  }
  const energy = p => (p[3] * p[3] + p[4] * p[4]) / 2 - GM.earth / distance(p);
  const angular = p => p[1] * p[4] - p[2] * p[3];
  const wrap = a => { let d = a % 360; if (d > 180) d -= 360; if (d <= -180) d += 360; return d; };
  const angle = (x, y) => Math.atan2(y, x) / DEG;

  // ---- Mission 1: fall around the Earth ----------------------------------------------------------------------------
  const ORBIT = Object.freeze({burn: Object.freeze({min: 0, max: 12, step: 0.05, start: 5})});
  // The ship starts at angle 90 (the top of the picture) and burns toward the left, counterclockwise.
  function orbitPlan(burn) {
    const e = burn * burn / 2 - GM.earth / PARK, h = PARK * burn;
    const a = e < 0 ? -GM.earth / (2 * e) : null;
    const ecc = Math.sqrt(Math.max(0, 1 + 2 * e * h * h / (GM.earth * GM.earth)));
    const low = h * h / GM.earth / (1 + ecc), high = a ? 2 * a - low : Infinity;
    const kind = e >= 0 ? "escape" : low < AIR ? "fall" : "orbit";
    return {burn, kind, low: low - R.earth, high: high - R.earth, period: a ? period(a) : null,
      lowSpeed: low > 0 ? h / low : null, highSpeed: a ? h / high : 0,
      circle: kind === "orbit" && high - low < 200};
  }
  function orbitFlight(burn) {
    const plan = orbitPlan(burn);
    let st = [0, 0, PARK, -burn, 0];
    const path = [st];
    const floor = plan.low + R.earth < R.earth ? R.earth : AIR;
    const end = plan.kind === "orbit" ? plan.period : Infinity;
    for (let i = 0; i < 20000; i++) {
      const r = distance(st);
      if (plan.kind === "fall" && r <= floor && st[0] > 0) break;
      if (plan.kind === "escape" && r > 420000) break;
      if (st[0] >= end - 1e-6) break;
      const next = step(st, Math.min(0.012 * Math.sqrt(r * r * r / GM.earth), end - st[0], 3600), false);
      if (plan.kind === "fall" && distance(next) < floor) { // stop on the ground, not under it
        const k = (r - floor) / (r - distance(next));
        st = st.map((value, j) => value + k * (next[j] - value)); path.push(st); break;
      }
      st = next; path.push(st);
    }
    const last = path[path.length - 1];
    // How far along the ground the ship came down from the place it started above.
    const range = Math.abs(((angle(last[1], last[2]) - 90) % 360 + 360) % 360) * DEG * R.earth;
    return Object.assign({mission: "orbit", path, time: last[0], range: plan.kind === "fall" ? range : null}, plan);
  }

  // ---- Mission 2: the Moon -----------------------------------------------------------------------------------------
  // when: minutes on the clock. The parking orbit takes 90.4 minutes, so the time of the burn sets where the ship is on
  // that orbit, and the path climbs to its far point on the other side of Earth. At 45.2 minutes that far point is
  // straight at the Moon. (The Moon moves less than one degree in one parking orbit; the clock leaves that out.)
  const MOON = Object.freeze({
    when: Object.freeze({min: 0, max: 90, step: 0.1, start: 45.2}),
    burn: Object.freeze({min: 2.8, max: 3.3, step: 0.01, start: 3.12}),
    brake: Object.freeze({min: 0, max: 2, step: 0.02, start: 0.2})
  });
  const NEAR = 10000;       // reached: this close to the Moon's surface, in km
  const LOOP = 30000;       // looped: passed the Moon at least this close, then came home
  const LAUNCH = when => (when - PARK_PERIOD / 120) * 360 / (PARK_PERIOD / 60); // where the far point is aimed, in degrees ahead of the Moon
  const aim = when => wrap(LAUNCH(when));
  const burnAngle = when => aim(when) + 180;
  // The planned path: Earth's gravity only, up to the Moon's distance or the far point.
  function moonPlan(when, burn) {
    const v = PARK_SPEED + burn, e = v * v / 2 - GM.earth / PARK, h = PARK * v;
    const a = e < 0 ? -GM.earth / (2 * e) : null, high = a ? 2 * a - PARK : Infinity;
    const c = Math.cos(burnAngle(when) * DEG), s = Math.sin(burnAngle(when) * DEG);
    let st = [0, PARK * c, PARK * s, -v * s, v * c];
    const path = [st];
    let cross = null;
    for (let i = 0; i < 4000; i++) {
      const r = distance(st);
      const next = step(st, Math.min(0.02 * Math.sqrt(r * r * r / GM.earth), 7200), false);
      const before = st[1] * st[3] + st[2] * st[4], after = next[1] * next[3] + next[2] * next[4];
      if (distance(next) >= MOON_DISTANCE) {
        const k = (MOON_DISTANCE - r) / (distance(next) - r);
        st = st.map((value, j) => value + k * (next[j] - value)); path.push(st); cross = st[0]; break;
      }
      st = next; path.push(st);
      if (before > 0 && after <= 0) break;
    }
    const end = path[path.length - 1], where = angle(end[1], end[2]);
    // ahead: how far along its path the Moon will be from the place the plan gets to, in degrees (plus: past it).
    return {when, burn, path, aim: aim(when), high, reaches: cross !== null, time: end[0], escapes: e >= 0, momentum: h,
      ahead: wrap(SPIN * end[0] / DEG - where), moon: moonAt(end[0])};
  }
  function moonFlight(when, burn) {
    const c = Math.cos(burnAngle(when) * DEG), s = Math.sin(burnAngle(when) * DEG), v = PARK_SPEED + burn;
    return coast([0, PARK * c, PARK * s, -v * s, v * c], {when, burn, plan: moonPlan(when, burn)});
  }
  // Slow down (burn toward the front) at the closest point to the Moon, then coast on.
  function brakeFlight(flight, brake) {
    const p = flight.path[flight.closestIndex], m = fromMoon(p), v = speed(m), k = (v - brake) / v;
    const start = [p[0], p[1], p[2], p[3] + (k - 1) * m[3], p[4] + (k - 1) * m[4]];
    let st = toBary(start), p2 = start, far = moonDistance(p), low = far, laps = 0, turned = 0, last = angle(m[1], m[2]);
    const path = [p2];
    let kind = "caught";
    while (st[0] - start[0] < 12 * DAY) {
      const rm = moonDistance(p2);
      st = step(st, stepSize(distance(p2), rm), true);
      p2 = fromEarth(st);
      const q = fromMoon(p2), now = angle(q[1], q[2]), r = Math.hypot(q[1], q[2]);
      turned += wrap(now - last); last = now;
      path.push(p2);
      far = Math.max(far, r); low = Math.min(low, r);
      laps = Math.abs(turned) / 360;
      if (r < R.moon) { kind = "crash"; path[path.length - 1] = meet(path[path.length - 2], p2, moonDistance, R.moon); break; }
      if (r > 66000) { kind = "loose"; break; }   // outside the region where the Moon's gravity wins
      if (laps >= 3) break;
    }
    if (kind === "caught" && laps < 1) kind = "loose";
    return {mission: "moon", stage: "brake", when: flight.when, burn: flight.burn, brake, kind, path, laps,
      speedBefore: v, speedAfter: v - brake, low: low - R.moon, high: far - R.moon, time: path[path.length - 1][0], first: flight};
  }
  const stepSize = (re, rm) => Math.max(0.5, Math.min(1800, 0.02 * Math.min(Math.sqrt(re * re * re / GM.earth), Math.sqrt(rm * rm * rm / GM.moon))));
  // The last step of a flight can jump past the surface: cut it where it gets there.
  function meet(a, b, far, limit) { const k = (far(a) - limit) / (far(a) - far(b)); return a.map((value, i) => value + k * (b[i] - value)); }
  function coast(start, info) {
    let st = toBary(start), p = start;
    const path = [p];
    let closest = Infinity, closestIndex = 0, high = 0, highIndex = 0, left = false, after = Infinity, end = "time";
    while (st[0] < 24 * DAY) {
      const re = distance(p), rm = moonDistance(p);
      st = step(st, stepSize(re, rm), true);
      p = fromEarth(st);
      path.push(p);
      const e = distance(p), m = moonDistance(p), i = path.length - 1;
      if (e > high) { high = e; highIndex = i; }
      if (m < closest) { closest = m; closestIndex = i; }
      if (e > 100000) left = true;
      if (left && i > highIndex) after = Math.min(after, e);
      if (m < R.moon) { end = "moon"; path[i] = p = meet(path[i - 1], p, moonDistance, R.moon); break; }
      if (left && e < AIR) { end = "earth"; path[i] = p = meet(path[i - 1], p, distance, AIR); break; }
      if (e > 900000) { end = "away"; break; }
      // A flight that never came near the Moon is over once it has turned back or gone past.
      const near = closest < R.moon + LOOP;
      if (!near && i > closestIndex && p[0] > path[closestIndex][0] + 0.8 * DAY && p[0] > info.plan.time + 0.8 * DAY) { end = "miss"; break; }
      if (near && left && i > highIndex && e < 60000 && e > after + 2000) { end = "back"; break; } // came back but missed the air
    }
    const altitude = closest - R.moon;
    const kind = end === "moon" ? "hit" : altitude <= NEAR ? "pass" : high < MOON_DISTANCE * 0.93 && altitude > LOOP ? "short" : "miss";
    const home = end === "earth" && altitude <= LOOP;
    // The side of the Moon the ship passed: in front of it (the way it is moving) or behind it.
    const c = fromMoon(path[closestIndex]), turn = SPIN * path[closestIndex][0], front = -c[1] * Math.sin(turn) + c[2] * Math.cos(turn) > 0;
    return Object.assign({mission: "moon", stage: "coast", path, kind, home, end, front, closest: Math.max(0, altitude), closestIndex, closestTime: path[closestIndex][0],
      closestSpeed: speed(fromMoon(path[closestIndex])), high, returnAltitude: after === Infinity ? null : after - R.earth,
      time: p[0], canBrake: kind === "pass"}, info);
  }

  // ---- Mission 3: Mars ---------------------------------------------------------------------------------------------
  // JPL approximate elements, 1800 to 2050: a (au), e, L and the longitude of perihelion (degrees), with rates per century.
  const ELEMENTS = Object.freeze({
    earth: Object.freeze([1.00000261, 0.00000562, 0.01671123, -0.00004392, 100.46457166, 35999.37244981, 102.93768193, 0.32327364]),
    mars: Object.freeze([1.52371034, 0.00001847, 0.09339410, 0.00007882, -4.55343205, 19140.30268499, -23.94362959, 0.44441088])
  });
  // Dates are Julian days at noon. Day 0 of the slider is January 1, 2027.
  function julian(year, month, day) {
    const a = Math.floor((14 - month) / 12), y = year + 4800 - a, m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  }
  function calendar(jd) {
    const a = Math.round(jd) + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
    const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return {day: e - Math.floor((153 * m + 2) / 5) + 1, month: m + 3 - 12 * Math.floor(m / 10), year: 100 * b + d - 4800 + Math.floor(m / 10)};
  }
  const FIRST_DAY = julian(2027, 1, 1), LAST_DAY = julian(2031, 12, 31);
  const MARS = Object.freeze({
    when: Object.freeze({min: 0, max: LAST_DAY - FIRST_DAY, step: 1, start: 0}),
    burn: Object.freeze({min: 3.3, max: 5, step: 0.05, start: 3.6})
  });
  const TRIP_LIMIT = 300;            // days of supplies on board
  const MARS_NEAR = 3000000;         // close enough for a small course correction, in km
  const FAST = 150;                  // days
  function elements(planet, jd) {
    const T = (jd - 2451545) / 36525, e = ELEMENTS[planet];
    return {a: (e[0] + e[1] * T) * AU, e: e[2] + e[3] * T, L: (e[4] + e[5] * T) * DEG, w: (e[6] + e[7] * T) * DEG};
  }
  // [x, y, u, v] around the Sun, in the plane.
  function planetAt(planet, jd) {
    const o = elements(planet, jd), M = (o.L - o.w) % (2 * Math.PI);
    let E = M + o.e * Math.sin(M);
    for (let i = 0; i < 8; i++) E -= (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E));
    const b = o.a * Math.sqrt(1 - o.e * o.e), rate = Math.sqrt(GM.sun / Math.pow(o.a, 3)) / (1 - o.e * Math.cos(E));
    const x = o.a * (Math.cos(E) - o.e), y = b * Math.sin(E), u = -o.a * Math.sin(E) * rate, v = b * Math.cos(E) * rate, c = Math.cos(o.w), s = Math.sin(o.w);
    return [x * c - y * s, x * s + y * c, u * c - v * s, u * s + v * c];
  }
  // How far Mars's own path is from the Sun in a direction (radians).
  function marsPathRadius(theta, jd) { const o = elements("mars", jd); return o.a * (1 - o.e * o.e) / (1 + o.e * Math.cos(theta - o.w)); }
  // Kepler motion around the Sun from a state [x, y, u, v], t seconds later (closed orbits only).
  function kepler(s, t) {
    const r0 = Math.hypot(s[0], s[1]), a = 1 / (2 / r0 - (s[2] * s[2] + s[3] * s[3]) / GM.sun), n = Math.sqrt(GM.sun / (a * a * a));
    const ec = 1 - r0 / a, es = (s[0] * s[2] + s[1] * s[3]) / Math.sqrt(GM.sun * a), M = n * t;
    let E = M;
    for (let i = 0; i < 40; i++) {
      const d = (E - ec * Math.sin(E) + es * (1 - Math.cos(E)) - M) / (1 - ec * Math.cos(E) + es * Math.sin(E));
      E -= d;
      if (Math.abs(d) < 1e-12) break;
    }
    const f = 1 - a / r0 * (1 - Math.cos(E)), g = t - (E - Math.sin(E)) / n;
    const x = f * s[0] + g * s[2], y = f * s[1] + g * s[3], r = Math.hypot(x, y);
    const fd = -Math.sqrt(GM.sun * a) / (r * r0) * Math.sin(E), gd = 1 - a / r * (1 - Math.cos(E));
    return [x, y, fd * s[0] + gd * s[2], fd * s[1] + gd * s[3]];
  }
  // The speed left over after climbing out of Earth's gravity.
  const leftover = burn => { const v = PARK_SPEED + burn; return Math.sqrt(Math.max(0, v * v - PARK_ESCAPE * PARK_ESCAPE)); };
  function marsStart(when, burn) {
    const e = planetAt("earth", FIRST_DAY + when), k = 1 + leftover(burn) / Math.hypot(e[2], e[3]);
    return [e[0], e[1], e[2] * k, e[3] * k];
  }
  // The planned path: until it reaches Mars's path, or its far point.
  function marsPlan(when, burn) {
    const jd = FIRST_DAY + when, s = marsStart(when, burn), path = [];
    let cross = null, day = 0, highDay = 0, high = 0, gap = Infinity;
    const outside = d => { const p = kepler(s, d * DAY); return [p, Math.hypot(p[0], p[1]) - marsPathRadius(Math.atan2(p[1], p[0]), jd + d)]; };
    for (day = 0; day <= 420; day += 2) {
      const [p, out] = outside(day), r = Math.hypot(p[0], p[1]);
      if (out >= 0) {
        let lo = day - 2, hi = day;
        for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (outside(mid)[1] >= 0) hi = mid; else lo = mid; }
        cross = hi; path.push([hi * DAY].concat(kepler(s, hi * DAY))); break;
      }
      path.push([day * DAY].concat(p));
      gap = Math.min(gap, -out);
      if (r > high) { high = r; highDay = day; } else if (day > 60) break;
    }
    const time = cross === null ? highDay : cross, q = kepler(s, time * DAY), m = planetAt("mars", jd + time);
    return {when, burn, path, reaches: cross !== null, time, gap: cross === null ? gap : 0, high,
      ahead: wrap(angle(m[0], m[1]) - angle(q[0], q[1])), mars: [m[0], m[1]]};
  }
  function marsFlight(when, burn) {
    const jd = FIRST_DAY + when, s = marsStart(when, burn), plan = marsPlan(when, burn);
    const apart = d => { const p = kepler(s, d * DAY), m = planetAt("mars", jd + d); return Math.hypot(p[0] - m[0], p[1] - m[1]); };
    let closest = Infinity, day = 0;
    for (let d = 20; d <= TRIP_LIMIT; d++) { const k = apart(d); if (k < closest) { closest = k; day = d; } }
    for (let h = 0.5; h > 0.01; h /= 2) [day - h, day + h].forEach(d => { if (d <= TRIP_LIMIT && apart(d) < closest) { closest = apart(d); day = d; } });
    const reached = closest <= MARS_NEAR;
    // late: the path does get to Mars's path, but only after the supplies have run out.
    const kind = reached ? "arrive" : !plan.reaches ? "short" : plan.time > TRIP_LIMIT ? "late" : "miss";
    const end = reached ? day : Math.min(TRIP_LIMIT, plan.time + (kind === "miss" ? 40 : 20));
    const path = [];
    for (let d = 0; d < end; d += 1) path.push([d * DAY].concat(kepler(s, d * DAY)));
    path.push([end * DAY].concat(kepler(s, end * DAY)));
    const p = kepler(s, day * DAY), m = planetAt("mars", jd + day);
    return {mission: "mars", when, burn, plan, path, kind, closest, days: end, arrivalSpeed: Math.hypot(p[2] - m[2], p[3] - m[3]), leftover: leftover(burn)};
  }
  // How far Mars is ahead of Earth around the Sun on a date, in degrees (0 to 360).
  function marsLead(when) {
    const e = planetAt("earth", FIRST_DAY + when), m = planetAt("mars", FIRST_DAY + when);
    return ((angle(m[0], m[1]) - angle(e[0], e[1])) % 360 + 360) % 360;
  }

  // ---- Goals: nine patches, three for each mission -----------------------------------------------------------------
  const MISSIONS = Object.freeze(["orbit", "moon", "mars"]);
  const GOALS = Object.freeze({orbit: Object.freeze(["around", "circle", "escape"]), moon: Object.freeze(["reach", "stay", "home"]), mars: Object.freeze(["arrive", "again", "fast"])});
  // The goals a flight meets. arrivals: the launch days of earlier flights that reached Mars.
  function earned(flight, arrivals) {
    if (flight.mission === "orbit") return flight.kind === "escape" ? ["escape"] : flight.kind === "orbit" ? (flight.circle ? ["around", "circle"] : ["around"]) : [];
    if (flight.mission === "moon") {
      if (flight.stage === "brake") return flight.kind === "caught" ? ["reach", "stay"] : ["reach"];
      const list = flight.kind === "pass" || flight.kind === "hit" ? ["reach"] : [];
      if (flight.home) list.push("home");
      return list;
    }
    if (flight.kind !== "arrive") return [];
    const list = ["arrive"];
    if ((arrivals || []).some(day => Math.abs(day - flight.when) > 365)) list.push("again");
    if (flight.days < FAST) list.push("fast");
    return list;
  }
  // Values snapped to the slider.
  function snap(range, value) {
    const n = Math.round((value - range.min) / range.step), last = Math.round((range.max - range.min) / range.step);
    return Number((range.min + Math.max(0, Math.min(last, n)) * range.step).toFixed(4));
  }

  const api = Object.freeze({GM, R, MOON_DISTANCE, AU, DAY, PARK_ALTITUDE, PARK, AIR, G0, PARK_SPEED, PARK_ESCAPE, PARK_PERIOD, EXHAUST, MOON_PERIOD, MOON_SPEED,
    NEAR, LOOP, TRIP_LIMIT, MARS_NEAR, FAST, FIRST_DAY, ORBIT, MOON, MARS, MISSIONS, GOALS,
    circularSpeed, escapeSpeed, period, field, gasShare, moonAt, step, distance, speed, moonDistance, fromMoon, jacobi, energy, angular, wrap, angle,
    orbitPlan, orbitFlight, aim, burnAngle, moonPlan, moonFlight, brakeFlight, julian, calendar, planetAt, marsPathRadius, kepler, leftover, marsPlan, marsFlight, marsLead,
    earned, snap});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="mission-planner"]');
  if (root) root.addEventListener("zsa-mp:request-model", event => event.detail.receive(api));
}());
