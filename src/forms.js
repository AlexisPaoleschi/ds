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
