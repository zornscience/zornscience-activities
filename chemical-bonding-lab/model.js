// Chemical Bonding Lab model: the four unknowns and the hot plate temperatures, with no DOM. lab.js draws and reports
// from this one copy (through the zsa-bd:request-model event), and the Lab check (labcheck.js) reads its answers from
// it through the lab's zsa-bd:request-lab event. Runs in Node too (module.exports) for the unit tests.
(function () {
  "use strict";
  // Each sample's responses. solid and conductivity are the tester and meter words; dissolved says whether the solid
  // dissolves completely in water. Every sentence here is an English key in data.js.
  var samples = {
    1: {appearance: "Shiny, silver-gray solid with a reflective metallic surface.", solid: "VERY HIGH", water: "An undissolved silver-gray solid remains at the bottom. The water stays clear.", cyclo: "The silver-gray solid remains undissolved; the solvent stays clear.", dissolved: false, conductivity: "NONE", press: "The solid flattens into a thin piece rather than crumbling. It is malleable."},
    2: {appearance: "White, angular crystals. Facets reflect the light, but the sample has no metallic luster.", solid: "NONE", water: "The white crystals dissolve completely, leaving a clear, colorless solution.", cyclo: "The white crystals remain at the bottom. No visible dissolution.", dissolved: true, conductivity: "HIGH", press: "The crystals fracture into smaller angular pieces. The solid is brittle."},
    3: {appearance: "White to off-white granules with a dull, powdery surface.", solid: "NONE", water: "The pale granules dissolve completely, leaving a clear, colorless solution.", cyclo: "The pale granules remain undissolved. The solvent stays clear.", dissolved: true, conductivity: "NONE", press: "The granules crumble into finer powder. The solid is brittle."},
    4: {appearance: "Dark gray crystals with a violet cast and reflective facets.", solid: "NONE", water: "Only a small portion dissolves. Dark crystals remain under a faint yellow-brown liquid.", cyclo: "The dark crystals dissolve, producing a violet solution.", dissolved: false, conductivity: "NONE", press: "The dark crystals break into small fragments. The solid is brittle."}
  };
  // Temperatures in the lab, in °C: the plate limit and where each unknown changes on the foil boat.
  var melt = {plate: 300, tinMelts: 232, lactoseBrowns: 203, iodineMelts: 114, iodineVaporizes: 184, iodineSublimes: 80};
  // What a portion has done once the plate has reached `peak` °C. The same thresholds the foil boat drawing uses.
  function state(n, peak) {
    if (n === 1) return peak >= melt.tinMelts ? "melted" : "solid";
    if (n === 3) return peak >= melt.lactoseBrowns ? "decomposed" : "solid";
    if (n === 4) return peak >= melt.iodineVaporizes ? "vaporized" : peak >= melt.iodineMelts ? "melted" : "solid";
    return "solid"; // Unknown 2 stays solid up to the plate limit
  }
  Object.keys(samples).forEach(function (n) { Object.freeze(samples[n]); });
  var api = Object.freeze({samples: Object.freeze(samples), melt: Object.freeze(melt), state: state});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="chemical-bonding-lab"]');
  if (root) root.addEventListener("zsa-bd:request-model", function (event) { event.detail.receive(api); });
}());
