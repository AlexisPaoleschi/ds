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
  // read when a message or a window opens, so that a page that changes its language is followed
  function words() { return _.words(WORDS); }
  var stack = null, live = [], said = {};
  // made with the page: a screen reader follows a region already there, not always one added with its words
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
  // emptied first, so that the same words are read again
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
      // taken away once its fade is over, however long the theme makes it
      setTimeout(function () { el.remove(); }, lasts(el) + 20);
    };
    holder().appendChild(el);
    live.push(t);
    while (live.length > 3) live[0].close();
    return t.update(opts);
  }
  // a dangerous answer starts on « Annuler », so that Enter never deletes by mistake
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

  /* a span is written as the journal writes a duration, never « 1h30 », which says a time of day; never « 30/11/2026 »
     nor « 06h05 » */
  var TZ = "Europe/Paris";
  function date(t) { return t instanceof Date ? t : new Date(typeof t === "number" && t < 1e12 ? t * 1000 : t); }
  _.date = date;
  // « — », as a missing figure, instead of stopping the page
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
  /* rounded to the minute before it is split: split first, it wrote « 1h00 » in the half-minute after each hour and «
     1h60 » in the one before the next */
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
  // 59 min 31 s is the moment itself, never « dans 60 min »
  function soon(t, style) {
    if (!t) return words().never;
    if (unreadable(t)) return "—";
    var w = words(), s = (date(t) - Date.now()) / 1000;
    if (s < 60) return w.soon;
    var m = Math.round(s / 60);
    return m < 60 ? w.in(m + " min") : when(t, style);
  }

  /* the year only when it is not this one (« oui pour l'année, seulement si ce n'est pas l'année courante »); a day
     without its time stays that day wherever the device is */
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

  /* a space the fonts draw: French uses a narrow one that Archivo and IBM Plex Mono do not */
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
    // a sign written apart, so that a loss shows the minus sign, not a hyphen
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

  /* a GET that meets the server restarting tries again every 3 s for a minute, as a deploy takes */
  /* only the platform's own page (not JSON) or no answer is a restart: a JSON error is the app's own (Studio's 502 «
     tool_error ») */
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
    // by XMLHttpRequest when an upload is followed: fetch does not tell its progress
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

  /* a figure is never cut in a narrow tile (Bank's sums on a phone): it gets smaller, down to the smallest text, then
     goes on two lines */
  var least = null;
  function floor() {
    if (least == null) least = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--type-smallcaps-size")) || 11;
    return least;
  }
  // to a fraction of a pixel: scrollWidth, in whole pixels, let a figure 0,2px too long end in « … » (8.6.0); the size
  // found by halving, so that the page is not measured once a size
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
    // every width read at once: the page is measured once, not once a figure
    list.forEach(function (dd) { dd.style.fontSize = dd.style.whiteSpace = dd.style.overflowWrap = ""; });
    [].filter.call(list, function (dd) { return dd.clientWidth && over(dd); }).forEach(shrinkFigure);
  }
  // only those: every tile of every view was fitted each time Bank drew its three figures (21 November 2026)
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

  /* on iPhone a stretched link does not cover a table row */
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
  /* every search field has its cross, the page's markup or not (11.1.0): a bare one is put in a .search-field */
  function crossOf(input) {
    var field = input.parentNode, typing = document.activeElement === input;
    if (!field || input.type !== "search") return;
    if (!field.classList.contains("search-field")) {
      field = h("span", { class: "search-field" });
      input.parentNode.insertBefore(field, input);
      field.appendChild(input);
      // moved, a field loses its focus
      if (typing) input.focus();
    }
    if (field.querySelector(":scope > .search-clear")) return;
    // the cross shows only while the placeholder does not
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
  /* a page that draws its panel again keeps the state itself: its own handler runs first and reads aria-expanded */
  document.addEventListener("click", function (e) {
    var more = e.target.closest && e.target.closest(".side .frow > .filter-more");
    if (!more) return;
    var sub = more.parentNode.nextElementSibling, open = more.getAttribute("aria-expanded") !== "true";
    more.setAttribute("aria-expanded", String(open));
    if (sub && sub.classList.contains("fsub")) sub.hidden = !open;
  });
  /* « quand je clique sur un onglet alors que je suis déjà dessus, ça remonte tout en haut » (23 November 2026); in
     capture, before the page draws its tabs again */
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

  /* busy until the page changes, so that a second click sends nothing twice */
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
  // a page back from the browser's cache would keep its buttons busy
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
