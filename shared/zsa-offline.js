// Offline use, on every published page (tools/build-offline.js writes the tag). Registers the site's service worker
// (sw.js at the site root, found from this script's own address, so it also works under a project path), asks it
// to store this page's bundle for offline use, and points the install manifest at the language showing:
// manifest-es.json while the page is in Spanish (<html lang> es-MX, which can change in place), manifest.json
// otherwise. The page looks and works the same without it: where service workers are off (a private window, blocked
// storage, a sandboxed frame, file://), nothing happens.
(function () {
  "use strict";
  var script = document.currentScript;
  if (!script || !navigator.serviceWorker) return;
  var root = new URL("../", script.src);
  var link = document.querySelector('link[rel="manifest"]');
  if (link) {
    var manifest = function () {
      var es = /^es\b/.test(document.documentElement.lang);
      var href = new URL(es ? "manifest-es.json" : "manifest.json", root).href;
      if (link.href !== href) link.href = href;
    };
    manifest();
    new MutationObserver(manifest).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});
  }
  // Once a worker is running, ask it to store this page's bundle (it may have started after this page loaded).
  navigator.serviceWorker.register(new URL("sw.js", root).href, {scope: root.href}).then(function () {
    return navigator.serviceWorker.ready;
  }).then(function (registration) {
    if (registration.active) registration.active.postMessage("zsa-offline:store");
  }).catch(function () {});
}());
