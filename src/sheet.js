/* ds.sheet(el, {onOpen, onClose}): the sheet of src/sheet.css, its veil el (<div class="sheet" hidden>) around its
   .sheet-panel. Returns {open(from), close(), toggle(), isOpen, el, panel} (el the veil, panel its .sheet-panel); called again
   on the same el, it gives the same sheet.
   Opening it moves the focus into the panel, and Tab stays there; closing gives the focus back to what had it (or to
   from, e.g. the row that opened it). Escape, a click on the veil, its cross (.sheet-close) or a [data-sheet-close] close
   it: the last one opened first, and a window of ds.confirm over it keeps its own Escape. On a phone the page behind
   does not scroll while it is open (sheet.css).
   ds.listSheet({parent, onClose}) (8.6.0): the sheet of a whole list (.sheet.is-list: Studio's « Tout voir, 48 arrivées »,
   the notifications sent), made once and put at the end of the page (or in parent): its small line (sub: the card · the
   account · the period), its title, its list (the same rows as the card's, a ds.rank). Gives back ds.sheet's sheet with
   show({sub, title, list}, from), which fills it and opens it, and fill({sub, title, list}), which draws it anew while it
   is open, its list keeping its scroll. */
(function () {
  "use strict";
  var _ = window.ds._;
  function sheet(el, opts) {
    el = _.find(el);
    if (!el) return null;
    if (el._dsSheet) { if (opts) el._dsSheet.opts = opts; return el._dsSheet; }
    var panel = el.querySelector(".sheet-panel") || el, s = { el: el, panel: panel, opts: opts || {}, isOpen: false, before: null };
    // open, a layer: Escape closes it, the last one opened first, and Tab goes round inside it while the focus is in it
    // (a picker's list floating outside it keeps its own keys)
    var cover = { el: panel, loose: true, close: function () { s.close(); } };
    el._dsSheet = s;
    panel.setAttribute("tabindex", "-1");
    el.querySelectorAll(".sheet-close").forEach(function (x) { if (!x.hasAttribute("aria-label")) x.setAttribute("aria-label", _.words().close); });
    s.open = function (from) {
      if (s.isOpen) return s;
      s.isOpen = true;
      s.before = from || document.activeElement;
      el.hidden = false;
      _.layer(cover);
      panel.scrollTop = 0;
      panel.focus({ preventScroll: true });
      if (s.opts.onOpen) s.opts.onOpen(s);
      return s;
    };
    s.close = function () {
      if (!s.isOpen) return s;
      s.isOpen = false;
      el.hidden = true;
      _.unlayer(cover);
      var back = s.before;
      s.before = null;
      // what opened it may be gone, drawn again while the sheet was open: then the focus stays where the page puts it
      if (back && back.focus && back.isConnected) back.focus({ preventScroll: true });
      if (s.opts.onClose) s.opts.onClose(s);
      return s;
    };
    s.toggle = function (from) { return s.isOpen ? s.close() : s.open(from); };
    el.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".sheet-close, [data-sheet-close]")) s.close();
    });
    // around the window, a press and its release both outside it close it
    _.aroundClick(el, function (t) { return t === el; }, function () { s.close(); });
    return s;
  }
  var lists = 0;
  function listSheet(o) {
    o = o || {};
    var h = window.ds.h, id = "ds-list-t-" + (++lists);
    var sub = h("p", { class: "sheet-sub" }), title = h("h2", { class: "sheet-t", id: id }), list = h("div", { class: "sheet-list" });
    var el = h("div", { class: "sheet is-list", hidden: true }, [h("div", { class: "sheet-panel", role: "dialog", "aria-modal": "true", "aria-labelledby": id }, [
      h("button", { type: "button", class: "sheet-close", "aria-label": _.words().close }, [window.ds.ico("close")]), h("div", { class: "sheet-head" }, [sub, title]), list])]);
    (_.find(o.parent) || document.body).append(el);
    var s = sheet(el, { onClose: o.onClose });
    s.list = list;
    s.fill = function (c) {
      c = c || {};
      var top = list.scrollTop;
      sub.textContent = c.sub || ""; sub.hidden = !c.sub;
      title.textContent = c.title || "";
      list.replaceChildren.apply(list, [].concat(c.list == null ? [] : c.list).filter(Boolean));
      list.scrollTop = top;
      return s;
    };
    s.show = function (c, from) { s.fill(c); list.scrollTop = 0; return s.open(from); };
    return s;
  }
  window.ds = window.ds || {};
  window.ds.sheet = sheet;
  window.ds.listSheet = listSheet;
})();
