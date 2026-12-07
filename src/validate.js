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
