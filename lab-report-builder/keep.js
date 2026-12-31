// Lab Report Builder: the one place that keeps a report, so an accidental reload does not lose it. It writes one entry
// in this browser, on this device, and nothing else: no network, no cookie, no name. On a shared computer the entry
// goes in the tab's own storage instead, which the browser erases when the tab closes. An entry that has not changed
// for 30 days is erased the next time the page opens. If storage is blocked, the page still works and says so.
(function () {
  "use strict";
  var KEY = "zsa-lab-report-builder", DAYS = 30;
  function box(kind) { try { return kind === "tab" ? window.sessionStorage : window.localStorage; } catch (err) { return null; } }
  function read(kind) {
    var store = box(kind), entry = null;
    if (!store) return null;
    try { entry = JSON.parse(store.getItem(KEY)); } catch (err) { entry = null; }
    if (!entry || typeof entry !== "object" || !entry.report) return null;
    if (kind !== "tab" && !(Date.now() - Number(entry.saved) < DAYS * 864e5)) { drop(kind); return null; }
    return entry.report;
  }
  function drop(kind) { var store = box(kind); if (store) try { store.removeItem(KEY); } catch (err) { /* storage is blocked */ } }
  function write(kind, report) {
    var store = box(kind);
    if (!store) return false;
    try { store.setItem(KEY, JSON.stringify({saved: Date.now(), report: report})); return true; } catch (err) { return false; }
  }
  var api = {
    DAYS: DAYS, KEY: KEY,
    // The tab's own copy comes first: this tab may be on a shared computer.
    load: function () {
      var tab = read("tab");
      if (tab) return {report: tab, shared: true};
      var kept = read("device");
      return kept ? {report: kept, shared: false} : null;
    },
    // "yes", "text" (saved without the pictures, which did not fit) or "no".
    save: function (report, shared) {
      var kind = shared ? "tab" : "device";
      if (write(kind, report)) return "yes";
      var light = {};
      Object.keys(report).forEach(function (k) { light[k] = k === "pics" ? [] : report[k]; });
      return write(kind, light) ? "text" : "no";
    },
    // One copy, when a report moves between the browser and the tab, or when the student deletes every word of it. A
    // blank page never touches a report that another tab keeps.
    forget: function (shared) { drop(shared ? "tab" : "device"); },
    erase: function () { drop("tab"); drop("device"); },
    // Another tab of this browser changed or erased the kept report.
    watch: function (fn) { window.addEventListener("storage", function (event) { if (event.key === KEY || event.key === null) fn(event.newValue === null); }); }
  };
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="lab-report-builder"]');
  if (root) root.addEventListener("zsa:request-keep", function (event) { event.detail.receive(api); }, {once: true});
}());
