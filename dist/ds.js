/* ds 8.35.0 · github.com/AlexisPaoleschi/ds · do not edit this copy, change the ds repo */
/* The core every bundle of ds starts with (ds.js, ds-photo.js, ds-site.js): the small helpers its modules share, written
   once. A page that links several bundles keeps the first core, so that its listeners are wired once.
   Public: ds.h(tag, attrs, kids) builds a node: attrs.class, attrs.text, attrs.style, on… as real listeners (an inline
   handler would be blocked by a strict page), anything else as an attribute (an href or a src that would run a script
   is left out); null and false are skipped, strings become text. ds.esc(text) makes a text harmless in HTML written as a string. ds.ico(name, cls) is an icon of the sprite, or of the icons' file beside the script
   when the page has no sprite (ds.ico.html(name, cls) the same as HTML).
   ds.day works with Paris's days, written "2026-11-09" and counted at noon UTC so that no clock change moves them:
   today(), key(date), at(key) (its Date), add(key, n), weekStart(key) (its Monday), format(key, options), hour(date) (the
   hour at Paris, 0 to 23, now when no date is given), addMonths(key or month, n) (a month "2026-11" moved by n months,
   or a day moved by n months and kept inside its month: the 31st of January plus one month is the 28th or 29th of
   February), monthEnd(month or key) (the month's last day, "2026-11-30") and diff(from, to) (the days from one to the
   other, negative when to comes first).
   On an iPhone or an iPad, the page's viewport gets maximum-scale=1 so that touching a field never zooms (pinching still does).
   For ds's own modules, ds._: english(), words(table), table(own) (a module's words over the shared ones), el(name, cls,
   kids) (kids: a text, a node or a list), find(element or selector), read(key, session) and write(key, value, session)
   (the device's storage, which may refuse), reduced() (less motion asked), ms(text) (a duration token in ms), tone(c)
   (a colour given as a token's name, "--c-bleu", or as a value), intl(kind, locale, options) (an Intl formatter, made
   once for those options: intl("NumberFormat", "fr-FR", {…}).format(n)), and the layers: what covers the page (a window, a sheet,
   the photo viewer, the phone's drawer, a date picker's popover, the site's phone menu) is opened with layer({el, close,
   trap, loose}) (el: the element, or a function that finds it) and closed with unlayer(layer). Escape closes the top layer only; Tab goes round inside it when it traps
   (trap: false for a popover; loose: only while the focus is inside, as in a sheet whose picker floats outside it). */
(function () {
  "use strict";
  if (window.ds && window.ds._) return;
  var ds = window.ds = window.ds || {};
  var SVGNS = "http://www.w3.org/2000/svg", TZ = "Europe/Paris";

  // An iPhone or an iPad zooms the page into a field whose text is under 16px, and stays zoomed when the field is left.
  // maximum-scale=1 on the viewport stops that, and iOS still lets the fingers pinch to zoom (it ignores the limit for
  // them); Android does not, so only iOS gets it. An iPad that says it is a Mac is told by its touch screen.
  (function () {
    var m = document.querySelector('meta[name="viewport"]'), ua = navigator.userAgent || "", platform = navigator.platform || "";
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(platform) && navigator.maxTouchPoints > 1);
    if (ios && m && !/maximum-scale/.test(m.content)) m.content = m.content + ", maximum-scale=1";
  })();

  // the page's language, read each time, so that a page that changes it is followed
  function english() { return /^en\b/i.test(document.documentElement.lang || ""); }
  // the words every module says; a module's own table adds to them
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
  // an element with its class and either its text or its children (null and false skipped)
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
      // an address that would run a script is left out (a link built from data: a note, a merchant's site)
      else if (/^(href|src|action|formaction)$/.test(k) && /^\s*(javascript|vbscript|data:text\/html)/i.test(String(v).replace(/[\u0000-\u001f]/g, ""))) continue;
      else node.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach(function (c) {
      if (c == null || c === false) return;
      node.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    });
    return node;
  }
  // Selecta has no sprite in its pages, only the icons' file beside this script (ds-9.0.0.js, icons-9.0.0.svg): #i-name
  // alone drew nothing there (9.0.0)
  var here = (document.currentScript && document.currentScript.src || "").split(/[?#]/)[0];
  var version = (here.match(/-(\d+\.\d+\.\d+)\.js$/) || [])[1];
  var file = here && here.replace(/[^/]*$/, "") + (version ? "icons-" + version + ".svg" : "icons.svg");
  function icoRef(name) {
    var sprite = document.getElementById("ds-icons") || document.getElementById("i-" + name) || document.querySelector('script[src*="ds-icons"]');
    return (sprite || !file ? "" : file) + "#i-" + name;
  }
  // the same as HTML, for a page that writes strings
  function icoHtml(name, cls) { return '<svg class="ico' + (cls ? " " + esc(cls) : "") + '" aria-hidden="true"><use href="' + esc(icoRef(name)) + '"/></svg>'; }
  function ico(name, cls) {
    var svg = document.createElementNS(SVGNS, "svg"), use = document.createElementNS(SVGNS, "use");
    svg.setAttribute("class", "ico" + (cls ? " " + cls : ""));
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", icoRef(name));
    svg.appendChild(use);
    return svg;
  }

  // the device's storage, which a private window or a strict browser may refuse: null, and nothing kept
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
  // a duration token as milliseconds: ".3s", "400ms" (300 when it cannot be read)
  function ms(text) {
    var v = parseFloat(text);
    if (isNaN(v)) return 300;
    return /ms\s*$/.test(text) ? v : v * 1000;
  }
  function tone(c) { return /^--/.test(c) ? "var(" + c + ")" : c; }

  // a date's or a figure's formatter (Intl.DateTimeFormat, Intl.NumberFormat), made once for each language and options
  // and kept: making one costs far more than using it (Safari above all), and a list of operations writes hundreds of
  // dates and amounts (21 November 2026: 386 made each time Bank's Opérations tab was opened)
  var formatters = {};
  function intl(kind, locale, options) {
    var k = kind + "|" + locale + "|" + JSON.stringify(options || {});
    return formatters[k] || (formatters[k] = new Intl[kind](locale, options));
  }

  // Paris's days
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
  // a month moved by n months ("2026-11", -1 gives "2026-10"); a day keeps its number, or its month's last day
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

  // the layers over the page, the last one on top
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  var layers = [];
  function focusables(box) {
    return [].filter.call(box.querySelectorAll(FOCUSABLE), function (x) { return x.getClientRects().length > 0; });
  }
  function unlayer(l) { var i = layers.indexOf(l); if (i >= 0) layers.splice(i, 1); }
  function layer(l) { unlayer(l); layers.push(l); return l; }
  function top() { return layers[layers.length - 1] || null; }
  // a window closes on a click on what lies around it (its veil) only when the press began there too: a press in the
  // window let go outside it (a word selected in a field, a slip of the hand) is no click on the veil (7 December 2026:
  // « il faudrait qu'il y ait un clic poussé et relevé en dehors pour que ça sorte »). around(target) says whether a
  // target is the veil; close runs on such a click. A press outside let go inside is no click on the veil either: the
  // browser gives such a click to what holds both, the veil. A click without a press (from a script) still closes.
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
  // Tab goes round inside the box, never to the page behind it
  function trap(e, box) {
    var list = focusables(box), at = document.activeElement;
    if (!list.length) { e.preventDefault(); return; }
    var first = list[0], last = list[list.length - 1];
    if (!box.contains(at)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    else if (e.shiftKey && (at === first || at === box)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  }
  // on <html>, after the element that has the focus: a field that takes its own Escape (a picker's search) keeps it
  document.documentElement.addEventListener("keydown", function (e) {
    var l = top();
    if (!l || e.defaultPrevented) return;
    if (e.key === "Escape") {
      if (l.close) { e.preventDefault(); l.close(); }
    } else if (e.key === "Tab" && l.trap !== false) {
      // el may be a function, for a layer its page draws again (the drawer's panel)
      var box = typeof l.el === "function" ? l.el() : l.el;
      if (box && (!l.loose || box.contains(document.activeElement))) trap(e, box);
    }
  });

  /* _.giveBack(el): the focus back to what opened a sheet, a window or the viewer. After a press (a finger, the mouse) it
     draws no ring, which stayed on « + Nouvelle fiche » once its sheet was closed with a tap; after a key it does, and
     a key pressed on it then shows it (9.0.0) */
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

  /* _.screenImages(root, wait): once the images of root (the page) that the first screen shows are in, or have failed,
     wait ms at most (3 s): a page's loader goes then, so that the page shows once, whole, instead of its photos coming
     one by one (7.3.0). An image under the loader still loads: the loader covers it, the page is drawn. */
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

  /* ds.today(): Paris's day, "2026-11-12", whatever the device's clock says (the same as ds.day.today()). */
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
/* Design system: the behaviour every app shares.
   ds.toast({type, text, action, duration, key}) shows a passing message at the bottom right (above the tab bar on a phone)
   and returns a handle to change it (update) or take it away (close); a key keeps one bubble per subject: the next
   message with the same key changes it (a wait that becomes its answer) instead of piling up.
   type: "good" (done, 4 s), "info" (5 s), "busy" (until changed), "bad" (stays until closed); an action keeps it 8 s.
   ds.confirm({title, text, ok, danger, value}) asks in a window instead of the browser's boxes (see below).
   ds.when(t), ds.ago(t) and ds.soon(t) say a time in words, in Paris's time; ds.date(t, style) writes a date;
   ds.number(n) and ds.money(n) write figures; ds.api(method, url, body) asks the app's server; ds.h and ds.ico build
   nodes, ds.esc makes a text harmless in HTML; ds.compact writes a short figure; ds.avatar a logo with its
   initial; ds.fold keeps foldable sections as left; ds.route and ds.seek follow the address after #. Rows that open, forms
   that ask before deleting and the messages left after a redirect work by themselves (see below).
   The tools' own behaviours (the filters' drawer, the sources' state, the syncs, the header's wheel, a source that
   failed) are in ds-tools.js (src/tools.js), which Bank and Studio link after this file.
   Their own words follow the page's language, <html lang>: English for "en…", French otherwise. */
(function () {
  "use strict";
  var _ = window.ds._, english = _.english, h = window.ds.h;
  var LIFE = { good: 4000, info: 5000, busy: 0, bad: 0 };
  var WORDS = _.table({
    fr: { confirm: "Confirmer",
          never: "jamais", today: "aujourd'hui", yesterday: "hier", tomorrow: "demain", on: "le ", at: " à ", now: "à l’instant",
          ago: function (x) { return "il y a " + x; }, soon: "dans un instant", in: function (x) { return "dans " + x; },
          restart: "Le serveur redémarre (mise à jour en cours).", offline: "Le serveur ne répond pas : réessaie dans un instant." },
    en: { confirm: "Confirm",
          never: "never", today: "today", yesterday: "yesterday", tomorrow: "tomorrow", on: "on ", at: " at ", now: "just now",
          ago: function (x) { return x + " ago"; }, soon: "in a moment", in: function (x) { return "in " + x; },
          restart: "The server is restarting (an update is on its way).", offline: "The server does not answer: try again in a moment." }
  });
  // read when a message or a window opens, so that a page that changes its language is followed
  function words() { return _.words(WORDS); }
  var stack = null, live = [], said = {};
  // the bubbles' place, made once the page is there, with two lines read aloud that stay in it from the start: a
  // screen reader follows a region that was already on the page, not always one added with its words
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
  // what a bubble says goes to the line read aloud: emptied first, so that the same words are read again
  function say(text, alert) {
    holder();
    var region = alert ? said.alert : said.polite;
    region.textContent = "";
    setTimeout(function () { region.textContent = text; }, 50);
  }
  // the longest of an element's transitions, in milliseconds (0 when it has none, or when motion is reduced)
  function lasts(el) {
    return Math.max.apply(null, getComputedStyle(el).transitionDuration.split(",").map(function (v) {
      return (parseFloat(v) || 0) * (/ms\s*$/.test(v) ? 1 : 1000);
    }));
  }
  function toast(opts) {
    opts = opts || {};
    // the same subject (key: a wait that turns into its answer) or the same words again change the message already there
    // instead of piling up
    for (var i = 0; i < live.length; i++) if (opts.key ? live[i].key === opts.key : live[i].text === opts.text) return live[i].update(opts);
    var el = document.createElement("div"), t = { el: el, key: opts.key || null, text: opts.text, life: 0, timer: null, gone: false };
    el.innerHTML = '<span class="mark" aria-hidden="true"></span><span class="txt"></span>' +
      '<button type="button" class="act" hidden></button><button type="button" class="toast-close" aria-label="' + words().close + '"></button>';
    // the sprite's cross, in the middle of its square, as every cross of the design system
    el.querySelector(".toast-close").appendChild(window.ds.ico("close"));
    el.querySelector(".toast-close").onclick = function () { t.close(); };
    // the countdown waits while the pointer, a finger or the keyboard is on the message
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
      // read aloud by the lines that stay on the page; a message that went wrong at once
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
      // taken away once its fade is over, however long the theme makes it
      setTimeout(function () { el.remove(); }, lasts(el) + 20);
    };
    holder().appendChild(el);
    live.push(t);
    // three at most: the oldest goes
    while (live.length > 3) live[0].close();
    return t.update(opts);
  }
  // ds.confirm({title, text, ok, danger, value, placeholder, inputmode, autocomplete, maxlength, wrong, check}) asks in a
  // window of the design system and answers with a promise:
  // false when cancelled, true when confirmed, or the typed text when the window has a field (value).
  // inputmode "numeric" keeps digits alone in it, as in every field of figures (validate.js). wrong(text) (8.23.0) says
  // what is wrong with the typed text (« Un code de 4 à 8 chiffres »), or nothing: the window stays open, the words in
  // red under the field until it changes (Bank's code received by SMS: a code a bank refuses is never typed again).
  // check: a box under the field, or under the text ({label, checked}, Bank's « Seulement cette opération »); the answer
  // is then {value, checked}, value being the typed text (or true), and still false when cancelled.
  // A dangerous answer (danger) starts on « Annuler » (Cancel), so Enter never deletes by mistake.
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
      // the answer, with the box when there is one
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
        // a code received by SMS: the figures' keyboard, and the phone offering the code it just got
        if (opts.inputmode) input.inputMode = opts.inputmode;
        if (opts.autocomplete) input.setAttribute("autocomplete", opts.autocomplete);
        if (opts.maxlength) input.maxLength = opts.maxlength;
      }
      var before = document.activeElement, box = veil.firstChild, stilled = [];
      // the top layer: Escape cancels it, and Tab goes round inside it, never to the page behind
      var top = _.layer({ el: box, close: function () { end(false); } });
      function end(answer) {
        _.unlayer(top);
        document.removeEventListener("keydown", key, true);
        stilled.forEach(function (x) { x.inert = false; });
        veil.remove();
        _.giveBack(before);
        done(answer);
      }
      // the typed text, unless wrong says what is wrong with it: then the window stays, the words under the field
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
      // Enter in its field answers with the text
      function key(e) {
        if (e.key === "Enter" && input && document.activeElement === input) { e.preventDefault(); answer(); }
      }
      ok.onclick = answer;
      no.onclick = function () { end(false); };
      // around the question, a press and its release both outside it cancel it
      _.aroundClick(veil, function (t) { return t === veil; }, function () { end(false); });
      document.addEventListener("keydown", key, true);
      // the page behind no longer answers, to a pointer, the keyboard or a screen reader; the bubbles still do
      [].forEach.call(document.body.children, function (x) {
        if (!x.inert && !x.classList.contains("toasts")) { x.inert = true; stilled.push(x); }
      });
      document.body.appendChild(veil);
      if (input) { input.focus(); input.select(); } else (opts.danger ? no : ok).focus();
    });
  }

  /* ds.when(t): « aujourd'hui à 6h00 », « hier à 21h04 », « le 1er nov. à 9h00 » (« today at 6:00 »… in English);
     ds.ago(t): « à l’instant », « il y a 3 min », « il y a 1 h », « il y a 2 h 5 min » up to six hours, then as when;
     ds.soon(t): « dans 12 min » within the hour, then as when. A span is rounded to the minute first, then split into
     hours and minutes, and written as the journal writes a duration (8.5.1): never « 1h00 », « 1h60 » nor « 1h30 », which
     say a time of day.
     t: a Date, an ISO text, or a number of milliseconds (or of seconds, below 10^12). The days are Paris's days.
     The style "long" (8.5.0), for a settings page where a date stands alone in a sentence, writes the month whole and the
     year when it is not this one: ds.when(t, "long") « le 30 novembre à 6h05 », « le 3 janvier 2027 à 6h05 »;
     ds.ago(t, "long") and ds.soon(t, "long") fall back on it. Never « 30/11/2026 » nor « 06h05 ». */
  var TZ = "Europe/Paris";
  function date(t) { return t instanceof Date ? t : new Date(typeof t === "number" && t < 1e12 ? t * 1000 : t); }
  _.date = date;
  // a date that cannot be read is written « — », as a missing figure is, instead of stopping the page
  function unreadable(t) { return isNaN(date(t).getTime()); }
  var dayKey = window.ds.day.key;
  function clock(d) {
    var parts = _.intl("DateTimeFormat", "fr-FR", { timeZone: TZ, hour: "numeric", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
    var h = +parts.find(function (p) { return p.type === "hour"; }).value, m = parts.find(function (p) { return p.type === "minute"; }).value;
    return english() ? h + ":" + m : h + "h" + m;
  }
  /* ds.time(t, {pad}): the time of day at Paris, « 9h05 » (« 9:05 » in English); pad writes « 09h05 ». « — » when t cannot
     be read, "" when there is none. */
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
    // the year of a day that is not in this one (the short style too since 9.0.0: « le 18 avr. 2025 à 6h05 »)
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
  /* a span of seconds in words, rounded to the minute, then split (8.5.1): « 3 min », « 1 h », « 1 h 30 min », as the
     journal writes a duration; null from six hours, where the moment itself is said. It split first and rounded the
     minutes after, which wrote « 1h00 » in the half-minute after each hour and « 1h60 » in the one before the next. */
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
  // within the hour once rounded: 59 min 31 s is the moment itself, never « dans 60 min »
  function soon(t, style) {
    if (!t) return words().never;
    if (unreadable(t)) return "—";
    var w = words(), s = (date(t) - Date.now()) / 1000;
    if (s < 60) return w.soon;
    var m = Math.round(s / 60);
    return m < 60 ? w.in(m + " min") : when(t, style);
  }

  /* ds.date(t, style, {year}): a date in words, Paris's day: "long" « 9 novembre 2026 » (the default), "weekday"
     « lundi 9 novembre », "month" « novembre 2026 », "short" « 09/11/26 », "day" « 9 nov. » ("row" the same), or Intl's own
     options; the first of a month is « 1er » in French. A day and its month say their year when it is not this one
     (9.0.0, « oui pour l'année, seulement si ce n'est pas l'année courante » : « 18 avr. 2025 »); year: false never
     writes it (a date under a title that says it), year: true always does. A day without its time ("2026-11-09", or a
     month "2026-11") stays that day wherever the device is. */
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

  /* ds.number(n, decimals) and ds.money(n, {currency, signed, decimals}): French figures, the thousands set apart by a
     space the fonts draw (French uses a narrow one that Archivo and IBM Plex Mono do not); money: « −1 234,56€ », « +12€ »
     with signed, « 12,00 USD » for another currency, « — » for no figure.
     Both take {decimals} (as many always), or {min, max} (« 12,5 » and « 12,25 » with min 0 and max 2; Bank's unit prices
     with min 2 and max 4), and {signed}: « + » before a gain, « − » (the minus sign, not a hyphen) before a loss.
     ds.percent(ratio, {decimals, signed}): a share, « 12 % » for 0.12 (« 12% » in English), whole by default. */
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
    // a sign written apart, so that a loss shows the minus sign; without signed, as the browser writes it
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

  /* ds.api(method, url, body): the app's server, as JSON. Its header against forged requests is the one its <html> names,
     data-api="X-Bank" (sent as X-Bank: 1). An ended session goes back to /login; an error says the server's own words. */
  /* ds.api(method, url, body, {retry}): besides the header named by <html data-api>, a Spring page's CSRF token
     (<meta name="_csrf"> under the header of <meta name="_csrf_header">) goes with everything but a GET. A GET that meets
     the server restarting (the platform's 502, 503 or 504, or no answer at all, below) tries again every 3 s for a minute, as a deploy takes;
     {retry: false} says no. An ended session (401, or a request sent on to a sign-in page, as Spring does) goes to the
     sign-in page, the page's address kept to come back to it after. An error says the server's own words (detail, or
     error.message) and carries err.status and err.code (the server's code, e.g. "tool_error"). */
  /* ds.api(method, url, body, {retry, headers, keepalive, progress, cache}), as found by the apps:
     body: an object goes as JSON; a form's fields (FormData, URLSearchParams) or a file (Blob) go as they are (Selecta's
     uploads). headers: more of them. keepalive: the request outlives the page (a notice marked read as the page closes).
     progress(loaded, total): told as an upload goes (sent then by XMLHttpRequest, which tells it; fetch does not).
     cache: fetch's cache mode, "no-store" unless told; "default" lets a server that sends an ETag with "no-cache"
     answer an unchanged read with a 304 of a few bytes (Studio's bases).
     Only the platform's own page (Render's 502, 503 or 504, not JSON) or no answer at all is taken for a restart and
     tried again; an error the app itself answers with, JSON, is the app's (Studio's 502 « tool_error »). When the tries
     run out: err.code "restart" (the platform's page) or "offline" (no answer), with words that say so.
     Every error carries err.status, err.code (the server's error.code, code or reason) and err.body (its JSON). */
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
    // FastAPI's list of what a request lacked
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
    // the answer as {status, ok, url, redirected, text}, by fetch, or by XMLHttpRequest when an upload is followed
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
        // the platform's page in place of the app's answer: the app is restarting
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
        // no answer at all: the server is down a moment, or the network
        if (left > 0) { left -= 1; return wait(3000).then(once); }
        throw failure(words().offline, 0, "offline");
      });
    }
    return once();
  }
  // back from the sign-in page, the page opens where it was left
  function cameBack() {
    var was = _.read(AFTER_LOGIN, true);
    _.write(AFTER_LOGIN, null, true);
    if (!was) return;
    // another page of the app (its settings): opened instead, when this one was only where the sign-in came back to
    if (was.charAt(0) === "/" && was.charAt(1) !== "/" && was.split("#")[0] !== location.pathname + location.search) { if (!location.hash) location.replace(was); return; }
    if (location.hash) return;
    var hash = was.indexOf("#") >= 0 ? was.slice(was.indexOf("#")) : "";
    if (hash && was.split("#")[0] === location.pathname + location.search) {
      history.replaceState(null, "", hash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
  }

  // ds.h, ds.esc and ds.ico are the core's (src/core.js), shared with ds-photo.js and ds-site.js

  /* ds.compact(n): a figure that must stay short, « 9 850 », « 57,9k », « 578k », « 1,2M » (« 57.9k » in English). */
  function compact(n) {
    if (n == null || isNaN(n)) return "";
    var a = Math.abs(n), lang = english() ? "en-GB" : "fr-FR";
    function f(x, d) { return _.intl("NumberFormat", lang, { maximumFractionDigits: d }).format(x).replace(/ /g, " "); }
    if (a < 10000) return number(n, 0);
    if (a < 100000) return f(n / 1000, 1) + "k";
    if (a < 1000000) return f(n / 1000, 0) + "k";
    return f(n / 1000000, a < 10000000 ? 1 : 0) + "M";
  }

  /* ds.avatar(holder, {name, src}, {cls}): a merchant's or a person's logo, its initial underneath while the image comes, or
     if it never does; drawn into holder (its content replaced), or only returned with holder null. */
  function avatar(holder, data, o) {
    data = data || {}; o = o || {};
    var name = data.name, src = data.src, cls = o.cls;
    var span = h("span", { class: "avatar" + (cls ? " " + cls : ""), "aria-hidden": "true" }, [String(name || "?").trim().charAt(0).toUpperCase() || "?"]);
    if (src) {
      var img = h("img", { src: src, alt: "", loading: "lazy" });
      img.addEventListener("error", function () { img.remove(); });
      span.appendChild(img);
    }
    holder = _.find(holder);
    if (holder) holder.replaceChildren(span);
    return span;
  }

  /* Foldable sections: <details class="fold" data-fold="key"> open as the device left them, each change remembered under
     ds-fold:<key>. On loading, and again with ds.fold(holder) once a page draws them anew. */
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

  /* A card folded by its own title, as Studio's: ds.foldCard(card, key, {open}) makes the card's title (its .ct) a
     button, reached with Tab and pressed with Enter or Space, that folds the card: folded, the card keeps only its title
     (.card.is-folded) and the title's chevron turns (.ct.fold, card.css). Kept under ds-fold:<key>, as a details.fold
     is; open says how a card the device knows nothing of starts (open, unless false). What acts inside the title (a
     period's menu, a button, a link) acts and folds nothing. Returns {open(), close(), toggle(), isOpen()}, the same
     one when called again on the same card (a page that draws its cards anew calls it on the new ones); ds.seek opens
     a folded card around what it brings into view. */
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
    // a click on what the title holds that acts is that control's, not the fold's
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

  /* Figures that must show whole in narrow tiles (Bank's sums on a phone): in every .tiles (8.7.2: a figure broke inside,
     « 57 / 900 », outside the .is-shrink it then took, gone in 9.0.0), or in a holder
     given to ds.fitFigures(holder), a tile's figure (dd), on one line, too long for its tile gets smaller, a pixel at a time, down to ds's
     smallest text (the small capitals' size, never below); still too long there, it goes on two lines rather than be cut. Again when the
     tiles change width (a turned phone, a view shown) and whenever the page draws them anew. */
  var least = null;
  function floor() {
    if (least == null) least = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--type-smallcaps-size")) || 11;
    return least;
  }
  // a figure too long for its tile: the largest of the sizes a pixel apart under its own (down to the smallest text) at
  // which it holds, found in a few steps, halving the choice each time, instead of trying each one and measuring the page
  // after each; still too long at the smallest, it goes on two lines
  // whether the figure's own line (its figure and its unit; not the line that compares under it, which wraps) runs past
  // its tile, to a fraction of a pixel (8.6.0: scrollWidth, in whole pixels, let a figure 0,2px too long end in « … »)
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
    // hidden (another view, a folded card): fitted when it shows, the watcher seeing its width come
    if (!holder.getClientRects().length) return;
    var list = holder.querySelectorAll(".tile dd");
    // every figure back to its own size first, then every width read at once: the page is measured once, not once a figure
    list.forEach(function (dd) { dd.style.fontSize = dd.style.whiteSpace = dd.style.overflowWrap = ""; });
    [].filter.call(list, function (dd) { return dd.clientWidth && over(dd); }).forEach(shrinkFigure);
  }
  // the tiles a change brings, or draws anew: only those are fitted again (21 November 2026: every tile of every view
  // was, each time Bank drew its three figures over the operations)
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

  /* Whole rows that open: a row (tr.is-link, a tile .tile.is-link, or any [data-row-link]) holding a link a.row-link, or a data-href, opens it on a
     click anywhere in it (a tile holding a button.row-link presses it, 9.0.0), but not on its own buttons, fields or links, not at the end of a text selection; Ctrl, ⌘ or the
     middle button open it in a new tab, as a link would. By delegation: rows drawn later work too. A row with neither link
     nor data-href is left to the page (Bank opens its sheet). On iPhone a stretched link does not cover a table row: hence this. */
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
    // a tile that filters (its button.row-link, aria-pressed, 9.0.0): a click anywhere on it presses its button
    if (r && r.button) { r.button.click(); return; }
    if (!r || !r.href) return;
    if (e.metaKey || e.ctrlKey) { window.open(r.href, "_blank", "noopener"); return; }
    if (r.link) r.link.click(); else location.href = r.href;
  });
  /* The cross of a search field (.search-field > .search-clear): it empties the field, tells the page as typing would
     (an « input » event), and gives the field its focus back */
  document.addEventListener("click", function (e) {
    var x = e.target.closest && e.target.closest(".search-field > .search-clear");
    var field = x && x.parentNode.querySelector("input");
    if (!field) return;
    e.preventDefault();
    field.value = "";
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.focus();
  });
  /* The « i » of a search field (.search-field > .search-info): a tap or a click keeps its help open (.is-open) until a tap
     elsewhere or Escape; hover and focus show it already, by the stylesheet */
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
  /* The chevron of a panel's line with lines under it (.side .frow > .filter-more): it shows or hides the .fsub that
     follows its line, and says so (aria-expanded). A page that draws its panel again keeps the state itself: its own
     click handler, on the panel, runs first and reads aria-expanded before it turns */
  document.addEventListener("click", function (e) {
    var more = e.target.closest && e.target.closest(".side .frow > .filter-more");
    if (!more) return;
    var sub = more.parentNode.nextElementSibling, open = more.getAttribute("aria-expanded") !== "true";
    more.setAttribute("aria-expanded", String(open));
    if (sub && sub.classList.contains("fsub")) sub.hidden = !open;
  });
  /* A tap on the tab already shown in an app's bar of tabs (.tabs.is-bar, its tab aria-selected), as a phone's apps do: the
     page goes back to its top (« quand je clique sur un onglet alors que je suis déjà dessus, ça remonte tout en haut »,
     23 November 2026). Read as the click starts (capture), before the page's own handler draws its tabs again. */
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

  /* ds.route(onRoute): the address after # as the page's state. « #analyse/patreon-alexis/derniers-membres?compte=hb » gives
     onRoute({parts: ["analyse", "patreon-alexis", "derniers-membres"], query: {compte: "hb"}}), at once and at every change
     (back, a link). ds.route.go(parts, query, {push}) writes it without the page jumping, replacing by default so that Back
     does not walk through every filter; with push, a step of history of its own that the page follows (hashchange). ds.seek(anchor, {block}) brings [data-anchor="anchor"] (or the element given) into
     view, at the top or {block: "center"} (a table's row), opens the foldable sections around it, and lights it a moment. Back from the sign-in page, the address left is found again (ds.api keeps it). */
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
    // push: a step of its own in the history, the page told as by a link (hashchange); else the address changes quietly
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

  /* A form that deletes for good asks first: <form data-confirm="Supprimer ce client ? Cette action est irréversible."
     data-confirm-ok="Supprimer"> asks in ds.confirm (the question up to « ? » as its title, the rest as its text), never in
     the browser's box. Any form sent then shows its button busy (.btn.is-busy) until the page changes, so that a second
     click sends nothing twice; a form the page sends itself (its own submit listener stopped it) is left alone. */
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
  // back with the browser's Back, the page comes from its cache: its buttons are no longer busy
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    document.querySelectorAll(".btn.is-busy").forEach(function (b) { b.classList.remove("is-busy"); b.disabled = false; });
    document.querySelectorAll("form[data-confirmed]").forEach(function (f) { f.removeAttribute("data-confirmed"); });
  });

  /* The messages a server leaves for the page after a redirect, as <template data-toast data-type="good" data-text="…"
     data-action-label="Rouvrir" data-action-form="reopen">, shown on arrival in the bubble; the action, if any, sends that
     form of the page. Selecta's way, for any app that answers forms with a redirect. */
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
    // a page that draws its tiles again: their figures are fitted once it is done
    new MutationObserver(function (changes) {
      shrinking(changes).forEach(fitFigures);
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
  window.ds.avatar = avatar;
  window.ds.fold = fold;
  window.ds.foldCard = foldCard;
  window.ds.fitFigures = fitFigures;
  window.ds.route = route;
  window.ds.seek = seek;
})();
/* The small tools every app wrote for itself, once (the audit of 23 November 2026: Bank, Studio and Selecta each had their
   copy, some two or five).
   ds.text: fold(text) (accents and capitals aside, « Café » is « cafe »), matches(text, query) (every word of the query in
   the text, folded), compare(a, b) (the page's language's order, « Élodie » with the E, « 10 » after « 9 »), slug(text)
   (« Ce qui rapporte » gives « ce-qui-rapporte »).
   ds.plural(n, one, many) the word for n (« opération », « opérations »; many is one + « s » when not given);
   ds.count(n, one, many) the figure and its word (« 3 opérations »); ds.list(items, {or}) « Léa, Irina et Zoé »;
   ds.duration(days) « 3 jours », « 2 mois », « 1 an et 3 mois »; ds.every(seconds) « toutes les heures », « toutes les
   2 h » (a span spaced, 8.6.0), « toutes les 30 min », « toutes les minutes »; ds.since(t) the time gone by, « 3 min », « 1 h », « 2 h 5 min » (rounded
   to the minute, then split, as ds.ago, 8.5.1), "" just now, null from six hours;
   ds.date(key, "relative") « aujourd’hui », « demain », « hier », « dans 3 jours », « il y a 3 jours »;
   ds.date(key, "heading") a day over its rows, « Aujourd’hui », « Hier », « Vendredi 6 novembre » (its year when not this one).
   ds.store.get(key, fallback) and ds.store.set(key, value): a choice kept on the device as JSON (null takes it away); a
   private window that refuses keeps nothing and gives back the fallback. {session: true} keeps it for the visit only.
   ds.poll(fn, {every, until, now}): fn every so often while the page is seen (never two at once), again as soon as the
   page is seen again if its time has come; until: a time (ms) or a test that ends it; now: once at once. Gives back
   {stop(), now()}. ds.onSeen(fn, {after}): fn when the page is seen again after being away at least after ms.
   ds.boot: the first loading in the middle of the page (.boot, with its .boot-title and .boot-text): say(title, text),
   done({images, wait}) (once the images the first screen shows are in, those of images, the page by default, wait ms
   at most, 3 s: it fades, then is hidden; a promise, 7.3.0), fail(title, why, retry) (its failed look, and a
   « Réessayer » button that reloads the page or runs retry), shown().
   ds.ext(url, text, {cls}): a link to another site, in a new tab, only for an https address; plain text otherwise.
   ds.delta(n, {format, decimals, min, max, unit, invert}): a change, signed and in its tone (.delta, is-good when it
   rose, is-bad when it fell, the other way round with invert), « 0 » without a tone (8.6.0: « ±0 », against the study of
   the tiles); format "money", "percent" or a
   number (the default); ds.delta.html(n, o) the same as HTML for a page that writes strings. */
(function () {
  "use strict";
  var ds = window.ds, _ = ds._, english = _.english;

  /* ---------- text ---------- */
  function fold(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function matches(text, query) {
    var hay = fold(text);
    return fold(query).split(/\s+/).filter(Boolean).every(function (w) { return hay.indexOf(w) >= 0; });
  }
  function compare(a, b) {
    return _.intl("Collator", english() ? "en" : "fr", { sensitivity: "base", numeric: true }).compare(String(a == null ? "" : a), String(b == null ? "" : b));
  }
  function slug(t) { return fold(t).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  ds.text = { fold: fold, matches: matches, compare: compare, slug: slug };

  /* ---------- words ---------- */
  // French counts 0 and 1 as one; English only 1
  function plural(n, one, many) { var single = english() ? Math.abs(n) === 1 : Math.abs(n) < 2; return single ? one : many || one + "s"; }
  function count(n, one, many) { return ds.number(n) + " " + plural(n, one, many); }
  function list(items, o) {
    items = (items || []).filter(function (x) { return x != null && x !== ""; }).map(String);
    if (items.length < 2) return items[0] || "";
    if (Intl.ListFormat) return _.intl("ListFormat", english() ? "en" : "fr", { type: o && o.or ? "disjunction" : "conjunction" }).format(items);
    var last = items.pop();
    return items.join(", ") + (o && o.or ? (english() ? " or " : " ou ") : (english() ? " and " : " et ")) + last;
  }
  // each word by the rule above: a day and a half is still « jour » in French, already « days » in English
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
    // one minute is every minute, never « toutes les 1 min »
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

  // two more styles for ds.date: a distance in days, and a day over its rows
  var dateText = ds.date;
  /* past two months, in months, then in years and months as ds.duration says them (8.34.0: « il y a 7 mois » rather than
     « il y a 228 jours »); up to two months still in days, so that a bill due in 45 days says so */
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

  /* ---------- the device's memory ---------- */
  ds.store = {
    get: function (key, fallback, o) {
      var raw = _.read(key, o && o.session);
      if (raw == null) return fallback === undefined ? null : fallback;
      try { return JSON.parse(raw); } catch (e) { return fallback === undefined ? null : fallback; }
    },
    set: function (key, value, o) { _.write(key, value == null ? null : JSON.stringify(value), o && o.session); }
  };

  /* ---------- while the page is seen ---------- */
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

  /* ---------- the first loading ---------- */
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
      // the page is drawn under it: it goes once the photos of the first screen are in, so that the page shows once, whole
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

  /* ---------- links and changes ---------- */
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
/* Builders for pieces ds draws but each app wrote by hand, markup and all (the audit of 23 November 2026).
   ds.tile({label, color, swatch, value, unit, delta, tone, note, href, kids, cls}): a full tile, its label (with its
   colour's swatch when swatch is true; color is a token's name, "--c-bleu", or a value), its figure and unit, its change
   under it (a text, a node or several, in tone "good", "bad" or "mid"), what is drawn under it (kids: a curve, a list),
   its note (a link to another site with href). ds.tiles(holder, items, {cls}): a row of them (dl.tiles). ds.tile.html(o):
   the same as HTML, for a page that writes strings (label, value and delta are then HTML).
   ds.card({icon, title, kids, tools, fold, open, anchor, cls}): a card, its title with its icon and its tools on the
   right (a period selector, tabs: using them never folds the card), folded and kept so under fold (a key), found by its
   anchor (the title's slug unless given; ds.seek goes there).
   ds.tabs(holder, items, {value, onPick, scroll, bar, label, key}): tabs, items [[value, label, icon]]; bar: the app's
   bar of views (an icon, its word under it on a phone); scroll: they scroll sideways on a narrow screen, keep their place
   when drawn again (key, or the holder) and bring the chosen one into view. The arrow keys, Home and End go from one to
   the next, as a tab list does.
   ds.meter(value, of, {label, color, cls}): a bar of value against of (.meter); ds.legend(items): the legend under a gauge,
   [{label, value, color, open}] (open: the part still to come, a ring); both have .html(…) for strings.
   ds.median(list) and ds.mean(list): of the figures in a list (null when there is none).
   ds.seeAll(holder, {count, shown, words, text, onOpen}) (8.6.0): the link at the foot of a list cut at a few lines,
   « Tout voir, 48 arrivées → » (a button.go-link and the sprite's arrow), only when the list holds more than it shows
   (count over shown); words: the lines' noun, [one, many] or one word (its plural by ds.plural); text: other words in
   place of « Tout voir, 48 arrivées »; onOpen(button): what it opens, the whole list in a sheet (ds.listSheet). Gives
   back the button, or null when there is nothing more to see (the holder then emptied).
   ds.lists.rows (8.7.0): how many lines a cut list shows, the app's own setting (« Lignes par liste »), set once by the page
   when it loads (ds.lists.rows = 8); 5 when it sets none. ds.cut(rows, n) (8.7.0): the lines of a cut list to show:
   every one when they are no more than n + 1 (never a single line hidden behind « Tout voir »), else the first n; n is
   ds.lists.rows when left out, twice it with "wide" (a list alone on its card's whole width, in a tab: the latest posts
   of a network), or a figure. ds.cut.rows(n): that number of lines, 5 or 10 by default. */
(function () {
  "use strict";
  var ds = window.ds, _ = ds._, h = ds.h;
  function tone(c) { return c == null ? null : _.tone(c); }
  function list(x) { return x == null ? [] : Array.isArray(x) ? x : [x]; }

  /* ---------- tiles ---------- */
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

  /* ---------- cards ---------- */
  function card(o) {
    o = o || {};
    var tools = o.tools ? h("span", { class: "ct-tools" }, list(o.tools)) : null;
    var el = h(o.tag || "section", { class: "card" + (o.cls ? " " + o.cls : ""), "data-anchor": o.anchor || ds.text.slug(o.title) },
      [h("h2", { class: "ct" }, [o.icon ? ds.ico(o.icon) : null, o.title, tools])].concat(list(o.kids)));
    if (o.fold) ds.foldCard(el, o.fold, { open: o.open });
    return el;
  }

  /* ---------- tabs ---------- */
  var scrolled = {};
  function tabs(holder, items, o) {
    o = o || {};
    holder = _.find(holder);
    // drawn again in the same holder, the same tab list (its keys and its focus stay)
    var memo = o.key || holder, nav = holder && (holder.classList.contains("tabs") ? holder : holder.querySelector(":scope > .tabs")) || h("div", {});
    // o.sub: a second level under a view's tabs (.tabs.is-sub, 8.35.0)
    nav.className = "tabs" + (o.bar ? " is-bar" : "") + (o.sub ? " is-sub" : "") + (o.scroll ? " is-scroll" : "") + (o.cls ? " " + o.cls : "");
    nav.setAttribute("role", "tablist");
    if (o.label) nav.setAttribute("aria-label", o.label);
    nav.textContent = "";
    function pick(v) { if (o.onPick) o.onPick(v); }
    (items || []).forEach(function (x) {
      var on = String(x[0]) === String(o.value);
      /* o.dots ({key: what waits}): a tab where something waits carries the gold dot (.tabn), what waits on hover and read
         with the tab's name (8.16.0) */
      var wait = o.dots ? o.dots[x[0]] : null, name = wait ? x[1] + ", " + wait : x[1];
      var dot = wait ? h("i", { class: "tabn", role: "img", "aria-label": wait, title: wait }) : null;
      nav.append(h("button", { type: "button", role: "tab", "aria-selected": on ? "true" : "false", tabindex: on ? null : "-1", "data-v": String(x[0]),
        title: o.bar ? name : null, "aria-label": o.bar ? name : null, onclick: function () { if (!on) pick(x[0]); } },
        o.bar ? [x[2] ? ds.ico(x[2]) : null, h("span", { class: "tab-label", text: x[1] }), dot] : [x[2] ? ds.ico(x[2]) : null, x[1], dot]));
    });
    // none chosen: the first can still be reached with Tab
    if (!nav.querySelector('[aria-selected="true"]') && nav.firstElementChild) nav.firstElementChild.removeAttribute("tabindex");
    // the arrow keys, Home and End: from one tab to the next, chosen at once (a tab list's way)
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

  /* ---------- a gauge and its legend ---------- */
  function share(value, of) { return Math.max(0, Math.min(100, of ? value / of * 100 : 0)); }
  function meter(value, of, o) {
    o = o || {};
    return h("span", { class: "meter" + (o.cls ? " " + o.cls : ""), role: o.label ? "img" : null, "aria-label": o.label || null, style: o.color ? "--n:" + tone(o.color) : null },
      [h("i", { style: "width:" + share(value, of).toFixed(1) + "%" })]);
  }
  meter.html = function (value, of, o) {
    o = o || {};
    return '<span class="meter' + (o.cls ? " " + ds.esc(o.cls) : "") + '"' + (o.label ? ' role="img" aria-label="' + ds.esc(o.label) + '"' : "") + (o.color ? ' style="--n:' + ds.esc(tone(o.color)) + '"' : "") +
      '><i style="width:' + share(value, of).toFixed(1) + '%"></i></span>';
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

  /* ---------- a list's middle ---------- */
  function figures(xs) { return (xs || []).filter(function (x) { return typeof x === "number" && !isNaN(x); }); }
  function median(xs) {
    var a = figures(xs).sort(function (x, y) { return x - y; });
    if (!a.length) return null;
    var m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  }
  function mean(xs) { var a = figures(xs); return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : null; }

  /* ---------- how many lines a cut list shows (8.7.0, the study of the cut lists) ---------- */
  // the app's setting, read at each call: a page may set it, or replace ds.lists, at any time before it draws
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

  /* ---------- the foot of a cut list ---------- */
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
/* Behaviours of forms and lists the apps wrote each for itself (the audit of 23 November 2026).
   ds.rows(holder, {open, row}): rows that open something (a sheet), by a click anywhere but on a control of theirs, and by
   Enter or Space on a row reached with Tab (tabindex="0"); row: the rows' selector (tr.is-link and li.is-link unless
   given); open(row, event). Delegated: rows drawn again need nothing more.
   ds.password(input, {toggle, generate, length}): a password field's « Afficher » / « Masquer » button (its words from its
   data-str-show and data-str-hide, or ds's) and its « Générer » button, a strong one of length characters (16) made by the
   browser's crypto, shown at once.
   ds.autosave(field, {save, note, said, pause}): a field that saves itself when left, only if it changed; save(value, {keepalive})
   gives back (a promise of) what the server kept, which goes back in the field (null: the field stays as it is; false:
   nothing was sent, nothing is said), called at once when the field is left; the line under it (note, a .field-note)
   says how it works, then the error in red (is-bad) if saving failed; a bubble says « Enregistré ». said: {idle, saved,
   error}. 9.0.0 (Studio's notes, lost when the phone put the page away before the field was left): it saves too, without
   a bubble, after a pause in the typing (pause ms, 2000; 0 never) and when the page is hidden or closed, then with
   keepalive: true, for ds.api to send it past the page. Gives back {save(), reset(value), stop()}.
   ds.stepper(holder, {value, min, max, of, label, less, more, onChange}) (8.18.0, the workshop tool: the places sold of
   each offer): a count between min (0) and max chosen with − and +, the figure between them and « sur 6 » after it when
   of is true; a button greys at its end; the arrow keys move it too, Home and End go to its ends. label names the group
   for screen readers; less and more name the buttons (« Moins », « Plus »). onChange(n) after each move. Gives back
   {get(), set(n)}; set does not call onChange. Its value and its max are whole: 2,5 places are 2 (8.23.0).
   A field of figures (inputmode="numeric" or "decimal", type="tel") keeps only what it may hold: validate.js, in ds.js
   and ds-site.js alike (8.23.0). */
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
    var last = field.value, pending = null, pendingValue, timer = 0, wait = o.pause == null ? 2000 : o.pause;
    function calm() { if (note) { note.textContent = idle; note.classList.remove("is-bad"); } }
    // quiet: a pause or a page put away, without a bubble; away: with keepalive, the page may be gone before the answer
    function save(quiet, away) {
      clearTimeout(timer);
      quiet = quiet === true;
      if (field.value === last || !o.save) return Promise.resolve(null);
      var value = field.value;
      // the same text already on its way (the field left while it is being saved): the same answer
      if (pending && pendingValue === value) return pending;
      // save is called at once, not later: a page that shows another item in the same field right after (a viewer
      // moving on) has not changed what it saves for yet
      var sent;
      try { sent = away ? o.save(value, { keepalive: true }) : o.save(value); } catch (e) { sent = Promise.reject(e); }
      if (sent === false) return Promise.resolve(null);
      pendingValue = value;
      var p = pending = Promise.resolve(sent).then(function (kept) {
        if (kept != null) field.value = kept;
        last = field.value;
        calm();
        if (!quiet) ds.toast({ type: "good", text: said.saved || w.saved });
        return field.value;
      }, function () {
        if (note) { note.textContent = said.error || w.error; note.classList.add("is-bad"); }
        return null;
      }).then(function (v) { if (pending === p) pending = null; return v; });
      return p;
    }
    function left() { save(); }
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
    return { save: function () { return save(); }, reset: function (value) { clearTimeout(timer); field.value = value; last = value; calm(); },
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
      // the focus stays on a button that can still move, not on one just greyed
      if (document.activeElement && document.activeElement.disabled) (less.disabled ? more : less).focus();
    });
    show();
    if (holder) { holder.textContent = ""; holder.appendChild(box); }
    return { el: box, get: function () { return n; }, set: function (to) { n = Math.min(max, Math.max(min, Math.floor(to))); show(); } };
  }

  ds.rows = rows; ds.password = password; ds.autosave = autosave; ds.stepper = stepper;
})();
/* A form's own checks, in the page's words, instead of the browser's bubbles (the site's workshop request, 6.2.0).
   ds.validate(form, {words}): the form is checked when it is sent, before anything else listens to it (ds.newsletter
   included): a field left empty though required, an address that is not one, a box to tick, a list where nothing is
   chosen. Each one says why in red on the line under it (.field-note.is-bad; written there when the field has none, and
   under its .check for a box), its field gets aria-invalid and a red edge, the first one takes the focus, and the form is
   not sent. From then on a field says it again or is quiet as it is typed in; a field left after being typed in is
   checked as well. Its words: the field's data-error, else words.missing, words.email, words.tick or words.choose, else
   ds's own (in English or French, as the page). A field that was quiet before keeps its own line once corrected.
   Radios of one .choices (7.8.0) are one field: one line under the boxes, their words in the .choices' data-error, and
   all quiet again once one of them is chosen.
   Gives back {check(): true when all is right, saying what is not, reset(): every field quiet again}.
   A required field's label says so with a gold star: .field-label.is-required, or the words of a box,
   <label class="check"><input required …> <span class="is-required">…</span></label>.

   Figures (8.23.0, 7 December 2026: « 6kghghk » taken in a count of models; « il faut faire un contrôle global, sur toutes
   les applis »). A field of figures is a text field (type="text", never type="number", whose text no script can read and
   which lets « 1e3 » through) that says its keyboard:
     inputmode="numeric": a whole number, a count or a code; digits alone;
     inputmode="decimal": a sum, a share; digits, a comma or a point, the spaces between thousands;
     type="tel": a phone number; digits, spaces, ( ) . - / and a + in front.
   On every page, form or not, such a field keeps only that as it is typed or pasted, before the page's own listeners,
   the cursor where it was; a minus in front only when its min is below zero or it says data-signed (− becomes -); at most
   its maxlength, else 15 characters (24 for a phone): a paste of four hundred digits stops there.
   ds.validate also reads its figure, with ds.parseNumber, against its min and its max (written on the field, as on a
   number's, though the browser does not read them on a text): « Saisis un nombre. », « Saisis un nombre entier. »,
   « Entre 1 et 90. », « Au moins 0. », « Au plus 100. »; and a phone's 6 to 15 digits. Its data-error says it otherwise.
   The browser's own words for a type="number" left as it is (a bound, a step, a letter) give way to these as well.
   ds.parseNumber(text): the number a person wrote, as a person writes it (« 1 900,50 », « 1900.5 », « −3 », « 1.234,56 »
   and « 1,234.56 »: the last mark of two kinds is the decimal one, a mark repeated between groups of three is a
   thousands' one); null when empty or spaces alone, NaN when it is no number. A server reads a figure the same way, and
   refuses what is not finite, not whole where it must be, or out of its bounds, naming the field (docs/regles.md). */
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

  // the number a person wrote (« 1 900,50 », « −3 »); null when empty, NaN when it is none
  function parseNumber(text) {
    if (typeof text === "number") return isFinite(text) ? text : NaN;
    var t = String(text == null ? "" : text).replace(SPACES, "").replace(/\u2212/g, "-");
    if (t === "") return null;
    var marks = t.replace(/[^.,]/g, ""), last = Math.max(t.lastIndexOf(","), t.lastIndexOf("."));
    if (/,/.test(marks) && /\./.test(marks)) {
      // two kinds: the last one is the decimal mark, the others the thousands'
      t = t.slice(0, last).replace(/[.,]/g, "") + "." + t.slice(last + 1);
    } else if (marks.length > 1) {
      // one kind, repeated: between groups of three, it is the thousands' mark
      if (!/^-?\d{1,3}([.,]\d{3})+$/.test(t)) return NaN;
      t = t.replace(/[.,]/g, "");
    } else {
      t = t.replace(",", ".");
    }
    return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
  }

  // what kind of figures a field holds: "numeric", "decimal", "tel", or none (type="number" is the browser's own)
  function figureKind(f) {
    if (!f || f.tagName !== "INPUT") return null;
    if (f.type === "tel") return "tel";
    if (f.type !== "text" && f.type !== "search") return null;
    var m = f.getAttribute("inputmode");
    return m === "numeric" || m === "decimal" ? m : null;
  }
  function bound(f, name) { var v = f.getAttribute(name); return v == null || v === "" ? null : parseNumber(v); }
  function signed(f) { return f.hasAttribute("data-signed") || bound(f, "min") < 0; }
  // what a field of figures keeps of a text
  function keep(f, kind, v) {
    if (kind === "tel") v = v.replace(/[^\d\s\u00a0\u202f().\/+-]/g, "").replace(/(?!^)\+/g, "");
    else {
      v = v.replace(/\u2212/g, "-").replace(kind === "numeric" ? /[^\d-]/g : /[^\d.,\s\u00a0\u202f-]/g, "");
      v = signed(f) ? v.replace(/(?!^)-/g, "") : v.replace(/-/g, "");
    }
    return v.slice(0, f.maxLength > 0 ? f.maxLength : kind === "tel" ? 24 : 15);
  }
  // as it is typed or pasted, before the page's listeners: only what it may hold, the cursor where it was
  document.addEventListener("input", function (e) {
    var f = e.target, kind = figureKind(f);
    if (!kind) return;
    var v = f.value, kept = keep(f, kind, v);
    if (kept === v) return;
    var at = f.selectionStart == null ? kept.length : Math.min(kept.length, keep(f, kind, v.slice(0, f.selectionStart)).length);
    f.value = kept;
    try { f.setSelectionRange(at, at); } catch (err) {}
  }, true);

  // the words for a figure out of its field's rules, or "" when it is right (an empty field is the required check's)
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
    // the boxes a radio is chosen among, which speak as one field
    function choices(field) { return field.type === "radio" ? field.closest(".choices") : null; }
    // the radios chosen among with it: their state is the same (one chosen, all are)
    function together(field) {
      return field.type === "radio" && field.name
        ? fields().filter(function (f) { return f.type === "radio" && f.name === field.name; }) : [field];
    }
    // the line that speaks for a field: the one under it in its group, after its box or its boxes, or one made for it
    function line(field) {
      if (field._dsLine) return field._dsLine;
      var set = choices(field);
      if (set && set._dsLine) return (field._dsLine = set._dsLine);
      var box = !set && field.closest(".check"), group = !box && field.closest(".field-group");
      var note = group ? group.querySelector(":scope > .field-note") : null;
      if (!note) {
        note = _.el("p", "field-note");
        note.setAttribute("data-validate", "");
        // at the foot of its group, under a figure and its unit (.field-with-unit) rather than between them (8.23.1)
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
      // spaces alone do not fill a required field
      if (field.required && /^(text|email|tel|search|url|textarea)$/.test(field.type)) {
        own = field.value !== "" && field.value.trim() === "" ? field.dataset.error || w.missing : "";
      }
      // a figure out of its field's rules (a text field: the browser reads none of them)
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

    // before every other listener of the form: what is not right is never sent
    form.addEventListener("submit", function (e) {
      if (check()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
    form.addEventListener("input", function (e) { if (e.target._dsChecked) speak(e.target); });
    form.addEventListener("change", function (e) { together(e.target).forEach(function (f) { if (f._dsChecked) speak(f); }); });
    // a field left after being typed in is checked too, so the mistake is said before the end of the form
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
/* Gestures the apps wrote each for itself (the audit of 23 November 2026), in ds.js so that every app has them.
   ds.undo({undo, redo, run, key}): taking back the page's changes and making them again. remember(step) keeps a change
   ({label, …}, the latest first) and gives back the « Annuler » action of its bubble; Ctrl+Z (⌘Z) takes back the last
   one, Ctrl+Shift+Z or Ctrl+Y makes it again (a field keeps its own: in it, Ctrl+Z takes back what was typed); the two
   buttons, greyed when they have nothing to do, say what they would do. run(step, redo) asks the server and gives back
   (a promise of) the sentence of the bubble; one at a time, and a step that fails goes back on its list. The bubble is
   the same one throughout (key, the page's own key if it has one). Gives back {remember, undo, redo, clear}.
   ds.optimistic(id, {change, save, revert, done, fail, after}): a box ticked at once, saved after, and back if saving
   failed: change() at once, after() (the page drawn again), then save(); done() when it is kept, revert() and fail(e)
   (else a red bubble) when it is not, after() again. One at a time for each id: ds.optimistic.busy(id) tells.
   ds.copy(text, {said}): copied to the clipboard, « Copié » in a bubble (said); a button [data-copy="text"] or
   [data-copy="#an-element"] (its value or its text) copies without a script of its own, [data-copy-said] its words.
   ds.openAll(urls, {ask, title, text, ok}): each address in its own tab, the first one in front; more than ask (10),
   it asks first; tabs the browser blocked are counted and the bubble says how to let the page open them.
   ds.pop(button, panel, {onOpen, onClose}): a panel under a button of the top bar (.pop, .pop-panel): opened and closed
   by the button, closed by a click elsewhere or Escape (the focus back on the button). It grows down to the bottom of
   the screen (its top read as it opens, --pop-top); what it lists, when the screen does not hold it, stops halfway
   through a line and says it goes on below or above (.has-more-below, .has-more-above: a fade at that end), as it
   fills, scrolls or changes size (8.7.1).
   ds.pop.count(el, n): its figure, « 99+ » over 99, hidden at 0.
   ds.enter(el, {kind}) and ds.leave(el, {kind, remove}): an element (or several) that arrives or goes smoothly, kind
   "slide" (from a little above, the theme's quick duration) or "fade" (a tile that shrinks a little as it fades, the
   theme's middle duration); leave removes it at the end unless remove is false. Nothing moves when the device asks for
   less motion. Both give back a promise.
   ds.redraw(holder, signature, build, {key, scroll, focus}): build(holder) only when signature changed, so that a new
   read does not move a list under the finger; the scroll of scroll (the holder) is kept while key stays the same, the
   focus goes back to the element focus(holder, was) gives (else the one with the same id). ds.redraw.reset(holder).
   ds.keepPlace(fn, {root, line}): fn() draws the page (or a part of it, root) again, and what one was looking at stays
   where it was on the screen: the row crossing the line (a third of the way down the screen, line 0.33) is found again
   after, by its day or its key (data-day, data-key) and its words, and the page scrolls by however much it moved.
   Safari keeps no place by itself, and a page emptied then filled again loses it in every browser: rows that came in
   above, a day grown taller, no longer push what one reads (7.4.0). Gives back what fn gave.
   ds.highlight(root, selector, terms): the words looked for lit in the text of the elements (mark.hit), accents and
   capitals aside; a {t: "phrase", v} as written, whole words. ds.text.exact(phrase) is that phrase's pattern.
   ds.suggest(word, vocabulary, {room}): the nearest word of vocabulary (a Map of words and how often they come, or a
   list) a few letters away (1 up to 4 letters, 2 up to 8, 3 beyond), the most frequent among the nearest; null when none.
   ds.suggest.vocabulary(texts) makes that Map from texts (words of 3 letters or more, accents and capitals aside).
   ds.alphabet(list, {key, min, label}) (9.0.0, Studio's Annuaire, « il faut un moyen facile de scroller sur les
   lettres »): a sorted list (ul.rows) cut under a heading per letter (li.rows-head.alphabet-head, held at the top while
   its group scrolls), and the letters on the right of the screen as in a phone's contacts (nav.alphabet): only those
   present, in the list's order (« # » for a name that starts with no letter, where the list puts it: last, as a phone
   does, when the list sorts them last), accents aside (É under E). A tap or a thumb sliding along them jumps to the letter, shown
   big while it slides (.alphabet-shown); they are one stop for Tab, the arrows go from one to the next, Enter takes the
   focus to the letter's heading. key(li) gives a row's name (its .row-title, else its words); a list of fewer than min
   rows in sight (20) has neither headings nor letters. Drawn again as the list changes (a search, a tab); called again
   on the same list, it gives back the same one: {el, list, draw(), destroy()}. */
(function () {
  "use strict";
  var ds = window.ds, _ = ds._;
  var WORDS = _.table({
    fr: { undo: "Annuler", redo: "Rétablir", noUndo: "Rien à annuler", noRedo: "Rien à rétablir", undoing: "Annulation…",
      redoing: "Rétablissement…", undone: "annulé", redone: "rétabli", undoFailed: "Annulation impossible : réessaie",
      redoFailed: "Rétablissement impossible : réessaie", notSaved: "Pas enregistré : réessaie.", copied: "Copié",
      notCopied: "Copie impossible : sélectionne le texte et copie-le toi-même.",
      // asked from one tab on when ask is 0: « Ouvrir 1 onglet ? », its button « Ouvrir »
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

  /* ---------- undo and redo ---------- */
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
      // one at a time: a second press waits for the first to be done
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

  /* ---------- a change shown at once, saved after ---------- */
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

  /* ---------- the clipboard ---------- */
  function copy(text, o) {
    o = o || {};
    var w = _.words(WORDS);
    text = String(text == null ? "" : text);
    if (!text.trim()) return Promise.resolve(false);
    function old() {
      // a browser without the clipboard's API (or a page that is not https): a hidden field, selected and copied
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

  /* ---------- several links at once ---------- */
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
        // the page opened gets no hold on this one
        if (t) { try { t.opener = null; } catch (e) { /* already elsewhere */ } }
        return t;
      });
      var shut = tabs.filter(function (t) { return !t; }).length;
      // back on the first one, where the browser lets a page choose
      if (tabs[0] && tabs.length > 1) { try { tabs[0].focus(); } catch (e) { /* the browser keeps the last one */ } }
      if (shut) ds.toast({ type: "bad", text: w.blocked(shut) });
      return { opened: tabs.length - shut, blocked: shut };
    });
  }

  /* ---------- a panel under a button ---------- */
  function pop(button, panel, o) {
    button = _.find(button);
    panel = _.find(panel);
    if (!button || !panel) return null;
    if (panel._dsPop) return panel._dsPop;
    o = o || {};
    var layer = null;
    function isOpen() { return !panel.hidden; }
    // what it lists: the panel's parts between its head and its foot, each scrolling on its own when the screen does not
    // hold all its lines (8.7.1). It then never ends flush between two lines, which reads as the end of the list: it
    // stops halfway through the last line whose middle it reaches, and a fade at the end where it goes on says there is
    // more (.has-more-below, .has-more-above)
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
    // its top on the screen, down from which it may grow to the bottom of the screen (pop.css)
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
      // Escape closes it, the focus back on its button; Tab goes on through the page
      layer = _.layer({ el: panel, close: function () { close(true); }, trap: false });
      if (o.onOpen) o.onOpen();
    }
    button.setAttribute("aria-expanded", isOpen() ? "true" : "false");
    // a list scrolled (a scroll does not bubble: caught on its way down), filled after it opened (the bell reads its lines
    // then), or of another size (the fonts, a turned phone)
    panel.addEventListener("scroll", ends, true);
    window.addEventListener("resize", place);
    if (window.MutationObserver) new MutationObserver(fit).observe(panel, { childList: true, subtree: true, characterData: true });
    if (window.ResizeObserver) new ResizeObserver(fit).observe(panel);
    place();
    button.addEventListener("click", function () { if (isOpen()) close(); else open(); });
    // a click elsewhere closes it, when the press began elsewhere too (ds._.aroundClick)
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

  /* ---------- arriving and going ---------- */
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

  /* ---------- drawing again without losing one's place ---------- */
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

  /* ---------- a redraw that keeps what one is looking at where it was ---------- */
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
    // a day may hold several places (its square in a month and its panel under it): the one of the same rank
    var nth = sel ? [].indexOf.call(root.querySelectorAll(sel), hold) : -1;
    var rowTop = row.getBoundingClientRect().top, holdTop = sel ? hold.getBoundingClientRect().top : null;
    var out = fn();
    var scope = sel ? root.querySelectorAll(sel)[nth] : root, again = null, was = rowTop;
    if (!scope) return out;
    if (scope.tagName === tag && wordsOf(scope) === words) again = scope;
    else again = [].find.call(scope.getElementsByTagName(tag), function (e) { return wordsOf(e) === words; }) || null;
    // the row itself is gone (its words changed): its day or its key holds the place
    if (!again && sel) { again = scope; was = holdTop; }
    if (!again) return out;
    var moved = Math.round(again.getBoundingClientRect().top - was);
    if (moved) window.scrollBy(0, moved);
    return out;
  }

  /* ---------- what a search looked for, lit; the word it may have meant ---------- */
  var escape = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  // a phrase as whole words, accents counted, capitals aside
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
      // each folded letter knows where it came from in the text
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

  function alphabet(list, o) {
    list = _.find(list);
    if (!list) return null;
    if (list._dsAlphabet) { if (o) Object.assign(list._dsAlphabet.o, o); list._dsAlphabet.draw(); return list._dsAlphabet; }
    var en = _.english(), a = { list: list, o: Object.assign({ min: 20 }, o || {}) };
    var nav = ds.h("nav", { class: "alphabet", "aria-label": a.o.label || (en ? "Letters" : "Lettres"), hidden: true });
    var shown = ds.h("div", { class: "alphabet-shown", "aria-hidden": "true", hidden: true });
    document.body.append(nav, shown);
    a.el = nav;
    var heads = {}, letters = [], seen = false, busy = false, at = 0;
    function name(li) {
      if (a.o.key) return a.o.key(li);
      var t = li.querySelector(".row-title");
      return (t ? t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent : t.textContent : li.textContent).trim();
    }
    function letter(li) { var c = ds.text.fold(name(li)).charAt(0).toUpperCase(); return c >= "A" && c <= "Z" ? c : "#"; }
    // where the letters stand: on the screen's right edge on a phone, on the list's right edge wider; the list makes
    // room for them when they would cover its rows
    function place() {
      if (nav.hidden) return;
      var r = list.getBoundingClientRect(), wide = window.innerWidth > 768;
      nav.style.setProperty("--alphabet-right", wide ? Math.max(0, document.documentElement.clientWidth - r.right) + "px" : "");
      list.style.removeProperty("--alphabet-room");
      var bar = [].filter.call(document.querySelectorAll(".tabs.is-bar"), function (t) { return t.getClientRects().length && getComputedStyle(t).position === "fixed"; })[0];
      nav.style.setProperty("--alphabet-bottom", bar ? Math.max(0, window.innerHeight - bar.getBoundingClientRect().top) + "px" : "");
      var over = list.getBoundingClientRect().right - nav.getBoundingClientRect().left;
      if (over > 0) list.style.setProperty("--alphabet-room", Math.ceil(over) + "px");
    }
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
      nav.replaceChildren.apply(nav, letters.map(function (l, i) {
        return ds.h("button", { type: "button", class: "alphabet-letter", "data-letter": l, tabindex: i === Math.min(at, letters.length - 1) ? "0" : "-1",
          "aria-label": l === "#" ? (en ? "Go to the others (#)" : "Aller aux autres (#)") : (en ? "Go to " : "Aller à la lettre ") + l, text: l });
      }));
      nav.hidden = !on || !seen;
      place();
      watch.observe(list, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
      busy = false;
    }
    // to the group's first row, its heading above it: the heading itself may be held at the top already
    function go(l, focus) {
      var head = heads[l];
      if (!head) return;
      list.style.setProperty("--alphabet-head-h", head.offsetHeight + "px");
      head.nextElementSibling.scrollIntoView({ block: "start" });
      if (focus) head.focus({ preventScroll: true });
    }
    var hide = 0;
    function show(l) {
      shown.textContent = l; shown.hidden = false;
      clearTimeout(hide);
    }
    function from(e) {
      var bs = nav.querySelectorAll(".alphabet-letter");
      if (!bs.length) return null;
      var r = nav.getBoundingClientRect(), first = bs[0].getBoundingClientRect(), last = bs[bs.length - 1].getBoundingClientRect();
      var i = Math.floor((e.clientY - first.top) / ((last.bottom - first.top) / bs.length));
      return bs[Math.max(0, Math.min(bs.length - 1, i))].getAttribute("data-letter");
    }
    var sliding = false, last = null, pressed = 0;
    nav.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      sliding = true; last = null; pressed = Date.now();
      try { nav.setPointerCapture(e.pointerId); } catch (x) { /* a pointer the browser no longer has */ }
      move(e);
      e.preventDefault();
    });
    function move(e) {
      if (!sliding) return;
      var l = from(e);
      if (!l || l === last) return;
      last = l; show(l); go(l);
    }
    nav.addEventListener("pointermove", move);
    function end() {
      if (!sliding) return;
      sliding = false;
      hide = setTimeout(function () { shown.hidden = true; }, 600);
    }
    nav.addEventListener("pointerup", end);
    nav.addEventListener("pointercancel", end);
    // the keyboard and a screen reader (a click with no press before it): to the letter's heading, the focus on it; one
    // stop for Tab, the arrows from letter to letter
    nav.addEventListener("click", function (e) {
      var b = e.target.closest(".alphabet-letter");
      if (b && Date.now() - pressed > 800) go(b.getAttribute("data-letter"), true);
    });
    nav.addEventListener("keydown", function (e) {
      var bs = [].slice.call(nav.querySelectorAll(".alphabet-letter")), i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      var j = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : null;
      if (j == null) return;
      e.preventDefault();
      j = Math.max(0, Math.min(bs.length - 1, j));
      bs[i].tabIndex = -1; bs[j].tabIndex = 0; bs[j].focus(); at = j;
    });
    // seen only while the list is on the screen
    var view = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      if (!list.isConnected) return a.destroy();
      seen = es[es.length - 1].isIntersecting;
      nav.hidden = !seen || !list.classList.contains("has-alphabet");
      place();
    }) : null;
    if (view) view.observe(list); else seen = true;
    var watch = new MutationObserver(function () { requestAnimationFrame(draw); });
    var onSize = function () { place(); };
    window.addEventListener("resize", onSize);
    a.draw = draw;
    a.destroy = function () {
      watch.disconnect(); if (view) view.disconnect();
      window.removeEventListener("resize", onSize);
      nav.remove(); shown.remove();
      if (list.isConnected) {
        list.querySelectorAll(":scope > li.alphabet-head").forEach(function (x) { x.remove(); });
        list.classList.remove("has-alphabet"); list.style.removeProperty("--alphabet-room");
      }
      delete list._dsAlphabet;
    };
    list._dsAlphabet = a;
    draw();
    return a;
  }

  ds.undo = undo; ds.optimistic = optimistic; ds.copy = copy; ds.openAll = openAll; ds.pop = pop; ds.alphabet = alphabet;
  ds.enter = enter; ds.leave = leave; ds.redraw = redraw; ds.keepPlace = keepPlace; ds.highlight = highlight; ds.suggest = suggest;
  ds.text.exact = exact;
})();
/* Picking rows or tiles, in ds.js since 4.21.0 (it was in ds-tools.js, for tables only).
   ds.selection(holder, {bar, count, sum, onPick, cls}) picks rows (or tiles): each one of holder with a data-key and its
   box, <input type="checkbox" class="sel-box"> or <button class="box sel-box" aria-pressed> (a photo's, button.box.on-photo); a click on a box picks or drops its row, a shift-click the rows since the
   last box; a picked row is cls (.is-selected unless given: a photo's is .is-picked); the box .sel-all picks every row shown, half-ticked when some are. A picked row is .is-selected. bar: the
   .selbar (else the one in holder), shown while something is picked, its .selbar-n saying how many (count(n), in
   words), its .selbar-sum what they add up to (sum(keys), a text the page gives: « −128,40 € »), its [data-sel-clear]
   dropping all. A group's head (a day's row in a list by day) may hold a box .sel-group: it picks, or drops, the rows
   under it up to the next head, half-ticked when some are (4.1.0). The choice is kept by key, so a list drawn again
   keeps it: call paint().
   Returns {keys(), has(key), set(key, on), clear(), paint()}; onPick(keys) after each change. */
(function () {
  "use strict";
  var ds = window.ds, _ = ds._, find = _.find;
  var WORDS = _.table({
    // written at 0 too, while the bar is hidden: « 0 ligne choisie », « 0 rows selected »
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
    // a box is a checkbox, or a button pressed or not
    function tick(box, on) { if (box.type === "checkbox") box.checked = on; else box.setAttribute("aria-pressed", on ? "true" : "false"); }
    function changed() { sel.paint(); if (sel.o.onPick) sel.o.onPick(sel.keys()); }
    // a group's rows: those after its head, up to the next head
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
      // a button's state is the page's: pressing it turns its row the other way
      var on = box.type === "checkbox" ? box.checked : !sel.picked.has(row.getAttribute("data-key"));
      // shift-click picks, or drops, the whole range since the last box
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
    // « Annuler » in the bar, wherever the bar is
    document.addEventListener("click", function (e) {
      var b = bar(), x = e.target.closest && e.target.closest("[data-sel-clear]");
      if (x && b && b.contains(x)) sel.clear();
    });
    sel.paint();
    return sel;
  }
  ds.selection = selection;
})();
/* Signed images that lapse (the audit of 23 November 2026, Selecta's image-refresh.js), in ds.js.
   ds.images.renew({url, attr, attempts, delay}): an image whose signed address has expired (an <img> carrying its key in
   attr, data-signed-image unless given) asks the page's server (url: GET, {urls: {key: address or {src, srcset}}}) for
   fresh addresses, for every image that failed in the same moment (delay, 150 ms) at once, and puts them in place without
   reloading the page (an upload or an open viewer stays as it is). An image with a srcset takes the fresh one, or loses
   its own when only an address comes back: the browser would stay on its lapsed candidates (9.0.0). Two tries per image
   (attempts) until it loads again: past that its file is gone, not its address. Without url (the page's
   <body data-image-urls>), nothing is asked. Called once; gives back nothing. */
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
    // an image's error does not bubble, but it reaches its ancestors on the way down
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
    // an address that lapses again an hour later is renewed again
    document.addEventListener("load", function (e) {
      var im = e.target;
      if (im instanceof HTMLImageElement && im.hasAttribute(attr)) tries.delete(im.getAttribute(attr));
    }, true);
  }
  ds.images = { renew: renew };
})();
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
      _.giveBack(back);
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
/* The behaviour of src/pick.css.
   ds.pills(root): each pill of root (or the page, or root itself when it is one) says its menu’s choice in its .pill-value,
   and a .pill.is-filter is lit (.is-on) while its menu holds a value. Done on its own when the page is ready and on
   every change of a pill's menu; a page that sets a menu itself (select.value = …) calls it after.
   ds.picker(holder, items, {value, first, limit, placeholder, label, empty, onPick, opener, check}) draws a search picker
   in holder: a field, then the choices that match what is typed, accents and capitals aside, every word of it.
     items: [{value, label, sub (a word in small after it), group (its heading), color (its --n), initial or icon,
     cta (what a tap does), href (a link: a tap goes there), keywords (more words it is found by)}], or null while they
     are read (« Chargement… »); value: the current choice, in gold; first: the values shown before anything is typed
     (the banks most people have), else every choice; limit: how many at most (12); empty: the words when nothing
     matches; onPick(item, {checked}) on a tap or Enter; opener: a button that shows and hides it (aria-expanded), the
     search taking the focus, and one such picker open at a time (opening one closes the other: a sheet with a
     category's and a trip's would grow too tall); check: a box at its foot ({label, checked}, Bank's « Seulement cette opération »), its state
     given to onPick (checked) and read by checked(). ↑ and ↓ go through the choices, Enter takes one, Escape empties the search, then closes it.
     hideEmpty (9.0.0, Studio's search of its previews): the list stays hidden while it has nothing to show (nothing
     typed and no first, nothing found, still loading), and Escape hides it without emptying the search; typing, or the
     field taking the focus again, shows it.
     Returns {open(), close(), toggle(), set(items, options), draw(), checked(), input}; set takes the list once read, and
     may change the options with it (first, empty…). */
(function () {
  "use strict";
  var _ = window.ds._, find = _.find, tag = _.el;
  // the picker with an opener open now: opening another closes it (« quand j'ouvre la recherche de la catégorie, ça
  // ferme celle de voyage », 22 November 2026)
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
  // now, for what is on the page already, and once it is all there, for what a page's first script drew
  pills();
  document.addEventListener("DOMContentLoaded", function () { pills(); });

  var made = 0;
  var fold = window.ds.text.fold;
  function picker(holder, items, o) {
    holder = find(holder);
    if (!holder) return null;
    o = Object.assign({}, o);
    // called again on the same holder: the same picker, with the items given
    if (holder._dsPicker) { if (items !== undefined) holder._dsPicker.set(items); return holder._dsPicker; }
    var w = words(), id = "ds-picker-" + (++made), p = { items: items === undefined ? [] : items, shown: [], active: -1 };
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
    // the field with its cross (.search-field): emptied in one tap, the whole list is back
    var field = tag("span", "search-field"), clear = tag("button", "search-clear");
    clear.type = "button";
    clear.setAttribute("aria-label", w.clear);
    clear.innerHTML = window.ds.ico.html("close");
    field.append(input, clear);
    holder.replaceChildren(field, list);
    p.input = input;
    // its box, under the choices: what a choice is for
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
      var parts = q.split(/\s+/);
      return items.filter(function (x) {
        var text = fold([x.label, x.sub, x.group, x.keywords].join(" "));
        return parts.every(function (part) { return text.indexOf(part) >= 0; });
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
        // a colour given as a token's name ("--c-bleu") or as a value, as in the charts and the calendar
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
        // a heading each time the group changes: a category, then its subcategories
        if (x.group && x.group !== group) kids.push(tag("p", "picker-g", x.group));
        group = x.group || null;
        kids.push(option(x, i));
      });
      list.replaceChildren.apply(list, kids);
      if (o.hideEmpty) quiet(!p.shown.length);
      return p;
    };
    // the list hidden (hideEmpty): nothing to show, or put away by Escape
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
      p.draw();
    }
    input.addEventListener("input", p.draw);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); light(p.active < 0 && e.key === "ArrowUp" ? -1 : p.active + (e.key === "ArrowDown" ? 1 : -1)); }
      else if (e.key === "Enter") {
        // Enter takes the lit choice, or the first one once something is typed
        var x = p.shown[p.active >= 0 ? p.active : input.value.trim() ? 0 : -1];
        if (!x) return;
        e.preventDefault();
        if (x.href) { if (o.onPick) o.onPick(x); location.href = x.href; } else pick(x);
      } else if (e.key === "Escape") {
        // first the search, then the picker itself; with nothing left to do, Escape goes on to the sheet around it. A
        // list hidden when empty is put away first, what was typed kept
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
/* A settings page's pieces, in ds.js for every app (4.25.0; Studio's and Bank's settings wrote them by hand, then
   ds-tools.js had them): a switch that saves, a connection's row, number fields by group, the notifications' list
   (8.5.0). Their look is src/settings.css, on a page whose body is .settings; ds.jobs (the syncs, their journal and their
   settings) stays in ds-tools.js. */
(function () {
  "use strict";
  var _ = window.ds._;
  /* A settings page's pieces, built (Studio's and Bank's settings wrote them by hand):
     ds.switch({label, on, help, text}, save): a switch (label.switch) that saves at once: save(on) gives back a promise; the
     switch waits disabled, and goes back with a red bubble if saving failed. text: the words beside it (its label without);
     false: none, the label then only heard (8.0.0, a switch at the end of a line that already says its name).
     ds.conn({name, tone, details, action}) and ds.conns(holder, rows): a connection's row (.conn): its dot (tone "good" or
     "bad"), its name, its details (a text, or {text, tone}), its action: a node, a link {href, text, site}, a button
     {text, run}, or a list of them. A link says where it goes (8.5.0): another site opens in a new tab and ends in « ↗ »,
     and with site it reads « Render · variables ↗ » (the site, then the page); the app's own page ends in « → »
     (« Renouveler l’accès → »). A button runs run(), which gives back a promise: it waits busy, and a red bubble says why
     when it failed. ds.conn.html for a page that writes strings: name and details as HTML, action as HTML or as the
     same links and lists (written with their arrows).
     ds.fields(holder, groups, {onChange, onSave, prefix}): number fields by group, [{group, key, label, help, value,
     default, min, max, unit}]: changed (is-changed) or out of bounds (aria-invalid) as typed; onChange({edited, wrong})
     after each key; gives back {edited(), wrong(), saved()}: saved() once what was typed is saved, the fields' new value.
     unit: a word written as given (« min », « % »), or [one, many] (["jour", "jours"]), which agrees with its figure.
     The line under a field writes its figures as ds.number does, the thousands apart (« 100 000 »), and the unit after
     the default and after the bounds (8.5.0): « Par défaut 1 000 fiches, entre 100 et 100 000 fiches. », « au moins 5 min »
     with min alone, « au plus 60 min » with max alone. onSave(key, value, field) (8.5.0): each field saves itself when
     left changed and within its bounds, as a switch does; it gives back a promise, « Enregistré » in a bubble, or the
     figure back and a red bubble when it failed. prefix: its fields' ids start with it (« f- » by default), for two lists
     of fields on one page (a sync's settings, a notification's threshold).
     ds.notifications(holder, {phone, kinds, sent, columns, title}, {onToggle, onSave, onTest}) (8.5.0): the list of a
     settings card « Notifications », the same in every app: see below. */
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
  // a link's words: « Site · page ↗ » to another site, « Verbe … → » inside the app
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
    return h("div", { class: "conn" }, [h("span", { class: "name" }, [c.tone ? h("i", { class: "sync-dot is-" + c.tone, "aria-hidden": "true" }) : null, c.name]),
      ].concat((c.details || []).map(function (d) { return h("span", { class: "det" + (d && d.tone ? " is-" + d.tone : ""), text: d && d.text != null ? d.text : d }); }), [connAction(c.action)]));
  }
  conn.html = function (c) {
    return '<div class="conn"><span class="name">' + (c.tone ? '<i class="sync-dot is-' + c.tone + '" aria-hidden="true"></i>' : "") + c.name + "</span>" +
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
    // the unit for a figure: [one, many] by ds.plural (« 1 jour », « 30 jours »), a single word as the page wrote it
    function unitOf(f, n) { return Array.isArray(f.unit) ? window.ds.plural(n, f.unit[0], f.unit[1]) : f.unit; }
    // a figure of the line under the field, as ds.number writes it (« 100 000 », « 24,6 »), its unit after it
    function said(f, n) { return window.ds.number(n, { min: 0, max: f.decimals || 0 }) + (f.unit ? " " + unitOf(f, n) : ""); }
    /* a figure with decimals (8.26.0, f.decimals: as many at most, « 24,6 % » with 1): typed with a comma or a point,
       the spaces between thousands left out, shown with the page's mark (a comma in French); without, digits alone */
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
        // a text field of digits (8.23.0): type="number" let « 1e3 » through, gave an empty value for letters in Firefox
        // (nothing said, nothing saved) and changed under the mouse wheel; its min and max stay for the line under it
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
          // the word beside the field follows the figure typed (the value kept while the field is empty)
          if (unit) unit.textContent = unitOf(f, v !== "" && !isNaN(read(v)) ? read(v) : f.value);
          tell();
        });
        // saved by itself when left changed and within its bounds (8.5.0): « Enregistré », or the figure back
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
      // what was typed is saved: it becomes the fields' value, nothing is changed any more
      saved: function () {
        inputs.forEach(function (i) { var f = i._dsField; if (f.key in edited) f.value = read(edited[f.key]); i.classList.remove("is-changed"); });
        edited = {};
        tell();
      }
    };
  }

  /* ds.notifications(holder, data, opts) (8.5.0): the list of a settings card « Notifications », the same in Bank, Studio
     and Selecta. data:
       phone: {linked, text, action}: its first line, as a connection's row: « Téléphone », its dot, whether it is linked
         (Pushover) or what is missing and where to put it (text: the app's words, never a key), and a link (as ds.conn's
         action: {href, site, text}); null: no such line.
       kinds: [{key, name, level, on, text, fields}]: one line per kind of notification: its name, its level in a word
         (level "urgent", "normal" or "discret", or Pushover's priority: 1 and 2 urgent, 0 normal, −1 and −2 discret), its
         switch, a short line under its name (text), and number fields under it (fields, as ds.fields': a threshold, a
         delay), each saved when left.
       columns: [{key, label, test}]: the variant with a column of switches per way (Selecta: « Téléphone » and « Mail »):
         a kind's on is then {phone: true, mail: false}, a way it never takes null (« — »); each column may have its own
         test button (test: its words). Its switches start the row, before the name, their columns' names above them
         (8.6.0), and the list takes its card's whole width, as with one switch.
       sent: [{t, title, level, way}]: « Dernières envoyées », the latest first: when in words (ds.ago(t, "long"): « il y a
         3 min », « le 30 novembre à 6h05 »), what it said, its level; way: the column it went by. The last five show, or
         the app's lines (ds.lists.rows, 8.7.0), six when there are six (ds.cut: never one alone behind the link; last:
         another count); « Tout voir, 20 envoyées → » under them opens them all in a list sheet (ds.listSheet), the test
         staying last (8.6.0).
       title: the kinds' heading (« Ce qui part » by default; Selecta's « Ce qui me prévient »).
     opts: onToggle(kind, on, way) when a switch moves (a promise: the switch goes back with a red bubble when it fails),
     onSave(field, value, kind) when a field is left changed, onTest(way) for « Envoyer une notification de test » (the
     button waits busy; a green bubble says it was sent, its words when the promise gives some, a red one why it failed;
     no test while the phone is not linked). Called again on the same holder, it draws the list anew. Gives back the
     list's element (.notify), also without a holder. */
  function levelOf(l) {
    if (typeof l === "number") return l >= 1 ? "urgent" : l <= -1 ? "quiet" : "normal";
    l = String(l || "normal").toLowerCase();
    return /^(urgent|high|emergency|haute?)$/.test(l) ? "urgent" : /^(discret|quiet|low|basse?)$/.test(l) ? "quiet" : "normal";
  }
  var LEVEL_TONE = { urgent: " is-bad", normal: "", quiet: " is-faint" };
  function levelTag(l) { var k = levelOf(l); return window.ds.h("span", { class: "tag notify-level" + LEVEL_TONE[k], text: words().levels[k] }); }
  // the sheet of every notification sent, made the first time it opens, the same for every list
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
      // the phone's test waits for the phone to be linked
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
    // the kinds: the heading, with the columns' names on its line
    var head = h("div", { class: "notify-head" }, [h("h3", { class: "notify-title", text: data.title || w.kinds })].concat(cols ? cols.map(function (c) {
      return h("span", { class: "notify-col", text: c.label });
    }) : []));
    var kinds = (data.kinds || []).map(function (k) {
      var li = h("li", { class: "notify-kind" });
      // a kind is greyed while it goes nowhere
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
      // the switches first, before the name (as a sync's lines); with columns too, under their names (8.6.0: the columns
      // stood at the end of the row, far from the name on a wide card)
      cells.concat([name]).forEach(function (x) { li.append(x); });
      if (k.text) li.append(h("span", { class: "notify-text", text: k.text }));
      if (box) li.append(box);
      paint();
      return li;
    });
    out.append(head, h("ul", { class: "notify-kinds" }, kinds));
    // the last ones sent, the latest first: the last five (the app's lines, 8.7.0), six when there are six, then all of
    // them in a sheet (8.6.0)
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
  window.ds.switch = settingSwitch; window.ds.conn = conn; window.ds.conns = conns; window.ds.fields = fields; window.ds.notifications = notifications;
})();
