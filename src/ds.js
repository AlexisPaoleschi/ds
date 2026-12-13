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
