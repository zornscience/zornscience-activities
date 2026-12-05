(function () {
  "use strict";
  // Virtual Flame Test Lab: the eight known salts, the only copy. lab.js draws the bottles and the flame from them and
  // labcheck.js fills the Lab check choices from them. observation is the color text the flame readout prints, with
  // " flame" after it (data.js has each full readout in Mexican Spanish).
  const salts = [
    {id: "li", name: "Lithium", symbol: "Li", formula: "LiCl", color: "#fa315a", observation: "Crimson red"},
    {id: "na", name: "Sodium", symbol: "Na", formula: "NaCl", color: "#ffd332", observation: "Intense golden yellow"},
    {id: "k", name: "Potassium", symbol: "K", formula: "KCl", color: "#c397ff", observation: "Pale lilac"},
    {id: "ca", name: "Calcium", symbol: "Ca", formula: "CaCl₂", color: "#ff824e", observation: "Orange-red / brick red"},
    {id: "sr", name: "Strontium", symbol: "Sr", formula: "SrCl₂", color: "#ff3440", observation: "Scarlet red"},
    {id: "ba", name: "Barium", symbol: "Ba", formula: "BaCl₂", color: "#b5e75d", observation: "Apple green"},
    {id: "cu", name: "Copper", symbol: "Cu", formula: "CuCl₂", color: "#37edbd", observation: "Blue-green"},
    {id: "cs", name: "Cesium", symbol: "Cs", formula: "CsCl", color: "#6d8cff", observation: "Blue-violet"}
  ];
  const api = {salts: salts, count: salts.length, byId: function (id) { return salts.find(function (s) { return s.id === id; }); }};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="flame-test-lab"]');
  if (root) root.addEventListener("flame-test-model", function (event) { event.detail.receive(api); });
}());
