(function () {
  "use strict";
  // Metals, Nonmetals & Metalloids Lab: the words and numbers the bench shows, with no DOM. lab.js draws the bench from
  // this table and the Lab check (labcheck.js) fills its questions from it, so the lab and the check share one copy.
  // Runs in Node (module.exports) for the unit tests and in the page through the "zsa-mt:request-model" event
  // on the root. The strings are the English ones; the page passes them through t() for Spanish.
  //
  // color and luster: the start of the bench note at the Appearance station. press: the status line after a press with
  // the pestle. current: the tester reading with both probes on the solid.
  var SAMPLES = Object.freeze({
    A: Object.freeze({color: "Silvery gray", luster: "shiny", press: "SOLID FLATTENS", current: "STRONG"}),
    B: Object.freeze({color: "Yellow", luster: "dull", press: "SOLID FRACTURES", current: "NONE"}),
    C: Object.freeze({color: "Dark gray", luster: "shiny", press: "SOLID FRACTURES", current: "WEAK"})
  });
  // Status lines at the Malleability station: while the pestle presses, and before the first press.
  var STATES = Object.freeze({pressing: "TESTING MALLEABILITY", fresh: "FRESH SOLID IN MORTAR"});
  // The tester reading with the probes lifted (an open circuit), for every sample.
  var OPEN = "OPEN";
  // The acid observation lasts END simulated seconds (five minutes). The clock runs SPEED times faster than real time.
  var END = 300, SPEED = 20;
  // The tube starts at room temperature. Only Unknown A reacts: after a 35 s delay (the surface oxide layer) it warms
  // the tube by 2.6 °C over the next 220 s, then holds.
  var ROOM = 22, RISE = 2.6, DELAY = 35, RAMP = 220;
  function acidTemperature(sample, elapsed) {
    var warming = sample === "A" ? Math.max(0, Math.min(1, (elapsed - DELAY) / RAMP)) * RISE : 0;
    return ROOM + warming;
  }
  // The temperature readout: one decimal and the unit, exactly as the bench shows it.
  function formatTemperature(v) { return v.toFixed(1) + " °C"; }

  var api = Object.freeze({SAMPLES: SAMPLES, STATES: STATES, OPEN: OPEN, END: END, SPEED: SPEED, acidTemperature: acidTemperature,
    formatTemperature: formatTemperature});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="metals-lab"]');
  if (root) root.addEventListener("zsa-mt:request-model", function (event) { event.detail.receive(api); });
}());
