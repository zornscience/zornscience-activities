(function () {
  "use strict";
  // A small "Report a problem" bug button at the end of every activity. It opens the "Report a problem" page on zornscience.org in a new tab with
  // what the report needs to find the problem already in the address: which activity, its version, the language,
  // the lesson page it was embedded in, the window size and the browser. Nothing the student typed, picked or earned
  // (answers, completion codes, progress) is ever read or sent, and the student is never asked for a name or an email.
  // Change REPORT_URL when the form moves; each language has its own page.
  var REPORT_URL = {en: "https://zornscience.org/report-a-problem/", es: "https://zornscience.org/es/reportar-un-problema/"};
  var LABEL = {en: "Report a problem with this activity", es: "Reportar un problema con esta actividad"};
  var SHORT = {en: "Report a problem", es: "Reportar un problema"};
  var root = document.querySelector("[data-zsa-activity]");
  if (!root || document.querySelector("[data-zsa-report]")) return;
  var html = document.documentElement;
  function lang() { return /^es\b/i.test(html.lang) ? "es" : "en"; }
  function meta(name) { var m = document.querySelector('meta[name="' + name + '"]'); return m ? m.getAttribute("content") : ""; }
  function address() {
    var l = lang(), params = new URLSearchParams();
    params.set("activity", root.getAttribute("data-zsa-activity"));
    if (meta("zsa-version")) params.set("version", meta("zsa-version"));
    params.set("lang", l);
    // The lesson page that framed the activity, only when it is a zornscience.org page.
    var ref = document.referrer || "";
    if (new URLSearchParams(window.location.search).get("embed") === "1" && ref.indexOf("https://zornscience.org/") === 0) params.set("lesson", ref.split(/[?#]/)[0]);
    params.set("window", window.innerWidth + "x" + window.innerHeight);
    params.set("browser", String(navigator.userAgent || "").slice(0, 160));
    return REPORT_URL[l] + "?" + params.toString();
  }

  // The look is in zsa-report.css next to this file. A style sheet, not an inline <style>: the pages' content security
  // policy (default-src 'self') blocks inline styles.
  var self = document.currentScript;
  if (self && self.src) {
    var sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = self.src.replace(/zsa-report\.js(\?.*)?$/, "zsa-report.css$1");
    document.head.appendChild(sheet);
  }

  // A button, not a link: inside an embedded lesson every link in the activity opens in the lesson's own window
  // (zsa-embed.js), and a problem report should open beside it, not replace it.
  var link = document.createElement("button");
  link.type = "button";
  link.className = "zsa-report";
  link.setAttribute("data-zsa-report", "");
  link.setAttribute("data-zsa-chrome-keep", "");
  var NS = "http://www.w3.org/2000/svg", icon = document.createElementNS(NS, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");
  ["M8 8a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0z", "M12 8v10M8 11H4M16 11h4M8 15H5M16 15h3M9 5 7 3M15 5l2-2"].forEach(function (d) {
    var path = document.createElementNS(NS, "path");
    path.setAttribute("d", d); path.setAttribute("fill", "none"); path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2"); path.setAttribute("stroke-linecap", "round"); path.setAttribute("stroke-linejoin", "round");
    icon.appendChild(path);
  });
  var label = document.createElement("span");
  link.appendChild(icon);
  link.appendChild(label);
  function refresh() {
    var text = LABEL[lang()];
    label.textContent = SHORT[lang()];
    link.setAttribute("aria-label", text);
    link.title = text;
    link.setAttribute("data-zsa-report-url", address());
  }
  refresh();
  // The window can be resized and an activity can switch language in place, so the address is made again on
  // each of these and when it is clicked.
  link.addEventListener("click", function () {
    refresh();
    window.open(link.getAttribute("data-zsa-report-url"), "_blank", "noopener");
  });
  if (typeof MutationObserver !== "undefined") new MutationObserver(refresh).observe(html, {attributes: true, attributeFilter: ["lang"]});
  // Inside the activity's own root (the page's main landmark), so screen reader checks find no content outside a landmark.
  root.appendChild(link);
}());
