(function () {
  "use strict";
  var _ = window.ds._, esc = window.ds.esc;
  var here = document.currentScript && document.currentScript.src || "";
  var version = (here.match(/ds-site-(\d+\.\d+\.\d+)\.js/) || [])[1];
  var sprite = here.replace(/[^/]*$/, "") + (version ? "icons-" + version + ".svg" : "icons.svg");

  function icon(name, cls) {
    return '<svg aria-hidden="true" class="' + (cls || "ico") + '"><use href="' + sprite + "#i-" + name + '"></use></svg>';
  }

  // written at once, so that it covers the page from the first paint
  if (window.dsLandscapeWarning) {
    document.body.insertAdjacentHTML("afterbegin",
      '<div aria-hidden="true" class="landscape-warning">' +
      icon("reload", "ico landscape-warning-icon") +
      '<p class="landscape-warning-text">Please rotate your device to portrait mode</p></div>');
  } else {
    document.documentElement.classList.add("landscape-warning-disabled");
  }

  // gone once faded, so that its wheel stops turning unseen (9.0.10)
  window.hideLoader = function () {
    var loader = document.querySelector(".page-loader");
    if (!loader) return;
    loader.classList.add("is-hidden");
    var d = getComputedStyle(loader).transitionDuration, wait = (parseFloat(d) || 0) * (/ms/.test(d) ? 1 : 1000);
    setTimeout(function () { loader.hidden = true; }, _.reduced() ? 0 : wait);
  };
  setTimeout(window.hideLoader, 5000);

  function glide() { return _.reduced() ? "auto" : "smooth"; }
  // read as an id, so that « #2026 » works where a selector would fail
  function byHash(hash) {
    if (!hash || hash.length < 2) return null;
    try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return null; }
  }


  function bar() {
    var target = document.getElementById("nav");
    if (!target) return;
    var links = JSON.parse(target.dataset.links || "[]");
    var ctaHref = esc(target.dataset.ctaHref || "#booking"), ctaLabel = esc(target.dataset.ctaLabel || "Book Now");
    // an empty data-cta-label: no button at all, as on the page of an event that is over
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

    // 1px less on a phone, over the menu's border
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
      // at once: the menu is shown at once, it only unrolls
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

  function galleries() {
    if (!window.ds || !window.ds.viewer) return;
    function wire(items, label) {
      items = Array.prototype.filter.call(items, function (item) { return !!item.querySelector("img"); });
      var photos = items.map(function (item) {
        var img = item.querySelector("img");
        // a photographer's credit on the photo, under it in the viewer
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
    // called again on the same form: never a second sending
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
      // the endpoint decides both the words and whether it went well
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
