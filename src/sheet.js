(function () {
  "use strict";
  var _ = window.ds._;
  // what brings a touch screen's keyboard up, or its wheel
  var TYPING = "input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=range])" +
    ":not([type=color]):not([type=file]):not([type=hidden]), textarea, select, [contenteditable]";
  var coarse = window.matchMedia("(pointer: coarse)"), vv = window.visualViewport;
  function sheet(el, opts) {
    el = _.find(el);
    if (!el) return null;
    if (el._dsSheet) { if (opts) el._dsSheet.opts = opts; return el._dsSheet; }
    var panel = el.querySelector(".sheet-panel") || el, s = { el: el, panel: panel, opts: opts || {}, isOpen: false, before: null };
    // Tab goes round inside it only while the focus is in it: a picker's list floating outside it keeps its own keys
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
      // 20 December 2026: « Sur mob qd je clique sur une formule je la vois pas car le clavier se met au milieu ». On a
      // touch screen it opens without its keyboard: a field the page focuses while opening it gives the focus back, before
      // the keyboard shows; a field takes it when tapped. opts.typing keeps it, for a sheet that is only typed in.
      if (coarse.matches && !s.opts.typing) Promise.resolve().then(function () {
        var at = document.activeElement;
        if (s.isOpen && at && at !== panel && panel.contains(at) && at.matches(TYPING)) panel.focus({ preventScroll: true });
      });
      return s;
    };
    s.close = function () {
      if (!s.isOpen) return s;
      s.isOpen = false;
      el.hidden = true;
      _.unlayer(cover);
      follow();
      var back = s.before;
      s.before = null;
      // what opened it may have been drawn again while the sheet was open
      _.giveBack(back);
      if (s.opts.onClose) s.opts.onClose(s);
      return s;
    };
    s.toggle = function (from) { return s.isOpen ? s.close() : s.open(from); };
    el.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".sheet-close, [data-sheet-close]")) s.close();
    });
    _.aroundClick(el, function (t) { return t === el; }, function () { s.close(); });
    // at a phone's bottom it lets go of a swipe down, as a phone's own sheets; what it holds scrolls first (Studio, 10.1.0)
    var phone = window.matchMedia("(max-width: 768px)"), drag = null;
    panel.addEventListener("touchstart", function (e) {
      drag = null;
      if (!s.isOpen || e.touches.length !== 1 || !phone.matches || (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]"))) return;
      for (var n = e.target; n && n !== el; n = n.parentNode) if (n.scrollTop > 0) return;
      drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, dy: 0, on: false };
    }, { passive: true });
    panel.addEventListener("touchmove", function (e) {
      if (!drag) return;
      var dx = e.touches[0].clientX - drag.x, dy = e.touches[0].clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) + Math.abs(dy) < 8) return;
        if (dy <= 0 || Math.abs(dx) > dy) { drag = null; return; }
        drag.on = true;
      }
      if (e.cancelable) e.preventDefault();
      drag.dy = dy;
      panel.style.translate = "0 " + Math.max(0, dy) + "px";
    }, { passive: false });
    function letGo(close) {
      var d = drag;
      drag = null;
      panel.style.translate = "";
      if (close && d && d.on && d.dy > 64) s.close();
    }
    panel.addEventListener("touchend", function () { letGo(true); });
    panel.addEventListener("touchcancel", function () { letGo(false); });
    // while a touch screen's keyboard is up, it holds to what is left above it, and the field typed in stays in sight
    // (« le clavier se met au milieu »); a zoom, which shrinks what is seen too, is not a keyboard
    function follow() {
      var covered = s.isOpen && vv && vv.scale < 1.01 ? window.innerHeight - vv.height - vv.offsetTop : 0, up = covered > 80;
      el.classList.toggle("is-typing", up);
      if (!up) { el.style.removeProperty("--sheet-seen-top"); el.style.removeProperty("--sheet-seen-h"); return; }
      el.style.setProperty("--sheet-seen-top", vv.offsetTop + "px");
      el.style.setProperty("--sheet-seen-h", vv.height + "px");
      var at = document.activeElement;
      if (at && at !== panel && panel.contains(at)) at.scrollIntoView({ block: "nearest" });
    }
    if (vv) { vv.addEventListener("resize", follow); vv.addEventListener("scroll", follow); }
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
