/* Figures read at a glance, taken from Studio's analysis. Each one draws into holder (its content replaced) and returns
   its element; with holder null it only returns it, for a page that builds its own tree (a verdict in a ranking's row).
   ds.rank(holder, rows, {title, note, empty, plain, more, n}): a ranking, one row per name: its place (the first three in gold), the name
     (a link with href) and a grey line under it (sub), and on the right its value (a text, or a node such as a verdict);
     with share (0 to 1, against the first) a thin bar under the name. plain leaves the places out. more: {count, words,
     text, onOpen} (8.6.0), « Tout voir, 48 arrivées → » under it when the whole list (count) holds more than its rows
     (ds.seeAll). Without its count (8.7.0), rows is the whole list: the ranking cuts it itself (ds.cut(rows, n): the
     app's lines, ds.lists.rows, 5 by default, or n, "wide" for twice them) and counts more on every row, so that a page
     passes the whole list instead of a slice and a count to keep in step; with a count, it shows the rows it is given.
     Rankings side by side go in <div class="ranks">.
   ds.minitiles(holder, items): small tiles of reference figures at the top of a card. items: [{label, value, unit, delta,
     note, tone}]: delta, the line that compares under the figure (8.6.0, « +24 par rapport à un post habituel »), in the
     tone of its sign (« + » green, « − » red) unless tone ("good", "bad" or "mid") says otherwise; the tone colours that
     line, never the figure, which keeps its theme's colour, ink in Atelier, gold in Vitrine (8.6.0: it coloured the figure).
   ds.verdict(holder, ratio, {words, note, high, low}): a judgement of a figure against the usual one, as its ratio:
     « ×1,4 », in green from high (1.2), in yellow from low (0.8), in red under it; its word (« fort », « moyen »,
     « faible ») and « par rapport à un post habituel » under the pointer (8.9.0, « je préfère un ratio dans les cases à
     droite »: 8.6.0 wrote the word alone). words: the tall one, its ratio larger (a post's line); note, in the tall one,
     the figure the ratio was worked out from on a small line under it (8.10.0, « 48 likes », « 26,9k vues »), to read
     against the usual one written above the list. null keeps its room.
   ds.periodPick(holder, options, {value, onPick, label, tabs, key}): a period selector: buttons on a computer, the design
     system's menu on a phone (768px and less, « 1 an ▾ », the same .pill as a month's or a sort's). options: [[value,
     label]]; with tabs, a phone keeps the buttons too, the tabs that scroll sideways (.tabs.is-scroll), the lit one
     brought into view (a person's networks, like the analysis's tabs above them in Studio); value: the one lit;
     key keeps the choice on the device (ds.store), periodPick.stored(key, options, fallback) reads it back at the start; onPick(value) is called with the chosen one, the selector lights it itself. Called again on the same holder, it
     gives the same selector back, lit on the value given. */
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
    // the whole list and no count: cut here, more counting every row (8.7.0)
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
    // the whole list, when it holds more than these rows (8.6.0)
    var more = o.more ? window.ds.seeAll(null, Object.assign({ shown: rows.length }, o.more, whole != null ? { count: whole } : null)) : null;
    if (more) col.append(more);
    return put(holder, col);
  }

  // the compact tiles (tiles.css), each as wide as the widest (.is-fit); .minitiles stays on it for the apps' own rules
  function minitiles(holder, items) {
    var box = el("dl", "tiles is-compact is-fit minitiles");
    (items || []).filter(Boolean).forEach(function (x) {
      // the line that compares judges by its sign, unless the page says how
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
    // a verdict still to come (a post planned, not out yet): a word in gold in its place (o.text, « Prévu »), its small
    // line under it in the tall one (o.note, « dans 5j »), as large as the others so that the column stays in line
    if ((ratio == null || isNaN(ratio)) && o.text) {
      var soon = el("span", "verdict is-soon" + (o.words ? " is-tall" : ""), o.text);
      if (o.words && o.note) soon.append(el("small", "", o.note));
      if (o.title) soon.title = o.title;
      return put(holder, soon);
    }
    if (ratio == null || isNaN(ratio)) return put(holder, el("span", "verdict is-none" + (o.words ? " is-tall" : "")));
    var level = ratio >= high ? "good" : ratio >= low ? "mid" : "bad";
    // its ratio, one decimal (« ×1,4 », « ×2 »), its colour saying the level, every box as wide as the others; its word
    // under the pointer (8.9.0: 8.6.0 wrote the word alone)
    var tenth = Math.round(ratio * 10), said = "×" + window.ds.number(tenth / 10, tenth % 10 ? 1 : 0);
    var v = el("span", "verdict is-" + level + (o.words ? " is-tall" : ""), said);
    v.title = (level === "good" ? w.strong : level === "mid" ? w.average : w.weak) + " " + w.against;
    // the figure it comes from, under it in the tall one (8.10.0): « ×1,4 » then « 48 likes », read out together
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
    // on a phone, the menu: what is chosen in words, the phone's own picker under it
    var list = el("select"), shown = el("span", "pill-value"), menu = el("label", "pill periodpick-list", [shown, list]);
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", label);
    list.setAttribute("aria-label", label);
    function light(v) {
      [].forEach.call(group.children, function (b) { b.setAttribute("aria-pressed", b.dataset.value === String(v) ? "true" : "false"); });
      list.value = String(v);
      shown.textContent = list.selectedIndex < 0 ? "" : list.options[list.selectedIndex].textContent;
      // tabs that scroll: the lit one in view, once drawn, without moving the page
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
  // the choice kept on the device under that key, when it is still one of the options; fallback otherwise
  periodPick.stored = function (key, options, fallback) {
    var v = window.ds.store.get(key);
    return options.some(function (x) { return String(x[0]) === String(v); }) ? options.filter(function (x) { return String(x[0]) === String(v); })[0][0] : fallback;
  };
  // the level a ratio gets, "good", "mid" or "bad", with the verdict's own thresholds (1.2 and 0.8 unless given)
  verdict.level = function (ratio, o) {
    if (ratio == null || isNaN(ratio)) return null;
    o = o || {};
    return ratio >= (o.high || 1.2) ? "good" : ratio >= (o.low || 0.8) ? "mid" : "bad";
  };
  window.ds.periodPick = periodPick;
})();
