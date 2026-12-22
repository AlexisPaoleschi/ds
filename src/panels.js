(function () {
  "use strict";
  // Choices that show one panel each (.choice-panels): the checked choice of its .choices shows the .choice-panel of
  // the same rank, the others are hidden. Every holder is wired on load; one drawn later is wired by hand (13.0.0).
  var _ = window.ds._;

  function choicePanels(holder) {
    holder = _.find(holder);
    if (!holder || holder._dsPanels) return holder;
    holder._dsPanels = true;
    var radios = Array.prototype.slice.call(holder.querySelectorAll(":scope > .choices input[type=radio]"));
    var panels = Array.prototype.slice.call(holder.querySelectorAll(":scope > .choice-panel"));
    function show() {
      var at = -1;
      radios.forEach(function (r, i) { if (r.checked && at < 0) at = i; });
      // the first shows until one is chosen
      if (at < 0 && radios.length) { radios[0].checked = true; at = 0; }
      panels.forEach(function (p, i) { p.hidden = i !== at; });
    }
    radios.forEach(function (r) { r.addEventListener("change", show); });
    show();
    return holder;
  }

  function wire() {
    // through ds, so that a page may replace it
    document.querySelectorAll(".choice-panels").forEach(function (h) { window.ds.choicePanels(h); });
  }

  window.ds.choicePanels = choicePanels;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
