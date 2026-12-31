// Test Study Planner: the one place in these activities that uses the browser's own storage. A study plan has to be there
// tomorrow, so it is kept in this browser, on this device, and nowhere else: the page cannot send anything (see its
// Content-Security-Policy). It holds the topics, the dates, the minutes and what was marked done. No name, no account.
// The student can turn saving off before starting and can delete the plan at any time.
// tests/unit/static.test.js allows storage in this file only.
(function () {
  "use strict";
  var KEY = "zsa-test-study-planner";
  function box() { try { return window.localStorage; } catch (err) { return null; } }   // null where storage is blocked
  var store = {
    // What was saved, or null. Never throws: a damaged or blocked store is the same as an empty one.
    load: function () { try { var text = box().getItem(KEY); return text ? JSON.parse(text) : null; } catch (err) { return null; } },
    // True when it was really saved (a full or blocked store gives false).
    save: function (value) { try { box().setItem(KEY, JSON.stringify(value)); return true; } catch (err) { return false; } },
    clear: function () { try { box().removeItem(KEY); return true; } catch (err) { return false; } }
  };
  if (typeof module === "object" && module.exports) module.exports = store;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="test-study-planner"]');
  if (root) root.addEventListener("zsa:request-store", function (event) { event.detail.receive(store); });
}());
