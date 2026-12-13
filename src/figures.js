(function () {
  "use strict";
  var _ = window.ds._, el = _.el, find = _.find;
  function put(holder, e) { holder = find(holder); if (holder) holder.replaceChildren(e); return e; }
  var WORDS = _.table({
    fr: { strong: "fort", average: "moyen", weak: "faible", against: "par rapport à un post habituel", period: "Période", empty: "Rien sur cette période." },
    en: { strong: "strong", average: "average", weak: "weak", against: "against a usual post", period: "Period", empty: "Nothing over this period." }
  });
  function words() { return _.words(WORDS); }
  function safe(u) { return typeof u === "string" && /^(https?:\/\/|\/|#)[^\s"'<>]*$/.test(u) ? u : null; }

  function rank(holder, rows, o) {
    o = o || {};
    var col = el("div", "rank-col"), head = el("p", "rank-head", o.title || "");
    if (o.note) head.append(el("span", "rank-note", o.note));
    col.append(head);
    if (!rows || !rows.length) { col.append(el("p", "empty-note", o.empty || words().empty)); return put(holder, col); }
    var whole = o.more && o.more.count == null ? rows.length : null;
    if (whole != null) rows = window.ds.cut(rows, o.n);
    var list = el("ol", "rank" + (o.plain ? " is-plain" : ""));
    rows.forEach(function (r, i) {
      var li = el("li", i < 3 ? "is-top" : ""), name = el("div", "rank-name"), href = safe(r.href);
      var t = typeof r.name === "string" || r.name == null ? el(href ? "a" : "span", "rank-t", r.name || "") : el("span", "rank-t", r.name);
      if (href) { t.href = href; if (/^https?:/.test(href)) { t.target = "_blank"; t.rel = "noopener"; } }
      name.append(t);
      if (r.sub != null) name.append(el("small", "", r.sub));
      if (typeof r.share === "number") {
        var bar = el("i", "rank-bar");
        bar.style.setProperty("--share", Math.max(0, Math.min(1, r.share)).toFixed(3));
        bar.setAttribute("aria-hidden", "true");
        name.append(bar);
      }
      if (!o.plain) li.append(el("span", "rank-n", String(i + 1)));
      li.append(name);
      if (r.value != null) li.append(typeof r.value === "string" || typeof r.value === "number" ? el("span", "rank-v", String(r.value)) : r.value);
      list.append(li);
    });
    col.append(list);
    var more = o.more ? window.ds.seeAll(null, Object.assign({ shown: rows.length }, o.more, whole != null ? { count: whole } : null)) : null;
    if (more) col.append(more);
    return put(holder, col);
  }

  // .minitiles kept on it for the apps' own rules
  function minitiles(holder, items) {
    var box = el("dl", "tiles is-compact is-fit minitiles");
    (items || []).filter(Boolean).forEach(function (x) {
      var tone = x.tone || (typeof x.delta === "string" ? (/^\+/.test(x.delta) ? "good" : /^[−-]/.test(x.delta) ? "bad" : null) : null);
      box.append(el("div", "tile" + (tone ? " is-" + tone : ""), [el("dt", "", x.label), el("dd", "", [x.value, x.unit != null ? el("span", "tile-unit", x.unit) : null,
          x.delta != null ? el("span", "tile-delta", x.delta) : null]),
        x.note ? el("span", "tile-note", x.note) : null]));
    });
    return put(holder, box);
  }

  function verdict(holder, ratio, o) {
    o = o || {};
    var w = words(), high = o.high || 1.2, low = o.low || 0.8;
    // as large as the others, so that the column stays in line
    if ((ratio == null || isNaN(ratio)) && o.text) {
      var soon = el("span", "verdict is-soon" + (o.words ? " is-tall" : ""), o.text);
      if (o.words && o.note) soon.append(el("small", "", o.note));
      if (o.title) soon.title = o.title;
      return put(holder, soon);
    }
    if (ratio == null || isNaN(ratio)) return put(holder, el("span", "verdict is-none" + (o.words ? " is-tall" : "")));
    var level = ratio >= high ? "good" : ratio >= low ? "mid" : "bad";
    var tenth = Math.round(ratio * 10), said = "×" + window.ds.number(tenth / 10, tenth % 10 ? 1 : 0);
    var v = el("span", "verdict is-" + level + (o.words ? " is-tall" : ""), said);
    v.title = (level === "good" ? w.strong : level === "mid" ? w.average : w.weak) + " " + w.against;
    if (o.words && o.note) {
      v.append(el("small", "", o.note));
      v.setAttribute("aria-label", said + ", " + o.note + ", " + v.title);
    }
    return put(holder, v);
  }

  function inView(group) {
    var b = group.querySelector('[aria-pressed="true"]');
    if (!b || group.scrollWidth <= group.clientWidth) return;
    var n = group.getBoundingClientRect(), r = b.getBoundingClientRect();
    if (r.left < n.left || r.right > n.right) group.scrollLeft += r.left + r.width / 2 - (n.left + n.width / 2);
  }
  function periodPick(holder, options, o) {
    o = o || {};
    holder = find(holder);
    var had = holder && holder._dsPeriodPick;
    if (had) { if (o.value !== undefined) had.light(o.value); return had.el; }
    var pick = o.onPick, label = o.label || words().period, box = el("span", o.tabs ? "periodpick is-tabs" : "periodpick"), group = el("div", o.tabs ? "tabs is-scroll" : "tabs");
    var list = el("select"), shown = el("span", "pill-value"), menu = el("label", "pill periodpick-list", [shown, list]);
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", label);
    list.setAttribute("aria-label", label);
    function light(v) {
      [].forEach.call(group.children, function (b) { b.setAttribute("aria-pressed", b.dataset.value === String(v) ? "true" : "false"); });
      list.value = String(v);
      shown.textContent = list.selectedIndex < 0 ? "" : list.options[list.selectedIndex].textContent;
      // the lit tab brought into view without moving the page
      if (o.tabs) requestAnimationFrame(function () { inView(group); });
    }
    function choose(v) {
      var opt = options.filter(function (x) { return String(x[0]) === String(v); })[0];
      if (!opt) return;
      light(opt[0]);
      if (o.key) window.ds.store.set(o.key, opt[0]);
      if (pick) pick(opt[0]);
    }
    options.forEach(function (x) {
      var b = el("button", "", x[1]), op = el("option", "", x[1]);
      b.type = "button";
      b.dataset.value = String(x[0]);
      b.addEventListener("click", function () { choose(x[0]); });
      op.value = String(x[0]);
      group.append(b);
      list.append(op);
    });
    list.addEventListener("change", function () { choose(list.value); });
    light(o.value);
    box.append(group, menu);
    if (holder) { holder._dsPeriodPick = { el: box, light: light }; holder.replaceChildren(box); }
    return box;
  }

  window.ds = window.ds || {};
  window.ds.rank = rank;
  window.ds.minitiles = minitiles;
  window.ds.verdict = verdict;
  periodPick.stored = function (key, options, fallback) {
    var v = window.ds.store.get(key);
    return options.some(function (x) { return String(x[0]) === String(v); }) ? options.filter(function (x) { return String(x[0]) === String(v); })[0][0] : fallback;
  };
  verdict.level = function (ratio, o) {
    if (ratio == null || isNaN(ratio)) return null;
    o = o || {};
    return ratio >= (o.high || 1.2) ? "good" : ratio >= (o.low || 0.8) ? "mid" : "bad";
  };
  window.ds.periodPick = periodPick;
})();
