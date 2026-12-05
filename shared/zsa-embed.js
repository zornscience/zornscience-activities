(function () {
  "use strict";
  var root = document.querySelector("[data-zsa-activity]");
  if (!root || new URLSearchParams(window.location.search).get("embed") !== "1") return;
  root.classList.add("zsa--embedded");
  root.querySelectorAll("[data-zsa-chrome]").forEach(function (node) { node.hidden = true; });
  // Links that leave the activity open in the lesson's window. A link to a place on this page (#material-settings)
  // stays in the frame: sent to the top window it would reload the lesson with the activity's address instead of
  // scrolling the frame, and fail altogether where a host blocks top navigation.
  root.querySelectorAll("a").forEach(function (node) {
    var href = node.getAttribute("href");
    // A bare "#" is a placeholder (the Share dialog's Email link, which the header turns into a mailto: address).
    if (href !== null && href.length > 1 && href.charAt(0) === "#") return;
    node.target = "_top";
  });
  if (window.parent === window) return;
  var last = 0;
  function report() {
    // The body has no margin (zsa-base.css), so the root's height is the page height. 2px guards against rounding.
    var height = Math.ceil(root.getBoundingClientRect().height + 2);
    if (height === last) return;
    last = height;
    window.parent.postMessage({type:"zsa:resize", activity:root.getAttribute("data-zsa-activity"), height:height}, "https://zornscience.org");
  }
  window.addEventListener("load", report);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(report).observe(root);
  else {
    // Older browsers without ResizeObserver: measure again after a window resize or a change inside the activity (a
    // lab check opening, a result appearing), at most every 100 ms, so an animation does not measure every frame.
    var timer = null;
    var soon = function () { if (timer === null) timer = setTimeout(function () { timer = null; report(); }, 100); };
    window.addEventListener("resize", soon);
    if (typeof MutationObserver !== "undefined") new MutationObserver(soon).observe(root, {subtree:true, childList:true, attributes:true, characterData:true});
  }
  report();
}());
