/* Builders for pieces each app wrote by hand, markup and all (the audit of 23 November 2026). */
(function () {
  "use strict";
  var ds = window.ds, _ = ds._, h = ds.h;
  function tone(c) { return c == null ? null : _.tone(c); }
  function list(x) { return x == null ? [] : Array.isArray(x) ? x : [x]; }

  function tile(o) {
    o = o || {};
    var dd = h("dd", {}, [o.value == null ? "—" : String(o.value), o.unit != null ? h("span", { class: "tile-unit", text: o.unit }) : null]);
    list(o.delta).forEach(function (d) {
      dd.append(d && d.nodeType ? d : h("span", { class: "tile-delta" + (o.tone ? " is-" + o.tone : ""), text: d }));
    });
    var note = o.note == null ? null : o.href ? ds.ext(o.href, o.note, { cls: "tile-note" }) : h("span", { class: "tile-note", text: o.note });
    return h("div", { class: "tile" + (o.cls ? " " + o.cls : ""), style: o.color ? "--n:" + tone(o.color) : null },
      [h("dt", {}, [o.swatch ? h("i") : null, o.label]), dd].concat(list(o.kids), [note]));
  }
  tile.html = function (o) {
    o = o || {};
    var delta = list(o.delta).map(function (d) { return '<span class="tile-delta' + (o.tone ? " is-" + o.tone : "") + '">' + d + "</span>"; }).join("");
    return '<div class="tile' + (o.cls ? " " + o.cls : "") + '"' + (o.color ? ' style="--n:' + ds.esc(tone(o.color)) + '"' : "") + "><dt>" + (o.swatch ? "<i></i>" : "") + o.label + "</dt><dd>" +
      (o.value == null ? "—" : o.value) + (o.unit != null ? '<span class="tile-unit">' + ds.esc(o.unit) + "</span>" : "") + delta + "</dd>" +
      (o.note != null ? '<span class="tile-note">' + o.note + "</span>" : "") + "</div>";
  };
  function tiles(holder, items, o) {
    var box = h("dl", { class: "tiles" + (o && o.cls ? " " + o.cls : "") }, (items || []).filter(Boolean).map(function (x) { return x.nodeType ? x : tile(x); }));
    holder = _.find(holder);
    if (holder) { holder.textContent = ""; holder.append(box); }
    return box;
  }

  function card(o) {
    o = o || {};
    var tools = o.tools ? h("span", { class: "ct-tools" }, list(o.tools)) : null;
    var el = h(o.tag || "section", { class: "card" + (o.cls ? " " + o.cls : ""), "data-anchor": o.anchor || ds.text.slug(o.title) },
      [h("h2", { class: "ct" }, [o.icon ? ds.ico(o.icon) : null, o.title, tools])].concat(list(o.kids)));
    if (o.fold) ds.foldCard(el, o.fold, { open: o.open });
    return el;
  }

  var scrolled = {};
  function tabs(holder, items, o) {
    o = o || {};
    holder = _.find(holder);
    // the same tab list, so that its keys and its focus stay
    var memo = o.key || holder, nav = holder && (holder.classList.contains("tabs") ? holder : holder.querySelector(":scope > .tabs")) || h("div", {});
    nav.className = "tabs" + (o.bar ? " is-bar" : "") + (o.sub ? " is-sub" : "") + (o.scroll ? " is-scroll" : "") + (o.cls ? " " + o.cls : "");
    nav.setAttribute("role", "tablist");
    if (o.label) nav.setAttribute("aria-label", o.label);
    nav.textContent = "";
    function pick(v) { if (o.onPick) o.onPick(v); }
    var ends = [].concat(o.end == null ? [] : o.end).map(String);
    (items || []).forEach(function (x) {
      var on = String(x[0]) === String(o.value);
      var wait = o.dots ? o.dots[x[0]] : null, name = wait ? x[1] + ", " + wait : x[1];
      var dot = wait ? h("i", { class: "tabn", role: "img", "aria-label": wait, title: wait }) : null;
      // a second level's names beside an icon in their own box: on a phone, only the chosen one's is seen (9.0.8)
      nav.append(h("button", { type: "button", role: "tab", "aria-selected": on ? "true" : "false", tabindex: on ? null : "-1", "data-v": String(x[0]),
        class: ends.indexOf(String(x[0])) >= 0 ? "is-end" : null, style: x[2] && x[3] ? "--tab-ico:" + _.tone(x[3]) : null,
        title: o.bar ? name : null, "aria-label": o.bar ? name : null, onclick: function () { if (!on) pick(x[0]); } },
        o.bar || (o.sub && x[2]) ? [x[2] ? ds.ico(x[2]) : null, h("span", { class: "tab-label", text: x[1] }), dot] : [x[2] ? ds.ico(x[2]) : null, x[1], dot]));
    });
    // none chosen: the first can still be reached with Tab
    if (!nav.querySelector('[aria-selected="true"]') && nav.firstElementChild) nav.firstElementChild.removeAttribute("tabindex");
    if (!nav._dsTabs) {
      nav._dsTabs = true;
      nav.addEventListener("keydown", function (e) {
        var all = [].slice.call(nav.querySelectorAll('[role="tab"]')), i = all.indexOf(document.activeElement);
        if (i < 0) return;
        var to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : null;
        if (to == null) return;
        e.preventDefault();
        var b = all[(to + all.length) % all.length];
        b.focus();
        b.click();
        var again = nav.querySelector('[data-v="' + b.getAttribute("data-v") + '"]');
        if (again && again !== document.activeElement) again.focus();
      });
    }
    if (o.scroll) {
      nav.addEventListener("scroll", function () { if (memo) scrolled[memo.id || memo] = nav.scrollLeft; }, { passive: true });
      requestAnimationFrame(function () {
        if (memo && scrolled[memo.id || memo] != null) nav.scrollLeft = scrolled[memo.id || memo];
        var b = nav.querySelector('[aria-selected="true"]');
        if (!b || nav.scrollWidth <= nav.clientWidth) return;
        var n = nav.getBoundingClientRect(), r = b.getBoundingClientRect();
        if (r.left < n.left || r.right > n.right) nav.scrollLeft += r.left + r.width / 2 - (n.left + n.width / 2);
      });
    }
    if (holder && holder !== nav && nav.parentNode !== holder) { holder.textContent = ""; holder.append(nav); }
    return nav;
  }

  function share(value, of) { return Math.max(0, Math.min(100, of ? value / of * 100 : 0)); }
  function meter(value, of, o) {
    o = o || {};
    var bar = h("span", { class: "meter" + (o.cls && !o.text ? " " + o.cls : ""), role: o.label ? "img" : null, "aria-label": o.label || null, style: o.color ? "--n:" + tone(o.color) : null },
      [h("i", { style: "width:" + share(value, of).toFixed(1) + "%" })]);
    return o.text ? h("div", { class: "meter-block" + (o.cls ? " " + o.cls : "") }, [h("span", { class: "meter-text" }, [o.text]), bar]) : bar;
  }
  meter.html = function (value, of, o) {
    o = o || {};
    var bar = '<span class="meter' + (o.cls && !o.text ? " " + ds.esc(o.cls) : "") + '"' + (o.label ? ' role="img" aria-label="' + ds.esc(o.label) + '"' : "") + (o.color ? ' style="--n:' + ds.esc(tone(o.color)) + '"' : "") +
      '><i style="width:' + share(value, of).toFixed(1) + '%"></i></span>';
    return o.text ? '<div class="meter-block' + (o.cls ? " " + ds.esc(o.cls) : "") + '"><span class="meter-text">' + ds.esc(o.text) + "</span>" + bar + "</div>" : bar;
  };
  function legend(items) {
    return h("div", { class: "chart-split-legend", "aria-hidden": "true" }, (items || []).map(function (x) {
      return h("span", {}, [h("i", { class: "swatch" + (x.open ? " is-open" : ""), style: "--n:" + tone(x.color || "--accent") }), x.label, x.value != null ? h("b", { text: String(x.value) }) : null]);
    }));
  }
  legend.html = function (items) {
    return '<div class="chart-split-legend" aria-hidden="true">' + (items || []).map(function (x) {
      return '<span><i class="swatch' + (x.open ? " is-open" : "") + '" style="--n:' + ds.esc(tone(x.color || "--accent")) + '"></i>' + ds.esc(x.label) +
        (x.value != null ? " <b>" + ds.esc(x.value) + "</b>" : "") + "</span>";
    }).join("") + "</div>";
  };

  function figures(xs) { return (xs || []).filter(function (x) { return typeof x === "number" && !isNaN(x); }); }
  function median(xs) {
    var a = figures(xs).sort(function (x, y) { return x - y; });
    if (!a.length) return null;
    var m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  }
  function mean(xs) { var a = figures(xs); return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : null; }

  // read at each call, so that a page may set it at any time before it draws
  ds.lists = ds.lists || {};
  function rowsOf(n) {
    var base = Math.round(+(ds.lists || {}).rows);
    if (!(base >= 1)) base = 5;
    if (n === "wide") return base * 2;
    n = Math.round(+n);
    return n >= 1 ? n : base;
  }
  function cut(rows, n) {
    rows = rows ? Array.prototype.slice.call(rows) : [];
    var k = rowsOf(n);
    return rows.length <= k + 1 ? rows : rows.slice(0, k);
  }
  cut.rows = rowsOf;

  var WORDS = _.table({ fr: { all: "Tout voir, " }, en: { all: "See all, " } });
  function seeAll(holder, o) {
    o = o || {};
    holder = _.find(holder);
    var n = o.count || 0, w = list(o.words), more = o.shown == null || n > o.shown;
    var said = o.text || _.words(WORDS).all + (w.length ? ds.count(n, w[0], w[1]) : ds.number(n));
    var b = more ? h("button", { type: "button", class: "go-link" }, [said, ds.ico("arrow-right")]) : null;
    if (b && o.onOpen) b.addEventListener("click", function () { o.onOpen(b); });
    if (holder) holder.replaceChildren.apply(holder, b ? [b] : []);
    return b;
  }

  ds.tile = tile; ds.tiles = tiles; ds.card = card; ds.tabs = tabs; ds.meter = meter; ds.legend = legend; ds.median = median; ds.mean = mean; ds.seeAll = seeAll; ds.cut = cut;
})();
