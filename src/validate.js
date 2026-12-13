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
        // under a figure and its unit rather than between them (8.23.1)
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
      // a text field: the browser reads none of its rules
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
    // so that a mistake is said before the end of the form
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
