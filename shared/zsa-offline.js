// Offline use, on every published page (tools/build-offline.js writes the tag). Registers the site's service worker
// (sw.js at the site root, found from this script's own address, so it also works under a project path), asks it
// to store this page's bundle for offline use, and points the install manifest at the language showing:
// manifest-es.json while the page is in Spanish (<html lang> es-MX, which can change in place), manifest.json
// otherwise. The page looks and works the same without it: where service workers are off (a private window, blocked
// storage, a sandboxed frame, file://), nothing happens.
// A page shown in a frame (embedded in a zornscience.org lesson) registers nothing: it could only work offline if
// the host page did, and browsers keep a framed site's storage apart, so it would only store a second copy.
(function () {
  "use strict";
  var script = document.currentScript;
  if (!script || !navigator.serviceWorker || window.self !== window.top) return;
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
  // The worker says whether this page's bundle is whole. "Ready offline" shows for a few seconds; a failed save stays,
  // with a button to try again, because a student who opened the lab once expects it to work without a connection.
  // Keyboard focus is never dropped: the Try again button is one element for as long as the note shows a failure,
  // marked aria-disabled (still focusable) while the worker tries again, so a second failure leaves focus where it
  // was. When a retry succeeds while the button has focus, focus moves to the note itself (it now says "Ready
  // offline"), and the note stays until focus leaves it, rather than vanishing from under the student.
  var NOTE_CSS = [
    ".zsa-offline-note { position: fixed; left: 12px; bottom: 12px; z-index: 2147483000; max-width: min(92vw, 360px); padding: 8px 12px; border: 1px solid #14213d; border-radius: 8px; background: #fff; color: #14213d; font: 14px/1.4 system-ui, sans-serif; box-shadow: 0 2px 8px rgba(0, 0, 0, .2); }",
    ".zsa-offline-note:focus-visible { outline: 3px solid #0b3d91; outline-offset: 2px; }",
    ".zsa-offline-note button { margin-left: 10px; padding: 4px 10px; border: 1px solid #14213d; border-radius: 6px; background: #fff; color: #14213d; font: inherit; cursor: pointer; }",
    ".zsa-offline-note button[aria-disabled=\"true\"] { opacity: .6; cursor: progress; }",
    ".zsa-offline-note button:focus-visible { outline: 3px solid #0b3d91; outline-offset: 2px; }",
    // "Ready offline" is news, not a question: taps go through it to the lab below. On a phone it is a small pill in
    // the corner above the home bar, and it leaves sooner; a failure keeps its full width so Try again is easy to hit.
    ".zsa-offline-note[data-state=\"ready\"] { pointer-events: none; }",
    "@media (max-width: 600px) { .zsa-offline-note { left: 8px; right: 8px; bottom: calc(8px + env(safe-area-inset-bottom, 0px)); max-width: none; } .zsa-offline-note[data-state=\"ready\"] { left: auto; padding: 3px 10px; font-size: 13px; border-radius: 999px; opacity: .92; } }",
    "@media print { .zsa-offline-note { display: none; } }"
  ].join("\n");
  var note = null, text = null, retry = null, saving = false, hideTimer = 0, waitTimer = 0, worker = null, styled = false;
  function es() { return /^es\b/.test(document.documentElement.lang); }
  function hide() {
    clearTimeout(hideTimer);
    clearTimeout(waitTimer);
    if (note) note.remove();
    note = text = retry = null; saving = false;
  }
  function say(ok) {
    clearTimeout(hideTimer);
    clearTimeout(waitTimer);
    if (!note) {
      note = document.createElement("div");
      note.setAttribute("role", "status");
      note.setAttribute("data-zsa-offline-status", "");
      note.className = "zsa-offline-note";
      if (!styled && window.CSSStyleSheet && "adoptedStyleSheets" in document) {
        try {
          var sheet = new CSSStyleSheet();
          sheet.replaceSync(NOTE_CSS);
          document.adoptedStyleSheets = document.adoptedStyleSheets.concat([sheet]);
          styled = true;
        } catch (e) { /* a browser without constructed stylesheets shows the note unstyled */ }
      }
      text = document.createElement("span");
      note.appendChild(text);
      document.body.appendChild(note);
    }
    saving = false;
    note.setAttribute("data-state", ok ? "ready" : "failed");
    text.textContent = ok ? (es() ? "Listo sin conexión" : "Ready offline")
      : (es() ? "No se pudo guardar esta página para usarla sin conexión." : "This page could not be saved for offline use.");
    if (ok) {
      var focused = retry !== null && document.activeElement === retry;
      if (retry) { retry.remove(); retry = null; }
      if (focused && note.focus) {
        var shown = note;
        note.tabIndex = -1;
        note.addEventListener("blur", function () { if (note === shown) hide(); });
        note.focus();
        return;
      }
      hideTimer = setTimeout(hide, window.matchMedia && matchMedia("(max-width: 600px)").matches ? 2500 : 5000);
      return;
    }
    if (!retry) {
      retry = document.createElement("button");
      retry.type = "button";
      retry.addEventListener("click", function () {
        if (!worker || saving) return;
        saving = true;
        retry.setAttribute("aria-disabled", "true");
        text.textContent = es() ? "Guardando…" : "Saving…";
        // Ask the worker that controls the page now: after a release the one this page started with may be redundant and
        // would never answer. If no answer comes, the note goes back to the failure and its Try again button.
        var asked = note;
        worker = navigator.serviceWorker.controller || worker;
        worker.postMessage("zsa-offline:store");
        clearTimeout(waitTimer);
        waitTimer = setTimeout(function () { if (saving && note === asked) say(false); }, 60000);
      });
      note.appendChild(retry);
    }
    retry.removeAttribute("aria-disabled");
    retry.textContent = es() ? "Reintentar" : "Try again";
  }
  navigator.serviceWorker.addEventListener("message", function (event) {
    if (event.data && event.data.type === "zsa-offline:status" && document.body) say(!!event.data.ok);
  });
  // Once a worker is running, ask it to store this page's bundle (it may have started after this page loaded).
  navigator.serviceWorker.register(new URL("sw.js", root).href, {scope: root.href}).then(function () {
    return navigator.serviceWorker.ready;
  }).then(function (registration) {
    worker = registration.active;
    if (worker) worker.postMessage("zsa-offline:store");
  }).catch(function () {});
}());
