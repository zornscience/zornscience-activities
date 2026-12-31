// Retired addresses that moved to another activity (act-science, ionic-formula-builder). The page names its new
// address and the options that address understands: <meta name="zsa-redirect" content="../ionic-reactions/"
// data-keep="lang embed">. This script opens the new address with those options from the old link, so an assigned
// ?lang=es or ?embed=1 link keeps its language and embedding. Any other option is dropped. It runs in the head, before
// the page shows. Without JavaScript the page's <noscript> refresh goes to the plain new address.
(function () {
  "use strict";
  var meta = document.querySelector('meta[name="zsa-redirect"]');
  if (!meta) return;
  var target = new URL(meta.getAttribute("content"), location.href);
  if (target.origin !== location.origin) return;
  var old = new URLSearchParams(location.search);
  (meta.getAttribute("data-keep") || "").split(/\s+/).forEach(function (name) {
    if (name && old.has(name)) target.searchParams.set(name, old.get(name));
  });
  location.replace(target.href);
}());
