(function () {
  "use strict";
  var _ = window.ds._, find = _.find;
  function store(key, v) { window.ds.store.set(key, v); }
  function stored(key) { return window.ds.store.get(key, null); }

  function place(cell) {
    var at = 0, c = cell.parentNode.firstElementChild;
    for (; c && c !== cell; c = c.nextElementSibling) at += c.colSpan || 1;
    return at;
  }
  function cellAt(row, at) {
    for (var c = row.firstElementChild, n = 0; c; c = c.nextElementSibling) {
      n += c.colSpan || 1;
      if (n > at) return c;
    }
    return null;
  }
  function value(cell) {
    if (!cell) return null;
    var raw = cell.hasAttribute("data-value") ? cell.getAttribute("data-value") : cell.textContent;
    raw = raw.trim();
    if (!raw) return null;
    var n = raw.replace(/[\s  €%]/g, "").replace(/^\+/, "").replace(/^[−–]/, "-").replace(",", ".");
    return /^-?\d+(\.\d+)?$/.test(n) ? parseFloat(n) : raw;
  }
  var ISO = /^\d{4}-\d{2}(-\d{2})?/;

  var carry = {};
  function scroller(t) {
    for (var e = t.parentElement; e && e !== document.body; e = e.parentElement) if (/(auto|scroll)/.test(getComputedStyle(e).overflowX)) return e;
    return null;
  }
  function sortable(table, o) {
    table = find(table);
    if (!table) return null;
    if (table._dsSort) { if (o) table._dsSort.o = o; return table._dsSort; }
    var back = carry[(o && o.key) || ""];
    if (back) {
      delete carry[(o && o.key) || ""];
      requestAnimationFrame(function () {
        var sc = scroller(table), b = table.querySelector('thead .sort[data-sort="' + back.by + '"]');
        if (sc) sc.scrollLeft = back.left;
        if (back.focus && b) b.focus({ preventScroll: true });
      });
    }
    var s = { table: table, o: o || {}, by: null, up: false };
    table._dsSort = s;
    var saved = s.o.key ? stored(s.o.key) : null;
    if (saved && saved.length === 2) { s.by = saved[0]; s.up = !!saved[1]; }
    else if (s.o.by) { s.by = s.o.by; s.up = !!s.o.up; }
    function buttons() { return [].slice.call(table.querySelectorAll("thead .sort[data-sort]")); }
    function button(by) { return buttons().filter(function (b) { return b.getAttribute("data-sort") === by; })[0]; }
    function rows() { return [].slice.call(table.tBodies).reduce(function (all, b) { return all.concat([].slice.call(b.rows)); }, []); }
    function first(b) {
      var f = b.getAttribute("data-first");
      if (f) return f === "up";
      var at = place(b.closest("th")), list = rows();
      for (var i = 0; i < list.length; i++) {
        var v = value(cellAt(list[i], at));
        if (v != null) return typeof v === "string" && !ISO.test(v);
      }
      return false;
    }
    function mark() {
      buttons().forEach(function (b) {
        var on = b.getAttribute("data-sort") === s.by;
        b.closest("th").setAttribute("aria-sort", on ? (s.up ? "ascending" : "descending") : "none");
      });
      var menu = find(s.o.menu), v = s.by + "|" + (s.up ? 1 : 0);
      if (menu && [].some.call(menu.options, function (x) { return x.value === v; })) {
        menu.value = v;
        if (window.ds.pills && menu.closest(".pill")) window.ds.pills(menu.closest(".pill"));
      }
    }
    function order() {
      var b = button(s.by);
      if (!b) return;
      var at = place(b.closest("th")), way = s.up ? 1 : -1;
      [].forEach.call(table.tBodies, function (body) {
        var list = [].slice.call(body.rows).map(function (r, i) { return { r: r, v: value(cellAt(r, at)), i: i }; });
        list.sort(function (a, z) {
          if (a.v == null || z.v == null) return a.v == null && z.v == null ? a.i - z.i : a.v == null ? 1 : -1;
          var c = typeof a.v === "number" && typeof z.v === "number" ? a.v - z.v : window.ds.text.compare(String(a.v), String(z.v));
          // the same value: as they came
          return c ? c * way : a.i - z.i;
        });
        list.forEach(function (x) { body.appendChild(x.r); });
      });
    }
    s.set = function (by, up) {
      s.by = by;
      s.up = !!up;
      if (s.o.key) store(s.o.key, [s.by, s.up]);
      mark();
      if (s.o.onSort) {
        var k = s.o.key || "", sc = scroller(table), at = document.activeElement;
        carry[k] = { left: sc ? sc.scrollLeft : 0, by: s.by, focus: !!(at && table.contains(at)) };
        s.o.onSort(s.by, s.up);
        if (table.isConnected && carry[k]) delete carry[k];
      } else order();
      return s;
    };
    table.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("thead .sort[data-sort]");
      if (!b || !table.contains(b)) return;
      var by = b.getAttribute("data-sort");
      s.set(by, by === s.by ? !s.up : first(b));
    });
    // a page that draws its table anew keeps one menu, and one listener
    var menu = find(s.o.menu);
    if (menu) {
      if (!menu._dsSort) menu.addEventListener("change", function () {
        var parts = menu.value.split("|");
        if (parts[0]) menu._dsSort.set(parts[0], parts[1] === "1");
      });
      menu._dsSort = s;
    }
    mark();
    if (s.by && !s.o.onSort) order();
    return s;
  }

  /* the same widths, so that the columns of tables one under the other line up (the workshop tool's entrées and
     sorties) */
  var same = null, waiting = null;
  function later(tables) {
    if (waiting) { waiting.disconnect(); waiting = null; }
    if (!window.ResizeObserver) return;
    waiting = new ResizeObserver(function () {
      if (same !== tables || !tables.every(function (t) { return t.isConnected; })) { waiting.disconnect(); waiting = null; return; }
      if (!tables[0].offsetWidth) return;
      waiting.disconnect();
      waiting = null;
      sameCols(tables);
    });
    tables.forEach(function (t) { waiting.observe(t); });
  }
  function sameCols(list) {
    var tables = [].slice.call(typeof list === "string" ? document.querySelectorAll(list) : list || []).map(find).filter(Boolean);
    same = tables;
    tables.forEach(function (t) {
      var g = t.querySelector(":scope > colgroup[data-same]");
      if (g) g.remove();
      t.style.tableLayout = "";
    });
    var heads = tables.map(function (t) { var r = t.tHead && t.tHead.rows[t.tHead.rows.length - 1]; return r ? [].slice.call(r.cells) : []; });
    var n = heads.length ? heads[0].length : 0;
    if (waiting) { waiting.disconnect(); waiting = null; }
    if (tables.length < 2 || !n || heads.some(function (h) { return h.length !== n; })) return;
    if (!tables[0].offsetWidth) return later(tables);
    // drawn as tables: a phone's cards hide their titles
    if (heads.some(function (h) { return !h[0].offsetWidth; })) return;
    var widths = [];
    for (var i = 0; i < n; i++) widths.push(Math.max.apply(null, heads.map(function (h) { return h[i].getBoundingClientRect().width; })));
    var sum = widths.reduce(function (a, b) { return a + b; }, 0);
    tables.forEach(function (t) {
      var g = document.createElement("colgroup");
      g.setAttribute("data-same", "");
      widths.forEach(function (w) {
        var c = document.createElement("col");
        c.style.width = (w / sum * 100).toFixed(3) + "%";
        g.appendChild(c);
      });
      t.insertBefore(g, t.firstChild);
      t.style.tableLayout = "fixed";
    });
  }
  if (window.matchMedia) {
    var wide = window.matchMedia("(min-width: 769px)");
    var follow = function () { if (wide.matches && same && same.length && same.every(function (t) { return t.isConnected && !t.querySelector(":scope > colgroup[data-same]"); })) sameCols(same); };
    if (wide.addEventListener) wide.addEventListener("change", follow);
  }

  window.ds = window.ds || {};
  window.ds.sortable = sortable;
  window.ds.sameCols = sameCols;
})();
