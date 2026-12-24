(function () {
  "use strict";
  // Drag a lab's action buttons onto the equipment they act on. The buttons, keys and taps still work; a drop on the
  // equipment does what the button does. While a button is dragged the equipment glows (class zsa-dd-drop, and
  // zsa-dd-hot when the pointer is over it; each lab's CSS draws both and the ghost). Near the screen edge the page
  // scrolls, and when the equipment is mostly off screen it is scrolled into view as soon as the drag starts.
  // A lab asks for this file's API with a zsa:request-dragdrop event on its root and calls init with its pairs:
  //   [{from: "<selector of the buttons>", to: "<selector of the equipment>"}]
  var HINT = {en: "Drag the button onto the equipment", es: "Arrastra el botón al equipo"};
  var api = {HINT: HINT};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;

  api.init = function (pairs) {
    var drag = null, edgeY = 0, edgeRaf = 0;
    function lang() { return /^es/i.test(document.documentElement.lang || "") ? "es" : "en"; }
    function reduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
    function tip(el) { el.setAttribute("data-zsa-dd-hint", HINT[lang()]); }
    function edgeStep() { edgeRaf = 0; if (!edgeY) return; window.scrollBy(0, edgeY); edgeRaf = requestAnimationFrame(edgeStep); }
    function edge(y) {
      if (y === null) { edgeY = 0; return; }
      edgeY = y < 80 ? -18 : (y > window.innerHeight - 80 ? 18 : 0);
      if (edgeY && !edgeRaf) edgeRaf = requestAnimationFrame(edgeStep);
    }
    function inside(el, e) { var r = el.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }
    // When the drag starts and less than half of the equipment is on screen, bring it into view (the ghost follows the
    // pointer, which does not move, so the drag carries on where the finger is). Says whether it scrolled.
    function reveal(zone) {
      var r = zone.getBoundingClientRect(), h = window.innerHeight || document.documentElement.clientHeight;
      var seen = Math.max(0, Math.min(r.bottom, h) - Math.max(r.top, 0)) / Math.max(1, r.height);
      if (seen >= 0.5 || !zone.scrollIntoView) return false;
      zone.scrollIntoView({block: r.height < h * 0.8 ? "center" : "nearest", behavior: reduced() ? "auto" : "smooth"});
      return true;
    }
    // A lab may redraw its bench in the middle of a drag: find the button and the equipment again.
    function relink() {
      if (!drag) return;
      if (!drag.zone.isConnected) {
        var z = document.querySelector(drag.to);
        if (z) { drag.zone = z; tip(z); if (drag.ghost) z.classList.add("zsa-dd-drop"); }
      }
      if (!drag.b.isConnected && drag.key) { var nb = document.querySelector('[data-zsa-key="' + drag.key + '"]'); if (nb) drag.b = nb; }
    }
    function end() {
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up); window.removeEventListener("blur", up);
      edge(null);
      if (drag) { if (drag.ghost) drag.ghost.remove(); drag.zone.classList.remove("zsa-dd-drop", "zsa-dd-hot"); }
      var d = drag; drag = null; return d;
    }
    function move(e) {
      // Another finger's move must not steer this drag.
      if (!drag || e.pointerId !== drag.id) return;
      relink();
      if (!drag.ghost) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        var g = document.createElement("div"); g.className = "zsa-dd-ghost"; g.textContent = drag.b.textContent.trim(); document.body.appendChild(g);
        drag.ghost = g; drag.zone.classList.add("zsa-dd-drop"); drag.hold = reveal(drag.zone) ? {x: e.clientX, y: e.clientY} : null;
      }
      // The equipment may slide under a pointer that has not moved: it counts as a target only after the pointer has gone on.
      if (drag.hold && Math.abs(e.clientX - drag.hold.x) + Math.abs(e.clientY - drag.hold.y) >= 40) drag.hold = null;
      drag.ghost.style.setProperty("--gx", e.clientX + "px"); drag.ghost.style.setProperty("--gy", e.clientY + "px");
      drag.zone.classList.toggle("zsa-dd-hot", !drag.hold && inside(drag.zone, e)); edge(e.clientY);
    }
    function up(e) {
      // Another finger's up must not end this drag (a window blur has no pointerId and still ends it).
      if (drag && e.pointerId !== undefined && e.pointerId !== drag.id) return;
      relink();
      var d = drag, hit = d && d.ghost && !d.hold && e.type === "pointerup" && inside(d.zone, e); end();
      if (hit && !d.b.disabled && d.b.isConnected !== false) d.b.click();
      // After a real drag the browser still sends its own click to the button: swallow it so a drop does the step once
      // and a drag released over the button's old place does nothing.
      if (d && d.ghost) {
        var swallow = function (ev) { ev.preventDefault(); ev.stopImmediatePropagation(); window.removeEventListener("click", swallow, true); };
        window.addEventListener("click", swallow, true);
        setTimeout(function () { window.removeEventListener("click", swallow, true); }, 120);
      }
    }
    document.addEventListener("pointerdown", function (e) {
      if (drag || e.button > 0 || !e.target || !e.target.closest) return;
      for (var i = 0; i < pairs.length; i++) {
        var b = e.target.closest(pairs[i].from), zone = b && document.querySelector(pairs[i].to);
        if (b && zone && !b.disabled) {
          tip(zone);
          drag = {b: b, zone: zone, to: pairs[i].to, key: b.getAttribute("data-zsa-key"), x: e.clientX, y: e.clientY, ghost: null, id: e.pointerId};
          document.addEventListener("pointermove", move); document.addEventListener("pointerup", up);
          document.addEventListener("pointercancel", up); window.addEventListener("blur", up);
          return;
        }
      }
    });
    pairs.forEach(function (p) { var z = document.querySelector(p.to); if (z) tip(z); });
  };

  var root = document.querySelector("[data-zsa-activity]");
  if (root) root.addEventListener("zsa:request-dragdrop", function (event) { event.detail.receive(api); });
}());
