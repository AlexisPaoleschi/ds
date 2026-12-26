/* ds 13.3.0 · github.com/AlexisPaoleschi/ds · do not edit this copy, change the ds repo */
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
  var _ = window.ds._, english = _.english, h = window.ds.h;
  var LIFE = { good: 4000, info: 5000, busy: 0, bad: 0 };
  var WORDS = _.table({
    fr: { confirm: "Confirmer", clear: "Effacer la recherche",
          never: "jamais", today: "aujourd'hui", yesterday: "hier", tomorrow: "demain", on: "le ", at: " à ", now: "à l’instant",
          ago: function (x) { return "il y a " + x; }, soon: "dans un instant", in: function (x) { return "dans " + x; },
          restart: "Le serveur redémarre (mise à jour en cours).", offline: "Le serveur ne répond pas : réessaie dans un instant." },
    en: { confirm: "Confirm", clear: "Clear the search",
          never: "never", today: "today", yesterday: "yesterday", tomorrow: "tomorrow", on: "on ", at: " at ", now: "just now",
          ago: function (x) { return x + " ago"; }, soon: "in a moment", in: function (x) { return "in " + x; },
          restart: "The server is restarting (an update is on its way).", offline: "The server does not answer: try again in a moment." }
  });
  function words() { return _.words(WORDS); }
  var stack = null, live = [], said = {};
  function holder() {
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toasts";
      said.polite = document.createElement("div");
      said.polite.className = "visually-hidden";
      said.polite.setAttribute("role", "status");
      said.polite.setAttribute("aria-live", "polite");
      said.alert = document.createElement("div");
      said.alert.className = "visually-hidden";
      said.alert.setAttribute("role", "alert");
      said.alert.setAttribute("aria-live", "assertive");
      stack.append(said.polite, said.alert);
      document.body.appendChild(stack);
    }
    return stack;
  }
  function say(text, alert) {
    holder();
    var region = alert ? said.alert : said.polite;
    region.textContent = "";
    setTimeout(function () { region.textContent = text; }, 50);
  }
  function lasts(el) {
    return Math.max.apply(null, getComputedStyle(el).transitionDuration.split(",").map(function (v) {
      return (parseFloat(v) || 0) * (/ms\s*$/.test(v) ? 1 : 1000);
    }));
  }
  function toast(opts) {
    opts = opts || {};
    for (var i = 0; i < live.length; i++) if (opts.key ? live[i].key === opts.key : live[i].text === opts.text) return live[i].update(opts);
    var el = document.createElement("div"), t = { el: el, key: opts.key || null, text: opts.text, life: 0, timer: null, gone: false };
    el.innerHTML = '<span class="mark" aria-hidden="true"></span><span class="txt"></span>' +
      '<button type="button" class="act" hidden></button><button type="button" class="toast-close" aria-label="' + words().close + '"></button>';
    el.querySelector(".toast-close").appendChild(window.ds.ico("close"));
    el.querySelector(".toast-close").onclick = function () { t.close(); };
    el.addEventListener("pointerenter", function () { clearTimeout(t.timer); });
    el.addEventListener("pointerleave", function () { if (!el.contains(document.activeElement)) t.arm(); });
    el.addEventListener("focusin", function () { clearTimeout(t.timer); });
    el.addEventListener("focusout", function (e) { if (!el.contains(e.relatedTarget) && !el.matches(":hover")) t.arm(); });
    t.arm = function () {
      clearTimeout(t.timer);
      if (t.life) t.timer = setTimeout(t.close, t.life);
    };
    t.update = function (o) {
      var type = o.type || "good", act = el.querySelector(".act");
      el.className = "toast is-" + type;
      el.querySelector(".txt").textContent = o.text || "";
      if (o.text && o.text !== el._said) say(o.text, type === "bad");
      el._said = o.text;
      t.text = o.text;
      act.hidden = !o.action;
      if (o.action) {
        act.textContent = o.action.label;
        act.onclick = function () { t.close(); o.action.run(); };
      }
      t.life = o.duration != null ? o.duration : o.action ? 8000 : LIFE[type] || 0;
      t.arm();
      return t;
    };
    t.close = function () {
      if (t.gone) return;
      t.gone = true;
      clearTimeout(t.timer);
      live.splice(live.indexOf(t), 1);
      el.classList.add("is-leaving");
      setTimeout(function () { el.remove(); }, lasts(el) + 20);
    };
    holder().appendChild(el);
    live.push(t);
    while (live.length > 3) live[0].close();
    return t.update(opts);
  }
  var dialogs = 0;
  function confirm(opts) {
    opts = opts || {};
    return new Promise(function (done) {
      var veil = document.createElement("div"), field = opts.value != null, n = ++dialogs;
      veil.className = "dialog-veil";
      veil.innerHTML = '<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-t-' + n + '"><h2 class="dialog-t" id="dialog-t-' + n + '"></h2>' +
        '<p class="dialog-text" id="dialog-text-' + n + '"></p>' + (field ? '<input class="dialog-in" type="text" aria-labelledby="dialog-t-' + n + '">' +
          '<small class="field-note is-bad" id="dialog-n-' + n + '" hidden></small>' : "") +
        (opts.check ? '<label class="dialog-check"><input type="checkbox"><span></span></label>' : "") +
        '<div class="dialog-b"><button type="button" class="btn dialog-no">' + words().cancel + '</button><button type="button" class="btn dialog-ok"></button></div></div>';
      var ok = veil.querySelector(".dialog-ok"), no = veil.querySelector(".dialog-no"), input = veil.querySelector(".dialog-in"), text = veil.querySelector(".dialog-text");
      var check = veil.querySelector(".dialog-check input");
      if (check) { check.nextSibling.textContent = opts.check.label || ""; check.checked = !!opts.check.checked; }
      function said(v) { return check && v !== false ? { value: v, checked: check.checked } : v; }
      veil.querySelector(".dialog-t").textContent = opts.title || "";
      text.textContent = opts.text || "";
      text.hidden = !opts.text;
      if (opts.text) veil.firstChild.setAttribute("aria-describedby", text.id);
      ok.textContent = opts.ok || words().confirm;
      ok.classList.add(opts.danger ? "is-danger" : "is-save");
      if (input) {
        input.value = opts.value;
        input.placeholder = opts.placeholder || "";
        if (opts.inputmode) input.inputMode = opts.inputmode;
        if (opts.autocomplete) input.setAttribute("autocomplete", opts.autocomplete);
        if (opts.maxlength) input.maxLength = opts.maxlength;
      }
      var before = document.activeElement, box = veil.firstChild, stilled = [];
      var top = _.layer({ el: box, close: function () { end(false); } });
      function end(answer) {
        _.unlayer(top);
        document.removeEventListener("keydown", key, true);
        stilled.forEach(function (x) { x.inert = false; });
        veil.remove();
        _.giveBack(before);
        done(answer);
      }
      var note = veil.querySelector(".field-note");
      function answer() {
        var bad = input && opts.wrong ? opts.wrong(input.value) : "";
        if (!bad) return end(said(input ? input.value : true));
        note.textContent = bad;
        note.hidden = false;
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", note.id);
        input.focus();
      }
      if (input) input.addEventListener("input", function () { note.hidden = true; input.removeAttribute("aria-invalid"); });
      function key(e) {
        if (e.key === "Enter" && input && document.activeElement === input) { e.preventDefault(); answer(); }
      }
      ok.onclick = answer;
      no.onclick = function () { end(false); };
      _.aroundClick(veil, function (t) { return t === veil; }, function () { end(false); });
      document.addEventListener("keydown", key, true);
      [].forEach.call(document.body.children, function (x) {
        if (!x.inert && !x.classList.contains("toasts")) { x.inert = true; stilled.push(x); }
      });
      document.body.appendChild(veil);
      if (input) { input.focus(); input.select(); } else (opts.danger ? no : ok).focus();
    });
  }

  var TZ = "Europe/Paris";
  function date(t) { return t instanceof Date ? t : new Date(typeof t === "number" && t < 1e12 ? t * 1000 : t); }
  _.date = date;
  function unreadable(t) { return isNaN(date(t).getTime()); }
  var dayKey = window.ds.day.key;
  function clock(d) {
    var parts = _.intl("DateTimeFormat", "fr-FR", { timeZone: TZ, hour: "numeric", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
    var h = +parts.find(function (p) { return p.type === "hour"; }).value, m = parts.find(function (p) { return p.type === "minute"; }).value;
    return english() ? h + ":" + m : h + "h" + m;
  }
  function time(t, o) {
    if (t == null || t === "") return "";
    if (unreadable(t)) return "—";
    var text = clock(date(t));
    return o && o.pad ? text.replace(/^(\d)(?=\D)/, "0$1") : text;
  }
  function day(d, style) {
    var w = words(), k = dayKey(d), now = Date.now(), long = style === "long";
    if (k === dayKey(new Date(now))) return w.today;
    if (k === dayKey(new Date(now - 864e5))) return w.yesterday;
    if (k === dayKey(new Date(now + 864e5))) return w.tomorrow;
    var o = { timeZone: TZ, day: "numeric", month: long ? "long" : "short" };
    if (k.slice(0, 4) !== dayKey(new Date(now)).slice(0, 4)) o.year = "numeric";
    var text = _.intl("DateTimeFormat", english() ? "en-GB" : "fr-FR", o).format(d);
    return w.on + (english() ? text : text.replace(/^1 /, "1er "));
  }
  function when(t, style) {
    if (!t) return words().never;
    if (unreadable(t)) return "—";
    var d = date(t);
    return day(d, style) + words().at + clock(d);
  }
  function span(sec) {
    var m = Math.round(sec / 60);
    if (m < 60) return m + " min";
    if (m < 360) return Math.floor(m / 60) + " h" + (m % 60 ? " " + m % 60 + " min" : "");
    return null;
  }
  _.span = span;
  function ago(t, style) {
    if (!t) return words().never;
    if (unreadable(t)) return "—";
    var w = words(), s = (Date.now() - date(t)) / 1000;
    if (s < 60) return w.now;
    var x = span(s);
    return x ? w.ago(x) : when(t, style);
  }
  function soon(t, style) {
    if (!t) return words().never;
    if (unreadable(t)) return "—";
    var w = words(), s = (date(t) - Date.now()) / 1000;
    if (s < 60) return w.soon;
    var m = Math.round(s / 60);
    return m < 60 ? w.in(m + " min") : when(t, style);
  }

  var STYLES = { long: { day: "numeric", month: "long", year: "numeric" }, weekday: { weekday: "long", day: "numeric", month: "long" },
    month: { month: "long", year: "numeric" }, short: { day: "2-digit", month: "2-digit", year: "2-digit" }, day: { day: "numeric", month: "short" } };
  function dateText(t, style, o) {
    if (t == null || t === "") return "";
    var opts = Object.assign({}, typeof style === "object" ? style : STYLES[style === "row" ? "day" : style || "long"]), d;
    var year = o && o.year != null ? o.year : opts.year === false ? false : null;
    if (opts.year === false || year === false) delete opts.year;
    var bare = typeof t === "string" && /^\d{4}-\d{2}(-\d{2})?$/.test(t);
    if (bare) { d = new Date(t.length === 7 ? t + "-15T12:00:00Z" : t + "T12:00:00Z"); opts.timeZone = "UTC"; }
    else { d = date(t); opts.timeZone = TZ; }
    if (isNaN(d.getTime())) return "—";
    if (year === true && !opts.year) opts.year = "numeric";
    else if (year == null && opts.day && opts.month && !opts.year &&
      _.intl("DateTimeFormat", "en-GB", { timeZone: opts.timeZone, year: "numeric" }).format(d) !== window.ds.day.today().slice(0, 4)) opts.year = "numeric";
    var text = _.intl("DateTimeFormat", english() ? "en-GB" : "fr-FR", opts).format(d);
    return english() || opts.day !== "numeric" ? text : text.replace(/(^|\s)1 (?=\D)/, "$11er ");
  }

  function digits(o, k) {
    if (typeof o === "number") return [o, o];
    o = o || {};
    if (o.decimals != null) return [o.decimals, o.decimals];
    if (o.min != null || o.max != null) return [o.min || 0, Math.max(o.min || 0, o.max == null ? k : o.max)];
    return [k, k];
  }
  function figure(n, d) {
    return _.intl("NumberFormat", english() ? "en-GB" : "fr-FR", { minimumFractionDigits: d[0], maximumFractionDigits: d[1] })
      .format(n).replace(/[\u202f\u00a0]/g, "\u00a0");
  }
  function sign(n, o) { return n < 0 ? "−" : o && o.signed && n > 0 ? "+" : ""; }
  function number(n, o) {
    if (n == null || isNaN(n)) return "—";
    var d = digits(o, 0);
    return o && typeof o === "object" ? sign(n, o) + figure(Math.abs(n), d) : figure(n, d);
  }
  function money(n, o) {
    if (n == null || isNaN(n)) return "—";
    o = o || {};
    var cur = o.currency || "EUR";
    return sign(n, o) + figure(Math.abs(n), digits(o, 2)) + (cur === "EUR" ? "€" : "\u00a0" + cur);
  }
  function percent(r, o) {
    if (r == null || isNaN(r)) return "—";
    o = o || {};
    return sign(r, o) + figure(Math.abs(r * 100), digits(o, 0)) + (english() ? "%" : "\u00a0%");
  }

  var AFTER_LOGIN = "ds-after-login";
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function signIn(to) {
    _.write(AFTER_LOGIN, location.pathname + location.search + location.hash, true);
    location.href = to;
  }
  function failure(message, status, code, body) {
    var e = new Error(message);
    e.status = status; e.code = code || null; e.body = body == null ? null : body;
    return e;
  }
  function serverWords(d) {
    if (!d) return null;
    var x = d.detail || (d.error && d.error.message) || d.message;
    if (Array.isArray(x)) x = x.map(function (i) { return i && i.msg || ""; }).filter(Boolean).join(" ; ");
    return typeof x === "string" && x ? x : null;
  }
  function api(method, url, body, o) {
    o = o || {};
    var root = document.documentElement, name = root.getAttribute("data-api"), headers = { Accept: "application/json" };
    if (name) headers[name] = "1";
    var csrf = document.querySelector('meta[name="_csrf"]'), csrfHeader = document.querySelector('meta[name="_csrf_header"]');
    if (csrf && method !== "GET") headers[(csrfHeader && csrfHeader.content) || "X-CSRF-TOKEN"] = csrf.content;
    var raw = body != null && ((window.FormData && body instanceof FormData) || (window.Blob && body instanceof Blob) ||
      (window.URLSearchParams && body instanceof URLSearchParams));
    if (body != null && !raw) headers["Content-Type"] = "application/json";
    Object.keys(o.headers || {}).forEach(function (k) { headers[k] = o.headers[k]; });
    var data = body == null ? undefined : raw ? body : JSON.stringify(body);
    var left = method === "GET" && o.retry !== false ? 20 : 0;
    function send() {
      if (o.progress) return new Promise(function (ok, no) {
        var x = new XMLHttpRequest();
        x.open(method, url);
        Object.keys(headers).forEach(function (k) { x.setRequestHeader(k, headers[k]); });
        if (x.upload) x.upload.addEventListener("progress", function (e) { if (e.lengthComputable) o.progress(e.loaded, e.total); });
        x.onload = function () {
          var asked = new URL(url, location.href).href;
          ok({ status: x.status, ok: x.status >= 200 && x.status < 300, url: x.responseURL, redirected: !!x.responseURL && x.responseURL !== asked, text: x.responseText });
        };
        x.onerror = function () { no(new TypeError("network")); };
        x.send(data === undefined ? null : data);
      });
      return fetch(url, { method: method, credentials: "same-origin", cache: o.cache || "no-store", headers: headers, body: data, keepalive: !!o.keepalive })
        .then(function (r) { return r.text().then(function (text) { return { status: r.status, ok: r.ok, url: r.url, redirected: r.redirected, text: text }; }); });
    }
    function once() {
      return send().then(function (r) {
        var d = null, json = true;
        try { d = r.text ? JSON.parse(r.text) : null; } catch (e) { json = false; }
        if (!json && r.status >= 502 && r.status <= 504) {
          if (left > 0) { left -= 1; return wait(3000).then(once); }
          throw failure(words().restart, r.status, "restart");
        }
        if (r.status === 401 || (r.redirected && /\/(login|signin)\b/i.test(r.url))) {
          signIn(r.redirected ? r.url : root.getAttribute("data-login") || "/login");
          throw failure("session", 401, "session");
        }
        if (!r.ok) throw failure(serverWords(d) || "erreur " + r.status, r.status, d && ((d.error && d.error.code) || d.code || d.reason), d);
        return d;
      }, function () {
        if (left > 0) { left -= 1; return wait(3000).then(once); }
        throw failure(words().offline, 0, "offline");
      });
    }
    return once();
  }
  function cameBack() {
    var was = _.read(AFTER_LOGIN, true);
    _.write(AFTER_LOGIN, null, true);
    if (!was) return;
    if (was.charAt(0) === "/" && was.charAt(1) !== "/" && was.split("#")[0] !== location.pathname + location.search) { if (!location.hash) location.replace(was); return; }
    if (location.hash) return;
    var hash = was.indexOf("#") >= 0 ? was.slice(was.indexOf("#")) : "";
    if (hash && was.split("#")[0] === location.pathname + location.search) {
      history.replaceState(null, "", hash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
  }


  function compact(n) {
    if (n == null || isNaN(n)) return "";
    var a = Math.abs(n), lang = english() ? "en-GB" : "fr-FR";
    function f(x, d) { return _.intl("NumberFormat", lang, { maximumFractionDigits: d }).format(x).replace(/ /g, " "); }
    if (a < 10000) return number(n, 0);
    if (a < 100000) return f(n / 1000, 1) + "k";
    if (a < 1000000) return f(n / 1000, 0) + "k";
    return f(n / 1000000, a < 10000000 ? 1 : 0) + "M";
  }

  function fold(root) {
    (root || document).querySelectorAll("details[data-fold]").forEach(function (d) {
      var v = _.read("ds-fold:" + d.getAttribute("data-fold"));
      if (v != null) d.open = v === "1";
    });
  }
  document.addEventListener("toggle", function (e) {
    var d = e.target;
    if (!d.matches || !d.matches("details[data-fold]")) return;
    _.write("ds-fold:" + d.getAttribute("data-fold"), d.open ? "1" : "0");
  }, true);

  function foldCard(card, key, o) {
    card = _.find(card);
    if (!card) return null;
    if (card._dsFold) return card._dsFold;
    var head = [].filter.call(card.children, function (c) { return c.classList.contains("ct"); })[0];
    if (!head) return null;
    o = o || {};
    var kept = _.read("ds-fold:" + key), on = kept == null ? o.open !== false : kept === "1";
    head.classList.add("fold");
    head.setAttribute("role", "button");
    head.setAttribute("tabindex", "0");
    function set(v, keep) {
      on = v;
      card.classList.toggle("is-folded", !v);
      head.setAttribute("aria-expanded", v ? "true" : "false");
      if (keep) _.write("ds-fold:" + key, v ? "1" : "0");
    }
    function own(e) { var x = e.target.closest && e.target.closest(INTERACTIVE); return (!x || x === head) && !(e.target.closest && e.target.closest(".ct-tools")); }
    head.addEventListener("click", function (e) { if (own(e)) set(!on, true); });
    head.addEventListener("keydown", function (e) {
      if (e.target === head && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); set(!on, true); }
    });
    set(on, false);
    card._dsFold = { open: function () { set(true, true); }, close: function () { set(false, true); }, toggle: function () { set(!on, true); },
      isOpen: function () { return on; } };
    return card._dsFold;
  }

  var least = null;
  function floor() {
    if (least == null) least = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--type-smallcaps-size")) || 11;
    return least;
  }
  function over(dd) {
    var r = document.createRange(), stop = dd.querySelector(":scope > .tile-delta");
    r.setStart(dd, 0);
    if (stop) r.setEndBefore(stop); else r.setEnd(dd, dd.childNodes.length);
    return r.getBoundingClientRect().right - dd.getBoundingClientRect().right > 0.01;
  }
  function shrinkFigure(dd) {
    var size = parseFloat(getComputedStyle(dd).fontSize), least = floor(), steps = Math.ceil(size - least);
    var at = function (k) { return Math.max(least, size - k); };
    var fits = function (k) { dd.style.fontSize = at(k) + "px"; return !over(dd); };
    if (steps < 1 || !fits(steps)) { dd.style.fontSize = least + "px"; dd.style.whiteSpace = "normal"; dd.style.overflowWrap = "anywhere"; return; }
    var lo = 1, hi = steps;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (fits(mid)) hi = mid; else lo = mid + 1; }
    dd.style.fontSize = at(lo) + "px";
  }
  var shrunk = new WeakMap();
  var reshrink = window.ResizeObserver ? new ResizeObserver(function (entries) {
    entries.forEach(function (e) {
      var w = Math.round(e.contentRect.width);
      if (shrunk.get(e.target) === w) return;
      shrunk.set(e.target, w);
      if (w) fitFigures(e.target);
    });
  }) : null;
  function fitFigures(holder) {
    holder = _.find(holder);
    if (!holder) return;
    if (reshrink && !shrunk.has(holder)) { shrunk.set(holder, -1); reshrink.observe(holder); }
    if (!holder.getClientRects().length) return;
    var list = holder.querySelectorAll(".tile dd");
    list.forEach(function (dd) { dd.style.fontSize = dd.style.whiteSpace = dd.style.overflowWrap = ""; });
    [].filter.call(list, function (dd) { return dd.clientWidth && over(dd); }).forEach(shrinkFigure);
  }
  function shrinking(changes) {
    var found = new Set();
    changes.forEach(function (m) {
      var at = m.target.nodeType === 1 ? m.target : m.target.parentElement, holder = at && at.closest && at.closest(".tiles");
      if (holder) found.add(holder);
      [].forEach.call(m.addedNodes, function (n) {
        if (n.nodeType !== 1) return;
        if (n.matches(".tiles")) found.add(n);
        n.querySelectorAll(".tiles").forEach(function (x) { found.add(x); });
      });
    });
    return found;
  }
  function fitAllFigures() { document.querySelectorAll(".tiles").forEach(fitFigures); }

  var INTERACTIVE = 'a, button, input, textarea, select, label, summary, details, [role="button"]';
  function rowHref(e) {
    var row = e.target.closest && e.target.closest("tr.is-link, .tile.is-link, [data-row-link]");
    if (!row || e.target.closest(INTERACTIVE)) return null;
    var sel = window.getSelection && window.getSelection();
    if (sel && !sel.isCollapsed) return null;
    var link = row.querySelector("a.row-link"), button = link ? null : row.querySelector("button.row-link");
    return { link: link, button: button, href: row.getAttribute("data-href") || (link && link.href) };
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.altKey || e.shiftKey) return;
    var r = rowHref(e);
    if (r && r.button) { r.button.click(); return; }
    if (!r || !r.href) return;
    if (e.metaKey || e.ctrlKey) { window.open(r.href, "_blank", "noopener"); return; }
    if (r.link) r.link.click(); else location.href = r.href;
  });
  document.addEventListener("click", function (e) {
    var x = e.target.closest && e.target.closest(".search-field > .search-clear");
    var field = x && x.parentNode.querySelector("input");
    if (!field) return;
    e.preventDefault();
    field.value = "";
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.focus();
  });
  function crossOf(input) {
    var field = input.parentNode, typing = document.activeElement === input;
    if (!field || input.type !== "search") return;
    if (!field.classList.contains("search-field")) {
      field = h("span", { class: "search-field" });
      input.parentNode.insertBefore(field, input);
      field.appendChild(input);
      if (typing) input.focus();
    }
    if (field.querySelector(":scope > .search-clear")) return;
    if (!input.hasAttribute("placeholder")) input.setAttribute("placeholder", " ");
    var x = h("button", { type: "button", class: "search-clear", "aria-label": words().clear }, [window.ds.ico("close")]);
    field.insertBefore(x, field.querySelector(":scope > .search-info") || input.nextSibling);
  }
  function crosses(root) {
    if (root.nodeType !== 1) return;
    if (root.matches('input[type="search"]')) crossOf(root);
    root.querySelectorAll('input[type="search"]').forEach(crossOf);
  }
  function searchHelp(info, on) {
    var help = info && info.parentNode.querySelector(".search-help");
    if (!help) return;
    help.classList.toggle("is-open", on);
    info.setAttribute("aria-expanded", on ? "true" : "false");
  }
  document.addEventListener("click", function (e) {
    var info = e.target.closest && e.target.closest(".search-field > .search-info");
    if (info) { searchHelp(info, !info.parentNode.querySelector(".search-help.is-open")); return; }
    if (e.target.closest && e.target.closest(".search-help")) return;
    [].forEach.call(document.querySelectorAll(".search-field > .search-help.is-open"), function (h) { searchHelp(h.parentNode.querySelector(".search-info"), false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    [].forEach.call(document.querySelectorAll(".search-field > .search-help.is-open"), function (h) { searchHelp(h.parentNode.querySelector(".search-info"), false); });
  });
  document.addEventListener("click", function (e) {
    var more = e.target.closest && e.target.closest(".side .frow > .filter-more");
    if (!more) return;
    var sub = more.parentNode.nextElementSibling, open = more.getAttribute("aria-expanded") !== "true";
    more.setAttribute("aria-expanded", String(open));
    if (sub && sub.classList.contains("fsub")) sub.hidden = !open;
  });
  document.addEventListener("click", function (e) {
    var tab = e.button === 0 && e.target.closest && e.target.closest('.tabs.is-bar [aria-selected="true"]');
    if (!tab || (window.scrollY || document.documentElement.scrollTop) <= 0) return;
    window.scrollTo({ top: 0, behavior: _.reduced() ? "auto" : "smooth" });
  }, true);
  document.addEventListener("auxclick", function (e) {
    if (e.button !== 1) return;
    var r = rowHref(e);
    if (r && r.href) { e.preventDefault(); window.open(r.href, "_blank", "noopener"); }
  });

  function parseRoute() {
    var raw = decodeURIComponent(location.hash.replace(/^#/, "")), q = raw.indexOf("?"), query = {};
    (q >= 0 ? raw.slice(q + 1) : "").split("&").forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf("=");
      query[i < 0 ? pair : pair.slice(0, i)] = i < 0 ? "" : pair.slice(i + 1);
    });
    return { parts: (q >= 0 ? raw.slice(0, q) : raw).split("/").filter(Boolean), query: query };
  }
  function route(onRoute) {
    window.addEventListener("hashchange", function () { onRoute(parseRoute()); });
    onRoute(parseRoute());
  }
  route.go = function (parts, query, o) {
    var q = Object.keys(query || {}).filter(function (k) { return query[k] != null && query[k] !== ""; })
      .map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(query[k]); }).join("&");
    var hash = "#" + (parts || []).map(encodeURIComponent).join("/") + (q ? "?" + q : "");
    if (hash === location.hash) return;
    if (o && o.push) { location.hash = hash; return; }
    history.replaceState(null, "", hash === "#" ? location.pathname + location.search : hash);
  };
  route.read = parseRoute;
  function seek(anchor, o) {
    var el = null;
    if (anchor && anchor.nodeType) el = anchor;
    else try { el = document.querySelector('[data-anchor="' + (window.CSS && CSS.escape ? CSS.escape(anchor) : anchor) + '"]'); } catch (e) {}
    if (!el) return false;
    for (var d = el.parentElement; d; d = d.parentElement) {
      if (d.tagName === "DETAILS") d.open = true;
      else if (d._dsFold && !d._dsFold.isOpen()) d._dsFold.open();
    }
    var still = _.reduced();
    el.scrollIntoView({ block: (o && o.block) || "start", behavior: still ? "auto" : "smooth" });
    el.classList.remove("is-lit");
    void el.offsetWidth;
    el.classList.add("is-lit");
    setTimeout(function () { el.classList.remove("is-lit"); }, 2600);
    return true;
  }

  document.addEventListener("submit", function (e) {
    var form = e.target, message = form.getAttribute && form.getAttribute("data-confirm");
    if (message && form.getAttribute("data-confirmed") !== "true") {
      e.preventDefault();
      var by = e.submitter, parts = /^([\s\S]*?\?)\s+([\s\S]+)$/.exec(message);
      confirm({ title: parts ? parts[1] : message, text: parts ? parts[2] : "", ok: form.getAttribute("data-confirm-ok") || undefined, danger: true })
        .then(function (yes) {
          if (!yes) return;
          form.setAttribute("data-confirmed", "true");
          if (form.requestSubmit) form.requestSubmit(by); else form.submit();
        });
      return;
    }
    if (e.defaultPrevented) return;
    var button = e.submitter || form.querySelector('button[type="submit"], button:not([type])');
    if (button) { button.classList.add("is-busy"); button.disabled = true; }
  });
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    document.querySelectorAll(".btn.is-busy").forEach(function (b) { b.classList.remove("is-busy"); b.disabled = false; });
    document.querySelectorAll("form[data-confirmed]").forEach(function (f) { f.removeAttribute("data-confirmed"); });
  });

  function arrivals() {
    document.querySelectorAll("template[data-toast]").forEach(function (m) {
      var form = m.getAttribute("data-action-form") ? document.getElementById(m.getAttribute("data-action-form")) : null;
      toast({ type: m.getAttribute("data-type") || "good", text: m.getAttribute("data-text") || "",
              action: form ? { label: m.getAttribute("data-action-label"), run: function () { form.requestSubmit ? form.requestSubmit() : form.submit(); } } : undefined });
      m.remove();
    });
  }
  function onReady(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  onReady(function () {
    holder();
    fold(); arrivals(); cameBack(); fitAllFigures();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAllFigures);
    crosses(document.body);
    new MutationObserver(function (changes) {
      shrinking(changes).forEach(fitFigures);
      changes.forEach(function (m) { m.addedNodes.forEach(crosses); });
    }).observe(document.body, { childList: true, subtree: true });
  });

  window.ds = window.ds || {};
  window.ds.toast = toast;
  window.ds.confirm = confirm;
  window.ds.when = when;
  window.ds.ago = ago;
  window.ds.soon = soon;
  window.ds.date = dateText;
  window.ds.number = number;
  window.ds.money = money;
  window.ds.percent = percent;
  window.ds.time = time;
  window.ds.api = api;
  window.ds.compact = compact;
  window.ds.fold = fold;
  window.ds.foldCard = foldCard;
  window.ds.fitFigures = fitFigures;
  window.ds.route = route;
  window.ds.seek = seek;
})();
(function () {
  "use strict";
  var ds = window.ds, _ = ds._, english = _.english;

  function fold(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function matches(text, query, o) {
    var hay = fold(text), start = !!(o && o.start);
    return fold(query).split(/\s+/).filter(Boolean).every(function (w) {
      for (var i = hay.indexOf(w); i >= 0; i = hay.indexOf(w, i + 1)) {
        if (!start || !i || !/[\p{L}\p{N}]/u.test(hay.charAt(i - 1))) return true;
      }
      return false;
    });
  }
  function compare(a, b) {
    return _.intl("Collator", english() ? "en" : "fr", { sensitivity: "base", numeric: true }).compare(String(a == null ? "" : a), String(b == null ? "" : b));
  }
  function slug(t) { return fold(t).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  ds.text = { fold: fold, matches: matches, compare: compare, slug: slug };

  function plural(n, one, many) { var single = english() ? Math.abs(n) === 1 : Math.abs(n) < 2; return single ? one : many || one + "s"; }
  function count(n, one, many) { return ds.number(n) + " " + plural(n, one, many); }
  function list(items, o) {
    items = (items || []).filter(function (x) { return x != null && x !== ""; }).map(String);
    if (items.length < 2) return items[0] || "";
    if (Intl.ListFormat) return _.intl("ListFormat", english() ? "en" : "fr", { type: o && o.or ? "disjunction" : "conjunction" }).format(items);
    var last = items.pop();
    return items.join(", ") + (o && o.or ? (english() ? " or " : " ou ") : (english() ? " and " : " et ")) + last;
  }
  function duration(days) {
    var en = english();
    if (days < 1) return en ? "less than a day" : "moins d'un jour";
    if (days < 31) return days + " " + plural(days, en ? "day" : "jour");
    var mo = Math.round(days / 30.44);
    if (mo < 12) return mo + " " + (en ? plural(mo, "month") : "mois");
    var y = Math.floor(mo / 12), r = mo % 12;
    if (en) return y + " " + plural(y, "year") + (r ? " and " + r + " " + plural(r, "month") : "");
    return y + " " + plural(y, "an") + (r ? " et " + r + " mois" : "");
  }
  function every(sec) {
    var m = Math.round(sec / 60), en = english();
    if (m >= 1440 && m % 1440 === 0) return m === 1440 ? (en ? "every day" : "tous les jours") : (en ? "every " + m / 1440 + " days" : "tous les " + m / 1440 + " jours");
    if (m >= 60 && m % 60 === 0) return m === 60 ? (en ? "every hour" : "toutes les heures") : (en ? "every " + m / 60 + " h" : "toutes les " + m / 60 + " h");
    if (m === 1) return en ? "every minute" : "toutes les minutes";
    return (en ? "every " : "toutes les ") + m + " min";
  }
  function since(t) {
    if (!t) return null;
    var s = (Date.now() - _.date(t)) / 1000;
    if (isNaN(s)) return null;
    if (s < 60) return "";
    return _.span(s);
  }
  ds.plural = plural; ds.count = count; ds.list = list; ds.duration = duration; ds.every = every; ds.since = since;

  var dateText = ds.date;
  function relative(k) {
    var n = ds.day.diff(ds.day.today(), k), en = english();
    if (n === 0) return en ? "today" : "aujourd’hui";
    if (n === 1) return en ? "tomorrow" : "demain";
    if (n === -1) return en ? "yesterday" : "hier";
    var far = Math.abs(n) > 60, span = far ? duration(Math.abs(n)) : null;
    if (n > 1) return far ? (en ? "in " : "dans ") + span : en ? "in " + n + " days" : "dans " + n + " jours";
    return far ? (en ? span + " ago" : "il y a " + span) : en ? -n + " days ago" : "il y a " + -n + " jours";
  }
  function heading(k) {
    var now = ds.day.today(), en = english();
    if (k === now) return en ? "Today" : "Aujourd’hui";
    if (k === ds.day.add(now, -1)) return en ? "Yesterday" : "Hier";
    var text = dateText(k, { weekday: "long", day: "numeric", month: "long" });
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  ds.date = function (t, style, o) {
    if ((style === "relative" || style === "heading") && t) {
      var k = typeof t === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : ds.day.key(_.date(t));
      return style === "relative" ? relative(k) : heading(k);
    }
    return dateText(t, style, o);
  };

  ds.store = {
    get: function (key, fallback, o) {
      var raw = _.read(key, o && o.session);
      if (raw == null) return fallback === undefined ? null : fallback;
      try { return JSON.parse(raw); } catch (e) { return fallback === undefined ? null : fallback; }
    },
    set: function (key, value, o) { _.write(key, value == null ? null : JSON.stringify(value), o && o.session); }
  };

  function poll(fn, o) {
    o = o || {};
    var every = o.every || 60000, last = 0, busy = false, stopped = false, timer;
    function over() { return o.until != null && (typeof o.until === "function" ? o.until() : Date.now() >= o.until); }
    function run() {
      if (stopped || busy) return;
      if (over()) { stop(); return; }
      if (document.hidden) return;
      busy = true; last = Date.now();
      Promise.resolve().then(fn).catch(function () {}).then(function () { busy = false; if (over()) stop(); });
    }
    function seen() { if (!document.hidden && Date.now() - last >= every) run(); }
    function stop() {
      if (stopped) return;
      stopped = true; clearInterval(timer);
      document.removeEventListener("visibilitychange", seen);
      if (o.onEnd) o.onEnd();
    }
    timer = setInterval(run, every);
    document.addEventListener("visibilitychange", seen);
    if (o.now) run();
    return { stop: stop, now: run };
  }
  function onSeen(fn, o) {
    var away = document.hidden ? Date.now() : null, after = (o && o.after) || 0;
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { away = Date.now(); return; }
      if (away != null && Date.now() - away >= after) fn();
      away = null;
    });
  }
  ds.poll = poll; ds.onSeen = onSeen;

  var BOOT = _.table({ fr: { retry: "Réessayer" }, en: { retry: "Try again" } });
  function boot() { return document.querySelector(".boot"); }
  function bootPart(cls) { var b = boot(); return b && b.querySelector("." + cls); }
  ds.boot = {
    say: function (title, text) {
      var t = bootPart("boot-title"), s = bootPart("boot-text");
      if (t && title != null) t.textContent = title;
      if (s && text != null) s.textContent = text;
    },
    shown: function () { var b = boot(); return !!b && !b.hidden && !b.classList.contains("is-gone"); },
    done: function (o) {
      var b = boot();
      if (!b || b.hidden || b.classList.contains("is-gone")) return Promise.resolve();
      o = o || {};
      return _.screenImages(o.images, o.wait).then(function () {
        if (b.hidden || b.classList.contains("is-gone") || b.classList.contains("is-failed")) return;
        b.classList.add("is-gone");
        var wait = parseFloat(getComputedStyle(b).transitionDuration) || 0;
        setTimeout(function () { b.hidden = true; }, _.reduced() ? 0 : wait * (/ms/.test(getComputedStyle(b).transitionDuration) ? 1 : 1000));
      });
    },
    fail: function (title, why, retry) {
      var b = boot();
      if (!b) return;
      b.hidden = false; b.classList.remove("is-gone"); b.classList.add("is-failed");
      ds.boot.say(title, why || "");
      if (!b.querySelector(".boot-retry")) {
        var btn = ds.h("button", { class: "btn is-act boot-retry", type: "button", text: _.words(BOOT).retry,
          onclick: function () { if (typeof retry === "function") retry(); else location.reload(); } });
        var s = bootPart("boot-text");
        if (s) s.after(btn); else b.firstElementChild ? b.firstElementChild.append(btn) : b.append(btn);
      }
    }
  };

  function ext(url, text, o) {
    var ok = typeof url === "string" && /^https:\/\/[^\s"'<>]+$/.test(url);
    return ok ? ds.h("a", { href: url, target: "_blank", rel: "noopener", class: o && o.cls, text: text })
              : ds.h("span", { class: o && o.cls, text: text });
  }
  function deltaText(n, o) {
    o = o || {};
    if (n == null || isNaN(n)) return "—";
    var f = { decimals: o.decimals, min: o.min, max: o.max == null && o.decimals == null && o.min == null ? (o.format === "money" ? undefined : 3) : o.max, signed: true };
    var text = o.format === "money" ? ds.money(n, f) : o.format === "percent" ? ds.percent(n, f) : ds.number(n, f);
    return text + (o.unit || "");
  }
  function deltaTone(n, o) { return !n || isNaN(n) ? "" : (n > 0) !== !!(o && o.invert) ? " is-good" : " is-bad"; }
  function delta(n, o) { return ds.h("span", { class: "delta" + deltaTone(n, o), text: deltaText(n, o) }); }
  delta.html = function (n, o) { return '<span class="delta' + deltaTone(n, o) + '">' + ds.esc(deltaText(n, o)) + "</span>"; };
  delta.text = deltaText;
  ds.ext = ext; ds.delta = delta;
})();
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
      nav.append(h("button", { type: "button", role: "tab", "aria-selected": on ? "true" : "false", tabindex: on ? null : "-1", "data-v": String(x[0]),
        class: ends.indexOf(String(x[0])) >= 0 ? "is-end" : null, style: x[2] && x[3] ? "--tab-ico:" + _.tone(x[3]) : null,
        title: o.bar ? name : null, "aria-label": o.bar ? name : null, onclick: function () { if (!on) pick(x[0]); } },
        o.bar || (o.sub && x[2]) ? [x[2] ? ds.ico(x[2]) : null, h("span", { class: "tab-label", text: x[1] }), dot] : [x[2] ? ds.ico(x[2]) : null, x[1], dot]));
    });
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

  ds.tile = tile; ds.tiles = tiles; ds.card = card; ds.tabs = tabs; ds.meter = meter; ds.legend = legend; ds.median = median; ds.seeAll = seeAll; ds.cut = cut;
})();
(function () {
  "use strict";
  var ds = window.ds, _ = ds._;
  var INTERACTIVE = 'a, button, input, textarea, select, label, summary, details, [role="button"], [role="switch"]';
  var WORDS = _.table({
    fr: { show: "Afficher", hide: "Masquer", saved: "Enregistré.", error: "Pas enregistré : réessaie en quittant le champ.",
          less: "Moins", more: "Plus", of: function (n) { return "sur " + ds.number(n); } },
    en: { show: "Show", hide: "Hide", saved: "Saved.", error: "Not saved: try again by leaving the field.",
          less: "Less", more: "More", of: function (n) { return "of " + ds.number(n); } }
  });

  function rows(holder, o) {
    holder = _.find(holder);
    if (!holder || holder._dsRows) return holder;
    o = o || {};
    var sel = o.row || "tr.is-link, li.is-link";
    holder._dsRows = true;
    holder.addEventListener("click", function (e) {
      var row = e.target.closest && e.target.closest(sel);
      if (!row || !holder.contains(row)) return;
      var x = e.target.closest(INTERACTIVE);
      if (x && x !== row && row.contains(x)) return;
      if (o.open) o.open(row, e);
    });
    holder.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var row = e.target;
      if (!row.matches || !row.matches(sel)) return;
      e.preventDefault();
      if (o.open) o.open(row, e);
    });
    return holder;
  }

  var ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%&*";
  function strong(n) {
    var v = new Uint32Array(n || 16), out = "";
    window.crypto.getRandomValues(v);
    for (var i = 0; i < v.length; i++) out += ALPHABET[v[i] % ALPHABET.length];
    return out;
  }
  function password(input, o) {
    input = _.find(input);
    if (!input) return null;
    o = o || {};
    var toggle = _.find(o.toggle), generate = _.find(o.generate), w = _.words(WORDS);
    function word(b, shown) { return shown ? (b.getAttribute("data-str-hide") || w.hide) : (b.getAttribute("data-str-show") || w.show); }
    function show(on) {
      input.type = on ? "text" : "password";
      if (toggle) { toggle.textContent = word(toggle, on); toggle.setAttribute("aria-pressed", on ? "true" : "false"); }
    }
    if (toggle) toggle.addEventListener("click", function () { show(input.type !== "text"); });
    if (generate) generate.addEventListener("click", function () {
      input.value = strong(o.length || 16);
      show(true);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    });
    return { show: show, generate: function () { input.value = strong(o.length || 16); show(true); return input.value; } };
  }
  password.strong = strong;

  function autosave(field, o) {
    field = _.find(field);
    if (!field) return null;
    o = o || {};
    var note = _.find(o.note), w = _.words(WORDS), said = o.said || {}, idle = said.idle || (note ? note.textContent : "");
    var last = field.value, pending = null, pendingValue, timer = 0, wait = o.pause == null ? 2000 : o.pause, back = null;
    function calm() { if (note) { note.textContent = idle; note.classList.remove("is-bad"); } }
    function save(quiet, away) {
      clearTimeout(timer);
      quiet = quiet === true;
      if (field.value === last || !o.save) return Promise.resolve(null);
      var value = field.value;
      if (pending && pendingValue === value) return pending;
      var sent;
      try { sent = away ? o.save(value, { keepalive: true }) : o.save(value); } catch (e) { sent = Promise.reject(e); }
      if (sent === false) return Promise.resolve(null);
      pendingValue = value;
      var p = pending = Promise.resolve(sent).then(function (kept) {
        back = kept != null && kept !== value ? { sent: value, kept: kept } : null;
        last = value;
        restore();
        calm();
        if (!quiet) ds.toast({ type: "good", text: said.saved || w.saved });
        return kept != null ? kept : value;
      }, function () {
        if (note) { note.textContent = said.error || w.error; note.classList.add("is-bad"); }
        return null;
      }).then(function (v) { if (pending === p) pending = null; return v; });
      return p;
    }
    function restore() {
      if (back && field.value === back.sent && document.activeElement !== field) { field.value = last = back.kept; back = null; }
    }
    function left() { restore(); save(); }
    function typed() {
      calm();
      clearTimeout(timer);
      if (wait > 0) timer = setTimeout(function () { save(true); }, wait);
    }
    function away(e) { if (field.isConnected && (e.type === "pagehide" || document.visibilityState === "hidden")) save(true, true); }
    field.addEventListener("blur", left);
    field.addEventListener("input", typed);
    document.addEventListener("visibilitychange", away);
    window.addEventListener("pagehide", away);
    return { save: function () { return save(); }, reset: function (value) { clearTimeout(timer); field.value = value; last = value; back = null; calm(); },
      stop: function () {
        clearTimeout(timer);
        field.removeEventListener("blur", left); field.removeEventListener("input", typed);
        document.removeEventListener("visibilitychange", away); window.removeEventListener("pagehide", away);
      } };
  }

  function stepper(holder, o) {
    holder = _.find(holder);
    o = o || {};
    var w = _.words(WORDS), h = ds.h, min = o.min == null ? 0 : Math.ceil(o.min), max = o.max == null ? Infinity : Math.floor(o.max);
    var n = Math.min(max, Math.max(min, o.value == null ? min : Math.floor(o.value)));
    var less = h("button", { class: "btn is-icon", type: "button", "aria-label": o.less || w.less, title: o.less || w.less }, [ds.ico("minus")]);
    var more = h("button", { class: "btn is-icon", type: "button", "aria-label": o.more || w.more, title: o.more || w.more }, [ds.ico("plus")]);
    var figure = h("span", { class: "stepper-n" }), of = o.of && max !== Infinity ? h("span", { class: "stepper-of", text: w.of(max) }) : null;
    var value = h("output", { class: "stepper-value", "aria-live": "polite" }, [figure, of]);
    var box = h("span", { class: "stepper", role: "group", "aria-label": o.label || null }, [less, value, more]);
    function show() {
      figure.textContent = ds.number(n);
      less.disabled = n <= min;
      more.disabled = n >= max;
    }
    function move(to) {
      to = Math.min(max, Math.max(min, to));
      if (to === n) return;
      n = to;
      show();
      if (o.onChange) o.onChange(n);
    }
    less.addEventListener("click", function () { move(n - 1); });
    more.addEventListener("click", function () { move(n + 1); });
    box.addEventListener("keydown", function (e) {
      var to = { ArrowUp: n + 1, ArrowRight: n + 1, ArrowDown: n - 1, ArrowLeft: n - 1, Home: min, End: max }[e.key];
      if (to == null || to === Infinity) return;
      e.preventDefault();
      move(to);
      if (document.activeElement && document.activeElement.disabled) (less.disabled ? more : less).focus();
    });
    show();
    if (holder) { holder.textContent = ""; holder.appendChild(box); }
    return { el: box, get: function () { return n; }, set: function (to) { n = Math.min(max, Math.max(min, Math.floor(to))); show(); } };
  }

  var CARET = "input:not([type]), input[type=text], input[type=search], input[type=url], input[type=tel], textarea";
  var pressedOn = null;
  document.addEventListener("pointerdown", function (e) { pressedOn = e.target; }, true);
  document.addEventListener("pointerup", function () { setTimeout(function () { pressedOn = null; }, 0); }, true);
  document.addEventListener("focusin", function (e) {
    var f = e.target;
    if (!f.matches || !f.matches(CARET) || !f.value) return;
    var by = pressedOn;
    if (by && (f.contains(by) || [].some.call(f.labels || [], function (l) { return l.contains(by); }))) return;
    requestAnimationFrame(function () {
      if (document.activeElement !== f || f.selectionStart !== 0 || f.selectionEnd !== 0) return;
      try { f.setSelectionRange(f.value.length, f.value.length); } catch (x) {  }
    });
  }, true);

  document.addEventListener("keydown", function (e) {
    var f = e.target;
    if (e.key !== "Tab" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    if (!f.matches || !f.matches("[data-fill]") || f.value !== "" || f.readOnly || f.disabled) return;
    var ph = (f.getAttribute("placeholder") || "").trim();
    if (!ph) return;
    f.value = ph;
    if (f.value === "") return;
    e.preventDefault();
    try { f.setSelectionRange(f.value.length, f.value.length); } catch (x) {  }
    f.dispatchEvent(new Event("input", { bubbles: true }));
  });

  ds.rows = rows; ds.password = password; ds.autosave = autosave; ds.stepper = stepper;
})();
(function () {
  "use strict";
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
      if (at < 0 && radios.length) { radios[0].checked = true; at = 0; }
      panels.forEach(function (p, i) { p.hidden = i !== at; });
    }
    radios.forEach(function (r) { r.addEventListener("change", show); });
    show();
    return holder;
  }

  function wire() {
    document.querySelectorAll(".choice-panels").forEach(function (h) { window.ds.choicePanels(h); });
  }

  window.ds.choicePanels = choicePanels;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
(function () {
  "use strict";
  var ds = window.ds, _ = ds._;
  if (ds.validate) return;
  var WORDS = _.table({
    fr: { missing: "Ce champ est à remplir.", email: "Saisis une adresse e-mail valide.", tick: "Coche cette case pour continuer.",
          choose: "Choisis une option.", number: "Saisis un nombre.", whole: "Saisis un nombre entier.",
          between: function (a, b) { return "Entre " + a + " et " + b + "."; }, least: function (a) { return "Au moins " + a + "."; },
          most: function (a) { return "Au plus " + a + "."; }, phone: "Saisis un numéro de 6 à 15 chiffres.",
          format: "Ce n’est pas la forme attendue." },
    en: { missing: "Please fill in this field.", email: "Please enter a valid email address.", tick: "Please tick this box to continue.",
          choose: "Please choose an option.", number: "Please enter a number.", whole: "Please enter a whole number.",
          between: function (a, b) { return "Between " + a + " and " + b + "."; }, least: function (a) { return "At least " + a + "."; },
          most: function (a) { return "At most " + a + "."; }, phone: "Please enter a number of 6 to 15 digits.",
          format: "Please match the expected format." }
  });
  var SPACES = /[\s\u00a0\u202f]/g;

  function parseNumber(text) {
    if (typeof text === "number") return isFinite(text) ? text : NaN;
    var t = String(text == null ? "" : text).replace(SPACES, "").replace(/\u2212/g, "-");
    if (t === "") return null;
    var marks = t.replace(/[^.,]/g, ""), last = Math.max(t.lastIndexOf(","), t.lastIndexOf("."));
    if (/,/.test(marks) && /\./.test(marks)) {
      t = t.slice(0, last).replace(/[.,]/g, "") + "." + t.slice(last + 1);
    } else if (marks.length > 1) {
      if (!/^-?\d{1,3}([.,]\d{3})+$/.test(t)) return NaN;
      t = t.replace(/[.,]/g, "");
    } else {
      t = t.replace(",", ".");
    }
    return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
  }

  function figureKind(f) {
    if (!f || f.tagName !== "INPUT") return null;
    if (f.type === "tel") return "tel";
    if (f.type !== "text" && f.type !== "search") return null;
    var m = f.getAttribute("inputmode");
    return m === "numeric" || m === "decimal" ? m : null;
  }
  function bound(f, name) { var v = f.getAttribute(name); return v == null || v === "" ? null : parseNumber(v); }
  function signed(f) { return f.hasAttribute("data-signed") || bound(f, "min") < 0; }
  function keep(f, kind, v) {
    if (kind === "tel") v = v.replace(/[^\d\s\u00a0\u202f().\/+-]/g, "").replace(/(?!^)\+/g, "");
    else {
      v = v.replace(/\u2212/g, "-").replace(kind === "numeric" ? /[^\d-]/g : /[^\d.,\s\u00a0\u202f-]/g, "");
      v = signed(f) ? v.replace(/(?!^)-/g, "") : v.replace(/-/g, "");
    }
    return v.slice(0, f.maxLength > 0 ? f.maxLength : kind === "tel" ? 24 : 15);
  }
  document.addEventListener("input", function (e) {
    var f = e.target, kind = figureKind(f);
    if (!kind) return;
    var v = f.value, kept = keep(f, kind, v);
    if (kept === v) return;
    var at = f.selectionStart == null ? kept.length : Math.min(kept.length, keep(f, kind, v.slice(0, f.selectionStart)).length);
    f.value = kept;
    try { f.setSelectionRange(at, at); } catch (err) {}
  }, true);

  function figureWrong(f, w) {
    var kind = figureKind(f), v = f.value;
    if (f.type === "number" && f.validity && (f.validity.badInput || f.validity.rangeUnderflow || f.validity.rangeOverflow || f.validity.stepMismatch)) kind = "number";
    if (!kind || v.trim() === "" && !(f.validity && f.validity.badInput)) return "";
    if (kind === "tel") {
      var digits = (v.match(/\d/g) || []).length;
      return digits < 6 || digits > 15 ? w.phone : "";
    }
    var n = kind === "number" ? (f.validity.badInput ? NaN : Number(v)) : parseNumber(v), min = bound(f, "min"), max = bound(f, "max");
    var say = function (x) { return ds.number ? ds.number(x) : String(x); };
    if (n == null || isNaN(n)) return w.number;
    if ((kind === "numeric" || kind === "number" && f.validity.stepMismatch) && n % 1) return w.whole;
    if (min != null && max != null && (n < min || n > max)) return w.between(say(min), say(max));
    if (min != null && n < min) return w.least(say(min));
    if (max != null && n > max) return w.most(say(max));
    return "";
  }
  var FIELDS = "input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea";
  var count = 0;

  function validate(form, o) {
    form = _.find(form);
    if (!form) return null;
    if (form._dsValidate) return form._dsValidate;
    o = o || {};
    form.noValidate = true;

    function said(field) {
      var w = Object.assign({}, _.words(WORDS), o.words || {});
      var v = field.validity, set = choices(field);
      if (field.dataset.error) return field.dataset.error;
      if (set && set.dataset.error) return set.dataset.error;
      if (v.valueMissing) return field.type === "checkbox" ? w.tick : field.type === "radio" || field.tagName === "SELECT" ? w.choose : w.missing;
      if (v.typeMismatch && field.type === "email") return w.email;
      var figure = figureWrong(field, w);
      if (figure) return figure;
      if (v.patternMismatch || v.tooShort || v.tooLong) return field.title || w.format;
      return field.validationMessage || w.missing;
    }
    function choices(field) { return field.type === "radio" ? field.closest(".choices") : null; }
    function together(field) {
      return field.type === "radio" && field.name
        ? fields().filter(function (f) { return f.type === "radio" && f.name === field.name; }) : [field];
    }
    function line(field) {
      if (field._dsLine) return field._dsLine;
      var set = choices(field);
      if (set && set._dsLine) return (field._dsLine = set._dsLine);
      var box = !set && field.closest(".check"), group = !box && field.closest(".field-group");
      var note = group ? group.querySelector(":scope > .field-note") : null;
      if (!note) {
        note = _.el("p", "field-note");
        note.setAttribute("data-validate", "");
        if (group) group.append(note); else (set || box || field).after(note);
      }
      if (!note.id) note.id = "ds-check-" + (++count);
      note._dsWas = { text: note.textContent, cls: note.className };
      field._dsLine = note;
      if (set) set._dsLine = note;
      return note;
    }
    function quiet(field) {
      var note = field._dsLine;
      field.removeAttribute("aria-invalid");
      if (!note) return;
      note.textContent = note._dsWas.text;
      note.className = note._dsWas.cls;
      var ids = (field.getAttribute("aria-describedby") || "").split(" ").filter(function (id) { return id && id !== note.id; });
      if (ids.length) field.setAttribute("aria-describedby", ids.join(" ")); else field.removeAttribute("aria-describedby");
    }
    function speak(field) {
      if (field.disabled || !field.willValidate) return true;
      var w = Object.assign({}, _.words(WORDS), o.words || {}), own = null;
      if (field.required && /^(text|email|tel|search|url|textarea)$/.test(field.type)) {
        own = field.value !== "" && field.value.trim() === "" ? field.dataset.error || w.missing : "";
      }
      if (!own && figureKind(field)) own = figureWrong(field, w) ? field.dataset.error || figureWrong(field, w) : "";
      if (own != null) field.setCustomValidity(own);
      if (field.checkValidity()) { quiet(field); return true; }
      var note = line(field);
      note.textContent = said(field);
      note.classList.add("is-bad");
      field.setAttribute("aria-invalid", "true");
      var ids = (field.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
      if (ids.indexOf(note.id) < 0) field.setAttribute("aria-describedby", ids.concat(note.id).join(" "));
      return false;
    }
    function fields() { return [].slice.call(form.querySelectorAll(FIELDS)); }
    function check() {
      var first = null;
      fields().forEach(function (f) { f._dsChecked = true; if (!speak(f) && !first) first = f; });
      if (first) {
        first.focus({ preventScroll: true });
        first.scrollIntoView({ block: "center", behavior: _.reduced() ? "auto" : "smooth" });
      }
      return !first;
    }
    function reset() { fields().forEach(function (f) { f._dsChecked = false; f.setCustomValidity(""); quiet(f); }); }

    form.addEventListener("submit", function (e) {
      if (check()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
    form.addEventListener("input", function (e) { if (e.target._dsChecked) speak(e.target); });
    form.addEventListener("change", function (e) { together(e.target).forEach(function (f) { if (f._dsChecked) speak(f); }); });
    form.addEventListener("focusout", function (e) {
      var f = e.target;
      if (!f.matches || !f.matches(FIELDS) || f.type === "checkbox" || f.type === "radio") return;
      if (f.value !== "" || f._dsChecked) { f._dsChecked = true; speak(f); }
    });
    form.addEventListener("reset", function () { setTimeout(reset); });
    form._dsValidate = { check: check, reset: reset };
    return form._dsValidate;
  }

  ds.validate = validate; ds.parseNumber = parseNumber;
})();
(function () {
  "use strict";
  var ds = window.ds, _ = ds._;
  var WORDS = _.table({
    fr: { undo: "Annuler", redo: "Rétablir", noUndo: "Rien à annuler", noRedo: "Rien à rétablir", undoing: "Annulation…",
      redoing: "Rétablissement…", undone: "annulé", redone: "rétabli", undoFailed: "Annulation impossible : réessaie",
      redoFailed: "Rétablissement impossible : réessaie", notSaved: "Pas enregistré : réessaie.", copied: "Copié",
      notCopied: "Copie impossible : sélectionne le texte et copie-le toi-même.",
      tabs: function (n) { return "Ouvrir " + ds.count(n, "onglet") + " ?"; }, openThem: function (n) { return ds.plural(n, "Ouvrir", "Ouvrir les " + n); },
      blocked: function (n) { return "Le navigateur a bloqué " + (n > 1 ? n + " onglets" : "un onglet") +
        " : autorise les fenêtres pop-up pour ce site (l’icône au bout de la barre d’adresse), puis clique encore."; } },
    en: { undo: "Undo", redo: "Redo", noUndo: "Nothing to undo", noRedo: "Nothing to redo", undoing: "Undoing…",
      redoing: "Redoing…", undone: "undone", redone: "redone", undoFailed: "Could not undo: try again",
      redoFailed: "Could not redo: try again", notSaved: "Not saved: try again.", copied: "Copied",
      notCopied: "Could not copy: select the text and copy it yourself.",
      tabs: function (n) { return "Open " + ds.count(n, "tab") + "?"; }, openThem: function (n) { return ds.plural(n, "Open", "Open all " + n); },
      blocked: function (n) { return "The browser blocked " + (n > 1 ? n + " tabs" : "a tab") +
        ": allow pop-up windows for this site (the icon at the end of the address bar), then click again."; } }
  });
  function list(x) {
    if (x == null) return [];
    if (typeof x === "string") return [].slice.call(document.querySelectorAll(x));
    return x.nodeType ? [x] : [].slice.call(x);
  }

  function undo(o) {
    o = o || {};
    var back = [], again = [], busy = false, key = o.key || "ds-undo";
    var bUndo = _.find(o.undo), bRedo = _.find(o.redo);
    function name(step) { return step.label || step.what || ""; }
    function say(x) { return ds.toast(Object.assign({ key: key }, x)); }
    function buttons() {
      var w = _.words(WORDS);
      [[bUndo, back, w.undo, w.noUndo, "Ctrl+Z"], [bRedo, again, w.redo, w.noRedo, "Ctrl+Y"]].forEach(function (x) {
        var b = x[0], step = x[1][x[1].length - 1];
        if (!b) return;
        b.disabled = !step;
        var t = step ? x[2] + " : " + name(step) + " (" + x[4] + ")" : x[3];
        b.setAttribute("aria-label", t);
        b.title = t;
      });
    }
    function go(redo) {
      var w = _.words(WORDS);
      if (busy) return Promise.resolve(false);
      var from = redo ? again : back, to = redo ? back : again, step = from.pop();
      if (!step) { say({ type: "info", text: redo ? w.noRedo : w.noUndo }); return Promise.resolve(false); }
      busy = true;
      buttons();
      say({ type: "busy", text: redo ? w.redoing : w.undoing });
      return Promise.resolve().then(function () { return o.run(step, !!redo); }).then(function (text) {
        busy = false;
        to.push(step);
        buttons();
        say({ type: "good", text: text || name(step) + " · " + (redo ? w.redone : w.undone),
          action: { label: redo ? w.undo : w.redo, run: function () { go(!redo); } } });
        return true;
      }, function () {
        busy = false;
        from.push(step);
        buttons();
        say({ type: "bad", text: redo ? w.redoFailed : w.undoFailed });
        return false;
      });
    }
    if (bUndo) bUndo.addEventListener("click", function () { go(false); });
    if (bRedo) bRedo.addEventListener("click", function () { go(true); });
    if (o.keys !== false) document.addEventListener("keydown", function (e) {
      var k = (e.key || "").toLowerCase();
      if (!(e.ctrlKey || e.metaKey) || e.altKey || (k !== "z" && k !== "y")) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      go(k === "y" || e.shiftKey);
    });
    buttons();
    return {
      remember: function (step) {
        if (!step) return null;
        back.push(step);
        again.length = 0;
        buttons();
        return { label: _.words(WORDS).undo, run: function () { go(false); } };
      },
      undo: function () { return go(false); },
      redo: function () { return go(true); },
      clear: function () { back.length = 0; again.length = 0; buttons(); }
    };
  }

  var pending = {};
  function optimistic(id, o) {
    o = o || {};
    if (id != null && pending[id]) return null;
    if (id != null) pending[id] = true;
    if (o.change) o.change();
    if (o.after) o.after();
    return Promise.resolve().then(o.save).then(function (v) {
      if (id != null) delete pending[id];
      if (o.done) o.done(v);
      if (o.after) o.after();
      return true;
    }, function (e) {
      if (id != null) delete pending[id];
      if (o.revert) o.revert(e);
      if (o.fail) o.fail(e);
      else ds.toast({ type: "bad", text: (e && e.message) || _.words(WORDS).notSaved });
      if (o.after) o.after();
      return false;
    });
  }
  optimistic.busy = function (id) { return !!pending[id]; };

  function copy(text, o) {
    o = o || {};
    var w = _.words(WORDS);
    text = String(text == null ? "" : text);
    if (!text.trim()) return Promise.resolve(false);
    function old() {
      var f = _.el("textarea");
      f.value = text;
      f.setAttribute("readonly", "");
      f.style.position = "fixed";
      f.style.opacity = "0";
      document.body.appendChild(f);
      f.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      f.remove();
      if (!ok) throw new Error("copy");
    }
    var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text).catch(old) : Promise.resolve().then(old);
    return p.then(function () {
      ds.toast({ type: "good", text: o.said || w.copied });
      return true;
    }, function () {
      ds.toast({ type: "bad", text: w.notCopied });
      return false;
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy]");
    if (!b) return;
    var v = b.getAttribute("data-copy"), src = /^#/.test(v) ? document.querySelector(v) : null;
    copy(src ? ("value" in src ? src.value : src.textContent) : v, { said: b.getAttribute("data-copy-said") || null });
  });

  function openAll(urls, o) {
    o = o || {};
    urls = (urls || []).filter(Boolean);
    var w = _.words(WORDS), ask = o.ask == null ? 10 : o.ask;
    if (!urls.length) return Promise.resolve({ opened: 0, blocked: 0 });
    var asked = urls.length > ask ? ds.confirm({ title: o.title || w.tabs(urls.length), text: o.text || "", ok: o.ok || w.openThem(urls.length) }) : Promise.resolve(true);
    return Promise.resolve(asked).then(function (yes) {
      if (!yes) return { opened: 0, blocked: 0 };
      var tabs = urls.map(function (u) {
        var t = window.open(u, "_blank");
        if (t) { try { t.opener = null; } catch (e) {  } }
        return t;
      });
      var shut = tabs.filter(function (t) { return !t; }).length;
      if (tabs[0] && tabs.length > 1) { try { tabs[0].focus(); } catch (e) {  } }
      if (shut) ds.toast({ type: "bad", text: w.blocked(shut) });
      return { opened: tabs.length - shut, blocked: shut };
    });
  }

  function pop(button, panel, o) {
    button = _.find(button);
    panel = _.find(panel);
    if (!button || !panel) return null;
    if (panel._dsPop) return panel._dsPop;
    o = o || {};
    var layer = null;
    function isOpen() { return !panel.hidden; }
    function lists() { return [].filter.call(panel.children, function (box) { return !box.matches(".pop-head, .pop-foot"); }); }
    function ends() {
      if (!isOpen()) return;
      lists().forEach(function (box) {
        var more = box.scrollHeight - box.clientHeight;
        box.classList.toggle("has-more-above", more > 1 && box.scrollTop > 1);
        box.classList.toggle("has-more-below", more > 1 && box.scrollTop < more - 1);
      });
    }
    function fit() {
      if (!isOpen()) return;
      lists().forEach(function (box) {
        var was = box.scrollTop, cut = 0;
        box.style.maxHeight = "";
        var room = box.clientHeight;
        if (box.scrollHeight - room > 1) {
          var top = box.getBoundingClientRect().top + box.clientTop - box.scrollTop;
          [].forEach.call(box.children, function (row) {
            var r = row.getBoundingClientRect(), middle = r.top - top + r.height / 2;
            if (r.height && middle <= room) cut = Math.max(cut, middle);
          });
        }
        if (cut) {
          var cs = getComputedStyle(box), num = parseFloat;
          box.style.maxHeight = Math.floor(cs.boxSizing === "border-box" ? cut + num(cs.borderTopWidth) + num(cs.borderBottomWidth)
            : cut - num(cs.paddingTop) - num(cs.paddingBottom)) + "px";
        }
        box.scrollTop = was;
      });
      ends();
    }
    function place() {
      if (!isOpen()) return;
      panel.style.setProperty("--pop-top", Math.max(0, Math.round(panel.getBoundingClientRect().top)) + "px");
      fit();
    }
    function close(back) {
      if (!isOpen()) return;
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
      if (layer) { _.unlayer(layer); layer = null; }
      if (back) button.focus();
      if (o.onClose) o.onClose();
    }
    function open() {
      if (isOpen()) return;
      panel.hidden = false;
      button.setAttribute("aria-expanded", "true");
      place();
      layer = _.layer({ el: panel, close: function () { close(true); }, trap: false });
      if (o.onOpen) o.onOpen();
    }
    button.setAttribute("aria-expanded", isOpen() ? "true" : "false");
    panel.addEventListener("scroll", ends, true);
    window.addEventListener("resize", place);
    if (window.MutationObserver) new MutationObserver(fit).observe(panel, { childList: true, subtree: true, characterData: true });
    if (window.ResizeObserver) new ResizeObserver(fit).observe(panel);
    place();
    button.addEventListener("click", function () { if (isOpen()) close(); else open(); });
    _.aroundClick(document, function (t) { return !panel.contains(t) && !button.contains(t); }, function () { close(); });
    return (panel._dsPop = { open: open, close: close, toggle: function () { if (isOpen()) close(); else open(); }, isOpen: isOpen });
  }
  pop.count = function (el, n) {
    el = _.find(el);
    if (!el) return;
    n = Math.max(0, n | 0);
    el.textContent = n > 99 ? "99+" : String(n);
    el.hidden = n === 0;
  };

  function frames(kind, root) {
    if (kind === "fade") return [{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }];
    var d = root.getPropertyValue("--s-8").trim() || "8px";
    return [{ opacity: 0, transform: "translateY(-" + d + ")" }, { opacity: 1, transform: "none" }];
  }
  function move(els, kind, out) {
    var root = getComputedStyle(document.documentElement);
    var ms = _.ms(root.getPropertyValue(kind === "fade" ? "--t-mid" : "--t-fast").trim() || "0s");
    return Promise.all(els.map(function (el) {
      if (!ms || _.reduced() || !el.animate) return null;
      var f = frames(kind, root);
      if (out) f = f.slice().reverse();
      var a = el.animate(f, { duration: ms, easing: out ? "ease-in" : "cubic-bezier(0.22, 1, 0.36, 1)", fill: out ? "forwards" : "none" });
      return new Promise(function (ok) { a.onfinish = ok; a.oncancel = ok; });
    }));
  }
  function enter(el, o) { o = o || {}; return move(list(el), o.kind || "slide", false); }
  function leave(el, o) {
    o = o || {};
    var els = list(el);
    return move(els, o.kind || "slide", true).then(function () {
      if (o.remove !== false) els.forEach(function (x) { x.remove(); });
    });
  }

  function redraw(holder, sig, build, o) {
    holder = _.find(holder);
    o = o || {};
    if (!holder) return false;
    var key = o.key == null ? "" : String(o.key), drawn = key + "\u0000" + sig;
    if (holder._dsDrawn === drawn) return false;
    var scroller = _.find(o.scroll) || holder, top = holder._dsKey === key ? scroller.scrollTop : 0;
    var was = document.activeElement, inside = !!was && was !== document.body && holder.contains(was);
    build(holder);
    holder._dsDrawn = drawn;
    holder._dsKey = key;
    scroller.scrollTop = top;
    if (inside && !holder.contains(was)) {
      var f = o.focus ? o.focus(holder, was) : was.id ? document.getElementById(was.id) : null;
      if (f && f.focus) f.focus({ preventScroll: true });
    }
    return true;
  }
  redraw.reset = function (holder) { holder = _.find(holder); if (holder) { holder._dsDrawn = null; holder._dsKey = null; } };

  var KEEP_ROWS = "li, tr, h2, h3, h4, p, [data-day], [data-key]";
  function holderOf(el) { return el.closest("[data-key], [data-day]"); }
  function holderSel(k) { return k.hasAttribute("data-key") ? '[data-key="' + CSS.escape(k.getAttribute("data-key")) + '"]' : '[data-day="' + CSS.escape(k.getAttribute("data-day")) + '"]'; }
  function wordsOf(el) { return (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 120); }
  function keepPlace(fn, o) {
    o = o || {};
    var root = _.find(o.root) || document.body, y = Math.round(window.innerHeight * (o.line == null ? 0.33 : o.line));
    var hit = window.scrollY > 0 ? document.elementFromPoint(window.innerWidth / 2, y) : null;
    var row = hit && root.contains(hit) ? hit.closest(KEEP_ROWS) : null;
    if (!row || !root.contains(row)) return fn();
    var hold = holderOf(row), sel = hold && root.contains(hold) ? holderSel(hold) : null, tag = row.tagName, words = wordsOf(row);
    var nth = sel ? [].indexOf.call(root.querySelectorAll(sel), hold) : -1;
    var rowTop = row.getBoundingClientRect().top, holdTop = sel ? hold.getBoundingClientRect().top : null;
    var out = fn();
    var scope = sel ? root.querySelectorAll(sel)[nth] : root, again = null, was = rowTop;
    if (!scope) return out;
    if (scope.tagName === tag && wordsOf(scope) === words) again = scope;
    else again = [].find.call(scope.getElementsByTagName(tag), function (e) { return wordsOf(e) === words; }) || null;
    if (!again && sel) { again = scope; was = holdTop; }
    if (!again) return out;
    var moved = Math.round(again.getBoundingClientRect().top - was);
    if (moved) window.scrollBy(0, moved);
    return out;
  }

  var escape = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  function exact(phrase) {
    var words = String(phrase || "").split(/\s+/).filter(Boolean);
    return words.length ? new RegExp("(?<![\\p{L}\\p{N}_])" + words.map(escape).join("\\s+") + "(?![\\p{L}\\p{N}_])", "iu") : null;
  }
  function highlight(root, selector, terms) {
    root = _.find(root);
    var fold = ds.text.fold;
    terms = (terms || []).map(function (t) { return typeof t === "string" ? { t: "word", v: t } : t; }).filter(function (t) { return t && String(t.v || "").trim(); });
    if (!root || !terms.length) return;
    [].forEach.call(root.querySelectorAll(selector), function (el) {
      var text = el.textContent, spans = [], at = [], folded = "";
      for (var i = 0; i < text.length; i++) { var c = fold(text[i]); for (var j = 0; j < c.length; j++) { folded += c[j]; at.push(i); } }
      at.push(text.length);
      terms.forEach(function (w) {
        if (w.t === "phrase") {
          var rx = exact(w.v), m, g;
          if (!rx) return;
          g = new RegExp(rx.source, "giu");
          while ((m = g.exec(text))) { spans.push([m.index, m.index + m[0].length]); if (!m[0].length) g.lastIndex++; }
          return;
        }
        var v = fold(w.v);
        for (var k = v ? folded.indexOf(v) : -1; k >= 0; k = folded.indexOf(v, k + v.length)) spans.push([at[k], at[k + v.length - 1] + 1]);
      });
      if (!spans.length) return;
      spans.sort(function (a, b) { return a[0] - b[0]; });
      var merged = [];
      spans.forEach(function (s) { var last = merged[merged.length - 1]; if (last && s[0] <= last[1]) last[1] = Math.max(last[1], s[1]); else merged.push(s.slice()); });
      var html = "", pos = 0;
      merged.forEach(function (s) { html += ds.esc(text.slice(pos, s[0])) + '<mark class="hit">' + ds.esc(text.slice(s[0], s[1])) + "</mark>"; pos = s[1]; });
      el.innerHTML = html + ds.esc(text.slice(pos));
    });
  }
  function distance(a, b, most) {
    var row = [], i, j;
    for (j = 0; j <= b.length; j++) row.push(j);
    for (i = 1; i <= a.length; i++) {
      var next = [i], low = i;
      for (j = 1; j <= b.length; j++) {
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        low = Math.min(low, next[j]);
      }
      if (low > most) return most + 1;
      row = next;
    }
    return row[b.length];
  }
  function suggest(word, vocabulary, o) {
    o = o || {};
    var v = ds.text.fold(word);
    if (v.length < 3 || !vocabulary) return null;
    var room = o.room != null ? o.room : v.length <= 4 ? 1 : v.length <= 8 ? 2 : 3, best = null;
    var entries = vocabulary instanceof Map ? Array.from(vocabulary) : Array.from(vocabulary, function (x) { return [x, 1]; });
    entries.forEach(function (e) {
      var w = ds.text.fold(e[0]), n = e[1];
      if (w === v || Math.abs(w.length - v.length) > room) return;
      var d = distance(v, w, room);
      if (d <= room && (!best || d < best[1] || (d === best[1] && n > best[2]))) best = [e[0], d, n];
    });
    return best ? best[0] : null;
  }
  suggest.vocabulary = function (texts) {
    var out = new Map();
    (texts || []).forEach(function (t) {
      ds.text.fold(t || "").split(/[^\p{L}\p{N}]+/u).forEach(function (w) { if (w.length >= 3) out.set(w, (out.get(w) || 0) + 1); });
    });
    return out;
  };
  suggest.distance = distance;

  var alphabets = [], ALL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#".split(""), handed = null;
  function letterGrid(en) {
    var goTo = en ? "Go to a letter" : "Aller à une lettre", cells = ds.h("div", { class: "alphabet-grid" }, ALL.map(function (l) {
      return ds.h("button", { type: "button", class: "alphabet-cell", "data-letter": l,
        "aria-label": l === "#" ? (en ? "Go to the others (#)" : "Aller aux autres (#)") : (en ? "Go to " : "Aller à la lettre ") + l, text: l });
    }));
    var el = ds.h("div", { class: "sheet is-fit alphabet-sheet", hidden: true }, [ds.h("div", { class: "sheet-panel", role: "dialog", "aria-modal": "true", "aria-label": goTo }, [
      ds.h("button", { type: "button", class: "sheet-close" }, [ds.ico("close")]), cells])]);
    document.body.append(el);
    var g = { el: el, cells: cells, owner: null };
    g.sheet = ds.sheet(el, { onClose: function () { if (g.owner) g.owner.closed(); } });
    cells.addEventListener("click", function (e) {
      var b = e.target.closest("button.alphabet-cell");
      if (!b || b.disabled || !g.owner) return;
      g.sheet.close();
      g.owner.go(b.getAttribute("data-letter"));
    });
    return g;
  }
  function alphabet(list, o) {
    list = _.find(list);
    if (!list) return null;
    alphabets.slice().forEach(function (x) { if (!x.list.isConnected) x.destroy(); });
    if (list._dsAlphabet) { if (o) Object.assign(list._dsAlphabet.o, o); list._dsAlphabet.draw(); return list._dsAlphabet; }
    var left = handed;
    if (left) { handed = null; clearTimeout(left.timer); }
    var en = _.english(), a = { list: list, o: Object.assign({ min: 20 }, o || {}) };
    var nav = ds.h("nav", { class: "alphabet", "aria-label": a.o.label || (en ? "Letters" : "Lettres"), hidden: true });
    var shown = left && left.slide ? left.slide.shown : ds.h("div", { class: "alphabet-shown", "aria-hidden": "true", hidden: true });
    var narrow = window.matchMedia("(max-width: 768px)");
    var opener = ds.h("button", { type: "button", class: "alphabet-open", hidden: true, "aria-haspopup": "dialog", "aria-expanded": "false", "aria-label": en ? "Go to a letter" : "Aller à une lettre", text: "A–Z" });
    var g = left && left.grid || letterGrid(en), grid = g.sheet;
    g.owner = { go: function (l) { go(l); }, closed: function () { opener.setAttribute("aria-expanded", "false"); } };
    if (grid.isOpen) { opener.setAttribute("aria-expanded", "true"); grid.before = opener; }
    document.body.append(nav, shown, opener);
    a.el = nav; a.opener = opener; a.grid = grid;
    var heads = {}, letters = [], busy = false, at = 0, grew = 0, slots = "", sight = { above: false, below: false }, sights = [], rims = "";
    function onGrow() { if (!grew) grew = requestAnimationFrame(function () { grew = 0; place(); }); }
    function name(li) {
      if (a.o.key) return a.o.key(li);
      var t = li.querySelector(".row-title");
      return (t ? t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent : t.textContent : li.textContent).trim();
    }
    function letter(li) { var c = ds.text.fold(name(li)).charAt(0).toUpperCase(); return c >= "A" && c <= "Z" ? c : "#"; }
    function place() {
      if (!list.isConnected) return a.destroy();
      if (!list.classList.contains("has-alphabet") || !list.getClientRects().length) { watchSight(null); if (grid.isOpen) grid.close(); return; }
      var bar = [].filter.call(document.querySelectorAll(".tabs.is-bar"), function (t) { return t.getClientRects().length && getComputedStyle(t).position === "fixed"; })[0];
      var br = bar && bar.getBoundingClientRect(), width = document.documentElement.clientWidth, cs = getComputedStyle(nav), px = function (k) { return parseFloat(cs.getPropertyValue(k)) || 0; };
      list.style.removeProperty("--alphabet-room");
      if (narrow.matches) {
        opener.style.setProperty("--alphabet-bottom", br ? Math.max(0, window.innerHeight - br.top) + "px" : "");
        opener.style.setProperty("--alphabet-right", br ? Math.max(0, width - br.right) + "px" : "");
        var shut = opener.hidden;
        opener.hidden = false;
        var o = opener.getBoundingClientRect(), clear = below(list.getBoundingClientRect(), o.left, o.right, o.height) - px("--alphabet-gap");
        opener.hidden = shut;
        return watchSight({ el: opener, above: o.top, below: o.bottom - clear });
      }
      if (grid.isOpen) grid.close();
      var was = nav.hidden;
      nav.hidden = false;
      nav.style.removeProperty("--alphabet-pitch");
      var r = list.getBoundingClientRect(), gap = px("--alphabet-gap"), reach = px("--alphabet-reach"), pitch = px("--alphabet-pitch");
      nav.style.setProperty("--alphabet-right", Math.max(0, width - r.right) + "px");
      nav.style.setProperty("--alphabet-bottom", br ? Math.max(0, window.innerHeight - br.top) + "px" : "");
      nav.style.removeProperty("--alphabet-y"); nav.style.removeProperty("--alphabet-h");
      var b = nav.getBoundingClientRect(), top = r.top + window.scrollY + reach, least = b.top;
      if (top > least && b.bottom - top >= 9 * pitch) least = top;
      var n = letters.length, room = b.bottom - least, tall = px("--alphabet-pitch-tall");
      if (tall > pitch && n * tall <= room + 0.01) pitch = tall;
      var fit = Math.floor(room / pitch + 0.01), m = fit >= n ? n : Math.max(3, fit % 2 ? fit : fit - 1);
      nav.style.setProperty("--alphabet-pitch", pitch + "px");
      paint(m);
      nav.style.setProperty("--alphabet-h", m * pitch + "px");
      nav.style.setProperty("--alphabet-y", Math.max(least, (b.top + b.bottom - m * pitch) / 2) + "px");
      var c = nav.getBoundingClientRect(), more = Math.max(0, px("--touch-target") - c.width), right = Math.min(more, Math.max(0, width - c.right));
      nav.style.setProperty("--alphabet-reach-right", right + "px"); nav.style.setProperty("--alphabet-reach-left", more - right + "px");
      var over = r.right - (c.left - (more - right)) + gap;
      if (over > 0) list.style.setProperty("--alphabet-room", Math.ceil(over) + "px");
      var free = below(list.getBoundingClientRect(), c.left - (more - right), c.right + right, c.height + 2 * reach) - gap;
      nav.hidden = was;
      watchSight({ el: nav, above: c.top - reach, below: c.bottom + reach - free });
    }
    function watchSight(e) {
      var key = e ? (e.el === nav ? "letters " : "button ") + Math.round(e.above) + " " + Math.round(e.below) + " " + window.innerHeight : "";
      if (key === rims) return;
      rims = key;
      sights.forEach(function (o) { o.disconnect(); }); sights = [];
      sight = { above: false, below: false };
      [nav, opener].forEach(function (x) { if (!e || x !== e.el) x.hidden = true; });
      if (!e) return;
      if (!("IntersectionObserver" in window)) { e.el.hidden = false; return; }
      var h = window.innerHeight, above = Math.max(1, Math.min(h, Math.round(e.above) + 1)), below = Math.max(0, Math.min(h - 1, Math.round(e.below)));
      var lr = list.getBoundingClientRect();
      sight = { above: lr.top <= above && lr.bottom >= 0, below: lr.bottom >= below && lr.top <= h };
      e.el.hidden = !(sight.above && sight.below);
      [["above", "0px 0px " + (above - h) + "px 0px"], ["below", -below + "px 0px 0px 0px"]].forEach(function (w) {
        var o = new IntersectionObserver(function (es) { sight[w[0]] = es[es.length - 1].isIntersecting; e.el.hidden = !(sight.above && sight.below); }, { rootMargin: w[1] });
        o.observe(list); sights.push(o);
      });
    }
    function below(r, left, right, reach) {
      var near = Infinity, n = after(list), range = document.createRange();
      function cut(x) { if (x.width && x.height && x.right > left && x.left < right && x.bottom > r.bottom && x.top < near) near = Math.max(x.top, r.bottom); }
      while (n) {
        if (n.nodeType === 3) {
          if (n.textContent.trim()) { range.selectNodeContents(n); [].forEach.call(range.getClientRects(), cut); }
          n = after(n);
        } else if (n.nodeType !== 1 || n === nav || n === shown) n = after(n);
        else {
          var c = getComputedStyle(n), x = n.getBoundingClientRect();
          if (c.display === "none" || c.position === "fixed" || c.visibility === "hidden" || (n.checkVisibility && !n.checkVisibility())) { n = after(n); continue; }
          if (x.top > r.bottom + reach || x.top >= near) break;
          var drawn = /^(img|svg|canvas|video|iframe|input|button|select|textarea)$/i.test(n.tagName) || c.backgroundImage !== "none" || c.boxShadow !== "none"
            || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor) || ["Top", "Right", "Bottom", "Left"].some(function (k) { return c["border" + k + "Style"] !== "none" && parseFloat(c["border" + k + "Width"]); });
          if (drawn) { cut(x); n = after(n); } else n = n.firstChild || after(n);
        }
      }
      return near - r.bottom;
    }
    function after(n) { while (n && n !== document.body && !n.nextSibling) n = n.parentNode; return n && n !== document.body ? n.nextSibling : null; }
    function draw() {
      if (busy) return;
      if (!list.isConnected) return a.destroy();
      busy = true;
      watch.disconnect();
      list.querySelectorAll(":scope > li.alphabet-head").forEach(function (x) { x.remove(); });
      var rows = [].filter.call(list.children, function (li) { return !li.hidden && !li.classList.contains("rows-head") && !li.classList.contains("empty-note"); });
      heads = {}; letters = [];
      var on = rows.length >= a.o.min;
      if (on) rows.forEach(function (li) {
        var l = letter(li);
        if (heads[l]) return;
        var head = ds.h("li", { class: "rows-head alphabet-head", tabindex: "-1", text: l });
        li.before(head);
        heads[l] = head;
      });
      letters = Object.keys(heads);
      list.classList.toggle("has-alphabet", on);
      if (!on) { nav.replaceChildren(); slots = ""; }
      var f = document.activeElement;
      [].forEach.call(g.cells.children, function (b) { b.disabled = !heads[b.getAttribute("data-letter")]; });
      if (grid.isOpen) {
        mark();
        if (f && f.disabled && g.cells.contains(f)) (g.cells.querySelector(".is-on:not(:disabled)") || grid.panel).focus({ preventScroll: true });
      }
      place();
      watch.observe(list, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
      busy = false;
    }
    function paint(m) {
      var n = letters.length, key = letters.join("") + " " + m, kids = [];
      if (key === slots) return;
      slots = key;
      for (var s = 0; s < m; s++) {
        if (m < n && s % 2) { kids.push(ds.h("span", { class: "alphabet-letter is-dot", "aria-hidden": "true", text: "•" })); continue; }
        var l = letters[m < 2 ? 0 : Math.round(s / (m - 1) * (n - 1))];
        kids.push(ds.h("button", { type: "button", class: "alphabet-letter", "data-letter": l, tabindex: "-1",
          "aria-label": l === "#" ? (en ? "Go to the others (#)" : "Aller aux autres (#)") : (en ? "Go to " : "Aller à la lettre ") + l, text: l }));
      }
      nav.replaceChildren.apply(nav, kids);
      var bs = nav.querySelectorAll("button.alphabet-letter");
      if (bs.length) bs[Math.min(at, bs.length - 1)].tabIndex = 0;
    }
    function go(l, focus) {
      var head = heads[l];
      if (!head) return;
      list.style.setProperty("--alphabet-head-h", head.offsetHeight + "px");
      head.nextElementSibling.scrollIntoView({ block: "start" });
      if (focus) head.focus({ preventScroll: true });
    }
    function current() {
      var on = null;
      letters.forEach(function (l) { if (heads[l].getBoundingClientRect().top <= (parseFloat(getComputedStyle(heads[l]).top) || 0) + 1) on = l; });
      return on || letters[0];
    }
    function mark() {
      var on = current();
      [].forEach.call(g.cells.children, function (b) {
        var is = b.getAttribute("data-letter") === on;
        b.classList.toggle("is-on", is);
        if (is) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
    }
    function openGrid() {
      mark();
      opener.setAttribute("aria-expanded", "true");
      grid.open(opener);
    }
    opener.addEventListener("click", openGrid);
    function onHead(e) { if (narrow.matches && list.classList.contains("has-alphabet") && e.target.closest && e.target.closest("li.alphabet-head")) openGrid(); }
    list.addEventListener("click", onHead);
    var hide = 0;
    function show(l) {
      shown.textContent = l; shown.hidden = false;
      clearTimeout(hide);
    }
    function pick(e) {
      var k = nav.children, n = letters.length;
      if (!k.length || !n) return null;
      var r = nav.getBoundingClientRect(), h = r.height / k.length, p = k.length > 1 ? (e.clientY - r.top - h / 2) / (r.height - h) : 0;
      p = Math.max(0, Math.min(1, p));
      return { letter: letters[Math.round(p * (n - 1))], slot: k[Math.round(p * (k.length - 1))] };
    }
    var sliding = false, last = null, pressed = 0, lit = null, pointer = null;
    function light(x) { if (lit === x) return; if (lit) lit.classList.remove("is-on"); lit = x; if (x) x.classList.add("is-on"); }
    nav.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      sliding = true; last = null; pressed = Date.now(); pointer = e.pointerId;
      try { nav.setPointerCapture(e.pointerId); } catch (x) {  }
      move(e);
      e.preventDefault();
    });
    function move(e) {
      if (!sliding) return;
      var x = pick(e);
      if (!x) return;
      light(x.slot);
      if (x.letter === last) return;
      last = x.letter; show(x.letter); go(x.letter);
    }
    nav.addEventListener("pointermove", move);
    function end() {
      if (!sliding) return;
      sliding = false;
      hide = setTimeout(function () { shown.hidden = true; light(null); }, 600);
    }
    nav.addEventListener("pointerup", end);
    nav.addEventListener("pointercancel", end);
    nav.addEventListener("click", function (e) {
      var b = e.target.closest("button.alphabet-letter");
      if (b && Date.now() - pressed > 800) go(b.getAttribute("data-letter"), true);
    });
    nav.addEventListener("keydown", function (e) {
      var bs = [].slice.call(nav.querySelectorAll("button.alphabet-letter")), i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      var j = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : null;
      if (j == null) return;
      e.preventDefault();
      j = Math.max(0, Math.min(bs.length - 1, j));
      bs[i].tabIndex = -1; bs[j].tabIndex = 0; bs[j].focus(); at = j;
    });
    var view = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      if (!list.isConnected) return a.destroy();
      if (es[es.length - 1].isIntersecting) place();
    }) : null;
    if (view) view.observe(list);
    var grow = "ResizeObserver" in window ? new ResizeObserver(onGrow) : null;
    var watch = new MutationObserver(function () { requestAnimationFrame(draw); });
    var onSize = function () { place(); };
    window.addEventListener("resize", onSize);
    if (grow) { grow.observe(document.body); grow.observe(list); }
    a.draw = draw;
    a.destroy = function () {
      watch.disconnect(); if (view) view.disconnect(); if (grow) grow.disconnect();
      window.removeEventListener("resize", onSize);
      sights.forEach(function (o) { o.disconnect(); }); cancelAnimationFrame(grew); clearTimeout(hide);
      var hand = { grid: grid.isOpen ? g : null, slide: sliding ? { pointer: pointer, last: last, pressed: pressed, shown: shown } : null };
      g.owner = null;
      if (!hand.grid) g.el.remove();
      if (!hand.slide) shown.remove();
      if (hand.grid || hand.slide) {
        if (handed) { clearTimeout(handed.timer); drop(handed); }
        handed = hand;
        hand.timer = setTimeout(function () { if (handed === hand) { handed = null; drop(hand); } });
      }
      list.removeEventListener("click", onHead);
      nav.remove(); opener.remove();
      if (list.isConnected) {
        list.querySelectorAll(":scope > li.alphabet-head").forEach(function (x) { x.remove(); });
        list.classList.remove("has-alphabet"); list.style.removeProperty("--alphabet-room");
      }
      delete list._dsAlphabet;
      alphabets = alphabets.filter(function (x) { return x !== a; });
    };
    list._dsAlphabet = a;
    alphabets.push(a);
    draw();
    if (left && left.slide) {
      sliding = true; last = left.slide.last; pressed = left.slide.pressed; pointer = left.slide.pointer;
      try { nav.setPointerCapture(pointer); } catch (x) {  }
      light(nav.querySelector('button.alphabet-letter[data-letter="' + last + '"]'));
    }
    return a;
  }
  function drop(hand) {
    if (hand.grid) { hand.grid.sheet.close(); hand.grid.el.remove(); }
    if (hand.slide) hand.slide.shown.remove();
  }

  ds.undo = undo; ds.optimistic = optimistic; ds.copy = copy; ds.openAll = openAll; ds.pop = pop; ds.alphabet = alphabet;
  ds.enter = enter; ds.leave = leave; ds.redraw = redraw; ds.keepPlace = keepPlace; ds.highlight = highlight; ds.suggest = suggest;
  ds.text.exact = exact;
})();
(function () {
  "use strict";
  var ds = window.ds, _ = ds._, find = _.find;
  var WORDS = _.table({
    fr: { picked: function (n) { return ds.count(n, "ligne choisie", "lignes choisies"); } },
    en: { picked: function (n) { return ds.count(n, "row selected", "rows selected"); } }
  });
  function words() { return _.words(WORDS); }
  function selection(holder, o) {
    holder = find(holder);
    if (!holder) return null;
    if (holder._dsSel) { if (o) holder._dsSel.o = o; return holder._dsSel; }
    var sel = { o: o || {}, picked: new Set(), last: null };
    holder._dsSel = sel;
    function bar() { return find(sel.o.bar) || holder.querySelector(".selbar"); }
    function rows() { return [].filter.call(holder.querySelectorAll("[data-key]"), function (r) { return r.querySelector(".sel-box"); }); }
    function cls() { return sel.o.cls || "is-selected"; }
    function tick(box, on) { if (box.type === "checkbox") box.checked = on; else box.setAttribute("aria-pressed", on ? "true" : "false"); }
    function changed() { sel.paint(); if (sel.o.onPick) sel.o.onPick(sel.keys()); }
    function groupRows(box) {
      var head = box.closest("tr, li, [data-sel-head]"), out = [];
      for (var r = head && head.nextElementSibling; r && !r.querySelector(".sel-group"); r = r.nextElementSibling) {
        if (r.hasAttribute("data-key") && r.querySelector(".sel-box")) out.push(r);
      }
      return out;
    }
    sel.keys = function () { return Array.from(sel.picked); };
    sel.has = function (key) { return sel.picked.has(String(key)); };
    sel.set = function (key, on) { if (on) sel.picked.add(String(key)); else sel.picked.delete(String(key)); changed(); return sel; };
    sel.clear = function () { sel.picked.clear(); sel.last = null; changed(); return sel; };
    sel.paint = function () {
      var list = rows(), shown = 0;
      list.forEach(function (r) {
        var on = sel.picked.has(r.getAttribute("data-key"));
        r.classList.toggle(cls(), on);
        tick(r.querySelector(".sel-box"), on);
        if (on) shown++;
      });
      var all = holder.querySelector(".sel-all");
      if (all) { all.checked = list.length > 0 && shown === list.length; all.indeterminate = shown > 0 && shown < list.length; }
      [].forEach.call(holder.querySelectorAll(".sel-group"), function (g) {
        var rs = groupRows(g), n = rs.filter(function (r) { return sel.picked.has(r.getAttribute("data-key")); }).length;
        g.checked = rs.length > 0 && n === rs.length;
        g.indeterminate = n > 0 && n < rs.length;
      });
      var b = bar(), n = sel.picked.size;
      if (b) {
        b.hidden = !n;
        var count = b.querySelector(".selbar-n"), sum = b.querySelector(".selbar-sum");
        if (count) count.textContent = (sel.o.count || words().picked)(n);
        if (sum) sum.textContent = n && sel.o.sum ? sel.o.sum(sel.keys()) || "" : "";
      }
      return sel;
    };
    holder.addEventListener("click", function (e) {
      var box = e.target.closest && e.target.closest(".sel-box");
      if (!box || !holder.contains(box)) return;
      var list = rows(), row = box.closest("[data-key]"), keys = list.map(function (r) { return r.getAttribute("data-key"); });
      var i = list.indexOf(row), j = sel.last == null ? -1 : keys.indexOf(sel.last);
      var on = box.type === "checkbox" ? box.checked : !sel.picked.has(row.getAttribute("data-key"));
      var span = e.shiftKey && j >= 0 ? list.slice(Math.min(i, j), Math.max(i, j) + 1) : [row];
      span.forEach(function (r) { if (on) sel.picked.add(r.getAttribute("data-key")); else sel.picked.delete(r.getAttribute("data-key")); });
      sel.last = row.getAttribute("data-key");
      changed();
    });
    holder.addEventListener("change", function (e) {
      var cl = e.target.classList;
      if (!cl || !(cl.contains("sel-all") || cl.contains("sel-group"))) return;
      (cl.contains("sel-all") ? rows() : groupRows(e.target)).forEach(function (r) {
        if (e.target.checked) sel.picked.add(r.getAttribute("data-key")); else sel.picked.delete(r.getAttribute("data-key"));
      });
      changed();
    });
    document.addEventListener("click", function (e) {
      var b = bar(), x = e.target.closest && e.target.closest("[data-sel-clear]");
      if (x && b && b.contains(x)) sel.clear();
    });
    sel.paint();
    return sel;
  }
  ds.selection = selection;
})();
(function () {
  "use strict";
  var ds = window.ds;
  var wired = false;
  function renew(o) {
    if (wired) return;
    wired = true;
    o = o || {};
    var attr = o.attr || "data-signed-image", most = o.attempts || 2, delay = o.delay == null ? 150 : o.delay;
    var tries = new Map(), pending = new Set(), busy = false, timer = null, givenUp = false;
    function put(im, fresh) {
      var src = typeof fresh === "string" ? fresh : fresh.src, set = typeof fresh === "string" ? "" : fresh.srcset;
      if (set) im.srcset = set;
      else if (im.hasAttribute("srcset")) { im.removeAttribute("srcset"); im.removeAttribute("sizes"); }
      if (src) im.src = src;
    }
    function url() { return o.url || (document.body && document.body.getAttribute("data-image-urls")); }
    function soon() {
      if (timer || busy) return;
      timer = setTimeout(function () { timer = null; ask(); }, delay);
    }
    function ask() {
      var keys = new Set(pending), to = url();
      pending.clear();
      if (givenUp || !keys.size) return;
      if (!to) { givenUp = true; return; }
      busy = true;
      ds.api("GET", to).then(function (body) {
        var urls = (body && body.urls) || {};
        [].forEach.call(document.querySelectorAll("[" + attr + "]"), function (im) {
          var k = im.getAttribute(attr);
          if (keys.has(k) && urls[k]) put(im, urls[k]);
        });
      }, function () { givenUp = true; }).then(function () {
        busy = false;
        if (pending.size) soon();
      });
    }
    document.addEventListener("error", function (e) {
      var im = e.target;
      if (givenUp || !(im instanceof HTMLImageElement)) return;
      var k = im.getAttribute(attr);
      if (!k) return;
      var n = (tries.get(k) || 0) + 1;
      tries.set(k, n);
      if (n > most) return;
      pending.add(k);
      soon();
    }, true);
    document.addEventListener("load", function (e) {
      var im = e.target;
      if (im instanceof HTMLImageElement && im.hasAttribute(attr)) tries.delete(im.getAttribute(attr));
    }, true);
  }
  ds.images = { renew: renew };
})();
(function () {
  "use strict";
  var _ = window.ds._;
  var TYPING = "input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=range])" +
    ":not([type=color]):not([type=file]):not([type=hidden]), textarea, select, [contenteditable]";
  var coarse = window.matchMedia("(pointer: coarse)"), vv = window.visualViewport;
  function sheet(el, opts) {
    el = _.find(el);
    if (!el) return null;
    if (el._dsSheet) { if (opts) el._dsSheet.opts = opts; return el._dsSheet; }
    var panel = el.querySelector(".sheet-panel") || el, s = { el: el, panel: panel, opts: opts || {}, isOpen: false, before: null };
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
      _.giveBack(back);
      if (s.opts.onClose) s.opts.onClose(s);
      return s;
    };
    s.toggle = function (from) { return s.isOpen ? s.close() : s.open(from); };
    el.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".sheet-close, [data-sheet-close]")) s.close();
    });
    _.aroundClick(el, function (t) { return t === el; }, function () { s.close(); });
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
(function () {
  "use strict";
  var _ = window.ds._, find = _.find, tag = _.el;
  var shown = null;
  var WORDS = _.table({
    fr: { search: "Chercher…", none: "Rien ne correspond.", loading: "Chargement de la liste…", clear: "Effacer" },
    en: { search: "Search…", none: "Nothing matches.", loading: "Loading the list…", clear: "Clear" }
  });
  function words() { return _.words(WORDS); }

  function pills(root) {
    root = find(root) || document;
    var list = root.matches && root.matches(".pill") ? [root] : root.querySelectorAll(".pill");
    [].forEach.call(list, function (p) {
      var sel = p.querySelector("select");
      if (!sel) return;
      var pv = p.querySelector(".pill-value");
      if (!pv) { pv = tag("span", "pill-value"); p.insertBefore(pv, p.firstChild); }
      var o = sel.options[sel.selectedIndex];
      pv.textContent = o ? o.textContent : "";
      if (p.classList.contains("is-filter")) p.classList.toggle("is-on", !!sel.value);
    });
  }
  document.addEventListener("change", function (e) {
    var p = e.target.closest && e.target.closest(".pill");
    if (p) pills(p);
  });
  pills();
  document.addEventListener("DOMContentLoaded", function () { pills(); });

  var made = 0;
  var fold = window.ds.text.fold;
  function picker(holder, items, o) {
    holder = find(holder);
    if (!holder) return null;
    o = Object.assign({}, o);
    if (holder._dsPicker) { if (items !== undefined) holder._dsPicker.set(items); return holder._dsPicker; }
    var w = words(), id = "ds-picker-" + (++made), p = { items: items === undefined ? [] : items, shown: [], active: -1 }, rest = false;
    holder._dsPicker = p;
    holder.classList.add("picker");
    var input = tag("input", "picker-q"), list = tag("div", "picker-list");
    input.type = "search";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.placeholder = o.placeholder || w.search;
    input.setAttribute("aria-label", o.label || input.placeholder);
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "true");
    input.setAttribute("aria-controls", id);
    list.id = id;
    list.setAttribute("role", "listbox");
    var field = tag("span", "search-field"), clear = tag("button", "search-clear");
    clear.type = "button";
    clear.setAttribute("aria-label", w.clear);
    clear.innerHTML = window.ds.ico.html("close");
    field.append(input, clear);
    holder.replaceChildren(field, list);
    p.input = input;
    var box = null;
    if (o.check) {
      var foot = tag("label", "picker-check");
      box = tag("input");
      box.type = "checkbox";
      box.checked = !!o.check.checked;
      foot.append(box, tag("span", "", o.check.label || ""));
      holder.appendChild(foot);
    }
    p.checked = function () { return !!(box && box.checked); };

    function matches() {
      var items = p.items || [], q = fold(input.value.trim()), limit = o.limit || 12;
      if (!q) {
        var start = o.first ? o.first.map(function (v) { return items.filter(function (x) { return fold(x.value) === fold(v); })[0]; }).filter(Boolean) : items;
        return start.slice(0, limit);
      }
      return items.filter(function (x) {
        return window.ds.text.matches([x.label, x.sub, x.group, x.keywords].join(" "), q, { start: o.start });
      }).slice(0, limit);
    }
    function option(x, i) {
      var opt = tag(x.href ? "a" : "button", "picker-opt");
      if (x.href) opt.href = x.href; else opt.type = "button";
      opt.id = id + "-" + i;
      opt.tabIndex = -1;
      opt.setAttribute("role", "option");
      opt.setAttribute("aria-selected", o.value != null && String(x.value) === String(o.value) ? "true" : "false");
      if (x.initial || x.icon || x.color) {
        var av = tag("span", "picker-av" + (x.initial || x.icon ? "" : " is-dot"), x.initial || null);
        av.setAttribute("aria-hidden", "true");
        if (x.color) av.style.setProperty("--n", _.tone(x.color));
        if (x.icon) av.appendChild(window.ds.ico(x.icon));
        opt.appendChild(av);
      }
      var name = tag("span", "picker-name", x.label);
      if (x.sub) { name.append(" "); name.appendChild(tag("small", "", x.sub)); }
      opt.appendChild(name);
      if (x.cta) opt.appendChild(tag("span", "picker-cta", x.cta));
      opt.addEventListener("click", function () { pick(x); });
      return opt;
    }
    p.draw = function () {
      p.shown = p.items ? matches() : [];
      p.active = -1;
      input.removeAttribute("aria-activedescendant");
      var kids = [], group = null;
      if (!p.items) kids.push(tag("p", "picker-none", w.loading));
      else if (!p.shown.length) kids.push(tag("p", "picker-none", o.empty || w.none));
      p.shown.forEach(function (x, i) {
        if (x.group && x.group !== group) kids.push(tag("p", "picker-g", x.group));
        group = x.group || null;
        kids.push(option(x, i));
      });
      list.replaceChildren.apply(list, kids);
      if (o.hideEmpty) quiet(rest || !p.shown.length);
      return p;
    };
    function quiet(off) {
      list.hidden = off;
      input.setAttribute("aria-expanded", off ? "false" : "true");
    }
    if (o.hideEmpty) input.addEventListener("focus", function () { p.draw(); });
    function light(i) {
      var opts = list.querySelectorAll(".picker-opt");
      if (!opts.length) return;
      p.active = (i + opts.length) % opts.length;
      [].forEach.call(opts, function (x, k) { x.classList.toggle("is-focused", k === p.active); });
      input.setAttribute("aria-activedescendant", opts[p.active].id);
      opts[p.active].scrollIntoView({ block: "nearest" });
    }
    function pick(x) {
      o.value = x.value;
      if (o.onPick) o.onPick(x, { checked: p.checked() });
      if (x.href) return;
      rest = !!o.hideEmpty;
      p.draw();
    }
    input.addEventListener("input", function () { rest = false; p.draw(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); light(p.active < 0 && e.key === "ArrowUp" ? -1 : p.active + (e.key === "ArrowDown" ? 1 : -1)); }
      else if (e.key === "Enter") {
        var x = p.shown[p.active >= 0 ? p.active : input.value.trim() ? 0 : -1];
        if (!x) return;
        e.preventDefault();
        if (x.href) { if (o.onPick) o.onPick(x); location.href = x.href; } else pick(x);
      } else if (e.key === "Escape") {
        if (o.hideEmpty && !list.hidden) { e.preventDefault(); quiet(true); }
        else if (o.hideEmpty && input.value) e.preventDefault();
        else if (input.value) { e.preventDefault(); input.value = ""; p.draw(); }
        else if (opener && !holder.hidden) { e.preventDefault(); p.close(); opener.focus(); }
      }
    });
    var opener = find(o.opener);
    p.open = function () {
      if (opener && shown && shown !== p) shown.close();
      if (opener) shown = p;
      holder.hidden = false;
      if (opener) opener.setAttribute("aria-expanded", "true");
      rest = false;
      p.draw();
      input.focus();
      return p;
    };
    p.close = function () {
      if (shown === p) shown = null;
      holder.hidden = true;
      if (opener) opener.setAttribute("aria-expanded", "false");
      return p;
    };
    p.toggle = function () { return holder.hidden ? p.open() : p.close(); };
    p.set = function (items, more) { p.items = items; if (more) Object.keys(more).forEach(function (k) { o[k] = more[k]; }); return p.draw(); };
    if (opener) {
      opener.setAttribute("aria-controls", holder.id || (holder.id = id + "-box"));
      opener.setAttribute("aria-expanded", holder.hidden ? "false" : "true");
      opener.addEventListener("click", p.toggle);
    }
    return p.draw();
  }
  window.ds = window.ds || {};
  window.ds.pills = pills;
  window.ds.picker = picker;
})();
(function () {
  "use strict";
  var _ = window.ds._;
  var WORDS = _.table({
    fr: { def: "Par défaut ", between: ", entre ", and: " et ", least: ", au moins ", most: ", au plus ", saved: "Enregistré.",
          phone: "Téléphone", linked: "Relié", unlinked: "Pas relié", kinds: "Ce qui part", sent: "Dernières envoyées",
          none: "Rien d’envoyé pour l’instant.", test: "Envoyer une notification de test", tested: "Notification de test envoyée.",
          levels: { urgent: "urgent", normal: "normal", quiet: "discret" }, never: "jamais par ce moyen", notifications: "Notifications", sentWords: ["envoyée", "envoyées"] },
    en: { def: "Default ", between: ", between ", and: " and ", least: ", at least ", most: ", at most ", saved: "Saved.",
          phone: "Phone", linked: "Linked", unlinked: "Not linked", kinds: "What is sent", sent: "Last sent",
          none: "Nothing sent yet.", test: "Send a test notification", tested: "Test notification sent.",
          levels: { urgent: "urgent", normal: "normal", quiet: "quiet" }, never: "never this way", notifications: "Notifications", sentWords: ["sent", "sent"] }
  });
  function words() { return _.words(WORDS); }
  function fail(e) { window.ds.toast({ type: "bad", text: e && e.message ? e.message : String(e) }); }
  function settingSwitch(sw, save) {
    var h = window.ds.h, input = h("input", { type: "checkbox", role: "switch", "aria-label": sw.label });
    input.checked = !!sw.on;
    input.addEventListener("change", function () {
      input.disabled = true;
      Promise.resolve().then(function () { return save(input.checked); }).then(function () { input.disabled = false; }, function (e) {
        input.checked = !input.checked; input.disabled = false;
        fail(e);
      });
    });
    return h("label", { class: "switch", title: sw.help || null }, [input, sw.text === false ? null : sw.text || sw.label]);
  }
  function linkText(a) {
    var ext = /^https?:/.test(a.href || "");
    return (a.site ? a.site + (a.text ? " · " + a.text : "") : a.text || "") + (ext || a.site ? " ↗" : " →");
  }
  function connAction(a) {
    var h = window.ds.h;
    if (!a) return null;
    if (a.nodeType) return a;
    if (Array.isArray(a)) return h("span", { class: "conn-acts" }, a.map(connAction));
    if (a.run) {
      var b = h("button", { class: "btn is-act", type: "button", text: a.text });
      b.addEventListener("click", function () {
        b.disabled = true; b.classList.add("is-busy");
        Promise.resolve().then(a.run).catch(fail).then(function () { b.disabled = false; b.classList.remove("is-busy"); });
      });
      return b;
    }
    var ext = /^https?:/.test(a.href || "") || !!a.site;
    return h("a", { href: a.href, target: ext ? "_blank" : null, rel: ext ? "noopener" : null, text: linkText(a) });
  }
  function connActionHtml(a) {
    var esc = window.ds.esc;
    if (!a) return "";
    if (typeof a === "string") return a;
    if (Array.isArray(a)) return '<span class="conn-acts">' + a.map(connActionHtml).join("") + "</span>";
    var ext = /^https?:/.test(a.href || "") || !!a.site;
    return '<a href="' + esc(a.href || "#") + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(linkText(a)) + "</a>";
  }
  function conn(c) {
    var h = window.ds.h;
    return h("div", { class: "conn" }, [h("span", { class: "name" }, [c.tone ? h("i", { class: "sync-dot is-" + c.tone, "aria-hidden": "true" }) : null, h("span", {}, [c.name])]),
      ].concat((c.details || []).map(function (d) { return h("span", { class: "det" + (d && d.tone ? " is-" + d.tone : ""), text: d && d.text != null ? d.text : d }); }), [connAction(c.action)]));
  }
  conn.html = function (c) {
    return '<div class="conn"><span class="name">' + (c.tone ? '<i class="sync-dot is-' + c.tone + '" aria-hidden="true"></i>' : "") + "<span>" + c.name + "</span></span>" +
      (c.details || []).map(function (d) { return '<span class="det' + (d && d.tone ? " is-" + d.tone : "") + '">' + (d && d.text != null ? d.text : d) + "</span>"; }).join("") +
      connActionHtml(c.action) + "</div>";
  };
  function conns(holder, rows) {
    holder = _.find(holder);
    var list = (rows || []).map(conn);
    if (holder) { holder.textContent = ""; list.forEach(function (x) { holder.append(x); }); }
    return list;
  }
  function fields(holder, list, o) {
    var h = window.ds.h, edited = {}, groups = {}, w = words(), inputs = [];
    holder = _.find(holder);
    o = o || {};
    var prefix = o.prefix || "f-";
    (list || []).forEach(function (f) { (groups[f.group || ""] = groups[f.group || ""] || []).push(f); });
    function wrong() { return holder ? holder.querySelectorAll('input[aria-invalid="true"]').length : inputs.filter(function (i) { return i.getAttribute("aria-invalid") === "true"; }).length; }
    function tell() { if (o.onChange) o.onChange({ edited: Object.assign({}, edited), wrong: wrong() }); }
    function unitOf(f, n) { return Array.isArray(f.unit) ? window.ds.plural(n, f.unit[0], f.unit[1]) : f.unit; }
    function said(f, n) { return window.ds.number(n, { min: 0, max: f.decimals || 0 }) + (f.unit ? " " + unitOf(f, n) : ""); }
    function plain(v) { return String(v).replace(/[\s\u00a0\u202f]/g, ""); }
    function read(v) { return +plain(v).replace(",", "."); }
    function shown(f, n) { return f.decimals && n != null && !_.english() ? String(n).replace(".", ",") : n; }
    function bounds(f) {
      if (f.min != null && f.max != null) return w.between + window.ds.number(f.min, { min: 0, max: f.decimals || 0 }) + w.and + said(f, f.max);
      if (f.min != null) return w.least + said(f, f.min);
      if (f.max != null) return w.most + said(f, f.max);
      return "";
    }
    var out = Object.keys(groups).map(function (g) {
      return h("div", { class: "group" }, [g ? h("h3", { text: g }) : null].concat(groups[g].map(function (f) {
        var id = prefix + f.key, input = h("input", { id: id, type: "text", inputmode: f.decimals ? "decimal" : "numeric", autocomplete: "off", min: f.min, max: f.max, value: shown(f, f.value) });
        var unit = f.unit ? h("span", { class: "unit", text: unitOf(f, f.value) }) : null;
        inputs.push(input);
        var figure = f.decimals ? new RegExp("^-?\\d+([.,]\\d{1," + f.decimals + "})?$") : /^-?\d+$/;
        function bad(v) { return v !== "" && (!figure.test(plain(v)) || (f.min != null && read(v) < f.min) || (f.max != null && read(v) > f.max)); }
        input.addEventListener("input", function () {
          var v = input.value.trim();
          if (v === "" || read(v) === f.value) delete edited[f.key]; else edited[f.key] = v;
          var no = bad(v);
          if (no) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
          input.classList.toggle("is-changed", f.key in edited && !no);
          if (unit) unit.textContent = unitOf(f, v !== "" && !isNaN(read(v)) ? read(v) : f.value);
          tell();
        });
        if (o.onSave) input.addEventListener("change", function () {
          var v = input.value.trim();
          if (v === "" || bad(v) || read(v) === f.value) return;
          input.readOnly = true; input.setAttribute("aria-busy", "true");
          Promise.resolve().then(function () { return o.onSave(f.key, read(v), f); }).then(function () {
            f.value = read(v); delete edited[f.key]; input.classList.remove("is-changed");
            window.ds.toast({ type: "good", text: w.saved });
          }, function (e) {
            input.value = shown(f, f.value); delete edited[f.key]; input.classList.remove("is-changed"); input.removeAttribute("aria-invalid");
            if (unit) unit.textContent = unitOf(f, f.value);
            fail(e);
          }).then(function () { input.readOnly = false; input.removeAttribute("aria-busy"); tell(); });
        });
        input._dsField = f;
        return h("div", { class: "field" }, [h("label", { class: "lab", for: id, text: f.label }),
          h("div", { class: "help" }, [f.help ? f.help + " " : "", f.default != null ? h("span", { class: "def", text: w.def + said(f, f.default) + bounds(f) + "." }) : null]),
          h("div", { class: "inp" }, [input, unit])]);
      })));
    });
    if (holder) { holder.textContent = ""; out.forEach(function (x) { holder.append(x); }); }
    tell();
    return {
      edited: function () { return Object.assign({}, edited); }, wrong: wrong,
      saved: function () {
        inputs.forEach(function (i) { var f = i._dsField; if (f.key in edited) f.value = read(edited[f.key]); i.classList.remove("is-changed"); });
        edited = {};
        tell();
      }
    };
  }

  function levelOf(l) {
    if (typeof l === "number") return l >= 1 ? "urgent" : l <= -1 ? "quiet" : "normal";
    l = String(l || "normal").toLowerCase();
    return /^(urgent|high|emergency|haute?)$/.test(l) ? "urgent" : /^(discret|quiet|low|basse?)$/.test(l) ? "quiet" : "normal";
  }
  var LEVEL_TONE = { urgent: " is-bad", normal: "", quiet: " is-faint" };
  function levelTag(l) { var k = levelOf(l); return window.ds.h("span", { class: "tag notify-level" + LEVEL_TONE[k], text: words().levels[k] }); }
  var sentSheetMade = null;
  function sentSheet() { return sentSheetMade || (sentSheetMade = window.ds.listSheet()); }
  function notifications(holder, data, o) {
    var h = window.ds.h, w = words();
    holder = _.find(holder);
    data = data || {}; o = o || {};
    var cols = data.columns && data.columns.length ? data.columns : null;
    var linked = !data.phone || data.phone.linked !== false;
    function testButton(way, text) {
      var b = h("button", { class: "btn is-act", type: "button", "data-notify": "test", text: text });
      if (way != null) b.setAttribute("data-way", way);
      if (!linked && (way == null || way === "phone")) b.disabled = true;
      b.addEventListener("click", function () {
        if (!o.onTest) return;
        b.disabled = true; b.classList.add("is-busy");
        Promise.resolve().then(function () { return o.onTest(way); }).then(function (said) {
          window.ds.toast({ type: "good", text: typeof said === "string" && said ? said : w.tested });
        }, fail).then(function () { b.disabled = false; b.classList.remove("is-busy"); });
      });
      return b;
    }
    var out = h("div", { class: "notify" + (cols ? " is-cols" : "") });
    if (data.phone) out.append(conn({ name: data.phone.name || w.phone, tone: linked ? "good" : "bad",
      details: [data.phone.text || (linked ? w.linked : w.unlinked)], action: data.phone.action }));
    var head = h("div", { class: "notify-head" }, [h("h3", { class: "notify-title", text: data.title || w.kinds })].concat(cols ? cols.map(function (c) {
      return h("span", { class: "notify-col", text: c.label });
    }) : []));
    var kinds = (data.kinds || []).map(function (k) {
      var li = h("li", { class: "notify-kind" });
      function ons() { return cols ? cols.map(function (c) { return k.on && k.on[c.key]; }) : [k.on]; }
      function paint() { li.classList.toggle("is-off", !ons().some(Boolean)); }
      function cell(way, on, label) {
        if (on == null) return h("span", { class: "notify-cell" }, [h("span", { class: "notify-none", title: w.never, text: "—" })]);
        return h("span", { class: "notify-cell" }, [settingSwitch({ label: label, on: on, text: false }, function (now) {
          return Promise.resolve(o.onToggle ? o.onToggle(k.key, now, way) : null).then(function () {
            if (cols) { k.on = Object.assign({}, k.on); k.on[way] = now; } else k.on = now;
            paint();
          });
        })]);
      }
      var name = h("span", { class: "notify-name" }, [h("span", { class: "notify-kind-name", text: k.name }), " ", levelTag(k.level)]);
      var cells = cols ? cols.map(function (c) { return cell(c.key, k.on ? k.on[c.key] : null, k.name + " · " + c.label); }) : [cell(undefined, !!k.on, k.name)];
      var box = null;
      if (k.fields && k.fields.length) {
        box = h("div", { class: "notify-fields" });
        fields(box, k.fields, { prefix: "notify-" + k.key + "-", onSave: function (key, value, f) { return o.onSave ? o.onSave(key, value, k.key, f) : null; } });
      }
      cells.concat([name]).forEach(function (x) { li.append(x); });
      if (k.text) li.append(h("span", { class: "notify-text", text: k.text }));
      if (box) li.append(box);
      paint();
      return li;
    });
    out.append(head, h("ul", { class: "notify-kinds" }, kinds));
    if (data.sent) {
      out.append(h("h3", { class: "notify-title", text: w.sent }));
      var byWay = {}, last = window.ds.cut(data.sent, data.last);
      (cols || []).forEach(function (c) { byWay[c.key] = c.label; });
      var sentList = function (list) {
        return h("ul", { class: "notify-sent" }, list.map(function (s) {
          return h("li", null, [h("span", { class: "notify-when", text: window.ds.ago(s.t, "long") + (s.way && byWay[s.way] ? " · " + byWay[s.way] : "") }),
            h("span", { class: "notify-what", text: s.title || "" }), levelTag(s.level)]);
        }));
      };
      out.append(data.sent.length ? sentList(last) : h("p", { class: "notify-empty", text: w.none }));
      var more = window.ds.seeAll(null, { count: data.sent.length, shown: last.length, words: w.sentWords, onOpen: function (b) {
        sentSheet().show({ sub: w.notifications, title: w.sent, list: h("div", { class: "settings" }, [sentList(data.sent)]) }, b);
      } });
      if (more) out.append(more);
    }
    var tests = cols ? cols.filter(function (c) { return c.test; }).map(function (c) { return testButton(c.key, c.test); }) : [testButton(undefined, data.test || w.test)];
    if (o.onTest && tests.length) out.append(h("div", { class: "notify-acts" }, tests));
    if (holder) holder.replaceChildren(out);
    return out;
  }
  var SHOWCASE = "https://alexispaoleschi-ds.onrender.com/";
  function aboutLine(o) {
    o = o || {};
    var h = window.ds.h, v = String(o.version || "").trim();
    if (/^[0-9a-f]{12,}$/i.test(v)) v = v.slice(0, 7);
    var head = [o.app || "", v ? "version " + v : ""].filter(Boolean).join(" · ");
    return h("p", { class: "about-line" }, [head ? head + " · " : null,
      h("a", { href: SHOWCASE, target: "_blank", rel: "noopener", text: "design system" + (window.ds.release ? " " + window.ds.release : "") })]);
  }
  window.ds.switch = settingSwitch; window.ds.conn = conn; window.ds.conns = conns; window.ds.fields = fields; window.ds.notifications = notifications;
  window.ds.aboutLine = aboutLine;
})();
window.ds.release = "13.3.0";
