/* A page that links several bundles keeps the first core, so that its listeners are wired once. on… are real listeners:
   an inline handler would be blocked by a strict page. Days are counted at noon UTC, so that no clock change moves
   them. */
(function () {
  "use strict";
  if (window.ds && window.ds._) return;
  var ds = window.ds = window.ds || {};
  var SVGNS = "http://www.w3.org/2000/svg", TZ = "Europe/Paris";

  // iOS zooms into a field whose text is under 16px and stays zoomed; maximum-scale=1 stops it, and iOS still lets
  // fingers pinch (Android does not, so only iOS gets it). An iPad that says it is a Mac is told by its touch screen.
  (function () {
    var m = document.querySelector('meta[name="viewport"]'), ua = navigator.userAgent || "", platform = navigator.platform || "";
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(platform) && navigator.maxTouchPoints > 1);
    if (ios && m && !/maximum-scale/.test(m.content)) m.content = m.content + ", maximum-scale=1";
  })();

  // read each time, so that a page that changes it is followed
  function english() { return /^en\b/i.test(document.documentElement.lang || ""); }
  var COMMON = {
    fr: { close: "Fermer", cancel: "Annuler" },
    en: { close: "Close", cancel: "Cancel" }
  };
  function table(own) {
    own = own || {};
    return { fr: Object.assign({}, COMMON.fr, own.fr), en: Object.assign({}, COMMON.en, own.en) };
  }
  function words(t) { return english() ? (t || COMMON).en : (t || COMMON).fr; }

  function find(x) { return typeof x === "string" ? document.querySelector(x) : x; }
  function el(name, cls, kids) {
    var e = document.createElement(name);
    if (cls) e.className = cls;
    if (kids == null) return e;
    if (typeof kids === "string" || typeof kids === "number") e.textContent = kids;
    else [].concat(kids).forEach(function (k) { if (k != null && k !== false) e.append(k); });
    return e;
  }
  function esc(text) {
    return String(text == null ? "" : text).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function h(tag, attrs, kids) {
    var node = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k === "style") node.setAttribute("style", v);
      else if (k.slice(0, 2) === "on" && typeof v === "function") node.addEventListener(k.slice(2), v);
      // an address that would run a script is left out (a link built from data)
      else if (/^(href|src|action|formaction)$/.test(k) && /^\s*(javascript|vbscript|data:text\/html)/i.test(String(v).replace(/[\u0000-\u001f]/g, ""))) continue;
      else node.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach(function (c) {
      if (c == null || c === false) return;
      node.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    });
    return node;
  }
  // Selecta has only the icons' file beside this script: #i-name alone drew nothing there
  var here = (document.currentScript && document.currentScript.src || "").split(/[?#]/)[0];
  var version = (here.match(/-(\d+\.\d+\.\d+)\.js$/) || [])[1];
  var file = here && here.replace(/[^/]*$/, "") + (version ? "icons-" + version + ".svg" : "icons.svg");
  function icoRef(name) {
    var sprite = document.getElementById("ds-icons") || document.getElementById("i-" + name) || document.querySelector('script[src*="ds-icons"]');
    return (sprite || !file ? "" : file) + "#i-" + name;
  }
  function icoHtml(name, cls) { return '<svg class="ico' + (cls ? " " + esc(cls) : "") + '" aria-hidden="true"><use href="' + esc(icoRef(name)) + '"/></svg>'; }
  function ico(name, cls) {
    var svg = document.createElementNS(SVGNS, "svg"), use = document.createElementNS(SVGNS, "use");
    svg.setAttribute("class", "ico" + (cls ? " " + cls : ""));
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", icoRef(name));
    svg.appendChild(use);
    return svg;
  }

  // a private window or a strict browser may refuse the storage
  function read(key, session) {
    try { return (session ? sessionStorage : localStorage).getItem(key); } catch (e) { return null; }
  }
  function write(key, value, session) {
    try {
      var s = session ? sessionStorage : localStorage;
      if (value == null) s.removeItem(key); else s.setItem(key, value);
    } catch (e) {}
  }
  function reduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function ms(text) {
    var v = parseFloat(text);
    if (isNaN(v)) return 300;
    return /ms\s*$/.test(text) ? v : v * 1000;
  }
  function tone(c) { return /^--/.test(c) ? "var(" + c + ")" : c; }

  // made once and kept: making one costs far more than using it (Safari above all; 386 were made each time Bank's
  // Opérations was opened, 21 November 2026)
  var formatters = {};
  function intl(kind, locale, options) {
    var k = kind + "|" + locale + "|" + JSON.stringify(options || {});
    return formatters[k] || (formatters[k] = new Intl[kind](locale, options));
  }

  function key(d) { return intl("DateTimeFormat", "en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d); }
  function at(k) { return new Date(k + "T12:00:00Z"); }
  function add(k, n) { var d = at(k); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  var day = {
    today: function () { return key(new Date()); },
    key: key,
    at: at,
    add: add,
    weekStart: function (k) { return add(k, -((at(k).getUTCDay() + 6) % 7)); },
    format: function (k, o) { return intl("DateTimeFormat", english() ? "en-GB" : "fr-FR", Object.assign({ timeZone: "UTC" }, o)).format(at(k)); },
    hour: function (d) { return +intl("DateTimeFormat", "en-GB", { timeZone: TZ, hour: "numeric", hourCycle: "h23" }).format(d || new Date()); },
    addMonths: addMonths,
    monthEnd: monthEnd,
    diff: function (from, to) { return Math.round((at(to) - at(from)) / 864e5); }
  };
  function addMonths(k, n) {
    var m = new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
    if (k.length === 7) return m;
    var end = monthEnd(m);
    return m + "-" + String(Math.min(+k.slice(8, 10), +end.slice(8, 10))).padStart(2, "0");
  }
  function monthEnd(k) {
    var d = new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7), 0));
    return d.toISOString().slice(0, 10);
  }

  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  var layers = [];
  function focusables(box) {
    return [].filter.call(box.querySelectorAll(FOCUSABLE), function (x) { return x.getClientRects().length > 0; });
  }
  function unlayer(l) { var i = layers.indexOf(l); if (i >= 0) layers.splice(i, 1); }
  function layer(l) { unlayer(l); layers.push(l); return l; }
  function top() { return layers[layers.length - 1] || null; }
  // only when the press began on the veil too: a press in the window let go outside is no click on it (« il faudrait
  // qu'il y ait un clic poussé et relevé en dehors pour que ça sorte », 7 December 2026); a click from a script still
  // closes
  function aroundClick(el, around, close) {
    var down = null, up = null;
    el.addEventListener("pointerdown", function (e) { down = e.target; up = null; }, true);
    el.addEventListener("pointerup", function (e) { up = e.target; }, true);
    el.addEventListener("click", function (e) {
      var from = down, to = up;
      down = up = null;
      if (around(e.target) && (!from || around(from)) && (!to || around(to))) close(e);
    });
  }
  function trap(e, box) {
    var list = focusables(box), at = document.activeElement;
    if (!list.length) { e.preventDefault(); return; }
    var first = list[0], last = list[list.length - 1];
    if (!box.contains(at)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    else if (e.shiftKey && (at === first || at === box)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  }
  // on <html>, after the focused element, so that a field that takes its own Escape keeps it
  document.documentElement.addEventListener("keydown", function (e) {
    var l = top();
    if (!l || e.defaultPrevented) return;
    if (e.key === "Escape") {
      if (l.close) { e.preventDefault(); l.close(); }
    } else if (e.key === "Tab" && l.trap !== false) {
      // a function, for a layer its page draws again
      var box = typeof l.el === "function" ? l.el() : l.el;
      if (box && (!l.loose || box.contains(document.activeElement))) trap(e, box);
    }
  });

  /* no ring after a press: it stayed on « + Nouvelle fiche » once its sheet was closed with a tap */
  var pressed = false;
  document.addEventListener("pointerdown", function () { pressed = true; }, true);
  document.addEventListener("keydown", function () {
    pressed = false;
    var at = document.activeElement;
    if (at && at.removeAttribute) at.removeAttribute("data-quiet-focus");
  }, true);
  function giveBack(el) {
    if (!el || !el.focus || !el.isConnected) return;
    if (pressed) {
      el.setAttribute("data-quiet-focus", "");
      el.addEventListener("blur", function () { el.removeAttribute("data-quiet-focus"); }, { once: true });
    }
    el.focus({ preventScroll: true, focusVisible: !pressed });
  }

  /* so that the page shows once, whole, instead of its photos one by one */
  function screenImages(root, wait) {
    root = root && root.querySelectorAll ? root : document;
    var high = window.innerHeight || 0, wide = window.innerWidth || 0;
    var waiting = [].filter.call(root.querySelectorAll("img"), function (im) {
      if (im.complete || !im.getAttribute("src")) return false;
      var r = im.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < high && r.right > 0 && r.left < wide;
    });
    if (!waiting.length) return Promise.resolve();
    return Promise.race([
      Promise.all(waiting.map(function (im) {
        return new Promise(function (ok) {
          if (im.complete) return ok();
          im.addEventListener("load", ok, { once: true });
          im.addEventListener("error", ok, { once: true });
        });
      })),
      new Promise(function (ok) { setTimeout(ok, wait == null ? 3000 : wait); })
    ]);
  }

  function today() { return day.today(); }

  ds._ = { english: english, words: words, table: table, el: el, find: find, read: read, write: write, reduced: reduced,
    ms: ms, tone: tone, focusables: focusables, layer: layer, unlayer: unlayer, top: top, aroundClick: aroundClick, intl: intl, screenImages: screenImages,
    giveBack: giveBack };
  ds.h = h;
  ds.esc = esc;
  ds.ico = ico;
  ico.html = icoHtml;
  ds.day = day;
  ds.today = today;
})();
