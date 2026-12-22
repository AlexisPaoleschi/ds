/* ds 13.0.1 · github.com/AlexisPaoleschi/ds · do not edit this copy, change the ds repo */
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
  var _ = window.ds._, esc = window.ds.esc;
  var here = document.currentScript && document.currentScript.src || "";
  var version = (here.match(/ds-site-(\d+\.\d+\.\d+)\.js/) || [])[1];
  var sprite = here.replace(/[^/]*$/, "") + (version ? "icons-" + version + ".svg" : "icons.svg");

  function icon(name, cls) {
    return '<svg aria-hidden="true" class="' + (cls || "ico") + '"><use href="' + sprite + "#i-" + name + '"></use></svg>';
  }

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
    if (!loader) return;
    loader.classList.add("is-hidden");
    var d = getComputedStyle(loader).transitionDuration, wait = (parseFloat(d) || 0) * (/ms/.test(d) ? 1 : 1000);
    setTimeout(function () { loader.hidden = true; }, _.reduced() ? 0 : wait);
  };
  setTimeout(window.hideLoader, 5000);

  function glide() { return _.reduced() ? "auto" : "smooth"; }
  function byHash(hash) {
    if (!hash || hash.length < 2) return null;
    try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return null; }
  }


  function bar() {
    var target = document.getElementById("nav");
    if (!target) return;
    var links = JSON.parse(target.dataset.links || "[]");
    var ctaHref = esc(target.dataset.ctaHref || "#booking"), ctaLabel = esc(target.dataset.ctaLabel || "Book Now");
    var cta = target.dataset.ctaLabel !== "";
    var navLinks = links.map(function (l) { return '<a class="topbar-link" href="' + esc(l.href) + '">' + esc(l.label) + "</a>"; }).join(" ");
    var menuLinks = links.map(function (l) { return '<a class="mobile-menu-link" href="' + esc(l.href) + '">' + esc(l.label) + "</a>"; }).join(" ");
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
      (cta ? '<a class="btn is-save is-wide" href="' + ctaHref + '">' + ctaLabel + "</a>" : "") +
      '<button type="button" aria-label="Menu" aria-expanded="false" aria-controls="site-menu" class="mobile-menu-toggle">' +
      '<span></span> <span></span> <span></span></button>' +
      "</div></nav>" +
      '<div class="mobile-menu" id="site-menu"><div class="mobile-menu-links">' + wayMenu + menuLinks +
      (cta ? '<a class="mobile-menu-cta" href="' + ctaHref + '">' + ctaLabel + "</a>" : "") + "</div></div>" +
      '<div aria-hidden="true" class="mobile-menu-overlay"></div>';
  }

  function back() {
    var target = document.getElementById("back-button");
    if (!target) return;
    target.outerHTML =
      '<a class="back-link on-photo back-button" href="' + esc(target.dataset.href || "/") + '">' +
      icon("arrow-left") + " " + esc(target.dataset.label || "Back") + "</a>";
  }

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
    var cover = { el: menu, trap: false, close: function () { close(true); } };
    function flip() {
      if (locked) return;
      var on = menu.classList.toggle("is-open");
      veil.classList.toggle("is-open", on);
      toggle.classList.toggle("is-open", on);
      toggle.setAttribute("aria-expanded", String(on));
      document.body.style.overflow = on ? "hidden" : "";
      if (on) _.layer(cover); else _.unlayer(cover);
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
      if (back && inside) toggle.focus({ preventScroll: true });
      locked = true;
      setTimeout(function () { locked = false; }, 600);
    }
    toggle.addEventListener("click", flip);
    veil.addEventListener("click", function () { close(true); });
    document.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".mobile-menu-link, .mobile-menu-cta, .topbar-brand")) close();
    });
  }

  function galleries() {
    if (!window.ds || !window.ds.viewer) return;
    function wire(items, label) {
      items = Array.prototype.filter.call(items, function (item) { return !!item.querySelector("img"); });
      var photos = items.map(function (item) {
        var img = item.querySelector("img");
        var credit = item.querySelector(".photo-credit");
        return { src: img.dataset.full || img.src, alt: img.alt, thumb: img.currentSrc || img.src, el: item, caption: credit ? credit.textContent.trim() : "" };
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

  function ready() {
    var waits = Array.prototype.slice.call(arguments).concat([window.ds._.screenImages(document)]);
    var el = document.querySelector('[style*="--hero-photo"]');
    var m = el && el.getAttribute("style").match(/--hero-photo:\s*url\((['"]?)([^'")]+)\1\)/);
    if (m) waits.push(photo(m[2]));
    return Promise.all(waits.map(function (w) { return Promise.resolve(w).catch(function () {}); })).then(function () { window.hideLoader(); });
  }

  function screens() {
    var container = document.querySelector(".scroll-container"), nav = document.querySelector(".scroll-dots");
    var hint = document.querySelector(".scroll-hint");
    if (!container || !nav) return;
    var sections = document.querySelectorAll(".scroll-section");
    var more = sections.length > 1;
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
