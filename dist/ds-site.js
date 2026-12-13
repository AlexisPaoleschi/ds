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
/* The site kit's behaviours (dist/ds-site.js), for alexispaoleschi.com's pages; the apps do not load it.
   <div id="nav" data-title data-links='[{"href": "#models", "label": "Models"}]' data-cta-href data-cta-label> becomes
   the bar of an event page (the design system's .topbar.is-site, here .sticky-nav), shown once the page's first hero
   is passed, with its phone menu (.mobile-menu, its button, its veil; Escape, the veil or a link close it). On that
   page a link to #something scrolls there smoothly (at once when the device asks for less motion), just below the bar.
   Hidden, the bar and the closed menu cannot be reached with Tab; the menu's button says whether it is open, opening it
   takes the keyboard to its first link, and Escape or the veil take it back to the button.
   <div id="back-button" data-href data-label> becomes the way back over the hero's photo (.back-link.on-photo); with a
   bar, the same way back, framed alike, is at the bar's far left on a computer (.topbar-back) and first in its phone menu, in the words
   of data-menu-label if it has them (« All events »), so that it is at hand however far down the page (5.19.0).
   window.hideLoader() takes the page loader (.page-loader, written in the page so that it shows at once) away; it goes
   by itself after 5s if a page never calls it.
   window.dsLandscapeWarning = true, set before this script, puts the prompt to turn a phone upright over the page held
   sideways; without it the page scrolls held sideways too (.landscape-warning-disabled on <html>).
   The galleries of an event page (.gallery-item, each .model-gallery's .model-gallery-item, .portfolio-item, each with
   its <img data-full>) open in the photo viewer when ds-photo.js is on the page too, with a click, or Enter or Space.
   ds.icon(name, cls) writes an icon of the sprite file that sits beside this script (icons-X.Y.Z.svg). ds.h(tag, attrs, kids)
   builds a node and ds.esc(text) makes a text harmless in HTML (the core's, src/core.js), for what a page writes from a Gist.
   ds.json(url) reads a JSON file (the site's Gists), asked for afresh on every visit (?t=…) and once per page however
   many scripts ask for it. ds.photo(src) and ds.images(root) settle once a photo, or every <img> under root, has loaded
   or failed. ds.ready(...waits) takes the page loader away once these, the photo the page gives its header
   (--hero-photo) and the photos the first screen shows (7.3.0) have settled, failed or not.
   ds.screens(), once the screens are written: a page that scrolls by screens (.scroll-container of .scroll-section, the
   home page) gets a dot per screen in .scroll-dots (the first one may be in the page already), the dot of the screen shown lit, the dots shown once
   past the first screen, the hint (.scroll-hint) on the first screen when there are more, a dot or the hint going to its
   screen, and an address with #screen going there.
   ds.newsletter(form, {url, fields, check, sending, done, input, honeypot, feedback, button}): a form that signs up to the
   newsletter (the events' banner, the newsletter page), the one way for both. Its address is checked first (unless
   check() says not this time), then sent to url (or what url() gives) as a form's fields: fields(), else the address and
   the honeypot (email, email_address_check). Meanwhile its button is busy (.btn.is-busy: it turns, keeps its colours, and
   a second click sends nothing) and the line under the field (.field-note) says sending (its words, or a function that
   gives them and may change the page). Then the line says the server's own words ({ok, message}), in gold when it went
   well, in red when not, or that the server could not be reached. done(answer, ok) follows (answer null when the server
   could not be reached); without it, the form is emptied when it went well and the field takes the focus when not.
   The form's parts, unless given: its input[type=email], input[name=email_address_check], .field-note, submit button. */
(function () {
  "use strict";
  var _ = window.ds._, esc = window.ds.esc;
  var here = document.currentScript && document.currentScript.src || "";
  var version = (here.match(/ds-site-(\d+\.\d+\.\d+)\.js/) || [])[1];
  var sprite = here.replace(/[^/]*$/, "") + (version ? "icons-" + version + ".svg" : "icons.svg");

  function icon(name, cls) {
    return '<svg aria-hidden="true" class="' + (cls || "ico") + '"><use href="' + sprite + "#i-" + name + '"></use></svg>';
  }

  // the prompt to turn a phone upright, written at once so that it covers the page from the first paint
  if (window.dsLandscapeWarning) {
    document.body.insertAdjacentHTML("afterbegin",
      '<div aria-hidden="true" class="landscape-warning">' +
      icon("reload", "ico landscape-warning-icon") +
      '<p class="landscape-warning-text">Please rotate your device to portrait mode</p></div>');
  } else {
    document.documentElement.classList.add("landscape-warning-disabled");
  }

  window.hideLoader = function () {
    var loader = document.querySelector(".page-loader");
    if (loader) loader.classList.add("is-hidden");
  };
  setTimeout(window.hideLoader, 5000);

  // smooth scrolling, unless the device asks for less motion
  function glide() { return _.reduced() ? "auto" : "smooth"; }
  // the element an address's #part names, read as an id, so that « #2026 » works where a selector would fail
  function byHash(hash) {
    if (!hash || hash.length < 2) return null;
    try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return null; }
  }


  // the bar and its menu, from <div id="nav">
  function bar() {
    var target = document.getElementById("nav");
    if (!target) return;
    var links = JSON.parse(target.dataset.links || "[]");
    var ctaHref = esc(target.dataset.ctaHref || "#booking"), ctaLabel = esc(target.dataset.ctaLabel || "Book Now");
    var navLinks = links.map(function (l) { return '<a class="topbar-link" href="' + esc(l.href) + '">' + esc(l.label) + "</a>"; }).join(" ");
    var menuLinks = links.map(function (l) { return '<a class="mobile-menu-link" href="' + esc(l.href) + '">' + esc(l.label) + "</a>"; }).join(" ");
    // the page's way back, if it has one: at the bar's far left, and first in the menu
    var way = document.getElementById("back-button"), wayBar = "", wayMenu = "";
    if (way) {
      var wayHref = esc(way.dataset.href || "/");
      wayBar = '<a class="back-link on-photo topbar-back is-wide" href="' + wayHref + '">' + icon("arrow-left") + " " + esc(way.dataset.label || "Back") + "</a>";
      wayMenu = '<a class="mobile-menu-link is-back" href="' + wayHref + '">' + icon("arrow-left") + " " +
        esc(way.dataset.menuLabel || way.dataset.label || "Back") + "</a>";
    }
    target.outerHTML =
      '<nav class="topbar is-site sticky-nav' + (way ? " has-back" : "") + '">' + wayBar + '<div class="topbar-in">' +
      '<a class="topbar-brand" href="#">' + esc(target.dataset.title || "") + "</a>" +
      '<div class="topbar-nav is-center is-wide">' + navLinks + "</div>" +
      '<a class="btn is-save is-wide" href="' + ctaHref + '">' + ctaLabel + "</a>" +
      '<button type="button" aria-label="Menu" aria-expanded="false" aria-controls="site-menu" class="mobile-menu-toggle">' +
      '<span></span> <span></span> <span></span></button>' +
      "</div></nav>" +
      '<div class="mobile-menu" id="site-menu"><div class="mobile-menu-links">' + wayMenu + menuLinks +
      '<a class="mobile-menu-cta" href="' + ctaHref + '">' + ctaLabel + "</a></div></div>" +
      '<div aria-hidden="true" class="mobile-menu-overlay"></div>';
  }

  // the way back over the hero's photo, from <div id="back-button">
  function back() {
    var target = document.getElementById("back-button");
    if (!target) return;
    target.outerHTML =
      '<a class="back-link on-photo back-button" href="' + esc(target.dataset.href || "/") + '">' +
      icon("arrow-left") + " " + esc(target.dataset.label || "Back") + "</a>";
  }

  // the bar shown once the hero is passed, the menu, and the links to a part of the page
  function behave() {
    var stickyNav = document.querySelector(".sticky-nav");
    if (!stickyNav) return;
    var hero = document.querySelector(".hero");
    var menu = document.querySelector(".mobile-menu"), toggle = document.querySelector(".mobile-menu-toggle");
    var veil = document.querySelector(".mobile-menu-overlay");
    var open = function () { return menu && menu.classList.contains("is-open"); };

    window.addEventListener("scroll", function () {
      if (open() || !hero) return;
      var top = window.pageYOffset || document.documentElement.scrollTop;
      stickyNav.classList.toggle("is-visible", top > hero.offsetHeight);
    }, { passive: true });

    // a link to a part of the page: there smoothly, just below the bar (1px less on a phone, over the menu's border)
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      var href = a.getAttribute("href");
      if (href === "#") {
        window.scrollTo({ top: 0, behavior: glide() });
        return;
      }
      var to = byHash(href);
      if (!to) return;
      var navHeight = stickyNav.offsetHeight - (menu ? 1 : 0);
      window.scrollTo({ top: to.getBoundingClientRect().top + window.pageYOffset - navHeight, behavior: glide() });
    });

    if (!menu || !toggle || !veil) return;
    var locked = false;
    // open, the menu is the top layer: Escape closes it (the photo viewer, over it, first), and takes the keyboard back to its button
    var cover = { el: menu, trap: false, close: function () { close(true); } };
    function flip() {
      if (locked) return;
      var on = menu.classList.toggle("is-open");
      veil.classList.toggle("is-open", on);
      toggle.classList.toggle("is-open", on);
      toggle.setAttribute("aria-expanded", String(on));
      document.body.style.overflow = on ? "hidden" : "";
      if (on) _.layer(cover); else _.unlayer(cover);
      // opened, the keyboard goes to its first link (the menu is shown at once, it only unrolls)
      if (on) {
        var first = menu.querySelector("a");
        if (first) requestAnimationFrame(function () { first.focus({ preventScroll: true }); });
      }
    }
    function close(back) {
      var inside = menu.contains(document.activeElement);
      _.unlayer(cover);
      menu.classList.remove("is-open");
      veil.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      // closed with Escape or the veil while the keyboard was in it, the keyboard goes back to its button
      if (back && inside) toggle.focus({ preventScroll: true });
      // a tap that closes the menu (a link) does not reopen it through the button underneath
      locked = true;
      setTimeout(function () { locked = false; }, 600);
    }
    toggle.addEventListener("click", flip);
    veil.addEventListener("click", function () { close(true); });
    document.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".mobile-menu-link, .mobile-menu-cta, .topbar-brand")) close();
    });
  }

  // the galleries of an event page, each in the photo viewer, which turns round its own photos; each photo is a button
  // the keyboard reaches and opens with Enter or Space. An item without a photo is left out, and the others still work
  function galleries() {
    if (!window.ds || !window.ds.viewer) return;
    function wire(items, label) {
      items = Array.prototype.filter.call(items, function (item) { return !!item.querySelector("img"); });
      var photos = items.map(function (item) {
        var img = item.querySelector("img");
        return { src: img.dataset.full || img.src, alt: img.alt, thumb: img.currentSrc || img.src, el: item };
      });
      items.forEach(function (item, i) {
        var open = function () { window.ds.viewer(null, photos, { start: i, from: item, label: label }); };
        item.setAttribute("role", "button");
        if (!item.hasAttribute("tabindex")) item.tabIndex = 0;
        item.setAttribute("aria-label", "Open " + (photos[i].alt || label + " photo " + (i + 1)));
        item.addEventListener("click", open);
        item.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
        });
      });
    }
    wire(document.querySelectorAll(".gallery-item"), "Venue");
    document.querySelectorAll(".model-gallery").forEach(function (g) { wire(g.querySelectorAll(".model-gallery-item"), "Model"); });
    wire(document.querySelectorAll(".portfolio-item"), "Portfolio");
  }

  // the site's Gists: each read once per page, afresh on every visit
  var asked = {};
  function json(url) {
    if (!asked[url]) {
      asked[url] = fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now()).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      });
    }
    return asked[url];
  }

  function photo(src) {
    return new Promise(function (done) {
      var img = new Image();
      img.onload = img.onerror = function () { done(); };
      img.src = src;
    });
  }

  function images(root) {
    return Promise.all(Array.prototype.map.call((root || document).querySelectorAll("img"), function (img) {
      return img.complete ? null : new Promise(function (done) {
        img.addEventListener("load", function () { done(); }, { once: true });
        img.addEventListener("error", function () { done(); }, { once: true });
      });
    }));
  }

  // the loader goes once the page's waits and its header photo have settled, whichever comes last
  function ready() {
    // the page's own waits, its header's photo, and the photos the first screen shows (7.3.0)
    var waits = Array.prototype.slice.call(arguments).concat([window.ds._.screenImages(document)]);
    var el = document.querySelector('[style*="--hero-photo"]');
    var m = el && el.getAttribute("style").match(/--hero-photo:\s*url\((['"]?)([^'")]+)\1\)/);
    if (m) waits.push(photo(m[2]));
    return Promise.all(waits.map(function (w) { return Promise.resolve(w).catch(function () {}); })).then(function () { window.hideLoader(); });
  }

  // a page that scrolls by screens: its dots, its hint, its address
  function screens() {
    var container = document.querySelector(".scroll-container"), nav = document.querySelector(".scroll-dots");
    var hint = document.querySelector(".scroll-hint");
    if (!container || !nav) return;
    var sections = document.querySelectorAll(".scroll-section");
    var more = sections.length > 1;
    // the first screen's dot may be written in the page, lit, so that it shows before the script
    var first = nav.querySelector(".scroll-dot");
    Array.prototype.forEach.call(sections, function (section, i) {
      if (i === 0 && first) return;
      var dot = document.createElement("button");
      dot.className = "scroll-dot";
      dot.dataset.section = i;
      dot.setAttribute("aria-label", "Go to section " + (i + 1));
      nav.appendChild(dot);
    });
    var dots = nav.querySelectorAll(".scroll-dot");
    function light() {
      var current = 0;
      Array.prototype.forEach.call(sections, function (section, i) {
        if (container.scrollTop >= section.offsetTop - window.innerHeight / 2) current = i;
      });
      nav.classList.toggle("is-visible", current !== 0);
      if (hint) {
        var show = current === 0 && more;
        hint.style.opacity = show ? "1" : "0";
        hint.style.pointerEvents = show ? "auto" : "none";
      }
      Array.prototype.forEach.call(dots, function (dot, i) { dot.classList.toggle("is-on", i === current); });
    }
    Array.prototype.forEach.call(dots, function (dot, i) {
      dot.addEventListener("click", function () { sections[i].scrollIntoView({ behavior: glide() }); });
    });
    if (hint && more) {
      hint.style.cursor = "pointer";
      hint.style.pointerEvents = "auto";
      hint.addEventListener("click", function () { sections[1].scrollIntoView({ behavior: glide() }); });
    }
    container.addEventListener("scroll", light, { passive: true });
    window.addEventListener("resize", light, { passive: true });
    light();
    if (window.location.hash) {
      var to = byHash(window.location.hash);
      if (to) setTimeout(function () { to.scrollIntoView({ behavior: glide() }); }, 100);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    bar();
    back();
    behave();
    galleries();
  });

  window.ds = window.ds || {};
  var WORDS = _.table({
    fr: { invalid: "Saisis une adresse e-mail valide.", sending: "Inscription en cours…",
          offline: "Le serveur ne répond pas. Vérifie ta connexion et réessaie." },
    en: { invalid: "Please enter a valid email address.", sending: "Signing you up…",
          offline: "Could not reach the server. Please check your connection and try again." }
  });
  function newsletter(form, o) {
    form = _.find(form);
    if (!form) return null;
    // called again on the same form: the same one, never a second sending
    if (form._dsNewsletter) return form._dsNewsletter;
    o = o || {};
    var w = function () { return _.words(WORDS); };
    var input = _.find(o.input) || form.querySelector('input[type="email"]');
    var trap = _.find(o.honeypot) || form.querySelector('input[name="email_address_check"]');
    var note = _.find(o.feedback) || form.querySelector(".field-note");
    var button = _.find(o.button) || form.querySelector('button[type="submit"], button:not([type])');
    function say(text, how) {
      if (!note) return;
      note.textContent = text || "";
      note.classList.remove("is-good", "is-bad");
      if (how) note.classList.add(how);
    }
    function busy(on) {
      if (!button) return;
      button.classList.toggle("is-busy", on);
      button.disabled = on;
      if (on) button.setAttribute("aria-busy", "true"); else button.removeAttribute("aria-busy");
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (button && button.classList.contains("is-busy")) return;
      var checked = o.check ? o.check() !== false : true;
      if (checked && input && (!input.value.trim() || !input.checkValidity())) {
        say(w().invalid, "is-bad");
        input.focus();
        return;
      }
      var url = typeof o.url === "function" ? o.url() : o.url;
      var fields = o.fields ? o.fields() : { email: input ? input.value.trim() : "", email_address_check: trap ? trap.value : "" };
      busy(true);
      say(typeof o.sending === "function" ? o.sending() : o.sending || w().sending, null);
      // the endpoint decides both the words and whether it went well; an answer that is not JSON did not go well
      fetch(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" }, body: new URLSearchParams(fields) })
        .then(function (r) { return r.json(); })
        .then(function (answer) {
          var ok = !!answer && answer.ok === true;
          say(answer && answer.message, ok ? "is-good" : "is-bad");
          busy(false);
          if (o.done) o.done(answer, ok);
          else if (ok) form.reset();
          else if (input) input.focus();
        }, function () {
          say(w().offline, "is-bad");
          busy(false);
          if (o.done) o.done(null, false);
        });
    });
    form._dsNewsletter = { form: form, say: say, busy: busy };
    return form._dsNewsletter;
  }

  window.ds.icon = icon;
  window.ds.newsletter = newsletter;
  window.ds.json = json;
  window.ds.photo = photo;
  window.ds.images = images;
  window.ds.ready = ready;
  window.ds.screens = screens;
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
