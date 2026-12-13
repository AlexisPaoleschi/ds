(function () {
  "use strict";
  var _ = window.ds._, find = _.find, tag = _.el;
  // opening another closes it (« quand j'ouvre la recherche de la catégorie, ça ferme celle de voyage », 22 November
  // 2026)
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
  // again once the page is all there, for what its first script drew
  pills();
  document.addEventListener("DOMContentLoaded", function () { pills(); });

  var made = 0;
  var fold = window.ds.text.fold;
  function picker(holder, items, o) {
    holder = find(holder);
    if (!holder) return null;
    o = Object.assign({}, o);
    if (holder._dsPicker) { if (items !== undefined) holder._dsPicker.set(items); return holder._dsPicker; }
    // rest: a choice made puts a hideEmpty list away until the next letter typed; it came back at once (Studio, 9.0.1)
    var w = words(), id = "ds-picker-" + (++made), p = { items: items === undefined ? [] : items, shown: [], active: -1 }, rest = false;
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
    var field = tag("span", "search-field"), clear = tag("button", "search-clear");
    clear.type = "button";
    clear.setAttribute("aria-label", w.clear);
    clear.innerHTML = window.ds.ico.html("close");
    field.append(input, clear);
    holder.replaceChildren(field, list);
    p.input = input;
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
        if (x.group && x.group !== group) kids.push(tag("p", "picker-g", x.group));
        group = x.group || null;
        kids.push(option(x, i));
      });
      list.replaceChildren.apply(list, kids);
      if (o.hideEmpty) quiet(rest || !p.shown.length);
      return p;
    };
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
      rest = !!o.hideEmpty;
      p.draw();
    }
    input.addEventListener("input", function () { rest = false; p.draw(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); light(p.active < 0 && e.key === "ArrowUp" ? -1 : p.active + (e.key === "ArrowDown" ? 1 : -1)); }
      else if (e.key === "Enter") {
        var x = p.shown[p.active >= 0 ? p.active : input.value.trim() ? 0 : -1];
        if (!x) return;
        e.preventDefault();
        if (x.href) { if (o.onPick) o.onPick(x); location.href = x.href; } else pick(x);
      } else if (e.key === "Escape") {
        // with nothing left to do, Escape goes on to the sheet around it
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
      rest = false;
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
