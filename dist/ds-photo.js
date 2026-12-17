/* ds 10.4.0 · github.com/AlexisPaoleschi/ds · do not edit this copy, change the ds repo */
(function () {
  "use strict";
  if (window.ds && window.ds._) return;
  var ds = window.ds = window.ds || {};
  var SVGNS = "http://www.w3.org/2000/svg", TZ = "Europe/Paris";

  (function () {
    var m = document.querySelector('meta[name="viewport"]'), ua = navigator.userAgent || "", platform = navigator.platform || "";
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(platform) && navigator.maxTouchPoints > 1);
    if (ios && m && !/maximum-scale/.test(m.content)) m.content = m.content + ", maximum-scale=1";
  })();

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
      else if (/^(href|src|action|formaction)$/.test(k) && /^\s*(javascript|vbscript|data:text\/html)/i.test(String(v).replace(/[\u0000-\u001f]/g, ""))) continue;
      else node.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach(function (c) {
      if (c == null || c === false) return;
      node.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    });
    return node;
  }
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
  document.documentElement.addEventListener("keydown", function (e) {
    var l = top();
    if (!l || e.defaultPrevented) return;
    if (e.key === "Escape") {
      if (l.close) { e.preventDefault(); l.close(); }
    } else if (e.key === "Tab" && l.trap !== false) {
      var box = typeof l.el === "function" ? l.el() : l.el;
      if (box && (!l.loose || box.contains(document.activeElement))) trap(e, box);
    }
  });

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
(function () {
  "use strict";
  if (window.ds && window.ds.viewer) return;
  var _ = window.ds._, reduced = _.reduced;
  var WORDS = _.table({
    fr: { label: "Photos", prev: "Photo précédente", next: "Photo suivante", failed: "Cette photo n’a pas pu s’ouvrir.",
      one: "Voir la photo", many: "Voir les {n} photos", out: "Voir le post", go: "Voir le détail" },
    en: { label: "Photos", prev: "Previous photo", next: "Next photo", failed: "This photo could not be opened.",
      one: "See the photo", many: "See the {n} photos", out: "See the post", go: "See the details" }
  });
  function words() { return _.words(WORDS); }
  var SWIPE = 50, DROP = 90, START = 8, FLICK = 0.5;
  var open = null;
  function make(name, cls, parent) {
    var x = _.el(name, cls);
    if (parent) parent.appendChild(x);
    return x;
  }
  function button(el, cls, label) {
    var b = el.querySelector("." + cls);
    if (!b) { b = make("button", "viewer-btn " + cls, el); b.type = "button"; }
    if (!b.hasAttribute("aria-label")) b.setAttribute("aria-label", label);
    return b;
  }

  function setup(el) {
    if (el._dsViewer) return el._dsViewer;
    var w = words(), veil = el.querySelector(".viewer-veil"), stage = el.querySelector(".viewer-stage");
    if (!veil) { veil = make("div", "viewer-veil"); el.insertBefore(veil, el.firstChild); }
    if (!stage) { stage = make("div", "viewer-stage"); el.insertBefore(stage, veil.nextSibling); }
    var img = stage.querySelector("img") || make("img", "", stage);
    img.draggable = false;
    img.decoding = "async";
    var peek = stage.querySelector("img.viewer-peek") || make("img", "viewer-peek", stage);
    peek.alt = "";
    peek.hidden = true;
    peek.draggable = false;
    peek.setAttribute("aria-hidden", "true");
    var spin = stage.querySelector(".spinner") || make("span", "spinner is-medium on-photo", stage);
    spin.setAttribute("aria-hidden", "true");
    var count = el.querySelector(".viewer-count"), name = null, bar = el.querySelector(".viewer-bar");
    if (!count) {
      count = make("div", "viewer-count", el);
      if (!bar) { bar = make("div", "viewer-bar is-tools", el); bar._dsOwn = true; }
      var tools = bar.querySelector(".viewer-tools") || make("div", "viewer-tools", bar);
      name = tools.querySelector(".viewer-name") || make("span", "viewer-name", tools);
      if (!tools.querySelector(".viewer-links")) make("span", "viewer-links", tools);
    }
    var links = el.querySelector(".viewer-links");
    if (links) {
      links.hidden = true;
      links.addEventListener("scroll", function (e) { if (e.target.parentNode === links) fade(e.target); }, { capture: true, passive: true });
    }
    count.setAttribute("aria-live", "polite");
    var c = { el: el, veil: veil, stage: stage, img: img, peek: peek, spin: spin, count: count, name: name, bar: bar, links: links, items: [], at: 0, opts: {}, token: 0, cache: {}, ready: {}, keep: [],
      before: null, isOpen: false,
      close: button(el, "viewer-close", w.close), prev: button(el, "viewer-prev", w.prev), next: button(el, "viewer-next", w.next) };
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.tabIndex = -1;
    el.hidden = true;
    c.handle = { el: el, index: 0, isOpen: false,
      go: function (i) { show(c, i); return c.handle; },
      next: function () { show(c, c.at + 1); return c.handle; },
      prev: function () { show(c, c.at - 1); return c.handle; },
      update: function (fields) { return update(c, fields); },
      close: function () { shut(c); return c.handle; } };
    el._dsViewer = c;
    el.addEventListener("click", function (e) {
      if (!c.isOpen) return;
      var t = e.target;
      var go = t.closest(".viewer-links a.go-link:not([target]), .viewer-name a[href]:not([x-apple-data-detectors])"), act = t.closest(".viewer-links button.go-link");
      if (act) { if (act._dsAction && typeof act._dsAction.onClick === "function") act._dsAction.onClick(c.at, c.shown, c.handle); }
      else if (go) {
        if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        shut(c, true);
        location.assign(go.href);
      } else if (t.closest(".viewer-close")) shut(c);
      else if (t.closest(".viewer-prev")) { c.peekWait = false; show(c, c.at - 1); }
      else if (t.closest(".viewer-next")) { c.peekWait = false; show(c, c.at + 1); }
    });
    _.aroundClick(el, function (t) { return t === c.veil || t === c.stage; }, function () { if (c.isOpen) shut(c); });
    swipes(c);
    return c;
  }

  function item(c, i) {
    if (!c.cache[i]) {
      var x = c.items[i], p = new Promise(function (ok) { ok(typeof x === "function" ? x(i) : x); }).then(function (it) {
        if (typeof it === "string") it = { src: it };
        if (!it || !it.src) throw new Error("no photo");
        return it;
      });
      c.cache[i] = p;
      p.catch(function () { if (c.cache[i] === p) delete c.cache[i]; });
    }
    return c.cache[i];
  }
  function fill(img, it) {
    if (it.srcset) { img.sizes = it.sizes || "100vw"; img.srcset = it.srcset; } else img.removeAttribute("srcset");
    img.src = it.src;
  }
  function fetchPhoto(it) {
    return new Promise(function (ok, ko) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = ko;
      fill(im, it);
    });
  }
  function wrap(c, i) { var n = c.items.length; return ((i % n) + n) % n; }
  function ahead(c, j) {
    j = wrap(c, j);
    var p = item(c, j);
    p.then(function (it) {
      var im = new Image();
      im.onload = function () { if (c.cache[j] === p) c.ready[j] = it; };
      fill(im, it);
      c.keep = c.keep.slice(-3).concat(im);
    }).catch(function () {});
  }
  function settle(c) {
    c.peekWait = false;
    c.peek.hidden = true;
    c.peek.style.transform = "";
    c.peek.removeAttribute("srcset");
    c.peek.removeAttribute("src");
    c.peek._dsAt = null;
  }
  function lines(c) {
    if (c.name) c.name.hidden = !c.named;
    if (c.links) c.links.hidden = !c.linked;
    if (c.bar && c.bar._dsOwn) c.bar.hidden = !c.named && !c.linked;
  }
  function plain(cap) {
    return Array.isArray(cap) ? cap.map(function (p) { return typeof p === "string" ? p : p && typeof p.text === "string" ? p.text : ""; }).join("") : cap || "";
  }
  function inscribe(node, cap) {
    if (!Array.isArray(cap)) node.textContent = plain(cap);
    else node.replaceChildren.apply(node, cap.map(function (p) {
      if (typeof p === "string") return p;
      if (!p || typeof p.text !== "string") return "";
      if (!allowed(p.href, false)) return p.text;
      var a = _.el("a", "", p.text);
      a.href = p.href;
      return a;
    }));
    return node;
  }
  function caption(c, cap) {
    if (plain(cap)) c.named = true;
    if (!c.name) return;
    inscribe(c.name, cap);
    lines(c);
  }
  function room(c) {
    var n = c.name;
    if (!n || !c.isOpen || n.hidden) return;
    var caps = c.items.map(function (x, i) { return (c.ready[i] || known(x)).caption; }).filter(plain);
    var box = _.el("div", "", caps.map(function (cap) { return inscribe(_.el("span", "viewer-name"), cap); }));
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = "position:absolute;visibility:hidden;display:grid;width:" + n.getBoundingClientRect().width + "px";
    n.parentNode.appendChild(box);
    var most = 0;
    [].forEach.call(box.children, function (x) { most = Math.max(most, x.getBoundingClientRect().height); });
    box.remove();
    n.style.minHeight = most ? most + "px" : "";
  }
  function known(x) { return x && typeof x === "object" ? x : {}; }
  function allowed(href, out) {
    if (typeof href !== "string") return false;
    try { var u = new URL(href, location.href); } catch (e) { return false; }
    return out ? u.protocol === "https:" : /^https?:$/.test(u.protocol);
  }
  function linksOf(it) {
    var list = [].concat(it.links || [], it.link ? [Object.assign({ out: true }, it.link)] : []);
    return list.filter(function (l) { return l && allowed(l.href, l.out); });
  }
  function actionsOf(it) {
    return [].concat(it.actions || []).filter(function (x) { return x && typeof x.text === "string" && x.text; });
  }
  function drawLinks(c, it) {
    if (!c.links) return;
    c.shown = it;
    var w = words(), list = linksOf(it), acts = actionsOf(it), parts = [], at = [].indexOf.call(c.links.querySelectorAll("a, button"), document.activeElement);
    function link(l) {
      var a = _.el("a", "go-link"), logo = typeof l.icon === "string" && /^(i-)?[a-z0-9-]+$/.test(l.icon) ? l.icon.replace(/^i-/, "") : "";
      a.href = l.href;
      var text = (l.text || (l.out ? w.out : w.go)).replace(/\s*[↗→]$/, ""), name = typeof l.label === "string" && l.label ? l.label + ", " : "";
      if (!logo) a.textContent = name + text;
      else a.append(window.ds.ico(logo, "viewer-site-logo"), _.el("span", "viewer-site-text", name + text));
      if (l.out) { a.target = "_blank"; a.rel = "noopener"; }
      var tip = [logo ? name + text : "", typeof l.title === "string" ? l.title : ""].filter(Boolean).join(" · ");
      if (tip) a.title = tip;
      if (l.end) a.classList.add("is-end");
      a.appendChild(window.ds.ico(l.out ? "external" : "arrow-right"));
      return a;
    }
    var sites = [], moves = [];
    list.forEach(function (l) { if (l.out && !l.end) sites.push(link(l)); });
    list.forEach(function (l) { if (!l.out && !l.end) moves.push(link(l)); });
    acts.forEach(function (x) {
      var b = _.el("button", "go-link", x.text);
      b.type = "button";
      if (x.icon) b.prepend(window.ds.ico(x.icon));
      b._dsAction = x;
      moves.push(b);
    });
    list.forEach(function (l) { if (l.end) moves.push(link(l)); });
    [["viewer-sites", sites], ["viewer-acts", moves]].forEach(function (g) {
      if (!g[1].length) return;
      var row = _.el("span", g[0]);
      row.append.apply(row, g[1]);
      parts.push(row);
    });
    c.links.replaceChildren.apply(c.links, parts);
    if (parts.length) c.linked = true;
    lines(c);
    fades(c);
    if (at >= 0) (c.links.querySelectorAll("a, button")[at] || c.el).focus({ preventScroll: true });
  }
  function fade(row) {
    var more = row.scrollWidth - row.clientWidth;
    row.classList.toggle("has-more-left", more > 1 && row.scrollLeft > 1);
    row.classList.toggle("has-more-right", more > 1 && row.scrollLeft < more - 1);
  }
  function fades(c) {
    if (c.links) [].forEach.call(c.links.children, fade);
  }
  function update(c, fields) {
    var i = c.at, x = c.items[i];
    if (!c.isOpen || x == null) return c.handle;
    function put(it) {
      var next = Object.assign({}, it, fields);
      c.items[i] = next;
      c.cache[i] = Promise.resolve(next);
      if (c.ready[i]) c.ready[i] = next;
      if (!c.isOpen || c.at !== i) return;
      if (plain(next.caption)) c.named = true;
      c.img.alt = next.alt || plain(next.caption);
      caption(c, next.caption || "");
      if ("caption" in fields) room(c);
      drawLinks(c, next);
    }
    if (typeof x === "function") item(c, i).then(put, function () {});
    else put(typeof x === "string" ? { src: x } : x);
    return c.handle;
  }

  function hold(c, size) {
    c.held = size;
    if (!size || !size[0] || !size[1]) { c.img.style.width = c.img.style.height = ""; return; }
    var st = getComputedStyle(c.stage), box = c.stage.getBoundingClientRect(), w = box.width - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight),
      h = box.height - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom), k = Math.min(w / size[0], h / size[1]);
    c.img.style.width = size[0] * k + "px";
    c.img.style.height = size[1] * k + "px";
  }
  window.addEventListener("resize", function () {
    if (!open) return;
    room(open);
    if (open.held) hold(open, open.held);
    fades(open);
  });

  function show(c, i) {
    var n = c.items.length;
    if (!n || !c.isOpen) return;
    i = ((i % n) + n) % n;
    c.at = c.handle.index = i;
    c.prev.hidden = c.next.hidden = c.count.hidden = n < 2;
    c.count.textContent = (i + 1) + " / " + n;
    var token = ++c.token, img = c.img;
    if (!c.peekWait) settle(c);
    hold(c, null);
    img.classList.add("is-loading");
    img.classList.remove("is-placeholder");
    c.spin.hidden = false;
    caption(c, known(c.items[i]).caption || "");
    drawLinks(c, known(c.items[i]));
    function done() {
      if (token !== c.token) return;
      var swap = c.peekWait;
      if (swap) c.el.classList.add("is-dragging");
      hold(c, null);
      img.classList.remove("is-loading", "is-placeholder");
      c.spin.hidden = true;
      if (swap) {
        settle(c);
        requestAnimationFrame(function () { if (!c.drag) c.el.classList.remove("is-dragging"); });
      }
    }
    item(c, i).then(function (it) {
      if (token !== c.token) return;
      var seen = !!c.ready[i], wait = fetchPhoto(it), big = false;
      c.ready[i] = c.ready[i] || it;
      img.alt = it.alt || plain(it.caption);
      caption(c, it.caption || "");
      if (!seen && typeof c.items[i] === "function") room(c);
      drawLinks(c, it);
      if (it.thumb && !seen) {
        var th = new Image();
        th.onload = function () {
          if (token !== c.token || big || !img.classList.contains("is-loading")) return;
          img.removeAttribute("srcset");
          img.src = it.thumb;
          hold(c, [th.naturalWidth, th.naturalHeight]);
          img.classList.add("is-placeholder");
          img.classList.remove("is-loading");
        };
        th.src = it.thumb;
      }
      return wait.then(function () {
        if (token !== c.token) return;
        big = true;
        fill(img, it);
        if (img.decode) img.decode().then(done, done); else done();
      });
    }).catch(function () {
      if (token !== c.token) return;
      done();
      if (window.ds && window.ds.toast) window.ds.toast({ type: "bad", text: words().failed });
    });
    if (n > 1) ahead(c, i + 1);
    if (n > 2) ahead(c, i - 1);
    if (c.opts.onChange) c.opts.onChange(i, c.items[i], c.handle);
  }

  function shut(c, leaving) {
    if (!c.isOpen) return;
    c.isOpen = c.handle.isOpen = false;
    if (open === c) open = null;
    _.unlayer(c.layer);
    c.token++;
    c.el.hidden = true;
    c.el.classList.remove("is-open", "is-dragging", "is-sliding");
    settle(c);
    hold(c, null);
    c.img.removeAttribute("srcset");
    c.img.removeAttribute("src");
    c.img.style.transform = "";
    c.veil.style.opacity = "";
    var it = c.items[c.at], own = it && it.el && it.el.isConnected ? it.el : null, back = own || c.before;
    c.before = null;
    if (back && back.focus && back.isConnected) {
      _.giveBack(back);
      if (own && own.scrollIntoView && !leaving) own.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" });
    }
    if (c.opts.onClose) c.opts.onClose(c.at, c.handle);
  }

  function swipes(c) {
    var t = null, el = c.el, peek = c.peek;
    function width() { return c.stage.clientWidth; }
    function drag(dx) {
      c.img.style.transform = "translateX(" + dx + "px)";
      if (c.items.length < 2 || !dx) return;
      var dir = dx < 0 ? 1 : -1, j = wrap(c, c.at + dir), it = c.ready[j];
      if (!it) { peek.hidden = true; return; }
      if (peek._dsAt !== j) { fill(peek, it); peek._dsAt = j; }
      peek.hidden = false;
      peek.style.transform = "translateX(" + (dx + dir * width()) + "px)";
    }
    function back() {
      el.classList.remove("is-dragging");
      c.img.style.transform = "";
      c.veil.style.opacity = "";
      if (!peek.hidden && peek._dsAt != null) {
        var dir = wrap(c, c.at + 1) === peek._dsAt ? 1 : -1;
        peek.style.transform = "translateX(" + dir * width() + "px)";
        after(peek, function () { if (!c.drag && !c.peekWait) settle(c); });
      }
    }
    function after(x, then) {
      var ms = parseFloat(getComputedStyle(x).transitionDuration) * 1000 || 0, gone = false;
      function once() { if (!gone) { gone = true; x.removeEventListener("transitionend", once); then(); } }
      if (!ms) { once(); return; }
      x.addEventListener("transitionend", once);
      setTimeout(once, ms + 80);
    }
    function turn(dir) {
      var j = wrap(c, c.at + dir), w = width(), shown = !peek.hidden && peek._dsAt === j;
      el.classList.remove("is-dragging");
      if (reduced()) { c.img.style.transform = ""; settle(c); show(c, j); return; }
      el.classList.add("is-sliding");
      c.img.style.transform = "translateX(" + -dir * w + "px)";
      if (shown) peek.style.transform = "translateX(0)";
      after(c.img, function () {
        if (!c.isOpen) return;
        el.classList.add("is-dragging");
        el.classList.remove("is-sliding");
        c.img.style.transform = "";
        c.peekWait = shown;
        if (!shown) settle(c);
        show(c, j);
        requestAnimationFrame(function () { if (!c.peekWait && !c.drag) el.classList.remove("is-dragging"); });
      });
    }
    function reset() {
      t = c.drag = null;
      back();
    }
    el.addEventListener("touchstart", function (e) {
      t = c.drag = null;
      if (!c.isOpen || e.touches.length !== 1 || e.target.closest(".viewer-bar, .viewer-btn")) return;
      if (el.classList.contains("is-sliding")) return;
      if (window.visualViewport && window.visualViewport.scale > 1.01) return;
      t = c.drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, dy: 0, axis: "", at: Date.now() };
    }, { passive: true });
    el.addEventListener("touchmove", function (e) {
      if (!t) return;
      if (e.touches.length !== 1) { reset(); return; }
      var dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
      if (!t.axis) {
        if (Math.abs(dx) < START && Math.abs(dy) < START) return;
        t.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (c.peekWait) { c.img.classList.remove("is-loading"); settle(c); }
        el.classList.add("is-dragging");
      }
      t.dx = dx;
      t.dy = dy;
      if (t.axis === "x") { drag(dx); return; }
      var down = Math.max(0, dy);
      c.img.style.transform = "translateY(" + down + "px)";
      c.veil.style.opacity = String(Math.max(0.35, 1 - down / Math.max(1, el.clientHeight) * 1.6));
    }, { passive: true });
    el.addEventListener("touchend", function () {
      if (!t) return;
      var s = t, far = Math.abs(s.dx);
      t = c.drag = null;
      var flick = far > START * 2 && far / Math.max(1, Date.now() - s.at) > FLICK;
      if (s.axis === "x" && c.items.length > 1 && (far > SWIPE || flick)) turn(s.dx < 0 ? 1 : -1);
      else if (s.axis === "y" && s.dy > DROP) { back(); shut(c); }
      else back();
    });
    el.addEventListener("touchcancel", reset);
  }

  function viewer(holder, items, opts) {
    opts = opts || {};
    var el = _.find(holder) || document.querySelector("body > .viewer");
    if (!el) { el = make("div", "viewer", document.body); el.hidden = true; el._dsBuilt = true; }
    var c = setup(el);
    if (open && open !== c) shut(open);
    c.items = [].slice.call(items || []);
    c.opts = opts;
    c.cache = {};
    c.ready = {};
    c.named = c.items.some(function (x) { return !!plain(known(x).caption); });
    c.linked = c.items.some(function (x) { return linksOf(known(x)).length > 0 || actionsOf(known(x)).length > 0; });
    if (!c.items.length) return c.handle;
    var from = opts.from || document.activeElement;
    if (!c.isOpen) c.before = from;
    if (el._dsBuilt) {
      var th = from && from.closest ? from.closest("[data-theme]") : null;
      if (th && th !== document.documentElement) el.setAttribute("data-theme", th.getAttribute("data-theme"));
      else el.removeAttribute("data-theme");
    }
    el.setAttribute("aria-label", opts.label || words().label);
    if (!c.isOpen) {
      c.isOpen = c.handle.isOpen = true;
      open = c;
      el.hidden = false;
      el.classList.add("is-open");
      c.layer = _.layer(c.layer || { el: el, close: function () { shut(c); } });
    }
    lines(c);
    room(c);
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(function () { if (open === c) room(c); });
    show(c, opts.start || 0);
    el.focus({ preventScroll: true });
    return c.handle;
  }

  document.documentElement.addEventListener("keydown", function (e) {
    var c = open;
    if (!c || e.defaultPrevented || _.top() !== c.layer) return;
    if (e.target && e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      if (c.items.length > 1) { e.preventDefault(); c.peekWait = false; show(c, c.at + (e.key === "ArrowRight" ? 1 : -1)); }
    }
  }, true);

  function linkItem(a) {
    var im = a.querySelector("img");
    return { src: a.getAttribute("data-src") || a.href || (im && (im.currentSrc || im.src)) || "",
      srcset: a.getAttribute("data-srcset") || "", sizes: a.getAttribute("data-sizes") || "",
      alt: (im && im.getAttribute("alt")) || a.getAttribute("aria-label") || "", caption: a.getAttribute("data-caption") || "",
      thumb: im ? im.currentSrc || im.src : "", el: a, links: dataLinks(a) };
  }
  function dataLinks(a) {
    var v = a.getAttribute("data-links");
    if (!v) return [];
    try { v = JSON.parse(v); } catch (e) { return []; }
    return Array.isArray(v) ? v : [];
  }
  function clicker(box, o) {
    return function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (e.target.closest && e.target.closest(".tile-remove")) return;
      var sel = o.item || "a[href]", a = e.target.closest ? e.target.closest(sel) : null;
      if (!a || !box.contains(a)) return;
      var all = [].filter.call(box.querySelectorAll(sel), function (x) { return x.getClientRects().length > 0; }), at = all.indexOf(a);
      if (at < 0) return;
      e.preventDefault();
      var items = all.map(function (x, i) { var it = linkItem(x); return o.fields ? Object.assign(it, known(o.fields(x, i))) : it; });
      viewer(o.el || null, items, { start: at, from: a, label: o.label, onChange: o.onChange, onClose: o.onClose });
    };
  }
  function bind(box, o) {
    box = _.find(box);
    if (!box) return null;
    o = Object.assign({ item: box.getAttribute("data-viewer") || "", label: box.getAttribute("data-viewer-label") || "" }, o);
    var fn = clicker(box, o);
    box._dsViewerBound = true;
    box.addEventListener("click", fn);
    return { unbind: function () { box.removeEventListener("click", fn); box._dsViewerBound = false; } };
  }
  document.addEventListener("click", function (e) {
    var box = e.target.closest ? e.target.closest("[data-viewer]") : null;
    if (!box || box._dsViewerBound) return;
    clicker(box, { item: box.getAttribute("data-viewer") || "", label: box.getAttribute("data-viewer-label") || "" })(e);
  });

  var painted = new Set();
  function photo(src, x, wide) {
    var img = _.el("img"), set = x.thumbSrcset || "", key = src + " " + set;
    img.alt = "";
    if (painted.has(key)) img.decoding = "sync";
    else {
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("load", function () { painted.add(key); }, { once: true });
    }
    if (set) { img.sizes = x.thumbSizes || wide; img.srcset = set; }
    img.src = src;
    return img;
  }
  function opened(y, img, caption) {
    return { src: y.src || y.thumb, srcset: y.srcset || "", sizes: y.sizes || "", thumb: (img && img.currentSrc) || y.thumb || "", alt: y.alt || "",
      caption: caption, links: y.links, link: y.link, actions: y.actions };
  }

  function thumb(items, o) {
    o = o || {};
    var list = [].filter.call(items || [], function (x) { return x && (x.thumb || x.src); });
    if (!list.length) {
      var none = _.el("span", "row-thumb is-empty");
      none.setAttribute("aria-hidden", "true");
      return none;
    }
    var w = words(), b = _.el("button", "row-thumb" + (list[0].video ? " is-video" : ""));
    b.type = "button";
    b.setAttribute("aria-label", (list.length > 1 ? w.many.replace("{n}", list.length) : w.one) + (o.label ? " · " + o.label : ""));
    var first = photo(list[0].thumb || list[0].src, list[0], "48px");
    b.appendChild(first);
    if (list.length > 1) { var n = _.el("span", "row-thumb-n"); n.textContent = String(list.length); b.appendChild(n); }
    b.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      viewer(null, list.map(function (x, i) { return opened(x, i ? null : first, o.caption || ""); }), { start: 0, from: b, label: o.label });
    });
    return b;
  }

  function day(d) {
    var full = window.ds.date(d, "day"), short = window.ds.date(d, "day", { year: false }), fig = _.el("span", "thumb-strip-fig is-date", [_.el("span", "", short)]);
    if (full !== short && full.indexOf(short) === 0) fig.append(_.el("span", "", full.slice(short.length).trim()));
    else if (full !== short) fig.firstChild.textContent = full;
    return fig;
  }
  function strip(items, o) {
    o = o || {};
    var list = [].slice.call(items || []), w = words(), shown = [], at = [], imgs = [];
    list.forEach(function (x, i) { if (x && (x.thumb || x.src)) { at[i] = shown.length; shown.push(x); } });
    var box = _.el("ol", "thumb-strip");
    if (o.label) box.setAttribute("aria-label", o.label);
    list.forEach(function (x, i) {
      x = x || {};
      var li = _.el("li", (x.tone ? "is-" + x.tone : "") + (x.best ? " is-best" : "")), has = at[i] != null;
      var tile = _.el(has ? "button" : "span", "thumb-strip-photo" + (x.video ? " is-video" : "") + (has ? "" : " is-empty"));
      if (has) {
        tile.type = "button";
        tile.setAttribute("aria-label", w.one + (x.label ? " · " + x.label : ""));
        tile.appendChild(imgs[at[i]] = photo(x.thumb || x.src, x, "56px"));
        tile.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          viewer(null, shown.map(function (y, j) { return opened(y, imgs[j], y.caption || o.caption || ""); }), { start: at[i], from: tile, label: o.label });
        });
      } else tile.setAttribute("aria-hidden", "true");
      li.appendChild(tile);
      if (x.date != null) li.appendChild(day(x.date));
      else if (x.figure != null) {
        var fig = _.el("span", "thumb-strip-fig");
        [].concat(x.figure).forEach(function (n) { if (n != null) fig.append(n); });
        li.appendChild(fig);
      }
      box.appendChild(li);
    });
    return box;
  }

  viewer.bind = bind;
  viewer.thumb = thumb;
  viewer.strip = strip;
  viewer.close = function () { if (open) shut(open); };
  viewer.update = function (fields) { if (open) update(open, fields); };
  window.ds = window.ds || {};
  window.ds.viewer = viewer;
})();
(function () {
  "use strict";
  if (window.ds && window.ds.photogrid) return;
  var _ = window.ds._, reduced = _.reduced, ms = _.ms;
  var WORDS = _.table({
    fr: { size: "Taille des photos", columns: function (n) { return n + (n > 1 ? " colonnes" : " colonne"); } },
    en: { size: "Photo size", columns: function (n) { return n + (n > 1 ? " columns" : " column"); } }
  });
  function words() { return _.words(WORDS); }
  function clear(t) { ["left", "top", "width", "height"].forEach(function (p) { t.style.removeProperty(p); }); }

  function photogrid(grid, o) {
    grid = _.find(grid);
    if (!grid) return null;
    if (grid._dsPhotogrid) return grid._dsPhotogrid;
    o = o || {};
    var sizes = (o.sizes && o.sizes.length ? o.sizes : [140, 190, 240, 300]).map(Number).sort(function (a, b) { return a - b; });
    var slider = _.find(o.slider) || null;
    var want = sizes.indexOf(+o.size), steps = [], lastW = -1, frame = 0;
    if (want < 0) want = Math.min(1, sizes.length - 1);
    if (o.key) { var kept = sizes.indexOf(+_.read(o.key)); if (kept >= 0) want = kept; }
    var g = { el: grid, size: sizes[want], columns: 1, masonry: o.masonry !== false };
    if (o.layoutKey) { var lk = _.read(o.layoutKey); if (lk === "grid" || lk === "masonry") g.masonry = lk === "masonry"; }
    var switcher = _.find(o.layouts) || null;
    function showLayout() {
      if (switcher) [].forEach.call(switcher.querySelectorAll("[data-layout]"), function (b) { b.setAttribute("aria-pressed", String((b.getAttribute("data-layout") === "masonry") === g.masonry)); });
    }
    grid._dsPhotogrid = g;
    grid.classList.add("photogrid");

    function gap() { return parseFloat(getComputedStyle(grid).columnGap) || 0; }
    function cols(px, w, s) { return Math.max(1, Math.floor((w + s) / (px + s))); }
    function tiles() { return [].filter.call(grid.children, function (t) { return !t.hidden && getComputedStyle(t).display !== "none"; }); }
    function ratio(t) {
      var im = t.tagName === "IMG" ? t : t.querySelector("img"), w = 0, h = 0;
      if (im) { w = +im.getAttribute("width"); h = +im.getAttribute("height"); }
      if (!(w && h) && im && im.naturalWidth) { w = im.naturalWidth; h = im.naturalHeight; }
      return w && h ? h / w : 1;
    }
    function stepsFor(w, s) {
      var out = [], last = 0;
      sizes.forEach(function (px, i) { var n = cols(px, w, s); if (n !== last) { out.push(i); last = n; } });
      return out;
    }
    function paint(j, n) {
      if (!slider) return;
      var top = steps.length - 1;
      slider.min = "0";
      slider.step = "1";
      slider.max = String(top);
      if (+slider.value !== j) slider.value = String(j);
      slider.disabled = top === 0;
      slider.setAttribute("aria-valuetext", words().columns(n));
    }
    function layout() {
      var w = grid.clientWidth, s = gap();
      if (!w) return g;
      lastW = w;
      steps = stepsFor(w, s);
      var n = cols(sizes[want], w, s), j = 0;
      while (j < steps.length - 1 && cols(sizes[steps[j]], w, s) > n) j++;
      var px = sizes[steps[j]];
      g.size = px;
      g.columns = n;
      grid.style.setProperty("--tile", px + "px");
      paint(j, n);
      if (grid.classList.contains("is-masonry") !== g.masonry) grid.classList.toggle("is-masonry", g.masonry);
      if (!g.masonry) { grid.style.removeProperty("height"); [].forEach.call(grid.children, clear); return g; }
      var cw = (w - s * (n - 1)) / n, bottoms = [];
      for (var c = 0; c < n; c++) bottoms.push(0);
      tiles().forEach(function (t) {
        var k = 0;
        for (var c = 1; c < n; c++) if (bottoms[c] < bottoms[k]) k = c;
        var x = Math.round(k * (cw + s)), x2 = Math.round(k * (cw + s) + cw), h = Math.round((x2 - x) * ratio(t));
        t.style.left = x + "px";
        t.style.top = bottoms[k] + "px";
        t.style.width = (x2 - x) + "px";
        t.style.height = h + "px";
        bottoms[k] += h + s;
      });
      grid.style.height = Math.max(0, Math.max.apply(null, bottoms) - s) + "px";
      return g;
    }
    function move(change) {
      if (reduced() || !grid.animate) { change(); return; }
      var vh = window.innerHeight, list = tiles().filter(function (t) { var r = t.getBoundingClientRect(); return r.bottom > -vh && r.top < 2 * vh; });
      var before = list.map(function (t) { return t.getBoundingClientRect(); });
      list.forEach(function (t) { if (t.getAnimations) t.getAnimations().forEach(function (a) { a.cancel(); }); });
      change();
      var time = ms(getComputedStyle(grid).getPropertyValue("--t-mid"));
      list.forEach(function (t, k) {
        var a = before[k], b = t.getBoundingClientRect();
        if (!a.width || !b.width) return;
        var dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;
        t.animate([{ transform: "translate(" + dx + "px, " + dy + "px) scale(" + sx + ", " + sy + ")" }, { transform: "none" }],
          { duration: time, easing: "cubic-bezier(.22, 1, .36, 1)" });
      });
    }
    function soon() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(layout);
    }
    g.layout = layout;
    g.set = function (x) {
      x = x || {};
      var i = x.size != null ? sizes.indexOf(+x.size) : -1;
      if (i >= 0) {
        want = i;
        if (o.key) _.write(o.key, String(sizes[i]));
      }
      if (x.masonry != null) {
        g.masonry = !!x.masonry;
        if (o.layoutKey) _.write(o.layoutKey, g.masonry ? "masonry" : "grid");
        showLayout();
      }
      move(layout);
      return g;
    };

    if (slider) {
      if (!slider.hasAttribute("aria-label") && !(slider.labels && slider.labels.length && slider.labels[0].textContent.trim())) slider.setAttribute("aria-label", words().size);
      slider.addEventListener("input", function () { var i = steps[+slider.value]; if (i != null) g.set({ size: sizes[i] }); });
    }
    if (switcher) {
      showLayout();
      switcher.addEventListener("click", function (e) {
        var b = e.target.closest && e.target.closest("[data-layout]");
        if (b && b.getAttribute("aria-pressed") !== "true") g.set({ masonry: b.getAttribute("data-layout") === "masonry" });
      });
    }
    if (window.ResizeObserver) new ResizeObserver(function () { if (grid.clientWidth !== lastW) soon(); }).observe(grid);
    else window.addEventListener("resize", soon);
    grid.addEventListener("load", function (e) {
      var im = e.target;
      if (im.tagName === "IMG" && !(im.getAttribute("width") && im.getAttribute("height"))) soon();
    }, true);
    if (window.MutationObserver) {
      new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          var m = list[i];
          if (m.target === grid || (m.attributeName === "hidden" && m.target.parentNode === grid)) { soon(); return; }
        }
      }).observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden"] });
    }
    return layout();
  }
  window.ds = window.ds || {};
  window.ds.photogrid = photogrid;
})();
(function () {
  "use strict";
  var ds = window.ds, _ = ds._;
  if (ds.upload) return;
  var WORDS = _.table({
    fr: { retry: "Réessayer", failed: "Échec", progress: function (d, n) { return d + " sur " + n; } },
    en: { retry: "Try again", failed: "Failed", progress: function (d, n) { return d + " of " + n; } }
  });

  function dropzone(zone, o) {
    zone = _.find(zone);
    if (!zone) return null;
    o = o || {};
    var input = _.find(o.input), button = _.find(o.button);
    function give(list) {
      var files = [].slice.call(list || []);
      if (!files.length || !o.onFiles) return;
      o.onFiles(o.one ? files[0] : files);
    }
    zone.addEventListener("dragover", function (e) { e.preventDefault(); zone.classList.add("is-over"); });
    zone.addEventListener("dragleave", function () { zone.classList.remove("is-over"); });
    zone.addEventListener("drop", function (e) { e.preventDefault(); zone.classList.remove("is-over"); give(e.dataTransfer && e.dataTransfer.files); });
    if (button && input) button.addEventListener("click", function () { input.click(); });
    if (input) input.addEventListener("change", function () { give(input.files); input.value = ""; });
    return zone;
  }

  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  var running = 0, waiting = [], batch = new Map(), batchTimer = null;
  function upload(files, o) {
    o = o || {};
    var list = _.find(o.list), w = _.words(WORDS), most = o.concurrent || 3, total = o.total || null;
    function fill(bar, pct) {
      bar.setAttribute("aria-valuenow", String(pct));
      var i = bar.querySelector("i");
      if (i) i.style.width = pct + "%";
    }
    function showTotal() {
      if (!total) return;
      var loaded = 0, size = 0, done = 0, settled = 0;
      batch.forEach(function (b) { loaded += b.loaded; size += b.total; if (b.state === "done") done++; if (b.state !== "pending") settled++; });
      var el = _.find(total.el), bar = _.find(total.bar), label = _.find(total.label);
      if (el) el.hidden = false;
      if (bar) fill(bar, size ? Math.round(loaded / size * 100) : 0);
      if (label) label.textContent = (total.words || w.progress)(done, batch.size);
      if (settled === batch.size) {
        clearTimeout(batchTimer);
        batchTimer = setTimeout(function () {
          var still = false;
          batch.forEach(function (b) { if (b.state === "pending") still = true; });
          if (!still) { batch.clear(); if (el) el.hidden = true; }
        }, 2500);
      }
    }
    function next() {
      running--;
      var t = waiting.shift();
      if (t) { running++; t(); }
    }
    function schedule(task) {
      if (running < most) { running++; task(); } else waiting.push(task);
    }
    [].slice.call(files || []).forEach(function (file) {
      var bar = _.el("span", "meter"), status = _.el("span", "upload-row-status"), retry = _.el("button", "btn is-act", o.retry || w.retry);
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
      bar.setAttribute("aria-label", file.name);
      bar.append(_.el("i"));
      fill(bar, 0);
      retry.type = "button";
      retry.hidden = true;
      var row = _.el("li", "upload-row", [_.el("span", "upload-row-name", file.name), bar, status, retry]);
      if (list) list.appendChild(row);
      var where = typeof o.url === "function" ? o.url(file) : o.url, from = 0;
      function enter() { batch.set(file, { loaded: 0, total: file.size || 1, state: "pending" }); showTotal(); }
      function moved(loaded, size) {
        fill(bar, size ? Math.round(loaded / size * 100) : 100);
        var b = batch.get(file);
        if (b) { b.loaded = loaded; b.total = size || 1; showTotal(); }
      }
      function pieces() {
        var size = file.size, count = Math.max(1, Math.ceil(size / o.part)), tries = 0, turns = 0;
        function piece(k) {
          var start = k * o.part, end = Math.min(size, start + o.part), last = k === count - 1;
          var q = "part=" + k + "&last=" + (last ? 1 : 0) + (k === 0 ? "&name=" + encodeURIComponent(file.name) + "&size=" + size : "");
          return ds.api("POST", where + (where.indexOf("?") >= 0 ? "&" : "?") + q, file.slice(start, end), { retry: false,
            progress: function (loaded) { moved(start + Math.min(loaded, end - start), size); } }).then(function (result) {
            tries = 0;
            from = k + 1;
            moved(end, size);
            return last ? result : piece(k + 1);
          }, function (error) {
            var next = error.body && error.body.next;
            if (error.status === 409 && typeof next === "number" && next >= 0 && next < count && turns++ < 5) { from = next; return piece(next); }
            if ((error.code === "offline" || error.code === "restart") && tries++ < 20) return wait(3000).then(function () { return piece(k); });
            throw error;
          });
        }
        return piece(from);
      }
      function whole() {
        var data = new FormData();
        data.append(o.field || "file", file);
        return ds.api("POST", where, data, { retry: false, progress: moved });
      }
      function task() {
        (o.part ? pieces() : whole()).then(function (result) {
          fill(bar, 100);
          status.classList.remove("is-bad");
          status.textContent = "✓";
          var b = batch.get(file);
          if (b) { b.state = "done"; b.loaded = b.total; }
          showTotal();
          if (o.done) o.done(result, file);
          setTimeout(function () { row.remove(); }, 1200);
        }, function (error) {
          var b = batch.get(file);
          if (b) { b.state = "failed"; b.loaded = b.total; }
          showTotal();
          status.classList.add("is-bad");
          status.textContent = (o.fail && o.fail(error, file)) || w.failed;
          retry.hidden = false;
        }).then(next, next);
      }
      retry.addEventListener("click", function () {
        retry.hidden = true;
        status.textContent = "";
        fill(bar, 0);
        enter();
        schedule(task);
      });
      enter();
      schedule(task);
    });
  }

  ds.dropzone = dropzone;
  ds.upload = upload;
})();
