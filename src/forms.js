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
    // with keepalive: the page may be gone before the answer
    function save(quiet, away) {
      clearTimeout(timer);
      quiet = quiet === true;
      if (field.value === last || !o.save) return Promise.resolve(null);
      var value = field.value;
      if (pending && pendingValue === value) return pending;
      // at once, not later: a page that shows another item in the field right after (a viewer moving on) has not yet
      // changed what it saves for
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
    // the server's text back in the field only once no one types in it: written during a pause, it ate the space just
    // typed and sent the cursor to the end (9.0.1)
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
      // the focus stays on a button that can still move: a greyed one would lose it
      if (document.activeElement && document.activeElement.disabled) (less.disabled ? more : less).focus();
    });
    show();
    if (holder) { holder.textContent = ""; holder.appendChild(box); }
    return { el: box, get: function () { return n; }, set: function (to) { n = Math.min(max, Math.max(min, Math.floor(to))); show(); } };
  }

  // 20 December 2026: « quand je clique sur accompagnant j'arrive au début du champ pour écrire ». A field a script
  // focuses (a form opening on its first field) gets its caret after its text: the browser leaves it before the first
  // letter. A press in the field or on its label, or a Tab that selects it all, keeps the caret it gives.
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
      try { f.setSelectionRange(f.value.length, f.value.length); } catch (x) { /* a field without a caret */ }
    });
  }, true);

  // 20 December 2026: « qd y'a un place holder, je veux pouvoir appuyer sur tab et que ça écrive le placeholder dans le
  // champ ». Only on a field marked data-fill: most placeholders say what to write (« Nom du client »), not what to keep.
  // A second Tab goes on, the field being filled.
  document.addEventListener("keydown", function (e) {
    var f = e.target;
    if (e.key !== "Tab" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    if (!f.matches || !f.matches("[data-fill]") || f.value !== "" || f.readOnly || f.disabled) return;
    var ph = (f.getAttribute("placeholder") || "").trim();
    if (!ph) return;
    f.value = ph;
    // a placeholder this field does not take as a value (a word in a number field) lets the Tab go on
    if (f.value === "") return;
    e.preventDefault();
    try { f.setSelectionRange(f.value.length, f.value.length); } catch (x) { /* a field without a caret */ }
    f.dispatchEvent(new Event("input", { bubbles: true }));
  });

  ds.rows = rows; ds.password = password; ds.autosave = autosave; ds.stepper = stepper;
})();
