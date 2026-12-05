(function () {
  "use strict";
  var root = document.querySelector("[data-zsa-activity]");
  if (!root) return;
  root.querySelectorAll("[data-zsa-dialog-open]").forEach(function (button) {
    var dialog = document.getElementById(button.getAttribute("data-zsa-dialog-open"));
    if (!dialog) return;
    button.addEventListener("click", function () { dialog.showModal(); });
    dialog.querySelector("[data-zsa-dialog-close]").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("close", function () { button.focus(); });
  });
  var i18n;
  function ask() { root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail:{receive:function (api) { i18n = api; }}})); }
  ask();
  function text(value) { return i18n ? i18n.text(value) : value; }
  var input = root.querySelector("#zsa-header-share-url");
  if (!input) return;
  var email = root.querySelector("[data-zsa-share-email]"), status = root.querySelector("[data-zsa-share-status]");
  // Clean links open a fresh activity, without embed mode, lesson source or student state. The link and the mail
  // subject are made from the language and title showing now (an activity can switch language in place), each time
  // the dialog opens and each time Copy link or Email is used.
  function link() {
    if (!i18n) ask();
    var url = "https://activities.zornscience.org/" + root.getAttribute("data-zsa-activity") + "/";
    return i18n ? i18n.url(url) : url;
  }
  function refresh() {
    var url = link();
    input.value = url;
    email.href = "mailto:?subject=" + encodeURIComponent(document.title) + "&body=" + encodeURIComponent(url);
    return url;
  }
  refresh();
  var dialog = input.closest("dialog");
  if (dialog && dialog.id) {
    root.querySelectorAll('[data-zsa-dialog-open="' + dialog.id + '"]').forEach(function (button) {
      button.addEventListener("click", refresh);
    });
  }
  email.addEventListener("click", refresh);
  root.querySelector("[data-zsa-share-copy]").addEventListener("click", function () {
    var url = refresh();
    function selectLink() {
      input.focus(); input.select();
      status.textContent = text("Link selected. Copy it with Ctrl+C or Command+C.");
    }
    if (!navigator.clipboard || !navigator.clipboard.writeText) { selectLink(); return; }
    navigator.clipboard.writeText(url).then(function () { status.textContent = text("Link copied."); }, selectLink);
  });
}());
