(function () {
  "use strict";
  // Mission Planner: the page. Three missions share one stage: a map (scene.js), one or two sliders, one Launch button
  // and a report. Every slider change redraws the planned path at once; Launch plays the flight that model.js worked
  // out. Free play comes first: nothing is locked, nothing is graded, and the physics is one tap away under the stage.
  // The same facts are always there in words (the plan line, the report, the flight log), so nobody needs the picture.
  // All text comes from data.js through shared/zsa-i18n.js (English is the key). Nothing is stored or sent.
  const root = document.querySelector('[data-zsa-activity="mission-planner"]');
  if (!root) return;
  let model, data, i18n, kit, scenes;
  root.dispatchEvent(new CustomEvent("zsa-mp:request-model", {detail: {receive: api => { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-mp:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-mp:request-scene", {detail: {receive: api => { scenes = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labkit", {detail: {receive: api => { kit = api; }}}));
  if (!model || !data || !i18n || !kit || !scenes) return;
  const $ = id => root.querySelector("#zsa-mp-" + id);
  const SVG = "http://www.w3.org/2000/svg";
  const t = (text, values) => i18n.text(text, values || {});
  // w() marks English kept in a table and translated later with t(), so the unit tests can find every string.
  const w = text => text;
  const params = new URLSearchParams(location.search);
  const SITE = "https://zornscience.org/";
  const LESSON = "https://zornscience.org/science/physics/unit-6-fields/gravitational-fields-and-orbits/";
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  // ---- Static text: remember the English before zsa-i18n translates it, so the language can switch in place. ----
  const DYNAMIC = ["tabs", "hud", "maptools", "panel", "goals", "log", "live"].map(id => "zsa-mp-" + id)
    .concat(["push", "gravity", "aim", "oval", "window"].flatMap(id => ["fig", "yours", "lesson", "eq"].map(part => "zsa-mp-" + part + "-" + id)));
  const restoreStatic = kit.rememberStatic(root, DYNAMIC);
  i18n.configure(data.copy);

  // ---- Small DOM helpers ----
  function el(tag, attrs, parent, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value); });
    if (text !== undefined && text !== null) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  function svg(tag, attrs, parent, text) {
    const node = document.createElementNS(SVG, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => { if (value !== null && value !== undefined) node.setAttribute(key, String(value)); });
    if (text !== undefined && text !== null) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  // Symbols with a real subscript: F_g and U_G.
  function rich(parent, text) {
    String(text).split(/([FU]_[gG])/).forEach(part => {
      const m = part.match(/^([FU])_([gG])$/);
      if (m) { parent.append(m[1]); el("sub", {}, parent, m[2]); } else if (part) parent.append(part);
    });
    return parent;
  }
  const ICONS = {
    rocket: "M5 15c-1.5 1-2 4.5-2 6 1.500 0 5-.5 6-2M9 15l-3-3c1.500-5 5-9 14-9 0 9-4 12.500-9 14l-2-2zM14.500 8a1.500 1.500 0 1 0 .01 3 1.500 1.500 0 0 0 0-3",
    skip: "M5 5l8 7-8 7zM13 5l7 7-7 7z",
    brake: "M12 3a9 9 0 1 0 .01 18A9 9 0 0 0 12 3M8 12h8",
    next: "M5 12h13M13 6l6 6-6 6",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9a3 3 0 1 0 .01 6 3 3 0 0 0 0-6",
    arrows: "M4 20L18 6M18 6h-6M18 6v6M4 20v-8",
    why: "M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500v.5M12 3a9 9 0 1 0 .01 18A9 9 0 0 0 12 3",
    check: "M5 12.5l4.5 4.5L19 7.5"
  };
  function icon(name, parent) {
    const node = svg("svg", {viewBox: "0 0 24 24", class: "zsa-mp-icon", "aria-hidden": "true", focusable: "false"}, parent);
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
  function announce(text) { const live = $("live"); live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); }

  // ---- Numbers and dates in words ----
  function fmt(value, digits) {
    const [whole, part] = Math.abs(value).toFixed(digits || 0).split(".");
    return (value < 0 && Number(value.toFixed(digits || 0)) !== 0 ? "\u2212" : "") + whole.replace(/\B(?=(\d{3})+$)/g, ",") + (part ? "." + part : "");
  }
  // Kilometers rounded to what a reader can use.
  function km(value) { const v = Math.abs(value), step = v < 100 ? 1 : v < 10000 ? 10 : v < 100000 ? 100 : 1000; return fmt(Math.round(value / step) * step) + " km"; }
  const million = value => fmt(value / 1e6, value < 1e7 ? 1 : 0);
  const MONTHS = [w("January"), w("February"), w("March"), w("April"), w("May"), w("June"), w("July"), w("August"), w("September"), w("October"), w("November"), w("December")];
  function date(when) { const c = model.calendar(model.FIRST_DAY + when); return t("{month} {day}, {year}", {month: t(MONTHS[c.month - 1]), day: c.day, year: c.year}); }
  function clock(seconds) {
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return t("{m} min", {m: minutes});
    if (minutes < 2880) return t("{h} h {m} min", {h: Math.floor(minutes / 60), m: minutes % 60});
    return t("{d} days", {d: fmt(seconds / model.DAY, 1)});
  }
  const degrees = value => fmt(Math.abs(value)) + "°";

  // ---- Words for the missions ----
  const TABS = {orbit: w("Orbit"), moon: w("Moon"), mars: w("Mars")};
  const TITLES = {orbit: w("Fall around the Earth"), moon: w("Catch the Moon"), mars: w("Meet Mars")};
  const BRIEFS = {
    orbit: w("Your rocket has climbed to 300 km. It has no sideways speed yet. How hard will you burn sideways?"),
    moon: w("Your ship circles Earth. Choose where in the circle to burn, and how hard. The Moon keeps moving while you fly."),
    mars: w("Your ship circles Earth, and Earth circles the Sun. Pick a launch date and a burn. You have supplies for 300 days.")
  };
  const GOALS = {
    around: w("Make it all the way around"), circle: w("Fly a near-perfect circle"), escape: w("Leave Earth for good"),
    reach: w("Get within 10,000 km of the Moon"), stay: w("Brake into orbit around the Moon"), home: w("Loop past the Moon and come home"),
    arrive: w("Reach Mars"), again: w("Find another launch window"), fast: w("Reach Mars in under 150 days")
  };
  const PATCH = { // each patch's picture, inside a circle of radius 20
    around: [["circle", {cx: 0, cy: 3, r: 7, fill: "#60a5fa"}], ["path", {d: "M-14 3a14 9 0 1 1 28 0", fill: "none", stroke: "#fff", "stroke-width": 2.5}], ["circle", {cx: 14, cy: 3, r: 2.6, fill: "#fdba74"}]],
    circle: [["circle", {cx: 0, cy: 0, r: 6, fill: "#60a5fa"}], ["circle", {cx: 0, cy: 0, r: 13, fill: "none", stroke: "#fff", "stroke-width": 2.5}], ["circle", {cx: 9.2, cy: -9.2, r: 2.6, fill: "#fdba74"}]],
    escape: [["circle", {cx: -11, cy: 11, r: 6, fill: "#60a5fa"}], ["path", {d: "M-6 6C2 0 6-4 11-12M11-12l-7 2M11-12l1 7", fill: "none", stroke: "#fff", "stroke-width": 2.5, "stroke-linecap": "round"}]],
    reach: [["circle", {cx: 7, cy: -5, r: 7.5, fill: "#e7e5e4"}], ["circle", {cx: 5, cy: -7, r: 1.8, fill: "#a8a29e"}], ["circle", {cx: 9, cy: -2, r: 1.4, fill: "#a8a29e"}], ["path", {d: "M-14 12C-9 4-5 1-1-1", fill: "none", stroke: "#fdba74", "stroke-width": 2.5, "stroke-linecap": "round"}]],
    stay: [["circle", {cx: 0, cy: 0, r: 7.5, fill: "#e7e5e4"}], ["circle", {cx: -2, cy: -2, r: 1.8, fill: "#a8a29e"}], ["circle", {cx: 0, cy: 0, r: 13, fill: "none", stroke: "#fdba74", "stroke-width": 2.5, "stroke-dasharray": "5 3"}]],
    home: [["circle", {cx: -10, cy: 4, r: 5.5, fill: "#60a5fa"}], ["circle", {cx: 9, cy: -2, r: 3.5, fill: "#e7e5e4"}], ["path", {d: "M-7 0C0-13 15-13 15-2 15 8 0 12-6 8", fill: "none", stroke: "#fdba74", "stroke-width": 2.5, "stroke-linecap": "round"}]],
    arrive: [["circle", {cx: 0, cy: 0, r: 10, fill: "#ea7a43"}], ["path", {d: "M-4-9a10 10 0 0 1 8 0c-2 2-6 2-8 0", fill: "#fff7ed"}], ["ellipse", {cx: 2, cy: 3, rx: 5, ry: 2, fill: "#9a3d14"}]],
    again: [["circle", {cx: 0, cy: 0, r: 5.5, fill: "#ea7a43"}], ["path", {d: "M11-7A13 13 0 1 0 13 2M12-14v8h-8", fill: "none", stroke: "#fff", "stroke-width": 2.5, "stroke-linecap": "round", "stroke-linejoin": "round"}]],
    fast: [["circle", {cx: 9, cy: 0, r: 6, fill: "#ea7a43"}], ["path", {d: "M-15-6h13M-17 0h15M-15 6h13", fill: "none", stroke: "#fff", "stroke-width": 2.5, "stroke-linecap": "round"}]]
  };
  const EDGE = {orbit: "#2563eb", moon: "#6d28d9", mars: "#c2410c"};
  function patch(goal, mission, on, parent) {
    const node = svg("svg", {viewBox: "-22 -22 44 44", class: "zsa-mp-patch" + (on ? " zsa-mp-patch--on" : ""), "aria-hidden": "true", focusable: "false"}, parent);
    svg("circle", {cx: 0, cy: 0, r: 20, fill: on ? "#111a4d" : "none", stroke: on ? "#fcd34d" : "#94a3d8", "stroke-width": on ? 3 : 2, "stroke-dasharray": on ? null : "4 4"}, node);
    if (on) svg("circle", {cx: 0, cy: 0, r: 17, fill: EDGE[mission]}, node);
    const g = svg("g", {opacity: on ? 1 : 0.45}, node);
    PATCH[goal].forEach(([tag, attrs]) => svg(tag, attrs, g));
    return node;
  }

  // ---- State ----
  const RANGE = {orbit: model.ORBIT, moon: model.MOON, mars: model.MARS};
  const state = {
    mission: "orbit",
    set: {orbit: {burn: model.ORBIT.burn.start}, moon: {when: model.MOON.when.start, burn: model.MOON.burn.start, brake: model.MOON.brake.start}, mars: {when: model.MARS.when.start, burn: model.MARS.burn.start}},
    phase: "plan",            // plan, fly, brake (paused beside the Moon) or done
    flight: null,             // the flight on the map
    last: {orbit: null, moon: null, mars: null}, // the last finished flight of each mission
    fresh: [],                // patches earned by the flight on the map
    old: {orbit: [], moon: [], mars: []},
    log: [], patches: {}, arrivals: [], ghost: {moon: false, mars: false}, misses: {moon: 0, mars: 0}, arrows: false
  };
  const settings = () => state.set[state.mission];
  const has = goal => state.patches[goal] === true;
  let play = null, view = null, frame = 0, began = 0;

  // ---- The plan ----
  function plan() {
    const s = settings();
    return state.mission === "orbit" ? model.orbitPlan(s.burn) : state.mission === "moon" ? model.moonPlan(s.when, s.burn) : model.marsPlan(s.when, s.burn);
  }
  let planned = null, plannedPath = [];
  function replan() {
    planned = plan();
    plannedPath = state.mission === "orbit" ? model.orbitFlight(settings().burn).path : planned.path;
  }
  const aheadWords = value => Math.abs(value) < 0.5 ? t("straight at the Moon") : value > 0 ? t("{n}° ahead of the Moon", {n: fmt(value)}) : t("{n}° behind the Moon", {n: fmt(-value)});
  // The plan in one or two sentences: what the dotted line shows.
  function planWords() {
    const p = planned;
    if (state.phase === "brake") {
      const f = model.brakeFlight(state.flight, state.set.moon.brake);
      return f.kind === "caught" ? t("Planned path: around the Moon, between {low} and {high} above it.", {low: km(f.low), high: km(f.high)})
        : f.kind === "crash" ? t("Planned path: down into the Moon.") : t("Planned path: past the Moon and away.");
    }
    if (state.mission === "orbit") {
      if (p.kind === "escape") return t("Planned path: away from Earth, and it never turns back.");
      if (p.kind === "orbit") return t("Planned path: all the way around, between {low} and {high} up.", {low: km(p.low), high: km(p.high)});
      return p.low > 0 ? t("Planned path: down into the air, {low} up.", {low: km(p.low)}) : t("Planned path: down to the ground.");
    }
    if (state.mission === "moon") {
      const first = p.reaches ? t("Planned path: aimed {aim}. It reaches the Moon's distance on day {day}.", {aim: aheadWords(p.aim), day: fmt(p.time / model.DAY, 1)})
        : t("Planned path: aimed {aim}. It turns back {high} from Earth, short of the Moon.", {aim: aheadWords(p.aim), high: km(p.high)});
      return first + (state.ghost.moon && p.reaches ? " " + t(Math.abs(p.ahead) < 0.5 ? w("The Moon will be right there.") : p.ahead > 0 ? w("The Moon will be {n} past that place.") : w("The Moon will still be {n} short of that place."), {n: degrees(p.ahead)}) : "");
    }
    const first = p.reaches ? t("Planned path: it reaches Mars's path on day {day}, {date}.", {day: fmt(p.time), date: date(state.set.mars.when + p.time)})
      : t("Planned path: it turns back {gap} million km short of Mars's path.", {gap: million(p.gap)});
    return first + (state.ghost.mars && p.reaches ? " " + t(Math.abs(p.ahead) < 0.5 ? w("Mars will be right there.") : p.ahead > 0 ? w("Mars will be {n} past that place.") : w("Mars will still be {n} short of that place."), {n: degrees(p.ahead)}) : "");
  }

  // ---- The report: a title, what happened and what to try. The words are made again after a language switch. ----
  function report(f) {
    const r = (title, text, tip, card, good) => ({title, text, tip, card, good: !!good});
    if (f.mission === "orbit") {
      if (f.kind === "fall" && f.low > 0) return r(t("So close"), t("The path dips into the air, {low} up. The air slows the ship, and it comes down.", {low: km(f.low)}), t("Add a little speed."), "gravity");
      if (f.kind === "fall") return r(t("Back to the ground"), f.range < 50 ? t("With no sideways speed, the ship dropped straight down.")
        : t("The ship came down {range} away. Gravity pulled it down faster than the ground curved away.", {range: km(f.range)}), t("Burn harder to move sideways faster."), "gravity");
      if (f.kind === "escape") return r(t("Goodbye, Earth"), t("At {v} km/s the ship never turns back. Gravity keeps slowing it down, but the pull gets weaker with distance and never quite stops it.", {v: fmt(f.burn, 2)}), has("circle") ? "" : t("Now try for a circle."), "oval", true);
      if (f.circle) return r(t("That is a circle"), t("The ship stays about {high} up the whole way and goes around in {time}. The engine is off. It is falling, and it keeps missing the ground.", {high: km((f.low + f.high) / 2), time: clock(f.period)}), has("escape") ? "" : t("How much speed does it take to leave for good?"), "gravity", true);
      return r(t("You are in orbit"), t("The engine is off, and the ship keeps going around. It gets as low as {low} and as high as {high}, once every {time}.", {low: km(f.low), high: km(f.high), time: clock(f.period)}),
        has("circle") ? "" : t("Can you fly a circle? Get the lowest and highest points within 200 km of each other."), "oval", true);
    }
    if (f.mission === "moon") {
      if (f.stage === "brake") {
        if (f.kind === "caught") return r(t("You are orbiting the Moon"), t("Slowing down by {b} km/s let the Moon's gravity hold on to you. You are between {low} and {high} above it.", {b: fmt(f.brake, 2), low: km(f.low), high: km(f.high)}), has("home") ? "" : t("Next, try the trip with no brakes: pass in front of the Moon and let it swing you home."), "push", true);
        if (f.kind === "crash") return r(t("Too much brake"), t("You slowed down so much that the path runs into the Moon."), t("Brake less."), "oval");
        return r(t("The Moon let you go"), t("You were still moving too fast for the Moon's gravity to hold you."), t("Brake harder."), "oval");
      }
      if (f.home) return r(t("Home, with no fuel"), t("You passed {alt} above the Moon. Its gravity bent your path, and Earth's gravity pulled you home. Four astronauts flew a loop like this on Artemis II in April 2026.", {alt: km(f.closest)}), has("stay") ? "" : t("Next, get closer than 10,000 km and use the brakes to stay."), "aim", true);
      if (f.kind === "hit") return r(t("You reached the Moon, hard"), t("You ran into it at {v} km/s, with no brakes.", {v: fmt(f.closestSpeed, 1)}), t("Aim a little to one side, so you can slow down and stay."), "aim", true);
      if (f.kind === "pass") return r(t("Past the Moon"), f.end === "away" ? t("You came within {alt}. The Moon's gravity bent your path and sent you away from Earth.", {alt: km(f.closest)})
        : t("You came within {alt}. The Moon's gravity bent your path back toward Earth, but you missed the air and kept going around.", {alt: km(f.closest)}), t("To come home, burn a little less and pass in front of the Moon."), "aim", true);
      if (f.kind === "short") return r(t("Not enough speed"), t("You climbed to {high}, and gravity turned you around. The Moon is 384,400 km away.", {high: km(f.high)}), t("Burn harder."), "oval");
      if (f.closest < 45000) return r(t("Almost"), t("You passed {alt} above the Moon.", {alt: km(f.closest)}), f.front ? t("Burn a little earlier to pass closer.") : t("Burn a little later to pass closer."), "aim");
      return f.plan.ahead > 0
        ? r(t("The Moon was not there"), t("You got to its distance on day {day}, but the Moon had moved on. It was {n} farther along its path.", {day: fmt(f.plan.time / model.DAY, 1), n: degrees(f.plan.ahead)}), t("Burn later, so your path points farther ahead of the Moon."), "aim")
        : r(t("You got there first"), t("You got to the Moon's distance on day {day}, but the Moon was still {n} away.", {day: fmt(f.plan.time / model.DAY, 1), n: degrees(f.plan.ahead)}), t("Burn earlier, so your path points less far ahead of the Moon."), "aim");
    }
    if (f.kind === "arrive") return r(t("Welcome to Mars"), t("You arrived on {date}, after {days} days. You would still have to slow down a lot to stay.", {date: date(Math.round(f.when + f.days)), days: fmt(f.days)}),
      !has("again") ? t("When does the next chance come? Look for a launch date at least a year away.") : !has("fast") ? t("Can you get there in under 150 days? Try a bigger burn on nearby dates.") : "", "window", true);
    if (f.kind === "short") return r(t("Not enough speed"), t("The path turned back {gap} million km short of Mars's path.", {gap: million(f.plan.gap)}), t("Burn harder."), "window");
    if (f.kind === "late") return r(t("Out of supplies"), t("Your path gets to Mars's path on day {day}, but the supplies last 300 days.", {day: fmt(f.plan.time)}), t("Burn a little harder for a shorter trip."), "window");
    return f.plan.ahead > 0
      ? r(t("Mars was not there"), t("You crossed Mars's path on day {day}. Mars was {n} farther along.", {day: fmt(f.plan.time), n: degrees(f.plan.ahead)}), t("Pick a later date. Earth gains about 3° on Mars every week."), "window")
      : r(t("You got there first"), t("You crossed Mars's path on day {day}. Mars was still {n} away.", {day: fmt(f.plan.time), n: degrees(f.plan.ahead)}), Math.abs(f.plan.ahead) > 25 ? t("This launch window has closed. Move the date and watch the planets until Mars is in a better place.") : t("Pick an earlier date, or burn a little less."), "window");
  }

  // ---- Flying ----
  const ease = x => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
  // Seconds on the screen for each piece of the path. Close to a planet time runs slower, so the turn can be seen.
  function pace(f) {
    const path = f.path, times = [0];
    for (let i = 1; i < path.length; i++) {
      const p = path[i], dt = p[0] - path[i - 1][0], re = model.distance(p);
      let rate = 1;
      if (f.mission === "orbit") rate = Math.pow(re / model.PARK, 0.8);
      else if (f.mission === "moon") {
        const rm = model.moonDistance(p);
        rate = f.stage === "brake" ? Math.sqrt(Math.pow(rm, 3) / model.GM.moon) : Math.min(62000, Math.max(900, Math.min(1.3 * Math.sqrt(re * re * re / model.GM.earth), 1.6 * Math.sqrt(rm * rm * rm / model.GM.moon))));
      }
      times.push(times[i - 1] + dt / rate);
    }
    const total = times[times.length - 1];
    const want = f.mission === "orbit" ? (f.kind === "fall" ? 3 : 6) : f.mission === "mars" ? 6.5 : f.stage === "brake" ? 8 : Math.min(13, Math.max(5, total));
    return times.map(x => x / total * want);
  }
  function between(a, b, k) { return a.map((value, i) => value + k * (b[i] - value)); }
  function setNow(index, k) {
    const path = state.flight.path, i = Math.min(path.length - 1, index);
    view = {index: i, now: k > 0 && i < path.length - 1 ? between(path[i], path[i + 1], k) : path[i], flame: 0, fx: null, fxTime: 0};
  }
  function lastIndex(f) { return f.mission === "moon" && f.stage === "coast" && f.canBrake && !f.coasting ? f.closestIndex : f.path.length - 1; }
  function fly(f) {
    cancelAnimationFrame(frame); began = performance.now();
    state.flight = f; state.phase = "fly"; state.fresh = [];
    const from = f.resume || 0, stop = lastIndex(f);
    if (still.matches) { play = null; setNow(stop, 0); arrive(); return; }
    const times = pace(f);
    play = {times, from, stop, i: from, start: null, base: times[from]};
    setNow(from, 0);
    drawPanel(); drawHud(true); drawMapTools();
    const box = $("map").getBoundingClientRect();
    if (box.top < 0 || box.top > innerHeight * 0.45) $("map").scrollIntoView({block: "start"});
    announce(t("The ship is flying."));
    frame = requestAnimationFrame(tick);
  }
  function tick(stamp) {
    if (!play) return;
    if (play.start === null) play.start = stamp;
    const at = play.base + (stamp - play.start) / 1000, times = play.times;
    while (play.i < play.stop && times[play.i + 1] <= at) play.i++;
    if (play.i >= play.stop) { setNow(play.stop, 0); finishFx(stamp); return; }
    setNow(play.i, (at - times[play.i]) / (times[play.i + 1] - times[play.i]));
    const since = (stamp - play.start) / 1000;
    view.flame = state.flight.resume && state.flight.stage !== "brake" ? 0 : since < 0.9 ? 1 - since / 0.9 * 0.5 : 0;
    paint(); drawHud();
    frame = requestAnimationFrame(tick);
  }
  // A puff of dust or a streak in the air at the end of a flight that stops there.
  function ending(f) {
    if (f.mission === "orbit" && f.kind === "fall") return f.low > 0 ? "air" : "ground";
    if (f.mission === "moon") return f.stage === "brake" ? (f.kind === "crash" ? "moon" : null) : f.end === "moon" ? "moon" : f.end === "earth" ? "air" : null;
    return null;
  }
  function finishFx(stamp) {
    const fx = lastIndex(state.flight) === state.flight.path.length - 1 ? ending(state.flight) : null, begin = stamp;
    play = null;
    if (!fx) { arrive(); return; }
    const run = now => {
      const k = (now - begin) / 700;
      if (k >= 1 || state.phase !== "fly") { if (state.phase === "fly") arrive(); return; }
      view.fx = fx; view.fxTime = k; paint(); frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
  }
  // The first moments are ignored, so a double tap on Launch does not skip the flight.
  function skip() { if (state.phase !== "fly" || performance.now() - began < 450) return; cancelAnimationFrame(frame); play = null; setNow(lastIndex(state.flight), 0); arrive(); }
  // The flight has reached the Moon (a choice to make) or its end (a report).
  function arrive() {
    const f = state.flight;
    view.fx = null; view.flame = 0;
    if (f.mission === "moon" && f.stage === "coast" && f.canBrake && !f.coasting) {
      state.phase = "brake";
      award(["reach"]);
      drawAll(); showWords();
      announce(t("You are at the Moon!") + " " + brakeText(f) + " " + planWords());
      return;
    }
    state.phase = "done";
    state.last[f.mission] = f;
    if (f.mission !== "orbit") state.misses[f.mission] = model.earned(f, []).length ? 0 : state.misses[f.mission] + 1;
    award(model.earned(f, state.arrivals));
    if (f.mission === "mars" && f.kind === "arrive") state.arrivals.push(f.when);
    state.log.push(summary(f));
    drawAll(); showWords();
    const r = report(f);
    announce([r.title + ".", r.text, r.tip].concat(state.fresh.map(goal => t("Patch earned: {goal}.", {goal: t(GOALS[goal])}))).filter(Boolean).join(" "));
  }
  // The report can start above or below the part of the page in sight, for example on a phone. Bring its first lines in.
  function showWords() {
    const box = $("panel").getBoundingClientRect(), room = Math.min(box.height, 230);
    if (box.top < 0) scrollBy({top: box.top - 8, behavior: "auto"});
    else if (box.top + room > innerHeight) scrollBy({top: box.top + room - innerHeight, behavior: still.matches ? "auto" : "smooth"});
  }
  // What the log keeps of a flight: everything the report needs, without the long list of points.
  function summary(f) {
    const copy = Object.assign({}, f);
    delete copy.path; delete copy.first;
    if (copy.plan) { copy.plan = Object.assign({}, copy.plan); delete copy.plan.path; }
    return copy;
  }
  function award(list) {
    const fresh = list.filter(goal => !has(goal));
    fresh.forEach(goal => { state.patches[goal] = true; });
    state.fresh = state.fresh.concat(fresh);
    if (!fresh.length || still.matches) return;
    const begin = performance.now();
    const run = now => { const k = (now - begin) / 1500; view.party = k < 1 ? k : 0; paint(); if (k < 1 && state.phase !== "fly" && state.phase !== "plan") frame = requestAnimationFrame(run); };
    frame = requestAnimationFrame(run);
  }
  function launch() {
    const s = settings();
    keepOld();
    fly(state.mission === "orbit" ? model.orbitFlight(s.burn) : state.mission === "moon" ? model.moonFlight(s.when, s.burn) : model.marsFlight(s.when, s.burn));
  }
  function brake() { fly(model.brakeFlight(state.flight, state.set.moon.brake)); }
  function coast() { const f = Object.assign({}, state.flight, {coasting: true, resume: state.flight.closestIndex}); fly(f); }
  function brakeAgain() { const f = state.flight.first; state.flight = f; state.phase = "brake"; state.fresh = []; setNow(f.closestIndex, 0); drawAll(); focusKey("brake"); }
  // The last flights stay on the map as thin dotted lines, so tries can be compared.
  function keepOld() {
    const f = state.flight;
    if (!f || f.mission !== state.mission || f.stage === "brake" || f.kept) return;
    f.kept = true;
    const list = state.old[state.mission], step = Math.max(1, Math.floor(f.path.length / 160));
    list.push(f.path.filter((p, i) => i % step === 0 || i === f.path.length - 1));
    if (list.length > 3) list.shift();
  }

  // ---- The map ----
  let scene = null;
  // An oval hangs below the launch point, so the camera moves down to its middle and every oval fits the map.
  function orbitView(v) {
    const f = state.phase === "plan" ? null : state.flight, plan = f || planned, top = model.R.earth + 300;
    if (plan.kind === "escape") { v.half = f ? Math.max(20000, model.distance(view.now) * 1.26) : 60000; v.middle = 0; return; }
    const low = Math.max(top, Math.min(400000, plan.high + model.R.earth));
    v.half = Math.max(9500, (low + top) / 2 * ($("map").clientWidth < 640 ? 1.34 : 1.2)); v.middle = (top - low) / 2;
  }
  function paint() {
    if (!scene) return;
    const planning = state.phase === "plan", f = state.flight, m = state.mission, s = settings();
    const words = {earth: t("Earth"), moon: t("Moon"), mars: t("Mars"), sun: t("Sun"), zoom: t("Earth, zoomed in"), ghost: m === "moon" ? t("Moon on day {day}", {day: fmt(planned.time / model.DAY, 1)}) : t("Mars on day {day}", {day: fmt(planned.time)})};
    const v = {mission: m, words, old: state.old[m], plan: planning ? plannedPath : null, path: planning ? [] : f.path, index: view ? view.index : 0, now: planning ? null : view.now,
      flame: view && !planning ? view.flame : 0, fx: view && view.fx, fxTime: view ? view.fxTime : 0, party: view && !planning ? view.party : 0, arrows: state.arrows};
    if (m === "orbit") { orbitView(v); v.push = planning ? s.burn : 0; }
    if (m === "moon") {
      const rm = planning ? Infinity : model.moonDistance(v.now), close = !planning && (f.stage === "brake" || f.closest < 45000);
      v.near = !close ? 0 : f.stage === "brake" ? 1 : ease((130000 - rm) / 100000);
      v.closeHalf = f && f.stage === "brake" && !planning ? Math.min(75000, Math.max(6000, (f.high + model.R.moon) * 1.2)) : Math.min(130000, Math.max(6000, rm * 1.6));
      if (state.phase === "brake") { const b = model.brakeFlight(f, s.brake); v.brakePlan = b.path; v.brakeGood = b.kind === "caught"; v.closeHalf = Math.max(6000, Math.min(26000, Math.max(rm * 1.6, (b.kind === "caught" ? b.high + model.R.moon : 0) * 1.2))); v.backward = s.brake > 0; }
      v.backward = v.backward || (!planning && f.stage === "brake" && v.flame > 0);
      v.ghost = planning && state.ghost.moon && planned.reaches ? planned.moon : null;
      const early = !planning && f.stage === "coast" && !f.coasting && view.now[0] < 6000;
      v.lens = planning || early ? {angle: model.burnAngle(planning ? s.when : f.when), push: ((planning ? s.burn : f.burn) - 2.5) / 0.9} : null;
    }
    if (m === "mars") {
      v.day = planning ? s.when : f.when + v.now[0] / model.DAY; v.push = (s.burn - 2.9) / 2.1;
      v.ghost = planning && state.ghost.mars && planned.reaches ? planned.mars : null;
    }
    scene.draw(v);
  }
  function mapLabel() {
    const m = state.mission;
    $("canvas").setAttribute("aria-label", state.phase === "plan" ? t("Map of the {mission} mission.", {mission: t(TABS[m])}) + " " + planWords()
      : state.phase === "fly" ? t("Map of the {mission} mission.", {mission: t(TABS[m])}) + " " + t("The ship is flying.")
      : state.phase === "brake" ? t("Map of the {mission} mission.", {mission: t(TABS[m])}) + " " + planWords() : t("Map of the {mission} mission.", {mission: t(TABS[m])}) + " " + report(state.flight).text);
  }

  // ---- The numbers on the map ----
  let hud = null;
  function drawHud(fresh) {
    const box = $("hud"), planning = state.phase === "plan";
    box.hidden = planning; // while planning, the date stands at its slider
    if (box.hidden) { hud = null; box.replaceChildren(); return; }
    if (fresh || !hud) {
      box.replaceChildren(); hud = {};
      [["time", state.mission === "mars" ? w("Date") : w("Time")], ["speed", w("Speed")], ["far", w("Distance")]].forEach(([key, label]) => {
        const row = el("div", {}, box); hud[key + "Label"] = el("dt", {}, row, t(label)); hud[key] = el("dd", {}, row);
      });
    }
    const p = view.now, f = state.flight;
    if (state.mission === "mars") {
      const day = p[0] / model.DAY, m = model.planetAt("mars", model.FIRST_DAY + f.when + day);
      const narrow = $("map").clientWidth < 480; // no room for the date on a phone
      hud.timeLabel.textContent = narrow ? t("Time") : t("Date");
      hud.time.textContent = narrow ? t("{d} days", {d: fmt(day)}) : date(Math.round(f.when + day)) + " (" + t("day {day}", {day: fmt(day)}) + ")";
      hud.speed.textContent = fmt(model.speed(p), 1) + " km/s";
      hud.farLabel.textContent = t("To Mars"); hud.far.textContent = t("{n} million km", {n: million(Math.hypot(p[1] - m[0], p[2] - m[1]))});
      return;
    }
    const near = state.mission === "moon" && model.moonDistance(p) < 60000;
    hud.time.textContent = clock(p[0]);
    hud.speed.textContent = fmt(near ? model.speed(model.fromMoon(p)) : model.speed(p), 2) + " km/s";
    hud.speedLabel.textContent = near ? t("Speed past the Moon") : t("Speed");
    hud.farLabel.textContent = near ? t("Above the Moon") : t("Above the ground");
    hud.far.textContent = km(Math.max(0, near ? model.moonDistance(p) - model.R.moon : model.distance(p) - model.R.earth));
  }
  function drawMapTools() {
    const box = $("maptools");
    box.replaceChildren(); $("map").classList.toggle("zsa-mp-map--key", state.arrows);
    button(t("Forces"), "arrows", {class: "zsa-btn zsa-mp-tool", "aria-pressed": state.arrows ? "true" : "false", "data-zsa-key": "arrows", "aria-describedby": state.arrows ? "zsa-mp-arrowkey" : null}, box, () => {
      state.arrows = !state.arrows; drawMapTools(); paint(); focusKey("arrows");
      announce(state.arrows ? t("Arrows on: velocity, v, and the force of gravity, Fg, show while the ship flies.") : t("Arrows off."));
    });
    if (state.arrows) {
      const key = el("p", {class: "zsa-mp-arrowkey", id: "zsa-mp-arrowkey"}, box);
      el("span", {class: "zsa-mp-key zsa-mp-key--v"}, key, t("v: velocity"));
      rich(el("span", {class: "zsa-mp-key zsa-mp-key--f"}, key), t("F_g: gravity's pull"));
    }
  }

  // ---- The panel: brief or report, sliders, Launch ----
  function focusKey(key) { const node = root.querySelector('[data-zsa-key="' + key + '"]'); if (node) node.focus({preventScroll: true}); return !!node; }
  const brakeText = f => t("You are {alt} above it, moving at {v} km/s. The Moon's gravity will not hold you unless you slow down.", {alt: km(f.closest), v: fmt(f.closestSpeed, 2)});
  const VALUE = {
    burn: value => fmt(value, 2) + " km/s",
    brake: value => fmt(value, 2) + " km/s",
    when: value => state.mission === "mars" ? date(value) : t("{m} min", {m: fmt(value, 1)})
  };
  function spoken(name, value) {
    if (name !== "when") return t("{n} kilometers per second", {n: fmt(value, 2)});
    return state.mission === "mars" ? date(value) : t("{m} min", {m: fmt(value, 1)}) + ", " + t("aimed {aim}", {aim: aheadWords(model.aim(value))});
  }
  let readouts = null;
  function control(parent, name, label, range, stops) {
    const wide = stops.length > 2; // four step buttons: the value stands between them and the slider gets its own row
    const box = el("div", {class: "zsa-mp-control" + (wide ? " zsa-mp-control--wide" : "")}, parent), id = "zsa-mp-" + name, head = el("div", {class: "zsa-mp-controlhead"}, box);
    el("label", {for: id}, head, label);
    const out = el("output", {for: id, class: "zsa-mp-value"}, head), row = el("div", {class: "zsa-mp-controlrow"}, box), under = wide ? el("div", {class: "zsa-mp-controlrow"}, box) : row;
    const input = el("input", {type: "range", id, min: range.min, max: range.max, step: range.step, "data-zsa-key": name});
    const set = (value, from) => {
      const next = model.snap(range, value);
      settings()[name] = next;
      if (from !== input) input.value = next;
      out.textContent = VALUE[name](next); input.setAttribute("aria-valuetext", spoken(name, next));
      changed();
    };
    const nudge = (text, sign, amount, key) => el("button", {type: "button", class: "zsa-mp-nudge" + (amount > range.step ? " zsa-mp-nudge--big" : ""), "aria-label": key[1], "data-zsa-key": name + ":" + key[0]}, row, text)
      .addEventListener("click", () => { set(settings()[name] + sign * amount); announce(spoken(name, settings()[name]) + ". " + planWords()); });
    stops.filter(s => s.sign < 0).forEach(s => nudge(s.text, -1, s.amount, [s.key, s.name]));
    if (wide) row.append(out);
    under.append(input);
    stops.filter(s => s.sign > 0).forEach(s => nudge(s.text, 1, s.amount, [s.key, s.name]));
    input.value = settings()[name]; out.textContent = VALUE[name](settings()[name]); input.setAttribute("aria-valuetext", spoken(name, settings()[name]));
    input.addEventListener("input", () => set(Number(input.value), input));
    input.addEventListener("change", () => announce(planWords()));
    return input;
  }
  const steps = (less, more, amount) => [{sign: -1, text: "\u2212", amount, key: "less", name: less}, {sign: 1, text: "+", amount, key: "more", name: more}];
  let queued = false;
  // A slider moved: go back to planning (the last flight stays as a thin line) and draw the new plan once per frame.
  function changed() {
    if (state.phase === "done") { keepOld(); state.phase = "plan"; state.fresh = []; replan(); drawPanel(true); drawHud(true); drawGoals(); }
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (state.phase === "plan") replan();
      if (readouts) readouts.textContent = planWords();
      mapLabel(); paint();
    });
  }
  // keep: a slider is being used, so its element must stay; only the words above it change.
  function drawPanel(keep) {
    const panel = $("panel"), m = state.mission, focus = document.activeElement && panel.contains(document.activeElement) ? document.activeElement.getAttribute("data-zsa-key") : null;
    if (keep && panel.querySelector(".zsa-mp-words")) { drawWords(panel.querySelector(".zsa-mp-words")); const go = panel.querySelector(".zsa-mp-again"); if (go) go.remove(); return; }
    panel.replaceChildren(); readouts = null;
    drawWords(el("div", {class: "zsa-mp-words"}, panel));
    if (state.phase === "fly") {
      button(t("Skip to the result"), "skip", {class: "zsa-btn zsa-mp-launch zsa-mp-launch--skip", "data-zsa-key": "launch"}, panel, skip);
      if (focus) focusKey("launch");
      return;
    }
    if (state.phase === "brake") {
      control(panel, "brake", t("How hard to brake"), model.MOON.brake, steps(t("Brake a little less"), t("Brake a little more"), model.MOON.brake.step));
      readouts = el("p", {class: "zsa-mp-plan"}, panel, planWords());
      button(t("Fire the brakes"), "brake", {class: "zsa-btn zsa-mp-launch", "data-zsa-key": "launch"}, panel, brake);
      button(t("Keep coasting"), "next", {class: "zsa-btn zsa-mp-second", "data-zsa-key": "coast"}, panel, coast);
      if (focus) focusKey(focus);
      return;
    }
    if (m === "moon") control(panel, "when", t("When to burn"), model.MOON.when, steps(t("A little earlier"), t("A little later"), model.MOON.when.step));
    if (m === "mars") control(panel, "when", t("When to launch"), model.MARS.when, [{sign: -1, text: "\u00ab", amount: 30, key: "month-less", name: t("30 days earlier")}, {sign: -1, text: "\u2212", amount: 1, key: "less", name: t("One day earlier")},
      {sign: 1, text: "+", amount: 1, key: "more", name: t("One day later")}, {sign: 1, text: "\u00bb", amount: 30, key: "month-more", name: t("30 days later")}]);
    control(panel, "burn", t("How hard to burn"), RANGE[m].burn, steps(t("Burn a little less"), t("Burn a little more"), RANGE[m].burn.step));
    readouts = el("p", {class: "zsa-mp-plan"}, panel, planWords());
    button(t("Launch"), "rocket", {class: "zsa-btn zsa-mp-launch", "data-zsa-key": "launch"}, panel, launch);
    if (m !== "orbit") {
      const on = state.ghost[m];
      button(m === "moon" ? t("Show where the Moon will be") : t("Show where Mars will be"), "eye", {class: "zsa-btn zsa-mp-second" + (!on && state.misses[m] > 0 ? " zsa-mp-second--tip" : ""), "aria-pressed": on ? "true" : "false", "data-zsa-key": "ghost"}, panel, () => {
        state.ghost[m] = !on;
        if (state.phase === "done") { keepOld(); state.phase = "plan"; state.fresh = []; }
        replan(); drawAll(); focusKey("ghost"); announce(planWords());
      });
    }
    if (focus) focusKey(focus) || focusKey("launch");
  }
  function drawWords(box) {
    box.replaceChildren();
    const m = state.mission;
    if (state.phase === "brake") {
      box.className = "zsa-mp-words zsa-mp-words--good";
      freshPatches(box);
      el("h2", {class: "zsa-mp-title"}, box, t("You are at the Moon!"));
      el("p", {}, box, brakeText(state.flight));
      return;
    }
    if (state.phase === "done") {
      const r = report(state.flight);
      box.className = "zsa-mp-words zsa-mp-words--" + (r.good ? "good" : "miss");
      freshPatches(box);
      el("h2", {class: "zsa-mp-title", id: "zsa-mp-result"}, box, r.title);
      el("p", {}, box, r.text);
      if (r.tip) el("p", {class: "zsa-mp-tip"}, box, r.tip);
      const row = el("div", {class: "zsa-mp-again"}, box), f = state.flight;
      if (f.stage === "brake" && f.kind !== "caught") button(t("Go back and brake again"), "brake", {class: "zsa-btn zsa-mp-chip", "data-zsa-key": "brake-again"}, row, brakeAgain);
      const next = m === "orbit" && has("around") ? "moon" : m === "moon" && has("reach") ? "mars" : null;
      if (next && r.good && !has(model.GOALS[next][0])) button(next === "moon" ? t("Fly to the Moon") : t("Fly to Mars"), "next", {class: "zsa-btn zsa-mp-chip zsa-mp-chip--go", "data-zsa-key": "next"}, row, () => { choose(next); focusKey("tab:" + next); });
      button(t("Why?"), "why", {class: "zsa-btn zsa-mp-chip", "data-zsa-key": "why"}, row, () => openCard(r.card));
      return;
    }
    box.className = "zsa-mp-words";
    if (state.phase === "fly") {
      el("h2", {class: "zsa-mp-title"}, box, t("In flight"));
      el("p", {}, box, state.flight.stage === "brake" ? t("The ship turned around and fired its engine forward. That push slowed it down. Now gravity bends its path.")
        : state.flight.coasting ? t("The engine stays off. Only gravity changes the ship's path.") : t("The engine fired once. Now the ship coasts, and only gravity changes its path."));
      return;
    }
    el("h2", {class: "zsa-mp-title"}, box, t(TITLES[m]));
    el("p", {}, box, t(BRIEFS[m]));
  }
  function freshPatches(box) {
    state.fresh.forEach(goal => {
      const row = el("p", {class: "zsa-mp-fresh"}, box);
      patch(goal, state.mission, true, row);
      el("span", {}, row, t("Patch earned: {goal}.", {goal: t(GOALS[goal])}));
    });
  }
  function openCard(id) {
    const card = $("card-" + id);
    card.open = true;
    card.scrollIntoView({block: "center", behavior: still.matches ? "auto" : "smooth"});
    card.querySelector("summary").focus({preventScroll: true});
  }

  // ---- Mission tabs and goals ----
  const count = m => model.GOALS[m].filter(has).length;
  function drawTabs() {
    const box = $("tabs"), focus = box.contains(document.activeElement) ? document.activeElement.getAttribute("data-zsa-key") : null;
    box.replaceChildren();
    model.MISSIONS.forEach((m, i) => {
      const node = el("button", {type: "button", class: "zsa-mp-tab zsa-mp-tab--" + m, "aria-pressed": m === state.mission ? "true" : "false", "data-zsa-key": "tab:" + m}, box);
      el("span", {class: "zsa-mp-tabnumber", "aria-hidden": "true"}, node, String(i + 1));
      el("span", {}, node, t(TABS[m]));
      const pips = el("span", {class: "zsa-mp-pips", "aria-hidden": "true"}, node);
      model.GOALS[m].forEach(goal => el("span", {class: "zsa-mp-pip" + (has(goal) ? " zsa-mp-pip--on" : "")}, pips));
      el("span", {class: "zsa-sr-only"}, node, t("{n} of 3 patches", {n: count(m)}));
      node.addEventListener("click", () => choose(m));
    });
    if (focus) focusKey(focus);
  }
  function choose(m) {
    if (m === state.mission) return;
    cancelAnimationFrame(frame); play = null; keepOld();
    state.mission = m; state.phase = "plan"; state.flight = null; state.fresh = []; view = null;
    replan(); drawAll();
    announce(t(TITLES[m]) + ". " + t(BRIEFS[m]));
  }
  function drawGoals() {
    const box = $("goals"), m = state.mission;
    box.replaceChildren();
    el("h2", {class: "zsa-mp-goalstitle"}, box, t("Patches to earn"));
    const list = el("ul", {class: "zsa-mp-goallist"}, box);
    model.GOALS[m].forEach(goal => {
      const on = has(goal), item = el("li", {class: "zsa-mp-goal" + (on ? " zsa-mp-goal--on" : "") + (state.fresh.includes(goal) ? " zsa-mp-goal--fresh" : "")}, list);
      patch(goal, m, on, item);
      const words = el("span", {}, item, t(GOALS[goal]));
      if (on) el("span", {class: "zsa-sr-only"}, words, " " + t("(earned)"));
    });
  }

  // ---- The log: every flight in words, ready to copy ----
  function how(f) {
    const burn = fmt(f.burn, 2) + " km/s";
    if (f.mission === "orbit") return t("Burn {burn}.", {burn});
    if (f.mission === "mars") return t("Launch {date}, burn {burn}.", {date: date(f.when), burn});
    return t("Burn {burn} at {m} min, aimed {aim}.", {burn, m: fmt(f.when, 1), aim: aheadWords(model.aim(f.when))}) + (f.stage === "brake" ? " " + t("Brake {burn}.", {burn: fmt(f.brake, 2) + " km/s"}) : "");
  }
  function drawLog() {
    const box = $("log");
    box.replaceChildren();
    el("h2", {id: "zsa-mp-log-title"}, box, t("Flight log"));
    if (!state.log.length) { el("p", {class: "zsa-mp-small-text"}, box, t("Your flights will be listed here.")); return; }
    const total = model.MISSIONS.reduce((sum, m) => sum + count(m), 0);
    const rows = [[t("Activity"), t("Mission Planner")], [t("Patches"), t("{n} of 9", {n: total})]];
    state.log.forEach((f, i) => { const r = report(f); rows.push([t("Flight {n}: {mission}", {n: i + 1, mission: t(TABS[f.mission])}), how(f) + " " + r.title + ". " + r.text]); });
    kit.dataPanel(box, {prefix: "zsa-mp", t, rows, button});
  }

  // ---- The physics cards: a small drawing, an equation, the student's own numbers and the lesson ----
  const LESSONS = {
    push: ["science/physics/unit-2-forces-and-newtons-laws/newtons-third-law/", w("Newton's Third Law")],
    gravity: ["science/physics/unit-6-fields/gravitational-fields-and-orbits/", w("Gravitational Fields and Orbits")],
    aim: ["science/physics-1/unit-2-force-and-translational-dynamics/2-9-circular-motion/", w("2.9 Circular Motion")],
    oval: ["science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/6-6-motion-of-orbiting-satellites/", w("6.6 Motion of Orbiting Satellites")],
    window: ["science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/6-6-motion-of-orbiting-satellites/", w("6.6 Motion of Orbiting Satellites")]
  };
  function figure(id, label) {
    const box = $("fig-" + id);
    box.replaceChildren();
    return svg("svg", {viewBox: "0 0 320 130", class: "zsa-mp-drawing", role: "img", "aria-label": label, focusable: "false"}, box);
  }
  const say = (g, x, y, text, anchor, cls) => svg("text", {x, y, "text-anchor": anchor || "middle", class: cls || null}, g, text);
  function tip(g, x1, y1, x2, y2, color, dash) {
    const a = Math.atan2(y2 - y1, x2 - x1), p = d => (x2 - 11 * Math.cos(a + d)).toFixed(1) + " " + (y2 - 11 * Math.sin(a + d)).toFixed(1);
    svg("path", {d: "M" + x1 + " " + y1 + "L" + x2 + " " + y2 + "M" + p(0.5) + "L" + x2 + " " + y2 + "L" + p(-0.5), fill: "none", stroke: color, "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": dash || null}, g);
  }
  function drawCards() {
    let g = figure("push", t("The ship pushes gas to the left. The gas pushes the ship to the right with an equal force."));
    svg("path", {d: "M150 52h52q22 5 26 13-4 8-26 13h-52z", fill: "#e2e8f0", stroke: "#1e293b", "stroke-width": 2}, g);
    svg("path", {d: "M150 56l-14-6v30l14-6z", fill: "#94a3b8", stroke: "#1e293b", "stroke-width": 2}, g);
    svg("path", {d: "M134 52Q98 50 74 65q24 15 60 13z", fill: "#fdba74"}, g);
    tip(g, 66, 65, 14, 65, "#c2410c"); tip(g, 236, 65, 288, 65, "#1d4ed8");
    say(g, 66, 32, t("ship pushes gas")); say(g, 236, 32, t("gas pushes ship")); say(g, 160, 118, t("same size, opposite directions"));

    g = figure("gravity", t("Gravity on the ground is 9.8 newtons per kilogram. At 300 km up it is 9.0 newtons per kilogram."));
    [[t("On the ground"), 9.8, "#1d4ed8"], [t("300 km up"), 9.0, "#6d28d9"]].forEach(([name, value, color], i) => {
      const y = 22 + i * 56;
      say(g, 8, y, name, "start"); svg("rect", {x: 8, y: y + 8, width: value * 21, height: 22, rx: 5, fill: color}, g); say(g, 16 + value * 21, y + 25, value.toFixed(1) + " N/kg", "start", "zsa-mp-strong");
    });

    g = figure("aim", t("Earth on the left. The Moon now is at the lower right. The ship's path leads to a place higher up, where the Moon will be."));
    svg("path", {d: "M262 118A190 190 0 0 0 214 14", fill: "none", stroke: "#64748b", "stroke-width": 2, "stroke-dasharray": "3 6"}, g);
    svg("circle", {cx: 60, cy: 104, r: 13, fill: "#1d6fd1"}, g);
    svg("path", {d: "M72 98C130 70 190 45 232 38", fill: "none", stroke: "#c2410c", "stroke-width": 3, "stroke-dasharray": "2 7", "stroke-linecap": "round"}, g);
    svg("circle", {cx: 261, cy: 106, r: 9, fill: "#a8a29e", stroke: "#57534e", "stroke-width": 2}, g); svg("circle", {cx: 233, cy: 37, r: 9, fill: "none", stroke: "#57534e", "stroke-width": 2, "stroke-dasharray": "4 3"}, g);
    say(g, 60, 80, t("Earth")); say(g, 246, 111, t("Moon now"), "end"); say(g, 222, 22, t("Moon when you get there"), "end");

    g = figure("oval", t("An oval path with Earth near one end. The ship is fast close to Earth and slow far from it."));
    svg("ellipse", {cx: 160, cy: 64, rx: 112, ry: 48, fill: "none", stroke: "#64748b", "stroke-width": 2}, g);
    svg("circle", {cx: 68, cy: 64, r: 10, fill: "#1d6fd1"}, g);
    tip(g, 48, 64, 48, 118, "#0e7490"); tip(g, 272, 64, 272, 42, "#0e7490");
    say(g, 90, 69, t("close: fast"), "start"); say(g, 260, 69, t("far: slow"), "end");

    g = figure("window", t("The Sun in the middle. Earth on the inner circle, and Mars ahead of it on the outer circle, with a curved path between them."));
    svg("circle", {cx: 160, cy: 118, r: 9, fill: "#f59e0b"}, g);
    svg("path", {d: "M88 118a72 72 0 0 1 144 0", fill: "none", stroke: "#1d4ed8", "stroke-width": 2, "stroke-dasharray": "3 6"}, g); svg("path", {d: "M50 118a110 110 0 0 1 220 0", fill: "none", stroke: "#c2410c", "stroke-width": 2, "stroke-dasharray": "3 6"}, g);
    svg("circle", {cx: 226, cy: 90, r: 9, fill: "#1d6fd1"}, g); svg("circle", {cx: 203, cy: 17, r: 8, fill: "#c2410c"}, g);
    say(g, 214, 95, t("Earth"), "end"); say(g, 218, 18, t("Mars"), "start");

    $("eq-gravity").replaceChildren(); rich($("eq-gravity"), t("g = GM/r² = 9.0 N/kg, and F_g = mg"));
    $("eq-oval").replaceChildren(); rich($("eq-oval"), t("K + U_G stays the same, and v₁r₁ = v₂r₂"));
    Object.entries(LESSONS).forEach(([id, [path, name]]) => {
      const box = $("lesson-" + id); box.replaceChildren();
      el("span", {}, box, t("Lesson:") + " ");
      el("a", {href: kit.backLink(SITE + path, i18n.lang, null)}, box, t(name));
    });
    drawYours();
  }
  function drawYours() {
    const put = (id, text) => { const box = $("yours-" + id); box.textContent = text || ""; box.hidden = !text; };
    const last = state.log[state.log.length - 1], orbit = state.log.filter(f => f.mission === "orbit" && f.kind === "orbit").pop(), moon = state.log.filter(f => f.mission === "moon" && f.plan && f.plan.reaches).pop();
    put("push", last && last.burn > 0 ? t("Your {burn} km/s burn threw out about {p}% of the ship's starting mass as gas.", {burn: fmt(last.burn, 2), p: fmt(model.gasShare(last.burn) * 100)}) : "");
    const high = orbit && model.field(orbit.high + model.R.earth);
    put("gravity", orbit ? t("At the highest point of your orbit, {high} up, g was {g} N/kg.", {high: km(orbit.high), g: fmt(high, high < 1 ? 3 : 1)}) : "");
    put("aim", moon ? t("Your last trip took {day} days to get that far. The Moon moved {n} along its path in that time.", {day: fmt(moon.plan.time / model.DAY, 1), n: degrees(moon.plan.time / model.MOON_PERIOD * 360)}) : "");
    if (orbit) {
      const r1 = orbit.low + model.R.earth, r2 = orbit.high + model.R.earth;
      put("oval", t("Your orbit: {v1} km/s × {r1} km at the closest point, {v2} km/s × {r2} km at the farthest. Both give about {L}.", {v1: fmt(orbit.lowSpeed, 2), r1: fmt(r1), v2: fmt(orbit.highSpeed, 2), r2: fmt(r2), L: fmt(Math.round(orbit.lowSpeed * r1 / 100) * 100)}));
    } else put("oval", "");
    const days = state.arrivals.slice().sort((a, b) => a - b), gap = days.length > 1 ? days[days.length - 1] - days[0] : 0;
    put("window", gap > 365 ? t("Your launches that worked: {first} and {second}. That is about {n} months apart.", {first: date(days[0]), second: date(days[days.length - 1]), n: fmt(gap / 30.44)}) : "");
  }

  // ---- Whole page ----
  function drawAll() { drawTabs(); drawPanel(); drawHud(true); drawMapTools(); drawGoals(); drawLog(); drawYours(); mapLabel(); paint(); }
  function setBackLink() { $("back").href = kit.backLink(LESSON, i18n.lang, params.get("from")); }
  i18n.onChange = () => {
    restoreStatic(t);
    setBackLink();
    drawCards(); drawAll();
    kit.relink(root, i18n, ["zsa-mp-back"]);
  };
  setBackLink();
  replan();
  scene = scenes.create($("canvas"), model);
  scene.resize();
  drawCards(); drawAll();
  if (typeof ResizeObserver === "function") new ResizeObserver(() => { if (scene.resize()) paint(); }).observe($("map"));
  else addEventListener("resize", () => { if (scene.resize()) paint(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => paint());
}());
