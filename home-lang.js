(function () {
  "use strict";
  // Landing page, the last thing in the head and not deferred, so it runs before the first paint. (Placed before the
  // style sheets it would hold back their download until it arrived; placed last, everything else in the head is
  // already on its way, and it runs as soon as the style sheets are in.)
  // English (the default) does nothing here. In Spanish (?lang=es) it hides the page until home.js has put the
  // Spanish in (home.css; the page shows itself after 3 s if that never happens), so the English text never flashes
  // and nothing moves when the translation lands, and it starts downloading the Spanish strings (home-es.js) now
  // instead of after the page is parsed. The address of home-es.js, with its version, is in index.html inside
  // <template id="zsa-home-es">, which a browser never fetches by itself.
  if (new URLSearchParams(location.search).get("lang") !== "es") return;
  var template = document.getElementById("zsa-home-es"), source = template && template.content.querySelector("script");
  if (!source) return;
  document.documentElement.classList.add("zsa-home-wait");
  var preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "script";
  preload.href = source.getAttribute("src");
  document.head.appendChild(preload);
}());
