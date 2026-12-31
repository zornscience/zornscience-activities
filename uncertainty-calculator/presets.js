(function () {
  "use strict";
  // The ready-made labs and the measuring tools. Words here are the English keys that copy.js translates.
  //
  // A lab: formula (read by model.js), answer {symbol, name, says: the report's first
  // sentence, unit: only for %}, accepted (optional) and
  // goal: the percent uncertainty to beat by changing a tool (tools: how many it takes). A measurement: symbol, name, value and u as typed text,
  // unit (a key of model.UNITS), kind (which tools fit), calc (the unit the formula needs, when it differs).
  // exact: counted, or known so much better than the readings that its uncertainty never matters here.
  var LABS = [
    {id: "density", name: "Density", icon: "cylinder", story: "You pour glycerin into a graduated cylinder on a zeroed balance, then read both.",
      answer: {symbol: "ρ", name: "density", says: "The density is {answer}"}, formula: "m/V", accepted: "1.26", acceptedNote: "glycerin", goal: 2,
      vars: [{id: "m", name: "Mass", value: "20.21", u: "0.01", unit: "g", kind: "mass", calc: "g"},
        {id: "V", name: "Volume", value: "16.0", u: "0.5", unit: "mL", kind: "volume", calc: "mL"}]},
    {id: "yield", name: "Percent yield", icon: "yield", story: "You weigh filter paper, then the paper with your dry copper on it.",
      answer: {symbol: "", name: "percent yield", unit: "%", says: "The percent yield is {answer}"}, formula: "(m2-m1)/mt*100", goal: 1, tools: 2,
      vars: [{id: "m2", name: "Paper with copper", value: "2.47", u: "0.01", unit: "g", kind: "mass"},
        {id: "m1", name: "Paper alone", value: "1.35", u: "0.01", unit: "g", kind: "mass"},
        {id: "mt", name: "Theoretical yield", value: "1.27", u: "0.01", unit: "g", kind: "mass"}]},
    {id: "molarity", name: "Molarity", icon: "flask", story: "You dissolve weighed salt, NaCl, and add water to make 100.0 mL of solution.",
      answer: {symbol: "M", name: "molarity", says: "The molarity is {answer}"}, formula: "m/(MM*V)", goal: 0.3,
      vars: [{id: "m", name: "Mass of NaCl", value: "5.84", u: "0.01", unit: "g", kind: "mass"},
        {id: "V", name: "Volume of solution", value: "100.0", u: "0.5", unit: "mL", kind: "volume", calc: "L"},
        {id: "MM", name: "Molar mass of NaCl", value: "58.44", u: "", unit: "g/mol", exact: true}]},
    {id: "speed", name: "Speed", icon: "cart", story: "You time a cart by hand as it rolls along a track.",
      answer: {symbol: "v", name: "speed", says: "The speed is {answer}"}, formula: "d/t", goal: 1,
      vars: [{id: "d", name: "Distance", value: "2.000", u: "0.001", unit: "m", kind: "length"},
        {id: "t", name: "Time", value: "1.60", u: "0.05", unit: "s", kind: "time"}]},
    {id: "gravity", name: "g from a pendulum", icon: "pendulum", story: "You time 10 full swings of a pendulum, not just one.",
      answer: {symbol: "g", name: "acceleration due to gravity", says: "The acceleration due to gravity is {answer}"}, formula: "4*π^2*L/(t/N)^2", accepted: "9.8", acceptedNote: "gravity near Earth's surface", goal: 0.3,
      vars: [{id: "L", name: "Pendulum length", value: "80.0", u: "0.1", unit: "cm", kind: "length", calc: "m"},
        {id: "t", name: "Time for all swings", value: "17.95", u: "0.05", unit: "s", kind: "time", calc: "s"},
        {id: "N", name: "Number of swings", value: "10", u: "", unit: "", exact: true}]},
    {id: "heat", name: "Heat", icon: "heat", story: "You warm water in a cup and read a thermometer before and after.",
      answer: {symbol: "q", name: "heat", says: "The heat is {answer}"}, formula: "m*c*(T2-T1)", goal: 5, tools: 2,
      vars: [{id: "m", name: "Mass of water", value: "50.0", u: "0.1", unit: "g", kind: "mass"},
        {id: "T2", name: "Final temperature", value: "28.0", u: "0.5", unit: "°C", kind: "temperature"},
        {id: "T1", name: "Starting temperature", value: "21.5", u: "0.5", unit: "°C", kind: "temperature"},
        {id: "c", name: "Specific heat of water", value: "4.18", u: "", unit: "J/(g·°C)", exact: true}]}
  ];
  // Build your own starts as the area of a card, so there is something to change right away.
  var OWN = {id: "own", name: "Build your own", icon: "own", story: "Name your measurements, then write the formula with their letters.",
    answer: {symbol: "?", name: ""}, formula: "A*B",
    vars: [{id: "A", name: "Length", value: "12.0", u: "0.1", unit: "cm", kind: "length"},
      {id: "B", name: "Width", value: "5.0", u: "0.1", unit: "cm", kind: "length"}]};

  // The tools. u is in `unit`; max is the most the tool can read, in the same unit (only: the one amount it measures). why: where the number comes from.
  // Marks: half of the smallest mark. Digital display: 1 in the last digit. A length has two ends, so half a mark at
  // each end (this matches the ZornScience meter stick lab: a position is good to 0.1 cm).
  // By hand, 0.05 s matches the ZornScience projectile lab.
  var TOOLS = {
    mass: [
      {id: "balance-0.1", art: "balance", show: "0.0", name: "Balance, 1 decimal", u: "0.1", unit: "g", why: "digital"},
      {id: "balance-0.01", art: "balance", show: "0.00", name: "Balance, 2 decimals", u: "0.01", unit: "g", why: "digital"},
      {id: "balance-0.001", art: "balance", show: "0.000", name: "Balance, 3 decimals", u: "0.001", unit: "g", why: "digital"}
    ],
    volume: [
      {id: "cylinder-10", art: "cylinder", show: "10", name: "10 mL cylinder", u: "0.05", unit: "mL", max: 10, why: "marks", mark: "0.1 mL"},
      {id: "cylinder-25", art: "cylinder", show: "25", name: "25 mL cylinder", u: "0.25", unit: "mL", max: 25, why: "marks", mark: "0.5 mL"},
      {id: "cylinder-100", art: "cylinder", show: "100", name: "100 mL cylinder", u: "0.5", unit: "mL", max: 100, why: "marks", mark: "1 mL"},
      {id: "buret", art: "buret", show: "50", name: "Buret, one reading", u: "0.05", unit: "mL", max: 50, why: "marks", mark: "0.1 mL"},
      {id: "flask", art: "flask", show: "100", name: "100 mL volumetric flask", u: "0.1", unit: "mL", only: 100, why: "printed"},
      {id: "beaker", art: "beaker", show: "250", name: "Beaker", u: "5", unit: "%", why: "beaker"}
    ],
    length: [
      {id: "ruler", art: "ruler", show: "", name: "Ruler or meter stick", u: "0.1", unit: "cm", why: "ends", mark: "0.1 cm"},
      {id: "caliper", art: "caliper", show: "", name: "Caliper", u: "0.01", unit: "cm", max: 15, why: "caliper"},
      {id: "tape", art: "tape", show: "", name: "Tape measure across a room", u: "0.5", unit: "cm", why: "tape"}
    ],
    time: [
      {id: "stopwatch", art: "stopwatch", show: "", name: "Stopwatch, by hand", u: "0.05", unit: "s", why: "hand"},
      {id: "video", art: "video", show: "30", name: "Video, 30 frames a second", u: "0.03", unit: "s", why: "video"},
      {id: "gate", art: "gate", show: "", name: "Photogate", u: "0.001", unit: "s", why: "digital"},
      {id: "clock", art: "clock", show: "", name: "Clock with a second hand", u: "1", unit: "s", why: "clock"}
    ],
    temperature: [
      {id: "thermometer", art: "thermometer", show: "", name: "Glass thermometer", u: "0.5", unit: "°C", why: "marks", mark: "1 °C"},
      {id: "probe", art: "probe", show: "0.0", name: "Digital thermometer", u: "0.1", unit: "°C", why: "digital"}
    ]
  };
  var WHY = {
    digital: "Digital display: 1 in the last digit.",
    marks: "A mark every {mark}. Half a mark is ±{u}.",
    ends: "A mark every {mark}. Half a mark at each end adds up to ±{u}.",
    printed: "Look for the ± printed on the glass. This is a common one.",
    beaker: "The lines are only a rough guide, often good to about 5%.",
    caliper: "Reads to 0.01 cm.",
    tape: "Long tapes sag and slip. Use more if yours did.",
    hand: "Your reaction time sets this, not the display. Use more if you weren't sure.",
    video: "You can be off by about one frame.",
    clock: "You can only read whole seconds."
  };
  // Which tools fit a unit in Build your own.
  var KIND_OF_UNIT = {g: "mass", kg: "mass", mg: "mass", mL: "volume", L: "volume", "cm³": "volume", cm: "length", m: "length", mm: "length", km: "length",
    s: "time", min: "time", ms: "time", "°C": "temperature", K: "temperature"};
  // The units offered in the menu of a measurement of each kind; Build your own offers all of them.
  var UNITS_OF_KIND = {mass: ["g", "kg", "mg"], volume: ["mL", "L"], length: ["cm", "m", "mm"], time: ["s", "min", "ms"], temperature: ["°C", "K"]};
  var ALL_UNITS = ["", "g", "kg", "mg", "mL", "L", "cm³", "mm", "cm", "m", "km", "s", "min", "ms", "°C", "K", "mol", "g/mol", "mol/L", "g/mL", "J/(g·°C)", "m/s", "m/s²", "N", "J", "V", "A", "Ω", "kPa", "atm", "°"];
  var LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

  var api = {LABS: LABS, OWN: OWN, TOOLS: TOOLS, WHY: WHY, KIND_OF_UNIT: KIND_OF_UNIT, UNITS_OF_KIND: UNITS_OF_KIND, ALL_UNITS: ALL_UNITS, LETTERS: LETTERS};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="uncertainty-calculator"]');
  if (root) root.addEventListener("zsa:request-presets", function (event) { event.detail.receive(api); });
}());
