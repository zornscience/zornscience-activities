// Faraday's Law · Magnet Drop: the drop model, shared by the lab (lab.js) and its Lab check (labcheck.js).
// A magnet falls 1.13 m under gravity with a speed-dependent magnetic drag, F = −kv, where k depends on the tube
// material and the square of the magnet strength, and fades in and out at the ends of the tube. A free-fall magnet
// falls beside it. The poles do not enter the drag, so reversing them leaves every time unchanged.
// In the browser this is the global FaradayModel; in Node, for the unit tests, it is module.exports.
(function () {
  "use strict";
  var G = 9.81, END = 1.13, DT = 0.002;
  var K = {copper: 34, slotted: 0.65, plastic: 0}; // drag coefficient (s⁻¹) at strength 1.0×
  // The drag coefficient at depth pos (m) for a tube material and a magnet strength (0.5 to 1.5).
  function dragAt(material, strength, pos) {
    return (K[material] || 0) * Math.pow(strength, 2) * Math.max(0, Math.min(1, (pos + 0.025) / 0.07, (1.025 - pos) / 0.07));
  }
  // One time step h for state [tube magnet position, its velocity, free-fall position, its velocity].
  function integrate(material, strength, state, h) {
    var pos = state[0], vel = state[1], free = state[2], freeVel = state[3];
    if (pos < END) { vel += h * (G - dragAt(material, strength, pos) * vel); pos = Math.min(END, pos + h * vel); if (pos === END) vel = 0; }
    if (free < END) { freeVel += h * G; free = Math.min(END, free + h * freeVel); if (free === END) freeVel = 0; }
    return [pos, vel, free, freeVel];
  }
  // Every frame of a drop, DT apart, until both magnets are caught (the Replay slider steps through these).
  function frames(material, strength) {
    var state = [0, 0, 0, 0], out = [state];
    for (var i = 1; i < 12000; i++) { state = integrate(material, strength, state, DT); out.push(state); if (state[0] === END && state[2] === END) break; }
    return out;
  }
  // The total time in the Replay readout: until both the tube magnet and the free-fall magnet are caught (s).
  function fallTime(material, strength) { return (frames(material, strength).length - 1) * DT; }
  // The Replay readout's format for a time.
  function format(t) { return t.toFixed(2); }
  var api = {END: END, DT: DT, dragAt: dragAt, integrate: integrate, frames: frames, fallTime: fallTime, format: format};
  if (typeof module === "object" && module.exports) module.exports = api; else self.FaradayModel = api;
}());
