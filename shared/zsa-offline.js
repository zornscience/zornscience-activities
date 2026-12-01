// Offline use, on every published page (tools/build-offline.js writes the tag). Registers the site's service worker
// (sw.js at the site root, found from this script's own address, so it also works under a project path), asks it
// to store this page's bundle for offline use, and points the install manifest at the language showing:
// manifest-es.json while the page is in Spanish (<html lang> es-MX, which can change in place), manifest.json
// otherwise. The page looks and works the same without it: where service workers are off (a private window, blocked
// storage, a sandboxed frame, file://), nothing happens.
// Once the worker has stored this page (or tried), it says so, and the page shows one line at the end of its footer
// (or of main): "Ready offline", or that it could not be saved, with Try again. Nothing is shown until the worker
// answers, so where the worker has no bundle table (the repository) or is off, the page is unchanged.
// A page shown in a frame (embedded in a zornscience.org lesson) registers nothing: it could only work offline if
// the host page did, and browsers keep a framed site's storage apart, so it would only store a second copy.
(function () {
  "use strict";
  var script = document.currentScript;
  if (!script || !navigator.serviceWorker || window.self !== window.top) return;
  var root = new URL("../", script.src);
  var link = document.querySelector('link[rel="manifest"]');
  var TEXT = {
    en: {saving: "Saving this page for offline use...", ready: "Ready offline: this page opens without internet on this device.",
      failed: "This page could not be saved for offline use.", retry: "Try again"},
    es: {saving: "Guardando esta página para usarla sin conexión...", ready: "Lista sin conexión: esta página se abre sin internet en este dispositivo.",
      failed: "No se pudo guardar esta página para usarla sin conexión.", retry: "Intentar de nuevo"}
  };
  var state = null, box = null;
  function spanish() { return /^es\b/.test(document.documentElement.lang); }
  function manifest() {
    if (!link) return;
    var href = new URL(spanish() ? "manifest-es.json" : "manifest.json", root).href;
    if (link.href !== href) link.href = href;
  }
  // The status line, in the language showing.
  function render() {
    if (!state) return;
    if (!box) {
      box = document.createElement("p");
      box.className = "zsa-offline-status";
      box.setAttribute("role", "status");
      box.tabIndex = -1;
      (document.querySelector("footer") || document.querySelector("main") || document.body).appendChild(box);
    }
    var t = TEXT[spanish() ? "es" : "en"], focused = box.contains(document.activeElement);
    box.replaceChildren(document.createTextNode(t[state]));
    if (state === "failed") {
      var again = document.createElement("button");
      again.type = "button";
      again.className = "zsa-offline-retry";
      again.textContent = t.retry;
      again.addEventListener("click", ask);
      box.appendChild(document.createTextNode(" "));
      box.appendChild(again);
      if (focused) again.focus();
    } else if (focused) box.focus();
  }
  manifest();
  new MutationObserver(function () { manifest(); render(); }).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});
  navigator.serviceWorker.addEventListener("message", function (event) {
    var s = event.data && event.data.zsaOffline;
    if (s !== "saving" && s !== "ready" && s !== "failed") return;
    state = s;
    render();
  });
  // Once a worker is running, ask it to store this page's bundle (it may have started after this page loaded).
  function ask() {
    navigator.serviceWorker.ready.then(function (registration) {
      if (registration.active) registration.active.postMessage("zsa-offline:store");
    }).catch(function () {});
  }
  navigator.serviceWorker.register(new URL("sw.js", root).href, {scope: root.href}).then(ask).catch(function () {});
}());
